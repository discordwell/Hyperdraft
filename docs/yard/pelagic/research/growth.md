# A growing deck when the deck holds its own mana: starters, the bar a card must clear, basic sources, rewards by colour

This reader answers LN76 for pelagic, on 2026-12-19, beside LN2004, LN2005, LN2008 and LN2031: a run starts from a
starter deck, the player pulls basic mana into the deck freely, and card rewards lean to the deck's colours by a
stated weight and never to nothing [read: yard/runs/pelagic/late-notes.md, LN2004, LN2005, LN2008, LN2031]. It reads
the games whose deck holds its own resources (Magic's Limited, Shandalar, Forge's Adventure mode, Eternal's Forge,
Dominion, Star Realms, Hero Realms, Ascension) and the single-player card games whose rewards are built around a class
or a theme (Hearthstone's Dungeon Run, Legends of Runeterra's Path of Champions). It takes the starters, the reward
cards and the removal prices of Slay the Spire, Dominion, Monster Train, Wildfrost, Dicey Dungeons and Inscryption
from beast's D5 table and reads only what that table lacks: the mana in each deck, how each game chooses what it
offers, and why [read: docs/yard/beast/research/growth.md R1, R10, R13, R15, R18, R20]. Star Realms' and Hero Realms'
starters are last-train's reading [read: docs/yard/last-train/research/growth.md R11, R12, R13]. The owner's own
reading stands beside it: small decks are stronger because they are more consistent, and weak starter attacks and
blocks are what a deck is built over [read: docs/yard/BRIEF.md, section 5.29]. It proposes no card, rule, number or
name for pelagic [judged].

## 1. Findings

- **Every game whose deck holds its sources sets a floor under the deck's size, and most give the deck its basic
  sources for nothing.** Magic's Limited asks at least 40 cards and lets a player add any number of basic lands;
  Forge's Adventure mode asks 40 and fills a short deck with Wastes; Eternal asks a third of any deck to be power and
  gives every player all its basic power cards; Shandalar asks 25 to 40 cards by difficulty and pads a short deck with
  random basic lands for the duel (sections 3 to 5) [read R9, R13, R15, R8]. Shandalar alone sells its basic lands, at 20
  gold each at a town's par rate (section 4) [read R10].
- **Magic's makers raised the floor and capped copies to stop degenerate decks, and left Limited at 40.** Rosewater:
  the first rules asked at least forty cards and nothing else, which "allowed complete degeneracy"; Constructed moved
  to sixty and to four copies of a card, four being enough for "some consistency" but not so many "that the card would
  always be drawn every game"; Limited stayed at forty (section 3.1) [read R16]. A limited pool cannot build the
  degenerate deck, so its floor can stay low [inferred: from R16's reason and R15's Limited rules].
- **With sources in the deck, a spell added brings sources with it.** A Limited deck of 40 holds 17 or 18 lands, so
  each spell taken past the 22nd or 23rd either cuts a spell or needs about three quarters of a land to keep the share
  of sources (section 3.2) [read R15; inferred: 17 lands over 23 spells is 0.74 of a land a spell]. A thin deck keeps
  the same share of sources and draws each spell more often; Forge's own guide gives 2.5% a card in 40 against 1.6% in
  60 (section 3.2) [read R13; inferred: from the share].
- **Shandalar prices a thin deck by copies.** A deck of 1 to 19 cards may hold one copy of a card, 20 to 39 two, 40 to
  59 three, 60 or more four; basic lands are exempt (section 4.1) [read R9]. No other game read here ties the copies
  allowed to the deck's size [inferred: from sections 3 to 6].
- **The starters of the games with sources in the deck are weak by design and say so.** Shandalar's manual: the
  starting deck is "put together somewhat randomly", "might not work well together", and at the harder levels is
  "more diverse and less useful" (section 4.1) [read R9]. Hearthstone's Dungeon Run starter is "a little under
  powered but ... a good ten card starter deck" (section 5.1) [read R2]. Ascension's rules: "Banishing your Apprentice
  and Militia is usually a good idea: with fewer weak cards, you draw your strong ones more often" (section 6.3) [read
  R18].
