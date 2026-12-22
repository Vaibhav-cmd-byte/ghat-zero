// The lobby screen.
'use strict';

function netRoom() {
  clearMatch();
  zone.on = false;
  pl.down = 0;
  net.menu = false;
  G.mode = 'easy';
  G.state = 'menu';
  document.body.classList.remove('net', 'hunt');
  show('lobby');
  lobby();
}
function lobby() {
  const L = $('lobby');
  if (!L || L.hidden) return;
  $('lbIn').hidden = net.on && !net.busy;
  $('lbRoom').hidden = !net.on || net.busy;
  $('lbWait').hidden = !net.busy;
  $('lbForm').hidden = !!net.busy;
  $('lbErr').textContent = net.err || '';
  if (!net.on || net.busy) return;
  $('lbCode').textContent = net.code;
  const U = $('lbList');
  U.innerHTML = '';
  const lead = leader();
  for (const r of [
    { n: myName(), me: 1, rank: net.rank },
    ...ready().map((p) => ({ n: p.name, p: p.ping, rank: p.rank })),
  ].sort((a, b) => a.rank - b.rank)) {
    const e = document.createElement('p'),
      b = document.createElement('b'),
      s = document.createElement('span');
    b.textContent = r.n;
    s.textContent = [
      r.me ? 'you' : r.p ? Math.round(r.p) + ' ms' : 'connected',
      r.rank === lead.rank ? 'starts the game' : '',
    ]
      .filter(Boolean)
      .join(', ');
    e.append(b, s);
    U.append(e);
  }
  const n = ready().length,
    go = $('lbGo');
  go.hidden = !isLeader();
  go.disabled = !n;
  $('lbHint').textContent = !n
    ? 'Send the link or the code to your friends. They show up here.'
    : isLeader()
      ? `${n + 1} of ${NET.max} players. Start when everyone is in.`
      : `Waiting for ${lead.name} to start.`;
}
const roomLink = () => SHARE_URL + '?room=' + net.code;
{
  const nm = $('lbName'),
    cd = $('lbCodeIn');
  nm.value = cleanName(store.get('name', ''));
  const saveName = () => {
    const n = cleanName(nm.value);
    nm.value = n;
    if (!n) {
      net.err = 'Type your name first.';
      lobby();
      nm.focus();
      return false;
    }
    store.set('name', (nameC = n));
    net.err = '';
    return true;
  };
  $('netB').addEventListener('click', () => {
    audioInit();
    show('lobby');
    lobby();
  });
  $('lbNew').addEventListener('click', () => saveName() && netCreate());
  $('lbJoin').addEventListener('click', () => saveName() && netJoin(cd.value));
  cd.addEventListener('input', () => {
    const v = cleanCode(cd.value);
    if (cd.value !== v) cd.value = v;
  });
  for (const e of [nm, cd])
    e.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.target.blur();
        if (cleanCode(cd.value).length === 4) $('lbJoin').click();
      }
    });
  $('lbGo').addEventListener('click', () => {
    if (!ready().length || !isLeader()) return;
    const a = Math.floor(rnd(HUNT.arenas.length));
    netAll({ k: 'start', a, left: NET.time });
    startNet(a, NET.time);
  });
  $('lbX').addEventListener('click', () => {
    netLeave();
    show('menu');
  });
  $('lbStop').addEventListener('click', () => {
    netReset();
    lobby();
  });
  $('lbShare').addEventListener('click', async () => {
    const t = `Play Ghat Zero with me. Room code ${net.code}:`,
      b = $('lbShare'),
      say = (x) => {
        b.textContent = x;
        setTimeout(() => (b.textContent = 'Send the link'), 2500);
      };
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Ghat Zero', text: t, url: roomLink() });
        return;
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(t + ' ' + roomLink());
      say('Copied');
    } catch {
      $('lbHint').textContent = roomLink();
    }
  });
}
// opened from a friend's link: go straight to the lobby with the code filled in
function netBoot() {
  const c = cleanCode(new URLSearchParams(location.search).get('room'));
  if (c.length !== 4) return false;
  $('lbCodeIn').value = c;
  try {
    history.replaceState(null, '', location.pathname);
  } catch {}
  show('lobby');
  lobby();
  return true;
}
addEventListener('pagehide', () => {
  if (net.on) netAll({ k: 'bye' });
});
