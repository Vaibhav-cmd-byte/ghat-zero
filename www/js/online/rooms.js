// Making, joining and leaving rooms.
'use strict';

function netError(t) {
  net.err = t;
  lobby();
}
function netFs() {
  audioInit();
  if (TOUCH)
    try {
      const r = document.documentElement.requestFullscreen?.({ navigationUI: 'hide' });
      r?.then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
    } catch {}
}
function netOpen(code, next) {
  net.on = true;
  net.code = code;
  net.err = '';
  net.id = 'gz' + rid(14);
  net.busy = true;
  clearTimeout(net.to);
  net.to = setTimeout(() => {
    if (net.busy) netFail('Could not reach the matchmaker. Check your internet and try again.');
  }, 15000);
  net.sock = matchmaker(net.id, {
    open() {
      if (net.started) return;
      net.started = true;
      next();
    },
    msg: netSignal,
    taken() {
      netFail('Something went wrong. Try again.');
    },
    fail() {
      if (!net.started) netFail('Could not reach the matchmaker. Check your internet and try again.');
    },
  });
  lobby();
}
function netFail(t) {
  netReset();
  net.err = t;
  if (G.state === 'menu') lobby();
}
function netReset() {
  clearTimeout(net.to);
  for (const p of net.peers.values()) netShut(p);
  net.peers.clear();
  net.sock?.close();
  net.door?.close();
  Object.assign(net, {
    on: false,
    sock: null,
    door: null,
    started: false,
    busy: false,
    round: null,
    code: '',
    rank: 0,
    next: 2,
    knocks: [],
    over: false,
  });
}
function netCreate() {
  netReset();
  netFs();
  netOpen(rid(4), () => {
    net.rank = 1;
    net.next = 2;
    openDoor(true);
  });
}
function netJoin(code) {
  netReset();
  netFs();
  code = cleanCode(code);
  if (code.length !== 4) {
    net.err = 'The room code has 4 letters or numbers.';
    return lobby();
  }
  netOpen(code, () => net.sock.send('OFFER', doorId(code), { knock: 1 }));
}
// the leader keeps the room's door open so new friends can walk in with the code
function openDoor(first) {
  if (net.door || !net.on) return;
  const D = (net.door = matchmaker(doorId(net.code), {
    open() {
      if (first) {
        net.busy = false;
        first = false;
        clearTimeout(net.to);
        lobby();
      }
    },
    taken() {
      if (net.door === D) net.door = null;
      if (first) {
        net.code = rid(4);
        openDoor(true);
      } else setTimeout(() => net.on && isLeader() && openDoor(), 8000);
    },
    msg(m) {
      if (m.type === 'OFFER' && m.payload?.knock && m.src) {
        const ids = [net.id, ...ready().map((p) => p.id)];
        if (ids.length >= NET.max) return D.send('ANSWER', m.src, { full: 1 });
        // friends who knocked a moment ago are still connecting: count them in, so everyone ends up linked to everyone
        const t = nowMs();
        net.knocks = (net.knocks || []).filter(
          (k) => t - k.t < 20000 && k.id !== m.src && !ids.includes(k.id),
        );
        if (ids.length + net.knocks.length >= NET.max) return D.send('ANSWER', m.src, { full: 1 });
        D.send('ANSWER', m.src, {
          room: ids.concat(net.knocks.map((k) => k.id)),
          rank: (net.next = Math.max(
            net.next || 2,
            net.rank + 1,
            ...ready().map((p) => p.rank + 1),
            ...net.knocks.map((k) => k.r + 1),
          )),
          host: net.id,
        });
        net.knocks.push({ id: m.src, t, r: net.next });
      }
    },
  }));
}
function netLeave() {
  if (net.on) netAll({ k: 'bye' });
  netReset();
  net.err = '';
  if (G.mode === 'friends') {
    clearMatch();
    zone.on = false;
    G.mode = 'easy';
    pl.down = 0;
  }
  G.sel = store.get('mode2', 'aura');
  if (!MODE[G.sel]) G.sel = 'aura';
  G.state = 'menu';
  net.menu = false;
  document.body.classList.remove('net', 'hunt');
}
