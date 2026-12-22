// Friends' bodies, smoothed over lag.
'use strict';

const NOBRAIN = {
  hear() {},
  died() {},
  hurt() {},
  dealt() {},
  update() {
    return {};
  },
};
function netBodyFor(p) {
  if (p.body) return p.body;
  let h = 7;
  for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const b = makeBot(h % 3, zone.x, zone.z, 'medium');
  b.id = p.id;
  b.name = p.name;
  b.net = p;
  b.brain = NOBRAIN;
  const o = OUT[h % 3],
    q = (a, k) => a[(h >>> k) % a.length];
  b.pal.set([
    ...q(
      [
        [0.3, 0.19, 0.125],
        [0.38, 0.255, 0.18],
        [0.21, 0.13, 0.085],
      ],
      3,
    ),
    ...q(o[1], 6),
    ...q(o[2], 9),
    ...q(o[3], 12),
  ]);
  p.body = b;
  p.buf = [];
  p.shotN = null;
  p.epS = null;
  return b;
}
function netBodies(dt) {
  for (const p of net.peers.values()) if (p.open && p.body) netPose(p.body, dt);
}
// where was this player at sender-time T? Between two packets: blend. Past the newest: predict from speed, up to a quarter second
function netAt(p, T) {
  const B = p.buf;
  if (!B.length) return null;
  const L = B[B.length - 1];
  if (T >= L.t) {
    const e = Math.min(250, T - L.t) / 1000,
      k = L.f & 2 ? 0 : e;
    return { ...L, x: L.x + L.vx * k, z: L.z + L.vz * k, late: T - L.t };
  }
  let i = B.length - 1;
  while (i > 0 && B[i - 1].t > T) i--;
  if (!i) return B[0];
  const a = B[i - 1],
    b = B[i];
  if (a.ep !== b.ep) return a;
  const u = (T - a.t) / (b.t - a.t);
  return {
    ...a,
    x: mix(a.x, b.x, u),
    y: mix(a.y, b.y, u),
    z: mix(a.z, b.z, u),
    yaw: a.yaw + wrapA(b.yaw - a.yaw) * u,
    pit: mix(a.pit, b.pit, u),
    vx: mix(a.vx, b.vx, u),
    vz: mix(a.vz, b.vz, u),
  };
}
const netDelay = (p) =>
  clamp(
    p.iv + 5 + p.jit * 1.6,
    55,
    240,
  ); /* a slow phone sends fewer packets, a shaky link sends them unevenly: wait just long enough for both */
