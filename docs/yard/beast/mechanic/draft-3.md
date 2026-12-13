# The cage: draft-3 of beast's mechanic, round 4

Stage T3 (mechanic), round 4, seat draft-3, 2026-12-12. A blind draft: it has not seen the other drafts of this round.
The game is *Everybody Back In* (`beast`). Its story and style stand as built (LN192): this draft relies on the story's
synthesis (`docs/yard/beast/story/synthesis.md`, "the story") and changes nothing in it. It replaces round 3's mechanic
(`synthesis.md` beside this file, "v0.5"), drafted fresh from the owner's words of 2026-12-12 (LN170 to LN180, LN187)
and the maintainer's LN189, LN194, LN195 and LN199.

Every number of a card, a thing or a rule here is a draft number, set so the simulation's players spread. No target's
number is written here: targets live in `yard/harness/targets.ts`, and the simulation reads them there. The simulation
is in this seat's scratch folder (`pnpm yard stage scratch T3 --game beast --round r4 --part p0 --seat draft-3` prints
it): `sim.py` (the rules, the players, the long room), `example.py`, the specs `spec-*.json`, their results `out-*.json`
and `out-*.txt`, and `run-all.sh` and `run-more.sh`, which ran each table under a lease of the yard's worker lock.

## On one page

- **What is scarce in a turn:** bars at the moment things bolt. Every scare is loud and frightens the whole room, a
  thing bolts into the cage the moment its Fright reaches its nerve, and whatever is already behind the bars rattles at
  every loud card after it.
- **The turn.** Draw five. There is no energy: play any of them, in any order. A card does its act (scares one thing,
  puts up bars, guards him, raises his Hype) and many are **Loud** by a number: every loose thing takes that much
  Fright. Then press play with the door set to **shut** or **open**.
- **A fight ends in a cage** (LN12 (3), LN194). Nothing is killed. A thing at its nerve is in the cage. A shut door
  takes everything in the cage out of the fight. The room is clear when the last thing is shut in.
- **Fewer counts, each with one job** (LN172, LN174, LN189). On a thing: its nerve bar, its push, its intent, its
  Jitters. On the cage: bars over push. On the Beast: health, Block, Hype. The pot and the days on the door are gone
  from the fight (section 5).
- **No safe place to wait** (LN179, LN180). Things in an open cage still act. Every loud card rattles them. The things'
  hits grow as the fight runs. A cage that is short at the press breaks.
- **Two core mechanics, done whole** (LN177, LN189): **Fright** and **the cage**. Hype multiplies Fright's loud makers.
  Jitters is its quiet maker. The Loud number is the price ordinary cards pay, and two counts read it.
- **Three routes** (L25, LN13): **Loud** (Hype), **Quiet** (Jitters) and **the Crowd** (what is held in the cage). With
  each thing's nerve ten times, Loud and Quiet clear the growth line with their partners and fall under it alone and
  among random cards. In the measure's own shape for a game whose things stay at 0 (the room refilled as it clears) no
  route clears it: the cage's bars a turn bind first (section 8.2; ask T3-refill-line).
- **Four growth systems that multiply** (L9): the deck, Ruth's pages, trophies, and prize money spent at Nan's hatch.
- **What the simulation says** (section 15). The random player wins 13% of Act 1's fights with the starter, the greedy
  player 97% and the searching player 99%. At Act 3's size the Loud deck of seventeen beats the boss 7 times of 20
  (3 on confirm seeds) where the strongest plain deck beats it once (none on confirm).
- **What it costs.** One module of middle size and one small one, on the members HR-A already added. No new ask of core.

## 1. What is scarce, in one sentence

What is scarce in a turn is bars at the moment things bolt: every scare is loud and frightens the whole room, a thing
bolts into the cage the moment its Fright reaches its nerve, and whatever is already behind the bars rattles at every
loud card after it.

The reference game's turn spends energy on cards against shown intents. Here no card costs anything. The limit is the
room. A scare that is good alone (a big shout) sends three things into a cage built for one, and a quiet bar put up first
is what lets the next shout pay. The noise that frightens the room is the same noise that shakes the cage. So each turn
asks two questions in one hand: who should break this turn, and are the bars up before they do?

It is the Beast's character as the rule (story 5.5). He cannot do anything quietly, and the old things dread him. The
louder he gets, the more of them run, and the harder the ones already caught throw themselves at the bars.

## 2. The rules, as a player reads them

### 2.1 A thing

- **Nerve** is how much Fright a thing takes before it breaks. It is drawn as a bar that Fright fills (`Words.health`:
  "nerve").
- **Fright** never falls in a fight, except when a cage breaks (2.4).
- **Shaken.** A thing at half its nerve or more hits a quarter softer. Frightening is also defence. A thing in the cage
  is at its nerve, so it is Shaken too.
- **Push** is what a thing pushes the bars with in the cage. Its class sets it (research finding 2: a class is how hard
  a thing is to hold, never how hard it hits): a Keter pushes more for its nerve than a Safe thing. A4 sets each; the
  simulation gives each about half its nerve. It is shown on the thing as its class mark and a number.
- **It bolts at once.** The moment a thing's Fright reaches its nerve it runs into the cage, in the middle of the turn.
  No card can aim at it there (core's `aimable`, HR-A).

### 2.2 The hand

He draws five a turn, and the discard pile is shuffled in when the draw pile runs out. No card is played twice in a turn
(`Tuning.playedStaysOut`, HR-A). There is no energy: play any card in hand, in any order.

A card's **Loud** number is shown on it as a speaker and a number. When the card is played its noise lands first, then
its act. The noise does two things at once:

- every **loose** thing takes that much Fright, the card's own target among them;
- everything **in the cage rattles** by that much: its push rises by it until the press.

A card with no Loud number is quiet. The starter's bars and Block are quiet, so every deck can always build its cage
without frightening anything. That is the answer every deck holds from the first fight to a cage that is short (LN153,
LN154; 2.10).

### 2.3 The cage

One cage stands open in the room from the first turn: a frame and a few thick bars, the story's cage (story 12).
**Bars** are its one number. Cards put bars up, and they stay up while the cage stands open. The cage holds while its
bars are at least the **push** of everything in it: each thing's push, plus its rattle this turn.

### 2.4 The press

The end-turn control is the play triangle and says **End turn** (LN17, LN24). The door's two settings, **shut** and
**open**, sit by it on the cage, and the triangle names what the press will do ("End turn: shut the door on two"). In
order:

1. **The dread lands**, in this order: Spooky Music, Everybody Back In, then each loose thing's Jitters (2.7).
   Spooky Music and Jitters are quiet dread: they stop one short of a thing's nerve and never send it in. Everybody Back
   In is a scare: what it brings to its nerve bolts in now, and the cage must hold it at this press.
2. **Hold or break.** If the bars are short of the push, the cage **breaks**: every bar is gone, and everything in it
   gets out with its Fright at half its nerve. It is loose again and acts this turn.
3. **Shut or open.** If the cage holds and the door is set to shut, everything in it is caught: one cell, which leaves
   the fight (core's `defeatEnemies(es, uids, "caged")`). The bars go down the stair with the cell. If the door is open,
   what is in the cage stays there.
4. **The rattle stops.** Every push is back to its thing's own.

The screen shows all four before the press, for each setting of the door: who the dread brings to the edge, the bars
against the push, a break, who is caught (core's `endTurnPlan` with its events' `about`). What is shown is what happens.

### 2.5 The things' turn

Every thing not shut in acts on the intent it showed, the ones in the open cage too: their hits come through the bars
(LN179: a thing in the cage is not a thing that has stopped). The things' hits grow as the fight runs, as the reference's
foes do (2.10).

### 2.6 Hype

**Hype** is the Beast's count (LN175: the owner understood it). It has one way up (cards) and one way down (Cool Down).
A rule reads it: **every loud card is louder by his Hype.** A quiet card stays quiet. So Hype multiplies the room's
Fright and the cage's rattle at once: it is the route's height and its price (P1). Cards that read it turn it into a
number the screen already shows: The Unboxing into Fright, Crowd Barrier into bars, Cool Down into Block.

### 2.7 Jitters

**Jitters** is a number on a thing, set by quiet cards. At each press, before the cage is judged, a loose thing with
Jitters takes that much Fright, **up to one short of its nerve**. Jitters never sends a thing in: a scare does, when the
Beast is ready for it. A thing with Jitters pushes with half its push in the cage: it is too frightened to fight the
bars. Jitters lasts the fight.

### 2.8 The end of a fight

The fight is won when the last thing is shut in. Nothing in the cage counts as caught until the door shuts on it. The
fight is lost when the Beast's health is gone, and health carries from fight to fight (L7). There is no second way
through (`secondWay` is false).

### 2.9 Every count the fight shows, and how a first-time player can explain it (LN172, LN174)

| Count | Where it is drawn | What raises it | What it does for the player | The decision it asks, that no other count asks |
|---|---|---|---|---|
| A thing's nerve and Fright | a bar on the thing, filling | scares, noise, Jitters | full: the thing bolts into the cage; half full: it hits a quarter softer | who breaks this turn |
| A thing's push | its class mark and a number | its class; +rattle while in the cage | what the bars must hold for it | whether the bars are up before it bolts |
| A thing's intent | over it, a symbol and a number | the thing | what it will hit for | how much Block |
| Jitters | a chip on the thing, with its number | quiet cards | Fright at every press, up to the edge; in the cage it pushes half | when to set dread early and when to shout |
| Shaken, Jumpy, a prize, Hiding | chips on the thing | half its nerve; Gotcha; the prize cards; content | softer hits; more Fright taken; a lost move; a hidden intent until aimed at | (statuses, L27; behind a hover, L74) |
| Bars over push | one plate on the cage, "12 / 9", red when short | bar cards; rattle raises the push | at the press the cage holds or breaks | how many bars this turn, and whether to shut now |
| Hype | a chip on the Beast | Hype cards | every loud card is louder by it | when to get loud: with the cage empty |
| Health, Block | his plate | Block cards | as the reference's | |
| Draw pile, discard pile | the band by the hand | | as the reference's | |
| An open dare | a chip by his plate: its bet and its forfeit | a dare card | prize money if the door shuts in time | whether the bet is worth a shut |

That is nine counts at rest in a starter fight (nerve, push and intent on each thing, bars over push, health, Block,
two piles, and Shaken when it comes), against 17 in v0.5's starter fight and 13 in each reference fight read
(research 10.4). A grown deck adds Hype, Jitters and a dare chip. None is a second name for another: push is the bars'
target and Fright is the nerve's filler; Hype is loud and Jitters is quiet. Each line of the "what it does" column is
the tooltip's sentence, and the counts that matter in the first fight (nerve, push, bars over push) are the first
fight's three scripted pages, as the reference scripts Energy, Block and intent (research 10.4; Q-counts-3).

### 2.10 No safe place to wait, and no fight a person cannot leave (LN179, LN180, LN153, LN154)

The owner's line was bars first, a little Block, the door held, and no hurry, because a thing in the pen did not attack.
Each part of that line now has a price:

- **The held door.** Things in an open cage act on their intents, so holding is not shelter. Every loud card rattles
  them, so a held crowd makes the Beast's own scares a risk.
- **The slow scare.** The things' hits grow by one with each move they make (content A4 writes; the reference's foes
  grow: 8 of its 10 boss fights and 5 of its 10 elites, research 10.3). A fight left running costs more each turn. The
  bosses grow faster (10.4).
- **Bars first.** Bars stay up on an empty cage, so building first is allowed, and costs the turns it takes.

The simulation's safest slow line (quiet cards first, a loud card only when the cage would still hold, the door open
until nothing is loose) wins less and loses more health than the searching player with every deck (section 15.4).

