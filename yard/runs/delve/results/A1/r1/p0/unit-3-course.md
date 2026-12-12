# A1 r1 p0: unit-3-course

Stage A1 (rules and engine) of `delve`, round 1, the architect's unit **course**. Lane: gameplay
(`yard-trunk-lanes/gameplay`), base 28b40f2dc. All changes are uncommitted in the lane, on the unit's paths only:
`games/delve/mechanics/course/**`, `games/delve/mechanics/types.ts` and the course's tests. Paths below are from the
lane's `yard/` folder.

## What was done

| Item | Change | Held by |
|---|---|---|
| LN112 | `course.value` passes the game's `runWorth` to `courseValue`, which multiplies only the ore the fight carries into the run (`index.ts`). | value.test "LN112: runWorth multiplies the ore..." and "...reads the pack's own runWorth" (core `mechValue`) |
| LN38 | The course's `endTurn.forecast` is the contract's member (`forecast.ts` `fires`), read by core's `payloadForecast`. `emitAbout` passes its About as `emitMech`'s sixth argument (`port.ts`). | course.test "LN38: core's payloadForecast reads...", "a fire beside the course...", "a course event carries..." |
| LN40 | `standing`: what is built on the course and beside it, so the text game says "Exhausted: 0. Standing: 2." | course.test "LN40: what stands..." |
| LN36 (1) | The forge's offer names its card by core `cardOnScreen`: "Forge Mattock (bluesilver) #3 to lake-iron". | course.test promise 23 tests |
| T7-forge-one-piece | One raise a visit (synthesis 4.2): `CourseRun.raised` marks the visit's piece; the menu offers nothing more and `apply` refuses until the next fight's `run.close`. Rule `course.forge` says it. | course.test "ask T7-forge-one-piece" and "the visit raises nothing more" |
| T7-refusal-fit | A refusal names only the places the card fits beside the rest of the row (`row.ts` `fitsBeside`, `data.ts` `fitWords`), or says "so Mattock fits nowhere on the course now". | probes-r10 "ask T7-refusal-fit" (the Ice Cave's case; every advice on four courses is a lay the course takes) |
| T7-lamp-words | Both lights, and the meadow's dark line, say the condition: "a night thing still in the dark when this light reaches it loses its next move". | course.test "ask T7-lamp-words" (plays both orders) |
| T7-dig-words | A digger says "...it digs N ore instead if it is no more than one metal softer than the seam", read off `digReach`. | course.test "ask T7-dig-words" (a bluesilver Pick digs the caves' face, a stone one hits) |
| T7-lamp-place | No card names the Fell. The lights name the meadow, the scene of every first-act fight ("The Long Meadow") and a client keyword. | course.test "ask T7-lamp-place" |
| T7-width-opening | Every card's words open on what it does and end on "Width N." (LN28 keeps the width in the words). | course.test "a card's words open on what it does and end on its width" |
| T7-card-words-long | Raise the Fold 140 to 79 words, Temper 112 to 78, Light the Room 75 to 67. What a card does in the Work it is laid, a wall built under the Fold, and a second copy are left to their rules. What the slice's players needed stays: the Fold's flat stand, Temper's dig, and each road past its last number. | course.test "ask T7-card-words-long", probes-r8/r9/r10 |
| RULES | `course.forge` added, from the tuning's prices. `course.first-hand`, `course.fold-strike` and `course.snaps` split, so no sentence of a course or noise rule runs over 45 words (longest now 44). Every id kept. | course.test "the roads' rules..." |

Two regression tests were run against the module with their fix taken out, and both fail there (scratch
`plant/verify.ts`). The forge then offered 3 more raises after one. The refusal then said "so lay Mattock on blocks 1
and 2", the very lay it refused.

## Verification

- The unit's 16 test files: 428 pass, 2 expected fail, 1 todo. The first-minute soak passes (2 pass, 3 expected fail).
- `pnpm yard check --check mechanic.contract --game delve`: pass, examined 7. `engine.player-text-words`: pass, 252.
  `engine.text-from-data`: pass, 40.
- `tsc -p games/delve`: no error in this unit's files. The only errors are in other units' work in progress
  (`examples/spikes.ts`, `test/ends.test.ts`).
- The client, read-only. `tsc` shows only the missing art manifest (ask A1-page-art, already filed). The suite's reds
  are from that manifest (10 files) and from the run layer's first choice and map (unit run). None reads this unit's
  changes. The client keywords all still appear in a card's words (meadow, Width, beside the course, and the rest). The
  forge's new names pass the client's own name test.
- Text game (`pnpm play --game delve`, Hard dev seed 1001824): the first choice, the hand, the meadow's dark line and
  the "Standing" count read as above.

## Asks

- Answered: T7-lamp-words, T7-dig-words, T7-lamp-place, T7-card-words-long, T7-width-opening, T7-forge-one-piece,
  T7-refusal-fit.
- Filed: **A1-refusal-stop** (to graphics). Refusals stay clauses, as every refusal in the engine is, and the text game
  prints them after "cannot be done now:". The page should close a refusal as a sentence.
- Leaned on: **A1-forecast-bounds** (to harness, filed by another unit). The contract's fire has a place from 0, so the
  member leaves out fires beside the course (at -1). Delve's own `forecast` keeps them for the page's beside marks.

## Decisions

- **The width ends the card's words.** It is not dropped. The alternative was to leave it to the face's glyph, as the
  architect's note put it. Evidence: LN28 keeps a card's width in its words, and T7-width-opening asks only that the
  words not open on it. To overrule, drop `Width N.` in `words.ts` `cardText`.
- **The long cards' edge cases are left to their rules.** These are Temper's first Work, the Fold's strike as a wall is
  built under it, and a second copy of either. The alternative was to keep them on the card at 110 to 140 words.
  Evidence: T7-card-words-long, and rules `course.temper-row` and `course.fold-strike` say each one. To overrule, put
  the sentences back in `words.ts` `opText`.
- **The contract member leaves out fires beside the course.** The alternative was to keep them and fail
  `mechanic.contract`, whose hold wants a place from 0. Ask A1-forecast-bounds asks for the hold to change. To overrule,
  once the harness allows -1, drop the filter in `forecast.ts` `fires`.
- **Refusals stay clauses, and the page closes them.** The alternative was a capitalised sentence from the module.
  Evidence: core's own refusals are clauses, the text game embeds them after a colon, and the client's tests pin "block
  3 is frozen". To overrule, close the sentence in `row.ts` and `data.ts`.
- **A forge visit is the time between two fights.** It opens at each `run.close`. The alternative was a visit per map
  stop, which waits on the house (A4). Evidence: synthesis 4.2. To overrule, drop `raisedThisVisit` in `forge.ts`.
- **The lights keep "On the meadow".** The alternative was to drop the place. Evidence: only the meadow's light makes a
  foe lose a move, so the line without the place would be false in the caves. The client's keyword test also needs
  "meadow" on some card. To overrule, drop the clause in the light op.

## Open

Nothing of this unit's own.

## Left

- The number a card's words must meet waits on ask T7-card-words-budget (harness). The longest cards are now 79, 78
  and 67 words.
- A refusal's full stop on the page: ask A1-refusal-stop (graphics).
- Fires beside the course in the contract's forecast: ask A1-forecast-bounds (harness). Examples `temper-forecast` and
  `temper-set` (unit examples-spikes) read only the fires on the course until then.
- One raise a visit means fewer raises a run for every player. Measuring and retuning that is A2's.
- The three measures and `rules.json`'s sentences are unit rules'. It syncs `course.forge` and the three split rules
  from the module.

## Late notes (136 rows, LN1 to LN150, read at start and at finish)

Taken: LN28 (the width stays in a card's words; the forge is open after each fight won, one raise a visit), LN34 (card
words and refusals held to WORDS.md), LN36 (1), LN38 (the course's part), LN40 (`standing`, T7-lamp-words,
T7-dig-words, T7-lamp-place), LN87 (Light the Room's words say it leaves its block, held by course.test LN101), LN101
(no light opens on "Stays on its block"), LN112. Every other row is not this unit's: it is placed at another stage, or
the architect gave it to another unit of A1 (LN36 (3), LN46, LN55, LN120 and LN122 to noise, run and words).
