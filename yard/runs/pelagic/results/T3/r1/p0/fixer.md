# T3 r1 p0, the fixer: the hand's limit, built on members that do it

Seat `fixer` of the mechanic stage for `pelagic`, round 1, 2026-12-19. The referee (`run/results/T3/r1/p0/referee.md`)
found one fault against the gate's own words, G1. It is mended in `docs/yard/pelagic/mechanic/synthesis.md`, with a
test in `yard/games/pelagic/test/mechanic.test.ts`. Nothing else was taken: the referee's T1 to T15 are tuning for
later stages and its eight readings are the owner's.

## G1: the hand's limit was written against two members that do not do it

**The fault.** The document said "above eight cards (seven from Act 3) the extra are spent" at the turn's end (3.2 step
6g, promise 3) and built it as "`economy.handCap`, eight, and seven from Act 3 through `rulesAt`" (section 6). Core's
`drawCards` stops a draw at `handCap` and never spends a card, so a hand was never above eight and promise 3's test
("a hand of ten at a turn's end") could not be staged. `rulesAt` takes the game and not the run, so it cannot know the
act.

**The mend: the referee's second way.** `economy.handCap` stays 10, the chassis's own. `fall`'s `turnEnd` spends the
extra with core's `toDiscard`, reading the act from `run.act`. Which cards go: the ones Maren picks, named in the
turn's payload as `;spend:<card>.<card>`, and then the newest (the rightmost in the hand) for any not named.

Why this way and not a `draw` member that reads the act:

- It is Magic's shape: at the end of your turn you spend down to the limit, and you pick (LN2003).
- It holds seven from Act 3 for every way a card arrives. A `draw` member sets only the turn's draw. A trick's draw
  (Feel Around) still runs to `handCap`, so with a cap of eight, an Act 3 hand could still reach eight.
- It needs no change under core or mechanics (LN2057b). `drawCards`, `toDiscard` and `RunState.act` are used as they
  stand.
- `fall`'s `turnEnd` runs before the hunt's turn (`engine/turn.ts`). So the turn search's leaf, read after the hunt's
  turn and before the next draw, sees the trimmed hand.

**Where it changed**, all in `docs/yard/pelagic/mechanic/synthesis.md`:

| Place | Now |
|---|---|
| 3.2 step 2 | A draw, the turn's or a card's, draws nothing while ten cards are in the hand. |
| 3.2 step 5 | With more cards than the limit, choose which are spent; the hand marks them, the newest until you pick others. |
| 3.2 step 6 | The hand heads step 6: above eight (seven from Act 3), the extra are spent, the ones picked and then the newest. Old 6g is gone. Steps a to f keep their letters, so the referee's "6a" and "6f" still name the same steps. Nothing in a to f touches the hand. |
| 3.5, the hand's row | Magic: discard down to seven at the end of your turn, your pick. Pelagic: spent down to eight, then seven, her pick; a draw at ten draws nothing. |
| 6, Where things live | `handCap` is 10 and is not the limit. `fall`'s `turnEnd` spends the extra with `toDiscard` against eight, or seven when `run.act` is 3 or more. `rulesAt` sets no number. |
| 6, the payload | `;spend:` and the picked cards; the newest fill any extra the payload does not name. |
| 6.1 `writes` | `["fall", "hand"]`, with `toDiscard` among the verbs. |
| 6.1 `hooks.turnEnd` | first the hand, then 6a to 6e. |
| 6.1 `endTurn` | `menu` names the newest in `;spend:`; `problem` refuses a card not in the hand or more cards than the extra; `cards` gives the spent cards so the hand marks them; `forecast` shows them; `search.seeds` name no spend. |
| 14.2, promise 3 | The rule as above. Its test now covers a hand of ten in Act 1 (two spent) and Act 3 (three), the same with two cards named, and Feel Around played from a hand of ten (draws one). |
| 15.5 | The simulation never played seven from Act 3: `playFight` in the synthesis seat's `sim.mjs` spends the newest above eight after every round, in every act, with no pick. |
| 16, decision 17 | The choice, the other way (`handCap` at eight and a `draw` member), the evidence, and how to overrule. |

Rule 6g, promise 3 and section 6 now say one thing.

**The test.** `yard/games/pelagic/test/mechanic.test.ts`, six tests:

- *The hand's limit says one thing*: the turn's step 6, promise 3, section 6 and 6.1's `turnEnd` row give the same
  limit, the later limit, and the act it starts from. The build spends with `toDiscard` and sets no number through
  `rulesAt`. The `handCap` it names stands above the limit.
- *The build's members on core's engine*: a fight of the scaffold pack under the document's `handCap` stages a hand of
  ten, and a draw at the cap draws nothing. With `toDiscard`, a hand of ten is spent down to the limit at a turn's end,
  newest first, in Act 1 and in Act 3. Core's real `drawCards`, `toDiscard` and `run.act` are used; the spend itself
  is a stand-in until T4 writes `fall`.

Measured: on the mended document, 6 pass. On the document before the mend, all 6 fail. On the mended document with
`handCap` set back to 8, 4 fail. In those 4, core's draw stops at eight and no hand of ten can be staged, which is G1
itself. `tsc -p games/pelagic/tsconfig.json` is clean, and `vitest run games/pelagic/test/` passes 42 of 42.

## The gate, part by part

The gate's words are T3's `gate` in `yard/harness/graph.ts`. No check is registered, so this is read by hand.

| Part | What was done | Where |
|---|---|---|
| The module's contract fits | The referee read every member against `docs/yard/harness/X4-contract.md` and the code. All fit except the hand's limit, G1. G1 is mended above on members that exist and do what is written: `handCap` and `drawCards` for the cap, `turnEnd` and `toDiscard` for the spend, `run.act` for the act. `fall`'s `writes` now names the hand. | section 6, 6.1; the test |
| Three or more growth systems | Six (sources, the floor, grown, the deck, practice, keepsakes), each with how it grows and what it multiplies with. The referee: holds. Unchanged. | section 7; 14.1 |
| The risk module writes none of the defining module's state | `ink` writes `["ink"]`, a status on Maren, a flagged hit and hits on kin. The referee: holds. The mend adds `"hand"` to `fall`'s writes and nothing to `ink`'s. | section 5; 6.2 |

## Shrinks

None. No tracked file was shrunk.

## Late notes

Read at the start, at each append to `run/notes/T3-r1p0-fixer.md`, and before finishing: 65 rows, LN2001 to LN2065.
The file did not change while this seat worked. The result lists each row.

## Done

- G1 mended in the document. Rule 6g, promise 3 and section 6 say one rule, on members core has today.
- A regression test that fails on the document before the mend, and on a cap at the limit.
- The simulation's untested Act 3 limit recorded in 15.5.

## Open

None of this seat's.

## Left

- The referee's T1 to T15 (tuning for T4, T5 and A3) and its eight readings for the owner. None was taken.
- Ask `T3-hand-kept` stays open in `run/asks.jsonl`, as the referee left it. Its text builds the cap draft-1's way
  (`handCap` refusing draws), it is marked "only if draft-1 is picked", and the document says it is not needed.
- T4 writes the spend in `fall`'s `turnEnd`; the test plays core's members with a stand-in spend until then.
- T7 builds the gesture that picks cards to spend. `fall`'s `endTurn.cards` gives the screen the payload's cards to
  mark.
