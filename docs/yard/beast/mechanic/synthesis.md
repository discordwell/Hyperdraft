# The cage: beast's mechanic, decided (round 4)

Stage T3 (mechanic) of *Everybody Back In* (id `beast`), the synthesis of round 4, 2026-12-12. One mechanic, built
from the five drafts beside this file (`draft-1.md` to `draft-4.md`, `draft-codex.md`), the three judges' reports
(`run/results/T3/r4/p0/judge-*.md`) and a simulation of the result (section 16). The round runs on the owner's words of
2026-12-12 (LN170 to LN180, LN187, LN192 to LN199) and replaces round 3's pen, beast v0.5. Section 22 says what is
carried from v0.5 and what is dropped; sections 18 and 19 say what came from each draft and how the judges'
disagreements were decided.

Every number of a card, a thing or a rule here is a draft number, set so the simulation's players spread. T4 writes the
probe pack at these numbers; A3, A4 and A6 set the game's. No target's number is written here: targets live in
`yard/harness/targets.ts`.

The simulation is a throwaway model of this page, not the game. It is beside this file, in `synthesis/`: `sim.py` (the
rules, five players, every reading), `runall.sh` (every reading for one seed pool), `short.py` (one line a result), the
result files in `out-dev/` and `out-confirm/`, and `example-boss.txt`. Run it from that folder, under a lease of the
yard's worker lock, one slot: `sh runall.sh dev 20`.

## On one page

- **What is scarce in a turn.** Quiet, once something is in the cage. Every card is free. Most are loud: they
  frighten the whole room. Whatever reaches its nerve runs into the cage at once and waits there for the end of the
  turn, and every loud card played after that makes it push the bars harder.
- **The turn.** Five cards, no energy. Play any of them, in any order. Then end the turn: the door shuts on everything
  in the cage if the bars hold it. That is one cell, out of the fight, and the cell takes every bar with it.
- **A short cage has two ends, and he picks.** He **holds the door** himself, and pays 2 health for every bar he is
  short. Or the cage **bursts**: the bars are gone, everything in it is out at half its nerve, and it is **Cornered**:
  it hits half again as hard until it is caged. Both are on the end-turn control, each with what it costs.
- **Nothing waits in the cage** (LN179). Every end of turn empties it, one way or the other. A thing that is not shut
  in acts every turn.
- **Three counts are his to grow.** **Fright** on each thing (who is ready), **bars** on the cage (how many it holds),
  **Hype** on him (the show, as the owner understood it, LN175). The pot and the days on the door are gone from the
  fight (LN171, LN173). A starter fight shows eight counts; section 2.9 says what raises each, what it does, and the
  one decision it asks.
- **Two core mechanics, each by its parts** (LN177, LN189; section 3): the cage (Fright in, bars to hold it) and the
  show (Hype). The draft pool is 54 card kinds and 15 trophies. Loud is the price ordinary cards pay.
- **Two routes that are arranged, and two that are not routes** (section 8). **The Show**: Hype makers, then the cards
  that read Hype. **The Volume**: big loud cards made bigger, then the cards that read the turn's noise. Each beats the
  plain decks only with its partners. The cards that read the crowd in the cage, and the cards that bank bars, read
  under plain decks in the simulation: they are the core counts' parts, and no route.
- **The risk module: dares**, carried, judged at the next shut door and never on an announced turn (L75).
- **Growth systems that multiply** (section 7): the deck, Ruth's pages, trophies, the block.
- **The run** is the Site's plan as round 3 settled it, in the map's terms as the core holds them now (section 12.6).
- **What the simulation says** (section 16; 20 dev seeds, confirm seeds in 16.9). With the starter at Act 1's size the
  searching player clears 20 acts of 20, the one-ply greedy player 4, and the player who plays every card none, though
  he wins 99.4% of single fights from full health: a first run loses on health and an expert walks Act 1. At Act 3's
  size the best plain deck of twenty-four beats the boss 2 times in 20; the Volume's deck beats him 10 times and the
  Show's 8. The safest slow line wins no boss at any size. No fight in any reading ran to the cap.
- **Open, worst first** (section 25): in the routes measure's own shape, the room filled again as it clears, no deck
  reads near the growth line, because bars a turn bind there; the ask `T3-refill-line` stands.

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
(`Tuning.playedStaysOut`). A card that draws adds to this turn's hand. The first hand of a fight holds a quiet Block
card when the deck has one (carried from v0.5).

A deck that grows thins its five, as the reference's does. A small deck is stronger than a large one, which is how a
deckbuilder plays (LN75). What lessens a larger deck's cost is cards that draw, and Nan taking a card off his hands
(LN77). Two starter cards are **kept**: Put Up Bars and Duck. Nan never takes them out, so every deck can always build
a cage and calm it (2.6, 9).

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
- **Let it burst.** The bars are gone. Everything in the cage is loose again with its Fright at half its nerve and its
  panic gone, and it is **Cornered**: its hits land half again as hard until it is caged. A thing that gets out a
  second time is Cornered twice, and so on with no top. "End turn: the cage bursts (2 get out)".

This is the answer to a thing frightened too far, and every deck holds it from the first fight, on the control
(LN153). **Duck**, a starter card, is the cheaper answer: it calms the cage, so everything in it falls back to its
nerve and its panic is gone.

### 2.7 Their turn

Everything not shut in acts on the intent it showed, a Cornered thing half again as hard for each time it got out.
Nothing is in the cage during their turn: the end of his turn emptied it. A thing that arrives (a boss's call, a door
the Porter opens) shows its intent first and acts a turn later.

### 2.8 The end of a fight

The fight is won when the last thing is shut in. It is lost when his health is gone; health carries from fight to
fight. There is no second way through (`secondWay` is false). Caging pays nothing more for being slow or fast (L76).

### 2.9 Every count on the screen (LN172, LN174)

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
| An open dare | a chip by my plate: the bet and the forfeit | "A dare card. Money if my next door shuts on that many." | n/a | whether the bet is worth a bigger cell |

