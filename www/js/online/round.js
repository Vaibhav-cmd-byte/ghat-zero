// A Friends round.
'use strict';

function startNet(ai, left) {
  const A = HUNT.arenas[num(ai, 0, HUNT.arenas.length - 1) | 0],
    M = MODE.friends;
  if (G.bench) {
    G.bench = null;
    window.SPEC = false;
    document.body.classList.remove('bench');
  }
  hunt.gd = null;
  document.body.classList.remove('guide');
  document.body.classList.add('net', 'hunt');
  G.sel = G.mode = 'friends';
  G.nm = 0;
  clearMatch();
  for (const p of net.peers.values()) {
    p.body = null;
    p.kills = p.deaths = 0;
  }
  E.canopy.hide = true;
  view.me = null;
  Object.assign(net, {
    round: { a: ai | 0, end: Date.now() + left * 1000 },
    kills: 0,
    deaths: 0,
    shots: 0,
    ep: (net.ep + 1) & 255,
    menu: false,
    over: false,
    lastBy: null,
    lootT: 0,
    bk: '',
  });
  Object.assign(G, {
    state: 'play',
    wave: 0,
    score: 0,
    kills: 0,
    heads: 0,
    shots: 0,
    hits: 0,
    total: ready().length + 1,
    place: 0,
    won: false,
    rest: 0,
    toSpawn: 0,
  });
  Object.assign(zone, {
    on: true,
    x: A[1],
    z: A[2],
    radius: A[3] * 0.8,
    next: { x: A[1], z: A[2], radius: A[3] * 0.79 },
    from: null,
    shrinkStartsIn: 1e9,
    shrinkDuration: 30,
    dps: 9,
  });
  au.carry = au.banked = au.lost = au.hold = 0;
  au.pts = [];
  hunt.lead = null;
  pl.fast = pl.pow = pl.soft = 1;
  pl.down = 9;
  for (const p of ready()) netBodyFor(p);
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
  netSpawn();
  $('halo').style.opacity = 0;
  $('crown').hidden = true;
  $('near').hidden = true;
  $('shareB').hidden = true;
  $('lvl').textContent = '';
  $('marks').innerHTML = '';
  $('dirs').innerHTML = '';
  $('feed').innerHTML = '';
  hud.z = '';
  hudK = '';
  E.shadowDirty = true;
  show('');
  lock();
  say(A[0], `${G.total} players. Most kills wins.`, 3);
  last = nowMs();
}
function netSpawn() {
  huntPut(huntSpot(26));
  pl.meds = MODE.friends.meds;
  gun.mag = MAG;
  gun.res = Math.max(gun.res, 90);
  net.ep = (net.ep + 1) & 255;
  net.sendT = 0;
  hudK = '';
}
function netTick(dt) {
  const t = leftS();
  if (net.over) return;
  if (t <= 0) return netEnd();
  if (pl.down > 0 && pl.down < 9) {
    pl.down -= dt;
    if (pl.down <= 0) netSpawn();
  } else if (pl.safe > 0) {
    pl.safe -= dt;
    if (gun.trig) pl.safe = 0;
  }
  // ammo and medkit boxes are your own: friends do not see or take them
  if ((net.lootT -= dt) <= 0) {
    net.lootT = 9;
    for (const [k, n] of [
      ['ammo', 6],
      ['med', 3],
    ])
      for (let i = W.pool.filter((l) => !l.hide && l.kind === k).length; i < n; i++) {
        const p = huntSpot(0);
        drop(k, p.x, p.z, p.y);
      }
  }
  net.rows = netRows();
  G.place = net.rows.findIndex((r) => r.me) + 1;
  G.total = net.rows.length;
}
function netPump(dt) {
  if (!net.on || !isNet() || (G.state !== 'play' && G.state !== 'over')) return;
  net.sendT -= dt;
  if (net.sendT > 0) return;
  net.sendT = Math.max(0, net.sendT + 0.05);
  const s = netState();
  for (const p of net.peers.values())
    if (p.open && p.fast.readyState === 'open' && p.fast.bufferedAmount < 4000) p.fast.send(s);
}
const netRows = () =>
  [
    { n: myName(), k: net.kills, d: net.deaths, me: 1 },
    ...ready().map((p) => ({
      n: p.name,
      k: p.kills,
      d: p.deaths,
      p: Math.round(p.ping),
      away: p.body && p.body.away,
    })),
  ].sort((a, b) => b.k - a.k || a.d - b.d);
function netHud() {
  const t = Math.ceil(leftS()),
    R = net.rows || [];
  $('wvL').textContent = '';
  $('wvR').textContent = '';
  $('wv').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const x = pl.out
    ? 'Outside the circle!'
    : R.length < 2
      ? 'Waiting for friends'
      : `${nth(G.place || 1)} of ${G.total}`;
  if (hud.z !== x) {
    hud.z = x;
    $('lf').textContent = x;
    $('lf').className = pl.out ? 'low' : '';
  }
  $('sc').textContent = net.kills;
  const k = JSON.stringify(R.slice(0, 6).map((r) => [r.n, r.k, r.me ? 0 : Math.round(r.p / 5), r.away]));
  if (net.bk !== k) {
    net.bk = k;
    const B = $('board');
    B.innerHTML = '';
    for (const r of R.slice(0, 6)) {
      const p = document.createElement('p'),
        n = document.createElement('span'),
        b = document.createElement('b'),
        s = document.createElement('small');
      if (r.me) p.className = 'me';
      n.textContent = r.n;
      s.textContent = r.me ? 'you' : r.away ? 'away' : r.p + ' ms';
      if (!r.me && !r.away) s.className = r.p < 90 ? 'g' : r.p < 180 ? 'y' : 'r';
      b.textContent = r.k;
      p.append(n, s, b);
      B.append(p);
    }
  }
}
function netEnd() {
  net.over = true;
  netAll({ k: 'sum', kl: net.kills, d: net.deaths });
  G.state = 'over';
  pl.down = 0;
  net.menu = false;
  gun.adsOn = false;
  fireHeld = false;
  $('ads').classList.remove('on');
  say('Time', '', 1.4);
  if (document.pointerLockElement) document.exitPointerLock();
  setTimeout(() => {
    if (G.state !== 'over' || !isNet()) return;
    const R = netRows(),
      w = R[0],
      tie = R[1] && R[1].k === w.k && R[1].d === w.d;
    G.won = !!w.me && !tie;
    G.won ? snd.win() : snd.wave();
    $('oT').textContent = tie ? 'Draw' : w.me ? 'You won' : w.n + ' won';
    $('oWave').textContent = net.kills;
    $('oWaveL').textContent = 'kills';
    $('oScore').textContent = net.deaths;
    $('oScoreL').textContent = 'times down';
    $('oKills').textContent = '#' + (R.findIndex((r) => r.me) + 1);
    $('oKillsL').textContent = 'place';
    $('oHead').textContent = G.heads;
    $('oHeadL').textContent = 'headshot kills';
    $('oAcc').textContent = (G.shots ? Math.round((G.hits / G.shots) * 100) : 0) + '%';
    $('oAccL').textContent = 'accuracy';
    $('oAura').textContent = 'Kills: ' + R.map((r) => `${r.n} ${r.k}`).join(', ');
    $('oBest').textContent = '';
    $('again').textContent = 'Back to room';
    net.round = null;
    show('over');
  }, 1300);
}
