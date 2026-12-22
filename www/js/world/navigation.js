// Path finding.
'use strict';

function buildGrid() {
  const w = W.GX * 2,
    h = W.GZ,
    B = (W.block = new Uint8Array(w * h)),
    H = (W.gh = new Float32Array(w * h));
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i - W.GX + 0.5,
        z = -j - 0.5,
        g = (H[i + j * w] = ground(x, z));
      if (Math.abs(x) > LIM.x - 1 || z < LIM.z0 + 1 || z > -6.5) B[i + j * w] = 1;
      for (const b of nearBoxes(x, z)) {
        if (b.gas || b.y1 < g + 0.5 || b.y0 > g + 1.6) continue;
        const [lx, lz] = local(b, x, z);
        /* thin walls must still cover a whole cell, or routes leak through them */ if (
          Math.abs(lx) < b.hx + Math.max(0.3, 0.53 - b.hx) &&
          Math.abs(lz) < b.hz + Math.max(0.3, 0.53 - b.hz)
        ) {
          B[i + j * w] = 1;
          break;
        }
      }
    }
  W.dist = new Float32Array(w * h);
  W.q = new Int32Array(w * h * 2);
  // anything not reachable from the road is dead ground
  W.dead = new Uint8Array(w * h);
  flow(4, -70, 1e9);
  for (let i = 0; i < w * h; i++) if (!B[i] && W.dist[i] > 1e5) W.dead[i] = 1;
  W.gs = new Float32Array(w * h);
  W.par = new Int32Array(w * h);
  W.stamp = new Int32Array(w * h);
  W.sn = 0;
}
function openCell(x, z, R = 9) {
  const c = cell(clamp(x, -LIM.x + 2, LIM.x - 2), clamp(z, LIM.z0 + 2, -8)),
    w = W.GX * 2;
  if (c >= 0 && !W.block[c] && !W.dead[c]) return c;
  const i0 = c % w,
    j0 = Math.floor(c / w);
  for (let r = 1; r <= R; r++)
    for (let a = -r; a <= r; a++)
      for (const [i, j] of [
        [i0 + a, j0 - r],
        [i0 + a, j0 + r],
        [i0 - r, j0 + a],
        [i0 + r, j0 + a],
      ]) {
        if (i < 1 || j < 1 || i >= w - 1 || j >= W.GZ - 1) continue;
        const n = i + j * w;
        if (!W.block[n] && !W.dead[n]) return n;
      }
  return -1;
}
const cellPos = (c) => {
  const w = W.GX * 2,
    x = (c % w) - W.GX + 0.5,
    z = -Math.floor(c / w) - 0.5;
  return { x, y: ground(x, z), z };
};
// A* on the 1 m grid, then pulled tight
const HP = { k: new Float32Array(60000), v: new Int32Array(60000), n: 0 };
function hpush(k, v) {
  let i = HP.n++;
  const K = HP.k,
    V = HP.v;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (K[p] <= k) break;
    K[i] = K[p];
    V[i] = V[p];
    i = p;
  }
  K[i] = k;
  V[i] = v;
}
function hpop() {
  const K = HP.k,
    V = HP.v,
    r = V[0],
    n = --HP.n,
    k = K[n],
    v = V[n];
  let i = 0;
  for (;;) {
    let c = i * 2 + 1;
    if (c >= n) break;
    if (c + 1 < n && K[c + 1] < K[c]) c++;
    if (K[c] >= k) break;
    K[i] = K[c];
    V[i] = V[c];
    i = c;
  }
  K[i] = k;
  V[i] = v;
  return r;
}
function walkable(a, b) {
  const w = W.GX * 2;
  let x0 = a % w,
    y0 = Math.floor(a / w);
  const x1 = b % w,
    y1 = Math.floor(b / w),
    n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
  let p = a;
  for (let i = 1; i <= n; i++) {
    const X = Math.round(x0 + ((x1 - x0) * i) / n),
      Y = Math.round(y0 + ((y1 - y0) * i) / n),
      c = X + Y * w;
    if (W.block[c] || Math.abs(W.gh[c] - W.gh[p]) > 1.05) return false;
    if (c !== p && Math.abs(c - p) !== 1 && Math.abs(c - p) !== w) {
      const px = p % w,
        py = Math.floor(p / w);
      if (W.block[px + Y * w] || W.block[X + py * w]) return false;
    }
    p = c;
  }
  return true;
}
// first cell of a route: when I stand hard against a wall, pick a free cell on MY side of it
function startCell(x, z) {
  const c = cell(x, z);
  if (c >= 0 && !W.block[c] && !W.dead[c]) return c;
  const y = ground(x, z) + 0.9,
    w = W.GX * 2;
  let b = -1,
    bd = 9;
  if (c >= 0)
    for (let j = -2; j <= 2; j++)
      for (let i = -2; i <= 2; i++) {
        const n = c + i + j * w;
        if (n < 0 || n >= W.block.length || W.block[n] || W.dead[n]) continue;
        const p = cellPos(n),
          d = Math.hypot(p.x - x, p.z - z);
        if (d < bd && clearLine(x, y, z, p.x, y, p.z)) {
          bd = d;
          b = n;
        }
      }
  return b >= 0 ? b : openCell(x, z, 3);
}
function findPath(ax, az, bx, bz, maxN = 16000) {
  const s = startCell(ax, az),
    g = openCell(bx, bz);
  if (s < 0 || g < 0) return null;
  const w = W.GX * 2,
    S = ++W.sn,
    G = W.gs,
    P = W.par,
    T = W.stamp,
    B = W.block,
    H = W.gh,
    gx = g % w,
    gy = Math.floor(g / w),
    h = (c) => {
      const a = Math.abs((c % w) - gx),
        b = Math.abs(Math.floor(c / w) - gy);
      return (a + b - 0.59 * Math.min(a, b)) * 1.25;
    };
  HP.n = 0;
  G[s] = 0;
  P[s] = -1;
  T[s] = S;
  hpush(h(s), s);
  let n = 0,
    best = s,
    bh = 1e9;
  while (HP.n && n++ < maxN) {
    const c = hpop();
    if (c === g) {
      best = g;
      break;
    }
    const q = h(c);
    if (q < bh) {
      bh = q;
      best = c;
    }
    const i = c % w,
      gc = G[c];
    for (let k = 0; k < 8; k++) {
      const dx = k < 4 ? (k === 0 ? 1 : k === 1 ? -1 : 0) : k & 1 ? 1 : -1,
        dy = k < 4 ? (k === 2 ? 1 : k === 3 ? -1 : 0) : k & 2 ? 1 : -1,
        m = c + dx + dy * w;
      if (i + dx < 0 || i + dx >= w || m < 0 || m >= B.length || B[m]) continue;
      if (k > 3 && (B[c + dx] || B[c + dy * w])) continue;
      if (Math.abs(H[m] - H[c]) > 1.05) continue;
      const e = gc + (k > 3 ? 1.41 : 1) + (B[m + 1] || B[m - 1] || B[m + w] || B[m - w] ? 0.35 : 0);
      if (T[m] !== S || e < G[m] - 0.001) {
        T[m] = S;
        G[m] = e;
        P[m] = c;
        if (HP.n < 59000) hpush(e + h(m), m);
      }
    }
  }
  const L = [];
  for (let c = best; c >= 0; c = P[c]) L.push(c);
  L.reverse();
  const o = [];
  let i = 0;
  while (i < L.length - 1) {
    let j = Math.min(L.length - 1, i + 40);
    while (j > i + 1 && !walkable(L[i], L[j])) j = j - i > 8 ? j - 4 : j - 1;
    o.push(cellPos(L[j]));
    i = j;
  }
  o.full = best === g;
  o.goal = cellPos(g);
  findPath.n = n;
  return o;
}
const cell = (x, z) => {
  const i = Math.floor(x + W.GX),
    j = Math.floor(-z);
  return i < 0 || j < 0 || i >= W.GX * 2 || j >= W.GZ ? -1 : i + j * W.GX * 2;
};
function flow(px, pz, lim = 95) {
  const w = W.GX * 2,
    D = W.dist,
    Q = W.q,
    B = W.block,
    H = W.gh;
  D.fill(1e6);
  let s = cell(px, pz);
  if (s < 0) return;
  let a = 0,
    b = 0;
  const seed = (c) => {
    if (c >= 0 && c < B.length && D[c] > 1) {
      D[c] = 0;
      Q[b++] = c;
    }
  };
  seed(s);
  if (B[s]) for (const o of [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1]) if (!B[s + o]) seed(s + o);
  while (a < b) {
    const c = Q[a++],
      i = c % w,
      d = D[c];
    if (d > lim) continue;
    for (const [o, k] of [
      [1, 1],
      [-1, 1],
      [w, 1],
      [-w, 1],
      [w + 1, 1.41],
      [w - 1, 1.41],
      [-w + 1, 1.41],
      [-w - 1, 1.41],
    ]) {
      const n = c + o;
      if (n < 0 || n >= B.length || Math.abs((n % w) - i) > 1 || B[n]) continue;
      if (k > 1 && (B[c + (o > 0 ? w : -w)] || B[c + (o === w + 1 || o === -w + 1 ? 1 : -1)])) continue;
      if (H[c] - H[n] > 1.05) continue;
      const e = d + k;
      if (e < D[n] - 0.01) {
        D[n] = e;
        if (b < Q.length) Q[b++] = n;
      }
    }
  }
}
function flowDir(x, z) {
  const c = cell(x, z),
    w = W.GX * 2;
  if (c < 0) return null;
  let best = W.dist[c] > 1e5 ? 1e6 : W.dist[c],
    dir = null;
  const i = c % w;
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    const n = c + dx - dz * w;
    if (n < 0 || n >= W.dist.length || Math.abs((n % w) - i) > 1) continue;
    if (dx && dz && (W.block[c + dx] || W.block[c - dz * w])) continue;
    const d = W.dist[n] + (dx && dz ? 0.0 : 0);
    if (d < best) {
      best = d;
      const cx = (n % w) - W.GX + 0.5,
        cz = -Math.floor(n / w) - 0.5;
      dir = norm([cx - x, 0, cz - z]);
    }
  }
  return dir;
}
