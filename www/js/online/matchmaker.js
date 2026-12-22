// The web socket that introduces players.
'use strict';

function matchmaker(id, on) {
  const S = { id, tok: rid(10), dead: false, ok: false, n: 0 };
  const url = `${NET.secure ? 'wss' : 'ws'}://${NET.host}:${NET.port}${NET.path}peerjs?key=${NET.key}&id=${encodeURIComponent(id)}&token=${S.tok}&version=1.5.4`;
  S.send = (type, dst, payload) => {
    if (S.ws && S.ws.readyState === 1) S.ws.send(JSON.stringify({ type, dst, payload }));
  };
  S.close = () => {
    S.dead = true;
    clearInterval(S.hb);
    clearTimeout(S.rt);
    try {
      S.ws.close();
    } catch {}
  };
  const open = () => {
    let ws;
    try {
      ws = S.ws = new WebSocket(url);
    } catch {
      return on.fail?.('net');
    }
    ws.onmessage = (e) => {
      if (S.dead || S.ws !== ws) return;
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      if (m.type === 'OPEN') {
        S.ok = true;
        S.n = 0;
        on.open?.();
      } else if (m.type === 'ID-TAKEN') {
        S.close();
        on.taken?.();
      } else if (m.type === 'ERROR' || m.type === 'INVALID-KEY') {
        on.fail?.('busy');
      } else on.msg?.(m);
    };
    ws.onclose = () => {
      if (S.dead || S.ws !== ws) return;
      S.ok = false;
      if (++S.n > 2) on.fail?.('net');
      S.rt = setTimeout(open, Math.min(15000, 1500 * S.n));
    };
  };
  S.hb = setInterval(() => S.send('HEARTBEAT'), 5000);
  open();
  return S;
}
