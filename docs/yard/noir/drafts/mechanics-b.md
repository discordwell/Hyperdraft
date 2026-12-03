# Noir mechanics, draft B: the smallest game that keeps every hook

Lens: elegance first. Every owner hook is here. Where one rule could do two jobs I merged them (1.1), and 1.2 lists every cut and what it costs.

Number tags: **[R: brief]** taken from a research brief, **[D]** derived here from other numbers, **[J]** my judgment.

## 1. The design in one page

**The turn.** You get 3 energy and draw 5 cards into a row. Play cards for their effects with energy. At the end of the turn you may spend up to 2 of the cards still in hand for their symbols. Those symbols fill the case track in order. Enemies then act on the intents they showed.

**The encounter.** Every encounter is a case: an ordered track of steps asking for symbols ("2 of key") or objectives ("Defeat Big Sal", "Hold out 2 turns"). The encounter ends when the last step fills, and only then. A fight is a case whose step is "Defeat all enemies". The room, called the Scene, has intents too: rats arriving, fire spreading. From the Heat turn on, enemies grow stronger every turn.

**The day.** Each day you follow one lead from the board or take one off-duty action: Rest, Study (upgrade 2 cards) or the Fence (shop). Leads show their days left and go cold when those run out.

**The act.** An act is 10 days. Day 1 is a fixed cold-open case. Days 2 to 9 are yours, and at most 4 of them can be off-duty. Day 10 is the boss. A typical act holds 6 or 7 encounters.

**The run.** Three acts: the street, the mob, the cult. Health carries over, with a small heal after each case. Death ends the run. A win takes about 80 minutes.

### 1.1 The merges

Six places where one rule does two jobs.

1. **One way to end an encounter.** "Encounter ends when the case closes" covers investigations, fights, elites and timers. A fight is a case with a Defeat step, an elite is a Defeat step in the middle of a track, and the order of the track does the locking.
2. **The Scene has intents.** Reinforcements, burning buildings and escalating timers are all intents of the room, shown and read like an enemy's.
3. **Hunch is both the variety reward and the substitution rule.** Spending 4 different symbols in a turn earns a wild. It gives a varied deck a route to any step, the job of a "3 off-type symbols count as 1" rule, and it rewards variety, the owner's separate ask. A deck that leans on one symbol gets neither.
4. **Drinks and drunkenness split the turn's two budgets.** A drink adds energy, the fighting budget. Drunkenness above 2 removes spends, the investigating budget. One rule turns "drink or not" into "fight or investigate", and its cost depends on the deck and on the case.
5. **Scry sets up adjacency, and adjacency speaks in symbols.** A card drawn next to a card that shares a symbol forms a pair, and the window's order is the draw order, so stacking scry builds pairs. The five symbols are the only categories the game counts: archetypes, pairs, Hunch and case steps all read them.
6. **Actions are days.** Off-duty actions spend a day exactly as a lead does, so the encounter economy has one currency.

### 1.2 The cuts

| Cut | What the game loses |
|---|---|
| Potions | A consumable layer and its relics. Drinks are the consumable flavour, and they live in the deck. |
| The pocket card held across turns (dual-use rec 8) | Saving one symbol for a later step. Progress already persists on each step, which covers most of that need. |
| A separate substitution rate (3 off-type = 1) | A guaranteed route for a mono-symbol deck. Such decks now need a relic or a varied hand, which the owner asked for. |
| Free "spend the rest" | The cheapest search. The playtest (section 6) showed it made "play almost nothing" the best turn. |
| Lead expiry with delayed consequences | Story stings that land later. A lead can still turn ugly. |
| Separate day and night shifts | Time-of-day leads. A day is one choice. |
| Status cards (wounds, junk) | Deck-clogging debuffs. |
| Protect-the-witness units | Escort objectives. "Hold out N turns" covers survival. |
| Gold for kills, speed bonuses | Nothing: both invite stalling or rushing. |
| Rare pity timer, upgraded rewards by act | Small tuning knobs. Upgrades come from Study and the Fence, so the off-duty choice weighs more. |
| Drunkenness carrying between encounters | A long-burn drinking build. |

**If playtests show overload, cut pairs first.** Only one archetype's payoffs read them. Without pairs, hand order matters to nothing and scry is only card selection; Fixer keeps its extra-spend cards as payoffs. Cut drunkenness last, because it alone connects the energy system to the case.

## 2. The rules

Each rule is one wiki sentence. Rules marked **(order)** state timing.

### 2.1 Cards and symbols

1. There are five symbols: boot, lens, lips, key and book.
2. A wild symbol counts as any one symbol.
3. Every card shows 0 to 3 symbols. Most show 1 or 2.
4. A card is one of three types: Attack, Skill or Habit.
5. A Habit stays in play until the encounter ends, and its text applies the whole time.
6. A card with **Exhaust** is removed from your deck until the encounter ends after you play it.
7. A card with **Both** is spent as well as played: its symbols join your end-of-turn spend without counting toward your spend limit.
8. Spending a card never triggers its effect. A drink you spend adds no Drunk and gives no energy.

### 2.2 The turn

9. **(order)** Your turn starts in this order: your Block is removed, you lose HP to Bleeding, your Drunk drops by 1, your energy is set to 3, you draw 5 cards, then "start of turn" effects happen. Relics can change the 3 and the 5.
10. Your hand is a row. Each card you draw goes to the right end.
11. You may play cards in any order while you have the energy to pay for them.
12. Unused energy is lost at the end of your turn.
13. Your hand holds at most 10 cards. A card drawn into a full hand goes to your discard pile.
14. When you need to draw and your draw pile is empty, shuffle your discard pile to form a new draw pile.
15. **(order)** Your turn ends in this order: you spend cards, Hunch is checked, symbols go onto the case, Hold-out steps fill, the encounter ends if the case is closed, the rest of your hand is discarded, then your Exposed and Shaken each drop by 1.

### 2.3 Spending

