# Design bible, part 1: mechanics

The rules of the noir game for HYPERDRAFT YARD. The engine, the content schema, the wiki and the playtest bots are built from this file. Where it disagrees with a draft or a judge report, this file wins.

Base: mechanics draft B, chosen by all three judges. Section 11 lists every graft from drafts A and C and every defect fixed. Tags: **[R: brief]** taken from research, **[D]** derived, **[J]** judgment, **[owner]** binding from BRIEF.md.

## 1. The design in one page

**The turn.** You have 3 energy and draw 5 cards into a row. You play cards for their effects. At the end of the turn you may spend up to 2 of the cards left in your hand for their symbols, which fill the case, and the rest is discarded. Then the enemies, and the room itself (the Scene), do what their intents showed.

**The choice.** A card is played for its effect or spent for its symbols, never both, except a few premium cards marked Both. With 5 cards, 3 energy and 2 spends, a hand is usually used up exactly, so most turns ask which two cards the case needs more than the fight does.

**The encounter.** Every encounter has a case: steps in beats, each beat's steps open together and the beats one after another, so steps in order are one to a beat **[owner, 2026-12-04: "For each case you have to decide also whether the actions need to be done concurrently or they can be done in parallel."]**. A step asks for symbols ("2 of key"). An elite's or boss's case also asks for his defeat ("Defeat Big Sal"), in a beat beside a symbol step, and an ordinary step may take one named enemy's defeat in place of its symbols. The enemies come in waves: the first is in the room from turn 1, later ones on their own turns, and the last, larger or harder, on turn 4 or 5 in an ordinary case, on turn 5 or 6 in an elite's, and in a boss's only once his room is cleared **[owner, 2026-12-04: "Maybe around turn 5, more or harder enemies show up."]**. Whenever the room is cleared the next wave comes in at once, and a wave that comes on its own turn shows who is coming the turn before. The encounter ends the moment the last step fills, or when an ordinary case's room is cleared with no wave left to come: the case is passed by fighting, for the same rewards **[owner, 2026-12-04: "If you beat them you don't get anything extra but you can pass just by fighting."]**. An elite's or boss's last wave comes back instead, so its symbols still have to be done **[owner, BRIEF 1.4: "Elite encounters: defeat the elite and also resolve the symbols."]**. The Scene, the room itself, acts through intents: rats arrive, a fire spreads, a step is rewritten. Nothing in an encounter counts turns toward a penalty **[owner, 2026-12-04: "I don't want a timer."]**. A talk that would not happen in a fight is the case's opening line, said before turn 1 **[owner, 2026-12-04: "it might make sense to simply start the confrontation afterwards"]**, and a person a step names stands in the picture, out of the fight **[owner, 2026-12-04: "If someone's mentioned in the background, like the maid or the landlady, they should have slight animation"]**. Two spent cards that can put nothing on the case still earn one wild, so no deck is locked out.

**Drink.** Drinks are cards stronger than others of their cost, most of them energy, and a drink does nothing to you on the turn you take it **[owner, 2026-12-04: "alcohol takes a turn to start affecting you"]**. As your next turn starts your Drunk, the drinks in you, is read before it drops by 1. Up to 2 nothing happens; from 3 each Attack card you draw may miss, and from 4 each card may have dead symbols, the two rising 20 points in turn to 80% and 80% at 10 **[owner, 2026-12-04: "At 3 drinks it's just a 20% chance to miss. At 4 drinks it's a 20% chance to miss and a 20% chance to miss a symbol. At 5 drinks it's a 40/20, etc."]**, and at 10 you refuse another **[owner, 2026-12-04: "You refuse to drink any more once you've hit ten."]**. Each card is marked as it is drawn, so you see what will miss before you act; an Attack that will miss can still be spent, and a card with dead symbols can still be played. A fight you end on the drinking turn is never read.

**The day, the act, the run.** Each day you follow one lead or take one off-duty action (Rest, Study, the Fence). A lead shows a hint text, one hint symbol, its reward, its last open day, what going cold will do, and a red pencil if an elite waits inside. An act is 12 days: a fixed cold open (after Act 1, a free day), 10 free days (at most 4 off duty) and the boss, so 8 encounters with all actions taken. Three acts (the street, the mob, the cult) make a 24-encounter win of about 75 minutes. Health carries over, and death ends the run.

**What the game counts.** The five symbols (boot, lens, lips, key, book) are the only categories any rule sorts cards by: case steps, hint symbols, Hunch, pairs and archetypes all read them. No card counts card types, names or archetypes.

## 2. The rules

Each rule is one sentence the wiki prints as written. **(order)** marks a timing rule. Section 7 replays an encounter against these rules.

### 2.1 Symbols and cards

1. There are five symbols: boot, lens, lips, key and book, always listed in that order.
2. A wild symbol counts as any one of the five where a step, a pair or a text such as "a boot card" reads it, and as no symbol where different symbols are counted, so it never adds a kind for Hunch or Hit Him with Everything.
3. Every card shows 0 to 3 symbols, and most show 1 or 2.
4. Every card is an Attack, a Skill, a Habit or Junk.
5. A Habit is in play from the moment you play it until the encounter ends, and its text applies the whole time, so what it does as you play it can set off its own "Whenever".
6. **Exhaust:** after you play this card, or after it is Exhausted from your hand by an effect, it leaves your deck until the encounter ends.
7. **Both:** when you play this card, its symbols are also spent at the end of the turn, and it does not count toward your spend limit.
8. **Pocket:** if this card is still in your hand at the end of your turn and you did not spend it, it stays in your hand, ahead of the cards you draw next, and stays Paired if it was.
9. **Junk** cards cannot be played or spent, show no symbols, and each one says when it leaves your deck.
10. Spending a card never does what its text says, except its Spent: text, so a spent Drink adds no Drunk and gives no energy.
11. Every card has one upgraded version, printed in full, and a card can be upgraded once.
151. A symbol that an effect makes wild, such as a book under Little Black Book, is a wild everywhere symbols are read: on steps, for Hunch and Hit Him with Everything, and for pairs.
196. **Once a turn:** after you play this card, it stays in your discard pile until your turn ends, and a shuffle leaves it there.

### 2.2 The turn

12. Turn 1 is your first turn in an encounter, and each turn number covers your turn and the enemy turn after it.
13. **(order)** Your turn starts in this order: your Block is removed (except on turn 1, so Block gained as the encounter starts lasts through your first turn), you lose HP to Bleeding, your Drunk is read (rule 165), your Drunk drops by 1 (never below 0), your energy is set to 3, you draw 5 cards, more or fewer if an effect changes your draw each turn, and each that is not Junk is rolled for a miss and for dead symbols as it joins your hand (rule 166), then start-of-turn effects happen, relics in the order you got them and then Habits in the order you played them, and then effects stored for this turn happen.
14. Your hand is a row, and each card you draw goes to its right end.
15. You may play cards in any order while you have the energy to pay for them, and you end your turn when you choose.
16. A card you play leaves your hand at once and reaches your discard pile only after its text has finished.
17. Energy you do not use is lost at the end of your turn.
18. Your hand holds at most 10 cards, and a card you would draw into a full hand stays on top of your draw pile and ends that draw.
19. When you need to draw, your hand is not full and your draw pile is empty, your discard pile is shuffled to form a new draw pile.
20. If your draw pile and your discard pile are both empty, the rest of that draw is lost.
21. **(order)** Your turn ends in this order: you choose the cards to spend and, if an optional step is open, whether it goes first; end-of-turn effects happen; Hunch is checked, and then effects that watch for a Hunch happen; your symbols are placed, with any wilds those two steps gave; the Floor is checked, and then effects that watch for the Floor happen; each spent card's Spent: text happens, each followed by the effects that watch for that card being spent; the rest of your hand is discarded except Pocket cards and cards an effect keeps; and your Exposed and Shaken each drop by 1.
152. When you draw several cards, the effects of each drawn card, such as Master Plan's and Matchbook's, finish before the next card is drawn.
160. You can play at most 30 cards in one turn.
162. Effects that happen next turn are shown until they happen.
164. "Cards you played this turn" never counts the card that reads it.
173. Effects that watch for a card you play, such as "Whenever you play a Drink card", happen after its text has finished (rule 16), so Needle Beer's own hits take no Grit from Mean Drunk, but a scry a relic gives for a card you play is the last step of that card's text, so it comes before them.

### 2.3 Spending

22. At the end of your turn you may spend cards from your hand, up to your spend limit.
23. Your spend limit is 2, plus any increases and minus any decreases, and never below 1.
24. A change to your spend limit lasts only for the current turn unless it says otherwise.
25. Spent cards go to your discard pile, in the order they sat in your hand from left to right, before their symbols are placed.
26. **Hunch:** if the cards you spend in a turn, Both cards included, show 4 different symbols in all, you get 1 wild, and if they show all 5 you get 2.
27. A card you let go on a step puts its symbols there. The game places all your other spent symbols and wilds to finish the most steps, then to leave the most progress on the steps left open, ties going to the leftmost step, so the order you pick cards in never matters.
28. Symbols no open step takes are lost, except when the open beat had only a Defeat left before they were placed: then they are held for later steps, up to what those still need, and placed when the next beat opens, or, with five men, go on him (rule 197).
29. **Floor:** if you spent 2 or more cards, or 1 while your spend limit is 1, Both cards included, and the case had no use for any symbol they showed, or for a Hunch's wilds, you get 1 wild, which is placed on the case, whatever the optional step took and whatever a Fill put there this turn.

### 2.4 The case

30. Every encounter has a case: its steps, in beats that open one after another (rule 183).
183. **Beats:** a case's steps come in beats: every step of the open beat takes progress in any order, and the next beat opens when they have all filled. A beat may do something as it opens, before its line.
31. Only the steps of the open beat can take progress.
32. A symbol step asks for a number of symbols and lists the ones it accepts, such as "2 of lens or book".
33. When a beat's last step fills, the rest of your symbols, and any held, go to the next beat.
34. Progress on a step stays until the encounter ends.
35. A Defeat step or way fills when its beat is open and the one enemy it names has been defeated, before or after the beat opened.
36. (Retired with Survive steps.)
37. A step with two ways, such as "Defeat the Ragpicker, or 3 of lips or book", fills when either is complete, and one way is always symbols.
38. **Fill N** puts N wilds on the case at once, placed like spent symbols, except that a Fill as your turn ends and before your symbols are placed (rule 21) adds its wilds to them.
39. **Victory:** the encounter ends the moment the last step fills and its own on-fill effect has happened, or the case is passed (rule 181), and nothing else happens after that, not even a "when any step fills" reaction or the rest of the effect that filled it.
194. **A case ends with its man:** when the elite or boss that a step of the last beat asks you to beat is down for good, by blows or, with five men, by symbols too (rule 197), everybody else runs, what is left of the beat is over, and the case closes. One who gets up does it once, and not at all when the beat's other steps are filled. A case that goes on without him says so on its page.
197. With Captain Royce, the Ragman, the Professor, Victor and Soldier Dace, once every other step is full, any symbol goes on the man's own step too. Each is worth 6 of his health, so what you put there and what you hit add up. His Block, and whoever stands before him, make no difference to it.
40. **(order)** The game checks for victory after every hit, every step that fills and every enemy that is defeated or flees, and then whether the room is cleared (rule 180).
41. An **optional step** sits beside the case, never has to be filled, pays something small when it fills, and disappears when the encounter ends.
42. The optional step gets symbols only if you choose to fill it first, and then it takes as many of this turn's symbols and wilds as it can, chosen to leave the case the most it can use, and the rest go to the case as usual.
43. When an optional step fills, its printed reward happens at once, except a card or relic it gives, which comes when the case closes, after the case's own (rule 96); what you have that happens whenever a step fills happens then too.
44. A **Rewrite** replaces an unfilled step with the step it shows and keeps the progress already on it, up to the new step's size.
45. A Rewrite aimed at a step that is already filled does nothing.
181. **Passing by fighting:** when an ordinary case's room is cleared and no wave is left to come, the case is passed: it closes as if its last step had filled, with the same rewards.
182. When an elite or boss case's room is cleared and no wave is left to come, its last wave comes in again, up to 40 times; cleared after that, the case is passed. Each time it comes in again with no step filled since it last came, its enemies come with 2 more Grit and half again the health of the time before; otherwise as it first came.

### 2.5 Enemies, the Scene and rivals

46. Enemies stand in a row, and each shows its intent: what it will do on the next enemy turn.
47. The number in a shown intent is the hit as it will land if you end your turn now: it counts your statuses after your Exposed and Shaken drop at the end of your turn, the enemy's Grit, and the statuses that the intents before it in that enemy turn apply.
48. Each enemy and each Scene follows a fixed pattern given in plain sentences on its wiki page, and any random choice in it is made when the intent is shown, never when it acts.
49. Every encounter has a Scene, which shows an intent each turn, such as "1 Sewer Rat arrives" or "Fire: 4 damage to you", and which cards cannot target.
50. (Retired with Heat.)
51. **(order)** The enemy turn goes in this order: each enemy acts, one at a time from left to right; the Scene acts; and then a wave due on the next turn comes in (rule 177).
52. **(order)** Each enemy acts in this order: its Block is removed, it loses HP to Bleeding, and then it does its intent.
53. **(order)** After the Scene acts and any wave comes in, every enemy's Exposed and Shaken drop by 1 (rule 76), and then every enemy and the Scene show their next intents.
54. Enemies that arrive join the right end of the row, a waiting one walking there. One that arrives during your turn is **just in** ("not this turn"): it sits out the next enemy turn, showing now its intent for the one after. One that arrives during the enemy turn, such as the drain's rats, shows its first intent with the others (rule 53) and acts in the next enemy turn. The enemies a case opens with are just in too, so nobody swings on turn 1, and a Scene that hurts you starts on turn 2.
55. An arrival that says "up to N" brings enemies only until N of that enemy are on the board.
56. A card that changes an intent replaces only that one action, and the pattern then goes on as if the original action had happened.
57. **Hesitate** is an intent that does nothing.
58. An enemy at 0 HP is defeated and removed at once, and an enemy that flees is defeated too.
59. Defeated enemies give no reward, because rewards come only from closing the case.
60. A **rival** has a meter of boxes beside the case. The Advance intents of the enemies its case names fill those boxes, and a Scene that drains takes boxes off it, never below 0.
61. When a rival's meter first fills, its printed result happens once; it may summon enemies, Rewrite steps and set flags. A meter taken down after that never makes it happen again. The encounter still ends only when the case closes.
62. An enemy stops advancing a meter when it is defeated.
63. Some intents add a Junk card to your discard pile or to the top of your draw pile.
153. (Retired with Stalling.)
154. **Incoming** on the screen is what the coming enemy turn will do to you if you end your turn now: the shown hits of the Scene and of every enemy that will live to act, given in all and after your Block, as it stands when each hit lands, absorbs what it can of them.
155. An intent shows its action as a glyph and a number, an arrival shows who and how many, and whoever does nothing if you end your turn now shows a pause, whatever the reason: stopped, down before he acts, the case closed first, or a move with nothing in it.
159. (Retired with Stalling.)
176. **Waves:** a case's enemies come in waves: the first is on the board from turn 1, and each later wave comes in on its turn, when a step's on-fill effect calls it, or when the room is cleared, whichever is first.
177. A wave's turn is the first turn it is in the room: it comes in at the end of the enemy turn before and first acts in that turn's enemy turn; a wave due on an earlier wave's turn comes the turn after.
178. A wave due on "turn N or N+1" comes in on either at even odds, by a coin with its own keyed roll, tossed as the intents of turn N−1 are shown.
179. The tell: during the turn before a wave comes in on its turn, the screen shows who comes, fixed as the tell first shows, and how many, with rule 55's cap where it can still cut them, and where from.
180. The room is cleared whenever no enemy is on the board in a case with enemies, and then the first wave still to come, in the case's order, comes in at once; while beaten people lie there who will get up, a wave with a turn of its own waits for that turn.
184. **Bystanders:** a person in the picture who is not in the fight, or an enemy waiting for its wave, is a bystander. Nothing targets, hits or counts one. A person may leave the picture as a step fills.
188. **Traits:** an enemy may carry a trait, such as *Amphibious* or *Diving Dress*, drawn where statuses sit. A trait has no count, never changes and does nothing by itself; its tooltip says what it means, and an effect that spares the trait's bearers names them.

### 2.6 Damage and statuses

64. An attack is damage from an Attack card or from an enemy's attack intent, and damage from Skills, Habits, relics and the Scene is not an attack.
65. **(order)** Each hit of an attack is worked out in this order: start from its number, add the attacker's Grit, multiply by 1.5 if the target is Exposed, multiply by 2/3 if the attacker is Shaken, round down, and then the target's Block absorbs what it can.
66. Damage that is not an attack is changed by no status, and Block absorbs it.
67. Damage that hits several times works out each hit separately, and damage aimed at several enemies hits each of them, left to right, before its next hit.
68. **(order)** An effect does its parts one at a time in the order written, and a part on several targets works on the targets on the board as that part starts, one at a time from left to right.
69. **(order)** After each hit, the game first checks whether you are at 0 HP, then removes defeated enemies and fills any Defeat step they complete, then checks for victory, and then whether the room is cleared (rule 180).
70. If an enemy dies while an effect is aimed at it, the rest of that effect does nothing to it, except that the rest of the damage of a card that targeted it hits the leftmost enemy instead, and "the target" still means the enemy that died.
71. A card that targets an enemy can be played only while an enemy is on the board, unless it also gives you something (Block, a card, energy, Grit): then it can be played with nobody there, for that alone. A card without a target can always be played.
72. **Block** absorbs damage and is removed when its owner's turn starts (for an enemy, when it acts), except that yours lasts through turn 1 (rule 13).
73. **Grit** adds 1 damage per stack to each hit of its owner's attacks and lasts until the encounter ends.
74. **Exposed** makes its owner take 50% more attack damage.
75. **Shaken** makes its owner deal a third less attack damage.
76. Exposed and Shaken each lose 1 stack at the end of their owner's side's turn: yours at the end of your turn, and enemies' after the Scene acts, though an enemy keeps its Exposed the first time after you put Exposed on it.
77. **Bleeding** makes its owner lose HP equal to its stacks when the owner's turn starts (for an enemy, when it acts), then loses 1 stack, and Block does not stop it.
78. The statuses are Grit, Exposed, Shaken and Bleeding, and statuses of the same name add their stacks together, while Block (rule 72) and Drunk (rule 80) are not statuses, though Drunk shows under you as a debuff while it costs something (rule 172), and a card's miss and dead symbols (rules 167, 168) are marks on the card.
79. Each status an effect applies triggers whatever watches for it before the next status is applied, while applying 0 stacks applies nothing and a status a rule adds triggers nothing.
156. A status "you apply" is one from your cards, Habits or relics, while an effect that watches for statuses put on you, and any enemy's effect that watches for statuses, counts a status from anyone, unless it names an enemy.

