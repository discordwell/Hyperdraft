# The line: draft-3 of only-skating's mechanic

Stage T3 (mechanic), round 1, seat draft-3, 2026-12-13. A blind draft: it has not seen the other drafts. The game is
*Only Skating* (`only-skating`). It builds on the story's synthesis (`docs/yard/only-skating/story/synthesis.md`, "the
story"), the kept style's packet (`docs/yard/only-skating/style/packet-hot-rose.md`, "the packet"), the research
(`docs/yard/only-skating/research/research.md`) and its engine account (`engine-costs.md`). It changes nothing in any of
them.

Every number of a card, a foe or a rule here is a draft number, set so the simulation's players spread. No target's
number is written here: the simulation reads `routes.line`, `bold.spike-proved`, `routes.stress`, `routes.windows`,
`wait.turns` and `wait.cost` from `yard/harness/targets.ts` at run time. The simulation is in this seat's scratch
folder (`pnpm yard stage scratch T3 --game only-skating --round r1 --part p0 --seat draft-3` prints it): `sim.py` (the
rules, the players, every reading), `analyze.py` (LN315's five readings), `example2.py` (section 10's fight), `l62.py`
(the risk module's guard, 12.3), `runall.sh` (every job under one slot of the yard's worker lock, through `lease.ts`), and the results in `out-dev/`
(30 fights a cell, 60 runs an arm) and `out-confirm/` (20 and 40).

## On one page

- **What is scarce in a turn:** cover. The same energy and cards that put tricks in your line are the ones that keep
  it standing through the pursuers' turn, and a line you cannot cover has to land now.
- **The turn.** Draw five, three energy. Every trick you play goes into one open **line**: its number is added to the
  line's count. When you end the turn you **land** the line on a foe, and everything in it hits at once (what is left
  after that foe falls carries on to the next), or you **ride on**: the line stays open through their turn. Then the
  pursuers act. If any hit gets past your Block while the line is riding, that is a **bail**, and the whole line is
  lost. A **Hold** (from a grab) keeps the line through one such hit.
- **Spin.** A spin trick winds half turns into the line. A landing deals a quarter more for each half turn, and at four
  half turns, a **720**, the landing is doubled. A riding line keeps its spin, less one half turn each time it comes
  through their turn.
- **The longer you ride, the harder they come.** Every hit on you grows by 2 for each turn the open line has ridden.
- **The dark gods give first.** At the stash and at every Rest they offer a gift: a card, a heal or a cracked board
  part. Each gift is a **debt**, a crack in her board. A debt lands when she next bails, as a **Bailiff** who comes in
  at her next turn, and every debt still owed comes in at the act's boss. A Bailiff beaten pays its debt. **A 720 landed
  while she owes lets one debt go**, and the gods say the owner's line, as he wrote it: "yeah, consequences are for
  other people."
- **Two core mechanics (LN177):** the **line** (riding, landing, bailing, Hold, and what is in it) and **spin**. The
  sample pool of 33 card kinds puts 13 strict on the line and 6 on spin, 18 on one or both (54.5%).
- **Five routes (L25), each a scaler that needs its partners:** the **Long Line** (Long Rail reads the grinds in the
  line and stays in the hand while it rides), the **720** (spin, which doubles a landing at four half turns), the
  **Quick Line** (Tre Flip reads the flips in the line), the **Dark Line** (Owe It reads the debts you owe) and the
  **Held Line** (Method Air reads your Hold).
- **Four growth systems that multiply (L9):** the deck, upgrades at the Rest, board parts, and the gods' gifts. A
  landing is about tricks a turn × number a trick × turns the line holds × the spin multiplier, and each system raises
  a different factor.
- **What the simulation says** (section 14). Random, greedy and searching players spread on every tier. Every route
  clears the growth line with its partners on the dev seeds; on the confirm seeds the Quick Line falls under it. No
  scaler clears alone or among random hands. Runs that take the gods' power win more than runs that never do, and a run
  that takes every gift dies in Act 1 two times in three, to its own Bailiffs at the first boss. Waiting costs health
  in every plain and hard tier.

## 1. What is scarce, in one sentence

What is scarce in a turn is cover: the same energy and cards that put tricks in your line are the ones that keep it
standing through the pursuers' turn, and a line you cannot cover has to land now.

The reference's turn spends energy on a hand against shown intents, and every attack lands as it is played. Here
nothing lands until the turn's end, and the question every turn asks is how much of the hand goes into the line and how
much keeps it alive. A skater who covers every hit can carry a line into the next turn and add spin to all of it. A
skater who cannot cover lands what she has. The research names this game's line as "tricks chained into one line,
cashed on landing, lost on a bail" (research finding 1). The bail is skating's own gamble, and makers of skating games
tuned the bail, never the chain (research finding 2, OlliOlli's "core pillar").

## 2. The rules, as a player reads them

### 2.1 A turn, in order

1. Your Block goes.
2. **What she owes, first** (the risk module's turn start). A Bailiff she has been told about comes in. At a boss, one
   Bailiff comes in for each debt she still owes, one a turn from the first turn.
3. **The line, next** (the defining module's turn start). A line that came through their turn keeps its count and its
   tricks, and its spin unwinds one half turn.
4. You draw 5 (4 while a Bailiff stands: she is winded) and have 3 energy.
5. You play cards, in any order. A trick adds its number to the line. A card that is not a trick does what it says.
6. **End the turn:** land the line on a foe, or ride on. With nothing in the line, the turn just ends.
7. Your hand is discarded, except a Long Rail while the line rides.
8. The foes act, left to right. Each hit meets the line's step first (2.4), then your Block, then your health.

### 2.2 The line

- **A trick** is a card whose words begin "+N to the line". Its number goes into the line at once. The line shows its
  count, and beside it what the landing would deal now, with spin (the forecast).
- **Kinds.** A trick is a flip, a grind, a grab, a spin, or plain. The starter's tricks are plain. A trick of the fight's
  spot's own kind adds 2 more (rails and ledges for grinds, stairs and gaps for flips, bowls and ramps for spin, floors
  for grabs: section 11.1).
- **Landing.** The line hits the foe you name for its count, times its spin (2.3). If that foe falls, what is left goes
  on to the next foe standing, left to right, each through its own Block. A Rattled foe takes half again from the
  landing that reaches it first. Then the line is empty and its spin is 0.
- **Riding.** The line stays open. Its count, its tricks and its spin carry into your next turn, and it has ridden one
  more turn (the line shows "ridden 2").
- **Closing in.** While the line rides, every hit on you is 2 more for each turn it has ridden.
- **Lingering earns nothing (L76).** A line still open when the fight is won is gone. The fight pays the same however
  long it ran.

### 2.3 Spin and the 720

- A spin trick winds half turns into the line: a 180 is one, a 360 two, a 540 three.
- **The multiplier.** A landing deals a quarter more for each half turn: 180 is ×1.25, 360 ×1.5, 540 ×1.75. At four half
  turns or more the landing is doubled again: a 720 is ×4, a 900 ×4.5.
- **Unwinding.** A riding line keeps its spin, less one half turn each time it comes through their turn. A 360 ridden
  through one turn is a 180 when the next turn starts.
- **The 720 and the gods.** A landing of 720 or more while she owes lets her oldest debt go: if its Bailiff stands, he
  walks off; if he has not come yet, he never does. The gods say the owner's line, once, to the letter and in his lower
  case: "yeah, consequences are for other people." *(2026-12-13, LN263 and LN264: the 720 is four half turns, and the
  line is the owner's, built first exactly as given; its numbers may move on evidence only, with a cause in
  `run/changes.tsv`.)*

### 2.4 The bail

- While the line rides, a hit on you that is bigger than the Block you have left is a **bail**: the line is lost, count,
  tricks, spin and all. You still take the hit.
- **Hold.** If you have a Hold, the hit takes it instead and the line stays. One Hold, one hit. Hold lasts until used.
- A bail can happen only during their turn, and only to a line you chose to ride (research Q-house-3). A line you land
  is never at risk.
- **A bail with debts open brings a Bailiff:** the gods collect when she falls. He is told at once (the screen says a
  Bailiff is coming) and comes in at her next turn.

### 2.5 Debts and the Bailiffs (the risk module, section 5)

- **Gifts.** At Act 1's stash and at every Rest the gods offer one gift, which she may take or refuse: the wrapped card
  *Dark Air* (1 energy: +8 to the line, two half turns), a heal to full, or a cracked board part (*Cracked Deck*: each
  debt you owe adds 1 to every trick; *Velvet Bushings*: 1 more energy every turn for the rest of the act). In a fight,
  the Owing push a debt on her unless she lands on them, the Oathless give her 2 more cards next turn for one, and the
  card *Ask Them* takes one for 2 energy and 2 cards.
- **A debt** is a crack in her board, shown on her plate and on the run bar, from the gift to the moment it lands or is
  let go.
- **When it lands.** At her next turn after a bail, and at the act's boss, where every debt still owed comes in, one a
  turn, from the first turn. If the room would clear first, the next owed Bailiff comes in then (at most three times a
  fight).
- **A Bailiff** has 30, 45 or 60 health and hits for 10, 14 or 18 in Acts 1, 2 and 3, both half again for every other
  debt she owes as he comes in. While a Bailiff stands she draws one card fewer. Beaten, he takes his debt with him.
- **No debt outlives the run.** The last boss brings every one still owed.

### 2.6 The end of a fight

- The fight is won when every foe is down, Bailiffs included.
- A Bailiff standing at no point is a debt still owed: it carries to the next fight.
- Hold, Stoked and spin end with the fight.

## 3. Every count the fight shows (LN172, LN174)

| Count | Where | What raises it | What spends it | What it does | What a player says of it | The decision only it asks |
|---|---|---|---|---|---|---|
| **Line** | under her feet, with the landing's forecast beside it | every trick | a landing (it hits); a bail, a polish or a heave (it is lost) | lands on a foe and carries on past him | "Everything I've done is in the air until I land it." | land now, or ride on |
| **Spin** | beside the line, in degrees, with its × | spin tricks, Wind Up, Bell-Metal Bearings | a landing; unwinds a half turn each ride | a quarter more a half turn; doubled at 720; a 720 lets a debt go | "Every 180 adds a quarter. Land a 720 and it's four times, and the gods let one go." | spend this hand on spin to finish, or keep building |
| **Ridden** | a small number on the line | riding through their turn | a landing or a bail | their hits are 2 more for each | "The longer I hold it, the harder they hit." | one more turn, or land |
| **Hold** | a chip on her plate | grabs; Slate Grip Tape | a hit that would bail the line | keeps the line through that hit | "A grab keeps my line when a hit gets through." | ride into a hit Block can't cover |
| **Debts** | cracks on her plate and on the run bar | the gods' gifts; Ask Them; the Owing; the Oathless | a bail (a Bailiff comes); the boss (they all come); a 720 (one goes) | each is a Bailiff | "Every crack is a Bailiff the next time I fall, and all of them at the boss." | take the gift; ride or land while owing |
| **Stoked** | a chip on her plate | Pump | the fight's end | every trick adds 1 more | "Every trick's worth one more now." | energy now for later |
| **Health, Block, energy, coin** | as the shell draws them | as the reference | as the reference | as the reference | | |
| **Foe: Rattled, Slowed** | chips under the foe | Pressure Flip; Carve | the landing that reaches it; its turn | half again from a landing; its hits a quarter less this turn | | |
| **Hers: Grabbed, Roped, Winded** | chips on her plate | the Greedyguts; the Attendants; a Bailiff standing | landing on the grabber; her turn's end; the Bailiff beaten | can't ride, lands only on him; grinds add nothing; one card fewer | | |

**Two counts, two jobs.** The line is a sum and spin a multiplier: the line asks whether to land, spin asks whether
this hand finishes. Block is an amount that stops health and line alike; Hold stops one hit of any size from bailing
the line and stops no health. Ridden is the risk inside a fight; debts are the risk across the run. No count pays only
at one far number: spin pays at every half turn and doubles at the fourth.

## 4. No safe place to wait, and no fight a person cannot leave (LN180, LN154)

- **What waiting costs.** The state that stops their threat without ending the fight is a line ridden under full cover.
  Holding it costs more each turn: every hit grows by 2 for each turn ridden on top of each foe's own growth (1 a time
  it acts, no count shown and no turn named, L75), spin unwinds, the Attendants polish tricks off it, the Licensed charge
  for it and the Huntsman hits a big one. Two waiters were read, each for the harness's `wait.turns` turns and then the
  searching player (section 14.6): one that only covers, and one that builds and rides but never lands. Both lose more
  health a waited turn than the plain player, by more than `wait.cost`, in the middle fight of every plain and hard tier
  on both seed pools: 3.6 to 13.0 health a turn. Boss cells read 0 to 6.0 in the middle fight, and 0 where both
  players mostly lose the fight.
- **No state undoes her work every turn without an answer she holds.** Grabbed forbids riding, never landing, and ends
  when she lands on the grabber. Roped lasts one turn and stops grinds only. A polish or a heave takes tricks off a
  riding line only: a landed line is safe. The Huntsman's net falls only on a riding line of 25 or more: land under it.
  The Forewarned hide only from a riding line: land, and the next turn shows them. The lord's sand takes 6 from the
  next landing, 12 at most. A Bailiff can be beaten or let go. No fight of the 1,350 in the players reading timed out (810 dev, 540 confirm).

## 5. The risk module: debts (L62)

- **What it keeps.** Run state: the debts owed. Fight state: the Bailiffs told and not yet in, and the bail count it has
  last read.
- **What it reads.** The defining module's public count of bails (the line's `bails`, which never falls) at its turn
  start, and the defining module's landing event at the turn's end, whose spin it reads (`heard`): a landing of four
  half turns is a 720.
