# Ghat Zero

An offline first-person battle royale. Parachute onto a map that is half Varanasi (river ghats, bazaar, basti lanes) and half western town, loot, outlast smart bots and zombies, and be the last one standing. No internet, no accounts, no game engine: plain JavaScript and WebGL2.

- **Web:** https://vaibhav-cmd-byte.github.io/ghat-zero/ (live once Pages is on, see below)
- **Android:** `GhatZero.apk` in [Releases](https://github.com/Vaibhav-cmd-byte/ghat-zero/releases/latest)

| Mode | Players | Zombies |
|---|---|---|
| Easy | 5 | 8 |
| Medium | 10 | 16 |
| Hard | 15 | 20 |
| Waves | just you | endless |


## Aura Hunt (the main mode)

The stronger your aura, the more they hunt you. 8 players, 3 minutes, small arena.

The light went out over the ghats, and anyone who loses all their Aura becomes one of the infected. Your little brother Chhotu is one of them. Bring him enough Aura and he comes home, then help Nani, Raju, Masterji and Meera. Each one gives you a perk. The first round starts with a short playable guide (`www/guide.js`).

- Kills give you Aura. Killing a player takes everything they are carrying.
- Carrying Aura makes you glow: faster and stronger, but easier to see and easier to hurt.
- The brightest player wears the crown. Past 90 Aura everyone, zombies too, goes after them.
- Bring it back to the person you are saving. They stand in the gold light, marked by name on the map. Go down first and you lose what you carried.
- Aura counts double in the last 30 seconds. Most banked wins.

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
