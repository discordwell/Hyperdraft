# The box: beast's mechanic, draft-2 (round 4)

Stage T3 (mechanic) of *Everybody Back In* (id `beast`), round 4, draft-2, 2026-12-12. One draft, written blind, from
the owner's words of 2026-12-12 (LN170 to LN180, LN187) and the research done again for them
(`docs/yard/beast/research/depth.md`, `threshold.md`, `waiting.md`, `counts.md`, `capture.md`;
`docs/yard/research/reference-mechanic-share.md`). It replaces round 3's mechanic, beast v0.5
(`synthesis.md` beside this file). Section 16 says what it carries from v0.5, what it drops, and why.

Every number of a card, a thing or a rule here is a draft number, set so the simulation's players spread. No
target's number is written here; targets live in `yard/harness/targets.ts`.

The simulation is a throwaway model of this page, not the game. It is in the seat's scratch folder,
`yard-trunk-lanes/beast/scratch/T3/r4/p0/draft-2/` beside the trunk's checkout: `sim.py` (the rules, the players,
every reading), `trace.py` (one fight play by play), `runall.sh` (every reading for one seed pool, run under the
worker lock with `node lease.mjs 1 sh runall.sh dev 20`), and the results in `out-dev/` and `out-confirm/`.

## On one page

- **What is scarce in a turn.** Room in the box. Every card the Beast plays is loud and drives things toward their
  nerve, whatever reaches its nerve runs into his box at once, and when he presses play the box holds only what its
  bars can take. Every loud card played after a thing is in pushes it harder.
- **The turn.** He draws half his deck. Nothing costs energy. Each card does its act (scare one thing, put up bars,
  guard him, raise Hype) and is **Loud** by a number: that much Fright on everything not yet shut in. A thing
  whose Fright reaches its **nerve** runs into the open box on the spot. He presses play: if the bars hold
  everything in the box, the door shuts on it, one cell, out of the fight. If not, the box **bursts**.
- **Nothing waits in the box.** Every press shuts the door or bursts it. No thing sits behind an open door skipping
  its moves (LN179). A loose thing acts every turn, and one he has frightened past half its nerve is **Cornered**:
  it bites harder every turn it stays loose (LN180).
- **Three counts in a fight that are his to grow**, each read by many cards: **Fright** on each thing (the scare),
  **bars** on the box (the hold), **Hype** on him (the show, kept as built, LN175). The pot and the days on the door
  are gone from the fight (LN173, LN171, LN174): one count done whole reads deeper than five done thin (LN189).
- **The core mechanics by their parts** (LN177, LN189, section 3). The scare and the box are one core mechanic with
  two halves, each with makers of several shapes, a multiplier, converters, a protector and cash-ins. Hype is the
  second core mechanic. Loud is the price every ordinary card pays, as Exhaust is the Ironclad's.
- **Three routes, each arranged** (section 7): **the stampede** (Spooked things: one run-in sets the rest off, and
  Spooked things push half), **the show** (Hype: one aimed card does a turn's Fright), **the build** (bars kept
  between cells and doubled, then shaken at the room). Read alone, with partners and among random cards, each
  scaler needs its partners.
- **The risk module: dares**, carried from v0.5 and made clock-free: a dare bets on the next cell's size.
- **Growth systems that multiply** (section 6): the deck, Ruth's pages, trophies, the block.
- **The run** is the Site's plan of v0.5, written in the map's terms as the core now holds them (section 10.6).
- **What the simulation says** (section 14; 20 dev seeds, confirm seeds in brackets). With the starter at Act 1's
  size the random player wins 15.0% (9.4%) of fights, the player who plays every card 51.9% (38.8%), the one-ply
  greedy player 62.5% (61.9%), the searching player 100% (100%) and 8 (7) acts of 10 with health carried. At Act 2's
  size each route deck of seventeen wins every fight and every boss of 20 on both pools, where the plain deck of
  seventeen wins 95.6% (91.2%) and 15 (12) bosses. The safest slow line loses 35.2 (33.4) health in a won fight
  against the search's 14.8 (16.0) and wins no boss. No fight in any reading ran to the cap.

## 1. What is scarce, in one sentence

What is scarce in a turn is room in the box: every card the Beast plays is loud and drives things toward their nerve,
whatever reaches its nerve runs into the box at once, and when he presses play the box holds only what its bars can
take.

The reference game's turn spends energy on cards against shown intents. Here nothing is spent. A card's price is
its noise, paid by the room: it brings the things he is not aiming at nearer their nerve, and it pushes harder on
the things already in the box. So the turn is an order and a stop: put the bars up, get the right things in, then
stop being loud. The Beast cannot do anything quietly, and the old things dread him because he is having the best
night of his life (story 5.5). His whole skill is making sure the only place to run is the box, and that the box
holds when they get there.

## 2. The rules, as a player reads them

### 2.1 A thing

- **Nerve** is how much Fright a thing takes before it runs. It is drawn as a bar that Fright fills (`Words.health`:
  "nerve"). Fright does not fall in a fight but by a calm card or a burst (2.6).
- **Weight** is how hard it pushes the bars once it is in the box. It is the thing's class made a number, shown on
  its class mark: Safe things are light, Keter things heavy. Class is how hard a thing is to hold, never how hard it
  hits (story 12).
- **Panic.** Fright does not stop at the nerve. Every point past it is a point more of push. The bar runs past its
  end and shows the panic there, so one bar answers "will it run, and how hard will it push" (research Q-counts-12).
- **Cornered.** A loose thing frightened to half its nerve or more is cornered. At the end of each of its turns its
  hits grow by its bite: Safe 1, Euclid 1, Keter 2, at Act 1's size, growing with the act's hits. It keeps what it
  has grown while it stays loose. The intent shows the hit with the bite in it, and the thing carries a chip,
  "Cornered +4". A frightened thing still bites, and a cornered one bites harder the longer it is left (story 12).
- **Spooked** (a status cards put on it). While it is loose, every Loud number frightens it twice over. With Everybody Back In down
  (section 7.1), a Spooked thing in the box pushes with half its weight.

### 2.2 The hand

He draws **half his deck** each turn, the bigger half first, and never fewer than five: the starter's ten as five and
five, seventeen as nine and eight. There is no energy: he plays any card in hand, in any order, on any thing it
names. A card not played goes to the discard pile as the turn ends. **A card played stays out until the turn ends**
(`Tuning.playedStaysOut`), so no card is played twice in a turn. **A card that draws adds to this turn and takes
nothing from the next**: the next hand is half the deck again. So every card he owns comes round every two turns,
whatever the deck's size, and a card found never makes another come round less often (LN77). Each card that draws
brings cards round sooner, and two more than one (L26, 14.7).

The first hand of a fight holds a quiet Block card when the deck has one (carried from v0.5).

### 2.3 Loud: the price every card pays

Each card shows a speaker and a number, its **Loud**. When the card has done its act, every thing not yet shut in
takes that much Fright: the loose things and the things in the box alike. Quiet cards (Loud 0) say "quiet". A card's
own target takes its Loud as well.

So noise does two things at once. It brings everyone nearer their nerve, which is how a crowd gets frightened
together. And it reaches what is already in the box, where every point past the nerve is push. The last scare is the
one that counts: after a thing is in, every loud card costs bars.

### 2.4 The box and its bars

One box stands open in every fight: a frame and a few thick bars, the story's cage. **Bars** are its number. Cards
put bars up. Bars stay up until a door shuts.

**A thing runs in the moment its Fright reaches its nerve**, after the card that did it. It is in the box: no card can
aim at it, and it hears every loud card after. Things in the box push with their weight and their panic, summed:
the box's **push**. The box's plate shows the bars over the push, the whole turn long, and the play control says what
the press will do ("End turn: shut the door on two", or "End turn: the box will burst").

### 2.5 The press

The end-turn control is the play triangle. It says **End turn** (LN17, LN24). Pressing it:

1. **Hold or burst.** If the bars are at least the push, **the door shuts**: everything in the box is caged, one cell,
   out of the fight for his block. **The cell takes every bar**: a new box stands at once, with none. If the box is
   empty, nothing happens and the bars stay up.
2. If the bars are short of the push, **the box bursts**. The bars are gone. Everything in it is loose again, its
   Fright falls to half its nerve, and it is **Riled**: its next hit lands half again as hard. It is cornered at once
   (half its nerve), so it grows from this turn.

There is no setting of the door, and nothing is held. Every press ends what is in the box, one way or the other.

### 2.6 The answer to a thing frightened past its nerve (LN152 to LN154)

Every deck holds it from the first fight. **Duck**, a starter card, calms the box: everything in it falls back to its
nerve, and its panic is gone. Its quiet Block is the starter's guard. The box's plate shows the push with and without
the panic, so a player sees what a calm buys. Two pool cards calm too (Hold Still, Reaction Shot), and Indoor Voice
and Earplugs keep the noise off the box (7.4).

