# Delve research: crafting, building and digging as rules

2026-12-07. Stage T1 (research) of the second YARD game, working id `delve`.
Subject: how card games, board games and small card-built digital games turn
digging, crafting and building into rules; what decision each creates; where it
gets fiddly or solved. Twenty-one games were read, five of them the official
tabletop adaptations of the block-world game the owner named. Research informs
and does not decide: the title, the world and the mechanic belong to later
stages.

**Tags.** Every claim carries one. `[read Rn]`: read at reference n (the list
at the end). `[counted]`: I counted or computed it; the method is given beside
it or in "Counts" at the end. `[inferred]`: it follows from the claims it
names. `[judged]`: my opinion, labelled.

## Findings in short

1. Crafting is a decision when an input has a rival use, when the output takes
   a scarce place, or when the act costs time or risk. It is a lookup when a
   fixed list of typed inputs pays for an output whose only job is points. The
   official block-world card game is the clean failure case: its reviewer
   found turns "usually pretty obvious" [read R46]. [inferred from F1 to F20]
2. A built thing matters three turns later when it persists, acts without a
   card being spent on it, and can be lost or worn down. Portal Dash's items
   break after one use and come back by repair [read R49]; its reviewer moved
   from dislike to "it became fun" once repair had several routes [read R50].
   [inferred]
3. Depth works as a risk dial when the reward rises with depth, the cost of
   getting back rises with what you carry, and failure is partial. Deep Sea
   Adventure, Dome Keeper, Loop Hero and Clank all have the first two [read
   R25, R32, R33, R3]. Partial failure is what makes a dial and not a cliff:
   Loop Hero loses 70% on death, not all [read R33], and Clank rescues a thief
   caught above the depths [read R3]. [inferred]
4. YARD's ledger row L62 forbids a drawback that removes progress already made
   on the defining mechanic [read R55]. So the delve games' "bust and lose the
   haul" fails as written if the haul is that progress. Clank's form passes:
   noise goes into a bag drawn later, and the bill is health, not progress
   [read R3]. [inferred]
5. Every candidate built on "a printed list of typed inputs, filled by
   matching pieces" is Four Dollars' symbols-fill-steps again and is ruled out.
   All six licensed tabletop games read that craft build that way, of the
   seven that craft among eleven licensed products: three fill the list across
   turns, three pay it at once [read R47, R49, R51, R42, R45, R56]. The
   digging geometry, push-your-luck depth, placement adjacency, card layering
   and carry weight do not fall to it. [inferred]
6. The owner's 5.4 rules out an on-screen timer [read R54]. Dome Keeper's
   visible wave countdown is the one piece of the mine-then-defend loop that
   cannot be carried over as it stands [read R28, R29]. [inferred]

## The games

Each entry: the rule in two sentences, the decision it creates, where it gets
fiddly or solved.

### Crafting by assembly

**F1. Stacklands (Sokpop, 2022): cards stack on cards.**
- Rule. Dragging one card onto another starts a timed action: a villager on a
  berry bush yields berries; 1 stone, 2 wood and a villager make a house in
  30 seconds [read R10, R13]. At the end of each Moon (90, 120 or 200 seconds
  by setting) every villager must eat or becomes a corpse [read R12].
- Decision. What to spend villager time and scarce wood on, against the next
  Moon's food bill [inferred from R12, R13]. A villager's hand slot sets its
  profession (archer, builder, explorer), so equipment is a second allocation
  [read R14].
- Recipes. The designer first made players rediscover each recipe every run by
  finding Idea cards; that was "way too slow-paced" and later felt
  "inconsistent and unfair", so any combination now works from the start
  [read R16]. Packs bought with coins hand out random cards "you then have to
  use in a different order" [read R16]. So the interest moved from finding a
  recipe to sequencing scarce inputs [inferred].
- Fiddly. A reviewer was "irked at times with how much swapping around had to
  be done" and lists "placemat organization gets unwieldy" [read R17].
  Manual sorting, not the decisions, is the cost, even on a screen
  [inferred].

**F2. Mystic Vale (AEG): a card assembled from clear layers.**
- Rule. A bought advancement is sleeved onto a card in this turn's field, and
  it may not cover another advancement already on that card [read R8]. Each
  turn you push the on-deck card into your field one at a time; at 4 decay
  symbols showing you spoil and lose the harvest, and each growth symbol
  cancels one decay [read R8].
- Decision. Which played card gets the layer, and into which open slot, given
  that layers on one card always arrive together [inferred from R8]. Every
  craft also changes the deck's decay and growth count without changing its
  size, which is always 20, so crafting moves the push odds [read R8;
  inferred].
- Counts. The starting deck is 9 Cursed Land, 3 Fertile Soil and 8 blank cards
  [read R8]. A turn starts with 3 decay showing [read R8]. With that deck the
  first push spoils 45% of the time and two pushes both survive 29% of the
  time [counted: exact enumeration of all 167,960 decay placements].
- Fiddly or solved. Spoiling "can be severe"; the reviewer counts the remaining
  deck to decide when to push [read R9]. Physical sleeves are thick and hard to
  shuffle [read R9]. That cost vanishes in a digital game [inferred].

**F3. Inscryption (Daniel Mullins Games, 2021): cards altered by sacrifice,
fusion and fire.**
- Rule. Mysterious stones sacrifice one card to move its sigils onto another,
  and a card that already has extra sigils cannot be chosen [read R20]. The
  Mycologists fuse two copies into one card with the summed stats [read R20,
  R21].
- Campfire. The first buff (+1 Power or +2 Health) is safe; each further buff
  at the same fire risks the card being eaten, at 22.5%, 45% and 67.5%
  [read R19]. The card survives all four buffs 13.9% of the time [counted:
  product of the read survival odds].