16. At the end of your turn you may spend up to 2 cards from your hand. This number is your spend limit.
17. Cards that change your spend limit change it only for the current turn, unless they say otherwise.
18. A spent card goes to your discard pile, like a played card.
19. **Hunch:** if the cards you spend in a turn show 4 different symbols, you also get 1 wild. If they show all 5, you get 2 wilds. Wilds are not a different symbol for this count.
20. The game places your spent symbols onto the case the way that fills the most, so the order you pick cards in never matters.
21. Symbols the case cannot use this turn are lost.

### 2.4 The case track

22. Every encounter has a case: a row of steps that must be filled in order, left to right.
23. Only the leftmost unfilled step, the current step, can take progress.
24. A symbol step asks for a number of symbols, and lists the symbols it accepts, such as "2 of lens or book".
25. When a symbol step fills, any symbols you have left this turn move on to the next step.
26. Progress on a step stays until the encounter ends.
27. A Defeat step fills when its named enemy, or every enemy if it says "all enemies", is defeated. If that has already happened when the step becomes current, it fills at once.
28. A Hold-out step fills by 1 at the end of each of your turns while it is the current step.
29. Some steps can fill two ways, such as "Defeat all enemies, or 4 of boot or lips". The step fills when either way is complete.
30. The encounter ends the moment the last step fills. Enemies and the Scene do not act after that.
31. **Fill N** puts N wilds onto the case at once, following rules 23 and 25. Wilds that reach a step that is not a symbol step are lost.

### 2.5 Enemies and the Scene

32. Each enemy shows an intent: what it will do on the next enemy turn.
33. Enemies follow fixed patterns, stated in plain sentences on their wiki pages.
34. **(order)** On the enemy turn, enemies act one at a time from left to right, and then the Scene acts.
35. **(order)** An enemy's turn goes in this order: its Block is removed, it loses HP to Bleeding, then it does its intent.
36. Every encounter has a Scene. The Scene shows an intent each turn, such as "2 Sewer Rats arrive" or "Fire: deal 4 damage to you".
37. Enemies that arrive join at the right end, show an intent at once, and first act on the next enemy turn.
38. **(order)** After the Scene acts, every enemy's Exposed and Shaken drop by 1, and then every enemy shows its next intent.
39. **Heat:** every encounter shows a Heat turn. From that turn on, every enemy gains 1 Grit at the start of each enemy turn.
40. An intent changed by a card replaces only that one action. The enemy's pattern then goes on as if it had done its original action.
41. **Hesitate** is an intent that does nothing.
42. An enemy at 0 HP is defeated and removed. An enemy that flees is also defeated.
43. Defeated enemies give no reward. Rewards come from closing the case.

### 2.6 Damage and statuses

44. **(order)** Attack damage is worked out in this order: start from the attack's number, add the attacker's Grit, multiply by 1.5 if the target is Exposed, multiply by 0.75 if the attacker is Shaken, round down, and then the target's Block absorbs what it can.
45. An attack that hits several times works out each hit separately, so Grit and Exposed apply to every hit.
46. **Block** absorbs damage. It is removed at the start of its owner's turn.
47. **Grit** adds 1 damage per stack to each hit of its owner's attacks. It lasts until the encounter ends.
48. **Exposed** makes its owner take 50% more attack damage. It loses 1 stack at the end of its owner's turn.
49. **Shaken** makes its owner deal 25% less attack damage. It loses 1 stack at the end of its owner's turn.
50. **Bleeding** makes its owner lose HP equal to its stacks at the start of its owner's turn, and then it loses 1 stack. Block does not stop it.
51. Statuses of the same name add their stacks together.

### 2.7 Drinks and drunkenness

52. A card that says **Drink** adds 1 Drunk when you play it.
53. You cannot play a Drink card while your Drunk is 4.
54. While your Drunk is 3 or more, your spend limit is lower by your Drunk minus 2, never below 0.
55. Drunk drops by 1 at the start of your turn (rule 9).
56. Drunk resets to 0 when an encounter ends.

### 2.8 Scry and the window

57. Your **window** is the cards on top of your draw pile that you have seen, in order. You can look at it at any time.
58. **Scry N:** reveal the next N unknown cards of your draw pile one at a time, and put each one either anywhere in your window or into your discard pile.
59. Scry stacks: a second scry adds its cards to the window the first scry built. Scry 3 then scry 1 lets you order three cards, then place the fourth anywhere among them.
60. You draw from the front of your window first.
61. A card put on top of your draw pile from anywhere joins the front of your window.
62. Shuffling your draw pile empties your window.
63. If your draw pile has fewer unknown cards than a scry asks for, you reveal what is there and do not shuffle.

### 2.9 Pairs

64. When you draw a card, if it shares a symbol with the card just to its left in your hand, both cards become **Paired**. A wild shares a symbol with every card.
65. A card stays Paired until it leaves your hand. Playing or spending a neighbour does not change it.
66. "Paired:" text on a card is a bonus that applies only while that card is Paired.

### 2.10 Encounters and the run

67. **(order)** An encounter starts in this order: your deck is shuffled to form your draw pile, your Drunk, Block and statuses are cleared, start-of-encounter effects happen, and then your first turn starts.
68. When your HP reaches 0 the run is lost, and the next run starts from scratch.
69. Your HP carries over between encounters and cannot go above your max HP.
70. After you close a case, you heal 4 HP.
71. After a case, you gain gold (15, elite 30, boss 100) and choose 1 of 3 cards to add to your deck, or skip. Elites also give a relic. Bosses give a choice of 3 boss relics.
72. A run is three acts, and closing the Act 3 boss's case wins it. After the other bosses, you heal 75% of your missing HP.

### 2.11 Days and leads

73. An act has 10 days. On each day you do exactly one thing.
74. Day 1 is the act's cold open, a fixed case. Day 10 is the act's boss.
75. On days 2 to 9, you either follow a lead from the board or take an off-duty action.
76. You may take at most 4 off-duty actions in an act. Unused ones do not carry over.
77. The off-duty actions are **Rest** (heal 30% of max HP), **Study** (upgrade 2 cards) and **the Fence** (visit the shop).
78. The lead board holds 4 leads. Only follow-up leads can push it past 4 (rule 83).
79. Each lead shows its hint text, its reward, the days it has left, and a skull if its case has an elite.
80. **(order)** Each day from day 3 starts in this order: every lead loses 1 day, leads at 0 days go cold, then that day's new lead arrives.
81. Three leads are on the board on day 2, and one new lead arrives each day after that. A new lead that finds the board full is lost.
82. A lead that goes cold leaves the board. If its text says it **turns ugly**, a harder version with 3 days takes its place.
83. Following a lead plays its case. When you close it, the lead's follow-up leads, if any, join the board with their full days, even past 4 leads.
84. Following one branch of a lead that splits closes the other branch.

