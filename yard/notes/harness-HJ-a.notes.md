# HJ-A notes: the scaling measure

Progress log (append; continue from here if it exists).

- 2026-12-09 start. Read worker.md, poteto SKILL, BRIEF 5.3, 5.10-5.12, 5.16, 5.24, targets.ts.
- 2026-12-09 21:10: sim:runlog wrote a report/ folder beside the owner's runlogs in the main worktree; restored its 4 tracked files with git checkout -- and removed the new refused.txt. Always pass --out <scratch> to sim:runlog.

## Findings so far (21:15)

- No bold check exists yet (A6.md: "No tool reads a band yet"). checks/bold/ is new.
- delve at yard/delve/T7 = yard-hj's tree for content, mechanics, players and packages (diff only in client/ and readers/). contentHash bcb6d3d98d2a7de2, the same the owner's runs name.
- Lab fights are cheap: delve ~30 ms a fight, noir ~0.3 s. Noir whole runs (t2) ~140 s each: the expensive part.
- delve: the reference (t2's run policy, fitted on noir) skips every delve card reward. The strongest drafter on delve must be the lab-guided line.
- Probe (stress 4, hits 0.25, bosses+elites of all acts, 24-48 fights): delve base (starter less Drive Home) flat 28/turn; starter (1 DH) 45 flat; 2 DH 63 flat; +Temper grows G9 2.1 own (late ~100-240); the four spikes all grow by themselves (G9 2-4.3). Drive Home's own-deck ratio is ~0.9: it multiplies from turn 1 and its count resets each Work. noir: starter flat 0.87; +Bad Temper 4.06 own; +Knuckle Up (one-time) 1.97; Flurry alone flat; BT+Flurry 4.79 and twice the late damage.
- So "growth" is read from the start: the deck's turns 7-9 over the base's turns 1-3. The deck's own ratio cannot see a scaler whose count resets each turn.

## Plan

1. discover/src/scalers.ts: scalers from data (core Amount per Count; multi-hit readers of a hit-bonus status; lasting triggers that add to a kept count, reading "turns"; event triggers reading the event's tally) and from a module's statement (a structural read of a member the contract does not have yet; a --scales module#export stand-in for proofs).
2. discover/src/routes.ts: the three decks, partners by interaction, filler draws, verdict, cost, merge, shares over whole runs (strongest of the reference and the lab-guided line), sameness.
3. bin/routes.ts (pnpm discover:routes), tests, a soak on a planted Demon Form.
4. targets: routes.* rows and limits; bold.spike-proved and GOES_OFF.spike rewritten.
5. checks/bold/routes.check.ts reading <runs>/<game>/lab/routes.json, plants at the result level.
6. Stage texts T3.draft/judge/synthesis, T5, A3*, A7; DESIGN 5.5.
7. Proofs on delve and four-dollars; report.
- 21:50 delve measured (line 1.9, literal starter+scaler): DH 2.00 [1.82,2.19] self-starting; Temper 7.67; Fold 3.97, LtR 5.46, Lode 3.41 self-starting; Burst dead; 0 arranged. Whole runs: reference and guided 0 of 40 each. Launched noir in the background: /private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hj/noir1.log

## 21:55 state

- Shape settled: enemy health AND the player's entering health times 10, hits as dealt, read to turn 9 (hits x0.25 let delve fights end in deaths from Rise and snaps, which a shape does not scale). Every noir control fight reached turn 9.
- Controls (noir, 60 fights an arm): starter 1.03 [0.95,1.11]; +Knuckle Up 1.59 [1.47,1.72] (fail); +planted Demon Form 4.05 [3.75,4.34] (own 4.19 vs research model 4.11); +Bad Temper 5.48 (pass). Line 2.5 (geometric mean 2.54).
- "Alone" is the starter as dealt plus the scaler (literal); base (starter less scalers) only for the early denominator. delve at line 2.5 (delve4): DH (2 copies) 2.41 alone / 2.37 filler (just under), arranged with 3 Cairns 7.94, beside Temper 21.67; Temper 14.93 alone (with the starter's DH), Fold 4.0, LtR 6.46, Lode 4.27 self-starting; Burst rides Lode. 1 arranged route, 4 self-starting. Whole runs: reference and guided 0 of 40 each (lab players do not win delve).
- Committed: discover measure (14d7831ae), bold checks+plants+test (a9bb93cb7), stage texts (74224c234), DESIGN (42be69e5a), tests (e3855330b). Pushed through a9bb93cb7.
- Running: noir measure in background, $S/noir2.log (fights 15, quick 6, shortlist 4, runs 30).
- Still to do: noir result; soak test run; delve final run; report; merge trunk; tsc, suites, pnpm game.

## 22:05 delve arms (96 fights an arm, the measure's shape, controls.ts in scratch; seedBase as the bin's seed 1)

| Deck | Growth from start [90%] | Own ratio | Early | Late |
|---|---|---|---|---|
| starter less Drive Home (the base) | 0.89 [0.83, 0.96] | 0.89 | 24.8 | 22.1 |
| the same with a Pick in its place | 0.87 [0.80, 0.94] | 0.89 | 24.4 | 21.6 |
| the starter (one Drive Home) | 1.66 [1.56, 1.75] | 1.00 | 41.1 | 41.1 |
| two Drive Home | 2.34 [2.22, 2.46] | 1.03 | 56.1 | 58.0 |
| three Drive Home | 2.77 [2.65, 2.90] | 1.02 | 67.2 | 68.7 |
| base + Temper (no Drive Home) | 7.93 [7.33, 8.60] | 4.11 | 48.0 | 197.0 |
| starter + Temper | 14.47 [13.49, 15.69] | 3.74 | 96.1 | 359.4 |
| starter + Temper + Drive Home | 19.95 [18.41, 21.60] | 3.65 | 135.8 | 495.4 |

- 22:05 alone now read at up to three copies while under the line; delve6: DH self-starting at 2 copies added (2.77), partners Temper x3 36.6; routes DH+Temper and Fold+LtR+Lode+Burst, both self-starting; 0 arranged. Committed the result in notes/harness-HJ-a/delve/.
- 22:05 noir restarted (noir4.log): fights 15, quick 3, shortlist 3, partners 2 (filler draws stay 3 cards), runs 24.

## 23:40 state

- Flat test added (a scaler that clears as well with its counts held at nothing is "strong", not self-starting): Bar Brawl in the first game.
- First game measured (noir5.log; fights 15, quick 3, shortlist 3, partners 2, runs 24): 10 self-starting (Bad Temper, The Long Con, Airtight Case, Dead to Rights, Mean Drunk; Haymaker, Needle Beer, Rub Salt In, Dutch Courage, Twist the Knife at 2-3 copies), 2 arranged (Paper Trail with Coffee Royale; Jimmy with Knuckle Up and On the Payroll, joined to Dutch Courage's route), 1 strong, 10 riders, 18 dead. Routes: Grit (100% of 15 reference wins), Bleeding (93%), steps (73%), Dutch Courage + Jimmy (60%), Paper Trail (0%, the one arranged). Result in notes/harness-HJ-a/four-dollars/.
- Soak routes.soak.test.ts passed (45 s). pnpm game --workers 2 four-dollars ok in 265 s after an LFS pull of the first game's review pictures. Typecheck 31 projects clean. Briefs 74 passed. Harness 268 passed.
- Running: the whole discover lab-soak at --maxWorkers=1 (scratch labsoak.log).
