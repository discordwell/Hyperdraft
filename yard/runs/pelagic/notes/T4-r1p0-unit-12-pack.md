# T4 r1 p0 unit-12-pack: notes

Unit `pack`: `content/{index,map,statuses}.ts`, `test/{pack,game,example,plan,promises,map}.test.ts`, and the T3
document tests `test/{mechanic-contract,mechanic,mechanic-words}.test.ts` (repoint `scaffoldGame` to the harness
scaffold). In the gameplay lane, every path under `yard/games/pelagic/`.

## Log

- Start. Read worker.md, the brief, the architect's report and the late notes (85 rows, LN2001 to LN2085). No notes
  file before. Pool (unit 10) and hunts (unit 11) have started and have not landed.
- Repointed `test/mechanic-contract.test.ts` and `test/mechanic.test.ts` to `yard/harness/scaffold/content/index.ts`
  (`test/mechanic-words.test.ts` imports no scaffold game; nothing to repoint).
- Wrote `content/statuses.ts`: the six chassis statuses (fixture's behaviours, each with its own note) and `SHOWN`
  for the nine of 8.4.
- Wrote `content/map.ts` from draft-2 11.1 (kept by synthesis 12): 11 rows of 2 to 3, kinds fight/hard/unknown
  (hidden event stop)/treasure (3 keepsakes)/shop/rest (rest or practise), counts unknown at most 2, hard at least 2
  by 2 ways. Probe on the fixture, 500 seeds: no fault, none stranded, a choice on every route, every kind met.
- No `once`: the act holds three plain cases (14.5), so a road meets a plain fight again.
- Waiting on pool (`content/pool.ts` exists: `sliceCards`, `POOL_CARDS`) and hunts (`content/{foes,fights,kit}.ts`).
- Hunts landed (content/foes.ts FOE_DEFS, content/fights.ts FIGHT_DEFS and fightId, content/kit.ts KIT_DEFS). The pack (content/index.ts) is landed on them, replacing the scaffold copy. On the pack: content.map-made, content.board-ways, mechanic.scales, mechanic.scales-said, content.card-words, page.look-alike, engine.promise-examples pass; mechanic.contract fails only on the 10 pool keepsakes' rules (integrator's join).
- test/plan.test.ts, test/map.test.ts landed and pass (15). Map test fix: the pack's Unknown kind is core's own `UNKNOWN_STOP` id, so the page check reads `says: ""` and the kind's word.
- Next: pack.test.ts (replaces the scaffold's), game.test.ts, example.test.ts.
- test/example.test.ts: section 9's a1-shark fight, eight turns as the page traces them (58, 55 then the bill to 53, 51, 51, 46, 44, 44; won on turn 8 at 44; 5 bites hers, 3 the shark's), passes; break: the first ink chosen, caught on turn 1 (5 lands, not 2). The screen's strike number counts the Bold the proposed orders would raise (core byThen), one over the page's table; the test reads the move.
- test/pack.test.ts replaces the scaffold's: no scaffold left, tables point at one another, 8 text runs (4 dev seeds x 2 difficulties) end. Passes, 2.5 s.
- test/game.test.ts: Tier 0 deep random and greedy on all 20 fights FAIL: kin bites in mechanics/fall/foes.ts `huntEats` raise hp with no hp event, so events do not fold (18 mismatches greedy, first a1-first-stragglers). Probe with the hp event emitted: Tier 0 holds on all 20 fights both policies. Test kept as the regression; fix is foes.ts (fall-hunt's), the integrator's to apply. Players (greedy, t2) finish all 20; map checks and their breaks pass; contract test allows only the two neighbours' fault classes; every forks.json arm reaches its number.
- tsc on games/pelagic: 0 errors. pnpm yard check --stage T4 --game pelagic: all pass but mechanic.contract (pool keepsakes; behind them endTurn.read).
- Catch and prices checked on the reference game's wiki (Merchant, Gold pages): fight 10-20, elite 25-35, boss 95-105; cards 45-55, 68-83, 135-165; relics 143-158, 238-263, 285-315; removal 75, +25. Synthesis 11.5's upper ends are one low on three; the middles the pack plays (15/30/100, 50/75/150, 150/250/300) stand.
- pack.test.ts: regression added, every KIT_FINDS fight is a pack fight: fails on a3-flashes (story's "The Pack, Freezing", not in keys.ts FIGHTS). Integrator's.
- Writing the report.
- Report written: run/results/T4/r1/p0/unit-12-pack.md. Tests 103 of 106 pass; the 3 failing are the two regressions (foes.ts kin hp event; KIT_FINDS a3-flashes).
