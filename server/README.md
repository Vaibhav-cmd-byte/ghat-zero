# Ghat Zero match server (Cloudflare, free plan)

One Worker plus one SQLite-backed Durable Object per room. Phones talk to their room over a WebSocket.

**Stage 1 (now):** join by 6-letter code, movement relayed about 20 times a second after a speed and map check (impossible moves are dropped and the phone is snapped back), server ping, the same slot kept for 20 s on reconnect, at most 8 players (4v4). Empty rooms clear themselves after 30 minutes.

## Turn it on (one time)
1. Cloudflare dashboard > My Profile > API Tokens > Create Token > template **Edit Cloudflare Workers**. Copy the token.
2. Copy your **Account ID** (Workers & Pages overview, right side).
3. GitHub repo > Settings > Secrets and variables > Actions > **Secrets**: add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. Actions > **Deploy match server** > Run workflow. The summary shows the server address, like `https://ghat-zero.<you>.workers.dev`.
5. The game already points at `https://ghat-zero.vaibhavsinghthakur27.workers.dev`. To use another address, add the repo variable `GZ_SERVER` and re-run **Deploy web game**.
6. Friends mode uses this server by default, on the website and in the app. `?server=0` on the game link goes back to peer-to-peer.

No token is ever stored in the repo.

## Test on your own machine
`npm test` runs `test/local.mjs`, a small stand-in for Cloudflare (needs Node 22): `node --experimental-sqlite test/local.mjs 8788`, then `node test/proto.mjs 8788`, or open `http://localhost:8788/?server=ws://localhost:8788` in two tabs.

## Free plan limits to keep in mind
Durable Objects on Workers Free allow about 100,000 requests a day, and incoming WebSocket messages count as 1 request per 20. With 2 phones at 20 updates a second that is roughly 12 room-hours a day. From 6 phones on they send 15 a second and ping less often: about 4 to 5 hours with 6 players, 3 to 4 with 8 (worked out from the message rates, not measured).
