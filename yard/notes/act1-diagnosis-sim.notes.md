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

## The package on the confirm pool (batch P, confirm[0..200), paired with bases there; measured)

Bases on confirm: N4 182/200 (91%; 85.5% on dev, so pool-to-pool spread is about 5 points), T2 199/200, f10 183/200.
P1 = G3 Big Sal (36 HP, Shakedown 12, Past the door 2) + Peacoat 42 + B2 (Hooked Pole 14, Foreclose 6 at least once, Count It Twice 6 twice) + Ragman 150. P2 = P1 with Hooked Pole 18.
- N4, P1: won +4.0 ±4.1 (95%); Big Sal 30.0 -> 27.4 HP, 11 -> 7 turns, deaths 14 -> 3 of 199; Twelve 23.3 -> 18.3, 7 -> 6, deaths 4 -> 2; boss 9.0 -> 30.0 HP, 8 -> 10 turns, deaths 0 -> 5 of 195; act damage +16.
- N4, P2: won -1.0 ±4.6 (90%); elites as P1; boss 37.1 HP, 10 turns, deaths 15 of 195 (7.7%); act damage +23.
- T2, P1: 200/200; Big Sal 9.6 -> 11.0 (5 turns), Twelve 11.2 -> 10.1 (5), boss 5.6 -> 18.4 (9). P2: boss 23.8, 1 death.
- f10, P1: -14.0 ±6.2 (77.5%), boss 37.9 HP, 39 deaths of 194; P2: -22.5 ±6.6 (69%), boss 43.7, 56 deaths.
- N4 Studying every off-duty day (confirm): 182 -> 200 of 200 (+9.0 ±4.0), Big Sal deaths 14 -> 0, Twelve 4 -> 0: confirms the dev finding.

## J3, Study habit under 1-upgrade Study, half-price Fence (measured, dev[0..150), paired)

- J3 (Water Tower and Jungle last steps Defeat-only): Water Tower one-turn closes T2 39% (unchanged: kill the first Yard Bull and spend on turn 1, before the others arrive), N4 21%; Water Tower HP N4 0.7 -> 7.7, f10 0.3 -> 2.2, T2 0.2 -> 0.5. The Jungle unchanged (24-32% one-turn, 0 HP): "Not a bull" sends every Buzzard away, so "Defeat all" is met at once. Three single changes now fail to make the midpoint cost anything (no flee; a Yard Bull at the start; Defeat-only).
- N4 always-Study against N4, both at 1 upgrade a Study: +16.0 ±6.2 (124 -> 148 of 150). Halving Study does not shrink the habit gap. Part of the always-Study gain is routing: it plays Big Sal in 84 of 150 runs (base 149), leaving his lead to go cold; in the Big Sal fights it does play it loses 11 HP and never dies (base 35 HP, 21 deaths).
- Forced Fence with relics at half price (75/125/150): T2 buys 0.91 relics and 1.0 card a run in 4 visits; against the full-price Fence act damage -0.9 ±3.2 (no gain), against Study +23 ±3.5. N4 -12.0 ±7.8 against its base. Even at half price the Fence does not rival Study.

## Two off-duty days an act (batch O2, `--content economy.offDutyPerAct=2`, dev[0..150), paired; measured)

An emulation of a Study cap for policies that spend off-duty days on Study. T2 Studies 1.9 and follows 7.9 leads: won +1.3 ±1.8, act damage +9.5, HP at the boss -1.3. N4 Studies 0.77 (Fence 0.57, Rest 0.38): -1.3 ±2.6, +9.0. f10 Studies 1.85: -8.0 ±5.4, +13.1 (Twelve deaths 5 -> 15).
N4 Studying both days against N4 under the same cap: +17.3 ±6.1 (124 -> 150 of 150), Big Sal 34 -> 12 HP and deaths 20 -> 0. T2 minus N4 under the cap: +16.7 ±6.3. So two Studies (four upgrades) already make the newcomer safe: the habit is decisive at any cap, because the act's danger (Big Sal) is a starter-deck damage race that four upgrades win.

## Card arms (batch F; measured as they land)

