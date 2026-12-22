// Zombies.
'use strict';

const SKINS = [
    [0.21, 0.165, 0.125],
    [0.17, 0.135, 0.105],
    [0.235, 0.2, 0.16],
    [0.145, 0.11, 0.085],
  ],
  SHIRT = [
    [0.42, 0.4, 0.36],
    [0.1, 0.16, 0.27],
    [0.3, 0.07, 0.05],
    [0.36, 0.28, 0.12],
    [0.09, 0.17, 0.13],
    [0.19, 0.19, 0.2],
    [0.45, 0.33, 0.22],
  ],
  PANTS = [
    [0.055, 0.06, 0.08],
    [0.12, 0.1, 0.075],
    [0.045, 0.045, 0.045],
    [0.16, 0.145, 0.12],
  ];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function addZ(p, k, sm) {
  G.fz = [p, k, sm];
  spawnZ();
  G.fz = null;
}
function spawnZ() {
  let p = null;
  if (G.fz) p = [G.fz[0].x, G.fz[0].z];
  else
    for (let i = 0; i < 60 && !p; i++) {
      const a = rnd(6.283),
        r = rnd(24, 46),
        x = pl.x + Math.cos(a) * r,
        z = pl.z + Math.sin(a) * r,
        c = cell(x, z);
      if (
        c >= 0 &&
        !W.block[c] &&
        W.dist[c] < 90 &&
        (i > 35 || !clearLine(pl.x, pl.y + 1.6, pl.z, x, ground(x, z) + 1.5, z))
      )
        p = [x, z];
    }
  if (!p) return;
  const w = BR() ? 3 : G.wave,
    q = Math.random();
  let k = 'walk';
  if (w >= 2 && q < Math.min(0.12 + w * 0.05, 0.5)) k = 'run';
  if (w >= 4 && q > 0.93 - Math.min(w * 0.008, 0.08)) k = 'brute';
  if (G.fz) k = G.fz[1];
  const sm = G.fz ? G.fz[2] : 1;
  const b = k === 'brute',
    f = b ? 1.2 : rnd(0.94, 1.06),
    hp = (b ? 420 : k === 'run' ? 72 : 100) * (1 + Math.max(0, w - 3) * 0.07);
  zs.push({
    x: p[0] + rnd(-0.3, 0.3),
    z: p[1] + rnd(-0.3, 0.3),
    y: ground(p[0], p[1]),
    vx: 0,
    vz: 0,
    k,
    hp,
    max: hp,
    s: f,
    mesh: b ? meshes.brute : meshes.man,
    tg: null,
    re: rnd(0.8),
    sm,
    sp: b
      ? rnd(1.5, 1.9)
      : k === 'run'
        ? rnd(3.5, 4.4) + Math.min(w * 0.05, 0.6)
        : rnd(1.25, 1.9) + Math.min(w * 0.03, 0.4),
    ph: rnd(6),
    yaw: 0,
    t: rnd(9),
    atk: 0,
    cdA: 0,
    st: 0,
    hx: 0,
    hz: 0,
    sr: 0,
    dead: 0,
    fall: 1,
    gr: rnd(1, 6),
    stuck: 0,
    lean: rnd(-0.16, 0.16),
    arm: Math.random(),
    bones: new Float32Array(204),
    J: null,
    pal: new Float32Array([...pick(SKINS), ...pick(SHIRT), ...pick(PANTS), 0.018, 0.014, 0.012]),
    seed: new Float32Array([rnd(), rnd(), 0.9, 1]),
  });
}
const m3 = (a, b) => {
  const o = new Array(9);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
  return o;
};
function eul3(x, y, z) {
  const a = Math.cos(x),
    b = Math.sin(x),
    c = Math.cos(y),
    d = Math.sin(y),
    e = Math.cos(z),
    f = Math.sin(z);
  return [
    c * e + d * b * f,
    -c * f + d * b * e,
    d * a,
    a * f,
    a * e,
    -b,
    -d * e + c * b * f,
    d * f + c * b * e,
    c * a,
  ];
}
function poseZ(z) {
  const p = [];
  for (let i = 0; i < 17; i++) p.push([0, 0, 0]);
  const run = z.k === 'run',
    b = z.k === 'brute',
    mv = clamp(Math.hypot(z.vx, z.vz) / z.sp, 0, 1),
    ph = z.ph,
    s = Math.sin(ph),
    c = Math.cos(ph),
    A = (run ? 0.78 : b ? 0.42 : 0.4) * mv,
    t = z.t;
  let drop = 0;
  p[0] = [run ? 0.16 : 0.05, s * 0.09 * mv, c * 0.05 * mv + z.lean * 0.3];
  p[1] = [run ? 0.22 : 0.13, -s * 0.08 * mv, -c * 0.05 * mv + z.lean * 0.4];
  p[2] = [run ? 0.16 : 0.1, -s * 0.12 * mv, Math.sin(t * 0.9) * 0.05 + z.lean * 0.5];
  p[3] = [-0.12, Math.sin(t * 0.7) * 0.12, z.lean];
  p[4] = [
    run ? -0.34 : -0.08 + Math.sin(t * 1.3) * 0.07,
    Math.sin(t * 0.53) * 0.2,
    z.lean * 1.6 + Math.sin(t * 0.8) * 0.09,
  ];
  const leg = (o, q) => {
    const sn = Math.sin(ph + q),
      k = Math.max(0, Math.cos(ph + q));
    p[o] = [-sn * A - (run ? 0.12 : 0.02), 0, 0];
    p[o + 1] = [(run ? 1.25 : 0.62) * k * mv + 0.06 + (run ? 0.12 : 0), 0, 0];
    p[o + 2] = [-0.1 + sn * 0.18 * mv, 0, 0];
  };
  leg(11, 0);
  leg(14, Math.PI);
  const reach = z.k === 'walk' ? (z.arm > 0.45 ? 1 : 0.35) : b ? 0.25 : 0.12;
  for (const [o, q, sg] of [
    [5, Math.PI, 1],
    [8, 0, -1],
  ]) {
    const sn = Math.sin(ph + q);
    const lift = reach * (sg * (z.arm - 0.7) > 0 ? 0.82 : 1);
    p[o] = [
      -1.34 * lift - sn * A * (run ? 0.95 : 0.4) + Math.sin(t * 1.1 + sg) * 0.05,
      sg * -0.1,
      sg * (0.1 + (run ? 0.12 : 0)),
    ];
    p[o + 1] = [-(run ? 1.25 : 0.32 + (1 - reach) * 0.35) + Math.sin(t * 1.7 + sg * 2) * 0.07, 0, 0];
    p[o + 2] = [0.35 + Math.sin(t * 2.1 + sg) * 0.12, 0, sg * 0.1];
  }
  if (z.atk > 0) {
    const u = 1 - z.atk / 0.9,
      w = u < 0.42 ? sstep(0, 0.42, u) : 1 - sstep(0.42, 0.62, u) * 1.0,
      h = u < 0.42 ? 0 : sstep(0.42, 0.56, u) * (1 - sstep(0.75, 1, u));
    for (const [o, sg] of [
      [5, 1],
      [8, -1],
    ]) {
      p[o] = [-1.2 - w * 1.25 + h * 0.35, sg * -0.12, sg * 0.14];
      p[o + 1] = [-0.7 + h * 0.45, 0, 0];
    }
    p[1][0] += -0.18 * w + 0.5 * h;
    p[2][0] += -0.12 * w + 0.3 * h;
    p[4][0] -= 0.25;
  }
  if (z.st > 0) {
    const k = z.st;
    p[1][0] -= z.hz * 0.75 * k;
    p[2][0] -= z.hz * 0.6 * k;
    p[2][2] += z.hx * 0.55 * k;
    p[1][2] += z.hx * 0.35 * k;
    p[4][0] -= z.hz * 0.7 * k;
    p[4][2] += z.hx * 0.6 * k;
    p[5][0] += 0.4 * k;
    p[8][0] += 0.4 * k;
  }
  let root = eul3(0, z.yaw, 0),
    py = 0.95,
    tilt = 0;
  if (z.dead) {
    const u = z.dead,
      a = clamp(u / 0.72, 0, 1),
      e = a * a * (1.6 - 0.6 * a),
      bk = Math.sin(Math.min(a * 1.6, 1) * Math.PI) * (1 - a * 0.4);
    tilt = e * 1.53 * z.fall;
    const L = sstep(0, 0.6, a);
    for (const o of [11, 14]) {
      p[o] = [
        p[o][0] * (1 - L) -
          (bk * 0.8 + 0.1 * L) * (z.fall > 0 ? 0.6 : 1) -
          (o === 11 ? 0.35 : 0.05) * L * (z.fall < 0 ? 1 : 0),
        0,
        (o === 11 ? 1 : -1) * 0.14 * L,
      ];
      p[o + 1] = [bk * 1.35 + (o === 11 ? 0.55 : 0.12) * L, 0, 0];
      p[o + 2] = [0.5 * L, 0, 0];
    }
    for (const [o, sg] of [
      [5, 1],
      [8, -1],
    ]) {
      p[o] = [mix(p[o][0], z.fall > 0 ? -2.2 + sg * 0.5 : -0.35, L), 0, sg * (0.35 + 0.6 * L)];
      p[o + 1] = [mix(p[o + 1][0], -0.55, L), 0, 0];
    }
    p[1] = [p[1][0] * (1 - L) + 0.06, 0, 0.12 * L];
    p[2] = [p[2][0] * (1 - L), 0, 0.08 * L];
    p[3] = [-0.1, 0.3 * L, 0];
    p[4] = [(z.fall > 0 ? 0.12 : -0.1) * L, 0.55 * L, 0.2 * L];
    drop = bk * 0.2;
    py = 0.95 * Math.cos(tilt) + 0.13 * Math.sin(Math.abs(tilt));
    root = m3(root, eul3(tilt, 0, 0));
  }
  const bob = z.dead ? 0 : (Math.abs(c) * 0.045 - 0.03) * mv * (run ? 1.5 : 1),
    S = z.s,
    R = [],
    T = [],
    o = z.bones,
    lx = 0,
    lz = z.dead ? Math.sin(tilt) * 0.95 - Math.sin(tilt) * 0.2 : 0;
  const Y = eul3(0, z.yaw, 0);
  for (let i = 0; i < 17; i++) {
    const q = eul3(...p[i]),
      a = PAR[i];
    if (a < 0) {
      R[0] = m3(root, q);
      T[0] = [z.x + Y[2] * lz * S, z.y + (py - drop + bob) * S - (z.sink || 0), z.z + Y[8] * lz * S];
    } else {
      R[i] = m3(R[a], q);
      const d = [J[i][0] - J[a][0], J[i][1] - J[a][1], J[i][2] - J[a][2]],
        r = R[a];
      T[i] = [
        T[a][0] + (r[0] * d[0] + r[1] * d[1] + r[2] * d[2]) * S,
        T[a][1] + (r[3] * d[0] + r[4] * d[1] + r[5] * d[2]) * S,
        T[a][2] + (r[6] * d[0] + r[7] * d[1] + r[8] * d[2]) * S,
      ];
    }
    const r = R[i],
      b = J[i];
    for (let k = 0; k < 3; k++) {
      const n = i * 12 + k * 4;
      o[n] = r[k * 3] * S;
      o[n + 1] = r[k * 3 + 1] * S;
      o[n + 2] = r[k * 3 + 2] * S;
      o[n + 3] = T[i][k] - (r[k * 3] * b[0] + r[k * 3 + 1] * b[1] + r[k * 3 + 2] * b[2]) * S;
    }
  }
  z.J = T;
  const h = R[4];
  z.head = [
    T[4][0] + (h[1] * 0.12 + h[2] * 0.01) * S,
    T[4][1] + (h[4] * 0.12 + h[5] * 0.01) * S,
    T[4][2] + (h[7] * 0.12 + h[8] * 0.01) * S,
  ];
}
function raySphereCaps(o, d, a, b, r) {
  // ray vs capsule, returns distance or 0
  const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    oa = [o[0] - a[0], o[1] - a[1], o[2] - a[2]],
    D = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2],
    bb = D(ba, ba),
    bd = D(ba, d),
    bo = D(ba, oa),
    od = D(oa, d),
    oo = D(oa, oa),
    A = bb - bd * bd,
    B = bb * od - bo * bd,
    C = bb * oo - bo * bo - r * r * bb,
    h = B * B - A * C;
  if (h >= 0 && A > 1e-9) {
    const t = (-B - Math.sqrt(h)) / A,
      y = bo + t * bd;
    if (y > 0 && y < bb) return t > 0 ? t : 0;
    const oc = y <= 0 ? oa : [o[0] - b[0], o[1] - b[1], o[2] - b[2]],
      q = D(d, oc),
      e = q * q - D(oc, oc) + r * r;
    if (e > 0) {
      const t2 = -q - Math.sqrt(e);
      return t2 > 0 ? t2 : 0;
    }
  }
  return 0;
}
function rayZ(o, d, max, fat = 0) {
  let best = null;
  for (const z of bots.length ? zs.concat(bots) : zs) {
    if (z.dead || !z.J) continue;
    const dx = z.x - o[0],
      dz = z.z - o[2],
      q = dx * d[0] + (z.y + 0.9 - o[1]) * d[1] + dz * d[2];
    if (q < -1 || q > max + 1) continue;
    const f = z.s * (z.k === 'brute' ? 1.25 : 1),
      T = z.J,
      t = (a, b, r, zone) => {
        const h = raySphereCaps(o, d, a, b, r * f + fat);
        if (h && h < max && (!best || h < best.t)) best = { t: h, z, zone };
      };
    t(z.head, [z.head[0], z.head[1] + 0.03, z.head[2]], 0.118, 'head');
    t(T[0], T[2], 0.17, 'body');
    t(T[2], T[3], 0.175, 'body');
    for (const i of [5, 6, 8, 9]) t(T[i], T[i + 1], 0.062, 'limb');
    for (const i of [11, 12, 14, 15]) t(T[i], T[i + 1], 0.085, 'limb');
  }
  return best;
}
function hurtZ(z, dmg, d, head, src) {
  if (z.dead) return;
  if (z.brain) return hurtBot(z, dmg * (head ? 1 : 0.92), d, you, head);
  if (src !== 'boom' && src !== 'bot') z.tg = you;
  z.hp -= dmg;
  const lx = d[0] * Math.cos(z.yaw) - d[2] * Math.sin(z.yaw),
    lz = d[0] * Math.sin(z.yaw) + d[2] * Math.cos(z.yaw);
  z.hx = -lx;
  z.hz = lz;
  z.st = Math.min(1, z.st + (z.k === 'brute' ? 0.25 : 0.65) + (head ? 0.3 : 0));
  z.slow = z.k === 'brute' ? 0.12 : 0.42;
  if (z.hp <= 0) {
    z.dead = 0.001;
    z.fall = src === 'boom' ? (lz > 0 ? 1 : -1) : lz < -0.1 ? -1 : Math.random() < 0.5 ? 1 : -1;
    z.push = src === 'boom' ? 6 : 1.4;
    z.pd = d;
    if (src === 'bot') {
      z.push = 1.4;
      return;
    }
    earn(z.k === 'brute' ? 25 : z.k === 'run' ? 12 : 8);
    if (BR()) {
      died(z.id);
    } else G.kills++;
    const base = z.k === 'brute' ? 300 : z.k === 'run' ? 130 : 100,
      pts = base + (head ? 75 : 0) + (src === 'boom' ? 50 : 0);
    G.score += pts;
    if (head) G.heads++;
    snd.groan(z.x, z.z, 2);
    snd.kill();
    if (!isHunt()) killCard('', [[head ? 'Headshot' : 'Infected', pts]]);
    feed(
      head
        ? 'Headshot'
        : src === 'boom'
          ? 'Cylinder blast'
          : z.k === 'brute'
            ? 'Brute down'
            : 'Infected down',
      isHunt() ? gain(Math.round((z.k === 'brute' ? 25 : z.k === 'run' ? 12 : 8) * 0.7)) : pts,
    );
    const low = gun.mag + gun.res < 25 && Math.random() < loot().low;
    if (low || Math.random() < (z.k === 'brute' ? 1 : loot().zom))
      drop(!low && Math.random() < (pl.hp < 45 ? 0.55 : 0.25) ? 'med' : 'ammo', z.x, z.z);
    hudK = '';
  }
}
function drop(k, x, z, y) {
  const c = W.crates.find((c) => c.hide && c.kind === k);
  if (!c) return;
  c.hide = false;
  if (y === undefined || y < ground(x, z) + 0.5) {
    const p = cell(x, z);
    if (p >= 0 && W.block[p]) {
      const o = openCell(x, z, 4);
      if (o >= 0) {
        const q = cellPos(o);
        x = q.x;
        z = q.z;
      }
    }
  }
  c.x = x;
  c.z = z;
  c.y = floorAt(x, z, (y ?? ground(x, z)) + 0.3, 0.3);
  c.c = [x, c.y + 0.2, z];
  c.M = M4.tr(x, c.y + 0.08, z);
  c.born = E.time;
}
// who is this one after? In a match: the nearest living human it can see, else the last noise, else it wanders
function zAim(z, dt) {
  if (!BR()) return pl;
  z.re -= dt;
  if (z.re <= 0) {
    z.re = 0.45 + rnd(0.4);
    let b = null,
      bd = z.tg ? 34 : 26;
    if (
      isHunt() &&
      leadCarry() >= 90 &&
      Math.hypot(
        hunt.lead === you ? pl.x - z.x : hunt.lead.x - z.x,
        hunt.lead === you ? pl.z - z.z : hunt.lead.z - z.z,
      ) < 70 &&
      (hunt.lead !== you || !gone())
    ) {
      z.tg = hunt.lead;
      z.lost = 0;
      z.rush = 1;
      return z.tg === you ? pl : z.tg;
    }
    const C = (q, ref) => {
      const d = Math.hypot(q.x - z.x, q.z - z.z) * (ref === you && pl.crouch > 0.5 ? 1.5 : 1);
      if (d < bd && (d < 7 || clearLine(z.x, z.y + 1.5, z.z, q.x, q.y + 1, q.z))) {
        b = ref;
        bd = d;
      }
    };
    if (G.state === 'play' && !gone()) C(pl, you);
    for (const q of bots) if (!q.dead) C(q, q);
    if (b || !z.tg || z.tg.dead || (z.lost = (z.lost || 0) + 1) > 8) {
      z.tg = b;
      z.lost = 0;
    } else if (b) z.lost = 0;
  }
  if (z.tg) return z.tg === you ? pl : z.tg;
  if (z.noise) {
    if (Math.hypot(z.noise.x - z.x, z.noise.z - z.z) < 2.5 || (z.nt = (z.nt || 0) + dt) > 20) {
      z.noise = null;
      z.nt = 0;
    } else {
      z.rush = 1;
      return z.noise;
    }
  }
  if (!z.wp || Math.hypot(z.wp.x - z.x, z.wp.z - z.z) < 1.2 || (z.wt = (z.wt || 0) - dt) < 0) {
    z.wt = rnd(6, 14);
    const c = openCell(z.x + rnd(-12, 12), z.z + rnd(-12, 12), 3);
    z.wp = c >= 0 ? cellPos(c) : { x: z.x, z: z.z };
  }
  z.idle = true;
  return z.wp;
}
function zDir(z, T, d, dt) {
  if (!BR()) return flowDir(z.x, z.z);
  z.rp = (z.rp || 0) - dt;
  if (d > 1 && (z.rp < 0 || !z.path) && pathTok > 0) {
    const a = cell(z.x, z.z),
      c = openCell(T.x, T.z, 4);
    if (d < 16 && a >= 0 && !W.block[a] && c >= 0 && walkable(a, c)) {
      z.path = [{ x: T.x, z: T.z }];
      z.rp = 0.5;
    } else {
      pathTok--;
      z.path = findPath(z.x, z.z, T.x, T.z, 5000) || [];
      z.rp = 1.6 + rnd(1.2);
    }
  }
  while (z.path && z.path.length && Math.hypot(z.path[0].x - z.x, z.path[0].z - z.z) < 0.5) z.path.shift();
  return z.path && z.path.length ? norm([z.path[0].x - z.x, 0, z.path[0].z - z.z]) : null;
}
function zombies(dt0) {
  flowT -= dt0;
  if (flowT <= 0 && !BR()) {
    flowT = 0.28;
    flow(pl.x, pl.z);
  }
  zombies.n = (zombies.n || 0) + 1;
  for (let zi = 0; zi < zs.length; zi++) {
    const z = zs[zi];
    let dt = dt0;
    const pd = Math.hypot(z.x - pl.x, z.z - pl.z);
    if (BR() && pd > 55 && !z.dead) {
      if ((zombies.n + zi) % 4) continue;
      dt = Math.min(0.14, dt0 * 4);
    }
    z.idle = false;
    z.rush = 0;
    z.t += dt;
    if (z.dead) {
      z.dead += dt;
      if (z.push > 0) {
        z.x += z.pd[0] * z.push * dt;
        z.z += z.pd[2] * z.push * dt;
        z.push -= dt * 7;
        pushOut(z, 0.3, z.y, 1, 0.3);
      }
      const g = ground(z.x, z.z);
      z.y = damp(z.y, g, 9, dt);
      if (z.dead > 14) z.sink = (z.dead - 14) * 0.12;
      if (pd < 90) poseZ(z);
      continue;
    }
    const T = zAim(z, dt),
      foe = T === pl || T.brain,
      dx = T.x - z.x,
      dz = T.z - z.z,
      d = Math.hypot(dx, dz),
      dy = foe ? T.y - z.y : 9;
    if (zone.on && Math.hypot(z.x - zone.x, z.z - zone.z) > zone.radius + 6) {
      z.hp -= dt * 14;
      if (z.hp <= 0) {
        z.dead = 0.001;
        z.push = 0;
        died(z.id);
      }
    }
    z.gr -= dt;
    if (z.gr < 0) {
      z.gr = rnd(3, 9);
      if (pd < 30) snd.groan(z.x, z.z, z.k === 'run' && pd < 14 && foe ? 1 : 0);
    }
    z.st = Math.max(0, z.st - dt * 3.2);
    z.slow = Math.max(0, (z.slow || 0) - dt);
    let want = null;
    const direct = d < 2.4 && Math.abs(dy) < 1.4;
    if (direct) want = [dx / d, 0, dz / d];
    else want = zDir(z, T, d, dt) || (d > 0.1 && !BR() ? [dx / d, 0, dz / d] : null);
    let sp = z.sp * (z.slow > 0 ? 0.18 : 1) * (z.sm || 1) * (z.idle ? 0.45 : z.rush ? 1.7 : 1);
    if (z.atk > 0 || (foe && d < 1.15 && Math.abs(dy) < 1.9)) sp = 0;
    if (!want) sp = 0;
    if (G.state === 'over') sp *= 0.4;
    let sx = 0,
      sz = 0;
    for (const q of zs) {
      if (q === z || q.dead) continue;
      const ax = z.x - q.x;
      if (ax > 1 || ax < -1) continue;
      const az = z.z - q.z,
        r = ax * ax + az * az;
      if (r < 0.95 && r > 1e-5) {
        const l = Math.sqrt(r),
          k = (0.97 - l) * 2.4;
        sx += (ax / l) * k;
        sz += (az / l) * k;
      }
    }
    const tx = want ? want[0] * sp : 0,
      tz = want ? want[2] * sp : 0;
    z.vx = damp(z.vx, tx, 6, dt);
    z.vz = damp(z.vz, tz, 6, dt);
    const ox = z.x,
      oz = z.z,
      gx = z.x + (z.vx + sx) * dt,
      gz = z.z + (z.vz + sz) * dt,
      g0 = z.y;
    if (ground(gx, z.z) - g0 < 1.15) z.x = gx;
    if (ground(z.x, gz) - g0 < 1.15) z.z = gz;
    pushOut(z, 0.32, z.y, 1.6, 0.55);
    const g = ground(z.x, z.z);
    z.y = g > z.y ? damp(z.y, g, 12, dt) : Math.max(g, z.y - dt * (3 + 3 * (z.y - g)));
    const mvd = Math.hypot(z.x - ox, z.z - oz);
    z.ph += (mvd / z.s) * (z.k === 'run' ? 2.7 : 3.6);
    const f = d < 4 && foe ? Math.atan2(dx, dz) : Math.atan2(z.vx, z.vz);
    if (sp > 0 || d < 4) {
      let a = f - z.yaw;
      a = Math.atan2(Math.sin(a), Math.cos(a));
      z.yaw += a * (1 - Math.exp(-7 * dt));
    }
    if (z.cdA > 0) z.cdA -= dt;
    if (z.atk > 0) {
      const p = z.atk;
      z.atk -= dt;
      if (p > 0.47 && z.atk <= 0.47 && d < 1.75 && Math.abs(dy) < 2.1) {
        const dm = z.k === 'brute' ? 30 : z.k === 'run' ? 11 : 14;
        if (T === pl) {
          if (G.state === 'play') hurtP(dm, z.x, z.z, 'the infected');
        } else hurtBot(T, dm, [dx / d, 0, dz / d], z);
      }
      if (z.atk <= 0) z.cdA = 0.25;
    } else if (
      foe &&
      d < 1.45 &&
      Math.abs(dy) < 2 &&
      z.cdA <= 0 &&
      (T !== pl || G.state === 'play') &&
      z.st < 0.3
    ) {
      z.atk = 0.9;
      snd.groan(z.x, z.z, 1);
    }
    if (pd < 100) poseZ(z);
    else z.J = null;
  }
  zs = zs.filter((z) => !z.dead || z.dead < 17);
  const c = zs.filter((z) => z.dead);
  if (c.length > 9) {
    const o = c.reduce((a, b) => (a.dead > b.dead ? a : b));
    if (o.dead < 14) o.dead = 14;
  }
}
function hurtP(d, x, z, by) {
  if (G.state !== 'play' || gone() || G.bench || ((isHunt() || isNet()) && pl.safe > 0)) return;
  if (by === 'the infected') pl.lastBot = null;
  if (isHunt() && hunt.ease) d *= 0.6;
  if (helpLv() === 2 && !by?.match?.(/zone/)) d *= by === 'the infected' ? 0.6 : 1;
  if (pl.armor > 0) {
    const a = Math.min(pl.armor, d * 0.5);
    pl.armor -= a;
    d -= a;
  }
  if (by) pl.killer = by;
  pl.heal = 0;
  pl.hp -= d;
  pl.since = 0;
  pl.hurt = Math.min(1, pl.hurt + 0.35 + d * 0.014);
  pl.shake = Math.max(pl.shake, 0.35);
  snd.hurt();
  buzz(60);
  if (x !== undefined) {
    pl.dirs.push({ x, z, t: 1.1 });
    gun.ry += rnd(-0.03, 0.03);
    gun.rp -= 0.02;
  }
  hudK = '';
  if (pl.hp <= 0) {
    pl.hp = 0;
    over();
  }
}