- Decision. Crafting destroys an input: you give up a card to make a better
  one, which also thins the deck [inferred from R20]. The campfire is a crafting
  push-your-luck: how many buffs before you stop [inferred from R19].
- Solved. If the survivors eat one of three poisonous cards, they never return
  and later fires give four buffs at no risk [read R19]. A known exploit that
  removes the risk [inferred].

**F4. Monster Train: upgrade slots.**
- Rule. Merchants sell upgrade stones that add stats or keywords to a card
  (+10 Attack, Multistrike 1, Endless) [read R22]. A spell holds 2 upgrades in a
  standard run, and an artifact raises that to 3 [read R23].
- Decision. Which card gets a stone, since slots are few and stones are bought
  with run gold against card removal and rerolls [read R24; inferred].
- Note. Some stones also raise a unit's Capacity, as the Largestone's +1
  Capacity with +15 Attack and +40 Health [read R22]. A craft can carry a cost
  in room as well as a gain [inferred].

**F5. Backpack Battles (PlayWithFurcifer, 2024) and Backpack Hero (Jaspel,
2023): the bag as a grid.**
- Rule. Items of many shapes go into a grid; neighbours change each other, as a
  pan that hits harder beside food [read R38]. After a battle, adjacent items
  that match a recipe combine, as a sword beside two whetstones becomes a
  longsword [read R38].
- Decision. Where each item sits, and whether to hold recipe inputs that take
  space now for a combine later [inferred from R38]. Backpack Hero's store page
  puts it as placement having "a huge impact on your items" [read R40].
- Fiddly or thin. Backpack Battles' fights run themselves in 10 to 20 seconds
  [read R38]. A critic of Backpack Hero called its combat "bland and
  repetitive" while praising the inventory as perhaps "the best inventory
  management system ever" [read R39]. The packing is the game; the fight is a
  readout [inferred].

**F6. Card Survival: Tropical Island: survival by combining cards.**
- Rule. "All interactions are done by using cards or combining them together",
  to craft tools, weapons, clothes and containers and to build shelter
  [read R53]. I could read no rule text beyond the store page.

### Trash and upgrade

**F7. Dominion (Rio Grande Games): Mine and Remodel.**
- Rule. Mine: you may trash a Treasure from your hand and gain a Treasure
  costing up to 3 more, to your hand [read R1]. Remodel: trash any card from
  your hand and gain a card costing up to 2 more, to your discard pile [read
  R1]. Chapel trashes up to 4 cards [read R1].
- Decision. Which card to give up, and whether to upgrade now or play the
  terminal slot for something stronger [read R2]. Mine's gain goes to hand, so
  the upgrade pays this turn; Remodel's goes to the discard, so it pays a
  shuffle later [read R1; inferred].
- Solved. Mine is "an assistant for a relatively slow strategy" and often an
  ignorable card on engine boards; at the end of the game it "is little more
  than a Copper" [read R2]. An upgrade that improves one card per play loses to
  cards that change every turn [inferred]. This is the same lesson as 5.10's
  power that spikes [inferred from R54].

**F8. Caverna: dig the mountain, forge with ore.**
- Rule. You clear forest for wood and cut into the mountain, placing tunnel and
  cavern tiles; caverns hold furnishing tiles, and an ore mine goes on two
  adjacent tunnels [read R41]. A weapon's strength equals the ore spent to
  forge it (at most 8) and rises by 1 after each expedition, to 14 [read R41].
- Decision. How much ore to put into a weapon, and whether to dig a room now or
  furnish one later [inferred from R41]. The weapon is a crafted thing that
  grows by being used [inferred].
- Note. Rubies buy single tunnel, cavern and field tiles and have "many other
  uses" [read R41].

### Push-your-luck delves

**F9. Clank!: noise, depth and getting out.**
- Rule. Noisy cards add your cubes to a pool; when a drawn dungeon card shows
  the dragon, the pool goes into a bag and as many cubes are drawn as the rage
  track shows, each of your colour dealing 1 damage [read R3]. The seven
  artifacts are worth 5 to 30, the deeper ones the best, and you may carry one;
  each one taken raises the rage [read R3].
- Getting out. Knocked out in the depths or without an artifact, you lose;
  above the depths with an artifact, you are rescued; reaching the exit earns a
  20-point bonus [read R3].
- Decision. How deep to go for a better artifact against noise already in the
  bag [inferred from R3]. Noise is billed at a random later draw, not at once
  [read R3].
- Fiddly. The first player out "spends four turns doing nothing" during the
  endgame countdown [read R4]. A multiplayer fault; a solo game has no such
  wait [inferred].

**F10. Deep Sea Adventure: shared air, heavy treasure.**
- Rule. Each turn the air drops by the number of treasures you carry, and you
  move 2d3 minus that number [read R25]. You may turn back once and only while
  carrying treasure; deeper tiers are worth 0-3, 4-7, 8-11 and 12-15, and
  divers out when the air ends drop everything [read R25].
- Decision. Take this treasure or not, knowing each one slows you and drains
  the air for all [read R25, R26].
- Counts. Mean move is 4.0 with nothing carried, 2.0 with two treasures and
  1.11 with three; with three a diver stays put 33% of the time [counted:
  enumeration of 2d3].
- Thin. With two or three players the game "might never reach the really
  valuable stuff", and it "isn't particularly deep" [read R26].

**F11. Incan Gold: stay or leave.**
- Rule. Each turn everyone still inside secretly picks stay or leave; leavers
  bank their share and split what lies on the path [read R27]. The second
  hazard of a type ends the round and those inside lose that round's take
  [read R27].
