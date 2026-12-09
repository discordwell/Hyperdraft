# The course: draft-1, the bench worked out

Stage T3 (mechanic) of *The Buried Sun* (working id `delve`), round 1, draft-1. LN19 gives this draft its starting
point: LN10's bench, worked out honestly. This document is the whole mechanic in this world's words. A throwaway
simulation plays it: `draft-1/sim.ts`, with its numbers in `draft-1/sim.json`. Section 13 says where the working-out
left the sketch, and why.

## On one page

- **What is scarce in a turn.** Room on the course: Wren draws two more cards than the course has blocks, and only
  what fits in the blocks her built things leave free gets played.
- **The turn.** Draw. Lay cards into the course's free blocks in the order you choose; a card takes as many blocks
  as its width. Press **Work**: the course fires from left to right, and cards change the cards after them by
  position. Then the foes act on the intents they showed.
- **What stays.** A built thing (a drystone wall, a lampstone, a hone) stands in its block for the rest of the
  fight and fires at every Work. Each one is a block fewer, and so one card fewer, every turn after.
- **The seam.** The course's last block faces the fight's ore seam. A pick laid there digs instead of hitting. Ore
  goes to the pack for Keld's forge and is never taken back. Digging is heard: a tell shows at the next turn's start,
  and something comes out of the dark around a turn later.
- **The ladder.** Keld raises a card a tier with the ore dug: slate, bluesilver, salt-iron, roots-metal. The last step
  is the largest. Position raises tiers inside a fight too, so a raised card and a well-laid row multiply.
- **How it differs.** There is no energy, and no card is played alone. A turn is one arrangement, worked at once.
  The same card is worth more in one block than in another, and a thing you build costs you a card every turn after.

## 1. What is scarce, in one sentence

Each turn, room on the course is scarce: Wren holds more cards than the course has free blocks, every built thing
keeps a block for itself, and a card is worth what its place in the row lets it do.

## 2. The rules, as a player reads them

### 2.1 The course

The course is a row of blocks laid along the floor between Wren and what she fights. Its length is set by the
place: three blocks on the Fell, four in the Salt, five in the Noon Hall (the deeper the place, the wider the room
she can work in). A prop set in a fight and some keepsakes add blocks. The course holds at most eight blocks. That
cap has a job: eight laid faces of about 110 px fit a 1024 px floor beside the figures (research finding 12), and a
row of nine would read as the founder's hotbar (the "Belongs to one game" list).

### 2.2 Laying

Lay a card from your hand into free blocks of the course. A card takes as many touching blocks as its **width** (1,
2 or 3): width is its cost. A block is free when nothing stands in it and rime does not cover it. Any card may go in
any free block; no block asks for a kind of card. Until you press Work, a laid card can be lifted back to your hand,
and nothing is spent.

### 2.3 Work

Press Work and the course fires from left to right. Each laid card fires once in its block, and so does every built
thing standing in the course. A card fires at its **tier** (2.7), raised by anything to its left that raised it.
After the Work, laid cards go to the discard pile, cards marked **used up** leave the fight, built things stay, and
every card still in your hand goes to the discard pile.

### 2.4 Position, in three words

- **Next**: the block just right of this card's last block. If it is empty, the effect does nothing (the forecast
  shows it as nothing before you press Work).
- **To the right**: every block right of this card.
- **Beside**: the blocks just left and just right (used by keepsakes and later cards; the sim's cards use only the
  first two words).

"Fires twice" means the whole card happens twice, in its block, before the Work moves on.

### 2.5 Built things

A card that **stands** is built when the Work reaches it. It keeps its block for the rest of the fight and fires at
every Work after. The block it stands in cannot be laid in. A wall stands until its health is gone; a lampstone and a
hone stand until the fight ends.

### 2.6 Used up

A used-up card leaves the fight when it fires. The four spikes (section 8) and a prop are used up: they change the
rest of the fight once, and take no block after.

### 2.7 Tiers

Every card has a tier, its material: bare, slate, bluesilver, salt-iron, roots-metal. Its numbers come from its tier.

| Tier | Magnitude M | Dig D |
|---|---|---|
| bare | 3 | 1 |
| slate | 5 | 1 |
| bluesilver | 7 | 2 |
| salt-iron | 10 | 3 |
| roots-metal | 18 | 5 |
| each tier above | +8 | +2 |

"Gains a tier" raises it for this Work only. A card raised past roots-metal keeps going: there is no top, because
the only way past it is position, and position is paid in blocks.

### 2.8 Guard, walls and the foes' turn

