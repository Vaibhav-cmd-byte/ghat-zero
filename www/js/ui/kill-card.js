// Kill cards, Aura bursts and slow motion.
'use strict';

function pop(n, c) {
  killCard('', [[c, String(n).replace('+', '')]]);
}
// COD-style kill card: ELIMINATED + name under the crosshair, score lines stacking to the right
let kcT = 0;
function killCard(name, lines) {
  const e = $('kc'),
    s = $('kcS');
  if (name) {
    const n = $('kcN');
    n.innerHTML = '<small>Eliminated</small><b></b>';
    n.lastChild.textContent = name;
    n.className = '';
    void n.offsetWidth;
    n.className = 'on';
  }
  for (const l of lines) {
    if (!l) continue;
    const p = document.createElement('p');
    p.innerHTML = '<b></b><span></span>';
    p.firstChild.textContent = '+' + l[1];
    p.lastChild.textContent = l[0];
    s.prepend(p);
    while (s.children.length > 4) s.lastChild.remove();
  }
  clearTimeout(kcT);
  kcT = setTimeout(() => {
    s.innerHTML = '';
  }, 1900);
}
function burst(x, y, z, n) {
  for (let i = 0; i < n; i++) {
    const a = rnd(6.283),
      v = rnd(1.5, 5);
    part({
      x,
      y: y + rnd(0.4, 1.4),
      z,
      vx: Math.cos(a) * v,
      vy: rnd(0.5, 3.5),
      vz: Math.sin(a) * v,
      dr: 2.6,
      l: rnd(0.5, 1.1),
      s0: rnd(0.05, 0.12),
      s1: 0.01,
      r: 9,
      gc: 5,
      b: 1.2,
      a: 0.9,
      k: 2,
    });
  }
}
const chimes = (f, n) => {
  for (let i = 0; i < n; i++)
    tone({ type: 'triangle', f0: f * [1, 1.25, 1.5, 2, 2.5][i], d: 0.22, g: 0.13, at: i * 0.07 });
};
function tookAura(v, c, n) {
  const H = hunt;
  H.streak = E.time - (H.lastK || -99) < 9 ? (H.streak || 1) + 1 : 1;
  H.lastK = E.time;
  const rev = H.thief === v && c > 0;
  if (rev) H.thief = null;
  killCard(
    v.name,
    [
      ['Kill', gain(20)],
      c && ['Aura steal', c],
      rev && ['Revenge', 0],
      H.streak === 2 && ['Double kill', 0],
      H.streak === 3 && ['Triple kill', 0],
      H.streak >= 4 && ['Unstoppable', 0],
    ].map((l) => (l && l[1] === 0 ? [l[0], '25'] : l)),
  );
  burst(v.x, v.y, v.z, Math.min(34, 10 + c / 3));
  if (c >= 40 || rev) {
    H.slo = 0.42;
    pl.shake = Math.max(pl.shake, 0.3);
  }
  chimes(rev ? 560 : 440 + Math.min(4, H.streak) * 50, c >= 40 || rev ? 4 : Math.min(3, H.streak + 1));
}
const slomo = (dt) => {
  const H = hunt;
  if (!(H.slo > 0) || G.state !== 'play') return dt;
  H.slo -= dt;
  return dt * 0.32;
};