- Decision. Leave now with a sure share, or stay for a bigger split among
  fewer [read R27; inferred]. An artifact goes home only with a lone leaver
  [read R27].

### Bag builders

**F12. The Quacks of Quedlinburg: draw until you stop or burst.**
- Rule. You draw chips one at a time into your pot; if the white chips total
  more than 7 the pot explodes and you stop [read R5]. An exploded player then
  takes either the victory points or the purchase, not both [read R5].
- Decision. Draw one more or stop, and which chips to buy to change the bag
  [read R5, R6]. Rats move trailing players' start forward, a catch-up the
  reviewer credits against runaway leaders [read R6].
- Solved, early. The starting bag has whites 1,1,1,1,2,2,3, total 11 [read R5].
  Below a white total of 5 no draw can explode, since the largest white is 3
  [counted]. So the risk is live only at totals 5, 6 and 7 [counted]. Stopping
  at 5 never explodes; pressing to 7 explodes 39% of the time [counted: 200,000
  shuffles]. The early push decision is close to solved [inferred].
- Soft failure. Exploding costs one of the round's two payouts (points or
  purchase), never what is banked [read R5]. That is the L62 shape [inferred
  from R55].

**F13. Orléans: followers from a bag fill places.**
- Rule. Each round you draw followers up to your knight track (4 at start) and
  place them on places; a place acts once all its spaces hold the required
  types [read R7]. A technology tile permanently replaces one required follower
  on a place [read R7].
- Decision. Which places to fill with this draw, and which to leave half-filled
  for later rounds [read R7; inferred].
- Note. A place is a printed list of typed slots filled over rounds by matching
  pieces [inferred from R7]. That is the Four Dollars shape (see "Close to Four
  Dollars").

### Mine, then defend

**F14. Dome Keeper (Bippinbits, 2022).**
- Rule. Between waves you drill under your dome for iron, water and cobalt and
  bring them back to buy upgrades; a timer counts down to the next wave
  [read R28, R30]. In the default mode you dig deep enough to find a relic that
  ends the attacks [read R28].
- Carry. Carried resources slow the keeper by a triangular sum: a load of N
  costs 1+2+...+N units of slowdown [read R32]. Without a carry upgrade, 3
  resources leave 66% of speed; at the top upgrade, a full 30 leave 21% and 7
  leave 95% [counted: the read formula]. Deeper mining yields more per ore
  [read R31].
- Decision. Dig one more tile or turn home before the wave [read R29, R30].
  The reviewer calls it "an engineering problem where every last second
  counts" [read R29].
- Solved. "Upgrades quickly become restrictive in terms of effective builds",
  and mining and defence "become predictable" [read R29]. A reviewer at
  Eurogamer found mining and tower defence competing for attention [read R28].

### Tile-laying loop

**F15. Loop Hero (Four Quarters, 2021).**
- Rule. Kills give you terrain cards that you lay beside a looping road; each
  tile helps the hero or spawns enemies, and some neighbours transform, as 9
  mountains in a 3x3 become a peak [read R33, R34, R36]. Placing tiles fills
  the boss gauge, and the boss appears at the campfire when it is full
  [read R35, R37].
- Retreat. At the campfire you keep everything; elsewhere you lose 40%; death
  loses 70% [read R33, R35].
- Decision. Each tile buys power and adds danger and brings the boss closer
  [inferred from R33, R35, R37]. Building is the clock [inferred].
- Solved, late. A critic enjoyed the surprises of card combinations but found
  the lack of new ones hurt the later game [read R33].

### Official tabletop adaptations of the block-world game

The owner's named game has six board games, four card products and a
role-playing game under licence [read R52]. Five were read. Seven of the
eleven craft; chess, Labyrinth, Uno and the playing cards do not [inferred].
Added after the independent check (`check.md` claim 1): a sixth, the junior
cube game, crafts the same way. A barn takes the wood, sand or stone printed
on its animal card, mined from a 3x3x3 cube with a pickaxe in one turn, and
blocks knocked into the lava are lost [read R56]. The role-playing game
promises crafting; its wiki page gives no rule [read R57].

**F16. The card game (Mattel, 2015).**
- Rule. On a turn, take 2 actions from mine (take the top card of one of five
  resource piles), craft (pay the resources printed on a craft card for its
  points and a one-use tool), or reserve [read R45]. A drawn TNT card takes the
  top card of the other four piles and you keep 2; a revealed hostile card
  makes everyone discard a resource [read R45].
- Counts. 75 resource-pile cards: 54 typed resources, 11 wild (15%), 10
  hazards (13%) [counted from the component list in R45].
- What reviewers said. Crafting is replicated "surprisingly" well, but
  decisions are "usually pretty obvious", "whoever is the luckiest will likely
  win", and TNT has "basically no downside" [read R46].

**F17. Builders & Biomes (Ravensburger).**
- Rule. 64 wooden blocks form a 4x4x4 cube; you may take a block only if its top
  and at least two other sides are exposed, and emeralds are wild [read R42].
  You build by spending the blocks printed on a building card, and you fight by
  revealing 3 of your weapon tokens against the creature's hearts [read R42].
- Depth. A scoring round fires each time a layer of the cube is cleared; the
  third ends the game [read R42]. Each layer is 16 blocks, so the game ends
  after at least 48 of 64 blocks are gone [counted].
- What reviewers said. Mining "genuinely feels similar to mining in the video
  game" [read R44]; another found "no actual mining and no actual crafting",
  building only "by proxy", and "didn't feel like we'd built anything" [read
  R43]. Combat "feels like an afterthought" [read R44].

**F18. Heroes of the Village (Ravensburger, 2022).**
- Rule. Cooperative: explore tiles that add blocks to a pouch, draw 3 blocks at
  a mining spot and keep those that match, and spend blocks on the printed
  recipe of a building, all at once or in part [read R47, R48].
  A darkness block is wild but summons a creature, and as the raiders advance
  more darkness enters the pouch [read R47].
- What a reviewer said. The bag decisions, when to explore and when to mine,
  were the best part; the dice were "just really random" [read R48].
- Note. Escalation by seeding bad tokens into the shared bag [read R47]. The
  bad token is also the wild one [read R47].

**F19. Portal Dash (Ravensburger, 2022).**
- Rule. The same cube; a mined block must be used at once, either for its
  colour's power (heal, repair all items, a new item, a rare item, or cover an
  obstacle space) or placed on a task column of one colour [read R49]. Items work
  once, then sit damaged until repaired; a dice roll each turn removes a block
  and moves or spawns creatures [read R49].
