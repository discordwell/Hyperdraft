# Pieces that act by themselves in a set order

Stage T1 research for `last-train`, round 1, unit `order`, read on 2026-12-13 for rows LN215, LN216, LN217, LN223, LN224
and LN212. It reads nine systems whose pieces act by themselves in an order, what acts on that order, overload taken on
purpose, and the fight that nearly plays itself, with the makers' reasons where a source gives them. It adopts, and does
not count again, the Defect's orb share (30 of the Defect's 75 cards act on orbs or Focus), what Ascension 20 winners
carry, beast's account of how games price a player who waits in safety, and delve's readings of Balatro, Backpack
Battles and Cobalt Core [read: docs/yard/research/reference-mechanic-share.md, section 2; read:
docs/yard/research/reference-spikes.md, section 2; read: docs/yard/beast/research/waiting.md R1; read:
docs/yard/delve/research/deckbuilders.md R14, R71, R22].

Tags: `read` (a source states it, with its id in the References table), `counted` (counted here, with the population),
`inferred` (follows from the named claims), `judged` (my opinion). It proposes no card, rule or number for last-train
[judged].

## 1. Findings

- **The order is a place, and in most games the player owns it.** In every system read, a piece acts by where it sits: a
  slot, a lane, a reel, a place on a board [read R1, R10, R24, R41, R44]. In Balatro the player moves jokers at any
  time, even during a boss round; in Super Auto Pets, Hearthstone Battlegrounds and Backpack Battles, between fights; no
  source read puts a price on a move [read R15, R24, R37, R44]. In Luck be a Landlord the reels place the symbols at
  random each spin, and in the Defect's slots the order is the order of channelling, changed only by evoking [read R1,
  R41]. Super Auto Pets, Hearthstone Battlegrounds and The Bazaar take no input during a fight at all, and Backpack
  Battles fights saved builds [read R24, R40, R44, R35; read: docs/yard/delve/research/deckbuilders.md R32].
