# One tuning: the independent check

The check of the one tuning (BRIEF 5.19; the design `notes/one-tuning-design.md`, the build `notes/one-tuning.notes.md`)
on branch yard-tune, built to 6f4a15bc by another run. I did not build it. Labels as the design's: **measured** (run
here, with its size), **inferred**, **guess**. Intervals are 95%. "Extra loose" is the tuning the owner played; "the one
tuning" is extra loose with the dial. Running notes: `notes/one-tuning-check.notes.md`. Scripts:
`notes/one-tuning-check-lab/`. Frames: `notes/one-tuning-check-frames/`.

## For the owner

What changed, each number before and after (extra loose, then the one tuning):

1. The starting cards' upgrades no longer double: Jab+ 12 to 11, Duck+ 10 to 9, Gumshoe+ 8 to 7 damage, Snoop+ draws
   2 to 1, Sweet Talk+ 5 to 3, Rough Up+ Exposed 3 to 2.
2. Dutch Courage, the card that doubles Grit: costs 0 to 1, and its first gain 2 (3 upgraded) to 1 plus your Drunk
   before the doubling, which stays.
3. Jimmy hits for 4 to 3 (5 to 4 upgraded).
4. An elite pays one card of five (a power, a rare and 3 more) where it paid two cards from two screens; its relic
   choice of 2 and its 30 gold stay.
5. NEW RUN offers two choices, Regular and Hard, where it offered four (loose or extra loose, then Regular or Hard). A
   run saved on either old tuning carries on.

How the harness plays it: the strongest player wins Hard 46% of the time where it won 57% on extra loose (24 seeds; the
design aimed at 45 to 55%), and its biggest boss turns come down by a sixth (the top tenth from 209 to 178 damage). The
weaker players lose more often too, mostly in Act 1: Act 1 now kills the strongest player in 2 runs of 24 where it
killed none, and the weakest in 54% of runs where it killed 36%. Your own run, replayed: identical up to the first elite's
reward, where you would choose one card instead of two; carried on from there with the harness fighting, it still wins.

In a browser, by mouse, Act 1 on Hard with a Grit build (Dead to Rights, Bad Temper, Airtight Case, Dutch Courage):
cleared with 66 of 70 HP; NEW RUN shows only REGULAR and HARD; the upgraded starters read and hit as the plain step.

## Defects, worst first

1. **Fixed: a save from before Her Mark crashed the title once the two runs met** (`4f549764`, with a regression
   test). The one tuning continues a save whose hash is one of the two retired tunings'; the story run renamed the
   relic `four_dollars` to `float`; so a loose save holding that relic was continued and then threw "unknown relic
   four_dollars" when shown. Neither branch alone had it: it appeared in the trunk merge, where the story run's own
   fixture (`old-build.save.json`) is exactly such a save. A save naming a card or relic the content no longer has is
   now another build's, and its profile is kept.
