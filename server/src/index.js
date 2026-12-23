// Ghat Zero match server: one Durable Object per room, WebSockets, SQLite-backed.
// Stage 1: join a room by its 6-letter code, relay movement (checked), answer pings, keep a slot for 20 s on reconnect.
import { DurableObject } from 'cloudflare:workers';
export { Room };

const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';          // no vowels, so codes never spell words
const MAX = 8, KEEP_MS = 20000, IDLE_MS = 30 * 60 * 1000;
const okCode = c => typeof c === 'string' && /^[BCDFGHJKLMNPQRSTVWXZ]{6}$/.test(c);
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', ...cors } });

export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname.split('/').filter(Boolean);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (p[0] !== 'api') return json({ ok: true, name: 'ghat-zero' });
    if (p[1] === 'new' && req.method === 'POST') {             // a fresh code; the room itself is made on first join
      const a = crypto.getRandomValues(new Uint8Array(6));
      return json({ code: [...a].map(v => LETTERS[v % LETTERS.length]).join('') });
    }
    if (p[1] === 'room' && okCode(p[2])) {
      if (req.headers.get('Upgrade') !== 'websocket') return json({ error: 'websocket only' }, 426);
      return env.ROOMS.get(env.ROOMS.idFromName(p[2])).fetch(req);
    }
    return json({ error: 'not found' }, 404);
  }
};

