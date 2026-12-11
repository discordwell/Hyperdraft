# T4 r1 p0 unit-7-forks notes

- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/harness (branch yard/beast/T4)
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/beast/scratch/T4/r1/p0/unit-7-forks
- Paths: yard/games/beast/players/{forks,measures,decks,record,sizes}.ts, bible/forks.json (job only), test/forks.test.ts
- Late notes read at start: LN6..LN40.
- Wrote players/{sizes,decks,record,measures,forks}.ts; tsc -p games/beast green.
  - applySets uses core applyOverrides (rattle's arms set an object; core's tuningFaults refuses objects).
  - act = sim.py ACT (monitor not in it), rest before boss = economy.restHeal.
  - megaphone route reading reuses discover shaped/playOut/readingOf on Act 2's fights, base = plain 17.
  - hundred-days: per turn, the same turn end stepped under the game with the tally off (hundred or countUpEvery 1e9).
- Late notes re-read: still LN6..LN40.
- Next: forks.test.ts, then timing once siblings land.
- test/forks.test.ts: 35 pass (made-up records, decks, sizes, job, arms, populations, fights of the pack with greedy).
- Timed at one seed (workers 1): hd 1.7s, burst 1.4s, strain 9.7s, rattle 3.3s, dare 8.2s, megaphone 3.1s, hidden 0.2s.
  20 seeds on 4 threads: strain 64.5s wall, dare 50.7s wall. Same measures at 1 and 3 threads (rattle/flat, 2 seeds).
- Fixed my own: lab seat's bot searched the unstressed game ("no wave 0"); now Seats.lab builds bot on the shaped game.
- Found (siblings): content/fights.ts marks hiders on the case (`mech.pen.hides` list), the pen reads `ThingData.hides`
  on the thing: nothing hides in play (hidden fork: intentsHidden 0 on coat rack and crates). Report to integrator.
- Pack's content/index.ts mid-edit (casesOf undefined) broke the full-arm timing pass; retry later.
- Added: dare per-turn share, owed forfeits landing as a fight starts (owedLanded; regression test fails without fix).
- job: chunkThreadSeconds 130, workers 4; bill prints 0.7 thread-hours.
- T4 gate passes in the lane. forks.test.ts 38 pass.
- Report written: results/T4/r1/p0/unit-7-forks.md. Late notes at last read: LN6..LN40 (35 rows).
