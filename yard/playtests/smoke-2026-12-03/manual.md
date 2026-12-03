# Harrow, 1931: the manual

How to play, every rule, every card, relic and Act 1 enemy. No strategy and no spoilers past Act 1.

## Contents

- [Before you start](#start)
- [Cards and symbols](#cards-and-symbols)
- [How a turn goes](#turn)
- [The case track](#case)
- [Spending and the spend limit](#spending)
- [Hunch and the Floor](#hunch-and-floor)
- [Drinking](#drinking)
- [Scry, the window and pairs](#window-and-pairs)
- [Enemies, the Scene and rivals](#enemies)
- [Damage and statuses](#damage-and-statuses)
- [Heat and Stalling](#heat-and-stalling)
- [The run](#the-run)
- [Order of play](#order-of-play)
- [Cards](#cards)
- [Relics](#relics)
- [Act 1 enemies](#enemies-act-1)
- [Glossary](#glossary)

<a id="start"></a>

## Before you start

You play a detective in Harrow, 1931. In each case, enemies and the room itself act against you while you fill the case's steps with the symbols on your cards. The numbered rules below are the game's own; the wiki quotes the same rules, and every one that can be shown is played through the engine as a worked example there.

The game in brief. Each turn you draw 5 cards into a row and have 3 energy (rule 13). You play cards for what their text says, paying their energy cost (rule 15). When you end your turn you may spend up to 2 of the cards left in your hand: a spent card puts its symbols on the case instead of doing what its text says (rules 10, 22). Every encounter has a case, a row of steps filled left to right, and it ends the moment its last step fills (rules 30, 39). Enemies and the Scene show what they will do before they do it (rules 46, 49), and act after you end your turn (rule 51). Your HP carries from case to case, and the run is lost when it reaches 0 (rules 98, 99).

- **You start with:** 70 HP (also your maximum), 99 gold and 10 cards: 2 Jab, 2 Duck, Rough Up, Snoop, Sweet Talk, Shot of Rye, Case File, Gumshoe. On Hard the deck also holds Hangover.
- **Each turn:** 3 energy, 5 cards drawn, and up to 2 cards spent at the end of the turn. Your hand holds at most 10 cards.
- **Each act:** 12 days, with at most 4 off duty.

<a id="cards-and-symbols"></a>

## Cards and symbols

- **1.** There are five symbols: boot, lens, lips, key and book, always listed in that order.
- **2.** A wild symbol counts as any one of the five where a step or a pair reads it, and as no symbol where different symbols are counted, so it never adds a kind for Hunch or Theory.
- **3.** Every card shows 0 to 3 symbols, and most show 1 or 2.
- **4.** Every card is an Attack, a Skill, a Habit or Junk.
- **5.** A Habit stays in play after you play it until the encounter ends, and its text applies the whole time.
- **6.** **Exhaust:** after you play this card, or after it is Exhausted from your hand by an effect, it leaves your deck until the encounter ends.
- **7.** **Both:** when you play this card, its symbols are also spent at the end of the turn, and it does not count toward your spend limit.
- **8.** **Pocket:** if this card is still in your hand at the end of your turn and you did not spend it, it stays in your hand, ahead of the cards you draw next, and stays Paired if it was.
- **9.** **Junk** cards cannot be played or spent, show no symbols, and each one says when it leaves your deck.
- **10.** Spending a card never does what its text says, except its Spent: text, so a spent Drink adds no Drunk and gives no energy.
- **11.** Every card has one upgraded version, printed in full, and a card can be upgraded once.
- **151.** A symbol that an effect makes wild, such as a book under Little Black Book, is a wild everywhere symbols are read: on steps, for Hunch and Theory, and for pairs.

<a id="turn"></a>

## How a turn goes

- **12.** Turn 1 is your first turn in an encounter, and each turn number covers your turn and the enemy turn after it.
- **13.** *(Order)* Your turn starts in this order: your Block is removed (except on turn 1, so Block gained as the encounter starts lasts through your first turn), you lose HP to Bleeding, your Drunk drops by 1 (never below 0), your energy is set to 3, you draw 5 cards, then start-of-turn effects happen, relics in the order you got them and then Habits in the order you played them, and then effects stored for this turn happen.
- **14.** Your hand is a row, and each card you draw goes to its right end.
- **15.** You may play cards in any order while you have the energy to pay for them, and you end your turn when you choose.
- **16.** A card you play leaves your hand at once and reaches your discard pile only after its text has finished.
- **17.** Energy you do not use is lost at the end of your turn.
- **18.** Your hand holds at most 10 cards, and a card you would draw into a full hand stays on top of your draw pile and ends that draw.
- **19.** When you need to draw, your hand is not full and your draw pile is empty, your discard pile is shuffled to form a new draw pile.
- **20.** If your draw pile and your discard pile are both empty, the rest of that draw is lost.
- **21.** *(Order)* Your turn ends in this order: you choose the cards to spend and, if an optional step is open, whether it goes first; end-of-turn effects happen; Hunch is checked, and then effects that watch for a Hunch happen; your symbols are placed, with any wilds those two steps gave; the Floor is checked, and then effects that watch for the Floor happen; each spent card's Spent: text happens, each followed by the effects that watch for that card being spent; the rest of your hand is discarded except Pocket cards and cards an effect keeps; and your Exposed and Shaken each drop by 1.
- **152.** When you draw several cards, the effects of each drawn card, such as Master Plan's and Matchbook's, finish before the next card is drawn.
- **160.** You can play at most 30 cards in one turn.
- **162.** Effects that happen next turn are shown until they happen.
- **164.** "Cards you played this turn" never counts the card that reads it.

<a id="case"></a>

## The case track

Every encounter is a case: a row of steps you fill to close it. These rules say how steps take progress and when the encounter ends.

- **30.** Every encounter has a case: a row of steps that are filled in order, left to right.
- **31.** Only the current step, the leftmost unfilled one, can take progress.
- **32.** A symbol step asks for a number of symbols and lists the ones it accepts, such as "2 of lens or book".
- **33.** When a symbol step fills, your symbols left this turn move on to the next step, and they are lost if that step is not a symbol step and does not fill at once.
- **34.** Progress on a step stays until the encounter ends.
- **35.** A Defeat step fills whenever it is current and no enemy it names is on the board: no enemy at all for "all enemies", no enemy of that type for a type's name, and not the one enemy shown under a character's name for that name.
- **36.** A "Survive N enemy turns" step gains 1 at the end of each enemy turn during which it is the current step.
- **37.** A step with two ways, such as "Defeat all enemies, or 5 of boot or lips", fills when either way is complete.
- **38.** **Fill N** puts N wilds on the case at once, placed like spent symbols, except that a Fill as your turn ends and before your symbols are placed (rule 21) adds its wilds to them.
- **39.** **Victory:** the encounter ends the moment the last step fills and its own on-fill effect has happened, and nothing else happens after that, not even a "when any step fills" reaction or the rest of the effect that filled it.
- **40.** *(Order)* The game checks for victory after every hit, every step that fills and every enemy that is defeated.
- **41.** An **optional step** sits beside the case, never has to be filled, and disappears when the encounter ends.
- **42.** The optional step gets symbols only if you choose to fill it first, and then it takes as many of this turn's symbols and wilds as it can, chosen to leave the case the most it can use, and the rest go to the case as usual.
- **43.** When an optional step fills, its printed reward happens at once.
- **44.** A **Rewrite** replaces an unfilled step with the step it shows and keeps the progress already on it, up to the new step's size.
- **45.** A Rewrite aimed at a step that is already filled does nothing.
- **138.** *(Order)* A step may have an **on-fill** effect, which happens the moment the step fills and before your remaining symbols move on: named enemies flee, enemies arrive, a later step is Rewritten, or an action in a pattern is swapped (rule 139).
- **139.** A pattern can swap one action for another from the moment a named step fills, or for the whole encounter if a named flag is set as it starts, and a shown intent of the old action changes to the new one at once.
- **140.** *(Order)* An enemy whose text says "when any step fills" does that after each step's own on-fill effect.
- **141.** A step can start the encounter with progress, up to its size, for each named flag that is set, counted in symbols on a symbol step and in turns survived on a Survive step.
- **142.** An enemy's Rewrite aimed at "its case's step" aims at the step its case names for that enemy, and an enemy that arrives during the encounter takes the step named for its case's first enemy of that type.
- **161.** Without a profile, as in a simulation, Act 1's cold-open variant is chosen by a roll on the run's seed.

<a id="spending"></a>

## Spending and the spend limit

- **22.** At the end of your turn you may spend cards from your hand, up to your spend limit.
- **23.** Your spend limit is 2, plus any increases, minus any Drunk penalty (rule 84), and never below 0.
- **24.** A change to your spend limit lasts only for the current turn unless it says otherwise.
- **25.** Spent cards go to your discard pile, in the order they sat in your hand from left to right, before their symbols are placed.
- **27.** The game places your spent symbols and wilds so as to finish the most steps, and then to leave the most progress on the step that ends up current, so the order you pick cards in never matters.
- **28.** Symbols the case cannot use this turn are lost.

<a id="hunch-and-floor"></a>

## Hunch and the Floor

Two rules give you wild symbols when you spend.

- **26.** **Hunch:** if the cards you spend in a turn, Both cards included, show 4 different symbols in all, you get 1 wild, and if they show all 5 you get 2.
- **29.** **Floor:** if you spent 2 or more cards, Both cards included, and nothing at all went onto a step this turn, you get 1 wild, which is placed on the case.

<a id="drinking"></a>

## Drinking

- **80.** A card with **Drink N** adds N Drunk when you play it, and "Drink" alone means Drink 1.
- **81.** You cannot play a Drink card that would take your Drunk above 4, so a Drink card that adds no Drunk, such as the one Hip Flask makes free, can be played at any Drunk.
- **82.** Your Drunk drops by 1 at the start of your turn (rule 13).
- **83.** Your Drunk resets to 0 when an encounter ends.
- **84.** Your spend limit is lower by your Drunk minus 2, never by less than 0, and an effect that raises that 2, such as Iron Liver's 3, replaces it, the largest such number counting.

<a id="window-and-pairs"></a>

## Scry, the window and pairs

- **85.** Your **window** is the cards on top of your draw pile that you have seen, in order, and you can look at it at any time.
- **86.** **Scry N:** reveal the next N unseen cards of your draw pile one at a time, and put each one anywhere in your window or into your discard pile.
- **87.** Scry stacks: scry 3 then scry 1 lets you order three cards and then place the fourth anywhere among them.
- **88.** You draw from the front of your window first.
- **89.** A card put on top of your draw pile joins the front of your window.
- **90.** If your draw pile has fewer unseen cards than a scry asks for, the scry reveals what is there and does not shuffle, and a scry of 0 or less does nothing.
- **91.** When you draw a card, if it shares a symbol with the card just to its left in your hand, both cards become **Paired**.
- **92.** A wild shares a symbol with every card, and a card with no symbols shares none.
- **93.** A card stays Paired until it leaves your hand, and playing or spending its neighbour does not change that.
- **94.** "Paired:" text on a card applies only while that card is Paired.
- **157.** A card that "becomes Paired" as you draw it is the drawn card only, not the card to its left that it pairs with, so Matchbook gives Block once per draw.
- **163.** A spent card counts as Paired if it was Paired when it left your hand.

<a id="enemies"></a>

## Enemies, the Scene and rivals

- **46.** Enemies stand in a row, and each shows its intent: what it will do on the next enemy turn.
- **47.** The number in a shown intent is the hit as it will land if you end your turn now: it counts your statuses after your Exposed and Shaken drop at the end of your turn, the enemy's Grit after Heat, and the statuses that the intents before it in that enemy turn apply.
- **48.** Each enemy and each Scene follows a fixed pattern given in plain sentences on its wiki page, and any random choice in it is made when the intent is shown, never when it acts.
- **49.** Every encounter has a Scene, which shows an intent each turn, such as "1 or 2 Sewer Rats arrive" or "Fire: 3 damage to you", and which cards cannot target.
- **51.** *(Order)* The enemy turn goes in this order: from the Heat turn on, every enemy gains 1 Grit; each enemy acts, one at a time from left to right; the Scene acts; and then Stalling (rule 153) is checked.
- **52.** *(Order)* Each enemy acts in this order: its Block is removed, it loses HP to Bleeding, and then it does its intent.
- **53.** *(Order)* After Stalling is checked, Survive steps gain 1, every enemy's Exposed and Shaken drop by 1, and then every enemy and the Scene show their next intents.
- **54.** Enemies that arrive join the right end of the row; one that arrives during your turn shows its intent at once and acts in the enemy turn that follows, and one that arrives during the enemy turn shows its first intent with the others (rule 53) and first acts in the next enemy turn.
- **55.** An arrival that says "up to N" brings enemies only until N of that enemy are on the board.
- **56.** A card that changes an intent replaces only that one action, and the pattern then goes on as if the original action had happened.
- **57.** **Hesitate** is an intent that does nothing.
- **58.** An enemy at 0 HP is defeated and removed at once, and an enemy that flees is defeated too.
- **59.** Defeated enemies give no reward, because rewards come only from closing the case.
- **60.** A **rival** has a meter of boxes shown beside the case, and the Advance intents of the enemies or the Scene its case names fill those boxes.
- **61.** When a rival's meter fills, its printed result, which may summon enemies, Rewrite steps and set flags, happens once, and the encounter still ends only when the case closes.
- **62.** An enemy stops advancing a meter when it is defeated.
- **63.** Some intents add a Junk card to your discard pile or to the top of your draw pile.
- **143.** Some enemy intents add Drunk to you, never taking it above 4.
- **144.** Some effects add a **temporary** card to your hand, or to your discard pile if your hand is full; it is not drawn, so it never becomes Paired by rule 91, and it leaves your deck when the encounter ends.
- **146.** A case can show one of its own enemies under a character's name and portrait, either fixed or chosen by a roll among the listed cases closed this run with a fallback, an enemy that arrives later shows no such name, unless its arrival names one, and the name never changes what the enemy does.
- **154.** **Incoming** on the screen is what the coming enemy turn will do to you if you end your turn now: the shown hits of the Scene and of every enemy that will live to act, plus Stalling, given in all and after your current Block absorbs what it can of the hits.
- **155.** An intent shows its action's name and what it does, such as "Bite 2" or "Call the Boys: 1 Goon arrives", except that a Scene's arrival shows only what arrives ("1 Sewer Rat arrives"), and an action that does nothing shows no intent unless it is Hesitate.

<a id="damage-and-statuses"></a>

## Damage and statuses

- **64.** An attack is damage from an Attack card or from an enemy's attack intent, and damage from Skills, Habits, relics and the Scene is not an attack.
- **65.** *(Order)* Each hit of an attack is worked out in this order: start from its number, add the attacker's Grit, multiply by 1.5 if the target is Exposed, multiply by 0.75 if the attacker is Shaken, round down, and then the target's Block absorbs what it can.
- **66.** Damage that is not an attack is changed by no status, and Block absorbs it.
- **67.** Damage that hits several times works out each hit separately, and damage aimed at several enemies hits each of them, left to right, before its next hit.
- **68.** *(Order)* An effect does its parts one at a time in the order written, and a part on several targets works on the targets on the board as that part starts, one at a time from left to right.
- **69.** *(Order)* After each hit, the game first checks whether you are at 0 HP, then removes defeated enemies and fills any Defeat step they complete, and then checks for victory.
- **70.** If an enemy dies while an effect is aimed at it, the rest of that effect does nothing to it.
- **71.** A card that targets an enemy can be played only while an enemy is on the board, and a card without a target can always be played.
- **72.** **Block** absorbs damage and is removed when its owner's turn starts (for an enemy, when it acts), except that yours lasts through turn 1 (rule 13).
- **73.** **Grit** adds 1 damage per stack to each hit of its owner's attacks and lasts until the encounter ends.
- **74.** **Exposed** makes its owner take 50% more attack damage.
- **75.** **Shaken** makes its owner deal 25% less attack damage.
- **76.** Exposed and Shaken each lose 1 stack at the end of their owner's side's turn: yours at the end of your turn, and enemies' after the Scene acts.
- **77.** **Bleeding** makes its owner lose HP equal to its stacks when the owner's turn starts (for an enemy, when it acts), then loses 1 stack, and Block does not stop it.
- **78.** The statuses are Grit, Exposed, Shaken and Bleeding (Block and Drunk are not statuses), and statuses of the same name add their stacks together.
- **79.** Each status an effect applies triggers whatever watches for it before the next status is applied, while applying 0 stacks applies nothing and a status a rule adds, such as Heat's Grit, triggers nothing.
- **156.** A status "you apply" is one from your cards, Habits or relics, while an effect that watches for statuses put on you, and any enemy's effect that watches for statuses, counts a status from anyone, unless it names an enemy.

<a id="heat-and-stalling"></a>

## Heat and Stalling

A case that runs long gets harder.

- **50.** Every encounter shows its Heat turn.
- **153.** **Stalling:** from the Heat turn on, at the end of an enemy turn in which no enemy was ever on the board, you lose HP equal to the number of Heat turns so far (1 on the Heat turn, 2 on the turn after, and so on), Block does not stop it, and the screen shows it beside the intents whenever it will happen.
- **159.** From the 12th Heat turn on, Stalling (rule 153) is paid at the end of every enemy turn, whether or not an enemy is on the board.

<a id="the-run"></a>

## The run

### Encounters and what closing a case gives

- **95.** *(Order)* An encounter starts in this order: your deck is shuffled to form your draw pile; your Drunk, Block and statuses are cleared; start-of-encounter effects happen in the order you got them; every enemy and the Scene show their first intents; and your first turn starts.
- **96.** *(Order)* When you close a case, you heal 5 HP, gain its gold, take any relic, choose 1 of 3 cards or skip, and then its follow-up leads join the board.
- **97.** When an encounter ends, Exhausted cards and Habits return to your deck, and your Drunk, Block and statuses are cleared.
- **98.** Your HP carries over between encounters and cannot go above your max HP of 70.
- **99.** When your HP reaches 0 the run is lost, and the next run starts from the beginning.
- **100.** A case pays 15 gold, an elite case 30 gold and a relic drawn evenly from the common, uncommon and rare relics you do not own (soured or not), and a boss case 100 gold.
- **101.** After the Act 1 and Act 2 bosses you also heal 75% of your missing HP, rounded down, choose 1 of 3 boss relics, and choose your card from 3 rares.
- **102.** Closing the Act 3 boss's case wins the run once you have taken its rewards (rule 96).
- **103.** A **flag** is a named fact about the run, such as "the letter burned", and it lasts until the run ends.
- **104.** Flags are set by closing a case, filling an optional step, a rival's result or a lead going cold, as each one says.
- **105.** A lead or case that reads a flag shows the change on the lead before you choose it, or, for a cold open or a boss, when the encounter starts.

### Days and leads

- **106.** An act has 12 days, and on each day you do exactly one thing.
- **107.** Day 1 is the act's cold open, a fixed case (in Act 1, one of three, rule 150), and day 12 is the act's boss.
- **108.** On days 2 to 11 you follow a lead from the board or take an off-duty action.
- **109.** You may take at most 4 off-duty actions in an act, and unused ones are lost when the act ends.
- **110.** The off-duty actions are **Rest** (heal 30% of max HP, rounded down), **Study** (upgrade 2 cards) and **the Fence** (visit the shop).
- **111.** If no lead is open and you have no off-duty action left, you walk the beat: you play a random street case.
- **112.** Each lead shows its hint text, one hint symbol (one per route for a split lead), its reward, the last day it is open, what happens if it goes cold, and a red pencil mark if its case holds an elite.
- **113.** A lead's hint symbol is the symbol named by the most steps of its case, where a step names each of its symbols once, a Defeat step or way names boot, an optional step does not count, and a case whose steps name nothing hints boot, and a tie goes to the symbol named earliest along the case and then to the first in symbol order.
- **114.** Three leads are on the board on day 2, and one new lead arrives on each of days 3 to 10.
- **115.** *(Order)* Each day from day 3 starts in this order: leads past their last day go cold, and then the day's new lead arrives.
- **116.** The board never holds more than 4 leads that are not follow-ups, so when another one arrives, the one of them with the earliest last day (the older on a tie, never the midpoint or Hard's first elite) is pushed out first, and a lead pushed out vanishes, never souring or setting a flag.
- **117.** Follow-up leads join the board whatever its size, never count toward the 4, and stay open for their full lifespan, their last day being the day they join plus their lifespan.
- **118.** A lead that goes cold leaves the board and does what it showed: it **vanishes**; it **sours** into a harder version, open for 2 days, that pays gold but no card and vanishes if it goes cold in turn; or it has a **consequence**, which sets a flag that changes a named later case.
- **119.** Following a lead plays its case, and following one route of a split lead (rule 147) closes the other route.
- **120.** Each act's midpoint lead is day 4's new lead, never goes cold, and must be followed on day 11 if it is still open then.
- **121.** Each act offers 2 elite leads, the first arriving on a rolled day of 2, 3 or 5 (on day 2, as one of the three leads) and the second on a rolled day from 6 to 9.
- **122.** Each case is played at most once in a run, except street cases.
- **145.** A Junk card that leaves at the end of the act stays in your deck through every encounter until the act's boss case closes.
- **147.** A **split lead** shows one text and two routes, each with its own case and its own hint symbol by rule 113.
- **148.** The harder version of a soured lead is its case with the Heat turn 1 earlier and its largest symbol step (as rule 136 picks it) asking for 1 more symbol, on top of any Hard changes.
- **149.** Each day's new lead, other than the midpoint and the elite leads, is drawn from the act's leads that are not follow-ups and have not been offered, and is a street lead when none is left.
- **158.** Leads still open when the act ends go cold, and one that would sour vanishes instead.

### Rewards, the Fence and upgrades

- **123.** A card reward offers 3 different cards, each common, uncommon or rare at 60/37/3% after a normal case and 50/40/10% after an elite case.
- **124.** **Rare pity:** a bonus that starts at −5 points rises by 1 for each common card offered and resets to −5 when a rare is offered, and it is added to the rare chance and taken from the common chance, the rare chance never going below 0, so the three chances always add up to 100%.
- **125.** In Act 2 each common or uncommon card offered has a 25% chance to come upgraded, and in Act 3 a 50% chance.
- **126.** The Fence sells 6 cards at rule 123's odds after a normal case without pity, one of them at half price, 3 relics from the relics you do not own other than boss relics, and one card removal, with new stock on every visit.
- **127.** Cards cost 50, 75 or 150 gold by rarity, relics 150, 250 or 300 (a Fence-only relic 150), and a removal 75 plus 25 for each removal already bought this run.
- **128.** You start each run with 99 gold.

### Difficulty

- **130.** You choose Regular or Hard at the start of a run.
- **131.** On Hard, every lead is open 1 day less than on Regular, but never less than 1 day.
- **132.** On Hard, each act offers 3 elite leads, the third arriving on a rolled day from 3 to 10 other than day 4 and the other elites' days, and the first one never goes cold and must be followed by day 10.
- **133.** On Hard, you heal 3 HP after a case and 50% of your missing HP after a boss.
- **134.** On Hard, every Heat turn comes 1 turn earlier.
- **135.** On Hard, your starting deck holds Hangover, a Junk card that can never be removed.
- **136.** On Hard, in Acts 2 and 3 the largest symbol step of every case, counting a two-way step's symbol way and taking the earliest on a tie, asks for 1 more symbol.
- **137.** On Hard, elites and bosses have 10% more HP, rounded up.

### Randomness and your profile

- **129.** Each random roll comes from its own stream, named for what it decides (a shuffle by encounter and shuffle count, an intent by encounter, actor and turn, the Scene's arrivals included, a card offer by case, the Fence by act and visit, a new lead by act and day), so a choice you make never changes how an unrelated roll falls.
- **150.** Your **profile** records how many runs you have finished and how far each got; it chooses only the Room 9 scene and Act 1's cold-open variant (an unseen one first), and a seeded replay names that variant, so the profile never changes what a seed deals.

<a id="order-of-play"></a>

## Order of play

The timing rules from the sections above, together: what always happens first, and in what order.

- **13.** *(Order)* Your turn starts in this order: your Block is removed (except on turn 1, so Block gained as the encounter starts lasts through your first turn), you lose HP to Bleeding, your Drunk drops by 1 (never below 0), your energy is set to 3, you draw 5 cards, then start-of-turn effects happen, relics in the order you got them and then Habits in the order you played them, and then effects stored for this turn happen.
- **21.** *(Order)* Your turn ends in this order: you choose the cards to spend and, if an optional step is open, whether it goes first; end-of-turn effects happen; Hunch is checked, and then effects that watch for a Hunch happen; your symbols are placed, with any wilds those two steps gave; the Floor is checked, and then effects that watch for the Floor happen; each spent card's Spent: text happens, each followed by the effects that watch for that card being spent; the rest of your hand is discarded except Pocket cards and cards an effect keeps; and your Exposed and Shaken each drop by 1.
- **40.** *(Order)* The game checks for victory after every hit, every step that fills and every enemy that is defeated.
- **51.** *(Order)* The enemy turn goes in this order: from the Heat turn on, every enemy gains 1 Grit; each enemy acts, one at a time from left to right; the Scene acts; and then Stalling (rule 153) is checked.
- **52.** *(Order)* Each enemy acts in this order: its Block is removed, it loses HP to Bleeding, and then it does its intent.
- **53.** *(Order)* After Stalling is checked, Survive steps gain 1, every enemy's Exposed and Shaken drop by 1, and then every enemy and the Scene show their next intents.
- **65.** *(Order)* Each hit of an attack is worked out in this order: start from its number, add the attacker's Grit, multiply by 1.5 if the target is Exposed, multiply by 0.75 if the attacker is Shaken, round down, and then the target's Block absorbs what it can.
- **68.** *(Order)* An effect does its parts one at a time in the order written, and a part on several targets works on the targets on the board as that part starts, one at a time from left to right.
- **69.** *(Order)* After each hit, the game first checks whether you are at 0 HP, then removes defeated enemies and fills any Defeat step they complete, and then checks for victory.
- **95.** *(Order)* An encounter starts in this order: your deck is shuffled to form your draw pile; your Drunk, Block and statuses are cleared; start-of-encounter effects happen in the order you got them; every enemy and the Scene show their first intents; and your first turn starts.
- **96.** *(Order)* When you close a case, you heal 5 HP, gain its gold, take any relic, choose 1 of 3 cards or skip, and then its follow-up leads join the board.
- **115.** *(Order)* Each day from day 3 starts in this order: leads past their last day go cold, and then the day's new lead arrives.
- **138.** *(Order)* A step may have an **on-fill** effect, which happens the moment the step fills and before your remaining symbols move on: named enemies flee, enemies arrive, a later step is Rewritten, or an action in a pattern is swapped (rule 139).
- **140.** *(Order)* An enemy whose text says "when any step fills" does that after each step's own on-fill effect.

<a id="cards"></a>

## Cards

111 cards. Cost is in energy, with the upgraded cost in brackets where it changes. Cards are the same on Regular and Hard.

### Starter cards

| Card | Type | Cost | Symbols | Text | Upgraded |
|---|---|---|---|---|---|
| Case File | Skill | 1 (0) | lens, book | Draw 2 cards. | Costs 0. Draw 2 cards. |
| Duck | Skill | 1 | key | Gain 5 Block. | Gain 8 Block. |
| Gumshoe | Attack | 1 | lens, key | Deal 4 damage. Gain 4 Block. | Deal 6 damage. Gain 6 Block. |
| Jab | Attack | 1 | boot | Deal 6 damage. | Deal 9 damage. |
| Rough Up | Attack | 2 | boot | Deal 9 damage. Apply 1 Exposed. | Deal 11 damage. Apply 2 Exposed. |
| Shot of Rye | Skill | 0 | lips | Gain 1 energy. Drink. | Gain 1 energy. Draw 1 card. Drink. |
| Snoop | Skill | 1 | lens | Scry 3. Draw 1 card. | Scry 4. Draw 1 card. |
| Sweet Talk | Skill | 1 | lips | Apply 2 Shaken. | Apply 3 Shaken. |

### Common cards

| Card | Type | Cost | Symbols | Text | Upgraded |
|---|---|---|---|---|---|
| Applejack | Skill | 0 | key | Gain 1 energy. Gain 4 Block. Drink. | Gain 1 energy. Gain 7 Block. Drink. |
| Black Coffee | Skill | 1 | key | Your Drunk becomes 0. Draw 2 cards. Exhaust. | Your Drunk becomes 0. Draw 3 cards. Exhaust. |
| Bluff | Skill | 1 (0) | lips, lips | Change an enemy's intent to Hesitate. Exhaust. | Costs 0. Change an enemy's intent to Hesitate. Exhaust. |
| Bourbon | Skill | 0 | lips | Gain 2 energy. Drink. | Gain 2 energy. Draw 1 card. Drink. |
| Brass Tacks | Attack | 1 | lips | Deal 8 damage. If this defeats the target, draw 1 card. | Deal 11 damage. If this defeats the target, draw 1 card. |
| Canvass | Skill | 1 | lens, lips | Scry 4. | Scry 6. |
| Cheap Shot | Attack | 1 | boot, wild | Deal 5 damage. Apply 2 Bleeding. | Deal 7 damage. Apply 3 Bleeding. |
| Coffee Royale | Skill | 0 | lens | Gain 1 energy. Scry 3. Drink. | Gain 1 energy. Scry 5. Drink. |
| Cross-Reference | Skill | 1 | lens, key, book | Draw 2 cards. | Draw 3 cards. |
| Deduce | Skill | 1 | book | Fill 1. Exhaust. | Fill 2. Exhaust. |
| Fire Escape | Skill | 1 | boot | Gain 5 Block. Next turn, gain 5 Block. | Gain 7 Block. Next turn, gain 7 Block. |
| Flurry | Attack | 1 | boot, key | Deal 3 damage 3 times. | Deal 4 damage 3 times. |
| Get Under His Skin | Skill | 1 | lips | Apply 2 Exposed and 1 Shaken. | Apply 3 Exposed and 2 Shaken. |
| Haymaker | Attack | 2 | boot | Deal 15 damage. | Deal 20 damage. |
| Index Cards | Skill | 1 | boot, lips, book | Gain 6 Block. Spent: gain 2 Block. | Gain 9 Block. Spent: gain 3 Block. |
| Inside Man | Skill | 1 | lens, key | Gain 6 Block. Paired: gain 1 energy. | Gain 9 Block. Paired: gain 1 energy. |
| Jimmy | Skill | 1 | wild | Gain 4 Block, plus 2 for each Paired card in your hand. | Gain 5 Block, plus 3 for each Paired card in your hand. |
| Make the Connection | Skill | 1 | lips | Draw 1 card, plus 1 for each filled step. | Draw 2 cards, plus 1 for each filled step. |
| Needle Beer | Attack | 0 | boot | Deal 5 damage. Gain 1 energy. Drink. | Deal 8 damage. Gain 1 energy. Drink. |
| Off the Books | Skill | 0 | wild | Fill 1 on the optional step. Exhaust. | Fill 2 on the optional step. Exhaust. |
| Peephole | Skill | 0 | wild | Scry 2. | Scry 3. |
| Pick the Lock | Skill | 0 | key | Draw 1 card. Paired: draw 2 cards instead. | Draw 2 cards. Paired: draw 3 cards instead. |
| Rotgut | Skill | 0 | wild | Gain 1 energy, plus 1 for each Drunk you have. Drink 2. | Gain 2 energy, plus 1 for each Drunk you have. Drink 2. |
| Shoe Leather | Attack | 1 | lens | Deal 5 damage. Scry 2. | Deal 7 damage. Scry 3. |
| Sleeve Card | Skill | 1 | key, book | Pocket. Gain 5 Block. Paired: gain 8 Block instead. | Pocket. Gain 7 Block. Paired: gain 11 Block instead. |
| Spit on Your Hands | Attack | 1 | boot, key | Deal 5 damage. Spent: gain 1 Grit. | Deal 8 damage. Spent: gain 1 Grit. |
| Stakeout | Skill | 1 | lens | Gain 3 Block, plus 1 for each card in your window. | Gain 4 Block, plus 2 for each card in your window. |
| Sucker Punch | Attack | 1 | boot, lens | Apply 1 Exposed. Deal 3 damage twice. | Apply 2 Exposed. Deal 3 damage twice. |
| Talk Him Down | Skill | 1 | key | Apply 1 Shaken. Gain 2 Block, plus 2 for each Shaken on the target. | Apply 2 Shaken. Gain 2 Block, plus 2 for each Shaken on the target. |
| Walk It Off | Skill | 1 | book | Gain 8 Block. | Gain 11 Block. |

### Uncommon cards

| Card | Type | Cost | Symbols | Text | Upgraded |
|---|---|---|---|---|---|
| Absinthe | Skill | 0 | lips, book | Draw 3 cards. Drink 2. | Draw 4 cards. Drink 2. |
| Ace in the Hole | Skill | 0 | lips, key | Pocket. Paired: draw 2 cards. | Pocket. Paired: draw 3 cards. |
| Bar Brawl | Attack | 2 | boot, lips | Deal 4 damage to all enemies twice. | Deal 6 damage to all enemies twice. |
| Bathtub Gin | Skill | 0 | wild | Gain 3 energy. Drink 2. Exhaust. | Gain 3 energy. Drink 2. |
| Beat Him to It | Skill | 1 | lens | Take 2 boxes off the rival's meter. Draw 2 cards. | Take 3 boxes off the rival's meter. Draw 2 cards. |
| Burned Bridges | Attack | 1 | book | Deal 4 damage, plus 3 for each card Exhausted this encounter. | Deal 5 damage, plus 4 for each card Exhausted this encounter. |
| Clear Your Head | Skill | 1 (0) | wild | Exhaust up to 2 cards from your hand. Gain energy equal to the number of cards Exhausted this encounter. Exhaust. | Costs 0. Exhaust up to 2 cards from your hand. Gain energy equal to the number of cards Exhausted this encounter. Exhaust. |
| Closing In | Attack | 1 | lips | Deal 4 damage, plus 4 for each filled step. | Deal 5 damage, plus 5 for each filled step. |
| Cold Feet | Skill | 1 | book | Take 2 boxes off the rival's meter. Apply 2 Shaken to all enemies. | Take 3 boxes off the rival's meter. Apply 2 Shaken to all enemies. |
| Combination | Attack | 1 | boot | Deal 4 damage once for each card you played this turn. | Deal 5 damage once for each card you played this turn. |
| Cross-Check | Skill | 1 | lens, book | Scry 3. If your window shows 4 or more different symbols, draw 2 cards. | Scry 4. If your window shows 4 or more different symbols, draw 2 cards. |
| Crowd Control | Skill | 1 | key | Gain 3 Block for each enemy on the board. | Gain 4 Block for each enemy on the board. |
| Dig Up Dirt | Skill | 1 | lens, lips | Scry 2. Apply Shaken equal to the number of cards in your window. | Scry 3. Apply Shaken equal to the number of cards in your window. |
| Double Cross | Attack | 1 | boot, key | Deal 7 damage. Paired: deal 7 damage again. | Deal 9 damage. Paired: deal 9 damage again. |
| Dragnet | Attack | 2 | lens | Deal 4 damage to all enemies. Scry 3. | Deal 6 damage to all enemies. Scry 4. |
| Elementary | Attack | 1 | lens | Deal 3 damage for each different symbol in your window. | Deal 4 damage for each different symbol in your window. |
| Every Angle | Attack | 1 | lens, lips | Deal 4 damage, plus 4 for each different status on the target. | Deal 5 damage, plus 5 for each different status on the target. |
| Eyes Open | Skill | 1 | lips | Scry 3. If your window holds 4 or more cards, gain 1 energy. | Scry 4. If your window holds 5 or more cards, gain 1 energy. |
| Filing System | Habit | 1 (0) | key, book | Whenever you spend a card, gain 2 Block. | Costs 0. Whenever you spend a card, gain 2 Block. |
| Follow the Trail | Skill | 2 (1) | lens | Draw cards equal to the number of cards in your window. | Costs 1. Draw cards equal to the number of cards in your window. |
| Grease Palm | Skill | 1 | lips, key | Your spend limit is 1 higher this turn. Draw 1 card. | Your spend limit is 1 higher this turn. Draw 2 cards. |
| Inside Job | Skill | 1 | book | The next card you play this turn has Both. Draw 1 card. | The next card you play this turn has Both. Draw 2 cards. |
| Iron Jaw | Skill | 1 | key | Gain 4 Block, plus 2 for each Grit you have. | Gain 6 Block, plus 3 for each Grit you have. |
| Knuckle Up | Skill | 1 | boot | Gain 2 Grit. Exhaust. | Gain 3 Grit. Exhaust. |
| Lateral Thinking | Skill | 1 | book, wild | Draw 2 cards. If the other cards in your hand show 4 or more different symbols, gain 1 energy. | Draw 3 cards. If the other cards in your hand show 4 or more different symbols, gain 1 energy. |
| Long Way Round | Habit | 1 (0) | book, wild | Whenever you scry, draw 1 card. | Costs 0. Whenever you scry, draw 1 card. |
| Loose Lips | Skill | 0 | wild | Apply 1 Shaken to all enemies. | Apply 2 Shaken to all enemies. |
| Loose Thread | Skill | 1 (0) | boot, lips, key | Draw 1 card. Spent: next turn, draw 2 cards. | Costs 0. Draw 1 card. Spent: next turn, draw 2 cards. |
| Low Blow | Attack | 1 | lens, lips | Deal 4 damage. Apply Exposed equal to your Grit. | Deal 7 damage. Apply Exposed equal to your Grit. |
| Lucky Break | Skill | 1 | wild, wild | Draw 1 card. | Draw 2 cards. |
| Mark | Skill | 1 | lips, key | Apply 4 Bleeding. | Apply 6 Bleeding. |
| Marked Bill | Skill | 0 | key, wild | Pocket. Paired: gain 1 energy. Spent: next turn, draw 1 card. Exhaust. | Pocket. Paired: gain 2 energy. Spent: next turn, draw 1 card. Exhaust. |
| Mean Drunk | Habit | 1 (0) | lips | Whenever you play a Drink card, gain 1 Grit. | Costs 0. Whenever you play a Drink card, gain 1 Grit. |
| Mutual Friend | Skill | 1 | book | Apply 1 Exposed, 1 Shaken and 1 Bleeding. | Apply 2 Exposed, 2 Shaken and 2 Bleeding. |
| Night Owl | Skill | 0 | wild | Draw 1 card. Spent: next turn, gain 1 energy. | Draw 1 card. Spent: next turn, gain 1 energy and draw 1 card. |
| Paper Trail | Attack | 2 | lens, book | Deal 3 damage for each card in your window. | Deal 4 damage for each card in your window. |
| Process of Elimination | Skill | 1 | lens, book | Exhaust up to 2 cards from your hand. Draw 2 cards. | Exhaust up to 3 cards from your hand. Draw 2 cards. |
| Rainy Day Fund | Habit | 1 (0) | key | At the end of your turn, gain 3 Block for each energy you have. | Costs 0. At the end of your turn, gain 3 Block for each energy you have. |
| Rumor Mill | Skill | 2 (1) | lips, book | Apply 2 Shaken and 2 Exposed to all enemies. | Costs 1. Apply 2 Shaken and 2 Exposed to all enemies. |
| Sacramental Wine | Skill | 0 | book | Gain 1 energy. Fill 1. Drink 2. Exhaust. | Gain 2 energy. Fill 1. Drink 2. Exhaust. |
| Second Opinion | Skill | 1 | wild | Fill 2 on the optional step. Draw 1 card. | Fill 3 on the optional step. Draw 1 card. |
| Squeeze | Skill | 1 | lips, key | Apply 2 Exposed. Paired: apply 2 Shaken. | Apply 3 Exposed. Paired: apply 3 Shaken. |
| Stack the Deck | Skill | 1 | lens, key | Scry 3. Put a card from your hand on top of your draw pile. | Scry 4. Put a card from your hand on top of your draw pile. |
| Telegraphed | Attack | 2 | boot, lens | Deal 4 damage twice. If your window holds 4 or more cards, deal 4 damage twice. | Deal 5 damage twice. If your window holds 4 or more cards, deal 5 damage twice. |
| Theory | Attack | 1 | boot, book | Deal 3 damage for each different symbol among the other cards in your hand. | Deal 4 damage for each different symbol among the other cards in your hand. |
| Throw Him Out | Attack | 2 | boot, wild | Deal 12 damage. If this defeats the target, Fill 1. | Deal 16 damage. If this defeats the target, Fill 2. |
| Tip-Off | Skill | 0 | lips, key | Draw 2 cards. Put 2 cards from your hand on top of your draw pile. | Draw 3 cards. Put 2 cards from your hand on top of your draw pile. |
| Train of Thought | Habit | 1 (0) | book | Whenever you get a Hunch, next turn, gain 1 energy and draw 1 card. | Costs 0. Whenever you get a Hunch, next turn, gain 1 energy and draw 1 card. |
| Twist the Knife | Skill | 1 | boot | Apply 2 Shaken. If the target has 4 or more Shaken, Fill 1. | Apply 3 Shaken. If the target has 4 or more Shaken, Fill 1. |
| Under the Table | Skill | 1 | lips | Your spend limit is 1 lower this turn. Gain 2 energy. Draw 2 cards. Exhaust. | Your spend limit is 1 lower this turn. Gain 2 energy. Draw 3 cards. Exhaust. |

### Rare cards

| Card | Type | Cost | Symbols | Text | Upgraded |
|---|---|---|---|---|---|
| Ahead of the Story | Habit | 2 (1) | lens | The front card of your window may be one of the cards you spend. | Costs 1. The front card of your window may be one of the cards you spend. |
| Back Alley Rules | Habit | 1 (0) | book | Whenever an enemy is defeated on your turn, gain 1 energy and draw 1 card. | Costs 0. Whenever an enemy is defeated on your turn, gain 1 energy and draw 1 card. |
| Bad Temper | Habit | 1 (0) | boot, key | Whenever an enemy applies a status to you, gain 1 Grit. | Costs 0. Whenever an enemy applies a status to you, gain 1 Grit. |
| Case Board | Habit | 2 (1) | lens, book | If your window holds 4 or more cards, your spend limit is 1 higher. | Costs 1. If your window holds 4 or more cards, your spend limit is 1 higher. |
| Con Artist | Habit | 2 (1) | lips | Whenever you apply a status to an enemy, deal 3 damage to it. | Costs 1. Whenever you apply a status to an enemy, deal 3 damage to it. |
| Crime Scene | Skill | 1 (0) | key, book | Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust. | Costs 0. Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust. |
| Double Dealing | Habit | 2 (1) | boot | Whenever you spend a Paired card, Fill 1. | Costs 1. Whenever you spend a Paired card, Fill 1. |
| Double Shift | Skill | 1 (0) | wild | Your spend limit is 2 higher this turn. Exhaust. | Costs 0. Your spend limit is 2 higher this turn. Exhaust. |
| Dutch Courage | Skill | 0 | boot | Gain Grit equal to your Drunk. Exhaust. | Gain Grit equal to your Drunk. Gain 1 energy. Exhaust. |
| Eureka | Habit | 1 (0) | book, book | Each Hunch gives you 1 more wild. | Costs 0. Each Hunch gives you 1 more wild. |
| Everybody Freeze | Skill | 1 (0) | lips, book | Change every enemy's intent to Hesitate. Exhaust. | Costs 0. Change every enemy's intent to Hesitate. Exhaust. |
| Leap of Logic | Skill | 2 (1) | book | Fill 1 for each different symbol among the other cards in your hand. Exhaust. | Costs 1. Fill 1 for each different symbol among the other cards in your hand. Exhaust. |
| Master Plan | Habit | 2 (1) | key, key | Each card you draw is Paired. | Costs 1. Each card you draw is Paired. |
| Mind Palace | Habit | 2 (1) | book, wild | Hunch needs 3 different symbols, not 4. | Costs 1. Hunch needs 3 different symbols, not 4. |
| Night Shift | Habit | 1 (0) | boot | Draw 1 more card each turn. Your spend limit is 1 lower. | Costs 0. Draw 1 more card each turn. Your spend limit is 1 lower. |
| Old Partner | Habit | 2 (1) | lips, key | At the end of your turn, if you have 1 or more energy, Fill 1. | Costs 1. At the end of your turn, if you have 1 or more energy, Fill 1. |
| Smoking Gun | Attack | 1 | boot, lens | Both. Deal 8 damage. | Both. Deal 12 damage. |
| Snap Judgment | Skill | 1 (0) | lens | Gain energy equal to the number of cards you played this turn. Exhaust. | Costs 0. Gain energy equal to the number of cards you played this turn. Exhaust. |
| The Fix Is In | Habit | 2 (1) | lips, book | At the end of your turn, Paired cards left in your hand stay in your hand. | Costs 1. At the end of your turn, Paired cards left in your hand stay in your hand. |
| The Long Con | Habit | 2 (1) | lips, key | Exposed and Shaken on enemies do not drop. | Costs 1. Exposed and Shaken on enemies do not drop. |

### Special cards

| Card | Type | Cost | Symbols | Text | Upgraded |
|---|---|---|---|---|---|
| Bruise | Junk | – | none | Leaves your deck when the encounter ends. | no upgrade |
| Chalked Palm | Junk | – | none | Leaves your deck when the act's boss case closes. | no upgrade |
| Hangover | Junk | – | none | Can never be removed. | no upgrade |

<a id="relics"></a>

## Relics

56 relics. Boss relics are offered after a boss; Fence relics are sold only at the Fence.

| Relic | Rarity | Text |
|---|---|---|
| Ashtray | Common | At the start of your turn, if 3 or more cards are Exhausted this encounter, gain 1 energy. |
| Bar Tab | Common | Whenever you play a Drink card, draw 1 card. |
| Brass Knuckles | Common | Start each encounter with 1 Grit. |
| Breath Mints | Common | At the end of your turn, if your Drunk is 3 or more, your Drunk becomes 0. |
| Calling Card | Common | At the start of each encounter, apply 1 Exposed to all enemies. |
| Field Glasses | Common | Whenever you scry, deal 2 damage to all enemies. |
| Fountain Pen | Common | Whenever the Floor gives you a wild, next turn, draw 1 card. |
| Hip Flask | Common | The first Drink card you play in each encounter adds no Drunk. |
| Matchbook | Common | Whenever a card you draw becomes Paired, gain 2 Block. |
| Mouthguard | Common | Whenever an enemy applies a status to you, gain 3 Block. |
| Pawn Ticket | Common | When you close a case, gain 10 gold. |
| Pocket Loupe | Common | Whenever you scry, scry 1 more. |
| Rabbit's Foot | Common | Whenever the Floor gives you a wild, gain 5 Block. |
| Reading Glasses | Common | Whenever you get a Hunch, gain 4 Block. |
| Skeleton Key | Common | At the start of your turn, if it is turn 1, your spend limit is 1 higher this turn. |
| Switchblade | Common | Whenever you apply Bleeding to an enemy, deal 2 damage to it. |
| Swizzle Stick | Common | Whenever you play a Drink card, apply 1 Exposed to all enemies. |
| Umbrella | Common | At the start of each encounter, gain 8 Block. |
| Dime Novel | Uncommon | Whenever the optional step fills, heal 6. |
| Flashlight | Uncommon | At the end of your turn, if your window holds 3 or more cards, next turn, gain 1 energy. |
| Getaway Car | Uncommon | Whenever a step fills, apply 1 Shaken to all enemies. |
| Hair of the Dog | Uncommon | Your Drunk does not drop at the start of your turn. Whenever you play a Drink card, gain 1 energy. |
| Index Box | Uncommon | At the start of your turn, if your hand shows all 5 symbols, the next card you play this turn has Both. |
| Iron Liver | Uncommon | Drunk lowers your spend limit by your Drunk minus 3, not minus 2. |
| Lead Pipe | Uncommon | Whenever an enemy is defeated on your turn, gain 1 Grit. |
| Marked Deck | Uncommon | Whenever you spend a Paired card, next turn, draw 1 card. |
| Press Card | Uncommon | At the start of each encounter, Fill 1. |
| Rap Sheet | Uncommon | At the start of your turn, if Exposed, Shaken and Bleeding are each on at least one enemy, gain 1 energy. |
| Rosa's Tab | Uncommon | Whenever you play a Drink card, if your Drunk is 3 or more, Fill 1. |
| Rubber Stamp | Uncommon | The Floor gives you 2 wilds, not 1, if you spent 2 or more cards. |
| Telephone Slug | Uncommon | Whenever a step fills, next turn, gain 1 energy. |
| Union Card | Uncommon | At the start of your turn, if 3 or more enemies are on the board, draw 1 card. |
| Ward Boss's Card | Uncommon | At the start of your turn, if it is turn 3, take 2 boxes off the rival's meter. |
| Bellboy's Tip | Rare | At the end of your turn, the rightmost card left in your hand that is not Junk goes on top of your draw pile instead of to your discard pile. |
| Bootlegger's Truck | Rare | While your Drunk is 3 or more, Drunk does not lower your spend limit, and your spend limit is 1 higher. |
| Forged Warrant | Rare | At the start of your turn, if it is turn 1, change every enemy's intent to Hesitate. |
| Little Black Book | Rare | Your book symbols are wild. |
| Prize Belt | Rare | Whenever an enemy is defeated on your turn, your spend limit is 1 higher this turn. |
| Sleeve Holdout | Rare | At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand. |
| Thermos | Rare | Unused energy carries over to your next turn, up to 3. |
| Typewriter | Rare | If you played 1 or fewer cards this turn, your spend limit is 1 higher. |
| Blank Check | Boss | Your spend limit is 1 higher. At the start of each encounter, apply 1 Grit to all enemies. |
| Desk Drawer | Boss | Your hand is not discarded at the end of your turn. Draw 1 fewer card each turn. |
| Desk Sergeant's Ledger | Boss | Your spend limit is 1 higher. Draw 1 fewer card each turn. |
| Four Dollars | Boss | You heal no HP when you close a case. At the start of each encounter, Fill 2. |
| Gin Mill | Boss | Gain 1 more energy each turn. At the start of each encounter, your Drunk becomes 4. |
| Lamp Pin | Boss | Draw 2 more cards each turn. Your spend limit is 1 lower. Hunch never happens. |
| Late Hours | Boss | Gain 1 more energy each turn. You may take 1 fewer off-duty action in each act. |
| Retainer | Boss | Gain 1 more energy each turn. Card rewards offer 2 cards, not 3. |
| Smoked Glasses | Boss | Gain 1 more energy each turn. You cannot see enemy intents. |
| Violin Case | Boss | Gain 1 more energy each turn. Your spend limit is 1 lower. |
| Forged Library Card | Fence | Study upgrades 3 cards, not 2. |
| Loaded Dice | Fence | The Floor needs only 1 spent card. |
| Pawnbroker's Loupe | Fence | Card rewards offer 4 cards, not 3. |
| Shoeshine Kit | Fence | When you close a case, heal 3. |
| Wanted Poster | Fence | Leads stay open 1 day longer. |

<a id="enemies-act-1"></a>

## Act 1 enemies

What each enemy does, exactly where it is fixed and in rough odds where it is random. An intent's number is printed before statuses; in a fight the screen shows the hit as it will land (rule 47). Hard HP is given where it differs (rule 137).

| Enemy | Role | HP | What it does |
|---|---|---|---|
| Big Sal | Elite | 56 (Hard 62) | Always opens with Shakedown 8, then repeats in order: Call the Boys: 1 Goon arrives, up to 2 Goons, then Count the Money: gains 10 Block and 1 Grit, then Shakedown 8. |
| Debtor | Minion | 8 | Every turn: Shove 3. |
| Goon | Minion | 14 | Each turn it picks at random: Punch 5 (about 65%) or Grab: 2 damage and 2 Exposed on you (about 35%). It never uses Grab twice in a row. |
| Jungle Buzzard | Bruiser | 12 | Alternates Swig: gains 2 Grit and Bottle 5, starting with Swig: gains 2 Grit. |
| Mack | Bruiser | 12 | Alternates Razor: 5 damage and 2 Bleeding on you and Patience: gains 8 Block, starting with Razor: 5 damage and 2 Bleeding on you. |
| Mugger | Bruiser | 26 | Always opens with Size Up: gains 1 Grit, then Swing 3 every turn. |
| Nightbird | Caller | 8 | Always opens with Whistle: 1 Mack arrives, up to 1 Mack, Distract: 2 Exposed on you then Distract: 2 Exposed on you, then Leave: flees. |
| Pickpocket | Skirmisher | 14 | Always opens with Jostle 4, then alternates Duck Away: gains 6 Block and Jostle 4. |
| Ragpicker | Nuisance | 14 | Alternates Hook 5 and Rags: adds a Bruise to your discard pile, starting with Hook 5. |
| Sewer Rat | Swarm | 5 | Every turn: Bite 2. |
| The Butler | Rival | 18 | Every turn: Feeds the Fire: Advance 1. |
| The Peacoat | Elite | 52 (Hard 58) | Alternates Two Swings 7x2 and Laugh It Off: gains 12 Block and 2 Grit, starting with Two Swings 7x2. |
| The Professor | Elite | 44 (Hard 49) | Repeats in order: Class Is in Session: 1 Pickpocket arrives, up to 2 Pickpockets, then Rap the Knuckles: 8 damage and 2 Shaken on you, then Hold Forth: gains 12 Block. |
| The Ragman | Boss | 110 (Hard 121) | Always opens with Open the Ledger: 1 Debtor arrives, then repeats in order: Hooked Pole 10, then Foreclose: 4 damage once for each Debtor on the board, then Call in a Debt: 1 Debtor arrives, up to 2 Debtors. Once the step “Read the debts” fills, Count It Twice: gains 12 Block and 1 Grit replaces Call in a Debt: 1 Debtor arrives, up to 2 Debtors. If Augie pocketed the cufflink in the Ashworth study when the fight starts, Hesitate replaces Open the Ledger: 1 Debtor arrives for the whole fight. |
| Yard Bull | Bruiser | 16 | Alternates Lantern Up: gains 8 Block and Club: 8 damage and 2 Shaken on you, starting with Lantern Up: gains 8 Block. |

<a id="glossary"></a>

## Glossary

- **Bleeding:** Bleeding makes its owner lose HP equal to its stacks when the owner's turn starts (for an enemy, when it acts), then loses 1 stack, and Block does not stop it. (rule 77)
- **Block:** Block absorbs damage and is removed when its owner's turn starts (for an enemy, when it acts), except that yours lasts through turn 1 (rule 13). (rule 72)
- **Both:** Both: when you play this card, its symbols are also spent at the end of the turn, and it does not count toward your spend limit. (rule 7)
- **Consequence:** A lead that goes cold leaves the board and does what it showed: it vanishes; it sours into a harder version, open for 2 days, that pays gold but no card and vanishes if it goes cold in turn; or it has a consequence, which sets a flag that changes a named later case. (rule 118)
- **Drink:** A card with Drink N adds N Drunk when you play it, and "Drink" alone means Drink 1. (rule 80)
- **Exhaust:** Exhaust: after you play this card, or after it is Exhausted from your hand by an effect, it leaves your deck until the encounter ends. (rule 6)
- **Exposed:** Exposed makes its owner take 50% more attack damage. (rule 74)
- **Fence:** The off-duty actions are Rest (heal 30% of max HP, rounded down), Study (upgrade 2 cards) and the Fence (visit the shop). (rule 110)
- **Fill:** Fill N puts N wilds on the case at once, placed like spent symbols, except that a Fill as your turn ends and before your symbols are placed (rule 21) adds its wilds to them. (rule 38)
- **Flag:** A flag is a named fact about the run, such as "the letter burned", and it lasts until the run ends. (rule 103)
- **Floor:** Floor: if you spent 2 or more cards, Both cards included, and nothing at all went onto a step this turn, you get 1 wild, which is placed on the case. (rule 29)
- **Grit:** Grit adds 1 damage per stack to each hit of its owner's attacks and lasts until the encounter ends. (rule 73)
- **Hesitate:** Hesitate is an intent that does nothing. (rule 57)
- **Hunch:** Hunch: if the cards you spend in a turn, Both cards included, show 4 different symbols in all, you get 1 wild, and if they show all 5 you get 2. (rule 26)
- **Incoming:** Incoming on the screen is what the coming enemy turn will do to you if you end your turn now: the shown hits of the Scene and of every enemy that will live to act, plus Stalling, given in all and after your current Block absorbs what it can of the hits. (rule 154)
- **Junk:** Junk cards cannot be played or spent, show no symbols, and each one says when it leaves your deck. (rule 9)
- **On-fill:** A step may have an on-fill effect, which happens the moment the step fills and before your remaining symbols move on: named enemies flee, enemies arrive, a later step is Rewritten, or an action in a pattern is swapped (rule 139). (rule 138)
- **Optional step:** An optional step sits beside the case, never has to be filled, and disappears when the encounter ends. (rule 41)
- **Paired:** When you draw a card, if it shares a symbol with the card just to its left in your hand, both cards become Paired. (rule 91)
- **Pocket:** Pocket: if this card is still in your hand at the end of your turn and you did not spend it, it stays in your hand, ahead of the cards you draw next, and stays Paired if it was. (rule 8)
- **Profile:** Your profile records how many runs you have finished and how far each got; it chooses only the Room 9 scene and Act 1's cold-open variant (an unseen one first), and a seeded replay names that variant, so the profile never changes what a seed deals. (rule 150)
- **Rare pity:** Rare pity: a bonus that starts at −5 points rises by 1 for each common card offered and resets to −5 when a rare is offered, and it is added to the rare chance and taken from the common chance, the rare chance never going below 0, so the three chances always add up to 100%. (rule 124)
- **Rest:** The off-duty actions are Rest (heal 30% of max HP, rounded down), Study (upgrade 2 cards) and the Fence (visit the shop). (rule 110)
- **Rewrite:** A Rewrite replaces an unfilled step with the step it shows and keeps the progress already on it, up to the new step's size. (rule 44)
- **Rival:** A rival has a meter of boxes shown beside the case, and the Advance intents of the enemies or the Scene its case names fill those boxes. (rule 60)
- **Scry:** Scry N: reveal the next N unseen cards of your draw pile one at a time, and put each one anywhere in your window or into your discard pile. (rule 86)
- **Shaken:** Shaken makes its owner deal 25% less attack damage. (rule 75)
- **Sours:** A lead that goes cold leaves the board and does what it showed: it vanishes; it sours into a harder version, open for 2 days, that pays gold but no card and vanishes if it goes cold in turn; or it has a consequence, which sets a flag that changes a named later case. (rule 118)
- **Split lead:** A split lead shows one text and two routes, each with its own case and its own hint symbol by rule 113. (rule 147)
- **Stalling:** Stalling: from the Heat turn on, at the end of an enemy turn in which no enemy was ever on the board, you lose HP equal to the number of Heat turns so far (1 on the Heat turn, 2 on the turn after, and so on), Block does not stop it, and the screen shows it beside the intents whenever it will happen. (rule 153)
- **Study:** The off-duty actions are Rest (heal 30% of max HP, rounded down), Study (upgrade 2 cards) and the Fence (visit the shop). (rule 110)
- **Temporary:** Some effects add a temporary card to your hand, or to your discard pile if your hand is full; it is not drawn, so it never becomes Paired by rule 91, and it leaves your deck when the encounter ends. (rule 144)
- **Vanishes:** A lead that goes cold leaves the board and does what it showed: it vanishes; it sours into a harder version, open for 2 days, that pays gold but no card and vanishes if it goes cold in turn; or it has a consequence, which sets a flag that changes a named later case. (rule 118)
- **Victory:** Victory: the encounter ends the moment the last step fills and its own on-fill effect has happened, and nothing else happens after that, not even a "when any step fills" reaction or the rest of the effect that filled it. (rule 39)
- **Window:** Your window is the cards on top of your draw pile that you have seen, in order, and you can look at it at any time. (rule 85)
