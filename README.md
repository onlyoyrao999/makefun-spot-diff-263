# makefun-spot-diff-263

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/onlyoyrao999/makefun-spot-diff-263/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/onlyoyrao999/makefun-spot-diff-263/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Twin Gardens** — an original spot-the-difference game with three hand-drawn
canvas scenes (a garden cottage, a harbor at dawn, a night market), nine
quiet changes hidden in each twin picture, numbered rings on every find, a
live "differences left" counter, a countdown clock, streak scoring, a
breathing hint ring, wrong-click penalties, three paces, and full keyboard
play with a mirrored magnifier. No libraries, no network: plain static files.

## Run it

Serve the game folder with any static server, then open it in a desktop browser:

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Click either picture where it differs from its twin. Arrow keys move the
magnifier, Enter marks, H asks for a hint, R restarts, N goes to the next scene.

To hand the entry in, `node main.ts` copies `game/` and `screenshots/` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.

<sub>Entered on [make.fun](https://make.fun/?ref=q3x6s4nv&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
