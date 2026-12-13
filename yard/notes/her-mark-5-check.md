# Her Mark 5, the independent check

The goal: Her Mark right when the owner sits down to play it whole, by a short list of number and rule changes, each
with a cause tested before it was made. This check reads what the tuning wave says it did (`her-mark-5.md`,
`her-mark-5-changes.tsv`) and looks for what is wrong. It changes no game number. Working log:
`her-mark-5.check.notes.md`. Tools and rows: `yard-hm-scratch/tune/check/` (outside the repository). Every number is
measured on Hard unless it says otherwise; the reference is the sim's expert as shipped at 86213ac7d.

## First screen

**The bands reproduce, and so does the hardening; the reference they were read on is not the strongest line.**

- **Reproduced on confirm[50..110), 60 runs:** the reference wins 50.0% [37.7, 62.3] on Hard (`hard.beatable` holds,
  `hard.band` on its proposed top); Hale kills 19.6%, the house 25.0%; every fight band of F3 in place. Undoing the run
  step's hardening gives back 18.3 points [6.5, 30.2] (the wave read 13.3). The pricing fix and the glass reproduce.
- **A stronger line at Hale.** On all 56 Hale boards of the confirm runs, the sim's rollout player (`--bot c3`) pays
  6.1 HP less a fight [3.6, 8.5] and loses 7 decks where the reference loses 11 (12.5% against 19.6%, -7.1 points
  [-15.6, +1.3]): under the boss band of 19% that Hale's growth was sized to, the interval reaching zero. By hand I won
  Hale at 30 HP and the house at 39 HP on boards where the reference died. The cause is the reference's one-turn
  horizon: Hale's threat is his enemy turn 2, and the reference spends its answer on turn 1. The wave's certificate (a
  wider search on the same leaf) cannot see it. At the house the threat holds against c3 (40 boards: -2.0 HP, deaths
  25% -> 22.5%). The run's win rate: 24 whole runs with c3 at the bosses, -4.2 points [-18.5, +10.2], not resolved.
- **Rule 182's text overstates the engine.** It says every return with no fill since grows; the engine never grows the
  first return. Seen in play at the house (Guests back at 31 HP, no Grit).
- **The Bleeding fix (f08bf2990) has no test.** Its test was loosened in the same commit; with the old pricing put back,
  it stays green.
- **The gate:** lint 8's "only shrinks" list grew in the commit that moved its pins (36 -> 39, 34 -> 40); a newcomer's
  band eased Down Number Nine and was set aside for Act 3's elites; Act 3's health and the glass's 4 were kept with no
  interval of their own (measured here, Act 3's health holds: +3.36 HP [0.88, 5.84]); the run policy was not refit.
- **The report's words:** the Mirrors' "4 to 8 HP" is 11.8 on the final game, Act 3's elites' "5.7" is 9.6, Down Number
  Nine is under the band the report says it is in, and the exhibit "disproved" rests on intervals that hold zero.
- **Not reproduced at this check's size:** Regular +25 points over Hard (here +6.2 [-21.9, +34.4], 16 seeds), the rest
  fix's reach of Act 3 (+6.2 [-6.0, +18.5] against the wave's +15.3, 16 seeds), Hale's numbers alone on boards (+2.3 HP [-0.7, +5.4], 22).