A thing past its nerve is not a state in these rules: it is in the cage. The worst a fight can do to the player's work
is a break: the bars are gone and the things are out at half their nerve. A break cannot repeat by itself. The rattle
stops at every press, Jitters stops at the edge, and the starter's bars are quiet, so the player can always build a cage
that holds before he sends anything in. The simulation counts every fight that reached its turn cap of 60: none of the
36,800 it played (section 15.5).

## 3. Each core count by its parts (LN189, LN177)

The pool below is written for **52 card kinds** (4 starter kinds and 48 found) and **17 trophies**. At that size the
share note's section 8 asks, for each core mechanic, at least 5 cards that make or pay it (6.7% of 52 is 3.5, under the
five-card floor), at least 7 that make, pay or bear it (12% is 6.2), and 3 trophies with one that makes or pays it; and
for both together at least 8 strict and 13 wide.

| Count | Makes, by shape | Multiplies | Converts | Cashes in | Protects | Trophies | Ordinary cards that pay it as a price | Cards strict / wide, of 52 |
|---|---|---|---|---|---|---|---|---|
| **Fright** (core) | once, aimed: Boo!, Found You!, Jump Scare, Room for One More, Gotcha; spread: every Loud number, Hello, Everybody!, Lights Out; every press: Jitters (2.7), Spooky Music; from plays: Megaphone; from the cage: Everybody Back In, Look Who's Inside | **Hype** (every loud card louder); Jumpy (Gotcha); Double Take (Jitters) | Hype into Fright: The Unboxing; bars into Fright: Rattle the Bars; Jitters into Fright: Right Behind You, Nightmare Fuel; Fright into defence: Shaken | the bolt (a rule); Doors Closing; A Hundred Days | Shh! (stops the rattle a scare made) | Air Horn, Indoor Voice, Creepy Doll, Night Light, Music Box | the Loud number on every card whose act is something else (Steel Bars, Turn It Up, Hype Man, I Bet I Can and the rest) | 24 (46%) / 33 (63%) |
| **The cage**: bars, push, the door (core) | once: Put Up Bars, Steel Bars, Lean on It, Hold the Door, Room for One More, Last to Leave, I Bet I Can; every turn: Scaffolding; from Hype: Crowd Barrier; from the cage: Squeeze In; from variety: Mixed Company | Reinforce (double the bars) | bars into Fright: Rattle the Bars; bars into Block: Behind the Bars; bars into cards: Check the Locks | the shut (the press); Slam the Door (a shut mid-turn); A Hundred Days (a cell whatever the bars); Doors Closing (fills it) | Hold the Door (no break this press); Spare Padlock (a shut keeps its bars); Shh! | The One with the High Ceiling, The Old Padlock, Scaffold Pole, Visitors' Bench, Name Tags | the same Loud number: every loud card rattles the cage, the price paid whatever the card does | 23 (44%) / 38 (73%) |
| Hype (Fright's multiplier) | Turn It Up, Wait For It, Hype Man; every turn: Live; on a shut: The Crowd Goes Wild; Double Dare | the rule itself | The Unboxing, Crowd Barrier, Cool Down | (its cash-ins are its converters) | Earplugs (the cage does not hear it) | The Bullhorn, Earplugs, Ring Light | every loud card is read by it | 10 (19%) / 26 (50%) |
| Jitters (Fright's quiet maker) | Jitters, Creaky Floorboards, Bad Dream | Double Take | Right Behind You, Nightmare Fuel | (through a scare at the edge) | the edge itself | Creepy Doll, Night Light, Music Box | none: it is the one maker that bears no noise | 6 (12%) / 7 (13%) |

- **Both core mechanics together**, a card counted once: 39 strict (75%) and 46 wide (88%), against the floors of 8 and
  13 (14.7% and 24% of 52). v0.5's five counts held 28 of 32 (87.5%) between them; the share was never what was thin
  (LN189), the parts were.
- **Two core mechanics, two supporting counts.** The reference's characters keep one core mechanic or two (the share
  note, section 3). Fright and the cage are this game's. Hype and Jitters are parts of Fright, each with its own
  decision (2.9), as the Silent's poison has Catalyst and Noxious Fumes.
- **A count many other cards already read** (the share note, section 6): the Loud number. Every scare bears it, Hype
  multiplies it, the cage pays it as rattle. A card that does anything loud is in both core mechanics at once, as a Shiv
  is a card played and an Attack played.
- **Every count pays from its first point** (research 10.1): one Hype makes every loud card one louder, one Jitters is
  one Fright at the next press, one bar holds one push.
- **The relics that change how a count plays** (research 10.1): Earplugs changes when to get loud; Night Light changes
  what Jitters is for (it can send in); The One with the High Ceiling changes what a short cage means; Spare Padlock and
  The Old Padlock change when to shut.
- **What changed from v0.5's count** (the share note, 9.1): no card read the bars; three now spend them (Rattle the
  Bars, Behind the Bars, Check the Locks) and one doubles them. No card turned bars or Fright into another count; seven
  now do. No rule read Hype; one now does.

## 4. The cards

Names send up a challenge-video format or are the Beast's own words from the story. None names a real video, product or
brand (LN10, LN12 (1)). Every name below passed `belongs.py check` and `titles.py check` against the research's lists
on 2026-12-12; "Last Call" was an entry title (SCP-4482) and is renamed Doors Closing. Draft numbers. "Loud" is the
card's Loud number; a dash is quiet.

**The starter** (10 cards, 4 kinds; weak plain cards any deck could hold, LN77):

| Card | It sends up | What it does | Loud |
|---|---|---|---|
| Boo! ×4 | the host's jump at the camera | Frighten one thing 5 | 1 |
| Put Up Bars ×3 | the build before the challenge | Bars 5 | - |
| Duck ×2 | | Block 5 | - |
| Hello, Everybody! | the host's opening shout | nothing but the noise | 3 |

**The pool** (48 kinds), by what each is for. C, U, R: common, uncommon, rare. A power stays for the fight once played.

