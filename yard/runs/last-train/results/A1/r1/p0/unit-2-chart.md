# A1 r1 p0: unit-2-chart

Stage A1 (rules and engine) of `last-train`, round 1, the architect's unit **chart**. Lane: the gameplay lane of
`last-train`. Every change is uncommitted, in my paths only. Paths below are from the lane's root; `game/` is
`yard/games/last-train/`.

**In one line.** The run is now travelled on the chart of the line: eleven rows a sheet, every stop's kind and every
fight's trouble mark shown ahead, the story's seven row scenes on their rows, and the train's Pick-up, The Offer and
The Back Car played through `step`. No sheet of 1,500 breaks its own rules.

## What was built

- **`game/content/map.ts`: `CHART`, and `SCENES`.**
  - 11 rows, two to four stops wide. The story's row n is core's row n - 1. The boss, "End of the line", stands alone after
    the last row.
  - The kinds, each worded by the story's key (`bible/story.ts` strings `chart/key/*`):

    | Kind id | Word | What it does |
    |---|---|---|
    | `open` | Fight | the act's cold open, the one stop of core row 0 |
    | `fight` | Fight | a plain fight, dealt as the sheet is made, so its trouble mark shows from the act's start |
    | `hard` | Hard fight | an elite fight, Acts 1 and 3 only (`acts: [1, 3]`; Act 2's pack has none) |
    | `pickup` | Pick-up | the train's act `pick-up`, one forced offer, taken as the stop is entered |
    | `deal` | The Offer (Unknown until reached) | the train's act `offer`, Act 2 only (`acts: [2]`) |
    | `find` | Find | a prize of two fittings, one taken or both left (LN325) |
    | `water` | Water | a rest or a card made better, one or the other |
    | `shop` | Shop | the Cash Cow |

  - Spacing (core rows): `through: { 0: "open", 10: "water" }`, a Hard fight from row 4, Water from row 2, a Pick-up,
    a Find and a Shop from row 1, The Offer from its own row 2. Every kind but the fights is never met twice running.
  - Counts: Hard fight 3 (each reached by two ways or more), Pick-up 2 (the same), The Offer 1. A kind's count holds only
    on its acts' sheets.
  - `caseRows`: each piece's story row less one (`content/fights.ts` `OWN_ROWS`, LN275).
  - Row scenes (`content/seams.ts` `ROW_SCENES`, `rowPictures`): a1-switch (row 2), a1-mid, a2-mid and a3-mid (row 6),
    and a1-late, a2-late and a3-late (row 10). Each scene's pictures carry every spoken line, two to a picture.
    a1-switch does the train's `pick-up`, since Buck climbs aboard on every run. a1-late does `back-car`.
- **`game/content/fights.ts`**:
  - each case's `marks` is its trouble in the story's words ("Foes ahead", "Foes alongside", "Foes aboard"; `markOf`);
  - `OWN_ROWS`;
  - the header now speaks of the chart. The acts keep their leads, since core's `ActDef` needs them, but a run on the
    chart reads none.
- **`game/content/seams.ts`**:
  - `PEOPLE` now also covers the row scenes' speakers. Bright (`yokemate`) is added.
  - `ROW_SCENES` and `rowPictures`.
- **`game/content/index.ts`**:
  - `map: CHART`;
  - `daysPerAct` 12, no days off (a run on the chart reads neither);
  - `narration: "marked"`. Regression: The First Switch printed Daisy's "Where does it go?" with no speaker, as
    narration.
- **`game/mechanics/train/runstate.ts`: `trainHub`.** `berthHub` stays as an alias for `mechanics/train/index.ts`,
  which is unit rules' file.
  - `menu` by `HubAt`:
    - on the board or a reward screen, the Berths, as before;
    - at a `pick-up` stop, one forced offer (a flatcar, or at the cap the riders' fare);
    - at an `offer` stop, one offer for each card the siding takes, one of each name and tier, each with its price.
  - `apply` takes `berth_<n>:<uid>`, `pick-up`, `offer:<uid>` and `back-car`. Any other payload throws.
  - `says` gives what a Pick-up stop or The Offer holds.
  - `leave.worth`, in health a fight: a Berth's card 1, so it is still taken first; a Pick-up 2, so the route planner
    prices the stop; The Offer 0, so it is left to the lookahead's rollouts.
  - Dropped: the fight-close Pick-up (`picksUp`, `pickUpAt`) and the local `loseForRun`. `trainRunClose` calls core
    `loseForRun` once the fight has closed, and `takeOffer` calls core `dropFromRun` (LN360).
- **`game/mechanics/types.ts`, `game/mechanics/train/tuning.ts`:**
  - `TrainTuning.pickUps` is gone;
  - the `swap` doc line now names the two cars nearest an end of the train (unit words' ask).
- **`game/players/record.ts`:** comments only. The runs' Pick-ups are the chart's.
- **`docs/yard/last-train/mechanic/synthesis.md` section 11:** amended (below).

## Tests

- `game/test/chart.test.ts` (new, 12 tests). It holds:
  - `content.map-made` itself, on the gate's 500 seeds;
  - the story's shape on 60 seeds a sheet: the cold open first, one Water on row 11, no Hard fight before row 5, no
    Water before row 3;
  - the counts and their ways, the key's words, and The Offer hidden as Unknown;
  - every fight stop's marks (LN360), and the seven row scenes with their acts.
  - **Through `step` on the pack's chart:**
    - Buck's Pick-up at the first switch, on six seeds;
    - The First Switch shown, with Daisy's words under her name;
    - a Pick-up stop entered: one flatcar, told, the stop acted;
    - a Pick-up at eight flatcars: no flatcar, and the step pays 15 scrip and nothing else;
    - The Offer: its cards are listed beside the ways on; the card sold is gone and paid for; the stop then lists
      nothing;
    - The Offer left by travelling on;
    - The Back Car taken as row 10 comes, the Hangman Express's fight a flatcar short, and the car home once he falls.
- `game/test/helpers/chart-walk.ts` (new): walks a run along its chart through `step`.
- `game/test/runstate.test.ts`:
  - promise 22 in play is now the hub's `pick-up`;
  - four tests of the stop acts, and one of the sim's worths;
  - the expected words are read from `words.ts`, so unit words can change them;
  - fork F6's close runs as `finishEncounter` runs it (`closed: true`).
- `game/test/pack.test.ts`:
  - "deals every fight on the chart" replaces the lead-board test;
  - the hard-fight-beside-a-plain-way test reads the sheets as `content.board-ways` reads a map.
- `game/test/game.soak.test.ts` (descriptions) and `game/test/helpers/train-fixture.ts` (`pickUps` gone).
- Results:
  - `tsc -p games/last-train`: clean.
  - The game's fast tests: 501 of 503 pass. The 2 failures are unit rules' `run.test.ts`, promise 7's numbers after unit
    words' Coupling Rod change.
  - `game.soak.test.ts`: 11 of 11 pass, in 179 s. It plays whole runs on the chart, longer than the lead board's.
  - Checks run in the lane, each passing: `content.map-made` (1500 examined), `content.board-ways` (904),
    `content.owner-numbers` (0), `mechanic.contract` (6), `engine.text-from-data` (63), `engine.player-text-words` (238).
  - The five stop examples of unit examples-ash-stops pass on the chart.

## Measures

**The sheets** (500 seeds, `content.map-made`): 0 faulty, 0 stranded, 0 with no choice. Every kind is on 100% of runs'
sheets.

**What a route meets in an act** (300 seeds, 20 random routes each, rows 2 to 11):

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Fight | 4.63 | 5.09 | 4.66 |
| Hard fight | 0.93 | 0 | 0.96 |
| Water (row 11's included) | 1.94 | 2.01 | 1.93 |
| Shop | 0.92 | 0.95 | 0.90 |
| Find | 0.93 | 1.02 | 0.91 |
| Pick-up | 0.64 | 0.64 | 0.64 |
| The Offer | 0 | 0.29 | 0 |

The cold open and the boss come on top of these.

**Flatcars by act on the greedy player** (Hard, 60 dev runs, the flatcars as each act's boss fight starts, before the
back car's flatcar comes off):

| | Act 1 boss | Act 2 boss |
|---|---|---|
| The chart: runs reaching it | 58 | 19 |
| The chart: flatcars, mean [range] | 4.97 [4, 6] | 5.89 [4, 7] |
| The chart: Pick-ups that act, Buck's included | 1.97 | 0.84 |
| T5's four a run (the tuning's `pickUps`) | 5 | 6 |

- No run reached Act 3's boss.
- The greedy player lost every run, as it does on the lead board. On 30 runs each (the lead board read on the trunk's
  checkout), the last act reached was Act 1, 2 or 3 in 11, 16 and 3 runs on the chart, against 13, 15 and 2 on the lead
  board.
- The Offer stood on the board in 13 decisions and was never taken. The cheap policy prices it at 0 and leaves it.

## Asks and amends

- **Answered:** T7-scene-days, closed with `pnpm yard ask --answer`. The seven row scenes are declared. First One's Free
  is not one of them (see Decisions).
- **Filed:** `A1-row-scene-art` to the harness. `pnpm art:handoff` reads an act's cutscene pictures but not the map's
  row scenes', so the painter is never asked for `scene/a1-switch` and the six others. The handoff run on the lane
  against the run's handoff of today changes nothing: 0 added, dropped or renamed. No card, relic, foe or place was
  added, renamed or dropped.
- **For the checkpoint:** `--amends docs/yard/last-train/mechanic/synthesis.md="A1 unit chart wired LN286's three rules
  into the chart (Pick-up stops and Buck's scene, The Offer, The Back Car), and a Find offers two fittings (LN325)"`.
  Section 11's "a pure function ... that A1 wires into the chart's stops" and "Find (a fitting, taken or left)" were
  false.

## For the other units

- Unit client: the kind ids above (`open`, `fight`, `hard`, `pickup`, `deal`, `find`, `water`, `shop`). A hidden `deal`
  shows as core's `unknown`. Each fight stop's view carries `marks`.
- Unit rules: `mechanics/train/index.ts` can read `trainHub`. The `berthHub` alias then goes.
- The example units: the stop examples use the kinds `pickup` and `deal` and the scene `a1-late`.

## Decisions (each reversible)

- **A piece's own row holds for the hard fights too.** So Act 3's three Hard fights stand on rows 7 to 10, where its one
  hard piece, the Drovers (story row 7), may stand. Every sheet still meets the counts.
  - The alternative: let the hard pieces stand on any row past the spacing's.
  - To overrule: leave the elite cases out of `OWN_ROWS`.
- **A Hard fight from the story's row 5** (core 4), not row 4. Act 1's hard piece first stands there, and the story's
  "no Hard fight on rows 2 and 3" still holds.
  - To overrule: `from.hard: 3`.
- **First One's Free is not a row scene.** Story 6.3 and 13 make it the run's opening choice after the first fight. The
  pack has no opening choice (content `firstChoice`), so its lines would promise a free pick the run does not give.
  - To overrule: add it to `ROW_SCENES` with a `firstChoice`.
- **The Offer is worded "The Offer"** (its story title) once reached, and "Unknown" before.
  - The alternative: "Unknown" throughout.
- **The train's hub has `leave`**, so The Offer is a choice, not a forced sale. As core-stops says, this also makes the
  Berth's offers leaveable. The worth of 1 keeps the cheap policy taking a Berth first, as before.
  - The alternative: no `leave`. The run policy then sells the first card listed at every Offer.
- **A Pick-up is worth 2 health a fight to the route planner.** This is the sim's guess, near a car's fires a fight.
  - To overrule: change `PICK_UP_WORTH` in `runstate.ts`.
- **LN540's varied gold is not taken here.** `goldSpread` 5 broke unit examples-ash-stops' stop examples, which check a
  won fight's 15 scrip. The economy is A4's and A6's.
  - To take it: `goldSpread: { normal: 5, elite: 5, boss: 5 }` in `content/index.ts`, with those examples reading the
    range.

## Open

- `A1-row-scene-art` (harness): the art handoff lists no row scene picture.

## Left

- The opening choice, First One's Free (content `firstChoice`): a pool and economy decision.
- LN540's varied fight gold (above).
- Unit client draws the chart. The client's typecheck and suite fail on the lead board's views until it lands.
- `fights.every-fight-ends` and the page checks are read again on the stage's content once every unit lands. The chart
  changes what a run fights (LN378).
