// Who hit whom.
'use strict';

function netHit(b, dmg, d, head) {
  const p = b.net;
  if (b.dead || !p || !p.open) return;
  b.st = Math.min(1, b.st + 0.4);
  b.hx = -(d[0] * Math.cos(b.yaw) - d[2] * Math.sin(b.yaw));
  b.hz = d[0] * Math.sin(b.yaw) + d[2] * Math.cos(b.yaw);
  b.pd = d;
  if (b.safe) return;
  netSend(p, {
    k: 'hit',
    d: Math.round(head ? 50 : dmg * 0.66),
    h: head ? 1 : 0,
    e: p.epS,
    x: +b.x.toFixed(1),
    z: +b.z.toFixed(1),
  });
}
function netHurt(p, m) {
  if (!isNet() || G.state !== 'play' || gone() || pl.safe > 0 || !p.body || m.e !== (net.ep & 255)) return;
  const t = nowMs();
  p.hw = (p.hw || []).filter((x) => t - x < 1000);
  if (p.hw.length >= 16) return;
  /* nobody fires faster than this rifle */ p.hw.push(t);
  if (!(Math.hypot(num(m.x, -999, 999) - pl.x, num(m.z, -999, 999) - pl.z) < 9)) return;
  /* they shot at somewhere I have not been lately */ net.lastBy = p.id;
  net.lastT = t;
  net.lastH = !!m.h;
  hurtP(num(m.d, 1, 60), p.body.x, p.body.z, p.name);
}
function netDown() {
  if (pl.down > 0) return;
  const by = net.lastBy && nowMs() - net.lastT < 8000 ? net.peers.get(net.lastBy) : null;
  net.deaths++;
  pl.hp = 0;
  pl.down = 3;
  gun.adsOn = false;
  fireHeld = false;
  $('ads').classList.remove('on');
  netAll({ k: 'die', by: by ? by.id : '', h: net.lastH ? 1 : 0 });
  net.lastBy = null;
  say('Down', by ? `${by.name} got you` : pl.killer ? `Taken out by ${pl.killer}` : '', 2.4);
  hudK = '';
  net.sendT = 0;
}
function netDied(p, m) {
  if (!isNet()) return;
  if (p.body && !p.body.dead) {
    netFall(p.body);
  }
  if (m.by === net.id) {
    if (G.state !== 'play' && !net.over) return;
    net.kills++;
    G.kills++;
    if (m.h) G.heads++;
    gun.res = Math.min(270, gun.res + 30);
    snd.kill();
    feed((m.h ? 'Headshot: ' : 'You took out ') + p.name, 1);
    killCard(p.name, [[m.h ? 'Headshot' : 'Kill', 1]]);
    hudK = '';
  } else {
    const k = net.peers.get(m.by);
    line(k ? `${k.name} took out ${p.name}` : p.name + ' went down');
  }
}
