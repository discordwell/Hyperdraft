# Cornered: draft-1

Stage T3 (mechanic) of *Everybody Back In* (id `beast`), round 4, draft-1, written blind on 2026-12-12. The owner sent
the game back to its mechanic (LN170 to LN180, LN187). This draft starts again from his words. It keeps what he did
not fault: things frightened into the Beast's cage, Hype, and the answer to a thing frightened past its nerve. It drops
what he faulted: the tally, the pot, the held door, and the five thin counts. It relies on the story and the style as
they stand and changes neither (LN192, LN199).

Every number of a card, a thing or a rule here is a draft number. The simulation's players spread at these numbers;
T4 builds them, and A3, A4 and A6 set the game's. No target's number is written here.

The simulation is in this seat's scratch folder,
`yard-trunk-lanes/beast/scratch/T3/r4/p0/draft-1/` (beside the lanes' checkouts, outside every checkout): `sim.py`
(the rules and five players), `make_specs.py` (the decks), `battery.sh` (every reading, dev seeds then confirm seeds,
under a lease of the yard's worker lock), `analyze.py` (the tables of section 16, written to `tables.md`) and
`example.txt` (the fights of section 11). `sim.py`'s digest at the time of writing is `e461797c`.

## On one page

- **What is scarce in a turn.** The five cards of the hand. Every card is free and every card is loud, so a turn's
  five cards must guard the Beast and frighten the room, and their noise must not bring more things to their nerve
  than there are empty cages to take them. A thing at its nerve with no cage left bites twice as hard.
- **The turn.** Draw five. Play any of them, in any order: there is no energy. Each card does its act and then its
  **Loud** number frightens every loose thing. A thing whose Fright reaches its **nerve** is **Cornered**. Press play:
  each empty **cage** standing takes one Cornered thing, and that thing is out of the fight. Then the loose things act;
  a Cornered thing hits twice as hard.
- **Cages.** One stands when the fight starts. One more stands at the start of every turn, and an empty cage stays.
  Some cards put up more. So a quiet turn saves a cage for a loud one, and a room brought to its nerve together needs
  cages ready for it.
- **A fight ends in cages.** The room is clear when the last thing is caged. Nothing loses health and nothing dies.
- **Counts on a starter fight's screen:** a thing's nerve bar with its Fright, its intent, Cornered, the empty cages,
  the Beast's health and Block. Hype joins when the deck holds a Hype card. Section 3 lists every count, what raises
  it and what it does for the player.
- **No safe place to wait.** No rule stops a thing's hits. A Cornered thing left loose hits twice as hard every turn it
  is left. The bosses ramp. The safest slow line the simulation finds loses more health than the fast one with every
  deck and wins half the Act 1 boss fights the fast one wins (section 8).
- **Three routes, each arranged** (section 7): the Host (Hype, read by The Unboxing and Megaphone), the Crowd (the noise
  made this turn, read by Make Some Noise!) and the Cellmates (cages on the stage, read by Peer Pressure and Everybody's
  Watching). Each is weak alone and weaker among random cards than with its partners.
- **Four growth systems that multiply** (section 6): the deck, Ruth's pages, trophies and the block.
- **The risk module: dares**, carried from round 3. A dare card bets that a number of things go into cages by the end
  of the next turn; won, it pays prize money; lost, a forfeit lands as a hit.
- **What the simulation says** (section 16; dev seeds, confirm in brackets). With the starter at Act 1's size the
  searching player wins 100% (100%) of fights and loses 14.6 (14.7) health a won fight; the player who plays every
  card 99.8% (100%) and 18.1 (18.5); a random player 65.1% (67.6%). Against Act 2's things, decks of seventeen: the Host
  clears 40 (40) acts of 40, the strongest plain deck 39 (39). Against Act 3's things, decks of twenty-four: the Host
  clears 12 (12) acts of 40, the strongest plain deck 7 (4). Each route deck beats Act 3's boss 30 to 40 times in 40;
  with its scalers swapped for plain cards, 11 to 24. No fight of 96,120 ran out of turns.
- **What it costs to build.** One defining module smaller than round 3's pen, the dares module as it stands, and no
  new ask of core: every member it needs exists since HR-A and HS-a (section 14).

## 1. What is scarce, in one sentence

What is scarce in a turn is the five cards of the hand: every card is free and loud, so the hand must both guard the
Beast and frighten the room, and its noise must not bring more things to their nerve than there are empty cages to
take them.

The reference game's turn spends a pool of energy on cards against shown intents. Here nothing is spent. A card that is
good alone (a big scare) is a mistake on the turn its noise corners a second thing with no cage standing. A card held
back keeps a thing under its nerve until a cage stands for it. The first game's turn asks which symbols fill a step;
the second game's asks which cards go in which block, fired left to right. This turn asks how much noise the room can
take this turn.

It is the Beast's character as the rule: he cannot do anything quietly, and the old things dread him (story 5.5). His
whole skill is making sure there is a cage standing for whatever he frightens.

## 2. The rules, as a player reads them

### 2.1 A thing: its nerve

- **Nerve** is how much Fright a thing takes before it is Cornered. It is drawn as a bar that Fright fills, where
  another game shows health emptying (`Words.health`: "nerve"). Fright never falls in a fight.
- **Cornered.** A thing whose Fright has reached its nerve is Cornered. It still stands in the room and still acts.
  At the press it goes into a cage if an empty one stands; if none does, it hits twice as hard on its turn. Fright past
  the nerve is kept and drawn running past the bar's end; Stampede reads it (section 4).
- **Class is a nerve tier,** never a stat line (research finding 2): Safe things have little nerve, Keter things a lot.
  The bigger and older a thing, the more it dreads him (LN19): its nerve is low for its size, and A4 writes that.

### 2.2 The hand

- **Draw five** each turn. When the pile runs out, the discard pile is shuffled into a new one.
- **No energy.** Play any card in hand, in any order, on any thing it names.
- **Loud.** Every card shows a speaker and a number, from 0 up. When the card is played, after its act, every loose
  thing takes that much Fright, the card's own target too. A card with Loud 0 is quiet.
- **No card is played twice in a turn** (`Tuning.playedStaysOut`). A card that draws takes from the same pile; a card
  already played stays out until the turn ends.
- A card not played goes to the discard pile at the end of the turn.

### 2.3 Cages

- **One cage stands when the fight starts. One more stands at the start of each turn.** An empty cage stays until it
  is used, so a turn that cages nobody leaves two for the next.
- **Cards put up more**: Build a Cage puts up two, Room for One More one, and Everybody Back In! as many as it takes for
  a cage to stand for every Cornered thing. Shut It! and Squeeze In each bring their own cage and use none that stands.
- **A filled cage stays on the stage** with its thing sat in it, as the style paints it, and that thing is out of the
  fight: it is not aimed at, not frightened, and does not act. It goes to a cell on his block when the fight is won.
- **Nothing opens a filled cage in a fight.** No card, thing or rule lets a caged thing out.

### 2.4 The press

The end-turn control is the play triangle. It says what it will do: "End turn: cage the moth and the guard".

1. Each empty cage takes one Cornered thing. When there are more Cornered things than empty cages, the player picks
   which go in (the payload, section 14); the play triangle names them, and the rest are drawn biting.
2. A catch can corner more (Everybody's Watching frightens the room as each thing goes in). While an empty cage is
   left, whatever that corners goes in too, the hardest hitter first.
3. The forecast shows before the press who goes in, who is left Cornered and what each will hit for.

### 2.5 The things' turn

Every loose thing acts on its shown intent. A Cornered thing hits twice as hard, and its intent shows the doubled number
from the moment it is Cornered.

### 2.6 The end of a fight

The fight is won when the last thing is caged. It is lost when the Beast's health is gone; health carries from fight to
fight. There is no second way through (`secondWay` is false), and nothing pays for a turn passing (L76).

### 2.7 Hype

Hype is as built and as the owner understood it (LN175): a number on the Beast that only goes up in a fight, raised by
Hype cards and read by Hype cards. No rule reads it. It starts at 0 each fight.

### 2.8 What the player reads at a glance (L74)

On each thing: its nerve bar with Fright filling it, its intent as a symbol and a number, a mark when it is Cornered (and
its doubled intent). On the stage: the empty cages standing and the filled ones. By the play triangle: who goes in at
the press. On each card: its Loud number. On the Beast: health, Block, and Hype once he has any. An open dare is a chip
with its bet and its forfeit. Sentences sit behind a hover.

## 3. Every count on the fight screen (LN172, LN174)

Round 3's research counted 17 counts in a starter fight of beast v0.5 and 24 with a grown deck, against 13 in a Slay the
Spire fight (research 10.4). This draft keeps 9 in a starter fight and at most 14 with a grown deck.

| Count | Starter fight, or grown deck only | What raises it | What it does for the player | A decision only it asks |
|---|---|---|---|---|
| A thing's Fright, of its nerve (one bar) | starter | every card's Loud number; aimed scares; some trophies | full, the thing is Cornered and goes into a cage at the press | whom to frighten, and how far this turn |
| Cornered (a mark on the thing) | starter | Fright reaching the nerve | goes into a cage at the press; with no cage, hits twice as hard | how many to corner this turn |
| A thing's intent (glyph and number) | starter | the thing | the hit it will make; doubled while Cornered | what to guard against |
| Empty cages | starter | one at each turn's start; Build a Cage, Room for One More, Everybody Back In! | each takes one Cornered thing at the press | spend this turn's noise, or save a cage for a louder turn |
| Filled cages (on the stage) | starter | the press, Shut It!, Squeeze In | the room is clear when every thing is in one; Peer Pressure and Head Count read them | which to cage first |
| His health | starter | a Rest between fights | the run ends at none | how much a fight may cost |
| His Block | starter | Duck, Take Cover and others | stops hits this turn | how many of five cards guard |
| Draw pile, discard pile | starter | the deck | cards still to come | none: the ordinary flow of cards |
| Hype | grown deck | Hype cards | The Unboxing, Megaphone and Applause Break grow with it | build it now or cash it in now |
| Noise this turn (beside the play triangle, once the deck holds Make Some Noise!) | grown deck | every Loud number played this turn | Make Some Noise! frightens every loose thing by it | how much noise to make before the payoff |
| Jumpy (a mark on a thing) | grown deck | Jump Scare | Loud numbers frighten it twice | which thing the noise should finish |
| An open dare (bet and forfeit) | grown deck | a dare card | prize money if enough go into cages in time | whether to bet on next turn's catches |
| A forfeit due | grown deck | a lost dare | health lost at the next turn's start | none: the price of a lost bet |

- **Each count answers one question.** The pot did the bars' job under a new name (LN173, LN174). Here no count does
  another's job: Fright decides who is Cornered, cages decide how many go in, Hype grows the cards that read it, and
  the noise count is this turn's Loud total, which only Make Some Noise! reads.
- **How each is learned.** The first fight's first turn can teach three things by its forecast alone: the bar that
  fills, the Cornered mark, and the cage that takes it ("End turn: cage the moth"). Every other count is taught where
  it pays, drawn on what it acts on (research 10.4: the reference draws Poison inside the foe's health bar): Cornered
  on the thing, the doubled intent on the thing, the noise count by the play triangle, a cage on the stage.
- **The days on the door are gone from the fight.** The owner could not say what the tally did (LN171). Section 12.4
  says where the hundred days live now.

## 4. The cards

Names send up a challenge-video format or are the Beast's own words from the story. None is a real video's, product's or
brand's (LN10, LN12 (1)). Every name below passed `belongs.py check`, `entries.py check` and `titles.py check`
(section 16.7). Draft numbers. "Used up" means the card is set aside for the rest of the fight once played.

**The starter** (10 cards). Each is a basic job any deck could hold, so a card taken is better than the cards it sits
among (LN77).

| Card | Format | What it does | Loud |
|---|---|---|---|
| **Surprise!** ×5 | the host's jump at the camera | Frighten one thing 5 | 2 |
| **Duck** ×4 | | Block 5 | 0 |
| **Hello, Everybody!** ×1 | the host's opening shout | nothing but the noise | 5 |

**The pool** (31 kinds), by group. A scaler is in bold. Role is the part it plays in its count (section 5).

| Group | Card | Format | What it does | Loud | Role |
|---|---|---|---|---|---|
| Plain | Found You! | hide and seek | Frighten one thing 9; it finds a hider | 3 | makes Fright |
| Plain | Take Cover | | Block 8 | 0 | guard |
| Plain | Read Me the Rules | the rules, read to camera | Block 3. Draw 1 | 0 | deck manipulation |
| Plain | Skip the Intro | the skipped intro | Look at the top 3 of your pile; discard any of them | 1 | deck manipulation |
| Plain | Shut It! | | Put a Cornered thing in a cage of its own now | 0 | cashes in Fright |
| Plain | Everybody Back In! | his own shout | Put up cages until one stands for every Cornered thing | 0 | makes cages; cashes in |
| Plain | Look Over There! | the distraction | A thing loses its next move; never two moves running | 3 | protects |
| Plain | Double Take | the second look | Double a thing's Fright | 2 | scales Fright |
| Host | Turn It Up | the host getting louder | Hype +5 | 2 | makes Hype |
| Host | Hype Man | the friend who shouts | Hype +8. Draw 1 | 4 | makes Hype |
| Host | Wait For It | the pause before the reveal | Hype +3. Block 6 | 0 | makes Hype |
| Host | **The Unboxing** | the reveal | Frighten one thing 6 for each Hype | 2 | converts Hype to Fright |
| Host | **Megaphone** (used up) | the host who cannot be quiet | Hype +4. For the rest of the fight, each card aimed at a thing frightens it by your Hype more | 2 | scales every aimed card |
| Host | Applause Break | the pause for applause | Block equal to your Hype | 0 | converts Hype to Block |
| Host | The Crowd Goes Wild (used up) | the cheering crowd | For the rest of the fight, Hype +3 each time a thing goes into a cage | 2 | makes Hype from catches |
| Crowd | Sound Check | the soundcheck | Block 5 | 6 | makes Fright (spread) |
| Crowd | Lights Out (used up) | hide and seek at scale | For the rest of the fight, every loose thing takes 4 Fright at the start of your turn | 3 | makes Fright (every turn) |
| Crowd | **Volume Up** (used up) | the host getting louder | For the rest of the fight, every Loud number is 2 more | 2 | scales every Loud number |
| Crowd | Jump Scare | the jump scare | Frighten one thing 8; it is Jumpy: Loud numbers frighten it twice | 2 | makes; scales Loud on one thing |
| Crowd | **Make Some Noise!** | the crowd told to scream | Every loose thing takes Fright equal to the noise you have made this turn | 0 | converts noise to Fright |
| Cellmates | Build a Cage | the build before the challenge | Put up 2 cages. Draw 1 | 1 | makes cages |
| Cellmates | Squeeze In | how many fit in one cell | Put a thing within 10 of its nerve in a cage of its own. Draw 1 | 0 | cashes in below the bar |
| Cellmates | **Peer Pressure** | everyone else is doing it | Frighten one thing 2, and 6 more for each cage on the stage, empty or filled | 2 | converts cages to Fright |
| Cellmates | **Everybody's Watching** (used up) | the audience in the room | For the rest of the fight, each time a thing goes into a cage, every loose thing takes 6 Fright | 2 | makes Fright from catches |
| Cellmates | Head Count | counting very high | Block 3. Draw 1 for each thing caged this fight, at most 2 | 0 | reads filled cages |
| Cellmates | Room for One More | one more contestant | Put up a cage. Frighten one thing 6 | 2 | makes cages and Fright |
| Variety | Mixed Company | ages in a row | Frighten one thing 6 for each different kind caged this fight | 2 | pays for variety (L28) |
| Variety | Never Seen Anything Like It | the variety prize | Frighten one thing 5 for each different status on it | 2 | reads statuses (L27) |
| Variety | Stampede | the stampede | Each Cornered thing frightens every other loose thing by its Fright past its nerve | 0 | converts overflow |
| Dares | Last to Leave | last to leave wins | Block 10. A dare: two things go into cages by the end of your next turn | 0 | risk |
| Dares | I Bet I Can | "I bet I can" | Hype +4. A dare: two things go into cages by the end of your next turn | 4 | risk |

**The junk:** Awkward Silence, a card that does nothing (quiet). It is the simulation's control and Hard's dead card.

The simulation plays every card but Skip the Intro and Never Seen Anything Like It (section 16.8). It ran Last to Leave
with a bet of one head; the table's two is this seat's draft from that reading (section 13).

## 5. The core mechanics, by their parts (LN176 to LN178, LN189)

Two core mechanics, as a reference character keeps one or two (research 10.1): **the catch** (Fright meets nerve, a
cage takes it) and **Hype**. The catch has two counts that ask different decisions: Fright on things, cages on the
stage. Read by the parts round 3's research names (makes, scales, converts, protects, cashes in), by name:

| Count | Makes, by shape | Scales | Converts | Protects | Cashes in | Trophies |
|---|---|---|---|---|---|---|
| **Fright** | once: Surprise!, Found You!, Room for One More; spread: every Loud number, Hello, Everybody!, Sound Check; every turn: Lights Out; from catches: Everybody's Watching; on a status: Jump Scare | Volume Up (every Loud), Megaphone (every aimed card), Double Take (one thing), Jumpy | The Unboxing (Hype to Fright), Peer Pressure (cages to Fright), Make Some Noise! (noise to Fright), Stampede (overflow to others), Mixed Company (kinds to Fright) | Look Over There! (a move lost); The Old Padlock | the press; Shut It!; Squeeze In; Everybody Back In! | The Fuse Box, The Visitors' Book, Crowd Pleaser, The Tally Stick, The Old Padlock |
| **Cages** | every turn: the rule; once: Build a Cage, Room for One More; by what is Cornered: Everybody Back In!; their own: Shut It!, Squeeze In | | Peer Pressure, Head Count, Everybody's Watching, Mixed Company, The Crowd Goes Wild read them | | the press | The Flat-Pack Cages, The One with the High Ceiling, The Cup for Second Place, Mixed Bag |
| **Hype** | once: Turn It Up, Hype Man, Wait For It, I Bet I Can; with a power: Megaphone; from catches: The Crowd Goes Wild | Megaphone | The Unboxing (to Fright), Applause Break (to Block), The Cup for Second Place (to a cage) | | The Unboxing, Applause Break | The Bullhorn, The Applause Sign, The Cup for Second Place |

**Which ordinary cards feed a count as a price.** Every card's Loud number is Fright, as Exhaust is the price 14 ordinary
Ironclad cards pay (`docs/yard/research/reference-mechanic-share.md` section 6). The Crowd's payoff, Make Some Noise!,
turns that price into its pay, the way Feel No Pain pays for every Exhaust.

**Share of the pool, at the pool's own size** (34 card kinds with the starter's 3; section 8 of the share count holds
5 strict cards, 12% wide and 3 trophies with 1 that makes or pays, at any size). Strict counts the cards that make,
scale, convert or cash in the count; wide adds those that only bear it.

| Count | Strict, of 34 | Wide, of 34 | Trophies acting on it, of 14 | Floors met |
|---|---|---|---|---|
| Fright | 20 (58.8%) | 27 (79.4%): 7 more bear a Loud number | 5, 3 of them make | yes |
| Cages | 10 (29.4%) | 12 (35.3%): the two dares bet on catches | 4, 3 of them make | yes |
| Hype | 8 (23.5%) | 8 | 3, 2 of them make | yes |
| The two core mechanics, a card once | 28 (82.4%) | 31 (91.2%) | 11 | yes |

The reference's widest single mechanic is the Defect's orbs, 40% of 75 (share count section 2). Fright's wide share is
above it because every card is loud, as round 3's was; what LN189 found thin was the parts, and every count above has
makers in more than one shape, a multiplier or a converter, a cash-in and trophies that change which maker is best.

## 6. Growth systems that multiply (L9)

| System | What grows | Where it is made | How it multiplies the others |
|---|---|---|---|
| **The deck** | cards of each route | rewards after fights; Nan's stock up the tray lift; Nan's three things at the start | carries a route's scalers and partners |
| **Ruth's pages** | a card's better face (the chassis's tier) | a Rest room: she reads it its page (story 6.4) | raises a card's number, so a scaler multiplies more: a raised Turn It Up feeds every Unboxing after it |
| **Trophies** | relics | Hard rooms, Stores rooms, boss rooms, Nan's three things | change which maker is best, lift a limit of the cages, or lean into dares (7.4) |
| **The block** | cells, each with its kind | a fight's close (`run.close`) | pays prize money for each catch and, with Mixed Bag, for each new kind; Nan turns it into cards, take-outs and trophies |

**The multiplication, worked.** Nan's Bullhorn starts every fight at Hype 4. Ruth raises Turn It Up from Hype +5 to +7.
A Hard room's trophy is The Cup for Second Place. In the Act 2 boss fight, turn 1 plays the raised Turn It Up (Hype 11)
and the Cup puts up a cage: three cages stand on turn 2 where two would. Megaphone (Hype 15) makes each Surprise! 22
Fright: two of them put both moths at their nerve, and both go in. The Unboxing then frightens the boss by 105. Each
step is a different system: Nan's stock, Ruth's page, a trophy, and the block's prize money that bought the Megaphone.

## 7. Archetypes and their routes (L25, LN13, P1)

### 7.1 The three routes

Each route has a scaler that grows with a count the game keeps and a set of partners the player arranges to feed it. No
scaler grows by itself: each count is made by cards, and the cage made by the rule each turn feeds the Cellmates no more
than any other deck.

| Route | Scaler, and the count it grows with | What the player arranges to feed it | What breaks a little | Why it does not reach its height alone |
|---|---|---|---|---|
| **The Host** | The Unboxing and Megaphone; Hype | Hype makers played before the payoff (Turn It Up, Hype Man, Wait For It); a cage for each thing an aimed card corners | Megaphone on Hype 15 makes every Surprise! a 22-point scare; The Unboxing ends a boss in the turn it is drawn (section 11, fight 2) | at Hype 0 The Unboxing frightens nothing; Megaphone gives 4 Hype and its makers the rest |
| **The Crowd** | Make Some Noise!; the noise made this turn | loud cards played before it (Sound Check, Hello, Everybody!, Jump Scare), Volume Up to raise every one, and cages ready for the room it corners (Everybody Back In!, Build a Cage) | a turn of four loud cards and Make Some Noise! corners a whole room, and Everybody Back In! takes all of it | without loud cards before it, Make Some Noise! frightens by what little the turn made; without cages, the room it corners bites twice as hard |
| **The Cellmates** | Peer Pressure and Everybody's Watching; cages on the stage, and catches | cages put up early (Build a Cage, Room for One More), small things caught first (Squeeze In), so every catch frightens the rest | with two things caged and two cages empty, each Peer Pressure frightens 26 and each later catch frightens the whole room 6: Act 3's boss falls 38 (30) times in 40, against 11 (14) with the scalers swapped | Peer Pressure on an empty stage frightens 2; Everybody's Watching pays only on catches |

**Each route gives more than one decision** (LN137). The Host decides each turn whether to build Hype or cash it in,
and whom to corner with each aimed card while a cage stands for it. The Crowd decides how loud a turn can be for the
cages standing, and when to fire Make Some Noise!. The Cellmates decide which small thing to cage first and when to put
up cages rather than frighten. Late in a run each still decides: the Host's bosses ramp (it races them), the Crowd's
rooms grow (it must have cages ready), and the Cellmates' bosses stand alone (it must catch the adds first).

### 7.2 What the simulation read

`tables.md` has every deck's tables; dev seeds, confirm in brackets; the searching player; 40 boss fights and 240 normal fights
a deck. A route deck is the starter with three scalers and four partners at Act 2's size (17 cards), and seven more
cards at Act 3's (24).

| Reading | The Host | The Crowd | The Cellmates |
|---|---|---|---|
| Act 3's boss, with partners | 39 (40) of 40 | 32 (31) | 38 (30) |
| Act 3's boss, scalers among random cards | 36 (36) | 28 (24) | 35 (23) |
| Act 3's boss, scalers alone (the starter and the three scalers) | 2 (6) | 0 (0) | 1 (0) |
| Act 3's boss, scalers swapped for plain cards | 24 (24) | 15 (19) | 11 (14) |
| Health lost in an Act 3 normal fight: partners, random, alone | 10.6 (11.1), 16.9 (17.0), 16.2 (17.2) | 11.3 (11.2), 19.7 (18.9), 17.5 (17.6) | 12.4 (11.5), 19.7 (19.3), 20.3 (20.0) |
| Act 2's boss: health lost with partners, among random cards | 19.1 (18.5), 37.9 (34.5) | 34.5 (34.7), 47.7 (48.8) | 35.6 (38.9), 44.5 (45.2) |
| Acts cleared with health carried, Act 2's size | 40 (40) of 40 | 35 (39) | 34 (35) |
| Acts cleared, Act 3's size | 12 (12) of 40 | 2 (0) | 6 (0) |

- **Each scaler asks for its partners.** Among random cards each route loses 60% to 75% more health a normal fight than
  with its partners, and alone each fails Act 3's boss. The Host among random cards wins Act 3's boss nearly as often
  as with its partners, because Megaphone makes 4 Hype itself and lifts every Surprise!; it still loses 60% more health
  a fight that way, and twice as much to Act 2's boss.
- **What a route gives that plain cards do not.** The bosses. With the scalers swapped for Found You!, Take Cover and
  Read Me the Rules, the Host beats Act 2's boss 2 (9) times in 40 against 40 (40), and Act 3's 24 (24) against 39
  (40); the Crowd and the Cellmates lose 12 to 27 boss fights of 40 at Act 3 by the swap. The strongest plain decks win
  Act 3's boss 26 (26) times (four cantrips) and 36 (36) (three Double Takes) of 40, losing 49.6 to 55.7 health doing it,
  where the Host loses 35.0 (35.5).
- **What plain cards give that a route does not.** Health in normal fights. The plain deck with four cantrips loses
  7.8 (7.6) health in an Act 3 normal fight against the Host's 10.6 (11.1): a route spends slots on its scalers that a
  plain deck spends on Block. Across an act with health carried the Host still clears more acts than any plain deck at
  both sizes; the Crowd and the Cellmates clear fewer at Act 3's size (open item 1).
- **Theory, tested.** Scaling pays in long fights and Block in short ones. With Act 3's things at 2.0 times Act 1's
  nerve and 0.7 times its hits, the four-cantrip plain deck cleared 20 acts of 40 and the Host 7 (dev seeds). At 2.6
  times the nerve and 0.6 times the hits (longer, softer fights) the plain deck cleared 7 and the Host 12. The
  prediction held: the routes rose against plain decks as fights grew longer. A4 and A6 size the acts with this.

### 7.3 Buffs and debuffs, each applied and read (L27)

| Status | On | Applied by | Read by |
|---|---|---|---|
| Cornered | a thing | Fright reaching its nerve | the press; Shut It!; Everybody Back In!; Stampede; The Old Padlock |
| Jumpy | a thing | Jump Scare | every Loud number (twice on it); Never Seen Anything Like It |
| A move lost | a thing | Look Over There! | its turn; it cannot lose two running |
| Hiding | a thing (a hider) | its page | any card aimed at it finds it (section 10); Found You! names it |
| Hype | the Beast | Hype cards; The Bullhorn; The Applause Sign | The Unboxing, Megaphone, Applause Break, The Cup for Second Place |
| Counted | a boss | its own moves (the Counting Man) | its hits, each a step harder |
| Netted | the Beast | a guard's net (A4) | his next draw is four cards |

### 7.4 Trophies (L21, B1.4, L28)

| Trophy | What it does | What it changes |
|---|---|---|
| The Flat-Pack Cages | Two cages stand at the start of each turn, where one stood | lifts the one-a-turn limit (L21): a Crowd deck goes all in on noise |
| The One with the High Ceiling | The first cage each fight takes two things | a cage for the big one and its friend; the story's own line (Act 3's midpoint) |
| The Tally Stick | For each thing caged this fight, every card aimed at a thing frightens it 1 more | turns the Cellmates' catches into the Host's aimed scares |
| Mixed Bag | The block pays 5 prize money for each kind caged for the first time this run | pays for variety (L28): a route through different rooms |
| The Bullhorn | Start each fight with Hype 4 | the Host's first turn |
| The Applause Sign | Hype +2 at the start of each of your turns | Hype every turn: the slow builder's Host |
| The Cup for Second Place | The first time each fight your Hype reaches 10, put up a cage | Hype into cages: the Host meets crowds |
| The Fuse Box | The first card you play each turn is 3 louder | which maker is best: a loud card first |
| The Visitors' Book | The first catch each fight frightens every loose thing 8 | the Cellmates' first catch pays at once |
| Indoor Voice | Each quiet card you play gives Block 2 | which cards are best: quiet ones |
| The Old Padlock | The first time each fight a Cornered thing has no cage, it hits as hard as it would, not twice | protects: one loud turn forgiven |
| Stunt Mat | The first forfeit each fight costs nothing | softens the dares' cost (B1.4) |
| Double or Nothing | A won dare pays twice | raises the dares' upside (B1.4) |
| Crowd Pleaser | Each open dare frightens every loose thing 2 at the start of your turn | a reason to keep two dares open (B1.4) |

**Nan's three things** (story 6.4, `content.firstChoice`): The Bullhorn, The Fuse Box and The Visitors' Book, one for
each route, so the run's first choice points at a route without forcing it.

### 7.5 Snowballing (L133), holding cost (LN139), defence into offence (LN141)

- **The fight's own snowball** is the cage made every turn and saved when unused: a quiet first turn makes the second a
  loud one. A route's snowball is its scaler: Hype only rises, the Cellmates' cages only fill.
- **Megaphone is the power-up that lifts the cards a deck already has** (every Surprise! by the Beast's Hype) and keeps
  no place once played (LN139). Its price: it is worth 4 Hype alone, so it needs the Hype makers, each a place in the
  deck; and its Loud 2 lands in the turn it is played. The single-find reading (16.5) has it in the middle of the pool
  in the starter, 12.5 health a fight against Take Cover's 12.4: it lifts nothing without Hype.
- **Applause Break turns Hype into Block** while the Hype keeps scaling the rest (LN141: pays twice for one play). It
  reads as the junk card in the starter (13.7, as Awkward Silence) and is measured in a Host deck by A3, beside
  Take Cover.

## 8. Waiting (LN179, LN180)

**There is no held door.** The owner's safe line held things in a pen that kept them from acting (LN179). No rule here
stops a thing's hits: a thing acts every turn until it is caged.

- **A Cornered thing left loose costs more the longer it is left**: twice its hit, every turn, until a cage takes it.
- **Block is spent, not stored.** It goes at the start of every turn.
- **The only card that stops a move** is Look Over There!: one move, never two running, and Loud 3.
- **The bosses ramp** (LN74): the Counting Man counts on after every move and hits a step harder each time (12.5).
- **The cage saved by a quiet turn** is not a wait: the things hit while the Beast saves it.

**The safest slow line, read** (LN180; section 16.4). The slow player plays every quiet card first, Block above all,
and plays a loud card only when nothing it corners would be left without a cage. Against Act 2's things, decks of
seventeen:

| Deck | Slow line: fights won; health lost a won fight; turns | Searching player |
|---|---|---|
| Three cantrips (plain) | 97.5% (99.2%); 10.5 (11.3); 4.75 (4.78) | 100% (99.2%); 9.8 (9.8); 4.55 (4.51) |
| Block (plain) | 95.6% (95.8%); 10.9 (10.7); 4.77 (4.76) | 96.1% (98.1%); 8.9 (9.9); 4.45 (4.52) |
| The Host | 100% (100%); 11.4 (12.3); 3.65 (3.74) | 100% (100%); 6.4 (6.6); 2.94 (2.93) |
| The Crowd | 100% (100%); 16.9 (17.0); 3.72 (3.75) | 100% (100%); 10.4 (10.7); 3.41 (3.35) |
| The Cellmates | 99.4% (98.9%); 18.3 (17.6); 3.68 (3.65) | 100% (100%); 11.2 (11.6); 3.19 (3.24) |

What it wins: about as many fights. What it risks: 7% to 78% more health a fight and a fifth to two thirds of a turn
more, and against a boss that ramps it loses: with the starter, Act 1's boss beat the slow line 24 (22) times in 50 and
the searching player none. What pressed it to finish: the doubled hit of anything it might corner, and the boss's
count. Nothing pays it for the turns it took (L76).

## 9. No fight a player cannot leave (LN152 to LN154)

- **Nothing undoes the player's work.** Fright never falls. No card, thing or rule lets a caged thing out. No rule
  takes a cage that stands; a thing's move may knock down one empty cage a turn, never the one that stood this turn.
  So every point of Fright and every filled cage stays.
- **A Cornered thing always has an answer the player holds:** a new cage stands every turn, every deck's, from the
  first fight, drawn on the stage; at the press it takes a Cornered thing. With n things in a room and nothing
  undoing work, the room is clear within the turns it takes to corner them, plus at most n presses.
- **What A4 may not write:** a thing that lowers its own Fright or another's; a thing that opens a filled cage; a
  thing that takes more than one empty cage a turn (a guard's Cut the Bars may knock down one empty cage, never the
  one that stood this turn). The mechanic's `check` refuses each in the content (section 14).
- **The owner's instance** (LN152, LN155: the Hall Moth that burst the pen and came back every turn) cannot happen:
  there is no burst, and a thing past its nerve goes into the next cage. T4's regression test plays that fight's
  shape: a thing frightened far past its nerve with no cage standing is caged at the next press.
- **In the simulation** no fight of 96,120 ran to its 30-turn limit, with five players including the random one.

## 10. Hidden intent, and the answer to it (B5.23)

- **Hiders** (the coat rack among the coats, the typewriters, the thing behind every warning; story 12) show a question
  mark for their intent and a Hiding mark. **Any card aimed at a hider finds it**, and its intent shows from then on.
  A Loud number alone does not find it. So the answer is an order of play the player sees and chooses: aim at the
  hider first.
- **SCP-3125** ("You have not seen me", story 7.3) hides its intent again at the start of every turn. An aimed card
  finds it for that turn. So each turn the player chooses to aim first and see, or to guard blind.
- No place hides every intent by default. In the simulation the coat rack hides; its fight costs the searching player
  8 health with the starter, the same as an open fight of its size (`tables.md`, the starter by fight).

## 11. The example fights, turn by turn

From `example.txt`, the searching player (section 16.1). The Beast has 70 health.

**Fight 1. Act 1's *The Drain*: two drain hands (nerve 16; they grab 4 twice, then pull 10) and a hall moth (nerve 18;
it hits 6, then 8). The starter and one find, Found You!.**

| Turn | Hand | Played, in order | The room after | The press | The things' turn |
|---|---|---|---|---|---|
| 1 (1 cage) | Hello, Everybody!, Surprise! ×3, Duck | Hello, Everybody! (all at 5); Surprise! on a hand (12); Surprise! on it again (19, Cornered); Surprise! on the moth (16); Duck (Block 5) | hand A 21 of 16, hand B 11 of 16, moth 16 of 18 | the cage takes hand A | hand B grabs 4 twice, the moth hits 6: 9 past Block. Health 61 |
| 2 (1 cage) | Found You!, Surprise! ×2, Duck ×2 | Surprise! on the moth (23, Cornered; hand B 13); Duck, Duck (Block 10); Surprise! on the moth (hand B 15) | hand B 15 of 16, the moth 30 of 18 | the cage takes the moth | hand B pulls 10 into Block 10. Health 61 |
| 3 (1 cage) | Found You!, Hello, Everybody!, Surprise!, Duck ×2 | Found You! on hand B (27) | none loose | the cage takes hand B | the room is clear |

- **Turn 2 is the mechanic.** Found You! is the best card in hand and stays there. Its noise would put hand B at 18,
  past its nerve, with the turn's one cage already promised to the moth: hand B would pull 20 where it pulls 10. The
  second Surprise! goes on the moth, already Cornered, because its noise lifts hand B to 15, one under its nerve.
- **Turn 3** plays one card of five. Won at 61 of 70, on turn 3.

**Fight 2. Act 2's boss, the Counting Man (nerve 160; his moves hit 11, 14, 6 twice and 10, and his count makes each
hit 2 harder than the last) with two hall moths (nerve 29). The Host's deck of seventeen.**

| Turn | Hand | Played, in order | The room after | The press | The things' turn |
|---|---|---|---|---|---|
| 1 (1 cage) | Wait For It, Take Cover, Surprise! ×2, Duck | Wait For It (Hype 3, Block 6); Take Cover (14); Surprise! on him, twice (14 of 160; each moth 4); Duck (19) | nobody Cornered | the cage stays empty | he hits 11, each moth 5: 2 past Block. Health 68 |
| 2 (2 cages) | Megaphone, The Unboxing, Surprise! ×2, Hello, Everybody! | Megaphone (Hype 7); The Unboxing on a moth (6 × 7 + 7: Cornered); Surprise! on him (5 + 7: 32); Surprise! on the other moth (24); Hello, Everybody! (moth 29 of 29: Cornered; him 39) | both moths Cornered | two cages, two moths | he hits 16. Health 52 |
| 3 (1 cage) | Hype Man, Surprise!, Duck ×3 | Hype Man (Hype 15; draws The Unboxing); The Unboxing on him (6 × 15 + 15 = 105: 150 of 160); Surprise! on him (172) | he is Cornered | the cage takes him | the room is clear |

- **Turn 1 saves the cage.** No card corners anything, so turn 2 has two cages, and both moths go in together.
- **Turn 2 aims The Unboxing at a moth, not the boss.** On him it would make 63 of 160 and leave two moths hitting; on
  the moth it corners a hit of 6 now and lets Hello, Everybody! corner the other. The press takes both, and every
  later turn is the boss alone.
- **Turn 3 keeps three Ducks**: the boss is caged at the press and never hits. Won at 52 of 70, on turn 3.

## 12. The world around the cages

### 12.1 The built things of a fight (story 12)

| Thing | Its place in the mechanic |
|---|---|
| **a cage** | The cages: one stands at the start and one more each turn; cards put up more. Each takes one Cornered thing at the press. A filled cage stays on the stage; its thing goes to a cell on his block |
| **a chalk mark** | A cell's days at home, and the Beast's own ninety-nine (12.4). No chalk is counted in a fight |
| **a door** | A cage's door shuts at the press. In the last fight the Porter opens doors, and the hard rooms left behind come through them (12.5) |
| **his camera** | Set down on a cage while he works (T6's picture). It does nothing: no card is made with it, and it is no resource (`capture-14`, `comedy-34`) |
| **a net** | How the Site's people cage: Netted on the Beast (his next draw is four), and a guard's Cut the Bars knocks down one empty cage |
| **a shelter door** | Marked, never fought (A4) |

### 12.2 What is made from what

| Made | From |
|---|---|
| A cell | A thing caged in a fight; each has its kind and the chalk of its days (12.4) |
| Prize money | The block pays as a fight closes: 2 for each thing caged, and with Mixed Bag 5 for each new kind. A won dare pays. Pockets and drains pay as the story has them |
| A trophy | Hard rooms, Stores rooms, boss rooms; Nan's three things |
| A card's better face | Ruth reading its page at a Rest room: the chassis's tier |
| Nan's stock | Prize money, at the tray lift's hatch |

### 12.3 Between fights (B5.14-office)

The cages sell nothing between fights and the module has no `hub`. The scarce services are the story's: a Rest room
(sleep, or Ruth reads a card its page: one or the other, the map's `either` kind; LN125) and a Shop room (Nan, up the
tray lift, the same place in every act). Each is a room on the plan, taken at the cost of another room, which the
player times by his route (12.7). No service is free and no act between fights is added.

**Nan's take-out** lessens what a larger deck costs (LN77): with five cards drawn a turn, every card taken dilutes the
others, and the take-out at the hatch and Read Me the Rules are the means. A small deck being stronger than a large one
is no fault (LN75).

### 12.4 The hundred days (LN7)

**Changes to the owner's example, newest first:**

- 2026-12-12: the hundred days leave the fight. Cause: the owner could not say what the tally on the door did after
  playing (LN171), and a count a first-time player cannot explain is a fault of the mechanic (LN172). Round 3 locked the
  door at a hundred days chalked in a fight; it read nothing before the hundredth (research 10.2 and 10.4).

**Where the hundred days are now**, as the owner gave them ("what happens if I lock this guy in a cage for a hundred
days"), with this comment in the content: `// 2026-12-12, LN7 (example, loose): "you know what happens if I lock this
guy in a cage for 100 days": a cell's chalk counts the days its thing has been held, a day a row of the plan; the
Beast's own wall holds ninety-nine.`

- **A cell's days** are the days its thing has been held: a chalk mark for each row of the plan since it was caged, as
  the story means a day (story 12, "the word day"). The run line carries the block ("cells 9, the oldest 31 days").
- **They pay nothing** and nothing happens at any number (L75, L76). A run is 39 rows, so no cell reaches a hundred in a
  run; the hundredth day is the story's: his own, one day short, and the ending's "Day one".
- **No variant is needed:** no rule fires at a known number.

### 12.5 The bosses, as the rules hold them (LN74, LN196 to LN198)

Directions for A4. Each acts from its first turn, ramps, and never idles. A very strong deck may cage one on its first
turn, and nothing forbids it.

- **The Counting Man** (Act 1). A big nerve and two hall moths. He counts on after every move (Counted: each hit after
  is 2 harder, and it never comes off). Simulated: the starter beats him 50 (50) times in 50, losing 56 health.
- **The Director** (Act 2). Safe and the bravest thing in the game: her nerve is high for her class. Her last guards
  come with her; their nets knock down an empty cage. The book's rule holds her once her guards are in.
- **SCP-3125** (Act 3, the last boss; the SCP Wiki's own text, qntm, CC BY-SA 3.0). It hides its intent each turn
  (section 10), its hits grow each turn it is not found, and the Porter stands in the gate opening a door each turn:
  through each comes one thing from the queue of Hard rooms the run left behind (story 6.2), until the queue is empty.
  It is caged at the end of a real fight; the video that overwhelms it is the ending's, after the fight is won
  (LN197), and is no move in the fight.
- **The Porter.** He is never frightened and is no fight's target: he holds the gate and opens its doors. The story
  puts him in his own cell in the ending, "After you."

### 12.6 What grows from act to act (L123)

In the simulation's numbers, as drafts for A4 and A6. The Beast's health is 70 in every act.

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A thing's nerve | as section 16.1 writes it | 1.6 times | 2.6 times |
| Its hits | as written | 0.8 times | 0.6 times |
| Heads in a room | two or three | two or three | one more in every room; the gate's queue adds one for each Hard room walked past |

Nerve grows faster than hits because a deck's five cards a turn grow in quality, not number: things that hit harder
make Block the only lever, things with more nerve make the routes pay (7.2's theory, tested).

### 12.7 The run on the Site's plan (LN21, LN22)

Carried from round 3's synthesis section 10.6, which the owner did not fault, with the two changes the core has made
since (LN39, LN125). A1 writes it as the content's `map` (`MapRules`, `yard/packages/core/src/content.ts`; the worked
example is `yard/games/stub-map/content/plan.ts`) with a test that every seed's act meets it (`mapFaults` empty).

**Rows.** The story counts the guard post as row 0 and the stair as row 12. The core counts from the first row a player
chooses, so `rows` is 11: the story's row n is the core's row n - 1, and the stair stands alone after the last row.

**The kinds:**

| Id | Word | `does` | Weight | Stands on |
|---|---|---|---|---|
| `fight` | Fight | a `fight` of tier `normal` from the act's pool, `dealt: "entered"`, each piece no lower than its own row (`caseRows`), a follow-up only after its first piece (`follows`) | 10 | any row from the story's 2 |
| `hard` | Hard fight | a `fight` of tier `elite`, the act's three hard pieces, dealt as the plan is made; walked past, it sets its flag | 16 | the story's rows 7 to 9; never two in a row |
| `unknown` | Unknown | a `fight` of tier `normal` with its own pool (nobody to fight, mostly; one optional step), `dealt: "entered"`, `hidden: true` | 5 | any row from the story's 2 |
| `stores` | Stores | `does: "prize"` with one trophy, taken or left | 2 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `rest` | Rest | `does: "either", of: ["rest", "study"]`: he sleeps, or Ruth reads a card its page (LN125) | 3 | the story's rows 4, 5 and 7 to 9, and the whole Rest row; never two in a row |
| `shop` | Shop | a `fence`: Nan's hatch | 3 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `open` | Fight | the act's cold opens, a `fight` with its own pool | spine only | the story's row 1, alone |
| `middle` | Fight | the act's midpoint, `named: true` | spine only | the story's row 6, alone |
| `post` | Guard post | the act's late scene, `named: true` | spine only | the story's row 10, alone |

`last` is worded "Boss" (the stair up; in Act 3 the front gate); `unknown` is "Unknown".

- **Widths:** `width: [3, 4]`; a row every path runs through holds one.
- **Spacing:** `through: { 0: "open", 5: "middle", 9: "post" }`; `beforeLast: ["rest"]`; `from: { unknown: 1, hard: 6,
  rest: 3, shop: 3, stores: 3 }` (no Rest, Shop or Stores on the story's rows 2 and 3; Hard rooms from the story's row 7,
  LN33); `notTwice: ["hard", "rest", "shop", "stores"]`.
- **Counts:** `counts: { hard: { least: 3, most: 3, ways: 2 } }` (LN39): three Hard rooms a floor, each reached by more
  than one way.
- **Passed:** each Hard fight's case has its flag (`passed`), set when its row is left behind with another room taken;
  the gate's fight holds those things by `EnemySlot.ifFlag` (story 6.2).
- **Scenes:** the story's scenes by row (*Shut Out* at the story's row 3, the midpoint and the late scene at 6 and 10,
  *One at a Time* after the Rest row in Act 3).
- **A harder fight pays more:** a Hard fight pays a trophy among its rewards, and its thing waits at the gate if it is
  left. The plan is where a deck chooses a crowd now or a crowd later.

## 13. The risk module: dares (carried from round 3)

The challenge video's own bet, the risk resource (L62, B1.4). Round 3's section 5 as built, with one change.

- **A dare card** is a strong card with a bet: "two things go into cages by the end of my next turn". Judged at the end
  of the turn after it is taken, on the catches the cages module reports (its `caged` events, heard), or as the room
  clears.
- **Won:** prize money by the size of the bet. **Lost:** a forfeit of 7 health at the start of the next turn, as a hit
  from the dare (a chassis path); lost as the room clears, it is owed into the next fight's first turn. Each dare open
  when another is taken raises the new one's forfeit by 3.
- **The change:** Last to Leave bets two heads, not one. A cage stands every turn, so a bet on one catch by next turn
  asks little: with the starter at Act 1's size the simulation's one-head Last to Leave was won 284 times of the 354 it
  was taken (80%), and the two-head I Bet I Can 138 of 346 (40%).
- **Trophies that lean in:** Stunt Mat, Double or Nothing, Crowd Pleaser (7.4).
- **L62 by structure.** Its state is its own: the open dares, the forfeits due, what is owed. It reads the turn and the
  cages module's public events. It writes a hit on the Beast and prize money. A dare card carries two modules' data,
  and each fires its own part. Its `writes` names nothing of the cages module's.

## 14. The contract with the engine (DESIGN 6.1; `docs/yard/harness/X4-contract.md`)

Two modules, apart. `cage` is defining; `dare` is risk and writes none of `cage`'s state.

### 14.1 `cage`, the defining module

| Member | What it does |
|---|---|
| `atZero: "stays"` | A thing at 0 nerve left (Cornered) stays on the board, acts and can be aimed at by the module's own `aimable` (round 3's T5 r2 rule), until a cage takes it (HR-A) |
| `init` | `{ cages: 1, hype: 0, noise: 0, powers: {}, jumpy: [], found: [], wary: [] }` |
| `hooks.turnStart` | one more cage; noise to 0; Lights Out's Fright (core `loseHp`, so the routes measure reads it as health lost) |
| `cardOp` | every scare and every Loud number is the module's own event (`{ op: "mech", id: "cage", ev: "scare" \| "loud", n, target }`; LN36): the module lowers nerve through `loseHp` and keeps what runs past the nerve. Also `hype`, `cage` (one, all, near), `putUp`, `power`, `noiseAll`, `double`, `jumpy`, `stampede` |
| `beforeBlock` | a hit whose source is Cornered passes at twice its amount |
| `endTurn` | `menu`: when more things are Cornered than cages stand, one payload for each choice of which go in (the hardest hitters first); else the one payload `cage`. `name`: "End turn: cage the moth and the guard". `forecast`: who goes in, who is left Cornered and their doubled hits. `search.seeds`: the menu. No `grow` is needed: cards are played as the chassis's actions, and the payload names only who goes in |
| `canPlay` | a cage card needs a Cornered thing (Shut It!) or one within reach (Squeeze In) |
| `intentHidden` | a hider not yet found; SCP-3125 each turn until found |
| `value` | each caged thing above the room after it (HR-A: 0.6 of its nerve and 20 more, the simulation's leaf); empty cages, Hype, powers; Fright to the nerve at the leaf's price |
| `scales` | each card's count: "Hype", "noise this turn", "cages on the stage", "things caged this fight", "kinds caged", "Fright past the nerve", or none |
| `progress` | things caged of things met this fight; never falls |
| `run` | the block: cells by kind and their days; `close` pays prize money by `gainGold`; `carried`: "cells 9, the oldest 31 days" |
| `check` | refuses a core `damage` on a card; a thing that lowers Fright or opens a filled cage; a move that takes more than one empty cage |
| `observe`, `narrate`, `tell` | cages standing and filled, the Cornered, Hype, noise this turn; "The cage shuts on the moth." |
| `Tuning.playedStaysOut` | true |

**What it costs to build** (research 5.2's sizes). An enemy out of the fight without dying: S, built (HR-A's
`defeatEnemies(es, uids, "caged")`). Caged things drawn on the board: built (the shell's `fall`, `EncounterView.caged`).
A counter on screen: S, the cages and the noise. No hold that breaks, no timer, no run-level collection that breaches.
Round 3's pen held bars, a door with two settings, panic, the pot, the days, the rattle and the burst; this module holds
cages, Hype, noise and four powers. No ask of core is needed: every member above exists since HR-A and HS-a.

### 14.2 `dare`, the risk module

As built (`yard/games/beast/mechanics/dare`), with Last to Leave's bet raised to two heads (13). It hears `caged`
events in `turnEnd`, keeps its own state, pays by `gainGold`, and bills through a chassis hit.

### 14.3 The gate's three parts

- **The contract fits:** every rule of section 2 is a member of 14.1; nothing needs a member core lacks.
- **Three or more growth systems:** four (section 6).
- **The risk module writes none of the defining module's state:** 13 and 14.2; the contract's comparison guards every
  member it runs, and its `writes` names nothing of `cage`'s.

## 15. The copy checks (research 2.3), each in a line

- **Pokémon's ball and shakes; Palworld's sphere:** nothing is thrown and nothing is rolled; a cage takes a Cornered
  thing for certain, and the limit is how many cages stand.
- **Cassette Beasts' recording:** no turn protects the target.
- **Monster Hunter's trap:** no trap or tranquilizer; the cage is the press.
- **Luigi's Mansion's tug; Ghostbusters' wrangle and rifts:** no tug, no beam, no rift to close.
- **Undertale's spare; Shin Megami Tensei's talk:** no mercy meter, no ACT menu, no talk; Fright comes from every card's
  noise.
- **Dredge's shaped hold:** a cage holds one thing; no shapes, no grid.
- **Lobotomy Corporation's work types and meltdown timers:** nothing is worked, nothing melts down, no cage breaks.
- **Library of Ruina's books; Inscryption's camera:** a caught thing becomes no card; the camera makes nothing.
- **Cult of the Lamb's followers:** caught things do no work.
- **Magic's exile-until:** a cage never gives its thing back.
- **Hearthstone's Dormant:** nothing sleeps for a set count.
- **The four board games' seals and outbreaks:** no task opens a cage; no outbreak track.
- **Content Warning's views quota:** no views; a view count is dress (LN24).
- **The Cabin in the Woods' release of every cage:** nothing releases cages.
- **Monsters, Inc.'s fear as power:** no card turns a thing's fear into the Beast's power; Hype is his own.
- **Secret Laboratory's respawn tickets; Contain and Extract's collect-them-all loop:** none; the run's goal is the
  story's, the mechanic a fight's.
- **A system AI's lethal game show; the share-or-take finale's name:** not used.
- **The reference game:** no energy; a turn's price is noise against cages, not energy against intents.
- **The yard's own games:** the hero wants to cage (neither earlier hero did); the cage is his, built and filled by him;
  the turn is neither "which symbols fill this step" (Her Mark) nor "which cards go in which block, fired left to right"
  (delve); the run moves on the floor's plan, not the lead board.
- **The house SCP game:** no race of public tokens, no shared breach counter, no duel; class only as a nerve tier.

## 16. The simulation

### 16.1 What it plays

- **The rules** of section 2, every card of section 4 but two, the things of round 3's simulation re-sized for nerve
  without strain, and the coat rack (a hider). Act 1's things (nerve; moves): hall moth 18 (6, 8); office chair 18
  (7, 7); night guard 28 (9, 12); drain hands 16 (4 twice, 10); rat swarm 36 (5 three times, 7); coat rack 24, hides
  (10, 6); the thing with a thousand eyes 62 (10, 6, 14); the Hall Monitor 70 (14, 8, 18); the Counting Man 100 (14,
  17, 8 twice, 13; counts 2 after each move).
- **The fights:** *Hall Moths* (three moths), *Two Guards*, *The Drain* (two hands, a moth), *Two Chairs* (two chairs, a
  guard), *The Drains* (rats, a moth), *The Coat Rack* (rack, moth, chair), *A Thousand Eyes* (eyes, moth), *The Hall
  Monitor* (monitor, guard), and the boss (the Counting Man, two moths). Acts: six fights, a rest of 30% of health,
  the boss, health carried.
- **Seeds:** dev 1 to 50, confirm 100001 to 100050. Each fight is read on 50 seeds with the starter and 40 with grown
  decks; an act on 40.
- **What it leaves out:** Skip the Intro and Never Seen Anything Like It (a look at the pile and a reading of statuses
  the simulation's things never carry); dares owed into the next fight (a lost dare's forfeit is paid only inside its
  own fight); the run's rewards between fights (each deck is fixed for its act).

### 16.2 The players

- **random:** each card in hand with even odds, in a random order, on a random target; a random choice at the press.
- **every:** plays every card it holds, each aimed at the thing nearest its nerve and not yet Cornered; the cages take
  the hardest hitters. A first-time person's play (LN156).
- **slow:** the safest slow line (LN180): every quiet card first, Block above all, then a loud card only when nothing it
  corners is left without a cage.
- **greedy:** one card at a time, the play whose leaf is best, while one beats stopping.
- **search:** a beam of 12 over card orders, every card on every target at each step, each line scored at its leaf (the
  best press, the things' turn, the next turn's start); it lays the best line up to its first card that draws and plans
  again with what it drew. The leaf prices a caged thing above the room after it (HR-A).

### 16.3 The starter, every player (Act 1's things; 450 fights a player)

| Player | Fights won | Health lost a won fight | Turns | Cornered thing-turns a fight | Act 1's boss won | Acts cleared of 40 |
|---|---|---|---|---|---|---|
| random | 65.1% (67.6%) | 43.1 (41.8) | 5.03 (5.01) | 0.02 (0.01) | 0 (0) of 50 | 0 (0) |
| every | 99.8% (100%) | 18.1 (18.5) | 3.62 (3.63) | 0.27 (0.27) | 49 (50) | 0 (0) |
| slow | 94.7% (95.1%) | 17.9 (17.9) | 3.41 (3.38) | 0 (0) | 26 (28) | 0 (0) |
| greedy | 91.3% (91.8%) | 13.7 (14.1) | 3.31 (3.32) | 0 (0) | 11 (13) | 0 (0) |
| search | 100% (100%) | 14.6 (14.7) | 3.66 (3.67) | 0 (0) | 50 (50) | 1 (5) |

- **The players spread:** random loses three times the health of the searching player and no boss; the slow line and
  the greedy one lose the boss half the time or more.
- **The player who plays every card** wins nearly every fight and loses a quarter more health: it corners 0.27 things a
  fight with no cage, the noise's price. It clears no act with the starter alone, nor does any player but the searching
  one, which is the starter's place: weak basics a run grows past (LN77).
- **The greedy player loses the boss more than the player who plays every card.** It stops at a card that does not
  pay at once, so it under-plays the boss's long race. Under LN90 its readings of the routes are not trusted; the
  searching player's are.

Act 2's and Act 3's readings, by deck, are in 7.2 and in `tables.md`; the greedy and every-card players read the same
order of decks as the searching player, with more health lost.

### 16.4 The safest slow line

Section 8's table; 360 fights a deck on each seed pool.

### 16.5 One find in the starter (Act 1's things, the searching player, dev, 270 fights each)

Health lost a won fight, lowest first: Look Over There! 8.6; Double Take 10.4; Sound Check 10.8; Jump Scare 11.6; Hype
Man 12.3; Peer Pressure, Read Me the Rules and Take Cover 12.4; Megaphone 12.5; Squeeze In 12.7; Volume Up and Last
to Leave 12.9; Found You! 13.1; Shut It! 13.4; Everybody Back In! 13.5; Wait For It 13.6; Applause Break and Awkward
Silence 13.7; Room for One More and Stampede 13.8; Head Count 14.1; Build a Cage 14.4; The Unboxing and Turn It Up 14.7;
Make Some Noise! 14.8; Lights Out 15.3; I Bet I Can 15.7; The Crowd Goes Wild 16.5; Mixed Company 16.7; Everybody's
Watching 16.9.

- **The cash-ins read as the junk card in the starter** (Shut It!, Everybody Back In!, Applause Break, Stampede: 13.4 to
  13.8 against 13.7), and they beat Act 1's boss 4 or 5 times in 30 where the plain finds beat it every time. Theory:
  each cashes in a state the starter never makes (more Cornered things than cages, Hype, Fright past the nerve). They
  are route cards and are read in their routes (7.2).
- **Act 1's boss is the starter's edge.** The starter alone beats it 50 times in 50 losing 56 health; a dead eleventh
  card breaks its two-turn cycle and it then wins 4 in 30. A small deck being stronger is no fault (LN75); A4 sizes the
  boss for the deck Act 1 leaves.
- **Two finds read worse than the junk card** (Everybody's Watching 16.9, Mixed Company 16.7, against 13.7). Theory for
  Everybody's Watching: its Fright at each catch corners things at the press with no cage left. Tested: with it the
  searching player leaves 0.196 things Cornered a fight against none with the junk. Under LN85 and LN90 both are
  tuning data: Everybody's Watching wants its Fright after the press's cages are spent, or cages beside it; Mixed
  Company's cause is not found, and its pilot is suspect until it is.
- **Look Over There! is the strongest single find** (8.6 against 10.4 next). It removes the starter's worst cost, one
  hit, for one card. `bold.far-stronger` reads it at A3.

### 16.6 Deck manipulation once and twice (L26; Act 1's things, the searching player, dev, 540 fights each)

| The starter and | Fights won | Health lost a won fight | Act 1's boss won |
|---|---|---|---|
| two junk cards | 88.9% | 16.0 | 0 of 60 |
| one Read Me the Rules, one junk | 94.4% | 13.5 | 30 of 60 |
| two Read Me the Rules | 100% | 10.0 | 60 of 60 |
| three Read Me the Rules | 100% | 8.1 | 60 of 60 |

The second use is worth more than the first: it took the boss from 30 to 60 of 60.

### 16.7 Names checked

Every card and trophy name of sections 4 and 7.4 against
`docs/yard/beast/research/belongs/` (`belongs.py check`), the entries list (`entries.py check`) and the SCP Wiki's titles
(`titles.py check`); all pass. Three were changed for an entry title: The Revolving Door is The Flat-Pack Cages (SCP-1691
is "A Revolving Door"), Behind You! is dropped (SCP-2373), and round 3's junk Dead Air is Awkward Silence (SCP-3370).

### 16.8 What it cannot say

- **The cards the simulation leaves out** (16.1) and **Last to Leave's bet as drafted** (two heads): the simulation ran
  one.
- **Draws seen in planning.** The searching player plans a card that draws at a flat worth and plans again after it.
- **Fixed decks.** No act's deck grows inside the act; the run's rewards, Nan's stock and Ruth's pages are not played.
- **Things as content.** A4 writes the game's things; these are round 3's eight re-sized, and two hard ones.
- **The pilot.** The greedy player is weaker than the player who plays every card on bosses (16.3), and two finds read
  under the junk card (16.5). The searching player's readings of the routes stand; the others are reported, not used.

## 17. What it relies on from the story and the style (LN192, LN199, LN200)

It changes neither. It relies on:

- **From the story:** a cage in a fight and a cell after it (story 12, "What the story relies on"); the hundred days as
  his own ninety-nine and a cell's chalk (12.4); the plan of each floor and its kinds, rows and spine (story 6.1 to 6.3,
  as round 3's 10.6 set them); Nan's three things after the first fight; Ruth's pages; the hard rooms left behind at the
  gate; the bosses as written, SCP-3125 among them, and the video that ends it after the fight.
- **From the style (`gloss`):** a cage drawn empty and filled, one cage a figure; a figure's idle and its afraid pose for
  a Cornered thing; the play triangle by the cages. No new picture is needed: a Cornered thing is the figure's afraid
  pose with a mark, an empty cage is the cage picture with nobody in it, and the noise count sits by the play triangle
  as a number (LN200). Where T7 finds a picture missing, it files the ask and uses the nearest one.

## 18. What round 3's pen gave this draft, and what it dropped

| Part of round 3 | Here | Why |
|---|---|---|
| Things frightened to their nerve, then caged (the premise) | kept | not faulted; the game's verb |
| Every card free and loud; the hand drawn without energy | kept, five cards a turn | the noise is the Beast; a hand of five makes a card found weigh against the cards it dilutes (LN75, LN77) |
| Hype | kept, as built | understood (LN175) |
| Dares | kept; Last to Leave bets two heads | not faulted; a cage stands every turn, so one head asked little (13) |
| The map of section 10.6 | kept, with LN39 and LN125 | not faulted |
| Found You!'s hider rule | kept | B5.23's answer |
| Bars, the push, strain and the class rattle | dropped; cages count how many go in | bars and Block made the safe line (LN179); the push was a second number a thing carried |
| The held door | dropped | the owner's safe place to wait (LN179, LN180) |
| The pot | dropped; its prize is the dares' purse | it did the bars' job under a new name (LN173, LN174) |
| The days on the door and the lock at a hundred | out of the fight; a cell's chalk at home | not understood (LN171, LN172); 12.4 |
| Panic and the burst | dropped | the burst's loop was the owner's soft lock (LN152); nothing undoes work now (9) |
| Shaken | dropped | a frightened thing that hits softer is a reason to wait |
| The half-deck hand | five cards a turn | with half the deck a card found costs nothing, so no card was turned down (research 10.5) |
| Duck's calm | dropped; a cage every turn is the answer | LN153's answer is now a cage every deck holds every turn, drawn on the stage |

## 19. The owner's rows and the lines carried

| Row | Where |
|---|---|
| L13-story, L13-style | the story and the style were there first; section 17 says what this relies on |
| L17 | one defining mechanic, the catch, made before content depends on it |
| L5, L80 | the reference read for its reasons (sections 1, 5, 7.2, 8), not its numbers |
| L21 | The Flat-Pack Cages lifts the one-a-turn limit (7.4) |
| L25 | three archetypes (7.1) |
| L26 | Read Me the Rules twice beats once (16.6) |
| L27 | buffs and debuffs, each applied and read (7.3) |
| L28 | Mixed Company, Mixed Bag (4, 7.4) |
| L75 | no timer; nothing fires at a known number; the hundred days pay nothing (12.4) |
| L76 | nothing pays for a turn passing; every fight is a full way through with no bonus (2.6, 8) |
| L133 | the saved cage and the routes' scalers (7.5) |
| P1 | each route's payoff is large and asks its partners and its places (7.1, 7.2) |
| P17 | the report ends with what was done and what is open |
| B5.14-office | Rest and Shop as rooms on the plan, the same in every act (12.3) |
| LN7 (the ledger's) | the hundred days as given, with its dated comment and its change list (12.4) |
| LN10 | every name sends up a format (4) |
| LN12-cage | a fight is won by caging; nothing dies (2) |
| LN21 | the plan's kinds, rows, widths and spacing (12.7) |
| B5.25-kind | a deckbuilder's verbs and run; nothing that is Slay the Spire's own (15) |
| B1.4-risk-relics | Stunt Mat, Double or Nothing, Crowd Pleaser (7.4) |
| LN74 | every boss acts from its first turn and ramps (12.5) |
| LN75, LN77 | weak starter; a small deck stronger is no fault; the take-out (4, 12.3) |
| LN85, LN86 | the weak finds are data with theories (16.5) |
| LN88 | a card that keeps a place and does little is read against the junk card (16.5) |
| LN90 | the greedy player's readings are not trusted (16.3) |
| LN137 | each route's decisions, early and late (7.1) |
| LN139 | Megaphone's price (7.5) |
| LN141 | Applause Break, measured at A3 (7.5) |
| LN154 | no state undoes work (9) |
| LN172, LN174 | every count, what raises it, what it does, its own decision (3) |
| LN177, LN189 | the parts of each count and its share against section 8's floors (5) |
| LN180 | no safe place to wait; the slow line read (8) |
| LN194, LN195, LN199 | things go into boxes; the draft sits above the plain floor with two core mechanics (5) |

## 20. Decided in this seat

Each choice the owner might have been asked about, with what overrules it.

- **Cages count how many go in, where round 3 counted bars.** Alternative: bars as the cage's capacity. Evidence: a
  fixed one door a turn (no saved cages) made Block decks beat every route at both sizes in this seat's first pass; a
  door for each filled cage left the Cellmates late; cages saved from quiet turns gave each route its reading of 7.2.
  Overrule: bars return as the cage's capacity in `cage`'s tuning, with the bars cards of round 3.
- **No held door, no lasting hold.** Alternative: a hold that costs more each turn. Evidence: LN179, LN180; section 8.
  Overrule: a held state with a rising price, which section 8's slow player must then read.
- **The hundred days leave the fight.** Alternative: round 3's lock, or days that pay from the first. Evidence: LN171,
  LN172, research 10.2. Overrule: the owner names a job for the days in a fight.
- **Draw is a cantrip in the plain pool.** Alternative: a draw-2 for any deck. Evidence: with free cards a quiet draw-2
  made the plain deck with three of them the strongest deck at both sizes in this seat's passes. Overrule: Read Me the
  Rules draws 2 and is Loud 3.
- **Act 3 grows by nerve more than hits.** Evidence: 7.2's theory. Overrule: A4's and A6's numbers.
- **Asks not filed.** The fight screen's cages and Cornered marks are T7's and the shell's; this blind draft files no
  ask, so the synthesis files those the kept mechanic needs.

## 21. Done and open

Done: one mechanic, its cards and trophies, its parts and share, its routes read by a simulation of five players on dev
and confirm seeds, its waiting and its soft-lock answers, its example fights, its map and its contract.

Open, worst first:

1. The Crowd and the Cellmates clear fewer acts than the strongest plain deck at Act 3's size (2 (0) and 6 (0) against
   7 (4)), losing more health in normal fights; they win more bosses. A4 and A6 size Act 3, and A3 sets the routes'
   Block.
2. Everybody's Watching and Mixed Company read worse than the junk card in the starter (16.5); Mixed Company's cause is
   not found.
3. The greedy player loses bosses the every-card player wins (16.3): a pilot fault for A2.
4. Look Over There! may read far stronger than the next find at A3 (16.5).
5. Skip the Intro, Never Seen Anything Like It and Last to Leave's bet of two heads are not simulated.
