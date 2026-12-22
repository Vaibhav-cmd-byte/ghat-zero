// Who you can see, enemy markers and touch aim help.
'use strict';

// How much help each mode gives. 2 = full (Easy), 1 = some, 0 = none. Settings can override it.
const HELP = { easy: 2, medium: 1, hard: 0, waves: 1 };
const helpLv = () => (opt.help === 'auto' ? (HELP[G.mode] ?? 1) : +opt.help);
// brains for the modes that need gentler or sharper bots than the stock presets
const SKILL = {
  easy: { react: 0.95, aimErr: 0.036, sight: 0.55, noise: 0.28, memory: 5 },
  medium: { react: 0.55, aimErr: 0.022, sight: 0.75, noise: 0.12, memory: 10 },
  hard: { react: 0.32, aimErr: 0.011, sight: 0.95, noise: 0.05, memory: 18 },
};
const angTo = (p, c) => {
  const dx = p[0] - c.pos[0],
    dy = p[1] - c.pos[1],
    dz = p[2] - c.pos[2],
    d = Math.hypot(dx, dy, dz) || 1;
  return [Math.acos(clamp((dx * c.fwd[0] + dy * c.fwd[1] + dz * c.fwd[2]) / d, -1, 1)), d];
};
const foes = () => (bots.length ? bots.concat(zs) : zs.slice());

