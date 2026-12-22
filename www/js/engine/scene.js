// Render targets, placed objects, particles, decals and graphics presets.
'use strict';

function tex2(w, h, fmt, f, t, lin) {
  const x = gl.createTexture();
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D, x);
  gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, f, t, null);
  const l = lin ? gl.LINEAR : gl.NEAREST;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, l);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, l);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return x;
}
function fbo(c, d) {
  const f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  if (c) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0);
  else {
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
  }
  if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0);
  return f;
}
function shadowMap(n) {
  const t = tex2(n, n, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  return { t, n, f: fbo(null, t), m: M4.id() };
}
const HF = () => (E.hdr ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE]);
function targets(w, h) {
  if (E.rt) {
    const r = E.rt;
    [r.col, r.dep, r.at, r.ldr, ...r.bl.map((b) => b.t)].forEach((t) => t && gl.deleteTexture(t));
    [r.f, r.fa, r.fl, r.ms, ...r.bl.map((b) => b.f)].forEach((f) => f && gl.deleteFramebuffer(f));
    if (r.rc) {
      gl.deleteRenderbuffer(r.rc);
      gl.deleteRenderbuffer(r.rd);
    }
  }
  const r = (E.rt = { w, h, bl: [] });
  const [a, b, c] = HF();
  r.col = tex2(w, h, a, b, c, true);
  r.dep = tex2(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, false);
  r.f = fbo(r.col, r.dep);
  if (E.q.msaa) {
    r.rc = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, r.rc);
    const s = Math.min(E.q.msaa, gl.getInternalformatParameter(gl.RENDERBUFFER, a, gl.SAMPLES)[0] || 0);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, a, w, h);
    r.rd = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, r.rd);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h);
    r.ms = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, r.ms);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r.rc);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r.rd);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      gl.deleteFramebuffer(r.ms);
      r.ms = null;
    }
  }
  r.aw = w >> 1;
  r.ah = h >> 1;
  if (E.q.atmos) {
    r.at = tex2(r.aw, r.ah, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, true);
    r.fa = fbo(r.at);
  }
  if (!r.ms) {
    r.ldr = tex2(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, true);
    r.fl = fbo(r.ldr);
  }
  let x = w >> 1,
    y = h >> 1;
  for (let i = 0; i < 5 && x > 4 && y > 4; i++) {
    const t = tex2(x, y, a, b, c, true);
    r.bl.push({ t, f: fbo(t), w: x, h: y });
    x >>= 1;
    y >>= 1;
  }
}
function full(f, w, h) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.viewport(0, 0, w, h);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ---- static world -----------------------------------------------------------
E.inst = [];
function place(name, x, y, z, yaw = 0, o = {}) {
  const m = E.mesh[name];
  if (!m) throw Error('mesh ' + name);
  const s = o.s || 1,
    M = M4.mul(M4.tr(x, y, z), M4.ry(yaw));
  if (s !== 1) for (let i = 0; i < 12; i++) M[i] *= s;
  const c = m.min.map((v, i) => (v + m.max[i]) / 2),
    r = (Math.hypot(...m.min.map((v, i) => m.max[i] - v)) / 2) * s;
  const it = {
    m,
    name,
    M,
    c: M4.pt(M, c),
    r,
    sign: o.sign ?? Math.floor(rnd(8)),
    far: o.far || null,
    v: o.v || [1, 1, 1],
    lod: o.lod || 55,
    cast: o.cast !== false,
    hide: false,
    dyn: !!o.dyn,
    x,
    y,
    z,
    yaw,
  };
  E.inst.push(it);
  return it;
}
function inFrustum(p, c, r) {
  for (let i = 0; i < 5; i++) {
    const q = p[i];
    if (q[0] * c[0] + q[1] * c[1] + q[2] * c[2] + q[3] < -r) return false;
  }
  return true;
}
function frustum(m) {
  const r = (i) => [m[i], m[4 + i], m[8 + i], m[12 + i]],
    w = r(3);
  return [
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [2, 1],
  ].map(([i, s]) => {
    const a = r(i),
      p = w.map((v, k) => v + s * a[k]),
      l = Math.hypot(p[0], p[1], p[2]);
    return p.map((v) => v / l);
  });
}
function drawInst(u, it, lo) {
  gl.uniformMatrix4fv(u.uM, false, it.M);
  if (u.uSign) gl.uniform1f(u.uSign, it.sign);
  if (u.uVar) gl.uniform3fv(u.uVar, it.v);
  gl.bindVertexArray(it.m.vao);
  const n = lo && it.m.lo ? it.m.lo : it.m.n;
  gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, it.m.off);
  E.tris += n / 3;
}
function lightMatrix(c, w, h, n, f) {
  const s = E.sun,
    z = s,
    x = norm([z[2], 0, -z[0]]),
    y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  const d = (v) => v[0] * c[0] + v[1] * c[1] + v[2] * c[2];
  const V = new Float32Array([
    x[0],
    y[0],
    z[0],
    0,
    x[1],
    y[1],
    z[1],
    0,
    x[2],
    y[2],
    z[2],
    0,
    -d(x),
    -d(y),
    -d(z),
    1,
  ]);
  return M4.mul(M4.ortho(w, h, n, f), V);
}
E.shC = [0, -4, -46];
function renderStaticShadow() {
  const m = E.shS,
    C = E.shC;
  m.m = lightMatrix(C, 58, 46, -150, 150);
  gl.bindFramebuffer(gl.FRAMEBUFFER, m.f);
  gl.viewport(0, 0, m.n, m.n);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.CULL_FACE);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(1.5, 3);
  const u = use('depth');
  gl.uniformMatrix4fv(u.uVP, false, m.m);
  for (const i of E.inst)
    if (i.cast && !i.dyn && !i.hide && Math.hypot(i.c[0] - C[0], i.c[2] - C[2]) - i.r < 78)
      drawInst(u, i, i.r < 30 || E.qk === 'low');
  gl.disable(gl.POLYGON_OFFSET_FILL);
}

