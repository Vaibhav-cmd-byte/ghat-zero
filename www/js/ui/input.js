// Keyboard, mouse, touch, menus and settings.
'use strict';

let locked = false,
  lockFail = false;
function lock() {
  if (TOUCH) return;
  try {
    const p = canvas.requestPointerLock({ unadjustedMovement: true });
    if (p && p.catch)
      p.catch(() => {
        try {
          const q = canvas.requestPointerLock();
          q && q.catch && q.catch(() => (lockFail = true));
        } catch {
          lockFail = true;
        }
      });
  } catch {
    lockFail = true;
  }
}
function pause() {
  if (G.state !== 'play') return;
  if (isNet()) {
    if (net.menu) return;
    /* the round goes on without you, and you can still be hit */ net.menu = true;
    fireHeld = false;
    keys = {};
    stick = [0, 0];
    gun.adsOn = false;
    show('pause');
    if (document.pointerLockElement) document.exitPointerLock();
    return;
  }
  if (G.bench) {
    benchEnd();
    return;
  }
  G.state = 'pause';
  fireHeld = false;
  keys = {};
  stick = [0, 0];
  show('pause');
  if (document.pointerLockElement) document.exitPointerLock();
}
function resume() {
  audioInit();
  if (isNet()) {
    net.menu = false;
    show(G.state === 'over' ? 'over' : '');
    if (G.state === 'play') lock();
    return;
  }
  G.state = 'play';
  show('');
  lock();
  last = performance.now();
}
function begin() {
  audioInit();
  if (isNet()) return netRoom();
  if (wantIntro()) return show('intro');
  if (TOUCH) {
    try {
      const r = document.documentElement.requestFullscreen?.({ navigationUI: 'hide' });
      r?.then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
    } catch {}
  }
  start();
  lock();
}
document.addEventListener('pointerlockchange', () => {
  const n = document.pointerLockElement === canvas;
  if (locked && !n && G.state === 'play') pause();
  locked = n;
  if (n) lockFail = false;
});
document.addEventListener('pointerlockerror', () => (lockFail = true));
document.addEventListener('mousemove', (e) => {
  if (G.state !== 'play' || TOUCH) return;
  if (locked || (lockFail && (e.buttons || true))) {
    look[0] += e.movementX * 0.0021;
    look[1] += e.movementY * 0.0021;
  }
});
canvas.addEventListener('mousedown', (e) => {
  if (TOUCH || G.state !== 'play') return;
  if (!locked) {
    lock();
    if (!lockFail) return;
  }
  if (e.button === 0) fireHeld = true;
  if (e.button === 2) gun.adsOn = !gun.rel;
});
addEventListener('mouseup', (e) => {
  if (TOUCH) return;
  if (e.button === 0) fireHeld = false;
  if (e.button === 2) gun.adsOn = false;
});
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('keydown', (e) => {
  if (e.repeat || e.target.matches?.('input,select')) return;
  keys[e.code] = true;
  if (G.state === 'play') {
    if (e.code === 'KeyR') reload();
    if (e.code === 'KeyH' || e.code === 'KeyF') useMed();
    if (e.code === 'KeyM') bigMap();
    if (e.code === 'KeyB') {
      gun.semi = !gun.semi;
      snd.click(2600, 0.2);
    }
    if (e.code === 'KeyP' || e.code === 'Escape') pause();
    if (/Space|Arrow|Tab/.test(e.code)) e.preventDefault();
  }
});
addEventListener('keyup', (e) => (keys[e.code] = false));
addEventListener('blur', () => {
  keys = {};
  if (!TOUCH) {
    fireHeld = false;
    pause();
  }
});
document.addEventListener('visibilitychange', () => document.hidden && pause());
// touch: left half moves, right half looks, fire button also looks while held
{
  const T = {};
  const st = $('stick'),
    kn = $('knob');
  const sens = () => 0.0062 * (innerWidth < innerHeight ? 1.15 : 1);
  canvas.addEventListener(
    'touchstart',
    (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.clientX < innerWidth * 0.42 && !Object.values(T).some((q) => q.m === 'move')) {
          T[t.identifier] = { m: 'move', x: t.clientX, y: t.clientY };
          st.style.transform = `translate(${t.clientX}px,${t.clientY}px)`;
          st.className = 'on';
        } else T[t.identifier] = { m: 'look', x: t.clientX, y: t.clientY };
      }
    },
    { passive: false },
  );
  const mv = (e) => {
    for (const t of e.changedTouches) {
      const q = T[t.identifier];
      if (!q) continue;
      e.preventDefault();
      if (q.m === 'move') {
        let dx = (t.clientX - q.x) / 52,
          dy = (t.clientY - q.y) / 52;
        const l = Math.hypot(dx, dy);
        if (l > 1) {
          dx /= l;
          dy /= l;
        }
        stick = [dx, -dy];
        kn.style.transform = `translate(${dx * 44}px,${dy * 44}px)`;
      } else {
        look[0] += (t.clientX - q.x) * sens();
        look[1] += (t.clientY - q.y) * sens();
        q.x = t.clientX;
        q.y = t.clientY;
      }
    }
  };
  const up = (e) => {
    for (const t of e.changedTouches) {
      const q = T[t.identifier];
      if (!q) continue;
      if (q.m === 'move') {
        stick = [0, 0];
        st.className = '';
        kn.style.transform = '';
      }
      if (q.fire) fireHeld = false;
      delete T[t.identifier];
    }
  };
  addEventListener('touchmove', mv, { passive: false });
  addEventListener('touchend', up);
  addEventListener('touchcancel', up);
  $('fire').addEventListener(
    'touchstart',
    (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) T[t.identifier] = { m: 'look', fire: 1, x: t.clientX, y: t.clientY };
      fireHeld = true;
    },
    { passive: false },
  );
  const tap = (id, f) =>
    $(id).addEventListener(
      'touchstart',
      (e) => {
        e.preventDefault();
        f(e.currentTarget);
      },
      { passive: false },
    );
  tap('ads', (b) => {
    if (gun.rel > 0) return;
    gun.adsOn = !gun.adsOn;
    b.classList.toggle('on', gun.adsOn);
  });
  $('fire2').addEventListener(
    'touchstart',
    (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) T[t.identifier] = { m: 'look', fire: 1, x: t.clientX, y: t.clientY };
      fireHeld = true;
    },
    { passive: false },
  );
  tap('rel', () => reload());
  tap('med', () => useMed());
  tap('map', () => bigMap());
  tap('jump', () => (pl.jump = true));
  tap('duck', (b) => {
    pl.duck = !pl.duck;
    b.classList.toggle('on', pl.duck);
  });
}
function bigMap() {
  mapBig = !mapBig;
  mapT = 0;
  document.body.classList.toggle('mapbig', mapBig);
}
G.sel = store.get('mode2', 'aura');
if (!MODE[G.sel]) G.sel = 'aura';
$('shareB').addEventListener('click', huntShare);
for (const b of document.querySelectorAll('[data-mode]')) {
  const on = () => {
    for (const c of document.querySelectorAll('[data-mode]'))
      c.setAttribute('aria-pressed', c.dataset.mode === G.sel);
  };
  on();
  b.addEventListener('click', () => {
    G.sel = b.dataset.mode;
    store.set('mode2', G.sel);
    on();
  });
}
$('benchB').addEventListener('click', () => bench());
$('benchOk').addEventListener('click', () => show('settings'));
$('auraB').addEventListener('click', () => show('aura'));
$('auraX').addEventListener('click', () => show('menu'));
$('pz').addEventListener('click', pause);
$('play').addEventListener('click', begin);
$('again').addEventListener('click', begin);
$('resume').addEventListener('click', resume);
$('quit').addEventListener('click', () => {
  netLeave();
  G.state = 'menu';
  pl.down = 0;
  G.mode = 'easy';
  clearMatch();
  zone.on = false;
  E.canopy.hide = true;
  show('menu');
});
// Android back button: close the map, pause, or step back; false lets the app go to the background
window.__ghatBack = () => {
  if (!$('lobby').hidden) {
    $('lbX').click();
    return true;
  }
  if (net.menu) {
    resume();
    return true;
  }
  if (G.state === 'over' && isNet()) {
    netRoom();
    return true;
  }
  if (G.state === 'play') {
    if (mapBig) bigMap();
    else pause();
    return true;
  }
  if (!$('settings').hidden) {
    show(back);
    return true;
  }
  if (!$('aura').hidden || !$('benchR').hidden || !$('intro').hidden || !$('homeC').hidden) {
    show('menu');
    return true;
  }
  if (G.state === 'pause') {
    $('quit').click();
    return true;
  }
  if (G.state === 'over') {
    G.state = 'menu';
    clearMatch();
    zone.on = false;
    show('menu');
    return true;
  }
  return false;
};
let back = 'menu';
for (const b of document.querySelectorAll('[data-set]'))
  b.addEventListener('click', () => {
    back = b.dataset.set;
    audioInit();
    show('settings');
  });