- **Loops:** `pnpm typecheck` green. `pnpm game` red only on timeouts under load, each green alone; not the wave's.
  `pnpm game:soak` red on two steps: the trace gate's 600 s test (red before the wave, still red: its Open 1), and a
  fight-log drinking test the wave made red (65 s against its 60 s alone; the wave's base passes it side by side).

## 1. The bands and the kept changes again, on confirm seeds the wave never read

My own measure (`check/tools/cm.ts`: the sim's `playMeasuredRun`, every fight booked by case, act, HP in and out and
turns) on a frozen copy of 86213ac7d, confirm[50..110) for the reference, paired by seed for every other arm, the
reference first. Load 17 to 222 from other worktrees; 3 workers.

**The bands the report says are met** (arm A, the expert on Hard, 60 runs; measured):

| Band | The report (confirm[0..50) or 110 runs) | This check (confirm[50..110)) | Reproduces |
|---|---|---|---|
| `hard.beatable` (25% or more) | 45.8% [32.6, 59.7] | 50.0% [37.7, 62.3] | yes |
| `hard.band` (25 to 50%, top proposed) | 43.6% [34.7, 53.0] | 50.0%, on the top; interval to 62 | yes, at its edge |
| Act 1 survived | 93.6% | 93.3% | yes |
| Hale kills (boss band 19%) | 15.3%, 21.9 HP | 19.6% [11.3, 31.8], 23.2 HP | yes |
| The house kills (band 24%) | 22.6%, 20.5 HP | 25.0% [14.2, 40.2], 19.0 HP | yes |
| `fights.healthy-run-death` (under 1%) | 3 of 1,340 | 0 of 716 | yes |
| `fights.clean-share` (15 to 40%) | 30, 37, 36% | 32, 35, 40% | yes (Act 3 on the edge) |
| `pace.median-turns` | 3, 4, 4 | 3, 4, 4 | yes |
| `fights.p90-cost` by act | 11, 16, 25 | 9, 15, 20 | yes |
| `enemies.grow-by-act` (won runs' ordinary fights) | 4.2, 3.8, 4.9 HP | 3.54, 4.08, 4.70 HP; turns 3.21, 3.85, 3.71 | yes (HP rises each act here) |
| HP as Acts 2 and 3 start (question 1) | 66.8, 65.8 | 67.2, 65.9 | yes |
| Hale met at (question 4) | 47.2 HP | 48.2 HP | yes |
| Coyle's Furnace (question 5) | 3.9% deaths | 0 of 56 | yes |
| Down Number Nine (question 6) | 8.7 to 10.5 HP, "inside the midpoint's band" | 6.9 HP (median 5) | **no**: under the band it names |
| The Mirrors (question 8) | "4 to 8 HP", 7.5 turns | **11.8 HP (median 11)**, 6.6 turns, 1 death in 45 | **no** |
| Act 3's elites (Open 6) | "5.7 HP" | 9.6 HP (median 6) | **no** (the report's own table says 8.5) |
| Head Start held | 3 of 110 | 3 of 40 | yes |

The three misses are the report's text, not the game: its questions 6 and 8 and Open 6 quote readings taken before the
run step's hardening (Act 3's hits a quarter more raised Graves's knife 14 -> 18 and the Guests' strikes 7 -> 9).
Not re-measured here: `bold.goes-off` (my measure keeps no turn's damage), the ladder's middle rungs.

**The kept changes, before and after.** Each change's effect, after minus before, the "before" by override on the
final game, paired by seed or by board, the expert playing both:

| Change | Level, pairs | This check | The wave's reading |
|---|---|---|---|
| Hale's numbers and Act 3's hits (26053ac6d) | runs, confirm[50..110), 60 | won **-18.3 points [-30.2, -6.5]** (41 -> 30); Hale kills 10.7% -> 19.6%; the house 6.8% -> 25.0% | -13.3 [-24.2, -2.4] (dev 60) |
| Hale's numbers alone | Hale boards, 22 | +2.32 HP [-0.71, +5.35], deaths 2 -> 3 | +4.35 [+1.76, +6.93] (dev 26): **not reproduced** at this size |
| Act 3's hits alone | Act 3 elite boards, 50 | +4.52 HP [+2.55, +6.49] | +1.78 [+0.50, +3.05] (dev 121): reproduces, larger |
| Act 3's hits at the house | house boards, 15 | +2.27 HP [-0.48, +5.02] | not read alone |
| The glass's 4 Bleeding (fdf47a13c) | house boards, 15 | **+21.40 HP [+15.04, +27.76]**, deaths 1 -> 4 | 3 Bleeding +15.1, 5 +31.5 (dev 14): reproduces |
| Act 3's health a fifth more (fdf47a13c) | Act 3 elite boards, 50; house, 15 | +3.36 HP [+0.88, +5.84]; house +2.67 [+0.00, +5.33] | no interval of its own: **measured here, it holds** |
| The pricing (4db9f91c5) | runs, confirm[50..66), 16 | won **+31.2 [+7.8, +54.7]** (5 -> 10); Hale met 12.9 HP higher; Head Start held 5 of 8 -> 3 of 40 | +18.0 [+6.7, +29.3] (dev 100): reproduces |
| `restLow` 120 (cd993a0f0) | runs, confirm[50..66), 16 | won +18.8 [-1.0, +38.5]; reached Act 3 +6.2 [-6.0, +18.5] | reached Act 3 +15.3 [+7.6, +23.0] (dev 85): direction holds, **not reproduced** at 16 seeds |

Not re-measured: Down Number Nine's waves (no boards saved for ordinary fights), rule 182's growth (the reference meets
it nowhere), the leaf's two fixes (code, no override), the receipt (section 5's plants), the speed-ups.