No state undoes the player's work every turn. A burst costs the bars and half the Fright, once, and the next press is
the player's again: the things it let out need frightening anew, so nothing runs straight back into an empty box.
Bars that stand when nothing is in the box are never taken. The simulation's every reading ran no fight to its cap
(section 14.8).

### 2.7 The things' turn

Every loose thing acts on the intent it showed, with its Cornered bite, Riled or Starstruck as they stand. Then each
loose thing at half its nerve or more grows its bite. Nothing is in the box during their turn: the press emptied it.

### 2.8 The end of a fight

The fight is won when the last thing is shut in: the room is clear when no thing stands loose or in the box. The fight
is lost when his health is gone; health carries from fight to fight. There is no second way through (`secondWay`
false). A fight is passed by caging every thing in it, and caging pays nothing more for being slow (L76).

### 2.9 Every count on the screen, and what it does for him (LN172)

| Count | Where it is drawn | What raises it | What it does for him | Why he wants it higher |
|---|---|---|---|---|
| Health | his plate | rests, a few cards and trophies | he loses at 0 | it is the run |
| Block | his plate | quiet guard cards | takes hits this turn; gone at his next turn | a hit he does not take |
| **Hype** | his plate, by the play triangle | Hype cards; cells, under The Crowd Goes Wild | named cards turn it into Fright, bars or Block | every Hype card's number grows with it |
| **Fright** (over nerve) | each thing's bar | every loud card, every scare | at its nerve the thing runs into the box | it is how anything gets caught |
| Panic | the same bar, past its end | noise after the nerve | adds to the box's push | he does not: it is the cost of noise after the run-in |
| Weight | the thing's class mark | nothing; Spooked halves it under Everybody Back In | what the bars must hold | lower is better; it is the thing's own |
| **Bars** over **push** | the box's plate | bar cards | the door shuts if bars cover the push | it is what lets the door shut |
| Intent | over each thing | its pattern, Cornered, Riled | what lands next | he wants it lower: Block, Starstruck, a cage |
| Cornered | a chip on the thing, and in its intent | a loose thing past half its nerve, each turn | nothing: it is the price of a slow scare | he wants it never to start |

Nine kinds, against 17 to 24 in v0.5 (research counts.md section 1) and 7 to 13 in the references. Spooked,
Starstruck, Riled and Hiding are statuses with a chip and a hover. The first fight's opening lines teach the three
this game turns on, as the reference's first fight teaches energy, Block and intent: **bars over push**, **a thing's
nerve**, and **Loud** (research Q-counts-3). Everything else is a hover.

## 3. The core mechanics, by their parts (LN176, LN177, LN189)

Two core mechanics, as a reference character keeps one or two. Their parts are named by the research's roles
(depth.md section 8): makes, scales, converts, protects, cashes in, and the trophies that change how each plays.

### 3.1 The cage: Fright in, bars to hold it

One mechanic with two halves, each with its own way in (threshold.md: two bars on one thing ask two decisions when
each has its own way in): Fright says who is ready, bars say how many the box can take.

**Fright**, made in every shape the references use:

| Shape | Cards (draft) |
|---|---|
| Once, aimed | Surprise!, Found You!, Jump Scare, Selfie, Creepy Mask |
| Spread | every card's Loud; Lights Out; Hello, Everybody!; Bump in the Night (quiet: every loose thing 3) |
| Every turn | Scary Movie Night (a power: every loose thing 2 at each turn's start) |
| From another act | Rattle the Cage (from bars); Peer Pressure (from the push in the box); The Unboxing and Megaphone (from Hype) |
| On a run-in | Everybody Back In (each one that runs in frightens every Spooked thing by a third of its nerve) |

- **Multiplier.** Double Take (double one thing's Fright). Spooked doubles every Loud on a thing.
- **Converters.** Too Scared to Swing (a thing at half its nerve or more loses its next move: Fright into
  defence), Reaction Shot (the panic in the box becomes Hype, and the box is calmed).
- **Protects.** Duck (starter), Hold Still: calm the box. Indoor Voice and Earplugs (trophies).
- **Cash-in.** The run-in itself, and Last One In (a thing at half its nerve or more runs in now).

**Bars**:

| Shape | Cards (draft) |
|---|---|
| Once | Put Up Bars, Steel Bars, Lean on It, Lean In Hard, Room for One More, Last to Leave, I Bet I Can |
| Every turn | Reinforce (a power: bars 3 at each turn's start) |
| From another act | Wall of Sound (twice the Loud played this turn), Crowd Barrier (twice his Hype), Squeeze In (the push in the box; used up), Mixed Company (5 for each class in the box) |

- **Multiplier.** Double Up (double the bars).
- **Converters.** Rattle the Cage (every loose thing takes half his bars as Fright; the bars stay), Behind Bars
  (Block equal to half his bars).
- **Protects.** Scaffolding (a power: a shut door takes only the bars it needs; the rest stay), Squeeze In.
- **Cash-in.** The press. A Hundred Days (shut the door now, mid-turn, if the bars hold; a new box stands; used up).

**The price ordinary cards pay.** Loud is on 20 of the pool's 44 kinds and on 2 of the starter's 4. Each loud card
feeds every reader of noise (Wall of Sound, Spooked, the stampede's chain) as Exhaust's bearers feed Feel No Pain, and
each pushes on the box after the run-in, which is the order every turn asks.

**Trophies that change how it plays** (Q-depth-6): Indoor Voice (cards of Loud 1 are quiet: aimed makers beat spread
ones), The Bullhorn (his first loud card each turn is Loud 3 more: spread beats aimed), Earplugs (noise does not reach
the box: no panic from noise, so he can be loud after the run-in), The Padded Box (the first burst each fight holds
instead, and its bars go), The Old Padlock (the first door each fight takes no bars), Spare Parts (a burst leaves half
the bars), Party Popper (every thing starts each fight Spooked), The Stick of Chalk (a door shut on two or more
frightens every loose thing 3).

### 3.2 The show: Hype

Kept as the owner understood it (LN175): one way up, no way down in a fight, named cards that turn it into numbers
the screen already shows (counts.md: the shape of the reference's Strength).

| Part | Cards and trophies (draft) |
|---|---|
| Makes, once | Turn It Up (+3), Hype Man (+5, Loud 3), Wait For It (+2, Block 4) |
| Makes, every turn | Live Stream (a power: +1 at each turn's start) |
| Makes, from another act | The Crowd Goes Wild (a power: +1 for each thing a door shuts on), Reaction Shot (+ the panic in the box) |
| Multiplier | Go Viral (double his Hype; used up) |
| Converters | Crowd Barrier (bars twice his Hype), Merch Table (Block equal to his Hype) |
| Cashes in | Megaphone (a power: every aimed card frightens its target by his Hype too), The Unboxing (frighten one thing 3 for each Hype) |
| Trophies | The Biscuit Tin (start each fight with Hype 3), Ring Light (+1 Hype each time a door shuts), Applause Sign (the first Hype each turn is one more) |

### 3.3 The pool it is written for, and the share (LN177, LN189)

The draft pool is **48 card kinds**: the starter's 4 and 44 to find (section 4), and 15 trophies. At 48 kinds the
share note's floors (reference-mechanic-share.md section 8) ask, for each core mechanic, at least 5 cards strict and
6 wide, at least 3 trophies acting and 1 own that makes or pays it; for both together 8 strict and 12 wide.

| Core mechanic | Strict (make or pay), of 48 | Wide (bears Loud, or plainly stronger with it) | Trophies acting |
|---|---|---|---|
| The cage (Fright and bars) | 39 (81%) | 44 (92%): the five loud Hype cards bear it | 10 |
| The show (Hype) | 11 (23%) | 11 (23%) | 3 |

The cage's share is the Defect's and the Watcher's kind (one mechanic is the class's whole game), not the Silent's:
the game is about caging. The reason for each count is its parts, not the share: several makers of different shapes,
one multiplier, a converter each way, a cash-in, and trophies that change which maker is best. A3 counts the pool it
writes against the same floors.

## 4. The cards

Names send up a challenge-video format or are the Beast's own words (LN10, LN12 (1)); none names a real video,
product or brand. Names are A3's to check against `belongs/` and the SCP Wiki's titles; the ones carried from v0.5
passed both. Draft numbers, at Act 1's tier. "Used up" leaves the deck for the fight. A power stays down for the fight.

**The starter** (10 cards, weak basic scares and guards any deck could hold, LN77):

| Card | Format | Does | Loud |
|---|---|---|---|
| Surprise! ×4 | the host's jump at the camera | Frighten one thing 5 | 1 |
| Put Up Bars ×3 | the build before the challenge | Bars 6 | quiet |
| Duck ×2 | | Block 5. Calm the box | quiet |
| Hello, Everybody! | the host's opening shout | nothing but the noise | 4 |

**The pool** (44 kinds). A scaler, a card whose number grows with a count the fight keeps, is in bold, with what it
reads (`scales`, LN14).

| Group | Card | Format | Does | Loud |
|---|---|---|---|---|
| Plain | Found You! | hide and seek | Frighten one thing 9; it finds a hider | 2 |
| Plain | Steel Bars | the cheap against the dear | Bars 10 | quiet |
| Plain | Take Cover | | Block 9 | quiet |
| Plain | Read Me the Rules | the rules, read to camera | Draw 2 | quiet |
| Plain | Lights Out | hide and seek at scale | nothing but the noise | 5 |
| Plain | Lean on It | his back against the door | Block 5, bars 4 | quiet |
| Plain | Jump Scare | | Frighten one thing 12 | 3 |
| Plain | Hold Still | last to move | Calm the box. Bars 4 | quiet |
| Plain | Last One In | last to leave | A thing at half its nerve or more runs in now | 1 |
| Plain | A Hundred Days | a hundred days in a box | Shut the door now if the bars hold; a new box stands. Used up | quiet |
| The scare | Bump in the Night | | Frighten every loose thing 3 | quiet |
| The scare | Scary Movie Night | the all-night marathon | Power: at each turn's start, every loose thing takes 2 | 1 |
| The scare | Double Take | | Double one thing's Fright | 1 |
| The scare | Too Scared to Swing | | A thing at half its nerve or more loses its next move | quiet |
| The stampede | **Everybody Back In** (Spooked things) | his own shout | Power: each thing that runs in frightens every Spooked thing by a third of its nerve; a Spooked thing in the box pushes half | 1 |
| The stampede | **Wall of Sound** (Loud this turn) | | Bars twice the Loud played this turn | quiet |
| The stampede | Air Horn | | Every loose thing is Spooked | 2 |
| The stampede | Creepy Mask | the costume reveal | Frighten one thing 4; it is Spooked | 1 |
| The stampede | Squeeze In | how many fit in one cell | Bars equal to the push in the box. Used up | quiet |
| The stampede | **Peer Pressure** (push in the box) | | Frighten one thing by half the push in the box | quiet |
| The stampede | Head Count | counting very high | Draw a card for each thing in the box, at most 3 | quiet |
| The stampede | Room for One More | one more contestant | Bars 5; frighten one thing 4 | 1 |
| The show | Turn It Up | the host getting louder | Hype +3 | 1 |
| The show | Hype Man | the friend who shouts | Hype +5 | 3 |
| The show | Wait For It | the pause before the reveal | Hype +2, Block 4 | quiet |
| The show | Live Stream | going live | Power: Hype +1 at each turn's start | 1 |
| The show | Go Viral | | Double his Hype. Used up | 1 |
| The show | The Crowd Goes Wild | | Power: Hype +1 for each thing a door shuts on | 1 |
| The show | **Megaphone** (Hype) | the host who cannot be quiet | Power: each card he aims at a thing frightens it by his Hype too | 1 |
| The show | **The Unboxing** (Hype) | the reveal | Frighten one thing 3 for each Hype | 1 |
| The show | **Crowd Barrier** (Hype) | the crowd at the rope | Bars twice his Hype | 1 |
| The show | Merch Table | the merch drop | Block equal to his Hype | quiet |
| The show | Reaction Shot | the reaction video | Hype + the panic in the box; then calm it | quiet |
| The build | **Rattle the Cage** (bars) | | Every loose thing takes half his bars as Fright; the bars stay | quiet |
| The build | **Double Up** (bars) | double or nothing | Double the bars | quiet |
| The build | Scaffolding | the build montage | Power: bars 4; a shut door takes only the bars it needs | quiet |
| The build | Reinforce | | Power: bars 3 at each turn's start | quiet |
| The build | Lean In Hard | | Bars 7, Block 3 | quiet |
| The build | Behind Bars | | Block equal to half his bars | quiet |
| Variety | Mixed Company | ages in a row | Bars 5 for each different class in the box | quiet |
| Variety | Never Seen Anything Like It | the variety prize | Frighten one thing 4 for each different status on it | 1 |
| Variety | Selfie | the fan photo | Frighten one thing 4; it is Starstruck (hits a quarter softer) for two turns | quiet |
| Dares | Last to Leave | last to leave wins | Bars 10. Dare: the next door holds one or more | quiet |
| Dares | I Bet I Can | "I bet I can" | Bars 8. Dare: the next door holds two or more | 4 |

A card's tier (Ruth's page) raises its first number by about a half; a power's tier raises its number a turn.

## 5. The risk module: dares

The challenge video's own bet, carried from v0.5 (unfaulted) with one change for L75.

- **A dare card** is a strong card with a bet: "the next door I shut holds two or more".
- **Judged at the next shut**, or at a burst, never on an announced turn: v0.5 judged at the end of the next turn,
  which is a rule on an announced turn under L75. A burst before the next shut loses it.
- **Won:** prize money by the bet's size. **Lost:** a forfeit, 7 health, lands at the next turn's start as a hit
  from the dare. A dare still open as the room clears is judged by the last door.
- **Leaning in costs more.** Each dare open when another is taken raises its forfeit by 3. Nothing refuses a dare.
- **Trophies that lean in** (B1.4): Stunt Mat (the first forfeit each fight costs nothing), Double or Nothing (a won
  dare pays twice), Crowd Pleaser (each open dare frightens every loose thing 1 at each turn's start).
- **L62 by structure.** Its state is its own: the open dares and the forfeits owed. It reads the box's public `shut`
  and `burst` events (their head counts) as the risk module hears them. Its bill is a hit through the chassis and
  its pay is prize money. A dare card's bars are the box's operation; the dare fires only the bet.

## 6. Growth systems that multiply (L9)

| System | What grows | Where it is made | How it multiplies the others |
|---|---|---|---|
| **The deck** | cards of each route, and the hand with it (half the deck) | rewards after fights; Nan's stock | brings every scaler and partner round every two turns at any size |
| **Ruth's pages** | a card's better face (the chassis's tier) | a Rest room's study (story 6.4) | raises a maker's number, which a multiplier then doubles: a raised Steel Bars under Double Up |
| **Trophies** | relics | Hard rooms, Stores, boss rooms, Nan's three | change which maker is best, or lift a limit of the box (7.4) |
| **The block** | cells, each with its head count | each won fight (`run.close`) | pays prize money by the square of each cell's head count, which Nan turns into cards and trophies |

**Worked.** A raised Put Up Bars (9 bars) and a Steel Bars put up 19, and Double Up makes 38. The moth's door, the
fight's first, takes none under The Old Padlock: 38 stay. Rattle the Cage frightens every loose thing 19. From then on
Scaffolding keeps what each door does not need, so the next Double Up starts from what is left. The deck gave the
cards, Ruth the raised face, a Hard room the trophy, and the block's prize money bought Scaffolding at Nan's.

## 7. Archetypes and their routes (L25, LN13, P1)

Each route has a scaler that reads a count the fight keeps, and partners the player arranges to feed it. Section
14.4 reads each scaler three ways, and 14.3 reads each route's deck beside the plain deck of its size. A scaler with
partners reads well above itself alone and above itself among random cards; partners without the scalers read low.
Each keeps a steep cost of its own (P1).

### 7.1 The stampede: Spooked things

- **Scalers.** Everybody Back In (reads Spooked things: each run-in frightens them, and they push half in the box);
  Wall of Sound (reads the Loud played this turn); Peer Pressure (reads the push in the box).
- **Partners.** Air Horn and Creepy Mask (make Spooked things), Lights Out (noise), Squeeze In.
- **What the player arranges.** Spook the room first, put a few loud cards down so the things come near their nerve
  together, then one run-in sets the rest off, and Wall of Sound turns the turn's noise into the bars that hold them.
- **Where it breaks.** The whole room in one turn, one cell, and with Spooked things pushing half the bars a Keter
  needs fall by half: the count reads a crowd and a boss alike, which v0.5's crowd cards never did (its 7.4).
- **Its cost.** Everything is frightened at once, so whatever is not caught that turn is cornered at once. A burst
  lets out a crowd, Riled.

### 7.2 The show: Hype

- **Scalers.** Megaphone, The Unboxing, Crowd Barrier (each reads his Hype).
- **Partners.** Turn It Up, Hype Man, Live Stream, Go Viral.
- **Arranged.** Hype first, then the readers. A power on the first turn pays every turn after.
- **Where it breaks.** One aimed card frightens a boss by a turn's worth, and Crowd Barrier puts up the bars to hold
  it.
- **Its cost.** Hype cards do nothing to the room themselves, and Hype Man is loud. A Hype turn is a turn the
  room hits him.

### 7.3 The build: bars

- **Scalers.** Rattle the Cage and Double Up (each reads his bars).
- **Partners.** Scaffolding (bars no longer go with a cell), Reinforce, Lean In Hard, Steel Bars.
- **Arranged.** Without Scaffolding every cell takes every bar, so the bars never pile up past one cell's worth. With
  it, what a cell does not need stays, Double Up doubles it, and Rattle the Cage shakes it at every loose thing.
- **Where it breaks.** Bars past any push, and the room frightened by its own cage each turn.
- **Its cost.** Its cards are quiet and slow to start, and Rattle the Cage spends nothing, so the first cycle is all
  build while the room hits him. Behind Bars turns the bars into Block too; it pays twice (LN141) and is not a
  partner of the route's reading.

### 7.4 Trophies (L21, B1.4, L28)

- **Lift a limit, keeping a price** (L21): *Earplugs* (noise does not reach the box, so he can be loud after the
  run-in; Wall of Sound still counts the noise), *The Padded Box* (the first burst each fight holds instead, and every
  bar goes), *The Old Padlock* (the first door each fight takes no bars: Scaffolding's lift, once a fight), *Spare
  Parts* (a burst leaves half the bars).
- **Change which maker is best**: *Indoor Voice*, *The Bullhorn*, *Party Popper*, *The Stick of Chalk*.
- **The show**: *The Biscuit Tin*, *Ring Light*, *Applause Sign*.
- **Risk** (B1.4): *Stunt Mat*, *Double or Nothing*, *Crowd Pleaser*.
- **Variety** (L28): *Mixed Bag*: a cell of two classes or more pays double at home. Trophies push one count; this,
  Mixed Company and Never Seen Anything Like It pay for mixing.
- **Nan's three things** (story 6.4; LN125's first choice) are Party Popper, The Biscuit Tin and The Old Padlock:
  one lean for each route.

### 7.5 Buffs and debuffs, each applied and read (L27)

| Status | On | What it does | Applied by | Read by |
|---|---|---|---|---|
| Spooked | a thing | Loud frightens it twice; with Everybody Back In, it pushes half in the box | Air Horn, Creepy Mask, Party Popper | Everybody Back In, Never Seen Anything Like It |
| Starstruck | a thing | hits a quarter softer, two turns | Selfie | Never Seen Anything Like It |
| Cornered | a thing | its hits grow each turn it stays loose past half its nerve | the rule | Never Seen Anything Like It, Too Scared to Swing (half its nerve) |
| Riled | a thing | next hit half again | a burst | Never Seen Anything Like It |
| Hiding | a thing | its intent shows a question mark | the hiders (8) | Found You!, any aimed card |
| Hype | the Beast | read by the show's cards | 3.2 | 3.2 |
| Netted | the Beast | the guards' net: his next quiet card is Loud 2 | a guard's move (A4) | none |

### 7.6 Snowballing (L133)

The fight's own snowball is the box: once a crowd is near its nerve, one run-in frightens the next (under Everybody
Back In), a cell's Hype pays the next scare (under The Crowd Goes Wild), and the room thins. The run's is the block:
big cells pay the square of their heads in prize money.

## 8. Hidden intent, and the answer to it (B5.23)

Only hiders hide: the things whose page says so (the coat rack among the coats, the typewriters, the thing behind
every warning; story 12). A hider shows a question mark and a **Hiding** chip. The answer is on the screen and is the
player's choice: **any card he aims at it finds it**, and its intent shows from then on (carried from v0.5). Loud
alone does not find it. SCP-3125's hiding is the same rule kept every turn (10.4): it is found again each turn a card
is aimed at it.

## 9. The example fight, turn by turn

Act 1's Hard fight in the Hall Monitor's room, as the simulation's searching player plays it
(`python3 -B trace.py "<deck>" monitor,guard,moth 1000024 1` in the seat's scratch; `example-monitor.txt`). The Beast
has 70 health and the starter with three finds, Air Horn, Everybody Back In and Steel Bars: thirteen cards, so hands
of seven and six.

| | Nerve | Weight, class | Intents, in turn |
|---|---|---|---|
| The Hall Monitor | 34 | 21, Keter (bites 2) | hits 11, 6, 14 |
| A night guard | 14 | 8, Euclid (bites 1) | hits 6, 9 |
| A hall moth | 8 | 6, Safe (bites 1) | hits 4, 6 |

**Turn 1.** Hand: Hello, Everybody!, Surprise! ×3, Put Up Bars, Duck, Everybody Back In. Shown: the Monitor hits 11,
the guard 6, the moth 4.

- Hello, Everybody! (everyone at 4). Surprise! on the guard (10; the others 5). Everybody Back In goes down (its
  noise: 6, 11, 6). Surprise! on the Monitor (12; the guard 12, the moth 7). Put Up Bars: bars 6, quiet.
- Surprise! on the Monitor again: 18, and its noise takes the moth to 8, its nerve. **The moth runs in.** It pushes 6
  against 6 bars. Nothing is Spooked, so Everybody Back In does nothing yet.
- Duck: Block 5. **The order is the turn**: every loud card went down before the moth ran in, and only quiet ones
  after. Hello, Everybody! went first: played after the moth was in, its 4 would have been 4 points of panic, a push
  of 10 against 6 bars, and a burst.
- Press: the door shuts on the moth. The cell takes the 6 bars. The Monitor hits 11 and the guard 6 into Block 5:
  health 58. The Monitor (18 of 34) and the guard (13 of 14) are past half their nerve: cornered, +2 and +1.

**Turn 2.** Hand: Duck, Surprise!, Put Up Bars ×2, Air Horn, Steel Bars. Shown: the Monitor hits 8 (6 and its
bite), the guard 10.

- Steel Bars first: bars 10, quiet.
- **Air Horn**: both are Spooked, and its Loud 2 lands twice on each. The guard reaches 17 and runs in. Everybody Back
  In: its run-in frightens every Spooked thing by a third of its nerve, 4, so the Monitor is at 26. The guard is
  Spooked and pushes with half its weight, 4, and 3 of panic: 7 against 10.
- Surprise! on the Monitor: 33 of 34. Its noise is a point more of panic on the guard: push 8.
- Duck: the guard is calmed to its nerve, push 4, Block 5.
- The Monitor stands at 33 of 34, and no loud card is left in his hand. **Two Put Up Bars stay in hand**: a cell takes
  every bar, so bars put up now would go with the guard for nothing.
- Press: the door shuts on the guard. The Monitor hits 8 into Block 5: health 55. Its bite grows to +4.

**Turn 3.** Hand: Surprise! ×2, Put Up Bars ×2, Duck, Air Horn. Shown: the Monitor hits 18.

- Surprise! on the Monitor: 40 of 34. It runs in six past its nerve: half its weight, 11, and 6 of panic, push 17.
- Duck: calmed to its nerve, push 11. Put Up Bars twice: bars 12.
- **The other Surprise! and Air Horn stay in hand**: each would be panic on the Monitor in the box.
- Press: 12 bars against 11. The door shuts. The room is clear. Won on turn 3 at 55 of 70, three cells of one.

What each turn asked: on turn 1, the order (every loud card before the run-in, the quiet ones after);
on turn 2, the order again (bars, then the Spooked chain, then the calm) and which bars not to waste on a small cell;
on turn 3, the calm before the bars, and two loud cards kept back.

## 10. The world around the box

### 10.1 The built things of a fight (story 12)

| Thing | Its place in the mechanic |
|---|---|
| **a cage** | The box: one stands open in every fight, with its bars. Its door shuts at every press that it holds; what is behind it is out of the fight and goes to a cell on his block |
| **a chalk mark** | A mark on each cell's door at home, one for each thing in it (the story's chalk). It is the cell's record, and no rule reads it. *The Stick of Chalk* draws it in a fight |
| **a door** | The press: it shuts, or the box bursts. The Hall Monitor keeps it shut for a turn (an enemy's word to the box: things at their nerve wait outside and run in together at the press, so no chain runs that turn). The Porter opens it (his After You, shown as his intent: at the next press what the box holds walks out) |
| **his camera** | Set down on the box while he works (T6's picture). It does nothing: no card is made with it, and it is no resource |
| **a net** | How the Site's people cage: Netted on the Beast, and a guard's *Cut the Bars* takes bars off the box |
| **a shelter door** | Marked, never fought (A4) |

### 10.2 What is made from what

| Made | From |
|---|---|
| A cell | A shut box and everyone in it |
| Prize money | The block pays as a fight closes: the square of each new cell's head count. A won dare pays. Pockets and drains, as the story has them |
| A trophy | Hard rooms, Stores, boss rooms |
| A card's better face | Ruth reading its page at a Rest room: the chassis's tier |
| Nan's stock | Prize money, at the tray lift's hatch |
| Nan's three things | One trophy for each route (7.4) |

### 10.3 Between fights (B5.14-office)

The box sells nothing between fights and has no `hub`. The scarce services are the story's: a Rest room (sleep, or
Ruth reads a card its page: one or the other, LN125's `either` stop) and a Shop room (Nan's hatch). Each is a stop on
the plan, taken at the cost of another stop, timed by the route (10.6). The block is run state: its cells, each with
its kinds and head count. The run line carries it ("cells 9, the biggest of four", `run.carried`). Nothing the Beast
shuts comes out of the block.

### 10.4 The bosses, as the rules hold them

Directions for A4.

- **The Counting Man** (Act 1, Keter). A big nerve and a weight no starter's bars hold in one turn. His ramp is the
  rule's own: cornered from half his nerve, he bites harder every turn he is left. Caught by bars built over two turns
  and one big scare, by Hype turned into bars, by a Spooked chain, or by bars kept and doubled.
- **The Director** (Act 2, Safe). The bravest thing in the game: the highest nerve for her class. Her guards cut
  bars, and while a guard stands she cannot be Spooked (her people are with her). The book's rule holds her once
  her guards are in.
- **SCP-3125** (Act 3; LN196 to LN198). Nobody who sees it remembers it. It hides (8), and it is found again only on
  a turn a card is aimed at it. At the start of each turn it was not aimed at, it forgets him: half the Fright on it
  is gone. So it cannot be waited out or scared slowly: it asks a big turn, and a turn spent elsewhere costs. It is
  fought and caged as any thing. The video that ends it is the ending's, after the fight, and is no move in it.
- **The Porter.** He has no nerve and is never frightened. His move *After You*, shown a turn ahead, opens the door at
  the next press whatever the bars (an enemy's word to the box): the player waits a turn, or shuts the door mid-turn
  with A Hundred Days. The Hard rooms left behind come in through the gate (story 6.2). He goes through last: when
  nothing else is loose, he walks into the empty box at the press, as his manners make him, and the door shuts on him
  if the bars hold his weight.

### 10.5 What grows from act to act

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A thing's nerve and weight | as section 14.1 writes them | three times | four times |
| Its hits and its bite | as written | a quarter harder | half again |
| Heads in a room | two or three | three or four | four to six, and one for each Hard room walked past at the gate |
| His health | 70 | 70 | 70 |

The number the player's growth must meet is bars in a turn against what one turn's run-ins push. Fright comes with
any cards, since every card is loud; the bars do not come by themselves. A deck entering an act needs its bars a
turn grown as the act's weight has, or a route that gets round weight: Spooked things pushing half, Hype into bars,
or bars kept between cells.

### 10.6 The run on the Site's plan (LN21, LN22, LN33, LN39, LN125)

Carried from v0.5's section 10.6, which the owner did not fault, and written in the map's terms as the core holds
them now (`MapRules`, `yard/packages/core/src/content.ts`; the worked example is
`yard/games/stub-map/content/plan.ts`). A1 writes it in `yard/games/beast/content/`; T4 reads it in the text game;
T7 draws it on the floor's plan.

- **Rows.** `rows: 11`: the story's rows 1 to 11; the stair (the act's boss) stands alone after them.
- **Widths.** `width: [3, 4]`; a `through` row holds one.
- **Kinds.**

| Id | Word on the plan | `does` | Weight | Stands on |
|---|---|---|---|---|
| `fight` | Fight | `{ does: "fight", tier: "normal" }`, `dealt: "entered"`, `caseRows`, `follows` | 10 | any row from the story's 2 |
| `hard` | Hard fight | `{ does: "fight", tier: "elite" }` with its own pool; walked past, it sets its `passed` flag | 16, held to three by `counts` | the story's rows 7 to 9; never two in a row |
| `unknown` | Unknown | `{ does: "fight", tier: "normal", cases: <the act's Unknown rooms> }`, `hidden: true`, `dealt: "entered"` | 5 | any row from the story's 2 |
| `stores` | Stores | `{ does: "prize", relics: 1 }`, taken or left | 2 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `rest` | Rest | `{ does: "either", of: ["rest", "study"] }`: sleep, or Ruth reads a card its page (LN125) | 3 | the story's rows 4, 5, 7 to 9, and the whole Rest row; never two in a row |
| `shop` | Shop | `{ does: "fence" }`: Nan's hatch | 3 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `open` | Fight | its own pool, the act's cold opens | spine | the story's row 1 |
| `middle` | Fight | its own pool of one, the midpoint; `named: true` | spine | the story's row 6 |
| `post` | Fight | its own pool of one, the late scene; `named: true` | spine | the story's row 10 |

- **Spacing.** `through: { 0: "open", 5: "middle", 9: "post" }`; `beforeLast: ["rest"]` (the Rest row under the
  stair, each room an either stop); `from: { unknown: 1, hard: 6, rest: 3, shop: 3, stores: 3 }` (no service before
  the story's row 4; Hard rooms from row 7, LN33); `notTwice: ["hard", "rest", "shop", "stores"]`.
- **Counts** (LN39): `counts: { hard: { least: 3, most: 3, ways: 2 } }`: three Hard rooms on every plan, each reached by
  more than one way, so which to leave for the gate is a choice on every floor.
- **Scenes** by row, `caseRows` and `follows` as the story's 7.1 to 7.3 give them.
- **A harder fight pays more.** A Hard room pays a trophy beside the plain reward, and its cells are bigger (its
  things come in threes), so its square pays more prize money. Walked past, its flag brings its thing to the gate
  (`passed`), and the top bar counts them.

## 11. The contract with the engine (the gate's first part; `docs/yard/harness/X4-contract.md`)

Two modules, apart. `box` has the role defining. `dare` has the role risk and writes none of `box`'s state.

### 11.1 `box`, the defining module

| Member | What it does |
|---|---|
| `role`, `secondWay`, `atZero` | defining; `false`; `"stays"`: a thing at its nerve stays on the board, in the box, until the press removes it |
| `writes` | `box` (the bars, what is in the box, each thing's panic and Spooked, Hype, the powers down); enemies' health (Fright, through core's `loseHp` with the card as its source, LN115); statuses Cornered, Riled, Starstruck (core behaviours: adds to hits, adds to hits for one turn, deals less); the defeated list (caged); the hand (draws) |
| `tuning`, `rules` | the hand (`"half"`); panic (a point of push a point past the nerve); a burst's half nerve and its Riled; Cornered's bite by class; Spooked's double noise and half push; a cell takes every bar. One rule an entry, as section 2 |
| `check` | every enemy has a weight and a class; every card's `mech` operation names an event the box knows; every aimed card carries `aimed`; no card lowers health but as Fright; every power and used-up card says so |
| `init` | an empty box (no bars, no Hype, no power down); the run's trophies; the first hand's quiet Block card (it may order the draw pile) |
| `run` | `init`: an empty block. `close`: the fight's cells to the block; prize money by the square of each head count (`gainGold`). `carried`: "cells 9, the biggest of four" |
| `hub` | none (B5.14-office) |
| `hooks.turnStart` | first the Cornered bite: each loose thing at half its nerve or more, having just acted, grows its Cornered status; then the powers that act at a turn's start (Reinforce, Live Stream, Scary Movie Night) and the run-ins they cause; SCP-3125's forgetting (10.4) |
| `hooks.turnEnd(payload)` | the press: hold or burst; `defeatEnemies(es, cell, "caged")` once a press; a burst's half nerve (core's health set back through the box) and Riled. Events `ran`, `shut` (its number the head count), `burst`, each with `about.foe` |
| a card's word to it | `{ op: "mech", id: "box", ev, n, target? }` (HR-A's `cardOp`): `scare`, `loud`, `bars`, `hype`, `calm`, `spook`, `power`, `aimed`, and the readers `barsByLoud`, `barsByHype`, `barsByPush`, `barsByClasses`, `frightByHype`, `frightByPush`, `frightByBars`, `frightByStatuses`, `double`, `runNow`, `shutNow`. **The run-in happens inside `cardOp.apply`**: after each card's last operation (its `loud`), every loose thing at its nerve runs in, and Everybody Back In's chain runs there too |
| `enemyOp` | `burst` (the Porter's After You: at the next press the door opens whatever the bars, and what is in the box walks out at half its nerve; a door shut mid-turn by A Hundred Days is shut before he reaches it), `cut` (a guard: bars down by n), `shut` (the Hall Monitor: for his next turn the door is shut, so things that reach their nerve wait outside and run in together at the press, before the hold) |
| `endTurn` | one payload, `"press"`: `menu` lists it alone; `name` says what it will do ("End turn: shut the door on two", "End turn: the box will burst"); `problem` none; `search.seeds` the one payload, no `grow` (cards are the chassis's plays, and the search's beam grows the turn's order) |
| `draw` | half his deck by count, the bigger half first, at least the chassis's five (v0.5's, carried) |
| `intentHidden` | a hider no card has been aimed at this fight; SCP-3125, any turn no card has been aimed at it |
| `progress` | things caged over the things the fight writes; a burst takes back no cage, so it never falls |
| `value` | in health, at the leaf: each caged thing worth more than the room it leaves (HR-A's note: above the room that walks in after it); Fright on a loose thing by its share of its nerve; bars as far as they cover what is near its nerve; Hype with a reader in the deck; a Spooked thing; a power down for the turns left |
| `scales` | Everybody Back In: "Spooked things". Wall of Sound: "Loud played this turn". Peer Pressure: "the push in the box". Megaphone, The Unboxing, Crowd Barrier: "your Hype". Rattle the Cage, Double Up: "your bars". Mixed Company: "classes in the box". Never Seen Anything Like It: "statuses on it". Head Count: "things in the box". Every other card: none |
| `cardText`, `tierWord` | the words of every card with a box operation, Loud number included; no tier word |
| `observe`, `narrate`, `tell` | the box (bars over push, what is in it), each thing's nerve, panic and weight; "The moth runs into the box." "The door shuts on two chairs and a guard." "The box bursts." |

### 11.2 `dare`, the risk module

As v0.5's 11.2, with one change: it judges a dare at the next heard `shut` or `burst`, not at the end of the turn after
it is taken (section 5). `writes`: `dare` only. Its bill is a hit on the Beast (`dealHit`, no attacker) and its pay is
prize money (`gainGold`).

### 11.3 The gate's third part (L62), by structure and by test

- **Structure.** `dare` keeps only its own list and is given only its own state. Its `writes` names nothing of
  `box`'s. It never opens, empties or weakens a box, never moves a bar, a Fright or a Hype. A lost dare costs health,
  a won one money, both through the chassis.
- **Test.** `box`'s fight and run state, as JSON, are byte-equal before and after every member of `dare` the engine
  calls, on a fight that takes, wins and loses dares and clears a room with one open; and a planted `dare` that takes
  one bar off the box when it bills is stopped by the engine's L62 comparison (`mechanic.contract`'s probe, X4).

### 11.4 What core lacks

Nothing new, as far as this draft can see. HR-A built every member the box needs (`atZero`, `defeatEnemies` caged,
`cardOp` with its target, `playedStaysOut`, the plan's `about`), and the map has `either` and `counts`. Two things the
next stages ask of the shell, filed by the synthesis if this draft is taken: the box's plate (bars over push, what is
in it) and the nerve bar that runs past its end for panic, each with the pictures the game already has (LN200).

## 12. What it costs to build (the research's engine account, `engine-costs.md` section 3)

| Part | The research's kind | Size |
|---|---|---|
| A thing taken out of a fight without dying | row 1: off the board, caged | S, built (HR-A) |
| A hold that can fail, shown failing | row 2: bars over push, a burst | S, in the module |
| A fight won when every thing is held | row 4: off the board, so the cleared room ends it | S, nothing new |
| A counter on screen | row 7: bars, Hype, Cornered | S |
| A run-level collection | row 6: the block, closed at each won fight | S |
| `box` | the defining module: the press, the run-in inside `cardOp`, Cornered, Spooked, the powers, the readers, `value` | M |
| `dare` | v0.5's module, judged at the next shut | S |
| The client | the box's plate, the panic past the bar, chips | M, T7's |

No slots and no payload of cards (row 5, delve's course, is the copy risk the research names), so the turn search
grows the turn as any card game's and needs no `grow`.

## 13. The copy checks (research section 2.3), each in a line

- **Pokémon's ball and shakes; Palworld's sphere.** No throw and no chance: the box holds by a number shown all turn.
- **Cassette Beasts' recording turn.** No recording; the camera does nothing.
- **Monster Hunter's trap.** Nothing is lured into a set trap; everything frightened enough runs into one box whose
  bars must hold the sum.
- **Luigi's Mansion's tug; Ghostbusters' wrangle and rifts.** No tug, no stream, no rift.
- **Undertale's spare; Shin Megami Tensei's talk.** No mercy meter and no talk; Fright is the only way in.
- **Dredge's shaped hold.** No shapes; the box holds by one number.
- **Lobotomy Corporation's work types and meltdowns.** No work types, no timer on a cell.
- **Library of Ruina's books; Cult of the Lamb's followers.** A caged thing gives nothing in a fight and serves no one.
- **Inscryption's camera.** His camera is no card-maker.
- **Magic's exile-until; Hearthstone's Dormant.** A cage is not held by a card staying in play, and wakes by no count.
- **The board games' seals and outbreaks.** No shared outbreak counter; a burst is one box's, once.
- **Content Warning's views quota.** Hype is no quota and nothing is owed to it.
- **The Cabin in the Woods' release of every cage.** The Porter's After You bursts one box, never the block.
- **Monsters, Inc.'s fear for power.** Fright is not harvested; only Reaction Shot turns panic into Hype, one card.
- **SCP: Secret Laboratory's tickets; Contain and Extract's collect loop.** Neither.
- **A system AI hosting a lethal dungeon as a show (format-38); the share-or-take finale (format-29).** The host is
  the hero and an anomaly, nothing is lethal, and no finale splits a pot.
- **The reference game.** Not energy against intents: there is no energy; the turn's limit is the box's room and the
  noise after the run-in.
- **The yard's games.** The hero wants to cage, which neither earlier hero wanted; the cage is his, made and filled;
  the turn is neither symbols filling a step (Her Mark) nor cards laid in blocks fired in order (delve's course): cards
  are played free, in any order, and the room runs in by its own nerve; the run is on the Site's plan, not the lead
  board.
- **The house SCP game.** Not public tokens racing to a threshold by class (Fright is each thing's own, against its
  own nerve); no shared breach counter; not a duel; class is what a thing takes to hold (its weight).

## 14. The simulation

`sim.py` in the seat's scratch (the head of this page). It plays the rules of section 2 with every number of sections
4 and 14.1. It is a model of this page, not of the engine.

### 14.1 What it plays

- **Eight Act 1 fights, the same for every player**: three moths; two chairs and a guard; two drain hands and a moth;
  two guards; a rat swarm and a moth; the thing with a thousand eyes and a moth (Hard); the Hall Monitor and a guard
  (Hard); the Counting Man and two moths (boss). The Beast has 70 health.
- **Things at Act 1's size**, nerve and weight (v0.5's nerve and strain): a moth 8 and 6, a chair 8 and 5 (Safe); a
  guard 14 and 8, drain hands 10 and 7, a rat swarm 19 and 11 (Euclid); the eyes 29 and 18, the Hall Monitor 34 and
  21, the Counting Man 68 and 38 (Keter). Hits are v0.5's less a fifth, since nothing softens them and Cornered adds;
  the Counting Man's are 6, 8, 4 twice, 14, and his ramp is Cornered.
- **Acts**: six fights in order with health carried, a rest of three tenths, the boss. **Grown fights**: every
  nerve and weight three times and every hit a quarter harder (Act 2's size), four times and half again (Act 3's).
- **Decks.** The starter. The plain deck (the starter and plain finds round and round). A route deck of seventeen: the
  starter, the route's three scalers, two partners, Steel Bars and Take Cover. Of twenty-four: that and the other two
  partners, the scalers again and two Found You!. Four decks of the starter and finds drawn at random from the pool.
- **Players.** *Random*: each card with even odds, in a random order, at a random thing. *Plays everything*: every
  card in the order dealt, each aimed card at the loose thing nearest its nerve: what a first-time person does
  (LN156). *Greedy*: the card that most raises a reading of the state after the press and the things' turn, until none
  does: one ply. *Search*: a beam of 10 over the turn's plays and their order, each line read after the press and the
  things' turn by the leaf of 11.1's `value`. *Slow*: section 14.5. No player reads the draw pile's order.
- **No cap in the rules.** A fight not over by turn 60 is counted lost and reported as run to the cap.
- **Population.** Each reading on 20 dev seeds (the yard's pool: 1,000,000 + 7i + 3), then on 20 confirm seeds
  (2,000,000 + 7i + 3): 160 fights a player a deck, 10 acts. Never the frozen pool. Confirm numbers are in brackets.

### 14.2 The players, with the starter at Act 1's size

| | Random | Plays everything | Greedy | Search |
|---|---|---|---|---|
| Fights won, of 160 | 15.0% (9.4%) | 51.9% (38.8%) | 62.5% (61.9%) | 100% (100%) |
| Bosses won, of 20 | 0 (0) | 1 (2) | 17 (16) | 20 (20) |
| Health lost in a won fight | 45.3 (42.1) | 29.1 (27.3) | 24.5 (23.6) | 14.8 (16.0) |
| Acts cleared with health carried, of 10 | 0 (0) | 0 (0) | 0 (0) | 8 (7) |
| Bursts over the 160 fights | 240 (377) | 409 (456) | 14 (12) | 4 (6) |

- **The players spread.** The search beats the greedy player, and the greedy player beats the one who plays every
  card, by fights, by health and by acts. A first-timer who plays every card wins two fights in five to one in two
  from full health and no act: he loses a first run, and the expert walks Act 1.
- **The turn holds a choice.** In the example (section 9) the search keeps back two cards of six on two turns of
  three, with every card free. The player who plays every card bursts the box 409 (456) times in 160 fights.

### 14.3 Route decks beside the plain deck of their size

The search and the player who plays every card, each deck against the eight fights grown to an act's size: decks of
seventeen at Act 2's, of twenty-four at Act 3's. 160 fights and 20 bosses a deck a player. Fights won, health lost in
a won fight, bosses won; confirm seeds in brackets.

| Deck | Act 2, 17: search | Act 2, 17: plays everything | Act 3, 24: search | Act 3, 24: plays everything |
|---|---|---|---|---|
| The starter (10) | 60.0% (62.5%); 45.0; 0 (0) | 5.6% (3.1%) | 3.1% (5.6%); 64; 0 (0) | 0% (0.6%) |
| Plain | 95.6% (91.2%); 16.0; 15 (12) | 30.0% (28.1%) | 97.5% (99.4%); 7.3; 18 (20) | 66.9% (78.1%) |
| The stampede | 100% (100%); 12.6; 20 (20) | 88.8% (87.5%) | 100% (100%); 15.1; 20 (20) | 86.9% (77.5%) |
| The show | 100% (100%); 14.8; 20 (20) | 37.5% (44.4%) | 99.4% (98.8%); 19.4; 19 (19) | 17.5% (21.9%) |
| The build | 100% (100%); 7.0; 20 (20) | 81.9% (80.6%) | 100% (100%); 6.6; 20 (20) | 65.0% (72.5%) |
| Four random decks, the range (dev) | 80.6% to 100%; 0 to 20 bosses | 8.1% to 77.5% | 82.5% to 98.8%; 1 to 18 bosses | 10.0% to 83.1% |

- **Each route deck beats the plain deck of its size at Act 2's**, on both pools, in fights and in bosses. At Act 3's
  size a plain deck of twenty-four is level with them (v0.5's open case stands): Act 3's things are A4's and A6's to
  size against the deck Act 2 leaves.
- **Random decks spread wide**: a deck that holds a scaler with a partner or two by chance does well, one that holds
  none loses bosses. That is a pool where what is taken matters.
- **Two routes forgive careless play.** The stampede and the build win four fights in five at Act 2's size for the
  player who plays every card, against three in ten for the plain deck. The theory: each one's scaler acts on every
  thing at once (the chain, the rattle) and its quiet partners hold whatever runs in, so the order of play and the aim
  matter little once it is down. It is a route breaking the game once arranged, as the brief asks; whether each still
  asks enough decisions late in a run (LN137) is the open item of the report, for the pool stage to read with the
  owner's measure.

### 14.4 The routes: each scaler alone, with its partners, and among random cards

The routes measure's shape (`routes.line` in `yard/harness/targets.ts`): nerve taken a turn over turns 7 to 9 of a
long room, against the starter's over turns 1 to 3. The long room holds three things and brings one from a queue of
sixty for each caged; his health has no end. Its things are Act 2's or Act 3's size, so no deck empties the room in
a turn. Every arm holds the same two Steel Bars, so bars do not decide it. "Alone": the scalers with plain cards that
feed no count in the partners' places. "Partners only": the partners with the scalers swapped for those plain
cards. "Among random cards": the scalers with as many cards drawn at random from the pool, 60 decks. The search.

| | Act 2's size | Act 3's size |
|---|---|---|
| The starter | 0.56 | 0.48 |
| The plain deck of 17 | 0.97 | 1.05 |
| The stampede: alone / with partners / partners only / among random cards | 1.30 / 2.27 / 1.23 / 1.43 | 1.38 / 2.40 / 0.98 / 1.57 |
| The show: the same | 1.03 / 2.20 / 1.03 / 1.71 | 1.11 / 2.79 / 1.21 / 1.91 |
| The build: the same | 1.63 / 3.31 / 1.39 / 1.86 | 1.58 / 3.76 / 1.51 / 2.10 |

Confirm seeds, the same rows: Act 2's size 0.59, 0.97; the stampede 1.28 / 2.26 / 1.11 / 1.48; the show 1.11 /
2.56 / 1.03 / 1.73; the build 1.60 / 3.05 / 1.47 / 1.91. Act 3's size 0.67, 1.18; 1.23 / 2.48 / 0.84 / 1.60; 1.08 /
2.61 / 1.21 / 1.88; 1.56 / 3.22 / 1.53 / 1.90.

- **Each scaler needs its partners.** With them, each reads 1.7 to 2.5 times itself alone and above itself among
  random cards; the partners alone read near the plain deck. None reaches its height alone or beside any cards.
- **The build reads highest** and its random reading is its highest too (1.86 and 2.10): the pool's random cards often
  hold bars. That is the route on the count the whole mechanic feeds; Scaffolding is what it asks for (7.3).
- **Against `routes.line`** (its number is the target's, in `targets.ts`): the build clears it at both sizes on both
  pools; the show at Act 3's size on both and at Act 2's on the confirm pool only; the stampede reads under it at
  both sizes on both pools. The theory for the stampede: the long room brings in one thing, not yet Spooked, for each
  one caged, so its chain runs through at most the two left standing and Air Horn must come round again for each new
  one; in a room of four to six, Act 3's, the chain is longer. The pool stage reads it at the game's own rooms, and
  Party Popper and Air Horn's reach are the numbers to move.

### 14.5 The safest slow line (LN180)

*Slow* plays every quiet card first (bars, Block, Hype), then a loud or aimed card only while the bars would hold
every thing in the room at once, and never a card it can see bursting the box: bars first, a little Block, and
scaring only when the box can take it, as the owner played v0.5 (LN179).

| | Fights won | Health lost in a won fight | Turns to win | Bosses won, of 20 |
|---|---|---|---|---|
| The starter at Act 1's size: slow | 84.4% (80.6%) | 35.2 (33.4) | 6.04 (5.68) | 0 (0) |
| The starter at Act 1's size: search | 100% (100%) | 14.8 (16.0) | 3.76 (3.76) | 20 (20) |
| The plain deck of 17 at Act 2's size: slow | 77.5% (75.6%) | 31.3 (30.1) | 8.65 (8.63) | 0 (0) |
| The plain deck of 17 at Act 2's size: search | 95.6% (91.2%) | 16.0 (18.0) | 5.77 (5.79) | 15 (12) |

- **What it wins and what it risks.** It wins most ordinary fights and no boss, and it pays twice the search's health
  for each fight it wins, over half again as many turns. Nothing it does stops a thing's move: the loose things hit
  every turn, and those it has frightened past half their nerve hit harder each turn it waits.
- **What pressed it.** The room's hits, every turn, and the Cornered bite on top. There is no state to wait in.
- **Cornered's share** (14.6): without it, the slow line loses about as much (it is the plain hits that cost it), and
  the strong player loses less. Cornered is the boss's ramp and the price of a slow scare more than the slow line's.

### 14.6 Each rule tried the other way

The search on the starter at Act 1's size and on each deck of seventeen at Act 2's size; health lost in a won fight;
bosses of 20; and the fights the player who plays everything wins.

| Arm | Starter, Act 1 | Plain 17, Act 2 | Stampede 17 | Show 17 | Build 17 |
|---|---|---|---|---|---|
| As drafted | 14.8; 20; 51.9% | 16.0; 15; 30.0% | 12.6; 20; 88.8% | 14.8; 20; 37.5% | 7.0; 20; 81.9% |
| No Cornered | 12.1; 20; 59.4% | 11.4; 19; 41.2% | 9.9; 20; 89.4% | 12.8; 20; 50.6% | 6.6; 20; 88.1% |
| Shaken in place of Cornered | 7.3; 20; 67.5% | 7.2; 20; 48.8% | 6.3; 20; 93.1% | 7.6; 20; 70.6% | 4.2; 20; 97.5% |
| Bars stay after a shut | 10.9; 20; 63.1% | 13.4; 17; 39.4% | 12.5; 20; 89.4% | 12.0; 20; 44.4% | 7.0; 20; 81.9% |
| No panic | 14.5; 20; 71.9% | 13.5; 10; 51.9% | 11.9; 20; 98.1% | 13.0; 20; 71.9% | 6.8; 20; 92.5% |
| Spooked pushes whole | 14.8; 20; 51.9% | 16.0; 15; 30.0% | 19.1; 20; 44.4% | 14.8; 20; 37.5% | 7.0; 20; 81.9% |

Dev seeds. The confirm seeds order every arm the same way on the careless player's column (as drafted 38.8%, 28.1%,
87.5%, 44.4%, 80.6%; Shaken 51.9%, 52.5%, 93.8%, 76.2%, 97.5%; no panic 70.0%, 47.5%, 98.1%, 73.8%, 94.4%).

- **Cornered stays.** Without it every deck loses less and the careless player wins more; with v0.5's Shaken in its
  place (a thing past half its nerve hits softer) the careless player wins two thirds of Act 1's fights and the build
  deck 97.5% of Act 2's: frightening became a guard, which is the safety the owner found (LN179).
- **A cell takes every bar.** With bars kept after a shut, the starter loses 10.9 where it loses 14.8, and the careless
  player wins more: bars piled before the scare are a safe store. Taking them makes over-building a waste and gives
  Scaffolding its job.
- **Panic stays.** Without it the careless player wins 71.9% of Act 1's fights: noise after the run-in costs nothing,
  and the order stops mattering.
- **Spooked's half push is the stampede.** With Spooked things pushing whole, the stampede's careless player falls from
  88.8% to 44.4% and its long-room reading to 1.36 and 1.55 (no spike).

### 14.7 A card that draws (L26)

The search, the starter and one or two more cards, Act 1, 160 fights and 20 acts an arm.

| | Health lost in a won fight | Acts cleared, of 20 |
|---|---|---|
| A card that does nothing | 15.0 | 12 |
| Read Me the Rules (draw 2) | 11.1 | 12 |
| Two cards that do nothing | 15.6 | 11 |
| Two Read Me the Rules | 8.1 | 19 |

Two draws are worth more than one, and one more than none (L26). Confirm seeds: 15.4 and 11; 10.8 and 14; 14.0 and 9;
6.4 and 18.

### 14.8 No fight a player cannot leave (LN154)

Over every reading on both pools, every player, every deck and every size, no fight ran to the cap of 60 turns
(`capped` is 0 in every result file). A burst lets its things out at half their nerve, so nothing runs straight back
into an empty box, and the next press is the player's.

### 14.9 What it cannot say

- It is one seat's model, read at 20 seeds a pool: a difference under about five points of fights won, or two
  bosses of 20, is noise.
- The search is a beam of 10 with a hand-made leaf. On an earlier draft of these rules it won fewer stampede bosses
  at Act 2's size than the player who plays everything (10 against 13 of 16): its leaf priced bars past what the box
  needed and nothing for a Spooked thing or a power down. The leaf now prices both (LN90: a pilot that misses a play
  the careless player stumbles on is mended before a route is read), and the search wins every stampede boss.
- Dares are not played in it (v0.5's readings of them stand: section 5's change moves when a dare is judged, not what
  it pays).
- The Act 3 boss, the Porter, the guards' cuts, the Hall Monitor's shut door and the hiders are not in it.
- It plays 31 of the pool's 44 kinds. Not played: Jump Scare, Hold Still, Last One In, A Hundred Days, Bump in the
  Night, Scary Movie Night, Double Take, Too Scared to Swing, Room for One More, The Crowd Goes Wild, Merch Table,
  Behind Bars, and the two dare cards. Each is written in the shapes the played ones already have; A3 reads them.

## 15. Forks for T5

| # | Fork | Arms | The measure and its direction |
|---|---|---|---|
| 1 | `cornered` | the bite 1/1/2 by class; none; Shaken in its place | the share of fights the player who plays everything wins (lower) and the strong player's health lost (not raised past the ends of 14.5) |
| 2 | `spook-push` | half with Everybody Back In down; half always; whole | the stampede's reading with partners over its reading among random cards (higher), and its careless player's wins (lower) |
| 3 | `cell-bars` | a cell takes every bar; only what it needs | the build route's random reading over its partners' (lower) |

At most two stay open at T5's end.

## 16. What this draft carries from v0.5, what it drops, and why

**Carried** (the owner did not fault them): the premise (things frightened into a box whose door the player shuts,
LN152 to LN154's answer, Duck's calm); nerve, Fright, panic; class as what a thing takes to hold; every card Loud; no
energy; the hand of half the deck and a card played kept out; Hype and its three readers as built (LN175); the dares;
the block and its prize money by the square; Ruth's pages, Nan's hatch, the trophies' kinds; hiders and the aimed
answer; the Site's plan of 10.6; the bosses' directions.

**Dropped**:

- **The pot** (LN173, LN174). It did the bars' job (a thing pushed less by what it took) and Fright's (it brought in a
  thing short of its nerve), at the same press, and the player did not choose whom it paid. Its format, the prize
  nobody asked for, goes to A3 as a card name.
- **The days on the door and the hundred-day lock** (LN171, LN172, LN174). They paid nothing before a hundred, rose
  from a cost (the rattle), and fired a rule at a count (L75). The story keeps a day as one thing, a chalk mark for a
  thing held (story 12, round 5); the chalk stays on the cells at home and the hundred days stay the Beast's own
  (his ninety-nine in the intro) and a card's name (A Hundred Days). No count in a fight is called a day.
- **The held door** (LN179, LN180). It was the safe place to wait: held things lost their moves while bars stood. Now
  every press shuts or bursts.
- **The rattle**, **Shaken**, **the scarecrow** (the pen frightening the room a point a turn) and **the lock**: each a
  count or a rule the new rules no longer need. Shaken made Fright a guard (14.6).
- **Things running in only at the press.** They run in as they reach their nerve, so the chain (Everybody Back In) and
  the readers of the box work inside a turn.
- **Bars standing after a shut.** A cell takes every bar (14.6), and Scaffolding lifts it.

**New**: Cornered (the wait's price, the boss's ramp); Spooked (the stampede's count); a burst that calms what it lets
out (to half its nerve); bars a cell takes whole; mid-turn run-ins; 24 new card kinds (48 in all, against v0.5's 32)
and 7 new trophies (15 in all), built on three counts in place of five.

## 17. The owner's rows and the lines this stage carries

| Row | Where |
|---|---|
| L5, L80 (the reference read for its reasons) | sections 1, 3, 13; the research's depth, threshold, waiting and counts files |
| L9 (three or more growth systems) | section 6 |
| L21 (relics that lift a limit) | 7.4 |
| L25 (a few archetypes) | section 7 |
| L26 (deck manipulation twice better than once) | 2.2, 14.7 |
| L27 (buffs and debuffs, applied and read) | 7.5 |
| L28 (something pays for variety) | 7.4 |
| L62 (risk writes none of the defining state) | 5, 11.3 |
| L75 (no timer) | nothing counts down; no rule fires on an announced turn: the lock is gone (16) and the dare is judged at the next shut (5) |
| L76 (lingering earns nothing) | 2.8, 14.5: nothing is paid for turns, and caging pays no more for being slow |
| L133 (snowballing) | 7.6 |
| P1 (a compounding payoff keeps its cost) | each route's cost, 7.1 to 7.3 |
| LN7 (the hundred days) | 16: the cage compulsion stays the game; the count is gone from the fight (decision 2 of the report) |
| LN10, LN12 (formats, not a likeness) | section 4's names |
| LN12-cage (won by caging, never killing) | 2.5, 2.8 |
| LN13 (routes and what each asks) | section 7, 14.3, 14.4 |
| LN21 (the Site's plan) | 10.6 |
| LN74 (a boss that threatens) | 10.4: Cornered is every boss's ramp; SCP-3125 forgets him if he waits |
| LN75, LN77 (small decks; a found card better than the starter's) | 2.2; the starter of 4 |
| LN85, LN86, LN88, LN90 (a weak card is data; theories; a place weighed; a play mended) | 14.3, 14.4, 14.6, 14.9 |
| LN137 (more than one decision) | the example's three turns each ask a different one (9); open for the stampede and the build (report) |
| LN139, LN141 (power priced by its holding cost; defence into offence) | 7.3 (Rattle the Cage and Behind Bars named for the pool stage's measure) |
| LN152 to LN154 (no soft lock) | 2.6, 14.8 |
| LN170 to LN180 (the owner's words of 2026-12-12) | 2.9 (every count explained), 3 (depth), 16 (pot, days, held door dropped), 14.5 (the slow line) |
| LN189 (counts, parts, pool size) | 3 |
| LN192, LN199 (story, style and look kept) | this draft relies on the story's cage, cell, chalk mark, door, camera and net (10.1) and changes none |
| LN194, LN195 (boxes stay; plain is a floor) | the box is the whole game; the draft is deeper than the floor |
| LN196 to LN198 (SCP-3125) | 10.4 |
| B5.14-office | 10.3 |
| B5.16-own-turn | 1, 13 |
| B5.23-hidden | 8 |
| B5.25-kind | the verbs are containment's (cage, class, breach as a burst) and the challenge video's (formats, Hype, the bet) |
| B1.4-risk-relics | 5, 7.4 |