// ---- spotting: who can I really see right now? Drives the glow, the markers and the aim help
let spotN = 0;
function spotTick(dt) {
  const H = helpLv(),
    c = camF;
  if (!c) return;
  spotN++;
  const L = foes();
  for (let i = 0; i < L.length; i++) {
    const z = L[i];
    if (z.dead) {
      z.spot = 0;
      z.vis = false;
      continue;
    }
    z.spot = Math.max(0, (z.spot || 0) - dt);
    if ((spotN + i) % 7 === 0 || z.vis === undefined) {
      const h = z.head || [z.x, z.y + 1.5, z.z],
        [a, d] = angTo(h, c);
      z.d = d;
      z.vis =
        d < 110 &&
        a < 1.15 &&
        (clearLine(c.pos[0], c.pos[1], c.pos[2], h[0], h[1], h[2]) ||
          clearLine(c.pos[0], c.pos[1], c.pos[2], z.x, z.y + 0.9, z.z));
      if (z.vis) {
        const near = z.brain ? (H === 2 ? 85 : 60) : H === 2 ? 38 : 0,
          aimed = a < (gun.ads > 0.5 ? 0.05 : 0.13);
        if (z.net) z.spot = 0.4;
        else if ((H === 2 && d < near) || (H === 1 && d < near && (aimed || (z.cmd && z.cmd.fire))))
          z.spot = H === 2 ? 0.5 : 1.6;
      }
    }
    // rim light: warm for players, sick green for zombies, stronger while spotted
    const k = (H === 2 ? 0.95 : H === 1 ? 0.6 : 0.26) + (z.spot > 0 ? 0.35 : 0),
      r = z.rim || (z.rim = new Float32Array(4));
    if (z.brain && isHunt() && z.carry >= 20) r.set([2.4, 1.5, 0.35, 0.7 + 0.9 * glow(z.carry)]);
    else if (z.brain) r.set([1.5, 0.62, 0.25, k]);
    else r.set([0.55, 1.35, 0.42, k * 0.9]);
  }
}
function marksTick() {
  const K = $('marks'),
    H = helpLv();
  let n = 0;
  const used = [];
  if (BR() && G.state === 'play' && !gone() && H > 0 && !mapBig)
    for (const z of foes().sort((a, b) => (a.d || 999) - (b.d || 999))) {
      if (z.dead || !(z.spot > 0) || !z.vis || (isHunt() && z === hunt.lead)) continue;
      const m = camF.vp,
        h = z.head || [z.x, z.y + 1.6, z.z],
        p = [h[0], h[1] + 0.36, h[2]],
        w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
      if (w < 0.5) continue;
      const q = M4.pt(m, p),
        X = ((q[0] / w) * 0.5 + 0.5) * innerWidth,
        Y = (0.5 - (q[1] / w) * 0.5) * innerHeight;
      if (X < 0 || X > innerWidth || Y < 0 || Y > innerHeight) continue;
      let e = K.children[n];
      if (!e || e.tagName !== 'DIV') {
        e = document.createElement('div');
        e.innerHTML = '<b></b><u><s></s></u><i></i>';
        if (K.children[n]) K.replaceChild(e, K.children[n]);
        else K.append(e);
      }
      n++;
      let t = z.brain ? `${z.name} ${Math.round(z.d)}m` : '';
      if (t) {
        if (used.some((u) => Math.abs(u[0] - X) < 92 && Math.abs(u[1] - Y) < 20)) t = '';
        else used.push([X, Y]);
      }
      if (e.t !== t) {
        e.t = t;
        e.firstChild.textContent = t;
      }
      e.className = z.brain ? 'bot' : 'zed';
      e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;
      if (z.brain) e.children[1].firstChild.style.transform = `scaleX(${clamp(z.hp / z.maxHp, 0, 1)})`;
    }
  if (BR()) while (K.children.length > n) K.lastChild.remove();
  // pointer to the closest player when nobody is in sight, so nobody wanders around lost
  if (isHunt()) return;
  const N = $('near');
  let show = false;
  if (BR() && !isHunt() && G.state === 'play' && !gone() && H > 0) {
    let b = null,
      bd = 1e9;
    for (const z of bots) {
      if (z.dead) continue;
      const d = Math.hypot(z.x - pl.x, z.z - pl.z);
      if (d < bd) {
        bd = d;
        b = z;
      }
    }
    const seen = bots.some((z) => !z.dead && z.vis && z.d < 85);
    marksTick.q = seen ? 0 : (marksTick.q || 0) + 1;
    if (b && !seen && marksTick.q > (H === 2 ? 90 : 420)) {
      show = true;
      const a = Math.atan2(b.x - pl.x, -(b.z - pl.z)) + pl.yaw;
      $('nearA').style.transform = `rotate(${a}rad)`;
      const t = `Nearest player ${Math.round(bd / 5) * 5} m`;
      if (N.t !== t) {
        N.t = t;
        $('nearT').textContent = t;
      }
    }
  }
  if (N.hidden === show) N.hidden = !show;
}
// gentle pull towards a visible enemy near the crosshair (touch only)
function aimPull(dt, moving) {
  if (!TOUCH || !opt.assist || G.state !== 'play' || gone() || !camF) return;
  const H = helpLv(),
    ads = gun.ads > 0.5,
    cone = [0.045, 0.085, 0.15][H] * (ads ? 0.45 : 1),
    c = camF;
  let b = null,
    bs = 1e9;
  for (const z of foes()) {
    if (z.dead || !z.vis || z.d > (ads ? 100 : 60)) continue;
    const p = z.J && z.J[2] ? [z.J[2][0], z.J[2][1] + 0.12, z.J[2][2]] : [z.x, z.y + 1.2, z.z],
      [a, d] = angTo(p, c),
      lim = Math.max(cone, 0.45 / d);
    if (a < lim && a + d * 0.0008 < bs) {
      bs = a + d * 0.0008;
      b = p;
    }
  }
  if (!b || !(moving || gun.trig)) return;
  const dx = b[0] - c.pos[0],
    dy = b[1] - c.pos[1],
    dz = b[2] - c.pos[2];
  let y = Math.atan2(-dx, -dz) - (pl.yaw + gun.ry);
  y = Math.atan2(Math.sin(y), Math.cos(y));
  const p = Math.atan2(dy, Math.hypot(dx, dz)) - (pl.pitch + gun.rp),
    k = 1 - Math.exp(-dt * ([1.1, 3, 5.5][H] + (gun.trig ? [1, 2.5, 5][H] : 0)));
  pl.yaw += y * k;
  pl.pitch = clamp(pl.pitch + p * k, -1.45, 1.45);
}
const fatShot = () => (TOUCH ? [0.015, 0.05, 0.1][helpLv()] : [0, 0.015, 0.04][helpLv()]);
