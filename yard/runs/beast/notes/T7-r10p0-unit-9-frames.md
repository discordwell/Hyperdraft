# T7 r10 p0: unit-9-frames notes

- Start. Read worker.md, the brief, the architect's report (frames unit: client/facts.tsx and five tests), late notes (115 rows, LN6 to LN383).
- Lane: yard-trunk-lanes/graphics, at 51f0d2431, client uncommitted (template copy + shape.tsx).
- Probes (scratch p1 to p9): a new run opens on its cold open with no scene (the call is the intro's). Seed 1 opens on the Hall Moths, first hand Surprise! x2, Put Up Bars x2, Duck: the cage moments (cells, held, shut, burst) all play from it.
- A greedy cage player (each card by the best end's worth; shut 1000 a head, burst -5000, hold -40 a health, hits past Block -20) wins Act 1 on seed 7 only (of 12), along a route through the shop, stores, a study, a rest, the eyes. The run is kept with side trips and fallbacks, as round 1's.
- Synthesis 11 on the real module: boss room, starter + Found You!, Steel Bars, Turn It Up, The Unboxing, Regular. Seed 4181 deals turns 1 to 3's hands as written (T4 differs); seed 524 turns 1 and 2. Numbers T1 and T2 match the text (push 8 vs 6, hold 4, Hype 3; 19, 30, 36 of 68, bars 12; health 65, 56).
- Decided: compose:eyes stays A Thousand Eyes (the name the references read); the example frames are the boss's (example:11), compose:boss the boss's first turn.
- Late notes re-read: 115 rows, LN6 to LN383, as at the start.
- Wrote client/facts.tsx (facts on the cage; script with 120 frames, 0.9 s, nothing missed) and client/test/facts.test.tsx (29 tests green on the engine unit's engine.tsx and turn.tsx as they landed).
- Found: a Rest stop with one way on goes straight into the next room, so a rest there is drawn over that page (the template's RestedOver): framed as `rested` with that page's tag; `rest` (page:rest over the plan) comes from a stop with more than one way on, by a side run when the run passes none (seed 7's run passes two of one way).
- Found: the chairs' first hand on seed 7 holds no aimed card: the staging frames take the first hand from the run's seed on that holds a Surprise!.
- Order fixed: a run page's own frame is pushed before the scene its row plays over it, so the first page:run frame is the plan bare (the resize sweep drags it).
- Running the template's frames, unclaimed, frame-claims and sweep-sample tests (slow: the sweep renders pages).
- Found and fixed (regression test in facts.test): while the hand waits on a choice, `turn` is null, so cards out this turn were counted in the discard pile and each pick moved them to played; the truth now gives neither count then, and `where` places no discard card then.
- Mirrored the fight unit's intent rules in `figures` (table.tsx `intentOf`): the cage chip on a thing every offered end shuts in, the chassis's arrivals as a call chip with its count.
- frame-claims.test (template's) planted its wrong claim on energy, which beast's facts do not give (no energy), so the claim was unread: planted on the cage's bars instead.
- Tests: facts (30), frames, unclaimed, frame-claims, sweep-sample green; full run of the six in the background.
- Late notes re-read: 115 rows, unchanged.
- Final: five test files, 36 tests green; report written. Late notes re-read before finishing: 115 rows.