A starter fight shows the first eight; Hype, Cornered and a dare appear when a card or a burst brings them. That is
eight to eleven, against 17 to 24 in v0.5 and 7 to 13 in the references (research `counts.md`). Spooked, Starstruck, a
prize and Hiding are statuses, each with a chip and a hover (8.5). The draw and discard piles are the reference's. The
first fight teaches three things by script, as the reference's first fight teaches energy, Block and intent: **a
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
| Makers, from another count | The Unboxing and Megaphone (Hype); Air Horn (the turn's noise); Peer Pressure (the push in the cage); Rattle the Bars (bars) | Crowd Barrier (Hype); Wall of Sound (the turn's noise); Squeeze In (the push in the cage); Mixed Company (classes in the cage) |
| Makers, on a run-in | Everybody Back In | |
| Multiplier | Double Take (one thing's Fright); Spooked (every Loud twice on it); Make Some Noise! and Louder! (Loud itself) | Double Up |
| Converters, each spending what it reads (LN141) | Too Scared to Swing (Fright into a lost move, on a thing past half its nerve); Reaction Shot (panic into Hype, and the cage is calmed) | Rattle the Bars (every bar down, into Fright); Behind the Bars (half the bars down, into Block) |
| Protects | Duck and Hold Still (calm the cage) | Scaffolding (a shut door takes only the bars it needs) |
| Cash-in the player times | the run-in; Last One In; A Hundred Days | the end of the turn; Slam the Door (a shut in the middle of the turn); holding the door |
| Reads it | Never Seen Anything Like It; Head Count | Check the Locks |

**The price ordinary cards pay** is Loud: it is on 26 of the 54 kinds and on 2 of the starter's 4. Each loud card feeds
every reader of noise (Air Horn, Wall of Sound, Spooked, Make Some Noise!), as Exhaust's bearers feed its readers in
the reference, and each pushes on the cage after a run-in, which is the order every turn asks.

**Trophies that change how it plays** (Q-depth-6): Indoor Voice (cards of Loud 1 are quiet: aimed makers beat spread
ones), The Bullhorn (his first loud card each turn is Loud 3 more: spread beats aimed), Earplugs (noise does not reach
the cage), The Old Padlock (the first door each fight takes only the bars it needs), Spare Key (holding the door costs
1 health a bar), The Padded Cage (the first burst each fight leaves nothing Cornered), The Stick of Chalk (a door shut
on two or more frightens every loose thing 3), Party Popper (the first loud card each turn draws a card).

### 3.2 The show: Hype

Kept as the owner understood it (LN175): one way up, no way down in a fight but a card that spends it on purpose, and
named cards that turn it into numbers the screen already shows (the reference's Strength in shape, research
`counts.md`).

| Part | Cards and trophies |
|---|---|
| Makers, once | Turn It Up (+3), Hype Man (+5, Loud 3), Wait For It (+2, Block 4), Double Dare (+4, with a bet) |
| Makers, from another count | The Crowd Goes Wild (a power: +1 for each thing a door shuts on); Reaction Shot (+ the panic in the cage) |
| Multiplier | Go Viral (double it; used up) |
| Converters | Crowd Barrier (bars 2 for each Hype); Cool Down (spend it all: Block 3 for each) |
| Cash-ins | The Unboxing (frighten one thing 3 for each Hype); The Big Reveal (spend it all: every loose thing 3 for each); Megaphone (a power: every card he aims frightens its target by his Hype too) |
| Trophies | The Biscuit Tin (start each fight at Hype 3); Ring Light (+1 Hype each time a door shuts); Confetti Cannon (The Big Reveal and Cool Down spend half); Crowd Pleaser (each dare taken gives Hype +2) |

No rule reads Hype. Section 19 says why: a rule that adds Hype to every aimed scare makes the starter's own four
scares the readers, so Hype's makers need nothing beside them. LN189's gap, that three cards alone cashed Hype in, is
closed by parts: five readers of three shapes, two of them spenders, and a power.

### 3.3 The pool it is written for, and the share

The draft pool is **54 card kinds**: the starter's 4 and 50 to find (section 4), and 15 trophies. Counted by the share
note's roles (`reference-mechanic-share.md` section 4): strict is a card that makes the count or is paid by it; wide
adds the cards that bear its price or are plainly stronger with it.

| Core mechanic | Strict, of 54 | Wide, of 54 | Trophies acting, of 15 |
|---|---|---|---|
| The cage: Fright | 25 (46%) | 36 (67%): 11 more bear a Loud number | 5 |
| The cage: bars | 17 (31%) | 20 (37%): three more calm the cage or shut it whatever the bars | 3 |
| The show: Hype | 12 (22%) | 12 (22%) | 4 |

Each is above the reference mechanics the owner named (LN178's count: 6.7% to 14.7% strict). The cage's share is the
kind where one mechanic is the class's whole game: the game is about caging. What v0.5 lacked is here: cards that read
the bars, cards that turn one count into another, makers in five shapes, a multiplier and a spender for each count. A3
writes the game's pool of about a hundred reward cards and counts it against the same floors (section 8 of the share
note) at that size.

## 4. The cards

Names send up a challenge-video format or are the Beast's own words (LN10, LN12 (1)); none names a real video, product
or brand. Every name here passed `titles.py check` against the SCP Wiki's entry titles (section 15). Draft numbers, at
Act 1's tier. "Used up" leaves the deck for the fight. A power is used up when played and lasts the fight. A scaler, a
card whose number grows with a count the fight keeps, is in bold with what it reads (`scales`, LN14). An asterisk
marks a kind the simulation does not play.

**The starter** (10 cards: weak basic scares, bars and guards any deck could hold, LN77).

| Card | Format | Does | Loud |
|---|---|---|---|
| Surprise! ×4 | the host's jump at the camera | Frighten one thing 5 | 1 |
| Put Up Bars ×3 (kept) | the build before the challenge | Bars 6 | quiet |
| Duck ×2 (kept) | | Block 5. Calm the cage | quiet |
| Hello, Everybody! | the host's opening shout | nothing but the noise | 4 |

**The pool** (50 kinds).

| Group | Card | Format | Does | Loud |
|---|---|---|---|---|
| Plain | Found You! | hide and seek | Frighten one thing 9; it finds a hider | 2 |
| Plain | Jump Scare | the jump scare | Frighten one thing 12 | 3 |
| Plain | Steel Bars | the cheap against the dear | Bars 10 | quiet |
| Plain | Take Cover | | Block 9 | quiet |
| Plain | Read Me the Rules | the rules, read to camera | Draw 2 | quiet |
| Plain | Previously On* | the recap | Draw 1, and 1 more for each card a card has drawn him this turn (L26) | quiet |
| Plain | Lights Out | hide and seek at scale | nothing but the noise | 5 |
| Plain | Lean on It | his back against the door | Block 5, bars 4 | quiet |
| Plain | Hold Still | last to move | Calm the cage. Bars 4 | quiet |
| Plain | Selfie | the fan photo | Frighten one thing 4; it is Starstruck (its next hit a quarter softer) | quiet |
| The scare | Bump in the Night | the overnight challenge | Frighten every loose thing 3 | quiet |
| The scare | Double Take* | the second look | Double one thing's Fright | 1 |
| The scare | Creepy Mask | the costume reveal | Frighten one thing 4; it is Spooked (every Loud number lands on it twice) | 1 |
| The scare | Last One In | last one in | A thing at half its nerve or more runs in now | 1 |
| The scare | Too Scared to Swing* | | A thing at half its nerve or more loses its next move | quiet |
| The scare | **Peer Pressure** (the push in the cage) | | Frighten one thing by half the push in the cage | quiet |
| The scare | **Never Seen Anything Like It** (statuses on it) | the variety prize | Frighten one thing 4 for each different status on it | 1 |
| The prize | A Prize Nobody Asked For | a prize nobody asked for | A thing holds the prize: it loses its next move | 1 |
| The prize | You Won a House!* | giving a stranger something absurd | Every loose thing holds a prize: each loses its next move. Used up | 4 |
| The cage | **Double Up** (bars) | double or nothing | Double the bars | quiet |
| The cage | **Rattle the Bars** (bars) | showing them the cage | Take every bar down; every loose thing takes Fright equal to half of them | quiet |
| The cage | **Behind the Bars** (bars) | the safe room | Take half the bars down; Block equal to them | quiet |
| The cage | **Check the Locks** (bars) | the safety check | Draw a card for every 8 bars | quiet |
| The cage | Scaffolding (power) | the build montage | Bars 4. A shut door takes only the bars it needs | quiet |
| The cage | Lean In Hard | | Bars 7, Block 3 | quiet |
| The cage | **Squeeze In** (the push in the cage) | how many fit in one cell | Bars equal to the push in the cage. Used up | quiet |
| The cage | **Mixed Company** (classes in the cage) | ages in a row | Bars 5 for each different class in the cage | quiet |
| The cage | Slam the Door* | the door slammed on the loser | Shut the door now, if the bars hold; a new cage stands. Then its noise | 3 |
| The crowd | Everybody Back In (power) | his own shout | Each thing that runs in frightens every loose thing by a quarter of its own nerve | 1 |
| The crowd | **Head Count** (things in the cage) | counting very high | Draw a card for each thing in the cage | quiet |
| The Show | Turn It Up | the host getting louder | Hype +3 | 1 |
| The Show | Hype Man | the friend who shouts | Hype +5 | 3 |
| The Show | Wait For It | the pause before the reveal | Hype +2, Block 4 | quiet |
| The Show | Go Viral | | Double his Hype. Used up | 1 |
| The Show | The Crowd Goes Wild (power) | the crowd | Hype +1 for each thing a door shuts on | 1 |
| The Show | **Reaction Shot** (panic in the cage) | the reaction video | Hype + the panic in the cage; then calm it | quiet |
| The Show | **The Unboxing** (Hype) | the reveal | Frighten one thing 3 for each Hype | 1 |
| The Show | **Crowd Barrier** (Hype) | the crowd at the rope | Bars 2 for each Hype | 1 |
| The Show | **The Big Reveal** (Hype) | the big reveal | Spend all his Hype: frighten every loose thing 3 for each Hype spent | quiet |
| The Show | **Cool Down** (Hype) | the break between takes | Spend all his Hype: Block 3 for each Hype spent | quiet |
| The Show | **Megaphone** (Hype; power) | the host who cannot be quiet | Each card he aims at a thing frightens it by his Hype too | 1 |
| The Volume | **Make Some Noise!** (loud cards of 3 or more; power) | "make some noise!" | Every Loud number of 3 or more counts twice | 1 |
| The Volume | **Air Horn** (Loud played this turn) | the air horn | Frighten every loose thing 3 for each Loud played this turn | 2 |
| The Volume | **Wall of Sound** (Loud played this turn) | | Bars 3 for each Loud played this turn | quiet |
| The Volume | Louder! | "louder!" | The rest of this turn, every Loud number counts twice | 1 |
| The Volume | Encore | the encore | Draw 2 | 2 |
| The owner's example | A Hundred Days (used up) | a hundred days in a box | One thing at half its nerve or more is shut in a cell of its own now, whatever the bars, with a hundred days chalked on its door | quiet |
| Dares | Last to Leave* | last to leave wins | Bars 10. Dare: the next door shuts on two or more | quiet |
| Dares | I Bet I Can* | "I bet I can" | Bars 8. Dare: the next door shuts on three or more | 4 |
| Dares | Double Dare* | the double dare | Hype +4. Dare: the next door shuts on three or more | 2 |

A card's tier (Ruth's page) raises its first number by about a half; a power's tier is A3's to write.

## 5. The hundred days (LN7), and the tally the owner could not read (LN171, LN181)

**Changes to the owner's example, newest first: one, in this round.** The owner's words are "you know what happens if I
lock this guy in a cage for 100 days". Rounds 1 to 3 built them as a tally on the pen's door that locked it at a
hundred. The owner could not say what the tally did after several fights (LN171); it paid nothing until one far number,
which no reference count does (research `counts.md`); and it fired a rule at a count (L75). This round builds the
example as he said it: **a card that locks one thing in a cage for a hundred days.** The comment in the card's
definition:

`// 2026-12-12, LN7 (example, loose): "lock this guy in a cage for 100 days": A Hundred Days shuts one thing at half its nerve or more in a cell of its own, whatever the bars, with a hundred days chalked on its door.`

The hundred is the owner's number and is not moved. The cause of the change goes to `run/changes.tsv` (P8): "LN171,
LN172, LN174: the tally was a count a player could not explain; the example is now a card". The numbers that may move
on evidence are "half its nerve" and its rarity.

- **A day** is a record and no count in a fight. A cell on the block carries a chalk mark for each row of the plan he
  has climbed since he shut it (the story's day is the plan's row, story 6.1). A cell shut by A Hundred Days starts at
  a hundred. Days are drawn on the block between fights and on the run line ("cells 9"), and they pay nothing (L76).
  Nothing on the fight's screen is called a day, so the word means one thing (story 12).
- **L75.** Nothing counts down and no rule fires on an announced turn or count. The variant round 3 built beside the
  lock is not needed: there is no lock.

## 6. The risk module: dares

The challenge video's own bet, carried from v0.5, which the owner did not fault, with one change for L75.

- **A dare card** is a strong card with a bet on the next cell: "the next door I shut holds two or more".
- **Judged at the next door that shuts**, held or not. A burst before it loses the dare. A dare still open as the room
  clears is judged by the last door. v0.5 judged at the end of the turn after, which is a rule on an announced turn.
- **Won:** prize money by the bet's size. **Lost:** a forfeit, 7 health, as a hit from the dare at the next turn's
  start; lost as the room clears, it is owed at the next fight's first turn.
- **Leaning in costs more.** Each dare open when another is taken raises the new one's forfeit by 3. Nothing refuses
  a dare.
- **Its hidden price is the cage's.** A bet on a cell of three asks him to bring three in at once, which is three
  pushes on one set of bars.
- **Trophies that lean in** (B1.4): Stunt Mat (the first forfeit each fight costs nothing), Double or Nothing (a won
  dare pays twice), Crowd Pleaser (each dare taken gives Hype +2). Crowd Pleaser is a trophy the cage reads: the count
  of dares taken is public, and the dare module writes no Hype (L62).
- **L62 by structure.** Its state is its own: the open dares and the forfeits owed. It reads the cage's public `shut`
  and `burst` events with their head counts. Its bill is a hit through the chassis and its pay is prize money. A dare
  card's bars or Hype are the cage's operation; the dare fires only the bet.

The simulation does not play dares (16.8).

## 7. Growth systems that multiply (L9)

