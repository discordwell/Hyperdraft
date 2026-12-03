# Critic notes on part 4: sameness and impact

2026-12-02. One of three critics. I read `04-cards-and-relics.md` in full, `01-mechanics.md` §2 to §6, and `research/card-craft.md`, and I checked rule 13's order in `yard/packages/core/src/engine/turn.ts`, which draws before `turnStart` triggers fire. I sorted all 100 reward cards and 56 relics by effect shape, ignoring names. Every replacement below uses the set's own vocabulary (existing ops plus V1 to V26). Two of them extend that vocabulary by one value, and both are marked.

**Verdict.** Most of the set is sound. 85 of the 100 reward cards and 50 of the 56 relics work as written. The rest fall into two problems. First, a few templates repeat across archetypes, so a player meets the same card under different nouns: "Gain N Block, plus M for each <my count>", "Fill 1 for each <my count>. Exhaust." and "At the start of your turn, if <my count>, gain 1 energy." Second, two Legwork pieces read the window at a moment when it is always nearly empty. Findings 1 to 10 are ranked. The second tier holds smaller fixes.

## The sort, by effect shape

| Shape | Members | Read |
|---|---|---|
| Block plus N for each <count> | Stakeout, Iron Jaw, Talk Him Down, Jimmy, Make the Connection, Crowd Control, Cross-Check | One card in seven archetype costumes |
| Habit or relic: whenever X, gain Block | Long Way Round, Case Board, Filing System, Rainy Day Fund; Mouthguard, Matchbook, Reading Glasses, Swizzle Stick, Rabbit's Foot, Getaway Car, Umbrella | The set's default reward for doing your thing is Block |
| Fill 1 for each <count>. Exhaust. | Leap of Logic, The Fix Is In, Snap Judgment | Three rares, one card |
| Start of turn: if <count>, gain 1 energy | Rap Sheet, Flashlight, Marked Deck, Ashtray | Three copies of a sample relic |
| Deal N for each <count> | Paper Trail, Telegraphed, Elementary, Theory, Every Angle, Twist the Knife, Closing In, Burned Bridges, Combination | Expected for payoffs; Telegraphed and Paper Trail are the same card |
| Gain Grit, Exhaust | Spit on Your Hands, Knuckle Up, Dutch Courage | Common is the uncommon minus one |
| Exhaust up to 2 from hand, draw | Process of Elimination, Clear Your Head | Identical |
| 0-cost energy drink | Bourbon, Rotgut, Bathtub Gin | Rotgut sits between the two samples |
| Grit relic | Brass Knuckles, Lead Pipe, Prize Belt | The rare is the common with a count |
| Grifter payoffs | Every Angle, Twist the Knife, Con Artist, Cheap Shot | All damage; none touch the case |

## Findings, ranked

### 1. Case Board and Flashlight read the window after the draw has emptied it

**Problem.** Rule 13 draws 5 cards before start-of-turn effects, and rule 88 draws from the front of the window. So at the moment Case Board ("At the start of your turn, gain 2 Block for each card in your window") and Flashlight ("At the start of your turn, if your window holds 3 or more cards, gain 1 energy") look, the window has already lost 5 cards. Flashlight needs 8 known cards at the end of the previous turn. Case Board gives 0 in nearly every turn. Pairing §11 Legwork 5 is false: Coffee Royale's scry 3 is drawn whole before Case Board reads it, so it gives 0 Block, not "6 Block a turn". Neither card can be "kept against Follow the Trail", because the draw is not a choice. Case Board is also Stakeout as a Habit, a rare that copies its own archetype's common.

**Fix.** Move both reads to the end of the turn, where the window is what the player built that turn. Give Case Board the line Legwork promises and no card delivers: spending what the case needs.

- **Case Board** (Rare Habit, cost 2, lens, book): "At the end of your turn, if your window holds 4 or more cards, your spend limit is 1 higher this turn." Upgraded: "Costs 1. At the end of your turn, if your window holds 4 or more cards, your spend limit is 1 higher this turn." This uses V12b, V8a (`windowSize`) and `spendLimit` in a passive, the same pieces as Typewriter. Skip when the deck scries under 4 a turn. Rare sentence: "Now I scry deep every turn, leave it, and spend three."
- **Flashlight** (Uncommon relic): "At the end of your turn, if your window holds 3 or more cards, next turn, gain 1 energy." This uses V12b, V8a and V10.
- In §11, replace Legwork pairing 5 with "Case Board + Ahead of the Story: a window of 4 gives a third spend, and the front window card can be that spend, so the hand keeps two." In §12, move Case Board from the Block payoffs to the rule-benders.

### 2. Leap of Logic, The Fix Is In and Snap Judgment are one rare