### 2.7 Drink

80. A card with **Drink N** adds N Drunk when you play it, and "Drink" alone means Drink 1.
81. At 10 Drunk you refuse another drink: you cannot play a Drink card, even one that adds no Drunk, such as the one Hip Flask makes free, and your Drunk never goes above 10.
82. Your Drunk drops by 1 at the start of your turn, just after it is read (rules 13, 165).
83. Your Drunk resets to 0 when an encounter ends, so Drunk no turn has read by then costs nothing.
84. (Retired; see rules 165 to 172.)
165. As your turn starts your Drunk is read, before it drops (rule 13): up to 2 it does nothing, and from 3 it gives each Attack card of rule 13's draw a chance to **miss** and from 4 each card a chance that its symbols are **dead**, the two rising 20 points in turn, the miss first: 20% and 0% at 3, 20% and 20% at 4, 40% and 20% at 5, 40% and 40% at 6, and so on to 80% and 80% at 10.
166. Each card other than Junk that you draw in rule 13's draw is rolled as it joins your hand, an Attack card for a miss and every card for dead symbols, each by its own roll, before its pair is checked (rule 91).
167. An Attack card marked to miss deals no damage when you play it, does the rest of its text and still counts as a played card, and it can still be spent.
168. A card whose symbols are dead shows no symbols: it cannot be spent, it shares no symbol for a pair (rule 92) and adds no kind where symbols are counted, and a Both card played with dead symbols spends nothing at the end of the turn (rule 7); it can still be played, and an effect may give its symbols back.
169. Only rule 13's draw is rolled, so a card kept in your hand from the turn before, a card added to your hand, a card drawn by a start-of-turn or next-turn effect, such as Union Card's, and a card drawn later in the turn never miss and never have dead symbols.
170. **(order)** A card's two rolls are keyed by encounter, turn and its place in rule 13's draw (rule 129), made as it is drawn and never when it is played, and its marks show before you act: an Attack card that will miss says "Miss" where its damage would be, and a card with dead symbols shows none.
171. A card's miss and dead symbols end when your turn has ended (after rule 21) or when it leaves your hand, so a card kept in your hand is clear the next turn.
172. While your Drunk gives either chance, the screen shows under you a debuff with your Drunk and both its chances, such as "Drunk 5: 40% miss, 20% dead symbols"; and through your turn and the enemy turn after it, it shows the Drunk your next turn will read if you end your turn now, worked out as Incoming is (rules 47 and 154): after your end-of-turn effects, such as Breath Mints, and with the Drunk added by the shown intents of enemies that will live to act; it gives that Drunk's chances and the Drunk of the turn after it if you drink no more, such as "Next turn reads Drunk 5: 40% miss, 20% dead symbols; then Drunk 4: 20% miss, 20% dead symbols", adding "if no enemy adds Drunk" when an enemy can (rule 143), warns when hidden intents may add more, and shows nothing when the encounter will end before your next turn.
174. A card marked to miss or with dead symbols is otherwise a card in your hand like any other: it counts wherever your hand's cards are counted, and an effect may move it out of your hand.

### 2.8 Scry and the window

85. Your **window** is the seen cards on top of your draw pile, in order, open to look at any time; a card counts it after its own scry.
86. **Scry N:** reveal the next N unseen cards of your draw pile at once, then order them and your window's cards as your window, discarding any for good.
87. Scry stacks: a scry can move or discard cards an earlier scry kept, and its new cards start after your window.
88. You draw from the front of your window first.
89. A card put on top of your draw pile joins the front of your window.
90. A scry that runs out of unseen cards shuffles your discard pile, less its own discards, in below its cards and reveals on; a scry that reveals no card still counts as a scry.

### 2.9 Pairs

91. When you draw a card, if it shares a symbol with the card just to its left in your hand, both cards become **Paired**.
92. A wild shares a symbol with every card, and a card with no symbols shares none.
93. A card stays Paired until it leaves your hand, and playing or spending its neighbour does not change that.
94. "Paired:" text on a card applies only while that card is Paired.
157. A card you draw that pairs with the one to its left counts as one card that "becomes Paired", so Matchbook gives its Block once; a card in your hand that something makes Paired, or that comes back to it Paired, counts too.
163. A spent card counts as Paired if it was Paired when it left your hand.

### 2.10 Encounters and the run

95. **(order)** An encounter starts in this order: the opening line, if any, is said; your deck is shuffled to form your draw pile; the card that comes along is in your hand (rule 198); your Drunk, Block and statuses are cleared; start-of-encounter effects happen in the order you got them; every enemy and the Scene show their first intents; and your first turn starts.
175. A case may open with a line, a beat may say one as it opens, and a step may say one as it fills, unless its speaker is an enemy neither on the board nor waiting to come in. A line shows until your next action and is never a turn.
96. **(order)** When you close a case, you heal 5 HP, gain its gold, take any relic, choose 1 of 3 cards or skip, and then its follow-up leads join the board.
97. When an encounter ends, Exhausted cards and Habits return to your deck, and your Drunk, Block and statuses are cleared.
198. **The last card comes along:** the last card of your deck that you play before a case closes is in your hand as the next case begins, beside the cards you draw. It costs nothing, and stays there until you use it. Spending a card is not playing it, and a favor does not count. If the card has left your deck by then, nothing comes.
98. Your HP carries over between encounters and cannot go above your max HP of 70.
99. When your HP reaches 0 the run is lost, and the next run starts from the beginning.
100. A case pays 12 to 20 gold, an elite case 28 to 40 gold, your choice of 2 relics drawn evenly from the common, uncommon and rare relics you do not own and its take, one of the decks' powers and a rare, which join its card reward as one choice of 5 (the power, the rare and 3 cards at elite odds; soured, it pays no card of its own and its take is the power and 2 rares), and a boss case 90 to 110 gold. A few cases pay by how they end, and say so.
101. After the Act 1 and Act 2 bosses you also choose 1 of 3 boss relics and choose your card from 3 rares, and then you heal between the acts (rule 186).
102. Closing the last act's boss case wins the run, paying nothing; an earlier act's ends its act after its rewards.
186. **(order)** Between two acts, in this order: the boss case's rewards (rule 101); the closing cutscene of the act that ended; the heal between acts, of all your missing HP (90% on Hard), rounded down; the next act's card; its opening cutscene; then the board of its day 1. The heal between acts is not a heal on closing a case, so a relic that stops those does not stop it.
103. A **flag** is a named fact about the run, such as "the letter burned", and it lasts until the run ends.
104. Flags are set by closing a case, filling an optional step, a rival's result, a lead going cold or a day (rule 185), as each one says.
105. A lead or case that reads a flag or the kit shows the change on the lead before you choose it, or, for a cold open or a boss, when the encounter starts.
189. **The kit:** in the last act you keep a kit of ritual pieces: the book, and at most three pieces of the other kinds (bell, candle, chant and chalk), each named for where it came from. A piece leaves the kit only as rule 191 replaces it.
190. Pieces come in this way: Act 1's optional step in The Jungle Under the Viaduct or in Chalk on the Water Tower puts the chalk in the kit as the last act starts; the midpoint gives the book; and a case that shows a find gives its piece as it closes if the kit lacks that kind, and otherwise pays 15 gold. Where the kit holds three pieces besides the book, you choose which of the four stays behind.
191. An elite case's piece replaces the piece of its kind.
192. **(order)** As the last act's boss case starts, before its form is chosen (rule 107), a kit with fewer than two pieces besides the book gets as many as it lacks, each the missing kind whose symbol your deck holds most (ties in rule 1's order).
193. The last boss's form is the one for the kit's kinds: each piece is one step of its first beat, and a piece can swap an action for the whole encounter, as a flag does (rule 139).

### 2.11 Days and leads

