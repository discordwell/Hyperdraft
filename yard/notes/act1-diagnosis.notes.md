# act1-diagnosis notes (merging and refuting the two Act 1 diagnoses)

Owner of this file: the act1-diagnosis run. Appended as work goes; continue from here.
The report is `act1-diagnosis.md` next to this file. Inputs: `act1-diagnosis-sim.md` (+ notes), `act1-diagnosis-content.md` (+ notes).

## 2026-12-03 16:10 start

- Read: worker.md, both diagnoses and both notes files, README, sim.notes, cli.ts flags, act1 boss/spine/cases/elites/enemies, economy.ts, lints.test.ts (lint 8).
- Tree: HEAD 748b8632. No commit touches yard/packages/{core,mechanics,content-noir,sim} since the sim diagnosis's base 16582ba1, and none of those packages has uncommitted changes, so the sim diagnosis's confirm-pool base rows (scratch `a1/out/P/base_{t2,n4,f10}.jsonl`, confirm[0..200)) are reusable as my bases. Load average 7 at start.
- Tool: the sim diagnosis's scratch driver (`a1/drive.ts` + `a1/work.ts`, one JSON row per run with per-encounter HP, turns, damage by intent, step fill turns), reused unchanged. My arms and outputs go under scratch `m1/`.
- Skills: N4 = `--bot t2 --fallible 4 --run study=7.5 --run rest=20` (the sim diagnosis's calibrated newcomer), f10 = `--bot t2 --fallible 10` (the mid dial, the content diagnosis's "weaker policy"), T2 = `--bot t2`.

## Merge (inferred from the two files)

