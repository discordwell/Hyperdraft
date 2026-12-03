# card-craft research notes

Started 2026-12-02. Topic: card and relic design craft, synergy without sameness.

## Spire metrics (GDC 2019, Giovannetti)
- PRIMARY-ish (Game Developer article): https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder
  - two key metrics: pick rate ("how often a player picks a card when given the choice"; too low = "basically not a card in our game") and appearance in winning decks ("too high and you know that card is overpowered").
  - Dual Wield: buffed from top-of-deck to any card in hand after low pick; then "totally broken", "copy skills and go infinite"; nerfed to Attack/Power only? article says "can only copy Skill cards" (check: actual game: Attack or Power). "Going infinite is the number one thing we try to make really rare."
  - archetypes built "in batches"; "weren't afraid of throwing things away and starting over with whole archetypes."; 3 graphs -> at least 90 graphs.
  - Awakened One: power-heavy decks struggled -> slower strength gain, more base damage.
- SECONDARY summary of talk: https://summ-www.pages.dev/en-GB/summary/slay-the-spire-metrics-driven-design
  - build-around vs staple split; goal not equal power but each card "reasonable to take a certain percentage of the time".
  - Madness overrepresented in wins because acquired late (Act 3 event) -> timing confound.
  - Corruption + Dead Branch: accepted because rare + must seek it out; single player -> ok to reward extreme power.
  - Runic Pyramid changes playstyle.
  - 18,000+ feedback items via Discord.
- GDC vault page could not be read (members). Transcript sites 403/410.
## Magic (Rosewater, Making Magic)
- N&B #12 pt1 Limited mechanics https://magic.wizards.com/en/news/making-magic/nuts-bolts-12-part-1-limited-mechanics-2020-03-09
  - modular plays well in Limited without adjustment; "Linear mechanics can work in Limited, but they require more support from the design."
  - as-fan def; THB counts: constellation 13 cards (5C/5U/3R), devotion 22 (3C/11U/2R/6M), escape 23 (9C/6U/3R/5M). Think about "what enables you to play more of it" (enablers e.g. self-mill for escape).
  - draft booster 10C/3U/1R(7/8)|M(1/8).
- N&B #12 pt2 themes https://magic.wizards.com/en/news/making-magic/nuts-bolts-12-part-2-limited-themes-2020-03-16
  - a theme fills 1-3 archetypes; differentiate by speed: aggro / midrange / control. ~3 major themes per set; 10 draft archetypes.
- N&B #16 Play Boosters https://magic.wizards.com/en/news/making-magic/nuts-and-bolts-16-play-boosters
  - each 2-color archetype >= 6 support cards: 2 mono commons, 2 mono uncommons, 2 multicolor (one enabler, one "strong payoff").
  - skeleton: Play 81C/100U/60R/20M = 261; Draft 101C/80U/60R/20M.
