// The shrinking circle.
'use strict';

function pickNext() {
  const z = zone,
    r = z.radius < 14 ? 0 : z.radius * 0.58;
  let x = z.x,
    y = z.z,
    ok = false;
  // the next circle always fits inside this one, on open ground you can walk to
  for (let i = 0; i < 200 && !ok; i++) {
    const a = rnd(6.283),
      o = (z.radius - r) * Math.sqrt(Math.random()) * (i < 120 ? 0.85 : 0.5);
    x = z.x + Math.sin(a) * o;
    y = z.z + Math.cos(a) * o;
    const c = cell(x, y);
    ok = Math.abs(x) < 118 && y < -52 && y > -262 && c >= 0 && !W.block[c] && !W.dead[c];
  }
  if (!ok) {
    x = clamp(z.x, -118, 118);
    y = clamp(z.z, -262, -52);
  }
  z.next = { x, z: y, radius: r };
}
function zoneTick(dt) {
  const z = zone;
  if (!z.on) return;
  z.shrinkStartsIn -= dt;
  if (z.shrinkStartsIn <= 0) {
    if (!z.from) {
      z.from = { x: z.x, z: z.z, radius: z.radius };
      say('Zone is closing', '', 1.8);
      snd.wave();
    }
    const t = Math.min(1, -z.shrinkStartsIn / z.shrinkDuration);
    for (const k of ['x', 'z', 'radius']) z[k] = mix(z.from[k], z.next[k], t);
    if (t === 1) {
      z.from = null;
      z.shrinkStartsIn = 36;
      z.shrinkDuration = 28;
      z.dps *= MODE[G.mode].zg;
      pickNext();
      placeBanks();
    }
  }
  if (G.state === 'play' && !gone()) {
    const out = Math.hypot(pl.x - z.x, pl.z - z.z) > z.radius;
    pl.out = out;
    if (out) {
      pl.zt = (pl.zt || 0) + dt;
      pl.hp -= z.dps * dt;
      pl.since = 0;
      if (pl.zt > 0.9) {
        pl.zt = 0;
        snd.hurt();
        pl.hurt = Math.min(1, pl.hurt + 0.3);
        hudK = '';
      }
      if (pl.hp <= 0) {
        pl.hp = 0;
        pl.killer = 'the zone';
        over();
      }
    }
  }
}
