# Harrow, 1931: the cards

212 cards. 59 of them have a new job here, so that each card does something no other card does and three cards on a page are three different thoughts. No name, painting, symbol at the foot or rarity changed. Every card's job in a few words is in [`cards-jobs.txt`](cards-jobs.txt); `yard/tools/pool/harrow_pool.ts` turns the pool into the list that `yard/tools/pool/check_pool.py` reads. What each does with a turn, and what it pays, is in [`acts.md`](acts.md).

## What was flat

Runs on Hard with the mouse, then every card read beside every other:

- A page of three was often one thought. "Apply 3 Bleeding", "Apply 6 Bleeding", "Apply 3 Bleeding" was a real one.
- Nothing asked who was about to swing, though every enemy shows it. Block was a guess in every hand.
- A pitched card was a symbol and nothing else. 10 cards said what a pitch does; now 17 do.
- 27 cards looked at the draw pile, most of them for its own sake, and good play took almost none of them. Now 18 do.
- Five Habits waited for a Hunch, and no card gave one.

## What a new job is made of

- **The room.** A card counts the men about to attack, or asks it of one man: Tip-Off, Sleeve Card, Double Cross. Morning Edition counts who comes in next turn.
- **The case.** A card reads the steps already filled: Private Collection, Dig Up Dirt, Index Cards.
- **The foot.** The words and the pitch want different turns: Shoe Leather, Grease Palm, Index Cards.
- **A price.** More for the energy, and something you will miss: The Hard Way, Burned Bridges, Red Eye, Stool Pigeon, Run For It.
- **A rule bent.** Double Shift does the next card twice, Mutual Friend sends a blow to somebody else, Night Shift keeps your Block, Deduce is a Hunch, Three-Card Monte pairs the hand.

Left alone: the cards that already had a job, and a few plain ones for Act 1 (Brass Tacks, Flurry). What a day of study does to each card is in [`upgrades.md`](upgrades.md), and with it the five that got another job since.

## What changed

In your hand a number that is counted stands alone, with Grit and the rest in it: "Deal 5 damage twice." Pointing at the card says the rule: "Deal 5 damage once for each turn of this case."

The number in brackets is the cost, where it moved. The upgrade raises what the card counts by, adds a line, or lowers the cost.