2. **Reported: the dial is not slight in Act 1, and the design's own watch item is not met.** Expert Act 1 deaths 0 of
   23 to 2 of 24 (the design's target: at most 5%; its own reading 4 of 38); mid +14.6 points, greedy +18.1 on Hard.
   The design named the next move if this held: Duck+ back to 10 (a face that then doubles again). For greedy, the
   elite's one choice carries more of the rise than the numbers do (+10.6 against +7.5 points of Act 1 deaths). That is
   a tuning call for the maintainer, so I changed nothing; section 1 has the numbers.
3. **Fixed in the merge: the manual went to 12,000 words**, over the owner's limit, when the story's wording met rule
   100's text. Rule 100's player text is one word shorter.
4. **Reported, pre-existing: Act 3 fights that never end.** In Ashworth's Mirrors (an elite, day 6) and The Spur (the
   boss), a Guest from Below arrives again at full HP about as fast as one falls, and a deck that cannot close the case
   fights on for thousands of turns. Seen on both tunings: greedy Regular runs capped in it 4 of 100 on extra loose and
   3 of 100 on the one tuning (turns 5,000 to 19,000); the expert on dev 1000157 Hard on extra loose (Ashworth's
   Mirrors, guests at 26 of 26 on turn 59 and still going after four hours); and at the merged head the trace item
   "run expert regular 1063010" (Ashworth's Mirrors, turn 226 and on at 66 HP), which alone made the trace's re-record
   run for hours. The trunk's own extra loose trace record already holds one item capped in it ("run greedy regular
   1063024: capped act 3 day 6 actions 20000"). It belongs to Act 3's cases, not to the dial, so I did not touch it;
   repro: `one-tuning-check-lab/run-watch.ts <yard> expert 1063010 regular 3000` at the merged head. At this head it
   keeps the trace gate from passing (section 4).
5. **Pre-existing, one line:** `pnpm sim:coverage` finds 1 stalemate (section 4), the same one at the parent and at the
   trunk.

The dial itself held under every fault I planted (section 2).

## 1. The players, before and after the dial

Whole three-act runs by the shipped players (`pnpm sim:runs`, `--runlog`), on dev seeds, each pair on the same seeds.
"Before" is extra loose run here at the parent commit 7a6a062c (`--variant extra-loose`), not the study's numbers;
"after" is the one tuning at the builder's head 6f4a15bc. The players' code is the same at both commits: under
`packages/{core,sim,players,protocol}/src` only the elite's reward rule, the retired tunings and a run log helper moved. Run logs read with the lab's `read-runs.ts`
(`one-tuning-check-lab/runs-read.py` prints the table rows). Measured unless marked.

| player | difficulty | extra loose | the one tuning | paired, points | Act 1 deaths |
|---|---|---|---|---|---|
| expert | Hard | 56.5% [36.8, 74.4] (13 of 23) | 45.8% [27.9, 64.9] (11 of 24) | -13.0 [-27.1, +1.0] (23) | 0 to 2 |
| expert | Regular | 63.6% [43.0, 80.3] (14 of 22) | 60.0% [38.7, 78.1] (12 of 20) | 0.0 [-20.1, +20.1] (20) | 0 to 0 |
| mid | Hard | 14.6% [7.2, 27.2] (7 of 48) | 8.3% [3.3, 19.6] (4 of 48) | -6.2 [-15.3, +2.8] (48) | 23 to 30 |
| greedy | Hard | 8.8% [5.3, 14.2] (14 of 160) | 6.9% [3.9, 11.9] (11 of 160) | -1.9 [-6.3, +2.5] (160) | 57 to 86 |
| greedy | Regular | 31.0% [22.8, 40.6] (31 of 100) | 23.0% [15.8, 32.2] (23 of 100) | -8.0 [-16.7, +0.7] (100) | 16 to 24 |

The 24th expert Hard seed on extra loose (dev 1000157) ran four hours on one thread and was stopped; the one tuning won
it. Greedy Regular hit the action cap in Act 3 on 4 and 3 runs (both tunings; pre-existing; 1000157 among them).

**Does the expert still beat Hard at about the design's target?** Just: 45.8% against the 45 to 55% band, down from
56.5% on the same seeds. The paired step, -13.0 points, is larger than the design's -4.5 (lab loop, 22 seeds) and its
interval reaches from -27 to +1, so on 23 seeds it is not shown to be more than slight, nor shown to be slight. Every
rung moved down, none by a significant margin on its own (greedy Regular the nearest).

**Act 1 got harder for every rung, the weak ones most.** The design's watch item (expert Act 1 deaths at most 5%) is not
met: 2 of 24 here (both at the Ledger Cage, in at 50 and 34 HP), the design's 4 of 38 before it; together 6 of 62
(9.7%) against 0 of 56 on extra loose. Mid +14.6 [-0.8, +30.0] points of Act 1 deaths, greedy +18.1 [+10.6, +25.7] on
Hard and +9.5 [+0.2, +18.8] on Regular. A third arm at the parent, extra loose with only the dial's 12 numbers (two
elite screens kept), splits greedy's Hard rise: the numbers +7.5 [+0.9, +14.1], the elite's one choice +10.6 [+4.0,
+17.3] (160 seeds each). Inferred: the elite's own card mattered to a weak Act 1 deck more than the design's replay,
which valued it at -0.2 HP a fight on the expert's decks, said.

