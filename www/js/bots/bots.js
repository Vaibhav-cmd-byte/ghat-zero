// Bot bodies: what each brain may see, movement, shooting and dying.
'use strict';

let bots = [],
  pathTok = 0,
  shots = [],
  kid = 0;
const you = {
  id: 'you',
  name: 'You',
  pos: { x: 0, y: 0, z: 0 },
  vel: { x: 0, z: 0 },
  yaw: 0,
  stance: 'stand',
  hp: 100,
  maxHp: 100,
  firing: false,
  camo: 0,
};
const zone = {
  on: false,
  x: 0,
  z: -150,
  radius: 215,
  next: null,
  shrinkStartsIn: 60,
  shrinkDuration: 40,
  dps: 1,
};
const BR = () => G.mode && G.mode !== 'waves';
const grassAt = (p) => {
  let m = 0;
  for (const g of W.grass) {
    const d = Math.hypot(g.x - p.x, g.z - p.z);
    if (d < g.r && g.v > m) m = g.v;
  }
  return m;
};
const alive = () => bots.reduce((n, b) => n + (b.dead ? 0 : 1), 0) + (G.state === 'play' ? 1 : 0);

// ---- what a bot's brain is allowed to ask about the world
const yOf = (p) => Math.max(p.y || 0, ground(p.x, p.z));
const view = {
  me: null,
  time: 0,
  zone,
  get aliveCount() {
    return isHunt() ? 99 : alive();
  },
  get actors() {
    const m = this.me;
    if (pl.air && G.state === 'play' && !window.SPEC)
      return zs.filter(
        (z) => !z.dead && Math.hypot(z.x - m.x, z.z - m.z) < 24,
      ); /* no fights until you have landed */
    const gang = ganging(m),
      L = bots.filter((b) => !b.dead && (!gang || b === hunt.lead || Math.hypot(b.x - m.x, b.z - m.z) < 6));
    if (G.state === 'play' && !gone()) L.push(you);
    for (const z of zs) if (!z.dead && Math.hypot(z.x - m.x, z.z - m.z) < 24) L.push(z);
    return L;
  },
  canSee: (a, ha, b, hb) =>
    clearLine(a.x, (a === view.me?.pos ? a.y : yOf(a)) + ha, a.z, b.x, yOf(b) + hb, b.z),
  coverNear(p, r) {
    const o = [],
      R = Math.ceil(r / 16),
      i = p.x >> 4,
      j = p.z >> 4;
    for (let a = -R; a <= R; a++)
      for (let b = -R; b <= R; b++) {
        const l = W.cg.get(i + a + ',' + (j + b));
        if (l) for (const c of l) if (Math.hypot(c.x - p.x, c.z - p.z) < r + c.radius) o.push(c);
      }
    return o;
  },
  concealmentAt: grassAt,
  lootNear: (p, r) =>
    W.pool
      .filter(
        (l) =>
          !l.hide && l.kind !== 'armor' && l.y < ground(l.x, l.z) + 1 && Math.hypot(l.x - p.x, l.z - p.z) < r,
      )
      .map((l) => ({ id: l.id, pos: { x: l.x, y: l.y, z: l.z }, kind: l.kind })),
};
function noise(id, p, kind, r) {
  for (const b of bots)
    if (!b.dead && b.id !== id && Math.hypot(b.x - p.x, b.z - p.z) < r)
      b.brain.hear({ id, pos: { x: p.x, y: p.y, z: p.z }, kind });
  if (kind === 'shot')
    for (const z of zs)
      if (!z.dead && !z.tg && Math.hypot(z.x - p.x, z.z - p.z) < 85)
        z.noise = { x: p.x + rnd(-4, 4), z: p.z + rnd(-4, 4) };
}

