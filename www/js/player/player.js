// Movement, health, rifle and hits.
'use strict';

function reload() {
  if (gun.rel > 0 || gun.mag >= MAG || gun.res <= 0 || G.state !== 'play') return;
  gun.rel = gun.relD = gun.mag ? 2.15 : 2.5;
  gun.adsOn = false;
  gun.loaded = false;
  snd.reload(gun.relD);
  $('ads').classList.remove('on');
}
let camF = null;
function useMed() {
  if (G.state !== 'play' || gone() || pl.heal > 0 || pl.meds <= 0 || pl.hp >= 100 || gun.rel > 0) return;
  pl.heal = healTime();
  gun.adsOn = false;
  $('ads').classList.remove('on');
  snd.heal();
}
function airborne(dt) {
  const k = keys;
  const mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + stick[0],
    mz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + stick[1],
    s = opt.sens;
  pl.yaw -= look[0] * s;
  pl.pitch = clamp(pl.pitch - look[1] * s * (opt.invert ? -1 : 1), -1.45, 1.45);
  look[0] = look[1] = 0;
  const sy = Math.sin(pl.yaw),
    cy = Math.cos(pl.yaw),
    v = 9;
  pl.vx = damp(pl.vx, (mx * cy - mz * sy) * v, 1.6, dt);
  pl.vz = damp(pl.vz, (-mx * sy - mz * cy) * v, 1.6, dt);
  pl.x = clamp(pl.x + pl.vx * dt, -LIM.x + 3, LIM.x - 3);
  pl.z = clamp(pl.z + pl.vz * dt, LIM.z0 + 3, -12);
  pl.y -= dt * (k.Space || k.ShiftLeft || pl.duck ? 15 : 8.2);
  const g = floorAt(pl.x, pl.z, pl.y + 0.2, 0.3, 0.2);
  if (pl.y <= g + 0.05) {
    pl.y = g;
    pl.air = false;
    pl.ground = true;
    pl.vy = 0;
    pl.duck = false;
    $('duck').classList.remove('on');
    pushOut(pl, 0.32, pl.y, 1.75, 0.52);
    pl.camY = -0.3;
    gun.draw = 1;
    snd.step(true);
    gun.vkp += 1;
    say('Find ammo and stay alive', 'Houses, rooftops and galis hide the good stuff', 3);
    hudK = '';
  }
  pl.v = 0;
  pl.since += dt;
  E.canopy.hide = !pl.air;
  E.canopy.M = M4.chain(
    M4.tr(pl.x, pl.y + 6.6, pl.z),
    M4.ry(pl.yaw),
    M4.rz(-pl.vx * 0.012),
    M4.rx(Math.sin(E.time) * 0.03),
  );
  E.canopy.x = pl.x;
  E.canopy.z = pl.z;
  E.canopy.c = [pl.x, pl.y + 7, pl.z];
}
function player(dt) {
  if (pl.air) return airborne(dt);
  const k = keys;
  let mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + stick[0],
    mz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + stick[1];
  const l = Math.hypot(mx, mz);
  if (l > 1) {
    mx /= l;
    mz /= l;
  }
  const dead = G.state !== 'play' || pl.down > 0 || net.menu;
  if (dead) {
    mx = mz = 0;
  }
  const cr = k.KeyC || k.ControlLeft || pl.duck ? 1 : 0;
  pl.crouch = damp(pl.crouch, cr, 12, dt);
  const zoom = gun.ads > 0.6;
  const sprint =
    (k.ShiftLeft || k.ShiftRight || (TOUCH && stick[1] > 0.86)) &&
    mz > 0.5 &&
    !cr &&
    !gun.adsOn &&
    !gun.trig &&
    gun.rel <= 0;
  pl.run = damp(pl.run || 0, sprint ? 1 : 0, 9, dt);
  const s = opt.sens * (zoom ? 0.34 : gun.ads > 0.1 ? 0.6 : 1);
  let ax = look[0] * s,
    ay = look[1] * s * (opt.invert ? -1 : 1);
  look[0] = look[1] = 0;
  // gentle aim help on touch: slow down over a target
  const moving = Math.abs(ax) + Math.abs(ay) > 0.0004 || Math.hypot(mx, mz) > 0.2;
  if (TOUCH && opt.assist && !dead && camF) {
    const h = rayZ(camF.pos, camF.fwd, 45, 0.22);
    if (h && h.zone) {
      ax *= 0.55;
      ay *= 0.6;
    }
  }
  if (!dead) {
    pl.yaw -= ax;
    pl.pitch = clamp(pl.pitch - ay, -1.45, 1.45);
    aimPull(dt, moving);
  }
  const sp =
      (gun.ads > 0.5 ? 1.9 : sprint ? 6.4 : 4.1) *
      (cr ? 0.55 : 1) *
      (pl.heal > 0 ? 0.5 : 1) *
      (isHunt() ? pl.fast : 1),
    sy = Math.sin(pl.yaw),
    cy = Math.cos(pl.yaw),
    wx = (mx * cy - mz * sy) * sp,
    wz = (-mx * sy - mz * cy) * sp,
    acc = pl.ground ? 11 : 2.5;
  pl.vx = damp(pl.vx, wx, acc, dt);
  pl.vz = damp(pl.vz, wz, acc, dt);
  const n = Math.ceil((Math.hypot(pl.vx, pl.vz) * dt) / 0.15) || 1;
  for (let i = 0; i < n; i++) {
    const X = pl.x + (pl.vx * dt) / n,
      Z = pl.z + (pl.vz * dt) / n;
    if (ground(X, pl.z) - pl.y < 0.62) pl.x = X;
    else pl.vx *= 0.5;
    if (ground(pl.x, Z) - pl.y < 0.62) pl.z = Z;
    else pl.vz *= 0.5;
    pushOut(pl, 0.32, pl.y, 1.75, 0.52);
    pl.x = clamp(pl.x, -LIM.x, LIM.x);
    pl.z = clamp(pl.z, LIM.z0, LIM.z1);
    const g = floorAt(pl.x, pl.z, pl.y, 0.55, 0.16);
    if (pl.ground && g > pl.y && g - pl.y < 0.6) {
      pl.camY -= g - pl.y;
      pl.y = g;
    } else if (pl.ground && pl.y - g < 0.65 && g < pl.y) {
      pl.camY -= g - pl.y;
      pl.y = g;
    }
  }
  if ((k.Space || pl.jump) && pl.ground && !dead) {
    pl.vy = 5;
    pl.ground = false;
  }
  pl.jump = false;
  if (!pl.ground || floorAt(pl.x, pl.z, pl.y, 0.05, 0.16) < pl.y - 0.05) {
    pl.ground = false;
    pl.vy -= 14.5 * dt;
    pl.y += pl.vy * dt;
    const g = floorAt(pl.x, pl.z, pl.y + 0.12, 0.2, 0.16);
    if (pl.y <= g && pl.vy <= 0) {
      if (pl.vy < -5) {
        gun.vkp -= pl.vy * 0.12;
        snd.step(true);
      }
      pl.camY -= clamp(-pl.vy * 0.02, 0, 0.22);
      pl.y = g;
      pl.vy = 0;
      pl.ground = true;
    }
  }
  pl.camY = damp(pl.camY, 0, 11, dt);
  const v = Math.hypot(pl.vx, pl.vz);
  if (pl.ground) {
    gun.bob += v * dt * (sprint ? 1.62 : 1.95);
    const st = Math.floor(gun.bob / Math.PI);
    if (st !== pl.step && v > 1) {
      pl.step = st;
      snd.step(sprint);
      if (BR()) noise('you', pl, 'step', cr ? 6 : sprint ? 40 : 18);
    }
  }
  pl.v = v;
  pl.since += dt;
  if (!dead && !pl.out && pl.since > 6 && pl.hp < (BR() ? (helpLv() === 2 ? 60 : 30) : 50)) {
    pl.hp = Math.min(50, pl.hp + dt * 5);
    hudK = '';
  }
  pl.hurt = Math.max(0, pl.hurt - dt * 0.9);
  pl.shake = Math.max(0, pl.shake - dt * 1.7);
  if (!dead && pl.hp < 30) {
    pl.beat = (pl.beat || 0) - dt;
    if (pl.beat < 0) {
      pl.beat = 0.95;
      snd.beat();
    }
  }
  for (const c of W.crates)
    if (!c.hide) {
      if (
        !dead &&
        Math.hypot(c.x - pl.x, c.z - pl.z) < 1.25 &&
        Math.abs(c.y - pl.y) < 1.4 &&
        (c.kind === 'ammo'
          ? gun.res < 270
          : c.kind === 'armor'
            ? pl.armor < 95
            : BR()
              ? pl.meds < 5
              : pl.hp < 100)
      ) {
        c.hide = true;
        snd.pick();
        if (c.kind === 'ammo') {
          const n = loot().per;
          gun.res = Math.min(270, gun.res + n);
          feed('Ammo +' + n, 10);
        } else if (c.kind === 'armor') {
          pl.armor = 100;
          feed('Armour', 10);
        } else if (BR()) {
          pl.meds++;
          feed('Medkit', 10);
        } else {
          pl.hp = Math.min(100, pl.hp + 45);
          feed('Health +45', 10);
        }
        G.score += 10;
        $('hit').className = '';
        hudK = '';
      }
    }
  if (pl.heal > 0) {
    pl.heal -= dt;
    if (gun.trig) pl.heal = 0;
    else if (pl.heal <= 0) {
      pl.heal = 0;
      pl.meds--;
      pl.hp = Math.min(100, pl.hp + 60);
      snd.pick();
      hudK = '';
    }
  }
  if (pl.down > 0 || (dead && G.state === 'over' && !G.won && !isHunt())) {
    pl.die = Math.min(1, (pl.die || 0) + dt * 1.5);
  } else pl.die = 0;
}
function weapon(dt) {
  const g = gun;
  g.cd -= dt;
  g.draw = Math.max(0, g.draw - dt * 2);
  const want = g.adsOn && g.rel <= 0 && (pl.run || 0) < 0.4 && G.state === 'play' ? 1 : 0;
  g.ads = want ? Math.min(1, g.ads + dt / 0.2) : Math.max(0, g.ads - dt / 0.17);
  let trig = fireHeld;
  if (TOUCH && opt.auto && !trig && G.state === 'play' && camF) {
    const h = rayZ(camF.pos, camF.fwd, gun.ads > 0.5 ? 90 : 55, 0.05 + fatShot() * 0.6);
    if (h) {
      const w = rayW(camF.pos, camF.fwd, h.t);
      if (!w) trig = true;
    }
  }
  if (G.state !== 'play' || gone() || net.menu) trig = false;
  const edge = trig && !g.trig;
  g.trig = trig;
  if (g.rel > 0) {
    g.rel -= dt;
    const u = 1 - g.rel / g.relD;
    if (!g.loaded && u > 0.68) {
      g.loaded = true;
      const n = Math.min(MAG - g.mag, g.res);
      g.mag += n;
      g.res -= n;
      hudK = '';
    }
    if (g.rel <= 0) g.rel = 0;
  } else if (trig && g.cd <= 0 && g.draw <= 0 && (!g.semi || edge)) {
    if (g.mag > 0) shoot();
    else if (edge || !g.dryT) {
      snd.dry();
      g.dryT = 1;
      reload();
    }
  }
  if (!trig) g.dryT = 0;
  g.spr = Math.max(0, g.spr - dt * (trig ? 1.2 : 5));
  const kr = trig && g.mag ? 2.2 : 8.5;
  const a = g.rp * (1 - Math.exp(-kr * dt)),
    b = g.ry * (1 - Math.exp(-kr * dt));
  g.rp -= a;
  g.ry -= b;
  // springs for the rifle model
  const sp = (p, v, k, c) => {
    g[v] += (-g[p] * k - g[v] * c) * dt;
    g[p] += g[v] * dt;
  };
  const st = dt > 0.02 ? 2 : 1;
  for (let i = 0; i < st; i++) {
    dt /= st;
    sp('kp', 'vkp', 260, 21);
    sp('ky', 'vky', 220, 19);
    sp('kz', 'vkz', 420, 27);
    dt *= st;
  }
  g.flash = Math.max(0, g.flash - dt * 22);
}
function shoot() {
  const g = gun,
    c = camF;
  net.shots++;
  g.mag--;
  g.cd = 60 / 720;
  G.shots++;
  if (BR()) noise('you', pl, 'shot', 150);
  pl.heal = 0;
  g.side = -g.side;
  const sprd = mix(
      0.017 + pl.v * 0.0035 + g.spr * 0.022 + (pl.ground ? 0 : 0.03),
      0.0011 + g.spr * 0.0022,
      g.ads,
    ),
    a = rnd(6.283),
    q = Math.sqrt(Math.random()) * sprd,
    u = Math.cos(a) * q,
    v = Math.sin(a) * q,
    d = norm([0, 1, 2].map((i) => c.fwd[i] + c.R[0][i] * u + c.R[1][i] * v));
  g.spr = Math.min(1, g.spr + 0.13);
  const pat = clamp(g.spr, 0, 1),
    kick = mix(0.0125, 0.0062, g.ads);
  g.rp += kick * (1 + 0.4 * Math.random());
  g.ry += (Math.random() - 0.5 + Math.sin(G.shots * 0.55) * 0.42) * kick * (0.55 + pat * 0.6);
  g.vkz += 1.15;
  g.vkp += mix(1.5, 0.35, g.ads);
  g.vky += rnd(-0.7, 0.7) * (1 - g.ads * 0.7);
  g.flash = 1;
  pl.shake = Math.max(pl.shake, 0.1);
  snd.shot();
  snd.shell();
  buzz(12);
  const mz = worldGun(MUZ);
  flashL = [...mz, 1];
  let o = c.pos.slice(),
    max = 160,
    thru = 2,
    end = null,
    hitAny = false;
  while (thru-- > 0) {
    const w = rayW(o, d, max),
      z = rayZ(o, d, w ? w.t : max, fatShot());
    if (z) {
      hitAny = true;
      const p = [o[0] + d[0] * z.t, o[1] + d[1] * z.t, o[2] + d[2] * z.t],
        hd = z.zone === 'head';
      blood(p, d, hd ? 12 : 7);
      snd.flesh(p[0], p[2]);
      snd.hit(hd);
      const was = z.z.dead;
      hurtZ(
        z.z,
        (hd ? 118 : z.zone === 'limb' ? 21 : 35) * (thru ? 1 : 0.55) * (isHunt() ? pl.pow : 1),
        d,
        hd,
      );
      if (!was && !z.z.dead) {
        const h = $('hit');
        h.className = '';
        void h.offsetWidth;
        h.className = hd ? 'h' : 'b';
      }
      end = p;
      if (!z.z.dead) break;
      o = [p[0] + d[0] * 0.4, p[1] + d[1] * 0.4, p[2] + d[2] * 0.4];
      max -= z.t;
    } else {
      if (w) {
        end = w.p;
        if (w.b && w.b.gas) {
          w.b.gas.hp -= 35;
          impact(w.p, w.n, 'metal');
          if (w.b.gas.hp <= 0) {
            hitAny = true;
            explode(w.b.gas, you);
          }
        } else impact(w.p, w.n, w.mat);
        snd.impact(w.p[0], w.p[2], w.mat);
      } else end = [o[0] + d[0] * 90, o[1] + d[1] * 90, o[2] + d[2] * 90];
      break;
    }
  }
  if (hitAny) G.hits++;
  if (G.shots % 2 === 0 || Math.random() < 0.3) {
    const f = [mz[0], mz[1], mz[2]],
      e = end,
      L = Math.hypot(e[0] - f[0], e[1] - f[1], e[2] - f[2]);
    if (L > 5) tracers.push({ f, d: norm([e[0] - f[0], e[1] - f[1], e[2] - f[2]]), L, t: 0 });
  }
  const w = worldGun(PORT).map((v, i) => v + c.fwd[i] * 0.22),
    r = c.R;
  shells.push({
    p: w,
    v: [0, 1, 2].map(
      (i) =>
        r[0][i] * rnd(1.7, 2.7) +
        r[1][i] * rnd(1.3, 2.1) -
        c.fwd[i] * rnd(-0.2, 0.7) +
        (i === 0 ? pl.vx : i === 2 ? pl.vz : 0),
    ),
    a: [rnd(6), rnd(6), rnd(6)],
    w: [rnd(-22, 22), rnd(-22, 22), rnd(-22, 22)],
    t: 0,
  });
  if (shells.length > 26) shells.shift();
  for (let i = 0; i < 2; i++)
    part({
      x: mz[0],
      y: mz[1],
      z: mz[2],
      vx: c.fwd[0] * rnd(1, 3) + pl.vx,
      vy: c.fwd[1] * 2 + rnd(0.1, 0.5),
      vz: c.fwd[2] * rnd(1, 3) + pl.vz,
      g: -0.4,
      dr: 4,
      l: rnd(0.35, 0.8),
      s0: 0.04,
      s1: rnd(0.2, 0.42),
      r: 0.62,
      gc: 0.55,
      b: 0.47,
      a: 0.13,
    });
  hudK = '';
}
