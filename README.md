# The Last Lighthouse

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yologie/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yologie/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click adventure in one rich scene: the lamp
room of a lighthouse on a storm night. You play **Wren**, a young keeper.
The great lamp has gone dark and the dawn tide is coming — relight it before
morning.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network, no
install — the game is plain static files and plays offline.

- **Click a hotspot** — Wren walks over first, then the action runs at once.
  Hovering a hotspot changes the cursor and shows its verb label
  ("Look at lamp", "Talk to Bram", "Unlock chest", ...).
- **Click an inventory item** to select it, then click a hotspot to use it
  there. You start with the **Brass Key** and the **Flint Striker**.
- **Click a dialogue line** to advance to the next one.
- **R** starts the night over. **M** mutes. **Esc** drops the selected item.

## The puzzle

1. Talk to **Old Bram**, dozing by the stove — he tells you the lamp needs
   oil, and the oil can is in the sea-chest. He remembers what you did: find
   his lost pipe in the rope coil first and his hint gets warmer.
2. Unlock the **sea-chest** with the Brass Key, then take the **Oil Can**.
3. Use the Oil Can on the **lamp** to oil the wick, then strike the
   **Flint Striker** — the lamp lights, the beam sweeps, dawn breaks.

Wrong uses answer with story dialogue, never silence ("No oil yet — the wick
would just smoke.").

## The game

- All art is painted in canvas code: night sky, stars, sea, the lamp-room
  interior, the brass lamp (dark, then glowing), Wren in her yellow oilskin
  and red scarf, Old Bram, the sea-chest, windows, charts. No image files.
- All sound is WebAudio synth in code (clicks, chimes, the flint strike, a
  win arpeggio). No audio files.
- Source is split into files with one clear job each under `game/src/`:
  `config.js` (data and dialogue), `world.js` (state and puzzle logic),
  `input.js` (clicks, hover, verb labels), `render.js` (painting),
  `dialogue.js` (dialogue box), `audio.js` (synth sounds), `shots.js`
  (deterministic `?shot=` states), `main.js` (loop and wiring).

## Screenshots

Four real renders of the game's own code in `screenshots/`:
`1-cover.jpg` (opening), `2-talk.jpg` (talking to Bram), `3-chest.jpg`
(chest open, Oil Can in inventory), `4-lit.jpg` (lamp lit, win line).

## License

MIT — see [LICENSE](LICENSE).
