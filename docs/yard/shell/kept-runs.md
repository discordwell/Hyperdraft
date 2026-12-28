# Runs a player keeps

The owner, 2026-12-24: "we should store run histories locally but only on demand".

## What the player gets

- **An ending has KEEP THIS RUN.** One press stores the whole run in this browser, and the button is then the way to its page.
- **Without the press** nothing of a run stays but its mark in the row of last runs: won or lost, the difficulty, the date, how
  far it got and what beat it. The run that ended last stays until the next one begins: SEE THE ENDING on the title leads back
  to it after a reload, and there he can still keep it or ask WHY DID I LOSE?.
- **The row of last runs** goes from the oldest at the left to the newest at the right, which is a little larger. A mark's words
  begin with its date. The mark of a kept run is a button and opens its page. Kept runs that have no mark any more stand before
  the row as one button, `+3`.
- **The page of a kept run** lies over whatever stands. It has the map with the way the run took and beside it every stop: what was
  offered and what was taken, each fight with its turns and the health each of them cost, and beside that what the fight gave and
  took: money, cards, health that came as it ended. Then the deck, the relics, health and gold at the end, and WHY DID I LOSE?
  for a lost run. SAVE AS A FILE and DELETE are on it; DELETE asks once, in its own place.
- **Nothing is taken away to make room.** Where the browser has no room for one more run, the button says so and offers the file.
  What an older build of the game stored by itself counts as kept.
- **It stays in his browser.** RECORD RUNS in Settings says only whether runs are sent to us. With it off he can keep runs all the same.

## What a game writes

**An ending of your own** places the button, beside `<WhyLost>` and on a won run too:

```tsx
import { KeepRun } from "../../../packages/shell/src/kept/Keep.tsx";

<KeepRun labels={{ keep: "KEEP THIS RUN", open: "OPEN THIS RUN" }} style={{ position: "absolute", left, top, width, height }} box={{ position: "absolute", left, bottom, width }} />
```

`style` is its place and look, `labels` its words as your other buttons are written, before the press and after it (`file`: on the
button for the file). `box` is the place of the two lines that say there is no room, with that button under them. `className` is
the class of your own small buttons: with one it has nothing of the shell's look. It draws nothing on a run that goes on.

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
A map that runs down in your game runs down there too with `kept: { map: "down" }` in `defineGame`.
Health and gold are called there what your signs for them are called (`glyphs.health.title`): a ship's page says hull. The most
health one can have is your sign for health, small, in the outline of a large one.
What was done at a stop is told as done ("Fixed Ollie"), in the words UNDO has for the step (`Engine.did`, else the button's own).

**The buttons of that page** are quiet, in the page's own ink, and no style of the shell's stands in the way of yours: write a rule for
`[data-region="drawer-kept"] button` in your sheet and they look as your others do.

**A game with an observation of its own** has its fights there, each with its number of turns, and no map, offers or deck, till it says
what a state of its run shows: `kept: { look: (obs) => ({ act, map, hp, most, gold, deck, relics, fight, offers }) }`. The shape is
`RunLook` in `src/kept/look.ts`: `map` as your own map is drawn from, `fight` while one is on (its turn and who is in it), `offers`
where something lies there to be taken (a reward's, or a shop's shelf). What was played in a turn comes from the engine's `marks`,
one `{ t: "play", card, name }` for each. A card needs a number of its own (`uid`) only where the page is to know it from its equals.
Nothing else in the shell reads this. Put It Down hands its run over as `sort: { observation }` in the shape of `packages/core`,
which the page reads as well.

**A run that this shape has no words for** (people, arms, what became of a wreck) is told and drawn by the game itself:

```tsx
kept: { own: later(() => import("./kept/own.ts").then((m) => m.OWN)) },   // in defineGame; OWN: KeptOwn<Shape>
```

`tells(first)` is called with the run's first observation as the run is stepped again. Its `step(key, before, after, log)` hears of
every action, and its `story(last)` gives what is stored: plain data with the names and texts in it, for a later build that has
other cards draws it too. `Page` draws that under the shell's head, in the room it is given (`KeptOwnProps`). HOLD FAST does it
(`games/viviston/client/kept/`).

**A run that travels on no map of stops** has a stop for each day. `kept: { stop: (obs, key) => ... }` says what one is: where it
is, on which day, what it is called and where else one could have gone. It is asked as he comes to a stop and at each step there.

**A step that answers somebody** ("Friday Money: Gave it back") and changes no number is told only where the game says that it is an
answer: `kept: { answers: (obs, key) => boolean }`.

**A deck of which not every card goes into a fight:** `kept: { out: { says: "Stayed home", of: (obs) => [...] } }`, the uids of those
that were in none as the run ended. In the list of its deck they stand after the others, under that word (Pelagic).

**A client of a game's own** (Harrow's, `packages/client`) has the same shelf, story and file and draws them itself:
`src/shared/session/kept.ts` gives the shell's `Keeps` (the shelf, and what a run is told by), `src/run/kept/` is the button, the row
and the page.

**A rule of yours over every drawer** (`[data-region^="drawer-"]`) leaves this page out: `:not([data-spread])`. It fills the window and has
measures of its own, and one game's rule for a drawer at the side stretched it.

## What to know

- A run is told right after it is kept, a few milliseconds at a time, and the story is stored beside it. A later build of the game,
  which could not step the run again, draws the same page from that.
- A run that was begun on an older build than it ended on cannot be stepped again. Its page has what the last page of the run showed:
  the map of the act it ended in with the way it took, the deck, the relics, health and gold. In place of the stops it says that they
  can't be told. An ending of your own that keeps the run itself hands that page over as the last argument of `tellKept`:
  `tellKept(store, run.runId, run.endedAt, store.getSnapshot().obs)`.
- The browser has about 5 MB for all games together. A run of 280 to 490 steps takes 14 to 24 KB and its story 42 to 55 KB (Last Train, measured). A run is kept only while the
  save of the next one still fits beside it.
- `src/kept/shelf.ts` is what lies in the browser, `story.ts` what a story is, `look.ts` what it is
  read from, `tell.ts` how it is told; `test/kept.test.ts` proves them.
