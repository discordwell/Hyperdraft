# 04 set, critic: buildable and explainable

2026-12-02. Read: `04-cards-and-relics.md` in full, part 1 §2-6, `research/card-craft.md`, `core/src/ops.ts`, `content.ts`, `text/grammar.ts`, `text/render.ts`, and the engine files the vocabulary touches (`engine/turn.ts`, `triggers.ts`, `interpreter.ts`, `statuses.ts`, `zones.ts`, `pairs.ts`, `encounter.ts`, `mechanics/case/spend.ts`, `ops/*.ts`). Three claims were run against the engine with a probe script (node, the real `@yard/core` and `content-noir`). The script was not committed.

## Verdict

| | Expressible today | With the listed vocabulary | Not expressible as specified |
|---|---|---|---|
| Reward cards (100) | 55 | 44 | 1 (Double Dealing) |
| Relics (56) | 16 | 39 | 1 (Typewriter) |

- Bad Temper counts as expressible today, but it never terminates (finding 1).
- The Fix Is In has no vocabulary tag but needs V6 and V17. Leap of Logic says "Existing count" but needs V7 (the rename) and V17's Fill text. Today `fill.ts` prints `fill 0 plus 1 for each differentSymbolsInOtherCards`. Snap Judgment needs V17 as well as V3. §0 promises a tag on every new piece, so tag all three.
- **One-off vocabulary: 3 cards**, as the set says: Under the Table (V1), Ahead of the Story (V26a) and The Long Con (V26b). One-off relics number 5, not the 4 that the notes give: Switchblade (V20), Bootlegger's Truck, Hair of the Dog, Thermos and Smoked Glasses. After the fixes below, Switchblade shares its piece with Bad Temper and Mouthguard, and Typewriter takes one new field. The total stays 3 cards and 5 relics.
- **Fine as written: 90 of 100 cards and 45 of 56 relics.** The 10 cards that are not fine are Bad Temper, Grease Palm, Ace in the Hole, Combination, Snap Judgment, Back Alley Rules, Train of Thought, Case Board, Double Dealing and Ahead of the Story. The 11 relics that are not fine are Mouthguard, Typewriter, Flashlight, Sleeve Holdout, Bellboy's Tip, Four Dollars, Bootlegger's Truck, Wanted Poster, Retainer, Pawnbroker's Loupe and Lamp Pin.

## Findings, most severe first

### 1. Bad Temper never terminates (and Mouthguard misfires)

**Problem.** `gainGrit` applies Grit to the player through `statuses.applyStatus`. That call fires `statusApplied` with the player as subject, and rule 156 says a trigger on statuses put on you counts a status from anyone. Bad Temper reads "whenever a status is applied to you, gain 1 Grit", so it retriggers itself forever. The probe added Bad Temper's trigger to Brass Knuckles and called `newRun`. The process ran out of heap at the first encounter start. Any Grit source starts the loop: Knuckle Up, Spit on Your Hands, Dutch Courage, Brass Knuckles, Prize Belt, Mean Drunk or Lead Pipe. Mouthguard terminates, but it pays 3 Block for each of your own Grit gains, which is not the "Grabs and Distracts cost the enemy a turn" that its note promises. §10's line "Existing pieces used in new places ... None needs a change" is wrong for both.

**Fix.**
- Merge V20 into one extension of the hook: `statusApplied` takes `status?: StatusId` and `by?: "enemy"`.
- Bad Temper: `{ on: "statusApplied", to: "player", by: "enemy" }`. Text: "Whenever an enemy applies a status to you, gain 1 Grit."
- Mouthguard: the same filter. Text: "Whenever an enemy applies a status to you, gain 3 Block."
- Rule 156 gains the clause ", unless it names an enemy".
- Add a content lint: no trigger's effect may fire the trigger's own unfiltered hook.
- Add a Tier 0 regression test: Bad Temper with Knuckle Up in a scripted fight ends its turn.

Switchblade then shares the piece and stops being a one-off.

### 2. Typewriter cannot work, and V12b's timing is impossible as worded

**Problem.** V12b says `turnEnd` runs "before you choose your spends" and that "a spend-limit change applies to this turn's spend". The spend is not a separate step. It is carried by the `endTurn` action (`DESIGN.md` §5.9), and `step.ts` builds the legal spend sets from `spendSets` before that action exists. `endTurn` takes the set as "already legal". A trigger that fires when the action runs cannot add a spend to a set that was already chosen. Typewriter's +1 never reaches the spend, and a bot never sees it among the legal actions.

