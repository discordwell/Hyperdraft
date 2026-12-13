# T4 r2 p0 unit-4-worth notes

- 2026-12-13: started. Lane yard-trunk-lanes/harness. Paths: mechanics/cage/value.ts, mechanics/cage/counts.ts,
  test/value.test.ts, test/counts.test.ts. Late notes read: LN6..LN256 (109 rows).
- Read: architect report, types.ts, stubs, core CountDef/CountMove, sim counts.ts, counts-explained/count-twice/core-share
  checks, X4 value sections, eval.ts leaf, sim.py value/leaf2, round 1 pen value + test. Late notes re-read: no new rows.
- Design (counts): fright = filled part of nerve (maxHp-hp), panic separate; set(fright<nerve) on a thing in the cage
  takes it out (a thing in the cage is at its nerve). push set through its panic part only (no state lever for base
  push): clamps at the base. hype/noise read 0 unless a card in the fight's deck names them (2.9: drawn once a card
  names it). counts.ts must not import index.ts (index calls cageCounts() at load: cycle/TDZ).
- Design (value): no inflated per-cell price (it makes a hold worth any health; sim.py needed HOLDK for the same);
  LN38 met by crediting a room that walked in after a clear (null-due waves that came: the routes stress refills).
- 01:25 value.ts written and typechecks; test/value.test.ts 11 pass on the cage fixture (siblings' rules/port/index
  landed 01:10). T2 behaviour: with value cages the last moth (wave fight), blind leaves it loose; holds short 1..5,
  bursts at 8+; plays Go Viral only with a Hype reader in the deck. counts.ts written (reads through the view for noise).
  Late notes re-read: no new rows.
- 01:35 Pack landed. Preview (scratch): mechanic.contract fails only on the dare's cleared (T4-cleared-stays, unit 6).
  content.count-twice passes. content.counts-explained (T5 band) fails Hype (the Tin's Hype stands with no reader in
  137 fights; view shows Hype when s.hype > 0), Cornered (raised and spent in one step: ask T4-count-same-step), noise
  (no maker found in a reader-less deck: ask T4-gated-makers), dare.dares (unit 6). bars' claim gained guards@turn-end
  (main move on greedy runs). Hype read through the view. Filed T4-count-same-step, T4-gated-makers.
- 01:40 Report written: run/results/T4/r2/p0/unit-4-worth.md. Tests 22 pass; tsc clean on my files. Late notes at
  last read: 109 rows, LN6..LN256, none new. Done.
