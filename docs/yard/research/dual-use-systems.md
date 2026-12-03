# Dual-use cards and two-front encounters

Research brief for the YARD design bible, 2026-12-02.

Tags: **(S)** sourced, with the URL inline. **(D)** my own count over the public card data at the cited URL. **(I)** inferred from sourced material. **(J)** my own judgment. Working notes and the raw outputs of the counts and simulation are in `docs/yard/research/notes/dual-use-systems.notes.md`.

## Findings

### F1. Arkham Horror: The Card Game commits cards for icons

- (S) The testing investigator may commit any number of cards from hand that carry an icon matching the tested skill or a wild icon, and gets +1 for each such icon. Each other investigator at the same location may commit one card. A card with no matching icon cannot be committed. All committed cards are discarded after the test (ST.2, ST.8). https://arkhamdb.com/rules
- (S) The act deck advances when the group spends the clue value printed on the act, which is either flat or per investigator. In each Mythos phase, 1 doom goes on the agenda. The agenda advances when the doom in play reaches its threshold. Each investigator then draws one encounter card. https://arkhamdb.com/rules
- (D) Over 1,515 deduplicated player cards: the mean is 1.68 icons per card, 10.5% of cards have no icons, and 24.6% carry at least one wild. Wilds are 18.5% of all icons. Icon count does not track cost: assets and events average 1.6 to 1.9 icons at every cost from 0 to 5+. Four of the five classes put 36 to 43% of their icons on their home skill (Seeker 43% intellect, Guardian 37% combat, Mystic 38% willpower, Rogue 36% agility). Survivor has no home skill: its largest share is 25% agility, and the rest are 16 to 21% each. Neutral cards are 39% wild. https://arkhamdb.com/api/public/cards/?encounter=0
- (D) The data has 119 encounter sets with both agendas and acts. They are mostly scenarios, but they include one Return-to set and the two Labyrinths of Lunacy group modes. The median set has 3 agenda cards and 3 act cards. Some of those cards are alternate versions of one stage, such as "(v. I)" and "(v. II)". By the highest stage number, the median scenario has 2 act stages (mean 2.4, and 3 is the most common count at 44 of 119) and 3 agenda stages (mean 2.6). The median agenda threshold is 6 doom. The median total doom across a scenario is 17 when every agenda card counts, or 16 with one card per stage. Only 98 of 344 act cards (28%) print a clue threshold, with a median of 2 per investigator. About 70% print none. Nearly all of those (236 of 241) carry a written Objective, such as defeating an enemy, and 67 also let players spend clues through card abilities. https://arkhamdb.com/api/public/cards/?encounter=1
- (I) Icons give almost every card (89.5%) a floor value, and taking it spends the card's effect. That is the tension. I found no designer statement on how Arkham prices icons.

### F2. Marvel Champions pays costs by discarding cards

- (S) A cost is paid by discarding cards from hand. Each resource icon gives one resource of its type, and a wild icon gives any type. Resources beyond the cost are lost. At the end of the player phase a player may discard any number of cards, then draws up to hand size. https://rulespal.com/marvel-champions/reference
- (S) Each villain phase adds threat to the main scheme equal to its acceleration plus any acceleration icons. The villain activates once per player, attacking a hero-form player and scheming against an alter-ego. Each player is dealt one encounter card. Completing the final scheme stage wins for the villain. While a crisis icon is in play, main-scheme threat cannot be removed. Players win by defeating the villain's final stage. https://rulespal.com/marvel-champions/reference
- (D) Of 1,554 player cards, 97.2% carry exactly one resource icon, and the share does not change with cost. Wild resources are 12% of all icons. That count leaves out 103 campaign-mode cards, such as the Hydra Campaign upgrades and The Market. With them included, 95.3% carry one icon and wilds are 15.3%. The card data lists 66 main-scheme stages twice, once as a merged card and once as its B side. Without those duplicates, acceleration is 1 on 109 of 122 stages (the brief first said 170 of 188, which counted the duplicates). Solo, acceleration alone completes a stage in a median of 7 rounds. A villain's scheme deck most often has 1 or 2 such stages. https://marvelcdb.com/api/public/cards/, https://marvelcdb.com/api/public/cards/?encounter=1
- (S) A critic argues that discard-to-pay prevents dead cards: "what you can't play now can always be discarded in favour of others". https://jboger.substack.com/p/marvelchamp
- (I) In Marvel the scheme is a loss timer, not the win track. YARD's case track is the win track, so it sits closer to Arkham's act deck.

