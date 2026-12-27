# Ghat Zero

A first-person battle royale you can play fully offline, or with friends over the internet. Parachute onto a small copy of real Kanpur (Kanpur Central, Ghantaghar, Birhana Road, Phool Bagh, Mall Road, Sarsaiya Ghat on the Ganga), loot, outlast smart bots and zombies, and be the last one standing. No accounts, no game engine: plain JavaScript and WebGL2.

- **Web:** https://vaibhav-cmd-byte.github.io/ghat-zero/ (live once Pages is on, see below)
- **Android:** `GhatZero.apk` in [Releases](https://github.com/Vaibhav-cmd-byte/ghat-zero/releases/latest)

| Mode | Players | Zombies |
|---|---|---|
| Free Roam | just you | none, and no guns |
| Easy | 5 | 8 |
| Medium | 10 | 16 |
| Hard | 15 | 20 |
| Waves | just you | endless |
| Friends | 2 to 6 real players | none |


## Free Roam

Kanpur with no fighting: walk, ride a bike, drive a car or take the metro. You start at Kanpur Central, and an arrow and an orange line on the map lead to the next place (Bada Chauraha first). Tap the arrow or the map to pick another of the 11 places. Arriving pays a little, less if you were a nuisance on the way.

- **Vehicles.** Walk up to a bike, car or auto and take it. The three bikes and the car at each metro station are free. Any other parked one is theft if somebody sees you, and pulling a driver out always is.
- **Traffic** keeps left, goes round the roundabouts clockwise, stops for people and honks when you block it.
- **Police.** Pushing people, hitting them, crashing into vehicles, breaking stalls, driving on the footpath and stealing all count, each with its own weight (`LAW`). Up to 5 stars: first policemen on foot, then jeeps. Get out of sight and the stars go after a while. Caught means a challan of 100 rupees a star and a fresh start outside the nearest police post.
- **Phone:** left thumb walks or steers, right thumb looks, buttons for GO, BRAKE, Horn, Exit and Push. **PC:** WASD, E take or leave, Space handbrake, H horn, F or the left mouse button push, N next place, V view, M map.
- It is for one player. Nothing of it runs in the other modes.

`www/roam.js`: `VT` vehicles and how they drive, `LAW` what counts how much, `DEST` the places, `RM.lanes` the lanes the traffic follows.

## The metro

Three stations, as on the real Kanpur Metro: Kanpur Central, Nayaganj, Bada Chauraha. In every mode you can walk down the stairs, wait for a train, step in, and walk up somewhere else. Kanpur Central to Bada Chauraha takes about 40 seconds with the stop at Nayaganj, and a train comes every 24 seconds in each direction.

- Trains follow the clock and nothing else (`MT.train` in `www/kanpur.js`), so in a Friends room everybody sees the same train and can ride it together.
- Nobody can see or shoot through the road. Rivals stay on the street; in Waves the infected come down the stairs.
- The station fronts, tunnels and trains are own models, not copies of the real ones.

## Aura Hunt (the main mode)

The stronger your aura, the more they hunt you. 8 players, 3 minutes, small arena.

The first round starts with a short training (`www/guide.js`). Kills show a COD-style card (Eliminated, score lines, medals) and the round ends on a Victory/Defeat scoreboard.

- Kills give you Aura. Killing a player takes everything they are carrying.
- Carrying Aura makes you glow: faster and stronger, but easier to see and easier to hurt.
- The brightest player wears the crown. Past 90 Aura everyone, zombies too, goes after them.
- Bring it to the gold light, marked BANK on the map, and stand in it. Go down first and you lose what you carried.
- Aura counts double in the last 30 seconds. Most banked wins.

## Rivals with moods

Every offline rival has a mind of their own (`www/mind.js`, built on `www/citymind.js`). It decides what they want; `www/enemy-ai.js` still does the moving and shooting.

- They start careful, win, get **reckless** and charge you. If it goes wrong they regret it and fight from cover, until the regret fades.
- Bored ones drift off **distracted**. Losing ones **back off**: hold fire for a moment and they leave you alone for 30 seconds, and you earn Aura.
- Their minds are saved under their names, so they remember you in the next round.
- In the crowd, some people run, some stop and stare, some hide, and some run off with a box you did not pick up.
- Settings > **Rivals with moods** turns it off. It is never used in Waves or Friends.
- Checks: `tests/mind.js`. The logic alone: `node www/citymind.js --check`.

## Friends (online)

Menu > Friends > type your name > **Make a room**, then send the link or the 6-letter code. Works between the Android app, iPhone Safari and PC. 5-minute rounds, most kills wins.

- **Match server.** Every phone talks to one room on the Ghat Zero server (Cloudflare, see `server/`), so it works across different networks. Everyone needs the same version of the game.
- **Phone to phone (old way).** Adding `?server=0` to the game link goes back to direct WebRTC links through the public PeerJS matchmaker, with 4-character codes. The two kinds of room cannot see each other.
- **Lag handling.** 20 position updates a second. Friends are drawn a moment in the past, adjusted to each link's jitter and each phone's frame rate, and predicted ahead when a packet is late. The shooter's screen decides hits; the target checks them.
- **No Bluetooth.** Safari on iPhone has no Web Bluetooth, and browsers cannot act as the device being connected to.
- It trusts the players: fine for friends, not cheat-proof for strangers.

The server address is at the top of `www/netsrv.js`.

## Controls

- **Phone:** left thumb moves (push up to sprint), right thumb looks. Buttons for fire, scope, reload, jump, crouch and heal. Tap the map to enlarge it.
- **PC:** WASD, mouse to aim and fire, right button for the scope, R reload, Shift sprint, Space jump, C crouch, H heal, M map, B fire mode, Esc pause.

Settings > **Speed test** flies through the heaviest scene (15 players, 20 zombies) for 20 seconds and reports the FPS. Graphics on Auto drops effects first and resolution last.

## Aura

Kills earn Aura. Stand in a gold light to bank it. Die and you lose what you were carrying. Banked Aura is saved on the device and unlocks gun skins.

## Turn on the website (once)

Settings > Pages > Source: **GitHub Actions**, then Actions > Deploy web game > Run workflow. On a free GitHub plan, Pages needs a public repository.

## Run it locally

```
npm install
npm run vendor
npm start
```

## Files

| File | What it does |
|---|---|
| `www/device.js` | What this phone and browser can do, and their quirks (Safari, Brave, back button, weak phones) |
| `www/enemy-ai.js` | The bots' brain: senses, memory, decisions, aim |
| `www/citymind.js` | The mood logic on its own: confidence, regret, boredom, freedom. No game code |
| `www/mind.js` | Puts that logic into rivals and the crowd |
| `www/help.js` | Enemy markers, aim help, tips, Aura, auto quality, speed test |
| `tests/stress.js` | In-page stress tests: loot, zone, player types, edge cases |
| `www/net.js` | Friends mode: rooms, phone-to-phone links, lag handling, hits |
| `www/netbots.js` | Bots in Friends rooms: one phone thinks for them, the others follow |
| `www/match.js` | 1v1, 4v4 teams, the 12 places, the match picker, playing alone against bots |
| `www/bots.js` | Bot bodies, zone, loot, match flow, minimap |
| `www/game.js` | Player, rifle, zombies, input, sound, HUD |
| `www/kanpur.js` | The Kanpur map: real road lines, houses, landmarks, street furniture, animals, its minimap |
| `www/roam.js` | Free Roam: vehicles, traffic, police, places to go, its buttons and sounds |
| `www/world.js` | The old map's layout, collision, pathfinding, character models |
| `www/engine.js` | WebGL2 renderer and generated textures |
| `www/kit.js`, `www/gun.js` | Baked map pieces and rifle model |

Every push to `main` builds a new APK and redeploys the website.

## The Kanpur map

`www/kanpur.js` builds the whole city at start and hands the rest of the game the same lists the old map did (wall boxes, walking grid, cover, loot), so bots, bullets and matches did not have to change.

- **Real roads.** Road lines are traced from OpenStreetMap and keep their real bends. 8.8 m of Kanpur is 1 m in the game, turned so that the river bank runs straight. Kanpur Central to the ghat is about 370 m on foot.
- **Houses.** Every road gets rows of houses that face it. A house is one plain box; shops, windows and the rooms behind them are drawn by its shader, so most houses cannot be entered. Nine (`Ghar_*`) can.
- **To change it:** `RD` roads, `GL` galis, `HERO` landmarks and their spots, `BOARDS` signboards, `PLACES` and `HUNT.arenas` (at the end of the file) the match places. The mall at Bada Chauraha is built from photos: the round glass front you see from far down Mall Road. Its name (The Square) and its shops are made up. The other landmarks are simple guesses until they are redone from photos.
- **Same city on every phone.** The plan uses fixed random numbers and rounds anything browsers disagree on. `KN.sig` is a number made from the finished city. Friends whose numbers differ (an older app, or the old map) are told to update and cannot start a match together. Any change to the layout changes the number, so ship the website and the app together.
- **Limits.** The match server drops moves south of z -330 (`fair` in `server/src/index.js`), so the playable part ends at the barricades before the rail bridge.
- **The old map** is still in `www/world.js`: add `?map=old` to the game link.

Map data © OpenStreetMap contributors, ODbL. The credit is shown on the big map and has to stay there.

## Third-party assets

- `kit.js` is baked from the building scripts of the "GTA India" Unreal project (`tools/blender/kit_*.py`). That project came without a licence file.
- `gun.js` is converted from a supplied rifle model whose files mention CGTrader.

Check that you have the right to redistribute both before making this repository or the game public.

The signing key in `android-extra` is a throwaway key for direct APK installs. Use a new private key for the Play Store.

## Your soldier

`www/soldier.js` is the user's soldier outfit and helmet (FBX), converted by `tools/soldier/conv.py` onto the game's 17-bone rig and reduced to about 31k triangles. It shows on the Profile screen, and as your body in third person (Settings > Third person view). Scoping in switches back to first person.

## Houses you can enter

Nine houses in Kanpur, and about every third building on the old map's bazaar street, are 3-storey houses (`Ghar_*` in `www/world.js`): front door, stairs to every floor and the roof terrace, cover on each floor, a water tank and a chest-high wall on the roof. Loot can spawn upstairs and on roofs. Bots stay on the ground, so climbing is a real way to hide.

## Crowd and breakable stalls

`www/crowd.js`: about 22 people near you walk, browse stalls, sit on benches and squat on the ghat. Any gunshot or blast nearby makes them freeze, duck, then run to a safe exit (galis, road ends, walk-in house doors) or hide behind cover, each on their own timing, route and lane. Hitting one costs 20 Aura; people who reach safety near you, or after you clear enemies near them, give 8 (offline only). Online, only the panic trigger is sent. Veg carts, chai stalls, matka stacks, benches, chowkis and umbrellas break under fire and reset each round (synced online).

## Lite graphics (iPhones and small phones)

`Auto` picks **Lite** on every iPhone and iPad, on phones that report 3 GB of memory or less, and on any phone where the page was killed while starting. Lite uses `#ifdef LITE` shaders (4 lights, one shadow tap, no normal maps), 256 px textures (`www/tex/lite-*.jpg`), smaller shadow maps and render size, a smaller crowd, and compiles its shaders one at a time. If it still crashes or runs slowly it goes lighter by itself. Lite is fixed at start, so switching to or from it reloads the page.

`www/bodies.bin` holds the character bodies and gloves, sculpted ahead of time by `node tools/bodies/bake.js`. Run it again after changing `bodyMesh`, `handMesh` or `netMesh` in `www/world.js`.

## People

`www/folk.bin` holds the city's people: man, kurta, saree, suit, policeman and the Free Roam player. They are sculpted by `tools/folk/folk.js`. After a change there run `node tools/folk/bake.js` (needs Playwright and Chrome).

## Bots in Friends rooms

`www/netbots.js`: whoever creates the room picks how many enemy bots (none to 7) and how hard. One phone, the longest-standing player's, runs them and sends their positions 10 times a second; the others draw them like friends. If that phone leaves or goes quiet for 3 s, the next player's phone takes the same bots over. The match server only relays, so nothing changes there.

## 1v1, 4v4 and the places

`www/match.js`. The room's creator picks the match (Free for all, 1v1, 4v4) and the place; "Random" picks one that suits the match. The same matches run alone against bots from the main menu, with no internet.

- **1v1**: rounds, first to 5. Both start at opposite ends and swap ends every round. After 32 s the circle closes, so nobody can hide. With three or more friends in the room the winner stays on and the loser goes to the back of the line.
- **4v4**: first to 30. Friends on the same side play together against bots. Bots fill every empty place and give it up when a friend walks in. No friendly fire. Your side is always blue, theirs always red.
- **Score**: every phone counts, the longest-standing player's count is the official one (sent twice a second). If that player leaves, the next one carries on with the same score.
- **Places** (`PLACES`): Kanpur's ten are in `www/kanpur.js`, the old map's twelve here. The first four of the old ones keep their order, because older versions know them by number. Extra cover for the small places is in `buildArenas()`; it must not use the world's random numbers, or phones would build different cities.
- **Older versions** in the room: only Free for all in the first four places is offered, and the lobby says who needs the update.

## Phones, browsers and slow connections

- **Device quirks** live in `www/device.js`: weak-phone check, Brave (its made-up memory size is ignored), a clear message when WebGL 2 is missing, back button and Safari edge swipe pause the match instead of leaving, sound wakes up after a call.
- **Realistic graphics** (`www/real.js`): procedural noise, normal and roughness maps, ambient occlusion, soft sun shadows, subsurface scattering, planar reflections, water caustics, Fresnel rim light, volumetric fog, emissive bloom and ACES filmic tone mapping. It is offered in the Graphics menu only on devices that pass `realDevice()` (a real GPU, 4096 px textures, desktops with 4+ cores, Android with 8 GB and 8 cores; never iPhones). Other devices play on Low, and Auto uses Realistic only where the device passes. If Realistic cannot hold 30 FPS at its lowest step in Auto, it is dropped for that browser (`realFail`).
- **Graphics** adjust by themselves: normal, then lighter step by step while it runs slowly (`pace` in `www/help.js`), Lite from the start on weak phones, and an even 30 FPS when nothing is left to lower.
- **Direct line** (`www/netsrv.js`): in a room every pair of phones also tries a direct WebRTC line for movement and bots. Lower ping, no waiting for lost packets, and about four times fewer messages through the server. The server stays the backup and still gets one movement packet in five for its speed check. Friends in a room can therefore see each other's IP address. `?direct=0` on the link turns it off.
- **Bots** are run by a strong phone when there is one, so an iPhone or a small phone that hosts does not have to.
- `www/soldier.js` (1.2 MB) is only fetched for third person and the Profile screen.