Same change proposed twice:
- Boss: sim 1 (B2 + Ragman 150: Hooked Pole 14/18 always, Foreclose 6 at least once, Count It Twice 6x2 + Grit) and content 1 (after Read the debts: Count It Twice 7x2, Foreclose -> Hooked Pole; Ragman 140). Same aim (he attacks every turn after the read), different mechanism: sim's raises pre-read numbers too; content's changes only post-read.
- Heal: sim 3 (heal 5 -> 3 after normal cases cost) and content 2 (5 -> 2, sized so a normal case nets zero). Both say: only after normal cases cost HP.
- Free normal cases: sim 3/4 (Defeat-only last steps; rebuild Jungle and Water Tower) and content 3 (next wave on a step's fill). Same diagnosis (empty board + "Defeat all, or N symbols"), different fix.
- Dead cards: sim 8 (Off the Books, Second Opinion, Crowd Control dead) and content 10 (merge Off the Books/Second Opinion; move Crowd Control/Stakeout off the template).
Conflicts:
- Throw Him Out: content 5 nerfs it ([boot, lips]); sim 8 says no always-pick needs a nerf (forced out: T2 +1.8 +-2.7, N4 +5.7 +-7.7).
- Matchbook: content 9 halves it; sim's clustered relic screen has it among the five relics that clearly help (-5.6 +-2.0) but "none measurably too strong".
- Elites: sim 1 shortens both elites (Big Sal 36/Shakedown 12/door 2, Peacoat 42); content leaves elite numbers, proposes reordering their Defeat step (7b) and notes f10's elites are over band.
- Reeling: sim 6 wants a knob and "every Attack misses"; content 8 says leave the numbers and add a pouring enemy.
Only one diagnosis:
- sim: Study (2), bot fixes (5), Reeling knob (6), Grifter damage (7).
- content: lead dedupe (4), payoff floors (6), Defeat-step spends (7), pouring enemy (8), merges (10).

## Lint 8 under the proposed numbers (measured, 16:12)

Scratch `m1/lint8.ts` repeats `content-noir/test/lints.test.ts`'s lint 8 (incoming shown at the start of turns 1-3, player spending nothing, 120 seeds, bible part 1 s3.3 bands: normal 4-8, elite 9-14, boss 10-16) on content with sim overrides. It reproduces PASS on today's content (Big Sal max 14, Twelve 14, boss cases 3/16/14, Water Tower 0/8/8, Jungle 0/7/7).
- Sim boss B2 (Hooked Pole 14, Foreclose 6 at least once, Count It Twice 6x2) + 150: FAIL, turns 3/20/24, max 24. With Hooked Pole 18: 3/24/24. Foreclose at least once alone: 3/16/24, FAIL. So proposal sim-1's boss breaks the bible's incoming band on turns 2-3, before Read the debts can fill.
- Sim G3 Big Sal (36 HP, Shakedown 12, door 2): FAIL, turn 1 max 17 (Shakedown 12 + Goon Punch 5). Shakedown 9 is the most lint 8 allows with a Goon beside him.
- Content boss (Count It Twice 7x2 and Foreclose -> Hooked Pole, both only after Read the debts; 140 HP): PASS, unchanged 3/16/14 (no post-read change can show while the player spends nothing).
- Lint 8 cannot see an on-fill arrival (the player spends nothing in the lint), so content-3's waves pass it by construction; the content diagnosis already flagged that the lint must read the worst arrival turn.

## Throughput (16:15)

Load average 80-90 from another project's node processes; my 4 workers run T2 at about 3.6 s a run wall (14 s a run a thread). Batch 1 reordered so the content boss runs first: bcon140, elint (Big Sal 36 + door 2, Shakedown 8, Peacoat 42), e7b (each elite's Defeat step last), bsim (sim's boss alone). Dropped: esim (G3 + Peacoat 42 alone), because the confirm P1/P2 rows already hold those elite fights exactly (the run is identical until the boss, which comes last), and bcon125 until bcon140's turns say it is needed.

## Content 4 (lead board) checked against the code (inferred from core/src/run/leads.ts)

- Half of it is already the rule: `drawLead` (rule 149) filters the pool through `caseIsPlayable`, so a lead whose case has closed is never drawn, and `dropClosedLeads` (rule 122) removes an open lead when its case closes through another lead. Both are in the first commit (54a7677b, 2026-12-02), before pilot 1. No run in the 600 confirm base rows plays a case twice (measured).
- What remains is the other half: two texts of one case on the board at the same time (the first still open when the second is drawn). The 62% per case figure (C(8,2)/C(10,2)) counts closed cases too, so it overstates the problem. Scratch `m1/boarddup.ts` counts board days with two leads to one case (to run between batches).

## Judgments that need no probe (inferred unless marked)

- Sim 5 (bot fixes: leaf values a Habit in play; refit the card scorer to lookahead labels). A sim change, not a game change; no risk to the game. Needed before any ruling on a Habit or a scry card, since T2 plays 0-11% of the Habits it draws. Verdict: do it, as a measurement fix, before the card rulings.
- Sim 6 (Reeling size knob, "every Attack misses"). Bill turns are 1-3% of turns and no Reeling arm moved a win rate (sim, measured), so Reeling's size cannot move Act 1's numbers either way. The owner's words were "a % chance ... of attacks missing that goes up as you get more drunk", which the current chance-per-point already is; "every Attack misses" is a larger change than the owner asked. Adding the knob is harmless (a tuning field). Verdict: the knob yes (measurement), the size change needs a decision, and it is low stakes for Act 1.
- Content 8 (an Act 1 enemy that pours a drink, rule 143). Addresses frequency, which is what Act 1 lacks, where sim 6 addresses size. An addDrunk of 1 at Drunk 0 bills nothing by itself (the free line is 2), so it only bites a player who also drinks; that is the owner's "sometimes" lesson. Measurement after it is built: bill turns in that case under N4 and T2, and play rate of Black Coffee / Hair of the Dog in runs that met it. Verdict: needs a decision (design), low risk.
- Content 6 (payoff floors) as written fails lint 13 or turns an upgrade into a downgrade (inferred from the card data and `content-noir/test/upgrades.test.ts`, which asks only that the upgraded face behave differently): Twist the Knife's base at 3 Shaken equals its upgraded face exactly (fails lint 13); Talk Him Down's base at 2 Shaken equals its upgraded face exactly (fails); Stakeout 5 + 1/window against the upgrade's 4 + 2/window makes the upgrade worse at a window of 0 (Act 1's usual window); Low Blow's floor of 1 Exposed is missing from the upgraded face; Combination 4 x (1 + played) beats the upgrade's 5 x played until 4 cards are played. Only Iron Jaw's floor is clean. So the principle may stand, but every number needs its upgraded face rewritten with it.

## Throughput again (16:19)

After the workers warmed up: about 1.3 runs a second on 4 workers (0.75 s a run wall) at load 75-95. The first minutes were slow because each worker loads the modules and builds its overridden game first.

## Interim: content boss at N4 (confirm, first 160 seeds, measured)