| System | What grows | Where it is made | How it multiplies the others |
|---|---|---|---|
| **The deck** | a route's makers, readers and multipliers | rewards after fights; Nan's stock | carries the cards every other system lifts |
| **Ruth's pages** | a card's better face (the chassis's tier) | a Rest room's study (story 6.4) | a raised maker feeds every reader after it: Turn It Up at Hype 4 is a third more of The Unboxing and of Crowd Barrier all fight |
| **Trophies** | relics | Hard rooms, Stores, boss rooms, Nan's three | change which maker is best, or lift a limit of the cage (8.4) |
| **The block** | cells, each with its head count | each won fight (`run.close`) | pays prize money by the square of each cell's head count, which Nan turns into cards, trophies and take-outs |

**Worked.** A raised Turn It Up (Hype 4) and Hype Man on turn 1: Hype 9. Go Viral: 18. On turn 2 Megaphone is down,
and one Surprise! is 23 on the guard, which runs in well past its nerve. The Unboxing puts 72 on the Hall Monitor, and
it runs in too. Crowd Barrier is 36 bars, Duck calms both, and the door shuts on two: four in prize money at home where
two cells of one pay two. With Ring Light the door is Hype 19 for the next room. Each step is a different system:
Ruth's page, the deck's makers and readers, a trophy, and the block's money, which bought the second Unboxing at Nan's.

Counts inside one fight (Hype, the turn's noise, the push in the cage) are what the routes read. They are not growth
systems of the run.

## 8. Archetypes and their routes (L25, LN13, LN137, P1)

A route is a scaler that reads a count, and partners the player arranges to feed it. The brief's test is read three
ways in section 16.3: each scaler alone (plain cards in its partners' places), with its partners, with the partners
alone (plain cards in the scalers' places), and among cards drawn at random from the pool. A route is named here only
where the deck with both halves beats the plain decks of its size and each half alone does not.

### 8.1 The Show: Hype

- **Scalers.** Megaphone, The Unboxing, Crowd Barrier, The Big Reveal, Cool Down: each reads his Hype.
- **Partners.** Turn It Up, Hype Man, Wait For It, Go Viral, The Crowd Goes Wild.
- **What the player arranges.** Hype first, on turns the room still hits him. Then the readers: one aimed card does a
  turn's Fright, and Crowd Barrier puts up the bars for what it sends in.
- **What it gives that plain cards do not.** The boss. At Act 2's size its deck of seventeen beats him 15 times in 20
  where the best plain deck beats him 9; at Act 3's size 8 in 20 where the best plain deck beats him 2 (16.3).
- **How it breaks the game a little.** Go Viral on Hype 8, then The Unboxing: 48 on one thing in a card, and Crowd
  Barrier's 32 bars to hold it.
- **Its own cost (P1).** Hype turns do nothing to the room. A big aimed scare overshoots, and every point past the
  nerve is panic: the Show's deck needs Duck or bars for its own noise. It loses the most health of any deck in
  ordinary rooms (23.1 a won fight against the plain deck's 14.4 at Act 2's size). The Big Reveal and Cool Down empty
  it.
- **Read three ways** (bosses of 20, Act 2's size then Act 3's): with partners 15 and 8; scalers alone 0 and 0;
  partners alone 0 and 0; among random cards 4.2% and 1.7% of 120. It needs both halves.
- **Late decisions** (LN137): when to stop making Hype and start spending it; whether to spend it all (The Big Reveal)
  or keep it for the boss; whom the one big scare sends in, and whether the bars are there. The player who plays every
  card wins 58.1% of Act 2's fights with it where the search wins 96.9%: the route does not play itself.

### 8.2 The Volume: the turn's noise

- **Scalers.** Make Some Noise! (every Loud number of 3 or more counts twice), Air Horn and Wall of Sound (each reads
  the Loud played this turn).
- **Partners.** The big loud cards (Lights Out, Hello, Everybody!, Hype Man, Jump Scare, I Bet I Can), Louder!, and
  Encore to hold more of them at once.
- **What the player arranges.** Make Some Noise! down early. Then one hand with two or three big loud cards, Air Horn
  after them, and Wall of Sound last and quiet: the noise that sent the room in becomes the bars that hold it.
- **What it gives that plain cards do not.** The whole room in one cell, and the boss with it. Its deck clears Act 2's
  rooms in 3.82 turns where the plain deck takes 4.18, and at Act 3's size it beats the boss 10 times in 20 where the
  best plain deck beats him 2 (16.3). At Act 2's size it is level with the best plain deck at the boss on confirm seeds.
- **How it breaks the game a little.** Make Some Noise!, then Lights Out and Hello, Everybody!: Loud 18. Air Horn puts
  54 on everything loose, and Wall of Sound is 60 bars.
- **Its own cost (P1).** The noise is panic on everything already in the cage, so the order must be exact, and a hand
  with the noise and no Wall of Sound is a burst or a dear door. Its careless player wins 31.2% of Act 3's fights where
  the plain deck's wins 57.5%: it punishes a wrong order more than any deck.
- **Read three ways** (bosses of 20, Act 2's size then Act 3's): with partners 13 and 10; scalers alone 4 and 7;
  partners alone 7 and 2; among random cards 16.7% and 13.3% of 120. Its scalers alone beat Act 3's plain decks (7
  against 2 at most): Air Horn reads the starter's own five loud cards. That is the part of this route that asks
  least, and it is named for A3 (25, open 3).

The two routes need different partners and neither feeds the other: they are two routes by the count's rule
(`routes.count`).

### 8.3 What is not a route, and why

- **The crowd in the cage** (Everybody Back In, Peer Pressure, Head Count, with Bump in the Night, Squeeze In, Last
  One In and Mixed Company). Read as a route it is under the plain decks at both sizes: no boss in 20 with its
  partners, with its scalers alone or with its partners alone, and it loses 27.9 health a won fight where the plain
  deck loses 14.4 (16.3). The cause, as a theory: its count is the push in one cell, and one cell's push
  is exactly what the bars must pay for, so the route's fuel is its own bill. Every deck makes that count, so these
  cards join any deck as the cage's readers (draft-4's finding for its own things-caged cards). The run pays for a
  crowd already: the block pays the square of a cell's heads.
- **A bank of bars** (Double Up, Rattle the Bars, Behind the Bars, Check the Locks, with Scaffolding). Under the plain
  decks at both sizes, and Rattle the Bars alone in the starter reads under a card that does nothing (16.6). The
  cause: a cell takes every bar, so bars past one cell's push are wasted unless Scaffolding is down, and a converter
  that spends them leaves the cage bare for what it just sent in. Draft-3 found the same and found the other arm too:
  a reader that leaves the bars standing is fed by the starter's own three bar cards and asks nothing. So bars are a
  core count done whole, with a multiplier, two spenders and a protector, and no route of their own.

Both are data for A3 (LN85): each has a theory, and the pool stage tests it before it retunes a card.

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
  the Show, the Volume and the cage.

### 8.5 Buffs and debuffs, each applied and read (L27)

| Status | On | What it does | Applied by | Read by |
|---|---|---|---|---|
| Cornered | a thing | its hits land half again as hard until it is caged; once more for each time it gets out | a burst | Never Seen Anything Like It; The Padded Cage |
| Spooked | a thing | every Loud number lands on it twice | Creepy Mask | Never Seen Anything Like It; every loud card |
| Starstruck | a thing | its next hit lands a quarter softer | Selfie | Never Seen Anything Like It |
| A prize | a thing | it loses its next move | A Prize Nobody Asked For, You Won a House! | Never Seen Anything Like It |
| Hiding | a thing | its intent shows a question mark | the hiders (10) | Found You!, any aimed card |
| Hype | the Beast | read by the Show's cards | 3.2 | 3.2 |
| Netted | the Beast | the guards' net: his next quiet card is Loud 2 | a guard's move (A4) | none |

No status lasts a number of turns: each ends at a cage, at the thing's next move, or with the fight.

### 8.6 Snowballing (L133)

In a fight: Hype never falls, so every reader after a maker is bigger; and a crowd near its nerve goes in together
under one loud card. In a run: big cells pay the square of their heads, and the money buys the next scaler. Each keeps
its own steep cost (P1): the Show's overshoot, the Volume's panic, one set of bars for the whole cell.

### 8.7 What the routes read, for the measure (LN14)

`scales`, by card. The Unboxing, Crowd Barrier, The Big Reveal, Cool Down, Megaphone: "your Hype". Air Horn, Wall of
Sound: "Loud played this turn". Make Some Noise!: "loud cards of 3 or more". Double Up, Rattle the Bars, Behind the
Bars, Check the Locks: "your bars". Peer Pressure, Squeeze In: "the push in the cage". Head Count: "things in the
cage". Mixed Company: "classes in the cage". Reaction Shot: "panic in the cage". Never Seen Anything Like It:
"statuses on it". Every other card: none. The plan's `scalesSaid` gives each count the words a card's text says.

## 9. No safe place to wait, and no fight he cannot leave (LN152 to LN154, LN179, LN180)

**No safe place, by structure.** Nothing stops a thing's move but a shut door. v0.5's held door took a held thing's
move, and the owner waited behind it (LN179). Here every end of turn empties the cage, and whatever is not shut in
acts. Nothing pays for a turn passing, and no rule reads turns (L76).

**The safest slow line, measured** (LN180; 16.4). The simulation's slow player puts every quiet card down first (bars,
Block, Hype), plays a loud or aimed card only while the bars would hold every thing in the room at once, and never
plays into a cage it can see is short: bars first, a little Block, and no hurry, as the owner played v0.5.

| Deck, size of things | The search: fights won, health lost in a won fight, turns, bosses of 20 | The slow line |
|---|---|---|
| The starter, Act 1 | 100%, 10.5, 2.99, 20 | 87.5%, 21.8, 4.50, 0 |
| The plain deck of seventeen, Act 2 | 92.5%, 14.4, 4.18, 8 | 70.6%, 38.4, 8.19, 0 |
| The Show's deck, Act 2 | 96.9%, 23.1, 4.31, 15 | 59.4%, 47.9, 8.75, 0 |
| The Volume's deck, Act 2 | 95.6%, 18.0, 3.82, 13 | 61.2%, 46.9, 8.49, 0 |

It wins fewer fights, no boss, and pays two to three times the health over twice the turns. What pressed it: the
room's hits, every turn, and a boss that hits harder each move. It never needed the door or a burst.

**No soft lock** (LN152 to LN154). The owner's fight was a thing frightened past its nerve that burst the pen every
turn while the bars started again from none. Here:

| State | The answer he always holds |
|---|---|
| A thing in the cage past its nerve, the bars short | Hold the door, on the control, at 2 health a bar. Or Duck, a kept starter card, calms it |
| The same, and he cannot pay the door | Let it burst: it comes out at half its nerve, so it must be frightened again before it can run in, and the next end of turn is his |
| A thing that got out, Cornered | It is caged as any thing is. Its hits are worse each time it gets out, with no top, so a deck that cannot cage it loses: the fight ends by its own rules (LN43) |
| A big thing and no bars in hand | Bars stand while the cage is empty, Put Up Bars is quiet and kept, so any push is reached by quiet cards over turns, at the cost of the room's hits |
| A thing that undoes Fright or bars by its own move (a guard's cut, SCP-3125) | A4 writes no thing that undoes more Fright a turn than the starter lands, or more bars a turn than the starter's three Put Up Bars put up, and what undoes work shows its answer on the screen. The cage's `check` refuses the rest in the content |

The owner's own fight, as a fixture for T4 (20.1): one hall moth, 8 bars up, frightened 3 past its nerve. Under these
rules it pushes 4 and 3 of panic against 8 bars, and the door shuts. With 4 bars up it is 3 short: the control offers
"hold the door (take 6)" and "the cage bursts (1 gets out)", and after the burst the moth stands at 4 of 8, the bars at
none, and the next turn's Put Up Bars and one Surprise! cage it. No fight in any reading of the simulation ran to its
cap (16.8).

## 10. Hidden intent, and the answer to it (B5.23)

Only hiders hide: the things whose page says so (the coat rack among the coats, the typewriters; story 12). A hider
shows a question mark and a **Hiding** chip. The answer is on the screen and is the player's choice: **any card he aims
at it finds it**, and its intent shows from then on (carried from v0.5). Loud alone does not find it. An aimed card has
its own price here: its noise is on the whole room. SCP-3125's hiding is the same rule kept every turn (12.4).

## 11. The example fight, as decided

Act 1's boss room, the Counting Man and two hall moths, as the simulation's searching player plays it on dev seed
1,000,024, with the starter and four finds (Found You!, Steel Bars, Turn It Up, The Unboxing): fourteen cards, 70
health. The print is `synthesis/example-boss.txt` (`python3 -B sim.py example --fight boss --seed 3 --deck "Found
You!,Steel Bars,Turn It Up,The Unboxing"`).

| | Nerve | Push, class | Intents, in turn |
|---|---|---|---|
| The Counting Man | 68 | 23, Keter | hits 6, 8, 4 twice, 14, and 1 harder each move: he counts |
| A hall moth | 8 | 4, Safe | hits 4, 6 |

**Turn 1.** Hand: Hello, Everybody!, Surprise!, Put Up Bars, Duck, Turn It Up. Shown: the Counting Man 6, each moth 4.

- Hello, Everybody! first, while the cage is empty: everyone at 4. Put Up Bars: bars 6.
- Surprise! on a moth: 5 and its 1 of noise, 10 of 8. **It runs in**, two past its nerve: push 6 against 6 bars.
- Duck: the moth is calmed to its nerve, push 4, and Block 5.
- Turn It Up: Hype 3. Its noise is a point of panic on the moth, push 5 against 6. It fits, so it is played.
- End turn: the door shuts on the moth. The cell takes the 6 bars. The Counting Man hits 6 and the other moth 4 into
  Block 5: health 65.

**Turn 2.** Hand: Surprise! ×2, The Unboxing, Put Up Bars, Found You!. Shown: the Counting Man 9, the moth 6.

- Put Up Bars: bars 6. Found You! on the Counting Man: 17 of 68, and its noise takes the moth to its nerve. **It runs
  in**: push 4.
- The Unboxing on him: 9 for Hype 3 and 1 of noise, 27. Two Surprise! on him: 39. Each card's noise was a point of
  panic on the moth: push 7 against 6 bars.
- End turn: **he holds the door**, 1 bar short, 2 health. The moth is caged and its hit never lands. The Counting Man
  hits 9: health 54. Three loud cards on the boss were worth 2 health at the door.

**Turn 3.** Hand: Put Up Bars ×2, Steel Bars, Duck, Surprise!. Shown: the Counting Man 6 twice.

- Steel Bars and two Put Up Bars: bars 22, standing in an empty cage. Duck: Block 5. Surprise! on him: 45.
- End turn: nothing is in the cage and the bars stay. He hits twice into Block 5: health 47.

**Turn 4.** Hand: Duck, Surprise! ×2, The Unboxing, Found You!. Shown: the Counting Man 17.

- Found You!: 56. Surprise!: 62. Surprise!: 68 of 68. **He runs in**, exactly at his nerve: push 23 against 22 bars.
- **The Unboxing and Duck stay in hand.** The Unboxing would be ten points of panic. Duck would calm nothing, and its
  Block is for a hit that will not come.
- End turn: he holds the door, 1 bar short, 2 health. The room is clear on turn 4 at 45 of 70: three cells of one.

What each turn asked: on turn 1 the order (the shout before anyone is in, the bars before the scare, the calm before
the last loud card); on turn 2 whether three more scares on the boss were worth a point of panic each on the moth; on
turn 3 to build in an empty cage and not send anything in for it; on turn 4 which cards not to play.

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
takes out Put Up Bars or Duck, and her page says why ("He needs those."). The block is run state: its cells, each with
its head count and its days. The run line carries it ("cells 9, the biggest of four").

### 12.4 The bosses, as the rules hold them (LN74, LN196 to LN198)

Directions for A4. The first is simulated.

- **The Counting Man** (Act 1, Keter). He threatens from his first turn and counts: each move hits harder than the
  last. Caught by bars built in an empty cage over two turns and one big turn of scares, by Hype turned into Fright
  and bars, or by one loud hand and a Wall of Sound. A strong deck may send him in on the first turn; nothing forbids
  it.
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
| A thing's nerve and its push | as 16.1 writes them | 2.2 times | 2.6 times |
| Its hits | as written | a sixth harder | three tenths harder |
| Heads in a room | two or three | three or four | four to six, and one for each Hard room walked past at the gate |
| His health | 70 | 70 | 70 |

The number a deck's growth must meet is a boss's nerve in the turns his count allows, with his push in bars on the
turn he runs in. The starter lands about 14 Fright a turn on one thing and puts up about 9 bars. Plain finds carry
Act 2's boss about four times in ten and Act 3's one time in ten at best (16.3): Act 3 is met by a deck that scales in
the fight.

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
| `stores` | Stores | `prize`, one trophy, taken or left (`relics: 1`) | 2 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `rest` | Rest | `either` of `rest` and `study`: he sleeps, or Ruth reads a card its page (LN125) | 3 | the story's rows 4, 5 and 7 to 9, and the whole Rest row; never two in a row |
| `shop` | Shop | `fence`: Nan's hatch | 3 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `open` | Fight | its own pool, the act's cold opens | spine | the story's row 1 |
| `middle` | Fight | its own pool of one, the midpoint; `named: true` | spine | the story's row 6 |
| `post` | Fight | its own pool of one, the late scene; `named: true` | spine | the story's row 10 |

- **Spacing.** `through: { 0: "open", 5: "middle", 9: "post" }`; `beforeLast: ["rest"]` (the Rest row under the stair);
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
member is in core as built ("What HR-A added" and before). No new core member is asked.

### 13.1 `cage`, the defining module

| Member | What it does |
|---|---|
| `role`, `secondWay`, `atZero` | defining; `false`; `"stays"`: a thing at its nerve stays on the board, in the cage, until the end of the turn removes it, and no card can aim at it (core's `aimable`) |
| nerve | **Nerve is the chassis's health under the game's word.** A thing's nerve left is its `hp`. Every Fright is the cage's own event (`cardOp`), lowering it through core's `loseHp` with the card as its source (LN36, LN115). Health stops at 0, so the Fright past the nerve is the cage's own count, panic |
| `writes` | `cage` (the bars, who is in the cage, each thing's panic, Hype, the turn's noise, the powers down, the cells, the count of dares taken as heard); enemies' health (Fright; a burst's half nerve through core's `healEnemy`); the statuses Cornered (core's `hitBonus`, sized from the thing's shown hit and refreshed as its intent changes, stacking), Spooked (read by the cage), Starstruck (core's `dealsLess`, one move), a prize (core's `hesitate`); the defeated list (`defeatEnemies(es, uids, "caged")`); the hand (draws); his health at a held door (core's `loseHp` on the player, which Block does not stop) |
| `tuning`, `rules` | panic a point a point; a cell takes every bar; the door's 2 health a bar; a burst's half nerve and its Cornered; Cornered's half again; the hand's five and the two kept cards. One rule an entry, as section 2 |
| `check` | every enemy has a class and a push in its `mech.cage` data; every card's `mech` operation names an event the cage knows; every aimed card carries `aimed`; no card or status lowers a thing's health but as Fright; every power and used-up card says so; Put Up Bars and Duck are `kept`; no enemy move mends more nerve or cuts more bars than section 9 allows; no status counts turns |
| `init` | an empty cage: no bars, Hype 0, no power down; the run's trophies; the first hand's quiet Block card (it may order the draw pile) |
| `run` | `init`: an empty block. `close`: the fight's cells to the block, each with its heads and its days; prize money by the square of each head count (`gainGold`). `carried`: "cells 9, the biggest of four" |
| `hub` | none (B5.14-office) |
| `hooks.turnStart` | the turn's noise back to none; Louder! ended; a Cornered thing's stacks refreshed by its new intent; SCP-3125's forgetting (12.4) |
| a card's word to it | `{ op: "mech", id: "cage", ev, n, target? }` (`cardOp`): `scare`, `loud`, `bars`, `hype`, `calm`, `spook`, `star`, `prize`, `power`, `aimed`, and the readers `scareByHype`, `barsByHype`, `reveal`, `cooldown`, `scareByLoud`, `barsByLoud`, `louder`, `double`, `rattle`, `behind`, `drawByBars`, `barsByPush`, `scareByPush`, `drawByHeads`, `barsByClasses`, `hypeByPanic`, `scareByStatuses`, `doubleFright`, `runNow`, `stun`, `shutNow` (Slam the Door), `lockOne` (A Hundred Days). **The run-in happens inside `cardOp.apply`**: after each card's last operation (its `loud`), every loose thing at its nerve runs in, and Everybody Back In's Fright lands there too, until no one else runs |
| `hooks.turnEnd(payload)` | the end of the turn: with the bars covering the push, or the payload `hold`, one `defeatEnemies(es, cell, "caged")`; the door's health; else the burst. Events `ran`, `shut` (its number the head count, and `held` when he paid), `burst`, each with `about.foe` |
| `enemyOp` | `cut` (a guard: bars down by n), `call` (a boss: one thing arrives through core's `addEnemy`, just in), `open` (the Porter: one thing walked past comes through, just in), `forget` (SCP-3125) |
| `endTurn` | two payloads. `press`: the door shuts if the bars hold, and the cage bursts if they do not. `hold`: the door is held, listed only when the bars are short and the price leaves him alive. `name`: "End turn: shut the door on two", "End turn: hold the door (take 4)", "End turn: the cage bursts (2 get out)". `problem`: none. `search.seeds`: both; no `grow` (cards are the chassis's plays, and the search's beam grows the turn's order) |
| `draw` | none: the chassis's five |
| `intentHidden` | a hider no card has been aimed at this fight; SCP-3125, any turn no card has been aimed at it |
| `progress` | things caged over every thing the fight writes, arrivals and the gate's queue counted from the start; a burst takes back no cage, so it never falls |
| `value` | in health, at the leaf: each caged thing worth more than the room that walks in after it (HR-A's note, LN38); Fright on a loose thing by its share of its nerve; bars as far as they cover what is near its nerve; a Cornered thing by its worse hits; Hype by the readers the deck holds; a power down by the turns left. Health paid at a door is health, so a short cage's worth falls a little for each bar short and not off an edge (19, the third decision) |
| `scales` | 8.7 |
| `cardText`, `tierWord` | the words of every card with a cage operation, Loud number included; no tier word |
| `observe`, `narrate`, `tell` | the cage (bars over push, who is in it), each thing's nerve, panic and push, Cornered; "The moth runs into the cage." "The door shuts on two chairs and a guard." "He holds the door: 4." "The cage bursts." |

### 13.2 `dare`, the risk module

v0.5's module, with one change: it judges a dare at the next heard `shut` or `burst`, not at the end of the turn after
it is taken (section 6). Its own list; `{ op: "mech", id: "dare", ev: "bet", n }`; `turnEnd(heard)` reads the heard
`shut` and `burst`, judges each open dare, pays or books a forfeit; `turnStart` lands the forfeits (`dealHit`, no
attacker); `value` prices open dares and forfeits; `scales`: none. `writes`: `dare` only.

### 13.3 The gate's third part (L62), by structure and by test

- **Structure.** `dare` keeps only its own list and is given only its own state. Its `writes` names nothing of
  `cage`'s. It never opens, empties or weakens a cage, never moves a bar, a Fright or a Hype. A lost dare costs health
  and a won one pays money, both through the chassis. A dare card's bars or Hype are put up by `cage` from the card's
  `cage` operation. Crowd Pleaser's Hype is the cage's to give: the cage counts the dares taken from the public event.
- **Test.** `cage`'s fight and run state, as JSON, are byte-equal before and after every member of `dare` the engine
  calls, on a fight that takes, wins and loses dares and clears a room with one open; and a planted `dare` that takes
  one bar off the cage when it bills is stopped by the engine's L62 comparison (`mechanic.contract`'s probe).

### 13.4 Asks

- **Filed with this round** (`run/asks.jsonl`): `T3-cage-screen`, to graphics. The fight's screen for the cage, with
  the pictures the game already has (LN200): the cage's plate as bars over push, red when short; a nerve bar that runs
  past its end for panic; a thing's push by its class mark; the end-turn control with two ends when the cage is short,
  each with its price; the Cornered chip. The held door, the days on it and the pot are no longer drawn.
- **Standing, to the harness:** `T3-refill-line` (the growth line read in the shape the routes measure uses for a game
  whose things stay at 0; section 25, open 1) and `T5-search-order` (the reference player's search dropping lines that
  put the bars up first). The second binds less here: with the door, a line whose bars are not up yet reads as a few
  health and not as a burst, so the beam keeps it. T5 says whether it still binds.
- **Three paths T4 proves before it writes the module**, each read from core's source by the buildable judge as
  holding, each an ask to the harness if its test fails: a cage in the middle of the turn from `cardOp.apply` (Slam
  the Door, A Hundred Days; v0.5 only ever caged at the end of the turn); an arrival from `enemyOp.apply` through
  `addEnemy`; the door's health through `loseHp` on the player, past Block.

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

**Names.** `python3 yard/tools/research/titles.py --dir docs/yard/beast/research check` on the 54 card names, the 15
trophy names and the status names of this page prints nothing: none is an SCP Wiki entry's title. `belongs.py check`
and `entries.py check` are run on this file (section 25 says with what result).

## 16. The simulation

`synthesis/sim.py`. It plays the rules of section 2 with the numbers of section 4 and of 16.1. It is a model of this
page, not of the engine, grown from draft-2's simulation.

### 16.1 What it plays

- **Eight Act 1 fights, the same for every player**: three moths; two chairs and a guard; two drain hands and a moth;
  two guards; a rat swarm and a moth; the thing with a thousand eyes and a moth (Hard); the Hall Monitor and a guard
  (Hard); the Counting Man and two moths (boss). The Beast has 70 health.
- **Things at Act 1's size**, nerve and push: a moth 8 and 4, a chair 8 and 3 (Safe); a guard 14 and 5, drain hands 10
  and 4, a rat swarm 19 and 7 (Euclid); the eyes 29 and 11, the Hall Monitor 34 and 13, the Counting Man 68 and 23
  (Keter). Hits are v0.5's less a fifth. The Counting Man hits 6, 8, 4 twice, 14, and 1 harder each move.
- **Acts**: six fights in order with health carried, a rest of three tenths, the boss. **Grown fights**: every nerve
  and push 2.2 times and every hit 1.15 times (Act 2's size), 2.6 times and 1.3 times (Act 3's). Each fight of a
  deck's reading is played from full health.
- **Decks.** The starter. Four plain decks of seventeen, the starter and seven plain finds, as a strong player would
  build them: mix, draw, fright, bars (`PLAIN7`). A route's deck of seventeen: the starter, its three scalers, two
  partners, Steel Bars and Take Cover. "Scalers alone": plain cards that feed no count in the partners' places.
  "Partners alone": plain cards in the scalers' places. "Among random cards": the scalers with two cards drawn at
  random from the pool, 30 decks, each against the boss on 4 seeds. A deck of twenty-four is its seventeen and seven
  more plain finds.
- **Players.** *Random*: each card with even odds, in a random order, at a random thing. *Plays every card*: every
  card in the order dealt, each aimed card at the loose thing nearest its nerve, and the door held when it costs 7 or
  less: what a first-time person does (LN156). *Greedy*: the card that most raises a reading of the state after the
  end of the turn and the things' turn, until none does. *Search*: a beam of 10 over the turn's plays and their order,
  each line read by the same leaf at the better end of a short cage. *Slow*: section 9. No player reads the draw
  pile's order.
- **No cap in the rules.** A fight not over by turn 60 is counted lost and reported as run to the cap.
- **Population.** Each reading on 20 dev seeds (1,000,000 + 7i + 3), then on 20 confirm seeds (2,000,000 + 7i + 3):
  160 fights a player a deck, 20 bosses, 20 acts. Never the frozen pool. One process under a lease of the worker lock.

### 16.2 The players, with the starter at Act 1's size

| | Random | Plays every card | Greedy | Search |
|---|---|---|---|---|
| Fights won, of 160 | 58.8% | 99.4% | 100.0% | 100.0% |
| Bosses won, of 20 | 0 | 20 | 20 | 20 |
| Health lost in a won fight | 43.0 | 20.7 | 13.9 | 10.5 |
| Acts cleared with health carried, of 20 | 0 | 0 | 4 | 20 |
| Bursts over the 160 fights | 104 | 104 | 4 | 2 |
| Doors held, and the health paid at them | 75, 1020 | 59, 230 | 36, 104 | 50, 192 |

- **The players spread, on the run and not on the fight.** From full health nearly anyone wins one Act 1 fight. Over
  an act with health carried the search clears every act, the greedy player a fifth, and the player who plays every
  card none. That is a first run lost and Act 1 walked by an expert.
- **What the careless player pays for** is the order: 104 bursts and 59 held doors in 160 fights, where the search
  bursts twice and holds 50 doors for 192 health. The search uses the door as a small top-up, under 4 health a time.
- **The turn holds a choice with every card free.** In the example (section 11) the search keeps two cards of five in
  hand on the last turn and none on the others.

### 16.3 Decks beside the plain decks of their size, and each route three ways

Act 2's size, decks of seventeen, dev seeds:

| Deck | Search: fights won | health lost in a won fight | turns | bosses of 20 | Plays every card: fights won | bosses of 20 |
|---|---|---|---|---|---|---|
| The starter (10) | 87.5% | 24.2 | 4.79 | 0 | 80.0% | 0 |
| Plain: mix | 92.5% | 14.4 | 4.18 | 8 | 70.6% | 4 |
| Plain: draw | 87.5% | 14.1 | 4.16 | 0 | 85.0% | 1 |
| Plain: fright | 93.1% | 19.2 | 4.15 | 9 | 55.6% | 1 |
| Plain: bars | 87.5% | 16.2 | 4.56 | 0 | 87.5% | 0 |
| **The Show**, scalers and partners | 96.9% | 23.1 | 4.31 | 15 | 58.1% | 5 |
| The Show: scalers alone | 87.5% | 19.7 | 5.69 | 0 | 81.2% | 0 |
| The Show: partners alone | 87.5% | 17.5 | 4.94 | 0 | 75.6% | 0 |
| **The Volume**, scalers and partners | 95.6% | 18.0 | 3.82 | 13 | 73.8% | 4 |
| The Volume: scalers alone | 90.0% | 17.0 | 4.73 | 4 | 75.0% | 1 |
| The Volume: partners alone | 91.9% | 16.9 | 4.95 | 7 | 80.6% | 5 |
| **The crowd's cards**, scalers and partners | 81.9% | 27.9 | 5.58 | 0 | 80.6% | 0 |
| The crowd's cards: scalers alone | 87.5% | 19.3 | 5.36 | 0 | 75.6% | 0 |
| The crowd's cards: partners alone | 87.5% | 17.4 | 5.03 | 0 | 83.1% | 0 |
| **The bank of bars**, scalers and partners | 86.9% | 23.8 | 6.37 | 0 | 47.5% | 0 |
| The bank of bars: scalers alone | 87.5% | 17.8 | 5.92 | 0 | 51.9% | 0 |
| The bank of bars: partners alone | 87.5% | 14.7 | 5.18 | 0 | 87.5% | 0 |
| The Show: scalers among random cards, 30 decks | | | | 4.2% of 120; 1 deck of 30 win half or more | | |
| The Volume: scalers among random cards, 30 decks | | | | 16.7% of 120; 5 decks of 30 win half or more | | |

Act 3's size, decks of twenty-four, dev seeds:

| Deck | Search: fights won | health lost in a won fight | turns | bosses of 20 | Plays every card: fights won | bosses of 20 |
|---|---|---|---|---|---|---|
| The starter (10) | 75.0% | 31.2 | 5.12 | 0 | 65.6% | 0 |
| Plain: mix | 87.5% | 16.8 | 4.44 | 0 | 57.5% | 0 |
| Plain: draw | 88.8% | 17.7 | 4.47 | 2 | 73.1% | 0 |
| Plain: fright | 87.5% | 19.1 | 4.48 | 0 | 50.6% | 0 |
| Plain: bars | 87.5% | 18.3 | 4.67 | 0 | 80.0% | 0 |
| **The Show**, scalers and partners | 90.0% | 32.1 | 4.81 | 8 | 36.2% | 0 |
| The Show: scalers alone | 87.5% | 21.0 | 5.23 | 0 | 71.9% | 0 |
| The Show: partners alone | 86.9% | 19.3 | 4.93 | 0 | 68.8% | 0 |
| **The Volume**, scalers and partners | 92.5% | 25.2 | 4.04 | 10 | 31.2% | 0 |
| The Volume: scalers alone | 91.9% | 18.7 | 4.61 | 7 | 54.4% | 1 |
| The Volume: partners alone | 88.8% | 13.8 | 4.43 | 2 | 59.4% | 0 |
| **The crowd's cards**, scalers and partners | 77.5% | 39.5 | 5.35 | 0 | 22.5% | 0 |
| The crowd's cards: scalers alone | 87.5% | 19.9 | 5.14 | 0 | 65.0% | 0 |
| The crowd's cards: partners alone | 87.5% | 18.8 | 4.87 | 0 | 77.5% | 0 |
| **The bank of bars**, scalers and partners | 85.6% | 30.7 | 6.3 | 0 | 28.1% | 0 |
| The bank of bars: scalers alone | 87.5% | 17.4 | 5.24 | 0 | 50.6% | 0 |
| The bank of bars: partners alone | 87.5% | 17.0 | 4.7 | 0 | 85.0% | 0 |
| The Show: scalers among random cards, 30 decks | | | | 1.7% of 120; 0 decks of 30 win half or more | | |
| The Volume: scalers among random cards, 30 decks | | | | 13.3% of 120; 3 decks of 30 win half or more | | |

- **Every deck wins seven fights in eight; the boss is what tells them apart.** 87.5% is the seven ordinary and Hard
  rooms won and the boss lost. So a route is read by bosses, by health lost and by turns.
- **The Show needs both halves.** Its scalers alone and its partners alone beat no boss at either size. With both it
  beats 15 of 20 at Act 2's size and 8 at Act 3's, where the best plain decks beat 9 and 2. Among random cards its
  scalers beat under a tenth of bosses on both pools: the pool does not feed it by chance.
- **The Volume needs its partners at Act 3's size and is level with plain decks at Act 2's.** With both halves it
  beats 13 and 10. Its scalers alone beat 4 and 7, its partners alone 7 and 2, and among random cards a seventh to a
  quarter of bosses over the two pools, with 5 and 3 decks of 30 winning half or more on dev seeds. What it gives at
  Act 2's size is speed: 3.82 turns a won fight against 4.18.
- **A route costs health in ordinary rooms.** The Show loses 23.1 and 32.1 a won fight, the Volume 18.0 and 25.2,
  where the plain mix loses 14.4 and 16.8. A route deck gives up plain Block and plain bars for its engine. That is
  its price, and Act 3's rooms as drafted charge it steeply (25, open 4).
- **The careless player loses most with a route** (LN137): at Act 3's size he wins 36.2% and 31.2% of fights with the
  Show and the Volume, where the search wins 90.0% and 92.5% and where he wins 57.5% with the plain mix.
- **The crowd's cards and the bank of bars are under the plain decks** with both halves, at both sizes: no boss, and
  more health lost than either half alone. Section 8.3 gives the theory for each.

### 16.4 The safest slow line (LN180)

Section 9 has the table. The slow line wins seven fights in ten at Act 2's size and no boss at any size, loses two to
three times the search's health in each fight it wins, and takes twice the turns. Nothing it does stops a thing's
move. It never holds the door and never bursts: its cost is the room's hits alone.

### 16.5 Each rule tried the other way

One rule changed an arm. Dev seeds, confirm in brackets. Acts cleared of 20 with the starter by the player who plays
every card, the greedy player and the search; bosses of 20 at Act 2's size for the plain mix, the Show and the Volume
(the search).

| Arm | Acts: careless / greedy / search | Act 2 bosses: plain / Show / Volume | What it says |
|---|---|---|---|
| As decided | 0 / 4 / 20 (0 / 2 / 20) | 8 / 15 / 13 (11 / 16 / 12) | |
| The door at 1 health a bar | 5 / 14 / 20 (5 / 15 / 20) | 12 / 18 / 13 (10 / 20 / 17) | the careless player clears a quarter of his first acts: the dearer door is kept, and the cheaper one is a trophy (Spare Key) and a fork |
| No held door | 0 / 2 / 20 (0 / 1 / 20) | 8 / 16 / 15 (8 / 12 / 11) | the search does as well without it; the careless player wins 89.4% (78.1%) of single fights where he wins 99.4% (93.8%) with it. The door is kept for LN153, and it costs the spread nothing |
| No panic | 13 / 12 / 20 (16 / 14 / 20) | 10 / 18 / 16 (10 / 19 / 15) | the order of a turn stops mattering: panic is what binds the careless player. Kept |
| A cell takes only the bars it needs | 1 / 8 / 20 (1 / 6 / 20) | 10 / 18 / 12 (12 / 18 / 14) | a little softer for everyone; over-building costs nothing. "Every bar" is kept, and this arm is Scaffolding and The Old Padlock |
| Bars stay whole after a shut | 3 / 11 / 20 (5 / 6 / 20) | 9 / 19 / 12 (13 / 20 / 11) | bars piled early are a safe store, which is what the owner found (LN179). Not taken |
| A burst leaves one hard hit, not Cornered | 0 / 4 / 20 (0 / 2 / 20) | 8 / 15 / 13 (11 / 16 / 12) | the search never meets it; the careless player wins 5 to 10 points more of Act 2's fights. Cornered is kept: a burst that repeats must cost more each time (LN43) |
| A half-frightened thing also bites harder each turn (draft-2's Cornered) | 0 / 1 / 19 (0 / 1 / 20) | 5 / 15 / 10 (3 / 15 / 6) | it takes bosses from the plain deck and the Volume and none from the Show: a price on a long fight, and on progress. Not taken; fork `bite` |
| A rule reads Hype (every aimed scare) | 0 / 4 / 20 (0 / 2 / 20) | 8 / 14 / 13 (11 / 17 / 12) | the Show's deck is no better for it, and in an earlier pass the makers alone, with the rule, beat as many bosses as the whole deck. Megaphone is the rule as a card. Fork `hype-rule` |
| The heavier push (draft-2's weights) | 0 / 0 / 16 (0 / 0 / 19) | 0 / 3 / 8 (0 / 1 / 7) | bars become the whole of a big fight and the Show dies at the boss. The lighter push is kept; fork `push` |
| The hand of half the deck | 0 / 4 / 20 (0 / 2 / 20) | 20 / 20 / 20 (19 / 20 / 20) | at seventeen cards every deck loses under 5 health a fight: size is the whole of a deck's power. Five is kept |

### 16.6 What a card found does: the starter and one card, beside a card that does nothing (LN85, LN88)

Act 1, the search, 20 acts and 160 fights a card. A card in a hand of five takes a place; the last column is what the
place was worth.

| Card | Acts cleared, of 20 (confirm) | Health lost in a won fight (confirm) |
|---|---|---|
| A Prize Nobody Asked For | 20 (20) | 6.7 (6.9) |
| Take Cover | 20 (20) | 7.5 (7.3) |
| Jump Scare | 20 (20) | 8.4 (10.2) |
| A Hundred Days | 20 (20) | 8.6 (8.0) |
| Found You! | 20 (20) | 9.1 (10.4) |
| Selfie | 20 (20) | 9.3 (9.8) |
| Lean on It | 20 (20) | 9.4 (8.0) |
| Behind the Bars | 20 (20) | 10.4 (10.8) |
| Lean In Hard | 20 (19) | 10.4 (8.9) |
| Read Me the Rules | 19 (19) | 8.8 (9.8) |
| Air Horn | 19 (19) | 9.6 (10.1) |
| Last One In | 19 (19) | 9.9 (10.3) |
| Lights Out | 19 (19) | 10.1 (10.7) |
| Louder! | 19 (18) | 10.3 (11.0) |
| Wait For It | 19 (19) | 10.5 (10.0) |
| Bump in the Night | 19 (20) | 10.9 (11.4) |
| Scaffolding | 19 (19) | 11.8 (10.0) |
| Encore | 18 (19) | 7.8 (8.2) |
| Make Some Noise! | 18 (19) | 10.5 (10.8) |
| Check the Locks | 18 (19) | 10.8 (11.4) |
| Everybody Back In | 18 (19) | 11.0 (11.4) |
| Hype Man | 18 (19) | 11.1 (11.5) |
| Head Count | 18 (13) | 12.6 (12.2) |
| Steel Bars | 18 (16) | 12.7 (11.1) |
| Wall of Sound | 18 (16) | 12.8 (11.0) |
| Squeeze In | 18 (17) | 12.8 (11.0) |
| Hold Still | 18 (16) | 13.0 (11.2) |
| Creepy Mask | 17 (19) | 9.6 (10.4) |
| Go Viral | 16 (17) | 12.0 (11.9) |
| The Crowd Goes Wild | 16 (18) | 12.0 (11.8) |
| Megaphone | 16 (18) | 12.0 (11.8) |
| Peer Pressure | 16 (17) | 12.7 (12.8) |
| Mixed Company | 16 (15) | 13.1 (11.8) |
| Turn It Up | 13 (16) | 12.8 (12.6) |
| The Unboxing | 13 (16) | 12.8 (12.6) |
| Crowd Barrier | 13 (16) | 12.8 (12.6) |
| Never Seen Anything Like It | 13 (16) | 12.8 (12.6) |
| Double Up | 13 (14) | 12.9 (12.3) |
| Reaction Shot | 12 (14) | 13.2 (13.1) |
| **A card that does nothing** | 12 (14) | 13.3 (13.1) |
| The Big Reveal | 12 (14) | 13.3 (13.1) |
| Cool Down | 12 (14) | 13.3 (13.1) |
| Rattle the Bars | 10 (15) | 12.8 (13.1) |

- **Every plain find earns its place.** The plain finds clear 18 to 20 acts of 20 on dev seeds and 16 to 20 on
  confirm, where a card that does nothing clears 12 (14).
- **A Prize Nobody Asked For is the strongest single find.** A lost move is worth more than Block 9 at this size. It
  is data for A3: the number to move is its Loud, or one use a fight.
- **A scaler with nothing to read is a card that does nothing**: The Unboxing, Crowd Barrier, The Big Reveal, Cool
  Down, Reaction Shot and Turn It Up sit beside the blank. That is the brief's test passed one card at a time.
- **Rattle the Bars reads under the blank on dev seeds, and Head Count on confirm.** The theory for the first is 8.3's:
  it leaves the cage bare for what it sends in. The second draws only when things are in the cage, and its place is
  then worth less than a bar card's. Both are named for A3 with their cause (LN85, LN86).
- **Megaphone, The Crowd Goes Wild and Go Viral read over the blank for the wrong reason**: each leaves the deck when
  played, and a thinner deck is a better deck (LN75).

**A card that draws** (L26). The starter and one or two more cards, the search:

| | Health lost in a won fight (confirm) | Acts cleared, of 20 (confirm) |
|---|---|---|
| A card that does nothing | 13.3 (13.1) | 12 (14) |
| Read Me the Rules (draw 2) | 8.8 (9.8) | 19 (19) |
| Two cards that do nothing | 15.6 (15.6) | 3 (0) |
| Two Read Me the Rules | 7.1 (8.1) | 20 (20) |

Two draws are worth more than one, and one more than none. Two dead cards cost the starter nearly every act, which is
how a deckbuilder plays (LN75), and Nan's take-out is the means that lessens it (LN77).

### 16.7 The long room, in two shapes

The routes measure's reading: nerve taken a turn over turns 7 to 9 of a long room, against the starter's over turns 1
to 3. Three things at Act 3's size, health without end, the search. Every arm holds the same two Steel Bars. Dev
seeds, confirm in brackets.

| | One thing comes in for each one caged | The room comes again only when it is cleared (the measure's own shape for `atZero: "stays"`) |
|---|---|---|
| The starter | 0.96 (0.92) | 0.88 (0.78) |
| The plain deck of 17 | 1.03 (0.97) | 0.90 (0.80) |
| The Show: alone / with partners / partners alone / among random cards | 0.85 / 1.54 / 0.90 / 1.11 (0.79 / 1.49 / 0.93 / 1.07) | 0.70 / 0.77 / 0.82 / 0.87 (0.57 / 0.96 / 0.87 / 0.85) |
| The Volume: the same | 1.07 / 1.61 / 1.11 / 1.15 (1.05 / 1.56 / 1.17 / 1.07) | 0.73 / 1.05 / 0.83 / 0.94 (0.73 / 1.21 / 0.79 / 0.86) |

- **In the first shape each route reads half again over itself alone and over its partners alone**, and above itself
  among random cards. The shape of a route is there.
- **In neither shape does any deck read near the growth line** (`routes.line` in `targets.ts`). Draft-3 found the same
  and found the cause, and this reading agrees: where the things keep their nerve, a turn's work is capped by the nerve
  standing in the room and by the bars the turn can put up, so the reading is cells a turn. A cell takes every bar,
  and the door at the end of the turn makes one cell a turn. The line was set on controls read with ten times their
  health, and none was read in this shape: the ask `T3-refill-line` stands open to the harness (25, open 1).
- **What moves it, for T5 and A3**: bars a card (Crowd Barrier's 2 a Hype, Wall of Sound's 3 a Loud), and a second
  cell a turn (Slam the Door, which the simulation does not play).

### 16.8 What it cannot say

- It is one seat's model at 20 seeds a pool. A difference under about five points of fights, or three bosses of 20, is
  noise: the Volume's Act 2 bosses read 13 on dev seeds and 12 on confirm where the plain mix reads 8 and 11.
- The search sees one turn. It will not hold bars for a turn two away, and it reads a held door through a gate
  (`HOLDK`: it holds only when the door costs no more than a share of the hits a burst would leave), because a
  one-turn leaf would pay any health to win now. A reading that turns on a two-turn line is not trusted (LN90).
- Its leaf was mended three times before any route was read: the price of a held door, a thing that arrives acting a
  turn later, and a cage worth more than the room that walks in after it. Before the second mend the search would not
  shut the last door of a room that fills again.
- It does not play dares, hiders, the guards' cuts and nets, the Porter, the Director or SCP-3125, trophies, pages or
  the shop. It plays 46 of the 54 card kinds (the asterisks of section 4). It plays Check the Locks with at most three
  draws, Megaphone on every aimed card whether or not it scares, and Never Seen Anything Like It without Cornered or
  a prize among its statuses.
- No fight in any result file ran to the cap of 60 turns (`capped` is 0 in all of them), on both pools, every player,
  every deck, every arm.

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

Act 2's size, decks of seventeen:

| Deck | Search: fights won | health lost in a won fight | turns | bosses of 20 | Plays every card: fights won | bosses of 20 |
|---|---|---|---|---|---|---|
| The starter (10) | 87.5% | 24.7 | 4.84 | 0 | 83.8% | 0 |
| Plain: mix | 94.4% | 17.4 | 4.52 | 11 | 77.5% | 3 |
| Plain: draw | 88.1% | 14.5 | 4.07 | 2 | 88.1% | 3 |
| Plain: fright | 91.2% | 20.8 | 4.37 | 6 | 61.2% | 2 |
| Plain: bars | 88.1% | 16.9 | 4.5 | 1 | 86.2% | 0 |
| **The Show**, scalers and partners | 97.5% | 24.6 | 4.57 | 16 | 70.6% | 3 |
| The Show: scalers alone | 87.5% | 20.6 | 5.81 | 0 | 83.8% | 0 |
| The Show: partners alone | 87.5% | 16.6 | 5.24 | 0 | 81.9% | 0 |
| **The Volume**, scalers and partners | 95.0% | 18.9 | 3.96 | 12 | 75.0% | 2 |
| The Volume: scalers alone | 90.0% | 16.6 | 4.65 | 4 | 77.5% | 0 |
| The Volume: partners alone | 92.5% | 14.8 | 4.7 | 8 | 83.1% | 10 |
| **The crowd's cards**, scalers and partners | 83.1% | 29.1 | 5.51 | 0 | 78.1% | 0 |
| The crowd's cards: scalers alone | 87.5% | 20.8 | 5.29 | 0 | 74.4% | 0 |
| The crowd's cards: partners alone | 87.5% | 16.8 | 5.14 | 0 | 81.9% | 0 |
| **The bank of bars**, scalers and partners | 87.5% | 24.8 | 6.5 | 0 | 41.9% | 0 |
| The bank of bars: scalers alone | 87.5% | 20.0 | 5.94 | 0 | 41.2% | 0 |
| The bank of bars: partners alone | 87.5% | 15.0 | 5.14 | 0 | 87.5% | 0 |
| The Show: scalers among random cards, 30 decks | | | | 7.5% of 120; 3 decks of 30 win half or more | | |
| The Volume: scalers among random cards, 30 decks | | | | 23.3% of 120; 8 decks of 30 win half or more | | |

Act 3's size, decks of twenty-four:

| Deck | Search: fights won | health lost in a won fight | turns | bosses of 20 | Plays every card: fights won | bosses of 20 |
|---|---|---|---|---|---|---|
| The starter (10) | 75.0% | 31.8 | 5.18 | 0 | 65.0% | 0 |
| Plain: mix | 88.8% | 16.4 | 4.41 | 2 | 65.0% | 0 |
| Plain: draw | 87.5% | 16.0 | 4.25 | 0 | 78.1% | 0 |
| Plain: fright | 88.8% | 20.9 | 4.18 | 2 | 47.5% | 0 |
| Plain: bars | 87.5% | 19.0 | 4.55 | 0 | 79.4% | 0 |
| **The Show**, scalers and partners | 92.5% | 31.9 | 4.51 | 10 | 30.0% | 2 |
| The Show: scalers alone | 87.5% | 22.1 | 5.21 | 0 | 66.2% | 0 |
| The Show: partners alone | 87.5% | 17.9 | 4.79 | 0 | 76.9% | 0 |
| **The Volume**, scalers and partners | 94.4% | 25.2 | 3.84 | 12 | 31.2% | 0 |
| The Volume: scalers alone | 89.4% | 17.8 | 4.46 | 3 | 68.1% | 0 |
| The Volume: partners alone | 91.2% | 15.7 | 4.53 | 6 | 68.8% | 1 |
| **The crowd's cards**, scalers and partners | 77.5% | 39.4 | 5.29 | 0 | 26.9% | 0 |
| The crowd's cards: scalers alone | 87.5% | 21.8 | 5.06 | 0 | 64.4% | 0 |
| The crowd's cards: partners alone | 87.5% | 18.2 | 4.8 | 0 | 74.4% | 1 |
| **The bank of bars**, scalers and partners | 85.0% | 30.2 | 6.11 | 0 | 20.0% | 0 |
| The bank of bars: scalers alone | 87.5% | 20.4 | 5.41 | 0 | 48.1% | 0 |
| The bank of bars: partners alone | 88.1% | 15.3 | 4.62 | 1 | 83.8% | 1 |
| The Show: scalers among random cards, 30 decks | | | | 2.5% of 120; 0 decks of 30 win half or more | | |
| The Volume: scalers among random cards, 30 decks | | | | 15.8% of 120; 4 decks of 30 win half or more | | |

The slow line on confirm seeds (fights won, health lost in a won fight, turns, bosses of 20): the starter 86.9%, 21.4,
4.49, 0 against the search's 100%, 11.6, 3.02, 20; the plain mix at Act 2's size 70.0%, 39.0, 8.25, 0 against 94.4%,
17.4, 4.52, 11; the Show's deck 61.2%, 49.9, 8.58, 0; the Volume's 64.4%, 47.7, 8.43, 0.

Confirm orders every reading as dev does: the players, the Show over the plain decks at both sizes with neither half
alone beating a boss, the Volume over them at Act 3's size and level at Act 2's, the crowd's cards and the bank of
bars under them.

## 17. Forks for T5

Each has a measure and a direction, written before anything is measured. The player is the reference player (the
engine's searching player with the modules' `value`) unless the row says otherwise. At most two stay open at T5's end.

| # | Fork | Arms, the first as decided | The measure and its direction |
|---|---|---|---|
| 1 | `door-price` | 2 health a bar; 1; no held door | acts of Act 1 cleared by the player who plays every card (lower), with the reference player's acts not lowered and no fight run to its cap under any arm |
| 2 | `cell-bars` | a cell takes every bar; only the bars it needs | the same careless player's acts (lower), with the reference player's health lost a fight not raised past the measure's noise |
| 3 | `hype-rule` | named cards only; every aimed scare frightens by his Hype more | bosses won by the Show's partners alone over bosses won by its whole deck (lower: the rule is taken only where the makers alone do not carry the deck) |
| 4 | `push` | a push of about a third of the nerve; about a half | the Show's and the Volume's bosses over the best plain deck's at Act 2's size (higher) |
| 5 | `bite` | none; a loose thing past half its nerve hits harder each turn it is left | the best plain deck's bosses over the routes' (lower), with the share of turns a thing ends just under half its nerve not raised (the dodge draft-3 found) |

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

## 20. What T4 builds first, and how each promise is proved

### 20.1 What T4 builds, in order

1. **Three tests on core's paths**, before the module: a cage in the middle of the turn from `cardOp.apply`; an
   arrival from `enemyOp.apply`; health lost at the door past Block. Each that fails is an ask to the harness, named in
   T4's report.
2. **The end of the turn**, one pure function of the cage's state, the things, the payload and a port: shut, hold or
   burst. Every promise of the cage is proved on it first, the owner's fight among them (section 9's fixture).
3. **`cage` and `dare`** on the contract (section 13), with `value` and `scales` written with the module (LN14), and
   `kept` on Put Up Bars and Duck.
4. **The probe pack** in place of v0.5's, at this page's draft numbers: section 4's cards, 16.1's eight kinds of thing
   and eight fights, 8.5's statuses, 8.4's fifteen trophies as relics. The economy gives no energy. The pack's `map`
   is 12.6's, with its test.
5. **`bible/plan.ts`** (section 21) and **`bible/forks.json`** (section 17), then T5's measuring job. The open ask
   `T7-burst-half` asked for two of v0.5's promises to be reworded: both are replaced here (promises 4 and 7).

v0.5 stays under its tag (LN186). The pen is replaced, not kept beside the cage.

### 20.2 The promises, and the test that proves each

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
| 7 | A burst takes every bar and lets everything out at half its nerve with no panic, Cornered once more. Nothing it lets out can run back in without being frightened again. | After a burst the bars read 0, each thing stands at half its nerve, loose and Cornered, and an end of turn with no card played changes nothing in the cage |
| 8 | A Cornered thing hits half again as hard for each time it got out, until it is caged. | A hit of 8 lands as 12 after one burst and as 16 after two; its intent shows it; caged, it is gone |
| 9 | Nothing is in the cage during the things' turn, and everything not shut in acts. | Over the probe's walks, no enemy phase begins with a thing in the cage, and no status or rule takes a loose thing's move but a prize or a card that says so |
| 10 | What the screen shows before the end of the turn is what the end of the turn does. | Over the probe's walks, for each payload: the `mech` events of `endTurnPlan` (who is shut in, the health at the door, the burst) equal the events that follow |
| 11 | The fight is won only when the last thing is shut in. | The last thing in the cage on short bars: the fight goes on. Shut or held: won |
| 12 | He draws five cards a turn. A card that draws adds to this hand. No card is played twice in a turn. | Decks of 10, 17 and 24 draw 5. Read Me the Rules played: 6 in hand that turn, 5 the next. Three draws played with the pile run out: the shuffle holds none of them |
| 13 | The first hand of a fight holds a quiet Block card when the deck has one. | Twenty shuffles of the starter: every first hand holds Duck, and the draw pile's cards are the same cards |
| 14 | Put Up Bars and Duck are kept: Nan never takes them out, and her page says why. | A run played to a shop: neither is on the take-out list, and the page's line is there |
| 15 | A hider's intent shows from the moment a card is aimed at it. A card's Loud number alone does not find it. | Lights Out: still hidden. Surprise! on it: shown, and it stays shown |
| 16 | Hype never falls but by a card that spends it. Megaphone works only through a card he aims at a thing. | Ten turns with no Hype card: Hype as it was. With Megaphone down and Hype 5: Surprise! frightens its target 5 more; Put Up Bars frightens nothing |
| 17 | A converter spends what it reads. | Rattle the Bars on 20 bars: every loose thing takes 10, bars 0. Behind the Bars on 20: Block 10, bars 10. The Big Reveal and Cool Down at Hype 6: Hype 0 |
| 18 | A Hundred Days shuts one thing at half its nerve or more in a cell of its own, whatever the bars, with a hundred days on its door. Under half its nerve it cannot be played on it. | A Keter at half its nerve with no bars: caged, the cell reads a hundred days. At one under half: `cannotPlay` |
| 19 | A dare names its bet. It is judged at the next door that shuts, held or not; a burst before it loses it; as the room clears it is judged by the last door. Won, it pays prize money. Lost, its forfeit lands at the start of the next turn, or at the first turn of the next fight. | Five fights: a dare met by a shut; one met by a held door; one lost to a burst; one met as the room clears; one missed as it clears, whose forfeit is the first thing the next fight does. A dare open over three turns with an empty cage is still open |
| 20 | Each dare open when another is taken raises the new one's forfeit. Nothing refuses a dare. | Three dares in one turn: their forfeits rise by the step, and all three are open |
| 21 | `dare` writes none of `cage`'s state. | 13.3's test, on the pair of modules |
| 22 | A cell pays prize money by the square of its head count as the fight closes, and nothing else: no pay reads the turns a fight took or the days on a door. | Cells of 3, 1 and 1 pay 11. The same cells shut on turn 3 and on turn 30 pay 11, and the fight's reward is the same |
| 23 | `progress` never falls. | A burst after a cage, and a boss's call, each leave it where it was. `mechanic.contract`'s probe reads it too |
| 24 | No fight is left that he can neither win nor lose. | Section 9's fixture, as the owner met it. Each probe fight under a player that plays every loud card it holds, and under one that holds only the two kept cards, ends by its own rules. `cage.check` refuses a thing that mends more nerve or cuts more bars a turn than section 9 allows |
| 25 | Nothing counts turns: no status lasts a number of turns, and no rule fires on a turn's number or on a count reaching a number. | `cage.check` on the pack; A Hundred Days is a card played, and its hundred is a record |

### 20.3 The deliberate breaks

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
| The shop offering Duck or Put Up Bars for take-out | Promise 14's example |
| Megaphone firing on a card with no target | Promise 16's example |
| Rattle the Bars that keeps the bars | Promise 17's example |
| A dare judged at the end of the next turn | Promise 19's example |
| A trophy or pay that grows with the turns a fight took | Promise 22's example |
| `progress` that falls at a burst or at an arrival | Promise 23's example; `mechanic.contract`'s probe |
| A status that lasts two turns; a thing that mends its whole nerve each turn | `cage.check`; promises 24 and 25 |
| A card with a `mech` event the cage does not know; an aimed card with no `aimed`; a power not used up | `cage.check` |
| A dare card with no bet | `dare.check` |

## 21. The plan

What the next stage writes as data in `yard/games/beast/bible/plan.ts` (export `plan`, a `Plan` of
`yard/harness/checks/types.ts`), where the checks read it. No identifier carries the title or the hook: the modules are
`cage` and `dare`.

| Part | What it holds |
|---|---|
| **The modules** | `plan.mechanics`: `cage` (defining), `dare` (risk). `secondWay: false` and `atZero: "stays"` are the `cage` module's own members |
| **The promises** | `plan.promises`: the twenty-five of 20.2, in order, from a `PROMISES` list (promise N is `PROMISES[N - 1]`) |
| **The forks** | `bible/forks.json`: the five of section 17, each with its arms as content paths, its measure, its direction, its player and its population, written before anything is measured |
| **The growth systems** | `plan.growth`, four: "the deck: a route's makers and readers, found and bought"; "Ruth's pages: a card's better face"; "trophies: what changes the best maker, lifts a limit of the cage, or leans into dares"; "the block: cells that pay by the square of their head count" |
| **The routes** | `plan.archetypes`: `show`, `volume` (section 8). A card's route is its `mech.cage.route`; the cage's readers and the bars' parts carry `cage`, and belong to no route. Each route's counts are the `scales` words of 8.7: "your Hype"; "Loud played this turn" and "loud cards of 3 or more". Each is read in fights beside the plain decks of its size and in the measure's shape |
| **`scalesSaid`** | For each count 8.7 names, the words a card's text says it grows with: "for each Hype", "for each Loud played this turn", "every Loud number of 3 or more", "the bars", "the push in the cage", "each thing in the cage", "each different class in the cage", "the panic in the cage", "each different status on it" |
| **The risk resource** | Not a field of `Plan`. Dares: the open dares, the forfeits due and what is owed are `dare`'s state (13.2) |
| **The statuses** | Not a field. The pack's status table holds Cornered, Spooked, Starstruck, a prize, Hiding and Netted (8.5). Hype and panic are the cage's own counts. Block is the chassis's. Fright is the chassis's health under the word "nerve" |
| **The map** | The content's `map`, as 12.6 writes it, with A1's test that every seed's act meets it. Not a field of `Plan` |
| **The hub's places** | `plan.hub`: none of the module's. The story's rooms: the bunk room (Rest), the tray lift's hatch (Shop), the block and Cell One (home) |
| **What a check counts** | `plan.counts`, what this plan itself promises: `acts` 3; `people` and `bosses` as `bible/story.ts` names them; `archetypes` 2; `scalers` 18 (every card 8.7 gives a growth word); `growth` 4; `promises` 25; `forks` 5. And the probe pack's sizes, which T4 writes as it builds it: `cards` 54 kinds (the starter's 4 and 50 of the pool), `enemies` 8 kinds, `encounters` 8 fights (5 plain, 2 hard, 1 boss), `relics` 15. The game's pool, relics and encounters are A3's and A4's to write here when they write them; the harness's content plan is the target `content.counts`, and no number of it is copied |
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

**New**: the door held with health; Cornered; a cell that takes every bar; run-ins in the middle of the turn; the
Volume; converters that spend; 54 card kinds where v0.5 had 32, and 15 trophies where it had 10, on three counts in
place of five.

## 23. The owner's rows and the lines carried

| Row | Met by |
|---|---|
| L13-story, L13-style | Built on the story and the kept style as they stand (LN192); section 22 lists what is relied on |
| L17 | One defining mechanic, the cage, before any content. T4 replaces the pen's pack from it |
| L5, L80 | The reference read for its reasons: a turn is new when it changes what is scarce (section 1); depth is a count's parts, not its share (section 3). One card pool |
| L9 | Section 7: four growth systems |
| L21 | 8.4: Earplugs, The Old Padlock, Spare Key and The Padded Cage each lift a limit of the cage and keep a price |
| L25 | Two routes (8.1, 8.2), the cage's readers and the bars' parts (8.3), and dares |
| L26 | 16.6: two cards that draw are worth more than one, and one more than none; Previously On names stacking |
| L27, L28 | 8.5's table; Mixed Bag, Mixed Company and Never Seen Anything Like It pay for mixing |
| L75 | Nothing counts down. No status lasts a number of turns (8.5), the dare is judged at a door (section 6), the lock at a hundred is gone (section 5); promise 25 |
| L76 | 2.8, promise 22, section 9: nothing is paid for turns, and the slow line wins less and no boss |
| L133, P1 | 8.6; each route's cost is its own and nothing is capped |
| P17 | Section 25 ends with what was done and what is open |
| B5.14-office | 12.3 |
| B5.25-kind, B5.16-own-turn | The verbs are containment's (cage, class, a burst) and the challenge video's (formats, Hype, the bet); section 1 and section 15's last lines |
| B1.4-risk-relics | Section 6's three trophies |
| LN7 | Section 5: the example as a card, dated, the hundred unmoved, the change at the head of its list |
| LN10, LN12 | Section 4: a format beside every card; section 15's name checks |
| LN12-cage | Promise 1; nothing has health to lose and nothing leaves but by a shut door |
| LN13, LN137 | Section 8: each route with its scaler, what it asks, what it gives and its cost, read three ways (16.3), with its careless player beside its search |
| LN14 | 8.7's `scales`, for T4 to write with the module |
| LN21, LN33, LN39, LN125 | 12.6 |
| LN74 | 12.4: the Counting Man threatens from his first turn and counts; no rule forbids a first-turn cage |
| LN75, LN77 | 2.2 and 16.6: five cards; a find is better than the starter's cards; draws and Nan's take-out lessen a larger deck |
| LN85, LN86, LN88 | 8.3 and 16.6: each weak card or route with its theory; every find beside a card that does nothing |
| LN90 | 16.8: the leaf mended three times before a route was read, and what the search still misses |
| LN139 | Section 19, the third decision: no rule lifts the starter's scares by Hype; Megaphone and Make Some Noise! are cards found and played, and Make Some Noise! reads only big loud cards |
| LN141 | 3.1: every converter spends what it reads; promise 17 |
| LN152 to LN154 | Section 9; promises 6, 7 and 24 |
| LN170 | Seven rules (section 2), eight counts in a starter fight |
| LN171 to LN174, LN181, LN182 | 2.9 (every count as a player says it, with the decision only it asks); section 5 (the tally gone); section 22 (the pot gone, its format given a job) |
| LN175 | 3.2: Hype one way up, no rule added to it |
| LN176, LN177, LN178, LN189 | Section 3: each core count by its makers, multiplier, converters, protector, cash-in and trophies, the pool's size and the share |
| LN179, LN180, LN184 | Section 9 and 16.4: no state stops a thing's move; the slow line measured |
| LN194, LN195, LN199 | A beaten thing goes into a cage and the cage is the whole game; bars stay, changed; the plain floor is not what was built |
| LN196 to LN198 | 12.4: SCP-3125's fight is a real fight won by a cage, and the video is the ending's |

## 24. Decided in this seat

Each can be undone. Section 19 holds the eight that answer a judge.

| Decision | The alternative | Evidence | To overrule |
|---|---|---|---|
| The simulation's files replace round 3's in `synthesis/` beside this page | keep the pen's simulation there too | two models of two mechanics under one name mislead a reader; v0.5's files are in git and under its tag (LN186) | restore them from the tag into a folder of their own |
| Put Up Bars is kept, as Duck is | only Duck | a deck with no bar card, little health and enough Block can neither cage the last thing nor lose (section 9) | drop `kept` from it and keep promise 24's test, which then fails on that deck |
| The Counting Man counts: 1 harder each move | Cornered from half the nerve as his ramp (draft-2) | with the bite gone a boss needs a ramp of his own (LN74); a steeper count cost the search acts of Act 1 in an early pass | A4 writes his pattern |
| Act 2's and Act 3's sizes (2.2 and 2.6 times) | draft-2's (3 and 4 times, at a hand of half the deck) | set so the best plain deck beats Act 2's boss about four times in ten and Act 3's one time in ten | A4 and A6 size the acts |
| A Hundred Days asks half the nerve | only a thing already in the cage | the owner's example is "lock this guy in a cage"; draft-3's form, which two judges took | the condition is a draft number with its change entry |
| The Volume is named a route with its caveat written | name the Show alone | it beats the plain decks at Act 3's size on both pools and needs its partners there (16.3) | read it at T5; where it does not clear, `plan.archetypes` holds one route and A3 owes a second |
| A4 may write a thing that undoes Fright or bars, inside a bound | forbid it (draft-1) | SCP-3125's forgetting is the story's own; the bound and a shown answer keep LN154 | `cage.check` refuses every such move |
| The ask `T7-burst-half` is left open | close it | its promises are replaced here, but `bible/plan.ts` is T4's to write | T4 closes it with the plan |

## 25. Done and open

**Done.** One mechanic, the cage, decided from five drafts and three judges and read in a simulation of the result on
dev and confirm seeds: its seven rules and every count on the screen (section 2); two core mechanics by their parts
and a pool of 54 kinds (sections 3 and 4); the owner's example as a card (5); the dares (6); four growth systems (7);
two routes read three ways, and two families of cards named as not routes (8, 16.3); no safe place to wait and no
fight he cannot leave (9); the example fight (11); the run on the Site's plan (12.6); the contract's two modules and
the gate's third part by structure and by test (13); what was taken from each draft (18); the judges' disagreements
decided (19); what T4 builds first, twenty-five promises with their proofs and the deliberate breaks (20); the plan as
data (21). `titles.py check`, `belongs.py check` and `entries.py check` pass on this page.

**The gate's three parts** (T3's gate in `yard/harness/graph.ts`, judged by hand):

| Part | Where |
|---|---|
| The module's contract fits (6.1; X4-contract) | Section 13.1 and 13.2: every member named is in core as built; 13.4: no new core member is asked, and three paths are proved by T4's first tests |
| Three or more growth systems (L9) | Section 7: four, with a worked case |
| The risk module writes none of the defining module's state (L62) | Sections 6 and 13.3: by structure and by test; Crowd Pleaser is the cage's |

**Open, worst first.**

1. **In the routes measure's own shape no deck reads near the growth line** (16.7). Where the room comes again only as
   it clears, a turn's work is capped by the bars a turn can put up, and a route's reading is cells a turn. The line
   was set on controls read in another shape. The ask `T3-refill-line` stands open to the harness; until it is
   answered `bold.spike-proved` and `bold.routes` cannot say whether these routes clear. What moves the reading if the
   line stands: bars a card (Crowd Barrier, Wall of Sound) and a second cell a turn (Slam the Door).
2. **The simulation's search sees one turn** and reads a held door through a gate of its own (16.8). The door's price
   and the push's size rest on it. Forks `door-price` and `push` are read at T5 by the reference player.
3. **The Volume's scalers alone beat Act 3's plain decks** (7 bosses of 20 against 2 on dev seeds, 3 against 2 on
   confirm), and at Act 2's size its deck is level with the best plain deck on confirm seeds. Air Horn reads the
   starter's own five loud cards. The count to arrange in its place, by the brief's rule and never a cap: the Loud
   played this turn by cards of 3 or more, as Make Some Noise! reads. Not read in this round.
4. **A route deck loses far more health in ordinary rooms than a plain deck** (16.3), and Act 3's rooms as drafted cost
   every deck a great deal. A4 and A6 size them against the deck Act 2 leaves.
5. **The crowd's cards and the bank of bars read under the plain decks.** Each has a theory (8.3) and no test beyond
   the reading. A3 tests it before it retunes a card (LN85, LN86).
6. **Not simulated**: the dares, hiders, the guards' cuts and nets, the Porter, the Director, SCP-3125, trophies,
   pages, the shop, and 8 of the 54 card kinds.
7. **The owner's recorded soft-lock run is not replayed**: there is no module for these rules yet. Section 9's fixture
   is its shape, and T4's promise 24 plays it.
8. **The gate has no check**; its judgment is by hand.