- **No piece in four pools swaps two others.** None of Balatro's 150 jokers, Super Auto Pets' 61 Turtle Pack pets, The
  Bazaar's 635 items with text, or Luck be a Landlord's 145 symbols says "swap" [counted: each pool's text searched for
  the word, the wiki lists of 2026-12-13, R12, R23, R29, R43]. Moving a piece is the player's free act. The one effect
  read that acts on the whole order is a foe's: Balatro's last-ante boss Amber Acorn flips every joker face down and
  shuffles them [read R15]. So a swap that also fires both pieces (LN217's Coupling Rod) has no priced reference here
  [inferred: from the count and R15].
- **Act again is the kind most used, and every case limits it.** Slay the Spire plays the first card each turn twice
  (Echo Form, 3 energy, Ethereal), the next one or two cards of a type twice (Burst, Double Tap, Amplify), the next orb's
  passive again (Loop) and the rightmost orb's passive again (Gold-Plated Cables) [read R4, R5]. Balatro has 6 jokers that
  retrigger cards, each tied to which cards: 2 to 5, face cards, the first scored card, the final hand, the next 10 hands,
  cards held [counted: the 150 joker infoboxes, R12]. Super Auto Pets' Tiger repeats the ability of the pet ahead, at
  Tiger's level [read R25]; Hearthstone Battlegrounds' Brann and Titus Rivendare make Battlecries and Deathrattles fire
  again [read R46, R47]; 63 of The Bazaar's 635 items name Multicast [counted: R29]. Each limits it by a count a turn, by a
  position, or by a kind of piece [inferred: from the same sources].
- **Doublers do not multiply each other, and doubling a count costs the card.** In 2020 Hearthstone Battlegrounds
  fixed a Baron Rivendare and a golden one stacking, and the same for Brann; a golden one makes the effect fire three
  times [read R45, R47]. Each Balatro copy joker adds one copy [read R13]. Slay the Spire's Catalyst and Limit Break double a count and exhaust: Catalyst always, Limit Break until upgraded
  [read R4].
- **Chains are short and read neighbours.** In every game read the shortest chain where one piece's act feeds another
  is two pieces (section 4) [counted: section 4's table]. The share of a pool that reads another piece's act or place
  runs from 7.3% of Balatro's jokers to 35.9% of The Bazaar's items (section 4), and the Defect puts 40.0% of its cards
  on its orbs [counted: section 4; read: docs/yard/research/reference-mechanic-share.md, section 2].
- **Overload on purpose shows on a meter before it bites.** Frostpunk's generator overdrive adds a heat level and 4%
  stress an hour, sheds 2% an hour when off, warns at 95% and explodes at 100% [read R50]. Dicey Dungeons' Robot fills a
  CPU meter with each die: an exact hit pays a jackpot, going over takes all its equipment until next turn [read R51].
  Cobalt Core costs 1 hull for Heat of 3 or more at end of turn [read: docs/yard/delve/research/deckbuilders.md R22]. The
  owner's Runaway Boiler (damage for Heat left at end of turn) is closest to Cobalt Core's rule (section 9) [inferred:
  from LN217; read: docs/yard/delve/research/deckbuilders.md R22].
- **In an autobattler the whole fight plays itself, and the makers end it and cut loops.** The Bazaar's store page says
  to construct a strategy "then watch it destroy your enemies"; a player calls it "a game that literally plays itself"
  [read R35, R36]. Backpack Battles deals both sides growing Fatigue from 17 seconds, "intended to prevent the battles
  from going on indefinitely" [read R39]. The Bazaar's makers set out to "reduce the prevalence and power of 'instant'
  infinite loops", to add active effects to passive items and to end combat faster with Sandstorm [read R34].
- **In a turn-based game the build that nearly plays itself is rare, and players call it dull once it runs.** 5.4% of
  Slay the Spire's Steam players have ever reached 25 Focus [read R7]. A player: Lightning and Frost with Focus "renders
  Defect boring once it does get going" [read R9]. Mega Crit's rule is that an overpowered combo is acceptable when "rare
  and difficult to pull off" [read: docs/yard/research/spire-economy.md, section 9]. In Balatro 22.4% of Steam players
  have scored 100,000,000 in one hand, against 71.4% who have won a run [read R19]; its makers left the overflow score
  "naneinf" in as "iconic" and gave the last ante bosses that act on the jokers [read R15, R16, R17].
- **Beside the engine, the turn keeps a hand.** The Defect's orbs act at the end of the turn after the hand is played,
  and Plasma at its start; the hand still chooses what to channel, which pushes out the front orb, and when to evoke
  [read R1]. A Balatro round is still a choice of up to five cards to play or discard, with few hands [read:
  docs/yard/delve/research/deckbuilders.md R14].

## 2. The systems

### 2.1 The reference game first: the Defect's orbs

- **Slots.** The Defect starts with 3 orb slots, holds 10 at most, and slots do not carry over between fights [read R1,
  R2]. Capacitor gains 2 (3 upgraded), Inserter 1 every two turns, Runic Capacitor 3 at the start of each fight, Consume
  loses 1 for 2 Focus [read R2, R4, R5].
- **Order.** A channelled orb goes into the rightmost empty slot. Into full slots, every orb shifts one place and the
  active one at the end is pushed out and evoked. The active orb is evoked first [read R1, R2].
- **When they act.** Each orb's passive fires at the end of the turn; Plasma's fires at the start [read R1].
- **Focus.** It raises every orb's passive and evoke but Plasma's, as Strength raises Attacks [read R1].
- **The four orbs.** Lightning hits a random foe for 3, evoked 8; Frost blocks 2, evoked 5; Dark adds 6 to its own evoke
  each turn; Plasma gives 1 energy, evoked 2 [read R1].
- **What a journalist saw at launch.** "a third zone that you can grow and shrink in each battle", and with Focus "a lot
  of ongoing automatic damage every turn" [read R8].

### 2.2 D2: a row a system

Caption: each row is read from the ids in its last cell; "what the player decides" is inferred from the same rows
[read: the Cite cells; inferred: from the rules in each row].

| Game | Pieces and slots: cap, how it grows | Order rule: what acts first; may the player change it | What feeds what: makers, spenders, payers | What acts on the order: again, copy, swap, on loss, double at a price | Overload on purpose: gain, risk, how it shows | What the player decides each turn once it runs | The makers' reason | Cite |
|---|---|---|---|---|---|---|---|---|
| Slay the Spire, the Defect | orbs in 3 slots, 10 at most; cards and relics add slots for the fight | first in, first evoked; passives at end of turn, Plasma at start; changed only by channelling and evoking | orbs make damage, Block or energy; Focus pays every orb; Barrage pays per orb held | again: Loop, Gold-Plated Cables, Dualcast, Multi-Cast; copy: Recursion re-channels the orb it evokes; on loss: an orb pushed out is evoked; Emotion Chip fires every orb after HP lost | none on the orbs; elsewhere Runic Dome gives energy and hides intents | which cards to play, what to channel (it pushes out the front orb), when to evoke | not read for the slot cap; an overpowered combo is acceptable when rare and hard to set up | [read R1, R2, R4, R5; read: docs/yard/research/spire-economy.md, section 9] |
| Balatro | 5 joker slots at the start of most runs; Negative jokers and the Antimatter voucher add one | left to right within each step of scoring; +Mult before xMult scores more; jokers can be moved at any time, even in a boss round | scored cards make chips and Mult; jokers pay on cards scored, held or played; Baseball Card pays on other jokers | again: 6 retrigger jokers; copy: Blueprint (joker to the right), Brainstorm (leftmost); on loss: Ceremonial Dagger destroys the joker to its right and gains; double at a price: Madness gains xMult and destroys a random joker | none on the row | which cards to play or discard; where to move jokers | not read for the cap; the overflow score kept as "iconic" | [read R10, R11, R13, R15, R17; counted: R12] |
| Super Auto Pets | a team of 5 pets | Start of Battle abilities fire first; then the two front pets hit each other at once, and the next steps up; rearranged in the shop, never in battle | faint, hurt and summon triggers; 11 of 61 Turtle pets trigger on another pet's act | again: Tiger; copy: Parrot copies the pet ahead; on loss: 12 Faint pets; Whale swallows the pet ahead and releases it on fainting | none | nothing in battle; in the shop: buy, sell, roll, feed, rearrange | not read | [read R23, R24, R25, R26; counted: R23] |
| The Bazaar | items of 1, 2 or 3 board slots; levels add board slots | no order: each item fires on its own cooldown, in real time; place matters by adjacency and left or right | an item's use feeds another's: 100 of 635 items fire on another item's use; Haste and Charge speed others, Slow and Freeze stop a foe's | again: Multicast (63 items); copy: Mirror and 3D Printer become copies of the item to their left; on loss: items that act when sold | none on purpose; Sandstorm ends long fights | nothing in combat; between fights: buy, sell, place, upgrade | reduce "instant" infinite loops; give passive items active effects; slow the endgame's pace | [read R29, R30, R31, R32, R33, R34; counted: R29] |
| Backpack Battles | items on a grid of 63 tiles; a class starts with 12 to 14 and buys bags for more | no order: each item fires on its cooldown in real time; place matters by star and diamond cells; arranged and rotated before the fight | weapons spend a shared stamina pool, 5 at the start and 1 a second; Heat makes every item 2% faster a stack | not read beyond the grid's own links | spending past stamina: a weapon that cannot pay does not attack and its cooldown restarts | nothing in battle; in the shop: buy, craft, arrange | Fatigue, to stop fights going on indefinitely | [read R37, R38, R39; read: docs/yard/delve/research/deckbuilders.md R71] |
| Luck be a Landlord | symbols in a slot machine of 20 places (5 reels of 4); the stock can hold more, but only 20 show a spin and a symbol off screen does nothing | placed at random each spin; processed top to bottom in a reel, then the next reel to the right | symbols pay coins; 49 of 145 act on or read an adjacent symbol (Cat destroys adjacent Milk for 9 coins) | on loss: symbols that pay or add a symbol when destroyed | none | none in a spin; after it: add one of three random symbols | symbols removed so the pool holds fewer near-copies | [read R41, R42; counted: R43] |
| Hearthstone Battlegrounds | 7 minions at most | the side with more minions attacks first; minions attack from leftmost to rightmost, repeating; free to rearrange in the Recruit Phase | Battlecries and Deathrattles; Deathrattle summons join the left-to-right order | again: Brann (Battlecries), Titus Rivendare (Deathrattles); golden versions three times; on loss: Deathrattles | none | nothing in combat; in the Recruit Phase: buy, sell, rearrange, upgrade, freeze | not read; Baron Rivendare removed from the general pool in 2023 | [read R44, R45, R46, R47] |
| Vampire Survivors | up to 6 weapons chosen at level-ups | no order: each weapon fires on its own cooldown | a maxed weapon and its passive item evolve the weapon at a chest | an upgrade resets a weapon's cooldown and fires it at once | none | where to move, every moment; what to take at each level | not read | [read R48] |
| Factorio | machines on the map, as many as are built | no order: every machine runs at once | mechanical arms and transport belts automate production; power feeds every machine | not read | demand past supply slows every machine on the network in proportion; the satisfaction bar turns yellow, then red | what to build and fix next | not read | [read R49, R52] |

## 3. What acts on the order (D2k)

Caption: each row is read from its last cell [read: the Cite cells].

| Kind | Games that have it, with the piece | What it costs there | Cite |
|---|---|---|---|
| Act again | Slay the Spire: Echo Form, Burst, Double Tap, Amplify, Loop, Dualcast, Multi-Cast, Gold-Plated Cables, Necronomicon; Balatro: Mime, Dusk, Hack, Seltzer, Sock and Buskin, Hanging Chad; Super Auto Pets: Tiger; Hearthstone Battlegrounds: Brann, Titus Rivendare; The Bazaar: Multicast | a card's energy and a slot of the hand; once a turn (Echo Form, Necronomicon); a kind or place of piece (Gold-Plated Cables the rightmost orb, Tiger the pet ahead, Hack ranks 2 to 5); a Curse (Necronomicon); Seltzer ends after 10 hands; Tiger's own body | [read R4, R5, R25, R46, R47; counted: R12, R29] |
| Copy a neighbour | Balatro: Blueprint (to the right), Brainstorm (leftmost); Super Auto Pets: Parrot (the pet ahead, until the next turn); The Bazaar: Mirror and 3D Printer (the item to the left); Slay the Spire: Recursion (the orb it evokes) | a joker or pet slot; Brainstorm does nothing when it is leftmost; Blueprint copies no passive effect | [read R4, R13, R14, R26; counted: R29] |
| Swap two | no piece in Balatro, Super Auto Pets, The Bazaar or Luck be a Landlord; moving pieces is free between fights or at any time; Balatro's Amber Acorn shuffles the jokers as a foe | nothing: it is a free act, or a foe's | [counted: R12, R23, R29, R43; read R15] |
| Act on loss | Super Auto Pets: 12 pets fire on their own Faint, Shark and Fly on a friend's, Ox on the friend ahead's; Hearthstone Battlegrounds: Deathrattles, doubled by Rivendare; Slay the Spire: an orb pushed out of full slots is evoked, Emotion Chip fires every orb after HP is lost; Balatro: Ceremonial Dagger destroys its right neighbour and keeps double its sell value as Mult; Luck be a Landlord: symbols that pay when destroyed | the piece is gone for the fight, or the run (Balatro) | [read R4, R5, R13, R45, R46; counted: R12, R23, R43] |
| Double at a price | Slay the Spire: Catalyst (doubles Poison, exhausts), Limit Break (doubles Strength, exhausts until upgraded); Balatro: Madness (gains xMult, destroys a random joker); Frostpunk: overdrive (one more heat level, stress) | the card leaves for the fight; another piece is destroyed; the machine nears a blow-up | [read R4, R50; counted: R12] |

## 4. What feeds what (LN216's shape)

Caption: makers, spenders and payers are named from each game's own text; the shortest chain is the fewest pieces in
which one piece's act feeds another's, counted from the examples named; each share is counted over the population in
its cell [counted: the populations named; read: the Cite cells].

| Game | A maker | A spender | A payer that reads another piece's act | Shortest chain, pieces | Share of the pool that reads another piece (population) | Cite |
|---|---|---|---|---|---|---|
| Slay the Spire, the Defect | Plasma orb: 1 energy each turn | any card the energy buys; Fission evokes or removes every orb for energy and a card each | Static Discharge channels Lightning on each unblocked hit; Emotion Chip fires every orb after HP lost | 2 (Plasma, then a card) | 30 of 75 Defect cards act on orbs or Focus (40.0%) | [read R4, R5; read: docs/yard/research/reference-mechanic-share.md, section 2] |
| Balatro | a scored card's chips and Mult | none: nothing is spent but hands and discards | Baseball Card (uncommon jokers each x1.5), Abstract Joker (+3 Mult a joker), Swashbuckler (other jokers' sell value) | 2 (Hanging Chad, then any joker that pays on a scored card) | 11 of 150 jokers act on other jokers (7.3%); 3 read a joker's place (2.0%); 6 retrigger (4.0%) | [read R10; counted: R12, 150 infoboxes, 2026-12-13] |
| Super Auto Pets | Elephant: after attack, 1 damage to the friend behind | none | Blowfish: when hurt, 3 damage to a random enemy | 2 (Elephant, Blowfish behind it); 3 with Tiger behind Blowfish | 11 of 61 Turtle Pack pets trigger on another pet's act (18.0%); 15 name a friend's place (24.6%) | [read R25; counted: R23, the Turtle Pack rows, 2026-12-13] |
| The Bazaar | any item used | Charge and Haste spent on other items | items that fire "When you use" another item or an adjacent one | 2 (an item, then one that charges on its use) | 100 of 635 items fire on another item's use (15.7%); 175 name a place: adjacent, left, right (27.6%); 228 either (35.9%) | [counted: R29, the wiki's item table, 2026-12-13] |
| Luck be a Landlord | Milk | Cat destroys adjacent Milk | Cat pays 9 coins for each Milk it destroys | 2 (Milk beside Cat) | 49 of 145 symbols act on or read an adjacent symbol (33.8%) | [counted: R43, live symbols without the Special ones, 2026-12-13] |
| Hearthstone Battlegrounds | a Deathrattle minion | none | Titus Rivendare: Deathrattles fire an extra time | 2 | not counted | [read R46] |

