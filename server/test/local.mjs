// A small stand-in for Cloudflare, for testing the room on this machine: runs src/index.js with a real WebSocket server,
// SQLite storage (node:sqlite), and serves ../www so browsers can join. Usage: node --experimental-sqlite test/local.mjs [port]
import http from 'node:http'; import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { DatabaseSync } from 'node:sqlite';
const here = path.dirname(new URL(import.meta.url).pathname), www = path.join(here, '../../www'), PORT = +(process.argv[2] || 8788);
// ---- the Workers bits the code uses
class Resp { constructor(body, init = {}) { this.body = body; this.status = init.status || 200; this.headers = init.headers || {}; this.webSocket = init.webSocket } }
let lastPair = null;
class FakeWS {
  constructor() { this.att = null; this.closed = false; this.out = null }
  send(d) { if (!this.closed && this.out) this.out(d) } close(c, r) { if (this.closed) return; this.closed = true; this.onclose?.(c, r) }
  serializeAttachment(a) { this.att = JSON.parse(JSON.stringify(a)) } deserializeAttachment() { return this.att }
}
globalThis.WebSocketPair = class { constructor() { const c = new FakeWS(), s = new FakeWS(); lastPair = s; return { 0: c, 1: s } } };
const src = fs.readFileSync(path.join(here, '../src/index.js'), 'utf8').replace("import { DurableObject } from 'cloudflare:workers';", 'class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env } }').replace(/new Response\(/g, 'new Resp(');
const tmp = path.join('/tmp', 'gz-worker.mjs'); fs.writeFileSync(tmp, 'const Resp=globalThis.__Resp;\n' + src); globalThis.__Resp = Resp;
const mod = await import(tmp + '?' + Date.now()), worker = mod.default, Room = mod.Room;
const rooms = new Map();
function ctxFor(code) {
  const db = new DatabaseSync(':memory:'), socks = [];
  return { socks, storage: { sql: { exec(q, ...b) { const st = db.prepare(q); return /^\s*SELECT/i.test(q) ? st.all(...b) : (st.run(...b), []) } }, async setAlarm() {}, async deleteAll() {} },
    acceptWebSocket(ws) { socks.push(ws) }, getWebSockets() { return socks.filter(w => !w.closed) } };
}
const env = { ROOMS: { idFromName: n => n, get: n => { if (!rooms.has(n)) { const c = ctxFor(n), r = new Room(c, env); r._c = c; rooms.set(n, r) } return rooms.get(n) } } };
// ---- a plain RFC 6455 WebSocket server
function frame(data) { const p = typeof data === 'string' ? Buffer.from(data) : Buffer.from(data.buffer ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : data), op = typeof data === 'string' ? 1 : 2, n = p.length;
  const h = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : null; return Buffer.concat([h, p]) }
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname.startsWith('/api/')) { return Promise.resolve(worker.fetch({ url: 'http://x' + req.url, method: req.method, headers: new Map(Object.entries(req.headers)) }, env)).then(r => { res.writeHead(r.status, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); res.end(r.body) }) }
  let f = path.join(www, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); if (!f.startsWith(www) || !fs.existsSync(f)) { res.writeHead(404); return res.end() }
  res.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.css') ? 'text/css' : 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
srv.on('upgrade', async (req, sock) => {
  const key = req.headers['sec-websocket-key'], acc = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  const headers = { get: k => k.toLowerCase() === 'upgrade' ? 'websocket' : req.headers[k.toLowerCase()] };
  const r = await worker.fetch({ url: 'http://x' + req.url, method: 'GET', headers }, env);
  if (r.status !== 101) { sock.end('HTTP/1.1 ' + r.status + ' no\r\n\r\n'); return }
  const S = lastPair, room = [...rooms.values()].find(o => o._c.socks.includes(S));
  sock.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${acc}\r\n\r\n`);
  // anything sent before the socket was ours (the welcome) is queued on the pair; flush it now
  const q = S._q || []; S.out = d => { if (!sock.destroyed) sock.write(frame(d)) }; for (const d of q) S.out(d);
  S.onclose = (c = 1000) => { if (!sock.destroyed) { sock.write(Buffer.from([0x88, 2, c >> 8, c & 255])); sock.end() } };
  if (S.closed) { S.onclose(4000); return }
  let buf = Buffer.alloc(0);
  const gone = code => { if (S.closed) return; S.closed = true; room.webSocketClose(S, Number.isInteger(code) ? code : 1006) };
  sock.on('close', gone); sock.on('error', gone);
  sock.on('data', d => { buf = Buffer.concat([buf, d]);
    while (buf.length >= 2) { const op = buf[0] & 15, m = buf[1] & 128; let n = buf[1] & 127, o = 2; if (n === 126) { n = buf.readUInt16BE(2); o = 4 } else if (n === 127) { n = Number(buf.readBigUInt64BE(2)); o = 10 }
      if (buf.length < o + (m ? 4 : 0) + n) break; const mk = m ? buf.slice(o, o + 4) : null; o += m ? 4 : 0; const p = Buffer.from(buf.slice(o, o + n)); if (mk) for (let i = 0; i < n; i++) p[i] ^= mk[i & 3]; buf = buf.slice(o + n);
      if (op === 8) { gone(p.length > 1 ? p.readUInt16BE(0) : 1005); sock.end(); return } if (op === 9) { sock.write(Buffer.concat([Buffer.from([0x8a, p.length]), p])); continue }
      if (op === 1) room.webSocketMessage(S, p.toString()); else if (op === 2) room.webSocketMessage(S, p.buffer.slice(p.byteOffset, p.byteOffset + p.length)) } });
});
// the welcome is sent inside fetch, before the HTTP upgrade finishes: hold it until the socket is attached
const _send = FakeWS.prototype.send; FakeWS.prototype.send = function (d) { if (!this.out) { (this._q ||= []).push(d); return } _send.call(this, d) };
srv.listen(PORT, () => console.log('local server on http://localhost:' + PORT));