// ---- dynamic instanced quads (particles, decals) -----------------------------
function quadBuf(max) {
  const a = gl.createVertexArray(),
    b = gl.createBuffer(),
    d = new Float32Array(max * 12);
  gl.bindVertexArray(a);
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  return { a, b, d, max, n: 0 };
}
function drawQuads(q) {
  if (!q.n) return;
  gl.bindVertexArray(q.a);
  gl.bindBuffer(gl.ARRAY_BUFFER, q.b);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, q.d.subarray(0, q.n * 12));
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, q.n);
}

const PRESET = {
  low: {
    name: 'Low',
    scale: 0.62,
    msaa: 0,
    atmos: false,
    tex: 512,
    ss: 2048,
    sd: 512,
    pcf: 0,
    lodk: 0.5,
    dpr: 1.5,
    max: 9,
    cull: 0.026,
    grass: 0.3,
    gd: 34,
  },
  medium: {
    name: 'Medium',
    scale: 0.85,
    msaa: 0,
    atmos: true,
    tex: 512,
    ss: 2048,
    sd: 1024,
    pcf: 0,
    lodk: 0.62,
    dpr: 1.75,
    max: 12,
    cull: 0.021,
    grass: 0.6,
    gd: 46,
  },
  high: {
    name: 'High',
    scale: 1,
    msaa: 4,
    atmos: true,
    tex: 1024,
    ss: 4096,
    sd: 1024,
    pcf: 1,
    dpr: 1.5,
    max: 16,
    cull: 0.009,
    grass: 1,
    gd: 70,
  },
  ultra: {
    name: 'Ultra',
    scale: 1,
    msaa: 4,
    atmos: true,
    tex: 1024,
    ss: 4096,
    sd: 2048,
    pcf: 1,
    dpr: 2.5,
    max: 18,
    cull: 0.007,
    grass: 1,
    gd: 85,
  },
};
function setQuality(k) {
  E.qk = k;
  const q = (E.q = { ...PRESET[k === 'auto' ? (TOUCH ? 'medium' : 'high') : k] });
  q.ss = Math.min(q.ss, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  E.dyn = 1;
  if (E.texSize !== q.tex) {
    makeTextures(q.tex);
    E.texSize = q.tex;
  }
  for (const s of [E.shS, E.shD])
    if (s) {
      gl.deleteTexture(s.t);
      gl.deleteFramebuffer(s.f);
    }
  E.shS = shadowMap(q.ss);
  E.shD = shadowMap(q.sd);
  E.shadowDirty = true;
  applySteps(k === 'auto' ? store.get('step', 0) : 0);
}
function resize(force) {
  const w = innerWidth,
    h = innerHeight,
    d = Math.min(devicePixelRatio || 1, E.q.dpr);
  const cw = Math.max(2, Math.round(w * d)),
    ch = Math.max(2, Math.round(h * d));
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
    force = true;
  }
  const s = E.q.scale * E.dyn,
    rw = Math.max(64, Math.round((cw * s) / 2) * 2),
    rh = Math.max(64, Math.round((ch * s) / 2) * 2);
  if (force || !E.rt || E.rt.w !== rw || E.rt.h !== rh) targets(rw, rh);
}
function initEngine() {
  if (!gl) throw Error('This browser has no WebGL2, which the game needs.');
  E.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  gl.getExtension('OES_texture_float_linear');
  E.nov = gl.createVertexArray();
  compileAll();
  E.sun = norm([-0.52, 0.33, 0.79]);
  E.sunC = [2.75, 1.86, 1.1];
  E.time = 0;
  E.lp = new Float32Array(16);
  E.lc = new Float32Array(12);
  E.parts = quadBuf(700);
  E.flash = quadBuf(24);
  E.dec = quadBuf(160);
}