- **Read across the table.** No reference read needs three pieces for a working chain; LN216's example is a three-piece
  chain (Heat made, Heat spent to hit, a card drawn when a carriage hits) [inferred: from the table and LN216].
- **Leftover synergy has a place.** In Balatro, an additive Mult joker left of a multiplying one scores more (40 x 8 x 2
  = 640 against 480), and no joker says so [read R10].

## 5. Overload on purpose (LN224)

Caption: each row is read from its last cell [read: the Cite cells].

| Game | The push | What it gains | What it risks | How the risk shows | Cite |
|---|---|---|---|---|---|
| Frostpunk | the generator's Overdrive | one more heat level at once, two with a research, at no more coal | stress +4% an hour while on, -2% an hour when off; at 100% the generator explodes and the game ends; the first time, a choice: sacrifice a Steam Core or children, or lose | a stress meter; a warning at 95%, not given the second time | [read R50] |
| Dicey Dungeons, the Robot | calculate one more die into the CPU | an exact hit of the target pays one of three jackpot bonuses | over the target, every piece of equipment vanishes until next turn | the CPU meter and its target, before each die | [read R51] |
| Cobalt Core | ending a turn with Heat | not read | 1 hull at end of turn with Heat of 3 or more | the Heat status | [read: docs/yard/delve/research/deckbuilders.md R22] |
| Backpack Battles | more weapons than stamina pays for | more attacks while stamina lasts | a weapon that cannot pay does not attack, and its cooldown restarts | the stamina bar | [read R38] |
| Factorio | more machines than power | more output while power lasts | every machine on the network slows in proportion | the satisfaction bar, yellow above half and red below | [read R49] |

