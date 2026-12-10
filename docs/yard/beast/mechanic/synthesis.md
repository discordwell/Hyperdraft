# The pen: beast's mechanic, decided

Stage T3 (mechanic) of *Everybody Back In* (id `beast`), round 1, the synthesis, 2026-12-10. One mechanic, built from
the five drafts beside this file (`draft-1.md` to `draft-4.md`, `draft-codex.md`), the three judges' reports
(`run/results/T3/r1/p0/judge-*.md`) and a simulation of the result (section 14). It starts from caging (LN12 (3)): no
fight is won by a kill, and nothing in a fight can be killed.

Every number of a card, a thing or a rule here is a draft number, set so the simulation's players spread. T4 writes
the probe pack at these numbers; A3, A4 and A6 set the game's. No target's number is written here: targets live in
`yard/harness/targets.ts`, and the simulation reads them there.

The simulation is beside this file, in `synthesis/`: `sim.py`, `show.py`, its two result files, one printed reading
for each rule it tried the other way (`cmp-*.txt`), and the example fight. From the checkout's root, writing into a
scratch folder and never the checkout:
`YARD_TARGETS=yard/harness/targets.ts python3 docs/yard/beast/mechanic/synthesis/sim.py --pool dev --seeds 40 --out <scratch>/results-dev.json`,
then `python3 docs/yard/beast/mechanic/synthesis/show.py <scratch>/results-dev.json`. One process, about a minute.

## On one page

- **What is scarce in a turn.** Quiet. Every card the Beast plays is loud, and its loudness frightens everything in
  the room. Whatever is frightened to its nerve runs into his one open pen when he presses play, whether or not its
  bars can hold it.
- **The turn.** Draw five. There is no energy: play any of them. A card does its act (frightens one thing, puts up
  bars, guards him) and is **Loud** by a number, which is Fright on every loose thing. Set the door to **held** or
  **shut** and press play. Everything at its nerve runs in. If the bars cover the strain of all of it, a shut door
  catches the lot as one cell, and a held door keeps them in, out of the room's next move. If the bars fall short the
  pen **bursts**: the bars are gone and everything in it is out and angry.
- **A fight ends in a cage.** A thing leaves a fight only behind a shut door. The room is clear when the last one is
  shut in. Nothing has health to lose: a thing has **nerve**, a bar that Fright fills.
- **Why hold the door.** Things in the pen frighten the loose ones, a point each a turn. The bars stay up, where a
  shut pen takes its bars down the stair. One cell of three pays nine at home, three cells of one pay three.
- **Why not hold it.** Every thing held rattles the bars each turn, by its class: Safe 1, Euclid 2, Keter 4. More
  run in on top. A pen that falls short at the press bursts.
- **The hundred days** (LN7, built as given, dated). A day is chalked on the door for each bar the rattle takes, and
  day cards add more. A door with a hundred days on it locks by itself and catches whatever is behind it, whatever
  the bars. The no-clock variant is beside it (section 4).
- **The risk module: dares.** A dare card is a strong card with a bet on it: "this door shuts on two by the end of my
  next turn". Won, it pays prize money. Lost, a forfeit lands a turn later, or in the next fight if the room clears
  first. A dare never touches the pen.
- **Three routes that break it, each arranged** (section 7): the pot (a prize in the pen that lures every loose
  thing: it breaks nerve), the hundred days (it breaks strain), and Hype (one thing at a time, louder every card). In
  the measure's shape each clears `routes.line` with its partners and reads flat alone (section 14.3).
- **Four growth systems that multiply** (section 6): the deck, Ruth's pages, trophies, and the block.
- **What the simulation says** (dev seeds, then confirm; 320 fights a player with the starter). The player who plays
  every card wins 69.4% and 65.6% of fights; a one-ply greedy player 96.9% and 95.6%; the searching player 100% and
  99.7%. With health carried through an act of seven fights they clear 0, 2 and 20 acts of 20 (0, 4 and 19). The
  searching player keeps a card back on 64% of its turns and holds the door on 36% of the turns something is in the
  pen.