- Depth. You lose if a layer empties before its task is done [read R49]. Tasks
  take 18 of 64 blocks at 1-2 players and 13 at 3-4 [counted from R49].
- What a reviewer said. The cube is "probably the best part of this game";
  "every cube you mine brings you closer to the end of the game"; break and
  repair "became fun" once there were many ways to repair [read R50]. The
  reviewer worried every game runs the same arc [read R50].

**F20. Explorers (Ravensburger, 2024).**
- Rule. Hunger cards pay for actions: explore a landscape for its item, fight a
  creature, refresh the row, or fill chests with the items each one requests
  [read R51]. Tools lower action costs, and a night card at each turn's end
  reveals a creature [read R51].
- Note. A chest is a printed request filled by matching items [read R51].

## What makes crafting a decision and not a recipe lookup

- **A rival use for the input.** Portal Dash's block is a heal, a repair or a
  task, and must be used now [read R49]; its reviewer calls that the most
  engaging part [read R50]. Dominion's treasure is money this turn or the input
  to an upgrade [read R1]. Stacklands' villager time goes to building or to
  food before the Moon [read R10, R12, R13]. [inferred]
- **A scarce place for the output.** Mystic Vale's slots that cannot be covered
  [read R8], Monster Train's 2 upgrade slots [read R23] and the backpack grid
  [read R38] make "which card, which slot" the choice. [inferred]
- **A cost in tempo or risk.** Mine uses the turn's terminal [read R2];
  Inscryption's campfire risks the card [read R19]; Mysterious stones destroy a
  card [read R20]. [inferred]
- **An output whose value depends on the state.** Loop Hero tiles transform by
  neighbour [read R36]; backpack items by adjacency [read R38]; Mystic Vale
  layers change the push odds [read R8]. [inferred]
- **The failure case.** Fixed typed inputs, a single-purpose currency, and an
  output that is mostly points: the Mattel card game [read R45], with the
  "pretty obvious" verdict [read R46]. Builders & Biomes keeps the interest in
  the cube's geometry, not in the recipe [read R43, R44]. [inferred]
- **Knowing recipes.** Stacklands moved from hidden recipes to all recipes
  usable from the start [read R16]. YARD ships a wiki that states mechanics
  exactly (BRIEF 1.7) [read R54]. A hidden-recipe mechanic would fight both
  [judged].

## What makes a built thing matter in a fight three turns later

- **It persists and acts without a new card.** Loop Hero tiles act every loop
  [read R34, R36]; a Mystic Vale layer returns every shuffle in a deck that
  never grows [read R8]; Caverna's weapon grows after each use [read R41].
  [inferred]
- **It wears and can be restored.** Portal Dash items break after one use and
  come back by repair [read R49]. Wear makes the built thing a recurring choice,
  not a one-time buy [inferred from R49, R50].
- **It sits in the fight and can be hit.** Dome Keeper's dome is what the waves
  attack, and cobalt pays for its repair [read R28, R31]. A structure that
  enemies target is read by eye [judged], which fits 5.4's visual combat
  [read R54].
- **It changes later odds.** Mystic Vale growth layers make later pushes safer
  [read R8]; Heroes of the Village's darkness makes later draws worse [read
  R47]. [inferred]
- **Against Slay the Spire.** A Spire power is a persistent buff with no place
  and no wear [judged]. A built thing with position, durability and a target
  differs from it [judged]. That is the gap the second game can occupy
  [judged].

## How depth can be a risk dial

- **Reward rises with depth.** Clank's artifacts run 5 to 30 [read R3]; Deep Sea
  Adventure's tiers run 0-3 to 12-15 [read R25]; deeper Dome Keeper ore yields
  more [read R31]; Loop Hero's loop count raises enemy and loot levels
  [read R35]. [read]
- **The way back costs more with more carried.** Deep Sea Adventure: move 2d3
  minus load, air minus load [read R25]; Dome Keeper: slowdown grows with the
  square of the load [read R32; counted]. [inferred]
- **Failure is partial.** Loop Hero loses 70% on death, not all [read R33];
  Quacks takes one of a round's two payouts on a burst [read R5]; Mystic Vale
  gives a consolation token on a spoil [read R8]. Partial failure keeps
  pushing attractive [inferred].
- **The risk window must be wide.** Quacks' starting bag is risk-free below 5
  and risky only at 5 to 7 [counted]. Mystic Vale's starting deck makes a
  turn's first push a 45% gamble [counted]. A dial that is either safe or a
  coin flip has little middle [inferred]. Crafting that moves the odds
  (growth layers) widens it [inferred from R8].
