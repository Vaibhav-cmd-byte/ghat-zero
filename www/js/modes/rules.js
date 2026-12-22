// Player counts, damage and loot for each mode, and where loot is placed.
'use strict';

const MODE = {
  easy: {
    name: 'Easy',
    n: 5,
    ai: 'easy',
    z: 8,
    dmg: 4.5,
    zg: 1.35,
    zs: 0.82,
    wait: 80,
    hp: 75,
    res: 120,
    meds: 3,
  },
  medium: {
    name: 'Medium',
    n: 10,
    ai: 'medium',
    z: 16,
    dmg: 6.5,
    zg: 1.45,
    zs: 0.95,
    wait: 65,
    hp: 100,
    res: 90,
    meds: 2,
  },
  hard: {
    name: 'Hard',
    n: 15,
    ai: 'hard',
    z: 20,
    dmg: 9.5,
    zg: 1.6,
    zs: 1.05,
    wait: 55,
    hp: 100,
    res: 60,
    meds: 1,
  },
  waves: { name: 'Zombie waves', n: 0 },
};
const NAMES = [
  'Arjun',
  'Jake',
  'Kabir',
  'Logan',
  'Meera',
  'Wyatt',
  'Rohan',
  'Scarlett',
  'Vikram',
  'Dallas',
  'Ishaan',
  'Hunter',
  'Tara',
  'Cole',
  'Bheem',
  'Austin',
  'Zoya',
  'Ranger',
  'Dev',
  'Maverick',
];
// boxes on the map at the start, how many of them lie in the open, ammo per box, and what a kill drops
const LOOT = {
  easy: {
    ammo: 34,
    med: 16,
    armor: 6,
    open: 0.6,
    per: 60,
    start: 4,
    kill: { ammo: 1, med: 0.7, armor: 0.4 },
    zom: 0.45,
    low: 1,
  },
  medium: {
    ammo: 22,
    med: 10,
    armor: 5,
    open: 0.3,
    per: 45,
    start: 2,
    kill: { ammo: 1, med: 0.45, armor: 0.3 },
    zom: 0.25,
    low: 0.8,
  },
  hard: {
    ammo: 11,
    med: 5,
    armor: 3,
    open: 0,
    per: 30,
    start: 0,
    kill: { ammo: 0.75, med: 0.2, armor: 0.15 },
    zom: 0.08,
    low: 0.35,
  },
  waves: { per: 60, zom: 0.17, low: 1 },
};
const loot = () => LOOT[G.mode] || LOOT.waves;
function scatterLoot(L, a) {
  const H = W.hide.slice().sort(() => Math.random() - 0.5),
    out = [];
  let k = 0;
  const far = (p, m) => out.every((q) => Math.hypot(q[0] - p[0], q[2] - p[2]) > m);
  // Hard: the hidden spots inside houses and upstairs first, then gali corners. Easy: many boxes on open ground too
  if (!L.open) H.sort((p, q) => (q[1] > 0.05) - (p[1] > 0.05));
  const add = (t, p) => {
    drop(t, p[0], p[2], p[1]);
    out.push(p);
  };
  for (const t of ['ammo', 'med', 'armor']) {
    let n = L[t];
    if (t !== 'armor')
      for (let i = 0; i < (t === 'ammo' ? L.start : Math.ceil(L.start / 3)); i++, n--) {
        const c = openCell(a.x + rnd(-20, 20), a.z + rnd(-20, 20), 6);
        if (c >= 0) {
          const p = cellPos(c);
          add(t, [p.x, p.y, p.z]);
        }
      }
    for (let tries = 0; n > 0 && tries < 900; tries++) {
      let p;
      if (Math.random() < L.open) {
        const q = spread(1, 0)[0];
        p = [q.x, q.y, q.z];
      } else p = H[k++ % H.length];
      if (!far(p, L.open ? 7 : 14) && tries < 600) continue;
      add(t, p);
      n--;
    }
  }
}