const OUT = [
  [
    'kurta',
    [
      [0.42, 0.39, 0.33],
      [0.3, 0.17, 0.07],
      [0.08, 0.13, 0.2],
      [0.2, 0.07, 0.06],
      [0.33, 0.27, 0.16],
    ],
    [
      [0.45, 0.42, 0.36],
      [0.12, 0.11, 0.1],
    ],
    [
      [0.24, 0.06, 0.04],
      [0.32, 0.15, 0.04],
      [0.06, 0.12, 0.1],
    ],
  ],
  [
    'vest',
    [
      [0.13, 0.15, 0.1],
      [0.2, 0.18, 0.14],
      [0.09, 0.12, 0.17],
    ],
    [
      [0.15, 0.14, 0.1],
      [0.07, 0.08, 0.1],
    ],
    [
      [0.05, 0.055, 0.045],
      [0.09, 0.075, 0.05],
    ],
  ],
  [
    'coat',
    [
      [0.24, 0.14, 0.075],
      [0.1, 0.085, 0.07],
      [0.3, 0.22, 0.13],
    ],
    [
      [0.07, 0.1, 0.17],
      [0.13, 0.1, 0.07],
    ],
    [
      [0.12, 0.065, 0.03],
      [0.2, 0.13, 0.07],
    ],
  ],
];
function makeBot(i, x, z, ai) {
  const o = OUT[i % 3],
    y = ground(x, z);
  const b = {
    id: 'bot' + i,
    name: NAMES[(i * 7 + G.nm) % NAMES.length],
    x,
    y,
    z,
    yaw: rnd(-3, 3),
    vx: 0,
    vz: 0,
    k: 'human',
    s: 1,
    mesh: meshes[o[0]],
    ph: rnd(6),
    t: rnd(9),
    st: 0,
    hx: 0,
    hz: 0,
    atk: 0,
    arm: 0.5,
    lean: 0,
    sp: 6,
    dead: 0,
    fall: 1,
    bones: new Float32Array(204),
    J: null,
    pal: new Float32Array([
      ...pick([
        [0.3, 0.19, 0.125],
        [0.38, 0.255, 0.18],
        [0.21, 0.13, 0.085],
        [0.44, 0.31, 0.235],
      ]),
      ...pick(o[1]),
      ...pick(o[2]),
      ...pick(o[3]),
    ]),
    seed: new Float32Array([rnd(), rnd(), 0.75, 0.1]),
    pos: { x, y, z },
    vel: { x: 0, z: 0 },
    stance: 'stand',
    hp: MODE[G.mode].hp,
    maxHp: MODE[G.mode].hp,
    ammo: 30,
    mag: 30,
    reserve: 60,
    meds: 1,
    busy: false,
    firing: false,
    camo: 0,
    dug: 0,
    job: null,
    jobT: 0,
    cd: 0,
    acc: 0,
    sv: 0,
    rd: 0,
    aimP: 0,
    kills: 0,
    path: null,
    goal: null,
    repath: 0,
    stuck: 0,
    sx: x,
    sz: z,
  };
  b.brain = new AI.EnemyBrain({ id: b.id, difficulty: SKILL[ai] });
  b.brain.team = undefined;
  return b;
}