Foes show their intents at the start of your turn (unless the place's dark hides them, 2.11). After the Work, each
foe acts on its intent, front to back. A foe's hit on Wren strikes the walls first, the wall nearest the foes first;
what gets past them strikes her Guard; what gets past that strikes her. Guard goes at the start of her next turn;
a wall keeps its health. Foes never choose between Wren and a wall: walls stand in the way. Some foes **batter**
(hits strike walls twice as hard) and some **reach** (hits pass the walls). Wren's hits strike the **front** foe,
unless a card says otherwise. Some foes leave **rime**: the rightmost free blocks are frozen through Wren's next turn and
cannot be laid in (the seam's face first, since it is the last block).

### 2.9 The seam and ore

Every fight has an ore seam, the optional objective that always pays. While the seam holds ore, the course's last
block is its face. A card that digs (a pick, a mattock) laid on the face digs instead of hitting: it takes ore by its
tier (D), up to what the seam holds, and the ore goes to the pack. A card can dig a seam only when its tier is no more
than one below the seam's metal: a slate pick reaches the Fell's bluesilver, but the Salt's salt-iron needs
bluesilver or better, and the Roots' roots-metal needs salt-iron or better (research finding 11: the genre's key
ring). A card that cannot dig, on the face, does as written. When a prop adds a block, the face moves to the new last
block.

| Place | The seam's metal | Ore in it |
|---|---|---|
| The Fell | bluesilver | 4 |
| The Salt | salt-iron | 6 |
| The Noon Hall (the Roots) | roots-metal | 8 |

### 2.10 Noise

Each ore dug makes one noise, unless a Muffle to its left quiets it. Each time the fight's noise reaches a multiple
of three, the dark has heard: at the start of the next turn a tell shows ("Something stirs past the light"), and
around a turn later (at the start of the turn after the tell, or the one after that) a thing of the place comes in.
It shows its intent at once and first acts in the foes' turn of the turn after it came (L117). If the fight is won first,
nothing comes. Each ore dug and each cell opened in the run adds to the act's noise, and each later fight of the act
carries it in (section 6). Ore is never taken back.

### 2.11 Light, by place

Each place's dark does one thing, and a lampstone standing in the course lights every foe.

| Place | The dark here (story 5.3) | Unlit | Lit |
|---|---|---|---|
| The Fell | the night that stayed | the front foe stands in the splinter's light; every foe behind it shows an unread intent (a dashed stamp) | its intent shows |
| The Salt | the road's dark | the old sea's things are Hungry: each hit deals 3 more | a thing a light falls on goes back to sleep: no hunger |
| The Noon Hall | the glare: nothing casts a shadow | no foe's intent shows | its intent shows |

**Night things** are what the dark woke: the Fell's risen stones, wolves, bears and ice-cave things, and the Salt's
old sea things. Stowe's people, his tenders and the heat-hungry of the Roots are not. A Pail of Daylight turns only
night things to stone, and only night things go Hungry in the Salt.

### 2.12 Draw

At the start of each turn Wren draws two more cards than the course has blocks: five on a three-block course,
seven on five. When the draw pile runs out, the discard pile is shuffled in. Nothing stays in the hand between
turns.

### 2.13 The end of a fight

The fight is won when every foe is down. It is lost when Wren's health reaches nothing. The course never ends a
fight by itself (section 12, `secondWay`).

## 3. The cards

The pool's kinds, with numbers at the card's tier (M and D from 2.7). The sim plays these twenty. A3 writes the pool
of about 100; these are its seeds.

| Card | Width | Kind | Text |
|---|---|---|---|
| Pick | 1 | edge, digs | Hit M. On the seam's face, dig D. |
| Mattock | 2 | edge, digs | Hit 2M+2. On the seam's face, dig 2D. |
| Sledge | 3 | edge | Hit every foe 2M+2. |
| Chisel | 1 | edge | Hit the farthest foe M. The next card gains a tier. |
| Brace | 1 | move | Guard M+1. |
| Swing Through | 1 | move | The next card fires twice. |
| Read the Grain | 1 | move | Every card to the right gains a tier. |
| Set a Prop | 1 | move, used up | The course gains a block for this fight. |
| Drystone Wall | 1 | stands | Stands with health 2M. At each later Work it mends M. Hits on Wren strike walls first. |
| Lampstone | 1 | stands | Every foe is lit. |
| Hone | 1 | stands | The next card gains a tier. |
| Topple | 1 | move | Throw down every wall to the left: hit the front foe for their health. |
| Glare | 1 | move | Hit every lit foe M+1. |
| Pail of Daylight | 1 | move, used up | Every night thing turns to stone for a turn (it loses its next move) and takes 10. |
| Muffle | 1 | move | Digs to the right make no noise this Work. |
| Ring the Vein | 1 | move | Hit every foe for the ore dug this fight. |
| Temper | 2 | spike, used up | For the rest of the fight, every edge gains a tier. |
| Raise the Fold | 2 | spike, used up | For the rest of the fight, every wall that mends also hits the front foe for its mend. |
| Light the Room | 2 | spike, used up | For the rest of the fight, every foe is lit and takes 3 more from every hit. |
| Struck Lode | 1 | spike, used up | For the rest of the fight, the seam never runs dry, and every dig hits every foe for 3 an ore. |

**The starter.** Four slate Picks, four slate Braces, a Swing Through and a slate Drystone Wall: ten cards on a
three-block course, five drawn a turn. It teaches the row in its first turn: Swing Through before a Pick is ten
damage, after it is nothing.

What a card's tier does to a modifier with no number (Swing Through, Read the Grain) is A3's to write; the sim gives
them none.

## 4. What is built in a fight, and what is made from what was found

### 4.1 The things built in a fight, by the story's names (story section 13)

| LN10's thing | This world's | In the course | Made from |
|---|---|---|---|
| a wall with health | **Drystone Wall** | Stands with health 2M, mends M at each later Work; hits on Wren strike it first. A Topple throws it down for its health. | slate or salt-block |
| a torch that lights hidden intents at night | **Lampstone** | Stands; every foe is lit, with the place's meaning (2.11). | lampstone |
| (a stronger light) | **Pail of Daylight** | Used up: every night thing turns to stone for a turn and takes 10. | taken from Stowe's people (a reward of the Noonmen's and the stair watch's fights), never made |
| a furnace that improves the card beside it | **Hone** (the story's "whetstone", renamed: "Whetstone" is a Backpack Hero item on the "Belongs to one game" list, and it does the same job there) | Stands; the next card gains a tier. Laid once, it decides where every later edge wants to go. | slate or quartz |
| (the story's prop) | **Set a Prop** | Used up: the course gains a block for this fight. A prop holds the roof up, so the room is wider. | slate |

None burns. Each reads as stacked blocks in the style packet's section 6 ("Built in a fight").

### 4.2 Keld's forge: what is made from what was dug

The story (6.2) names three kinds made from three kinds of dug thing. In numbers, at the Hanging House's forge,
shown before taking (L118):

| Keld makes | From | Cost (first numbers, A3 and A6 tune them) |
|---|---|---|
| an edge (a Pick or a Mattock) at a metal's tier | that metal's ore | 3 ore |
| a Lampstone card | lampstone (a vein in the run's cells) | 2 lampstone |
| a Drystone Wall card | slate or salt-block (the run's cells) | 3 |
| a Set a Prop card | slate | 2 |
| one tier on any card (the ladder; this is the upgrade) | ore of the tier it goes to: bluesilver 3, salt-iron 4, roots-metal 5 | — |

There is no recipe grid and no list of parts filled by matching cards (LN3, founder screen 4): a making costs a count
of one material. Roots-metal comes only from the Roots' seams, so the ladder's last step waits behind the deepest and
loudest digging (research finding 11).

### 4.3 The house, rests, and the four raised things

- **What makes rests scarce: bread.** A rest at the bunk eats one bread from the pack and heals a quarter of Wren's
  health. Amos sends one loaf down the chain as each act opens; the rest are found in the run's cells. That makes
  about three or four rests an act, L24's first try.
- **The four raised things (story 6.2), in numbers.** One is raised each act, from what was dug.

| Raised thing | What it does |
|---|---|
| The lampstone lantern | The splinter's light reaches two cells from the tunnel instead of one. |
| The larder | A rest heals two fifths instead of a quarter. |
| The workbench | A tier at the forge costs one ore less. |
| Tansy's shelves | Her counter shows two more goods, and one card removal an act is free. |

## 5. Light, in every act

Light is spent in every act, against what that act's dark does (story 5.3, section 13), and it is spent the way
everything in this mechanic is: a lampstone takes a block for the rest of the fight. On the Fell it buys reading the
foes behind the front one. In the Salt it buys 3 off every hit of the old sea's things. In the Noon Hall it buys
seeing anything at all. A Pail of Daylight is the strong light, used once; Light the Room is the archetype's spike.
At the last fight, the morning's colour does a lampstone's work without taking a block (section 14).

## 6. The risk module: noise

The defining module is the course. The risk module is the noise. It is separate by structure:

- **It reads** one event from the course, `dug` (how much ore, in which block, muffled or not), and one number from
  the run, the act's noise.
- **It keeps** its own state: the fight's noise, the tells shown, the arrivals told.
- **It writes** only through the chassis's waves: a tell at the start of a later turn, and an arrival at the start of
  a turn after that. It never writes the course: no block, no laid card, no built thing, no tier, no seam, no ore in
  the pack.
- **It bills at a later turn's start,** never in the Work that made the noise (L62). The haul is never taken back.
- **No clock (L75).** Nothing counts down. The noise shows as rings on the seam's face, with no number; the tell is
  the warning, and the arrival comes around a turn later, not on an announced turn.
- **The act's noise.** Each ore dug and each cell opened in the act adds one (a vein's cell, two). Each later fight of
  the act starts with that noise carried in: for every six, one tell shows on the fight's first turn. So the ore dug
  on a winning turn, which the fight never bills, is billed in the act's later fights. A diver reaches the boss with a
  light pack and quiet fights; a sweeper finds more and fights more (story 6.1). The six is A4's.
- **The things that come.** The Fell: a starving wolf out of the dark at the light's edge, unread until lit. The Salt:
  a salt-eel waking in the crust, Hungry until lit. The Noon Hall: one of the household coming to the glare. Each
  act's arrivals grow with the act, on the same curve as its foes (L123).

## 7. Growth systems that multiply (L9)

Five systems grow a run. The first three multiply each other inside one Work.

1. **The course's length.** More blocks is more cards fired a turn. It grows by place (3, 4, 5), by keepsakes, and
   in a fight by props. The draw grows with it (2.12), so blocks stay the scarce thing at every length.
2. **The ladder (tiers).** Keld's forge raises a card a tier with ore. A tier is a step on M: 5, 7, 10, 18.
3. **The row's multipliers.** Swing Through doubles the next card; Read the Grain raises every card to its right a
   tier; a Hone raises the next card every Work; Temper raises every edge for the fight. Read the Grain's worth is
   the number of cards to its right times a tier step, so it grows with system 1 and system 2 at once.
4. **Keepsakes (relics).** Each changes the course: one block more; the first block fires twice; a hone stands in
   the first block at every fight's start; the seam's face digs one more.
5. **The house.** One raised thing an act (4.3): more light, better rests, cheaper tiers, wider trade.

**The multiplication, worked.** A Mattock hits 2M+2. Bluesilver: 16. Two tiers higher, roots-metal: 38. Fired twice:
76. On a three-block course, Swing Through and a Mattock fill the turn: 2 × 16 = 32 at bluesilver. On a five-block
course with a Hone standing in block 1, a bluesilver Mattock in blocks 2 and 3 fires at salt-iron (22). With
Temper fired twice earlier in the fight (Swing Through before it), it fires a tier above roots-metal: 2 × 26 + 2 = 54.
The example fight's last turn did exactly that (section 9). Each system makes the others worth more.

## 8. Archetypes and their spikes (L124, P1)

Each archetype has one spike: a used-up card that changes every later turn of the fight and carries no condition. Each
costs room the turn it is laid (three are two blocks wide), and each compounds with a steep cost of its own (P1).

| Archetype | Plan | Its spike | Its own cost |
|---|---|---|---|
| **Edge** | High-tier edges behind Read the Grain, Hone and Swing Through. | **Temper**: every edge gains a tier for the rest of the fight. Swing Through before it gives two. | Two blocks on the turn it is laid; edges with no defence of their own. |
| **Mason** | Walls that take the hits and mend; Topple throws them for damage. | **Raise the Fold**: every wall that mends also hits the front foe for its mend. | Two blocks; every wall keeps a block every turn. |
| **Lamplight** | Lampstone and Glare; Pails of Daylight against night things. | **Light the Room**: every foe is lit and takes 3 more from every hit. | Two blocks; Glare is weak until a light stands. |
| **Lode** | Dig every fight's seam; Muffle the noise; Ring the Vein hits for the ore dug. | **Struck Lode**: the seam never runs dry, and every dig hits every foe for 3 an ore. | It never stops making noise: arrivals without end, and the act's noise with them. |

The run's own spike is the ladder's last step: salt-iron to roots-metal is +8 on every M, the largest step by more
than double (research finding 11's shape).

## 9. An example fight, turn by turn

The Salt, fight 12 of the sim: a Coiled Shell-Beast (80 health) and a Salt-Eel (40). Wren has 80 health and the
Edge deck for the Salt (15 cards: four bluesilver Picks, three Braces, a Mattock, a Chisel, a Hone, Read the
Grain, Swing Through, Temper, a Drystone Wall, Set a Prop). The course is four blocks; she draws six. The seam is salt-iron, 6
ore; her bluesilver Picks reach it. No lampstone is in this deck, so both foes are Hungry (+3 a hit). Played by the
sim's searching player on the first dev seed; `sim.ts --trace 12 --deck edge` prints it.

| Turn | Intents shown | Laid, left to right | What the Work did | The foes' turn |
|---|---|---|---|---|
| 1 | Shell: guard 16. Eel: 5×2 | 1 Hone, 2–3 Mattock, 4 Pick | The Hone stands and raises the Mattock to salt-iron: 22 to the Shell. The Pick on the seam's face digs 2 ore (noise 2). | Shell guards 16. Eel hits 8×2 (hungry): Wren 64. |
| 2 | Shell: 17. Eel: 10 | 2 Brace, 3 Brace, 4 Set a Prop | The Hone raises the first Brace (11); the second gives 8: Guard 19. The prop widens the course to five blocks. | Shell hits 20: 19 guarded, Wren loses 1. Eel 13: Wren 50. |
| 3 | Shell: 6×3. Eel: 10 | 2 Drystone Wall, 3 Pick, 4 Chisel, 5 Brace | The Hone raises the wall: it stands with health 20. Pick 7 to the Shell. Chisel 7 to the Eel (the farthest) and raises the Brace: Guard 11. | The Shell's three 9s break the wall and take 7 of the Guard. The Eel's 13: 4 guarded, Wren 41. |
| 4 | Shell: guard 16. Eel: 10 | 2 Drystone Wall, 3 Swing Through, 4–5 Temper | A new wall stands (20). Swing Through makes Temper fire twice: every edge gains two tiers for the rest of the fight. | Shell guards. Eel's 13 strikes the wall. Wren 41. |
| 5 | Shell: 17. Eel: 5×2 | 3 Chisel, 4 Brace, 5 Brace | The wall mends 10. The Chisel fires at roots-metal (bluesilver, the Hone, Temper ×2): 18 to the Eel, and raises the Brace: Guard 19. | The Shell's 20 breaks the wall (17) and takes 3 of the Guard; the Eel's 8×2 takes the other 16. Wren 41. |
| 6 | Shell: 6×3. Eel: guard 10, rise 2 | 2–3 Mattock, 4 Swing Through, 5 Pick | The Mattock fires at tier 5 (2 × 26 + 2 = 54): the Shell, 51 left, falls. The Pick fires twice at roots-metal: on the face it digs the last 4 ore, then hits the Eel for 18 and it falls. | — |

Won in six turns; Wren lost 39 of 80 (the Salt's hunger, with no lampstone, cost 15 of it). Six ore went to the pack.
The last Work made 4 noise and passed two marks, but the fight ended first: nothing came this time, and the act's
noise carries those 4 into the Salt's later fights.

What the turn asked, each time: which four of six cards get blocks; whether to spend a block on a Hone that
pays every later turn; whether to give the face to a Pick (ore and noise) or to a hit; and where the Swing Through
goes. On turn 4 the best use of Swing Through was not a hit at all: it doubled a spike.

## 10. The copy checks (research.md section 2)

- **Slay the Spire: is "play cards for energy against shown intents" still the main decision, with this as a layer?**
  No energy exists. The main decision is which cards get the free blocks and in which order, and whether a block goes
  to something that stays. Intents are still shown, and they still matter. The sim tests the layer claim directly: at
  every searching-player turn it asks whether a "slots as energy" player (each card valued alone, the best set whose
  widths fit, order ignored) would lay the same set, and how much the order of the chosen cards is worth (section 16).
  The turn also resolves at once at Work, not card by card.
- **Four Dollars: does any rule complete a typed list by matching cards? Is every card play-or-spend?** No block asks
  for a kind; the seam is a count of ore, not a list of kinds; Keld's makings cost a count of one material. No card
  is spent for a symbol: a Pick on the seam's face digs because of where it is, and that is its only other use.
- **Backpack Hero (finding 2), the nearest shipped slot game.** What is the same: position decides power, and the
  robot hero's charge running through a line of items is close to the course firing left to right. What differs:
  its bag persists between fights and shows the whole inventory; the course is empty at each fight's start, filled
  from a drawn hand, and cleared every turn except what was built in this fight. Its items pay energy each use and
  each names its own reach; the course has no energy and three position words. Its grid is two-dimensional; the course
  is one row whose length grows by place and by props. Backpack Hero's own Whetstone, which sharpens the weapons beside it, is the
  nearest single piece, so this draft calls its piece a Hone and gives it one direction. The residue (a row that
  fires in order, a stone that sharpens a neighbour) is named here, not hidden.
- **The founder.** No nine-slot row (the cap is eight, 2.1), no recipe grid, no square textures: the blocks are carved
  print faces (style packet section 6), and the tier names are this world's (story 5.3).
- **Other games of this yard.** Four Dollars is the only one: its turn spends energy and fills a case's steps with
  symbols. This turn has neither.

## 11. What it costs to build (engine-costs.md section 3)

| Part | engine-costs row | Size | What core gains |
|---|---|---|---|
| The course: blocks, laying with a block target, left-to-right resolution, next and to the right | A row of places where things are put and stay | **M** | The module's state (blocks, staged arrangement); a play's target becomes a block; selectors next, to the right; the board in the view and the text game. |
| Built things standing in blocks, firing each Work | Habits (cards that stay) | **S** | Built things are module state that fires in the resolution loop. |
| Walls taking hits before Guard | Structures with their own health | **M**, not L | Damage asks the module once, before Block: no new unit kind, no target choice, the forecast counts the wall before Block. Batter and reach are two flags on a hit. |
| Width as cost, no energy | A resource gathered in a fight (its cost line) | **S to M** | `CardFace.cost` reads as width; play checks, cost text, the card face and the deck lab's usage mask follow. |
| Tiers (the ladder) and "gains a tier" | Cards changed in a fight, and between fights | **M** | A tier on `CardInstance` in place of `upgraded`; numbers rendered by tier; a tier offset per block in the resolution. |
| The seam, ore to the pack | A resource carried out | **M** | A run stock (the pack) in `RunState`, a schema step; the forge screen spends it. |
| Noise, tells and arrivals | Waves on a schedule (generated) | **S to M** | A generator in the risk module that adds waves; everything else exists (rules 176 to 182). |
| Light by place (unread intents, Hungry) | Light that hides intents (per enemy) | **S to M** | The per-enemy hidden flag at the five sites that read `hideIntents`; Hungry is a static by place. |
| Keld's forge making cards | Cards made between fights | **M** | A screen of Study's shape. |
| Spikes (used-up cards that change the fight) | exists | **S** | Exhaust and a fight-long static. |

**For the search bots.** Plays become cards times blocks. The sim counts the distinct arrangements of a whole turn
(identical cards counted once): section 16 gives the median and the tail. Within one turn the resolution is
deterministic and public; hidden parts are only the draw and unread intents, both already re-drawn by
`publicSample`'s pattern. A built thing's worth is in later turns, so the one-turn leaf needs a price for a standing
thing, as `habitSamples` prices a Habit today.

## 12. The contract (DESIGN 6.1)

| Member | The course (role `defining`) | The noise (role `risk`) |
|---|---|---|
| `init` | Blocks from the place, keepsakes and the house; no built things; the seam from the encounter (metal, ore). | The fight's noise from the act's noise; tells for every six carried in. |
| `legal` | `lay(card, block)` when the card's width fits free, unrimed, unbuilt blocks; `lift(block)`; `work`. | No actions of its own. |
| `apply` | Lay and lift change only the staged row. Work resolves left to right and emits `fired`, `built`, `dug`, `fell`, `grew`. | — |
| `hooks` | A turn's start (rime thaws). The damage step: walls absorb before Guard. The fight's end: ore to the pack. | On `dug`: noise, unless muffled. At a turn's start: tells become told arrivals; told arrivals come in through the chassis's waves. |
| `won` | Never: the course does not end a fight. | — |
| `progress` | Ore dug this fight, built things standing, blocks gained. | Writes none of it. |
| `vocabulary` | course, block, lay, Work, width, next, to the right, beside, fires twice, tier, stands, used up, seam, face, dig, ore, lit | noise, heard, tell |
| `observe` | Each block: what stands or is staged there, rime, a wall's health, and what will fire there and at which tier; the seam's ore, metal, and whether each card in hand can reach it; lit per foe. | The tells shown (no number), arrivals told. |
| `narrate` | A line per block for the text game: "3: Pick at salt-iron, hits the Shell-Beast for 10". | "Something stirs past the light." |
| `features` | Course length, free blocks, built things by kind, mean edge tier, modifiers in the deck, ore in the pack, the seam reachable. | Act noise, tells pending. |
| `frameTags` | edge, mason, lamplight, lode; next, to the right; stands; used up; width 2, width 3; digs. | — |
| `secondWay` | **false.** The seam is an optional objective that always pays; no rule of the course ends a fight. | — |

**L62 by structure.** The noise module holds no reference to the course's state; its only inputs are the `dug`
event and the act's noise, and its only output is waves, read at a later turn's start. A lint can check both.

**What `plan.ts` holds** (the synthesis writes it): the mechanic's id `course`; archetypes edge, mason, lamplight,
lode; growth systems course length, the ladder, the row's multipliers, keepsakes, the house; the risk resource
noise; statuses Guard, Rise, Hungry, Stone, Rime, Lit; and the promises:

1. The course fires from left to right, laid cards and built things alike.
2. A card's width is its cost; there is no energy.
3. "Next" is the block after a card's last block; an empty next block makes the effect nothing, and the forecast
   says so before Work.
4. "Gains a tier" lasts this Work; tiers stack and have no top.
5. A built thing keeps its block for the fight and fires at every Work.
6. Hits on Wren strike walls first, the nearest the foes first, then Guard.
7. The seam's face is the last block; a digging card there digs if its tier reaches the seam's metal, and otherwise
   does as written.
8. Noise brings a tell at the next turn's start and an arrival around a turn later; nothing comes once the fight is
   won; ore is never taken back.
9. Each turn draws two more cards than the course has blocks.
10. Each place's dark does one thing (2.11), and a lampstone lights every foe.

## 13. Where this draft left the sketch, and why (LN19)

| LN10's sketch | This draft | Why |
|---|---|---|
| About five cards drawn a turn | Two more than the course has blocks (five on three blocks) | At a fixed five, the Noon Hall's five-block course would empty the hand most turns, and cards, not blocks, would become the scarce thing. Section 16 reads which binds. |
| The row grows over the run | It grows by place (3, 4, 5), by props in a fight, and by keepsakes | The story's places widen as they deepen, and a prop is the story's own built thing (story 6.2). |
| A wall with health | Walls stand in the way: hits strike them before Guard; foes never choose a target | A foe choosing between Wren and a wall is a new hidden pick and makes structures L (engine-costs §3). In the way, it is M and reads at a glance. |
| A torch that lights hidden intents at night | A lampstone that stands; what light does differs by place | The story gives each act's dark its own effect (5.3), so light is spent in every act, not only at night. |
| A furnace that improves the card beside it | A hone that raises the next card | One direction, the Work's, keeps the vocabulary to "next" and "to the right" (Backpack Hero needs each item to name its reach; this does not). |
| Digging the seam takes slots | The seam's face is the course's last block; a pick there digs instead of hitting | The same card hits or digs by where it is laid: position, not a second use, and no separate dig slots. |
| Material tiers at a forge; the last tier's jump is the spike | Kept; tiers also rise by position inside a fight | This is what makes the ladder multiply with the row (section 7). |
| (one spike an archetype, BRIEF 5.10) | Each spike is a used-up card, not a built thing | A built spike costs a block every turn after, which is a condition in practice. A used-up spike costs room once and changes every later turn, Demon Form's shape. |
| Noise brings arrivals around a turn, with a tell | Kept, a tell per three noise; also carried through the act | So a dig on a winning turn is still billed later, in the act (story 6.1). |

## 14. The run around it (story section 6 and 7.4)

- **Your own tunnels down, noise billed later.** The run layer is the story's: Wren digs cells beside her tunnels.
  Each cell opened adds to the act's noise, the same count the fight's seam feeds, so the run's greed and the fight's
  greed are one bill, paid in later fights as tells and arrivals, never in the haul.
- **What the cells give the course.** Ore and stone for Keld (4.2), bread for rests (4.3), Pails of Daylight from
  Stowe's people, keepsakes.
- **The home.** Keld's forge (makings and tiers), the bunk (rest by bread), Tansy's counter (trade and removal), one
  raised thing an act (4.3).
- **The kit at the last fight (story 7.4), in the course's terms.** Stowe mends from his tenders, calls his household,
  stands in the glare, and strikes one great blow in four. Each piece takes one off: **dew**, his tenders stop mending
  him; **song**, his call brings no one; **colour**, every foe is lit, as if a lampstone stood, and it takes no block;
  **warmth**, his first blow does nothing. A thin kit is a harder fight to the same ending. The sim plays the last
  fight with dew, song and colour (story 7.4: 728 of 1,000 routes end with four pieces, the pin counted).

## 15. The screen

The course runs along the floor from Wren's feet toward the foes, one carved block face per block; what stands is
drawn standing on it (stacked blocks for a wall, a lampstone block with its rings, a hone), and the seam's vein
crops out of the floor at its far end. The hand sits under the course; Work sits at the course's far end, beside the
face. Each block shows, before Work, what will fire there and at which tier (the founder shows the price before the
spend, research finding 19). Next arrows run between blocks. Intents stay a stamp and a number. At rest the fight
uses the packet's 12 or 13 words plus "Work". The style packet's placeholder row (its section 7) becomes the course;
the stage's other parts do not change.

## 16. The simulation

What it is, what it found, and what it cannot say. Every number here is in `draft-1/sim.json`.

### 16.1 What it plays

- **Twenty fights, the same for every player.** The Fell: two wolves; a risen stone; two Noonmen; a bear; three
  wolves; an ice-cave thing (elite); the Great Tor (boss). The Salt: two salt-eels; a shell-beast; three
  road-crawlers; two of the stair watch; a shell-beast and an eel; a sea serpent (elite); Maren (boss). The Noon Hall:
  three of the household; a cage-tender; two heat-hungry; a tender and two household; two tenders (elite); Aldous
  Stowe (boss), with the kit's dew, song and colour (section 14). Foes grow by act; bosses batter, reach, call and
  rise.
- **Four decks a place**, one an archetype (section 8), the place's starter plus what that archetype would have taken by
  then; the Salt's and the Hall's decks carry their spike. Each fight starts at the place's full health (70, 80, 90).
- **Three players.** *Random*: lays each card in a shuffled order, four times in five, in a random place it fits.
  *Greedy*: lays one card at a time where the turn's leaf rises most, and stops when nothing raises it. *Searching*:
  every distinct arrangement of the turn (identical cards counted once, up to 6,000), each valued by the leaf; the
  best five rolled out six times each to the fight's end by the greedy player, on hidden parts re-drawn as the player
  could know them, the same samples for every candidate.
- **The leaf.** Work on a copy, play the foes' turn as Wren can read it (an unread intent at its pattern's mean), and
  score: Wren's health counts twice a foe's; foes' health and threat count against; ore counts 4 of Wren's health an
  ore (one tier at the forge, priced over the run); told arrivals count against; standing things count for.
- **Population.** Dev seeds, the first 50, for all three players: 4,000 fights each (20 fights × 4 decks × 50
  seeds). Random and greedy also ran the first 200 (16,000 fights each); their shares moved by under a point. One
  thread holding one slot of the worker lock, the gameplay lane at `c4aa686c` plus this folder, 2026-12-08, 185 s.
  `node ../docs/yard/delve/mechanic/draft-1/sim.ts --seeds 50 --fast-seeds 200` from `yard/` rebuilds `sim.json`.

### 16.2 The three players

| | Random | Greedy | Searching |
|---|---|---|---|
| Fights won, all 4,000 | 44.8% | 68.8% | 92.1% |
| ordinary (2,800) | 62.9% | 87.1% | 99.3% |
| elite (600) | 4.2% | 39.2% | 93.5% |
| boss (600) | 0.7% | 12.7% | 56.8% |
| Health lost in a won fight: ordinary, elite, boss | 37.5, 55, 70.5 | 23.5, 48, 74 | 16, 33.3, 48.3 |
| Turns a fight | 8.7 | 8.3 | 7.1 (ordinary 5.5, elite 9.4, boss 12.3) |
| Things built a fight | 3.4 | 4.5 | 3.1 (Mason 6.6) |
| Modifiers that did nothing (empty next block), a fight | 1.50 | 0.25 | 0.11 |
| Fights with a dig; ore a fight | 85%; 4.6 | 86%; 7.3 | 88%; 8.4 (Lode 23.2) |
| Arrivals a fight | 0.85 | 0.65 | 0.65 |

By place, the searching player won 89.4% on the Fell, 91.9% in the Salt and 95.3% in the Noon Hall; the four decks
won 92.0% (Edge), 92.6% (Mason), 90.8% (Lamplight) and 92.8% (Lode). By boss: the Great Tor 25.5%, Maren 50%,
Stowe 95%. The Tor is too strong for these Fell decks, and Stowe with three pieces of the kit is not strong enough:
A6's, not the mechanic's, but noted.

### 16.3 What the course itself shows (the searching player's 28,401 turns)

- **Order is worth something on most turns.** The same cards in the same blocks, in their worst order, are worth 5 or
  more of Wren's health less in **54.8%** of turns. The median gap is 5.7 of her health; the 90th percentile, 47.
- **Slots are not energy renamed.** A player who values each card alone and lays the best set whose widths fit,
  ignoring order, would lay a different set in **73.9%** of turns, and its best arrangement is worse by 5 or more of
  Wren's health in **37.5%** (median 2.5, 90th percentile 31). This is the copy check's own question, answered by the
  play: the choice of cards depends on where they go.
- **Blocks are what binds.** On 83.6% of turns every free block was filled and cards were left in hand; the hand never
  ran out before the blocks did (0.0% of turns, all three players). Drawing two more than the course keeps it so at
  every length.
- **Building is used, and not overused by the strong player.** The searching player built 3.1 things a fight (Mason
  6.6); the greedy player, who prices a wall by this turn alone, built 4.5 and lost more health.
- **Spikes.** Of the Salt's and the Hall's fights, the searching player laid its deck's spike in 76% and 66%. Edge laid
  Temper least: at two blocks wide it often loses a short fight's turn to a hit.
- **The seam is a real push choice.** The searching player dug in 88% of fights, 8.4 ore a fight, and brought 0.65
  arrivals a fight on itself (2.0 in boss fights, where it dug 12.6). 21.4% of its digging turns were the winning
  turn, when nothing comes in the fight: that dig is billed only through the act's noise, which this sim does not carry
  (section 17, the last-turn dig).
- **The tree a turn makes.** Distinct arrangements a turn: median 151, 90th percentile 4,096; 5.9% of turns reached
  the cap of 6,000. A three-block Fell turn is small; a five- or six-block turn with seven or eight cards is large.
  The yard's turn search (beam 10) would see these as a five- or six-play line of (card, block) plays; its beam, not
  its cap, will drop lines here (research finding 12). That reading waits for T4's pack: `probe-search.ts` needs a pack.

### 16.4 What it cannot say

- Each fight is played alone, at full health, with a fixed deck: no run, no forge, no rests, no act noise carried in,
  no reward choice. Ore's worth (4 of Wren's health an ore) is assumed, so how often digging is right is partly that
  assumption's.
- The searching player rolls out with the greedy player, so its numbers are a floor of what a strong player finds,
  and its leaf is this draft's own.
- The numbers (tiers, foes' health and hits, seam sizes) are a draft's, set by short single-thread checks so the
  three players spread. They are not the game's.
- Unread intents are planned against the pattern's mean; a human who counts a foe's cycle reads more than this
  player does.

## 17. Forks for T5

Each with its measure; none is a win rate.

| Fork | Options | Measure |
|---|---|---|
| Walls and Guard | Walls first (this draft); Guard first | Share of fights a strong player builds a wall; the turtle's fight length; death-spiral share. |
| The draw | Two more than the course; a fixed five | Share of turns the blocks bind (cards left over) against turns the hand runs short (blocks left over). |
| The last-turn dig | The fight's end cancels the dark's bill (this draft, billed in the act instead); it does not | Share of digs on a winning turn; the act's noise per fight on routes that dig late. |
| The seam's face | The last block (this draft); the first | Share of turns whose best play puts a multiplier before the face. |

## 18. Decided in my seat

- **The mechanic's name is "the course"**, a row of blocks as a drystone wall is laid in courses; the button is
  **Work**. Overrule by renaming in `plan.ts`'s vocabulary; no identifier outside the module carries it.
- **`secondWay` is false.** Overrule by declaring a dug-out seam a way out of a fight; the ways-through gate then
  applies.
- **The numbers here are a draft's**, set so the sim's three players spread; A3, A4 and A6 set the game's.
