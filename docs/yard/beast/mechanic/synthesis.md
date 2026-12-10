# The pen: beast's mechanic, decided

Stage T3 (mechanic) of *Everybody Back In* (id `beast`), the synthesis of round 1, revised in round 2 against the nine
findings of round 1's referee (LN31), 2026-12-10. One mechanic, built from the five drafts beside this file
(`draft-1.md` to `draft-4.md`, `draft-codex.md`), the three judges' reports (`run/results/T3/r1/p0/judge-*.md`) and a
simulation of the result (section 14). It starts from caging (LN12 (3)): no fight is won by a kill, and nothing in a
fight can be killed. Section 24 lists what round 2 changed, finding by finding, with its numbers beside round 1's.

Every number of a card, a thing or a rule here is a draft number, set so the simulation's players spread. T4 writes
the probe pack at these numbers; A3, A4 and A6 set the game's. No target's number is written here: targets live in
`yard/harness/targets.ts`, and the simulation reads them there.

The simulation is beside this file, in `synthesis/`: `sim.py`, `show.py`, its two result files, one printed reading
for each rule it tried the other way (`cmp-*.txt`), and the example fight. From the checkout's root, writing into a
scratch folder and never the checkout:
`YARD_TARGETS=yard/harness/targets.ts python3 docs/yard/beast/mechanic/synthesis/sim.py --pool dev --seeds 40 --out <scratch>/results-dev.json`,
then `python3 docs/yard/beast/mechanic/synthesis/show.py <scratch>/results-dev.json`. One process; the whole of it is
about forty minutes of one core, most of it the fights of grown things (`--only` names a part).

## On one page

- **What is scarce in a turn.** Quiet. Every card the Beast plays is loud, and its loudness frightens everything in
  the room. Whatever is frightened to its nerve runs into his one open pen when he presses play, whether or not its
  bars can hold it.
- **The turn.** He goes through his deck every two turns: half of it each turn, five and five from the starter.
  There is no energy: play any of them. A card does its act (frightens one thing, puts up bars, guards him) and is
  **Loud** by a number, which is Fright on every loose thing. Set the door to **held** or **shut** and press play.
  Everything at its nerve runs in. If the bars cover the strain of all of it, a shut door catches the lot as one
  cell, and a held door keeps them in, out of the room's next move. If the bars fall short the pen **bursts**: the
  bars are gone and everything in it is out and angry.
- **A fight ends in a cage.** A thing leaves a fight only behind a shut door. The room is clear when the last one is
  shut in. Nothing has health to lose: a thing has **nerve**, a bar that Fright fills.
- **Why hold the door.** Things in the pen frighten the loose ones, a point each a turn. The bars stay up, where a
  shut pen takes its bars down the stair. One cell of three pays nine at home, three cells of one pay three.
- **Why not hold it.** Every thing held rattles the bars each turn, by its class: Safe 1, Euclid 2, Keter 4. More
  run in on top. A pen that falls short at the press bursts.
- **The hundred days** (LN7, built as given, dated). A day is chalked on the door for each bar the rattle takes, and
  day cards add more while someone is behind it. A door with a hundred days on it locks by itself and catches
  whatever is behind it, whatever the bars. The no-clock variant is beside it (section 4).
- **The risk module: dares.** A dare card is a strong card with a bet on it: "this door shuts on two by the end of my
  next turn". Won, it pays prize money. Lost, a forfeit lands a turn later, or in the next fight if the room clears
  first. A dare never touches the pen.
- **Four routes that break it, each arranged** (section 7). Two break nerve: the pot (a prize in the pen that the
  loose things run in for and take) and Hype (one thing at a time, louder every card). Two break strain: the
  hundred days (the lock) and the full house (bars for every head held). The first two clear `routes.line` with
  their partners in the measure's shape and read flat alone; the second two are read in fights of grown things,
  where they win the most bosses.
- **Four growth systems that multiply** (section 6): the deck, Ruth's pages, trophies, and the block.
- **What grows by act** (10.5): nerve and strain, half again and twice; hits by less. The number a deck must meet
  is its bars in a cycle against the strain behind one door.
- **The run** is travelled on the Site's plan, written as the content's `map` (10.6): eleven rows of three or four
  rooms, three rows every path runs through, a Rest row under the stair, Unknown hidden, a Hard room walked past
  waiting at the gate.
- **What the simulation says** (dev seeds, then confirm; 320 fights a player a deck). With the starter the player
  who plays every card wins 69.4% and 65.6% of fights, a one-ply greedy player 96.9% and 95.6%, the searching player
  100% and 99.7%; with health carried through an act they clear 0, 2 and 20 acts of 20 (0, 4 and 19). Against Act
  2's things the starter wins 76.9% of fights and no boss, and the four route decks Act 1 leaves win 95 to 99% and
  25 to 36 bosses of 40. A card found no longer costs the deck by its size: one that does nothing cost the starter
  11 acts of 20 in round 1 and costs it none now.
- **What it costs.** Small asks of core (a "caged" defeat, a say at zero health, a card's word and its target to a
  module, a played card kept out of the pile until the turn ends), the map's rules for this plan, one module of
  middle size, one small one, and the pen on the fight's screen (section 12).

## 1. What is scarce, in one sentence

What is scarce in a turn is quiet: every card the Beast plays frightens everything in the room, and whatever is
frightened to its nerve runs into his one open pen when he presses play, whether or not its bars can hold it.

The reference game's turn spends a pool of energy on cards against shown intents. Here nothing is spent. The limit on
a turn is the room: who is near its nerve, how many bars are up, who is already behind the door. A card that is good
alone (a big scare) is a mistake on the turn it sends a Keter into six bars, and a quiet lean on the bars is what makes
the next scare pay. A turn reads as new when it changes what is scarce (delve's `research/deckbuilders.md`, cited for
the reason and not a number, L80).

It is the Beast's character as the rule. He cannot do anything quietly, and the old things dread him because he is
having the best night of his life (story 5.5). The more he enjoys himself, the more they want to be anywhere else, and
his whole skill is making sure the only place to run is the pen. LN19's joke is how every fight is won.

## 2. The rules, as a player reads them

### 2.1 A thing: its nerve and its class

- **Nerve** is how much Fright a thing takes before it runs. It is drawn as a bar that Fright fills, where another
  game shows health emptying (`Words.health`: "nerve"). Fright does not fall in a fight, but for a thing a burst lets
  out (2.4).
- **Shaken.** A thing at half its nerve or more hits a quarter softer. It is read as the thing acts, so a scare
  played this turn softens the hit that follows it. Frightening is also defence.
- **Class** is how hard a thing is to hold, never how hard it hits (research finding 2): its **strain**, what it
  pushes the bars with, and its **rattle**, the bars it takes each turn it is held. Safe rattles 1, Euclid 2, Keter 4.
  "Keter means it gets out" (story 13) is the rattle. Nerve is each thing's own and not its class's: the Director is
  Safe and the bravest thing in the game (10.4).
- LN19 in numbers, for A4: the bigger and older a thing, the more it dreads him. An old thing's nerve is low for its
  class and its strain is high: it runs in easily and is hard to keep.

### 2.2 The hand

**He goes through his whole deck every two turns.** From a freshly shuffled pile he draws half of what is in it,
rounded up; on his next turn he draws what is left of it; then the discard pile is shuffled into a new one. He never
draws fewer than five. So the starter's ten cards come as five and five, eleven as six and five, seventeen as nine
and eight.

There is **no energy**. Play any card in hand, in any order, on any thing it names or on himself. Each card is
**Loud** by a number from 0 up, shown on the card as a speaker and a number: every loose thing takes that much
Fright when the card is played, the card's own target too. A card with no Loud number is quiet. A card not played goes to the
discard pile at the end of the turn. A card that draws takes from the same pile, so it brings the second hand
forward and makes it smaller; if it empties the pile, the discard pile is shuffled then, and his next turn takes
half of what is left.

**No card is played twice in a turn.** A card played stays out, face up, until the turn ends, and goes to the
discard pile with the cards he kept. With every card free, a card that draws could otherwise shuffle itself back
and be played again without end, each time with its noise and its bars.

