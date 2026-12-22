// Lowers graphics when the frame rate drops.
'use strict';

const STEPS = [
  (q) => {
    q.atmos = false;
  },
  (q) => {
    q.grass = Math.min(q.grass, 0.35);
    q.gd = 30;
    q.cull = Math.max(q.cull, 0.028);
    q.msaa = 0;
  },
  (q) => {
    q.scale = 0.88;
  },
  (q) => {
    q.sd = 512;
    q.pcf = 0;
    q.cull = 0.036;
    q.lodk = 0.6;
  },
  (q) => {
    q.scale = 0.74;
  },
  (q) => {
    q.scale = 0.64;
    q.grass = 0.2;
  },
];
function applySteps(n) {
  E.step = clamp(n, 0, STEPS.length);
  const b = PRESET[E.qk === 'auto' ? (TOUCH ? 'medium' : 'high') : E.qk];
  const q = { ...b, scale: E.qk === 'auto' ? 1 : b.scale };
  q.ss = E.q.ss;
  q.tex = E.q.tex;
  q.sd = E.q.sd;
  for (let i = 0; i < E.step; i++) STEPS[i](q);
  q.sd = E.q.sd;
  E.q = q;
  E.dyn = 1;
  targets.k = 0;
  resize(true);
}
let slow = 0;
function pace(ms) {
  E.fps = E.fps ? E.fps * 0.93 + (1000 / ms) * 0.07 : 1000 / ms;
  if (G.bench || opt.quality !== 'auto') return;
  ft.push(ms);
  if (ft.length < 50) return;
  ft.sort((a, b) => a - b);
  const m = ft[32];
  ft = [];
  const lim = E.step < 3 ? 24 : 31;
  if (m > lim) {
    if (++slow >= (m > 38 ? 1 : 2) && E.step < STEPS.length) {
      slow = 0;
      applySteps(E.step + 1);
      store.set('step', E.step);
    }
  } else slow = 0;
}
