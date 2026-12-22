// Matchmaker and relay addresses, room state and input cleaning.
'use strict';

// There is no game server. Every player holds a direct WebRTC link to every other player (a mesh).
// A small public matchmaker (PeerServer) only introduces the phones to each other; no game data passes through it.
//  - Movement: 20 small packets a second over a lossy, unordered channel. Each phone draws the others slightly in the
//    past, just enough to hide that link's jitter, and predicts ahead when a packet is late.
//  - Hits: the shooter decides, against exactly what was on their screen, so ping never makes a good shot miss.
//    The player who was hit checks the claim, takes the damage, and tells everyone if they went down.
const NET = Object.assign(
  {
    host: '0.peerjs.com',
    port: 443,
    secure: true,
    path: '/',
    key: 'peerjs',
    max: 6,
    time: 300,
    ice: [
      { urls: 'stun:stun.l.google.com:19302' },
      {
        urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'],
        username: 'peerjs',
        credential: 'peerjsp',
      },
    ],
  },
  window.NETCFG || {},
);
MODE.friends = {
  name: 'Friends',
  n: NET.max,
  ai: 'medium',
  z: 0,
  dmg: 6,
  zg: 1,
  zs: 1,
  hp: 100,
  res: 120,
  meds: 2,
};
LOOT.friends = { per: 45, kill: { ammo: 0, med: 0, armor: 0 }, zom: 0, low: 0 };
HELP.friends = 1;
const net = {
  on: false,
  code: '',
  id: '',
  rank: 0,
  peers: new Map(),
  sock: null,
  door: null,
  round: null,
  kills: 0,
  deaths: 0,
  ep: 0,
  shots: 0,
  menu: false,
  sendT: 0,
  over: false,
  lastBy: null,
  tries: 0,
};
const isNet = () => G.mode === 'friends';
const VOW = 'BCDFGHJKLMNPQRSTVWXZ23456789',
  rid = (n) => {
    const a = crypto.getRandomValues(new Uint8Array(n));
    return [...a].map((v) => VOW[v % VOW.length]).join('');
  };
const doorId = (c) => 'ghatzero1-' + c,
  nowMs = () => performance.now();
const cleanName = (s) =>
  String(s ?? '')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 14);
const cleanCode = (s) =>
  String(s ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
const num = (v, a, b) => (Number.isFinite(+v) ? clamp(+v, a, b) : a);
let nameC = cleanName(store.get('name', ''));
const myName = () => nameC || 'Player';
const ready = () => [...net.peers.values()].filter((p) => p.open);
const leader = () => ready().reduce((a, p) => (p.rank < a.rank ? p : a), { rank: net.rank, me: 1 });
const isLeader = () => !!leader().me;
