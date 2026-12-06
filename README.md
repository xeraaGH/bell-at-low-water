# The Bell at Low Water

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000/xeraaGH/bell-at-low-water/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000/xeraaGH/bell-at-low-water/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete point and click harbour tale in the browser. Low water, dusk,
and the harbour bell silent when it should be ringing the ferry in.

You are **Wren**, the bell-ringer's apprentice. The ferry *Moth* is heeled
over on the mudflats with nine passengers and a cargo of eels. Fog is
shutting the channel. The bell rope has snapped, the channel lantern is
empty with a damp wick, and **Bram** the ferryman is mending his net like
nothing is wrong. Something is wrong.

Fix it the way the story tells you to: read the notice board, borrow the
iron tide ruler, pry the swollen crate, re-rig the bell, dry the wick with
last month's regatta poster, earn Bram's storm matches — he remembers
exactly what you said to him — light the lantern, and ring the harbour
signal. Three slow, one quick. Bring her home.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts        # then open http://localhost:8080
```

No network, no build step, no libraries: the painted harbour, both
characters, and every sound (bell tolls, gull, ferry horn, lapping water)
are drawn and synthesised by the game's own code.

- **Click** a hotspot to walk there and use it; brass rings mark what answers.
- **Click a pocket item**, then a hotspot, to use the item there.
  Double-click an item to look at it.
- **A / D or arrow keys** walk, **E** uses the nearest hotspot,
  **Tab** cycles hotspots, **1–4** pick dialogue choices,
  **Space** advances dialogue, **H** toggles the rings, **M** mutes.

## Source layout

- `game/js/scene-painting.js` — the painted harbour: sky, moon, ferry,
  mudflats, pier, bell tower, lantern, notice board, fog.
- `game/js/character.js` — Wren's walk and Bram mending his net.
- `game/js/dialogue.js` — the dialogue-graph runner and every conversation;
  Bram's memory lives in the game state his lines read back.
- `game/js/inventory.js` — Wren's pockets: items, painted icons, the strip.
- `game/js/puzzles.js` — the hotspots and the clue-driven puzzle chain.
- `game/js/audio.js` — WebAudio synthesis: bell partials, horn, gull, lap.
- `game/js/main.js` — state, render loop, input, ending, screenshot staging.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` via `vendor/makefun-game.ts`.

Built for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

MIT licensed; see `LICENSE`.
