// Short tips for new players.
'use strict';

let tips = [],
  tipT = 0,
  tipSeen = store.get('tips', {});
function tip(k, t, max = 2) {
  if (helpLv() < 1 || (tipSeen[k] || 0) >= max || tips.some((q) => q[0] === k)) return;
  tips.push([k, t]);
}
function tipTick(dt) {
  tipT -= dt;
  const e = $('tip');
  if (tipT <= 0) {
    if (tips.length && G.state === 'play' && !gone() && msgT <= 0) {
      const [k, t] = tips.shift();
      tipSeen[k] = (tipSeen[k] || 0) + 1;
      store.set('tips', tipSeen);
      e.textContent = t;
      e.className = 'on';
      tipT = 4.2;
    } else if (e.className) {
      e.className = '';
      tipT = 0.6;
    }
  }
  if (!BR() || G.state !== 'play' || gone() || helpLv() < 1) return;
  const T = TOUCH;
  if (!isHunt())
    tip('move', T ? 'Left thumb moves. Push it all the way up to sprint.' : 'WASD to move, Shift to sprint.');
  if (!isHunt() && helpLv() === 2)
    tip('mark', 'Players you can see get a name tag and an orange glow. Zombies glow green.');
  if (!isHunt() && !isNet()) tip('zone', 'White ring on the map: get inside it before the red zone closes.');
  if (gun.mag + gun.res < 30 && !isNet())
    tip('ammo', 'Low on ammo. Yellow squares on the map are ammo boxes.', 3);
  if (pl.hp < 55 && pl.meds > 0) tip('heal', T ? 'Tap the plus button to heal.' : 'Press H to heal.', 3);
  if (!isHunt() && au.carry >= 40)
    tip('bank', 'You are carrying Aura. Stand in a gold light to bank it, or you lose it when you die.', 3);
}
