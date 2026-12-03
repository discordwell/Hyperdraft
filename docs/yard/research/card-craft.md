# Card and relic design craft: synergy without sameness

Research brief for the YARD design bible, 2026-12-02. Every statement carries a tag. **[S]** means a cited source says it. **[S2]** means the source is secondary: a summary, a strategy guide, or a commenter. **[I]** means I inferred it from sources. **[J]** means it is my own judgment.

## Findings

### Implicit synergy, enablers and payoffs

1. Rosewater names two kinds of synergy. Natural synergy is "when the individual components of a set naturally overlap", and it needs nothing but the mechanics themselves. Linked synergy joins two mechanics through a third thing, such as madness and delirium through discard. It "requires more infrastructure": the linking cards have to be included and documented "so that development would keep the necessary pieces" ([Chasing Shadows 2](https://magic.wizards.com/en/news/making-magic/chasing-shadows-part-2-2016-03-21)) [S]. Twin Strike ("Deal 5 damage twice.") with Strength is natural synergy. Heavy Blade ("Strength affects this card 3 times.") is the explicit version ([wiki](https://slaythespire.wiki.gg/wiki/Ironclad_Cards)) [S text, I classification].
2. Linear mechanics "require more support from the design" than modular ones. Theros Beyond Death spent 13 cards on constellation (5 common/5 uncommon/3 rare), 22 on devotion (3/11/2 plus 6 mythic) and 23 on escape (9/6/3 plus 5 mythic). Devotion leaned on uncommons "to help get the as-fan up" ([N&B 12.1](https://magic.wizards.com/en/news/making-magic/nuts-bolts-12-part-1-limited-mechanics-2020-03-09)) [S].
3. Each two-color Magic archetype gets at least six support cards. Two are monocolor commons and two are monocolor uncommons. Two are multicolor: an enabler and "a strong payoff". The second multicolor card is new with Play Boosters, which raised the count from one to two ([N&B 16](https://magic.wizards.com/en/news/making-magic/nuts-and-bolts-16-play-boosters)) [S]. One theme fills one to three archetypes. Speed is "the most common way" to set them apart, so three archetypes on one theme tend to be aggro, midrange and control. A set has about three major themes and ten archetypes ([N&B 12.2](https://magic.wizards.com/en/news/making-magic/nuts-bolts-12-part-2-limited-themes-2020-03-16)) [S].
4. The Ironclad has 75 cards: 3 basic, 20 common, 36 uncommon, 16 rare ([wiki](https://slaythespire.wiki.gg/wiki/Ironclad_Cards)) [S]. The wiki's Poison page lists 10 cards that apply or reward poison, 9 Silent and 1 colorless (Sadistic Nature), and 3 relics that apply it (Snecko Skull, The Specimen, Twisted Funnel) ([Poison](https://slaythespire.wiki.gg/wiki/Poison)) [S]. Calling these 13 the poison archetype is my grouping [I]. Card rewards roll 60/37/3 percent common/uncommon/rare after normal fights and 50/40/10 after elites. The rare chance starts 5 points down, climbs 1 point with each common rolled, and drops back when a rare is rolled ([Cards](https://slaythespire.wiki.gg/wiki/Cards)) [S].
5. Monster Train pairs a primary clan with a supporting clan, and the player gets "access to all cards from both". There are 5 clans and more than 220 cards ([Steam](https://store.steampowered.com/app/1102190/Monster_Train/)) [S]. The game gets overlap by pairing two small pools [I].
6. Sam Stoddard, who designed Marvel Snap's Draft mode, said 12-card decks need few enablers, and he worried about "three picks in, you see no more Move cards" ([interview](https://www.fourthlocation.com/designing-draft/)) [S]. One guide claims "The way the mode works is to give you more enablers if you have payoffs and vice versa" ([guide](https://www.fourthlocation.com/advanced-draft-strategy-guide/)). The guide cites no developer for it, and no developer has confirmed it [S2, unverified].

### Pick-rate health and auto-picks

7. Mega Crit watched pick rate (too low and a card is "basically not a card in our game") and how often a card appears in winning decks (too high and, in the article's paraphrase of Giovannetti, you know that card is overpowered). A buff let Dual Wield "go infinite". "Going infinite is the number one thing we try to make really rare." The team built archetypes "in batches" and scrapped whole ones. Its tracking grew from 3 graphs to at least 90 ([Game Developer](https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)) [S].
8. A summary of the same GDC talk adds three points ([summary](https://summ-www.pages.dev/en-GB/summary/slay-the-spire-metrics-driven-design)) [S2; the summary says this, but the talk itself is unverified]. The goal was for each card to be "reasonable to take a certain percentage of the time", not for all cards to be equal. Madness looked overrepresented in wins only because players got it late in Act 3. The Corruption plus Dead Branch combo stayed because it is rare and has to be sought out.
9. Giovannetti designed enemies so "there would not just be a single dominant strategy" ([IGF](https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)) [S]. One example is Gremlin Nob, who gains Strength whenever you play a Skill ([wiki](https://slaythespire.wiki.gg/wiki/Gremlin_Nob)) [S].
10. Monster Train tracked pick rates, win rate for each clan pairing, and median health lost per battle. Mark Cooke said that data is "hard to interpret" in depth but quickly shows "a card is never picked" ([Film Stories](https://filmstories.co.uk/gaming/monster-train-literally-a-train-full-of-monsters/)) [S].
11. Hearthstone Arena works on what it offers, not on card text: "We achieve this balance by tuning the weights associated with each card" ([Insights](https://hearthstone.blizzard.com/en-us/news/21792955), [Science](https://hearthstone.blizzard.com/en-us/blog/22788308)) [S].
    - Cards sit in buckets by win rate; the top bucket started above 53%. Popular cards move up a bucket, and rarely picked cards move down.
    - Each pick offers three cards from one bucket.
    - Each card's weight is multiplied by a value between 0.7 and 1.3. This is a micro-adjustment to bring the classes' win rates close together, not a pick-rate control.
    - The stated goal is "improving variety, and providing players with greater agency to make more interesting decisions".
12. A StarCityGames article on 17lands, not 17lands itself, warns that win rate when drawn "slightly emphasizes cards that are good in long games, particularly expensive cards", and suggests opening-hand win rate as a check ([SCG](https://articles.starcitygames.com/2021/03/25/using-17lands-com-as-a-resource-to-improve-at-limited/)) [S2]. One simulated Hearthstone rebalance reached near-perfect balance, but its changes "would overwhelm a human designer" ([2019 paper](https://ar5iv.arxiv.org/html/1907.01623)) [S]. A Dominion study evolved card sets against three agents of different skill levels and reports "particular cards of the game that lead to balanced games independently of player skill and behaviour", judged by which cards recur across the best sets for every agent pairing. The authors also suspect that one experiment "found exploits or bugs in the agents" ([Mahlmann 2012](https://researcher.itu.dk/en/publications/evolving-card-sets-towards-balancing-dominion/), [PDF](https://um.edu.mt/library/oar/bitstream/123456789/22933/1/Evolving_card_sets_towards_balancing_dominion.pdf)) [S]. The authors of Mazocarta, a seeded deckbuilder built for instrumented testing, note that a low bot win rate "may indicate overtuned content, a weak policy" ([arXiv](https://arxiv.org/html/2605.08319)) [S].

### Relics that change play

13. Spire has 10 energy boss relics: 9 for any character plus the Ironclad's Mark of Pain. Each gives +1 energy per turn at its own price. An 11th, Slaver's Collar, has no drawback and gives the energy only in Boss and Elite fights ([list](https://slaythespire.wiki.gg/wiki/Relics_List)) [S]:
    - Runic Dome hides enemy intents.
    - Velvet Choker caps you at 6 cards per turn.
    - Busted Crown offers 2 fewer cards per reward.
    - Coffee Dripper bans resting.

    The upside is identical every time, so the drawback is what changes the run [I]. Other relics rewrite rules. Runic Pyramid keeps your hand, Ice Cream carries energy over, Snecko Eye draws 2 extra cards but makes costs random, and Champion Belt adds Weak whenever you apply Vulnerable [S]. Relic drops from most sources are 50/33/17 percent common/uncommon/rare; chests use their own odds ([Relics](https://slaythespire.wiki.gg/wiki/Relics)) [S].
14. Balatro has 150 jokers: 61 common, 64 uncommon, 20 rare and 5 legendary. The shop rolls 70/25/5, and the player has 5 joker slots. Position in the row matters: Blueprint copies the joker to its right, and Brainstorm copies the leftmost ([Jokers](https://balatrowiki.org/w/Jokers), [Blueprint](https://balatrowiki.org/w/Blueprint)) [S]. Smeared Joker bends a rule by merging suits ([Flower Pot](https://balatrowiki.org/w/Flower_Pot)) [S].

### Precedent for the noir hooks

15. **Scry.** Spire's scry is "Look at the top X cards of your draw pile. You may discard any of them." The definition offers only discarding, so it cannot reorder ([Scry](https://slaythespire.wiki.gg/wiki/Scry)) [S]. Magic's scry puts cards on the bottom or top "in any order" (rule 701.22a, [rules](https://yawgatog.com/resources/magic-rules/)) [S]. Spire's supporting cards and relics ([Weave](https://slaythespire.wiki.gg/wiki/Weave), [Nirvana](https://slaythespire.wiki.gg/wiki/Nirvana), [relics](https://slaythespire.wiki.gg/wiki/Relics_List)) [S]:
    - Golden Eye adds 2 cards to every scry.
    - Frozen Eye shows the draw pile in order.
    - Melange scries 3 on every shuffle.
    - Weave returns to hand "Whenever you Scry".
    - Nirvana gives Block per scry.

    I found no game where scries build up into a lasting known window [S, absence; unverified, since an absence cannot be confirmed]. The nearest precedent is Frozen Eye, which shows the whole draw pile in order without any scry.
16. **Hand position.** Hearthstone's Outcast gives "A bonus if played as the left- or right-most card in hand". The wiki's main list shows 9 collectible Outcast cards in Standard, and its Wild list has 31 ([Wild](https://hearthstone.wiki.gg/wiki/Outcast/Wild_format)). Drawn cards arrive with Outcast enabled. Outcast cards get "stuck" between expensive cards ([Outcast](https://hearthstone.wiki.gg/wiki/Outcast)) [S]. Designer Stephen Chang described Outcast as "caring about the two sides of your hand" and the class as offering "so many small decisions" ([Inven](https://www.invenglobal.com/articles/10877/hearthstone-developers-share-how-they-created-the-demon-hunter-class)) [S]. In Signs of the Sojourner you place cards "next to each other so the symbols match up" ([review](https://www.pushsquare.com/reviews/ps4/signs_of_the_sojourner)) [S]. I found no primary source for that game's exact rules.
17. **Variety.** Delirium wants four card types in the graveyard, and Rosewater called it "by far the neediest" mechanic of its set. Enchantments were the hardest type to get into decks and then into graveyards, and Auras alone "weren't getting the job done". So the team built Seals, enchantments you sacrifice for a spell effect ([Dark Shadows 2](https://magic.wizards.com/en/news/making-magic/dark-shadows-part-2-2016-04-04)) [S]. The article does not call enchantments scarce. The problem was the route to the graveyard. Dominion's Menagerie draws 3 instead of 1 when your hand has no duplicates. The duplicate starting cards hobble it, and "early trashing is basically the only way" to make it work ([analysis](https://dominionstrategy.com/2011/06/05/cornucopia-Menagerie/)) [S]. Spire's Orange Pellets fires on an Attack, a Skill and a Power in one turn [S]. Balatro's Flower Pot (X3 Mult with all four suits) clashes with flush builds [S]. Quacks of Quedlinburg forbids buying two chips of the same color [S].
18. **Push-your-luck energy.**
    - Quacks of Quedlinburg ([rulebook](https://www.schmidtspiele.de/files/Retail/72dpi_PNG/88220_Quack_rules_english_2024.pdf)) [S]: white chips totaling more than 7 explode the pot. The player then chooses points or buying, not both. A full flask puts the last white chip drawn back in the bag, unless that chip caused the explosion. Refilling the flask costs 2 rubies, so it works at most once per turn and is not free.
    - Cobalt Core ([Heat](https://cobaltcore.wiki.gg/wiki/Heat)) [S]: ending a turn with 3 or more Heat costs 1 hull and resets Heat to 0.
    - Hearthstone ([Overload](https://hearthstone.wiki.gg/wiki/Overload)) [S]: Overload means "X less mana next turn". It stacks without a cap and clears after one turn. Tunnel Trogg pays off from it, and Lava Shock unlocks it.
    - Spire ([Stance](https://slaythespire.wiki.gg/wiki/Stance)) [S]: in Wrath "you deal and receive double attack damage". Bloodletting trades 3 HP for 2 energy, and Rupture turns that HP loss into Strength.
    - Griftlands reportedly adds intoxication cards to the deck that stay until played ([TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/Main/IntoxicationMechanic)) [S2, unverified: the page refused to load, and only a search snippet repeats it].

## What this means for YARD

**R1. Archetypes.** [J, from findings 1, 3 and 13] Give each symbol one archetype:
- Bruiser (boot): multi-hit attacks plus a flat per-hit buff.
- Legwork (magnifier): stacking scry, with payoffs that read the known window.
- Grifter (lips): debuffs and changing enemy intents.
- Fixer (key): hand position, retain and cost.
- Deduction (book/brain): the variety engine.

Drinks are neutral commons, and relics carry the drinking build-around, as the owner intends. Five archetypes give ten pairs, the same structure as Magic. Give each pair one bridge uncommon that works in both archetypes and names neither. Put about half of each card's symbols on its home symbol so that focused decks can still crack mixed cases [J].

**R2. Numbers.** [J, scaled from findings 2–4] Build a 100-card reward pool, split 30 common, 50 uncommon and 20 rare. The Ironclad's split is 28/50/22.
- Each archetype gets 13 cards: 4 commons (3 enablers, 1 small payoff), 6 uncommons (2 enablers, 3 payoffs, 1 flex) and 3 rares (2 build-arounds, 1 payoff). That is about 5 enablers and 4 to 5 payoffs per archetype, roughly Spire's poison package and above Magic's floor of 6.
- 10 cards are pair bridges.
- 25 cards are neutral: drinks, symbol fixers, plain damage and block, and card removal.

Suppose a run has 15 rewards of 3 cards at Spire's odds. Then each common appears about 0.9 times per run, and the player sees about 6 cards from any one archetype [I]. That is thin. Test a mild offer bias toward archetypes the deck already holds (findings 6 and 11) [J]. Use 45 to 60 relics rather than 30: about 3 per archetype, about 10 for drinking, and a boss set built on Spire's energy-relic pattern [J].

**R3. Drunkenness.** [J, from findings 13 and 18] Keep the owner's base: each drink adds 1 Drunk, 1 burns off per turn, and 2 are free. Each point above 2 costs precision instead of health:
- At the start of the turn, the hand is shuffled.
- The known window loses one card.

That hurts Legwork and Fixer and barely touches Bruiser and Grifter, so the right amount of drinking depends on the deck. A flat damage penalty would make drinking either always right or never right.
- Payoffs follow Rupture: "Dutch courage" cards that scale with excess Drunk.
- Relics soften the penalty, as Lava Shock does: one burns off 2 Drunk per turn, another keeps hand order.
- At 5 Drunk, use a Quacks-style blackout: the turn ends and Drunk resets. This caps energy loops, Spire's top balance priority (finding 7).
- Simulate two alternatives. One is Wrath-style, where damage dealt and taken rise with each point. The other is Overload-style, where excess drinks lock energy next turn. I expect Overload to cancel the drink's upside [I].

**R4. Stacking scry as a known window.** [J; no precedent, finding 15] Store an ordered, revealed prefix of the draw pile in game state. Scry N reveals the next N unknown cards, slots each one anywhere in the window, then lets the player discard any of them. Shuffling clears the window. In the agent protocol, use one insert action per card to keep the action space linear [I].

**R5. Adjacency.** [I, from findings 14 and 16] Free rearranging makes adjacency worthless. So the hand keeps draw order, new cards arrive on the right, and Fixer cards move cards. Legwork's window then sets up the next hand's adjacency, natural synergy between two hooks. Start with edge effects (Outcast) and keep neighbor effects for rares. Add a cheap "slide" so cards do not get stuck [J].

**R6. Variety.** [I, from finding 17] Count categories, such as symbols spent this turn or buff types active, never card names; starting duplicates break a names rule. Require 3 of 5, scale the reward with the count, and give every category a common enabler. Seals show the need: a category can be in the deck and still be hard to get into the counted place.

**R7. Relics.** [J, from findings 13 and 14] Prefer relics that rewrite a rule. Boss relics share one upside and differ in their drawbacks.

**R8. Harness tests.** [I/J, from findings 7–12]
1. **Pick rate by context** (archetype, act, deck size). An auto-pick is a card picked at 0.85 or more in every context. A never-pick is picked below 0.05.
2. **Forced take-or-skip** at the same offer on paired seeds. This avoids Madness-style timing bias and the long-game bias of drawn-card win rates (finding 12). Compute the win delta under each forced-archetype bot:
   - high mean, low spread: auto-pick;
   - low mean, low spread: filler, the sameness signal;
   - high spread: synergy.
3. **Behavior change.** Compare the bot's action mix with and without a relic or rare. A win delta with no behavior change marks a numbers-only item.
4. **Effect fingerprints.** Flag card pairs whose cosine similarity is above 0.95. Flag archetypes whose centroids sit too close together.
5. **Winning-deck diversity.** At least 4 of 5 archetypes appear among winning decks.
6. **Policy agreement.** At least two bot policies must agree before a card is called an auto-pick. The Dominion study's own authors suspected their search exploited agent weaknesses (finding 12), so one policy's verdict is not enough.
7. **Loop detection.** Watch for outliers in energy and cards played per turn.
8. **Statistics.** Use paired seeds and confidence intervals, because deltas under about 15 points were noise in HYPERDRAFT ([BRIEF](../BRIEF.md)).

## Risks and unknowns

- I could not read the Spire talk directly. Finding 8 is secondhand [S2].
- The claim that Snap biases offers comes from a guide [S2].
- I found no primary source for Monster Train's card counts per clan, Breachway's heat rules (the wiki blocked me), Griftlands' drinks, or Signs of the Sojourner's rules.
- Persistent scry has no precedent. Whether players and cheap models can read it is unknown until Tier 2 [I].
- R2's arithmetic assumes 15 rewards per run [I].
- Offer weighting can hide weak cards instead of fixing them [J].
- Bot pick rates measure the policy as well as the cards [I].
- The owner's warning about overcomplexity stands. If Tier 1 shows a hook rarely changes decisions, cut it, adjacency first [J].
- Shuffling the hand could feel unfair. Snecko Eye's randomness is opt-in, and so are drinks; Tier 2 should ask whether players feel punished or tempted [I].

## Verification

An independent check on 2026-12-02 opened each cited source and compared it with the brief. The items are grouped by outcome.

**Confirmed against the source**

- Natural and linked synergy, with the quotes "naturally overlap", "requires more infrastructure" and "development would keep the necessary pieces". Madness and delirium linked through discard (finding 1).
- Theros Beyond Death counts 5/5/3, 3/11/2+6 and 9/6/3+5, "require more support from the design", and "to help get the as-fan up" (finding 2).
- Six support cards per two-color archetype, "a strong payoff", one to three archetypes per theme, about three major themes, and ten archetypes (finding 3).
- Ironclad 3/20/36/16 = 75. Rewards 60/37/3 and 50/40/10. Rare offset −5 points, +1 per common. Twin Strike, Heavy Blade, Bloodletting (3 HP for 2 energy), Rupture and Dual Wield text (findings 1, 4 and 18).
- Monster Train: 5 clans, over 220 cards, primary and supporting clan (finding 5). Cooke's metrics and quotes (finding 10).
- Stoddard's role and both quotes (finding 6).
- Pick rate and winning-deck rate, Dual Wield going infinite, "Going infinite is the number one thing we try to make really rare", archetypes in batches, scrapping whole archetypes, and 3 graphs to "at least 90" (finding 7).
- The Summ summary contains all three finding 8 points.
- Giovannetti's "single dominant strategy" and Gremlin Nob's Enrage (finding 9).
- Arena buckets, the 53% top bucket, promotion and demotion by pick rate, three cards from one bucket, and the 0.7 to 1.3 multiplier (finding 11).
- The 2019 Hearthstone paper's near-perfect fitness (0.0062) and "would overwhelm a human designer". Mazocarta's "may indicate overtuned content, a weak policy" (finding 12).
- The text of all four named energy relics, Runic Pyramid, Ice Cream, Snecko Eye (Confused randomizes cost on draw), Champion Belt, and relic odds 50/33/17 (finding 13).
- Balatro: 150 jokers at 61/64/20/5, shop odds 70/25/5, 5 slots, and the Blueprint, Brainstorm, Smeared Joker and Flower Pot text. Flower Pot cannot trigger on a flush without Wild cards (findings 14 and 17).
- Spire's scry definition, Magic rule 701.22a "in any order", and the Golden Eye, Frozen Eye, Melange, Weave and Nirvana text (finding 15).
- The Outcast definition, drawn cards enabled, "stuck between two high cost cards", Chang's two quotes, and the Signs of the Sojourner review quote (finding 16).
- Delirium "by far the neediest" and four card types. Menagerie's +3 Cards with no duplicates, starting Coppers and Estates as "the biggest barrier", and "early trashing is basically the only way". Orange Pellets' Attack, Skill and Power. Quacks' no two chips of one color (finding 17).
- Quacks: white chips over 7 explode, and an exploded player picks victory points or buying. Cobalt Core: 3 Heat at end of turn deals 1 hull damage and resets Heat to 0. Overload: "X less mana next turn", no cap, clears after one turn, Tunnel Trogg as payoff, Lava Shock as unlock. Wrath's double damage (finding 18).
- "Deltas under about 15 points were noise" matches [BRIEF](../BRIEF.md) section 2. R2's arithmetic holds: about 27 commons offered over 30 commons gives 0.9 per common, and one archetype's 4/6/3 cards give about 5.8 sightings.

**Corrected**

- Finding 3: speed is "the most common way" to separate archetypes, not the only one. The two-multicolor rule is new with Play Boosters.
- Finding 4: the Poison page's 10 cards are 9 Silent and 1 colorless (Sadistic Nature). Calling them an archetype is an inference.
- Finding 5: the store page says "access to all cards from both".
- Finding 7: "too high and you know that card is overpowered" is the article's paraphrase, not a direct quote.
- Finding 11: the 0.7 to 1.3 values multiply each card's weight to balance class win rates. The goal quote is longer.
- Finding 12: "may overvalue powerful late-game cards" does not appear in the SCG article, and 17lands did not say it. The real wording is now quoted. The Dominion line now quotes the paper's abstract ("independently of player skill and behaviour"), not "regardless of strategy", which comes from a later citing paper. It also adds the authors' warning about agent exploits, which R8.6 now cites.
- Finding 13: 9 of the 10 energy boss relics work for any character, and Mark of Pain is Ironclad-only. Slaver's Collar is a conditional 11th. The 50/33/17 relic odds exclude chests.
- Finding 16: 9 Outcast cards is the wiki's Standard list. Wild has 31.
- Finding 17: Dark Shadows does not call enchantments scarce. It says they were hard to get into graveyards, and Seals fixed that. R6 now draws that lesson.
- Finding 18: the Quacks flask is not a free chip every turn. It needs a 2-ruby refill and fails on the exploding chip.

**Unverifiable**

- The GDC talk behind finding 8. Only the third-party summary was read.
- The claim that Snap's Draft offers favor enablers when the deck holds payoffs, and the reverse (finding 6). Only an uncited guide says it.
- Griftlands' intoxication cards (finding 18). TV Tropes returned 403, and no game wiki or developer source turned up.
- That no game builds scries into a lasting known window (finding 15). An absence cannot be confirmed.
- Signs of the Sojourner's exact rules beyond the review's sentence (finding 16).

**Verdict: corrected.** Every number in the eight load-bearing claims matches its source. Claims 1 and 8 hold as stated. Five needed precision fixes:

- Claim 2: speed is the most common separator, not the only one.
- Claim 3: one of the 10 poison cards is colorless.
- Claim 4: one quote is the article's paraphrase.
- Claim 5: the 0.7 to 1.3 multiplier serves class balance.
- Claim 6: one energy relic is Ironclad-only.

Claim 7 is half wrong. Its Menagerie half holds, but its delirium half gave the wrong cause ("scarce"). The fix keeps R6. Outside the eight claims:

- The 17lands quote in finding 12 does not appear in its source and was misattributed.
- The Outcast count covered Standard only.
- The Quacks flask beside claim 8 has a cost.

No correction reverses a recommendation.
