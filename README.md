# UMBRA ATLAS

Navigate by gravity. Survive in planetary shadows. Chart a dying star system and return with at least three scientific discoveries before Helios collapses.

## Play

Open `game/index.html` in desktop Chrome. No install, network connection, or build is needed.

- Click a site to engage autopilot; WASD or arrow keys give manual thrust.
- Space scans a reachable unexplored site; R uses the unlocked relay near Silt Archive.
- F opens the field lab at a nearby charted site when the ship is slow enough. Choose remote telemetry (3% fuel, 2.8s, +12 science) or specimen recovery (8% fuel, 5.5s, +28 science and a site-specific perk). Each site permits one completed sample. Time and stellar flares continue during sampling; aborting does not refund the spent fuel.
- E extracts at Haven Gate after at least three discoveries.
- Planetary shadows block passing flares; refuel at Boreal and repair at Anvil.
- Science discoveries unlock route and survival advantages. Return early or explore deeper.

## Verify locally

```sh
node tests/flight.test.cjs
python tests/browser.py
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Official competition: https://make.fun/bounty/best-space-exploration-game-20261204-1200

Local V2 candidate only. Official pre-submit check confirms the competition window, snapshot, MIT license and Node entrypoint. It fails transcripts_present; official RULES.txt line 116 explicitly excludes ordinary ChatGPT account exports without provider usage. No submission, public repository or wallet operation has been performed. Do not fabricate or relabel transcripts. See BLOCKED.md.
