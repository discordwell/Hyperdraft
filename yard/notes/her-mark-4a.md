# Her Mark, stage 4, wave a: the run's frame

Run: 2026-12-09, branch `yard-story`, from the trunk's one tuning (b1635c50). This is story v3 `BUILD.md` section 5's
first wave (story v2 `BUILD.md` section 6, steps 1 and 2): R3 with K3, R8, R7 with K6, R1, K1, K2 and C11, and before
them one defect, the Act 3 stall (D). Three builders wrote the units side by side (`her-mark-4a.split.md`; their notes
are `her-mark-4a.pays.notes.md`, `.seam.notes.md`, `.office.notes.md`). The integrator joined them, fixed what met
between them, re-recorded, ran the loops and the plants (`her-mark-4a.integrate.notes.md` has the log). The game id
stays `four-dollars` in every path.

## First: the Act 3 stall (D)

Rule 182 brought an elite's or boss's last wave back every time its room was cleared, with no limit. In Ashworth's
Mirrors and the Spur a player who fought but never filled the last steps (the expert and greedy will not fill a step
whose fill brings fresh Guests or turns a Scene up) therefore fought for ever, and so did any deck with no card left
that could fill them. Fixed in the rule: the last wave comes back at most 40 times (`LAST_WAVE_AGAIN`,
`core/src/mechanic.ts`, read by `core/src/engine/waves.ts`); the next time the room is cleared the case is passed, the
same pay as cracking it. No enemy's or case's number moved. 40 sits above the longest fight that ended on its own in a
census of 469 runs and 1,946 elite and boss fights (39 returns), so a player who was winning wins the same: on the
trunk's content the trace's 100 recorded items stayed byte for byte, and the 101st (`run expert regular 1063010`) now
ends, won, 919 actions. Regression test `core/test/engine/waves-182.test.ts` (fails at b1635c50). The trace holds all
101 items and the header's "100 of the 101" line is gone.

The coverage stalemate (greedy, `a_truck_off_pier_nine_act3`, seed 7001603) is not this family: the truck has no
waves, and greedy ends its turn with Low Blow in hand and the cab door at 3 of 4 rather than fill a step that turns the
Scene up from 10 to 14. Any player who spends the card ends the case. Listed for the players unit.

## What landed, by unit

