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
