# T4 r1 p0 unit-2-line-ride notes

Unit `line-ride`: paths `mechanics/line/ride.ts`, `test/ride.test.ts` (under yard/games/only-skating in the gameplay lane).
Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/only-skating/gameplay
Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/only-skating/scratch/T4/r1/p0/unit-2-line-ride

- Read worker.md, brief, architect report, late notes (50 rows LN257..LN361 at first read).
- Wrote mechanics/line/ride.ts (ride, lineTurnStart, lineBeforeBlock, bail; exports riding, closingFor, unwound, KEPT_*). tsc clean.
- Decisions: closing stacks SET to closing*ridden (newcomers catch up, also synced at turn start); Roped NOT ended at turn start
  (contract header says so but that kills every rope: rope is set in their turn for her next; sim7 ends it at her turn end) ->
  integrator: payload.ts lineTurnEnd ends Roped beside Whistled. Marble saves any first bail incl. a cue (only after Hold is gone, as sim7).
  Wire Pads keeps floor(count/3) as one plain trick (uid 0, key wire_pads), line fresh (ridden 0) so no second bail that turn.
  Example cost via core loseHp (same total as sim7 for a non-cue bail). Grip pass = amount - floor(amount/3). windUps kept across a ride.
- Late notes re-read at this append: still 50 rows LN257..LN361.
- Wrote test/ride.test.ts: promises 7, 8, 9, 10, 21, 30 (Ridden half), Marble, Wire Pads; four breaks (each example run on a planted line, toThrow(/expected /)).
  Own foes/cases added to the fixture game (hits 7 / 9 / 3 / a wall). Scratch tsconfig typechecks it clean.
- Siblings landed fixture.ts (exports fixture, withLine, FX...), state/payload/foes/cardop/landing/value/words; foes.ts uses my riding()/bail(es,s,by),
  value.ts unwound(), counts/observe closingFor(). Keep these exports stable.
- line-turn's lineTurnEnd now ends Roped beside Whistled (read my header): Roped issue closed.
- Pre-join run with observe.ts mocked (scratch run/observe-mock.test.ts): 12/12 pass; each break fails at its intended assertion
  (bailed on landed line; hold 1 kept; half 3 not 2; hits base not +closing).
- Promise 8 lesson: the shown hit is the forecast's; uncovered, the first foe's hit bails the copy's line and the second foe shows its plain hit, so read shown under cover.
- Open note: cue's words "only Hold saves it" (foes.ts) vs Marble saving the first bail incl. a cue -> ask integrator to drop "only Hold saves it".
- Late notes re-read: 50 rows, unchanged.
- line-foes' header asks lineBeforeBlock to call takeLoot(es, hit, pass): done (lineStep then takeLoot). Test: loot after the step.
- Found: foes.ts lineEnemyOp.apply calls settleFoes after every op while landedOn still holds her landing -> a grab by the foe she
  landed on is freed at once (grab dead after each landing on the grabber). Not my path. One-line fix verified in scratch
  (settleFoes frees by landing only when es.enc.phase === "player") + my turn start now resets landedOn BEFORE settleFoes.
  Regression test "a grab put on her..." fails in the lane until foes.ts is fixed; break test for my order added.
- Added example-cost, cue, Wire Pads screen-name tests. Lane run: 16/17 (only the grab test fails, on foes.ts). Scratch with fix: 17/17.
- Gate check cannot load the pack: keys.ts fight("a1-knees") -> invalid CaseId (pack/contract, integrator's).
- Late notes re-read: 50 rows, unchanged. Next: report + result.
- Report written; final late-notes read 50 rows.
