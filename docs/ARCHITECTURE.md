# How the code is organised

Ghat Zero is plain JavaScript and WebGL2, with no bundler and no game engine. What is in `www/` is what ships, on the web and inside the Android app.

```
www/
  index.html            page markup and the ordered list of scripts
  sw.js                 offline play on the web
  manifest.webmanifest  "install as app" details
  css/                  base, HUD, screens
  js/
    main.js             boot and the frame loop. Start reading here
    core/               device storage, settings, match state, sound
    engine/             maths, shaders, textures, meshes, rendering
    world/              map, collision, path finding, characters
    bots/               the enemy brain, bot bodies, zombies
    player/             movement, rifle, camera, aim help, third person
    modes/              rules and loot, zone, match, waves, Aura Hunt, training
    online/             Friends mode
    ui/                 HUD, menus, input, minimap, Profile
  assets/
    models/             baked map, rifle and soldier (generated, do not edit)
    icons/
    fonts/              created by `npm run vendor`, not in git
android-extra/          the Android activity and the test signing key
scripts/                vendor, check and deploy helpers
tests/stress.js         in-page stress tests
tools/soldier/          converts the soldier FBX into assets/models/soldier.js
```

## Two rules that matter

1. **Script order matters.** The files in `js/` are classic scripts that share one global scope. A file may use anything at run time, but code that runs while the page loads can only use files listed above it in `index.html`. The exception is `js/bots/enemy-brain.js`, an ES module with no dependencies.
2. **A new file goes in two lists:** `index.html`, and `FILES` in `sw.js`. Miss the second and offline play breaks. `npm run check` catches both.

## Where to change things

| To change | Open |
|---|---|
| Players, damage or loot in a mode | `js/modes/rules.js`, or the top of `js/modes/aura-hunt.js` |
| How clever or accurate enemies are | `SKILL` in `js/player/aim-help.js` and `js/modes/aura-hunt.js`, then `js/bots/enemy-brain.js` |
| The map | `js/world/map.js` |
| The rifle and movement | `js/player/player.js` |
| Graphics presets | `PRESET` in `js/engine/scene.js` |
| Buttons, menus and settings | `index.html`, `css/`, `js/ui/input.js` |
| The matchmaker or relay | `js/online/config.js` |

## Short names you will meet everywhere

| Name | Meaning |
|---|---|
| `G` | the match: mode, state, score |
| `pl`, `gun`, `au` | the player, the rifle, Aura |
| `bots`, `zs` | rival players, zombies |
| `W` | the world: walls, grid, loot spots |
| `E` | the engine: meshes, buffers, quality |
| `opt`, `store` | settings, and saved data on the device |
| `net`, `hunt`, `zone` | Friends room, Aura Hunt round, shrinking circle |
| `$('id')` | `document.getElementById` |

`js/modes/story.js` is switched off, but other files still call into it, so it cannot simply be deleted.
