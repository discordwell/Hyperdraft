# act1-diagnosis-sim notes (diagnosing Act 1 by measurement)

Owner of this file: the act1-diagnosis-sim run. Appended as work goes; continue from here.
The report is `act1-diagnosis-sim.md` next to this file.

## 2026-12-03 start

- Base tree: HEAD 16582ba1 (engine, mechanics, content and sim unchanged since 356b97e5; the two commits since touch the client and a .gitignore).
- Read: worker.md, README, sim.notes, balance-bots.notes, tier2-pilot-1.md, forks.md (forks 1, 3, 6, 7, 8 and limits), drunk-verify.md (findings 1-18), BRIEF section 5, bible part 1 sections 1, 2.7, 2.10-2.14, 3, 4; part 3 section 4; act1 elites.ts, boss.ts, spine.ts, cases.ts (Big Sal, Twelve Dollars, Ashworth, Anchor).
- Machine: load average 250-290 at start (another project's vitest, eslint and Playwright). Runs are 3-7x slower than the 1 s/run the notes quote. `--workers 4` throughout.
- No code or content changed. Measuring tool: a scratch driver (`drive.ts` + `work.ts`, in the session scratchpad `a1/`) that calls sim's `playMeasuredRun` with an `onStep` hook and writes one JSON row per run: every encounter (case, tier, day, HP in and out, turns, damage by enemy and intent, the turn each step filled, a per-turn HP/step/enemy-HP log for elites and bosses), every board choice (follow, Rest, Study, Fence with HP and gold), every card offer with the pick or skip, Fence buys and removals, Study upgrades, relic gains, per-card drawn/played/spent, and optionally the fork meter's counters (sim's `ForkMeter`). Bots come from sim's `makeBot` with `parseFlags`, so an arm is a `sim:runs` flag string; `--salt N` sets the fallible roll's salt.

## The players, parsed from their logs (playtests/pilot-1/*/log.jsonl)

Parsed straight from the logs (the `at` HP before each action, "Case closed on turn N", "You heal N, to M"); the numbers agree with tier2-pilot-1.md's table where it gives them. Pilot played commit 41e8f213; since then the bill replaced the spend penalty (so sonnet-2's H1 lock can no longer happen), leads got one last day, reward rolls are rolled as they come up.

14 counted runs (codex-1 discounted), measured:
- won 12/14 (86%); deaths: haiku-4 Big Sal day 6 turn 13; sonnet-2 Twelve Dollars day 9 turn 15 (H1, gone under the bill).
- normal cases: 93 played, 0.9 HP lost a case (median 0, 70% no damage), 2.7 turns (median 3).
- Big Sal: 14 played, 24.6 HP (median 20.5, death counted as 70), 6.9 turns (median 7).
- Twelve Dollars: 8 played, 20.8 HP (median 16.5), 7.6 turns (median 7).
- boss (all Sorkin's Vault): 12 played, 8.0 HP (median 5.5), 9.2 turns (median 9.5).
- 9.1 encounters a run; off duty 2.3 a run (Study 14, Fence 11, Rest 7 over 14 runs); HP as the boss starts 67.0; HP after the boss fight 59.0; 9.6 cards taken a run, 0.43 skips; deck 19.3 at the end.
- By tier (3-4 runs each, so one run moves a tier): Opus elites 19/15 HP, boss 1.8 HP, 5.2/6.0/7.5 turns; Haiku 30.5/14/11.3; Sonnet 28.5/45/15.7.

## Batch A: the dial on dev[0..300) (T2, fallible 3/10/20/30, greedy), driver rows in scratch out/A

T2 (measured, 300 runs): won 293 (97.7%); normal cases 0.5 HP a case (82% no damage), median 2 turns; Big Sal 7.9 HP (median 5), median 7 turns, played in 210 of 300 runs; Twelve Dollars 12.1 (median 10), median 6; boss 6.8 (median 4), median 8, 6 deaths in 299. HP as the boss starts 68.7; after the boss fight 63.2 (winners); act damage 27 HP. Board: follow 5.96, Study 3.90, Rest 0.09, Fence 0.00 a run (the fitted scorer's Study 10.5 beats the Fence until gold > 188 and beats most leads). 7.95 cards taken, 0 skipped, 7.8 upgrades.
- T2's 6 boss deaths are 20-25 turn stalls with the Ragman left at 1-3 HP for 10+ turns while Stalling and Hooked Pole kill (turn logs). Inferred: the one-turn leaf will not kill the last enemy when two symbol steps remain after "Defeat the Ragman" and Heat has begun, because an empty board starts Stalling. A bot horizon artifact, and also a content wart (a Defeat step mid-case past Heat makes the kill cost HP).
- Damage sources (T2): Big Sal fights 4.5 Shakedown + 3.2 Goons; Twelve Dollars 10.6 of 12.1 is the Peacoat's Two Swings; the boss 5.3-5.6 of 6.5-8 is Hooked Pole, Debtors 0.4-0.6 (they leave when Read the debts fills, about turn 3).
- Habits: T2 plays almost none it holds (played/drawn: Back Alley Rules, Bad Temper, Master Plan, Double Dealing, The Fix Is In, Con Artist, Night Shift, Old Partner, Case Board, Mind Palace 0%; Filing System 8%, Long Way Round 6%, Train of Thought 5%, Rainy Day Fund 4%, Eureka 11%, Mean Drunk 24%). So every Habit measure under T2 measures the bot. Players played Filing System 8 times in the 2 runs that took it (the other Habits they took were boss rares, after the act).
- Card picks: players' most taken (14 runs) Spit on Your Hands, Lateral Thinking, Inside Man, Jimmy, Deduce, Throw Him Out (6 each). T2 takes Deduce 0/110, Jimmy 8%, Night Owl 3%, Bluff 12%: the run scorer and the newcomers disagree on cards.

## Batch A, rest of the dial (dev[0..300), measured)

| arm | won | normal HP/turns | Big Sal HP (med)/turns | Twelve HP/turns | boss HP/turns | HP at boss | act damage | Study/Rest/Fence a run |
|---|---|---|---|---|---|---|---|---|
| T2 | 97.7% | 0.5/2 | 7.9 (5)/7 | 12.1/6 | 6.8/8 | 68.7 | 27 | 3.9/0.1/0 |
| f3 | 97.7% | 0.6/2 | 10.4 (8)/7 | 13.9/6 | 6.7/8 | 67.9 | 31 | 3.9/0.1/0 |
| greedy | 95.0% | 1.0/3 | 23.7 (20)/6 | 25.5/8 | 10.0/10 | 59.6 | 54 | 3.7/0.2/0 |
| f10 | 89.3% | 1.1/3 | 24.8 (21)/9 | 29.9/8 | 12.7/10 | 57.6 | 60 | 3.7/0.2/0 |
| f20 | 69.7% | 1.8/3 | 40.2 (39)/10 | 40.3/8 | 20.0/11 | 51.2 | 74 | 3.6/0.1/0 |
| f30 | 63.0% | 2.0/3 | 44.6 (44)/10 | 45.2/9.5 | 23.0/12 | 47.1 | 80 | 3.5/0.1/0 |

## Calibrating the newcomer (measured)

- The run policy matters as much as fight skill. Same fights (fallible 10), Study weight cut from 10.5 to 4-6 (so the bot never studies; it rests 2x instead): wins 89% -> 55-58% on dev[0..40), Big Sal 25 -> 48 HP. Eight upgrades are worth about 25 HP at Big Sal.
- Players went off duty 2.3 times a run: Study 1.0 (mostly day 3, or days 9-11), Fence 0.8, Rest 0.5 (always at 27-44 HP). The fitted scorer Studies 3.9 times. "Newcomer run policy" (NRP) = `--run study=7.5 --run rest=20`: Study about 1.5-2, Fence 0.8-1.0, Rest 0.3-0.6.
- NRP on dev[0..200): fallible 0 94% won, 3 92%, 6 75%, 10 57.5%.
- Matched seeds: the players' own seeds 101-104, each candidate x 15 fallible salts (60 runs), so the cold opens, offers and boss case match. Players vs candidates (HP lost a case: normal / Big Sal / Twelve / boss; won):
  - players 0.9 / 24.6±4.8 / 20.8±6.8 / 8.0±2.3; 86% (12/14; 13/14 if sonnet-2's H1 lock, now impossible, is set aside)
  - NRP fallible 3: 0.7 / 21.1 / 18.9 / 6.4; 95%
  - NRP fallible 4: 0.8 / 23.8 / 24.1 / 6.4; 92%  <- closest (sum of squared z over the five numbers 1.4; fallible 3 3.0, fallible 6 5.4)
  - NRP fallible 5: 1.0 / 27.9 / 25.7 / 8.3; 92%
  - NRP fallible 6: 1.2 / 30.2 / 29.6 / 8.6; 85%
  - fallible 10, fitted policy: 1.1 / 17.9 / 32.3 / 13.9; 87%
  - T2: 0.2 / 5.0 / 6.8 / 4.0; 4/4
- Where the match fails: the bots take 9-10 turns at Big Sal against the players' 7 (players kill Big Sal faster and take the same damage); players followed more leads (9.1 encounters a run against 7.7), so they reached the boss with more case heals (67 against 62).
- **The newcomer is N4 = `--bot t2 --fallible 4 --run study=7.5 --run rest=20`.** The three skills read below: N4, the mid dial f10 (fitted policy, as the forks used), T2.

## N4 on dev[0..200) (measured, batch B)

- won 171/200 (85.5%; players 86%). Normal 0.9 HP/case, median 3 turns. Big Sal 33.1 HP (median 28), median 12 turns (IQR 9-15), 22 deaths in 199 (11%); "Defeat Big Sal" alone takes 8.2 turns; damage 21.1 Shakedown, 10.1 Goons, 1.9 Stalling. Twelve Dollars 23.2 (median 19), median 7, 4/137 deaths; 20.4 of it Two Swings. Boss 8.3 (median 7), median 8 turns, 3/174 deaths; Hooked Pole 6.5-7.2, Foreclose 0.0. HP as the boss starts 62.6; after the boss fight 54.8; final after the boss heal 67.0 (T2 69.0).
- On dev seeds N4's Big Sal is harder than on the players' four seeds (33 vs 24 HP). Its win rate matches the players'.
- Normal cases are net heals at every skill: the +5 case heal exceeds the 0.5-2.0 HP a normal case costs, so HP after a normal case's heal is +1.4 (T2) to +2.7 (fallible 10, N-policies) above HP going in; 64% of T2's normal cases start at 70 HP.

## Archetypes, refit scorer (batch B, dev[0..200), measured)

won % / act damage (HP lost over all encounters):
| deck | T2 | N4 | f10 |
|---|---|---|---|
| boot | 100 / 20.5 | 89.5 / 54.0 | 96.0 / 49.7 |
| key | 100 / 21.0 | 83.0 / 58.0 | 92.0 / 59.5 |
| book | 99 / 22.3 | 83.5 / 64.9 | 89.0 / 65.2 |
| lens | 99 / 23.4 | 85.5 / 65.6 | 89.0 / 63.4 |
| lips | 99 / 30.0 | 77.0 / 70.3 | 85.0 / 67.7 |
- Lips (Grifter) is now the weakest at every skill (lens was weakest before the scorer refit). Boot is the strongest. N4 spread boot-lips 12.5 points.
- At elites and the boss, Defeat steps take the turns: symbol steps 0.9-1.6 turns each at every skill and deck; Defeat steps 2.3-9.4. Lips' boss Defeat step 5.7 turns at N4 against boot's 3.4; Big Sal's 9.3 against 8.6.
- What the forced decks take (N4): lips 29% attacks (Bluff 97 picks, Make the Connection, Brass Tacks, Bourbon, Get Under His Skin), boot 58% attacks, book 25%, key 27%, lens 41%. Habits 4-15% of picks.
- Act 1's symbol demand on T2's routes (symbols per run where a step accepts the symbol, split across accepted symbols): lips 14.1, key 12.0, boot 10.8, book 8.6, lens 8.4; lens and book never appear on a Defeat-or-symbols step. So lips is not short of steps: it is short of damage on Defeat steps.
- Forced decks win more than the natural deck under T2 (99-100% against 97.7%), so the natural deck's card scoring is the weaker drafter.

## Cards and relics, first reads (measured)

- Pick rate (picked/offered) and play rate (played/drawn) at T2, N4, f10 are in scratch `picks3.txt`. Habits under the fallible bots are played (N4: Bad Temper 50%, Eureka 60%, Rainy Day Fund 39%, Long Way Round 30%) where strict T2 plays 0-11%: the leaf rates them just below the best plan, so a dial that picks among near plans plays them. Bot, not card.
- Never picked at any skill: Black Coffee (0/136, 0/80, 0/130), Ahead of the Story (0/58, 0/34, 0/58). Almost never: Sacramental Wine (3%, 0%, 4%), Con Artist (2%, 0%, 2%), Double Dealing (6%, 0%, 5%), Mind Palace, Deduce (T2 0/110), Inside Job, Follow the Trail, Paper Trail, Leap of Logic.
- Relics cannot be forced with --prefer/--omit in Act 1: elite relics are given, not chosen (rule 96/100), boss relics come after the act ends, and T2 never visits the Fence. Elite relics are drawn at random, so runs given relic R against runs given another at the same elite are a randomized comparison (`relics.py` over every base arm, ~140-375 grants each). HP lost after the grant, minus the slot mean (negative = helps): Lead Pipe -6.9±1.6, Matchbook -6.3±1.5, Marked Deck -5.7±1.8, Sleeve Holdout -5.0±1.8, Telephone Slug -4.6±1.5, Rabbit's Foot -4.3±1.8, Brass Knuckles -3.5±1.3 ... Breath Mints +4.8±3.1, Rap Sheet +4.4±2.3, Hair of the Dog +3.9±3.3, Rubber Stamp +3.8±2.2, Umbrella +3.6±2.6, Little Black Book +3.6±2.0, Skeleton Key +3.5±2.6, Rosa's Tab +3.3±1.7 (and +5.6 points of deaths after it, n 375). A relic worth nothing sits near +2 to +3 here (the slot mean includes the useful ones).

## Probes round 1 (batch C, dev[0..150), paired with each skill's base; measured)

Each arm combines one elite change and one boss change (they touch different fights; read per fight). HP lost per fight base -> arm, median turns, deaths:
- C1 Big Sal 40 HP + Foreclose always hits once: N4 Big Sal 34.1 -> 21.9, 12 -> 8 turns, deaths 20 -> 1 of 149, run wins +10.7 ±5.6; f10 25.7 -> 17.8, 8 -> 6; T2 8.1 -> 6.4, 6 -> 5. Boss +1.3 to +2.4 HP.
- C2 Big Sal 40 + Shakedown 11 + Hooked Pole 14: N4 Big Sal 30.8, 9 turns, 8 deaths; boss 8.6 -> 14.8; f10 Big Sal 22.9/6, boss 12.8 -> 20.7 (4 deaths); T2 Big Sal 10.0, boss 9.8.
- C3 Peacoat 42 HP + Count It Twice hits 6 twice: N4 Twelve 21.4 -> 17.2, 6.5 -> 6 turns; f10 28.9 -> 22.3, 8 -> 6; T2 12.5 -> 9.8, 6 -> 5. Boss +1.0 (T2) to +4.1 (f10).
- C4 Peacoat 42 + Two Swings 8 + Debtors stay after Read the debts: Twelve N4 21.0, 6 turns; boss +0.1 to +2.9 (Debtors are 8 HP and die fast; staying adds little).
- C5 case heal 5 -> 2 + Jungle Buzzards do not flee: the Jungle is unchanged (N4 -0.1 HP, 2 turns: the bot kills the 12 HP Buzzard and closes before the bulls). Heal 2 cuts HP as the boss starts by 5.6-9.3 and makes N4 skip Twelve Dollars (96 -> 38 played: the policy avoids an elite below 91% HP), f10 wins -6.0 ±5.6.
- So: Big Sal's length is its HP and Goons; the boss's softness is not the Debtors leaving but that he attacks one turn in three after Read the debts.

## Skill gap (measured, paired dev[0..200))

T2 minus N4: won +12.5 ±5.0 points; HP as the boss starts +6.1 ±1.4; after the boss fight +8.5 ±1.6; after the boss heal (what enters Act 2) +2.0 ±0.4. T2 minus f10: +7.0 / +11.2 / +17.8 / +4.3. T2 minus greedy: +4.0 / +9.5 / +13.3 / +3.2. The 75% boss heal cuts any after-boss gap to a quarter.
Later deaths in the act by HP after the first elite's heal (fallible and N-policy runs pooled, confounded by skill): 60-69 HP 3.0%, 50-59 3.5%, 40-49 6.5%, 20-39 9%, under 20 19-24%.

## Economy (batch D, dev[0..150), paired; measured)

Off duty a run in the bases: T2 Study 3.9, Rest 0.1, Fence 0; f10 3.7/0.2/0; N4 1.8/0.6/0.9.
Forcing, wins (points) / act damage / HP as the boss starts:
- No Study (the policy picks Rest/Fence/leads): T2 -2.0±3.5 / +37 / -0.2; N4 -4.0±3.1 / +16 / -1.1; f10 -48.7±8.0 / +39 / +4.1.
- Fence on every off-duty day (no Study): T2 -3.3 / +24 / -11; N4 -4.0 / +2 / -10; f10 -43 / +18 / -13. T2 buys 2.1 cards and no relics in 4 visits.
- Rest on every off-duty day: T2 -4.0 / +27 / -13; N4 -18.0±9.1 / +9 / -13; f10 -63 / +21 / -21.
- Never off duty (9-10 leads): T2 -4.0 / +34 / -9; N4 -4.0 / +15 / -9; f10 -48 / +29 / -14.
- Study on every off-duty day: T2 +0.7 / -4 / +0.2; **N4 +15.3 ±5.8 (84% -> 99.3%) / -28 / +4.4**, Big Sal deaths 20 -> 0 (and Big Sal played 86 of 150, its lead left to go cold); f10 +3.3 / -5 / +0.8.
- So Study is the act's always-pick, and the newcomer's whole survival gap to T2 is the Study habit: N4 with four Studies wins as often as T2.

## Reeling (batch E: boot deck, dev[0..200), reelPerPoint 2500 / 5000 / 10000; measured)

Miss cost = enemy HP the same play takes on a copy that is not Reeling, minus what it took (as fork-meter.ts).
| arm | won | Reeling turns (% of turns) | lost per Reeling turn | per miss | attacks per Reeling turn vs other | Reeling turns with 0/1/2/3+ attacks |
|---|---|---|---|---|---|---|
| T2 25% | 100 | 34 (0.59%) | 3.41 | 5.80 | 1.24 vs 1.41 | 14/4/12/4 |
| T2 50% | 100 | 54 (0.93%) | 2.93 | 6.32 | 1.00 vs 1.42 | 29/4/15/6 |
| T2 100% | 100 | 97 (1.67%) | 2.69 | 5.44 | 1.09 vs 1.42 | 49/8/26/14 |
| N4 25% | 89.5 | 16 (0.22%) | 2.81 | 7.50 | 0.75 vs 1.44 | 10/0/6/0 |
| N4 50% | 89.5 | 31 (0.43%) | 4.00 | 6.53 | 1.06 vs 1.44 | 12/6/12/1 |
| N4 100% | 88.5 | 85 (1.19%) | 3.69 | 5.51 | 1.16 vs 1.45 | 27/24/24/9 |
| f10 25% | 96.0 | 57 (0.82%) | 3.61 | 6.65 | 0.86 vs 1.36 | 26/15/14/2 |
| f10 50% | 95.5 | 100 (1.43%) | 4.03 | 6.11 | 1.04 vs 1.36 | 34/34/26/6 |
| f10 100% | 96.0 | 162 (2.32%) | 4.36 | 6.73 | 1.09 vs 1.37 | 57/48/43/14 |
- No chance passes Fork 3's bar (6 a Reeling turn): the chance moves how often Reeling happens, not what a Reeling turn costs, and a miss is already about one Jab (5.4-7.5). Wins do not move even at 100% a point.
- The bots play fewer Attacks while Reeling and skip them on 29-63% of Reeling turns.
- No knob exists for more than one miss: turnState.reeling is a boolean cleared by the first miss (core encounter.ts:257-258).

## How the elites kill (measured, N4 and f10, dev)

- Big Sal: 81-97% of fights reach Heat (turn 7); deaths come at median turn 13-18, with Shakedown 34-49 HP of the dying fight's damage and the Goons 12-23. A long damage race on "Defeat Big Sal" that Heat's Grit (and Count the Money's) turns lethal. Same for every forced deck.
- Twelve Dollars: deaths at median turn 10-12, 61-64 HP of the dying fight from the Peacoat's Two Swings (7 twice plus Grit).

## Probes round 2 (batch G, dev[0..150), paired; measured)

- G1 Big Sal 40 HP + Call the Boys up to 1 + Shakedown 11: N4 Big Sal 34.1 -> 22.8 HP, 12 -> 8 turns, deaths 20 -> 1 of 149, wins +10.7 ±6.2; f10 17.7 HP/6 turns; T2 7.9/4.
- G2 Big Sal 44 HP + Count the Money 5 Block: N4 22.5/9, 0 deaths, +12.7 ±5.7; f10 19.3/7; T2 6.4/5.
- B1 Ragman 130 HP + Foreclose hits at least once + Count It Twice hits 6 twice: boss N4 8.6 -> 16.7 HP (9 turns, deaths 3 -> 3); T2 6.1 -> 11.6; f10 12.8 -> 23.2, deaths 1 -> 11, wins -6.7 ±4.0.
- B2 Hooked Pole 14 + Foreclose 6 at least once + Count It Twice 6 twice: boss N4 19.2 (8 turns, 3 deaths); T2 13.4 (T2's stall deaths 2 -> 0); f10 24.9, 6 deaths.
- Big Sal stays at 8-9 turns for N4 even at 40-44 HP: "Past the door" (3 lips or key) takes 2 turns before the Defeat step. Round 3 tries 36 HP + Shakedown 12 + Past the door 2, with B2 + Ragman 130 or 150.

## Study at 1 upgrade (batch S, dev[0..150), paired; measured)

`--content economy.studyUpgrades=1`. The run scorer does not adapt (T2 still Studies 3.85 a run, N4 1.86). T2 wins +0.7 ±2.3, act damage +9.4 ±2.4, HP as the boss starts -2.1; N4 -1.3 ±3.2, +4.5, -2.0; f10 -14.0 ±6.9, +12.2, -7.2 (Twelve Dollars deaths 5 -> 18). So 4 extra upgrades are worth about 9 HP of damage over the act to T2, and halving Study hurts the policy that leans on it hardest. Inferred from D2: Fence days instead of Study days would still cost T2 about 15 HP of act damage at 1 upgrade, so halving Study alone does not make the Fence a rival.

## Probes: midpoint, Water Tower, Heat (batch J, dev[0..150), paired; measured)

- J2 the Jungle starts with a Yard Bull beside the Buzzard + the Water Tower's last step asks 4 boot or key (not 3): Jungle still 0.0-0.9 HP and median 2 turns at every skill (one-turn closes T2 26% -> 9%, N4 31% -> 18%); Water Tower one-turn closes unchanged (T2 41% -> 40%, N4 26% -> 22%). Both last steps read "Defeat all, or N symbols", so two spends close them without fighting.
- H2 Heat 2 turns earlier everywhere (`--tuning heatTurnOffset=-2`): normal cases unchanged (they close before turn 3); N4 -4.7 ±5.7, f10 -6.0 ±5.3, T2 +0.7; Big Sal deaths N4 20 -> 26, f10 6 -> 11. Heat punishes long elite fights, not the normal cases.

## Probes round 3 (batch R3, dev[0..150), paired; measured)

G3 = Big Sal 36 HP + Shakedown 12 + "Past the door" asks 2 (not 3); boss B2 + Ragman 130 (R3a) or 150 (R3b).
- Big Sal under G3: N4 34.1 -> 28.7 HP, 12 -> 7 turns, deaths 20 -> 6 of 149 (4%); f10 25.7 -> 21.2, 8 -> 6; T2 8.1 -> 11.5, 6 -> 5.
- Boss R3a: N4 8.6 -> 23.2 HP, 8 -> 9 turns, deaths 3 -> 2 of 141; T2 6.1 -> 16.7; f10 12.8 -> 30.9, deaths 1 -> 18 of 138.
- Boss R3b: N4 27.0 HP, 10 turns, 4 deaths; T2 19.7, 9 turns; f10 34.6, 11 turns, 30 deaths (22%).
- Runs: R3a N4 +8.7 ±5.5, T2 +1.3, f10 -12.0 ±6.1; R3b N4 +7.3 ±5.9, f10 -20.0 ±7.2.
- The boss kills f10 but not N4: N4 enters the boss at about 62 HP and fights better; f10 enters at 58 and fights worse.

Next: package P1 = G3 + Peacoat 42 + Hooked Pole 14 + Foreclose 6 at least once + Count It Twice 6 twice + Ragman 150; P2 = P1 with Hooked Pole 18. Both on confirm[0..200) at three skills with bases there, N4 always-Study on confirm, and J3 (Water Tower and Jungle last steps Defeat-only) on dev[0..150).

## Correction: the relic screen must cluster by seed

The relic draw is keyed by seed and case, so the same seed gives the same elite relic in every arm; the ~140-375 "grants" per relic are only 10-28 distinct seeds. Clustered by seed (residual averaged per seed, interval over seeds): Matchbook -5.6 ±2.0, Telephone Slug -3.6 ±2.0, Marked Deck -4.6 ±2.6, Lead Pipe -5.3 ±3.3, Sleeve Holdout -6.7 ±4.6 help; nothing else clears 0. Rosa's Tab holders die 10.1% against 5.0% (375 against 4,991 run-arms, 27 seeds) and start Reeling twice as often (1.13% of turns against 0.60%); measured but on 27 seeds, so a lead, not a finding.
