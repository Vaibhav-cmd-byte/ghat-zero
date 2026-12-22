// The "what now" line and the gold trail.
'use strict';

let goalP = null;
function goalNow() {
  const D = (p) => Math.hypot(p.x - pl.x, p.z - pl.z),
    g = hunt.gd,
    s = storyAt().p,
    near = () => au.pts.reduce((a, b) => (!a || D(b) < D(a) ? b : a), null);
  if (g) {
    if (g.s === 1) return { p: au.pts[0], t: s ? s.n : 'The light', trail: 1 };
    if (g.s === 2 && !g.z.dead) return { p: g.z, t: 'The infected' };
    if (g.s === 3 && !g.b.dead) return { p: g.b, t: 'Take his Aura' };
    if (g.s === 4) return { p: near(), t: s ? 'Back to ' + s.n : 'Bank it', trail: 1 };
    return null;
  }
  if (pl.down > 0) return null;
  const b = near(),
    L = hunt.lead;
  if (pl.out) return { p: { x: zone.x, z: zone.z }, t: 'Get back in the circle', trail: 1 };
  if (b && au.carry >= 90) return { p: b, t: `They all want you! ${s ? s.n : 'Light'}`, trail: 1, hot: 1 };
  if (b && (au.carry >= 40 || (au.carry > 0 && hunt.t < 24)))
    return { p: b, t: s ? `Bring ${au.carry} to ${s.n}` : `Bank ${au.carry}`, trail: 1 };
  const h = hunt.thief;
  if (h && !h.dead && h.carry >= 20) return { p: h, t: `Get it back: ${h.name} has ${h.carry}`, hot: 1 };
  if (L && L !== you && !L.dead) return { p: L, t: `Take ${L.name}'s ${L.carry} Aura` };
  let k = null;
  for (const o of bots) if (!o.dead && (!k || D(o) < D(k))) k = o;
  return k ? { p: k, t: 'Hunt ' + k.name } : null;
}
function goalHud(dt) {
  const N = $('near');
  goalP = isHunt() && G.state === 'play' && !gone() && !mapBig ? goalNow() : null;
  if (N.hidden === !!goalP) N.hidden = !goalP;
  if (!goalP) return;
  const g = goalP,
    d = Math.hypot(g.p.x - pl.x, g.p.z - pl.z);
  $('nearA').style.transform = `rotate(${Math.atan2(g.p.x - pl.x, -(g.p.z - pl.z)) + pl.yaw}rad)`;
  const t = `${g.t}${d > 3 ? `, ${Math.round(d)} m` : ''}`;
  if (N.t !== t) {
    N.t = t;
    $('nearT').textContent = t;
  }
  N.classList.toggle('hot', !!g.hot);
  const T = goalHud;
  if (!g.trail || d < 3.2) {
    T.path = null;
    return;
  }
  if (!T.path || (T.t = (T.t || 0) - dt) <= 0) {
    T.t = 0.7;
    const q = [
        { x: pl.x, z: pl.z },
        ...(findPath(pl.x, pl.z, g.p.x, g.p.z, 9000) || [{ x: g.p.x, z: g.p.z }]),
      ],
      o = [];
    let r = 1.6;
    for (let i = 1; i < q.length && o.length < 22; i++) {
      const a = q[i - 1],
        b = q[i],
        l = Math.hypot(b.x - a.x, b.z - a.z);
      for (; r < l && o.length < 22; r += 0.75)
        o.push([a.x + ((b.x - a.x) * r) / l, a.z + ((b.z - a.z) * r) / l]);
      r -= l;
    }
    T.path = o;
  }
  if ((T.e = (T.e || 0) - dt) <= 0 && T.path.length) {
    T.e = 0.032;
    T.i = ((T.i || 0) + 1) % T.path.length;
    const [x, z] = T.path[T.i];
    part({
      x,
      y: floorAt(x, z, pl.y + 0.6, 0.8) + 0.12,
      z,
      vy: 0.12,
      dr: 0.4,
      l: 0.95,
      s0: 0.1,
      s1: 0.03,
      r: 8,
      gc: 4.6,
      b: 1,
      a: 0.85,
      k: 2,
    });
  }
}
