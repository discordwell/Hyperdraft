# Runs a player keeps

The owner, 2026-12-24: "we should store run histories locally but only on demand".

## What the player gets

- **An ending has KEEP THIS RUN.** One press stores the whole run in this browser, and the button is then the way to its page.
- **Without the press** nothing of a run stays but its mark in the row of last runs: won or lost, the difficulty, the date, how
  far it got and what beat it. The run that ended last stays until the next one begins, for WHY DID I LOSE?.
- **The row of last runs** goes from the oldest at the left to the newest at the right, which is a little larger. A mark's words
  begin with its date. The mark of a kept run is a button and opens its page. Kept runs that have no mark any more stand before
  the row as one button, `+3`.
- **The page of a kept run** lies over whatever stands. It has the map with the way the run took and beside it every stop: what was
  offered and what was taken, each fight with its turns and the health each of them cost. Then the deck, the relics, health and
  gold at the end, and WHY DID I LOSE? for a lost run. SAVE AS A FILE and DELETE are on it; DELETE asks once, in its own place.
- **Nothing is taken away to make room.** Where the browser has no room for one more run, the button says so and offers the file.
  What an older build of the game stored by itself counts as kept.
- **It stays in his browser.** RECORD RUNS in Settings says only whether runs are sent to us. With it off he can keep runs all the same.

## What a game writes

**An ending of your own** places the button, beside `<WhyLost>` and on a won run too:

```tsx
import { KeepRun } from "../../../packages/shell/src/kept/Keep.tsx";

<KeepRun labels={{ keep: "KEEP THIS RUN", open: "OPEN THIS RUN" }} style={{ position: "absolute", left, top, width, height }} box={{ position: "absolute", left, bottom, width }} />
```

`style` is its place and look, `labels` its words as your other buttons are written, before the press and after it. `box` is the place
of the two lines that say there is no room, with a button for the file under them. It draws nothing on a run that goes on.

**A row of ways on with one button more than it has room for:** `useRowFits(sizes)` (`ui/row-fits.ts`) gives the row its letters, the
largest of `sizes` at which all of it stands on one line, and at none of them the smallest on two. The row takes `ref` and `style`, each
button `ROW_LETTERS`.

**A test** has a run that has ended and was recorded from `endedRun(client, state, "won")` (`packages/shell/test/ended-run.ts`); a frame's state
alone draws no button.

**A title of your own** has the row by `<LastRuns />` already. `most` is how many marks there is room for: each is 20 px wide on a
desk and the newest 26, on a phone each is a finger wide. A row you draw yourself goes by three things: `store.past.last`
(newest first), `<RunMark>` from `ui/Past.tsx`, and `store.shelf.runs()` with `store.openKept(runId)` for the ones he kept.

**What ended a run that no foe ended:** `runSaid` may give `by.says`, a sentence of your own ("They closed in."). It stands where the
shell would say "It beat you in act 2.", on the ending and in the mark's words.

**The page needs nothing of you** on `packages/core`: the run is stepped once more by the build that played it, and read from what the
page already knows (the map, rewards, shops, your names for what a button does). Fights come from the engine's `marks` and `opening`.
A game with an observation of its own has its fights there and no offers, till it hands the run over in the shape
`src/kept/tell.ts` reads: `sort: { observation: (o) => ... }` in `defineGame`, with `run` (act, health, gold, deck, relics, the map
and where on it) and `screen` (what stands open: a reward, a shop, a fight). Put It Down does it in 45 lines, in its
`client/kept.ts`, and its page is whole. Do not call your fight's view `encounter`: by that name the shell takes it for one of
`packages/core`.

**A rule of yours over every drawer** (`[data-region^="drawer-"]`) leaves this page out: `:not([data-spread])`. It fills the window and has
measures of its own, and one game's rule for a drawer at the side stretched it.

## What to know

- A run is told right after it is kept, a few milliseconds at a time, and the story is stored beside it. A later build of the game,
  which could not step the run again, draws the same page from that.
- The browser has about 5 MB for all games together. A run of 280 to 490 steps takes 14 to 24 KB and its story 42 to 55 KB (Last Train, measured). A run is kept only while the
  save of the next one still fits beside it.
- `src/kept/shelf.ts` is what lies in the browser, `story.ts` what a story is, `tell.ts` how it is told; `test/kept.test.ts` proves them.
