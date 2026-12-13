# The line: only-skating's mechanic, decided

Stage T3 (mechanic), round 1, the synthesis, 2026-12-13. One mechanic, built from the five drafts beside this page
(`draft-1.md` to `draft-4.md`, `draft-codex.md`), their simulations, the three judges
(`run/results/T3/r1/p0/judge-rows.md`, `judge-buildable.md`, `judge-bold.md`) and three probes this seat ran
(section 15). It builds on the story (`docs/yard/only-skating/story/synthesis.md`), the kept style's packet
(`docs/yard/only-skating/style/packet-hot-rose.md`) and the research, and changes none of them.

Every number of a card, a foe or a rule here is a starting number for T4, set so the simulation's players spread. No
target's number is written here: targets live in `yard/harness/targets.ts`, and a reading is given beside the target's
name. The owner's 720 is built as given (section 2.3).

## On one page

- **What is scarce in a turn:** cover. The same energy and cards that put tricks in the line are the ones that keep it
  standing through the pursuers' turn, and a line she cannot cover has to land now.
- **The turn.** Draw five, three energy. Every trick played goes into one open **line**. Nothing hits until the line
  lands. At the turn's end she **lands** the line on a foe, or **rides on** with it through their turn. While it
  rides, a hit bigger than the Block she has left is a **bail**: the whole line is lost. A grab in the line gives it
  **Hold**, which takes one bail in the line's place.
- **A landing counts the line as it lands.** A card that reads the line (the grinds in it, the flips in it) reads all
  of it, whatever the order of play. So a reader that rides in the line grows with every trick added after it.
- **Spin.** A spin trick winds half turns into the line. A landing deals a quarter more for each half turn, and four
  half turns, a **720**, land at four times. A riding line's spin unwinds one half turn each time it comes through
  their turn.
- **The longer she rides, the harder they come.** Every hit on her is 2 more for each turn the line has ridden.
- **The dark gods give first.** At Act 1's stash and at every Rest they offer one of five gifts (speed, air, grip,
  nerve, luck), each a standing power and each a **debt**, a crack in her board. A debt lands as a **Bailiff**: at her
  next turn after a bail, and at the act's boss, where every one she owes comes. While he stands his gift does not
  work and she draws a card fewer. Beaten, he takes the gift with him.
- **Unless she can do a 720.** A 720 landed while she owes lets her oldest debt go. A Bailiff standing for it walks
  off, the gift is hers for good, and the gods say the owner's line: "yeah, consequences are for other people."
- **Three core mechanics:** the line (riding, landing, bailing, Hold, what reads it), spin, and debts.
- **Four growth systems that multiply (L9):** the deck, fixes at the Rest, board parts, the gods' gifts.
- **Four routes, and a fifth on trial (L25):** the Long Line, the 720, the Quick Line and the Bargain; the Held Line
  is a fork for T5. Each scaler reads a count the starter has none of, and no reader is of the kind it counts.
- **Measured** (section 15): the three players spread; four routes clear `routes.line` with their partners and none
  alone or among random hands; taking the gods' power with judgement wins more than refusing it and more than taking
  everything; a 720 lets a debt go in under a quarter of runs; both waiters pay more than `wait.cost` in every plain
  and hard tier.

## 1. What is scarce, in one sentence

What is scarce in a turn is cover: the same energy and cards that put tricks in her line are the ones that keep it
standing through the pursuers' turn, and a line she cannot cover has to land now.

The reference lands every attack as it is played. Here nothing lands until the turn's end, and every turn asks how
much of the hand goes into the line and how much keeps it alive. The research names this game's line as "tricks
chained into one line, cashed on landing, lost on a bail" (finding 1), and makers of skating games tuned the bail,
never the chain (finding 2). Three drafts reached this turn separately. It is no earlier yard game's turn: draft-3's
section 15 holds the copy checks, line by line, against the reference, the research's list and every yard game, and
they stand for this page.

## 2. The rules, as a player reads them

### 2.1 A turn, in order

