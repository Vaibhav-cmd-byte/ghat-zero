# Ghat Zero

A first-person battle royale you can play fully offline, or with friends over the internet. Parachute onto a map that is half Varanasi (river ghats, bazaar, basti lanes) and half western town, loot, outlast smart bots and zombies, and be the last one standing. No accounts, no game engine: plain JavaScript and WebGL2.

- **Web:** https://vaibhav-cmd-byte.github.io/ghat-zero/ (live once Pages is on, see below)
- **Android:** `GhatZero.apk` in [Releases](https://github.com/Vaibhav-cmd-byte/ghat-zero/releases/latest)

| Mode | Players | Zombies |
|---|---|---|
| Easy | 5 | 8 |
| Medium | 10 | 16 |
| Hard | 15 | 20 |
| Waves | just you | endless |
| Friends | 2 to 6 real players | none |


## Aura Hunt (the main mode)

The stronger your aura, the more they hunt you. 8 players, 3 minutes, small arena.

The first round starts with a short training (`www/guide.js`). Kills show a COD-style card (Eliminated, score lines, medals) and the round ends on a Victory/Defeat scoreboard.

- Kills give you Aura. Killing a player takes everything they are carrying.
- Carrying Aura makes you glow: faster and stronger, but easier to see and easier to hurt.
- The brightest player wears the crown. Past 90 Aura everyone, zombies too, goes after them.
- Bring it to the gold light, marked BANK on the map, and stand in it. Go down first and you lose what you carried.
- Aura counts double in the last 30 seconds. Most banked wins.

## Friends (online)

Menu > Friends > type your name > **Make a room**, then send the link or the 4-character code. Works between the Android app, iPhone Safari and PC. 5-minute rounds, most kills wins.

- **No game server.** Phones connect directly to each other (WebRTC, one link per pair). The public PeerJS matchmaker only introduces them, and its relay is used when two networks block a direct link. On the same Wi-Fi or hotspot the game data stays between the phones, but the matchmaker still needs internet to connect.
- **Lag handling.** 20 position updates a second. Friends are drawn a moment in the past, adjusted to each link's jitter and each phone's frame rate, and predicted ahead when a packet is late. The shooter's screen decides hits; the target checks them.
- **No Bluetooth.** Safari on iPhone has no Web Bluetooth, and browsers cannot act as the device being connected to.
- It trusts the players: fine for friends, not cheat-proof for strangers.

Matchmaker and relay addresses are at the top of `www/net.js`. For a public launch, run your own PeerServer and TURN relay instead of the free shared ones.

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
| `www/enemy-ai.js` | The bots' brain: senses, memory, decisions, aim |
| `www/help.js` | Enemy markers, aim help, tips, Aura, auto quality, speed test |
| `tests/stress.js` | In-page stress tests: loot, zone, player types, edge cases |
| `www/net.js` | Friends mode: rooms, phone-to-phone links, lag handling, hits |
| `www/bots.js` | Bot bodies, zone, loot, match flow, minimap |
| `www/game.js` | Player, rifle, zombies, input, sound, HUD |
| `www/world.js` | Map layout, collision, pathfinding, character models |
| `www/engine.js` | WebGL2 renderer and generated textures |
| `www/kit.js`, `www/gun.js` | Baked map pieces and rifle model |

Every push to `main` builds a new APK and redeploys the website.

## Third-party assets

- `kit.js` is baked from the building scripts of the "GTA India" Unreal project (`tools/blender/kit_*.py`). That project came without a licence file.
- `gun.js` is converted from a supplied rifle model whose files mention CGTrader.

Check that you have the right to redistribute both before making this repository or the game public.

The signing key in `android-extra` is a throwaway key for direct APK installs. Use a new private key for the Play Store.

## Your soldier

`www/soldier.js` is the user's soldier outfit and helmet (FBX), converted by `tools/soldier/conv.py` onto the game's 17-bone rig and reduced to about 31k triangles. It shows on the Profile screen, and as your body in third person (Settings > Third person view). Scoping in switches back to first person.

## Houses you can enter

About every third building on the main bazaar street is a 3-storey house (`Ghar_*` in `www/world.js`): front door, stairs to every floor and the roof terrace, cover on each floor, a water tank and a chest-high wall on the roof. Loot can spawn upstairs and on roofs. Bots stay on the ground, so climbing is a real way to hide.

## Crowd and breakable stalls

`www/crowd.js`: about 22 people near you walk, browse stalls, sit on benches and squat on the ghat. Any gunshot or blast nearby makes them freeze, duck, then run to a safe exit (galis, road ends, walk-in house doors) or hide behind cover, each on their own timing, route and lane. Hitting one costs 20 Aura; people who reach safety near you, or after you clear enemies near them, give 8 (offline only). Online, only the panic trigger is sent. Veg carts, chai stalls, matka stacks, benches, chowkis and umbrellas break under fire and reset each round (synced online).
