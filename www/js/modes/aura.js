// Earning, banking and spending Aura, and gun skins.
'use strict';

const GUNSKIN = [
  ['Factory', 0, [1, 1, 1]],
  ['Desert', 150, [1.75, 1.35, 0.85]],
  ['River blue', 400, [0.65, 1.05, 1.75]],
  ['Saffron', 800, [2.3, 1.05, 0.35]],
  ['Sindoor', 1400, [2.3, 0.42, 0.32]],
  ['Gold', 2500, [3.2, 2.3, 0.85]],
];
const au = {
  total: store.get('aura', 0),
  skin: store.get('skin', 0),
  carry: 0,
  banked: 0,
  lost: 0,
  hold: 0,
  pts: [],
};
if (!GUNSKIN[au.skin] || GUNSKIN[au.skin][1] > au.total) au.skin = 0;
function earn(n) {
  if (isHunt()) n = gain(Math.round(n * 0.7));
  au.carry += n;
  hudK = '';
}
function bank(n, why) {
  if (n <= 0) return;
  const old = au.total;
  au.total += n;
  au.banked += n;
  store.set('aura', au.total);
  hudK = '';
  storyAdd(n);
  if (isHunt()) {
    burst(pl.x, pl.y, pl.z, 30);
    chimes(392, 5);
    if (hunt.gd) pop('+' + n, storyAt().p ? 'for ' + storyAt().p.n : 'banked');
  }
  feed(why || 'Aura banked', n);
  snd.win();
  const u = GUNSKIN.find((s) => s[1] > old && s[1] <= au.total);
  if (u) say('New gun skin: ' + u[0], 'Pick it from the menu', 2.6);
}
function placeBanks() {
  au.pts = [];
  au.hold = 0;
  if (G.mode === 'waves') {
    for (const [x, z] of [
      [4, -70],
      [-25, -46],
      [30, -54],
    ]) {
      const c = openCell(x, z);
      if (c >= 0) au.pts.push(cellPos(c));
    }
    return;
  }
  const z = zone.next && zone.next.radius > 6 ? zone.next : zone;
  for (let t = 0; t < 400 && au.pts.length < 3; t++) {
    const a = rnd(6.283),
      r = Math.sqrt(Math.random()) * z.radius * 0.8,
      c = cell(clamp(z.x + Math.cos(a) * r, -140, 140), clamp(z.z + Math.sin(a) * r, -282, -44));
    if (c < 0 || W.block[c] || W.dead[c]) continue;
    let w = 0;
    for (const o of [1, -1, 320, -320]) w += W.block[c + o] || 0;
    const p = cellPos(c);
    if (!w && au.pts.every((q) => Math.hypot(q.x - p.x, q.z - p.z) > z.radius * 0.45)) au.pts.push(p);
  }
}
function auraTick(dt) {
  let on = false;
  if (G.state === 'play' && !gone() && au.carry > 0 && (!hunt.gd || hunt.gd.s === 4))
    for (const p of au.pts)
      if (Math.hypot(p.x - pl.x, p.z - pl.z) < (isHunt() ? 2.7 : 2.1) && Math.abs(pl.y - p.y) < 2.5) {
        on = true;
        au.hold += dt;
        if (au.hold >= bankTime()) {
          const n = au.carry;
          au.carry = 0;
          au.hold = 0;
          bank(n);
        }
      }
  if (!on) au.hold = 0;
  for (const p of au.pts)
    if (Math.hypot(p.x - pl.x, p.z - pl.z) < 50 && Math.random() < dt * 9) {
      const a = rnd(6.283),
        r = rnd(0.4, 1.9);
      part({
        x: p.x + Math.cos(a) * r,
        y: p.y + 0.1,
        z: p.z + Math.sin(a) * r,
        vy: rnd(0.7, 1.9),
        dr: 0.1,
        l: rnd(1.2, 2.4),
        s0: 0.03,
        s1: 0.008,
        r: 8,
        gc: 5,
        b: 1.4,
        a: 0.9,
        k: 2,
      });
    }
}
function auraEnd(won) {
  au.lost = 0;
  if (won) {
    const n = au.carry + 100;
    au.carry = 0;
    bank(n, 'Winner bonus, all banked');
  } else {
    au.lost = au.carry;
    au.carry = 0;
  }
  hudK = '';
}
function skinPanel() {
  const e = $('skins');
  $('auTot').textContent = au.total.toLocaleString();
  $('auM').textContent = au.total.toLocaleString();
  e.innerHTML = '';
  GUNSKIN.forEach((s, i) => {
    const b = document.createElement('button'),
      ok = au.total >= s[1];
    b.type = 'button';
    b.disabled = !ok;
    b.setAttribute('aria-pressed', i === au.skin);
    const c = s[2].map((v) => Math.round(255 * Math.pow(clamp(v * 0.17, 0, 1), 1 / 2.2)));
    b.innerHTML = `<i style="background:rgb(${c})"></i><b></b><span></span>`;
    b.children[1].textContent = s[0];
    b.children[2].textContent = ok
      ? i === au.skin
        ? 'Equipped'
        : 'Tap to equip'
      : `${s[1].toLocaleString()} Aura`;
    b.onclick = () => {
      au.skin = i;
      store.set('skin', i);
      skinPanel();
    };
    e.append(b);
  });
}
