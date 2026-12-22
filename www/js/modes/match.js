// Battle royale match flow, from drop to result.
'use strict';

function clearMatch() {
  bots = [];
  zs = [];
  parts = [];
  shells = [];
  tracers = [];
  shots = [];
  E.dec.n = 0;
  decN = 0;
  for (const c of W.pool) c.hide = true;
  for (const g of W.gas) {
    g.hide = false;
    g.b.off = false;
    g.hp = 45;
  }
  pl.dirs = [];
}
function spread(n, min, pts = []) {
  const o = [];
  for (let t = 0; o.length < n && t < 9000; t++) {
    const x = rnd(-138, 138),
      z = rnd(-282, -44),
      c = cell(x, z);
    if (W.block[c] || W.dead[c]) continue;
    const m = min * (1 - t / 9000);
    if ([...o, ...pts].every((p) => Math.hypot(p.x - x, p.z - z) > m)) o.push(cellPos(c));
  }
  return o;
}
function startMatch(mode) {
  const M = MODE[mode];
  G.mode = mode;
  G.nm = Math.floor(rnd(20));
  clearMatch();
  view.me = null;
  Object.assign(G, {
    state: 'play',
    wave: 0,
    score: 0,
    kills: 0,
    heads: 0,
    shots: 0,
    hits: 0,
    total: M.n,
    place: 0,
    won: false,
  });
  const a = spread(1, 0)[0];
  Object.assign(pl, {
    x: a.x,
    y: 88,
    z: a.z,
    vy: 0,
    yaw: Math.atan2(a.x, a.z + 150),
    pitch: -0.55,
    hp: 100,
    armor: 0,
    meds: M.meds,
    heal: 0,
    vx: 0,
    vz: 0,
    hurt: 0,
    since: 9,
    shake: 0,
    camY: 0,
    die: 0,
    crouch: 0,
    duck: false,
    run: 0,
    air: true,
    ground: false,
    out: false,
    killer: '',
    zt: 0,
  });
  Object.assign(gun, {
    mag: MAG,
    res: M.res,
    cd: 0,
    ads: 0,
    adsOn: false,
    rel: 0,
    rp: 0,
    ry: 0,
    draw: 1,
    spr: 0,
    flash: 0,
  });
  Object.assign(zone, {
    on: true,
    x: 0,
    z: -150,
    radius: 212,
    next: null,
    from: null,
    shrinkStartsIn: M.wait,
    shrinkDuration: 42,
    dps: 1.2,
  });
  pickNext();
  spread(M.n - 1, mode === 'hard' ? 42 : 55, [a]).forEach((p, i) =>
    bots.push(makeBot(i + Math.floor(G.nm / 3) * 3, p.x, p.z, M.ai)),
  );
  bots.forEach((b, i) => {
    b.id = 'bot' + i;
    b.brain.id = b.id;
  });
  // zombies guard the busy places
  const hot = [
    [-95, -165],
    [-75, -205],
    [-110, -228],
    [10, -100],
    [-60, -100],
    [70, -98],
    [84, -190],
    [84, -240],
    [44, -262],
    [-30, -70],
    [40, -52],
  ];
  for (let i = 0; i < M.z; i++) {
    const h = hot[i % hot.length],
      c = openCell(h[0] + rnd(-14, 14), h[1] + rnd(-9, 9), 12);
    if (c < 0) continue;
    const p = cellPos(c);
    if (Math.hypot(p.x - a.x, p.z - a.z) < 14) continue;
    addZ(
      p,
      i % 7 === 6 && mode !== 'easy'
        ? 'brute'
        : Math.random() < (mode === 'hard' ? 0.35 : 0.2)
          ? 'run'
          : 'walk',
      M.zs,
    );
  }
  G.zcap = M.z;
  G.zt = 20;
  scatterLoot(LOOT[mode], a);
  au.carry = au.banked = au.lost = 0;
  placeBanks();
  $('marks').innerHTML = '';
  $('dirs').innerHTML = '';
  $('feed').innerHTML = '';
  show('');
  say('Drop in', `${M.n} players. Last one standing wins.`, 4);
  hudK = '';
  E.shadowDirty = true;
}
// Easy mode never leaves you empty: a box lands close by when you are nearly out
function mercy(dt) {
  G.mt = (G.mt || 0) - dt;
  if (
    (G.mode !== 'easy' && G.mode !== 'aura') ||
    G.mt > 0 ||
    pl.air ||
    G.state !== 'play' ||
    G.bench ||
    gun.mag + gun.res >= 20
  )
    return;
  G.mt = 18;
  if (
    W.pool.some(
      (l) =>
        !l.hide && l.kind === 'ammo' && Math.hypot(l.x - pl.x, l.z - pl.z) < 18 && l.y < ground(l.x, l.z) + 1,
    )
  )
    return;
  for (let i = 0; i < 40; i++) {
    const a = rnd(6.283),
      r = rnd(5, 11),
      c = cell(pl.x + Math.cos(a) * r, pl.z + Math.sin(a) * r);
    if (c < 0 || W.block[c] || W.dead[c]) continue;
    const p = cellPos(c),
      q = findPath(pl.x, pl.z, p.x, p.z, 4000);
    if (q && q.full) {
      drop('ammo', p.x, p.z, p.y);
      snd.pick();
      line('Ammo dropped near you');
      return;
    }
  }
}
function matchTick(dt) {
  zoneTick(dt);
  if (isNet()) return netTick(dt);
  mercy(dt);
  if (isHunt()) return huntTick(dt);
  G.zt -= dt;
  if (G.zt < 0) {
    G.zt = 14;
    if (zs.filter((z) => !z.dead).length < G.zcap * Math.min(1, zone.radius / 90)) {
      const L = spread(8, 0).filter(
        (p) =>
          Math.hypot(p.x - zone.x, p.z - zone.z) < zone.radius - 4 &&
          [pl, ...bots.filter((b) => !b.dead)].every((q) => Math.hypot(q.x - p.x, q.z - p.z) > 34),
      );
      if (L[0]) addZ(L[0], Math.random() < 0.3 ? 'run' : 'walk', MODE[G.mode].zs);
    }
  }
}
function win() {
  if (G.state !== 'play' || G.bench || isHunt()) return;
  G.won = true;
  G.place = 1;
  G.score += 1000;
  auraEnd(true);
  finish(1700);
}
function finish(ms) {
  G.state = 'over';
  gun.adsOn = false;
  fireHeld = false;
  $('ads').classList.remove('on');
  const key = 'best-' + G.mode,
    o = store.get(key, { place: 99, kills: 0, wins: 0 });
  const n = {
    place: Math.min(o.place, G.place),
    kills: Math.max(o.kills, G.kills),
    wins: o.wins + (G.won ? 1 : 0),
  };
  store.set(key, n);
  if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock();
  setTimeout(() => {
    if (G.state !== 'over') return;
    $('oT').textContent = G.won ? 'Last one standing' : 'Knocked out';
    $('oWave').textContent = '#' + G.place;
    $('oWaveL').textContent = 'of ' + G.total;
    $('oScore').textContent = G.score.toLocaleString();
    $('oKills').textContent = G.kills;
    $('oHead').textContent = G.heads;
    $('oAcc').textContent = (G.shots ? Math.round((G.hits / G.shots) * 100) : 0) + '%';
    $('oAura').textContent = auraLine();
    $('oBest').textContent =
      (G.won ? '' : `Taken out by ${pl.killer || 'the infected'}. `) +
      `${MODE[G.mode].name}: ${n.wins} ${n.wins === 1 ? 'win' : 'wins'}, best place #${n.place}, most kills ${n.kills}`;
    show('over');
  }, ms);
}
