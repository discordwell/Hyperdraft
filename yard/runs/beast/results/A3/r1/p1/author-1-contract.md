# A3 r1 p1: author-1-contract, the contract's own files

Seat `author-1-contract`, stage A3 (the pool) of `beast`, round 1, part 1, shape `author`, the part "contract" of the
contract (`run/results/A3/r1/p1/contract.md`). Lane: the gameplay lane of beast (branch `yard/beast/A3`, base
`be1a998f6`), uncommitted for the stage's end. Notes: `run/notes/A3-r1p1-author-1-contract.md`.

The part's paths are the contract's files: `mechanics/types.ts`, `mechanics/cage/kind.ts`, `mechanics/cage/cards.ts`,
`mechanics/cage/ops/family.ts`, `mechanics/cage/ops/index.ts`, `content/pool/skeleton.ts`,
`test/pool/contract.test.ts` and `test/pool/kit.ts` (all under `yard/games/beast/`). The contract seat wrote them. This
seat ran beside the ten parts and kept these files true to what the parts built and asked for. It read each part's notes
and report as they came, and made each contract change that keeps every other file type-clean. A change that needs a
neighbour's file in the same step is listed for the integrator in section 3.

## 1. Done

### Two defects in the registry, each with a regression test

1. **The registry broke where a reader imports a family first.** `ops/index.ts` listed its families and mapped their
   words as it loaded. Every family imports the registry (`famOf`, `at`). So where a test or reader imports a family
   first, the registry loads while that family is still loading, and it fails with "Cannot read properties of undefined
   (reading 'words')". Nine entries failed this way: each `ops/<family>.ts`, `trophies.ts` and `dare/cage-side.ts`.
   - Fix: `families()` builds the list on first use and throws a named error if read while a family loads. `familyOf`
     builds its map on first use. `FAMILIES` had one reader outside the registry (`contract.test.ts`), now `families()`.
   - Test: `test/pool/contract.test.ts` "the registry's load order". It loads each module of `mechanics/` and
     `content/` as the first import of a fresh graph (`vi.resetModules`). With the eager registry put back, 9 fail;
     with the fix, all pass. It also holds the cycle P-crowd found (words.ts read rules.ts's `burstFright` as it loaded),
     which P-rules fixed by moving `burstFright` to tuning.ts: `rules.ts` now loads first.
2. **A hush did not hold against a lift** (P-volume's report, item 5). Quiet on Set!'s hush sat in the `loud` fold
   among the lifts. The marks family folds first, so Up to Eleven, Superfan and Second Camera lifted a hushed card after
   the hush. Its words say Loud 0, and it landed 3.
   - Fix: a `hush` point. `at.loud` folds every family's `loud` and then every `hush`. `acts("loud")` is true where a
     family only hushes, so rules.ts needs no change. P-marks moved its handler to `hush` while it worked.
   - Test: `contract.test.ts` "a hush holds against every lift". It failed (landed 3) before P-marks moved its handler,
     and passes now.

### The skeleton moved to the shapes the parts built, each for a reason they tested

Each change below puts a power's rule or a reader before its floor. Each was a used-up card whose first sentence matched
cards that stay (B5.29-look-alike), or a card over the words a card holds (`content.card-words`). Each entry's `draft`
says why.

| Card | Faces now | Asked by | Why |
|---|---|---|---|
| `speaker_stack` | `stack, bars` | P-volume | opened "Put up 4 bars." like Put Up Bars and Steel Bars |
| `giveaway` (Biggest Giveaway Ever) | `giveaway, scareLoose` | P-giveaway | opened like Bump in the Night and Hello, Everybody! |
| `bury_tape` | `hypeByUsed, giveAway, draw` | P-giveaway | 43 words, over `cards.words`; opened like Give It Away. Its put-back is gone, and it draws 2 (3 at the better face) |
| `squeeze_in` | `barsByPush, bars` | P-crowd | opened like Put Up Bars and Steel Bars |
| `help_me_out` | `barsOnRun, bars` | P-crowd | the same |
| `crowd_wild` | `wild, hype` | P-show | opened "Gain # Hype." like the Hype cards that stay |
| `superfan` | `hypeLoud, hype` | P-show | the same |
| `front_row` | better `hypeBlock, hype` | P-show | the same |

P-show kept the skeleton's old order in `pool/show.ts` and reported it. Its three faces are the one fault left in the
shape test (section 3, item 2).

### Contract members the parts asked for

Each new member is optional. No family breaks, and a family that leaves it out changes nothing. Each is read through
the registry. The reader's call is the integrator's (section 3).

| Member | For | Asked by |
|---|---|---|
| `Points.barsPut` (fold), `at.barsPut` | Deluxe Cage: the bars a card puts up, before they stand (rules.ts `addBars`) | P-build 1 |
| `Points.hush` (fold, after `loud`) | Quiet on Set! (the defect above) | P-volume 5 |
| `Points.afterDraw`, `at.afterDraw` | Night Shift's and Teleprompter's draws after the deal, as their words say | P-marks, P-trophies |
| `Points.echoed`, `at.echoed` | Name Tags: a thing that runs in on another's echo | P-crowd |
| `Family.refuse`, `poolRefusal` | Final Round refused on an empty cage, or at a price that would end the run (index.ts `canPlay`) | P-build 2 |
| `Family.shown`, `poolShown` | a family's powers and this turn's effects on the fight screen (words.ts `cageView` `fight`, `turn`) | P-build 3, P-volume 3 |
| `Family.marks` (`names`, `on`, `tips`), `poolMarkNames`, `poolMarksOn`, `poolMarkTip` | TT-0.4: Never Seen This Before's words and its "statuses on it" read one list; `tips` gives a mark's hover words by its count's id (words.ts `familyMarks`) | P-rules 2 |
| `Family.hypeWorth`, `poolHypeWorth` | value.ts `hypeRate` values Premiere Night's and The Front Row's Hype | P-show 6 |

Three of these are in use already. P-crowd gives `shown` (Help Me Out down) and `marks` (Special Guest), and P-marks
gives `hush`. A reshape of `marks` broke P-crowd's file for about a minute. It was put back to the shape P-crowd uses,
with the optional `tips` added.

Test: "the families name each status and mark they put on a thing once, apart from the cage's own four (TT-0.4)".

### Comments in `types.ts` made true (P-rules' report, item 1)

- `star`: one more Starstruck stack, softer hits until it is caged (B6).
- `spook`: one more Spooked, each landing once more (B7).
- The powers: every copy adds. Scaffolding's copies past the first put up bars (B5). Make Some Noise! adds one more
  count a copy (B2). Louder! doubles for each copy this turn (B3). Everybody Back In's echo is 33, a third exactly (B12).

### Checked

- `tsc -p games/beast/tsconfig.json`: the contract's files are clean.
- `test/pool/contract.test.ts`: 63 of 64 pass. The last is the shape test on P-show's three faces (section 3, item 2).
- The beast game project (`vitest --project game games/beast/test`): 1175 pass and 8 fail, as at P-rules' last run.
  None of the 8 is on the contract's files:
  - Deluxe Cage in play (section 3, item 1);
  - the two shape tests, and `words.test.ts`'s two look-alike tests, all on The Crowd Goes Wild's and Superfan's order
    in `pool/show.ts` (section 3, item 2);
  - `probes-r7` finding 6, Snack Bag's worth (P-trophies' report);
  - `rules-file` (2), the `bible/rules.json` sync (P-rules' report).
- LN30: the titles list (`docs/yard/beast/research/titles/scp-entries.json`, 10,425 titles) was filled at T1, and
  `titles.py lint` is clean. The skeleton's 195 names (cards, trophies, marks and the ones waiting on asks) were checked
  with `titles.py check` and `belongs.py check`. Neither found a hit.
- Art handoff: not written again. No card, trophy, foe or place was added, renamed or dropped here.

## 2. Tests

- `test/pool/contract.test.ts` "the registry's load order" (one case per module): the eager registry fails 9.
- `test/pool/contract.test.ts` "a hush holds against every lift": before P-marks moved to `hush`, it landed 3.
- `test/pool/contract.test.ts` "the families name each status and mark ... once (TT-0.4)".

## 3. For the integrator, worst first

Each item needs a neighbour's file in the same step as the contract's, so this seat did not make it.

1. **Deluxe Cage is dead in play.** Call the point in rules.ts `addBars`, for a port made for a card:
   `n = acts("barsPut") ? at.barsPut({ s, ctx, card: port.card() }, n) : n` (addBars then takes `ctx`). In
   `ops/build.ts` `points`, add `barsPut: ({ s, card, n }) => barsPut({ s, card, n })`. P-build's test "Deluxe Cage
   lifts every card's bars in play" then passes.
2. **P-show's three faces.** In `pool/show.ts`, put the power's word first on The Crowd Goes Wild (`wild, hype`) and
   Superfan (`hypeLoud, hype`), and on The Front Row's better face (`hypeBlock, hype`). The contract's and P-show's shape
   tests then pass, and so do `words.test.ts`'s two look-alike tests.
3. **`CagePort.counted(uid)`** (P-marks 1). Add it to `types.ts` `CagePort`, to port.ts's real and dry ports, and to
   `test/helpers/fake-room.ts`, and drop the cast in `ops/marks.ts` `countedOf`. Until then Cut to Black leaves the
   count on, though its words say it takes it off (L52).
4. **Wire the new members' readers.** `canPlay` asks `poolRefusal` for each pool word on the face. Build's family gives
   `refuse: (ev, { s, port, ctx }) => holdNowRefusal(s, port, ctx)`. `cageView` joins `poolShown(s, ctx)` to its `fight`
   and `turn`. Volume and build give `shown`, as crowd does. rules.ts `statusesOn` adds `poolMarksOn(s, th)`, and its
   words name `poolMarkNames()`. Marks (Jittery), dread (Creeped Out) and show (On Camera) give `marks`, as crowd does
   (Special Guest). Each gives `tips` for its chip, and `familyMarks` reads `poolMarkTip` in place of its table.
   `hypeRate` adds `poolHypeWorth(o.ev, n, loose)`, and show gives `hypeWorth`. The cage's `hooks.afterDraw` calls
   `at.afterDraw`. Night Shift (marks) and Teleprompter (trophies) move their draws there. rules.ts `runIn` calls
   `at.echoed` after each runner's echo, and Name Tags (crowd) reads it.
5. **The pool's numbers outside `CageTuning`.** Synthesis 12.3 gave the keys to the contract seat, which added none.
   So each part kept its numbers in a table of its own:
   - P-rules: `tuning.ts` `CAGE_POOL` (`scaffoldBars`, `bullhornAimed`, `paddedBps`);
   - P-dread: `ops/dread.ts` `DREAD_TROPHY`;
   - P-crowd: `ops/crowd.ts` `CROWD_TROPHIES`;
   - P-trophies: `content/relics.ts` `TROPHY_NUMBERS`;
   - P-dares: the constants in `dare/cage-side.ts`, and `budgetPrice` in `dare/tuning.ts`.

   Each move adds the key to `CageTuning` or `DareTuning` in `types.ts` and moves the value into that tuning's object
   in the same step. A variant cannot reach these numbers by path until then.
6. **Dead fields in `types.ts`.** Drop `DareState.mat` (P-dares), together with dare/index.ts `init` and the view's
   `mat`, the client's `matSaid`, and the readers in `test/dare.test.ts` and `test/probes-r9.test.ts`. Drop
   `CageState.spent`, `CageState.popperCount` and `CageTuning.popperNth` (P-rules), together with rules.ts
   `emptyCage` and its turn reset, tuning.ts, and `test/words.test.ts`'s state.

## 4. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The registry is built on first use | forbid a family to import the registry | every family needs `famOf` or `at`; the load-order test fails 9 entries eager | list the families eagerly, and keep every family off the registry at load |
| A hush is its own point, folded after every lift | reorder the families (volume before marks) | Superfan (show) and Second Camera (trophies) lift too, and trophies come last, so no order of families puts the hush after every lift | fold `hush` into `loud` and choose an order |
| The skeleton follows the shapes the parts built (8 cards), each with its reason in `draft` | send the parts back to the synthesis's order | each change mends a measured fault (look-alike pairs, or 43 words over `cards.words`); the round keeps what it built (LN384) | restore an entry's faces and its card's |
| The parts' asks become optional contract members now, wired by the integrator | leave each design to the integrator | the asks name concrete cards (Deluxe Cage, Final Round, Never Seen This Before, Name Tags, Night Shift); one shape a need keeps the joins alike | remove a member from `ops/family.ts` and its reader from `ops/index.ts` |
| Required changes that touch a neighbour's file wait for the integrator (section 3, items 3, 5 and 6) | make them in `types.ts` now | each would break a part's file under tsc mid-round (port.ts, tuning.ts, dare/index.ts) | make the change with its neighbour's in one step |
| `T5-second-route` is left open | answer or decline it here | it closes on the joined pool's reading on the trusted player; every part and the contract left it to this stage's integrator | answer it with synthesis 14's design |

## 5. Open, worst first

1. Deluxe Cage never lifts a card's bars in play until `barsPut` is called (section 3, item 1).
2. Cut to Black leaves the count on until `CagePort.counted` exists (section 3, item 3).
3. The contract's shape test fails on P-show's three faces (section 3, item 2).
4. Each new member is read by no reader until the integrator wires it (section 3, item 4).
5. The pool's numbers sit outside the tunings (section 3, item 5). Four fields in `types.ts` are dead (item 6).

## 6. Late notes

131 rows (LN6 to LN416, S1-Q1, S1-Q2), read at the start, at each append to the notes and before this report. None
came while this seat worked. The result lists every row.
