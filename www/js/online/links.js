// Direct WebRTC links between players.
'use strict';

function netSignal(m) {
  const src = String(m.src || ''),
    P = m.payload || {};
  if (m.type === 'EXPIRE') {
    if (net.busy && src === doorId(net.code))
      netFail(`No room with the code ${net.code}. Ask your friend to check it, and to keep the room open.`);
    return;
  }
  if (src === doorId(net.code) && m.type === 'ANSWER') {
    if (!net.busy) return;
    if (P.full) return netFail('That room is full.');
    if (!Array.isArray(P.room)) return;
    net.rank = num(P.rank, 2, 1e6);
    net.hostId = String(P.host);
    for (const id of P.room.slice(0, NET.max)) if (typeof id === 'string' && id !== net.id) link(id, true);
    clearTimeout(net.to);
    net.to = setTimeout(() => {
      if (net.busy)
        netFail(
          'Found the room, but the two phones could not reach each other. Try again with both on the same Wi-Fi or hotspot.',
        );
    }, 20000);
    return;
  }
  let p = net.peers.get(src);
  if (m.type === 'OFFER' && P.sdp) {
    if (p && p.open) return;
    if (p) {
      netShut(p);
      net.peers.delete(src);
    }
    if (net.peers.size >= NET.max + 2) return;
    p = link(src, false);
    p.pc
      .setRemoteDescription(P.sdp)
      .then(() => p.pc.setLocalDescription())
      .then(() => {
        net.sock.send('ANSWER', src, { sdp: p.pc.localDescription });
        flushIce(p);
      })
      .catch(() => {});
    return;
  }
  if (!p) return;
  if (m.type === 'ANSWER' && P.sdp)
    p.pc
      .setRemoteDescription(P.sdp)
      .then(() => flushIce(p))
      .catch(() => {});
  else if (m.type === 'CANDIDATE' && P.ice) {
    if (p.pc.remoteDescription) p.pc.addIceCandidate(P.ice).catch(() => {});
    else if (p.iq.length < 60) p.iq.push(P.ice);
  }
}
function flushIce(p) {
  for (const c of p.iq.splice(0)) p.pc.addIceCandidate(c).catch(() => {});
}
function link(id, call) {
  const pc = new RTCPeerConnection({ iceServers: NET.ice }),
    p = {
      id,
      pc,
      call,
      iq: [],
      open: false,
      name: 'Player',
      rank: 1e9,
      ping: 0,
      off: null,
      m0: 1e15,
      m1: 1e15,
      mt: 0,
      iv: 50,
      snap: nowMs(),
      jit: 0,
      buf: [],
      kills: 0,
      deaths: 0,
      seen: nowMs(),
      body: null,
      shotN: null,
      t0: nowMs(),
    };
  net.peers.set(id, p);
  // two channels agreed in advance: 0 = fast and lossy (movement), 1 = reliable (hits, names, rounds)
  p.fast = pc.createDataChannel('f', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 });
  p.sure = pc.createDataChannel('s', { negotiated: true, id: 1 });
  p.fast.binaryType = 'arraybuffer';
  p.fast.onmessage = (e) => {
    p.seen = nowMs();
    if (e.data instanceof ArrayBuffer) netFast(p, e.data);
  };
  p.sure.onmessage = (e) => {
    p.seen = nowMs();
    if (typeof e.data !== 'string' || e.data.length > 2000) return;
    let m;
    try {
      m = JSON.parse(e.data);
    } catch {
      return;
    }
    if (m && typeof m === 'object') netSure(p, m);
  };
  p.sure.onopen = () => netSend(p, hello());
  p.sure.onclose = () => netDrop(p);
  pc.onicecandidate = (e) => {
    if (e.candidate) net.sock?.send('CANDIDATE', id, { ice: e.candidate.toJSON() });
  };
  pc.onconnectionstatechange = () => {
    const s = pc.connectionState;
    if (s === 'failed' || s === 'closed') netDrop(p);
  };
  if (call)
    pc.setLocalDescription()
      .then(() => net.sock.send('OFFER', id, { sdp: pc.localDescription }))
      .catch(() => netDrop(p));
  return p;
}
function netShut(p) {
  p.dead = true;
  for (const c of [p.fast, p.sure]) if (c) c.onmessage = c.onclose = c.onopen = null;
  p.pc.onconnectionstatechange = p.pc.onicecandidate = null;
  setTimeout(() => {
    try {
      p.pc.close();
    } catch {}
  }, 80);
}
function netDrop(p, bye) {
  if (p.dead) return;
  const was = p.open;
  netShut(p);
  if (net.peers.get(p.id) === p) net.peers.delete(p.id);
  if (p.body) {
    bots = bots.filter((b) => b !== p.body);
    p.body = null;
    $('dirs').innerHTML = '';
  }
  if (!was) return lobby();
  if (isNet() && G.state === 'play') line(p.name + (bye ? ' left' : ' lost connection'));
  // everyone vanished at once without a goodbye: it was my own connection, so walk back in
  if (!bye && net.on && !ready().length && net.rank > 1 && !net.back) {
    net.back = true;
    const c = net.code,
      go = G.state;
    setTimeout(() => {
      net.back = false;
      if (!net.on || ready().length || net.code !== c) return;
      const r = net.round;
      if (go === 'play') line('Reconnecting');
      netJoin(c);
      net.round = r;
    }, 1200);
  } else if (net.on && isLeader()) openDoor();
  lobby();
}
const netSend = (p, m) => {
    if (p.sure.readyState === 'open') p.sure.send(JSON.stringify(m));
  },
  netAll = (m) => {
    const s = JSON.stringify(m);
    for (const p of net.peers.values()) if (p.sure.readyState === 'open') p.sure.send(s);
  };
const leftS = () => (net.round ? Math.max(0, (net.round.end - Date.now()) / 1000) : 0);
const hello = () => ({
  k: 'hi',
  n: myName(),
  r: net.rank,
  kl: net.kills,
  d: net.deaths,
  round: net.round && leftS() > 8 ? { a: net.round.a, left: leftS() } : null,
});