**Did the biggest turns come down?** Yes, at the top, as designed; the middle less:

| biggest turn in a boss fight | extra loose: P90, max | one tuning: P90, max | median at the Act 1 / 2 / 3 boss |
|---|---|---|---|
| expert, Hard | 209, 385 | 178, 229 | 79 / 124 / 204 to 63 / 112 / 173 |
| expert, Regular | 182, 291 | 169, 276 | 74 / 105 / 150 to 74 / 98 / 138 |
| mid, Hard | 195, 309 | 146, 244 | 69 / 102 / 204 to 57 / 96 / 78 |
| greedy, Hard | 156, 231 | 123, 224 | 73 / 107 / 185 to 62 / 109 / 172 |
| greedy, Regular | 165, 286 | 144, 276 | 61 / 92 / 155 to 60 / 78 / 145 |

The design's floor (boss P90 at least 150 for the expert) holds: 178. Dutch Courage was played in 8 of 23 expert Hard
runs, then 4 of 24. Powers held at the end: 6.0 a run, then 4.8.

**Do elites still pay without every route taking all of them?** Each elite still pays a relic (one of two), 30 gold
and one card of five with a power on offer (seen in the browser, section 3). The expert's route did not change: elites
fought a run in Acts 1 / 2 / 3, 1.22 / 2.22 / 2.14 before and 1.29 / 2.23 / 1.90 after; every elite of Act 3, 11 runs
of 21 then 7 of 20. An elite cost it 8.3 / 8.7 / 5.9 HP, then 10.4 / 8.7 / 6.6. From the five it takes the power 63% of
the time (24 of 38 in its first nine runs); from the old take it took the power 75% of the time (87 of 116) and the
elite's own card besides. So elites pay less, as asked, and are not taken more.

**Is Regular's step from Hard sane?** Regular is easier for every rung measured, and the dial widened the expert's
step: greedy +21.0 [+11.2, +30.8] points on extra loose and +15.0 [+5.6, +24.4] on the one tuning (100 seeds), the top of
the design's +5 to +15 band; the expert +9.1 [-19.5, +37.7] on extra loose (22 seeds) and +25.0 [-3.0, +53.0] on the
one tuning (20), above the band, as the design's own +20.0 (lab loop) was. The dial took the expert's Hard down 13
points and left its Regular where it was (paired 0.0 on 20 seeds). The expert's Regular deaths are all in Act 3. On
Regular, 2 seeds on extra loose and 4 on the one tuning (1000143 to 1000164) were still running after 80 minutes and
were left out; 1000157 is the Act 3 stall below.

### The owner's run, replayed

His log (r-5dd89281, Hard, extra loose, won with 53 of 70 HP) replays whole at the parent: 1,092 of 1,092 actions
(`one-tuning-check-lab/owner-replay.ts`). On the one tuning it replays exactly up to action 128: the cold open, Smoke
Over Tar Street, the Water Tower and the School on Cable Street (70 to 40 HP, 14 turns), every fight's HP and damage
the same, because nothing he had played by then was dialled (his first Study upgraded Case File and Shot of Rye,
neither dialled). It stops at action 129, the School's reward: he took Clear Your Head from the elite's own three and
then Dead to Rights from its take; the one tuning offers one choice of five (Dead to Rights, Double Shift, Closing In,
Canvass, Stakeout).

Past that point his fight actions no longer fit (one card fewer, so every shuffle differs). `owner-line.ts` carries his
line on: his route, picks, Study and Fence wherever they are legal, his plays while they are legal, and the expert where
they are not; at an elite it takes his take's card if it is in the five, else his own pick, else the expert's pick.

- **At the nine elites** he would keep one card of his two each time. His take's pick is in the five at 7 of the 9
  (Dead to Rights, The Long Con twice, Airtight Case, Mind Palace, Con Artist, and his skip at the Athenaeum Choir). At
  Pour Night Double Shift is not offered but his own pick, Everybody Freeze, is; at Big Sal's office neither Smoking
  Gun nor Get Under His Skin is (the expert takes The Long Con there). He would go without Clear Your Head, Shoe
  Leather, Get Under His Skin, Smoking Gun, Method (3 Grit a Hunch: 33 of his Grit), Double Shift, Black Coffee, Fire
  Escape and Needle Beer.
