# Quiet: draft-3 of beast's mechanic

Stage T3 (mechanic), round 1, draft-3, 2026-12-10. A blind draft: it has not seen the other drafts. The game is
*Everybody Back In* (`docs/yard/beast/story/synthesis.md`, "the story" below; its style is `gloss`,
`run/results/T6/r2/p0/synthesis.md`). The throwaway simulation is `sim.py` in this seat's scratch folder (`pnpm yard
stage scratch T3 --game beast --round r1 --part p0 --seat draft-3` prints it); its outputs sit beside it
(`results-dev.json`, `results-confirm.json`, `routes-dev.json`, `routes-confirm.json`, `example.txt`). Every number in
this draft is a draft number unless a row says otherwise.

## On one page

- **What is scarce in a turn.** Quiet: every card the Beast plays frightens everything in the room, and anything
  frightened past its nerve runs when his turn ends, out of an open door if there is one, so each turn he spends only
  as much noise as his shut doors and empty cage room can take.
- **The turn.** Draw five. Play any of them, in any order; nothing costs energy. Each card does its act (shuts a door,
  builds cage room, guards, frightens one thing) and makes its noise, which frightens every loose thing. Press the
  play button. Everything frightened to its nerve runs from him: out of an open door, or, with every door shut, into a
  cage with room, or, with neither, it is cornered and hits twice as hard. Then the loose things act.
- **There is no damage.** No card hurts anything. A thing leaves a fight in a cage or not at all (LN12-cage). A fight
  is won when nothing is loose in the room.
- **What goes wrong.** A thing that runs out a door knocks him over on its way past, and comes back in through a door
  at the next turn's start, a quarter braver and calm again. A cornered thing hits twice as hard. Both are the reason
  not to frighten more than the room is ready for.
- **What it takes to hold a thing** is its class (LN12, research finding 2). Safe: a cage holds it. Euclid: it gets
  out of its cage through any open door until the room is held. Keter: the same, until its cage has done a hundred
  days.
- **The hundred days** (LN7, built first as the owner gave it, 2026-12-10). A caged Keter's cage counts days, 25 for
  each turn the room stays shut; at a hundred it is held for good. When nothing else is loose, the rest of its days
  pass in one cut. The no-clock variant (L75) holds a Keter as a Euclid. Both are built and measured (section 3).
- **The risk module is `prize`.** A prize put in the cage (a card) lets one thing in past an open door this turn.
  Something comes for every prize: it arrives at the next turn's start. The prize writes nothing of the cage's state.
- **Growth multiplies.** A turn's catches are (fright made) times (how much of it lands where it should). Three
  archetypes, each with a route a player arranges: **Loud** (Hype, read by Megaphone), **Shut-in** (turns behind
  chalked doors, read by Last to Leave), **Pile-in** (things caught this fight, read by Everybody Back In).
- **Size.** M, by the research's table: everything is S except a card's act reaching the module, which needs the
  `cardPlayed` hook the contract left out (section 14).
- **Measured** (section 17). 25 fights from the story, 20 seeds, 3 players, two pools, both variants of the hundred
  days: 6,000 fights, and 360 act runs with health carried. The searching player wins 100% / 99.8% of single fights,
  greedy 97.6%, random 35% / 37%; with health carried the searching player clears acts 1, 2 and 3 in 100%, 90% and 70%
  of runs (dev), greedy in 70%, 0% and 0%. The searching player leaves a card unplayed in two turns of three; greedy
  never does, and lets things out 15 times as often. Loud and Shut-in read above the growth line (`routes.line`) with
  their partners, Pile-in in a room with a crowd coming; each reads below it alone; one reading among random cards
  sits at the line (section 17).

## 1. What is scarce, and why this turn is no one else's

What is scarce in a turn is quiet: every card the Beast plays frightens everything in the room, and anything
frightened past its nerve runs when his turn ends, out of an open door if there is one, so each turn he spends only as
much noise as his shut doors and empty cage room can take.

The reference game's turn spends a pool of energy on cards against shown intents. Here there is no pool and no card
touches an enemy's health, because no enemy has any. The limit on a turn is the room: how many doors are shut, how
much cage room is built, who is close to breaking. A card that is good alone (a big scare) is a mistake with one door
open, and a card that does little (a quiet lean on a door) is what makes the next one pay. Delve's research finding
that reviewers call a turn new when it changes what is scarce is the reason, not a number (L80).

It is the Beast's character as the rule. He cannot do anything quietly; the old things dread him because he is having
the best night of his life (story 5.5). The more he enjoys himself, the more they want out; his whole skill is making
sure the only way out is the cage. LN19's joke, that the horrors are scared of him, is how every fight is won.

It is unmistakably of the two kinds its theme names (B5.25-kind), in its verbs. Of the Foundation: containment, a
class that says what it takes to hold a thing, doors and a breach, every caught thing a cell with its days on the
door. Of the challenge video: the hundred days, last to leave, a prize nobody asked for, hide and seek ("Found you!"),
the host who cannot stop talking. It takes nothing that is one work's own: no entry of the wiki, no video's title, no
show's name (section 15).

It is not either earlier game's turn (B5.16-own-turn): no card carries a symbol and nothing fills a step (Her Mark);
no card is laid in a slot and nothing fires in order (The King Below). The order of play matters only because doors
and cage room change as cards are played; the run itself reads the room as it stands when the play button is pressed.

## 2. The rules of a fight

1. **The room.** A fight is in a room with two to four doors (the encounter's data), drawn on the fight's stage. Every
   door stands open when a fight starts: the Porter opened them all tonight. Act 2's rooms also have shelter doors,
   which are shut, never open and are never fought (story 12).
2. **Doors.** A door is open, shut, or chalked. Cards shut doors and chalk them. A chalked door stays shut against
   everything in the fight but the Porter. Things open shut doors with their moves (a drain hand tries the door;
   office staff run for the shelters), and whatever comes into the room comes in through a door and leaves it open,
   unless every door is chalked.
3. **Cage room.** A fight starts with one place in his folding cage. Cards build more (Pop-Up Cage, The Biggest Cage).
   A caught thing fills a place for the rest of the fight. A cage stays in the room, with what it holds inside it.
4. **Fright and nerve.** Every thing has a nerve (its own number, from the content) and a fright that starts at 0. A
   card frightens one thing by its own number and every loose thing by its noise. Fright only falls in two ways: a
   thing left alone for a whole turn (nothing frightened it) settles by a quarter, and a thing that runs out and comes
   back comes back calm.
5. **Shaken.** A thing at half its nerve or more is Shaken: it hits a quarter softer. Frightening is also defence.
6. **The run.** When he presses play, every loose thing frightened to its nerve runs, the one nearest its nerve last. A
   catch can make others run in the same press (Everybody Back In, section 8), so the run repeats until nobody moves.
   Each runs:
   1. into a cage with room, if a prize is in the cage this turn (section 5);
   2. else out of an open door, if there is one: it knocks him over on the way (its shown hit lands, past his Block as
      any hit), it is out of the room, and it comes back in through a door at the start of his next turn, its nerve a
      quarter higher, its fright 0, and it acts that turn. A thing that fled him will not force a chalked door: while
      every door is chalked it waits outside, and if the room is held first it is gone up ahead (story 6.2: the yard's
      crowd, in pictures, no fight);
   3. else into a cage with room: it is caught;
   4. else it is cornered: it stays, still broken, and its next hit is doubled. It runs again at the next press.
7. **The hold.** A caught thing's class says what holds it (section 4). At the start of his turn, a caged Euclid, or a
   caged Keter short of its days, gets out if any door stands open: it is loose again at half its nerve, and its place
   in the cage is free.
8. **The win.** A fight is won when nothing is loose, nothing is coming back or coming for a prize, and no caged Keter
   is short of its days. Every caged thing then goes down the stair to a cell on his block, with its first day chalked
   on the door (story 5.1).
9. **The loss.** His health reaches 0. Health carries from fight to fight (L7).
10. **The play button** ends the turn and says so (LN17, LN24). The screen shows before the press who will run and
    where: the run reads only what is public, so its forecast is exact.

A guard's net makes his next card tear the net and do nothing else; Side by Side, the twins, follow the format's rule
that one break-out frees both: a caged twin gets out while the other is loose. Each such rule is content (A4).

Nothing here kills, and nothing here is a timer on the player: nothing counts down to his harm, and the one count, the
hundred days, counts toward his win (section 3).

## 3. The hundred days, as the owner gave it, and the no-clock variant

**As given** (LN7, 2026-12-10; the owner's example, built first exactly as given): "you know what happens if I lock
this guy in a cage for 100 days." A caged Keter's cage counts days in chalk on its door. Each turn that ends with
every door of the room shut adds 25 days; a turn that ends with any door open adds none. At a hundred days the thing
is held for good: no open door lets it out. When nothing else in the room is loose or coming, the days it still lacks
pass in one cut, the way the format covers days 14 to 19 in a single jump (research `format.md` 1.3, beat 11). While
it counts, a caged Keter still lashes out through the bars at half its hit. The 25 is this draft's number; the hundred
is the owner's, and moves only on evidence with a cause table (LN7, P8).

**The no-clock variant** (L75: "nothing counts down and no rule fires on an announced turn"). A caged Keter is held as
a Euclid: it gets out through any open door until the room is held. The cage shows a count of turns caged that fires
nothing. Both are logged; the owner picks at stop 1 (research fork 8.1; `what-binds.md` section 6).

**What the count does.** It is a count toward the player's win, never against him; no rule fires on him at a known
turn. Its reading in the simulation: with the hundred days, a caged Keter got out 0.157 / 0.121 times a Keter fight
under the searching player (dev / confirm); without it, 0.193 / 0.171. The count was live (a Keter caged while
something else was loose) in 14% / 11% of the searching player's Keter fights. So the hundred days are a small, real
comfort: once a big thing has done its hundred days behind shut doors, a door opened by its company no longer lets it
out. Win rates do not move (section 17).

**The offer every tenth day** (research `format.md` 1.3, beat 6) is a card, not a rule: *Every Tenth Day* gives a
caged Keter a comfort, and it does not lash out this turn.

## 4. Classes: what it takes to hold a thing

The class is never a stat line (research finding 2; the house game check). It is what holds a thing once it is caught:

| Class | What holds it | Who has it |
|---|---|---|
| Safe | a cage | the Site's people (guards, staff, the Director), small things (moths, rats, furniture, dogs) |
| Euclid | a cage, while every door stays shut, until the room is held | things that get into everything: drain hands, lab things, typewriters, storm hands, fence walkers, the fog |
| Keter | a cage, while every door stays shut, for a hundred days | the old things and the hard rooms: the thing with a thousand eyes, the Copier, the thing behind every warning, the Van, the tall thing, the Counting Man |

Nerve is separate and per thing, so a Safe guard can be braver than a Keter. "Keter means it gets out." (story) is the
rule as the Site's people say it. The Beast's own page runs the ladder backwards (story 12); nothing in a fight reads
his class.

## 5. The risk module: a prize nobody asked for

The format's prize far too big for the person (research `format.md` 2.1) is the push-your-luck.

- **Its upside is the defining module's.** A prize card puts a prize in the cage for this turn: the next thing that
  runs goes into the cage even with a door open. One prize, one thing. It is how a player catches before the doors are
  shut: tempo, and the answer to a room with more doors than his hand can shut.
- **Its bill is the risk module's.** `prize` hears the cage's turn-end events; each prize put out is told: something
  comes for it, and arrives through a door at the start of the next turn (a thing of the act's own small kinds;
  content names them). It acts a turn after it comes (L117). If the room would clear first, it comes in then (the
  contract's `cleared.say`, at most `CLEARED_MOST` times a fight). It wants in, so it comes in through any door,
  chalked or not; coming in through a door that is only shut, it leaves it open, and a caged Euclid can get out by it.
- **L62.** The prize writes nothing of the cage's state. It reads the doors (public) and brings things in through the
  chassis's arrival; the cage's own rule opens a door for whatever comes in. It never takes back a catch.
- **Its value** at a leaf is each told arrival at what it costs when it lands (the contract's `value`, X4b's rule).
- **Measured.** The searching player puts out a prize in 8% of its turns and in 27% to 29% of its fights; greedy in
  21% of turns. It is a choice between none and all (X4b's sizing rule).

## 6. Hidden intent (B5.23)

Some things hide: the coat rack among the coats, the typewriters, the thing behind every warning, the tall thing, the
flagpole thing, the fog. Its intent is hidden, and a **Hiding** chip says so. The answer is shown and chosen: any card
that frightens it by name finds it ("Found you!"), and its intent shows at once. Noise does not find it. The Counting
Man never hides: when it counts with its face to the wall, its intent says so, and noise does not reach it that turn.
The simulation's players see every intent; how much is hidden and how often the answer is used is a T5 measure
(section 18).

## 7. The cards

Every card has a noise (0 to 5) and an act. Names send up a challenge-video format (LN10), or are the Beast's own
words from the story; every name is held to `belongs/*.json` by A3. Draft numbers.

**The starter** (10): Surprise! ×4 (frighten one thing 5; noise 1), Lean on It ×3 (Block 5 and shut a door; noise 0:
his back against it), Duck (Block 5; noise 0), Pop-Up Cage (cage room +1; noise 1), Hello, Everybody! (noise 4).

**The pool**, by archetype:

| Archetype | Cards |
|---|---|
| Loud | Turn It Up (Hype +3; noise 1), Hype Man (Hype +5; noise 3), Wait For It (Hype +2, Block 4; noise 0), **Megaphone** (power: each card you play frightens its target, or the loose thing nearest breaking, by your Hype; noise 1), The Big Reveal (frighten one thing 3 × Hype; noise 1) |
| Shut-in | Chalk the Door (shut and chalk a door; noise 1), Brace the Door (Block 7, shut and chalk a door; noise 2), Nobody Leaves Early (shut and chalk two doors; noise 3), Everybody Stays (shut every door; noise 4), Shut the Door (a slam; noise 2), **Last to Leave** (power: at each press, if every door is chalked, the lock grows by one and every loose thing takes 2 × the lock; any opened door sets it to 0; noise 1) |
| Pile-in | **Everybody Back In** (power: whenever a thing goes in a cage, every loose thing takes the number of things caught this fight; noise 1), The Biggest Cage (cage room +2; noise 2), Room for One More (cage room +1, frighten one thing 4; noise 1) |
| Prizes (the risk) | You Won a House! (frighten one thing 6, it is Dazed; a prize; noise 2), A Prize Nobody Asked For (frighten one thing 3; a prize; noise 2) |
| Variety | Boo! (every loose thing is Jumpy for two turns; noise 1), Never Seen Anything Like It (frighten one thing 4 × its different statuses; noise 1), Found You! (frighten one thing 7; noise 1), Hit the Deck (Block 9; noise 1) |
| The hundred days | Jump Cut (every Keter cage +25 days; noise 1), Every Tenth Day (a caged Keter takes a comfort and does not lash out this turn; noise 0) |
| The Porter's | After You (hold the cage door for him; noise 0) |

**Statuses, each applied and read** (L27):

| Status | On | Applied by | Read by |
|---|---|---|---|
| Jumpy | a thing | Boo!; lab things are born jumpy | takes half again from every fright |
| Dazed | a thing | You Won a House! (it holds the prize); an arrival | it skips its move; Never Seen Anything Like It |
| Shaken | a thing | the rule, at half its nerve | hits a quarter softer; Never Seen Anything Like It |
| Cornered | a thing | the run, with no door and no room | hits twice as hard; Never Seen Anything Like It |
| Hiding | a thing | content | hides its intent until found |
| Hype | the Beast | Turn It Up, Hype Man, Wait For It | Megaphone, The Big Reveal |
| Netted | the Beast | a guard's net | his next card tears the net and does nothing else |
| Hoarse | the Beast | the burn team's smoke | his cards' noise is one less this turn |

**What pays for variety** (L28): Never Seen Anything Like It reads how many different statuses a thing carries, and
the trophy *Mixed Bag* (section 9) makes noise land harder on a thing with two or more. A deck that only stacks Hype
cannot feed them.

## 8. Growth that multiplies: systems, archetypes, routes

A turn catches what its fright breaks, if its doors and cage room let it land. Roughly: **catches = (fright made) ×
(the share that lands in a cage)**, and fright made is **(cards played) × (what each adds) + (what the powers add from
their counts)**. The systems:

| Growth system | What grows | Where it comes from | Scope |
|---|---|---|---|
| **Hype** | fright each card adds to one thing | Hype builders; trophies that start a fight with Hype | fight |
| **The lock** | fright every loose thing takes at each press | turns in a row behind chalked doors | fight |
| **The pile** | fright every loose thing takes at each catch | things caught this fight | fight |
| **Cage room** | how many breaks become catches in one press | cage cards; trophies that carry a cage | fight |
| The deck, the better faces, trophies, the block | all of the above | rewards, Ruth's page, Nan's hatch, hard rooms | run |

Hype times cards played is a product; the lock and the pile hit every loose thing, so their worth is their count times
the room's crowd; cage room turns any of it into catches, and each catch feeds the pile. Snowballing stays (L133): a
press that catches one can catch the room.

**The three routes.** For each: the scaler (what grows with a count the game keeps), what the player arranges to feed
it, and what keeps it from going off alone. LN13's measure is `pnpm discover:routes` (with `scales`, T4); section 17
reads each three ways in the simulation.

| Route | Scaler, and its count | What the player arranges | Why it does not go off alone or beside any cards | Its steep cost of its own (P1) |
|---|---|---|---|---|
| **Loud** | Megaphone: each card frightens one thing by **Hype** (also The Big Reveal: 3 × Hype) | Hype builders (Turn It Up, Hype Man), played early, often | Hype does nothing without a reader, and Megaphone does nothing without Hype; at Hype 0 the pair is a noise-1 card | the builders are loud (Hype Man noise 3): built before the doors are shut, they push the room out of them |
| **Shut-in** | Last to Leave: every loose thing takes 2 × **the lock** (turns in a row behind chalked doors) | chalk on every door (Chalk the Door, Brace the Door, Nobody Leaves Early), kept chalked | shutting is not chalking: the starter shuts doors and never starts the lock; one opened door sets it to 0 | chalking is noisy and slow: a room of three doors takes two or three cards and their noise before the lock starts, while the room is still open; the Porter opens chalked doors, and in his fight it starts again each time |
| **Pile-in** | Everybody Back In: at each catch every loose thing takes **things caught this fight** | cage room (The Biggest Cage, Room for One More, Pop-Up Cage) and a crowd to catch | with no room the breaks are cornered and nothing piles; in a room of one there is no one to pile on | a cascade into too little room corners the rest, each hitting twice as hard |

Each breaks the game a little when arranged. Loud makes one card cage anything (an Act 3 Keter at Hype 15). Shut-in
makes a sealed room catch itself by the fourth turn. Pile-in makes one catch empty a crowded room, the "Everybody back
in!" press of section 16. None is a card that pays for being played last: their counts are Hype stacked over the
fight, turns behind chalk and things caught, and none counts the cards played before it.

## 9. Relics: what lifts a constraint, and what leans into the risk

The relics are trophies (story 6.5): taken from a hard room's thing caught, a store room or a boss's own room. A
trophy is lost with the thing: a hard room's thing that runs out a door and is caught later still pays; one never
caught pays nothing.

**Trophies that lift a constraint of the defining mechanic** (L21), so a player can go all in:

- *The Bottomless Cage*: cage room never runs out. Nothing is cornered; Pile-in goes all in.
- *Doorstop*: a door he shuts is chalked. Shut-in's lock needs no chalk cards.
- *Indoor Voice*: his first card each turn makes no noise.

**Trophies on the risk** (B1.4-risk-relics), so a player who finds them leans into prizes:

- *Second Prize* (upside): a prize lets two things in past the doors.
- *Consolation Prize* (upside): whatever comes for a prize brings prize money.
- *Cheap Prizes* (softens): whatever comes for a prize comes Shaken, at half its nerve.

*Mixed Bag* (L28): noise frightens a thing with two or more different statuses by one more.

## 10. Things, bosses, and the villain's cell

One idea per thing (research `capture.md` 7) is content; the mechanic gives each thing these levers: nerve, class,
moves that open or shut doors, call help through a door, net the Beast, hide, are brave (noise frightens them by half)
or timid (born Jumpy). Things grow by act (L123): Act 1's plain things have nerves 7 to 15 and hits 3 to 9, Act 3's
nerves 16 to 26; each act's hard things and boss sit above its plain ones (simulation numbers, A4's to set).

The three bosses each have a way in that the rules already hold:

- **The Counting Man** (Keter, nerve 48, with a drain hand from the block). It counts with its face to the wall (noise
  does not reach it that turn), turns round with a hit of 26, and opens doors. Caught, it does its hundred days while
  its company opens doors on it.
- **The Director** (Safe, no nerve). She is not afraid of him. The book's rule holds her: once she has called her
  guards through the doors and every one is caged, she is held for observation and goes in at the next press, if the
  doors are shut and the cage has room.
- **The Porter** (no nerve; the story's villain). He is never frightened and never raises a hand. He opens one door a
  turn, chalked or not, and lets things through the gate behind him: the hard rooms left behind (story 6.2) and his
  own callers. **After You** is his only way in: played on a turn whose press finds every door shut and a place in the
  cage, he goes in first, as his manners make him. "The same two words put him in a cell at the end." His end is a
  cell (story 12, To T3).

## 11. The built things of a fight, and what is made from what

The story's things (story 12) each have a place:

| Thing | Its place in the mechanic |
|---|---|
| a cage | cage room, built in the fight by cards; what is in it is out of the fight; at the win it goes to a cell on his block |
| a chalk mark | a chalked door (stays shut against all but the Porter); a Keter cage's days; a cell's day count at home |
| a door | the room's doors: what makes a scare a catch or a loss; the Porter opens them; the Hall Monitor shuts them |
| his camera | set down on a cage or a shelf, as dress; never a card-maker, a weapon or a resource (`capture-14`) |
| a net | a guard's move: Netted, his next card tears it and does nothing else |
| a shelter door | a door that is shut, never opens and is never fought (Act 2) |

| Made | From, in the mechanic |
|---|---|
| A card's better face | Ruth's page at a Rest room: a tier (Surprise! frightens 7; Lean on It guards 8; a power costs no noise) |
| Nan's stock | sixty years of things, up the tray lift: cards, the removal of a card, trophies, for prize money |
| Prize money | found on what he catches: each thing caught pays a little (its pockets); a thing that runs out pays nothing |
| A trophy | a hard room's thing caught, a store room, a boss's room (section 9) |
| A cell | every thing caught; the block's count is his run line's "cells: 14" (`run.carried`), and no fight reads it |
| The last fight | the Porter, the gate's guards and the hard rooms left behind, through the doors he opens (section 10) |

## 12. Between fights (B5.14-office)

The services are the story's rooms: a Rest room (sleep, or Ruth reads a page and a card gets its better face; one or
the other) and a Shop room (Nan's hatch at the tray lift). Each is a room on the plan, taken instead of another room,
so each costs an encounter, and home is the same place in every act: his block and Cell One, which the tray lift
reaches from every floor. The mechanic adds no act between fights (no `hub`) and nothing a player gets for free: the
block is a count and a scene. A fight pays per catch, so a room taken quietly pays more than one taken loudly.

## 13. The contract (X4)

Two modules. `cage` has the role defining; `prize` has the role risk. `secondWay` is not declared: a fight ends when
nothing is loose.

**`cage`, defining.**

- **State** (plain JSON, `enc.mech.cage`): each door's state; cage room; each loose thing's fright and statuses
  (Jumpy, Shaken, Cornered, Hiding found); who was frightened this turn; what is in the cages, each with its class and
  days; what ran out and comes back; Hype; the lock; the powers in play; this turn's prize.
- **init** lays the doors from the encounter's data (`EncounterDef.mech.cage`: doors, shelter doors), all open but the
  shelters; one place in the cage.
- **canPlay**: nothing is refused for a cost (the game has no pool: `unusedParts` names energy).
- **The card's act** reaches the module through `cardPlayed` (section 14's ask): the card's `mech` data names its act
  (shut, chalk, room, hype, prize, power, frighten one, noise), and the module applies it at once, so the screen shows
  the room change as the card lands.
- **hooks**: `turnStart` brings back what ran out (an arrival through a door, `addEnemy`), lets out a caged Euclid or
  short Keter if a door stands open, settles what was left alone; `turnEnd` is the run (section 2, rule 6), the lock,
  the hundred days and the jump; it emits `caught`, `ran`, `cornered`, `got-out`, `prize`, each with `about.foe`.
- **cleared**: `most` 3; brings in what ran out and has not come back, so a room never clears around it (unless every
  door is chalked: then it is gone up ahead, rule 6). A caught thing is off the board (the `cage` verb), so the
  chassis's cleared room is the win. The hundred days never hold a room open by themselves: the jump runs in
  `turnEnd`, before the room is checked, so a room with nothing loose has no Keter short of its days. A module still
  cannot win a fight (no `won` member is asked for).
- **enemyOp** (`{ op: "mech", id: "cage", ev }`): `door-open`, `door-shut`, `one-to-a-cage` (the Hall Monitor), `net`.
  **hitWords**: none (no flag of a hit is read). **intentHidden**: Hiding, until found.
- **progress**: things ever caught this fight over the encounter's written things, at most 1. Arrivals do not change
  the count it is over, and a thing that gets out stays counted, so it never falls (the gate's probe holds it).
- **value**: fright toward nerve on each loose thing, caught things by class (a Keter by its days), cage room against
  the loose, doors shut and chalked, the lock, Hype with a reader in the deck, minus what is coming back.
- **scales** (HJ; LN14 is T4's, this draft names the words): Megaphone "your Hype"; The Big Reveal "your Hype"; Last
  to Leave "turns behind chalked doors"; Everybody Back In "things caught this fight"; Never Seen Anything Like It
  "its different statuses"; every other card none.
- **cardText**, **observe**, **narrate**, **tell**: the doors as a row of words, each thing's fright over nerve as a
  chip and a number (L74), the cages with their days.

**`prize`, risk.** State: what is told and when it comes. `turnEnd` hears the cage's `prize` events; `turnStart`
brings each told thing in through the chassis's arrival; `cleared.say` brings what is still told (`most` 3); `coming`
counts it; `value` prices it. `writes` names nothing of `cage`. Every member runs under the L62 comparison and changes
nothing of `cage`'s state: the door a thing opens coming in is opened by the cage's own rule, at the cage's
`turnStart`.

**The gate** (`graph.ts` T3): the module's contract fits (this section, against `X4-contract.md`); three or more
growth systems (section 8: Hype, the lock, the pile, cage room, and the run's deck, faces and trophies); the risk
module writes none of the defining module's state (this section and section 5).

**What goes in `plan.ts`.** Modules `cage` and `prize`; archetypes loud, shut-in, pile-in; growth systems Hype, the
lock, the pile, cage room, the deck, better faces, trophies; the scalers of section 8; promises, among them: "every
card's noise frightens every loose thing", "a thing frightened to its nerve runs when the turn ends: a prize first,
then an open door, then a cage with room, else cornered", "a thing that runs out comes back at the next turn's start,
a quarter braver, unless every door is chalked", "a chalked door stays shut against all but the Porter", "a Euclid
gets out through an open door until the room is held", "a Keter is held for good at a hundred days" (and its variant),
"something comes for every prize at the next turn's start", "`prize` writes none of `cage`'s state", "`progress` never
falls", "After You is the Porter's only way in".

## 14. What it costs the engine

Each part carries its size from `docs/yard/beast/research/engine-costs.md` section 3.

| Part | The research's row | Size there | Here |
|---|---|---|---|
| A caught thing leaves the board | an enemy taken out without dying | S | a `cage` verb and a third `how` on `defeated` (ask) |
| The fight won with nothing loose | a fight won when every enemy is held, off the board | S | nothing new: the cleared room, and `cleared.say` for what is coming back |
| Euclid and Keter holds; a caught thing gets out | a hold that can break | S | module state, `turnStart`, `addEnemy` |
| The hundred days | a hold by a timer; a counter on screen | S | a number on a cage; L75's variant beside it |
| Fright, nerve, doors, cage room, the run | a counter on screen; module state | S | the module and its `observe`; the forecast through `endTurnPlan` |
| A card's act reaching the module | an audience meter with a `cardPlayed` hook | **M** | the hook the contract left out, with its first reader and its test (ask) |
| Things with no health | (none) | S | `unusedParts` names enemy health; the leaf's enemy-health term reads a constant (ask) |
| `prize`'s arrivals | a told arrival (delve's noise) | S | `turnStart`, `cleared.say`, `coming` |
| The block's count | a run-level collection | S | `run.carried` |

**Total: M.** The bots: no payload board, so no beam over slots (research finding 9). A hand of five with targets gave
a median of 5 distinct first plays (section 17), inside what today's card-tree search meets. The asks go to the
harness at T4 (`cage` verb, `cardPlayed`, enemy health unused), as delve's T4 asks did.

## 15. The copy checks (research section 2.3), a line each

1. **Slay the Spire's turn.** No energy and no damage: the turn spends quiet on the room, not energy against intents.
2. **Pokémon, Palworld.** Nothing is weakened by damage, nothing is thrown, no chance roll: a thing runs on its own
   when frightened, and the room decides where.
3. **Cassette Beasts, Inscryption, Library of Ruina.** A caught thing becomes no card, tape or page; the camera is
   dress.
4. **Monster Hunter.** No trap is set on a target and no tranquilizer: the cage is the room's and holds several.
5. **Luigi's Mansion, Ghostbusters.** No stun-then-pull and no wrangle; doors are the nearest thing to closing rifts,
   and here they decide where a frightened thing goes, not whether a catch counts.
6. **Undertale, Shin Megami Tensei.** No act menu, no sparing, no negotiation: a prize is bait in the cage, not a
   payment.
7. **Dredge.** Cage room is a count, with no shapes.
8. **Lobotomy Corporation, Cult of the Lamb.** Nothing is worked on in a cell, nothing needs upkeep, no meltdown
   timer; a hold fails only by an open door, and the block between fights does nothing.
9. **Magic's exile-until, Hearthstone's Dormant.** The cage is not a card in play whose loss frees the prisoner; the
   hundred days count toward held for good, the reverse of waking.
10. **The board games.** No doom track, no outbreak chain, no seals against a clock, no colour-matching.
11. **Content Warning, The Cabin in the Woods, Monsters, Inc., Secret Laboratory, Contain and Extract.** The views are
    no resource; no rule frees every cage at once (the Porter opens one door a turn); fright powers nothing, it only
    moves things; no respawn tickets; the block is a count, not a catalogue to complete.
12. **The game-show dungeon (format-38) and the share-or-take finale (format-29).** He hosts his own video; nobody
    hosts him; the finale's name is not used.
13. **Her Mark (four-dollars).** No symbols, no steps, no energy; the risk is no status like Drunk.
14. **The King Below (delve).** No slots, nothing fired in order, no width. The risk's bill has noise's shape (a told
    arrival a turn later); it differs in what triggers it: a prize the player chose to put out, not the sound of work.
15. **The house SCP game.** One player against the game's things, not a duel; no race of public tokens to a threshold
    by class (nerve is each thing's own, the class sets the hold); no shared breach counter.
16. **The yard's cage, spent twice as a villain's prison.** Every cage here is the hero's, built by him and filled by
    him.

## 16. A whole fight, turn by turn: the gate

*The Porter at the front gate*, Act 3's boss, played by the searching player with the Act 3 deck, dev seed 1000003
(`example.txt`). Four doors, all open. One place in the cage. The Porter (no nerve), two gate guards (Safe, nerve 26,
brave), and Everybody Back In and Megaphone in the deck. Health 70.

**Turn 1.** The Porter will call through the gate; each guard will hit 9. Hand: You Won a House!, Lean on It,
Surprise!, The Biggest Cage, Surprise!. He leans on one door (Block 5, quiet), builds the cage to three places, and
gives the first guard a house with two Surprises after it: 6 + 5 + 5, and half of each noise, since guards are brave.
The guard is at 18 of 26, far from running, and stands holding the house (Dazed). The prize is out; it lets nobody in
this turn, since nobody runs. Press play: nobody runs. The second guard hits 9 into Block 5: health 66. The Porter
calls through the gate, and `prize` tells something coming for the house.

**Turn 2.** In through the gate come storm hands (the Porter's) and a floodlight moth (come for the house), both
acting a turn later. Three doors are open. Hand: The Big Reveal, Everybody Back In, Room for One More, Surprise!,
Megaphone. He lays the two powers while the room is calm (Hype is 0, so Megaphone does nothing yet), Room for One More
(four places) and a Surprise! on the moth, and The Big Reveal on the storm hands for 3. Nobody is near breaking. The
guards hit for 5 between them (the first is Shaken), and one calls. Health 61.

**Turn 3.** A kennel dog has come in on a guard's call. The moth is at 14 of 16, the first guard at 18 of 26, three
doors are open, and the Porter will open the fourth. Hand: Last to Leave, Lean on It, Turn It Up, Hello, Everybody!,
Pop-Up Cage. Hello, Everybody! (noise 4) would send the moth out of a door, knocking him over on the way, to come back
braver. So he plays the two quiet cards, Pop-Up Cage (five places) and Lean on It, and keeps three in his hand. This
is the turn the mechanic is about: the strongest card in his hand is the one he does not play. Both guards throw nets.
Health 49.

**Turn 4.** Every door is open again. Hand: Duck, Surprise!, After You, Everybody Stays, Brace the Door. His first
card, Duck, only tears the guards' net. Then Everybody Stays (every door shut, noise 4: the moth passes its nerve),
After You, a Surprise! on a guard, and Brace the Door (Block 7, a door chalked). Press play. Every door is shut and
the cage has room: the Porter goes in first, holding the door for whoever is behind him. That catch is the pile's
first, and every loose thing takes 1. The moth runs, with no door open: in, and every loose thing takes 2. The first
guard breaks: in, 3. The storm hands break: in (a Euclid: it stays only while the doors do). The kennel dog breaks:
in. Five things in one press: "Everybody back in." The last guard hits 9 into Block 7. Health 47.

**Turn 5.** One guard is loose, at 11 of 26, and the cage is full. Hand: A Prize Nobody Asked For, Lean on It, Chalk
the Door, Hype Man, Hit the Deck. With no room, a guard that breaks now is cornered and hits twice as hard, and a
prize would bring one more thing. He guards (Hit the Deck), chalks a door, builds Hype to 5 for Megaphone, and keeps
the prize and the lean.

**Turn 6.** Room for One More: a place, and the guard at 22 takes 4 and Megaphone's 5. Press play: he goes in. Nothing
is loose and nothing is coming. Won in six turns, 23 health lost, six caught, nobody let out.

What it shows: a quiet turn kept for the room; a prize's bill arriving; a door shut that holds a Euclid; the Porter's
way in; a pile that empties a crowded room; and a turn held back for want of cage room.

## 17. The simulation

`sim.py`, Python 3, one process (it starts no pool). `python3 sim.py --pool dev --seeds 20 --acts --out
results-dev.json` and the same with `--pool confirm`; `--routes` reads the routes; `--example` prints section 16.
About 8 seconds a pool for the fights and 4 minutes a pool for the routes on this machine, at a load of about 20.

**Population.** 25 fights from the story's kinds (story 12): Act 1 five plain, three hard (the thing with a thousand
eyes; the Hall Monitor with two moths; Side by Side), the Counting Man; Act 2 four plain, three hard (the Copier; the
thing behind every warning; the burn team), the Director; Act 3 four plain, three hard (the Van; the tall thing; the
fog with two moths), the Porter. Each on 20 seeds of the yard's dev pool (1000003 to 1000136) and again on the confirm
pool's first 20 (2000003 to 2000136), by 3 players, under both variants of the hundred days: 1,500 fights a pool a
variant, 6,000 in all. Each fight starts at 70 health with its act's fixed deck (Act 1: the starter, Chalk the Door,
The Biggest Cage; Act 2 adds Turn It Up, Megaphone, Last to Leave, Brace the Door, Hit the Deck, A Prize Nobody Asked
For; Act 3 adds Everybody Back In, Room for One More, You Won a House!, Hype Man, The Big Reveal, Everybody Stays,
After You). **Act runs**: each act's six fights in order (four plain, a hard one, the boss), health carried, a Rest
room (30% of 70) after the hard fight and the Rest row before the boss, on 10 seeds a pool, by each player. The same
fight and seed deal the same shuffles and start every thing at the same place in its moves for every player.

**Players.**

- **random**: plays each card in a random order with a chance of one in two, at a random target.
- **greedy**: plays every card in its hand, in hand order, frightening the thing nearest breaking; it never holds a
  card back (it skips no prize).
- **search**: a beam of 10 (today's search keeps the same beam) over the turn: which cards, in which order, at which
  target, stopping anywhere; each line is valued after the press and the things' turn, by the modules' `value`.

**Results** (dev / confirm, the hundred days as given; the no-clock variant differs only where stated).

| Measure | random | greedy | search |
|---|---|---|---|
| Won, of 500 fights | 34.6% / 37.2% | 97.6% / 97.6% | **100% / 99.8%** |
| Won: bosses | 5% / 3% | 92% / 85% | 100% / 100% |
| Turns to win, median: plain, hard, boss | 6, 6, 7 / 7, 7, 7.5 | 4, 4, 6 / 4, 4, 6 | 3, 4, 6 / 3, 4, 7 |
| Health lost of 70, median | 70 / 70 | 16 / 15 | **10 / 11** |
| Things caught of those met | 50% / 52% | 76% / 75% | **97.5% / 97.5%** |
| Let out a door, a fight | 1.26 / 1.18 | 1.15 / 1.16 | 0.07 / 0.07 |
| Cornered, a fight | 0.16 / 0.18 | 0.31 / 0.24 | 0.08 / 0.07 |
| Got out of a cage, a fight | 0.18 / 0.17 | 0.55 / 0.64 | 0.27 / 0.21 |
| Turns with a card held back | 97% / 96% | 0% | **67% / 67%** |
| Turns that catch two or more | 4% / 4% | 22% / 22% | 19% / 20% |
| Turns with a prize put out | 10% / 10% | 21% / 21% | 8% / 8% |
| Act runs cleared, act 1, 2, 3 | 0, 0, 0 / 0, 0, 0 | 70, 0, 0% / 60, 20, 0% | **100, 90, 70% / 100, 70, 70%** |

**Paired, the same fight and seed.** The search won where greedy lost in 12 and 12 of 500 fights; greedy won where the
search lost in 0 and 1. The search lost a median 3 less health.

**Does a turn hold a choice?** A median of 5 distinct first plays (card and target); greedy's first play was the
search's in 25% of turns; the search left at least one card unplayed in two turns of three. Single fights from full
health hide most of the gap (both players win nearly all); health carried across an act shows it: greedy lets a thing
out about once a fight, takes its knock and fights it again, and runs out of health before Act 2 is done.

**The hundred days against no clock.** Wins, health and catches match within a point on both pools. A caged Keter got
out 0.157 / 0.121 times a Keter fight with the hundred days and 0.193 / 0.171 without (search); for greedy 0.257 /
0.221 against 0.45 / 0.486. The count is live in 14% / 11% of the search's Keter fights.

**The routes, three ways.** The shape is the scaling measure's (`routes.windows`, `routes.stress` in
`yard/harness/targets.ts`): the act's elites and bosses (12 fights) with their own things at ten times their nerve, so
the fight runs to turn 9; the searching player at a beam of 6; growth is the fright a turn makes over turns 7 to 9,
against the base's over turns 1 to 3; the base is the starter (it holds no scaler). Because a scaler here reads what
is loose and what is caught, one or two small things of the act come into the room each turn (the crowd), and both are
read. The line is `routes.line`, read from `yard/harness/targets.ts` by the script. 240 fights an arm; 90% intervals
by resampling fights. Dev pool:

| Arm | Crowd of one: growth [90%] | Crowd of two: growth [90%] |
|---|---|---|
| the starter (the base) | 0.95 [0.91, 0.99] | 1.26 [1.21, 1.30] |
| Loud: Megaphone alone | 0.99 [0.96, 1.03] | 1.31 [1.26, 1.37] |
| Loud: with Turn It Up, Hype Man, The Big Reveal | **3.72 [3.48, 3.94]** | **2.96 [2.79, 3.14]** |
| Loud: among four random cards | 1.99 [1.86, 2.13] | 2.03 [1.91, 2.17] |
| Loud: the partners without Megaphone | 1.57 [1.49, 1.66] | 1.84 [1.75, 1.93] |
| Shut-in: Last to Leave alone | 0.99 [0.96, 1.03] | 1.31 [1.26, 1.37] |
| Shut-in: with Chalk the Door, Brace the Door, Nobody Leaves Early | **6.36 [6.19, 6.55]** | **8.24 [7.87, 8.64]** |
| Shut-in: among four random cards | 2.08 [1.90, 2.26] | 2.46 [2.24, 2.68] |
| Shut-in: the partners without Last to Leave | 1.16 [1.12, 1.20] | 1.53 [1.47, 1.58] |
| Pile-in: Everybody Back In alone | 1.27 [1.22, 1.34] | 1.66 [1.57, 1.74] |
| Pile-in: with The Biggest Cage, Room for One More, Pop-Up Cage | 2.03 [1.90, 2.15] | **4.51 [4.18, 4.83]** |
| Pile-in: among four random cards | 1.81 [1.70, 1.94] | 2.25 [2.09, 2.41] |
| Pile-in: the partners without Everybody Back In | 1.24 [1.19, 1.28] | 1.44 [1.38, 1.49] |

The confirm pool, the same shape and population:

| Arm | Crowd of one: growth [90%] | Crowd of two: growth [90%] |
|---|---|---|
| the starter (the base) | 1.01 [0.98, 1.06] | 1.33 [1.27, 1.38] |
| Loud: alone / with partners / among random cards | 1.00 / **3.86** [3.64, 4.10] / 2.21 | 1.31 / **3.11** [2.91, 3.28] / 2.16 |
| Shut-in: alone / with partners / among random cards | 1.00 / **6.45** [6.28, 6.65] / 1.96 | 1.31 / **8.26** [7.85, 8.66] / 2.55 [2.32, 2.81] |
| Pile-in: alone / with partners / among random cards | 1.38 / 2.07 [1.95, 2.20] / 1.85 | 1.63 / **4.58** [4.22, 4.93] / 2.38 [2.23, 2.53] |

**What the numbers say.**

- The turn holds a choice that pays: the searching player holds a card back in two turns of three, lets a thing out
  once in fourteen fights against greedy's once a fight, and clears acts greedy cannot, with health carried.
- Every route reads under the line alone, and its partners without the scaler read under it too: each needs both. Loud
  and Shut-in clear the line with their partners in both shapes; Pile-in only in a crowd, as its name says: in a room
  of one or two it has nothing to pile on.
- Shut-in's reading among random cards sits at the line in the crowd shape: 2.46 [2.24, 2.68] on dev, 2.55 [2.32,
  2.81] on confirm. About two random fillers in five hold a chalk card, and one, played again each time the deck
  comes round, can chalk a three-door room by the late turns; the reading with its partners is three times higher.
  If the measure on T4's pack fails it (`bold.spike-proved`), the lever is the lock's step (2 a turn) or a chalk card
  that chalks one door only; neither is a cap.
- The three routes need different partners (Hype builders, chalk, cage room), so they count as three (`routes.count`).
- The hundred days are a small comfort and no clock: they change no win and spare a fifth of Keter break-outs.

**What the simulation leaves out.** Hidden intents (its players see every intent); the Director's and the Counting
Man's full moves (A4's); trophies, tiers, rewards and prize money; the run layer and the plan; the block's count. The
Porter's number in the log is noise that reaches him and does nothing.

**What the simulation changed in the design while it was written.** Each change was a failing measure first.

1. Fright that halved each turn made the bosses uncatchable (the Counting Man took 13 turns). Fright now falls only
   for a thing left alone a whole turn, by a quarter.
2. A thing that ran out of the room was gone, and the room cleared around it: the one-turn searcher let the last
   things out to end fights (about 0.6 a fight), and its act runs were no better than greedy's. It now comes back at
   the next turn's start.
3. Coming back a turn later and acting a turn after that made running out a free stun: greedy matched the search (98%
   against 99% of fights; with health carried both cleared Acts 1 and 2). It now knocks him over on the way and acts
   the turn it is back, and greedy now clears Act 2 in 0% / 20% of runs.
4. With escapes as the risk, the expert never chose one (0.008 a fight): a risk nobody takes is dead. The risk is now
   prizes, which buy a catch through an open door and bill a new thing a turn later; the expert takes it in 8% of
   turns.
5. With every card noisy and nothing settling, the searching player froze with things at their nerve less one and the
   doors open, and lost 4 boss fights in 10. Lean on It is now quiet, and a thing left alone a turn settles.
6. Last to Leave counting turns behind shut doors grew alone on the starter's leans (3.31 alone); it now counts only
   behind chalk (0.99 alone). Megaphone as a burst that spent Hype read flat on the measure (1.2); it now pushes one
   thing by Hype at every card.
7. After a Keter was caged with nothing else loose, the fight waited three empty turns for its days. The days it still
   lacks now pass in one cut.

## 18. Forks left for T5

| Fork | Measure, and direction, named before measuring |
|---|---|
| The hundred days or no clock | The owner's pick at stop 1; both built. If kept: the share of Keter fights where the count is live; below a tenth, the cut comes sooner |
| Hidden intents | The share of hiding things the expert finds before they act; above half, or Found You! is cheaper |
| The settle | The share of turns the expert holds a card back; it should stay between a third and four fifths |
| The prize's bill | The share of the expert's turns with a prize; between a twentieth and a fifth, else the bill moves |
| Shut-in among random cards | `bold.spike-proved` on T4's pack; if it fails, the lock's step, never a cap |
| The pilot's leaf | Whether the harness's searching pilot holds cards back as this one does (A2: its leaf must see the press) |

## 19. Decided in this seat

Each choice can be undone; the last column says how.

| Choice | Alternative | Why this one | How to overrule it |
|---|---|---|---|
| No energy and no damage: cards spend noise on the room | Energy kept, with fright as damage | Copy check 1; "a win without health at zero" is the research's first need; noise makes every card a cost to the room | Give cards a cost and let noise be one more number |
| A frightened thing runs at the turn's end, door before cage | It runs at once, or into the cage first | One press, one forecast: the screen says before the press who goes where; door first is the reason to shut doors | Make the run happen at each card |
| A thing that ran out comes back a turn later and acts at once | It is gone (it climbs ahead), or it comes back stunned | Gone let fights end by letting things out (change 2); stunned made running out free (change 3) | Send it to the stair; the plan's queue at the gate takes it |
| The risk is prizes | Escapes as the risk; a debt of promises | An escape had no upside the expert took (change 4); a prize buys a catch past an open door and bills a thing a turn later | Make escapes the risk with an upside (prize money on the way out) |
| Classes set the hold, nerve is each thing's own | Class sets the nerve | The house SCP game uses class as a stat line (research finding 2) | Tie nerve to class in A4's tables |
| The hundred days count 25 a shut turn, with the jump | 10 a turn (ten turns), or every turn whether shut or not | A Keter fight is four to seven turns; doors shut makes the count a hold, not a clock | Change `DAYS_A_TURN`; drop the jump |
| Lean on It is quiet | Every card noisy | The search froze with nothing quiet to shut a door with (change 5) | Give it noise 1 and add a quiet door card |
| A thing left alone settles by a quarter | No settling; halving each turn | Halving made bosses uncatchable; none froze the board (changes 1, 5) | Change `SETTLE` |
| After You is the Porter's only way in | He is frightened like the rest | The story: the only thing that holds him is his manners; "the same two words put him in a cell" | Give him a nerve |
| The sim sits in the seat's scratch folder | Beside this draft, as delve's did | This stage's brief writes scratch files only there | Copy the folder beside this file |
