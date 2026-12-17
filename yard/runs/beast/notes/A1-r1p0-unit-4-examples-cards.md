# A1 r1 p0 unit-4-examples-cards: notes

- Started. Lane is yard-trunk-lanes/harness (branch yard/beast/A1). Late notes read: 129 rows; A1-placed rows LN39, LN125, LN161 are the architect's/story's.
- Scratch probe written (scratch probe.ts: runs CARD_EXAMPLES through core runExample, dumps state per action). First six examples (hand-five, played-stays-out, kept-alone, first-hand, first-hand-shuffle, put-back) pass; put-back needed its second shuffle stated.
- Finding to carry: put-back-twice as the architect wrote it ("the second put-back sits on the first") cannot be played: Read Me the Rules draws before it puts back, so a second one draws the first's put-back. Write the example as played; report for the rules unit (stack.second-use fails for cage.put-back).
- kept-alone shows the kept cards alone cage a thing (bars, calm, Fright); Nan's refusal itself is pack.test.ts promise 14 (no encounter example reaches the shop).
- The rules unit mended the put-back draw first (mechanics/cage/port.ts drawBelowPutBack, test/put-back.test.ts): put-back-twice now plays as the architect wrote (second put-back on top of the first, next hand opens on both). Example rewritten to that.
- 18 of 19 examples pass in scratch (probe.ts). Worked example: the reference player (expert: T2, boss by C3 4,6,4) plays synthesis 11's room and deck on the pack, Regular, dev seed 1,000,024 (dev[3], the doc's own seed): five turns, ends at 33 of 70, a cell of two (turn 2) and one (turn 5). Print in scratch worked-dev3-regular.txt.
- All 19 examples written in yard/games/beast/examples/cards.ts and pass (scratch probe; test/examples.test.ts 57 + rules-file.test.ts green; beast tsc clean on my file; end-said.test.ts, a neighbour's, has tsc errors).
- Titles plain, no ids or document names (WORDS.md rule 7), no trailing periods (delve's form).
- Synthesis section 11 printed again from the worked example (A1 r1, 2026-12-17). Ask T7-example-stale closed with `pnpm yard ask --answer`.
- Late notes re-read: 129 rows, none added.