bcon140_n4: won -1.9 +-2.1 points (89.4%); boss 9.4 -> 23.7 HP, 8 -> 9 turns, deaths 0 -> 3 of 146 (2%); act damage +13.1. N4 enters the boss at 63 of 70, so a boss that costs 24 HP (the band's bottom) almost never kills it.
Inferred: the bible's boss cell (35-45% HP lost and a 13% hazard) only fits together if the newcomer reaches the boss well below full HP: at 63 HP the 87th percentile of boss damage would have to reach 63, far above a 24-31 median. The bible's hazards are "measured from entry HP of 100% and 60%". So the boss change alone cannot put the newcomer's risk at the boss; HP has to persist (heal and normal-case proposals) for it to work. The content diagnosis's 80% came from f10, which enters at 57 and loses 29.

## Batch 1a: the content boss (Count It Twice 7x2, Foreclose -> Hooked Pole after the read, 140 HP) on confirm[0..200), paired with each skill's base (measured, 16:22)

| skill | won | boss HP lost | boss turns (median) | boss deaths | act damage | HP after the boss fight (dead = 0) |
|---|---|---|---|---|---|---|
| N4 | 91.0 -> 89.5% (-1.5 +-1.7) | 9.0 -> 23.6 | 8 -> 9 | 0 -> 3 of 182 | +13.3 | 49.0 -> 35.7 |
| f10 | 91.5 -> 79.5% (-12.0 +-4.7) | 13.2 -> 28.2 | 10 -> 11 | 3 -> 27 of 186 | +13.9 | 40.7 -> 26.8 |
| T2 | 99.5 -> 99.5% | 5.6 -> 15.1 | 7.5 -> 8 | 1 -> 1 of 200 | +9.5 | 63.3 -> 53.8 |

- It does what it claims for f10 (the content diagnosis's newcomer), and confirms their f10 confirm number (80%). For N4, the calibrated newcomer, it puts the boss at the bottom of its HP band (23.6 against 24-31) and in its turn band (9), but adds 1.6 points of deaths, not 13: N4 reaches the boss at 63 HP.
- Skill now pays at the boss: N4 23.6 HP / 1.6% deaths against f10 28.2 / 14.5% and T2 15.1 / 0.5%. The expert pays 15 HP, survives.
- Lint-safe (lint 8 unchanged). Turns: N4 9 and T2 8 are in the 8-10 band; f10 11 is one over. So the HP-125 fallback is not needed for the newcomer's band.
- Against the sim's boss (confirm P1 package, boss part): sim's costs more at every skill (N4 30.0, T2 18.4, f10 37.9 with 20% deaths), runs 9-11 turns, and breaks lint 8. Content's is the one to keep.

## Batch 1b on confirm[0..100), paired (measured, 16:28)

elint = Big Sal 36 HP + "Past the door" 2 symbols (Shakedown stays 8, so lint 8 passes) + the Peacoat 42 HP. e7b = each elite's Defeat step last. bsim = the sim diagnosis's boss alone (Hooked Pole 14, Foreclose 6 at least once, Count It Twice 6x2 + Grit, 150 HP).

| arm | skill | won | Big Sal HP / median turns / deaths | Twelve HP / turns / deaths | boss HP / turns / deaths | act damage |
|---|---|---|---|---|---|---|
| elint | N4 | 92 -> 97 (+5.0 +-5.8) | 29.3 -> 19.8 / 10 -> 7 / 6 -> 0 of 100 | 23.6 -> 18.1 / 7 -> 6 / 2 -> 2 | 9.2 -> 9.1 | -10.7 |
| elint | f10 | 95 -> 99 (+4.0 +-4.8) | 25.0 -> 12.4 / 8 -> 5 / 0 -> 0 | 29.0 -> 18.9 / 8 -> 6 / 4 -> 0 | 12.5 -> 13.3 | -12.9 |
| elint | T2 | 99 -> 99 | 9.2 -> 5.9 / 6 -> 5 | 10.2 -> 9.4 / 6 -> 5 | 6.1 -> 6.0 | -3.3 |
| e7b | N4 | 92 -> 94 (+2.0 +-7.4) | 29.3 -> 28.3 / 10 -> 11 / 6 -> 4 | 23.6 -> 23.5 / 7 -> 6 | 9.2 -> 8.7 | -0.8 |
| e7b | f10 | 95 -> 91 (-4.0 +-7.3) | 25.0 -> 22.1 / 8 -> 7 / 0 -> 3 | 29.0 -> 28.7 / 8 -> 7 | 12.5 | -1.7 |
| e7b | T2 | 99 -> 99 | 9.2 -> 8.4 / 6 -> 6 | 10.2 -> 10.3 / 6 -> 5 | 5.9 | -0.5 |
| bsim | N4 | 92 -> 88 (-4.0 +-3.9) | - | - | 9.2 -> 30.2 / 8 -> 10 / 0 -> 4 of 92 | +19.3 |
| bsim | f10 | 95 -> 74 (-21.0 +-8.0) | - | - | 12.5 -> 37.1 / 10 -> 11 / 1 -> 22 of 96 | +23.6 |
| bsim | T2 | 99 -> 99 | - | - | 6.1 -> 19.6 / 7 -> 9 | +13.5 |

- elint brings both elites into their HP band for N4 (19.8 and 18.1 against 14-21) and Twelve into its turn band (6); Big Sal is one turn over (7). It takes Big Sal's deaths to 0 (band 3%) and cuts the expert's cost too (T2 Big Sal 9.2 -> 5.9, 5 turns): it makes the elites easier for everyone, so it must be paired with something that puts the risk back (the boss, HP carrying). The sim's G3 kept T2 at 11.5 through Shakedown 12, which lint 8 forbids.
- e7b changes almost nothing measurable. Share of an elite's turns with a Defeat step current (where spends are lost), base -> e7b: N4 Big Sal 69% -> 65%, Twelve 46% -> 32%; f10 57 -> 43%, 44 -> 32%; T2 54 -> 41%, 39 -> 24%. So it keeps the spend choice alive on 4-15% more of an elite's turns, does not shorten Big Sal (N4 11 turns), and costs the story order ("The ledger" read with Sal alive, "Who paid him" asked before the Peacoat is beaten).
- bsim alone is harsher than the content boss at every skill (N4 30.2 against 23.6; f10 23% deaths against 14.5%; T2 19.6 against 15.1) and fails lint 8. Its N4 deaths are 4%, still nowhere near 13%: the same entry-HP limit as the content boss.

## Batch 2 on dev[0..100), paired with the dev bases (measured, 16:37)

Arms: j1 = 1 Yard Bull when "Dot's bedroll" fills; ja = a Yard Bull and a Goon on that fill; jb = a Yard Bull on the fill and a second a turn later (the Scene's Quiet swapped to "another bull, up to 2"); each with the Scene's turn-3 bulls removed. wav = the Water Tower's bull on step 1's fill, Somebody's Been in Her Room's second Ragpicker on the floorboard's fill, the Anchor's two friends on "Through his friends" fill (content 3's four cases, the Jungle apart).

| arm | skill | won | the Jungle HP / median turns / deaths | others |
|---|---|---|---|---|
| j1 | N4 / f10 / T2 | +1 / 0 / 0 | 0.9 / 4 / 0; 1.4 / 5 / 0; 0.6 / 4 / 0 | - |
| ja | N4 / f10 / T2 | -11 / -24 / -30 | 19.5 / 5 / 9 of 88; 25.5 / 6 / 21 of 95; 26.7 / 4 / 30 of 100 | - |
| jb | N4 / f10 / T2 | -7 / -18 / -30 | 19.0 / 5 / 6 of 88; 25.1 / 6 / 15 of 95; 26.7 / 4 / 30 of 100 | - |
| wav | N4 / f10 / T2 | -2 / -5 / 0 | - | Anchor 0.2 -> 9.1 (N4), 0.4 -> 9.3 (f10, 4 of 31 die), 0.0 -> 6.0 (T2); Room and Tower under 1 HP for N4 and T2 |

**The wave's cost is a bot artifact, not the enemies.** Damage by source per fight: the Jungle under ja, N4 19.1 of 19.5 HP is Stalling, f10 25.0 of 25.5; the Anchor under wav, Stalling 8.6 of 9.1 (N4), 5.4 of 6.0 (T2). Every T2 Jungle death under ja is a full-HP player killed by Stalling on turn 16 with "Dot's bedroll" never filled. The one-turn leaf will not fill a step whose fill brings enemies, so the board stays empty until Stalling kills it. When the bots do fill, the arrivals cost under 1 HP: a Yard Bull's first act is Lantern Up, a Goon's is often a 2-damage Grab, and the last step ("Defeat all, or N symbols") is spent shut the next turn.
- So content 3's measured "2 bulls on the fill kill 27%" (their probe 3, with 69% zero-progress turns) is this artifact too (inferred: the same mechanism, the same zero-progress signature).
- So no on-fill wave can be sized with these bots, and the arrivals themselves did not make a normal case cost HP for any bot that triggered them. Content 3 does not deliver its stated aim as measured. Verdict leaning: do not, as a way to make normal cases cost; a bot fix (the leaf sees Stalling coming) is needed to measure it at all.
- j1 (a single bull) costs under 1.5 HP at every skill: too small.

Next (batch 4): sim 3's other route, ask for kills where a normal case's step reads "Defeat all, or N symbols" (J3all: the Water Tower, Somebody's Been in Her Room, Night Court, Fulton Street, Ninth Street), dev[0..100) at three skills; heal 2 and 3 alone on confirm[0..100).
Risk to check (inferred): every "or N symbols" removed is a talk-out route gone, and lips (Grifter) is already the deck that loses on Defeat steps (sim section 5). Proposal sim 3 and sim 7 pull against each other.

## Batch 4a: J3all on dev[0..100) (measured, 16:40)

"Defeat all, or N symbols" made Defeat-only in the five normal cases that have it (Water Tower, Somebody's Been in Her Room, Night Court, Fulton Street, Ninth Street). No Stalling in any of them (the Scene's arrivals are timed, so no avoidance artifact).
- Wins: N4 +1.0 +-3.4, f10 0, T2 0. Normal cases on average: N4 0.9 -> 1.7 HP, f10 1.1 -> 1.6, T2 0.5 -> 0.5.
- Only the Water Tower moves: N4 0.8 -> 7.4 HP (3 turns, mean 5.3), f10 0.2 -> 2.9, T2 0.1 -> 0.5. A real skill gradient there (the expert still pays nothing). The other four move 0 to 0.5 HP: their enemies are dead or near dead by the last step anyway.
- So sim 3's route works for the Water Tower only and leaves normal cases under the bible's 2-5.6 HP at every skill. Elsewhere it removes a talk-out route (Grifter's "boot or lips steps let it close fights by talking", bible part 1 s4) for no measured gain. Stack uses the Water Tower's alone.

## Batch 4b: the case heal alone, confirm[0..100), paired (measured, 16:44)

| arm | skill | won | HP as the boss starts | HP after the boss fight | Twelve Dollars played | off duty a run (Study / Rest / Fence) |
|---|---|---|---|---|---|---|
| heal 3 | N4 | +1.0 +-3.4 | 63.6 -> 58.8 | 49.8 -> 46.1 | 69 -> 41 | 1.77/0.57/0.92 -> 1.93/0.56/0.93 |
| heal 3 | f10 | -2.0 +-5.6 | 56.8 -> 54.0 | 42.7 -> 36.2 | 83 -> 65 | 3.78/0.22/0 -> 3.75/0.25/0 |
| heal 3 | T2 | 0 | 69.1 -> 65.9 | 63.0 -> 59.8 | 100 -> 95 | 3.94/0.06/0 -> 3.93/0.07/0 |
| heal 2 | N4 | -1.0 +-5.9 | 63.8 -> 55.6 | 49.8 -> 41.1 | 69 -> 33 | 1.92/0.57/0.94 |
| heal 2 | f10 | -2.0 +-5.6 | 56.9 -> 49.3 | 42.7 -> 34.0 | 83 -> 58 | 3.76/0.24/0 |
| heal 2 | T2 | -1.0 +-2.0 | 69.1 -> 63.1 | 63.0 -> 55.9 | 100 -> 93 | 3.92/0.08/0 |

- The heal alone lowers every skill's HP by about the same amount (heal 2: -6 to -8 at the boss), so it does not widen the skill gap, and it moves no win rate. Rest does not become a choice for any bot (0.06-0.57 a run, unchanged).
- It changes routing through a bot rule: the run scorer takes an elite lead only at 91.4% HP or more (`RUN_WEIGHTS.eliteHpAbove`), so with less healing N4 skips Twelve Dollars in half its runs (69 -> 33 of 100 played). That fewer elite fights hide part of the heal's cost (N4's act damage falls 5.7). Any stack with a lower heal carries this artifact; read its elite counts.

## The set applied together, confirm[0..200), paired (measured, 16:53)

sA = content boss (140) + elint (Big Sal 36 HP, door 2; Peacoat 42) + the Water Tower's last step Defeat-only + case heal 3. sB = the same with heal 2. sBstudy = sB with N4 told to Study every off-duty day (`--run study=50`).

| arm | skill | won | deaths: normal / Big Sal / Twelve / boss | winners' HP after the boss fight (p25) | into Act 2 | Twelve played | boss HP lost / median turns |
|---|---|---|---|---|---|---|---|
| base | N4 | 91.0% | 0 / 14 / 4 / 0 | 53.8 (48) | 66.8 | 132 | 9.0 / 8 |
| base | f10 | 91.5% | 0 / 6 / 8 / 3 | 44.5 (34) | 64.5 | 168 | 13.2 / 10 |
| base | T2 | 99.5% | 0 / 0 / 0 / 1 | 63.6 (61) | 69.1 | 200 | 5.6 / 7.5 |
| sA | N4 | 96.0% (+5.0 +-4.6) | 0 / 0 / 0 / 8 | 37.9 (29) | 62.4 | 107 | 23.5 / 9 |
| sA | f10 | 86.0% (-5.5 +-5.6) | 0 / 2 / 4 / 22 | 30.3 (18) | 60.4 | 176 | 30.0 / 11 |
| sA | T2 | 100% | 0 / 0 / 0 / 0 | 52.5 (48) | 66.0 | 197 | 15.0 / 9 |
| sB | N4 | 95.5% (+4.5 +-4.2) | 1 / 0 / 2 / 6 | 36.5 (27) | 61.8 | 76 | 22.7 / 9 |
| sB | f10 | 83.5% (-8.0 +-6.1) | 0 / 1 / 1 / 31 | 28.8 (16) | 59.8 | 150 | 30.7 / 11 |
| sB | T2 | 99.5% | 0 / 0 / 0 / 1 | 49.9 (43) | 65.1 | 194 | 14.8 / 9 |
| sBstudy | N4 | 100% (+9.0 +-4.0) | 0 | 45.7 (39) | 64.1 | 184 | 17.2 / 9 |

- **The set misses the newcomer target in the wrong direction.** N4 rises from 91% to 95.5-96%: the elite changes remove all 18 of its elite deaths, and the boss adds only 6-8 (3-4%), because N4 still reaches the boss at 58-60 HP. The expert stays at 99.5-100%, so the newcomer-expert gap shrinks from 8.5 to 4 points. The weak fighter (f10) falls to 83.5-86%, nearly all at the boss.
- The shape is right: the boss now holds every N4 death but one or two, elites are in their HP band (N4 Big Sal 20.3, Twelve 17.3) and in or one over their turn band (7 and 6), the boss in its HP and turn band for N4 (22.7-23.5 HP, 9 turns).
- The HP gap at the end of the act holds but does not grow: N4 minus T2 after the boss fight -16.1 (base -9.8, winners only); into Act 2, after the 75% boss heal, -3.3 (base -2.3).
- The Study habit is untouched by the set: N4 Studying every day wins 200 of 200 (+9.0 +-4.0, the same as the sim diagnosis's +9.0 on today's content).
- Heal 2 makes N4 skip Twelve Dollars in 62% of runs (76 of 200 played; base 132) through the run scorer's 91.4% HP rule. Next: the same arms with `--run eliteHpAbove=0.6` (base and sB, all skills) to read the set at a fixed elite habit; and sC = sB with the Ragman at 170 HP (the band's top) to see what a newcomer-lethal boss costs the others.

## Archetypes lips and boot at N4, confirm[0..100), today and under sB (measured, 16:55)

| deck | today: won / deaths (Big Sal, Twelve, boss) / boss HP, turns | under sB | sB minus today |
|---|---|---|---|
| lips | 82% / 14, 3, 1 / 9.7, 9 | 92% / 0, 3, 5 / 27.1, 10 | +10.0 +-9.0 |
| boot | 88% / 11, 1, 0 / 8.1, 8 | 99% / 0, 0, 1 / 20.1, 9 | +11.0 +-6.2 |

- The lips-boot gap is 6 points today and 7 under the set (n 100 each, so about +-9 per arm: not separable on this sample; the sim diagnosis's dev gap was 12.5 on 200). Under the set lips pays 7 more HP than boot at the boss and dies there 5 times to 1: the content boss's longer Defeat step is where Grifter is short of damage, as sim 7 says. So sim 7's mechanism holds and the boss change makes it matter more; its fix (a common Grifter Attack) is still a guess with no text.

## What Act 1 hands to Act 2, winners only (measured, confirm[0..200))

| arm | skill | HP after the boss fight: mean / p10 / p25 / median | into Act 2 (after the 75% heal): mean / p10 | deck | cards taken | upgrades | relics (boss relic included) |
|---|---|---|---|---|---|---|---|
| base | N4 | 53.8 / 41 / 48 / 55 | 66.8 / 64 | 17.6 | 8.6 | 4.2 | 3.6 |
| base | f10 | 44.5 / 22 / 34 / 47 | 64.5 / 59 | 17.0 | 8.0 | 7.6 | 2.5 |
| base | T2 | 63.6 / 55 / 61 / 65 | 69.1 / 67 | 17.0 | 8.0 | 7.8 | 2.7 |
| sB | N4 | 36.5 / 19 / 27 / 38 | 61.8 / 58 | 17.5 | 8.5 | 4.7 | 3.2 |
| sB | f10 | 28.8 / 6 / 16 / 30 | 59.8 / 54 | 17.0 | 8.0 | 7.7 | 2.4 |
| sB | T2 | 49.9 / 33 / 43 / 52 | 65.1 / 61 | 17.0 | 8.0 | 7.9 | 2.7 |

16:56: batch s2 running (base6/sB6 = base and sB with `--run eliteHpAbove=0.6`; sC = sB + Ragman 170; sE = sB without the Big Sal change; sD = sB with heal 0), 15 arms x 200 confirm seeds; then cards (tho, m1, flo, forced-in floors) on confirm[0..100); then the lead-board count. Load fell to 16, about 3 runs a second.

## The set at a fixed elite habit: base and sB with `--run eliteHpAbove=0.6` (measured, confirm[0..200), 17:07)

| arm | skill | won | deaths: normal / Big Sal / Twelve / boss | Twelve played | winners' HP after the boss fight (p25) | into Act 2 |
|---|---|---|---|---|---|---|
| base6 | N4 | 83.5% (vs default policy -7.5 +-3.9) | 0 / 14 / 18 / 1 | 185 | 53.8 (47) | 66.8 |
| base6 | f10 | 87.5% (-4.0 +-3.6) | 0 / 6 / 15 / 4 | 190 | 42.5 (31) | 64.0 |
| base6 | T2 | 99.5% | 0 / 0 / 0 / 1 | 200 | 63.6 (60) | 69.0 |
| sB6 | N4 | 89.0% (vs base6 +5.5 +-5.0) | 1 / 2 / 10 / 9 | 197 | 32.1 (23) | 60.7 |
| sB6 | f10 | 78.5% (-9.0 +-7.1) | 0 / 1 / 4 / 38 | 198 | 26.7 (15) | 59.3 |
| sB6 | T2 | 99.5% | 0 / 0 / 0 / 1 | 200 | 50.1 (43) | 65.2 |

- **Today's Twelve Dollars is hidden danger.** With the default 91.4% rule the newcomer takes Twelve Dollars in 66% of runs and dies there in 3%; when it takes it at 60% HP or more, it plays it in 92% of runs and dies there in 10% (18 of 185). N4's survival is then 83.5%, closer to the players' 86% (and the players took Twelve Dollars in 8 of 14 runs). Inferred: how much a newcomer survives depends on whether it walks into the late elite hurt, which the run scorer's caution rule decides for N4.
- Under the set at this habit, N4 is 89.0%, f10 78.5%, T2 99.5%; N4's deaths split Big Sal 2, Twelve 10, boss 9 (the boss 4.8% of fights). Twelve Dollars at 42 HP still kills 5% of the N4 fights (10 of 197), over its 3% band; Big Sal is at 1%.
- The set still raises the newcomer's survival (+5.5) under either habit; it never brings N4 near 80%.

## Set variants, confirm[0..200) (measured, 17:18)

sC = sB + Ragman 170 HP (the bible's top); sE = sB without the Big Sal change (keeps the Peacoat 42); sD = sB with case heal 0.

| arm | skill | won | deaths: normal / Big Sal / Twelve / boss | boss HP / median turns | Twelve played | winners' HP after the boss fight (p25) | into Act 2 |
|---|---|---|---|---|---|---|---|
| sC | N4 | 89.0% (vs sB -6.5 +-3.7) | 1 / 0 / 2 / 19 | 29.0 / 11 | 76 | 32.3 (23) | 60.7 |
| sC | f10 | 72.0% (-11.5 +-5.8) | 0 / 1 / 1 / 54 | 35.5 / 12 | 150 | 26.9 (17) | 59.4 |
| sC | T2 | 99.0% | 0 / 0 / 0 / 2 | 20.2 / 10 | 194 | 44.7 (38) | 63.8 |
| sE | N4 | 90.0% (vs sB -5.5 +-4.2) | 1 / 11 / 1 / 7 | 23.5 / 10 | 61 | 35.4 (25) | 61.5 |
| sE | f10 | 80.5% (-3.0 +-5.5) | 1 / 6 / 0 / 32 | 30.0 / 11 | 124 | 27.0 (14) | 59.4 |
| sE | T2 | 99.5% | 0 / 0 / 0 / 1 | 15.4 / 9 | 188 | 48.6 (41) | 64.8 |
| sD | N4 | 96.0% (+0.5 +-3.5) | 1 / 1 / 0 / 6 | 23.9 / 9 | **14** | 31.3 (21) | 60.0 |
| sD | f10 | 78.0% (-5.5 +-6.7) | 0 / 1 / 0 / 43 | 28.6 / 11 | 92 | 24.3 (15) | 58.2 |
| sD | T2 | 100% | 0 | 15.5 / 9 | 147 | 41.5 (34) | 62.5 |

- No variant puts the newcomer near 80% under the default elite habit. The closest are sC (89%, but the boss runs 11 turns and f10 drops to 72%) and sE (90%, but Big Sal keeps 11 turns and most of N4's elite deaths).
- Heal 0 makes the bots skip Twelve Dollars almost always (N4 14 of 200), so its survival is the run scorer's caution, not the act's difficulty. The heal cuts' effect on survival cannot be read from these bots until the elite rule is fixed (item 10).
- Through every variant the newcomer reaches the boss at 54-60 HP and the expert at 57-65. The heal cut is the only lever measured that makes HP carry inside the act, and it carries little: 3-9 HP at the boss.

## Cards and relic probes, confirm[0..100) (measured, 17:28)

- **Throw Him Out [boot, lips]** (content 5): no measured effect at any skill. Won 0 at all three; act damage N4 +1.1 +-1.1, f10 -0.6 +-1.0, T2 0.0. Still taken every time it is offered (N4 15/15, f10 14/14, T2 16/16, both arms) and played about as often. The nerf does not end the always-pick, because the run scorer takes it for its 12 damage, not its wild; and the sim diagnosis's forced-out arm says nobody needs it (T2 +1.8 +-2.7).
- **Matchbook 1 Block** (content 9): the elite relic draw gave Matchbook to 4 of 100 N4 seeds and 1 of 100 at f10 and T2, so this cannot be read here (N4 holders' act damage +4.8 +-8.7). The sim diagnosis's seed-clustered screen has it helping (-5.6 +-2.0 HP after the grant) but not measurably above the other helpful relics. The pilots' 11 of 15 is the uniform draw landing on it in 3 of 8 seed-and-case draws (content's own note).
- **Payoff floors** (content 6), base faces only, unforced: picks rise for Talk Him Down (N4 8/37 -> 23/37), Combination (5/20 -> 12/20), Low Blow (13/16 -> 17/17), Twist the Knife (7/9 -> 9/10); Stakeout stays 0 of 47 and Iron Jaw 2-3 of 19. Act damage unchanged (N4 -1.4 +-1.7, T2 -0.5 +-2.2). Forced into the deck, the floored cards are played more (Talk Him Down 40% -> 54% of draws at N4) but change nothing measurable (N4 -0.8 +-2.8 act damage, T2 0.0). So floors make three of the six less dead to the scorer and do not change an Act 1 outcome; with lint 13 (above) the numbers need rewriting with both faces.

## Lead board count (measured, 17:30)

Two leads to one open case on the board: greedy dev[0..200) 453 of 1,941 board days (23.3%), 151 of 200 runs (76%); N4 dev[0..60) 136 of 560 days (24.3%), 46 of 60 runs (77%).

## The do-it set alone: sF = content boss 140 + Peacoat 42 + the Water Tower Defeat-only, heal unchanged (measured, confirm[0..200), 17:34)

| arm | skill | won | deaths: normal / Big Sal / Twelve / boss | winners' HP after the boss fight (p25) | into Act 2 | Big Sal / Twelve / boss median turns |
|---|---|---|---|---|---|---|
| sF | N4 | 89.0% (-2.0 +-3.7) | 1 / 12 / 4 / 5 | 39.7 (30) | 63.4 | 11 / 6 / 9 |
| sF | f10 | 88.5% (-3.0 +-4.6) | 0 / 6 / 0 / 17 | 34.1 (22) | 61.9 | 8 / 6 / 11 |
| sF | T2 | 100% (+0.5) | 0 | 54.4 (51) | 66.9 | 6 / 5 / 8 |
| sF6 (N4 takes elites at 60% HP) | N4 | 87.5% (vs base6 +4.0 +-4.6) | 1 / 14 / 4 / 6 | 39.0 (28) | 63.2 | 11 / 6 / 10 |

- The do-it items alone keep the newcomer near today's survival (89%, 87.5% at the bolder elite habit), widen the newcomer-expert survival gap (11 points; base 8.5) and the HP gap after the boss fight (14.7; base 9.8), and start moving deaths to the boss (0 -> 5). Big Sal stays the newcomer's main risk (12-14 deaths) at 11 turns.
- The Peacoat at 42 is what removes Twelve Dollars' hidden danger: at the bolder habit its deaths fall 18 -> 4 of about 184.

## Final status (2026-12-03, 17:45)

`act1-diagnosis.md` holds the list (19 items and T), the set section, the detail and the Act 2 handoff. Batches played, all with `--workers 4`: 1a/1b (boss, elites; 1,500 confirm runs), 2 (Jungle and waves; 1,200 dev), 4 (J3all 300 dev; heals 600 confirm), sets s/s2/s3 (5,000 confirm), archetypes (400 confirm), cards (1,000 confirm), plus the lint 8 checks and the lead-board count. No code or content changed; the scratch tools are in the session scratchpad `m1/` (`ov.py` builds every override, `mk.py` the arms, `cmp.py` / `endact.py` / `cards.py` read the rows, `lint8.ts`, `boarddup.ts`) and reuse the sim diagnosis's `a1/drive.ts` + `a1/work.ts`.
Verdicts: do it 1, 2, 5, 10, 18, 19a/b. Do not 6, 7, 11b, 13, 14, 15 as written, the sim diagnosis's boss and Shakedown 12. Needs a decision T, 3, 4, 8, 9, 11a/c, 12, 15's principle, 16, 17, 19c/d.
