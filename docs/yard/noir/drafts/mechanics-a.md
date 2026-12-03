# Mechanics draft A: the evidence-first design

Draft for the YARD noir game, 2026-12-02. This draft starts from the research briefs in `docs/yard/research/` and departs from a research recommendation only where it says why. Every number carries a source tag: **[R: brief]** taken from research, **[D]** derived from research numbers by the arithmetic shown, or **[J]** my judgment.

Section 0 settles the research conflicts that touch mechanics. Sections 1 to 8 follow the brief's Deliver list.

## 0. How the evidence settles the conflicts

Items 1 to 8 and 10 to 13 of `CONFLICTS.md` touch mechanics or the rules a search bot plays under. Items 9 and 14 to 16 concern tooling and art.

**C1. Elite room odds at Ascension 1 (12.8% or 16%).** The code wins. spire-economy read `Map.cpp` (elite 8% × 1.6 = 12.8%) and the wiki's "about 60% more"; only a fan guide says 16%. This game has no room odds, so the number matters only as the reference for hard mode, which adds elites at about Spire's ratio (rule 71).

**C2. Per-act survival (80/57/55% or a flat 63%).** 80/57/55%. gap-spire-run-data counted 2.76 million runs and found that Spire's own death shape, scaled to a 25% win, gives 75 to 81% survival in Act 1 and 54 to 58% in Acts 2 and 3. The flat 63% would put half of all deaths in Act 1, where Spire puts a quarter to a third. Variant encounters split by the measured exposure, 4 : 3.1 : 1.7.

**C3. Encounters per act (9 plus 4 actions, or 8 shifts where actions eat shifts).** leads-and-narrative is right that actions spend the same clock as leads (the owner: each action "costs the opportunity of an encounter"). spire-economy is right about the count. Winning Spire runs fight 24.2 times, about 8 per act: 5.6 to 5.9 normal fights, 1.1 to 1.5 elites and a boss (gap-spire-run-data F5, measured). So an act here has 12 shifts: a fixed opening encounter, 10 free shifts, and the boss. A player who spends all 4 actions fights 8 times per act and 24 times per run, which matches the measured figure.

**C4. Card rewards per run (28 or 15).** 24. That is the measured count for winning runs (24.1, gap-spire-run-data F5), and C3's structure produces it. spire-economy's simulation ran 16 to 22% high, and card-craft's 15 was an assumption.

**C5. Pool structure.** card-craft's 100 cards at 30/50/20, as 5 archetypes of 13, 10 pair bridges and 25 neutral cards. Both sit near the Ironclad's 28/50/22%. card-craft's wins because one archetype per symbol lets a lead's hint point at an archetype, and 13 cards clear Magic's floor of six support cards per archetype (card-craft finding 3) with room to spare.

**C6. Auto-pick and never-pick bands.** Auto-pick: taken from 90% or more of offers by every archetype-forced bot in every act, or Prefer raises win rate by 5 points or more, and two bot policies must agree (auto-balance rec 5 plus card-craft R8.6). The strictest band wins because testing about 150 cards at α 0.05 flags about 7.5 by chance alone (auto-balance §9). Never-pick: under 5%, where two of the three briefs already agree.

**C7. Encounter length (5 to 7 turns, or 3 to 4).** Measured fight lengths win over judgment. First-run Spire fights last a median 3 turns in Act 1, 4 to 5 in later normal fights, 5 to 6 for elites and 9 to 10 for bosses (gap-spire-run-data F3). dual-use-systems marks its 5 to 7 as judgment. So the maid case targets 3 to 4 turns, and case sizes follow from about 1.5 to 2 effective symbols per turn (spire-economy rec 2).

**C8. Archetype home-symbol share (40% or 50%).** 40%. Four of Arkham's five classes put 36 to 43% of their icons on their home skill, counted over 1,515 cards (dual-use-systems F1). card-craft's 50% is judgment. With five symbol kinds, the lower share also eases symbol screw, which grows with the number of kinds.

**C10. Custom-effect threshold (5% or 10%).** 5%. XMage's 35.8% outside its vocabulary comes from implementing cards someone else designed. YARD designs cards to fit its vocabulary, which is Spellsource's situation (3.4%, tech-core rec 2). The 25 sample cards in section 5 need no custom op.

**C11. RNG granularity.** Draws keyed by event (auto-balance rec 1). Every random roll in these rules names its key: reinforcement counts by encounter and turn, intents by encounter, enemy and turn, and reward offers by encounter. One card change then cannot shift later rolls.

**C12. What bots may see.** Only what a player sees (auto-balance §4). So every fact a plan needs is public. Reinforcement counts are shown a turn ahead, a lead shows its lifespan and what happens when it goes cold, and the known window is visible.

**C13. Who defines the 25% newcomer.** The arena brief fixes the target: a newcomer who has read the wiki wins about one run in four on regular. auto-balance rec 6 supplies the cheap method (tune content until a fitted bot-to-model curve maps to 25%), and llm-players' model ladder checks that rung against human first runs at review stop two. gap-strategy-notes-lift adds a warning that shapes hard mode: notes alone moved model players by 0 to 10 points in every published study, so hard must punish mistakes a planner can avoid, not only inflate numbers (section 2.11).

## 1. The design in one page

**The turn.** You draw 5 cards and have 3 energy. Your hand is a row, and new cards join it at the right. You play cards for their effects. When you end your turn, every card still in your hand is **filed**: its symbols go to the case track, all at once, and the game assigns them to the steps in the best order. A filing with three or more different symbol kinds earns a **Hunch**, a free wild symbol. Then, if the case is not cracked, the enemies carry out the intents they showed, and reinforcements arrive. Fight or investigate is the choice of which cards to play and which to keep in hand for filing.

**The encounter.** A case track is a row of 2 to 5 ordered steps. A step asks for symbols of one or two kinds, or for an objective such as "defeat the Dock Heavy". The encounter ends when the case is cracked, or, in encounters that allow it, when every enemy is down. Cracking a case before enemies act means they never act again. Enemies keep arriving while the case is open. Drinks give energy and raise Drunk. Past 2 Drunk, your hand loses its order, your scries shrink and your filings lose their Hunch; at 5 you black out.

