# How the reference games make a growing deck worth more than a thin one

This reader answers LN76 for the third game, on 2026-12-12: how weak each reference game's starter is, what a card
taken must beat to earn its slot, and how each game prices a large deck. It reads Slay the Spire's four starters
first, then Dominion, Monster Train, Wildfrost, Dicey Dungeons and Inscryption. It adopts the shop prices, reward odds
and skip rates of `docs/yard/research/spire-economy.md` (sections 6 to 8) and the A20 starters of
`docs/yard/research/reference-spikes.md` (section 3), and reads only what they lack. It ends in questions for the
mechanic stage and proposes no starter for beast [judged].

## 1. Findings

- **Every reference starter is a floor that most reward cards clear.** Of Slay the Spire's 76 class commons, 39 do
  more of a Strike's or a Defend's own job with no condition, 6 do the same plus a rider, 15 do a job no starter card
  does, and none is a bare Strike or Defend (section 2.2). Dominion starts every player on seven Coppers and three
  Estates, "a small sad collection" in its own rulebook's words (section 3). Wildfrost's Scrappy Sword is one of the
  plainest items in the game's pool: 69 of the 72 items no tribe starts with carry an effect beyond their attack
  (section 5) [read R1, R10; counted: sections 2.2 and 5].
- **One maker tested a strong start and cut it.** Dicey Dungeons' Witch first started with six useful spells; Terry
  Cavanagh saw that players "tended not to replace them" with the spells they found, so the next build gave her two
  starting spells and made the found spells stronger [read R19]. A starter strong enough to keep makes the cards found
  worth nothing (section 6) [inferred: from R19's account].
- **What a large deck costs is draws, and every game with draws sells a way to shed cards.** Slay the Spire, Dominion,
  Monster Train and Wildfrost draw a fixed hand from the deck, so each card taken makes every other card come up less
  often; each holds a take-out (a shop removal, a trasher, a purge, the Muncher) [read R3, R11, R13, R15;
  inferred: a fixed draw from a larger deck shows each card less often].
- **A take-out costs more than a card.** Slay the Spire's first removal costs 75 gold against 45 to 55 for a common,
  and rises 25 each use; Monster Train's purge starts at 50 and rises each use to 250 [read R3, R13]. Slay the Spire's
  makers price a slot emptied above a slot filled with a common [inferred: from R3's two prices].
- **Harder tiers make the starter heavier.** Slay the Spire's Ascension 10 adds Ascender's Bane, a curse no means can
  remove; Monster Train's Covenant ranks add starter copies and an unpurgeable Deadweight until the deck is 22 cards
  [read R4, R13]. Both treat a bigger, weaker starting deck as difficulty [inferred: from R4 and R13's tables].
- **A game without a draw prices a card by a slot.** Dicey Dungeons draws nothing: what is equipped is all there
  every turn, chosen from a backpack before the fight, in at most six slots [read R18]. Its maker calls the cost of
  that the "equipment problem": a player meets each enemy with equipment chosen earlier [read R19]. A card taken there
  must beat the item it displaces, not the draws it dilutes [inferred: from R18].
- **Beast v0.5 has the shape of Dicey Dungeons and the prices of Slay the Spire.** Its hand is half the deck, so a
  card found costs no draws and a card that does nothing costs nothing; yet its shop sells a take-out above a common
  card's price, as Slay the Spire's does (section 9) [read: beast-v0.5 docs/yard/beast/mechanic/synthesis.md 2.2 and
  14.9; read: beast-v0.5 yard/games/beast/content/index.ts]. Its take-out buys what dilution would have cost, in a
  game with no dilution [inferred: from section 9's two readings].
- **The makers' stated reasons are few, and point one way.** Cavanagh weakened a start so found cards would be
  taken (section 6). Dominion's designer kept a near-free trasher in the base game because trashing the starter is a
  lesson and "such a rush" (section 3.3). Wildfrost added a skip button in 1.0.5 because players asked for one
  (section 5.3). Mega Crit's patch notes made the Ascension 10 curse impossible to remove, then made it Ethereal
  (section 2.4). No Mega Crit source read here says why Strike and Defend are as weak as they are; "Not reached" lists
  where that was looked for [read R5, R11, R17, R19; judged].

## 2. Slay the Spire

### 2.1 The four starters

The four starting decks, at Ascension 0, from each character's page on the Slay the Spire Wiki; the A20 lists add
Ascender's Bane [read R1; read: docs/yard/research/reference-spikes.md section 3].

| Character | Cards | Strikes and Defends | The rest |
|---|---|---|---|
| Ironclad | 10 | 5 Strike, 4 Defend | Bash (2 energy: 8 damage, 2 Vulnerable) |
| Silent | 12 | 5 Strike, 5 Defend | Survivor (8 Block, discard 1), Neutralize (0 energy: 3 damage, 1 Weak) |
| Defect | 10 | 4 Strike, 4 Defend | Zap (channel Lightning), Dualcast (evoke an orb twice) |
| Watcher | 10 | 4 Strike, 4 Defend | Eruption (2 energy: 9 damage, Wrath), Vigilance (2 energy: 8 Block, Calm) |

- Strike deals 6 damage for 1 energy and Defend gains 5 Block for 1 energy, the same for all four characters
  [read R2].
- Strikes and Defends are 9 of the Ironclad's 10 starting cards, 10 of the Silent's 12, and 8 of the Defect's and the
  Watcher's 10 [counted: the table above, from R1].
- A Strike or a Defend cannot be found in a reward: the wiki's Strike page says it "cannot be obtained through regular
  card rewards" [read R2].

### 2.2 What a reward card beats

Population: every common card of each character in the wiki's Cards table, queried for Slay the Spire 1 alone (field
Game = 1), on 2026-12-12: 20 Ironclad, 19 Silent, 18 Defect and 19 Watcher commons, which match each character page's
own count. Numbers are unupgraded. Each common is put in one bucket by its own text [counted: R2, by the rule below].

- **More** of the starter's number: more damage than a Strike or more Block than a Defend, per card and per energy, or
  level on one and more on the other, with no condition. A card that costs 0 counts as more per energy.
- **Same plus**: level with a Strike or a Defend, plus a rider (a draw, Poison, an orb, Block beside damage).
- **Conditional**: the number depends on the deck or the fight (Body Slam, Clash, Perfected Strike, Barrage, Stack,
  Halt).
- **Other job**: no damage or Block number; it makes another count or moves cards (Poison, Shivs, orbs, Strength,
  stances, draw, energy).
- **Less** per card than a Strike or a Defend.

Commons by bucket, per character [counted: R2, by the rule above].

| Character | Commons | More | Same plus | Conditional | Other job | Less (of them, cost 0) |
|---|---|---|---|---|---|---|
| Ironclad | 20 | 11 | 2 | 3 | 3 | 1 (0) |
| Silent | 19 | 10 | 2 | 0 | 6 | 1 (1) |
| Defect | 18 | 7 | 2 | 2 | 3 | 4 (3) |
| Watcher | 19 | 11 | 0 | 1 | 3 | 4 (4) |
| All four | 76 | 39 | 6 | 6 | 15 | 10 (8) |

The cards in each bucket, so the count can be read again [counted: R2].

- Ironclad. More: Anger, Cleave, Clothesline, Headbutt, Heavy Blade, Pommel Strike, Shrug It Off, Sword Boomerang,
  True Grit, Twin Strike, Wild Strike. Same plus: Armaments, Iron Wave. Conditional: Body Slam, Clash, Perfected
  Strike. Other job: Flex, Havoc, Warcry. Less: Thunderclap (4 to all, and Vulnerable to all).
- Silent. More: Bane, Cloak and Dagger, Dagger Spray, Dagger Throw, Dodge and Roll, Flying Knee, Quick Slash, Slice,
  Sneaky Strike, Sucker Punch. Same plus: Backflip, Poisoned Stab. Other job: Acrobatics, Blade Dance, Deadly Poison,
  Outmaneuver, Piercing Wail, Prepared. Less: Deflect (4 Block for 0).
- Defect. More: Ball Lightning, Charge Battery, Compile Driver, Leap, Rebound, Steam Barrier, Streamline. Same plus:
  Cold Snap, Sweeping Beam. Conditional: Barrage, Stack. Other job: Coolheaded, Recursion, TURBO. Less: Beam Cell,
  Claw, Go for the Eyes (each 0 energy), Hologram (3 Block, and a card back).
- Watcher. More: Bowling Bash, Crush Joints, Cut Through Fate, Empty Body, Empty Fist, Evaluate, Flying Sleeves,
  Follow-Up, Protect, Sash Whip, Third Eye. Conditional: Halt. Other job: Crescendo, Pressure Points, Tranquility.
  Less: Consecrate, Flurry of Blows, Just Lucky, Prostrate (each 0 energy).

What the count says [counted: the lists above].

- No common is a Strike or a Defend with nothing added. The 10 that give less per card either cost no energy (8) or
  carry a rider (Thunderclap, Hologram) [counted: the lists above].
- 15 of the 76 commons, a fifth, do a job no starter card does; they are how a deck reaches its character's own counts
  (Poison, Shivs, orbs, stances) [counted: the "Other job" lists; inferred: none of the starters in section 2.1 makes
  Poison or Shivs].
- A reward after a normal fight is mostly commons: 60% common, 37% uncommon, 3% rare
  [read: docs/yard/research/spire-economy.md section 6]. So the card a player most often weighs against a Strike is
  one of these 76 [inferred: from the odds and the count].

### 2.3 How a large deck is priced

The ways Slay the Spire lets a deck shrink, swap or refuse a card [read R3, R4, R6, R7].

| Means | What it does | Price or limit | Cite |
|---|---|---|---|
| The Merchant's removal | takes one card out | 75 gold, then 25 more each use, once a shop; 10% more from Ascension 16 | R3 |
| Smiling Mask (common relic) | removal always 50 gold | a relic slot | R6 |
| Peace Pipe (rare relic) | "Toke" at a Rest Site takes a card out | the rest or upgrade given up | R6 |
| Empty Cage (boss relic) | takes 2 cards out on pickup | the other boss relics passed | R6 |
| The Cleric (Act 1 event) | takes one card out | 50 gold, 75 from Ascension 15 | R7 |
| Neow | remove 1 card, or remove 2 with a drawback | one blessing of four | R7 |
| Transform (Neow, Astrolabe) | swaps a card for a random one; Astrolabe swaps 3 and upgrades them | a blessing, a boss relic | R6, R7 |
| Skip | every card reward has a Skip button | the card | R6 |
| Singing Bowl (uncommon relic) | a reward skipped may give 2 Max HP instead | a relic slot | R6 |

- The wiki's Astrolabe page says a random card from a transform "will often be better than keeping" a starter Strike
  or Defend, and its Peace Pipe page names basic Strikes and Defends as the cards to remove [read R6].
- In Slay the Spire 2, a third party counts skips at about 5% after the first fight, rising to 16 to 22% by the sixth
  reward of Act 1 [read: docs/yard/research/spire-economy.md section 8]. The bar a card must clear rises as the deck
  improves [inferred: from the rising skip rate].

### 2.4 The curse a high Ascension adds

- From Ascension 10 every run starts with Ascender's Bane: "Unplayable. Ethereal. Cannot be removed from your deck."
  It is the only content locked behind Ascension, and no means can remove or transform it [read R4].
- Mega Crit's own patch notes record its path. Weekly Patch 17 (March 2018): "Ascension 10 now gives you Ascender's
  Bane rather than Parasite", and Neow, the Back to Basics event and the Wheel could no longer remove it. Weekly
  Patch 18: "Ascender's Bane nerf: now has Ethereal" [read R4, R5]. Parasite, the card it replaced, can be removed at
  a cost of 3 Max HP [read R4].
- Ethereal cards that are still in hand at the end of the turn are exhausted, so the curse costs one card of one hand
  in each fight it is drawn in, and then leaves that fight [read R4; inferred: from Ethereal's rule on R4's page].
  The makers' path reads as a choice of a cost that is small, sure and impossible to buy off [inferred: from R5's two
  steps].

### 2.5 The makers' reasons

- Balance means "every card should have its place", and a card picked too rarely "is basically not a card in our
  game" [read: docs/yard/research/spire-economy.md section 9].
- In a newsletter Q&A of 2026-10-29, Casey Yano answered a question about cards the team "nailed" with "Bash is the
  perfect card", and gave no reason [read R8, R9]. The reasons GamesRadar+ gives for it (Bash teaches Vulnerable's
  arithmetic in the opening hand) are its writer's speculation, as the article says [read R8].
- No Mega Crit source read here says why Strike and Defend are as weak as they are or why removal costs what it does
  [judged; see Not reached].

## 3. Dominion

### 3.1 The starter

- Each player starts with 3 Estates and 7 Coppers, draws 5 cards a turn, plays one Action and buys one card a turn,
  and may skip the buy [read R10].
- A Copper makes one coin, a Silver two and a Gold three [read R10]. An Estate makes nothing in play and is worth one
  victory point [read R12].
- The rulebook's own words: the deck "starts out a small sad collection of Estates and Coppers", and "players start
  with a weak initial deck and gradually acquire better cards over the course of the game" [read R10].

### 3.2 What a card bought must beat

- The starter's ten cards make 7 coins, 0.7 a card, so a five-card hand makes 3.5 coins on average [counted: 7 coins
  over 10 cards, from R10]. A card bought must lift that average or do something a Treasure does not [inferred: from
  the turn's one buy, paid in coins from one hand].
- Points are cards in the deck: a player wins with the most victory points in their deck, and a Victory card does
  nothing in a hand [read R10, R12]. The wiki calls the starting Estates "junk stop cards that only hinder any hand in
  which they appear" [read R12]. So buying points makes the deck worse, and the game's end is a race between building
  and clogging [inferred: from R10 and R12].

### 3.3 The price of a large deck, and the designer's reasons

- Shrinking is a card: Chapel costs the least a Kingdom card costs and reads "Trash up to 4 cards from your hand"
  [read R11]. The wiki's strategy text: the Coppers and Estates "are very weak, and get in the way of drawing much more
  powerful cards" [read R11].
- Donald X. Vaccarino, in The Secret History of the Dominion Cards (June 2011): Chapel began as "trash any number of
  cards"; a version that trashed up to 3 "was horrible. Just, way slower than the current version" [read R11].
- Vaccarino, January 2011: Chapel "is the most powerful Dominion card relative to its cost", yet "I think Chapel
  provides a lot of play value for new players. First it seems weak … Then you try trashing Estates and then trashing
  everything and it's such a rush." He kept its price: "If I had thought it was a mistake to print it at [that cost],
  I would have replaced it, not charged more for it" [read R11].
- Vaccarino, September 2017: "new players don't understand trashing immediately, and having such a blatant extreme
  trasher helps", and "I think it's great that sometimes trashing is so easy" [read R11].
- So Dominion's designer made the weak starter the subject of a lesson: the player learns that a card in the deck has
  a cost by finding the card that removes the starter [inferred: from his three statements].

## 4. Monster Train

- At Covenant 0 the deck is the champion, five starter cards of each of the two clans and four Train Stewards, 15
  cards [read R13].
- A Train Steward costs 1 ember and takes 2 of a floor's capacity for 5 attack and 8 health [read R14]. The wiki calls
  it "a filler unit" that soon becomes irrelevant, "taking up precious" capacity, "a very high purge priority" [read
  R13].
- Of the 51 uncommon units in the wiki's card data, 34 carry more attack and health per point of capacity than a
  Steward and 29 more per ember; of 25 rares, 14 and 13. Monster Train's 11 other common units are 1-capacity utility
  units (imps that trigger effects), so their stats do not compare [counted: the wiki's Module:Cards/Data, revision
  2024-01-19, its 100 unit cards with attack, health and capacity listed, R14].
- A unit taken must beat a Steward for the floor space it takes, and any card taken must beat what it dilutes in a
  draw of 5 a turn [inferred: from R13's capacity and the 5-card draw in docs/yard/research/spire-economy.md
  section 1].
- The price of size: every merchant purges, at 50, 75, 100, 150, 200 and then 250 gold, the count shared across the
  run; 20% more from Covenant 16 [read R13].
- Difficulty adds cards. Covenant 1 swaps four starters for random commons and adds an uncommon (16 cards); rank 2 adds a
  Deadweight ("Unplayable. Unpurgeable."); ranks 6, 8, 13 and 15 each add another starter copy; rank 17 a second
  Deadweight: 22 cards from rank 17 [read R13]. The makers grade difficulty partly by how much weak weight the deck
  starts with [inferred: from R13's table]. No statement of their reason was found (Not reached) [judged].

## 5. Wildfrost

### 5.1 The starter

- The Snowdwellers' deck: three Scrappy Swords, two Snow Sticks, a Sun Rod, a Flamewater and a Woodhead, with the
  chosen leader and a pet [read R15].
- A Scrappy Sword is an item of attack 2 with only flavour text ("A traditional trusty weapon"); a Woodhead is a
  clunker of 1 scrap that "Does nothing, but will take a hit for you :)" [read R16].
- Of the 72 items in the wiki's card data that no tribe starts with, 69 carry an effect beyond their attack; the three
  that do not are junk-like (Junk, Broken Vase, Lumin Goop) [counted: the wiki's Module:Cards/data, revision
  2025-12-15, R16].
- The player draws a hand of 6 and plays one card a turn [read R15; read:
  docs/yard/delve/research/deckbuilders.md R60].

### 5.2 What a card taken must beat

- A card taken must beat a Scrappy Sword for the one play a turn and for one of six places in a hand [inferred: from
  R15's hand of 6 and one play].
- The wiki's Muncher page names the starting weapons, Flamewater and the like as the cards "usually worth removing"
  [read R15].

### 5.3 The price of a large deck, and the makers' reason

- The Muncher, a map event, removes up to 2 cards "for the rest of the run" [read R15]. The Map page says it
  improves "consistency" [read R15].
- Frozen Travellers, where companions are recruited, "Cannot be skipped, although unneeded companions can be reserved
  at any time": a reserve outside the deck holds a companion not wanted [read R15].
- At release a treasure could not be refused, and a reviewer faulted "no way to turn down cards that bloat the deck"
  [read: docs/yard/delve/research/deckbuilders.md R63]. In version 1.0.5 (June 2023) the makers added a Treasure
  Skip Button: "This has been a highly requested option from players" [read R17].

## 6. Dicey Dungeons

- The Warrior starts with one Sword, which does a die's value in damage [read R18].
- Equipment is not drawn. Before a fight the player opens the backpack "to choose what equipment to bring to combat";
  the equipment slots hold six pieces of size 1 (a few pieces take 2), and the Witch has four [read R18].
- The wiki's Sword page: "It is not a very good card - many other cards … do exactly what Sword does but with an added
  bonus" [read R18].
- A piece taken must beat the piece it would displace from the slots; one not equipped costs nothing in the fight
  [inferred: from R18's backpack and slots].
- Terry Cavanagh, as Game Developer reports him (2018), names the "equipment problem": in any battle the player must
  use whatever is equipped, so each enemy is met with equipment chosen earlier, and "all the characters are going to
  struggle with that"; each character has its own way of dealing with it [read R19].
- He calls the game's core "a static planned set of equipment" against enemies that "always do the same things",
  with dice as the fair random part [read R19]. A no-draw deck is the plan he wanted, not a fault he met [inferred:
  from R19's quote].
- The Witch's first public build started with six useful spells in her book, and players "tended not to replace them"
  with the spells found in the dungeon. The next build gave her two starting spells and "boosted the power of
  subsequent pick-up spells" [read R19]. That is the one statement read here, from any maker, of why a start is kept
  weak: so that what a player finds replaces it [inferred: from R19's account].

## 7. Inscryption (Act I)

- The starter is four cards (Wolf, Opossum, Stoat, Bullfrog), and a separate side deck of ten Squirrels: free cards
  of 0 power and 1 health, whose "only intended function is to be sacrificed for Blood" [read R20].
- Each turn's draw is from the main deck or the side deck, the player's choice [read R20].
- So the weak cards that pay for the strong ones sit outside the deck and never dilute it; a card taken competes with
  the free Squirrel for the turn's one draw [inferred: from R20's side deck and draw].
- The Bone Lord's altar, a map event, takes a card from the deck and gives a boon for it [read R20].

## 8. The games side by side

The D5 table. Cells cite this file's sections and ids [read: sections 2 to 7; counted where the section counts].

| Game | Starter: size and what it holds | How weak: a starter card's output beside the reward cards (population) | What a card taken must beat | How a large deck is priced: remove, skip, upgrade, transform, other | The makers' reason | Cite |
|---|---|---|---|---|---|---|
| Slay the Spire | 10 or 12 cards; 8 to 10 Strikes and Defends; one or two signature cards | 39 of 76 commons do more of a Strike's or Defend's job unconditionally; none is a bare one (Slay the Spire 1 commons, the wiki's Cards table, 2026-12-12) | the card it dilutes in a 5-card draw: early a Strike, later the deck's average | remove (shop 75 +25, Cleric, Neow, Peace Pipe, Empty Cage), transform, upgrade at rest, skip (Singing Bowl pays for it); A10 adds an unremovable curse | "every card should have its place"; the curse made unremovable, then Ethereal; no stated reason for weak starters | R1 to R9 |
| Dominion | 10 cards: 7 Copper, 3 Estate | Copper 1 coin against Silver 2 and Gold 3; Estate nothing in play (base rules) | 0.7 coin a card, the starter's average; a Victory card makes it worse | trash (Chapel and other trashers), skip the buy | "a weak initial deck"; trashing kept near-free because it teaches and is "such a rush" | R10 to R12 |
| Monster Train | 15 at Covenant 0: champion, 5 + 5 clan starters, 4 Train Stewards; 22 from rank 17 | Steward 5/8 in 2 capacity; 34 of 51 uncommon units carry more per capacity (the wiki's card data, 2024-01-19) | a Steward for floor space; any card for its place in a 5-card draw | purge 50 rising to 250; Covenant adds starter copies and Deadweight (unpurgeable) | none found; the Covenant table grades difficulty by deck weight | R13, R14 |
| Wildfrost | leader, pet and 8: 3 Scrappy Sword, 2 Snow Stick, Sun Rod, Flamewater, Woodhead | Scrappy Sword attack 2 and no effect; 69 of 72 non-starter items carry an effect (the wiki's card data, 2025-12-15) | a Scrappy Sword, for one play a turn from a hand of 6 | the Muncher removes 2; treasure skip since 1.0.5; companions reserved outside the deck | the skip "highly requested" by players | R15 to R17 |
| Dicey Dungeons | the Warrior: one Sword; the Witch: two spells | "not a very good card": others do the same plus a bonus (the wiki's Sword page) | the piece it displaces from six slots | slots: a piece not equipped stays in the backpack; the shop removes | a start of six good spells was not replaced, so it was cut to two and found spells were made stronger | R18, R19 |
| Inscryption | 4 cards and a side deck of 10 Squirrels | a Squirrel is 0 power, 1 health, there to be sacrificed (the wiki's Squirrel page) | the free Squirrel, for the turn's one draw | the weak resource lives in a side deck; the Bone Lord takes a card for a boon | not reached | R20 |

What the six share [inferred: from the table].

- The starter is the floor of the card pool, and the pool's ordinary cards clear it, so the first rewards always pay.
- Where a hand is drawn, a card's cost is the draws it dilutes, and each game holds a means to shed cards; Slay the
  Spire prices it above a common card.
- Where nothing is drawn (Dicey Dungeons), the cost is a slot, and the maker's named problem is that a set chosen
  before the fight must answer every enemy.
- Two games keep the weak or free cards outside the deck (Inscryption's side deck, Wildfrost's reserve), so taking a
  card never forces a weak one to stay.

## 9. Beast v0.5 beside them

The pieces of the game as the owner played it that bear on growth, read from the tag `beast-v0.5` [read: beast-v0.5,
the files each bullet names].

- The hand is half the deck, never fewer than five, with no energy; with no card that draws, every card comes round
  every two turns, whatever the deck's size [read: beast-v0.5 docs/yard/beast/mechanic/synthesis.md 2.2].
- That rule was chosen against dilution: with a hand of five "every card found" was a cost, and half the deck makes
  every card come round as often as a starter card does in the starter. "What it costs him is its Loud number on the
  turn he plays it, which is the game's one price" [read: beast-v0.5 docs/yard/beast/mechanic/synthesis.md 2.2].
- Its own measure reads that "a deck's size alone costs nothing": one to four cards that do nothing leave the starter
  where it was [read: beast-v0.5 docs/yard/beast/mechanic/synthesis.md 14.9].
- The starter is ten cards: four Surprise!, two Put Up Bars, two Lean on It, Duck, and Hello, Everybody!, whose only
  effect is its noise [read: beast-v0.5 docs/yard/beast/mechanic/synthesis.md 3].
- The shop sells cards at 10, 15 and 30 and a take-out at 15, rising 5 each use, and a reward offers three cards
  [read: beast-v0.5 yard/games/beast/content/index.ts].
- So v0.5 prices a take-out above a common card, as Slay the Spire does, in a hand where a card's presence costs no
  draw [inferred: from the prices and 2.2].
- Hello, Everybody! does nothing but its noise, which is at once the game's one price and its widest scare [read:
  beast-v0.5 docs/yard/beast/mechanic/synthesis.md 2.2 and 3]. Every reference starter card read here does its own
  job, damage, Block, coin or an orb, a little; none is its own price alone [judged: from section 8's table].

## 10. Questions for the mechanic stage

- **Q-growth-1** (LN76, LN77; the hand of half the deck, no energy, synthesis 2.2): With a hand of half the deck, a card found
  costs no draws: what does a card taken cost, and what must it beat to earn its place? Every reference with a drawn
  hand prices a card by the draws it dilutes, and Dicey Dungeons, which draws nothing, prices it by a slot.
  [inferred: from sections 2.2, 6 and 9]
- **Q-growth-2** (LN76, LN77; the hand of half the deck, no energy, synthesis 2.2 and 3): What is the starter's weak card, the one most
  reward cards clear as Slay the Spire's commons clear a Strike? A reward pays only when it beats the card it sits
  among, and v0.5's starter mixes plain scares and bars with a card whose only effect is noise. [inferred: from
  sections 2.2 and 9]
- **Q-growth-3** (LN75, LN76; the hand of half the deck, no energy, synthesis 2.2): What makes a large deck worth building over a
  thin one, when every card already comes round every two turns? In the references a large deck pays by holding more
  kinds of card (the 15 commons that do a job no starter card does), and a thin deck pays by consistency.
  [inferred: from sections 2.2 and 8]
- **Q-growth-4** (LN77; synthesis 10.3, the shop's take-out): What does a take-out buy when a card's presence costs
  nothing? v0.5 prices it above a common card, as Slay the Spire does, where dilution is the reason to pay.
  [inferred: from sections 2.3 and 9]
- **Q-growth-5** (LN75, LN76; Fright and nerve, synthesis 2.1; Loud, 2.2): Is Loud, the one price a card pays when it is played, enough to
  make a player turn a card down? The references price a card for being in the deck, whether or not it is played.
  [inferred: from sections 1 and 9]
- **Q-growth-6** (LN76, LN176, LN177; the pot, synthesis 2.4 and 7.1; the days on the door, 2.4, 2.5 and 4; Hype, 7.1): Should the starter hold none of the makers of the
  game's core counts, so that taking cards is how a deck reaches them? A fifth of Slay the Spire's commons do a job no
  starter card does, and they are how a deck reaches Poison, Shivs or orbs. [inferred: from section 2.2]
- **Q-growth-7** (LN76; the hand of half the deck, no energy, synthesis 2.2; Regular and Hard,
  `yard/games/beast/content/index.ts`): Can Hard make the starter heavier, as
  Ascension 10's curse and the Covenant's Deadweight do, when v0.5 reads a dead card as costing nothing? Both
  references grade difficulty by deck weight, which needs a hand that weight hurts. [inferred: from sections 2.4, 4
  and 9]
- **Q-growth-8** (LN76; synthesis 6, the deck and its rewards): Should a reward that is skipped pay something, as
  Singing Bowl's Max HP does? Wildfrost added its skip because players asked for it, and a skip matters only when a
  card can make the deck worse. [inferred: from sections 2.3 and 5.3]
- **Q-growth-9** (LN76; the hand of half the deck, no energy, synthesis 2.2): If every card is in every hand, as Dicey Dungeons'
  equipment is in every fight, what is the pen's answer to its maker's "equipment problem", a set chosen before the
  fight that meets every room alike? Each of his characters has its own answer to it. [inferred: from section 6]
- **Q-growth-10** (LN76, LN77; the hand of half the deck, no energy, synthesis 2.2 and 3): How plain must the starter be for a found card
  to replace it? Dicey Dungeons' maker saw players keep a start of six good spells and cut it to two.
  [inferred: from section 6]

## Not reached

- A Mega Crit statement of why Strike and Defend are as weak as they are, or why removal costs what it does: tried a
  web search for interviews, the GDC 2019 talk's slides (no line on starters or removal), Neowsletter issue 27's Q&A,
  and a podcast page with Anthony Giovannetti; none says it. The browser was not tried: the question is one of a
  source's existence, not of a page that failed.
- The Dominion Strategy Wiki's own pages (Chapel, Copper, Estate, Trashing): the page and its API both returned a bot
  check; the Wayback Machine's availability API gave copies of Chapel (2025-12-03), Estate (2023-12-22) and Copper
  (2024-12-27), read instead. Trashing's copy timed out. The browser was not needed for what the copies hold.
- A Shiny Shoe statement of why Covenant ranks add starter copies and Deadweight: tried a web search for interviews;
  none says it. The Monster Train Wiki's pages give the table without a reason.
- An Inscryption maker's statement on the side deck: not searched beyond the wiki, which gives none.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | the Slay the Spire Wiki | Ironclad; Silent; Defect; Watcher | 2026-12-12, API (parse, wikitext) | starting decks, pool counts by rarity |
| R2 | the Slay the Spire Wiki | the Cards table, queried by colour for Slay the Spire 1 (Game = 1); Strike (Ironclad) | 2026-12-12, API (cargoquery; parse) | every common's cost and text; Strike and Defend; Strike not found in rewards |
| R3 | the Slay the Spire Wiki | The Merchant | 2026-12-12, API | removal price and its rise, card prices |
| R4 | the Slay the Spire Wiki | Ascension; Ascender's Bane; Parasite | 2026-12-12, API | the Ascension 10 curse, Ethereal, Parasite's cost |
| R5 | the Slay the Spire Wiki | Weekly Patch 17 - Patched in the Face; Weekly Patch 18 - Paranormal (Mega Crit's patch notes) | 2026-12-12, API | Ascender's Bane replacing Parasite, made unremovable, then Ethereal |
| R6 | the Slay the Spire Wiki | Smiling Mask; Peace Pipe; Empty Cage; Astrolabe; Singing Bowl | 2026-12-12, API | removal and transform relics, the skip that pays |
| R7 | the Slay the Spire Wiki | The Cleric; Neow | 2026-12-12, API | event removal, Neow's remove and transform |
| R8 | GamesRadar+ | Slay the Spire 2 devs declare the "perfect card," and of course it's one I thought was bad (Austin Wood, 2026-11-02) | 2026-12-12, page | the reporter's reading of Bash, marked as speculation |
| R9 | Mega Crit | Neowsletter issue 27 (2026-10-29), its Q&A | 2026-12-12, page | "Bash is the perfect card" |
| R10 | Rio Grande Games | Dominion, second edition rulebook (2021 printing) | 2026-12-12, page (PDF) | starting deck, turn, coin values, "a weak initial deck" |
| R11 | the Dominion Strategy Wiki | Chapel (the Wayback Machine's copy of 2025-12-03), quoting Donald X. Vaccarino's Secret History (2011), a forum post (2011) and an interview (2017) | 2026-12-12, Wayback Machine (the page and its API gave a bot check) | Chapel's text and strategy, the designer's reasons |
| R12 | the Dominion Strategy Wiki | Estate (copy of 2023-12-22); Copper (copy of 2024-12-27) | 2026-12-12, Wayback Machine | Estate and Copper as junk, Estate's value |
| R13 | the Monster Train Wiki | Starter Deck; Covenant Ranks; Merchants; Train Steward; Deadweight | 2026-12-12, API | starters by rank, purge prices, the Steward's role, Deadweight |
| R14 | the Monster Train Wiki | Module:Cards/Data (revision of 2024-01-19) | 2026-12-12, API | every unit's cost, capacity, attack and health |
| R15 | the Wildfrost Wiki | Tribes; Getting Started; Muncher; Map | 2026-12-12, API | starter decks, hand and play, the Muncher, unskippable companions and the reserve |
| R16 | the Wildfrost Wiki | Module:Cards/data (revision of 2025-12-15) | 2026-12-12, API | every item's attack and effect |
| R17 | the Wildfrost Wiki | Version History, 1.0.5 (from the makers' Steam news post of 2023-06-05, Steam store, app 1811990) | 2026-12-12, API | the treasure skip and its reason |
| R18 | the Dicey Dungeons Wiki | Dicey Dungeons; Warrior; Sword; Inventor; Witch; Ned | 2026-12-12, API | backpack and slots, sizes, the Sword |
| R19 | Game Developer | Witch-craft: How Dicey Dungeons balances chance and predictability (Alex Wiltshire, 2018-09-19) | 2026-12-12, page | the maker's "equipment problem", his core, the Witch's start cut from six spells to two |
| R20 | the Inscryption Wiki | Starter Deck; Side Deck; Squirrel; The Bone Lord | 2026-12-12, API | the starter, the side deck, the altar |