| Group | Card | It sends up | What it does | Loud |
|---|---|---|---|---|
| Scares | Found You! (C) | hide and seek at scale | Frighten one thing 9; it is found | 2 |
| Scares | Jump Scare (C) | the jump scare | Frighten one thing 4, twice | 1 |
| Scares | Lights Out (C) | hide and seek in the dark | nothing but the noise | 6 |
| Scares | Room for One More (C) | one more contestant | Bars 5; frighten one thing 4 | 1 |
| Scares | Gotcha (C) | the prank | Frighten one thing 3; it is Jumpy for the fight (takes half again from every Fright) | - |
| Scares | Never Seen Anything Like It (U) | the variety prize | Frighten one thing 4 for each different status on it | 1 |
| Scares | Doors Closing (U) | last one in | Every loose thing at two thirds of its nerve or more bolts into the cage now | 2 |
| Scares | **A Hundred Days** (R, used up) | a hundred days in a box (LN7) | One thing at half its nerve or more is shut in a cell of its own now, whatever the bars; a hundred days are chalked on its door | - |
| Loud | Turn It Up (C) | the host getting louder | Hype +3 | 1 |
| Loud | Wait For It (C) | the pause before the reveal | Hype +2, Block 5 | - |
| Loud | Hype Man (U) | the friend who shouts | Hype +5 | 3 |
| Loud | **The Unboxing** (U) | the reveal | Frighten one thing 4 for each Hype | - |
| Loud | **Crowd Barrier** (U) | the crowd at the rope | Bars 3 for each Hype | - |
| Loud | Cool Down (U) | the break between takes | Lose all Hype; Block 3 for each Hype lost | - |
| Loud | **Megaphone** (R, power) | the host who cannot be quiet | Each card you aim at a thing frightens it by your Hype as well | 1 |
| Loud | Live (R, power) | going live | At the start of each of your turns, Hype +1 | 1 |
| Loud | Slam the Door (U) | the door slammed on the loser | Shut the door now, if the bars hold. Then its noise | 3 |
| Quiet | Jitters (C) | the long wait in the dark | A thing gets Jitters 6 | - |
| Quiet | Creaky Floorboards (C) | the haunted-house night | Every loose thing gets Jitters 2; Block 4 | - |
| Quiet | Bad Dream (U) | the overnight challenge | Every loose thing gets Jitters 3 | - |
| Quiet | **Double Take** (U) | the second look | Double one thing's Jitters | - |
| Quiet | **Right Behind You** (U) | the reveal behind the contestant | Frighten one thing three times its Jitters | 1 |
| Quiet | Nightmare Fuel (R, used up) | the last night | Every loose thing takes twice its Jitters as Fright, now | - |
| Quiet | Spooky Music (U, power) | the soundtrack under the stunt | At each press, every loose thing takes 3 Fright, up to the edge | - |
| The cage | Steel Bars (C) | the cheap against the dear | Bars 12 | 2 |
| The cage | Lean on It (C) | his back against the door | Block 5, bars 4 | - |
| The cage | Hold the Door (C) | last to leave | Bars 6; at this press the cage cannot break: if it is short, everything stays in and the door does not shut | - |
| The cage | Scaffolding (U, power) | the build montage | At the start of each of your turns, bars +5 | - |
| The cage | **Reinforce** (U) | the upgrade | Double the bars | - |
| The cage | **Rattle the Bars** (U) | showing them the cage | Take every bar down; every loose thing takes Fright equal to half of them | - |
| The cage | **Behind the Bars** (U) | the safe room | Take half the bars down; Block equal to them | - |
| The cage | Check the Locks (U) | the safety check | Draw a card for every 8 bars, at most 3 | - |
| The cage | Spare Padlock (R, power) | the backup lock | A door you shut leaves its bars standing | - |
| The cage | Mixed Company (U) | ages one to a hundred | Bars 6 for each different class in the cage | - |
| The cage | Shh! (C) | the quiet game | Everything in the cage stops rattling; Block 4 | - |
| The crowd | **Everybody Back In** (R, power) | his own shout | At each press, every loose thing takes Fright equal to half the push in the cage | 1 |
| The crowd | **Squeeze In** (U) | how many fit in one room | Bars equal to the push in the cage | - |
| The crowd | **Look Who's Inside** (U) | the reveal of who is in the box | Frighten one thing by the push in the cage | 1 |
| The crowd | Head Count (U) | counting very high | Draw a card for each thing in the cage, at most 3 | - |
| The crowd | The Crowd Goes Wild (R, power) | the audience | Each thing shut in gives you Hype +1 | 1 |
| Guard and draw | Take Cover (C) | | Block 9 | - |
| Guard and draw | Read Me the Rules (C) | the rules, read to camera | Draw 2 | - |
| Guard and draw | Previously On (U) | the recap | Draw 1, and 1 more for each card a card has drawn you this turn (L26) | - |
| Prizes | A Prize Nobody Asked For (C) | a prize nobody asked for | A thing holds the prize: it loses its next move | 1 |
| Prizes | You Won a House! (R, used up) | giving a stranger something absurd | Every loose thing holds a prize: each loses its next move | 4 |
| Dares | Last to Leave (U) | last to leave wins | Bars 10. A dare: the door shuts on one by the end of your next turn | - |
| Dares | I Bet I Can (U) | "I bet I can" | Bars 8. A dare: the door shuts on two by the end of your next turn | 4 |
| Dares | Double Dare (R) | the double dare | Hype +4. A dare: the door shuts on three by the end of your next turn | 2 |

A scaler is in bold. What each scaler reads is the module's `scales` (HJ): "Hype", "Jitters", "bars", "push in the
cage". Hype's rule itself scales every loud card, and the plan's `scalesSaid` gives each count its words.

## 5. The hundred days (LN7) as given, and what left the fight

**Changes to the owner's example, newest first: one, in this round.** The owner's words are "you know what happens if I
lock this guy in a cage for 100 days" (LN7). Rounds 1 to 3 built them as a tally on the pen's door that locked the door
at a hundred. The owner could not say what the tally did (LN171), and nothing in the reference pays only at one far
number (research 10.1, 10.4). This draft builds the example as he said it: **a card that locks one thing in a cage for a
hundred days.** A Hundred Days shuts one thing at half its nerve or more in a cell of its own, whatever the bars, and
chalks a hundred on its door. Its comment in the module's tuning:
`// 2026-12-12, LN7 (example, loose): "lock this guy in a cage for 100 days": A Hundred Days shuts one thing in a cell of its own, whatever the bars, with a hundred days on its door.`
The hundred is the owner's number and is not moved. The cause of the change from round 3's build is in the report's
decisions, for `run/changes.tsv` (P8).

- **The days on a door** are a record and no count in the fight. A cell on the block carries a chalk mark for each
  row of the plan the Beast has climbed since he shut it (the story's day is the plan's row, story 6.1), so a cell shut
  in Act 1's cold open is near forty days old at the end; one shut by A Hundred Days starts at a hundred. They are
  drawn on the block between fights and on the run line ("cells 31"), and they pay nothing (L76).
- **The story's word "day"** now means one thing everywhere (research Q-counts-7): days held.
- **No timer** (L75). Nothing in a fight counts down or fires on an announced turn. v0.5's no-clock variant has nothing
  to replace: no rule fires at a number.
- **The pot is gone** (LN173, LN174). It lowered the push the bars must meet, which is the bars' job, and it brought in
  a thing short of its nerve, which is Fright's. Its format lives on in the prize cards, which do neither: a prize makes a
  thing lose its next move.

## 6. The risk module: dares

The challenge video's own bet, carried from v0.5 (the owner did not fault it): the risk resource (L62, B1.4).

- **A dare card** is a strong card with a bet on it: "the door shuts on two by the end of my next turn". Each card names
  its own bet.
- **Judged** at the end of the turn after it is taken, on the cage's public `shut` events and their heads (heard), or
  as the room clears.
- **Won:** prize money, by the size of its bet. **Lost:** the forfeit, 7 health, lands at the start of the turn after
  the judgement, as a hit from the dare (a chassis path). A dare lost as the room clears is owed to the next fight's
  first turn, and the run line says so. Each dare already open raises the next one's forfeit by 3.
- **Its hidden price is the cage's:** a dare asks for a shut door by next turn, and a shut door takes its bars with it.
- **L62 by structure.** Its state is its own: the open dares and what is owed. It reads only the turn and the cage's
  public events. Its outputs are a hit on the Beast and prize money. A dare card carries both modules' data and each
  fires its own part. Its `writes` names nothing of the cage's, and the contract's comparison guards every member it
  runs (section 12).
- **Trophies that lean in** (B1.4): Stunt Mat (the first forfeit each fight costs nothing), Double or Nothing (a won
  dare pays twice), Crowd Pleaser (each open dare frightens every loose thing 1 at each press).

## 7. Growth systems that multiply (L9)

| System | What grows | Where it is made | How it multiplies the others |
|---|---|---|---|
| **The deck** | the cards of each route | rewards after fights; Nan's stock up the tray lift | carries a route's makers and scalers; Nan's take-out thins the starter's Boo! and Duck |
| **Ruth's pages** | a card's better face (the chassis's tier) | a Rest room: she reads it its page (story 6.4) | raises a maker, which every multiplier then multiplies: a raised Turn It Up makes every loud card after it louder, a raised Jitters is doubled by Double Take |
| **Trophies** | relics | Hard rooms, Stores, bosses, Nan's first three | each changes which maker is best or lifts one limit of the cage (8.4) |
| **Prize money** | gold, in the game's words | fights by their tier (a Hard fight pays more), won dares, Unknown rooms' steps | buys cards and take-outs at Nan's hatch, so it buys the deck's shape |

**Worked:** a Hard room pays The Bullhorn (each fight starts with Hype 3). From the first turn every Boo! is Loud 4, so
the starter's own scares frighten the whole room. Ruth raises Crowd Barrier (bars 4 a Hype), and the prize money from
the dare won in the same fight buys a second Turn It Up. The trophy gave the count, the page the converter's rate, the
money the maker: each step is a different system, and the next fight's first shout sends a Keter into bars it cannot
break.

## 8. Archetypes and their routes (L25, LN13, P1, LN137)

### 8.1 The three routes

| Route | The scaler, and the count it reads | What the player arranges | What breaks a little | Its own cost (P1) |
|---|---|---|---|---|
| **Loud** | **Hype**: a rule makes every loud card louder by it, on every loose thing; The Unboxing (4 a Hype on one) and Crowd Barrier (3 bars a Hype) cash it in | Hype makers (Turn It Up, Hype Man, Wait For It, Live, The Crowd Goes Wild); loud cards to ride it; the cage empty when he gets loud (Slam the Door, a shut each press); quiet bars to hold what the shout sends in (Crowd Barrier, Lean on It) | one loud card sends the whole room to its nerve, and Crowd Barrier holds it | every loud card rattles the cage by its number and his Hype, so a loud deck cannot hold anything while it plays; its own Steel Bars become a risk; Hype never falls but by Cool Down |
| **Quiet** | **Jitters** on each thing, Fright at every press; Double Take doubles it; Right Behind You and Nightmare Fuel cash it in | Jitters set early (Jitters, Bad Dream, Creaky Floorboards, Spooky Music); bars for the whole room up before the shout; one loud card when the room is at the edge | the room sits one short of its nerve, and one Hello, Everybody! shuts it in one cell | slow: Jitters never sends a thing in, so the room hits him every turn while it waits at the edge; the cell at the end needs the whole room's push at once |
| **The Crowd** | **the push in the cage**: Everybody Back In frightens the room by half of it at each press; Look Who's Inside frightens one thing by all of it; Squeeze In puts up bars equal to it | something held in an open cage, the bigger the better (a Keter's push is the strongest fuel); Hold the Door; Doors Closing to bring the rest in together | a big thing held frightens the room into the cage, and Squeeze In doubles the hold | what is held acts every turn and rattles at every loud card; a break lets the whole crowd out at half its nerve |

