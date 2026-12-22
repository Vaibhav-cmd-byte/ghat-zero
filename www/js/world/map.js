// Map layout: ghats, bazaar, basti, western town and hidden loot spots.
'use strict';

// Units: metres. y = 0 is the promenade, the Ganga is at y = -12. +z is the river, -z is the road and shops.
const W = { boxes: [], cyl: [], fires: [], spawns: [], drops: [], GX: 160, GZ: 304 };
function rng(s) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const LIM = { x: 150, z0: -292, z1: -5.2 };
function ground(x, z) {
  if (z >= 0) return -14.7;
  if (z <= -40) return 0;
  const i = clamp(Math.floor(-z * 4), 0, 159);
  if (Math.abs(x) < 10) return KIT.plat[i][clamp(Math.floor((x + 10) * 4), 0, 79)] / 100;
  return KIT.prof[i];
}
function box(x, z, hx, hz, y0, y1, yaw = 0, mat = 'stone', o = {}) {
  const b = { x, z, hx, hz, y0, y1, c: Math.cos(yaw), s: Math.sin(yaw), mat, ...o };
  W.boxes.push(b);
  return b;
}
// put a kit piece down together with its collider(s): [dx,dz,hx,hz,y0,y1,mat]
const COL = {
  Bldg: null,
  Train_EMU_Car: [[0, 0, 10.7, 1.6, -0.2, 4.2, 'metal']],
  Train_EMU_Cab: [[0, 0, 11, 1.6, -0.2, 4.2, 'metal']],
  Shed_Tin_01: [
    [0, -0.4, 1.3, 0.33, 0, 0.9, 'wood'],
    [0, -2.4, 1.5, 0.1, 0, 2.5, 'metal'],
    [0, -1.2, 1.75, 1.55, 2.55, 2.95, 'metal'],
  ],
  Shed_Tin_02: [
    [0, -0.4, 1.6, 0.33, 0, 0.9, 'wood'],
    [0, -2.6, 1.8, 0.1, 0, 2.5, 'metal'],
    [0, -1.3, 2.05, 1.65, 2.55, 2.95, 'metal'],
  ],
  Shed_Tin_03: [
    [0, -0.4, 1.9, 0.33, 0, 0.9, 'wood'],
    [0, -2.8, 2.1, 0.1, 0, 2.5, 'metal'],
    [0, -1.4, 2.35, 1.75, 2.55, 2.95, 'metal'],
  ],
  Chhatri_Umbrella: [[0, 0, 0.08, 0.08, 0, 2.5, 'wood']],
  Chowki_Platform: [[0, 0, 0.95, 0.65, 0, 0.45, 'wood']],
  Chhatri_Stone: [
    [0, 0, 2.1, 2.1, 0, 0.62, 'stone'],
    [-1.1, -1.1, 0.2, 0.2, 0.6, 3, 'stone'],
    [1.1, -1.1, 0.2, 0.2, 0.6, 3, 'stone'],
    [-1.1, 1.1, 0.2, 0.2, 0.6, 3, 'stone'],
    [1.1, 1.1, 0.2, 0.2, 0.6, 3, 'stone'],
    [0, 0, 1.5, 1.5, 3, 5, 'stone'],
  ],
  Electric_Pole: [[0, 0, 0.17, 0.17, 0, 9, 'metal']],
  Wall_Boundary_10m: [[0, 0, 5, 0.2, 0, 2.4, 'stone']],
  Flag_Pole_Saffron: [[0, 0, 0.15, 0.15, 0, 6, 'wood']],
  Temple_Small: [[0, 0, 1.45, 1.45, 0, 6.5, 'stone']],
  Sack_Pile_01: [[0, 0, 0.9, 0.72, 0, 0.95, 'cloth']],
  Sack_Pile_02: [[0, 0, 1.4, 0.85, 0, 1.5, 'cloth']],
  Sack_Pile_03: [[0, 0, 1.25, 0.85, 0, 1.5, 'cloth']],
  Drum_Blue: [[0, 0, 0.28, 0.28, 0, 0.95, 'metal']],
  Veg_Cart: [[-0.1, 0, 1.0, 0.48, 0, 1.0, 'wood']],
  Chai_Stall: [
    [0.1, -0.4, 1.15, 0.85, 0, 1.1, 'metal'],
    [0.1, -0.4, 1.3, 1, 2.2, 2.6, 'metal'],
  ],
  Wooden_Bench: [[0, 0, 0.75, 0.18, 0, 0.46, 'wood']],
  Matka_Stack: [[0, 0, 0.8, 0.42, 0, 0.85, 'stone']],
  Auto: [
    [0, 0, 1.3, 0.68, 0.2, 1.05, 'metal'],
    [-0.35, 0, 0.95, 0.68, 1, 1.82, 'metal'],
  ],
  Wall_Corrugated_6m: [[0, 0, 3, 0.12, 0, 2.5, 'metal']],
  GhatSteps_SideWall: null,
};
function put(n, x, z, yaw = 0, o = {}) {
  const y = o.y ?? ground(x, z);
  const it = place(n, x, y, z, yaw, o);
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  if (/^(Bldg|Shanty|Tenement|Trial_House|Shack|ArtDeco|Tower)/.test(n)) {
    const m = it.m,
      k = o.s || 1,
      hx = ((m.max[0] - m.min[0]) / 2 - 0.25) * k,
      hz = (-m.min[2] / 2) * k,
      H = /Shanty_1|Trial|Shack/.test(n) ? 2.7 : /2F|Village/.test(n) ? 6 : m.max[1] * k - 2;
    const cz = -hz;
    box(x + cz * s, z + cz * c, hx, hz, y, y + H, yaw, /Shack/.test(n) ? 'metal' : 'plaster', { big: 1 });
  }
  if (E.col[n])
    for (const [X, Z, hx, hz, y0, y1, mat] of E.col[n])
      box(x + X * c + Z * s, z - X * s + Z * c, hx, hz, y + y0, y + y1, yaw, mat);
  for (const [dx, dz, hx, hz, y0, y1, mat] of COL[n] || [])
    if (!o.ghost)
      it.b = box(x + dx * c + dz * s, z - dx * s + dz * c, hx, hz, y + y0, y + y1, yaw, mat, { it });
  return it;
}
// small builder for pieces the kit lacks (same vertex format)
function buildMesh(name, fn) {
  name = String(name);
  const V = [],
    I = [],
    mn = [1e9, 1e9, 1e9],
    mx = [-1e9, -1e9, -1e9],
    mi = (n) => KIT.mats.findIndex((m) => m[0] === n);
  fn((p, mat, uv, nn) => {
    const a = p[0],
      b = p[1],
      c = p[2],
      u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
      n = nn || norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]),
      k = V.length / 16,
      ax = Math.abs(n[1]) > 0.7 ? [0, 2] : Math.abs(n[0]) > 0.7 ? [2, 1] : [0, 1];
    p.forEach((q, i) => {
      const d = new DataView(new ArrayBuffer(16));
      q.forEach((x, j) => {
        d.setInt16(j * 2, clamp(Math.round(x * 600), -32767, 32767), true);
        mn[j] = Math.min(mn[j], x);
        mx[j] = Math.max(mx[j], x);
        d.setInt8(8 + j, Math.round(n[j] * 127));
      });
      d.setUint8(6, mi(mat));
      const t = uv ? uv[i] : [q[ax[0]] / 2, q[ax[1]] / 2];
      d.setInt16(12, clamp(t[0] * 1200, -32767, 32767), true);
      d.setInt16(14, clamp(t[1] * 1200, -32767, 32767), true);
      V.push(...new Uint8Array(d.buffer));
    });
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  E.mesh[name] = {
    vao: kitVAO(buf(gl.ARRAY_BUFFER, new Uint8Array(V)), buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I)), 0),
    off: 0,
    n: I.length,
    lo: I.length,
    min: mn,
    max: mx,
  };
}