1. Her Block goes.
2. **What she owes, first** (the risk module's turn start). A Bailiff she has been told about comes in. At a boss,
   one Bailiff comes in for each debt she owes, one a turn from the first turn. Nerve's Block is given.
3. **The line, next** (the defining module's turn start). A line that came through their turn keeps its tricks, and
   its spin unwinds one half turn.
4. She draws 5 and has 3 energy (one card fewer while a Bailiff stands; Luck and Speed add one each).
5. She plays cards, in any order. A trick joins the line. A card that is not a trick does what it says.
6. **The end of the turn is one choice:** land the line on a foe, or ride on. With nothing in the line, the turn ends.
7. Her hand is discarded.
8. The foes act, left to right. Each hit meets the line's step first (2.4), then her Block, then her health.

### 2.2 The line

- **A trick** is a card whose words begin "+N to the line". The line shows what it would land for now, with spin (the
  forecast). What the forecast shows is what the landing deals.
- **Kinds.** A trick is a flip, a grind, a grab, a spin, or plain. The starter's tricks are plain.
- **Readers.** A reader's number grows with a count of the line: "and 6 more for each grind in the line". **It is
  counted as the line lands**, so it reads tricks played before it and after it, this turn and on every turn the line
  has ridden. **A reader is never of the kind it counts** (the grinds' reader is a plain trick), so two copies never
  feed each other and a reader alone reads nothing.
- **Landing.** The line hits the foe she names for its count, times its spin (2.3). If that foe falls, what is left
  goes on to the next foe standing, left to right, each through its own Block. Then the line is empty.
- **Riding.** The line stays open. Its tricks and its spin carry into her next turn, and it has ridden one more turn.
- **Closing in.** While the line rides, every hit on her is 2 more for each turn it has ridden. The intents show the
  bigger number.
- **The spot.** Every fight is at a spot the story names, with a kind of its own: rails and ledges for grinds, stairs
  and gaps for flips, bowls and ramps for spin, floors for grabs. A trick of the spot's kind adds 2 more. A foe can
  close the spot (the Attendants rope it off until that Attendant falls; the Teeming eat it for the fight).
- **Lingering earns nothing (L76).** A line still open when the fight is won is gone. A fight pays the same however
  long it ran, and fighting every fight on the way is a whole way through with nothing extra.

### 2.3 Spin and the 720

- A spin trick winds half turns into the line: a 180 is one, a 360 two, a 540 three.
- **The multiplier.** A landing deals a quarter more for each half turn: ×1.25, ×1.5, ×1.75. At four half turns it
  lands at four times, and each half turn past that adds a half more. Nothing caps spin.
- **Unwinding.** A riding line keeps its spin, less one half turn each time it comes through their turn.
- **The 720 (LN263, LN264).** Four half turns are two full turns: a 720. It is the owner's number, built first exactly
  as given, in `line`'s tuning as `seven20: 4` with the comment
  `// 2026-12-13, LN263 and LN264: the owner's 720, four half turns, built first exactly as given`. Its numbers move
  only on evidence, with the cause in `run/changes.tsv`.
- **What it does.** A landing of 720 or more while she owes lets her oldest debt go. If its Bailiff stands, or falls
  to that same landing, he walks off and his gift is hers for good. If he has not come yet, he never does. The gods
  say the owner's line, once, to the letter and in his lower case: "yeah, consequences are for other people."
  (`gods/let-off` in the bible.) One 720, one debt. The run keeps the fact the ending reads: whether a 720 ever let
  her off (ask `T2-ending-by-fact`).
- **It is arranged.** No starter card spins, and no single card turns four half turns. A 720 is two or three spin
  cards in one hand, or a spinning line ridden through their turn and finished the next.

### 2.4 The bail and Hold

- While the line rides, a hit on her that is bigger than the Block she has left is a **bail**: the line is lost,
  tricks, spin and all. The hit lands as any hit does.
- **Hold.** A grab gives the line Hold (the card says how much). A hit that would bail the line spends one Hold
  instead, and the line stays. Hold stops no health: she still takes the hit. Hold ends with the line.
- A bail can happen only in their turn, and only to a line she chose to ride. A line she lands is never at risk.
- **A bail while she owes brings a Bailiff.** The screen says he is coming, and he comes in at her next turn.

### 2.5 The gods' gifts, debts and the Bailiffs

- **The offer.** At Act 1's stash, beside the run's opening choice, and at every Rest, from the dark: two gifts she
  does not hold are shown, and she takes one or neither. It is the risk module's act between fights. It names what it
  gives and its price: "Speed (a debt)".
- **The five gifts** (the story's words), each a standing power from the moment it is taken:

  | Gift | What it gives |
  |---|---|
  | Speed | 1 more energy each turn |
  | Air | a riding line's spin does not unwind |
  | Grip | every new line starts with 1 Hold |
  | Nerve | 5 Block at the start of each turn |
  | Luck | 1 more card each turn |

- **Given first, collected later (LN262).** Nothing is taken at the gift. Each gift is a debt, shown as a crack of
  dark light in her board, on her plate and on the run bar, until it lands or is let go. In a fight a few cards and
  two parties open a debt with no gift behind it (Ask Them, Borrowed Air, the Owing, the Oathless).
- **When a debt lands.** At her next turn after a bail, the oldest debt's Bailiff comes in. At the act's boss every
  debt she owes comes in, one Bailiff a turn from the first turn, and every one still to come when the room would
  clear comes in together then. Nothing lands on a counted turn (L75): a bail is her own fall, and a boss is a place.
- **A Bailiff** has 30, 45 or 60 health and hits for 10, 14 or 18 in Acts 1, 2 and 3, both half again for each other
  debt she owes as he comes in. **While he stands, his gift does not work**, and she draws one card fewer (Winded).
- **He leaves two ways.** Beaten, he takes the gift with him and the debt is paid. Sent off by a 720, he leaves
  without it: the gift is hers for good and the debt is gone.
- **No debt outlives the run.** The last boss is not beaten while a Bailiff is owed.

### 2.6 The end of a fight

The fight is won when every foe is down, Bailiffs included. A debt whose Bailiff never came carries to the next
fight. Hold, spin and the line end with the fight.

## 3. Every count the fight shows (LN172, LN174)

| Count | Where | What raises it | What lowers it | What it does, and when | What a player says of it | The decision only it asks |
|---|---|---|---|---|---|---|
| **Line** | under her feet, as "lands N" | every trick (a card) | a landing (the turn's end); a bail (their turn) | hits a foe and carries on, at the turn's end | "Everything I've done is in the air until I land it." | land now, or ride on |
| **Spin** | beside the line, in degrees with its × | spin tricks (a card) | a landing; one half turn each ride (the next turn's start) | multiplies the landing; at 720 four times, and a debt is let go | "Every half turn adds a quarter. Land a 720 and it's four times, and the gods let one go." | spend this hand on spin, or keep building |
| **Ridden** | a number on the line, and on each foe's intent | riding (the turn's end) | a landing or a bail | their hits are 2 more for each, in their turn | "The longer I hold it, the harder they hit." | one more turn, or land |
| **Hold** | pips on the line, full or spent | grabs (a card); Grip; Slate Grip Tape | a hit that would bail (their turn); the line's end | keeps the line through that hit | "A grab keeps my line when a hit gets through." | ride into a hit Block cannot cover |
| **Debts** | cracks on her plate and the run bar | a gift; Ask Them, Borrowed Air (a card); the Owing, the Oathless (their turn) | a 720 (the turn's end); a Bailiff beaten | each is a Bailiff: he comes at the next turn's start after a bail, and at the boss | "Every crack is a Bailiff the next time I fall, and all of them at the boss." | take the gift; ride or land while owing |
| Health, Block, energy, coin | as the shell draws them | | | as the reference | | |

**Two counts never do one job.** The line is a sum and spin a multiplier: the line asks whether to land, spin asks
whether this hand finishes. Block is an amount that stops health and bails alike; Hold stops one bail of any size and
stops no health. Ridden is the risk inside a fight; debts are the risk across the run. Closing in is not a second
count: it is Ridden, drawn on the foe where it bites. No count pays only at one far number: spin pays at every half
turn. Draft-3's Stoked is cut (a count with one card), and its stored Hold is now the line's own.

**Statuses** (chassis behaviours): on a foe, *Rattled* (takes half again from the next landing that reaches it) and
*Slowed* (its hits a quarter less this turn); on her, *Grabbed* (cannot ride; lands only on the grabber), *Roped* (no
grinds this turn) and *Winded* (one card fewer while a Bailiff stands).

## 4. No safe place to wait, and no fight she cannot leave (LN180, LN154)

- **What waiting costs.** The state that stops their threat without ending the fight is a line ridden under full
  cover. It costs more each turn it is held: every hit grows by 2 for each turn ridden, on top of each foe's own
  growth (1 each time it acts; no count shown, no turn named), spin unwinds, and parties act on a riding line (4.1).
  Two waiters were read on the decided rules, each for `wait.turns` turns and then the searching player: one that
  only covers, and one that builds and rides and never lands, which is the waiter `fights.safe-wait` plays once
  `progress` is stated. Both lose more health a waited turn than the plain player, by more than `wait.cost`, in the
  middle fight of every plain and hard tier (4.6 to 11.4 a turn). Boss cells read 0 to 3.3, and 0 where both players
  mostly lose (section 15.3).
- **Every fight ends.** Landing is offered on every turn the line holds a trick, and a landing always takes foe
  health, which `progress` counts and nothing gives back but a bite that mends less than a landing deals. Grabbed
  forbids riding, never landing. Roped stops grinds for one turn. Polish, a heave and the net act on a riding line
  only. The lord's sand takes from the next landing, a little. A Bailiff can be beaten or sent off. T4 plants each
  such state and plays it out (promise 22); draft-codex's planted-state search is the method.

### 4.1 What each party asks (LN259 to LN261, LN269, LN273)

Each party's want is the story's; its act threatens health, Block or the line.

| Party | Want | In a fight | What it asks |
|---|---|---|---|
| The Levy | her loot | many weak bodies; a hit past Block takes coin; each hits harder for each trooper standing | land big, early: a landing carries on through them |
| The Provosts | an example | the whistle: she cannot ride next turn, and a bail in front of one costs 8 more | ride only under full cover; land on whistle turns |
| The Sisters of the Stair | her back up the stair | penance: hits 1 more for each trick she played last turn | few big tricks over many small |
| The Wrights | her wheels | seize a trick from her discard pile until that Wright falls; mend each other | fell the one who holds it |
| The Unbending | her standing still | armour one turn, a hammer the next, a turn spent turning | land before the armour, ride over it |
| The Attendants | her off the exhibit | polish (a riding line loses its last tricks); rope (no grinds, and the spot is closed) | land before the polish; another kind on a roped turn |
| The Greedyguts | to eat her | grab (no riding; land only on him); a bite that mends him | land on the grabber |
| The Teeming | the ground under her | many small hits; they eat the spot; one more comes in each time | cover many hits; use the spot early |
| The Owing | her as one of them | push a debt on her unless she lands on them | land on the Owing |
| The Licensed | her loot, licensed | charge coin for every turn her line rides | land each turn, or pay |
| The Huntsman | the fastest thing left | his net falls on a riding line of 25 or more | stay under his mark, or land |
| The Mummers | her to fall on cue | the cue: a hit that bails a riding line through Block; only Hold saves it | Hold, or land |
| The Oathless | her signed up | offer a debt for 2 more cards; hit harder for each debt she owes | come owing nothing, or land 720s |
| The Forewarned | her turned back | hidden while her line rides (B5.23-hidden); the answer is to land, and the next turn shows them | land to see them |
| The Bailiffs | what she owes | their own fight, harder while she owes; and every debt's collector | a 720, or beat them |

**The bosses (LN74).** Each threatens from its first turn and ramps; a very strong line may still fell one on the
first turn, and no rule forbids it. The Pay Wagon armours, fires a cannon that grows each round and with the coin in
its strongbox, loads the box with her coin and calls troopers one at a time. The Cook (Act 2; his name is the
story's to mend, LN282) grabs her for the pot, swings a cleaver that grows each swing and bites to mend. Lord
Alabaster's floor heaves (a riding line loses two tricks), his sand takes 6 from her next landing, an Attendant comes
in, and "Off the floor, please" hits hard.

## 5. The risk module: `debt` (L62)

- **What it keeps.** Run state: the debts owed, each with its gift or none; the gifts let off; how many debts a 720
  has let go. Fight state: the Bailiffs told and not yet in, each Bailiff's debt, and the bail count it last read.
- **What it reads.** The line's public bail count at its turn start, and the line's `landed` event at the turn's end
  with its half turns (`heard`). It reads which of its own Bailiffs fell to that landing.
- **What it writes.** Its own state; enemies, through core's verbs (`addEnemy` for a Bailiff, `defeatEnemies` as fled
  for one sent off); its own `draw` and `energy`; Block through `addBlock`; and the run, between fights, through its
  `hub`.
- **What it never writes.** Anything of the line: its tricks, spin, ridden, Hold or bails. Air and Grip change the
  line, and the line reads them from `debt`'s public state; `debt` writes nothing there. A Bailiff's hit reaches the
  line only through the chassis's hit, meeting the line's step before Block as any foe's does.
- **A 720 and a felled Bailiff, in one landing.** The landing's hits happen in `line`'s turn end. `debt` then hears
  the landing. If it was a 720, the oldest debt is let go first, whether its Bailiff stands or has just fallen; any
  other Bailiff that fell is beaten and takes his gift. `debt` decides both from its own state.
- **Relics that lean into it (B1.4-risk-relics).** *Cracked Deck* (each gift she holds adds 1 to every trick) raises
  the upside; *Bailiff's Receipt* (a Bailiff comes in at half health) softens the cost; *Hook Bearings* (while a
  Bailiff stands, every trick adds 2 more) pays for fighting in front of him.
- **How it differs from the yard's earlier risks.** Drunk is a drink now and its cost next turn; the noise is an
  arrival told by what was dug; the dare is a bet that pays nothing until won. The gods give first, collect when she
  falls or at the boss, take back what they gave, and let a debt go for a trick she lands.

## 6. Growth systems that multiply (L9)

| System | Between fights | What it raises |
|---|---|---|
| **The deck** | a card after every fight; the Shop | tricks a turn, and the kinds in the line that readers count |
| **Fixes** | the Rest's other half: fix the board, one card a tier up | the number a trick adds (+3), a reader's step (+1), a cover card's Block (+3) |
| **Board parts** | a hard fight, a boss, a Stash, the Shop | cover (turns a line can hold), spin, Hold, a bail softened |
| **The gods' gifts** | Act 1's stash, every Rest | energy and cards (tricks a turn), Block (cover), spin kept, Hold; each a debt |

A landing is about (tricks a turn × number a trick) × turns the line holds × the spin multiplier. The deck raises the
first factor and the kinds the readers count, fixes the second, board parts the third and fourth, and gifts all four
at a price. A 720 on a line of 21 lands 84; the same line at 180 lands 26.

**LN77.** The starter is five plain tricks, four Blocks and one Boneless, cards any deck could hold, so every card
taken outdoes the cards it sits among. *Scout the Spot* lessens what a larger deck costs; a hand that grows with the
deck (draft-codex) is fork `draw-grows`.

## 7. Routes (L25, P1, LN137, LN297)

Each route names its scaler, the count it reads and what the player arranges to feed it. No scaler reads a card the
starter holds. None reaches its height alone or beside any cards (section 15.2 reads each three ways).

| Route | Scaler, and the count it reads | What the player arranges | Its height | Its own steep cost (P1) | Still to decide late (LN137) |
|---|---|---|---|---|---|
| **The Long Line** | *Pop Out* (plain): +3, and 6 more for each grind in the line | grinds, whose Block is the cover that lets the line ride; Hold; *Organ-Pipe Trucks* | two Pop Outs in a line ridden three turns over five grinds: +33 each, a landing over 100 | one bail loses three turns of work; their hits grow each turn it rides | land before the net, under the polish, before a heave |
| **The 720** | the spin multiplier: a quarter a half turn, four times at four | several spin cards, *Wind Up*, *Bell-Metal Bearings*, *Scout the Spot* to find them in one hand, a ride to finish a 540 | a 720 on a carried line: four times everything in it, and a debt let go | spin cards are small alone; a riding line unwinds; a spinning line still bails | spin now, or ride one more turn and lose a half turn; which gift is worth the 720 it needs |
| **The Quick Line** | *Roll Away* (plain): +3, and 6 more for each flip in the line | many cheap flips, draw, Rattle | a hand of flips landed every turn | no cover: it lands every turn and takes every hit; armour eats small landings | which foe to Rattle and land on; when to ride one turn past a Block turn |
| **The Bargain** | *Owe It* (plain): +3, and 4 more for each gift of the gods she holds | saying yes, and keeping what she took: beating the boss with a Bailiff holding the gift loses it, so the count is kept only by 720s | all five gifts held: four energy, six cards, Block and Hold every turn, and Owe It at +23 | every gift is a Bailiff at the boss, half again for each other debt | take one more or not; which debt a 720 should let go; whether to ride at all while owing |
| *The Held Line* (fork `hold-reader`) | *Hang On* (plain): +4, and 20 more for each hit this line has held through | grabs for Hold, and riding into hits Block cannot cover | a line that rode through three hits: +64 | she pays the health of every hit Hold takes | which hits to take |

- **The routes multiply each other with no card saying so (LN238).** A Long Line is the base a 720 multiplies. Grabs
  let either ride through a hit. Speed and Luck hand the 720 its energy and its cards, and Air keeps a 540 whole
  through a ride. *Late Flip* (5 more if the line is spinning) joins the Quick Line to the 720. *Everybody Falls* pays
  a line that took the risk and lost. Grinds are both cover and what Pop Out counts.
- **A power is priced by what holding it costs (LN139).** A board part keeps no place and is small. A gift keeps no
  place and is large, and is priced by its debt: a Bailiff who switches it off and takes it. A gift a 720 let off is
  free for good, and what it cost was the 720 with a debt open. Section 15.1 reads both halves.
- **Defense that pays twice (LN141).** A grind's Block protects her and lets the line ride, and grinds are what Pop
  Out counts. The Long Line is the tallest reading of the four that fights can cost (4.31), so it is measured at T5
  and A3 as a scaler is. Hang On pays only for Hold that was spent, and she takes those hits.
- **Snowballing stays (L133).** A ridden line snowballs inside a fight and the four systems multiply across a run.
  The bail, closing in, the unwinding and the Bailiff are the costs, and none is averaged into the payoff. Nothing
  caps spin, cracks, Hold or a reader.

### 7.1 Buffs and debuffs, variety, and looking twice (L27, L28, L26)

| State | On | Made by | Read by |
|---|---|---|---|
| Hold | the line | Indy, Melon, Stalefish, Grip, Slate Grip Tape | a hit that would bail; Hang On (spent) |
| Rattled | a foe | Pressure Flip | the next landing that reaches it |
| Slowed | a foe | Carve | its hits this turn |
| Grabbed | her | the Greedyguts, the Cook | the end-turn menu |
| Roped | her | the Attendants | grinds, this turn |
| Winded | her | a Bailiff standing | her draw |
| Debt | her run | gifts, Ask Them, Borrowed Air, the Owing, the Oathless | a bail; the boss; a 720; Owe It; Cracked Deck |

- **L28.** Parts push one kind each (*Bearings* spin, *Trucks* grinds, *Grip Tape* grabs). *Mixtape* (+2 for each kind
  of trick in the line) and *Patchwork Deck* (a landing with four kinds in it deals a quarter more) pay for variety.
- **L26.** *Scout the Spot* (0): look at the top three cards of the draw pile and take the best; if she has scouted
  already this turn, take all three. A 720 wants its spin cards in one hand, so two Scouts find it where one rarely
  does. No draft showed the second use paying; it is fork `scout-twice`.
- **L21.** *Plinth Bearings* (a riding line's spin does not unwind) and *Marble Bearings* (the first bail each fight
  does not happen) each lift a limit of the line, so a deck can go all in.

## 8. The sample pack (T4's probe pack; A3 builds the pool)

31 card kinds: the starter's 3 and 28 found. "Line" is the number a trick adds. A fix adds 3 to it, 3 Block to a cover
card, or 1 to a reader's step.

| Card | Rarity | Energy | Kind | Words | Core |
|---|---|---|---|---|---|
| **Ollie** ×5 | starter | 1 | plain | +6 to the line | |
| **Brace** ×4 | starter | 1 | none | 5 Block | |
| **Boneless** ×1 | starter | 1 | plain | +4 to the line. 4 Block | |
| Kickflip | common | 1 | flip | +7 to the line | line (bears) |
| Heelflip | common | 0 | flip | +3 to the line | line (bears) |
| Pressure Flip | common | 1 | flip | +5 to the line. Rattle a foe | line (bears) |
| Late Flip | uncommon | 1 | flip | +4 to the line; 5 more if the line is spinning | spin: pays |
| Roll Away | uncommon | 1 | plain | +3 to the line, and 6 more for each flip in the line | line: pays |
| 50-50 | common | 1 | grind | +4 to the line. 4 Block | line (bears) |
| Boardslide | common | 1 | grind | +3 to the line. 6 Block | line (bears) |
| Nosegrind | common | 2 | grind | +6 to the line. 8 Block | line (bears) |
| Crooked Grind | uncommon | 1 | grind | +4 to the line. If the line has ridden, draw 1 | line: pays |
| Pop Out | uncommon | 1 | plain | +3 to the line, and 6 more for each grind in the line | line: pays |
| Lockdown | uncommon | 1 | none | 11 Block | (cover) |
| Indy | common | 1 | grab | +4 to the line. 1 Hold | line: makes Hold |
| Melon | common | 1 | grab | +3 to the line. 1 Hold. Draw 1 | line: makes Hold |
| Stalefish | uncommon | 1 | grab | +2 to the line. 2 Hold | line: makes Hold |
| Hang On | uncommon | 2 | plain | +4 to the line, and 20 more for each hit this line has held through | line: pays |
| Frontside 180 | common | 1 | spin | +3 to the line. A half turn | spin: makes |
| Kick Turn | common | 1 | spin | +3 to the line. A half turn. 3 Block | spin: makes |
| 360 | uncommon | 2 | spin | +4 to the line. Two half turns | spin: makes |
| 540 | rare | 2 | spin | +5 to the line. Three half turns | spin: makes |
| Wind Up | uncommon | 0 | none | If the line holds a spin trick when it lands, it turns a half turn more | spin: multiplies |
| Owe It | uncommon | 1 | plain | +3 to the line, and 4 more for each gift of the gods you hold | debts: pays |
| Ask Them | uncommon | 0 | none | You owe one more debt. Gain 2 energy. Draw 2 | debts: makes |
| Borrowed Air | uncommon | 1 | spin | +3 to the line. Two half turns. You owe one more debt | debts: makes; spin: makes |
| Everybody Falls | rare | 2 | plain | +10 to the line; 10 more if your line has bailed this fight | line: pays |
| Scout the Spot | common | 0 | none | Look at the top 3 of your draw pile, take the best. If you scouted already this turn, take all 3 | (L26) |
| Mixtape | uncommon | 1 | plain | +2 to the line, and 2 more for each kind of trick in the line | line: pays (L28) |
| Bail Out | common | 0 | none | Take half the line out as Block | line: converts |
| Carve | common | 1 | plain | +4 to the line. Slow a foe | line (bears) |

Thirteen board parts: *Bell-Metal Bearings* (your first spin trick each turn turns a half turn more), *Slate Grip
Tape* (every new line starts with 1 Hold), *Organ-Pipe Trucks* (grinds give 2 more Block), *Shrine Nose* (your first
trick each turn adds 3 more), *Trench Wheels* (your first trick each turn adds 2 more while the line is riding),
*Brass Kicktail* (every half turn you spin gives 1 Block), *Patchwork Deck*, *Wire Pads* (a bail keeps a third of the
line), *Plinth Bearings*, *Marble Bearings*, *Cracked Deck*, *Bailiff's Receipt*, *Hook Bearings*. Each takes the name
and the stuff of the place it came from (the story's section 12).

**The core mechanics' shares (LN177).** The line and spin clear the share document's floors in draft-3's count, which
this pack keeps. Debts are named a core mechanic here because they are the game's hook, and this pack is under their
floor: three cards and three parts. A3 brings debts to the floor and counts each share against the reference.

## 9. The example fight, as decided

The simulation's searching player on the decided rules (section 15; `example4.py`, seed 3146). Deck: the starter,
360, Frontside 180, Kick Turn, Wind Up, Pop Out, 50-50, Boardslide, Stalefish. Slate Grip Tape. She owes one debt:
Speed. Act 1's boss, the Pay Wagon (120 health).

1. **The boss brings what she owes, and a 720 sends him off.** A Bailiff (30 health, hits 10) comes in with the
   wagon. While he stands Speed is his and she is Winded: 3 energy, 4 cards. Hand: Ollie, Wind Up, 360, Kick Turn.
   The wagon will armour. She plays Wind Up, Kick Turn (+3, a half turn) and 360 (+4, two half turns): the line holds
   7 and, with Wind Up, four half turns. She lands it on the wagon: 7 at four times is 28. **The gods let her debt go:
   "yeah, consequences are for other people."** The Bailiff walks off, and Speed is hers for good. Health 70.
2. **Riding, and Hold.** 4 energy now. The wagon, 92 behind 16 armour, will fire its cannon. She plays Boardslide (+3,
   6 Block), Brace, Stalefish (+2, 2 Hold) and Ollie (+6), and rides with 11 in the line behind 11 Block and the
   tape's Hold. The cannon hits for 13: 10, 1 for its second act and 2 for the turn ridden. It is bigger than her
   Block, and **Hold keeps the line**. Health 68.
3. The wagon will load its strongbox. She adds Boneless and two Ollies and lands 27. Wagon 65.
4. **A reader set down first.** The wagon will call a trooper, with no hit. Hand: Brace, 50-50, Pop Out, Ollie, Ollie.
   She plays Pop Out (+3), then 50-50 (+4): the line reads 13, because Pop Out now counts one grind. Two Ollies: 25.
   She rides.
5. **The carried line, spun.** Hand: Kick Turn, Brace, Frontside 180, Boardslide, Ollie. Boardslide (+3) is Pop Out's
   second grind, 6 more: 34. Kick Turn and Frontside 180 add 6 and two half turns, Ollie 6: 46 at ×1.5. She lands 69
   on the wagon. It falls with 65, and the 4 left carries on to the trooper.
6. Boneless and a 360 land 12 on the trooper. Won, with 68 health.

It shows the turn's two choices every turn (what goes in the line and what covers it; land or ride), a reader counted
as the line lands, a 720 that keeps a gift, and a gift that was off while its collector stood.

## 10. Between fights (B5.14-office, `MapRules`)

Draft-3's map, kept. Stops: Fight and Hard fight (named: its party and its spot's shape are on the page before it is
chosen, ask `T2-party-mark`), Stash (a board part; at Act 1's home the gods' first offer), Rest (rest or fix; the
gods' offer), Shop (Wheels's cart) and the boss. Eleven rows before the boss, 2 to 4 stops a row; the first row plain
fights, the row before the boss Rests; no hard fight, Rest, Shop or Stash twice running on a road. A hard fight pays a
part and better card odds. A Rest, a Shop and a Stash each take a fight's place, the same in every act. The gods'
offer stands only where she rests and at the first stash, so its timing is hers: a gift taken at the last Rest meets
its Bailiff in the very next fight. Each spot's optional trick is a count of the line at a landing (three grinds in
one line, a landing at 360, a line that rode two turns), paid at once as the story lists (ask `T3-line-goal`).

## 11. The contract with the engine (DESIGN 6.1, `docs/yard/harness/X4-contract.md`)

### 11.1 `line`, the defining module

| Member | What it is here |
|---|---|
| `role`, `secondWay` | defining; false: a fight is won by clearing the room |
| `writes` | `line` only. Foes' health through `dealHit`; the closing-in status through `applyStatus` and `changeStacks` |
| `init` | fight state: the tricks in the line (card, kind, number, turn played), half turns, ridden, Hold and Hold spent, bails, the spot and whether it is open, Grabbed, Roped, sand; reads Grip from `debt`'s run state |
| `hooks.turnStart` | a line that came through their turn: spin unwinds one half turn (none with Plinth Bearings or Air); Roped ends |
| `hooks.turnEnd(payload)` | `land:<foe>`: counts the line, hits and carries on through `dealHit`, emits `landed` with its half turns and its damage, clears the line and the closing-in status. `ride`: ridden +1, the status raised on every foe, emits `rides` |
| `endTurn` | `menu`: `land:<foe>` for each foe that can be landed on (only the grabber while Grabbed) and `ride` (not while Grabbed or whistled); `none`: the turn's end with an empty line; `problem`, `name`, `read`: "Land on Trooper 2", "Ride on"; `forecast`: the landing's hit and what carries on; `search.seeds`: the menu. No `grow`: the payload holds no card, and no card's worth depends on the order of play |
| `beforeBlock(hit)` | while the line rides and the hit is bigger than her Block left, or carries the cue flag: a Hold is spent, or the line bails. Returns the hit unchanged |
| `cardOp` | a trick's `{ op: "mech", id: "line", ev: "trick", n }`; a reader's count is the module's, taken at the landing; Wind Up, Bail Out; `target` for Pressure Flip and Carve |
| `canPlay` | Bail Out needs a line; a grind while Roped |
| `enemyOp` | polish, rope, grab, cue, whistle, the net's mark, the fee (coin through `gainGold`), heave, sand, eat (the spot closes) |
| `hitWords` | cue: "bails a riding line through Block"; mark: "falls on a riding line of 25 or more" |
| `intentHidden` | the Forewarned, on a turn the line rode into |
| `value` | the open line at what it lands next turn, with the spin it keeps and what the next hand likely adds, a reader in it at what the next hand's tricks of its kind add; Hold. Sized by behaviour (11.4) |
| `progress` | the largest share of the fight's starting foe health landings have taken; never falls |
| `counts` | `line`, `spin`, `ridden`, `hold` (section 13.6) |
| `cardText`, `scales` | each trick's words; Pop Out "grinds in the line", Roll Away "flips in the line", Hang On "Hold spent in the line", Late Flip "spin in the line", Mixtape "kinds of trick in the line", Everybody Falls "bails this fight"; an empty list for a card that reads nothing |
| `observe`, `narrate`, `tell` | "Lands for 84 (line 21 ×4, a 720)"; "Rides on with 13 in the line, spin 540"; "Bail: the line of 40 is lost" |

### 11.2 `debt`, the risk module

| Member | What it is here |
|---|---|
| `role`, `writes` | risk; `debt` only. Enemies through `addEnemy` and `defeatEnemies`; Block through `addBlock` |
| `run` | `init`: no debts; `close`: a beaten Bailiff's debt paid and his gift gone, a let-off counted; `carried`: "debts: 2" |
| `hub` | listed only while the run stands at Act 1's first stash or a Rest (`run.map.at`) and that stop's offer is unanswered: two gifts, each `{ name: "Speed", price: "a debt", gives: "1 more energy each turn" }`; `apply` adds the gift and its debt |
| `init` | at a boss, every owed debt is queued |
| `hooks.turnStart` | a bail read since its last look brings one Bailiff; at a boss one a turn while any is queued; Nerve's Block |
| `hooks.turnEnd(heard)` | a `landed` of four half turns or more while she owes lets the oldest debt go; other Bailiffs that fell are beaten |
| `draw`, `energy` | Luck, and one fewer while a Bailiff stands; Speed (11.3) |
| `cleared` | `most` 3: every Bailiff told or queued comes in together as the room would clear |
| `coming` | Bailiffs told and not yet in |
| `enemyOp`, `cardOp` | the Owing's push, the Oathless's offer; Ask Them, Borrowed Air; Owe It's count |
| `value` | each debt at what its Bailiff would cost, negative; each gift at what it adds over the fights the act has left |
| `counts` | `debts` |
| `scales` | Owe It "gifts you hold" |

### 11.3 What T4 changes in core, and the asks

`yard/packages/core` is in the gameplay lane, so the first is T4's own work. The rest are filed already.

1. **`energy`, a module member beside `draw`:** `energy?: (es, s, chassis: number) => number`, read where a turn's
   energy is set, defining then risk, the risk module's under the L62 comparison, with a fixture test that fails with
   it taken out. No module can add energy today: a turn's start sets it after both `turnStart` hooks. Speed needs it.
   If it is refused, Speed becomes "1 more card each turn" and Luck becomes "once a fight, a bail does not happen".
2. **The offer's screen** at a Rest and the first stash: ask `T3-hub-at-stop` (the shell). `hub.menu` can read the
   stop today.
3. **An optional trick a module fills:** ask `T3-line-goal`.
4. **Coin taken counted as a threat:** ask `T1-threat-loot`. Until then every loot-taker also hits.
5. **The ending by a fact of the run:** ask `T2-ending-by-fact`; `debt`'s run state holds the fact.

Nothing else is needed. No card is kept in the hand, no max health is lowered, no relic is taken away, no foe's
attack is moved into a module, and no landing happens outside a turn's end.

### 11.4 The gate's three parts

1. **The contract fits.** Every piece is a member in 11.1 and 11.2 at the place the engine's order of play calls it:
   the landing in `turnEnd`, inside the search's leaf; the bail in `beforeBlock`, which only loses the line; the 720
   heard at the turn's end, also on a turn end that wins the fight; the bill at a later turn's start. `value` is
   sized by behaviour, never by win rate: priced at its count the searching player never rode; priced at its next
   landing it rides 6% to 22% of turn ends, more in long fights (section 15.3).
2. **Three or more growth systems (L9).** Four, section 6.
3. **The risk module writes none of the defining module's state (L62).** Section 5 and 11.2: `debt`'s `writes` names
   only `debt`; it reads the line's bail count and its landing event; its bill is a Bailiff's hit through the
   chassis. Draft-3's simulation ran the same comparison over 7,108 risk steps and found no write. T4's test plants a
   write in each `debt` member and sees the engine's guard throw.

## 12. What it costs to build

Two modules of about 1,200 lines between them (the line about 600, debts about 400, the enemy ops about 200). A client
of S to M: the line and its forecast, the spin dial, Ridden, Hold pips, the cracks, the two end-turn names, the offer.
One small core member (`energy`). Fifteen parties are content and art, the story's count. The spot is one switch.
Draft-1's three features a spot, draft-4's Rails and draft-codex's three contacts are not built.

## 13. The plan (T4 writes it as data in `yard/games/only-skating/bible/plan.ts`)

### 13.1 Mechanics, growth, routes, hub

- `mechanics`: `{ defining: "line", risk: "debt" }`.
- `growth`: "the deck: a route's tricks and readers, found and bought"; "fixes: a card a tier up at a Rest"; "board
  parts: what covers a line, winds spin or lifts a limit"; "the gods' gifts: standing powers, each a debt".
- `archetypes`: `long-line`, `seven-twenty`, `quick-line`, `bargain`. `held-line` joins when fork `hold-reader` closes
  for it.
- `hub`: "Act 1's stash", "a Rest".
- Core mechanics and their counts: **the line** (`line`, `ridden`, `hold`), **spin** (`spin`), **debts** (`debts`).
- The risk resource: debts. It is spent by a 720 or a beaten Bailiff, and the relics that lean into it are in
  section 5.

### 13.2 Promises (`promises`, in this order; a test names each by its number)

1. A trick deals nothing when it is played: it joins the line. Only a landing deals the line's damage.
2. The end of the turn is one choice: land the line on a foe, or ride on. With nothing in the line the turn just ends.
3. What the screen shows the landing would deal, before the end of the turn, is what it deals.
4. A landing counts the line as it lands: a card that reads the line reads all of it, whatever the order of play.
5. A reader is never of the kind it counts, and no card counts a card the starter holds.
6. A landing that fells its foe carries on to the next foe standing, through its Block.
7. A riding line keeps its tricks, and its spin unwinds one half turn each time it comes through their turn.
8. While the line rides, every hit on her is 2 more for each turn it has ridden, and the intent shows that number.
9. While the line rides, a hit bigger than the Block she has left is a bail: the whole line is lost and the hit lands
   as any hit. A line she lands is never at risk.
10. A grab gives the line Hold. A hit that would bail the line spends one Hold instead, and Hold ends with the line.
11. Spin pays at every half turn, a quarter more each. Four half turns, a 720, land at four times, and nothing caps
    spin.
12. A 720 landed while she owes lets her oldest debt go, and the gods say "yeah, consequences are for other people."
    once. If its Bailiff stands, or falls to that landing, he leaves and his gift is hers for good.
13. A gift works from the moment it is taken and is a debt. Nothing is taken at the gift, and it can always be refused.
14. A debt lands as a Bailiff: at her next turn after a bail, and at the act's boss, where every one she owes comes
    in, one a turn, and all still to come when the room would clear.
15. While a Bailiff stands his gift does not work and she draws one card fewer. Beaten, he takes the gift with him and
    the debt is paid.
16. A Bailiff is half again bigger, in health and in his hit, for each other debt she owes as he comes in.
17. No debt outlives the run: the last boss is not beaten while a Bailiff is owed.
18. `debt` writes none of `line`'s state.
19. The starter holds no kind, no spin and no Hold.
20. Lingering earns nothing: a line open when the fight is won is gone, and a fight pays the same however long it ran.
21. Nothing counts down: no status lasts an announced number of turns, and no rule fires on a turn's number.
22. No fight is left that she can neither win nor lose: on every turn the line holds a trick she may land it.
23. `progress` never falls.
24. No rule forbids a first-turn kill, a boss's included.
25. The gods' offer stands only at Act 1's stash and at a Rest, and says what it gives and that it is a debt.
26. A trick of the spot's own kind adds 2 more while the spot is open, and a foe can close it.
27. Scouting a second time in a turn takes all three cards.

### 13.3 Forks (`counts.forks`: 7; T5 gives each its measure, and at most two stay open)

| Fork | Built first | The other arm | Measure, and the direction that keeps the built arm |
|---|---|---|---|
| `step-720` | a 720 lands at four times | three times, on a curve | the 720 route's reading with partners over `routes.line` while a spin deck's plain fights after its first let-off cost no less than before (no cruise, LN296); held if both stay true |
| `unwind` | a riding line loses one half turn a ride | spin counts one turn's tricks | 720s a run by route: rare across the field, repeatable for a spin deck; random hands with a spin card that clear stay under `bold.spike-proved` |
| `letoff-when` | a 720 lets a debt go whenever she owes | only while its Bailiff stands | wins of the take-with-judgement, take-all and never arms: judgement over never, and over take-all |
| `hold-reader` | Hang On reads Hold spent, at 20 | it reads grabs in the line | its route with partners over `routes.line`, alone and random hands under; if neither arm clears, the Held Line is cut and grabs stay the line's guard |
| `quick-line` | Roll Away at 6 a flip | 7 a flip, or a free flip that draws | the route with partners over `routes.line` on confirm seeds |
| `draw-grows` | the hand is five whatever the deck | one more card for each four past ten | `balance.growth-pays`: a deck grown by a route's cards does not lose to its smaller self |
| `scout-twice` | the second Scout takes all three | the second draws one more | 720s a run with two Scouts against one: more than twice (L26, `stack.second-use`) |

### 13.4 Statuses

`rattled` (on a foe, `takesMore`, gone at the landing that reaches it), `slowed` (on a foe, `dealsLess`, this turn),
`closing` (on a foe, `hitBonus`, 2 stacks a turn ridden, set and cleared by `line`; drawn as Ridden), `grabbed`,
`roped` and `winded` (on her; `line`'s and `debt`'s own marks, shown as chips).

### 13.5 What a check counts (`counts`: the probe pack's sizes, which `test/plan.test.ts` holds equal to the pack)

`acts` 3; `archetypes` 4; `growth` 4; `promises` 27; `forks` 7; `scalers` 7 (Pop Out, Roll Away, Hang On, Late Flip,
Mixtape, Everybody Falls, Owe It); `cards` 31 (section 8); `relics` 13; `enemies` 10 (a trooper and a sergeant of the
Levy, a Provost, a Sister, a Wright, a knight of the Unbending, an Attendant, a Greedyguts, a Bailiff, the Pay Wagon); `encounters` 12 (Act 1: eight plain
fights, three hard, the Pay Wagon). `people` and `bosses` are the story's cast, read from `bible/story.ts`. A3 and A4
write the game's pool, relics and encounters over these; the game's content plan is the target `content.counts`, and
none of its numbers is copied here.

### 13.6 The counts the screen keeps (each module's `counts`, core `CountDef`)

| Module | `id`, `name` | `on` | `says` | `raisedBy` | `loweredBy` | `does` (move, when) | `mechanic` |
|---|---|---|---|---|---|---|---|
| `line` | `line`, "the line" | fight | "Everything I've done is in the air until I land it." | card | turn | hurts, turn-end | the line |
| `line` | `ridden`, "ridden" | fight | "The longer I hold it, the harder they hit." | turn | turn | costs, foes | the line |
| `line` | `hold`, "Hold" | fight | "A grab keeps my line when a hit gets through." | card | turn | count, foes | the line |
| `line` | `spin`, "spin" | fight | "Every half turn adds a quarter. Land a 720 and it's four times, and the gods let one go." | card | turn | hurts, turn-end; count, turn-end | spin |
| `debt` | `debts`, "cracks" | fight | "Every crack is a Bailiff the next time I fall, and all of them at the boss." | card, turn | turn | costs, turn-start; hand, turn-start | debts |

`hold`'s move is on another count (it keeps the line); `spin`'s second move is on `debts` (a 720 lets one go). The
claims are what play must show; `content.counts-explained` and `content.count-twice` read them.

### 13.7 `scalesSaid`

"grinds in the line": "for each grind in the line"; "flips in the line": "for each flip in the line"; "Hold spent in
the line": "for each hit this line has held through"; "spin in the line": "if the line is spinning"; "kinds of trick
in the line": "for each kind of trick in the line"; "bails this fight": "if your line has bailed this fight"; "gifts
you hold": "for each gift of the gods you hold".

## 14. What T4 builds first, and how a test proves each promise

**In order.** (1) `bible/plan.ts` from section 13. (2) `line` with tricks, the landing, the ride and the forecast,
and the starter: promises 1 to 6, 19. (3) Spin and the 720 with its dated comment: 7, 11. (4) The bail, Hold and
closing in: 8 to 10. (5) `debt` with one gift, the hub offer, the Bailiff at a bail and at a boss, the take-back and
the let-off: 12 to 18, 25. (6) The `energy` member and Speed. (7) The pack of section 8, an example for every promise,
and the example fight of section 9 as a scripted fight. (8) `value`, sized by the riding share.

| Promise | The test |
|---|---|
| 1, 2 | Play three tricks: no foe's health moves. The menu lists a landing on each foe and `ride`; an empty line lists neither. Land: the named foe's health falls |
| 3 | On every state a probe walk reaches, `forecast` equals what the step then deals, on each foe |
| 4 | The same hand played in every order lands the same; Pop Out played before two grinds lands as Pop Out played after |
| 5, 19 | The module's `check`: every card with a `scales` word of a kind is not of that kind; the starter's cards have no kind, half turn or Hold, and no `scales` word names a count a starter card raises. A break (Pop Out made a grind) is caught |
| 6 | A landing bigger than its foe's health and Block puts the rest on the next foe, less that foe's Block |
| 7, 11 | A 540 ridden lands at 360 the next turn; landings at one, two, three, four and five half turns deal ×1.25, ×1.5, ×1.75, ×4, ×4.5; the tuning's `seven20` is 4 and carries its dated comment |
| 8 | After two rides each foe's shown hit is 4 more, and the hit taken equals the shown one |
| 9, 10 | Riding with 5 Block into a hit of 9 loses the line and 4 health; the same with one Hold keeps the line, loses 4 health and the Hold; a landed line takes the same hit and loses nothing but health |
| 12 | Owing two, a 720 lets the older go and says the line once; with its Bailiff standing he leaves and the gift works next turn; a 720 that fells him keeps the gift; a 540 lets nothing go |
| 13, 25 | The hub lists the offer at the stash and a Rest and nowhere else; taking it changes no health, coin or deck; the gift works in the next fight's first turn |
| 14, 16, 17 | A bail while owing brings one Bailiff at the next turn's start; a boss brings one a turn; felling the boss with two queued brings both in and the fight goes on; owing three, the first Bailiff has twice the health and hit of owing one; the last boss cannot be won while one is owed |
| 15 | With Speed's Bailiff standing she has 3 energy and 4 cards; beaten, Speed is gone from the run |
| 18 | A write planted in each `debt` member throws the engine's L62 guard |
| 20, 21 | A fight won with a line open pays what the same fight pays won by a landing; no status in the table lasts a number of turns and no module rule reads the turn's number |
| 22 | Each driven state (Grabbed every turn, Roped every turn, polish every turn, a mending bite, a Bailiff standing, an empty energy) planted and played by the searching player ends in a win or a loss inside the turn limit |
| 23, 24 | `progress` is read at every state of the probe walks and never falls; a planted line of a boss's health lands and wins on turn 1 |
| 26, 27 | A grind at a rail adds 2 more, and none once an Attendant ropes it; a second Scout in a turn takes three cards |

## 15. The evidence

The drafts' simulations are in their pages. Three readings decided between them:

- A debt paid once and a gift kept made taking everything best (draft-1: 74.0% against 53.0%; draft-4: 71% against
  10% refusing). A Bailiff who takes the gift back made the debt feared (draft-1). A price that comes again made it
  feared and then, once a 720 was routine, a cruise (draft-4).
- A 720 is rare and reachable only where the starter holds no spin and a riding line's spin unwinds (draft-3: 19 of 60
  runs). With a 180 in the starter a spin deck lands 13.3 a run (draft-1) and the greedy player 6.6.
- A reader that counts turns ridden is a waiting engine (draft-3 found it; draft-2's Speed is the same count).

This seat then ran three probes on a copy of draft-3's simulation, patched to the decided rules, each under one slot
of the worker lock. The files are in this seat's scratch folder
(`pnpm yard stage scratch T3 --game only-skating --round r1 --part p0 --seat synthesis`): `patch.py`, `patch2.py`,
`sim6.py`, `probe1.sh` to `probe3.sh`, `example4.py`, `out/`. The searching player is draft-3's, first shown to spend
its energy and make its plain plays (draft-3, 14.1). Draft numbers; the foes are draft-3's, tuned hard.

### 15.1 The debt's shape (LN315 readings 1 to 3; 200 runs an arm, the same seeds every arm)

| Debt shape | Judgement | Never | Take all | Runs with a let-off | Take-all runs lost in Act 1 |
|---|---|---|---|---|---|
| Draft-3 as built (a card, a heal or a part; a beaten Bailiff pays the debt) | 40 | 13 | 45 | 67 | 133 |
| Five standing gifts, taken back; a 720 lets go whenever she owes (**built**; probe 1) | 31 | 12 | 19 | 47 | 180 |
| The same, with readers at the landing (probe 3, dev) | 29 | 11 | 18 | 45 | 180 |
| The same, confirm seeds | 32 | 11 | 19 | 46 | 181 |
| Five gifts taken back; a 720 lets go only while a Bailiff stands | 6 | 8 | 5 | 20 | 193 |
| Five gifts and no debts ever land | 112 | 11 | 181 | | |

- **The power is worth taking:** judgement wins over two and a half times what refusing wins, on both pools.
- **The debt is feared:** taking everything wins less than choosing, and dies in Act 1 nine times in ten. With no
  debts the same arm wins 181 of 200, so the debts cost it 163 runs.
- **A let-off is rare:** 45 and 46 of 200 runs, first in Act 1 or Act 2 about evenly. A run ends holding 0.7 free
  gifts on average, and a beaten Bailiff took a gift back 111 and 118 times.
- **Only while a Bailiff stands** is too hard at this size: refusing then wins more than taking.
- "Judgement" is draft-3's rule (take while she owes fewer than one plus half her spin cards), and skips the last
  Rest unless the deck holds three spin cards. It still loses about half its runs in Act 1, to a Bailiff at the Pay
  Wagon, where "never" loses a quarter: a gift taken with no spin in the deck ends badly, as the owner wrote it.

### 15.2 The routes, three ways (the harness's stress shape; 16 fights an arm, 48 random hands; dev / confirm)

| Reading | Long Line | 720 | Quick Line | Bargain (as Owe It on debts) | Held Line |
|---|---|---|---|---|---|
| The starter and three copies of the scaler | 0.84 / 0.82 | 1.62 / 1.25 | 0.84 / 0.82 | 1.37 / 1.37 | 0.75 / 0.78 |
| With its partners, draft-3's readers | 2.59 | 3.22 | 2.49 | 7.22 | 2.81 |
| With its partners, readers at the landing and of no kind | **4.31 / 3.52** | **3.22 / 3.41** | **2.79** / 2.35 | **6.34 / 6.36** | 1.26 / 1.52 |
| Random hands with the scaler that clear, of 48 | 0 / 1 | 1 / 1 | 0 / 1 | 0 / 1 | 1 / 1 |

- Counting at the landing lifts the Long Line and the Quick Line with their partners and lowers both alone: the count
  is arranged, and it pays.
- The Quick Line clears `routes.line` on dev seeds and is under it on confirm seeds, as in draft-3. Theory: it has no
  cover, so it lands every turn into Block. Test: fork `quick-line`.
- The Held Line is under the line. Draft-3's 2.81 came from Hold stored across a fight and counted every turn, which
  the judges named a count that asks nothing. Read on Hold spent it gives 1.26 at 8 a Hold and 1.82 at 20; read on
  grabs in the line, 1.49 and 0.98. Theory: the count grows only in a line that rides into hits, and the measure's
  player rides on 6% to 22% of turn ends and prices her health above the line. Test: fork `hold-reader`, with the
  leaf pricing a Hold at what Hang On gains.
- The Bargain reads far over the others because a stress fight has no boss, so its cost cannot land. Its cost is the
  first table. The probe's reader counted debts; the built one counts gifts held. It is read in whole runs at T5.

### 15.3 The players and the waiters (30 fights a cell, dev seeds, the decided rules)

| Act, tier | Random wins | Greedy wins | Searching wins | Share of turn ends that ride | Waiter who only covers: health a waited turn, middle fight | Waiter who builds and rides |
|---|---|---|---|---|---|---|
| 1, plain | 9 | 30 | 30 | 10% | 10.8 | 9.4 |
| 1, hard | 3 | 19 | 23 | 6% | 6.5 | 4.6 |
| 1, the Pay Wagon | 0 | 11 | 23 | 18% | 3.3 | 2.3 |
| 2, plain | 7 | 29 | 30 | 11% | 11.4 | 10.5 |
| 2, hard | 0 | 28 | 30 | 8% | 10.0 | 8.5 |
| 2, the Cook | 0 | 11 | 18 | 15% | 1.0 | 0.1 |
| 3, plain | 4 | 30 | 30 | 6% | 10.0 | 9.4 |
| 3, hard | 2 | 24 | 29 | 22% | 6.3 | 4.8 |
| 3, Lord Alabaster | 0 | 9 | 10 | 22% | 0.0 | 0.0 |

The three players spread, most at the bosses. Plain fights do not part the greedy player from the searching one by
wins, only by health (draft-3's finding, kept open). Both waiters pay more than `wait.cost` in every plain and hard
cell; the building waiter's Cook cell is under it and the lord's cells read 0 where both players mostly lose.

### 15.4 What the probes cannot say

They are draft-3's fights and seeds, not a shared fixture (ask `T3-fixture`). Speed, Luck, Nerve and Air are played as
written; Grip is played as one Hold a new line. Hang On, the spot's switch, the party table of 4.1, the offer of two
gifts and Owe It on gifts held were not played. Parties were not read again: draft-3's reading stands (6 and 5 of 15
change the searching player's answer). The player looks one turn ahead and rarely bails.

## 16. What was taken from each draft, what was dropped, and why

| Draft | Taken | Dropped, and why |
|---|---|---|
| draft-3 (the base) | The turn and its member map (land or ride in `turnEnd`, the bail in `beforeBlock` with the hit unchanged). The step at the 720. The unwinding. Closing in. The starter with no spin. The Bailiff half again bigger for each other debt, and Winded. The eight states, Scout twice, the unstated pairs, the map, the parties. `value` sized by behaviour, the two waiters, the three-copies reading, the L62 guard run | Long Rail kept in the hand (a core change for one card; counting at the landing removes the need). Stored Hold and Method Air on it (asks nothing; pays twice). Stoked (a count with one card). Gifts as a card, a heal or a part (the story names five; the heal gave 49.9 health for a Bailiff's 14.8; the act-long energy was a gift shrunk where a cost should grow). Drop In (a landing outside the turn's end is not heard). The bosses' health cut for an even fight (A3's) |
| draft-1 | The take-back: a beaten Bailiff takes the gift. The five gifts as standing powers. The offer of two. The finding that no module can add energy. The four one-turn probes as T4's examples. Marble Bearings. Its populations as T5's bar | The starter's 180 (15% to 21% of a deck's spin). Spin reset each turn (kept as fork `unwind`'s other arm). The hold from a grind laid last (one card buys it). A fall's extra skin (a second loss inside one hit). Readers that count their own kind (two copies are their own partners). Three features a spot (module M and client M for a rule that adds 1 to 3). Revert. One offer an act (the story says every Rest; its own fork read judgement over take-all only there). The Bailiff who cannot be beaten. `grow` (the payload holds no card) |
| draft-2 | A 720 sends off a Bailiff who stands and gives back what he took. `counts` on both modules from the first build. `cleared` for Bailiffs still to come. The spot as one switch. A starter with no kind | The let-off only while a Bailiff stands (probe: refusing then wins more; kept as fork `letoff-when`). Speed that grows each ride (a count of turns). Flow's kinds as a route (77% to 80% as high among random cards; kinds stay as Mixtape). The spin ceiling at 720 and the cut multiplier (caps). Grip that keeps Block (the engine clears Block first). The half line from a grab. `value`'s hand-set chance |
| draft-4 | Every reader counts at the landing, so the order of play does not matter. The offer listed only while the run stands at the stash or a Rest. The finding that a one-time price made the power free. Landing always on the control | The full landing at the next turn's start (past the search's leaf; the 720 heard a turn late). The bill on max health after every Rest (no verb; its cruise). Flat spin (the 720 is no spike). The limits of three cracks and six Rails (caps). Rails from the map. Tricks aimed as played (a wider tree) |
| draft-codex | `progress` as the largest share of starting health taken. A let-off counted once a landing. A reader that spends or needs spending (Hang On reads Hold spent). The planted-state search for fights that never end. The matched neutral foe as T5's party reading. The hand that grows with the deck, as a fork | Three contacts with a bank at each (the largest module and client of the five). Wear, and every foe's attack moved into a module. One-turn gifts. The bail past 720 (a cap). Twelve readouts. The reserve body. Its simulation could not read the gods at all |

## 17. Where the judges disagreed, and what was decided

| Question | The judges | Decided | To overrule |
|---|---|---|---|
| The base | rows and bold: draft-1; buildable: draft-3 | Draft-3's turn, with draft-1's debt. Draft-3 is measured in the checks' shapes and fits the engine's order as written; the take lists agree either way | Build `unwind`'s other arm and one offer an act |
| The let-off | bold: only while a Bailiff stands; rows: price the let-off gift; buildable: silent | Whenever she owes. The gift is priced by the Bailiff who switches it off and takes it, and by a 720 that is rare | Fork `letoff-when`; shrink the Bailiff before trying its other arm again |
| Spin through a ride | rows: unwind; bold: reset, carrying sold as Air | Unwind, and Air stops the unwinding | Fork `unwind` |
| The gifts | bold: the five, never shrunk; rows: the story's five; buildable: board parts, cards or heals the hub can give | The five, as `debt`'s run state, with one small core member for Speed | 11.3, item 1's fallback |
| The Hold reader | bold: Hold spent; rows and buildable: grabs in the line | Hold spent, at 20, as a fork: neither arm clears yet | Fork `hold-reader` |
| The Dark route's count | buildable: debts let go, or different gifts; bold: read it in runs | Gifts she holds, read in runs at T5 | Count debts let go this run instead |

## 18. The owner's rows and the lines carried

| Row | How it is met |
|---|---|
| L13-story, L13-style | Built on the story's synthesis and the kept style's packet, unchanged. The five gifts and the offer at the stash and every Rest are the story's |
| L17 | One defining mechanic, the line; the pool (T4, A3) follows it |
| L5, L80 | The reference and the research's deckbuilders are read for their reasons: a bail tuned and the chain left alone, a big payoff only when rare and hard, a price shown before it lands |
| L21 | Plinth Bearings and Marble Bearings each lift a limit of the line |
| L25, LN137 | Four routes and one on trial, each with something to decide late (section 7) |
| L26 | Scout twice takes all three; fork `scout-twice` measures it |
| L27, L28 | Seven states, each made and read; Mixtape and Patchwork Deck pay for variety (7.1) |
| L75 | Nothing counts down and no rule fires on a turn's number (promise 21). Ridden counts up on a line she chose to ride |
| L76 | Promise 20 |
| L133, P1 | Snowballing stays; each payoff keeps its own steep cost and none is capped (section 7) |
| P17 | Section 19 ends on what is done and open |
| B5.14-office | Rest, Shop and Stash are stops in place of a fight, the same every act; the offer stands where she rests |
| B5.25-kind | Skating's verbs (tricks of kinds, a line, a landing, a bail, spin to a 720, sessions at spots) and a roguelike deckbuilder's (a hand, a deck, energy, rewards, relics, a branching page, a Rest and a Shop) |
| B1.4-risk-relics | Cracked Deck, Bailiff's Receipt, Hook Bearings |
| LN74 | Each boss threatens from its first turn and ramps; promise 24 |
| LN75, LN77 | The starter is plain; a card taken outdoes it; Scout lessens a large deck's cost; fork `draw-grows` |
| LN85, LN86, LN88, LN90 | The Held Line and the Quick Line are kept as data, each with a theory and a test (15.2). A reader holds a hand's place and pays only in a line of its kind. The measure's player lands every winning landing and spends its energy |
| LN139, LN141, LN297 | Section 7 |
| LN154, LN180 | Section 4 |
| LN172, LN174, LN177 | Sections 3, 8 and 13.6 |
| LN238 | The unstated pairs of section 7 |
| LN258 to LN261, LN269, LN273, LN274 | Skating is what she does; every party's want is the story's, each a trope under the game's own name, each acting on the line (4.1) |
| LN262, LN263, LN264 | Section 2.5 and 2.3: chosen, given first, always collected unless a 720; the 720 and the owner's line built as given, dated |
| LN266, LN270 | No name, character or design of the theme's setting is taken; the collector is Lord Alabaster |
| LN315 | Section 15.1 to 15.3, on a searching player shown to spend its energy |

## 19. Done, and open

**Done.** One mechanic from five drafts and three judges; its contract with the engine, the two modules apart; four
growth systems; four routes and one on trial; the example fight on the decided rules; the plan as T4 writes it; a test
for each promise; three probes of the grafts no draft had simulated together.

**Open, worst first.**

1. **The Held Line is not a route yet** (1.26 and 1.52 against `routes.line`). Fork `hold-reader`.
2. **The Quick Line is under the line on confirm seeds** (2.35). Fork `quick-line`.
3. **The parties ask too little of the line:** draft-3's reading, 6 and 5 of 15, was not read again. Section 4.1
   takes each party's sharpest act from the five drafts; T5 reads them against a matched neutral foe.
4. **Runs die in the probe's tuning** (judgement wins 29 and 32 of 200). The foes are draft-3's draft numbers; A3 and
   A6 tune them. The shape is what is decided, not the size.
5. **The Bargain is read only where its cost cannot land,** and on debts, not on gifts held. Read it in runs at T5.
6. **No second use of deck manipulation is shown to pay** (L26). Fork `scout-twice`.
7. **Debts are under LN177's floor in the sample pack.** A3 adds cards and parts that make, read and pay them.
8. **The probes are on draft-3's fights and seeds** (ask `T3-fixture`).
9. **Plain fights do not part the greedy player from the searching one by wins.** T5 reads health and the riding share.
