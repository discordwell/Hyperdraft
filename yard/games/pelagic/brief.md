# Pelagic

Started by `pnpm yard new` on 2026-12-19, from the owner's sentence:

> It's a game about fighting through teh deep sea but it plays like MTG.

Stops: the three default stops: the theme, Act 1, the finished game. The run is `yard/runs/pelagic/`: its `STATUS.md` says where it stands, and `pnpm yard advance --game pelagic` moves it.

## This folder

| Path | Holds |
|---|---|
| `game.json` | The manifest: where each part of the game is. Every command takes the game by `--game pelagic`. |
| `mechanics/` | The rules in code: `types.ts` is what every part shares, and `fall/` the one module that plays them. |
| `content/` | The pack: the cards by colour in `pool/`, the starter in `cards.ts`, foes, fights, keepsakes, the map, and the words of the rules. |
| `bible/` | `story.ts` (the story), `screens.json` (the screens), `plan.ts` (the rules as promises, for the checks). |
| `client/` | The game's screens on the shell. |
| `skin/`, `style/`, `art/`, `audio/` | The figures and marks, the style's pose plan, the art tables, the sounds. |
| `players/` | The bot's tools: `watch.ts` prints one fight as it plays it, `measure.ts` plays many, `run-policy.json` is how it chooses between fights. |
| `wiki/` | The wiki's game data. |
| `test/` | The tests. `helpers/water.ts` sets up a fight for one card. |

The game's documents (its research, the story's drafts) are in `docs/yard/pelagic/`, and its rules in `docs/yard/pelagic/anew/rules.md`. Its pictures are in `art-runs/yard-pelagic/`, kept in Git LFS.