### F3. Lord of the Rings LCG: questing exhausts the characters that fight

- (S) Players commit characters to the quest by exhausting them. Then the encounter deck reveals one card per player. Total willpower is compared with the threat in the staging area. A surplus becomes progress tokens. A deficit raises each player's threat by the difference. Threat also rises by 1 every round, and a player at 50 is eliminated. https://gamers-hq.de/media/pdf/14/87/bf/mec101_core_set_rules_reference_v10c-compressed.pdf
- (I) Players commit before the reveal, under uncertainty. A failed quest feeds the clock and compounds a bad round.

### F4. Elder Sign: ordered symbol tasks, the closest analog

- (S) An adventure card lists tasks made of symbols. If the card shows an arrow, its tasks must be completed in order from top to bottom. Each roll completes at most one task. After a failed roll the player discards one die and rerolls the rest, and losing the last die fails the adventure. "Focus" sets one die aside after a failed roll for "a later roll this turn". Unused focused dice return to the pool at the end of the turn, and a player can focus only once per turn. The red die has a wildcard face that counts as any result. A monster placed on a card adds a task. A clock advances 3 hours per turn and triggers an event at midnight. https://rulespal.com/elder-sign/rulebook
- (I) Failure costs one die at a time, not the whole attempt.

### F5. Pitch, travel and sideways play

- (S) Flesh and Blood: pitched cards go to the bottom of the deck in any order the player chooses, and the order is hidden (4.4.3c). Resource points are lost at end of turn (4.4.3e), so surplus from one pitch can pay a later cost in the same turn. https://rules.fabtcg.com/en/cr/04-game-structure/ Head Jab (Red) costs 0, pitches for 1 and has power 3. Head Jab (Blue) costs 0, pitches for 3 and has power 1. https://www.tcgstacked.com/fleshandblood/card/WTR098, https://www.tcgstacked.com/fleshandblood/card/WTR100
- (I) In that cycle, pitch plus power stays at 4. Head Jab (Yellow) pitches for 2 with power 2. https://www.tcgstacked.com/fleshandblood/card/WTR099 The card's effect and its resource value are priced against each other.
- (S) Lost Ruins of Arnak: a card is spent for its travel value or played for its effect, "Not both." A higher travel icon pays a lower cost. The plane pays for anything, and two coins buy a plane. Extra travel is wasted. The starting Fear cards, which are junk, carry a boot. https://rulespal.com/lost-ruins-of-arnak/rulebook
- (S) Race for the Galaxy: a card is a tableau card, one unit of money, or a good. https://rulespal.com/race-for-the-galaxy/rulebook
- (S) Mage Knight: any non-Wound card can be played sideways for 1 Move, Influence, Attack or Block. Wounds sit in hand and cannot be played. https://rulespal.com/mage-knight/rulebook Dale Yu, in the second-opinion section of Andrea Ligabue's review: "The number of decisions each turn is huge given your hand size." His group's first three-player game, learning the rules on the basic scenario, took almost 5 hours. https://opinionatedgamers.com/2012/04/25/mage-knight-review/

### F6. Gloomhaven: cards as the clock

- (S) Each round a player uses the top action of one card and the bottom action of another. Any card can stand in for a default Attack 2 or Move 2. Every rest loses a card for good. A player is exhausted when they cannot play two cards or rest. Damage can be negated by losing a card. https://rulespal.com/gloomhaven/rulebook A critic calls time "an emergent property of the decks." https://giantbrain.co.uk/2022/03/09/gloomhaven-in-focus/?amp=1

### F7. Separate decks and win tracks that are not damage