function botMove(b, cmd, dt) {
  let want = null;
  const m = cmd.moveTo;
  if (m) {
    const dx = m.x - b.x,
      dz = m.z - b.z,
      d = Math.hypot(dx, dz);
    if (d > 0.05) {
      b.repath -= dt;
      const g = b.goal;
      if (!g || Math.hypot(g.x - m.x, g.z - m.z) > (d > 25 ? 4 : 1.2) || (b.repath < 0 && !b.path?.length)) {
        const a = cell(b.x, b.z),
          c = openCell(m.x, m.z);
        if (d < 14 && a >= 0 && !W.block[a] && c >= 0 && walkable(a, c)) {
          b.path = [d < 2.5 && c === cell(m.x, m.z) ? { x: m.x, z: m.z } : cellPos(c)];
          b.goal = { x: m.x, z: m.z };
          b.repath = 0.5;
        } else if (pathTok > 0) {
          pathTok--;
          b.path = findPath(b.x, b.z, m.x, m.z) || [];
          b.goal = { x: m.x, z: m.z };
          b.repath = 1.5 + rnd(0.8);
          if (b.path.goal && Math.hypot(b.path.goal.x - m.x, b.path.goal.z - m.z) > 0.9 && b.brain.spot === m)
            b.brain.spot = {
              ...(b.path.full ? b.path.goal : b.path.length ? b.path[b.path.length - 1] : b.pos),
            };
        }
      }
      while (
        b.path &&
        b.path.length &&
        Math.hypot(b.path[0].x - b.x, b.path[0].z - b.z) < (b.path.length > 1 ? 0.45 : 0.12)
      )
        b.path.shift();
      if (b.path && b.path.length) {
        const q = b.path[0],
          l = Math.hypot(q.x - b.x, q.z - b.z) || 1;
        want = [(q.x - b.x) / l, (q.z - b.z) / l, l];
      }
    }
  } else {
    b.goal = null;
    b.path = null;
  }
  const v = AI.BODY[b.stance][cmd.pace] * (b.busy ? 0.6 : 1) * (isHunt() ? b.fast || 1 : 1);
  let tx = 0,
    tz = 0;
  if (want) {
    const s = Math.min(v, want[2] / Math.max(dt, 0.03));
    tx = want[0] * s;
    tz = want[1] * s;
  }
  b.vx = damp(b.vx, tx, 14, dt);
  b.vz = damp(b.vz, tz, 14, dt);
  const ox = b.x,
    oz = b.z,
    nx = b.x + b.vx * dt,
    nz = b.z + b.vz * dt;
  if (ground(nx, b.z) - b.y < 1.15) b.x = nx;
  if (ground(b.x, nz) - b.y < 1.15) b.z = nz;
  pushOut(b, 0.27, b.y, 1.6, 0.52);
  b.x = clamp(b.x, -LIM.x, LIM.x);
  b.z = clamp(b.z, LIM.z0, LIM.z1);
  const g = floorAt(b.x, b.z, b.y, 0.55, 0.1);
  b.y = g > b.y ? damp(b.y, g, 14, dt) : Math.max(g, b.y - dt * 7);
  b.vel.x = (b.x - ox) / dt;
  b.vel.z = (b.z - oz) / dt;
  b.pos.x = b.x;
  b.pos.y = b.y;
  b.pos.z = b.z;
  b.ph += Math.hypot(b.x - ox, b.z - oz) * (b.stance === 'stand' ? 2.3 : 3.2);
  if (want) {
    b.stuck += dt;
    if (b.stuck > 1.4) {
      if (Math.hypot(b.x - b.sx, b.z - b.sz) < 0.35) {
        b.snag = (b.snag || 0) + 1;
        b.goal = null;
        b.path = null;
        b.brain.spot = null;
        b.brain.peek = null;
        b.brain.flankSide *= -1;
        const c = openCell(b.x + rnd(-2, 2), b.z + rnd(-2, 2), 4);
        if (c >= 0) {
          const p = cellPos(c);
          b.path = [p];
          b.goal = m ? { x: m.x, z: m.z } : null;
          b.repath = 0.8;
        }
      }
      b.stuck = 0;
      b.sx = b.x;
      b.sz = b.z;
    }
  } else {
    b.stuck = 0;
    b.sx = b.x;
    b.sz = b.z;
  }
}

