// Your soldier and the third-person camera.
'use strict';

let SOLD = null;
function soldierMesh() {
  if (SOLD || !window.SOLDIER) return SOLD;
  const d = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)),
    S = window.SOLDIER;
  SOLD = skinVAO({ v: d(S.v), c: d(S.c), i: new Uint32Array(d(S.i).buffer) });
  window.SOLDIER = null;
  return SOLD;
}
// gear, jacket, trousers, boots/gloves/helmet
const KIT_PAL = new Float32Array([0.085, 0.085, 0.075, 0.3, 0.28, 0.21, 0.2, 0.21, 0.16, 0.075, 0.075, 0.07]);
const me = {
  id: 'me',
  name: 'You',
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  vel: { x: 0, z: 0 },
  sv: 0,
  ph: 0,
  aimP: 0,
  st: 0,
  hx: 0,
  hz: 0,
  rd: 0,
  job: '',
  cd: 0,
  t: 0,
  stance: 'stand',
  bones: new Float32Array(204),
  J: null,
  pal: KIT_PAL,
  seed: new Float32Array([0.31, 0.57, 0.75, 0.1]),
  mesh: null,
};
// a plain body under the kit gives the face, neck and anything the outfit leaves open
const meBody = {
  x: 0,
  y: 0,
  z: 0,
  bones: me.bones,
  J: 1,
  pal: new Float32Array([0.34, 0.22, 0.15, 0.3, 0.28, 0.21, 0.2, 0.21, 0.16, 0.075, 0.075, 0.07]),
  seed: me.seed,
  mesh: null,
};
function poseMe(dt, still) {
  const ox = me.x,
    oz = me.z;
  if (still) {
    me.vel.x = me.vel.z = 0;
  } else {
    me.x = pl.x;
    me.y = pl.y;
    me.z = pl.z;
    me.yaw = pl.yaw + Math.PI;
    me.vel.x = pl.vx || 0;
    me.vel.z = pl.vz || 0;
    me.ph += Math.hypot(me.x - ox, me.z - oz) * 2.3;
    me.sv = clamp(pl.crouch || 0, 0, 1);
    me.aimP = pl.pitch;
    me.rd = gun.rel > 0 ? 1 : 0;
    me.cd = gun.cd;
  }
  me.t += dt;
  poseH(me);
  meBody.x = me.x;
  meBody.y = me.y;
  meBody.z = me.z;
  me.mesh = soldierMesh();
  meBody.mesh = meshes.vest;
}
const tpOn = () => opt.tp && G.state === 'play' && !G.bench && !!soldierMesh();
const tpK = () => (tpOn() ? 1 - sstep(0.15, 0.6, gun.ads) : 0);
// pull the camera behind the right shoulder, short of any wall
function tpCam(pos, yaw, pit) {
  const k = tpK();
  if (k <= 0) return pos;
  const f = [-Math.sin(yaw) * Math.cos(pit), Math.sin(pit), -Math.cos(yaw) * Math.cos(pit)],
    r = [Math.cos(yaw), 0, -Math.sin(yaw)];
  let d = 2.4;
  const at = (d) => [
    pos[0] - f[0] * d + (r[0] * 0.55 * d) / 2.4,
    pos[1] - f[1] * d + 0.12,
    pos[2] - f[2] * d + (r[2] * 0.55 * d) / 2.4,
  ];
  while (d > 0.35) {
    const q = at(d + 0.25);
    if (clearLine(pos[0], pos[1], pos[2], q[0], q[1], q[2])) break;
    d -= 0.25;
  }
  const q = at(Math.max(0.35, d));
  return pos.map((v, i) => mix(v, q[i], k));
}
function meList() {
  if (tpK() <= 0.05 || !(pl.hp > 0 || pl.down > 0)) return [];
  poseMe(0.016);
  return [meBody, me];
}
