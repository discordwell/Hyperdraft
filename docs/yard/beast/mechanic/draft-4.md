# Cornered: beast's mechanic, draft-4 (round 4)

Stage T3 (mechanic) of *Everybody Back In* (id `beast`), round 4, draft-4, written blind on 2026-12-12 from the owner's
words of that day (LN170 to LN180, LN187, LN192 to LN199) and the research done again (`docs/yard/beast/research/`
section 10, `docs/yard/research/reference-mechanic-share.md`). It replaces round 3's pen. It keeps what the owner did
not fault: things frightened into a cage whose door shuts on them, Hype, the dares, the answer to a thing frightened
too far, the story, the style and the map of the Site. It drops the held door, panic and bursts, the rattle, the pot
and the days on the door, and says why for each (section 18).

Every number of a card, a thing or a rule is a draft number, set so the simulation's players spread. A3, A4 and A6 set
the game's. No target's number is written here. The simulation is a throwaway in my seat's scratch folder (`pnpm yard
stage scratch T3 --game beast --round r4 --part p0 --seat draft-4` prints it): `sim.py` (the rules, five players,
every reading), `trace.py` (the example fight), `runall.sh` (every reading, dev then confirm seeds, under one lease of
the worker lock) and `out/` (the result files). Section 16 holds its readings.

## On one page

- **What is scarce in a turn.** The bars at the moment a thing breaks. Every card the Beast plays is free and loud:
  it frightens the whole room. Whatever reaches its nerve runs for the cage, and if the bars cannot hold it, it is
  **Cornered**: it turns on him half again as hard until they can.
- **Two core counts, one cash-in.** **Fright** fills a thing's **nerve** (the bar on its plate). **Hype** is his
  (one way up, as the owner understood it), and every aimed scare frightens by Hype more. The **cage** is how both
  are cashed in: a thing at its nerve is caged at once if the cage's **bars** cover its **hold**, and the bars go down
  by that much.
- **The turn.** Five cards, no energy. Play any of them in any order. Each does its act, then frightens every loose
  thing by its **Loud** number. Then end the turn. At the end of the turn he may **hold the door** shut on a Cornered
  thing the bars do not cover: he takes the shortfall in health, and it is caged.
- **A fight ends in a cage.** Nothing in the room has health: things have nerve. A fight is won when the last thing is caged. Each thing caged
  frightens every loose thing by a quarter of its own nerve (the **echo**): the bigger the thing he cages, the more the
  rest dread him (LN19).
- **No safe place to wait** (LN179, LN180). Nothing holds a thing but a shut door. Every loose thing acts every turn,
  and a Cornered one acts harder. There is no held door, no pen to stand in and nothing a turn passing pays.
- **No fight he cannot leave** (LN152 to LN154). Fright never falls but by a thing's own move, bars never fall but by
  a thing's move or a cage, and holding the door ends any Cornered thing at the next end of turn. Every deck holds that
  answer from the first fight, on the play control.
- **Three routes** (section 8): **the Host** (Hype: makers early, aimed scares after), **the Volume** (the Loud played
  this turn: a turn of loud cards cashed in by Air Horn and Feedback) and **the Big Box** (the bars put up this turn,
  cashed in by Rattle the Bars). The cards that read how many things are caged are the pool's common payoffs, not a
  route: every deck makes that count.
- **Four growth systems that multiply** (section 7): the deck, Ruth's pages, trophies, and the block.
- **The run** is travelled on each floor's plan, as round 3 settled it, with the map's rules as merged since (LN39,
  LN125): section 12.6.
- **What the simulation says** (section 16; dev seeds, confirm in brackets, 320 fights a deck and player). With the
  starter at Act 1's size the searching player wins 100% (99.7%) of fights and clears 37 (37) acts of 40; the player who
  plays every card 99.7% (100%) and 33 (35); a one-ply greedy player 98.1% (97.8%) and 7 (6); the random player 82.8%
  (82.8%) and none. At Act 3's size, beside the plain deck of twenty-four (9 (9) bosses of 40), the Volume deck beats 27
  (24) and the Host deck 18 (25); their scalers among random cards beat 9 (6) and 10 (22) of 80, and alone 9 (6) and 0
  (0) of 40. The Big Box does not yet read as a route (16.2).
- **What it costs.** One module of middle size and one small one, on the contract as built (atZero `stays`, the
  `caged` batch, `cardOp`), no new core member, the map as merged, and the cage on the fight's screen (section 14).

## 1. What is scarce, in one sentence

What is scarce in a turn is the bars at the moment a thing breaks: every card the Beast plays frightens the whole room,
and whatever his noise brings to its nerve before the bars can hold it turns on him half again as hard until they can.

The reference game's turn spends a pool of energy on cards against shown intents. Here nothing is spent: every card in
hand can be played. The limit is the room. A loud card is a mistake on the turn it brings a Keter to its nerve with
five bars up, and a quiet card that puts bars up first is what makes the next scare pay. The order of a turn is the
decision: bars before the scare that breaks a thing, the scare that breaks the small one before the one that breaks the
big one (its echo lands on the big one), and a loud card held back, or let go, on a turn the bars are short. It is the
Beast's character as the rule: he cannot do anything quietly, and his whole skill is having the cage ready when they
break.

## 2. The rules, as a player reads them

Seven rules. The screen tells each one where it happens (2.8).

### 2.1 A thing: its nerve, its class and its hold

- **Nerve** is how much Fright a thing takes before it breaks. It is drawn as a bar that Fright fills, where another game
  shows health emptying (`Words.health`: "nerve"). Fright never falls, but by a thing's own move.
- **Class** is how hard a thing is to hold, never how hard it hits (research finding 2). It sets the thing's **hold**:
  the bars its cage spends. Safe holds least and Keter most ("Keter means it gets out", story 13). As drafts, a hold is
  about three tenths of the nerve: a moth 3 of 10, a guard 6 of 16, the thing with a thousand eyes 11 of 34, the Counting
  Man 20 of 64 (section 16.1).
- **The echo.** Each thing caged frightens every loose thing by a quarter of its own nerve. A moth caged at Act 1 is 2
  on everything; the Counting Man caged is 16. The bigger and older a thing, the more the rest dread the one who caged
  it: LN19's joke is the rule.

### 2.2 The hand

**Each turn he draws five cards.** There is **no energy**: play any card in hand, in any order, on any thing it names or
on himself. A card not played goes to the discard pile as the turn ends. When the draw pile runs out, the discard pile is
shuffled into a new one. A card that draws adds to this turn's hand. So a deck that grows dilutes its five, as the
reference's does, and a small deck is stronger than a large one, which is how a deckbuilder plays (LN75); taking a card
off his hands at Nan's hatch is the means that lessens what a larger deck costs (LN77).

**No card is played twice in a turn**: a card played stays out until the turn ends (`Tuning.playedStaysOut`, core as
built).

### 2.3 Fright, aimed and loud

- **Aimed.** A card that names a thing frightens it by its number. Every aimed scare frightens by his **Hype** more.
- **Loud.** Each card shows a speaker and a number, from 0 (quiet) up. After its act, every loose thing takes that much
  Fright, its own target too. Loud is the game's one price, paid by the card that carries it, as Exhaust is the price
  ordinary Ironclad cards pay (`reference-mechanic-share.md` section 6).
- **Hype.** His own count. Cards raise it; nothing lowers it in a fight but The Big Reveal, which spends it on purpose.
  It is the count the owner understood (LN175), and it keeps the shape that made it read: one way up, named cards that
  read it, and a payoff in a number the screen already shows (research Q-counts-11).

### 2.4 The cage

One cage stands in the room from the first turn: a frame and a few thick bars, the story's cage (story 12). **Bars** are
its number. Cards put bars up. Bars stay up for the fight; a thing's move can cut them.

- **A thing whose nerve is full runs for the cage.** If the bars cover its hold, the door shuts on it at once: it is
  caged, out of the fight, and the bars go down by its hold. Its echo lands, and anything the echo breaks runs too, while
  the bars last.
- **If the bars do not cover it, it is Cornered.** It stays where it is, it cannot be aimed at (there is nothing more to
  frighten), and each of its hits deals half again. The moment the bars cover it, whenever that is in his turn, it is
  caged.
- **Hold the door.** As he ends his turn he may shut the door on any Cornered thing the bars do not cover. He holds it
  himself: what bars there are go first, and he takes what they are short of its hold in health. The play control names
  it: "End turn: hold the door on the Counting Man (take 15)".

### 2.5 The things' turn

Every loose thing acts on the intent it showed, a Cornered one half again as hard. Nothing in the room stops acting
until it is caged. A thing that arrives (a boss's call, a door the Porter opens) shows its intent first and acts a turn
later (L117).

### 2.6 The end of a fight

The fight is won when the last thing is caged. It is lost when his health is gone; health carries from fight to fight.
There is no second way through (`secondWay` is false). Everything caged by one card, or by one end of the turn, is one
cell, and goes to his block with a chalk mark on its door (story 12).

### 2.7 Buffs and debuffs (L27)

| Status | On | What it does | Applied by | Read by |
|---|---|---|---|---|
| **Cornered** | a thing | its hits deal half again; cannot be aimed at | his Fright, at its nerve, with the bars short | holding the door; a Cornered thing is caged the moment the bars cover it |
| **Jumpy** | a thing | takes half again from every Fright, aimed, loud or echo | Over Your Shoulder (2 turns) | Never Seen Anything Like It |
| **Shaken** | a thing | hits a quarter softer | Make a Face (2 turns) | Never Seen Anything Like It |
| **Hype** | him | every aimed scare frightens that much more | Turn It Up, Hype Man, Wait For It, It's Getting Bigger, Megaphone, The Crowd Goes Wild | The Unboxing, Crowd Barrier, The Big Reveal, every aimed card |

### 2.8 Every count on the screen, and what it does for him (LN172, LN174)

A count a first-time player cannot explain after a run is a fault (LN172). Each count here has one job, and no two do
one job (LN174). A starter fight shows the first eight; a grown deck adds the rest only when a card it holds names them.

| Count | Where it is drawn | What raises it | What it does for him |
|---|---|---|---|
| A thing's Fright of its nerve | the thing's plate, a bar that fills | his scares, every Loud number, each echo | full: it runs for the cage; it is caged if the bars cover it |
| A thing's hold | the thing's plate, a lock and a number | its class; it never moves | what caging it takes from the bars |
| A thing's intent | over the thing, a symbol and a number | the thing | the hit it will make; Cornered marks it half again |
| Bars | the cage, a number on its frame | his bar cards | a thing at its nerve is caged at once while they cover its hold |
| His health | his plate | Rest rooms | the run ends at none; holding the door spends it |
| His Block | his plate | his Block cards | stops hits |
| A card's Loud number | each card, a speaker and a number | the card | that much Fright on every loose thing when he plays it |
| Draw and discard piles | by the hand | the turn | cards to come |
| Hype | his plate, once a card names it | Hype cards | every aimed scare frightens that much more |
| Loud this turn | by the play control, once a card names it | each Loud number played this turn; it starts again each turn | what Air Horn and Feedback read |
| Bars put up this turn | the cage, once a card names it | each bar card this turn | what Rattle the Bars, Behind Bars and Bigger Box read |
| Jumpy, Shaken | chips under the thing | the cards in 2.7 | takes more Fright; hits softer |
| An open dare | a chip by his plate | a dare card | prize money if the cage takes that many in time |

That is eight counts in a starter fight and up to thirteen with a grown deck, against beast v0.5's 17 and 24 and the
reference's 13 (research D4s). Two are core (Fright and Hype), one is the cash-in (bars), and two are read only by the
routes that make them (Loud this turn, bars put up this turn), each with a word of its own and drawn only once a card
names it. The days on the door and the pot are gone (LN171, LN173). The first fight teaches three counts by a script, as
the reference teaches Energy, Block and intent (research D4s): the nerve bar filling, the bars, and Cornered with
holding the door. Every other count has its hover.

## 3. The core mechanics by their parts (LN176, LN177, LN189)

The research reads a mechanic's depth from its parts: several makers each in its own shape, a multiplier, a converter, a
cash-in the player times, trophies that change which maker is best, and, for the deepest, a price ordinary cards pay
(`reference-mechanic-share.md` section 6; research 10.1). Fright and Hype are the two core counts, as the Silent keeps
poison and shivs. The cage is how both are cashed in.

| Part | Fright (on a thing) | Hype (on him) | The cage (bars, and things caged) |
|---|---|---|---|
| Makers, by shape | once, aimed: Boo!, Jump Scare, Over Your Shoulder, Make a Face, Found You!; spread: every Loud number, Lights Out, Last One In; every turn: I'm Counting!; from a count: The Unboxing (Hype), Rattle the Bars (bars this turn), Air Horn (Loud this turn); on a cage: the echo, Everybody Back In | once: Turn It Up, Wait For It; every turn: Hype Man; from noise: Megaphone; from cages: The Crowd Goes Wild | once: Put Up Bars, Steel Bars, Lean on It, Squeeze In; from a count: Crowd Barrier (Hype), Room for One More (things caged), Mixed Company (classes caged); on every bar card: Built to Last |
| Multiplier | Jumpy (half again on every Fright); Louder! (every Loud number twice this turn) | It's Getting Bigger (double) | Bigger Box (the bars put up this turn, again) |
| Converter | Fright to defence: Shaken through Make a Face; noise to Block: Feedback | Hype to bars: Crowd Barrier; Hype to Fright: The Unboxing, The Big Reveal | bars to Fright: Rattle the Bars; bars to Block: Behind Bars; cages to cards: Head Count |
| Cash-in the player times | the cage itself; holding the door | The Big Reveal (spend it all on the room) | holding the door (health for the bars short) |
| A price ordinary cards pay | the Loud number, on 30 of the 41 card kinds | | |
| Trophies | The Bullhorn, Pop-Up, Earplugs | Foam Finger, Applause Sign, Confetti Cannon | The Old Padlock, The One with the High Ceiling, Spare Key |

**Share of the pool, at this draft's size** (41 card kinds: 3 starter and 38 pool). Counted by section 4's roles of the
share count. A3 writes about a hundred reward cards (BRIEF 6) and holds each core count to section 8's floors at that
size: at least 5 cards strict and 12% wide, at least 3 trophies acting on it and 1 that makes or pays it.

| Count | Strict (makes or pays), of 41 | Wide (with the cards that bear it or lean on it), of 41 | Trophies, of 14 |
|---|---|---|---|
| Fright | 15 (36.6%) | 31 (75.6%): 16 more carry a Loud number | 3 make or pay |
| Hype | 9 (22.0%) | 16 (39.0%): 7 more aimed cards read it by the rule | 3 make or pay, 1 leans (Crowd Pleaser) |
| The cage | 18 (43.9%) | 18 (43.9%) | 3 make or pay, 2 lean (Applause Sign, Mixed Bag) |
| Reference (share count section 2) | 6.7% to 40.0% of 75 | 12.0% to 40.0% | own 9.1% to 100%; can find 3 to 9 |

Fright's wide share is above the widest reference mechanic because Loud is on most cards, as v0.5's was (share count
9.1). That is the Exhaust shape the research names deepest: a theme and a common price at once, and the Volume route
cashes the price in. What v0.5 lacked is here: cards that read the bars (Rattle the Bars, Behind Bars, Bigger Box), cards
that turn one count into another (Crowd Barrier, Feedback, Megaphone, Rattle the Bars, Head Count), and a rule that reads
Hype (every aimed scare) beside its three cards (share count 9.1).

## 4. The cards

Names send up a challenge-video format, or are the Beast's own words from the story. None is a real video's, product's
or brand's (LN10, LN12 (1)). Every name below passed `titles.py check` against the SCP Wiki's 10,425 entry titles and
`belongs.py check` against the belongs lists (section 15). A scaler is in bold. Draft numbers.

**The starter** (10 cards): weak, plain cards any deck could hold, so a card taken is better than the cards it sits among
(LN77; research D5).

| Card | Format it sends up | What it does | Loud |
|---|---|---|---|
| Boo! ×4 | the host's jump at the camera | Frighten one thing 5 | 1 |
| Put Up Bars ×3 | the build before the challenge | Bars 5 | 1 |
| Duck ×3 | | Block 5 | quiet |

**The pool** (38 kinds; the simulation plays all but A Hundred Days; A3 writes the game's pool).

| Group | Card | Format | What it does | Loud |
|---|---|---|---|---|
| Plain | Jump Scare | the jump scare | Frighten one thing 8 | 1 |
| Plain | Steel Bars | the cheap against the dear | Bars 9 | 2 |
| Plain | Take Cover | | Block 8 | quiet |
| Plain | Lean on It | his back against the door | Block 5, bars 4 | quiet |
| Plain | Read Me the Rules | the rules, read to camera | Draw 2 | quiet |
| Plain | Found You! | hide and seek | Frighten one thing 6; a hider it names shows its intent | 1 |
| Plain | Over Your Shoulder | the prank from behind | Frighten one thing 5; it is Jumpy for 2 turns | 1 |
| Plain | Make a Face | | Frighten one thing 3; it is Shaken for 2 turns | 1 |
| Plain | Lights Out | hide and seek at scale | nothing but the noise | 5 |
| The Host | Turn It Up | the host getting louder | Hype +3 | 1 |
| The Host | Hype Man (power) | the friend who shouts | at each turn's start, Hype +1 | 2 |
| The Host | Wait For It | the pause before the reveal | Hype +2, Block 5 | quiet |
| The Host | **The Unboxing** | the reveal | Frighten one thing 3 for each Hype | 1 |
| The Host | **Crowd Barrier** | the crowd at the rope | Bars 3 for each Hype | 1 |
| The Host | It's Getting Bigger | the escalation | Double his Hype | 2 |
| The Host | **The Big Reveal** | the big reveal | Spend all his Hype: frighten every loose thing 3 for each Hype spent | quiet |
| The Host | Megaphone (power) | the host who cannot be quiet | each card with a Loud number gives Hype +1 | 1 |
| The Volume | **Air Horn** | the air horn | Frighten every loose thing by twice the Loud played this turn | 2 |
| The Volume | **Feedback** | | Block equal to twice the Loud played this turn | quiet |
| The Volume | **Louder!** | "louder!" | The rest of this turn, every Loud number counts twice | 1 |
| The Volume | Encore | the encore | Draw 2 | 2 |
| The Volume | Hello, Everybody! | the host's opening shout | Draw 1 | 4 |
| The Volume | I'm Counting! (power) | counting very high | at each turn's start, frighten every loose thing 2 | 1 |
| The Big Box | **Rattle the Bars** | the biggest box | Frighten one thing by the bars put up this turn | 1 |
| The Big Box | **Behind Bars** | | Block equal to the bars put up this turn | quiet |
| The Big Box | **Bigger Box** | "I built a bigger one" | Bars equal to the bars put up this turn | 2 |
| The Big Box | Built to Last (power) | the build | each card that puts bars up puts up 3 more | 1 |
| Things caged | Everybody Back In (power) | his own shout | each thing caged frightens the room by its echo again | 1 |
| Things caged | Room for One More | one more contestant | Bars 6, and 2 more for each thing caged this fight | 1 |
| Things caged | Last One In | last one in | Frighten every loose thing 3, and 3 more for each thing caged this fight | 1 |
| Things caged | Head Count | counting very high | Draw 1, and 1 more for each thing caged this turn | quiet |
| Things caged | Squeeze In | how many fit in one cell | Bars 6; this turn a thing caged costs half its hold | 1 |
| Things caged | The Crowd Goes Wild | the crowd | Hype +1; this turn each thing caged gives Hype +2 | 2 |
| Variety | Mixed Company | ages in a row | Bars 5 for each different class caged this fight | 1 |
| Variety | Never Seen Anything Like It | the variety prize | Frighten one thing 4 for each different status on it | 1 |
| The owner's example | A Hundred Days (used up) | a hundred days in a box | Cage one Cornered thing now, whatever the bars | quiet |
| Dares | Last to Leave | last to leave wins | Bars 10. A dare: the cage takes one more by the end of my next turn | quiet |
| Dares | I Bet I Can | "I bet I can" | Bars 8. A dare: the cage takes two by the end of my next turn | 4 |

A power is used up when played: it goes to neither pile and its effect lasts the fight. On Display (each turn's start,
every loose thing takes 1 Fright for each thing caged this fight) was drafted and cut: a lasting effect that grows with a
count every deck makes reaches its height beside any cards, which the brief names a fault (section 16.4).

## 5. The hundred days (LN7), and the tally the owner could not read (LN171, LN181)

**Changes to the owner's example, newest first: one.** The days on the cage's door are gone from the fight. The
owner's example, "you know what happens if I lock this guy in a cage for 100 days", is built first as given, as the
card **A Hundred Days**, with this comment in the card's definition:

`// 2026-12-10, LN7 (example, loose): "you know what happens if I lock this guy in a cage for 100 days": A Hundred Days cages one Cornered thing whatever the bars.`