- **Elsewhere**: Bourbon was not in his Act 2 reward (the expert took Absinthe), and one Study upgrade named a card he
  no longer had. Dutch Courage costs him 1 and its first gain is 1 plus his Drunk before the double, where it was 3 plus
  Drunk upgraded: at the last boss his 31 doubled to 62 would be about 4 less. Snoop+ draws him 1, not 2.
- **Played on**: with his plays while legal and the expert after, the line wins on the one tuning with 64 HP (he won
  extra loose with 53). With the expert playing every fight of his line, the one tuning wins with 70 HP and extra loose
  loses in Act 3 (Every Death in Harrow, after its Act 1 elites took it from 70 to 8). One replay each: it says his
  line still wins on the one tuning, not by how much.

## 2. Planted faults

Each fault planted alone in a clean tree at the builder's head (6f4a15bc), the named tests run, the file restored
(`one-tuning-check-lab/plants.ts`; every result in `plants.json`). Red means at least one test failed.

| # | Fault | Tests run | Result |
|---|---|---|---|
| 1 | Jab+ 11 back to 12 | content-noir fast tests (2,156) | red, 3: dial.test item 1, samples.test ("Jab+ deals 11"), text.test |
| 2 | Duck+ 9 back to 10 | content-noir fast tests | red, 3 (the same three files) |
| 3 | Gumshoe+ damage 7 back to 8 | content-noir fast tests | red, 3 |
| 4 | Snoop+ draws 1 back to 2 | content-noir fast tests | red, 3 |
| 5 | Sweet Talk+ 3 back to 5 | content-noir fast tests | red, 3 |
| 6 | Rough Up+ Exposed 2 back to 3 | content-noir fast tests | red, 3 |
| 7 | Dutch Courage cost 1 back to 0 | content-noir fast tests | red, 6 (dial, content, content-plan, samples, text, lint 13) |
| 8 | Dutch Courage+ cost 1 back to 0 | content-noir fast tests | red, 5 (dial, rares, content-plan, samples, text) |
| 9 | Dutch Courage first gain 1 back to 2 | content-noir fast tests | red, 5 |
| 10 | Dutch Courage+ first gain 1 back to 3 | content-noir fast tests | red, 5 |
| 11 | Jimmy 3 back to 4 | content-noir fast tests | red, 8 |
| 12 | Jimmy+ 4 back to 5 | content-noir fast tests | red, 5 |
| 13 | An elite's own reward no longer joins its take (two screens again) | elite-take, content-noir, core, protocol (2,469); the elite-take sweep | red, 3; the sweep red, 10 of 12 |
| 14 | Mine: an elite's joined three drawn at normal odds, not elite odds | as 13 | red, 5 (board-data's lead pay words, screen-economy, the hand run); the sweep stays green |
| 15 | Mine: a soured elite's take joins too (five cards where it pays the take alone) | as 13 | red, 1; the sweep red, 1 (elite-take, soured) |
| 16 | The retired list loses extra loose | old-saves and variants (client); tunings, core, runlog, protocol, players | red, 6 and 1 |
| 17 | Mine, save loading: `continueRetired` takes any hash whose tuning name matches a retired one | as 16 | red, 1 and 1 ("from another build altogether is still refused"; "only one of the retired hashes") |
| 18 | Mine, save loading: a moved save keeps the old tuning's name in its state | as 16 | red, 5 and 1 |
| 19 | The variants come back on noir (a trunk merge could bring the folder back: the trunk still holds it) | tunings; the client's 584 unit tests | red, 2 and 7 |
| 20 | Mine, the selector: the HARD button starts a Regular run | the client's 584 unit tests | **green**; `gfx/input/variants.spec.ts` red 4 of 4 ("Expected: hard, Received: regular") on a client built with the fault |

Run again after the trunk merge (c4c579eb), faults 1 to 17 turn the same tests red (the fast tests that read
`loops/frames.jsonl` could not run there without new frames, so 18 to 20 were not repeated).

