// Everything sent between players, and the checks on what arrives.
'use strict';

function netSure(p, m) {
  switch (m.k) {
    case 'hi': {
      const first = !p.open;
      p.name = cleanName(m.n) || 'Player';
      p.rank = num(m.r, 1, 1e6);
      p.kills = num(m.kl, 0, 255);
      p.deaths = num(m.d, 0, 255);
      p.open = true;
      if (p.body) p.body.name = p.name;
      if (net.busy) {
        net.busy = false;
        clearTimeout(net.to);
      }
      if (first) {
        snd.pick();
        if (isNet() && G.state === 'play') {
          line(p.name + ' joined');
          netBodyFor(p);
        } else if (m.round && (!net.round || leftS() <= 0))
          startNet(m.round.a, num(m.round.left, 1, NET.time));
      }
      if (!isLeader() && net.door) {
        net.door.close();
        net.door = null;
      }
      lobby();
      break;
    }
    case 'start':
      if (p.open && p.rank === leader().rank && !isLeader()) startNet(m.a, num(m.left, 10, NET.time));
      break;
    case 'hit':
      netHurt(p, m);
      break;
    case 'die':
      netDied(p, m);
      break;
    case 'gas': {
      const g = W.gas[num(m.i, 0, W.gas.length - 1) | 0];
      if (isNet() && G.state === 'play' && g && !g.hide) {
        explode(g, p.body || undefined);
      }
      break;
    }
    case 'sum':
      p.kills = num(m.kl, 0, 255);
      p.deaths = num(m.d, 0, 255);
      break;
    case 'bye':
      netDrop(p, true);
  }
}

// ---- fast packets: 0 = where I am, 1 = ping, 2 = pong
const AB = new ArrayBuffer(29),
  DV = new DataView(AB),
  i16 = (v) => clamp(Math.round(v), -32767, 32767),
  wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function netState() {
  const D = DV;
  D.setUint8(0, 0);
  D.setFloat64(1, nowMs());
  D.setInt16(9, i16(pl.x * 100));
  D.setInt16(11, i16(pl.y * 100));
  D.setInt16(13, i16(pl.z * 100));
  D.setInt16(15, i16(wrapA(pl.yaw + Math.PI) * 10000));
  D.setInt16(17, i16(clamp(pl.pitch + gun.rp, -1.5, 1.5) * 10000));
  D.setInt8(19, clamp(Math.round(pl.vx * 12), -127, 127));
  D.setInt8(20, clamp(Math.round(pl.vz * 12), -127, 127));
  D.setUint8(
    21,
    (pl.crouch > 0.5 ? 1 : 0) |
      (pl.down > 0 ? 2 : 0) |
      (gun.rel > 0 ? 4 : 0) |
      (pl.heal > 0 ? 8 : 0) |
      (pl.run > 0.5 ? 16 : 0) |
      (net.menu ? 32 : 0) |
      (pl.safe > 0 ? 64 : 0),
  );
  D.setUint8(22, clamp(Math.ceil(pl.hp), 0, 100));
  D.setUint8(23, net.shots & 255);
  D.setUint8(24, net.kills & 255);
  D.setUint8(25, net.deaths & 255);
  D.setUint8(26, net.ep & 255);
  D.setUint16(27, 0);
  return AB;
}
function netFast(p, ab) {
  const D = new DataView(ab);
  if (ab.byteLength < 9) return;
  const k = D.getUint8(0),
    t = D.getFloat64(1),
    now = nowMs();
  if (!Number.isFinite(t)) return;
  if (k === 1) {
    D.setUint8(0, 2);
    if (p.fast.readyState === 'open') p.fast.send(ab);
    return;
  }
  if (k === 2) {
    const r = clamp(now - t, 0, 3000);
    p.ping = p.ping ? p.ping * 0.8 + r * 0.2 : r;
    return;
  }
  if (k !== 0 || ab.byteLength < 27) return;
  // learn the other phone's clock from its quickest packets; the spread of the rest is the jitter
  const o = now - t;
  p.snap = now;
  if (now - p.mt > 2500) {
    p.mt = now;
    p.m1 = p.m0;
    p.m0 = o;
  }
  p.m0 = Math.min(p.m0, o);
  p.off = Math.min(p.m0, p.m1);
  p.jit += (Math.min(300, o - p.off) - p.jit) * (o - p.off > p.jit ? 0.25 : 0.02);
  const s = {
    t,
    x: D.getInt16(9) / 100,
    y: D.getInt16(11) / 100,
    z: D.getInt16(13) / 100,
    yaw: D.getInt16(15) / 10000,
    pit: D.getInt16(17) / 10000,
    vx: D.getInt8(19) / 12,
    vz: D.getInt8(20) / 12,
    f: D.getUint8(21),
    hp: D.getUint8(22),
    n: D.getUint8(23),
    ep: D.getUint8(26),
  };
  s.x = clamp(s.x, -LIM.x, LIM.x);
  s.z = clamp(s.z, LIM.z0, LIM.z1);
  const B = p.buf;
  let i = B.length;
  if (i && t - B[i - 1].t > 0 && t - B[i - 1].t < 400) p.iv += (t - B[i - 1].t - p.iv) * 0.08;
  while (i > 0 && B[i - 1].t > t) i--;
  if (i > 0 && B[i - 1].t === t) return;
  const newest = i === B.length;
  B.splice(i, 0, s);
  if (B.length > 40) B.shift();
  if (newest) {
    p.kills = D.getUint8(24);
    p.deaths = D.getUint8(25);
  }
}
setInterval(() => {
  if (!net.on) return;
  const b = new ArrayBuffer(9),
    D = new DataView(b);
  D.setUint8(0, 1);
  D.setFloat64(1, nowMs());
  const t = nowMs();
  for (const p of [...net.peers.values()]) {
    if (p.open && p.fast.readyState === 'open') p.fast.send(b);
    if (p.open ? t - p.seen > 25000 : t - p.t0 > 30000) netDrop(p);
  }
  if (net.started && !net.busy && isLeader()) openDoor();
  if (!$('lobby').hidden) lobby();
}, 1000);