**Fix.**
- Reword V12b: "When you end your turn, after your spends are chosen and before Hunch is checked. A spend-limit change here never affects this turn's spend." Its users are Rainy Day Fund and Old Partner, plus Case Board and Flashlight after finding 3.
- Make Typewriter a static that the spend limit reads live. Give `spendLimitAlways` an optional `when?: Condition`, rendered with the condition's existing V3 phrase: "If you played 2 or fewer cards this turn, your spend limit is 1 higher."
- `caseTrack.spendLimit` evaluates the condition, so the legal spend sets include the extra spend and drop it once a third card is played.

### 3. Case Board and Flashlight read a window that the draw has already taken

**Problem.** Rule 13 draws 5 cards before start-of-turn effects, and rule 88 draws from the front of the window first. `zones.drawCards` does both. A window of 5 or fewer is therefore always empty when Case Board or Flashlight reads it. Only a window of 8 or more, which in practice means Crime Scene, makes Flashlight fire. The pairing "Case Board + Coffee Royale ... 6 Block a turn" in §11 never happens: Coffee Royale's 3 cards are drawn before Case Board reads the window. This is the "does not do what its text says" complaint in its plainest form.

**Fix.** Move both relics to V12b, which reads the window before the next draw:
- Case Board: "At the end of your turn, gain 2 Block for each card in your window." Its upgrade is "Costs 0." followed by the same text.
- Flashlight: "At the end of your turn, if your window holds 3 or more cards, next turn, gain 1 energy." (V12b, V8a, V10.)
- Reword §11 Legwork 5: "Coffee Royale's free scry of 3 is 6 Block at the end of that turn."
- Update Case Board's "Skip when" to match.

### 4. Double Dealing never fires: Paired is gone before `cardSpent` reads it

**Problem.** Rule 25 sends spent cards to the discard pile before their symbols are placed, and `spend.ts` does this first, with `toDiscard`. Rule 93 says Paired ends when a card leaves the hand, and Paired lives on `HandCard`. V12a fires after placement and the Floor, so its `paired` condition has nothing to read. The trigger context's `paired` field is always false. V12a's "A `paired` condition on this trigger reads the subject" is not implementable.

**Fix.** V12a: "`paired` reads whether the spent card was Paired as it left your hand to be spent, the way rule 94 reads it for a played card." `endTurnSpend` records each card's Paired flag before `toDiscard` and passes the flag in the trigger's context. Add a rule sentence: "A spent card counts as Paired if it was Paired when it left your hand." Also state that Both cards fire `cardSpent`, carrying the Paired status they had when played. Filing System and Double Dealing with Inside Job depend on it.

### 5. V3 contradicts itself on whether a card counts itself (Combination, Snap Judgment)

**Problem.** V3 says "a card counts from the moment it leaves your hand to be played (rule 16), so a card never counts itself". Combination leaves the hand before its text runs, so under the first clause it counts itself. The two halves give different hit counts. A wiki reader meets the same question on Snap Judgment ("Fill 1 for each card you played this turn").

**Fix.**
- V3: "Counts cards whose play has finished this turn: the card's text is done, as in `encounter.finishCardPlay`. Habits and Exhaust cards count, and the card reading it never does." Add a wiki sentence: "'Cards you played this turn' never counts the card that reads it."
- V9 needs a matching sentence: "The number of hits is read once, as the operation starts." Back Alley Rules can draw from the window in the middle of Telegraphed's hits. In combat the text shows the number of hits ("Deal 4 damage 3 times"). Today `damage.ts` prints `times` only when it is a number, so V9 needs that shown path.

### 6. Three printed texts are not what `render.ts` prints

**Problem.** The probe rendered the texts through `relicText`:
- A trigger with two clauses prints with a comma before "and": "At the start of your turn, gain 1 energy, and draw 1 card." The cause is `clauses()` in voice "you", which keeps the comma form for rival results. Back Alley Rules and Train of Thought are printed without the comma. The same rendering reaches every V10 "next turn, ..." body that has two clauses.
- Relic text lists statics before triggers, and the probe confirmed it. Four Dollars prints its trigger first.

**Fix.**
- Give `clauses()` an `orders` option. Only the rival result and the optional reward (`observe.ts:303`) pass it and keep ", and". Trigger, `if` and `delay` bodies use `andList`. The rival-text tests are unchanged.
- Reprint Four Dollars as "You heal no HP when you close a case. At the start of each encounter, Fill 2."

