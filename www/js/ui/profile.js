// The Profile screen.
'use strict';

let profSpot = null,
  profYaw = 0,
  profDrag = null;
function profCam(dt) {
  if (!profSpot) {
    let best = null,
      bs = -1;
    for (const [ax, az] of [
      [4, -92],
      [84, -196],
      [-88, -182],
      [-1, -46],
    ])
      for (let i = 0; i < 60; i++) {
        const c = cellPos(openCell(ax + rnd(-30, 30), az + rnd(-30, 30), 6)),
          y = ground(c.x, c.z);
        let sc = 0;
        for (let d = 2; d <= 18; d += 2)
          if (
            clearLine(c.x, y + 1.2, c.z, c.x, y + 1.2, c.z - d) &&
            clearLine(c.x - 1.5, y + 1.2, c.z + 3, c.x - 1.5, y + 1.2, c.z - d)
          )
            sc++;
        for (const d of [1.5, 3])
          if (
            clearLine(c.x, y + 1, c.z, c.x, y + 1, c.z + d) &&
            clearLine(c.x, y + 1, c.z, c.x - 1.2, y + 1, c.z + d)
          )
            sc += 2;
        if (sc > bs) {
          bs = sc;
          best = { x: c.x, y, z: c.z };
        }
      }
    profSpot = best;
  }
  const asp = canvas.width / canvas.height,
    P = profSpot,
    wide = asp > 1;
  if (!profDrag) profYaw += dt * 0.25;
  Object.assign(me, { x: P.x, y: P.y, z: P.z, yaw: profYaw, aimP: 0, rd: 0, cd: 0 });
  poseMe(dt, true);
  meBody.x = P.x;
  meBody.y = P.y;
  meBody.z = P.z;
  camF = makeCam(
    [P.x - (wide ? 0.95 : 0), P.y + (wide ? 1.08 : 1.25), P.z + (wide ? 3.3 : 4.2)],
    0,
    wide ? -0.04 : -0.08,
    0,
    ((wide ? 34 : 46) * Math.PI) / 180,
    asp,
    1,
  );
  return camF;
}
const profOpen = () => !$('profile').hidden;
function profFill() {
  const h = store.get('hunt', { rounds: 0, best: 0, wins: 0 }),
    n = store.get('name', '') || 'Operator',
    wins = h.wins || 0;
  $('pfName').textContent = n;
  const S = [
    ['Aura', au.total || 0],
    ['Rounds', h.rounds || 0],
    ['Wins', wins],
    ['Best round', h.best || 0],
  ];
  $('pfStats').innerHTML = S.map(([a, b]) => `<div><b>${b}</b><span>${a}</span></div>`).join('');
  const pis = wins > 0;
  $('pfPistol').classList.toggle('lock', !pis);
  $('pfPistolS').textContent = pis ? 'Unlocked' : 'Win a round to unlock';
  $('pfTp').checked = !!opt.tp;
}
$('profB').addEventListener('click', () => {
  profFill();
  show('profile');
});
$('pfX').addEventListener('click', () => show('menu'));
$('pfTp').addEventListener('change', (e) => {
  opt.tp = e.target.checked;
  store.set('opt', opt);
  const t = $('tpX');
  if (t) t.checked = opt.tp;
});
canvas.addEventListener('pointerdown', (e) => {
  if (profOpen()) profDrag = { x: e.clientX, y: profYaw };
});
addEventListener('pointermove', (e) => {
  if (profDrag) profYaw = profDrag.y + (e.clientX - profDrag.x) * 0.012;
});
addEventListener('pointerup', () => (profDrag = null));