Every fault turns a check red. Fault 20 is caught only by the graphics loop's input specs (`pnpm gfx:input`), which
press HARD in a browser and read the run's difficulty; the client's unit tests start runs through the store. By the
loops' split that is the graphics loop's check, so I count it as held. Fault 14 is caught by the lead's pay words, not
by the sweep that plays the nine elites (it reads the kinds of the first two cards only).

## 3. Played in a browser

The client built with the real art (`YARD_ART_OUT=…/final/B`), Chromium at 1440x900 through the client's own e2e
harness: every action pressed by mouse on the real controls (`e2e/drive.ts`; each scry arranged by tapping its cards and
the tray), and after every action the page's observation compared with a Node copy of the game: equal at all 211 steps,
no console error. The player is the owner's line on Act 1 (`one-tuning-check-lab/one-tuning-player.ts`): the expert
fights; between fights it takes a Grit card whenever one is offered, then a power; it studies on its days off, the
starters first; it follows elite leads from day 6 at 60% HP or more. Seed 2, picked by a headless scan of seeds 1 to 5
with the same player (all five clear Act 1; seed 2 builds the most Grit). First at c4c579eb, then again at the final
build (section 5), with the same result.

- **One selector.** NEW RUN shows REGULAR, HARD and BACK: no radio button, no variant row (`new-run-1440x900.webp`).
  HARD's tooltip: "Harder cases and fewer chances. The wiki's difficulty page has its rules."
  (`new-run-hard-tip-1440x900.webp`). The HARD press starts a Hard run. The tab's title: "Her Mark · e54073f6" (the build's commit).
  At every step I read the page's text, its title and every title, aria-label and tooltip attribute for "extra loose",
  "loose" (bar Loose Lips, Loose Thread and a floorboard), "variant" and "tuning": none, on any screen. The wiki as built
  (`pnpm wiki:build`, 360 pages) holds none either; its one "loose" outside card names is a case step, "The loose
  floorboard".
- **The starters' upgrades read and act as a plain step.** Study shows each upgrade with the old number struck
  (`0025-study-hover-1440x900.webp`): Jab 6 to 11, Duck 5 to 9, Rough Up 9 to 14 and Exposed 1 to 2, Snoop Scry 3 to 5
  and still Draw 1, Sweet Talk 2 to 3, Gumshoe 4 to 7 and 4 to 7, Case File 2 to 3 cards at cost 0. In play: Jab+ reads
  "Deal 11 damage." (`0029-upgraded-jab`); Duck+ took Block from 4 to 13; Gumshoe+ killed a 7 HP Pickpocket and gave 7
  Block; Rough Up+ at Grit 10 read "Deal 24 damage. Apply 2 Exposed." and took the Ragman from 157 to 133 with 2
  Exposed after (`0193-upgraded-rough_up`).
- **An elite pays what the design says.** Big Sal's Back Office: +3 HP, +30 gold, a relic as one of two
  (`0095-elite-relic`), then "Big Sal's take", one choice of five: Airtight Case (a power), Eureka (rare), Mind Palace,
  Night Owl, Sucker Punch (`0096-elite-reward-five`). The Peacoat's take: Bad Temper (a power), Back Alley Rules (rare),
  Stakeout, Inside Man, Telegraphed. The five fit their row at 1440.
- **The run.** Act 1 cleared on day 12 with 66 of 70 HP (the boss: `0165-encounter-boss`; Act 2's first turn:
  `0211-end`). The deck: Dead to Rights, Airtight Case, Bad Temper, Dutch Courage, Loose Thread, Tip-Off, Inside Man,
  Pick the Lock and the starters, six of them upgraded. Relics: Lead Pipe, Press Card, the Float.
- A first try on seed 11, with a player that took an elite on day 5, died in it at 0 HP against Big Sal (69 HP, 10
  Block): a deck short of Block punished, as the owner described.

## 4. The trunk merge and the gates