**The day.** A day has three shifts: morning, afternoon and night. In each shift you follow one open lead, which is an encounter, or spend one of your 4 actions for the act: rest, upgrade, or shop. Leads show a hint, a lifespan in shifts, and what happens when they go cold.

**The act.** Four days, 12 shifts. Day 1 morning is a fixed opening case. Day 4 night is the boss. The 10 shifts between are yours. Spend all 4 actions and you fight 8 encounters in the act, of which about 2 are elites. Skip actions and you fight more, for more cards and gold and more damage.

**The run.** Three acts: street crime, the mob, the occult. Health carries across encounters. Death restarts the run. A winning run is about 24 encounters and 12 actions, about 75 minutes at the 2.6 minutes per fight of winning Spire runs (63 minutes over 24 fights, gap-spire-run-data F5) **[D]**.

## 2. Rules

Each rule is written as the wiki would state it. Short "Why" notes defend the open choices and are not part of the wiki text.

### 2.1 Cards and symbols

1. Every card has an energy cost, a type (Attack, Skill or Habit), rules text, and one or more symbols.
2. There are six symbols: Boot, Glass, Lips, Key, Book and Wild. A Wild counts as any one of the other five.
3. A Habit stays in play for the rest of the encounter after you play it.
4. Exhaust: after the card resolves, it is out of play for the rest of the encounter.
5. Pocket: the card is not filed at the end of your turn and stays in your hand.
6. Double Duty: when you play the card, its symbols are also added to this turn's filing.
7. Junk cards, such as Bruise, cannot be played, carry one symbol, and leave your deck when the encounter ends.
8. When an encounter ends, every card you own returns to your deck, including Exhausted cards.

### 2.2 The turn

9. Your turn begins in this order: your Block is removed, your relics trigger from left to right, your Habits trigger in the order you played them, and you draw 5 cards. Effects that say "after you draw" happen next.
10. You have 3 energy each turn. Energy you do not use is lost at the end of the turn.
11. When you must draw from an empty draw pile, shuffle your discard pile into a new draw pile and keep drawing.
12. Your hand holds at most 10 cards. A card you would draw past 10 stays on top of the draw pile.
13. You may play any card you can pay for, in any order, and end your turn whenever you like.
14. Your turn ends in this order: filing (rule 18), the case check (rule 26), your Drunk drops by 1, and your statuses with a duration drop by 1.
15. The enemy phase follows in this order: enemy Block is removed, each enemy carries out its intent from left to right, clocks deal damage, enemy statuses with a duration drop by 1 and Stalled is removed, the shown reinforcements arrive at the right end, and every enemy shows its next intent.

### 2.3 Filing and the case track

16. A case track is a row of steps that must be finished in order. Only the first unfinished step, the current step, takes symbols.
17. A symbol step asks for a number of symbols from one or two kinds. An objective step names a condition, such as "Defeat the Dock Heavy" or "Survive 2 filings".
18. Filing: at the end of your turn, every card left in your hand is filed, unless it has Pocket. Its symbols join one filing, and the card goes to your discard pile.
19. Hunch: a filing with 3 or 4 different symbol kinds gains 1 Wild, and a filing with all 5 kinds gains 2 Wild. Wild is not a kind.
20. Substitution: any 3 symbols that the current step cannot take may stand in for 1 symbol that it can.
21. The game spends a filing in whatever way finishes the most steps, then leaves the most progress on the step that ends up current. You never choose the order.
22. A step keeps its progress between turns. Symbols that no step can use are lost.
23. An objective step is finished at the first filing at which its condition holds, including a filing that has just made it current. "Survive N filings" counts the filings made while it is the current step.
24. A step "locked by" an enemy takes no symbols while that enemy is alive.
25. Your Breadth is the number of different kinds in your last filing this encounter. It is 0 before your first filing.
26. The case is cracked when its last step is finished. The game checks this only right after filing.

*Why filing works this way (open question 1).* Spending is free, and it happens to the whole unplayed hand at once. gap-search-bot-cost measured why: when spending has no side effect, holding a card is never better than spending it, so a turn plan reduces to "what to play", and searching dual use costs what Spire costs instead of 9 to 18 times more (its F4 and rec 1). Batch resolution (its rec 2) removes the last source of order. The choice stays real because energy is not the only limit. A playable card can be kept for filing, and the Hunch pays for keeping a third kind. Whether a turn should fight or investigate depends on how close the case is and what the intents and reinforcements threaten, and that changes every turn. I rejected a per-turn spend cap, which creates the dead cards discard-to-pay exists to prevent (dual-use F2) and adds a second subset choice to search, and removing spent cards for the encounter, which turns spending into a deck-thinning engine. Pocket and Double Duty are the only exceptions. They are tagged, so the bot enumerates full dual use only for hands that hold them (gap-search-bot-cost rec 1).

### 2.4 Encounters and enemies

27. Each encounter says how it ends. **Case**: only cracking the case ends it. **Either**: cracking the case or defeating every enemy ends it.
28. An Either encounter ends the moment its last enemy dies.
29. When the case is cracked, the encounter ends at once. Enemies still standing leave without acting, and the shown reinforcements do not arrive.
30. Cracking the case opens the lead's follow-up leads, if it has any. Winning by defeating every enemy does not.
31. An encounter's schedule says which enemies arrive each turn. A range such as "1 to 2" is rolled a turn ahead and shown on the track.
32. From an encounter's Deadline turn on, every arriving wave has one more enemy.
33. A clock deals its listed damage to you during the enemy phase. Block reduces it.
34. Each enemy shows one intent at a time, and the shown numbers already include its statuses.
35. Killing an enemy gives no reward. Rewards come only from winning the encounter.
36. Winning an encounter heals you 5 HP and clears your Block, Drunk and statuses.
37. If your HP reaches 0, the run ends.