### 2.12 Rewards, shop and upgrades

85. Card rewards are common, uncommon or rare at 60/37/3% after a normal case, 50/40/10% after an elite case, and always rare after a boss.
86. The three cards in one reward are always different cards.
87. Every card has one upgraded version. A card can be upgraded once.
88. The Fence sells 6 cards, 3 relics and one card removal. Its stock is new on every visit.
89. Card removal at the Fence costs 75 gold, and 25 more each time you buy it in a run.

### 2.13 Difficulty

90. The game has two settings, Regular and Hard, chosen at the start of a run.
91. On Hard: enemies have 20% more HP, rounded up; each Heat turn comes 1 turn earlier; you heal 2 HP after a case, not 4; you heal 50% of missing HP after a boss, not 75%; and every lead has 1 day less to live, never fewer than 2.

### 2.14 Open questions answered

**1. What spending costs.** Spending is free, but you may spend only 2 cards a turn, and the rest of the hand is discarded. With 5 cards, 3 energy and 2 spends, a hand is usually used up exactly, so each card faces "fight or investigate" on its own. Drinks add energy and drunkenness removes spends, so the two budgets trade. Rejected:
- *Free spend-the-rest.* The cheapest rule to search, and my first draft. In the playtest it made "play almost nothing, spend everything" the winning turn (section 6.1).
- *Spent cards leave the deck for the encounter.* It taxes investigation twice, thins the deck so later spends repeat the same cards, and adds a zone.
- *Spending costs energy.* It merges the two budgets and removes the drink trade.

Search stays cheap: spending has no side effects (rule 8) and resolves as a batch (rule 20), so a turn-search bot enumerates plays as in Spire and scores the best spend set at each leaf, at most C(10,2) = 45 subsets **[D, from gap-search-bot-cost rec 1 and 2]**.

**2. The case track.** Rules 22 to 31 and section 3.4 give steps, symbols per step, overflow and wilds. An elite case puts "Defeat [elite]" mid-track, so later steps wait while the elite lives: Marvel's crisis lock, done by order alone. A timer case has no enemies and a Scene that deals damage each turn, rising by 1. A combat case is one step, "Defeat all enemies", often with a symbol alternative so a talker can run the thugs off. Scene arrivals and Heat are the pressure. No reward depends on kills or speed, so stalling never pays **[R: spire-economy rec 12]**.

**3. Encounter length.** I settle conflict 7 on Spire's measured lengths **[R: gap-spire-run-data F3]**: about 3 turns for an Act 1 normal case, 4 to 5 for later normal cases, 5 to 6 for elites, 8 to 10 for bosses. A deck lays down about 2 symbols a turn early and 2.5 later, so case sizes follow that rate (section 3.4) **[D]**. The owner's 6-symbol maid case plays in 3 turns in section 6.

**4. Act structure.** I settle conflict 3. Spire's 13 slots per act **[R: spire-economy rec 6]** and the leads brief's 8 shifts **[R: leads-and-narrative R1]** both trade actions against encounters. Ten days with 8 free days gives 4 to 8 lead cases plus the cold open and the boss: 6 to 10 encounters per act, 21 per run at 3 off-duty days per act. That is below Spire's 24 fights per win **[R: gap-spire-run-data F5]**, with slightly longer cases: about 80 minutes (3.3).

**5. Drunkenness.** Drunk up to 2 is free, as the owner set. Each point above 2 takes one spend away: the detective still swings hard but stops noticing things. This beats a damage penalty three ways. Its cost depends on the deck: a Bruiser in a fight barely spends, and a Scholar lives on spends. Its cost depends on the case: the same drink is free in a "Defeat all enemies" case and costly with three steps left. And it puts drinking inside the game's central choice. The cap at 4 stops energy loops, Spire's top balance worry **[R: card-craft finding 7]**. Relics raise the threshold, refund the cost or pay you for being drunk (section 5.3), as the owner asked.

**6. Scry, adjacency and variety.** Rules 57 to 66 and 19. Pairs are fixed when cards are drawn, so play order never changes a pair and search does not branch on it **[D, from gap-search-bot-cost §4]**. Scry places one card at a time, the linear action shape bots need **[R: gap-search-bot-cost rec 3]**. Variety counts symbols, never card names **[R: card-craft R6]**. Pairs reward matching symbols and Hunch rewards different ones, so a deck must choose.

**7. Archetypes.** Section 4.

**8. Statuses.** Five, each with one timing rule (rules 46 to 50): Block, Grit, Exposed, Shaken, Bleeding. I cut a Dexterity-style block buff, since Grit already covers "your numbers grow".

**9. Difficulty.** Regular is tuned so the wiki-reading newcomer survives Act 1 about 80%, Act 2 57% and Act 3 55%, which multiplies to 25% **[R: spire-economy rec 10, confirmed by gap-spire-run-data F2]**. Hard (rule 91) is tuned so the frozen expert harness wins about 25% **[R: BRIEF §5 (owner)]**. It changes only numbers, never rules.

## 3. The numbers

### 3.1 Economy

