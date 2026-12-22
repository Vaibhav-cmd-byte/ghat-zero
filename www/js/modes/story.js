// The retired story. Its hooks are still called, but it is switched off.
'use strict';

const PEOPLE = []; // story removed: Aura Hunt is a straight match now
const SORRY = [
  'Sorry. My sister needs this.',
  'My father is still out there.',
  'I have a daughter to bring home.',
  'You would do the same.',
  'Nothing personal. My brother is one of them.',
  'I promised my mother.',
];
const story = { n: store.get('story', 0), news: [], home: [] };
function storyAt(n = story.n) {
  let i = 0;
  while (i < PEOPLE.length && n >= PEOPLE[i].need) n -= PEOPLE[i++].need;
  return { i, p: PEOPLE[i], have: n };
}
const perk = () => false;
const healTime = () => (perk(1) ? 1.6 : 3.2),
  bankTime = () => (perk(4) ? 1.4 : 2.2);
function storyAdd(n) {
  killCard('', [['Aura banked', n]]);
  return;
  let left = n;
  while (left > 0) {
    const s = storyAt();
    if (!s.p) {
      story.n += left;
      break;
    }
    const k = Math.min(left, s.p.need - s.have),
      a = s.have / s.p.need,
      b = (s.have + k) / s.p.need;
    for (const [f, t] of s.p.at) if (a < f && b >= f) story.news.push(t);
    story.n += k;
    left -= k;
    if (b >= 1) {
      story.home.push(s.i);
      story.news = [];
    }
  }
  store.set('story', story.n);
  const s = storyAt();
  if (isHunt() && !hunt.gd) {
    const h = story.home.length ? PEOPLE[story.home[story.home.length - 1]] : null;
    say(
      s.p ? `${n} for ${PEOPLE[Math.min(hunt.whoI ?? s.i, 4)].n}` : n + ' banked',
      h && s.i === story.home[story.home.length - 1] + 1 && s.have < n
        ? `${h.n} is coming home`
        : s.p
          ? `${s.p.n}: ${s.have} of ${s.p.need}`
          : 'Everyone is home',
      2,
    );
  }
}
// a person drawn as a shadow that fills with light as you bank
const LOOKS = {
  kid: 'M50 44a15 15 0 1 1 .1 0zM34 50q16-7 32 0l5 38-8 2-3-20v50H51V96h-2v24H40V70l-3 20-8-2z',
  nani: 'M50 34a15 15 0 1 1 .1 0zM62 9a8 8 0 1 1-3 9zM31 42q19-10 38 0l7 40-7 4 5 34H26l5-34-7-4z',
  man: 'M50 28a14 14 0 1 1 .1 0zM30 36q20-9 40 0l6 42-8 2-5-26v66H52V80h-4v40H37V54l-5 26-8-2z',
  sir: 'M50 28a14 14 0 1 1 .1 0zM38 11h24l-3-8H41zM30 36q20-9 40 0l5 34h9v50h-4V75H69l-6-20v65H37V55l-5 25-8-2z',
  girl: 'M50 32a14 14 0 1 1 .1 0zM62 14q10 16 5 34l-5-1q3-16-4-28zM33 40q17-8 34 0l6 34-7 3-4-14 9 38H63v19h-9v-19h-8v19h-9v-19H29l9-38-4 14-7-3z',
};
let ids = 0;
function figure(look, f) {
  const id = 'fg' + ++ids,
    y = 122 - 119 * clamp(f, 0, 1);
  return `<svg viewBox="18 0 68 122" aria-hidden="true"><defs><clipPath id="${id}"><path d="${LOOKS[look]}"/></clipPath></defs><path d="${LOOKS[look]}" fill="#120a06" fill-opacity=".72" stroke="#ffd069" stroke-opacity=".55" stroke-width="1.6"/><g clip-path="url(#${id})"><rect class="lit" x="0" y="${y}" width="100" height="125" fill="#ffc23d"/></g></svg>`;
}
function storyCard(e) {
  const s = storyAt(),
    d = story.i0;
  if (!e) return;
  if (!s.p) {
    e.innerHTML =
      figure('kid', 1) +
      '<div><b>Everyone is home</b><span>The ghats are bright again. Now play for your best round.</span></div>';
    return;
  }
  e.innerHTML =
    figure(s.p.look, s.have / s.p.need) +
    `<div><b>Bring ${s.p.n} home</b><span>${s.have} of ${s.p.need} Aura</span><u><s style="transform:scaleX(${s.have / s.p.need})"></s></u><em></em></div>`;
  e.querySelector('em').textContent = story.news.length
    ? story.news[story.news.length - 1]
    : s.i
      ? ''
      : s.have
        ? ''
        : `${s.p.n} is ${s.p.who}.`;
}
function storyShow(id) {
  if (id === 'over' && !isHunt()) $('sb').innerHTML = '';
  return id;
  if (id === 'menu') {
    const s = storyAt();
    $('tag').textContent = s.p
      ? `The stronger your aura, the more they hunt you.`
      : 'Everyone is home. The hunt goes on.';
    story.news = [];
    storyCard($('who'));
  }
  if (id === 'over') storyCard($('oStory'));
  if ((id === 'over' || id === 'menu') && story.home.length) {
    const p = PEOPLE[story.home.shift()];
    $('hmF').innerHTML = figure(p.look, 1);
    $('hmT').textContent = p.n + ' is home';
    $('hmA').textContent = p.home.replace(/^[^.]*\.\s*/, '');
    $('hmB').textContent = p.perk + '.';
    const s = storyAt();
    $('hmC').textContent = s.p ? `Next: ${s.p.n}, ${s.p.who}.` : 'That was the last one. You did it.';
    story.back = id;
    return 'homeC';
  }
  return id;
}
$('hmOk').addEventListener('click', () => show(story.back || 'menu'));
$('inF').innerHTML = figure('kid', 0.12);
$('inOk').addEventListener('click', () => {
  store.set('intro', 1);
  begin();
});
$('howB').addEventListener('click', () => {
  G.sel = 'aura';
  store.set('mode2', 'aura');
  for (const c of document.querySelectorAll('[data-mode]'))
    c.setAttribute('aria-pressed', c.dataset.mode === 'aura');
  store.set('guide', 0);
  begin();
});
// the first Play tells the story, the next tap starts
const wantIntro = () => false && !window.NOGUIDE && G.sel === 'aura' && !store.get('intro', 0);

