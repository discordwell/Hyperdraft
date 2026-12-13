# Her Mark 5, the read: working notes

Appended as the read goes. The report is `her-mark-5-read.md`.

## Step 1: the branch on the trunk

- 2026-12-11: `git fetch`; `yard-her-acts` (0abdf865a) fast-forwarded to `origin/yard-trunk` 158c3b960 (118 commits:
  harness unit HT, the pay ruling ca1aafe38, this branch's wave d merged). No conflict, lockfile unchanged, no install.
  Pushed.
- `pnpm game --workers 4` at 158c3b960: ok, every step green, 144 s (load 14 to 24; the loop's budget is 90 s at
  ordinary load). `fights.harder-pays`, wave d's one red step, now passes (the pay ruling ca1aafe38).

## Step 2 and 3: the tools

- The reference for this game is the sim's expert (`--skill expert`: T2 with `policy/run-policy.json`). The harness's
  measuring player for four-dollars plays as that rung seed for seed (HT-check item 1). The run policy was fitted
  2026-12-07 on Act 1 only (`benchActs: 1`, labels from 40 runs of dev[5000..5040)), with `rest` and `restLow` held at
  the prior (63.28 and 0): it has never been fitted on Acts 2 and 3 as the story rebuilt them.
- Scratch tools in `yard-hm-scratch/tune/`: `measure.ts` (whole runs, every fight's case, HP in and out, turns, way,
  steps, optional, waves, Grit; deck, relics and HP at each act's first fight and boss; the kit; days off; the run
  stats beside), `shard.sh` (dev seeds in K processes), `summarize.py`, `pair.py` (paired differences, 95% interval).
- A whole Hard run of the expert takes 3 to 30 s on a quiet core (runs that end at Hale) and minutes in Act 3 (the
  house's grind). Load went to 36 to 52 at 19:05 (another worktree's browsers); three of six shards paused while over 12.

## Early reads (direction only; the baseline's 300 seeds replace them)

- First 18 Hard runs: Hale kills 11 of 13 arrivals, the deck arriving at 20.5 HP mean; every Hale death arrives at 4 to
  31 HP and dies in 2 to 4 turns; arrivals at 44 to 62 HP win. The expert rests 0.00 times an act in every act (study
  2.4 to 2.9, fence 1.1 to 1.5 an act).
- Seed 1000374 (won): the house (bell, chant, chalk) is passed by fighting on turn 44 at 0 HP lost: the rite's last
  step, Chalk a door, waits unfilled with a key in the deck while 84 Faceless Guests come out of the glass and die to
  Grit 343; Ashworth never comes through. Graves's Mirrors took the same deck 31 turns at 0 HP lost. Act 3's ordinary
  cases cost it 0 to 3 HP, passed by fighting.
- Fight probe tool `fightprobe.ts` (+ `fprobe.sh`, `fpair.py`): replays each run log to the board before a target
  case, then plays that fight under each arm's overrides (and an arm's own `--hp`), paired by board.