function botFire(b, cmd) {
  b.ammo--;
  b.cd = 0.1;
  const e = [b.x, b.y + AI.BODY[b.stance].eye, b.z],
    cp = Math.cos(cmd.pitch),
    d = [Math.sin(cmd.yaw) * cp, Math.sin(cmd.pitch), Math.cos(cmd.yaw) * cp];
  noise(b.id, b, 'shot', 150);
  b.flash = 1;
  const cap = (o, h, w) =>
    raySphereCaps(e, d, [o.x, o.y + w, o.z], [o.x, o.y + Math.max(h * 2 - w, w + 0.01), o.z], w);
  let best = 140,
    hit = null;
  for (const o of bots)
    if (o !== b && !o.dead) {
      const B = AI.BODY[o.stance],
        t = cap(o, B.h, B.w);
      if (t && t < best) {
        best = t;
        hit = o;
      }
    }
  for (const o of zs)
    if (!o.dead) {
      const t = cap(o, 0.9 * o.s, 0.27 * o.s);
      if (t && t < best) {
        best = t;
        hit = o;
      }
    }
  if (G.state === 'play' && !gone()) {
    const t = cap(pl, pl.crouch > 0.5 ? 0.58 : 0.88, 0.27);
    if (t && t < best) {
      best = t;
      hit = you;
    }
  }
  const w = rayW(e, d, best);
  if (w) {
    hit = null;
    best = w.t;
  }
  const p = [e[0] + d[0] * best, e[1] + d[1] * best, e[2] + d[2] * best],
    dp = Math.hypot(b.x - pl.x, b.z - pl.z);
  if (dp < 170) {
    snd.far(b.x, b.z, dp);
    shots.push({ x: b.x, z: b.z, t: 1.3 });
    if (shots.length > 24) shots.shift();
  }
  if (dp < 95) {
    const m = b.muz || e;
    part({
      x: m[0],
      y: m[1],
      z: m[2],
      l: 0.05,
      s0: 0.22,
      s1: 0.3,
      r: 11,
      gc: 6,
      b: 2.4,
      a: 0.9,
      k: 2,
      dr: 0,
    });
    if (best > 5 && Math.random() < 0.6)
      tracers.push({
        f: m,
        d: norm([p[0] - m[0], p[1] - m[1], p[2] - m[2]]),
        L: Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2]),
        t: 0,
      });
  }
  if (w) {
    const near = Math.hypot(p[0] - pl.x, p[2] - pl.z);
    if (near < 45) {
      impact(w.p, w.n, w.mat);
      if (near < 4) snd.whiz(p[0], p[2]);
    }
    if (w.b && w.b.gas) {
      w.b.gas.hp -= 20;
      if (w.b.gas.hp <= 0) explode(w.b.gas, b);
    }
    return;
  }
  if (!hit) return;
  const dist = Math.hypot(hit === you ? pl.x - b.x : hit.x - b.x, hit === you ? pl.z - b.z : hit.z - b.z);
  if (hit === you) {
    const H = helpLv(),
      n = E.time - (b.first || -99);
    if (n > 6) b.first = E.time;
    if (E.time - b.first < [0.3, 0.6, 0.9][H] && Math.random() < 0.8) {
      if (dist > 4) snd.whiz(pl.x + rnd(-2, 2), pl.z + rnd(-2, 2));
      return;
    }
    pl.lastBot = b;
    hurtP(
      MODE[G.mode].dmg * (dist < 8 ? 1.15 : 1) * (isHunt() ? (b.pow || 1) * pl.soft : 1),
      b.x,
      b.z,
      b.name,
    );
    b.brain.dealt({ id: 'you', amount: MODE[G.mode].dmg });
    return;
  }
  if (Math.hypot(p[0] - pl.x, p[2] - pl.z) < 60) blood(p, d, 5);
  if (hit.brain) {
    hurtBot(hit, 24 * (isHunt() ? b.pow || 1 : 1), d, b);
    b.brain.dealt({ id: hit.id, amount: 24 });
  } else {
    hurtZ(hit, 34, d, false, 'bot');
    b.brain.dealt({ id: hit.id, amount: 34 });
    if (hit.dead) {
      died(hit.id);
      if (isHunt()) b.carry += gain(6);
    }
  }
}
const died = (id) => {
  for (const b of bots) b.brain.died(id);
};
function hurtBot(b, dmg, d, by, head) {
  if (b.net) return by === you ? netHit(b, dmg, d, head) : undefined;
  if (b.dead) return;
  b.hp -= dmg;
  const lx = d[0] * Math.cos(b.yaw) - d[2] * Math.sin(b.yaw),
    lz = d[0] * Math.sin(b.yaw) + d[2] * Math.cos(b.yaw);
  b.hx = -lx;
  b.hz = lz;
  b.st = Math.min(1, b.st + 0.5);
  if (by && by.pos) b.brain.hurt({ fromId: by.id, fromPos: by.pos, amount: dmg });
  if (b.hp <= 0) killBot(b, by, d, head);
}
function killBot(b, by, d, head) {
  const left = alive();
  b.dead = 0.001;
  b.hp = 0;
  b.gunM = null;
  b.firing = false;
  b.fall = Math.random() < 0.5 ? 1 : -1;
  b.push = 1.4;
  b.pd = d || [0, 0, 0];
  b.k = 'walk';
  died(b.id);
  if (Math.hypot(b.x - pl.x, b.z - pl.z) < 70) snd.thud(b.x, b.z);
  const K = loot().kill;
  if (Math.random() < K.ammo || (by === you && gun.mag + gun.res < 20))
    drop('ammo', b.x + rnd(-0.5, 0.5), b.z + rnd(-0.5, 0.5), b.y);
  if (Math.random() < K.med) drop('med', b.x + 0.9, b.z + 0.3, b.y);
  if (Math.random() < K.armor) drop('armor', b.x - 0.8, b.z - 0.4, b.y);
  if (isHunt()) {
    if (by === you) {
      G.kills++;
      if (head) G.heads++;
    }
    huntKill(b, by);
    return;
  }
  if (by === you) {
    G.kills++;
    earn(30 + (head ? 15 : 0));
    if (head) G.heads++;
    const pts = 300 + (head ? 100 : 0);
    G.score += pts;
    snd.kill();
    feed((head ? 'Headshot: ' : 'You took out ') + b.name, pts);
    killCard(b.name, [['Kill', 300], head && ['Headshot', 100]]);
  } else
    line(
      by && by.name
        ? `${by.name} took out ${b.name}`
        : by === 'zone'
          ? `${b.name} was caught outside the zone`
          : `${b.name} was overrun`,
    );
  if (by && by.kills !== undefined && by !== you) by.kills++;
  hudK = '';
  if (G.state === 'play') {
    const n = left - 1;
    if (n === 1) win();
    else if (n === 3 || n === 5) say(n + ' left', '', 1.8);
  }
}
function line(t) {
  const f = $('feed'),
    d = document.createElement('p');
  d.className = 'q';
  d.textContent = t;
  f.prepend(d);
  while (f.children.length > 4) f.lastChild.remove();
  setTimeout(() => d.remove(), 3000);
}