| Card | It was | It is | What was wrong | Its job |
|---|---|---|---|---|
| Kidney Punch | Deal 2 damage 3 times. If the target has 1 or more Exposed, deal 2 damage 3 times. | Deal 6 damage. If this is the first card you play this turn, deal 6 damage. | The third small many-hit that likes Exposed. | first card of the turn |
| Knuckle Up | Gain 3 Grit. Exhaust. | Gain 1 Grit, plus 1 for each enemy about to attack. | 3 Grit, no question asked. | Grit for each man about to swing |
| Back Alley Rules | Whenever an enemy is defeated or flees on your turn, gain 1 energy and draw 1 card. | Whenever an enemy attacks you, deal 8 damage to it. | Mop the Floor's twin. | whoever hits you is hit back |
| Canvass | Scry 4. | Scry 4. If your window shows 4 or more different symbols, Fill 1. | A longer Peephole. | look for four symbols to work the case |
| Shoe Leather | Deal 7 damage. Scry 2. | Deal 8 damage. Spent: deal 4 damage to all enemies. | Jab with a look. | pitch it to hit the room |
| Peephole | Scry 2. | Scry 2. Once a turn. Spent: gain 3 Block for each enemy about to attack. | Scry 2 and nothing else. | pitch it as Block against a crowd |
| Keep an Eye Out | Whenever you scry, gain 3 Block. | At the start of your turn, gain 3 Block for each enemy about to attack. | One of four Habits that began "Whenever you scry". | Block each turn for each swing coming |
| Tail Him | Deal 9 damage. If this defeats the target, scry 4. | Deal 7 damage. If the target is not about to attack, draw 1 card. | A slower Jab. | hit a man who is busy, and draw |
| Tip-Off | Draw 2 cards. Put 2 cards from your hand on top of your draw pile. | Draw 1 card for each enemy about to attack. | A free pair of cards. | a card for each swing coming |
| Dragnet | Deal 5 damage to all enemies. Scry 3. | Scry 3. Deal 3 damage to all enemies for each card in your window. | A weak hit on the room and a look. | what you have seen hits the room |
| Eyes Open | (1) Scry 3. If your window holds 2 or more cards, gain 1 energy. | (0) Scry 3. Gain 1 energy for each enemy about to attack. Exhaust. | A look that paid you for looking. | energy for each swing coming, once |
| Every Move He Makes | Whenever you scry, apply 1 Exposed to all enemies. | Whenever an enemy attacks you, apply 2 Exposed to it. | "Whenever you scry", again. | whoever hits you is open to you |
| Sweat Him | Apply 1 Shaken. Scry 2, plus 1 for each Shaken on the target. | Apply 2 Shaken. If the target has 4 or more Shaken, Fill 2. | A look that counted Shaken. | scared enough, he talks |
| Throw Out the Duds | (1) Exhaust up to 2 cards from your hand. Scry 5. | (0) Exhaust up to 3 cards from your hand. Spent: deal 3 damage to all enemies for each card Exhausted this encounter. | Thin and look. | thin the hand, then pitch it for the pile thrown out |
| Case Board | (2) If your window holds 2 or more cards, your spend limit is 1 higher. | (1) Whenever a step fills, next turn, gain 1 energy and draw 1 card. | Two cards seen for one pitch. | a filled step feeds next turn |
| Caught Red-Handed | Deal 3 damage once for each card you have scried this encounter. Exhaust. | If the target is about to attack, change its intent to Hesitate and deal 24 damage. Otherwise, deal 12 damage. Exhaust. | A scry payoff nobody built. | stop the blow and hit double |
| Size Him Up | Apply 5 Bleeding. | If the target is about to attack, apply 6 Bleeding. Otherwise, draw 2 cards. | Bleeding, and nothing to decide. | bleed him if he swings, draw if not |
| Mutual Friend | Apply 2 Exposed, 1 Shaken and 2 Bleeding. | If the target is about to attack, its attack lands on every other enemy, not on you. Exhaust. | A bit of each status. | his blow lands on his friends |
| Loose Lips | Apply 1 Shaken to all enemies. | Apply 1 Shaken to all enemies. Spent: apply 1 Exposed to all enemies. | A free half card. | free: words scare the room, pitch opens it |
| Sleeve Card | Pocket. Gain 5 Block. Paired: gain 8 Block instead. | Pocket. Gain 5 Block for each enemy about to attack. | Block, and more if Paired: a common shape. | kept until the crowd swings |
| Pass the Hat | Gain 6 Block. Paired: your spend limit is 1 higher this turn. | Gain 4 Block, plus 4 for each Paired card in your hand. | Third of three "Block, and if Paired". | Block for each Paired card held |
| Grease Palm | Your spend limit is 1 higher this turn. Draw 1 card. | Draw 2 cards. Spent: next turn, your spend limit is 1 higher. | Fast Talk without the talk. | pitch it to pitch three next turn |
| Ace in the Hole | Pocket. Paired: draw 2 cards. | Pocket. Draw cards equal to the number of Paired cards in your hand. | Paired or nothing. | kept, a card for each Paired card held |
| Kickback | At the start of your turn, if 2 or more cards in your hand are Paired, gain 1 energy and draw 1 card. | Whenever you play a Paired card, next turn, gain 1 energy. | On the Payroll with another number. | Paired cards played pay energy next turn |
| Cross-Reference | Draw 2 cards. | Draw cards until your hand shows 4 different symbols. | Case File word for word. | draw until the hand shows four symbols |
| Deduce | Fill 1. Exhaust. | Get a Hunch. | A small Fill, while five Habits waited for a Hunch no card gave. | a Hunch without the symbols |
| Index Cards | Gain 6 Block. Spent: gain 2 Block. | Gain 6 Block. Spent: gain 2 Block for each filled step. | Its foot gave 2 Block. | pitch it as Block for the case so far |
| Private Collection | Draw 1 card. Whenever you get a Hunch, next turn, draw cards equal to the number of filled steps. | At the end of your turn, gain 2 Block for each filled step. | A Hunch, then a count, then a turn to wait. | filled steps are Block each turn |
| Telegraphed | Deal 5 damage twice. If your window holds 2 or more cards, deal 5 damage twice. | Deal 12 damage. If the target is about to attack, gain 12 Block. | Two hits and a count of the window. | a hit that also blocks the man who swings |
| Double Cross | Deal 8 damage. Paired: deal 8 damage again. | If the target is not about to attack, deal 16 damage. Otherwise, deal 7 damage. | Blackjack at another size. | hits hard a man who will not swing |
| Dig Up Dirt | Scry 2. Apply Shaken equal to the number of cards in your window. | Apply 1 Exposed to all enemies, plus 1 for each filled step. | Another look that counted itself. | the case so far opens the room |
| Stack the Deck | (1) Scry 3. Put a card from your hand on top of your draw pile. | (0) Put 2 cards from your hand on top of your draw pile. Next turn, gain 2 energy. | A look and a card put back. | put two back for energy tomorrow |
| Squeeze | (1) Apply 2 Exposed. Paired: apply 2 Shaken. | (0) Gain energy equal to the number of different statuses on the target. Exhaust. | Two statuses, more if Paired. | energy for each thing wrong with him |
| Rumor Mill | (2) Apply 2 Shaken and 2 Exposed to all enemies. | (1) Apply 1 Exposed and 1 Shaken. Put the target's Exposed, Shaken and Bleeding on every other enemy too. | Two plain statuses for 2 energy. | what one has, all have |
| Stool Pigeon | Scry 2. If your window holds 3 or more cards, apply 4 Bleeding. | Fill 2. Apply 2 Grit to all enemies. | A look with Bleeding on top. | works the case and makes them meaner |
| Spotter | Scry 1. Paired: scry 4 instead. | Scry 2. Paired: gain 1 Grit. Once a turn. | A look, or a longer look. | free look, Grit if Paired |
| Cast a Wide Net | Scry 1, plus 1 for each different symbol among the other cards in your hand. | Scry 3. Apply Shaken to all enemies equal to the number of different symbols in your window. | A look counted by your hand. | symbols seen scare the room |
| Three-Card Monte | Apply 3 Bleeding. Paired: apply 3 Bleeding to all enemies. | Draw 1 card. Every card in your hand is Paired. (Upgraded, it costs 0 and is played once a turn.) | "Apply 3 Bleeding", again. | makes the hand Paired |
| Burned Bridges | Deal 4 damage, plus 4 for each card Exhausted this encounter. | Deal 20 damage. Your spend limit is 1 lower this turn. | It paid for a pile that was never there. | big hit for a pitch less |
| Crowd Control | Gain 3 Block for each enemy on the board. | Gain 3 Block for each enemy on the board. Spent: deal 2 damage to all enemies for each enemy on the board. | Good words and a dead foot. | Block for a crowd, or pitch it at one |
| The Hard Way | Deal 8 damage. If this defeats the target, Exhaust up to 2 cards from your hand. | Deal 18 damage. Gain 2 Exposed. | A weak hit with two rare clauses. | big hit that leaves you open |
| Settle the Score | Exhaust up to 2 cards from your hand. Apply Bleeding equal to the number of cards Exhausted this encounter. | Apply Bleeding equal to the number of cards you have spent this encounter. | It took three cards to make 2 Bleeding. | Bleeding for every card pitched so far |
| Morning Edition | Draw 1 card. Spent: Fill 1. | Draw 1 card, plus 1 for each enemy coming in next turn. Spent: Fill 1. | "Draw 1 card", like four others. | a card for each man coming in, or a wild |
| Knock Down, Drag Out | Deal 4 damage twice, plus once for each filled step. | Deal 5 damage once for each turn of this encounter. | Closing In at another size. | a hit for each turn gone by |
| Double Shift | Your spend limit is 2 higher this turn. Exhaust. | The next card you play this turn happens twice. | Pitch four, once. | the next card happens twice |
| Snap Judgment | (1) Gain energy equal to the number of cards you played this turn. Exhaust. | (0) Fill 1 for each card you played this turn. Exhaust. | Energy with nothing left to spend it on. | cards played work the case |
| Night Shift | Draw 1 more card each turn. Your spend limit is 1 lower. | Your Block stays from turn to turn. Your spend limit is 1 lower. | A Block deck had no card that kept its Block. | Block stays, for a pitch less |
| Red Eye | Scry 2, plus 1 for each Drunk you have. Drink. | Gain 1 Exposed. Draw 2 cards. Drink. | A drink that looked. | two cards for a drink and being open |
| Gin Rickey | Apply 3 Bleeding. Drink. | Apply 2 Bleeding, plus 1 for each Drunk you have. Drink. | The third "Apply 3 Bleeding" on one page. | Bleeding for each Drunk |
| Bathtub Gin | Gain 3 energy. Drink 2. Exhaust. | Gain 3 energy. Drink 2. Spent: apply 2 Shaken to all enemies. Exhaust. | No use on a turn you mean to stay sober. | energy once, or pitch it to scare the room |
| Run For It | Gain 12 Block. Exhaust. | Gain 15 Block. Next turn, lose 1 energy. | One more size of plain Block. | big Block now, an energy tomorrow |

