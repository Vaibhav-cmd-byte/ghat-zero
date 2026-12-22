// Waves mode.
'use strict';

function start() {
  document.body.classList.remove('net');
  $('oKillsL').textContent = 'kills';
  $('again').textContent = 'Play again';
  pl.down = 0;
  pl.fast = pl.pow = pl.soft = 1;
  $('shareB').hidden = true;
  $('oScoreL').textContent = 'score';
  $('oHeadL').textContent = 'headshots';
  $('oAccL').textContent = 'accuracy';
  document.body.classList.toggle('hunt', G.sel === 'aura');
  $('halo').style.opacity = 0;
  $('lvl').textContent = '';
  $('crown').hidden = true;
  if (G.sel === 'aura') return startHunt();
  if (G.sel !== 'waves') return startMatch(G.sel);
  G.mode = 'waves';
  zone.on = false;
  clearMatch();
  au.carry = au.banked = au.lost = 0;
  placeBanks();
  $('marks').innerHTML = '';
  pl.air = false;
  pl.armor = 0;
  pl.meds = 0;
  pl.heal = 0;
  zs = [];
  parts = [];
  shells = [];
  tracers = [];
  E.dec.n = 0;
  decN = 0;
  Object.assign(G, {
    state: 'play',
    wave: 0,
    score: 0,
    kills: 0,
    heads: 0,
    shots: 0,
    hits: 0,
    left: 0,
    toSpawn: 0,
    next: 0,
    rest: 3,
  });
  Object.assign(pl, {
    x: -1,
    y: 0,
    z: -45,
    vy: 0,
    yaw: 1.15,
    pitch: 0,
    hp: 100,
    vx: 0,
    vz: 0,
    hurt: 0,
    since: 9,
    dirs: [],
    shake: 0,
    camY: 0,
    roll: 0,
  });
  Object.assign(gun, {
    mag: MAG,
    res: 150,
    cd: 0,
    ads: 0,
    adsOn: false,
    rel: 0,
    rp: 0,
    ry: 0,
    draw: 1,
    spr: 0,
  });
  for (const c of W.crates) c.hide = true;
  for (const g of W.gas) {
    g.hide = false;
    g.b.off = false;
    g.hp = 45;
  }
  $('dirs').innerHTML = '';
  show('');
  flow(pl.x, pl.z);
  say('Hold the ghat', 'They come from both ends of the road and the galis', 3);
  hudK = '';
}
function waves(dt) {
  if (G.rest > 0) {
    G.rest -= dt;
    if (G.rest <= 0) {
      G.wave++;
      G.toSpawn = 4 + Math.round(G.wave * 2.6);
      G.next = 0;
      snd.wave();
      say(
        'Wave ' + G.wave,
        G.wave === 2
          ? 'Runners now. Aim for the head.'
          : G.wave === 4
            ? 'Something bigger is walking with them.'
            : G.toSpawn + ' infected',
        2.8,
      );
      hudK = '';
    }
    return;
  }
  G.next -= dt;
  const live = zs.filter((z) => !z.dead).length;
  if (G.toSpawn > 0 && G.next <= 0 && live < Math.min(E.q.max, 5 + G.wave * 1.6)) {
    spawnZ();
    G.toSpawn--;
    G.next = Math.max(0.35, 1.7 - G.wave * 0.12);
    hudK = '';
  }
  if (G.toSpawn <= 0 && live === 0) {
    G.rest = 8;
    const b = G.wave * 150;
    G.score += b;
    say('Wave cleared', '+' + b + '   Supplies dropped. 8 seconds.', 3.2);
    earn(20);
    const s = W.dropsAt
      .slice()
      .sort((a, b) => Math.hypot(a[0] - pl.x, a[1] - pl.z) - Math.hypot(b[0] - pl.x, b[1] - pl.z));
    drop('ammo', s[0][0], s[0][1]);
    drop('ammo', s[1][0] + 0.8, s[1][1]);
    drop('med', s[1][0], s[1][1] + 0.6);
    for (const g of W.gas)
      if (g.hide && Math.hypot(g.x - pl.x, g.z - pl.z) > 9) {
        g.hide = false;
        g.b.off = false;
        g.hp = 45;
      }
    hudK = '';
  }
}
function over() {
  if (isNet()) return netDown();
  if (isHunt()) return huntDown();
  auraEnd(false);
  if (BR()) {
    G.place = alive();
    finish(1700);
    return;
  }
  G.state = 'over';
  $('oT').textContent = 'The ghat fell';
  $('oWaveL').textContent = 'wave';
  gun.adsOn = false;
  fireHeld = false;
  const nb = G.score > G.best.score;
  if (nb) {
    G.best = { score: G.score, wave: G.wave };
    store.set('best', G.best);
  }
  if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock();
  setTimeout(() => {
    if (G.state !== 'over') return;
    $('oAura').textContent = auraLine();
    $('oWave').textContent = G.wave;
    $('oScore').textContent = G.score.toLocaleString();
    $('oKills').textContent = G.kills;
    $('oHead').textContent = G.heads;
    $('oAcc').textContent = (G.shots ? Math.round((G.hits / G.shots) * 100) : 0) + '%';
    $('oBest').textContent = nb
      ? 'New best score'
      : !G.best.score
        ? ''
        : 'Best: ' + G.best.score.toLocaleString() + ' on wave ' + G.best.wave;
    show('over');
  }, 1700);
}
function feed(t, p) {
  const f = $('feed'),
    d = document.createElement('p');
  d.textContent = t;
  const b = document.createElement('b');
  b.textContent = '+' + p;
  d.append(b);
  f.prepend(d);
  while (f.children.length > 4) f.lastChild.remove();
  setTimeout(() => d.remove(), 2400);
  const h = $('hit');
  h.className = '';
  void h.offsetWidth;
  h.className = 'k';
}
function say(a, b, t) {
  if (typeof tipT !== 'undefined' && tipT > 0) {
    tipT = 0;
    $('tip').className = '';
  }
  $('msgA').textContent = a;
  $('msgB').textContent = b;
  $('msg').className = 'on';
  msgT = t;
}
