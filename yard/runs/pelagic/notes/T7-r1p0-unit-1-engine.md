# T7 r1 p0 unit-1-engine: notes

Unit "engine" of the architect's plan. Paths: client/engine.tsx, client/turn.tsx, client/slice.tsx,
client/test/engine.test.tsx, client/test/turn.test.tsx (client/ = yard/games/pelagic/client/).

## Log

- 2026-12-20: started. Read worker.md, the brief, the architect's report, late-notes.md (LN2001 to LN2091, 91 rows).
  No notes before this one.
- Wrote client/turn.tsx, client/engine.tsx, client/slice.tsx. tsc clean on my files (other units' files in flux).
- Found: shape.tsx `PgAction`'s client branch `{ t: "client" } & ClientKey` is `never` (both name `t`). Worked round with
  one cast pair in engine.tsx (`clientAction`, `clientOf`); the integrator's fix: `{ t: "client"; key: ClientKey }`.
- Found: the shell's reader (node/replay.ts) refuses any key not in `legal`, so a drag's key must be listed:
  legal lists each shut ring's Eat and guards (drag gestures), and the open ring's every order.
- Probe: greedy and random bots through `route`, 3 seeds each: every routed key legal and taken (1197 keys greedy).
- Outcome built from one core forecastTurn + planOf (endTurnPlan's own pieces), plus the hunter's hp events.
- Fixed turn.test's ring check (a ring not offered holds only the standing order); 23/23 pass, about 14 s; tsc clean on my
  five files. Report at run/results/T7/r1/p0/unit-1-engine.md. Late notes re-read: 91 rows, LN2001 to LN2091.