The trunk had moved 126 commits since yard-tune's last merge: Her Mark stage 1 (the story), X4 (state schema 13 with
`migrateSave`, cards' tiers), X5b and harness work. Merged as `8e3d384e` (origin/yard-trunk at 230e96c7) on a check
branch cut from the builder's head. It moved 219 more while I worked (harness HD, the players' model keys, delve's
runs); merged again as `f31c0821` (01e7301f), clean, and `content-diff.ts` again finds exactly the dial's 12 paths
against the trunk's extra loose. Then 30 more (harness HE, the shell's intro), merged as `744ee66c` (10c7c49d), clean,
touching neither the first game's packages nor its client. yard-tune's own checkout was left alone while the builder's sims still ran there: the
sim pool starts new worker threads that import the source fresh, so a merge under them mixes code into their results.
16 files conflicted. Each resolution keeps the one tuning:

- `content-diff.ts` reads every content path: the merged content differs from the trunk's extra loose in exactly the
  dial's 12 paths, as the builder's head does from the parent's extra loose. Nothing else moved.
- Size Him Up (the card `mark`, renamed by the story): the trunk's name with the one tuning's Bleeding 5 (8 upgraded);
  the wiki example and three tests the same.
- `rewards.ts`: X4's offer `tier` inside the one tuning's offer slots.
- `save.ts`: `migrateSave` first, then `continueRetired`, so a schema 12 save of either old tuning is read as schema 13
  and continues.
- The play server: the trunk's `playPage(PlayGame)`, which already links a game with no variants to itself.
- `digest.extra-loose.txt` deleted; the trace and the text digest recorded again.

What the merge broke, and the fixes:

1. **A pre-Her-Mark save crashed the title** (a real defect of the two runs together; fixed in `4f549764`). The story
   run's fixture `old-build.save.json` is a loose save with hash 6e7f6337d7459390, one of the retired hashes, holding
   the relic `four_dollars`, which Her Mark renamed `float`. `continueRetired` moved it onto the one tuning and the
   observation then threw "unknown relic four_dollars". `continueRetired` now refuses a moved state that names a card or
   relic the content lacks, or that cannot be observed and played, so the title says the save is another build's and
   keeps the profile. Regression test in `content-noir/test/tunings.test.ts` (red without the guard); the story run's
   `old-build-save.test.ts` was red on the merge and is green with it.
2. The manual reached 12,000 words, over the owner's limit (`manual.test`): rule 100's player text is one word shorter
   ("soured: a power, 2 rares").
3. Her Mark's AGAIN, FROM THE TOP test chose extra loose; it now plays the one tuning (a run's variant kept across Play
   again stays tested on a test game, `variants.test.ts`).
4. At the second merge, two of HD's new harness tests read the first game as having variants: F4's bill (the stage that
   writes a game's variants) now refuses the first game by name, as it refuses any game with none (its bill on a game
   with variants stays tested), and an owner's run played on extra loose is refused for its tuning, which this build
   cannot make, beside the content-hash and schema refusals (`e54073f6`).

The gates, at the merged head:

- **`pnpm game --workers 4`**: ok in 96.7 s at the final merge 744ee66c, the bench at 1.00 before it; 215 files, 3,865
  tests, 205 harness tests (and ok in 95.9 s at e54073f6, bench 1.02). (At the first merge, c4c579eb: ok in 2,251 s at bench 1.39 and load 104, nearly all of it
  waiting for the worker lock, five of whose eight slots the builder's two left-over expert sims held.)
- **The text digest's sample**: recorded again at the first merge (`c4c579eb`; its three items' text moved with the
  story); the second merge leaves it as recorded (its test is green in `pnpm game`).
- **`pnpm sim:coverage`** (3,000 encounters and 300 runs for each of random and greedy, Tier 0 deep on every step; T2
  runs cut from 500 to 3 for the machine, since one task of 25 T2 runs at Tier 0 deep was hours on one thread):
  problems 0, **stalemates 1**: greedy encounter a_truck_off_pier_nine_act3, seed 7001603. The same census finds the
  same one stalemate at the builder's head, at the parent under extra loose and at the trunk under extra loose, and the
  seed replays capped at the parent under loose too, so it came with Act 3's cases, not with this work. The state at
  the cap: no enemy left, the cab door at 3 of 4 boot or key, Low Blow in hand with `endTurn:3` (spend it) legal, and
  the greedy policy ending its turn without spending it, turn 569.