- **Two shapes.** In Frostpunk and Dicey Dungeons the push is a choice the player makes, with a threshold shown and a
  cost that lands at once; in Backpack Battles and Factorio overload is a slowdown that every piece shares [inferred:
  from the table].
- **Frostpunk names the gain as a saving.** Its wiki reads overdrive as a way to save coal, best used whenever stress is
  at 0% [read R50].

## 6. The fight that nearly plays itself (LN223), and the turn beside it (LN224)

Caption: each row is read from its last cell; "how rare" carries its population [read: the Cite cells].

| Game | The build | How rare, and how reached (population) | What players say | What the makers did | Cite |
|---|---|---|---|---|---|
| Slay the Spire, the Defect | Frost and Focus: once the shields are up the Defect "can devote every Energy to damage" | 25 Focus reached by 5.4% of Steam players, 25 cards in a turn by 23.4% (Steam's global statistics, read 2026-12-13); Defragment is in 74% and Capacitor in 52% of Ascension 20 Defect Heart wins (`dump-a20-heart`) | "renders Defect boring once it does get going" | foes against it: the Heart deals the player 1 damage for each card played and loses no more than 300 HP a turn; Time Eater ends the turn every 12 cards; the rule: rare and hard to set up | [read R3, R6, R7, R9; read: docs/yard/research/reference-spikes.md, section 2; read: docs/yard/beast/research/waiting.md R1, R2; read: docs/yard/research/spire-economy.md, section 9] |
| Balatro | copied retriggers and multipliers that pass a blind in one hand, up to an overflowed score | 100,000,000 in one hand by 22.4% of Steam players, a run won by 71.4% (read 2026-12-13); naneinf needs strategies a player "is extremely unlikely to hit" without knowing | a player's "first unseeded naneinf"; another: "Couldn't naneinf anymore without the serpent" | left it: naneinf kept as "iconic"; foes against the row: Amber Acorn flips and shuffles the jokers, Crimson Heart disables one each hand | [read R15, R16, R17, R18, R19, R22] |
| Super Auto Pets | Tiger behind a strong pet (Crocodile, Snake) | not counted: the game shows no global statistics on Steam | "you have behind him a crocodile and boom it does the job. I feel like it needs a nerf"; "lottery winning tiger snake" | not read | [read R27, R28] |
| The Bazaar | "instant" infinite loops | not counted | "a game that literally plays itself" | capped it: a patch goal to reduce their prevalence and power; Sandstorm made to end combat faster | [read R34, R36] |
| Hearthstone Battlegrounds | Baron Rivendare with Deathrattle minions | not counted | not read | Baron restricted to Undead lobbies in 2023 and removed from the game in 2025; Titus Rivendare, added in the same 2023 patch, makes Deathrattles fire an extra time; a Baron and a golden Baron stopped stacking in 2020 | [read R45, R46] |
| Backpack Battles | any board: every fight runs with no input | every fight | not read | Fatigue from 17 seconds, rising faster after 60 | [read R39] |

- **Balatro's one-hand score, as a share of need.** The white-stake ante 8 base is 50,000 and a boss blind is twice the
  base, so 100,000,000 in one hand is 1,000 times the last boss's need [inferred: from R15; read:
  docs/yard/delve/research/deckbuilders.md R12].