106. An act has 12 days, and on each day you do exactly one thing.
107. Act 1's day 1 is its cold open, a fixed case, one of three (rule 150); a later act's day 1 shows the board, with the act's first case on one of its leads; in an act with a late case (Act 2) day 11 is that case; and day 12 is the act's boss, which in the last act takes the form for the kit (rule 193).
108. On every other day to day 11 you follow a lead from the board or take an off-duty action, except on a late case's day (rule 107).
109. You may take at most 4 off-duty actions in an act, none before you have followed a lead in it and none on the day after another, and unused ones are lost when the act ends.
110. The off-duty actions, free to view, are **Rest** (heal 30% of max HP, rounded down), **Study** (upgrade 2 cards) and **the Fence**.
111. If no lead is open and you may take no off-duty action, you walk the beat: you play a random street case.
112. Each lead shows its hint text, one hint symbol (one per route for a split lead), its reward, the last day it is open, what happens if it goes cold, and a red pencil mark if its case holds an elite.
113. A lead's hint symbol is the symbol named by the most steps of its case, where a step names each of its symbols once, a Defeat step or way names boot, an optional step does not count, and a tie goes to the symbol named earliest along the case and then to the first in symbol order.
114. Three leads are on the board on the act's first board day (day 2 in Act 1, day 1 after it), and one new lead arrives on each day after that to day 10.
115. **(order)** Each day after the first board day starts in this order: its flags are set (rule 185), leads past their last day go cold, and then the day's new lead arrives.
185. Each act sets a calendar flag on days 5 and 9, and the ordinary cases that read them bring harder people.
116. The board never holds more than 4 leads that are not follow-ups, so when another one arrives, the one of them with the earliest last day (the older on a tie, never the midpoint or Hard's first elite) is pushed out first, and a lead pushed out vanishes, never souring or setting a flag.
117. Follow-up leads join the board whatever its size, never count toward the 4, and stay open for their full lifespan, their last day being the day they join plus their lifespan.
118. A lead that goes cold leaves the board and does what it showed: it **vanishes**; it **sours** into a harder version, open for 2 days, that still pays its gold and its relic but gives 3 cards to choose from instead of 5, and vanishes if it goes cold in turn; or it has a **consequence**, which sets a flag that changes a named later case, after which the lead's own case can no longer be played. A consequence whose flag no case still to come reads vanishes instead, and the lead shows that it vanishes.
119. Following a lead plays its case, and following one route of a split lead (rule 147) closes the other route.
120. Each act's midpoint lead is day 4's new lead. It never goes cold, and you must follow it on the act's last free day if it is still open then: day 11, or day 10 in an act with a late case.
121. Each act offers 2 elite leads, the first arriving on a rolled day of 2, 3 or 5 (on Act 1's day 2, as one of the three leads) and the second on a rolled day from 6 to 9.
122. Each case is played at most once in a run, except street cases. A street case that tells one event is not offered or walked again while a street case of its act that has not been played is left.
158. A lead that would sour on the boss's day, on a late case's day or when the act ends vanishes instead, and the lead shows that it vanishes. Leads still open when the act ends go cold.
187. **A hot tip:** the act's next elite lead that has not arrived, other than Hard's first, joins the board the next day as a follow-up and goes cold at the end of that day, and does not arrive again on its own day; with no such elite left, the tip pays 15 gold instead.

### 2.12 Rewards, the shop and upgrades

123. A card reward offers 3 different cards, each common, uncommon or rare at 60/37/3% after a normal case and 50/40/10% after an elite case.
124. **Rare pity:** a bonus that starts at −5 points rises by 1 for each common card offered and resets to −5 when a rare is offered, and it is added to the rare chance and taken from the common chance, the rare chance never going below 0, so the three chances always add up to 100%.
125. In Act 2 each common or uncommon card offered has a 25% chance to come upgraded, and in Act 3 a 50% chance.
126. The Fence sells 6 cards at rule 123's odds after a normal case without pity, one of them at half price, 3 relics from the relics you do not own other than boss relics, one boss relic you do not own from under the counter, and one card removal, never of your last Attack card, with new stock after a visit where you bought something, and with each new act.
127. Cards cost 50, 75 or 150 gold by rarity, relics 150, 250 or 300 (a Fence-only relic 150), the boss relic 350, and a removal 75 plus 25 for each removal already bought this run.
195. **Somebody at the office door:** On each board day from the act's second on which no caller comes, somebody stands at the office door with one thing to sell for gold: a card that suits your deck, upgraded; a relic; the pick of a few rare cards; an upgrade, a removal or a second copy of a card; every Jab and Duck upgraded; somebody who owes you one; max health; your health back; or a day more on your leads. What the Fence sells too costs half as much again. Buying takes no day, you need not answer, he is gone when the day is, and each comes once an act.
128. You start each run with 99 gold.

### 2.13 Randomness

129. Each random roll comes from its own stream, named for what it decides (a shuffle by encounter and shuffle count, an intent by encounter, actor and turn, the Scene's arrivals included, a card offer by case, the Fence by act and visit, a new lead by act and day, a miss and dead symbols each by encounter, turn and place in rule 13's draw, a wave's coin by encounter and wave), and a shuffle or a draw from a pool gives each card or candidate its own roll, so a choice you make never changes how an unrelated roll falls, nor does the order your cards reached a pile.

### 2.14 Difficulty

130. You choose Regular or Hard at the start of a run.
131. On Hard, every lead is open 1 day less than on Regular, but never less than 1 day.
132. On Hard, each act offers 3 elite leads. The third arrives on a rolled day from 3 to 10 other than day 4 and the other elites' days. The first never goes cold and must be followed by day 10, or day 9 in an act with a late case.
133. On Hard, you heal 3 HP after a case and 90% of your missing HP between acts, rounded down.
134. On Hard, every wave's turn comes 1 turn earlier, never before turn 2.
135. On Hard, your starting deck holds Hangover, a Junk card that can never be removed.
136. On Hard, in Acts 2 and 3 the largest symbol step of every case, counting a two-way step's symbol way and taking the earliest on a tie, asks for 1 more symbol.
137. On Hard, elites and bosses have 10% more HP, rounded up.

**Why Hard is hard for a planner.** Rules 131 to 136 each tax a skill: routing, timing a forced elite, attrition, tempo, the play-or-spend split (Hangover clogs about every other hand) and symbol balance. Rule 137 is the one tuning dial, moved until the frozen expert harness wins about 25% **[owner]**, and Fork 12 checks that Hard widens the expert's lead over greedy play.

### 2.15 Story support

138. **(order)** A step may have an **on-fill** effect, which happens the moment the step fills and before your remaining symbols move on: named enemies flee, enemies arrive, the next wave comes in (rule 176), a later step is Rewritten, or an action in a pattern is swapped (rule 139).
139. A pattern can swap one action for another from the moment a named step fills, or for the whole encounter if a named flag is set, or the kit holds a named piece, as it starts, and a shown intent of the old action changes to the new one at once.
140. **(order)** An enemy whose text says "when any step fills" does that after each step's own on-fill effect, if present as it filled.
141. A step can start the encounter with symbols on it, up to its size: for each named flag that is set; for the flags of a named group, no more than the number the step names; and, in the last act, for a named piece the kit holds (rule 193).
142. An enemy's Rewrite aimed at "its case's step" aims at the step its case names for that enemy, and may only ask more, perhaps adding its enemy's defeat; an enemy that arrives during the encounter takes the step named for its case's first enemy of that type.
143. Some enemy intents add Drunk to you, never taking it above 10, and your next turn reads it like any other Drunk.
144. Some effects add a **temporary** card to your hand, or to your discard pile if your hand is full; it is not drawn, so it never becomes Paired by rule 91, and it leaves your deck when the encounter ends.
145. A Junk card that leaves at the end of the act stays in your deck through every encounter until the act's boss case closes; an encounter's second and later are temporary.
146. A case can show one of its own enemies under a character's name and portrait, either fixed or chosen by a roll among the listed cases closed this run with a fallback, an enemy that arrives later shows no such name, unless its arrival names one, and the name never changes what the enemy does. A roll never chooses a name an enemy of the encounter shows or has shown, defeated or fled: a person is one person.
147. A **split lead** shows one text and two routes, each with its own case and its own hint symbol by rule 113.
148. The harder version of a soured lead is its case with every wave's turn 1 earlier, never before turn 2, and its largest symbol step (as rule 136 picks it) asking for 1 more symbol, on top of any Hard changes.
149. Each day's new lead, other than the midpoint and the elite leads, is drawn from the act's leads that are not follow-ups and have not been offered, and is a street lead when none is left or when the lead drawn names a case already on the board.
150. Your **profile** records how many runs you have finished and how far each got; it chooses only the Room 9 scene, Act 1's cold-open variant (an unseen one first) and Strand's warning, and a seeded replay names that variant. The cases met last time are kept back, so the same seed can open on others; the cards and the odds never change by it.
161. Without a profile, as in a simulation, Act 1's cold-open variant is chosen by a roll on the run's seed.

## 3. The numbers

### 3.1 Economy

| Item | Value | Source |
|---|---|---|
| Max HP | 70 | R: spire-economy rec 3 |
| Energy, draw, hand cap | 3, 5, 10 | R: spire-economy rec 1 |
| Spend limit | 2 | J; Fork 1 |
| Drunk | free to 2, refused at 10, −1 a turn; read as the next turn starts: each Attack of that draw misses and each card's symbols are dead on 20/0 at 3, 20/20 at 4, 40/20 at 5, 40/40 at 6, up to 80/80 at 10 | owner (2026-12-04, BRIEF 5.3); the tables in core `tuning` |
| Hunch | 4 different symbols → 1 wild, 5 → 2 | J; Fork 2 |
| Floor | 2+ spent, nothing placed → 1 wild | J, all judges; Fork 4 |
| Heal after a case | 5 (Hard 3) | owner (BRIEF 5.11: what the owner played, set on Hard); D: Burning Blood returns 0.40–0.45 of max HP per act (gap-spire-run-data F4); 5 × 8 cases, less overheal |
| Rest | 30% of max HP (21) | R: spire-economy rec 8 |
| Heal after a boss | all of missing (Hard 90%) | owner, BRIEF 5.14, 2026-12-06: "heal fully or near-fully in between acts" |
| Gold | start 99; per case 15, elite 30, boss 100; about 235 an act | R: spire-economy recs 3, 7; D |
| Prices | cards 50/75/150; relics 150/250/300; removal 75, +25 each | R: spire-economy rec 7 |
| Study | upgrade 2 cards | owner (BRIEF 5.11: "Yes, 2 cards upgraded is powerful"; Rest is for when you must) |
| Offer odds | 60/37/3 normal, 50/40/10 elite, rare after boss | R: gap-spire-run-data F5, measured |
| Rare pity, upgraded offers | −5, +1 per common; 0/25/50% by act | R: spire-economy §6 |
| Card rewards per winning run | 23, so each common is offered about 1.2 times, each rare 0.4 | D: 24 cases less the final boss; Spire's measured split (gap F5) |
| Starting deck | 10 cards, 12 symbols, all five present | R: spire-economy rec 3; dual-use rec 4 |
| Reward pool | 100: 30 common, 55 uncommon, 15 rare (each deck's power uncommon since extra loose, the one tuning, 2026-12-08) | R: card-craft R2 |
| Symbols per reward card | mean 1.5, 12% wild | R: dual-use rec 4; D from rec 6 |
| Home-symbol share | 40% | R: dual-use rec 5 |
| Relic pool | 56: 23 common, 15 uncommon, 8 rare, 10 boss | R: spire-economy rec 9 |
| Relics shown / owned per winning run | 25–35 / about 12 | R: BRIEF §6; D |
| Upgrades per winning run | about 8 | D; Spire's winners make 5.2 (gap F4) |

### 3.2 The calendar

| Item | Value | Source |
|---|---|---|
| Days per act | 12: cold open (after Act 1, a free day), 10 free days, boss | D: 8 cases per act with 4 actions |
| Off-duty actions | at most 4 per act | owner |
| Lead flow | 3 on the first board day, 1 a day after it to day 10, cap 4, follow-ups exempt | R: leads-and-narrative R1, in days |
| Lifespan | 2, 4 or 6 days (Hard −1) | R: leads-and-narrative R2 |
| Offered / followed per act | about 12.5 / 6 at 4 actions | D |
| Cold rate | about 50% at 4 actions, 44% at 3 | D, inside the 30–65% band |
| Elite leads | 2 per act (Hard 3) | R: spire-economy rec 6 |
| Midpoint and consequence leads | 1 midpoint; at most 2 consequences per act | R: leads-and-narrative R2, R5 |
| Cases per act | 8: 5 normal (cold open included), 2 elite, 1 boss; at most 12 | D; Spire winners fight 5.6–5.9 normal and 1.1–1.5 elites per act |
| Cases per winning run | 24 | D; Spire winners fight 24.2 (gap F5) |
| Run length | about 75 minutes practised | D: Spire's A0 wins take 63 minutes over 24.2 fights (gap F5), +20% for the case track [J] |

Spire's first-run wins take 85 minutes against 63, which would put a first win here near 100. Fork 11 measures it, and if the median winning run exceeds 90 minutes each act loses one free day (7 cases per act, 21 per run).

### 3.3 Case budgets per act

Enemy HP counts every enemy over a typical case, every wave and arrival included, at 0.7 of Spire's budget, since about 40% of cards are spent, not played **[J; spire-economy rec 5]**. Incoming is the sum of shown intents in each of the first 3 turns with no wave brought early (lint 8). Turns, HP loss and hazards are newcomer targets **[R: gap-spire-run-data recs 3, 5, 6]**. Case sizes assume 2 symbols a turn early and 2.5 later **[D]**.

**Act 1, the street**

| | Normal | Elite | Boss |
|---|---|---|---|
| Enemy HP on board | 18–50 in a first wave before day 5, a person more from day 5 and from day 9 (rule 185) | 60–84 | 100–170 |
| Incoming per turn | 5–12 before day 5; at most 30 from day 5 and 45 from day 9, read with nothing killed (rule 185) | 9–22 | 10–16 |
| Single hit | 2–11 | 8–14 | 10–16 |
| Case | 4–7 symbols in 2–4 steps | 6–8 symbols + Defeat, 3–4 steps | 12–14 symbols + Defeat, 5 steps |
| Last wave (rules 176 to 182) | turn 4 or 5, sooner if the room is cleared | turn 5 or 6, sooner if the room is cleared, and again each time it is cleared | when the room is cleared, and again each time |
| Turns to close | 3 | 5–6 | 8–10 |
| Median HP lost | 3–8% | 20–30% | 35–45% |
| Death hazard | 0.25% | 3% | 13% |

**Act 2, the mob**

| | Normal | Elite | Boss |
|---|---|---|---|
| Enemy HP on board | 49–108 | 105–126 | 200–290 |
| Incoming per turn | 9–15 | 14–20 | 16–24 |
| Single hit | 8–14 | 12–20 | 16–22 |
| Case | 6–9 symbols in 3–4 steps | 9–11 symbols + Defeat, 4 steps | 15–17 symbols + Defeat, 5 steps |
| Last wave (rules 176 to 182) | turn 4 or 5, sooner if the room is cleared | turn 5 or 6, sooner if the room is cleared, and again each time it is cleared | when the room is cleared, and again each time |
| Turns to close | 4–5 | 5–6 | 9–10 |
| Median HP lost | 10–15% | 20–30% | 40–50% |
| Death hazard | 2.4% | 10% | 19% |

**Act 3, the cult**

| | Normal | Elite | Boss |
|---|---|---|---|
| Enemy HP on board | 67–119 | 130–161 | 315–420 |
| Incoming per turn | 12–18 | 16–24 | 20–30 |
| Single hit | 10–18 | 15–25 | 18–30 |
| Case | 8–10 symbols in 3–5 steps | 10–12 symbols + Defeat, 4 steps | 16–18 symbols + Defeat, 5 steps |
| Last wave (rules 176 to 182) | turn 4 or 5, sooner if the room is cleared | turn 5 or 6, sooner if the room is cleared, and again each time it is cleared | when the room is cleared, and again each time |
| Turns to close | 4–5 | 5–6 | 9–10 |
| Median HP lost | 10–15% | 20–30% | 40–50% |
| Death hazard | 2.0% | 9.5% | 24% |

The hazards multiply to 80/57/55% act survival, one win in four **[R: gap-spire-run-data rec 1]**. A case is flagged at 1.5 times its cell, measured from entry HP of 100% and 60% **[R: gap-spire-run-data rec 4]**.

## 4. Archetypes

Five archetypes, one per symbol, each of 13 cards (4 common, 7 uncommon, 2 rare: its power is uncommon, so it is offered before the boss, since extra loose) with about 40% of its symbols on its home symbol. Ten bridges, one per pair of archetypes, carry both home symbols and an effect both decks want. With 25 neutral cards (8 of them drinks) they make the 100 **[R: card-craft R1, R2]**. Drinking is not an archetype: relics carry it into whichever deck finds them. Every payoff reads a game quantity (Grit, Exposed, statuses on a target, window size, Drunk, Paired, different symbols in hand, the spend limit), never a card name, and enablers never mention their payoffs.

- **Bruiser (boot).** Wins Defeat cases by killing and closes symbol steps late with boots. Drinks for the turn that kills, often ending the fight before the next turn reads it, and spends a punch marked to miss rather than throw it. Enablers: Knuckle Up, Brass Knuckles, Exposed from anyone. Payoffs: Flurry and Bar Brawl, which never mention Grit, yet every hit adds it. Bridges: Grifter's Exposed; Dutch Courage turns Drunk into Grit.
- **Legwork (lens).** Builds a long known window, then draws the exact hand the case needs. Enablers: Snoop, Canvass, Pocket Loupe. Payoffs: Paper Trail, and every draw card, because it draws known cards. Bridges: the window sets draw order, building Fixer's pairs and Scholar's four symbols.
- **Grifter (lips).** Weakens and stalls enemies while the case is cracked, and turns a rival's Advance into Hesitate. Enablers: Shaken, Exposed, Bleeding, Bluff. Payoffs: Con Artist; Every Angle and Rap Sheet, which pay for different statuses, the status-variety answer to relics that push one buff. Bridges: Exposed feeds Bruiser; "boot or lips" steps let it close fights by talking.
- **Fixer (key).** Controls the hand with pairs, held cards and extra spends. Enablers: Pick the Lock, Grease Palm, two-symbol cards, Pocket. Payoffs: Lie Low, Double Cross, Ace in the Hole, Master Plan. A Pocket card sits at the left of the next hand and pairs with the first card drawn, and no card says so. Bridges: Legwork's window chooses pairs; a card kept in hand from the turn before is never marked (rule 169), so Fixer's held cards are the part of a hand Drunk cannot touch, which ties Fixer to drinking.
- **Scholar (book).** Spends varied symbols for Hunch wilds. Enablers: Cross-Reference, Deduce, Little Black Book. Payoffs: Hit Him with Everything, Eureka. Bridges: Hunch needs four different symbols, so Scholar wants a little of every archetype, which is the owner's variety mechanism. Weak in fights, it leans on "boot or lips" steps and the Floor.

## 5. The content plan

| Content | Count | Split |
|---|---|---|
| Starter cards | 10 (8 distinct) | section 6.1 |
| Reward cards | 100 | 30/50/20 by rarity; 5 archetypes × 13 (4/6/3); 10 bridge uncommons; 25 neutral (10/10/5), 8 of them drinks |
| Pocket cards | at most 4 | Fixer only |
| Relics | 56 | 23 common, 15 uncommon, 8 rare, 10 boss; by job: 20 archetype (4 each), 8 drinking, 13 case and neutral, 5 Fence-only, 10 boss |
| Junk cards | 3 | Bruise (enemy-added, leaves at encounter end), Hangover (Hard), Chalked Palm (Act 3, enemy-added, leaves at the end of the act, rule 145) |
| Enemy types | 25 regular, plus 9 elites | Act 1: 10 regular, 3 elite; Act 2: 8 and 3; Act 3: 7 and 3. A summon that serves one boss (the Debtor, Ashworth's Reflection) counts with its boss |
| Bosses | 3 | the Act 1 boss has 3 case variants chosen by flags, since every run meets it |

Variant cases split by measured exposure, 4 : 3.1 : 1.7 **[R: gap-spire-run-data rec 2]**, inside the owner's "about 35 authored encounters" **[owner]**.

| | Act 1 | Act 2 | Act 3 | Total |
|---|---|---|---|---|
| Spine cases (cold open, midpoint, boss) | 7 (3 cold opens, 3 boss cases) | 3 | 3 | 13 |
| Variant cases (elites) | 12 (3) | 9 (3) | 6 (3) | 27 |
| Street cases, scaled per act | | | | 8 shared |
| Lead texts | about 22 | about 16 | about 10 | about 48 |
| Chain starters (leads with follow-ups), consequence leads | at most 2 each | at most 2 each | at most 2 each | |

Each case is reachable from 1 or 2 lead texts **[R: leads-and-narrative R8]**, and Act 3 fills the rest of its 12 offers with street leads.

**Authoring lints.** The build fails content that breaks these.
1. Every case can be closed by a deck of one symbol, through the Floor, a Defeat step or by passing it (rule 181); a Tier 0 bot proves it per case, a boss's with the deck upgraded. Tier 0 also plays a bot that only spends, which closes every case or dies within 40 turns, and a bot that only attacks, which passes every ordinary case with enemies.
2. A case's last beat asks for 2 or more symbols or holds a Defeat step. The owner's wine cellar is the one exception.
3. No card has Drink above 2, so one drink moves the next turn's chances at most two steps of rule 165's table.
4. Each Rewrite appears once in its pattern and aims at a step that can still be unfilled when it acts.
5. Hint symbols are computed by rule 113, never authored.
6. Every flag read has a writer; every write is read after it, and every read sees its flag set, in some run the acts, leads and cases allow; every boss case is chosen by some run's flags; and a lead shows only the flags its case reads.
7. Every random roll names its stream (rule 129).
8. Over the first 3 turns, with no wave brought early, incoming never exceeds the top of its band and averages at least its bottom; each later wave on its own, and the room with every step filled at the earliest turn, stays at most half above the band's top. The owner's wine cellar is the one exception.
9. Pocket appears on at most 4 cards.
10. Every wiki rule has an executable example, and the build runs them all.
11. A scry happens only inside your own play of a card: from the card's own text, or from a relic whose text says the cards it names scry as you play them. No trigger, Spent: text, intent, on-fill effect, reward or rival result ever stops for a choice.
12. No set of 3 or fewer distinct cards and relics has plays that, repeated, give back more energy and more cards than they use; a loop that only breaks even is bounded by rule 160.
13. Every card's upgraded face does something its base does not in some state a real case reaches.
14. Every case with enemies has a last wave, no earlier than turn 4 or 5 in an ordinary case (due on turn N or N+1 with N at least 4, or on a set turn of 5 or later) and turn 5 or 6 in an elite's, and a boss's comes only when his room is cleared; a case with no enemies has no waves; no two waves are written for one turn (on Hard or soured the engine keeps one a turn, rule 177); and only a step's on-fill effect calls a wave (rule 176). A case whose own mechanism is its pressure may have no later wave if its one-turn closes stay under 5% **[owner, BRIEF 1.4: "Sometimes no new enemies arrive."]**; no Act 1 case uses that yet.
15. Every ordinary step has a symbol way, and a Defeat way names one enemy that comes once in its case; only elite and boss cases have Defeat-only steps, each in a beat with a symbol step and never in the first beat.
16. No enemy is harmless: each attacks, calls help or fills a meter at least once in every two of its actions, or leaves by its fourth, and an enemy of every first wave does one of those on enemy turn 1.
17. Every elite and boss gains Grit at least once in every four of its actions, whatever its swaps.
18. A rival's meter is filled only by enemies.
19. A case with no enemies has no waves, and its Scene deals you damage every enemy turn.
20. Every person a step names is in the picture while its beat is open, and every person a picture or a line names is one the game knows; a line has at most 12 words, and a beat says at most one; every spot is on the picture, and Augie's spots lie left of the leftmost enemy of the case's largest row by at least his width. A step worked on a person of the picture, or with his shoulder to something (the force pose), names what it is worked on, and he faces it: toward the person or the thing, and right for a step worked with an enemy (screen M3, 2026-12-04: Calm her faces Bridget at his left; the screen turns him only where the art paints the pose facing left).
21. A step that names an enemy of its case, by its name or a cast's, also fills when that enemy is defeated (rule 37), and that enemy is in the first wave or waiting in the picture, so a step that names a person fills only while that person is there **[maintainer, ruling 12, 2026-12-04: "Talk terms, or put Sal down. A step that names a person fills only while that person is there, or has a second way."]**.
22. **Standing constraint:** no card or relic gives you anything that outlasts the encounter (healing, gold, cards, relics) without limit by the turn, the kill, a drink, a status or a spend, so lingering earns nothing that leaves the fight and no rule has to end a stall; growth that ends with the encounter (Grit, statuses, energy, the spend limit) has no limit, and lint 12 and rule 160 bound what one turn can do **[maintainer, ruling 13, 2026-12-04; narrowed 2026-12-06 by BRIEF 5.10, the owner: "Why not just let Mean Drunk scale indefinitely? ... games are meant to feel like you're breaking the game a little bit"]**.

**The doubled pool's lints (2026-12-19).** The build also fails a pool that breaks these.
- **T1.** No two or more relic or Habit triggers on statuses set each other off in a ring; one that sets off itself is V28's.
- **T2.** Every card face that changes an intent to Hesitate has Exhaust, no Spent: text changes an intent, and a relic or Habit changes one only on turn 1, so no Hesitate comes twice in a fight.
- **T3.** A spend that lasts past the turn (a spend limit raised for the encounter or always, or a raise or a Both every turn) comes only from the seven items `content-plan.test.ts` names, each rare or a boss relic but Index Box.
- **T5.** Lint 12 counts each scry of a play, so a play that scries twice sets off "whenever you scry" twice.

Lints 15 to 22 and lint 8's waves fail a case staged by hand under encounter v2; for a case still in the mechanical conversion they report what it still needs (`yard/packages/content-noir/test/lints.test.ts`). Where four to six enemies stand is the screen's to rule, so the wine cellar's door, painted at 0.53 a third of the way up the stairs, waits on it: today four rats stand from 0.48.

## 6. Content samples

Costs are energy, symbols are in brackets, and upgrades are printed in full. Numbers are judgment inside the bands of section 3.

### 6.1 The starter deck (10 cards, 12 symbols)

| Card | Type, cost | Text | Symbols | Upgraded |
|---|---|---|---|---|
| Jab ×2 | Attack, 1 | Deal 6 damage. | [boot] | Deal 11 damage. |
| Duck ×2 | Skill, 1 | Gain 5 Block. | [key] | Gain 9 Block. |
| Rough Up | Attack, 2 | Deal 9 damage. Apply 1 Exposed. | [boot] | Deal 14 damage. Apply 2 Exposed. |
| Snoop | Skill, 1 | Scry 3. Draw 1 card. | [lens] | Scry 3. Draw 1 card that costs nothing and stays in your hand until you use it. Once a turn. |
| Sweet Talk | Skill, 1 | Apply 2 Shaken. | [lips] | Apply 3 Shaken. |
| Shot of Rye | Skill, 0 | Gain 1 energy. Drink. | [lips] | Gain 1 energy. Draw 1 card. Drink. |
| Case File | Skill, 1 | Draw 2 cards. | [lens, book] | Costs 0. Draw 3 cards. Once a turn. |
| Gumshoe | Attack, 1 | Deal 4 damage. Gain 4 Block. | [lens, key] | Deal 7 damage. Gain 7 Block. |

Symbols: boot 3, lens 3, lips 2, key 3, book 1. Starters pay 5 to 6 per energy **[R: spire-economy rec 4]**, and the two weakest effects carry two symbols each **[R: dual-use rec 4]**. No two starters show 4 different symbols, so the starter never makes a Hunch: Hunch is a deckbuilding goal.

### 6.2 Twenty-five reward cards

| # | Card | Rarity, archetype | Type, cost | Text | Symbols | Upgraded |
|---|---|---|---|---|---|---|
| 1 | Flurry | Common, Bruiser | Attack, 1 | Deal 3 damage 3 times. | [boot, key] | Deal 4 damage 3 times. |
| 2 | Haymaker | Common, Bruiser | Attack, 2 | Deal 15 damage, plus 2 for each Grit you have. Spent: gain 1 Grit. | [boot] | Deal 20 damage, plus 4 for each Grit you have. Spent: gain 1 Grit. |
| 3 | Knuckle Up | Uncommon, Bruiser | Skill, 1 | Gain 2 Grit. Exhaust. | [boot] | Gain 3 Grit. Exhaust. |
| 4 | Bar Brawl | Uncommon, bridge | Attack, 2 | Deal 4 damage to all enemies twice. | [boot, lips] | Deal 6 damage to all enemies twice. |
| 5 | Dutch Courage | Rare, Bruiser | Skill, 0 | Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Exhaust. | [boot] | Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Gain 1 energy. Exhaust. |
| 6 | Canvass | Common, Legwork | Skill, 1 | Scry 4. | [lens, lips] | Scry 6. |
| 7 | Paper Trail | Uncommon, Legwork | Attack, 1 | Deal 3 damage, plus 1 for each card you have scried this encounter. | [lens, book] | Deal 3 damage, plus 2 for each card you have scried this encounter. |
| 8 | Smoking Gun | Rare, neutral | Attack, 1 | Both. Deal 8 damage. | [boot, lens] | Both. Deal 12 damage. |
| 9 | Bluff | Common, Grifter | Skill, 1 | Change an enemy's intent to Hesitate. Exhaust. | [lips, lips] | Costs 0. Change an enemy's intent to Hesitate. Exhaust. |
| 10 | Mark | Uncommon, Grifter | Skill, 1 | Apply 4 Bleeding. | [lips, key] | Apply 6 Bleeding. |
| 11 | Rumor Mill | Uncommon, bridge | Skill, 2 | Apply 2 Shaken and 2 Exposed to all enemies. | [lips, book] | Costs 1. Apply 2 Shaken and 2 Exposed to all enemies. |
| 12 | Con Artist | Rare, Grifter | Habit, 1 | Whenever you apply a status to an enemy, deal 4 damage to it. | [lips] | Costs 0. Whenever you apply a status to an enemy, deal 4 damage to it. |
| 13 | Every Angle | Uncommon, Grifter | Attack, 1 | Deal 4 damage, plus 4 for each different status on the target. | [lens, lips] | Deal 5 damage, plus 5 for each different status on the target. |
| 14 | Pick the Lock | Common, Fixer | Skill, 0 | Draw 1 card. Paired: draw 2 cards instead. | [key] | Draw 2 cards. Paired: draw 3 cards instead. |
| 15 | Lie Low | Common, Fixer | Skill, 1 | Gain 6 Block. Paired: gain 1 energy. | [lens, key] | Gain 9 Block. Paired: gain 1 energy. |
| 16 | Grease Palm | Uncommon, Fixer | Skill, 1 | Your spend limit is 1 higher this turn. Draw 1 card. | [lips, key] | Your spend limit is 1 higher this turn. Draw 2 cards. |
| 17 | Double Cross | Uncommon, bridge | Attack, 1 | Deal 7 damage. Paired: deal 7 damage again. | [boot, key] | Deal 9 damage. Paired: deal 9 damage again. |
| 18 | Ace in the Hole | Uncommon, Fixer | Skill, 0 | Pocket. Paired: draw 2 cards. | [lips, key] | Pocket. Paired: draw 3 cards. |
| 19 | Master Plan | Rare, Fixer | Habit, 2 | Each card you draw is Paired. | [key, key] | Costs 1. Each card you draw is Paired. |
| 20 | Cross-Reference | Common, Scholar | Skill, 1 | Draw 2 cards. | [lens, key, book] | Draw 3 cards. |
| 21 | Deduce | Common, Scholar | Skill, 1 | Fill 1. Exhaust. | [book] | Fill 2. Exhaust. |
| 22 | Hit Him with Everything | Uncommon, bridge | Attack, 1 | Deal 3 damage once, plus once for each different symbol among the other cards in your hand. | [boot, book] | Deal 4 damage once, plus once for each different symbol among the other cards in your hand. |
| 23 | Eureka | Rare, Scholar | Habit, 1 | Each Hunch gives you 1 more wild. | [book, book] | Costs 0. Each Hunch gives you 1 more wild. |
| 24 | Bourbon | Common, drink | Skill, 0 | Gain 2 energy. Drink. | [lips] | Gain 2 energy. Draw 1 card. Drink. |
| 25 | Bathtub Gin | Uncommon, drink | Skill, 0 | Gain 3 energy. Drink 2. Exhaust. | [wild] | Gain 3 energy. Drink 2. |

Strong effects carry 1 symbol and weak utility 2 or 3 **[R: dual-use rec 4]**, so plain-draw Cross-Reference is the best Hunch card. Each strong card is strong for one deck shape only, so none is a pick in every context.

### 6.3 Ten relics

| Relic | Rarity | Text | For |
|---|---|---|---|
| Brass Knuckles | Common | Start each encounter with 2 Grit. | Bruiser |
| Pocket Loupe | Common | Whenever you scry, scry 1 more. | Legwork |
| Rap Sheet | Uncommon | At the start of your turn, if Exposed and Bleeding are each on at least one enemy, gain 1 energy. | Grifter, status variety |
| Matchbook | Common | Whenever a card you draw becomes Paired, gain 2 Block. | Fixer |
| Little Black Book | Rare | Your book symbols are wild. | Scholar; the owner's brain-to-any relic |
| Press Card | Uncommon | At the start of each encounter, Fill 1. | Any |
| Hip Flask | Common | The first Drink card you play in each encounter adds no Drunk. | Drinking |
| Iron Liver | Uncommon | Attack cards that will miss cost 1 more energy and hit. | Drinking |
| Gin Mill | Boss | Gain 1 more energy each turn. At the start of each encounter, your Drunk becomes 5. | Drinking, fighters |
| Desk Sergeant's Ledger | Boss | Your spend limit is 1 higher. Draw 1 fewer card each turn. | Case crackers |

Gin Mill's 5 is read as turn 1 starts, before it drops to 4 (rules 13, 165), so turn 1's draw is read at 40% miss and 20% dead symbols, turn 2's at 20% and 20% and turn 3's at 20% and 0%, unless Black Coffee or Breath Mints clears it, and every drink on top of it reads one step higher. Iron Liver is the miss paid in energy: an Attack card marked to miss still hits, at a price the drinks pay for. Little Black Book's wilds never count as a different symbol (rule 2), so its finder stops chasing Hunch and goes all-in on book.

### 6.4 Seven enemies

| Enemy | Act, role | HP | Pattern |
|---|---|---|---|
| Sewer Rat | 1, swarm | 5 | Always bites for 2. |
| Mugger | 1, bruiser | 32 | Swings every turn for 3 and gains 2 Grit each time, so each swing lands 2 harder than the last. |
| Pickpocket | 1, skirmisher | 18 | Opens with Jostle (5 damage), then alternates Duck Away (gains 6 Block) and Jostle. |
| Goon | 1 and 2, minion | 18 | Each turn it punches for 7 or grabs (3 damage and 2 Exposed on you) at even odds, but it never grabs twice in a row, so it punches about 2 turns in 3. |
| Big Sal, Loan Shark | 1, elite | 50 | Always opens with Shakedown (8 damage). Then repeats in order: Call the Boys (a Goon arrives, up to 1 Goon), Count the Money (gains 10 Block and 2 Grit), Shakedown. |
| The Butler | 1, rival | 18 | Opens with Feeds the Fire (Advance 1), then Turns Down the Lamps (Advance 1, and Rewrite *Search the study* to 4 of lens), then Feeds the Fire every turn. Never attacks. |
| Chorister | 3, support | 34 | Opens with Hold the Note (every enemy gains 1 Grit), then alternates Hymnal (6 damage) and Hold the Note. |

The Goon applies 2 Exposed because Exposed on you loses a stack at the end of your turn (rule 76), so 1 stack would expire before the next enemy turn.

### 6.5 Four encounters

**Ninth Street Shakedown** (Act 1, combat). Lead: story A1-6. Hint boot. Open 4 days. 15 gold and a card. Cold: vanishes.
- Enemies: Mugger, Pickpocket (50 HP). Their collector, a Mack shown as their collector, waits across the street by the telephone pole with a Mugger (rule 184); they are the last wave, on turn 4 or 5, or at once when the room is cleared (rules 178, 180). From day 5 a Goon leans on the stand with them and another comes with the collector; from day 9 a Pickpocket crosses over on turn 2 (rule 185). Scene: does nothing. Incoming over turns 1 to 3: 8, 5, 12, the Mugger's swings growing 3, 5, 7.
- Case, in order: (1) *What they took*: 2 of boot or lens. (2) *Run them off*: 5 of boot or lips. Every deck can spend to close it in about 3 turns, or beat all four to pass it (rule 181).

**Smoke Over Tar Street** (Act 1, clock). Lead: story A1-7. Hint boot. Open 2 days. 15 gold and a card. Cold: consequence, sets *fire_unanswered*, and the act's midpoint case gains a Goon.
- Enemies: none, and no waves. Scene: "Fire: 5 damage to you" every turn, and "Fire: 8 damage to you" once *The jammed door* has filled, since the open door draws the fire (rule 139). Its number changes when something happens in the picture, never by the turn **[owner, BRIEF 5.4: "I don't want a timer."]**. Incoming over turns 1 to 3 while the door is shut: 5, 5, 5.
- Case, in order: (1) *Find her*: 2 of lens or lips. (2) *The jammed door*: 3 of boot or key. (3) *Out the window*: 3 of boot or key. Lottie Brandt stands in her doorway once the door is open (rule 184).
- With no enemies, cards that target an enemy cannot be played (rule 71) and are worth only their symbols, and each Duck blocks smoke but spends no key. Closed on turn 3 with the door open on turn 2, it costs 13 HP before Block.

**Big Sal's Back Office** (Act 1, elite). Lead, red pencil: story A1-9. Open 4 days. 30 gold, a relic, a card at elite odds. Cold: sours.
- Enemies: a Goon (18 HP), his boy at the door. Big Sal (50 HP; 36 until tune-cards, 2026-12-06, grew the elites for the bold build) waits behind his desk, a bystander (rule 184), and says the opening line (rule 175). He is wave 2: he comes in on turn 2, or sooner when *Talk terms* fills and calls him (rules 138, 176) or the room is cleared (rule 180). The last wave, his collectors (a Goon and a Mugger), comes in on turn 5 or 6 (rule 178), and again each time the room is cleared (rule 182). Scene: nothing. Incoming over turns 1 to 3: 7, 15, 7 when the Goon punches, 22 on turn 2 after a grab (rule 65); his Call the Boys brings a Goon only while none stands, so a boy put down while Sal stands comes back. Resized to the expert's elite by tune-fights (2026-12-06): it was two Goons and a Sal who kept two in the room.
- Case: (1) *Talk terms*: 2 of lips or key; when it fills, the next wave comes in. Then together (rule 183), on the reverse shot of the office with the desk on Augie's side: (2) *The ledger*: 4 of lens or book, and (3) *Defeat Big Sal*.
- Once the talk is done the ledger takes symbols while Sal still swings, so a spend is never wasted on the fight **[owner, BRIEF 1.4: "Elite encounters: defeat the elite and also resolve the symbols."]**.

**The Ashworth Study** (Act 1, investigative). The house route of the wine cellar's split follow-up lead, story A1-2 (rule 147). Route hint key. Open 2 days. 15 gold and a card; closing it sets *letter_found* unless the letter burned. Cold: consequence, sets *letter_burned*.
- The housekeeper's warning is the opening line, a voice: "Mr. Ashworth dines out Thursdays. You were never here." (rule 175).
- Enemies: The Butler (rival, meter of 4), a Goon shown as the footman. The last wave, a Mugger shown as the Alderman's driver and a Pickpocket, comes in on turn 4 or 5, or at once when the room is cleared. From day 5 a Pickpocket is in the study too and another comes with the driver; from day 9 a Goon comes up on turn 2 (rule 185).
- Scene: does nothing. The Butler's second action turns the lamps down: Advance 1, and *Search the study* asks for 4 of lens, keeping what is on it **[owner, BRIEF 5.4: "I don't want a timer."]**.
- Optional step: *Pocket the cufflink*: 1 of key. Reward: gives 10 gold and sets *cufflink*, which the Act 1 boss case reads (the gold since 2026-12-06, BRIEF 5.14: every optional step pays something small).
- Rival result: "The letter burns": Rewrite step 2 to 3 of book, and set *letter_burned*.
- Case, in order: (1) *Search the study*: 4 of lens or key. (2) *The locked cabinet*: 2 of key, on the reverse shot of the study with the bookcase on Augie's side.
- The meter fills on enemy turn 4, so a 3-turn case wins the race, and Bluffing or killing the Butler buys turns and keeps the lamps lit. The cufflink's key competes with the search and the cabinet's two keys.

## 7. Playtest: Down in the Wine Cellar

The owner's encounter, played with the starter deck on Regular from 70 of 70 HP, as encounter v2 stages it (2026-12-04). Every random result is stated, so the replay can run as an executable example. Rule numbers are in brackets.

### 7.1 Setup

- Lead: story A1-1. Hint lips: lips is named by 2 steps, every other symbol by 1 [113]. Open 4 days. 15 gold and a card. Cold: vanishes. Follow-up: the split lead "Her Employer's Letter" (story A1-2), with a docks route and a house route, the Ashworth Study [147].
- The picture: the Ashworths' cellar, barrels at the left, racks, stairs up the middle to a green door, the wine press over the drain at the right. Bridget, the maid, stands among the barrels, out of the fight [184]. The door swings shut behind Augie and locks, and she says: "It locks behind you, mister." [175]
- Enemies: Sewer Rats R1, R2, R3, and a last wave of 3 more, the drain backing up, on turn 4 or 5, or at once if the room is cleared, up to 4 rats (rules 55, 176, 178, 180). Scene, the drain: each turn, 1 or 2 Sewer Rats arrive (about even odds), up to 4 rats (6 until tune-summons, section 11.24).
- Case, in order, as the owner wrote it: (1) *Calm her*: 1 of lips. (2) *Find the bottle*: 3 of lens or book **[owner, BRIEF 1.4: "Then two Investigation or Knowledge (either works) to find the wine."; made 3 by the maintainer's ruling 3 of 2026-12-04, after the owner, BRIEF 5.2: "it's way too easy to just blitz through resolving fights"]**. (3) *The locked door*: 2 of key; Bridget follows to the stair foot. (4) *Get her out*: 1 of boot or lips; she climbs behind him.
- **Stated randomness.** Starting shuffle, top first: Jab A, Duck A, Rough Up, Snoop, Shot of Rye, Duck B, Case File, Jab B, Gumshoe, Sweet Talk. Arrivals: 1, 2, 1. The last wave's coin: turn 5, so no tell shows on turn 3 (rules 178, 179). Shuffle at turn 3: Snoop, Duck A, Duck B, Jab A, Rough Up, Shot of Rye, Case File, Gumshoe, Sweet Talk, Jab B.

### 7.2 The replay

**Start [95].** Bridget says her line, which stays on the screen until your first action [175]. The draw pile forms in the stated order. R1 to R3 show "Bite 2". The Scene shows "1 Sewer Rat arrives".

**Turn 1 [13].** Energy 3, Drunk 0. Drawn left to right: Jab A [boot], Duck A [key], Rough Up [boot], Snoop [lens], Shot of Rye [lips]. No card shares a symbol with its left neighbour, so nothing is Paired [91]. Incoming 6. The deck has 10 cards, so the player can name the 5 unseen ones: Duck B, Case File, Jab B, Gumshoe, Sweet Talk. They will be turn 2's whole hand, and Case File [lens, book] plus Gumshoe [lens, key] will finish step 2 and put a key on step 3.

| Line | Plays | Spends | Case after | Damage | Rats after |
|---|---|---|---|---|---|
| A, drink and fight | Shot (energy 4, Drunk 1), Jab A on R1, Rough Up on R2, Duck A | Snoop: lens cannot go on step 1 [31], and with step 1 open it is lost [28] | nothing | 0 | 2 |
| A2, fight and Floor | Shot (Drunk 1), Jab A on R1, Rough Up on R2 | Snoop, Duck A: neither fits step 1, so both are lost, and two spent cards that placed nothing give the Floor's wild, which fills step 1 [28, 29] | step 1 | 2 | 2 |
| B, dig | Snoop: scry 3 shows Duck B, Case File, Jab B; discard Duck B and Jab B [86]; draw Case File, which draws Gumshoe and Sweet Talk. Shot (Drunk 1), Jab A on R1, Duck A | Sweet Talk, Gumshoe: lips fills step 1, the lens moves on [33], and the key, which step 2 does not take, is lost [28] | step 1, step 2 at 1 of 3 | 0 | 3 |
| C, talk and kill | Jab A on R1, Rough Up on R2 | Shot, Snoop: lens moves on [33] | step 1, step 2 at 1 of 3 | 2 | 2 |

While a step that takes symbols is open, a symbol it cannot take is lost [28], so the lines differ in what they waste. A takes no damage but wastes its lens and leaves step 1 open, so turn 2 must calm her before the bottle. A2 wastes both symbols, and the Floor calms her, at C's cost in HP with Drunk 1 and the bottle untouched. B takes no damage and reaches C's case, but leaves a third rat and empties the draw pile, making turn 2 a fresh shuffle. **Take C:** 2 HP buys a known turn 2 that finishes the bottle and puts a key on the door, with Drunk 0.

The line is gone at the first action [175]. Rough Up's 9 damage kills R2, so its Exposed does nothing [70]. End of turn [21]: Shot and Snoop show 2 different symbols, so no Hunch [26]. Lips fills step 1 and lens moves on to step 2 [27, 33], so no Floor. Duck A is discarded. Enemy turn 1 [51]: R3 bites for 2: HP 68 [65]. The Scene brings R4 to the right end [54]. After the Scene [53], R3 and R4 show "Bite 2" and the Scene shows "2 Sewer Rats arrive".

**Turn 2.** Drunk stays 0, since Shot was spent, not played [10]. Energy 3. Drawn: Duck B [key], Case File [lens, book], Jab B [boot], Gumshoe [lens, key], Sweet Talk [lips]. Nothing is Paired. Incoming 4. No 2 spends close the case, and only Case File finishes the bottle:
- Case File and Gumshoe: lens and book finish step 2, the second lens is lost, and the key moves on to step 3 [28, 33]. Best, with Duck B kept for Block.
- Case File and Duck B: the same on the case, with Gumshoe's 4 Block in place of Duck B's 5.
- Gumshoe and Duck B: step 2 reaches 2 of 3, and both keys are lost, since step 3's beat is not open and step 2 still takes symbols [28, 31].

Jab B kills R3. Duck B: 5 Block. Sweet Talk on R4: 2 Shaken. R4 is left standing: it is the last rat, and killing it would clear the room and bring the drain's backup in at once [180]. Energy 0.

End of turn: Case File and Gumshoe, lens, book and key, no Hunch. Step 2 fills and the key goes on step 3. Bridget follows Augie to the stair foot. Enemy turn 2: R4 bites for 2 × 0.75 = 1.5, rounded down to 1 [65], into Block (5 to 4). The Scene brings R5 and R6. After the Scene, R4's Shaken drops to 1 [76], and it shows "Bite 1" [47]. R5 and R6 show "Bite 2", and the Scene "1 Sewer Rat arrives". HP 68.

**Turn 3.** Block is removed, and Drunk is 0. The draw pile is empty, so all ten cards are shuffled [19] and Snoop, Duck A, Duck B, Jab A and Rough Up are drawn. The Ducks share key and Jab A and Rough Up share boot, so all four are Paired [91]. The last wave's coin came up turn 5, so the drain shows no tell [178, 179]. Spend Duck A and Jab A: the key fills step 3, and the boot moves on and fills step 4, the last step [33], so the encounter ends at once [39, 40], before the rats act.

**Result [96].** 3 turns, 2 HP lost, on Act 1's band of 3 turns and 3 to 8%. Heal 5, capped at 70 [98]. 15 gold (114 in all) and 1 of 3 cards. The split follow-up joins the board, and following one route closes the other [119].

### 7.3 What it shows

Turns 1 and 2 held real choices: on turn 1 knowing the deck beat taking no damage, a skill an expert learns, and on turn 2 the last rat was left standing so the drain would not back up early. Turn 3 was a closing turn; if Tier 2 calls such turns dull, add a relic that pays for closing with energy unspent.

### 7.4 As an executable example

```
encounter: wine_cellar   difficulty: regular   hp: 70/70   gold: 99
rng.shuffle[cellar,1] = JabA DuckA RoughUp Snoop Shot DuckB CaseFile JabB Gumshoe SweetTalk
rng.shuffle[cellar,2] = Snoop DuckA DuckB JabA RoughUp Shot CaseFile Gumshoe SweetTalk JabB
rng.arrival[cellar,1..3] = 1, 2, 1
rng.coin[cellar,wave 2] = turn 5
T1: expect line="Bridget: It locks behind you, mister." people=[Bridget]
    play JabA->R1; play RoughUp->R2; spend Shot, Snoop
    expect case=[done, 1/3, 0/2, 0/1] hp=68 rats=[R3,R4]
T2: play JabB->R3; play DuckB; play SweetTalk->R4; spend CaseFile, Gumshoe
    expect case=[done, done, 1/2, 0/1] hp=68 block=4 rats=[R4,R5,R6]
T3: expect paired={DuckA,DuckB,JabA,RoughUp} tell=none
    spend DuckA, JabA
    expect ended=victory turn=3 hp=70 gold=114
```

## 8. The operation vocabulary

Every sample in section 6 is written with these, and its text is rendered from them **[R: wiki-and-executable-rules R1]**. None needs a custom op.

- **Card effect ops (13):** `damage` (amount, target, times), `block`, `draw`, `scry`, `gainEnergy`, `drink` (n), `applyStatus` (status, stacks, target), `changeIntent` (to Hesitate), `fill`, `spendLimit` (delta, this turn or always), `setPaired` (each drawn card), `gainGrit`, `setDrunk`.
- **Enemy and Scene ops (11):** `attack` (amount, times), `damage` (the Scene's, never an attack), `gainBlock` (itself, or the enemy on its left), `applyStatus` (Grit included; on you, itself, every enemy or a named enemy), `summon` (enemy, count, up to), `flee`, `addJunk` (card, discard or draw-pile top), `rewriteStep` (step or "its case's step", new step), `advance` (n), `addDrunk` (n, rule 143), `addCard` (card, temporary, rule 144).
- **Case and run ops (5):** `setFlag`, `reward` (gold, card, relic), `heal`, `swapAction` (enemy or Scene, old action, new action; rule 139), `call` (a step's on-fill only: the next wave comes in now, or nothing if none is left; rules 138, 176).
- **Keywords and types (8):** Attack, Skill, Habit, Exhaust, Both, Drink, Pocket, Junk.
- **Amounts (7):** a constant, `windowSize`, `drunk`, `differentSymbolsInOtherCards`, `differentStatusesOn(target)`, `filledSteps`, `enemiesNamed(type)`, each usable as `base + per × count`.
- **Conditions (5):** `paired`, `turnIs`, `flag(name)`, `statusesOnEnemies(set)`, `hasMeter`.
- **Hooks (8):** `encounterStart`, `turnStart`, `cardDrawn` (Master Plan), `cardDrawnPaired`, `statusApplied`, `stepFilled` (a step's on-fill effect, rule 138), `anyStepFilled` (an enemy's, rule 140), `meterFull`.
- **Static modifiers (8):** `symbolIsWild`, `scryBonus`, `hunchBonus`, `drawPerTurn`, `energyPerTurn`, `spendLimitAlways`, `firstDrinkFree`, `missPaid` (Iron Liver).

**Drinking's pieces (2026-12-04).** Drinking's third design deletes `blurPlayable`, `blurredSpendWild`, `endReeling` and the `reeling` condition with Blurred and Reeling. Part 4 §10 defines each piece, and its text is:
- `missPaid { extraCost }` (static, part 4 V34d): "Attack cards that will miss cost 1 more energy and hit." Iron Liver.
- `deadSpendWild` (static, part 4 V34c): "Cards with dead symbols can be spent, and each shows 1 wild." Rosa's Tab.
- `cardMissed` (hook, part 4 V35): "Whenever an Attack card misses, ...", once for each card that misses. Bootlegger's Truck.
- `restoreSymbols` (operation, part 4 V36): "the leftmost card in your hand with dead symbols gets them back", rule 168's effect that gives symbols back. Hair of the Dog.
- `playedThisTurn` with `only: "drink"` (count, part 4 V2): "Drink card you played this turn", and as a condition "if you played no Drink card this turn". Breath Mints.
- `addDrunk` with a negative n in a relic (operation, rule 143's, in a new slot): "your Drunk drops by 1", never below 0. Breath Mints.

**The doubled pool's forms (2026-12-19).** Its plan's section 5, F1 to F6 (F0 is rule 70's re-aim); each prints:
- `scryBonus` with `when` (static, F1): "If your Drunk is 2 or more, whenever you scry, scry 2 more.", the condition read as each scry begins. Shot Glass, Shiner.
- `subjectHas` (condition, F2), a symbol or a Drink card: on a spent card it joins the lead, "Whenever you spend a boot card, ...", a wild counting (rule 2); on another hook with a card, "if it is a boot card". Working Stiff, Steel Toes, Monocle, Party Line, Corkscrew.
- `block` (count, F3), your Block: "equal to your Block", "for each Block you have", "if you have 10 or more Block". Stiff-Arm, Dig In, Last Man Standing, Sap Gloves.
- A `statusApplied` trigger on your Grit (F4): "Whenever you gain Grit, ...". Hothead, Mean Streak, Range Finder.
- `habitInPlayFirst` (the game's tuning, F5; rule 5): a Habit is in play while its own text happens.
- `drinkScries` (static, F6; rule 173, lint 11): "Whenever you play a Drink card, scry 2.", a scry as the last step of the Drink card's own play. Corner Booth.

**Drinking's numbers** are the owner's (BRIEF 5.3) and live in core's `tuning`: `drunkCap` 10 (rules 81, 143), and `missByDrunk` and `deadByDrunk`, each turn's chances by the Drunk read (rule 165) in basis points, 0 to 10. Each roll is compared with its chance, so more Drunk only adds marks, and the free line (2) is the largest Drunk whose chances are both 0.

**Data.** A step is `{ accepts: Symbol[], count }` or `{ defeat: EnemyId | { cast } }`, naming one enemy, or one of each as alternatives, with an optional on-fill effect and flag-gated starting progress (rules 35, 138, 141). An encounter holds its picture (a plate, mirrored or not, with its ways in), an opening line and its bystanders (rules 175, 184), its steps in beats, each beat one or more steps open together (rule 183) and each step with the spot and pose Augie works it in, a beat optionally changing the picture, the bystanders and saying a line, an optional step and reward, an optional rival meter with size, the enemies that advance it, and result, its Scene and its enemies in waves: the first wave, then each later wave's enemies, its turn (a set turn, "turn N or N+1" by a coin, or only when called or the room is cleared), an optional "up to N" (rules 55, 176 to 178), and where its enemies wait in the picture and the way they come in by (rules 179, 184), each enemy with an optional cast name (rule 146) and Rewrite target (rule 142). Scenes and enemies share one pattern format (opener, cycle, or weighted pick with "never twice in a row", plus swaps by step or flag, rule 139), each roll keyed per rule 129; a Scene intent may have several parts, done in order (rule 68). Every action that hits says how (fist, knife, club, hook, bite, bottle, gun, flame or water), which no rule reads and the screen draws as the hit's glyph (rule 155); Acts 2 and 3 add earth and reach. A lead holds its text, cast roles, lifespan, cold outcome, follow-ups, flag reads, its case or, for a split lead, two routes, and whether it is elite, midpoint or street; its hint symbols are computed. A case may hold a line told in the log as it closes; a beat may open on a wordless panel; a picture may be dark and a way may carry an overlay; a bystander may be drawn as another figure of the same person; an act holds the line its act card shows, and the last act its ending, pictures each chosen by flags (rules 102, 105). An amount may count the rival meter's filled boxes.

## 9. Forks to prototype

Each fork ships with its default until phase 3 simulation clears the threshold on held-out seeds.

| # | Fork | Default | Alternatives | Measurement | Threshold |
|---|---|---|---|---|---|
| 1 | Spend limit | 2 spends, 5 draws | 2 on 6 draws; 3 on 5; A's file-the-rest | Close-turn share; agreement of the search bot with "play the costliest effects, spend the best symbols"; turns whose best plan plays one card or none | Close turns 20–50%; agreement under 80%; one-card turns under 15% |
| 2 | Variety trigger | Hunch at 4 | Hunch at 3; C's margin (scry 1, draw 1 at 3 different symbols) | Fire rate per archetype bot; share of case progress from wilds | Wilds 10–25% overall, no archetype above 40%; fires on 5%+ of turns for every archetype |
| 3 | Drunk's cost | (Retired 2026-12-04: the owner set drinking's numbers himself, BRIEF 5.3; rules 165 to 172.) | | | |
| 4 | Floor | 2+ spent, nothing placed → 1 wild | A's 3-for-1; C's pay 2 energy; more printed wilds | Zero-progress turns per archetype; Floor share of spends | Under 25% for every archetype; Floor under 15% of spends |
| 5 | Lead hints | 1 symbol | 2 symbols; text only | Newcomer lead-to-deck match; cold rate; a cheap model predicting the symbol from text | Cold rate 30–60%; text alone 70–90%; keep the smallest hint within 5 points of the best match |
| 6 | Extra spends, waves | As written | One step weaker each; every wave 1 turn later | Act 2 cases closed in 1 turn | One-turn closes under 5% |
| 7 | Elite and boss length | Section 3.3 | Smaller cases or HP | Median turns with real decks | Elites 5–6, bosses 8–10 |
| 8 | Pairs | On | Off | Play rate of "Paired:" cards when Paired | Under 50% means dead: cut first (section 10) |
| 9 | Spending at the leaf | Score spend sets at each leaf | Full enumeration | Tier 0 plan match with Grease Palm, Both, Pocket, optional steps | 100% match on sampled turns |
| 10 | Scry's answer | Insertion, then single moves | Every answer | Window value lost on sampled scries | Under 2% |
| 11 | Calendar | 12 days | 11 days | Tier 2 minutes per winning run | 60–90; above 90, take 11 |
| 12 | Hard | Rules 131–137 | Drop any one change | Frozen expert win rate; expert-minus-greedy gap on Hard against Regular | Expert about 25%; a change that narrows the gap is dropped |
| 13 | Status variety | Every Angle, Rap Sheet | A buff-variety reward | Pick rate and win delta per archetype | Owner decides (section 11.4) |

**Measured 2026-12-03** (T2 on dev seeds after the bot calibration in `yard/notes/balance-bots.notes.md`):

- **Fork 9 passes.** On 1,039 turn starts from 100 runs, scoring one spend per signature found the same best value and the same plan as scoring every spend on 100% of turns, including the turns holding Grease Palm (11), Both (5), Pocket (36), an open optional step (89) or a Spent: text (57). Grouping saves 13% of engine calls.
- **Fork 10 passes (2026-12-06).** A scry shows every card at once (rules 86 and 87), so its answer meets no hidden card. On 2,713 scries of the legwork-forced build (T2, dev[0..60)), T2's answer, insertion then single moves, loses 0.03% of the window value the best of every answer finds (any loss on 1.4%, worst 11.7%); trying every answer is an option (`--exact-scry 1`). Placing one card at a time had lost 3.46% to expectimax on 723 scries.
- **Turn classes**, with plans told apart up to symmetric enemies and cards (6,187 T2 turns; bands in `yard/packages/sim/src/metrics.ts`): forced 24%, clear 29%, close 41%, trap 7%. Close sits in the 20–50% band; forced plus clear (53%) is just above the 50% target.

**Measured 2026-12-03, forks 1 to 8** (`pnpm sim:forks`: every arm on dev[0..200) under T2 and T2 fallible at epsilon 10, the five archetype-forced decks where a threshold is per archetype, arms that looked better rerun on confirm[0..200); tables and the full reading in `yard/notes/forks.md`). No default changed. The drafts' alternatives that need rules code are tuning knobs, off unless an arm sets them (`yard/DESIGN.md` section 5.6).

- **Fork 1 clears two of three.** Close turns 40.5% under T2 and 42.5% under the weaker policy; agreement with "play the costliest effects, spend the best symbols" about 10%. One-card turns are 24.7% under T2, over 15%, but 6.7% on turns that do not end the encounter. Three spends and A's file-the-rest cut close turns by 6 to 8 points and win 2.5 to 4.5 points more, on dev and confirm; six draws changes neither.
- **Fork 2 clears it under T2.** Wilds make 17% of case progress (Hunch's own 5%), and Hunch fires on 6.3% to 9.6% of turns per deck; under the weaker policy the lens deck fires on 4.2%. Hunch at 3 fires on 37% of turns and puts wilds at 29%. C's margin passes every line by firing on two turns in three, and leaves Eureka, Train of Thought and Reading Glasses with nothing to watch.
- **Fork 3** was read under the bill, which drinking's third design replaced on 2026-12-04 (section 11.17); its reading is in `yard/notes/forks.md`.
- **Fork 4 clears it under T2.** Zero-progress turns 13.9% to 21.9% per deck and the Floor on 9.2% of spending turns; under the weaker policy the lips, key and book decks pass 25% (book 30.3%). Every alternative leaves the weaker policy more zero-progress turns than the Floor does; printed wilds cost it 7.5 points of wins.
- **Fork 6, on Act 1.** One-turn closes 8.9%, over 5%, two thirds of them in the Jungle under the Viaduct and Chalk on the Water Tower (3.6% without them). All 31 deaths came on or after the Heat turn and none within the case's turns to close, so no death came from Heat on schedule. Neither weaker arm changes either measure by more than 1.3 points.
- **Fork 7 clears it under T2**: elite median 6 turns, boss 8. The weaker policy takes 8 on elites. Elite and boss HP at 80% takes a turn off each and puts T2's bosses at 7; one symbol fewer moves only T2's boss.
- **Fork 8 clears it per Paired instance**: T2 plays a "Paired:" card in 53.4% of the times it becomes Paired (key deck 58.7%), against 43.8% counted at every end of turn, where a kept Pocket card counts again. Pairing doubles the cards' play rate; turning pairs off moves no win rate measurably. Sleeve Card is spent in 71 to 80% of its Paired instances.

**Standing Tier 1 measurements, per bot:** zero-progress turn share per archetype (flag above 25%); spent rate per card (flag above 90% or below 5%); close-turn share (20 to 50%); step calls per decision and search cap hits per card; seconds per run, gated at 2.5 per thread **[R: gap-search-bot-cost rec 7]**.

## 10. What to cut first if playtests show overload

Cut in this order and stop when newcomer runs and Tier 2 reports stop showing overload.

1. **Pairs**, with Master Plan, Matchbook and the "Paired:" texts. Only Fixer payoffs read them, and without them hand order matters to nothing.
2. **Pocket.** Without pairs it only holds a card, and step progress already persists.
3. **Sour and consequence cold outcomes.** Every lead vanishes. Flags stay for optional steps and rivals.
4. **Junk.** Enemies lose `addJunk`, and Hard trades Hangover for a heal of 2 per case.
5. **Rivals and Rewrites.** They are content, so use them in fewer cases first and in none second.
6. **Hunch**, replaced by more printed wilds. This removes the owner's variety mechanism, so it needs the owner's word.
7. **Drunk last.** It is the owner's play now, pay later, and it alone ties one turn's energy to the next turn's hand.

## 11. Change log

### 11.1 Grafts applied

1. **Symbol Floor** (all judges): rule 29, lint 1.
2. **A's lead layer** (play grafts 2, 3): shown last day; vanish, sour or consequence when cold, at most 2 consequences per act; one computed hint symbol (rules 112, 113, 118).
3. **A's keyed random rolls** (build graft 3): rule 129; the cellar's arrivals are random again, as the owner wrote them.
4. **A's rare pity and upgraded offers** (play graft 5): rules 124, 125.
5. **A's measured numbers:** 8 cases per act and 24 per run (gap F5), incoming per turn (proof graft 7), enemy HP with arrivals, the heal of 5, the half-price Fence card, offers per card.
6. **C's victory check after every hit and step** (play graft 6, proof graft 3) and its other edge rules (proof graft 4, build graft 5): rules 16, 20, 39, 40, 68 to 71, loss checked first.
7. **C's red pencil** (rule 112) and absolute deadlines (proof graft 8, rule 115).
8. **A's calendar counts** (build graft 1) as 12 one-choice days, with A's lead flow, eviction, midpoint, elite timing and walking the beat (rules 111, 114 to 121).
9. **Pocket on at most 4 Fixer cards** (play graft 4), rewritten so a Pocket card can still be spent (rule 8).
10. **Junk as an enemy op**, without symbols (play graft 7; rules 9, 63).
11. **A draw past 10 stays on the pile** (play graft 9; rule 18).
12. **A third elite lead on Hard**, the first one forced (play graft 8; rule 132).
13. **Placement tie-break** (build graft 4; rule 27), **A's lints** (proof graft 6, build graft 6; lints 2, 3), **Tenement Fire** (proof graft 5), **Tier 1 measurements** (build graft 7; section 9).
14. **Story support:** optional steps (41 to 43), Rewrite (44, 45), rivals (60 to 62), flags (103 to 105), the `stepFilled` hook, and the Ashworth Study.

### 11.2 Grafts declined

1. **Two hint symbols** (proof graft 2, build graft 2): the maintainer and the play judge chose one, which keeps the owner's "the text hints". Two stays in Fork 5.
2. **Shifts** (build graft 1): the evidence fixes the number of cases, not the time of day.
3. **A's free filing, Hunch at 3, 3-for-1 substitution:** two playtests showed "play almost nothing" winning. They stay in Forks 2 and 4.
4. **A's Sloshed, blackout, Edge, Beside, Double Duty, Marked, Stalled, two end modes:** B's spend loss, Both, Exposed, Hesitate and one end rule cover them with fewer concepts. (B's spend loss gave way to the bill on 2026-12-03, §11.8.)
5. **The build judge's rejection of consequences:** its objection was bespoke code, and a consequence is now a flag read as data.
6. **C's one filing a turn, off-suit filing, leftmost-only drunk filing, desk zone, removal-time neighbours, relic timing rules, linked lead slots, flat-Guard relics, one-card upgrade:** each multiplies search or shrinks the core choice. C's margin stays in Fork 2.
7. **A's Hard Grit for enemies and gold ranges:** numbers only, or extra rolls for the same mean.
8. **The Pickpocket's flee and A's gold loss for it:** the flee made Ninth Street too short, and the loss pays for kills against rule 59.

### 11.3 Defects fixed

From the judges: the soft-lock (29, lint 1); the end check only at end of turn (39, 40); a draw into a full hand discarding the card (18); pity and upgraded offers cut (124, 125); the playtest pile contradiction (section 7 runs from one stated order); Case File and the reshuffle (16); Hold-out surviving one enemy phase (36, 53); Gin Mill's Drunk 2 dropping to 1 (it now sets 3); upgrade shorthand (printed in full); Hit Him with Everything counting itself (16, "other cards"); "up to 6 rats" (55); Ninth Street too short; no placement tie-break (27); Drink N against the cap (80, 81, lint 3); Master Plan against Matchbook (both per drawn card); Con Artist's order (68, 79, and 64 keeps its damage flat); a dying target, two empty piles, win against loss (70, 20, 69); Big Sal's turn-1 incoming of 17 (now 13); the lead countdown order (115); a new lead lost on a full board (116).

Found here: the Goon's 1 Exposed expired unused (now 2); arrivals showed intents twice (53); Scene and Habit damage were unclassed (64); turn-start and encounter-start order, Drunk below 0 and Scene randomness were unstated (13, 95, 48); symbols reaching a satisfied Defeat step (33). Found in the final replay: the Floor with Both cards (29), the end of a draw into a full hand (18), Block and Bleeding timing for enemies (72, 77).

### 11.4 For the owner

- **Status variety** (play defect 11): relics push one buff type, but every draft rewards symbol variety. This bible adds two status-variety rewards and leaves buff variety to the owner (Fork 13).
- **First-win length** may reach 100 minutes at Spire's ratio. Fork 11 measures it.

### 11.5 Rules matched to the engine (2026-12-02)

Building the core found places where these rules were silent, wrong or at odds with each other (`yard/DESIGN.md` section 5, `yard/VERIFY.md`). Each now says what the engine does; numbers are unchanged and new rules take 151 to 158 at the end of their sections.
- **Ruled by the maintainer, engine changed:** rule 47, a shown intent is the hit as it will land (your Exposed and Shaken after they drop, Heat, and earlier intents in the same enemy turn); new rule 153, **Stalling**, so stalling pays nothing even with no enemy left (placed by rules 51 and 53, shown in §1 and on Smoke Over Tar Street), and rule 154, **Incoming**; rule 116, at most 4 leads that are not follow-ups, and a lead pushed out vanishes; rules 13 and 72, Block from before turn 1 lasts through it; §6.4's Goon now states what its pattern does (even odds, never two grabs, so 2 punches in 3), within 5 points over 400 seeds, as every stated odds must be.
- **The engine's readings, written down:** rules 2, 8, 19, 25, 35, 39, 42, 54, 67, 68, 79, 81, 84, 90, 100, 102, 113, 117, 118, 121, 124, 126, 127, 129, 132, 136, 139, 141, 142, 144, 146, 148; new rules 151 (wilds everywhere), 152 (draws one at a time), 155 (intent text), 156 ("you apply"), 157 (Matchbook), 158 (leads at the end of an act); lint 11 (only cards scry); §8 lists the `cardDrawn` hook.
- **Printing:** §6 and §7 list symbols in rule 1's order, and §7.2's two discard piles are the ones the rules produce (spent cards go in hand order, rule 25).

### 11.6 The maintainer's rulings of 2026-12-03

Four holes the part 4 integration left (`yard/notes/integrate-4a.notes.md`), each built in the engine and recorded in `yard/notes/balance-rulings.notes.md`.
- **Fights that cannot end.** A random deck could neither close its case nor lose (two Night Shifts against swarm arrivals; no Attack against a Defeat step). The ruling was Stalling every enemy turn from the 6th Heat turn, unless more than 1 encounter in 200 reaches it under the turn-search bot. Over 1,000 dev runs, 433 of 10,898 encounters reached a 6th Heat turn (Big Sal's office alone 339 of 1,000), and 50 reached a 12th (1 in 218), so new rule 159 starts at the 12th.
- **Loops.** New rule 160 caps a turn at 30 plays, and the screen shows the count from the 20th. New lint 12 counts what each play gives back. The loop finder (`pnpm sim:loops`) found that two loops paid for themselves, Under the Table on its own and Black Coffee with any drink that gives energy, so both cards now Exhaust (part 4 §0). The free draw cards that only break even still loop, up to rule 160.
- **The cold open.** The profile is data the client passes to a new run (rule 150), and new rule 161 rolls the variant on the seed when there is none, as in a simulation.
- **Part 4's debts.** Rules 6, 10, 13, 21, 38, 146 and 156 take part 4's wording, and its three new rules are 162 to 164. §6.2's Grease Palm and §6.3's Gin Mill take part 4's numbers, and §6.5's Big Sal takes the door Goon and the Incoming the engine shows.

### 11.7 The phase 4a review's content and run fixes (2026-12-03)

From `yard/notes/review-4a.md`, each with a regression test in the content or core tests.
- **Rule 118.** A consequence takes its lead's case with it: once the flag is set, no other lead can bring Augie back to the fire on Tar Street (R15). A consequence whose flag no case still to come reads, such as Tar Street's after the midpoint has closed, vanishes instead, and the lead says so.
- **Rule 158.** A lead that would sour on the boss's day vanishes, and says so, since no board is left to follow the harder version (R10).
- **Lint 6** now searches every run the acts, leads and cases allow and asks that each write is read and each read can see its flag. The old lint passed while the Roofs could never be chosen (R14, R16); story section 5 now puts the Roofs before Sorkin's Vault.
- **Lint 13** is new: an upgrade must do something its base does not. Off the Books and Second Opinion failed it (R19); part 4 gives them new upgrades.

### 11.8 The owner's drinking direction (2026-12-03)

The owner at review stop 1 (BRIEF §5.1): "drinking can have multiple costs, accumulating. the idea is that it affects you on the next turn (and you drop one drink/turn) so it's a 'play now pay later' that actually makes sense sometimes when you need to burst down an enemy or defend yourself. Costing you accumulated progress isn't great; maybe it has a % chance of blocking out some cards or of attacks missing that goes up as you get more drunk." The maintainer's ruling made that the bill. Part 4 §16 lists the cards and relics it changed.
- **Gone: the spend penalty.** It landed on the turn you drank and it cost case progress, the two things the owner asked to avoid. Rule 84 is deleted with its number kept, rule 23 loses its Drunk clause, and `drunkThreshold` loses its last user.
- **New: the bill, rules 165 to 172.** It is read from Drunk as the next turn starts, before the drop. Each point above 2 gives Blur (rules 166 to 168) and Reeling (rules 169, 170). Both are rolled only as the turn starts and shown before you act (rule 171), and the screen forecasts the next bill (rule 172).
- **Rewritten in place:** §1's Drink paragraph; rule 13 (the bill read before the drop, Blur rolled on the draw, Reeling after it); rule 78 (Blurred and Reeling are not statuses); rule 82; rule 83 (Drunk not paid for when the encounter ends is never paid, the owner's burst); rule 129 (the bill's streams); rule 143; §3.1's Drunk row; §4's Bruiser and Fixer; §6.3's Iron Liver and Gin Mill note; §7.2's two citations of rule 84; §8; Fork 3; §10 item 7.
- **Kept:** the cap of 4 (rules 81, 143), Drink 1 or 2 (lint 3), and Drunk clearing between encounters (rules 95, 97).
- **Numbers** are starting values in core's `tuning` (§8), for Fork 3 to measure.
- **Against BRIEF §5.1's first sketch,** a Blurred card cannot be spent either. `blurSpendable` is Fork 3's alternative, and Rosa's Tab turns it on for the player who finds it.
- **Pilot 1's lock cannot recur.** Hair of the Dog stopped the drop, and with Gin Mill every case sat at a spend limit of 0. Now no relic stops the drop, and part 4 §16 checks every drinking relic for a state with no way out.
- **After three critics (same day).** Rule 13 says which draw is rolled: the turn's draw with any "more" or "fewer cards each turn", never a start-of-turn or next-turn effect's draw (rule 168), and Junk is never Blurred (rule 166). Rule 170 lets an effect end Reeling (Hair of the Dog) without a miss. Rule 172 works the forecast out as Incoming is, after end-of-turn effects such as Breath Mints, from the enemies that will live to act, with the next bill of the night shown too, so the fourth point of Drunk shows its two turns. New rule 173 puts effects that watch for a played card after its text, so Needle Beer misses before Hair of the Dog can steady you. New rule 174 keeps a Blurred card a hand card for every other rule. Rule 78 points to the rules that define Blurred and Reeling, and rule 84 reads as retired. Fork 3 measures the damage misses cost and lists a heavier-Reeling alternative. Part 4 §16 lists the card and relic changes.

### 11.9 Encounter v2, step A1: the subtraction (2026-12-04)

The owner, seeing the running game (BRIEF §5.4): "I don't want a timer." The maintainer ruled to build encounter v2 (`yard/notes/design-v2/rulings.md`), and its first step deletes what counted turns and what it replaces.
- **Retired, numbers kept:** rule 36 (Survive steps), rule 50 (the shown Heat turn), rule 134 (Hard's earlier Heat), rule 153 (Stalling) and rule 159 (late Stalling).
- **Rewritten in place:** §1's encounter paragraph; rule 35 (a Defeat step fills once its enemy has been defeated, before or after it became current, which holds Twelve Dollars' Defeat step now that its Survive step is gone); rule 37 (one Defeat way beside a symbol way); rules 47, 51, 53, 79 and 154 (no Heat, no Stalling); rule 60 (only enemies fill a meter); rule 113; rule 141; rule 148 (souring keeps only the larger step); lint 2; §3.3's tables lose the Heat turn; §6.5 and §7.1 lose it; Fork 6 measures the extra spends alone.
- **Gone from the cases:** every "Defeat all enemies" way (the step keeps its symbol way), the two Survive steps, and the Scene filling a rival's meter (the Paddy Wagon's bull is now the Scene's own arrival on turn 3, and Sorkin's runner an enemy).
- **Left for encounter v2's later steps:** waves, passing by fighting and beats replace what Heat and Stalling did. Until then a deck that can neither close its case nor lose has no fight-ender (`yard/notes/core2-a1.notes.md`).

### 11.10 Encounter v2, step A2: waves and the way through by fighting (2026-12-04)

The owner (BRIEF §5.4): "Maybe around turn 5, more or harder enemies show up. If you beat them you don't get anything extra but you can pass just by fighting." The second step of the build (`yard/notes/core2-a2.notes.md`).
- **New:** rules 176 to 182: waves, a wave's turn, the coin for "turn N or N+1" (its own keyed roll, tossed as the intents of turn N−1 show, so nothing about it is known before the screen could show it), the tell, the cleared room bringing only the next wave at once, passing an ordinary case by fighting, and an elite's or boss's last wave coming back. Rule 175 is kept for the opening line the staging step adds. Lint 14.
- **Rewritten in place:** §1's encounter paragraph; rules 39 and 40 (passing ends an encounter; the room is checked after victory); rules 51, 53 and 54 (a wave comes in after the Scene acts); rule 69; rule 129 (the coin's stream); rule 134 (Hard moves every wave 1 turn earlier, never before turn 2); rule 138 (an on-fill effect may call the next wave); rule 148 (a soured case's waves come 1 earlier too); §3.3's tables gain the last wave; §5's data; §6.5's Big Sal; §7.1 and §7.4 state the cellar's coin; Fork 6 gains "every wave 1 turn later".
- **The cases, mechanically, until each is rewritten by hand:** a Scene's one-time arrival on enemy turn T became a wave due on turn T+1, the same turn it used to come in; one due on turn 4 or later became the last wave on the tier's turns (4 or 5, elite 5 or 6). A case with no last wave got a placeholder: its first wave again without the enemies a Defeat step or a rival names, under the Scene's own cap of that enemy, on the tier's turns, and a boss's when his room is cleared. The Jungle's second Buzzard stays the Scene's, since Not a bull sends it away. The drains, chutes and pier rats that come every turn stay the Scene's.

### 11.11 Encounter v2, step A3: beats (2026-12-04)

The owner (BRIEF §5.4): "For each case you have to decide also whether the actions need to be done concurrently or they can be done in parallel." The third step of the build (`yard/notes/core2-a3.notes.md`).
- **New:** rule 183: a case's steps come in beats, every step of the open beat takes progress in any order, and the next beat opens when they have all filled. Steps in order are one to a beat.
- **Rewritten in place:** §1's encounter paragraph; rule 27 (placement finishes the most steps, then leaves the most progress on the open steps, ties to the leftmost); rules 30, 31 and 33 (over the open beat); rule 35 (a Defeat step or way names one enemy, and fills once its beat is open and that enemy has been defeated, before or after); rule 37 (one of two ways is always symbols); lint 2 (the last beat); §5's data; §6.5's Big Sal.
- **The cases, mechanically, until each is rewritten by hand:** each old step is its own beat, in today's order, except where encounter v2 §6 already puts two steps together: in Big Sal's office, Twelve Dollars and the School on Cable Street the Defeat step and the symbol step after it; in the three boss cases *Defeat the Ragman* and the symbol step §6 pairs with him (*Read the debts* in Sorkin's Vault and the Roofs, *Dot's page* in the Ledger Cage); and in the Jungle *Dot's bedroll* and *Out before dark*.

### 11.12 Encounter v2, step A4: staging and the screen's data (2026-12-04)

The owner (BRIEF §5.4): "the characters will need to change their positions relative to what they're doing"; "it might make sense to simply start the confrontation afterwards"; "I want the combat to be visual. I don't want to read a bunch of language if I don't have to." The fourth step of the build (`yard/notes/core2-a4.notes.md`; the observation's fields in `yard/notes/core2-observation.md`).
- **New:** rule 175: a case may open with a line, and a beat may say one as it opens; it shows until your next action and is never a turn. Rule 184: a person in the picture who is not in the fight, or an enemy waiting for its wave, is a bystander, and nothing targets, hits or counts one.
- **Rewritten in place:** rule 155, as the maintainer's decision 1 has it: an action that would do nothing now shows its glyph dashed with 0, where it showed no intent; rule 54 (a waiting enemy walks to the row); rule 95 (the opening line is said first); §8's data.
- **The cases, mechanically, until each is staged by hand:** each case is played on its own plate, not mirrored, with no opening line and no bystanders; every later wave waits out of sight and comes in at the right edge; Augie works every step at the spot he stood at before (0.17), in the pose of the step's first symbol, or the jab for a Defeat step.

### 11.13 Encounter v2, batch B1: the five proof cases staged by hand (2026-12-04)

The owner (BRIEF §5.4): "talk to the landlady and then the confrontation starts"; "Maybe around turn 5, more or harder enemies show up"; "it should still make sense". The first content batch (`yard/notes/core2-b1.notes.md`), from encounter v2 §6.1 to §6.5 as the audit and the maintainer's rulings correct it.
- **Down in the Wine Cellar:** Bridget among the barrels says the opening line and follows Augie up the stairs; the drain's backup is the last wave; *Find the bottle* asks 3 (ruling 3). §7's replay has a new turn 2 and 3.
- **Somebody's Been in Her Room:** the landlady's step is her opening line, said from the doorway; *Who sent you* and the floorboard are open together; the second picker waits at the window; the last wave is a picker and the Ragman's yard man.
- **Smoke Over Tar Street:** the fire burns 4, and 6 once the door is open, never more by the turn; *The jammed door* asks 3. The `turn` amount, which only this fire used, is deleted from §8.
- **Big Sal's Back Office:** two Goons; Sal waits behind his desk until *Talk terms* calls him or the room is cleared; the ledger asks 4 beside his defeat, on the reverse shot; his collectors are the last wave. Big Sal has 36 HP (ruling 3).
- **The Ledger Cage:** four beats, Read the debts first, the cage on the reverse shot, Dot's page beside his defeat, the rag chute last; his pickers are his last wave. After the read he fights: Count It Twice deals 7 twice and keeps its Grit, and Foreclose becomes Hooked Pole; 140 HP (ruling 1).

### 11.14 Encounter v2, step A5: the words (2026-12-04)

The owner (BRIEF §5.4): "But again, too many words. I want the combat to be visual." The fifth step of the build (`yard/notes/core2-a5.notes.md`) makes the rules, the lints, the wiki and the manual say what the engine now does, each sentence checked against a traced run.
- **Rewritten in place:** §1's encounter paragraph (the last wave by tier, the tell, the opening line and the bystanders, each with the owner's words); rule 49's examples are intents the game shows; rule 179 (the tell is the screen's, beside the Scene's intent and where the wave comes in, since the staging step gave it its own place); rules 183 and 184 name **Beats** and **Bystanders**, so the wiki gives each a page beside Waves and Passing by fighting; §3.3's case rows lose "or Defeat" and its last-wave rows say "sooner if the room is cleared"; §6.5 gives Ninth Street and the Ashworth Study their last waves; §8 lists the `call` operation and an action's how; part 4's V25 fires after the room check.
- **Lints:** lint 1 counts passing and adds Tier 0's two bots (one that only spends, one that only attacks); lint 8 reads a wave on its own and a wave brought early at half above the band's top; new lints 15 to 20 and the standing constraint. A case staged by hand must pass them; the 22 cases in the mechanical conversion report what each still needs, and the list is in the lint test.
- **Staging:** two of B1's spots move from 0.40 to 0.38 so they clear the largest row by Augie's width (lint 20): *Who sent you* in Her Room and *Defeat Big Sal*. The wine cellar's door waits on the screen's redraw.
- **The manual:** the opening line, the waves, the tell, the cleared room, passing by fighting and the bystanders are read as one chapter, "Waves, passing by fighting and bystanders", and a retired rule, kept only for its number, is no longer printed.

### 11.15 Encounter v2, the check (2026-12-04)

The owner (BRIEF §5.4): "it should still make sense." A check of the build against the owner's words, the rulings and the model (`yard/notes/core2-check.md`), by traced runs, deliberate breaks and degenerate play.
- **Rule 175:** a beat's line is not said by an enemy neither on the board nor waiting to come in. Big Sal, brought in by a cleared room and put down before anyone talked terms, said "That's enough talk." as the talk opened his beat.
- **Tests added where a deliberate break passed every test:** the coin tossed a turn early (a bot's sample of the state then carried it before its tell; rule 178), a Defeat way naming a cast filled by any defeat (rule 35), and the room checked before victory (rules 40 and 69).

### 11.16 The maintainer's rulings 9 to 15 and the lead board (2026-12-04)

The maintainer's rulings after the core build (`yard/notes/design-v2/rulings.md`, items 9 to 15) and the lead board (`yard/notes/act1-rulings.md` item 18), built in `yard/notes/game2-rules.notes.md`.
- **Rule 28** (ruling 10: "Spends do not die on a kill ... symbols that no open step takes are held and placed when the next beat opens (they are lost only when the case has no later step that takes them)"): symbols no open step takes are held for later steps, up to what those still need, and placed when the next beat opens; only the rest are lost. Spends were lost on a quarter of elite turns and more of boss turns while a Defeat stood alone in the open beat. **Rule 33** says the held go to the next beat with the rest. **Rule 29:** held symbols went onto the case, so they stop the Floor as a placed symbol does; otherwise two cards that fit only a later step would earn a wild on top of being held. **§7:** lines A, A2 and B hold what they used to lose, and line A2 no longer earns the Floor; the line taken, C, is unchanged.
- **Rules 23, 29 and 126** (ruling 11: "Every fight can end, with no clock ... the spend limit is never below 1 and one spend always makes progress (the Floor), and no beat asks only for a kill from a deck that may hold no Attack"): the spend limit is never below 1; at a limit of 1 the Floor needs only the one card; and the Fence never removes your last Attack card, so every deck can hurt the enemy a Defeat step names. The five stalemates the fire census found since Stalling went now end: two in cases with no enemies whose decks spent at most one card, two where a deck held no Attack against a boss's or the Professor's Defeat step, and the Roofs, which held symbols ended.
- **Lint 21** (ruling 12): a step that names an enemy also fills when that enemy is defeated, and is worked with someone in the first wave or waiting in the picture. Big Sal's *Talk terms* becomes "Defeat Big Sal, or 2 of lips or key": put Sal down before the talk and it fills as he falls, its call bringing his collectors, where before it filled later with nobody to talk to. Cable Street's *Talk Stanley out* becomes "Defeat Stanley, or 2 of lips", one of the Pickpockets on watch shown as Stanley Kowalczyk. Big Sal's lead hint becomes boot by rule 113, which now two steps name.
- **Lint 22** (ruling 13: "Nothing grows the player without bound inside a fight"): the standing constraint becomes a lint and names the kill as well as the turn. A search of the content found four relics and Habits that grew you on a repeating event: Lead Pipe and Mean Drunk now stop at 4 Grit, Bad Temper at 5, and Prize Belt raises your spend limit to 3 at most. Against Big Sal's returning collectors, Lead Pipe and Prize Belt had reached Grit 17 and a spend limit of 4 by turn 12.
- **Rule 149** (act1-rulings item 18): a lead drawn whose case is already on the board, under another of its texts, is not offered, and the day's lead is a street lead in its place. Two texts of one case shared the board on a fifth of board days in seven runs of ten; with ten pool texts for five cases the act's draws never ran dry, so its street cases were offered in about one run in five, each in one or two in a hundred. Now no board shows a case twice, and a run is offered a street lead in four runs of five.
- **Rule 177** (ruling 14: "At most one wave comes in on a turn, in the engine and not only in the lint"): a wave due on an earlier wave's turn comes the turn after. Hard and a soured lead move every wave 1 earlier, never before turn 2, and could bring two in on one turn under one tell; the later now waits, and the tell names exactly who comes. **Lint 14** checks the written turns only.

### 11.17 Drinking's third design (2026-12-04)

The owner at the review of 2026-12-04 (BRIEF §5.3): "alcohol takes a turn to start affecting you ... You can show this as a drinks consumed thing but my thought is that it's something like a percentage chance for any attack to miss and for symbols to be dead. A card will just not have a symbol and you'll have a debuff. Maybe they alternate, like a 20% chance to miss. At 3 drinks it's just a 20% chance to miss. At 4 drinks it's a 20% chance to miss and a 20% chance to miss a symbol. At 5 drinks it's a 40/20, etc." and "You refuse to drink any more once you've hit ten." It replaces the bill of §11.8, built in `yard/notes/game2-drink.notes.md`.
- **Gone: the bill, Blurred and Reeling.** Rule 165's bill, rule 166's Blur and rule 169's Reeling go with every reader, and Fork 3 is retired.
- **Reworded in place, numbers kept:** §1's Drink paragraph; rule 13 (the draw rolled for a miss and dead symbols as each card joins the hand, no Reeling roll); rule 78; rules 81 (refused at 10, Hip Flask's free drink too), 82, 83, 129 and 143; rules 165 to 172 and 174; rule 173 loses its Reeling clause; §3.1's Drunk row; §4's Bruiser and Fixer; lint 3; §6.3's Iron Liver, Gin Mill and their note; §8's pieces and numbers; Fork 3.
- **The edges, as the maintainer's reading of BRIEF §5.3 decides them** (each held by a test in `content-noir/test/drunk.test.ts`):
  - *The old order stays:* Drunk is read as the turn starts and then drops, so three drinks on one turn read 3 on the next, the owner's "At 3 drinks".
  - *Rolled on the draw, never on the play:* each card of rule 13's draw is rolled as it joins the hand and shows its marks before you act (rule 170), because the game has a preview and an undo, and the screen promises a hit as it will land.
  - *What a miss leaves:* the Attack's damage only; the rest of its text happens and it counts as played (rule 167), so a missed Cheap Shot still applies its Bleeding and a missed Needle Beer still gives its energy and Drink, and "if this defeats the target" fails.
  - *Dead symbols are no symbols* (rule 168): the card cannot be spent, pairs with nothing and adds no kind to Hunch, Hit Him with Everything or Index Box; a wild is a symbol and dies too; Junk is never rolled.
  - *Both cards:* a Both card played with dead symbols spends nothing at the end of the turn and counts for neither Hunch nor the Floor; one marked to miss still spends its symbols.
  - *Cards drawn or made during the turn* are never rolled (rule 169), as the bill's rule 168 had it: start-of-turn and next-turn draws, Absinthe's and Bar Tab's draws, temporary cards and cards kept from the turn before.
  - *The forecast and the preview* (rule 172): the debuff shows the Drunk now and both its chances while either is above 0; the forecast shows the Drunk the next turn will read and the one after, with their chances; a hand card shows its own marks, and a drink's preview the Drunk after it and the chances it gives.
- **Kept:** Drink 1 or 2 (lint 3), Drunk clearing between encounters (rules 95, 97), and the drop of 1 a turn.
- Part 4 §17 lists the cards and relics it changed.

### 11.18 Encounter v2, batch B2: ten cases staged by hand (2026-12-04)

Night Court, Fulton Street at Dawn, the Jungle under the Viaduct, the Anchor, the Ashworth Study, the Water Tower, the Gray Homburg, A Clean Pair of Hands, Ninth Street and Sorkin, each from encounter v2 §6.6: an opening line where a talk came before the fight (the desk sergeant, the spotting, Old Tuesday, Haller, the housekeeper, the brakeman, Doc, Sorkin), June, Tuesday and Sorkin in the picture (rule 184), Augie's spot and pose for each step, beats in order or together with the reason, and a last wave of the case's own. Story part 2 §5 and §8 print each case.
- **Lint 8 decided some last waves.** A Goon's Grab puts Exposed on you, so a Goon beside any hitter shows 13 or more on the turn after, over the 12 a wave alone may show; two Goons show 14 and two Yard Bulls 16. Encounter v2's Goon pairs became a Mugger pair or a Mack and a Mugger, and the Jungle's two bulls come one at a time.
- **Lint 16 decided two first waves.** The Jungle Buzzard opens with Swig and the Yard Bull with Lantern Up, and both serve street cases whose bands a reorder would break, so a road kid (a Pickpocket) stands with the Buzzard and a Ragpicker with the gate bull.
- **Turn counts that went.** The Ashworth lights were the room's act on turn 2; the Butler turns the lamps down himself now, as his second action, still feeding the fire, so killing him keeps them lit.
- **A speaker under a cast name** (rule 175): a line can be said by the one enemy shown under a name, as Fritz Haller opens the Anchor, and it is not said once that one has left the fight.
- **Steps moved or renamed so the scene makes sense:** the desk sergeant, the spotting, the housekeeper, the brakeman, the coal door and Sorkin's denial left the track for opening lines; *Out before dark* is *Out past the bulls*, since the bulls come at dark; the study's *writing desk* is *the locked cabinet*, since the plate's bookcase holds it; the Anchor's *Defeat Haller* is *Corner Haller*'s second way (lint 15, rule 37); Ninth Street has two steps; the Gray Homburg's bill of lading asks book alone, since nobody in the warehouse can be talked to.

### 11.19 Encounter v2, batches B3 and B4: the last twelve cases staged by hand (2026-12-04)

Twelve Dollars and a Watch, the School on Cable Street, Sorkin's Vault, the Roofs and the eight street cases, each from encounter v2 §6.6 as B2's were. Every Act 1 case is now staged by hand, so no lint keeps a waiting list. Story part 2 §5, §8 and §10 print the elites and the boss's cases; the street cases are in `act1/street.ts` with their leads.
- **The elites and the boss grow** (lint 17): the Peacoat at 42 HP (the maintainer's ruling 2); the Professor's Hold Forth gains 1 Grit, his cycle begun at Rap the Knuckles; the Ragman's Call in a Debt gains 1 Grit, so his first pattern grows as his second does, and his Open the Ledger brings a Debtor only while fewer than 3 stand.
- **One enemy can be named by its cast in an effect** (rule 146): a step's on-fill can send off the one Pickpocket shown as Stanley Kowalczyk, or the shell man, and leave the others standing ("Stanley Kowalczyk flees").
- **Talks that came before the fight became openings:** Cable Street's *Trail the pack* is Augie's line, and the fight starts at the area steps with *Past the lookouts*; the Roofs' climb is the Ragman's line. A step on a person who may be gone fills another way: *Talk Stanley out* by his defeat (ruling 12), *Who paid him* by whoever stands in the room, which an elite's returning wave never leaves empty (rule 182).
- **Lints 1, 8 and 16 decided some first waves.** Sorkin's Vault is a heist, the Ragman out of sight until the tickets bring him down (or his guards are down, or turn 4 or 5 comes): its first wave is three Debtors and a rat, since encounter v2's two Debtors show 6 a turn under the boss band's 10, and with a picker in place of the rat a deck of only book closed it on fewer than half its seeds. Cable Street keeps three lookouts and brings the Professor up the steps on turn 2. Two Drunks is a big Mugger and a little Pickpocket, since two Muggers both open with Size Up. The Ragman's Cart pushes a Debtor with its picker (the picker alone shows 5, 0, 5). The cold water starts at 4, not encounter v2's 3.
- **The street cases ask 7 symbols** (at encounter v2's 5 or 6 the expert closed them in a median of 2 turns and the Ragman's Cart in 1, since a late deck spends about 4 symbols a turn and rule 28 holds what one step has no room for); the elites keep section 3.3's 6 to 8 and the boss cases its 12 (the Roofs' last page of 5 is a page of 3 read together with the fire escape down, 2).
- **Each street case keeps its own idea:** the shell man runs when his shells are watched; blocking the coal chute stops the rats (rule 139 on the Scene); the cab door lets the water in harder; the crowd outside the Anchor stands Augie a drink every other turn (rule 144); the wagon's men climb down from the wagon in the picture; the yard bull waits on the warehouse wall until the cart is clear; Old Tuesday answers before the camera turns to the new man's bindle; the trolley reaches the car barn on turn 3.

### 11.20 The check of the game run (2026-12-04)

- **Rule 29** said "nothing at all went onto a step or was held this turn"; the engine counts only this turn's symbols and wilds, so held symbols a kill's open beat takes during your turn (rule 28) do not stop the Floor at that turn's end. The sentence now says so (`protocol/test/truth/held-floor.test.ts`: Sorkin's Vault, the Ragman put down with a boot held for the loft stairs, then a spend that places nothing gets its wild).

### 11.21 The maintainer's rulings 16 to 29 (2026-12-04)

- **Rule 28** (ruling 16): symbols are held for later steps only when the open beat had only a Defeat left before they were placed; otherwise what no open step takes is lost, as before ruling 10. A spend that fills a symbol step holds nothing, even when rule 33 carries its rest into a beat with only a Defeat left. Section 7's lines A, A2 and B rewritten from the engine; line C and the executable example unchanged.
- **Rule 100** (ruling 23): an elite case pays your choice of 2 relics, drawn as the one relic was; the boss's choice of 3 (rule 101) is unchanged.
- **Rule 179** (ruling 24): who a wave brings is fixed as its tell first shows, so a fill after it changes only the waves that follow, and the tell shows rule 55's cap where it can still cut the count.
- **Ruling 18**, content: Sorkin's case passed by fighting also warns the Ragman (*ragman_warned*), the maintainer's choice, marked for the owner in the story bible.
- **Ruling 20**, the engine: a trigger whose effect, and whatever it set off, changed nothing is not said to have fired (no `triggered` event, no "triggers." line).
- **Ruling 26**: the drinking tooltip, the text game and the manual say that only rule 13's draw is marked (rule 169 unchanged).
- **Ruling 27**, content: the trolley's car barn grows its step as the motorman's friend boards (his wave's own effect), not at the end of turn 3.
- **Rules 109 and 111** (ruling 22): days off are earned: none before a lead has been followed in the act, and none on the day after another, the cap of 4 kept; a day with no lead open and no day off allowed walks the beat. Chosen by measurement over one day off earned by every two cases closed, which leaves no room for a 4th in Act 1.

### 11.22 Ordinary cases that can cost health (2026-12-05)

The expert closed 75% of its ordinary fights for 0 or 1 HP: every first wave showed 3 to 6 a turn against one Block card, the case closed before turn 3's enemies acted, and nothing it held up grew. The retuning (`yard/notes/tune-attrition.notes.md`) answers it at those causes.

- **Rule 185** (new), with rules 104 and 115: Act 1 sets *word_out* as day 5 starts and *ragman_paying* as day 9 starts; each ordinary case with people reads both, bringing one more person in its first wave and its last from day 5, and a harder one on turn 2, told a turn ahead, from day 9 (the maintainer's ruling 22: "a deck that waits meets harder people, not the same ones"). The leads show the flags' sentences (rule 105). The fire and the cold water have no people and are not sized by the day.
- **Section 6.4**: the Mugger swings from his first turn and gains 2 Grit each swing (ruling 17's grower; Size Up is gone); the Pickpocket 18 HP and Jostle 5; the Goon 18 HP, Punch 7, Grab 3. Outside the samples: the Ragpicker 18 and Hook 6, the Yard Bull 24 and Club 11, the Mack 18 and Razor 6, the Jungle Buzzard 18 and Bottle 6. The Sewer Rat is unchanged, so section 7 replays as it stands.
- **Section 3.3**: Act 1's ordinary band is 5 to 12 (was 4 to 8), with its own tops for the calendar's versions, and an elite's top 20 (was 14), moved by the regulars it calls.
- **Section 6.5**: Ninth Street's last step 5 (was 4), Tar Street's window 3 (was 2) and its fire 5 and 8 (were 4 and 6); every last wave holds at least its first wave's HP (lint 25).

### 11.23 People who come in during your turn (2026-12-06)

The owner (BRIEF 5.8): "when you defeat the current enemy and new enemies come in, they should not attack right away." The retuning's notes are `yard/notes/tune-arrivals.notes.md`.

- **Rule 54**: one who arrives during your turn (a cleared room, rule 180; a step's call, rule 138; an elite's or boss's last wave coming again, rule 182; anyone a card brings) is just in, marked "not this turn": he sits out the enemy turn that follows (rules 72 and 77 already say an enemy loses Block and bleeds only when it acts), and his intent, shown at once, is his move in the turn after; rule 53 keeps it. One who arrives during the enemy turn (a wave on its turn, the drain's rats, Call the Boys) already first acted a turn later and is unchanged. Rules 47, 51, 53 and 154 keep their words: rule 54 is their exception, as it already was for arrivals in the enemy turn, and Incoming counts only enemies that will act.
- Measured on the expert, paired over 300 dev seeds: an ordinary fight costs 0.5 HP less (5.4 to 4.9; clean 24% to 28%, median 4 to 3), the act 4.2 HP less, the boss 1.0 HP and a turn less; on the every-elite route Big Sal's office costs 14.9 HP (was 18.3) over a mean of 5.5 turns, still in the elite band. No case was resized.

### 11.24 A scry shows everything at once (2026-12-06)

The owner (BRIEF 5.12): "When I scry it should pop out and then I see all the cards at once. I don't have to click through them one by one. And remember that it's stacking", and "when my draw pile is too small, scrying should force a shuffle."

- **Rules 86 and 87**: a scry reveals its cards at once beside the window and takes one answer, the window's cards and the new ones in any order and any of them discarded for good, so a later scry can move or discard what an earlier one kept; until moved, new cards follow the window in the order revealed.
- **Rule 90**: a scry short of unseen cards shuffles the discard pile in below its cards and reveals on (it did not shuffle); its own discards reach the discard pile after that shuffle. A scry that reveals nothing still orders the window (rule 86; it did nothing, scry look defect 5), and with no window it does nothing.
- **Rule 85**: a card counts the window after its own scry, as rule 68 read it; a scry can now shrink the window, so Paper Trail, Stakeout, Eyes Open, Case Board and Cross-Check weigh keeping against discarding.
- **Measured** (`yard/notes/scry.notes.md`): the expert on Hard over dev[0..200), paired with the old rule: 3 wins each, encounters played −0.07 [−0.31, 0.16], HP as the boss starts +0.48 [−0.56, 1.53]; the legwork-forced build: encounters +0.17 [−0.09, 0.43], HP as the boss starts +1.74 [−1.75, 5.23]. Fork 10 passes (section 9).
- **Mayor Hale**: the black lamp now also turns Harrow Endures, Alone (Talk Dot down's form) into Harrow Remembers, as section 2.4 of act 3 says its swaps cover each form.

### 11.25 One call brings one person (2026-12-06)

The owner (BRIEF 5.10): "enemies spawning their equal-power-level enemies feels a little bit broken"; and on the first answer, which made every summon lesser than its summoner (BRIEF 5.13): "Okay it doesn't have to be a test-enforced rule. ... Honestly being able to call in one guy is fine. It's okay if you have somebody who's very easy to kill and he calls in a very hard person so then you want to kill him quickly. It's more like there was one guy who was calling two dudes and that's kind of crazy. It just feels like the numbers are getting out of hand." So no rule says who may be called; the count is held. The notes are `yard/notes/tune-summons.notes.md`.

- **One call brings one person**, and a person who calls keeps at most one of that type on the board (rule 55's "up to N" counts the room's own too); a boss keeps two. The owner's own cellar keeps its "1 to 2 more arrive every turn". A content test holds it (`content-noir/test/summons.test.ts`).
- **The Professor**'s Class Is in Session brings a Pickpocket only while none stands (up to 1, was 2): he could keep two dips he had called beside him.
- **The Ragman**'s Open the Ledger keeps up to 2 Debtors (was 3); the vault's three are its own guards. His two are his first turns' band (lint 8), not safety.
- **The wine cellar**'s drain and its backup keep up to 4 rats (was 6), and the coal cellar's backup up to 4 (was 6): the cellar was the one room whose head count climbed every turn.
- **Unchanged**: Big Sal's Call the Boys (a Goon, up to 1) and the Nightbird, 8 HP and never attacking, who whistles in one Mack at a time: put her down before she whistles and no Mack comes; once he is in, he fights on without her. A first answer made Sal's man a Bagman, the Professor's a Greenhorn and the Nightbird's Mack a wave she called; measured, neither new enemy made its fight better, and they are gone.
- Measured on the expert, Hard, every elite, paired over 300 dev seeds: the School 1.9 HP and half a turn cheaper (21.8 to 19.8) with 4 points fewer deaths; nothing else moved past its interval (Act 1 fight damage +0.4 [-0.4, 1.2]). The elites on Hard stay over the elite band and the boss inside his, as they were: sizing them is the Hard step's.

### 11.26 The card rework, built bold (2026-12-06)

The owner (BRIEF 5.8): "the giving one, Expose, that ends after the turn ends, is fairly weak. Weaken, the status effect, should probably do a little bit more. ... what would be my option for doing a big chunk of damage very quickly?"; (BRIEF 5.10): "games are meant to feel like you're breaking the game a little bit"; "you need to both allow for bolder play and plan for bolder play." Five designs and a research note were judged and one set built; the notes are `yard/notes/tune-cards.notes.md`.

- **Rule 76**: an enemy keeps its Exposed the first time after you put Exposed on it, so Rough Up's 1 Exposed covers this turn and the next (Spire's own rule for the Vulnerable a player applies). Rule 53 points to it. **Rule 75**: Shaken cuts a third; rule 65 multiplies by 2/3. Rule 77 (Bleeding) is unchanged: the cards make it a plan.
- **Constraint 22** keeps its anti-farm job only: nothing that outlasts the encounter is earned without limit inside it. Mean Drunk's stop at 4 Grit, Bad Temper's 5 and Lead Pipe's 4 are gone; Thermos carries up to 10.
- **A power in every deck, in its own currency**: Bad Temper (2 Grit a turn), The Long Con (3 Bleeding to every enemy a turn), Dead to Rights (Grit a scry), On the Payroll (a card a turn for each Paired card), Airtight Case (2 a turn to every enemy, plus 2 a filled step). The multipliers that need a base: Dutch Courage (1 plus the Drunk, then doubled), Rub Salt In (Bleeding doubled), Throw the Book at Him (a hit for each card Exhausted), Paper Trail (scried this encounter), Jimmy (the fixer's Attack), Hit Him with Everything (hits by symbols), Haymaker (Grit three times, and spent it banks one), Throw Him Out (the kill splashes the room it clears), Twist the Knife (Bleeding cashed), Needle Beer (hits by Drunk), Black Coffee (cards by Drunk, its new job), Method (Grit a Hunch), Con Artist at 1 for 4.
- **Merged**: Elementary into Hit Him with Everything, Cold Feet into Beat Him to It, Second Opinion into Off the Books; Ahead of the Story, Double Dealing and Leap of Logic (each taken on 0 of about 50 offers) left for the new powers. The pool stays 100.
- **Enemies grow with the cards**: Big Sal 50 (was 36), the Professor 62 (was 44), the Ragman 180 (was 150); Big Sal's Count the Money and the Professor's Hold Forth gain 2 Grit (was 1), so a slow deck pays at an elite. The Peacoat stays 48 and the Ragman stops at 180 by lint 1 (a deck of one symbol closes every case). Acts 2 and 3's growth on Spire's shape is in `yard/notes/acts-growth-targets.md`.
- **Optional steps always pay something small** beside their flag (BRIEF 5.14), and **rule 101 heals all your missing HP after a boss** (Hard 90%, rule 133).

### 11.27 Her Mark, stage 4, wave a (2026-12-09)

The notes are `yard/notes/her-mark-4a.pays.notes.md`.

- **Rule 182** has a bound: an elite's or boss's last wave comes in again up to 40 times, and a room cleared after that passes the case. Without it a fight had no end for a player who fought and never filled the last steps: in Ashworth's Mirrors and the Spur two Guests from Below came back at full HP each time the last fell, and the expert and greedy players killed them for thousands of turns. Every elite and boss fight that ended on its own in a census of 1,946 (469 runs) met 39 returns at most (most met 0 to 3), so a player who closes the case plays it as before; no enemy's numbers moved.
- **Rule 186** (new, the seam between acts, story v2 BUILD R1), with **rules 101, 107 and 133**: between two acts, in one step, the boss case's rewards, the closing cutscene, the heal between acts (all missing HP, 90% on Hard, rounded down: the economy's numbers), the next act's card, its opening cutscene and its office. The heal between acts is not a heal on closing a case, so The Float does not stop it; the boss case's close no longer heals. "(V32)" is a test's name and is not in the rule.
- **Rule 41** says what an optional step is for: it pays something small when it fills. **Rule 187** (new, the hot tip, story v2 BUILD R7): an optional step's pay, Rosa's tip in Act 2 and The night wire in Act 3. Numbered in the order they landed: the seam's order 186, the tip 187; the documents' 186 and 193 were names.

## 12. Referee

A consistency pass against `02-story.md` and BRIEF.md on 2026-12-02. The section 7 playtest was replayed line by line from the stated pile order and matches every rule; only its lead details changed.

**Rules.**
- §1: "every encounter is a case" now says "has a case", as rule 30 does.
- Rule 4: Junk is a card type, as §8 already listed it.
- Rules 60 to 62: a meter can be filled by several enemies or the Scene, as the story's lamp meters are, and a rival's result may summon, Rewrite and set flags together (Hale's Long Night).
- Rule 78 names the statuses (Grit, Exposed, Shaken, Bleeding). Every Angle, Rap Sheet, Con Artist and rules 95 and 97 used the word without a definition.
- Rule 105 covers cold opens and bosses, which have no lead to show a flag read on.
- Rule 107: Act 1 has three cold opens (story §5), chosen by rule 150.
- Rules 112 and 119: a split lead shows a hint symbol per route, and "branch" is now "route", the story's word.
- New §2.15, rules 138 to 150, answers story requests 1 to 4, 6 to 11 and 14: on-fill effects, pattern swaps, the "any step fills" hook, flag-gated starting progress, per-case Rewrite targets, Drunk added by enemies, temporary cards, act-long Junk, cast names, split leads and the profile. Rule 148 defines the "harder version" of a soured lead, which rule 118 named without defining. Rule 149 states how leads run out into street leads, which only §5 said, and only for Act 3.

**Numbers and content.**
- §5: the Junk row names Chalked Palm. Enemy types are 25 regular plus 9 elites, with the Debtor and Hale's Shadow counted with their bosses; the story's roster now meets that after cutting the Mouth in the Wall (story request 13). The Act 1 spine is 7 cases (3 cold opens, midpoint, 3 boss cases). "Chain starter" is defined. Lint 2's undefined "objective" is now "a Defeat or Survive step".
- §6.2: Smoking Gun was a "Rare, bridge", but §5 makes all ten bridges uncommon. It is now Rare, neutral.
- §6.4: the Cult Acolyte, which no story case uses, is replaced by the story's Chorister.
- §6.5: lead texts now point at the story's leads, which win on lines. The Tenement Fire is Smoke Over Tar Street (story request: an adult victim, same steps). Its fire of 2, then 1 more each turn, averaged 3 incoming over turns 1 to 3, below the Act 1 band's 4 (lint 8). It is now 2, then 2 more, so 2, 4, 6, costing 6 HP before Block by turn 3. "Attack cards cannot be played" is now "cards that target an enemy", because Bar Brawl has no target. "Timer" is now "clock", the story's word. The Ashworth Study is the house route of the split lead A1-2, and it sets *letter_found* only if the letter did not burn, since both flags could otherwise be set at once.
- §7.1: lifespan 3 days becomes 4 (§3.2 allows 2, 4 or 6, and the story says 4; story request 12). The lead is story A1-1, and its follow-up is one split lead, not two leads. §7.2's result line says the same.
- §8: ops `addDrunk`, `addCard`, `swapAction`; `gainBlock` on the enemy to the left; `applyStatus` on a named enemy (the flood's crate); amounts `filledSteps` and `enemiesNamed` (the flood, the Ragman's Foreclose); condition `hasMeter` (the Lamplighter); hook `anyStepFilled`; the data shapes for all of these.

**For the owner.**
- BRIEF §5 asks for "25 enemy types, 3 bosses". This file now reads the 25 as regular types, with 9 elites beside them. With elites included, the count is 34. Please confirm the reading.
- BRIEF §1.4 lists the off-duty action as "upgrade a card". Study upgrades 2 cards (§3.1): the owner ruled so in BRIEF 5.11 (2026-12-06), after tune-economy had cut it to 1.

### 11.28 Her Mark 5, the tuning wave: Act 3 (2026-12-12)

Measured on Hard against the reference (the sim's expert with its fixed leaf), in `yard/notes/her-mark-5.act3.notes.md`.

- **Rule 182 grows what repeats.** A last wave that comes in again with no step filled since it last came brings each of its enemies 2 more Grit and half again the health of the time before; after a step fills, it comes as it first came. The owner's rule for a fight nobody finishes: what repeats costs more each time, so the fight ends one way or the other, and never by a turn limit. The bound of 40 stays. A player who works the case never meets the growth; one who farms the returns meets it within a few, and even the old leaf, which farmed them to Grit 954, then cracked every house and Mirrors it had passed by returns.
- **The Ashworth House's glass cuts.** Its reach leaves 4 Bleeding on Augie every other turn while the rite is worked, and stops when the glass opens: the house threatens from its first turn with a cost Block cannot stop and the rite worked fast ends. Ashworth's own numbers are unchanged: doubled, they added under 10 HP to a built deck's house, since rule 54 keeps him out of the enemy turn after he comes through and a built deck fells him in the next two.
- **Act 3's enemies have a fifth more health:** the Lamplighter 41, the Masked Guest 38, the Usher 46, the Chorister 48, the Dead Man 96, the Faceless Guest 31, the Pale Crawler 50, Honoria Vail 120, the County Recorder 144. Their hits and Graves stay as they were.

### 11.29 Her Mark 5, the tuning wave: the whole run (2026-12-12)

Measured on Hard against the reference (the sim's expert, once it priced an energy), in `yard/notes/her-mark-5.run.notes.md`.

- **Mayor Hale grows on his later turns:** Gavel 19 (was 16) and Hold Him Under 14 twice (was 8 twice). The reference that priced an energy relic met him with 47 HP and he killed 8% of it; now 15% of the decks that reach him (the boss band 19%). His opening stays under half again his band for a deck that fills fast, so the growth is on the turns after the gate shuts.
- **Act 3's regulars and elites hit a quarter harder:** the Lamplighter's Brass Pole 11, the Usher's Show You Out 11, the Chorister's Hymnal 11, the Dead Man's Reaches for You 15, the Faceless Guest's Strikes 9, the Pale Crawler's Bite 15, Graves's Carving Knife 18, Honoria Vail's Crescendo 8 three times, the County Recorder's Strike Through 21. The Lamplighter's palm and lamp, the Reflection and Ashworth stay as they were. A built deck paid no more for an Act 3 fight than an Act 2 one; now 4.9 HP a won ordinary fight against Act 2's 3.8, and the run on Hard 44%, inside its band (25 to 50%).

### 11.30 Her Mark 5, after the check and the look (2026-12-13)

Measured on Hard against the reference as it now plays (the sim's expert, a boss's fight by encounter search), in `yard/notes/her-mark-5.fix.notes.md`.

- **Rule 182's first return grows too.** The rule counts the returns with no step filled since the wave last came from its first coming; the engine had counted them from the first return, so the first came as the wave first came. Now it brings 2 more Grit and half again the health, as the rule says. A player who works the case meets it nowhere: no house or Mirrors fight of the reference moved.
- **A trigger that watches for a defeat says a flee counts:** "Whenever an enemy is defeated or flees on your turn" (Back Alley Rules, Lead Pipe, Prize Belt). Rule 58 already made a flee a defeat; the words now say it.
- **A spend that closes the case says what the optional step would have taken:** the symbols lost, and that the optional step takes symbols only when it goes first (rule 42). The FIRST toggle is ringed while the staged spend holds a symbol the optional step takes.
- **The reference plays a boss's fight by encounter search** (4 candidate plans, 6 rollouts each, 4 turns on), every other fight by the turn search. A one-turn search sees one enemy turn, and Mayor Hale's threat is his second: the expert spent its answer on turn 1. Hale's numbers stay; against the stronger line they still cost a deck 3.5 HP a fight more than his old ones.

### 11.31 The doubled pool, form F0: a card's later hits (2026-12-19)

- **Rule 70: the rest of a card's damage moves on.** Once the enemy a card targeted is down, its later hits, and a later damage part of the same card, hit the leftmost enemy instead (the owner, LN447: "Things that promise firing twice should, if the first fire would mine the ore out, fire after that as well"). A status or an intent change aimed at the dead enemy still does nothing, and a count or condition on the target still reads it: "If this defeats the target" holds, and "if the target has Exposed" reads the enemy that died. Damage on all enemies, and a relic's or a Habit's at the enemy it names, still skips one that has died.

### 11.32 The doubled pool, forms F1 to F6 (2026-12-19)

The engine forms the doubled pool's cards and relics are built on, ahead of the cards.

- **A scry bonus may hold only while a condition does** (F1): "If your Drunk is 2 or more, whenever you scry, scry 2 more." The condition is read as each scry begins.
- **Rule 2: a wild counts where a text names a card by its symbol** (F2). "Whenever you spend a boot card" pays for a card that shows a boot or a wild, so a boot an effect made wild still pays it (rule 151), and a card spent with dead symbols under Open Tab shows 1 wild and pays it too. "Whenever you spend a Drink card" pays for a card with a Drink.
- **Your Block is a count** (F3), the number on screen: "Deal damage equal to your Block.", "if you have 10 or more Block". Damage at the end of your turn that defeats an enemy settles as any other hit does (rule 69), and what watches for a defeat on your turn happens.
- **"Whenever you gain Grit"** (F4): a trigger on Grit put on you says it as every card does, "gain". It fires however you gain it: a card, a Spent: text, a relic.
- **Rule 5: a Habit is in play from the moment you play it** (F5). What it does as you play it can set off its own "Whenever": Hothead's own 2 Grit deals its 6 damage to all enemies, and a Habit that scries as you play it already listens for the scry. It counts after the Habits already in play (rule 13). Before, a Habit joined play only once its text had finished; no Habit had text of its own to play then.
- **A relic may make a Drink card scry as you play it** (F6), the owner's own example of 2026-12-19, for the relic Corner Booth the pool adds: "Whenever you play a Drink card, scry 2." The scry is the last step of the card's own text (rule 173), after its Drunk is added, so a pause stays inside your own play of a card, where a card's own scry already stops (lint 11, reworded to say so); what watches for the Drink card, such as Bar Tab's draw, comes after your answer. A Drink card spent does not scry (rule 10). The card's own text does not change: the relic's says it.
