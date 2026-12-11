# The pen and the door: draft-1

Stage T3 (mechanic) of *Everybody Back In* (id `beast`), round 1, draft-1, written blind on 2026-12-10. It starts
from caging (LN12 (3)). It reads the story's synthesis (`docs/yard/beast/story/synthesis.md`, T2 round 4) and the kept
style (`gloss`, T6 round 2, `run/results/T6/r2/p0/synthesis.md`), so the story and the style were there before the
mechanic (L13). It is one design, not a menu.

Every number of a card, a foe or a rule here is a draft number. The simulation set them so its three players spread.
A1, A3 and A4 set the game's. No target's number is written here: targets live in `yard/harness/targets.ts`.

The simulation is the seat's own, outside the checkout: `pnpm yard stage scratch T3 --game beast --round r1 --part p0
--seat draft-1` prints its folder. `sim.py` is the model, `results.json` and `results-noclock.json` its two runs,
`example-chairs.txt` and `example-boss-days.txt` the two fights told in section 6, `boss-probe.txt` section 12.6.

## On one page

- **What is scarce.** Room behind one door: every thing your Fright sends running into the open pen at the end of
  the turn must be held by its bars, and every stick of chalk you put into bars is a stick not spent frightening or
  ducking.
- **The turn.** Draw five, three sticks of chalk. Play cards: scare things (Fright), put bars on the pen, duck
  (Block). Set the door to *shut* or *held*, and press play. Everything whose Fright has reached its nerve bolts into
  the pen. If the bars hold the lot, a shut door catches them all and a held door keeps them in, out of the fight's
  next move. If the bars do not hold, the pen bursts and they all come out and act.
- **How a fight ends.** A thing behind a shut door is caught: it leaves the fight and goes to a cell on his block. The
  room is clear when the last thing is shut in. Nothing is ever killed. No card of the Beast's deals damage.
- **Why hold the door.** Things in the pen frighten the ones still loose: each loose thing gains a point of Fright at
  the start of each turn for each thing in the pen. A held pen also keeps its bars; a shut pen takes its bars down
  the stair with the cell.
- **Why not hold it.** Things in an open pen rattle the bars each enemy turn by their class: Safe things not at all,
  Euclid things 2, Keter things 4. A pen whose bars fall short at the end of a turn bursts.
- **The hundred days** (LN7, built as given). Days are chalked on the door: a day for each enemy turn the door is
  held with someone behind it, a day for each stick of chalk left unspent, and more from day cards. A door with a
  hundred days on it locks by itself and catches whatever is behind it, whatever the bars. The no-clock variant (L75)
  is built beside it: no lock, and every day is a bar that rattling cannot take.
- **The risk module: dares.** A dare card pays now and bets that you catch two things by the end of your next turn.
  Won, you draw two more cards next turn. Lost, a forfeit lands at the start of the turn after. Dares never touch the
  pen.
- **Three routes that break it, each arranged** (section 5): the pot (a prize that lures every loose thing; it breaks
  nerve), the tally (the hundred days; it breaks strain), and lockdown (bars kept up from pen to pen; it breaks the
  rattle). In the simulation's long room each grows only with its partners: 6.46, 2.15 and 1.46 times the starter's
  early work, against 0.99 to 1.29 alone or among random cards.
- **Four growth systems that multiply** (section 4): the deck, Ruth's pages (a card's better face), trophies, and the
  block (cells made from shut pens, paying prize money by how crowded each cell is).
- **How it differs.** The turn's question is not what to hit. It is who reaches its nerve this turn, whether the bars
  will hold them all, and whether to shut now or let the pen frighten the rest.
- **What the simulation says.** Over the same 420 fights, the searching player wins 92.9% with the starter, the greedy
  player 54.3%, the random player 38.3%. The searching player holds the door on 40% of the turns something is in the
  pen: the door is a choice.

## 1. What is scarce in a turn

What is scarce in a turn is room behind the one door: everything your Fright sends running into the pen at the turn's
end must be held by its bars, and every stick of chalk spent on bars is a stick not spent frightening or ducking.

Three things compete for the same three sticks of chalk: Fright (who runs in), bars (whether the pen holds them) and
Block (what the loose ones do to you). The door adds a fourth question that costs no chalk: when to shut. A thing
that runs in too early, before the bars are up, bursts the pen and gets its move back. That is the reason not to
overkill a thing's nerve on a turn the bars are short (research.md finding 7).

## 2. The rules, as a player reads them

### 2.1 Fright and nerve

- **Fright** is a status on a thing, a chip under it with a number (L74). It takes the chassis's deals-less behaviour:
  a frightened thing's hits are softer. It never drops in a fight.
- **Nerve** is how much Fright a thing takes before it runs. It is shown as the bar Fright fills, where another game
  shows health (`Words.health`: "nerve"). Nothing in the game lowers a thing's health: the Beast deals no damage.
- LN19 in numbers, for A4: the bigger and older a thing, the more it dreads him, so an old thing's nerve is low for
  its class and its strain is high. It runs in easily and is hard to keep.

### 2.2 The pen

- One pen stands open in the room at a time: a frame and a few thick bars, the story's cage (story section 12).
- **Bars** are the pen's number. Cards put bars up. Bars stay on the pen while it stands open.
- **Strain** is what a thing pushes with once inside. The pen holds while its bars are at least the strain of
  everything in it.
- **Class** is how hard a thing is to hold, never a stat line (research.md finding 2): it is the thing's strain band,
  and it sets how hard it rattles an open pen each enemy turn. Safe (strain under 6): 0. Euclid (6 to 14): 2. Keter
  (15 and up): 4. "Keter means it gets out" (story section 13) is the rattle.

### 2.3 The turn's end

The end-turn payload is the door: `shut` or `hold` (X4's one action). The play triangle ends the turn and says so
(LN17, LN24); the door's two settings sit by it, on the pen. In order:

1. **Chalk on the door.** Each stick of chalk left unspent is chalked on the door: a day each.
2. **Bolt.** Every loose thing whose Fright, plus the pot (2.7), has reached its nerve runs into the pen. This is not
   a choice: they are frightened.
3. **The hundred days** (as given): if the door has a hundred days on it and anyone is in the pen, the door locks by
   itself and everything in the pen is caught, whatever the bars, whatever the door was set to.
4. **Hold or burst.** Otherwise, if the bars are short of the strain of everything in the pen, it bursts: the bars go
   to nothing, and everything in it is loose again and acts this enemy turn. It keeps its Fright, so it runs in again
   at the next turn's end, into a pen with no bars.
5. **Shut or hold.** If the pen holds and the door is set to shut, everything in the pen is caught. A new pen stands at
   once, with no bars. The days and the pot stay. If the door is held, everything in the pen loses its next move.

The screen shows all five before the player presses play: who bolts, the pen's bars against the strain, a burst, the
lock, who is caught (the forecast, HG). What is shown is what happens.

### 2.4 The enemy turn

Loose things act on their intents, Fright softening their hits. Things in a held pen lose their move. Then each thing
in the pen rattles: the bars lose its class's rattle. A day passes on a door held with someone behind it.

### 2.5 The next turn's start

The scarecrow: every loose thing gains one Fright for each thing in the pen. They can see who is in it. This is the
fight's own snowball (L133): once one is in, the rest follow faster, for as long as the bars last.

### 2.6 The tally: the hundred days

The tally is the days on the door. It lasts the fight: a shut door takes the cell's days with it to the block, and the
next pen's door starts where the tally stands. Days come from three places: an enemy turn the door is held with
someone behind it (1), chalk left unspent (1 a stick), and day cards (A Week Goes By, Time Flies doubles it).

- **As given** (LN7, dated 2026-12-10, the owner's example: "what happens if I lock this guy in a cage for 100 days").
  A door with a hundred days on it locks by itself. From that turn, whatever bolts in is caught as the turn ends,
  whatever its strain. T4 writes the rule with a dated comment naming LN7; its number moves only on evidence, with its
  cause in `run/changes.tsv`.
- **The variant** (L75: nothing fires on an announced count). No lock. Every day on the door is a bar that rattling
  cannot take. The count goes up and nothing happens at any number.
- Both are built and logged; the owner picks at stop 1 (DESIGN 1.5). Both route in the simulation (12.4).

### 2.7 The pot

The pot is a prize the Beast puts in the pen: "Wait! You haven't heard the prize!" (story section 5.5). It lasts the
fight. A loose thing bolts when its Fright plus the pot reaches its nerve, so the pot works on every loose thing at
once. Its cost is the same fact (P1): it lures everything whose Fright is near enough, ready or not, and a pen that
cannot hold them all bursts.

### 2.8 Chalk

Chalk is the chassis's energy, three sticks a turn, drawn as chalk sticks in a tin (T6). A stick not spent goes on the
door as a day (2.3 step 1). In the simulation the searching player leaves 1.3 to 1.7 sticks unspent a fight, in about
70% of its fights (the starter and the days deck, 210 fights each): a small second use, there for the days route to
lean on.

### 2.9 Hidden intents (B5.23-hidden)

Only the hiders hide: things whose page says they hide (the story's hide-and-seek kinds: *A Thousand Crates*, *Very
Still*). A hider with no Fright on it shows a question mark for its intent. The answer is visible and chosen: any
Fright on it finds it ("Found you!"), and its intent shows from then on. The player sees which ones hide before the
turn and chooses to scare them first, an order of play. No place hides every intent. The balance read measures how
much of each fight is hidden and how often the answer is used (5.23's reading).

### 2.10 What the player reads at a glance (L74)

A chip and a number for each thing's Fright over its nerve; a class mark (Safe, Euclid, Keter) with its rattle; on the
pen, its bars over the strain inside, the days on its door and the pot; the door's setting by the play triangle; an
open dare as a chip with its forfeit. Sentences sit behind a hover.

## 3. The risk module: dares

The challenge video's own bet. A dare is the risk resource (L62, B1.4).

- **Taking one.** A dare card pays now and opens a dare: "catch two things by the end of your next turn". Last to
  Leave (0 chalk): two more sticks this turn. I Bet I Can (1): six Fright on every loose thing.
- **Judged** at the end of the next turn, on what the pen module said at each turn end since the dare was taken (its
  `shut` events, heard).
- **Won:** two more cards drawn next turn (the risk module's `draw`).
- **Lost:** the forfeit, 7, lands at the start of the turn after the judgement, as a hit from the dare (a chassis
  path). Paid on a later turn (L62).
- **No cap.** Nothing refuses a dare; a dare that cannot be met costs its forfeit and nothing more.
- **L62 by structure.** Its state is its own list of open dares. It reads only the pen's public events and the turn.
  Its bill is a hit on the Beast. Its `writes` name nothing of the pen's; the contract's comparison guards each of its
  members. It never opens, empties or weakens a pen, and it never takes a catch back.
- **Relics that lean in** (B1.4): *Stunt Mat* (the first forfeit each fight costs nothing: the cost softened), *Double
  or Nothing* (a won dare draws four: the upside raised), *Crowd Pleaser* (each open dare puts one Fright on every
  loose thing at the turn's start: a reason to keep several open).
- **How it is not the first game's Drunk or the second game's noise.** Drunk always bills, by a fixed count, and is
  refused at a cap; a dare bills only when lost and has no cap. Noise tells an arrival; a dare brings no one.

In the simulation the searching player takes a dare in 274 of 420 fights and wins 61% of them; the greedy player takes
39 and wins 2 (section 12.5).

## 4. Growth systems that multiply (L9)

| System | What grows | Where it is made | How it multiplies the others |
|---|---|---|---|
| The deck | cards of each archetype | rewards after fights; Nan's stock up the tray lift | carries the route's scalers and partners |
| Ruth's pages | a card's better face (the chassis tier) | a Rest room: she reads it its page (story 6.4) | raises a card's number, so a doubler doubles more: A Week Goes By's 7 days, raised, feeds every Time Flies after it |
| Trophies | relics | hard rooms, store rooms, boss rooms; and the first hundred-day cell of each act (section 7) | start a route's count high (the tally at 10), remove a constraint of the pen (5.2), or lean into dares (3) |
| The block | cells made from shut pens, with their days and their crowding | a fight's close (`run.close`) | pays prize money by crowding, which Nan turns into cards and trophies; the first hundred-day cell of an act is a trophy |

They multiply: a route's count, times a card's tier, times a trophy that starts the count or lifts its limit, paid
into the block, which buys more of the route. Nan's opening choice (story 6.4: "What the three are is the
mechanic's") is one trophy for each route, so a run can lean from its first room:

- *The old padlock*: the first door shut each fight keeps its bars up (lockdown).
- *The tally stick*: each fight's tally starts at ten days (the hundred days).
- *The biscuit tin*: each fight's pot starts at five (the pot).

Snowballing stays (L133). A route does not stop at a cap; each has a cost of its own (P1, section 5).

## 5. Archetypes and their routes (L25, LN13)

### 5.1 The three routes

The long room is section 12.3's lab: waves of four things at three times their nerve and strain, nine turns. Growth is
the work (nerve and strain overcome) of turns 7 to 9 against the starter's work over turns 1 to 3; the starter's own
reads 0.90. A scaler's reading is the count it read when it was played, mean over plays.

| Route | The scaler: the count the game keeps | What the player arranges to feed it | What it breaks | Its cost (P1) | Growth: alone / partners / random | The scaler's reading: alone / partners / random |
|---|---|---|---|---|---|---|
| **The pot** | the pot in the pen. *Raise the Stakes* doubles it; *You Haven't Heard the Prize!* scares one thing by 2 plus the pot | prize adders (*A Prize Nobody Asked For*) before the doublers, and bars enough for what it lures | **nerve**: a big pot brings every loose thing in, frightened or not | it lures everything near enough at once, ready or not; against Act 1's boss it bursts the pen (12.6) | 0.99 / **6.46** / 1.06 | *Raise the Stakes* never played / 18.8 / never played |
| **The hundred days** | the days on the door. *Time Flies* doubles them; *Day One Hundred* frightens every loose thing by a quarter of them | day adders (*A Week Goes By*, *Tally*) before the doublers, unspent chalk, and a door held with someone behind it | **strain**: at a hundred days the door locks on whatever is in it, a boss included | the days come slowest from the door held open, which rattles and can burst; adders frighten nothing | 1.06 / **2.15** / 1.22 | *Time Flies* 2.7 / 34.4 / 5.4 |
| **Lockdown** | the bars kept up from a pen already shut. *Weld* doubles them; *Shelter in Place* ducks by half of them; *Rattle the Bars* frightens every loose thing by a third | *Permanent Fixture* (bars stay up when the door shuts), then bars, then *Weld* | **the rattle and the burst**: the pen holds anything, and the bars turn to Block and Fright | chalk into bars before anything is caught; without Fixture the scalers read nothing | 1.06 / **1.46** / 1.29 | *Rattle the Bars* never played / 31.7 / never played |

Each scaler reads nothing, or next to nothing, without its partners: no adder, no pot; no Fixture, no kept bars; the
tally grows a few days a fight from unspent chalk and held doors alone. None grows each turn with nothing done for it:
the tally's day a turn comes only from a door held with someone behind it, which rattles and can burst. None pays for
being played last behind whatever is in hand: each reads a count that only its own partners raise. The random
arm's growth above the base (1.06 to 1.29) is the plain finds among the random cards, not the scalers, whose
readings there are nothing to 5.4.

Lockdown is the weakest route and reads 1.46. It is kept because it is a different shape: the defensive route, which
turns the pen's own bars into Block and Fright. A3 can raise it by its numbers.

### 5.2 Trophies that remove a constraint (L21)

- *The One with the High Ceiling* ("I brought the one with the high ceiling", story 5.5): the pen never bursts; what
  the bars cannot hold rattles twice as hard instead. It removes the burst and keeps a cost.
- *A Second Door*: a second pen stands; the door's setting names one pen to shut. It removes the one pen.
- *Ten Thousand Years* ("Then a hundred days will fly by!"): each fight's tally starts at fifty. It removes most of
  the climb to the lock.

### 5.3 The dares as a fourth way

Dares are the risk module, not a route the measure counts. A deck can still lean on them: dare cards for chalk and
Fright now, Fright on every loose thing so two run in at once, and the three relics of section 3. They feed the pot
and the tally (more chalk, more cards), so they multiply both.

### 5.4 Buffs, debuffs and variety (L27, L28)

- **Statuses** (the chassis table, four behaviours). On things: *Fright* (deals less; applied by every scare and the
  scarecrow, read by the bolt and by cards such as *Spooked Stiff*), *Riled* (hits harder; things rile themselves, and
  the Beast can rile one on purpose, for a card that reads it). On the Beast: *Netted* (takes more; the guards' nets),
  *Bitten* (harm over time; the drain hands). Each has cards that apply it and cards that read it; A3 writes them.
  Harm over time is never put on a thing: it would lower its health.
- **Module counts** that cards build and read: bars, the tally, the pot, kept bars, things in the pen (*Squeeze In*:
  five bars for each; *Head Count*: a card for each).
- **Variety pays** (L28): *Mixed Company* puts up six bars for each different kind in the pen, and the block pays
  double for a cell of two kinds or more (*Odd Couple*, a trophy). Relics push one count; these pay for mixing.

## 6. An example fight, turn by turn

The searching player, from the simulation (`example-chairs.txt`, seed 31). Act 1: two office chairs and a night
guard. The Beast at 70 health, three sticks of chalk, five cards. His deck: the starter (four *Jump Scare*, three
*Put Up Bars*, two *Duck*, one *Everybody Back In!*) with *Lights Out*, *Last to Leave* and *Steel Bars*.

| | Nerve | Strain, class | Intents |
|---|---|---|---|
| Chair (two) | 9 | 4, Safe | hits 6, hits 6 |
| Night guard | 16 | 7, Euclid (rattles 2) | hits 8, hits 11 |

**Turn 1.** Hand: three *Jump Scare*, *Duck*, *Put Up Bars*. Shown: the chairs will hit 6 each, the guard 8.

- *Jump Scare* on chair 1 (Fright 6), *Jump Scare* on chair 1 again (12, over its nerve of 9), *Put Up Bars* (6 bars).
- The door: **held**. Chair 1 bolts in. The pen holds it (6 bars against strain 4). It loses its move.
- The enemy turn: chair 2 hits 6, the guard 8. Health 56. Chair 1 is Safe and does not rattle. A day on the door.

Why hold: shut now and the pen is empty, so nothing frightens the other two; held, chair 1 costs nothing to keep.

**Turn 2.** The scarecrow: one thing in the pen, so chair 2 and the guard each gain 1 Fright. Hand: *Steel Bars*,
*Lights Out*, *Last to Leave*, *Put Up Bars*, *Everybody Back In!*. Shown: chair 2 hits 6, the guard 11.

- *Lights Out*: 4 Fright on each loose thing (chair 2 at 5 of 9, the guard 5 of 16).
- *Everybody Back In!*: 4 more each (chair 2 at 9: it will run; the guard at 9).
- *Last to Leave*: two more sticks of chalk now; a dare opens: catch two things by the end of the next turn, forfeit 7.
- *Steel Bars*: 13 bars, 19 in all.
- The door: **held**. Chair 2 bolts in. Two chairs, strain 8, against 19 bars: it holds. Both lose their move.
- The enemy turn: the guard is frightened, so its 11 lands as 8. Health 48. A second day.

**Turn 3.** The scarecrow: two in the pen, so the guard gains 2 (11 of 16). Hand: *Duck*, two *Put Up Bars*, two
*Jump Scare*. Shown: the guard hits 8.

- *Jump Scare* on the guard: 17 of 16.
- The door: **shut**. Two sticks unspent go on the door as days. The guard bolts in. Two chairs and a guard, strain 15,
  against 19 bars: it holds, and the door shuts on all three. The room is clear.
- Won on turn 3 at 48 of 70. The dare is won: three caught since it was taken. One cell of three goes to the block,
  which pays nine prize money for it.

**A boss, by the hundred days** (`example-boss-days.txt`, seed 19, the days deck). The Counting Man: nerve 80, strain
32, Keter, hitting 24 every fourth turn, with two moths. The days deck holds one moth on turn 1 and shuts the door on
both on turn 2, then builds the tally with *A Week Goes By* and two *Time Flies* (3, then 40 by turn 3, 112 by turn 6) while ducking. On turn 8 *Time Flies* takes the tally to 224, and *Day One
Hundred* puts 56 Fright on the Counting Man (81 of 80). It bolts into a pen with 12 bars against its strain of 32,
and the door, past a hundred days, locks on it. Won at 23 of 70. Without the lock the pen bursts and it hits for 24.

## 7. The built things of a fight, and what is made from what was found

The story's built things (story section 12):

| Thing | Its place in the mechanic |
|---|---|
| A cage | The pen: one stands open in every fight, with its bars. Shut, it is the cell's door. What is in it is out of the fight. |
| A chalk mark | The days on the pen's door, and on the cell's door at home: the hundred days are counted in them (LN7). Unspent chalk is chalked there. |
| A door | The end-turn payload: shut or held. In the last fight the Porter opens doors: his move *After you* opens the pen and bursts it (an enemy's `mech` operation on the pen), and the hard rooms left behind come through the doors he opens (A1, A4). He goes through last: he walks into the pen only when nothing else is loose and the Beast holds the door, and that is how he is caught (story 3: "The same two words put him in a cell at the end"). |
| His camera | Set down on the pen while he works (T6's picture). It does nothing: no card is made with it, and it is no resource (`capture-14`, `comedy-34`). |
| A net | The guards' move: *Netted* on the Beast (he takes more). The Site's people fight him; they have more nerve than the things. |
| A shelter door | Content: marked, never fought. |

What is made from what (story section 12):

| Made | From |
|---|---|
| A cell | A shut pen, with everyone who was in it and the days on its door: "That's two guards in one cell, with a chalk mark on the door for each of them." (*Two Guards*) |
| Prize money | The block pays at each fight's close: the square of each new cell's head count (a cell of three pays nine). Crowding pays; a single pays one. Pockets and drains still pay as the story has them. |
| A trophy | Hard rooms, store rooms, boss rooms (the story's), and the first cell of each act shut with a hundred days on its door. |
| A card's better face | Ruth reading its page at a Rest room: the chassis tier. |
| Nan's stock | Prize money, at the tray lift's hatch. |

## 8. Between fights (B5.14-office) and the run

The pen sells nothing between fights; it has no `hub`. The scarce services are the story's: a Rest room (sleep, or
Ruth reads a card its page: one or the other) and a Shop room (Nan, up the tray lift from Cell One at the bottom of
the Site, the same place in every act). Each is a room on the plan, taken at the cost of another room, which the player
times by his route (story 6.1, 6.4). The block's prize money is spent there.

The block is run state: its cells, each with its kinds and days. The run line carries it: "cells 9, one at a hundred
days" (`run.carried`). Whether a cell can open is left closed: nothing the Beast shuts comes out, because the story
asks that a breaking hold be the Porter's, one door at a time, and in this draft that is the pen in his fight, never
the block.

## 9. The copy checks (research.md section 2.3)

Outside works, capture (`belongs/capture.json`; each line names the row and its idea, not the work, so the names
check passes on this file):

- capture-1, a weakened creature, a thrown ball, the shakes: nothing is thrown and nothing is left to chance; the hold
  is bars against strain, shown before play.
- capture-2, catching by throwing an item in an open world: nothing is thrown.
- capture-3, caught creatures that fight or work at a base: nothing caught fights for him; the block pays money by
  crowding.
- capture-4, recording a weakened monster and turning into it: no recording and no turning into anything; the camera
  does nothing.
- capture-5, weaken, trap, then sedate: no trap and no sedative; things run in by their own fear and the door shuts on
  whoever is in.
- capture-6, stun with a light, then a tug of war: no tug; the hold is a number.
- capture-7, beams, a trap, and rifts as a ghost's lives: no beam, no trap, no rift to close.
- capture-8, act until it can be spared: no act menu and no spare command.
- capture-9, negotiate, pay a demand, fuse: no talk and no fusing; the pot is a number on the pen, not a demand.
- capture-10, a shaped hold packed with what is caught: no grid; the pen's only limit is its bars.
- capture-11, work types, a counter for each contained thing, meltdown timers: none of them; one tally on the open
  pen's door.
- capture-12, a beaten guest made a book and burned: no books, nothing burned.
- capture-13, followers with upkeep who dissent and run: no upkeep and no dissent.
- capture-14, a camera that makes a beaten being a card: no caught thing becomes a card.
- capture-15, exiled until the card that took it leaves: shut is for good; no card leaving frees anything.
- capture-16, dormant for a count of turns, then awake: no count wakes a thing; the hundred days lock a door, they do
  not free one.
- capture-17, cubes that break out into neighbours: no breach spreads.
- capture-18, seals against a doom track: no track, no seals.
- capture-19, a task before each monster can be beaten: no task for each monster; the one rule a page adds is the
  hiders' (2.9).
- capture-20, dice that must match a ghost's colour: no dice.
- capture-21, the reference's energy against intents: the chalk and the shown intents stay, but nothing is hit; a
  turn asks who runs in, whether the bars hold, and when to shut.

Outside works, comedy and genre:

- comedy-28, the film's lab that frees every cage at once: the pen is the Beast's, and the Porter opens one door at a
  time.
- comedy-30, power from screams and laughter: Fright is spent on running, never harvested.
- comedy-34, views earned by filming danger: views are dress, never a resource.
- comedy-36, rising quotas on a deadline: no quota and no deadline.
- comedy-38, the loser made into a card: no card from a caught thing.
- genre-13, work for energy, a gauge that sets breach timers: none of it.
- genre-15, the blink bar: no blink meter; a hider is found by any Fright.
- genre-19, retries read as an anomaly: not used.
- genre-22, respawn tickets from escorts: caught things pay money, not lives.
- genre-23, contain, extract and collect them all: no extraction and no collection to finish; the block is a record
  that pays by crowding.

Outside works, format: format-28, the candy game, not used; format-38, a machine host with loot boxes: the Beast
hosts himself, with no machine voice and no boxes.

The yard's own games and the house SCP game (`belongs/house.json`):

- house-10, the first game's symbols that fill a case's steps in order: no symbols and no steps.
- house-11, Drunk: a dare bills only when lost and has no cap (section 3).
- house-20, delve's course of blocks fired left to right: no row and no order of firing; the payload is shut or held.
- house-21, delve's noise and its told arrivals: dares bring no one.
- house-22, walls before the hero and the forge: bars hold what is in the pen, not hits on the Beast; no forge.
- house-37, the house game's advance in the open to a threshold by class: things run in by themselves, the class sets
  how a thing rattles, and there is no score.
- house-38, infiltration through face-down layers: not used.
- The yard's questions (what-binds.md section 4): his want, to cage, is neither earlier hero's; the cage is built and
  filled by the hero; the turn is neither "which symbols fill this step" nor "which cards go in which block, fired left
  to right"; the run is the story's plan of each floor, not the lead board.
- The house SCP game's three (section 5): no race of public tokens, no shared breach clock that ends the run, no duel.

## 10. What it costs to build (engine-costs.md section 3)

| engine-costs row | This draft | Size | What core gains |
|---|---|---|---|
| An enemy taken out of a fight without dying | the shut: `defeatEnemy` and `settle` with a third `how`, "caged", so the log, the narration and the screen tell a cage from a kill | **S** | the `how` (ask, T4) |
| A hold that can break, by a timer or a strength | the pen's bars, strain, rattle and burst in module state; `hesitate` on the held; the rattle and the days at the defining module's `turnStart` | **S** | nothing |
| A caged thing that becomes a card or a power | a cell pays prize money (`gainGold`) and, once an act, a trophy (`bonusRewards`, a relic) at `run.close`; no named card | **S** | nothing |
| A fight won when every enemy is held | off the board when shut; things in a held pen stay on the row and lose their move until shut, so the room clears at the last shut and no `won` member is needed | **S** | nothing |
| Cage slots on the board | not used: one pen, and the payload is two settings | none | nothing |
| A run-level collection that grows and can breach | the block in `run.mech`, `run.close` and `run.carried`; it never breaches | **S** | nothing |
| A counter on screen | bars over strain, the tally, the pot, Fright, kept bars, open dares: chips the game's fight view draws | **S** | nothing; the lock at a hundred is LN7's, the variant beside it |
| An audience or views meter | not used | none | nothing |
| (not in the table) cards that speak to a module | bars, days, the pot, kept bars and dares are module state put there by cards | **S** | the `mech` operation allowed on cards, routed to the module it names with the card as its source, as the enemy's is (ask, T4) |

The client draws the pen, its door and its numbers on the fight (T7): **M**, as the research says of any caged figure.
The whole: core **S** (two small asks), the modules **M**, the client **M**.

**The search bots.** The payload has two settings, so the beam meets no board (research.md finding 9); the turn's
plays are the chassis's card tree. The one-turn leaf needs a price for what lies past it: the scarecrow, the tally,
the pot and kept bars (`value`, section 11).

## 11. The contract (X4-contract.md)

| Member | `pen` (role `defining`) | `dare` (role `risk`) |
|---|---|---|
| `secondWay` | false: the room is cleared only by catching | false |
| `writes` | the Fright status (the scarecrow), intents (the held lose their move), the defeated list (the shut) | nothing of the pen's; its bill is a hit |
| `tuning`, `rules` | the rattle by class, the scarecrow's point a thing, the hundred, the bars a cell takes; one rule a line, as section 2 | the forfeit, the need (two), the cards a win draws |
| `check` | every thing has nerve and strain in its `mech` data; every card's `mech` operation names an event the pen knows; no harm over time on a thing | every dare card names a need and a forfeit |
| `init` | an empty pen; the tally, the pot and kept bars from the run's trophies (the tally stick, the biscuit tin) | no open dares |
| `run` | `init` an empty block; `close` adds the fight's cells, pays the crowding, a trophy for the act's first hundred-day cell; `carried`: "cells 9" | none |
| `hub` | none | none |
| `hooks.turnStart` | rattle; a day if held with someone in; the scarecrow | the forfeits due land |
| `hooks.turnEnd` | unspent chalk to days; bolt; the lock; burst or hold; shut or hold; `hesitate` the held; events `bolted`, `burst`, `locked`, `shut` (with the head count) | judges the dares due on the heard `shut` events |
| `canPlay` | none | none |
| `enemyOp` | the Porter's *After you* (opens the pen: a burst); a guard's *Cut the bars* (bars down by n) | none |
| `endTurn` | `none` hold; `menu` hold, and shut while anyone is or will be in the pen; `problem` none (a short pen bursts whatever the setting, and the forecast says so); `name` "Hold the door", "Shut the door"; `read` "shut", "hold"; `forecast` who bolts, the hold or burst, the lock, who is caught; `search.seeds` both settings, no `grow` | — |
| `draw` | none | the chassis's draw plus two for each dare won |
| `intentHidden` | a hider with no Fright (2.9) | none |
| `coming` | 0: nothing is told | 0 |
| `progress` | things caught over things in the fight; a burst takes none back, so it never falls | — |
| `value` | in health: a held thing's coming hits avoided; bars toward the strain inside; the tally priced by the strain the lock would save, the pot by the nerve it covers, kept bars by the Block and Fright they buy, each only as far as what is left loose can use it | the open dares' forfeits, less as the catch they ask for comes near |
| `cardText`, `scales` | the words of every card with a pen operation, at each tier; `scales`: *Time Flies* and *Day One Hundred* "days on the door", *Raise the Stakes* and *You Haven't Heard the Prize!* "the pot", *Weld*, *Shelter in Place*, *Rattle the Bars* "bars kept up", *Squeeze In* and *Head Count* "things in the pen", every other card none (LN14) | the dare cards: none |
| `cleared` | none: the pen brings no one | none |
| `observe`, `narrate`, `tell` | the pen, its door and its numbers; "The moth bolts into the pen." "The door shuts on two chairs and a guard." "The pen bursts." | the open dares; "Dare won." "The forfeit lands." |

**L62.** The dare module's state is a list of dares; its only inputs are the turn and the pen's public events; its
only output is a hit and a draw. Its `writes` name nothing of the pen's, so `mechanic.contract` holds it, and the
comparison of the pen's JSON guards every member it runs.

**What `plan.ts` holds** (T4 writes it): the defining module `pen` and the risk module `dare`; the growth systems the
deck, Ruth's pages, trophies, the block; the archetypes the pot, the hundred days, lockdown, and dares; the statuses
Fright, Riled, Netted, Bitten; and these promises:

1. No card deals damage; a fight is won by catching, never by killing.
2. Everything whose Fright and the pot reach its nerve bolts into the pen at the turn's end.
3. The pen holds while its bars are at least the strain of everything in it; otherwise it bursts, and those in it act.
4. A shut door catches everything in the pen; a held door costs those in it their next move.
5. Each loose thing gains a Fright at each turn's start for each thing in the pen.
6. Things in an open pen rattle its bars by their class each enemy turn.
7. A hundred days on the door lock it on whatever is in the pen (as given; the variant: every day is a bar rattling
   cannot take).
8. A dare bills only if lost, a turn after it is judged, and never touches the pen.
9. What the forecast shows before play is what the turn's end does.

## 12. The simulation

### 12.1 What it plays

`sim.py` plays section 2 and section 3 on single fights: the Beast at 70 health, three chalk, five cards; Fright as a
deals-less status (hits times 0.75); the pen, its bars, rattle by class, burst, the scarecrow, the tally with both
hundred-day rules, the pot, kept bars, dares. 26 cards (the starter's four and 22 finds) and seven Act 1 fights: three
hall moths; two night guards; two drain hands and a moth; two chairs and a guard; a rat swarm and a moth; the Hall
Monitor (elite, Keter); the Counting Man and two moths (boss). The cards' and foes' numbers are the draft's. It is a
model of this draft, not of the game's engine.

### 12.2 The three players

- **Random:** plays a random playable card until it stops (a 15% chance each play) or cannot, then a random door.
- **Greedy:** plays the card that most raises a mid-turn reading of the state, until none does, then the door whose
  end reads best: one ply.
- **Search:** a beam of 24 over the whole turn's plays; every node is also ended on both door settings and read at the
  next turn's start (after the enemy turn, the rattle and the scarecrow). A card that draws ends a line and the turn is
  searched again after the real draw. Its leaf prices the tally, the pot and kept bars by what the deck turns them
  into, as section 11's `value` says.
- No player reads the draw pile's order. Every player meets the same fights with the same shuffles.

### 12.3 The players, over the same fights

Population: four decks (the starter, and the starter with each route's scalers and partners) times three players
times seven fights times 60 seeds: 420 fights a cell.

| Deck | Random wins | Greedy wins | Search wins | Search: health lost in a win | Search: turns | Search: share of turns held | Bursts, greedy / search |
|---|---|---|---|---|---|---|---|
| The starter | 38.3% | 54.3% | **92.9%** | 23.2 | 5.3 | 40% | 1,523 / 265 |
| The pot | 39.8% | 74.5% | **85.2%** | 21.4 | 3.7 | 41% | 1,139 / 595 |
| The hundred days | 31.4% | 73.8% | **91.0%** | 29.7 | 5.3 | 49% | 862 / 74 |
| Lockdown | 27.6% | 81.0% | **89.3%** | 28.1 | 5.1 | 35% | 483 / 51 |

- **Search beats greedy** with every deck: by 38.6 points with the starter, 17.2 with the hundred days, 10.7 with the
  pot and 8.3 with lockdown, whose kept bars forgive a frightened thing let in early. The greedy player's bursts tell
  why: it frightens a thing in before the bars are up.
- **The door is a choice.** The searching player holds on 35% to 49% of the turns something is in the pen, and shuts
  on the rest: neither none nor all.
- **By kind of fight**, the starter with the search player: ordinary fights 95.7% (13.5 to 24.8 health lost), the
  elite 100% (20.4 lost), the boss 71.7% (60.7 lost). The greedy player wins no boss fight.
- **The hundred-day lock** went off in 137 of the days deck's 420 search fights.

### 12.4 Each route's scaler three ways

Section 5.1's table. Population: the long room, waves of a moth, drain hands, a guard and a chair at three times
their nerve and strain, the Beast at ten times his health, nine turns, the search player. The base: the starter, 60
runs (its growth 0.90, 90% interval 0.86 to 0.94). Alone (the starter, the scalers and four plain cards) and with
partners: 60 runs each. Among random cards: eight decks of the starter, the scalers and four random finds, 7 runs
each. Intervals are 90%, by resampling runs.

| Route | Alone | With partners | Among random cards |
|---|---|---|---|
| The pot | 0.99 (0.94 to 1.04) | **6.46** (6.14 to 6.75) | 1.06 (0.98 to 1.15) |
| The hundred days, as given | 1.06 (0.99 to 1.12) | **2.15** (1.94 to 2.37) | 1.22 (1.11 to 1.33) |
| The hundred days, the variant | 1.16 (1.08 to 1.23) | **1.87** (1.66 to 2.08) | 1.33 (1.23 to 1.44) |
| Lockdown | 1.06 (0.99 to 1.12) | **1.46** (1.35 to 1.56) | 1.29 (1.12 to 1.45) |

No scaler reads as high among random cards as with its partners (section 5.1's readings).

### 12.5 The dares

Population: the starter with two *Last to Leave*, one *I Bet I Can* and one *Lights Out*; seven fights times 60
seeds, 420 fights a player. The searching player takes a dare in 274 fights and wins 168 (61%); its forfeits cost 427
health over the 420 fights (1.0 a fight). It wins 81.4% of the fights. The greedy player takes 39 and wins 2; it wins
43.1%.

### 12.6 Against Act 1's boss

`boss-probe.txt`, 60 seeds each, the search player.

| Deck | As built | With two *Take Cover* |
|---|---|---|
| The starter | 43 of 60 | 48 of 60 |
| The hundred days | 22 of 60 | **51 of 60** |
| Lockdown | 15 of 60 | 31 of 60 |
| The pot | 3 of 60 | 1 of 60 |
| The pot with *A Week Goes By* and *Time Flies* (the lock) | — | 27 of 60 |

A half-built route dilutes a ten-card deck's Block, and the Counting Man hits for 24. With Block back, the hundred
days matches the starter (51 against 48): the lock answers a Keter's strain. The pot alone loses the boss: what it lures bursts the pen.
With the hundred days beside it, the lock holds what the pot brings in (27 of 60): the routes multiply.

### 12.7 What it cannot say

- It plays single fights, not runs: no rewards, upgrades, trophies or block.
- Its players look one turn ahead; a route that takes several turns to set up is seen only as far as the leaf's
  prices.
- The long room's work is this draft's stand-in for the harness's growth line, which reads damage a turn (targets.ts
  `routes.line`). This game deals none. T4 and A3 need the measure to read the caging done a turn (open, section 17).
- Its numbers are the draft's. The pot's 6.46 is far above the others: A3 sets its height.

## 13. The owner's rows and the lines carried

| Row | Met by |
|---|---|
| L13-story, L13-style | The story's synthesis (T2 r4) and the kept style (T6 r2) were read first; the built things, the class, the camera, the chalk and the Porter's doors are theirs |
| L17 | One defining mechanic, the pen, made before any content; T4 replaces the scaffold's pack from it |
| L5, L80 | The reference was read for its reasons through the yard's reading of it (delve's `research/deckbuilders.md` section 3.3): a turn reads as new when it changes what is scarce, and runs go off where two systems multiply. Here what is scarce is the room behind one door, and the routes multiply (12.6). One card pool |
| L21 | Section 5.2's three trophies |
| L25 | Three routes and the dares (section 5) |
| L27, L28 | Section 5.4 |
| L133, P1 | Snowballs stay; each route has a cost of its own, and none is capped (section 5.1) |
| P17 | Section 17 ends with what was done and what is open |
| B5.14-office | Section 8: the story's Rest and Shop rooms, one home at the bottom of the tray lift |
| LN7 | Section 2.6, built as given with its date, the variant beside it |
| LN10 | The cards send up formats by their names (*Last to Leave*, *A Prize Nobody Asked For*, *Raise the Stakes*, *Day One Hundred*, *I Bet I Can*); the names are stand-ins until A3, held to `belongs/format.json` |
| LN12-cage | No card deals damage; a fight is won only by shutting the door |
| B5.25-kind | The verbs are containment's (class, bars, breach as a burst) and the challenge's (the dare, the prize, the hundred days); the run is a roguelike's; nothing is a real entry's or a real video's |
| B1.4-risk-relics | Section 3's three relics |
| B5.16-own-turn | Sections 1 and 9 |
| B5.23-hidden | Section 2.9 |

## 14. The late notes

Each row of `run/late-notes.md` as this draft takes it: LN6 (the Beast cages), LN8 (the Foundation's people are caged
too: guards and staff have more nerve and nets), LN9, LN11 and LN12 (no damage, no kill; the horror is the things'
hits, the comedy the scarecrow and the prizes), LN13 (section 5), LN19 (the old things run in easily and are hard to
keep, 2.1). LN14 is T4's (`scales`, stated in section 11). LN15, LN16 and LN20 to LN28 are other stages' and the
harness's; this draft keeps clear of them: the play triangle ends the turn and the door's setting sits by it (LN17,
LN24, LN27), and the views are never a resource (LN25, story 5.4).

## 15. Forks for T5

| Fork | Arms | Its measure, and which way |
|---|---|---|
| The hundred days | the lock at a hundred (as given), or every day a bar rattling cannot take | the owner at stop 1; the share of fights the tally changes the line |
| The pot's reach | every loose thing, or the one it is offered to | the boss's win rate for a pot deck with bars beside it; the arm that leaves one route winning every run is the weaker |
| Unspent chalk as days | kept, or dropped | the share of turns a player leaves chalk on purpose; if near none, drop it |
| The rattle by class | 0, 2, 4, or flatter | the share of turns held: between none and all |
| The dare's need | two things by the next turn's end, or one shut | the share of fights a searching player takes one and the share it wins |

## 16. Decided in my seat

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| No card deals damage | Damage that tires a thing with a floor | LN12 (3); research finding 7: a win without health at zero | Give Fright a health cost and a floor; section 2.1 changes |
| Chalk and shown intents kept | No energy (delve's way) | The style draws chalk sticks for energy; the turn's scarce thing is the pen's room either way | Drop chalk; each card's cost becomes nothing and the hand is the limit |
| Days and the pot last the fight | Each resets with a shut | A count that restarts with each pen could not grow over a fight (the first simulation round) | Reset them in 2.3 step 5 |
| Cramming free of a crowding cost | Each thing strains one more per other in the pen | With crowding, the searching player shut singles and the door stopped being a choice (a middle round) | Add the cost in 2.2 |
| Two core asks (a card's `mech` operation; "caged") | Cards spent through the payload | The payload as cards is both earlier games' turn | Fill the pen through the payload; section 9's house-10 and house-20 lines then need answering again |
| Nan's three things are one trophy a route | Three plain trophies | The story leaves them to the mechanic; a lean from the first room | Name three others in section 4 |

## 17. Done and open

Done: one mechanic, the pen and the door, with its risk module, four growth systems, three arranged routes and a
fourth way through dares, an example fight and a boss turned by the hundred days, the copy checks, its cost, its
contract, and a simulation of three players over the same fights with each route read three ways.

Open:

- The growth line reads damage a turn, and this game deals none: the routes measure (`pnpm discover:routes`) needs to
  read the caging done a turn (nerve and strain overcome) before the bold bands can read this game. An ask for T4 to
  file with the harness.
- Two core asks for T4 to file: the `mech` operation on cards, and a third `how`, "caged", on a defeat.
- The pot's height (6.46 in the long room) is far above the other routes', and the pot alone loses Act 1's boss.
- Lockdown is the weakest route (1.46).
- The Porter's fight, the hiders and the old things' low nerve are written here as directions for A4, not simulated.
- The block's prize money and the hundred-day trophy are not simulated: the simulation plays single fights.