- **Where the bill lands.** Clank bills noise at a later random draw [read R3];
  Dome Keeper bills slow returns when the wave arrives [read R30]. Both bill
  later, which is L62's "bills only at a later turn's start" [read R55;
  inferred]. Incan Gold and Deep Sea Adventure confiscate the round's take
  [read R27, R25]; that fails L62 if the take is progress on the defining
  mechanic [inferred].
- **No visible countdown.** 5.4: "No timer on the screen and no clock rule"
  [read R54]. A wave clock like Dome Keeper's has to become pressure from the
  people in the room, as Four Dollars' arrivals around the fifth turn
  [inferred from R54, R28].
- **Snowball.** 5.11: a strong player takes more risk and gains more [read
  R54]. A depth dial is that sentence as a rule: a strong deck digs deeper and
  earns more [judged].

## Close to Four Dollars: which candidates fall

Four Dollars' defining mechanic: a case is open during the fight; its steps
fill, in order or together, when cards carrying the matching symbol are played
or spent [read R54]. A recipe filled by matching symbols is that mechanic again
and is ruled out [read R54].

| Candidate | Falls? | Why |
|---|---|---|
| A printed list of typed inputs, partly filled across turns (Heroes of the Village buildings, Orléans places, Portal Dash task columns, Explorers chests) | Falls | Typed slots filled over time by matching pieces [read R47, R7, R49, R51; inferred] |
| Pay a printed typed cost in one go to craft (the Mattel card game, Builders & Biomes buildings) | Falls, nearly | The recipe is the step and the resource is the symbol; only persistence across turns is missing [inferred from R45, R42] |
| A stack whose inputs match a recipe (Stacklands) | Falls, if made the defining mechanic | Inputs matched to a known recipe [read R13; inferred] |
| Adjacent items that combine by recipe (Backpack Battles) | The recipe falls; the placement does not | Typed match, but the choice is where things sit [inferred from R38] |
| Dual use: spend a block for its power or for a task (Portal Dash) | The task half falls | The power half is a rival use, not a step [inferred from R49] |
| Digging by exposure (the cube's top-plus-two-sides rule) | Does not fall | Access by geometry, no checklist [read R42; judged] |
| Push-your-luck depth (Clank, Deep Sea Adventure, Incan Gold, Quacks, Mystic Vale's push) | Does not fall | A stop-or-continue choice under odds [judged] |
| Layering onto cards (Mystic Vale) and card surgery (Inscryption) | Does not fall | Changes what a card is; no symbol count to fill [judged] |
| Upgrade along a cost ladder (Dominion Mine and Remodel, Monster Train stones) | Does not fall | Converts or improves one card [judged] |
| Placement adjacency (Loop Hero, backpacks) | Does not fall | Value by neighbour, not by symbol count [judged] |
| Carry weight against the way back (Deep Sea Adventure, Dome Keeper) | Does not fall | A load-versus-distance choice [judged] |
| Crafting by quantity (Caverna's ore into a weapon) | Does not fall | How much, not which types [judged] |

A softer risk [judged]: Four Dollars' cards are dual-use (L18) [read R55]. A
second game whose every card is "play it, or spend it for its block type" would
feel like the first even without steps [judged].

## What this means for the later stages

- **T2, world.** Depth gives a three-act spine on its own: deeper strata,
  better yields, worse things [read R25, R31, R35; judged]. "Enemies that grow
  by act" (5.10) can be "enemies that grow by depth" [inferred from R54]. The
  nights of the genre must arrive as people in the room, not a clock (5.4)
  [inferred from R54].
- **T2, cast and look.** The block-world game's creatures, materials ladder,
  look and terms are listed below as not ours. Every creature its own picture
  (5.14) [read R54], so the roster is original from the start [judged].
- **T3, mechanic.** The candidates that differ from both Spire and Four Dollars:
  (a) digging a shown grid in the fight, access by exposure [read R42];
  (b) pushing deeper card by card, with crafting that moves the odds [read R8];
  (c) building things into the fight that persist, wear, act and can be hit
  [read R28, R49]; (d) noise billed later as arrivals, as the risk module
  [read R3, R55]; (e) carry weight against the way back [read R25, R32].
  [inferred] Typed recipes are ruled out (table above).
- **T3, growth (L9).** Three systems are read and fit: card layering (Mystic
  Vale), built things in the fight (Dome Keeper, Portal Dash), and a carried
  kit by placement (backpacks) [read R8, R28, R49, R38; inferred]. 5.10 asks
  that they multiply [read R54]. Layering a card that is then played into a
  structure is one way [judged].
- **T3, risk module (L62).** If depth is the risk, its bill comes at a later
  turn's start and takes health, cards or arrivals, never the haul already
  banked [read R55; inferred from R3]. Clank's bag is the reference shape
  [judged].
- **Build bold (5.10).** Slot caps like Monster Train's 2 [read R23] and
  Inscryption's one-transfer limit [read R20] are caps that need a stated job.
  Mystic Vale's "cannot cover" has one: it makes placement the decision [read
  R8; judged]. Mine shows that a slow, one-card upgrade loses to a power that
  changes every turn [read R2; inferred].
- **A5 and A2, the pilot.** Push decisions can be solved early (Quacks, counted
  above). The pilot must find the live window, and a measure should report how
  many push choices are close in value [judged]. Dome Keeper's verdict that
  upgrades "become restrictive" [read R29] is a strategy-discovery warning: the
  harness's search should report when one build dominates [judged].
- **Words and screens (5.4).** A built thing, a dig grid and a noise bag can
  each be read as an icon and a number [judged]. Mystic Vale's sleeve
  shuffling vanishes on a screen [read R9; inferred]; Stacklands shows that
  manual sorting stays fiddly even there [read R17].

## Forks

1. **Where the digging happens.** In the fight (a shown grid each encounter),
   between fights (strata on the map), or both. *Settles it:* a T5 probe that
   counts, per turn, how often the best play depends on the dig state; a high
   share means the turn differs from Spire's.
2. **What crafting consumes.** Geometry (what you can reach), quantity (how
   much ore), sacrifice (a card for a card), or risk (one more push). *Settles
   it:* the T3 sameness check against Four Dollars (does any rule complete a
   typed list?) plus a probe count of craft choices with one plainly best
   answer, the Mattel failure in a number.
3. **Where built things live.** As layers on cards (deck), as structures in the
   fight with health (board), or as a placed kit (grid). *Settles it:* a probe
   measure of how often a thing built on turn t changes the result at turn t+3
   or later, and the first-look reader test of 5.4 on one frame of each.
4. **How depth bills (L62).** Lose the carried haul, or noise drawn later as
   arrivals and damage. *Settles it:* the L62 lint decides the form; a probe
   then checks that the later bill still changes play: chosen depth should rise
   with deck strength (the 5.11 snowball) and a safe line should still win on
   Hard.
5. **Blind draw or shown odds.** A Quacks-style bag, or a visible state like
   Dome Keeper's (with its clock turned into arrivals). *Settles it:* the
   owner's "never surprise the player" rows (L117, L119) and a measure of the
   live risk window: the share of push choices whose two options are within a
   small margin of each other.
6. **Which module is defining.** Digging defining and depth the risk, or
   building defining and noise the risk. *Settles it:* T3's three drafts with a
   worked encounter each, judged by the module contract (6.1) and by whether
   the mechanic offers a second way through an encounter (`secondWay`), which a
   new game may leave off.

## Counts

- Mystic Vale: all C(20,9) = 167,960 placements of 9 decay cards in a 20-card
  deck; the turn starts at the 3rd decay; first push spoils with probability
  6/(cards left), averaged. Result 0.45; two safe pushes 0.29.
- Quacks: 200,000 shuffles of the 9-chip starting bag; policies "stop at white
  total T" for T = 4 to 7. Explosion rates 0, 0, 0.10, 0.39.
- Deep Sea Adventure: the 9 outcomes of 2d3, move = max(0, roll - load).
- Dome Keeper: speed = 1 - 0.01 x loss x N(N+1)/2 with the read loss values
  5.7, 2.15, 0.90, 0.42, 0.17.
- Inscryption: survival = 1 x 0.775 x 0.55 x 0.325 = 0.139.
- Mattel card game: 24+9+8+7+6 typed, 11 wild, 5+5 hazard = 75.
- Portal Dash tasks: 6+7+5 = 18 and 3+6+4 = 13.

## Not reached

- The DominionStrategy wiki and its API answer with a bot check; the strategy
  blog article on Mine was read instead (R2).
- wiki.gg's API refused automated reading for Backpack Battles, Backpack Hero
  and Dome Keeper; two Dome Keeper pages were read by plain fetch (R31, R32).
  Backpack Hero's combat energy rule was not read.
- Polygon's Stacklands piece and PC Gamer's Loop Hero and Dome Keeper reviews
  came back without their text; Sports Illustrated's Stacklands review returned
  410 Gone.
- The Orléans rulebook PDF was refused; a rules summary was used (R7).
- Deep Rock Galactic: The Board Game's digging rules: only search snippets,
  not cited.
- Incan Gold's deck composition, so no bust odds were counted for it.
- Card Survival's rule text beyond the store page.

## References

| Id | Title | Where | Used for |
|---|---|---|---|
| R1 | Dominion, second edition rulebook (Rio Grande Games) | https://www.riograndegames.com/wp-content/uploads/2016/09/Dominion2E.pdf | Mine, Remodel, Chapel wording; trash rules |
| R2 | "Dominion: Mine" (DominionStrategy, 2012) | https://dominionstrategy.com/2012/07/09/dominion-mine/ | When Mine is weak or strong; its speed |
| R3 | Clank! rulebook (Dire Wolf) | https://cdn.shopify.com/s/files/1/2546/6116/files/rules-clank.pdf | Noise bag, rage, artifact values, escape and knock-out |
| R4 | Clank! review (Board Game Quest) | https://www.boardgamequest.com/clank-review/ | Endgame wait criticism |
| R5 | The Quacks of Quedlinburg English rules v1 | https://gusandco.net/wp-content/uploads/2018/10/Quacksalber_Rules_English_v1.pdf | Explosion threshold, starting bag, burst payout |
| R6 | Quacks review "Walla Walla Bing Bang" (Meeple Mountain) | https://www.meeplemountain.com/reviews/the-quacks-of-quedlinburg-review-walla-walla-bing-bang/ | Push decision, rats as catch-up, luck |
| R7 | Orléans rules (RulesPal) | https://rulespal.com/orleans/rulebook | Bag draws, places filled by type, technology tile |
| R8 | Mystic Vale Essential Edition rulebook (AEG) | https://www.alderac.com/wp-content/uploads/2022/03/MV_EssentialEdition_EN_1P_Rulebook.pdf | Sleeving rule, push and spoil, starting deck |
| R9 | Dale Yu: Review of Mystic Vale (Opinionated Gamers, 2016) | https://opinionatedgamers.com/2016/09/20/dale-yu-review-of-mystic-vale/ | Spoil severity, counting the deck, shuffling |
| R10 | Stacklands (Wikipedia) | https://en.wikipedia.org/wiki/Stacklands | Stacking rule, Moon feeding, reception |
| R11 | Stacklands wiki: Stacklands | https://stacklands.fandom.com/wiki/Stacklands | Idea cards, packs, card counts |
| R12 | Stacklands wiki: Moon | https://stacklands.fandom.com/wiki/Moon | Moon lengths and starvation |
| R13 | Stacklands wiki: House | https://stacklands.fandom.com/wiki/House | A recipe with inputs and time |
| R14 | Stacklands wiki: Villager | https://stacklands.fandom.com/wiki/Villager | Equipment slots set profession |
| R15 | Stacklands wiki: Food | https://stacklands.fandom.com/wiki/Food | Food values and sources |
| R16 | "How Stacklands uses simplicity..." (Game Developer, 2023) | https://www.gamedeveloper.com/road-to-igf-2023/how-stacklands-uses-simplicity-to-create-a-compelling-card-based-village-builder | Designer on hidden vs open recipes, packs |
| R17 | Stacklands Switch review (Nintendo World Report) | https://www.nintendoworldreport.com/review/67820/stacklands-switch-review | Sorting and clutter criticism |
| R18 | Inscryption (Wikipedia) | https://en.wikipedia.org/wiki/Inscryption | Base rules and reception |
| R19 | Inscryption wiki: Campfire | https://inscryption.fandom.com/wiki/Campfire | Buff risk percentages, poison exploit |
| R20 | Inscryption wiki: Events | https://inscryption.fandom.com/wiki/Events | Mysterious stones, Mycologists, Bone altar |
| R21 | Inscryption wiki: Mycologist's Hut | https://inscryption.fandom.com/wiki/Mycologist%27s_Hut | Fusion of two cards |
| R22 | Monster Train wiki: Upgrades | https://monster-train.fandom.com/wiki/Upgrades | Upgrade stones and Capacity |
| R23 | Monster Train wiki: Lightstone Casing | https://monster-train.fandom.com/wiki/Lightstone_Casing | Spell upgrade slots (2, or 3) |
| R24 | Monster Train wiki: Merchants | https://monster-train.fandom.com/wiki/Merchants | Upgrade prices, removal, rerolls |
| R25 | Deep Sea Adventure rules (boardgame-rules summary) | https://lehi-innovation.github.io/boardgame-rules/rules/deep-sea-adventure/ | Air, movement, tiers, turning back |
| R26 | "I Wanna Sink to the Bottom With You" (Space-Biff!, 2015) | https://spacebiff.com/2015/07/27/deep-sea-adventure/ | Greed decision; low player counts |
| R27 | Incan Gold rules (RulesPal) | https://rulespal.com/incan-gold/rulebook | Stay or leave, hazards, artifacts |
| R28 | Dome Keeper (Wikipedia) | https://en.wikipedia.org/wiki/Dome_Keeper | Loop, wave timer, relic mode, reception |
| R29 | Dome Keeper review (Shacknews) | https://www.shacknews.com/article/132448/dome-keeper-review | Time pressure; restrictive upgrades |
| R30 | Dome Keeper (Steam store page) | https://store.steampowered.com/app/1637320/Dome_Keeper/ | Dig, deliver, upgrade, return |
| R31 | Dome Keeper wiki: Resources | https://domekeeper.wiki.gg/wiki/Resources | Resource uses; deeper yields more |
| R32 | Dome Keeper wiki: Engineer | https://domekeeper.wiki.gg/wiki/Engineer | Carry slowdown formula and upgrades |
| R33 | Loop Hero (Wikipedia) | https://en.wikipedia.org/wiki/Loop_Hero | Phases, tile effects, 70% and 40% losses, reception |
| R34 | Loop Hero wiki: Cards | https://loophero.fandom.com/wiki/Cards | Placement types, hand limit |
| R35 | Loop Hero wiki: Campfire (tile) | https://loophero.fandom.com/wiki/Campfire_(tile) | Retreat rule, loop level, boss spawn |
| R36 | Loop Hero wiki: Synergy | https://loophero.fandom.com/wiki/Synergy | Neighbour transformations |
| R37 | Loop Hero wiki: The Lich | https://loophero.fandom.com/wiki/The_Lich | Tiles placed summon the boss |
| R38 | Backpack Battles (Wikipedia) | https://en.wikipedia.org/wiki/Backpack_Battles | Grid, adjacency, recipe combines, reception |
| R39 | Backpack Hero (Wikipedia) | https://en.wikipedia.org/wiki/Backpack_Hero | Reception of inventory and combat |
| R40 | Backpack Hero (Steam store page) | https://store.steampowered.com/app/1970580/Backpack_Hero/ | Placement drives power |
| R41 | Caverna rulebook (Lookout Games, English; public library copy) | https://www.dover.nh.gov/Assets/government/city-operations/library/borrow/library-of-things/Caverna_Rules.pdf | Tunnels, caverns, mines, weapon strength |
| R42 | Minecraft: Builders & Biomes rules (Ravensburger) | https://cdn.shopify.com/s/files/1/0024/8617/3749/files/RB26132-1.pdf | Cube, exposure rule, building, layer scoring |
| R43 | Builders & Biomes review (Tabletop Gaming) | https://www.tabletopgaming.co.uk/reviews/minecraft-builders-biomes | "No actual mining and no actual crafting" |
| R44 | Builders & Biomes review (Geeky Hobbies) | https://www.geekyhobbies.com/minecraft-builders-biomes-board-game-review-and-rules/ | Mining feel; combat as afterthought |
| R45 | Minecraft Card Game? instruction sheet DJY41 (Mattel, 2015) | https://service.mattel.com/instruction_sheets/DJY41-Eng.pdf | Mine, craft, reserve; components |
| R46 | Minecraft Card Game? review (Geeky Hobbies) | https://www.geekyhobbies.com/minecraft-card-game-card-game-review-and-rules/ | Obvious decisions, luck, TNT |
| R47 | Minecraft: Heroes of the Village (Minecraft Wiki) | https://minecraft.wiki/w/Minecraft:_Heroes_of_the_Village | Pouch, building recipes, darkness blocks |
| R48 | Review of Heroes of the Village (Co-op Gestalt, 2022) | https://coopgestalt.com/2022/11/19/a-review-of-minecraft-heroes-of-the-village-a-cooperative-family-game/ | Bag decisions; randomness |
| R49 | Minecraft: Portal Dash (Minecraft Wiki) | https://minecraft.wiki/w/Minecraft:_Portal_Dash | Block powers, tasks, item wear, layer loss |
| R50 | Review of Portal Dash, Part I (Co-op Gestalt, 2022) | https://coopgestalt.com/2022/10/17/a-review-of-minecraft-portal-dash-a-cooperative-game-part-i-unboxing-solo-play-and-first-impressions/ | Cube, dual use, repair, sameness |
| R51 | Minecraft: Explorers (Minecraft Wiki) | https://minecraft.wiki/w/Minecraft:_Explorers | Hunger actions, chests, night card |
| R52 | Tabletop games (Minecraft Wiki) | https://minecraft.wiki/w/Tabletop_games | The list of official adaptations |
| R53 | Card Survival: Tropical Island (Steam store page) | https://store.steampowered.com/app/1694420/ | Crafting by combining cards |
| R54 | YARD brief | `docs/yard/BRIEF.md` 1.4, 1.7, 5.4, 5.10, 5.11, 5.14, 5.16 | Four Dollars' mechanic; the rules that bind every YARD game |
| R55 | YARD harness design and owner ledger | `docs/yard/harness/DESIGN.md` 6.1 and the T3 row; `docs/yard/harness/owner-ledger.md` rows L9, L18, L62, L119 (trunk) | Module roles, growth systems, the L62 rule |
| R56 | Minecraft: Builders & Biomes Junior (Minecraft Wiki), wikitext through api.php | https://minecraft.wiki/w/Minecraft:_Builders_%26_Biomes_Junior | Typed blocks per barn, paid in one turn; blocks lost to lava (added after the check) |
| R57 | Minecraft: Roll for Adventure: The Temple of the Charged Creeper (Minecraft Wiki) | https://minecraft.wiki/w/Minecraft:_Roll_for_Adventure:_The_Temple_of_the_Charged_Creeper | Promises crafting; no rule given (added after the check) |

## Belongs to one game

Names, creatures, looks and terms that are one game's property or signature.
None appears in ours; the right column is the generic word to use.

| Not ours | Whose | Use instead |
|---|---|---|
| Minecraft (name, logo) | the block-world game | the game's own title (T2) |
| Creeper; a green hissing exploding creature | the block-world game | an original creature (T2) |
| Enderman, Ghast, Blaze, Piglin, Hoglin, Wither, Wither Skeleton, Magma Cube, Wildfire, Silverfish | the block-world game | original creatures |
| Ender Dragon; Illager, Pillager, raid of Illagers | the block-world game | an original villain and raiders |
| Steve, Alex; the square-headed figure | the block-world game | an original cast and figure |
| Overworld, Nether, the End; Nether portal of dark stone | the block-world game | surface, depths, under-layer; a gate |
| Redstone, Netherite, Ender pearl; emerald as trader currency | the block-world game | wire or charge; an original rare metal; coin |
| The ladder wood, stone, iron, gold, diamond, netherite tools | the block-world game | an original material ladder |
| Villager with a large nose as trader | the block-world game | a trader |
| The 3x3 crafting grid, the hotbar, heart and drumstick bars, 16-pixel block textures, the striped red TNT block | the block-world game | our own interface and texture style |
| The 4x4x4 wooden block cube with the top-plus-two-sides rule | Ravensburger's licensed line (Builders & Biomes, Portal Dash) | a dig grid of our own design |
| Clank! (as the noise name), Dragon Bag, Rage Track, Mastery token | Clank! | noise, alarm, threat |
| Card Crafting System, Advancement, Spoil, Decay, Growth, Vale card, Cursed Land, Fertile Soil, on-deck | Mystic Vale | layer, overlay, rot, bust |
| Idea card, Moon (as the feeding cycle), Strange Portal | Stacklands | recipe, night |
| Sigil, Mycologists, Leshy, Scrybes, teeth scale, Mysterious stones, Bone Lord, Pelt | Inscryption | mark, trait, fuse |
| Merchant of Steel, upgrade stones (Strengthstone and kin), Capacity, Covenant | Monster Train | upgrade, slot |
| Mine, Remodel, Chapel, Trash (as the zone), Province | Dominion | upgrade, remove |
| Cherry bombs, an exploding pot, rat tails, flask, fortune teller | The Quacks of Quedlinburg | overload, bust |
| Shared air on a submarine track | Deep Sea Adventure | air, breath |
| Torch and Camp cards; the temple hazards | Incan Gold | stay, leave |
| Keeper, Dome, Relic Hunt, Engineer; iron, water and cobalt as the three | Dome Keeper | base, shelter, wave |
| The Lich, the Loop, Oblivion card, Memory Fragment, Vampire Mansion, Count's Land | Loop Hero | path, tile |
| Purse the rat; Hero Sword, Hero Longsword, Whetstone; Mrs. Struggles | Backpack Hero; Backpack Battles | pack, kit |
| Rubies as the many-use gem; dwarfs furnishing caverns | Caverna | a rare resource |
| Technology tile; its follower types (farmer, boatman, craftsman, trader, scholar, knight, monk) as bag tokens | Orléans | a permanent fitting |