**Why half** (round 2; the referee's finding 5, LN31). With no energy, a hand of five from any deck made every card
found a cost: it pushed the bars and the Block further apart. The starter with seven finds cleared 6 acts of 32
where the starter cleared 20 of 20, and one card that does nothing cost it 11 acts of 20. Going through the deck
every two turns, every card he has comes round exactly as often as a starter card does in the starter, whatever
the deck's size, so a card found never makes another come round less often. Nothing makes him play it: what it
costs him is its Loud number on the turn he plays it, which is the game's one price. A deck of ten or fewer still
draws five, so taking a card off his hands at Nan's hatch still tightens a small deck. Section 14.9 holds the
readings. The switch is one name in the pen's tuning (`hand: "half" | "five"`), and it is not a fork: the rule is
settled here.

The first hand of a fight holds a quiet Block card when the deck has one (the owner on a first turn with no defence,
BRIEF 5.24; draft-codex's opening swap).

### 2.3 The pen

One pen stands open in the room: a frame and a few thick bars, the story's cage (story 12). **Bars** are its number.
Cards put bars up, and they stay up while this pen stands open. The pen holds while its bars are at least the strain
of everything in it.

### 2.4 The press

The end-turn control is the play triangle. It says **End turn** (LN17, LN24). The door's two settings, **held** and
**shut**, sit by it on the pen, and the triangle names what it will do: "End turn: shut the door on two". In order:

1. **The run.** Every loose thing whose Fright has reached its nerve runs into the pen. Then the prize in the pot
   (section 7) is offered to the rest, nearest its nerve first: a thing the pot covers runs in too, and takes what
   it was short by out of the pot. This is not a choice: they are frightened, or they want the prize.
2. **The hundred days** (as given): if the door has a hundred days on it and anyone is in the pen, the door locks by
   itself and everything in the pen is caught, whatever the bars and whatever the door was set to.
3. **Hold or burst.** Otherwise, if the bars are short of the strain of everything in the pen, it **bursts**. The
   bars are gone. Everything in it is loose again and acts this turn, half again as hard. Each falls to half its
   nerve: it has seen the bars give.
4. **Shut or held.** If the pen holds and the door is shut, everything in it is caught: one cell, which leaves the
   fight for his block. A new pen stands at once, with no bars. The days stay, and so does what is left of the pot.
   If the door is held, everything in the pen loses its next move.

The screen shows all four before the press: who runs, the bars against the strain, a burst, the lock, who is caught
(core's `endTurnPlan` for each setting of the door; 11.1). What is shown is what happens.

### 2.5 The things' turn

Loose things act on the intents they showed. Things behind a held door lose their move. Then each held thing rattles:
the bars lose its class's rattle, and **a day is chalked on the door for each bar it takes**.

A burst is judged only at the press. Bars rattled below the strain leave the player one turn to put more up, or to
shut.

### 2.6 The next turn's start

Every loose thing takes one Fright for each thing in the pen. They can see who is in it. This is the fight's own
snowball (L133): once one is in, the rest follow faster, for as long as the bars last.

### 2.7 The end of a fight

The fight is won when the last thing is shut in. A held thing is not caught: the room is not clear while anything
stands in the pen. The fight is lost when the Beast's health is gone, and health carries from fight to fight. There is
no second way through (`secondWay` is false).

### 2.8 What the player reads at a glance (L74)

On each thing: its nerve bar with Fright filling it in his chalk, its class mark with its strain, its intent as a
symbol and a number, a tick when it will run at the press. On the pen: its bars over the strain inside, the days on
its door, the pot. By the play triangle: the door's setting, and what the press will do. On each card: its Loud
number. An open dare is a chip with its bet and its forfeit. Sentences sit behind a hover.

**What a caged thing looks like** (round 2; the referee's finding 7, for T6's `defeat` pose, the shell's
`defeat: "stays"` and ask `T3-pen-cage`). No figure crosses the stage: the shell keeps each where it stands, and
the pen is drawn over the things that are in it.

- **A held thing** keeps its place on the row and its idle pose, with the pen's open door drawn over it: bars in
  front of the figure, the door ajar, his chalk tick "in". It is not caged yet. It keeps its nerve bar, full, and
  shows its rattle where its intent was. The pen's own numbers (bars over the strain inside, the days, the pot) sit
  on one plate by the play triangle, since the pen is one however many stand in it.
- **A shut cell.** As the door shuts, every thing behind it takes its `defeat` pose, the figure sat in its cage
  with his tag on it, as the style paints it: one cage a figure, and one chalk mark, the cell's days, repeated on
  each cage of the cell. They stay on the stage in that pose for the rest of the fight (the shell's
  `kind: "down"`), as the style keeps a filled cage on the screen. "Leaves the fight" is the rules' word: a shut
  cell is no longer aimed at, frightened or counted loose. That a cell of three is one cell is told by the shared
  mark and by the line ("The door shuts on two chairs and a guard.").
- **No cage is seen arriving.** The pen stands in the room from the fight's first turn and the Beast builds its
  bars, so nothing is dropped on a thing from above: the open door drawn over a held thing shuts, and that is the
  cage. `T6-cage-stays`'s drop is not asked for.

## 3. The cards

Names send up a challenge-video format, or are the Beast's own words from the story. None is a real video's, product's
or brand's (LN10, LN12 (1)). Every name here passed `belongs.py check` and `entries.py check`, and was held by hand
against the SCP Wiki's entry titles (section 16). Draft numbers.

**The starter** (10 cards):

| Card | Format it sends up | What it does | Loud |
|---|---|---|---|
| **Surprise!** ×4 | the host's jump at the camera | Frighten one thing 5 | 1 |
| **Put Up Bars** ×2 | the build before the challenge | Bars 6 | 1 |
| **Lean on It** ×2 | his back against the door | Block 5, bars 2 | quiet |
| **Duck** | | Block 6 | quiet |
| **Hello, Everybody!** | the host's opening shout | nothing but the noise | 4 |

**The pool**, by what it is for (the simulation plays all but Never Seen Anything Like It; A3 writes the game's pool).
A scaler is in bold. "Days" on a card are chalked only while someone is behind the door (section 4.1):

| Group | Card | Format | What it does | Loud |
|---|---|---|---|---|
| Plain | Found You! | hide and seek | Frighten one thing 12; it finds a hider | 2 |
| Plain | Steel Bars | the cheap against the dear | Bars 13 | 2 |
| Plain | Take Cover | | Block 12 | quiet |
| Plain | Read Me the Rules | the rules, read to camera | Draw 2 | 1 |
| Plain | Lights Out | hide and seek at scale | nothing but the noise | 5 |
| Plain | Hold the Door | last to leave | Bars 5; nothing rattles this turn | quiet |
| The pot | A Prize Nobody Asked For | a prize nobody asked for | The pot +5 | 1 |
| The pot | **Raise the Stakes** (scaler) | the prize doubled | Double the pot | 1 |
| The pot | **You Haven't Heard the Prize!** (scaler) | the host's interruption | Frighten one thing by 2 and by the pot; the pot is not spent | 1 |
| The hundred days | A Week Goes By | "seven days later" | Bars 2; days +7 while someone is behind the door | quiet |
| The hundred days | Tally | counting very high | Draw 1; days +2 while someone is behind the door | quiet |
| The hundred days | **Jump Cut** (scaler) | days gone in one cut | Double the days on the door, while someone is behind it | 1 |
| The hundred days | **Day One Hundred** (scaler) | a hundred days in a box | Frighten every loose thing by a quarter of the days | quiet |
| Hype | Turn It Up | the host getting louder | Hype +3 | 1 |
| Hype | Hype Man | the friend who shouts | Hype +5 | 3 |
| Hype | Wait For It | the pause before the reveal | Hype +2, Block 4 | quiet |
| Hype | **Megaphone** (scaler; used up) | the host who cannot be quiet | For the rest of the fight, each card he aims at a thing frightens it by his Hype as well | 1 |
| Hype | **The Unboxing** (scaler) | the reveal | Frighten one thing 3 for each Hype | 1 |
| Hype | **Crowd Barrier** (scaler) | the crowd at the rope | Bars equal to his Hype | 1 |
| Full house | **Everybody Back In** (scaler; used up) | his own shout | For the rest of the fight, each thing that runs in frightens every loose thing by 2 for each thing in the pen | 1 |
| Full house | **Squeeze In** (scaler) | how many fit in one cell | Bars 5 for each thing in the pen | 1 |
| Full house | Head Count | counting very high | Draw a card for each thing in the pen, at most 3 | quiet |
| Full house | Room for One More | one more contestant | Bars 5, frighten one thing 4 | 1 |
| Variety | Mixed Company | ages in a row | Bars 6 for each different kind in the pen | 1 |
| Variety | Never Seen Anything Like It | the variety prize | Frighten one thing 4 for each different status on it | 1 |
| Dares | Last to Leave | last to leave wins | Bars 10. A dare: the door shuts on one by the end of my next turn | quiet |
| Dares | I Bet I Can | "I bet I can" | A dare: the door shuts on two by the end of my next turn | 6 |

## 4. The hundred days (LN7), and the no-clock variant beside it

**Changes to the owner's example, newest first: none.** The hundred is the owner's and has not moved. What changed
from draft-1's build of it is how a day is earned (below), which is the draft's and not the owner's.

### 4.1 As given

Built first exactly as the owner gave it, with this comment in the module's tuning:
`// 2026-12-10, LN7 (example, loose): "you know what happens if I lock this guy in a cage for 100 days": a door with a hundred days on it locks by itself.`
Its number moves only on evidence, with the cause in `run/changes.tsv` (P8), and a move heads the change list.

- **The tally** is the days chalked on the pen's door. It lasts the fight: a shut door takes its days with it to the
  cell, as the days chalked on that cell's door at home (story 12, "a chalk mark"), and the next pen's door starts
  where the tally stands.
- **A day is earned**, never given, and **a day passes for somebody**: one for each bar the rattle takes from a
  held pen, and more from day cards (A Week Goes By, Tally, and Jump Cut, which doubles them) played while someone
  is behind the door. A day card played on an empty pen chalks nothing, and a turn passing chalks nothing. So the
  count is fed only by a held door: a held Keter is the fastest clock and costs the most bars. (Round 2: in round
  1 a day card chalked its days on any pen. Read with the hand of section 2.2, that deck's door locked in 208
  fights of 320 at Act 2's size, and the player who plays every card won 97.5% of them: 14.4.)
- **At a hundred** the door locks by itself. From that press, whatever is in the pen or runs into it is caught as the
  turn ends, whatever its strain. A boss walks into twelve bars and stays.
- **In the simulation** the days deck's lock went off in 38 of 320 fights for the searching player at Act 1's sizes
  (37 on the confirm seeds), 36 (37) of them on a pen the bars could not have held; in 65 (61) at Act 2's sizes;
  and in 61 (48) at Act 3's, 102 (102) with two Take Cover. Round 1's lock, fed on an empty pen, went off in 90
  at Act 1's sizes.

### 4.2 The variant L75 asks for: no rule at a hundred

L75 (no timer: nothing counts down and no rule fires on an announced count) is the yard's default, and 4.1 fires a rule
at a known number. Both are built and logged, and the owner picks at stop 1 (`what-binds.md` section 6, item 1).

- **The variant.** No lock. Every ten days on the door are a bar that rattling cannot take. The count goes up and
  nothing happens at any number.
- **What differs for a player.** As given, the days are worth nothing until the hundredth and then they are worth
  everything: a deck builds toward one press. In the variant they pay a little from the first ten, and never catch a
  thing the bars could not.
- **The switch** is one name in the pen's tuning (`hundredDays: "as-given" | "count-up"`), never on the player's
  screen (B5.19-one-tuning). The default is as given.
- **In the simulation** the days deck wins as often either way (the searching player at Act 2's size: 98.8% and 36
  bosses of 40 as given, 99.1% and 38 in the variant; 14.4), so either is buildable.

As given, the count runs toward the player's win and never against him, and he raises it himself. That is the case
for reading it as no timer. The variant is kept so that the owner decides.

## 5. The risk module: dares

The challenge video's own bet. A dare is the risk resource (L62, B1.4).

- **A dare card** is a strong card with a bet on it. Last to Leave puts up ten quiet bars and bets that the door shuts
  on one thing by the end of his next turn. I Bet I Can frightens the whole room by six and bets on two. Each card
  names its own bet.
- **Judged** at the end of the turn after it is taken, on what the pen said at each press since (its `shut` events and
  their head counts, heard), or as the room clears.
- **Won:** it pays prize money, by the size of its bet. The fight's push-your-luck feeds the run's money, which is
  what the format bets for.
- **Lost:** the forfeit, 7 health, lands at the start of the turn after the judgement, as a hit from the dare (a
  chassis path). A dare lost as the room clears is owed: its forfeit lands at the first turn of the next fight, and the
  run line says so ("owes a forfeit: 7"). Nothing forgives it (draft-4's rule).
- **Leaning in costs more.** Each dare already open when another is taken raises the new one's forfeit by 3 (the bold
  judge's steeper cost). Nothing refuses a dare.
- **Its hidden price** is the pen's: a dare asks for a shut door by next turn, and a shut door takes its bars down
  the stair and ends the hold. In the example fight (section 9) that costs 25 bars.
- **L62 by structure.** Its state is its own: the open dares, the forfeits due, what is owed. It reads only the turn
  and the pen's public events. Its outputs are a hit on the Beast and prize money. A dare card carries two modules'
  data, and each module fires its own part: the pen puts up the bars, the dare opens the bet. Its `writes` names
  nothing of the pen's, and the contract's comparison guards every member it runs (section 11.3).
- **Trophies that lean in** (B1.4-risk-relics): *Stunt Mat* (the first forfeit each fight costs nothing: the cost
  softened), *Double or Nothing* (a won dare pays twice: the upside raised), *Crowd Pleaser* (each open dare frightens
  every loose thing by 1 at the turn's start: a reason to keep several open).
- **How it is not the first game's Drunk or delve's noise.** Drunk always bills, by a fixed count, and is refused at a
  cap. Noise tells an arrival. A dare bills only when lost, has no cap, brings no one, and pays in the run's money.

**What the simulation changed here** (section 14.5). Draft-1 paid a won dare two more cards. In this game that is
worth nothing in health on either seed pool, because cards are not what is scarce. And under draft-1's
rule the searching player took dares on the turn that won the fight, where no bill ever landed. So the pay is prize
money, each card names a bet it can meet, and a forfeit outlives the fight.

## 6. Growth systems that multiply (L9)

Four systems grow a run. Each makes the others worth more.

| System | What grows | Where it is made | How it multiplies the others |
|---|---|---|---|
| **The deck** | cards of each route, and the hand with them: he goes through it every two turns (2.2) | rewards after fights; Nan's stock up the tray lift | carries a route's scalers and partners, and brings each round every two turns whatever its size |
| **Ruth's pages** | a card's better face (the chassis's tier) | a Rest room: she reads it its page (story 6.4) | raises a card's number, so a doubler doubles more: A Week Goes By's 7 days, raised, feeds every Jump Cut after it |
| **Trophies** | relics | hard rooms, store rooms, boss rooms; the first hundred-day cell of each act | change what feeds a route's count, lift a limit of the pen, or lean into dares (section 7.3) |
| **The block** | cells, each with its head count and the days it went down with | a fight's close (`run.close`) | pays prize money by the square of a cell's head count, which Nan turns into cards and trophies; the first cell of an act shut with a hundred days on its door pays a trophy |

**The multiplication, worked.** A guard shut in on turn 1 leaves 5 days on the next door, by the *Tally Stick*
(each thing shut in leaves days by its class). Two moths run in on turn 2 and the door is held. On turn 3, with
them behind it, a raised A Week Goes By and a Tally chalk 12 more, 17, and a Jump Cut makes it 34; the moths
rattle 2 bars away: 36. On turn 4 the other Week and the other Jump Cut: 86, and the rattle: 88. On turn 5 the
raised Week and the Tally come round again: a hundred. The door now locks on whatever runs in: the Counting Man,
whose strain no bars in the deck would hold, walks into the moths' pen, and a cell of three pays nine. Each step is
a different system: the deck gave the cards, Ruth the face, a trophy the guard's days, and the block the money for
the second Jump Cut.

Counts inside one fight (the pot, the days, Hype, things in the pen) are what the routes read. They are not growth
systems of the run, and the plan does not list them as such (judge-rows on draft-3).

## 7. Archetypes and their routes (L25, LN13, P1)

### 7.1 The four routes (round 2: settled on two readings)

Each route names its scaler (what grows with a count the game keeps), the count, what the player arranges to feed it,
what it breaks, and a cost of its own. None grows with turns passing. None pays for being played last behind whatever
is in hand: each reads a count only its own partners raise. Two break **nerve** and two break **strain**, the two
numbers a thing has.

| Route | The scalers, and the count they read | What the player arranges | What it breaks | Its own cost (P1) |
|---|---|---|---|---|
| **The pot** ("Wait! You haven't heard the prize!", story 5.5) | Raise the Stakes doubles **the pot**; You Haven't Heard the Prize! frightens one thing by 2 and the pot. At the press the pot is offered nearest first, and a thing it covers runs in and takes its share | prize adders (A Prize Nobody Asked For) before the doublers, bars enough for everything it brings, and the prize built again after it is taken | **nerve**, across a room: it is the route for a crowd | it brings in whatever it covers, ready or not, and a pen that cannot hold them bursts. On a boss the simulation's player raises the prize before the bars are up: with two Take Cover at Act 3's size, 54 bursts in 40 boss fights and 2 bosses won, where the starter with the same two Take Cover wins 22 (14.8) |
| **The hundred days** | Jump Cut doubles **the days on the door**; Day One Hundred frightens every loose thing by a quarter of them; at a hundred the door locks | a door held with someone behind it, then day adders (A Week Goes By, Tally) and the doublers while they are there: a day passes for somebody (4.1) | **strain**: the lock holds what no bars could | the door must be held, so its bars are rattled and nothing in it is caught until it shuts; the adders frighten nothing. It loses 18.9 health in a won fight at Act 2's size and 29.8 at Act 3's, where Hype loses 13.6 and 22.0 and the pot 7.0 and 12.4 |
| **Hype** | Megaphone: each card he aims at a thing frightens it by **his Hype** as well; The Unboxing frightens one thing 3 for each Hype; Crowd Barrier puts up bars equal to it | Hype builders (Turn It Up, Hype Man, Wait For It), played early and often, then cards aimed at the thing that should run | **nerve**, one thing at a time, faster each turn | the builders are loud, and a thing broken before the bars are up bursts the pen: it and the pot are the two decks that burst (18 and 17 times in 320 fights at Act 2's size; the other two once and never) |
| **The full house** | Squeeze In puts up 5 bars for **each thing in the pen**; Everybody Back In makes each thing that runs in frighten the loose ones by 2 for each thing there; Head Count draws for each | things run in and the door held on them, small ones first, then the bars they pay for put up before the big one comes | **strain**, by heads: the company a big thing keeps pens it | every head held rattles, and holding is slow: it loses the most health of the four in a won fight (19.3 at Act 2's size, 31.6 at Act 3's), and in a queue of six it wins far fewer fights than the pot or Hype, because its bars come a turn after the crowd does |

Each breaks the game a little when arranged. The pot makes a room run in on one press. The hundred days make a
door that nothing gets out of. Hype makes one Surprise! empty a Keter's nerve. The full house makes a boss's own
moths the bars that hold it.

**What the pot is for** (the referee's finding 1). Rooms and crowds, and the block's money: its fights are the
shortest (2.0 turns at Act 1's sizes against the starter's 5.0), it loses the least health of the four at every
size, and against a queue of six at Act 2's size it wins 30 fights of 40 where the starter wins none and the next
route 9. It is not a boss's route: bars, not nerve, are what a boss asks, and the pot brings none. At Act 2's size
its deck wins 25 bosses of 40, the fewest of the four; at Act 3's it wins fewer than the starter with the same
Block, because the simulation's player offers the prize before the bars are up. A person keeps the prize cards in
hand until they are; the pilot's lesson is open (section 23). In round 1 the pot stayed whole for the fight. Once
it passed half a thing's nerve, that thing ran back in at every press after a burst, into no bars (the referee's
reading 9), and with the hand of 2.2 the prize adders alone cleared the growth line with no doubler beside them
(2.67; 14.4). Now what the pot brings in takes it: the prize is built again for each catch, a burst spends it, and the
adders alone read 1.91.

### 7.2 What the simulation read, two ways (sections 14.3 and 14.8)

**In the measure's shape: the long room.** Each route was read alone (the starter and its scalers), with plain
cards, with its named partners, among four cards drawn at random from the pool, and its partners without it. The
reading is a deck's work a turn over the late window against the starter's over the early window
(`routes.windows`), with every thing's nerve and the Beast's health raised by `routes.stress`, compared with
`routes.line`. All three are read from `yard/harness/targets.ts`.

| Route | Alone | With plain cards | With partners | Among random cards | Partners without the scalers | Against `routes.line` |
|---|---|---|---|---|---|---|
| The pot | 1.27 | 1.83 | **4.61** [4.19, 5.05] | 1.56 | 1.91 | clears with partners only |
| Hype | 1.14 | 1.70 | **5.83** [5.52, 6.10] | 2.00 [1.76, 2.26] | 1.63 | clears with partners only |
| The hundred days | 1.15 | 1.72 | 1.01 [0.95, 1.06] | 1.48 | 0.99 | not read here: nothing is held in the long room |
| The full house | 0.99 | 1.70 | 1.14 [1.12, 1.17] | 1.44 | 1.30 | not read here: nothing is held, and strain is as written |

Dev seeds, 40 runs an arm, 90% intervals. The starter's own reading is 0.99 [0.96, 1.01]. The confirm seeds agree:
4.72, 5.97, 1.04 and 1.16 with partners.

- **A deck's size is in every reading.** The measure's base is the starter. With the hand of 2.2 a plain deck of
  seventeen, with no route in it, reads 1.75 [1.71, 1.79], because it plays nine cards a turn to the starter's
  five. That is why every route reads 1.7 to 1.8 "with plain cards" and under 1.3 alone. Against that plain deck
  the pot reads 2.63 with its partners and Hype 3.33, and every other arm of every route between 0.6 and 1.2.
  Ask `T3-routes-size` carries this to the harness: for a game whose hand grows with its deck, the base must be a
  deck of the arm's own size, or a random arm will one day read at the line by its size.
- **The long room reads nerve.** It raises nerve and leaves strain as written, and its player shuts every thing
  as it comes, since another always walks in. A route that breaks strain behind a held door does nothing there:
  the days deck played 312 Jump Cuts on an empty pen and chalked no day, and reads below a plain deck of its
  size. Round 1's days reading (2.89) was Day One Hundred's on day cards played into an empty pen, as the
  referee found; that is the rule that went (4.1).
- **A long room that holds a crowd** (eight moths and chairs, kept full) reads the same way: the pot 3.05
  [2.92, 3.19], Hype 3.96 [3.83, 4.11], the days 1.05, the full house 1.27. Everybody Back In read one thing in
  the pen at each of its 43 plays, as it did in round 1. So the room was not what kept the full house flat. At
  the measure's stress on nerve its two points a head move nothing, and its bars hold a strain the room does not raise.

**In fights of grown things.** The eight fights with every thing's nerve and strain at Act 2's and Act 3's sizes
and its hits grown by less (10.5), the searching player, each route deck as Act 1 leaves it (the starter and
seven cards, five for the full house). Fights won of 320, then bosses won of 40; dev seeds, confirm in brackets.
The whole table is in 14.8.

| Deck | Act 2: fights | Act 2: bosses | Act 3: fights | Act 3: bosses | Act 3, with two Take Cover: fights; bosses |
|---|---|---|---|---|---|
| The starter | 76.9% (75.3%) | 0 (0) | 44.7% (46.9%) | 0 (0) | 83.1% (83.1%); 22 (22) |
| The hundred days | 98.8% (99.4%) | 36 (39) | 81.2% (79.4%) | 1 (2) | 98.4% (98.1%); 36 (35) |
| The full house | 98.8% (98.4%) | 36 (36) | 79.1% (80.6%) | 0 (0) | 97.8% (98.1%); 37 (40) |
| Hype | 95.9% (95.3%) | 27 (26) | 85.0% (85.3%) | 8 (10) | 95.0% (95.0%); 24 (24) |
| The pot | 95.0% (94.1%) | 25 (23) | 85.6% (84.7%) | 7 (4) | 88.1% (89.1%); 2 (5) |

- **Every route pays in fights**, and the two that break strain pay most on a boss, which the long room cannot
  see. A boss is a strain: the starter wins no boss past Act 1, and at Act 2's size the days and the full house
  win 36 of 40 each, Hype 27 and the pot 25.
- **No one route rides above the rest.** At Act 2's size the four win 95 to 99% of fights. At Act 3's size, two
  acts behind, they win 79 to 86%, and with two Take Cover 88 to 98%. With round 1's day cards and the new hand
  the days deck stood alone (14.4).
- **A crowd ranks them the other way.** Against a queue of six at Act 2's size, of 40: the pot 30 (30), Hype
  9 (8), the full house 2 (5), the days 1 (2), the starter 0. With two Take Cover: 40, 25, 6 and 19.
- **The route list is settled on both readings: four routes.** Two break nerve and clear the line in the
  measure's shape with their partners (the pot, Hype); `routes.count` asks for more than one. Two break strain
  and are read in fights (the hundred days, the full house), until the harness's measure reads a held door and
  the strain it overcomes (`T3-routes-shape`, open). The plan counts four archetypes.

The limits of the second reading: fixed decks, the simulation's own player and prices, no page or trophy, and a
multiplier that is not an act's content.

### 7.3 Trophies (L21, B1.4, L28)

**Trophies that lift a limit of the pen, each keeping a price** (L21), so a player can go all in:

- *The One with the High Ceiling* ("I brought the one with the high ceiling", story 5.5): the pen never bursts; what
  the bars cannot hold rattles twice as hard instead. A pen short of its strain still cannot be shut: the door
  shuts only on what the bars hold. When the rattle has taken the last bar, everything in it walks out at its
  nerve, neither angry nor calmer. So the trophy turns a burst into a leak with a turn or two to mend it, and bars
  matter as much as before (round 2; the referee's finding 9).
- *Indoor Voice*: his first card each turn is quiet; his last is one louder.
- *The Old Padlock*: the first door shut each fight leaves its bars standing.

**Trophies that feed a route's count and never hand it over** (the judges on draft-1's tally at fifty):

- *The Tally Stick*: each thing shut in leaves days on the door by its class.
- *The Biscuit Tin*: the first prize each fight counts twice.
- *The Bullhorn*: the first Hype each fight counts twice.

**Nan's three things** (story 6.4: "What the three are is the mechanic's") are these three, one for each route, so the
first choice of a run is a lean.

**Trophies on the risk** (B1.4): *Stunt Mat*, *Double or Nothing*, *Crowd Pleaser* (section 5).

**What pays for variety** (L28): *Mixed Bag*, a cell of two kinds or more pays double. Trophies push one count; this
and the two variety cards pay for mixing.

### 7.4 The full house, which round 1 struck and the fights put back

Round 1 struck the full-house cards as a route: in the long room they read 0.92 "on both counts tried". The
referee found why that reading could not tell: the count was one at every play, because the long room never had
two things in the pen. Round 2's crowd room says the same (7.2), and says the room was not the cause.

What the fights say is plain. With Squeeze In's bars for each head held, the deck pens a boss behind its own
company: 36 bosses of 40 at Act 2's size where the starter wins none, and 37 of 40 at Act 3's size once it has
Block. Its count is the player's own (he holds the door for it and pays in rattle), it grows through a fight as
the pen fills, and a bigger room lets it grow further. So it is a route, the second that breaks strain.

It is not what round 1 called it. It is not strongest at the gate's queue: in a crowd of six it wins 2 fights of
40 at Act 2's size where the pot wins 30, because Squeeze In counts the things already behind the door and a crowd
arrives together. A3 may give
it a card that counts the things running in at this press (the judges' count), which is what a queue would pay;
fork 8 measures that in fights with a crowd, where round 1 aimed it at the long room.

### 7.5 Buffs and debuffs, each applied and read (L27)

| Status | On | What it does | Applied by | Read by |
|---|---|---|---|---|
| **Shaken** | a thing | hits a quarter softer | the rule, at half its nerve | Never Seen Anything Like It |
| **Riled** | a thing | hits harder | a burst, for that turn; things that rile themselves | Never Seen Anything Like It; the forecast |
| **Jumpy** | a thing | takes half again from every Fright | Boo! (a pool card); lab things are born jumpy | Never Seen Anything Like It |
| **Waiting** | a thing | loses its next move | a held door; You Won a House! (a pool card: it stands holding the prize) | Never Seen Anything Like It |
| **Jitters** | a thing | takes Fright at its turn's start, which can send it in early | a pool card; the player places the risk | Never Seen Anything Like It |
| **Hiding** | a thing | its intent is hidden until found | content | Found You!; any card aimed at it |
| **Hype** | the Beast | nothing by itself | Turn It Up, Hype Man, Wait For It | Megaphone, The Unboxing, Crowd Barrier |
| **Netted** | the Beast | he takes more from hits | the Site's people: guards, office security | Cut the Net (a pool card: Block for each Netted, and it goes) |

Each uses a behaviour core has: deals less (one factor, as core has it), adds to hits, takes more, harm over time
(here Fright over time), a status that never ticks. Hype and Hiding are counts with no behaviour of their own. A3
writes the cards.

### 7.6 Snowballing (L133)

Snowballing stays. A held pen frightens the room faster with every thing in it, a pot deck with bars empties a room
in one press, and a crowded cell pays the square. Nothing averages it down: each route keeps its height and its own
steep cost.

## 8. Hidden intent, and the answer to it (B5.23)

Only hiders hide: the things whose page says so (the coat rack among the coats, the typewriters, the thing behind
every warning; story 12). A hider shows a question mark for its intent and a **Hiding** chip. The answer is on the
screen and is the player's choice: **any card he aims at it finds it** ("Found you!"), and its intent shows from then
on. A card's Loud number alone does not find it. So a player sees who hides before the turn and chooses whom to aim
at first. No place hides every intent by default; Act 3's fog is A4's, with its answer written beside it. How much of
each fight is hidden and how often the answer is used are measured at T5 (section 15).

## 9. The example fight, as decided

Act 1's Hard fight *A Thousand Eyes*, as the simulation's searching player plays it
(`synthesis/example-eyes.txt`; `python3 sim.py --example eyes --seed 4 --deck "Last to Leave"`).
The Beast has 70 health and the starter with one find, Last to Leave: eleven cards, so hands of six and five.

| | Nerve | Strain, class | Intents, in turn |
|---|---|---|---|
| The thing with a thousand eyes | 34 | 21, Keter (rattles 4) | hits 10, hits 6, hits 14 |
| A hall moth | 10 | 7, Safe (rattles 1) | hits 5, hits 7 |

**Turn 1.** Hand: Last to Leave, Surprise! ×3, Put Up Bars, Lean on It. Shown: the eyes will hit 10, the moth 5.

- Two Surprise! on the moth (10, and their noise, 2 on both), Last to Leave (ten quiet bars, and a dare: the door
  shuts on one by the end of next turn, forfeit 7), Lean on It (Block 5, bars 12), Surprise! on the eyes, Put Up
  Bars (bars 18). All six cards: nothing here is too loud yet.
- The door: **held**. The moth is at 14 of 10 and runs in. The pen holds it: 18 bars against a strain of 7. It loses
  its move.
- The eyes hit 10 into Block 5: health 65. The moth rattles one bar away: bars 17, and day one is chalked on the door.

Why hold: shut now and the 18 bars go down the stair with one moth. Held, the moth frightens the eyes a point a turn
and costs a bar a turn.

**Turn 2.** The eyes take 1 for the moth in the pen: 10 of 34. Hand, the rest of the deck: Lean on It, Surprise!,
Duck, Put Up Bars, Hello, Everybody!.

- Lean on It, Surprise! on the eyes (16), Hello, Everybody! (20), Put Up Bars (bars 25, the eyes at 21).
- **Duck stays in his hand.** The eyes are past half their nerve, so their 6 lands as 4, and the Block already up
  covers it.
- The door: **shut**. The dare comes due this turn, and it asks for a shut door. The moth is caught, the dare is won
  and pays its prize, and 25 bars go down the stair with a cell of one.
- The eyes hit 4 into Block 5: health 65.

**Turn 3.** The deck is shuffled again. The pen is empty, so nothing frightens the eyes: 21 of 34. Hand: Lean on It,
Hello, Everybody!, Surprise! ×3, Last to Leave. Shown: the eyes will hit 14.

- Lean on It (Block 5, bars 2), two Surprise! on the eyes (33).
- **A Surprise!, Hello, Everybody! and Last to Leave stay in his hand.** Either loud card would put the eyes over
  their nerve and into 2 bars against a strain of 21: a burst, the bars gone, half its Fright gone, and its hit
  half again as hard. Ten more bars would still be short, and Last to Leave's bet could not be met.
- The door: held, on an empty pen. The eyes are Shaken and their 14 lands as 10, into Block 5: health 60.

**Turn 4.** The eyes are at 33 of 34, one point from running. Hand: Put Up Bars ×2, Lean on It, Duck, Surprise!.

- Lean on It (bars 4) and Duck: Block 11.
- **Both Put Up Bars stay in his hand.** Each is Loud by 1, and that one point would send the eyes into ten bars.
  The bars he needs are in his hand and he cannot play them: quiet is what he has run out of.
- The door: held. The eyes hit 7 into Block 11: health 60.

**Turn 5.** Hand: Put Up Bars, Last to Leave, Duck, Surprise!, Hello, Everybody!, Lean on It.

- Lean on It (bars 6), Last to Leave (bars 16, quiet, and its dare), then Put Up Bars: bars 22, and its own noise
  is what sends the eyes in, 34 of 34.
- The door: **shut**. The eyes run into 22 bars against a strain of 21. The pen holds, the door shuts, the room is
  clear, and the dare is won as it clears.

Won on turn 5 at 60 of 70, two cells of one, two dares won. What each turn asked: on turn 1, shut the moth or hold it;
on turn 2, whether the dare's prize is worth 25 bars; on turn 3, which cards not to play; on turn 4, how to put up
bars without a sound; on turn 5, that the last push is the noise of the bars going up. He kept a card back on
four turns of five with every card free.

## 10. The world around the pen

### 10.1 The built things of a fight (story 12)

| Thing | Its place in the mechanic |
|---|---|
| **a cage** | The pen: one stands open in every fight, with its bars. Shut, it is a cell's door. What is behind a shut door is out of the fight and goes to a cell on his block |
| **a chalk mark** | The days on the pen's door, and on the cell's door at home: the hundred days are counted in them (LN7) |
| **a door** | The end-turn payload: held or shut. The Hall Monitor shuts it early (an enemy's word to the pen: the door is shut at this press, whoever is in). The Porter opens it |
| **his camera** | Set down on the pen while he works (T6's picture). It does nothing: no card is made with it, and it is no resource (`capture-14`, `comedy-34`) |
| **a net** | How the Site's people cage: Netted on the Beast, and a guard's *Cut the Bars* takes bars off the pen |
| **a shelter door** | Marked, never fought (A4) |

### 10.2 What is made from what

| Made | From |
|---|---|
| A cell | A shut pen, with everyone who was in it and the days on its door ("That's two guards in one cell, with a chalk mark on the door for each of them.") |
| Prize money | The block pays as a fight closes: the square of each new cell's head count. A won dare pays. Pockets and drains pay as the story has them |
| A trophy | Hard rooms, store rooms, boss rooms; the first cell of each act shut with a hundred days on its door |
| A card's better face | Ruth reading its page at a Rest room: the chassis's tier |
| Nan's stock | Prize money, at the tray lift's hatch |
| Nan's three things | One trophy for each route (7.3) |

### 10.3 Between fights (B5.14-office)

The pen sells nothing between fights and has no `hub`. The scarce services are the story's: a Rest room (sleep, or
Ruth reads a card its page: one or the other) and a Shop room (Nan, up the tray lift from Cell One, the same place in
every act). Each is a room on the plan, taken at the cost of another room, which the player times by his route (story
6.1, 6.4; the plan's rules are 10.6). The block's prize money is spent there. No service is free and no act between
fights is added.

The block is run state: its cells, each with its kinds, its head count and its days. The run line carries it ("cells
9, one at a hundred days", `run.carried`). Nothing the Beast shuts comes out of the block: the story asks that a
breaking hold be the Porter's, one door at a time, and here that is the pen in his fight (10.4), never a cell at home.

### 10.4 The bosses, as the rules already hold them

Directions for A4, not simulated but for the first.

- **The Counting Man** (Keter; the simulation's boss). A big nerve, a strain no starter's bars hold in one turn, a hit
  every fourth turn that Block must meet. Caught by bars built over several turns behind a held door, or by the lock.
- **The Director** (Safe). She is not afraid of him: her nerve is the highest in the game for her class, and her
  guards cut bars. The book's rule holds her once her guards are in.
- **The Porter.** He has no nerve and is never frightened. His move *After you* opens the pen (an enemy's word to the
  pen: a burst), and the hard rooms left behind come in through the gate (story 6.2). He goes through last: when
  nothing else is loose and the Beast holds the door on an empty pen, he walks in, as his manners make him, and the
  next press shuts it. "The same two words put him in a cell at the end." Draft-3's card After You is the other way
  to build it (a card the story hands over at the gate); the held door needs no new card.

### 10.5 What grows from act to act (L123; round 2, the referee's finding 4)

Round 1 did not say. In the mechanic's own numbers, as drafts for A4 and A6:

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A thing's nerve and its strain | as section 14.1 writes them | half again | twice |
| Strain against nerve | about two thirds, the same in every act (fork 3) | | |
| Its hits | as written | a quarter harder | half again |
| Heads in a room | two or three | three or four | four to six; the gate's queue adds one for each Hard room walked past (10.6) |
| The class mix | Safe and Euclid, with a Keter in a hard room and the boss | a Keter in most rooms: the rattle bites | Keter is the rule, and the old things' low nerve for their class (2.1) |
| The Beast's health | 70 | 70 | 70 |

Nerve and strain grow together, so quiet stays scarce in every act: a thing still runs before a careless deck's
bars are up. Hits grow by less, because his health does not grow and a fight must stay about as long.

**The number the player's growth must meet is bars a cycle against the strain behind one door.** With the hand of
2.2 a deck comes round every two turns, whatever its size: that is a cycle. In a cycle the starter puts up 16
bars and lands 30 Fright on one thing (20 aimed, 10 of noise). Act 1's boss strains at 45 with a nerve of 80,
Act 2's at 68 and 120, Act 3's at 90 and 160. The Fright comes with any cards at all, since every card is loud.
The bars do not: bars stay up while the pen stands open, so the starter pens Act 1's boss in three cycles, and
against Act 2's it runs out of health first (no boss won of 40; 14.8). So a deck entering an act needs its bars a
cycle grown as the act's strain has, by half again for Act 2 and twice for Act 3, or a route that breaks strain
another way: the lock, bars for each head held, or Hype turned into bars.

**What the simulation shows of it** (14.8, dev seeds). Against Act 2's things the starter wins 76.9% of fights
and no boss, the starter with seven finds drawn at random clears 12 acts of 40 where it cleared none (14.9), and
each route deck as Act 1 leaves it wins 95 to 99% of fights and 25 to 36 bosses of 40. Against Act 3's things
those same Act 1 decks win 79 to 86% and next to no boss, so Act 2 must grow a deck again. The player who plays
every card wins 25% of Act 2's fights with the starter and 63 to 81% with a route deck, against 95 to 99% for the
searching player: quiet is still what is scarce once the things are the deck's size.

**Fork 3 has a second axis** for a thing's size (section 15): the strain against nerve, and the size of both.

### 10.6 The run on the Site's plan (LN21, LN22; round 2, the referee's finding 3)

The run is travelled on the plan of each floor (story 6.1 to 6.3): rows of rooms joined by corridors, the whole
floor and every room's kind shown from the act's start, one room a row, never back. This section settles it in the
terms of the content's `map` (`MapRules`, `yard/packages/core/src/content.ts`; the worked example is
`yard/games/stub-map/content/index.ts`). A1 writes it in `yard/games/beast/content/index.ts` with a test that every
seed's act meets it (`mapFaults` empty); T4 reads it in the text game; T7 draws it. The weights and widths are draft
numbers, as every number here is.

**Rows.** The story counts the guard post as row 0 and the stair as row 12. The core counts from the first row a
player chooses on, so `rows` is 11: the story's row n is the core's row n - 1, and the stair, the act's last fight,
stands alone after the last row. Both counts are given below.

**The kinds** (`kinds`), each with what it does, its word on the plan, and its weight where the spacing lets it stand:

| Id | Word (story 6.1's key) | `does` | Weight | Stands on |
|---|---|---|---|---|
| `fight` | Fight | a `fight` of tier `normal` from the act's pool | 10 | any row from the story's 2 |
| `hard` | Hard fight | a `fight` of tier `elite`; walked past, it sets its flag (below) | 6 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `unknown` | Unknown | a `fight` of tier `normal` with its own pool, the act's Unknown rooms (nobody to fight, mostly; one optional step); `hidden: true`, so the plan shows a question mark there until it is reached, and the map's check counts it | 5 | any row from the story's 2 |
| `stores` | Stores | a trophy, taken or left. The map has no such `does` (ask `T2-plan-settled`). Until it has: a `fight` kind with its own pool of rooms with nobody in them, each with one step that pays a trophy | 2 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `rest` | Rest | he sleeps, or Ruth reads a card its page: one or the other (story 6.4). The map's `rest` heals and its `study` raises a card, and no stop offers the choice of the two (ask `T3-map-rules`). Until one does: two kinds under the one word, `rest` (`does: "rest"`) and `page` (`does: "study"`), so the choice is which bunk room he walks to | 2 (`page` 1) | the story's rows 4, 5 and 7 to 9, and the whole Rest row; never two in a row |
| `shop` | Shop | a `fence`: Nan's hatch (story 6.4) | 3 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `open` | Fight | a `fight` with its own pool, the act's cold opens (one of three) | spine only | the story's row 1, alone |
| `middle` | Fight | a `fight` with its own pool of one, the act's midpoint; `named: true`, so the plan names the room | spine only | the story's row 6, alone |
| `post` | Guard post | a `fight` kind with its own pool of one, the act's late scene; `named: true` | spine only | the story's row 10, alone |

`last` is worded "Boss" (the stair up; in Act 3 the front gate), and `unknown` is "Unknown".

**Widths.** `width: [3, 4]`: a row holds three or four rooms, and a row every path runs through holds one. A floor is
then about 32 rooms, of which one route takes eleven and the boss.

**Spacing** (`spacing`):

- `through: { 0: "open", 5: "middle", 9: "post" }`: the story's rows 1, 6 and 10, the cold open and the spine's two
  places, each one room that every path runs through.
- `beforeLast: ["rest", "page"]`: the story's row 11, the Rest row under the stair. With three or four rooms on it
  and both kinds allowed, the plan's maker gives it both, and every one is reached from the last guard post: the
  choice the boss tests, rested or with a card raised, is made there on every plan.
- `first`: the cold open's row is a `through` row, so nothing more is said.
- `from: { unknown: 1, hard: 3, rest: 3, page: 3, shop: 3, stores: 3 }` (the core's rows): no Hard fight, Rest, Shop
  or Stores room on the story's rows 2 and 3, for the story's reason: the player has no deck yet, and a rest is no
  use before anything is hurt. No Rest room stands below the story's row 4, so Ruth is back to read the first time
  he rests.
- `notTwice: ["hard", "rest", "page", "shop", "stores"]`. Fights and Unknown rooms may follow their own kind.

**What walking past does** (`passed`): each Hard fight's case is given its flag (`passed: { <case>: <flag> }`, three
an act), set when its row is left behind with another room taken. The front gate's fight in Act 3 and the Porter's
hold those things by `EnemySlot.ifFlag` (story 6.2), the plan draws a chalk arrow on the room, and the top bar
counts them. Nothing else walked past sets a flag. Only entering a room commits the path.

**What a seed's plan holds.** I made 300 plans with the core's own `makeMap` from these rules (the probe is in my
scratch folder; it reads the lane's core and a copy of `run/map.ts` with one line changed, below). None broke a
promise of the maker or a rule of the spacing.

| On a plan, of 300 | Reading |
|---|---|
| Rooms | 32; 429 routes |
| A route meets | 5.6 fights and the boss, the cold open and the middle room among them and 0.9 of them Hard; the last guard post; 1.8 Unknown rooms, 0.4 Stores, 0.6 Shops; a bunk room on the Rest row, and one before it on 53% of routes |
| Hard rooms marked | 3.1 a plan; three or more on 215 plans, none on 1 |
| A route round every Hard room | on 291 plans; a route through two of them on 273 |
| A Shop on some route | on 281 plans; Stores on 250 |
| Both kinds of bunk room on the Rest row | on all 300 |
| The fewest forks between kinds on any route | 4 |

So a route is about as many fights as the simulation's act (six and the boss, 14.1), each plan marks more Hard
rooms than one route takes, and nearly every plan has a way round them: which to leave for the gate is a choice on
almost every floor.

**What the map cannot say yet**, each an ask and none worked round by hand in the core:

- **A kind that stands only on its spine row.** A `through` row's kind with weight 0 stops the maker
  ("weights ... sum to 0"), and with any weight it is also dealt on other rows, so the midpoint could be met twice.
  The readings above are on a scratch copy of `run/map.ts` in which a row whose kinds all weigh 0 is drawn evenly.
  Ask `T3-map-rules`. Until it is answered A1's map test fails on the three spine kinds.
- **A Rest room with two choices**, and **a Stores room** (above; `T3-map-rules`, `T2-plan-settled`).
- **A least count of a kind on a plan.** The story marks three Hard rooms an act and wants a Shop reachable; the
  maker's weights give three or more Hard rooms on 215 plans of 300 and a Shop on 281. `T3-map-rules` asks for a
  least count by kind.
- **A piece's lowest row, and a follow-up after its first piece** (story 7.1's Row column; *The Third Chair*). The
  maker deals each kind's pool in a shuffled order as the plan is made, by kind and not by case. `T3-map-rules`.
- **A scene on reaching a row whatever room is taken** (*Shut Out* at the story's row 3): `T2-plan-settled`, open.

**How the plan meets the mechanic.** A Hard fight pays a trophy among its reward (7.3) and its thing waits at the
gate if it is left: the plan is where a pen deck chooses between a crowd now and a crowd later, and the full-house
cards are paid at the gate for every Hard room walked past (7.4). A Rest room's page raises a card's number, which a
doubler then doubles (6). Nan's hatch spends the block's prize money. The pen adds no stop of its own.

## 11. The contract with the engine (DESIGN 6.1; `docs/yard/harness/X4-contract.md`)

Two modules, apart. `pen` has the role defining. `dare` has the role risk and writes none of `pen`'s state.

**Nerve is the chassis's health, under the game's word.** A thing's nerve left is its `hp`; a scare and a card's
noise are `damage` operations (the noise with the target `allEnemies`, which core has); the bar is drawn filling. So
the health bar, the text game, the search's leaf and `pnpm discover:routes` read Fright as built. The player is told
the truth of the fiction: nothing loses health, and nothing dies at zero (ask `T3-zero-say`).

### 11.1 `pen`, the defining module

| Member | What it does |
|---|---|
| `role`, `secondWay` | defining; `false`: the room is cleared only by catching |
| `writes` | `pen`; enemies' health (Fright by its own rules: the scarecrow, Megaphone, a thing's last nerve as the pot takes it in); the statuses Shaken and Riled; intents (the held lose their move, `hesitate`); the defeated list (a shut door, "caged") |
| `tuning`, `rules` | the rattle by class; the scarecrow's point a thing; the hundred and `hundredDays`; a burst's half nerve and its harder hit; Shaken's half; `hand`. One rule an entry, as section 2 |
| `check` | every enemy has a strain and a class in its `mech.pen` data; every card's `mech` operation names an event the pen knows; every card with a target carries `aimed`; no card and no status lowers a thing's health but as Fright; every power is used up |
| `init` | an empty pen (no bars, no days, no pot, no Hype, no power down); what the run's trophies change. It orders the draw pile so the first hand holds a quiet Block card (a built path: `init` runs after the first shuffle) |
| `run` | `init`: an empty block. `close`: the fight's cells to the block; prize money by the square of each head count (`gainGold`); a trophy for the act's first hundred-day cell (`bonusRewards`). `carried`: "cells 9, one at a hundred days" |
| `hub` | none (B5.14-office: the services are the story's rooms) |
| `hooks.turnStart` | the rattle and its days (it runs after the things' turn); then the scarecrow; then Shaken, set by each thing's nerve. Shaken is set again in the press, after the run and before the things act, so the hit a thing deals is softened by the Fright of the turn just played (2.1, promise 10) |
| `hooks.turnEnd(payload)` | the press of 2.4: the run, the lock, burst or hold, shut or held; Shaken, set again; `hesitate` on the held; `defeatEnemy` as caged, the whole cell before one `settle`. Events `ran`, `burst`, `locked`, `shut` (its number the head count), each with `about.foe` |
| a card's word to it | the card operation `{ op: "mech", id: "pen", ev, n }` (ask `T3-card-mech`): `bars`, `days`, `daysDouble`, `pot`, `potDouble`, `hype`, `power`, `still` (nothing rattles this turn), and the readers: `barsByHype` (Crowd Barrier), `barsByHeld` (Squeeze In), `barsByKinds` (Mixed Company), `drawByHeld` (Head Count), `frightByDays` (Day One Hundred), and, on the thing the card is aimed at, `frightByPot` (You Haven't Heard the Prize!) and `frightByHype` (The Unboxing) |
| a card's target | **every card aimed at a thing carries `{ op: "mech", id: "pen", ev: "aimed", n: 0 }`**, and the pen is given the thing it was aimed at with the card (ask `T3-card-aim`, which adds the target to `T3-card-mech`'s source). On `aimed` the pen finds a hider (`intentHidden`, promise 14) and, with Megaphone down, frightens the target by his Hype (promise 15); `frightByPot` and `frightByHype` frighten the same target. A card with no target carries no `aimed`, so Megaphone cannot fire on it. `pen.check` holds that every card with a target carries it |
| `enemyOp` | `open` (the Porter: a burst), `cut` (a guard: bars down by n), `shut` (the Hall Monitor: the door is shut at this press). `text` words each for the intent |
| `endTurn` | `none`: held. `menu`: held, and shut while anyone is in the pen or will run in. `problem`: none (a short pen bursts whatever the setting, and the screen says so). `name`: "Hold the door", "Shut the door on two". `cards`: the empty list for every payload: the press commits no card. `read`: "hold", "shut". `forecast`: absent. The member lists card fires (`PayloadFire`), and the press fires no card. What 2.4 shows before the press is core's `endTurnPlan(game, state, payload)` for each of the two payloads: its `mech` events are the pen's own `ran`, `burst`, `locked` and `shut`, from the same code the press runs, and its incoming hits are the things' hits after a burst or a hold. The plan's `mech` events drop `about`, so who runs and who is caught cannot be drawn from it yet (ask `T3-plan-about`); the bars against the strain are `observe`'s. `search.seeds`: both settings; no `grow` |
| `draw` | the hand of 2.2: half of a freshly shuffled pile, rounded up; on the next turn, what is left of it; and never fewer than the chassis's five. The pen keeps one flag, whether the pile has given its first hand, and clears it when it sees a shuffled pile: the draw pile empty at the turn's start (the chassis shuffles the discard pile as he draws; the half is then of the discard pile), or larger than the pen left it (a card that draws emptied it). It reads only the two piles' sizes, which are public. `tuning.hand` is `"half"`; `"five"` returns the chassis's number. The content's `economy.handCap` is set above the largest hand |
| `canPlay`, `beforeBlock`, `coming`, `cleared` | none: no card is refused for a cost, no hit is the pen's, nothing is told, and the pen brings no one |
| `intentHidden` | a hider no card has been aimed at |
| `progress` | things caught over the things the fight writes; a burst takes back no catch, so it never falls |
| `value` | in health: a held thing's coming hits avoided; bars as far as they hold what is in the pen and what is about to run; a share of bars for what is on its way; days by what the deck's readers and the lock turn them into, and a thing held by the days it lets a deck of day cards chalk; the pot by the nerve it covers, nearest first; Hype with a reader in the deck; a shortfall that will burst, priced by the hits it lets out |
| `cardText`, `tierWord` | the words of every card with a pen operation, at each face, Loud number included; no tier word (the chassis's "+") |
| `scales` (LN14; T4 writes it with the module) | Raise the Stakes, You Haven't Heard the Prize!: "the pot". Jump Cut, Day One Hundred: "days on the door". Megaphone, The Unboxing, Crowd Barrier: "your Hype". Squeeze In, Head Count, Everybody Back In: "things in the pen". Mixed Company: "kinds in the pen". A Week Goes By and Tally are adders, not scalers, and their words say "while someone is behind the door". Every other card: none |
| `observe`, `narrate`, `tell` | the pen, its door and its numbers; "The moth runs into the pen." "The door shuts on two chairs and a guard." "The pen bursts." "Day forty." |

### 11.2 `dare`, the risk module

| Member | What it does |
|---|---|
| `role`, `secondWay` | risk; `false` |
| `writes` | `dare` only. Its bill is a hit on the Beast and its pay is prize money, both through the chassis |
| `tuning`, `rules`, `check` | the forfeit and its step; every dare card names a bet and what it pays |
| `init` | no open dares; the forfeits the run owes, due at this fight's first turn |
| `run` | `init`: nothing owed. `close`: the forfeits of dares lost as the room cleared. `carried`: "owes a forfeit: 7", or nothing |
| a card's word to it | `{ op: "mech", id: "dare", ev: "bet", n }`: opens a dare for n things |
| `hooks.turnEnd(heard)` | counts the heard `shut` events' head counts; judges each dare due; pays a won one (`gainGold`); books a lost one's forfeit. It runs on the turn end that wins the fight too (the contract's order), which is where a dare is judged as the room clears |
| `hooks.turnStart` | the forfeits due land (`dealHit` on the Beast, no attacker); *Crowd Pleaser* frightens the room (a `damage`, the chassis's) |
| `value` | each open dare: its pay if the bet is as good as met, else its forfeit, less as the catch it asks for comes near; the forfeits booked and owed, whole. A won fight's leaf carries what is owed |
| `observe`, `tell` | the open dares with their bets and forfeits; "Dare won." "The forfeit lands: 7." |
| every other member | none |

### 11.3 The gate's third part, by structure and by test

- **Structure.** `dare` keeps only its own list. It is given only its own state. Its `writes` names nothing of
  `pen`'s. A dare card's bars are put up by `pen` from the card's `pen` operation; `dare` fires only the bet. It never
  opens, empties or weakens a pen, never moves a day or the pot, and never takes a catch back. A lost dare costs
  health, and a won one pays money.
- **Test** (draft-codex's): `pen`'s fight state and run state, as JSON, are byte-equal before and after every member
  of `dare` the engine calls, on a fight that takes, wins and loses dares and clears a room with one open. And a
  planted `dare` that takes one bar off the pen when it bills is stopped by the engine's L62 comparison.

### 11.4 What core lacks, as asks

Filed with this stage in `run/asks.jsonl`. Each is small (S: under about 300 changed lines, `engine-costs.md`
section 3).

| Ask | To | What | Size |
|---|---|---|---|
| `T3-caged` | the harness | `defeatEnemy(es, uid, "caged")`: a third `how` on `defeated`, carried through the fold, the narration and the view; a batch removed before one `settle`; a test that a batch cannot take a wave just in (draft-codex's wording) | S |
| `T3-zero-say` | the harness | `settle` removes every enemy at 0 health as killed. A game states that its enemies are not defeated at zero: the enemy stays, at its nerve, for the defining module's press | S |
| `T3-card-mech` | the harness | The `mech` operation in the card slot, routed to the module it names with the card as its source, as an enemy's is; its words through `cardText`, its growth through `scales` (judge-buildable's fact 1, in place of the `cardPlayed` hook three drafts asked for) | S |
| `T3-routes-shape` | the harness | `pnpm discover:routes` on a game whose things leave only by a module's press: it reads Fright as health lost once nerve is health, but in a fight stressed by `routes.stress` nothing reaches its nerve inside the windows, so nothing is held, no bar is rattled and the hundred days read on day cards alone. The stand-in here keeps the room full and counts the strain shut in (section 14.3) | S to M, the harness's to size |
| `T3-card-aim` (round 2) | the harness | Adds to `T3-card-mech`: a card's `mech` operation reaches the module with the thing the card was aimed at, as well as the card as its source. Megaphone, a hider found, and the two readers that frighten one chosen thing need it (11.1, "a card's target") | S |
| `T3-plan-about` (round 2) | the harness | `endTurnPlan`'s `mech` events keep `about`, so a screen can show which thing runs, which is caught and which gets out before the press (2.4, promise 11) | S |
| `T3-map-rules` (round 2) | the harness | What the map's rules cannot say for this plan (10.6): a kind that stands only on its `through` row; a stop that offers rest or study, one or the other; a least count of a kind on a plan; a case's lowest row, and a follow-up after its first piece | S to M, the harness's to size |
| `T3-routes-size` (round 2) | the harness | Adds to `T3-routes-shape`: this game's hand grows with its deck, so a growth read against the starter's early turns counts a deck's size. A plain deck of seventeen reads about 1.8 with no route in it. The measure needs a base of the arm's own size (7.2) | S |
| `T3-hand-fan` (round 2) | the harness | The fight's screen holds a hand of half the deck: five cards at ten, nine at seventeen, fifteen at thirty (2.2) | S, the shell's |
| `T3-played-out` (round 2) | the harness | A card played joins the discard pile as the turn ends, by a tuning name, so a shuffle in the middle of a turn cannot bring back a card played that turn (2.2). The chassis discards a card as it is played, and its first two games were bounded by energy; this game has none | S |
| `T3-pen-cage` (round 2) | graphics | Adds to `T3-pen-screen`: what is drawn for a held thing, for a shut cell, and that no cage is seen arriving (2.8) | S, T7's |
| `T3-pen-screen` | graphics | The fight's screen draws the pen (bars over strain, the days on its door, the pot), the door's setting by the play triangle, each thing's nerve filling, a card's Loud number, and the forecast. The style's tin of chalk sticks was drawn for energy and this game has none (`unusedParts` names it): the tin holds the tally, the days on the door, or goes | M, T7's |

## 12. What it costs to build

| Part | `engine-costs.md` row | Size | What core gains |
|---|---|---|---|
| A caught thing leaves the room | an enemy taken out without dying | S | `T3-caged` |
| A thing at its nerve stays for the press | none: new | S | `T3-zero-say` |
| Cards that speak to the modules | a card the module hears | S | `T3-card-mech` |
| The pen: bars, strain, rattle, burst, the door, the days, the pot, Hype | a hold that can break; a counter on screen | M | nothing: module state and built hooks |
| Fright, noise, Shaken, Riled, Jumpy, Netted | statuses as content | S | nothing: `damage`, core's four behaviours |
| The held lose their move | a fight won when every enemy is held, on the board | S | nothing: `hesitate`; held things stay on the row until shut, so no `won` member is asked for |
| Hidden intent on a hider | hidden intent per thing | S | nothing: `intentHidden` |
| The block | a run collection | S | nothing: `run.mech`, `run.close`, `run.carried`, `gainGold`, `bonusRewards` |
| The hand: the deck in two turns | none: new | S | nothing: the contract's `draw` member. The fight's screen must fan a hand of six to fifteen cards (ask `T3-hand-fan`) |
| The run on the Site's plan | a run on a map of branching paths | S for the content's `map` (A1), once `T3-map-rules` and `T2-plan-settled` are answered | the map's rules of 10.6 |
| Dares | none: new | S | nothing: `turnEnd(heard)`, `turnStart`, `dealHit`, `gainGold` |
| The fight's screen | a counter on screen; things leave the room | M | `T3-pen-screen`; `T6-cage-stays` is answered |

In all: core S (three small asks, with the card's target and the plan's `about` added in round 2), the map's rules S
(the harness's), the modules M and S, the client M.

**For the search bots.** The payload has two settings, so the beam meets no board (research finding 9). The turn's
plays are the chassis's card tree: cards with targets, nothing to pay. The one-turn leaf needs prices for what lies
past it, which is `value`'s job (11.1), and the pilot must learn to keep a card in hand (A2). A hand of half the
deck makes that tree wider as the deck grows (nine cards at seventeen, fifteen at thirty); the simulation's beam of
24 plays a hand of ten in about the time the engine's pilot is given for five, which A2 measures on the engine.

## 13. The copy checks (research section 2.3)

The works are named in the research's list by row; each line here names the row and its idea, as draft-1 did, so the
names check passes on this file.

- **capture-1, 2** (a weakened creature, a thrown ball, a chance): a thing is not worn down to be caught, and
  nothing is thrown or left to chance. It is caught at its nerve, with its bar full; Shaken softens its hits on the
  way and makes it no easier to hold. A thing runs by its own fear, and the hold is bars against strain, shown
  before the press.
- **capture-3, 13** (caught things that work, with upkeep): nothing caught works or needs anything. The block pays
  once, by crowding.
- **capture-4, 14, comedy-38** (a caught thing becomes a card): no caught thing becomes a card, and the camera makes
  nothing.
- **capture-5** (weaken, trap, then sedate): no trap is set on a target, and no thing is made weaker to hold: its
  strain never falls. The pen is the room's and holds several, and frightening a thing too far before the bars are
  up is the mistake, where there a low bar is the goal.
- **capture-6, 7** (stun then pull; beams and a trap): no tug and no beam. The hold is a number, judged in one press.
- **capture-8, 9** (an act menu; negotiation): one rule for every thing. The pot is a number on the pen, not a demand.
- **capture-10** (a shaped hold): the pen's only limit is its bars.
- **capture-11, genre-13** (work on contained things, counters, meltdowns): nothing is worked on in a cell and no cell
  breaches. The one count is the days on the open pen's door, which runs toward a lock.
- **capture-12** (a beaten guest made a book): Ruth's pages raise a card he already has.
- **capture-15, 16** (held until a card leaves; dormant for a count): shut is for good. The hundred days lock a door;
  they do not free one.
- **capture-17 to 20** (spreading breach, a doom track, a task per monster, a matched roll): none of them.
- **capture-21** (the reference's energy against intents): no energy. Shown intents stay. A turn asks who runs, whether
  the bars hold, and when to shut; the searching player keeps a card in hand on 64% of its turns though every card is
  free.
- **comedy-28** (every cage opens at once): the pen is the Beast's, and the Porter opens one door at a time.
- **comedy-30** (power from screams): Fright moves things and powers nothing.
- **comedy-34, 36** (views as a resource; quotas): the views are dress (LN24). No quota.
- **format-29, 38** (the two-contestant finale; a machine host): not used. The Beast hosts himself.
- **genre-22, 23** (respawn tickets; extract and collect): the block is a record that pays by crowding.
- **house-10, 11** (the first game's symbols on steps; Drunk): no symbols, no steps, no energy. A dare bills only when
  lost and has no cap.
- **house-20, 21, 22** (delve's row fired in order; its noise; walls and the forge): nothing is laid on a row and
  nothing fires in order. A card's loudness frightens the room now; it tells no arrival and brings no one, and its
  word on the card is Loud, not delve's. Bars hold what is in the pen, not hits on the hero.
- **house-37, 38** (the house game's public tokens raced to a threshold by class): things run by themselves, the class
  sets how a thing strains and rattles, and there is no score, no breach clock and no duel.
- **The yard's questions** (`what-binds.md` section 4): his want, to cage, is neither earlier hero's. The cage is built
  and filled by the hero. The turn is neither "which symbols fill this step" nor "which cards go in which block, fired
  left to right". The run is the story's plan of each floor.
- **B5.25-kind.** The verbs are containment's (a class, bars, strain, a breach as a burst, a cell with its days on the
  door) and the challenge video's (the dare, the prize, the hundred days, last to leave, hide and seek, the host who
  cannot be quiet). Nothing is one work's own.

## 14. The simulation

`synthesis/sim.py`. It began as draft-1's `sim.py` and was changed to the rules of section 2. It is a model of this
document, not of the engine.

### 14.1 What it plays

- **Eight Act 1 fights, the same for every player:** three hall moths; two chairs and a night guard; two drain hands
  and a moth; two night guards; a rat swarm and a moth; the thing with a thousand eyes and a moth (hard); the Hall
  Monitor and a guard (hard); the Counting Man and two moths (boss). The Beast has 70 health. The night guard is
  Euclid, with a nerve of 16.
- **An act**: seven of them in order with health carried, and a rest of three tenths before the boss (draft-3's
  method).
- **The same fights grown** (round 2): every thing's nerve and strain, and its hits, at Act 2's and Act 3's sizes
  (10.5), and at the two sizes of the referee's probe (half again and twice, hits as written). And a queue of six
  let in together (two guards, two moths, a chair, drain hands), at each size.
- **Decks:** the starter, and the starter with each route's scalers and partners: seventeen cards for the pot, the
  hundred days and Hype, fifteen for the full house. Each again with two Take Cover.
- **Four players.** *Random.* *Plays everything*: every card, each at the thing nearest its nerve, then the better
  door (draft-3's greedy). *Greedy*: the card that most raises a reading of the state as it stands, until none does,
  then the better door: one ply. *Search*: a beam of 24 over the whole turn; every line is ended on both doors and
  read at the next turn's start, by the leaf section 11's `value` describes. No player reads the draw pile's order.
- **Population:** 40 dev seeds, then 40 confirm seeds (the yard's pools): 320 fights a player a deck, 20 acts.

### 14.2 The players

The starter, 320 fights a player. Dev seeds, with the confirm seeds in brackets.

| | Random | Plays everything | Greedy | Search |
|---|---|---|---|---|
| Fights won | 28.1% (24.4%) | 69.4% (65.6%) | 96.9% (95.6%) | **100% (99.7%)** |
| Boss fights won, of 40 | 10% (0%) | 17.5% (12.5%) | 75% (65%) | 100% (100%) |
| Health lost in a won fight | 33.0 (30.6) | 18.4 (17.3) | 18.2 (17.9) | **11.5 (12.0)** |
| Acts cleared with health carried, of 20 | 0 (0) | 0 (0) | 2 (4) | **20 (19)** |
| Bursts, over the 320 fights | 789 (782) | 906 (914) | 27 (30) | 1 (2) |
| Turns with a card kept in hand | 56% | never | 73% | **64% (64%)** |
| Door held, of turns with something in the pen | 57% | 47% | 22% | **36% (36%)** |

- **Search beats greedy, and greedy beats the player who never keeps quiet.** In single fights the gap between
  search and greedy is small in wins and plain in health (11.5 against 18.2); with health carried it is 20 acts
  against 2.
- **A turn holds a choice.** The searching player keeps a card back on 64% of its turns with every card free, and
  holds the door on 36% of the turns it could: neither none nor all.
- **The starter's readings are round 1's**, to the digit: none of round 2's rules touches a deck of ten cards
  with no day card and no prize.

**The route decks at Act 1's sizes**, the searching player and the player who plays everything. Dev seeds,
confirm in brackets.

| Deck | Fights won | Bosses, of 40 | Health lost in a won fight | Turns to win | Plays everything: fights won | Acts cleared, of 20: search; plays everything |
|---|---|---|---|---|---|---|
| The starter | 100% (99.7%) | 40 (40) | 11.5 (12.0) | 5.0 (5.1) | 69.4% (65.6%) | 20 (19); 0 (0) |
| The pot | 100% (100%) | 40 (40) | 2.1 (2.1) | 2.0 (2.0) | 92.8% (93.4%) | 20 (19); 10 (8) |
| The hundred days | 100% (100%) | 40 (40) | 5.5 (5.1) | 2.8 (2.8) | 98.1% (97.5%) | 20 (20); 19 (18) |
| Hype | 100% (100%) | 40 (40) | 3.9 (3.2) | 3.2 (2.9) | 98.4% (96.9%) | 20 (20); 3 (1) |
| The full house | 100% (100%) | 40 (40) | 5.9 (5.0) | 2.9 (2.8) | 80.3% (87.8%) | 20 (20); 4 (5) |

- **Round 1 read these decks as worse than the starter**: 93.4 to 99.7% of fights, 12.8 to 20.6 health lost in a
  won fight, and 10, 0, 1 and 0 acts of 20, because seventeen cards in hands of five held the starter's Block and
  bars thinner. With the hand of 2.2 a deck seven cards grown has outgrown Act 1's things, as it should: its
  fights are about half as long. Run through this file's simulation again, round 1's three rules give round 1's
  acts (20, 10, 0, 1, 1).
- **Quiet is scarce against things the deck's own size**, not against smaller ones: at Act 1's sizes the player
  who plays every card wins 80 to 98% of fights with a route deck, and at Act 2's sizes 63 to 81% where the
  searching player wins 95 to 99% (14.8). With health carried the gap is plain even here: plays-everything
  clears 10, 19, 3 and 4 acts of 20 where the search clears 20 each.
- **The searching player still keeps cards back**: on 84%, 67%, 86% and 70% of its turns with the four route
  decks, and it holds the door on 29%, 57%, 26% and 58% of the turns it could. The two strain routes hold twice
  as often as the two nerve routes, which is each route's shape.
- **The hundred-day door** locked in 38 fights of 320 at Act 1's sizes (37 on the confirm seeds), 36 (37) of
  them on a pen the bars could not have held. In round 1 it locked in 90.

### 14.3 The routes in the measure's shape

The tables are in 7.2. The shape is the measure's, read from `yard/harness/targets.ts`: every thing's nerve and the
Beast's health raised by `routes.stress`, growth over `routes.windows`, against `routes.line`. Strain stays as
written: the measure scales health, and strain is the module's. Two things are the stand-in's own: the room is kept
full (as a thing is shut in, the next walks in and acts a turn later), and work counts the strain shut in beside the
Fright landed. Ask `T3-routes-shape` carries both to the harness. Two rooms were read: round 1's long room (a moth,
drain hands, a guard and a chair, kept full) and a crowd (eight moths and chairs, kept full).

What each arm holds: *alone*, the starter and the scalers; *with plain cards*, those and four plain cards;
*partners*, the starter, the scalers and their named partners; *random*, eight decks of the starter, the scalers
and four cards drawn from the whole pool (a partner can be drawn); *without the scalers*, the starter and the
partners. And one deck with no route, the starter with seven plain cards, to read what a deck's size alone does.
40 runs an arm, 90% intervals by resampling runs.

### 14.4 Each rule tried the other way

One rule changed back at a time, dev seeds, the searching player unless said. Each printed reading is
`synthesis/cmp-*.txt`. The first three rows are round 2's rules; the rest are round 1's, read again on round 2's
rules. A row that reads the starter alone is as round 1 had it, since the starter is unchanged.

| The rule decided | The other way | What changed |
|---|---|---|
| He goes through his deck every two turns (round 2) | A hand of five whatever the deck (round 1; `cmp-hand-five.txt`) | The four route decks at Act 1's sizes: 95.6%, 99.7%, 93.4% and 99.7% of fights where each now wins all; 12.4, 22.6, 20.6 and 18.5 health lost in a won fight against 2.1, 5.5, 3.9 and 5.9; 11, 0, 1 and 1 acts of 20 against 20 each. The starter with seven random finds: 6 acts of 32 against 25. Section 14.9 has the rest |
| A day card chalks its days only while someone is behind the door (round 2) | On any pen (round 1; `cmp-days-any-pen.txt`) | With the new hand, at Act 2's size: the door locks in 208 fights of 320 against 65, the deck wins 100% and 40 bosses against 98.8% and 36, and the player who plays every card wins 97.5% with it against 81.2%. At Act 3's size with two Take Cover the door locks in 292 against 102, and plays-everything wins 96.3% against 76.6%. A route the careless player rides as well as the careful one is not arranged, and the other three routes give that player 63 to 73% at Act 2's size |
| What the pot brings in takes its share of it (round 2) | The pot stays whole (round 1; `cmp-pot-stays.txt`) | In the long room with partners 11.61 [10.69, 12.37] against 4.61, and the adders with no scaler 2.67 [2.62, 2.71] against 1.91: over the line with nothing arranged. In Act 2's fights 92.2% and 19 bosses against 95.0% and 25; a queue of six 14 of 40 against 30; with two Take Cover 97 bursts against 16 |
| A thing a burst lets out falls to half its nerve | It stays at its nerve and runs in again (draft-1) | Greedy 92.5% against 96.9%, its bosses 19 of 40 against 30; plays-everything 48.7% against 69.4%; the search unchanged; acts the same. But the pen's bars are gone at a burst, so a thing that stays at its nerve runs into no bars at every press after: a fight with one big thing out cannot be recovered. Kept at half, with the fork (15) |
| Every held thing rattles, a Safe one 1 | A Safe thing rattles nothing (draft-1) | The door held on 56% of turns against 36%, with a third fewer days earned by rattle (324 against 485). A free hold becomes the default, and that is what the decision rests on, with the three judges. (The searching player also won fewer bosses under it, 16 of 40. That rule can only help a player, so the loss is its prices', set for the rule decided: 14.7.) |
| Megaphone works through a card he aims | Any card, at the thing nearest its nerve (draft-3) | In the long room it reads higher, 10.07 against 5.83, and among random cards 2.68 [2.14, 3.20]: at the line with no partner named. In fights the Hype deck wins 94.1% and 24 bosses at Act 1's sizes against 100% and 40, with 136 bursts against 28; at Act 2's size 74.7% and 1 boss against 95.9% and 27, with 187 bursts against 18. A payoff he cannot aim breaks the pen that pays it |
| The hundred days as given | The no-clock variant | The days deck at Act 1's sizes: 100% either way, 5.5 health lost either way. At Act 2's size 99.1% and 38 bosses against 98.8% and 36; at Act 3's with two Take Cover 98.1% and 35 against 98.4% and 36. Either is buildable |
| The full-house cards read things in the pen | Things gone in on this press (the judges) | The same to within a fight or two in every reading: at Act 2's size 98.4% and 35 bosses against 98.8% and 36; a queue of six 0 of 40 against 2, and 6 against 6 with two Take Cover. This simulation cannot tell the counts apart; fork 8 |
| A thing's strain is about two thirds of its nerve | About a half (draft-1's, `--strain 0.72`); a quarter higher (`--strain 1.25`) | At a half the player who plays everything wins 97.8% of fights and clears 15 acts of 20, one more than greedy: nothing is scarce. A quarter higher, the search wins 2 boss fights of 40 and clears no act |
| Act 1's things at the size drafted (round 2; fork 3's second axis) | Nerve and strain a fifth smaller (`--size 0.8`); a quarter bigger (`--size 1.25`) | Smaller: the starter's greedy player clears 7 acts of 20 against 2, the search 18. Bigger: with the starter the search wins 91.9% of fights and 17 bosses of 40 and clears no act of 20, while the four route decks still clear 18 to 20 and plays-everything wins 75 to 93% of fights with them. So the starter sits at the edge of Act 1's size, and a deck seven cards grown has a quarter to spare |

### 14.5 The dares

The starter with two Last to Leave, an I Bet I Can and a Found You!, against the same cards with no bet on them, and
against plain finds in the same slots (two Hold the Door, a Lights Out). 320 fights a player, and 20 acts. Dev seeds,
confirm in brackets. Round 1's readings, under a hand of five, are in the last column.

| Deck, the searching player | Fights won | Health lost in a win | Acts cleared, of 20 | Round 1: fights, health, acts |
|---|---|---|---|---|
| Dares | 100% (100%) | 5.2 (5.0) | 20 (20) | 97.5%, 13.4, 12 |
| The same cards with no bet | 100% (100%) | 1.9 (2.0) | 20 (20) | 99.7%, 9.0, 20 |
| Plain finds in their slots | 100% (100%) | 4.4 (4.3) | 20 (20) | 96.9%, 13.7, 12 |

- Of the dare cards it could play, the searching player played 58% (850 played, 616 kept in hand at a turn's end).
  It won 836 of them (98%) and paid 131 health in forfeits over 320 fights.
- So a dare deck fights about as well as a deck of plain finds (5.2 health lost against 4.4), and wins 2.6 prizes
  a fight on top. The bet itself costs about 3 health a fight against the same cards free: that is its price,
  paid in health for money. In round 1 it was about 4.
- The greedy player keeps most dare cards in hand (2,089 kept, 715 played) and wins 96.6% against 100% with the
  plain finds, and 1 act of 20 against 20: a dare is dead weight to a player who cannot plan the shut.
- Draft-1's pay, two more cards for a won dare, read alone (dares that bill nothing, paying nothing or two cards):
  health lost in a won fight 1.9 against 1.9, and 2.0 against 2.0 on the confirm seeds. Cards are not what is
  scarce.
- The simulation plays no shop, so it cannot say what the prize money is worth. T5 reads it on whole runs (fork 5).

### 14.6 What the first passes changed

Each was a failing reading first.

1. With no energy and draft-1's strain, the player who plays every card won nearly every fight with the starter
   (97.8% in the reading kept, 14.4). Bars were never short, so nothing was scarce. Strain was raised 1.4 times: a
   thing's strain is now about two thirds of its nerve. That is the number that makes quiet scarce (fork 3).
2. The long room at three times nerve and strain stalled for every deck. The measure scales health only, so the
   stand-in now scales nerve only, by `routes.stress`.
3. The leaf valued bars only up to twenty, and held a finished room open in the long room so no new thing would walk
   in. Both were the leaf's faults and were mended.
4. Megaphone on draft-3's rule burst the pen four times as often (14.4). It now works through aimed cards, and the
   route gained a reader that turns Hype into bars (Crowd Barrier), because a route that breaks nerve and brings no
   bars is stopped by the pen.
5. The dares (section 5).
6. "Time Flies" is the title of an entry of the wiki. The card is Jump Cut.

Round 2's passes, each a failing reading first:

7. The hand that goes through the deck (2.2) was first "half the deck, rounded up, every turn". A deck of odd size
   then froze into two halves for the whole fight: each hand was the cards not in the last one, and one repeat. The
   starter with one card that does nothing lost 14 boss fights of 120 where the starter lost none, and every odd
   size did the same. Drawing what is left of the pile on the second turn shuffles the whole deck each cycle: the
   starter with one, two, three, four, five or seven such cards then lost no boss fight of 60.
8. With a hand that large, a deck of several cards that draw shuffled its own played cards back in and played them
   again in the same turn, and a turn did not end. A card played now stays out until the turn ends (2.2).
9. With the new hand and round 1's day cards the hundred-day door locked in two fights of three at Act 2's size,
   the player who played every card won 97.5% with that deck, and it stood alone (14.4). A day now passes only for
   somebody.
10. With the new hand and round 1's pot the prize adders alone cleared the growth line. What the pot brings in now
    takes it.
11. A price in the leaf that made the pot worth less while the bars were short made the pot deck burst more, not
    less: it then raised the prize as soon as the bars covered one thing, and the prize brought several. It was
    taken out again. The pilot's handling of the pot on a boss is open (section 23).

### 14.7 What it cannot say

- It plays single fights and one act with a fixed deck: no rewards, pages, trophies, shop, block or plan. An act's
  size is a multiplier on Act 1's things, not that act's content.
- The ten-card starter draws its whole deck every two turns, and so now does every deck.
- Its players look one turn ahead. A route that takes several turns to set up is seen only as far as the leaf's
  prices; the pot on a boss is where that shows most (7.1).
- A rule tried the other way (14.4) is played by a player whose prices were set for the rule decided, so a loss
  there can be the player's and not the rule's. Where that is so the row says which reading the decision rests on.
- Hidden intents, Netted, Jumpy, Jitters, the hiders, the Director and the Porter are not in it. A forfeit owed
  from the last fight lands at its second turn's start there, a turn later than the rule.
- A dare's prize, a cell's pay and the hundred-day trophy are counted and never spent.
- The route readings are a stand-in's. The harness's measure has not read this game (ask `T3-routes-shape`), and
  its long room cannot read a route that works behind a held door (7.2).
- A reshuffle in the middle of a turn now draws from the fight's own generator, so a reading no longer depends on
  which parts ran before it.
- Its numbers are a draft's.

### 14.8 Fights of grown things (round 2; the referee's findings 1 and 4)

The eight fights of 14.1, each from full health, the searching player, 40 seeds a fight: 320 fights a deck, 40
of them the boss. Dev seeds, confirm in brackets. A deck is the starter with a route's scalers and partners, as
Act 1 might leave it; no page, no trophy.

**At Act 2's size**: nerve and strain half again, hits a quarter harder.

| Deck | Fights won | Bosses, of 40 | Health lost in a won fight | Bursts | Door locked, fights | Plays everything: fights won | A queue of six, of 40 |
|---|---|---|---|---|---|---|---|
| The starter | 76.9% (75.3%) | 0 (0) | 28.7 (27.6) | 2 (2) | 0 (0) | 25.3% (29.1%) | 0 (0) |
| The starter, two Take Cover | 93.8% (94.4%) | 20 (22) | 9.3 (8) | 10 (11) | 0 (0) | 46.9% (42.8%) | 1 (0) |
| The pot | 95.0% (94.1%) | 25 (23) | 7.0 (6.6) | 17 (18) | 0 (0) | 63.4% (59.7%) | 30 (30) |
| The pot, two Take Cover | 96.6% (95.6%) | 29 (26) | 2.3 (2.6) | 16 (40) | 0 (0) | 71.3% (60.9%) | 40 (40) |
| The hundred days | 98.8% (99.4%) | 36 (39) | 18.9 (18.8) | 1 (1) | 65 (61) | 81.2% (81.2%) | 1 (2) |
| The hundred days, two Take Cover | 99.7% (100%) | 40 (40) | 5.6 (7.0) | 2 (1) | 71 (62) | 90.3% (86.3%) | 19 (16) |
| Hype | 95.9% (95.3%) | 27 (26) | 13.6 (13.0) | 18 (24) | 0 (0) | 72.8% (74.4%) | 9 (8) |
| Hype, two Take Cover | 100% (99.7%) | 40 (39) | 3.2 (3.8) | 34 (43) | 0 (0) | 94.4% (94.4%) | 25 (26) |
| The full house | 98.8% (98.4%) | 36 (36) | 19.3 (18.5) | 0 (1) | 0 (0) | 72.2% (74.1%) | 2 (5) |
| The full house, two Take Cover | 100% (100%) | 40 (40) | 4.7 (4.8) | 2 (2) | 0 (0) | 87.8% (81.9%) | 6 (7) |

**At Act 3's size**: nerve and strain twice, hits half again. These are still Act 1's decks, two acts behind.

| Deck | Fights won | Bosses, of 40 | Health lost in a won fight | Bursts | Door locked, fights | Plays everything: fights won | A queue of six, of 40 |
|---|---|---|---|---|---|---|---|
| The starter | 44.7% (46.9%) | 0 (0) | 43.2 (42.8) | 3 (1) | 0 (0) | 9.7% (9.1%) | 0 (0) |
| The starter, two Take Cover | 83.1% (83.1%) | 22 (22) | 19.6 (17.5) | 8 (9) | 0 (0) | 27.5% (22.5%) | 0 (0) |
| The pot | 85.6% (84.7%) | 7 (4) | 12.4 (11.1) | 38 (34) | 0 (0) | 38.8% (37.2%) | 2 (3) |
| The pot, two Take Cover | 88.1% (89.1%) | 2 (5) | 3.2 (4.3) | 64 (66) | 0 (0) | 40.6% (39.4%) | 30 (32) |
| The hundred days | 81.2% (79.4%) | 1 (2) | 29.8 (29.4) | 5 (6) | 61 (48) | 56.6% (53.1%) | 0 (0) |
| The hundred days, two Take Cover | 98.4% (98.1%) | 36 (35) | 15.0 (16.6) | 5 (5) | 102 (102) | 76.6% (64.7%) | 0 (0) |
| Hype | 85.0% (85.3%) | 8 (10) | 22.0 (21.4) | 33 (30) | 0 (0) | 56.9% (64.1%) | 0 (0) |
| Hype, two Take Cover | 95.0% (95.0%) | 24 (24) | 6.9 (7.0) | 59 (60) | 0 (0) | 83.1% (87.8%) | 6 (5) |
| The full house | 79.1% (80.6%) | 0 (0) | 31.6 (31.3) | 18 (13) | 0 (0) | 53.7% (49.7%) | 0 (0) |
| The full house, two Take Cover | 97.8% (98.1%) | 37 (40) | 15.3 (15.3) | 24 (25) | 0 (0) | 72.2% (65.9%) | 0 (0) |

**Beside round 1's**: the referee's probe was the same fights with nerve and strain at half again and at twice, hits
as written, each route deck with two Take Cover. Round 1's rules run again through this file's simulation give the
referee's table (its dev column is the middle one here). Fights won, then bosses of 40.

| Deck, with two Take Cover | Half again: round 2 | Half again: round 1 | Twice: round 2 | Twice: round 1 |
|---|---|---|---|---|
| The starter, no Take Cover | 90.6% (92.2%); 10 (15) | 90.6%; 10 | 76.6% (79.1%); 5 (10) | 76.6%; 5 |
| The starter | 92.8% (92.5%); 17 (16) | 93.1%; 27 | 87.8% (86.9%); 32 (31) | 77.8%; 15 |
| The hundred days | 100% (100%); 40 (40) | 100%; 40 | 100% (100%); 40 (40) | 97.5%; 32 |
| The full house | 100% (100%); 40 (40) | 98.4%; 38 | 100% (100%); 40 (40) | 95.3%; 29 |
| Hype | 100% (100%); 40 (40) | 90.0%; 11 | 94.1% (95.0%); 21 (24) | 84.4%; 8 |
| The pot | 97.5% (98.1%); 32 (34) | 87.5%; 10 | 88.7% (88.7%); 4 (5) | 76.9%; 3 |

- **Enemies that grow are met by a deck that grows.** The starter wins 76.9% of Act 2's fights and none of its
  bosses, and 44.7% of Act 3's. A route deck from Act 1 wins 95 to 99% of Act 2's fights and 25 to 36 of its
  bosses; against Act 3's it wins 79 to 86% and next to no boss until it has more Block.
- **Each route's cost shows as health.** At Act 2's size a won fight costs the pot deck 7.0 health, Hype 13.6, the
  days 18.9 and the full house 19.3: the two routes that hold a door pay for the time it takes.
- **The price still binds.** The player who plays every card wins 63 to 81% of Act 2's fights with a route deck
  and 39 to 57% of Act 3's, where the searching player wins 95 to 99% and 79 to 86%.
- **The pot and a boss.** With two Take Cover at Act 3's size the pot deck wins 2 (5) bosses of 40 where the
  starter with the same two wins 22 (22), and it bursts 54 (53) times in those 40 fights. The prize is offered
  before the bars are up. That is the simulation's player, which looks one turn ahead (14.7); it is also the
  route's own cost, and it is why the pot is the crowd's route and not the boss's (7.1).
- **The lock** goes off in 65 (61) fights of 320 at Act 2's size and 102 (102) at Act 3's with two Take Cover.
  Under round 1's rules it went off in 205 and 277 of the referee's fights.
- **Against round 1's rules on the referee's own fights**, every route deck wins more, and the order the referee
  found holds for bosses: the two strain routes first, then Hype, then the pot.

### 14.9 What a card found does to the deck (round 2; the referee's finding 5)

An act in order with health carried, the searching player, 20 seeds a deck. Dev seeds, confirm in brackets. The last
column is round 1's rules run again through this file's simulation (`--draw five --days-free --pot-stays`), dev
seeds.

| Deck | Acts cleared | Fights cleared, of 7 | Round 1's hand: acts, fights |
|---|---|---|---|
| The starter | 20 (19) of 20 | 7.0 (6.95) | 20, 7.0 |
| The starter and one card that does nothing | 18 (19) of 20 | 6.9 (6.95) | 9, 6.35 |
| and two | 19 (19) of 20 | 6.95 (6.95) | 1, 5.25 |
| and four | 19 (19) of 20 | 6.95 (6.95) | 0, 2.8 |
| and seven | 18 (17) of 20 | 6.9 (6.85) | 0, 1.75 |
| The starter and one card of the pool, each of the 24 in turn: the mean | 16.6 (16.5) of 20 | 6.81 (6.81) | 11.2, 6.4 |
| The starter and two finds drawn at random (8 decks) | 34 (34) of 40 | 6.78 (6.85) | 27, 6.47 |
| and four | 29 (26) of 40 | 6.72 (6.55) | 19, 5.8 |
| and seven | 31 (30) of 40 | 6.78 (6.75) | 7, 4.12 |

The same against Act 2's things, where the starter is short (1.8 fights of 7 and no act):

| Deck | Acts cleared | Fights cleared, of 7 | Round 1's hand: acts, fights |
|---|---|---|---|
| The starter | 0 (0) of 20 | 1.8 (1.85) | 0, 1.8 |
| and one, two, four, seven cards that do nothing | 0 each | 1.55 to 1.95 | 0 each; 1.65, 1.05, 0.65, 0.45 |
| and one card of the pool: the mean | 0 (0) of 20 | 2.29 (2.2) | 0, 1.8 |
| and two finds drawn at random | 6 (7) of 40 | 3.15 (3.2) | 1, 2.27 |
| and four | 8 (6) of 40 | 4.42 (3.95) | 0, 1.68 |
| and seven | 12 (11) of 40 | 4.62 (4.75) | 0, 1.4 |

- **A deck's size alone costs nothing now.** A card that does nothing is the control: it is never played, so all it
  does is make the deck bigger. One to seven of them leave the starter's acts where they were, to within two of
  20. Under round 1's hand one cost it 11 acts of 20, two cost 19, and four cost every one. On boss fights from
  full health, 60 a deck, the starter with none, one, two, three, four, five or seven such cards wins 60 of 60;
  it loses 30.1 health with none and 32.4 to 33.9 with any, the price of halves that are less even.
- **More finds no longer cost more.** Under round 1's hand each find drawn at random made the starter worse: 27, 19
  and 7 acts of 40 with two, four and seven. Now seven do as well as two. Against Act 2's things, where a deck must
  have grown, seven finds take the starter from 1.8 fights to 4.6 and from no act to 12 of 40; under round 1's
  hand they took it down to 1.4.
- **A real card can still read worse than no card, and that is the player's.** Of the 24 single finds, 17 (18)
  leave the starter within a quarter of a fight of where it was; under round 1's hand 5 did. The ones that read
  lower are the cards that draw (Read Me the Rules, Head Count, Tally) and lone pieces of a route (Everybody Back
  In, Jump Cut, Room for One More). A card that does nothing in the same slot costs nothing, so what reads there
  is the simulation's player playing a card its leaf misprices, on prices set for the starter (14.7). A card that
  draws now has a cost the leaf does not see: it takes from the next hand.
- **What T5 reads to confirm it**, on the engine with its own pilot: the share of single finds that leave the
  starter no worse over an act (the referee's measure), with a card that does nothing beside them. The direction:
  the card that does nothing costs nothing, and nine finds in ten are no worse. It is a measure with no arms, not
  a fork: the rule is settled in 2.2.
- **Two faults of the hand were found on the way and are mended in the rule** (14.6, items 7 and 8): a deck of odd
  size frozen in two halves, and a card that draws played again in the same turn.

## 15. Forks for T5

Each has its measure and its direction, named before anything is measured. None is a win rate alone. The first arm of
each is as decided.

| # | Fork | Arms | Measure | Direction |
|---|---|---|---|---|
| 1 | `hundred-days` | as given (the lock); count-up (every ten days a bar) | The share of the days deck's fights where the tally changes the line: a lock that catches past the bars, or day-bars that hold a rattle the bars alone would not | The owner at stop 1 (LN7, L75). Both built and logged; the share is shown to him beside each |
| 2 | `burst` | half its nerve and a harder hit that turn; stays at its nerve (draft-1); half its nerve and a quarter braver (draft-3's price for a run-out) | With health carried over the act: the greedy player's health left against the search's; and the share of fights that burst at two presses running | The widest gap whose share of fights bursting twice running stays under one in twenty for the searching player. Never a softer burst (the bold judge) |
| 3 | `strain`, on two axes | Strain against nerve: as drafted (about two thirds); a quarter lower; a quarter higher. Size, every thing's nerve and strain together: as drafted by act (10.5); a fifth lower; a quarter higher | The share of the reference player's turns with a card kept in hand; the plays-everything player's acts cleared against greedy's, with health carried. For size: with the deck an act leaves, against the next act's things, the fights the plays-everything player wins beside the reference player's, and the turns a won fight takes | Kept in hand on between a third and four fifths of turns (draft-3's band), with plays-everything clearing fewer acts than greedy. For size: the widest gap between the two players at which a won fight takes no more turns than Act 1's does with the starter |
| 4 | `rattle` | 1, 2, 4; 0, 2, 4 (draft-1); 2, 2, 2 | The share of turns the door is held of those it could be; days earned by rattle a fight | Held between a fifth and a half; a class that changes the share |
| 5 | `dare` | a bet by card, paid in prize money; two shut in for every dare, paid in two cards (draft-1) | On whole runs: the share of dare cards in hand that are played; the share won; health lost to forfeits a fight; what the prize money bought | Played between a fifth and four fifths; a run with dares ends no poorer in health and cards together than the same run with plain finds |
| 6 | `megaphone` | aimed cards only; any card at the nearest thing (draft-3) | The Hype deck's bursts a fight, and its fights won, beside its route reading | The arm that clears the line with fewer bursts a fight than the pot deck's |
| 7 | `hidden` | a hider found by an aimed card; nothing hidden | The share of a fight's intents hidden; the share of hiders found before they first act | Found before acting more often than not, or Found You! is cheaper |
| 8 | `full-house` | things in the pen; things gone in on this press | In fights with a crowd of five or more at each act's size, and on each act's boss: the full-house deck's fights won and health lost, beside the pot deck's on the same fights. Round 1 aimed this at the long room, which cannot read it (7.2) | The count under which the deck wins a crowd as often as it wins a boss with company. If neither does, Squeeze In keeps the pen's count and a card that counts the press joins the pool beside it |

T5's gate leaves at most two open. Fork 1 is the owner's and stays open to stop 1 whatever is measured.

## 16. Every name, checked

- `belongs.py check` and `entries.py check` on this file: both exit 0.
- Every card, trophy, status and rule word here was held by hand against the SCP Wiki's entry titles, from a T2 seat's
  extract of the series pages (20,572 titles and alternate titles). Three hits were changed: the card Time Flies (an
  entry's title) is Jump Cut, and the card's number is Loud, not Noise or Quiet (both titles; noise is also delve's
  word). The class words Safe and Euclid are entry titles too; they are the setting's general words, credited to the
  wiki (story 5.6), and never on a control.
- Mystery Box (draft-4) and Odd Couple (draft-1's trophy) are not used: the first is an entry's title, as draft-2's
  seat found, and the second is a well-known work's name.
- The game's titles list is not in the lane yet. LN30 has A3's seat fill it with `titles.py fill` before the pool's
  names are checked; this file's names go through that check again then.

## 17. What was taken from each draft, and what was dropped

### draft-1, the pen and the door: the base

Taken: the pen that must hold what runs into it (bars against strain, the burst, held or shut); the scarecrow; the
class as strain and rattle; the hundred days as a lock on the door, played in the fight; the pot, whose cost is the
same fact as its payoff; dares; a cell that pays the square of its head count; *The One with the High Ceiling*; Nan's
three as one trophy a route; the Porter caught by walking in last; held things kept on the row with `hesitate`, so no
`won` member is asked for; the `mech` operation in the card slot; the payload of two settings.

Dropped: **the three sticks of chalk.** With them the turn's frame is the reference's (judge-rows, judge-bold), and
the simulation shows noise is price enough once strain is real. **A Safe thing held for nothing** (all three judges):
every held thing rattles. **A day for each stick unspent and for each turn held**: a day is a bar rattled away.
**Ten Thousand Years, and trophies that start a count**: a trophy feeds a count and never hands it over. **Lockdown as
a route** (it read 1.46, and both lenses that read it asked for it to go or be rebuilt): *The Old Padlock* stays as a
trophy. **A burst that leaves things at their nerve** (14.4). **Nerve kept outside health** (11). **A dare's pay in
cards** (14.5). **Its stand-in names.**

### draft-2, One Door a Night

Taken: a format beside every card, and every name held against the wiki's entry titles; a route's cost in its own
kind; a count that only the player's own arranging feeds (its fix to the streak); a card that carries two modules'
data, each firing its own part (L62 by structure); the reading of each scaler alone, with partners and among random
cards against the line read from `targets.ts`; the play triangle that names what it will do.

Dropped: **Fight worn down on a bar drawn as health.** It meets LN12-cage by the letter, and it is the nearest of the
top three to "weaken, then catch" (judge-bold, judge-rows). Here nothing is worn: a thing runs. **The fresh catch.**
Its job, a reason to wait that is paid in the run, is done by the square of a cell's head count and by a dare's prize.
**Ten days a fight at home** (all three judges): the hundred days are played. **Fear as Prize's twin**, and Scared as a
status: fear is the nerve bar itself. **Promises billed in prize money** (the bill was never charged in its
simulation, and nothing holds gold at zero). **Lineup** as a route (it did not clear the line); its guests can come
back as pool cards at A3.

### draft-3, Quiet

Taken: **every card makes noise, and the strongest card in hand is the one he does not play.** It is the price that
replaces energy, and LN19 as the rule of the fight. Hype, read by Megaphone, as a route; Megaphone that cannot be
turned off; Shaken at half nerve; a hider found only by a card aimed at it; the quiet door card in the starter; its
method (two seed pools, health carried through an act, each route also read as its partners without the scaler); its
list of what the simulation changed, kept here as 14.6.

Dropped: **the room's doors and cage room.** They are the largest build of the five and three of their rules have no
path in the engine (judge-buildable). The pen's bars against strain do the same job with one number. **A thing that
runs out of the room, "gone up ahead"** (a hole in LN12-cage, judge-rows): here nothing leaves but by a shut door.
**The lock that grows by itself, and Doorstop** (all three judges). **Things caught this fight as a count** (all
three). **A caged thing that gets out by its class, and a prize's arrival opening a shut door** (a risk's bill taking
back a catch). **A hundred days that change no win.** **Megaphone at the nearest thing** (14.4). **Eight statuses in
module state**: the table of 7.5 is the game's status table.

### draft-4, One slam a turn

Taken: marks that only play adds, never a turn passing; a forfeit carried into the next fight, which nothing
forgives; a status that takes Fright over time (its Jitters); its measure of what a wider beam finds, for A2.

Dropped: the turn (its greedy player plays it as well as its search); the bolt at zero; **"never past its line"** on
every big payoff (judge-bold: the mechanic's own price waived); Grand Prize at a flat three promises; the block's
reputation (it grows by itself); Last to Leave on Block kept (the reference's own set); the name Mystery Box; the
Copier opening a cage (the story gives a broken hold to the Porter).

### draft-codex, One Cage Mouth

Taken: the wording of the caged-defeat ask (a batch before one `settle`, and its test); the opening hand's quiet card
through `init`; the test for L62 (the defining module's JSON equal across the risk hook); what the routes measure
needs for a game that deals no damage; a risk bill that is not waived at the win (its own was, which is why).

Dropped: cards spent through the end-turn payload (both earlier games' action, and the search's weak point); the
variant as the default (LN7's example is the default until evidence moves it); a hundred presses that pay nothing; a
payoff in Block that cages nothing; the shop refusing a card; the run layer, which is the story's.

## 18. Where the judges disagreed, and what was decided

| The question | The judges | Decided | Evidence | To overrule |
|---|---|---|---|---|
| The base | rows and buildable: draft-2. bold: draft-3. All three: draft-1 second or third | Draft-1's pen, under draft-3's price | Each judge names the pen as the thing to lay under its first pick: rows' open item 2, bold's own line "put draft-1's pen first and take noise as a cost on its cards", buildable's "nerve the health". Section 14.2: the turn binds | Take draft-2's door on a bar with a floor: it is cheaper and the measure reads it today. Its hundred days are then not played, and LN12-cage is met by the letter |
| Whether a thing has health | rows: nothing should. buildable: a thing's resistance should be the chassis's health | Both. The player sees nerve filling and nothing dies; the engine keeps the nerve left in `hp` | judge-buildable's facts 3 to 5: the leaf, the bar, the text game and the measure read health and nothing else | Keep nerve in the module's state and ask the harness for a member that reports a module's work and its stress: M, before A3 |
| Energy | buildable: keep draft-1's chalk. rows: drop it unless the pen needs a price. bold: noise is the price | No energy; a card's price is its Loud number | The pen does need a price (14.4's last row: at draft-1's strain, playing everything wins 97.8%). Noise is that price once strain is real: plays-everything wins 69% and no act, and the search keeps a card back on 64% of turns | Give the economy three a turn. The tin then shows it, and fork 3's strain comes down a quarter |
| A card's word to a module | buildable: `mech` in the card slot. Drafts 2, 3, 4: the `cardPlayed` hook | `mech` in the card slot | A card's words stay written from its operations, and the scaling measure reads operations as data | File `cardPlayed` with its first reader and its test |
| The class | rows: what holds a thing (draft-3, draft-codex). buildable: a number the cage must beat | A number and a behaviour: strain, and the rattle on a held door | "Keter means it gets out" is the rattle; a procedure by class asked for rules the engine has no path for | Give Keter a rule of its own (held only by the lock): one promise and its test |
| The hundred days | rows, bold: played, draft-1's or draft-4's. buildable: draft-2's at home is the cheap one | Draft-1's lock, played; cells keep the days they went down with | 4.1: the lock caught past the bars in 87 fights of 320 | Section 4.2's variant, by the owner at stop 1 |
| How a day is earned | rows, buildable: a day for each bar rattled away. bold: every held thing rattles, and the scarecrow stays | Both | 14.4: a free hold is held on 56% of turns | Fork 4 |
| The pile-in's count | all three: things gone in on this press | Things in the pen. Round 1 added "and it is not a route"; round 2 put the route back on the fights' reading (7.4) | 14.4: the two counts read the same in every fight the simulation plays | Fork 8, in fights with a crowd |
| Lockdown | buildable: drop it as a route. bold: give it a price and a height | Dropped as a route | It read 1.46 in its own draft; three routes clear without it | Bring it back at A3 on the bold judge's count (kept bars rattle with every thing they ever held) |
| The dare's cost | bold: too soft; each open dare should raise the next. rows, buildable: take it as written | The step is taken. The pay was changed and the bet named by the card | 14.5 | Fork 5 |
| The pot's reach | draft-1's fork (every loose thing, or one); bold: keep every loose thing | Every loose thing | The cost is the payoff's own fact; its bursts show it | Make it the thing it is offered to; the route then asks less |

## 19. What T4 builds first, and how each promise is proved

### 19.1 What T4 builds, in order

1. **The three asks** `T3-caged`, `T3-zero-say` and `T3-card-mech`, already filed. Until core answers, the pen's
   press runs behind a port, as delve's Work did, with a stand-in for each verb.
2. **The press**, one pure function of the pen's state, the things, the door's setting and a port: section 2.4's four
   steps, then the rattle, then the scarecrow. Every promise of the pen is proved on it first.
3. **`pen` and `dare`** on the contract (section 11), with `value` and `scales` written with the module (LN14).
4. **The probe pack** in place of the scaffold's, at this file's draft numbers: the starter, section 3's 27 pool
   cards, the simulation's eight kinds of thing and eight fights, the statuses of 7.5 that those cards use, the ten
   trophies of 7.3 as relics. The economy gives no energy; every fight is won by clearing the room (no step). The
   pack's `map` is 10.6's, with its test; where an ask of 10.6 is still open the test names it and fails on that
   alone.
5. **`bible/plan.ts`** (section 20) and **`bible/forks.json`** (section 15), then T5's measuring job.

### 19.2 The promises, and the test that proves each

Each promise's example is a test whose title starts `promise N:`. An example is written as a function of the thing it
tests, so a deliberate break's test runs the same example on a planted copy and expects it to fail.

| # | Promise | Its proof |
|---|---|---|
| 1 | Nothing is killed. No card lowers a thing's health but as Fright against its nerve, and a thing leaves a fight only through a shut door. | A thing frightened far past its nerve is still on the board until the press. Every `defeated` event of a won fight says "caged". The pack's check finds no other path |
| 2 | There is no energy. A card costs nothing to play; its price is its Loud number, Fright on every loose thing, its own target too. | Five cards played from a hand of five. The observation has no energy (`unused`). A Loud 2 card moves every loose thing 2 and no held thing |
| 3 | At the press every loose thing whose Fright has reached its nerve runs into the pen, and the pot is offered to the rest nearest first: a thing it covers runs in and takes what it was short by. None is chosen and none is left. | Three things, two at their nerve: two run. A pot of 5 brings in the third at 5 short, and the pot reads 0. A pot of 5 with two things each 3 short brings in one, and reads 2 |
| 4 | The pen holds while its bars are at least the strain of everything in it. Short, it bursts: the bars are gone, and everything in it is out, acts that turn half again as hard, and falls to half its nerve. | Bars equal to the strain hold; one fewer bursts. After the burst the bars read 0, each thing's Fright is half its nerve, and its hit that turn is the forecast's |
| 5 | A shut door catches everything in a pen that holds, as one cell. Its bars go with it and a new pen stands with none. A held door costs each thing in it its next move. | Two things shut in: one cell of two, bars 0, both gone. Held: both stay on the row and neither acts |
| 6 | Every held thing rattles the bars by its class as the things' turn ends, and a day is chalked on the door for each bar it takes. | A Safe, a Euclid and a Keter held: seven bars gone, seven days. With three bars up: three gone, three days |
| 7 | At each turn's start each loose thing takes one Fright for each thing in the pen. | Two held, one loose: it takes 2. None held: 0 |
| 8 | A door with a hundred days on it locks on whatever is in the pen, whatever the bars (as given). In the variant there is no lock, and every ten days are a bar rattling cannot take. | At 99 days a short pen bursts; at 100 it is caught. Under `count-up`, 100 days hold ten strain with no bars and nothing locks |
| 9 | Days last the fight, and the pot lasts until something takes it. Days rise only by bars rattled away and by day cards played while someone is behind the door, never by a turn passing and never on an empty pen. | Ten turns with an empty pen and no card: 0 days. A Week Goes By on an empty pen: 0 days, and its bars. The same card with a moth held: 7. A shut door: the next pen's door starts at the same tally |
| 10 | A thing at half its nerve or more hits a quarter softer, read as it acts. | A hit of 8 lands as 8 at one under half, and as 6 at half. A thing scared past half this turn hits softer this turn |
| 11 | What the screen shows before the press is what the press does. | Over the probe's walks: for each of the two payloads, the `mech` events of `endTurnPlan` (runners, burst, lock, catches) equal the events of the press that follows |
| 12 | The fight is won only when the last thing is shut in. A held thing is not caught. | The last thing held: the fight goes on. Shut: won |
| 13 | The first hand of a fight holds a quiet Block card when the deck has one. | Twenty shuffles of the starter: every first hand holds Lean on It or Duck, and the draw pile's cards are the same cards |
| 14 | A hider's intent shows from the moment a card is aimed at it. A card's Loud number alone does not find it. | Lights Out: still hidden. Surprise! on it: shown, and it stays shown |
| 15 | Megaphone works only through a card he aims at a thing. | With Megaphone down and Hype 5: Surprise! frightens its target 5 more; Put Up Bars frightens nothing more |
| 16 | A dare names its bet. It is judged at the end of the turn after it is taken, or as the room clears. Won, it pays prize money. Lost, its forfeit lands at the start of the turn after, or at the first turn of the next fight. | Four fights: a dare met next turn; one missed; one met as the room clears; one missed as it clears, whose forfeit is the first thing the next fight does |
| 17 | Each dare open when another is taken raises the new one's forfeit. Nothing refuses a dare. | Three dares in one turn: their forfeits rise by the step, and all three are open |
| 18 | `dare` writes none of `pen`'s state. | 11.3's test, on the pair of modules |
| 19 | A cell pays prize money by the square of its head count as the fight closes. The first cell of an act shut with a hundred days on its door pays a trophy. | Cells of 3, 1 and 1 pay 11. A locked cell in Act 1 pays one trophy, and a second pays none |
| 20 | `progress` never falls. | A burst after a catch leaves it where it was. `mechanic.contract`'s probe reads it too |
| 21 | The Porter's *After you* opens the pen. He walks into an empty pen the Beast holds open when nothing else is loose. | A held pen of two: his move bursts it. Alone with him, door held: he is in the pen; shut: caught |
| 22 | He goes through his deck every two turns: half of a fresh pile, rounded up, then what is left, and never fewer than five. So a card found never makes another card come round less often. | Decks of 10, 11, 17 and 30 draw 5 and 5, 6 and 5, 9 and 8, 15 and 15; a deck of 8 draws 5 a turn. Over ten turns with no card that draws, every card of a deck of ten or more is drawn exactly five times; under `hand: "five"` a card of the deck of 17 is drawn twice |
| 23 | No card is played twice in a turn: a card played joins the discard pile as the turn ends. | The starter with three Read Me the Rules, all three played in one turn with the pile run out: the shuffle that follows holds none of them, and the turn ends after at most thirteen plays |

### 19.3 The deliberate breaks

T4 makes each break and shows the check that catches it.

| Break | Caught by |
|---|---|
| `dare` takes a bar off the pen when it bills | The engine's L62 comparison; promise 18's test |
| A thing at zero is removed as killed | Promise 1's example |
| A day chalked for a turn passing, or by a day card on an empty pen | Promise 9's example |
| A pot that stays whole after it brings a thing in | Promise 3's example |
| A hand of five from a deck of seventeen | Promise 22's example |
| A card played that is shuffled back in the same turn | Promise 23's example |
| A Safe thing that rattles nothing | Promise 6's example |
| The lock under `count-up` | Promise 8's example |
| A burst that leaves things at their nerve | Promise 4's example |
| `progress` that falls at a burst | Promise 20's example; `mechanic.contract`'s probe |
| A room cleared around a held thing | Promise 12's example |
| A forfeit forgiven at the win | Promise 16's example |
| Megaphone firing on a card with no target | Promise 15's example |
| A plan before the press that leaves out a runner | Promise 11's example |
| A card with a `mech` event the pen does not know; an aimed card with no `aimed`; a power not used up; a status that lowers a thing's health | `pen.check` |
| A dare card with no bet | `dare.check` |

## 20. The plan

What the next stage writes as data in `yard/games/beast/bible/plan.ts` (export `plan`, a `Plan` of
`yard/harness/checks/types.ts`), where the checks read it. No identifier carries the title or the hook: the modules
are `pen` and `dare`.

| Part | What it holds |
|---|---|
| **The modules** | `plan.mechanics`: `pen` (defining), `dare` (risk). `secondWay: false` is the `pen` module's own member |
| **The promises** | `plan.promises`: the twenty-three of 19.2, in order, from a `PROMISES` list (promise N is `PROMISES[N - 1]`) |
| **The forks** | `bible/forks.json`: the eight of section 15, each with its arms as content paths, its measure, its direction, its player (the reference player: the engine's searching player with the modules' `value`) and its population, written before anything is measured |
| **The growth systems** | `plan.growth`, four: "the deck: cards of each route, found and bought"; "Ruth's pages: a card's better face"; "trophies: what feeds a count, lifts a limit of the pen, or leans into dares"; "the block: cells that pay by the square of their head count, and a trophy for an act's first hundred-day cell" |
| **The routes** | `plan.archetypes`: `pot`, `days`, `hype`, `full-house` (7.1). A card's route is its `mech.pen.route`. Each route's scalers and counts are the `scales` words of 11.1: the pot ("the pot"), the hundred days ("days on the door"), Hype ("your Hype"), the full house ("things in the pen"). Two break nerve and are read in the measure's shape; two break strain and are read in fights until the measure reads a held door (7.2) |
| **The map** | The content's `map`, as 10.6 writes it, with A1's test that every seed's act meets it. Not a field of `Plan` |
| **The risk resource** | Not a field of `Plan`. Dares: the open dares, the forfeits due and what is owed are `dare`'s state (11.2) |
| **The statuses** | Not a field. The pack's status table holds Shaken, Riled, Jumpy, Waiting, Jitters, Hiding, Hype and Netted (7.5). Block is the chassis's. Fright is the chassis's health under the word "nerve" |
| **The hub's places** | `plan.hub`: none of the module's. The story's rooms: the bunk room (Rest), the tray lift's hatch (Shop), the block and Cell One (home) |
| **What a check counts** | `plan.counts`, what this plan itself promises: `acts` 3; `people` and `bosses` as `bible/story.ts` names them; `archetypes` 4; `scalers` 9 (the cards marked in section 3); `growth` 4; `promises` 23; `forks` 8. And the probe pack's sizes, which T4 writes as it builds it: `cards` 32 (the starter's 5 and 27 of the pool), `enemies` 8 kinds, `encounters` 8 fights (5 plain, 2 hard, 1 boss), `relics` 10. The game's pool, relics and encounters are A3's and A4's to write here when they write them; the harness's content plan is the target `content.counts`, and no number of it is copied |
| **Acts built** | `plan.built`: absent. The first act by the join and every act by the integration, as the graph has it |

## 21. The owner's rows and the lines carried

| Row | Met by |
|---|---|
| L13-story, L13-style | Built on the story's synthesis (T2 r4) and the kept style (`gloss`, T6 r2): the cage, the chalk, the door, the camera, the net, Nan's three, the Porter's manners, the play triangle. Where the style drew something the mechanic does not have (the tin of energy), ask `T3-pen-screen` says so |
| L17 | One defining mechanic, the pen, before any content. T4 replaces the scaffold's pack from it |
| L5, L80 | The reference read for its reasons: a turn is new when it changes what is scarce (section 1); runs go off where two systems multiply (section 6). One card pool |
| L9 | Section 6: four growth systems. A card found is growth and never a cost by the deck's size (2.2, 14.9) |
| L21 | 7.3: three trophies that lift a limit of the pen and keep a price |
| L25 | Four routes (7.1), and dares |
| L123 | 10.5: what grows by act, and the number the player's growth must meet |
| LN21, LN22 | 10.6: the Site's plan as the content's `map`: its kinds, rows, widths, weights and spacing, with what a seed's plan holds |
| LN31 | Section 24: the nine findings, each with what changed |
| L27, L28 | 7.5's table; 7.3's Mixed Bag and the two variety cards |
| L133, P1 | 7.6; each route's cost is its own and nothing is capped |
| P17 | Section 23 ends with what was done and what is open |
| B5.14-office | 10.3 |
| LN7 | Section 4: as given, dated, the hundred unmoved, the variant beside it |
| LN10 | Section 3: a format beside every card |
| LN12-cage | Promise 1; nothing has health to lose and nothing leaves but by a shut door |
| B5.25-kind | Section 13's last line |
| B1.4-risk-relics | Section 5's three trophies |
| LN13, B5.24-routes | 7.1 and 7.2: four routes, each with its scaler, what it asks and its cost, read in the measure's shape and in fights of grown things. No one route stands above the rest once days pass only for somebody |
| LN14 | 11.1's `scales`, for T4 to write with the module |
| LN19 | Section 1; 2.1's old things; the scarecrow |

## 22. Decided in this seat

Each can be undone; section 18 holds the eleven that answer a judge.

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A thing's strain is about two thirds of its nerve | Draft-1's half | 14.4's last row: at a half, with no energy, playing everything wins 97.8% of fights and 15 acts of 20 | Fork 3 |
| A burst leaves things at half their nerve, angry for a turn | Draft-1's: at their nerve | 14.4: draft-1's widens greedy's gap by 4 points and can lock a fight | Fork 2 |
| Megaphone works through aimed cards; Hype has a reader for bars | Draft-3's Megaphone | 14.4 | Fork 6 |
| Round 1: the full-house cards are not a route, and read things in the pen. Round 2 overturned the first half (7.4) | A fourth route on the judges' count | Round 1's long room read it flat and could not tell; in fights it pens bosses | Fork 8 |
| A dare pays prize money, names its own bet, and is owed past the fight | Draft-1's two cards and a bet of two | 14.5 | Fork 5 |
| The card's number is "Loud" | "Noise" | An entry's title, and delve's word (section 16) | Rename in the words table |
| Nan's three are the three route trophies, each feeding a count | Draft-1's three, each starting a count | The judges on trophies that hand a count over | Name three others in 7.3 |
| The Porter is caught by a held door | Draft-3's card After You | No new card; the verb is the mechanic's own | A4 writes the card |
| The variant is "every ten days a bar" | Draft-1's "every day a bar" | With a day for each bar rattled away, a day that is a bar makes the rattle cost nothing | Change the ten in the tuning |
| The simulation is kept beside this file | In the seat's scratch folder only | T4 and T5 read its fights and its leaf; delve's is kept the same way | Delete `synthesis/` |
| Four asks to the harness and one to graphics are filed now | Left to T4, as every draft did | The judges' first open item: no ask held what the measure cannot read | Decline them with `pnpm yard ask --decline` |
| **Round 2.** He goes through his deck every two turns | Round 1's hand of five; or a fork for T5, as the referee proposed (LN31 asks for a rule) | 14.9: a card that does nothing cost the starter 11 acts of 20 under a hand of five, and costs it none now | `hand: "five"` in the pen's tuning |
| **Round 2.** A day card chalks its days only while someone is behind the door | Round 1's day cards, on any pen; or a tally that stops at a hundred | 14.4: with the new hand and round 1's day cards the door locked in 208 fights of 320 at Act 2's size, and the player who plays every card won 97.5% with that deck | `days: "any-pen"` in the pen's tuning |
| **Round 2.** What the pot brings in takes its share of it | Round 1's pot, whole for the fight; or bars for the pot, as the referee offered | 14.4: with the new hand the adders alone cleared the line (2.67), and a pot over half a nerve sent a thing back in at every press; taken, the pot deck with two Take Cover bursts 16 times in Act 2's 320 fights against 97 and wins a queue of six 30 times of 40 against 14 | `pot: "stays"` in the pen's tuning |
| **Round 2.** Four routes: the full house is one, read in fights | Three routes, as round 1; or two, counting only what the long room reads | 7.2: 36 bosses of 40 at Act 2's size where the starter wins none | Take `full-house` out of `plan.archetypes` |
| **Round 2.** The acts' sizes are drafted here: half again and twice, hits by less | Left to A4 with no number | 14.8: at those sizes the deck Act 1 leaves is about right for Act 2 and short for Act 3 | A4 and A6 set the game's; fork 3's second axis measures it |
| **Round 2.** The plan's widths and weights are drafted here, and a Rest room is two kinds until the map offers a choice in one stop | Left to A1, as the story left them; one Rest kind, waiting on the harness | 10.6: 300 plans made with the core's own maker, none with a fault | A1 changes them in the content; one kind once `T3-map-rules` is answered |
| **Round 2.** What the screen shows before the press is `endTurnPlan`'s events, and `endTurn.forecast` is absent | Ask the harness for a forecast that lists a module's events | The forecast member lists card fires, and the press fires none; the plan already carries the pen's events | File the ask, with its first reader |
| **Round 2.** The example fight is the starter and one find | Round 1's three finds | With three finds and the new hand that fight ends on turn 2 and asks nothing | `--deck "Last to Leave,Steel Bars,Found You!"` |

## 23. Done and open

Done: one mechanic, the pen, with noise as a card's price and a hand that goes through the deck every two turns;
its risk module; four growth systems; four arranged routes, two read in the measure's shape and two in fights of
grown things, on two seed pools; what grows by act; the run on the Site's plan as the content's map, made 300
times with the core's own maker; the hundred days as given and the variant; the example fight; the contract for
both modules with the L62 test; twelve asks filed; twenty-three promises with their proofs and the breaks; eight
forks with measures; the plan; a simulation of four players over the same fights, with each changed rule read
both ways and round 1's rules run again beside round 2's.

Open, worst first:

1. **The harness's measure has not read this game**, and as built it cannot read two of the four routes: it scales
   nerve and not strain, its player never holds a door, and its base is the starter where this game's hand grows
   with the deck (`T3-routes-shape`, `T3-routes-size`). `bold.spike-proved`, `bold.routes` and `bold.one-route`
   wait on it.
2. **Core asks stand between T4 and the engine**: `T3-caged`, `T3-zero-say`, `T3-card-mech` with `T3-card-aim`,
   `T3-played-out`, `T3-plan-about`. T4 builds behind a port until they are answered. Without `T3-played-out` a
   deck of cards that draw can play itself without end.
3. **The map's rules cannot yet make this plan** (`T3-map-rules`, `T2-plan-settled`): a kind that stands only on
   its spine row stops the maker. A1's map test fails on that until it is answered.
4. **The pilot on a boss with a pot deck.** The simulation's player offers the prize before the bars are up and
   wins fewer bosses than the same deck with no pot card (7.1, 14.8). A2 teaches the engine's pilot, or A3 gives
   the pot a card that waits for the bars.
5. **A real find can still read worse than a card that does nothing** (14.9): seven of the 24 single finds, the
   cards that draw and lone pieces of a route. T5 reads the referee's measure on the engine.
6. **The acts' sizes are drafts on a multiplier.** A4 and A6 set them; fork 3's second axis measures them.
7. **The full house loses a crowd** (2 fights of 40 against a queue of six at Act 2's size). Fork 8 measures a
   card that counts the press.
8. **Search beats greedy by little in single fights with the starter** (100% against 96.9%). The gap is in health,
   and in acts with health carried. T5 reads it on whole runs (forks 2 and 3).
9. **The dare's prize is counted and not priced.** No shop is simulated (fork 5).
10. **The hundred days are the owner's pick** at stop 1 (fork 1).
11. **A hand of fifteen** has to fit the fight's screen, and the pen and its cages have to be drawn
    (`T3-hand-fan`, `T3-pen-screen`, `T3-pen-cage`).
12. **Hidden intents, the Director and the Porter are directions**, not simulated.
13. **The titles list is not in the lane**; the names were checked by hand against a T2 seat's extract (LN30 is A3's).

## 24. Round 2: what changed, finding by finding

Round 2 answers the nine findings of round 1's referee (`run/results/T3/r1/p0/referee.md`; LN31), worst first.
Nothing else was changed but what those changes made untrue. Numbers are dev seeds, the searching player.

| # | The finding | What changed, and where | Round 1 | Round 2 |
|---|---|---|---|---|
| 1 | The spike was read in a stand-in's long room, and fights ranked the routes the other way | Each route is read in fights of Act 2's and Act 3's things beside the long room, and in a long room that holds a crowd (7.2, 14.8). The route list is settled on both: four routes, two of nerve and two of strain; the full house is put back (7.4). What the pot is for is said, and the pot is now taken by what it brings in (7.1). A day passes only for somebody (4.1) | Three routes. Long room with partners: the pot 9.12, the days 2.89, Hype 3.17, the full house 0.92. The referee's fights at half again, with two Take Cover, fights won and bosses of 40: days 100%, 40; full house 98.4%, 38; Hype 90.0%, 11; pot 87.5%, 10 | Four routes. Long room: the pot 4.61, Hype 5.83; the days 1.01 and the full house 1.14, not read there. The same fights: days 100%, 40; full house 100%, 40; Hype 100%, 40; pot 97.5%, 32. At Act 2's size: 98.8%, 98.8%, 95.9%, 95.0% |
| 2 | Four members did not fit the contract | `endTurn.forecast` is absent and the screen reads `endTurnPlan`'s events; `endTurn.cards` is the empty list; every aimed card carries `aimed` and the pen is given its target (`T3-card-aim`); Shaken is set again in the press; every reader's event is named (11.1). `T3-plan-about` asks that the plan keep `about` | Four members unstated or misfit | Stated, with two asks |
| 3 | The map is T3's, and the document had no run layer | Section 10.6: the kinds with what each does, eleven rows, widths three to four, weights, the three rows every path runs through, the Rest row, Unknown hidden, the Hard rooms' flags; 300 plans made with the core's maker; what the map cannot say yet (`T3-map-rules`) | None | 10.6; 0 faults in 300 plans on a copy of the maker with one line changed |
| 4 | Enemies that grow were not in the document, and the price held in a narrow band | Section 10.5: what grows by act and the number a deck must meet; fork 3 has a second axis for size; the player who plays everything is read at each act's size (14.8) | Not said | Half again and twice, hits by less. Plays-everything at Act 2's size: 25% with the starter, 63 to 81% with a route deck, where the search wins 95 to 99% |
| 5 | A find made the deck worse | The hand goes through the deck every two turns (2.2, promise 22), and no card is played twice in a turn (promise 23). Settled in the rules, with a measure for T5 and no fork (14.9) | The starter 20 acts of 20; with seven random finds 6 of 32; with one card that does nothing 9 of 20 | With seven random finds 25 of 32 (31 of 40 in 14.9's draw); with one card that does nothing 18 of 20 |
| 6 | One comparison read the player's prices, not the rule | The clause is struck from 14.4's row, and 14.7 says that a rule tried the other way is played on prices set for the rule decided | "lost 6 boss fights in 10 over-holding" | The decision rests on the hold share and the judges |
| 7 | What a caged thing looks like was not said | Section 2.8: a held thing, a shut cell, and that no cage is seen arriving; `T3-pen-cage` adds it to the screen's ask | Not said | Said |
| 8 | Section 13 said nothing is weakened, and Shaken weakens | The two copy checks are reworded: a thing is caught at its nerve, and Shaken softens its hits on the way (13) | "nothing is weakened" | Reworded |
| 9 | Small things | `sim.py` stops without `YARD_TARGETS` and keeps no target's number; a reshuffle in mid-turn draws from the fight's own generator; the night guard is Euclid in 2.1 and 14.1; 7.3 says a short pen cannot be shut under *The One with the High Ceiling* | Four small faults | Mended |

**Three rules changed in round 2**, each with its switch in the pen's tuning and its reading the other way in 14.4:
the hand (`hand`), a day that passes only for somebody (`days`), and a pot that is taken (`pot`). The second and
third are not the referee's own fixes. They are what finding 1 asked once the hand had changed: with the new hand
round 1's day cards made one route stand far above the rest, and round 1's pot cleared the growth line with no
scaler in the deck.

