// Matrices, vectors and random helpers.
'use strict';

const M4 = {
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o[c * 4 + r] =
          a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  persp(f, a, n, r) {
    const t = 1 / Math.tan(f / 2),
      o = new Float32Array(16);
    o[0] = t / a;
    o[5] = t;
    o[10] = (r + n) / (n - r);
    o[11] = -1;
    o[14] = (2 * r * n) / (n - r);
    return o;
  },
  ortho(w, h, n, f) {
    const o = new Float32Array(16);
    o[0] = 1 / w;
    o[5] = 1 / h;
    o[10] = -2 / (f - n);
    o[14] = -(f + n) / (f - n);
    o[15] = 1;
    return o;
  },
  id() {
    const o = new Float32Array(16);
    o[0] = o[5] = o[10] = o[15] = 1;
    return o;
  },
  tr(x, y, z) {
    const o = M4.id();
    o[12] = x;
    o[13] = y;
    o[14] = z;
    return o;
  },
  rx(a) {
    const o = M4.id(),
      c = Math.cos(a),
      s = Math.sin(a);
    o[5] = c;
    o[6] = s;
    o[9] = -s;
    o[10] = c;
    return o;
  },
  ry(a) {
    const o = M4.id(),
      c = Math.cos(a),
      s = Math.sin(a);
    o[0] = c;
    o[2] = -s;
    o[8] = s;
    o[10] = c;
    return o;
  },
  rz(a) {
    const o = M4.id(),
      c = Math.cos(a),
      s = Math.sin(a);
    o[0] = c;
    o[1] = s;
    o[4] = -s;
    o[5] = c;
    return o;
  },
  sc(x, y, z) {
    const o = M4.id();
    o[0] = x;
    o[5] = y;
    o[10] = z;
    return o;
  },
  chain(...m) {
    return m.reduce(M4.mul);
  },
  pt(m, p) {
    return [
      m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
      m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
      m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
    ];
  },
  dir(m, p) {
    return [
      m[0] * p[0] + m[4] * p[1] + m[8] * p[2],
      m[1] * p[0] + m[5] * p[1] + m[9] * p[2],
      m[2] * p[0] + m[6] * p[1] + m[10] * p[2],
    ];
  },
  rigidInv(m) {
    const o = new Float32Array(16);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[c * 4 + r] = m[r * 4 + c];
    for (let r = 0; r < 3; r++) o[12 + r] = -(o[r] * m[12] + o[4 + r] * m[13] + o[8 + r] * m[14]);
    o[15] = 1;
    return o;
  },
  inv(a) {
    const o = new Float32Array(16),
      b = [];
    const [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P] = a;
    b[0] = A * F - B * E;
    b[1] = A * G - C * E;
    b[2] = A * H - D * E;
    b[3] = B * G - C * F;
    b[4] = B * H - D * F;
    b[5] = C * H - D * G;
    b[6] = I * N - J * M;
    b[7] = I * O - K * M;
    b[8] = I * P - L * M;
    b[9] = J * O - K * N;
    b[10] = J * P - L * N;
    b[11] = K * P - L * O;
    const d = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]);
    o[0] = (F * b[11] - G * b[10] + H * b[9]) * d;
    o[1] = (C * b[10] - B * b[11] - D * b[9]) * d;
    o[2] = (N * b[5] - O * b[4] + P * b[3]) * d;
    o[3] = (K * b[4] - J * b[5] - L * b[3]) * d;
    o[4] = (G * b[8] - E * b[11] - H * b[7]) * d;
    o[5] = (A * b[11] - C * b[8] + D * b[7]) * d;
    o[6] = (O * b[2] - M * b[5] - P * b[1]) * d;
    o[7] = (I * b[5] - K * b[2] + L * b[1]) * d;
    o[8] = (E * b[10] - F * b[8] + H * b[6]) * d;
    o[9] = (B * b[8] - A * b[10] - D * b[6]) * d;
    o[10] = (M * b[4] - N * b[2] + P * b[0]) * d;
    o[11] = (J * b[2] - I * b[4] - L * b[0]) * d;
    o[12] = (F * b[7] - E * b[9] - G * b[6]) * d;
    o[13] = (A * b[9] - B * b[7] + C * b[6]) * d;
    o[14] = (N * b[1] - M * b[3] - O * b[0]) * d;
    o[15] = (I * b[3] - J * b[1] + K * b[0]) * d;
    return o;
  },
};
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  mix = (a, b, t) => a + (b - a) * t,
  sstep = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