### 7. Rule 1 symbol order: Grease Palm and Ace in the Hole

**Problem.** Both are listed as "key, lips". Rule 1 orders lips before key, and §6.2 prints both samples as [lips, key]. `verify/symbols.test.ts` fails content that holds symbols out of order. This also breaks the claim that the samples keep their text.

**Fix.** Grease Palm: lips, key. Ace in the Hole: lips, key. Every other row was checked and is in order.

### 8. V24 keeps Junk, and §9 claims the opposite

**Problem.**
- Sleeve Holdout keeps "the leftmost card left in your hand". A drawn Junk card on the left stays there every turn for the rest of the fight and breaks the first pair of every hand.
- Bellboy's Tip puts the rightmost card on top of the draw pile, so a Junk card on the right is drawn first next turn.
- §9 and §12 list both relics as Junk answers that "push it out of the way". They do the reverse.
- V24 also leaves open whether "leftmost" skips a Pocket card that stays anyway.

**Fix.**
- V24: "`leftmost` and `rightmost` name the leftmost or rightmost card that would be discarded, never Junk. `all` keeps every card, Junk included." Desk Drawer keeps its drawback.
- Sleeve Holdout: "At the end of your turn, your leftmost card that is not Junk stays in your hand."
- Bellboy's Tip: "At the end of your turn, your rightmost card that is not Junk goes on top of your draw pile instead of to your discard pile."
- Strike both relics from the Junk answers in §9 and §12.

### 9. "Next turn" state is invisible to the player and to the turn-search bot

**Problem.** V10 stores effects, and V18 marks "the next card you play". Neither entry says where that state lives or how the screen shows it. Without that, a player cannot see what Fire Escape, Loose Thread, Marked Bill, Night Owl, Train of Thought, Fountain Pen, Telephone Slug or Inside Job set up, and rule 47's promise that the screen shows what will happen does not hold. A beam search over one turn scores these cards at zero from its leaf. Tier 1 would then report them as never picked because of the policy, not the card, which is the trap card-craft R8.6 names. Spent: text (V11), carried energy (V26e) and kept cards (V24) have the same blind spot.

**Fix.**
- Add `EncounterState.delayed: { effect, source }[]` and `turnState.nextPlayHasBoth`.
- The observation shows "Next turn: gain 5 Block; draw 1 card", rendered by the same `clauses()`, and "Your next card has Both".
- Add a rule sentence: "Effects that happen next turn are shown until they happen."
- Bible part 3 Tier 1: the leaf value scores pending delayed effects with the per-op weights it uses for effects that happen now, discounted one turn, and adds terms for window size, carried energy and kept cards.

### 10. V25 edits a number that the engine never mutates

**Problem.**
- `Content` is immutable and hashed (`content.ts` header, `contentHash`). "Changes one number of `Economy` for the rest of the run" has no place to live.
- `healAfterCase` is `{ regular, hard }`, not a number, and no `delta` yields the text "You heal no HP".
- Scope is unstated. Does Retainer's "Card rewards offer 2 cards" cut the boss's choice of 3 rares, or the Fence? Does Wanted Poster extend leads already on the board?

**Fix.**
- Make V25 a static that the run layer reads: `economyValue(run, field)` is the content number plus the deltas of the owned relics. `rewards.ts`, `leads.ts` and `off-duty.ts` call it in place of reading `content.economy` directly.
- Give Four Dollars `{ field: "healAfterCase", set: 0 }`, which renders "You heal no HP when you close a case.", and cover Hard's 3 with it too.
- Define the scope in V25: `offerSize` applies to every card reward, the boss's rares included, never the Fence. `leadLifespan` is read live, so it also extends open leads. Wanted Poster's text "Leads stay open 1 day longer." is then exact.

## Further findings, each one line

