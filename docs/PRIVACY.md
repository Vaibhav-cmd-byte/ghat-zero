# Data and privacy

What the code does today. Update this page whenever `js/online/` or `store` changes.

## Playing alone

Aura Hunt, Easy, Medium, Hard and Waves need no connection. There are no accounts, ads or analytics. On the web, the first visit downloads the game from GitHub Pages.

## Saved on the device

Everything goes through `store` in `js/core/platform.js`, into the browser's local storage under names starting `ghat-`: settings, last mode, best scores, Aura Hunt record, Aura and skin, which tips and training were seen, and the name typed for Friends. Clearing the site or app data removes it.

## Friends mode

Nothing connects until you make or join a room. Then:

| Who | What they receive |
|---|---|
| Players in the room | your name, position, shots, hits and score, and your **IP address**, because phones connect directly |
| The public PeerJS matchmaker | your IP address, the room code, and connection details |
| Google's STUN server | your IP address |
| The PeerJS relay, only when a direct link fails | encrypted game traffic it cannot read |

The code does not ask for location, contacts, microphone or camera. The Android app asks for vibration, plus Capacitor's default internet access.

## Checks on what other players send

- Names are stripped of control characters, cut to 14 characters, and shown as text, never as HTML.
- Oversized messages are dropped, and numbers are limited to sane ranges.
- Hits are limited in rate, damage and distance.

## Known limits

- Friends mode trusts the players. It is not cheat-proof.
- A room code has 4 characters, so a stranger could guess one. Rooms hold 6 players and have no password.
- The matchmaker and relay are free shared services. Before a public launch, run your own and set them in `js/online/config.js`.

## Before a public launch

- **Signing key.** `android-extra/ghatzero-debug.keystore` and its password are public. Anyone can sign an APK that Android accepts as an update to yours. Make a private key, keep it in GitHub Actions secrets, and never commit it. Players will have to reinstall once.
- **Asset rights.** The map pieces and the rifle have no confirmed licence. See the README.