- **What it writes.** Its own state; enemies, through core's verbs (`addEnemy` for a Bailiff, `defeatEnemies` as fled
  for one let go); its own `draw` (one fewer while a Bailiff stands); and the run, between fights, through its `hub`
  (the gift and the debt).
- **What it never writes.** Anything of the line: its count, tricks, spin, ridden, Hold or bails. A 720 lets a debt go
  without touching the line, and a Bailiff's hit reaches the line only through the chassis's hit, meeting the line's
  step before Block as any foe's does (X4 contract, "its bill lands through chassis paths").
- **Its relics (B1.4-risk-relics):** *Cracked Deck* (a gift: each debt you owe adds 1 to every trick) raises the
  upside; *Bailiff's Receipt* (Bailiffs come in at half health) softens the cost.
- **How it differs from the yard's three earlier risks.** Drunk is a drink now and its cost next turn; the noise is an
  arrival told by what you dug; the dare is a bet that gives nothing until it is won. The gods give first, collect when
  she falls or at the boss, and let a debt go for a trick she lands, not a bet she names (research finding 4; binds
  house-40).

## 6. Growth systems that multiply (L9)

| System | Between fights | What it raises |
|---|---|---|
| **The deck** | a card after every fight; the Shop | tricks a turn, and the kinds in the line that scalers read |
| **Upgrades** | the Rest's other half: fix the board | the number a trick adds (+3), or a scaler's step (+1), or a cover card's Block (+3) |
| **Board parts** | a hard fight, a boss, a Stash, the Shop | cover (turns a line can hold), spin, Hold, a bail softened, a first trick lifted |
| **The gods' gifts** | the stash, every Rest | energy (tricks a turn), spin (*Dark Air*), every trick (*Cracked Deck*), health; each a debt |

A landing is about (tricks a turn × number a trick) × turns the line holds × the spin multiplier. The deck raises the
first factor and the kinds the scalers read, upgrades the second, board parts the third and fourth, and gifts all four
at a price. A 720 on a line of 21 lands 84; the same line at 180 lands 26.

## 7. Archetypes and their routes (L25, P1, LN137, B5.24-routes)

### 7.1 The five routes

Each route names its scaler (what grows with a count the game keeps) and what the player arranges to feed it. None
reaches its height alone or beside any cards: section 14.3 reads each three ways.

| Route | Scaler, and the count it reads | What the player arranges | Its height, once arranged | Its own steep cost (P1) | Decisions late in a run (LN137) |
|---|---|---|---|---|---|
| **The Long Line** | *Long Rail*: +3, and 6 more for each grind in the line; stays in the hand while the line rides | grinds (their Block is the cover that lets the line ride), Hold, *Organ-Pipe Trucks* | two or three Long Rails held through a three-turn line of five grinds: +33 each, a landing over 100 | one bail loses three turns of work; their hits grow every turn it rides | land before the Huntsman's net, under the Attendants' polish, before a boss's heave |
| **The 720** | the spin multiplier: a quarter a half turn, doubled at four | several spin cards, *Wind Up*, *Bell-Metal Bearings*, and *Scout the Spot* to find them in one hand | a 720 every second turn on a line built while riding: ×4 | spin cards are small alone; a riding line unwinds; a spinning line still bails | spin now, or ride one more turn and lose a half turn; which debt a 720 should let go |
| **The Quick Line** | *Tre Flip*: +3, and 6 more for each flip in the line | many cheap flips, draw, *Flip Session*, Rattle | a hand of flips landed every turn: a Tre Flip after four flips adds 27, twice that under Flip Session | no cover: it lands every turn and takes every hit; the Unbending's Block eats small landings | which foe to Rattle and land on; when to ride one turn past a Block turn |
| **The Dark Line** | *Owe It*: +3, and 3 more for each debt you owe | gifts and *Ask Them* for debts; spin to let them go | five debts and a Cracked Deck: every trick +5, Owe It +18 | every bail brings a Bailiff, half again for each other debt; the boss brings them all | take one more gift or not; which debt to let go; whether to ride at all while owing |
| **The Held Line** | *Method Air*: +4, and 4 more for each Hold you have | grabs (*Stalefish*, *Indy*, *Melon*), *Slate Grip Tape* | Method Air at four Hold: +20, and the line rides through anything once | grabs are small tricks; Hold spent on a bail is spent | spend Hold to keep a line, or keep it for Method Air |

The routes multiply each other without a word on a card saying so (LN238): a Long Line is the base a 720 doubles; the
Held Line lets either ride through a hit Block cannot cover; the Dark Line's gifts hand the 720 its spin (*Dark Air*)
and its energy (*Velvet Bushings*); *Late Flip* (+5 while the line is spinning) joins the Quick Line to the 720;
*Everybody Falls* (+10 more if her line has bailed this fight) pays a line that took the risk and lost.

### 7.2 What the simulation read