Each asks more than one decision, late in a run as early (LN137). Loud asks when to get loud and when to Cool Down;
Quiet asks when the room is at the edge and whether the bars are up; the Crowd asks whom to hold, how long, and when the
crowd is worth its hits. No route's scaler grows with turns by itself or pays for being laid last: Hype grows only by
its makers, Jitters only by quiet cards played on things, the push in the cage only by what the player chooses to hold.

### 8.2 What the simulation read

**In the long room** (the shape of `pnpm discover:routes`: Fright landed a turn over the late window against the
starter's over the early window, `routes.windows`, read against `routes.line`, the Beast's health times `routes.stress`,
all from `targets.ts`). 4 fights (the boss, the eyes, the Hall Monitor, the rats) by 12 seeds an arm, read to turn 9,
the searching player; 90% intervals by resampling fights. It is read in two shapes. **Ten times the nerve**, as the
measure reads every other game and as v0.5 was read, first; then **the room refilled**, the measure's own shape for a
game whose things stay at 0 (`packages/discover/src/shape.ts`, `shaped`: each thing keeps its nerve and the room comes
again as it clears). Dev seeds, confirm seeds in brackets.

*Ten times the nerve:*

| Route | Alone (starter and its scalers) | With its partners (its deck of 17) | Partners, scalers swapped for plain finds | Among random cards (8 hands of 4) | Hands of 8 that clear the line |
|---|---|---|---|---|---|
| Loud | 0.89 [0.85, 0.92] (0.73) | **4.60 [4.28, 4.95]** (3.46 [3.18, 3.78]) | 3.03 (2.58) | 2.06 (1.82) | 4 (3) |
| Quiet | 0.95 [0.91, 0.98] (0.77) | **3.66 [3.03, 4.33]** (3.65 [3.17, 4.17]) | 2.81 (2.52) | 1.45 (1.25) | 1 (1) |
| The Crowd | 0.92 (0.81) | 0.88 (0.73) | 1.08 (0.90) | 1.46 (1.25) | 2 (0) |
| The starter; a plain deck of 17 | 1.02 (0.87); 1.25 (1.05) | | | | |

- **Loud and Quiet clear the line with their partners only.** Alone each reads under 1. The Loud route's "scalers
  swapped" deck still clears: its real scaler is Hype's rule, fed by its makers, which the swap keeps. Among random
  cards it clears in the hands that drew a Hype maker from the pool (Live and The Crowd Goes Wild are in the random
  pool): its partners are the pool's Hype makers, and A3 sets how often the pool hands them out.
- **The Crowd cannot be read with ten times the nerve.** Nothing bolts, so nothing is held and its count is never fed.

*The room refilled* (the measure's own shape for this game; `run-stays.sh`, `out-routes-stays-*`):

| Route | Alone | With its partners | Scalers swapped | Among random cards (8 hands) | Hands that clear |
|---|---|---|---|---|---|
| Loud | 0.71 (0.64) | 1.46 [1.27, 1.65] (1.14 [0.99, 1.29]) | 0.76 (0.83) | 1.10 (1.04) | 0 (0) |
| Quiet | 0.69 (0.69) | 1.12 [1.02, 1.22] (1.10) | 1.12 (1.11) | 0.79 (0.73) | 0 (0) |
| The Crowd | 0.92 (0.95) | 0.90 (0.84) | 0.95 (0.83) | 1.11 (1.05) | 0 (0) |
| The starter; a plain deck of 17 | 0.87 (0.80); 0.99 (0.96) | | | | |

- **No route clears the line in the refilled room.** Each still reads its height only with its partners (Loud 1.46
  against 0.71 alone and 1.10 among random cards), but under the line. The cause, tested: in this shape a turn's work
  is capped by the nerve standing in the room, which comes again only as the cage clears it, so the reading is rooms
  caged a turn, and the bars a turn bind before the Fright does. With every push at 0, so the cage never binds, Loud
  reads 2.39 [2.23, 2.56] and Quiet 1.22 (`out-stays-nopush2`); with one or two Slam the Door for a second shut a turn,
  Loud reads 1.41 and 1.31 (`out-stays-probe`): more shuts do not help when the bars are short. So the lever for this
  measure is a route's bars a turn (Crowd Barrier for Loud, Jitters' half push for Quiet, Squeeze In for the Crowd), and
  A3 tunes it. The line itself was set on controls read with ten times their health; none was read in this shape. That
  is ask `T3-refill-line` to the harness (open 1).

**In fights, beside the strongest plain decks of their size** (LN37). A deck of 17 is the starter and seven finds.
A route deck: its five (two or three scalers and their makers) and the two plain finds a strong player would add. The
plain decks are the four a strong player builds (mix, draw, Block, Fright; `PLAIN7` in `sim.py`); the strongest is the
draw deck (two Found You!, two Steel Bars, Take Cover, two Read Me the Rules). Each fight of Act 1 is played from full
health at each act's size (section 11.5): 8 fights by 20 seeds, 160 fights and 20 bosses a cell. The searching player.
Dev seeds; confirm seeds in brackets.

| Deck of 17 | Act 2: fights won | Act 2: bosses of 20 | Act 2: health lost in a won fight | Act 3: fights won | Act 3: bosses of 20 | Act 3: health lost |
|---|---|---|---|---|---|---|
| The starter | 77.5% | 0 | 35.1 | 48.1% | 0 | 52.7 |
| Plain: draw (the strongest) | 98.8% (99.4%) | 19 (20) | 19.7 (21.2) | 79.4% (76.9%) | 1 (0) | 27.9 (29.2) |
| Plain: Fright | 96.3% | 15 | 25.8 | 76.2% | 0 | 36.0 |
| Plain: mix | 91.9% (91.2%) | 7 (6) | 19.3 (19.9) | 75.6% (75.6%) | 0 (0) | 30.0 (31.1) |
| Plain: Block | 90.6% | 6 | 19.7 | 75.0% | 0 | 33.4 |
| **Loud** | 98.8% (96.9%) | 18 (18) | 21.4 (28.1) | **86.3% (73.8%)** | **7 (3)** | 34.3 (39.4) |
| Loud, scalers swapped | 87.5% | 10 | 25.2 | 63.1% | 0 | 40.0 |
| **Quiet** | 92.5% (87.5%) | 11 (7) | 30.8 (35.4) | 75.6% (73.1%) | 0 (0) | 42.8 (48.0) |
| Quiet, scalers swapped | 93.8% | 11 | 28.2 | 75.0% | 0 | 39.2 |
| **The Crowd** | 78.7% (77.5%) | 1 (0) | 32.5 (32.8) | 61.3% (64.4%) | 0 (0) | 50.3 (52.4) |
| The Crowd, scalers swapped | 87.5% | 3 | 21.9 | 75.6% | 0 | 36.4 |

- **Loud gives what plain decks do not:** the boss at Act 3's size, 7 of 20 against the strongest plain deck's 1 (3
  against 0 on confirm seeds), and more of Act 3's fights on dev seeds (fewer on confirm: 73.8% against 76.9%). With its
  scalers swapped it falls to 0 bosses: The Unboxing and Crowd Barrier are what turn Hype into the boss.
- **Quiet is level with the plain decks in fights** and its scalers add nothing there (swapped: 93.8% and 75.0%). Its
  height shows only where fights run long (the long room, 3.66 against 0.95). The cause, tested: it is not short of
  bars (two Steel Bars for its two plain finds: 92.5% and 75.6%, unchanged; `out-T1`); the edge costs it a little (with
  Jitters allowed to send a thing in: 93.8% and 80.0%, 13 and 2 bosses, and 32 breaks where it had 1; `out-T2`). What
  is left: fights end by their fourth turn, and Double Take and Right Behind You are dead draws until Jitters are set.
  One retune was tried on that cause, Right Behind You quiet at four times its Jitters: 94.4% and 76.9%, 12 and 0 bosses,
  against the swapped deck's 93.8% and 75.0%, 11 and 0 (`out-T4`): within the noise. A3 retunes on it (open 1).
