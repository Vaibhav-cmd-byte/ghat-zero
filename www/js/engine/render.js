// Draws one frame.
'use strict';

// f: {cam, zombies:[{bones,pal,seed,mesh}], gun:{vp,body,mag,hands:[[mesh,m]],cut}, casings, post}
function renderFrame(f) {
  const q = E.q,
    r = E.rt,
    c = (E.cam = f.cam);
  E.tris = 0;
  {
    const fw = [-c.R[2][0], -c.R[2][2]],
      l = Math.hypot(...fw) || 1,
      X = c.pos[0] + (fw[0] / l) * 22,
      Z = c.pos[2] + (fw[1] / l) * 22;
    if (Math.hypot(X - E.shC[0], Z - E.shC[2]) > 17) {
      E.shC = [Math.round(X), -4, Math.round(Z)];
      E.shadowDirty = true;
    }
  }
  if (E.shadowDirty) {
    E.shadowDirty = false;
    renderStaticShadow();
  }
  bindTex(0, gl.TEXTURE_2D, null);
  bindTex(1, gl.TEXTURE_2D, null);
  // moving casters
  {
    const s = E.shD,
      fw = [-c.R[2][0], 0, -c.R[2][2]];
    s.m = lightMatrix([c.pos[0] + fw[0] * 11, c.pos[1] - 1, c.pos[2] + fw[2] * 11], 19, 15, -60, 60);
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.f);
    gl.viewport(0, 0, s.n, s.n);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 3);
    let u = use('skinD');
    gl.uniformMatrix4fv(u.uVP, false, s.m);
    for (const z of f.zombies) {
      if (Math.hypot(z.x - c.pos[0], z.z - c.pos[2]) > 32) continue;
      gl.uniform4fv(u.uB, z.bones);
      gl.bindVertexArray(z.mesh.vao);
      const h = z.mesh.lo || z.mesh;
      gl.bindVertexArray(h.vao);
      gl.drawElements(gl.TRIANGLES, h.n, gl.UNSIGNED_INT, 0);
    }
    u = use('depth');
    gl.uniformMatrix4fv(u.uVP, false, s.m);
    for (const i of E.inst)
      if (i.dyn && !i.hide && Math.abs(i.x - c.pos[0]) + Math.abs(i.z - c.pos[2]) < 30) drawInst(u, i);
    gl.disable(gl.POLYGON_OFFSET_FILL);
  }
  bindTex(0, gl.TEXTURE_2D, E.shS.t);
  bindTex(1, gl.TEXTURE_2D, E.shD.t);
  bindTex(2, gl.TEXTURE_2D_ARRAY, E.ta);
  bindTex(3, gl.TEXTURE_2D_ARRAY, E.tb);
  bindTex(4, gl.TEXTURE_2D, E.matTex);
  bindTex(5, gl.TEXTURE_2D, E.sign);
  bindTex(6, gl.TEXTURE_2D, E.gunTex);
  gl.bindFramebuffer(gl.FRAMEBUFFER, r.ms || r.f);
  gl.viewport(0, 0, r.w, r.h);
  gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
  gl.depthRange(0.05, 1);
  // gun first: fills depth, saves overdraw
  if (f.gun && !f.gun.hide) {
    const g = f.gun;
    gl.depthRange(0, 0.02);
    let u = use('gun');
    lightUniforms(u);
    gl.uniformMatrix4fv(u.uVP, false, g.vp);
    gl.uniform4fv(u.uCut, g.cut);
    gl.uniform3fv(u.uTint, E.tint || [1, 1, 1]);
    gl.uniformMatrix4fv(u.uM, false, g.body);
    gl.bindVertexArray(E.gun.vao);
    gl.drawElements(gl.TRIANGLES, E.gun.n, gl.UNSIGNED_SHORT, 0);
    if (g.mag) {
      gl.uniformMatrix4fv(u.uM, false, g.mag);
      gl.bindVertexArray(E.mag.vao);
      gl.drawElements(gl.TRIANGLES, E.mag.n, gl.UNSIGNED_SHORT, 0);
    }
    u = use('skin');
    lightUniforms(u);
    gl.uniformMatrix4fv(u.uVP, false, g.vp);
    gl.uniform1f(u.uLScale, 0.028);
    gl.uniform4f(u.uRim, 0, 0, 0, 0);
    gl.uniform4fv(u.uCut, g.cut);
    gl.uniform3fv(u.uPal, [0.13, 0.115, 0.075, 0.075, 0.07, 0.05, 0.035, 0.034, 0.03, 0.02, 0.02, 0.02]);
    gl.uniform4f(u.uSeed, 0.2, 0.7, 0, 0.12);
    const B = new Float32Array(204);
    for (const [m, M] of g.hands) {
      for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) B[i * 4 + k] = M[k * 4 + i];
      gl.uniform4fv(u.uB, B);
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0);
    }
    gl.depthRange(0.05, 1);
  }
  const fr = frustum(c.vp);
  let u = use('world');
  lightUniforms(u);
  const L = [],
    k = c.zoom || 1;
  for (const i of E.inst) {
    if (i.hide || !inFrustum(fr, i.c, i.r)) continue;
    i.d = Math.hypot(i.c[0] - c.pos[0], i.c[1] - c.pos[1], i.c[2] - c.pos[2]) - i.r;
    if ((i.r / (Math.max(i.d, 0) + 1)) * k < q.cull) continue;
    L.push(i);
  }
  L.sort((a, b) => a.d - b.d);
  const ls = k * (q.lodk || 1.5);
  E.draws = L.length;
  for (const i of L) {
    if (i.far && i.d > i.lod * ls) {
      gl.uniformMatrix4fv(u.uM, false, i.far.M);
      gl.uniform3fv(u.uVar, i.v);
      gl.bindVertexArray(i.far.m.vao);
      gl.drawElements(gl.TRIANGLES, i.far.m.n, gl.UNSIGNED_SHORT, i.far.m.off);
      E.tris += i.far.m.n / 3;
    } else drawInst(u, i, i.d > i.lod * ls);
  }
  for (const s of f.casings) {
    gl.uniformMatrix4fv(u.uM, false, s.M);
    gl.uniform3f(u.uVar, 1, 1, 1);
    const m = E.mesh.Casing;
    gl.bindVertexArray(m.vao);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  }
  u = use('skin');
  lightUniforms(u);
  gl.uniform1f(u.uLScale, 1);
  gl.uniform4f(u.uCut, 0, 0, 0, 1);
  for (const z of f.zombies) {
    if (!inFrustum(fr, [z.x, z.y + 0.9, z.z], 1.4)) continue;
    gl.uniform4fv(u.uB, z.bones);
    gl.uniform3fv(u.uPal, z.pal);
    gl.uniform4fv(u.uSeed, z.seed);
    gl.uniform4fv(u.uRim, z.rim || NORIM);
    const D = Math.hypot(z.x - c.pos[0], z.z - c.pos[2]) / k,
      h = (D > (q.lodk ? 15 : 26) && z.mesh.lo) || z.mesh;
    gl.bindVertexArray(h.vao);
    gl.drawElements(gl.TRIANGLES, h.n, gl.UNSIGNED_INT, 0);
    E.tris += h.n / 3;
  }
  {
    let on = false;
    for (const z of f.zombies) {
      if (!z.gunM || !inFrustum(fr, [z.x, z.y + 0.9, z.z], 1.6)) continue;
      const D = Math.hypot(z.x - c.pos[0], z.z - c.pos[2]) / k;
      if (D > 150) continue;
      if (!on) {
        u = use('gun');
        lightUniforms(u);
        gl.uniform4f(u.uCut, 0, 0, 0, 1);
        gl.uniform3f(u.uTint, 1, 1, 1);
        on = true;
      }
      gl.uniformMatrix4fv(u.uM, false, z.gunM);
      const n = D > 22 ? E.gun.lo : E.gun.n;
      gl.bindVertexArray(E.gun.vao);
      gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(E.mag.vao);
      gl.drawElements(gl.TRIANGLES, E.mag.n, gl.UNSIGNED_SHORT, 0);
      E.tris += n / 3;
    }
  }
  if (E.grass && q.grass) {
    u = use('grass');
    lightUniforms(u);
    for (const g of E.grass) {
      const d = Math.hypot(g.x - c.pos[0], g.z - c.pos[2]) - g.r;
      if (d > q.gd * Math.sqrt(k) || !inFrustum(fr, [g.x, 0.5, g.z], g.r + 1)) continue;
      const n = Math.floor(g.n * q.grass * (d < 14 ? 1 : d < 30 ? 0.6 : 0.35));
      gl.bindVertexArray(g.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, d < 22 ? 24 : 12, n);
      E.tris += n * 4;
    }
  }
  gl.bindVertexArray(E.nov);
  u = use('water');
  lightUniforms(u);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.depthFunc(gl.LEQUAL);
  u = use('sky');
  lightUniforms(u);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(-2, -4);
  u = use('decal');
  lightUniforms(u);
  drawQuads(E.dec);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  if (f.zone) {
    gl.bindVertexArray(E.nov);
    u = use('zone');
    lightUniforms(u);
    gl.uniform4f(u.uZ, f.zone.x, f.zone.z, Math.max(f.zone.radius, 0.1), f.zone.low ? -1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 194);
  }
  if (f.banks && f.banks.length) {
    gl.bindVertexArray(E.nov);
    u = use('zone');
    lightUniforms(u);
    for (const b of f.banks) {
      gl.uniform4f(u.uZ, b.x, b.z, b.crown ? 0.42 : 1.25, b.y + 10);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 194);
    }
  }
  u = use('part');
  lightUniforms(u);
  gl.uniform3fv(u.uR, c.R[0]);
  gl.uniform3fv(u.uU, c.R[1]);
  drawQuads(E.parts);
  if (E.flash.n && f.gun) {
    gl.depthRange(0, 0.02);
    gl.uniformMatrix4fv(u.uVP, false, f.gun.vp);
    gl.disable(gl.DEPTH_TEST);
    drawQuads(E.flash);
    gl.enable(gl.DEPTH_TEST);
    gl.depthRange(0.05, 1);
  }
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.depthRange(0, 1);
  if (r.ms) {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, r.ms);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, r.f);
    gl.blitFramebuffer(0, 0, r.w, r.h, 0, 0, r.w, r.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
  }
  gl.disable(gl.DEPTH_TEST);
  gl.bindVertexArray(E.nov);
  if (q.atmos) {
    u = use('atmos');
    lightUniforms(u);
    gl.uniformMatrix4fv(u.uIVP, false, c.ivpD);
    gl.uniform2f(u.uRes, r.aw, r.ah);
    bindTex(10, gl.TEXTURE_2D, r.dep);
    full(r.fa, r.aw, r.ah);
    bindTex(9, gl.TEXTURE_2D, r.at);
  }
  u = use('down');
  let src = r.col;
  r.bl.forEach((b, i) => {
    bindTex(11, gl.TEXTURE_2D, src);
    gl.uniform2f(u.uRes, b.w, b.h);
    gl.uniform1f(u.uK, i === 0 && !(f.post.lens[0] > 0) ? 1 : i === 1 && f.post.lens[0] > 0 ? 0 : 0);
    full(b.f, b.w, b.h);
    src = b.t;
  });
  u = use('up');
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  for (let i = r.bl.length - 1; i > 0; i--) {
    if (f.post.lens[0] > 0) (gl.blendFunc(gl.CONSTANT_ALPHA, gl.CONSTANT_ALPHA), gl.blendColor(0, 0, 0, 0.5));
    bindTex(11, gl.TEXTURE_2D, r.bl[i].t);
    gl.uniform2f(u.uRes, r.bl[i - 1].w, r.bl[i - 1].h);
    full(r.bl[i - 1].f, r.bl[i - 1].w, r.bl[i - 1].h);
  }
  gl.disable(gl.BLEND);
  u = use('post');
  bindTex(7, gl.TEXTURE_2D, r.col);
  bindTex(8, gl.TEXTURE_2D, r.bl[0].t);
  bindTex(12, gl.TEXTURE_2D, r.bl[2] ? r.bl[2].t : r.bl[0].t);
  const o = f.post;
  gl.uniform1f(u.uAt, q.atmos ? 1 : 0);
  gl.uniform1f(u.uT, E.time);
  gl.uniform1f(u.uHurt, o.hurt);
  gl.uniform1f(u.uLow, o.low);
  gl.uniform1f(u.uGam, o.gamma);
  gl.uniform4f(u.uLens, o.lens[0], o.lens[1], 0, 0);
  if (r.fl) {
    gl.uniform2f(u.uRes, r.w, r.h);
    full(r.fl, r.w, r.h);
    u = use('fxaa');
    bindTex(11, gl.TEXTURE_2D, r.ldr);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    full(null, canvas.width, canvas.height);
  } else {
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    full(null, canvas.width, canvas.height);
  }
}