function netPose(b, dt) {
  const p = b.net,
    want = netDelay(p);
  p.dl = p.dl ? damp(p.dl, want, 1.5, dt) : want;
  p.os = p.os === undefined || Math.abs(p.off - p.os) > 300 ? p.off : damp(p.os, p.off, 2, dt);
  const s = netAt(p, nowMs() - p.os - p.dl);
  b.away = nowMs() - p.snap > 2500;
  if (!s || (p.epS === null && s.f & 2)) return;
  if (p.epS === null) bots.push(b);
  if (s.f & 2) {
    if (!b.dead) netFall(b);
    return;
  }
  if (b.dead || p.epS !== s.ep) {
    if (b.dead && p.epS === s.ep) return;
    /* told they are down before the old packets ran out */ p.epS = s.ep;
    Object.assign(b, {
      x: s.x,
      y: s.y,
      z: s.z,
      dead: 0,
      k: 'human',
      sink: 0,
      push: 0,
      st: 0,
      sv: 0,
      spot: 0,
      J: null,
      head: null,
      vis: undefined,
      ex: 0,
      ez: 0,
    });
  }
  // slide out small errors instead of snapping
  let x = s.x,
    z = s.z;
  const ox = b.x,
    oz = b.z,
    gap = Math.hypot(x - ox, z - oz);
  if (gap < 3) {
    const k = 1 - Math.exp(-28 * dt);
    x = ox + (x - ox) * k;
    z = oz + (z - oz) * k;
  }
  b.x = x;
  b.z = z;
  if (s.late > 0) pushOut(b, 0.27, s.y, 1.6, 0.52);
  b.y = Math.abs(s.y - b.y) < 2 ? damp(b.y, s.y, 26, dt) : s.y;
  b.pos.x = b.x;
  b.pos.y = b.y;
  b.pos.z = b.z;
  b.vel.x = damp(b.vel.x, s.vx, 16, dt);
  b.vel.z = damp(b.vel.z, s.vz, 16, dt);
  b.yaw = s.yaw;
  b.aimP = s.pit;
  b.hp = s.hp;
  b.stance = s.f & 1 ? 'crouch' : 'stand';
  b.job = s.f & 4 ? 'reload' : s.f & 8 ? 'heal' : null;
  b.safe = !!(s.f & 64);
  b.away = b.away || !!(s.f & 32);
  const v = Math.hypot(b.vel.x, b.vel.z),
    d = Math.hypot(b.x - pl.x, b.z - pl.z);
  b.ph += v * dt * (b.stance === 'stand' ? 2.3 : 3.2);
  b.t += dt;
  b.cd -= dt;
  b.st = Math.max(0, b.st - dt * 4);
  b.rd = damp(b.rd, s.f & 16 && !(s.n !== p.shotN) ? 1 : 0, 8, dt);
  b.sv = damp(b.sv, b.stance === 'crouch' ? 1 : 0, 9, dt);
  b.stepT = (b.stepT || 0) + dt;
  if (v > 1 && b.stepT > 0.42) {
    b.stepT = 0;
    if (d < (v > 5 ? 32 : 15)) snd.bstep(b.x, b.z, v > 5);
  }
  poseH(b);
  if (p.shotN === null) p.shotN = s.n;
  let n = (s.n - p.shotN) & 255;
  p.shotN = s.n;
  if (n > 100) n = 0;
  b.firing = n > 0;
  for (let i = 0; i < Math.min(n, 2); i++) netShot(b, d);
}
// what a friend's shot looks and sounds like here. It is only for show: hits arrive as messages
function netShot(b, dp) {
  b.cd = 0.1;
  const e = [b.x, b.y + AI.BODY[b.stance].eye, b.z],
    cp = Math.cos(b.aimP),
    j = () => rnd(-0.008, 0.008),
    d = norm([Math.sin(b.yaw) * cp + j(), Math.sin(b.aimP) + j(), Math.cos(b.yaw) * cp + j()]),
    w = rayW(e, d, 120),
    L = w ? w.t : 120,
    p = [e[0] + d[0] * L, e[1] + d[1] * L, e[2] + d[2] * L],
    m = b.muz || e;
  snd.far(b.x, b.z, dp);
  shots.push({ x: b.x, z: b.z, t: 1.3 });
  if (shots.length > 24) shots.shift();
  part({ x: m[0], y: m[1], z: m[2], l: 0.05, s0: 0.22, s1: 0.3, r: 11, gc: 6, b: 2.4, a: 0.9, k: 2, dr: 0 });
  const T = [p[0] - m[0], p[1] - m[1], p[2] - m[2]],
    l = Math.hypot(...T);
  if (l > 5 && Math.random() < 0.7) tracers.push({ f: m, d: norm(T), L: l, t: 0 });
  if (w && w.mat && Math.hypot(p[0] - pl.x, p[2] - pl.z) < 45) impact(w.p, w.n, w.mat);
  const q = clamp((pl.x - e[0]) * d[0] + (pl.y + 1.4 - e[1]) * d[1] + (pl.z - e[2]) * d[2], 0, L);
  if (q > 3 && Math.hypot(e[0] + d[0] * q - pl.x, e[1] + d[1] * q - pl.y - 1.4, e[2] + d[2] * q - pl.z) < 2)
    snd.whiz(e[0] + d[0] * q, e[2] + d[2] * q);
}
function netFall(b) {
  b.dead = 0.001;
  b.hp = 0;
  b.gunM = null;
  b.firing = false;
  b.fall = Math.random() < 0.5 ? 1 : -1;
  b.push = 1.2;
  b.pd = b.pd || [0, 0, 0];
  b.k = 'walk';
  if (Math.hypot(b.x - pl.x, b.z - pl.z) < 70) snd.thud(b.x, b.z);
}
