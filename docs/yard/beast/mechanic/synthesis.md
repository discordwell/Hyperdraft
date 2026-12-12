# The pen: beast's mechanic, decided

Stage T3 (mechanic) of *Everybody Back In* (id `beast`), the synthesis of round 1, revised in round 2 against the nine
findings of round 1's referee (LN31) and in round 3 against the six findings of round 2's referee (LN32, LN33),
2026-12-10. One mechanic, built from the five drafts beside this file
(`draft-1.md` to `draft-4.md`, `draft-codex.md`), the three judges' reports (`run/results/T3/r1/p0/judge-*.md`) and a
simulation of the result (section 14). It starts from caging (LN12 (3)): no fight is won by a kill, and nothing in a
fight can be killed. Section 24 lists what round 2 changed, finding by finding, with its numbers beside round 1's,
and section 25 what round 3 changed, with its numbers beside round 2's.

Every number of a card, a thing or a rule here is a draft number, set so the simulation's players spread. T4 writes
the probe pack at these numbers; A3, A4 and A6 set the game's. No target's number is written here: targets live in
`yard/harness/targets.ts`, and the simulation reads them there.

The simulation is beside this file, in `synthesis/`: `sim.py` (the rules, the players, the starter's readings, the long
room and the dares), `show.py`, `beside.py` (the fights of grown things beside a plain deck, each rule tried the other
way, the single finds, the cards that draw and the held room, from the specs in `specs/`), their result files, and
the example fight. From the checkout's root, writing into a scratch folder and never the checkout:
`YARD_TARGETS=yard/harness/targets.ts python3 docs/yard/beast/mechanic/synthesis/sim.py --pool dev --seeds 40 --out <scratch>/results-dev.json`,
then `python3 docs/yard/beast/mechanic/synthesis/show.py <scratch>/results-dev.json`; and
`python3 -B docs/yard/beast/mechanic/synthesis/beside.py docs/yard/beast/mechanic/synthesis docs/yard/beast/mechanic/synthesis/specs/beside.json <scratch>/beside-dev.json`,
which starts as many processes as `YARD_SLOTS` says (a lease of the yard's worker lock). The `cmp-*.txt` files are
round 2's prints, on round 2's rules.

## On one page

- **What is scarce in a turn.** Quiet. Every card the Beast plays is loud, and its loudness frightens everything in
  the room. Whatever is frightened to its nerve runs into his one open pen when he presses play, whether or not its
  bars can hold it. Whatever is frightened past its nerve **panics**: it pushes the bars harder by every point past
  (round 3). So every card played after a thing has reached its nerve costs bars, whatever the deck.
- **The turn.** Each turn he draws half his deck: five and five from the starter. There is no energy: play any of
  them. A card does its act (frightens one thing, puts up bars, guards him) and is **Loud** by a number, which is
  Fright on every loose thing. Set the door to **held** or **shut** and press play. Everything at its nerve runs
  in. If the bars cover what all of it pushes with, a shut door catches the lot as one cell, and a held door keeps
  them in, out of the room's next move. If the bars fall short the pen **bursts**: the bars are gone and everything
  in it is out and angry.
- **A fight ends in a cage.** A thing leaves a fight only behind a shut door. The room is clear when the last one is
  shut in. Nothing has health to lose: a thing has **nerve**, a bar that Fright fills.
- **Why hold the door.** Things in the pen frighten the loose ones, a point each a turn. The bars stay up, where a
  shut pen takes its bars down the stair. One cell of three pays nine at home, three cells of one pay three.
- **Why not hold it.** Every thing held rattles the bars each turn, by its class: Safe 1, Euclid 2, Keter 4. More
  run in on top. A pen that falls short at the press bursts.
- **The hundred days** (LN7, built as given, dated). A day is chalked on the door for each bar the rattle takes, and
  day cards add more while someone is behind it. A door with a hundred days on it locks by itself and catches
  whatever is behind it, whatever the bars. The no-clock variant is beside it (section 4). Nothing is paid for the
  days: a held room earns nothing by waiting (round 3).
- **The risk module: dares.** A dare card is a strong card with a bet on it: "this door shuts on two by the end of my
  next turn". Won, it pays prize money. Lost, a forfeit lands a turn later, or in the next fight if the room clears
  first. A dare never touches the pen.
- **Three routes that break it, each arranged** (section 7): the pot (a prize the loose things run in for; what a
  thing takes of it, it does not push with), the hundred days (the lock holds whatever the push) and Hype (one
  aimed card does a turn's Fright, and Crowd Barrier turns Hype into bars).
- **What a route gives that plain cards do not** (7.1): a count the fight keeps, which meets nerve or strain past
  the noise. Plain cards frighten and build by the card, loudly, and under panic every extra card costs bars. In
  fights beside a plain deck of its own size, each route deck wins more fights and more bosses at Act 2's and Act
  3's sizes (7.2). A plain deck that keeps finding is the open case: at twenty-four cards it is level with them.
  As built (T5 r4, 7.1's note): beside the strongest plain deck a strong player builds, a quiet Block deck, Hype and
  the pot give the boss at Act 3's size and the hundred days give nothing yet.
- **Four growth systems that multiply** (section 6): the deck, Ruth's pages, trophies, and the block.
- **What grows by act** (10.5): nerve and strain, three times and four times Act 1's; hits by less. The number a
  deck must meet is its bars in a cycle against what stands behind one door.
- **The run** is travelled on the Site's plan, written as the content's `map` (10.6): eleven rows of three or four
  rooms, three rows every path runs through, a Rest row under the stair, Unknown hidden, Hard rooms from the
  seventh row, and a Hard room walked past waiting at the gate.
- **What the simulation says** (dev seeds, then confirm; 320 fights a player a deck). With the starter the player
  who plays every card wins 5.3% (3.4%) of fights, a one-ply greedy player 96.3% (95.9%), the
  searching player 100% (99.1%); with health carried through an act they clear 0 (0), 4 (5) and
  18 (17) acts of 20. Against Act 2's things a plain deck of seventeen wins 95.9% (95.3%) of fights and 27 (25) bosses of 40;
  the pot deck 99.7% (99.7%) and 39 (39), the days 99.7% (100%) and 39 (40), Hype 99.1% (99.4%) and 37 (38). The player who plays every card wins at most
  40.3% of an act's fights with any of those decks at Act 2's or Act 3's size, and clears no act. A card that draws
  is worth more than a card that does nothing, and two more than one (14.9).
- **What it costs.** Small asks of core (a "caged" defeat, a say at zero health, a card's word and its target to a
  module, a played card kept out of the pile until the turn ends), a Rest room's choice on the map, one module of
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

> **As built (T5 r2).** A card aims at any thing not behind the door, one at its nerve too (the pen's own `aimable`,
> T5 r2's finding L1), as the simulation let it: a scare at a thing past its nerve runs on into panic. At T4 core's
> `aimable` refused every thing at its nerve.

- **Nerve** is how much Fright a thing takes before it runs. It is drawn as a bar that Fright fills, where another
  game shows health emptying (`Words.health`: "nerve"). Fright does not fall in a fight, but for a thing a burst lets
  out (2.4).
- **Shaken.** A thing at half its nerve or more hits a quarter softer. It is read as the thing acts, so a scare
  played this turn softens the hit that follows it. Frightening is also defence.
- **Panic** (round 3). Fright does not stop at a thing's nerve, and **every point past its nerve is a point it
  pushes the bars with**. A moth with a nerve of 8 and a strain of 6, frightened to 11, runs in and pushes with 9.
  So the last scare is the one that counts: the cards he plays after a thing has reached its nerve, and all their
  noise, make it harder to hold. Panic lasts while the Fright does; a burst spends it (T7 r4, fork `burst` on half),
  and Duck calms it back down to the nerve (LN153).
- **Class** is how hard a thing is to hold, never how hard it hits (research finding 2): its **strain**, what it
  pushes the bars with, and its **rattle**, the bars it takes each turn it is held. Safe rattles 1, Euclid 2, Keter 4.
  "Keter means it gets out" (story 13) is the rattle. Nerve is each thing's own and not its class's: the Director is
  Safe and the bravest thing in the game (10.4).
- LN19 in numbers, for A4: the bigger and older a thing, the more it dreads him. An old thing's nerve is low for its
  class and its strain is high: it runs in easily and is hard to keep.

### 2.2 The hand

**Each turn he draws half his deck.** His deck is every card he has in the fight. On the fight's first turn he draws
half of it, rounded up; on the next turn half, rounded down; and so on, the bigger half and the smaller in turn. He
never draws fewer than five. When the pile runs out, the discard pile is shuffled into a new one. So with no card
that draws he goes through his whole deck every two turns: the starter's ten cards come as five and five, eleven as
six and five, seventeen as nine and eight.

There is **no energy**. Play any card in hand, in any order, on any thing it names or on himself. Each card is
**Loud** by a number from 0 up, shown on the card as a speaker and a number: every loose thing takes that much
Fright when the card is played, the card's own target too. A card with no Loud number is quiet. A card not played goes to the
discard pile at the end of the turn. **A card that draws adds to this turn's hand and takes nothing from the next:**
it takes from the same pile, the pile is shuffled again if it runs out, and his next hand is half his deck as
before. So each card that draws brings other cards round more often than every two turns, and two of them more
often than one (L26).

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

**Why by count** (round 3; the referee's finding 3, L26). Round 2 wrote the hand by the pile: half of a fresh pile,
then what was left of it. A card that draws then took from the next hand, and once it had shuffled the pile in the
middle of a turn every hand after it was half of what was left of the pile, not half the deck. A card that draws
read worse than a card that does nothing. Counting the deck and not the pile, a card that draws is extra cards and
nothing else (14.9).

The first hand of a fight holds a quiet Block card when the deck has one (the owner on a first turn with no defence,
BRIEF 5.24; draft-codex's opening swap).

### 2.3 The pen

One pen stands open in the room: a frame and a few thick bars, the story's cage (story 12). **Bars** are its number.
Cards put bars up, and they stay up while this pen stands open. The pen holds while its bars are at least what
everything in it **pushes** with: a thing pushes with its strain, and with its panic (2.1), less what it took of the
prize (2.4).

> **Settled (T5 r2; LN37 (1)).** What a deck of quiet bars and Block pays is settled here, with three answers read on
> the reference player and the player who plays every card (dev seeds, the fixer's report): bars **stand** while the pen
> is open (kept); an empty pen **sags** by half its bars as the things' turn ends; or each loose thing **knocks** its
> class's rattle off an empty pen. Neither other answer touched the quiet deck: the player who plays every card won 56
> of 80 of Act 2's fights with it, 52 under sag and 55 under knocked, while the strong player's starter fell from 79 to
> 52 and 64 of 80 at Act 1. So the pile of bars is not what wins it. What it pays is time: its few loud cards bring a
> thing to its nerve slowly, and it takes the room's hits every turn it waits; that player loses 38 to 42 of his nerve
> a fight with it and clears no act. The rule says so (`quiet`), and `PenTuning.openBars` keeps the answers tried.

### 2.4 The press

The end-turn control is the play triangle. It says **End turn** (LN17, LN24). The door's two settings, **held** and
**shut**, sit by it on the pen, and the triangle names what it will do: "End turn: shut the door on two". In order:

1. **The run.** Every loose thing whose Fright has reached its nerve runs into the pen. Then the prize in the pot
   (section 7) is offered to the rest, nearest its nerve first: a thing the pot covers runs in too, and takes what
   it was short by out of the pot. **What a thing takes of the prize, it does not push the bars with** (round 3):
   it came in for the prize, and a thing with a strain of 18 that took 12 pushes with 6. This is not a choice:
   they are frightened, or they want the prize.
2. **The hundred days** (as given): if the door has a hundred days on it and anyone is in the pen, the door locks by
   itself and everything in the pen is caught, whatever the bars and whatever the door was set to.
3. **Hold or burst.** Otherwise, if the bars are short of what everything in the pen pushes with, it **bursts**.
   The bars are gone. Everything in it is loose again and acts this turn, half again as hard at the fight's first
   burst and harder at each after (as built, below). Each falls back to half its nerve, its panic gone, so it must be
   frightened again before it runs back in (T7 r4 moved fork `burst` from stays to half: below). What it took of the
   prize is spent. Over-frightening costs the bars and one riled hit, never a run of bursts.
4. **Shut or held.** If the pen holds and the door is shut, everything in it is caught: one cell, which leaves the
   fight for his block. A new pen stands at once, with no bars. The days stay, and so does what is left of the pot.
   If the door is held, everything in the pen loses its next move.

The screen shows all four before the press: who runs, the bars against the push, a burst, the lock, who is caught
(core's `endTurnPlan` for each setting of the door; 11.1). What is shown is what happens.

> **As built (T7 r1; T5 r4's S21, LN43).** Each burst of a fight costs more than the last, without limit: the k-th
> burst lets what it holds out riled by k halves of its shown hit, so half again as hard at the first, twice as hard at
> the second, and half more at each after (`PenState.bursts`, `PenView.burstsSoFar`; pen/press.ts `burstPen`). The fork
> `burst` stays closed on `stays`. **Why.** A fight closes only on a cage or on his fall. Under `stays` a burst keeps
> the Fright, which never falls, so a push past every bar one hand can raise bursts at every press; with the same riled
> hit each time, a deck whose Block covered it could neither cage nor fall. On Hard seed 1001515 the reference player's
> Cell Nine (Rat Swarm at Fright 20 of 19, Drain Hands at 10 of 10, 18 bars against a push of 19, after step [123])
> burst at every press for thirty turns and lost no health. **Tried.** Two answers, each from that board with the
> reference player for thirty turns, and on ordinary fights (the eight fights of the pack on Hard, dev seeds):
> - *Hits harder* (built): the fight ends on the fifth turn, lost, after six bursts. A deck that cannot cage loses.
> - *Holds harder* (each burst adds a point to the push of what it lets out, the thing harder to hold, 2.1): no end in
>   thirty turns. The push was already past every hand, so it changed nothing there.
> - On ordinary fights the reference player (48 fights) and the greedy player (120) burst no time, so neither answer
>   touched them. The player who plays every card (64 fights) won 5 under each; with no answer 2 fights ran past sixty
>   turns (740 turns in all), with hits harder none did (254 turns).
>
> The leaf prices the next burst's riled hit by the bursts so far (pen/value.ts), and the burst note, the rule `burst`
> and Riled's note say it. It is never a turn limit, a cap, or a control that skips the fight.

> **As built (T7 r4; LN152 to LN156, the owner's soft lock).** The fork `burst` moves from `stays` to `half`, and Duck
> calms everything past its nerve back down to it (the pen's card event `calm`). **Why.** In The Tenant (Hard, seed
> 3919102971) the owner put up 8 bars and frightened the Hall Moth 3 past its nerve; under stays it kept that Fright
> through the burst, ran back in at every press, and every Loud bars card frightened it more: it pushed 9, 10, 11 and
> 16 against hands of 8 bars. T5 r1 read the fork on a player that over-frightens in 0.14% of fights; a person does it
> on turn one, because the card that builds the pen frightens. **Tried** (the fight rebuilt from the owner's keys; a
> player that plays every Loud card it holds and then plays as the reference player, which is what a first-time person
> does): under stays it lost the Tenant with 68 health gone, 5 bursts, each a thing back in from Fright already landed;
> under `spent` (a burst spends only the panic, the thing back at its nerve) it lost it with 8 such bursts; under half
> it won with 5 health gone and no burst from Fright already landed. On Cell Nine (seed 1001515) and the Barricade
> (1000703) only half had no such burst. With Duck's calm as well that player won the Tenant (one burst, 1 health), Cell
> Nine with the run's deck, and the Barricade with the Hard starter. `pnpm sim:ends --hard`, 40 dev seeds: no fight that
> cannot end under any of the three arms; the Counting Man is slow under all three. The forecast says what a burst
> leaves: the bars at none, and what gets out back down to half its nerve.

### 2.5 The things' turn

Loose things act on the intents they showed. Things behind a held door lose their move. Then each held thing rattles:
the bars lose its class's rattle, and **a day is chalked on the door for each bar it takes**.

A burst is judged only at the press. Bars rattled below what the pen must hold leave the player one turn to put more
up, or to shut.

### 2.6 The next turn's start

Every loose thing takes one Fright for each thing in the pen. They can see who is in it. This is the fight's own
snowball (L133): once one is in, the rest follow faster, for as long as the bars last.

### 2.7 The end of a fight

The fight is won when the last thing is shut in. A held thing is not caught: the room is not clear while anything
stands in the pen. The fight is lost when the Beast's health is gone, and health carries from fight to fight. There is
no second way through (`secondWay` is false).

### 2.8 What the player reads at a glance (L74)

On each thing: its nerve bar with Fright filling it in his chalk and running past the end when it panics, its class
mark with what it will push with (its strain, and its panic beside it), its intent as a symbol and a number, a tick
when it will run at the press. On the pen: its bars over the push inside, the days on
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
A scaler is in bold. "Days" on a card are chalked only while someone is behind the door (section 4.1). Round 3 changed
six numbers (section 25): the three plain finds are smaller, Read Me the Rules is quiet, A Week Goes By guards him,
Day One Hundred reads the whole count and Crowd Barrier twice his Hype. The cards of a held door are pool cards and
no route (7.4).

> **As built (T5).** The pack differs from this table in eight numbers: Found You! 12, Steel Bars 13 and Take Cover 12
> (T5 r1, F10: round 3's quarter cut given back, as no reading showed what it bought; LN37), Never Seen Anything Like
> It 6 a status (T5 r1, F11: at 4 it frightened a Shaken thing less than Surprise! for the same Loud), I Bet I
> Can bars 8 at Loud 4 (T5 r2, R6), A Prize Nobody Asked For 8, Wait For It 4 Hype and Crowd Barrier three times his
> Hype (T5 r4, LN42: section 7.1's note). The pack's numbers are `yard/games/beast/mechanics/pen/cards.ts`; A3 writes
> the pool from them.


| Group | Card | Format | What it does | Loud |
|---|---|---|---|---|
| Plain | Found You! | hide and seek | Frighten one thing 9; it finds a hider | 2 |
| Plain | Steel Bars | the cheap against the dear | Bars 10 | 2 |
| Plain | Take Cover | | Block 9 | quiet |
| Plain | Read Me the Rules | the rules, read to camera | Draw 2 | quiet |
| Plain | Lights Out | hide and seek at scale | nothing but the noise | 5 |
| Plain | Hold the Door | last to leave | Bars 5; nothing rattles this turn | quiet |
| The pot | A Prize Nobody Asked For | a prize nobody asked for | The pot +5 | 1 |
| The pot | **Raise the Stakes** (scaler) | the prize doubled | Double the pot | 1 |
| The pot | **You Haven't Heard the Prize!** (scaler) | the host's interruption | Frighten one thing by 2 and by the pot; the pot is not spent | 1 |
| The hundred days | A Week Goes By | "seven days later" | Bars 2, Block 4; days +7 while someone is behind the door | quiet |
| The hundred days | Tally | counting very high | Draw 1; days +2 while someone is behind the door | quiet |
| The hundred days | **Jump Cut** (scaler) | days gone in one cut | Double the days on the door, while someone is behind it | 1 |
| The hundred days | **Day One Hundred** (scaler) | a hundred days in a box | Frighten every loose thing by the days on the door | quiet |
| Hype | Turn It Up | the host getting louder | Hype +3 | 1 |
| Hype | Hype Man | the friend who shouts | Hype +5 | 3 |
| Hype | Wait For It | the pause before the reveal | Hype +2, Block 4 | quiet |
| Hype | **Megaphone** (scaler; used up) | the host who cannot be quiet | For the rest of the fight, each card he aims at a thing frightens it by his Hype as well | 1 |
| Hype | **The Unboxing** (scaler) | the reveal | Frighten one thing 3 for each Hype | 1 |
| Hype | **Crowd Barrier** (scaler) | the crowd at the rope | Bars equal to twice his Hype | 1 |
| A held door | **Everybody Back In** (scaler; used up) | his own shout | For the rest of the fight, each thing that runs in frightens every loose thing by 2 for each thing in the pen | 1 |
| A held door | **Squeeze In** (scaler) | how many fit in one cell | Bars 5 for each thing in the pen | 1 |
| A held door | Head Count | counting very high | Draw a card for each thing in the pen, at most 3 | quiet |
| A held door | Room for One More | one more contestant | Bars 5, frighten one thing 4 | 1 |
| Variety | Mixed Company | ages in a row | Bars 6 for each different kind in the pen | 1 |
| Variety | Never Seen Anything Like It | the variety prize | Frighten one thing 4 for each different status on it | 1 |
| Dares | Last to Leave | last to leave wins | Bars 10. A dare: the door shuts on one by the end of my next turn | quiet |
| Dares | I Bet I Can | "I bet I can" | Bars 8. A dare: the door shuts on two by the end of my next turn (T5 r2: it was noise alone at Loud 6) | 4 |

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
- **In the simulation** (round 3's rules and decks) the days deck's lock went off in 24 (23) of 320 fights
  for the searching player at Act 1's sizes, 23 (22) of them on a pen the bars could not have held; in
  120 (125) at Act 2's sizes and 193 (201) at Act 3's, every one but 1 (0) past the bars. Round 2's lock went off in 38, 65 and 61; round 1's,
  fed on an empty pen, in 90 at Act 1's sizes.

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
- **In the simulation** of round 2 the days deck won as often either way (the searching player at that round's Act
  2: 98.8% and 36 bosses of 40 as given, 99.1% and 38 in the variant; 14.4), so either is buildable. It was not
  run again in round 3.

As given, the count runs toward the player's win and never against him, and he raises it himself. That is the case
for reading it as no timer. The variant is kept so that the owner decides.

## 5. The risk module: dares

The challenge video's own bet. A dare is the risk resource (L62, B1.4).

- **A dare card** is a strong card with a bet on it. Last to Leave puts up ten quiet bars and bets that the door shuts
  on one thing by the end of his next turn. I Bet I Can puts up eight bars, frightens the whole room by four and bets
  on two (T5 r2: at Loud 6 with no bars its noise landed on things at their nerve as panic, and it read below a dead
  card). Each card names its own bet.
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
| **Trophies** | relics | hard rooms, store rooms, boss rooms | change what feeds a route's count, lift a limit of the pen, or lean into dares (section 7.3) |
| **The block** | cells, each with its head count and the days it went down with | a fight's close (`run.close`) | pays prize money by the square of a cell's head count, which Nan turns into cards and trophies. The days on a cell's door are its record and pay nothing (round 3, L76) |

**The multiplication, worked.** A guard shut in on turn 1 leaves 5 days on the next door, by the *Tally Stick*
(each thing shut in leaves days by its class). Two moths run in on turn 2 and the door is held. On turn 3, with
them behind it, a raised A Week Goes By and a Tally chalk 12 more, 17, and a Jump Cut makes it 34; the moths
rattle 2 bars away: 36. On turn 4 the other Week and the other Jump Cut: 86, and the rattle: 88. On turn 5 the
raised Week and the Tally come round again: a hundred. The door now locks on whatever runs in: the Counting Man,
whose strain and panic no bars in the deck would hold, walks into the moths' pen, and a cell of three pays nine. Each step is
a different system: the deck gave the cards, Ruth the face, a trophy the guard's days, and the block the money for
the second Jump Cut.

Counts inside one fight (the pot, the days, Hype, things in the pen) are what the routes read. They are not growth
systems of the run, and the plan does not list them as such (judge-rows on draft-3).

## 7. Archetypes and their routes (L25, LN13, P1)

### 7.1 The three routes, and what a route gives that plain cards do not (round 3)

**What keeps quiet scarce for a deck that has grown** is panic (2.1): Fright past a thing's nerve is strain. In
round 2 a card's noise was a price only for a deck short of bars, and a deck of plain finds was not short. Now
every card played at a thing that has reached its nerve, and every Loud number after it, is paid in bars at the
press, by any deck. The careful player lands each thing at its nerve and keeps the rest of his hand; the player who
plays every card bursts his own pen (7.2).

**What a route gives that plain cards do not** is a count that the fight keeps, and that meets nerve or strain
past the noise. A plain card frightens or builds by its own number, once, and is loud. A route's count is raised
by its adders, read by its scalers, and carried from turn to turn, and each route's count gets round panic in its
own way:

| Route | The scalers, and the count they read | What the player arranges | What it gives that plain cards do not | Its own cost (P1) |
|---|---|---|---|---|
| **The pot** ("Wait! You haven't heard the prize!", story 5.5) | Raise the Stakes doubles **the pot**; You Haven't Heard the Prize! frightens one thing by 2 and the pot. At the press the pot is offered nearest first, and a thing it covers runs in and takes its share | prize adders (A Prize Nobody Asked For) before the doublers, and the prize built again after it is taken | **A thing that comes for the prize comes below its nerve, so it never panics, and what it took it does not push with** (2.4): a pot as big as a thing's strain pens it with no bars | it brings in whatever it covers, nearest first, never the one he wants, and the prize is gone with it; a thing only part paid still pushes with the rest. It is the deck that bursts most (28 (40) bursts in Act 2's 320 fights, 60 (65) in Act 3's) |
| **The hundred days** | Jump Cut doubles **the days on the door**; Day One Hundred frightens every loose thing by them; at a hundred the door locks | a door held with someone behind it, then the adder (A Week Goes By, which guards him while he waits) and the doublers while they are there: a day passes for somebody (4.1) | **The lock holds whatever the push**, panic and all, and Day One Hundred turns the count into Fright with no Loud number | the door must be held, so its bars are rattled and nothing in it is caught until it shuts; before the lock Day One Hundred panics whatever it sends in. It loses the most health in a won fight (12.6 (12.1) at Act 2's size, 26.8 (27.5) at Act 3's) |
| **Hype** | Megaphone: each card he aims at a thing frightens it by **his Hype** as well; The Unboxing frightens one thing 3 for each Hype; Crowd Barrier puts up bars equal to twice it | a quiet builder (Wait For It, which guards him too) and the loud ones (Turn It Up, Hype Man), then one card aimed at the thing that should run, with Crowd Barrier first | **One aimed card does a turn's Fright for one Loud number, and the same count is bars**: the panic a big scare makes is met by the Hype that made it | Megaphone cannot be turned off: every aimed card overshoots a small thing, and the bars for that come a card later. On a boss it wins fewest of the three (22 (14) of 40 at Act 3's size) |

Each breaks the game a little when arranged. The pot makes a boss walk into no bars at all. The hundred days make
a door that nothing gets out of. Hype makes one Surprise! empty a Keter's nerve and the next card hold it.

None grows with turns passing. None pays for being played last behind whatever is in hand: each reads a count only
its own partners raise (LN13).

> **As built (T5 r4; LN42).** The pack's routes read in its own fights (the reference player, Hard, the eight fights
> from full health, dev seeds), each beside the strongest plain deck a strong player builds of its size and beside its
> own deck with its scalers swapped for plain finds, not beside section 7.2's plain deck. The strongest plain deck of
> seventeen is a quiet Block deck: Found You!, Steel Bars, four Take Cover and Hold the Door. At Act 2's size it loses
> 4.34 health a fight (a loss counted 70) and beats the boss 19 times of 20; at Act 3's size it beats the boss 4 times
> of 12; with its finds twice it loses 0.11 a fight at Act 3's size. Section 7.2's numbers are `sim.py`'s, and the
> pack's routes did not meet them: before this round no route deck a strong player builds came level with the
> strongest plain decks anywhere (the run's results/T5/r4/p0/looker-rules.md, finding 1).
>
> - **Hype** gives the boss at the height. Its count came 2 a Wait For It, so its scalers read 4 to 6 as they were
>   played and did what one plain find does; the bars were short, not the Fright (The Unboxing at 4 a Hype read no
>   better). Wait For It now gives 4 Hype and Crowd Barrier three times his Hype. Crowd Barrier, The Unboxing, two Wait
>   For It and three Take Cover lose 4.09 a fight at Act 2's size and beat every boss; at Act 3's size with seventeen
>   cards they beat the boss 9 times of 12. With the two scalers swapped for Steel Bars and Found You!, 9.07 and 0 of 12.
> - **The pot** gives the boss at Act 3's size and the fastest fights, but loses more health than the quiet Block deck.
>   Two prizes and a doubling made 20, short of a fresh moth's gap at Act 2's size, so the pot lured only things near
>   their nerve and was spent on them at every press. A Prize Nobody Asked For now puts 8 in the pot. Raise the Stakes,
>   You Haven't Heard the Prize!, two prizes, Steel Bars and two Take Cover lose 6.26 a fight at Act 2's size in 3.7
>   turns; with the two scalers swapped for Found You! and Steel Bars 7.97, and on the confirm seeds 7.78 against 7.36,
>   so at that size the scalers' worth is within the noise. At Act 3's size with seventeen cards the pot's decks beat
>   the boss 5 and 7 times of 12 (6 on the confirm seeds), the unscaled deck none.
> - **The hundred days** give nothing a plain deck does not, and no number tried changes it (open). The count rises
>   only behind a held door, and in a fight of two or three things the first is held halfway through: its scalers are
>   dead slots in six of the eight fights (Night Guards: 9 days chalked by the fight's end). Its best deck loses 11.23 a
>   fight at Act 2's size. Tried: A Week Goes By at 10 and 14 days, at Block 6, Day One Hundred never past a thing's
>   nerve and at twice the days, Jump Cut tripling, each alone and together (best 11.24 on its deck of two Steel Bars
>   from 14.90). Only day cards chalking on any pen moved it far (14.90 to 10.54), which is promise 9's rule reversed.
>
> So this section's line "each breaks the game a little when arranged" holds for Hype, holds for the pot at the boss,
> and does not hold for the hundred days.

### 7.2 What the simulation read (sections 14.3 and 14.8)

**In fights, beside a plain deck of its own size** (round 3; the referee's finding 1, LN32). A route's deck of
seventeen is the plain deck of seventeen with five of its seven finds swapped for the route's five: three scalers
and two adders, with Steel Bars and Take Cover kept. The plain deck is the starter and Surprise!, Put Up Bars,
Duck, Lean on It, Found You!, Steel Bars and Take Cover. So the two decks differ by what five slots hold. The
eight fights at each act's size, each from full health, 320 fights and 40 bosses a deck; acts are the seven fights
in order with health carried. Dev seeds, confirm in brackets.

**At Act 2's size** (nerve and strain three times Act 1's, hits a quarter harder):

| Deck | Fights won | Bosses, of 40 | Hard fights, of 80 | Health lost in a won fight | Turns to win | Acts cleared, of 20 | Plays everything: fights won | With a better aim | Greedy |
|---|---|---|---|---|---|---|---|---|---|
| The starter | 45% (47.2%) | 0 (0) | 10 (11) | 44.2 (43.8) | 12.1 (11.4) | 0 (0) | 0.3% (0%) | 0.3% (0%) | 34.7% (36.6%) |
| Plain, 17 | 95.9% (95.3%) | 27 (25) | 80 (80) | 6.9 (7.3) | 6.8 (6.3) | 14 (15) | 5.9% (6.6%) | 11.3% (11.6%) | 95.9% (95.9%) |
| The pot | 99.7% (99.7%) | 39 (39) | 80 (80) | 7.8 (9.5) | 3.7 (4) | 19 (18) | 10% (13.4%) | 10.6% (14.1%) | 72.2% (73.1%) |
| The hundred days | 99.7% (100%) | 39 (40) | 80 (80) | 12.6 (12.1) | 5.8 (5.8) | 15 (19) | 24.7% (31.6%) | 36.6% (40.3%) | 93.1% (92.2%) |
| Hype | 99.1% (99.4%) | 37 (38) | 80 (80) | 9.2 (10.3) | 6.5 (6.8) | 16 (16) | 4.4% (8.1%) | 5% (9.1%) | 98.8% (97.2%) |

**At Act 3's size** (four times, hits half again), with the same decks of seventeen, an act behind:

| Deck | Fights won | Bosses, of 40 | Hard fights, of 80 | Health lost in a won fight | Turns to win | Acts cleared, of 20 | Plays everything: fights won | With a better aim | Greedy |
|---|---|---|---|---|---|---|---|---|---|
| The starter | 6.6% (9.1%) | 0 (0) | 1 (7) | 54.6 (55.1) | 10.1 (10.3) | 0 (0) | 0% (0%) | 0% (0%) | 5% (6.9%) |
| Plain, 17 | 91.6% (89.7%) | 13 (7) | 80 (80) | 17.1 (17.2) | 8.8 (8.4) | 0 (0) | 2.8% (1.9%) | 2.8% (2.8%) | 79.4% (81.9%) |
| The pot | 97.2% (97.5%) | 31 (32) | 80 (80) | 18.3 (20.2) | 4.8 (5) | 0 (0) | 9.1% (7.8%) | 10.3% (9.1%) | 34.7% (42.2%) |
| The hundred days | 99.1% (98.1%) | 39 (38) | 79 (77) | 26.8 (27.5) | 7 (6.9) | 0 (0) | 27.2% (30.9%) | 29.7% (34.4%) | 80.3% (82.8%) |
| Hype | 94.4% (91.6%) | 22 (14) | 80 (79) | 18 (17.9) | 6.7 (6.8) | 0 (0) | 1.3% (1.6%) | 3.4% (5%) | 88.1% (89.1%) |

- **Each route deck beats the plain deck of its size**, on fights and on bosses, at both sizes. At Act 2's size
  the plain deck clears 14 (15) acts of 20 with health carried and the three route decks 19 (18), 15 (19) and
  16 (16). In round 2 a plain deck of seventeen won every fight and every boss at both of that round's sizes and
  each route deck fewer (section 25).
- **The player who plays every card loses with every deck.** Aiming each card at the thing nearest its nerve, or
  at the nearest that has not reached it, that player wins from 0% to 40.3% of Act 2's fights and from
  0% to 34.4% of Act 3's, and clears 0 acts of the 800 played. The days deck is the kindest to
  that player, since the lock forgives a panic; the search wins nearly every fight with it. In round 2 that
  player won 99.1% of Act 2's fights with the plain deck.
- **What each route costs shows as health and as bosses.** The days lose the most health in a won fight and win the
  most bosses at Act 3's size; the pot is the fastest (3.7 (4) turns to win at Act 2's size, where the
  plain deck takes 6.8 (6.3)); Hype is the nearest to plain at Act 3's size.
- **A one-ply player does well with the plain deck and badly with the pot** (95.9% (95.9%) against 72.2% (73.1%)
  of Act 2's fights): plain cards ask for no arranging.
- **The gate's queue of six** is beyond every deck of seventeen at these sizes: at Act 2's size the pot deck wins
  2 (1) of 40, Hype 1 (0), the rest none. Round 2's pot deck won 30 of 40 against
  things half the size. A4 sizes the queue.

**A deck that keeps finding** (open, said plainly). With seven more plain finds the hand is twelve cards. Decks
of twenty-four at Act 3's size, the plain finds twice against the same with five swapped for a route's:

| Deck of 24 | Fights won | Bosses, of 40 | Health lost in a won fight | Turns to win | Plays everything: fights won |
|---|---|---|---|---|---|
| Plain, 24 | 99.7% (100%) | 39 (40) | 2.9 (2.8) | 5.5 (5.3) | 14.1% (14.4%) |
| The pot, 24 | 100% (100%) | 40 (40) | 3.2 (3.2) | 3.4 (3.6) | 14.7% (16.3%) |
| The hundred days, 24 | 100% (100%) | 40 (40) | 5.2 (4.3) | 5.3 (5.3) | 45.3% (46.9%) |
| Hype, 24 | 100% (100%) | 40 (40) | 4.1 (3.8) | 6.4 (6.5) | 5.9% (5.3%) |

At twenty-four cards every deck wins nearly every fight of Act 3 as drafted, the plain deck among them. Size is
still most of a deck's power under this hand (round 2's referee, reading 10), and the sizes of 10.5 are short for
a deck that keeps finding. Panic still binds there, most weakly on the days, whose lock forgives it: the
careless player wins 14.1% (14.4%) with the plain deck and 45.3% (46.9%) with the days deck.
Two rules that read a grown hand were tried and neither parts these decks (14.4): the din (every Loud past five
in a turn makes each loose thing hit a tenth harder; plain 100%, the routes 99.4% to 100%) and
noise that reaches the things behind a held door (plain 100%, the routes 99.7% to 100%). So it is left to
the sizes: A4 and A6 size Act 3 for the deck Act 2 leaves, fork 3's second axis measures it, and the hand stays
the owner's to overrule (`hand: "five"`).

**In the measure's shape: the long room.** Each route was read alone (the starter and its scalers), with plain
cards, with its partners (its deck of seventeen), among four cards drawn at random from the pool, and its partners
without it. The reading is a deck's work a turn over the late window against the starter's over the early window
(`routes.windows`), with every thing's nerve and the Beast's health raised by `routes.stress`, compared with
`routes.line`. All three are read from `yard/harness/targets.ts`.

| Route | Alone | With plain cards | With partners | Among random cards | Partners without the scalers | Against `routes.line` |
|---|---|---|---|---|---|---|
| The pot | 1.3 [1.27, 1.33] | 1.84 [1.81, 1.87] | **3.81 [3.55, 4.08]** | 1.64 [1.59, 1.69] | 1.71 [1.67, 1.75] | clears with partners only |
| Hype | 1.17 [1.15, 1.2] | 1.7 [1.67, 1.74] | **3.53 [3.42, 3.65]** | 2.17 [1.94, 2.41] | 1.43 [1.39, 1.46] | clears with partners only |
| The hundred days | 1.19 [1.15, 1.22] | 1.72 [1.68, 1.76] | 1.34 [1.3, 1.36] | 1.51 [1.46, 1.57] | 1.42 [1.39, 1.45] | not read here: nothing is held in the long room |

Dev seeds, 40 runs an arm, 90% intervals. The starter's own reading is 1.01 [0.99, 1.03], and the plain deck of
seventeen's 1.72 [1.67, 1.75]. The confirm seeds agree: 4.04, 3.56 and 1.35 with partners.

- **A deck's size is in every reading**, as in round 2: the plain deck of seventeen reads 1.72 with no route in
  it. Against that deck the pot reads 2.22 with its partners and Hype 2.05; every other arm between
  0.68 and 1.27. Ask `T3-routes-size` carries this to the harness.
- **The long room reads nerve and cannot read a held door.** Its player shuts every thing as it comes. The days
  deck played 365 Jump Cuts there and chalked no day. That route is read in fights alone, until the harness's
  measure reads a held door (`T3-routes-shape`, open).
- **A long room that holds a crowd** (eight moths and chairs, kept full) reads the same way: the pot 2.53 [2.44, 2.63],
  Hype 2.6 [2.49, 2.71], the days 1.45.

**The route list is settled on these readings: three routes.** Each beats a plain deck of its size in fights at
both sizes. Two clear the line in the measure's shape with their partners and read under it alone, among random
cards and without their scalers (the pot, Hype); `routes.count` asks for more than one. The plan counts three
archetypes, and Nan's three things are one for each (7.3).

The limits of the fights' reading: fixed decks, the simulation's own player and prices, no page or trophy, and a
multiplier that is not an act's content.

### 7.3 Trophies (L21, B1.4, L28)

> **As built (T4).** Indoor Voice's price is the press's first step: as a turn in which he played a card ends, every
> loose thing takes one Fright (`PenTuning.indoorLast`), his last card's extra noise, before anything runs. A turn of
> one card is quiet, then one louder. The screen's forecast runs the same step (`PressRules.louder`).

**Trophies that lift a limit of the pen, each keeping a price** (L21), so a player can go all in:

- *The One with the High Ceiling* ("I brought the one with the high ceiling", story 5.5): the pen never bursts; what
  the bars cannot hold rattles twice as hard instead. A pen short of its strain still cannot be shut: the door
  shuts only on what the bars hold. When the rattle has taken the last bar, everything in it walks out at its
  nerve, neither angry nor calmer. So the trophy turns a burst into a leak with a turn or two to mend it, and bars
  matter as much as before (round 2; the referee's finding 9).

  > **As built (T5 r2).** A pen short of its push under the trophy holds nobody: what is in it stays in, rattles twice
  > as hard and keeps its moves (event `short`), and a short pen with no bar left walks out at the rattle though the
  > rattle took none. Held, a short pen cost every thing in it every move with no bars up, so the Counting Man never
  > acted and bars stopped mattering (T5 r2, looker-rules finding 1).
  >
  > **As built (T7 r5).** What walks out is let out as a burst lets things out (`PenTuning.burst`, `half`): its panic
  > gone and its Fright back down to half its nerve, not riled. With its Fright kept, a thing past its nerve ran back in
  > at the next press, the relapse LN156 took off the burst: the Loud-first player with the Hard starter and the
  > trophy, every fight of the pack on 21 seeds, read 1,355 relapses in 525 fights before, and none after.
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

### 7.4 The cards of a held door, struck as a route again (round 3)

Round 1 struck the full-house cards as a route on the long room's reading, and round 2 put them back on fights
read beside the starter. Read beside a plain deck of their own size they are under it at every size and with
every number tried: in round 3's probes they won 20 to 87% of fights where the plain deck beside them won 88 to
100%, with Squeeze In as written, with bars by the strain held, and with a chain by nerve. Their count is the heads in the pen, and a boss keeps company
of two: the count that pens a crowd does little where the game is hardest. So Squeeze In, Everybody Back In, Head
Count and Room for One More stay in the pool as cards that pay for holding a door, for any deck, and are no
route. A3 may build a route on them when a count is found that reads a crowd and a boss alike.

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

**What rides Fright over time** (L122; round 3, the referee's finding 5). Jitters is Fright with no Loud number: it
lands at the thing's own turn and frightens nothing else. Under panic (2.1) that is what a held door wants, since
every loud card played while he waits pushes the next thing in harder. So Jitters is the hundred days' partner: the
deck that holds a door and plays quiet day cards lets Jitters walk the next thing in, and Day One Hundred finishes
it. Jumpy (*Boo!*) feeds the same deck and Hype's, where one aimed card does a turn's work. It stops at nothing, so
a thing with Jitters runs in at its own time, panic and all: the player places that risk. It is one status and two
pool cards for A3 to name; none is in the simulation (14.7).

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

Act 1's Hard fight *A Thousand Eyes*, as the simulation's searching player plays it on round 3's rules
(`synthesis/example-eyes.txt`; `python3 sim.py --example eyes --seed 4 --deck "Last to Leave"`).
The Beast has 70 health and the starter with one find, Last to Leave: eleven cards, so hands of six and five.

| | Nerve | Strain, class | Intents, in turn |
|---|---|---|---|
| The thing with a thousand eyes | 29 | 18, Keter (rattles 4) | hits 10, hits 6, hits 14 |
| A hall moth | 8 | 6, Safe (rattles 1) | hits 5, hits 7 |

**Turn 1.** Hand: Last to Leave, Surprise! ×3, Put Up Bars, Lean on It. Shown: the eyes will hit 10, the moth 5.

- Surprise! on the moth (6 of 8, with its own noise), two Surprise! on the eyes (their noise takes the moth to 8,
  its nerve), Last to Leave (ten quiet bars, and a dare: the door shuts on one by the end of next turn, forfeit
  7), Lean on It (Block 5, bars 12), Put Up Bars (bars 18). All six cards.
- The door: **held**. Put Up Bars was played last, and its noise took the moth one past its nerve: it runs in at 9
  of 8 and pushes with 7, its strain and a point of panic. The pen holds it: 18 bars. It loses its move.
- The eyes hit 10 into Block 5: health 65. The moth rattles one bar away: bars 17, and day one is chalked on the door.

Why hold: shut now and the 18 bars go down the stair with one moth. Held, the moth frightens the eyes a point a turn
and costs a bar a turn.

**Turn 2.** The eyes take 1 for the moth in the pen: 15 of 29. Hand, the rest of the deck: Lean on It, Surprise!,
Duck, Put Up Bars, Hello, Everybody!.

- Surprise! on the eyes (21), Lean on It, Hello, Everybody! (25), Put Up Bars (bars 25, the eyes at 26).
- **Duck stays in his hand.** The eyes are past half their nerve, so their 6 lands as 4, and the Block already up
  covers it.
- The door: **shut**. The dare comes due this turn, and it asks for a shut door. The moth is caught, the dare is won
  and pays its prize, and 25 bars go down the stair with a cell of one.
- The eyes hit 4 into Block 5: health 65.

**Turn 3.** The pen is empty, so nothing frightens the eyes: 26 of 29, three from running. Hand: Surprise! ×3,
Hello, Everybody!, Lean on It ×2. Shown: the eyes will hit 14.

- Lean on It twice (Block 10, bars 4).
- **Three Surprise! and Hello, Everybody! stay in his hand: four cards of six.** Any one of them sends the eyes in:
  a Surprise! would put them at 32, three past their nerve, pushing with 21 against 4 bars. A burst: the bars gone,
  the eyes back at half their nerve, and their hit half again as hard.
- The door: held, on an empty pen. The eyes are Shaken and their 14 lands as 10, into Block 10: health 65.

**Turn 4.** The eyes are at 26 of 29. Hand: Put Up Bars ×2, Surprise!, Duck, Last to Leave.

- **The order is the turn.** Put Up Bars twice first: bars 16, and their noise takes the eyes to 28, one under their
  nerve. Then Last to Leave, which is quiet: bars 26, and its dare. Only then Surprise! on the eyes: 34 of 29.
- The door: **shut**. The eyes run in five past their nerve and push with 23: their strain of 18 and five of
  panic. The pen holds with 26, the door shuts, the room is clear, and the dare is won as it clears.
- Had he scared them first, the two Put Up Bars would have been two more points of panic for twelve bars; had he
  played a second scare, the pen would have burst.

Won on turn 4 at 65 of 70, two cells of one, two dares won. What each turn asked: on turn 1, shut the moth or hold it;
on turn 2, whether the dare's prize is worth 25 bars; on turn 3, which cards not to play; on turn 4, the order,
and what the last scare costs in bars. He kept a card back on three turns of four with every card free.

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
| A trophy | Hard rooms, store rooms, boss rooms. Nothing is paid for the days on a door or for a turn passing (round 3, L76) |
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
  every fourth turn that Block must meet. Caught by bars built over several turns, by the lock, by a prize it walks
  in for, or by Hype turned into bars.
  > **As built (T5 r3; LN74).** He acts from his first turn and counts on after every move (Counted, a hit bonus that
  > never comes off): moves 14, 17, 8 twice and 13, counting 2 a move. At 3 a move (T5 r2) his count, which grows with
  > the square of a fight's length, left him unbeaten by every deck of seventeen at Act 2's size; at 2 the starter
  > and three plain finds beat him at Act 1's size 19 times in 20, losing about 16 health, the starter alone 2 in 5,
  > and decks of seventeen at Act 2's size 1 in 4 (plain) to 4 in 5 (days). `yard/games/beast/content/things.ts`.
- **The Director** (Safe). She is not afraid of him: her nerve is the highest in the game for her class, and her
  guards cut bars. The book's rule holds her once her guards are in.
- **The Porter.** He has no nerve and is never frightened. His move *After you* opens the pen (an enemy's word to the
  pen: a burst), and the hard rooms left behind come in through the gate (story 6.2). He goes through last: when
  nothing else is loose and the Beast holds the door on an empty pen, he walks in, as his manners make him, and the
  next press shuts it. "The same two words put him in a cell at the end." Draft-3's card After You is the other way
  to build it (a card the story hands over at the gate); the held door needs no new card.

### 10.5 What grows from act to act (L123; round 3, the referee's finding 1)

In the mechanic's own numbers, as drafts for A4 and A6:

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A thing's nerve and its strain | as section 14.1 writes them | three times | four times |
| Strain against nerve | about two thirds, the same in every act (fork 3) | | |
| Its hits | as written | a quarter harder | half again |
| Heads in a room | two or three | three or four | four to six; the gate's queue adds one for each Hard room walked past (10.6) |
| The class mix | Safe and Euclid, with a Keter in a hard room and the boss | a Keter in most rooms: the rattle bites | Keter is the rule, and the old things' low nerve for their class (2.1) |
| The Beast's health | 70 | 70 | 70 |

**Round 3 moved every number of this table but his health.** Round 2 drafted Act 2 at half again and Act 3 at
twice, and a plain deck of seventeen won every fight at both. With a hand of half the deck a deck of seventeen
plays nine cards a turn where the starter plays five, and each plain find is worth half again a starter card, so
its work a cycle is over twice the starter's: things must be about three times Act 1's before that deck is
short. Act 1's own things are 0.85 of round 2's, since panic bites small things hardest: a scare of five is most
of a moth's nerve, and with round 2's sizes the starter cleared 11 acts of 20 under panic where it clears
18 (17) now.

Nerve and strain grow together, and panic binds at every size. Hits grow by less, because his health does not
grow: at twice the hits a deck with the starter's Block is dead in three turns, whatever it catches (round 3's
probes).

**The number the player's growth must meet is bars a cycle against what stands behind one door.** In a cycle the
starter puts up 16 bars and lands 30 Fright on one thing (20 aimed, 10 of noise). Act 1's boss strains at 38 with
a nerve of 68, Act 2's at 114 and 204, Act 3's at 152 and 272. The Fright comes with any cards at all, since every
card is loud, and too much of it is panic. The bars do not come by themselves: a deck entering an act needs its
bars a cycle grown as the act's strain has, or a route that gets round strain another way: a prize the thing does
not push with, the lock, or Hype turned into bars.

**What the simulation shows of it** (14.8; dev seeds, confirm in brackets). Against Act 2's things the starter
wins 45% (47.2%) of fights and no boss; the plain deck of seventeen 95.9% (95.3%) of fights and 27 (25) bosses of 40; each route deck
more (the pot 99.7% (99.7%) and 39 (39); the days 99.7% (100%) and 39 (40); Hype 99.1% (99.4%) and 37 (38)). Against Act 3's things, an act behind, the same decks win 91.6% (89.7%) and 13 (7),
97.2% (97.5%) and 31 (32), 99.1% (98.1%) and 39 (38) and 94.4% (91.6%) and 22 (14), and none clears an act with health carried: Act 2 must grow a deck again.

**What is short** (open). A plain deck that Act 2 has grown to twenty-four cards wins 99.7% (100%) of Act 3's
fights as drafted, and each route deck as many (7.2). A4 and A6 size Act 3 for the deck Act 2 leaves, and fork 3's
second axis measures it.

**Fork 3 has a second axis** for a thing's size (section 15): the strain against nerve, and the size of both.

### 10.6 The run on the Site's plan (LN21, LN22; round 2, the referee's finding 3; round 3, LN33 and finding 4)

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
| `fight` | Fight | a `fight` of tier `normal` from the act's pool, dealt as he enters (`dealt: "entered"`), each piece no lower than its own row (`caseRows`) and a follow-up only after its first piece (`follows`) | 10 | any row from the story's 2 |
| `hard` | Hard fight | a `fight` of tier `elite` with its own pool, the act's three hard pieces, dealt as the plan is made; walked past, it sets its flag (below) | 16 | the story's rows 7 to 9 (round 3, LN33); never two in a row |
| `unknown` | Unknown | a `fight` of tier `normal` with its own pool, the act's Unknown rooms (nobody to fight, mostly; one optional step), dealt as he enters; `hidden: true`, so the plan shows a question mark there until it is reached, and the map's check counts it | 5 | any row from the story's 2 |
| `stores` | Stores | a prize with no fight: `does: "prize"` with one trophy, taken or left (the map has it since `T2-plan-settled` was answered) | 2 | the story's rows 4, 5 and 7 to 9; never two in a row |
| `rest` and `page` | Rest; Read | he sleeps, or Ruth reads a card its page: one or the other (story 6.4). The map's `rest` heals and its `study` raises a card, and no stop offers the choice of the two (ask `T3-map-rules`). Until one does: two kinds with **two words** on the plan (round 3, the referee's finding 4; LN22), `rest` ("Rest", `does: "rest"`) and `page` ("Read", `does: "study"`), both drawn as the bunk room, so the plan says which bunk room heals and which raises a card before he walks to it | 2 (`page` 1) | the story's rows 4, 5 and 7 to 9, and the whole Rest row; never two in a row |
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
- `from: { unknown: 1, hard: 6, rest: 3, page: 3, shop: 3, stores: 3 }` (the core's rows): no Rest, Shop or Stores
  room on the story's rows 2 and 3, for the story's reason: the player has no deck yet, and a rest is no use before
  anything is hurt. No Rest room stands below the story's row 4, so Ruth is back to read the first time he rests.
- **Hard rooms stand from the story's row 7** (`hard: 6`; round 3, LN33). The story's hard pieces stand no lower
  than its rows 6 and 7 (story 7.1), and its row 6 is the midpoint's own room. With Hard fights kept off rows 2 and
  3 alone, a hard room on row 4 or 5 held no piece that may stand there. Their weight is raised from 6 to 16, since
  they now share three rows and not five.
- `caseRows` gives every pool piece the lowest row the story writes for it (story 7.1 to 7.3, counted from 0:
  the story's row less one), and `follows` its follow-ups (*The Third Chair* after *Two Chairs*).
- `scenes`: the story's scenes by row, each played as he comes to that row whatever room he takes (*Shut Out* at
  the story's row 3, the midpoint's and the late scene's at 6 and 10; story 7.1 to 7.3 list them).
- `notTwice: ["hard", "rest", "page", "shop", "stores"]`. Fights and Unknown rooms may follow their own kind.

**What walking past does** (`passed`): each Hard fight's case is given its flag (`passed: { <case>: <flag> }`, three
an act), set when its row is left behind with another room taken. The front gate's fight in Act 3 and the Porter's
hold those things by `EnemySlot.ifFlag` (story 6.2), the plan draws a chalk arrow on the room, and the top bar
counts them. Nothing else walked past sets a flag. Only entering a room commits the path.

**What a seed's plan holds.** I made 300 plans with the core's own `makeMap` from these rules, on the lane's own
`run/map.ts` as merged (round 2 read a copy with one line changed; the core now draws a kind that stands only on
its spine row). The probe is in my scratch folder. None broke a promise of the maker or a rule of the spacing.

| On a plan, of 300 | Round 3 | Round 2 (hard rooms from the story's row 4) |
|---|---|---|
| Rooms | 32; 429 routes | 32; 429 |
| A route meets | 5.4 fights and the boss, the cold open and the middle room among them and 0.7 of them Hard; the last guard post; 1.9 Unknown rooms, 0.4 Stores, 0.6 Shops; a bunk room on the Rest row, and one before it on 56% of routes | 5.6 fights, 0.9 Hard; 1.8, 0.4, 0.6; 53% |
| Hard rooms marked | 2.6 a plan; three or more on 162 plans, none on none | 3.1; 215; 1 |
| A route round every Hard room | on 287 plans; a route through two of them on 152 | 291; 273 |
| A Shop on some route | on 291 plans; Stores on 255 | 281; 250 |
| Both kinds of bunk room on the Rest row | on all 300 | all 300 |
| The fewest forks between kinds on any route | 4 | 4 |

So a route is about as many fights as the simulation's act (six and the boss, 14.1). Every plan marks a Hard room,
most mark more than one route takes, and nearly every plan has a way round them: which to leave for the gate is
still a choice on almost every floor. With three rows to stand on, a route takes two Hard rooms at most, and a
plan marks three or more on a little over half the floors, where the story wants three on each: that is the least
count `T3-map-rules` still asks for.

**What the map cannot say yet**, each an ask and none worked round by hand in the core:

- **A Rest room with two choices** (`T3-map-rules`). Until then the two kinds above, under two words.
- **A least count of a kind on a plan** (`T3-map-rules`). The story marks three Hard rooms an act and wants a Shop
  reachable; the maker's weights give three or more Hard rooms on 162 plans of 300 and a Shop on 291.

Answered since round 2, and used above: a kind that stands only on its spine row; a prize stop; a scene on
reaching a row; a piece's lowest row, a follow-up after its first piece, and Fight and Unknown dealt as he enters
(`T2-plan-settled`, closed; the worked example is `yard/games/stub-map/content/plan.ts`).

**How the plan meets the mechanic.** A Hard fight pays a trophy among its reward (7.3) and its thing waits at the
gate if it is left: the plan is where a pen deck chooses between a crowd now and a crowd later. A Rest room's page raises a card's number, which a
doubler then doubles (6). Nan's hatch spends the block's prize money. The pen adds no stop of its own.

## 11. The contract with the engine (DESIGN 6.1; `docs/yard/harness/X4-contract.md`)

> **As built (T4).** The shapes are in `yard/games/beast/mechanics/types.ts` and the card kinds in
> `yard/games/beast/mechanics/pen/cards.ts`. Where this section and they differ, they hold:
>
> - **A scare and a Loud number are the pen's own events** (`{ op: "mech", id: "pen", ev: "scare" | "loud", n }`),
>   not `damage` operations (LN36). Core's damage stops at 0. The pen lowers a thing's nerve itself through core's
>   `loseHp`, so the routes measure still reads each point as health lost, and keeps what runs past the nerve as panic
>   (`PenState.past`). `pen.check` refuses a core `damage` on a card.
> - **`aimed` leads** every card aimed at a thing. The operations that need the target (`scare`, `frightByPot`,
>   `frightByHype`, `frightByStatuses`) carry `target: chosen` too, so they share the card's one target. `loud` is
>   always a card's last operation. Block and draw are core's.
> - **Hype and Hiding are pen state** (`PenState.hype`; a thing's `hides` or its case's list of hiders, and the pen's
>   `found`), not statuses. The probe's statuses are Shaken (`dealsLess`, core's `shakenBps` 7500) and Riled
>   (`hitBonus`, for one turn). The pack also states Grit, Exposed and Bleeding, which nothing applies, because the
>   search's leaf reads them (ask `T4-leaf-statuses`). `pen.check` refuses an over-time status that a card or a thing
>   puts on a thing.
> - **The trophies that change the press** (The One with the High Ceiling, The Old Padlock, the Tally Stick) reach it
>   as `PressRules`. Indoor Voice, the Biscuit Tin and the Bullhorn are read in the card words, and Mixed Bag at
>   `run.close`.
> - **Never Seen Anything Like It** reads `frightByStatuses`: n on its target for each different status on it.
> - **The Hall Monitor shuts and the guard cuts.** The Hall Monitor's heaviest move also shuts the door (`enemyOp`
>   `shut`), and the night guard's second move cuts 2 bars (`cut`). While the door is shut for the press and anyone
>   would be caught, the play control offers the shut alone (`endTurn.menu`), and the pen's line says the door shuts
>   on them whatever he chooses (`observe`'s `forcedShut` and `caughtAtPress`).
> - **The dare states `scales` too** (LN38): nothing, for every card. A bet is its own head count; what a dare card's
>   pen operations grow with is the pen's to state.
> - **Smaller.** `power` is two words, `megaphone` and `chain`. The press's events are `ran`, `lured`, `locked`,
>   `burst`, `shut`, `held`, `rattled`, `chalked` and `walked` (the High Ceiling's walk-out). `writes` also names the
>   hand. `endTurn.name` says "End turn: hold the door" and "End turn: shut the door": it is given no fight to count
>   heads from (ask `T4-door-heads`). `endTurnPlan` keeps `about`.
> - **11.4's asks.** The harness closed every one but `T3-map-rules`; core's answers are X4-contract's "What HR-A
>   added". Graphics' `T3-pen-screen`, `T3-pen-cage` and `T3-pen-push` are open, for T7.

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
| `tuning`, `rules` | the rattle by class; the scarecrow's point a thing; the hundred and `hundredDays`; a burst's half nerve and its harder hit; Shaken's half; `hand`; `panic` (a point of push for a point of Fright past the nerve); `prize` (what a thing takes it does not push with). One rule an entry, as section 2 |
| `check` | every enemy has a strain and a class in its `mech.pen` data; every card's `mech` operation names an event the pen knows; every card with a target carries `aimed`; no card and no status lowers a thing's health but as Fright; every power is used up |
| `init` | an empty pen (no bars, no days, no pot, no Hype, no power down); what the run's trophies change. It orders the draw pile so the first hand holds a quiet Block card (a built path: `init` runs after the first shuffle) |
| `run` | `init`: an empty block. `close`: the fight's cells to the block; prize money by the square of each head count (`gainGold`); nothing for the days on a door (round 3). `carried`: "cells 9, one at a hundred days" |
| `hub` | none (B5.14-office: the services are the story's rooms) |
| `hooks.turnStart` | the rattle and its days (it runs after the things' turn); then the scarecrow; then Shaken, set by each thing's nerve. Shaken is set again in the press, after the run and before the things act, so the hit a thing deals is softened by the Fright of the turn just played (2.1, promise 10) |
| `hooks.turnEnd(payload)` | the press of 2.4: the run, the lock, burst or hold, shut or held; Shaken, set again; `hesitate` on the held; `defeatEnemy` as caged, the whole cell before one `settle`. Events `ran`, `burst`, `locked`, `shut` (its number the head count), each with `about.foe` |
| a card's word to it | the card operation `{ op: "mech", id: "pen", ev, n }` (ask `T3-card-mech`): `bars`, `days`, `daysDouble`, `pot`, `potDouble`, `hype`, `power`, `still` (nothing rattles this turn), and the readers: `barsByHype` (Crowd Barrier), `barsByHeld` (Squeeze In), `barsByKinds` (Mixed Company), `drawByHeld` (Head Count), `frightByDays` (Day One Hundred), and, on the thing the card is aimed at, `frightByPot` (You Haven't Heard the Prize!) and `frightByHype` (The Unboxing) |
| a card's target | **every card aimed at a thing carries `{ op: "mech", id: "pen", ev: "aimed", n: 0 }`**, and the pen is given the thing it was aimed at with the card (ask `T3-card-aim`, which adds the target to `T3-card-mech`'s source). On `aimed` the pen finds a hider (`intentHidden`, promise 14) and, with Megaphone down, frightens the target by his Hype (promise 15); `frightByPot` and `frightByHype` frighten the same target. A card with no target carries no `aimed`, so Megaphone cannot fire on it. `pen.check` holds that every card with a target carries it |
| `enemyOp` | `open` (the Porter: a burst), `cut` (a guard: bars down by n), `shut` (the Hall Monitor: the door is shut at this press). `text` words each for the intent |
| `endTurn` | `none`: held. `menu`: held, and shut while anyone is in the pen or will run in. `problem`: none (a short pen bursts whatever the setting, and the screen says so). `name`: "Hold the door", "Shut the door on two". `cards`: the empty list for every payload: the press commits no card. `read`: "hold", "shut". `forecast`: absent. The member lists card fires (`PayloadFire`), and the press fires no card. What 2.4 shows before the press is core's `endTurnPlan(game, state, payload)` for each of the two payloads: its `mech` events are the pen's own `ran`, `burst`, `locked` and `shut`, from the same code the press runs, and its incoming hits are the things' hits after a burst or a hold. The plan's `mech` events drop `about`, so who runs and who is caught cannot be drawn from it yet (ask `T3-plan-about`); the bars against the strain are `observe`'s. `search.seeds`: both settings; no `grow` |
| `draw` | the hand of 2.2: half his deck by count, rounded up on the fight's odd turns and down on its even ones, and never fewer than the chassis's five. His deck is the cards in the draw pile and the discard pile as the turn starts (his hand is empty then, and a power used up is in neither). The pen keeps nothing for it: it reads the two piles' sizes, which are public, and the turn's number. The chassis shuffles the discard pile whenever the draw pile runs out, at a turn's start or under a card that draws. `tuning.hand` is `"half"`; `"five"` returns the chassis's number. The content's `economy.handCap` is set above the largest hand |
| `canPlay`, `beforeBlock`, `coming`, `cleared` | none: no card is refused for a cost, no hit is the pen's, nothing is told, and the pen brings no one |
| `intentHidden` | a hider no card has been aimed at |
| `progress` | things caught over the things the fight writes; a burst takes back no catch, so it never falls |
| `value` | in health: a held thing's coming hits avoided; bars as far as they hold what is in the pen and what is about to run, panic counted and a prize's share taken off; a share of bars for what is on its way; days by what the deck's readers and the lock turn them into, and a thing held by the days it lets a deck of day cards chalk; the pot by the nerve it covers, nearest first; Hype with a reader in the deck; a shortfall that will burst, priced by the hits it lets out |
| `cardText`, `tierWord` | the words of every card with a pen operation, at each face, Loud number included; no tier word (the chassis's "+") |
| `scales` (LN14; T4 writes it with the module) | Raise the Stakes, You Haven't Heard the Prize!: "the pot". Jump Cut, Day One Hundred: "days on the door". Megaphone, The Unboxing, Crowd Barrier: "your Hype". Squeeze In, Head Count, Everybody Back In: "things in the pen". Mixed Company: "kinds in the pen". A Week Goes By and Tally are adders, not scalers, and their words say "while someone is behind the door". Every other card: none |
| `observe`, `narrate`, `tell` | the pen, its door and its numbers, and for each thing what it pushes with (its strain, its panic, what it took of the prize); "The moth runs into the pen." "The door shuts on two chairs and a guard." "The pen bursts." "Day forty." |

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
| `T3-routes-shape` | the harness | (Round 3: the routes are three, and the hundred days are the one its long room cannot read.) `pnpm discover:routes` on a game whose things leave only by a module's press: it reads Fright as health lost once nerve is health, but in a fight stressed by `routes.stress` nothing reaches its nerve inside the windows, so nothing is held, no bar is rattled and the hundred days read on day cards alone. The stand-in here keeps the room full and counts the strain shut in (section 14.3) | S to M, the harness's to size |
| `T3-card-aim` (round 2) | the harness | Adds to `T3-card-mech`: a card's `mech` operation reaches the module with the thing the card was aimed at, as well as the card as its source. Megaphone, a hider found, and the two readers that frighten one chosen thing need it (11.1, "a card's target") | S |
| `T3-plan-about` (round 2) | the harness | `endTurnPlan`'s `mech` events keep `about`, so a screen can show which thing runs, which is caught and which gets out before the press (2.4, promise 11) | S |
| `T3-map-rules` (round 2) | the harness | What the map's rules cannot say for this plan (10.6). Still open in round 3: a stop that offers rest or study, one or the other; a least count of a kind on a plan. Answered in the core since: a kind that stands only on its `through` row; a case's lowest row, and a follow-up after its first piece | S, the harness's to size |
| `T3-routes-size` (round 2) | the harness | Adds to `T3-routes-shape`: this game's hand grows with its deck, so a growth read against the starter's early turns counts a deck's size. A plain deck of seventeen reads about 1.8 with no route in it. The measure needs a base of the arm's own size (7.2) | S |
| `T3-hand-fan` (round 2) | the harness | The fight's screen holds a hand of half the deck: five cards at ten, nine at seventeen, fifteen at thirty (2.2) | S, the shell's |
| `T3-played-out` (round 2) | the harness | A card played joins the discard pile as the turn ends, by a tuning name, so a shuffle in the middle of a turn cannot bring back a card played that turn (2.2). The chassis discards a card as it is played, and its first two games were bounded by energy; this game has none | S |
| `T3-pen-cage` (round 2) | graphics | Adds to `T3-pen-screen`: what is drawn for a held thing, for a shut cell, and that no cage is seen arriving (2.8) | S, T7's |
| `T3-pen-push` (round 3) | graphics | Adds to `T3-pen-screen`: a nerve bar that runs past its end when a thing panics; each thing's push on its class mark (its strain, its panic, less what it took of the prize); the pen's bars over the push inside (2.1, 2.4, 2.8) | S, T7's |
| `T3-pen-screen` | graphics | The fight's screen draws the pen (bars over strain, the days on its door, the pot), the door's setting by the play triangle, each thing's nerve filling, a card's Loud number, and the forecast. The style's tin of chalk sticks was drawn for energy and this game has none (`unusedParts` names it): the tin holds the tally, the days on the door, or goes | M, T7's |

## 12. What it costs to build

> **As built (T4).** Fright and noise are the pen's own events through core's `loseHp`, not `damage` (section 11's
> note). Core still gains nothing for them.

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
| The hand: half the deck a turn | none: new | S | nothing: the contract's `draw` member. The fight's screen must fan a hand of six to fifteen cards (ask `T3-hand-fan`) |
| Panic, and a prize that is not pushed with | a hold that can break | S | nothing: the pen's own count of what each thing pushes with, shown by `observe`; the screen draws it (ask `T3-pen-push`) |
| The run on the Site's plan | a run on a map of branching paths | S for the content's `map` (A1); a Rest room's choice and a least count wait on `T3-map-rules` | the map's rules of 10.6 |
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
  strain never falls, and Fright past its nerve makes it push harder. The pen is the room's and holds several, and
  frightening a thing too far is the mistake, where there a low bar is the goal.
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
  the bars hold, and when to shut; the searching player keeps a card in hand on 75.3% (75.3%) of its turns though every card
  is free.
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

`synthesis/sim.py`, and `synthesis/beside.py` for the readings it runs in a pool. It began as draft-1's `sim.py` and
was changed to the rules of section 2. It is a model of this document, not of the engine. Every reading below is
on round 3's rules, run again whole; round 2's numbers stand beside them in section 25.

### 14.1 What it plays

- **Eight Act 1 fights, the same for every player:** three hall moths; two chairs and a night guard; two drain hands
  and a moth; two night guards; a rat swarm and a moth; the thing with a thousand eyes and a moth (hard); the Hall
  Monitor and a guard (hard); the Counting Man and two moths (boss). The Beast has 70 health.
- **The things, at Act 1's size** (round 3: 0.85 of round 2's nerve and strain, 10.5), as nerve and strain: a hall
  moth 8 and 6 (Safe); a chair 8 and 5 (Safe); a night guard 14 and 8 (Euclid); drain hands 10 and 7 (Euclid); a rat
  swarm 19 and 11 (Euclid); the thing with a thousand eyes 29 and 18 (Keter); the Hall Monitor 34 and 21 (Keter);
  the Counting Man 68 and 38 (Keter). Their hits are as round 2 wrote them.
- **An act**: seven of them in order with health carried, and a rest of three tenths before the boss (draft-3's
  method).
- **The same fights grown** (10.5): every thing's nerve and strain three times and its hits a quarter harder (Act
  2's size); four times and half again (Act 3's). And a queue of six let in together (two guards, two moths, a
  chair, drain hands), at each size.
- **Decks:** the starter; the plain deck of seventeen (the starter and Surprise!, Put Up Bars, Duck, Lean on It,
  Found You!, Steel Bars, Take Cover); each route's deck of seventeen (that deck with five finds swapped for the
  route's three scalers and two adders, Steel Bars and Take Cover kept: 7.2); and the same at twenty-four cards
  (the plain finds twice; one helping of a route).
- **Six players.** *Random.* *Plays everything*: every card, each at the thing nearest its nerve, then the better
  door (draft-3's greedy). *Plays everything with a better aim*: the same, each aimed card at the nearest thing
  that has not reached its nerve (round 3: so that the first is not read as merely aiming badly). *Greedy*: the
  card that most raises a reading of the state as it stands, until none does, then the better door: one ply.
  *Search*: a beam of 24 over the whole turn; every line is ended on both doors and read at the next turn's
  start, by the leaf section 11's `value` describes. *The held room* (round 2's referee): holds everything and
  never shuts (14.10). No player reads the draw pile's order.
- **No cap on a fight's turns** (round 3). The rules have none. Rounds 1 and 2 called a fight lost at turn 25;
  that hid the held room from every player, and it counted as lost some fights a deck had not finished (14.7).
  A fight not over by turn 120 is counted lost and reported as run to the cap.
- **Population:** 40 dev seeds, then 40 confirm seeds (the yard's pools): 320 fights a player a deck, 20 acts.

### 14.2 The players

The starter, 320 fights a player, at Act 1's size. Dev seeds, with the confirm seeds in brackets.

| | Random | Plays everything | Greedy | Search |
|---|---|---|---|---|
| Fights won | 5.6% (5.3%) | 5.3% (3.4%) | 96.3% (95.9%) | 100% (99.1%) |
| Boss fights won, of 40 | 0 (0) | 0 (0) | 28 (27) | 40 (37) |
| Health lost in a won fight | 45.4 (40.3) | 43.4 (45.6) | 15.5 (15.2) | 11.8 (11.6) |
| Acts cleared with health carried, of 20 | 0 (0) | 0 (0) | 4 (5) | 18 (17) |
| Bursts, over the 320 fights | 1170 (1092) | 2235 (2221) | 12 (11) | 11 (12) |
| Turns with a card kept in hand | 54.3% (55.5%) | never (never) | 78.2% (78.5%) | 75.3% (75.3%) |
| Door held, of turns with something in the pen | 53.9% (47.4%) | 58.3% (70.9%) | 32.5% (33.4%) | 43.3% (45%) |

- **Search beats greedy, and greedy beats the player who never keeps quiet**, by more than in round 2: under panic
  the player who plays every card wins 5.3% (3.4%) of fights with the starter where round 2's won 69.4% (65.6%).
  With health carried the search clears 18 (17) acts of 20, greedy 4 (5) and plays-everything 0 (0).
- **A turn holds a choice.** The searching player keeps a card back on 75.3% (75.3%) of its turns with every card
  free, and holds the door on 43.3% (45%) of the turns it could: neither none nor all.
- **Round 2's rules on round 2's things**, run again through this file's simulation (`specs/otherway.json`), give
  round 2's readings: the search 100% of fights and 20 acts of 20, plays-everything 69.4% and 0, greedy
  96.3% and 2 (round 2 kept 100%, 69.4% and 96.9%; 20, 0 and 2).

**The decks of seventeen at Act 1's sizes**, the searching player and the player who plays everything. Dev seeds,
confirm in brackets.

| Deck | Fights won | Bosses, of 40 | Health lost in a won fight | Turns to win | Plays everything: fights won | Acts cleared, of 20: search; plays everything |
|---|---|---|---|---|---|---|
| The starter | 100% (99.1%) | 40 (37) | 11.8 (11.6) | 5.33 (5.28) | 5.3% (3.4%) | 18 (17); 0 (0) |
| Plain, 17 | 100% (100%) | 40 (40) | 0.1 (0.2) | 2.27 (2.23) | 31.9% (39.7%) | 20 (20); 0 (0) |
| The pot | 100% (100%) | 40 (40) | 0.3 (0.4) | 1.57 (1.56) | 9.4% (13.8%) | 20 (20); 0 (0) |
| The hundred days | 100% (100%) | 40 (40) | 0.4 (0.5) | 2.44 (2.38) | 29.1% (32.2%) | 20 (20); 0 (0) |
| Hype | 100% (100%) | 40 (40) | 0.1 (0.1) | 2.29 (2.26) | 30.9% (41.9%) | 20 (20); 0 (0) |

- A deck seven cards grown has outgrown Act 1's things: its fights are about half as long and cost next to no
  health. Even so the player who plays every card clears no act with any of them.
- The starter with seven finds drawn at random (8 decks) clears 28 (31) acts of 32 for the searching player and
  0 (0) for the player who plays everything.
- **The hundred-day door** locked in 24 (23) fights of 320 at Act 1's sizes, 23 (22) of them on a pen the bars
  could not have held.

### 14.3 The routes in the measure's shape

The table is in 7.2. The shape is the measure's, read from `yard/harness/targets.ts`: every thing's nerve and the
Beast's health raised by `routes.stress`, growth over `routes.windows`, against `routes.line`. Strain stays as
written: the measure scales health, and strain is the module's. Two things are the stand-in's own: the room is kept
full (as a thing is shut in, the next walks in and acts a turn later), and work counts the strain shut in beside the
Fright landed. Ask `T3-routes-shape` carries both to the harness. Two rooms were read: round 1's long room (a moth,
drain hands, a guard and a chair, kept full) and a crowd (eight moths and chairs, kept full).

What each arm holds: *alone*, the starter and the scalers; *with plain cards*, those and four plain cards;
*partners*, the route's deck of seventeen; *random*, eight decks of the starter, the scalers and four cards drawn
from the whole pool (a partner can be drawn); *without the scalers*, the starter, the partners and three plain
cards. And the plain deck of seventeen, to read what a deck's size alone does. 40 runs an arm, 90% intervals by
resampling runs.

### 14.4 Each rule tried the other way

**Round 3's rules**, one changed back or another answer tried at a time (`specs/otherway.json`; dev seeds, 320
fights a deck, the decks of seventeen). A cell reads: fights won and bosses of 40 for the searching player, with
the fights the player who plays everything wins in brackets, the other way first and the rule decided after
"against".

| The rule decided | The other way | What changed |
|---|---|---|
| Fright past a thing's nerve is strain (panic) | A thing pushes with its strain alone (round 2) | Act 2's size: plain 100% and 40 (85.9%) against 95.9% and 27 (5.9%); the pot 99.7% and 39 (28.1%) against 99.7% and 39 (10%); the days 99.7% and 39 (82.5%) against 99.7% and 39 (24.7%); Hype 100% and 40 (88.1%) against 99.1% and 37 (4.4%). Act 3's: plain 96.3% and 28 (75.9%) against 91.6% and 13 (2.8%); the pot 97.2% and 31 (18.8%) against 97.2% and 31 (9.1%); the days 99.4% and 40 (55%) against 99.1% and 39 (27.2%); Hype 96.6% and 29 (72.5%) against 94.4% and 22 (1.3%). Without panic the plain deck wins every fight of Act 2 and the careless player rides it. This is the rule that keeps quiet scarce, and what puts every route above plain at Act 2's size. |
| All Fright past the nerve is panic | Only a card's noise takes a thing past its nerve; an aimed scare stops there | Act 2's size: plain 96.3% and 28 (37.2%) against 95.9% and 27 (5.9%); Hype 98.4% and 35 (75.9%) against 99.1% and 37 (4.4%). Act 3's: plain 89.7% and 11 (31.2%) against 91.6% and 13 (2.8%); Hype 94.4% and 22 (48.7%) against 94.4% and 22 (1.3%). The careless player then wins a third or more of the fights with a grown deck. Not taken. |
| Noise frightens the loose | Noise reaches the things behind a held door too | Act 2's size: plain 91.6% and 13 (5.9%) against 95.9% and 27 (5.9%); the days 99.7% and 39 (21.2%) against 99.7% and 39 (24.7%); Hype 99.4% and 38 (3.7%) against 99.1% and 37 (4.4%). Act 3's: plain 78.1% and 2 (2.8%) against 91.6% and 13 (2.8%); the days 95.3% and 28 (23.7%) against 99.1% and 39 (27.2%); Hype 91.6% and 13 (1.3%) against 94.4% and 22 (1.3%). The plain deck falls furthest and the routes with it: holding a door becomes a tax on every deck. Not taken; with decks of twenty-four it parts nothing (7.2). |
| A count's Fright panics like any other | Fright that Hype, the pot or the days give stops at the nerve | Act 2's size: Hype 98.8% and 36 (66.2%) against 99.1% and 37 (4.4%). Act 3's: Hype 94.1% and 21 (24.1%) against 94.4% and 22 (1.3%). The careless player rides the Hype deck. Not taken. |
| What a thing takes of the prize, it does not push with | It pushes with its whole strain (round 2) | Act 2's size: the pot 80% and 0 (1.6%) against 99.7% and 39 (10%). Act 3's: the pot 66.9% and 0 (0%) against 97.2% and 31 (9.1%). Under panic and at these sizes round 2's pot bursts its own pen and wins no boss. |
| The prize brings in whatever it covers, ready or not | The prize is offered only to as many as the bars would hold | Act 2's size: the pot 99.4% and 38 (12.5%) against 99.7% and 39 (10%). Act 3's: the pot 95% and 26 (10.3%) against 97.2% and 31 (9.1%). Nothing gained, and the pot's own cost goes. Not taken. |
| Crowd Barrier puts up twice his Hype | His Hype (round 2) | Act 2's size: Hype 96.6% and 29 (4.4%) against 99.1% and 37 (4.4%). Act 3's: Hype 83.1% and 4 (0%) against 94.4% and 22 (1.3%). At one a Hype the deck is under the plain deck at both sizes. |
| Day One Hundred frightens by the days on the door | By a quarter of them (round 2) | Act 2's size: the days 100% and 40 (35.3%) against 99.7% and 39 (24.7%). Act 3's: the days 95.9% and 27 (39.4%) against 99.1% and 39 (27.2%). The whole count wins more bosses at Act 3's size and gives the careless player less. |
| A Week Goes By guards him (Block 4) | No Block (round 2) | Act 2's size: the days 99.4% and 40 (19.7%) against 99.7% and 39 (24.7%). Act 3's: the days 80.9% and 23 (18.1%) against 99.1% and 39 (27.2%). Without it the deck dies holding the door at Act 3's size. |
| Plain finds at 9, 10 and 9 | At 12, 13 and 12 (round 2) | Act 2's size: plain 97.8% and 33 (10%) against 95.9% and 27 (5.9%); Hype 99.7% and 39 (8.4%) against 99.1% and 37 (4.4%). Act 3's: plain 93.8% and 20 (5.6%) against 91.6% and 13 (2.8%); Hype 94.1% and 21 (4.4%) against 94.4% and 22 (1.3%). Hype's margin over plain at Act 3's size is the reason; the other two routes clear plain either way. |
| The hand: half the deck by count | Five a turn, unplayed cards kept | Act 2's size: plain 83.1% and 0 (6.6%) against 95.9% and 27 (5.9%); the pot 85% and 3 (14.1%) against 99.7% and 39 (10%); the days 72.8% and 0 (14.4%) against 99.7% and 39 (24.7%); Hype 82.2% and 0 (2.8%) against 99.1% and 37 (4.4%). Act 3's: plain 68.4% and 0 (2.8%) against 91.6% and 13 (2.8%); the pot 67.5% and 0 (5.9%) against 97.2% and 31 (9.1%); the days 34.7% and 0 (8.4%) against 99.1% and 39 (27.2%); Hype 62.8% and 0 (0.3%) against 94.4% and 22 (1.3%). At sizes set for a hand of half the deck a hand of five wins no boss. On round 2's sizes (probe p0) it left the route decks at or under the starter: a find made the deck worse again (LN31). Not taken. |
| No din | Every Loud past five in a turn makes each loose thing hit a tenth harder | Act 2's size: plain 97.2% and 31 (1.9%) against 95.9% and 27 (5.9%); the pot 99.7% and 39 (7.5%) against 99.7% and 39 (10%); the days 100% and 40 (17.5%) against 99.7% and 39 (24.7%); Hype 99.1% and 37 (2.2%) against 99.1% and 37 (4.4%). Act 3's: plain 89.1% and 11 (0%) against 91.6% and 13 (2.8%); the pot 96.9% and 32 (4.7%) against 97.2% and 31 (9.1%); the days 95.6% and 28 (16.6%) against 99.1% and 39 (27.2%); Hype 91.2% and 16 (0.3%) against 94.4% and 22 (1.3%). One more rule for little: it does not bind alone (probe p18: plays-everything 45 to 87% without panic) and parts no decks of twenty-four (7.2). Not taken. |
| No cap on a fight's turns | Lost at turn 25 (rounds 1 and 2) | Act 2's size: plain 94.7% and 24 (3.7%) against 95.9% and 27 (5.9%); Hype 98.8% and 36 (4.4%) against 99.1% and 37 (4.4%). Act 3's: plain 90% and 13 (1.6%) against 91.6% and 13 (2.8%); Hype 94.4% and 22 (0.9%) against 94.4% and 22 (1.3%). The cap called lost the fights a plain deck had not finished: a thing a point under its nerve and every bars card in hand loud. |
| Act 1's things at 0.85 of round 2's | As round 2 wrote them | The starter under panic: the search clears 11 acts of 20 against 18 (17), and 30 boss fights of 40 against 40 (37); with one card that does nothing 5 acts. A scare of five is most of a small thing's nerve, so panic bites Act 1 hardest |

The hand by count against round 2's hand is read in 14.9, where it matters: on decks with a card that draws.

**Rounds 1 and 2's rules**, each read the other way on round 2's rules; their prints are the `cmp-*.txt` files
beside the simulation and they were not run again in round 3.

| The rule decided | The other way | What changed, on round 2's rules |
|---|---|---|
| He goes through his deck every two turns (round 2) | A hand of five whatever the deck (round 1; `cmp-hand-five.txt`) | The route decks of that round at Act 1's sizes: 95.6%, 99.7%, 93.4% and 99.7% of fights against all; 11, 0, 1 and 1 acts of 20 against 20 each. The starter with seven random finds: 6 acts of 32 against 25 |
| A day card chalks its days only while someone is behind the door (round 2) | On any pen (round 1; `cmp-days-any-pen.txt`) | The door locked in 208 fights of 320 against 65, and the player who plays every card won 97.5% with that deck against 81.2% |
| What the pot brings in takes its share of it (round 2) | The pot stays whole (round 1; `cmp-pot-stays.txt`) | In the long room the adders with no scaler read 2.67 against 1.91: over the line with nothing arranged |
| A thing a burst lets out falls to half its nerve | It stays at its nerve and runs in again (draft-1) | Greedy 92.5% against 96.9%; plays-everything 48.7% against 69.4%; a fight with one big thing out cannot be recovered. Kept at half, with the fork (15) |
| Every held thing rattles, a Safe one 1 | A Safe thing rattles nothing (draft-1) | The door held on 56% of turns against 36%: a free hold becomes the default |
| Megaphone works through a card he aims | Any card, at the thing nearest its nerve (draft-3) | At Act 2's size of that round 74.7% and 1 boss against 95.9% and 27, with 187 bursts against 18 |
| The hundred days as given | The no-clock variant | The days deck of that round wins as often either way (98.8% and 36 bosses as given, 99.1% and 38 in the variant). Either is buildable |
| A thing's strain is about two thirds of its nerve | About a half (draft-1's); a quarter higher | At a half the player who plays everything won 97.8% of fights and cleared 15 acts of 20. A quarter higher, the search won 2 boss fights of 40 |

### 14.5 The dares

The starter with two Last to Leave, an I Bet I Can and a Found You!, against the same cards with no bet on them, and
against plain finds in the same slots (two Hold the Door, a Lights Out). 320 fights a player, and 20 acts, at Act
1's size. Dev seeds, confirm in brackets. Round 2's readings are in the last column.

| Deck, the searching player | Fights won | Health lost in a win | Acts cleared, of 20 | Round 2: fights, health, acts |
|---|---|---|---|---|
| Dares | 100% (100%) | 3.3 (3.9) | 20 (20) | 100%, 5.2, 20 |
| The same cards with no bet | 100% (100%) | 1.6 (1.7) | 20 (20) | 100%, 1.9, 20 |
| Plain finds in their slots | 100% (100%) | 4.4 (4) | 20 (20) | 100%, 4.4, 20 |

- Of the dare cards it could play, the searching player played 65.3% (801 played, 425 kept in hand at a turn's
  end). It won 793 of them (99%) and paid 71 health in forfeits over 320 fights.
- So a dare deck fights about as well as a deck of plain finds (3.3 health lost against 4.4), and wins
  2.5 prizes a fight on top. The bet itself costs about 1.7 health a fight against the same cards free:
  that is its price, paid in health for money. In round 2 it was about 3.
- The greedy player keeps most dare cards in hand (1491 kept, 654 played) and clears 10 acts of 20 against
  20 with the plain finds: a dare is dead weight to a player who cannot plan the shut.
- Draft-1's pay, two more cards for a won dare, read alone (dares that bill nothing, paying nothing or two cards):
  health lost in a won fight 1.6 against 1.6, and 1.7 against 1.7 on the confirm seeds.
- The simulation plays no shop, so it cannot say what the prize money is worth. T5 reads it on whole runs (fork 5).

### 14.6 What the passes changed

Each was a failing reading first. Rounds 1 and 2:

1. With no energy and draft-1's strain, the player who plays every card won nearly every fight with the starter.
   Strain was raised 1.4 times: a thing's strain is about two thirds of its nerve (fork 3).
2. The long room at three times nerve and strain stalled for every deck. The stand-in scales nerve only, by
   `routes.stress`.
3. The leaf valued bars only up to twenty, and held a finished room open in the long room. Both were mended.
4. Megaphone on draft-3's rule burst the pen four times as often. It works through aimed cards, and the route has
   a reader that turns Hype into bars (Crowd Barrier).
5. The dares (section 5).
6. "Time Flies" is the title of an entry of the wiki. The card is Jump Cut.
7. "Half the deck, rounded up, every turn" froze a deck of odd size into two halves for the whole fight.
8. With a large hand, a deck of several cards that draw shuffled its own played cards back in and played them
   again in the same turn. A card played stays out until the turn ends (2.2).
9. With round 1's day cards the hundred-day door locked in two fights of three and stood alone. A day passes only
   for somebody.
10. With round 1's pot the prize adders alone cleared the growth line. What the pot brings in takes it.

Round 3's passes, each a failing reading first:

11. **Seven plain cards outran every route, and the player who played every card won with them** (the referee's
    finding 1). Six answers were read before one was taken (14.4 and the probes): a hand of five with unplayed
    cards kept, panic from noise alone, noise that reaches the held, a count's Fright that stops at the nerve,
    the din, and panic. Panic is the one under which the careless player loses with every deck and the careful
    one still wins with plain cards.
12. **Under panic the route decks of seven route cards were still under the plain deck**, mostly on health: the
    plain finds held three Block cards and the route cards none. A route deck is now read as the plain deck with
    five finds swapped (7.2), and each route's quiet adder guards him.
13. **The pot bursts its own pen under panic.** The leaf priced the prize toward every thing at once and a forced
    burst too low; mended, the deck burst as often. The rule changed instead: what a thing takes of the prize, it
    does not push with. A prize that waits for the bars was read beside it and adds nothing.
14. **The leaf's prices grew with a thing's size and health did not**, so the player spent health for Fright at
    Act 2's sizes. Its prices are scaled by hits over size.
15. **The days deck shut its first moth and chalked no day.** The leaf prices the first thing behind the door for
    a deck of day cards.
16. **A card that draws read under a card that does nothing** (the referee's finding 3). Round 2's hand went by
    the pile, so every hand after a mid-turn shuffle was smaller; and Read Me the Rules was Loud. The hand goes
    by count and the card is quiet (14.9).
17. **Panic cost the starter its act**: 11 acts of 20 on round 2's things. Act 1's things are 0.85 of them (10.5).
18. **Twelve of the plain deck's seventeen lost fights at Act 2's size were fights at the cap of 25 turns.** The
    cap is lifted (14.1); the plain deck's reading rose a point and the routes' did not move.
19. The cards of a held door read under plain at every number tried, and are no route (7.4).
20. **A lone Tally or Jump Cut made the player hold a door for days that nothing in the deck could read**, and
    cost the starter acts. The leaf prices days only for a deck with an adder and a scaler.

### 14.7 What it cannot say

- It plays single fights and one act with a fixed deck: no rewards, pages, trophies, shop, block or plan. An act's
  size is a multiplier on Act 1's things, not that act's content.
- Its players look one turn ahead. A route that takes several turns to set up is seen only as far as the leaf's
  prices. **Boss counts turn on the pilot** (the referee's finding 6): the same deck wins more or fewer bosses as
  a price in the leaf moves, and a count of bosses is a reading of the deck and the pilot together.
- **What the old cap hid** (the referee's finding 2). At 25 turns a fight counted lost, so no player could hold a
  room for the thirty turns a hundred days take, and a deck stuck a point under a thing's nerve read as beaten.
  The held room is now a player (14.10) and the cap is 120. None of the searching player's fights with a deck of seventeen ran to it at either size; the longest took 44 turns, with the plain deck.
- A rule tried the other way (14.4) is played by a player whose prices were set for the rule decided, so a loss
  there can be the player's and not the rule's.
- Hidden intents, Netted, Jumpy, Jitters, the hiders, the Director and the Porter are not in it. A forfeit owed
  from the last fight lands at its second turn's start there, a turn later than the rule.
- A dare's prize and a cell's pay are counted and never spent.
- The route readings in the measure's shape are a stand-in's. The harness's measure has not read this game (ask
  `T3-routes-shape`), and its long room cannot read a route that works behind a held door (7.2).
- Its numbers are a draft's.

### 14.8 Fights of grown things (round 3; the referee's finding 1)

The tables are in 7.2: the eight fights of 14.1 at Act 2's and Act 3's sizes, each from full health, 40 seeds a
fight, 320 fights a deck and 40 of them the boss, with an act of seven in order beside them
(`specs/beside.json`). What they are read for, and round 2's reading beside each:

| What LN32 asks | Round 2 | Round 3 (dev; confirm) |
|---|---|---|
| The player who plays every card loses with any deck | With the plain deck of seventeen that player won 99.1% of Act 2's fights and 95.0% of Act 3's; with the route decks 63 to 81% and 39 to 57% | With the plain deck 5.9% (6.6%) and 2.8% (1.9%); with the route decks 4.4% to 31.6% and 1.3% to 30.9%; no act cleared by that player with any deck |
| Each route deck beats the plain deck of its size | Plain: 100% of fights and 40 bosses at both sizes. The pot 95.0% and 25, then 85.6% and 7; the days 98.8% and 36, then 81.2% and 1; Hype 95.9% and 27, then 85.0% and 8; the full house 98.8% and 36, then 79.1% and 0 | Plain: 95.9% (95.3%) and 27 (25), then 91.6% (89.7%) and 13 (7). The pot 99.7% (99.7%) and 39 (39), then 97.2% (97.5%) and 31 (32); the days 99.7% (100%) and 39 (40), then 99.1% (98.1%) and 39 (38); Hype 99.1% (99.4%) and 37 (38), then 94.4% (91.6%) and 22 (14) |

- The sizes are not round 2's (10.5), and a route's deck is not (7.2), so the columns are two readings of the
  same question and not one measure run twice.
- **Health.** In a won fight at Act 2's size the plain deck loses 6.9 (7.3) health, the pot 7.8 (9.5), the days
  12.6 (12.1) and Hype 9.2 (10.3). A route deck wins the fights the plain deck loses, and pays a little more in the
  ones both win; with health carried through Act 2 the plain deck clears 14 (15) acts of 20 and the route decks
  19 (18), 15 (19) and 16 (16).
- **The lock** goes off in 120 (125) fights of 320 at Act 2's size and 193 (201) at Act 3's.
- **With the old cap of 25 turns** the plain deck read 94.7% and 24 bosses at Act 2's size and 90% and 13 at
  Act 3's: the cap flattered the routes by about a point of fights.

### 14.9 What a card found does to the deck (the referees' findings on finds and on draws; L26, LN31)

**Size alone, and each find alone** (`specs/finds.json`). The starter and one card: an act in order with health
carried at Act 1's size, 20 seeds; and the eight fights from full health at Act 2's size, where the starter is
short. The searching player. Dev seeds, confirm in brackets; the pool's cards by the fights won at Act 2's size,
both pools together.

| The starter and | Act 2's size: fights won, of 320 | Act 1's size: acts cleared, of 20 | fights cleared, of 7 | health left |
|---|---|---|---|---|
| nothing | 144 (151) | 18 (17) | 6.85 (6.85) | 23.6 (21.5) |
| one card that does nothing | 145 (151) | 20 (19) | 7 (6.95) | 23.4 (25.6) |
| two | 142 (136) | 20 (19) | 7 (6.95) | 24.2 (21.2) |
| four | 143 (143) | 19 (20) | 6.95 (7) | 17.9 (17.2) |
| seven | 141 (150) | 17 (15) | 6.75 (6.75) | 27.6 (19.6) |
| A Week Goes By | 248 (240) | 20 (20) | 7 (7) | 41.5 (41) |
| Hold the Door | 235 (233) | 20 (20) | 7 (7) | 46.4 (49.4) |
| A Prize Nobody Asked For | 232 (231) | 20 (19) | 7 (6.95) | 43.8 (44) |
| Steel Bars | 230 (232) | 20 (20) | 7 (7) | 54 (50.5) |
| Take Cover | 230 (218) | 20 (20) | 7 (7) | 55.1 (55) |
| Room for One More | 209 (201) | 14 (11) | 6.7 (6.55) | 22.1 (17.9) |
| Read Me the Rules | 201 (202) | 18 (20) | 6.9 (7) | 37.5 (38) |
| Wait For It | 194 (186) | 20 (20) | 7 (7) | 45.5 (49.3) |
| Tally | 172 (182) | 19 (18) | 6.95 (6.9) | 37.1 (29.7) |
| You Haven't Heard the Prize! | 148 (163) | 19 (18) | 6.95 (6.9) | 34.3 (33) |
| Day One Hundred | 143 (150) | 20 (19) | 7 (6.95) | 23.4 (26.6) |
| Found You! | 151 (140) | 10 (11) | 6.5 (6.55) | 14.6 (11.8) |
| Head Count | 140 (144) | 13 (13) | 6.65 (6.65) | 18.2 (15.3) |
| Hype Man | 136 (141) | 17 (18) | 6.85 (6.9) | 26.9 (24.8) |
| Mixed Company | 141 (133) | 19 (20) | 6.9 (7) | 41 (39.6) |
| Squeeze In | 138 (132) | 19 (20) | 6.9 (7) | 42.9 (46.2) |
| Megaphone | 138 (132) | 20 (20) | 7 (7) | 39.9 (40.4) |
| Lights Out | 132 (131) | 20 (20) | 7 (7) | 32.2 (33.8) |
| Jump Cut | 136 (125) | 19 (20) | 6.9 (7) | 35 (35.2) |
| Raise the Stakes | 135 (125) | 19 (20) | 6.9 (7) | 35 (35.2) |
| Turn It Up | 135 (125) | 19 (20) | 6.9 (7) | 35 (35.2) |
| The Unboxing | 135 (125) | 19 (20) | 6.9 (7) | 35 (35.2) |
| Crowd Barrier | 135 (125) | 19 (20) | 6.9 (7) | 35 (35.2) |
| Everybody Back In | 123 (113) | 9 (9) | 5.9 (6) | 14.2 (15.2) |

- **A deck's size alone costs nothing**, as round 2 found: one to four cards that do nothing leave the starter
  where it was at both sizes. Seven read a little lower in acts and the same in fights.
- **No one card lifts the starter far more than the next** (the referee's finding 1; LN32). At Act 2's size the
  five highest are A Week Goes By 248 (240), Hold the Door 235 (233), A Prize Nobody Asked For 232 (231), Steel Bars 230 (232), Take Cover 230 (218), of 320. In round 2 Steel Bars took the starter
  from 1.8 fights of 7 to 5.95 and the next card to 4.45. Under panic what a short deck wants most is quiet bars
  and Block, and several cards give them.
- **A real card can still read worse than no card, and that is the player's.** At Act 1's size 4 of the 24
  cost the starter four acts or more of 20 on both pools: Everybody Back In, Found You!, Room for One More, Head Count. Each is a card the
  simulation's player plays when it should keep it (a scare of nine at a moth of eight; a shout that makes each
  catch frighten the rest past their nerve), or a card whose draw it cannot plan around; a card that does
  nothing in the same slot costs nothing. At Act 2's size
  Everybody Back In reads more than sixteen fights under the starter on both pools.
- T5 reads the same measure on the engine with its own pilot (the referee's measure of round 1). It is a measure
  with no arms, not a fork.

**Cards that draw** (`specs/draws.json`; the referee's finding 3). One, two and three copies beside one, two and
three cards that do nothing. Acts are 40 a deck here.

| The starter and | Act 1's size: acts cleared, of 40 | health left | health lost in a won fight | Act 2's size: fights won, of 320 |
|---|---|---|---|---|
| nothing | 37 (37) | 22.4 (22.6) | 11.8 (11.6) | 144 (151) |
| one card that does nothing | 38 (38) | 26.2 (27) | 10.8 (10.9) | 145 (151) |
| two of them | 39 (32) | 26.8 (17.8) | 12 (11.9) | 142 (136) |
| three of them | 35 (36) | 26 (19.7) | 11.1 (12.3) | 150 (143) |
| one Read Me the Rules (Draw 2) | 37 (39) | 41.8 (40.1) | 6.7 (6.4) | 201 (202) |
| two of them | 40 (40) | 54.9 (53.9) | 3.6 (3) | 246 (253) |
| three of them | 40 (40) | 62.4 (61.8) | 1.2 (1.2) | 298 (301) |
| one Tally (Draw 1, and its days) | 37 (35) | 37.5 (33) | 7.8 (8.6) | 172 (182) |
| two of them | 39 (37) | 40.5 (36.5) | 8.1 (7.1) | 209 (208) |
| three of them | 40 (39) | 49 (46.3) | 5 (4.6) | 220 (226) |

- **A card that draws is worth more than a card that does nothing, and two are worth more than one.** At Act 2's
  size one, two and three Read Me the Rules win 201, 246 and 298 fights of 320 where the cards that do
  nothing win 145, 142 and 150. At Act 1's size the acts are level, since the starter already clears them,
  and the health left is not: 41.8, 54.9 and 62.4 against 26.2, 26.8 and 26.
- **The stack is steep.** Three Read Me the Rules take the starter nearly to the plain deck of seventeen at Act
  2's size: with a hand of six, three cards that draw two show him most of his deck every turn. A3 sets how many
  the pool offers; the card is not capped here.
- **Tally** draws one, and its days are worth nothing to the starter: its readings sit between the card that does
  nothing and Read Me the Rules, level with the first in Act 1's acts and over it in health left and at Act 2's
  size.
- **What round 2's hand did to them.** With the hand by the pile, two Tally clear 34 acts of 40 with 29
  health left where by count they clear 39 with 40.5, and one Read Me the Rules 32 with 34.9 against
  37 with 41.8. And Loud as round 2 had it, one and two Read Me the Rules clear 31 and 37 acts against
  37 and 40 quiet: under panic a card that draws must not be the noise that sends a thing in.

### 14.10 A held room earns nothing by waiting (round 3; the referee's finding 2, L76)

The rule is in section 6 and promise 19: nothing is paid for the days on a door or for the turns a fight took.
Round 2 paid a trophy for an act's first cell shut with a hundred days on its door, and the referee's player, who
holds a whole room and never shuts, took it in the first plain room of an act. That player is in the simulation
now (`specs/stall.json`), in the five plain rooms of Act 1, 40 seeds a room, with no cap. Dev seeds, confirm in
brackets.

| Deck, the plain rooms of Act 1 | Rooms cleared, of 200 | by a door locked at a hundred | on a pen the bars could not have held | Turns | Health lost in a cleared room | Prize money a room |
|---|---|---|---|---|---|---|
| The starter, the searching player | 200 (200) | 0 (0) | 0 (0) | 3.8 (3.8) | 6.3 (6.3) | 4.75 (4.62) |
| The starter, the held room | 143 (136) | 143 (136) | 0 (0) | 32.3 (32) | 16.8 (13.8) | 4.49 (4.14) |
| The hundred days, the searching player | 200 (200) | 0 (0) | 0 (0) | 1.9 (1.9) | 0 (0) | 7 (7) |
| The hundred days, the held room | 193 (197) | 193 (197) | 0 (0) | 5.1 (4.8) | 4.2 (3.4) | 6.68 (6.87) |

- **Waiting pays nothing and costs health.** With the starter the held room reaches the hundred in 143 (136)
  rooms of 200, in about 32.3 turns, and loses the rest; it loses 16.8 (13.8) health in a room it clears where
  the searching player loses 6.3 (6.3), and its prize money is 4.49 (4.14) a room against 4.75 (4.62). Under panic
  holding a whole room is no longer safe either: the pen burst 177 (189) times.
- **Two answers were read.** The referee's own, a trophy only for a lock that catches a pen the bars could not
  have held, pays this player nothing with the starter (0 (0) such locks) and next to nothing with the days deck at
  Act 2's size (0 (2)); but it is one more thing to arrange a wait around. Paying nothing for days at all is the
  shorter rule and cannot be waited for. That is the one taken.
- **What the square pays, it pays the turn the last one is in.** In the room of two chairs and a guard the held
  room's prize money is 7.65 against 5.4, because one cell of three pays nine. That is the reason to hold a
  door (section 1), it is paid for in rattle and risk, and it grows with nothing: the same cell shut on turn 3
  or on turn 30 pays nine.

## 15. Forks for T5

Each has its measure and its direction, named before anything is measured. None is a win rate alone. The first arm of
each is as decided.

| # | Fork | Arms | Measure | Direction |
|---|---|---|---|---|
| 1 | `hundred-days` | as given (the lock); count-up (every ten days a bar) | The share of the days deck's fights where the tally changes the line: a lock that catches past the bars, or day-bars that hold a rattle the bars alone would not | The owner at stop 1 (LN7, L75). Both built and logged; the share is shown to him beside each |
| 2 | `burst` | half its nerve and a harder hit that turn; stays at its nerve (draft-1); half its nerve and a quarter braver (draft-3's price for a run-out) | With health carried over the act: the greedy player's health left against the search's; and the share of fights that burst at two presses running | The widest gap whose share of fights bursting twice running stays under one in twenty for the searching player. Never a softer burst (the bold judge) |
| 3 | `strain`, on two axes | Strain against nerve: as drafted (about two thirds); a quarter lower; a quarter higher. Size, every thing's nerve and strain together: as drafted by act (10.5); a fifth lower; a quarter higher | The share of the reference player's turns with a card kept in hand; the plays-everything player's acts cleared against greedy's, with health carried. For size: with the deck an act leaves (seventeen cards after Act 1, about twenty-four after Act 2), against the next act's things, the fights the plays-everything player wins beside the reference player's, the fights a plain deck of that size wins beside a route deck's, and the turns a won fight takes | Kept in hand on between a third and four fifths of turns (draft-3's band), with plays-everything clearing fewer acts than greedy. For size: the widest gap between the two players at which a won fight takes no more turns than Act 1's does with the starter, and at which the plain deck of that size loses fights a route deck wins (round 3: at the sizes drafted the decks of twenty-four all win; 7.2) |
| 4 | `rattle` | 1, 2, 4; 0, 2, 4 (draft-1); 2, 2, 2 | The share of turns the door is held of those it could be; days earned by rattle a fight | Held between a fifth and a half; a class that changes the share |
| 5 | `dare` | a bet by card, paid in prize money; two shut in for every dare, paid in two cards (draft-1) | On whole runs: the share of dare cards in hand that are played; the share won; health lost to forfeits a fight; what the prize money bought | Played between a fifth and four fifths; a run with dares ends no poorer in health and cards together than the same run with plain finds |
| 6 | `megaphone` | aimed cards only; any card at the nearest thing (draft-3) | The Hype deck's bursts a fight, and its fights won, beside its route reading | The arm that clears the line with fewer bursts a fight than the pot deck's |
| 7 | `hidden` | a hider found by an aimed card; nothing hidden | The share of a fight's intents hidden; the share of hiders found before they first act | Found before acting more often than not, or Found You! is cheaper |

T5's gate leaves at most two open. Fork 1 is the owner's and stays open to stop 1 whatever is measured. Round 3 took out fork 8 (`full-house`: the cards of a held door are no route, 7.4); the forks are seven.

## 16. Every name, checked

- `belongs.py check` and `entries.py check` on this file: both exit 0.
- Every card, trophy, status and rule word here was held by hand against the SCP Wiki's entry titles, from a T2 seat's
  extract of the series pages (20,572 titles and alternate titles). Three hits were changed: the card Time Flies (an
  entry's title) is Jump Cut, and the card's number is Loud, not Noise or Quiet (both titles; noise is also delve's
  word). The class words Safe and Euclid are entry titles too; they are the setting's general words, credited to the
  wiki (story 5.6), and never on a control.
- Mystery Box (draft-4) and Odd Couple (draft-1's trophy) are not used: the first is an entry's title, as draft-2's
  seat found, and the second is a well-known work's name.
- Round 3 named no card, trophy or status.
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
| Energy | buildable: keep draft-1's chalk. rows: drop it unless the pen needs a price. bold: noise is the price | No energy; a card's price is its Loud number | The pen does need a price (14.4's last row: at draft-1's strain, playing everything wins 97.8%). Noise is that price once strain is real. Round 2's referee found it bound only a deck short of bars; with panic (round 3) the player who plays every card wins 5.3% (3.4%) of fights with the starter, at most 40.3% with any grown deck at Act 2's or Act 3's size, and no act, and the search keeps a card back on 75.3% (75.3%) of turns | Give the economy three a turn. The tin then shows it, and fork 3's strain comes down a quarter |
| A card's word to a module | buildable: `mech` in the card slot. Drafts 2, 3, 4: the `cardPlayed` hook | `mech` in the card slot | A card's words stay written from its operations, and the scaling measure reads operations as data | File `cardPlayed` with its first reader and its test |
| The class | rows: what holds a thing (draft-3, draft-codex). buildable: a number the cage must beat | A number and a behaviour: strain, and the rattle on a held door | "Keter means it gets out" is the rattle; a procedure by class asked for rules the engine has no path for | Give Keter a rule of its own (held only by the lock): one promise and its test |
| The hundred days | rows, bold: played, draft-1's or draft-4's. buildable: draft-2's at home is the cheap one | Draft-1's lock, played; cells keep the days they went down with | 4.1: the lock caught past the bars in 87 fights of 320 | Section 4.2's variant, by the owner at stop 1 |
| How a day is earned | rows, buildable: a day for each bar rattled away. bold: every held thing rattles, and the scarecrow stays | Both | 14.4: a free hold is held on 56% of turns | Fork 4 |
| The pile-in's count | all three: things gone in on this press | Things in the pen, and no route: round 1 struck it, round 2 put it back on fights read beside the starter, and round 3 struck it again beside a plain deck (7.4) | Round 2's reading: the two counts read the same in every fight the simulation plays. Round 3's: under plain at every size (7.4) | A3 builds a route on a count that reads a crowd and a boss alike |
| Lockdown | buildable: drop it as a route. bold: give it a price and a height | Dropped as a route | It read 1.46 in its own draft; three routes clear without it | Bring it back at A3 on the bold judge's count (kept bars rattle with every thing they ever held) |
| The dare's cost | bold: too soft; each open dare should raise the next. rows, buildable: take it as written | The step is taken. The pay was changed and the bet named by the card | 14.5 | Fork 5 |
| The pot's reach | draft-1's fork (every loose thing, or one); bold: keep every loose thing | Every loose thing | The cost is the payoff's own fact; its bursts show it | Make it the thing it is offered to; the route then asks less |

## 19. What T4 builds first, and how each promise is proved

### 19.1 What T4 builds, in order

> **As built (T4).** The asks are answered (X4-contract, "What HR-A added"), so no stand-in is needed for core's
> verbs: the pen's port (`yard/games/beast/mechanics/pen/port.ts`) is built on core's own (`loseHp`, `healEnemy`,
> `hesitate`, `defeatEnemies` with "caged"). The pure press stays. `PressFn` reads and writes the fight only through
> `PressPort`, so the press's promises are proved on a fake room and the module runs the same function on the real
> port. The plan, the forks, the shared types, both tunings and the 32 card kinds were written first, as the contract
> the units build to. The probe's statuses are Shaken and Riled, and its Hall Monitor shuts and its night guard cuts
> (section 11's note).

1. **The three asks** `T3-caged`, `T3-zero-say` and `T3-card-mech`, already filed. Until core answers, the pen's
   press runs behind a port, as delve's Work did, with a stand-in for each verb.
2. **The press**, one pure function of the pen's state, the things, the door's setting and a port: section 2.4's four
   steps, then the rattle, then the scarecrow. Every promise of the pen is proved on it first.
3. **`pen` and `dare`** on the contract (section 11), with `value` and `scales` written with the module (LN14).
4. **The probe pack** in place of the scaffold's, at this file's draft numbers: the starter, section 3's 27 pool
   cards, the simulation's eight kinds of thing and eight fights (14.1, at round 3's sizes), the statuses of 7.5 that those cards use, the ten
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
| 4 | The pen holds while its bars are at least what everything in it pushes with. Short, it bursts: the bars are gone, and everything in it is out, acts that turn half again as hard, and falls back to half its nerve, its panic gone (T7 r4). | Bars equal to the push hold; one fewer bursts. After the burst the bars read 0, each thing is at half its nerve with no panic and does not run in at the next press, and its hit that turn is the forecast's |
| 5 | A shut door catches everything in a pen that holds, as one cell. Its bars go with it and a new pen stands with none. A held door costs each thing in it its next move. | Two things shut in: one cell of two, bars 0, both gone. Held: both stay on the row and neither acts |
| 6 | Every held thing rattles the bars by its class as the things' turn ends, and a day is chalked on the door for each bar it takes. | A Safe, a Euclid and a Keter held: seven bars gone, seven days. With three bars up: three gone, three days |
| 7 | At each turn's start each loose thing takes one Fright for each thing in the pen. | Two held, one loose: it takes 2. None held: 0 |
| 8 | A door with a hundred days on it locks on whatever is in the pen, whatever the bars (as given). In the variant there is no lock, and every ten days are a bar rattling cannot take. | At 99 days a short pen bursts; at 100 it is caught. Under `count-up`, 100 days hold ten strain with no bars and nothing locks |
| 9 | Days last the fight, and the pot lasts until something takes it. Days rise only by bars rattled away, by day cards played while someone is behind the door, and by the Tally Stick as a door shuts, never by a turn passing and never otherwise on an empty pen. | Ten turns with an empty pen and no card: 0 days. A Week Goes By on an empty pen: 0 days, and its bars. The same card with a moth held: 7. A shut door: the next pen's door starts at the same tally |
| 10 | A thing at half its nerve or more hits a quarter softer, read as it acts. | A hit of 8 lands as 8 at one under half, and as 6 at half. A thing scared past half this turn hits softer this turn |
| 11 | What the screen shows before the press is what the press does. | Over the probe's walks: for each of the two payloads, the `mech` events of `endTurnPlan` (runners, burst, lock, catches) equal the events of the press that follows |
| 12 | The fight is won only when the last thing is shut in. A held thing is not caught. | The last thing held: the fight goes on. Shut: won |
| 13 | The first hand of a fight holds a quiet Block card when the deck has one. | Twenty shuffles of the starter: every first hand holds Lean on It or Duck, and the draw pile's cards are the same cards |
| 14 | A hider's intent shows from the moment a card is aimed at it. A card's Loud number alone does not find it. | Lights Out: still hidden. Surprise! on it: shown, and it stays shown |
| 15 | Megaphone works only through a card he aims at a thing. | With Megaphone down and Hype 5: Surprise! frightens its target 5 more; Put Up Bars frightens nothing more |
| 16 | A dare names its bet. It is judged at the end of the turn after it is taken, or as the room clears. Won, it pays prize money. Lost, its forfeit lands at the start of the turn after, or at the first turn of the next fight. | Four fights: a dare met next turn; one missed; one met as the room clears; one missed as it clears, whose forfeit is the first thing the next fight does |
| 17 | Each dare open when another is taken raises the new one's forfeit. Nothing refuses a dare. | Three dares in one turn: their forfeits rise by the step, and all three are open |
| 18 | `dare` writes none of `pen`'s state. | 11.3's test, on the pair of modules |
| 19 | A cell pays prize money by the square of its head count as the fight closes, and nothing else: no pay reads the days on a door or the turns a fight took. | Cells of 3, 1 and 1 pay 11. The same three cells shut on turn 3 and on turn 30, with no days and with a hundred on the door, pay 11 each time, and the fight's reward is the same |
| 20 | `progress` never falls. | A burst after a catch leaves it where it was. `mechanic.contract`'s probe reads it too |
| 21 | The Porter's *After you* opens the pen. He walks into an empty pen the Beast holds open when nothing else is loose. | A held pen of two: his move bursts it. Alone with him, door held: he is in the pen; shut: caught |
| 22 | Each turn he draws half his deck by count, rounded up on the fight's odd turns and down on its even ones, and never fewer than five. So a card found never makes another card come round less often, and a card that draws adds to this hand and takes nothing from the next. | Decks of 10, 11, 17 and 30 draw 5 and 5, 6 and 5, 9 and 8, 15 and 15; a deck of 8 draws 5 a turn. Over ten turns with no card that draws, every card of a deck of ten or more is drawn exactly five times; under `hand: "five"` a card of the deck of 17 is drawn twice. The starter with Read Me the Rules, played on turn 1: he holds 8 cards that turn and draws 5 on turn 2 and 6 on turn 3 |
| 23 | No card is played twice in a turn: a card played joins the discard pile as the turn ends. | The starter with three Read Me the Rules, all three played in one turn with the pile run out: the shuffle that follows holds none of them, and the turn ends after at most thirteen plays |
| 24 | Fright past a thing's nerve is panic: in the pen it pushes with its strain and with every point past its nerve, until a burst spends it or Duck calms it (T7 r4). | A moth of nerve 8 and strain 6 at Fright 8 is held by 6 bars. At Fright 11 it bursts 8 bars and is held by 9. After a burst it is at Fright 4 and pushes with 6 again |
| 25 | What a thing takes of the prize, it does not push with. | A thing of nerve 29 and strain 18 at Fright 17, with a pot of 12: it runs in, the pot reads 0, and 6 bars hold it. The same thing frightened to 29 with no pot needs 18. After a burst it pushes with 18 again |

### 19.3 The deliberate breaks

T4 makes each break and shows the check that catches it.

| Break | Caught by |
|---|---|
| `dare` takes a bar off the pen when it bills | The engine's L62 comparison; promise 18's test |
| A thing at zero is removed as killed | Promise 1's example |
| A day chalked for a turn passing, or by a day card on an empty pen | Promise 9's example |
| A pot that stays whole after it brings a thing in | Promise 3's example |
| A hand of five from a deck of seventeen; a hand that is smaller the turn after a card that draws | Promise 22's example |
| A thing past its nerve that pushes with its strain alone | Promise 24's example |
| A thing that took the prize and pushes with its whole strain | Promise 25's example |
| A trophy for a hundred days on a door, or any pay that grows with the turns a fight took | Promise 19's example |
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

> **As built (T4).** The plan is `yard/games/beast/bible/plan.ts`; where this table and the file differ, the file
> holds. It adds `scalesSaid`: for each count the pen's `scales` names, the words a card's text says it grows with,
> which `mechanic.scales-said` reads at every tier. For the statuses row: the probe pack's status table is Shaken and
> Riled (with Grit, Exposed and Bleeding stated for the search's leaf, ask `T4-leaf-statuses`), Hype and Hiding are
> the pen's own counts, and a held thing loses its move by core's `hesitate`. Jumpy, Jitters and Netted come with A3's
> cards that apply them.

What the next stage writes as data in `yard/games/beast/bible/plan.ts` (export `plan`, a `Plan` of
`yard/harness/checks/types.ts`), where the checks read it. No identifier carries the title or the hook: the modules
are `pen` and `dare`.

| Part | What it holds |
|---|---|
| **The modules** | `plan.mechanics`: `pen` (defining), `dare` (risk). `secondWay: false` is the `pen` module's own member |
| **The promises** | `plan.promises`: the twenty-five of 19.2, in order, from a `PROMISES` list (promise N is `PROMISES[N - 1]`) |
| **The forks** | `bible/forks.json`: the seven of section 15, each with its arms as content paths, its measure, its direction, its player (the reference player: the engine's searching player with the modules' `value`) and its population, written before anything is measured |
| **The growth systems** | `plan.growth`, four: "the deck: cards of each route, found and bought"; "Ruth's pages: a card's better face"; "trophies: what feeds a count, lifts a limit of the pen, or leans into dares"; "the block: cells that pay by the square of their head count" |
| **The routes** | `plan.archetypes`: `pot`, `days`, `hype` (7.1; round 3 struck `full-house`). A card's route is its `mech.pen.route`. Each route's scalers and counts are the `scales` words of 11.1: the pot ("the pot"), the hundred days ("days on the door"), Hype ("your Hype"). Each is read in fights beside a plain deck of its size (7.2); the pot and Hype are read in the measure's shape too |
| **The map** | The content's `map`, as 10.6 writes it, with A1's test that every seed's act meets it. Not a field of `Plan` |
| **The risk resource** | Not a field of `Plan`. Dares: the open dares, the forfeits due and what is owed are `dare`'s state (11.2) |
| **The statuses** | Not a field. The pack's status table holds Shaken, Riled, Jumpy, Waiting, Jitters, Hiding, Hype and Netted (7.5). Block is the chassis's. Fright is the chassis's health under the word "nerve" |
| **The hub's places** | `plan.hub`: none of the module's. The story's rooms: the bunk room (Rest), the tray lift's hatch (Shop), the block and Cell One (home) |
| **What a check counts** | `plan.counts`, what this plan itself promises: `acts` 3; `people` and `bosses` as `bible/story.ts` names them; `archetypes` 3; `scalers` 11 (every card 11.1's `scales` gives a growth word: the nine of the three routes and of a held door marked in section 3, and Head Count and Mixed Company); `growth` 4; `promises` 25; `forks` 7. And the probe pack's sizes, which T4 writes as it builds it: `cards` 32 (the starter's 5 and 27 of the pool), `enemies` 8 kinds, `encounters` 8 fights (5 plain, 2 hard, 1 boss), `relics` 10. The game's pool, relics and encounters are A3's and A4's to write here when they write them; the harness's content plan is the target `content.counts`, and no number of it is copied |
| **Acts built** | `plan.built`: absent. The first act by the join and every act by the integration, as the graph has it |

## 21. The owner's rows and the lines carried

| Row | Met by |
|---|---|
| L13-story, L13-style | Built on the story's synthesis (T2 r4) and the kept style (`gloss`, T6 r2): the cage, the chalk, the door, the camera, the net, Nan's three, the Porter's manners, the play triangle. Where the style drew something the mechanic does not have (the tin of energy), ask `T3-pen-screen` says so |
| L17 | One defining mechanic, the pen, before any content. T4 replaces the scaffold's pack from it |
| L5, L80 | The reference read for its reasons: a turn is new when it changes what is scarce (section 1); runs go off where two systems multiply (section 6). One card pool |
| L9 | Section 6: four growth systems. A card found is growth and never a cost by the deck's size (2.2, 14.9) |
| L21 | 7.3: three trophies that lift a limit of the pen and keep a price |
| L25 | Three routes (7.1), the cards of a held door (7.4), and dares |
| L26 | 2.2 and 14.9: a card that draws adds to this hand and takes nothing from the next, so each brings the deck round more often; one is worth more than a card that does nothing and two more than one |
| L42 | 2.7 and story 6.5: the run is lost with his health, and nothing in the mechanic gives a way back |
| L75 | Section 4: the hundred days fire a rule at a known count, as the owner's example gives it; the variant with no rule at any count is built beside it and the owner picks at stop 1. Nothing else counts down, and no fight has a cap of turns (14.1) |
| L76 | Section 6, promise 19 and 14.10: nothing is paid for the days on a door or for the turns a fight took, and a room held to the hundred earns less than the same room caught at once. `secondWay` is false and a cleared room pays nothing more |
| L122 | 7.5: what rides Fright over time, and whose partner it is |
| L123 | 10.5: what grows by act, and the number the player's growth must meet |
| LN21, LN22 | 10.6: the Site's plan as the content's `map`: its kinds, rows, widths, weights and spacing, with what a seed's plan holds; the two bunk rooms under two words |
| LN31 | Section 24: the nine findings, each with what changed. A card that does nothing still costs the starter nothing (14.9) |
| LN32 | Section 25: the pen, its door, the cage, the hundred days, the dares and the map are kept; five other answers were read before panic was taken (14.4, 14.6); what keeps quiet scarce and what a route gives are rules (2.1, 2.4, 7.1); the five proofs are in 7.2, 14.8, 14.9 and 14.10 |
| LN33 | 10.6: Hard rooms stand from the story's row 7 (`from: { hard: 6 }`), no lower than their pieces |
| L27, L28 | 7.5's table; 7.3's Mixed Bag and the two variety cards |
| L133, P1 | 7.6; each route's cost is its own and nothing is capped |
| P17 | Section 23 ends with what was done and what is open |
| B5.14-office | 10.3 |
| LN7 | Section 4: as given, dated, the hundred unmoved, the variant beside it |
| LN10 | Section 3: a format beside every card |
| LN12-cage | Promise 1; nothing has health to lose and nothing leaves but by a shut door |
| B5.25-kind | Section 13's last line |
| B1.4-risk-relics | Section 5's three trophies |
| LN13, B5.24-routes | 7.1 and 7.2: three routes, each with its scaler, what it asks, what it gives that plain cards do not and its cost, each read in fights beside a plain deck of its size, and two in the measure's shape. None pays for being played last |
| B5.16-own-turn | Section 1 and 7.2: the turn is not "play the hand" for any deck: the player who plays every card loses with the starter, the plain deck and each route deck |
| LN14 | 11.1's `scales`, for T4 to write with the module |
| LN19 | Section 1; 2.1's old things; the scarecrow |

## 22. Decided in this seat

Each can be undone; section 18 holds the eleven that answer a judge.

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A thing's strain is about two thirds of its nerve | Draft-1's half | 14.4's last row: at a half, with no energy, playing everything wins 97.8% of fights and 15 acts of 20 | Fork 3 |
| A burst leaves things at half their nerve, angry for a turn | Draft-1's: at their nerve | 14.4: draft-1's widens greedy's gap by 4 points and can lock a fight | Fork 2 |
| Megaphone works through aimed cards; Hype has a reader for bars | Draft-3's Megaphone | 14.4 | Fork 6 |
| Round 1: the full-house cards are not a route, and read things in the pen. Round 2 overturned the first half and round 3 restored it (7.4) | A fourth route on the judges' count | Round 1's long room read it flat and could not tell; beside the starter it penned bosses; beside a plain deck of its size it is under it | 7.4 |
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
| **Round 2.** Four routes: the full house is one, read in fights | Three routes, as round 1; or two, counting only what the long room reads | 7.2: 36 bosses of 40 at Act 2's size where the starter wins none | Take `full-house` out of `plan.archetypes` (round 3 did: 7.4) |
| **Round 2.** The acts' sizes are drafted here: half again and twice, hits by less | Left to A4 with no number | 14.8: at those sizes the deck Act 1 leaves is about right for Act 2 and short for Act 3 | A4 and A6 set the game's; fork 3's second axis measures it |
| **Round 2.** The plan's widths and weights are drafted here, and a Rest room is two kinds until the map offers a choice in one stop | Left to A1, as the story left them; one Rest kind, waiting on the harness | 10.6: 300 plans made with the core's own maker, none with a fault | A1 changes them in the content; one kind once `T3-map-rules` is answered |
| **Round 2.** What the screen shows before the press is `endTurnPlan`'s events, and `endTurn.forecast` is absent | Ask the harness for a forecast that lists a module's events | The forecast member lists card fires, and the press fires none; the plan already carries the pen's events | File the ask, with its first reader |
| **Round 2.** The example fight is the starter and one find | Round 1's three finds | With three finds and the new hand that fight ends on turn 2 and asks nothing | `--deck "Last to Leave,Steel Bars,Found You!"` |
| **Round 3.** Fright past a thing's nerve is strain (panic) | A hand of five with unplayed cards kept; panic from noise alone; noise that reaches the held; the din; energy, as section 18 offers | 14.4: with panic the player who plays every card wins 1.3% to 40.3% of fights with a grown deck where round 2's won 99%; each other answer leaves that player winning, or takes the careful player down with him | `panic: "off"` in the pen's tuning |
| **Round 3.** What a thing takes of the prize, it does not push with | Round 2's pot; a prize that waits for the bars | 14.4: round 2's pot wins no boss under panic at these sizes | `prize: "pushes"` in the pen's tuning |
| **Round 3.** Three routes: the cards of a held door are no route | Four, as round 2 | 7.4: beside a plain deck they read under it at every size and number tried | Put `full-house` back in `plan.archetypes` |
| **Round 3.** A route's deck is read as the plain deck of its size with five finds swapped for the route's | Round 2's decks of seven route cards | Those decks carry none of the Block the plain finds do, so the reading compared Block and not the route (14.6, item 12) | `specs/beside.json` names the decks; any deck can be read with "+A|B|C" |
| **Round 3.** The sizes: Act 1's things at 0.85 of round 2's; Act 2 at three times and Act 3 at four, hits a quarter harder and half again | Round 2's half again and twice | 10.5 and 14.4: at round 2's sizes the plain deck of seventeen wins every fight, and under panic the starter cleared 11 acts of 20 on round 2's things | A4 and A6 set the game's; fork 3's second axis |
| **Round 3.** Six card numbers: the three plain finds smaller, Read Me the Rules quiet, A Week Goes By with Block 4, Day One Hundred by the whole count, Crowd Barrier twice his Hype | Round 2's numbers | 14.4, a row each; 14.9 for Read Me the Rules | A3 writes the game's pool |
| **Round 3.** The hand goes by count, and a card that draws takes nothing from the next hand | Round 2's hand by the pile | 14.9: by the pile, two Tally cleared fewer acts than two cards that do nothing | `hand: "five"` is still the owner's overrule of the whole hand |
| **Round 3.** Nothing is paid for the days on a door | The referee's remedy: a trophy only for a lock that catches a pen the bars could not have held | 14.10: both pay the held room nothing; the first cannot be waited for | Name the trophy in 7.3 and its test in promise 19 |
| **Round 3.** Hard rooms from the story's row 7, at weight 16; the two bunk rooms worded Rest and Read | Hard pieces for rows 4 and 5 (LN33's other arm); one word | 10.6: 300 plans with no fault, every one with a Hard room; the story's pieces stay where it put them | A1 changes the content |
| **Round 3.** No cap on a fight's turns in the simulation | The cap of 25 | 14.7: twelve of the plain deck's seventeen lost fights at Act 2's size were fights at the cap | `TURN_CAP` in `sim.py` |
| **Round 3.** The din and a prize that waits are not taken, and no fork is added for them | A ninth fork | 14.4 and 7.2: neither parts decks of twenty-four | Add the fork with `DIN_FREE` as its arm |

## 23. Done and open

Done: one mechanic, the pen, with noise as a card's price, panic as what makes that price bind every deck, and a
hand of half the deck by count; its risk module; four growth systems; three arranged routes, each with a rule for
what it gives that plain cards do not, each read in fights beside a plain deck of its size at Act 2's and Act 3's
sizes on two seed pools, and two in the measure's shape; what grows by act; the run on the Site's plan as the
content's map, made 300 times with the core's own maker as merged; the hundred days as given and the variant;
the example fight; the contract for both modules with the L62 test; thirteen asks filed, one of them in round 3
(`T3-pen-push`);
twenty-five promises with their proofs and the breaks; seven forks with measures; the plan; a simulation of six
players over the same fights, with each changed rule read both ways.

Open, worst first:

1. **A plain deck that keeps finding outruns the sizes drafted.** At twenty-four cards the plain deck wins
   99.7% (100%) of Act 3's fights and each route deck no more (7.2). Under a hand of half the deck, size is
   still most of a deck's power; panic binds the careless player and not this. A4 and A6 size Act 3 for the deck
   Act 2 leaves, fork 3's second axis measures it, and the hand is the owner's to overrule (`hand: "five"`).
2. **Hype is the nearest route to plain.** At Act 3's size its deck wins 94.4% (91.6%) and 22 (14) bosses of 40 against the plain
   deck's 91.6% (89.7%) and 13 (7): above it on both pools, by the least of the three. Megaphone's overshoot is its own cost and its
   pilot's hardest lesson.
3. **The harness's measure has not read this game**, and as built it cannot read the hundred days: its player
   never holds a door, and its base is the starter where this game's hand grows with the deck (`T3-routes-shape`,
   `T3-routes-size`). `bold.spike-proved`, `bold.routes` and `bold.one-route` wait on it.
4. **Core asks stand between T4 and the engine**: `T3-caged`, `T3-zero-say`, `T3-card-mech` with `T3-card-aim`,
   `T3-played-out`, `T3-plan-about`. T4 builds behind a port until they are answered.
5. **The simulation's player misplays some finds**: Everybody Back In, Found You!, Room for One More cost the starter the most acts
   at Act 1's size, where a card that does nothing costs none (14.9). And boss counts turn on the pilot (14.7).
   T5 reads both on the engine.
6. **Three cards that draw are a steep stack** (14.9). A3 sets how many the pool offers.
7. **The gate's queue of six is beyond every deck of seventeen** at the sizes drafted (7.2). A4 sizes it.
8. **The map**: a Rest room's choice in one stop and a least count of Hard rooms wait on `T3-map-rules`; a plan
   marks three or more Hard rooms on a little over half the floors (10.6).
9. **The acts' sizes are drafts on a multiplier.** A4 and A6 set them; fork 3's second axis measures them.
10. **The dare's prize is counted and not priced.** No shop is simulated (fork 5).
11. **The hundred days are the owner's pick** at stop 1 (fork 1).
12. **A hand of fifteen** has to fit the fight's screen, and the pen, its cages and what each thing pushes with have
    to be drawn (`T3-hand-fan`, `T3-pen-screen`, `T3-pen-cage`, `T3-pen-push`).
13. **Hidden intents, Jitters, the Director and the Porter are directions**, not simulated.
14. **The titles list is not in the lane**; no card was named in round 3 (LN30 is A3's).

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


## 25. Round 3: what changed, finding by finding

Round 3 answers the six findings of round 2's referee (`run/results/T3/r2/p0/referee.md`), as LN32 sets the work,
and LN33. It keeps the pen, its door, the cage as the only way out of a fight, the hundred days as given, the
dares and the map of 10.6. Nothing else was changed but what those changes made untrue. Numbers are dev seeds with
confirm in brackets, the searching player unless said. Round 2's are that round's own, on its sizes and decks.

| # | The finding, or the note | What changed, and where | Round 2 | Round 3 |
|---|---|---|---|---|
| 1a | Quiet is scarce only for a deck short of bars: the player who plays every card won with plain cards | **Panic**: Fright past a thing's nerve is strain (2.1, promise 24). Five other answers were read beside it (14.4) | Plays-everything with the plain deck of seventeen: 99.1% of Act 2's fights and 95.0% of Act 3's | 5.9% (6.6%) and 2.8% (1.9%); with any deck at either size 1.3% to 40.3%, and no act cleared |
| 1b | A plain deck of a route deck's size beat every route deck | What a route gives is a rule for each (7.1): the prize is not pushed with (2.4, promise 25), the lock holds whatever the push, Hype is Fright and bars from one count (Crowd Barrier twice his Hype). The routes are three (7.4). A route's deck is the plain deck with five finds swapped (7.2), and A Week Goes By guards him. The sizes moved (10.5) | Fights won and bosses of 40, Act 2 then Act 3. Plain 100% and 40; 100% and 40. The pot 95.0% and 25; 85.6% and 7. The days 98.8% and 36; 81.2% and 1. Hype 95.9% and 27; 85.0% and 8 | Plain 95.9% (95.3%) and 27 (25); 91.6% (89.7%) and 13 (7). The pot 99.7% (99.7%) and 39 (39); 97.2% (97.5%) and 31 (32). The days 99.7% (100%) and 39 (40); 99.1% (98.1%) and 39 (38). Hype 99.1% (99.4%) and 37 (38); 94.4% (91.6%) and 22 (14) |
| 1c | One card, Steel Bars, lifted the starter far more than the next | Under panic a short deck wants quiet bars and Block, and several cards give them; Steel Bars is 10 (14.9) | Added alone at Act 2's size, fights cleared of 7: Steel Bars 5.95, the next 4.45, a card that does nothing 1.55 | Fights won of 320 at Act 2's size: A Week Goes By 248 (240); Hold the Door 235 (233); A Prize Nobody Asked For 232 (231); Steel Bars 230 (232); a card that does nothing 145 (151) |
| 2 | Holding a whole room and pressing play thirty times earned a trophy | Nothing is paid for the days on a door or for a turn passing (section 6, promise 19). The held room is a player in the simulation, and the cap that hid it is gone (14.10) | A trophy in 40 rooms of 40 for 8.7 health | No pay. The held room clears 143 (136) rooms of 200, loses 16.8 (13.8) health where the search loses 6.3 (6.3), and its prize money is 4.49 (4.14) a room against 4.75 (4.62) |
| 3 | A card that draws was worth less than a card that does nothing | The hand goes by count, so a card that draws takes nothing from the next hand (2.2, promise 22); Read Me the Rules is quiet (14.9). L26 is named and met | An act of 20 at round 2's sizes: one, two, three cards that do nothing 18, 19, 19; Read Me the Rules 11, 14, 13 | Fights won of 320 at Act 2's size: cards that do nothing 145 (151), 142 (136), 150 (143); Read Me the Rules 201 (202), 246 (253), 298 (301) |
| 4 | The two bunk rooms shared one word on the plan | Two words, Rest and Read, until one stop offers the choice (10.6) | "Rest" for both | "Rest" heals; "Read" raises a card |
| 5 | Nothing rode Fright over time | 7.5 says what it is under panic and whose partner: quiet Fright for a deck that holds a door, the hundred days' | One unnamed pool card | A status with its route; the two cards are A3's to name; not simulated |
| 6 | Small things | Nan's three are one for each of three routes (7.3); `plan.counts.scalers` is 11, the cards 11.1's `scales` gives a word (section 20); 14.7 says boss counts turn on the pilot; 10.6 no longer says the full house is paid at the gate | Four small faults | Mended |
| LN33 | A hard room on row 4 or 5 held no piece | Hard rooms stand from the story's row 7 (`from: { hard: 6 }`), at weight 16 (10.6). The map's rules as merged also give Stores as a prize, Fight and Unknown dealt on entry, a piece's lowest row and a follow-up, and a scene by row, and 10.6 writes them | One plan in twenty broke (the owner's count); 3.1 Hard rooms a plan | No fault in 300 plans on the lane's own maker; 2.6 Hard rooms a plan and none with none |

**Rules changed in round 3**, each with its name in the pen's tuning and its reading the other way in 14.4: panic
(`panic`), the prize that is not pushed with (`prize`), and the hand by count (within `hand: "half"`). **Rules
taken out:** the trophy for a hundred-day cell. **Routes:** four to three. **Numbers:** six cards (section 3),
every thing's size (10.5, 14.1). **Kept as LN32 asks:** the pen and its bars, the door held or shut, the cage as
the only way out, the hundred days as given with its variant, the dares, and the map of 10.6 but for LN33's rows.

**What is not proved** (section 23, items 1 and 2): at twenty-four cards a plain deck is level with the route
decks at Act 3's size as drafted, and Hype's margin over plain is the thinnest of the three.