- **What stays the player's.** Where the fight runs with no input (Super Auto Pets, Hearthstone Battlegrounds, The Bazaar,
  Backpack Battles), every decision moves to the shop between fights [read R24, R44, R35, R37]. Where a turn remains
  (Slay the Spire, Balatro, Vampire Survivors), the engine acts beside a hand or a movement that the player still plays:
  the orbs after the hand, the jokers on the chosen cards, the weapons around where the player stands [read R1, R10,
  R48].
- **Players read "plays itself" as both praise and complaint.** PC Gamer's 2018 piece praises "ongoing automatic damage
  every turn"; the 2021 player calls the same build boring once it runs [read R8, R9].

## 7. The makers' reasons for the cap and the order (LN212)

- **Slay the Spire.** No reason read for 3 slots or 10. The reason read is for combos as a whole: acceptable when "rare
  and difficult to pull off", too powerful when also "too easy to set up" [read: docs/yard/research/spire-economy.md,
  section 9].
- **Balatro.** No reason read for 5 joker slots or left-to-right scoring. LocalThunk kept the overflow score: "It was an
  accident and it's kinda perfect. Yeah iconic" [read R17]. The 1.0.1f patch changed many jokers' numbers with no
  reasons given, and made Swashbuckler read every other joker instead of those to its left [read R20].
- **The Bazaar.** The 0.1.3 patch goals: reduce "instant" infinite loops, give passive-only items active effects, slow
  combat in the endgame, end long fights with a faster Sandstorm [read R34].
- **Backpack Battles.** Fatigue is "intended to prevent the battles from going on indefinitely" [read R39].
- **Luck be a Landlord.** Symbols were removed "to reduce the total number of symbols in the 'symbol pool'", so players
  meet fewer near-copies [read R42].
- **Hearthstone Battlegrounds.** No reason read for 7 minions or left-to-right attacks. The patch history shows doubling
  kept and narrowed: a Baron and a golden Baron stopped stacking in 2020, and Baron was restricted to Undead lobbies in
  2023 [read R45].
