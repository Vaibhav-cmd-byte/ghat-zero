// Walls, floors and lines of sight.
'use strict';

const local = (b, x, z) => {
  const dx = x - b.x,
    dz = z - b.z;
  return [dx * b.c - dz * b.s, dx * b.s + dz * b.c];
};
const worldv = (b, x, z) => [x * b.c + z * b.s, -x * b.s + z * b.c];
const near = new Map(),
  NONE = [];
function indexBoxes() {
  near.clear();
  for (const b of W.boxes) {
    const ex = Math.abs(b.hx * b.c) + Math.abs(b.hz * b.s) + 0.6,
      ez = Math.abs(b.hx * b.s) + Math.abs(b.hz * b.c) + 0.6;
    for (let i = Math.floor((b.x - ex) / 4); i <= Math.floor((b.x + ex) / 4); i++)
      for (let j = Math.floor((b.z - ez) / 4); j <= Math.floor((b.z + ez) / 4); j++) {
        const k = i * 1000 + j;
        let l = near.get(k);
        if (!l) near.set(k, (l = []));
        l.push(b);
      }
  }
}
const nearBoxes = (x, z) => near.get(Math.floor(x / 4) * 1000 + Math.floor(z / 4)) || NONE;
let stampN = 1;
// push a circle out of every box that is in the way at this height
function pushOut(o, r, feet, h, step) {
  for (let it = 0; it < 2; it++)
    for (const b of nearBoxes(o.x, o.z)) {
      if (b.off || b.y1 < feet + step || b.y0 > feet + h) continue;
      const [lx, lz] = local(b, o.x, o.z),
        px = b.hx + r - Math.abs(lx),
        pz = b.hz + r - Math.abs(lz);
      if (px <= 0 || pz <= 0) continue;
      let qx = 0,
        qz = 0;
      const ex = Math.abs(lx) - b.hx,
        ez = Math.abs(lz) - b.hz;
      if (ex > 0 && ez > 0) {
        const d = Math.hypot(ex, ez);
        if (d >= r) continue;
        qx = ((Math.sign(lx) * ex) / d) * (r - d);
        qz = ((Math.sign(lz) * ez) / d) * (r - d);
      } else if (px < pz) qx = px * (Math.sign(lx) || 1);
      else qz = pz * (Math.sign(lz) || 1);
      const [wx, wz] = worldv(b, qx, qz);
      o.x += wx;
      o.z += wz;
    }
}
function floorAt(x, z, feet, step, r = 0.2) {
  let g = ground(x, z);
  for (const b of nearBoxes(x, z)) {
    if (b.off || b.y1 <= g || b.y1 > feet + step) continue;
    const [lx, lz] = local(b, x, z);
    if (Math.abs(lx) < b.hx + r && Math.abs(lz) < b.hz + r) g = b.y1;
  }
  return g;
}
// nearest world hit along a ray: {t,n,mat,b}
function hitBox(b, o, d, t0) {
  const px = o[0] - b.x,
    pz = o[2] - b.z,
    lx = px * b.c - pz * b.s,
    lz = px * b.s + pz * b.c,
    dx = d[0] * b.c - d[2] * b.s,
    dz = d[0] * b.s + d[2] * b.c;
  let a = -1e9,
    c = 1e9,
    ax = 0,
    sg = 1;
  for (let i = 0; i < 3; i++) {
    const P = i === 0 ? lx : i === 1 ? o[1] - (b.y0 + b.y1) / 2 : lz,
      D = i === 0 ? dx : i === 1 ? d[1] : dz,
      H = i === 0 ? b.hx : i === 1 ? (b.y1 - b.y0) / 2 : b.hz;
    if (Math.abs(D) < 1e-8) {
      if (Math.abs(P) > H) return 0;
      continue;
    }
    let u = (-H - P) / D,
      v = (H - P) / D,
      s = -1;
    if (u > v) {
      const w = u;
      u = v;
      v = w;
      s = 1;
    }
    if (u > a) {
      a = u;
      ax = i;
      sg = s;
    }
    if (v < c) c = v;
  }
  if (a > c || a < 0.02 || a >= t0) return 0;
  hitBox.ax = ax;
  hitBox.sg = sg;
  return a;
}
// walk the 4 m cells along a ray; fn(box list) returns true to stop
function walkCells(o, d, max, fn) {
  let i = Math.floor(o[0] / 4),
    j = Math.floor(o[2] / 4);
  const si = d[0] > 0 ? 1 : -1,
    sj = d[2] > 0 ? 1 : -1,
    tx = Math.abs(d[0]) < 1e-9 ? 1e9 : 4 / Math.abs(d[0]),
    tz = Math.abs(d[2]) < 1e-9 ? 1e9 : 4 / Math.abs(d[2]);
  let a = Math.abs(d[0]) < 1e-9 ? 1e9 : ((d[0] > 0 ? i + 1 : i) * 4 - o[0]) / d[0],
    b = Math.abs(d[2]) < 1e-9 ? 1e9 : ((d[2] > 0 ? j + 1 : j) * 4 - o[2]) / d[2],
    t = 0;
  for (let n = 0; n < 200; n++) {
    const l = near.get(i * 1000 + j);
    const e = Math.min(a, b);
    if (l && fn(l, e)) return;
    t = e;
    if (t > max) return;
    if (a < b) {
      i += si;
      a += tx;
    } else {
      j += sj;
      b += tz;
    }
  }
}
function rayWorld(o, d, max) {
  let t = max,
    n = null,
    mat = 'stone',
    hb = null;
  const st = ++stampN;
  walkCells(o, d, max, (l, e) => {
    for (const b of l) {
      if (b.st === st || b.off) continue;
      b.st = st;
      const h = hitBox(b, o, d, t);
      if (!h) continue;
      t = h;
      hb = b;
      mat = b.mat;
      const ax = hitBox.ax,
        s = hitBox.sg;
      n =
        ax === 1
          ? [0, s, 0]
          : ax === 0
            ? ((w) => [w[0], 0, w[1]])(worldv(b, s, 0))
            : ((w) => [w[0], 0, w[1]])(worldv(b, 0, s));
    }
    return t <= e;
  });
  const G = (x, z) => (z > -9 ? Math.max(-12.02, ground(x, z)) : ground(x, z));
  if (o[2] <= -40.01 && o[2] + d[2] * t <= -40.01) {
    if (d[1] < -1e-6) {
      const g = -o[1] / d[1];
      if (g > 0 && g < t) {
        t = g;
        n = [0, 1, 0];
        mat = 'dirt';
        hb = null;
      }
    }
  } else
    for (let q = 0.35, s = 0.35; q < t; q += s) {
      const x = o[0] + d[0] * q,
        z = o[2] + d[2] * q;
      if (o[1] + d[1] * q < G(x, z)) {
        let a = q - s,
          b = q;
        for (let i = 0; i < 6; i++) {
          const m = (a + b) / 2;
          if (o[1] + d[1] * m < G(o[0] + d[0] * m, o[2] + d[2] * m)) b = m;
          else a = m;
        }
        t = a;
        const zz = o[2] + d[2] * b,
          xx = o[0] + d[0] * b,
          gg = ground(xx, zz);
        n = gg - (o[1] + d[1] * a) > 0.06 && zz < 0 && zz > -40 ? [0, 0, 1] : [0, 1, 0];
        mat = gg < -12.02 && zz > -9 ? 'water' : zz > -40 ? 'stone' : 'dirt';
        hb = null;
        break;
      }
      if (q > 40) s = 0.8;
    }
  return n ? { t, n, mat, b: hb } : null;
}
// quick yes/no line of sight
function clearLine(ax, ay, az, bx, by, bz) {
  const L = Math.hypot(bx - ax, by - ay, bz - az) || 1,
    o = [ax, ay, az],
    d = [(bx - ax) / L, (by - ay) / L, (bz - az) / L];
  let ok = true;
  const st = ++stampN;
  walkCells(o, d, L - 0.1, (l) => {
    for (const b of l) {
      if (b.st === st || b.off || b.gas) continue;
      b.st = st;
      if (hitBox(b, o, d, L - 0.1)) {
        ok = false;
        return true;
      }
    }
  });
  if (ok && (az > -40 || bz > -40))
    for (let q = 1.5; q < L - 1; q += 1.5)
      if (ay + d[1] * q < ground(ax + d[0] * q, az + d[2] * q)) return false;
  return ok;
}