E.col = {};
// box-built pieces: B adds six faces and, unless told not to, a collider
function solid(name, fn) {
  const C = [];
  buildMesh(name, (q) => {
    const B = (x0, y0, z0, x1, y1, z1, m, c = true, cm) => {
      const T = typeof m === 'string' ? { s: m, t: m } : m,
        f = (p, k) => q(p, k);
      f(
        [
          [x0, y0, z1],
          [x1, y0, z1],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
        T.s,
      );
      f(
        [
          [x1, y0, z0],
          [x0, y0, z0],
          [x0, y1, z0],
          [x1, y1, z0],
        ],
        T.s,
      );
      f(
        [
          [x1, y0, z1],
          [x1, y0, z0],
          [x1, y1, z0],
          [x1, y1, z1],
        ],
        T.s,
      );
      f(
        [
          [x0, y0, z0],
          [x0, y0, z1],
          [x0, y1, z1],
          [x0, y1, z0],
        ],
        T.s,
      );
      f(
        [
          [x0, y1, z1],
          [x1, y1, z1],
          [x1, y1, z0],
          [x0, y1, z0],
        ],
        T.t,
      );
      if (y0 > 0.05)
        f(
          [
            [x0, y0, z0],
            [x1, y0, z0],
            [x1, y0, z1],
            [x0, y0, z1],
          ],
          T.t,
        );
      if (c)
        C.push([
          (x0 + x1) / 2,
          (z0 + z1) / 2,
          (x1 - x0) / 2,
          (z1 - z0) / 2,
          y0,
          y1,
          cm ||
            (/Wood|Siding|Floor|Hay|Bark/.test(T.s)
              ? 'wood'
              : /Cont|Truck|Steel|Metal/.test(T.s)
                ? 'metal'
                : 'plaster'),
        ]);
    };
    fn(B, q, C);
  });
  E.col[name] = C;
}
// a wall with holes in it. ax 'x' runs along x at z=c, 'z' runs along z at x=c. holes: [from,to,y0,y1]
function wallH(B, ax, c, t, a, b, y0, y1, holes, m, inner) {
  const P = (u0, v0, u1, v1) => {
    if (u1 - u0 < 0.02 || v1 - v0 < 0.02) return;
    ax === 'x' ? B(u0, v0, c - t / 2, u1, v1, c + t / 2, m) : B(c - t / 2, v0, u0, c + t / 2, v1, u1, m);
  };
  let u = a;
  for (const h of holes.slice().sort((p, q) => p[0] - q[0])) {
    P(u, y0, h[0], y1);
    P(h[0], y0, h[1], h[2]);
    P(h[0], h[3], h[1], y1);
    u = h[1];
    const f = 0.07,
      F = (u0, v0, u1, v1) =>
        ax === 'x'
          ? B(u0, v0, c - t / 2 - 0.04, u1, v1, c + t / 2 + 0.04, 'W_Trim', false)
          : B(c - t / 2 - 0.04, v0, u0, c + t / 2 + 0.04, v1, u1, 'W_Trim', false);
    F(h[0] - f, h[2], h[0], h[3] + f);
    F(h[1], h[2], h[1] + f, h[3] + f);
    F(h[0] - f, h[3], h[1] + f, h[3] + f);
    if (h[2] > 0.4) F(h[0] - f * 1.6, h[2] - f, h[1] + f * 1.6, h[2]);
  }
  P(u, y0, b, y1);
}
// two-storey western house you can walk into, with stairs to the roof
function house(name, o) {
  const { w, d, fl, m, sign, porch } = o,
    H = 3.05,
    hw = w / 2,
    hd = d / 2,
    t = 0.2;
  solid(name, (B, q) => {
    B(-hw, -0.2, -hd, hw, 0.1, hd, 'W_Floor');
    for (let f = 0; f < fl; f++) {
      const y = f * (H + 0.18) + 0.1,
        door = [-1.05, 1.05, y, y + 2.35],
        wn = (a, b) => [a, b, y + 0.95, y + 2.15];
      const fr = [],
        bk = [],
        n = Math.max(1, Math.floor((hw - 1.9) / 2.3));
      for (let i = 0; i < n; i++) {
        const c = 2.4 + i * 2.3;
        if (c + 0.6 < hw - 0.3) {
          fr.push(wn(c - 0.55, c + 0.55), wn(-c - 0.55, -c + 0.55));
          if (f === 0) bk.push(wn(c - 0.55, c + 0.55));
        }
      }
      wallH(B, 'x', hd - t / 2, t, -hw, hw, y, y + H, f ? [...fr, wn(-0.55, 0.55)] : [...fr, door], m);
      wallH(B, 'x', -hd + t / 2, t, -hw, hw, y, y + H, f === 0 ? [[hw - 2.7, hw - 0.7, y, y + 2.3]] : [], m);
      const sd = d > 7 ? [wn(-0.2, 0.9), wn(1.7, 2.7)] : [wn(0.2, 1.3)];
      wallH(B, 'z', -hw + t / 2, t, -hd + t, hd - t, y, y + H, sd, m);
      wallH(B, 'z', hw - t / 2, t, -hd + t, hd - t, y, y + H, sd, m);
      // floor above with a stair hole along the back wall: flight goes right on even floors, left on odd
      const y1 = y + H,
        s = f % 2 ? -1 : 1,
        x0 = -s * (hw - 0.5),
        L = 10 * 0.33,
        za = -hd + 0.25,
        zb = za + 1.25,
        hx0 = Math.min(x0, x0 + s * L),
        hx1 = Math.max(x0, x0 + s * L),
        off = f === 0 ? 1.5 : 0.25,
        Z0 = za + (f === 0 ? 1.3 : 0),
        Z1 = Z0 + 1.25;
      const S = { s: 'W_Inner', t: f === fl - 1 ? 'W_RoofDark' : 'W_Floor' };
      if (fl > 1) {
        B(-hw, y1, Z1, hw, y1 + 0.18, hd, S);
        B(-hw, y1, -hd, hw, y1 + 0.18, Z0, S);
        B(-hw, y1, Z0, hx0, y1 + 0.18, Z1, S);
        B(hx1, y1, Z0, hw, y1 + 0.18, Z1, S);
        for (let i = 0; i < 10; i++) {
          const a = x0 + s * i * 0.33,
            b = a + s * 0.33;
          B(
            Math.min(a, b),
            y,
            Z0 + 0.06,
            Math.max(a, b),
            y + ((i + 1) * (H + 0.18)) / 10,
            Z1 - 0.06,
            'W_Floor',
          );
        }
      } else B(-hw, y1, -hd, hw, y1 + 0.18, hd, S);
      if (f > 0) {
        B(hw - 1.75, y, hd - 2.35, hw - 0.55, y + 1.05, hd - 1.3, 'M_WoodPlanks');
        B(-hw + 0.45, y, -0.2, -hw + 2.25, y + 0.62, 0.75, 'M_WoodShutter');
      }
      B(-hw - 0.05, y1 - 0.02, -hd - 0.05, hw + 0.05, y1 + 0.2, -hd + 0.02, 'W_Trim', false);
      B(-hw - 0.05, y1 - 0.02, hd - 0.02, hw + 0.05, y1 + 0.2, hd + 0.05, 'W_Trim', false);
    }
    const top = fl * (H + 0.18) + 0.1;
    if (fl > 1) B(-hw + 0.55, top, -0.5, -hw + 1.85, top + 1.25, 0.8, m);
    for (const [a, b, c, e] of [
      [-hw, -hd, hw, -hd + 0.18],
      [-hw, -hd, -hw + 0.18, hd],
      [hw - 0.18, -hd, hw, hd],
    ])
      B(a, top, b, c, top + 0.95, e, m);
    const ph = sign ? 1.7 : 1.05;
    B(-hw, top, hd - 0.2, hw, top + ph, hd, m);
    B(-hw - 0.1, top + ph, hd - 0.28, hw + 0.1, top + ph + 0.16, hd + 0.1, 'W_Trim', false);
    if (sign)
      q(
        [
          [-hw * 0.72, top + 0.25, hd + 0.03],
          [hw * 0.72, top + 0.25, hd + 0.03],
          [hw * 0.72, top + 1.55, hd + 0.03],
          [-hw * 0.72, top + 1.55, hd + 0.03],
        ],
        'M_Signboard',
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
    if (porch) {
      B(-hw, -0.1, hd, hw, 0.08, hd + 1.9, 'W_Floor');
      for (let x = -hw + 0.15; x <= hw; x += (w - 0.3) / 3)
        B(x - 0.07, 0.08, hd + 1.7, x + 0.07, 2.75, hd + 1.84, 'W_Trim');
      B(-hw - 0.1, 2.75, hd, hw + 0.1, 2.88, hd + 2, 'W_RoofDark');
    }
    // furniture: something to hide behind
    B(hw - 2.2, 0.1, 0.3, hw - 0.9, 0.85, 1.1, 'M_WoodPlanks');
    B(-hw + 0.4, 0.1, hd - 1.5, -hw + 1.1, 1.9, hd - 0.5, 'M_WoodShutter');
  });
}
function buildPieces() {
  for (const [c, mt] of ['M_PlasterBlue', 'M_PlasterTeal', 'M_PlasterYellow', 'M_PlasterCream'].entries())
    [6.8, 8.2, 9.6].forEach((w, j) => house(`Ghar_${c}_${j}`, { w, d: 8.4, fl: 3, m: mt, sign: 0 }));
  house('House_White', { w: 9.4, d: 8.4, fl: 2, m: 'W_SidingWhite', porch: 1 });
  house('House_Red', { w: 9.4, d: 8.4, fl: 2, m: 'W_SidingRed', porch: 1 });
  house('House_Blue', { w: 10.4, d: 8.8, fl: 2, m: 'W_SidingBlue', porch: 1 });
  house('Shop_Brick', { w: 11, d: 9, fl: 2, m: 'W_Brick', sign: 1 });
  house('Shop_Cream', { w: 9.6, d: 8.6, fl: 2, m: 'W_SidingCream', sign: 1, porch: 1 });
  house('Shop_Green', { w: 8.6, d: 8, fl: 1, m: 'W_SidingGreen', sign: 1, porch: 1 });
  house('Haveli', { w: 11, d: 9.4, fl: 2, m: 'M_PlasterOchre' });
  house('Haveli_Pink', { w: 10, d: 9, fl: 2, m: 'M_PlasterRed', sign: 1 });
  solid('Warehouse', (B, q) => {
    const w = 12,
      d = 8,
      h = 6.2;
    B(-w, -0.2, -d, w, 0.05, d, 'M_Concrete');
    wallH(B, 'x', d - 0.1, 0.2, -w, w, 0, h, [[-3, 3, 0, 4.2]], 'W_ContGreen');
    wallH(B, 'x', -d + 0.1, 0.2, -w, w, 0, h, [[-8, -4, 0, 4]], 'W_ContGreen');
    for (const s of [-1, 1])
      wallH(
        B,
        'z',
        s * (w - 0.1),
        0.2,
        -d + 0.2,
        d - 0.2,
        0,
        h,
        [
          [-1.2, 1.2, 0, 2.6],
          [-5.5, -3.5, 3.2, 4.6],
          [3.5, 5.5, 3.2, 4.6],
        ],
        'W_ContGreen',
      );
    B(-w - 0.3, h, -d - 0.3, w + 0.3, h + 0.2, d + 0.3, 'M_CorrugatedGalv');
    for (const x of [-6, 0, 6]) {
      B(x - 0.12, 0, -d + 0.2, x + 0.12, h, -d + 0.5, 'M_Steel', false);
      B(x - 0.12, 0, d - 0.5, x + 0.12, h, d - 0.2, 'M_Steel', false);
      B(x - 0.1, h - 0.5, -d, x + 0.1, h, d, 'M_Steel', false);
    }
    for (const [x, z, n] of [
      [8, 4, 2],
      [9.4, 4.2, 1],
      [8.4, -4.6, 1],
      [-9, 4.8, 2],
      [-1, -5.6, 1],
      [3.4, -1, 1],
    ])
      for (let i = 0; i < n; i++)
        B(x - 0.65, i * 1.2 + 0.05, z - 0.65, x + 0.65, i * 1.2 + 1.22, z + 0.65, 'M_WoodPlanks');
  });
  for (const c of ['Red', 'Blue', 'Green'])
    solid('Cont_' + c, (B) => {
      B(-3.05, 0.12, -1.2, 3.05, 2.6, 1.2, 'W_Cont' + c);
      for (const x of [-3.07, 3.0])
        for (const z of [-1.23, 1.13]) B(x, 0, z, x + 0.1, 2.66, z + 0.1, 'M_Steel', false);
      B(-3.1, 2.55, -1.24, 3.1, 2.66, 1.24, 'M_Steel', false);
      B(3.05, 0.2, -0.03, 3.1, 2.5, 0.03, 'M_Steel', false);
      B(3.05, 1, -0.6, 3.13, 1.1, 0.6, 'M_Steel', false);
    });
  solid('Gas', (B, q) => {
    B(-6, -0.1, -3.4, 6, 0.14, 3.4, 'M_Concrete');
    B(-6.6, 4.4, -3.8, 6.6, 5.1, 3.8, { s: 'W_SidingRed', t: 'W_RoofDark' });
    for (const x of [-4.4, 4.4]) B(x - 0.2, 0.1, -0.2, x + 0.2, 4.4, 0.2, 'W_Trim');
    for (const x of [-1.8, 1.8]) {
      B(x - 0.4, 0.14, -0.3, x + 0.4, 1.9, 0.3, 'W_SidingRed', true, 'metal');
      B(x - 0.3, 1.2, 0.3, x + 0.3, 1.65, 0.33, 'M_WindowDark', false);
    }
    for (const z of [3.83, -3.83])
      q(
        z > 0
          ? [
              [-3, 4.45, z],
              [3, 4.45, z],
              [3, 5.05, z],
              [-3, 5.05, z],
            ]
          : [
              [3, 4.45, z],
              [-3, 4.45, z],
              [-3, 5.05, z],
              [3, 5.05, z],
            ],
        'M_Signboard',
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
  });
  solid('WaterTower', (B, q) => {
    for (const x of [-1.6, 1.6])
      for (const z of [-1.6, 1.6]) B(x - 0.14, 0, z - 0.14, x + 0.14, 8, z + 0.14, 'M_WoodPlanks');
    B(-2.3, 8, -2.3, 2.3, 8.2, 2.3, 'M_WoodPlanks');
    const n = 14,
      R = 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283,
        b = ((i + 1) / n) * 6.283,
        p = (a, r, y) => [Math.cos(a) * r, y, -Math.sin(a) * r];
      q([p(a, R, 8.2), p(b, R, 8.2), p(b, R, 11.4), p(a, R, 11.4)], 'M_WoodPlanks');
      q([p(a, R + 0.2, 11.3), p(b, R + 0.2, 11.3), p(b, 0.05, 12.8), p(a, 0.05, 12.8)], 'M_MetalRust');
    }
  });
  solid('Truck', (B, q, C) => {
    const m = 'W_Truck';
    B(-2.4, 0.5, -0.95, 2.3, 0.95, 0.95, m, false);
    B(0.95, 0.95, -0.9, 2.25, 1.2, 0.9, m, false);
    const X = (x0, x1, x2, x3, y0, y1, w0, w1, k) => {
      q(
        [
          [x0, y0, w0],
          [x3, y0, w0],
          [x2, y1, w1],
          [x1, y1, w1],
        ],
        k,
      );
      q(
        [
          [x3, y0, -w0],
          [x0, y0, -w0],
          [x1, y1, -w1],
          [x2, y1, -w1],
        ],
        k,
      );
      q(
        [
          [x3, y0, w0],
          [x3, y0, -w0],
          [x2, y1, -w1],
          [x2, y1, w1],
        ],
        k,
      );
      q(
        [
          [x0, y0, -w0],
          [x0, y0, w0],
          [x1, y1, w1],
          [x1, y1, -w1],
        ],
        k,
      );
    };
    X(-0.45, -0.3, 0.45, 0.95, 0.95, 1.72, 0.9, 0.76, 'M_WindowDark');
    B(-0.32, 1.7, -0.78, 0.47, 1.78, 0.78, m, false);
    for (const s of [-1, 1]) {
      B(-2.4, 0.95, s * 0.9 - 0.05, -0.45, 1.3, s * 0.9 + 0.05, m, false);
      B(2.28, 0.62, s * 0.62 - 0.16, 2.34, 0.86, s * 0.62 + 0.16, 'A_Lamp', false);
    }
    B(-2.42, 0.95, -0.9, -2.32, 1.3, 0.9, m, false);
    B(-2.55, 0.4, -0.9, -2.4, 0.62, 0.9, 'M_Steel', false);
    B(2.3, 0.38, -0.95, 2.48, 0.62, 0.95, 'M_Steel', false);
    B(2.3, 0.68, -0.4, 2.33, 0.9, 0.4, 'W_RoofDark', false);
    for (const x of [-1.5, 1.5])
      for (const s of [-1, 1])
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * 6.283,
            b = ((i + 1) / 12) * 6.283,
            p = (a, r, z) => [x + Math.cos(a) * r, 0.4 + Math.sin(a) * r, z],
            z1 = s * 0.98,
            z0 = s * 0.76;
          s > 0
            ? q([p(a, 0.4, z0), p(a, 0.4, z1), p(b, 0.4, z1), p(b, 0.4, z0)], 'A_Tyre')
            : q([p(a, 0.4, z1), p(a, 0.4, z0), p(b, 0.4, z0), p(b, 0.4, z1)], 'A_Tyre');
          s > 0
            ? q([p(a, 0, z1), p(a, 0.4, z1), p(b, 0.4, z1), p(b, 0, z1)], i % 2 ? 'A_Tyre' : 'M_Steel')
            : q([p(b, 0, z1), p(b, 0.4, z1), p(a, 0.4, z1), p(a, 0, z1)], i % 2 ? 'A_Tyre' : 'M_Steel');
        }
    C.push([0, 0, 2.4, 0.95, 0.2, 1.2, 'metal'], [0.1, 0, 0.6, 0.85, 1.1, 1.78, 'metal']);
  });
  solid('CrateW', (B) => {
    B(-0.6, 0, -0.6, 0.6, 1.2, 0.6, 'M_WoodPlanks');
    for (const a of [-0.62, 0.52])
      for (const b of [-0.62, 0.52]) B(a, 0, b, a + 0.1, 1.22, b + 0.1, 'M_WoodShutter', false);
  });
  solid('Hay', (B) => {
    B(-1.1, 0, -0.55, 1.1, 0.95, 0.55, 'W_Hay');
  });
  solid(
    'Fence',
    (B) => {
      for (const x of [-2.4, 0, 2.4]) B(x - 0.07, 0, -0.07, x + 0.07, 1.25, 0.07, 'W_Trim', false);
      for (const y of [0.4, 0.85]) B(-2.5, y, -0.03, 2.5, y + 0.14, 0.03, 'W_Trim', false);
      E.col.Fence = 0;
    },
    0,
  );
  const R = rng(77),
    rr = (a, b) => a + R() * (b - a);
  const tree = (name, h, rad, blobs, mat) => {
    buildMesh(name, (q) => {
      const n = 7;
      let p0 = [0, 0],
        r0 = 0.24;
      for (let i = 0; i < 5; i++) {
        const y0 = (i * h) / 5,
          y1 = ((i + 1) * h) / 5,
          p1 = [p0[0] + rr(-0.16, 0.16), p0[1] + rr(-0.16, 0.16)],
          r1 = r0 * 0.8;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * 6.283,
            b = ((k + 1) / n) * 6.283;
          q(
            [
              [p0[0] + Math.cos(a) * r0, y0, p0[1] - Math.sin(a) * r0],
              [p0[0] + Math.cos(b) * r0, y0, p0[1] - Math.sin(b) * r0],
              [p1[0] + Math.cos(b) * r1, y1, p1[1] - Math.sin(b) * r1],
              [p1[0] + Math.cos(a) * r1, y1, p1[1] - Math.sin(a) * r1],
            ],
            'W_Bark',
          );
        }
        p0 = p1;
        r0 = r1;
      }
      const L = [];
      for (const [bx, by, bz, br] of blobs)
        for (let i = 0; i < Math.floor(br * br * 84); i++) {
          const v = norm([rr(-1, 1), rr(-0.75, 1), rr(-1, 1)]),
            k = br * (0.72 + 0.33 * R()),
            c = [bx + v[0] * k, by + v[1] * k * 0.78, bz + v[2] * k];
          L.push([c, v]);
        }
      for (const [c, v] of L) {
        const u = norm([rr(-1, 1), rr(-0.5, 0.5), rr(-1, 1)]),
          w = norm([
            v[1] * u[2] - v[2] * u[1] + rr(-0.4, 0.4),
            v[2] * u[0] - v[0] * u[2],
            v[0] * u[1] - v[1] * u[0] + rr(-0.4, 0.4),
          ]),
          s = rr(0.17, 0.31);
        q(
          [
            [c[0] - u[0] * s, c[1] - u[1] * s, c[2] - u[2] * s],
            [c[0] - w[0] * s * 0.6, c[1] - w[1] * s * 0.6 - 0.06, c[2] - w[2] * s * 0.6],
            [c[0] + u[0] * s, c[1] + u[1] * s, c[2] + u[2] * s],
            [c[0] + w[0] * s * 0.6, c[1] + w[1] * s * 0.6 + 0.06, c[2] + w[2] * s * 0.6],
          ],
          mat,
          [
            [c[0], c[2]],
            [c[0] + 0.2, c[2]],
            [c[0] + 0.2, c[2] + 0.2],
            [c[0], c[2] + 0.2],
          ],
          v,
        );
      }
    });
    E.col[name] = [[0, 0, 0.26, 0.26, 0, h, 'wood']];
    E.mesh[name].lo = Math.floor((E.mesh[name].n / 6) * 0.4) * 6;
  };
  tree(
    'Tree_A',
    3.4,
    0.25,
    [
      [0, 4.6, 0, 1.9],
      [1.3, 4, 0.5, 1.25],
      [-1.2, 4.2, -0.6, 1.3],
      [0.2, 5.7, -0.3, 1.2],
    ],
    'W_Leaf',
  );
  tree(
    'Tree_B',
    2.7,
    0.22,
    [
      [0, 3.7, 0, 1.5],
      [0.9, 3.3, -0.8, 1.0],
      [-0.8, 3.4, 0.7, 1.1],
    ],
    'W_LeafDry',
  );
  buildMesh('Rock', (q) => {
    const n = 9,
      m = 6,
      P = (i, j) => {
        const a = ((i % n) / n) * 6.283,
          b = (j / m) * 3.14159 - 1.5708,
          k = 1 + 0.22 * Math.sin(a * 3 + j * 1.7) + 0.16 * Math.sin(a * 5.3 + j * 3.1);
        return [
          Math.cos(a) * Math.cos(b) * 1.25 * k,
          0.45 + Math.sin(b) * 0.95 * k,
          -Math.sin(a) * Math.cos(b) * 1.05 * k,
        ];
      };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) q([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], 'W_Rock');
  });
  E.col.Rock = [[0, 0, 1.05, 0.9, 0, 1.15, 'stone']];
  const flat = (name, w, d, mat) =>
    buildMesh(name, (q) =>
      q(
        [
          [-w / 2, 0, d / 2],
          [w / 2, 0, d / 2],
          [w / 2, 0, -d / 2],
          [-w / 2, 0, -d / 2],
        ],
        mat,
      ),
    );
  flat('Fld_Dry', 100, 70, 'M_DryGround');
  flat('Fld_Dirt', 100, 70, 'M_Dirt');
  flat('Road_A', 50, 9, 'W_Asphalt');
  flat('Road_D', 50, 4, 'M_Trail');
  flat('Dash', 2.4, 0.16, 'W_Line');
  flat('Yard', 46, 34, 'M_Concrete');
  buildMesh('Bank', (q) => {
    let i = 0;
    while (i < 160) {
      let j = i;
      while (j < 160 && Math.abs(KIT.prof[j] - KIT.prof[i]) < 0.06) j++;
      const y = KIT.prof[i],
        z0 = -i / 4,
        z1 = -j / 4,
        nx = j < 160 ? KIT.prof[j] : 0;
      q(
        [
          [-10, y, z0],
          [10, y, z0],
          [10, y, z1],
          [-10, y, z1],
        ],
        'M_SandstoneSteps',
      );
      if (nx > y)
        q(
          [
            [-10, y, z1],
            [10, y, z1],
            [10, nx, z1],
            [-10, nx, z1],
          ],
          'M_SandstoneOld',
        );
      i = j;
    }
  });
  buildMesh('Canopy', (q) => {
    const n = 16,
      m = 5;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const p = (a, b) => {
          const u = (a / n) * 6.283,
            v = (b / m) * 1.35;
          return [Math.cos(u) * Math.sin(v) * 3.6, Math.cos(v) * 2.1 + 0.0, -Math.sin(u) * Math.sin(v) * 3.6];
        };
        q([p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j)], i % 4 < 2 ? 'W_Chute' : 'W_ChuteB');
      }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283,
        x = Math.cos(a) * 3.5,
        z = -Math.sin(a) * 3.5;
      q(
        [
          [x - 0.02, 0.45, z],
          [x + 0.02, 0.45, z],
          [0.17, -5, 0],
          [0.13, -5, 0],
        ],
        'W_RoofDark',
      );
    }
  });
  solid('Crate_Armor', (B) => {
    B(-0.24, 0.05, -0.12, 0.24, 0.6, 0.12, 'W_Armor', false);
    B(-0.15, 0.6, -0.1, -0.06, 0.72, 0.1, 'W_Armor', false);
    B(0.06, 0.6, -0.1, 0.15, 0.72, 0.1, 'W_Armor', false);
    for (const y of [0.14, 0.32])
      for (const x of [-0.17, 0, 0.17]) B(x - 0.07, y, 0.12, x + 0.07, y + 0.14, 0.17, 'A_Ammo', false);
  });
  E.col.Fence = [[0, 0, 2.4, 0.06, 0, 0.9, 'wood']];
}

