# A1 r1 p0: verifier

Stage A1 (rules and engine) of `delve`, round 1. I checked the lane `yard-trunk-lanes/gameplay` at **ab7204de2** (tree
clean before and after). I changed no code. My breaks and probes ran on two clone copies of the lane in my scratch
folder (`yard-trunk-lanes/delve/scratch/A1/r1/p0/verifier`, `copy/` and `brk/`). The trunk's voxel art run was added to
each copy so the client and page checks could load. Paths below are from the lane's `yard/` folder.

**Verdict.** The rules-as-data work is real and well tested:

- I made 103 deliberate breaks and the tests caught 100. Two were missed and one was a no-op.
- The gate passes 8 of 8 on a copy that holds the art.
- `mechanic.contract` passes.

The stage's own bar is not met:

- `pnpm game --game delve` is red. The delve client suite has 116 reds that this stage's new run start and map caused.
- The forge's one-raise-a-visit change makes Act 1 harder for the expert, which owner row LN43 forbids.

## What I ran

| What | Where | Result |
|---|---|---|
| `pnpm yard check --stage A1 --game delve` | lane | 6 gates pass. `page.every-card-renders` and `page.says-true` throw: no art manifest in the lane (ask A1-page-art) |
| the same | copy with art | 8 of 8 gates pass: every-card-renders 9,760, says-true 108,970, map-made 1,500, every-fight-ends 1,092, promise-examples 34, text-from-data 40, player-text-words 252 |
| `pnpm yard check --check mechanic.contract --game delve` | lane | pass (7) |
| `pnpm game --game delve --workers 4` | copy with art | typechecks all clean, the client's included. Delve's fast tests: 32 files, 687 pass. **Delve client suite: 116 failed in 9 files.** The other reds in the copy come from the copy itself and touch no A1 path (A1's diff touches only `games/delve` and `packages/core`): the harness's `new` and `runs` tests need git, and noir's card-close needs noir's art run |
| deliberate breaks | `brk/` (runner `tools/breaks.py`, lists `tools/b1.json` to `b5.json`, results `breaks-results.jsonl`) | 103 breaks: 100 caught, 2 missed, 1 a no-op |
| probes | `tools/census.ts`, `oneway.ts`, `maps.ts`, `fh-*.ts`, `boardtext.ts` | below |

## Breaks the tests must catch

Each break changed one line, ran the `game*` projects on the paths it touches, and was reverted. Caught (100), by area:

- **Course rules:** tier stacking, next and right with nothing there, Drive Home's count, the Fold's steps, two Folds, two Tempers, Temper's first Work, Guard and wall order, batter, dig reach, a covered face, used up, all three snap clauses, a snap through Guard.
- **Things beside the course:** Lampstone, Light the Room, fire order, shy once, Ravenous lit, Fold flat, full course, the first hand's light and tier order, the draw.
- **The forge:** two raises, a visit that never resets, the bare name (LN36 (1)), the metal cap.
- **LN rows and asks:** runWorth ignored or set to 1 (LN112), standing, the forecast member, `about` dropped (LN38, the battered wall too), refusal fit and its "or", progress falling, a harder fight's pay, the forge price, Temper's per-step lift.
- **Noise:** two arrivals a Work, the level off by one, no Rise, never-came, cell size, the act reset, no cell, the tell's turn, act step, the opening tell, a ring counted double, Muffle, both arms of `cleared` (LN36 (3)).
- **Promise clauses:** promise 3's unfired cards, Temper lifting Drive Home (promise 25), Temper and the Fold growing with the Works (promise 12), Temper ringing at every Work, a second Fold ringing, Struck Lode's ore.
- **The run layer:** the first choice (LN122), the boss opening, the act seam, the vein count, the bunk row, the hall's dark, the middle row, the row scenes.
- **Words:** `hits`, `statusEnds`, `hesitates`, `opening`, a workshop variant title, "the Fell", the lamp's and the dig's conditions, a rule id in `canPlay`, the Fold's long words, and tuning changes to digReach, batter and Ravenous.
- **Core:** each of the six module checks made blind, `setup.mech` ignored, `rulesFileFaults` blind to the text, to `twice` and to a promise's example, the prize cards' tier, a stop's module pay and its words, the act-0 revert (caught in `game-isolated`).

Missed (each a finding below):

- **B23.** `course.first-hand` "with no second of the first's kind" removed. A second Temper is then dealt second. On a deck of two Tempers and bluesilver Picks, 84 of 200 first hands hold both Tempers, against 68 without the break. No test fails.
- **C12.** Keld's bench made two cards. `map.test.ts` "Keld's bench offers a Cairn, a Drystone Wall or a Hone" compares the offer to the `BENCH` constant itself, so it passes on any bench.

No-op: K14 (`placeRun` always called) changes nothing observable. K15, the faithful revert of the integrator's act mend, is caught.

## Findings, worst first

1. **The stage's loop is red because of its own change (worst 3).** `pnpm game --game delve` runs the delve client suite. With the art present it has 116 reds in 9 files: rendered, fight, facts, engine, beats, one-way, run-page, tips. The base has none. The cause is the run opening on the first choice and travelling a map.
   - B5.29-renders asks that a stage whose merge changes the rules runs the client suite before it reaches the trunk. It was run, and it is red.
   - A player is not stuck. The run page draws every legal travel as a leftover control (`run-page.test` "draws a control for every legal action" passes), and the page checks pass.
   - The mend is in the graphics lane's paths: asks A1-client-suite, A1-client-start and A1-client-map.
2. **One raise a visit makes Act 1 harder for the expert (worst 3).** LN43, the owner: "no stage hardens Act 1 for the expert". The integrator's own table, owner-line player, Hard, 200 dev seeds:

   | Tree | Great Tor won / reached | Runs won |
   |---|---|---|
   | base | 80 / 191 (42%) | 5 |
   | A1 head | 43 / 184 (23%) | 0 |
   | A1 head with many raises a visit | 85 / 200 | 18 |

   - The map alone does not do it: the head with no map wins the Tor 100 of 198.
   - My census, the sim expert skill on Hard seeds 0 to 39: 159 fights at the head, all in Act 1. The base has 252 fights, 12 of them in Act 2.
   - LN112's own reading, that the census player wins 25 of 200 bare Hard runs, does not hold at this head: the rules unit read 0 of 200.
   - The architect chose synthesis 4.2's "one whole piece a visit" over the tuned module that T5 measured (LN95: 16.55 raises a run). The fixer restores raises while ore lasts, or the owner overrules LN43 for this.
3. **The row before the boss is two or three identical Rests (worst 2).** `spacing.beforeLast: ["bunk"]` fills row 5 with bunks on 50 of 50 maps. 201 of 481 row-4 stops lead to two Rests, both into the same boss. That is a choice with nothing to choose (WORDS rule 8; LN46).
4. **LN46 "three ways on" is not kept (worst 2).** The map's width is [2, 3]. Over 40 Hard runs, 69 run pages offered two ways and 46 offered three. No dated comment holds the owner's three. If it is meant as written, width [3, 3]; if the owner meant "a few", he says so.
5. **LN55's regression test does not catch its own causes (worst 2).** With `ends.test.ts` alone:
   - It passes with each of the causes the unit names put back: a second Fold that rings, a Temper that rings at every Work, and walls whose mend grows with the Works.
   - It also passes with Temper's lift growing with the Works.
   - Its seed test passes because that run now loses in Act 1 at fight 6.

   Older tests (`work.test.ts` promises 12, 28, 29; examples `fold-two`, `temper-row`) do catch every one of these breaks. The "every fight ends" test itself is not what holds them.
6. **The forecast member breaks the contract in reachable play (worst 2).** The course's `endTurn.forecast` returns tiers above `topTier` (4): example `temper-forecast` asserts `PickW@0:8`, and `tier-stacks` fires at 5 and 6. `mechanic.contract` refuses any fire with a tier over `topTier` (`contract.check.ts` line 347). It passes only because its probe meets no such state, so a later probe can turn it red with no change. Ask A1-forecast-bounds.
7. **A gained tier's second use is worth less than its first from lake-iron (worst 2; `stack.second-use`, promise 32).** Pick M: +12, then +10. Dig D: +3, then +2. The promise says "the second of a kind adds more than the first". The engine does not keep it at one tier, so it goes to the mechanic stage or to A3's tuning. The integrator lists only the Pick. The rules unit lists both.
8. **`fights.every-fight-ends` now reads half the fights, almost all in Act 1 (worst 2).** It read 1,092 fights against 2,316 at the base: the gate's player skips fights on the map, and in 91 of 108 long fights the Great Tor was its third or fourth fight. A fight that never ends in Acts 2 or 3 would hardly be met. Ask A1-route-carry.
9. **Two tests were moved off the shipped price (worst 2).** The leaf-dig test and `value.test`'s wave now state `runWorth: 1`. At the shipped 3, the noise no longer holds the t2 player's dig back on the meadow (unit noise: 32 ore against 32). My census, the sim expert skill on Hard seeds 0 to 39: 143 of 159 fights draw an arrival at runWorth 3, and 20 of 163 at 1. This is A2's tuning, and the tests no longer read the game as shipped.
10. **The first hand's "no second of the first's kind" has no test (worst 2).** Break B23 above.
11. **Cards no longer say part of what they do (worst 1).** This came with ask T7-card-words-long. The page's forecast shows the numbers.
    - Temper's words say "From then on" and leave out its lift in the Work it is laid. That lift decides where it goes in the row.
    - Raise the Fold's words leave out the wall built under it striking at once, and what a second Fold does.
    - The rules hold these sentences, but no screen shows the rules.
12. **The bench test cannot fail (worst 1).** Break C12 above.
13. **Narration is printed as Wren's speech (worst 1).** The text game's row scene shows `Wren: “Marl points down his tunnel, toward the hole.”`. The unit chose to speak narration through the hero. Ask A1-scene-narration.
14. **A Trader page with only "leave" (worst 1).** Of 80 Trader pages in 40 runs, 29 offered only `leaveFence`. That is core's fence, now met through delve's Trader stop, and WORDS rule 8 says to remove such a page.
15. **Smaller (worst 1):**
    - T7-prop-on-fell was closed while synthesis 13.6 still says the meadow holds no prop. No ask carries it to the document's owner.
    - LN28's "food ... between fights" is not built. The architect left it to A4, and no ask holds it.
    - Promise 31 says Wren takes one card, but the first choice can be skipped.
16. **Already in the base (worst 1):**
    - The rule texts write these numbers by hand: `course.draw` "two", `course.guard-first` "twice", `course.face` "one below" and `noise.heard` "one noise". Under the Louder Spikes variant, `noise.heard` is false.
    - Promise 34 is held only by a todo.

## The three measures, checked

- **Sibling edges.** I agree with unit rules' three pairs, and the breaks hold them: B02 and C01 for next, right and unfired; B22 for a full course; B26 and B24 for the draw and the first hand. Muffle ("to the right") agrees with rule `noise.heard` ("a Muffle to its left"). No new pair differs without saying why.
- **Second use.** Holds for `course.count`, `course.spike`, the Fold (0, 1, 3, 6) and Temper (2, 6, 12). It fails for `course.tier` from lake-iron, on both the hit ladder and the dig ladder (finding 7). I worked these out from `tuning.ts`'s ladders.
- **Did-nothing share.** I counted it a second way: the course's own `nothing` and `alone` events, over the sim expert's whole Hard runs on seeds 0 to 19. The Chisel's next-empty share was 7.6% of 264 fires, near the unit's 6.6% from its patched `work.ts`. Only the starter's ops met this player, so this checks the unit's method and not every op. `fizzle.share` is null, so no line applies.

## The promises: rule, example, test

The integrator's table matches `bible/rules.json`, and `rules.test.ts` holds it to the plan and the modules. I checked each promise clause that the examples might miss with a break:

- promise 3's unfired cards: `probes-r4`, `work.test`;
- promise 12's "never grow": `work.test`, examples;
- promise 25's "Temper does not raise it": `work.test`;
- promise 16's progress: caught;
- promise 33's Light the Room: `light-room`.

All are held, though not always by the example the table names. Promise 31 is a test, and promise 34 is a todo (A3).

## Asks this stage closed

All eleven are closed. I re-tested each closure with a break that its named test caught:

- T7-lamp-words: C19
- T7-dig-words: C20
- T7-lamp-place: C18
- T7-forge-one-piece: B27, B28
- T7-variant-titles: C17
- T7-refusal-fit: B36, H05
- T7-card-words-long: C22
- T7-boss-opening: C08
- T7-act-seam: C09
- T7-map-ahead: C10, C11, H07, H08

T7-prop-on-fell is kept as written, with the gap noted in finding 15.

## Late notes

136 rows at every read (LN1 to LN150), the last just before this report. Rows placed at A1:

- **LN28:** the map, the house stops, the cell and gold's use are held (N05, N07, map tests). Food is not built (finding 15).
- **LN34:** `engine.player-text-words` passes (252). I read the text game's first choice, fight and map. Narration as Wren's line is finding 13.
- **LN36:** (1) B29, (2) C21, (3) N13 and N14 hold it.
- **LN38:** B33, B34, B35 and C15 hold it.
- **LN40:** B32, C09 and H08 hold it.
- **LN46:** the harder way's pay (K12, K13) and the boss opening (C08) hold. "Three ways on" is finding 4, and the Rest row is finding 3.
- **LN53:** H01 and the order examples hold it.
- **LN55:** the board ends, but its test is weak (finding 5).
- **LN112:** B30 and B31 hold the value. Its win reading does not hold (finding 2).
- **LN120:** C13 and C14 hold it.
- **LN122:** C07 and C16 hold it.

## Open

- The delve client suite is red: 116 failed tests. Graphics' asks A1-client-suite, A1-client-start and A1-client-map.
- The page checks cannot run in the gameplay lane (A1-page-art).
- Act 1 is harder for the expert under one raise a visit (finding 2).
- The forecast member's tiers are over the contract's top (A1-forecast-bounds).
- `fights.every-fight-ends` reads few fights after Act 1 (A1-route-carry).
- `stack.second-use` fails from lake-iron (A3).

## Left

- The fixer, not me, files the asks for findings 3, 4, 13 to 15, because my brief lets me write only my report and notes.
- I did not run the soak (`pnpm game:soak`), and I did not open a browser.

## Decisions

- **I read the loop and the page checks on a clone of the lane with the trunk's art added, not in the lane.** The alternative was to run the whole-game loop in the lane, which the brief keeps for the integrator. To overrule: run `pnpm game --game delve` in the lane after A1-page-art is answered.
- **I called finding 2 a breach of LN43, though LN43 is placed at A2.** The row says that no stage hardens Act 1, and this stage's forge change does. To overrule: the owner says one raise a visit may harden Act 1, or A2 retunes it back.
