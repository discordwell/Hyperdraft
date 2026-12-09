# T2 r2 p0 revise: notes

- Started. No prior notes. Late notes read: LN1..LN14. LN14 is this round's plan: keep hook/title/villain, fix referee's 5 findings + 7 maintainer readings.
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay
- Read: referee (5 findings), synthesis report, verdicts/T2.json (all 13 story checks pass; only run.stage-end failed, loop over budget: not mine per LN14), synthesis.md, bible, types.ts, lint rules (tease, cast, pieces, hook, seams, runs).
- Plan (LN14 1-7 = referee 1-5 + readings 2-4):
  1 Pip: ending panel `when: if the run did not find Pip` (no knockers: no spine scene names them); fix sample thin run; "one loss" then true.
  2 Pin: ending "Wren sets the pin. The eastern door swings open."
  3 Building: house raised one thing an act (lines in a1/a2/a3.house; table in 6.2); 13 names wall/light/forge: drystone wall, lampstone, pail of daylight, whetstone; bench torch->lampstone, furnace->whetstone.
  4 Crafting: Keld makes edges/lights/props from ore/lampstone/slate; rule T3's, no recipe.
  5 Night: one night above for whole run; table of each act's dark, what it does, its light, what a spent light does.
  6 Hints: a3.call (spine), a3.dew, a3.warm (pool) -> before statement 3,4,5.
  7 game.json `hook`: manifest parser rejects unknown keys -> add optional `hook` to packages/core/src/manifest.ts (gameplay lane, not guarded) + test; ask T2-stop-page to harness.
- Late notes reread at this append: LN1..LN14, no new rows.
- Done in code: manifest `hook` (core src + test), game.json hook, bible (a1/a2/a3.house lines, a3.call hint, a3.dew/a3.warm hints, a3.end pin + Pip panel), test/threads.test.ts (2 tests). Both thread tests fail on r1's bible (friend unaccounted; hints 3,4,2); hook tests fail on old parser. Restored and confirmed byte-equal.
- Next: stage gate to scratch runs, then synthesis.md edits, ask, report.
- Late notes reread: LN1..LN14, no new rows.
- Gate (scratch runs): 13/13 pass; all 15 rules 0 findings; hints 3,4,8 (before statement 3,4,5); kit 272/728 unchanged; refrains 317 sentences 0. tsc delve+core clean; core+lint+new tests 353 pass.
- Names searched: "lampstone" no game item (glowstone is the founder's, owned; ours is pale quartz, not a ceiling block); "drystone" is a Vintage Story block but a plain English term, not on its owned row. Whetstone, workbench, larder: plain words.
- Next: synthesis.md edits.
- Late notes reread: LN1..LN14, no new rows.
- synthesis.md revised: header, 1 (verbs incl. build/craft; Pip comes home), 2 (hook's home), 4 (Pip acts; one loss true), 5.1 lampstone, 5.3 (one night above; per-act dark/light table), 6.2 (raise table, what Keld makes), 6.3, 6.4 (build row), 7.1-7.3 rows from bible, 7.5 hints, 7.6 runs, 8 ending, 9 (Spire 8, founder 5, 6), 10 names, 11 rows, 12, 13 (T3 built things table; A3; harness).
- Ask T2-stop-page appended to asks.jsonl (to harness).
- Tests rerun: delve + core 361 pass.
- Next: report. Late notes reread: LN1..LN14.
- Report written: results/T2/r2/p0/revise.md. Final late-notes read: LN1..LN14. Finishing.
