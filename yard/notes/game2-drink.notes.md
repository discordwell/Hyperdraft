# game2-drink: drinking's third design (BRIEF 5.3), built as the game's rule

Task: rebuild drinking to the owner's third design (BRIEF 5.3, 2026-12-04), replacing 5.1's Blurred and Reeling with
every reader; then the content (relics and cards that named them, drink cards sized above plain cards, an Act 1 enemy
that pours, the simulated players valuing the new costs), measured with the expert first.

Labels: **measured** (run here), **inferred** (read from code or text), **guess**.

## Progress

- 2026-12-04: read worker.md, BRIEF 1.4, 5.1 to 5.4, rulings 1 to 15, act1-rulings item 19, core2-check, ui-v2 D18 and
  section 7 item 6, the mock 6-five-drinks, drunk-verify.md, bible rules 13, 78, 80 to 83, 129, 143, 165 to 174.
- Step 1, the rule (2026-12-04). Built drinking's third design as the game's rule, Blurred and Reeling removed with
  every reader:
  - core: `tuning.drunkCap` 10 and the owner's tables `missByDrunk`, `deadByDrunk` (dated comment quoting him);
    `engine/drunk.ts` (was `bill.ts`): chances by the Drunk read, keyed rolls `rngKeys.miss`/`dead` by encounter, turn
    and place in rule 13's draw, marks on `HandCard.miss`/`dead`, ended with the turn; `turnState.drunkRead`,
    `bothDead`; `effectiveSymbols` reads a dead hand card as no symbols (so spends, pairs, Hunch, Theory follow);
    event `marked`; View folds the marks; SCHEMA 7 -> 8; observation `drinking` (DrinkingView) and hand
    `miss`/`deadSymbols`/`refused`; `drunkStays` and `Economy.drunkCap` deleted.
  - mechanics: refusal at 10 (Hip Flask's free drink too); `endReeling` -> `restoreSymbols` (Hair of the Dog); spend.ts:
    dead cards unspendable unless Rosa's Tab (1 wild); a Both card played dead spends nothing.
  - content: Iron Liver "Attack cards that will miss cost 1 more energy and hit."; Hair of the Dog "Whenever you play a
    Drink card, the leftmost card in your hand with dead symbols gets them back."; Rosa's Tab "Cards with dead symbols
    can be spent, and each shows 1 wild."; Bootlegger's Truck "Whenever an Attack card misses, deal 5 damage to all
    enemies." (each miss now); Gin Mill Drunk 4 -> 5; Rotgut "Gain 2 energy. Drink 2." (its "plus 1 for each Drunk"
    would pay up to 10 at the new cap). Breath Mints, Black Coffee, Hip Flask, Bar Tab, Swizzle Stick, Mean Drunk,
    Dutch Courage kept.
  - protocol: the text game prints the debuff (or "Drunk n"), "This turn's draw was read at Drunk n: x% miss, y% dead
    symbols", each hand card's marks, the refusal and the forecast; narration says each mark as the turn starts, "X
    misses." on the play, and "X gets its symbols back." for Hair.
  - sim: T2's leaf `drunkCost` (deck-aware: Attack damage the misses take, dead cards, each later turn x0.7, relics'
    relief) replaces `drunkOver`; fight log books drinking by Drunk read; Fork 3 retired from sim:forks.
  - wiki: rules regenerated; examples drunk-the-night-after (seed 189), drunk-never-read, drunk-kept-clear (seed 9),
    drunk-mean-drunk, drunk-cap (refused at 10), drinking; the plain-words lede from the tables; glossary.
  - bible part 1 (rules 13, 78, 81-83, 129, 143, 165-174, §1, §3.1, §4, lint 3, §6.3, §8, Fork 3, §11.17) and part 4
    (§7 notes, §8.2, §8.5, §10 V34c/d, V35-37, §11, §12, §13, §17); DESIGN; client README.
  - client: removed every read of a deleted field; plate shows the debuff and next text; miss stamp from `miss`;
    `e2e/bill.spec.ts` deleted, skins shots retargeted; asks appended to core2-client-asks.md.
- The edges, decided (bible §11.17, each tested in content-noir/test/drunk.test.ts and protocol/test/truth/drunk.test.ts):
  old order stays (read, then drop: three drinks read 3); rolled on the draw, never on the play; a miss leaves the rest
  of the text (Cheap Shot's Bleeding, Needle Beer's energy and Drink) and fails "if this defeats"; dead symbols are no
  symbols (no spend, no pair, no kind; wild dies too; Junk never rolled); a Both card played dead spends nothing and
  counts for neither Hunch nor the Floor, one marked to miss still spends; only rule 13's draw is rolled (start-of-turn,
  next-turn, mid-turn draws, added and kept cards clear); the forecast shows the next turn's read and the one after
  (exact now, Breath Mints included, not only above the free line), the debuff the Drunk now with both chances.
- Traced: drunk-the-night-after in the text game (scratchpad `drink/trace.ts`): turn 1 three drinks to Drunk 5, the
  debuff "Drunk 5: 40% miss, 20% dead symbols", turn 2 "This turn's draw was read at Drunk 5", Needle Beer "Miss. Gain 1
  energy. Drink. [misses this turn]", Case File "[dead symbols: lens, book]" with no symbols, "Needle Beer misses." and
  no hit, Drunk 4 -> 5 after it; each sentence of rules 13, 165-172 matches (measured).
- Gates at step 1: typecheck clean; test 162 files, 2,923 passed, 1 expected fail (as before); lint 20; wiki:check all
  ok (184 rules, 166 covered, 58 examples, manual 11,792 words); client:build ok; `pnpm sim 300 60`: 0 problems.
