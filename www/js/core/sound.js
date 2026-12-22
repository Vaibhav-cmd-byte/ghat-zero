// All sound, synthesised in code.
'use strict';

const A = {};
function audioInit() {
  if (A.c) {
    A.c.resume();
    return;
  }
  try {
    const c = (A.c = new (window.AudioContext || webkitAudioContext)());
    const m = (A.m = c.createGain());
    m.gain.value = opt.vol;
    const k = c.createDynamicsCompressor();
    k.threshold.value = -14;
    k.ratio.value = 5;
    k.attack.value = 0.002;
    k.release.value = 0.18;
    m.connect(k);
    k.connect(c.destination);
    const n = (A.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)),
      d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 1.7, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const x = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < x.length; i++) {
        const t = i / c.sampleRate;
        const w =
          (Math.random() * 2 - 1) * Math.exp(-t * 3.6) * (t < 0.012 ? 0 : 1) +
          (Math.abs(t - 0.19 - ch * 0.03) < 0.004 ? 0.9 * (Math.random() - 0.5) : 0) +
          (Math.abs(t - 0.41 - ch * 0.05) < 0.006 ? 0.5 * (Math.random() - 0.5) : 0);
        lp += (w - lp) * (0.5 * Math.exp(-t * 2) + 0.06);
        x[i] = lp;
      }
    }
    A.rev = c.createConvolver();
    A.rev.buffer = ir;
    const rg = c.createGain();
    rg.gain.value = 0.55;
    A.rev.connect(rg);
    rg.connect(m);
    // river and a far-off temple-town hum, low and soft
    const w = c.createBufferSource();
    w.buffer = n;
    w.loop = true;
    w.playbackRate.value = 0.32;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 210;
    const g = c.createGain();
    g.gain.value = 0.05;
    const l = c.createOscillator(),
      lg = c.createGain();
    l.frequency.value = 0.13;
    lg.gain.value = 0.022;
    l.connect(lg);
    lg.connect(g.gain);
    w.connect(f);
    f.connect(g);
    g.connect(m);
    w.start();
    l.start();
  } catch (e) {
    A.c = null;
  }
}
function pan(x, z) {
  const dx = x - pl.x,
    dz = z - pl.z,
    d = Math.hypot(dx, dz),
    r = (dx * Math.cos(pl.yaw) - dz * Math.sin(pl.yaw)) / (d + 1);
  return [clamp(r, -0.9, 0.9), 1 / (1 + d * 0.09)];
}
function nz(o = {}) {
  if (!A.c) return;
  const c = A.c,
    t = c.currentTime + (o.at || 0),
    s = c.createBufferSource();
  s.buffer = A.noise;
  s.loop = true;
  const f = c.createBiquadFilter();
  f.type = o.type || 'lowpass';
  f.frequency.setValueAtTime(o.f0 || 4000, t);
  if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + (o.d || 0.1));
  f.Q.value = o.q || 0.7;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(o.g || 0.3, t + (o.a || 0.001));
  g.gain.exponentialRampToValueAtTime(0.0001, t + (o.d || 0.1));
  const p = c.createStereoPanner();
  p.pan.value = o.pan || 0;
  s.connect(f);
  f.connect(g);
  g.connect(p);
  p.connect(A.m);
  if (o.rev) {
    const rg = c.createGain();
    rg.gain.value = o.rev;
    p.connect(rg);
    rg.connect(A.rev);
  }
  s.start(t, Math.random() * 1.5);
  s.stop(t + (o.d || 0.1) + 0.05);
}
function tone(o = {}) {
  if (!A.c) return;
  const c = A.c,
    t = c.currentTime + (o.at || 0),
    s = c.createOscillator();
  s.type = o.type || 'sine';
  s.frequency.setValueAtTime(o.f0, t);
  if (o.f1) s.frequency.exponentialRampToValueAtTime(o.f1, t + o.d);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(o.g || 0.2, t + (o.a || 0.002));
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
  const p = c.createStereoPanner();
  p.pan.value = o.pan || 0;
  s.connect(g);
  g.connect(p);
  p.connect(A.m);
  if (o.rev) p.connect(A.rev);
  s.start(t);
  s.stop(t + o.d + 0.05);
}
const snd = {
  shot() {
    const v = rnd(0.94, 1.06);
    nz({ f0: 9000 * v, f1: 900, d: 0.055, g: 0.75, rev: 0.5 });
    nz({ type: 'bandpass', f0: 1700 * v, f1: 380, q: 0.6, d: 0.13, g: 0.85, rev: 0.9 });
    tone({ f0: 172 * v, f1: 44, d: 0.13, g: 0.95 });
    nz({ type: 'highpass', f0: 5200, d: 0.018, g: 0.22, at: 0.032 });
    nz({ f0: 900, f1: 120, d: 0.5, g: 0.16, a: 0.02, rev: 0.7 });
  },
  dry() {
    nz({ type: 'highpass', f0: 3500, d: 0.03, g: 0.2 });
    tone({ type: 'square', f0: 900, f1: 500, d: 0.02, g: 0.05 });
  },
  click(f = 2400, g = 0.3, at = 0) {
    nz({ type: 'bandpass', f0: f, q: 3, d: 0.045, g, at });
    nz({ f0: f * 0.4, d: 0.06, g: g * 0.6, at: at + 0.012 });
  },
  reload(d) {
    this.click(2100, 0.3, d * 0.1);
    nz({ type: 'bandpass', f0: 900, f1: 1500, q: 1.5, d: 0.14, g: 0.12, at: d * 0.13 });
    this.click(1300, 0.42, d * 0.63);
    nz({ f0: 500, d: 0.09, g: 0.35, at: d * 0.645 });
    this.click(2900, 0.34, d * 0.78);
    this.click(1900, 0.42, d * 0.86);
  },
  hit(h) {
    tone({
      type: 'triangle',
      f0: h ? 1850 : 1250,
      f1: h ? 2500 : 1100,
      d: h ? 0.1 : 0.05,
      g: h ? 0.17 : 0.1,
    });
    if (h) tone({ f0: 3100, d: 0.16, g: 0.07, at: 0.02 });
  },
  kill() {
    tone({ f0: 520, f1: 240, d: 0.16, g: 0.2 });
    tone({ f0: 1040, d: 0.1, g: 0.06 });
  },
  flesh(x, z) {
    const [p, g] = pan(x, z);
    nz({ f0: 1100, f1: 160, d: 0.09, g: 0.5 * g, pan: p });
    tone({ f0: 120, f1: 50, d: 0.08, g: 0.3 * g, pan: p });
  },
  impact(x, z, m) {
    const [p, g] = pan(x, z);
    if (m === 'metal') {
      tone({ type: 'triangle', f0: rnd(1500, 3200), f1: rnd(700, 1300), d: 0.2, g: 0.13 * g, pan: p });
      nz({ type: 'highpass', f0: 3000, d: 0.04, g: 0.25 * g, pan: p });
    } else if (m === 'water') nz({ type: 'bandpass', f0: 900, f1: 300, d: 0.22, g: 0.4 * g, pan: p });
    else nz({ type: 'bandpass', f0: 2100, f1: 500, d: 0.08, g: 0.36 * g, pan: p });
  },
  step(run) {
    nz({ f0: run ? 620 : 480, f1: 130, d: 0.085, g: run ? 0.2 : 0.12 });
    nz({ type: 'highpass', f0: 2600, d: 0.05, g: 0.03, at: 0.02 });
  },
  shell() {
    tone({ type: 'triangle', f0: rnd(4200, 5400), f1: 3600, d: 0.07, g: 0.045, at: 0.42 });
    tone({ type: 'triangle', f0: rnd(4800, 5900), d: 0.05, g: 0.03, at: 0.56 });
  },
  groan(x, z, mode = 0) {
    if (!A.c) return;
    const [p, g0] = pan(x, z),
      c = A.c,
      t = c.currentTime,
      d = mode === 2 ? 0.7 : mode ? 0.55 : rnd(0.9, 1.7),
      b = mode === 1 ? rnd(120, 165) : rnd(68, 102),
      g = c.createGain(),
      o1 = c.createOscillator(),
      o2 = c.createOscillator(),
      am = c.createOscillator(),
      ag = c.createGain(),
      mg = c.createGain(),
      pn = c.createStereoPanner();
    o1.type = 'sawtooth';
    o2.type = 'sawtooth';
    o1.frequency.setValueAtTime(b, t);
    o1.frequency.linearRampToValueAtTime(b * (mode === 1 ? 1.5 : 1.2), t + d * 0.3);
    o1.frequency.linearRampToValueAtTime(b * (mode === 2 ? 0.5 : 0.8), t + d);
    o2.frequency.setValueAtTime(b * 1.013, t);
    o2.frequency.linearRampToValueAtTime(b * 0.79, t + d);
    am.frequency.value = rnd(22, 38);
    ag.gain.value = 0.45;
    mg.gain.value = 0.55;
    am.connect(ag);
    ag.connect(mg.gain);
    o1.connect(mg);
    o2.connect(mg);
    for (const [f, q, k] of [
      [rnd(420, 620), 5, 1],
      [rnd(950, 1250), 7, 0.55],
      [2400, 6, 0.16],
    ]) {
      const w = c.createBiquadFilter();
      w.type = 'bandpass';
      w.frequency.setValueAtTime(f * 0.8, t);
      w.frequency.linearRampToValueAtTime(f * 1.25, t + d * 0.4);
      w.frequency.linearRampToValueAtTime(f * 0.75, t + d);
      w.Q.value = q;
      const wg = c.createGain();
      wg.gain.value = k;
      mg.connect(w);
      w.connect(wg);
      wg.connect(g);
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime((mode ? 1.15 : 0.8) * g0, t + 0.08);
    g.gain.linearRampToValueAtTime(0, t + d);
    g.connect(pn);
    pn.pan.value = p;
    pn.connect(A.m);
    const rg = c.createGain();
    rg.gain.value = 0.35;
    pn.connect(rg);
    rg.connect(A.rev);
    for (const o of [o1, o2, am]) {
      o.start(t);
      o.stop(t + d + 0.05);
    }
  },
  far(x, z, d) {
    const [p, g] = pan(x, z),
      n = E.time;
    if (n - (this.lf || 0) < 0.045) return;
    this.lf = n;
    const k = clamp(1.5 * Math.pow(g, 1.15), 0.02, 0.7);
    nz({ f0: mix(6500, 700, clamp(d / 120, 0, 1)), f1: 260, d: 0.09, g: k, pan: p, rev: 0.6 });
    nz({ type: 'bandpass', f0: 900, f1: 220, q: 0.6, d: 0.2, g: k * 0.8, pan: p, rev: 0.9 });
  },
  whiz(x, z) {
    const [p] = pan(x, z);
    nz({ type: 'bandpass', f0: 3800, f1: 1400, q: 4, d: 0.09, g: 0.22, pan: p });
  },
  bstep(x, z, r) {
    const [p, g] = pan(x, z);
    nz({ f0: 520, f1: 130, d: 0.09, g: (r ? 0.32 : 0.16) * g * g * 1.6, pan: p });
  },
  thud(x, z) {
    const [p, g] = pan(x, z);
    nz({ f0: 300, f1: 60, d: 0.2, g: 0.6 * g, pan: p, at: 0.35 });
  },
  win() {
    [392, 494, 587, 784].forEach((f, i) =>
      tone({ type: 'triangle', f0: f, d: 1.1, g: 0.16, at: i * 0.13, rev: 1 }),
    );
  },
  heal() {
    nz({ type: 'bandpass', f0: 1400, f1: 2400, q: 2, d: 0.35, g: 0.12 });
    tone({ f0: 520, d: 0.2, g: 0.06, at: 0.1 });
  },
  hurt() {
    nz({ f0: 420, f1: 90, d: 0.16, g: 0.6 });
    tone({ f0: 150, f1: 70, d: 0.2, g: 0.4 });
  },
  boom(x, z) {
    const [p, g] = pan(x, z),
      k = Math.sqrt(g);
    nz({ f0: 3200, f1: 70, d: 1.3, g: 1.2 * k, pan: p, rev: 1 });
    tone({ f0: 95, f1: 26, d: 0.9, g: 1.2 * k, pan: p });
    nz({ type: 'highpass', f0: 2500, d: 0.09, g: 0.5 * k, pan: p });
  },
  pick() {
    tone({ f0: 660, d: 0.09, g: 0.12 });
    tone({ f0: 990, d: 0.14, g: 0.12, at: 0.07 });
  },
  wave() {
    tone({ type: 'triangle', f0: 98, d: 2.2, g: 0.3, a: 0.02, rev: 1 });
    tone({ f0: 196.5, d: 1.8, g: 0.16, rev: 1 });
    tone({ f0: 294, d: 1.4, g: 0.07, rev: 1 });
  },
  beat() {
    tone({ f0: 62, f1: 40, d: 0.14, g: 0.5 });
    tone({ f0: 56, f1: 38, d: 0.14, g: 0.35, at: 0.2 });
  },
};
const buzz = (n) => {
  try {
    TOUCH && navigator.vibrate && navigator.vibrate(n);
  } catch {}
};