| Item | Value | Source |
|---|---|---|
| Max HP | 70 | [R: spire-economy rec 3] |
| Energy per turn | 3 | [R: spire-economy rec 1] |
| Cards drawn per turn | 5 | [R: spire-economy rec 1] |
| Hand cap | 10 | [R: spire-economy rec 1] |
| Spend limit | 2 per turn | [J], checked in section 6 |
| Free drinks | Drunk up to 2 has no cost | owner |
| Drunk cap | 4 | [J] |
| Heal after a case | 4 HP (Hard 2) | [D: 40% of max HP per act, as Burning Blood returns, gap-spire-run-data F4] |
| Rest | heal 30% of max HP | [R: spire-economy rec 8] |
| Heal after a boss | 75% of missing HP (Hard 50%) | [R: spire-economy rec 8] |
| Starting gold | 99 | [R: spire-economy rec 3] |
| Gold per case | normal 15, elite 30, boss 100 | [R: spire-economy rec 7, midpoints] |
| Gold per act, typical | about 220 | [D: 4 × 15 + 2 × 30 + 100] |
| Card prices | common 50, uncommon 75, rare 150 | [R: spire-economy rec 7] |
| Relic prices | 150 / 250 / 300 | [R: spire-economy rec 7] |
| Removal | 75, +25 per use | [R: spire-economy §7] |
| Study | upgrade 2 cards | [J: a day costs a whole case] |
| Card reward | 1 of 3, skippable | [R: spire-economy rec 7] |
| Starting deck | 10 cards, 12 symbols, every symbol present | [R: spire-economy rec 3; dual-use rec 4] |
| Symbols per card, reward pool | mean 1.5 | [R: dual-use-systems rec 4] |
| Printed wilds | 12% of symbols | [D: dual-use rec 6 asks 15%; Hunch and Fill supply the rest] |
| Home-symbol share per archetype | 40% | [R: dual-use rec 5; settles conflict 8] |
| Reward pool | 100 cards: 30 common, 50 uncommon, 20 rare | [R: card-craft R2] |
| Relic pool | 55: 20 archetype, 8 drinking, 12 case and neutral, 10 boss, 5 shop | [R: spire-economy rec 9; card-craft R2] |
| Relics per run | about 12: elites, 2 boss picks, lead rewards, purchases | [D] |
| Upgrades per winning run | about 8 | [D; Spire's winners make 5.2, gap-spire-run-data F4] |

### 3.2 The act calendar

| Item | Value | Source |
|---|---|---|
| Days per act | 10: cold open, 8 free days, boss | [J, settling conflict 3] |
| Off-duty actions | at most 4 per act | owner |
| Leads on board | at most 4; 3 on day 2, then 1 new a day | [R: leads-and-narrative R1, adjusted] |
| Lead lifespan | 2 to 5 days, mixed | [R: leads-and-narrative R2] |
| Leads offered per act | about 10, plus 1 to 2 follow-ups | [D] |
| Cold rate | 35 to 60% | [D, inside the 30 to 65% band of leads-and-narrative R8] |
| Elite leads offered | at least 2 per act, skull-marked | [R: spire-economy rec 6] |
| Encounters per act | 6 to 10, typical 7 | [D] |
| Authored cases | Act 1 2 spine + 13 variant, Act 2 2 + 10, Act 3 2 + 6, plus 3 bosses and 6 street cases | [R: gap-spire-run-data rec 2's 14/10/6 split] |

### 3.3 Run length

A winning run with 3 off-duty days per act holds 13 normal cases at about 2.5 minutes (33), 5 elites at 4 (20), 3 bosses at 6 (18), 9 off-duty days at 0.5 (5) and 21 rewards and board visits at 0.3 (6): **about 80 minutes**. Minutes per turn come from Spire's 64-minute win over 24 fights **[R: spire-economy §8]**, raised 20% for the case track [J]. Taking 4 off-duty days every act gives 18 cases and about 70 minutes.

### 3.4 Encounter budgets, per act

Enemy HP is lower than Spire's because about 40% of the cards a player sees are spent, not played **[J; spire-economy rec 5 says to lower the budget by that share]**. "Arrivals" is HP added by the Scene per turn. HP loss and hazard are newcomer targets.

**Act 1**

| | Normal | Elite | Boss |
|---|---|---|---|
| Enemy HP at start | 15 to 35 | 60 to 90 | 150 to 180 |
| Arrivals | 0 to 10 per turn | 0 to 15 every 3 turns | scripted |
| Single hit | 2 to 8 | 8 to 14 | 10 to 16 |
| Case | 4 to 7 symbols in 2 to 4 steps, or Defeat | 6 to 8 symbols + Defeat | 14 symbols + Defeat |
| Heat turn | 5 | 7 | 10 |
| Turns to close | 3 | 5 to 6 | 8 to 10 |
| Median HP lost | 3 to 8% | 20 to 30% | 35 to 45% |
| Death hazard | 0.25% | 3% | 13% |

**Act 2**

| | Normal | Elite | Boss |
|---|---|---|---|
| Enemy HP at start | 45 to 90 | 120 to 160 | 260 to 330 |
| Arrivals | 0 to 20 per turn | 0 to 25 every 3 turns | scripted |
| Single hit | 8 to 14 | 12 to 20 | 16 to 22 |
| Case | 6 to 9 symbols in 3 to 4 steps, or Defeat | 9 to 11 symbols + Defeat | 17 symbols + Defeat |
| Heat turn | 6 | 7 | 10 |
| Turns to close | 4 to 5 | 5 to 6 | 8 to 10 |
| Median HP lost | 10 to 15% | 20 to 30% | 40 to 50% |
| Death hazard | 2.4% | 10% | 19% |

**Act 3**

| | Normal | Elite | Boss |
|---|---|---|---|
| Enemy HP at start | 70 to 120 | 160 to 210 | 380 to 480 |
| Arrivals | 0 to 25 per turn | 0 to 30 every 3 turns | scripted |
| Single hit | 10 to 18 | 15 to 25 | 18 to 30 |
| Case | 8 to 10 symbols in 3 to 5 steps, or Defeat | 10 to 12 symbols + Defeat | 20 symbols + Defeat |
| Heat turn | 6 | 7 | 10 |
| Turns to close | 4 to 5 | 5 to 6 | 8 to 10 |
| Median HP lost | 10 to 15% | 20 to 30% | 40 to 50% |
| Death hazard | 2.0% | 9.5% | 24% |

Sources: HP is **[R: spire-economy rec 5]** scaled by 0.7 [J]; single hits **[R: spire-economy rec 5]**; turns, HP loss and hazards **[R: gap-spire-run-data rec 3, 5, 6]**; case sizes **[D]** from turns × 2 to 2.5 symbols a turn. Heat sits past the target length [J], so it punishes stalled cases, not normal ones.

## 4. Archetypes

One shared pool of 100 reward cards holds five archetypes, one per symbol. Each archetype has 13 cards (4 common, 6 uncommon, 3 rare), puts about 40% of its symbols on its home symbol and spreads the rest. Ten bridge cards, one per pair of archetypes, and 25 neutral cards (8 of them drinks) complete the pool **[R: card-craft R1 and R2]**. Drinking is not an archetype in the card pool. It is carried by relics, as the owner intends, and it bends whichever archetype the deck already is.

Synergy stays implicit because every payoff reads a game quantity (Grit, Exposed, window size, Drunk, Paired, different symbols in hand, the spend limit), never a card name or archetype, and enablers never mention their payoffs.

### Bruiser (boot)

- **Plan.** Win "Defeat" cases by killing and close symbol steps late with boots. Seldom spends, so it shrugs off drunkenness.
- **Enablers.** Grit (Knuckle Up, Brass Knuckles); Exposed from any source.
- **Payoffs.** Multi-hit attacks. Flurry and Bar Brawl never mention Grit, yet every hit adds it, as Twin Strike does with Strength.
- **Bridges.** Grifter's Exposed multiplies every hit. Drinks buy more attacks, and Dutch Courage turns Drunk into Grit. Weak in lens-heavy cases, so it picks leads hinting "lean on" or "the docks".

### Legwork (lens)

- **Plan.** Build a long known window, then draw exactly the hand the case needs.
- **Enablers.** Canvass, Tail, Pocket Loupe.
- **Payoffs.** Window-size cards (Stakeout, Paper Trail). Every draw card improves, because it draws known cards, and none says so.
- **Bridges.** The window sets draw order, so it builds Fixer's pairs and lines up Scholar's four different symbols. Low damage, so it borrows Grifter debuffs or Bruiser hitters.

### Grifter (lips)

- **Plan.** Talk the room down: weaken and stall enemies while the case is cracked.
- **Enablers.** Shaken, Exposed and Bleeding on enemies; Bluff.
- **Payoffs.** Con Artist hits whenever a status lands; Bleeding pays off in the long cases Grifter makes safe.
- **Bridges.** Exposed feeds Bruiser. Hesitate buys any slow case a turn. "Boot or lips" alternatives let it close fights by talking.

### Fixer (key)

- **Plan.** Control the hand: pairs, cheap cards, extra spends.
- **Enablers.** Draw (Pick the Lock), two-symbol cards, Grease Palm.
- **Payoffs.** "Paired:" bonuses (Inside Man, Double Cross), Master Plan.
- **Bridges.** Legwork's window chooses pairs. Extra spends improve every multi-symbol card, Scholar's included, and offset drunkenness, which ties Fixer to drinking relics.

### Scholar (book)

- **Plan.** Spend varied symbols for Hunch wilds and crack any case.
- **Enablers.** Three-symbol cards (Cross-Reference), Fill (Deduce), Little Black Book.
- **Payoffs.** Theory reads different symbols in hand; Eureka pays off Hunch.
- **Bridges.** Hunch needs four different symbols, so Scholar wants a little of every archetype: the owner's variety mechanism. Fixer's spends and Legwork's window feed it. Weak in fights, so it leans on "boot or lips" alternatives.

### Bridge cards

Each of the 10 bridges carries the home symbols of two archetypes and an effect both want, such as Bar Brawl (boot, lips: area damage for a debuffing deck) or Smoking Gun (boot, lens: a Both card). Its two symbols also let it pair into either deck.

## 5. Content samples

Symbols are in brackets; "Up" is the upgraded version; costs are energy. Card and enemy numbers are [J], set inside the bands of section 3.

### 5.1 The starter deck (10 cards, 12 symbols)

| Card | Type, cost | Text | Symbols | Up |
|---|---|---|---|---|
| Jab ×2 | Attack, 1 | Deal 6 damage. | [boot] | Deal 9. |
| Duck ×2 | Skill, 1 | Gain 5 Block. | [key] | Gain 8. |
| Rough Up | Attack, 2 | Deal 9 damage. Apply 1 Exposed. | [boot] | 11 damage, 2 Exposed. |
| Snoop | Skill, 1 | Scry 3. Draw 1. | [lens] | Scry 4. |
| Sweet Talk | Skill, 1 | Apply 2 Shaken. | [lips] | 3 Shaken. |
| Shot of Rye | Skill, 0 | Gain 1 energy. Drink. | [lips] | Also draw 1. |
| Case File | Skill, 1 | Draw 2. | [book, lens] | Costs 0. |
| Gumshoe | Attack, 1 | Deal 4 damage. Gain 4 Block. | [lens, key] | 6 and 6. |

Symbol count: boot 3, key 3, lens 3, lips 2, book 1. The starters pay 5 to 6 per energy, Spire's starter rate **[R: spire-economy rec 4]**. Case File and Gumshoe, a plain draw and a split attack, carry two symbols each, so the weakest effects carry the most symbols **[R: dual-use rec 4]**.

### 5.2 Twenty-five reward cards

| # | Card | Rarity | Type, cost | Text | Symbols | Up |
|---|---|---|---|---|---|---|
| 1 | Flurry | Common | Attack, 1 | Deal 3 damage 3 times. | [boot, key] | 4 damage 3 times. |
| 2 | Haymaker | Common | Attack, 2 | Deal 15 damage. | [boot] | Deal 20. |
| 3 | Knuckle Up | Uncommon | Skill, 1 | Gain 2 Grit. Exhaust. | [boot] | Gain 3. |
| 4 | Bar Brawl | Uncommon, bridge | Attack, 2 | Deal 4 damage to all enemies twice. | [boot, lips] | 6 twice. |
| 5 | Dutch Courage | Rare | Skill, 0 | Gain Grit equal to your Drunk. Exhaust. | [boot] | Also gain 1 energy. |
| 6 | Canvass | Common | Skill, 1 | Scry 4. | [lens, lips] | Scry 6. |
| 7 | Tail | Common | Skill, 0 | Scry 2. Draw 1. | [lens] | Scry 3. |
| 8 | Stakeout | Uncommon | Skill, 1 | Gain 3 Block for each card in your window. | [lens] | 4 Block each. |
| 9 | Paper Trail | Uncommon | Attack, 2 | Deal 3 damage for each card in your window. | [lens, book] | 4 each. |
| 10 | Smoking Gun | Rare, bridge | Attack, 1 | Both. Deal 8 damage. | [boot, lens] | Deal 12. |
| 11 | Bluff | Common | Skill, 1 | Change an enemy's intent to Hesitate. Exhaust. | [lips, lips] | Costs 0. |
| 12 | Lowball | Common | Skill, 1 | Apply 2 Exposed. Draw 1. | [lips] | 3 Exposed. |
| 13 | Mark | Uncommon | Skill, 1 | Apply 4 Bleeding. | [lips, key] | 6 Bleeding. |
| 14 | Rumor Mill | Uncommon | Skill, 2 | Apply 2 Shaken and 2 Exposed to all enemies. | [lips, book] | Costs 1. |
| 15 | Con Artist | Rare | Habit, 2 | Whenever you apply a status to an enemy, deal 3 damage to it. | [lips] | Costs 1. |
| 16 | Pick the Lock | Common | Skill, 0 | Draw 1. Paired: draw 2 instead. | [key] | Draw 2; Paired: 3. |
| 17 | Inside Man | Common | Skill, 1 | Gain 6 Block. Paired: gain 1 energy. | [key, lens] | Gain 9. |
| 18 | Grease Palm | Uncommon | Skill, 1 | Your spend limit is 1 higher this turn. Draw 1. | [key, lips] | Costs 0. |
| 19 | Double Cross | Uncommon | Attack, 1 | Deal 7 damage. Paired: deal 7 damage again. | [key, boot] | 9, and 9 again. |
| 20 | Master Plan | Rare | Habit, 2 | Every card in your hand is Paired. | [key, key] | Costs 1. |
| 21 | Cross-Reference | Common | Skill, 1 | Draw 2. | [book, lens, key] | Draw 3. |
| 22 | Deduce | Common | Skill, 1 | Fill 1. Exhaust. | [book] | Fill 2. |
| 23 | Theory | Uncommon | Attack, 1 | Deal 3 damage for each different symbol among the cards in your hand. | [book, boot] | 4 each. |
| 24 | Eureka | Rare | Habit, 1 | Each Hunch gives you 1 more wild. | [book, book] | Costs 0. |
| 25 | Bourbon | Common, drink | Skill, 0 | Gain 2 energy. Drink. | [lips] | Also draw 1. |

Notes on the craft:
- **Implicit synergy.** Flurry and Bar Brawl scale with Grit and Exposed and name neither. Every draw card is better under Legwork's window, and every multi-symbol card is better with Grease Palm, Hunch and pairs. Theory rewards a varied hand and never says "Hunch".
- **Pricing.** Strong effects carry 1 symbol, weak utility 2 or 3 **[R: dual-use rec 4]**. Cross-Reference is plain draw and the best Hunch card in the pool.
- **Drinks beat energy cards.** Bourbon gives 2 energy for 0, twice a plain energy card; its price is the spend it may cost later.
- **No 100% picks.** Each strong card is strong for one deck shape: Haymaker for fighters, Deduce for case crackers, Master Plan only with "Paired:" cards.

### 5.3 Ten relics

| Relic | Rarity | Text | For |
|---|---|---|---|
| Brass Knuckles | Common | Start each encounter with 1 Grit. | Bruiser |
| Pocket Loupe | Common | Whenever you scry, scry 1 more. | Legwork |
| Silver Tongue | Common | Enemies start each encounter with 1 Shaken. | Grifter |
| Matchbook | Common | Whenever two cards become Paired, gain 3 Block. | Fixer |
| Little Black Book | Rare | Your book symbols are wild. | Scholar, and any all-in deck (owner's relic) |
| Press Card | Uncommon | At the start of each encounter, Fill 1. | Any |
| Hip Flask | Common | The first Drink you play in each encounter adds no Drunk. | Drinking |
| Iron Liver | Uncommon | Drunk lowers your spend limit by your Drunk minus 3, not minus 2. | Drinking |
| Gin Mill | Boss | Gain 1 more energy each turn. Start each encounter with 2 Drunk. | Drinking, fighters |
| Desk Sergeant's Ledger | Boss | Your spend limit is 1 higher. Draw 1 fewer card each turn. | Case crackers |

The two boss relics follow Spire's pattern: a big upside whose drawback suits some decks and ruins others **[R: card-craft R7]**. Gin Mill is great for Bruiser and poor for Scholar; the Ledger is the reverse.

### 5.4 Six enemies

HP is Regular, then Hard.

| Enemy | Act, role | HP | Pattern |
|---|---|---|---|
| Sewer Rat | 1, swarm | 5 / 6 | Always bites for 2. |
| Mugger | 1, bruiser | 16 / 20 | Always opens with Size Up: gains 2 Grit. Then swings for 5 every turn. |
| Pickpocket | 1, skirmisher | 12 / 15 | Opens with Jostle (4 damage), then alternates Duck Away (gains 6 Block) and Jostle. If it is the only enemy left at the end of an enemy turn, it flees. |
| Goon | 1 and 2, minion | 14 / 17 | Each turn it punches for 6 about half the time, and otherwise grabs: 3 damage and 1 Exposed on you. Never grabs twice in a row. |
| Big Sal, Loan Shark | 1, elite | 72 / 87 | Always opens with Shakedown (11 damage). Then repeats in order: Count the Money (gains 12 Block and 2 Grit), Call the Boys (a Goon arrives), Shakedown. |
| Cult Acolyte | 3, support | 34 / 41 | Opens with Chant (every enemy gains 2 Grit), then alternates Ritual Knife (8 damage and 2 Bleeding on you) and Chant. |

### 5.5 Three encounters

**Down in the Wine Cellar** (Act 1, investigative, the owner's case)
- Lead hint: "The Ashworths' maid went down for a bottle an hour ago. Something down there is squealing." 3 days. Reward: 15 gold and a card. Follow-up, split: "The man she owes" (*the docks*, fight-heavy) or "Her employer's letter" (*the Ashworth study*, investigation-heavy).
- Enemies: 3 Sewer Rats.
- Scene, "The cellar is crawling": at the end of each odd turn 1 Sewer Rat arrives, and of each even turn 2, up to 6 rats.
- Heat turn: 5.
- Case: (1) *Calm her*: 1 of lips. (2) *Find the bottle*: 2 of lens or book. (3) *The locked door*: 2 of key. (4) *Get her out*: 1 of boot or lips.

**Ninth Street Shakedown** (Act 1, combat)
- Lead hint: "Two hoods are leaning on the newsstand on Ninth. The vendor wants them gone." 4 days. 15 gold and a card.
- Enemies: Mugger, Pickpocket (28 HP).
- Scene, "A quiet street": does nothing.
- Heat turn: 5.
- Case: (1) *Run them off*: Defeat all enemies, or 4 of boot or lips.

**Big Sal's Back Office** (Act 1, elite)
- Lead hint, skull-marked: "Big Sal keeps the books himself, behind a door and two of his boys." 4 days. 30 gold, a relic, a card at elite odds.
- Enemies: Big Sal, Goon (86 HP; Sal calls more).
- Scene: does nothing.
- Heat turn: 7.
- Case: (1) *Past the door*: 3 of key or lips. (2) *Defeat Big Sal*. (3) *The ledger*: 3 of lens or book.
- Shape: open the door while fighting; then symbols are useless until Sal dies (rule 23), so the middle turns are pure fighting; after he falls, spending returns. Count the Money, when Sal deals no damage, is the quiet turn to finish the door.

## 6. Paper playtest: Down in the Wine Cellar

Starter deck, Regular, 70 of 70 HP. Draws are stated. Rule numbers are in brackets.

### 6.1 What the first draft did, and the two rule changes

My first draft spent every unplayed card for free ("spend the rest") and gave a Hunch wild for 3 different symbols. Same draws as 6.2.

- **Turn 1:** I played Jab A and Rough Up. Duck A, Snoop and Shot were spent automatically; key, lens and lips earned a Hunch wild, so steps 1 and 2 filled and step 3 started. **Turn 2** needed one key and one boot or lips, and five cards offered them, so the case closed whatever I played. Two turns; the rats never mattered.
- **The fault.** Had step 2 still been open on turn 2, spending four of the five cards (Case File, Duck B, Gumshoe, Sweet Talk) would have filled steps 2 to 4 at once, so the best turn played one card at most. Free spending makes investigating cost nothing whenever a hand can finish the case. **Change 1: the spend limit of 2 [16].**
- **The second fault.** With the limit in place, Hunch at 3 still closed the case on turn 2: Gumshoe [lens, key] and Sweet Talk [lips] earned a wild, lens filled step 2, key and the wild filled step 3, lips filled step 4. With two double-symbol starters, a 3-symbol Hunch comes up often, wilds do the matching, and symbol balance stops mattering. **Change 2: Hunch needs 4 different symbols [19],** a deckbuilding goal rather than a starter freebie.
- **A silent rule:** does a spent drink add Drunk? Rule 8 says no.

### 6.2 The replay under the final rules

**Start [67].** The deck is shuffled. Three Sewer Rats (R1 to R3, 5 HP, each showing "Bite 2"). The Scene shows "1 Sewer Rat arrives". Case: (1) 1 lips, (2) 2 lens or book, (3) 2 key, (4) 1 boot or lips. Heat on turn 5.

**Turn 1 [9].** Energy 3, Drunk 0. Drawn left to right: Jab A [boot], Duck A [key], Rough Up [boot], Snoop [lens], Shot of Rye [lips]. No neighbours share a symbol, so nothing is Paired [64]. Incoming: 6 damage. The draw pile holds Jab B, Duck B, Sweet Talk, Case File and Gumshoe, unseen.

Step 1 needs lips, and Shot of Rye is the only lips card. Three lines:

| Line | Plays | Spends | Case | Damage taken | Rats after arrivals |
|---|---|---|---|---|---|
| A, drink and fight | Shot (+1 energy, Drunk 1), Jab A on R1, Rough Up on R2, Duck A | Snoop: its lens cannot reach step 2 while step 1 is open [23], so it is lost | nothing | 0 (2 against 5 Block) | 2 |
| B, dig | Snoop: scry 3 shows Gumshoe, Case File, Sweet Talk; put Sweet Talk in front and draw it (it pairs with Shot). Then Jab A on R1, Duck A | Shot [lips] | step 1 done | 0 (4 against 5 Block) | 3 |
| C, talk and kill | Jab A on R1, Rough Up on R2 | Shot [lips], Snoop [lens] | step 1 done, step 2 at 1 of 2 | 2 | 2 |

B also leaves Gumshoe and Case File in the window. C gets twice the progress and a smaller swarm for 2 HP. **I take C.** B and C are close, as a dual-use choice should be. A, the brawler's line, is wrong here: only the case ends the rats.

End of turn [15]: Shot and Snoop are spent. They show 2 different symbols, so there is no Hunch [19]. Lips fills step 1 and lens goes onto step 2 [25]. Duck A is discarded unplayed. Enemy turn [34]: R3 bites for 2 (HP 68). The Scene acts: R4 arrives on the right with "Bite 2" [37]. The Scene now shows "2 Sewer Rats arrive".

**Turn 2.** Drunk stays 0, since Shot was spent and not played [8]. The draw pile holds exactly five cards. Drawn: Duck B [key], Case File [book, lens], Jab B [boot], Gumshoe [lens, key], Sweet Talk [lips]. Nothing is Paired. Needed: 1 lens or book, then 2 key, then 1 boot or lips, so four symbols over three steps. Incoming: 4 damage.

No two cards close the case: only Gumshoe plus a Duck supplies the lens and two keys for steps 2 and 3, so step 4 waits. The spend choices:
- Gumshoe and Duck B: lens fills step 2, and two keys fill step 3. Best.
- Case File and Gumshoe: step 2 fills, and step 3 reaches 1 of 2.
- Gumshoe and Sweet Talk: step 2 fills, step 3 reaches 1 of 2, and the lips is lost.

Gumshoe and Duck B are kept to spend, and the rest are played. Case File first: the draw pile is empty, so the discard pile is shuffled [14] and I draw Duck A and Shot of Rye. Neither shares a symbol with its left neighbour. Then Shot (+1 energy, Drunk 1, which is free), Jab B on R3 (dead), Duck A (5 Block) and Sweet Talk on R4 (2 Shaken). Without Case File, its energy would have bought nothing; the dig found a drink, and the drink paid for the Block.

End of turn: Gumshoe and Duck B are spent. Lens fills step 2 and both keys fill step 3. Two different symbols, so no Hunch; no pair of cards in this hand shows four. Enemy turn: R4 bites for 2 × 0.75 = 1.5, rounded down to 1 [44], all absorbed by Block. The Scene brings R5 and R6. R4's Shaken drops to 1 [38]. HP 68.

**Turn 3.** Drunk drops to 0. Three cards are left in the draw pile; then a shuffle. Drawn: Snoop [lens], Jab A [boot], Rough Up [boot], Sweet Talk [lips], Duck A [key]. Jab A and Rough Up share boot, so both are Paired [64]. No starter card has "Paired:" text, so it changes nothing yet; a Double Cross here would hit twice. Needed: 1 boot or lips.

Spend Sweet Talk, the weakest play. The case closes at the end of the turn, before the three rats act [30]: 3 turns, 2 HP lost. The heal of 4 [70] restores HP to the cap of 70 [69].

### 6.3 What the replay shows

- **On target.** 3 turns and 3% of max HP, against Act 1's normal band of about 3 turns and 3 to 8% (section 3.4).
- **Turns 1 and 2 held real choices.** Spends and plays competed for the same cards, and the best line used every card.
- **Turn 3 was a closing turn:** quick, with only the spend mattering. I accept it as the payoff for the investigation. If Tier 2 players call it boring, add relics that pay when a case closes with energy unspent.
- **The rats barely mattered here.** A turn 1 with no lips card leaves step 1 shut, and the growing swarm then costs 6 to 10 HP over 4 turns [D]. The arrivals are the price of bad luck, as the owner's case intends.

## 7. The operation vocabulary

Every sample in section 5 is written with these, and its text is rendered from them **[R: wiki-and-executable-rules R1]**. None needs a `custom` op.

**Effect ops** (13): `damage` (amount, target, times), `block` (amount, target), `draw` (n), `scry` (n), `gainEnergy` (n), `drink` (n Drunk, default 1; a card with it is unplayable at 4), `applyStatus` (status, stacks, target), `changeIntent` (target, to Hesitate), `fill` (n wilds onto the current symbol step), `spendLimit` (delta, this turn or always), `summon` (enemy, count, cap; used by arrivals and Call the Boys), `flee`, `setPaired` (all cards in hand).

**Keywords and types:** Attack, Skill, Habit, Exhaust, Both, Drink.

**Amounts:** a constant; `windowSize`; `drunk`; `differentSymbolsInHand`; `perStack` multiplier (for "3 for each"). Each amount renders as "for each card in your window" and so on.

**Conditions:** `paired` (this card is Paired); `onlyEnemyLeft` (Pickpocket); `turnIs` and `turnParity` (Scene schedules).

**Hooks** for Habits, relics and enemies: `encounterStart` (Brass Knuckles, Silver Tongue, Press Card, Gin Mill), `pairFormed` (Matchbook), `statusApplied` (Con Artist), `enemyTurnEnd` (Pickpocket).

**Static modifiers** for relics: `symbolIsWild(symbol)`, `drunkThreshold(+n)`, `scryBonus(+n)`, `hunchBonus(+n)`, `drawPerTurn(±n)`, `energyPerTurn(±n)`, `firstDrinkFree(per encounter)`.

**Case and Scene data:** a step is `{ accepts: Symbol[], count }`, `{ defeat: EnemyId | 'all' }` or `{ holdOut: n }`, or two of these as alternatives. Scenes and enemies share one pattern format, the behaviour graph of wiki-and-executable-rules R5: opener, cycle, or weighted pick with "never twice in a row".

That is 13 effect ops, 6 keywords, 5 amounts, 3 conditions, 4 hooks and 7 static modifiers. Every quantity an archetype scales on is one of the five amounts, which is how a payoff scales with an enabler it never names.

## 8. Risks

**Risk 1: the spend limit makes the turn a formula.** If 3 energy and 2 spends always map one-to-one onto a 5-card hand, the choice may collapse into "play the attacks, spend the rest". *Measurement:* per turn, compare T2's best plan with a fixed heuristic ("play the costliest effects, spend the best symbols"). If they agree on more than 80% of turns, or close turns (auto-balance rec 8) fall under 20%, the choice is dead. First fix to try: draw 6, still 2 spends.

**Risk 2: Hunch is dead or dominant.** At 4 different symbols it may never fire outside Scholar, or three-symbol cards may fire it every turn so a case's symbol mix stops mattering. *Measurement:* the share of case progress from wilds (Hunch plus printed) per archetype bot; target 10 to 25% overall and no archetype above 40%. Also turns-to-close against symbol mix: if Bruiser closes lens-heavy cases as fast as boot-heavy ones, symbols mean nothing.

**Risk 3: drinking has one right answer.** Too weak a penalty and every deck drinks to 4; too strong and nobody takes Bourbon. *Measurement:* drinks per turn and the share of turns at Drunk 3 or more, split by archetype bot and case type. The rule works only if these differ: Bruiser drinks most in fights, Scholar least in investigations. A flat number means the trade is not felt. Run Omit/Prefer on Bourbon under each archetype bot; a Prefer gain of 5 points or more everywhere is an auto-pick **[R: auto-balance rec 5]**.

Also watch: "Paired:" cards with the lowest play rate when drawn (cut pairs first, 1.2), and Tier 2 reports of boring closing turns (6.3).