- **The trace: not recorded whole, so its gate cannot pass at this head.** 100 of its 101 items are recorded again
  (`packages/sim/test/trace/digest.txt`), each computed alone (`trace-item.ts`, `trace-scan.ts`); ten of them computed
  again through `bin/trace.ts`'s own job path came out equal, and after the second merge all 100 computed again at
  e54073f6 equal the record. All 100 differ from the pre-merge record (the story and
  X4 moved them). The 101st, "run expert regular 1063010", plays into the Act 3 stall (defect 4) in Ashworth's Mirrors
  and runs toward the trace's cap of 20,000 actions, slower with every turn the fight lasts (500 actions in 17 s, 1,000
  in 66 s, 1,500 in 141 s; alone it ran 80 minutes of CPU without ending, and `trace.ts --write` held it for over six
  hours). The record leaves it out and says so in its header. Until the stall is fixed, or a later change moves that
  run out of it, `trace.soak.test.ts` (600 s) times out on that item, and it would count 100 lines against 101. The
  story and players runs record the trace again after their merges and will meet the same item unless their changes
  move that run. Before the merge, at the builder's head, this item lost in Act 3 in 502 actions.

## 5. The build to play

`pnpm wiki:build` (360 pages, every check ok; none holds "loose", "extra loose" or "variant="), then
`YARD_ART_OUT=…/final/B pnpm client:build` at the final head e54073f6 (stamped clean "e54073f6"; save format schema 13,
content 4212ffca37cc7226; the wiki's 310 pictures all real), copied to `art-runs/yard-noir/review/play-build-one-tuning/`
with `BUILT-FROM.txt` (branch, commit, date, art, what the tuning is). Not served. The last merge (744ee66c) touched
only the harness and the shell, so this is the final head's client. The browser play of section 3 was run
again on this build: the same 211 steps, the same five-card takes, Act 1 cleared with 66 HP, no second tuning on any
screen, no console error. Later commits change only this report and its notes.

## Open, for the maintainer

1. **The Act 1 step** (defect 2): keep it, or take the design's next move (Duck+ back to 10), or soften the elite's
   one choice for Act 1 only. Measure on the expert's Act 1 with more seeds before choosing; whole runs at 24 seeds
   cannot tell 2 deaths from 0 with confidence.
2. **The expert on 100 seeds.** The design asked for the expert on 100 dev seeds on Hard and Regular in the content
   before the dial ships. The builder's two runs never finished: I stopped the Regular one (5 of 12 tasks after five
   hours, holding 3 of the machine's 8 worker slots against a share of 1 and starving every other run's tests); the
   Hard one has sat at 10 of 12 tasks since 21:34 (inferred: on the Act 3 stall, open 3) and was still running in
   yard-tune's checkout when I finished; it writes `notes/one-tuning-lab/out/build/expert-hard-dev100.json` if it
   ends. My 23 to 24 seeds on Hard and 20 to 22 on Regular stand in.
3. **The Act 3 stall** (defect 4): Ashworth's Mirrors and The Spur can go on for thousands of turns. Until it is fixed,
   any sim or gate that plays whole runs can sit for hours on one seed, the trace gate included.
4. **The site's front door** (`frontend/src/roguelike/visit.ts`) offers CONTINUE only for a save whose schema and
   content hash are the build's, so a run saved on either old tuning (schema 12) is not offered there, though the game
   continues it when opened. Outside yard/; the builder found it too.
5. **The fire census's stalemate**: a random deck on A Truck off Pier Nine (Act 3) whose last boot or key card sits in
   hand while the greedy policy ends its turn without spending it, 569 turns. Present at the parent and at the trunk.
6. **The run policy** is still the one fitted on loose (the design's open 3): it never takes Dead to Rights and avoids
   optional elites, so no shipped player builds the owner's line; the numbers above are a floor for a strong player.
7. **yard-tune's own checkout** sits at 6f4a15bc while origin/yard-tune has the merge and this check: it is left alone
   because the builder's Hard sim still runs in it (a fast-forward under it would mix code into that run). Once that
   sim ends: delete the untracked copies of this report, its notes and `one-tuning-check-lab/` there (the branch holds
   them), then `git merge --ff-only origin/yard-tune`.