## Eight that nobody took

These were offered often and wanted never: each said what the card beside it said. Four of them (Hit Him with Everything, Anything Goes, Jimmy, Called Shot) were "N damage, and again for each"; only Hit Him with Everything still is. Now each asks for another turn, or another deck.

| Card | It was | It is | Upgraded | Whose deck, and what it asks | Not like |
|---|---|---|---|---|---|
| Talk Him Down | Apply 1 Shaken. Gain 4 Block for each Shaken on the target. | Apply 2 Shaken. If the target has 10 health or less for each Shaken on it, make it flee. | It fills 2 as well. | Shaken. A small man leaves at once; a big one, a boss too, is worth piling Shaken on. | Lose His Nerve, which stops one blow; Kick Him When He's Down, which wants him hurt |
| A Little Pressure | Apply 2 Bleeding. Spent: apply 1 Shaken to all enemies. | Apply 3 Bleeding. This goes back to your hand. | 1 Shaken with it. | Bleeding, and energy to burn: a whole turn on one man, or pitched when the turn is done with it. | Cheap Shot, one hit and gone |
| Dig In | Gain Block equal to your Block. | Gain 4 Block, plus 8 for each Dig In you've played this case. | It goes on top of your draw pile. | A second copy, a thin deck and a long fight. The first is worse than Duck. | Duck, the same every time |
| Closing In | Deal 5 damage, plus 5 for each filled step. | Deal 6 damage. Whenever a step fills, this comes back to your hand and costs nothing until you use it. | It hits all enemies. | Case workers: fill the steps one a turn, and it is a free blow each time. | Dig Up Dirt, which counts the steps once |
| Method | Whenever you get a Hunch, gain 3 Grit. | The first time you spend each symbol, Fill 1. | And 1 Grit. | A deck with all five at the foot: a card that fits nothing still counts, once for each symbol, so it asks for the pitch you would not have made. | Double Entry, which wants pairs |
| Anything Goes | Apply 1 Exposed for each different symbol among the other cards in your hand. | Every symbol in your hand is wild this turn. | Your spend limit is 1 higher this turn. | Cards with three symbols: they fit whatever the case asks, and the Hunch is the price. | Deduce, which hands you the Hunch |
| Jimmy | Deal 3 damage twice, and again for each Paired card in your hand. | The cards you spent last turn come back to your hand, Paired. Your spend limit is 1 higher this turn. Once a turn. | They cost nothing until you use them. | Paired decks: pitch today what you want to play tomorrow. | Pass the Hat, which counts pairs |
| Called Shot | Scry 2. Deal 3 damage once for each card in your window. | Next turn, deal 18 damage. | Each of your next 2 turns. | Whoever can wait. What you put on him meanwhile counts, and if he is gone it finds the man with the most health. | The Hard Way, which hits now and leaves you open |