*Why (open question 2).* A standard case has 3 steps of about 2 symbols (dual-use-systems rec 1). Steps accept two kinds by default, and a one-kind step asks for at most 2 symbols: a one-kind, 2-symbol step paid in one turn fails 75% of the time, against 31% for a two-kind step (dual-use F9). About 15% of symbols are Wild (rec 6). Substitution at 3 for 1 keeps every step reachable without making off-kind symbols free; the F9 model pays a one-kind 2-symbol step 72% of the time with it. Up to a third of steps are objectives (rec 2; about 70% of Arkham's acts have no clue cost), so a combat deck moves cases too. An elite either locks a step or is itself an objective step (rec 10). Rule 35 closes the grind loop of endless spawns plus a kill reward, the line Mega Crit "wanted to nuke the hardest" (spire-economy §9 and rec 12). Rule 29 makes cracking early worth something, which is the owner's "doing the symbols first means the enemies need not be defeated". Authoring lint: a case's last step needs 2 or more symbols or is an objective, except where the owner wrote it otherwise (section 6 explains).

### 2.5 Statuses

| Status | On | Effect | Stacking | When it changes |
|---|---|---|---|---|
| Block | anyone | Absorbs damage before HP | Amount | Removed at the start of its owner's turn (rules 9 and 15) |
| Grit | anyone | Each hit of an attack deals 1 more damage per stack | Intensity | Lasts the encounter |
| Weak | anyone | Attacks deal 25% less | Duration | Drops by 1 at the end of its owner's turn |
| Rattled | anyone | Takes 50% more attack damage | Duration | Drops by 1 at the end of its owner's turn |
| Marked | enemies | The next hit on it deals N more damage | Intensity | Removed by the first hit |
| Stalled | normal enemies | Its next intent becomes Hesitate, which does nothing | None | Removed in the enemy phase |
| Drunk | you | See 2.6 | Counter | Drops by 1 at the end of your turn |

38. Attack damage per hit is computed in this order: base, plus Grit, plus Marked; then ×0.75 for Weak; then ×1.5 for Rattled; rounded down once at the end.
39. Elites and bosses cannot be Stalled.

*Why (open question 8).* Seven statuses, each with a stacking phrase from Monster Train's wiki table (wiki-and-executable-rules F20a), and the damage order stated once, which Spire's wiki never does (F18). Marked rewards one big hit and Rattled rewards many. Weak and Rattled work on both sides, so the player learns each once.

### 2.6 Drink

40. A card with Drink N raises your Drunk by N when you play it. "Drink" alone means 1.
41. While your Drunk is 3 or 4 you are Sloshed: cards you draw go to random places in your hand, every scry shows 1 card fewer, and your filings get no Hunch.
42. If your Drunk reaches 5 you black out: your hand goes to the discard pile unfiled, your turn ends with no filing, and your Drunk becomes 0.

*Why (open question 5).* Drunk burns off 1 a turn, so one drink a turn is free, while two a turn make you Sloshed on the second turn and black you out on the fourth. That is the owner's base. The penalty costs precision, not health, as card-craft R3 proposed, and each of its three parts hits a different archetype: random hand places hurt Fixer, shorter scries hurt Legwork, and a lost Hunch hurts Deduction. Bruiser and Grifter barely notice, so they are the natural drinkers, and the right amount of drinking depends on the deck. A flat damage penalty would make drinking always right or never right. The blackout is Quacks of Quedlinburg's explosion, and it caps energy loops, Spire's first balance priority (card-craft finding 7). Base Drunk has no upside. Relics add it, so a player who finds them wants more drink, as the owner asked.

### 2.7 Scry and the known window

43. The known window is the revealed top of your draw pile, in order and visible to you. You draw from its front first.
44. Scry N: reveal the next N unrevealed cards of your draw pile one at a time, and put each one anywhere in the window or into your discard pile.
45. If fewer than N unrevealed cards remain, the scry reveals only those. A scry never shuffles.
46. A card added to your draw pile goes to a random place below the window.
47. The window lasts until the encounter ends or the draw pile runs out.

Example (the owner's): Scry 3 reveals A, B, C, and you order them C, A, B. Scry 1 reveals D, and you put it between C and A. You now draw C, D, A, B.

### 2.8 Hand order

48. Your hand is a row. Drawn cards join the right end in the order drawn, and cards keep their places until played, filed or moved.
49. Edge: the card's Edge bonus applies if it is at the left or right end of your hand when you play it.
50. An effect that moves a card puts it at the left or right end of your hand.
51. Beside X: the card's Beside bonus applies if a card next to it in your hand carries the symbol X when you play it.

*Why (open question 6).* card-craft R5: free rearranging makes position worthless, so order comes from draws and from the known window, and Fixer cards move cards. Pocket cards stay at the left, because new draws join on the right. The window therefore sets up the next hand's edges: natural synergy between two hooks, with no card naming the other. Edge is the only position keyword at common, because it lets a bot hash the hand as left card, right card and the middle; Beside forces the full order, so it stays off commons (gap-search-bot-cost rec 4).

### 2.9 Days, leads and actions

52. An act has 4 days of 3 shifts each: morning, afternoon and night.
53. Day 1 morning is the act's opening case, and Day 4 night is its boss. You choose what to do in the 10 shifts between.
54. In each free shift you follow one open lead, which plays its encounter, or spend one action: Rest (heal 30% of max HP), Upgrade (upgrade 2 cards) or Shop.
55. You have 4 actions per act. Actions you do not spend are lost when the act ends.
56. If you have no open lead and spend no action, you walk the beat: a random street encounter.
57. The opening case leaves 3 leads open. 2 more arrive each later morning, and cracking a case can add follow-ups.
58. At most 4 leads can be open. When a fifth would arrive, the open lead nearest to going cold goes cold first, oldest first on a tie.
59. Each lead shows a lifespan of 2, 4 or 6 shifts. It drops by 1 at the end of every shift, and at 0 the lead goes cold.
60. A lead shows what going cold will do: **vanish**; **sour**, which replaces it with a harder version that lasts 2 shifts and pays gold but no card; or **consequence**, which changes a later encounter in the run.
61. A lead shows its obstacle and the two symbol kinds that appear in the most steps of its case, earlier steps first on a tie. Elite leads say Elite.
62. The act's midpoint lead never goes cold. If it is still open on Day 4 afternoon, you must follow it then.
63. Each act offers 2 elite leads, one arriving on Day 1 or 2 and one on Day 3 or 4.
64. Between acts you heal 75% of your missing HP.

*Why (open question 3).* 10 free shifts with 4 actions give 6 lead encounters, plus the opening case and the boss: 8 per act and 24 per run, matching measured winning Spire runs (C3). The lead flow (3, then 2 a morning, at most 4 open) is leads-and-narrative R1. Over an act it offers about 11 leads, of which a player follows about 6, so about 45% go cold, inside the 31 to 46% that FTL leaves unvisited (its F8) and the 43% of Detective's deck left undrawn (F1). The expiry outcomes and the 2/4/6 lifespans are its R2. The lifespan counts down during actions too, so resting has a price in leads, which is what makes action timing a decision. Rule 61 is exact because the hint changes a plan (C12). A run is about 24 encounters at 2.6 minutes plus 12 actions: about 75 minutes.

### 2.10 Rewards and shop

65. After a normal encounter you get 10 to 20 gold and choose 1 of 3 cards, or skip.
66. After an elite you get 25 to 35 gold, choose 1 of 3 cards at elite odds, and take 1 relic.
67. After a boss you choose 1 of 3 rare cards. After the Act 1 and Act 2 bosses you also get 100 gold and choose 1 of 3 boss relics.
68. Card offers are 60% common, 37% uncommon and 3% rare after normal encounters, and 50/40/10 after elites. The rare chance starts 5 points low, rises 1 point with each common offered, and resets when a rare is offered.
69. In Act 2, 25% of offered commons and uncommons come upgraded, and in Act 3, 50%.
70. A shop sells 5 cards, one at half price, 3 relics, and one card removal.

### 2.11 Regular and hard

Regular is the rules as written, tuned until the newcomer wins about 25% (C13).

71. Hard adds five changes: lead lifespans are 1 shift shorter; each act offers 3 elite leads and elites have 10% more HP; winning an encounter heals 3 HP; in Acts 2 and 3 the longest step of every case needs 1 more symbol; and enemies start each encounter with 1 Grit, 2 in Act 3.

*Why (open question 9).* Each change taxes a different skill: lead planning, elite routing, attrition, the play-or-file split, and blocking. Three elites against two is Spire's 1.6× elite ratio at Ascension 1, rounded (C1). gap-strategy-notes-lift found that notes move model players 0 to 10 points, so the expert's lead must come from planning, and hard should widen the payoff of planning rather than add noise. Hard is set against a pinned expert (that brief's rec 7) until the expert wins about 25%. Spire's A20 Act 1 death rate (40.5% against 23.4% at A0, gap-spire-run-data Table 1) shows hard tiers load the first act, as the shorter lifespans and third elite do.

### 2.12 What this draft cut, and the first cut after playtests

Cut or merged, against the owner's worry about complexity:

- No potions. Drinks are the consumable-shaped cards.
- One player buff stat, Grit. No separate Dexterity.
- No pocket slot (dual-use rec 8). It became the Pocket keyword on Fixer cards.
- No player-chosen spend order (rule 21).
- No overtime shift (leads R1). Actions and leads already share the clock.
- No kill rewards (rule 35).
- No hidden expiry outcomes (rule 60).
- No new resource for variety. The Hunch is a Wild symbol, and Breadth reads the filing.
- Neighbour effects (Beside, rule 51) appear only on uncommons and rares; Lockpick is the sample.

If playtests show overload, cut hand order first: rules 48 to 51 go, Beside cards keep their bonus always at a lower number, Edge cards keep half their bonus unconditionally, and Sloshed's first penalty becomes "draw 1 card fewer". card-craft ranks adjacency first to cut, and hand order is the hook that costs search the most, since it stops hands from merging (gap-search-bot-cost F4).

## 3. The numbers

### 3.1 Economy

| Item | Value | Source |
|---|---|---|
| Energy, draw, hand cap | 3, 5, 10 | R: spire-economy rec 1 (StS, Monster Train and Griftlands agree) |
| Max HP | 70 | R: spire-economy rec 3 |
| Starting deck, gold | 10 cards, 99 gold | R: spire-economy rec 3 |
| Starter symbols | 1 per card, every kind present | J, changed by the playtest (section 6) |
| Reward-card symbols | 1.5 per card on average, 15% Wild, 40% on the archetype's home kind | R: dual-use rec 4 and 6; C8 |
| Heal on a win | 5 HP | D: Burning Blood returns 0.40 to 0.45 of max HP per act (gap-spire-run-data F4); 5 × 8 wins = 0.57 of 70 HP nominal, about 0.4 after overheal is lost |
| Rest | 30% of max HP | R: spire-economy rec 8 |
| Upgrade action | 2 cards | J: an action costs a whole encounter here, while a Spire rest site is one room of several on a path |
| Between acts | heal 75% of missing HP | R: spire-economy rec 8 |
| Gold | 10–20 normal, 25–35 elite, 100 boss (none after Act 3) | R: spire-economy rec 7 |
| Card offers | 1 of 3; 60/37/3, elite 50/40/10, boss rare; pity −5, +1 per common | R: spire-economy §6, confirmed in run data (gap F5) |
| Upgraded offers | 0 / 25 / 50% by act | R: spire-economy §6 |
| Shop prices | cards 50 / 75 / 150; relics 150 / 250 / 300; removal 75, +25 per use | R: spire-economy rec 7 |
| Relic sources | 1 per elite, boss pick after Acts 1–2, chain payoffs, shop | R: spire-economy §6; leads R3 |
| Relics owned by a winning run | about 12 | D: 6 elites + 2 boss + about 2 chains + about 2 shop |
| Card pool | 100: 30 common, 50 uncommon, 20 rare | R: card-craft R2 (C5) |
| Relic pool | 56: 23 common, 15 uncommon, 8 rare, plus 10 boss | R: spire-economy rec 9 (50–60); rarity 50/33/17 over the 46 non-boss relics |
| Offers per card per winning run | common 1.25, uncommon 0.5, rare 0.42 | D: 24 rewards give 37.6 / 24.8 / 8.4 offered by rarity (gap F5) over a 30/50/20 pool |
| Actions, shifts, leads | 4 per act; 12 shifts; 3 open + 2 per morning, cap 4; lifespans 2/4/6 | owner; D (C3); R: leads R1, R2 |
| Drunk | free to 2, Sloshed 3–4, blackout 5 | owner; R: card-craft R3 |
| Hunch, substitution | 3 kinds → 1 Wild, 5 → 2; any 3 → 1 | R: card-craft R6; dual-use rec 6 |

### 3.2 Encounter and enemy budgets

Enemy HP is 0.7 × spire-economy rec 5 **[J factor]**: fights end on the case more often than on the last kill, and about a third of cards are filed rather than played. Arriving enemies count against the HP budget (spire-economy rec 5). Turns, HP loss and death hazard are the newcomer targets from gap-spire-run-data recs 3, 5 and 6. Case symbols are turns × 1.5 to 2 effective symbols per turn (spire-economy rec 2), minus a turn for the boss's fight phase **[D]**. Incoming damage is the sum of shown intents per turn before Block **[J]**, kept inside spire-economy's single-hit bands.

**Act 1 (street crime)**

| | Normal | Elite | Boss |
|---|---|---|---|
| Case symbols, steps | 4–6, 2–3 | 6–8 plus a lock, 3–4 | 12–14, 5 |
| Enemy HP on board, including arrivals | 18–35 first 3 fights, 28–53 later | elite 60–84 | boss 98–175 |
| Incoming per turn | 4–8 | 9–14 | 10–16 |
| Turns (median) | 3 | 5–6 | 8–10 |
| Median HP lost | 3–8% | 20–30% | 35–45% |
| Death hazard budget | 0.25% | 3% | 13% |

**Act 2 (the mob)**

| | Normal | Elite | Boss |
|---|---|---|---|
| Case symbols, steps | 7–9, 3 | 9–11 plus a lock, 4 | 15–17, 5 |
| Enemy HP on board | 49–108 | 105–126 | 196–294 |
| Incoming per turn | 9–15 | 14–20 | 16–24 |
| Turns | 4–5 | 5–6 | 9–10 |
| Median HP lost | 10–15% | 20–30% | 35–50% |
| Death hazard budget | 2.4% | 10% | 19% |

**Act 3 (the occult)**

| | Normal | Elite | Boss |
|---|---|---|---|
| Case symbols, steps | 8–10, 3–4 | 10–12 plus a lock, 4 | 16–18, 5 |
| Enemy HP on board | 67–119 | 130–161 | 315–420 |
| Incoming per turn | 12–18 | 16–24 | 20–30 |
| Turns | 4–5 | 5–6 | 9–10 |
| Median HP lost | 10–15% | 20–30% | 35–50% |
| Death hazard budget | 2.0% | 9.5% | 24% |

The hazard budgets multiply to 80/57/55% act survival (C2). Flag an encounter at 1.5 times its cell, measured from a fixed entry HP of 100% and 60% (gap-spire-run-data recs 3 and 4).

## 4. Archetypes

Five archetypes, one per symbol, with drinking carried by relics across all of them (card-craft R1). Each has 13 cards (4 common, 6 uncommon, 3 rare), and 10 bridge uncommons each serve one pair without naming either (card-craft R2). An archetype's cards put about 40% of their symbols on its home kind (C8). The other 60% are spread, which matters twice: it lets a focused deck crack mixed cases, and it feeds every deck's Hunch.

**Bruiser (Boot).** Plan: stack Grit, then hit many times. Enablers: Warm Up, Haymaker, Brass Knuckles. Payoffs: Flurry and Bar Brawl, which never mention Grit (the Twin Strike pattern). Bridges: Grifter's Rattled multiplies every hit (Needle); drink payoffs such as Dutch Courage and Bartender's Tab; Fixer's Inside Man is one more hit with a bonus. Bruiser cares least about Sloshed, so it is the natural drinker.

**Legwork (Glass).** Plan: grow the known window and draw exactly the hand you want. Enablers: Notebook, Canvass, Case the Joint, Field Notebook, Photographic Memory. Payoffs: Paper Trail, and every card that is better when you know what comes next. Bridges: the window decides which card arrives at the right end of the next hand (Fixer's Edge), and which kinds you will hold for filing (Deduction's Hunch).

**Grifter (Lips).** Plan: make enemies hesitate, then punish them. Enablers: Sweet Talk, Stall for Time, Lie Detector, Press Badge. Payoffs: Cheap Shot hits every enemy whose intent is not an attack, which includes Stalled enemies, enemies that are Ducking or buffing, and any enemy a Grifter has talked down, without naming Stall. Bridges: Rattled feeds Bruiser; Stall buys the turns Legwork needs to set up; Fall Guy feeds Fixer.

**Fixer (Key).** Plan: arrange the edges of the hand and keep the right cards. Enablers: Slip, Lockpick and Fall Guy (Pocket), Card Index, Master Key. Payoffs: every Edge and Beside card; a Key card parked beside Lockpick is Fixer's own symbol paying it. Pocket cards drift to the left edge because new draws join on the right (rule 48), so Edge cards pay off Pocket without naming it. Bridges: Legwork's window sets the right edge; a Pocket card can hold a rare kind for next turn's filing, which feeds Deduction.

**Deduction (Book).** Plan: file three to five kinds every turn and turn the variety into damage, Block and Wilds. Enablers: two-symbol cards of mixed kinds, which every archetype prints, plus Corkboard and The Big Picture. Payoffs: Cross-Reference, Theory. Bridges: every off-home symbol in the pool is a Deduction enabler, so it splashes into any deck. Its foil is the owner's brain-to-any relic, Encyclopedia: Book symbols turned Wild stop counting as a kind, so its finder goes all-in on Book. The variety mechanism pulling against a relic that pushes one thing is the job the owner gave it.

**Drinking (any archetype).** Drinks are neutral commons and uncommons, stronger than plain energy (Rye Whiskey gives 2 energy for 0, where a non-drink energy card gives 1 and exhausts). The build-around lives in relics: Iron Liver moves the blackout, Lucky Coaster and Bartender's Tab add upside, Bootleg Still is the boss relic that forces the issue.

## 5. Content samples

Upgrades are in parentheses.

### 5.1 Starter deck (10 cards)

| Card | Copies | Type, cost | Text | Symbols |
|---|---|---|---|---|
| Jab | 3 | Attack, 1 | Deal 6 (9) damage. | Boot |
| Cover | 3 | Skill, 1 | Gain 5 (8) Block. | Key |
| Notebook | 1 | Skill, 1 | Scry 3 (4). | Book |
| Sweet Talk | 1 | Skill, 1 | Apply 2 (3) Weak. | Lips |
| Rough Up | 1 | Attack, 2 | Deal 10 (13) damage. Apply 2 Rattled. | Lips |
| Pocket Flask | 1 | Skill, 0 | Gain 1 energy. Drink. (Also draw 1 card.) | Glass |

Starters pay 5 to 6 per energy (spire-economy rec 4). Symbols: Boot 3, Key 3, Lips 2, Glass 1, Book 1, so the first rewards and the first scry matter.

### 5.2 Reward cards (25)

| # | Card | Rarity, archetype | Type, cost | Text | Symbols |
|---|---|---|---|---|---|
| 1 | Flurry | C, Bruiser | Attack, 1 | Deal 3 (4) damage 3 times. | Boot |
| 2 | Warm Up | C, Bruiser | Skill, 1 | Gain 1 (2) Grit. Draw 1 card. | Key, Book |
| 3 | Canvass | C, Legwork | Skill, 1 | Scry 3 (4). Draw 1 card. | Glass, Lips |
| 4 | Case the Joint | C, Legwork | Skill, 0 | Scry 2 (3). | Key, Book |
| 5 | Needle | C, Grifter | Attack, 1 | Deal 5 (7) damage. Apply 1 (2) Rattled. | Lips, Boot |
| 6 | Stall for Time | C, Grifter | Skill, 1 | Stall an enemy. (Also apply 1 Weak to it.) | Book |
| 7 | Slip | C, Fixer | Skill, 0 | Move a card in your hand to either end. Draw 1 (2) card. | Key |
| 8 | Inside Man | C, Fixer | Attack, 1 | Deal 7 (9) damage. Edge: deal 7 (9) more. | Boot, Book |
| 9 | Cross-Reference | C, Deduction | Attack, 1 | Deal 3 (4) damage for each different kind among the other cards in your hand. | Book, Lips |
| 10 | Rye Whiskey | C, neutral | Skill, 0 | Gain 2 energy. Drink. (Also draw 1 card.) | Lips |
| 11 | Lucky Break | C, neutral | Skill, 1 | Gain 4 (7) Block. | Wild, Wild |
| 12 | Haymaker | U, Bruiser | Attack, 2 | Deal 16 (20) damage. If it kills, gain 1 Grit. | Boot, Glass |
| 13 | Dutch Courage | U, Bruiser–drink | Attack, 1 | Deal 4 (6) damage, plus 4 for each Drunk you have. | Lips |
| 14 | Paper Trail | U, Legwork | Attack, 1 | Deal 3 (4) damage for each card in your known window. | Glass |
| 15 | Cheap Shot | U, Grifter | Attack, 1 | Deal 7 (10) damage to each enemy whose intent is not an attack. | Lips, Key |
| 16 | Lockpick | U, Fixer | Skill, 1 | Pocket. Gain 6 (9) Block. Beside Key: draw 2 cards. | Key, Lips |
| 17 | Fall Guy | U, Fixer–Grifter | Skill, 0 | Pocket. Edge: gain 1 energy and apply 4 (7) Marked to an enemy. | Key, Lips |
| 18 | Theory | U, Deduction | Skill, 1 | Gain 3 (4) Block for each point of Breadth. | Glass, Key |
| 19 | Bathtub Gin | U, neutral | Skill, 0 | Gain 3 energy. Drink 2. Exhaust. (No Exhaust.) | Wild |
| 20 | Bar Brawl | R, Bruiser | Attack, 2 | Deal 5 (7) damage to every enemy, twice. | Boot |
| 21 | Photographic Memory | R, Legwork | Habit, 2 (1) | Whenever you scry, scry 1 more. | Glass, Boot |
| 22 | Lie Detector | R, Grifter | Skill, 2 | Apply 2 (3) Weak and 2 (3) Rattled to every enemy. Exhaust. | Lips |
| 23 | Master Key | R, Fixer | Habit, 1 (0) | After you draw each turn, the leftmost card in your hand costs 0 this turn. | Key, Book |
| 24 | The Big Picture | R, Deduction | Habit, 1 (0) | Your filings gain their first Hunch Wild at 2 different kinds. | Book |
| 25 | Smoking Gun | R, Bruiser–Legwork | Attack, 1 | Double Duty. Deal 10 (14) damage. Exhaust. | Boot, Glass |

The 25 carry 1.6 symbols on average (target 1.5, dual-use rec 4). Strong cards carry one symbol and utility cards two. Wilds are 3 of 40 symbols here, under the 15% target, because most of the pool's Wilds sit on the 25 neutral cards, of which these samples show three.

### 5.3 Relics (10)

| Relic | Rarity | Text | Serves |
|---|---|---|---|
| Encyclopedia | Rare | Your Book symbols count as Wild. | The owner's brain-to-any relic |
| Brass Knuckles | Common | Start each encounter with 1 Grit. | Bruiser |
| Field Notebook | Common | At the start of each encounter, before your first draw, scry 3. | Legwork |
| Press Badge | Uncommon | Whenever you Stall an enemy, it also gets 1 Weak. | Grifter |
| Card Index | Common | The first card you play each turn from an end of your hand draws you 1 card. | Fixer |
| Corkboard | Uncommon | Each Hunch gives 1 more Wild. | Deduction |
| Lucky Coaster | Common | The first drink you play each encounter also draws 2 cards. | Drinking |
| Iron Liver | Uncommon | You black out at 7 Drunk instead of 5. | Drinking |
| Bartender's Tab | Rare | While you are Sloshed, each hit of your attacks deals 2 more damage. | Drinking upside |
| Bootleg Still | Boss | Gain 1 more energy each turn. After you draw each turn, Drink. | Boss energy relic (card-craft R7) |

### 5.4 Enemies (6)

| Enemy | Act, role | HP | Behaviour |
|---|---|---|---|
| Cellar Rat | 1, minion | 4 | Bites for 2 every turn. |
| Pickpocket | 1, normal | 12 | Always opens with Slash for 5, then alternates Duck (gains 6 Block) and Slash. If it is still standing when the case is cracked, you lose 10 gold. |
| Dock Heavy | 1, normal | 28 | Always opens with Wind Up (gains 2 Grit). Then alternates Haymaker for 8 and Shove for 5; Shove adds a Bruise (junk, Boot) to your draw pile. |
| Mickey Two-Times | 1, elite | 80 | Always opens with Call the Boys (a Pickpocket arrives). Then repeats Tommy Gun (4 damage 3 times), Pour a Round (every enemy gains 6 Block and 1 Grit), and Call the Boys, in that order. Locks one step of his case. |
| Union Enforcer | 2, normal | 52 | Always opens with Club for 12. After that it Clubs about 60% of turns and Intimidates (you get 2 Weak) about 40%, never Intimidating twice in a row. |
| Cult Acolyte | 3, normal | 44 | Chants on odd turns (every enemy gains 2 Grit) and Strikes for 9 on even turns. When it dies, every other enemy loses all its Grit. |

The Pickpocket's gold clause gives a reason to kill without paying for kills, so rule 35 still holds: the loss is avoided, never farmed.

### 5.5 Encounters (3)

**The Tenement Fire** (Act 1, investigative, ends on Case). Lead hint: "Smoke over Delancey Street. A boy is still inside." Hint symbols Key and Boot. No enemies. Clock: smoke deals 2 damage in the first enemy phase and 1 more in each one after.

| Step | Name | Asks for |
|---|---|---|
| 1 | Find the boy | 2 Glass or Lips |
| 2 | The jammed door | 2 Key or Boot |
| 3 | Out the window | 2 Boot or Key |

Cracked on turn 3, it costs 2 + 3 = 5 HP before Block. Each Cover played blocks a turn of smoke but files no Key, so the timer keeps play against filing a live choice.

**Shakedown at Pier 9** (Act 1, combat, ends on Either). Hint: "The man she owes drinks at the docks with two friends." Hint symbols Boot and Lips. Dock Heavy and 2 Pickpockets, 52 HP, no reinforcements.

| Step | Name | Asks for |
|---|---|---|
| 1 | Lean on the lookout | 2 Boot or Lips |
| 2 | Take down the Heavy | Objective: defeat the Dock Heavy |

Cracking it opens the follow-up lead "The warehouse ledger", but the Pickpockets flee and each one standing costs 10 gold. Killing all three pays nothing extra and opens no follow-up.

**Mickey's Speakeasy** (Act 1, elite, ends on Case). Hint: "Elite. Mickey Two-Times keeps the books in a back room." Hint symbols Key and Glass. Mickey; his Call the Boys brings Pickpockets. Deadline turn 6, after which Call the Boys brings two.

| Step | Name | Asks for |
|---|---|---|
| 1 | Past the doorman | 2 Lips or Key |
| 2 | Find the back room | 2 Glass |
| 3 | Open the safe | 2 Key or Book, locked by Mickey |
| 4 | Read the ledger | 2 Book or Glass |

8 symbols and an 80-HP elite who must die before step 3 moves: the owner's "defeat the elite and also resolve the symbols" as one track.

## 6. Paper playtest: the maid in the wine cellar

**The encounter** (Act 1 normal, ends on Case). Three Cellar Rats; 1 to 2 more arrive each turn. The track, as the owner wrote it:

| Step | Name | Asks for |
|---|---|---|
| 1 | Talk to her | 1 Lips |
| 2 | Find the bottle | 2 Glass or Book |
| 3 | The locked door | 2 Key |
| 4 | Get her out | 1 Boot or Lips |

**Setup.** The starter deck, 70 HP. Stated shuffle, top first: Jab, Cover, Jab, Sweet Talk, Rough Up, Notebook, Cover, Pocket Flask, Jab, Cover. Stated reinforcement rolls: 1, 2, 1. Rats A, B and C each show Bite 2, so 6 is incoming. The track shows 1 rat arriving.

**Turn 1.** Hand, left to right: Jab, Cover, Jab, Sweet Talk, Rough Up. 3 energy.

- (a) Jab A, Jab B, play Cover; file Sweet Talk and Rough Up (Lips, Lips). Step 1 finishes; the second Lips fits no step and is lost (rule 22). Rat C's 2 hits 5 Block. Damage 0.
- (b) Rough Up A, Jab B; file Cover and Sweet Talk. Step 1 finishes and the Key is lost (step 2 is current, rule 16). Damage 2. Worse than (a).
- (c) Play nothing; file all five (Boot, Key, Boot, Lips, Lips). Three kinds give a Hunch (rule 19). Lips finishes step 1, the Wild plus three leftovers substituted (rule 20) finish step 2, and the Key puts step 3 at 1 of 2. Damage 6.
- (d) Jab A, play Cover; file Jab, Sweet Talk and Rough Up. Two kinds, no Hunch, two leftovers, no substitution. Step 1 only. Damage 0, but one rat fewer dead than in (a). Dominated.

The real choice is (a) against (c): 1.5 more steps for 6 HP, 8.6% of max HP, more than the whole Act 1 band. A rat turn costs about 2 to 4 HP, so (c) is worth it only if it saves two turns. I take (a). End of turn: filing, no crack, rat C bites into Block, rat D arrives. The track shows 2.

**Turn 2.** Draw: Notebook, Cover, Pocket Flask, Jab, Cover. The draw pile is now empty. Rats C and D show Bite 2. Step 2 is current.

- (a) Jab C, Cover, Cover; file Notebook and Pocket Flask (Book, Glass). Step 2 finishes. Two kinds, no Hunch. Damage 0.
- (b) Jab C, Cover; file Notebook, Pocket Flask and the second Cover (Book, Glass, Key). Three kinds give a Hunch: Book and Glass finish step 2, and Key plus the Wild finish step 3. Rat D's 2 hits 5 Block. Damage 0, with 1 energy left unspent.
- (c) Drink the Flask (Drunk 1, 4 energy), Jab C, Cover, Cover, Notebook. The scry finds an empty draw pile and reveals nothing (rule 45). Nothing is filed; the Glass the case needed went into energy. Bad.

(b) beats (a) by a whole step at no cost. This is the turn the design is for: the best line leaves energy on the table to keep a third kind for the filing, and the drink's energy competes with its own symbol. End of turn: no crack, rat D bites into Block, rats E and F arrive. The track shows 1.

**Turn 3.** The discard pile is shuffled into a new draw pile (rule 11). Stated draw: Sweet Talk, Jab, Cover, Rough Up, Jab. Rats D, E and F show 6. Step 4 needs one Boot or Lips, and four of the five cards carry one. Whatever I play, the filing cracks the case and the rats never act (rule 29). Result: 3 turns, 0 HP lost, 10 to 20 gold and a card. That is the measured median length for an Act 1 fight (C7) and under the 3 to 8% damage band, because this shuffle delivered both Glass and Book cards together.

**What the playtest changed.**

1. *Broken: the case fell in one turn.* My first starter carried 13 symbols: Notebook had Glass and Book, Sweet Talk two Lips, Rough Up Boot and Lips. On the hand Jab, Cover, Notebook, Sweet Talk, Cover, playing Jab and filing the rest gave Key, Glass, Book, Lips, Lips, Key and a Hunch Wild, which finished all four steps before a rat bit. I cut every starter to one symbol (10 in all, section 3.1), as Arnak's Fear card carries a single boot (dual-use F5). The same hand now finishes 3 steps and cracks on turn 2. That is the best hand in the deck, not the median, and simulation must confirm the median of 3 turns.
2. *Silent: a scry into an empty draw pile.* Turn 2 option (c) asked what happens. Rule 45 now says.
3. *Dull: turn 3 is forced.* With 5 of 10 starters carrying Boot or Lips, a 5-card hand misses the last step 1 time in 252. I kept the owner's last step as written, since one forced closing turn is Spire's lethal turn, and added the authoring lint in 2.4 (a last step needs 2 symbols or an objective) for every other case. The forced-turn share is measured by auto-balance rec 8's turn classes, which allow forced plus clear turns up to 50%.

## 7. Operation vocabulary

Every sample above is expressible in these typed operations; none needs a `custom` op (C10).

- **Card ops:** `damage{amount, target, times}`, `block{amount}`, `draw{n}`, `scry{n}`, `gainEnergy{n}`, `drink{n}`, `applyStatus{status, n, target}` (Grit, Weak, Rattled, Marked, Stalled), `moveCard{choice, to: left|right}`, `addToFiling{symbols}`.
- **Keywords:** `exhaust`, `pocket`, `doubleDuty`, `habit`, `junk`, `edge{ops}`.
- **Conditions:** `atEdge`, `killedTarget`, `sloshed`, `intentIsAttack`, `firstThisTurn`, `firstThisEncounter`.
- **Amounts:** constant, or `base + per × count`, where count is `drunk`, `windowSize`, `breadth` or `kindsInHand{excludeSelf}`.
- **Targets:** `chosenEnemy`, `everyEnemy`, `everyEnemyWhere{condition}`, `self`, `leftmostInHand`.
- **Hooks for relics and Habits:** `encounterStart{beforeDraw}`, `turnStart`, `afterDraw`, `onScry`, `onDrink`, `onStall`, `onPlayFromEdge`.
- **Rule modifiers:** `costSet{selector, value, duration}`, `symbolCountsAs{kind, Wild}`, `hunchThreshold{n}`, `hunchBonus{n}`, `blackoutAt{n}`, `scryBonus{n}`, `hitBonus{n, condition}`, `energyPerTurn{n}`.
- **Enemy ops:** `attack{amount, times}`, `gainBlock{amount, who}`, `applyStatus{status, n, who}`, `addJunk{card, pile}`, `summon{enemy, n}`, `onDeath{ops}`, `onCrackStanding{loseGold}`. Patterns: `opener`, `cycle`, `alternate`, `weighted{noRepeat}`, each roll keyed by encounter, enemy and turn (C11).
- **Encounter data:** `steps[{kinds, count} | {objective} , lockedBy?]`, `end: case | either`, `schedule{enemy, range, deadline}`, `clock{start, rise}`, `followUps`, `hintSymbols` (computed from the steps, rule 61).

## 8. Risks

1. **Play-or-file collapses into a habit.** If filing the whole hand is usually best near the end, or never best, the defining choice is dead. Measurement: for each T2 decision, the value gap between the best plan that files at most one card and the best that files three or more; close turns should be 20 to 50% (auto-balance rec 8). Per card, flag any card filed in over 90% or under 5% of draws (dual-use rec 13).
2. **Five kinds screw focused decks.** Five symbol kinds is more than any precedent (dual-use risks). Measurement: with archetype-forced bots, the share of turns with zero case progress, turns to crack against the section 3.2 tables, and the case-against-kill share in Either encounters. A zero-progress share above about 25% **[J]** for any archetype calls for more Wilds before any other change.
3. **Drunk is dead or dominant.** Measurement: signature counters that self-play must move (hyperdraft-lessons rec 2): Sloshed turns per encounter and blackouts per run, split by archetype bot, plus drink pick rates. The design predicts Bruiser and Grifter bots spend more turns Sloshed than Fixer and Legwork bots. If the shares match, the penalty does not tell decks apart; if drinks are auto-picks under every bot (C6), the blackout is too soft.