- (S) Griftlands keeps separate battle and negotiation decks. Losing a battle ends the run. Negotiating before a fight can weaken opponents. https://www.vice.com/en/article/griftlands-is-a-delightfully-seedy-and-accessible-deck-builder I could not find Klei's reasons for the split. A Klei forum thread titled "the game is too biased towards negotiations" returned 403, and review pages were truncated.
- (S) In Signs of the Sojourner, matching symbols between cards advances a conversation. Fatigue cards "have no matching symbols", force mismatches, and are picked up on long journeys. The developers (Echodog's designer, artist and programmer, in a joint answer): "you aren't winning or losing conversations." https://www.gamedeveloper.com/design/creating-conversations-from-card-game-mechanics-in-i-signs-of-the-sojourner-i-, https://saturshot.substack.com/p/innovating-junk-cards-in-signs-of
- (S) Fights in Tight Spaces ties room rewards to bonus objectives such as "picking up briefcases to protecting innocents to taking limited damage" (secondary guide). https://bigbossbattle.com/?p=75250 I could not read primary rules for its objectives.

### F8. Detective design: never single-gate a conclusion

- (S) "For any conclusion you want the PCs to make, include at least three clues." Players "will probably miss the first; ignore the second; and misinterpret the third." https://thealexandrian.net/wordpress/1118/roleplaying-games/three-clue-rule

### F9. Symbol-screw simulation (own model)

- (J) The model is a 20-card deck with one symbol per card over 5 types, and a 5-card hand. A step must be paid within one turn. With 4 cards per type, a step needing 2 of one type is payable 25% of the time. A step accepting either of 2 types is payable 69% of the time. At 3 of one type, the rates fall to 3% and 30%. When 25% of cards are wild, they rise to 69% and 90% for 2 symbols. A deck with 40% boots pays 2 of a single non-boot type 14% of the time. A rule that 3 symbols of any type count as 1 lifts the single-type 2-symbol step to 72%, at a mean of 3.3 of 5 cards spent. A 2:1 version always pays steps of 2 or fewer.

## What this means for YARD

### The case track for the noir game

1. **Steps.** (J, from F1) A standard investigation encounter should have 3 steps of about 2 symbols each, 5 to 7 symbols in all. A combat-led encounter should have 1 or 2 steps. An elite should have 3 or 4 steps plus the elite. The owner's maid example (4 steps, 6 symbols) sits at the top of the standard band. Arkham supports these sizes loosely. Its scenarios run 1 to 4 act stages, most often 3 (median 2). The 28% of acts that print a clue threshold ask a median of 2 clues per investigator, and each clue costs a successful test, not one icon. So 3 steps is a full Arkham-length case, and the 1 or 2 steps of a combat-led encounter match Arkham's shorter scenarios.
2. **Mix step types.** (I, from F1) About 70% of Arkham's acts print no clue threshold. Up to a third of YARD steps can be "defeat this enemy," "survive 2 turns," or "protect the witness," so a combat deck can move the case too.
3. **Two accepted symbols per step by default.** (D/J, from F9) A step accepting either of 2 symbols should be the norm, as the owner's "investigation or knowledge" step already is. Single-symbol steps should be capped at 2 symbols. Progress persists on the current step across turns. The simulation shows a single-symbol, 2-symbol step paid in one turn fails 75% of the time.
4. **Price symbols against the effect, not the cost.** (I, from F1, F2, F5) 1 symbol is the baseline, and the pool should average about 1.5 (Marvel 1.0, Arkham 1.68). Within a card family, effect strength plus symbol count should stay roughly constant, as in Flesh and Blood's Head Jab cycle. A strong card carries 1 symbol and a weak utility card carries 2 or 3. Starter and junk cards carry symbols so they are never dead (Arnak's Fear cards carry a boot).
5. **Archetype symbol share.** (D/J, from F1) Each archetype's cards should put about 40% of their symbols on its home symbol and spread the rest across the other four. Four of Arkham's five classes do this. Its fifth, Survivor, spreads its icons flat (25% at most), so one generalist archetype with no home symbol also has precedent. Neutral cards should lean wild. This gives a themed deck the symbol balance the owner asked for, and the brain-to-any relic is what lets a player break it.
6. **Wilds and substitution.** (D/J, from F1, F5, F8, F9) About 15% of symbols should be wild, between Marvel's 12% (15% with campaign cards) and Arkham's 18.5%. Any 3 symbols pay for 1 of any type. That keeps every step reachable (the Three Clue Rule) without making off-type symbols free, as 2:1 would. Relics improve the rate or convert one symbol into any, like Arnak's plane.
7. **Spent cards.** (I/J, from F1, F2, F5) A spent card goes to the discard pile, the same as a played card, and does not exhaust. Symbols beyond what the current step needs are lost, as in Marvel and Arnak. Flesh and Blood is the softer precedent: surplus resource points pay later costs in the same turn and are lost only at end of turn (4.4.3e). Letting surplus roll onto the next step within the turn is the middle option to test. A preparation archetype can put spent cards on the draw pile in an order the player picks. That follows Flesh and Blood's 4.4.3c and fits the stacking-scry theme.
8. **Keep one card.** (I/J, from F1, F2, F4) The hands kept between rounds in Arkham and Marvel let a player save a symbol for a later turn. Elder Sign's focus is narrower: it saves one die only until the end of the current turn. Test a one-card "pocket" that carries across turns against Spire's full discard in simulation before choosing.
9. **Pressure.** (J, from F1 to F3) Encounters should target 5 to 7 turns to crack. That is a choice, not a match to the analogs. Arkham's 6 doom and Marvel's 7 solo rounds each time one stage of the clock, the point where an Arkham agenda advances. A whole Arkham scenario allows a median of 16 to 17 doom across its agendas. So 5 to 7 turns compresses a whole Arkham-length case into one agenda's span, and it fits YARD's short, Spire-length fights. Reinforcements should arrive at about one per turn, telegraphed as intents. That matches the one-encounter-card-per-player-per-round rule shared by Arkham, Lord of the Rings and Marvel in solo play. Past a soft deadline, enemies should arrive faster or hit harder in Arkham-style agenda steps, without ending the encounter. Skip Lord of the Rings' rule that a shortfall feeds the clock; with persistent health that loop is harsh.
10. **Elites, timers and bonuses.** (I, from F2, F4, F7) An elite either adds its own step, as Elder Sign's monsters do, or locks the current step while it lives, as Marvel's crisis icon does. A timer encounter has no enemies and deals damage every turn, a direct version of Lord of the Rings' +1 threat per round. A bonus reward for cracking a case within N turns follows Fights in Tight Spaces' bonus objectives, tuned by simulation.
11. **Premium "both" cards.** (J, from F5) Arnak forbids doing both. Keep both-cards to about 5% of the pool, rare, and exhausting on use.

