# Her Mark, stage 4, wave b: Act 2

Run: 2026-12-10, branch `yard-her-acts`, from the trunk's c9db978c6 (the words build). This is story v3 `BUILD.md`
section 5's second wave (story v2 `BUILD.md` section 6, step 3): Act 2. R2, C7 and C2, C3, C4, C6, R6 with C5 and K5,
and BUILD-WORDS W11 and W13 for Act 2's screens. Three builders wrote the units side by side in one worktree
(`her-mark-4b.split.md`; their notes are `her-mark-4b.engine.notes.md`, `.act2.notes.md`, `.screen.notes.md`). Engine
committed its own work; act2 and screen committed nothing, as their task texts said. The integrator committed their
work by unit, joined the parts where they met (the marks screen asked of act2, which act2 never answered), fixed what
the loops and the plants found, re-recorded, and ran the loops, the story checks and the plants
(`her-mark-4b.integrate.notes.md` has the log). The game id stays `four-dollars` in every path.

At the head: Act 2 tells the new story from its seam to its boss (Section Four, Down Number Nine, the Last Rally on day
11, Mayor Hale at Sluice Gate Nine). `pnpm game` is red only on the guarded story-check readings the split foresaw;
`pnpm gfx` only on 21 pictures in classes the trunk already had; `pnpm gfx:input` is green; the trace's 101 items are
recorded and its gate's check is identical; `pnpm game:soak` passes six of its eight steps and fails the other two on
timeouts only, alone too, at a load of 13 to 61: the trace gate's two files on one thread (the gate's own check passes,
identical, on two) and the damage census's whole run (it finishes in 1,374 s against its 1,200 s; see The checks). The
words tools pass and a second run changes nothing. Act 3 still tells the earlier story, so the 2-3 seam contradicts
itself (Hale goes under, then is Act 3's boss) until Act 3's wave.

## What landed, by unit

Commits on `yard-her-acts` after the split (9df7781e8), in order. Act2's six content units share their files
(`act2/spine.ts`, `cases.ts`, `street.ts`, `leads.ts`, `story/act2.ts` and their tests hold several units each) and were
never built or tested apart, so they land in one commit whose message names each unit's paths; screen's three units
land one commit each, a shared file with the unit that holds most of it.

| Unit | Commits | What a player meets |
|---|---|---|
| The contract | 672eb51b9 | Nothing: the types the three parts built against. |
| R2, the late case | b70c323b6 (rule), a12ce8978 (rules' text), 621b6d679 (content), 7a80a42d0 (the property and the deferrer) | Act 2's day 11 is the Last Rally, a fixed case with no board, its name over its first frame; the calendar marks it. The act's deadlines come a day earlier: the midpoint by day 10, Hard's first elite by day 9, every lead open to day 10 at most. Acts 1 and 3 as before. |
| C7, the calendar renamed | 621b6d679, ee2e32a61 (its test) | Nothing new on screen: the flags `special_police` (day 5) and `strike_broken` (day 9) mean what `coyle_asking` and `dunne_paying` meant. The kinds keep their ids (ruling 3). |
| C2, Act 2's setting words | 621b6d679, 1f38ce27e | The flags `walt_home`, `hill_signed`, `coyle_pages` with the table's meanings; no Act 2 string says Crown Line, subway, sandhog or Treasury. |
| C3, Section Four the cold open | 621b6d679, 10e5e3db4 (the wiki) | Act 2 opens on Section Four: no enemies, the Roof at 9 a turn and 5 once shored, Strand and the company guard at the gate, Strand's line, the shift boss's "five of them tapping" as *Dig them out* opens. Last Call is a pool lead (A2-10), Rosa's speech on the telephone, Dot out of it. |
| C4, Down Number Nine and the Last Rally | 621b6d679 | The midpoint is Down Number Nine: Nell at the cage, two Deep Shift and the Miner, a Pale Crawler from the old workings, *Say Nell's name* (heal 5, Walt comes home), a close with no words. The Last Rally on day 11: Dunne on his own figure says "That's a company man, boys. Throw him out." and shouts "Go on, sit down in Number Nine! I hope you drown down there." as *The men's debts* fills; the reverse shot shows Gorski in his chair and Dot at the clerk's table; the pin under the seats pays 10 gold. Act 2's closing shows Walt beside Nell at dawn with `walt_home`. |
| C6, the pool, elites, street and office days | 621b6d679 | The Hill Account and the Furnace set their exhibits; day 5's office lays Doc's toe tag, day 10's the handbill; A2-3B comes from Rosa; A2-2 and the midpoint arrive with Nell at the door's glass; the picket line's special policeman is a Torpedo and speaks as one; the old miner stands on his own figure; the strikers' urn stands on the scabs' wagon, *Off the scabs' wagon* worked at it. |
| R6, the water | de0bee9c4, a12ce8978, 1e243baad, f54cb696f | Traits beside statuses from turn 1; a Scene's damage to a named kind and its drain shown on its intent; the meter goes down after it filled, its result never again; a bystander leaves as her step fills; a step's line said as it fills. |
| C5, Sluice Gate Nine around Hale | 621b6d679, ee2e32a61 (its tests) | Mayor Hale (Amphibious) and two Divers (Diving Dress); Black Water hurts Augie, each Deep Shift and each Torpedo, and after *Close the gate* drains a box a turn and hurts only the kinds it names; Hale says "Come on in, Mr. Sloane. The water's fine." and, as the book fills, "Mr. Ashworth has been very generous to this city."; the last beat is *Get the men out* and *Defeat Mayor Hale*; the strikers leave the water as *Get the men out* fills. |
| K5, the flood's tell | 3a3a8a94e | The trait chips (a webbed hand, a brass helmet, no count, their meaning as the tooltip); the water's chips with each hurt kind's face and number and the drain's minus; the water drawn at the meter's level, falling after the gate closes; the strikers gone when they leave. |
| W11, Act 2's words on pictures | 88aaa4628 | Down Number Nine's crate stencil; the Ledger's third line «ASHWORTH TRUST SAYS MINERS STILL OWE»; Doc's toe tag on day 5 and Pour Night's note in its card's corner, each opened large in the office, words set in code. |
| W13, Act 2's pictures wired | e5eb82648, 74d4f9500 (the art tables) | Every Act 2 key in the catalog; Mayor Hale and Act 2's Crawler drawn on their painted figures; the new people and things staged (the urn stands still); Dunne's face beside his lines cut from his figure; Nell at the glass drawn in code. |
| The integrator's | 621b6d679 (the marks), 86c6480fa, ee2e32a61, 74d4f9500, 66d73454f (records) | The marks screen asked of act2 (below); a voice with no figure speaks clear of the IN PLAY rail; four checks the plants found missing; the art tables' aliases. |

**The marks** (screen's Asks item 5, which act2 never answered; each looked at with the graphics loop on sampled
encounters keyed by beat, people, enemy count, meter and tell, 83 frames, scratch `integrate/looks/`): *Down the cage*
0.14 to 0.2 (Augie stood over Nell); the rally's first frame, Dunne 0.58 to 0.34 (behind the first fighter; the real
rally always meets both calendar flags, so the row reaches 0.4 by turn 2) and Gorski off it (on the dais at 0.9, then
0.845, the third to sixth fighter stood on him; he stays in the reverse shot); the reverse shot, *The men's debts* 0.12
to 0.2 (Augie covered 96% of Dot's face) and Dunne off it (the told last wave stood on him at 0.42, and three names
under figures made 32 words at rest); his shout comes with his face beside it. The picket line's urn 0.8 to 0.1, *Off
the scabs' wagon* 0.24 to 0.26 facing it. Sluice Gate's strikers {0.9, 0.1} to {0.2, 0.2}, in the water by the gate
(0.47 stood behind Hale once a fourth enemy is in; the catwalk drew them too small), *Get the men out* facing them
(lint 20). Section Four's *Dig them out* 0.62 to 0.5 (Augie covered 80% of the trapped miner's face: `known.ts`'s base
entry, now this wave's cold open). No number of the game moved.

**The voice bubble** (86c6480fa): with Dunne off the reverse shot his shout is a voice with no figure, which stood at
the picture's left edge on the IN PLAY rail and hid its label (contrast 2.8 to 1). `LineBubble.tsx` `voicePlace` moves
it right past the rail, the guide's panel or a chip row, and the rail's label and cards are measured blocks for every
bubble. Regression: `client/test/encounter/line-tail.test.ts`.

## The task's six items

1. **The two speakers.** Hale says "Come on in, Mr. Sloane. The water's fine." (`{ by: "enemy", enemy: mayor_hale }`)
   and Dunne "That's a company man, boys. Throw him out." (`{ by: "person", person: dunne }`), as the table's reasons
   give them. Held by `content-noir/test/story.test.ts` "the speakers" (plant caught).
2. **Sluice Gate's step** reads "Defeat Mayor Hale", in the fight the plan names (Hale and two Divers). Held by
   `flood.test.ts` "ends on Defeat Mayor Hale" (added: the plant passed every content test before) and by the words
   table (`apply.ts --check`).
3. **Dunne named under his own figure** at the rally's first frame (HARLAN DUNNE under `person.dunne`, once a
   profile, as every proper name).