**Regular and the blind first run** (confirm[50..66), 16 seeds, paired with A; measured):

- The expert on Regular wins 68.8% [44.4, 85.8]: Regular minus Hard on the same seeds **+6.2 points [-21.9, +34.4]**
  (Hard won 10 of these 16). The report's +25.0 [+5.5, +44.5] (dev 20) is **not reproduced** at this size. Regular is
  easier in health: Hale met at 63.5 HP against 48.2.
- The newcomer on Hard wins 1 of 16 (6.2% [1.1, 28.3]) and clears Act 1 in 9 of 16; the report has 0 of 20 and 4 of 20.
  "A blind first run on Hard loses" holds; where it dies in Act 1 does not match (here the Jungle's coffee and the
  Roofs, there Big Sal's office). The rung is uncalibrated, as the report says.

## 2. The changes table against the proposal gate

Read against A6's "Every seat holds to" and F3. Gate faults, worst first:

1. **Numbers moved on a reference short of the strongest line.** A6: "If [the certificate] is missing, short of a test,
   or older than the last change to an effect, every reading is untrusted and no number moves." F2's certificate over
   the whole run asks for the challenger ("lines of its own on the reference's seeds") and the ablation. Neither ran
   (report, Open 10: "the strongest line (the rollouts rung)" not run). The read trusted the fight play on `pnpm
   sim:cause`, a search five times as wide on six runs, which shares the expert's one-turn leaf and cannot see the
   enemy turn after next. Section 3: the rollout player finds a cheaper Hale (-6.1 HP a fight on 56 boards). Every hardening row (Hale, Act 3's
   hits and health, the glass) was read on the one-turn reference.
2. **Lint 8's waiting list grew in the commits that moved what it pins.** `lints.test.ts`, OVER_THE_BAND_UNTIL_TUNED:
   "each waits on the tuning wave ... and must read exactly this until then, so the list only shrinks." 26053ac6d raised
   Sluice Gate Nine's pinned top 36 -> 39 (Gavel 19) and the Ashworth House's 34 -> 40 (Act 3's hits), and dropped the
   house's `average`. All three tuning entries are still listed after the tuning wave, each now citing the reference's
   cost or kill rate rather than lint 8's band. That is a test number moved to pass. Which gives way, lint 8's band or
   the list's rule, is the maintainer's call; the wave made neither.
3. **A newcomer's band used to ease, and set aside where it would harden.** The Act 2 step eased Down Number Nine toward
   "the midpoint's band, median 7 to 10.5 HP", which its own baseline labels "the bible's newcomer bands"
   (`her-mark-5.act2.notes.md` 27 to 29). The report sets Act 3's elites aside against 14 to 21 HP because "the elite band
   14 to 21 is the newcomer's" (Open 6). A6 refuses a change read for a rung below the reference. The Down Number Nine row
   stands on its other cause, lint 25 (a last wave at least the first; BRIEF 5.4), which holds.
4. **Two rows kept with no interval of their own.** Act 3's health a fifth more (fdf47a13c): "Act 3's turns 4.25 -> 4.51
   for won runs", no interval; on runs it was read only with the two player fixes, rule 182's growth and the glass, on
   confirm[0..40). The glass's 4 Bleeding: boards read 3 and 5, runs 2 and 3; 4 was picked between them and read only
   in the joint arm. A6 keeps a change "only when its target moves toward its band and the interval excludes zero".
5. **The hardening is two changes read as one.** Hale's numbers and Act 3's hits each have a fight-level interval; on
   whole runs only their sum was read (-13.3 [-24.2, -2.4], dev 60). The whole-run arm before it carried another Hale
   (Gavel 24, Hold Him Under 12 x 2).
6. **No row is marked "toward a carried centre".** F3: growth toward the hard band's centre carried from another game
   is marked so. The hardening rows aim at `hard.band`'s proposed top and say only "hardens".
7. **The run policy was not refit after the content moved.** The task: "When a change moves what a card, a relic, a day
   or a deck is worth, refit the run policy before reading run-level numbers". The wave said why it could not (about
   ten hours of four workers; the fit never labels a boss relic) and set four weights by hand, each with a behaviour
   test. Every run-level band stands on a policy fitted on Act 1 (Open 2).
8. **A player defect left in the reference while numbers moved.** The hot tip's elite is never followed (0 of 13; 0 of
   28): "on the tip's day a day off outscores every lead" (Open 5). The owner's rule makes that a defect of the player,
   to be fixed in the sim with a behaviour test.

