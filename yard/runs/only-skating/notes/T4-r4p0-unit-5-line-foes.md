# T4 r4 p0 unit-5-line-foes notes

Unit `line-foes`. Paths: `mechanics/line/foes.ts`, `test/foes.test.ts`, `test/helpers/foes.ts`.
Promises 39 and 42. Soft-lock states of 4.3. Teeming's `eat` as an intent move (LN651).

- Started. Read worker.md, brief, architect report.
- Late notes read: 230 rows, LN257 to LN658. Placed at T4 and touching foes: LN651 (Teeming eat by a move). LN352/LN648 are T5's.
- Wrote `mechanics/line/foes.ts` (tsc clean): all 13 words, hit words (cue, loot, lantern, oath, due-flip, due-hands; due-spin/grind null = debt's),
  intentHidden (seers while closing>0 and the line holds a card), foesAtTurnStart (let go, cue off, lantern/oath sizes),
  foesAtRide (cue size as hitBonus), plus two exports beyond the contract: `foesAtTurnEnd` (rope/whistle end; sand/mark after a landing)
  and `foesBeforeBlock` (loot). Integrator must wire them in payload.ts `lineTurnEnd` and ride.ts `lineBeforeBlock`.
- Statuses: `FOE_STATUSES` (strongbox, lantern, oath, cue) — the pack and the fixture state them; foesCheck names a missing one.
- Next: test/helpers/foes.ts (own test cards + foes over the fixture), test/foes.test.ts. Siblings are stubs at 06:31.
- 06:40 Wrote test/helpers/foes.ts (own test cards tk_*, test foes tf_*, fights tc_*; FOE_STATUSES added) and test/foes.test.ts
  (words, each word through the engine, promise 42, promise 39 with 4.3's plants + invariant, break, check). tsc clean on my
  three files. The 3 word tests pass; the engine tests wait on siblings (G is read lazily per block).
- 06:50 Siblings landed fast (line-bar, line-ride, debt-fight, feats built). line-ride already clears rope/whistle at turn end and
  sand/mark at a landing, and calls foesAtRide/foesAtTurnStart: dropped my foesAtTurnEnd. 29 of 32 foes tests pass.
  Waiting: loot through the engine (ride.ts lineBeforeBlock must call foesBeforeBlock), pack statuses (content/index.ts must
  state FOE_STATUSES; acts.test's Mummers/Oathless throw without it), promise 39 playOut (debt-hub observe not built).
- Loot words from T7-cold-words (1). Carried round 2's "intent shows what lands" example (hitsAsSaid) + its break.
- Late notes re-read: 230 rows, unchanged.
- 06:55 Pack now states FOE_STATUSES (pack unit). Added polish's break and carried round 2's promise-30 class as "what an
  intent shows is what lands" (fixture, test foes, pack: all pass). 35/36 foes tests pass; loot through the engine waits on
  ride.ts lineBeforeBlock calling foesBeforeBlock (also fails acts.test "the Levy"). Gate run once: no fault in my paths.
- Report written: run/results/T4/r4/p0/unit-5-line-foes.md. Late notes re-read before finishing: 230 rows, LN658 last.
