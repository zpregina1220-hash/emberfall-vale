# Emberfall Vale — Lanterns of the Hollow Dawn

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/zpregina1220-hash/emberfall-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/zpregina1220-hash/emberfall-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Built for the [make.fun bounty](https://make.fun/bounty/best-open-world-game-20261224-0000).

A complete, original open-world adventure that runs offline in a desktop
browser from static files. No network requests, no image or audio assets:
every sprite is drawn with canvas code and every sound is synthesised.

## The world

One connected vale (3840×2560) with six districts joined by roads:

- **Emberfall Village** — houses, shops, the Ember Inn, a windmill, villagers
- **Whisper Pinewood** — pine forest, a lumber camp, the Moonherb Grove
- **The lake and Hollow Lighthouse** — crossed by boat from Lakeshore Dock
- **Beacon Hill** — the Dawn Beacon above a river bridge
- **Ruins of Aurel** — broken pillars, the Aurel Gate, the Warden Court
- **Frostveil Peak** — snow, crystal spires and the Frostveil Shrine
- **Saffron Dunes** — sand, cacti, an oasis and a caravan camp

## The adventure

A seven-step main quest routes you across the whole vale and back: meet
Elder Maren, light the village lanterns, gather a Moonherb, cross to the
ruins (on foot, on Ember the horse, or by boat), defeat the Stone Warden
boss, claim the Dawn Crystal, and light the Dawn Beacon. The quest card,
compass, minimap and full map (M) always show the task and the amber
route to the objective. Off the quest path: shade wisps to fight, five
treasure chests, twelve hidden ember shards, villagers with their own
lines, a day cycle, district music, and autosave.

## Controls

- WASD / arrows — move (walk, ride, sail)
- Shift — sprint / gallop
- E — talk, light lanterns, mount the horse, take the boat, open chests
- Space / mouse click — sword swing (mouse aims when idle)
- M — full map with route · H — help · N — sound · R — restart

## Run it

Serve the `game/` folder with any static server, or from this directory:

```
node serve.ts        # then open http://localhost:8080
```

Hand the entry in with the make.fun program:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output and writes
`dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## Source layout

- `game/src/worldData.js` — geography: districts, roads, landmarks, quest
- `game/src/terrainPainter.js` — paints the whole vale once, off-screen
- `game/src/characterArt.js` — hero, horse, boat, villagers, wisps, boss,
  houses, landmarks and trees, all drawn in code
- `game/src/hudMap.js` — quest card, minimap, full map, route ribbon, HUD
- `game/src/soundSynth.js` — WebAudio music and effects, per district
- `game/src/main.js` — game loop, movement, combat, quest and interactions

Screenshots in `screenshots/` are real renders of the game staged with
`?shot=cover|horse|ruins|map`.
