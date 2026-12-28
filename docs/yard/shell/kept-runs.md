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
- **A run that went through a new version of the game is told whole.** What each version played of it, that version told. A run that was
  begun before 28 December 2026 is told from there on; of what came before it the page has the maps, and the name and the cost of
  each fight, and it says so.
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

**The page needs nothing of you** on `packages/core`: the run is told while it is played, and read from what the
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
kept: { tells: TELLS, own: later(() => import("./kept/own.ts").then((m) => m.OWN)) },   // in defineGame; TELLS: KeptTells<Shape, Telling>, OWN: KeptOwn
```

`begins(first)` gives the telling on the run's first page, and `step(told, key, before, after, log)` the telling with one action more.
It is called with every step while the run is played, so it has to be quick (HOLD FAST's takes 0.01 ms), and a telling is **plain data,
never changed in place**: each moment that UNDO goes back to holds its own, and it lies in the run's save, where the next build of
your game writes on. So a field you add may be missing in a telling that an older build began. `story(told, last)` is what is kept:
the names and the texts are in it, for a later build that has other cards draws it too. `Page` draws that under the shell's head, in
the room it is given (`KeptOwnProps`). HOLD FAST does it (`games/viviston/client/kept/`).

**A button of your own that keeps the run** (Ponderous has its last page in a window) calls `keepEnded(store, store.endedRun()!, obs)`
(`src/kept/telling.ts`), which lays the run on the shelf with its story and answers as the shelf does.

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

- **The story is told with each step,** by the build that plays it, and lies in the run's save (`Envelope.tale`). The page has worked out by then all that is read, so
  it takes 0.01 to 0.05 ms for a step (Put It Down 0.5), beside the 0.2 to 14 ms the step itself takes. There is no telling that is still to be done when a page is closed.
  Each moment of the run holds the story until then, so UNDO takes back what it takes back. A save that a build sets aside has its story with it.
- **What it takes** (measured 28 December 2026, runs of 120 to 440 steps in eleven games): a story is 15 to 68 KB at the run's end, 10 to 45 KB in its middle, and its log 6 to 21 KB. A kept run is both.
  A save was 29 to 102 KB at its largest and is 42 to 150 KB. A third to a half of a story is the cards' faces with their words, which a later build may not have any more.
- **The browser has about 5 MB for all games together** (Safari half of that). A run's story is written into its save only while another game's save would still fit beside it (`SAVE_ROOM`), asked again
  after every 20 saves. Where a save finds no room all the same, its story goes first, then a save that was set aside; the run itself never. In the page the story goes on, so that a run ended there is kept whole.
  A run is kept with its story or not at all, and only while the save of the next one still fits beside it: a later build could not tell it again.
- **A story that does not go back to the run's start** (a save of before 28 December 2026, or one there was no room for) is told by the run's log instead, a few milliseconds at a time, where the
  build is still the one it was begun on (`tell.ts`). Stepping an older run's keys on a newer build comes to nothing: of 19 real runs a few days old none even began in the same state.
- **WHY DID I LOSE?** needs the last fight alone. A run that went through builds is kept with that fight, for as long as the question is not answered (`KeptStory.lost`), and can be asked in the build
  that played it. A later one says that the fight was played on an older version, on the kept page and on the run's own last page.
- `src/kept/shelf.ts` is what lies in the browser, `story.ts` what a story is, `look.ts` what it is read from, `tale.ts` how it is told with each step, `tell.ts` how by a log.
  `test/kept-release.test.tsx` plays every game through several releases and asks for the same story as in one; Harrow's is in `packages/client/test/shared/kept.test.ts`.
