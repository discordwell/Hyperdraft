# Her Mark 5, the whole run on Hard and the easier setting: working notes

Appended as the step goes. The read is `her-mark-5-read.md`; Act 2's step `her-mark-5.act2.notes.md`; Act 3's step
`her-mark-5.act3.notes.md`; the changes table `her-mark-5-changes.tsv`. Scratch tools and every arm's rows:
`yard-hm-scratch/tune/` (outside the repository), this step's arms under `out/run-*`.

## Start (2026-12-12 08:30)

- Branch `yard-her-acts` at 0c321ea30 (the Act 3 step's last note), clean, equal to `origin/yard-her-acts`.
- Load 8.5 to 17 at 08:27.

## The plan (the read's step 3 and this step's task, in order)

1. The player first: Head Start's cost read from its `set` (policy.ts; the heal after a case it takes away), then the
   run policy refit over three acts on Hard with Rest fitted (not held), A/B'd against the shipped table on paired dev
   seeds; the stronger is the reference. Re-certify (F2): every rung beats the one below; the rest test kept.
2. The run on Hard, dev then confirm: `hard.beatable`, `hard.band`, deaths by act and fight, F3's bands; questions 1, 2
   and 12 (the heal between acts at 90% and 80%; Head Start against it; every optional step's pay; the hot tip).
3. The exhibit a fight gives on that fight's receipt (client, a test); an exhibit's worth against an elite's pay.
4. The skill ladder on Hard; the newcomer's blind first run.
5. Regular derived from Hard by the game's one rule; read with the reference and the newcomer.
6. The trace gate's two tests on two workers with all 101 items.
7. The records once, on the final content; the report.

## 1. The player: Head Start's cost, and the refit over three acts

- **Head Start's cost (the read's defect 2), fixed in the feature:** `policy.ts` booked a relic's `healAfterCase` only by
  its `delta`, so Head Start (`set: 0`) read as no change. Now a `set` reads against the run's heal after a case
  (`economy.healAfterCase[difficulty]`, 3 on Hard), passed at the boss relic's choice. The shipped table weighs `heal`
  at 0, so nothing moves until a fit prices it.
- **The refit** (08:32, running): `sim:fit --hard --runs 24 --rounds 1 --hold "" --workers 4` from a frozen copy
  (`snap-run0`, the worktree at 0c321ea30 with the Head Start fix): whole runs on Hard, dev[5000..5024), census
  dev[7000..7040), Rest and its low-health term fitted (not held at the prior). Dir `out/run-fit1`.
- **The baseline** (08:33, running): the shipped reference (expert, `restLow` 120) on the Act 3 step's final game, Hard,
  dev[0..200), whole runs (`rmeasure.ts`: `a2measure.ts` plus each boss and elite fight's enemy HP taken a turn, for
  the goes-off reading), from `snap-run0`. Dir `out/run-base`.

## 3. The exhibit on the fight's receipt (done, 5ba87c0f9)

- `client/src/shared/session/receipt.ts`: the receipt keeps the flags the fight wrote (every `flag` event of the closing
  step, the close's and an optional step filled by it; and the optional step's flag parts when it filled on an earlier
  turn). `client/src/run/Reward.tsx`: each flag the content names (an exhibit) is drawn under the find with the
  Casebook's mark and its name; its meaning is the tooltip. No new words: the names and meanings are the words
  table's. Every exhibit is given by a case's close or an optional step (the Last Rally's pin), so the two sources are
  all of them.
- Test `client/test/run/receipt-exhibit.test.ts` (red before: the receipt had no flags; green after).

### The refit's size (08:45 to 08:52)

- The first refit (24 runs) labelled 1,228 decisions: three acts give about 50 a run against Act 1's 19, and a label
  plays every option to the act's end (the house in Act 3). Its own estimate after 6 labels: 39,000 to 49,000 s on 4
  workers. Stopped (my process), its census and the first 8 runs' decisions kept.
- Restarted as `out/run-fit3`: 8 runs (380 decisions), 2 samples an option and a race capped at 4 (`--samples 2 --race
  4,1,12`), Rest fitted, 4 workers. Its first estimate 16,700 s (the earliest labels are the longest).
- Beside it, the targeted fix the refit would make: `heal` priced. The shipped table weighs `heal` 0 (no Act 1 label
  turned on healing), so Head Start's lost heal costs nothing in its sight. The prior weighs healing an HP as dealing one
  damage (`heal` 0.875, `dmg` 0.875); the fitted table's `dmg` is 8.2526, so arm `--run heal=8.2526` (dev[0..100),
  `out/run-heal8`), paired with the baseline. The stronger of shipped, priced and refit is the reference.
- The baseline cut to dev[0..100) (its queue stopped after 44 runs had started and restarted on 50..90), so the arms
  pair on 100 seeds and run sooner.

### Where the trace's time goes (measured, 08:38 to 08:43, one item alone, `--cpu-prof`, load 9 to 11)

- The slowest item, the newcomer's Regular 1063017 (a won run, 506 actions): 258.7 s here (358 s in the Act 3 step's
  timing at load 30 to 155). 95% is the turn search: each leaf plays the turn's end and the enemy turn
  (`endTurnThroughEnemyTurn` 66% inclusive; the end-of-turn spend 44%: placing symbols into steps, the step fills,
  their hooks). Self time is spread thin: `triggers.ts` 17% (`forEachPassive` 6.4%: every hook rebuilds the list of
  every relic's and Habit's triggers), `eval.ts` 9.6%, `spend.ts` 9.2%, cloning 8.4%, lookups 6.8%;
  `parseSpendPayload` 2.2%; `caseIsPlayable` 2.0% (the hot tip's lead read in search leaves: `Object.values` of every
  lead each time). No one place holds more than a few percent.

