[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/mattchen1029/point-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/mattchen1029/point-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Clockmaker's Attic

A small original point-and-click adventure, built for make.fun's [“Make the best point and click game” bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

You are Pip, a young clockmaker's apprentice. The old clock in the attic stopped at midnight, its moon gear is locked in a cabinet, and Old Bram — dozing in his armchair — remembers everything you do. Find the gear, wake the clock, and give the attic its heartbeat back.

## How to play

- **Click** the room to walk there. **Click** the clock, the cabinet, or Bram to look and talk.
- **Click** an item in your pocket to pick it up, then **click** something in the room to use it there.
- **Tab** cycles the hotspots, **Enter** uses the focused one, **1–3** pick up pocket items, **Esc** cancels.
- The game is one scene, three hotspots, one NPC who remembers, and a short puzzle chain: key → cabinet → moon gear → clock → ending.

## Run it

No build step, no network. Serve `game/` with any static server and open `game/index.html` in desktop Chrome, for example:

```sh
python3 -m http.server --directory game 8080
```

Or open `game/index.html` directly from disk — every script, picture and sound is a file under `game/`.

## Screenshots

`?shot=start`, `?shot=mid` and `?shot=end` open the game at three fixed moments (opening, the gear found, the ending) for repeatable screenshots.

## Files

- `game/` — the game itself: `index.html` plus one clear job per file under `game/src/` (`main.js` loop, `world.js` rules, `render.js` painting, `dialogue.js` words, `inventory.js` pocket, `audio.js` synth sounds, `input.js` mouse and keys, `shots.js` screenshot scenes).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`).
- `screenshots/` — three screenshots taken of the game running in a browser.
