// Boot and the frame loop.
'use strict';

let last = 0,
  ft = [];
function menuCam() {
  const t = E.time * 0.05,
    asp = canvas.width / canvas.height;
  const p = [8 + Math.sin(t) * 2.5, -1.2, -31];
  camF = makeCam(
    p,
    Math.PI + 0.36 + Math.sin(t * 0.8) * 0.08,
    0.03,
    0,
    ((asp < 1 ? 74 : 56) * Math.PI) / 180,
    asp,
    1,
  );
  return camF;
}
function tick(now, fixed) {
  const dt = slomo(fixed ?? Math.min(0.05, (now - last) / 1000 || 0.016));
  last = now;
  E.time += dt;
  const menu = G.state === 'menu',
    run = G.state === 'play' || G.state === 'over';
  let g = null;
  if (menu) {
    profOpen() ? profCam(dt) : menuCam();
    effectsMenu(dt);
  } else {
    E.tint = GUNSKIN[au.skin][2];
    if (run) {
      if (G.bench) {
        benchTick(dt);
        if (!G.bench) {
          menuCam();
          return;
        }
      } else {
        player(dt);
        weapon(dt);
      }
    }
    camF = camera();
    const vm = viewModel(run ? dt : 0.0001, canvas.width / canvas.height);
    if (run) {
      if (BR()) {
        botsTick(dt);
        matchTick(dt);
      }
      netPump(dt);
      zombies(dt);
      if (G.state === 'play' && !BR()) waves(dt);
      effects(dt);
      hud(dt);
    }
    g = vm;
    g.hide = pl.air || G.bench || tpK() > 0.5;
  }
  const l = gun.ads > 0.82 && !menu ? gun.lensR * sstep(0.82, 0.98, gun.ads) : 0;
  renderFrame({
    cam: camF,
    zone: zone.on && !menu ? ((zone.low = isHunt() || isNet()), zone) : null,
    banks: menu
      ? null
      : isHunt() && hunt.lead && hunt.lead !== you && !hunt.lead.dead
        ? au.pts.concat({ x: hunt.lead.x, y: hunt.lead.y, z: hunt.lead.z, crown: 1 })
        : au.pts,
    zombies: (bots.length ? zs.filter((z) => z.J).concat(bots.filter((b) => b.J)) : zs.filter((z) => z.J))
      .concat(isHunt() && hunt.who && hunt.who.J && !menu ? [hunt.who] : [])
      .concat(menu ? (profOpen() && soldierMesh() ? [meBody, me] : []) : meList()),
    gun: g,
    casings: shells
      .filter(
        (s) =>
          s.t > 0.03 && Math.hypot(s.p[0] - camF.pos[0], s.p[1] - camF.pos[1], s.p[2] - camF.pos[2]) > 0.42,
      )
      .map((s) => ({ M: M4.chain(M4.tr(...s.p), M4.ry(s.a[1]), M4.rx(s.a[0]), M4.rz(s.a[2])) })),
    post: {
      hurt:
        clamp(pl.hurt * 0.8 + (pl.hp < 30 && !menu ? 0.35 + 0.12 * Math.sin(E.time * 6) : 0), 0, 0.55) *
        (menu ? 0 : 1),
      low: menu ? 0 : clamp((25 - pl.hp) / 25, 0, 1) * 0.7 + (pl.die || 0) * 0.3,
      gamma: opt.gamma,
      lens: [l, sstep(0.82, 1, gun.ads)],
    },
  });
}
function effectsMenu(dt) {
  gun.flash = 0;
  const x = pl.x,
    z = pl.z,
    y = pl.y;
  pl.x = camF.pos[0];
  pl.z = camF.pos[2];
  pl.y = 0;
  effects(dt);
  pl.x = x;
  pl.z = z;
  pl.y = y;
  E.flash.n = 0;
}
function loop(now) {
  requestAnimationFrame(loop);
  if (window.HOLD) return;
  const d = now - last;
  if (d < 9.5) return;
  /* 120 Hz screens: 60 is plenty and saves battery */ resize();
  if (G.state === 'pause' && !E.shadowDirty && !loop.r) {
    return;
  }
  loop.r = 0;
  tick(now);
  if (d < 250) {
    if (G.bench) G.bench.f.push(d);
    if (G.state === 'play') pace(d);
  }
}
async function boot() {
  const st = (t, p) => {
    $('ld').textContent = t;
    $('ldb').style.transform = `scaleX(${p})`;
    return new Promise((r) => setTimeout(r, 16));
  };
  try {
    await st('Compiling shaders', 0.08);
    initEngine();
    signTexture();
    await st('Painting stone, plaster and rust', 0.25);
    if (document.fonts?.load) document.fonts.load('700 62px Teko').catch(() => {});
    setQuality(opt.quality);
    await st('Unpacking the ghats', 0.45);
    await loadKit();
    await st('Loading the rifle', 0.6);
    await loadGun();
    await st('Building Varanasi', 0.7);
    buildWorld();
    await st('Waking the infected', 0.8);
    meshes.man = bodyPair('man');
    meshes.brute = bodyPair('brute');
    await st('Dressing the players', 0.9);
    meshes.kurta = bodyPair('h_kurta');
    meshes.vest = bodyPair('h_vest');
    meshes.coat = bodyPair('h_coat');
    E.canopy = place('Canopy', 0, 90, -150, 0, { dyn: true });
    E.canopy.hide = true;
    bakeMap();
    if (!window.AI) await new Promise((r) => addEventListener('ai', r, { once: true }));
    hands.r = handMesh(true);
    hands.l = handMesh(false);
    await st('Ready', 1);
    bindOpts();
    $('bestM').textContent = G.best.score
      ? `Best: ${G.best.score.toLocaleString()} on wave ${G.best.wave}`
      : '';
    E.shadowDirty = true;
    G.state = 'menu';
    document.body.classList.add('ready');
    document.body.classList.toggle('touch', TOUCH);
    netBoot() || show('menu');
    requestAnimationFrame(loop);
  } catch (e) {
    console.error(e);
    $('ld').textContent = 'Could not start: ' + e.message;
    $('ldb').parentNode.hidden = true;
  }
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  $('ld').textContent = 'The graphics driver reset. Reload the page to continue.';
  document.body.classList.remove('ready');
});
boot();