function botsTick(dt) {
  pathTok = 2;
  if (isNet()) netBodies(dt);
  view.time = E.time;
  you.pos.x = pl.x;
  you.pos.y = pl.y;
  you.pos.z = pl.z;
  you.vel.x = pl.vx;
  you.vel.z = pl.vz;
  you.yaw = Math.atan2(Math.sin(pl.yaw + Math.PI), Math.cos(pl.yaw + Math.PI));
  you.stance = pl.crouch > 0.5 ? 'crouch' : 'stand';
  you.hp = pl.hp;
  you.firing = gun.flash > 0.05;
  you.camo = isHunt()
    ? -1.6 * glow(au.carry) + (1 - glow(au.carry)) * AI.camoLevel(you.stance, grassAt(pl)) * 0.6
    : AI.camoLevel(you.stance, grassAt(pl)); /* a bright aura is easy to spot, from far away */
  for (const z of zs) {
    if (!z.pos) {
      z.id = 'z' + kid++;
      z.pos = { x: 0, y: 0, z: 0 };
      z.vel = { x: 0, z: 0 };
      z.stance = 'stand';
      z.camo = 0;
      z.firing = false;
    }
    z.pos.x = z.x;
    z.pos.y = z.y;
    z.pos.z = z.z;
    z.vel.x = z.vx;
    z.vel.z = z.vz;
  }
  const order = bots.slice();
  for (const b of order) {
    if (b.dead) {
      b.dead += dt;
      b.t += dt;
      if (b.push > 0) {
        b.x += b.pd[0] * b.push * dt;
        b.z += b.pd[2] * b.push * dt;
        b.push -= dt * 7;
        pushOut(b, 0.3, b.y, 1, 0.3);
      }
      if (b.dead < 1.2 || Math.hypot(b.x - pl.x, b.z - pl.z) < 60) poseZ(b);
      if (b.dead > 40) b.sink = (b.dead - 40) * 0.1;
      continue;
    }
    if (b.net) continue;
    if (b.dummy) {
      b.t += dt;
      b.st = Math.max(0, b.st - dt * 4);
      b.yaw = Math.atan2(pl.x - b.x, pl.z - b.z);
      b.rd = 0;
      poseH(b);
      continue;
    }
    const dp = Math.hypot(b.x - pl.x, b.z - pl.z);
    b.acc += dt;
    b.t += dt;
    b.cd -= dt;
    b.st = Math.max(0, b.st - dt * 4);
    b.flash = 0;
    const step = dp < 60 ? 0 : dp < 120 ? 0.033 : 0.06;
    if (b.acc >= step) {
      const h = Math.min(b.acc, 0.12);
      b.acc = 0;
      view.me = b;
      const cmd = b.brain.update(h, b, view);
      b.cmd = cmd;
      b.stance = cmd.stance;
      let tn = cmd.yaw - b.yaw;
      tn = Math.atan2(Math.sin(tn), Math.cos(tn));
      const on = Math.abs(tn) < 8 * h + 0.03;
      b.yaw = on ? cmd.yaw : b.yaw + Math.sign(tn) * 8 * h;
      b.yaw = Math.atan2(Math.sin(b.yaw), Math.cos(b.yaw));
      b.aimP = damp(b.aimP, cmd.pitch, 14, h);
      botMove(b, cmd, h);
      const sp = Math.hypot(b.vel.x, b.vel.z);
      b.dug = sp < 0.15 && b.stance === 'prone' && cmd.camouflage ? Math.min(1, b.dug + h / 4) : 0;
      b.camo = isHunt() ? -1.6 * glow(b.carry) : AI.camoLevel(b.stance, grassAt(b), b.dug);
      const w =
        cmd.action === 'reload' && b.reserve > 0 && b.ammo < b.mag
          ? 'reload'
          : cmd.action === 'heal' && b.meds > 0
            ? 'heal'
            : null;
      if (b.job !== w && !(b.job === 'reload' && !cmd.fire)) {
        b.job = w;
        b.jobT = 0;
        if (w === 'reload' && dp < 18) snd.click(1500, 0.12);
      }
      b.busy = !!b.job;
      if (b.job && (b.jobT += h) >= (b.job === 'reload' ? 2.2 : 4)) {
        if (b.job === 'reload') {
          const n = Math.min(b.mag - b.ammo, b.reserve);
          b.ammo += n;
          b.reserve -= n;
        } else {
          b.meds--;
          b.hp = Math.min(b.maxHp, b.hp + 60);
        }
        b.job = null;
        b.busy = false;
      }
      if (cmd.action === 'loot') {
        const l = W.pool.find(
          (l) => l.id === cmd.lootId && !l.hide && Math.hypot(l.x - b.x, l.z - b.z) < 2.2,
        );
        if (l) {
          l.hide = true;
          if (l.kind === 'ammo') b.reserve += loot().per;
          else b.meds++;
        }
      }
      b.stepT = (b.stepT || 0) + h;
      if (sp > 1 && b.stepT > 0.45) {
        b.stepT = 0;
        const r = b.stance === 'stand' ? (sp > 4 ? 40 : 18) : 6;
        noise(b.id, b, 'step', r);
        if (dp < r * 0.8) snd.bstep(b.x, b.z, sp > 4);
      }
      b.firing = cmd.fire && !b.busy && b.ammo > 0 && on;
      if (b.firing && b.cd <= 0) botFire(b, cmd);
      b.rd = damp(b.rd, cmd.moveTo && cmd.pace === 'run' ? 1 : 0, 8, h);
      b.sv = damp(b.sv, b.stance === 'prone' ? 2 : b.stance === 'crouch' ? 1 : 0, 7, h);
    }
    if (b.dead) continue;
    if (zone.on && Math.hypot(b.x - zone.x, b.z - zone.z) > zone.radius) {
      b.hp -= zone.dps * dt;
      if (b.hp <= 0) {
        killBot(b, 'zone');
        continue;
      }
    }
    if (dp < 130) poseH(b);
  }
  for (const s of shots) s.t -= dt;
  shots = shots.filter((s) => s.t > 0);
}