What the gate does not refuse: no cut to a card, relic or option; no cap put back; every hardening is enemy growth
stepped down from a stronger arm (Hale x1.5 and Gavel 24 first); every cause in the table was probed before its change.
Down Number Nine's easing and Hale's later growth do not offset each other: their causes differ (lint 25; the priced
reference at 58 to 60%).

## 3. The certificate: lines the reference misses

**At Hale, the rollout player pays a quarter less.** `--bot c3` is the sim's own rollouts rung: the expert's
leaf with each candidate plan rolled out over the fight (horizon 12). Played on arm A's Hale boards (confirm, the state
as each fight started), paired with the expert's replay of the same board (`check/tools/fp.ts`):

| Hale, confirm boards | Boards | Deaths | HP the fight cost | c3 - expert [95%] |
|---|---|---|---|---|
| the expert (the reference) | 56 | 11 (19.6%) | 21.0 | |
| a search five times as wide (beam 50, 600 nodes), the first 8 | 8 | 0 (expert 0) | 24.1 (expert 27.8) | -3.62 HP [-12.91, +5.66] |
| c3 | 56 | 7 (12.5%) | 14.9 | **-6.05 HP [-8.51, -3.60]**; deaths -7.1 points [-15.6, +1.3] |

(The first 31 boards read -8.16 HP and -12.9 points [-24.9, -0.9]; the full 56 keep the HP and lose the deaths'
interval.)

At the house (all 40 boards): c3 -2.02 HP [-3.77, -0.28], deaths 10 -> 9 (25.0% -> 22.5%). The glass's threat holds
against the stronger line, near the house's band of 24%. On whole runs with c3 at every boss (arm H, 24 seeds paired
with A): Hale's fight -6.12 HP [-11.50, -0.75], the house's -4.38 [-7.73, -1.02], runs won -4.2 points [-18.5, +10.2].
The gain is measured at the fights; on 24 runs it does not reach the result.

**What it misses, by hand.** Two boards the reference lost, played in the text game's words with my own driver
(`check/tools/bp.ts`, moves in `check/hand/`):

- *Hale, confirm 2000409, 30 HP in.* The expert spends turn 1 on Hale's health (76 damage of 231), scries Duck+ and
  Crowd Control to the discard, and dies on turn 2 to Gavel 20, two Shoves of 8 and the Deep Shift's Dig with 2 Block.
  By hand: the same first plays, then Haymaker+ and Jab on a Diver, the scry keeping both Block cards for turn 2; turn 2
  Flurry and Needle Beer+ kill the Deep Shift and two Duck+ hold the Gavel (7 lost); the gate is held at 3 of 4 so Open
  the Gate stays harmless; turn 4 at Grit 10, Sucker Punch and Haymaker+ (120) kill Hale and one spend closes the case.
  Won at 23 HP.
- *The house, confirm 2000402, 39 HP in.* The expert finishes the rite on turn 5, scries Duck+, Sleeve Card and Fire
  Escape+ away on turn 2, and dies on turn 9 to the Bleeding at 1 HP. By hand: the rite done on turn 4 (the glass reaches
  twice, not three times), energy kept on quiet turns (Thermos carries it), 25 Block for turn 3's 27, Ashworth killed on
  turn 6, the case closed on turn 8 at 12 HP.

The shape is one: Hale's threat is his enemy turn 2 (the Act 2 step measured 14.4 of a fight's HP there), and a
one-turn leaf spends its answer on turn 1. On confirm 2000367 the expert plays Everybody Freeze on turn 1, when every
enemy already hesitates, and takes 39 on turn 2; c3 holds it for turn 2 and loses nothing through turn 7. A probe of the
scry alone (every Block card the expert would scry away kept) moved nothing (+0.36 HP [-0.99, +1.71] on 22 boards):
disproved as the cause; the cause is the horizon, which the read's certificate (`sim:cause`, a wider search on the same
leaf) cannot see.