- Linear vs modular: "Come Together" 2003 https://magic.wizards.com/en/news/making-magic/come-together-2003-10-06-0 (not read yet)
- Marvel Snap Draft (Stoddard): enablers/payoffs per archetype, offers weighted so more enablers appear if you have payoffs and vice versa (secondary, cardgamebase) -- verify
## Marvel Snap Draft (Stoddard)
- Interview pt1 https://www.fourthlocation.com/designing-draft/ : 12-card decks "so you don't need that many enablers"; Augments can be enablers; worry about dead end "three picks in, you see no more Move cards now your deck doesn't work"; in Conquest "one or two things ... so much more powerful than everything else when given all the options".
- Guide (guide-writer claim, not dev): https://www.fourthlocation.com/advanced-draft-strategy-guide/ "give you more enablers if you have payoffs and vice versa"; hidden payoff/enabler archetype values. Offer weighting details paywalled.
## Monster Train
- Cooke (Film Stories preview) https://filmstories.co.uk/gaming/monster-train-literally-a-train-full-of-monsters/ : dashboards for card pick rates, win rates by clan combination, median health lost per battle; "hard to interpret ... deeply meaningful" but obvious problems found fast: "a card is never picked, or a battle is way too easy or hard."
- Structure (secondary): primary clan + allied clan + clanless pool. Postmortem GDC vault unreadable. Clan card counts NOT found (fandom 402).
## Balatro
- wiki https://balatrowiki.org/w/Jokers : 150 jokers: 61 common / 64 uncommon / 20 rare / 5 legendary; shop rarity 70/25/5; legendaries only via The Soul (0.3% in Spectral/Arcana packs); 5 joker slots.
- position: Blueprint (rare) copies joker to its right https://balatrowiki.org/w/Blueprint ; Brainstorm copies leftmost; Ceremonial Dagger destroys right.
- variety: Flower Pot (uncommon) X3 Mult if hand has Diamond, Club, Heart, Spade https://balatrowiki.org/w/Flower_Pot ; needs >=4 scored cards; anti-synergy with flush builds.
- LocalThunk: told publisher 120 jokers, they said 150, he made 30 more (PC Gamer). Prototype had no jokers; card-upgrade shop alone "lacking".
## Spire data (wiki.gg)
- https://slaythespire.wiki.gg/wiki/Cards : rewards normal 60C/37U/3R, elite 50C/40U/10R, shop 54C/37U/9R; rare chance starts at -5% offset, +1% per common rolled, reset on rare. Starting decks 10-12 cards.
- https://slaythespire.wiki.gg/wiki/Ironclad_Cards : Ironclad 75 = 3 basic / 20 C / 36 U / 16 R. Twin Strike "Deal 5 damage twice." Heavy Blade "Strength affects this card 3 times." Limit Break "Double your Strength. Exhaust." Dual Wield "Choose an Attack or Power card. Add a copy..." (so GameDev article's "Skill" wording is wrong). Corruption "Skills cost 0. Whenever you play a Skill, Exhaust it."
- Scry (StS) https://slaythespire.wiki.gg/wiki/Scry : "Look at the top X cards of your draw pile. You may discard any of them." No reorder. Watcher only.
- Watcher scry: Cut Through Fate C (7 dmg, scry 2, draw 1), Just Lucky C, Third Eye C (7 block scry 3), Foresight U power (start of turn scry 3), Nirvana U power (whenever you scry gain 3 block), Weave U 0-cost attack 4 dmg, returns from discard to hand whenever you scry https://slaythespire.wiki.gg/wiki/Weave
- Stances https://slaythespire.wiki.gg/wiki/Stance : Wrath "deal and receive double attack damage"; Calm exit +2 energy; Divinity +3 energy, triple damage, exits next turn.
- Relics https://slaythespire.wiki.gg/wiki/Relics_List : 193 results; 30 boss relics. Exact texts: Snecko Eye (draw +2, start Confused), Runic Pyramid (no discard), Golden Eye (whenever scry, scry 2 more), Melange (on shuffle scry 3), Ice Cream (energy conserved), Dead Branch, Orange Pellets (Power+Attack+Skill same turn -> remove debuffs) = variety reward, Pen Nib, Kunai/Shuriken (3 attacks/turn). Energy boss relics all "+1 energy" with a distinct drawback: Busted Crown (card rewards 2 fewer choices), Coffee Dripper (no rest), Cursed Key (curse from chests), Ectoplasm (no gold), Fusion Hammer (no smith), Mark of Pain (2 wounds/combat), Philosopher's Stone (enemies +1 str), Runic Dome (no intents), Sozu (no potions), Velvet Choker (max 6 cards/turn).
## Position/adjacency precedent
- Hearthstone Outcast https://hearthstone.wiki.gg/wiki/Outcast : "A bonus if played as the left- or right-most card in hand." 9 collectible Outcast cards (Demon Hunter only). "Cards that are immediately drawn will have their Outcast effect enabled." Twin Slice puts Second Slice in rightmost spot (can block). Strategy: small hand, cheap cards; Outcast cards get stuck between high-cost cards.
- Dev quotes (Inven Global) https://www.invenglobal.com/articles/10877/hearthstone-developers-share-how-they-created-the-demon-hunter-class : Chang "caring about the two sides of your hand"; "so many small decisions"; prototype 1-mana minion, Outcast draws a card.
- Balatro Blueprint (rare, copies joker to its right), Brainstorm (copies leftmost) - joker row adjacency.
- Signs of the Sojourner: symbol matching between consecutive cards (right symbol of previous = left symbol of next) per review summaries; Vice/GameDev articles don't describe the rule. Weakly sourced; reviewers split ("way too punishing" vs "tough but rewarding"). 8-card deck, replace one card per conversation (secondary).
## Variety precedent
- MTG Delirium (SOI 2016): active with 4+ card types in your graveyard; tweak on threshold; Ken Nagle's condition "by far played the best" https://magic.wizards.com/en/news/making-magic/chasing-shadows-part-2-2016-03-21 ; linked synergy needs linking cards.
  - Dark Shadows pt2 https://magic.wizards.com/en/news/making-magic/dark-shadows-part-2-2016-04-04 : "by far the neediest was delirium"; need 4 types in deck + way to get them to graveyard; enchantments hardest -> Seals cycle made specifically to enable.
  - Odds & Ends SOI pt1: "finding the right sweet spot of enablers".
