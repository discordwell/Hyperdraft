# Harness HI: what an open item waits on, the cold read's seats, a gate's records, the shell's six asks

2026-12-09 and 10. Two builders side by side, cut from the trunk `8ebb1e85b` (harness unit HH): HI-A on `yard-hi-a`
(`yard/harness`, `yard/loops`, `yard/packages/lint`, `docs/yard/harness`) and HI-B on `yard-hi-b` (`yard/packages/shell`,
`yard/harness/scaffold`, `yard/packages/core`, `yard/packages/protocol`). The checker merged B into A (`961a1a446`, no
conflict, no file touched by both), made the lines each left for the other, and fixed five small defects, each with its
test. The builders' own reports: `harness-HI-a.md`, `harness-HI-b.md`. The independent check: `harness-HI-check.md`.
The harness names no game. Nothing under the live run, the live lanes, `yard/games/delve`, `yard/runs/delve` or
`yard/packages/client` was written.

## The asks, answered

Nine asks open to the harness in `yard/runs/delve/asks.jsonl`. The asks file is the live run's: the session that
merges this branch into the trunk closes each, with its line here.

| Ask | Answer | Commits |
|---|---|---|
| `T7-cold-read-seat` | The cold read's long speech is one person's words, twice the longest story line the game shows and never under 60 words, and a game too small to calibrate on its own lines borrows the reference's for that plant; on a copy of delve's lane the panel seats and asks its lines. | `8f8103194` |
| `T7-narrate-felled` | The foes' turn names each act by the foe of its kind still standing when it acts: a foe the step's log felled before its act opens is passed over, so the second Salt-Eel's bite is told as Salt-Eel 2's. | `c0d8cf0cd` |
| `T7-fall-cut` | A cut waits until every figure going has gone, so a fight won swaps to its reward after the last foe has fallen; at off nothing waits for a fall. | `94ffa58e5` |
| `T7-knock-edge` | A hit figure's knock and lean shrink to the room between its drawing's back and the stage's edge behind it, at every motion level, and a pose that alone stands out is stepped in. | `9aaf9a8ad` |
| `T7-shield-digits` | The shield's number is set by its digits (19 for one, 14.5 for two, 9.7 for three, by the plate's unit), so a Guard of 10 or 100 stands inside the shield. | `3d6593194` |
| `T7-unread-name` | With Names on, the unread stamp writes its name under it as every chip does: the game's unread glyph's title, else "Unread". | `70d03c5a4` |
| `T7-undo-start` | The Undo button says "Nothing to undo yet." before any step on the page, and "You can't take back your last move, because it showed you something you hadn't seen." after one that cannot be taken back. | `53b36e4f3` |
| `T7-screens-build` | A gate makes the composed screens again with the game's own screens tool when they are not of the build it gates (or the folder changed since the gate filed them), files which build they are of, and commits them with the round's records; the game names its tool in its manifest (`art.screens`). | `78dc0b38c`, `90edb3a33`, `3e2b293e3` |
| `T7-screens-stamp` | A build's id leaves out the commit: the shell writes it to `build.json` beside the page, never into the bundle, and the id does not read that file, so two builds of one tree have one id and the screens' stamp names it. | `6a8745358`, `78dc0b38c`, `87d6301b6` |

`T7-screens-build` and `T7-screens-stamp` were filed at T7's r6 and r7 gates (01:38 and 03:07 UTC), after the builders
started. HI-A's item 4 and HI-B's build file answer them. `T7-screens-build` holds once delve's manifest names its tool
(below).

## Not answered

Four asks filed at T7 r6's gate, after the builders started, are open to the next unit:

- `T7-tip-on-open`: a tooltip opens on a pointerenter the page's own change caused (`ui/Tip.tsx useTip`).
- `T7-rest-walk`: the page reports rest before the last walk's last pixels (`stage/director.ts`, `ui/presence.ts`).
- `T7-wide-card-words`: a wide card's picture window grows with the face's width (`ui/card/Card.tsx`).
- `T7-names-card-size`: with Names on, a card's glyph names are 6.82 px, and `screen.text-size` reads Names off.

Also not built:

- The owner's line as a plant on a game other than the first. On delve's route, every reader fails it only because
  "carbon" and "Dot" are not yet known there, and each says a person would say it. Laid where its words are known, three
  of the four readers pass it. So on delve the plant tells nothing about a reader. The fix is a design for the next
  unit: by the probe, a plant that is right would seat no panel (`harness-HI-check.md`, finding 6).
- The one-line end screen (`T5-chassis-text`), which waits on a game's ending panels.

## Built without an ask

- **What an open item waits on** (HI-A, `b2216c2ca`, `7894e1793`; the HH check's finding 2). Every open item carries
  two fields the shapes' schema requires: `ask` (ids of filed asks) and `band` (a band check's id). The runner never
  reads the words for an id. An item on filed open asks waits; one with a band goes to the band loop, its words in the
  band round's why, and opens no look round; both empty, the lane's own, for a look round. An ask never filed, a band
  field that is no band check of the stage, or both on one item fail the round. The checker's change (`e0460c36c`): an
  item whose band passed at its gate is settled (a journal row), not a failed round.
- **A gate's records** (HI-A, `78dc0b38c`, `90edb3a33`; HI-B, `6a8745358`; the checker, `87d6301b6`, `3e2b293e3`). A
  build's id is of what its page is built from: the commit is no longer in the shell's bundle (it stands beside the
  page in `build.json`, which the id leaves out), so a merge that changes nothing the page is built from keeps every
  record. A record kind `screens`, made with a game's own tool. The records a gate makes in tracked paths are committed
  as the round's.
- **The page's start** (the checker, `b275b5cad`). The page and its test hooks start before `build.json` answers; the
  commit is named when it does.
- **The story lints see what the first game built** (HI-A, `a8a0fc6e9`): a tip is a pay; a built game's seams hold
  its acts' closing and opening cutscenes, the act card and the safe place its day 1 opens on. Plants
  `story.act-ends-bare`, `story.tip-pays-nothing`.
- **The voice list leaves off the game's control words** (HI-A, `ed39615d9`): WORDS.md says it; the cold read refuses
  a list that names a word on a button or a link.
- **The scaffold's words** (HI-B, `7889afdc7`): a new game starts from "health", a lone foe with no number and a
  status's note from the turn an intent names it; the contract's fixture states the chassis's own.
- **The wrapper fan as a live plant** (HI-B, `98d415017`; facts step, the checker, `87d6301b6`): laid on a game's own
  frame on every `pnpm gfx:input` and in the facts step.

## What delve's lanes must change to use it

- **Graphics.**
  - `yard/games/delve/game.json`, in its `art` block: `"screens": "yard/games/delve/art/screens.ts"`. Without it a gate
    reads the composed screens as they stand, and `T7-screens-build` holds only for games that name their tool.
  - `client/beats.tsx HOLD.lastFall` (900 ms) can go: the shell's cut now waits for every going.
  - `client/table.tsx hitRoom` can stay or go: the shell keeps a hit figure inside the stage.
- **Words.** Delve's voice page (`docs/yard/delve/words/VOICE.md`, not yet written) leaves off any word delve puts on a
  button or a link, or the cold read refuses it.
- **Gameplay.** Nothing.

## Delve's next gates

T7 ended at r7's gate (03:07 UTC), listed, on the trunk's harness before this branch reached it: every gate passed,
`art.screens` passed, and the cold read examined nothing. The run holds A1 and G1 at stop 1. At delve's next gates
with this branch on the trunk:

- the first gate that reads the client's records makes them again once, because the build id's formula changed;
- delve's composed screens are made again by its tool once its manifest names it;
- open items carry `ask` and `band`;
- the cold read reads delve's lines once its lane runs the reader stage.

This was shown on a copy of the graphics lane: `harness-HI-check.md`, "For the maintainer".

## The first game

It reads and plays as before:

- its text digest: all 101 items the same, "run expert regular 1063010" among them, which no longer stalls;
- its trace gate: 101 played, 0 differ;
- `pnpm game` at two workers: ok, 38 of 38;
- its wiki, byte for byte.

See `harness-HI-check.md` part 6.