**What the test players made of them.** Two hundred drafts on Hard with each pool, the fights left out: how often a card was taken when it was offered. The middle of the pool is 22 in 100.

| Card | Before | After |
|---|---|---|
| Talk Him Down | 17 of 59 | 17 of 100 |
| A Little Pressure | 14 of 75 | 28 of 123 |
| Dig In | 2 of 24 | 20 of 48 |
| Closing In | 1 of 24 | 20 of 39 |
| Method | 0 of 14 | 11 of 32 |
| Anything Goes | 10 of 56 | 20 of 93 |
| Jimmy, before he raised the spend limit | 7 of 57 | 21 of 108 |
| Called Shot | 5 of 71 | 43 of 93 |

Closing In is the one over half, by one card in 39. Talk Him Down and Jimmy are the two a little under the middle. Whole runs with their fights are too few to say anything: seven pairs, one won with the old pool and two with the new.

## What it does to a run

The same 24 deals before and after, on Hard, against the same fights, with the quick test player. The blind player takes a card at random from every page; the one with a person's habits drafts and picks fights as a person does. The first three columns are runs out of 24.

| | Won | Past Act 1 | Past Act 2 | Health lost a fight, fights 1 to 4 | Fights 5 to 8 |
|---|---|---|---|---|---|
| Careful player | 11 → 14 | 18 → 21 | 15 → 18 | 5.2 → 4.3 | 9.9 → 9.0 |
| A person's habits | 12 → 13 | 20 → 19 | 16 → 18 | 7.6 → 7.9 | 7.6 → 6.2 |
| Blind player | 6 → 6 | 16 → 13 | 6 → 7 | 5.3 → 4.5 | 11.7 → 13.2 |

