# T3 r1 p0 fixer: notes

## 2026-12-19, start

- Lane: the gameplay lane of pelagic (from `pnpm yard stage where T3 --game pelagic`). Scratch from `pnpm yard stage scratch`.
- Late notes read at start: 65 rows, LN2001 to LN2065.
- Referee's gate findings: one, G1 (the hand's limit written against `economy.handCap` and `rulesAt`, which do not
  spend cards at the turn's end nor know the act). Everything else in its report is tuning (T1 to T15) or the owner's.
- Plan: read the synthesis' 3.2 step 6g, promise 3, section 6; read the engine's `handCap` and the `fall` module's
  members; choose one of the referee's two mends; make rule 6g, promise 3 and section 6 say one thing; add a test that
  fails without the mend.

## 2026-12-19, the choice for G1

- Read: core `drawCards` and `toHandOrDiscard` stop at `economy.handCap` and never spend; `rulesAt(game)` words rules
  and sees no run; `RunState.act` is the act; `fall`'s `turnEnd` runs before `discardHandAtEndOfTurn` and the hunt's
  turn (`engine/turn.ts`), and the turn search values the leaf after the hunt's turn, before the next draw.
- The synthesis seat's simulation (`sim.mjs` `playFight`) trims the hand above eight after each round, the newest
  first, in every act: it never played seven from Act 3.
- Chosen: the referee's second mend. `handCap` stays 10 (the chassis's); `fall`'s `turnEnd` spends the extra first,
  Maren's pick named in the payload (`;spend:`), the newest for any not named. Reasons: it is Magic's own shape (discard
  at the turn's end, your pick; LN2003); it holds seven from Act 3 for every draw, where a `draw` member governs only
  the turn's draw and a trick could still fill to `handCap`; no core change (LN2057b); the turn search's leaf sees the
  trimmed hand.
- The step moves from 6g to the head of step 6, before 6a, so letters a to f (cited by the referee's T1, T2) keep
  their meaning. Nothing in 6a to 6f touches the hand.
- Late notes re-read: unchanged, 65 rows.

## 2026-12-19, the mend and its test

- `docs/yard/pelagic/mechanic/synthesis.md`: 3.2 steps 2, 5 and 6 (6g gone, the hand now heads step 6); 3.5's row;
  section 6's "Where things live" and the payload's `;spend:`; 6.1's `writes`, `hooks.turnEnd`, `endTurn`; promise 3;
  15.5 (the simulation never played seven); decision 17. Copy before the mend in this seat's scratch.
- Test: `yard/games/pelagic/test/mechanic.test.ts`, six tests. Mended: 6 pass. The document before the mend: 6 fail.
  The mended document with `handCap` at 8: 4 fail, the engine's draw stopping at eight (the referee's G1 itself).
- `tsc -p games/pelagic/tsconfig.json`: clean. `vitest run games/pelagic/test/`: 42 pass.
- Late notes re-read: 65 rows, unchanged.

## 2026-12-19, finish

- Report written: `run/results/T3/r1/p0/fixer.md`. Late notes read before finishing: 65 rows, unchanged.
