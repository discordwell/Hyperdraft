# T3 r1 p0, the confirm: the referee's gate finding, read again

Seat `confirm` of the mechanic stage for `pelagic`, round 1, 2026-12-19. Second reader of the referee's findings of
the gate's own words, after the fixer. Nothing was fixed here and no finding is added.

**The result.** The referee gave one finding of the gate's own words, G1 (its `found` item marked `of: "gate"`; every
other item carries `of: "tuning"` or `of: "owner"`). G1 is mended. Nothing is left open.

## The findings

| Finding | Worst | Verdict | Where | The test that holds it |
|---|---|---|---|---|
| G1. The hand's limit was written against two members that do not do it: `economy.handCap` stops a draw and spends nothing, and `rulesAt` knows no act. Mend one of two ways, and say which cards go. | 2 | **mended**, the referee's second way | `docs/yard/pelagic/mechanic/synthesis.md`: 3.2 steps 2, 5 and 6; 3.5's hand row; section 6, Where things live and the payload's `;spend:`; 6.1 `writes`, `hooks.turnEnd`, `endTurn`; 14.2 promise 3; 15.5; 16, decision 17 | `yard/games/pelagic/test/mechanic.test.ts`, six tests |

## G1, read against the document as it stands

- **One rule in every place.** The turn's step 6 (the hand now heads it; the old step g is gone), promise 3, section 6
  and 6.1's `turnEnd` row all say: above eight cards, seven from Act 3, the extra are spent at the turn's end. 3.5,
  the `kept` line of 14.1 and section 12 say the same. No line still says "through `rulesAt`" or puts the limit on
  `handCap`.
- **Which cards go.** Maren's pick, named in the payload as `;spend:` and marked on the hand (steps 5 and 6, the
  payload, 6.1 `endTurn`). The newest fill any extra the payload does not name.
- **The members do what is written.** Read in the lane's `yard/packages/core/src`:
  - `drawCards` stops at `economy.handCap` (`engine/zones.ts`), so a cap of 10 lets a hand stand above eight, and a
    draw at ten draws nothing (step 2).
  - `toDiscard` takes a card out of the hand and onto the spent pile (`engine/zones.ts`).
  - `RunState.act` is the act, 1 to 3 (`state.ts`). A module's `turnEnd` is given the fight's `EncSim`, which holds
    the run.
  - A module's `writes` may name the chassis part `"hand"` (`mechanic.ts`). Only `fall`'s list gains it; `ink`'s
    stays `["ink"]`, so the gate's third part is unchanged.
  - `runTurnEnd` runs before the hunt's turn (`engine/turn.ts`), as the document says.
- **What the simulation did not play** is now recorded in 15.5: the simulation spent the newest above eight in every
  act, with no pick, after the hunt's turn.

## What was run

Outputs are in this seat's scratch folder (`pnpm yard stage scratch T3 --game pelagic --round r1 --part p0 --seat
confirm`).

| Run | Result |
|---|---|
| `vitest run games/pelagic/test/mechanic.test.ts` on the document as it stands | 6 of 6 pass |
| A copy of the same test reading the document from a path, on the fixer's copy of the document before the mend | 6 of 6 fail |
| The same copy, on the document as it stands with `handCap` set to 8 | 4 fail: no hand of ten can be staged, which is G1 |
| `tsc -p games/pelagic/tsconfig.json` | clean |
| `vitest run games/pelagic/test/` | 42 of 42 pass |

The document as it stands differs from the fixer's saved copy after the mend in two lines of 3.2 (steps 5 and 6):
"choose which are spent" and "the ones picked", where the fixer's copy said "choose which go" and "the ones she
picked". The rule is the same, and the test passes on it.

## The gate, part by part

The gate's words are T3's `gate` in `yard/harness/graph.ts`, read by hand. This seat read only the part the referee
found failing.

| Part | What was done | Where |
|---|---|---|
| The module's contract fits | The referee found all members fit but the hand's limit (G1). G1 is mended on members core has today: `handCap` and `drawCards` for the cap, `turnEnd` and `toDiscard` for the spend, `run.act` for the act. | section 6, 6.1; the test |
| Three or more growth systems | The referee: holds. Not touched by the mend. | section 7; 14.1 |
| The risk module writes none of the defining module's state | The referee: holds. The mend adds `"hand"` to `fall`'s `writes` and nothing to `ink`'s. | section 5; 6.2 |

## Late notes

Read at the start, at each append to `run/notes/T3-r1p0-confirm.md`, and before finishing: 65 rows, LN2001 to
LN2065. The file did not change while this seat worked. The result lists each row.

## Done

- The referee's one gate finding, G1, read against the fixer's report, the document as it stands, and core's code.
- The fixer's test run, and shown to fail on the document before the mend and on a cap at the limit.

## Open

None.