### For the harness

12. **Case track as data.** (J) Each step records its accepted symbol sets, count, kind (symbols or objective) and any lock. Each encounter records its pressure schedule. Elder Sign's tasks and Arkham's acts both fit.
13. **Dual-use evals.** (J, from F5, F7) Track how often each card is spent versus played. Flag a card spent over 90% of the time (a battery) or under 5% (its symbols never matter). Track how often a turn allows zero progress on the case (symbol screw), turns-to-crack against the target band, and the share of encounters won by the case versus by kills where both are allowed. Use legal actions per decision as a stand-in for analysis paralysis (see Mage Knight).
14. **A lint for reachability.** (J, from F8) Every step must be payable by at least two routes: a second symbol, substitution, or an objective. Tier 0 should prove every encounter can be completed with the starter deck.

## Risks and unknowns

- (S/D) Five symbol types is more than any precedent here: Marvel has 3 plus wild, Arkham 4 plus wild, Arnak 4. Symbol screw grows with the number of types, so recommendations 3, 5 and 6 carry more weight than they would elsewhere.
- (S) I found no designer statement on how Arkham or Marvel price icons. Recommendation 4 rests on card data, and the deduplication may count some reprints or Return-to cards twice. The Marvel encounter data did list 66 main-scheme stages twice; F2 now counts them once.
- (S) Unverified: Griftlands' reasons for two decks, Fights in Tight Spaces' objective rules, and whether Trials of Fire converts cards into a resource (its developer interview returned 403).
- (J) The F9 model is crude (one symbol per card, one-turn payment, no draw effects). Tier 1 bots must supply the real numbers.
- (I) In a deckbuilder the bigger cost of dual use may come at drafting: a symbol-heavy deck may crack cases and then lose fights. I found no shipped roguelike that measured this. Ace Detective is a noir deckbuilder demo that publishes no rules. Its page does not describe its win paths. A player's comment mentions "two different ways of winning", beating the enemy or sleuthing them. https://toccuma.itch.io/acedetective
- (J) A model player's analysis paralysis is not a human's. Legal-action counts are only a proxy until the review-stop-two playtest.

## Verification

An adversarial check on 2026-12-02. I opened every cited rules page and re-ran every count from fresh API pulls, using my own scripts and not the author's. The simulation was re-derived by exact enumeration of all 15,504 five-card hands.

Confirmed against the source:

