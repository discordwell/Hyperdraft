# The cage: beast's mechanic, decided (round 5)

Stage T3 (mechanic) of *Everybody Back In* (id `beast`), round 5, 2026-12-12: round 4's synthesis revised on its
referee's findings and the session's verdict (LN201; `run/results/T3/r4/p0/referee.md`). Round 4 built one mechanic
from the five drafts beside this file (`draft-1.md` to `draft-4.md`, `draft-codex.md`) and the three judges' reports,
on the owner's words of 2026-12-12 (LN170 to LN180, LN187, LN192 to LN199), and replaced round 3's pen, beast v0.5.
Section 22 says what is carried from v0.5 and what is dropped; sections 18 and 19 say what came from each draft and
how the judges' disagreements were decided.

Every number of a card, a thing or a rule here is a draft number, set so the simulation's players and decks spread. T4
writes the probe pack at these numbers; A3, A4 and A6 set the game's. No target's number is written here: targets live
in `yard/harness/targets.ts`.

The simulation is a throwaway model of this page, not the game. It is beside this file, in `synthesis/`: `sim.py` (the
rules, six players, every reading), `runall.sh` (every reading for one seed pool, as a list of jobs), `tables.py` (the
tables of section 16 from the result files), `short.py` (one line a result), the result files in `out-dev/` and
`out-confirm/`, and `example-boss.txt`. Each job is one process under one slot of the yard's worker lock.

**As built (T4, 2026-12-13).** T4 built this page in the text game (`yard/games/beast/`). It changed the page only where
the build made a sentence untrue, and where rows LN248 and LN249 ask the page to say more. Each changed section opens
with an "As built (T4)" note. No number of a card, a thing or a rule changed.

**A4 r3 (the integrator, 2026-12-21; LN696, LN698, LN701 to LN704, LN713, LN716, LN717, LN719, LN741).** The owner's
rows of that night changed three rules and four names, and the cage as it plays stands otherwise (LN713). Each changed
section says so where it changes:

- **The burst leaves the bars** (LN704, LN717, LN719): what gets out breaks them with its hits on the things' turn, a
  bar for each point, before any of the hit reaches him; bars past its hits stay up (1, 2.6, 2.7, promise 7).
- **The antimemetic field**, one rule with two strengths (LN698, LN701): while a thing with a field stands on the board
  (loose or in the open cage, until it is shut in), every k-th card he plays in a turn throws a card from his hand to
  the discard pile, picked at random; the Grey Man's k is
  2, SCP-3125's part's is 1. It counts cards a turn, so each turn starts clean (2.7, 11, 12.4).
- **Names.** Act 1's boss is the Grey Man, in the Counting Man's place and at his size, still counting (LN701, LN716);
  Act 2's is O-5, the Director renamed (LN702); the villain is the Doorman, in the Porter's place, and Act 3's boss
  (LN696). Where a section below, a measure or a draft's record names the Counting Man, the Director or the Porter
  and is not amended, it means that place, now the Grey Man's, O-5's or the Doorman's. The Hard rooms are famous SCPs
  (LN703); their rules are the acts' (the content files of each act).

## Round 5: what changed, and why

The cage's rules stand (LN201, LN85). What changed, each from a finding with its cause:

| Finding | What was wrong | The mend | Where |
|---|---|---|---|
| G1 (the gate) | a door shut in the middle of a turn was not heard by `dare` | the cage tells the turn's doors again at its turn end; `dare` tells a door from before a bet by the chassis's count of things caged | 13.2, 13.5 |
| G2 (the gate) | three cards needed a refusal by target, which no member gives | no card is refused by its target: two pick their own thing, one is out of the pool | 13.5, section 4 |
| T1 | a route deck cleared fewer acts than a plain deck | four causes, each mended: a card that does nothing alone is a dead place (floors, makers that pay now); the pilot left draws in hand; a free draw of two made the turn bigger; the boss was no gate | 8.0, 2.2, 3.2, 12.5 |
| T2 | a prize was a safe place to wait | a card that takes a move is used up; a boss counts the move he loses; Too Scared to Swing is out | section 9 |
| T3 | A Hundred Days needed no partner | it acts on the hardest pusher in the cage | section 5 |
| T4 | the Volume's readers read the starter's own noise | they read the big noise: cards of Loud 3 or more | 8.2 |
| T5 | dares piled over turns | a dare card is used up | section 6 |
| T7 | the turn's noise was a count off the screen's list | it is on the list and on the screen, in a deck that reads it | 2.9 |
| T8 | a deck with nothing loud could neither cage nor lose | Hello, Everybody! is kept | 2.2, section 9 |
| T9 | Megaphone lifted the starter's cards and kept no place | it lasts a turn and keeps its place | 3.2, 8.4 |
| T6, T10 | a theory that failed its test; things not simulated | carried to T5 with the forks | 8.3, 17 |

## On one page

- **What is scarce in a turn.** Quiet, once something is in the cage. Every card is free. Most are loud: they
  frighten the whole room. Whatever reaches its nerve runs into the cage at once and waits there for the end of the
  turn, and every loud card played after that makes it push the bars harder.
- **The turn.** Five cards, no energy. Play any of them, in any order. Then end the turn: the door shuts on everything
  in the cage if the bars hold it. That is one cell, out of the fight, and the cell takes every bar with it. A plain
  card that draws puts a card back, so a turn stays five cards unless something is arranged.
- **A short cage has two ends, and he picks.** He **holds the door** himself, and pays 2 health for every bar he is
  short. Or the cage **bursts**: everything in it is out at half its nerve, and it is **Cornered**: it hits half again
  as hard until it is caged. On its turn its hits break the bars still up, a bar a point, before any of them reaches
  him, and bars it does not break stay up (A4 r3). Both are on the end-turn control, each with what it costs.
- **Nothing waits in the cage** (LN179). Every end of turn empties it, one way or the other. A thing that is not shut
  in acts every turn, but for a prize, and a prize card is used up.
- **Three counts are his to grow.** **Fright** on each thing (who is ready), **bars** on the cage (how many it holds),
  **Hype** on him (the show, as the owner understood it, LN175). The pot and the days on the door are gone from the
  fight (LN171, LN173). A starter fight shows eight counts; section 2.9 says what raises each, what it does, and the
  one decision it asks.
- **Two core mechanics, each by its parts** (LN177, LN189; section 3): the cage (Fright in, bars to hold it) and the
  show (Hype). The draft pool is 53 card kinds and 15 trophies. Loud is the price ordinary cards pay.
- **Two routes that are arranged, and two that are not routes** (section 8). **The Show**: Hype makers, then the cards
  that read Hype. **The Volume**: big loud cards, then the cards that read the turn's big noise. A maker pays
  something now and a reader has a floor, so a route's cards hold their places in an ordinary room. The cards that
  read the crowd in the cage, and the cards that bank bars, read under plain decks: they are the core counts' parts,
  and no route.
- **An act has a gate.** Its boss is bigger than its rooms and counts faster from Act 2 on. Plain decks stall there
  and a route passes.
- **The risk module: dares**, carried, judged at the next shut door and never on an announced turn (L75); a dare card
  is used up.
- **Growth systems that multiply** (section 7): the deck, Ruth's pages, trophies, the block.
- **The run** is the Site's plan as round 3 settled it, in the map's terms as the core holds them now (section 12.6).
- **What the simulation says** (section 16; dev seeds, confirm in brackets). With the starter at Act 1's size the
  searching player clears 20 acts of 20, the one-ply greedy player 4, and the player who plays every card none: a
  first run loses on health and an expert walks Act 1. Over Act 2 with health carried, of 40: the best plain decks
  10 (8) and 3 (11), the Show 17 (24), the Volume 16 (14); neither route's half alone more than 3 (5). Over Act 3:
  no plain deck more than 1 (2), the Show 4 (11), the Volume 7 (7). Round 4's cards, read the same way: the plain
  mix 28 (29), the Volume 16 (15), the Show 0 (0). No slow line beats a boss or clears an act. No fight in any
  reading ran to the cap.
- **Open, worst first** (section 25): in the routes measure's own shape no deck reads near the growth line, and the
  ask `T3-refill-line` stands; the Volume stands over the plain decks by little; a slow line in an ordinary room
  pays a steady price and not a rising one.

## 1. What is scarce, in one sentence

What is scarce in a turn is quiet once something is in the cage: every loud card frightens the whole room, whatever
reaches its nerve runs into the cage at once, and every loud card after that makes it push the bars harder.

The reference game's turn spends energy on cards against shown intents. Here nothing is spent, so the turn is an order
and a stop. Bars go up first, because a cell takes every bar and bars put up for a moth are gone with the moth. The loud
cards go down before anything runs in. Then the cards left in hand are weighed one by one: each loud one is more Fright
on the room and more push in the cage. The Beast cannot do anything quietly (story 5.5). His whole skill is making sure
the only place to run is the cage, and that the cage holds when they get there.

## 2. The rules, as a player reads them

Seven rules. The screen says each one where it happens (2.9).

### 2.1 A thing: its nerve and its push

- **Nerve** is how much Fright a thing takes before it runs. It is drawn as a bar that Fright fills (`Words.health`:
  "nerve"). Fright does not fall in a fight, except when a cage bursts (2.6).
- **Push** is how hard a thing pushes the bars once it is in the cage. Its class sets it: Safe things push least and
  Keter things most. Class is how hard a thing is to hold, never how hard it hits (story 12). As drafts, a push is
  about a third of the nerve: a hall moth 4 of 8, a night guard 5 of 14, the Counting Man 23 of 68 (16.1).
- **Panic.** Fright does not stop at the nerve. Each point past it is a point more of push. The bar runs past its end
  and shows the panic there, so one bar answers "will it run, and how hard will it push".

### 2.2 The hand

**He draws five cards a turn.** There is **no energy**: he plays any card in hand, in any order, on any thing it names.
A card not played goes to the discard pile as the turn ends, and the discard pile is shuffled into a new draw pile when
that runs out. **No card is played twice in a turn**: a card played stays out until the turn ends
(`Tuning.playedStaysOut`). The first hand of a fight holds a quiet Block card when the deck has one (carried from
v0.5).

**The turn is five cards, and a plain card does not make it bigger** (round 5). With every card free, a place in the
hand is the whole price of a card, so a card that draws two for nothing is two turns' worth of cards in one. With
round 4's Read Me the Rules, three of them in a plain deck clear 19 (19) acts of 20 at Act 2's sizes and pass the
gate as often, which no route does, and five of them cross six rooms for 10 (13) health (16.6): the hand of half the
deck, which round 4 turned down, come back by a card. So a plain card that draws pays for it:
**Read Me the Rules draws two, and then one card of his hand goes back on top of the draw pile**, where it is the
first card of his next hand (core's `topdeck`; the reference's own free draws put a card back too). He still plays
five, chosen from six, and holds one for the turn it is wanted. A card that draws one replaces itself and no more
(Encore). What makes a turn bigger is arranged: Head Count, Check the Locks, Previously On, Turn It Up and the Party
Popper each read a count. Turn It Up draws a card for every 4 Hype, so it draws none at a fight's start and more as the
Show's Hype grows (T5 r8, LN250). The Party Popper reads the big cards a deck drafts: the starter holds none, for
Hello, Everybody! frightens every loose thing 2 and is Loud 2 (T5 r9, looker-rules finding 2: at Loud 4 the kept card
fed the Popper on half the turns, LN297).

A deck that grows thins its five, as the reference's does. A small deck is stronger than a large one, which is how a
deckbuilder plays (LN75). What lessens a larger deck's cost is cards that draw, and Nan taking a card off his hands
(LN77). Three starter cards are **kept**: Put Up Bars, Duck and Hello, Everybody!. Nan never takes the last of each
out, so every deck can always build a cage, calm it, and frighten what is in the room (2.6, 9); a copy beside another
may go (T5 r5, LN255: kept by kind, six of the ten could never leave). Round 4 kept the first two alone,
and a deck Nan had emptied of loud cards could cage nothing (round 4's referee, finding T8).

### 2.3 Loud: the price ordinary cards pay

Each card shows a speaker and a number, its **Loud**. When the card has done its act, everything not yet shut in takes
that much Fright: the loose things and the things in the cage alike, the card's own target too. A card with no number
says "quiet". The starter's bars and its Block are quiet.

So noise does two things at once. It brings the whole room nearer its nerve, which is how a crowd is frightened
together. And it reaches what is already in the cage, where every point past the nerve is push.

### 2.4 The cage

One cage stands open in every fight: a frame and a few thick bars, the story's cage (story 12). **Bars** are its
number. Cards put bars up. Bars stay up while the cage is empty.

**A thing runs in the moment its Fright reaches its nerve**, after the card that did it. In the cage no card can aim at
it, and it hears every loud card after. Everything in the cage pushes with its push and its panic, summed. The cage's
plate shows the bars over that sum all turn ("bars 6 / push 7").

### 2.5 The end of the turn

The end-turn control is the play triangle, and it says what it will do (LN17, LN24).

- **The cage is empty.** Nothing happens to it, and the bars stay up.
- **The bars cover the push.** The door shuts. Everything in the cage is caged: one cell, out of the fight, on its way
  to his block. **The cell takes every bar.** A new cage stands open at once, with none. "End turn: shut the door on
  two".

### 2.6 A short cage: hold the door, or let it burst

When the bars are short of the push, the control offers two ends, each with its price:

- **Hold the door.** He leans on it himself. He loses **2 health for each bar he is short**, Block does not stop it,
  and the door shuts as in 2.5. "End turn: hold the door (take 4)". It is not offered when it would end the run.
- **Let it burst.** Everything in the cage is loose again with its Fright at half its nerve and its panic gone, and
  it is **Cornered**: its hits land half again as hard until it is caged. A thing that gets out a second time is
  Cornered twice, and so on with no top. "End turn: the cage bursts (2 get out)".
- **A4 r3 (2026-12-21; LN704, LN717, LN719): the bars stay for what got out to break.** A burst takes no bar itself.
  On the things' turn that follows, each hit of a thing that got out breaks the bars still up first, one bar for each
  point, and only what the bars did not take reaches him, and his Block after that; bars past its hits stay up. A
  loose thing that was not in the cage hits him whole, and from the next turn on so does everything. So a short cage
  still stands between him and what is getting out, and a partial contain (some bars up, the lock not finished) can be
  the play. The end-turn control says it before he picks: the bars that will break and what will land past them
  (core `endTurnPlan`'s `taken`; the client's burst line and its bars count).

This is the answer to a thing frightened too far, and every deck holds it from the first fight, on the control
(LN153). **Duck**, a starter card, is the cheaper answer: it calms the cage, so everything in it falls back to its
nerve and its panic is gone.

### 2.7 Their turn

Everything not shut in acts on the intent it showed, a Cornered thing half again as hard for each time it got out.
A thing holding a prize loses that move, and nothing else takes one (section 9). Nothing is in the cage during their
turn: the end of his turn emptied it. A thing that arrives (a boss's call, a door
the Doorman opens) shows its intent first and acts a turn later. A4 r3: a thing that got out of a burst this turn hits
the bars still up before him (2.6).

### 2.8 The end of a fight

The fight is won when the last thing is shut in. It is lost when his health is gone; health carries from fight to
fight. There is no second way through (`secondWay` is false). Caging pays nothing more for being slow or fast (L76).

### 2.9 Every count on the screen (LN172, LN174)

**As built (T4).** Each module declares its counts in `counts` (core `CountDef`), each with its sentence, what raises
and lowers it, and its core mechanic (LN229, LN232). The cage declares seven (`mechanics/cage/counts.ts`): a thing's
Fright, its panic, the push in the cage, the bars, Hype, Cornered and the big noise. The dare declares one, the open
dares. Intent, health, Block and a card's Loud are the chassis's own. A thing's own push does not move, so it is a
number of the thing and not a count. Spooked, a prize and Hiding are the cage's marks, not statuses.

A count a first-time player cannot explain after a run is a fault. Each line below is written as a player would say it
after an act. The last column is LN174's test: the decision that count asks and no other count asks.

| Count | Where it is drawn | "What raises it, and what it does for me" | Do I want it higher | The decision only it asks |
|---|---|---|---|---|
| A thing's Fright, of its nerve | a bar on the thing, filling | "My scares and my noise fill it. Full, it runs into my cage." | yes, up to full | who goes in this turn |
| Panic | the same bar, past its end | "Noise after it is in. It pushes harder for it. Duck takes it off." | no | which loud cards stay in my hand |
| A thing's push | its class mark and a number | "It is the thing's own. Big old things push hard." | it does not move | whether my bars are up before it runs |
| Bars over push | one plate on the cage, "6 / 7", red when short | "Bar cards put them up. If they cover the push the door shuts free. A cell takes them all." | to the push, and no higher | how many bars this turn, and for which cell |
| Its intent | over the thing | "What it does to me next. Cornered makes it worse." | no | how much Block |
| My health | my plate | "Hits take it, and holding the door takes it. Rest gives it back." | yes | whether a held door is worth it |
| My Block | my plate | "Block cards. It stops hits this turn." | to the hits shown | Block or progress |
| A card's Loud | a speaker and a number on the card | "That much Fright on everything when I play it." | depends on the cage | play it now, or hold it |
| Hype | my plate, once a card names it | "Hype cards raise it. It never falls by itself. Named cards turn it into Fright, bars or Block." | yes | when to cash it in |
| Cornered | a chip on the thing, and in its intent | "It got out of my cage. It hits half again as hard until I cage it." | no | burst, or pay at the door |
| The big noise this turn | a number on the speaker by the cage, while a card in his hand reads it and can use it now (T5 r6, T5 r7) | "The Loud of my big cards this turn, the ones of 3 or more, added up. Air Horn and Wall of Sound read it. It is gone when the turn ends." | yes, before those two | which big loud cards go down before the reader, and whether the cage can take the noise |
| An open dare | a chip by my plate: the bet and the forfeit | "A dare card. Money if my next door shuts on that many. The card is gone for the fight." | n/a | whether the bet is worth a bigger cell |

A starter fight shows the first eight; Hype, Cornered, the big noise and a dare appear when a card or a burst brings
them. That is eight to twelve, against 17 to 24 in v0.5 and 7 to 13 in the references (research `counts.md`). Round 4
kept the turn's noise and left it off this list and off the screen (its referee's finding T7): it is on both now, and
it is drawn only while a card in his hand reads it and can use it now, as Last One In's pick is (T5 r6: drawn in any
deck that held a reader, it stood in 59 fights of the counts reading and did something in 14; T5 r7: Air Horn needs a
loose thing, and Wall of Sound an empty or short cage or a door that keeps the bars). Starstruck is a status;
Spooked, a prize and Hiding are the cage's marks. Each has a chip and a hover (8.5). The draw and discard piles are
the reference's. The first fight teaches three things by script, as the reference's first fight teaches energy, Block and intent: **a
thing's nerve filling**, **bars over push**, and **Loud**. The cold read of T7 is the test: a first-timer says, before
any tooltip and again after an act, what each count does and why he would want it higher.

## 3. The core mechanics, by their parts (LN176, LN177, LN189)

Two core mechanics, as a reference character keeps one or two. A mechanic's depth is read from its parts
(`docs/yard/research/reference-mechanic-share.md` section 6; research `depth.md`): several makers each in its own
shape, a multiplier, a converter, something that protects it, a cash-in the player times, trophies that change which
maker is best, and a price ordinary cards pay.

### 3.1 The cage: Fright in, bars to hold it

One mechanic with two halves, each with its own way in (research `threshold.md`): Fright says who is ready, bars say
how many the cage takes.

| Part | Fright | Bars |
|---|---|---|
| Makers, once | Surprise!, Found You!, Jump Scare, Selfie, Creepy Mask | Put Up Bars, Steel Bars, Lean on It, Lean In Hard, Hold Still, Last to Leave, I Bet I Can |
| Makers, spread | every card's Loud; Hello, Everybody!; Lights Out; Bump in the Night | |
| Makers, from another count | The Unboxing and Megaphone (Hype); Air Horn (the turn's big noise); Peer Pressure (the push in the cage); Rattle the Bars (bars) | Crowd Barrier (Hype); Wall of Sound (the turn's big noise); Squeeze In (the push in the cage); Mixed Company (classes in the cage) |
| Makers, on a run-in | Everybody Back In | |
| Multiplier | Double Take (one thing's Fright); Spooked (every Loud twice on it); Make Some Noise! and Louder! (Loud itself) | Double Up |
| Converters, each spending what it reads (LN141) | Reaction Shot (panic into Hype, and the cage is calmed) | Rattle the Bars (half the bars down, into Fright on every loose thing; T5 r7); Behind the Bars (half the bars down, into Block) |
| Protects | Duck and Hold Still (calm the cage) | Scaffolding (a shut door takes only the bars it needs) |
| Cash-in the player times | the run-in; Last One In | the end of the turn; Slam the Door (a shut in the middle of the turn); holding the door; A Hundred Days (the hardest pusher in the cage, whatever the bars) |
| Reads it | Never Seen Anything Like It; Head Count | Check the Locks |

**The price ordinary cards pay** is Loud: it is on 26 of the 53 kinds and on 2 of the starter's 4. Each loud card
lands twice on a Spooked thing and pushes on the cage after a run-in, which is the order every turn asks. The seven
kinds of Loud 3 or more (Jump Scare, Lights Out, Hype Man, Encore, Slam the Door, You Won a House!, I Bet I Can), and
Hello, Everybody!'s better face, feed the Volume's readers, as Exhaust's bearers feed its readers in the reference. The
starter's own Hello, Everybody! frightens every loose thing 2 and is Loud 2, under the line (T5 r9, LN297: a reader pays
for no card a deck starts with; as Loud 2 alone it cost every opening 5 to 26 points of runs won, so its Fright on what
is loose stays 4).

**Trophies that change how it plays** (Q-depth-6): Indoor Voice (cards of Loud 1 are quiet: aimed makers beat spread
ones), The Bullhorn (his first card of Loud 3 or more each turn is Loud 3 more: big beats small; T5 r9, looker-rules
finding 3: on the first loud card of any size it made the starter's Surprise! Loud 4 every turn, a big card for the
Popper, and with the Popper and no card taken a run won 164 of 200), Earplugs (noise does not reach
the cage), The Old Padlock (the first door each fight takes only the bars it needs), Spare Key (holding the door costs
1 health a bar), The Padded Cage (the first burst each fight leaves nothing Cornered), The Stick of Chalk (a door shut
on two or more gives every loose thing 3 Fright with his next card; T5 r6: at the door, a door at the turn's end raised
Fright by the turn), Party Popper (the first card of Loud 3 or more each turn draws a card; T5 r8: at the first loud
card of any size it drew a card every turn from the starter's own Surprise!, and won 153 runs of 200 against The Old
Padlock's 123; at the first big card, 126 to 123; T5 r9: its lead in the bare starter, +9.0 points over the Padlock,
was the kept Hello, Everybody!, which is now under the line).

### 3.2 The show: Hype

Kept as the owner understood it (LN175): one way up, no way down in a fight but a card that spends it on purpose, and
named cards that turn it into numbers the screen already shows (the reference's Strength in shape, research
`counts.md`).