// ---- the rifle pose: legs from the walk cycle, arms solved to the grip and handguard
const mv3 = (r, a) => [
  r[0] * a[0] + r[1] * a[1] + r[2] * a[2],
  r[3] * a[0] + r[4] * a[1] + r[5] * a[2],
  r[6] * a[0] + r[7] * a[1] + r[8] * a[2],
];
function arc(a, b) {
  const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    k = 1 / (1 + Math.max(d, -0.999));
  return [
    c[0] * c[0] * k + d,
    c[0] * c[1] * k - c[2],
    c[0] * c[2] * k + c[1],
    c[1] * c[0] * k + c[2],
    c[1] * c[1] * k + d,
    c[1] * c[2] * k - c[0],
    c[2] * c[0] * k - c[1],
    c[2] * c[1] * k + c[0],
    c[2] * c[2] * k + d,
  ];
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  len = (a) => Math.hypot(a[0], a[1], a[2]);
const AL = [5, 8].map((i) => ({
  u: norm(sub(J[i + 1], J[i])),
  f: norm(sub(J[i + 2], J[i + 1])),
  a: len(sub(J[i + 1], J[i])),
  b: len(sub(J[i + 2], J[i + 1])),
}));
function poseH(b) {
  const pr = clamp(b.sv - 1, 0, 1),
    cr = clamp(b.sv, 0, 1) * (1 - pr),
    sp = Math.hypot(b.vel.x, b.vel.z),
    mv = clamp(sp / 2.2, 0, 1),
    run = clamp((sp - 3) / 3, 0, 1),
    ph = b.ph,
    s = Math.sin(ph),
    A = mix(0.42, 0.82, run) * mv * (1 - cr * 0.4),
    th = 0.99 * cr,
    p = [];
  for (let i = 0; i < 17; i++) p.push([0, 0, 0]);
  // walking sideways or back while aiming: swing the legs along the real direction
  const f = [Math.sin(b.yaw), Math.cos(b.yaw)],
    dir = sp > 0.3 ? (b.vel.x * f[0] + b.vel.z * f[1]) / sp : 1;
  p[0] = [0.03 + run * 0.1, s * 0.07 * mv, 0];
  p[1] = [0.1 + cr * 0.14 + run * 0.12 - pr * 0.28, -0.18 * (1 - pr), 0];
  p[2] = [0.06 + cr * 0.08 - pr * 0.32, -0.2 * (1 - pr) - s * 0.05 * mv, 0];
  p[3] = [-0.05 - pr * 0.35, 0.16 * (1 - pr), 0];
  p[4] = [-0.16 - cr * 0.2 - pr * 0.45 - b.aimP * 0.6, 0.2 * (1 - pr), -0.06];
  if (b.st > 0) {
    p[1][0] -= b.hz * 0.4 * b.st;
    p[2][2] += b.hx * 0.3 * b.st;
    p[4][0] -= b.hz * 0.4 * b.st;
  }
  for (const [o, q, sg] of [
    [11, 0, 1],
    [14, Math.PI, -1],
  ]) {
    const sn = Math.sin(ph + q) * dir,
      k = Math.max(0, Math.cos(ph + q) * dir);
    p[o] = [-sn * A - th - run * 0.12 * mv + cr * (sg > 0 ? -0.25 : 0.25), 0, sg * (0.05 + pr * 0.16)];
    p[o + 1] = [2 * th + mix(0.65, 1.25, run) * k * mv + 0.05 + run * 0.1, 0, 0];
    p[o + 2] = [-th - 0.05 + pr * 1.0, 0, 0];
  }
  const Y = eul3(0, b.yaw, 0),
    root = m3(Y, eul3(pr * 1.42, 0, 0)),
    py = mix(0.085 + 0.865 * Math.cos(th), 0.16, pr) + Math.abs(Math.cos(ph)) * 0.04 * mv * (1 - pr) - 0.02,
    lz = -pr * 0.62,
    R = [],
    T = [],
    o = b.bones;
  const put = (i, r, t) => {
    R[i] = r;
    T[i] = t;
    const q = J[i];
    for (let k = 0; k < 3; k++) {
      const n = i * 12 + k * 4;
      o[n] = r[k * 3];
      o[n + 1] = r[k * 3 + 1];
      o[n + 2] = r[k * 3 + 2];
      o[n + 3] = t[k] - (r[k * 3] * q[0] + r[k * 3 + 1] * q[1] + r[k * 3 + 2] * q[2]);
    }
  };
  const kid = (i) => {
    const a = PAR[i],
      d = mv3(R[a], sub(J[i], J[a]));
    return [T[a][0] + d[0], T[a][1] + d[1], T[a][2] + d[2]];
  };
  put(0, m3(root, eul3(...p[0])), [b.x + Y[2] * lz, b.y + py, b.z + Y[8] * lz]);
  for (const i of [1, 2, 3, 4, 11, 12, 13, 14, 15, 16]) put(i, m3(R[PAR[i]], eul3(...p[i])), kid(i));
  const lo = b.rd * (1 - pr),
    job = b.job === 'reload' ? 1 : 0,
    off = mv3(R[2], [-0.125, 0.1, 0.125]),
    P0 = [T[2][0] + off[0], T[2][1] + off[1] - lo * 0.1, T[2][2] + off[2]],
    rc = b.cd > 0.05 ? 0.02 : 0;
  const GMt = M4.chain(
    M4.tr(P0[0] - f[0] * rc, P0[1], P0[2] - f[1] * rc),
    M4.ry(b.yaw + lo * 0.75 + job * 0.3),
    M4.rx(-b.aimP * (1 - lo) + lo * 0.45 - job * 0.25),
    M4.rz(job * 0.3),
    M4.sc(RAW, RAW, RAW),
    M4.tr(-0.33, -8.8, 8.2),
  );
  b.gunM = M4.mul(GMt, SKEW);
  b.muz = M4.pt(b.gunM, MUZ);
  const heal = b.job === 'heal' ? 1 : 0;
  [
    [5, job ? [1.2, -1 + Math.sin(b.t * 9) * 2, 12] : [0.9, 7, 15.5], 1],
    [8, [-0.9, 3.2, 1.6], -1],
  ].forEach(([i, g, sg], q) => {
    const S0 = kid(i),
      L = AL[q],
      t = M4.pt(b.gunM, g);
    if (heal && q === 0) t[1] -= 0.12;
    let v = sub(t, S0),
      d = len(v);
    const mx = (L.a + L.b) * 0.995;
    if (d > mx) {
      v = v.map((x) => (x * mx) / d);
      d = mx;
    }
    const u = v.map((x) => x / d),
      x = (L.a * L.a - L.b * L.b + d * d) / (2 * d),
      h = Math.sqrt(Math.max(0, L.a * L.a - x * x));
    let pole = [Y[0] * sg * 0.55, -1, Y[6] * sg * 0.55];
    const k = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2];
    pole = norm([pole[0] - u[0] * k, pole[1] - u[1] * k, pole[2] - u[2] * k]);
    const El = [0, 1, 2].map((n) => S0[n] + u[n] * x + pole[n] * h),
      W1 = [0, 1, 2].map((n) => S0[n] + v[n]);
    put(i, m3(arc(mv3(Y, L.u), norm(sub(El, S0))), Y), S0);
    const r2 = m3(arc(mv3(Y, L.f), norm(sub(W1, El))), Y);
    put(i + 1, r2, El);
    put(i + 2, r2, W1);
  });
  b.J = T;
  const h = R[4];
  b.head = [
    T[4][0] + h[1] * 0.12 + h[2] * 0.01,
    T[4][1] + h[4] * 0.12 + h[5] * 0.01,
    T[4][2] + h[7] * 0.12 + h[8] * 0.01,
  ];
}