$('done').addEventListener('click', () => show(back));
function layout() {
  const s = document.body.style;
  s.setProperty('--b', opt.bsize * clamp(Math.min(innerHeight, innerWidth) / 390, 0.82, 1.25));
  s.setProperty('--o', opt.bshow);
  document.body.classList.toggle('noleft', !opt.left);
  $('fps').hidden = !opt.fps;
}
addEventListener('resize', () => layout());
function bindOpts() {
  const Q = $('quality');
  Q.innerHTML =
    '<option value="auto">Auto (recommended)</option>' +
    Object.entries(PRESET)
      .map(([k, v]) => `<option value="${k}">${v.name}</option>`)
      .join('');
  Q.value = opt.quality;
  const save = () => store.set('opt', opt);
  Q.onchange = () => {
    opt.quality = Q.value;
    if (opt.quality === 'auto') store.set('step', 0);
    setQuality(opt.quality);
    save();
  };
  for (const [id, f] of [
    ['sens', (v) => v.toFixed(2)],
    ['vol', (v) => Math.round(v * 100) + '%'],
    ['fov', (v) => v + '°'],
    ['gamma', (v) => v.toFixed(2)],
    ['bsize', (v) => Math.round(v * 100) + '%'],
    ['bshow', (v) => Math.round(v * 100) + '%'],
  ]) {
    const e = $(id),
      o = $(id + 'O');
    e.value = opt[id];
    o.textContent = f(+opt[id]);
    e.oninput = () => {
      opt[id] = +e.value;
      o.textContent = f(opt[id]);
      if (id === 'vol' && A.m) A.m.gain.value = opt.vol;
      layout();
      save();
    };
  }
  for (const id of ['auto', 'assist', 'invert', 'left', 'fps', 'tp']) {
    const e = $(id + (id === 'left' || id === 'fps' || id === 'tp' ? 'X' : ''));
    e.checked = opt[id];
    e.onchange = () => {
      opt[id] = e.checked;
      layout();
      save();
    };
  }
  const hp = $('help');
  hp.value = opt.help;
  hp.onchange = () => {
    opt.help = hp.value;
    save();
  };
  layout();
  save();
}