- Method: `cardarms.py make` picks, per card, the base seeds where a forced arm can differ: --prefer on seeds where the base was offered the card before the boss and passed it at least once, --omit where the base took it before the boss. On every other seed the forced run is identical to the base (the same decisions until the first such offer), so the paired difference there is exactly 0. The boss's rare reward (day 12) is left out: it comes after the act. Bases: T2 dev[0..300), N4 dev[0..200).
- T2: 162 arms, 5,686 runs (all cards). N4: a targeted 68 arms, 2,194 runs (the always-picked forced out, the never-picked forced in, the drinking cards both ways, the players' favourites both ways), because the machine's load rose to 130 and the full set would take another 90 minutes.
- 15:50: load rose to 100-130 and the T2 card arms slowed to 9 s a job. Cut: the T2 arms past "mind_palace" alphabetically now cover only the targeted cards (always-picked forced out, never-picked forced in, drinks and the players' favourites both ways) and stop at 40 seeds an arm; the N4 targeted arms stop at 40 seeds. Every card from "absinthe" to "mean_drunk" has its full T2 arms.
- First T2 reads (act damage, forced minus base on the seeds where it can differ): the always-picked do not cost HP when forced out (Cold Feet -2.5 ±2.2, Bar Brawl -2.1 ±2.2, Haymaker -0.2 ±2.5, Every Angle +1.3 ±3.0, Double Cross +2.7 ±4.3, Crime Scene -1.8 ±4.4): the scorer takes them, the play does not need them. Forced in and helpful though rarely taken: Jimmy -4.2 ±2.2, Applejack -6.3 ±2.7, Fire Escape -4.7 ±2.6, Cheap Shot -2.7 ±2.0. Forced in and harmful: Eyes Open +6.1 ±4.4, Get Under His Skin +6.2 ±4.4 (and forced out -9.1 ±6.2), Dig Up Dirt +6.6 ±6.2.

## Study habit under the package (confirm[0..200), measured)

P2 + N4 Studying every off day against P2 + N4: +7.5 ±4.4 (180 -> 195 of 200); boss deaths 15 -> 5, Big Sal 27 -> 10 HP. T2 minus N4 under P2: +9.5 ±4.3 (base on confirm +8.5 ±4.1).

## Control for the card-arm method (measured)

`--prefer jimmy` under T2 on three dev seeds where the base was never offered Jimmy before the boss (1000143, 1000157, 1000164): every encounter's case, HP at the end and turns are identical to the base rows (which an older copy of the scratch worker wrote, so the tracking changes touched nothing in play). On two seeds where it was offered (1000003, 1000038) the forced run takes Jimmy and differs. So a forced arm can only differ on the seeds the method plays.

## Final status (2026-12-03, 16:07)

Every question in the task has an answer in `act1-diagnosis-sim.md`. Batches played: A (dial, 1,800 runs), RW/N/M (calibration, 1,560), B (N4 + archetypes, 3,200), C/G/R3/J (probes, 6,300), D/S/S2/FH/O2 (economy, 3,450), E (Reeling, 1,800), P/P2D5 (confirm, 2,650), F (cards, about 8,000). No code or content changed; only these two notes files are committed.

## Per-card table (measured)

Forced in / forced out cells: act damage, arm minus base, ±95% half-width (seeds) / HP as the boss starts / wins in points. "-" = no arm (always or never taken, or untargeted after the cut). Players: runs of 14 that took the card before the boss.

| card | group, rarity, type | picked when offered T2 / N4 / f10 | players (runs, of 14) | T2 forced in | T2 forced out | N4 forced in | N4 forced out |
|---|---|---|---|---|---|---|---|
| bar_brawl | bridge, uncommon, attack | 91% / 92% / 91% | 1 | -0.2±7.4 (4) / +4.0 / +0 | -2.1±2.2 (42) / +0.2 / +0 | - | +1.5±4.6 (24) / -0.7 / +0 |
| cross_check | bridge, uncommon, skill | 49% / 43% / 48% | 0 | +1.6±3.7 (21) / -0.3 / +0 | -1.2±3.6 (21) / +0.3 / +0 | - | - |
| dig_up_dirt | bridge, uncommon, skill | 49% / 50% / 55% | 0 | +6.6±6.2 (27) / -0.9 / -4 | -1.4±2.9 (27) / +1.1 / +0 | - | - |
| double_cross | bridge, uncommon, attack | 89% / 100% / 97% | 1 | +2.5±2.6 (4) / +0.0 / +0 | +2.7±4.3 (30) / -0.2 / +0 | - | +15.8±8.6 (35) / -4.1 / -11 |
| filing_system | bridge, uncommon, habit | 70% / 48% / 70% | 2 | +0.3±4.0 (12) / +0.2 / +0 | +0.8±5.2 (30) / -0.1 / +3 | - | - |
| rumor_mill | bridge, uncommon, skill | 100% / 100% / 100% | 0 | - | -7.2±6.6 (40) / +0.9 / +8 | - | +1.2±7.5 (26) / +1.5 / -12 |
| squeeze | bridge, uncommon, skill | 80% / 85% / 77% | 1 | - | - | - | - |
| stack_the_deck | bridge, uncommon, skill | 5% / 5% / 5% | 0 | +1.2±4.2 (37) / +0.3 / +3 | - | +9.0±9.6 (20) / -2.8 / +0 | - |
| telegraphed | bridge, uncommon, attack | 86% / 96% / 84% | 0 | - | - | - | - |
| theory | bridge, uncommon, attack | 7% / 0% / 6% | 1 | -4.8±5.8 (37) / +1.9 / +3 | - | -9.3±8.2 (26) / +2.4 / +4 | - |
| back_alley_rules | bruiser, rare, habit | 21% / 23% / 18% | 0 | -7.4±13.6 (7) / +1.4 / +14 | - | - | - |
| bad_temper | bruiser, rare, habit | 62% / 79% / 62% | 0 | +1.0±3.1 (4) / +0.0 / +0 | - | - | - |
| combination | bruiser, uncommon, attack | 10% / 14% / 13% | 0 | -3.0±3.8 (47) / +1.3 / +0 | +3.8±8.4 (6) / -2.2 / +0 | - | - |
| dutch_courage | bruiser, rare, skill | 80% / 80% / 82% | 0 | - | -0.9±2.7 (9) / +0.0 / +0 | - | -5.8±10.9 (5) / -1.0 / +0 |
| flurry | bruiser, common, attack | 67% / 68% / 62% | 2 | -1.7±4.1 (37) / +0.4 / +0 | +0.6±2.6 (67) / +0.0 / -1 | - | - |
| haymaker | bruiser, common, attack | 93% / 92% / 95% | 3 | -3.9±4.5 (8) / +0.5 / +0 | -0.2±2.5 (85) / +0.2 / -1 | - | +4.8±6.8 (40) / -3.1 / -8 |
| iron_jaw | bruiser, uncommon, skill | 8% / 15% / 9% | 0 | +0.6±2.7 (41) / -1.7 / +0 | -3.0±6.7 (4) / +0.0 / +0 | - | - |
| knuckle_up | bruiser, uncommon, skill | 19% / 15% / 17% | 0 | -2.3±3.6 (41) / +0.4 / +2 | +2.9±6.8 (10) / -0.4 / +0 | - | - |
| low_blow | bruiser, uncommon, attack | 79% / 72% / 75% | 1 | -1.0±5.8 (10) / +0.0 / +0 | -1.6±4.3 (36) / +0.4 / -3 | - | - |
| mean_drunk | bruiser, uncommon, habit | 11% / 9% / 8% | 0 | +3.5±4.0 (42) / -1.1 / +0 | +4.2±8.2 (6) / +0.0 / +0 | -4.6±6.1 (28) / +0.4 / +0 | - |
| spit_on_your_hands | bruiser, common, attack | 33% / 37% / 36% | 6 | -4.0±3.1 (40) / +0.8 / +2 | +0.1±5.0 (38) / -0.4 / +0 | -5.9±6.0 (40) / +1.7 / +0 | +2.2±7.9 (25) / +0.6 / -4 |
| sucker_punch | bruiser, common, attack | 72% / 61% / 72% | 4 | - | - | - | - |
| throw_him_out | bruiser, uncommon, attack | 92% / 97% / 90% | 6 | -10.8±14.8 (4) / +4.5 / +0 | +1.8±2.7 (40) / +0.9 / -2 | - | +5.7±7.7 (34) / -0.9 / -3 |
| absinthe | drink, uncommon, skill | 58% / 52% / 55% | 4 | -5.1±6.6 (18) / +1.1 / +6 | +0.9±4.9 (25) / -1.4 / +0 | -0.2±11.7 (14) / -5.3 / -7 | +5.2±16.7 (15) / -2.0 / -7 |
| applejack | drink, common, skill | 31% / 33% / 31% | 3 | -6.3±2.7 (75) / +0.5 / +1 | +4.2±3.7 (32) / -0.4 / +0 | -1.2±5.4 (40) / +1.8 / +10 | +5.3±5.9 (27) / -1.1 / +0 |
| bathtub_gin | drink, uncommon, skill | 76% / 83% / 70% | 2 | -3.7±4.7 (9) / -0.4 / +0 | +0.9±2.9 (28) / +0.4 / +0 | +1.0±34.8 (5) / +0.0 / -20 | -3.2±9.9 (24) / -0.0 / +4 |
| bourbon | drink, common, skill | 31% / 32% / 30% | 3 | -0.1±2.4 (68) / +0.1 / +1 | -5.0±6.2 (30) / +0.5 / +3 | +2.0±6.6 (40) / -1.1 / +2 | -4.8±9.6 (24) / -0.6 / -12 |
| coffee_royale | drink, common, skill | 20% / 17% / 19% | 0 | -1.8±2.8 (82) / +0.8 / +0 | +3.8±4.0 (24) / +0.0 / +0 | +8.2±7.7 (40) / -2.1 / +2 | +1.2±10.6 (14) / +1.9 / -7 |
| needle_beer | drink, common, attack | 60% / 62% / 61% | 5 | -3.9±2.8 (40) / +0.1 / +0 | +3.3±3.3 (40) / -0.3 / -2 | -6.6±6.2 (30) / +2.9 / +0 | +8.3±7.5 (40) / -2.3 / -10 |
| rotgut | drink, common, skill | 76% / 80% / 75% | 1 | -0.6±3.1 (30) / +0.2 / +0 | -0.5±4.6 (40) / +0.7 / +0 | +7.9±8.0 (16) / -1.0 / -12 | -0.5±6.1 (40) / +0.4 / +15 |
| sacramental_wine | drink, uncommon, skill | 3% / 0% / 4% | 1 | +0.6±6.1 (40) / +0.8 / -2 | - | -6.7±7.6 (40) / +2.5 / -2 | - |
| ace_in_the_hole | fixer, uncommon, skill | 27% / 30% / 31% | 0 | +0.4±5.6 (27) / +0.1 / -4 | +2.4±4.0 (11) / +0.1 / +0 | - | - |
| double_dealing | fixer, rare, habit | 6% / 0% / 5% | 0 | +3.2±5.1 (16) / -1.7 / +0 | - | -6.8±12.6 (10) / -0.1 / +10 | - |
| grease_palm | fixer, uncommon, skill | 22% / 27% / 23% | 0 | +1.1±4.0 (34) / -0.5 / +3 | -4.8±8.6 (10) / +2.1 / +0 | - | - |
| inside_job | fixer, uncommon, skill | 0% / 0% / 0% | 1 | +0.3±3.1 (46) / -0.4 / +2 | - | +7.4±8.1 (26) / -3.4 / -4 | - |
| inside_man | fixer, common, skill | 62% / 70% / 59% | 5 | -2.3±3.9 (44) / -0.2 / +5 | -0.4±2.9 (66) / +0.4 / +0 | +1.0±5.1 (23) / +0.7 / +0 | +4.2±7.3 (40) / -1.7 / +5 |
| jimmy | fixer, common, skill | 8% / 10% / 8% | 6 | -4.2±2.2 (101) / +0.4 / +1 | +1.2±2.7 (10) / +0.0 / +0 | +1.8±7.4 (40) / +0.4 / -8 | +14.6±16.0 (8) / -0.7 / -12 |
| marked_bill | fixer, uncommon, skill | 16% / 22% / 18% | 0 | +0.2±5.2 (34) / +0.4 / -3 | +0.0±5.4 (7) / +0.0 / +0 | - | - |
| master_plan | fixer, rare, habit | 15% / 15% / 12% | 0 | +0.5±2.6 (12) / +0.0 / +0 | - | - | - |
| pick_the_lock | fixer, common, skill | 10% / 7% / 9% | 0 | -3.4±5.4 (40) / +0.2 / +2 | - | -4.0±6.9 (40) / -0.2 / +8 | - |
| rainy_day_fund | fixer, uncommon, habit | 22% / 31% / 22% | 0 | - | - | - | - |
| sleeve_card | fixer, common, skill | 12% / 13% / 11% | 0 | - | - | - | - |
| the_fix_is_in | fixer, rare, habit | 7% / 17% / 7% | 0 | - | - | - | - |
| under_the_table | fixer, uncommon, skill | 61% / 56% / 62% | 0 | - | - | - | - |
| bluff | grifter, common, skill | 12% / 12% / 10% | 3 | +0.1±3.1 (99) / +0.0 / +1 | +3.0±9.4 (15) / -2.9 / +0 | +1.9±6.7 (40) / +1.2 / +2 | -9.6±10.7 (10) / +0.5 / +30 |
| cheap_shot | grifter, common, attack | 69% / 72% / 67% | 3 | -2.7±2.0 (35) / +0.9 / +0 | +3.9±3.0 (70) / -0.8 / -1 | - | - |
| cold_feet | grifter, uncommon, skill | 98% / 97% / 98% | 4 | - | -2.5±2.2 (59) / +0.6 / +0 | - | +1.4±7.1 (29) / +0.8 / +21 |
| con_artist | grifter, rare, habit | 2% / 0% / 2% | 0 | -2.4±2.3 (15) / +0.3 / +0 | - | -0.4±6.9 (9) / +0.1 / -22 | - |
| every_angle | grifter, uncommon, attack | 91% / 98% / 90% | 0 | -4.2±5.3 (5) / +0.0 / +0 | +1.3±3.0 (48) / -0.0 / -2 | - | +1.7±9.0 (35) / -0.4 / -9 |
| everybody_freeze | grifter, rare, skill | 87% / 83% / 87% | 0 | -3.5±6.4 (4) / +2.5 / +0 | -1.1±3.4 (11) / +0.0 / +0 | - | - |
| get_under_his_skin | grifter, common, skill | 39% / 36% / 39% | 1 | +6.2±4.4 (62) / -0.1 / -3 | -9.1±6.2 (42) / +1.3 / +2 | - | - |
| loose_lips | grifter, uncommon, skill | 5% / 11% / 5% | 2 | +2.9±5.0 (39) / +0.2 / +0 | - | +1.3±7.1 (32) / +2.2 / -3 | - |
| mark | grifter, uncommon, skill | 52% / 56% / 51% | 0 | +1.1±3.1 (22) / +0.0 / +0 | -1.5±3.6 (22) / +0.9 / +0 | - | - |
| mutual_friend | grifter, uncommon, skill | 11% / 0% / 10% | 1 | +1.2±2.9 (39) / +0.3 / -3 | - | +1.6±7.2 (25) / +1.4 / -4 | - |
| talk_him_down | grifter, common, skill | 21% / 23% / 18% | 1 | - | - | - | - |
| the_long_con | grifter, rare, habit | 12% / 12% / 17% | 0 | - | - | - | - |
| twist_the_knife | grifter, uncommon, skill | 40% / 56% / 40% | 1 | - | - | - | - |
| ahead_of_the_story | legwork, rare, habit | 0% / 0% / 0% | 0 | +1.4±3.2 (12) / -0.5 / +0 | - | +3.2±9.6 (10) / +0.0 / -20 | - |
| canvass | legwork, common, skill | 1% / 0% / 1% | 0 | +1.8±2.1 (103) / -0.3 / -1 | - | +8.5±7.2 (40) / +0.8 / +0 | - |
| case_board | legwork, rare, habit | 10% / 7% / 12% | 0 | -0.7±3.8 (9) / +0.8 / +0 | - | +3.2±10.3 (9) / +0.0 / +0 | - |
| crime_scene | legwork, rare, skill | 100% / 100% / 100% | 2 | - | -1.8±4.4 (12) / +1.4 / +0 | - | +2.0±9.8 (9) / +1.7 / -11 |
| dragnet | legwork, uncommon, attack | 4% / 3% / 0% | 0 | -3.9±5.8 (49) / +0.3 / +4 | - | +4.0±6.5 (34) / -2.1 / +3 | - |
| eyes_open | legwork, uncommon, skill | 2% / 3% / 4% | 0 | +6.1±4.4 (56) / +0.0 / +0 | - | +9.4±6.4 (29) / -1.8 / -7 | - |
| follow_the_trail | legwork, uncommon, skill | 0% / 0% / 0% | 0 | +1.1±5.6 (48) / -0.3 / +0 | - | +2.5±8.0 (25) / +0.2 / -4 | - |
| long_way_round | legwork, uncommon, habit | 44% / 43% / 44% | 0 | -1.5±3.2 (26) / +0.6 / +0 | +3.0±6.9 (22) / +1.0 / +0 | - | - |
| paper_trail | legwork, uncommon, attack | 0% / 0% / 0% | 0 | -1.2±2.4 (40) / -0.5 / +0 | - | +2.3±5.6 (23) / -2.1 / +4 | - |
| peephole | legwork, common, skill | 1% / 1% / 1% | 1 | +1.7±4.3 (40) / +0.2 / +0 | - | +7.0±7.0 (40) / -0.7 / +5 | - |
| shoe_leather | legwork, common, attack | 3% / 3% / 3% | 3 | +1.0±3.6 (40) / -0.4 / +2 | - | +4.8±6.2 (40) / +1.6 / +8 | - |
| stakeout | legwork, common, skill | 1% / 3% / 1% | 0 | -0.7±2.7 (40) / -0.1 / +0 | - | +4.3±5.4 (40) / -2.2 / -8 | - |
| tip_off | legwork, uncommon, skill | 82% / 68% / 83% | 0 | - | - | - | - |
| beat_him_to_it | neutral, uncommon, skill | 86% / 84% / 91% | 0 | +0.8±2.2 (6) / +0.0 / +0 | +0.2±3.3 (36) / -0.6 / +0 | - | - |
| black_coffee | neutral, common, skill | 0% / 0% / 0% | 0 | -0.8±2.2 (111) / -0.4 / +2 | - | +6.7±6.0 (40) / -0.3 / +0 | - |
| brass_tacks | neutral, common, attack | 62% / 63% / 66% | 2 | -0.2±4.0 (42) / -0.6 / +2 | -0.8±4.3 (65) / +0.1 / -3 | - | - |
| burned_bridges | neutral, uncommon, attack | 64% / 63% / 67% | 0 | +2.8±3.5 (18) / -1.8 / +0 | -1.1±2.9 (30) / +0.3 / +0 | - | - |
| clear_your_head | neutral, uncommon, skill | 41% / 37% / 37% | 0 | -3.6±5.5 (33) / -0.6 / +6 | -5.4±4.3 (24) / +1.1 / +0 | - | - |
| closing_in | neutral, uncommon, attack | 81% / 73% / 79% | 0 | -4.6±9.1 (7) / +6.3 / +0 | -2.2±3.5 (27) / +0.4 / +0 | - | - |
| crowd_control | neutral, uncommon, skill | 4% / 7% / 4% | 0 | -0.4±4.4 (45) / -0.4 / +0 | - | +5.1±5.0 (25) / -2.4 / -4 | - |
| double_shift | neutral, rare, skill | 26% / 40% / 31% | 0 | +1.2±4.5 (8) / -0.4 / +0 | - | - | - |
| fire_escape | neutral, common, skill | 19% / 18% / 21% | 3 | -4.7±2.6 (81) / +0.7 / +2 | +0.3±2.4 (22) / -0.2 / +0 | - | - |
| lucky_break | neutral, uncommon, skill | 2% / 0% / 2% | 0 | +1.4±3.5 (49) / +0.1 / -2 | - | +1.2±4.2 (35) / +2.0 / -6 | - |
| night_owl | neutral, uncommon, skill | 3% / 7% / 6% | 4 | -5.7±6.7 (35) / +0.7 / +3 | - | -0.8±8.8 (23) / -3.4 / +4 | - |
| night_shift | neutral, rare, habit | 34% / 31% / 31% | 0 | - | - | - | - |
| off_the_books | neutral, common, skill | 5% / 7% / 7% | 0 | +0.1±4.0 (40) / +0.7 / +0 | - | +9.6±7.6 (40) / -3.6 / +2 | - |
| old_partner | neutral, rare, habit | 16% / 10% / 17% | 0 | - | - | - | - |
| smoking_gun | neutral, rare, attack | 58% / 42% / 55% | 0 | - | - | - | - |
| snap_judgment | neutral, rare, skill | 36% / 30% / 36% | 0 | - | - | - | - |
| walk_it_off | neutral, common, skill | 4% / 4% / 3% | 1 | -2.8±3.9 (40) / +0.3 / +2 | - | +2.0±7.5 (40) / +0.1 / -12 | - |
| cross_reference | scholar, common, skill | 28% / 28% / 28% | 4 | -1.3±3.6 (76) / +0.2 / +0 | -2.8±3.4 (31) / +0.6 / +0 | +0.5±7.6 (40) / -0.9 / +2 | -1.0±12.2 (22) / -0.5 / -9 |
| deduce | scholar, common, skill | 0% / 0% / 0% | 6 | +1.5±2.1 (93) / -0.5 / -2 | - | +11.0±6.1 (40) / -0.4 / +2 | - |
| elementary | scholar, uncommon, attack | 2% / 0% / 2% | 0 | +0.2±4.2 (41) / -0.2 / +0 | - | +3.3±4.2 (30) / -0.7 / +0 | - |
| eureka | scholar, rare, habit | 58% / 52% / 65% | 0 | -2.9±8.5 (9) / +0.2 / +0 | -4.2±6.8 (5) / +1.6 / +0 | - | - |
| index_cards | scholar, common, skill | 45% / 34% / 42% | 2 | -2.1±3.0 (57) / +0.2 / +2 | +3.2±3.8 (46) / -0.1 / -2 | - | - |
| lateral_thinking | scholar, uncommon, skill | 55% / 58% / 52% | 6 | -1.3±5.2 (25) / -1.4 / +4 | -1.3±2.7 (29) / -0.4 / +0 | +9.9±9.1 (15) / +1.4 / +0 | +2.1±7.5 (19) / -2.7 / -5 |
| leap_of_logic | scholar, rare, skill | 0% / 0% / 0% | 0 | -2.4±3.6 (18) / +0.7 / +0 | - | +4.4±15.4 (8) / +2.9 / +0 | - |
| loose_thread | scholar, uncommon, skill | 29% / 22% / 24% | 5 | -2.9±6.2 (31) / -0.5 / +3 | +1.7±3.2 (14) / +0.0 / +0 | -8.1±8.2 (26) / +0.5 / +8 | +13.8±12.6 (8) / -0.2 / -25 |
| make_the_connection | scholar, common, skill | 41% / 45% / 40% | 0 | +3.2±4.1 (68) / +0.2 / +1 | -7.3±5.5 (50) / +0.3 / +4 | - | - |
| mind_palace | scholar, rare, habit | 6% / 7% / 2% | 0 | +0.7±4.8 (14) / +0.1 / +0 | - | -0.8±8.0 (6) / -0.5 / +0 | - |
| process_of_elimination | scholar, uncommon, skill | 14% / 9% / 16% | 3 | - | - | - | - |
| second_opinion | scholar, uncommon, skill | 3% / 0% / 3% | 0 | -1.6±3.7 (37) / +0.3 / +3 | - | +9.5±7.4 (23) / -4.0 / -13 | - |
| train_of_thought | scholar, uncommon, habit | 13% / 19% / 13% | 0 | - | - | - | - |

## Appendix: the measuring tool (scratch, not committed code)

Two files in the session scratchpad `a1/`; they import the yard packages by absolute path, change nothing, and run on `--workers 4`. `drive.ts` takes a JSON list of arms (`{label, flags, seeds?}`, flags as for `pnpm sim:runs` plus `--salt N` and `--meter`) and writes one JSONL row per run per arm, resuming from rows already written. Analysis scripts (an.py, probe.py, match.py, arch.py, elite.py, relics.py, cardarms.py, reel.py, players.py) read those rows.

```ts
// drive.ts
// Plays arms (flag strings of sim:runs, plus --salt N for the fallible roll and
// --meter for the fork meter) on the same seeds and writes one JSONL file of
// detailed run rows per arm. Never more than --workers 4 threads.
//
//   node drive.ts --arms arms.json --out DIR [--pool dev] [--from 0] [--runs 200] [--seedlist 101,102] [--workers 4] [--task 10]
import { Worker } from "node:worker_threads";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const Y = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/packages";
const sim: any = await import(`${Y}/sim/src/index.ts`);

const argv = process.argv.slice(2);
const get = (f: string, d?: string) => {
  const i = argv.indexOf(f);
  return i < 0 ? d : argv[i + 1];
};
const armsFile = get("--arms")!;
const outDir = get("--out")!;
const pool = get("--pool", "dev")!;
const from = Number(get("--from", "0"));
const runs = Number(get("--runs", "200"));
const workers = Math.min(4, Number(get("--workers", "4")));
const taskSize = Number(get("--task", "10"));
const seedlist = get("--seedlist");
const seeds: number[] = seedlist ? seedlist.split(",").map(Number) : sim.seedsOf(pool, runs, from);

type Arm = { label: string; flags: string; seeds?: number[] };
const arms: Arm[] = JSON.parse(readFileSync(armsFile, "utf8"));
mkdirSync(outDir, { recursive: true });

type Job = { index: number; arm: number; spec: any; overrides: any; difficulty: string; seeds: number[]; meter: boolean };
const jobs: Job[] = [];
arms.forEach((arm, a) => {
  const parts = sim.splitFlags(arm.flags);
  let salt: number | null = null;
  let meter = false;
  const rest: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    if (parts[i] === "--salt") salt = Number(parts[++i]);
    else if (parts[i] === "--meter") meter = true;
    else rest.push(parts[i]);
  }
  const f = sim.parseFlags(rest);
  let spec = f.spec;
  if (salt !== null && spec.fallible) spec = { ...spec, fallible: { ...spec.fallible, salt } };
  const file = join(outDir, `${arm.label}.jsonl`);
  const done = new Set<number>();
  if (existsSync(file)) for (const l of readFileSync(file, "utf8").split("\n")) if (l.trim()) done.add(JSON.parse(l).seed);
  const todo = (arm.seeds ?? seeds).filter((s) => !done.has(s));
  for (let i = 0; i < todo.length; i += taskSize) jobs.push({ index: jobs.length, arm: a, spec, overrides: f.overrides, difficulty: f.difficulty, seeds: todo.slice(i, i + taskSize), meter });
});
console.error(`${arms.length} arms, ${seeds.length} seeds, ${jobs.length} jobs to play`);
const t0 = performance.now();
let next = 0;
let finished = 0;
await new Promise<void>((resolve, reject) => {
  if (jobs.length === 0) return resolve();
  const n = Math.min(workers, jobs.length);
  let live = n;
  for (let w = 0; w < n; w++) {
    const worker = new Worker(new URL("./work.ts", import.meta.url));
    const feed = () => {
      const j = jobs[next++];
      if (j === undefined) {
        worker.terminate();
        if (--live === 0) resolve();
        return;
      }
      worker.postMessage(j);
    };
    worker.on("message", (m: any) => {
      if (!m.ok) return reject(new Error(m.error));
      const j = jobs[m.index]!;
      appendFileSync(join(outDir, `${arms[j.arm]!.label}.jsonl`), m.rows.map((r: any) => JSON.stringify({ arm: arms[j.arm]!.label, ...r })).join("\n") + "\n");
      finished++;
      process.stderr.write(`\r${finished}/${jobs.length} jobs, ${((performance.now() - t0) / 1000).toFixed(0)} s`);
      feed();
    });
    worker.on("error", reject);
    feed();
  }
});
console.error(`\ndone in ${((performance.now() - t0) / 1000).toFixed(0)} s`);
```

```ts
// work.ts
// Worker for drive.ts: plays runs with a bot spec and overrides, and records
// per-run detail through playMeasuredRun's onStep hook. Changes no repo code.
import { parentPort } from "node:worker_threads";

const Y = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/packages";
const sim: any = await import(`${Y}/sim/src/index.ts`);
const contentMod: any = await import(`${Y}/content-noir/src/index.ts`);
const core: any = await import(`${Y}/core/src/index.ts`);
const BASE = contentMod.noir;

type Job = { index: number; spec: any; overrides: any; difficulty: string; seeds: number[]; meter: boolean };

function walk(entries: any[], stack: string[], f: (e: any, stack: string[]) => void): void {
  for (const en of entries) {
    if ("block" in en) walk(en.children, [...stack, `${en.block}:${en.label}`], f);
    else f(en, stack);
  }
}

function runOne(game: any, bot: any, seed: number, difficulty: string, meter: any): any {
  const content = game.content;
  const encs: any[] = [];
  const off: any[] = [];
  const picks: any[] = [];
  const relicGains: any[] = [];
  let cur: any = null;
  let hpAfterBossFight: number | null = null;
  const enemyName = (id: string) => content.enemies[id]?.name ?? id;
  // Reeling and bill per turn: [turns, billTurns, reelTurns, attacks on reel turns, misses, reel turns with 0/1/2/3+ attacks, attacks on other turns, drinks]
  const drink = { missLost: 0, turns: 0, billTurns: 0, reelTurns: 0, reelAttacks: 0, misses: 0, reelHist: [0, 0, 0, 0], otherAttacks: 0, drinks: 0, blurred: 0 };
  let turnKey = "";
  let turnReel = false;
  let turnAttacks = 0;
  const closeTurn = () => {
    if (turnKey === "") return;
    if (turnReel) {
      drink.reelAttacks += turnAttacks;
      drink.reelHist[Math.min(3, turnAttacks)]++;
    } else drink.otherAttacks += turnAttacks;
    turnKey = "";
  };
  const onStep = (s: any) => {
    meter?.onStep(s);
    const { before, after, action, events } = s;
    if (before.screen.screen === "encounter") {
      const enc = before.screen.enc;
      const k = `${enc.key}:${enc.turn}`;
      if (k !== turnKey) {
        closeTurn();
        turnKey = k;
        turnReel = enc.turnState.reeling === true;
        turnAttacks = 0;
        drink.turns++;
        if (turnReel) drink.reelTurns++;
        const b = enc.piles.hand.filter((h: any) => h.blurred === true).length;
        drink.blurred += b;
      }
      if (action.t === "play") {
        const def = content.cards[before.run.deck[action.card]?.card];
        if (def?.type === "attack") {
          turnAttacks++;
          if (enc.turnState.reeling === true) {
            drink.misses++;
            // What the miss cost: the same play on a copy that is not Reeling (as fork-meter.ts does).
            const steady = core.cloneState(before);
            steady.screen.enc.turnState.reeling = false;
            const r = core.step(game, steady, action, { events: true });
            const lost = (evs: any[]) => sim.flat(evs).reduce((a: number, e: any) => a + (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0 ? -e.delta : 0), 0);
            if (r.ok) drink.missLost += lost(r.events) - lost(events);
          }
        }
        const face = before.run.deck[action.card]?.upgraded ? def?.upgraded : def?.base;
        if (face?.effect?.some((op: any) => op.op === "drink")) drink.drinks++;
      }
    } else closeTurn();
    // run-level choices
    if (before.screen.screen === "board" && action.t === "offDuty") off.push({ day: before.run.day, what: action.what, hp: before.run.hp, gold: before.run.gold });
    if (before.screen.screen === "board" && action.t === "follow") off.push({ day: before.run.day, what: "follow", lead: action.lead, hp: before.run.hp });
    if (before.screen.screen === "board" && action.t === "walkBeat") off.push({ day: before.run.day, what: "beat", hp: before.run.hp });
    if (before.screen.screen === "reward") {
      const q = before.screen.queue[0];
      if (q?.choice === "card") {
        const opts = q.options.map((o: any) => o.card + (o.upgraded ? "+" : ""));
        if (action.t === "takeCard") picks.push({ k: "take", card: action.card, opts, day: before.run.day, act: before.run.act });
        if (action.t === "skipCard") picks.push({ k: "skip", card: null, opts, day: before.run.day, act: before.run.act });
      } else if (q?.choice === "bossRelic" && action.t === "takeRelic") relicGains.push({ relic: action.relic, how: "boss", opts: q.options });
    }
    if (before.screen.screen === "fence") {
      if (action.t === "buyCard") picks.push({ k: "buy", card: action.card, opts: before.screen.stock.cards.filter((c: any) => !c.sold).map((c: any) => c.offer.card), day: before.run.day });
      if (action.t === "buyRelic") relicGains.push({ relic: action.relic, how: "fence", opts: before.screen.stock.relics.filter((r: any) => !r.sold).map((r: any) => r.relic) });
      if (action.t === "removeCard") picks.push({ k: "remove", card: before.run.deck[action.card]?.card, day: before.run.day });
    }
    if (before.screen.screen === "study" && action.t === "upgrade") picks.push({ k: "upgrade", card: before.run.deck[action.card]?.card, day: before.run.day });
    // relic events (elite relics)
    for (const e of sim.flat(events)) if (e.e === "relic" && !relicGains.some((r: any) => r.relic === e.relic)) relicGains.push({ relic: e.relic, how: before.screen.screen === "encounter" || before.screen.screen === "reward" ? "case" : "other", day: before.run.day });

    // encounter tracking
    if (after.screen.screen === "encounter" && (cur === null || cur.key !== after.screen.enc.key)) {
      const enc = after.screen.enc;
      cur = { key: enc.key, case: enc.caseId, tier: enc.tier, soured: enc.soured, day: after.run.day, hpStart: after.run.hp, heatTurn: enc.heatTurn, dmg: {}, filled: {}, turnLog: [], deckSize: Object.keys(after.run.deck).length };
    }
    if (before.screen.screen === "encounter" && cur !== null && before.screen.enc.key === cur.key) {
      const enc = before.screen.enc;
      const turn = enc.turn;
      // damage attribution
      const enemiesBefore = enc.enemies.map((e: any) => ({ name: enemyName(e.enemy), intent: e.intent?.action ?? null, hes: e.intent?.hesitate ?? false }));
      let ptr = 0;
      const actMap = new Map<string, string>();
      walk(events, [], (e, stack) => {
        if (e.e === "hp" && e.unit.unit === "player" && e.delta < 0) {
          let src = "other";
          const top = [...stack].reverse().find((b) => b.startsWith("enemyAct:") || b.startsWith("sceneAct:") || b.startsWith("play:"));
          if (e.cause === "stalling") src = "Stalling";
          else if (e.cause === "bleeding") src = "Bleeding";
          else if (top?.startsWith("enemyAct:")) {
            const name = top.slice(9);
            let label = actMap.get(stack.join("|"));
            if (label === undefined) {
              let k = ptr;
              while (k < enemiesBefore.length && enemiesBefore[k].name !== name) k++;
              const intent = k < enemiesBefore.length ? enemiesBefore[k].intent : "?";
              if (k < enemiesBefore.length) ptr = k + 1;
              label = `${name}:${intent}`;
              actMap.set(stack.join("|"), label);
            }
            src = label;
          } else if (top?.startsWith("sceneAct:")) src = "Scene";
          else if (top?.startsWith("play:")) src = `self:${top.slice(5)}`;
          cur.dmg[src] = (cur.dmg[src] ?? 0) - e.delta;
        }
        if (e.e === "stepFilled" && !e.optional && cur.filled[e.step] === undefined) cur.filled[e.step] = turn;
      });
      if (cur.tier !== "normal") {
        for (const e of sim.flat(events)) {
          if (e.e === "turnStarted" && after.screen.screen === "encounter") {
            const a = after.screen.enc;
            const stepIdx = a.progress.steps.findIndex((st: any) => !st.filled);
            cur.turnLog.push([e.turn, after.run.hp, stepIdx, a.enemies.length, a.enemies.reduce((x: number, en: any) => x + en.hp, 0)]);
          }
        }
      }
      const still = after.screen.screen === "encounter" && after.screen.enc.key === cur.key;
      if (!still) {
        const lost = after.run.lastEncounter?.result === "loss";
        cur.result = lost ? "lost" : "won";
        cur.turns = after.run.lastEncounter?.turns ?? turn;
        cur.hpEnd = lost ? 0 : sim.hpAfterFight(sim.flat(events), before.run.hp);
        cur.hpAfterHeal = after.run.hp;
        cur.steps = enc.progress.steps.map((st: any) => st.key);
        if (cur.tier === "boss") hpAfterBossFight = cur.hpEnd;
        delete cur.key;
        encs.push(cur);
        cur = null;
      }
    }
  };
  const stats = sim.newStats();
  meter?.begin();
  const row = sim.playMeasuredRun(game, seed, bot, stats, { difficulty, cap: 20000, tier0: "off", onStep });
  // final state is not returned; reconstruct final hp from hpCurve
  const final = row.hpCurve[row.hpCurve.length - 1];
  const fr = meter ? meter.finish(row) : null;
  const cardStats: any = {};
  for (const [id, c] of Object.entries(stats.cards as Record<string, any>)) if (c.played || c.spent || c.drawn) cardStats[id] = [c.drawn, c.played, c.spent];
  return {
    seed, result: row.result, day: row.day, bossHp: row.bossHp, hpAfterBossFight, finalHp: row.result === "won" ? final : 0,
    encs, off, picks, relicGains, counters: stats.counters, cards: cardStats, meter: fr ? fr.c : null, drink,
  };
}

const port = parentPort!;
const games = new Map<string, any>();
port.on("message", (job: Job) => {
  try {
    const okey = JSON.stringify(job.overrides);
    let game = games.get(okey);
    if (game === undefined) {
      game = sim.applyOverrides(BASE, job.overrides);
      games.set(okey, game);
    }
    const bot = sim.makeBot(game, job.spec);
    const meter = job.meter ? new sim.ForkMeter(game) : null;
    const rows = job.seeds.map((s) => runOne(game, bot, s, job.difficulty, meter));
    port.postMessage({ index: job.index, ok: true, rows });
  } catch (err: any) {
    port.postMessage({ index: job.index, ok: false, error: String(err?.stack ?? err) });
  }
});
```

```python
# cardarms.py: the forced arms on the seeds where they can differ
"""Card arms on the seeds where they can differ from the base.

A --prefer X run is identical to the base run until the first offer of X the
base did not take, and a --omit X run until the first time the base took X,
so the paired difference is exactly 0 on every other seed. Each arm plays only
the seeds where it can differ; the effect per run is the mean difference there
times the share of seeds it covers.

  cardarms.py make BASE.jsonl "BASEFLAGS" OUT.json [--cards a,b] [--min-seeds 4]
  cardarms.py read BASE.jsonl DIR [--csv]
"""
import json, sys, collections, math
from an import load, act_damage

def seeds_for(rows):
    pref = collections.defaultdict(set); omit = collections.defaultdict(set)
    for r in rows:
        for p in r["picks"]:
            if p.get("day", 0) >= 12: continue  # the boss's rare reward comes after the act
            if p["k"] in ("take", "skip"):
                for o in p["opts"]:
                    c = o.rstrip("+")
                    if not (p["k"] == "take" and p["card"] == c): pref[c].add(r["seed"])
                if p["k"] == "take": omit[p["card"]].add(r["seed"])
            if p["k"] == "buy": omit[p["card"]].add(r["seed"])
    return pref, omit

def make(base, flags, out, cards=None, min_seeds=4):
    rows = load(base)
    pref, omit = seeds_for(rows)
    arms = []
    names = sorted(set(pref) | set(omit))
    if cards: names = [c for c in names if c in cards]
    for c in names:
        if len(pref[c]) >= min_seeds: arms.append({"label": f"prefer_{c}", "flags": f"{flags} --prefer {c}", "seeds": sorted(pref[c])})
        if len(omit[c]) >= min_seeds: arms.append({"label": f"omit_{c}", "flags": f"{flags} --omit {c}", "seeds": sorted(omit[c])})
    json.dump(arms, open(out, "w"))
    print(f"{len(arms)} arms, {sum(len(a['seeds']) for a in arms)} runs")

def mci(xs):
    n = len(xs)
    if n == 0: return (0.0, 0.0, 0)
    m = sum(xs) / n
    if n < 2: return (m, float("nan"), n)
    sd = math.sqrt(sum((x - m) ** 2 for x in xs) / (n - 1))
    return (m, 1.96 * sd / math.sqrt(n), n)

def elite_boss(r):
    return sum(e["hpStart"] - e["hpEnd"] for e in r["encs"] if e["tier"] != "normal")

def read(base, d):
    import os
    baserows = load(base)
    rows = {r["seed"]: r for r in baserows}
    N = len(rows)
    pref_ok, omit_ok = seeds_for(baserows)
    res = {}
    for f in sorted(os.listdir(d)):
        if not f.endswith(".jsonl"): continue
        arm = f[:-6]
        kind, card = arm.split("_", 1)
        diffs = {"win": [], "boss": [], "act": [], "eb": []}
        ok = (pref_ok if kind == "prefer" else omit_ok)[card]
        for r in load(os.path.join(d, f)):
            b = rows.get(r["seed"])
            if b is None or r["seed"] not in ok: continue
            diffs["win"].append((r["result"] == "won") - (b["result"] == "won"))
            if r["bossHp"] is not None and b["bossHp"] is not None: diffs["boss"].append(r["bossHp"] - b["bossHp"])
            diffs["act"].append(act_damage(r) - act_damage(b))
            diffs["eb"].append(elite_boss(r) - elite_boss(b))
        n = len(diffs["win"])
        if n == 0: continue
        res.setdefault(card, {})[kind] = {k: mci(v) for k, v in diffs.items()} | {"seeds": n, "share": n / N}
    return res

if __name__ == "__main__":
    if sys.argv[1] == "make":
        cards = None; ms = 4
        if "--cards" in sys.argv: cards = set(sys.argv[sys.argv.index("--cards") + 1].split(","))
        if "--min-seeds" in sys.argv: ms = int(sys.argv[sys.argv.index("--min-seeds") + 1])
        make(sys.argv[2], sys.argv[3], sys.argv[4], cards, ms)
    else:
        res = read(sys.argv[2], sys.argv[3])
        for card, v in sorted(res.items()):
            parts = []
            for kind in ("prefer", "omit"):
                if kind not in v: continue
                x = v[kind]
                parts.append(f"{kind} n{x['seeds']:3d} win {100*x['win'][0]:+5.1f}% act dmg {x['act'][0]:+5.1f}+-{x['act'][1]:.1f} boss HP {x['boss'][0]:+5.1f}+-{x['boss'][1]:.1f}")
            print(f"{card:24s} " + " | ".join(parts))
```