4. **What Act 2 opens on.** Section Four, as the plan says (v2 C3, v3 5.2, BUILD-WORDS W3's note). On every route
   from Act 1's boss (any of the Ragman's three cases): its close and rewards; Act 1's closing (4 panels); the heal (all
   missing HP on Regular, 90% on Hard); ACT TWO; Act 2's opening (3 panels: Dot home, Dot at the office, the pithead);
   then day 1's Section Four, which has no enemies (the Roof at 9 a turn, 5 once shored; Strand's line; its name over
   its first frame), its pay (15 gold and a card) and the shift boss's close; then day 2's office and board. The first
   fight is the first lead followed from day 2. `story.seams` prints "seam 1-2: boss-close > rewards > closing > heal
   100%/90% of missing HP > act-card > opening > case" and no longer lists Last Call as a forced fight; it still lists
   "act 2 starts with no safe place before its first case" (the guarded reader's, below).
5. **The hints**, counted again: Act 2 holds 10, Act 1 10, Act 3 11 (`story.turn-teased` still asks Act 2 for more).
   None added. Section Four: the shift boss's "That's five of them tapping. There's only four men down there." (told)
   and Hale in wet shoes for the photographers (drawn). Down Number Nine: the deep shift humming with their lamps out;
   something blind and white out of the old workings; the black glass that moves a little late, and the crates to C.
   Ashworth. Day 5: two drowned miners with salt water in their lungs. The rally's close: "Family resemblance." The
   gate's opening: Hale standing in the water, talking. Ostrow's 1889 plate: the mayor's grandfather dry at the gate.
   The Pit Mouth: two haulers in diving dress at a coal mine.
6. **The cobbler** (Feld) brings leads in all three acts and the bible gives him no want (`story.cast-wants`, beside
   Joe Mercer). Listed for the maintainer; none invented.

## The checks

| Check | Result |
|---|---|
| R2: `core/test/run/late-case.test.ts` (11, the inline world) | passes |
| R2: the property over dev[0..300), Regular and Hard, the expert's run choices and the deferrer's (`sim/test/late-case.test.ts`; the soak keeps the expert's own fights on dev[0..2)) | passes (engine: 0 days with two leads due, the midpoint played before every day 11, every day 11 the Last Rally) |
| R6: `core/test/engine/water.test.ts` (6), `protocol/test/water-text.test.ts` (2) | pass |
| C7, C3, C4: `content-noir/test/acts-2-3.test.ts`, `cold-open.test.ts`, `seams.test.ts` | pass |
| C2: `vocab-text.test.ts`, the ban on Crown Line, subway, sandhog and Treasury | passes |
| C4, C6, item 1: `story.test.ts` "the speakers"; `lints.test.ts` optionalPays (the pin's exception gone) and the encounter lints | pass |
| C5: `content-noir/test/flood.test.ts` (6) | passes |
| K5: `client/test/encounter/chips.test.ts`, `shared/presented-stage.test.ts`, `stage/acts-look.test.ts`; `gfx/input/chips.spec.ts`, `stage.spec.ts` | pass |
| W11: `client/test/run/set-words.test.ts`, `seam.test.ts`; `gfx/input/set-words.spec.ts` | pass |
| W13: `client/test/assets/catalog.test.ts`, `run/calendar.test.ts`, `shared/person-face.test.ts`, `stage/paintings.test.ts`, `stage/motion.test.ts`; `games/four-dollars/art` tests | pass (the art tables' after 74d4f9500) |
| `pnpm yard art check --game four-dollars` (YARD_ART_RUNS at yard-wb's art run) | hue, vibrancy, busyness, consistency pass; coverage fails on 5 keys (below, the art run's) |
| The words tools, from `yard/`: `census.ts --check`, `census.ts sections --check`, `join.ts --check`, `apply.ts --check`, `bible.ts --check`; the tools' tests (76) | pass; a second write run of census, sections, rekey, join and bible changes nothing. 2,947 census rows, 2,225 entries. `rekey.ts --dry-run --since HEAD` plans nothing (the default baseline lists one twin line, Open) |
| The table's `plan:` and `new:` entries for what this wave built | re-keyed to their built keys by act2 (rekey, with two answer files in `yard-hm-scratch/acts-b/act2/`) and the integrator (rekey renamed Strand's two lines after `LineBubble.tsx` moved). Act 2's `plan:` entries left are cut or replaced lines the table keeps with their reasons; its two `new:` entries left wait on paintings (the rally's plaques, the Torpedo's armband). The other 25 `new:` entries are Act 3's, the run bar's and the base's |
| `pnpm typecheck` | 31 projects clean |
| The client's unit tests (`vitest --project client`) | 98 files, 693 tests pass (`stage.test.ts` times out under a load of 30 to 50 and passes alone in 2 to 5 s) |
| `pnpm game:frames --workers 2` | recorded, 1,349.6 s: two rounds, 0 needed items missing, 50 place frames |
| The trace, `trace.ts --write --workers 2`, then its gate's check `trace.ts --workers 2` | 101 items recorded in 685 s (below); the check: 101 items, 0 differ, identical (1,012.6 s on 2 workers) |
| The text digest's sample | 3 items (below) |
| The wiki | 364 pages, 168 of 188 rules with an example (the new rule 188 has its no-example entry); manual 11,938 words of 12,000 |
| `pnpm game --workers 2` | red on the guarded story check tests only: 37 of 38 steps, 262.6 s at load 15 to 34 (fast tests 4,159 passed, 22 skipped, 262.5 s on the one vitest worker the lock gave it). Not inside the 120 s budget, which the loop states for 4 workers at ordinary load. The first run was red on 5 steps; 3 were fixed (the test's type, the art tables, the LFS art) and the harness tests' "yard status" passed alone and in the second run |
| `pnpm game:soak --workers 2` | 6 of 8 steps pass, 9,003 s at a load of 13 to 61 (other sessions' jobs): machine (42), stage (52), lanes-run (24) and harness dry run (29) tests; the fire census (300 30 20), 1,987.5 s, 0 problems, 0 stalemates; the slow tests, 19 files, 73 tests (R2's soak property among them). Red on timeouts only, each run again alone by the loop and timed out again (every failure a `TestTimeoutError`, no assertion): the trace gate's step, `trace.soak.test.ts` at 600 s and `behaviour-digest.soak.test.ts` at 2,400 s on one thread (the gate's own check, `trace.ts --workers 2`, is identical; engine's alone run of the digest passed in 2,064 s at a load of 4 to 15); the sweeps' step, 21 of 22 pass, and the damage census's whole run (T2 on dev 7) at 1,200 s (my own alone run finished it in 1,374 s: no stall; 4a measured 668 s) |
| `pnpm gfx --workers 2` (port 4871, B-frozen-words3) | red on frames only: 367 frames, 772 pictures, 21 failing, each a base class (The pictures). Typecheck, the client's unit tests (`stage.test.ts` timed out at 33.7 s under load and passed alone in 2.3 s), build, facts (367 frames at 5 sizes, 1,835 pages, 0 mismatches, 22 of 22 plants) and drawn (21 of 21) pass. 971 s |
| `pnpm gfx:input --workers 2` (port 4871) | green in 530 s: the resize sweep ok (14 screens, 3 of 3 plants caught; the scry panel's jump no longer stops it), the input specs 249 passed, 1 skipped (verify-b's Room 9 seat, the base's) |

## The plants

Each plant broke what one check guards, ran that check, and was taken out. The unit tests' plants ran in a scratch
worktree at 86c6480fa (`yard-hm-scratch/acts-b/integrate/wt`), so no record in flight saw one; the browser plant ran
there too, on port 4872. 28 plants: 24 caught at once; 4 stayed green, each a missing test, now added
(ee2e32a61; its title says three, its body names all four) and each plant run again and caught.

| Unit | Plant | Check | Caught |
|---|---|---|---|
| R2 | Act 2's `lateCase` taken out | `acts-2-3.test.ts`; `sim/test/late-case.test.ts` (4 of 4 policies) | yes |
| R6 | the meter op leaves a full meter alone again | `core/test/engine/water.test.ts` | yes |
| C7 | `special_police` defined with the old id `coyle_asking` | none at first; `acts-2-3.test.ts` "Act 2's calendar is special_police ... no flag keeps the old ids" (added) | yes, after the test |
| C2 | "sandhog" in the Miner's opening line | `vocab-text.test.ts` (the ban) | yes |
| C3 | Act 2's cold open back to Last Call | `cold-open.test.ts` | yes |
| C4 | the midpoint lead aimed at the Last Rally | `acts-2-3.test.ts` | yes |
| C4 | the pin pays nothing | `acts-2-3.test.ts`; `lints.test.ts` optionalPays | yes |
| C4 | Act 2's dawn without Walt's choice | `seams.test.ts` | yes |
| C4 | Dot in the reverse shot on her own figure, not the clerk's | `acts-2-3.test.ts` | yes |
| item 1 | "That's a company man" given to Gorski | `story.test.ts` "the speakers" | yes |
| C6 | the Hill Account sets nothing as it closes | `content.test.ts` (every flag read or written; lint 6) | yes |
| C6 | the picket line's special policeman on a Miner | none at first; `story.test.ts` "every case's opening line by an enemy ... from the first turn, by kind and cast" (added) | yes, after the test |
| C5 | Hale without Amphibious | `flood.test.ts` | yes |
| C5 | the water names Hale too | none at first (the Divers' 12 Block hid the hit); `flood.test.ts` holds Block as well as HP (added) | yes, after the test |
| item 2 | the step named "Defeat Harlan Dunne" | none in the content tests; `apply.ts --check` saw it; `flood.test.ts` "ends on Defeat Mayor Hale" (added) | yes, after the test |
| the marks | *Get the men out* facing right, the strikers on its left | `lints.test.ts` (lint 20) | yes |
| the marks | the strikers back at {0.9, 0.1} (in the scratch tree, port 4872) | `pnpm gfx` frames on Sluice Gate's looks (faces) | yes: 16 of 29 pictures, "3 covers 53% of p:strikers's face" |
| words | Dunne's shout reworded off the table | `apply.ts --check` | yes |
| words | Hale's line reworded, the bible not run | `bible.ts --check` | yes |
| K5 | no chip for the water's harm | `chips.test.ts` | yes |
| K5 | the leavers stay on the presented stage | `presented-stage.test.ts` | yes |
| W13 | Mayor Hale out of `ART_OF` | `catalog.test.ts`; `paintings.test.ts` | yes |
| W13 | the calendar marks no late case | `calendar.test.ts` | yes |
| W13 | the urn sways | `motion.test.ts` | yes |
| W13 | the two second ids out of the art tables' `ENEMY_NAMES` (the base of 74d4f9500) | `games/four-dollars/art/art.test.ts` | yes (red in `pnpm game` before the fix) |
| W11 | the Ledger's third line taken out | `seam.test.ts`; `set-words.test.ts` | yes |
| W11 | the toe tag's words keyed to day 6 | `set-words.test.ts` (3 tests) | yes |
| the voice bubble | the voice's old place, on the rail | `line-tail.test.ts` | yes |

## What moved in the trace

Recorded once, at the end: `node packages/sim/bin/trace.ts --write --workers 2`, all 101 items, 685 s (66d73454f).
Against the base's record (c9db978c6), 13 items keep their play and 88 moved; every digest moved with the content
hash. Every play equals engine's record of the tree at 05:46 (`yard-hm-scratch/acts-b/engine/trace-wt1.txt`): the
integrator's marks moved no play. By unit (engine's reading, checked against this record):

- **R2's rule, R6 and the rules' text: none.** Recorded alone on the base content (engine, 6f999ef08), all 101 items
  identical: no act held a late case, no base content damaged a named kind, no item met *Beat Him to It* on a full
  meter (ruling 9 moved nothing).
- **Kept, 13:** the 10 runs that end in Act 1 (`mid` regular 1063017, hard 1063045; `newcomer` regular 1063010,
  1063031, hard 1063045, 1063052; `careless` regular 1063010, hard 1063045, 1063052; `greedy` regular 1063017) and 3
  sampled encounters whose draw lands on the same case and deck (`careless 7300006`, `greedy 7300006`, `7300008`).
- **C3, then C4 with R2's content, C6 and C5: the 30 runs that reach Act 2.** Each one's Act 2 day 1 is Section Four
  where it was Last Call, so each moves from there; then it meets Down Number Nine as the midpoint, the Last Rally on
  day 11, the pool and street as C6 left them, and Hale's flood. Outcomes that changed: now lost in Act 2 where they
  went further, `newcomer regular 1063024` (act 3 day 4, now act 2 day 10), `careless regular 1063017` and `1063031`
  (act 3, now act 2 day 12, Hale), `greedy regular 1063003` (act 3 day 9, now act 2 day 12), `greedy hard 1063045`
  (act 3 day 12, now act 2 day 12), `careless regular 1063003` (act 2 day 12, now day 10), `greedy regular 1063010`
  (act 2 day 11, a free day then, now day 10); now won where they lost, `expert regular 1063003`, `mid regular
  1063003`, `1063010`, `1063024`, `1063038`, `greedy hard 1063052`; now lost where it won, `expert regular 1063024`
  (act 3 day 12); the rest end where they ended, by other plays.
- **C7, C2, C3, C4 and C5's tables: 57 of 60 sampled encounters.** The fire census's draw reads the case and flag
  tables, which this wave renamed (`special_police`, `strike_broken`, the Last Rally's id), grew (`walt_home`,
  `hill_signed`, `coyle_pages`, Down Number Nine) and cut (`cave_in_unanswered`): 7300001 draws the Shell Game where it
  drew the School on Cable Street (so `behaviour-digest.test.ts` pins 6 decisions, not 32), 7300003 the Last Rally for
  the old union hall, 7300011 Down Number Nine; the others draw the same case with other flags.
- **The bench (1):** `bench expert-build 1063003` plays the build its expert run leaves (lost 9 HP over 10 fights, now
  22).

The text digest's sample (`--sample`, 3 items): `greedy regular 1063010` loses on Act 2's day 10 (was 11), `greedy
hard 1063052` now wins, `encounter greedy 7300005` draws the School; the words moved with act2's and screen's strings
and R6's narration. Against engine's sample, `greedy hard 1063052`'s text is 422 characters shorter (Gorski and Dunne
each leave one picture of the rally, which the text game lists), its play the same.

## The pictures

**Changed, and why.** No painting was touched and no image made; these are the screens that draw differently.

- **Section Four**, now Act 2's first screen (C3): Strand and the company guard at the gate, the shift boss's line as
  a voice, Augie digging at 0.5, clear of the trapped miner; its name over its first frame.
- **Last Call at the Gilded Bell**, now a pool case (C3): no Dot; *The coat check* worked at the coat room's half door.
- **Down Number Nine** (C4, W11, W13): the plate, Nell at the cage, two Deep Shift and the Miner, the Pale Crawler at
  the old workings, Augie at the cage from outside it; its close with the crates' stencil set in code, and with Walt
  beside Nell on `walt_home`.
- **The Last Rally** (C4): Dunne on the floor with his name under him; the reverse shot with Gorski in his chair and Dot
  at the clerk's table, Augie reading the box beside her; Dunne's shout with his face beside it.
- **Sluice Gate Nine** (C5, K5): Mayor Hale on Hale's figure, two Divers, the Deep Shift on turn 3, the strikers in the
  water by the gate until they leave; the trait chips; the water's harm and drain chips; the water drawn at the meter,
  rising and falling.
- **Coffee on the Picket Line** (C6): the special policeman a Torpedo, the old miner on his own figure, the urn on the
  wagon at the left with Augie facing it.
- **The office in Act 2** (C6, W11, W13): day 5's toe tag opening large with its words; day 10's handbill; Nell at the
  door's glass for the midpoint and the Steward's Report; Pour Night's note in its card's corner and opened large;
  Rosa's bust on A2-3B's and A2-10's cards. The office takes no press under the calendar opened large.
- **The calendar** (W13): Act 2's day 11 holds the Last Rally's picture and name.
- **Act 2's closing** (C4, W11): the dawn with Walt on `walt_home`; the Ledger's three lines, set on the painting.
- **Every voice with no figure** (86c6480fa): where the IN PLAY rail stands under the band, the voice's bubble now
  stands right of it.

**Still red in `pnpm gfx`: 21 pictures, each a class the trunk already showed** (screen's record had 33; the marks
cleared 12: the strikers 5, the urn 1, Dot 1, the chairman 4, the trapped miner 1). None is on a screen this wave
built except the Act 2 case file, whose class is Act 1's:

- the case file's words: 120 over 108 on Act 1's day 5 (`run/expert/regular/1056003/35#file`, 4 sizes) and 110 over 90
  on Act 2's day 5 with Nell's two leads, Gorski's and Rosa's (`run/careless/regular/1056017/269#file`): every open
  lead's speech on file;
- 31 words at rest on a ten-card hand at Ashworth's Mirrors (`1056010/493`, 4);
- the line's tail not at the pickpocket's face at the School on Cable Street (`run/expert/hard/1056024/103`, 4);
- IN PLAY at 1 to 1 at Glass Plates (`1056059/220`): Ostrow's line over his head at the picture's left edge covers the
  rail (a speaker with a figure; the voice fix is for one without);
- the Landlord's chips and line at the Long Stair (`1056045/767`, `/823`); the lamplighters' row of eight
  (`run/mid/regular/1056038/768`); Hale under the band at the Spur (`1056003/503`); a told figure under Augie in the
  coal cellar (`1056003/418`); the room's arrival chip over a Goon in the wine cellar (`1056031/51`); skin A's "+15" at
  Rye Under the Bread (`run/greedy/regular/1056115/184`).

`packages/client/gfx/known.ts` (guarded) prints 40 findings "not seen in any frame": its Union Hall chairman and Section
Four's trapped sandhog are cured by the marks; the rest moved with the record's frame ids and fail again above at their
new ids.


## The story checks

Run on the content with `--runs` in the scratch folder (`runs/` untouched), and on the base (c9db978c6) in a scratch
worktree, for what this wave cleared. `pnpm yard check --stage T2 --game four-dollars` runs 16 checks; the two gates
outside T2 were run by `--check`.

| Check | Base | Now | This wave |
|---|---|---|---|
| parity.screen-list (gate) | fail | fail | stands: `bible/screens.json` does not exist (a later stage's) |
| story.no-text-says-no-effect (gate) | pass | pass | 3,636 strings |
| story.one-face-one-person (gate; run with the art on disk) | fail | fail | moved: Dot keeps 6 looks where the base read 5 (`person.dot_clerk`, C4's figure). New: "Matt Gorski keeps 2 looks" (`person.chairman`, `person.chairman_seated`, C4's), "The old miner keeps 2 looks" (`person.old_sandhog`, `person.old_miner`: C6 stood him on his own figure, and the reader counts his default key), "char.pale_crawler.idle carries two names" (`pale_crawler_act2`, ruling 4's second id); two likeness pairs for a reader (Dunne's retired fighter and his figure; the urn and the Hollow Man). Stand: Haller, Kowalczyk, Hatch, Benny Lusk (C12's, C10's) and the readers' lists |
| story.optional-step-pays | 4 found | 3 | cleared: *The pin under the seats* (C4, 10 gold). Stand: *Read one more page*, *Talk Dot down* twice (Act 3's C8, C10) |
| story.seams | 7 found | 6 | cleared: Last Call as a forced fight after Act 1's boss (C3). Stand: both seams "start with no safe place before the first case" (bible and content) and the Ball as a forced fight (Act 3's C8) |
| story.turn-teased | 1 | 1 | stands: Act 2's 10 hints against Act 1's 10 (item 5) |
| story.cast-wants | 2 | 2 | stand: Feld with no want (item 6), Joe Mercer with no line that plays |
| story.refrains | 2 | 2 | stand: the road kid's "Old Tuesday sent me." (C12's) |
| story.pieces-read-as-intended (gate), dates-agree (gate), spine-must (gate), boss-reason-felt, collectible, hook-object, turn-on-spine, villain-graph | pass | pass | pieces-read-as-intended examined 177 (176 at the base: the late case) |

**Guarded checks that read the game anew** (listed, not edited): `harness/checks/story/test/story.test.ts:165` pins
"Dot Pruitt keeps 5 looks" (now 6, `person.dot_clerk`) and `:192` pins default 8's reading with Last Call as a forced
fight (Section Four has no enemies; the seams list now has 3 entries); `:205` pins the pin paying nothing (it pays 10
gold; not reached, :192 fails first in the same test). Both are red in `pnpm game`'s story check tests, as the split's
section 5 foresaw. `packages/lint/src/story/content.ts:126-130` gives a case its slot from the cold opens, the boss,
the midpoint, the elites and the street, with no late case, and `:180` reads a case's opening and beat lines, not a
step's: the Last Rally's slot and Dunne's and Hale's step lines are unseen there. The seam reader still says "no safe
place before its first case" for both seams (it reads no office on day 1, which W3 removed).

## Stand-ins and pictures for the art run

No image was generated. Drawn in code, each with its key:

- `office/glass/nell`: Nell Pacek behind the door's glass in her husband's pit coat (the glass's silhouette;
  `draw/hub.ts`).
- `office/prop/note.pour_night` (a proposed key): Pour Night's note, a sheet torn from a ruled pad, flat, its rules
  blank for the words set in code (`draw/hub.ts noteSheetSvg`); the painted `office/prop/note` is crumpled and written
  on.
- `bust/dunne`: Dunne's face beside his two lines, cut from `person.dunne` (`heads.ts PERSON_HEADS`), a drawn bust
  behind that.

Waiting on a painting: `new:fight:the_last_rally:painted` («Mayor Hale 1889 · Mayor Hale 1909 · Mayor Hale 1929»: the
rally's plate has no plaques under its portraits); `new:enemy:hired_gun:armband` («SPECIAL POLICE»: no Torpedo figure
has a blank armband); `char.deep_shift.defeat`, `char.diver.contact`, `char.diver.defeat` (each falls back as a kind
without the pose); `char.mayor_hale.*` and `char.pale_crawler_act2.*`, the same pixels as `char.hale.*` and
`char.pale_crawler.*` under the second ids (`skins.ts ENEMY_NAMES` now names them, so the finals write them; until
then `pnpm yard art check` coverage reads each as another's painting).

## Numbers for the tuning wave

No number moved for a story unit. Built as the documents' first pass, to be read first:

- The Deep Shift 32 HP, *Dig* 10, *The Hum* (1 Grit to every enemy, 1 Shaken on Augie); Act 2's Pale Crawler 34 HP,
  *Bite* 10 and 1 Bleeding, 12 Block; the Diver 34 HP, *Stand Between* 12 Block to the enemy on its left, *Shove* 7;
  Mayor Hale 210 HP, *Open the Gate* (Advance 1, 1 Grit), *Gavel* 16, *Speech* (1 Grit to every enemy), *Hold Him Under*
  8 x 2 from *Close the gate*; the water 3 + 2 a box on Augie, 4 + 2 a box on each Deep Shift and Torpedo, *Draining* 2 a
  box and a box off; *Say Nell's name* heals 5; the pin 10 gold; *Get the men out* 3 of lips.
- Lint 8 (act2's reading, listed in `lints.test.ts`): Down Number Nine's top 45 and 24.7 a turn over three turns
  (Act 2's band 9 to 18); Sluice Gate Nine 36 / 19.0 (16 to 26); Coffee on the Picket Line 20 / 12.3 (18); the Last
  Rally with both calendar flags 25 / 14.7. Lint 25: Down Number Nine's last wave, one Deep Shift (32 HP, 7.0 a turn),
  against its first wave's 94 HP and 21.3 a turn.
- Engine's measure (expert, T2, dev[0..30) Regular, dev[0..15) Hard, against the base content on the same seeds): HP
  into Act 2's boss 50.5 against 57.6 (Regular), 30.6 against 41.2 (Hard); Down Number Nine costs 19.1 HP (Regular)
  where the old union hall cost 6.9; the Last Rally 1 death in 29 and 4.4 HP (Regular), 1 in 13 and 7.2 (Hard); Hale
  kills 14% of the expert's Regular runs that reach him (Dunne 7%) and 42% on Hard (8%), his fight 29 HP on Hard
  against Dunne's 10. The deadlines a day earlier forced the midpoint in 1 run of 30 (Regular), against 9 at the base.
  Fights in the flood are no shorter (6.9 turns against 6.6).
- Not built, for the tuning wave: ruling 15 (day 5's extras are mixed kinds while the line says special police join
  every case: Torpedoes, or a line that says "one more man"); the Diver's Block lands on the enemy at its left, so with
  Hale and two Divers the second Diver shields the first, not Hale as STORY.md says.
- v2 section 5's question 3 (Section Four): an ordinary case paying 15 gold and a card, its cost the Roof alone
  against a deck just healed; question 6 (Down Number Nine in the midpoint's band): no, at 45 and 24.7 a turn. The
  record's frame of its first turn (`run/expert/regular/1056003/179`) shows 29 coming at Augie's 70 HP.

## Open

For the maintainer:

- The guarded readings above (`harness/checks/story/test/story.test.ts:165`, `:192`, `:205`;
  `packages/lint/src/story/content.ts:126-130`, `:180`; the seam reader's "no safe place").
  `packages/client/gfx/known.ts` names its findings' frames by id and the record moved them with the content: its
  Union Hall entry (lines 152-156, the chairman behind the third fighter) and Section Four's trapped miner (344-347)
  are cured by the marks; its other entries print "not seen in any frame" and fail again at their new ids.
  `tools/art/check/rules.ts:346-362` (coverage) reads `enemy/mayor_hale` and `enemy/pale_crawler_act2` as another's
  painting until the finals write their aliases, and `person/clerk` (the base's).
- `story.one-face-one-person`'s new readings: Gorski's two looks and Dot's six are C4's figures as the plan stages them;
  the old miner's two looks are the reader counting his default key (`person.old_sandhog`, never painted) beside the
  figure C6 stands him on; the Pale Crawler's two names are ruling 4's second id.
- The cobbler (Feld) recurs in all three acts and the bible gives him no want: listed, none invented.
- Two kinds named Mayor Hale until Act 3's C10 (`mayor_hale` in Act 2, `hale` in Act 3; ruling 1): a run sees Hale go
  under at the 2-3 seam and fights him in Act 3, the contradiction the task expects until Act 3 is built. The Ball's
  opening is Ashworth's, who is in no wave there (C8, Act 3; listed in `story.test.ts`'s new speakers test).
- `docs/yard/noir/bible/04-cards-and-relics.md:307` (V14, the `meter` op) still says "Does nothing with no meter or a
  full one"; ruling 9 makes it take boxes off a full meter. `packages/wiki/data/no-example.json`: rules 125, 136, 145
  and 158 say Acts 2 and 3 do not exist yet, 140 to 144 that no content uses them.
- The wiki's enemy page path `enemies/sandhog.html` (ruling 3) is the one place a player could read an old kind id.
- The census walks no Rewrite's step name ("Off at the car barn" and the like are strings the table does not hold;
  the base's). The bible's Hard heal is 80% between acts, the content's 90% (the base's).
- `rekey.ts --dry-run` with its default baseline (1f38ce27e, the words commit, made before the client's commits) lists
  `LeadCard.tsx:215` «New today», a twin line; with `--since HEAD` it plans and lists nothing. The next commit that
  writes `census.json` moves the baseline.
- `pnpm full` (the whole-run e2e driver into an Act 2 whose day 1 has no enemies) was not run.
- `pnpm gfx`'s 21 red pictures (The pictures), none this wave's staging. Two have a cause found here and not fixed:
  Glass Plates' IN PLAY under Ostrow's line, where a speaker at the picture's left edge has no place over his head
  clear of the rail (the bubble's candidates lack one moved right of the rail with its tail kept to his face); and the
  case file's words, every open lead's speech on file (Act 1's 120 over 108, Act 2's 110 over 90 with four leads).
- The 4 green plants named missing tests in C7, C5 (twice) and C6; all four are added (ee2e32a61).
- The soak's budgets on `--workers 2`: `trace.soak.test.ts` (600 s) and `behaviour-digest.soak.test.ts` (2,400 s) time
  out on one thread at this machine's load, as at 4a; the damage census's whole-run sweep took 1,374 s against its
  1,200 s at a load of 15 to 60. A measure on a quiet machine would say whether Act 2's content lengthened T2's whole
  run on dev 7 (4a: 668 s) or the load alone did.
