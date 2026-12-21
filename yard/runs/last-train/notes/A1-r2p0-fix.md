# A1 r2 p0 fix notes

- Start. Read worker.md, brief, verdicts/A1.json, late-notes.md (70 rows, LN209..LN686), r1 fixer report and notes.
- Lane: yard-trunk-lanes/last-train/gameplay, head c82cd2813 (trunk merged after checkpoint 1b63f0f59), tree clean.
- The gate's one fault: fights.every-fight-ends, fights.soft-lock, a2_town, first-time player's run seed 1000171,
  fight 135, from turn 2 (LN154). r1 left it open on ask A1-plant-two-deep (still open).
- Reproduced at the lane head (scratch probes/trap1.ts, 13 s): soft lock. Replay (probes/town.ts): on turn 2 the
  measuring player lays both Headbutts as cars (and both Cinders); their hits land on the Town's models for the rest
  of the fight and the Town stays at 83 for four turns. From the start it plays Headbutts at the Town and wins.
- Cause: the train's own leaf value (games/last-train/mechanics/train/value.ts playRuns/runsWorth) credits the runs'
  future hits on the Town's models, which the Town replaces (dry port addFoe builds nothing, so the copy chews through
  the models and reaches the Town). T5 r2's townModels gave back the leaf's charge for a model's health but left the
  runs' credit. Mend: replacedOf(foes); in the copy a model has health that never runs out and its hits are not
  tallied; the hand's hits pass a model to its Town; the Block share prices the Town's health only.
- With the mend: seed 1000171 reads "none" (the strongest player and the 5x player both win from turn 2, 14 turns).
  Exact replica state (deck, fittings, Berth, hp 71, forced order) built in a test: before, the measuring player
  lays 1@1,2@2,12@4,11@5; after, plays both Headbutts at the Town and lays the Cinders on 1 and 2.
- Late notes re-read: unchanged (70 rows, LN686 newest).
- Correction: late-notes.md holds 67 rows (LN209..LN686), not 70.
- Tests added (games/last-train/test/value.test.ts): fake-fight "while the Company Town stands, the runs' hits on its
  models take nothing; with no model, the Town takes them" and engine "the Company Town's turn 2 of dev seed
  1000171's first-time player: the measuring player plays both Headbutts at the Town and lays neither". Both red on
  HEAD's value.ts (24 dealt; lays 1@1,2@2), green with the mend.
- First-timer arm, 30 dev runs, the gate's players (probes/traps30.ts): 0 soft locks, 10 lost, 20 won from there
  (r1 lane: 1 soft lock, 10 lost, 19 won). Out: scratch probes/traps30-fixed.out.
- Town A/B running (probes/townab.ts, 120 Town fights from their start, starter + Ear Tag + 3..7 pool cards, Hard).
- Mend refined: a model keeps its own health in the copy; a run's hit that fells it is tallied as felled (FOE_ALIVE,
  as for any foe the next run fells) and it stands again with health that never runs out; the hand's hits pass a model
  to its Town (handHit read aimOf, so the hand chewed through the models and then the train's hits reached the Town).
  Unit test widened; each part checked red by undoing it in place.
- In lane: tsc clean on games/last-train; mechanic.contract, engine.promise-examples (24), engine.text-from-data (63),
  engine.player-text-words (238), content.owner-numbers, page.every-card-renders, page.says-true pass. seed 1000171:
  none (won from turn 2 by both players, 14 turns). Rerunning the game tests, the first-timer arm and the Town A/B on
  the final code.
- Late notes re-read: 67 rows, unchanged.
- Town A/B on the final code (probes/townab.ts, 120 Town fights from their start, same decks both arms): HEAD's value
  won 82 (68%), lost 38, 13.9 turns, 23.0 health when won; the mend won 108 (90%), lost 12, 11.8 turns, 32.5 health.
  HEAD's 68% matches T5 r2's 64-69%: the Town's 75 health was fitted to the misread. Data for A3/A6; not retuned here.
- First-timer arm on the final code: 0 soft locks, 10 lost, 20 won from there (probes/traps30-fixed2.out).
- Game tests on the final code: 30 files, 518 tests pass (scratch game-tests2.log).
- The trunk merge (c82cd2813) broke the client's types: core StopDoes gained `event`, so client/chart.tsx mapGlyphs
  lacks a return (TS2366), and economy.gold is now `Gold` (number or range), so client/test/chart.test.tsx line 191
  does arithmetic on it (TS2362/2365). Mended: an event stop draws the chart's plain stop glyph ("on"); the test
  narrows the boss's gold to a number. Both client typechecks clean; client suite running (scratch client-tests.log).
- Client suite (scratch client-tests.log): 257 of 258. The failure: client/test/art.test.tsx "gives every person of
  the pack a bust to paint" (yokemate). Bright speaks in row scene a2-late, so content/seams.ts PEOPLE (A1 r1) holds
  him; the art tables (graphics lane) have no words for him; the test came with the trunk merge (G1 r3). Ask
  A1-bright-bust filed to graphics (run/asks.jsonl).
- Report drafted at run/results/A1/r2/p0/fix.md. sim:ends 40 runs (4 workers) running into scratch fight-ends-40.json.
- Late notes re-read: 67 rows, unchanged.
- sim:ends, 40 dev runs, the gate's player, on the lane (scratch fight-ends-40.json, 1465 s): 0 cannot end, 67 slow,
  2 the player's. The gate's reading on the same 40 seeds: 0, 68, 2. Town slow 14 (15 before), Town player's 1 (1).
  Among the Town's long fights, three seeds flip from won to lost (1000017, 1000234, 1000269) and two from lost to won
  (1000164, 1000262).
- Whole-run Town starts A/B (probes/towns.ts harvests each run's Town start; probes/replay.ts plays it; 29 starts from
  dev seeds 0..59): HEAD's value 26 won, the mend 25; where both won, mean health 46.4 (HEAD) vs 52.6 (mend). The flips
  are a heuristic player's in a long fight: e.g. 1000234's ash deck lays Ash Hopper on the rear flatcar under both.
  Harvesting 60..119 for a larger paired sample.
- Late notes re-read: 67 rows, unchanged.
- Whole-run Town starts A/B, final: 78 starts (dev seeds 0..119 that reach the Town): HEAD's value won 67, the mend 68;
  5 flip to lost and 6 to won; where both won, mean health 43.5 (HEAD) vs 48.5 (mend). Scratch probes/all-ab.txt.
  Net: whole runs even on wins and better on health; weak decks (the first-timer's kind) 68% -> 90%.
- Town not retuned: in whole runs its fell rate is unchanged by the mend. Data for A3 in the report.
- Report finalised. Late notes re-read before finishing: 67 rows, LN686 the newest, unchanged.
- Correction to the line on the Town's 75 health above: the whole-run sample shows the mend leaves the Town's fell rate
  in built decks as it was, so "fitted to the misread" holds only for thin decks.
