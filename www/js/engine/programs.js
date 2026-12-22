// Compiles the shaders and binds textures and lights.
'use strict';

const P = {};
function compileAll() {
  const tmp = [];
  for (const k in S) {
    const p = gl.createProgram();
    S[k].forEach((s, i) => {
      const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
      gl.shaderSource(h, HEAD + s);
      gl.compileShader(h);
      gl.attachShader(p, h);
      p['s' + i] = h;
    });
    gl.linkProgram(p);
    tmp.push([k, p]);
  }
  for (const [k, p] of tmp) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw Error(
        k +
          ': ' +
          (gl.getShaderInfoLog(p.s0) || '') +
          (gl.getShaderInfoLog(p.s1) || '') +
          gl.getProgramInfoLog(p),
      );
    const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const a = gl.getActiveUniform(p, i),
        nm = a.name.replace('[0]', '');
      u[nm] = gl.getUniformLocation(p, a.name);
    }
    P[k] = { p, u };
  }
}
const UNIT = {
  uShS: 0,
  uShD: 1,
  uTA: 2,
  uTB: 3,
  uMat: 4,
  uSg: 5,
  uTex: 6,
  uC: 7,
  uBl: 8,
  uA: 9,
  uD: 10,
  uS: 11,
  uSoft: 12,
};
let cur = null;
function use(k) {
  cur = P[k];
  gl.useProgram(cur.p);
  if (!cur.init) {
    for (const n in UNIT) if (cur.u[n]) gl.uniform1i(cur.u[n], UNIT[n]);
    cur.init = 1;
  }
  return cur.u;
}
function bindTex(unit, target, t) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(target, t);
}
function lightUniforms(u) {
  const c = E.cam;
  if (u.uSun) gl.uniform3fv(u.uSun, E.sun);
  if (u.uSunC) gl.uniform3fv(u.uSunC, E.sunC);
  if (u.uCam) gl.uniform3fv(u.uCam, c.pos);
  if (u.uT) gl.uniform1f(u.uT, E.time);
  if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, c.vp);
  if (u.uIVP) gl.uniformMatrix4fv(u.uIVP, false, c.ivp);
  if (u.uMS) gl.uniformMatrix4fv(u.uMS, false, E.shS.m);
  if (u.uMD) gl.uniformMatrix4fv(u.uMD, false, E.shD.m);
  if (u.uHi) gl.uniform1f(u.uHi, E.q.pcf);
  if (u.uLP) {
    gl.uniform4fv(u.uLP, E.lp);
    gl.uniform3fv(u.uLC, E.lc);
  }
}