The route reading is section 14.3. With partners, every route clears the growth line on the dev seeds (2.51 to 7.06);
on the confirm seeds the Quick Line reads 2.35, under it. Alone (the starter and the scaler, up to three copies) none
reaches 1.7. Among 48 random hands of three from the pool, no scaler clears more than 1 of 48 on dev and 2 of 48 on
confirm, and no hand clears without a scaler.

Each finding below is a theory, tested (LN85, LN86).

- **The Quick Line sits at the line** (2.51 dev, 2.35 confirm). Theory: it has no cover, so in the stress fights it
  lands every turn into each foe's Block and never rides past a Block turn; and three energy caps it at three flips
  without *Heelflip*. Test: Tre Flip at 7 a flip, or a cheap flip that draws.
- **The Dark Line reads far above the others** (7.06, 5.86). Theory: its cost is the Bailiffs, and the stress fights
  hold no boss and give her ten times her health, so the debts never bite there. In whole runs a deck that takes every
  gift dies in Act 1 two times in three (14.4). Test: read the route in runs, not in the stress fights.

### 7.3 Board parts (L21, L28, LN139)

Board parts are made from what the places are made of (section 11.2). Their names are the places'.

| Part | Rarity | Does | Row |
|---|---|---|---|
| *Bell-Metal Bearings* | common | your first spin trick each turn turns a half turn more | spin: makes |
| *Slate Grip Tape* | common | start each fight with 1 Hold | the line: makes Hold |
| *Organ-Pipe Trucks* | common | grinds give 2 more Block | the line: cover |
| *Shrine Nose* | common | your first trick each turn adds 3 more | the line |
| *Trench Wheels* | uncommon | your first trick each turn adds 2 more while your line is riding | the line: pays riding |
| *Brass Kicktail* | uncommon | every half turn you spin gives 1 Block | spin: converts |
| *Patchwork Deck* | uncommon | a landing with four kinds of trick in it deals a quarter more | L28: pays for variety |
| *Wire Pads* | uncommon | a bail keeps a third of the line | softens the bail |
| *Bailiff's Receipt* | uncommon | a Bailiff comes in at half health | B1.4: softens the debt |
| *Plinth Bearings* | rare | a riding line's spin does not unwind | **L21: removes a constraint**, so a spin deck goes all in on long spinning lines |
| *Cracked Deck* | the gods' | each debt you owe adds 1 to every trick | B1.4: raises the debt's upside |
| *Velvet Bushings* | the gods' | 1 more energy every turn, for the rest of the act | the gods' energy, for a debt |

**L28.** The parts push one kind each (*Bearings* spin, *Trucks* grinds, *Grip Tape* grabs), and *Mixtape* (+2 for each
kind of trick in the line) and *Patchwork Deck* pay for a line of many kinds. **LN139.** *Shrine Nose* lifts every deck's
first trick and keeps no place, so it is +3 once a turn, small. *Pump* lifts every trick by 1 for the fight, and keeps a
card's place and a turn's energy. *Cracked Deck* lifts every trick, and is paid for in debts.

### 7.4 Buffs and debuffs, each made and read (L27)

| State | On | Made by | Read by |
|---|---|---|---|
| Hold | her | Indy, Melon, Stalefish, Slate Grip Tape | a hit that would bail; Method Air |
| Stoked | her | Pump | every trick's number |
| Rattled | a foe | Pressure Flip | the landing that reaches it first (half again) |
| Slowed | a foe | Carve | its hits this turn (a quarter less) |
| Grabbed | her | the Greedyguts, the Cook | the end-turn menu: land on him only, never ride |
| Roped | her | the Attendants | grinds add nothing this turn |
| Winded | her | a Bailiff standing | her draw (one fewer) |
| Debt | her run | gifts, Ask Them, the Owing, the Oathless | Owe It; Cracked Deck; a bail; the boss; a 720 |

### 7.5 Deck manipulation twice is better than once (L26)

*Scout the Spot* (0 energy): look at the top three cards of your draw pile and take the best; if you have scouted
already this turn, take all three. The 720 needs four half turns in one line, and a riding line unwinds, so a spin deck
wants its spin cards in one hand: two Scouts in a turn find them where one rarely does. *Long Rail* stays in the hand
while the line rides, so a rail drawn early waits for the grinds. *Melon* and *Crooked Grind* draw.

### 7.6 Snowballing (L133)

Inside a fight a ridden line snowballs: each turn adds its tricks, and spin multiplies all of them at the landing.
Across a run the four systems multiply (section 6). The bail, closing in and the unwinding spin are the steep costs of
the snowball (P1), and none of them is averaged into it.

## 8. Hidden intent and its answer (B5.23-hidden)

One party hides its intent. **The Forewarned** watch a skater who is still: their intents are hidden on a turn her line
rode into. Her answer is visible and hers to choose: land the turn before, and the next turn shows them. Their plate
shows a closed eye while it is hidden, and its tooltip says why. The share of Forewarned turns hidden, and how often a
player lands to see them, are T5's to measure on the pack (B5.23-hidden asks that both be measured).

## 9. The cards

33 card kinds: the starter's 3 and a sample pool of 30, and one card the gods give. Draft numbers. "Line" is the
number a trick adds; an upgrade adds 3 to it, 3 Block to a cover card, or 1 to a scaler's step.

| Card | Rarity | Energy | Kind | Words | Core |
|---|---|---|---|---|---|
| **Ollie** ×5 | starter | 1 | plain | +6 to the line | line (bears) |
| **Brace** ×4 | starter | 1 | — | 5 Block | |
| **Boneless** ×1 | starter | 1 | plain | +4 to the line. 4 Block | line (bears) |
| Kickflip | common | 1 | flip | +7 to the line | line (bears) |
| Heelflip | common | 0 | flip | +3 to the line | line (bears) |
| Pressure Flip | common | 1 | flip | +5 to the line. Rattle a foe | line (bears) |
| Tre Flip | uncommon | 1 | flip | +3 to the line, and 6 more for each flip in it | line: pays |
| Late Flip | uncommon | 1 | flip | +4 to the line; 5 more if it is spinning | spin: pays |
| Flip Session | rare | 1 | — | This turn, every flip adds its number twice | line: multiplies |
| 50-50 | common | 1 | grind | +4 to the line. 4 Block | line (bears) |
| Boardslide | common | 1 | grind | +3 to the line. 6 Block | line (bears) |
| Nosegrind | common | 2 | grind | +6 to the line. 8 Block | line (bears) |
| Long Rail | uncommon | 1 | grind | +3 to the line, and 6 more for each grind in it. Stays in your hand while your line rides | line: pays |
| Crooked Grind | uncommon | 1 | grind | +4 to the line. If it has ridden, draw 1 | line: pays |
| Lockdown | uncommon | 1 | — | 11 Block | (cover) |
| Indy | common | 1 | grab | +4 to the line. 1 Hold | line: makes Hold |
| Melon | common | 1 | grab | +3 to the line. 1 Hold. Draw 1 | line: makes Hold |
| Stalefish | uncommon | 1 | grab | +2 to the line. 2 Hold | line: makes Hold |
| Method Air | uncommon | 2 | grab | +4 to the line, and 4 more for each Hold you have | line: pays |
| Frontside 180 | common | 1 | spin | +3 to the line. A half turn | spin: makes |
| Kick Turn | common | 1 | spin | +3 to the line. A half turn. 3 Block | spin: makes |
| 360 | uncommon | 2 | spin | +4 to the line. Two half turns | spin: makes |
| Wind Up | uncommon | 0 | — | Your next spin trick this turn turns a half turn more | spin: multiplies |
| 540 | rare | 2 | spin | +5 to the line. Three half turns | spin: makes |
| Owe It | uncommon | 1 | plain | +3 to the line, and 3 more for each debt you owe | debts: pays |
| Ask Them | uncommon | 0 | — | You owe one more debt. Gain 2 energy. Draw 2 | debts: makes |
| Everybody Falls | rare | 2 | plain | +10 to the line; 10 more if your line has bailed this fight | line: pays |
| Scout the Spot | common | 0 | — | Look at the top 3 of your draw pile, take the best. If you scouted already this turn, take all 3 | (L26) |
| Mixtape | uncommon | 1 | plain | +2 to the line, and 2 more for each kind of trick in it | line: pays (L28) |
| Pump | uncommon | 1 | — | Stoked: every trick adds 1 more, this fight | |
| Bail Out | common | 0 | — | Take half the line out as Block | line: converts |
| Drop In | uncommon | 1 | — | Land the line now on a foe, spin and all, and start a new one | line: cashes in |
| Carve | common | 1 | plain | +4 to the line. Slow a foe | line (bears) |
| *Dark Air* | the gods' gift | 1 | spin | +8 to the line. Two half turns | spin: makes |

**LN77.** The starter is five plain tricks, four Blocks and one Boneless, which any deck could hold, and has no kind,
no spin and no Hold, so every card taken outdoes the cards it sits among. A larger deck's cost is lessened by
*Scout the Spot* (finds the card the turn needs) and by *Long Rail* waiting in the hand. **LN297.** No scaler counts
what a deck starts with: flips, grinds, Hold, debts, kinds and spin are all things the starter has none of, so a
scaler pays only for cards the deck went out of its way to take. **LN141.** A grind's Block protects her and lets the
line ride, and grinds are also what Long Rail counts, so a grind both covers and feeds the rail; *Brass Kicktail* turns
spin into Block. Both pay twice for one play, and section 18 keeps them under measure.

### 9.1 The core mechanics' shares (LN177)