### The boss relic choice: five of ten relics scored 0 (measured, `hsscore.ts`, 09:20)

- The priced heal alone (`heal` 8.25) moved nothing: the first 10 paired seeds played the same runs (Head Start held in
  the same 4). Why, read off the boss relic screen's scores by the shipped table: Lamp Pin 342, Head Start 68 (48 with the
  heal priced), and **Gin Mill, Smoked Glasses, Retainer, Late Hours and Violin Case all exactly 0**: each is +1 energy
  a turn, and the table weighs `energy` at 0. Desk Sergeant's Ledger and Desk Drawer -171 (a draw lost, priced; the
  spend won or the cards kept, not: `spend` 0, `misc` 0). Head Start beats the five energy relics because they read as
  nothing.
- Why the fit cannot see it: a boss relic is chosen after the act's boss, and a label plays the act out from the choice,
  so every option is alike (no fight left) and the choice is never labelled; the table's `energy` and `spend` come only
  from card rewards, where the fit clamped them at 0. A three-act refit labels the same way, so it cannot mend this.
- The table's own price for an energy: a card costing 1 more scores `cost` -28.194 lower; the prior weighs an energy and
  a spend alike (3.5 each). Arm `run-esh`: `--run energy=28.194 --run spend=28.194 --run heal=8.2526` (dev[0..100),
  paired with the baseline). It moves card picks too (cards that give energy or spends), which the arm measures with it.
  The heal-only arm stopped at 10 seeds (`out/run-heal8`: identical to the baseline on all 10).
