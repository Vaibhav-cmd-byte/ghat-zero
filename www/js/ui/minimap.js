// The map in the corner and full screen.
'use strict';

let mapC = null,
  mapBig = false,
  mapT = 0;
function bakeMap() {
  const S = 2,
    c = (mapC = document.createElement('canvas'));
  c.width = 640;
  c.height = 640;
  const x = c.getContext('2d'),
    X = (v) => (v + 160) * S,
    Z = (v) => (-v + 16) * S;
  /* north (river) up */ const F = (a, b, w, h, f) => {
    x.fillStyle = f;
    x.fillRect(X(a), Z(b), w * S, h * S);
  };
  F(-160, 16, 320, 320, '#a88d63');
  F(-160, 16, 320, 20, '#4d6a6a');
  F(-160, -4, 320, 37, '#c9ab77');
  F(-160, -57, 320, 4, '#5f564c');
  F(-160, -70, 320, 8, '#8a7250');
  F(-160, -130.5, 320, 9, '#5b5652');
  F(79.5, -139, 9, 147, '#5b5652');
  F(21, -245, 46, 34, '#8d877c');
  for (const g of W.grass) {
    x.fillStyle = '#7c8a45';
    x.beginPath();
    x.arc(X(g.x), Z(g.z), g.r * S, 0, 7);
    x.fill();
  }
  for (const b of W.boxes) {
    if (b.gas || b.y1 - ground(b.x, b.z) < 1.3 || b.y0 > ground(b.x, b.z) + 2) continue;
    x.save();
    x.translate(X(b.x), Z(b.z));
    x.rotate(b.big || b.hx > 3 ? -Math.atan2(b.s, b.c) * -1 : 0);
    x.fillStyle = b.big ? '#5a3324' : b.mat === 'metal' ? '#6d5a72' : '#6b4a34';
    x.fillRect(-b.hx * S, -b.hz * S, b.hx * 2 * S, b.hz * 2 * S);
    x.restore();
  }
}
function drawMap(dt) {
  mapT -= dt;
  if (mapT > 0) return;
  mapT = 0.09;
  const c = $('map'),
    d = Math.min(2, devicePixelRatio || 1),
    w = c.clientWidth,
    h = c.clientHeight;
  if (!w) return;
  if (c.width !== Math.round(w * d)) {
    c.width = Math.round(w * d);
    c.height = Math.round(h * d);
  }
  const x = c.getContext('2d');
  x.setTransform(d, 0, 0, d, 0, 0);
  x.fillStyle = '#3d2c20';
  x.fillRect(0, 0, w, h);
  const k = mapBig ? w / 320 : w / 130,
    cx = mapBig ? 0 : pl.x,
    cz = mapBig ? -144 : pl.z,
    X = (v) => w / 2 + (v - cx) * k,
    Z = (v) => h / 2 - (v - cz) * k;
  x.drawImage(mapC, X(-160), Z(16), 320 * k, 320 * k);
  if (zone.on) {
    x.save();
    x.beginPath();
    x.rect(0, 0, w, h);
    x.arc(X(zone.x), Z(zone.z), Math.max(0.1, zone.radius * k), 0, 6.3, true);
    x.fillStyle = '#c81f1c55';
    x.fill();
    x.restore();
    x.lineWidth = 2;
    x.strokeStyle = '#ff5a40';
    x.beginPath();
    x.arc(X(zone.x), Z(zone.z), Math.max(0.1, zone.radius * k), 0, 6.3);
    x.stroke();
    if (zone.next) {
      x.strokeStyle = '#fff';
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(X(zone.next.x), Z(zone.next.z), Math.max(2, zone.next.radius * k), 0, 6.3);
      x.stroke();
      if (!mapBig && Math.hypot(pl.x - zone.next.x, pl.z - zone.next.z) > zone.next.radius) {
        x.setLineDash([4, 4]);
        x.beginPath();
        x.moveTo(w / 2, h / 2);
        x.lineTo(X(zone.next.x), Z(zone.next.z));
        x.stroke();
        x.setLineDash([]);
      }
    }
  }
  for (const s of shots) {
    x.fillStyle = `rgba(255,60,40,${Math.min(1, s.t)})`;
    x.beginPath();
    x.arc(clamp(X(s.x), 5, w - 5), clamp(Z(s.z), 5, h - 5), 4, 0, 7);
    x.fill();
  }
  for (const p of au.pts) {
    const a = X(p.x),
      b = Z(p.z);
    x.save();
    x.translate(clamp(a, 7, w - 7), clamp(b, 7, h - 7));
    x.rotate(0.785);
    x.fillStyle = '#ffc23d';
    x.strokeStyle = '#2a1710';
    x.lineWidth = 1.5;
    x.fillRect(-4.5, -4.5, 9, 9);
    x.strokeRect(-4.5, -4.5, 9, 9);
    x.restore();
  }
  if (isHunt() && au.pts[0]) {
    const p = au.pts[0],
      a = clamp(X(p.x), 9, w - 9),
      b = clamp(Z(p.z), 9, h - 9),
      t = 'BANK';
    x.fillStyle = '#ffc23d';
    x.beginPath();
    x.arc(a, b, 7 + Math.sin(E.time * 4) * 1.2, 0, 7);
    x.fill();
    x.lineWidth = 2;
    x.strokeStyle = '#2a1710';
    x.stroke();
    x.font = `600 ${mapBig ? 16 : 13}px Mukta,sans-serif`;
    x.textAlign = 'center';
    const tw = x.measureText(t).width / 2 + 3,
      ty = b > h - 26 ? b - 13 : b + 21,
      tx = clamp(a, tw, w - tw);
    x.lineWidth = 3.5;
    x.strokeText(t, tx, ty);
    x.fillStyle = '#fff';
    x.fillText(t, tx, ty);
    x.textAlign = 'start';
  }
  for (const b of bots)
    if (!b.dead && (b.spot > 0 || (isHunt() && b.carry >= 40))) {
      x.fillStyle = isHunt() && b.carry >= 40 ? '#ffc23d' : '#ff6a3a';
      x.beginPath();
      x.arc(X(b.x), Z(b.z), 4.5, 0, 7);
      x.fill();
    }
  if (!mapBig)
    for (const l of W.pool)
      if (!l.hide && Math.hypot(l.x - pl.x, l.z - pl.z) < 16) {
        x.fillStyle = l.kind === 'ammo' ? '#ffd069' : l.kind === 'med' ? '#fff' : '#9cc7ff';
        x.fillRect(X(l.x) - 2, Z(l.z) - 2, 4, 4);
      }
  x.save();
  x.translate(X(pl.x), Z(pl.z));
  x.rotate(-pl.yaw + Math.PI);
  x.fillStyle = '#fff';
  x.strokeStyle = '#2a1710';
  x.lineWidth = 1.5;
  x.beginPath();
  x.moveTo(0, -8);
  x.lineTo(5.5, 6);
  x.lineTo(0, 3);
  x.lineTo(-5.5, 6);
  x.closePath();
  x.fill();
  x.stroke();
  x.restore();
}
const auraLine = () =>
  au.banked || au.lost
    ? `Aura banked ${au.banked}${au.lost ? `, lost ${au.lost}` : ''}. Total ${au.total.toLocaleString()}`
    : `No Aura this time. Total ${au.total.toLocaleString()}`;