**What it changes.** Hale's kill rate is the boss band's reading (the boss band 19%). On the same 56 boards it is
19.6% for the reference and 12.5% for the rollout player, a quarter less HP a fight. Hale's growth in 26053ac6d was
sized to put the reference in that band; against the stronger line the point sits under it. The owner's "a boss
threatens the player" is read on a player who misses the answer to Hale's turn 2. The house's reading holds. Whether
the run's win rate moves is not resolved (arm H). measured at the fights; the band's shift is a direction with an
interval that reaches zero; the run, open.

## 4. The text is the mechanic

`pnpm wiki:check` at the head: every check ok (62 of 62 examples, 172 of 193 rules covered, 119 of 119 enemy and Scene
statements over 400 seeds, the manual 11,916 words). The bible's 11.28 and 11.29 give the numbers the engine has.

Read in play, on confirm boards (the expert's fights and my own):

- **Mayor Hale:** "intends Gavel 20" at 1 Grit (Gavel 19); after Close the gate, Hold Him Under lands twice.
- **The glass:** "7 damage to you and 4 Bleeding on you" on turns 1 and 3, a Guest on turns 2 and 4, nothing once
  Ashworth is through.
- **Act 3's numbers:** the Usher 46 HP and "Show You Out: 11 damage", the Faceless Guest 31 HP and "Strikes: 9 damage",
  Ashworth 286 on Hard.
- **The receipt:** its test draws the exhibit by name, its meaning the tooltip (held: section 5).
- **Rule 182's growth says more than the engine does.** The rule (bible 01-mechanics.md, `wiki/data/rules.json`, the
  manual): "Each time it comes in again with no step filled since it last came, its enemies come with 2 more Grit and half
  again the health of the time before". The engine (`core/src/engine/waves.ts` bringIn) counts from one return to the
  next only: at the first return `w.again` is unset, so the first return always comes as the wave first came. In play,
  the house on confirm 2000402: the last wave comes in on turn 4 (Guests 4 and 5); the room clears again on turn 5 with
  no step filled since, and Guests 6 and 7 come back at 31 HP with no Grit. The second return in a row grows (46 HP, 2
  Grit). The wave's test states the engine's way ("the first is the wave as it first came"); the case pages' "stronger
  each time no step has filled in between" reads like the rule. The sentence or the line of code is wrong; the owner's
  "what repeats costs more each time" fits the sentence.

**The wave's own words that are not true of the final game:**

- Question 8: "Graves at the Mirrors ... costs a built deck 4 to 8 HP". On the final game 11.8 HP (45 fights of arm A)
  and 13.9 on 19 boards; 7.4 with Act 3's hits undone. The sentence is the Act 3 step's, before the run step's hits.
- Open 6: "Act 3's elites cost a built deck 5.7 HP"; the report's own final table says 8.5, arm A 9.6.
- Question 6: Down Number Nine "inside the midpoint's band ... 8.7 to 10.5 HP"; on the final game 6.9 (median 5), under
  the band it names.
- "What a probe disproved": "An exhibit worth more to a run than an elite's pay: disproved". The probe behind it (the run
  notes) has both takings at the same deaths (+9.4 points [-0.9, +19.6] each) and HP intervals that both hold zero
  (+0.97 [-2.31, +4.24] against +4.38 [-0.45, +9.20]), unpaired with each other. Not shown either way; the run notes
  themselves call it "inferred".
- The changes table, f08bf2990: "test red before, green after" on `opens-the-beat.soak.test.ts`. The same commit
  loosened the test, which now passes with the fix taken out (P37 below).

## 5. Plants

Each test the wave added, with what it guards broken once in a copy of `yard/` (`check/plant`; a look agent worked in
the worktree), and restored from HEAD.