- **What it costs.** Three small asks of core (a "caged" defeat, a say at zero health, a card's word to a module), one
  module of middle size, one small one, and the pen on the fight's screen (section 12).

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
- **Shaken.** A thing at half its nerve or more hits a quarter softer. Frightening is also defence.
- **Class** is how hard a thing is to hold, never how hard it hits (research finding 2): its **strain**, what it
  pushes the bars with, and its **rattle**, the bars it takes each turn it is held. Safe rattles 1, Euclid 2, Keter 4.
  "Keter means it gets out" (story 13) is the rattle. Nerve is each thing's own, so a Safe guard can be braver than a
  Keter.
- LN19 in numbers, for A4: the bigger and older a thing, the more it dreads him. An old thing's nerve is low for its
  class and its strain is high: it runs in easily and is hard to keep.

### 2.2 The hand

Draw five cards at the start of each turn. There is **no energy**. Play any card in hand, in any order, on any thing
it names or on himself. Each card is **Loud** by a number from 0 up, shown on the card as a speaker and a number:
every loose thing takes that much Fright when the card is played, the card's own target too. A card with no Loud
number is quiet. A card not played goes to the discard pile at the end of the turn.

The first hand of a fight holds a quiet Block card when the deck has one (the owner on a first turn with no defence,
BRIEF 5.24; draft-codex's opening swap).

### 2.3 The pen

One pen stands open in the room: a frame and a few thick bars, the story's cage (story 12). **Bars** are its number.
Cards put bars up, and they stay up while this pen stands open. The pen holds while its bars are at least the strain
of everything in it.

### 2.4 The press

The end-turn control is the play triangle. It says **End turn** (LN17, LN24). The door's two settings, **held** and
**shut**, sit by it on the pen, and the triangle names what it will do: "End turn: shut the door on two". In order:

1. **The run.** Every loose thing whose Fright has reached its nerve runs into the pen. The pot (section 7) counts
   toward its nerve. This is not a choice: they are frightened.
2. **The hundred days** (as given): if the door has a hundred days on it and anyone is in the pen, the door locks by
   itself and everything in the pen is caught, whatever the bars and whatever the door was set to.
3. **Hold or burst.** Otherwise, if the bars are short of the strain of everything in the pen, it **bursts**. The
   bars are gone. Everything in it is loose again and acts this turn, half again as hard. Each falls to half its
   nerve: it has seen the bars give.
4. **Shut or held.** If the pen holds and the door is shut, everything in it is caught: one cell, which leaves the
   fight for his block. A new pen stands at once, with no bars. The days and the pot stay. If the door is held,
   everything in the pen loses its next move.

The screen shows all four before the press: who runs, the bars against the strain, a burst, the lock, who is caught
(the forecast, HG). What is shown is what happens.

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

**The pool**, by what it is for (the simulation plays all but Never Seen Anything Like It; A3 writes the game's pool):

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
| The pot | **You Haven't Heard the Prize!** (scaler) | the host's interruption | Frighten one thing 2, and the pot | 1 |
| The hundred days | A Week Goes By | "seven days later" | Days +7, bars 2 | quiet |
| The hundred days | Tally | counting very high | Days +2, draw 1 | quiet |
| The hundred days | **Jump Cut** (scaler) | days gone in one cut | Double the days on the door | 1 |
| The hundred days | **Day One Hundred** (scaler) | a hundred days in a box | Frighten every loose thing by a quarter of the days | quiet |
| Hype | Turn It Up | the host getting louder | Hype +3 | 1 |
| Hype | Hype Man | the friend who shouts | Hype +5 | 3 |
| Hype | Wait For It | the pause before the reveal | Hype +2, Block 4 | quiet |
| Hype | **Megaphone** (scaler; used up) | the host who cannot be quiet | For the rest of the fight, each card he aims at a thing frightens it by his Hype as well | 1 |
| Hype | **The Unboxing** (scaler) | the reveal | Frighten one thing 3 for each Hype | 1 |
| Hype | **Crowd Barrier** (scaler) | the crowd at the rope | Bars equal to his Hype | 1 |
| Full house | Everybody Back In (used up) | his own shout | For the rest of the fight, each thing that runs in frightens every loose thing by 2 for each thing in the pen | 1 |
| Full house | Squeeze In | how many fit in one cell | Bars 5 for each thing in the pen | 1 |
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
- **A day is earned**, never given: one for each bar the rattle takes from a held pen, and more from day cards (A
  Week Goes By, Tally, and Jump Cut, which doubles them). A turn passing chalks nothing. A held Keter is the fastest
  clock and costs the most bars.
- **At a hundred** the door locks by itself. From that press, whatever is in the pen or runs into it is caught as the
  turn ends, whatever its strain. A boss walks into twelve bars and stays.
- **In the simulation** the days deck's lock went off in 90 of 320 fights for the searching player (93 on the confirm
  seeds), and 87 (88) of its catches were of a pen the bars could not have held.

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
- **In the simulation** the days deck wins as often either way (the searching player: 319 of 320 as given, 320 of 320
  in the variant) and its route reads the same (section 14.3), so either is buildable.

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
  the stair and ends the hold. In the example fight (section 9) that costs 36 bars.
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
worth 0.1 health a fight and nothing on the confirm seeds, because cards are not what is scarce. And under draft-1's
rule the searching player took dares on the turn that won the fight, where no bill ever landed. So the pay is prize
money, each card names a bet it can meet, and a forfeit outlives the fight.

## 6. Growth systems that multiply (L9)

Four systems grow a run. Each makes the others worth more.

| System | What grows | Where it is made | How it multiplies the others |
|---|---|---|---|
| **The deck** | cards of each route | rewards after fights; Nan's stock up the tray lift | carries a route's scalers and partners |
| **Ruth's pages** | a card's better face (the chassis's tier) | a Rest room: she reads it its page (story 6.4) | raises a card's number, so a doubler doubles more: A Week Goes By's 7 days, raised, feeds every Jump Cut after it |
| **Trophies** | relics | hard rooms, store rooms, boss rooms; the first hundred-day cell of each act | change what feeds a route's count, lift a limit of the pen, or lean into dares (section 7.3) |
| **The block** | cells, each with its head count and the days it went down with | a fight's close (`run.close`) | pays prize money by the square of a cell's head count, which Nan turns into cards and trophies; the first cell of an act shut with a hundred days on its door pays a trophy |

**The multiplication, worked.** A raised A Week Goes By and a Tally put 12 days on the door. A guard shut in on
turn 2 leaves 5 more, by the *Tally Stick* (each thing shut in leaves days by its class). Two moths held behind the
next door rattle 8 away over four turns: 25. Two Jump Cuts make it a hundred. The door now locks on whatever runs in:
the Counting Man, whose strain no bars in the deck would hold, walks into the moths' pen, and a cell of three pays
nine. Each step is a different system: the deck gave the cards, Ruth the face, a trophy the guard's days, and the
block the money for the next Jump Cut.

Counts inside one fight (the pot, the days, Hype, things in the pen) are what the routes read. They are not growth
systems of the run, and the plan does not list them as such (judge-rows on draft-3).

## 7. Archetypes and their routes (L25, LN13, P1)

### 7.1 The three routes

Each route names its scaler (what grows with a count the game keeps), the count, what the player arranges to feed it,
what it breaks, and a cost of its own. None grows with turns passing. None pays for being played last behind whatever
is in hand: each reads a count only its own partners raise.

| Route | The scalers, and the count they read | What the player arranges | What it breaks | Its own cost (P1) |
|---|---|---|---|---|
| **The pot** ("Wait! You haven't heard the prize!", story 5.5) | Raise the Stakes doubles **the pot**; You Haven't Heard the Prize! frightens one thing by 2 and the pot. A loose thing runs when its Fright and the pot together reach its nerve | prize adders (A Prize Nobody Asked For) before the doublers, and bars enough for everything it lures | **nerve**, across the whole room at once | it lures everything near enough, ready or not, and a pen that cannot hold them all bursts: 2.4 bursts a run in the long room, and the pot deck loses more boss fights than the starter |
| **The hundred days** | Jump Cut doubles **the days on the door**; Day One Hundred frightens every loose thing by a quarter of them; at a hundred the door locks | day adders (A Week Goes By, Tally), a door held with someone behind it (a day for each bar rattled away), then the doublers | **strain**: the lock holds what no bars could | the adders frighten nothing and the held door costs bars: the days deck loses nearly twice the starter's health in a won fight (20.2 against 11.5) |
| **Hype** | Megaphone: each card he aims at a thing frightens it by **his Hype** as well; The Unboxing frightens one thing 3 for each Hype; Crowd Barrier puts up bars equal to it | Hype builders (Turn It Up, Hype Man, Wait For It), played early and often, then cards aimed at the thing that should run | **nerve**, one thing at a time, faster each turn | the builders are loud, and a thing broken before the bars are up bursts the pen: 84 bursts in 320 fights against the starter's 1 |

Each breaks the game a little when arranged. The pot makes a full room run in on one press. The hundred days make a
door that nothing gets out of. Hype makes one Surprise! empty a Keter's nerve.

### 7.2 What the simulation read (section 14.3)

Each scaler was read four ways in the measure's shape: alone, with its named partners, among four cards drawn at
random from the pool, and its partners without it. The reading is a deck's work a turn over the late window against
the starter's over the early window (`routes.windows`), with every thing's nerve and the Beast's health raised by
`routes.stress`, compared with `routes.line`. All three are read from `yard/harness/targets.ts`.

| Route | Alone | With partners | Among random cards | Partners without the scalers | Against `routes.line` |
|---|---|---|---|---|---|
| The pot | 1.02 | **9.12** [8.05, 10.01] | 0.91 | 1.08 | clears with partners only |
| The hundred days | 0.97 | **2.89** [2.64, 3.15] | 1.20 | 0.80 | clears with partners only |
| Hype | 1.05 | **3.17** [3.06, 3.27] | 1.24 | 0.93 | clears with partners only |
| The full-house cards | 1.15 | 0.92 | 1.27 | 0.90 | does not clear: not a route (7.4) |

Dev seeds, 40 runs an arm, 90% intervals. The starter's own reading is 0.99 [0.96, 1.01]. The confirm seeds agree:
10.1, 3.40 and 3.36 with partners, 1.07, 1.02 and 1.07 alone. So three arranged routes clear the line, each with
different partners and a different count, which is what `routes.count` asks for. None rides random cards.

The pot reads three times the next route. Its height is A3's to set (`bold.one-route` reads how many wins one route
takes); what stands here is that it is arranged and has a cost.

### 7.3 Trophies (L21, B1.4, L28)

**Trophies that lift a limit of the pen, each keeping a price** (L21), so a player can go all in:

- *The One with the High Ceiling* ("I brought the one with the high ceiling", story 5.5): the pen never bursts; what
  the bars cannot hold rattles twice as hard instead.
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

### 7.4 The full-house cards, which are not a route

Everybody Back In, Squeeze In, Head Count and Room for One More read the things in the pen. That count is the
player's own (he holds the door for it, and pays in rattle), but the room bounds it: it cannot grow from turn to turn
past the things there are. In the measure's shape it reads flat on both counts tried (things in the pen, and the
judges' "gone in on this press"). So these are cards for a crowd, strongest at the gate's queue (story 6.2), and the
plan counts three routes.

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
(`synthesis/example-eyes.txt`; `python3 sim.py --example eyes --seed 4 --deck "Last to Leave,Steel Bars,Found You!"`).
The Beast has 70 health and the starter with three finds: Last to Leave, Steel Bars, Found You!.

| | Nerve | Strain, class | Intents, in turn |
|---|---|---|---|
| The thing with a thousand eyes | 34 | 21, Keter (rattles 4) | hits 10, hits 6, hits 14 |
| A hall moth | 10 | 7, Safe (rattles 1) | hits 5, hits 7 |

**Turn 1.** Hand: Found You!, Last to Leave, Surprise!, Put Up Bars, Lean on It. Shown: the eyes will hit 10, the moth 5.

- Found You! on the moth (12, and its noise 2 on both), Last to Leave (ten quiet bars, and a dare: the door shuts on
  one by the end of next turn, forfeit 7), Lean on It (Block 5, bars 12), Surprise! on the eyes, Put Up Bars (bars 18).
- The door: **held**. The moth is at 16 of 10 and runs in. The pen holds it: 18 bars against a strain of 7. It loses
  its move.
- The eyes hit 10 into Block 5: health 65. The moth rattles one bar away: bars 17, and day one is chalked on the door.

Why hold: shut now and the 18 bars go down the stair with one moth. Held, the moth frightens the eyes a point a turn
and costs a bar a turn.

**Turn 2.** The eyes take 1 for the moth in the pen: 10 of 34. Hand: Surprise!, Duck, Put Up Bars, Surprise!, Steel Bars.

- Two Surprise! on the eyes (22), Steel Bars (bars 30, and its noise: 24), Duck, Put Up Bars (bars 36, the eyes at 25).
- The door: **shut**. The dare comes due this turn, and it asks for a shut door. The moth is caught, the dare is won
  and pays its prize, and 36 bars go down the stair with a cell of one.
- The eyes hit 6 into Block 6: health 65.

**Turn 3.** The pen is empty, so nothing frightens the eyes: 25 of 34. Hand: Surprise!, Lean on It, Hello, Everybody!,
Put Up Bars, Last to Leave.

- Lean on It, Surprise! on the eyes (31), Put Up Bars (bars 8, the eyes at 32).
- **Hello, Everybody! stays in his hand.** Its noise would put the eyes over their nerve and into 8 bars against a
  strain of 21: a burst, the bars gone, half its Fright gone, and its hit of 10 made 15. Last to Leave stays too: ten
  more bars would still be short, and its bet could not be met.
- The door: held, on an empty pen. The eyes are Shaken and their 14 lands as 10, into Block 5: health 60.

**Turn 4.** The eyes are at 32 of 34. Hand: Found You!, Surprise!, Steel Bars, Surprise!, Put Up Bars.

- **Steel Bars, and nothing else.** It puts up 13 bars, 21 in all, and its own noise is what sends the eyes in: 34 of
  34. Every scare in his hand stays there.
- The door: **shut**. The eyes run into 21 bars against a strain of 21. The pen holds, the door shuts, the room is
  clear.

Won on turn 4 at 60 of 70, two cells of one, one dare won. What each turn asked: on turn 1, shut the moth or hold it;
on turn 2, whether the dare's prize is worth 36 bars; on turn 3, which cards not to play; on turn 4, that the last
push is the noise of the bars going up. (The searching player also kept Put Up Bars on turn 4, which a person would
play for the margin.)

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
6.1, 6.4). The block's prize money is spent there. No service is free and no act between fights is added.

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
| `tuning`, `rules` | the rattle by class; the scarecrow's point a thing; the hundred and `hundredDays`; a burst's half nerve and its harder hit; Shaken's half. One rule an entry, as section 2 |
| `check` | every enemy has a strain and a class in its `mech.pen` data; every card's `mech` operation names an event the pen knows; no card and no status lowers a thing's health but as Fright; every power is used up |
| `init` | an empty pen (no bars, no days, no pot, no Hype, no power down); what the run's trophies change. It orders the draw pile so the first hand holds a quiet Block card (a built path: `init` runs after the first shuffle) |
| `run` | `init`: an empty block. `close`: the fight's cells to the block; prize money by the square of each head count (`gainGold`); a trophy for the act's first hundred-day cell (`bonusRewards`). `carried`: "cells 9, one at a hundred days" |
| `hub` | none (B5.14-office: the services are the story's rooms) |
| `hooks.turnStart` | the rattle and its days (it runs after the things' turn); then the scarecrow; then Shaken, set by each thing's nerve |
| `hooks.turnEnd(payload)` | the press of 2.4: the run, the lock, burst or hold, shut or held; `hesitate` on the held; `defeatEnemy` as caged, the whole cell before one `settle`. Events `ran`, `burst`, `locked`, `shut` (its number the head count), each with `about.foe` |
| a card's word to it | the card operation `{ op: "mech", id: "pen", ev, n }` (ask `T3-card-mech`): `bars`, `days`, `daysDouble`, `pot`, `potDouble`, `hype`, `power`, `still` (nothing rattles this turn), and the readers (`barsByHype`, `barsByHeld`, `drawByHeld`, `frightByDays`, `frightByPot`) |
| `enemyOp` | `open` (the Porter: a burst), `cut` (a guard: bars down by n), `shut` (the Hall Monitor: the door is shut at this press). `text` words each for the intent |
| `endTurn` | `none`: held. `menu`: held, and shut while anyone is in the pen or will run in. `problem`: none (a short pen bursts whatever the setting, and the forecast says so). `name`: "Hold the door", "Shut the door on two". `read`: "hold", "shut". `forecast`: who runs, the bars against the strain, a burst, the lock, who is caught. `search.seeds`: both settings; no `grow` |
| `canPlay`, `beforeBlock`, `draw`, `coming`, `cleared` | none: no card is refused for a cost, no hit is the pen's, the draw is the chassis's five, nothing is told, and the pen brings no one |
| `intentHidden` | a hider no card has been aimed at |
| `progress` | things caught over the things the fight writes; a burst takes back no catch, so it never falls |
| `value` | in health: a held thing's coming hits avoided; bars as far as they hold what is in the pen and what is about to run; a share of bars for what is on its way; days by what the deck's readers and the lock turn them into; the pot by the nerve it covers; Hype with a reader in the deck; a shortfall that will burst, priced by the hits it lets out |
| `cardText`, `tierWord` | the words of every card with a pen operation, at each face, Loud number included; no tier word (the chassis's "+") |
| `scales` (LN14; T4 writes it with the module) | Raise the Stakes, You Haven't Heard the Prize!: "the pot". Jump Cut, Day One Hundred: "days on the door". Megaphone, The Unboxing, Crowd Barrier: "your Hype". Squeeze In, Head Count, Everybody Back In: "things in the pen". Mixed Company: "kinds in the pen". Every other card: none |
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
| Dares | none: new | S | nothing: `turnEnd(heard)`, `turnStart`, `dealHit`, `gainGold` |
| The fight's screen | a counter on screen; things leave the room | M | `T3-pen-screen`; `T6-cage-stays` is answered |

In all: core S (three small asks), the modules M and S, the client M.

**For the search bots.** The payload has two settings, so the beam meets no board (research finding 9). The turn's
plays are the chassis's card tree: cards with targets, nothing to pay. The one-turn leaf needs prices for what lies
past it, which is `value`'s job (11.1), and the pilot must learn to keep a card in hand (A2).

## 13. The copy checks (research section 2.3)

The works are named in the research's list by row; each line here names the row and its idea, as draft-1 did, so the
names check passes on this file.

- **capture-1, 2** (a weakened creature, a thrown ball, a chance): nothing is weakened, thrown or left to chance. A
  thing runs by its own fear, and the hold is bars against strain, shown before the press.
- **capture-3, 13** (caught things that work, with upkeep): nothing caught works or needs anything. The block pays
  once, by crowding.
- **capture-4, 14, comedy-38** (a caught thing becomes a card): no caught thing becomes a card, and the camera makes
  nothing.
- **capture-5** (weaken, trap, then sedate): no trap is set on a target. The pen is the room's and holds several, and
  frightening a thing too far before the bars are up is the mistake, where there a low bar is the goal.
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
  Monitor and a guard (hard); the Counting Man and two moths (boss). The Beast has 70 health.
- **An act**: seven of them in order with health carried, and a rest of three tenths before the boss (draft-3's
  method).
- **Five decks:** the starter, and the starter with each group's scalers and partners (the pot, the hundred days,
  Hype, the full house).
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
- **The route decks, the searching player:** the pot 95.3% (92.2%), the hundred days 99.7% (99.7%), Hype 93.4%
  (91.9%), the full house 99.7% (100%). Bosses, on the dev seeds: 72.5%, 97.5%, 47.5%, 100%. A route's cards cost it
  in Act 1's short fights, as its row of 7.1 says.
- **Acts with a route deck** fall, because seventeen cards hold the starter's five quiet cards thinner: the pot 10 of
  20, the others 0 or 1. With two Take Cover added they clear 14, 14, 7 and 15 of 20, against 6 of 32 for the starter
  with seven random finds. A route deck needs its Block, as any deck does; what the pool's finds cost a small deck is
  A3's and A6's.

### 14.3 The routes, read four ways

The table is in 7.2. The shape is the measure's, read from `yard/harness/targets.ts`: every thing's nerve and the
Beast's health raised by `routes.stress`, growth over `routes.windows`, against `routes.line`. Strain stays as
written: the measure scales health, and strain is the module's. Two things are the stand-in's own: the room is kept
full (as a thing is shut in, the next walks in and acts a turn later), and work counts the strain shut in beside the
Fright landed. Ask `T3-routes-shape` carries both to the harness.

What each arm holds: *alone*, the starter, the scalers and plain cards; *partners*, the starter, the scalers and their
named partners; *random*, eight decks of the starter, the scalers and four cards drawn from the whole pool (a partner
can be drawn); *without the scalers*, the starter and the partners. 40 runs an arm, 90% intervals by resampling runs.

### 14.4 Each rule tried the other way

One rule changed back at a time, dev seeds, 320 fights a player. Each printed reading is `synthesis/cmp-*.txt`.

| The rule decided | The other way | What changed |
|---|---|---|
| A thing a burst lets out falls to half its nerve | It stays at its nerve and runs in again (draft-1) | Greedy 92.5% against 96.9%, its bosses 47.5% against 75%; the search unchanged; acts the same. But the pen's bars are gone at a burst, so a thing that stays at its nerve runs into no bars at every press after: a fight with one big thing out cannot be recovered. Kept at half, with the fork (15) |
| Every held thing rattles, a Safe one 1 | A Safe thing rattles nothing (draft-1) | The door held on 56% of turns against 36%, with a third fewer days earned by rattle. A free hold becomes the default, and the leaf's price for holding stops meaning anything: the searching player lost 6 boss fights in 10 over-holding |
| Megaphone works through a card he aims | Any card, at the thing nearest its nerve (draft-3) | In the measure's shape it reads higher, 5.27 against 3.17. In real fights the Hype deck wins 80.6% against 93.4%, and 1 boss fight in 40 against 19: the pen bursts 351 times against 84. A payoff he cannot aim breaks the pen that pays it |
| The hundred days as given | The no-clock variant | The days deck: 320 of 320 against 319; health lost 19.1 against 20.2; the route 2.90 against 2.89 |
| The full-house cards read things in the pen | Things gone in on this press (the judges) | 0.92 either way: the room bounds both |
| A thing's strain is about two thirds of its nerve | About a half (draft-1's, `--strain 0.72`); a quarter higher (`--strain 1.25`) | At a half the player who plays everything wins 97.8% of fights and clears 15 acts of 20, one more than greedy: nothing is scarce. A quarter higher, the search wins 1 boss fight in 20 and clears no act |

### 14.5 The dares

The starter with two Last to Leave, an I Bet I Can and a Found You!, against the same cards with no bet on them, and
against plain finds in the same slots (two Hold the Door, a Lights Out). 320 fights a player, and 20 acts. Dev seeds,
confirm in brackets.

| Deck, the searching player | Fights won | Health lost in a win | Acts cleared, of 20 |
|---|---|---|---|
| Dares | 97.5% (97.8%) | 13.4 (13.8) | 12 (10) |
| The same cards with no bet | 99.7% (100%) | 9.0 (9.4) | 20 (20) |
| Plain finds in their slots | 96.9% (97.8%) | 13.7 (13.6) | 12 (13) |

- Of the dare cards it could play, the searching player played 53% (765 played, 680 kept in hand at a turn's end).
  It won 726 of them (95%) and paid 309 health in forfeits over 320 fights.
- So a dare deck fights as well as a deck of plain finds, and wins 2.3 prizes a fight on top. The bet itself costs
  about 4 health a fight against the same cards free: that is its price, paid in health for money.
- The greedy player keeps most dare cards in hand (1,925 kept, 473 played) and wins 81.6% against 94.4% with the
  plain finds: a dare is dead weight to a player who cannot plan the shut.
- Draft-1's pay, two more cards for a won dare, read alone (dares that bill nothing, paying nothing or two cards):
  health lost in a won fight 9.0 against 8.9, and 9.4 against 9.4 on the confirm seeds. Cards are not what is scarce.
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

### 14.7 What it cannot say

- It plays single fights and one act with a fixed deck: no rewards, pages, trophies, shop or block.
- The ten-card starter draws its whole deck every two turns, which flatters it: its 20 acts of 20 is not the game's
  Act 1.
- Its players look one turn ahead. A route that takes several turns to set up is seen only as far as the leaf's
  prices.
- Hidden intents, Netted, Jumpy, Jitters, the hiders, the Director and the Porter are not in it. A forfeit owed
  from the last fight lands at its second turn's start there, a turn later than the rule.
- A dare's prize, a cell's pay and the hundred-day trophy are counted and never spent.
- The route readings are a stand-in's. The harness's measure has not read this game (ask `T3-routes-shape`).
- Its numbers are a draft's.

## 15. Forks for T5

Each has its measure and its direction, named before anything is measured. None is a win rate alone. The first arm of
each is as decided.

| # | Fork | Arms | Measure | Direction |
|---|---|---|---|---|
| 1 | `hundred-days` | as given (the lock); count-up (every ten days a bar) | The share of the days deck's fights where the tally changes the line: a lock that catches past the bars, or day-bars that hold a rattle the bars alone would not | The owner at stop 1 (LN7, L75). Both built and logged; the share is shown to him beside each |
| 2 | `burst` | half its nerve and a harder hit that turn; stays at its nerve (draft-1); half its nerve and a quarter braver (draft-3's price for a run-out) | With health carried over the act: the greedy player's health left against the search's; and the share of fights that burst at two presses running | The widest gap whose share of fights bursting twice running stays under one in twenty for the searching player. Never a softer burst (the bold judge) |
| 3 | `strain` | as drafted (about two thirds of nerve); a quarter lower; a quarter higher | The share of the reference player's turns with a card kept in hand; the plays-everything player's acts cleared against greedy's, with health carried | Kept in hand on between a third and four fifths of turns (draft-3's band), with plays-everything clearing fewer acts than greedy |
| 4 | `rattle` | 1, 2, 4; 0, 2, 4 (draft-1); 2, 2, 2 | The share of turns the door is held of those it could be; days earned by rattle a fight | Held between a fifth and a half; a class that changes the share |
| 5 | `dare` | a bet by card, paid in prize money; two shut in for every dare, paid in two cards (draft-1) | On whole runs: the share of dare cards in hand that are played; the share won; health lost to forfeits a fight; what the prize money bought | Played between a fifth and four fifths; a run with dares ends no poorer in health and cards together than the same run with plain finds |
| 6 | `megaphone` | aimed cards only; any card at the nearest thing (draft-3) | The Hype deck's bursts a fight, and its fights won, beside its route reading | The arm that clears the line with fewer bursts a fight than the pot deck's |
| 7 | `hidden` | a hider found by an aimed card; nothing hidden | The share of a fight's intents hidden; the share of hiders found before they first act | Found before acting more often than not, or Found You! is cheaper |
| 8 | `full-house` | things in the pen; things gone in on this press | In the gate's queue (a crowd of six or more): the reading alone and with partners | The count that reads higher with partners than alone in a crowd; if neither does, the cards stay plain finds |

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
| The pile-in's count | all three: things gone in on this press | Things in the pen; and it is not a route | 14.4: 0.92 on either count. A count bounded by the room cannot grow from turn to turn | Fork 8, in a crowd |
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
   trophies of 7.3 as relics. The economy gives no energy; every fight is won by clearing the room (no step).
5. **`bible/plan.ts`** (section 20) and **`bible/forks.json`** (section 15), then T5's measuring job.

### 19.2 The promises, and the test that proves each

Each promise's example is a test whose title starts `promise N:`. An example is written as a function of the thing it
tests, so a deliberate break's test runs the same example on a planted copy and expects it to fail.

| # | Promise | Its proof |
|---|---|---|
| 1 | Nothing is killed. No card lowers a thing's health but as Fright against its nerve, and a thing leaves a fight only through a shut door. | A thing frightened far past its nerve is still on the board until the press. Every `defeated` event of a won fight says "caged". The pack's check finds no other path |
| 2 | There is no energy. A card costs nothing to play; its price is its Loud number, Fright on every loose thing, its own target too. | Five cards played from a hand of five. The observation has no energy (`unused`). A Loud 2 card moves every loose thing 2 and no held thing |
| 3 | At the press every loose thing whose Fright, with the pot, has reached its nerve runs into the pen. None is chosen and none is left. | Three things, two at their nerve: two run. A pot of 5 brings in the third at 5 short |
| 4 | The pen holds while its bars are at least the strain of everything in it. Short, it bursts: the bars are gone, and everything in it is out, acts that turn half again as hard, and falls to half its nerve. | Bars equal to the strain hold; one fewer bursts. After the burst the bars read 0, each thing's Fright is half its nerve, and its hit that turn is the forecast's |
| 5 | A shut door catches everything in a pen that holds, as one cell. Its bars go with it and a new pen stands with none. A held door costs each thing in it its next move. | Two things shut in: one cell of two, bars 0, both gone. Held: both stay on the row and neither acts |
| 6 | Every held thing rattles the bars by its class as the things' turn ends, and a day is chalked on the door for each bar it takes. | A Safe, a Euclid and a Keter held: seven bars gone, seven days. With three bars up: three gone, three days |
| 7 | At each turn's start each loose thing takes one Fright for each thing in the pen. | Two held, one loose: it takes 2. None held: 0 |
| 8 | A door with a hundred days on it locks on whatever is in the pen, whatever the bars (as given). In the variant there is no lock, and every ten days are a bar rattling cannot take. | At 99 days a short pen bursts; at 100 it is caught. Under `count-up`, 100 days hold ten strain with no bars and nothing locks |
| 9 | Days and the pot last the fight. They rise only by cards and by bars rattled away, never by a turn passing. | Ten turns with an empty pen and no card: 0 days. A shut door: the next pen's door starts at the same tally |
| 10 | A thing at half its nerve or more hits a quarter softer. | A hit of 8 lands as 8 at one under half, and as 6 at half |
| 11 | What the forecast shows before the press is what the press does. | Over the probe's walks: every forecast's runners, burst, lock and catches equal the events of the press that follows |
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

### 19.3 The deliberate breaks

T4 makes each break and shows the check that catches it.

| Break | Caught by |
|---|---|
| `dare` takes a bar off the pen when it bills | The engine's L62 comparison; promise 18's test |
| A thing at zero is removed as killed | Promise 1's example |
| A day chalked for a turn passing | Promise 9's example |
| A Safe thing that rattles nothing | Promise 6's example |
| The lock under `count-up` | Promise 8's example |
| A burst that leaves things at their nerve | Promise 4's example |
| `progress` that falls at a burst | Promise 20's example; `mechanic.contract`'s probe |
| A room cleared around a held thing | Promise 12's example |
| A forfeit forgiven at the win | Promise 16's example |
| Megaphone firing on a card with no target | Promise 15's example |
| A forecast that leaves out a runner | Promise 11's example |
| A card with a `mech` event the pen does not know; a power not used up; a status that lowers a thing's health | `pen.check` |
| A dare card with no bet | `dare.check` |

## 20. The plan

What the next stage writes as data in `yard/games/beast/bible/plan.ts` (export `plan`, a `Plan` of
`yard/harness/checks/types.ts`), where the checks read it. No identifier carries the title or the hook: the modules
are `pen` and `dare`.

| Part | What it holds |
|---|---|
| **The modules** | `plan.mechanics`: `pen` (defining), `dare` (risk). `secondWay: false` is the `pen` module's own member |
| **The promises** | `plan.promises`: the twenty-one of 19.2, in order, from a `PROMISES` list (promise N is `PROMISES[N - 1]`) |
| **The forks** | `bible/forks.json`: the eight of section 15, each with its arms as content paths, its measure, its direction, its player (the reference player: the engine's searching player with the modules' `value`) and its population, written before anything is measured |
| **The growth systems** | `plan.growth`, four: "the deck: cards of each route, found and bought"; "Ruth's pages: a card's better face"; "trophies: what feeds a count, lifts a limit of the pen, or leans into dares"; "the block: cells that pay by the square of their head count, and a trophy for an act's first hundred-day cell" |
| **The routes** | `plan.archetypes`: `pot`, `days`, `hype`. A card's route is its `mech.pen.route`. Each route's scalers and counts are the `scales` words of 11.1: the pot ("the pot"), the hundred days ("days on the door"), Hype ("your Hype"). The full-house cards carry the tag `full-house` and are not an archetype |
| **The risk resource** | Not a field of `Plan`. Dares: the open dares, the forfeits due and what is owed are `dare`'s state (11.2) |
| **The statuses** | Not a field. The pack's status table holds Shaken, Riled, Jumpy, Waiting, Jitters, Hiding, Hype and Netted (7.5). Block is the chassis's. Fright is the chassis's health under the word "nerve" |
| **The hub's places** | `plan.hub`: none of the module's. The story's rooms: the bunk room (Rest), the tray lift's hatch (Shop), the block and Cell One (home) |
| **What a check counts** | `plan.counts`, what this plan itself promises: `acts` 3; `people` and `bosses` as `bible/story.ts` names them; `archetypes` 3; `scalers` 7 (the cards marked in section 3); `growth` 4; `promises` 21; `forks` 8. And the probe pack's sizes, which T4 writes as it builds it: `cards` 32 (the starter's 5 and 27 of the pool), `enemies` 8 kinds, `encounters` 8 fights (5 plain, 2 hard, 1 boss), `relics` 10. The game's pool, relics and encounters are A3's and A4's to write here when they write them; the harness's content plan is the target `content.counts`, and no number of it is copied |
| **Acts built** | `plan.built`: absent. The first act by the join and every act by the integration, as the graph has it |

## 21. The owner's rows and the lines carried

| Row | Met by |
|---|---|
| L13-story, L13-style | Built on the story's synthesis (T2 r4) and the kept style (`gloss`, T6 r2): the cage, the chalk, the door, the camera, the net, Nan's three, the Porter's manners, the play triangle. Where the style drew something the mechanic does not have (the tin of energy), ask `T3-pen-screen` says so |
| L17 | One defining mechanic, the pen, before any content. T4 replaces the scaffold's pack from it |
| L5, L80 | The reference read for its reasons: a turn is new when it changes what is scarce (section 1); runs go off where two systems multiply (section 6). One card pool |
| L21 | 7.3: three trophies that lift a limit of the pen and keep a price |
| L25 | Three routes (7.1) |
| L27, L28 | 7.5's table; 7.3's Mixed Bag and the two variety cards |
| L133, P1 | 7.6; each route's cost is its own and nothing is capped |
| P17 | Section 23 ends with what was done and what is open |
| B5.14-office | 10.3 |
| LN7 | Section 4: as given, dated, the hundred unmoved, the variant beside it |
| LN10 | Section 3: a format beside every card |
| LN12-cage | Promise 1; nothing has health to lose and nothing leaves but by a shut door |
| B5.25-kind | Section 13's last line |
| B1.4-risk-relics | Section 5's three trophies |
| LN13 | 7.1 and 7.2: each route, its scaler, what it asks, its reading four ways |
| LN14 | 11.1's `scales`, for T4 to write with the module |
| LN19 | Section 1; 2.1's old things; the scarecrow |

## 22. Decided in this seat

Each can be undone; section 18 holds the eleven that answer a judge.

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A thing's strain is about two thirds of its nerve | Draft-1's half | 14.4's last row: at a half, with no energy, playing everything wins 97.8% of fights and 15 acts of 20 | Fork 3 |
| A burst leaves things at half their nerve, angry for a turn | Draft-1's: at their nerve | 14.4: draft-1's widens greedy's gap by 4 points and can lock a fight | Fork 2 |
| Megaphone works through aimed cards; Hype has a reader for bars | Draft-3's Megaphone | 14.4 | Fork 6 |
| The full-house cards are not a route, and read things in the pen | A fourth route on the judges' count | 14.4: flat on both | Fork 8 |
| A dare pays prize money, names its own bet, and is owed past the fight | Draft-1's two cards and a bet of two | 14.5 | Fork 5 |
| The card's number is "Loud" | "Noise" | An entry's title, and delve's word (section 16) | Rename in the words table |
| Nan's three are the three route trophies, each feeding a count | Draft-1's three, each starting a count | The judges on trophies that hand a count over | Name three others in 7.3 |
| The Porter is caught by a held door | Draft-3's card After You | No new card; the verb is the mechanic's own | A4 writes the card |
| The variant is "every ten days a bar" | Draft-1's "every day a bar" | With a day for each bar rattled away, a day that is a bar makes the rattle cost nothing | Change the ten in the tuning |
| The simulation is kept beside this file | In the seat's scratch folder only | T4 and T5 read its fights and its leaf; delve's is kept the same way | Delete `synthesis/` |
| Four asks to the harness and one to graphics are filed now | Left to T4, as every draft did | The judges' first open item: no ask held what the measure cannot read | Decline them with `pnpm yard ask --decline` |

## 23. Done and open

Done: one mechanic, the pen, with noise as a card's price; its risk module; four growth systems; three arranged
routes read four ways on two seed pools; the hundred days as given and the variant; the example fight; the contract
for both modules with the L62 test; five asks filed; twenty-one promises with their proofs and the breaks; eight forks
with measures; the plan; a simulation of four players over the same fights, with each changed rule read both ways.

Open, worst first:

1. **The harness's measure has not read this game.** The route readings are a stand-in's, in the measure's shape with
   two things of its own (a room kept full, and strain counted as work). `T3-routes-shape` asks the harness what its
   stress fight needs before `bold.spike-proved`, `bold.routes` and `bold.one-route` can read the pool.
2. **Three core asks stand between T4 and the engine**: `T3-caged`, `T3-zero-say`, `T3-card-mech`. T4 builds behind
   a port until they are answered.
3. **The pot reads three times the next route** (9.12 against 3.17), and its deck loses more bosses than the starter.
   A3 sets its height against `bold.one-route`.
4. **Search beats greedy by little in single fights** (100% against 96.9%). The gap is in health, and in acts with
   health carried on 20 seeds. T5 reads it on whole runs (forks 2 and 3).
5. **A route deck of seventeen cards clears fewer acts than the ten-card starter.** The starter's two-turn cycle
   flatters it. What a find costs a small deck is A3's and A6's to read on real runs.
6. **The dare's prize is counted and not priced.** No shop is simulated (fork 5).
7. **The hundred days are the owner's pick** at stop 1 (fork 1).
8. **Hidden intents, the Director and the Porter are directions**, not simulated.
9. **The titles list is not in the lane**; the names were checked by hand against a T2 seat's extract (LN30 is A3's).
