# point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/minaverse/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/minaverse/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Lamplighter's Last Night** — a point-and-click lighthouse tale. Storm night at Gull Rock lighthouse: the great lamp is dark, the ship *Albatross* is coming through the black water, and old Keeper Maren has gone quiet by the stove. Oil the lamp, bribe her cat Bramble with a fish to reach the key, unlock the drawer for the flint, and light the lamp before the ship reaches the rocks. Maren remembers what you did — feed her cat and she will never forget it.

## Screenshots

![Start](screenshots/1-start.jpg)
![Gameplay](screenshots/2-play.jpg)
![Ending](screenshots/3-end.jpg)

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Mouse to look around, click to examine, take and talk; click an inventory item, then click where to use it. Esc puts an item away.

## How it is built

Plain static files under `game/` — no build step, no network requests at runtime, no libraries. The scene is painted on one canvas (`game/src/render.js`); the story text lives in `game/src/story.js`; the puzzle rules in `game/src/world.js`; inventory, dialogue, input, sound, boot and deterministic screenshot scenes in their own files under `game/src/`.

Deterministic screenshots: `?shot=start&seed=1`, `?shot=play&seed=1`, `?shot=end&seed=1`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=bluurina&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
