# Pelagic

Started by `pnpm yard new` on 2026-12-19, from the owner's sentence:

> It's a game about fighting through teh deep sea but it plays like MTG.

Stops: the three default stops: the theme, Act 1, the finished game. The run is `yard/runs/pelagic/`: its `STATUS.md` says where it stands, and `pnpm yard advance --game pelagic` moves it.

## This folder

| Path | Holds | Written by |
|---|---|---|
| `game.json` | The manifest: where each part of the game is. Every command takes the game by `--game pelagic`. | `yard new`; a stage that builds a part names it here |
| `content/` | The pack. Until T4 and A3 replace it, the scaffold's stand-in, marked as such (`harness/scaffold/mark.ts`). | T4, A3, A4 |
| `test/` | The pack's tests, run by `pnpm game`. | the gameplay lane |
| `bible/` | `story.ts` (T2), `screens.json` (T2: the screen list marked against the parity tables), `plan.ts` (T4, from the mechanic's synthesis; the checks read it here), `rules.json` (A1). | T2, T4, A1 |
| `mechanics/`, `examples/` | The mechanic module and its examples. | T4, A1 |
| `players/`, `variants/` | The pilot's weights; the variants. | A2, F4 |
| `client/` | The game's screens on the shell: T7 copies the client template here and names it as the manifest's `client`. The shell itself is the harness's: what it lacks is an ask to the harness naming its file. | the graphics lane |
| `skin/`, `style/`, `art/`, `audio/` | The client's skin, the style's pose plan (`style/poses.json`), the art tables, the cue table. The style packet is with the documents, `style/packet-<style>.md`. | the graphics lane |
| `wiki/` | The wiki's game data. | W1, F5 |

The game's documents (its research, the story's drafts) are in `docs/yard/pelagic/`. Its pictures are in `art-runs/yard-pelagic/`, kept in Git LFS.