- Dominion Menagerie (Cornucopia): +1 Action, reveal hand, no duplicates -> +3 Cards else +1 Card. Cornucopia's diversity theme (Harvest, Fairgrounds, Horn of Plenty). Analysis https://dominionstrategy.com/2011/06/05/cornucopia-Menagerie/ : hard early (Copper/Estate dupes), "early trashing is basically the only way" before midgame, commenter "hit at most 50 percent of the time"; hand-size increasers hurt it.
- Spire Orange Pellets: Power + Attack + Skill in same turn -> remove all debuffs.
- Balatro Flower Pot X3 Mult w/ all 4 suits.
## Push-your-luck energy / overheat precedent
- Cobalt Core Heat https://cobaltcore.wiki.gg/wiki/Heat : end of turn with >=3 heat (4 w/ Next Gen Insulation artifact) -> overheat: 1 hull damage, heat resets to 0. Serenity status converts heat gain.
- Breachway (Hooded Horse) heat: wiki behind Cloudflare; SEARCH SNIPPET ONLY: Resistance = heat sustainable before overheat damage; each point of overheat deals 1 hull damage at start of turn; dissipation occurs before damage calc; default heat cap 3. (unverified)
- Hearthstone Overload https://hearthstone.wiki.gg/wiki/Overload : "You have X less mana next turn"; pending -> active; no upper limit; only next turn, then cleared regardless; payoffs: Tunnel Trogg, Unbound Elemental (trigger on overload); relief: Lava Shock, Eternal Sentinel, Overdraft unlock; Cumulo-Maximus/Likkim count overloaded crystals.
- Spire Wrath: double damage dealt and received (stance). Calm exit +2 energy. Energy boss relics: +1 energy each with a unique cost.
- Griftlands drinking (TV Tropes only, tertiary): bar drinks heal negotiation HP but add intoxication status cards to deck that stay until played, typically cost 2 of 3 actions. https://tvtropes.org/pmwiki/pmwiki.php/Main/IntoxicationMechanic
- Witcher 3 toxicity: sources conflict on thresholds (50% vs 75%); skip or mention only qualitatively.
## Scry / deck order
- MTG CR 701.22a (via yawgatog): scry N = look at top N, put any number on bottom in any order, rest on top in any order. 701.22b scry 0 no event; triggers after. Surveil 701.25 (graveyard). 701.25b: "If an effect allows you to look at additional cards while you surveil, those cards are included..." https://yawgatog.com/resources/magic-rules/
- No found precedent for the noir "stacking scry" (persistent known window, insert new cards anywhere). Closest: Spire Golden Eye (+2 to each scry), Frozen Eye (shop: draw pile shown in order), Melange, MTG scry ordering.
## Spire relic rarities/texts
- https://slaythespire.wiki.gg/wiki/Relics : drops C 50 / U 33 / R 17; unique relics: Ironclad 11, Silent 11, Defect 9, Watcher 9.
- Relic-as-rule-modifier examples: Paper Krane (Weak 40% instead of 25%), Paper Phrog (Vuln 75% vs 50%), Champion Belt (Vuln also applies Weak), Snecko Skull (+1 poison), Ginger/Turnip (immunity), Bottled Flame/Lightning/Tornado (choose a card, starts in hand), Necronomicon, Letter Opener/Ornamental Fan (3 skills/attacks per turn), Unceasing Top.
## Hearthstone Arena (offer control)
- Dev insights Kris Zierhut https://hearthstone.blizzard.com/en-us/news/21792955 : cards grouped into buckets by win chance (bucket 1 started >53%); high pick rate -> moved up a bucket, very low pick -> demoted (Fire Fly 2->3 in 11.0). Each pick: choose bucket by weighted random, then all 3 offered cards from same bucket. Weight mods: class +100%, neutral Classic/Basic -50%, spells/weapons +75%. Micro-adjust weights 0.7-1.3. Originally 10 buckets (7 non-leg, 3 leg); 11.2 -> 13 non-leg + 5 leg. Run to 12 wins or 3 losses, 30 picks. Goal "novel and fresh, improving variety, ... greater agency"; overlapping buckets let more cards be best pick in a round.
- Balance Through Science https://hearthstone.blizzard.com/en-us/blog/22788308 : bucket by win-rate and pick-rate; model predicts win prob from cards drawn (example 40%->46% after one turn); target class WR ~50%; weights +/-30% of fixed value, gains = losses.
## Metrics / research
- 17lands: GIH WR (win rate in games where card in hand), IWD = GIH WR - GND/GNS WR; 17lands caveat (secondhand): "simple difference ... may overvalue powerful late-game cards"; IWD ignores deck-building costs; build-around confound. https://articles.starcitygames.com/2021/03/25/using-17lands-com-as-a-resource-to-improve-at-limited/ (not fetched; search snippets)
- Mazocarta arXiv 2605.08319 (Cogan 2026) https://arxiv.org/html/2605.08319 : seeded procedural deckbuilder (Rust/WASM); heuristic actor; 1000 seeds -> 36.1% win single player; no pick-rate/dominance metrics; caveat low win rate "may indicate overtuned content, a weak policy..."; future work CIs, multiple actor policies.
- Mahlmann/Togelius/Yannakakis 2012 CEC "Evolving card sets towards balancing Dominion": 3 agents of different types; cards in winning sets of all agents = balance "regardless of strategy" (abstract/secondary). https://pure.itu.dk/en/publications/evolving-card-sets-towards-balancing-dominion/
- de Mesentier Silva et al. 2019 "Evolving the Hearthstone Meta" https://ar5iv.arxiv.org/html/1907.01623 : balance = distance of pairwise deck win rates from 0.5; 3-deck meta 0.78 -> 0.0062 but ~403 magnitude of changes; NSGA-II 0.008 at 154 magnitude ("less than half"); WRD/WRP correlated negatively with post-nerf WR; no stat significance claims.
## Natural vs linked synergy (Rosewater, Chasing Shadows pt2) https://magic.wizards.com/en/news/making-magic/chasing-shadows-part-2-2016-03-21
- "natural synergy ... when the individual components of a set naturally overlap" (raid encourages attacking; morph wants bluffing). "You don't need anything but the two mechanics".
- "Linked synergy is when the two mechanics don't directly connect but rather can link to each other through shared synergy" (madness + delirium via discard). "requires more infrastructure"; must include linking cards and "documented everything so that development would keep the necessary pieces."
- => maps onto Twin Strike/Strength: implicit (natural) synergy via a shared quantity (multi-hit x flat bonus).
- Monster Train Steam page https://store.steampowered.com/app/1102190/Monster_Train/ : 5 clans; primary + supporting clan, access to both clans' cards; "Over 220 cards"; "10 different starterdecks"; upgrade any card twice; duplicate favourite card before final boss.
- Road to IGF (Giovannetti) https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i- : "brainstorm thousands of different card designs and cut out the chaff"; enemies so "there would not just be a single dominant strategy that the player could always do"; "we don't have to worry about the typical downside of strong combos" (single player).
- Gremlin Nob (Act 1 elite) Enrage: "Whenever you play a Skill card, gains X Strength" (Bellow: 2 Enrage, 3 at A18) https://slaythespire.wiki.gg/wiki/Gremlin_Nob ; Time Eater Time Warp: after a set number of cards played, ends your turn + gains Strength.
## Quacks of Quedlinburg (official Schmidt rulebook 2024, read pp1-6) https://www.schmidtspiele.de/files/Retail/72dpi_PNG/88220_Quack_rules_english_2024.pdf
- start bag: 4 white-1, 2 white-2, 1 white-3, 1 orange-1, 1 green-1 (white total 11 > 7, can't draw all).
- after each chip, choose stop or draw. "If the sum of all white chips drawn exceeds the value of 7 ... the pot explodes!" must stop; last chip still placed.
- exploded: no bonus die; must choose victory points OR buying chips (not both); rubies still awarded.
- Flask: if last chip drawn white, put it back; not if it caused the explosion; once per turn, refill costs (phase F).
- Rat tails: catch-up — trailing players start further along.
- Buying: "You may buy 1 or 2 chips. If buying 2 chips, they cannot be the same color." (variety constraint in acquisition)
- 9 turns.
## Spire Ironclad energy cards (cost paid in HP/exhaust/vuln) https://slaythespire.wiki.gg/wiki/Ironclad_Cards
- Berserk R "Gain 2 Vulnerable. At the start of your turn, gain [E]."; Bloodletting U "Lose 3 HP. Gain 2E"; Offering R "Lose 6 HP. Gain 2E. Draw 3. Exhaust."; Seeing Red U "Gain 2E. Exhaust."; Sentinel U (if exhausted gain 2E); Dropkick (if vuln: gain E, draw 1).
- Rupture U "Whenever you lose HP from a card, gain 1 Strength." -> converts the cost of Bloodletting/Offering into upside = template for "relic boosts upside of drink".
- Flex C "Gain 2 Strength. At the end of this turn, lose 2 Strength." Spot Weakness (if enemy intends attack, +3 str) reads intents.
- Silent poison package https://slaythespire.wiki.gg/wiki/Poison : 8 cards apply poison (2C Deadly Poison, Poisoned Stab; 4U Bouncing Flask, Crippling Cloud, Noxious Fumes, Catalyst; 2R Corpse Explosion, Envenom) + 2 care (Bane C, Sadistic Nature R) = 10 cards; 3 relics (Snecko Skull, The Specimen, Twisted Funnel). Poison: lose HP = stacks at start of turn, then -1.
- Signs of the Sojourner (Push Square review, 7/10) https://www.pushsquare.com/reviews/ps4/signs_of_the_sojourner : "Each card bears a symbol on each side, and the idea is to place them next to each other so the symbols match up."; fatigue system. Exact match counts not found.
## Status: research largely done 2026-12-02; next = write brief.

## 2026-12-02: brief written to docs/yard/research/card-craft.md (~2450 words). Done.
