// Camera and first-person view.
'use strict';

let GM = null,
  GP = null,
  CW = null;
const GFOV = (52 * Math.PI) / 180;
function worldGun(p) {
  // point on the rifle -> world, as seen through the main camera
  const v = M4.pt(GM, p),
    c = camF,
    tz = -v[2],
    k = Math.tan(c.fov / 2) / Math.tan(GFOV / 2);
  const x = v[0] * k,
    y = v[1] * k;
  return [0, 1, 2].map((i) => c.pos[i] + c.R[0][i] * x + c.R[1][i] * y + c.fwd[i] * tz);
}
function camera() {
  const asp = canvas.width / canvas.height,
    ads = sstep(0, 1, gun.ads),
    b = gun.bob,
    m = clamp((pl.v || 0) / 5, 0, 1) * (1 - ads * 0.85) * (pl.ground ? 1 : 0.2),
    t = E.time;
  let base = (opt.fov * Math.PI) / 180;
  if (asp < 1) base = Math.min(1.5, base * 1.16);
  const fov = mix(base * (1 + (pl.run || 0) * 0.06), (23 * Math.PI) / 180, sstep(0.35, 1, ads));
  const sh = pl.shake * pl.shake * 0.05,
    br = 0.0011 * ads,
    die = sstep(0, 1, pl.die || 0),
    yaw = pl.yaw + gun.ry + Math.sin(t * 41) * sh + Math.sin(t * 0.9) * br * 1.4,
    pit = clamp(
      pl.pitch +
        gun.rp +
        Math.sin(t * 37 + 1) * sh +
        Math.sin(t * 1.7) * br +
        Math.sin(b * 2) * 0.0035 * m +
        die * 0.25,
      -1.5,
      1.5,
    ),
    rol = Math.cos(b) * 0.0035 * m + Math.sin(t * 29) * sh * 0.7 + die * 0.9 - (gun.sx || 0) * 0.12;
  const eye = mix(1.64, 1.0, pl.crouch) - die * 1.3;
  const pos = [
    pl.x + Math.cos(pl.yaw) * Math.cos(b) * 0.022 * m,
    pl.y + eye + pl.camY + Math.abs(Math.sin(b)) * 0.036 * m - 0.018 * m,
    pl.z - Math.sin(pl.yaw) * Math.cos(b) * 0.022 * m,
  ];
  return makeCam(tpCam(pos, yaw, pit), yaw, pit, rol, fov, asp, base / fov);
}
function makeCam(pos, yaw, pit, rol, fov, asp, zoom) {
  const W_ = M4.chain(M4.tr(...pos), M4.ry(yaw), M4.rx(pit), M4.rz(rol));
  CW = W_;
  const V = M4.rigidInv(W_),
    Pm = M4.persp(fov, asp, 0.06, 900),
    vp = M4.mul(Pm, V),
    D = M4.id();
  D[10] = 0.95;
  D[14] = 0.05;
  const c = {
    pos,
    yaw,
    fov,
    vp,
    ivp: M4.inv(vp),
    ivpD: M4.inv(M4.mul(D, vp)),
    R: [
      [W_[0], W_[1], W_[2]],
      [W_[4], W_[5], W_[6]],
      [W_[8], W_[9], W_[10]],
    ],
    V,
    zoom: Math.max(1, zoom || 1),
  };
  c.fwd = c.R[2].map((x) => -x);
  return c;
}
function viewModel(dt, asp) {
  const g = gun,
    ads = sstep(0, 1, g.ads),
    b = g.bob,
    m = clamp((pl.v || 0) / 5, 0, 1) * (pl.ground ? 1 : 0.25) * (1 - ads * 0.9),
    run = (pl.run || 0) * (1 - ads),
    t = E.time;
  const dyaw = clamp(pl.yaw - (g.py ?? pl.yaw), -0.2, 0.2),
    dp = clamp(pl.pitch - (g.pp ?? pl.pitch), -0.2, 0.2);
  g.py = pl.yaw;
  g.pp = pl.pitch;
  g.sx = damp(g.sx, clamp((dyaw / Math.max(dt, 0.004)) * 0.018, -0.09, 0.09), 11, dt);
  g.sy = damp(g.sy, clamp((dp / Math.max(dt, 0.004)) * 0.018, -0.07, 0.07), 11, dt);
  let tl = 0,
    dn = 0,
    lt = 0;
  if (g.rel > 0) {
    const u = 1 - g.rel / g.relD;
    tl = sstep(0, 0.14, u) * (1 - sstep(0.88, 1, u));
    lt = sstep(0.72, 0.8, u) * (1 - sstep(0.86, 0.93, u));
    dn = Math.sin(clamp((u - 0.6) / 0.09, 0, 1) * Math.PI) * 0.022;
  }
  const R = Math.min(0.37, 0.46 * asp),
    dEye = (1.17 * RAW) / (2 * Math.tan(GFOV / 2) * R * 1.13);
  g.lensR = R;
  const hip = TOUCH ? [asp < 1 ? 0.075 : 0.1, -0.176, -0.45] : [asp < 1 ? 0.095 : 0.142, -0.172, -0.4],
    e = [-(EYE[0] - PIV[0]) * RAW, (EYE[1] - PIV[1]) * RAW, -(EYE[2] - PIV[2]) * RAW],
    ap = [-e[0], -e[1], -dEye - e[2]],
    p = hip.map((v, i) => mix(v, ap[i], ads));
  const q = 1 - ads;
  p[0] += Math.cos(b) * 0.011 * m * (1 + run) - g.sx * 0.35 * q + g.ky * 0.004 - tl * 0.03;
  p[1] +=
    -Math.abs(Math.sin(b)) * 0.012 * m * (1 + run * 0.8) -
    g.sy * 0.3 * q +
    Math.sin(t * 1.6) * 0.0016 * q -
    run * 0.045 +
    dn -
    g.draw * 0.25 -
    (pl.die || 0) * 0.4 +
    tl * 0.03;
  p[2] += clamp(g.kz, -0.02, 0.05) * (1 - ads * 0.55) + run * 0.03;
  const rx =
      g.kp * 0.028 * (1 - ads * 0.8) + g.sy * 0.9 * q + run * -0.3 + tl * 0.2 - g.draw * 0.7 + lt * 0.05,
    ry = -g.ky * 0.02 * q + g.sx * 1.1 * q + run * 0.62 + tl * 0.22 + (1 - ads) * 0.022,
    rz = g.sx * -0.6 * q - run * 0.16 + tl * -0.42 + Math.cos(b) * 0.012 * m - lt * 0.1;
  GM = M4.chain(
    M4.tr(...p),
    M4.ry(ry),
    M4.rx(rx),
    M4.rz(rz),
    M4.ry(Math.PI),
    M4.sc(RAW, RAW, RAW),
    M4.tr(-PIV[0], -PIV[1], -PIV[2]),
    SKEW,
  );
  GP = M4.persp(GFOV, asp, 0.015, 8);
  const w = M4.mul(CW, GM);
  let mag = w,
    lh = w;
  if (g.rel > 0) {
    const u = 1 - g.rel / g.relD,
      tr = GUN.reload,
      f = clamp((u - 0.1) / 0.55, 0, 1),
      k = (mix(0.52, 1.3, f) / 4.1333) * 63,
      i = Math.floor(k),
      fr = k - i,
      A = tr[i],
      B = tr[Math.min(63, i + 1)],
      q = A.map((v, j) => mix(v, B[j], fr)),
      n = (a, b, c) => {
        const l = Math.hypot(a, b, c) || 1;
        return [a / l, b / l, c / l];
      };
    // the file's own reload track, with its long sideways throw pulled in so it stays near the hands
    const sc = 0.42,
      X = n(q[3], q[6], q[9]),
      Y = n(q[4], q[7], q[10]),
      Z = n(q[5], q[8], q[11]);
    const c = [0, 1.2, 13],
      D = new Float32Array([
        ...X,
        0,
        ...Y,
        0,
        ...Z,
        0,
        c[0] + q[0] * sc,
        c[1] + q[1] * (q[1] > 0 ? 0.12 : 0.75),
        c[2] + q[2] * 0.6,
        1,
      ]);
    const Mm = M4.mul(D, M4.tr(-c[0], -c[1], -c[2]));
    mag = M4.mul(w, Mm);
    const gr = sstep(0, 0.1, u) * (1 - sstep(0.68, 0.8, u)),
      bo = sstep(0.7, 0.78, u) * (1 - sstep(0.88, 0.98, u)),
      mp = [q[0] * sc, q[1] * (q[1] > 0 ? 0.12 : 0.75), q[2] * 0.6];
    const tx = gr * (0.6 + mp[0]),
      ty = gr * (-7.4 + mp[1]) + bo * 2.2,
      tz = gr * (-7.0 + mp[2]) - bo * 8.5;
    lh = M4.mul(
      w,
      M4.chain(
        M4.tr(tx, ty, tz),
        M4.tr(0.4, 6.9, 20.5),
        M4.rx(gr * 0.35),
        M4.rz(gr * -0.5),
        M4.tr(-0.4, -6.9, -20.5),
      ),
    );
  }
  const cut = [E.rt.w / 2, E.rt.h / 2, g.ads > 0.82 ? R * sstep(0.82, 0.98, g.ads) : 0, E.rt.h];
  return {
    vp: M4.mul(GP, M4.rigidInv(CW)),
    body: w,
    mag,
    hands: [
      [hands.r, w],
      [hands.l, lh],
    ],
    cut,
  };
}
function effects(dt) {
  for (const p of parts) {
    p.t += dt;
    const k = Math.exp(-p.dr * dt);
    p.vx *= k;
    p.vy = p.vy * k - p.g * dt;
    p.vz *= k;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (p.k === 1 && p.y < ground(p.x, p.z) && p.vy < 0) {
      p.vy *= -0.35;
      p.y = ground(p.x, p.z);
    }
  }
  parts = parts.filter((p) => p.t < p.l);
  for (const f of W.fires) {
    f.a = (f.a || 0) - dt;
    if (f.a < 0 && Math.hypot(f[0] - pl.x, f[2] - pl.z) < 48) {
      f.a = 0.05;
      part({
        x: f[0] + rnd(-0.13, 0.13),
        y: f[1] - 0.05,
        z: f[2] + rnd(-0.13, 0.13),
        vy: rnd(0.7, 1.5),
        vx: rnd(-0.1, 0.1),
        vz: rnd(-0.1, 0.1),
        dr: 0.5,
        l: rnd(0.35, 0.7),
        s0: rnd(0.17, 0.26),
        s1: 0.04,
        r: 6,
        gc: 2.2,
        b: 0.4,
        a: 0.55,
        k: 2,
      });
      if (Math.random() < 0.22)
        part({
          x: f[0],
          y: f[1] + 0.5,
          z: f[2],
          vy: rnd(0.7, 1.1),
          vx: rnd(0.1, 0.3),
          vz: rnd(-0.1, 0.1),
          dr: 0.12,
          l: rnd(2.2, 3.6),
          s0: 0.18,
          s1: rnd(0.8, 1.3),
          r: 0.12,
          gc: 0.1,
          b: 0.09,
          a: 0.24,
        });
      if (Math.random() < 0.25)
        part({
          x: f[0],
          y: f[1] + 0.3,
          z: f[2],
          vx: rnd(-0.5, 0.7),
          vy: rnd(1, 2.6),
          vz: rnd(-0.5, 0.5),
          g: -0.1,
          l: rnd(0.6, 1.6),
          s0: 0.01,
          s1: 0.004,
          r: 9,
          gc: 3,
          b: 0.5,
          k: 1,
          st: 0.02,
        });
    }
  }
  // drifting dust in the light
  if (parts.length < 420 && Math.random() < dt * 22) {
    const a = rnd(6.28),
      r = rnd(2, 13);
    part({
      x: pl.x + Math.cos(a) * r,
      y: pl.y + rnd(0.2, 3.4),
      z: pl.z + Math.sin(a) * r,
      vx: rnd(0.05, 0.3),
      vy: rnd(-0.03, 0.06),
      vz: rnd(-0.1, 0.1),
      dr: 0,
      l: rnd(3, 6),
      s0: 0.007,
      s1: 0.007,
      r: 2.3,
      gc: 1.55,
      b: 0.85,
      a: 0.5,
      k: 2,
    });
  }
  for (const s of shells) {
    s.t += dt;
    if (s.rest) continue;
    s.v[1] -= 9.8 * dt;
    for (let i = 0; i < 3; i++) {
      s.p[i] += s.v[i] * dt;
      s.a[i] += s.w[i] * dt;
    }
    const g = floorAt(s.p[0], s.p[2], s.p[1], 0.2, 0) + 0.012;
    if (s.p[1] < g) {
      s.p[1] = g;
      if (Math.abs(s.v[1]) < 0.7) {
        s.rest = 1;
        s.a[0] = Math.PI / 2;
        s.a[2] = 0;
      }
      s.v = [s.v[0] * 0.5, -s.v[1] * 0.36, s.v[2] * 0.5];
      s.w = s.w.map((v) => v * 0.5);
    }
  }
  shells = shells.filter((s) => s.t < 12);
  for (const t of tracers) t.t += dt * 230;
  tracers = tracers.filter((t) => t.t < t.L);
  const q = E.parts;
  let n = 0;
  const add = (x, y, z, s, r, g, b, a, ax, ay, az, k) => {
    if (n < q.max) q.d.set([x, y, z, s, r, g, b, a, ax, ay, az, k], n++ * 12);
  };
  const c = camF.pos;
  parts.sort(
    (a, b) =>
      (b.x - c[0]) ** 2 +
      (b.y - c[1]) ** 2 +
      (b.z - c[2]) ** 2 -
      (a.x - c[0]) ** 2 -
      (a.y - c[1]) ** 2 -
      (a.z - c[2]) ** 2,
  );
  for (const p of parts) {
    const u = p.t / p.l,
      s = mix(p.s0, p.s1, Math.sqrt(u)),
      fa =
        p.k === 0 || p.k === 3
          ? (1 - u) * Math.min(1, u * 12 + 0.4)
          : p.l > 2
            ? Math.sin(u * 3.14)
            : 1 - u * u;
    if (p.k === 1) {
      const l = p.st;
      add(p.x, p.y, p.z, s, p.r, p.gc, p.b, p.a * fa, p.vx * l, p.vy * l, p.vz * l, 1);
    } else add(p.x, p.y, p.z, s, p.r, p.gc, p.b, p.a * fa, 0, 0, 0, p.k + p.rot);
  }
  for (const t of tracers) {
    const l = Math.min(5, t.L * 0.3);
    add(
      t.f[0] + t.d[0] * t.t,
      t.f[1] + t.d[1] * t.t,
      t.f[2] + t.d[2] * t.t,
      0.014 * camF.zoom ** -0.4,
      14,
      8,
      3,
      0.75,
      t.d[0] * l,
      t.d[1] * l,
      t.d[2] * l,
      1,
    );
  }
  q.n = n;
  // muzzle flash lives in the rifle's own space
  E.flash.n = 0;
  if (gun.flash > 0.02 && GM) {
    const v = M4.mul(CW, GM),
      p = M4.pt(v, MUZ),
      p2 = M4.pt(v, [MUZ[0], MUZ[1], MUZ[2] + 3.5]),
      f = gun.flash,
      a = 1 - gun.ads * 0.55,
      fw = [p2[0] - p[0], p2[1] - p[1], p2[2] - p[2]];
    E.flash.d.set(
      [
        ...p,
        0.13 * a * (0.7 + Math.random() * 0.5),
        11,
        6.2,
        2.4,
        f,
        0,
        0,
        0,
        2 + Math.random() * 0.99,
        ...p2,
        0.028 * a,
        14,
        7,
        2,
        f * 0.9,
        ...fw,
        1,
        ...p,
        0.24 * a,
        3,
        1.3,
        0.4,
        f * 0.5,
        0,
        0,
        0,
        2 + Math.random() * 0.99,
      ],
      0,
    );
    E.flash.n = 3;
  }
  // lights: muzzle, blast, two nearest fires
  const L = E.lp,
    Cc = E.lc;
  L.fill(0);
  Cc.fill(0);
  const f = gun.flash;
  if (f > 0.02) {
    L.set([...flashL.slice(0, 3), 13], 0);
    Cc.set([20 * f, 11 * f, 4.5 * f], 0);
  }
  if (boom[3] > 0) {
    boom[3] -= dt * 2.4;
    const b = Math.max(0, boom[3]);
    L.set([boom[0], boom[1], boom[2], 24], 4);
    Cc.set([110 * b * b, 46 * b * b, 12 * b * b], 3);
  }
  W.fires
    .map((f) => [f, Math.hypot(f[0] - pl.x, f[2] - pl.z)])
    .sort((a, b) => a[1] - b[1])
    .slice(0, 2)
    .forEach(([f], i) => {
      const k = 1 + 0.22 * Math.sin(E.time * 13 + i * 2) + 0.14 * Math.sin(E.time * 31 + i);
      L.set([f[0], f[1] + 0.45, f[2], 9], 8 + i * 4);
      Cc.set([4.6 * k, 1.9 * k, 0.5 * k], 6 + i * 3);
    });
  for (const it of W.crates)
    if (!it.hide && Math.hypot(it.x - camF.pos[0], it.z - camF.pos[2]) < 45) {
      if (Math.random() < dt * 1.6 && Math.hypot(it.x - pl.x, it.z - pl.z) < 30)
        part({
          x: it.x + rnd(-0.25, 0.25),
          y: it.y + 0.2,
          z: it.z + rnd(-0.25, 0.25),
          vy: rnd(0.4, 0.9),
          dr: 0.3,
          l: 1.3,
          s0: 0.018,
          s1: 0.006,
          r: it.kind === 'med' ? 5 : 7,
          gc: 5,
          b: it.kind === 'ammo' ? 1.6 : 6,
          a: 0.9,
          k: 2,
        });
      it.M = M4.mul(M4.tr(it.x, it.y + 0.08 + Math.sin(E.time * 2.4) * 0.04, it.z), M4.ry(E.time * 0.9));
      it.c = [it.x, it.y + 0.2, it.z];
    }
}