| Part | Cards and trophies |
|---|---|
| Makers, once, each with a plain half or a card drawn | Turn It Up (+3, and a card for every 4 Hype; T5 r8), Hype Man (+5, Loud 3), Wait For It (+2, Block 4), Double Dare (+4, with a bet) |
| Makers, from another count | The Crowd Goes Wild (a power: +1 for each thing a door shuts on); Reaction Shot (+ the panic in the cage) |
| Multiplier | Go Viral (double it; used up) |
| Reader with a floor, that keeps the Hype | Crowd Barrier (bars 6, and 2 more for each Hype; T5 r5's F7 made it read without spending) |
| Converter | Cool Down (spend it all: Block 3 for each) |
| Cash-ins | The Unboxing (frighten one thing 6, and 3 more for each Hype); The Big Reveal (spend it all: every loose thing 3 for each); Megaphone (this turn, every card he aims frightens its target by his Hype too) |
| Trophies | The Biscuit Tin (start each fight at Hype 3); Ring Light (+1 Hype each time a door shuts); Confetti Cannon (The Big Reveal and Cool Down spend half); Crowd Pleaser (each dare taken gives Hype +2) |

No rule reads Hype. Section 19 says why: a rule that adds Hype to every aimed scare makes the starter's own four
scares the readers, so Hype's makers need nothing beside them. LN189's gap, that three cards alone cashed Hype in, is
closed by parts: five readers of three shapes, two of them spenders, and one that lifts a turn.

**Round 5: a maker pays now and a reader has a floor.** In round 4 a Hype maker did nothing until a reader came, and
a reader at no Hype did nothing at all: five such cards in a deck of seventeen were five dead places in a room that
ends in three turns (8.0). Now Turn It Up draws a card for every 4 Hype, its own counted (T5 r8: a flat draw was the
Show's whole lead), so it costs no place once the Show is under way; Hype Man's noise and Wait For It's Block
are their plain halves; and The Unboxing and Crowd Barrier at no Hype are a Surprise! and a Put Up Bars. **Megaphone
keeps its place** (round 4's referee, finding T9; LN139): it was a power that left the deck and then lifted every
aimed card for the fight, the starter's four among them, with The Biscuit Tin feeding it from the first turn. It is
now a card that lasts the turn, drawn again each time it is wanted, beside the aimed cards it lifts.

### 3.3 The pool it is written for, and the share

The draft pool is **53 card kinds**: the starter's 4 and 49 to find (section 4), and 15 trophies. Round 4's pool was
54; Too Scared to Swing is out (section 9). Counted by the share note's roles (`reference-mechanic-share.md` section 4): strict is a card that makes the count or is paid by it; wide
adds the cards that bear its price or are plainly stronger with it.

| Core mechanic | Strict, of 53 | Wide, of 53 | Trophies acting, of 15 |
|---|---|---|---|
| The cage: Fright | 24 (45%) | 35 (66%): 11 more bear a Loud number | 5 |
| The cage: bars | 17 (32%) | 20 (38%): three more calm the cage or shut it whatever the bars | 3 |
| The show: Hype | 12 (23%) | 12 (23%) | 4 |

Each is above the reference mechanics the owner named (LN178's count: 6.7% to 14.7% strict). The cage's share is the
kind where one mechanic is the class's whole game: the game is about caging. What v0.5 lacked is here: cards that read
the bars, cards that turn one count into another, makers in five shapes, a multiplier and a spender for each count. A3
writes the game's pool of about a hundred reward cards and counts it against the same floors (section 8 of the share
note) at that size.

## 4. The cards

**As built (T4).** `mechanics/cage/cards.ts` holds the 53 kinds at these numbers, each face as its operations (13.1).
Three rules this table left open are decided (LN249). Slam the Door on an empty cage or on short bars shuts nothing,
judges no dare, and only its noise lands. A Hundred Days' cell leaves the bars standing, as `sim.py` plays it. Last
One In is the module's pick, the first on the board on a tie, and names no thing. The better faces are a draft in
`cards.ts` (half again on the first number, at least one more), and A3 writes the pool's.

Names send up a challenge-video format or are the Beast's own words (LN10, LN12 (1)); none names a real video, product
or brand. Every name here passed `titles.py check` against the SCP Wiki's entry titles (section 15). Draft numbers, at
Act 1's tier. "Used up" leaves the deck for the fight. A power is used up when played and lasts the fight. A scaler, a
card whose number grows with a count the fight keeps, is in bold with what it reads (`scales`, LN14). An asterisk
marks a kind the simulation does not play. A dagger marks a card round 5 changed; the change and its cause are in the
list under the table.

**The starter** (10 cards: weak basic scares, bars and guards any deck could hold, LN77).

| Card | Format | Does | Loud |
|---|---|---|---|
| Surprise! ×4 | the host's jump at the camera | Frighten one thing 5 | 1 |
| Put Up Bars ×3 (kept) | the build before the challenge | Bars 6 | quiet |
| Duck ×2 (kept) | | Block 5. Calm the cage | quiet |
| Hello, Everybody! (kept)† | the host's opening shout | Frighten every loose thing 2 (T5 r9) | 2 (better face 4) |

**The pool** (49 kinds).

| Group | Card | Format | Does | Loud |
|---|---|---|---|---|
| Plain | Found You! | hide and seek | Frighten one thing 9; it finds a hider | 2 |
| Plain | Jump Scare | the jump scare | Frighten one thing 12 | 3 |
| Plain | Steel Bars | the cheap against the dear | Bars 10 | quiet |
| Plain | Take Cover | | Block 8 (T5 r9: 9 led Jump Scare by 8.5 points in the bare starter) | quiet |
| Plain | Read Me the Rules† | the rules, read to camera | Draw 2. Then put a card from his hand on top of the draw pile | quiet |
| Plain | Previously On* | the recap | Draw 1, and 1 more for each card a card has drawn him this turn (L26) | quiet |
| Plain | Lights Out | hide and seek at scale | nothing but the noise | 5 |
| Plain | Lean on It | his back against the door | Block 4, bars 4 (T5 r9: Block 5 led Jump Scare by 7.5 points) | quiet |
| Plain | Hold Still | last to move | Calm the cage. Bars 4 | quiet |
| Plain | Selfie | the fan photo | Frighten one thing 4; it is Starstruck (its hits next turn a quarter softer; T5 r9) | quiet |
| The scare | Bump in the Night | the overnight challenge | Frighten every loose thing 3 | quiet |
| The scare | Double Take* | the second look | Double one thing's Fright | 1 |
| The scare | Creepy Mask | the costume reveal | Frighten one thing 4; it is Spooked (every Loud number lands on it twice) | 1 |
| The scare | Last One In† | last one in | Of the loose things at half their nerve or more, the one with the most nerve runs in now (the first on the board on a tie) | 1 |
| The scare | **Peer Pressure** (the push in the cage) | | Frighten one thing by half the push in the cage | quiet |
| The scare | **Never Seen Anything Like It** (statuses on it) | the variety prize | Frighten one thing 4 for each of these on it: Cornered, Spooked, Starstruck, a prize (T5 r8: no screen called them statuses) | 1 |
| The prize | A Prize Nobody Asked For† | a prize nobody asked for | A thing holds the prize: it loses its next move. Used up | 1 |
| The prize | You Won a House!* | giving a stranger something absurd | Every loose thing holds a prize: each loses its next move. Used up | 4 |
| The cage | **Double Up** (bars) | double or nothing | Double the bars | quiet |
| The cage | **Rattle the Bars** (bars) | showing them the cage | Take down half your bars, and every loose thing takes that much Fright (T5 r7: it took every bar down for half of them) | quiet |
| The cage | **Behind the Bars** (bars) | the safe room | Take half the bars down; Block equal to them | quiet |
| The cage | **Check the Locks** (bars) | the safety check | Draw a card for every 8 bars | quiet |
| The cage | Scaffolding (power) | the build montage | Bars 4. A shut door takes only the bars it needs | quiet |
| The cage | Lean In Hard | | Bars 7, Block 3 | quiet |
| The cage | **Squeeze In** (the push in the cage) | how many fit in one cell | Bars equal to the push in the cage. Used up | quiet |
| The cage | **Mixed Company** (classes in the cage) | ages in a row | Bars 5 for each different class in the cage | quiet |
| The cage | Slam the Door* | the door slammed on the loser | Shut the door now, if the bars hold; a new cage stands. On an empty cage or short bars nothing shuts. Then its noise | 3 |
| The crowd | Everybody Back In (power) | his own shout | Each thing that runs in frightens every loose thing by a quarter of its own nerve | 1 |
| The crowd | **Head Count** (things in the cage) | counting very high | Draw a card for each thing in the cage | quiet |
| The Show | Turn It Up† | the host getting louder | Hype +3. Draw a card for every 4 Hype (T5 r8, LN250: the flat draw was the Show's whole lead, 13 acts of 40 at fork gate's closed arm against 4 with a Found You! in its place; reading Hype, 12) | 1 |
| The Show | Hype Man | the friend who shouts | Hype +5 | 3 |
| The Show | Wait For It | the pause before the reveal | Hype +2, Block 4 | quiet |
| The Show | Go Viral | | Double his Hype. Used up | 1 |
| The Show | The Crowd Goes Wild (power) | the crowd | Hype +1 for each thing a door shuts on | 1 |
| The Show | **Reaction Shot** (panic in the cage) | the reaction video | Hype + the panic in the cage; then calm it | quiet |
| The Show | **The Unboxing**† (Hype) | the reveal | Frighten one thing 6, and 3 more for each Hype | 1 |
| The Show | **Crowd Barrier**† (Hype) | the crowd at the rope | Bars 6, and 2 more for each Hype | 1 |
| The Show | **The Big Reveal** (Hype) | the big reveal | Spend all his Hype: frighten every loose thing 3 for each Hype spent | quiet |
| The Show | **Cool Down** (Hype) | the break between takes | Spend all his Hype: Block 3 for each Hype spent | quiet |
| The Show | **Megaphone**† (Hype) | the host who cannot be quiet | This turn, each card he aims at a thing frightens it by his Hype too | 1 |
| The Volume | **Make Some Noise!** (loud cards of 3 or more; power) | "make some noise!" | Every Loud number of 3 or more counts twice | 1 |
| The Volume | **Air Horn**† (the big noise this turn) | the air horn | Frighten every loose thing 3, and 4 more for each point of big noise this turn | quiet (T5 r7: at Loud 2 it panicked the cage the big cards had filled, LN354) |
| The Volume | **Wall of Sound**† (the big noise this turn) | | Bars 6, and 3 more for each point of big noise this turn | quiet |
| The Volume | Louder! | "louder!" | The rest of this turn, every Loud number counts twice | 1 |
| The Volume | Encore† | the encore | Draw a card | 3 |
| The owner's example | A Hundred Days† (used up) | a hundred days in a box | The thing in the cage that pushes hardest is shut in a cell of its own now, whatever the bars, with a hundred days chalked on its door. The bars stay up | quiet |
| Dares | Last to Leave*† | last to leave wins | Bars 10. Dare: the next door shuts on two or more. Used up | quiet |
| Dares | I Bet I Can*† | "I bet I can" | Bars 8. Dare: the next door shuts on three or more. Used up | 4 |
| Dares | Double Dare*† | the double dare | Hype +4. Dare: the next door shuts on two or more (T5 r7: on three it lost most bets in rooms of one to three) | 2 |

A card's tier (Ruth's page) raises its first number by about a half; a power's tier is A3's to write.

**The big noise** is the Loud of each card whose own Loud number is 3 or more, as it landed this turn (doubled by
Make Some Noise! or Louder! where they doubled it), added up. It is gone when the turn ends.

**What round 5 changed in the cards, each with its cause.**

| Card | Round 4 | Round 5 | Cause |
|---|---|---|---|
| Read Me the Rules | Draw 2 | Draw 2, then a card of his hand goes on top of the draw pile | a free draw of two makes the turn bigger for nothing: three in a plain deck cleared every act (2.2, 16.6) |
| Encore | Draw 2, Loud 2 | Draw a card, Loud 3 | the same; and it is now a big loud card that costs no place, the Volume's maker as Turn It Up is the Show's |
| Turn It Up | Hype +3 | Hype +3, draw a card | a maker with nothing to feed was a dead place in a hand of five (8.0) |
| The Unboxing, Crowd Barrier | 3 and 2 for each Hype | a floor of 6, and the same more for each Hype | a reader at no Hype was a dead place; at no Hype each is now a starter card (8.0) |
| Megaphone | a power for the fight | lasts the turn, and is not used up | it lifted the cards a deck already has and kept no place (LN139; round 4's referee, T9; 8.4) |
| Air Horn, Wall of Sound | 3 for each Loud played this turn | a floor, and 4 and 3 for each point of big noise | they read the starter's own five loud cards, which asks nothing (LN141; T4; 8.2) |
| A Prize Nobody Asked For | kept in the deck | used up | a lost move every time it came round was a safe place to wait (LN180; T2; section 9) |
| Too Scared to Swing | a lost move, quiet, kept | out of the pool | the same; and it needed a refusal by target the contract does not have (G2; 13.1) |
| Last One In | on a thing he names at half its nerve | on the loose thing of most nerve among those at half or more | the same refusal by target (G2) |
| A Hundred Days | on a thing he names at half its nerve | on the hardest pusher in the cage | it needed no partner: one card skipped half a boss's nerve and all of his push (T3; section 5); and G2 |
| Last to Leave, I Bet I Can, Double Dare | kept in the deck | used up | a dare taken again each time it came round paid more the longer he waited (L76; T5; section 6) |
| Hello, Everybody! | Nan could take it out | kept | a deck with nothing loud could neither cage nor lose (LN154; T8; section 9) |

## 5. The hundred days (LN7), and the tally the owner could not read (LN171, LN181)

**As built (T4).** The hundred is `CageTuning.hundred`, and the dated comment below is on it in
`mechanics/cage/tuning.ts`. A Hundred Days' cell leaves the bars standing (LN249): the card spares him the bars. Of
two things that push alike, the first in is shut. A cell records the plan's row it was shut on and whether A Hundred
Days shut it, and its days come from the row.

**Changes to the owner's example, newest first: two.**

1. **Round 5: the card acts on a thing already in the cage.** Round 4's card shut in a loose thing he named at half
   its nerve or more. Its referee read it in a plain deck (finding T3): one copy beat Act 2's boss 11 (14) times in 20
   and two copies 15 (18), level with or over both routes, because one card skipped half a boss's nerve and all of
   his push. It needed no partner. It also needed a member the contract does not have: a card that may be played on
   one thing and not on another (G2; 13.1). Now it locks **the thing in the cage that pushes hardest**: he has to
   frighten it all the way in first, and the card then spares him the bars. Read again (16.6): one copy and two in
   the plain mix now beat the bosses no more often than the plain mix alone. The comment on the hundred in
   `mechanics/cage/tuning.ts`:

   `// 2026-12-12, LN7 (example, loose): "lock this guy in a cage for 100 days": A Hundred Days shuts the thing in the cage that pushes hardest in a cell of its own, whatever the bars, with a hundred days chalked on its door. Round 5 moved its condition from "a loose thing at half its nerve" to "in the cage" (run/changes.tsv).`

2. **Round 4: a card, not a tally.** The owner's words are "you know what happens if I lock this guy in a cage for
   100 days". Rounds 1 to 3 built them as a tally on the pen's door that locked it at a hundred. The owner could not
   say what the tally did after several fights (LN171); it paid nothing until one far number, which no reference
   count does (research `counts.md`); and it fired a rule at a count (L75). Round 4 built the example as he said it:
   **a card that locks one thing in a cage for a hundred days.**

The hundred is the owner's number and is not moved. Each change's cause goes to `run/changes.tsv` (P8). The numbers
that may still move on evidence are its rarity and whether it is used up.

- **A day** is a record and no count in a fight. A cell on the block carries a chalk mark for each row of the plan he
  has climbed since he shut it (the story's day is the plan's row, story 6.1). A cell shut by A Hundred Days starts at
  a hundred. Days are drawn on the block between fights and on the run line ("cells 9"), and they pay nothing (L76).
  Nothing on the fight's screen is called a day, so the word means one thing (story 12). As built (T5 r9, looker-first-timer
  F2), the card says it shuts the thing in "for 100 days" and its line says so as it shuts ("... is shut in a cell of its
  own for one hundred days."): the days are how long it is shut in, told as the owner told it, and no count; the block
  and the run line do not draw them yet (ask T5-block-job, A4).
- **L75.** Nothing counts down and no rule fires on an announced turn or count. The variant round 3 built beside the
  lock is not needed: there is no lock.

## 6. The risk module: dares

**As built (T4).** The dare hears no events. It reads the cage's turn marks, one for each door and each burst of the
turn, in order (13.2). Of two doors after a dare in one turn, the first judges it. Slam the Door that shuts nothing
leaves no mark and judges no dare (LN249). A door in the middle of a turn that takes the room's last thing is on the
marks before the fight closes, and it judges every open dare as the fight closes, before the case pays (LN248). The cage counts the dares taken from each dare card's own `dared`
operation.

The challenge video's own bet, carried from v0.5, which the owner did not fault, with one change for L75.

- **A dare card** is a strong card with a bet on the next cell: "the next door I shut holds two or more". **It is used
  up when played** (round 5): a deck bets as many times in a fight as it holds dare cards, whatever the turns. In
  round 4 a dare card came round again, one door judged every open dare, and a player who held the room took Last to
  Leave each time and won every bet with one cell of two, so the pay grew with the turns he waited (its referee's
  finding T5; L76). The dares are not simulated, so this is mended by structure and not by a reading.
- **Judged at the next door that shuts**, held or not. A burst before it loses the dare. A dare still open as the room
  clears is judged by the last door. v0.5 judged at the end of the turn after, which is a rule on an announced turn.
- **Every door is a door.** A door slammed in the middle of a turn (Slam the Door) judges an open dare, and so does
  the cell of one that A Hundred Days shuts: a bet on two is lost to it. A Slam the Door that shuts nothing is no
  door. Of two doors after a dare in one turn, the first judges it. A door that shut before a dare was taken does not
  judge it (13.2 says how the module knows).
- **Won:** prize money by the bet's size. **Lost:** a forfeit, 7 health, as a hit from the dare at the next turn's
  start; lost as the room clears, it is owed at the next fight's first turn.
- **Leaning in costs more.** Each dare open when another is taken raises the new one's forfeit by 3. Nothing refuses
  a dare.
- **Its hidden price is the cage's.** A bet on a cell of three asks him to bring three in at once, which is three
  pushes on one set of bars.
- **Trophies that lean in** (B1.4): Stunt Mat (the first forfeit each fight costs nothing), Double or Nothing (a won
  dare pays twice), Crowd Pleaser (each dare taken gives Hype +2). Crowd Pleaser is a trophy the cage reads: each dare
  card tells the cage it was taken by its own `dared` operation, and the dare module writes no Hype (L62).
- **L62 by structure.** Its state is its own: the open dares and the forfeits owed. It reads the cage's turn marks
  (`turnMarks`) and writes none of them. Its bill is a hit through the chassis and its pay is prize money. A dare
  card's bars or Hype are the cage's operation; the dare fires only the bet.

The simulation does not play dares (16.8).

## 7. Growth systems that multiply (L9)

| System | What grows | Where it is made | How it multiplies the others |
|---|---|---|---|
| **The deck** | a route's makers, readers and multipliers | rewards after fights; Nan's stock | carries the cards every other system lifts |
| **Ruth's pages** | three cards' better faces (the chassis's tier; T5 r9: at one, the strongest player read on 4 days off of 352, and at three on 40 of 354, +2.5 points of runs won) | a Rest room's study (story 6.4) | a raised maker feeds every reader after it: Turn It Up at Hype 4 is a third more of what The Unboxing and Crowd Barrier add all fight |
| **Trophies** | relics | Hard rooms, Stores, boss rooms, Nan's three | change which maker is best, or lift a limit of the cage (8.4) |
| **The block** | cells, each with its head count | each won fight (`run.close`) | pays prize money by the square of each cell's head count, which Nan turns into cards, trophies and take-outs |

**Worked.** A raised Turn It Up (Hype 4, and a card drawn) and Hype Man on turn 1: Hype 9. Go Viral: 18. On turn 2 he
plays Megaphone, and one Surprise! is 23 on the guard, which runs in well past its nerve. The Unboxing puts 78 on the
Hall Monitor (6, 54 for his Hype and 18 by the Megaphone), and it runs in too. Crowd Barrier is 42 bars, Duck calms
both, and the door shuts on two: four in prize money at home where two cells of one pay two. With Ring Light the door
is Hype 19 for the next cage. Each step is a different system:
Ruth's page, the deck's makers and readers, a trophy, and the block's money, which bought the second Unboxing at Nan's.

Counts inside one fight (Hype, the turn's noise, the push in the cage) are what the routes read. They are not growth
systems of the run.

## 8. Archetypes and their routes (L25, LN13, LN137, P1)

A route is a scaler that reads a count, and partners the player arranges to feed it. The brief's test is read three
ways in section 16.3: each route's readers alone (plain cards in its makers' places), with its makers, and with the
makers alone (plain cards in the readers' places), and among cards drawn at random from the pool. A route is named
here only where the deck with both halves beats the plain decks of its size and each half alone does not.

### 8.0 What a place costs, and what an act asks (round 5; round 4's referee, finding T1)

Round 4 read a route at the boss from full health and named it there. Its referee read whole acts with health
carried, at a size where a plain deck cleared about half: the Show's deck cleared none and the Volume's fewer than
the plain deck. Read again in this round on 40 seeds a pool, with the pilot's one fault mended: the plain mix 28 (29)
acts of 40, the Volume 16 (15), the Show 0 (0). Building toward the core mechanic was punished. Four causes were
found, each as a theory with its test (16.6, 16.5), and each is mended at its cause.

1. **A place in a hand of five is a fifth of a turn, and a card that does nothing alone is a dead place.** The
   referee's theory. Test: at Act 2's sizes the starter with Steel Bars and Take Cover crosses six rooms for 20 (29)
   health; with five cards that do nothing added it pays 135 (138). In round 4 the Show's rooms cost what its two
   halves cost added together: its five cards did nothing in a room of three turns. Mend: every maker pays now
   and every reader has a floor (3.2, section 4). Megaphone, Cool Down, The Big Reveal and Make Some Noise! still have
   no floor, and every deck built with one of them read worse over an act than the same deck without it: they are a
   boss's cards, and data for A3.
2. **The simulation's player left a draw in his hand.** A card that only draws has no worth at the end of a turn, so
   the search's beam dropped it (LN90: a card that lifts everything after it goes first). Mend: a quiet card that
   only draws is played before anything is weighed. The plain draw deck went from 5 (5) acts of 20 to 15 (12) on
   round 4's rules.
3. **A free draw of two made the turn bigger for nothing**, and the strongest plain deck was a pile of them (2.2).
   Mend: Read Me the Rules puts a card back; Encore draws one.
4. **Nothing asked for a deck that scales, because the boss was no gate.** With every card free, Block costs only
   its place, and a plain deck with three Take Covers out-blocks a boss that counts by one. The act was then decided
   in six ordinary rooms, where a plain card is as good as an engine that needs a turn to start. Test (16.5): with
   round 5's cards and the boss counting by one, the plain cover deck clears 20 (20) acts of 20 and the routes 18
   (19) and 20 (15); with the boss no bigger than his rooms, 18 (16) against 17 (16) and 20 (17). Mend: the act has
   a gate (12.5), and with it the same decks read 2 (0) against 8 (13) and 8 (5) on those 20 seeds.

**What the routes read now** (16.3; Act 2's sizes, decks of seventeen, acts with health carried, of 40; confirm
seeds in brackets). The strongest plain decks clear 10 (8) and 3 (11). The Show clears 17 (24) and the Volume 16
(14). Neither route's readers alone nor its makers alone clear more than 3 (5).

**How a route's deck is built.** A route's deck of seventeen is the starter, two of the route's readers, two of its
makers, one Read Me the Rules and two Take Covers: what a strong player builds for an act, found by reading every
four-card build of each route's cards (the sweeps are in the seat's scratch folder). Round 4's form (three scalers,
two partners, Steel Bars and Take Cover) is kept only for the two families that are not routes. The plain decks are
round 4's four and three more built the same way round a Read Me the Rules and two Take Covers: cover (a third Take
Cover, Lean on It, Found You!, Jump Scare), scares (Steel Bars, a third Take Cover, two Jump Scares) and aimed (Steel
Bars, Found You!, two Jump Scares).

### 8.1 The Show: Hype

- **Readers.** The Unboxing and Crowd Barrier (in the route's deck), Megaphone, The Big Reveal, Cool Down: each reads
  his Hype.
- **Makers.** Turn It Up and Hype Man (in the route's deck), Wait For It, Go Viral, The Crowd Goes Wild.
- **What the player arranges.** Hype first, on turns the room still hits him. Then the readers: one aimed card does a
  turn's Fright, and Crowd Barrier puts up the bars for what it sends in.
- **What it gives that plain cards do not.** The gate, with the health to reach it. Over Act 2 its deck clears 17
  (24) acts of 40 where the best plain decks clear 10 (8) and 3 (11). From full health it beats Act 2's boss 29 (27)
  times in 40 and loses 46 (47) health doing it; the plain fright deck beats him 30 (21) times and loses 64 (64), and
  clears 3 (3) acts. At Act 3's sizes it beats the boss 26 (26) times in 40 where no plain deck beats him more than 3
  (4) times.
- **How it breaks the game a little.** Go Viral on Hype 8, then Megaphone and The Unboxing: 70 on one thing in three
  cards, and Crowd Barrier's 38 bars to hold it.
- **Its own cost (P1).** A big aimed scare overshoots, and every point past the nerve is panic: the Show's deck needs
  Duck or bars for its own noise. Its rooms cost 30 (35) health where the best plain decks' cost 21 (26) and 25 (27).
  The Big Reveal and Cool Down empty it.
- **Read three ways** (acts of 40 over Act 2; bosses of 40 from full health at Act 2's sizes, then Act 3's): with
  both halves 17 (24); 29 (27); 26 (26). Readers alone 0 (0); 0 (0); 0 (0). Makers alone 0 (0); 0 (0); 0 (0). Among
  random cards it beats 0.0% (8.3%) of 120 bosses at Act 2's sizes. It needs both halves.
- **Late decisions** (LN137): when to stop making Hype and start spending it; whether to spend it all (The Big Reveal)
  or keep it for the boss; whom the one big scare sends in, and whether the bars are there. The player who plays every
  card wins 80.0% of Act 2's fights and 3 bosses of 20 with it where the search wins 97.5% and 16: the route does not
  play itself.

### 8.2 The Volume: the turn's big noise

- **Readers.** Air Horn and Wall of Sound (in the route's deck): each reads the big noise this turn. Make Some
  Noise! doubles every Loud number of 3 or more for the fight.
- **Makers.** The big loud cards: Encore and Jump Scare (in the route's deck), Lights Out, Hype Man, I Bet I Can,
  Hello, Everybody!'s better face; and Louder!.
- **What the player arranges.** One hand with two or three big loud cards, Air Horn after them, and Wall of Sound
  last and quiet: the noise that sent the room in becomes the bars that hold it.
- **What it gives that plain cards do not.** The whole room in one cell, and the gate. Over Act 2 its deck clears 16
  (14) acts of 40 where the best plain decks clear 10 (8) and 3 (11). At Act 3's sizes it beats the boss 21 (16)
  times in 40 where no plain deck beats him more than 3 (4) times, and clears 7 (7) acts where no plain deck clears
  more than 1 (2).
- **How it breaks the game a little.** Make Some Noise!, then Lights Out and Encore: big noise 16. Air Horn puts 67
  on everything loose, and Wall of Sound is 54 bars.
- **Its own cost (P1).** The noise is panic on everything already in the cage, so the order must be exact, and a hand
  with the noise and no Wall of Sound is a burst or a dear door. Its careless player wins 59.4% of Act 3's fights and
  1 boss of 20 where its search wins 95.0% and 12: it punishes a wrong order more than any deck.
- **Read three ways** (acts of 40 over Act 2; bosses of 40 from full health at Act 2's sizes, then Act 3's): with
  both halves 16 (14); 20 (15); 21 (16). Readers alone 1 (0); 0 (0); 2 (1). Makers alone 3 (5); 8 (7); 0 (1). Among
  random cards it beats 9.2% (3.3%) of 120 bosses at Act 2's sizes.
- **The count it reads** (LN141; round 4's referee, finding T4). In round 4 Air Horn and Wall of Sound read every
  Loud played in the turn, the starter's four Surprise! among it, so the noise that had frightened the room was paid
  a second time by cards any deck holds. They now read only the noise of cards of Loud 3 or more, of which the
  starter holds none since T5 r9 (Hello, Everybody! is Loud 2 beside a Fright of 2 on what is loose: the kept card fed
  every reader, LN297). Read both ways
  on round 5's cards, with Hello at 4: with round 4's count the deck clears 14 (9) acts of 40 and
  beats 16 (13) bosses; with the big noise 16 (14) and 20 (15). The narrower count costs the route nothing and asks
  for its makers.
- **Where it is thin.** On confirm seeds its 14 acts stand three over the best plain deck's 11, inside what 40 seeds
  can tell apart, and its makers alone beat 8 (7) bosses of 40: Encore and Jump Scare are good plain cards. Its case
  rests on the three readings together, and it is the weaker of the two routes (25, open 2).

The two routes need different partners and neither feeds the other: they are two routes by the count's rule
(`routes.count`).

### 8.3 What is not a route, and why

- **The crowd in the cage** (Everybody Back In, Peer Pressure, Head Count, with Bump in the Night, Squeeze In, Last
  One In and Mixed Company). Read as a route it is under the plain decks at both sizes: no boss in 20 with its
  partners, with its scalers alone or with its partners alone, and it loses 18.7 health a won fight where the plain
  mix loses 8.7 (16.3). The cause, as a theory: its count is the push in one cell, and one cell's push
  is exactly what the bars must pay for, so the route's fuel is its own bill. Every deck makes that count, so these
  cards join any deck as the cage's readers (draft-4's finding for its own things-caged cards). The run pays for a
  crowd already: the block pays the square of a cell's heads.
- **A bank of bars** (Double Up, Rattle the Bars, Behind the Bars, Check the Locks, with Scaffolding). Under the plain
  decks at both sizes, and Rattle the Bars alone in the starter reads under a card that does nothing (16.6). The
  cause: a cell takes every bar, so bars past one cell's push are wasted unless Scaffolding is down, and a converter
  that spends them leaves the cage bare for what it just sent in. Draft-3 found the same and found the other arm too:
  a reader that leaves the bars standing is fed by the starter's own three bar cards and asks nothing. So bars are a
  core count done whole, with a multiplier, two spenders and a protector, and no route of their own.

Both are data for A3 (LN85): each has a theory, and the pool stage tests it before it retunes a card. Both still
read under the plain decks on round 5's cards and sizes (16.3: no act, no boss, and the dearest rooms of any deck).

**Carried to T5 with the forks** (round 4's referee, finding T6). The bank's theory above failed its own test: he
read the bank's deck under the arm where a cell takes only the bars it needs, and it beat no more bosses and lost
the same health. His theory in its place: bars do not bind at a boss and Fright does, and Rattle the Bars turns
bars into Fright at a half, so twenty bars are less than one Jump Scare. Its tests, for T5: Rattle the Bars at one
for one; the bank's deck with two plain scares. The crowd's theory (its fuel is its own bill) has no test yet; its
tests, for T5: the crowd's deck with the push lighter, and with no panic. Neither is run in this round.

**Read at T5 r7** (the fixer's census probes, the strongest player, 200 Hard runs an arm). Rattle the Bars at one for
one read worse than at a half (-0.45 against -0.18 fights a run over a dead card), so the rate was not the cause. The
cause the probe shows: it took every bar down as its Fright ran things into the cage, which then burst. It now takes
down half the bars and frightens every loose thing that much, as Behind the Bars turns half into Block, and it pays
(+0.08, runs won +9.5 points). The bank's deck with two plain scares and the crowd's tests are not run.

### 8.4 Trophies (L21, L28, B1.4)

- **Lift a limit of the cage, keeping a price** (L21): *Earplugs* (noise does not reach the cage: no panic from Loud,
  so he can be loud after a run-in; a big aimed scare still overshoots), *The Old Padlock* (the first door each fight
  takes only the bars it needs), *Spare Key* (holding the door costs 1 health a bar), *The Padded Cage* (the first
  burst each fight leaves nothing Cornered).
- **Change which maker is best**: *Indoor Voice*, *The Bullhorn*, *The Stick of Chalk*, *Party Popper*.
- **The Show**: *The Biscuit Tin*, *Ring Light*, *Confetti Cannon*.
- **Risk** (B1.4): *Stunt Mat*, *Double or Nothing*, *Crowd Pleaser*.
- **Variety** (L28): *Mixed Bag*: a cell of two classes or more pays double at home. Trophies push one count; this,
  Mixed Company and Never Seen Anything Like It pay for mixing.
- **Nan's three things** (story 6.4; the run's first choice, LN125): The Biscuit Tin, Party Popper and The Old Padlock:
  the Show, the Volume and the cage. T5 r9: forced on the strongest player's natural runs they win 115, 116 and 121 of
  200, no pair apart past the noise. The cage prices the Padlock with the holds and bursts its spared bars save (3.4 a
  fight, the Popper 3.1), so the player opens with it, where on the bars alone (1.5) it took the Popper in every run.
- **The Biscuit Tin with Megaphone** (round 4's referee, finding T9; LN139). With Megaphone a power, the Tin lifted
  each of the starter's four Surprise! from 5 to 8 for a whole fight for one card that then left the deck. With
  Megaphone lasting a turn, the lift is the aimed cards of the hand it is drawn in, and it holds a place every time
  it comes round. Read (16.6): the starter with Megaphone and Hype 3 from the start, beside the starter with a card
  that does nothing, under each form of the card.

### 8.5 Buffs and debuffs, each applied and read (L27)

**As built (T4).** The pack's status table is Cornered (core's `hitBonus`), Starstruck (core's `dealsLess`, one move)
and the Counting Man's count (core's `hitBonus`, 12.4). Cornered's half again of the shown hit rounds down, as
`sim.py` cuts a hit to a whole: a Cornered 9 hits 13. Spooked, a prize and Hiding are the cage's marks: kept in its
state and drawn as chips from its view (the ask `T4-cage-marks`, to graphics). A prize's lost move is core's
`hesitate`. Never Seen Anything Like It counts Cornered, Spooked, Starstruck and a prize alike. Hype is the cage's
count. Netted is A4's.

| Status | On | What it does | Applied by | Read by |
|---|---|---|---|---|
| Cornered | a thing | its hits land half again as hard until it is caged; once more for each time it gets out | a burst | Never Seen Anything Like It; The Padded Cage |
| Spooked | a thing | every Loud number lands on it twice | Creepy Mask | Never Seen Anything Like It; every loud card |
| Starstruck | a thing | its next attack lands a quarter softer, every hit of it (T5 r7) | Selfie | Never Seen Anything Like It |
| A prize | a thing | it loses its next move; a boss that counts still counts it | A Prize Nobody Asked For, You Won a House! (each used up) | Never Seen Anything Like It |
| Hiding | a thing | its intent shows a question mark | the hiders (10) | Found You!, any aimed card |
| Hype | the Beast | read by the Show's cards | 3.2 | 3.2 |
| Netted | the Beast | the guards' net: his next quiet card is Loud 2 | a guard's move (A4) | none |

No status lasts a number of turns: each ends at a cage, at the thing's next move, or with the fight.

### 8.6 Snowballing (L133)

In a fight: Hype never falls, so every reader after a maker is bigger; and a crowd near its nerve goes in together
under one loud card. In a run: big cells pay the square of their heads, and the money buys the next scaler. Each keeps
its own steep cost (P1): the Show's overshoot, the Volume's panic, one set of bars for the whole cell.

### 8.7 What the routes read, for the measure (LN14)

**As built (T4).** Three more cards are stated, for 21 scalers: Go Viral ("your Hype"), Double Take ("its Fright") and
Previously On ("cards drawn this turn"). Each grows with a count its own words name, so the count is stated
(B5.24-scales-said). `scales` reads a card's own operations at either face (`mechanics/cage/scales.ts`).

`scales`, by card. The Unboxing, Crowd Barrier, The Big Reveal, Cool Down, Megaphone, Go Viral: "your Hype". Air
Horn, Wall of Sound: "the big noise this turn". Make Some Noise!: "loud cards of 3 or more". Double Up, Rattle the
Bars, Behind the Bars, Check the Locks: "your bars". Peer Pressure, Squeeze In: "the push in the cage". Head Count:
"things in the cage". Mixed Company: "classes in the cage". Reaction Shot: "panic in the cage". Never Seen Anything
Like It: "statuses on it". Double Take: "its Fright". Previously On: "cards drawn this turn". Every other card: none.
The plan's `scalesSaid` (`bible/plan.ts`) gives each count the words a card's text says.

## 9. No safe place to wait, and no fight he cannot leave (LN152 to LN154, LN179, LN180)

**No safe place, by structure.** Nothing stops a thing's move but a shut door and a prize. v0.5's held door took a
held thing's move, and the owner waited behind it (LN179). Here every end of turn empties the cage, and whatever is
not shut in acts. Nothing pays for a turn passing, and no rule reads turns (L76).

**The prize was a safe place, and is mended at its cause** (round 4's referee, finding T2). A lost move is the one
effect in the pool that takes a thing's whole turn. In round 4 the card that gave it came round again every time,
Fright never falls, bars stand in an empty cage, and the Counting Man's count waited while he held a prize: so "he
holds a prize" stopped the threat, did not end the fight, and cost nothing more the longer it was held, which is the
row's own words. The referee's plain deck with two prizes beat every boss, and a deck of four prizes and three Take
Covers cleared every act. Three changes, none a cap:

- **A card that takes a thing's move is used up.** A Prize Nobody Asked For joins You Won a House!: a deck takes as
  many moves in a fight as it holds prize cards.
- **A boss that counts, counts the move he loses.** A prize takes his hit and not his count.
- **Too Scared to Swing is out of the pool.** It was the same effect, quiet and kept.

Read on round 5's sizes (16.6): with round 4's prize the deck of two prizes clears 18 (19) acts of 20 and the deck of
four prizes and three Take Covers 20 (20), and a line that only stalls behind them beats 12 (13) bosses of 20. With
round 5's prize each clears no act and beats no boss, by the search or by the stall. A prize is still a good card in
a room (the four-prize deck crosses six rooms for 17 (17) health): it buys a turn once.

**The safest slow lines, measured** (LN180; 16.4). Two slow players, each with the decks a slow player would choose.
The *slow* player puts every quiet card down first (bars, Block, Hype), plays a loud or aimed card only while the
bars would hold every thing in the room at once, and never plays into a cage it can see is short: bars first, a
little Block, and no hurry, as the owner played v0.5. The *stall* player is the referee's: the same, and each
lost-move card goes first on the loose thing that threatens most. Act 2's sizes but for the starter, dev seeds,
confirm in brackets:

| Deck, size of things | Line | Fights won | Health lost in a won fight | Turns | Bosses of 20 | Acts of 20 |
|---|---|---|---|---|---|---|
| starter | slow | 87.5% (86.9%) | 21.8 (21.4) | 4.5 (4.49) | 0 (0) | 0 (0) |
| starter | stall | 87.5% (86.9%) | 21.8 (21.4) | 4.5 (4.49) | 0 (0) | 0 (0) |
| starter | search | 100.0% (100.0%) | 10.5 (11.6) | 2.99 (3.02) | 20 (20) | 20 (20) |
| plain mix 17 (Act 2) | slow | 82.5% (85.0%) | 29.5 (28.4) | 6.27 (5.99) | 0 (0) | 0 (0) |
| plain mix 17 (Act 2) | stall | 85.6% (84.4%) | 26.4 (24.5) | 5.99 (5.65) | 0 (0) | 0 (0) |
| plain mix 17 (Act 2) | search | 88.8% (88.1%) | 8.7 (8.8) | 3.1 (3.11) | 2 (1) | 0 (0) |
| plain cover 17 (Act 2) | slow | 86.2% (87.5%) | 20.9 (22.1) | 8.69 (7.99) | 0 (0) | 0 (0) |
| plain cover 17 (Act 2) | stall | 87.5% (87.5%) | 16.8 (19.1) | 7.78 (7.86) | 0 (0) | 0 (0) |
| plain cover 17 (Act 2) | search | 89.4% (88.8%) | 5.6 (6.3) | 3.73 (3.58) | 3 (2) | 2 (0) |
| hype 17 (Act 2) | slow | 71.2% (70.6%) | 37.1 (35.6) | 8.87 (8.38) | 0 (0) | 0 (0) |
| hype 17 (Act 2) | stall | 72.5% (73.8%) | 32.6 (34.0) | 8.31 (8.41) | 0 (0) | 0 (0) |
| hype 17 (Act 2) | search | 97.5% (96.9%) | 10.9 (11.7) | 3.53 (3.8) | 16 (15) | 8 (13) |
| volume 17 (Act 2) | slow | 76.9% (81.2%) | 28.7 (28.8) | 7.2 (6.86) | 0 (0) | 0 (0) |
| volume 17 (Act 2) | stall | 81.2% (84.4%) | 27.5 (27.8) | 6.86 (6.78) | 0 (0) | 0 (0) |
| volume 17 (Act 2) | search | 93.8% (93.1%) | 9.0 (9.9) | 3.35 (3.44) | 10 (9) | 8 (5) |
| prize 4, cover 3 (Act 2) | slow | 84.4% (85.0%) | 25.4 (26.2) | 9.87 (9.38) | 0 (0) | 0 (0) |
| prize 4, cover 3 (Act 2) | stall | 87.5% (87.5%) | 11.7 (10.9) | 8.77 (8.39) | 0 (0) | 0 (0) |
| prize 4, cover 3 (Act 2) | search | 87.5% (87.5%) | 3.7 (3.6) | 4.89 (4.9) | 0 (0) | 0 (0) |
capped: 0 0

No slow line beats a boss or clears an act with any deck, at any size. Each wins no more fights than the search with
the same deck, pays two to seven times the health in a fight it wins, and takes half again to more than twice the
turns. What presses it: the room's hits
every turn, and a boss whose count does not wait. The safest deck for it is the plain cover deck (four Block cards
found, six in all): its slow line pays 21 (22) health a won fight where its search pays 6 (6).

**What is still a wait, and what it costs.** Bars stand in an empty cage and Hype never falls, so a turn spent
building is kept. Its price is the room's hits for that turn, and at the gate a count that rises 2 a move. That is
a price that grows only at a boss. In an ordinary room a deck with enough Block can build for as long as it likes
at a steady price: the row's "costs more the longer it is held" is met at the gate and not in a room of three
turns. The rule that would meet it everywhere was read and not taken (17, fork `left`).

**No soft lock** (LN152 to LN154). The owner's fight was a thing frightened past its nerve that burst the pen every
turn while the bars started again from none. Here:

| State | The answer he always holds |
|---|---|
| A thing in the cage past its nerve, the bars short | Hold the door, on the control, at 2 health a bar. Or Duck, a kept starter card, calms it |
| The same, and he cannot pay the door | Let it burst: it comes out at half its nerve, so it must be frightened again before it can run in, and the next end of turn is his |
| A thing that got out, Cornered | It is caged as any thing is. Its hits are worse each time it gets out, with no top, so a deck that cannot cage it loses: the fight ends by its own rules (LN43) |
| A big thing and no bars in hand | Bars stand while the cage is empty, Put Up Bars is quiet and kept, so any push is reached by quiet cards over turns, at the cost of the room's hits |
| A deck with nothing loud left in it | There is none: Hello, Everybody! is kept, so every deck frightens the whole room each time it comes round (round 4's referee, finding T8). The deck of the three kept cards alone wins every Act 1 room and loses to the boss: 87.5% (87.5%) of fights, none run to the cap; round 4's kept cards alone won none (16.6) |
| A thing that undoes Fright or bars by its own move (a guard's cut, SCP-3125) | A4 writes no thing that undoes more Fright a turn than the starter lands, or more bars a turn than the starter's three Put Up Bars put up, and what undoes work shows its answer on the screen. The cage's `check` refuses the rest in the content |

The owner's own fight, as a fixture for T4 (20.1): one hall moth, 8 bars up, frightened 3 past its nerve. Under these
rules it pushes 4 and 3 of panic against 8 bars, and the door shuts. With 4 bars up it is 3 short: the control offers
"hold the door (take 6)" and "the cage bursts (1 gets out)", and after the burst the moth stands at 4 of 8; its hit
of 4 breaks the 4 bars and none of it reaches him (A4 r3, LN704: the burst took them itself), so the bars are at none,
and the next turn's Put Up Bars and one Surprise! cage it. No fight in any reading of the simulation ran to its
cap (16.8).

## 10. Hidden intent, and the answer to it (B5.23)

Only hiders hide: the things whose page says so (the coat rack among the coats, the typewriters; story 12). A hider
shows a question mark and a **Hiding** chip. The answer is on the screen and is the player's choice: **any card he aims
at it finds it**, and its intent shows from then on (carried from v0.5). Loud alone does not find it. An aimed card has
its own price here: its noise is on the whole room. SCP-3125's hiding is the same rule kept every turn (12.4).

## 11. The example fight, as decided

Printed again from the pack as it stands (A4 r3, the integrator, 2026-12-21; LN701, LN716): the Grey Man stands in the
Counting Man's place at his size, and his antimemetic field takes a card from the hand at every second card of a turn,
so A1 r1's line (five turns, 33 health) no longer plays. A1 r1 printed this section from the pack in place of round 5's
`sim.py` (ask T7-example-stale).

Act 1's boss room, the Grey Man and two hall moths, played on the pack with dev seed 1,000,024's shuffles, on Regular, with the
starter and four finds (Found You!, Steel Bars, Turn It Up, The Unboxing): fourteen cards, 70 health. Turns 1, 2, 3
and 5 are the reference player's (the expert: T2's turn search); on turn 4 the search kept Steel Bars and the last Put
Up Bars in hand and ended the fight at 17 after a held door, so the line plays Steel Bars there, and the field pays for
it with that Put Up Bars. The fight is the example `worked-example` (`yard/games/beast/examples/cards.ts`), which
states the three shuffles (the first two dev seed 1,000,024's, the third the one the example's own seed rolls for the
cards this line leaves) and plays every step below through the real `step`; the field's picks are the example's own
seed's, and its checks name each card the field takes. `pnpm play --game beast --example worked-example` deals it. It takes five turns and ends at 33, with 25 money.

| | Nerve | Push, class | Intents, in turn |
|---|---|---|---|
| The Grey Man | 68 | 23, Keter | hits 6, 8, 4 twice, 14, and 1 harder each move: he counts. His field: every second card played in a turn throws one from the hand, at random |
| A hall moth | 8 | 4, Safe | hits 4, 6 |

**Turn 1.** Hand: Put Up Bars ×2, Surprise!, Steel Bars, Duck (the shuffle dealt no Duck in the top five, so the first
one moved up). Shown: the Grey Man 6, each moth 4.

- Duck: Block 5. Surprise! on a moth: 6 of 8, and its noise is 1 on the Grey Man and the other moth. **It is the
  second card: the field takes the second Put Up Bars.**
- Steel Bars and Put Up Bars: bars 15, standing in an empty cage. The fourth card leaves no hand to take from.
- End turn: the empty cage keeps its bars. 14 into Block 5: health 61.

**Turn 2.** Hand: The Unboxing, Turn It Up, Duck, Put Up Bars, Found You!. Shown: the Grey Man 9.

- Found You! on him: 9 and its Loud 2, 12 of 68. Its noise takes the frightened moth to its nerve: **it runs in**,
  push 4 against 15 bars.
- The Unboxing on the other moth: 6 for Hype 0, and its noise: 10 of 8. **It runs in too**, and the field takes the
  last Put Up Bars.
- Duck calms the cage: push 8, Block 5. Turn It Up: Hype 3, which draws nothing (a card for every 4 Hype), and its
  noise puts a point of panic back on each moth: push 10.
- End turn: **the door shuts on both**, one cell of two, and the cell takes every bar. He hits 9 into Block 5: health 57.

**Turn 3.** Hand: Surprise! ×3, Hello, Everybody!, Put Up Bars. Shown: the Grey Man 6 twice.

- Two Surprise!: 26 of 68, and **the field takes the third**. Hello, Everybody!: 30. Put Up Bars: bars 6.
- End turn: no Duck in hand, so he hits twice into no Block: health 45.

**Turn 4.** Hand: Put Up Bars ×2, Turn It Up, Found You!, Duck. Shown: the Grey Man 17.

- Found You!: 41. Duck: Block 5, and **the field takes a Put Up Bars**. Turn It Up: Hype 6, **a card drawn** (Steel
  Bars), and 42.
- Steel Bars: bars 15, and **the field takes the last Put Up Bars**: the hand is spent.
- End turn: he hits 17 into Block 5: health 33.

**Turn 5.** Hand: Surprise!, The Unboxing, Duck ×2, Steel Bars. Shown: the Grey Man 10.

- The Unboxing reads Hype 6: 6 and 3 for each, 24, and its noise: 67 of 68.
- Steel Bars: bars 24, and **the field takes a Duck**.
- Surprise!: 73 of 68. **He runs in**, five past his nerve: push 28 against 24 bars. Duck takes the panic off: push 23,
  Block 5.
- End turn: the door shuts on him. The room is clear on turn 5 at 33 of 70: a cell of two and a cell of one, 5 prize
  money, and 20 for an act's boss.

What each turn asked: on turn 1 to build bars and Block before anything is in the cage, with the field taking the
third card of five; on turn 2 which card to play second, since the card after it goes, and the calm that let Turn It
Up's noise land; on turns 3 and 4 how much Fright to buy with health while his count grows, with every second card
costing one of the hand; on turn 5 which card runs him in, and the bars high enough before he does.

## 12. The world around the cage

### 12.1 The built things of a fight (story 12)

| Thing | Its place in the mechanic |
|---|---|
| **a cage** | One stands open in every fight, with its bars. Its door shuts at the end of a turn when the bars hold, or when he holds it. What is behind it is out of the fight and goes to a cell on his block |
| **a chalk mark** | A mark on each cell's door at home for each row climbed since it shut (section 5). It is the cell's record, and no rule reads it. *The Stick of Chalk* draws it in a fight |
| **a door** | The end of the turn: it shuts, he holds it, or the cage bursts. The Porter opens the room's doors in the last fight (12.4) |
| **his camera** | Set down on the cage while he works (T6's picture). It does nothing: no card is made with it, and it is no resource |
| **a net** | How the Site's people fight him: Netted on the Beast, and a guard's *Cut the Bars* takes bars off the cage |
| **a shelter door** | Marked, never fought (A4) |

### 12.2 What is made from what

| Made | From |
|---|---|
| A cell | A shut door and everyone behind it ("That's two guards in one cell, with a chalk mark on the door for each of them.") |
| Prize money | The block pays as a fight closes: the square of each new cell's head count. A won dare pays. Pockets and drains, as the story has them |
| A trophy | Hard rooms, Stores, boss rooms |
| A card's better face | Ruth reading its page at a Rest room: the chassis's tier |
| Nan's stock | Prize money, at the tray lift's hatch |
| Nan's three things | One trophy for each lean (8.4) |

### 12.3 Between fights (B5.14-office)

The cage sells nothing between fights and has no `hub`. The scarce services are the story's rooms on the plan: a Rest
room (sleep, or Ruth reads a card its page: one or the other, the map's `either` stop, LN125) and a Shop room (Nan's
hatch, the same in every act). Each is a stop taken at the cost of another stop, timed by the route (12.6). Nan never
takes out Put Up Bars, Duck or Hello, Everybody!, and her page says why ("He needs those."). The block is run state: its cells, each with
its head count and its days. The run line carries it ("9 cells, the biggest of four things").

### 12.4 The bosses, as the rules hold them (LN74, LN196 to LN198)

**A4 r3 (2026-12-21; LN696 to LN702, LN705, LN716, LN741).** Act 1's boss is the Grey Man, in the Counting Man's place
at his size, and he counts as the Counting Man did (the bullet below holds for him). He also carries the weaker
antimemetic field: while he stands on the board, every second card played in a turn throws a card from the hand to the discard
pile at random, said with the card it takes, and shown on his plate as a trait before the fight (`mechanics/cage/field.ts`;
`fieldPick` rolls on core's `handPick` key, so an example can state the pick). Act 2's boss is O-5, the Director
renamed. Act 3's boss is the Doorman, the Porter's place made a fight: the Doorman alone; shut in, he unlocks his own
cell at once, says his line, and is out the turn after as the Doorman Unlocked, bigger, counting by two and calling things
in, with the Porter's door-opening move (`open`) as All Doors Open; shut that one in and the act is won
(`mechanics/cage/gate.ts`). SCP-3125 is optional after him (LN697): its part carries the same field at strength one (a
card thrown for each card played), and once it is shut in (out of the fight, so it neither hits nor grows: LN705) the
field drops and the scripted turns play (`mechanics/cage/gate.ts`, `content/act3/script.ts`). The bullets below are T3's directions, kept as
written; where they name the Counting Man, the Director or the Porter, they mean these.

**As built (T4).** The cage writes the Counting Man's count (LN249). At each turn's start it counts on once for each
move he had in the turn before, made or lost to a prize, as core's `hitBonus` under the count's status. Core's
`hesitate` skips a hesitating thing's whole move, so a count written inside his move would be lost with it. A thing
that came in after the fight's start has no move to count until a turn later. The Porter's `open` and SCP-3125's
`forget` are A4's: `cage.check` refuses a move that uses them until A4 builds them.

Directions for A4. The first is simulated.

- **The Counting Man** (Act 1, Keter). He threatens from his first turn and counts: each move hits harder than the
  last. **He counts a move he loses too** (round 5): a prize takes his hit and not his count, so no card makes him
  wait (section 9). The cage writes the count at each turn's start, for a move made or lost. Caught by bars built
  in an empty cage over two turns and one big turn of scares, by Hype turned into Fright and bars, or by one loud hand
  and a Wall of Sound. A strong deck may send him in on the first turn;
  nothing forbids it.
- **An act's boss is its gate** (round 5; 8.0, 12.5). He is bigger than his act's rooms by more than the rooms grew,
  and from Act 2 on he counts by two. A boss that counts by one is out-blocked by a plain deck with three Take Covers,
  and then the act is decided in ordinary rooms, where plain cards are as good as an engine.
- **The Director** (Act 2, Safe). The bravest thing in the game: the highest nerve for her class. Her guards cut bars
  and net him. Her own ramp is hers to write, and she never mends her nerve by more than the starter lands in a turn
  (section 9).
- **SCP-3125** (Act 3, the last boss; the wiki's own text, credited). Nobody who sees it remembers it. It hides (10),
  and it is found again only on a turn a card is aimed at it. On a turn no card is aimed at it, it forgets him a
  little: some of the Fright on it is gone, never more than the starter lands in a turn, and its plate says so before
  the turn ends. So it cannot be waited out. Its fight is a real fight, won by caging it at the gate. The video that
  finishes it is the ending's, after the fight, and no move in it (LN197).
- **The Porter.** He has no nerve and is never frightened. His move *After you* opens a door of the room: one thing the
  run walked past comes through and acts a turn later (story 6.2). He never opens the cage, and never makes that move
  twice running. He goes through last: when nothing else is loose, he walks into the empty cage at the end of the
  turn, as his manners make him, and the door shuts on him if the bars hold his push.

### 12.5 What grows from act to act

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A room's things: nerve and push | as 16.1 writes them | 1.5 times | 1.7 times |
| The act's boss: nerve and push | as 16.1 writes him | 1.5 times, as his rooms (fork `gate`, closed on boss-as-rooms at T5 r7; was 2.0) | 1.7 times (was 2.2) |
| The boss's count | 1 harder each move | 2 harder | 2 harder |
| Hits | as written | a sixth harder | three tenths harder |
| Heads in a room | two or three | three or four | four to six, and one for each Hard room walked past at the gate |
| His health | 70 | 70 | 70 |

**A4 r3, the fixer (2026-12-21; LN746).** O-5 and the SCPs of the Hard rooms of Acts 2 and 3 no longer grow as this
table says. Each is sized past a drawing deck's big turn, at rough numbers that the Hard tuning stage sizes:

- O-5 has 200 nerve and 30 push. She still stands after a first turn of 190 Fright with 60 bars up.
- The SCPs of Act 2's Hard rooms have 155 to 170 nerve, more than a turn of 150 Fright.
- The SCPs of Act 3's Hard rooms have 255 to 270 nerve, more than a turn of 250 Fright.

The numbers are in `content/act2/things.ts` (`BIG_TURN`) and `content/act3/things.ts` (`ELITE_TURN`).

**Round 5 moved these, and this is the round's largest change.** Round 4 grew every thing of an act alike (2.2 and 2.6
times) and read a deck at the boss from full health. Its referee read whole acts with health carried (finding T1):
at that size no deck cleared one, and at the size where a plain deck cleared half, the route decks cleared fewer.
Section 8.0 has the causes. The one that is about sizes: with rooms as big as the boss and a boss that counts by one,
an act is six rooms' worth of hits and a boss a plain deck can out-block, so the deck that holds the most Block wins
it and nothing asks for a deck that scales. Now the rooms grow less than the boss and the boss counts faster. The
number a deck's growth must meet is the boss's nerve in the turns his count allows, with his push in bars on the turn
he runs in, and the rooms before him are sized so that a deck built for him arrives able to try.

The starter lands about 14 Fright a turn on one thing and puts up about 9 bars. At Act 2's sizes no plain deck of
seventeen clears more than about a quarter of its acts, and the two routes clear four to six in ten (16.3). A4 and A6
set the game's sizes; what they keep from this table is its shape: a gate at the end of the act that plain cards do
not pass.

### 12.6 The run on the Site's plan (LN21, LN22, LN33, LN39, LN125)

Carried from round 3's section 10.6, which the owner did not fault, in the map's terms as the core holds them now
(`MapRules`, `yard/packages/core/src/content.ts`; the worked example is `yard/games/stub-map/content/plan.ts`). A1
writes it in the content's `map` with a test that every seed's act meets it; T4 reads it in the text game; T7 draws it
over the floor's plan.

- **Rows.** `rows: 11`: the story's rows 1 to 11. The core counts from the first row a player chooses, so the story's
  row n is the core's row n - 1. The stair (the act's boss) stands alone after them.
- **Widths.** `width: [3, 4]`; a `through` row holds one.
- **Kinds.**

| Id | Word on the plan | `does` | Weight | Stands on |
|---|---|---|---|---|
| `fight` | Fight | `fight`, tier `normal`, from the act's pool; `dealt: "entered"`, each piece no lower than its own row (`caseRows`), a follow-up only after its first piece (`follows`) | 10 | the story's rows 2 to 9 |
| `hard` | Hard fight | `fight`, tier `elite`, its own pool (the act's three hard pieces); walked past, it sets its `passed` flag | 16, held to three by `counts` | the story's rows 7 to 9; never two in a row |
| `unknown` | Unknown | `fight`, tier `normal`, its own pool (the act's Unknown rooms); `hidden: true`, `dealt: "entered"` | 5 | the story's rows 2 to 9 |
| `stores` | Stores | `prize`, a choice of two trophies, one taken or both left (`relics: 2`; T5 r8: one at no cost was no choice, LN319) | 2 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `rest` | Rest | `either` of `rest` and `study`: he sleeps, or Ruth reads three cards their pages (LN125; T5 r9) | 3 | the story's rows 4, 5 and 7 to 9, and the whole Rest row; never two in a row |
| `shop` | Shop | `fence`: Nan's hatch | 3 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `open` | Fight | its own pool, the act's cold opens | spine | the story's row 1 |
| `middle` | Fight | its own pool of one, the midpoint; `named: true` | spine | the story's row 6 |
| `post` | Fight | its own pool of one, the late scene; `named: true` | spine | the story's row 10 |

- **Spacing.** `through: { 0: "open", 5: "middle", 9: "post", 10: "rest" }`; `beforeLast: ["rest"]` (the Rest row under the stair, one room every route meets: T5 r5 found a row of Rest rooms off the one guard post a chooser with one choice);
  `from: { unknown: 1, hard: 6, rest: 3, shop: 3, stores: 3 }` (no service before the story's row 4; Hard rooms from
  row 7, no lower than their pieces, LN33); `notTwice: ["hard", "rest", "shop", "stores"]`.
- **Counts** (LN39): `counts: { hard: { least: 3, most: 3, ways: 2 } }`: three Hard rooms on every plan, each reached by
  more than one way, so which to leave for the gate is a choice on every floor.
- **Scenes** by row, `caseRows` and `follows` as the story's 7.1 to 7.3 give them. The call is told once, in the
  intro (LN119).
- **`post` is worded Fight**, as `open` and `middle` are: the open ask `T7-post-word` asks it, and the room's own name
  is on the plan.
- **A harder fight pays more.** A Hard room pays a trophy beside the plain reward, and its things come in threes with
  a Keter among them, so its cells are bigger and the square pays more. Walked past, its flag brings its thing to the
  gate (`passed`, `EnemySlot.ifFlag`), the plan draws a chalk arrow on the room, and the top bar counts them.

## 13. The contract with the engine (the gate's first part; `docs/yard/harness/X4-contract.md`)

Two modules, apart. `cage` has the role defining. `dare` has the role risk and writes none of `cage`'s state. Every
member is in core as built ("What HR-A added" and before). No new core member is asked. Round 4's referee found two
paths that did not fit (G1, G2), and the session failed the gate's first part on them: 13.5 says how each is mended
inside the contract as built.

### 13.1 `cage`, the defining module

**As built (T4).** The module is `mechanics/cage/index.ts`. Its rules are pure functions on a port
(`mechanics/cage/rules.ts`, `CagePort`), and every shape is in `mechanics/types.ts`. What changed from this table as
round 5 wrote it:

- The card words are `CageCardEv`'s. `power` is split into `scaffold`, `echo`, `wild` and `amp`. `scareLoose`,
  `prizeAll`, `doubleHype`, `drawByDrawn` and `draw` are added. `scareByLoud` and `barsByLoud` are named
  `scareByNoise` and `barsByNoise`. `stun` is gone with Too Scared to Swing.
- A reader with a floor is two operations. Every card ends with `loud`. A card's draw is the cage's.
- The turn end appends marks and tells no `door` events (13.2).
- Spooked and a prize are the cage's marks.
- There is no `aimable` member.
- The module declares its `counts`.

| Member | What it does |
|---|---|
| `role`, `secondWay`, `atZero` | defining; `false`; `"stays"`: a thing at its nerve stays on the board, in the cage, until the end of the turn removes it, and no card can aim at it: the module states no `aimable`, and core's default aims at no thing at 0, which is every thing in the cage |
| nerve | **Nerve is the chassis's health under the game's word.** A thing's nerve left is its `hp`. Every Fright is the cage's own event (`cardOp`), lowering it through core's `loseHp` with the card as its source (LN36, LN115). Health stops at 0, so the Fright past the nerve is the cage's own count, panic |
| `writes` | `cage`: the bars, who is in the cage, each thing's panic, Hype, the turn's big noise, Louder! and Megaphone this turn, the powers down, the Spooked and the prized, how often each thing got out, the hiders found, the cards a card drew this turn, the loud cards played this turn, the turn's marks, the cells, the dares taken (told by each dare card's own `dared`), the once-a-fight trophies spent, the things the fight wrote and when each arrival came. The chassis's parts: `enemies` (Fright through `loseHp`; a burst's half nerve through `healEnemy`); `statuses` (Cornered, core's `hitBonus`, sized from the thing's shown hit and sized again as its intent changes, stacking; Starstruck, core's `dealsLess`, one move; the Counting Man's count, `hitBonus`); `intents` (a prize, core's `hesitate`); `defeated` (`defeatEnemies(es, uids, "caged")`); `arrivals` (a boss's call, `addEnemy`); `hand` (draws); `health` (a held door, core's `loseHp` on the player, which Block does not stop) |
| `tuning`, `rules` | panic a point a point; a cell takes every bar; the door's 2 health a bar; a burst's half nerve and its Cornered; Cornered's half again; the hand's five and the three kept cards. One rule an entry, as section 2. The numbers and switches are `CageTuning`, under `content.tuning.mech.cage`, so a fork's arm reaches each by path |
| `check` | every enemy has a class and a push in its `mech.cage` data; every card carries `mech.cage` and ends with the cage's `loud`, its `n` the card's Loud; every card's `mech` operation names an event the cage knows; every aimed card carries `aimed`; no card or status lowers a thing's health but as Fright; every power and used-up card says so; Put Up Bars, Duck and Hello, Everybody! are `kept`; every card that takes a thing's move and every dare card is used up; no card may be played on one loose thing and not on another (13.5); no enemy move mends more nerve or cuts more bars than section 9 allows, and none uses a word A4 has not built (`open`, `forget`); no status counts turns |
| `init` | an empty cage: no bars, Hype 0 (The Biscuit Tin's where he holds it), no power down, the things the fight writes counted from the case's enemies, its written waves and the things its boss can call (the case's `mech.cage.calls`); the first hand's quiet Block card (it orders the draw pile and changes no card). The run's trophies are read at each call (`trophiesOf`) |
| `run` | `init`: an empty block. `close`, on a win and on a loss (LN229): the fight's cells to the block, each with its heads, its kinds, its classes, the plan's row and whether A Hundred Days shut it; on a win, prize money by the square of each head count (`gainGold`), a cell of two classes or more doubled under Mixed Bag. `carried`: "9 cells, the biggest of four things" |
| `hub` | none (B5.14-office) |
| `hooks.turnStart` | the turn's big noise, Louder!, Megaphone, the cards drawn and the loud cards played back to none; the turn's marks emptied; a Cornered thing's stacks sized again from its new intent; the count (12.4: once for each move of the turn before, made or lost to a prize). SCP-3125's forgetting is A4's `forget` |
| a card's word to it | `{ op: "mech", id: "cage", ev, n, target? }` (`cardOp`), `ev` one of `CageCardEv` (each word's meaning in its comment). Aimed, on the card's target: `aimed` (leads every aimed card: it finds a hider and carries Megaphone), `scare`, `spook`, `star`, `prize`, `scareByHype`, `scareByPush`, `scareByStatuses`, `doubleFright`. Not aimed: `loud` (last on every card, 0 for a quiet one), `scareLoose`, `bars`, `hype`, `draw`, `calm`, `prizeAll`; the powers `scaffold`, `echo`, `wild`, `amp`; for the turn, `megaphone` and `louder`; the readers `barsByHype`, `reveal`, `cooldown`, `doubleHype`, `hypeByPanic`, `scareByNoise`, `barsByNoise`, `double`, `rattle`, `behind`, `drawByBars`, `barsByPush`, `drawByHeads`, `barsByClasses`, `drawByDrawn`; the cash-ins the module aims, `runNow` (Last One In), `shutNow` (Slam the Door) and `lockOne` (A Hundred Days); and `dared` (a dare card's own word to the cage: one more dare taken). A reader with a floor is two operations, the floor first (The Unboxing: `scare` 6, then `scareByHype` 3). Block and the card put back are the chassis's (`block`, `topdeck`). Every draw a card makes is the cage's `draw`, so the cage counts them for Previously On. **The run-in happens inside `cardOp.apply`**: at each card's last operation, `loud`, the noise lands, and then every loose thing at its nerve runs in, with Everybody Back In's Fright, until no one else runs |
| `hooks.turnEnd(payload)` | the end of the turn: fork `left`'s arms first; an empty cage keeps its bars; with the bars covering the push, or the payload `hold`, the door's mark goes on the turn's marks and then one `defeatEnemies(es, cell, "caged")`, with the held door's health past Block; else the burst's mark and the burst. Nothing runs in at the turn's end. No `door` event is told again: the dare reads the marks (13.2). The cage's public events are `ran`, `shut` (its number the head count), `held`, `burst`, `locked`, `calmed`, `cut`, `arrived`, `found`, `prized`, `panicked`, `barsUp`, `barsDown`, `hypeUp`, `hypeSpent`, `power`, `megaphone`, `louder` and `counted`, each with `about.foe` where it names one thing |
| `enemyOp` | `cut` (a guard: bars down by n), `call` (a boss: the nth thing of the case's call list arrives through core's `addEnemy`, just in, each at most once a fight). `open` (the Porter: one thing walked past comes through, just in) and `forget` (SCP-3125) are A4's: `check` refuses a move that uses them until A4 builds them |
| `canPlay` | refuses a card by the room and never by its target: A Hundred Days while the cage is empty; Last One In while no loose thing is at half its nerve or more |
| `endTurn` | two payloads. `press`: the door shuts if the bars hold, and the cage bursts if they do not. `hold`: the door is held, listed only when the bars are short and the price leaves him alive. `name`: "End turn: shut the door on two", "End turn: hold the door (take 4)", "End turn: the cage bursts (2 get out)", and plain "End turn" for an empty cage. `none`: `press`. `problem`: a payload not on the menu, in the words of `REFUSED` (`mechanics/cage/words.ts`). `search.seeds`: the menu; no `grow` (cards are the chassis's plays, and the search's beam grows the turn's order) |
| `draw` | none: the chassis's five |
| `intentHidden` | a hider no card has been aimed at this fight; SCP-3125, any turn no card has been aimed at it (A4's) |
| `progress` | things caged over every thing the fight writes: the case's things, its written waves and its call list, all counted as the fight starts, so an arrival does not lower it; a burst takes back no cage, so it never falls |
| `value` | in health, at the leaf, which the search reads after the turn's end and the things' turn with the hand discarded and the cage empty (core `Mechanic.value`; LN354, T5 r7): each caged thing worth more than the room that walks in after it (HR-A's note, LN38); Fright on a loose thing by its share of its nerve; bars standing, half a bar for each point of push of what is loose; a Cornered thing by its worse hits; Hype by the readers the deck holds; a power down by the turns left. Health paid at a door is the chassis's health at the leaf after it. Only the cells' prize money is multiplied by the game's `runWorth` |
| `cardWorth` | what one play of a card does through the cage, in health, for the run policy's draft, shop and Rest (core `Mechanic.cardWorth`; T5 r8, ask T5-run-blind): each operation priced from the rules on the fight the pack's numbers give (a regular thing's nerve and push, the starter's Loud, bars and big card a hand, the Tin's Hype), as `relicWorth` prices a trophy; the dare prices a bet by its pay against its forfeit |
| `scales` | 8.7, read from the card's own operations at either face (`mechanics/cage/scales.ts`) |
| `counts` | seven, each a `CountDef` with its sentence, its claims and its core mechanic, "the cage" or "the show" (`mechanics/cage/counts.ts`; 2.9) |
| `cardText`, `tierWord` | the words of every card, for every card carries `mech.cage`: its act, "Used up." where it is, and its Loud last, "Loud N." or "Quiet."; no tier word |
| `observe`, `narrate`, `tell` | the cage (bars over push, who is in it), each thing's nerve, panic and push, Cornered, and the cage's marks (Spooked, a prize, Hiding); "The moth runs into the cage." "The door shuts on two chairs and a guard." "He holds the door: 4." "The cage bursts." |

### 13.2 `dare`, the risk module

**As built (T4).** LN248 (G3 of round 5's referee): a door in the middle of a turn that takes the room's last thing
wins the fight at once in core. No turn end runs, and a later operation on the same card does not fire. So the dare
hears no event. It reads the cage's turn marks, and judges at its turn end and in its `run.close`, which core runs as
the fight closes, before the case pays. It states no `cleared` say: a say holds a room open only by bringing someone
in, and the dare brings no one (T4 round 2; the gate's probe cannot clear a room that `atZero: "stays"` keeps, ask
`T4-cleared-stays`). It no longer reads the chassis's count of things caged. The module is
`mechanics/dare/index.ts`, and its judging is a pure function (`mechanics/dare/judge.ts`).

v0.5's module, with two changes: it judges a dare at the next door, not at the end of the turn after it is taken
(section 6), and a dare card is used up. Its own list. `{ op: "mech", id: "dare", ev: "bet", n }` opens a dare, its
forfeit raised by the step for each dare open. `turnEnd` judges each open dare by the turn's marks: a won one pays prize
money (twice under Double or Nothing), and a lost one books its forfeit. `turnStart` lands the forfeits due (`dealHit`, no attacker; The Stunt Mat takes the first each
fight). `run.close`, on a win and on a loss (LN229), judges a won fight's dares still open by the turn's marks, as the
room clears, and owes what was lost. `value` prices open dares
and forfeits. `counts`: the open dares. `scales`: none. `writes`: `dare` only.

**Which door judges which dare.** The cage keeps the turn's marks (`CageState.marks`; types.ts `TurnMark`): one for
each door, held, shut in the middle of the turn or shut at its end, and one for each burst, in the order they
happened. It puts each mark on the list before it cages anyone, so a door that clears the room is on the list before
the fight closes. It empties the list at its turn start. `dare` reads the list through `turnMarks(es)` and writes none
of it (13.3). As a bet is taken, the dare notes how many marks there are; a dare carried into a later turn reads from
that turn's first mark. The first mark at its place or after it judges it: a door of at least its bet wins it, a
smaller door loses it, and a burst loses it. With no such mark it stays open. So of two doors after a dare in one
turn, the first judges it, and a door shut before the dare never does. Slam the Door on an empty cage or on short bars
shuts nothing and leaves no mark (LN249). The dare judges at its turn end, which core runs after the cage's, and in its
`run.close` as a won fight closes, before the case pays; a dare judged at a turn's end is not judged again.

### 13.3 The gate's third part (L62), by structure and by test

**As built (T4).** The cage counts the dares taken from each dare card's own `dared` operation, not from a public
event. `dare` reads the cage's turn marks (13.2) and writes none of them, and the engine's L62 comparison holds that.

- **Structure.** `dare` keeps only its own list and is given only its own state. Its `writes` names nothing of
  `cage`'s. It never opens, empties or weakens a cage, never moves a bar, a Fright or a Hype. A lost dare costs health
  and a won one pays money, both through the chassis. A dare card's bars or Hype are put up by `cage` from the card's
  `cage` operation. Crowd Pleaser's Hype is the cage's to give: the cage counts the dares taken from each dare card's
  own `dared` operation. `dare` reads the cage's turn marks and writes none of them.
- **Test.** `cage`'s fight and run state, as JSON, are byte-equal before and after every member of `dare` the engine
  calls, on a fight that takes, wins and loses dares and clears a room with one open; and a planted `dare` that takes
  one bar off the cage when it bills is stopped by the engine's L62 comparison (`mechanic.contract`'s probe).

### 13.4 Asks

**As built (T4).** One ask more, filed by T4 to graphics: `T4-cage-marks`. The paths are proved in
`test/paths.test.ts`. Round 5's second path, the door heard by `dare` at the turn's end, is no core path now: `dare`
reads the cage's marks, the same state core hands it (13.2). LN248 adds a fifth path, a door that clears the room
(2 below, numbered as the tests number it), and the build adds two more (5 and 6).

- **Filed** (`run/asks.jsonl`), to graphics: `T3-cage-screen` (round 4). The fight's screen for the cage, with
  the pictures the game already has (LN200): the cage's plate as bars over push, red when short; a nerve bar that runs
  past its end for panic; a thing's push by its class mark; the end-turn control with two ends when the cage is short,
  each with its price; the Cornered chip. The held door, the days on it and the pot are no longer drawn. And
  `T3-noise-count` (round 5): the turn's big noise as a number on the speaker by the cage, in a deck that reads it
  (2.9), and a put-back choice drawn as the shell draws core's `topdeck`. And `T4-cage-marks` (T4): Spooked and a prize,
  the cage's marks, drawn as chips from its view.
- **Standing, to the harness:** `T3-refill-line` (the growth line read in the shape the routes measure uses for a game
  whose things stay at 0; section 25, open 1) and `T5-search-order` (the reference player's search dropping lines that
  put the bars up first). The second binds less here: with the door, a line whose bars are not up yet reads as a few
  health and not as a burst, so the beam keeps it. T5 says whether it still binds.
- **The paths T4 proves before the cage leans on them**, in `test/paths.test.ts` (`path N:`), on core with a
  throwaway pair of modules. Each path whose test fails is an ask to the harness.
  1. A cage in the middle of the turn from `cardOp.apply` (Slam the Door, A Hundred Days; v0.5 only ever caged at the
     end of the turn). The fight goes on while others stand.
  2. That door taking the room's last thing (LN248). The fight is won before any turn end. The risk module's
     `cleared` say runs before the fight closes, and it reads the defining module's state as `cardOp.apply` left it,
     the door's mark on it. The risk module's `turnEnd` does not run. Both modules' `run.close` run, and read the same
     state. `dare` judges there, in its `run.close`, and states no say (13.2).
  3. An arrival from `enemyOp.apply` through `addEnemy`: it shows its intent and acts a turn later.
  4. The door's health through `loseHp` on the player, past Block, with Block unchanged.
  5. A card of the cage's `draw`, core's `topdeck` and the cage's `loud`: the last operation runs after the hand choice.
  6. A prize: `hesitate` skips the thing's whole move, and the defining module's turn start then adds `hitBonus`
     stacks that its next hit carries.

  Round 4's buildable judge read the first, third and fourth from core's source as holding.

### 13.5 The two paths round 4 left out, mended (the gate's first part)

**As built (T4).** G1's mend is the turn's marks (13.2), not `door` events told again at the turn's end. The marks also
carry G3 (LN248): a door in the middle of a turn that clears the room. G2 stands as written. The module's two picks
break a tie by the first: the first in the cage, the first on the board (LN249).

Both were read against core's source again in this round (`packages/core/src/mechanic.ts`): `runTurnEnd` sets what is
heard only while the defining module's `turnEnd` runs; `canPlay(es, s, card, face)` is not given a target and
`aimable(es, s, enemy)` is not given a card.

**G1 and G3. A door shut in the middle of a turn judges the dare.** `emitMech` reaches the risk module only from inside
the cage's turn end, so a `shut` that Slam the Door or A Hundred Days emits from `cardOp.apply` is logged and never
heard. When that door takes the room's last thing, core wins the fight at once: no turn end runs, and a later operation
on the same card does not fire (G3, LN248). The mend is the cage's own and needs no core member. The cage keeps the
turn's marks, one for each door and each burst in the order they happened, and puts each on the list before it cages
anyone. `dare` reads them (`turnMarks`) at its turn end and in its `run.close`, which core runs as the fight closes,
before the case pays. `shut` stays what the log and the screen say as a door shuts. 13.2 says which door judges which dare. Promise
19's proof has the fights: a dare met by a door slammed in the middle of the turn; a dare taken after such a door and
not judged by it; and a door in the middle of a turn that clears the room, one dare met by it and one lost to it, judged
as the fight closes, before the case pays.

**G2. No card is refused by its target.** Round 4 had three cards that could be played on a thing at half its nerve
and not on a thing under it. No member can say that: a module can refuse a card for the whole room, or a thing for
every card. Round 5 has no such card. A Hundred Days and Last One In name no thing: the module picks it by a rule the
card states (the hardest pusher in the cage, the first in on a tie; the loose thing of most nerve among those at half
or more, the first on the board on a tie), and
`canPlay` refuses each while no thing fits. Too Scared to Swing is out of the pool. `cage.check` refuses a card
that may be played on one loose thing and not on another, so A3 cannot write one back without an ask to the harness
for `aimable` given the card.

## 14. What it costs to build (the research's engine account, `engine-costs.md` section 3)

| Part | The research's kind | Size |
|---|---|---|
| A thing taken out of a fight without dying | row 1: off the board, caged | S, built (HR-A) |
| A hold that can fail, shown failing | row 2: bars over push, the door, a burst | S, in the module |
| A fight won when every thing is held | row 4: the cleared room ends it | S, nothing new |
| A counter on screen | row 7: bars over push, Hype, Cornered | S |
| A run-level collection | row 6: the block, closed at each won fight | S |
| `cage` | the defining module: the run-in inside `cardOp`, the end of the turn's two payloads, panic, Cornered, the readers, `value` | M |
| `dare` | v0.5's module, judged at the next shut | S |
| The map | none new: core's `MapRules` as merged | none |
| The client | the cage's plate, the panic past the bar, the two ends on the control, chips | M, T7's |

The turn is a card tree with at most two end-turn payloads, each scored: no slots, no payload of cards and no `grow`.

## 15. The copy checks (research section 2.3), and the names

Each line names the outside work by its row in the research's belongs lists, where the work itself is named.

- **The thrown ball and its shakes; the thrown sphere** (`capture-23`, `capture-2`). No throw and no chance: the cage
  holds by a number shown all turn.
- **The recording turn; the camera that makes cards** (`capture-26`, `comedy-39`). The camera does nothing.
- **The trap item; the vacuum's tug; the wrangle and its rifts** (research 2.3, capture). Nothing is lured into a set
  trap, and there is no tug and no rift: everything frightened enough runs into one cage whose bars must hold the sum.
- **The spare; the negotiation** (research 2.3, capture). No mercy meter and no talk: Fright is the only way in.
- **The shaped hold** (research 2.3, capture). No shapes: the cage holds by one number.
- **Work orders and meltdowns; followers; books made of guests** (`genre-8`, `comedy-17`). A caged thing works for no
  one, becomes no card, and never gets out of a cell.
- **Exile until the holder leaves; the dormant minion** (research 2.3, capture; `waiting-7`). A cell is not held by a
  card staying in play, and nothing wakes at a count.
- **The board games' seals and outbreaks.** No shared outbreak track: a burst is one cage's, once.
- **A views quota scaled by danger** (research 2.3, comedy). Hype is no quota and nothing is owed to it.
- **Every cage released at once** (`comedy-28`). The Porter opens one door of the room at a time, and never a cell.
- **Fear harvested as power** (`comedy-29`). Fright is not harvested: only Reaction Shot turns panic into Hype, one
  card.
- **Respawn tickets; the collect-them-all containment game** (research 2.3, genre). Neither.
- **A system AI hosting a dungeon as a game show; the share-or-take finale.** The host is the hero and an anomaly,
  nothing is lethal to the things, and no finale splits a pot.
- **The reference game.** No energy: every card is free. The turn's limit is the noise after a run-in and the bars at
  the end of the turn, not a cost against intents. A door held with health is this game's own.
- **The yard's own games.** Not the first game's symbols filling a case's steps, and not the second game's row fired
  left to right: cards are played one at a time, in any order, on things, and the room runs in by its own nerve. The
  hero wants to cage, which neither earlier hero wanted. The run is the Site's plan.
- **The house SCP game.** Not public tokens racing to a threshold by class: Fright is each thing's own, against its own
  nerve. No shared breach counter and no duel. Class is what a thing takes to hold.

**Names.** `python3 yard/tools/research/titles.py --dir docs/yard/beast/research check` on the 53 card names, the 15
trophy names and the status names of this page prints nothing: none is an SCP Wiki entry's title. `belongs.py check`
and `entries.py check` are run on this file (section 25 says with what result).

## 16. The simulation

`synthesis/sim.py`. It plays the rules of section 2 with the numbers of section 4, 12.5 and 16.1. It is a model of
this page, not of the engine, grown from round 4's. Every rule and card round 5 changed is a switch in it whose
default is round 5's; `R5=0` sets every one back to round 4's, and with it the file gives round 4's result files
again, number for number (checked on the plain mix, the Show and the Volume at round 4's Act 2 size).

### 16.1 What it plays

- **Eight Act 1 fights, the same for every player**: three moths; two chairs and a guard; two drain hands and a moth;
  two guards; a rat swarm and a moth; the thing with a thousand eyes and a moth (Hard); the Hall Monitor and a guard
  (Hard); the Counting Man and two moths (boss). The Beast has 70 health.
- **Things at Act 1's size**, nerve and push: a moth 8 and 4, a chair 8 and 3 (Safe); a guard 14 and 5, drain hands 10
  and 4, a rat swarm 19 and 7 (Euclid); the eyes 29 and 11, the Hall Monitor 34 and 13, the Counting Man 68 and 23
  (Keter). Hits are v0.5's less a fifth. The Counting Man hits 6, 8, 4 twice, 14, and 1 harder each move.
- **Acts**: six fights in order with health carried (three moths to the eyes), a rest of three tenths, the boss.
  **Grown fights** (12.5): at Act 2's sizes a room's nerve and push 1.5 times, the boss's 2.0 times and his count 2 a
  move, every hit 1.15 times; at Act 3's 1.7 times, 2.2 times, 2 a move, 1.3 times. (T5 r7 closed fork `gate` on the
  boss grown as his rooms, 1.5 and 1.7 times; this round's readings were made at 2.0 and 2.2.) A deck's reading by fights is
  each of the eight fights from full health; its reading by acts is the act with health carried.
- **Decks** (8.0). The starter. Seven plain decks of seventeen: round 4's four (mix, draw, fright, bars) and three
  built round a Read Me the Rules and two Take Covers (cover, scares, aimed). A route's deck of seventeen: the
  starter, a Read Me the Rules, two Take Covers, the route's two readers and two makers. "Readers alone": Found You!
  and Lean on It in the makers' places. "Makers alone": Found You! and Steel Bars in the readers' places. "Among
  random cards": the readers with two cards drawn at random from the pool, 30 decks, each against the boss on 4
  seeds. A deck of twenty-four: a plain deck is its seventeen and seven more plain finds; a route's is its seventeen,
  its four route cards again, Found You!, Steel Bars and Take Cover. The two families that are not routes keep round
  4's form.
- **Players.** *Random*: each card with even odds, in a random order, at a random thing. *Plays every card*: every
  card in the order dealt, each aimed card at the loose thing nearest its nerve, and the door held when it costs 7 or
  less: what a first-time person does (LN156). *Greedy*: the card that most raises a reading of the state after the
  end of the turn and the things' turn, until none does. *Search*: a beam of 10 over the turn's plays and their order,
  each line read by the same leaf at the better end of a short cage. *Slow* and *stall*: section 9. No player reads
  the draw pile's order.
- **No cap in the rules.** A fight not over by turn 60 is counted lost and reported as run to the cap.
- **Population.** Each reading on 20 dev seeds (1,000,000 + 7i + 3), then on 20 confirm seeds (2,000,000 + 7i + 3):
  160 fights a player a deck, 20 bosses. **Acts are read on 40 seeds a pool**: the order of a deck's cards alone moved
  a reading of 20 acts by about 4. Never the frozen pool. Each reading is one process under one slot of the worker
  lock.

### 16.2 The players, with the starter at Act 1's size

| | Random | Plays every card | Greedy | Search |
|---|---|---|---|---|
| Fights won, of 160 | 58.8% | 99.4% | 100.0% | 100.0% |
| Bosses won, of 20 | 0 | 20 | 20 | 20 |
| Health lost in a won fight | 43.0 | 20.7 | 13.9 | 10.5 |
| Acts cleared with health carried, of 20 | 0 | 0 | 4 | 20 |
| Bursts over the 160 fights | 104 | 104 | 4 | 2 |
| Doors held, and the health paid at them | 75, 1020 | 59, 230 | 36, 104 | 50, 192 |

- **These are round 4's numbers to the digit**: no card of the starter changed, and Act 1's sizes did not.
- **The players spread, on the run and not on the fight.** From full health nearly anyone wins one Act 1 fight. Over
  an act with health carried the search clears every act, the greedy player a fifth, and the player who plays every
  card none. That is a first run lost and Act 1 walked by an expert.
- **What the careless player pays for** is the order: 104 bursts and 59 held doors in 160 fights, where the search
  bursts twice and holds 50 doors for 192 health. The search uses the door as a small top-up, under 4 health a time.
- **The turn holds a choice with every card free.** In the example (section 11) the search keeps cards in hand on
  three turns of five: a shout that would cost 16 health at the door, bars the cage did not need, and a scare with
  nothing loose to aim at.

### 16.3 Decks beside the plain decks of their size, and each route three ways

**Acts with health carried** (the reading round 4's referee made, and the round's main one). Act 2's sizes, decks of
seventeen, the search, 40 seeds a pool, confirm in brackets:

| Deck | Acts cleared, of 40 | The six rooms' cost, from full health | Bosses beaten from full health, of 40 | Health lost beating him |
|---|---|---|---|---|
| The starter (10) | 0 (0) | 61.6 (63.9) | 0 (0) | - (-) |
| Plain: mix | 0 (1) | 36.0 (37.6) | 3 (2) | 62 (66) |
| Plain: draw | 0 (0) | 35.3 (37.5) | 0 (0) | - (-) |
| Plain: fright | 3 (3) | 40.8 (46.2) | 30 (21) | 63.7 (63.8) |
| Plain: bars | 0 (0) | 40.1 (38.6) | 0 (0) | - (-) |
| Plain: cover | 7 (0) | 24.7 (26.8) | 3 (2) | 64 (64.5) |
| Plain: scares | 10 (8) | 21.0 (25.6) | 12 (9) | 59.8 (60.7) |
| Plain: aimed | 3 (11) | 27.4 (35.0) | 16 (15) | 57.9 (57.6) |
| **The Show**, readers and makers | 17 (24) | 29.8 (34.6) | 29 (27) | 45.6 (47.2) |
| The Show: readers alone | 0 (0) | 31.8 (32.8) | 0 (0) | - (-) |
| The Show: makers alone | 0 (0) | 31.3 (37.1) | 0 (0) | - (-) |
| **The Volume**, readers and makers | 16 (14) | 23.4 (32.2) | 20 (15) | 49.8 (57.3) |
| The Volume: readers alone | 1 (0) | 27.2 (31.9) | 0 (0) | - (-) |
| The Volume: makers alone | 3 (5) | 23.4 (29.9) | 8 (7) | 62.2 (60.3) |
| **The crowd's cards**, scalers and partners | 0 (0) | 92.9 (95.6) | 0 (0) | - (-) |
| The crowd's cards: scalers alone | 0 (0) | 55.5 (59.1) | 0 (0) | - (-) |
| The crowd's cards: partners alone | 0 (0) | 39.9 (42.0) | 0 (0) | - (-) |
| **The bank of bars**, scalers and partners | 0 (0) | 75.7 (69.8) | 0 (0) | - (-) |
| The bank of bars: scalers alone | 0 (0) | 55.0 (52.5) | 0 (0) | - (-) |
| The bank of bars: partners alone | 0 (0) | 36.6 (38.9) | 0 (0) | - (-) |

Act 3's sizes, decks of twenty-four:

| Deck | Acts cleared, of 40 | The six rooms' cost, from full health | Bosses beaten from full health, of 40 | Health lost beating him |
|---|---|---|---|---|
| The starter (10) | 0 (0) | 107.0 (107.9) | 0 (0) | - (-) |
| Plain: mix | 0 (0) | 43.9 (50.7) | 0 (0) | - (-) |
| Plain: draw | 0 (0) | 53.7 (46.1) | 0 (0) | - (-) |
| Plain: fright | 0 (2) | 51.4 (55.5) | 3 (4) | 67.7 (67.8) |
| Plain: bars | 0 (0) | 57.6 (61.9) | 0 (0) | - (-) |
| Plain: cover | 1 (0) | 33.6 (42.6) | 1 (2) | 61 (67) |
| Plain: scares | 0 (0) | 37.9 (38.5) | 1 (1) | 68 (69) |
| Plain: aimed | 0 (1) | 45.5 (44.1) | 2 (3) | 52.5 (64.7) |
| **The Show**, readers and makers | 4 (11) | 53.1 (49.4) | 26 (26) | 52.4 (53.9) |
| The Show: readers alone | 0 (0) | 43.8 (49.8) | 0 (0) | - (-) |
| The Show: makers alone | 0 (0) | 49.5 (50.7) | 0 (0) | - (-) |
| **The Volume**, readers and makers | 7 (7) | 44.9 (40.3) | 21 (16) | 57.6 (58.7) |
| The Volume: readers alone | 0 (0) | 42.3 (48.0) | 2 (1) | 57.5 (67) |
| The Volume: makers alone | 0 (0) | 44.0 (41.0) | 0 (1) | - (65) |
| **The crowd's cards**, scalers and partners | 0 (0) | 154.6 (135.7) | 0 (0) | - (-) |
| The crowd's cards: scalers alone | 0 (0) | 68.3 (65.4) | 0 (0) | - (-) |
| The crowd's cards: partners alone | 0 (0) | 56.4 (56.6) | 0 (0) | - (-) |
| **The bank of bars**, scalers and partners | 0 (0) | 106.6 (111.5) | 0 (0) | - (-) |
| The bank of bars: scalers alone | 0 (0) | 61.3 (63.1) | 0 (0) | - (-) |
| The bank of bars: partners alone | 0 (0) | 55.6 (48.7) | 0 (0) | - (-) |

- **Each route clears more acts than every plain deck, on both pools, at both sizes.** At Act 2's sizes the Show
  clears 17 (24) of 40 and the Volume 16 (14), where the best plain decks clear 10 (8) and 3 (11). At Act 3's the
  Volume clears 7 (7) and the Show 4 (11), where no plain deck clears more than 1 (2).
- **Beside round 4.** Round 4's cards at the referee's size (every thing 1.7 times, the boss counting by one), read
  again on 40 seeds with the pilot mended: plain mix 28 (29), plain draw 24 (30), the Volume 16 (15), the Show 0 (0),
  with the Show's six rooms costing 88 (84) health and the plain mix's 42 (47). Now the Show's rooms cost 30 (35)
  where the plain decks' cost 21 to 41 (26 to 46).
- **Each route needs both halves.** Neither the Show's readers alone nor its makers alone clear an act or beat a boss
  at either size. The Volume's readers alone clear 1 (0) and its makers alone 3 (5) at Act 2's sizes, and none at Act
  3's.
- **A plain deck can still beat Act 2's boss from full health, and it does not get there.** The plain fright deck
  beats him 30 (21) times in 40, as often as the Show on dev seeds and more often than the Volume, and loses 64 (64)
  health doing it; its six rooms cost 41 (46), and it clears 3 (3) acts. At Act 3's sizes no plain deck beats the
  boss more than 3 (4) times in 40.
- **The crowd's cards and the bank of bars are under every deck** with both halves, at both sizes: no act, no boss,
  and the dearest rooms. Section 8.3 has the theories.

**Each fight from full health**, as round 4 read a deck. Act 2's sizes, decks of seventeen, dev seeds:

| Deck | Search: fights won | health lost in a won fight | turns | bosses of 20 | Plays every card: fights won | bosses of 20 |
|---|---|---|---|---|---|---|
| The starter (10) | 87.5% | 13.4 | 3.43 | 0 | 85.6% | 0 |
| Plain: mix | 88.8% | 8.7 | 3.1 | 2 | 74.4% | 0 |
| Plain: draw | 87.5% | 7.4 | 3.09 | 0 | 84.4% | 0 |
| Plain: fright | 97.5% | 14.8 | 3.4 | 16 | 70.0% | 3 |
| Plain: bars | 87.5% | 8.9 | 3.31 | 0 | 86.2% | 0 |
| Plain: cover | 89.4% | 5.6 | 3.73 | 3 | 68.8% | 1 |
| Plain: scares | 92.5% | 7.2 | 3.59 | 8 | 80.0% | 1 |
| Plain: aimed | 93.1% | 9.5 | 3.46 | 9 | 63.8% | 0 |
| **The Show**, readers and makers | 97.5% | 10.9 | 3.53 | 16 | 80.0% | 3 |
| The Show: readers alone | 87.5% | 7.3 | 3.46 | 0 | 85.6% | 0 |
| The Show: makers alone | 87.5% | 7.3 | 3.55 | 0 | 81.9% | 0 |
| **The Volume**, readers and makers | 93.8% | 9.0 | 3.35 | 10 | 66.9% | 0 |
| The Volume: readers alone | 87.5% | 6.2 | 3.42 | 0 | 81.9% | 0 |
| The Volume: makers alone | 90.6% | 8.0 | 3.24 | 5 | 71.9% | 0 |
| **The crowd's cards**, scalers and partners | 87.5% | 18.7 | 4.14 | 0 | 86.9% | 0 |
| The crowd's cards: scalers alone | 87.5% | 11.8 | 3.97 | 0 | 78.1% | 0 |
| The crowd's cards: partners alone | 87.5% | 9.6 | 3.65 | 0 | 83.1% | 0 |
| **The bank of bars**, scalers and partners | 87.5% | 14.3 | 4.37 | 0 | 75.0% | 0 |
| The bank of bars: scalers alone | 87.5% | 11.0 | 4.17 | 0 | 62.5% | 0 |
| The bank of bars: partners alone | 87.5% | 8.5 | 3.83 | 0 | 86.9% | 0 |
| The Show: readers among random cards, 30 decks | | | | 0.0% of 120; 0 decks of 30 win half or more | | |
| The Volume: readers among random cards, 30 decks | | | | 9.2% of 120; 2 decks of 30 win half or more | | |

Act 3's sizes, decks of twenty-four, dev seeds:

| Deck | Search: fights won | health lost in a won fight | turns | bosses of 20 | Plays every card: fights won | bosses of 20 |
|---|---|---|---|---|---|---|
| The starter (10) | 87.5% | 21.1 | 4.06 | 0 | 85.0% | 0 |
| Plain: mix | 87.5% | 9.1 | 3.35 | 0 | 65.0% | 0 |
| Plain: draw | 87.5% | 11.1 | 3.42 | 0 | 70.0% | 0 |
| Plain: fright | 88.1% | 12.2 | 3.36 | 1 | 59.4% | 1 |
| Plain: bars | 87.5% | 12.3 | 3.75 | 0 | 78.1% | 0 |
| Plain: cover | 88.1% | 6.7 | 3.89 | 1 | 55.0% | 0 |
| Plain: scares | 88.1% | 8.8 | 4.06 | 1 | 65.0% | 0 |
| Plain: aimed | 88.8% | 10.8 | 3.8 | 2 | 57.5% | 0 |
| **The Show**, readers and makers | 95.6% | 14.4 | 3.76 | 13 | 78.8% | 7 |
| The Show: readers alone | 87.5% | 9.7 | 3.76 | 0 | 75.0% | 0 |
| The Show: makers alone | 87.5% | 11.2 | 3.78 | 0 | 72.5% | 0 |
| **The Volume**, readers and makers | 95.0% | 13.6 | 3.61 | 12 | 59.4% | 1 |
| The Volume: readers alone | 88.1% | 9.4 | 3.69 | 1 | 71.9% | 0 |
| The Volume: makers alone | 87.5% | 9.7 | 3.6 | 0 | 63.1% | 0 |
| **The crowd's cards**, scalers and partners | 83.8% | 29.2 | 4.11 | 0 | 41.9% | 0 |
| The crowd's cards: scalers alone | 87.5% | 14.0 | 3.87 | 0 | 65.6% | 0 |
| The crowd's cards: partners alone | 87.5% | 12.3 | 3.71 | 0 | 68.1% | 0 |
| **The bank of bars**, scalers and partners | 87.5% | 20.9 | 4.56 | 0 | 42.5% | 0 |
| The bank of bars: scalers alone | 87.5% | 12.1 | 4.02 | 0 | 50.6% | 0 |
| The bank of bars: partners alone | 87.5% | 11.8 | 3.65 | 0 | 80.0% | 0 |
| The Show: readers among random cards, 30 decks | | | | 0.8% of 120; 0 decks of 30 win half or more | | |
| The Volume: readers among random cards, 30 decks | | | | 11.7% of 120; 1 decks of 30 win half or more | | |

- **Every deck wins seven fights in eight; the boss is what tells them apart.** 87.5% is the seven ordinary and Hard
  rooms won and the boss lost.
- **The careless player loses most with a route** (LN137): at Act 3's sizes he wins 59.4% of fights and 1 boss of 20
  with the Volume where the search wins 95.0% and 12; with the Show 78.8% and 7 against 95.6% and 13.
- **Among random cards a route's readers beat almost no boss**: the Show's 0.0% (8.3%) of 120 at Act 2's sizes and
  0.8% (0.0%) at Act 3's; the Volume's 9.2% (3.3%) and 11.7% (2.5%). The pool does not feed a route by chance.

### 16.4 The safest slow lines (LN180)

Section 9 has the table and what it says. No slow line beats a boss or clears an act with any deck. None of its
fights ran to the cap.

### 16.5 Each rule tried the other way

One rule changed an arm, on round 5's cards. Dev seeds, confirm in brackets, 20 seeds a pool. Acts cleared of 20
with the starter at Act 1 by the player who plays every card, the greedy player and the search; bosses of 20 at Act
2's sizes for the plain mix, the Show and the Volume (the search, from full health); acts of 20 over Act 2 for the
plain cover deck, the plain scares deck, the Show and the Volume. Twenty acts tell apart only large differences
(16.1), so this table says which way a rule pushes and 16.3 says where the decks stand.

| Arm | Act 1 acts: careless / greedy / search | Act 2 bosses: plain mix / Show / Volume | Act 2 acts: cover / scares / Show / Volume | What it says |
|---|---|---|---|---|
| As decided | 0 / 4 / 20 (0 / 2 / 20) | 2 / 16 / 10 (1 / 15 / 9) | 2 / 6 / 8 / 8 (0 / 4 / 13 / 5) |  |
| The boss counts by one (round 4) | 0 / 4 / 20 (0 / 2 / 20) | 18 / 20 / 19 (17 / 20 / 18) | 20 / 19 / 18 / 20 (20 / 17 / 19 / 15) | no gate: the plain cover deck clears every act and the routes no more. The count of two is kept; fork `gate` |
| The boss no bigger than his rooms (round 4) | 0 / 4 / 20 (0 / 2 / 20) | 18 / 20 / 20 (20 / 18 / 16) | 18 / 19 / 17 / 20 (16 / 16 / 16 / 17) | the same: every deck beats him, and the acts are level. Kept bigger; fork `gate` |
| Read Me the Rules draws two and puts nothing back (round 4) | 0 / 4 / 20 (0 / 2 / 20) | 5 / 18 / 12 (4 / 18 / 10) | 8 / 12 / 12 / 9 (7 / 9 / 12 / 10) | the plain decks that hold it gain most (the scares deck 12 (9) acts), and the routes stand level with them. The card put back is kept; fork `draw-back` |
| A rule reads Hype (every aimed scare) | 0 / 4 / 20 (0 / 2 / 20) | 2 / 20 / 10 (1 / 20 / 9) | 2 / 6 / 19 / 8 (0 / 4 / 18 / 5) | the Show clears nearly every act: the rule is worth more than any card of the route, which is why it is not a rule (19, the third decision). Fork `hype-rule` |
| A thing left loose at half its nerve as his turn ends is Cornered once more | 0 / 0 / 3 (0 / 0 / 2) | 0 / 5 / 4 (0 / 6 / 1) | 0 / 0 / 0 / 0 (0 / 0 / 1 / 0) | the price on a slow line that section 9 lacks in a room, and far too dear at these numbers: the search clears 3 (2) Act 1 acts with the starter and no deck clears more than one Act 2 act of 20. Not taken; fork `left` |
| A half-frightened thing also bites harder each turn (draft-2's Cornered) | 0 / 1 / 19 (0 / 1 / 20) | 0 / 12 / 8 (0 / 13 / 6) | 0 / 1 / 7 / 1 (0 / 1 / 8 / 3) | it takes acts and bosses from the plain decks and the Volume and fewer from the Show. Not taken; fork `left` holds it as an arm |
| The door at 1 health a bar | 5 / 14 / 20 (5 / 15 / 20) | 2 / 12 / 13 (0 / 18 / 15) | 2 / 4 / 9 / 10 (0 / 4 / 10 / 7) | the careless player clears a quarter of his first acts: the dearer door is kept, and the cheaper one is a trophy (Spare Key) and a fork |
| No held door | 0 / 2 / 20 (0 / 1 / 20) | 2 / 16 / 6 (0 / 14 / 7) | 2 / 3 / 9 / 6 (0 / 4 / 9 / 6) | the search clears as many Act 1 acts without it; the door is kept for LN153, and it costs the spread nothing |
| No panic | 13 / 12 / 20 (16 / 14 / 20) | 3 / 17 / 8 (0 / 16 / 8) | 2 / 4 / 9 / 11 (3 / 7 / 11 / 6) | the order of a turn stops mattering: the careless player clears 13 (16) first acts. Kept |
| A cell takes only the bars it needs | 1 / 8 / 20 (1 / 6 / 20) | 1 / 16 / 12 (1 / 19 / 11) | 5 / 7 / 8 / 8 (1 / 3 / 13 / 6) | a little softer for everyone; over-building costs nothing. "Every bar" is kept, and this arm is Scaffolding and The Old Padlock |
| Bars stay whole after a shut | 3 / 11 / 20 (5 / 6 / 20) | 2 / 18 / 12 (1 / 18 / 11) | 6 / 6 / 9 / 11 (1 / 7 / 11 / 8) | bars piled early are a safe store, which is what the owner found (LN179). Not taken |
| A burst leaves one hard hit, not Cornered | 0 / 4 / 20 (0 / 2 / 20) | 2 / 16 / 10 (1 / 15 / 10) | 2 / 6 / 8 / 7 (0 / 3 / 12 / 6) | the search never meets it. Cornered is kept: a burst that repeats must cost more each time (LN43) |
| The heavier push (draft-2's weights) | 0 / 0 / 16 (0 / 0 / 19) | 0 / 8 / 0 (0 / 5 / 2) | 0 / 0 / 0 / 0 (0 / 0 / 0 / 0) | bars become the whole of a big fight: no deck clears Act 2. The lighter push is kept; fork `push` |
| The hand of half the deck | 0 / 4 / 20 (0 / 2 / 20) | 20 / 20 / 20 (20 / 20 / 20) | 20 / 20 / 20 / 20 (20 / 20 / 20 / 20) | every deck clears every act: size is the whole of a deck's power. Five is kept |

### 16.6 What a card found does, and the findings read one by one

**The starter and one card, beside a card that does nothing** (LN85, LN88). Act 1, the search, 20 acts and 160 fights
a card. A card in a hand of five takes a place; the last column is what the place was worth.

| Card | Acts cleared, of 20 (confirm) | Health lost in a won fight (confirm) |
|---|---|---|
| Take Cover | 20 (20) | 7.5 (7.3) |
| Jump Scare | 20 (20) | 8.4 (10.2) |
| A Prize Nobody Asked For | 20 (20) | 8.5 (8.9) |
| Encore | 20 (20) | 8.7 (9.7) |
| Found You! | 20 (20) | 9.1 (10.4) |
| Selfie | 20 (20) | 9.3 (9.8) |
| Lean on It | 20 (20) | 9.4 (8.0) |
| Read Me the Rules | 20 (20) | 9.8 (9.8) |
| Turn It Up | 20 (20) | 9.8 (10.3) |
| Behind the Bars | 20 (20) | 10.4 (10.8) |
| Lean In Hard | 20 (19) | 10.4 (8.9) |
| Crowd Barrier | 20 (18) | 11.9 (10.7) |
| Last One In | 19 (19) | 9.9 (10.3) |
| Lights Out | 19 (19) | 10.1 (10.7) |
| Louder! | 19 (18) | 10.3 (11.0) |
| Wait For It | 19 (19) | 10.5 (10.0) |
| Bump in the Night | 19 (20) | 10.9 (11.4) |
| Scaffolding | 19 (19) | 11.8 (10.0) |
| A Hundred Days | 19 (16) | 12.2 (10.3) |
| The Unboxing | 18 (19) | 10.0 (10.6) |
| Make Some Noise! | 18 (19) | 10.5 (10.8) |
| Check the Locks | 18 (19) | 10.8 (11.4) |
| Everybody Back In | 18 (19) | 11.0 (11.4) |
| Hype Man | 18 (19) | 11.1 (11.5) |
| Head Count | 18 (13) | 12.6 (12.2) |
| Steel Bars | 18 (16) | 12.7 (11.1) |
| Wall of Sound | 18 (17) | 12.7 (10.9) |
| Squeeze In | 18 (17) | 12.8 (11.0) |
| Hold Still | 18 (16) | 13.0 (11.2) |
| Air Horn | 17 (20) | 9.2 (10.3) |
| Creepy Mask | 17 (19) | 9.6 (10.4) |
| Go Viral | 16 (17) | 12.0 (11.9) |
| The Crowd Goes Wild | 16 (18) | 12.0 (11.8) |
| Peer Pressure | 16 (17) | 12.7 (12.8) |
| Mixed Company | 16 (15) | 13.1 (11.8) |
| Megaphone | 13 (16) | 12.8 (12.6) |
| Never Seen Anything Like It | 13 (16) | 12.8 (12.6) |
| Double Up | 13 (14) | 12.9 (12.3) |
| Reaction Shot | 12 (14) | 13.2 (13.1) |
| **A card that does nothing** | 12 (14) | 13.3 (13.1) |
| The Big Reveal | 12 (14) | 13.3 (13.1) |
| Cool Down | 12 (14) | 13.3 (13.1) |
| Rattle the Bars | 10 (15) | 12.8 (13.1) |

- **Every plain find earns its place**, and so now does each card of the two routes' decks: Turn It Up, Encore and
  Crowd Barrier clear 20 acts of 20 on dev seeds, and The Unboxing and Air Horn 18 and 17, where a card that does
  nothing clears 12 (14). In round 4 Turn It Up, The Unboxing and Crowd Barrier sat beside the blank at 13 (16).
- **A reader with no floor is still a card that does nothing alone**: Megaphone, The Big Reveal, Cool Down and
  Reaction Shot sit at the blank. They are a boss's cards (8.0), and A3 says whether each gets a floor or a rarity.
- **Rattle the Bars reads under the blank on dev seeds.** 8.3 has the theory carried to T5.
- **The Crowd Goes Wild and Go Viral read over the blank for the wrong reason**: each leaves the deck when played,
  and a thinner deck is a better deck (LN75).

**A card that draws** (L26). The starter and one or two more cards, the search:

| | Health lost in a won fight (confirm) | Acts cleared, of 20 (confirm) |
|---|---|---|
| A card that does nothing | 13.3 (13.1) | 12 (14) |
| Read Me the Rules (draw 2, a card put back) | 9.8 (9.8) | 20 (20) |
| Two cards that do nothing | 15.6 (15.6) | 3 (0) |
| Two Read Me the Rules | 8.7 (9.0) | 20 (20) |

Two are worth more than one, and one more than none, with the card put back as without it (round 4: 8.8 and 7.1).

**What a place is worth, and what a free draw did** (8.0, causes 1 and 3). Act 2's sizes, the search, 20 seeds:

| Deck | Six rooms' cost | Acts of 20 | Bosses of 20 |
|---|---|---|---|
| The starter, Steel Bars, Take Cover (12 cards) | 19.8 (28.9) | 0 (0) | 0 (1) |
| The same and five cards that do nothing | 134.5 (137.6) | 0 (0) | 0 (0) |
| The starter, three Read Me the Rules, Found You!, Steel Bars, Take Cover, Jump Scare | 32.2 (31.1) | 0 (0) | 1 (0) |
| The same with round 4's Read Me the Rules (nothing put back) | 21.2 (18.9) | 19 (19) | 19 (18) |
| The starter, five Read Me the Rules, Steel Bars, Take Cover | 40.0 (42.0) | 0 (0) | 0 (0) |
| The same with round 4's Read Me the Rules | 10.1 (13.3) | 15 (16) | 8 (16) |

With nothing put back, three draws in a plain deck pass the gate 19 times in 20, which no route does. With the card
put back the same decks are plain decks.

**A Hundred Days** (round 4's referee, finding T3). The plain mix with one copy and with two, bosses of 20 from full
health at Act 2's sizes and at Act 3's, under each condition:

| Condition | Act 2: one copy; two | Act 3: one copy; two |
|---|---|---|
| A loose thing at half its nerve or more (round 4) | 3 (10); 14 (14) | 7 (9); 14 (13) |
| At three quarters of its nerve | 1 (3); 5 (5) | 0 (5); 2 (2) |
| The hardest pusher in the cage (round 5) | 0 (0); 0 (1) | 0 (0); 0 (0) |
| The plain mix with neither, for comparison | 2 (1) | 0 (0) |

With round 4's condition two copies in a plain deck pass a gate as often as a route. With round 5's the card passes
no gate for a plain deck: it spares the bars for a thing a deck can already frighten all the way.

**Megaphone with The Biscuit Tin** (finding T9). The starter and one card at Act 1, Hype 3 from the start of each
fight, the search: six rooms' cost, and health lost at the boss.

| | The card as a power (round 4) | The card for a turn (round 5) | A card that does nothing |
|---|---|---|---|
| Six rooms | 19.4 (21.6) | 18.6 (19.4) | 19.3 (22.7) |
| The boss | 19.1 (17.6) | 18.7 (20.6) | 22.4 (22.7) |

At Act 1's size the reading does not tell the two forms apart: each is a little better than a blank. The change is
made on the row's ground (a lift that keeps no place, LN139) and costs the reading nothing. The referee's theory,
that the power with the Tin lifts the starter far, is not borne out at this size by this player; T5 reads it with
trophies in play.

**The kept cards alone** (finding T8). Three Put Up Bars, two Ducks and Hello, Everybody!: 87.5% (87.5%) of Act 1's
fights by the player who plays every card and by the search (every room, and not the boss), 86.9% (86.9%) by the slow
line, 75.0% (75.0%) at Act 2's sizes, none run to the cap. Round 4's kept cards alone, with no Hello, Everybody!: no
fight won by any player.

**The prize** (finding T2) is in section 9, and **the Volume's count** (finding T4) in 8.2.

### 16.7 The long room, in two shapes

The routes measure's reading: nerve taken a turn over turns 7 to 9 of a long room, against the starter's over turns 1
to 3. Three things at round 4's Act 3 size (2.6 times, kept so the reading stands beside round 4's), health without
end, the search. Every arm holds the same two Steel Bars and a route's four cards of 8.0. Dev seeds, confirm in
brackets.

| | One thing comes in for each one caged | The room comes again only when it is cleared (the measure's own shape for `atZero: "stays"`) |
|---|---|---|
| The starter | 0.96 (0.92) | 0.88 (0.78) |
| The plain deck of 17 | 0.94 (0.91) | 0.83 (0.92) |
| The Show: readers alone / with makers / makers alone / among random cards | 0.92 / 1.18 / 0.95 / 0.96 (0.90 / 1.24 / 0.98 / 0.94) | 0.81 / 0.89 / 0.95 / 0.90 (0.89 / 0.76 / 0.96 / 0.85) |
| The Volume: the same | 0.99 / 1.31 / 1.22 / 1.00 (0.91 / 1.34 / 1.18 / 0.96) | 0.91 / 1.01 / 0.84 / 0.95 (0.82 / 0.88 / 0.89 / 0.92) |

- **The reading fell from round 4's** (the Show 1.54 with partners and the Volume 1.61, in the first shape). Its decks
  then held seven route cards, Megaphone as a power and Go Viral among them; these hold four. In the first shape the
  Show still reads a quarter over either half alone; the Volume reads over its readers alone and barely over its
  makers alone.
- **In neither shape does any deck read near the growth line** (`routes.line` in `targets.ts`), as in round 4. Where
  the things keep their nerve, a turn's work is capped by the nerve standing in the room and by the bars the turn can
  put up, so the reading is cells a turn. The ask `T3-refill-line` stands open to the harness (25, open 1).
- **What moves it, for T5 and A3**: more of a route's cards in the deck the measure plays; bars a card (Crowd Barrier,
  Wall of Sound); a second cell a turn (Slam the Door, which the simulation does not play).

### 16.8 What it cannot say

- It is one seat's model. A difference under about five points of fights, three bosses of 20, or five acts of 40 is
  noise. The Volume's 14 acts on confirm seeds stand three over the best plain deck's 11.
- **The sizes were set in this round, after the cards.** Act 2's and Act 3's sizes are the ones at which the plain
  decks stall at the gate and the routes pass it; other sizes were read and are in 16.5 and in the seat's scratch.
  A route "reads above the plain decks" at a gate of this kind, and not at every size.
- **The route decks and the three new plain decks were chosen by reading many builds** on dev seeds (every four of a
  route's cards with the same three plain finds; every four of eight plain finds). Confirm seeds were not used to
  choose them. The plain side was searched as wide as the routes' side; a stronger plain deck of some other shape is
  not ruled out.
- The search sees one turn. It will not hold bars for a turn two away, it reads a held door through a gate (`HOLDK`),
  and **it chooses the card Read Me the Rules puts back by this turn's worth and a rough worth of the card to the
  next hand** (`TOPW`): a person would put back the card the next turn wants. Read with a discard in place of the
  put-back, which asks no foresight, every deck that holds the card reads a little stronger and the order of the
  decks is the same (the seat's scratch, `cand-1.txt`, `top-2.txt`). A reading that turns on a two-turn line is not
  trusted (LN90).
- Its pilot was mended once more in this round before any deck was read: a quiet card that only draws goes first.
  With round 4's rules that took the plain draw deck from 5 (5) acts of 20 to 15 (12) (the seat's scratch,
  `base-drawfirst.txt`).
- It does not play dares, hiders, the guards' cuts and nets, the Porter, the Director or SCP-3125, trophies but The
  Biscuit Tin's Hype, pages or the shop. It plays 46 of the 53 card kinds (the asterisks of section 4, and Last One
  In as the module picks its thing). It plays Check the Locks with at most three draws, and Never Seen Anything Like
  It without Cornered or a prize among its statuses.
- No fight in any result file ran to the cap of 60 turns, on both pools, every player, every deck, every arm.

### 16.9 Confirm seeds

The players, with the starter at Act 1's size:

| | Random | Plays every card | Greedy | Search |
|---|---|---|---|---|
| Fights won, of 160 | 63.1% | 93.8% | 100.0% | 100.0% |
| Bosses won, of 20 | 0 | 19 | 20 | 20 |
| Health lost in a won fight | 39.6 | 20.9 | 15.5 | 11.6 |
| Acts cleared with health carried, of 20 | 0 | 0 | 2 | 20 |
| Bursts over the 160 fights | 126 | 115 | 7 | 3 |
| Doors held, and the health paid at them | 82, 1168 | 64, 264 | 32, 116 | 42, 184 |

Act 2's sizes, decks of seventeen, each fight from full health:

| Deck | Search: fights won | health lost in a won fight | turns | bosses of 20 | Plays every card: fights won | bosses of 20 |
|---|---|---|---|---|---|---|
| The starter (10) | 87.5% | 14.0 | 3.49 | 0 | 82.5% | 0 |
| Plain: mix | 88.1% | 8.8 | 3.11 | 1 | 75.6% | 0 |
| Plain: draw | 87.5% | 7.8 | 3.06 | 0 | 83.8% | 0 |
| Plain: fright | 92.5% | 13.6 | 3.43 | 8 | 73.1% | 2 |
| Plain: bars | 87.5% | 8.6 | 3.33 | 0 | 85.0% | 0 |
| Plain: cover | 88.8% | 6.3 | 3.58 | 2 | 65.0% | 0 |
| Plain: scares | 90.0% | 6.7 | 3.52 | 4 | 73.1% | 2 |
| Plain: aimed | 91.2% | 9.4 | 3.34 | 6 | 65.0% | 1 |
| **The Show**, readers and makers | 96.9% | 11.7 | 3.8 | 15 | 84.4% | 5 |
| The Show: readers alone | 87.5% | 6.7 | 3.49 | 0 | 81.2% | 0 |
| The Show: makers alone | 87.5% | 8.0 | 3.64 | 0 | 85.6% | 0 |
| **The Volume**, readers and makers | 93.1% | 9.9 | 3.44 | 9 | 61.2% | 0 |
| The Volume: readers alone | 87.5% | 6.4 | 3.42 | 0 | 85.0% | 0 |
| The Volume: makers alone | 89.4% | 8.0 | 3.39 | 3 | 71.9% | 0 |
| **The crowd's cards**, scalers and partners | 87.5% | 19.0 | 4.12 | 0 | 80.0% | 0 |
| The crowd's cards: scalers alone | 87.5% | 12.2 | 4.01 | 0 | 81.2% | 0 |
| The crowd's cards: partners alone | 87.5% | 8.8 | 3.67 | 0 | 84.4% | 0 |
| **The bank of bars**, scalers and partners | 87.5% | 14.7 | 4.68 | 0 | 63.1% | 0 |
| The bank of bars: scalers alone | 87.5% | 11.0 | 4.41 | 0 | 64.4% | 0 |
| The bank of bars: partners alone | 87.5% | 8.4 | 3.84 | 0 | 87.5% | 0 |
| The Show: readers among random cards, 30 decks | | | | 8.3% of 120; 3 decks of 30 win half or more | | |
| The Volume: readers among random cards, 30 decks | | | | 3.3% of 120; 1 decks of 30 win half or more | | |

Act 3's sizes, decks of twenty-four:

| Deck | Search: fights won | health lost in a won fight | turns | bosses of 20 | Plays every card: fights won | bosses of 20 |
|---|---|---|---|---|---|---|
| The starter (10) | 87.5% | 21.7 | 4 | 0 | 86.9% | 0 |
| Plain: mix | 87.5% | 12.0 | 3.19 | 0 | 70.6% | 0 |
| Plain: draw | 87.5% | 9.6 | 3.15 | 0 | 75.6% | 0 |
| Plain: fright | 89.4% | 13.7 | 3.19 | 3 | 51.2% | 0 |
| Plain: bars | 87.5% | 13.2 | 3.22 | 0 | 83.8% | 0 |
| Plain: cover | 88.8% | 11.0 | 3.5 | 2 | 57.5% | 0 |
| Plain: scares | 88.1% | 9.2 | 3.41 | 1 | 70.6% | 0 |
| Plain: aimed | 88.1% | 10.8 | 3.25 | 1 | 64.4% | 0 |
| **The Show**, readers and makers | 96.2% | 14.7 | 3.58 | 14 | 64.4% | 1 |
| The Show: readers alone | 87.5% | 10.8 | 3.51 | 0 | 74.4% | 0 |
| The Show: makers alone | 87.5% | 11.4 | 3.38 | 0 | 77.5% | 0 |
| **The Volume**, readers and makers | 93.1% | 12.5 | 3.29 | 9 | 60.6% | 0 |
| The Volume: readers alone | 88.1% | 10.0 | 3.31 | 1 | 75.0% | 0 |
| The Volume: makers alone | 88.1% | 10.3 | 3.3 | 1 | 66.2% | 0 |
| **The crowd's cards**, scalers and partners | 86.2% | 27.1 | 4.05 | 0 | 54.4% | 0 |
| The crowd's cards: scalers alone | 87.5% | 14.4 | 3.66 | 0 | 65.0% | 0 |
| The crowd's cards: partners alone | 87.5% | 12.9 | 3.39 | 0 | 78.1% | 0 |
| **The bank of bars**, scalers and partners | 86.9% | 21.2 | 4.42 | 0 | 37.5% | 0 |
| The bank of bars: scalers alone | 87.5% | 14.2 | 3.81 | 0 | 60.0% | 0 |
| The bank of bars: partners alone | 87.5% | 11.2 | 3.55 | 0 | 86.2% | 0 |
| The Show: readers among random cards, 30 decks | | | | 0.0% of 120; 0 decks of 30 win half or more | | |
| The Volume: readers among random cards, 30 decks | | | | 2.5% of 120; 0 decks of 30 win half or more | | |

Every table of this section that is not here carries its confirm numbers in brackets. Confirm orders every reading
as dev does, with one place where it is close: the Volume over the best plain deck by acts at Act 2's sizes (16.8).

## 17. Forks for T5

Each has a measure and a direction, written before anything is measured. The player is the reference player (the
engine's searching player with the modules' `value`) unless the row says otherwise. At most two stay open at T5's end.
Forks 6 and 7 are round 5's, and fork 5 has a new arm.

| # | Fork | Arms, the first as decided | The measure and its direction |
|---|---|---|---|
| 1 | `door-price` | 2 health a bar; 1; no held door | acts of Act 1 cleared by the player who plays every card (lower), with the reference player's acts not lowered and no fight run to its cap under any arm |
| 2 | `cell-bars` | a cell takes every bar; only the bars it needs | the same careless player's acts (lower), with the reference player's health lost a fight not raised past the measure's noise |
| 3 | `hype-rule` | named cards only; every aimed scare frightens by his Hype more | acts of Act 2 cleared by the Show's makers alone over acts cleared by its whole deck (lower: the rule is taken only where the makers alone do not carry the deck) |
| 4 | `push` | a push of about a third of the nerve; about a half | acts of Act 2 cleared by the Show and by the Volume over the best plain deck's (higher) |
| 5 | `left` | nothing happens to a half-frightened thing; a thing left loose at half its nerve or more as his turn ends is Cornered once more; such a thing hits harder each turn it is left (round 4's `bite`) | the health a slow line loses a turn in an ordinary room, by the turns it has taken (higher with the turns: section 9's "what is still a wait"), with the reference player's Act 1 acts with the starter not lowered by more than the measure's noise. The second arm is read with Cornered at a quarter again and at half again |
| 6 | `draw-back` | a plain draw of two puts a card back on the draw pile; it puts nothing back | acts of Act 2 cleared by a plain deck with three Read Me the Rules over acts cleared by the better route (lower) |
| 7 | `gate` | the boss 2.0 times and counting 2 at Act 2 (rooms 1.5); the boss as his rooms; counting 1 | acts of Act 2 cleared by the best plain deck over acts cleared by each route (lower), with at least one route clearing three acts in ten |

**Carried to T5 with the forks, as data and not as forks** (LN201; round 4's referee, findings T6 and T10): the two
theories of 8.3 with their tests; and what the simulation does not play (16.8), first the dares (a player who takes
every dare card he holds and shuts one door, beside one who shuts as soon as he can: prize money a fight by turns,
which section 6's mend says is flat), then the fifteen trophies, the seven card kinds not played, hiders, guards, the
Porter, the Director and SCP-3125, and the owner's recorded soft-lock run replayed on the module.

## 18. What was taken from each draft, and what was dropped

### draft-2, the box: the cage's rules

Taken: a thing runs in the moment it reaches its nerve and waits for the end of the turn; noise after that is panic;
every end of turn empties the cage; a cell takes every bar, and Scaffolding lifts it; Duck's calm; the dare judged at
the next shut; the count table's "why he wants it higher"; the parts tables and the size of the pool; each rule tried
the other way; prize money by the square of a cell's heads; `progress` over every thing the fight writes; `post`
worded Fight.

Dropped, each with its evidence:

- **The hand of half the deck.** At seventeen cards every deck then loses under 5 health a fight and beats every boss
  (16.5): size is the whole of a deck's power, and no card keeps a place (LN88, LN139). Draft-4 read the same.
- **Cornered from half the nerve.** It takes bosses from the plain deck and none from the Show (16.5), and draft-3's
  search dodged it by keeping things under half. It is fork `bite`.
- **A push of over half the nerve.** With it bars are the whole of a big fight and the Show beats 3 bosses of 20
  (16.5).
- **Rattle the Cage keeping its bars** (LN141), Spooked's half push, Party Popper among Nan's three, and the powers
  that tick each turn (Live Stream, Reinforce, Scary Movie Night): each asks nothing of the player (L76; the judges'
  tables).
- **The stampede and the build as routes.** Their readings were at a hand of half the deck. At five cards the crowd's
  cards and the bank of bars read under the plain decks (16.3).
- Starstruck's two turns (it is "its next hit"). SCP-3125 forgetting half its Fright and the Porter emptying the box:
  kept only inside section 9's bounds, with the answer shown.

### draft-4, Cornered: the door, the hand and the weights

Taken: holding the door, on the end-turn control, at a price in health; the hand of five and the reading that chose
it; a push of about a third of the nerve (its hold); Cornered as the name of a thing the bars could not hold; the
finding that the cards reading things caged ask nothing; a find weighed beside a card that does nothing (16.6); Crowd
Pleaser as a trophy the cage reads; the three contract paths T4 proves first; A4's bound on a thing that undoes
Fright; The Big Reveal; Spare Key, Party Popper and Confetti Cannon; the Volume's cards (Air Horn, Louder!, Encore);
the Counting Man who counts.

Dropped:

- **Caging at once in the middle of the turn, with bars that stay all fight.** Its own player who plays every card
  cleared 33 acts of 40 beside the search's 37: the turn asked too little, by its own open item. Its own arm found
  that caging only at the turn's end costs the first-time player, which is the cost this page wants.
- **The rule that reads Hype** (section 19, the third decision). **Megaphone as Hype from every loud card**, Hype Man
  and I'm Counting! ticking each turn.
- **Feedback** (Block from the same noise that scares: LN141) and **the Big Box** (the bars put up this turn), which
  its own reading said is no route.
- **The echo as a rule.** Everybody Back In is the card that does it.
- The dare "by the end of my next turn"; the two-turn statuses; `progress` over the things met so far.

### draft-3, the cage: spenders, the example and the measure's shape

Taken: converters that spend what they read (Rattle the Bars, Behind the Bars, Cool Down); A Hundred Days as the owner
said it, with its dated comment and its change entry; the prize cards, which give the pot's format a job that is
neither the bars' nor Fright's (a lost move); Previously On; Slam the Door; Check the Locks; a burst that returns its
things to half their nerve; the reading in the measure's own shape, its cause, and the ask `T3-refill-line`; the
finding that a bank of bars is no route and that a reader which leaves the bars standing asks nothing.

Dropped: Jitters and its edge (a cap, and its cards added nothing in fights); the Crowd as a route; Shaken at half
the nerve (draft-2's arm: frightening becomes a guard, the safety the owner found); the door held open with things in
the cage (LN179; its slow line still won 86.9% of Act 1's fights); every thing's hits growing each move (a price on
every fight alike: here only a boss counts); Hype making every loud card louder (it changes the count the owner said
he understood; the simulation has the switch and this round did not read it); Hold the Door as a common card.

### draft-1, Cornered

Taken: the count table's column "the decision only it asks"; "what A4 may not write", held by the module's `check`;
a day as chalk on a cell at home; "never two moves running" for a move that undoes work (the Porter); Last to Leave's
bet raised to two heads; the name Make Some Noise!, with a new job.

Dropped: a cage a turn by the rule (a quiet turn earns a cage: L76); "nothing undoes the player's work" as the whole
answer to the soft lock (its careless player won 99.8% of fights and 49 bosses of 50); Megaphone making its own Hype;
Lights Out and The Applause Sign ticking each turn; a pool of 31 to find.

### draft-codex, one cage mouth

Taken: the counts written as a player would say them, with the cold read as their test (2.9); the table of states and
the answer always held (section 9); one dare judged at its own door; the owner's recorded fights kept as fixtures.

Dropped: Chalk, a budget of three a turn that pays for cards (the reference's turn, and it needs a new core member to
write energy); Hold, a held thing that skips its move (LN179); Rattle, a loss that rises each turn nothing is caged
(near a clock, L75); the Guides, Fright that stops at the nerve (a cap on the overshoot's price); Hype as a bank.

## 19. Where the judges disagreed, and what was decided

Each decision can be undone as its last sentence says.

1. **The base.** The rows judge and the bold judge put draft-2 first; the buildable judge put draft-4 first, because
   draft-2 leans on two open harness asks. Decided: draft-2's cage with draft-4's door, hand and weights. Evidence:
   draft-4's turn asked too little by its own reading; here the acts cleared read 0, 4 and 20 for the careless, greedy
   and searching players (16.2). The buildable judge's first objection is answered in the rules: with the door, a line
   whose bars are not up yet reads as a few health, where draft-2's read as a burst, so a beam does not drop it. His
   second stands as open 1. To overrule: take draft-4's sections 2.4 and 13 whole.
2. **The burst.** The bold judge keeps it as the only place work can be lost; the buildable judge and drafts 1 and 4
   take it out; the rows judge does not fault it and warns that a first-timer meets it in most fights. Decided: a
   short cage has both ends, on the control, each with its price. Evidence: with the door the careless player wins
   99.4% (93.8%) of single fights where he wins 89.4% (78.1%) without it, he still clears no act, and the search loses
   nothing (16.5). A first-timer meets a price he can read, not a cage that empties. To overrule: fork `door-price`,
   its arm with no door.
3. **A rule that reads Hype.** The rows judge takes draft-4's (every aimed scare); the bold judge takes draft-3's
   (every loud card); the buildable judge says the pool feeds either. Decided: no rule, and Megaphone as the card.
   Evidence: with the rule the Show's deck beats no more bosses (16.5), and in an earlier pass of this simulation (10
   dev seeds, before the door's price was settled) the makers alone beat 8 bosses of 10 with the rule where the whole
   deck beat 7: the starter's four scares became the readers. That is a power-up that lifts the cards a deck already
   has and keeps no place (LN139). To overrule: fork `hype-rule`.
4. **What a half-frightened thing does.** Draft-2 and draft-3 each tried the other's rule and reached opposite
   verdicts; the rows judge prefers draft-4's Cornered (at the nerve, bars short), the bold judge draft-2's (from half
   the nerve, growing). Decided: Cornered is what a burst leaves, stacking, and nothing happens at half the nerve.
   Evidence: 16.5's two arms. To overrule: fork `bite`.
5. **The hand.** Five (the rows and bold judges, drafts 1, 3 and 4) against half the deck (draft-2). Decided: five.
   Evidence: 16.5. To overrule: `draw` as v0.5 wrote it.
6. **The routes.** The bold judge would keep draft-2's stampede with a whole push and a bigger chain; the rows judge
   asks that the forgiving routes be mended before the pool is written; the buildable judge asks that every route be
   read at five cards before it is named. Decided: two routes are named, the two that read so at five cards (16.3),
   and the crowd's cards and the bank of bars are named as not routes, each with a theory. To overrule: A3 brings one
   back when its deck beats the plain decks with both halves and with neither alone.
7. **The dare's timing.** The rows judge reads "by the end of the next turn" as a rule on an announced turn; it
   passed in v0.5. Decided: the next shut. To overrule: v0.5's section 11.2.
8. **The door's price**, which no judge set. Decided: 2 health a bar, the harder arm, with the softer one as a trophy
   and a fork. Evidence: at 1 a bar the careless player clears 5 first acts of 20 on both pools (16.5). To overrule:
   fork `door-price`.

All three judges put draft-codex last, and it is taken so.

**Round 5 moved two of these and left six.** The third: there is still no rule that reads Hype, and Megaphone is no
longer "the rule as a card" for a whole fight, only for a turn (3.2); the arm with the rule now lifts the Show to
19 (18) acts of 20 (16.5), which is the same evidence stronger. The sixth: the two routes are still the Show and the
Volume, read now by acts with health carried, and their decks are built another way (8.0). The fourth was read
again with a third arm (fork `left`) and stands.

## 20. What T4 builds first, and how each promise is proved

### 20.1 What T4 builds, in order

**As built (T4).** Item 1's second path is the door in the middle of a turn that clears the room (LN248), and the build
proves two more paths (13.4).

1. **Six tests on core's paths**, before the module (13.4): a cage in the middle of the turn from `cardOp.apply`; that
   door taking the room's last thing, with a risk module's `cleared` say run before the fight closes and both modules'
   `run.close` as it closes (13.4, 13.5); an arrival from
   `enemyOp.apply`; health lost at the door past Block; a card's last operation run after core's `topdeck` choice; a
   prize's lost move, with the defining module's hit bonus added at the turn's start. Each that fails is an ask to the
   harness, named in T4's report.
2. **The end of the turn**, one pure function of the cage's state, the things, the payload and a port: shut, hold or
   burst. Every promise of the cage is proved on it first, the owner's fight among them (section 9's fixture).
3. **`cage` and `dare`** on the contract (section 13), with `value` and `scales` written with the module (LN14), and
   `kept` on Put Up Bars, Duck and Hello, Everybody!.
4. **The probe pack** in place of v0.5's, at this page's draft numbers: section 4's cards, 16.1's eight kinds of thing
   and eight fights, 8.5's statuses, 8.4's fifteen trophies as relics, and 12.5's sizes with the boss as the gate.
   The economy gives no energy. The pack's `map` is 12.6's, with its test.
5. **`bible/plan.ts`** (section 21) and **`bible/forks.json`** (section 17), then T5's measuring job. The open ask
   `T7-burst-half` asked for two of v0.5's promises to be reworded: both are replaced here (promises 4 and 7).

v0.5 stays under its tag (LN186). The pen is replaced, not kept beside the cage.

### 20.2 The promises, and the test that proves each

**As built (T4).** The promises' words are `PROMISES` in `bible/plan.ts`: promise N is `PROMISES[N - 1]`. The plan
words three past this table, each on a row placed at T4. Promise 6 names the door's price as the tuning's
(`doorPrice`, which fork `door-price` moves). Promise 18 says A Hundred Days leaves the bars standing (LN249). Promise
19 says which door judges a dare when two shut in one turn, and that a door in the middle of a turn that clears the
room judges it as the fight closes, before the case pays (LN248). Rows 18 and 19 below carry the plan's words, and promise 19's proof
has a ninth fight.

Each promise's example is a test whose title starts `promise N:`, written as a function of the thing it tests, so a
deliberate break's test runs the same example on a planted copy and expects it to fail.

| # | Promise | Its proof |
|---|---|---|
| 1 | Nothing is killed. No card lowers a thing's health but as Fright against its nerve, and a thing leaves a fight only through a shut door. | A thing frightened far past its nerve is still on the board until the end of the turn. Every `defeated` event of a won fight says caged. The pack's check finds no other path |
| 2 | There is no energy. A card costs nothing to play; its price is its Loud number, Fright on everything not shut in, in the cage or out, its own target too. | Five cards played from a hand of five. The observation has no energy. A Loud 2 card moves every loose thing 2 and a thing in the cage 2 |
| 3 | A thing runs into the cage the moment its Fright reaches its nerve, after the card that did it. In the cage no card can aim at it. | A moth at 7 of 8, a Loud 1 card: it is in the cage before the next card, and an aimed card cannot name it |
| 4 | Fright past the nerve is panic: in the cage a thing pushes with its push and with every point past its nerve. Duck calms the cage: everything in it falls back to its nerve. | A moth of nerve 8 and push 4 at Fright 8 is held by 4 bars. At Fright 11 it is short by 3 on 4 bars. After Duck it is held by 4 |
| 5 | When the bars cover the push, the end of the turn shuts the door on everything in the cage as one cell. The cell takes every bar. An empty cage keeps its bars. | Two things shut in on 20 bars: one cell of two, bars 0, a new cage open. The same end of turn with nothing in the cage: bars 20 |
| 6 | A short cage offers two ends. Held, he loses 2 health for each bar short, Block does not stop it, and the door shuts. Holding is not offered when it would end the run. | Push 7 on 6 bars with Block 10: the menu lists both; held, he loses 2 and keeps his Block for the hit. At 2 health the menu lists the burst alone |
| 7 | A burst lets everything out at half its nerve with no panic, Cornered once more. On the things' turn each hit of what got out breaks the bars still up first, a bar a point, and only the rest reaches him; bars it does not break stay up. Nothing it lets out can run back in without being frightened again. (A4 r3, LN704, LN717, LN719: it took every bar.) | After a burst on 3 bars the bars still read 3, each thing stands at half its nerve, loose and Cornered; a moth's hit of 4 breaks the 3 and 1 reaches him, a guard's 6 then passes whole; an end of turn with no card played changes nothing in the cage |
| 8 | A Cornered thing hits half again as hard for each time it got out, until it is caged. | A hit of 8 lands as 12 after one burst and as 16 after two; its intent shows it; caged, it is gone |
| 9 | Nothing is in the cage during the things' turn, and everything not shut in acts. Only a prize takes a thing's move; a card that gives one is used up, and a boss that counts still counts the move he loses. | Over the probe's walks, no enemy phase begins with a thing in the cage, and no status or rule takes a loose thing's move but a prize. A Prize Nobody Asked For played twice in a fight from a deck that holds one: the second is not there. The Counting Man with a prize: his next hit is 2 harder than his last, not 1 |
| 10 | What the screen shows before the end of the turn is what the end of the turn does. | Over the probe's walks, for each payload: the `mech` events of `endTurnPlan` (who is shut in, the health at the door, the burst) equal the events that follow |
| 11 | The fight is won only when the last thing is shut in. | The last thing in the cage on short bars: the fight goes on. Shut or held: won |
| 12 | He draws five cards a turn. A plain card that draws two puts a card of his hand back on top of the draw pile. No card is played twice in a turn. | Decks of 10, 17 and 24 draw 5. Read Me the Rules played from a hand of five: six cards seen, one of them put back and the first card of the next hand, five played at most. Three draws played with the pile run out: the shuffle holds none of them |
| 13 | The first hand of a fight holds a quiet Block card when the deck has one. | Twenty shuffles of the starter: every first hand holds Duck, and the draw pile's cards are the same cards |
| 14 | Put Up Bars, Duck and Hello, Everybody! are kept: Nan never takes the last of each out, and her page says why. | A run played to a shop: no last copy of the three is on the take-out list, and the page's line is there. A deck of the kept cards alone frightens and cages a room of moths |
| 15 | A hider's intent shows from the moment a card is aimed at it. A card's Loud number alone does not find it. | Lights Out: still hidden. Surprise! on it: shown, and it stays shown |
| 16 | Hype never falls but by a card that spends it. Megaphone lasts the turn it is played, works only through a card he aims at a thing, and is not used up. | Ten turns with no Hype card: Hype as it was. Megaphone played at Hype 5: Surprise! frightens its target 5 more this turn and Put Up Bars frightens nothing; next turn Surprise! frightens 5, and Megaphone is in the discard pile |
| 17 | A converter spends what it reads, and a route's reader has a floor, but for a boss's four, which A3 floors or prices: The Big Reveal, Cool Down, Megaphone and Make Some Noise! do nothing at no count but their Loud (T5 r7). | Rattle the Bars on 20 bars: every loose thing takes 10, bars 10. Behind the Bars on 20: Block 10, bars 10. The Big Reveal and Cool Down at Hype 6: Hype 0. The Unboxing at Hype 0 frightens 6 and Crowd Barrier puts up 6 bars. Air Horn after four Surprise! and Hello, Everybody! reads no big noise: its own act is 3 on every loose thing; after Lights Out its act is 23 (T5 r9: the kept card is under the big line). Every route reader at no count: The Unboxing, Crowd Barrier, Air Horn and Wall of Sound do their floor of 6; The Big Reveal, Cool Down, Megaphone and Make Some Noise! do nothing but their Loud |
| 18 | A Hundred Days shuts the thing in the cage that pushes hardest in a cell of its own, whatever the bars, with a hundred days on its door, and leaves the bars standing. With the cage empty it cannot be played. No card may be played on one loose thing and not on another. | A Keter and a moth in the cage with no bars: the Keter is caged, the cell reads a hundred days, and the moth is still in the cage. With bars up, the bars stand as they were. With the cage empty: `cannotPlay`. Last One In with a moth at half its nerve and the boss under half: the moth runs in, and the card names no thing. `cage.check` on the pack |
| 19 | A dare names its bet. It is judged at the next door that shuts after it is taken, held or not, in the middle of a turn or at its end: of two doors after it in one turn the first judges it, a door shut before it never does, and a door in the middle of a turn that clears the room judges it as the fight closes, before the case pays. A burst before its door loses it. Won, it pays prize money. Lost, its forfeit lands at the start of the next turn, or at the first turn of the next fight, or, in the run's last fight, as it closes, never taking his last health. | Nine fights: a dare met by a shut; one met by a held door; one lost to a burst; one met as the room clears at the turn's end; one missed as it clears, whose forfeit is the first thing the next fight does; one met by Slam the Door on three in the middle of the turn, where the end of turn's door then shuts on one; one taken after Slam the Door in the same turn, which that door does not judge; one lost to A Hundred Days' cell of one; and a door in the middle of a turn that clears the room, one dare met by it and one lost to it, judged as the fight closes, before the case pays. Slam the Door on an empty cage judges nothing. A dare open over three turns with an empty cage is still open |
| 20 | Each dare open when another is taken raises the new one's forfeit. Nothing refuses a dare. A dare card is used up. | Three dares in one turn: their forfeits rise by the step, and all three are open. A deck with one Last to Leave, played ten turns behind a held room: one bet taken |
| 21 | `dare` writes none of `cage`'s state. | 13.3's test, on the pair of modules |
| 22 | A cell pays prize money by the square of its head count as the fight closes, and nothing else: no pay reads the turns a fight took or the days on a door. | Cells of 3, 1 and 1 pay 11. The same cells shut on turn 3 and on turn 30 pay 11, and the fight's reward is the same |
| 23 | `progress` never falls. | A burst after a cage, and a boss's call, each leave it where it was. `mechanic.contract`'s probe reads it too |
| 24 | No fight is left that he can neither win nor lose. | Section 9's fixture, as the owner met it. Each probe fight under a player that plays every loud card it holds, and under one whose deck is the three kept cards alone, ends by its own rules. `cage.check` refuses a thing that mends more nerve or cuts more bars a turn than section 9 allows |
| 25 | Nothing counts turns: no status lasts a number of turns, and no rule fires on a turn's number or on a count reaching a number. | `cage.check` on the pack; A Hundred Days is a card played, and its hundred is a record |

### 20.3 The deliberate breaks

**As built (T4).** The dare hears no door, so its break is a door the dare misses, and the door that clears the room is
among them (LN248).

T4 makes each break and shows the check that catches it.

| Break | Caught by |
|---|---|
| `dare` takes a bar off the cage when it bills | The engine's L62 comparison; promise 21's test |
| A thing at zero is removed as killed | Promise 1's example |
| Noise that does not reach the cage | Promises 2 and 4 |
| A cell that leaves the bars standing | Promise 5's example |
| A held door that Block pays for; a held door offered at 2 health | Promise 6's example |
| A burst that leaves things at their nerve, so they run straight back in (v0.5's soft lock) | Promises 7 and 24 |
| A thing in the cage that keeps its place, and loses its move, over the things' turn (v0.5's held door) | Promise 9's example |
| A plan before the end of the turn that leaves out a runner | Promise 10's example |
| A hand of half the deck | Promise 12's example |
| The shop offering Duck, Put Up Bars or Hello, Everybody! for take-out | Promise 14's example |
| Megaphone firing on a card with no target; Megaphone lasting past its turn | Promise 16's example |
| A prize card that comes round again; a boss whose count waits while he holds a prize | Promise 9's example |
| Read Me the Rules that puts no card back | Promise 12's example |
| A card that may be played on one loose thing and not on another | `cage.check`; promise 18's example |
| A door in the middle of a turn that the dare misses, the door that clears the room among them; a dare judged by a door that shut before it was taken | Promise 19's examples |
| A dare card that is not used up | Promise 20's example |
| Rattle the Bars that keeps the bars | Promise 17's example |
| A dare judged at the end of the next turn | Promise 19's example |
| A trophy or pay that grows with the turns a fight took | Promise 22's example |
| `progress` that falls at a burst or at an arrival | Promise 23's example; `mechanic.contract`'s probe |
| A status that lasts two turns; a thing that mends its whole nerve each turn | `cage.check`; promises 24 and 25 |
| A card with a `mech` event the cage does not know; an aimed card with no `aimed`; a power not used up | `cage.check` |
| A dare card with no bet | `dare.check` |

## 21. The plan

**As built (T4).** The plan is `yard/games/beast/bible/plan.ts` and the forks are `yard/games/beast/bible/forks.json`.
Where this table and those files differ, the files are the build. Four rows changed: the forks (fork `gate`'s arms
change the boss's size, and fork `left` reads its second arm as two), `scalesSaid` (eleven counts, each a phrase or a
pattern), the statuses (Spooked, a prize and Hiding are the cage's marks), and what a check counts (21 scalers, for
8.7's three more; 25 encounters, for Act 1's pieces on the Site's plan).

What the next stage writes as data in `yard/games/beast/bible/plan.ts` (export `plan`, a `Plan` of
`yard/harness/checks/types.ts`), where the checks read it. No identifier carries the title or the hook: the modules are
`cage` and `dare`.

| Part | What it holds |
|---|---|
| **The modules** | `plan.mechanics`: `cage` (defining), `dare` (risk). `secondWay: false` and `atZero: "stays"` are the `cage` module's own members |
| **The promises** | `plan.promises`: the twenty-five of 20.2, in order, from a `PROMISES` list (promise N is `PROMISES[N - 1]`), three of them worded past 20.2's table (20.2) |
| **The forks** | `bible/forks.json`: the seven of section 17, with 18 arms, written before anything is measured. Each arm sets content paths; fork `gate`'s second and third arms change the boss's size instead (`sizes`: `bossAs`, `count`), and fork `left`'s second arm is two, Cornered at a quarter again and at half again. Each fork has its measure, its direction, its player and its population. Its `job` is T5's measuring job |
| **The growth systems** | `plan.growth`, four: "the deck: a route's makers and readers, found and bought"; "Ruth's pages: a card's better face"; "trophies: what changes the best maker, lifts a limit of the cage, or leans into dares"; "the block: cells that pay by the square of their head count" |
| **The routes** | `plan.archetypes`: `show`, `volume` (section 8). A card's route is its `mech.cage.route`; the cage's readers and the bars' parts carry `cage`, and belong to no route. Each route's counts are the `scales` words of 8.7: "your Hype"; "the big noise this turn" and "loud cards of 3 or more". Each is read in fights beside the plain decks of its size and in the measure's shape |
| **`scalesSaid`** | For each of the eleven counts `scales` names (8.7), the words a card's text says it grows with, a phrase or a pattern. Hype: "for each Hype", "by your Hype" or "double your Hype". The bars: "double your bars", "take every bar", "take half your bars" or "for every N bars". One phrase each for the rest: "for each point of big noise", "every Loud number of 3 or more", "the push in the cage", "for each thing in the cage", "for each different class in the cage", "the panic in the cage", "for each of these on it: Cornered, Spooked, Starstruck, a prize", "double its Fright", "for each card a card has drawn you this turn" |
| **The risk resource** | Not a field of `Plan`. Dares: the open dares, the forfeits due and what is owed are `dare`'s state (13.2) |
| **The statuses** | Not a field. The pack's status table holds Cornered, Starstruck and the Counting Man's count (8.5). Spooked, a prize and Hiding are the cage's marks. Netted is A4's. Hype and panic are the cage's own counts. Block is the chassis's. Fright is the chassis's health under the word "nerve" |
| **The map** | The content's `map`, as 12.6 writes it, with A1's test that every seed's act meets it. Not a field of `Plan` |
| **The hub's places** | `plan.hub`: none of the module's. The story's rooms: the bunk room (Rest), the tray lift's hatch (Shop), the block and Cell One (home) |
| **What a check counts** | `plan.counts`, what this plan itself promises: `acts` 3; `people` and `bosses` as `bible/story.ts` names them; `archetypes` 2; `scalers` 21 (every card 8.7 gives a growth word); `growth` 4; `promises` 25; `forks` 7. And the probe pack's sizes, which T4 writes as it builds it: `cards` 53 kinds (the starter's 4 and 49 of the pool), `enemies` 8 kinds, `encounters` 25 (Act 1's pieces on the Site's plan, with 16.1's eight fights among them: 5 plain, 2 hard, 1 boss), `relics` 15. The game's pool, relics and encounters are A3's and A4's to write here when they write them; the harness's content plan is the target `content.counts`, and no number of it is copied |
| **Acts built** | `plan.built`: absent. The first act by the join and every act by the integration, as the graph has it |

## 22. Carried from round 3, and dropped

**Carried**, because the owner did not fault it: the premise (things frightened into a cage whose door the player
shuts); nerve as the chassis's health, Fright, and panic past the nerve; class as what a thing takes to hold; every
card Loud, no energy, a played card kept out, the first hand's quiet Block; the answer to a thing frightened too far
(Duck's calm, now a kept card, and a burst that calms what it lets out, T7 round 4's mend); Hype with one way up and
named readers (LN175); the dares; the block and its prize money by the square; Ruth's pages, Nan's hatch and her
three things, the trophies' kinds; hiders and the aimed answer; the Site's plan of 12.6; the bosses' directions.

**Relied on and not changed** (LN192, LN199): the story's cage, cell, chalk mark, door, camera and net; the Porter's
manners; the play triangle as the end-turn control and the made-up video site's dress; every picture the game has.
What the screen must newly say is the ask `T3-cage-screen`, with the pictures there are (LN200).

**Dropped**, each on the owner's words:

- **The held door** (LN179, LN180): held things lost their moves while bars stood. Now every end of turn empties the
  cage.
- **The pot** (LN173, LN174): it did the bars' job and Fright's at one press. Its format, the prize nobody asked for,
  is now two cards with a job of their own: a thing holding a prize loses its next move.
- **The days on the door, Tally and the lock at a hundred** (LN171, LN172, LN181, L75): section 5.
- **The rattle and the scarecrow**: counts the new rules do not need.
- **Shaken** at half the nerve: it made frightening a guard.
- **The hand of half the deck**, **things running in only at the press**, **bars standing after a shut**, and **the
  strain's size**: each on a reading of 16.5.

**New in round 4**: the door held with health; Cornered; a cell that takes every bar; run-ins in the middle of the
turn; the Volume; converters that spend; 54 card kinds where v0.5 had 32, and 15 trophies where it had 10, on three
counts in place of five.

**Round 5 kept every rule of the cage** (LN201, LN85): the run-in, panic, the end of the turn, the door, the burst and
Cornered, the hand of five, Hype with no rule. It changed twelve cards (the list under section 4's tables), took one
out (53 kinds), kept a third starter card, gave a plain draw its price (2.2), put one more count on the screen's list
(2.9), made the act's boss a gate (12.5), and mended the two contract paths (13.5).

## 23. The owner's rows and the lines carried

| Row | Met by |
|---|---|
| L13-story, L13-style | Built on the story and the kept style as they stand (LN192); section 22 lists what is relied on |
| L17 | One defining mechanic, the cage, before any content. T4 replaces the pen's pack from it |
| L5, L80 | The reference read for its reasons: a turn is new when it changes what is scarce (section 1); depth is a count's parts, not its share (section 3). One card pool |
| L9 | Section 7: four growth systems |
| L21 | 8.4: Earplugs, The Old Padlock, Spare Key and The Padded Cage each lift a limit of the cage and keep a price |
| L25 | Two routes (8.1, 8.2), each clearing more acts than every plain deck of its size (16.3); the cage's readers and the bars' parts (8.3); dares |
| L26 | 16.6: two cards that draw are worth more than one, and one more than none, with the card each puts back; Previously On names stacking. A free draw of two was priced because three of it passed the gate alone (2.2) |
| L27, L28 | 8.5's table; Mixed Bag, Mixed Company and Never Seen Anything Like It pay for mixing |
| L75 | Nothing counts down. No status lasts a number of turns (8.5), the dare is judged at a door (section 6), the lock at a hundred is gone (section 5); promise 25 |
| L76 | 2.8, promise 22, section 9: nothing is paid for turns, no slow line beats a boss or clears an act, and a dare card is used up, so no pay grows with the turns waited (section 6) |
| L133, P1 | 8.6; each route's cost is its own and nothing is capped |
| P17 | Section 25 ends with what was done and what is open |
| B5.14-office | 12.3 |
| B5.25-kind, B5.16-own-turn | The verbs are containment's (cage, class, a burst) and the challenge video's (formats, Hype, the bet); section 1 and section 15's last lines |
| B1.4-risk-relics | Section 6's three trophies |
| LN7 | Section 5: the example as a card, dated, the hundred unmoved, its two changes newest first, each with its cause for `run/changes.tsv` |
| LN10, LN12 | Section 4: a format beside every card; section 15's name checks |
| LN12-cage | Promise 1; nothing has health to lose and nothing leaves but by a shut door |
| LN13, LN137 | Section 8: each route with its readers and makers, what it asks, what it gives and its cost, read three ways by acts and by bosses (16.3), with its careless player beside its search |
| LN14 | 8.7's `scales`, for T4 to write with the module |
| LN21, LN33, LN39, LN125 | 12.6 |
| LN74 | 12.4: the Counting Man threatens from his first turn and counts; no rule forbids a first-turn cage |
| LN75, LN77 | 2.2 and 16.6: five cards; a find is better than the starter's cards, each card of a route's deck among them; draws and Nan's take-out lessen a larger deck |
| LN85, LN86, LN88 | 8.0, 8.3 and 16.6: each weak card or route with its theory and the test that was run; every find beside a card that does nothing; what a place in the hand is worth, measured |
| LN90 | 16.8: the pilot mended before a deck was read (a draw goes first), and what the search still misses (the card put back) |
| LN139 | 3.2 and 8.4: no rule lifts the starter's scares by Hype, and Megaphone lasts a turn and keeps its place; Make Some Noise! reads only big loud cards |
| LN141 | 3.1: every converter spends what it reads; Air Horn and Wall of Sound read only the noise of big loud cards, which a deck has to hold (8.2); promise 17 |
| LN152 to LN154 | Section 9; promises 6, 7, 14 and 24; a deck always holds a loud card |
| LN170 | Seven rules (section 2), eight counts in a starter fight; a deck built toward a core mechanic is no longer worse for it (8.0) |
| LN171 to LN174, LN181, LN182 | 2.9 (every count the fight keeps, the turn's big noise among them, as a player says it, with the decision only it asks); section 5 (the tally gone); section 22 (the pot gone, its format given a job) |
| LN175 | 3.2: Hype one way up, no rule added to it |
| LN176, LN177, LN178, LN189 | Section 3: each core count by its makers, multiplier, converters, protector, cash-in and trophies, the pool's size and the share |
| LN179, LN180, LN184 | Section 9: nothing waits in the cage; a prize is used up and a boss counts through it; two slow lines measured with the safest decks, none beating a boss or clearing an act. What is not met: a rising price on a slow line in an ordinary room (25, open 3) |
| LN194, LN195, LN199 | A beaten thing goes into a cage and the cage is the whole game; bars stay, changed; the plain floor is not what was built |
| LN196 to LN198 | 12.4: SCP-3125's fight is a real fight won by a cage, and the video is the ending's |

## 24. Decided in this seat

**As built (T4).** Round 5's row "G1 is mended by the cage telling its doors again, and `dare` reading the chassis's
count" is overruled. T4 built the turn's marks, which the dare reads, because a door that clears the room runs no turn
end (LN248; 13.2, 13.5).

Each can be undone. Section 19 holds the eight that answer a judge.

| Decision | The alternative | Evidence | To overrule |
|---|---|---|---|
| The simulation's files replace round 3's in `synthesis/` beside this page | keep the pen's simulation there too | two models of two mechanics under one name mislead a reader; v0.5's files are in git and under its tag (LN186) | restore them from the tag into a folder of their own |
| Put Up Bars is kept, as Duck is | only Duck | a deck with no bar card, little health and enough Block can neither cage the last thing nor lose (section 9) | drop `kept` from it and keep promise 24's test, which then fails on that deck |
| The Counting Man counts: 1 harder each move | Cornered from half the nerve as his ramp (draft-2) | with the bite gone a boss needs a ramp of his own (LN74); a steeper count cost the search acts of Act 1 in an early pass | A4 writes his pattern |
| Round 4's Act 2 and Act 3 sizes (2.2 and 2.6 times, every thing alike) | draft-2's (3 and 4 times, at a hand of half the deck) | replaced in round 5 by the row below | |
| A Hundred Days asks half the nerve | only a thing already in the cage | the owner's example is "lock this guy in a cage"; draft-3's form, which two judges took | the condition is a draft number with its change entry |
| The Volume is named a route with its caveat written | name the Show alone | it beats the plain decks at Act 3's size on both pools and needs its partners there (16.3) | read it at T5; where it does not clear, `plan.archetypes` holds one route and A3 owes a second |
| A4 may write a thing that undoes Fright or bars, inside a bound | forbid it (draft-1) | SCP-3125's forgetting is the story's own; the bound and a shown answer keep LN154 | `cage.check` refuses every such move |
| The ask `T7-burst-half` is left open | close it | its promises are replaced here, but `bible/plan.ts` is T4's to write | T4 closes it with the plan |

Round 5's, each on a finding of round 4's referee or on a cause found under T1:

| Decision | The alternative | Evidence | To overrule |
|---|---|---|---|
| An act's boss is a gate: counting 2 from Act 2, grown as his rooms (1.5 and 1.7 times; T5 r7 closed fork `gate` on boss-as-rooms, where round 5 had him at 2.0 and 2.2: on the trusted reference only the smaller boss let a route clear three acts in ten) | every thing of an act grown alike and a boss counting by one (round 4) | with either alternative the plain cover deck clears as many acts as the routes or more (16.5); with the gate the routes clear 17 (24) and 16 (14) of 40 and the best plain decks 10 (8) and 3 (11) | fork `gate`; A4 and A6 size the acts and keep the shape |
| A plain draw of two puts a card back on the draw pile | used up when played; a card to the discard pile; left free | free, three in a plain deck pass the gate 19 (18) times in 20; used up, three still cleared 19 (19) acts in an early pass; a chosen discard is no card operation of core's, and `topdeck` is | fork `draw-back`; a discard needs an ask to the harness |
| A maker pays now and a reader has a floor of a starter card | makers and readers that do nothing alone (round 4) | 8.0, cause 1; in the starter each such card now reads with the plain finds (16.6) | take the floors off: the cards are round 4's |
| A route's deck is two readers, two makers, a Read Me the Rules and two Take Covers | round 4's three scalers, two partners, Steel Bars, Take Cover | every four-card build of each route was read on dev seeds; a third reader with no floor made each worse | name another build; `sim.py`'s `ROUTES` holds it |
| Megaphone lasts a turn and is not used up | a power for the fight (round 4) | LN139's own words (a lift that keeps no place); the reading does not tell the forms apart at Act 1's size (16.6) | make it a power again; then T5 reads it with The Biscuit Tin in play |
| Air Horn and Wall of Sound read the big noise; Air Horn at 4 a point | every Loud of the turn at 3 a point (round 4) | LN141; with the narrower count the Volume reads no worse (8.2) | `BIGLOUD=0` in the simulation is round 4's count |
| A prize card is used up, a boss counts through a prize, Too Scared to Swing is out | the prize kept; a thing never losing two moves running | with the prize kept, a deck of two clears 18 (19) acts of 20 and a stall line beats 12 (13) bosses (section 9) | the second alternative is the referee's other mend, not read |
| A Hundred Days acts on the hardest pusher in the cage | half the nerve (round 4); three quarters | 16.6: at half the nerve two copies pass a gate 14 (14) times in 20 in a plain deck; and G2 | the condition is a draft number with its change entry; a loose target needs an ask for `aimable` given the card |
| Last One In picks its own thing; Hello, Everybody! is kept; a dare card is used up | each as round 4 had it | G2; finding T8 with its reading; finding T5 by structure | each is one line of section 4 |
| G1 is mended by the cage telling its doors again, and `dare` reading the chassis's count | an ask to the harness for `emitMech` to be heard outside a turn end | no core member is needed; `enc.defeated` is state a risk module may read | file the ask and drop 13.2's count |
| Cornered when left at half the nerve is not taken | take it as the price on a slow line | at half again a stack the search clears 3 (2) Act 1 acts with the starter; at a quarter again, read on 40 seeds in an early pass, plain decks and routes stood level | fork `left` |
| Acts are read on 40 seeds a pool | 20, as every other reading | the order of a deck's cards alone moved 20 acts by about 4 | read them on 20: 16.5's last column is that reading |

## 25. Done and open

**As built (T4).** This section is round 5's record. Where its gate table says the cage tells its doors again and
`dare` reads `enc.defeated`, T4 built the turn's marks in their place (13.2, 13.5; LN248). Open item 9's module now
exists; the owner's recorded run is still to be replayed on it (17, carried to T5). T4's own done and open are in its
report.

**Done in round 5.** Round 4's mechanic revised on its referee's two contract paths and ten findings (LN201), with
the cage's rules left as they stood. The two paths are mended inside the contract as built (13.5). The three
findings that contradicted a row placed here are mended at their cause: the prize (section 9), a deck with nothing
loud (2.2, section 9), the count off the screen's list (2.9). The main work, a route deck clearing fewer acts than a
plain one, has four causes found and tested (8.0) and is mended in the cards, in the price of a draw and in the
shape of an act: each route now clears more acts than every plain deck of its size on dev and confirm seeds, at Act
2's sizes and at Act 3's (16.3). The four cards or rules that paid without a price are each priced or read (sections
5 and 6, 8.2, 8.4, 16.6). The two findings carried to T5 are in section 17 with their tests. The simulation was run
again on everything that changed, and section 16 has its numbers beside round 4's. `titles.py check`, `belongs.py
check` and `entries.py check` pass on this page.

**The gate's three parts** (T3's gate in `yard/harness/graph.ts`, judged by hand):

| Part | Where |
|---|---|
| The module's contract fits (6.1; X4-contract) | Sections 13.1 and 13.2: every member named is in core as built. 13.5: the two paths round 4 left out, each mended with no new core member (a door in the middle of a turn is told again at the turn's end, and `dare` reads the chassis's count of things caged; no card is refused by its target). 13.4: four paths are proved by T4's first tests |
| Three or more growth systems (L9) | Section 7: four, with a worked case |
| The risk module writes none of the defining module's state (L62) | Sections 6 and 13.3: by structure and by test; `dare` reads `enc.defeated` and writes nothing of the cage's; Crowd Pleaser's count is the cage's, told by the dare card's own `cage` operation |

**Open, worst first.**

1. **In the routes measure's own shape no deck reads near the growth line, and the reading fell in this round**
   (16.7): 1.18 and 1.31 where round 4's decks read 1.54 and 1.61, with four route cards in the deck where round 4's
   held seven. The ask `T3-refill-line` stands open to the harness; until it is answered `bold.spike-proved` and
   `bold.routes` cannot say whether these routes clear.
2. **The Volume stands over the plain decks by little.** By acts over Act 2 it is three of forty over the best plain
   deck on confirm seeds, and its makers alone beat 8 (7) bosses of 40. It is named a route on its three readings
   together (8.2). T5 reads it again with the reference player; where it does not clear, A3 owes a second route.
3. **A slow line in an ordinary room pays a steady price, not a rising one** (section 9). Row LN180's "costs more the
   longer it is held" is met at the gate, by a boss whose count does not wait, and not in a room. The rule that would
   meet it everywhere (fork `left`) is far too dear at these numbers and is not tuned.
4. **From full health a plain deck of aimed scares still beats Act 2's boss as often as the Show** on dev seeds
   (30 of 40), and falls in the rooms before him (16.3). A4's rooms decide whether that deck arrives.
5. **The sizes were set in this round so that the gate reads as one** (16.8), and Act 3's rooms as drafted cost every
   deck most of its health. A4 and A6 size the acts; fork `gate` holds the shape.
6. **Megaphone, Cool Down, The Big Reveal and Make Some Noise! made every act's deck worse** (8.0): readers with no
   floor. They are named for A3 as a boss's cards.
7. **The simulation's search sees one turn** (16.8): the card put back, a held door and the push's size rest on it.
   Forks `draw-back`, `door-price` and `push` are read at T5 by the reference player.
8. **Not simulated**: the dares (section 6's mend is by structure), hiders, the guards' cuts and nets, the Porter, the
   Director, SCP-3125, trophies, pages, the shop, and 7 of the 53 card kinds.
9. **The owner's recorded soft-lock run is not replayed**: there is no module for these rules yet. Section 9's fixture
   is its shape, and T4's promise 24 plays it.
10. **The gate has no check**; its judgment is by hand.