| Unit | Commits | What a player meets |
|---|---|---|
| D | 11d96f26, 5a54a6db (integrator: a sweep's timeout) | Ashworth's Mirrors and the Spur end: after 40 returns of the last wave the next clear passes the case. Rule 182's text says so, in the bible, the content and the wiki's case pages |
| R3 with K3 | e6a4bde0, 64b84685, ee890ea7 | Rest is the cot and Study the desk lamp, in the office, in every act; the city keeps only the Fence. Acts 2 and 3 have story v3 10.1's four lines, Augie's. Rest shows the act's view through the office window |
| R8 | 6fced3d6, 46a5f1c5 | A day can bring its own office passage, once, on its day, with no joint before it: Act 1 day 9 (Tuesday's chalk), Act 2 day 7 (the telephone), Act 3 day 9 (Feld the cobbler) |
| R7 with K6 | 3572bf1a, 406ae456 (records), de6835c4 (the tip's mark on the map), 51e96592 (its frame) | Rosa Hears Things gains *Rosa's tip* and Stop Press *The night wire*: the hot tip (rule 187) brings the act's next elite tomorrow, for one day, or 15 gold. The optional step's tooltip ends "If it fills: ‹pay›."; nothing a player reads says a step "never needs" filling. The tip's elite carries the tip glyph on its card, map pin and district station, "Hot tip, today only" |
| R1 | 192a6eed, 9fdc3030 (integrator: a soak test's timeout) | Between acts, in one step: the boss's rewards, the closing cutscene, the heal between acts (all missing HP, 90% on Hard; The Float no longer stops it), the act card with no line, the opening cutscene, then day 1. Rules 101, 107, 133 and 186 |
| K1 | b246d062, 611ea7ef, ae19dcc5, ecbe0840, 61f7ddea | The cutscene player: each painting full width, its line under it, a press goes on, Esc ends; the 14 seam paintings; the carbon's band and the pages' witness column set in code; Act 2's ledger headline; the notebook's Scenes play a seen cutscene again |
| K2 | b246d062, cc36891f, 35def248, 5f70dc25, ecf874ac (integrator) | The seam plays from the boss's close to the next act's office on day 1, the call first and the cold open its one pin; no fight shows before the pin; the map, Rest, Study and the door shut with rule 109's reason; a save on that day 1 opens on the office again |
| C11 | 192a6eed (content), acd0d8dc (story text) | Act 2 is Black Water; the four cutscenes word for word (45; 35 + 4; 33; 38 + 5); the clerk; *tenants_out* "A lamp was lit on my landing."; Act 3's call "The lamp outside my window lit itself at dusk. Nobody climbed the pole." |
| The maintainer's rulings | 3572bf1a | The desk sergeant: "June Lacey's in the dock. Ragman's lawyer's on his way." Marked Bill and Marked Deck kept, a written exception in the vocabulary test |
| Frames | bb0b445b | Drunk 10 is a where-real-play-shows-it item (no record since the one tuning has found it) |

The integrator's two fixes:

- **ecf874ac (K2).** `Store.begin` cleared the seam and the cutscene but not the act card a seam's act beat put up.
  The frames pass loads frame after frame in one page, so 28 skin-A pictures drew ACT TWO · BLACK WATER over their own
  state (office's ask 2 to seam, not yet done), and a player who left for the title on the act card and continued met
  it over the office. `begin` now clears the act card, a beat's panel and the close flag. Regression in
  `client/test/run/seam.test.ts`; it fails without the fix.
- **aea90d15.** The rarity sheet (a test hook) went on setting `upgraded` after X4 made it a tier, behind an `as never`,
  so every upgraded cell drew the plain face and `gfx/drawn/rarity.spec.ts` failed 4 of 4 on the trunk. The deck entry
  is now a typed `CardInstance` with a tier; the spec passes 4 of 4 and is the regression.

And two slow tests whose work D and R1 made longer got timeouts that say why (5a54a6db, 9fdc3030; see the soak's
line below).

Where the parts met: every ask between them is done (pays' frame target, office's tip mark, seam's notebook state,
office's Study and Rest targets, seam's rule texts and record) except the stale act card, done above, and the lines
for guarded files, listed under Open.

## The checks

| Check | Result |
|---|---|
| D: `core/test/engine/waves-182.test.ts` | passes; fails at b1635c50 |
| D: the stalled seeds, played whole at the head (a scratchpad lab) | each ends. Expert regular 1063010 (the trace item): won, 919 actions. Greedy regular 1000213: won, 718 actions, Ashworth's Mirrors passed on turn 61 after 40 returns; 1000528: won, 1,052, the Mirrors on turn 122 and the Spur on turn 117, 40 returns each; 1001319: won, 746, the Spur on turn 44, 40 returns; 1001949: won, 889, the Spur on turn 88, 40 returns. Expert Hard 1000157 (four hours on the trunk): won, 624 actions, both rooms cracked by turn 8 (its play moved with R1 and R7 before it reached them) |
| R3: `content-noir/test/city.test.ts` | passes |
| R3/K3: `gfx/input/hub.spec.ts`, the cot and the lamp open Rest and Study in every act | passes |
| R8: `content-noir/test/story.test.ts`, each passage on its day only, once, no joint before it | passes |
| R7: `core/test/run/tip.test.ts`, `lints.test.ts` optionalPays, `vocab-text.test.ts` the ban | pass |
| K6: `client/test/encounter/optional-pays.test.ts`, `gfx/input/band.spec.ts`, `chips.spec.ts` | pass |
| `pnpm yard check --check story.no-text-says-no-effect` | pass (gate, 4,167 strings) |
| R1: `core/test/run/seam.test.ts` (7, The Float's V32 regression among them), `content-noir/test/seams.test.ts` (7) | pass |
| K1: `client/test/run/seam.test.ts` (14), `gfx/input/cutscene.spec.ts`, `set-words.spec.ts` on the pages and the carbon | pass |
| K2: `gfx/input/run-screens.spec.ts` "between acts no fight shows before the office's pin is followed" | passes |
| C11: `seams.test.ts`, `story.test.ts` (the call, 13 words) | pass |
| The trace (`node packages/sim/bin/trace.ts --workers 2`, the gate's own check) | 101 items, 0 differ, identical (847 s on 2 workers). No gameplay path moved after the last record, so it is not written again |
| The text digest's sample (`--sample`, to the scratchpad) | every item identical to the record; only the header's commit stamp differs, so the record stays |
| `pnpm game:frames --workers 2` | recorded, 2,057 s: 323 frames, every needed item; 14 cutscene pictures, 8 seam beats, 7 tip frames, Study and Rest in each act |
| The wiki | 168 of 187 rules covered, the baseline's 168: no raise; the manual 11,926 words of 12,000 |
| `pnpm game --workers 2` | red on the two guarded tests only (Open): 36 of 38 steps ok, 3,905 fast tests passed, the wiki check and the art check's tests among them (the art check went green once this worktree's review pictures were taken out of Git LFS from the local store). 256.6 s, the fast tests' step 256.5 s on the one vitest worker the lock gave it, at load 19 (the bench 1.11 times slower). Not inside the 90 s budget, which the README states for 4 workers at ordinary load |
| `pnpm game:soak --workers 2` | 5 of 8 steps ok in 2,615 s (the harness dry run, stage, lanes-run and machine tests, the fire census 300 30 20 in 1,663 s with no crash, broken invariant or endless run). 3 failed, each on a timeout, each run again alone: the trace gate's wrapper (600 s on the one thread `--workers 2` gives it; its check alone, `trace.ts --workers 2`: 101 items identical, 847 s) and the behaviour digest (1,200 s; two passes over the same items; run again alone on 2 threads at load 7 to 17, it timed out again at 1,200 s; at b1635c50 it played the trace's stalled item toward its 20,000-action cap, for hours), budgets set for 3 to 8 threads; and two tests whose work this wave made longer, now with timeouts that say why: `fight-log-runs.soak.test.ts` "lethal left standing" (73 s against 60: R1 keeps dev 1000003's T2 run alive to a win; 180 s now, passes alone, 9fdc3030) and `damage-census.test.ts`'s whole-run sweep (668 s against 600: it met the stall and never ended before D; 1,200 s now, passes alone in 673 s, 5a54a6db) |
| `pnpm gfx --workers 2` (port 4871, final/B of the main checkout) | red on frames only: 760 pictures, 24 failing, all on fight screens in classes the trunk already showed (below). Typecheck, client unit tests, build, facts (361 frames at 5 sizes, 0 mismatches, 14 of 14 plants) and drawn (20 of 20) pass |
| `pnpm gfx:input --workers 2` (port 4871) | red: the resize sweep fails the scry screen (the trunk's jump, below) and stops the lane; the input specs run straight on the same build and frames: 226 passed, 3 skipped (the paintings spec's), 0 failed |

## The plants

Each plant broke what one check guards, ran that check, and was taken out. The unit tests' plants ran in a scratch
worktree of ecf874ac, so no record in flight saw one; the browser plants there too, on port 4872. Every one was caught,
so no test was missing.

| Unit | Plant | Check | Caught |
|---|---|---|---|
| D | the bound's line taken out of `checkCleared` | `waves-182.test.ts` | yes: Ashworth's Mirrors never passes |
| R7 | the tip's elite stays two days | `tip.test.ts` | yes |
| R7 | the tip pays 10 gold, not 15 | `tip.test.ts` | yes |
| R7 | Rosa's tip pays nothing | `lints.test.ts` optionalPays | yes |
| R7 | Page nine (a listed payless step) pays 5 gold | `lints.test.ts` (the list only shrinks) | yes |
| R7 (office's ask) | the tip's mark off the map pin | `client/test/run/hub-city.test.ts` | yes |
| K6 | "The case never needs it." back in the tooltip | `vocab-text.test.ts` the ban | yes |
| K6 | the tip's reward mark drawn as a coin | `optional-pays.test.ts` | yes |
| rulings | the sergeant back "on the bench" | `act1-b2-cases.test.ts` | yes |
| rulings | Marked Bill out of the kept idioms | `vocab-text.test.ts` | yes |
| R1 | the heal before the closing | `core/test/run/seam.test.ts` (the order) | yes |
| R1 | The Float stops the heal between acts again | `core/test/run/seam.test.ts` (V32) | yes |
| R1/C11 | "grey" for "gray" in Act 1's closing | `seams.test.ts` | yes |
| R3 | Rest and Study at the morgue in Acts 2 and 3 | `city.test.ts`; `hub.spec.ts` in a browser (12 failed) | yes, both |
| R8 | a day's passage told the day after too | `story.test.ts` | yes |
| C11 | Act 3's call reworded | `story.test.ts` | yes |
| K1 | a seam painting missing from the catalog | `client/test/run/seam.test.ts` | yes |
| K1 | a cutscene's lines squeezed to a quarter width | `cutscene.spec.ts` "two lines or fewer" | yes |
| K1 | the carbon's band wider than its blank | `set-words.spec.ts` "pages and carbon" | yes |
| K2 | the cold open's fight shown during the seam | `client/test/run/seam.test.ts`; `run-screens.spec.ts` in a browser | yes, both |
| K2 | the act card left over a load (ecf874ac) | `client/test/run/seam.test.ts` | yes |

## What moved in the trace

Against the trunk's record (b1635c50), 83 of 101 items keep their play and 18 moved. Every digest moved with the
content hash. By unit:

- **D (a case's rule), 1 item:** `run expert regular 1063010`, not recorded (it stalled), now won act 3 day 12, 919
  actions. On the trunk's content D moved nothing else.
- **R1 (the calendar between acts), 10 items.** The Float no longer stops the heal between acts: `run expert`, `mid`
  and `greedy regular 1063003` held it at Act 2's boss and now enter Act 3 at full HP (lost act 3 day 9 to day 12; day
  6 to day 11; day 1 to day 9), and `bench expert-build 1063003`, which plays that run's build, lost 37 to 9. The boss's
  rewards now come before the heal, so a bot that weighs HP picks its rare at the HP the fight left: `newcomer
  1063017`, `1063024`, `1063038`, `careless 1063017`, `1063031`, `1063038`.
- **R7 (two cases gain an optional step), 9 items**, all in runs that met Rosa Hears Things or Stop Press: `expert
  1063031` (won where it lost), `mid 1063024` (lost where it won), `mid 1063031`, `newcomer 1063017` and `1063024`,
  `careless 1063003` and `1063024`, `greedy 1063024` (won where it lost) and `1063031`. Five of them filled a tip whose
  elite came for one day and was let go; two took the 15 gold; two played the case without filling the step and played
  it differently for its presence.
- `newcomer 1063017` and `1063024` moved under both R1 and R7. The story units (R3, R8, C11's story text, K1, K2) moved
  no play: the story layer is outside `game.content`.

The text digest's sample moved through the seam (closing, card, opening; R1) and by the sergeant's line (the
rulings); no play in it moved. Each line is explained in `her-mark-4a.pays.notes.md` and `.seam.notes.md`.

## The pictures

**Changed, and why.**

- New: the 14 seam paintings as cutscenes, each at 1440, 1280, 1024 and in skin A (56 pictures), with their lines under
  them; the carbon's band (IDA PRUITT, HER X MARK · ONE GIRL, ON ACCOUNT · PAY TO THE ASHWORTH TRUST · WITNESS A.
  SLOANE, FOURTH PCT.) and Act 2's ledger headline (MAYOR LOST IN MINE FLOOD · GORSKI ELECTED) set in code (K1).
- New: the heal between acts (the HP bar filling), the act card with no line, the day-1 office of Acts 2 and 3 with
  the call and one pin, and its case file with the Scenes (K2, R1).
- The office in Acts 2 and 3 now has the cot and the lamp open; Rest is the office at the cot with the act's view
  through the window (rain, the lamp); Study is the desk lamp; the map and districts show a day-off sign at the Fence
  only (R3 with K3).
- Act 3's day-1 office tells the lamp outside the window (C11).
- The band's optional step: its tooltip and its reward marks (the tip glyph, or the coin and "+15"); the board, map
  pin, district station and lead card of a hot tip's elite (R7 with K6).
- The pages' witness column: its hand 28 (from 30), so the first "A. Sloane" stays in its row's blank at 1440 (K1).
- The 28 skin-A pictures that stood under a stale act card now draw their own state (ecf874ac).
- The rarity sheet's upgraded column draws the upgraded faces (aea90d15).
- Frame ids moved where the record was played again (loops/frames.ts gained targets), so some fight pictures are other
  states of the same runs.

**Still red, none on this wave's screens.** Each is on a fight screen, in a class the trunk's own build already
showed (`her-mark-1.md`; `one-tuning.notes.md`), at this record's frame ids. `gfx/known.ts`, which would hold them, is
guarded. The seven the task names:

- a pour chip over the bouncer's face: `run/expert/regular/1056003/255` at 1440, 1280, 1024 and 1440-A (4 pictures);
- two rows of chips touching: `run/greedy/regular/1056542/187` (rows 4-5, 5-6, 7-8);
- Augie over the trapped sandhog: `run/expert/regular/1056003/166`;
- the Landlord's arrival chip over a Guest: here `run/expert/regular/1056010/722`, the room's chips over an enemy's and
  the Landlord's line over a fighter's chips.

The rest of the 24, the same stage's other classes: 36 words at rest on a ten-card hand
(`run/expert/hard/1056052/580`, 4); a by-then mark 13.8 to 16.8 px tall and Exposed 9.2 px at 1024
(`run/careless/hard/1056080/94`, 4); chips over the chairman's face (`run/expert/regular/1056003/220`, 4); Hale under
the band (`1056003/478`); IN PLAY at 1.00 to 1 (`1056017/202`); "2 Sewer Rats come in" over a fighter's chips
(`1056073/437`); an arrive chip over a Goon (`1056031/51`); a staged line crossing the tell (`1056087/249`).

The two input specs: the scry screen's intent labels jump on a resize (Recorder Penhallow's "Enter It in the Book",
about 50 px between 1280 and 1295 wide; the same class on the trunk) and stop the resize lane, so it stays red.
`peek.spec.ts:543`'s 10 px no longer fails: the input specs pass 226 of 226 that run.

## The story checks

`pnpm yard check --stage T2 --game four-dollars` (verdicts written to the scratchpad with `--runs`, so `runs/` is
untouched) runs 14 checks now; the trunk's new `parity.screen-list` gate fails because
`games/four-dollars/bible/screens.json` does not exist (a later stage's). By the checks section 7 maps to this wave:

- **story.no-text-says-no-effect (gate): cleared** by R7 with K6. It passes.
- **story.seams (advice): stands, 8 findings.** Six are the guarded reader's: `packages/lint/src/story/content.ts`
  builds a seam from the boss's close, the act card's line and the cold opens, and reads no `ActDef.closing`, no
  `opening` and no office before day 1, so it still says "no closing cutscene caps act 1/2", "no opening cutscene sets
  up act 2/3" and "act 2/3 starts with no safe place". The other two are C3's and C8's (Last Call and the Ball as
  forced fights after a boss).
- **story.optional-step-pays (advice): stands, 6 findings.** *The lamp on the floor* (C4), *Page nine* (C8), *Talk Dot
  down* twice (C10) as section 7 lists them; and *Rosa's tip* and *The night wire*, because the guarded `paysOf` does
  not count a tip as a pay. Act 1's three (C1p's) are gone since the one tuning.
- Not this wave's: story.one-face-one-person (gate) fails as section 7 lists it (Haller, Kowalczyk, Hatch, Benny, the
  shift boss, the night foreman, Dot's two looks; C12, C6, C10); story.refrains (3: C12); story.cast-wants (the
  bible's Joe Mercer). The rest pass.

## Stand-ins

None drawn: all 14 seam paintings exist in `final/B`, and `panel.a3.carbon`'s blank holds the band. Listed for the art
run: **`bust.clerk`**, the county clerk of Act 3's opening. He has no portrait (the panel shows his hand); he speaks only
in a cutscene, so no screen needs a face yet, and a bust row would need a row in the art tables first. The tip glyph
(`symbols.ts` `SYMBOLS.tip`) is a UI glyph drawn in code by design, not a stand-in. No image was generated.

## Numbers for the tuning wave

No number moved for a story unit.

- *Pocket the cufflink* pays 10 gold (`act1/cases.ts:238`); story v3 10.3 says 15.
- *Copy it into the notebook* heals 3 (`act1/cases.ts:350`); story v3 10.3 says 5.
- The hot tip's 15 gold (rule 187, `run/leads.ts` `TIP_GOLD`) is the story's number, built as written. The trace's 40
  runs filled a tip 7 times in 12 meetings; it brought an elite 5 times and 15 gold twice; the elite was followed 0
  times (story v2 section 5, question 12).
- A question, not a number: rule 186 puts the boss's rewards before the heal, so the relic and the rare are chosen at
  the HP the fight left; six trace runs chose another rare for it.
- For the maintainer, a rule's number: `LAST_WAVE_AGAIN` = 40. A lower bound ends a stall sooner but would move the
  trace's 1063024, which ends on its own after 32 returns.

## Open

- **`pnpm game` is red on two guarded tests**, which only a harness stage may change:
  `packages/content-anchor/test/anchor.test.ts` "the-boss passes" (its `NO_LONGER_APPLY` needs `"the-boss": "192a6eed
  the heal between acts (rule 186): the heal after an Act 1 or 2 boss comes after its rewards, not as its case
  closes"`), and `harness/checks/story/test/story.test.ts:145`, which expects story.no-text-says-no-effect to find the
  tooltip R7 removed (it should now expect a pass).
- **Harness stage:** `packages/lint/src/story/content.ts` `paysOf` should count `{ op: "tip" }` as a pay; its seam
  reader (lines 174-184) should read `ActDef.closing`, the heal, the act card with no line, `ActDef.opening` and the
  safe office before the cold open. `pnpm yard check` writes into `runs/` by default (`--runs` moves it).
- **Players unit:** the truck's stalemate (greedy, `a_truck_off_pier_nine_act3`, 7001603); no shipped player follows a
  tipped elite (0 of 5 on the trace); T2 and greedy will not fill a step whose fill brings fresh Guests or turns a
  Scene up (the cause of the Act 3 stall; the bound ends those fights, filling would end them sooner).
- **The graphics side:** the 24 fight pictures and the scry resize jump above; `gfx/known.ts` (guarded) lists their
  classes at older frame ids, and 40 of its findings were "not seen in any frame" in this record.
- **`pnpm full`'s e2e:** the whole-run spec fails at its first fight's check ("remaining": 2 against null), before any
  seam; `drive.ts` and the spec already follow the seam.
- **The soak's budgets at 2 workers:** the trace gate's wrapper (600 s) and the behaviour digest (1,200 s; its file
  still says "about 4 minutes") cannot finish on the threads `pnpm game:soak --workers 2` gives them on this machine.
  The trace's items play 8% more actions than the trunk's (20,577 against 19,029: the 101st item, and the runs R1 and
  R7 lengthened). The gate's own check is identical. `pnpm game`'s 256.6 s on 2 workers is over its 90 s budget, which
  is stated for 4.
- **Later waves:** the Ball's opening still names the subpoena for Mayor Hale that the old Act 3 call set up (C8);
  Acts 2 and 3's cutscenes name the acts as v2 rebuilds them, before those acts are (split ruling 10); office-and-city.md
  §2 and §12.2 still say "Four dollars on the blotter" (S4); `dayoff/library` is drawn by no screen now; no office frame
  in the record falls on a day passage's day (hub.spec makes one); the save schema stays 13 though the run state gained
  the optional `tip` (an old save reads as one with no tip).