Twenty-four deals can't tell a gain of two or three runs from luck. What they do say:

- **Act 1 is about as hard.** It is about a tenth kinder to the careful player, and no kinder to the blind one.
- **The changed cards get taken.** The careful player and a person's habits took one of them 14 times in 100 when it was offered, and now 20. Of the 51, 21 were offered 8 times or more and never taken; now 13.
- **Caught Red-Handed may be too good.** The test player takes it 7 times in 10.
- **Thirteen are still never taken by the test player:** Canvass, Case Board, Cast a Wide Net, Deduce, Dig Up Dirt, Double Shift, Eyes Open, Knuckle Up, Night Shift, Rumor Mill, Snap Judgment, Sweat Him and Talk Him Down (which has another job since, and is taken). It gives a look at the draw pile no value and only guesses at the new words, so a person's word counts for more here.

## How alike the cards are

`check_pool.py`, before and after:

| | Before | After |
|---|---|---|
| Pairs with the same words, numbers aside | 10 | 2 |
| Pairs with one effect at another size | 41 | 30 |
| Pairs with one job | 49 | 43 |
| Cards in any such pair | 40 | 26 |
| Cards that are only numbers | 18 | 13 |
| Upgrades that are only a bigger number (of 209) | 81 | 87 |

The last row was the next piece of work: it is 4 now ([`upgrades.md`](upgrades.md)).
