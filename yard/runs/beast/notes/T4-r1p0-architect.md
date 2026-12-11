# T4 r1 p0 architect notes

- Started 2026-12-10. Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/harness (branch yard/beast/T4). Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/beast/scratch/T4/r1/p0/architect.
- Late notes read at start: LN6 to LN40. T4 rows: LN14, LN36, LN38 (also LN21, LN12 carried).
- No open ask addressed to gameplay.
- Read: synthesis (whole), X4-contract, harness-X4 notes, herd fixture, core mechanic.ts, delve's T4 architect report and plan, T3 r3 referee findings. Late notes re-read: LN6-LN40, nothing new.
- Gate now: content.map-made pass (0 examined), engine.promise-examples blind, mechanic.contract blind, scales pass (0).
- Decisions so far: Fright is the pen's own event (LN36): cards carry mech ops `scare`/`loud`; pen lowers hp via core loseHp and keeps the overflow as `past` (panic). Every aimed card leads with `aimed` (target chosen). Hype is pen state, not a status. Tuning under content.tuning.mech.<id> (delve's pattern). Probe pack carries Act 1's map (10.6 + LN39 counts) so content.map-made reads it and the text game travels it (LN21).
- scalesSaid phrases chosen so adders never match (by the pot / double the pot; by|double the days on the door; by your Hype / for each Hype / twice your Hype; for each thing in the pen; for each different kind in the pen).
- Wrote: bible/plan.ts, bible/forks.json (7 forks, 19 arms; parses through forksJob + parseSpec), mechanics/types.ts, pen/tuning.ts, dare/tuning.ts, pen/cards.ts (32 kinds, STARTER, cardDefOf), content/keys.ts, stubs (pen/{press,fright,hand,data,port,value,scales,words,index}.ts, dare/index.ts), tsconfig adds players/. tsc -p games/beast green.
- Added PressRules (trophies ceiling/padlock/tallyStick) to the press signature; PenState.spent + playedThisTurn; frightByStatuses for Never Seen Anything Like It.
- Next: report with the unit split.
- Report written: run/results/T4/r1/p0/architect.md. Eight units, no shared path. Late notes at last read: LN6 to LN40.
