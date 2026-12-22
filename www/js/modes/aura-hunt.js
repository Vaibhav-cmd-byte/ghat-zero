// Aura Hunt.
'use strict';

// 3 minutes, 8 players, everyone respawns. Kill to take Aura, carry it to get stronger and brighter, bank it to score.
MODE.aura = { name: 'Aura Hunt', n: 8, ai: 'aura', z: 9, dmg: 6, zg: 1, zs: 0.9, hp: 95, res: 90, meds: 1 };
HELP.aura = 2;
SKILL.auraEasy = { react: 0.85, aimErr: 0.034, sight: 0.7, noise: 0.25, memory: 5 };
SKILL.aura = { react: 0.5, aimErr: 0.02, sight: 0.95, noise: 0.14, memory: 8 };
LOOT.aura = { per: 45, kill: { ammo: 0.8, med: 0.35, armor: 0 }, zom: 0.25, low: 1 };
const HUNT = {
  time: 180,
  lit: 40,
  max: 160,
  arenas: [
    ['The bazaar', 4, -92, 60],
    ['Main street', 84, -196, 56],
    ['The basti', -88, -182, 60],
  ],
};
const hunt = { t: 0, lead: null, rows: [], bankT: 0, lootT: 0, deaths: 0, best: 0, dbl: false, took: 0 };
const isHunt = () => G.mode === 'aura';
const glow = (c) => clamp(c / HUNT.max, 0, 1);
const level = (c) => (c >= HUNT.max ? 'Legend' : c >= 90 ? 'Blazing' : c >= HUNT.lit ? 'Lit' : '');
const leadCarry = () => (hunt.lead ? (hunt.lead === you ? au.carry : hunt.lead.carry) : 0);
// past 90 Aura the others stop fighting each other and gang up on the brightest
const ganging = (b) => isHunt() && hunt.lead && hunt.lead !== b && leadCarry() >= 90 && b.carry < leadCarry();
const gone = () => pl.air || pl.down > 0;
const SHARE_URL = 'https://vaibhav-cmd-byte.github.io/ghat-zero/';

// The stock brain decides how to fight. This only gives it somewhere to be: a bank, or the brightest player.
let HuntBrain = null;
function makeBrain(b) {
  if (!HuntBrain)
    HuntBrain = class extends AI.EnemyBrain {
      think(me, world) {
        super.think(me, world);
        if (['ambush', 'hunt', 'zone'].includes(this.state) || (this.state === 'loot' && me.reserve > 30)) {
          this.goal = huntGoal(me);
          if (this.goal) {
            this.state = 'seek';
            this.peek = null;
          }
        }
      }
      do_seek(cmd, me, world) {
        const g = this.goal;
        if (!g) return this.do_ambush(cmd, me, world);
        if (g.bank && Math.hypot(g.x - me.pos.x, g.z - me.pos.z) < 1.1) {
          cmd.stance = 'crouch';
          this.watch(cmd, me);
          return;
        }
        this.go(cmd, me, g, 'run', 'stand');
      }
    };
  return new HuntBrain({ id: b.id, difficulty: hunt.ease ? SKILL.auraEasy : SKILL.aura });
}
function huntGoal(b) {
  const D = (p) => Math.hypot(p.x - b.x, p.z - b.z);
  if (b.carry >= b.greed || (b.carry > 0 && hunt.t < 22)) {
    let k = null;
    for (const p of hunt.spots) if (!k || D(p) < D(k)) k = p;
    if (k) return (b.g = { x: k.x, y: k.y, z: k.z, bank: 1 });
  }
  if (b.g && !b.g.bank && b.gT > E.time && D(b.g) > 5) return b.g;
  b.gT = E.time + rnd(1.4, 2.6);
  let t = null;
  const L = hunt.lead;
  if (L && L !== b && (b.hunter || leadCarry() >= 90)) t = L === you ? pl : L;
  else {
    let bd = 1e9;
    for (const o of bots)
      if (o !== b && !o.dead) {
        const d = D(o) * (o.carry > 20 ? 0.7 : 1);
        if (d < bd) {
          bd = d;
          t = o;
        }
      }
    if (!gone()) {
      const d = D(pl) * (au.carry > 20 ? 0.75 : 1.15);
      if (d < bd) {
        bd = d;
        t = pl;
      }
    }
    for (const z of zs)
      if (!z.dead && D(z) * 1.25 < bd) {
        bd = D(z) * 1.25;
        t = z;
      }
  }
  if (!t) return (b.g = null);
  const J = t === pl || (t.brain && t.carry >= 90) ? 2.5 : 5,
    c = openCell(t.x + rnd(-J, J), t.z + rnd(-J, J), 5);
  return (b.g = c >= 0 ? cellPos(c) : null);
}

