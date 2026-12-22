// The 20 second speed test.
'use strict';

const PATH = [
  [-70, -73],
  [-20, -76],
  [40, -72],
  [78, -100],
  [84, -150],
  [84, -215],
  [40, -236],
  [-6, -215],
  [-20, -170],
  [-50, -146],
  [-92, -150],
  [-95, -200],
];
let benchN = 0;
function bench() {
  audioInit();
  const keep = G.sel;
  G.sel = 'hard';
  start();
  G.sel = keep;
  G.bench = { t: 0, f: [], lv0: E.step || 0 };
  window.SPEC = true;
  pl.air = false;
  E.canopy.hide = true;
  pl.armor = 0;
  gun.draw = 3;
  $('msg').className = '';
  msgT = 0;
  document.body.classList.add('bench');
  zone.shrinkStartsIn = 99;
  last = performance.now();
}
function benchTick(dt) {
  const B = G.bench;
  B.t += dt;
  const T = 20,
    u = clamp(B.t / T, 0, 0.9999) * (PATH.length - 1),
    i = Math.floor(u),
    f = u - i,
    a = PATH[i],
    b = PATH[i + 1];
  pl.x = mix(a[0], b[0], f);
  pl.z = mix(a[1], b[1], f);
  pl.y = 1.2;
  const w = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
  let d = w - pl.yaw;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  pl.yaw += d * (1 - Math.exp(-dt * 2.2));
  pl.pitch = -0.05;
  pl.hp = 100;
  pl.vx = pl.vz = 0;
  pl.v = 0;
  $('benchT').textContent = `Speed test: ${Math.ceil(T - B.t)} s`;
  if (B.t >= T) benchEnd();
}
function benchEnd() {
  const f = G.bench.f.slice(20).sort((a, b) => a - b),
    avg = (f.length / f.reduce((a, b) => a + b, 0)) * 1000,
    low = 1000 / (f[Math.floor(f.length * 0.99)] || 33);
  G.bench = null;
  window.SPEC = false;
  document.body.classList.remove('bench');
  G.state = 'menu';
  clearMatch();
  zone.on = false;
  const v =
    avg >= 50
      ? 'Very smooth. You can try High graphics.'
      : avg >= 30
        ? 'Smooth enough to play.'
        : avg >= 22
          ? 'A bit slow. Set Graphics to Low.'
          : 'Too slow for this phone right now. Set Graphics to Low and tell the developer these numbers.';
  $('bAvg').textContent = Math.round(avg);
  $('bLow').textContent = Math.round(low);
  $('bRes').textContent = E.rt.w + ' x ' + E.rt.h;
  $('bV').textContent = v;
  E.last = { avg, low };
  show('benchR');
}