- **The Crowd is under the plain decks**, and its scalers cost it (swapped, it does better). The cause, tested: its
  price is the held things' moves, which LN179 asks for. With things in the cage losing their move (v0.5's rule, which
  the owner faulted) the Crowd wins 90.6% of Act 2's fights and 16 bosses of 20, and with its scalers swapped 87.5% and
  3 (`out-T3`). So its scalers work and its price outweighs them. This draft keeps the price and leaves the route for
  A3 to deepen under it (open 2).

**Decks of 24 at Act 3's size** (the seventeen and seven more plain finds; 160 fights, 20 bosses, dev seeds): the draw
deck 83.8% and 0 bosses, Loud 85.6% and 7, Quiet 82.5% and 2, the Crowd 74.4% and 0. Seven more plain finds lift the
weaker decks and not Loud, which keeps the bosses. The hand is five, so a deck is not stronger by its size alone
(LN75).

**Tried and dropped: a bank of bars.** A route of bars spent by converters (Scaffolding, Reinforce, Rattle the Bars,
Behind the Bars, Spare Padlock) read 1.50 alone and 1.35 with its partners in the long room (1.21 and 1.55 on confirm
seeds), never near the line, and won 72.5% of Act 2's fights. A reader of the bars that did not spend them read 2.57
alone, because the starter's own bars feed it while the cage stands open: a scaler that asks nothing. So the bars are a
core count done whole (section 3) and no route of their own.

### 8.3 Who wins with which player (LN90)

A player who plays every card (`allin`: every card, each aimed at the loose thing nearest its nerve, the door shut when
it holds) beside the searching player, Act 2's size, 160 fights a cell: the starter 50.0% against 77.5%; the draw deck
85.6% against 98.8%; Loud 71.9% against 98.8%; Quiet 76.9% against 92.5%; the Crowd 61.3% against 78.7%. At Act 3's
size with decks of 24: the draw deck 79.4% against 83.8%, Loud 52.5% against 85.6%. So the careless player loses most
with Loud, whose noise rattles the cage hardest, and least with the plain decks, whose scares are small: quiet binds
in proportion to the noise a deck makes.

### 8.4 Trophies (L21, B1.4, L28)

**Trophies that lift one limit of the mechanic, each with a price of its own** (L21):

- *The One with the High Ceiling* ("I brought the one with the high ceiling", story 7.3): the cage never breaks. A
  short cage keeps what is in it, and the door will not shut until the bars hold. What is in it keeps acting.
- *Earplugs*: the things in the cage do not hear his Hype: they rattle only by a card's own Loud number. Its price:
  every Hype card gives one less.
- *Night Light*: Jitters can send a thing in. The edge is gone, and so is the turn he chose to shout.

**Trophies that feed a count and change which maker is best:**

- *The Bullhorn*: each fight starts with Hype 3. *Ring Light*: each door shut gives Hype +1.
- *Creepy Doll*: every thing comes into a fight with Jitters 2. *Music Box*: at each press, the thing with the most
  Jitters gets 2 more.
- *Scaffold Pole*: each fight starts with 10 bars. *The Old Padlock*: the first door shut each fight leaves its bars.
- *Air Horn*: each fight starts with every thing at 4 Fright. *Indoor Voice*: his first card each turn is quiet.
- *Visitors' Bench*: at each press, every loose thing takes 1 Fright for each thing in the cage.

**Nan's three things** (story 6.4: "What the three are is the mechanic's"): The Bullhorn, Creepy Doll and Visitors'
Bench, one for each route, so the run's first choice is a lean (content's `firstChoice`, LN125).

**On the risk** (B1.4): Stunt Mat, Double or Nothing, Crowd Pleaser (section 6).

**What pays for variety** (L28): *Name Tags* (a cell of two kinds or more pays twice the prize money), and two cards,
Never Seen Anything Like It and Mixed Company.

### 8.5 Buffs and debuffs, each applied and read (L27)

| Status | On | What it does | Applied by | Read by |
|---|---|---|---|---|
| Shaken | a thing | hits a quarter softer | the rule, at half its nerve | Never Seen Anything Like It |
| Jumpy | a thing | takes half again from every Fright | Gotcha | Never Seen Anything Like It |
| Jitters | a thing | Fright at each press, to the edge; pushes half in the cage | Jitters, Bad Dream, Creaky Floorboards, Creepy Doll | Double Take, Right Behind You, Nightmare Fuel, Music Box, Never Seen Anything Like It |
| A prize | a thing | loses its next move | A Prize Nobody Asked For, You Won a House! | Never Seen Anything Like It |
| Hiding | a thing | its intent is hidden until a card is aimed at it | content (hiders) | Found You! and every aimed card |
| Hype | the Beast | every loud card is louder by it | the Hype cards | the rule, The Unboxing, Crowd Barrier, Cool Down, Megaphone |
| Netted | the Beast | takes more from hits | the Site's people (guards, office security) | Shh! clears it (A3 may give it a card of its own) |

Each uses a behaviour core has (deals less, takes more, a count with no behaviour of its own; research 5.2).

### 8.6 Snowballing (L133)

It stays. A loud deck's Hype makes every later card louder. A room at the edge goes into one cell on one shout. A big
thing held frightens the rest in, and Squeeze In doubles the hold. Nothing averages them down: each keeps its height and
its price (P1).

## 9. Hidden intent, and the answer to it (B5.23)

Only hiders hide: the things whose page says so (the coat rack among the coats, the typewriters, the thing in a thousand
crates; story 7). A hider shows a question mark and a Hiding chip. **Any card aimed at it finds it**, and its intent
shows from then on; Found You! is the card made for it. Noise alone does not find it. So the player sees who hides
before his turn and chooses whom to aim at first. No place hides every intent by default; Act 3's fog is A4's, with its
answer written beside it. How much is hidden and how often the answer is used are T5's to measure.

## 10. The example fight

Act 1's Hard fight *A Thousand Eyes* (story 7.1), as the simulation's searching player played it on these rules
(`python3 -B example.py 12` in the scratch folder; `example-12.txt`). The Beast has 70 health and the starter with two
finds, Turn It Up and Crowd Barrier: twelve cards.

| | Nerve | Push | Intents in turn |
|---|---|---|---|
| The thing with a thousand eyes (Keter) | 34 | 16 | hits 10, 6, 14, each one more for every move it has made |
| A hall moth (Safe) | 10 | 5 | hits 5, 7, each one more for every move it has made |

**Turn 1.** Hand: Duck, Put Up Bars, Duck, Put Up Bars, Boo!. Shown: the eyes will hit 10, the moth 5.
- Boo! on the moth: its noise frightens both by 1, its scare the moth by 5 (moth 6 of 10). Put Up Bars twice: bars 10,
  quiet. Duck twice: Block 10.
- The door: shut, on an empty cage, which does nothing. The bars stay up. The hits land as 10 and 3 (the moth is
  Shaken), and Block takes all but 3: health 67.
- Why: nothing can be caged this turn, so the turn builds what the next one needs.

**Turn 2.** Hand: Boo!, Boo!, Crowd Barrier, Put Up Bars, Boo!. The moth is at 6 of 10.
- Three Boo! on the eyes: each one's noise also frightens the moth by 1. Eyes 19 of 34, moth 9 of 10. Put Up Bars:
  bars 15.
- **Crowd Barrier stays in hand**: with no Hype it puts up nothing.
- The moth is one from its nerve, and a fourth loud card would have sent it in. He stops there. The hits land: health 56.

**Turn 3.** Hand: Turn It Up, Hello, Everybody!, Crowd Barrier, Duck, Boo!. Shown: the eyes will hit 12, the moth 5.
- Boo! on the eyes: its noise sends the moth in (10 of 10), and the scare takes the eyes to 25. The moth's push is 5
  against bars 15.
- Turn It Up: Hype 3. Its noise rattles the moth by 1 (push 6).
- Duck: Block 5. Hello, Everybody!, now Loud 6 with his Hype: the eyes to 32, and the moth rattles to push 12.
- Crowd Barrier: bars 15 + 9 = 24. Quiet, so it rattles nothing.
- **The door: open.** Shutting now takes 24 bars down the stair with a moth that needs 12. Held, the moth still hits
  him, and the bars stay for the eyes, two from their nerve, whose push is 16. The hits land: health 44.

**Turn 4.** Hand: Boo!, Duck, Put Up Bars, Put Up Bars, Boo!. Eyes 32 of 34.
- **The order is the turn.** Put Up Bars first: bars 29, quiet. Then Boo! on the eyes: its noise (4 with his Hype)
  takes them to their nerve, and they bolt. That same noise rattled the moth by 4: push 5 + 4 + 16 = 25 against 29.
- **Three cards stay in hand.** Another Put Up Bars would only waste, a second Boo! would rattle both by 4 more (push
  33, a break), and Duck is not needed: nothing will be standing.
- The door: **shut**. A cell of two. The room is clear. Won on turn 4 at 44 of 70.

What each turn asked: what to build before anything can be caught; when to stop scaring because the next card would
send in a thing the bars cannot hold; whether a held moth is worth its hits to keep 24 bars; and the order of the last
turn, and which cards not to play. Every card was free.

## 11. The world around the cage

### 11.1 The built things of a fight (story 12)