- Arkham rules (ST.2, ST.8, Mythos 1.2 to 1.4, act and agenda advance), arkhamdb.com/rules. The testing investigator commits any number of cards with a matching or wild icon at +1 per icon. Each other investigator at the location commits one card. Committed cards are discarded. 1 doom is placed per Mythos phase. Each investigator draws 1 encounter card.
- Arkham player-card counts, exactly: n = 1,515, mean 1.68, 10.5% iconless, 24.6% with a wild, wilds 18.5% of icons (469 of 2,539), flat by cost (1.63 to 1.94), Seeker, Guardian, Mystic and Rogue home shares, and neutral 39% wild.
- Arkham scenario counts, exactly as literal card counts: 119 sets, median 3 agenda and 3 act cards, median 6 doom, median total 17, and 98 of 344 acts (28%) with a clue threshold, median 2 per investigator (95 of the 98 are per investigator).
- Marvel rules, rulespal.com/marvel-champions/reference. Cards are discarded to pay. Each icon generates one resource. Surplus is "lost after paying that cost". Players discard any number at the end of the phase, then draw up to hand size. Threat equals acceleration plus icons and tokens. The villain activates once per player. One encounter card per player, plus hazards. Crisis stops threat removal. The win and loss conditions match.
- Marvel player-card counts, exactly, with the author's filter: 1,554 cards, 97.2% with one icon, wild 12.0% (187 of 1,562), flat by cost. Solo stage median of 7 rounds.
- Elder Sign: order arrow, one task per roll, discard a die per failed roll, last die fails the adventure, red-die wildcard, monsters adding tasks, and the 3-hour clock.
- Flesh and Blood: Head Jab Red (cost 0, pitch 1, power 3), Yellow (0, 2, 2) and Blue (0, 3, 1). Rules 4.4.3c (bottom of deck, any order, hidden) and 4.4.3e (resource points lost at end of turn).
- Arnak: "Not both" appears verbatim. A higher travel value pays, the plane pays anything, two coins buy a plane, surplus is wasted, and the Fear card pays a boot. There are four travel icons.
- Three Clue Rule: both quotations are verbatim.
- F9 simulation, exactly: 72/25/3% and 95/69/30% (even deck), 90% and 60% (two types with wilds), 14% and 48% (40% boots), 3:1 at 71.8% for 3.31 cards, and 2:1 at 100% for k of 2 or less.
- Secondary claims: LOTR quest and threat rules (rules reference PDF 3.2 to 3.4, 7.3, and the threat elimination level), Gloomhaven, Race for the Galaxy, Mage Knight sideways play, the Boger, Giant Brain, Vice and bigbossbattle quotes, and the Signs of the Sojourner fatigue rules.

Corrected:

- F1: "each class" puts 36 to 43% on its home skill was true of four classes. Survivor is flat at 25% at most. Recommendation 5 now says so.
- F1: "median 3 act cards" counts alternate versions of one stage. The median by stage is 2 act stages (most often 3) and 3 agenda stages. Recommendation 1 no longer cites "a median of 3 acts and 2 clues per act". The 2 clues are per investigator, on 28% of acts.
- F2: "170 of 188 main-scheme stages" double-counted 66 stages. The corrected figure is 109 of 122, and the 7-round median is unchanged. The 1,554 figure excludes 103 campaign cards, which F2 now states, along with the figures that include them.
- F4 and recommendation 8: Elder Sign's focus holds a die only "on a later roll this turn", not across turns.
- F5 and recommendation 7: Flesh and Blood keeps surplus resources until end of turn. It is not a precedent for losing surplus immediately.
- Recommendation 9: 6 doom and 7 rounds are per-stage clocks. A whole Arkham scenario runs 16 to 17 doom. The 5-to-7-turn target is now marked as judgment.
- F5: the Mage Knight quote is Dale Yu's second opinion, about a first game played while learning the rules. F7: the Sojourner quote is a joint answer from the three developers, not the designer alone. F9: the wild single-type rate is 69%, not 70%. Risks: Ace Detective's two win paths come from a player comment, not the developer.

Unverifiable (left marked as unverified above): Klei's reasons for Griftlands' two decks, Fights in Tight Spaces' primary objective rules, Trials of Fire's card-to-resource rule, and the absence claims (no designer statement on Arkham or Marvel icon pricing, and no roguelike that measured dual-use drafting cost).
