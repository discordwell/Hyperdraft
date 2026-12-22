# T4 r1 p0 unit-13-forks: notes

- Lane: the gameplay lane of pelagic. Scratch: the seat's scratch folder (`pnpm yard stage scratch ...`).
- Paths: `yard/games/pelagic/players/**`, `yard/games/pelagic/bible/forks.json`, `yard/games/pelagic/test/forks.test.ts`.
- Late notes read at start: LN2001 to LN2085 (85 rows).
- Task: players/forks.ts runs each chunk's command; time one run of each kind; set chunkThreadSeconds, wallBudget, `what`.
- 21:50 UTC. Late notes reread: still LN2001 to LN2085. Wrote players/{record,decks,measures,forks}.ts after only-skating's
  precedent; they type-check. One whole run on the fixture game (4 fights, 6 shadow fights) plays in 7.5 s.
- Found: `tuning.mech.fall.stacking` (F9's whisk arm) and `tuning.mech.fall.inkLine` (F7's lasting arm) are read by no
  module, so those arms play the built arm. Not my paths; for the report.
- Waiting on the pack (content/index.ts is still the scaffold's) to time one run of each kind.

## 22:05 UTC
- record.ts `withStarter`: Hard's junk (silt) is left in the deck; only the starter's own cards are swapped for a shape. Type check clean for players/ and the test; forks.test.ts 27/27.
- Timing: no census lift table exists yet, so the reference player drafts by its run policy in these times. One base chunk of 4 dev seeds: 31 CPU-s (about 7.8 thread-seconds a run). Now timing each kind on dev seeds 0..16, four threads, one after another.
- Late notes read again: unchanged (LN2001 to LN2085).

## 22:26 UTC
- Timed one chunk of each population on dev seeds 0..16 at four threads (thread-seconds as wall x slots, about the CPU time): base runs 51, foe 77, bold 162, ink-bill 129, eel 100, vent-pay 79, ink-line 109, colours 257, stacking 125, keeps-place 137.
- Two whole chunks of 200 dev seeds at four threads: hunter-feed grows 189 s wall (757 thread-seconds); bold rising 423 s wall (1693). The 16-seed figures scaled by 12.5 miss these by +11% and -15%.
- forks.json job: chunkThreadSeconds 1400 (the 34 chunks' mean), wallBudget 18000 (about 1.5 times the 3.2 h the 34 take on four workers, under the job.start-hours target), `what` says how they were priced. Nothing else changed there.
- measures.ts vent-pay: added "boss-3 fights where Hot Plume dealt damage", since on 12 seeds no deck held Hot Plume and its share read 0.
- Type check clean for the whole game. forks.test.ts 27/27. `yard check --stage T4`: one gate fails, mechanic.contract (keepsake rules the fall does not name: the pool unit's ten new rules), not in my paths.
- Late notes read again: unchanged (LN2001 to LN2085).

## 22:33 UTC
- Report written: run/results/T4/r1/p0/unit-13-forks.md. Late notes read before finishing: unchanged (LN2001 to LN2085).
