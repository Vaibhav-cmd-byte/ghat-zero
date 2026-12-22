// HUD and screen switching.
'use strict';

function hud(dt) {
  if (msgT > 0) {
    msgT -= dt;
    if (msgT <= 0) $('msg').className = '';
  }
  const live = zs.filter((z) => !z.dead).length,
    k = [
      gun.mag,
      gun.res,
      Math.ceil(pl.hp),
      G.wave,
      G.score,
      live + G.toSpawn,
      au.carry,
      au.total,
      gun.semi,
      G.rest > 0,
      Math.ceil(pl.armor),
      pl.meds,
      bots.length && alive(),
    ].join();
  if (k !== hudK) {
    hudK = k;
    $('mag').textContent = gun.mag;
    $('mag').className = gun.mag <= 8 ? 'low' : '';
    $('res').textContent = gun.res;
    $('hp').textContent = Math.ceil(pl.hp);
    $('hpb').style.transform = `scaleX(${pl.hp / 100})`;
    $('life').className = pl.hp < 30 ? 'low' : '';
    $('arb').style.transform = `scaleX(${(pl.armor || 0) / 100})`;
    $('medN').textContent = pl.meds || 0;
    $('sc').textContent = BR() ? G.kills : G.score.toLocaleString();
    $('scL').textContent = BR() ? 'kills' : 'score';
    $('auC').textContent = au.carry;
    $('auT').textContent = au.total.toLocaleString();
    if (TOUCH) {
      $('rel').classList.toggle('hot', gun.mag <= 8 && gun.res > 0);
      $('med').classList.toggle('hot', pl.hp < 60 && pl.meds > 0);
      $('med').classList.toggle('off', !pl.meds);
    }
    if (isHunt() || isNet()) {
      $('wvR').textContent = '';
    } else if (BR()) {
      const n = G.state === 'over' && !G.won ? alive() : Math.max(0, alive() - 1);
      $('wv').textContent = n;
      $('wvL').textContent = '';
      $('wvR').textContent = n === 1 ? ' enemy left' : ' enemies left';
    } else {
      $('wvR').textContent = '';
      $('wvL').textContent = 'Wave ';
      $('wv').textContent = G.wave || 1;
      $('lf').textContent = G.rest > 0 ? 'Next wave soon' : live + G.toSpawn + ' left';
    }
    $('mode').textContent = gun.semi ? 'Semi' : 'Auto';
  }
  if (isNet()) {
    netHud();
    drawMap(dt);
  } else if (isHunt()) {
    huntHud();
    drawMap(dt);
  } else if (BR()) {
    const s = zone.shrinkStartsIn,
      t =
        s > 0
          ? `Zone closes in ${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
          : 'Zone closing',
      x = pl.out ? 'Outside the zone!' : t;
    if (hud.z !== x) {
      hud.z = x;
      $('lf').textContent = x;
      $('lf').className = pl.out ? 'low' : '';
    }
    drawMap(dt);
  }
  spotTick(dt);
  marksTick();
  huntCrown();
  if (isHunt()) goalHud(dt);
  auraTick(dt);
  tipTick(dt);
  if (opt.fps) {
    hud.f = (hud.f || 0) - dt;
    if (hud.f < 0) {
      hud.f = 0.5;
      $('fps').textContent = Math.round(E.fps || 0) + ' FPS';
    }
  }
  const H = pl.heal > 0 ? 1 - pl.heal / healTime() : au.hold / bankTime();
  if (hud.h !== H) {
    hud.h = H;
    $('progL').textContent = pl.heal > 0 ? 'Healing' : 'Banking Aura';
    $('prog').hidden = !H;
    $('progB').style.transform = `scaleX(${H})`;
  }
  const sp =
      ((0.017 + pl.v * 0.0035 + gun.spr * 0.022) * canvas.clientHeight) / (2 * Math.tan(camF.fov / 2)) + 3,
    x = $('cross');
  x.style.setProperty('--g', sp.toFixed(1) + 'px');
  x.style.opacity = pl.air || gun.ads > 0.35 || pl.run > 0.6 || gun.rel > 0 ? 0 : 1;
  const D = $('dirs');
  for (const d of pl.dirs) d.t -= dt;
  pl.dirs = pl.dirs.filter((d) => d.t > 0);
  while (D.children.length < pl.dirs.length) D.append(document.createElement('i'));
  while (D.children.length > pl.dirs.length) D.lastChild.remove();
  pl.dirs.forEach((d, i) => {
    const a = Math.atan2(d.x - pl.x, -(d.z - pl.z)) + pl.yaw;
    D.children[i].style.cssText = `transform:rotate(${a}rad);opacity:${Math.min(1, d.t)}`;
  });
  const K = $('marks');
  let n = 0;
  if (G.state === 'play' && !BR() && G.toSpawn <= 0 && live > 0 && live <= 3)
    for (const z of zs) {
      if (z.dead) continue;
      const w = innerWidth,
        h = innerHeight,
        p = [z.x, z.y + 2.05, z.z],
        m = camF.vp,
        cw = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15],
        q = M4.pt(m, p);
      let X = q[0] / Math.abs(cw),
        Y = q[1] / Math.abs(cw);
      if (cw < 0) {
        Y = -0.8;
        X = X > 0 ? 0.94 : -0.94;
      }
      X = clamp(X, -0.94, 0.94);
      Y = clamp(Y, -0.8, 0.85);
      let e = K.children[n];
      if (!e) {
        e = document.createElement('i');
        K.append(e);
      }
      e.style.transform = `translate(${(X * 0.5 + 0.5) * w}px,${(0.5 - Y * 0.5) * h}px)`;
      n++;
    }
  if (!BR()) while (K.children.length > n) K.lastChild.remove();
}
function show(id) {
  id = storyShow(id);
  if (id === 'menu' || id === 'aura') skinPanel();
  for (const e of document.querySelectorAll('.panel')) e.hidden = e.id !== id;
  document.body.classList.toggle('playing', !id);
  document.body.classList.toggle('br', G.sel !== 'waves');
  $('menu').scrollTop = 0;
}