// ---- the place on the map: the person you are saving stands in the gold light, and fills with it
function whoHome(at) {
  let best = at,
    n = -1;
  if (!at)
    for (let i = 0; i < 36; i++) {
      const p = huntSpot(0),
        c = cell(p.x, p.z);
      let w = 0;
      for (const o of [1, -1, 320, -320]) w += W.block[c + o] || 0;
      if (w || Math.hypot(p.x - zone.x, p.z - zone.z) > zone.radius * 0.72) continue;
      const k = openSpots(p, 5, 16).length;
      if (k > n) {
        n = k;
        best = p;
      }
    }
  best = best || huntSpot(0);
  au.pts = [best];
  au.hold = 0;
  whoStand(best);
}
function whoStand(p) {
  const s = storyAt();
  hunt.whoI = s.i;
  hunt.who = null;
  if (!s.p) return;
  addZ(p, 'walk', 1);
  const w = zs.pop();
  if (!w) return;
  Object.assign(w, {
    x: p.x,
    z: p.z,
    y: p.y,
    s: s.p.look === 'kid' ? 0.74 : 0.94,
    vx: 0,
    vz: 0,
    rim: new Float32Array(4),
  });
  w.f = s.have / s.p.need;
  hunt.who = w;
}
function whoTick(dt) {
  const w = hunt.who,
    s = storyAt();
  if (hunt.whoI !== s.i && au.pts[0]) {
    burst(au.pts[0].x, au.pts[0].y, au.pts[0].z, 40);
    whoStand(au.pts[0]);
    return;
  }
  if (!w) return;
  w.t += dt * 0.6;
  w.f = damp(w.f, s.have / s.p.need, 2, dt);
  let a = Math.atan2(pl.x - w.x, pl.z - w.z) - w.yaw;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  const dx = pl.x - w.x,
    dz = pl.z - w.z,
    d = Math.hypot(dx, dz);
  if (d < 14) w.yaw += a * (1 - Math.exp(-3 * dt));
  if (d < 0.95 && d > 0.01) {
    pl.x = w.x + (dx / d) * 0.95;
    pl.z = w.z + (dz / d) * 0.95;
  }
  w.rim.set([2.6, 1.6, 0.4, 0.25 + 1.5 * w.f + (au.hold > 0 ? 0.6 : 0)]);
  poseZ(w);
  if (au.hold > 0 && Math.random() < dt * 60 && d > 0.1) {
    const k = rnd(0.1, 0.5);
    part({
      x: pl.x - dx * k,
      y: pl.y + 1.1 + rnd(-0.2, 0.2),
      z: pl.z - dz * k,
      vx: (-dx / d) * 3,
      vy: rnd(-0.1, 0.4),
      vz: (-dz / d) * 3,
      dr: 0.6,
      l: d / 3.2,
      s0: 0.07,
      s1: 0.03,
      r: 9,
      gc: 5,
      b: 1.2,
      a: 0.9,
      k: 2,
    });
  }
}
