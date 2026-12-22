// In-page stress tests. Load the game, then call STRESS.loot(), .zone(), .play(profile, mode, n), .edge()
window.STRESS = (() => {
  const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? null,
    avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0),
    r1 = (x) => Math.round(x * 10) / 10;
  const quiet = (fn) => {
    const f = renderFrame,
      c = A.c;
    renderFrame = () => {};
    A.c = null;
    try {
      return fn();
    } finally {
      renderFrame = f;
      A.c = c;
    }
  };
  const begin = (m) => {
    G.sel = m;
    start();
    $('feed').innerHTML = '';
  };
  const plen = (x, z, p) => {
    let l = 0;
    for (const q of p) {
      l += Math.hypot(q.x - x, q.z - z);
      x = q.x;
      z = q.z;
    }
    return l;
  };
  function loot(n = 40) {
    return quiet(() => {
      const o = {};
      for (const m of ['easy', 'medium', 'hard']) {
        const c = { ammo: [], med: [], armor: [] },
          near = [],
          n40 = [],
          ind = [],
          bad = [];
        for (let i = 0; i < n; i++) {
          begin(m);
          const L = W.pool.filter((l) => !l.hide),
            px = pl.x,
            pz = pl.z;
          for (const k in c) c[k].push(L.filter((l) => l.kind === k).length);
          const am = L.filter((l) => l.kind === 'ammo').map((l) => Math.hypot(l.x - px, l.z - pz));
          near.push(Math.min(...am));
          n40.push(L.filter((l) => Math.hypot(l.x - px, l.z - pz) < 40).length);
          ind.push((L.filter((l) => l.y > ground(l.x, l.z) + 0.08).length / L.length) * 100);
          for (const l of L) {
            const p = findPath(px, pz, l.x, l.z, 60000);
            const up = l.y > ground(l.x, l.z) + 1;
            const e = p && (p.length ? p[p.length - 1] : { x: px, z: pz });
            if (!p || (!p.full && !up) || Math.hypot(e.x - l.x, e.z - l.z) > (up ? 14 : 1.6))
              bad.push([m, l.kind, r1(l.x), r1(l.y), r1(l.z)]);
          }
        }
        o[m] = {
          ammo: r1(avg(c.ammo)),
          med: r1(avg(c.med)),
          armor: r1(avg(c.armor)),
          nearestAmmo: Math.round(med(near)),
          within40m: r1(avg(n40)),
          insideHouses: Math.round(avg(ind)) + '%',
          unreachable: bad.length,
          ex: bad.slice(0, 6),
        };
      }
      return o;
    });
  }
  function zoneT(n = 40) {
    return quiet(() => {
      const o = {};
      for (const m of ['easy', 'medium', 'hard']) {
        const T = [],
          late = [],
          out = [],
          dps = [],
          ph = [],
          badC = [];
        let tight = 9;
        for (let i = 0; i < n; i++) {
          begin(m);
          let t = 0,
            phase = 0;
          for (let k = 0; k < 60000 && zone.radius > 0.5; k++) {
            if (!zone.from && zone._p !== zone.next) {
              zone._p = zone.next;
              phase++;
              const N = zone.next,
                c = cell(N.x, N.z);
              if (c < 0 || W.dead[c]) badC.push('dead');
              if (Math.hypot(N.x - zone.x, N.z - zone.z) + N.radius > zone.radius + 0.5) badC.push('outside');
              // worst walk: from eight points on the current edge into the next circle
              if (phase < 6)
                for (let a = 0; a < 8; a++) {
                  const s = openCell(
                    zone.x + Math.cos(a * 0.785) * zone.radius * 0.97,
                    zone.z + Math.sin(a * 0.785) * zone.radius * 0.97,
                    14,
                  );
                  if (s < 0) continue;
                  const p = cellPos(s),
                    q = findPath(p.x, p.z, N.x, N.z, 90000);
                  if (!q || !q.full) {
                    badC.push('nopath');
                    continue;
                  }
                  const need = Math.max(0, plen(p.x, p.z, q) - N.radius) / 6.4,
                    have = zone.shrinkStartsIn + zone.shrinkDuration;
                  tight = Math.min(tight, have / Math.max(need, 1));
                  if (need > have) late.push([phase, Math.round(need), Math.round(have)]);
                }
              if (!au.pts.length) badC.push('nobank');
              if (
                au.pts.some((p) => {
                  const c = cell(p.x, p.z);
                  return W.block[c] || W.dead[c];
                })
              )
                badC.push('bankblocked');
            }
            pl.air = true;
            zoneTick(0.05);
            t += 0.05;
          }
          T.push(t / 60);
          ph.push(phase);
          dps.push(zone.dps);
        }
        o[m] = {
          fullCloseMin: r1(avg(T)),
          phases: avg(ph),
          lastDps: r1(avg(dps)),
          spareTimeRatio: r1(tight),
          lateRuns: late.length,
          late: late.slice(0, 3),
          problems: badC.length
            ? [...new Set(badC)].map((b) => b + ' x' + badC.filter((c) => c === b).length)
            : 0,
        };
      }
      return o;
    });
  }
  // player types. aim = error in radians, react = seconds, go = how it moves
  const WHO = {
    newbie: { aim: 0.055, react: 0.9, turn: 3, go: 'roam', scope: 0 },
    casual: { aim: 0.03, react: 0.55, turn: 5, go: 'loot', scope: 0.3 },
    pro: { aim: 0.011, react: 0.24, turn: 11, go: 'loot', scope: 0.7 },
    rusher: { aim: 0.03, react: 0.35, turn: 8, go: 'hunt', scope: 0 },
    camper: { aim: 0.024, react: 0.45, turn: 6, go: 'camp', scope: 0.5 },
  };
  function match(who, mode) {
    const P = WHO[who];
    begin(mode);
    let t = 0,
      tg = null,
      seen = 0,
      path = null,
      rp = 0,
      dry = 0,
      ex = 0,
      ey = 0,
      wp = null,
      stuck = 0,
      lx = 0,
      lz = 0,
      ammoMin = 999,
      picked = 0,
      outT = 0,
      maxZone = 0;
    const n0 = E.time;
    const save = window.onerror;
    keys = {};
    fireHeld = false;
    for (let k = 0; k < 36000 && G.state === 'play'; k++) {
      const dt = 0.033;
      t += dt;
      keys = {};
      fireHeld = false;
      if (!pl.air && camF) {
        rp -= dt;
        const c = camF;
        if (k % 4 === 0) {
          let b = null,
            bs = 1e9;
          for (const z of foes()) {
            if (z.dead || !z.head) continue;
            const d = Math.hypot(z.x - pl.x, z.z - pl.z);
            if (d > (z.brain ? 95 : 16)) continue;
            const dx = z.x - pl.x,
              dz = z.z - pl.z;
            let a = Math.atan2(-dx, -dz) - pl.yaw;
            a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
            if (a > 1.25 && d > 7 && pl.since > 1) continue;
            if (!clearLine(c.pos[0], c.pos[1], c.pos[2], z.head[0], z.head[1], z.head[2])) continue;
            const s = d * (z.brain ? 0.7 : 1.1);
            if (s < bs) {
              bs = s;
              b = z;
            }
          }
          if (b !== tg) {
            tg = b;
            seen = 0;
          }
        }
        if (tg && !tg.dead) {
          seen += dt;
          ex = ex * 0.93 + (Math.random() - 0.5) * P.aim * 0.9;
          ey = ey * 0.93 + (Math.random() - 0.5) * P.aim * 0.9;
          const h = (tg.J && tg.J[2]) || [tg.x, tg.y + 1.2, tg.z],
            y = Math.atan2(-(h[0] - c.pos[0]), -(h[2] - c.pos[2])) + ex,
            p = Math.atan2(h[1] + 0.1 - c.pos[1], Math.hypot(h[0] - c.pos[0], h[2] - c.pos[2])) + ey;
          let a = y - pl.yaw - gun.ry;
          a = Math.atan2(Math.sin(a), Math.cos(a));
          if (seen > P.react) {
            pl.yaw += clamp(a, -P.turn * dt, P.turn * dt);
            pl.pitch += clamp(p - pl.pitch - gun.rp, -P.turn * dt, P.turn * dt);
            const d = Math.hypot(tg.x - pl.x, tg.z - pl.z);
            gun.adsOn = d > 25 && P.scope > 0.25 && !gun.rel;
            if (Math.abs(a) < 0.09 + 0.5 / d) fireHeld = d < 30 || k % 9 < 4;
            if (d < 6) keys.KeyS = true;
            else if (k % 60 < 30) keys.KeyA = true;
            else keys.KeyD = true;
          }
        } else gun.adsOn = false;
        const total = gun.mag + gun.res;
        ammoMin = Math.min(ammoMin, total);
        if (total === 0) dry += dt;
        if (gun.mag < 8 && !tg && gun.res) reload();
        if (pl.hp < 55 && !tg && pl.meds) useMed();
        if (pl.out) outT += dt;
        if (!tg || total === 0) {
          let to = null;
          const N = zone.next || zone,
            dz = Math.hypot(pl.x - N.x, pl.z - N.z) - N.radius * 0.8;
          if (dz > 0 && (zone.shrinkStartsIn < dz / 4 + 12 || zone.from || pl.out)) to = N;
          else if (P.go !== 'camp' || total < 40) {
            const want = (l) =>
              l.kind === 'ammo'
                ? total < (P.go === 'roam' ? 60 : 150)
                : l.kind === 'med'
                  ? pl.meds < 3
                  : pl.armor < 40;
            let b = null,
              bd = P.go === 'roam' ? 22 : total < 40 ? 120 : 55;
            for (const l of W.pool) {
              if (l.hide || !want(l) || l.y > ground(l.x, l.z) + 1) continue;
              const d = Math.hypot(l.x - pl.x, l.z - pl.z);
              if (d < bd) {
                bd = d;
                b = l;
              }
            }
            to = b;
            if (!to && au.carry >= 40) {
              to = au.pts
                .slice()
                .sort((a, b) => Math.hypot(a.x - pl.x, a.z - pl.z) - Math.hypot(b.x - pl.x, b.z - pl.z))[0];
            }
            if (!to && P.go === 'hunt') {
              to = bots
                .filter((b) => !b.dead)
                .sort((a, b) => Math.hypot(a.x - pl.x, a.z - pl.z) - Math.hypot(b.x - pl.x, b.z - pl.z))[0];
            }
          }
          if (!to && P.go !== 'camp') {
            if (!wp || Math.hypot(wp.x - pl.x, wp.z - pl.z) < 3 || Math.random() < 0.002) {
              const c = openCell(N.x + rnd(-1, 1) * N.radius * 0.6, N.z + rnd(-1, 1) * N.radius * 0.6, 12);
              wp = c >= 0 ? cellPos(c) : null;
            }
            to = wp;
          }
          const hold =
            to && au.pts.includes(to) && Math.hypot(to.x - pl.x, to.z - pl.z) < 1.3 && au.carry > 0;
          if (to && !hold) {
            if (rp < 0 || !path || !path.length) {
              path = findPath(pl.x, pl.z, to.x, to.z, 60000) || [];
              rp = 1.2;
            }
            while (path.length && Math.hypot(path[0].x - pl.x, path[0].z - pl.z) < 0.5) path.shift();
            if (path.length) {
              const q = path[0];
              let a = Math.atan2(-(q.x - pl.x), -(q.z - pl.z)) - pl.yaw;
              a = Math.atan2(Math.sin(a), Math.cos(a));
              if (!tg) pl.yaw += clamp(a, -6 * dt, 6 * dt);
              pl.pitch *= 0.9;
              if (Math.abs(a) < 0.7) {
                keys.KeyW = true;
                keys.ShiftLeft = true;
              }
            }
            stuck += dt;
            if (stuck > 2) {
              if (Math.hypot(pl.x - lx, pl.z - lz) < 0.4) {
                pl.jump = true;
                keys.KeyA = Math.random() < 0.5;
                path = null;
              }
              stuck = 0;
              lx = pl.x;
              lz = pl.z;
            }
          } else if (P.go === 'camp' && !tg) {
            pl.yaw += dt * 0.5;
            keys.KeyC = true;
          }
        }
      }
      if (
        !Number.isFinite(pl.x + pl.y + pl.z + pl.hp + pl.yaw) ||
        bots.some((b) => !Number.isFinite(b.x + b.y + b.z + b.hp))
      )
        throw Error('NaN ' + who + ' ' + mode);
      if (Math.abs(pl.x) > LIM.x + 1 || pl.y < -16 || pl.y > 95) throw Error('player out of world');
      tick(0, dt);
      maxZone = Math.max(maxZone, zone.dps);
    }
    keys = {};
    fireHeld = false;
    const r = {
      won: G.won,
      place: G.place,
      kills: G.kills,
      t: t / 60,
      dry,
      ammoMin,
      ammoEnd: gun.mag + gun.res,
      by: G.won
        ? 'win'
        : /zone/.test(pl.killer)
          ? 'zone'
          : /infected/.test(pl.killer)
            ? 'zombie'
            : /gas/.test(pl.killer)
              ? 'gas'
              : pl.killer
                ? 'bot'
                : 'none',
      acc: G.shots ? G.hits / G.shots : 0,
      aura: au.banked,
      outT,
      done: G.state === 'over',
    };
    G.state = 'menu';
    return r;
  }
  function play(who, mode, n = 8) {
    return quiet(() => {
      const T = performance.now(),
        a = [];
      for (let i = 0; i < n; i++) a.push(match(who, mode));
      const by = {};
      a.forEach((r) => (by[r.by] = (by[r.by] || 0) + 1));
      clearMatch();
      zone.on = false;
      return {
        who,
        mode,
        n,
        win: Math.round((a.filter((r) => r.won).length / n) * 100) + '%',
        place: r1(avg(a.map((r) => r.place))),
        kills: r1(avg(a.map((r) => r.kills))),
        min: r1(avg(a.map((r) => r.t))),
        noAmmoSec: r1(avg(a.map((r) => r.dry))),
        ranDry: a.filter((r) => r.ammoMin === 0).length,
        ammoEnd: Math.round(avg(a.map((r) => r.ammoEnd))),
        acc: Math.round(avg(a.map((r) => r.acc)) * 100) + '%',
        aura: Math.round(avg(a.map((r) => r.aura))),
        by,
        unfinished: a.filter((r) => !r.done).length,
        ms: Math.round((performance.now() - T) / n),
      };
    });
  }
  function edge() {
    return quiet(() => {
      const o = {};
      const sim = (n, f) => {
        for (let i = 0; i < n; i++) {
          if (f && f(i) === false) return i;
          tick(0, 0.033);
        }
        return n;
      };
      const land = () => {
        pl.air = false;
        pl.y = ground(pl.x, pl.z);
        sim(3);
      };
      for (const m of ['easy', 'medium', 'hard']) {
        begin(m);
        land();
        bots.forEach((b) => {
          b.x = 130;
          b.z = -280;
        });
        botsTick2(() => {
          zone.x = 100;
          zone.z = -250;
          zone.radius = 20;
          zone.from = null;
          zone.next = { x: 100, z: -250, radius: 10 };
          zone.dps = 6;
          zone.shrinkStartsIn = 99;
          pl.x = -100;
          pl.z = -74;
          pl.y = 0;
          zs.length = 0;
          const n = sim(2000, () => G.state === 'play');
          o['zoneKills_' + m] = [(n * 0.033).toFixed(1) + 's', pl.killer, G.place];
        });
      }
      begin('easy');
      land();
      zs.length = 0;
      zone.dps = 1000;
      bots.forEach((b) => {
        b.x = zone.x + zone.radius + 9;
        b.z = zone.z;
      });
      botsTick2(() => {
        for (const b of bots) {
          if (!b.dead) {
            killBot(b, 'zone');
          }
        }
      });
      o.allBotsDieToZone = [G.state, G.won, G.place];
      begin('easy');
      land();
      au.carry = 50;
      const a0 = au.total;
      hurtP(999, 0, 0, 'Jake');
      o.auraLostOnDeath = [au.carry, au.total - a0];
      hurtP(999, 0, 0, 'Jake');
      for (const b of bots) if (!b.dead) killBot(b, 'zone');
      o.noWinAfterDeath = [G.won, G.place];
      let ok = true;
      for (let i = 0; i < 60; i++) {
        begin(['easy', 'medium', 'hard', 'waves'][i % 4]);
        sim(5);
      }
      o.restart60 = [E.inst.length, bots.length, zs.length, E.parts.max];
      begin('hard');
      pl.air = false;
      gun.mag = 0;
      gun.res = 0;
      pl.x = 0;
      pl.z = -74;
      pl.y = 0;
      fireHeld = true;
      sim(20);
      fireHeld = false;
      o.emptyGun = [gun.mag, gun.res, gun.rel];
      gun.res = 7;
      reload();
      sim(100);
      o.partReload = [gun.mag, gun.res];
      gun.res = 270;
      const c = W.pool.find((l) => !l.hide && l.kind === 'ammo');
      c.x = pl.x;
      c.z = pl.z;
      c.y = 0;
      sim(3);
      o.fullAmmoLeavesBox = [!c.hide, gun.res];
      gun.res = 250;
      sim(3);
      o.ammoCap = [c.hide, gun.res];
      begin('medium');
      const box = W.pool.filter((l) => !l.hide).length;
      for (const b of bots.slice(0, 5)) killBot(b, you, [0, 0, 1]);
      o.dropsAfter5Kills = W.pool.filter((l) => !l.hide).length - box;
      clearMatch();
      zone.on = false;
      G.state = 'menu';
      return o;
    });
  }
  function botsTick2(fn) {
    const t = botsTick;
    botsTick = () => {};
    try {
      fn();
    } finally {
      botsTick = t;
    }
  }
  return { loot, zone: zoneT, play, edge };
})();
