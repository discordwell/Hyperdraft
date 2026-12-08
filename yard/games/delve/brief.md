# Delve

Started by `pnpm yard new` on 2026-12-08, from the owner's sentence:

> A block-world roguelike deckbuilder in three acts: dig, craft, survive the night and go deeper. The owner's words: themed around Minecraft. It is an original world in every name, creature and picture.

Stops: the three default stops: the theme, Act 1, the finished game. The run is `yard/runs/delve/`: its `STATUS.md` says where it stands, and `pnpm yard advance --game delve` moves it.

## This folder

| Path | Holds | Written by |
|---|---|---|
| `game.json` | The manifest: where each part of the game is. Every command takes the game by `--game delve`. | `yard new`; a stage that builds a part names it here |
| `content/` | The pack. Until T4 and A3 replace it, the scaffold's stand-in, marked as such (`harness/scaffold/mark.ts`). | T4, A3, A4 |
| `test/` | The pack's tests, run by `pnpm game`. | the gameplay lane |
| `bible/` | `story.ts` (T2), `plan.ts` (T3), `rules.json` (A1). | T2, T3, A1 |
| `mechanics/`, `examples/` | The mechanic module and its examples. | T4, A1 |
| `players/`, `variants/` | The pilot's weights; the variants. | A2, F4 |
| `skin/`, `style/`, `art/`, `audio/` | The client's skin, the style packet, the art tables, the cue table. | the graphics lane |
| `wiki/` | The wiki's game data. | W1, F5 |

The game's documents (its research, the story's drafts) are in `docs/yard/delve/`. Its pictures are in `art-runs/yard-delve/`, kept in Git LFS.