Its number moves only on evidence, with the cause in `run/changes.tsv` (P8).

- **Why the tally goes** (LN171, LN172, LN174, LN181). Round 3's days paid nothing until a hundred and then everything,
  rose from a held thing's rattle, and the owner could not say what they did after several fights. The research found no
  reference count that pays nothing until one far number (research 10.4), and LN174 lets a count with no job of its own
  be taken out. This draft has no held door to chalk days on, so there is nothing for a day to count in a fight.
- **Where the hundred days still are.** In the story's chalk (a mark on every cell he shuts, his own ninety-nine), in the
  card, and in the block's cells at home (the story's "a mark on a door is that thing's first", Q-counts-7). Nothing on
  the fight's screen is called a day, so the word means one thing (story 12, "The word day").
- **L75.** No rule fires on an announced turn or count: nothing counts down, and the Counting Man's count is a thing
  growing, not a rule at a number. The variant L75 asked of round 3 is not needed: there is no lock to vary.

## 6. The risk module: dares

Carried from round 3 (not faulted), on the new rules. A dare is the risk resource (L62, B1.4).

- **A dare card** is a strong card with a bet on it: Last to Leave puts up ten quiet bars and bets the cage takes one
  more thing by the end of his next turn; I Bet I Can puts up eight, is loud, and bets on two.