function huntSpot(min) {
  const z = zone;
  let best = null,
    bs = -1;
  for (let i = 0; i < 60; i++) {
    const a = rnd(6.283),
      r = Math.sqrt(Math.random()) * z.radius * 0.86,
      c = cell(z.x + Math.cos(a) * r, z.z + Math.sin(a) * r);
    if (c < 0 || W.block[c] || W.dead[c]) continue;
    const p = cellPos(c);
    let d = 99;
    for (const o of bots) if (!o.dead) d = Math.min(d, Math.hypot(o.x - p.x, o.z - p.z));
    if (!gone()) d = Math.min(d, Math.hypot(pl.x - p.x, pl.z - p.z));
    for (const q of zs) if (!q.dead) d = Math.min(d, Math.hypot(q.x - p.x, q.z - p.z) * 1.6);
    if (d > bs) {
      bs = d;
      best = p;
    }
    if (d > min) break;
  }
  return best || { x: z.x, y: 0, z: z.z };
}
// rivals carry theirs to their own corners; yours always goes to the person you are saving
function huntBanks() {
  hunt.spots = [];
  for (let i = 0; i < 300 && hunt.spots.length < 2; i++) {
    const p = huntSpot(0);
    let w = 0;
    const c = cell(p.x, p.z);
    for (const o of [1, -1, 320, -320]) w += W.block[c + o] || 0;
    if (!w && hunt.spots.concat(au.pts).every((q) => Math.hypot(q.x - p.x, q.z - p.z) > zone.radius * 0.5))
      hunt.spots.push(p);
  }
  hunt.bankT = 50;
}
function startHunt() {
  hunt.ks = {};
  hunt.ease = store.get('hunt', { rounds: 0 }).rounds < 4;
  /* the first four rounds are gentler */ hunt.gd = null;
  hunt.thief = null;
  hunt.slo = 0;
  hunt.streak = 0;
  document.body.classList.remove('guide');
  const M = MODE.aura,
    learn = !window.NOGUIDE && !store.get('guide', 0),
    A = HUNT.arenas[learn ? 0 : Math.floor(rnd(HUNT.arenas.length))];
  G.mode = 'aura';
  G.nm = Math.floor(rnd(20));
  clearMatch();
  E.canopy.hide = true;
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
    rest: 0,
    toSpawn: 0,
  });
  Object.assign(hunt, {
    t: HUNT.time,
    lead: null,
    rows: [],
    lootT: 0,
    deaths: 0,
    best: 0,
    dbl: false,
    took: 0,
    end: false,
  });
  Object.assign(zone, {
    on: true,
    x: A[1],
    z: A[2],
    radius: A[3],
    next: { x: A[1], z: A[2], radius: A[3] * 0.98 },
    from: null,
    shrinkStartsIn: 1e9,
    shrinkDuration: 30,
    dps: 9,
  });
  au.carry = au.banked = au.lost = 0;
  pl.down = 9;
  Object.assign(gun, {
    mag: MAG,
    res: M.res + (perk(3) ? 90 : 0),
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
  for (let i = 0; i < M.n - 1; i++) {
    const p = huntSpot(20),
      b = makeBot(i + Math.floor(G.nm / 3) * 3, p.x, p.z, 'aura');
    b.id = 'bot' + i;
    b.brain = makeBrain(b);
    b.carry = 0;
    b.bank = 0;
    b.hold = 0;
    b.greed = [24, 35, 50, 85][i % 4];
    b.hunter = i % 3 !== 2;
    bots.push(b);
  }
  whoHome();
  const s = huntSpot(26);
  huntPut(s);
  pl.meds = M.meds + (perk(0) ? 1 : 0);
  for (let i = 0; i < M.z; i++)
    addZ(huntSpot(12), i % 6 === 5 ? 'brute' : Math.random() < 0.25 ? 'run' : 'walk', M.zs);
  huntBanks();
  for (let i = 0; i < 9; i++) {
    const p = huntSpot(0);
    drop(i < 6 ? 'ammo' : 'med', p.x, p.z, p.y);
  }
  $('marks').innerHTML = '';
  $('dirs').innerHTML = '';
  $('feed').innerHTML = '';
  hud.z = '';
  show('');
  hudK = '';
  E.shadowDirty = true;
  if (learn) return guideStart();
  const s1 = storyAt();
  say(
    A[0],
    s1.p
      ? `${s1.p.n} needs ${s1.p.need - s1.have} more Aura. Take it, then bank it.`
      : 'Take Aura, bank it, come first.',
    4,
  );
}
function huntPut(p) {
  Object.assign(pl, {
    x: p.x,
    y: p.y,
    z: p.z,
    vx: 0,
    vz: 0,
    vy: 0,
    yaw: Math.atan2(p.x - zone.x, p.z - zone.z),
    pitch: 0,
    hp: 100,
    armor: 0,
    heal: 0,
    hurt: 0,
    since: 9,
    shake: 0,
    camY: 0,
    die: 0,
    crouch: 0,
    duck: false,
    run: 0,
    air: false,
    ground: true,
    out: false,
    down: 0,
    safe: 2,
    killer: '',
    zt: 0,
    lastBot: null,
  });
  gun.draw = 1;
  gun.rel = 0;
}

// Aura changes hands
const gain = (n) => (hunt.dbl ? n * 2 : n);
function huntKill(v, by) {
  const c = v.carry || 0,
    n = gain(20) + c;
  v.carry = 0;
  const K = hunt.ks || (hunt.ks = {}),
    kk = (q) => K[q] || (K[q] = [0, 0]);
  kk(v.name)[1]++;
  if (by && by.name) kk(by === you ? 'You' : by.name)[0]++;
  if (by === you) {
    au.carry += n;
    hunt.took += c;
    tookAura(v, c, n);
    feed(c ? `Took ${c} from ${v.name}` : 'You took out ' + v.name, n);
    snd.kill();
  } else if (by && by.brain) {
    by.carry += n;
    if (c >= HUNT.lit) line(`${by.name} took ${c} Aura from ${v.name}`);
  }
  hunt.best = Math.max(hunt.best, au.carry);
  hudK = '';
}
function huntDown() {
  if (pl.down > 0) return;
  hunt.deaths++;
  const c = au.carry,
    b = pl.lastBot,
    K = hunt.ks || (hunt.ks = {});
  if (b && b.name) (K[b.name] || (K[b.name] = [0, 0]))[0]++;
  au.carry = 0;
  au.lost += c;
  pl.hp = 0;
  pl.down = 3;
  gun.adsOn = false;
  fireHeld = false;
  $('ads').classList.remove('on');
  for (const o of bots) o.brain.died('you');
  if (b && !b.dead) {
    b.carry += gain(20) + c;
    hunt.thief = c > 0 ? b : null;
  }
  hunt.streak = 0;
  say(
    c ? `${c} Aura lost` : 'Down',
    b ? `Eliminated by ${b.name}` : pl.killer ? `Taken out by ${pl.killer}` : '',
    2.6,
  );
  hudK = '';
}
function huntTick(dt) {
  whoTick(dt);
  if (hunt.gd) return guideTick(dt);
  if (hunt.end) return;
  const H = hunt;
  H.t -= dt;
  if (!H.dbl && H.t <= 30) {
    H.dbl = true;
    say('Last 30 seconds', 'Aura counts double. Bank before time runs out.', 2.6);
    snd.wave();
  }
  if (H.t <= 0) return huntEnd();
  if (pl.down > 0 && pl.down < 9) {
    pl.down -= dt;
    if (pl.down <= 0) {
      huntPut(huntSpot(26));
      gun.mag = MAG;
      gun.res = Math.max(gun.res, 60);
      pl.meds = Math.max(pl.meds, 1);
      hudK = '';
    }
  } else if (pl.safe > 0) pl.safe -= dt;
  // power and glow
  const g = glow(au.carry);
  pl.fast = (1 + 0.25 * g) * (perk(2) ? 1.07 : 1);
  pl.pow = 1 + 0.3 * g;
  pl.soft = 1 + 0.7 * g;
  H.best = Math.max(H.best, au.carry);
  let L = au.carry >= HUNT.lit && !gone() ? you : null,
    lc = L ? au.carry : HUNT.lit - 1;
  for (const b of bots) {
    if (b.dead) {
      if (b.dead > 3.4) {
        const p = huntSpot(18);
        Object.assign(b, {
          x: p.x,
          y: p.y,
          z: p.z,
          dead: 0,
          hp: MODE.aura.hp,
          k: 'human',
          sink: 0,
          push: 0,
          ammo: 30,
          reserve: 60,
          meds: 1,
          job: null,
          busy: false,
          st: 0,
          vx: 0,
          vz: 0,
          path: null,
          goal: null,
          g: null,
          hold: 0,
          sv: 0,
          stuck: 0,
          spot: 0,
          J: null,
          head: null,
        });
        b.pos.x = p.x;
        b.pos.y = p.y;
        b.pos.z = p.z;
        b.brain = makeBrain(b);
      }
      continue;
    }
    const q = glow(b.carry);
    b.fast = 1 + 0.25 * q;
    b.pow = 1 + 0.3 * q;
    if (b.carry > lc) {
      lc = b.carry;
      L = b;
    }
    if (b.carry > 0 && hunt.spots.some((p) => Math.hypot(p.x - b.x, p.z - b.z) < 2)) {
      b.hold += dt;
      if (b.hold > 2.2) {
        b.bank += b.carry;
        if (b.carry >= HUNT.lit) line(`${b.name} banked ${b.carry}`);
        b.carry = 0;
        b.hold = 0;
        b.g = null;
      }
    } else b.hold = 0;
    if (q > 0.2 && Math.random() < dt * 22 * q && Math.hypot(b.x - pl.x, b.z - pl.z) < 90) huntFlame(b, q);
  }
  if (L !== H.lead) {
    H.lead = L;
    if (L && L !== you && !H.told2 && msgT <= 0 && pl.down <= 0) {
      H.told2 = 1;
      say(L.name + ' is the brightest', 'Follow the crown and take it', 2.2);
    }
    if (L === you && !H.told) {
      H.told = 1;
      say('You are the brightest', 'They can all see you. Bank it or run.', 2.4);
    }
  }
  if ((H.bankT -= dt) <= 0 && H.t > 14) {
    huntBanks();
  }
  if ((H.lootT -= dt) <= 0) {
    H.lootT = 9;
    for (const [k, n] of [
      ['ammo', 7],
      ['med', 4],
    ])
      if (W.pool.filter((l) => !l.hide && l.kind === k).length < n) {
        const p = huntSpot(0);
        drop(k, p.x, p.z, p.y);
      }
    if (zs.filter((z) => !z.dead).length < MODE.aura.z)
      addZ(huntSpot(22), Math.random() < 0.3 ? 'run' : 'walk', MODE.aura.zs);
  }
  H.rows = [
    { n: 'You', b: au.banked, c: au.carry, me: 1 },
    ...bots.map((b) => ({ n: b.name, b: b.bank, c: b.dead ? 0 : b.carry })),
  ].sort((a, b) => b.b - a.b || b.c - a.c);
  G.place = H.rows.findIndex((r) => r.me) + 1;
}
function huntFlame(o, q) {
  const a = rnd(6.283),
    r = rnd(0.12, 0.38);
  part({
    x: o.x + Math.cos(a) * r,
    y: o.y + rnd(0.2, 1.5),
    z: o.z + Math.sin(a) * r,
    vy: rnd(0.7, 1.8),
    dr: 0.4,
    l: rnd(0.35, 0.8),
    s0: rnd(0.07, 0.16) * (0.6 + q),
    s1: 0.02,
    r: 7,
    gc: 4,
    b: 1,
    a: 0.38,
    k: 2,
  });
}
const nth = (n) => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
function huntHud() {
  const H = hunt;
  if (H.gd) H.t = HUNT.time;
  const t = Math.max(0, Math.ceil(H.t));
  $('wvL').textContent = '';
  $('wv').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  $('wvR').textContent = '';
  const x = H.gd
    ? 'The clock is waiting'
    : pl.out
      ? 'Outside the circle!'
      : `${nth(G.place || 1)} of ${G.total}`;
  if (hud.z !== x) {
    hud.z = x;
    $('lf').textContent = x;
    $('lf').className = pl.out ? 'low' : '';
  }
  $('sc').textContent = G.kills;
  $('auC').textContent = au.carry;
  $('auT').textContent = au.banked;
  const g = glow(au.carry),
    k =
      H.rows
        .slice(0, 3)
        .map((r) => r.n + r.b)
        .join() + level(au.carry);
  if (huntHud.k !== k) {
    huntHud.k = k;
    const B = $('board');
    B.innerHTML = '';
    H.rows.slice(0, 3).forEach((r, i) => {
      const p = document.createElement('p');
      if (r.me) p.className = 'me';
      p.textContent = `${i + 1}. ${r.n} `;
      const b = document.createElement('b');
      b.textContent = r.b;
      p.append(b);
      B.append(p);
    });
    $('lvl').textContent = level(au.carry)
      ? `${level(au.carry)}: ${au.carry >= 90 ? 'everyone is hunting you' : 'faster, and easy to see'}`
      : '';
  }
  $('halo').style.opacity = gone() ? 0 : g * 0.9;
}
// a crown on the brightest player, pinned to the screen edge when behind you
function huntCrown() {
  const e = $('crown'),
    L = hunt.lead;
  if (!isHunt() || G.state !== 'play' || !L || L === you || L.dead || gone() || mapBig) {
    e.hidden = true;
    return;
  }
  e.hidden = false;
  const w = innerWidth,
    h = innerHeight,
    p = [L.x, L.y + 2.5, L.z],
    m = camF.vp,
    c = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15],
    q = M4.pt(m, p);
  let X = q[0] / Math.abs(c || 1),
    Y = q[1] / Math.abs(c || 1);
  if (c < 0) {
    X = X > 0 ? 0.8 : -0.8;
    Y = 0.1;
  }
  X = clamp(X, -0.72, 0.62);
  Y = clamp(Y, -0.3, 0.62);
  e.style.transform = `translate(${(X * 0.5 + 0.5) * w}px,${(0.5 - Y * 0.5) * h}px)`;
  const t = `${L.name} ${L.carry}`;
  if (e.t !== t) {
    e.t = t;
    e.lastChild.textContent = t;
  }
}
function huntEnd() {
  const H = hunt;
  H.end = true;
  G.state = 'over';
  pl.down = 0;
  au.lost += au.carry;
  const left = au.carry;
  au.carry = 0;
  gun.adsOn = false;
  fireHeld = false;
  $('ads').classList.remove('on');
  G.won = G.place === 1 && au.banked > 0;
  G.won ? snd.win() : snd.wave();
  say('Time', '', 1.4);
  if (document.pointerLockElement) document.exitPointerLock();
  const s = store.get('hunt', { rounds: 0, best: 0, wins: 0 }),
    rec = au.banked > s.best;
  s.rounds++;
  s.best = Math.max(s.best, au.banked);
  if (G.won) s.wins++;
  store.set('hunt', s);
  setTimeout(() => {
    if (G.state !== 'over') return;
    $('oT').textContent = G.won ? 'Victory' : G.place <= 3 ? nth(G.place) + ' place' : 'Defeat';
    $('oT').className = G.won ? 'win' : '';
    const K = hunt.ks || {};
    $('sb').innerHTML =
      '<p class=h><i>#</i><span>Player</span><b>K</b><b>D</b><b>Banked</b></p>' +
      H.rows
        .map((r, i) => {
          const k = K[r.n] || [0, 0],
            e = r.me ? [G.kills, H.deaths] : k;
          return `<p${r.me ? ' class=me' : ''}><i>${i + 1}</i><span>${r.me ? 'You' : r.n.replace(/[<&]/g, '')}</span><b>${e[0]}</b><b>${e[1]}</b><b>${r.b}</b></p>`;
        })
        .join('');
    $('oWave').textContent = au.banked;
    $('oWaveL').textContent = 'Aura banked';
    $('oScore').textContent = H.best;
    $('oScoreL').textContent = 'most carried';
    $('oKills').textContent = G.kills;
    $('oHead').textContent = H.deaths;
    $('oHeadL').textContent = 'times down';
    $('oAcc').textContent = H.took;
    $('oAccL').textContent = 'Aura stolen';
    const w = H.rows[0];
    $('oAura').textContent = left
      ? `You were still carrying ${left} Aura when time ran out.`
      : w.me
        ? ''
        : `${w.n} won with ${w.b}.`;
    $('oBest').textContent =
      (rec ? 'New personal best. ' : `Personal best ${s.best}. `) +
      `Rounds played: ${s.rounds}, won: ${s.wins}.`;
    $('shareB').hidden = false;
    $('shareB').textContent = 'Challenge a friend';
    show('over');
  }, 1300);
}
async function huntShare() {
  const t = `I banked ${au.banked} Aura in Ghat Zero${G.won ? ' and won the hunt' : ''}. The stronger your aura, the more they hunt you. Beat me:`;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Ghat Zero', text: t, url: SHARE_URL });
      return;
    }
  } catch (e) {
    if (e.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(t + ' ' + SHARE_URL);
    $('shareB').textContent = 'Copied. Paste it in WhatsApp';
  } catch {
    $('oAura').textContent = t + ' ' + SHARE_URL;
  }
}
