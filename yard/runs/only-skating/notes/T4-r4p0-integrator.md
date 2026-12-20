# T4 r4 p0 integrator notes

Lane: yard-trunk-lanes/only-skating/gameplay at 16dda6b27. All fifteen units' work is uncommitted in the lane at start.

## Log

- Read the brief, worker rules, the architect's report. Started notes.
- Read all 15 unit reports. Late notes: 230 rows, LN257 to LN658.
- Checkpoints: contract 44ba55097 (+ reasons 0e741483e for forks.json), core 557918868, line-bar 50ffc5388, line-ride 4cb2b52e4,
  feats d9f3f9711, line-foes 40bee2439, line-words 5c1c0dc4d, line-view 4ec909431, debt-fight b7e4def1f (+ reasons 0cdc12318
  for breath.test.ts), debt-hub ee650c556, pool e229f3f1a, pack b12fe2de3, acts af37e64cd, forks 7aa1bd0a1, client 49b7b5ae3,
  docs 324e4f6db, reasons f8b52bf75 (probes-t5*). Tree clean after.
- pnpm game (4 workers) started: every tsc clean, client suite 253 pass; fast tests waiting on the worker lock.
- Loop 1 (7 min): all tsc clean; fast tests 5 fail: 7.1 counter words (pack open 1), promise 52 title not read by
  promises.test (title "promise 52 (codex):"), and my mid-run edits (shared-worker module cache). intake bind test timed
  out under load, passed alone.
- Integrator fixes so far (uncommitted): counter names a kind only when no other would do (feats.ts Settlement.kind;
  7.1's page words now hold); Velvet "stands at 0" on the Land button (landing.ts standsAt); line wonValue wired;
  featsInput reads the debt's standing list (debt asLanded dropped); run.close answers offers passed (answerPassed was
  never called), DebtRun.offers carries stop, DEBT_EV.refused; endTurn helper defaults to ride; promise 52 title.
- Promise 24's sweep (hub.test, tag sweep): the run policy takes 0 of its offers over 20 seeds: open finding (unit
  debt-hub open 1): decks hold almost no symbols at the offers, so the weighing refuses.
- Checkpoints by the integrator: join fixes 200c7ee48, keys names gold f0ba36cb4 (keys mctwist, caballerial,
  grinders_due, death_grip renamed to their cards' names; five foe names searched; the board says a gold range),
  page 774cedbf9, cost less 0b51a92dc (core Mechanic.costLess; Up the Sleeve works).
- Loop 2 at f0ba36cb4: ok in 363 s (delve's game.test timed out under load, passed alone). Gate at f0ba36cb4: 10 of 10
  pass. Soak (game.soak.test.ts, 1 worker): 11 of 11.
- Asks answered: T3-most-health, T3-coin-shop, T7-penance-sum, T7-ridden-forecast, T7-foe-words, T7-part-words,
  T7-home-order, T7-act-seams, T4-cost-less. Left open: T7-act3-ending (T2-fourth-act), T7-cold-words (parts 2, 4, 5),
  T7-story-ids (renames not done).
- Late notes re-read: 230 rows, unchanged.
- Loop 3 at 0b51a92dc started.
- Loop 3 at 0b51a92dc: ok in 752 s, 8,069 tests in 529 files pass. Page note b868ad39d. Gate at b868ad39d: 10 of 10.
- Report written: run/results/T4/r4/p0/integrator.md. Late notes re-read before finishing: 230 rows, unchanged.
- Filed ask T4-wiki-gold (to words). Final late-notes read: 230 rows.