**Problem.** All three read "Fill 1 for each <count>. Exhaust." Only the count changes: different symbols, Paired cards, cards played. Each carries the same sentence, "build a hand, then cash it in once". With Deduce and Sacramental Wine, the set's whole answer to "close a step without symbols" is that one verb. Snap Judgment also shares its count and its "play this last" order with Combination.

**Fix.** Keep Leap of Logic. It uses an existing count, and Scholar owns the Fill line. Replace the other two with rule changes.

- **The Fix Is In** becomes a Habit (Rare, cost 2, lips, book): "At the end of your turn, Paired cards left in your hand stay in your hand." Upgraded: "Costs 1. ..." *Vocabulary:* V24 gains one `which` value, `"paired"`, with `to: "hand"`. The kept cards stay Paired, as Pocket keeps them. It pulls against Double Dealing: spend a pair for a Fill now, or keep it and grow next turn's hand. Skip when the deck pairs under one card a hand. Sentence: "Now I keep my pairs and build a hand over two turns." Add "Master Plan + The Fix Is In" to the §13 watch list, because together they keep the whole hand. The 10-card cap (rule 18) is the brake.
- **Snap Judgment** (Rare, cost 1, lens): "Gain 1 energy for each card you played this turn. Exhaust." Upgraded: "Costs 0. Gain 1 energy for each card you played this turn. Exhaust." The card moves from the end of the turn to its middle: cheap cards first, then this, then the expensive ones. Combination stays the finisher. Sentence: "Now I play my cheap cards first and my big ones after." Exhaust keeps it to once a fight.

### 3. Telegraphed is Paper Trail with Grit, so it buries a sample

**Problem.** Paper Trail: cost 2, "Deal 3 damage for each card in your window", upgraded 4. Telegraphed: cost 2, "Deal 3 damage once for each card in your window", upgraded 4. The numbers, cost and count are the same, but Telegraphed is multi-hit, so Grit adds to every hit. With any Grit it beats Paper Trail. Without Grit the two tie, apart from Exposed rounding of a point. Any deck that can take Telegraphed never takes Paper Trail.

**Fix.** Give Telegraphed a threshold in place of a scale, so Paper Trail owns big windows and Telegraphed owns Grit.

- **Telegraphed** (bridge, cost 2, boot, lens): "Deal 4 damage twice. If your window holds 4 or more cards, deal 4 damage twice." Upgraded: 5 and 5. A window of 4 gives 16 against Paper Trail's 12; a window of 6 gives Paper Trail 18 against 16. With 2 Grit, Telegraphed deals 24. Each card now wins in a different deck. This uses an existing `if` and V8a. V9 drops to one user, Combination, and can stay for it.
- Update §11 Bruiser 4: "a window of 4 and 2 Grit is 24 damage".

### 4. Block is every archetype's small payoff

**Problem.** Seven cards print "Gain N Block, plus M for each <archetype count>" (see the sort). Four Habits and seven relics pay Block for the archetype's event. A player building any of the five decks is offered the same card, so the reward for engaging a mechanic teaches nothing about it. Keep the members whose Block is the point: Iron Jaw (Bruiser has no other Block), Stakeout, Talk Him Down, Jimmy, Crowd Control, Rainy Day Fund (the rule change is the trigger), Filing System, Mouthguard, Matchbook (a sample), Reading Glasses, Rabbit's Foot and Umbrella. Replace these five:

- **Long Way Round** (Uncommon Habit, cost 1, book, wild): "Whenever you scry, draw 1 card." Upgraded: "Costs 0. ..." (V12f). Every scry card now replaces itself and picks the card it draws. It pulls against the window-size payoffs, which is a deck choice. Skip when the deck plays under three scry cards.
- **Make the Connection** (Scholar common, cost 1, lips): "Draw 1 card, plus 1 for each filled step." Upgraded: "Draw 2 cards, plus 1 for each filled step." It is the late-case dig that finds the fourth symbol, and it is no longer Closing In's Block twin.
- **Cross-Check** (bridge, cost 1, lens, book): "Scry 3. If your window shows 4 or more different symbols, draw 2 cards." Upgraded: "Scry 4. ..." (V7 `window`, V8a). Legwork orders the window, and Scholar takes a varied hand from it now.
- **Swizzle Stick** (Common drinking relic): "Whenever you play a Drink card, apply 1 Exposed to all enemies." (V12e). Drinking becomes the fighter's setup ("drink, then hit"), and the Exposed feeds Con Artist and Rap Sheet.
- **Getaway Car** (Uncommon case relic): "Whenever a step fills, apply 1 Shaken to all enemies." (V12h). A case-cracker's progress softens the coming enemy turn, and statuses feed the Grifter payoffs, where Block fed nothing.