Counted by section 4 of `docs/yard/research/reference-mechanic-share.md`: strict is makes or pays; wide adds the cards
that bear it or lean on it. Of 33 card kinds (starter kinds once; the gods' card apart) and 12 parts.

| Mechanic | Strict cards | Wide cards | Parts acting on it (own, makes or pays) | Floors (section 8) |
|---|---|---|---|---|
| **The line** | 13 (39.4%): Tre Flip, Late Flip, Flip Session, Long Rail, Crooked Grind, Indy, Melon, Stalefish, Method Air, Mixtape, Everybody Falls, Bail Out, Drop In | 27 (81.8%): every trick bears it | 6: Slate Grip Tape (makes), Trench Wheels (pays), Organ-Pipe Trucks, Wire Pads, Shrine Nose, Patchwork Deck | met |
| **Spin** | 6 (18.2%): Frontside 180, Kick Turn, 360, 540, Wind Up, Late Flip (and *Dark Air*) | 8 (24.2%): with Scout the Spot and Drop In | 4: Bell-Metal Bearings (makes), Plinth Bearings (pays), Brass Kicktail (converts), Velvet Bushings (leans) | met |
| **Both, a card once** | 18 (54.5%) | 29 (87.9%) | | met (14.7% and 24%) |
| Debts (the risk module) | 2 (6.1%): Ask Them, Owe It | 3 (9.1%): with Everybody Falls | 3: Cracked Deck, Bailiff's Receipt, Velvet Bushings | not a core mechanic; under the floors if a later stage names it one |

**Each core mechanic in all its shapes.** The line: makers of different shapes (flat, with Block, with Hold, free,
with draw), payers (Tre Flip, Long Rail, Method Air, Mixtape, Everybody Falls), a multiplier (Flip Session), a converter
(Bail Out), a cash-in (Drop In). Spin: makers (one, two, three half turns; with Block; the gods' free-standing two),
a multiplier (Wind Up, Bearings), a payer (Late Flip), a converter (Kicktail), and its cash-in, the 720, which turns
spin into a debt let go.

## 10. The example fight

Section 10 is the simulation's searching player, seed 2001 (`example2.py`): a deck of the starter, 360, Frontside 180,
Kick Turn, Wind Up, Long Rail, 50-50, Stalefish and the gods' *Dark Air*, with Slate Grip Tape, owing one debt, at Act 1's
boss, the Pay Wagon (120 health; it armours, fires its cannon, loads its strongbox with her coin, and calls troopers
one at a time).

1. **The boss brings what she owes.** She owes one debt, so a Bailiff (30 health, hits 10) comes in with the wagon.
   With him standing she draws 4. Hand: Ollie, Frontside 180, Ollie, 50-50. The wagon will armour (no hit). She plays
   50-50 (+4), Ollie (+6), Frontside 180 (+3, a half turn): line 13 at ×1.25. She lands it on the wagon before its
   armour goes up: 16. Her Hold is 1 from the tape. The Bailiff hits; health 64.
2. **The 720.** Wagon 104 behind 16 armour; it will fire its cannon. Hand: 360, Boneless, Kick Turn, *Dark Air*. She
   plays *Dark Air* (+8, two half turns) and 360 (+4, two more): line 12, spin 720, ×4. She lands on the wagon: 48,
   of which 32 gets past the armour. **The gods let her debt go: "yeah, consequences are for other people."** The
   Bailiff walks off. The cannon hits; health 53.
3. Hand: Stalefish, Ollie, Wind Up, Brace, Ollie; the wagon will load its box. Stalefish (+2, 2 Hold), Brace, Ollie:
   line 8, landed for 8. Health 51.
4. **Riding.** The wagon will call a trooper (no hit). Hand: Long Rail, Brace ×3, Ollie. She plays Ollie and two
   Braces and **rides** with 6 in the line. Long Rail stays in her hand.
5. **Riding through the cannon.** Hand: Long Rail, 360, Ollie, Kick Turn, Ollie, Brace. She plays 360 and Kick Turn:
   line 13, spin 540, and rides again. The cannon and the trooper both get past her Block, and **both of her Hold keep
   the line**; the hits, grown 2 each for the ridden turn, take her to 23.
6. **The second 720.** Her spin unwound to 360. Hand: Long Rail, *Dark Air*, Boneless, Brace, Frontside 180, Brace. She
   plays *Dark Air*: line 21, spin 720, ×4. She lands on the wagon for 84: it falls with 64, and the 20 left carry on
   to the trooper and fell him too. Won, with 23 health.

The fight shows the turn's two choices every turn: what goes in the line and what covers it, and whether to land or
ride. Turn 5 is the trade the game is built on: she paid 28 health to keep a 540 that turned into a 720 the next turn.

## 11. The world around the line

### 11.1 The built things of a fight (the story's section 12)

Every fight is a session at a spot, named and drawn by its spot's shape on the zine's page (the story's 6.1). The
spot's built things have a place in the mechanic three ways.

- **The spot's own kind.** A trick of the spot's kind adds 2 more: rails and ledges (the shrine's rail, the nave's
  benches, the stoppered rails of the dome) for grinds; stairs and gaps (the Holy Stair, the flyover's broken end) for
  flips; bowls and ramps (craters, trench walls, the bell ramp, the Deep End) for spin; floors (black marble, the
  pool floor) for grabs. A deck built for air goes looking for bowls (L23); the page shows the shape before the stop is
  chosen (ask `T2-party-mark`).
- **The spot's optional trick is a count of the line**, done in the fight and paid at once, as the story lists
  (B5.14-optional-list): *The Holy Stair*, land a line of five tricks; *The Wrights' Shrine*, three grinds in one line;
  *Wanted*, ride a line through two of their turns; *The Bell Tower*, four tricks in one turn; *The Walking Cathedral*,
  land 40 or more; *The Nave*, land a line that rode two turns; *The Long Trench*, ride three turns; *The Crater*, land
  at 360 or more; *The Floating Man*, land at 540 or more; *The Field Kitchen*, one landing fells two foes; *The
  Flyover*, land 30 or more; *The Plaza*, four grinds in one line; *The Ditch*, ride two turns; *The Stairs of Old*,
  six tricks in one line.
- **What foes do to the built things.** The Attendants rope the ledges and rails (Roped: grinds add nothing) and fit
  stoppers and polish (a riding line loses its last tricks). The Teeming eat the ground (more of them come, one at a
  time). The organ pipes of the walking cathedral hit three times (many hits test Block). The Pay Wagon's strongbox
  fills with her coin, and its cannon reads what is in it. The Cook's pot takes a grabbed skater. The pool floor heaves
  (a riding line loses two tricks) and the lord's sand comes in (the next landing deals 6 less).

### 11.2 What is made from what was found

Board parts take the names of the places they came from, and are made of what those places are made of (the story's
section 12): the city's brass, slate, iron and bell-metal (*Bell-Metal Bearings*, *Slate Grip Tape*, *Organ-Pipe
Trucks*, *Brass Kicktail*, *Shrine Nose*); the front's wire, scrap and concrete (*Wire Pads*, *Trench Wheels*, a deck
patched from four places in *Patchwork Deck*); the dome's silver and velvet rope (*Plinth Bearings*, *Bailiff's
Receipt*). The gods' parts are cracked: *Cracked Deck*, *Velvet Bushings*. Her board in every picture shows its parts
and its cracks (the story's 6.6).

### 11.3 The parties, and what each asks of the line (LN259 to LN261, LN269, LN273)

Every party's turn threatens health, Block or the line (LN74, `content.boss-threatens`), and each asks something of the
line its own way. The want is the story's; the act is this draft's.

| Party | Its want (story) | What it does in a fight | What it asks of the line |
|---|---|---|---|
| The Levy | her loot | many weak bodies; a hit that gets past Block takes coin | land big: a landing carries on through them; cover, to keep the coin |
| The Provosts | an example | the whistle: if her line bails this turn, 8 more | ride only under full cover |
| The Sisters of the Stair | her back up the stair | penance: hits 1 more for each trick she played last turn | few big tricks over many small |
| The Wrights | her wheels | seize a trick from her discard pile until that Wright falls; mend each other | fell the one who holds it |
| The Unbending | her standing still | armour on one turn, a hammer on the next, a turn spent turning | land before the armour, ride over it |
| The Attendants | her off the exhibit | polish (a riding line loses tricks), rope (no grinds) | land before the polish; another kind on a roped turn |
| The Greedyguts | to eat her | grab (no riding; land only on him), bite (mends itself) | land on the grabber |
| The Teeming | the ground under her | many small hits; one more comes in, one at a time | carry a landing through the swarm |
| The Owing | her as one of them | push a debt on her unless she lands on them | land on the Owing |
| The Licensed | her loot, licensed | charge 8 coin for every turn her line rides | land each turn, or pay |
| The Huntsman | the fastest thing left | his net falls (20) on a riding line of 25 or more | stay under his mark, or cover it |
| The Mummers | her to fall on cue | the cue: a hit that bails a riding line through Block; only Hold saves it | Hold, or land |
| The Oathless | her signed up | offer a debt for 2 more cards next turn; hit hard | ride a big line past them, or refuse |
| The Forewarned | her turned back | hidden while her line rides; blind her (a card fewer) | land to see them |
| The Bailiffs | what she owes | come in for debts; she is winded while one stands | a 720, or beat them |

**The bosses (LN74).** Each threatens from its first turns and ramps; a very strong deck may still fell one on its
first turn, which is rare and welcome.

- **The Pay Wagon** (Colonel Grimshaw, Act 1): armours (16), fires its cannon (8, then more each round, and 1 more for
  every 5 coin in the strongbox), loads the strongbox with her coin, calls a trooper, fires again. Its cannon is its
  threat on health: a boss that took only coin would read idle (the open ask `T1-threat-loot`).
- **Gristle the Cook** (Act 2): grabs her, then the pot (22 to a grabbed skater, 8 otherwise), the glowing cleaver (10,
  4 more each time), a bite that mends him 12. Landing on him breaks the grab before the pot.
- **Lord Alabaster** (Act 3): the floor heaves (9; a riding line loses two tricks), the sand comes in (6 off her next
  landing), an Attendant comes in, "Off the floor, please" (16). Nothing about the sand is timed: it comes on his turn
  as any act does.

### 11.4 Between fights: the zine's page (B5.14-office, `MapRules`)

The run's acts are crossed on a double page of the zine with branching roads (the story's 6.1 to 6.3). This draft's
`MapRules`:

- **Kinds of stop.** *Fight* (`fight`, normal, named: its party and its spot are on the page, L23); *Hard fight*
  (`fight`, elite, named); *Stash* (`prize`: one board part, and at Act 1's first home the gods' first offer); *Rest*
  (`either` rest or study: heal a third of her health, or fix the board, one card up; the gods make their offer here,
  as the risk module's `hub`); *Shop* (`fence`: Wheels's cart, tricks, parts and cans for coin, and a trick taken off
  her hands); and the boss, the core's `last`.
- **Rows and widths.** 11 rows before the boss, 2 to 4 stops a row. Story row 1 (the first fight) is the map's row 0;
  story row 11 (the row of Rests) is row 10.
- **Spacing.** First row: plain fights only. The row before the boss: Rests only. Never twice in a row along a road:
  hard fights, Rests, Shops, Stashes. From: Stash row 1, Shop and Rest row 2, hard fights row 3. Counts an act: 2 to 3
  hard fights, each reached by at least 2 roads; 1 to 2 Shops; 1 to 2 Stashes; at least 2 Rests besides row 10.
- **Scenes on rows.** Home as the run comes to row 1 (the story's row 1.5), the midpoint at row 5 (row 6), the late
  scene at row 9 (row 10), each crossed by every road (`scenes`). The six follow-ups are `follows`, dealt as entered.
- **A harder fight pays more.** A plain fight pays coin and a card. A hard fight pays twice the coin, a card at elite
  odds and a board part. A boss pays a card leaning rare, a part, and the act's heal.
- **Services are scarce and the same in every act.** A Rest or a Shop is a stop in place of a fight. The gods' offer
  stands only where she rests (and at the first stash), so taking it costs a stop too.

## 12. The contract with the engine (DESIGN 6.1, `docs/yard/harness/X4-contract.md`)

### 12.1 `line`, the defining module

| Member | What it is here |
|---|---|
| `role`, `secondWay` | defining; false: a fight is won by clearing the room |
| `writes` | `line`; core's `dealHit` on foes (the landing and its carry), no chassis count |
| `init` | fight state: count, tricks (number and kind each), spin, ridden, Hold (1 with Slate Grip Tape), Stoked, bails, sand, Grabbed, Roped |
| `hooks.turnStart` | a line that came through their turn: spin unwinds one half turn (none with Plinth Bearings); Roped ends |
| `hooks.turnEnd(payload)` | `land:<foe>`: the hit and its carry, the 720 event; `ride`: the line opens, ridden +1, Long Rails kept (see 12.3) |
| `endTurn` | `menu`: `land:<foe>` for each foe that can be landed on (only the grabber while Grabbed), `ride` (not while Grabbed); `none`: the turn's end with an empty line; `problem`: "You can't ride while he has hold of you"; `name` and `read`: "Land on Trooper 2", "Ride on"; `forecast`: the landing's hit and what carries on; `search.seeds`: the menu, with no `grow` (the payload has no order) |
| `beforeBlock(hit)` | while the line rides and the hit is bigger than her Block left (or carries the cue flag): Hold −1, or the bail; returns the hit unchanged |
| `cardOp` | a trick's `{ op: "mech", id: "line", ev: "trick", n }`, with `n` as `{ base, per, of }` where a scaler reads a count; `target` for Pressure Flip, Carve and Drop In; Bail Out, Drop In, Wind Up, Flip Session, Pump |
| `canPlay` | Drop In and Bail Out need a line |
| `enemyOp` | polish (`n` tricks off a riding line), rope, grab, cue, whistle, mark (the Huntsman's 25), fee (the Licensed's coin through `gainGold`), heave, sand |
| `hitWords` | cue: "bails a riding line through Block"; mark: "hits 20 if your riding line is 25 or more" |
| `intentHidden` | the Forewarned, on a turn the line rode into |
| `value` | the open line at its landing next turn, with the spin it keeps and what the next hand likely adds; rails held; Hold at 2; Stoked at 3 (section 14.1) |
| `progress` | the share of the fight's foe health landings have taken; never falls |
| `cardText`, `scales` | each trick's words; Tre Flip "flips in the line", Long Rail "grinds in the line", Method Air "Hold", Mixtape "kinds of trick in the line", Late Flip "spin in the line", each spin card "the line's count" |
| `observe`, `narrate`, `tell` | "Lands for 84 (line 21 ×4, a 720)"; "Rides on with 13 in the line, spin 540"; "Bail: the line of 40 is lost" |

### 12.2 `debt`, the risk module

| Member | What it is here |
|---|---|
| `role`, `writes` | risk; `debt` only, and enemies through `addEnemy` and `defeatEnemies` |
| `run` | `init`: no debts; `close`: a Bailiff beaten took his debt; `carried`: "debts: 2" |
| `hub` | at a Rest and at Act 1's first stash: "Take the wrapped one", priced "a debt", `gives` the card, the heal or the part |
| `init` | at a boss, every owed debt is queued |
| `hooks.turnStart` | a bail read since its last look (the line's `bails`) brings one Bailiff; at a boss one a turn while any is queued |
| `hooks.turnEnd(heard)` | a landing of four half turns while she owes lets the oldest debt go (`defeatEnemies` fled for a standing Bailiff) |
| `draw` | one fewer while a Bailiff stands |
| `cleared` | `most` 3: the next told or queued Bailiff comes in as the room would clear |
| `coming` | Bailiffs told and not yet in |
| `enemyOp`, `cardOp` | the Owing's share, the Oathless's offer (2 more cards next turn), Ask Them |
| `value` | each debt at what its Bailiff would cost, negative |

### 12.3 The gate's three parts

1. **The contract fits.** Every piece is a member above. Four pieces need a core change, each S, for T4 to ask:
   - **Long Rail stays in the hand while the line rides.** No member keeps a card in the hand at the turn's end.
   - **The gods' offer only at a Rest and the first stash.** `hub.menu` must read the stop the run is on.
   - **A fight's optional trick filled by a module.** Today's optional step takes only the first game's symbols goal.
   - **Coin taken as a threat.** This is the open ask `T1-threat-loot`.
2. **Three or more growth systems (L9).** Four, section 6: the deck, upgrades, board parts, the gods' gifts.
3. **The risk module writes none of the defining module's state (L62).** Section 5: `debt` reads the line's bail count
   and its landing event, and writes only its own state, enemies and its draw; every member the engine calls runs under
   the engine's comparison of `line`'s state, and `writes` names only `debt`. The simulation holds the same guard
   (`l62.py`): over 40 whole runs that took every gift, 7,108 risk steps (a Bailiff brought in, a debt let go, a room
   held) ran under a comparison of the line's count, tricks, spin, ridden, Hold, Stoked, bails and marks, and none wrote
   them.

## 13. What it costs to build (`engine-costs.md` section 3)

| Kind | This draft | Size |
|---|---|---|
| K1 the line | a module count grown by each trick's `mech`, cashed at `turnEnd`; `value` prices it open | module S, client S (the line chip and its forecast) |
| K2 the bail | `beforeBlock` and Hold | module S |
| K3 spin | a module count, read at 4 in `tuning` with the dated comment | module S, client S (degrees and ×) |
| K4 debts | run state, `hub`, Bailiffs through `addEnemy`, `cleared` at bosses | module M |
| K5 the 720 lets one go | the risk module hears the landing's event | module S |
| K6 fifteen parties | the story's count; content and art | L (the story's choice, section 5.3) |
| K7 coin taken | `gainGold` with a negative delta from an `enemyOp` | module S, and ask `T1-threat-loot` |
| K8 grab | Grabbed narrows the end-turn menu | module S |
| K9 ground | not built as places: the Attendants' polish and rope and the lord's heave and sand are module enemy ops | module S |
| K10 pursuit | none: the pursuers act on the line, not on a gap | none |
| K11 sessions | each spot's optional trick as a count of the line | core S (ask), content |
| K12 the pilot | the payload menu is the foes plus one; the plays are the chassis's tree; the simulation's search met about 40 leaves a turn | read at A2 |

**In all:** two modules of about 1,200 lines between them (the line about 600, debts about 400, the enemy ops about
200), a client of S to M (the line, spin, Hold and debt chips, the land and ride names, Grabbed and Roped), and four core
asks of S each (12.3). No large core change.

## 14. The simulation

### 14.1 What it plays

`sim.py`: the rules of section 2, the 33 card kinds and *Dark Air* of section 9, 27 foes in 37 cases (Act 1: 11 plain,
3 hard, the boss; Act 2: 9, 2, the boss; Act 3: 8, 1, the boss), the 12 parts, three players and whole runs. Whole runs
walk a fixed road an act (plain, plain, stash, plain, plain, Rest, hard, plain, Shop, plain, Rest, boss) and draft by the
route drafter, which leans to one kind as a person drafts and passes on a weak offer. It leaves out upgrades in single
fights, cans, the spot's optional tricks and the map's choices.

**The players.** **Random:** random plays and targets, stopping by chance, a random end of the turn. **Greedy:** one
play at a time, each scored by its best end of the turn, stopping when nothing helps. **Searching:** a beam of 5 over the
turn's plays, each node scored by its best end of the turn: the end on a copy, their turn, and the leaf. The leaf prices
health, foe health at 0.6, the open line at what it would land next turn (with the spin it keeps after unwinding and the
spin and tricks the next hand likely adds), rails held, Hold, Stoked, debts owed and told, coin, and the next threat. A
draw in a copy comes from a shuffled copy of the draw pile, so the search sees no hidden card. Hidden intents are read as
the foe's mean hit.

**It spends its energy and makes the plain plays (LN90, LN315).** On every turn where a landing would win the fight, it
landed it: 224 of 224 on dev, 152 of 152 on confirm. A turn ended with energy left and a trick it could play, the
landing not winning, on 3.6% of turns on dev (71 of 1,975) and 3.7% on confirm (47 of 1,273). It plays a set-up before
what it lifts: Wind Up before a spin trick 7 times and after none (confirm 4 and 0), Pump before a trick 52 times and
after 5 (30 and 2).

| Act, tier (dev 30, confirm 20 a cell) | Random wins | Greedy wins | Searching wins | Searching: health left (median) | Searching: share of ends that ride |
|---|---|---|---|---|---|
| 1, plain | 7 / 6 | 30 / 20 | 30 / 20 | 62 / 64 | 8% / 10% |
| 1, hard | 4 / 4 | 18 / 16 | 25 / 18 | 57.5 / 60 | 4% / 5% |
| 1, the Pay Wagon | 0 / 0 | 13 / 7 | 23 / 16 | 14 / 25.5 | 11% / 16% |
| 2, plain | 7 / 4 | 30 / 20 | 30 / 20 | 60.5 / 60 | 10% / 12% |
| 2, hard | 0 / 0 | 28 / 20 | 30 / 20 | 47 / 52 | 7% / 5% |
| 2, Gristle the Cook | 0 / 0 | 10 / 9 | 18 / 14 | 7 / 11.5 | 12% / 11% |
| 3, plain | 2 / 4 | 30 / 16 | 30 / 19 | 43 / 39 | 4% / 3% |
| 3, hard | 0 / 1 | 25 / 15 | 29 / 20 | 23.5 / 30 | 13% / 13% |
| 3, Lord Alabaster | 0 / 0 | 8 / 3 | 9 / 5 | 0 / 0 | 22% / 21% |

Decks for an act's fights are the starter drafted to 13, 17 and 21 cards with the act's upgrades and parts. The three
players spread on every tier: random wins under a third of any cell and no boss; the searching player wins more than the
greedy one in every boss cell and most hard ones. It rides more the longer the fight: 3% to 12% of turn ends in plain
fights, 21% to 22% at the lord. It bailed 6 times in 1,975 turns on dev and 3 in 1,273 on confirm, and landed 29 and 21
720s. No fight of the 1,350 timed out.

### 14.2 The rules' sizes, by behaviour

`value` was set by what the player does, not by its win rate (X4b). While the simulation was built, with the open line
priced only at its count, the searching player rode on none of its turn ends in the Act 2 and Act 3 cells (12 seeds a
cell). Priced at what it lands next turn, it rides on 3% to 22%, more in long fights and against Block. The share sits between none and all, where the design says riding is
a choice.

### 14.3 The routes, three ways

The harness's shape (`targets.ts`: `routes.stress`, `routes.windows`, `routes.line`, `bold.spike-proved`): Act 1 to 3
hard fights at `routes.stress` times their health and hers, read to the late window's end, 16 fights an arm; 48 random
hands of three from the pool, each read on 4 fights. The ratio is the late window's damage a turn against the starter's
early window (10.46 on dev, 10.33 on confirm). The starter reads 0.87 late against early: it does not grow by itself.

| Reading (dev / confirm) | Long Line | 720 | Quick Line | Dark Line | Held Line |
|---|---|---|---|---|---|
| Starter and the scaler | 0.75 / 0.64 | 0.96 / 0.77 | 0.83 / 0.90 | 1.04 / 1.05 | 0.81 / 0.83 |
| Starter and two copies | 0.81 / 0.63 | 1.35 / 0.91 | 0.84 / 0.88 | 1.22 / 1.16 | 0.79 / 0.73 |
| Starter and three copies | 0.95 / 0.99 | 1.62 / 1.23 | 1.04 / 1.04 | 1.37 / 1.37 | 0.75 / 0.79 |
| With its partners | **2.61 / 3.58** | **3.26 / 3.47** | **2.51** / 2.35 | **7.06 / 5.86** | **2.71 / 2.69** |
| Random hands with the scaler that clear | 0 / 2 of 48 | 1 / 1 | 0 / 1 | 0 / 1 | 0 / 1 |
| Random hands without a scaler that clear | 0 of 48 / 0 | | | | |

Partners: the Long Line two Long Rails with two 50-50s, Boardslide, Nosegrind, Crooked Grind, Stalefish, Trucks and Grip
Tape; the 720 two 360s with Wind Up, Kick Turn, Frontside 180, two Scouts and Bearings; the Quick Line two Tre Flips with
two Heelflips, two Kickflips, Pressure Flip, Flip Session and Shrine Nose; the Dark Line two Owe Its with two Ask Thems,
*Dark Air*, a 360, Kick Turn, Cracked Deck and two debts; the Held Line two Method Airs with Stalefish, Indy, Melon,
Boardslide and Grip Tape.

Every scaler stays far under the line alone, and among random hands at most 2 of 48 (the high end of the interval is
under `bold.spike-proved`'s share). Three rules made this so, each found by the reading and kept (section 17): the
starter holds no spin card, a riding line's spin unwinds, and Long Rail reads grinds, not turns ridden.

### 14.4 LN315's five readings, on the searching player

Whole runs by the searching player, three arms of the gods' offer: **smart** (its own rule: take while it owes fewer
than one plus half its spin cards, or when under half health), **always**, **never**. Dev 60 runs an arm, confirm 40.
The same seeds every arm.

**(1) How often a run lands the trick that lets a debt go, and in which act.** Smart: 19 of 60 runs (confirm 10 of 40),
first in Act 1 in 9 runs and Act 2 in 9, Act 3 in 1 (confirm 5 and 5). 70 debts let go in all (confirm 46), 13 of them
in Act 1, 28 in Act 2, 29 in Act 3. Always: 26 of 60 runs (12 of 40), nearly all first in Act 1. Never: 5 of 60, the
debts the Owing and the Oathless pushed on it.

**(2) The share of runs that take the dark gods' power, and what they win against runs that never do.** The smart rule
took a gift in every run: 60 of 60 (40 of 40). Runs won: smart 13, always 15, never 3 of 60 (confirm 9, 8, 6 of 40). The
power is worth taking. The debt is worth fearing: the always arm died in Act 1 in 40 of 60 runs (30 of 40), to the
Bailiffs its Act 1 gifts brought to the Pay Wagon, half again bigger for each other debt; the smart arm died in Act 1 in
9 (9). The always arm wins about as often as the smart one only because the runs that survive Act 1 have *Dark Air* and
the energy to land 720s from Act 2 on.

**(3) What a debt costs when it lands, against what the power gave.** The same arms with debts that never land
(`DEBT=off`): smart wins 20 of 60 (11 of 40), always 49 (34), never 3 (6). So the power is worth +17 runs to the smart
arm and +46 to the always arm (confirm +5, +28), and the debts cost them 7 and 34 runs (2 and 26). A landed debt's Bailiff
took 14.8 health on dev (140 Bailiffs) and 16.5 on confirm (94), by his own hits alone, besides the card she was winded
of and the turns he held the fight open; a heal gift gave 49.9 (48 heals) and 47.6 (37). One debt is cheap; the fifth is
not.

**(4) Whether any route, once online, turns the rest of the run into a cruise (LN296), or counts what a deck starts
with (LN297).** Online is a run's first landing of 60 or more: 27 of 60 runs on dev (Act 1: 18, Act 2: 8, Act 3: 1), 14
of 40 on confirm. After it, a fight cost a median 6.0 health (confirm 4.0) against 4.0 before (5.0); 45% of later fights
cost 8 or more (38%) and 31% cost nothing (32%); she still rode on 17% of turn ends (18%). No route cruises. Over every run, a boss cost a median 22.5, 34.5
and 18 health in Acts 1, 2 and 3 on dev (24.5, 49 and 3 on confirm, where few runs reach the lord). No scaler counts
the starter's cards (section 9).

**(5) How many parties' fights differ in what they ask, not only in numbers.** Each party's fights over the same decks
(dev 6 decks a case, confirm 4), read for the searching player's answer: its share of ends that ride, its landing's
size, its bails, the coin lost. Against the median party, 6 of 15 parties' fights ask a different answer on dev (5 on
confirm): the Levy and the Licensed cost coin; the Mummers draw longer, bigger lines (rides 23%); the Oathless bigger
landings; the Owing and the Bailiffs a landing every turn (rides 0%); on confirm the Unbending and the Wrights draw more
riding (25%, 13%). The other parties differ by the health they cost and by what they do, but the searching player's
answer to them did not change measurably. This is the weakest reading of the five (section 18).

### 14.5 Each rule tried the other way

The players reading (searching player), one rule changed at a time; boss wins, dev of 30 / confirm of 20, and the routes
where a rule moves them.

| Rule | As built | Changed to | Pay Wagon | Cook | Lord | What it shows |
|---|---|---|---|---|---|---|
| (as built) | | | 23 / 16 | 18 / 14 | 9 / 5 | |
| Riding | allowed | every line lands (`RIDE=off`) | 21 / 14 | 15 / 14 | 0 / 1 | the 720 route falls to 1.73 / 1.98 and the Long Line to 1.18 / 1.12; the lord is not beaten |
| A riding line's spin | kept, less a half turn | lost: a spinning line must land (`SPIN_RIDE=no`) | 23 / 15 | 16 / 14 | 2 / 1 | the 720 route falls to 1.88 / 2.04 |
| Spin carried whole | (unwinding) | no unwinding, while it was built | | | | one 360 among random hands with Hold cleared 25% to 33% of hands: spin piled up from the same card drawn again in a long ride |
| A bail | loses all | keeps a third (`BAIL=third`) | 24 / 15 | 18 / 15 | 9 / 5 | the searching player rarely bails, so it moves little; the whole loss is the gamble a person faces |
| A landing that fells its foe | carries on | stops (`SPILL=off`) | 20 / 12 | 18 / 13 | 6 / 2 | the many-bodied fights and the bosses' summons cost more |
| Closing in | 2 a hit a turn ridden | 0 (`RULE_CLOSING=0`) | 23 / 17 | 19 / 14 | 8 / 4 | the fights barely move; the building waiter's cost falls (14.6) |

### 14.6 The safest slow line (LN180)

Two waiters, each for `wait.turns` turns and then the searching player; the reading is the health the waiter ends with
below the plain player's, per waited turn (0 for a fight lost), `wait.cost` being the line. Middle fight; dev 30 /
confirm 20 a cell.

| Tier | Covers only: middle (waiter won / plain won) | Builds and rides, never lands | Builds, with no closing in |
|---|---|---|---|
| 1, plain | 11.4 (17/30) / 7.8 (18/20) | 9.5 (23/30) / 6.4 (17/20) | 6.8 / 3.6 |
| 1, hard | 5.6 (14/25) / 7.8 (11/18) | 4.4 / 7.5 | 4.6 / 4.3 |
| 1, the Pay Wagon | 3.4 (4/22) / 6.0 (3/15) | 1.9 (15/23) / 0.9 (9/14) | −0.3 / 0.0 |
| 2, plain | 10.9 / 12.5 | 10.3 / 13.0 | 10.1 / 9.9 |
| 2, hard | 10.0 / 11.8 | 9.9 / 11.6 | 7.1 / 10.5 |
| 2, Gristle the Cook | 0.4 (7/18) / 2.4 (5/14) | 0.0 (15/18) / 1.1 (10/15) | 0.0 / 0.0 |
| 3, plain | 9.9 / 9.0 | 9.5 / 8.6 | 8.9 / 8.1 |
| 3, hard | 5.0 / 5.4 | 3.6 / 5.3 | 2.4 / 4.6 |
| 3, Lord Alabaster | 0.0 (0/9) / 0.0 (0/4) | 0.0 (3/9) / 0.0 (1/4) | 0.0 / 0.0 |

Waiting costs more than `wait.cost` in every plain and hard cell, both waiters, both pools; the waiter wins fewer fights
in every cell. Boss cells read 0 where both players mostly lose (the lord) and the building waiter's Cook cell reads 0.0
on dev with a mean of 1.1. Closing in is what makes building-and-riding cost at the Pay Wagon: without it the wait there is
free (−0.3, 0.0).

### 14.7 What it cannot say

- Upgrades in single fights, cans, the map's choices and the spots' optional tricks are not played.
- The drafter drafts by a fixed score toward one kind; a person drafts toward a route.
- The stress fights hide the Dark Line's cost (no boss, ten times her health).
- The Oathless's offer gives 2 energy in the simulation; the contract's member is a draw, so the design gives 2 cards.
- The searching player rarely bails (9 bails in 3,248 turns), so the bail's size is read on what it deters, not on what
  it costs when it lands.
- The searching player looks one turn ahead. It is the measure's player, not the game's pilot.

## 15. The copy checks (research section 7; B5.16-own-turn)

**The turn, against the reference and every yard game (B5.16-own-turn).** The reference lands every attack as it is
played; here nothing lands until the turn's end, and a line can ride through their turn. Her Mark spends cards at the
turn's end for symbols; here the turn's end lands or rides. The King Below lays cards on a row of blocks and fires them
left to right; here there are no places and nothing fires in an order. Everybody Back In prices cards in Loud and cages by
Fright; here cards cost energy and nothing is caged. Mothlight grows cards with the cards played this turn; here no card
grows with cards played: the scalers read a kind in the line, Hold or debts, and the line carries across turns and is
lost on a bail. The Last Train's carriages fire by themselves; here nothing fires by itself.

| Game | Its defining thing | This draft's own line |
|---|---|---|
| Warhammer 40,000 | the empire, its factions, names, art, tagline | nothing of it; every party is a trope in the story's own name and design |
| Its Chaos | four gods with domains, numbers, colours, marks; daemonhood | the gods are never counted; a debt is a crack and a Bailiff; no marks, no road to daemonhood |
| Its Orks | fungal brutes who fight for the fight | the Greedyguts grab and bite to eat; nothing fungal |
| Its Necrons | Egyptian tombs, reclaiming worlds | the Attendants polish and rope; no tomb, no ankh |
| Trazyn | a collector of the living as hard light | the lord takes ground, and his floor heaves and sand comes in |
| The Hellions, Harlequins, Kult of Speed | sky-boards, flip-belts, red paint | the board and every trick are skating's |
| Blood Bowl | a turnover ends the turn on one failed action | a bail happens in their turn, to a line she chose to ride, never mid-turn |
| Grimdark Future | the tropes in plain words | the story's party names |
| Astartes | the cold, weighty finish | the style's (T6) |
| Games Workshop's 1980s look | gothic punk line and wash | the style's (T6) |
| 2000 AD | grotesque comic satire | the style's (T6) |
| Chopper | a sky-surfer hunted by Judges | the pursuers want loot, a meal and their ground, never an arrest |
| Tony Hawk's Pro Skater | a timed session scored by chains, with goals | no clock (L75), no score: the line is damage that lands on a foe; goals are the spots' optional tricks; no names or bail lines |
| Grab Your Deck | fused tricks, manuals and grinds raise a multiplier, balance pips, stickers | no fused names, pips or stickers; the multiplier is spin alone; the line is broken by the pursuers' hits through Block |
| Skate Summer | a line on a balance track, left or right | no balance track, no placing |
| Balatro | chips times mult against a target | there is no target score: the landing hits a foe, and the foes act every turn |
| Fights in Tight Spaces | combo per hit, lost by moving, End Combo | no grid, no momentum, no End Combo; the line is lost to their hit, not to her move |
| Neon White | a card is a gun or a move | every trick is one card doing one thing |
| The Silent's and the Watcher's chains | shivs, cards-played counters; stances | the counts are the line's: flips, grinds, Hold, spin; no stance |
| Rollerdrome | tricks reload guns | tricks are the damage; no guns |
| Jet Set Radio | tagging turf | no graffiti goal |
| Bomb Rush Cyberfunk | REP, crews, escalating police | no REP; each party wants something of her |
| Skate Story | a demon's deal as the run's frame | the gods' gifts are offers she may refuse, not the frame |
| OlliOlli World | skate gods who like tricks | the gods sell power that costs later |
| Hades | Chaos's curse first, blessing after | the gift comes first and the cost after |
| The Binding of Isaac | power for heart containers | no health price at the gift; the cost is a Bailiff when she falls |
| Dead Cells | a curse lifted by ten kills | a debt let go by a trick landed, one 720 a debt |
| Ghost Rider | a stunt rider sells his soul | power by choice and refusable; no soul, no flaming skull |
| Elric | a soul-fed sword | no sword |
| Monster Train | Pact Shards make foes stronger | the price is Bailiffs, not stronger foes |
| Helldivers 2 | managed democracy, stratagems | none |
| Starship Troopers | newsreels | none |
| Warcraft's orcs | tusked Horde orcs | the story's own brutes |
| The Terminator | a chrome hunter | the Attendants are keepers, not hunters |
| Marvel's Collector | a museum of the living | the lord keeps ground, not people |
| Alien, the Zerg | biomechanical killers, a swarm | the Teeming eat concrete |
| Mad Max | a chase of war rigs | no vehicles chase her |
| Darkest Dungeon's Hag, the Like Like | a foe that takes the hero to eat him | a grab narrows her end of the turn to a landing on the grabber, the game's own rule |
| Pac-Man | a pellet turns the hunt | the 720 turns a debt, never the hunt |
| Untitled Goose Game | shooing the intruder | the lord's ground is taken away, not shooed |
| Dead Space | health on a suit's spine | health on the shell's plate |
| MÖRK BORG | black and acid yellow pages | the style's |
| Lorelei and the Laser Eyes | one hot magenta | the style's |
| Slay the Spire | the fight screen | the shell's |
| Mothlight | cards that grow with cards played this turn | above |
| Everybody Back In | a bet met voids a forfeit | the gods give first; the waiver is a trick landed, not a bet named |
| The King Below | the King off his roof; a row fired in order | the lord's ground goes up on chains; nothing fires in a row |
| Her Mark | Drunk; the runner's rival meter | the cost is a Bailiff when she falls; the pursuers chase her |
| The Last Train | a stolen vehicle; carriages that fire | the gods sell and do not hunt; nothing fires by itself |

## 16. The owner's rows and the lines carried

| Row | How this draft meets it |
|---|---|
| L13-story, L13-style | Built on the story's synthesis and the kept style's packet, unchanged (header). |
| L17 | One defining mechanic, the line; the pool (T4, A3) follows it. |
| L5, L80 | The reference and the research's deckbuilders read for their reasons: a bail tuned and the chain left alone (research finding 2), a big payoff only when rare and hard (finding 3), a price shown before it lands (finding 4). |
| L9 | Four growth systems that multiply (section 6). |
| L21 | Plinth Bearings removes the unwinding, so a spin deck goes all in (7.3). |
| L23 | Each fight's spot and party are on the page; a trick of the spot's kind adds 2 (11.1). |
| L25 | Five routes (7.1). |
| L26 | A second Scout in a turn takes all three; Long Rail waits in the hand (7.5). |
| L27 | Eight states, each made and read (7.4). |
| L28 | Mixtape and Patchwork Deck pay for many kinds against parts that push one (7.3). |
| L62 | `debt` writes nothing of the line's (5, 12.3), and the simulation's guard found no write in 7,108 risk steps. |
| L75 | Nothing counts down and no rule waits on a turn: foes grow each time they act, the lord's sand comes on his turn, debts come at a bail or a boss, and the 720 is a count she builds. |
| L76 | A fight pays the same however long it runs; an open line at the win is gone (2.2). |
| L133 | The ridden line and the spin multiplier snowball inside a fight (7.6). |
| P1 | Each route's payoff keeps a steep cost of its own (7.1); the bail loses all. |
| P17 | Section 18 ends on what is open; no automation is offered. |
| B5.14-office | Rest, Shop and Stash are stops in place of a fight, the same every act; the gods' offer stands where she rests (11.4). |
| B5.16-own-turn | Section 15's first paragraph. |
| B5.23-hidden | Section 8. |
| B5.25-kind | Skating's verbs (tricks of kinds, a line, a landing, a bail, spin to the 720, sessions at spots with goals) and a roguelike deckbuilder's (a hand, a deck, energy, rewards, parts as relics, a branching page, a Rest and a Shop). |
| B1.4-risk-relics | Cracked Deck raises the debt's upside; Bailiff's Receipt softens it (5). |
| LN74 | Each boss threatens from its first turns and ramps; a first-turn kill is allowed (11.3). |
| LN75, LN77 | The starter is plain tricks and Blocks; a card taken outdoes them; Scout and the waiting rail lessen a large deck's cost (9). |
| LN85, LN86 | The Quick Line and the Dark Line are kept as data, each with a theory and a test (7.2); the parties' reading likewise (18). |
| LN88 | Long Rail holds a place in the hand while it waits, and pays for it only in a riding line of grinds. |
| LN90 | The searching player lands every winning landing, spends its energy and lays set-ups first (14.1). |
| LN137 | Each route has decisions early and late (7.1). |
| LN139 | Shrine Nose keeps no place and is small; Pump keeps a place and a turn's energy; Cracked Deck is paid in debts (7.3). |
| LN141 | Grinds and Kicktail, kept under measure (9, 18). |
| LN154 | Every state a foe drives has an answer she holds; no fight timed out (4). |
| LN172, LN174 | Section 3. |
| LN177 | Section 9.1. |
| LN180 | Sections 4 and 14.6. |
| LN238 | Unstated synergies: the Long Line under a 720, Hold under either, Dark Air and Velvet Bushings for spin, Late Flip with spin, Everybody Falls after a bail (7.1). |
| LN258 to LN261, LN269, LN273, LN274 | Every party's want is the story's, each a trope in its own name, each acting on the line its own way (11.3). |
| LN262 | The gods' power is chosen, given first, and always collected later (2.5, 5). |
| LN263, LN264 | A 720 lets a debt go, with the owner's line, built as given with a dated comment (2.3). |
| LN296, LN297 | No route cruises; no scaler counts the starter's cards (14.4). |
| LN315 | The five readings, on a searching player shown first to spend its energy and make the plain plays (14.1, 14.4). |

## 17. Decisions

| Decision | Other way | Evidence | To overrule |
|---|---|---|---|
| The line is cashed only by a landing at the turn's end (and Drop In) | each trick hits as played | without banking there is no line, no bail and no ride: the research's first finding | make every trick a hit |
| The open line is priced at what it lands next turn | at its count | at its count the searching player rode 0% in Acts 2 and 3; priced so, 3% to 22% | `line_worth` in `sim.py` |
| A riding line keeps its spin, less a half turn each ride | spin kept whole; spin lost (a spinning line must land) | kept whole, one 360 and cover cleared among 25% to 33% of random hands; lost, the 720 route fell to 1.88 / 2.04; unwinding: 3.26 / 3.47, and 1 of 48 random hands | `RULE_UNWIND=0`, or `SPIN_RIDE=no` |
| A 720 doubles the landing, and a quarter a half turn before it | a curve (1.25, 1.75, 2.5, 3.5) | under the curve three half turns already gave ×2.5, and the 720 was one more step of it; doubled, the 720 is the step that pays (×1.75 to ×4), and with unwinding no random hand but 1 of 48 takes a spin card over the line | `spin_mult` |
| The starter holds no spin card | one Kick Turn in it | with it, one 360 cleared alone (3.06) | `STARTER` |
| Long Rail reads grinds in the line and stays in the hand while it rides | reads turns ridden | read so, the searching player rode nine turns and never landed: the rails grew by waiting | `per_grind` and the `stays` tag |
| Closing in, 2 a hit a turn ridden | 0 | without it, building and riding is free at the Pay Wagon (14.6) | `RULE_CLOSING` |
| A landing that fells its foe carries on | stops | without it, the bosses cost more (14.5); the Levy's many bodies ask for big landings | `SPILL=off` |
| A bail loses all | keeps a third | P1: the steep cost stays steep; Wire Pads sells the softer bail | `BAIL=third` |
| A debt lands at a bail and at the boss, as a Bailiff half again bigger for each other debt | a fixed Bailiff; a debt at the next fight | fixed, taking every gift beat the player's own rule; scaled, the always arm dies in Act 1 two times in three (14.4) | `bring_bailiff` |
| A standing Bailiff takes a card, not an energy | an energy | the risk module has a `draw` member and no energy member | `start_turn` |
| The gods' energy gift lasts an act | the run | for the run, one debt bought +1 energy for every fight to the end | `velvet_bushings` |
| Two spin makers cut from the pool (a free 180, a 180 that draws) | keep them | each is one more spin kind a random hand can hold | their rarity |
| Bosses at 120, 200 and 240 health | 160 to 360 | so the searching player wins about half of them with drafted act decks | `foe(...)` |
| No ask filed | file the four core asks | a blind draft; T4 files the asks of the design the synthesis takes | file them |

## 18. Open, worst first

1. **Runs die** in the simulation: the smart arm wins 13 of 60 dev runs and 9 of 40 confirm, the never arm 3 and 6. The
   foes' numbers were set against drafted decks with no upgrades in a fight, no cans and a fixed road. A3 and A6 tune
   them; the shape is what this draft offers, not the number.
2. **The parties ask too little of the line** (LN315 (5), LN273): 6 of 15 on dev, 5 on confirm, change the searching
   player's answer measurably. Theory: the player lands nearly every turn whoever the foe is, so a party's act on a
   riding line (polish, the net, the fee, the whistle) rarely meets one. Test: each party's act on a line it has landed
   too (the Attendants polish the next line's first trick; the Huntsman marks the biggest landing), read again.
3. **The Quick Line falls under the line on the confirm seeds** (2.35). Theory and test in 7.2.
4. **The Lord wins** two fights in three against the searching player (9 of 30, 5 of 20). A3 tunes him with the pool.
5. **The Dark Line reads far over the others in the stress fights** (7.06, 5.86), where its cost cannot land. Read it
   in runs at A3.
6. **Defense into offense (LN141):** grinds' Block covers and feeds Long Rail; Brass Kicktail turns spin into Block.
   Measure both at A3 as carefully as a scaler.
7. **Four core asks are unfiled** (12.3): Long Rail kept in the hand, the gods' offer by stop, an optional trick a
   module fills, and coin as a threat (`T1-threat-loot`, open).
8. **Debts as a core mechanic** have two cards (Ask Them, Owe It), under LN177's floors if the synthesis names debts a
   core mechanic; A3 adds three.
9. **Hidden intent's share** (B5.23-hidden) is not measured here: the Forewarned's hidden turns and how often a player
   lands to see them, at T5.
