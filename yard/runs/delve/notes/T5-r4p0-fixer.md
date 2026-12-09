# T5 r4 p0 fixer: notes

- Started. Lane: yard-trunk-lanes/gameplay at e79ffa93f, clean. Late notes read: LN1..LN35 (T5's: LN27, LN32, LN35).
- Inputs read: r3 fixer report; r4 lookers (rules R1-R9, first-timer F1-F9, screen S24-S34).
- Late notes re-read at this append: LN1..LN35, none new.
- No open asks to gameplay. Lane paths: packages/{core,mechanics,protocol,sim,discover,players,lint,lock}, games/delve/{content,mechanics,examples,bible,players,variants,test}.
- Plan, worst first:
  1. F1 names.ts: "Drive Home++ #8" refused (is() knows name, name+ only) -> accept "+".repeat(tier).
  2. S24/R4/F5 forecast drops reason -> players/src/forecast.ts asks step() for the reason.
  3. S25/R3 Rubble false refusal -> row.ts knows dead cards in hand.
  4. R1 pool lacks 10 starter kinds -> kinds get reward rarity; archetype by STARTER membership.
     R2 found card bare under slate starter -> core offers at starterTier floor (first game: absent -> 0).
  5. words: refusals by name (S26/R5/F7), seam line names, example from hand, tier ladder (R6/F2),
     noise lines (R7/F3/S29), rime one word + block (F4/S32), S27 nothing-to-right line, S28 batter,
     card words (S30/R8/F6/S31), foe/dark/Rise lines (S32/F8), F9 hidden rules, S33 hub/forecast header,
     S34 forge typed, R9 session file path.
  6. LN35 (2): one ask to harness for chassis text.
- Late notes re-read: still LN1..LN35.
- Done in code (uncommitted, typecheck passes): F1 names.ts tier "+"; S24 forecast asks step() for the reason;
  S25/S26 rowProblem RowWords (data.ts rowWords); R1 starter kinds common/uncommon, archetype by STARTER; R2 core
  foundTier (rewards.ts, fence.ts); words.ts card words, fire line (tiers up, tier-free cards name no metal), LADDER line,
  seam line by name and block, foe line numbered + snap once, DARK lines, example from hand, frozen; index.ts battered
  wall line, rime words, view.reach objects, example; work.ts "alone" (S27) and "unfired" (F9c); noise words
  (count of 3, carried line, told timing); statuses notes; "Ice-Cave Thing" -> "The Thaw"; hub header; session file line
  dropped; hubShort (S34).
- Next: regression tests (probes-r4.test.ts), fix string tests, run delve tests under lock.
- probes-r4.test.ts: 17 tests, each fails at base (checked by putting HEAD's sources back in place, then restoring).
- delve fast tests pass (331 + 1 todo) after updating string tests to new words. Next: game* projects, soak, typecheck.
- Late notes re-read: still LN1..LN35.
- game* projects: 221 files, 3951 pass (first game's text unchanged). delve soak: 8 pass.
- Played seed 1000411 Hard through fight 1 by hand with forecast: refusals, forge short form, offers at slate read right.
- Filed asks T5-chassis-text (LN35 (2)) and T5-found-tier to harness in run/asks.jsonl.
- Synthesis section 3 + promise 3 row and plan.ts promise 3 written back.
- Running fell-turn as-decided on 20 dev seeds (Regular) to confirm the lines did not move; then report.
- fell-turn as-decided re-run: Regular 50.18% / 2.16%, Hard 47.95% / 2.73%, identical to r3.
- Report written: run/results/T5/r4/p0/fixer.md. Late notes at last read: LN1..LN35.