function buildWorld() {
  const R = rng(20261221),
    r = (a, b) => a + R() * (b - a),
    pk = (a) => a[Math.floor(R() * a.length)],
    PI = Math.PI;
  buildPieces();
  buildMesh('FarGhat', (q) => {
    for (let i = 0; i < 16; i++) {
      const y0 = i * 0.78,
        y1 = y0 + 0.78,
        z0 = -i * 2.5,
        z1 = z0 - 2.5;
      q(
        [
          [-25, y0, z0],
          [25, y0, z0],
          [25, y1, z0],
          [-25, y1, z0],
        ],
        'M_SandstoneOld',
      );
      q(
        [
          [-25, y1, z0],
          [25, y1, z0],
          [25, y1, z1],
          [-25, y1, z1],
        ],
        'M_SandstoneSteps',
      );
    }
  });
  buildMesh('Wires', (q) => {
    for (const [o, h] of [
      [-1.2, 7.9],
      [-0.6, 8.2],
      [0.5, 8.15],
      [-0.9, 6.4],
    ])
      for (let i = 0; i < 10; i++) {
        const f = (t) => [(t / 10 - 0.5) * 22, h - 1.0 * (1 - Math.pow(t / 5 - 1, 2)), -o];
        const a = f(i),
          b = f(i + 1),
          w = 0.014;
        q(
          [
            [a[0], a[1] - w, a[2]],
            [b[0], b[1] - w, b[2]],
            [b[0], b[1] + w, b[2]],
            [a[0], a[1] + w, a[2]],
          ],
          'M_Rubber',
        );
      }
  });
  const gr = (n, x, z, y, o) => place(n, x, y, z, 0, { cast: false, ...o });
  // ---- 1. river bank, promenade, railway, road

  for (let x = -160; x <= 160; x += 20) {
    if (Math.abs(x) <= 40) {
      const M = M4.tr(x, 0, 0),
        it = place(x === 0 ? 'GhatSteps_Platform_20m' : 'GhatSteps_Straight_20m', x, -12, 0, 0, {
          lod: x ? 26 : 60,
        });
      it.far = x ? { m: E.mesh.Bank, M } : null;
    } else place('Bank', x, 0, 0);
  }
  for (let x = -140; x <= 140; x += 20) {
    place('Ghat_Parapet_20m', x, 0, -41.5, 0, { lod: 22 });
    for (const a of [-1, 1]) {
      box(x + a * 5.5, -41.5, 4.5, 0.33, 0, 1.15);
      box(x + a * 6, -41.5, 1.15, 1.15, 0, 1.2);
      box(x + a * 6, -41.5, 1, 1, 3.05, 4.6);
      for (const c of [-0.75, 0.75])
        for (const d of [-0.75, 0.75]) box(x + a * 6 + c, -41.5 + d, 0.12, 0.12, 1.2, 3.1);
      box(x + a * 1.2, -41.5, 0.25, 0.35, 0, 2);
    }
  }
  for (let x = -60; x <= 60; x += 20)
    for (const z of [-50, -70])
      place('Ground_Tile_20m', x, -0.03, z, 0, {
        cast: false,
        v: z === -50 ? [1.05, 0.98, 0.9] : [0.92, 0.9, 0.88],
      });
  for (let x = -450; x <= 450; x += 100)
    for (const z of [-75, -145, -215, -285, -355, -425])
      gr((x + z) % 3 ? 'Fld_Dry' : 'Fld_Dirt', x, z, -0.09 - (z % 2 ? 0 : 0.0), {
        v: [r(0.9, 1.02), r(0.9, 1), r(0.86, 0.98)],
      });
  for (let x = -150; x <= 150; x += 20) {
    place('Rail_Track_20m', x, -0.75, -59, 0, { lod: 22 });
    gr('Road_Dusty_20m', x, -74, 0);
  }
  put('Train_EMU_Cab', -15.4, -59, 0, { y: 0.15, lod: 26 });
  for (const x of [-38, -60.6, 48.6, 71]) put('Train_EMU_Car', x, -59, 0, { y: 0.15, lod: 26 });
  put('Train_EMU_Car', 26, -59.1, 0.012, { y: 0.15, lod: 26 });
  // shop rows with galis between them
  const row = [
      'Bldg_Village_04',
      'Bldg_Town_02',
      'Bldg_Village_02',
      'Bldg_Town_01',
      'Bldg_Village_08',
      'Bldg_Town_05',
      'Bldg_Town_04',
      'Bldg_Village_06',
      'Bldg_Town_08',
      'Bldg_Village_05',
      'Bldg_Town_03',
      'Bldg_Village_01',
      'Bldg_Town_06',
      'Bldg_Town_07',
    ],
    gali = [-66, -31, 3, 34, 68];
  const GW = [6.8, 8.2, 9.6];
  let gk = 0;
  const street = (names, z, yaw, x0, x1, gaps, gw, lod, jit, walk) => {
    let x = x0,
      k = Math.floor(R() * names.length),
      g = 0;
    while (x < x1) {
      let n = names[k++ % names.length],
        m = E.mesh[n],
        w = m.max[0] - m.min[0];
      if (walk && k % 3 === 0) {
        const i = w >= 9.4 ? 2 : w >= 8 ? 1 : 0;
        n = `Ghar_${gk++ % 4}_${i}`;
        w = GW[i];
        while (g < gaps.length && x >= gaps[g] - gw) g++;
        if (g < gaps.length && x + w > gaps[g] - gw) {
          x = gaps[g++] + gw;
          continue;
        }
        put(n, x + w / 2, z + (1.3 - 4.2) * Math.cos(yaw), yaw, { lod });
        x += w + 0.1;
        continue;
      }
      while (g < gaps.length && x >= gaps[g] - gw) g++;
      if (g < gaps.length && x + w > gaps[g] - gw) {
        x = gaps[g++] + gw;
        continue;
      }
      put(n, x + w / 2, z + r(-jit, jit), yaw, { lod, v: [r(0.9, 1.08), r(0.9, 1.05), r(0.88, 1.04)] });
      x += w + r(0, 0.12);
    }
  };
  street(row, -87, 0, -98, 98, gali, 1.9, 26, 0.3, 1);
  street(row, -112, 0, -98, 98, [-80, -50, -14, 20, 52, 82], 2, 18, 0.3);
  street(row, -122.5, PI, -98, 98, [-80, -50, -14, 20, 52, 82], 2, 18, 0.2);
  put('Haveli', -112, -88, 0);
  put('Haveli_Pink', 112, -88, 0, { sign: 2 });
  put('Haveli', -128, -112, PI / 2);
  put('Haveli_Pink', 126, -113, -PI / 2, { sign: 6 });
  put('Haveli', -134, -88, 0);
  put('House_White', 136, -88, 0);
  for (const [a, z, t] of [
    [-20, -79.6, 1],
    [-11, -79.8, 3],
    [14, -79.6, 2],
    [24.5, -79.7, 1],
    [42, -79.6, 3],
    [-42, -79.7, 2],
    [84, -79.6, 1],
    [-88, -79.7, 3],
  ])
    if (!E.inst.some((i) => /^Ghar_/.test(i.name) && Math.abs(i.x - a) < 8.5 && Math.abs(i.z - z) < 12))
      put('Shed_Tin_0' + t, a, z, r(-0.05, 0.05));
  for (let a = -121; a <= 121; a += 22) {
    put('Electric_Pole', a, -82.6);
    place('Wires', a + 11, 0, -82.6, 0, { cast: false });
  }
  put('Chhatri_Stone', -25, -50, 0);
  put('Chhatri_Stone', 30, -49.5, 0);
  put('Chhatri_Stone', -95, -50, 0);
  put('Chhatri_Stone', 98, -49.5, 0);
  for (const [a, z] of [
    [-8, -46.5],
    [13, -52.5],
    [-37, -47],
    [42, -47],
    [-16, -30],
    [18, -33],
    [28, -22],
    [-30, -20],
    [37, -36],
    [-44, -34],
    [-75, -30],
    [-110, -33],
    [80, -28],
    [118, -34],
    [-82, -48],
    [74, -47],
  ]) {
    put('Chhatri_Umbrella', a, z, r(0, 6));
    if (R() < 0.7) put('Chowki_Platform', a + 0.9, z + 0.7, r(-0.3, 0.3));
  }
  put('Temple_Small', -56, -37.4, 0);
  put('Temple_Small', 57, -37.4, 0);
  for (const a of [-34, -13, 22, 39]) put('Flag_Pole_Saffron', a, -39.2, r(0, 6));
  for (const [n, a, z, y] of [
    ['Sack_Pile_02', -3, -49, 0.2],
    ['Sack_Pile_01', -0.9, -48.7, 1],
    ['Sack_Pile_03', 9, -46.3, 2.8],
    ['Sack_Pile_02', 20, -54.6, 0],
    ['Sack_Pile_01', -16, -54.5, 0.4],
    ['Sack_Pile_03', -35, -54, 1.4],
    ['Sack_Pile_02', 2, -63.6, 0.1],
    ['Sack_Pile_01', 8.6, -62.7, 0.7],
    ['Sack_Pile_03', -28, -68.5, 0.3],
    ['Sack_Pile_02', 36, -67.8, 3.2],
    ['Drum_Blue', 7.4, -47.4, 0],
    ['Drum_Blue', 7.9, -46.7, 0],
    ['Drum_Blue', -18.4, -55.2, 0],
    ['Drum_Blue', 12.7, -67.5, 0],
    ['Drum_Blue', -6, -67.2, 0],
    ['Drum_Blue', -6.6, -67.6, 0],
    ['Veg_Cart', 17.5, -46.8, 0.5],
    ['Veg_Cart', -9.5, -69, 2.7],
    ['Veg_Cart', 31, -80.6, 0.1],
    ['Chai_Stall', -24.8, -80.6, PI],
    ['Chai_Stall', 36, -54.2, 0.1],
    ['Matka_Stack', -31, -53, 0],
    ['Matka_Stack', 19.5, -80.8, 0],
    ['Wooden_Bench', -22.6, -79, 0.1],
    ['Wooden_Bench', 38.6, -53.2, 0.3],
    ['Wooden_Bench', -11, -43.4, 0],
    ['Wooden_Bench', 14, -43.4, 0],
    ['Auto', -3, -72.4, 0.35],
    ['Auto', 20, -75.6, -2.9],
    ['Auto', -37, -75, 0.1],
    ['Auto', 5, -55.4, 2.2],
    ['Auto', 44, -73, 1.9],
    ['Auto', -62, -71, 1.3],
    ['Auto', -24, -45.2, -0.2],
    ['Auto', 92, -72, 0.3],
    ['Auto', -104, -76, 3],
    ['Truck', 63, -74.6, 0.1],
    ['Truck', -82, -73.4, 3.0],
    ['Wall_Corrugated_6m', -76, -52, 1.5],
    ['Wall_Corrugated_6m', 82, -53, 1.64],
    ['Sack_Pile_02', -70, -50, 1.5],
    ['Sack_Pile_02', 72, -54, 1.4],
    ['Sack_Pile_03', 88, -52, 1.7],
    ['Sack_Pile_02', -104, -47, 0.4],
    ['Sack_Pile_03', 112, -48, 1],
  ])
    put(n, a, z, y, { lod: 22 });
  // ---- 2. highway between old town and the south
  for (let x = -150; x <= 150; x += 50) gr('Road_A', x, -135, 0.0);
  for (let x = -168; x <= 168; x += 7) gr('Dash', x, -135, 0.012, { lod: 20 });
  for (const [n, a, z, y] of [
    ['Truck', -20, -133.4, 0.1],
    ['Auto', 14, -136.8, 3.2],
    ['Truck', 52, -136.6, 3.3],
    ['Auto', -70, -133.2, 0.2],
    ['Cont_Blue', -2, -139.4, 0.35],
    ['Cont_Red', 104, -131.6, -0.2],
    ['Truck', -112, -136.5, 3.1],
    ['Sack_Pile_02', 32, -131.8, 0.4],
    ['Sack_Pile_03', -44, -138.6, 1.2],
  ])
    put(n, a, z, y, { lod: 24 });
  // ---- 3. the basti (south-west): shanty rows back to back with narrow lanes
  const sh = [
    'Shanty_1F_01',
    'Shanty_2F_01',
    'Shanty_1F_04',
    'Trial_House_05',
    'Shanty_1F_02',
    'Shanty_2F_03',
    'Shanty_1F_08',
    'Trial_House_01',
    'Shack_Corrugated_01',
    'Shanty_2F_05',
    'Shanty_1F_06',
    'Trial_House_08',
    'Tenement_3F_02',
    'Tenement_4F_03',
  ];
  for (let i = 0; i < 5; i++) {
    const z = -153 - i * 20.5,
      gp = [-126, -104, -84, -64].map((a) => a + (i % 2 ? 6 : 0));
    street(
      sh.filter((_, k) => k < 12 || i % 2),
      z,
      0,
      -146,
      -44,
      gp,
      1.7,
      14,
      0.15,
    );
    street(
      sh.filter((_, k) => k < 12),
      z - 13.6,
      PI,
      -146,
      -44,
      gp,
      1.7,
      14,
      0.15,
    );
    for (let a = -138; a < -48; a += r(16, 26))
      place(pk(['Trial_Laundry_Cross_01', 'Trial_Laundry_Cross_03']), a, 0, z + 3.4, 0, {
        cast: true,
        lod: 12,
      });
  }
  for (let i = 0; i < 4; i++)
    (gr('Road_D', -121, -170.4 - i * 20.5, -0.03), gr('Road_D', -71, -170.4 - i * 20.5, -0.03));
  put('Gateway_Concrete', -95, -142.6, 0, { ghost: 1 });
  box(-97.2, -142.6, 0.3, 0.4, 0, 4, 0);
  box(-92.8, -142.6, 0.3, 0.4, 0, 4, 0);
  for (const [n, a, z, y] of [
    ['Drum_Blue', -101, -149.6, 0],
    ['Veg_Cart', -76, -149.2, 0.2],
    ['Sack_Pile_01', -56, -149.4, 1],
    ['Chai_Stall', -112, -148.4, 0],
    ['Matka_Stack', -134, -170, 0],
    ['Drum_Blue', -90, -170.8, 0],
    ['Wooden_Bench', -58, -190.9, 0],
    ['Tarp_Canopy_3m', -120, -211.6, 0],
    ['Drum_Blue', -72, -211.6, 0],
    ['Sack_Pile_03', -40, -160, 0.3],
    ['Sack_Pile_02', -39, -196, 1.8],
    ['Auto', -37, -178, 1.2],
    ['Auto', -41, -220, 0.4],
  ])
    put(n, a, z, y, { lod: 16 });
  // ---- 4. the western town (south-east): one main street, houses you can enter
  for (let z = -160; z >= -260; z -= 50) place('Road_A', 84, 0.0, z, PI / 2, { cast: false });
  for (let z = -144; z > -284; z -= 7) place('Dash', 84, 0.012, z, PI / 2, { cast: false, lod: 20 });
  [
    ['Shop_Brick', 13],
    ['Shop_Cream', 9],
    ['House_Red', -1],
    ['Shop_Green', 11],
    ['Shop_Brick', 14],
    ['House_White', -1],
  ].forEach(([n, s], i) => put(n, 70, -152 - i * 18.5, PI / 2, { sign: s }));
  [
    ['Shop_Cream', 12],
    ['Shop_Brick', 8],
    ['House_Blue', -1],
    ['Shop_Green', 14],
    ['Shop_Cream', 10],
    ['House_Red', -1],
  ].forEach(([n, s], i) => put(n, 98, -153 - i * 18.5, -PI / 2, { sign: s }));
  for (const [n, a, z, y] of [
    ['House_White', 118, -160, -PI / 2],
    ['House_Blue', 119, -184, PI],
    ['House_Red', 134, -172, -PI / 2],
    ['House_White', 136, -206, -PI / 2],
    ['House_Blue', 118, -224, PI],
    ['House_Red', 50, -200, PI / 2],
    ['House_White', 48, -226, PI / 2],
  ])
    put(n, a, z, y);
  put('Gas', 54, -150, 0, { sign: 11 });
  place('Yard', 44, -0.04, -262, 0, { cast: false });
  put('Warehouse', 44, -262, 0);
  for (const [c, a, z, y, h] of [
    ['Red', 22, -252, 0, 0],
    ['Blue', 22, -255, 0, 0],
    ['Green', 22, -252.6, 0, 1],
    ['Red', 24, -268, PI / 2, 0],
    ['Blue', 28, -274, 0.1, 0],
    ['Green', 60, -250, PI / 2, 0],
    ['Blue', 63, -250.4, PI / 2, 0],
    ['Red', 61.4, -250.2, PI / 2, 1],
    ['Green', 62, -272, 0.3, 0],
    ['Blue', 38, -248, 0, 0],
  ])
    put('Cont_' + c, a, z, y, { y: h * 2.66 });
  put('WaterTower', 108, -250, 0);
  put('ArtDeco_Apt_01', 138, -136, -PI / 2, { lod: 70 });
  put('ArtDeco_Apt_02', 134, -250, -PI / 2, { lod: 70 });
  put('ArtDeco_Apt_04', 84, -287, 0, { lod: 70, ghost: 1 });
  for (const [n, a, z, y] of [
    ['Truck', 79, -158, 1.6],
    ['Truck', 89.4, -196, -1.5],
    ['Auto', 88.6, -176, 1.4],
    ['Truck', 80, -232, 1.7],
    ['Truck', 58, -156.5, 0.3],
    ['CrateW', 76.6, -170, 0.2],
    ['CrateW', 91.4, -188, 0.5],
    ['CrateW', 91.6, -189.4, 0.1],
    ['Hay', 76.4, -206, 0.4],
    ['Hay', 92, -215, 1.2],
    ['Drum_Blue', 91.5, -164, 0],
    ['Drum_Blue', 76.8, -226, 0],
    ['Chai_Stall', 91.6, -240, -PI / 2],
    ['Sack_Pile_02', 84, -247, 0.4],
    ['CrateW', 36, -251, 0.3],
    ['CrateW', 50, -274, 0.8],
    ['Veg_Cart', 77, -188, 1.5],
  ])
    put(n, a, z, y, { lod: 24 });
  for (const [a, z, y] of [
    [110, -168, 0],
    [114, -168, 0],
    [126, -196, 0],
    [131, -196, 0],
    [42, -212, PI / 2],
    [42, -217, PI / 2],
    [126, -214, PI / 2],
  ])
    put('Fence', a, z, y);
  // ---- 5. fields in the middle and along the south: tall grass, trees, hay, rocks
  W.grass = [];
  const free = (x, z, m = 0) =>
    !nearBoxes(x, z).some((b) => {
      const [a, c] = local(b, x, z);
      return Math.abs(a) < b.hx + m && Math.abs(c) < b.hz + m;
    });
  const patches = [
    [-18, -160, 11],
    [6, -172, 13],
    [-22, -188, 12],
    [12, -198, 12],
    [-6, -214, 14],
    [24, -222, 10],
    [-26, -236, 12],
    [4, -244, 13],
    [-12, -266, 14],
    [-46, -262, 11],
    [-80, -268, 13],
    [-112, -272, 12],
    [-134, -258, 9],
    [30, -184, 9],
    [34, -166, 8],
    [106, -272, 11],
    [130, -274, 12],
    [108, -206, 7],
    [128, -150, 8],
    [-140, -125, 9],
    [-108, -127, 7],
    [-60, -102.5, 6],
    [60, -103, 6],
    [142, -66, 10],
    [-142, -66, 10],
    [-118, -55, 8],
    [118, -60, 9],
    [140, -188, 7],
    [-24, -146, 7],
  ];
  near.clear();
  indexBoxes();
  const TR = ['Tree_A', 'Tree_A', 'Tree_B'],
    tr = (x, z, s) => {
      if (!free(x, z, 1.2) || (z > -131 && z < -123) || Math.abs(z + 135) < 5.5) return;
      put(pk(TR), x, z, r(0, 6), {
        s: s || r(0.85, 1.35),
        lod: 24,
        v: [r(0.8, 1.1), r(0.85, 1.1), r(0.8, 1.05)],
      });
    };
  for (const [x, z, q] of patches) {
    for (let i = 0; i < 2 + R() * 2; i++) tr(x + r(-q, q), z + r(-q, q));
    if (R() < 0.75)
      put('Rock', x + r(-q, q) * 0.8, z + r(-q, q) * 0.8, r(0, 6), {
        s: 1,
        lod: 30,
        v: [r(0.8, 1.1), r(0.8, 1), r(0.75, 0.95)],
      });
    if (R() < 0.35) put('Hay', x + r(-q, q), z + r(-q, q), r(0, 3));
  }
  for (let i = 0; i < 46; i++) tr(r(-148, 148), r(-291, -140));
  for (let i = 0; i < 12; i++) tr((R() < 0.5 ? -1 : 1) * r(104, 148), r(-126, -46));
  for (let x = -170; x <= 170; x += r(7, 12)) tr(x, -296 - r(0, 12), r(1.1, 1.6));
  for (const s of [-1, 1]) for (let z = -60; z > -292; z -= r(9, 14)) tr(s * (153 + r(0, 8)), z, r(1.1, 1.6));
  for (let i = 0; i < 12; i++) put('Rock', r(-34, 36), r(-285, -142), r(0, 6), { lod: 30 });
  // gas cylinders
  W.gas = [
    [-5, -50.3],
    [21.6, -53.2],
    [-26.6, -79.4],
    [12.9, -79.1],
    [8.8, -64.4],
    [-20, -69.6],
    [34.4, -55.2],
    [-14, -37.5],
    [16, -38],
    [-101, -150.6],
    [-88, -190.6],
    [-60, -211],
    [56.4, -147],
    [57.2, -147.4],
    [76.2, -172],
    [92.6, -207],
    [39, -259],
    [48, -258],
    [-114, -149],
  ].map(([a, z]) => {
    const it = place('LPG_Cylinder', a, ground(a, z), z, r(0, 6), { dyn: true, s: 1.15 });
    it.b = box(a, z, 0.2, 0.2, it.y, it.y + 0.8, 0, 'metal', { gas: it });
    it.hp = 45;
    return it;
  });
  for (const [a, z, y] of [
    [-22, 3, 0.4],
    [-7, 5.5, 1.2],
    [15, 2.6, 0.1],
    [31, 6, 2.6],
    [44, 3.2, 0.3],
    [-41, 5, 1.9],
  ])
    place('Boat_Wooden_Varanasi', a, -12.25, z, y, { lod: 40, cast: false });
  // ---- 6. horizon: old city across the water, towers behind the south edge
  for (let a = -200; a <= 200; a += 50)
    place('FarGhat', a, -12, 168, PI, { cast: false, v: [1, 0.95, 0.88] });
  const far = [
    'Bldg_Riverfront_01',
    'Bldg_Riverfront_08',
    'Bldg_Riverfront_02',
    'Bldg_Riverfront_11',
    'Palace_Darbhanga',
    'Bldg_Riverfront_05',
    'Bldg_Riverfront_07',
    'Bldg_Riverfront_09',
    'Bldg_Riverfront_14',
    'Bldg_Riverfront_04',
    'Bldg_Riverfront_12',
  ];
  let x = -178,
    k = 0;
  while (x < 178) {
    const n = far[k++ % far.length],
      m = E.mesh[n],
      w = m.max[0] - m.min[0];
    place(n, x + w / 2, 0.4, 210 + r(-2, 2), PI, {
      cast: false,
      lod: 130,
      v: [r(0.85, 1.1), r(0.85, 1.05), r(0.85, 1.05)],
    });
    x += w + r(0, 2.4);
  }
  place('Temple_Medium', -52, 0.4, 203, PI, { cast: false, s: 1.2 });
  place('Temple_Riverside', 38, -6, 186, PI, { cast: false, s: 1.25 });
  for (const [n, a, z] of [
    ['Tower_Highrise_05', 60, -390],
    ['Tower_Highrise_04', 110, -370],
    ['Tower_Highrise_05', -120, -400],
    ['Tower_Highrise_04', 10, -410],
    ['Tower_Highrise_04', -60, -380],
    ['Tower_Highrise_05', 170, -380],
  ])
    place(n, a, 0, z, 0, { cast: false });
  W.fires = [
    [7.4, 0.98, -47.4],
    [12.7, 0.98, -67.5],
    [-18.4, 0.98, -55.2],
    [-101, 0.98, -149.6],
    [-72, 0.98, -211.6],
    [91.5, 0.98, -164],
    [76.8, 0.98, -226],
  ];
  near.clear();
  indexBoxes();
  buildGrid();
  // tall grass really hides you, and the bots know it
  E.grass = [];
  for (const [x, z, q] of patches) {
    const v = r(0.75, 1);
    W.grass.push({ x, z, r: q, v });
    grassPatch(x, z, q, v, (a, b) => free(a, b, 0.1) && Math.abs(b + 135) > 4.7);
  }
  // cover points for the brain: small things whole, big buildings by their corners
  W.cover = [];
  for (const b of W.boxes) {
    if (b.gas || b.y1 - ground(b.x, b.z) < 1 || b.y0 > ground(b.x, b.z) + 0.6) continue;
    const m = Math.max(b.hx, b.hz);
    if (m < 2.7 && Math.min(b.hx, b.hz) > 0.22)
      W.cover.push({ x: b.x, z: b.z, radius: (b.hx + b.hz) / 2 + 0.15 });
    else if (b.big)
      for (const a of [-1, 1])
        for (const c of [-1, 1]) {
          const [p, q] = worldv(b, a * (b.hx - 0.8), c * (b.hz - 0.8));
          W.cover.push({ x: b.x + p, z: b.z + q, radius: 0.95 });
        }
  }
  W.cg = new Map();
  W.cover.forEach((c) => {
    const k = (c.x >> 4) + ',' + (c.z >> 4);
    (W.cg.get(k) || W.cg.set(k, []).get(k)).push(c);
  });
  // hidden loot: indoors, upstairs, on roofs, in galis, behind walls
  W.hide = [];
  const inH = (n, fn) =>
    E.inst
      .filter((i) => n.test(i.name))
      .forEach((i) => {
        const c = Math.cos(i.yaw),
          s = Math.sin(i.yaw);
        for (const [a, y, b] of fn) W.hide.push([i.x + a * c + b * s, y, i.z - a * s + b * c]);
      });
  inH(/^(House|Haveli|Shop_(Brick|Cream))/, [
    [-2.2, 0.12, 1.6],
    [2.6, 3.36, 1.2],
    [-2, 6.6, 1.5],
  ]);
  inH(/^Ghar_/, [
    [-1.6, 0.12, 1.7],
    [1.3, 3.36, 1.6],
    [-1.3, 6.6, 1.6],
    [0.6, 9.85, 0.2],
  ]);
  inH(/^Shop_Green/, [[-2, 0.12, 0.6]]);
  inH(/^Warehouse/, [
    [9.8, 0.06, -6],
    [-9.6, 0.06, -5],
    [5.5, 0.06, 5.8],
  ]);
  for (let i = 0; i < 4000 && W.hide.length < 150; i++) {
    const x = r(-145, 145),
      z = r(-288, -8),
      c = cell(x, z);
    if (c < 0 || W.block[c] || W.dead[c]) continue;
    let w = 0;
    for (const o of [1, -1, 320, -320]) w += W.block[c + o] || 0;
    if (w && w < 4) {
      const X = (c % 320) - W.GX + 0.5,
        Z = -Math.floor(c / 320) - 0.5;
      W.hide.push([X, ground(X, Z), Z]);
    }
  }
  W.pool = [];
  for (const [k, n] of [
    ['ammo', 44],
    ['med', 26],
    ['armor', 12],
  ])
    for (let i = 0; i < n; i++) {
      const it = place(
        k === 'ammo' ? 'Crate_Ammo' : k === 'med' ? 'Crate_Med' : 'Crate_Armor',
        0,
        -50,
        0,
        0,
        { dyn: true },
      );
      it.hide = true;
      it.kind = k;
      it.id = k + i;
      W.pool.push(it);
    }
  W.crates = W.pool;
  W.dropsAt = [
    [-1, -52],
    [26, -46],
    [-30, -49],
    [4, -70],
    [-18, -77.5],
    [30, -77.5],
    [-12, -39.4],
    [40, -51],
  ];
}