- First probe (measured, one board, seed 1000374, the expert): Ashworth's Mirrors 31 turns at 0 HP as played; with the
  Faceless Guest's "when any step fills, flee" taken out (`--content enemies.guest_from_below.triggers=[]`) the same
  board is cracked in 9. The expert held a lens/book back for 26 turns with Look in the mirror at 3 of 4: each fill sent
  the Guests off, the room cleared and rule 182 brought two fresh Guests (the leaf prices them at about 4 + 0.6 x 26
  each against a step's 14). The house on the same board: 44 turns as played, 45 without the flee: not that cause there.
  The rite's last step waits because filling it brings Ashworth; rule 182's 40 free returns pass the case.
- Seed 1000353 (Hale death): arrives at 31 HP with Head Start (no heal after a case all act; Act 2 cost 35 HP), its day
  10 spent at the Fence (two cards) rather than a Rest; Hale's turn 2 lands Shove 7 + Shove 7 + Dig 10 + Rising 5 = 29
  past its Block (31 to 3). Dead on turn 4.
- **The expert never rests, and why (measured).** `restscore.ts` scores every board day of the first 28 logged runs
  where Rest was legal with the shipped run policy: 246 days, Rest taken on none (study 163, fence 83). Rest scores 51.5
  to 53.1 at any HP (restBase 36.7 + rest 63.3 x heal/70; restLow 0); Study 108 to 271, the Fence up to 236. The gap is
  59 or more on every day. At 4 HP on Act 2's day 10, Hale two days off, it went to the Fence; at 7 HP it studied. The
  `restLow` the policy would need to rest on those days: 17 to 130 (at 4 to 28 HP). A player defect by the owner's
  words (5.2: "Rest on the day you need it is a strong tool"); its cost is to be measured (probe below).
- Load 55 to 130 from 19:05 (other worktrees' browsers and a TypeScript build): my three shards get about a fifth of a
  core each; 32 runs in 35 minutes. The baseline is cut to dev[0..150) (shards 0 to 2); shards 3 to 5 stay paused with
  the 9 runs they finished.
- Hale fight probe, first 8 boards (direction only): as played 4 of 8 die; +21 HP (a Rest) 2 of 8; the Deep Shift a
  turn later 3 of 8; Shove 4, Stand Between 6 and Hale at 170 HP each 4 of 8. Hale's turn 2 on Hard: Gavel 17 (often
  blocked), Shove 7 + 7, Dig 10 (the Deep Shift's wave comes on turn 2 on Hard, rule 134), Rising 5: 46 shown, against
  Act 2's boss band of 16 to 24 a turn.
- **Hale probe, 21 boards (measured, the expert, Hard, the boards of the first 29 logged runs, paired by board):** as
  played 11 of 21 die (HP going in 30.0). +21 HP: 4 of 21 (-33 points [-54, -13]). The Deep Shift's wave a turn later:
  8 (-14 [-30, +1]). Shove 7 to 4: 9 (-10 [-22, +3]). Stand Between 12 to 6: 11 (0). Hale 210 to 170 HP: 11 (0).
  So Hale's HP and the Divers' Block are not what kills (disproved); the HP the deck brings is (the turn-2 burst finishes
  a deck under about 30).
- **Down Number Nine probe, 28 boards (measured, as above):** 0 deaths, 18.5 HP lost a fight as played (HP going in
  57.9), 4.5 turns. Dig 10 to 7: -8.8 HP [-12.1, -5.5] (to 9.7, inside Act 2's ordinary median band of 7 to 10.5); the
  Hum without its Grit: -4.6 [-7.5, -1.8]; the Hum without its Shaken: -2.4 [-4.5, -0.4]; the Crawler a turn later: -2.8
  [-6.6, +0.9]. The cost is the three Deep Shifts' Dig, compounded by the Hum's Grit; the Shaken is a small part.
- **House and Mirrors probe, first 5 boards each (measured, direction):** the house as played 41 turns mean (3 of 5
  passed by rule 182's 40 returns), 4 HP lost; with no returns (`waves=[]` on the ten forms) cracked in 9 to 18 turns
  on four boards at 0 to 7 HP, and 88 on the fifth (a Grit-0 deck at 19 HP); with the Guest's flee taken out, 11 to 16
  on four. Where the expert does the rite it fells Ashworth fast (Grit 50 to 130): the house fought as written is no
  threat to the decks that reach it. As played it holds one rite step back (Light the candle at 1 of 2 for 73 turns at
  Grit 546; Say the words at 1 of 2 for 49): filling it brings Ashworth, whom the leaf prices at 0.6 x 286 + 4 against a
  step's 14. That is a stall it could end, a player defect; it also hides Ashworth from the boss reading. Mirrors: 34
  turns mean as played; without the flee 7 (-27 [-54, -0.2]).
- **Baseline at 92 runs (dev[0..150) shards, measured, direction until done):** won 41 (44.6% [34.8, 54.7]); deaths: Hale
  24, Coyle's Furnace 12, other Act 2 cases 8, Act 1's boss 3, Act 3 4 (2 of them Mirrors stalled at the cap). Act 2
  survival 51%; Act 3 91%. Coyle's Furnace is taken in 84 of 89 Act 2s, on day 9 in 68 (Hard's first elite, must be
  followed by day 9 with the late case): entering under 25 HP it kills 11 of 18, at 25 or more 1 of 66. The expert walks
  into it at 1 to 25 HP: the same never-rest defect. Head Start held as Act 2 starts: 7 of 23 won, Hale entered at 27.4;
  not held: 34 of 66, Hale at 39.8 (not paired: the arm `--omit float` will say).
- **Why the policy prices health at nothing (measured from the table, inferred cause):** `policy/run-policy.json` fitted
  `heal` to 0 and fitted the card terms about 10 to 20 times the prior's (dmg 8.3 against 0.875, block 16.0 against
  0.79, draw 41 against 2.6), while `rest` (63.3) and `restLow` (0) stayed held at the prior's scale (`fit.ts --hold`
  default). A Rest's 21 HP scores 19 in a table whose two upgrades score 70 to 230. And Head Start's cost reads as
  nothing twice over: `policy.ts:253` books a relic's `healAfterCase` change only by its `delta`, and Head Start `set`s
  it to 0, so the feature is 0 (and its weight is 0 anyway). Act 1's labels (`benchActs: 1`, heal 5) never met a run
  short of health.
- Whole-run arms read to Act 3's start (`STOP_ACT=3`: Act 3 is the slow third and 92% survived), paired by seed with the
  baseline on the seeds it finished (dev 0 to 36, 50 to 74, 100 to 122).
- **restLow 60, 36 seeds (measured):** reached Act 3 +19.4 points [+4.2, +34.7] (38.9% to 58.3%); HP at Hale +4.7
  [+1.3, +8.1]; Hale won given reached +15 [-2, +33]; Furnace deaths -6 [-15, +2]; rests in Act 2 0.31 a run.
- **Head Start omitted, 36 seeds (measured):** reached Act 3 +2.8 [-6.7, +12.3]; HP at Hale +4.4 [+0.6, +8.1]. Costs HP,
  no measured cost in survival so far.
- **House and Mirrors probe, 25 boards (measured):** the house (12 boards, 51.7 HP going in): as played 38.3 turns mean,
  7 passed by rule 182, 4.2 HP lost, no deaths. With no returns: 4 of 12 cut at 100 turns, the rest cracked (median 22):
  with no way to pass by fighting the expert waits in front of Ashworth's beat for good. That settles whose stall it is:
  the player's (a stall it could end); rule 182's free returns only end it for him. Guest's flee out: 29.4 turns, 5
  passed. Mirrors (13 boards): 23.1 turns mean as played (3 passed); flee out: 7.2 (-15.9 [-28.5, -3.4]), all cracked,
  2.5 HP lost: in the elite band's turns, far under its HP.
- **restLow 120, 50 seeds (measured):** reached Act 3 +18.0 [+7.2, +28.8]; HP at Hale +4.8 [+2.1, +7.4]; Hale won given
  reached +10.3 [+0.6, +19.9]; HP into the Furnace +4.6 [+1.9, +7.3]; its deaths -6.5 [-13.7, +0.7].
- **The fix (21:07):** `policy/run-policy.json` `restLow` 0 to 120, `about.edited` says why; behaviour test in
  `run-policy.test.ts` ("rests on a day off when hurt, and not when whole": at 10, 20 and 30% of health it rests, at
  80 and 100% it does not), red at 0 and green at 120. `PRIOR_WEIGHTS` left alone: `prior.json` equals it by test and
  the other games' search rung plays `--policy prior`, so moving it would move delve's and beast's players. First tried
  in `PRIOR_WEIGHTS` too; taken back for that reason.
- The two jobs started during the red-test window (mid, graves-reg) were killed and rerun on the fixed table.
- The trace re-recorded on the fixed reference (`bin/trace.ts --write --workers 2`), base kept in scratch
  `trace-base.txt`.
- House and Mirrors probe stopped at 27 boards: the house (13): returns out, 5 of 13 cut at 100; Mirrors (14): flee out
  25.1 to 7.4 turns (-17.8 [-30.0, -5.6]).
- **restLow 120, all 85 seeds (measured, final):** reached Act 3 +15.3 [+7.6, +23.0] (51.8% to 67.1%); HP at Hale +4.7
  [+2.6, +6.7]; Hale won given reached +7.8 [+1.2, +14.4]; HP into the Furnace +4.4 [+2.3, +6.5]; Furnace deaths -9.1
  [-15.6, -2.6]; 0.31 Rests in Act 2. The arm alone: Act 2 survival 70% [59, 78]; Hale kills 21 of 78 (27%), 10 of 12
  arrivals under 20 HP, 0 of 25 at 50 or more. (Its rows that reach Act 3 book a fight's end after the case's heal, so
  its HP-lost columns read about 3 low; only health going in, survival and deaths are compared.)
- **The Ball with no exhibits (21 boards, measured):** 4.6 to 4.9 turns (+0.3 [-0.1, +0.8]), no death, passed by
  fighting 16 and 18 of 21. (The probe's board is taken before the heal between acts, so its HP-lost column is negative
  for a cold open and is not read.)
- **Stall probe, first 7 boards (measured, direction):** `--eval stepFilled=40` ends the stall: the house 27.3 to 11.3
  turns (-16.0 [-28.9, -3.2], 3 boards), the Mirrors 35.0 to 7.0 (4 boards), no HP cost; `stepFilled=80` the same;
  `stepProgress=30` does not (+6 and +10 turns). The leaf's price of a filled step (14) against the enemies a fill
  brings is the cause. Not shipped here: it moves every fight's play, so it needs a whole-run A/B (and the trace again).
- **sim:cause (measured):** fixed reference, Hard, dev 0 to 5, `--every 4`: 0 of 59 turns beaten by more than 1 HP,
  runs won 0.333 both ways, trusted (2,316 s on two workers).
- **Trace re-recorded** (21:48): 101 items, 6 moved (expert regular 1063003 stalled to won; mid regular 1063003 and
  1063038; greedy regular 1063010 and 1063038; bench expert-build 1063003), 2,453 s on two workers. `pnpm game` then
  failed only the text digest's sample (greedy regular 1063010's play moved); re-recorded with `--sample`. Committed
  cd993a0f0 with the fix and its test.
