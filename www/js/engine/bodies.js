// Sculpted bodies turned into skinned meshes, and grass.
'use strict';

function sdPrim(p, x, y, z) {
  let d;
  if (p.t === 'c') {
    const a = p.a,
      b = p.b,
      bx = b[0] - a[0],
      by = b[1] - a[1],
      bz = b[2] - a[2],
      l = bx * bx + by * by + bz * bz || 1,
      px = x - a[0],
      py = y - a[1],
      pz = z - a[2],
      h = clamp((px * bx + py * by + pz * bz) / l, 0, 1);
    d = Math.hypot(px - bx * h, py - by * h, pz - bz * h) - mix(p.r, p.r2 ?? p.r, h);
  } else {
    const c = p.a,
      r = p.b,
      X = (x - c[0]) / r[0],
      Y = (y - c[1]) / r[1],
      Z = (z - c[2]) / r[2],
      k0 = Math.hypot(X, Y, Z),
      k1 = Math.hypot(X / r[0], Y / r[1], Z / r[2]);
    d = k0 < 1e-4 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
  }
  return d;
}
function sdf(ps, x, y, z) {
  let d = 9;
  for (const p of ps) {
    const e = sdPrim(p, x, y, z);
    if (p.sub) {
      const k = p.k || 0.01,
        h = clamp(0.5 - (0.5 * (d + e)) / k, 0, 1);
      d = mix(d, -e, h) + k * h * (1 - h);
    } else {
      const k = p.k || 0.02,
        h = clamp(0.5 + (0.5 * (d - e)) / k, 0, 1);
      d = mix(d, e, h) - k * h * (1 - h);
    }
  }
  return d;
}
function netMesh(ps, lo, hi, s, sink, disp) {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / s) + 1),
    [a, b, c] = n,
    F = new Float32Array(a * b * c),
    f = (x, y, z) => sdf(ps, x, y, z) + (disp ? disp(x, y, z) : 0);
  for (let k = 0, q = 0; k < c; k++)
    for (let j = 0; j < b; j++)
      for (let i = 0; i < a; i++) F[q++] = f(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s);
  const id = new Int32Array(a * b * c).fill(-1),
    base = sink.v.length / 28;
  let cnt = 0;
  const E8 = [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
      [0, 2],
      [1, 3],
      [4, 6],
      [5, 7],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ],
    bl = s * 0.9;
  for (let k = 0; k < c - 1; k++)
    for (let j = 0; j < b - 1; j++)
      for (let i = 0; i < a - 1; i++) {
        const q = i + a * (j + b * k),
          g = [];
        let m = 0;
        for (let o = 0; o < 8; o++) {
          const v = F[q + (o & 1) + ((o >> 1) & 1) * a + (o >> 2) * a * b];
          g.push(v);
          if (v < 0) m |= 1 << o;
        }
        if (m === 0 || m === 255) continue;
        let x = 0,
          y = 0,
          z = 0,
          t = 0;
        for (const [u, w] of E8) {
          if (g[u] < 0 === g[w] < 0) continue;
          const r = g[u] / (g[u] - g[w]);
          x += mix(u & 1, w & 1, r);
          y += mix((u >> 1) & 1, (w >> 1) & 1, r);
          z += mix(u >> 2, w >> 2, r);
          t++;
        }
        x = lo[0] + (i + x / t) * s;
        y = lo[1] + (j + y / t) * s;
        z = lo[2] + (k + z / t) * s;
        const e = s * 0.6,
          N = norm([
            f(x + e, y, z) - f(x - e, y, z),
            f(x, y + e, z) - f(x, y - e, z),
            f(x, y, z + e) - f(x, y, z - e),
          ]);
        // bone + material weights from the closest shapes
        const W = {},
          C = [0, 0, 0, 0];
        let dm = 9,
          eye = 0;
        const ds = ps.map((p) => (p.sub ? 9 : sdPrim(p, x, y, z)));
        for (const d of ds) dm = Math.min(dm, d);
        ps.forEach((p, i) => {
          if (p.sub) return;
          const w = Math.exp(-(ds[i] - dm) / bl);
          W[p.n] = (W[p.n] || 0) + w;
          const w2 = Math.exp(-(ds[i] - dm) / (s * 0.35));
          if (p.m === 4) eye += w2;
          else C[p.mf ? p.mf(x, y, z) : p.m] += w2;
        });
        const B = Object.entries(W)
          .sort((p, q) => q[1] - p[1])
          .slice(0, 4);
        while (B.length < 4) B.push([0, 0]);
        const ws = B.reduce((p, q) => p + q[1], 0),
          cs = Math.max(C[0] + C[1] + C[2] + C[3] + eye, 1e-6);
        // cheap occlusion: sample outward
        const ao = clamp(
          0.35 + 0.65 * (f(x + N[0] * s * 4, y + N[1] * s * 4, z + N[2] * s * 4) / (s * 4)),
          0.25,
          1,
        );
        const dv = new DataView(new ArrayBuffer(28));
        dv.setFloat32(0, x, true);
        dv.setFloat32(4, y, true);
        dv.setFloat32(8, z, true);
        N.forEach((v, i) => dv.setInt8(12 + i, Math.round(v * 127)));
        let left = 255;
        B.forEach((p, i) => {
          dv.setUint8(16 + i, +p[0]);
          const w = i < 3 ? Math.round((p[1] / ws) * 255) : left;
          dv.setUint8(20 + i, Math.max(0, i < 3 ? w : left));
          left -= w;
        });
        const o = new Uint8Array(dv.buffer);
        sink.v.push(...o);
        sink.c.push(
          ...C.map((v) => Math.round((v / cs) * 255)),
          Math.round(ao * 255),
          Math.round(clamp(eye / cs, 0, 1) * 255),
          0,
          0,
        );
        id[q] = base + cnt++;
      }
  const ax = [1, a, a * b];
  for (let k = 1; k < c - 1; k++)
    for (let j = 1; j < b - 1; j++)
      for (let i = 1; i < a - 1; i++) {
        const q = i + a * (j + b * k);
        for (let d = 0; d < 3; d++) {
          const s0 = F[q] < 0,
            s1 = F[q + ax[d]] < 0;
          if (s0 === s1) continue;
          const u = ax[(d + 1) % 3],
            v = ax[(d + 2) % 3],
            A = id[q - u - v],
            B = id[q - v],
            C2 = id[q],
            D = id[q - u];
          if (A < 0 || B < 0 || C2 < 0 || D < 0) continue;
          if (s0) sink.i.push(A, B, C2, A, C2, D);
          else sink.i.push(A, C2, B, A, D, C2);
        }
      }
}
function skinVAO(sk) {
  const a = gl.createVertexArray(),
    v = buf(gl.ARRAY_BUFFER, new Uint8Array(sk.v)),
    c = buf(gl.ARRAY_BUFFER, new Uint8Array(sk.c)),
    ib = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(sk.i));
  gl.bindVertexArray(a);
  gl.bindBuffer(gl.ARRAY_BUFFER, v);
  for (const [l, n, t, nm, o] of [
    [0, 3, gl.FLOAT, false, 0],
    [1, 3, gl.BYTE, true, 12],
    [2, 4, gl.UNSIGNED_BYTE, false, 16],
    [3, 4, gl.UNSIGNED_BYTE, true, 20],
  ]) {
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, n, t, nm, 28, o);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, c);
  gl.enableVertexAttribArray(4);
  gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, 8, 0);
  gl.enableVertexAttribArray(5);
  gl.vertexAttribPointer(5, 2, gl.UNSIGNED_BYTE, true, 8, 4);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bindVertexArray(null);
  return { vao: a, n: sk.i.length };
}

function grassPatch(x, z, r, v, ok) {
  const n = Math.floor(3.1416 * r * r * 1.9 * v),
    d = new Float32Array(n * 12);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283,
      q = Math.sqrt(Math.random()) * r,
      px = x + Math.cos(a) * q,
      pz = z + Math.sin(a) * q;
    if (!ok(px, pz)) continue;
    const t = Math.random();
    d.set(
      [
        px,
        ground(px, pz) - 0.03,
        pz,
        Math.random() * 6.283,
        mix(0.34, 0.2, t),
        mix(0.31, 0.23, t),
        mix(0.12, 0.07, t),
        mix(0.75, 1.25, Math.random()) * (1 - 0.35 * Math.pow(q / r, 4)),
        0,
        0,
        0,
        0,
      ],
      k++ * 12,
    );
  }
  const vao = gl.createVertexArray(),
    b = buf(gl.ARRAY_BUFFER, d.subarray(0, k * 12));
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  (E.grass ||= []).push({ x, z, r, v, n: k, vao });
}