- **Super Auto Pets, Vampire Survivors, Factorio, Frostpunk.** No maker's reason read for their caps or overdrive
  [judged].
- **Balatro's lineage.** It grew from a clone of the card game big two after LocalThunk watched a stream of Luck be a
  Landlord [read R21].

## 8. Synergies named on no card

- **Slay the Spire.** Lightning's passive lands at the end of the player's turn, before the foe's Block wears off
  [read R1].
- **Balatro.** +Mult left of xMult scores more [read R10].
- **Super Auto Pets.** Elephant's hit on the friend behind sets off Hurt pets, and Tiger doubles them [read R25].
- **The Bazaar.** Each cast of a Multicast item counts as a use for items that fire on use [read R30].
- **Backpack Battles.** Weapons share one stamina pool, so one more weapon can stall the others [read R38].
- **Luck be a Landlord.** A symbol's reel and row decide when it is processed [read R41].
- **Hearthstone Battlegrounds.** A Deathrattle's summons join the left-to-right attack order [read R44].
- **Factorio.** Low power slows every machine at once [read R49].

## 9. Copy checks

Caption: the line is judged; the rest is read from each row's sources [judged; read R1, R10, R23, R29, R37; read:
docs/yard/delve/research/deckbuilders.md R22].

| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
|---|---|---|---|---|
| Slay the Spire (the Defect) | elemental orbs channelled into a few slots, each acting every turn, the oldest pushed out and evoked; Focus raises them all | pieces that act by themselves each turn in a row of slots that can grow | carriages are cards installed for the fight, fired locomotive to caboose; no elements, no push-out evoke, no Focus | order-1 |
| Balatro | a row of up to five jokers scored left to right on poker hands, with copy and retrigger jokers | a row read in order, with pieces that copy or repeat a neighbour | the row is a train of installed cards in a fight with foes; no poker hands, chips times Mult, blinds or antes | order-2 |
| Super Auto Pets | a team of five pets that fights with no input, front to back, on Faint and Hurt triggers; Tiger and Parrot | pieces that act on a neighbour's act, and act on loss | the player plays a hand each turn beside the train; no shop of pets, no team of five fighting by itself | order-6 |
| The Bazaar | items on a board firing on real-time cooldowns, with Haste, Slow, Freeze, Charge and Multicast | pieces that fire each other | turns, not cooldowns; one fixed order from locomotive to caboose | order-9 |
| Backpack Battles | items on a grid of bags, linked by marked cells, firing on cooldowns, paid from a stamina pool | placement that changes a piece's worth | a line of carriages, not a grid; turns, not seconds | order-12 |
| Cobalt Core | Heat of 3 or more at end of turn costs 1 hull | a count kept hot that hurts the player at end of turn (the owner's Runaway Boiler) | Heat stays the owner's word and his example; a later stage writes its own threshold and price and checks them against Cobalt Core's | order-27 |

## 10. Questions for later stages

- **Q-order-1** (LN215; T3): Is the order fixed by where a card is installed, and may the player change it, at what
  price? Every reference with places lets the player move pieces for free, and none prices a move inside a fight; the
  Defect's order changes only by channelling and evoking. [inferred: from sections 1 and 2.2]
- **Q-order-2** (LN215, LN224; T3): When in the turn do the carriages fire: before the hand, after it, or both? The
  Defect's orbs fire after the hand, except Plasma's energy at its start, and the hand still chooses what to push out.
  [inferred: from section 2.1, R1]
- **Q-order-3** (LN217; T3, A3): What does a swap that also fires both carriages cost? No piece in four pools swaps, and
  moving pieces is free in each; the one order-wide act read is a foe's shuffle (Amber Acorn). [inferred: from section 3]
- **Q-order-4** (LN217; T3, A3): How is act-again limited so that two of it do not multiply? The references limit it by
  a count a turn, a place, a kind of piece or a Curse, and stop doublers from stacking. [inferred: from section 3, R45]
- **Q-order-5** (LN217, LN219; T3): What counts as a loss for an act-on-loss carriage: the carriage destroyed, a carriage
  stolen, or hit points lost? The references fire on a piece's own death (Faint, Deathrattle), on a neighbour's, on being
  pushed out (an evoked orb) and on HP lost (Emotion Chip). [inferred: from section 3]
- **Q-order-6** (LN216; T3, A3): How many carriages should the shortest working chain take? Every reference's shortest
  chain is two pieces; the owner's example is three. [inferred: from section 4]
- **Q-order-7** (LN216, LN177; A3): What share of the pool should read another carriage's act or place? The references
  run from 7.3% of Balatro's jokers to 35.9% of The Bazaar's items, and 40.0% of the Defect's cards act on orbs.
  [inferred: from section 4]
- **Q-order-8** (LN223, LN212; T3, A3): How does a train that nearly plays itself stay rare and hard to reach but
  reachable? Slay the Spire's 25 Focus is reached by 5.4% of its Steam players, Balatro's hundred-million hand by 22.4%,
  and Mega Crit's rule is "rare and difficult to pull off". [inferred: from section 6]
- **Q-order-9** (LN223, LN219, LN220; T3): Which foes answer a train that plays itself, without making the player's own
  plays feel punished? Slay the Spire's last bosses tax cards played and cap a turn's damage; Balatro's last bosses
  shuffle or disable the jokers. [inferred: from section 6]
- **Q-order-10** (LN224; T3): What does the hand decide in a turn once the train runs? The autobattlers leave nothing in
  the fight and players call the result a game that plays itself; the turn-based references keep a hand beside the
  engine. [inferred: from section 6]
- **Q-order-11** (LN224, LN217; T3, T6): What should overloading the train risk, and how is the risk shown before it
  lands? Frostpunk and Dicey Dungeons show a meter and a threshold, and pay or punish at once; Backpack Battles and
  Factorio slow every piece. [inferred: from section 5]
- **Q-order-12** (LN216, LN217; T2, T3): How far is the owner's Heat from Cobalt Core's Heat, which costs hull at 3 or more
  at end of turn? Runaway Boiler also hurts the player for Heat left at end of turn. [inferred: from sections 5 and 9]
- **Q-order-13** (LN214, LN215; T3): How do carriages grow within a fight: a fixed count, more by cards, more by turns?
  The Defect gains slots from a card, a relic every two turns or a potion, and keeps none after the fight; The Bazaar
  gains board places by level. [inferred: from section 2.2]
- **Q-order-14** (LN222, LN224; T6): How does the drawn train show which carriage fires next, and what it fed? Balatro's
  jokers shake when their condition is met, and Factorio shows a network's strain on a bar. [inferred: from R15, R49]

## Not reached

- **Steam's review API** (`appreviews`, apps 1617400 and 2379780): tried with filter, language, review type, purchase
  type, count and cursor given, and with an age cookie; every call redirected to the store's front page. The store's
  `appdetails` answered. Players' words were read from the community discussions through their own search instead; the
  browser was not needed.
- **Steam's community discussion search**: answered, then refused with too many requests for a while; it answered again
  after a pause.
- **The makers' reasons for the slot caps** of Slay the Spire, Balatro, Super Auto Pets and Hearthstone Battlegrounds:
  not found in the patch notes, news feeds and wiki pages read. Not tried in the browser.
- **A Zachtronics game**: not read; Factorio stands as the machine outside card games.
- **Super Auto Pets' trigger order between pets of one trigger**: not found on the wiki's pages read.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | the Slay the Spire Wiki | Orbs | 2026-12-13, API (wikitext) | slots, channel, evoke, Focus, the four orbs, when passives fire |
| R2 | the Slay the Spire Wiki | Orb Slots | 2026-12-13, API | 3 to start, 10 at most, cards and relics that add slots |
| R3 | the Slay the Spire Wiki | The Defect | 2026-12-13, API | build types; Frost Turtle |
| R4 | the Slay the Spire Wiki | Module:Cards/data | 2026-12-13, API | card texts: Echo Form, Burst, Double Tap, Amplify, Loop, Dualcast, Multi-Cast, Recursion, Catalyst, Limit Break, Capacitor, Consume, Fission, Barrage |
| R5 | the Slay the Spire Wiki | Module:Relics/data | 2026-12-13, API | Necronomicon, Gold-Plated Cables, Emotion Chip, Inserter, Runic Capacitor, Runic Dome |
| R6 | the Slay the Spire Wiki | Achievements | 2026-12-13, API | what Focused and Infinity ask |
| R7 | Steam, global achievement statistics, app 646570 | Slay the Spire's achievement percentages | 2026-12-13, API | Focused 5.4%, Infinity 23.4% |
| R8 | PC Gamer, in Steam's news feed for app 646570 | Slay the Spire's unique robot hero is hopefully a sign of things to come (2018-05-14) | 2026-12-13, API (Steam's news API) | a third zone; ongoing automatic damage |
| R9 | Steam Community, app 646570, General Discussions | Defect (2021-05-15) | 2026-12-13, page (the forum's search) | Lightning and Frost with Focus boring once it runs |
| R10 | the Balatro Wiki | Guide: Activation Sequence | 2026-12-13, API | scoring order; +Mult before xMult |
| R11 | the Balatro Wiki | Jokers | 2026-12-13, API | 5 slots, Negative, Antimatter, 150 jokers |
| R12 | the Balatro Wiki | the 150 joker pages of Category:Jokers by number (infoboxes) | 2026-12-13, API (three batched queries) | counts of retrigger, copy and joker-reading jokers |
| R13 | the Balatro Wiki | Blueprint | 2026-12-13, API | copies the joker to the right; what it cannot copy; stacking copies |
| R14 | the Balatro Wiki | Brainstorm | 2026-12-13, API | copies the leftmost joker |
| R15 | the Balatro Wiki | Amber Acorn | 2026-12-13, API | flips and shuffles the jokers; moving jokers during the blind; boss score 2 times the base |
| R16 | the Balatro Wiki | Crimson Heart | 2026-12-13, API | one random joker disabled each hand |
| R17 | the Balatro Wiki | Naneinf | 2026-12-13, API | the overflow score, how it is reached, LocalThunk's words |
| R18 | the Balatro Wiki | Achievements | 2026-12-13, API | what 100,000K and Heads Up ask |
| R19 | Steam, global achievement statistics, app 2379780 | Balatro's achievement percentages | 2026-12-13, API | 100,000K 22.4%, Heads Up 71.4% |
| R20 | Steam news for app 2379780 | 1.0.1f - Patch notes (2024-05-01) | 2026-12-13, API (Steam's news API) | joker changes without reasons; Swashbuckler |
| R21 | Wikipedia | Balatro, section Development | 2026-12-13, API | big two, Luck Be a Landlord |
| R22 | Steam Community, app 2379780, General Discussions | naneinf diappeared (2025-03-21); Whats everyone highest ante? (reply of 2026-02-20) | 2026-12-13, page (the forum's search) | players on naneinf |
| R23 | the Super Auto Pets Wiki | Pets | 2026-12-13, API | 366 pet rows, 61 in the Turtle Pack; abilities; 5 pets |
| R24 | the Super Auto Pets Wiki | The Basics | 2026-12-13, API | shop and battle phases, attack order, rearranging |
| R25 | the Super Auto Pets Wiki | Tiger | 2026-12-13, API | repeats the friend ahead; Hurt pets with Elephant |
| R26 | the Super Auto Pets Wiki | Parrot | 2026-12-13, API | copies the pet ahead until the next turn |
| R27 | Steam Community, app 1714040, General Discussions | About White Tiger (2022-05-12) | 2026-12-13, page (the forum's search) | a Tiger build that does the job by itself |
| R28 | Steam Community, app 1714040, General Discussions | Dodo/Rooster, Tiger /Snake (2021-12-07) | 2026-12-13, page (the forum's search) | Tiger and Snake as a meta |
| R29 | The Bazaar Wiki | Items, and the wiki's item table (cargo) | 2026-12-13, API (two queries, 636 rows, 635 with text) | sizes, placement, counts |
| R30 | The Bazaar Wiki | Multicast | 2026-12-13, API | each cast counts as a use |
| R31 | The Bazaar Wiki | Haste | 2026-12-13, API | doubles charging speed |
| R32 | The Bazaar Wiki | Charge | 2026-12-13, API | cuts a cooldown at once |
| R33 | The Bazaar Wiki | Level Up | 2026-12-13, API | levels add board slots |
| R34 | The Bazaar Wiki | Version 0.1.3 (the patch notes of 2024-12-02, replicated) | 2026-12-13, API | the makers' patch goals; Sandstorm |
| R35 | Steam store, app 1617400 | The Bazaar, About This Game | 2026-12-13, API (`appdetails`) | "then watch it destroy your enemies" |
| R36 | Steam Community, app 1617400, General Discussions | 240 dollars (2025-08-14) | 2026-12-13, page (the forum's search) | "a game that literally plays itself" |
| R37 | the Backpack Battles Wiki | Game Mechanics | 2026-12-13, API | 63 tiles, rearranging, Heat, Cold |
| R38 | the Backpack Battles Wiki | Stamina | 2026-12-13, API | 5 stamina, 1 a second, a weapon that cannot pay |
| R39 | the Backpack Battles Wiki | Fatigue | 2026-12-13, API | nightfall at 17 seconds, its reason |
| R40 | Steam store, app 1714040 | Super Auto Pets, About This Game | 2026-12-13, API (`appdetails`) | an auto battler at the player's own pace |
| R41 | the Luck be a Landlord Wiki (Fandom) | Slot Machine | 2026-12-13, API | 20 places, processing order |
| R42 | the Luck be a Landlord Wiki (Fandom) | Symbols | 2026-12-13, API | removed symbols and the changelog's reason |
| R43 | the Luck be a Landlord Wiki (Fandom) | Module:Symbols/Data | 2026-12-13, API | 145 live symbols, 49 naming an adjacent symbol; Cat and Milk |
| R44 | the Hearthstone Wiki | Battlegrounds | 2026-12-13, API | 7 minions, attack order, rearranging, no input in combat |
| R45 | the Hearthstone Wiki | Battlegrounds/Baron Rivendare | 2026-12-13, API (rendered page) | removed from the pool; stacking fixed |
| R46 | the Hearthstone Wiki | Battlegrounds/Titus Rivendare | 2026-12-13, API (rendered page) | Deathrattles an extra time |
| R47 | the Hearthstone Wiki | Battlegrounds/Brann Bronzebeard | 2026-12-13, API (rendered page) | Battlecries twice; golden three times |
| R48 | the Vampire Survivors Wiki | Weapons | 2026-12-13, API | 6 weapons, cooldowns, evolution |
| R49 | the Factorio Wiki | Electric system | 2026-12-13, API | low power slows all machines; the satisfaction bar |
| R50 | the Frostpunk Wiki (Fandom) | Generator | 2026-12-13, API | Overdrive and stress |
| R51 | the Dicey Dungeons Wiki (Fandom) | Robot | 2026-12-13, API | the CPU, jackpot and error |
| R52 | Steam store, app 427520 | Factorio, About This Game | 2026-12-13, API (`appdetails`) | automating production |