- **The ladder (measured, fixed table, Hard, dev 0-36 and 50-74, to Act 3):** reached Act 2 / Act 3: reference 95% /
  65%; mid 56% / 21%; greedy 42% / 6%; newcomer 21% / 3%. Act 1 elites lost: 0 of 84, 10 of 76, 19 of 73, 19 of 86.
- **Graves's Regular stall (seed 1000052, fixed reference):** the run stalls at Ashworth's Mirrors on Act 3 day 6, cut
  at 101 turns, Grit 798, 34 returns. Probe on that board: Guest's flee out, cracked in 7; `stepFilled` 40, in 8.
- **`stepFilled` 40 on Acts 1 and 2 (measured, 62 seeds, against the fixed reference, to Act 3):** reached Act 3 +0.0
  [-11.0, +11.0]; HP at Hale -1.1 [-4.6, +2.5]; Furnace deaths -1.8 [-7.8, +4.2]. No harm measured where it was read.
  Not shipped: it moves every fight, so the trace, the whole run with Act 3 and a behaviour test go with it (step 2).
- `pnpm game --workers 4` at the fixed head (cd993a0f0 plus notes): ok, 164 s.
- Every process this read started has ended; none of the others' (yard-hu-a, yard-hu-b traces) was touched.
- The report: `her-mark-5-read.md`; the changes table: `her-mark-5-changes.tsv` (one row, the player fix).
