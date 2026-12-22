// Particles, shells, tracers and bullet marks.
'use strict';

function part(o) {
  if (parts.length > 620) parts.splice(0, 20);
  parts.push(
    Object.assign(
      {
        vx: 0,
        vy: 0,
        vz: 0,
        g: 0,
        dr: 0.5,
        t: 0,
        l: 1,
        s0: 0.1,
        s1: 0.2,
        r: 1,
        gc: 1,
        b: 1,
        a: 1,
        k: 0,
        rot: Math.random() * 0.99,
        st: 0,
      },
      o,
    ),
  );
}
function decal(p, n, s, k, c = [0.4, 0.35, 0.3]) {
  const i = (decN++ % E.dec.max) * 12;
  E.dec.n = Math.min(decN, E.dec.max);
  E.dec.d.set([...p, s, ...c, 1, ...n, k + Math.random() * 0.99], i);
}
const DUST = {
  stone: [0.62, 0.5, 0.36],
  plaster: [0.66, 0.57, 0.45],
  dirt: [0.48, 0.38, 0.27],
  wood: [0.38, 0.26, 0.16],
  cloth: [0.55, 0.48, 0.38],
  metal: [0.35, 0.32, 0.3],
  water: [0.7, 0.68, 0.6],
};
function impact(p, n, m) {
  const c = DUST[m] || DUST.stone;
  for (let i = 0; i < (m === 'metal' ? 2 : 5); i++)
    part({
      x: p[0],
      y: p[1],
      z: p[2],
      vx: n[0] * rnd(0.4, 2.2) + rnd(-0.5, 0.5),
      vy: n[1] * rnd(0.4, 2.4) + rnd(0, 0.7),
      vz: n[2] * rnd(0.4, 2.2) + rnd(-0.5, 0.5),
      dr: 3.2,
      l: rnd(0.4, 1),
      s0: 0.05,
      s1: rnd(0.25, 0.5),
      r: c[0],
      gc: c[1],
      b: c[2],
      a: 0.5,
    });
  if (m === 'metal' || m === 'stone')
    for (let i = 0; i < (m === 'metal' ? 11 : 4); i++) {
      const v = [n[0] + rnd(-0.8, 0.8), n[1] + rnd(-0.5, 0.9), n[2] + rnd(-0.8, 0.8)],
        s = rnd(2, 7);
      part({
        x: p[0],
        y: p[1],
        z: p[2],
        vx: v[0] * s,
        vy: v[1] * s,
        vz: v[2] * s,
        g: 9,
        dr: 0.6,
        l: rnd(0.12, 0.4),
        s0: 0.008,
        s1: 0.004,
        r: 9,
        gc: 5,
        b: 1.8,
        k: 1,
        st: 0.022,
      });
    }
  if (m === 'water') {
    for (let i = 0; i < 9; i++)
      part({
        x: p[0],
        y: p[1],
        z: p[2],
        vx: rnd(-0.6, 0.6),
        vy: rnd(1.5, 4.5),
        vz: rnd(-0.6, 0.6),
        g: 9,
        l: 0.7,
        s0: 0.05,
        s1: 0.14,
        r: c[0],
        gc: c[1],
        b: c[2],
        a: 0.55,
      });
    return;
  }
  if (m !== 'water') decal(p, n, rnd(0.05, 0.075) * (m === 'plaster' ? 1.5 : 1), 0, c);
}
function blood(p, d, n = 8) {
  for (let i = 0; i < n; i++)
    part({
      x: p[0],
      y: p[1],
      z: p[2],
      vx: d[0] * rnd(0.3, 2.6) + rnd(-0.9, 0.9),
      vy: rnd(-0.2, 1.8),
      vz: d[2] * rnd(0.3, 2.6) + rnd(-0.9, 0.9),
      g: 6,
      dr: 1.5,
      l: rnd(0.25, 0.6),
      s0: 0.04,
      s1: rnd(0.06, 0.15),
      r: 0.13,
      gc: 0.008,
      b: 0.006,
      a: 0.85,
      k: 3,
    });
  const h = rayW(p, norm([d[0] + rnd(-0.2, 0.2), d[1] - 0.35, d[2] + rnd(-0.2, 0.2)]), 3.2);
  if (h && h.mat !== 'water') decal(M(p, d, h), h.n, rnd(0.14, 0.34), 1);
}
const M = (p, d, h) => h.p || (h.p = [p[0] + h.dir[0] * h.t, p[1] + h.dir[1] * h.t, p[2] + h.dir[2] * h.t]);
{
  const rw = rayWorld;
  window.rayW = (o, d, m) => {
    const h = rw(o, d, m);
    if (h) {
      h.dir = d;
      h.p = [o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t];
    }
    return h;
  };
}
function explode(it, by) {
  if (it.hide) return;
  it.hide = true;
  it.b.off = true;
  const x = it.x,
    y = it.y + 0.5,
    z = it.z;
  snd.boom(x, z);
  boom = [x, y + 0.6, z, 1];
  const d = Math.hypot(x - pl.x, z - pl.z);
  pl.shake = Math.max(pl.shake, clamp(1.6 - d * 0.07, 0, 1.4));
  buzz(120);
  for (let i = 0; i < 20; i++) {
    const a = rnd(6.28),
      s = rnd(1, 6);
    part({
      x,
      y,
      z,
      vx: Math.cos(a) * s,
      vy: rnd(0.6, 5.5),
      vz: Math.sin(a) * s,
      dr: 2.6,
      l: rnd(0.25, 0.6),
      s0: 0.5,
      s1: rnd(1.3, 2.4),
      r: 9,
      gc: 3.6,
      b: 0.8,
      a: 0.9,
      k: 2,
    });
  }
  for (let i = 0; i < 22; i++) {
    const a = rnd(6.28),
      s = rnd(0.4, 3.4);
    part({
      x,
      y: y + rnd(0, 0.7),
      z,
      vx: Math.cos(a) * s,
      vy: rnd(0.7, 3),
      vz: Math.sin(a) * s,
      g: -0.35,
      dr: 1.3,
      l: rnd(1.6, 3.6),
      s0: 0.6,
      s1: rnd(1.8, 3.6),
      r: 0.075,
      gc: 0.065,
      b: 0.058,
      a: 0.62,
    });
  }
  for (let i = 0; i < 34; i++) {
    const a = rnd(6.28),
      s = rnd(4, 15);
    part({
      x,
      y,
      z,
      vx: Math.cos(a) * s,
      vy: rnd(2, 11),
      vz: Math.sin(a) * s,
      g: 11,
      dr: 0.5,
      l: rnd(0.4, 1.1),
      s0: 0.014,
      s1: 0.005,
      r: 12,
      gc: 5,
      b: 1.2,
      k: 1,
      st: 0.022,
    });
  }
  decal([x, ground(x, z) + 0.01, z], [0, 1, 0], 1.5, 0, [0.05, 0.045, 0.04]);
  for (const q of zs) {
    const r = Math.hypot(q.x - x, q.y + 0.8 - y, q.z - z);
    if (!q.dead && r < 6.2)
      hurtZ(q, 280 * Math.pow(1 - r / 6.6, 0.8), norm([q.x - x, 0.5, q.z - z]), false, 'boom');
  }
  if (isNet()) {
    if (by === you) netAll({ k: 'gas', i: W.gas.indexOf(it) });
    else if (by && by.net) {
      net.lastBy = by.id;
      net.lastT = nowMs();
      net.lastH = false;
    }
  } else
    for (const b of bots) {
      const r = Math.hypot(b.x - x, b.y + 0.8 - y, b.z - z);
      if (!b.dead && r < 6) hurtBot(b, 190 * Math.pow(1 - r / 6.4, 0.8), norm([b.x - x, 0.4, b.z - z]), by);
    }
  if (d < 5.5 && Math.abs(pl.y + 1 - y) < 4) hurtP(58 * (1 - d / 5.8), x, z, 'a gas cylinder');
  for (const g of W.gas)
    if (!g.hide && g !== it && Math.hypot(g.x - x, g.z - z) < 5.5)
      setTimeout(() => explode(g, by), 160 + Math.random() * 160);
}
