# tune-rules: rulings 16 to 29 built, and the expert's Act 1 baseline for the retuning

Task (2026-12-04, retuning step 1): build the maintainer's rulings 16 to 29 (`design-v2/rulings.md`) at their causes,
each with its test, its rule sentence (number kept), the wiki regenerated and the observation, forecast and text game
telling the truth; ruling 17's instrument; refit the run policy properly after 16, 22 and 23; the expert's Act 1 on
300 dev seeds as the next steps' baseline. Labels: measured, inferred, guess.

## Progress

- (start, base 750a40dd) Read worker.md, README, BRIEF 5.2 to 5.4, rulings 1 to 29 (copied the main line's newer
  rulings.md over this branch's: it had 1 to 15 only), game2-check.md and game2-players.notes.md to their ends,
  act1-rulings.md, bots-check.md, the bible's rules 1 to 161.
- Heavy jobs run from snapshots in the session scratchpad (`tr/snap.sh NAME [REV]`: a copy of yard/ with node_modules
  linked), so editing never changes what a running pool imports. Pairing of two sim:fights outputs: `tr/scripts/pair.ts`.

## Ruling 16: held symbols only while the open beat has only a Defeat left (built)

- Engine: `place.ts holdsNow` (the beat open as a placement starts has an unfilled step and none takes symbols; steps
  that fill at once are passed over as rule 33 passes them), read once at the start of `spend.ts placePool` and passed to
  every re-plan (`planPlacementDetail(..., hold)`), so a spend that fills a symbol step holds nothing even when rule 33
  carries its rest into a Defeat-only beat ("on a turn when no open step takes any symbol at all", "nothing else").
  On a placement that does not hold, the held stay as they were and the whole rest is lost.
- Rule 28: "Symbols no open step takes are lost, except when the open beat had only a Defeat left before they were
  placed: then they are held for later steps, up to what those still need, and placed when the next beat opens."
  Section 7's lines A, A2 and B rewritten from the engine (A: the lens is lost; A2: both lost and the Floor's wild calms
  her; B: the key is lost); line C, the one taken, and the executable example unchanged.
- Tests changed to the new rule and new ones (each fails on the old engine): place.test (unit cases, the brute-force
  oracle now holds only when the starting beat is Defeat-only), case-track (cellar line A, Defeat-first holding, the
  Floor now filling in where symbols are lost, held still stopping the Floor behind a Defeat), verify/case and cellar.
- Measured, the expert (the same sim, base 750a40dd snapshot against this change), dev[0..300) paired:
  - act damage 14.7 -> 15.0, +0.3 [-0.5, 1.1]; won 300/300 both.
  - ordinary (2,091 fights): HP 0.6 -> 0.6 (paired per run -0.0 [-0.3, 0.2]); clean 85% -> 84%; mean turns 2.8 -> 2.9
    (per case +0.0 to +0.3, e.g. the wine cellar +0.3 [0.3, 0.4], Her Room and Fulton +0.2); one-turn 2% -> 2%;
    turns that lose a spend 23% -> 30%.
  - the Jungle: 0.3 -> 0.3 HP, turns +0.2 [0.1, 0.2]; its spend-lost share 20% -> 28%.
  - boss: 10.2 -> 10.4 HP (+0.2 [-0.5, 1.0]), 9 turns; turns losing a spend 22% -> 36% (the vault 28% -> 42%).
  - elites (the same expert made to take every elite, `--run elite=1000`, dev[0..200)): 18.4 -> 17.8 HP (-1.1 [-3.0,
    0.8] a run), deaths 6 -> 5 of ~396; Big Sal 20.9 -> 20.7, Twelve Dollars 15.9 -> 14.9; spend lost 15% -> 17%.
  - Reading (inferred): at the expert ruling 16 moves almost nothing. The pre-load the check traced by hand (Tar Street,
    the Jungle, Big Sal's ledger) is not where the expert's ease comes from; its cases close in 3 turns whether or not it
    holds. The ruling removes a line, not the expert's margin. The cost shows as lost spends, mostly at the boss.
- The sim's held-symbol value (heldProgress 0.1, fitted under the old rule) re-probed under the new: running.

## Ruling 20: a trigger that changes nothing is not said (built)

- Census before (`tr/scripts/trig-census.ts`, 3,000 random encounters, two relics forced in each): 18 trigger kinds
  fired with nothing after them, worst Marked Deck 547 of 552, Fountain Pen 260/276, Hair of the Dog 180/192, Telephone
  Slug 178/197, Ward Boss's Card 126/141, Index Box 111/139, Master Plan 407/4,339, Union Card 80/1,156, Breath Mints
  50/649, Rainy Day Fund 46/1,380, Old Partner 40/489 and seven more.
- Engine (interpreter.ts): a trigger's `triggered` event and the state as it fired are kept beside its frame; when the
  frame finishes with the state unchanged, the event is taken back (`EventLog.retract`, implemented by the log that keeps
  the record and the truth tests' instrumented log). State, not events, is the test: Marked Deck, Fountain Pen, Telephone
  Slug and Train of Thought store a draw or energy for next turn (`delay` emits nothing), Old Partner's Fill waits in
  the spend's pool, Index Box sets the next play's Both: each changes something and is still said.
- Census after: no trigger kind fires with nothing changed; the six that fire with no event after them are those
  silent state changes. Hair of the Dog, Breath Mints at Drunk 0, Swizzle Stick with no enemy, Ward Boss's Card with no
  meter and the rest are no longer said.
- Tests: relics-a "ruling 20" (Hair of the Dog with and without a dead card, Breath Mints at 0 and 2, Swizzle Stick on an
  empty board, Fountain Pen's stored draw); protocol truth waves-said "Hair of the Dog ... says nothing of the relic".
