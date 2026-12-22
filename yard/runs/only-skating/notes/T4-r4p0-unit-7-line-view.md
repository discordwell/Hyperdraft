# T4 r4 p0 unit-7-line-view: notes

- Started. Lane: yard-trunk-lanes/only-skating/gameplay. Paths: mechanics/line/{value,counts,observe}.ts, test/{value,counts,observe}.test.ts.
- Read: brief, worker.md, architect report, synthesis (2, 4, 7, 9, 11), X4 contract (value, progress, counts, runWorth), core CountDef, forecastTurn, eval.ts leaf, the last round's value/counts/observe, late notes (230 rows, LN257 to LN658; T4-placed: LN344, LN345, LN495, LN547-550, LN634, LN649-653).
- Siblings are stubs at 06:30. Writing against the fixed signatures; tests run when line-bar, line-ride and feats land.
- Plan: ride/land prices on a copy of the real turn (cloneState, redrawPiles SCREEN_SEED, hp unhurt, hidden intents nulled, endTurnThroughEnemyTurn, then startPlayerTurn) so the price is what happens by construction (promise 4); decay named by bar.ts decayOf on the copy after their turn.
- Open asks to gameplay: T7-penance-sum (view carries tricksThisTurn) is filled by observe.ts here.
- 06:55 wrote observe.ts (view, landPrice from landingOf + settle, ridePrice from a copy through her next turn start, counter, narrate, tell, amountNow), counts.ts (nine counts; claims at the engine gates; signature hurt claimed for grind/hands/flip), value.ts (value from the next hand over a fresh line; dueAtStart; lineWonValue; progress; cardWorth; relicWorth). tsc clean on my three files.
- Contract change to name: index.ts wires `wonValue: lineWonValue` (line ends with the fight).
- 06:50 siblings landed (line-bar, line-ride, feats, debt). test/observe.test.ts: 19 pass (promise 3 on 7.1, the 720 and signature, plain after spin, 7.3 bill, marks; promise 4 on 7.1, 7.2 wipe-out, 7.3 Dead Hang twice, held landing, empty End turn, Death Grip, refused; break: ride price without decay caught by promise 4; promise 22 through the engine; view, narrate, tell). Land sum words follow the synthesis: "14 × 4 = 56, a 720. Signature line, a fifth more: 67."
- Late notes re-read: 230 rows, LN658 last, unchanged.
- 06:53 test/value.test.ts: 20 pass (value pure and finite on walks; terms: plain line, spin kept, wipe-out, Grip, held, Last Rail Block, closing growth; dueAtStart equals the real turn start on walks; behaviour: t2 rides the 540 under cover with value, lands without; ride share 1 of 56 in the fixture fights (720s land at once); promise 40 on walks, a mend, an arrival; parts and cards worth; breaks: value 0, value that writes (mechanic.contract), progress that falls (example and mechanic.contract)).
- 07:00 test/counts.test.ts: 17 pass (nine counts, sentences, mechanics, empties, lands; read equals the view; set reads back; sources in play; each claimed move shown by sim movesOf at its gate). Found: a lone flip save shows no event of its own (decayed n is a count), so the reading parts only on counts and places it at turn-end; claim shown on Four Under. Proposed: decayed n = packBar(takes) (integrator, ride.ts).
- Gate in the lane: pnpm yard check --stage T4: all 10 pass (verdicts in the game scratch). mechanic.contract passes.
- My tests beside line-ride's: 8 files, 100 pass.
- Late notes re-read: 230 rows, LN658 last, unchanged. Writing the report.
- 07:05 report written: run/results/T4/r4/p0/unit-7-line-view.md. Late notes re-read before finishing: 230 rows, LN658 last, unchanged.