| Plant | Broken | Result |
|---|---|---|
| P01 | `restLow` 120 -> 0 | red: "rests on a day off when hurt" |
| P02, P03 | `heal` -> 0; policy.ts reads a relic's heal `set` as before | red: "prices the heal after a case a boss relic takes away" |
| P04, P05 | `energy` -> 0; `spend` -> 0 | red: "prices an energy a turn, and a spend" |
| P06 to P09 | rule 182: the streak never resets; no Grit; no health; `grit` 2 -> 3 | red: waves-182 (and tuning.test for P09) |
| P10 | the glass's Bleeding 4 -> 0 | red: waves-182, the house bleeds out a fight-only deck |
| P11, P12 | Gavel 19 -> 16; Hold Him Under 14 x 2 -> 8 x 2 | red: lint 8's pin; flood.test |
| P22 | Down Number Nine's waves as before | red: acts-2-3.test |
| P31 to P34 | the receipt drops the close's flags, the optional step's, the drawing, the tooltip | red: receipt-exhibit |
| P35, P36 | eval.ts: a beat's onOpen arrivals off the track; `stepFilled` 40 -> 14 | red: opens-the-beat |
| **P37** | **eval.ts: the player's Bleeding priced 1.5 a stack again** | **green** |
| P38, P39 | the waves' "stronger each time" clause; rule 182's text as before | red: cases.test; build.test, player.test |

**P37 is a missing test.** The row for f08bf2990 says "test red before, green after" on `opens-the-beat.soak.test.ts`,
but the same commit loosened that test: the house is dealt at 70 HP (was 27) and "cracked" became "cracked or lost".
With the old pricing back, its three tests pass (99 s). Nothing holds the Bleeding fix.

Not planted: the eight speed-ups, whose guard is the trace digest's 600 s test, which does not fit its workers
(section 6).

Numbers the wave moved that no test holds (plants of numbers, not of the wave's tests): five of the nine Act 3 hits
(the Lamplighter's 11, the Dead Man's 15, the Pale Crawler's 15, Vail's 8 x 3, the Recorder's 21) and eight of the nine
Act 3 health numbers (only the Chorister's 48 is pinned). The Usher's and the Guest's hits are held only through lint
8's house pin.

## 6. The loops at the head

- **`pnpm typecheck`** (17:31, load 30): 37 projects clean.
- **`pnpm game`**, twice (17:32 at load 25 to 101, 19:08 at load 18 to 88): red only on timeouts. Both times
  `packages/sim/test/runlog-read.test.ts` (two rollout tests over 60 s, again in the loop's own rerun at load 90), and
  once the harness's screen `registry.test.ts` (a 10 s hook). Alone: 12 of 12 in 62 s at load 18; 2 of 2 in 4 s.
  Neither file is the wave's. Green as far as the wave is concerned.
- **`pnpm game:soak --workers 5`** (20:30 to 22:25, load 10 to 65; it waited on the machine's worker lock for other
  worktrees' sims): 6 of 8 steps ok (machine, stage, lanes-run, the harness dry run, the fire census, the sweeps).
  Red, and whose:
  1. **Slow tests: `fight-log-runs.soak.test.ts`, "counts the turns by the Drunk they read, the cards with dead symbols
     and the misses the screen shows", over its 60 s timeout.** Red in the soak, in the soak's own rerun alone (266 s),
     and alone at load 11 (65.3 s). Side by side at load 11 against a copy with the 42 files the wave changed under
     `yard/packages` put back to 158c3b960: the base passes (its tests 35 s of 131 s), the head fails (64 s of 228 s).
     **The wave made it red**: the priced reference plays longer runs (the wave's own trace notes say so).
  2. **The trace gate: `trace.soak.test.ts` (600 s on two workers) timed out**, again in the soak's rerun alone (the step
     2,391 s); the behaviour digest (2,400 s) passed alone. Red before the wave (the task: 1,725 to 1,831 s on two
     workers) and still red after it (the report's Open 1). Not the wave's doing, not mended by it; the goal's "the gate
     must fit again" is not met.

## Not run here

- `bold.goes-off` and the ratchet (my measure keeps no turn's damage); the ladder's middle rungs (mid, greedy,
  careless).
- The harness checks `content.boss-threatens` and `fights.every-fight-ends` as checks, and the lab's `discover:*`
  measures. My arms found no fight of 20 turns or more in 60 Hard runs and 16 Regular runs; the HT stall board
  (Regular 1000052) is held by `opens-the-beat.soak.test.ts`, green at HEAD.
- Down Number Nine's waves before and after (no boards are saved for ordinary fights), the leaf's two fixes before and
  after (code, no override), the speed-ups' plants (their guard is the trace gate, red on its timeout).
- The frozen pool: never read.