### 5. Grifter plays as a second Bruiser

**Problem.** §3 says Grifter "weakens and stalls enemies while the case is cracked". But all of its payoffs deal damage: Every Angle, Twist the Knife, Con Artist and Cheap Shot. Not one Grifter card touches the case, while Bruiser has Throw Him Out. A Grifter deck wins the way a Bruiser deck does, by killing slowly. Twist the Knife is also on the designer's own "most likely dead" list.

**Fix.** Turn Twist the Knife into Grifter's one case payoff. It pays for stacking one status on one target, which pulls against Every Angle's call for different statuses.

- **Twist the Knife** (Uncommon, Skill, cost 1, boot): "Apply 2 Shaken. If the target has 4 or more Shaken, Fill 1." Upgraded: "Apply 3 Shaken. If the target has 4 or more Shaken, Fill 1." (V4 on the chosen target, inside V8a). V4 needs a condition phrase, "if the target has N or more <Status>". Skip when the deck applies Shaken under twice a fight. With The Long Con, every play after the second is a Fill 1 for 1 energy. That is the Grifter's late game: the mark talks.
- Bleeding keeps its users (Mark, Cheap Shot, Mutual Friend, Switchblade) and needs no card payoff, since Bleeding ignores Block.

### 6. Three relics are Rap Sheet with another count

**Problem.** Rap Sheet (a sample), Flashlight, Marked Deck and Ashtray all read "At the start of your turn, if <count>, gain 1 energy." Three of the five archetype uncommon relics share this shape. Each adds tempo and changes nothing the player decides.

**Fix.** Flashlight is fixed in finding 1. Ashtray can stay as the neutral Exhaust support, since finding 8 adds a second Exhaust payoff. Replace Marked Deck:

- **Marked Deck** (Uncommon Fixer relic): "Whenever you spend a Paired card, next turn, draw 1 card." (V12a with `paired`, V10). A Paired Pick the Lock now asks a real question: play it for 2 cards now, or spend it for its key and a card next turn.

### 7. Crime Scene is Canvass at 2.5 times the size

**Problem.** "Scry 10. Exhaust." is the common's verb with a bigger number. Its sentence ("stack every hand for the rest of the fight") overstates it, because a scry places cards and does not hold them past the next draws.

**Fix.** Make it Legwork's mulligan, a turn no other card offers.

- **Crime Scene** (Rare, cost 1, key, book): "Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust." Upgraded: "Costs 0. ..." (V13, existing scry and draw). The player chooses 5 of up to 9 known cards and their order, and so chooses their pairs (rule 91). The other 4 stay at the front of the window for next turn. Skip when the deck has no use for a rebuilt hand. Sentence: "Now I throw back a bad hand and build the one the case asks for."

### 8. Clear Your Head is Process of Elimination

**Problem.** Process of Elimination: "Exhaust up to 2 cards from your hand. Draw 2 cards." Clear Your Head: "Exhaust up to 2 cards from your hand. Draw 1 card." Both are uncommons. Meanwhile Exhaust has 16 enablers and 2 payoffs (§12).

**Fix.** Keep Process of Elimination as the Junk filter. Make Clear Your Head the Exhaust payoff.

- **Clear Your Head** (Neutral uncommon, cost 1, wild): "Exhaust up to 2 cards from your hand. Gain 1 energy for each card Exhausted this encounter. Exhaust." Upgraded: "Costs 0. ..." (V14, V21). The count is read after the pause, so the two cards just Exhausted count. Early it is a Junk answer that pays for itself. Late in a Bluff, Knuckle Up and drinks deck it is a 4-energy turn once a fight.

### 9. Under the Table is Cross-Reference

**Problem.** "Draw cards equal to your spend limit" is Draw 2 for 1 energy on every turn but a Grease Palm turn or a Drunk 3 turn. It is Cross-Reference with fewer symbols at uncommon, and it is V1's only user.

**Fix.** Make it the Fixer's other spend-limit lever: sell a spend for tempo.

- **Under the Table** (Uncommon, cost 1, lips): "Your spend limit is 1 lower this turn. Gain 2 energy. Draw 2 cards." Upgraded: "... Draw 3 cards." (`spendLimit` with delta −1, which `spendLimit.ts` already prints as "lower"). The card declares a fight turn and feeds Rainy Day Fund and Old Partner, the two cards that reward ending a turn with energy left. Skip when the act's cases need both spends every turn. Delete V1 and the across-archetype pairing with Bootlegger's Truck.

### 10. Spit on Your Hands is Knuckle Up minus one