- **The deckbuilders sell a better basic source beside the starter's.** Dominion's Silver and Gold beside a Copper
  that costs nothing; Ascension's Mystic, 2 Runes for a price of 3, beside the Apprentice's 1; Star Realms' Explorer
  and Hero Realms' Fire Gems, always on offer beside a random row (section 6) [read R17, R18, R20, R21;
  read: docs/yard/last-train/research/growth.md R12]. A source taken must beat the starter's source, and a free or
  always-available better source sets that bar [inferred: from section 6's table].
- **Most single-player roguelikes lock their offers to the class or clan and never lean within it to the deck.** Slay
  the Spire offers only the character's own cards, by rarity, unless the shop's Prismatic Shard opens every colour;
  Monster Train's drafts hold its two chosen clans, one card of each in most rings; Eternal's Forge offers only the deck's two
  factions from the sixth pick on (sections 2 and 5.3) [read R22, R23, R8].
- **One game leans by what the deck already took, and its maker says why.** Hearthstone's Dungeon Run offers three
  bundles of three cards, each from one of twelve themed buckets of the class (108 buckets in all), and once a bucket
  is taken its cards come "slightly more likely" after; Kosak: "a lot of stuff going on behind the scenes to kind of
  help you build the deck" (section 5.1) [read R1, R2; counted: R1's bucket tables, 12 a class, 9 classes]. Forge's
  reward data can filter a reward to the player's colours (`colorID`), and no reward of its 465 enemies uses it
  (section 4.2) [read R13; counted: R14's enemies.json, 2026-11-28].
- **Where the deck's colours are open, the place leans and not the deck.** Shandalar's towns sell "almost exclusively"
  the colour of the land around them; Forge's shops sell by their city's biome; a player turns to a second colour by
  walking to it (sections 4.1 and 4.2) [read R9, R13]. Magic's draft leans nowhere: every pick is from a random pack
  passed on, and the drafter steers (section 3.3) [read R15].
- **The makers' stated reasons are few.** Rosewater on forty and sixty cards; Kosak on helping a player build the
  deck; Riot's Dan Felder on random offers making "god-combos" fun rather than a balance problem; Justin Gary on
  Dominion's fixed supply making play "a kind of boring simulation"; Shandalar's manual on collecting what you want and
  disposing of the rest [read R16, R2, R6, R19, R9]. No source read here says why Limited's basic lands are free, why
  Slay the Spire's or Monster Train's rewards are locked to a class or a clan, or why Eternal's Forge adds its power for
  the player ("Not reached") [judged].

## 2. beast's six games, the columns beast did not read

The starters, how weak they are, what a card taken must beat and how a large deck is priced are beast's D5, cited in
section 7 and not read again. This section reads the mana in each deck and how each game chooses its offers [read:
docs/yard/beast/research/growth.md R1, R10, R13, R15, R18, R20; judged].

### 2.1 Slay the Spire

- The deck holds no mana: the character gains 3 energy each turn and draws 5 cards [read: docs/yard/research/spire-economy.md, section 1].
- A card reward shows three cards of the character's own pool, each rolled first by rarity and then at random within
  that rarity, never two the same; the player takes one or skips [read R22].
- Colorless cards are "generally not gained from normal card reward screens": the Merchant always stocks two, and
  events, relics and cards give the rest [read R22].
- Prismatic Shard, a relic sold only in shops, lets "combat reward screens contain colorless cards and cards from other
  colors" [read R22].
- So a reward never offers another class's card unless the player has bought the Shard, and never leans within the
  class toward what the deck holds [inferred: from R22's roll, rarity then card].

### 2.2 Dominion

- The resources are in the deck: seven Coppers of one coin each and three Estates, 7 coins over 10 cards [read:
  docs/yard/beast/research/growth.md R10, section 3.2].
- Every card in the Supply may be bought: the basic Treasures and Victory cards, and ten Kingdom piles chosen before the
  game and laid face up for all of it [read R17].
- A Copper is bought "for free" with a spare buy; three Coppers buy a Silver; a Gold costs six [read R17].
- So a player adds basic sources at no price but the buy and the dilution, and a Treasure bought must lift the deck's
  coin per card [inferred: from R17's prices and beast's 0.7 coin a card].
- No offer is random and none leans: the whole Kingdom is on the table from the first turn [read R17]. Ascension's
  designer names that as what he set out to change (section 6.3) [read R19].

### 2.3 Monster Train

- The deck holds no mana: 3 ember each turn [read: docs/yard/research/spire-economy.md, section 1].
- A run plays a primary clan and an allied clan. The wiki's page says a draft after a battle is a choice of three, that
  in rings 1, 2, 4, 5 and 7 it holds one card of the primary clan and one of the allied clan, and that rings 3 and 6
  offer one rare of either [read R23]. It names no other source for a battle's draft [inferred: from R23's list].
- Rarity rises by ring: 94% common in rings 1 and 2, then about 92% uncommon, with rares guaranteed in rings 3 and 6
  [read R23].
- The makers track "win rates with certain monster clan combinations" [read: docs/yard/research/spire-economy.md,
  section 9]. No reason for clan-locked offers was found [judged].

### 2.4 Inscryption

- The resource is outside the main deck: a side deck of ten Squirrels, free cards sacrificed for Blood, drawn instead
  of a main-deck card when the player chooses [read: docs/yard/beast/research/growth.md R20].
- A card choice shows three cards and the player "must select one of them"; a Cost Choice shows three face-down cards
  with only their cost, and a Tribe Choice only their tribe; a Clover rerolls; a boss gives a choice of three rares
  [read R24].
- So the player can steer by cost or tribe without seeing the card, and can never refuse a card at a card choice
  [inferred: from R24's variants].

### 2.5 Wildfrost and Dicey Dungeons

- Neither deck holds mana: Wildfrost plays one card a turn by counters, and Dicey Dungeons pays with dice [read:
  docs/yard/beast/research/growth.md R15, R19].
- How either chooses its offers was not reached ("Not reached") [judged].

## 3. Magic's Limited: a pool that grows, a floor, free basic lands

### 3.1 The floor and its reason

- A Limited deck holds at least 40 cards, with no maximum and no limit of four copies; a player may add any number of
  basic lands of the five basic types to deck and sideboard, usually from a stock the organiser supplies [read R15].
- Rosewater: "In the beginning, deck construction rules were very simple: Pick any number of cards and put them in a
  deck. You must have at least forty cards total." These rules "allowed complete degeneracy" [read R16].
- R&D then moved Constructed to sixty and limited every card but basic lands to four copies; Limited stayed at forty.
  "Four was chosen because it allowed some consistency for deck building but wasn't too much to ensure that the card
  would always be drawn every game" [read R16].
- So Magic's makers treat the deck's floor and the copies allowed as the price of consistency: a thin deck of many
  copies sees its best card every game, and the rules forbid it where the cards are free to choose [inferred: from R16].

### 3.2 What a card taken must beat

- A draft deck is built when the drafter holds 45 cards; the usual land count is 17 or 18 of the 40 [read R15].
- So 22 or 23 spells make the deck, and a card taken must beat the weakest spell that makes it [inferred: from the 40
  and the 17 or 18].
- Keeping 17 sources to 23 spells, each spell added past 23 brings about 0.74 of a source with it; the deck grows by
  more than its spells [inferred: 17 over 23].
- Forge's Adventure guide gives the reason a deck stays at the floor: in 40 cards each card has a 2.5% chance of being
  drawn, in 60 cards 1.6%, and "the significance of each individual card is much higher" [read R13].

### 3.3 How a draft offers cards

- In a draft each player opens a pack, keeps one card and passes the rest; the packs go left, right, left [read R15].
- Sealed hands each player the same product, usually six boosters, opened at once [read R15].
- Neither leans: the pack's cards are what the pack holds, and the drafter's own picks steer the deck's colours [inferred:
  from R15's procedure].

## 4. Shandalar and Forge's Adventure mode: the deck as a collection carried across a map

### 4.1 Shandalar (MicroProse, 1997)

- The starting deck leans "more or less heavily" to the chosen colour by difficulty; at the two lowest levels it is
  almost all that colour, and the deck always holds "enough land of the correct type to use those cards" [read R9].
- "Regardless of skill level, your starting deck is still put together somewhat randomly. The cards in it might not
  work well together, and you could have little or no chance of actually winning a duel using them. That's one of the
  primary strategies in Shandalar—collecting the cards you really want and disposing of the rest." [read R9]
- The player starts at 10 life and raises it through mana links won in quests [read R11].
- The minimum deck is 25 cards at Apprentice, 30 at Magician, 35 at Sorcerer and 40 at Wizard. Short of it, "random
  basic lands" are added to the library for the duel "after the ante but before the shuffle" and taken away after [read
  R9].
- Copies allowed rise with the deck's size: one copy in 1 to 19 cards, two in 20 to 39, three in 40 to 59, four in 60
  or more, and one more (unlimited from 60) with the Tome of Enlightenment; basic lands are exempt [read R9].
- Basic lands are owned cards with a price: 20 gold at a town's par rate, and from 10 to 30 by the town in the FAQ's
  own table, which its writer doubts; they are never put up as ante, being "too weak a card to ante" [read R10].
- The manual's advice to a new player: "at least one-third of the deck be mana producing cards. Many use 40 percent or
  more"; keep to two or three colours; "Big decks are slow ... no larger than 65 cards—smaller if you can get away with
  it" [read R9].
- Where cards come from: a town "built on forest turf deals almost exclusively in green magic"; duels win the foe's
  ante, and the foes of a terrain are of its colour; a quest may reward "a card of your choice", sometimes limited to
  a type or colour; a defeated wizard gives "a few cards from your foe's secret library" [read R9].
- So Shandalar leans its offers by place, and the player leans them by where he walks [inferred: from R9's terrain and
  towns].

### 4.2 Forge's Adventure mode

- Forge's Adventure mode remakes Shandalar on Forge's rules engine [read R13].
- A run starts from one of four piles: a random pile of 60 cards of the chosen colour (fewer at harder difficulty), a
  random deck, three 20-card preconstructed packs of one set, or a preconstructed deck by colour, the one the guide
  recommends for new players [read R13].
- The preconstructed green deck at the easiest tier holds 22 spells and 18 Forests, 40 cards [counted: R14, the
  starter deck file as the default branch held it on 2026-12-19].
- The minimum deck is 40; "decks with lesser cards will be filled with wastes" [read R13].
- Basic lands are added from the deck builder's own control; the shop sells only other land art [read R13]. No price
  for the lands themselves is named [inferred: from R13's page].
- Shops sell by biome: "shops in a green city will tend to sell green cards" [read R13].
- An enemy may drop a card from its own deck (`deckCard`), never a basic land; 389 of the 465 enemies in the common
  enemy list do [read R13; counted: R14's enemies.json, the last change 2026-11-28].
- A reward's card filter can name the player's own colour identity, `colorID`; no reward entry in that enemy list uses
  it [read R13; counted: R14's enemies.json].

## 5. The single-player modes of the games with mana that grows by turn

### 5.1 Hearthstone's Dungeon Run (2017)

- The player starts with ten cards, one copy each, the same for that class every run, and 15 health [read R1].
- Kosak: "it's a little under powered but, I mean, it's a good ten card starter deck. There's a lot of different
  types of things that you can build with it" [read R2].
- After each round the player is offered three bundles of three cards and takes one; after rounds 3 and 7 a Treasure
  card, one of three; after rounds 1 and 5 a passive, one of three [read R1].
- So the deck reaching the eighth boss holds 33 cards: the ten, seven bundles of three and two Treasures [inferred:
  from R1's rewards].
- The bundles come from buckets: twelve per class, each themed, mixing class and neutral cards; a bundle's three cards
  are drawn from one bucket and may repeat a card [read R1; counted: R1's tables, 12 buckets in each of 9 classes].
- Kosak: "if you pick the C'thun bucket, first of all, it's guaranteed to have C'thun in that first batch so that
  you're not waiting for it. But also, it's slightly more likely that you will see more C'thun cards going in" [read
  R2]. Blizzard's own words: "themed sets of three cards appropriate to your class" [read R3].
- Kosak: the mode "turns out to be less about the bosses, and more about the deck that you're building" [read R2].
- The deck holds no mana: each player gains one Mana Crystal at the start of each turn, up to ten [read R4].
- The rules read here hold no way to remove a card [inferred: from R1's rules list, which names none].

### 5.2 Legends of Runeterra's Path of Champions

- The player picks a champion; each has its own starting deck. Jinx's holds nine cards at two copies, 18 cards, and
  each card gains an item at set champion levels, earned across runs [read R5; counted: R5's Jinx table].
- Health carries across an adventure; gold buys at shop nodes; reroll tokens redraw an encounter's choices [read R5].
- A Reinforcement node after the first combat offers three options, each two copies of another champion and two copies
  of two other cards "in their archetype" [read R5].
- Other nodes cut every copy of a card for health that doubles with each cut, cut one of three, or sell all copies of
  a card [read R5].
- The deck holds no mana: each player gains one mana crystal a round, up to ten [read R7].
- Dan Felder, the mode's lead features designer: "designing a roguelike mode means that it's okay if not every run is
  equally powerful ... By making it a roguelike mode, where players choose from random options each time, getting the
  exciting god-combos are part of the fun rather than a balance problem" [read R6].

### 5.3 Eternal's Forge and Gauntlet

- Forge builds its deck before the first game: a choice of three cards, 25 times. After the first card the next four
  choices include a card of its faction; the sixth requires a second faction; once two are chosen, "all remaining
  choices will be of those two factions" [read R8].
- Most choices are three cards of one rarity; the last is rares [read R8].
- Then "your deck is created using these 25 plus 15 power cards of the appropriate factions, including Sigils and
  Seats" [read R8]. The player does not pick the power [inferred: from R8's account].
- The run is seven wins or two losses against computer decks; the deck does not grow between games [read R8].
- Gauntlet plays a constructed deck from the player's collection against computer opponents, with the deck editable
  between games [read R8].
- Eternal's rules: at least a third of any deck, rounded up, is power cards, and at least a third is not; the five
  Sigils, its basic power, may be played in any number; "Players start with all the Sigils" [read R8].

## 6. The deckbuilders whose resources are cards

### 6.1 Star Realms

- Each player starts with eight Scouts (one Trade) and two Vipers (one Combat) [read R20].
- Five cards of the shared trade deck lie face up as the trade row, each replaced as it is bought; Explorers are
  always for sale in a pile beside it [read R20]. An Explorer costs 2 and gives 2 Trade [read:
  docs/yard/last-train/research/growth.md R12].
- Cards that scrap a card from hand or discard are 15 of the 80 trade cards [read: docs/yard/last-train/research/growth.md R11, R12].

### 6.2 Hero Realms

- Each player starts with a Shortsword, a Dagger, a Ruby and seven Gold, and 50 health [read R21].
- The market is five cards dealt face up from an 80-card market deck, refilled as they are bought; 16 Fire Gems lie
  face up beside it and "can be bought, too" [read R21].

### 6.3 Ascension

- Each player starts with eight Apprentices (one Rune) and two Militia (one Power) [read R18].
- The center row is six cards from a shuffled center deck of 100, refilled at once; Mystics (cost 3 Runes, give 2) and
  Heavy Infantry (cost 2 Runes, give 2 Power) are always available, and so is the Cultist to defeat [read R18].
- A banished Apprentice or Militia leaves the game; a banished Mystic goes back to its pile. The rules' own advice:
  "Banishing your Apprentice and Militia is usually a good idea: with fewer weak cards, you draw your strong ones more
  often" [read R18].
- Justin Gary, its designer: after several games of Dominion, "once I became familiar with the piles of cards, I could
  plan out my entire strategy from the beginning of the game and the rest of the process was a kind of boring
  simulation"; Ascension "spawned from the idea that you could combine the randomness of Magic booster drafts with the
  deckbuilding concept of Dominion" [read R19].

## 7. The games side by side

The D6 table. For beast's six games the first five columns are beast's D5, cited and not read again; the rest are this
file's. Cells cite this file's sections and ids [read: docs/yard/beast/research/growth.md R1, R2, R3, R10, R11, R13,
R15, R18, R19, R20; read: docs/yard/last-train/research/growth.md R11, R12, R13; counted and inferred: the sections
each row's Cite names, as each section tags its claims].

| Game | Starter: size and what it holds | How weak: a starter card's output beside the reward cards (population) | What a card taken must beat | How a large deck is priced: remove, skip, upgrade, transform, other | Mana in the deck: the starter's sources, how a player adds or removes them, what a source taken must beat | How offered cards are chosen, how far they lean toward the deck, and whether they ever offer nothing outside it | The makers' reason | Cite |
|---|---|---|---|---|---|---|---|---|
| Slay the Spire | 10 or 12 cards; 8 to 10 Strikes and Defends (beast D5) | 39 of 76 commons beat a Strike's or Defend's job unconditionally (beast D5) | the card it dilutes in a 5-card draw (beast D5) | remove, transform, upgrade, skip (beast D5) | none: 3 energy a turn | three of the character's own pool by rarity; no lean within it; no other class unless the shop's Prismatic Shard; colorless from shops and events | none read for the class lock | 2.1; R22; docs/yard/beast/research/growth.md R1, R2, R3 |
| Dominion | 10: 7 Copper, 3 Estate (beast D5) | Copper 1 coin against Silver 2 and Gold 3 (beast D5) | 0.7 coin a card (beast D5) | trash, skip the buy (beast D5) | the Coppers are the sources; Copper bought for free with a buy, Silver at 3, Gold at 6; trashers remove; a Treasure must lift the coin per card | the whole Supply face up all game: ten Kingdom piles chosen at setup and the basic piles; no random offer, no lean | none read for the Supply; Gary calls the fixed piles "a kind of boring simulation" | 2.2; R17, R19; docs/yard/beast/research/growth.md R10, R11 |
| Monster Train | 15: champion, 5 + 5 clan starters, 4 Stewards (beast D5) | Steward 5/8 in 2 capacity (beast D5) | a Steward for floor space (beast D5) | purge 50 rising to 250 (beast D5) | none: 3 ember a turn | the two chosen clans, one card of each in five of seven rings; the page names no other source | none read; the makers track win rates by clan pair | 2.3; R23; docs/yard/beast/research/growth.md R13 |
| Wildfrost | leader, pet and 8 (beast D5) | Scrappy Sword attack 2, no effect (beast D5) | a Scrappy Sword (beast D5) | the Muncher, treasure skip, reserve (beast D5) | none: counters, one play a turn | not reached | not reached | 2.5; docs/yard/beast/research/growth.md R15 |
| Dicey Dungeons | Warrior: one Sword (beast D5) | "not a very good card" (beast D5) | the piece it displaces (beast D5) | slots, the shop's removal (beast D5) | none: dice | not reached | not reached | 2.5; docs/yard/beast/research/growth.md R18, R19 |
| Inscryption | 4 cards and a side deck of 10 Squirrels (beast D5) | a Squirrel is 0 power, 1 health (beast D5) | the free Squirrel (beast D5) | the side deck; the Bone Lord (beast D5) | the resource sits outside the deck: free Squirrels drawn by choice, sacrificed for Blood | three cards, one must be taken; face-down choices by cost or by tribe; a Clover rerolls | not reached | 2.4; R24; docs/yard/beast/research/growth.md R20 |
| Magic: Limited | no starter: a sealed pool of six boosters, or a draft of one pick at a time to 45 cards | none | the weakest of the 22 or 23 spells that make the deck | a floor of 40, no maximum; unused cards are the sideboard; no copy limit | 17 or 18 basic lands of 40, added free in any number between games; a land drafted must beat a free basic | a random pack passed on; no lean; every colour comes | forty kept for Limited, sixty and four copies for Constructed, to stop degeneracy | 3; R15, R16 |
| Shandalar | chosen colour and difficulty; "somewhat random", with enough land for its cards | "might not work well together", and at the harder levels "less useful" | the weakest card kept; collecting and disposing is the strategy | a floor of 25 to 40 by difficulty, padded with random basics for a duel; copies by size; sell in towns | basic lands are owned cards at 20 gold at par, bought and sold; never anted | towns sell their terrain's colour; duels win the foe's ante; a quest may give a card of the player's choice; no lean to the deck | the manual: collect what you want and dispose of the rest | 4.1; R9, R10, R11 |
| Forge's Adventure mode | four starts; the preconstructed green deck holds 22 spells and 18 Forests | not read | not read | a floor of 40, filled with Wastes; autosell | basic lands added from the deck builder's control; only land art is sold | shops by biome; enemies drop cards of their own deck (389 of 465); a filter to the player's colours exists, used by none | the guide: 40 cards for a "much more predictable curve" | 4.2; R13, R14 |
| Hearthstone's Dungeon Run | 10, one copy each, fixed by class | "a little under powered" (Kosak) | the other two bundles: a pick is three cards at once | the deck grows three a round to 33 by the last boss; no removal in the rules read | none: a crystal a turn to ten | three bundles from twelve class buckets of class and neutral cards; a bucket taken is "slightly more likely" after; never outside the class's buckets | "to kind of help you build the deck"; the deck, not the bosses, is the mode | 5.1; R1, R2, R3, R4 |
| Path of Champions | by champion; Jinx 18 (9 cards, two each), its cards gaining items across runs | not read | not read | cut every copy for health that doubles, cut one of three, sell | none: a crystal a round to ten | Reinforcement offers another champion and two cards of the champion's archetype; reroll tokens | random options make "god-combos" fun, not a balance problem (Felder) | 5.2; R5, R6, R7 |
| Eternal's Forge and Gauntlet | Forge: no starter, 25 picks of one in three; Gauntlet: a constructed deck | none | the other two of the three | Forge's deck is fixed at 40 for the run | 15 power added by the game, of the deck's factions; Sigils owned from the start, any number; at least a third power | after five picks, locked to the deck's two factions | not reached | 5.3; R8 |
| Star Realms | 10: 8 Scout, 2 Viper | Scout 1 Trade, Viper 1 Combat | the Scout or Viper it dilutes | scrap: 15 of 80 trade cards | the Scouts are the sources; the Explorer, always for sale at 2, gives 2 Trade | a random trade row of five, refilled; no lean; the Explorer pile is always there | none read for the row | 6.1; R20; docs/yard/last-train/research/growth.md R11, R12 |
| Hero Realms | 10: 7 Gold, Shortsword, Dagger, Ruby | not read | the starter card it dilutes | sacrifice | the Gold cards are the sources; 16 Fire Gems always for sale | a random market of five from 80, refilled; no lean | none read | 6.2; R21; docs/yard/last-train/research/growth.md R13 |
| Ascension | 10: 8 Apprentice, 2 Militia | Apprentice 1 Rune against the Mystic's 2 | the Apprentice it dilutes | banish; "usually a good idea" for starters | the Apprentices are the sources; Mystics always for sale at 3, giving 2 | a random center row of six from 100, refilled; no lean | random rows against Dominion's fixed piles (Gary) | 6.3; R18, R19 |

What the table says [inferred: from the table].

- Where the resource is a card, the starter's source is the weakest card that makes it, and the game sells a better
  one beside it all game: Silver, the Mystic, the Explorer, Fire Gems.
- Where the deck holds Magic's mana, the basic source is free (Limited, Eternal, Forge's Adventure) or cheap and
  owned (Shandalar), and the deck's size has a floor that sources fill.
- Locks to a class, clan or faction are the rule in the single-player games; a lean within the deck's own colours,
  short of a lock, appears only in Dungeon Run's buckets.

## 8. LN76 when a share of the deck is sources

### 8.1 What a thin deck gains and loses

- A thin deck draws each spell more often: Forge's guide gives 2.5% a card in 40 against 1.6% in 60 [read R13].
- It keeps its share of sources only by shedding sources with spells: Shandalar's manual passes on tournament
  players' advice of a third to 40% of a deck in mana [read R9], Eternal a third [read R8], a Limited deck 17 or 18 of 40 [read R15]. With that share held, a
  thinner deck draws as many sources a turn as a thick one [inferred: from the shares].
- Every game read sets a floor under it or fixes its size: 40 in Limited and Forge's Adventure, 25 to 40 in Shandalar,
  45 in Eternal's Limited, and a fixed 40 in Eternal's Forge [read R15, R13, R9, R8].
- Shandalar alone takes copies away from a thin deck: one copy of a card under 20 cards [read R9]. Magic's makers capped
  copies at four so that a card would not "always be drawn every game" [read R16]. Both price a thin deck of copies,
  not a thin deck of different cards [inferred: from R9 and R16].

### 8.2 What a card taken must beat

- A spell taken must beat the weakest spell in the deck, or bring the sources it needs: about 0.74 of a source a spell
  at Limited's share [inferred: section 3.2].
- A source taken must beat the free basic source: a Limited player drafts a land only when it beats a basic he can
  add for nothing; a Dominion player takes a Silver against a free Copper [read R15, R17; inferred: from the free
  basics].
- Where a better basic source is always on sale (Mystic, Explorer, Fire Gems, Silver), the deck's sources grow
  without a reward and the reward's bar is a spell's [inferred: from section 6].

### 8.3 How the references keep a growing deck worth building

- By starters that do not work well together and are meant to be replaced (Shandalar, Dungeon Run, Ascension's
  banish advice) [read R9, R2, R18].
- By a floor that makes the first cards found fill out the deck rather than dilute it: Shandalar pads a short deck
  with random basic lands, Forge's Adventure with Wastes, so a found card replaces a land the deck did not choose
  [read R9, R13; inferred: from the padding].
- By rewards that build toward something the starter lacks: Dungeon Run's themed buckets, Path of Champions'
  archetype cards [read R1, R5].
- By locks that keep every offer playable in the deck's colours (Eternal's Forge, Monster Train's clans) [read R8,
  R23].

## 9. Basic sources pulled in (LN2005)

Which games let a player add and remove basic sources between fights, at what price, and why [read: the sections and
ids each row names].

| Game | The basic source | How it is added or removed, and when | What it costs | The makers' reason | Cite |
|---|---|---|---|---|---|
| Magic: Limited | the five basic lands | any number, to deck and sideboard, while building and between games | nothing; the organiser supplies them | none read | 3.1; R15 |
| Eternal | the five Sigils | any number in any deck; in Forge the game adds 15 power and the player adds none | nothing; owned from the start | none read | 5.3; R8 |
| Forge's Adventure mode | the basic lands | added from the deck builder's control; a short deck is filled with Wastes | no price named; only art is sold | none read | 4.2; R13 |
| Shandalar | the five basic lands | bought and sold in towns like any card; a short deck is padded for the duel only | 20 gold at par, 10 to 30 by town | none read | 4.1; R9, R10 |
| Dominion | Copper | bought from the Supply with a buy; trashed by Chapel and others | nothing but the buy | Chapel near-free because trashing teaches (beast) | 2.2; R17; docs/yard/beast/research/growth.md R11 |
| Ascension | Mystic (a better source) | bought from the always-available pile; banished back to it | 3 Runes, giving 2 | none read | 6.3; R18 |
| Star Realms | Explorer (a better source) | bought from its pile | 2 Trade, giving 2 | none read | 6.1; R20; docs/yard/last-train/research/growth.md R12 |
| Hero Realms | Fire Gem (a better source) | bought from its pile | not read | none read | 6.2; R21 |
| Inscryption | Squirrel | a side deck of ten, drawn by choice; never in the main deck | nothing | not reached | 2.4; docs/yard/beast/research/growth.md R20 |

- Five games give their basic source for nothing (Limited, Eternal, Forge's Adventure, Dominion's Copper,
  Inscryption's Squirrels). None read here asks coin to take one out: Limited and Forge's Adventure let the player
  drop it, Shandalar's towns buy it back, and Dominion needs a card that trashes, such as Chapel [inferred: from the
  table].
- No maker read here says why the basic source is free [judged].
- Where the deck holds Magic's mana and a minimum, the game also fills a short deck by itself: Shandalar with random
  basics, Forge's Adventure with Wastes, Eternal's Forge with 15 power of the deck's factions [read R9, R13, R8].

## 10. Rewards that lean to the deck (LN2008, LN2031)

How each game chooses what it offers, how far toward the deck, and whether it ever offers nothing outside the deck's
colours or class [read: the sections and ids each row names].

| Game | What the offer is drawn from | How far it leans toward the deck | Only within the deck's class, clan or colours? | The makers' reason | Cite |
|---|---|---|---|---|---|
| Slay the Spire | the character's own pool, by rarity | not at all within the class | yes, unless Prismatic Shard; shops add colorless | none read | 2.1; R22 |
| Monster Train | the two chosen clans | one card of each clan in five of seven rings | yes, as far as the page says | none read | 2.3; R23 |
| Hearthstone's Dungeon Run | twelve themed buckets of the class, class and neutral cards | a bucket taken comes "slightly more likely" later; its key card first | yes: the class's buckets | to "help you build the deck" | 5.1; R1, R2 |
| Path of Champions | the champion's archetype; other nodes by region | Reinforcement by archetype | not read | random options make "god-combos" fun | 5.2; R5, R6 |
| Eternal's Forge | the cards of the format | one card a choice of the first faction for four picks, then locked to two | yes, from the sixth pick | not reached | 5.3; R8 |
| Shandalar | towns by terrain colour; foes' ante; quests | by place, not by deck; a quest may give a card of the player's choice | no: the player walks to another colour | the manual's collect and dispose | 4.1; R9 |
| Forge's Adventure mode | shops by biome; enemies' own decks | by place; a filter to the player's colours exists, unused by enemies | no | not reached | 4.2; R13, R14 |
| Magic: draft | a random pack passed on | none; the drafter steers | no | not read | 3.3; R15 |
| Inscryption | the pool; face-down choices by cost or tribe | by the player's choice of cost or tribe | no | not reached | 2.4; R24 |
| Dominion, Star Realms, Hero Realms, Ascension | the Supply (fixed) or a random row | none | no: every card or row is open to all | Gary: random rows against fixed piles | 2.2, 6; R17, R19, R20, R21 |

- The single-player roguelikes lock the offer to a class, clan or faction chosen at the start or early (Slay the
  Spire, Monster Train, Dungeon Run, Eternal's Forge); none read here grows a second colour from the offers during a
  run [inferred: from the table].
- The games that lean less than a lock lean by place (Shandalar, Forge's Adventure) or by a theme taken (Dungeon Run),
  and Dungeon Run's maker says the theme lean is there so a player is not left waiting for a key card [read R2;
  inferred: from the table].
- LN2031's "never to nothing" has no exact match among the games read: every lock offers nothing outside it, and
  every open game leans by nothing or by place [inferred: from the table; read: yard/runs/pelagic/late-notes.md,
  LN2031].

## 11. Copy checks

One row a nearest work. The line is judged; the rest is read [read R17, R1, R2, R8, R24; read:
docs/yard/beast/research/growth.md R20; judged].

| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
|---|---|---|---|---|
| Dominion | Copper, Silver and Gold, worth 1, 2 and 3 coins and bought from a basic supply always on the table, beside a starter of seven Coppers | sources in the deck; a basic source the player adds freely | Pelagic's basic sources are its own mana, named in its own words, and none is a Treasure ladder bought with coins | growth-2 |
| Hearthstone's Dungeon Run | after each boss, three bundles of three cards from themed class buckets, a bucket taken coming more often | rewards that lean to what the deck holds | a lean stated by weight toward the deck's colours (LN2031), never themed three-card bundles from a class's buckets | growth-8 |
| Eternal's Forge | a run's deck drafted one of three until locked to two factions, then power added by the game | colours that steer offers; the game sets the deck's sources | offers never lock to the deck's colours (LN2031), and the player's button sets the sources (LN2006) | growth-9 |
| Inscryption | a side deck of free resource cards drawn by choice | a free basic resource | Pelagic's basic mana sits in the one deck with its spells (LN2028) | growth-10 |

## 12. Questions for later stages

- **Q-growth-1** (LN76, LN2004; T3): How weak is Pelagic's starter beside its first rewards, and is it meant to be
  replaced? Shandalar's starter "might not work well together" and Dungeon Run's is "a little under powered", both by
  design. [inferred: from sections 4.1 and 5.1]
- **Q-growth-2** (LN76, LN2005, LN2030; T3): What must a card taken beat when a share of the deck is sources: the
  weakest spell, or a spell plus the sources it brings? A Limited deck holding its share adds about three quarters of a
  source with each spell past 23. [inferred: from sections 3.2 and 8.2]
- **Q-growth-3** (LN2005, LN2030; T3): Does pulling in a basic source cost anything, and does removing one? Limited,
  Eternal, Forge's Adventure, Dominion's Copper and Inscryption's Squirrels cost nothing, Shandalar asks a card's
  price, and no game read asks coin to take one out. [inferred: from section 9]
- **Q-growth-4** (LN2008, LN2031; T3, A3): How do the deck's colours steer its rewards, and where does a second colour
  come from when no reward is ever locked? The roguelikes read lock to a class or faction; Shandalar and Forge lean by
  place; Dungeon Run leans by theme taken. [inferred: from section 10]
- **Q-growth-5** (LN2006, LN2023, LN2030; T3): How does the deck's size between fights price the button's answer? A
  thin deck keeps its share of sources only by shedding sources, and every game read puts a floor under the deck.
  [inferred: from sections 8.1 and 9]
- **Q-growth-6** (LN76, LN2005; T3): Does Pelagic set a minimum deck, and what fills a deck below it? Shandalar pads
  with random basic lands and Forge with Wastes, so a found card replaces a land nobody chose. [inferred: from section
  8.3]
- **Q-growth-7** (LN76; T3, T4): Does the copies allowed depend on the deck's size? Shandalar allows one copy under 20
  cards, and Magic's four-copy cap exists so a card is not "always drawn every game". [inferred: from sections 4.1
  and 3.1]
- **Q-growth-8** (LN2008, LN2031; T3, A3): Is there an always-available better source beside the basic one, as
  Ascension's Mystic and Star Realms' Explorer are? Where one exists the reward's bar is a spell's. [inferred: from
  sections 6 and 8.2]
- **Q-growth-9** (LN2031; T3): Can a reward offer a colour the deck does not hold, and how often? Every lock read
  offers nothing outside it, which LN2031 forbids. [inferred: from section 10]
- **Q-growth-10** (LN2004, LN2005; T3): Does the starter hold its own sources, or do they come from the button? Forge's
  preconstructed starter holds 18 lands of 40; Eternal's Forge adds 15 power by itself. [inferred: from sections 4.2
  and 5.3]

## Not reached

- Wildfrost's offers (which tribe's cards a reward or a shop shows): tried the Wildfrost Wiki's page and its API (both a
  bot check), the Wayback Machine's availability API (no copy of Tribes or Getting Started) and the Steam store's
  appdetails for app 1811990 (no rule on offers). The browser was not tried: the column is one cell of beast's game.
- Dicey Dungeons' offers: the Dicey Dungeons Wiki's Equipment page and the Warrior page by API hold the table in a
  module and no rule on which equipment a character finds. The browser was not tried, for the same reason.
- Shandalar's starting deck size and the full GameFAQs FAQ by its page: the page gave 403; its Wayback Machine copy of
  2025-01-21 was read instead.
- A maker's reason for free basic lands in Limited, for Slay the Spire's and Monster Train's class-locked rewards, and
  for Eternal's Forge adding power: tried web searches for interviews and designer columns; none says it.
- The Wildfrost Wiki and the Dominion Strategy Wiki are read in this folder only through beast's citations.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | the Hearthstone Wiki | Dungeon Run (revision 889709) | 2026-12-19, API (parse, wikitext) | rules, starter decks, rewards, the twelve buckets of each class |
| R2 | PCGamesN | Hearthstone Dungeon Run guide - bosses and cards for Hearthstone's single-player mode (dated 2018-04-25 on its page), quoting Dave Kosak and Yoon | 2026-12-19, page | the starter "a little under powered"; buckets weighted after a pick; the deck over the bosses |
| R3 | Blizzard Entertainment (Hearthstone's site) | Hearthside Chat with Dave Kosak: Dungeon Runs (Daxxarri, 2017-11-23) | 2026-12-19, page | "themed sets of three cards appropriate to your class" |
| R4 | the Hearthstone Wiki | Mana (revision 879583) | 2026-12-19, API | a Mana Crystal a turn, to ten |
| R5 | the League of Legends Wiki (its Legends of Runeterra pages) | LoR:The Path of Champions 2.0; LoR:Jinx/PoC; LoR:Encounters; LoR:Encounters/Reinforcement | 2026-12-19, API (parse, wikitext) | the mode, Jinx's starting deck, cut and sell nodes, Reinforcement |
| R6 | the Legends of Runeterra Dev Tracker | [2023] Upcoming new Path of Champions content, from Dan Felder's interview with TheSkilledRoy (Dan Felder's replies) | 2026-12-19, page | the lead features designer on random offers |
| R7 | English Wikipedia | Legends of Runeterra (revision 1385582222) | 2026-12-19, API | mana a round, to ten |
| R8 | the Eternal Card Game Wiki (Fandom) | Forge (rev 52086); Gauntlet (rev 55117); Power (rev 53599); Fire Sigil (rev 50299); Draft (rev 52028) | 2026-12-19, API (parse, wikitext) | Forge's picks, faction lock and added power; Gauntlet; the power share; Sigils |
| R9 | The Digital Antiquarian (a scanned copy of the manual) | MicroProse, Magic: The Gathering (1997), the manual | 2026-12-19, page (PDF) | Shandalar's starting deck, minimum decks, copies by size, terrain and towns, the manual's mana advice |
| R10 | GameFAQs | Magic: The Gathering FAQ (PC), by Dana Huyler, version 1.2 (1997-05-07) | 2026-12-19, Wayback Machine copy of 2025-01-21 (the page gave 403) | basic lands' price, never anted, padding |
| R11 | PC Gamer | The first digital deckbuilder was a Magic: The Gathering game from 1997 and it ruled (Jody Macgregor, 2022-02-11) | 2026-12-19, page | starting at 10 life, mana links |
| R13 | GitHub (Card-Forge/forge, its documentation, docs/Adventure at commit e11424d916) | Deck-Building-Tips; Gameplay-Guide; Configure-Planes; Create-Rewards; Towns-&-Capitals; and the repository's Home page | 2026-12-19, page (raw files) | lands from the deck builder, starts, the 40 floor and Wastes, reward filters and colorID, shops by biome |
| R14 | GitHub (Card-Forge/forge, its game data) | forge-gui/res/adventure/common/world/enemies.json (last change 9344815ef2, 2026-11-28); config.json; decks/starter/Adventure - Low Green.dck | 2026-12-19, page (raw files; the contents and commits API) | enemies with deckCard rewards and colorID counted; a starter's lands |
| R15 | the MTG Wiki (Fandom) | Limited (rev 560377); Booster Draft (rev 524789); Sealed Deck (rev 456823); Deck (rev 531273) | 2026-12-19, API (parse, wikitext) | the 40 floor, free basic lands, 17 or 18 lands, draft and sealed |
| R16 | Wizards of the Coast's site | Twenty Things That Were Going To Kill Magic (Mark Rosewater, Making Magic, 2013-08-05) | 2026-12-19, page | forty, then sixty and four copies, and the reasons |
| R17 | Rio Grande Games | Dominion rulebook, first-edition text (16 pages, a copy a board-game file library hosts) | 2026-12-19, page (PDF) | the Supply, Kingdom piles, Copper bought for free, Silver's and Gold's prices |
| R18 | Stone Blade Entertainment | How to Play Ascension | 2026-12-19, page | the starter, the center row, always-available cards, banish advice |
| R19 | A Bugged Life | Interview with Justin Gary, Creator of the Ascension Deck Building Game (2011-11-10) | 2026-12-19, page | the designer on Dominion's fixed piles and booster randomness |
| R20 | the Star Realms site (Wise Wizard Games) | Learn to Play | 2026-12-19, page | the starter, the trade row, Explorers |
| R21 | Wise Wizard Games | Hero Realms rulebook (the base game's, a copy a board-game file library hosts) | 2026-12-19, page (PDF) | the starter, the market, Fire Gems |
| R22 | the Slay the Spire Wiki (Fandom) | Card Rewards (rev 23171); Prismatic Shard (rev 24575); Colorless Cards (rev 24603) | 2026-12-19, API (parse, wikitext) | rewards by rarity from the class pool; colorless only through shops and events; the Shard |
| R23 | the Monster Train Wiki (Fandom) | Rarity (rev 9807) | 2026-12-19, API (parse, wikitext) | the draft's clans and rarity by ring |
| R24 | the Inscryption Wiki (Fandom) | Card Choice (rev 8098) | 2026-12-19, API (parse, wikitext) | the card choice variants |
