# T4 r1 p0 unit-4-value: notes

- Started. Lane: yard-trunk-lanes/last-train/gameplay. Scratch: yard-trunk-lanes/last-train/scratch/T4/r1/p0/unit-4-value.
- Paths: mechanics/train/value.ts, mechanics/train/counts.ts, test/value.test.ts, test/counts.test.ts.
- Late notes at start: LN209-225, LN275-280, LN284-290 (30 rows).
- Wrote value.ts: dry runs of the real run rules (runTrain, hear, settleFoes, aimOf) over a port that writes nothing; damage at FOE_HP capped by the foes' health; Block as the share of shown hits applied to the leaf's price of what is left; energy and draws as extra plays of the hand's mean card; boiler clause and run hp loss as costs; hooked cards under F6 run/flatcar arms at shop price (starter at removal price) times runWorth. Split runsWorth (pure over TrainCtx + Leaf) from trainValue (engine read).
- Wrote counts.ts: eight counts; "foes" source mapped to "turn"; free flatcars set by taking free ones from the back and renumbering; hook set through enemyOpApply "hook" / drop with Strength back.
- Late notes reread: unchanged (30 rows).
- Siblings' stubs all filled by now; next: tests.
- Probe (scratch probe1/probe2): the plain T2 (value removed or 0) already lays Shovel@1 Hammer@2 + plays Brace on section 9's turn 1 (ties at its leaf). So "plays them without" is false; discriminating behaviour moved to section 9's turn 2 (a car laid behind the Hammer to take the Drag: value yes, blind no) and Drag 2 on a full train (value highballs, blind no).
- Value changes from the probe: Drag past the next run is reduced once by free flatcars (3.7 "what is laid at the back is what sits out"); the hand spends the train's Heat (played spenders at their share of turns); Block share read on a steady copy (foes never fall), mean of next turn vs shown hits and a later turn vs typical hits, so a Brace behind the Hammer is not priced at 0.
- value.test.ts: 18 pass.
- Counts read in play (scratch reading.test.ts; readCounts greedy + first on 12 dev seeds, and greedy with heat/works/dining cards). Corrected claims: heat adds hurts@turn-end (play's commonest); drag does = costs@turn-start only (keeps/count 1 of 48 fights, 0 plain), loweredBy adds card (Open Her Up); free does = hurts + guards @turn-end (count never in plain runs); repeats does = hurts@card (run tally resets: no turn-start move); drawn does = hurts@turn-end + hurts@card; hook does = costs + hand @turn-end (copies part at the whistle), loweredBy none (its car goes with the count); built does = keeps + hurts @foes; hardest read only while the Devil stands, does = count@foes.
- Contradictions left for T5 (check's own `contradictions`): free's card source (no plain drafter takes Cut Loose), built shows nothing in plain play (move past the next turn start), hardest never met (no Devil reached). Filed ask T4-counts-reading to harness.
- counts.test.ts 12 pass; value.test.ts 18 pass. `pnpm yard check --stage T4 --game last-train` in the lane: all 10 pass (with siblings' work). belongs.py check on count words: no hits. trainValue ~41 us a leaf; T2 ~58 ms a turn.
- Late notes: 33 rows now (LN304, LN305, LN307 added: T2/T7, not mine).
- Final: late notes 33 rows; my tests 30 pass; report written.
- Late notes reread at the end: 36 rows (LN308-310 added; not mine). Report updated.