**Problem.** Spit on Your Hands ("Gain 1 Grit. Exhaust.", 0), Knuckle Up ("Gain 2 Grit. Exhaust.", 1) and Dutch Courage ("Gain Grit equal to your Drunk. Exhaust.") are one verb. The common adds a third copy of the Bruiser's only enabler shape.

**Fix.** Make it the Bruiser's dual-use card. It is the one Grit source that asks whether to play or to spend.

- **Spit on Your Hands** (Common, Attack, cost 1, boot, key): "Deal 5 damage. Spent: gain 1 Grit." Upgraded: "Deal 8 damage. Spent: gain 1 Grit." (V11 with `gainGrit`). Playing it hits now. Spending it places a boot for the case and keeps 1 Grit for the fight. Swapping lips for boot moves Bruiser to 9 boots of 19 (47%) and lifts boot, the scarcest symbol, from 21 to 22, with lips going from 30 to 29.

## Second tier

- **Rotgut** sits between Bourbon and Bathtub Gin, two samples: "2 energy, Drink 2, wild" is Bourbon worse played and Bathtub Gin without the third energy. Fix: "Gain 1 energy, plus 1 for each Drunk you have. Drink 2." Upgraded: "Gain 2 energy, plus 1 for each Drunk you have." The phrase "for each Drunk you have" already exists in `grammar.ts`. It is the last drink of the night: from Drunk 0 it gives 1 energy, and after a Bourbon it gives 2, then 3. Drink order becomes a decision.
- **Prize Belt** (rare) is Brass Knuckles with a count. Fix: "Whenever an enemy is defeated, your spend limit is 1 higher this turn." (V12g, `spendLimit` in a passive). The fighter turns kills into case spends, the "closes symbol steps late" half of Bruiser that only Throw Him Out serves today. Sentence: "Now I kill first and spend three."
- **Low Blow** is Rough Up, a starter card, at uncommon: one hit plus Exposed. Fix: "Deal 4 damage. Apply Exposed equal to your Grit." Upgraded: "Deal 7 damage. ..." (V4 `player`). Grit now sets up the Exposed it then multiplies, so Bruiser turns order Grit first, Low Blow second, multi-hit last.
- **Loose Thread** is Index Cards at uncommon: three non-book symbols, Block, and a Spent: rider. Fix: "Draw 1 card. Spent: next turn, draw 2 cards." Upgraded: "Costs 0. ..." It is weak to play and built to be spent, which is the card's stated job.
- **Breath Mints.** Its note is wrong: one drink a turn is already free forever under rule 13. The relic really makes two drinks a turn free, which is Iron Liver's job. Fix: "At the start of your turn, if your Drunk is 3 or more, your Drunk becomes 0." (V8a with `drunk`, existing `setDrunk` in a passive). Drink to 4 on a fight turn and wake up sober. V15 is then left with one user, Black Coffee.

## Judged fine

- **Reward cards: 85 of 100.** The 15 changed are Case Board, The Fix Is In, Snap Judgment, Telegraphed, Long Way Round, Make the Connection, Cross-Check, Twist the Knife, Crime Scene, Clear Your Head, Under the Table and Spit on Your Hands (findings), and Rotgut, Low Blow and Loose Thread (second tier).
- **Relics: 50 of 56.** The 6 changed are Flashlight, Marked Deck, Swizzle Stick, Getaway Car, Prize Belt and Breath Mints.
- **Close but fine.** Everybody Freeze is Bluff on every enemy, and Double Shift is Grease Palm doubled. Both are Exhaust bursts with a timing choice, so they stay. Second Opinion and Off the Books both fill the optional step, but each is spend fodder in a case without one.
- **The strongest pieces as written:** Combination, Throw Him Out, Mean Drunk, Back Alley Rules, Ahead of the Story, Follow the Trail, The Long Con, Inside Job, Rainy Day Fund, Double Dealing, Mind Palace, Train of Thought, Bellboy's Tip, Hair of the Dog, Bootlegger's Truck, Thermos and the boss relics. Each changes what the player plays, spends or keeps.

## Knock-on edits for the designer

- §10: delete V1. Add `"paired"` to V24's `which`. Add V4's condition phrase. Telegraphed leaves V9.
- §11: Legwork 5 (finding 1), Bruiser 4 (finding 3) and the Under the Table cross pairing (finding 9).
- §12: game-changing uncommons gain Long Way Round, Clear Your Head, Under the Table and Twist the Knife. Hook table: Exhaust payoffs gain Clear Your Head, and Grifter gains a case payoff.
- §13: remove Snap Judgment's "Fill 4" auto-pick flag and Twist the Knife's dead flag. Add Master Plan + The Fix Is In, and Case Board + Ahead of the Story.
- §14: Bruiser symbols 9 boot of 19. Totals: boot 22, lips 29.