- **Back Alley Rules (V12g).** Bleeding (rule 52) and flees fire the hook during the enemy turn. The energy is lost at rule 13, and the drawn card arrives after rule 21's discard, so the next hand has 6 cards. Fix: one V12g sentence that states this, or restrict the hook to your turn. The sentence needs no new vocabulary.
- **Ahead of the Story (V26a).** "As if it were in your hand" reads as if you can play the card. Text: "When you spend, you may also spend the front card of your window." V11 must order Spent: texts: hand cards left to right, then Both cards in play order, then the window card.
- **Bootlegger's Truck (V26c) with Iron Liver.** "Rule 84's lower becomes higher" makes the bonus Drunk minus 3 under Iron Liver, but the text hardcodes "minus 2". Fix: V26c ignores `drunkThreshold`, so the text is exact.
- **Lamp Pin (V22).** "All 5 still give 2 wilds" contradicts n = 6, "Hunch never happens". Fix: "n of 4 or less moves the 1-wild threshold; n of 6 or more turns Hunch off, the 5-symbol bonus included."
- **Slots.** `OPS_ALLOWED_IN.passive` lacks `giveBoth` (Index Box) and `heal` (Dime Novel). Add both to V18 and V12h.
- **Phrases.** V6 and V21 give no "Equal" phrase, and `grammar.ts`'s `equalPhrase` switch is exhaustive. Add "the number of Paired cards in your hand" and "the number of cards Exhausted this encounter".
- **Names.** V12h's `stepFilled` collides with `Hook`'s `stepFilled`, which is a step's own on-fill effect in `ops.ts`. Name the trigger `playerStepFilled`.
- **Choices (V13, V14).** Specify the choice: one card per action, as `scryPlace` does, with a "done" action for V14's "up to". Rule 6 gains "or is Exhausted from your hand by an effect".
- **Stale notes.** Umbrella's note cites the old reading of rule 13. Encounter-start Block now lasts through turn 1, so "At the start of each encounter, gain 8 Block." works and reads simpler. Everybody Freeze's note promises "no Advance", but the Scene's Advance and arrivals still happen (rule 49).
- **Smoked Glasses (V26f).** Tier 1 bots see only the observation, so with intents hidden the turn search needs an intent prior from the pattern's public odds (rule 48). Say so in part 3.
- **Thermos.** Thermos with Rainy Day Fund or Old Partner grows without bound across turns. This is not a build defect: card-craft R8.7's loop detection should name the pair.

## Vocabulary entries, checked one by one

| Entry | Specified to build and render? | Ordering (rules 13, 21, 51, 69) | Turn-search bot | General or one-off |
|---|---|---|---|---|
| V1 spendLimit | yes | read live | sees it | one-off |
| V2 energy | yes | read before rule 17 | sees it | general |
| V3 playedThisTurn | no (finding 5) | | sees it | general |
| V4 statusStacks | yes | rule 68 | sees it | general |
| V5 enemies | yes | | sees it | general |
| V6 pairedInHand | missing Equal phrase | | sees it | general |
| V7 differentSymbols | yes; `hand` and `otherCards` are one value with two phrases | | sees it | general |
| V21 exhausted | missing Equal phrase; read `piles.exhausted` | | sees it | general |
| V8a compare | yes | | sees it | general |
| V8b targetDefeated | define it as "the chosen target is no longer on the board" (rule 70) | rule 39 | sees it | general |
| V9 times: Amount | needs read-once and shown text (finding 5) | rule 69 | sees it | general |
| V10 delay | needs state and view (finding 9) | after Habits in rule 13: correct | blind without leaf terms | general |
| V11 Spent: | order for Both and window cards (further findings) | rule 21: correct | blind for its V10 parts | general |
| V12a cardSpent | no (finding 4) | | sees it | general |
| V12b turnEnd | no (finding 2) | | sees it | general |
| V12c, V12d, V12e | yes | correct | sees it | general |
| V12f scried | yes; fire only when a card was revealed (rule 90) | after the pause clears | sees it | general |
| V12g enemyDefeated | add the enemy-turn sentence | rule 69: correct | sees it | general |
| V12h stepFilled | rename; `heal` slot | rules 138-140: correct | sees it | general |
| V12i caseClosed | yes | rule 96 | run policy | general |
| V13, V14 | choice protocol missing | | branching ≤ 90 | general |
| V15, V16, V17, V19 | yes | | sees it | general |
| V18 giveBoth | slot and view missing | | blind to the marker | general |
| V20 status filter | merge with `by` (finding 1) | rule 79 | sees it | general after the fix |
| V22 hunchThreshold | Lamp Pin contradiction | | sees it | general |
| V23 floorRule | yes | | sees it | general |
| V24 endOfTurnKeep | Junk and Pocket (finding 8) | rule 21 | needs a hand term | general |
| V25 economy | no (finding 10) | | run policy | general |
| V26a-f | a: text and order; c: Iron Liver; f: bot prior; b, d and e: yes | | e needs an energy term | one-off each |