class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS room(k TEXT PRIMARY KEY, v TEXT)');
    this.last = new Map();                                   // slot -> last accepted position (lives while awake)
  }
  meta(k, v) { if (v === undefined) { const r = [...this.sql.exec('SELECT v FROM room WHERE k=?', k)]; return r.length ? r[0].v : null } this.sql.exec('INSERT OR REPLACE INTO room(k,v) VALUES(?,?)', k, String(v)) }
  socks() { return this.ctx.getWebSockets().filter(w => { const a = w.deserializeAttachment(); return a && !a.gone }) }

  async fetch(req) {
    const u = new URL(req.url), code = u.pathname.split('/')[3];
    const pid = (u.searchParams.get('pid') || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 24);
    const name = cleanName(u.searchParams.get('name')) || 'Player', create = u.searchParams.get('create') === '1';
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    const fail = why => { this.ctx.acceptWebSocket(server); server.serializeAttachment({ gone: true }); server.send(JSON.stringify({ sys: 'err', why })); server.close(4000, why); return new Response(null, { status: 101, webSocket: client }) };
    if (pid.length < 8) return fail('bad');
    const made = this.meta('made');
    if (!made && !create) return fail('none');
    if (!made) { this.meta('made', Date.now()); this.meta('code', code) }
    // the same phone coming back keeps its slot; anyone else needs a free one
    const live = this.socks();
    let slot = -1;
    for (const w of live) { const a = w.deserializeAttachment(); if (a.pid === pid) { slot = a.slot; a.gone = true; w.serializeAttachment(a); try { w.close(4001, 'replaced') } catch {} } }
    const kept = JSON.parse(this.meta('kept') || '{}'), now = Date.now();
    for (const k in kept) if (now - kept[k].t > KEEP_MS) delete kept[k];
    if (slot < 0 && kept[pid]) slot = kept[pid].slot;
    delete kept[pid];
    const used = new Set(this.socks().map(w => w.deserializeAttachment().slot).concat(Object.values(kept).map(k => k.slot)));
    if (slot < 0) for (let i = 0; i < MAX; i++) if (!used.has(i)) { slot = i; break }
    if (slot < 0) return fail('full');
    this.meta('kept', JSON.stringify(kept));
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ pid, slot, name, t: now, n: 0, w: now, bad: 0 });
    const others = this.socks().filter(w => w !== server).map(w => { const a = w.deserializeAttachment(); return { s: a.slot, n: a.name } });
    server.send(JSON.stringify({ sys: 'you', s: slot, code, peers: others, t: now }));
    this.cast(JSON.stringify({ sys: 'join', s: slot, n: name }), server);
    await this.ctx.storage.setAlarm(now + IDLE_MS);
    return new Response(null, { status: 101, webSocket: client });
  }

  cast(data, except) { for (const w of this.socks()) if (w !== except) try { w.send(data) } catch {} }
  to(slot, data) { for (const w of this.socks()) if (w.deserializeAttachment().slot === slot) try { w.send(data) } catch {} }

  async webSocketMessage(ws, msg) {
    const a = ws.deserializeAttachment(); if (!a || a.gone) return;
    // a phone may send about 20 moves, its pings and a few events each second; much more than that is dropped
    const now = Date.now(); if (now - a.w > 1000) { a.w = now; a.n = 0 } if (++a.n > 90) return; ws.serializeAttachment(a);
    if (typeof msg === 'string') {
      if (msg.length > 2000) return;
      let m; try { m = JSON.parse(msg) } catch { return }
      if (!m || typeof m !== 'object' || !m.m || typeof m.m !== 'object') return;
      if (m.m.k === 'hi' && typeof m.m.n === 'string') { a.name = cleanName(m.m.n) || a.name; ws.serializeAttachment(a) }
      const out = JSON.stringify({ f: a.slot, m: m.m });
      if (Number.isInteger(m.to) && m.to >= 0 && m.to < MAX) this.to(m.to, out); else this.cast(out, ws);
      return;
    }
    const b = new Uint8Array(msg); if (b.length < 2 || b.length > 64) return;
    const to = b[0];
    if (to === 254) { b[0] = 254; ws.send(b); return }       // ping to the server: straight back
    if (b[1] === 0 && b.length >= 27 && !this.fair(a, b, ws)) return;
    b[0] = a.slot;                                           // receivers see who sent it
    if (to === 255) this.cast(b, ws); else if (to < MAX) this.to(to, b);
  }
  // movement check: inside the map, and no faster than running, falling or a respawn allows
  fair(a, b, ws) {
    // [to][0][time f64][x y z int16 cm] ... [episode at 27]: the same 29 bytes the phones always sent
    const d = new DataView(b.buffer, b.byteOffset), x = d.getInt16(10) / 100, y = d.getInt16(12) / 100, z = d.getInt16(14) / 100, e = b[27], t = Date.now();
    if (Math.abs(x) > 200 || z < -330 || z > 30 || y < -20 || y > 160) return false;
    const L = this.last.get(a.slot);
    if (L && L.e === e) { const dt = Math.max(.05, (t - L.t) / 1000), h = Math.hypot(x - L.x, z - L.z); if (h > 14 * dt + 3) { a.bad++; this.fix(ws, a, L); return false } }
    this.last.set(a.slot, { x, y, z, t, e });
    return true;
  }
  // tell the phone where the server last saw it, at most twice a second; the phone snaps back there
  fix(ws, a, L) { const t = Date.now(); if (t - (a.fx || 0) < 500) return; a.fx = t; ws.serializeAttachment(a); ws.send(JSON.stringify({ sys: 'fix', x: L.x, y: L.y, z: L.z })) }
  async webSocketClose(ws, code) { this.left(ws, code === 1000) }   // 1000: they pressed quit. Anything else may be a lost line
  async webSocketError(ws) { this.left(ws) }
  left(ws, bye) {
    const a = ws.deserializeAttachment(); if (!a || a.gone) return;
    a.gone = true; ws.serializeAttachment(a);
    if (!bye) { const kept = JSON.parse(this.meta('kept') || '{}'); kept[a.pid] = { slot: a.slot, t: Date.now() }; this.meta('kept', JSON.stringify(kept)) }
    this.last.delete(a.slot);
    this.cast(JSON.stringify(bye ? { sys: 'left', s: a.slot, b: 1 } : { sys: 'left', s: a.slot }));
  }
  async alarm() {                                           // nobody here for half an hour: forget the room
    if (this.socks().length) return this.ctx.storage.setAlarm(Date.now() + IDLE_MS);
    await this.ctx.storage.deleteAll();
  }
}
function cleanName(s) { return String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14) }
