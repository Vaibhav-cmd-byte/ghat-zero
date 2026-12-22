// Vertex buffers for the map kit, the rifle and small shapes.
'use strict';

function kitVAO(vb, ib, off) {
  const a = gl.createVertexArray();
  gl.bindVertexArray(a);
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.SHORT, false, 16, off);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.UNSIGNED_BYTE, false, 16, off + 6);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 3, gl.BYTE, true, 16, off + 8);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 2, gl.SHORT, false, 16, off + 12);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bindVertexArray(null);
  return a;
}
const b64 = (s) => {
  const b = atob(s),
    o = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i);
  return o;
};
const buf = (t, d) => {
  const b = gl.createBuffer();
  gl.bindVertexArray(null);
  gl.bindBuffer(t, b);
  gl.bufferData(t, d, gl.STATIC_DRAW);
  return b;
};
// material table: name -> texture layer, roughness, metal, uv scale, ground wetness
function matInfo(n) {
  const g = (l, r = 0.8, m = 0, s = 1, w = 0) => [l, r, m, s, w];
  if (n.startsWith('W_') && !/Brick|Trim|Inner|Line|Roof/.test(n)) {
    if (/Siding/.test(n)) return g(15, 0.8, 0, 0.8);
    if (/Leaf|Grass|Hay/.test(n)) return g(11, 0.95, 0, 1, /Leaf/.test(n) ? -1 : 0);
    if (/Asph/.test(n)) return g(10, 0.85, 0, 1.4, 0.8);
    if (/Cont/.test(n)) return g(5, 0.6, 0.2);
    if (/Bark|Floor/.test(n)) return g(8, 0.85);
    if (/Rock/.test(n)) return g(10, 0.9, 0, 0.6);
    if (/Truck|Armor/.test(n)) return g(7, 0.5, 0.1);
    if (/Chute/.test(n)) return g(9, 0.9);
  }
  if (/SandstoneSteps/.test(n)) return g(0, 0.8, 0, 1, 1);
  if (/Pavement/.test(n)) return g(0, 0.85, 0, 1.5, 1);
  if (/Sandstone/.test(n)) return g(0);
  if (/Plaster|Whitewash|Clay/.test(n) && !/Brick/.test(n)) return g(1);
  if (/Brick/.test(n)) return g(2);
  if (/Dirt|Ground|Trail|Mud/.test(n)) return g(3, 0.9, 0, 0.7, 0.9);
  if (/Ballast/.test(n)) return g(4, 0.85, 0, 1.2);
  if (/Corrug|TinBlue/.test(n)) return g(5, 0.7, 0.35);
  if (/M_Shutter/.test(n)) return g(6, 0.65, 0.4);
  if (/Glass/.test(n)) return g(7, 0.12, 0.0);
  if (/Window/.test(n)) return g(10, 0.26, 0);
  if (/Steel|Gold|Brass|Metal/.test(n)) return g(7, 0.6, 0.8);
  if (/Train|LPG|Plastic|A_|Lamp/.test(n) && !/Seat|Tyre/.test(n)) return g(7, 0.6, 0.05);
  if (/Wood/.test(n)) return g(8, 0.8);
  if (/Cloth|Sack|Laundry|Tarp|Saffron|Seat/.test(n)) return g(9, 0.9, 0, 1.3);
  if (/Thatch/.test(n)) return g(11, 0.95);
  if (/Signboard|Poster/.test(n)) return g(20);
  if (/Siding/.test(n)) return g(6, 0.75, 0, 0.32);
  if (/W_Leaf|W_Grass|W_Hay/.test(n)) return g(11, 0.95, 0, 1, /Leaf/.test(n) ? -1 : 0);
  if (/W_Asph/.test(n)) return g(10, 0.85, 0, 1.4, 0.8);
  if (/W_Cont/.test(n)) return g(5, 0.6, 0.2);
  if (/W_Bark|W_Floor/.test(n)) return g(8, 0.85);
  if (/W_Rock/.test(n)) return g(10, 0.9, 0, 0.6);
  if (/W_Truck|W_Armor/.test(n)) return g(7, 0.5, 0.1);
  if (/W_Chute/.test(n)) return g(9, 0.9);
  return g(10, 0.8);
}
const EXTRA = {
  M_TrainPurple: [0.13, 0.035, 0.15],
  M_TrainWhite: [0.52, 0.49, 0.42],
  M_TrainRoof: [0.2, 0.18, 0.16],
  M_SackWhite: [0.6, 0.55, 0.45],
  M_SackBlue: [0.12, 0.25, 0.42],
  M_SackBeige: [0.45, 0.34, 0.2],
  M_SackGreen: [0.12, 0.24, 0.1],
  M_Rubber: [0.02, 0.02, 0.02],
  M_PlasticRed: [0.5, 0.03, 0.025],
  M_PlasticBlue: [0.02, 0.1, 0.38],
  M_LPGRed: [0.5, 0.035, 0.02],
  M_Brass: [0.75, 0.5, 0.18],
  M_VegRed: [0.5, 0.04, 0.02],
  M_Onion: [0.42, 0.12, 0.16],
  M_VegGreen: [0.09, 0.28, 0.04],
  M_VegBrown: [0.3, 0.19, 0.08],
  M_TeaSteel: [0.45, 0.43, 0.4],
  M_TinBlue: [0.05, 0.2, 0.35],
  M_Glass: [0.05, 0.06, 0.06],
  M_PlasticYellow: [0.65, 0.4, 0.04],
  M_TarpBlue: [0.03, 0.13, 0.4],
  M_SnackFoil: [0.5, 0.5, 0.5],
  M_LaundryWhite: [0.62, 0.6, 0.55],
  M_LaundryOrange: [0.6, 0.2, 0.03],
  M_LaundryPurple: [0.2, 0.05, 0.25],
  M_LaundryRed: [0.45, 0.03, 0.05],
  M_CorrugatedPainted: [0.06, 0.22, 0.24],
  M_CorrugatedGalv: [0.35, 0.36, 0.36],
  M_BrickExposed: [0.4, 0.17, 0.1],
  M_Terracotta: [0.42, 0.16, 0.07],
  M_ClayGreen: [0.1, 0.2, 0.1],
  M_AsbestosRoof: [0.32, 0.31, 0.29],
  M_PlasterTeal: [0.08, 0.3, 0.29],
  M_LaundryPink: [0.55, 0.12, 0.22],
  M_PlasterCream: [0.6, 0.5, 0.32],
  M_ConcreteDirty: [0.27, 0.25, 0.22],
  M_LaundryGreen: [0.06, 0.28, 0.12],
  M_LaundryYellow: [0.65, 0.42, 0.05],
  M_LaundryBlueL: [0.12, 0.28, 0.5],
  M_PlasterBlueVivid: [0.04, 0.17, 0.5],
  M_PlasterTurquoise: [0.1, 0.38, 0.38],
  M_Snack_01: [0.5, 0.1, 0.05],
  M_Snack_02: [0.05, 0.2, 0.5],
  M_Snack_03: [0.1, 0.4, 0.1],
  M_Snack_04: [0.6, 0.5, 0.05],
};
async function loadKit(onp) {
  const z = b64(KIT.gz);
  KIT.gz = '';
  let raw;
  const rd = new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip')));
  raw = await rd.arrayBuffer();
  onp && onp();
  const vb = buf(gl.ARRAY_BUFFER, new Uint8Array(raw, 0, KIT.vbytes)),
    ib = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(raw, KIT.vbytes));
  E.mesh = {};
  for (const k in KIT.meshes) {
    const m = KIT.meshes[k];
    E.mesh[k] = { vao: kitVAO(vb, ib, m.v * 16), off: m.i * 2, n: m.n, lo: m.lo, min: m.min, max: m.max };
  }
  const n = KIT.mats.length + 1,
    t = new Float32Array(n * 8);
  KIT.mats.concat([['M_Brass', [0.8, 0.52, 0.2]]]).forEach(([k, c], i) => {
    const q = matInfo(k);
    c = EXTRA[k] || c;
    const f = /PlasterYellow|A_Yellow/.test(k) ? 0.74 : /Plaster(O|B|P|R)|Red$/.test(k) ? 1.04 : 1;
    if (/PlasterYellow/.test(k)) c = [c[0], c[1] * 0.95, c[2] * 1.9];
    t.set([c[0] * f, c[1] * f, c[2] * f, q[0]], i * 4);
    t.set([q[1], q[2], q[3], q[4]], (n + i) * 4);
  });
  const tx = gl.createTexture();
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, n, 2, 0, gl.RGBA, gl.FLOAT, t);
  for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
  E.matTex = tx;
  // brass casing
  const V = [],
    I = [],
    pr = [
      [0, 0.0],
      [0.0052, 0.0],
      [0.0052, 0.03],
      [0.0035, 0.034],
      [0.0035, 0.041],
      [0, 0.041],
    ],
    sg = 8;
  for (let i = 0; i < pr.length - 1; i++)
    for (let k = 0; k < sg; k++) {
      const b = V.length / 16;
      const a0 = (k / sg) * 6.2832,
        a1 = ((k + 1) / sg) * 6.2832,
        dr = pr[i + 1][0] - pr[i][0],
        dy = pr[i + 1][1] - pr[i][1],
        l = Math.hypot(dr, dy);
      for (const [a, q] of [
        [a0, pr[i]],
        [a1, pr[i]],
        [a1, pr[i + 1]],
        [a0, pr[i + 1]],
      ]) {
        const d = new DataView(new ArrayBuffer(16));
        [Math.cos(a) * q[0] * 0.8, (q[1] - 0.02) * 0.8, Math.sin(a) * q[0] * 0.8].forEach((v, j) =>
          d.setInt16(j * 2, Math.round(v * 6000), true),
        );
        d.setUint8(6, n - 1);
        [(Math.cos(a) * dy) / l, -dr / l, (Math.sin(a) * dy) / l].forEach((v, j) =>
          d.setInt8(8 + j, v * 127),
        );
        V.push(...new Uint8Array(d.buffer));
      }
      I.push(b, b + 2, b + 1, b, b + 3, b + 2);
    }
  E.mesh.Casing = {
    vao: kitVAO(buf(gl.ARRAY_BUFFER, new Uint8Array(V)), buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I)), 0),
    off: 0,
    n: I.length,
    lo: I.length,
    min: [-0.1, -0.1, -0.1],
    max: [0.1, 0.1, 0.1],
  };
}
function loadGun() {
  const g = GUN,
    mk = (v, i) => {
      const V = b64(v),
        I = b64(i),
        s = new DataView(V.buffer),
        n = V.length / 14,
        o = new DataView(new ArrayBuffer(n * 16));
      for (let k = 0; k < n; k++) {
        for (let j = 0; j < 3; j++) {
          o.setInt16(k * 16 + j * 2, s.getInt16(k * 14 + j * 2, true), true);
          o.setInt8(k * 16 + 8 + j, s.getInt8(k * 14 + 6 + j));
        }
        o.setUint16(k * 16 + 12, s.getUint16(k * 14 + 10, true), true);
        o.setUint16(k * 16 + 14, s.getUint16(k * 14 + 12, true), true);
      }
      const ix = new Uint16Array(I.buffer),
        T = [];
      for (let k = 0; k < ix.length; k += 3) {
        const p = (j) => [0, 2, 4].map((b) => o.getInt16(ix[k + j] * 16 + b, true)),
          a = p(0),
          b = p(1),
          c = p(2),
          u = b.map((v, j) => v - a[j]),
          w = c.map((v, j) => v - a[j]);
        T.push([
          Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]),
          ix[k],
          ix[k + 1],
          ix[k + 2],
        ]);
      }
      T.sort((a, b) => b[0] - a[0]);
      T.forEach((t, k) => {
        ix[k * 3] = t[1];
        ix[k * 3 + 1] = t[2];
        ix[k * 3 + 2] = t[3];
      });
      const a = gl.createVertexArray(),
        vb = buf(gl.ARRAY_BUFFER, o.buffer),
        ib = buf(gl.ELEMENT_ARRAY_BUFFER, ix);
      gl.bindVertexArray(a);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.SHORT, false, 16, 0);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 3, gl.BYTE, true, 16, 8);
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 2, gl.UNSIGNED_SHORT, true, 16, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bindVertexArray(null);
      return { vao: a, n: ix.length, lo: Math.floor(T.length * 0.3) * 3 };
    };
  E.gun = mk(g.body, g.bodyIx);
  E.mag = mk(g.mag, g.magIx);
  return new Promise((r, j) => {
    const im = new Image();
    im.onload = () => {
      E.gunTex = imgTex(im, 6);
      g.tex = '';
      r();
    };
    im.onerror = j;
    im.src = g.tex;
  });
}