- **Judged** at the end of the turn after it is taken, on the cage's public `caged` events since, or as the room clears.
- **Won:** prize money by the size of its bet. **Lost:** the forfeit, 7 health, at the start of the turn after the
  judgement, through a chassis hit; lost as the room clears, it is owed at the next fight's first turn ("owes a forfeit:
  7"). Each dare already open raises a new one's forfeit by 3.
- **Its hidden price is the cage's.** A bet on a cage by next turn asks the player to break things before the bars are
  ready, which is the Cornered price or a held door's health.
- **L62 by structure.** Its state is its own list. It reads the turn and the cage's public events. Its outputs are a hit on
  him and prize money. A dare card carries both modules' data and each fires its own part: the cage puts up the bars, the
  dare opens the bet.
- **Trophies that lean in** (B1.4-risk-relics): Stunt Mat (the first forfeit each fight costs nothing: the cost
  softened), Double or Nothing (a won dare pays twice: the upside raised), Crowd Pleaser (each open dare gives Hype +1 at
  the turn's start: a reason to keep several open).

## 7. Growth systems that multiply (L9)

| System | What grows | Where it is made | How it multiplies the others |
|---|---|---|---|
| **The deck** | the route's makers, readers and multipliers | rewards after fights; Nan's stock up the tray lift | carries the cards every other system lifts |
| **Ruth's pages** | a card's better face (the chassis's tier) | a Rest room: she reads it its page | a raised maker feeds every reader after it: Turn It Up at Hype 4 is a third more Unboxing all fight |
| **Trophies** | relics | Hard rooms, Stores rooms, boss rooms | change which maker is best, lift a limit of the cage, or lean into dares (8.4) |
| **The block** | cells, each with its head count | a fight's close (`run.close`) | pays prize money by the square of each cell's head count, which Nan turns into cards, trophies and take-outs |

**The multiplication, worked.** A raised Turn It Up (Hype +4) and Hype Man on turn 1. On turn 2, Hype 5: two Boo!s are
10 each, and The Unboxing is 20 on the guard. The guard breaks with Crowd Barrier's 15 bars up and is caged: its echo, 4,
breaks the moth beside it, and both go in one cell: four in prize money at home where two cells of one pay two. Nan sells
the second Unboxing for it. Each step is a different system: Ruth's page on Turn It Up, the deck's Unboxing and Crowd
Barrier, the block's money, and a trophy: with Applause Sign the two cages make Hype 7 for the next turn.

Counts inside one fight (Hype, Loud this turn, bars this turn, things caged) are what the routes read. They are not
growth systems of the run.

## 8. Archetypes and their routes (L25, LN13, LN137, P1)

### 8.1 Three routes, and what each gives that plain cards do not

Plain cards frighten, build and guard by their own number, once. A route's scaler reads a count the player raises with
the route's own makers, so a turn of them does what no plain card does. Each has a way to break a fight once arranged,
and none reaches it alone: in section 16.2 each scaler is read alone (with plain cards in its partners' places), with
its partners, and among cards drawn at random.

| Route | Scaler, and the count it reads | What the player arranges | What it gives that plain cards do not | How it breaks the game a little | Its own cost (P1) |
|---|---|---|---|---|---|
| **The Host** | The Unboxing, Crowd Barrier, The Big Reveal read **his Hype**; so does every aimed card | Hype makers first (Turn It Up, Hype Man, It's Getting Bigger), aimed scares after, bars from Crowd Barrier for the big thing it breaks | a scare that grows all fight: Hype doubled once makes every Boo! a Jump Scare and The Unboxing a whole boss's nerve | It's Getting Bigger on Hype 8, then The Unboxing: 64 on one thing, the Counting Man broken in a card, and Crowd Barrier's 48 bars cage him in the same turn | turns spent on Hype do nothing to the room; it breaks big things fast and must have the bars ready, or they are Cornered; The Big Reveal empties it |
| **The Volume** | Air Horn and Feedback read **the Loud played this turn**; Louder! doubles it | loud cards in one turn (Lights Out, Hello, Everybody!, Encore to draw more), Louder! first, the readers last, and bars up before the noise breaks things | one turn that frightens the whole room and guards him by the same noise | Louder!, Lights Out and Hello, Everybody! are 20 Loud: Air Horn puts 40 on everything and Feedback is 40 Block | the noise breaks everything at once: without the bars the room is Cornered and bites half again, and its cards are weak alone |
| **The Big Box** | Rattle the Bars, Behind Bars and Bigger Box read **the bars put up this turn** | Built to Last early, bar cards together, Bigger Box after them, a reader last | bars that are also a scare and a wall | Built to Last, two Steel Bars and Bigger Box are 48 bars in a turn: Rattle the Bars puts 48 on the boss and the cage holds him | a turn of bar cards does nothing to the room until the reader comes; at twenty-four cards the five-card hand rarely holds both (open, 16.2) |

**More than one decision, late** (LN137). Each route asks two things every fight and still asks them late: the Host when
to spend (The Big Reveal against keeping Hype for the boss) and whom to break first; the Volume which turn to go loud
(the bars must be up) and which loud cards to let go on the others; the Big Box whether to raise bars this turn or scare
now. A grown deck of any route still meets the shared decision of every turn: whether to hold the door and pay, or wait
for the bars.

### 8.2 The cards that read things caged: the pool's common payoffs, not a route

Everybody Back In, Room for One More, Last One In, Head Count, Squeeze In and The Crowd Goes Wild read how many things
are caged. Every deck makes that count, since a cage is how every fight is won, so these cards pay in any deck: read as a
route, its scalers beat 21 (24) Act 3 bosses of 40 alone and 3 (6) with their partners (16.2). By the brief's test they ask
nothing of the player, so they are not a route. They are priced as plain cards, they join every route (Q-depth-11), and
they are the deep kind of payoff the research names: cards that read a count many others already make (research 10.1).

### 8.3 What the routes read, for the measure (LN14)

`scales`, by card: The Unboxing, Crowd Barrier, The Big Reveal: "your Hype". Air Horn, Feedback: "Loud this turn".
Rattle the Bars, Behind Bars, Bigger Box: "bars put up this turn". Everybody Back In, Room for One More, Last One In:
"things caged this fight". Head Count, The Crowd Goes Wild, Squeeze In: "things caged this turn". Mixed Company: "classes
caged this fight". Never Seen Anything Like It: "statuses on it". Every aimed card: "your Hype". Every other card: none.

### 8.4 Trophies (L21, L28, B1.4)

| Trophy | Count | What it does | Kind of change |
|---|---|---|---|
| The Bullhorn | Fright | each time anything frightens a thing, 1 more | which maker is best: many small ones (Loud, echo) gain most |
| Pop-Up | Fright | each fight starts with every thing a quarter of the way to its nerve | makes |
| Earplugs | Fright, the cage | Cornered things hit no harder | lifts a limit (L21): a Volume deck goes all in on noise |
| Foam Finger | Hype | each fight starts at Hype 3 | makes |
| Applause Sign | Hype, the cage | each thing caged gives Hype +1 | which maker is best: cages become Hype |
| Confetti Cannon | Hype | The Big Reveal spends half his Hype, not all | when to cash in |
| The Old Padlock | the cage | each fight starts with 8 bars | makes |
| The One with the High Ceiling | the cage | a Keter's hold is halved | lifts a limit (L21): the biggest things cage cheap |
| Spare Key | the cage | holding the door costs half the shortfall | lifts a limit (L21): break things before the bars are up |
| Party Popper | Loud | the first card each turn with a Loud number draws a card | makes the Volume's turn |
| Mixed Bag | variety (L28) | a fight in which three classes are caged gives Hype +2 for each class at its last cage, and the block pays its cells twice | pays for variety, where the others push one count |
| Stunt Mat, Double or Nothing, Crowd Pleaser | dares | section 6 | B1.4 |

**Nan's three things** (the run's opening choice, story 6.4): Foam Finger, Party Popper and The Old Padlock, one for each
route, so the first choice of the run says which route it leans to.

### 8.5 Snowballing (L133)

Two snowballs, both kept whole (P1). In a fight: every cage's echo brings the rest nearer their nerve, and a big thing
caged can break the room. In a deck: Hype doubled, the Volume doubled, the bars doubled. Each has its own steep cost: a
room broken before the bars are up is a room of Cornered things.

## 9. No safe place to wait, and no fight he cannot leave (LN152 to LN154, LN179, LN180)

**By structure.** There is no state that stops a thing's threat but a shut door. Round 3's held door took a held thing's
move while the bars held, which is what the owner waited behind (LN179). Here a thing at its nerve that the bars cannot
hold is Cornered, and a Cornered thing hits harder, every turn, until it is caged: being nearly done is the most
dangerous place to stand. Nothing pays for a turn passing, and no rule reads days or turns (L76).

**The safest slow line, measured** (LN180; research Q-waiting-8). The simulation's turtle plays every quiet card and
every bar card first, scares a thing only when the bars already cover its hold, and plays a loud card only when the bars
cover everything it would break. Beside the searching player with the same decks (section 16.3):

| Deck, size of things | The search: fights won, health lost a fight, turns | The turtle | What it wins and risks |
|---|---|---|---|
| The starter, Act 1 | 100% (99.7%), 11.2 (11.1), 3.1 | 91.9% (93.8%), 15.7 (15.8), 3.5 | it wins less and loses more health; it clears 6 (5) acts of 40 where the search clears 37 (37) |
| The plain deck of seventeen, Act 1 | 100% (100%), 6.3 (6.4), 2.5 | 100% (99.7%), 8.7 (9.5), 2.8 | the same fights, a third more health lost |
| The plain deck of seventeen, Act 2 | 98.1%, 14.6, 3.5; 34 bosses of 40 | 88.8%, 18.0, 3.9; 5 bosses | it loses the bosses: a boss's count grows while it waits |
| The Host's deck of seventeen, Act 2 | 99.1%, 17.9, 3.9; 37 bosses | 83.8%, 30.7, 5.8; none | Hype built and never spent on a scare is a deck doing nothing |
| The Volume's deck of seventeen, Act 2 | 99.7%, 12.9, 3.8; 39 bosses | 85.0%, 28.9, 5.5; none | a loud turn held back is no turn at all |

So waiting costs health in every fight, because nothing in the room stops acting, and it wins nothing a quicker line does
not. Nothing pressed the turtle to finish but the room's own hits, which is the reference's own price (research 10.3:
the reference prices waiting mostly with foes that grow, and the bosses grow here too, 12.4).

**No soft lock** (LN152 to LN154). A fight can be left in no state the player cannot end:

- Fright never falls but by a thing's own move, and A4 gives no thing a move that undoes more nerve a turn than the
  starter's Fright a turn at that act's size (a check for `content.no-soft-lock`).
- Bars fall only by a thing's move (a guard's cut) or a cage. Bars stay up, so any hold is reached in time.
- **Holding the door** ends any Cornered thing at the next end of turn, whatever the bars. It is LN153's means: every deck
  holds it from the first fight, shown on the play control with its price. It is no skip: the thing is caged as the rules
  cage it, and the health is paid.

So the one state round 2's soft lock lived in, a thing past its nerve that undoes the bars every turn, does not exist:
Fright stops at the nerve, nothing bursts, and the Cornered thing is one door away from the block.

## 10. Hidden intent, and the answer to it (B5.23)

Some things hide (the block's walking furniture, *Very Still*, hide and seek at scale). A hider's intent is hidden until
a card with a Loud number is played that turn (the noise makes it flinch) or a card is aimed at it (Found You! names it).
The answer is on every card the player can see, its speaker and number, and he chooses it: a loud card has its price, so
seeing the hider can break the moth beside it before the bars are up. What is measured at T5: the share of hider turns
seen, and how often the player plays a loud card he would not have played to see one.

## 11. The example fight

Act 1's boss room at Act 1's size, the Counting Man and two hall moths, on dev seed 1,000,024's draw, played by the
simulation's searching player with the starter and four finds (Jump Scare, Turn It Up, The Unboxing, Lean on It). The
Counting Man has nerve 64, hold 20; a moth 10 and 3. He counts: each of his moves hits 2 harder than the last, and every
third move he calls one more moth, which comes in showing its intent and acts a turn later. Printed by `trace.py`.

**Turn 1.** Health 70, no bars, Hype 0. The Counting Man means 8; each moth 6. Hand: three Boo!, Lean on It, Put Up
Bars.

- Boo! on a moth: 5 and its 1 of noise, 6 of 10. The other moth and the Counting Man take the noise: 1 each.
- Lean on It: Block 5, bars 4. Quiet, so nothing is frightened.
- Boo! on the same moth: 11, past its nerve. It runs for the cage; 4 bars cover its hold of 3, and the door shuts on it
  at once. Bars 1. Its echo, a quarter of its nerve (2), and the card's noise land on the rest: the moth 4, the Counting
  Man 4.
- Boo! on the other moth: 10 of 10. It runs, but 1 bar does not cover 3: it is **Cornered**, and would hit half again.
- Put Up Bars: bars 6, and it is caged at once. Bars 3. Its echo: the Counting Man 8.
- End turn. The Counting Man hits 8; Block 5 takes 5 of it. Health 67.

**Turn 2.** He means 7 twice. Hand: Jump Scare, three Duck, Put Up Bars.

- Jump Scare on him: 17. Three Duck: Block 15. Put Up Bars: bars 8, and its noise, 18.
- End turn: 14 against 15 Block. Health 67.

**Turn 3.** He means 16, and he calls: a moth comes in, showing it means 4, and acts from next turn. Hand: Turn It Up,
two Boo!, The Unboxing, Put Up Bars.

- Turn It Up first: Hype 3. Every aimed scare is now 3 more.
- Boo! on the new moth: 5 and 3 and 1 of noise. It breaks; 8 bars cover 3: caged. Bars 5. Its echo: 22.
- The Unboxing on him: 3 for each Hype and 3 more, 12, and its noise: 35. Boo!: 44. Put Up Bars: bars 10, and 45.
- End turn: no Block in hand, and he hits 16. Health 51.

**Turn 4.** He means 13. Hand: two Duck, two Put Up Bars, Boo!.

- Boo!: 54. He is ten from his nerve and his hold is 20: the bars must come before the last scare. Two Duck: Block 10.
  Two Put Up Bars: bars 20, and their noise: 56.
- End turn: 13 against 10. Health 48.

**Turn 5.** He means 16. Boo! on him: 5, 3 for Hype and 1 of noise reach 64, his nerve. He runs for the cage, 20 bars
cover his hold of 20, and the door shuts on him at once. The room is clear: three moths and the Counting Man, four cells,
22 health lost.

What it shows: the order of a turn is the decision (Turn It Up before the scares; the bars before the last scare); the
echo of a small thing caged helps break the big one; a thing Cornered for want of bars is caged by the next bar card;
nothing in the room stops acting until it is caged; and the boss threatens from his first turn and grows.

## 12. The world around the cage

### 12.1 The built things of a fight (story 12)

| Thing | Its place in the mechanic |
|---|---|
| **a cage** | The one cage in every fight: a frame and its bars. Whatever it takes is out of the fight and goes to a cell on his block |
| **a chalk mark** | One on each cell he shuts, at home and on the cage as it leaves the room; the hundred days are his own (section 5) |
| **a door** | The cage's door: it shuts by itself while the bars hold, and he holds it himself at the end of the turn. In the last fight the Porter opens the room's doors (12.4) |
| **his camera** | Set down on the cage while he works. It does nothing: no card is made with it, and it is no resource (`capture-14`, `comedy-34`) |
| **a net** | How the Site's people fight him: a guard's move cuts bars off the cage |
| **a shelter door** | Marked, never fought (A4) |

### 12.2 What is made from what

| Made | From |
|---|---|
| A cell | Everything one card, or one end of the turn, cages ("That's two guards in one cell, with a chalk mark on the door for each of them.") |
| Prize money | The block, as a fight closes: the square of each new cell's head count. A won dare. Pockets and drains, as the story has them |
| A trophy | Hard rooms, Stores rooms, boss rooms |
| A card's better face | Ruth reading its page at a Rest room: the chassis's tier |
| Nan's stock | Prize money, at the tray lift's hatch |
| Nan's three things | One trophy for each route (8.4) |

### 12.3 Between fights (B5.14-office)

The cage sells nothing between fights and has no `hub`. The scarce services are the story's rooms on the plan: a Rest
room (sleep, or Ruth reads a card its page: one or the other, the map's `either` stop, LN125) and a Shop room (Nan up the
tray lift, the same in every act). Each is taken at the cost of another room, timed by the route. No service is free and
no act between fights is added. The block is run state; the run line carries it ("cells 9").

### 12.4 The bosses (LN74, LN196, LN197)

Directions for A4. The first is simulated.

- **The Counting Man** (Keter). He acts from his first turn and counts: each move hits 2 harder than the last, and every
  third move he calls one more of the night shift, which arrives showing its intent and acts a turn later. He threatens
  from the start and ramps; a strong deck may break and cage him on the first turn, which nothing forbids. His calls feed
  the echo: the moths are how a deck reaches his nerve.
- **The Director** (Safe). Not afraid of him: the highest nerve for her class. Her last guards cut bars, and she calls
  staff from the shelters. The book's rule holds her once her guards are in.
- **SCP-3125** (Act 3, the last boss; the wiki's own text, credited). It would rather not be seen: its intent is hidden
  until a card is aimed at it that turn (it is looked at), and it comes for whoever knows it, a hit that grows each turn
  he has looked at it. It threatens from the first turn (LN74). Its fight is a real fight and is won by caging it at the
  gate; the video that finishes it is the ending's, after the fight, and no move in it (LN197).
- **The Porter.** No nerve, never frightened. His move *After you* opens a door of the room: one thing the run walked
  past comes through (story 6.2). He goes through last: when nothing else is loose, he walks into the cage, as his manners
  make him, and the door shuts on him at no cost. "The same two words put him in a cell at the end."

### 12.5 What grows from act to act (L123)

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A thing's nerve and its hold | as 16.1 writes them | half again | twice |
| Its hits | as written (0.85 of the table's) | a little more (0.9) | as the table (1.0) |
| Heads in a room | two or three | two or three | three or four; the gate's queue adds one for each Hard room walked past |
| The class mix | Safe and Euclid, a Keter in a hard room and the boss | a Keter in most rooms | Keter is the rule |
| His health | 70 | 70 | 70 |

**The number a deck's growth must meet** is a boss's nerve in the turns his ramp allows, with his hold in bars on the
turn he breaks. The starter lands about 13 Fright a turn on one thing (two Boo!s and the room's noise) and puts up about 8
bars. The Counting Man at Act 1 takes about five turns; at Act 3's twice he takes ten, and his count makes ten turns
lethal, so Act 3 is met only by a deck that scales in the fight: Hype, the Volume, the Big Box (16.2).

### 12.6 The run on the Site's plan (LN21, LN22, LN33, LN39, LN125)

Carried from round 3's section 10.6, which the owner did not fault, with the map's rules as merged since: a count of
Hard rooms (LN39) and the Rest room as one stop of one thing or another (LN125). A1 writes it in the content's `map`
(`MapRules`, `yard/packages/core/src/content.ts`; the worked example is `yard/games/stub-map/content/plan.ts`) with a
test that every seed's act meets it (`mapFaults` empty); T4 reads it in the text game; T7 draws it over the floor's plan.

**Rows.** The story counts the guard post as row 0 and the stair as row 12. The core counts from the first row a player
chooses, so `rows` is 11 and the story's row n is the core's row n - 1; the boss stands alone after the last row.

| Id | Word on the plan | `does` | Weight | Stands on |
|---|---|---|---|---|
| `fight` | Fight | `fight`, tier `normal`, from the act's pool; `dealt: "entered"`, each piece no lower than its own row (`caseRows`), a follow-up only after its first piece (`follows`) | 10 | the story's rows 2 to 9 |
| `hard` | Hard fight | `fight`, tier `elite`, its own pool (the act's three hard pieces), dealt as the plan is made; walked past, it sets its flag | 16 | the story's rows 7 to 9 (`from.hard: 6`); never two in a row |
| `unknown` | Unknown | `fight`, tier `normal`, its own pool (the act's Unknown rooms: nobody to fight, mostly; one optional step); `hidden: true`, `dealt: "entered"` | 5 | the story's rows 2 to 9 |
| `stores` | Stores | `prize` with one trophy, taken or left (`relics: 1`) | 2 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `rest` | Rest | `either` of `rest` and `study`: he sleeps, or Ruth reads a card its page (LN125) | 3 | the story's rows 4, 5 and 7 to 9, and the whole Rest row; never two in a row |
| `shop` | Shop | `fence`: Nan's hatch | 3 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `open` | Fight | `fight` with its own pool, the act's cold opens (one of three) | spine only | the story's row 1 |
| `middle` | Fight | `fight` with its own pool of one, the midpoint; `named: true` | spine only | the story's row 6 |
| `post` | Guard post | `fight` with its own pool of one, the late scene; `named: true` | spine only | the story's row 10 |

`last` is worded "Boss" (the stair up; in Act 3 the front gate) and `unknown` "Unknown". **Widths** `[3, 4]`; a
`through` row holds one. **Spacing:** `through: { 0: "open", 5: "middle", 9: "post" }`; `beforeLast: ["rest"]`;
`from: { unknown: 1, hard: 6, rest: 3, shop: 3, stores: 3 }` (no Rest, Shop or Stores room on the story's rows 2 and 3,
since the player has no deck yet and nothing is hurt; no Rest room before Ruth is back to read); `notTwice: ["hard",
"rest", "shop", "stores"]`. **Counts:** `{ hard: { least: 3, most: 3, ways: 2 } }`, three Hard rooms a floor, each
reached by more than one way (LN39). **Passed:** each Hard fight's case has its flag (three an act); the gate's fight in
Act 3 holds those things by `EnemySlot.ifFlag`, the plan draws a chalk arrow on the room, the top bar counts them (story
6.2). Nothing else walked past sets a flag. **Scenes** by row as the story lists them (7.1 to 7.3). **caseRows** and
**follows** as the story writes them.

**A harder fight pays more.** A Hard fight pays the elite tier's reward, a trophy among it, and more prize money: its
things are Keters, and a Keter caged with the moths around it is a cell of three. Walked past, its thing waits at the
gate: the plan is where a deck chooses a crowd now or a crowd later, and the Volume and the echo are what meet the
gate's crowd.

## 13. The contract with the engine (DESIGN 6.1; `docs/yard/harness/X4-contract.md`)

Two modules, apart: `cage` with the role defining, `dare` with the role risk. Both fit the contract as built, with the
members HR-A added for round 3's pen (a foe at 0 that stays, the `caged` batch, a card's word to a module, a played card
kept out of a shuffle). No new core member is asked.

### 13.1 `cage`, the defining module

| Member | What it does |
|---|---|
| `role`, `secondWay`, `atZero` | defining; `false`: the room is cleared only by caging; `atZero: "stays"`: a thing at its nerve stays on the board, showing its intent and acting, and no card can aim at it (core's `aimable`), which is Cornered |
| nerve | **Nerve is the chassis's health under the game's word.** A thing's nerve left is its `hp`, and every Fright is the cage's own event (`cardOp`), lowering it through core's `loseHp`, so the health bar, the text game, the search's leaf and `pnpm discover:routes` read Fright as health lost (the contract's note for such a game) |
| `writes` | `cage`; enemies' health (Fright); the statuses Cornered (core's `hitBonus`, stacks the cage sets to half the thing's hit as it is Cornered and refreshes as its intent changes), Jumpy (read by the cage: Fright on a Jumpy thing half again) and Shaken (core's `dealsLess`); the defeated list (`defeatEnemies(es, uids, "caged")`, one batch a card or an end of turn) |
| `tuning`, `rules` | the hold by class; the echo's quarter; Cornered's half again; holding the door; the Loud rule; Hype's rule. One rule an entry, as section 2 |
| `check` | every enemy has a class and a hold in its `mech.cage` data; every card's `mech` operation names an event the cage knows; no card or status lowers a thing's health but as Fright; every power is used up |
| `init` | an empty cage: no bars, Hype 0, no power down, the run's trophies applied |
| `run` | `init`: an empty block. `close`: the fight's cells to the block; prize money by the square of each head count (`gainGold`). `carried`: "cells 9" |
| `hub` | none (12.3) |
| `hooks.turnStart` | the powers (Hype Man, I'm Counting!, Built to Last's count is read by the bar cards); the turn's counts (Loud this turn, bars this turn, things caged this turn) back to none; a Cornered thing's stacks refreshed by its new intent |
| `hooks.turnEnd(payload)` | the press: the Cornered things the payload names are caged, the bars going first and the shortfall taken from his health; the cell's event, `caged` with its head count, with `about.foe` for each |
| a card's word to it | `{ op: "mech", id: "cage", ev, n, target? }`: `scare` (aimed, plus Hype), `loud`, `bars`, `hype`, `power`, `jumpy`, `shaken`, `squeeze`, and the readers `scareByHype` (The Unboxing), `barsByHype` (Crowd Barrier), `reveal` (The Big Reveal), `scareByLoud` (Air Horn), `blockByLoud` (Feedback), `louder`, `scareByBars` (Rattle the Bars), `blockByBars` (Behind Bars), `barsByBars` (Bigger Box), `barsByCaged` (Room for One More), `scareByCaged` (Last One In), `drawByCaged` (Head Count), `hypeByCaged` (The Crowd Goes Wild), `barsByClasses` (Mixed Company), `scareByStatuses` (Never Seen Anything Like It), `cageOne` (A Hundred Days). After every card the cage cages each thing at its nerve the bars cover, the hardest hitter first, with the echoes, in one batch |
| `enemyOp` | `cut` (a guard: bars down by n), `call` (a boss: one thing arrives through core's `addEnemy`, just in, L117), `open` (the Porter: one thing walked past comes through) |
| `endTurn` | `none`: end the turn. `menu`: none, and each set of Cornered things the bars do not cover. `name`: "End turn: hold the door on the Counting Man (take 15)". `problem`: none. `cards`: the empty list. `read`: "hold", "hold the door on ...". `search.seeds`: every option (at most eight); no `grow`. The plan's events keep `about` (core as built), so the screen draws who goes in |
| `draw` | none: the chassis's five |
| `intentHidden` | a hider, until a card with a Loud number or a card aimed at it is played that turn; SCP-3125 until a card is aimed at it |
| `progress` | things caged over the things the fight has held; a cage is never undone, so it never falls |
| `value` | in health: each loose thing by the hits it will deal over the turns its nerve left takes; a Cornered thing by the turns the bars need to cover it, at half again; bars toward the holds still standing; Hype by the aimed cards and readers still to come; each power by what it will add. A cage is worth more than the room after it, so the searching player never leaves the last thing standing (LN38) |
| `cardText`, `tierWord` | every card's words at each face, Loud number included; no tier word |
| `scales` | 8.3 |
| `observe`, `narrate`, `tell` | the cage and its bars, each thing's nerve and hold, Cornered; "The moth runs for the cage. The door shuts on it." "The guard is Cornered." "He holds the door shut: 15." |

### 13.2 `dare`, the risk module

As round 3's section 11.2, with `shut` read as the cage's `caged` events: its own list; `{ op: "mech", id: "dare", ev:
"bet", n }`; `turnEnd(heard)` counts the heard cages, judges each dare due, pays or books a forfeit; `turnStart` lands
the forfeits (`dealHit`, no attacker) and Crowd Pleaser's Hype is the cage's to give, so the dare module emits no Hype:
Crowd Pleaser is a trophy the cage reads (the number of open dares is public); `value` prices open dares and forfeits;
`scales`: none.

### 13.3 The gate's third part, by structure and by test

- **Structure.** `dare` keeps only its list and is given only its own state. Its `writes` names nothing of `cage`'s. A
  dare card's bars are put up by `cage` from the card's `cage` operation; `dare` fires only the bet. It never opens,
  empties or weakens the cage, never moves Hype or a bar, and never takes a cage back. A lost dare costs health and a won
  one pays money, through the chassis.
- **Test.** `cage`'s fight and run state, as JSON, byte-equal before and after every `dare` member the engine calls, on a
  fight that takes, wins and loses dares and clears a room with one open; and a planted `dare` that takes a bar off the
  cage when it bills is stopped by the engine's L62 comparison.

### 13.4 Asks

None filed. Every member above is in core as built (X4-contract.md, "What HR-A added"). Three things T4 confirms against
core before it writes the module, each an ask to the harness if it fails: that `cardOp.apply` may call
`defeatEnemies(es, uids, "caged")` mid-turn (the herd fixture's fold closes at the turn's end); that `addEnemy` may be
called from `enemyOp.apply` for a boss's call; and that `loseHp` on the player is a path for holding the door's health
that Block does not stop. Graphics' `T3-pen-screen` and `T3-pen-cage` hold for the cage as they held for the pen; the
held door and the days on it are no longer drawn.

## 14. What it costs to build

In the research's sizes (`engine-costs.md` section 3; S under about 300 changed lines, M to 1,500):

| Part | Size | From the research's account |
|---|---|---|
| A caged thing off the board, the room ending the fight | S, built | row 1 and row 4: `defeatEnemies(..., "caged")` and `atZero: "stays"` are in core |
| The cage module: the cage, Cornered, the echo, the press's choice, the readers | M | module state, `cardOp`, `value`; the second game's course was M |
| The dare module | S | round 3's, unchanged but for the event it hears |
| A counter on screen (bars, Hype, Loud this turn, bars this turn) | S | row 7, `observe` and the fight view |
| The map | none new | core's `MapRules`, as merged (LN39, LN125) |
| The fight's screen: the cage, a thing's nerve and hold, Cornered, the press | M, T7's | the template draws no module (finding 10) |

The search bots: the turn is a card tree, as the first game's (beam losses about 7.5% there, none on a plain tree;
`engine-costs.md` section 4), and the press is at most eight payloads, each scored: no `grow` to drop a line.

## 15. The copy checks (research section 2.3)

Each line names the outside work by its row in the research's belongs lists (research 2.3, where each is named).

- **The thrown ball and its shakes; the thrown sphere** (`capture-23`, `capture-2`). No ball, no throw and no odds: a
  thing at its nerve is caged by the room's one cage when the bars cover it.
- **The recording turn; the camera that makes cards** (`capture-26`, `comedy-39`). The camera does nothing; no turn
  protects a target.
- **The trap item; the vacuum's tug; the wrangle and its rifts** (research 2.3, capture). No trap item, no tug meter, no
  rift.
- **The spare; the negotiation** (research 2.3, capture). No act menu: Fright is the one way in.
- **The shaped hold** (research 2.3, capture). No shapes: a hold is a number.
- **Work orders and meltdowns; followers; books made of guests** (`genre-8`, `comedy-17`). A caged thing works for no one,
  becomes no card, and never breaks out.
- **Exile until the holder leaves; the dormant minion** (research 2.3, capture; `waiting-7`). A cage is never undone, and no
  thing sleeps and wakes.
- **The board games' seals and outbreaks.** No outbreak track.
- **A views quota scaled by danger** (research 2.3, comedy). Views are no resource.
- **Every cage released at once** (`comedy-28`). The Porter opens one door at a time; no cage is ever opened.
- **Fear harvested as power** (`comedy-29`). Fright fills a thing's nerve; it is never harvested.
- **Respawn tickets; the collect-them-all containment game** (research 2.3, genre). No respawn, no collection to complete;
  cells pay money.
- **A system AI hosting a dungeon as a game show.** The host is the hero, and no machine hosts.
- **The reference game.** No energy: every card is free. The turn's limit is its noise and the bars when a thing breaks,
  not a cost against intents.
- **The yard's own games.** Not Her Mark's symbols filling a case's steps, not the second game's row fired left to right:
  cards are played one at a time in any order, on things. The hero makes and fills the cage. The run is the floor's plan.
- **The house SCP game.** No race of public tokens, no shared breach clock, no duel. A class is a hold and an echo, never
  a stat line.

## 16. The simulation

### 16.1 What it plays

`sim.py`. The rules of section 2, with the press's choice and caging at once. **Things**, at Act 1's size, as (nerve,
hold, class, hits): hall moth (10, 3, Safe, 5 or 7), chair (11, 3, Safe, 6), night guard (16, 6, Euclid, 8, or 6 and a cut
of 3 bars), drain hands (12, 4, Euclid, 3 twice or 9), rats (22, 7, Euclid, 4 three times or 6), the thing with a thousand
eyes (34, 11, Keter, 10, 6, 14), the Hall Monitor (38, 12, Keter, 14, 8 and a cut of 4, 18), the Counting Man (64, 20,
Keter, 8, 10, 6 twice, 14; each move 2 harder; a moth called every third move). Hits are taken at 0.85 of these at Act 1,
0.9 at Act 2 and 1.0 at Act 3, and nerve and hold at once, half again and twice; Act 3 adds a moth to every room but the
boss's. **Rooms:** moths (three moths), chairs (two chairs and a guard), the drain (two hands and a moth), two guards,
rats and a moth, the eyes and a moth, the Monitor and a guard, the boss and two moths. An act is the eight in that order,
with a Rest of three tenths of his health before the boss, health carried. His health 70. No cap: a fight runs until it
ends (none ran past 60 turns in any reading).

### 16.2 The routes, read three ways (dev seeds; confirm in brackets)

Each deck holds the starter and the two common Block cards (Take Cover, Lean on It). **Full:** the route's three scalers
and two partners (and seven more at twenty-four). **Swapped:** the scalers taken out for plain cards (Jump Scare, Steel
Bars, Jump Scare). **Alone:** the partners taken out for plain cards (Jump Scare, Steel Bars). **Random:** the scalers
and cards drawn at random from the pool, four draws of the deck. **Plain:** no route (Jump Scare, Steel Bars twice each,
Over Your Shoulder). Searching player; fights won, health lost a fight, bosses beaten (40 a deck; 80 for random).

| Deck | Act 2's size, 17 cards: fights won, health lost, bosses | Act 3's size, 24 cards: fights won, health lost, bosses |
|---|---|---|
| The plain deck | 98.1% (97.5%), 14.6 (14.8), 34 of 40 (32 of 40) | 90.3% (90.3%), 25.8 (26.0), 9 of 40 (9 of 40) |
| the Host, full | 99.1% (99.1%), 17.9 (17.7), 37 of 40 (37 of 40) | 90.3% (93.4%), 37.0 (37.4), 18 of 40 (25 of 40) |
| the Host, swapped | 99.7% (100.0%), 14.1 (14.1), 39 of 40 (40 of 40) | 85.6% (85.0%), 36.5 (36.0), 4 of 40 (5 of 40) |
| the Host, alone | 87.5% (87.5%), 20.8 (21.1), 0 of 40 (0 of 40) | 87.5% (87.5%), 31.9 (32.4), 0 of 40 (0 of 40) |
| the Host, random | 88.3% (88.6%), 20.4 (21.4), 5 of 80 (8 of 80) | 82.8% (84.4%), 40.9 (40.9), 10 of 80 (22 of 80) |
| the Volume, full | 99.7% (96.9%), 12.9 (13.6), 39 of 40 (33 of 40) | 93.1% (93.4%), 27.5 (26.8), 27 of 40 (24 of 40) |
| the Volume, swapped | 100.0% (100.0%), 12.3 (12.8), 40 of 40 (40 of 40) | 93.4% (94.1%), 27.9 (27.4), 19 of 40 (21 of 40) |
| the Volume, alone | 96.6% (96.9%), 13.6 (14.0), 29 of 40 (30 of 40) | 90.3% (89.4%), 25.9 (25.8), 9 of 40 (6 of 40) |
| the Volume, random | 88.8% (88.9%), 17.3 (18.0), 11 of 80 (18 of 80) | 80.9% (79.5%), 41.0 (41.6), 9 of 80 (6 of 80) |
| the Big Box, full | 94.4% (93.4%), 16.0 (16.6), 22 of 40 (19 of 40) | 88.4% (89.1%), 27.7 (27.1), 3 of 40 (5 of 40) |
| the Big Box, swapped | 89.7% (89.4%), 17.3 (17.5), 7 of 40 (6 of 40) | 87.5% (87.5%), 29.1 (28.0), 0 of 40 (0 of 40) |
| the Big Box, alone | 94.7% (92.2%), 15.8 (16.3), 23 of 40 (15 of 40) | 89.7% (88.8%), 26.8 (26.9), 7 of 40 (4 of 40) |
| the Big Box, random | 90.5% (90.8%), 18.1 (17.9), 19 of 80 (21 of 80) | 76.6% (78.8%), 45.9 (45.0), 3 of 80 (2 of 80) |
| things caged (no route), full | 96.6% (96.9%), 19.4 (19.7), 29 of 40 (30 of 40) | 88.4% (89.4%), 34.5 (33.7), 3 of 40 (6 of 40) |
| things caged (no route), swapped | 87.5% (88.4%), 17.7 (18.0), 0 of 40 (3 of 40) | 87.5% (87.5%), 31.4 (30.8), 0 of 40 (0 of 40) |
| things caged (no route), alone | 99.7% (100.0%), 16.6 (16.4), 39 of 40 (40 of 40) | 94.1% (95.0%), 29.9 (29.7), 21 of 40 (24 of 40) |
| things caged (no route), random | 95.8% (96.7%), 18.2 (18.8), 53 of 80 (59 of 80) | 87.7% (87.5%), 36.9 (36.9), 20 of 80 (21 of 80) |

**What it says.**

- **The Host** asks for its partners. Its scalers alone beat no boss at either size; among random cards 5 (8) and 10 (22)
  of 80; with Turn It Up and Hype Man 37 (37) and 18 (25) of 40. At Act 3's size it beats twice the plain deck's bosses.
  Swapped, the partners with plain aimed cards beat as many at Act 2's size (39 (40)) and few at Act 3's (4 (5)): every
  aimed card reads Hype, so at Act 2 the makers are the route as much as the readers are, which is the reference's
  Strength (research 10.4); at Act 3 the readers are what reach a boss's nerve.
- **The Volume** gives the most at Act 3's size: 27 (24) bosses of 40, against 9 (6) alone, 9 (6) of 80 among random cards
  and the plain deck's 9 (9), at no more health lost than the plain deck. Its partners carry much of it: swapped, 19 (21).
  At Act 2's size every deck with its partners beats nearly every boss, so the readers show only at Act 3's.
- **The Big Box does not yet read as a route.** With its partners it beats 22 (19) Act 2 bosses where alone it beats 23
  (15), and at Act 3's size 3 (5) against 7 (4) alone and the plain deck's 9 (9). Swapped it is lower still (7 (6), 0 (0)),
  so its readers do work, but plain bar cards feed them about as well as its own partners do, and at twenty-four cards a
  hand of five seldom holds the bar cards and a reader together. The test, open for T5: the share of turns a reader is
  played with two bar cards or more, at seventeen and twenty-four cards; and Bigger Box and the readers counting the
  bars put up this turn and the last (fork `box-count`).
- **The cards that read things caged**, read as a route, beat more bosses alone than with their partners: 39 (40) and
  21 (24) against 29 (30) and 3 (6) of 40, and among random cards 53 (59) and 20 (21) of 80 (8.2).

### 16.3 The players

Each deck at Act 2's size, 320 fights a cell (dev seeds): fights won, health lost a fight, bosses of 40. The search's
column is 16.2's.

| Deck at Act 2's size | Random | Plays every card | Greedy | Search | Turtle |
|---|---|---|---|---|---|
| plain17 | 79.1%, 34.9, 0/40 | 96.6%, 16.9, 29/40 | 89.7%, 16.8, 7/40 | 98.1%, 14.6, 34/40 | 88.8%, 18.0, 5/40 |
| host full17 | 74.4%, 43.0, 1/40 | 95.9%, 21.9, 27/40 | 97.5%, 19.3, 32/40 | 99.1%, 17.9, 37/40 | 83.8%, 30.7, 0/40 |
| volume full17 | 74.4%, 38.7, 0/40 | 99.4%, 15.0, 38/40 | 87.5%, 18.4, 9/40 | 99.7%, 12.9, 39/40 | 85.0%, 28.9, 0/40 |
| box full17 | 73.4%, 42.9, 0/40 | 89.7%, 22.1, 7/40 | 88.1%, 18.9, 2/40 | 94.4%, 16.0, 22/40 | 87.5%, 21.1, 1/40 |
| pile-in full17 | 73.1%, 43.8, 0/40 | 94.4%, 22.8, 22/40 | 93.1%, 20.9, 18/40 | 96.6%, 19.4, 29/40 | 87.5%, 25.5, 0/40 |

- **The order of play is mostly what the search knows that a first-time person does not.** With every card free, the
  player who plays every card in the order he holds them, aiming each at the thing it would break or the one that hits
  hardest, is near the search on the plain and Volume decks (29 and 38 bosses against 34 and 39) and further off on the
  Host (27 against 37), where Hype must come first, and the Big Box (7 against 22), where the bars must come before the
  reader. The greedy player stops when no single card raises its leaf, so it leaves set-up cards in hand: it is the worst
  of the three on the Volume and the plain deck.
- **The price of noise binds lightly at these sizes.** A searching player has a thing Cornered 0.01 to 0.1 turns a fight
  at Act 2's size and holds the door 0.03 to 0.5 times a fight; at Act 3's size 0.3 turns and up to 0.9 times on the loud
  decks. Bars come faster than small things' holds, and the boss's hold is where it bites (the example fight's turn 4).
  A probe with every hold half again as big or twice as big lowered every deck alike and took the Host's and the
  Volume's lead away (17 fork `hold`; `out/holdprobe-dev.json`), so the holds stay as drafted.
- **The random player** loses a quarter of its fights with any deck; nothing it does is free of the room's hits.

### 16.4 What a card found does to the starter (L26, LN31, LN85, LN88)

The starter with one card added, at Act 1's size, searching player, acts cleared of 40 and health lost a fight; a card
that does nothing (Blank) is the base.

| Card added | Acts of 40 | Health lost a fight | Card added | Acts of 40 | Health lost a fight |
|---|---|---|---|---|---|
| Wait For It | 40 | 7.7 | Lights Out | 38 | 10.6 |
| Hello, Everybody! | 40 | 8.3 | On Display | 38 | 11.0 |
| Take Cover | 40 | 9.1 | Read Me the Rules | 37 | 9.7 |
| Megaphone | 40 | 9.5 | I'm Counting! | 37 | 11.3 |
| Turn It Up | 40 | 9.7 | Everybody Back In | 37 | 11.9 |
| Over Your Shoulder | 40 | 9.9 | Steel Bars | 36 | 11.1 |
| Encore | 39 | 8.2 | Head Count | 35 | 10.4 |
| Make a Face | 39 | 8.9 | It's Getting Bigger | 32 | 12.1 |
| Jump Scare | 39 | 9.6 | Bigger Box | 31 | 11.4 |
| Last One In | 39 | 9.9 | Built to Last | 27 | 12.5 |
| The Crowd Goes Wild | 39 | 10.2 | Room for One More | 21 | 12.8 |
| Behind Bars | 39 | 10.2 | Squeeze In | 20 | 12.8 |
| Air Horn | 39 | 10.2 | Mixed Company | 18 | 13.2 |
| Rattle the Bars | 39 | 10.3 | The Unboxing | 16 | 13.4 |
| Louder! | 39 | 10.5 | Crowd Barrier | 16 | 13.4 |
| Hype Man | 38 | 10.0 | Never Seen Anything Like It | 16 | 13.4 |
| Feedback | 38 | 10.1 | Blank | 10 | 14.5 |
| Lean on It | 38 | 10.3 | The Big Reveal | 10 | 14.5 |
| Found You! | 38 | 10.5 |  | |  |

- **A card taken is better than the cards it sits among** (LN77): every plain find beats the card that does nothing
  (10 acts) by 26 to 30 acts. No one card lifts the starter far above the rest: the top nineteen sit between
  38 and 40 acts and 7.7 and 10.5 health a fight.
- **A card that does nothing costs the starter 27 acts.** The starter's ten cards come exactly twice in two hands; an
  eleventh breaks the cycle, as in the reference, where a small deck is stronger (LN75).
- **The weakest finds are the routes' readers with nothing to read** (The Big Reveal, The Unboxing, Crowd Barrier,
  Never Seen Anything Like It and Mixed Company, with no Hype, status or second class caged in the starter) and their multipliers alone (It's Getting Bigger,
  Bigger Box, Built to Last): each is a card that asks for its partners, as 16.2 reads. **Room for One More** (21) and
  **Squeeze In** (20) read weak at Act 1's size; my theory is that their bars come in sixes where the Counting Man's
  hold asks twenty, and Steel Bars' nine reach it a turn sooner. The test, for A3: the same cards in decks of seventeen
  at Act 2's size, where holds are half again, beside Steel Bars.
- **The powers that lift the starter** (LN139): Megaphone (40 acts, 9.5 health) and Hype Man (38, 10.0) keep no place
  once played and lift every Boo! by the Hype they make; they read with the plain finds, not far above them, so neither
  is priced up here. A3 reads them again at the pool's size.

**A card that draws** (L26): the plain deck of seventeen at Act 2's size with one, two and three of a card added
(dev seeds, 320 fights): fights won, health lost a fight, bosses of 40.

| Added to the plain deck of seventeen, Act 2's size | One | Two | Three |
|---|---|---|---|
| Blank | 93.8%, 16.8, 20/40 | 88.1%, 18.9, 2/40 | 87.5%, 20.6, 0/40 |
| Read Me the Rules | 99.7%, 12.6, 39/40 | 100.0%, 10.8, 40/40 | 99.4%, 9.9, 38/40 |

Two cards that draw are worth more than one (10.8 health a fight against 12.6), and each is worth more than a card that
does nothing, which costs the deck its bosses (20, 2 and 0 of 40).

### 16.5 Each rule tried the other way

Plain deck of seventeen at Act 2's size for three players; the starter at Act 1's size; each route's full deck at Act
2's size; 30 dev seeds (240 fights a row).

| Rule | Plain 17, plays every card | Plain 17, search | Plain 17, turtle | Starter, search, acts | Host 17 | Volume 17 | Big Box 17 | Things caged 17 |
|---|---|---|---|---|---|---|---|---|
| as drafted | 97.1%, 16.7, 23/30 | 97.5%, 14.6, 24/30 | 89.6%, 17.6, 5/30 | 27/30, 11.2 | 98.8%, 17.7, 27/30 | 99.6%, 12.8, 29/30 | 95.0%, 15.7, 18/30 | 95.8%, 19.5, 20/30 |
| no chain | 97.1%, 16.7, 23/30 | 97.9%, 14.5, 25/30 | 89.2%, 17.9, 5/30 | 27/30, 11.2 | 98.8%, 17.7, 27/30 | 99.6%, 12.8, 29/30 | 95.0%, 15.7, 18/30 | 96.2%, 19.4, 21/30 |
| cornered x1 | 97.1%, 16.6, 23/30 | 97.5%, 14.5, 24/30 | 89.6%, 17.6, 5/30 | 26/30, 11.1 | 98.8%, 17.7, 27/30 | 100.0%, 11.7, 30/30 | 95.0%, 15.7, 18/30 | 95.8%, 19.5, 20/30 |
| cornered x2 | 97.1%, 16.7, 23/30 | 97.5%, 14.7, 24/30 | 89.6%, 17.6, 5/30 | 27/30, 11.3 | 98.8%, 17.8, 27/30 | 98.8%, 12.8, 29/30 | 95.4%, 15.7, 19/30 | 95.4%, 19.6, 19/30 |
| no hype rule | 97.1%, 16.7, 23/30 | 97.5%, 14.6, 24/30 | 89.6%, 17.6, 5/30 | 27/30, 11.2 | 93.8%, 20.2, 15/30 | 99.6%, 12.8, 29/30 | 95.0%, 15.7, 18/30 | 95.8%, 19.5, 20/30 |
| aim cornered | 97.1%, 16.6, 23/30 | 97.5%, 14.6, 24/30 | 89.6%, 17.6, 5/30 | 27/30, 11.2 | 98.8%, 17.7, 27/30 | 99.6%, 12.8, 29/30 | 95.0%, 15.7, 18/30 | 95.8%, 19.5, 20/30 |
| cheapest first | 97.1%, 16.7, 23/30 | 97.5%, 14.6, 24/30 | 89.6%, 17.6, 5/30 | 27/30, 11.2 | 98.8%, 17.7, 27/30 | 99.6%, 12.8, 29/30 | 95.0%, 15.7, 18/30 | 95.8%, 19.5, 20/30 |
| echo by class | 94.6%, 17.4, 17/30 | 95.8%, 15.2, 20/30 | 87.9%, 17.9, 1/30 | 27/30, 11.2 | 97.5%, 18.1, 24/30 | 98.8%, 12.1, 28/30 | 92.5%, 16.2, 12/30 | 93.8%, 20.5, 15/30 |
| cage at the press | 95.4%, 17.0, 19/30 | 97.5%, 14.5, 24/30 | 88.8%, 18.1, 4/30 | 27/30, 11.6 | 98.3%, 17.8, 26/30 | 99.2%, 12.4, 28/30 | 95.0%, 15.6, 18/30 | 95.0%, 19.5, 18/30 |
| no holding the door | 97.1%, 17.1, 23/30 | 97.5%, 14.6, 24/30 | 89.6%, 17.7, 5/30 | 27/30, 11.6 | 98.3%, 17.8, 26/30 | 98.3%, 12.7, 27/30 | 95.0%, 15.6, 18/30 | 95.8%, 19.4, 20/30 |

- **The echo by class** (2, 3 and 5) costs every deck: the plain deck's bosses 24 to 20 of 30, the Big Box's 18 to 12,
  the things-caged deck's 20 to 15. A quarter of the caged thing's nerve grows with the act and the thing; a class echo
  is lost in Act 2's nerves. Kept: a quarter (`echo: "class"` the other arm in the cage's tuning).
- **Caging only at the end of the turn** costs the player who plays every card most (23 to 19 bosses): a thing broken
  mid-turn with the bars short waits, Cornered, where caging at once takes it the moment a bar card follows. Kept: at once.
- **Holding the door**, taken out, moves little for the search (it seldom needs it) and costs the Volume 2 bosses and the
  starter 0.4 health a fight. It is kept for what it guarantees, not for its readings: no Cornered thing outlasts the next
  end of turn, whatever the deck (LN153, LN154).
- **Cornered's size** (no harder, half again, twice) moves nothing for the search, which seldom leaves a thing Cornered;
  the Volume deck is the one it touches (30, 29 and 29 bosses of 30). The rule stays for what it says: being nearly done
  is not a safe place (LN179). Fork `hold` reads the price of noise as a whole, at Act 3's size too, where the loud
  decks meet it.
- **The Hype rule** taken out costs the Host 12 bosses of 30: the rule is the route's spine.
- **Aiming at a Cornered thing**, **caging the cheapest first** and **the chain** taken out move no reading: kept as
  drafted for what the player reads (nothing more to frighten; the hardest hitter first; a cage's echo can break the
  next).

### 16.6 The hand

The hand of five, the rest discarded, against v0.5's half the deck and against five with the cards not played kept in
hand (20 dev seeds): acts of 20 for the starter, else fights won, health lost a fight, bosses of 20.

| Hand | Starter, Act 1: plays every card | Starter, Act 1: search | Plain 17, Act 2: search | Host 17 | Volume 17 | Big Box 17 | Things caged 17 |
|---|---|---|---|---|---|---|---|
| five | 17/20 acts, 12.6 | 18/20 acts, 11.0 | 96.9%, 14.8, 15/20 | 98.1%, 17.9, 17/20 | 100.0%, 13.1, 20/20 | 95.6%, 15.7, 13/20 | 95.0%, 19.7, 12/20 |
| keep | 17/20 acts, 12.6 | 18/20 acts, 11.4 | 98.1%, 14.4, 17/20 | 96.2%, 20.1, 14/20 | 91.9%, 16.7, 17/20 | 95.0%, 16.0, 12/20 | 95.0%, 19.5, 12/20 |
| half | 17/20 acts, 12.6 | 18/20 acts, 11.0 | 100.0%, 1.5, 20/20 | 100.0%, 2.4, 20/20 | 100.0%, 3.2, 20/20 | 100.0%, 1.3, 20/20 | 100.0%, 3.4, 20/20 |

Half the deck makes size the whole of a deck's power: every deck of seventeen loses under 3.5 health a fight at Act 2's
size, the routes no more than the plain deck. Five kept in hand lowers the Host and the Volume for the search, whose
leaf has no price for a card held: that reading is not trusted (LN90), and keeping cards would be a core ask. Kept: five,
the rest discarded, the chassis's own.

### 16.7 What it cannot say

- Pages, trophies, the shop, the dares' money, hiders, the Director, SCP-3125 and the Porter are not simulated; the
  dares are played for their forfeits only.
- The searching player plays one turn ahead with a beam of eight over the turn's plays and a leaf of my own (`value`).
  It cannot see a line that lets loud cards go this turn so that a boss breaks next turn with the bars up. On seed
  1,000,003's boss room (`trace.py boss 1000003 1`, `out/miss-boss-1000003.txt`) it plays Turn It Up with the Counting
  Man one point from his nerve and five bars up. Before holding the door was a rule, that Cornered him for two turns and
  he took it from 51 health to 7; with the rule, it holds the door for 10 and wins with 41. A reading that turns on the
  line it cannot see is not trusted until the leaf sees two turns (LN90).
- Room for One More bringing a thing in (one more contestant) was tried and is not in the pool: the full deck still read
  under its scalers alone. A Hundred Days is not simulated.
- The sizes of things are draft numbers set so the players spread; Act 3's health losses are high for every deck, so
  A4 and A6 size the acts on the decks Act 2 leaves.

## 17. Forks for T5

| Fork | Arms | Measure, and the direction it is read in |
|---|---|---|
| `box-count` | the bars put up this turn (as drafted); this turn and the last | the Big Box's bosses beside the plain deck of its size at Act 2's and Act 3's sizes, above its alone and random readings |
| `hold` | a hold of about three tenths of a thing's nerve (as drafted); half again; twice | the share of turns with a thing Cornered and of ends of turn with the door held, between none and all; and the gap between the player who plays every card and the search (16.3). The probe in my scratch (`out/holdprobe-dev.json`) read both bigger arms as lowering every deck alike |

Settled here by 16.5, each with its switch kept in the cage's tuning: the echo is a quarter of the caged thing's nerve
(`echo: "class"` the other arm), a Cornered thing hits half again (`corner`), things are caged at once (`cage:
"press"`), and the door can be held (`holdDoor: false`).

## 18. Carried, dropped and changed, and why

| From v0.5 and round 3 | Here | Why |
|---|---|---|
| Things frightened to their nerve into a cage whose door shuts | kept | the premise the owner did not fault (5.34) |
| Hype | kept, and a rule reads it | understood (LN175); "no rule reads Hype" (share count 9.1) |
| The answer to a thing frightened too far (Duck's calm) | changed: Fright stops at the nerve, and holding the door ends a Cornered thing | LN153 asks a means every deck holds; there is no "past the nerve" left to calm |
| The held door | dropped | the safe place to wait (LN179, LN180) |
| Panic and bursts | dropped | the soft-lock class (LN152 to LN156); a Cornered thing's price is its harder hits and the door's health |
| The rattle | dropped | a flat cost a turn for a hold, which no reference uses (research 10.3); there is no hold |
| The pot | dropped | it did the bars' job (LN173, LN174); its format lives on as card names A3 may use |
| The days on the door, the lock at a hundred, Tally | dropped from the fight; A Hundred Days is a card | not understood (LN171, LN181); section 5 |
| The hand of half the deck | changed to five | a card found cost no draws, which made growth read as a game of slots with the reference's prices (research 10.5); LN75 now calls a small deck being stronger no fault |
| The press's two settings | changed: one choice, whom to hold the door on | Q-threshold-2: a moment at the bar that asks a decision |
| Dares | kept | not faulted |
| The map of section 10.6 | kept, with LN39 and LN125 | not faulted |
| Three routes (the pot, the days, Hype) | changed: the Host, the Volume, the Big Box | the pot and the days are gone; the routes each read a count a player builds |
| Nan's three things | one trophy for each route | as before |

## 19. The owner's rows and the lines carried

| Row | How it is met |
|---|---|
| L5, L80 | read for reasons, cited by section, no number taken: the share count (3), the hold that breaks (9), the counts (2.8) |
| L9 | four growth systems (7) |
| L21 | Earplugs, The One with the High Ceiling, Spare Key lift a limit of the cage (8.4) |
| L25 | three routes (8) |
| L26 | Read Me the Rules, Encore, Head Count, Hello, Everybody!; two draw cards read against one (16.4) |
| L27 | Cornered, Jumpy, Shaken, Hype, each applied and read (2.7) |
| L28 | Mixed Company, Never Seen Anything Like It, Mixed Bag pay for variety |
| L62 | the dare writes none of the cage's state (6, 13.3) |
| L75 | no rule at a turn or a count (5) |
| L76 | nothing pays for a turn passing; fighting every thing is the way through, with no bonus |
| L133, P1 | two snowballs kept whole, each with its own cost (8.5) |
| B5.14-office | services are rooms on the plan, one at a time (12.3) |
| B5.16-own-turn | free cards, a room's noise, and the bars when a thing breaks (1, 15) |
| B5.23-hidden | hiders, answered by any loud card or an aimed one (10) |
| B5.25-kind | the verbs are the format's (scare, build the box, hype, the reveal) and the SCP file's (class, hold, containment); the run is a floor plan of the Site |
| B1.4-risk-relics | Stunt Mat, Double or Nothing, Crowd Pleaser (6) |
| LN7 | built as given as A Hundred Days, with its dated comment (5) |
| LN10 | every name a format (4) |
| LN12-cage, LN194 | a fight is won only by caging; a beaten thing goes into a box |
| LN21 | the plan's kinds, rows, widths and spacing (12.6) |
| LN74 | every boss threatens from his first turn and ramps; no rule forbids a first-turn cage (12.4) |
| LN75, LN77 | the starter is plain cards; a small deck stronger is no fault; Nan takes cards off his hands |
| LN85, LN86, LN88, LN90 | weak cards read with a theory (16.2, 16.4), the search's miss named (16.7) |
| LN137 | each route's two decisions, still asked late (8.1) |
| LN139 | the powers keep no place, so each is priced by what it lifts: Megaphone and Built to Last lift every starter card that carries their count and are read in 16.4 |
| LN141 | Feedback and Behind Bars turn noise and bars into Block while the bars still cage: measured beside plain Block in 16.4 |
| LN154, LN153 | 9 |
| LN172, LN174 | 2.8 |
| LN176, LN177, LN189 | 3 |
| LN179, LN180 | 9 |
| LN195, LN199 | boxes stay; the floor of a plain fight is not the target: two core counts with their parts |

## 20. Decided in this seat

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| No held state: a thing is loose or caged | keep a held door with a price that grows | LN179, LN180; research 10.3: every reference hold breaks by itself | add a `held` setting to the press |
| A thing at its nerve is caged at once when the bars cover it | caging only at the end of the turn, round 3's press | 16.5: caging at the press only | `cage: "press"` in the cage's tuning |
| Holding the door for health at the end of the turn | a Cornered thing waits for the bars | LN153; 16.5 without it | `holdDoor: false` |
| The echo is a quarter of the caged thing's nerve | by class, 2, 3 and 5 | 16.5; the class echo was too small past Act 1 | `echo: "class"` in the cage's tuning |
| A hand of five, the rest discarded | half the deck (v0.5); five kept in hand | 16.6; keeping cards would be a core ask, and its reading is not trusted (16.6) | `hand` in the cage's tuning |
| The days on the door are gone; A Hundred Days is a card | round 3's lock at a hundred, or a count with readings below it | LN171, LN174, LN181; research 10.4 | put round 3's 4.1 back |
| The pot is gone | give it a job of its own | LN173, LN174 | name a pot card in 4 |
| Three routes: the Host, the Volume, the Big Box; the things-caged cards are no route | four routes with the pile-in | 16.2 | add the pile-in to `plan.archetypes` |
| On Display cut | keep it priced high | it grows by itself with a count every deck makes (16.2) | add it to 4 |
| Two cards renamed: an over-the-shoulder prank and a pop-up box | the names first drafted, which are SCP entry titles | `titles.py check` | none needed |

## 21. Done and open

**Done.** One mechanic, whole: the scarce thing in one sentence; seven rules; every count on the screen with what raises
it and what it does; two core counts and the cage by their parts, with shares; a starter and a pool of 38 kinds named for
formats; three routes, each with its scaler, its arrangement, how it breaks, and its cost; the cage-count cards read and
priced as common payoffs; fourteen trophies; four growth systems; the dares; no safe place to wait and no soft lock, by
structure and measured; hidden intent with its answer; an example fight; the world around the cage; the map as merged;
the contract, member by member; the copy checks; a simulation with five players, read on dev and confirm seeds.

**Open, worst first.**

1. The Big Box does not yet read as a route: plain bar cards feed its readers about as well as its own partners, and at
   Act 3's size it beats fewer bosses than the plain deck (16.2). Its theory and test are written; fork `box-count`.
2. The turn asks less than it should of a player's choices at these sizes: the player who plays every card is near the
   search on the plain and Volume decks, and the price of noise binds mostly at a boss's hold (16.3). Fork `hold` reads
   it; the decision lives in the order of a turn and in the deck more than in which cards to play.
3. The searching player sees one turn: it cannot let loud cards go for a better next turn (16.7). Holding the door makes
   that line cost little, but a reading that turns on it waits for a two-turn leaf (LN90).
4. Act 3's things cost every deck a lot of health as drafted: A4 and A6 size them on the decks Act 2 leaves.
5. Three contract paths are confirmed at T4 before the module is written (13.4).
6. The gate has no check; its judgment is by hand.