- The machine at 09:05 to 09:15: load 19 to 27 (another worktree's `loops/frames.ts`, a VM, fseventsd). The refit was
  stopped and resumed from its saved labels on 2 workers (60 of 380 labelled); the queue runs 4 measures under load 12,
  1 over it (`rq2.py`).

### The energy, spend and heal pricing (measured, dev, paired by seed with the shipped table; 09:21 to 10:06)

| | shipped table | priced (`esh`) | B-A [95%] (71 pairs) |
|---|---|---|---|
| Runs won | 38.0% | 57.7% | +19.72 points [+6.32, +33.12] |
| Reached Act 3 | 66.2% | 81.7% | +15.49 [+3.28, +27.71] |
| HP at Hale | 40.8 | 45.0 | +4.14 [-0.25, +8.52] |
| Hale won, given met | 75.9% | 91.4% | +15.52 [+3.91, +27.13] |
| HP at the house | 38.8 | 51.0 | +12.13 [+6.06, +18.20] |
| The house won, given met | 71.0% | 90.3% | +19.35 [+2.55, +36.16] |

- Kept (4db9f91c5): `energy` 28.194, `spend` 28.194, `heal` 8.2526 in `run-policy.json`, with two behaviour tests
  (`run-policy.test.ts`: a boss relic that takes the heal away scores lower, by more on Regular; Smoked Glasses scores
  above the same relic doing nothing, and an energy and a spend weigh what a card's cost of one weighs). Red before
  (both), green after; the table's other tests (a free scry or topdeck never lowers a card's score, Rest when hurt) pass.
- Head Start held at the run's end: 3 of 72 (was 36 of 92). The baseline (shipped table, dev[0..100)): 40.2% won
  [30.8, 50.4] on 92 seeds; Hale kills 20.0%, the house 30.2%; Act 3 survival 57.8%.
- The priced reference (72 seeds): 58.3% [46.8, 69.0]; Act 1 93%, Act 2 88%, Act 3 71%; Hale kills 7.8% (band 19%),
  the house 19.2% (band 24%); Act 3's elites cost 5.4 HP (median 1; band 14 to 21), Act 2's 8.8. Over `hard.band`'s
  proposed top (50%): the wave hardens, by enemy growth first (A6, F3).
- The refit (`out/run-fit3`) is paused at 96 of 380 labels (resumable): it cannot label the choice this fix mends, and
  at three acts it costs about 4 hours of 4 workers for a third of the labels of a full one.

### The trace gate's cost per item (482848c13, f3093ab11, 2da8fb656)

Each a speed-up that changes no play, proved on a frozen copy of the code before this step's player change (the
recorded trace's code) with only the edit in: the trace's 79 cheaper items (every encounter, every greedy run, every run
under 300 actions) and its two slowest items (the newcomer's Regular 1063017, the careless Regular 1063038) replayed
identical to `digest.txt`.

- **Hooks** (`core/engine/triggers.ts fireHook`): a trigger on another hook is passed over before its source is built;
  the old path built every relic's and Habit's triggers for every hook a leaf fired.
- **The spend payload** (`core/engine/turn.ts`): its uids read by a pattern, not a spread of each text.
- **The hot tip's lead** (`core/run/leads.ts caseIsPlayable`): the leads whose cold has a consequence read once a content.
- **Wild symbols** (`core/engine/triggers.ts wildSymbols`): answered at once when no relic or Habit held can make one.
- **A scry's answer** (`sim/turn-search.ts`): the unseen pile's average read once an answer, and the steps' needs once a
  pile (`handCardValue` read them again for each card).
- **The bench** (`sim/trace.ts`): it plays the build of its expert run in that run's job, not the run again (34 s).
- Second profile (the careless Regular 1063038, 286 s at load 15 to 25, with the first three in): `eval.ts` 18.5% self,
  `triggers.ts` 14.7% (wild symbols 5% of it, mended above), cloning 8.9% (a leaf's state copied before the turn's end
  is played: needed), lookups 7.3%. The rest is the search itself.
- Times under this load (40 to 100 from other worktrees' delve sims and builds from 10:10) are not comparable; the
  gate's own times are read once the content is final, at a quiet hour.

## 2. The run on Hard: hardening for the priced reference

The priced reference wins 58% (dev, 72 seeds), over `hard.band`'s proposed top. Where its run got easier (paired, above):
Hale won given met 91% (kills 7.8% against the boss band's 19%), the house 90% (kills 19.2% against 24%), and Act 3's
elites cost 5.4 HP (median 1) against the elite band's 14 to 21. The priced player's extra energy is a power spike, so
power meets power: enemy growth first (A6, F3), Hale and Act 3. Logged runs of the priced reference: dev[100..160)
(`out/logs-ref1`, `out/run-ref1`), 26 of them copied to `out/logs-ref1-a` for the fight probes.

### Probe: Hale's turns (measured, 26 Sluice Gate Nine boards of `logs-ref1-a`, the priced reference, paired by board)

| Arm | Deaths of 26 | HP lost mean (median) | B-A HP [95%] | B-A deaths, points |
|---|---|---|---|---|
| as built (Gavel 16, Hold Him Under 8 x 2) | 3 (11.5%) | 16.0 (18) | | |
| Gavel 20, Hold Him Under 10 x 2 | 4 (15.4%) | 19.1 (22) | +3.12 [+1.35, +4.88] | +3.85 [-3.69, +11.38] |
| Speech gives 2 Grit (not 1) | 2 (7.7%) | 15.6 (18) | -0.38 [-1.47, +0.70] | -3.85 |
| **Gavel 24, Hold Him Under 12 x 2** | 5 (19.2%) | 21.2 (25) | +5.27 [+2.06, +8.48] | +7.69 [-2.75, +18.14] |
| Gavel 32, Hold Him Under 16 x 2 | 8 (30.8%) | 24.8 (28) | +8.85 [+4.62, +13.07] | +19.23 [+3.78, +34.68] |

- The deck comes in at 46.8 HP. Hale's own hits are the lever; his Grit is not (Speech at 2 moved nothing). Tuned down
  from the strong arm (double: 31% deaths, over the band's 19%) to half again: 19.2% deaths, his fight 21 HP (median 25;
  the boss band's median 28 to 35).
- Proposed with Act 3's hits as one whole-run arm (`run-hard1`, dev[0..100), paired with the priced reference's rows):
  Hale's Gavel 24 and Hold Him Under 12 x 2; every attack of Act 3's regulars and elites a quarter harder (rounded:
  the Lamplighter 11 and 6, the Usher 11, the Chorister 11, the Dead Man 15, the Faceless Guest 9, the Pale Crawler 15,
  Graves 18, Honoria Vail 8 x 3, the County Recorder 21; the house's two bosses unchanged). Targets: Hale's deaths at
  the boss band (19%), Act 3's elites toward the elite band (14 to 21 HP), `enemies.grow-by-act` (Act 3's ordinary
  fights cost a winning deck at least Act 2's), the run inside `hard.band`.

### The hardening arm (measured, `run-hard1`: Hale's Gavel 24 and Hold Him Under 12 x 2, Act 3's regulars' and elites'
### hits a quarter more; dev, 69 seeds paired with the priced reference; 11:02 to 11:35, load 15 to 70)

| | priced | hardened | B-A [95%] |
|---|---|---|---|
| Runs won | 58.0% | 36.2% [25.9, 48.0] | -21.74 points [-33.09, -10.39] |
| Reached Act 3 | 81.2% | 66.7% | -14.49 [-23.79, -5.20] |
| Hale won, given met | 91.8% | 75.4% | -16.39 [-26.82, -5.97] |
| HP at the house | 52.1 | 43.1 | -8.97 [-15.74, -2.21] |
| The house won, given met | 86.1% | 69.4% | -16.67 [-33.23, -0.10] |

- Hardened (69 runs): Act 1 92.8%, Act 2 71.9% (Hale kills 24.6%), Act 3 54.3% (the house 32.4%); Act 3's elites 9.0
  HP (median 5), the Mirrors 8.1, Every Death 10.6, the Choir 8.5; won runs' ordinary fights 3.8, 3.8 and 5.0 HP by act
  (`enemies.grow-by-act` holds: Act 3's no longer under Act 2's).
- **Lint 8 against Hale's Gavel 24:** its fast-fill reading for Sluice Gate Nine went to 44, over half above the Act 2
  boss band's top (39), and the idle reading to 44. Put the growth after the gate shuts instead: on the same 26 boards
  (`probe-run-hale3`), Gavel 16 with Hold Him Under 16 x 2: +2.27 HP [+0.13, +4.41], deaths 15.4%; **Gavel 19 with Hold
  Him Under 14 x 2: +4.35 HP [+1.76, +6.93], deaths 23.1% (+11.5 points [-1.0, +24.1])**, as strong as the Gavel 24 arm
  at Hale (+5.27, 19.2%), fast reading 39 (at the ceiling, not over), idle 39. Kept.
- **Lint 8 against Act 3:** a quarter more on every regular put The New Lamp's idle opening at 25 (top 24): the
  Lamplighter's Chalk Your Palm stays 5 (23 then). Light a Lamp's flare (6, inside an `if`) was not scaled in the arm
  and stays. The house reads 40 at turn 3 and averages 23.0 (in the band now; was 19.7 under it).
- Written (26053ac6d) with the tests that pin the numbers (Graves's knife 18, the Chorister's Hymnal 11, the flood's
  Hold Him Under 14 x 2, lint 8's two listed readings with the wave's answers). `pnpm wiki:check` passes (62 examples,
  the manual 11,916 words). The final game's reads (dev and confirm, the ladder, Regular, the heal at 80%) are queued
  from `snap-fin1` (26053ac6d).
- **The words tools at the base:** `census.ts --check`, `join.ts --check`, `apply.ts --check` and `bible.ts --check`
  fail at this branch's head before this step's last edits too: the table was settled at e527d3009 and the trunk's
  chassis words (protocol `narrate.ts`), the Act 3 step's core lines and this step's receipt moved 65 keys (rekey follows
  them), 6 rows wait for a person and 3 chassis log lines have no entry. `bible.ts` would add a second copy of one line
  in three scenes (Dunne's, Hale's, Ashworth's): the tool's, not the game's (the Act 3 step saw two of them).

### The pricing read whole (dev[0..100), paired, 100 seeds; measured)

Shipped 42.0% [32.8, 51.8] won; priced 60.0% [50.2, 69.1]: +18.00 points [+6.73, +29.27]. Reached Act 3 +11.0
[+1.4, +20.6]; HP at Hale +6.0 [+2.2, +9.8]; HP at the house +12.7 [+7.4, +18.0]; Hale won given met +13.3 [+4.5, +22.0];
the house +18.4 [+4.8, +32.0]. Head Start held at the end 41 of 100 (shipped; 14 of them won) and 4 of 100 (priced).

### The records on the final game (26053ac6d's content, 4db9f91c5's player)

- Trace re-recorded (f561b02c3): 101 items in 969.3 s on two workers (load 30 to 78, 11:46 to 12:02). Every item moved
  (the content hash); expert, mid and greedy by the player too; the newcomer's Regular 1063017 and the careless Regular
  1063038, the gate's two slowest items, now lose in Act 3 (484 and 915 actions). The text digest's sample re-recorded.
- `pnpm game --workers 3` (12:10, load 12 to 34): 37 of 38 steps green, the wiki's sentence test pinned Hymnal 9 (now
  11): fixed (test), green alone.
- The words tools (4ebdcd29a): census and sections current, rekey plans nothing (65 keys followed); `join --check` 9
  rows and `apply --check` 3 moved keys wait for a person (the trunk's chassis lines in protocol `narrate.ts`, the
  wiki's differ line from the Act 3 step); `bible.ts --check` fails on the tool's doubled lines.
- `pnpm game:frames` recording from 12:17 (load 28 to 99).
- The Act 3 elites alone (`probe-run-a3el1`, 121 boards of `logs-ref1-b`, the priced reference, as built against a
  quarter more on Act 3's hits): 3.9 HP (median 0) to 5.7, +1.78 [+0.50, +3.05]; the Mirrors +0.58 [-1.87, +3.03], the
  Choir +2.48 [+0.83, +4.12], Every Death +2.50 [+0.08, +4.92]; no death either way. A built Act 3 deck (Grit 25 at the
  elites' end, median) fells an elite before its hits tell: the elites stay under the elite band (the newcomer's band).

## The final game (26053ac6d, snap-fin1), the reference (measured; 11:44 to 14:00, load 12 to 223 from other worktrees)

- **Dev[0..60)**: 43.3% won [31.6, 55.9]; against the priced reference on the shipped content -13.3 points [-24.2,
  -2.4]; against the step's start (the shipped table and content) +5.0 [-9.3, +19.3].
- **Confirm[0..50)**: 45.8% [32.6, 59.7]; Act 1 95.8%, Act 2 84.8% (Hale 11.4%), Act 3 56.4% (the house 26.7%).
- **Both (110)**: 43.6% [34.7, 53.0]. Act 1 93.6%, Act 2 80.6%, Act 3 57.8%. Hale kills 15 of 98 (15.3%; the boss band
  19%), 21.9 HP, 6.9 turns; the house 14 of 62 (22.6%; 24%), 20.5 HP, 7.4 turns; the Reading Room 11 of 72 (every death
  came in at 8 to 31 HP: Act 3's attrition before the house, as the Last Rally is before Hale). Act 3's ordinary fights
  kill 5.1% (19 of 376), of which 2 entered above 60% health.
- F3's fight bands (110 runs): `fights.healthy-run-death` 3 of 1,340 ordinary fights entered above 60% (0.22%; line
  1%); `fights.p90-cost` 11, 16, 25 HP by act (line 8.4); `fights.clean-share` 30%, 37%, 36% (15 to 40%);
  `pace.median-turns` 3, 4, 4 (3, then 4 to 5); `enemies.grow-by-act` (won runs' ordinary fights) 4.2, 3.8, 4.9 HP and
  3.33, 4.03, 3.98 turns: Act 2's cost dips 0.4 under Act 1's and Act 3's turns 0.05 under Act 2's (both inside the
  noise of these runs; Act 2's dip is Down Number Nine's easing, Act 2's step).
- `bold.goes-off` (lines from targets.ts' advisory `bold.growth-ratio` and `bold.big-turn`): every win goes off by its
  best turn (48 of 48; the shipped table's 42 of 42, the wave's start 5 of 5 on 10 seeds); by growth 23 of 48 (shipped
  25 of 42). The ratchet holds.
- Head Start held at the end in 3 of 110 runs; days off an act: Study 2.9, 1.9, 1.2; the Fence 1.1, 1.4, 1.2; Rest
  0.02, 0.25, 0.33.

### An exhibit against an elite's pay (measured, fight probes on the final game's confirm boards, `logs-conf-a`)

- **At Hale's fight** (32 boards, HP in 49.6): as played 4 deaths (12.5%), 19.0 HP. Without the three exhibits his
  steps read (Walt Pacek's reports, the special police's pay, Ostrow's plates: a start on three of his steps): 7
  deaths, +9.4 points [-0.9, +19.6], +0.97 HP [-2.31, +4.24]. Without the act's last elite's take (its relic and its
  cards): 7 deaths, +9.4 points [-0.9, +19.6], +4.38 HP [-0.45, +9.20].
- **At the Ball** (28 boards): every exhibit taken away: +0.61 turns [+0.32, +0.90], no death, passed by fighting 24 of
  28 (18 as played).
- **Mr. Ashworth's letter** (Graves's Hesitate): held by none of the 40 confirm runs that reach Act 3 (the butler
  burned it in 33), so its probe changed nothing and was stopped.
- **Read**: the three exhibits Hale's fight reads are worth there about what the act's last elite's take is worth in
  deaths, a quarter of it in HP; the take keeps paying in every later fight, the exhibits only where they are read. An
  exhibit is worth less to a run than an elite's pay (inferred from the two probes); the ruling's "one of a kind, never
  less" stands as a ruling.

## The trace gate on the final game (measured, 14:45 to 16:00)

- **The 600 s test on two workers** (`YARD_TRACE_WORKERS=2`): timed out twice, at 600.4 s (load 45 to 65) and at 600.4 s
  again (load 9 to 12, a spike to 51 at minute 6). The check (`bin/trace.ts --workers 2`) with the static precheck:
  identical, 1,172.5 s at load 10 to 56 (1,535 s of CPU).
- **Each item on one thread** (`rtracetime.ts`, 4 threads, every line compared with the record: all 101 identical):
  1,376 s summed at load 9 to 11 with every speed-up but the hook's; 1,435 s at load 8 to 18 with it. The slowest: the
  newcomer's Regular 1063017 231 s (it loses in Act 3 now, 484 actions), the expert's Hard 1063052 189 s, mid's Regular
  1063017 141 s, the careless Regular 1063038 135 s, the expert's Regular 1063017 105 s. Scheduled from those times: two
  workers 707 s in the items' order (688 longest first), three 511 (459).
- **The speed-ups side by side** (the content and player before this step, so the items are the same; both copies at
  once, load 10): the expert's Hard 1063052 100.7 s to 79.2 s, mid's Regular 1063024 68.3 s to 44.7 s; identical lines.
- **Why it still does not fit two workers:** the final game's whole runs are longer than the Act 3 step's (the priced
  expert and mid win more Regular runs: mid's Regular 1063003 and 1063017 now won, 717 and 731 actions, were lost at
  562 and 162), and the gate's work is the turn search (95% of each item; its leaf plays the turn's end and the enemy
  turn for every payload). About 1,376 s of one thread is 690 s on two workers at best.
- Profile of the slowest item on the final code (236 s): `triggers.ts` 18.5% self (the static and hook walks, now
  pruned), cloning 9.7%, the end-of-turn spend 9.2%, `eval.ts` 8.2%.
- **The trace test on three workers**: timed out at 600.3 s (15:52 to 16:02, load 20 rising to 105, with the behaviour
  digest's two workers beside it).
- **The behaviour digest on two workers** (its timeout 2,400 s): timed out at 2,400.3 s (15:52 to 16:32, load 17 to 105,
  beside the trace test and `pnpm game`); run again alone from 16:33.
- **`pnpm game --workers 3`** on the final code (16:02 to 16:12, load 52 to 105): ok in 583.9 s, every step green (the
  art tool's catalog test timed out under load and passed run again alone).
- The words tools after the last code edits: the census current, rekey plans nothing.

## The skill ladder and Regular (measured, dev[0..20), every rung on the same seeds)

| Rung, Hard | Won | Reached Act 2 | Reached Act 3 | Act 1 deaths (most) |
|---|---|---|---|---|
| the reference | 6 of 20 (30%) | 90% | 70% | Sorkin's vault 1, the Ledger Cage 1 |
| mid | 2 (10%) | 40% | 20% | the Ledger Cage 7, Big Sal 3 |
| greedy | 1 (5%) | 35% | 10% | Big Sal 7, the Ledger Cage 4 |
| the newcomer | 0 | 20% | 0% | Big Sal 7, the Ledger Cage 4 |
| careless | 0 | 15% | 0% | Big Sal 9, Sorkin's vault 2 |

Paired: the reference over mid +20.0 points won [+2.0, +38.0], +50.0 reaching Act 3 [+23.4, +76.6]; the lower gaps 5 to
15 points, inside their intervals on 20 seeds. On Regular: the reference 11 of 20 (55% [34, 74]), the newcomer 2 of 20
(10% [3, 30]); Regular over Hard on the same seeds, the reference +25.0 [+5.5, +44.5], the newcomer +10.0 [-3.5, +23.5]
(reaching Act 2 +40.0 [+13.8, +66.2]); `skill.gap` +45.0 [+18.5, +71.5]. The Regular reference's decks reach Act 3 with
4.8 relics against Hard's 5.5 on the same seeds (two elites an act, not three), and still win more.

## The heal between acts at 80% (measured, dev[0..20), paired with the final game at 90%)

Acts 2 and 3 start at 63.1 and 62.5 HP (66.3 and 65.0 at 90%); runs won +5.0 points [-12.3, +22.3], reached Act 3 -5.0
[-22.3, +12.3]. No measured effect; 90% stays (the owner's "heal fully or near-fully", BRIEF 5.14).
- **The behaviour digest alone** (16:33 to 17:13, load 22 to 72 from other worktrees): timed out at 2,400.9 s again.
  `pnpm game:soak` not run whole (its trace steps are these two tests).

## Where the whole run stands (the result)

- The reference prices an energy, a spend and a heal (a player defect: five boss relics read as nothing); on Hard it won
  60% on the shipped content. Enemy growth met it: Hale's later turns, Act 3's hits a quarter more. The final game:
  43.6% [34.7, 53.0] on 110 runs (confirm 45.8%), inside `hard.band` and over `hard.beatable`; Hale kills 15.3%, the
  house 22.6%; every win goes off by its best turn.
- The receipt names the exhibit a fight gave; an exhibit is worth less to a run than an elite's pay.
- The ladder holds in order (the reference over mid clearly; the lower gaps inside their intervals on 20 seeds); the
  newcomer loses every Hard run and clears Act 1 in a fifth. Regular, derived by the game's eight Hard marks: the
  reference 55%, the newcomer 10%.
- The trace re-recorded; the frames recorded; the text digest's sample; the wiki green; the bible's 11.29; the words
  census current. Open: the trace gate's 600 s test on two workers (about 690 s of work a worker at best), the three
  words checks on the trunk's lines, the refit.