| Thing | Its place in the mechanic |
|---|---|
| **a cage** | The cage: one stands open in every fight, with its bars. Shut, it is a cell's door. What is behind a shut door is out of the fight and goes to a cell on his block |
| **a chalk mark** | A cell's days on its door at home (section 5), and the hundred that A Hundred Days chalks |
| **a door** | The end-turn payload: shut or open. The Hall Monitor shuts it at the press whoever is in (an enemy's word to the cage); the Porter opens it (a break) |
| **his camera** | Set down on the cage while he works. It does nothing: no card is made with it, and it is no resource (`capture-14`, `comedy-34`) |
| **a net** | How the Site's people cage: Netted on the Beast, and a guard's *Cut the Bars* takes bars off the cage (an enemy's word to the cage) |
| **a shelter door** | Marked, never fought (A4) |

### 11.2 What is made from what

| Made | From |
|---|---|
| A cell | A shut cage, with everything that was in it; or one thing, by A Hundred Days |
| Its days | One chalk mark for each row he climbs after shutting it; a hundred at once by A Hundred Days |
| Prize money | A fight by its tier (a Hard fight pays more), a won dare, an Unknown room's step |
| A trophy | Hard rooms, Stores, boss rooms, Nan's first three |
| A card's better face | Ruth reading its page at a Rest room |
| Nan's stock and her take-out | Prize money, at the tray lift's hatch |

### 11.3 Between fights (B5.14-office)

The cage sells nothing between fights and has no `hub`. The scarce services are the story's, offered the same way in
every act: a Rest room (sleep, or Ruth reads a card its page: one or the other) and a Shop room (Nan, up the tray lift).
Each is a room on the plan, taken at the cost of another room. No service is free, and the mechanic adds no stop.

### 11.4 The bosses, built against the routes (LN74; Q-depth-8)

Directions for A4, not simulated but for the first. Each threatens from its first turn and grows (LN74), and a strong
deck may still cage it on its first turn.

- **The Counting Man** (Act 1, Keter; the simulation's boss). Counts on after every move: each of its hits is 2 more
  than the last. A big nerve and a big push: built against the slow route (Quiet), whose room at the edge he outgrows.
- **The Director** (Act 2, Safe). Not afraid of him: she mends her own nerve each turn (core's `mend`), and her guards
  cut bars. Built against the cage that is built slowly and the Crowd that holds her guards.
- **SCP-3125** (Act 3; story 3). It comes for whoever knows it: each card aimed at it makes its next hit harder, and
  it forgets the Fright of a turn in which nobody new went into the cage. Built against the Loud route's aimed cards
  and against waiting; the Crowd's held things count as somebody watching. The Porter opens doors beside it for the
  hard rooms left behind (story 6.2). Its end is the story's, after the fight (LN197).

### 11.5 What grows from act to act (L123)

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A thing's nerve and push | as section 15.1 | 1.6 times | 2.2 times |
| Its hits | as written | a fifth harder | two fifths harder |
| Its hits in a fight | one more for each move it has made (bosses their own) | the same | the same |
| Heads in a room | two or three | three or four | four to six, and the gate's queue (story 6.2) |
| The Beast's health | 70 | 70 | 70 |

Round 3 grew Act 2 by three times and Act 3 by four, for a hand of half the deck. With a hand of five a deck's work a
turn grows with its cards' quality, not its size, so the acts grow by less. With these sizes the starter wins 77.5% of
Act 2's fights and 48.1% of Act 3's, and beats no boss of either; every deck of 17 beats most fights of both.

### 11.6 The run on the Site's plan (LN21, LN22)

The run is travelled on each floor's plan (story 6.1 to 6.3), written as the content's `map` (`MapRules`,
`yard/packages/core/src/content.ts`; the worked example is `yard/games/stub-map/content/plan.ts`). This mechanic adds
no stop of its own, so the plan as A1 built it stands (`yard/games/beast/content/map.ts`), with the rows the late notes
gave it since (LN125, LN39). It is restated here so A1 has it in one place.

**Rows.** `rows` is 11: the story's row n is the core's row n - 1. The stair, the act's last fight, stands alone after
the last row.

| Id | Word | `does` | Weight | Stands on |
|---|---|---|---|---|
| `fight` | Fight | a `fight` of tier `normal` from the act's pool, dealt as he enters (`dealt: "entered"`), each piece no lower than its own row (`caseRows`), a follow-up after its first piece (`follows`) | 10 | the story's rows 2 to 9 |
| `hard` | Hard fight | a `fight` of tier `elite`, the act's hard pieces, dealt as the plan is made; it pays a trophy and more prize money than a Fight; walked past, it sets its flag | 16 | the story's rows 7 to 9 (`from: 6`, LN33); never two in a row |
| `odd` | Unknown | a `fight` of tier `normal` from the act's Unknown pieces, dealt as he enters; `hidden: true` | 5 | the story's rows 2 to 9 |
| `stores` | Stores | a prize with no fight: `does: "prize"`, one trophy, taken or left | 2 | the story's rows 4 to 9; never two in a row |
| `rest` | Rest | one kind of one thing or another: `{ does: "either", of: ["rest", "study"] }` (LN125): he sleeps, or Ruth reads a card its page | 2 | the story's rows 4 to 9 and the whole Rest row; never two in a row |
| `shop` | Shop | a `fence`: Nan's hatch | 3 | the story's rows 4 to 9; never two in a row |
| `open` | Fight | the act's cold opens | spine | the story's row 1, alone |
| `middle` | Fight | the act's midpoint; `named: true` | spine | the story's row 6, alone |
| `post` | Fight | the act's late scene; `named: true` (worded Fight, as `open` and `middle` are: ask T7-post-word) | spine | the story's row 10, alone |

`last` is worded "Boss"; `unknown` is "Unknown".

- **Widths** `[3, 4]`; a row every path runs through holds one.
- **Spacing:** `through: { 0: "open", 5: "middle", 9: "post" }`; `beforeLast: ["rest"]`;
  `from: { odd: 1, hard: 6, rest: 3, shop: 3, stores: 3 }`; `notTwice: ["hard", "rest", "shop", "stores"]`.
- **Counts:** `{ hard: { least: 3, most: 3, ways: 2 } }` (LN39): three Hard rooms a floor, and two ways round them.
- **Walking past:** each Hard case's flag in `passed`, so its thing waits at the gate (story 6.2).
- **Scenes by row:** the story's, each played as he comes to its row whatever room he takes (`scenes`).
- **A harder fight pays more:** a Hard fight's reward is a trophy beside its card and more prize money than a Fight's;
  the plan shows its kind before he chooses.

## 12. The contract with the engine (DESIGN 6.1; `docs/yard/harness/X4-contract.md`)

Every member below is one the contract has; HR-A added the five this game's caging needs. No new ask of core.

### 12.1 `cage`, the defining module

| Member | What it is here |
|---|---|
| `id`, `role`, `secondWay`, `writes` | `"cage"`, defining, false, `["cage"]` |
| `atZero: "stays"` | a thing at its nerve stays on the board, in the cage, showing its intent and acting, until the cage removes it (HR-A) |
| `tuning`, `rules` | the numbers above by name; the LN7 comment on `hundred`; the rules of section 2, each a `MechRule` with its text |
| `check` | each card's `mech` data names a real operation and amount; no core `damage` on a card (Fright is the cage's own event) |
| `init(es, run)` | the fight's state: bars, Hype, each thing's rattle and Jitters, the uids in the cage, the powers in play |
| `run` | `init`, `close` (each cell to the block, with its days), `carried` ("cells 9") |
| `hooks.turnStart` | the powers that act at a turn's start (Scaffolding, Live) |
| `hooks.turnEnd(payload)` | the press of 2.4: the dread, hold or break, `defeatEnemies(es, uids, "caged")` on a shut, the rattle stopped |
| `cardOp.apply` (HR-A) | a card's word to the cage: `loud`, `scare`, `bars`, `hype`, `jitters`, `double`, `rattle-bars`, `behind`, `slam`, `closing`, `hundred`, `squeeze`, `look`, `unbox`, `barrier`, with its target. Fright lowers a thing's health through core's `loseHp`, with the card as its source, so the measures read it as health lost (LN115); a thing at 0 is moved into the cage |
| `cardOp.text`, `cardText` | each card's words from its data, at every tier |
| `endTurn` | `menu`: `"shut"`, `"open"`; `problem`: none (both are always legal); `name`: "End turn: shut the door on two"; `read` for typed turns; `forecast`; `search.seeds`: the two settings |
| `enemyOp` | an enemy's word to the cage: `cut` (bars off), `shut` (the door shuts at this press), `open` (a break) |
| `intentHidden` | a hider until a card is aimed at it |
| `value(es, s, runWorth)` | bars at what they will hold and what the deck's converters turn them into; Hype at the Fright it adds to the deck's loud cards; Jitters at the Fright to come; a thing in the cage at more than the room that would follow it (HR-A's note: else the pilot never shuts the last door) |
| `scales` | per card: "Hype", "Jitters", "bars", "push in the cage", or none; the plan's `scalesSaid` words each |
| `progress` | things shut in over things in the fight; never falls |
| `observe`, `narrate`, `tell`, `hitWords` | the counts of 2.9; "bolts into the cage", "rattles", "the cage breaks", "the door shuts on two" |

### 12.2 `dare`, the risk module

`id "dare"`, risk, `writes: ["dare"]`. `cardOp.apply` opens a bet; `hooks.turnEnd(heard)` judges it on the cage's
public `shut` events; a lost bet bills through a chassis hit at the next turn's start; `run.close` and `carried` keep
what is owed; `value` prices an open bet at its forfeit times its chance. It reads only public events and writes only
its own state.

### 12.3 The gate's three parts

- **The contract fits.** Every member named in 12.1 and 12.2 is the contract's own, with the type the page gives it.
  The probe's five walks have something to read: the cage holds things in an open cage on most turns of a careful
  player (the example's turn 3), which the probe's walk on v0.5 never reached (ask T4-probe-held, open).
- **Three or more growth systems** (L9): four, in section 7; the plan names them (`Plan.growth`): the deck, the pages,
  the trophies, the prize money.
- **The risk module writes none of the defining module's state** (L62): by structure (12.2) and by the contract's
  comparison around every risk member.

## 13. What it costs to build (the research's engine costs, section 5.2 and `engine-costs.md` section 3)

| Part | Kind (research) | Size | Why |
|---|---|---|---|
| A thing taken out of a fight without dying | the cage off the board | S, built (HR-A `defeatEnemies(..., "caged")`) | nothing new |
| Things in the cage that stay on the board and act | caged things on the board until the room is held | built (HR-A `atZero: "stays"`) | the M of round 1's table is spent |
| A hold that breaks by a strength | a hold that can break | S | module state and the press |
| Bars, Hype, Jitters on screen | counters | S | module `observe`; the client's plates are T7's |
| Cards that speak to the cage | a card's word to a module | built (HR-A `cardOp`) | |
| The cage module | | M, about 900 to 1,200 lines with its cards' words, the press, the forecast and the leaf's value | as v0.5's pen, less the pot and the days, plus Jitters and Hype's rule |
| The dare module | the risk | S, carried | |
| The block's days | a run-level record | S | `run.close`, `carried` |

The pilot's beam: the turn is a card tree, not a payload of slots, so the search's weak point on a board (research
finding 9) does not apply; the payload is two settings.

## 14. The copy checks (research section 2.3)

- **Pokémon's ball and shakes; Palworld's sphere:** no thrown thing and no odds. The hold is bars against a shown push.
- **Cassette Beasts' recording; Inscryption's camera:** the camera does nothing and makes no card.
- **Monster Hunter's trap and hidden capture moment:** the nerve and the push are shown; nothing is hidden.
- **Luigi's Mansion's tug; Ghostbusters' wrangle and rifts:** no tug, no rifts.
- **Undertale's spare; Deltarune's Mercy; Shin Megami Tensei's talk:** no menu of acts per thing; every scare fills one
  bar.
- **Dredge's shaped hold:** the cage is a number, not a shape.
- **Lobotomy Corporation's work types and meltdown timers:** no work types, no timer; held things pay nothing.
- **Library of Ruina's books; Cult of the Lamb's followers:** a caught thing is no card and serves nothing.
- **Magic's exile-until; Hearthstone's Dormant:** a cell never opens again in the run; nothing counts down to a wake.
- **The four board games' seals and outbreaks:** no shared breach track; a break is one cage's, this turn.
- **Content Warning's views quota:** Hype is no quota and buys nothing; it makes noise louder.
- **The Cabin in the Woods' release of every cage; Monsters, Inc.'s fear as power:** nothing releases every cage; the
  Beast spends no Fright.
- **Secret Laboratory's respawn tickets; Contain and Extract's collect-them-all:** none; the block records and pays
  nothing.
- **A system host of a lethal game show (format-38); the share-or-take finale (format-29):** no host but the Beast; no
  finale choice.
- **The reference game:** no energy and no spending; the limit is the cage's room for noise, and every card is free.
- **The yard's own games:** the Beast wants to lock things up, which neither earlier hero wanted; the cage is his, never a
  villain's room; the turn is neither symbols into steps (Her Mark) nor cards laid into blocks fired in order (delve);
  the run is a branching plan, not the lead board.
- **The house SCP card game:** no race of public tokens, no shared breach counter, no duel; a class is how hard a thing
  is to hold (its push), never a stat line.
- **The genre** (B5.25-kind): the verbs are the challenge video's and the Site's: scare, build, shut, dare, prize, count.

## 15. The simulation

### 15.1 What it plays

`sim.py`: the rules of section 2 with every switch of 15.6, the starter and 35 of the pool's cards, the trophies left
out. Act 1's eight things (a hall moth, a chair, a night guard who cuts bars, drain hands, rats, the thing with a thousand
eyes, the Hall Monitor, the Counting Man) and eight fights (the five plain ones, two Hard, the boss with two moths),
grown by section 11.5 for Acts 2 and 3. Every thing's hits grow by one a move (the boss by two). The dare is in
(Last to Leave), the prizes and the risk trophies are not. Act runs are the seven fights in order with health carried
and a Rest of 30% before the boss.

### 15.2 The players

- **random**: plays a random legal card until a one-in-five stop, then a random door.
- **greedy**: plays the card that most raises the leaf, read as if the turn ended on the better door, until none does.
  It priced a card drawn at nothing and so never played a card that draws; mended for the draw reading (15.4), not for
  the tables before it.
- **search**: a beam of 12 over the turn's plays, each node ended on both doors and read at the leaf; a card that draws
  ends a line and is priced 1.5 a card.
- **allin**: plays every card, each aimed at the loose thing nearest its nerve; shuts when it holds.
- **stall**, the safest slow line (LN180): quiet cards first; a loud card only while the cage would still hold; the door
  open until nothing is loose.

The leaf prices a state in health: the hits of everything standing, for the turns the deck needs to fill the room's
nerve and to put up the bars its push needs, at the deck's own average rates and the state's counts, with the things'
growth. It was mended four times while the draft was made, each when a player played worse than a plain play (LN90):
it gave no worth to Fright when bars were the slower clock, so the searching player played nothing in a turn with no
bars card; it priced Jitters past the edge; it priced bars beyond the push at nothing; and it broke ties toward doing
nothing.

### 15.3 The players spread

Each fight of Act 1 from full health; 160 fights and 20 bosses a cell, 20 act runs; dev seeds.

| Deck | Act | random | greedy | search | allin | stall |
|---|---|---|---|---|---|---|
| The starter | 1 | 13.1% | 96.9% | 99.4%, 3 acts of 20 | 71.9% | 86.9% |
| The starter | 2 | 0.6% | 73.1% | 77.5% | 50.0% | 46.9% |
| Plain: draw | 1 | 32.5% | 100% | 100%, 20 acts | 97.5% | 98.1% |
| Plain: draw | 2 | 11.3% | 77.5% | 98.8% | 85.6% | 81.9% |
| Loud | 1 | 20.6% | 100% | 100%, 19 acts | 88.7% | 89.4% |
| Loud | 2 | 10.0% | 91.9% | 98.8% | 71.9% | 66.2% |
| Quiet | 1 | 31.2% | 100% | 100%, 4 acts | 98.1% | 89.4% |
| Quiet | 2 | 11.3% | 87.5% | 92.5% | 76.9% | 74.4% |
| The Crowd | 1 | 36.2% | 94.4% | 98.8%, 1 act | 91.9% | 88.1% |
| The Crowd | 2 | 8.1% | 70.0% | 78.7% | 61.3% | 60.0% |

The searching player wins most with every deck, the random player least. The starter clears 3 of 20 of Act 1's act
runs and a deck of seventeen 1 to 20: the starter is a floor that growth must lift (LN77).

### 15.4 A card that draws, and the safest slow line

**A card that draws** (L26, LN88). The starter with one or two cards that do nothing, or with one or two Read Me the
Rules; each fight of Act 1 from full health, 40 seeds: 320 fights and 40 bosses a cell, 40 act runs; the greedy player
mended to price a card drawn as the search does. Dev seeds.

| Deck | Searching: fights | bosses | acts | Greedy: fights | bosses |
|---|---|---|---|---|---|
| The starter | 99.7% | 39 | 3 | 96.9% | 31 |
| A card that does nothing | 97.5% | 32 | 0 | 85.9% | 1 |
| Two that do nothing | 90.3% | 12 | 0 | 82.2% | 0 |
| One Read Me the Rules | 100% | 40 | 12 | 99.1% | 38 |
| Two Read Me the Rules | 100% | 40 | 33 | 98.1% | 35 |

A card that does nothing costs a deck (a place held and nothing done is a fault, LN88), a card that draws lifts it, and
the second draw lifts it more than the first (acts cleared: 3, 12, 33), which is L26's stacking.

**The safest slow line** (LN180). The `stall` player (15.2) beside the searching player, Act 2's size, 160 fights a
cell, dev seeds; and the same with held things losing their move, v0.5's rule:

| Deck | Search: won, health lost, turns | The safe line: won, health lost, turns | The safe line if held things lost their move |
|---|---|---|---|
| Plain: draw | 98.8%, 19.7, 3.7 | 81.9%, 28.3, 3.4 | 95.0%, 20.3, 3.7 |
| Loud | 98.8%, 21.4, 4.0 | 66.2%, 39.8, 4.6 | 86.9%, 30.4, 5.0 |
| Quiet | 92.5%, 30.8, 3.7 | 74.4%, 41.7, 3.8 | 91.2%, 34.0, 4.1 |
| The Crowd | 78.7%, 32.5, 4.2 | 60.0%, 43.1, 4.1 | 80.0%, 37.0, 4.6 |

What the safe line wins: it never breaks a cage, and it shuts big cells (2.4 heads a cell against 1.3 to 1.5). What
it risks: every held thing's hits, every turn. It wins 17 to 33 points fewer fights than the searching player and loses
9 to 18 more health. Under v0.5's held door the same line wins within 4 to 13 points of the search under that rule: the owner's line was
safe because held things did not act, and acting is what prices it now.

### 15.5 No fight a person cannot leave (LN154)

Every fight in every table above, under every rule tried in 15.6, by every player: none of 36,800 fights in 214 cells
reached the turn cap of 60.
A break returns its things to half their nerve and clears their rattle, so the cage is never short by more than the
things' own push at the next press, which the starter's quiet bars can build. With a break that kept the Fright (15.6,
the arm `keepfright`), still none: the rattle stops at every press, and a thing at its nerve can be held by bars alone.

### 15.6 Each rule tried the other way

Act 2's size, 160 fights a cell, dev seeds. Each arm changes one rule. Fights won, with bosses of 20 in brackets.

| Arm | What changes | Search: draw / Loud / Quiet / Crowd | Plays every card: draw / Loud | The safe line: draw / Loud | What it says |
|---|---|---|---|---|---|
| as drafted | | 98.8 (19) / 98.8 (18) / 92.5 (11) / 78.7 (1) | 85.6 / 71.9 | 81.9 / 66.2 | |
| held things lose their move | v0.5's held door | 99.4 (19) / 100 (20) / 95.0 (14) / 90.6 (16) | 85.6 / 71.9 | 95.0 / 86.9 | the safe line nearly equals the search: LN179's fault, so held things act |
| no rattle | noise does not reach the cage | 98.8 (20) / 99.4 (19) / 92.5 (11) / 78.1 (0) | 95.6 / 81.9 | 82.5 / 77.5 | rattle is what makes playing every card cost: kept |
| bolt at the press | v0.5's run-in | 98.8 (20) / 98.8 (18) / 93.1 (11) / 76.2 (1) | 90.6 / 83.1 | 63.7 / 32.5 | the search plays it the same; at once is kept because the screen then shows the bolt |
| Hype on aimed cards | Strength's shape | 98.8 (19) / 97.5 (16) / 92.5 (11) / 78.7 (1) | 85.6 / 80.6 | 81.9 / 66.9 | louder is a little stronger and is the theme's: kept |
| a break keeps the Fright | v0.5's burst | 98.8 (19) / 98.8 (18) / 92.5 (11) / 78.7 (1) | 75.6 / 70.6 | 81.9 / 66.9 | breaks run on (329 against 217 for the careless player): the half is kept |
| no edge | Jitters can send in | 98.1 (19) / 98.8 (18) / 93.8 (13) / 78.7 (1) | 85.6 / 71.9 | 81.9 / 66.2 | Quiet a little stronger and 32 breaks against 1; the edge is kept, for the turn he chooses and against a break that repeats; Night Light sells it (8.4) |
| cornered | a thing at half its nerve hits harder each move | 88.7 (5) / 85.6 (6) / 77.5 (1) / 71.3 (0) | 70.0 / 55.0 | 67.5 / 35.0 | every deck weaker, and the searching player held things under half their nerve to dodge it: a price on progress, not on waiting; dropped |

### 15.7 What it cannot say

- The fights are fixed decks: no reward, no page, no trophy, no shop. A route deck is built as a strong player would
  build it, by hand.
- Every thing grows by one a move: a stand-in for A4's things, which may grow in other ways.
- The leaf is a heuristic. It was mended where a player missed a plain play (15.2); it may still miss others.
- With ten times the nerve the long room cannot read a held cage; the refilled room can, and reads the Crowd under the
  line as it reads every route.
- Act 2's and Act 3's bosses are the Counting Man grown, not the Director or SCP-3125.

## 16. The owner's rows, and the lines carried

| Row | How this draft meets it |
|---|---|
| LN170 (janky) | one cage, five counts at rest, no pot, no tally, no panic, no burst that keeps its Fright; every count's job in 2.9 |
| LN171, LN172 (the tally) | the tally is out of the fight; the hundred days are a card and a record (section 5); every count's raise and use in 2.9 |
| LN173, LN174 (the pot) | the pot is out; prizes do another job (a lost move); Hype and Jitters ask different decisions (2.9) |
| LN175 (Hype) | kept, and a rule now reads it (2.6) |
| LN176, LN177, LN178 (more cards, depth, share) | 48 found kinds; each core count by its parts and shares (section 3), above every floor of the share note's section 8 |
| LN179, LN180 (no safe wait) | held things act, rattle and grow; the safest slow line read (15.4) |
| LN189 | section 3: two core mechanics and two parts, each by maker shape, multiplier, converter, cash-in, protects, trophies, the common price, the pool size |
| LN194, LN195, LN199 | a beaten thing goes into a box, always; the plain form is the floor, and the draft builds above it |
| LN192 | the story, style and look are relied on and unchanged (section 11) |
| LN152 to LN154 | a break cannot repeat by itself; quiet bars in every starter; no capped fight (15.5) |
| L5, L80 | the reference read for its reasons: depth by parts, waiting priced by foes that grow, counts scripted in the first fight |
| L21, B1.4 | Earplugs, Night Light, The One with the High Ceiling; Stunt Mat, Double or Nothing, Crowd Pleaser (8.4) |
| L25, LN13 | three archetypes, each a route with its scaler and partners, read in both shapes of the measure (section 8); none clears the line in the refilled room (ask T3-refill-line) |
| L26 | Previously On; two draws read better than one (15.4) |
| L27, L28 | seven statuses each applied and read (8.5); Name Tags, Never Seen Anything Like It, Mixed Company |
| L75 | nothing counts down or fires on an announced turn |
| L76 | the days pay nothing; nothing in a fight pays for its length; a Hard fight pays more, a plain one does not pay for being fought slowly |
| L133, P1 | each route keeps its height and its own price (8.6) |
| B5.14-office | Rest and Shop rooms on the plan, the same every act (11.3) |
| LN21, LN22 | the plan's kinds, rows, widths, spacing and counts (11.6) |
| B5.25-kind, LN10 | the verbs and the card names are the challenge video's (section 4, 14) |
| LN74 | each boss threatens and grows; a first-turn cage is allowed (11.4) |
| LN75, LN77 | the starter is weak plain cards; a deck of 24 is not stronger by its size (8.2) |
| LN85, LN86 | Quiet's and the Crowd's weakness read as data, each with a cause tested (8.2) |
| LN88 | Crowd Barrier with no Hype and the scalers of Quiet in short fights are the slot-holders found; both are open with their causes |
| LN90 | the leaf mended four times for missed plays, and the greedy player for draws (15.2) |
| LN137, LN139, LN141 | each route asks several decisions (8.1); trophies keep a price (8.4); Behind the Bars spends the bars it turns to Block, Rattle the Bars all of them |
| B5.23-hidden | hiders, found by any aimed card (section 9) |

## 17. Carried from round 3, dropped, and why

| From v0.5 | Here | Why |
|---|---|---|
| The pen, its door, the shut cell, bars against strain | carried, as the cage; strain is "push" | the owner did not fault the premise |
| Fright against nerve; Shaken at half | carried | not faulted |
| Duck's calm of a thing past its nerve (LN153) | replaced: no thing is ever past its nerve; quiet bars in every starter are the answer | the state it answered no longer exists |
| A hand of half the deck | dropped: five a turn | it made a deck's size most of its power (v0.5 7.2) |
| Every card loud | the starter's bars and Block are quiet | a room near its nerve with only loud bars could not be caged (the simulation's first deadlock) |
| Panic, and a burst that keeps its Fright | dropped: rattle in the cage only, and a break to half the nerve | the owner's soft lock (LN152) |
| A held door: held things lose their move | dropped: they act | LN179 |
| The pot | dropped; prizes do another job | LN173, LN174 |
| The days on the door, the lock at a hundred | dropped from the fight; the hundred days are a card and a record | LN171 |
| Hype read only by its cards | a rule reads it | LN189 |
| Everybody Back In, Squeeze In, Head Count | carried, reading the push in the cage | the Crowd route |
| Dares, their forfeit and what is owed | carried | not faulted |
| The map of 10.6, with LN33, LN39, LN125 | carried | the mechanic adds no stop |
| Trophies that lift a limit, feed a count, lean on the risk | carried in kind, renamed where the count changed | L21, B1.4 |
| The many counts at rest (17 to 24) | nine at rest in a starter fight | LN172, LN174 |

## 18. Open, worst first

1. **No route clears the growth line in the measure's own shape for this game** (the room refilled; 8.2). The cage's
   bars a turn bind first: with every push at 0, Loud reads 2.39. The line was set on controls read with ten times
   their health, and none was read in the refilled shape (ask `T3-refill-line`, to the harness). The lever on this
   game's side is a route's bars a turn, which A3 tunes.
2. **Quiet's scalers add nothing in fights** at Act 2's and Act 3's sizes (8.2). Tested: not short of bars, the edge
   costs it little, one retune within the noise. Left: fights end by turn 4 and its scalers are dead until Jitters are
   set.
3. **The Crowd reads under the plain decks** in fights (8.2). Tested: its price is the held things' moves, which LN179
   asks for; with them free it wins 90.6% and 16 bosses of 20. A3 deepens it under that price or strikes it to pool
   support, as v0.5's held-door cards were.
4. **Hype's partners are handed out by the pool**: with ten times the nerve, among random cards the hands that drew a
   pool Hype maker clear the line (4 of 8; 3 on confirm). A3 sets how often the pool offers them.
5. **No deck of 17 clears an act at Act 2's or Act 3's size** with health carried through seven fights; at Act 1 the
   draw deck clears 20 act runs of 20, Loud 19, Quiet 4 and the Crowd 1. The act sizes and the acts' content are A4's
   and A6's.
