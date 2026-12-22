// The first-round training.
'use strict';

const GD = 4;
const seen = (x, z) => clearLine(pl.x, pl.y + 1.5, pl.z, x, ground(x, z) + 1.1, z);
function openSpots(o, r0, r1) {
  const L = [];
  for (let i = 0; i < 40; i++) {
    const a = i * 0.157 + rnd(0.1),
      r = rnd(r0, r1),
      c = cell(o.x + Math.cos(a) * r, o.z + Math.sin(a) * r);
    if (c < 0 || W.block[c] || W.dead[c]) continue;
    const p = cellPos(c);
    if (
      Math.hypot(p.x - zone.x, p.z - zone.z) < zone.radius - 5 &&
      clearLine(o.x, o.y + 1.5, o.z, p.x, p.y + 1.1, p.z)
    )
      L.push(p);
  }
  return L;
}
function guideSpot(r0, r1) {
  const L = openSpots(pl, r0, r1);
  if (L.length) {
    const f = [-Math.sin(pl.yaw), -Math.cos(pl.yaw)];
    return L.sort(
      (a, b) =>
        ((b.x - pl.x) * f[0] + (b.z - pl.z) * f[1]) / Math.hypot(b.x - pl.x, b.z - pl.z) -
        ((a.x - pl.x) * f[0] + (a.z - pl.z) * f[1]) / Math.hypot(a.x - pl.x, a.z - pl.z),
    )[0];
  }
  const c = openCell(pl.x + rnd(-r1, r1) * 0.6, pl.z + rnd(-r1, r1) * 0.6);
  return cellPos(c);
}
function guideStart() {
  let best = null,
    n = -1;
  for (let i = 0; i < 30; i++) {
    const p = huntSpot(0),
      k = openSpots(p, 9, 20).length;
    if (k > n) {
      n = k;
      best = p;
    }
  }
  clearMatch();
  bots = [];
  zs = [];
  huntPut(best);
  hunt.gd = { s: 0, t: 0 };
  pl.meds = 1;
  zs = [];
  document.body.classList.add('guide');
  guideStep(1);
}
function guideStep(s) {
  const g = hunt.gd,
    T = TOUCH;
  g.s = s;
  g.t = 0;
  const set = (a, b) => {
    $('gdN').textContent = s <= GD ? `${s} of ${GD}` : '';
    $('gdA').textContent = a;
    $('gdB').textContent = b;
  };
  if (s > 1) snd.pick();
  if (s === 1) {
    const p = guideSpot(9, 15),
      who = storyAt().p;
    whoHome(p);
    pl.yaw = Math.atan2(pl.x - p.x, pl.z - p.z);
    set(
      'Find the bank',
      'Follow the gold trail to the light. ' +
        (T ? 'Left thumb walks. Right thumb looks around.' : 'WASD to walk. Move the mouse to look.'),
    );
  }
  if (s === 2) {
    const p = guideSpot(9, 16);
    addZ(p, 'walk', 0.45);
    g.z = zs[zs.length - 1];
    set(
      'Drop the infected',
      (T
        ? opt.auto
          ? 'Point at him. The gun fires by itself.'
          : 'Point at him and hold the red button.'
        : 'Aim with the mouse, left button fires.') + ' He only sleeps it off, and you get his Aura.',
    );
  }
  if (s === 3) {
    const p = guideSpot(11, 18),
      b = makeBot(1, p.x, p.z, 'aura');
    b.id = 'bot0';
    b.brain = makeBrain(b);
    b.carry = 60;
    b.bank = 0;
    b.hold = 0;
    b.hp = 60;
    b.dummy = 1;
    b.greed = 99;
    bots.push(b);
    g.b = b;
    set(`${b.name} is glowing`, 'He carries 60 Aura. Whoever drops him takes all of it.');
  }
  if (s === 4) {
    const w = storyAt().p;
    set('Bank it', 'You glow now, so everyone can see you. Stand in the light until the bar fills.');
  }
  if (s === 5) {
    const p = storyAt().p;
    set('Training complete', 'Now for real: 7 rivals, 3 minutes. Most Aura banked wins.');
  }
}
function guideTick(dt) {
  const g = hunt.gd;
  g.t += dt;
  pl.safe = 9;
  pl.hp = Math.max(pl.hp, 60);
  gun.res = Math.max(gun.res, 60);
  hunt.lead = g.b && !g.b.dead ? g.b : au.carry >= HUNT.lit ? you : null;
  const q = glow(au.carry);
  pl.fast = 1 + 0.25 * q;
  pl.pow = 1 + 0.3 * q;
  G.place = 1;
  if (g.b && !g.b.dead && Math.random() < dt * 18) huntFlame(g.b, 0.6);
  if (g.s === 1 && Math.hypot(au.pts[0].x - pl.x, au.pts[0].z - pl.z) < 3) guideStep(2);
  else if (g.s === 2 && g.z.dead) {
    if (!g.w) g.w = Math.max(0.9, 3 - g.t);
    if ((g.w -= dt) <= 0) {
      g.w = 0;
      guideStep(3);
    }
  } else if (g.s === 3 && g.b.dead) {
    if (!g.w) g.w = Math.max(1.1, 3 - g.t);
    if ((g.w -= dt) <= 0) {
      g.w = 0;
      guideStep(4);
    }
  } else if (g.s === 4 && au.carry === 0) guideStep(5);
  else if (g.s === 5 && g.t > 3.6) guideDone();
}
function guideOff() {
  hunt.gd = null;
  document.body.classList.remove('guide');
}
function guideDone() {
  if (!hunt.gd) return;
  store.set('guide', 1);
  guideOff();
  start();
}
for (const ev of ['click', 'touchstart'])
  $('gdX').addEventListener(
    ev,
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      guideDone();
    },
    { passive: false },
  );
addEventListener('keydown', (e) => {
  if (e.code === 'Enter' && hunt.gd && G.state === 'play') guideDone();
});
