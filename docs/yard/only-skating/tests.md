# Only Skating: what its tests keep

Step 1 of docs/yard/TESTS.md, 25 December 2026: what has to stay whatever else goes. One line for each promise, each ruling of the owner's and each
kind of real bug, with the test that shows it. A name is a file of `yard/games/only-skating/test`; with `c/` before it, of `client/test`; `.test.ts`
is left off. Dates are of 2026. A slip that a builder made and caught in the same hour has no line. Nothing was taken out and no test was changed for
this list.

## The suite as it stands

At `d4b6292e13`, on a rented machine of 8 cores that others used too (load 2 to 10), four files at a time, one part after the other. What counts for
the goal of two minutes is the third row:

| part | files | tests as run | lines | minutes | minutes of one core |
|---|---|---|---|---|---|
| the page (`client/test`) | 131 | 1,635 | 23,294 | 23.4 | 84 |
| the rules (`test`, without the sweeps) | 88 | 1,815 | 21,868 | 5.3 | 15 |
| both | 219 | 3,450 | 45,162 | 28.7 | 99 |
| the sweeps, run by themselves (`game.soak`, one in `hub`) | 1 more | 34 | in the above | 15.4 | 21 |
| `art/spans`, which are tools | 3 | 3 | 94 | 0.3 | 1 |
| all of it | 223 | 3,487 | 45,256 | 44.4 | 121 |
| helpers, questions, the truth harness | 22 | | 6,273 | | |

The rules after their cleaning (`c49538ed4f`, 25 December, one such machine that others used too, load 4): `test` 30 files, 381 tests (227 of them the wiki's
answers, played), 1,838 lines, 0.8 minutes; with `c/planted`, which asks the page for what thirty of the old files asked the rules' insides, 31 files,
476 tests, 2,049 lines, 1.6 minutes. Nothing is red.

At `d4b6292e13` twenty files took three fifths of the time. Seconds of one core, with the longest test of each:

| file | seconds | tests | its longest |
|---|---|---|---|
| `c/looked` | 364 | 24 | 123: is said once on each blessing, in its tooltip, on the debt's keyword and on its chip |
| `c/looked-r2` | 286 | 30 | 94: are drawn over the page the step came to, one picture at a time, and done once gone through |
| `c/vigil` | 284 | 61 | 103: stands her board on what she rides, and the foes on their floor and perches, at every aspect |
| `c/ride-on` | 271 | 31 | 136: is the health riding on takes, over a run's fights, and what it is made of adds up to it |
| `c/last-stand` | 251 | 8 | 33: stands over her in the light, however long the page stood still on the way there |
| `c/pages` | 221 | 3 | 0: reaches the game's pages from its pack |
| `c/way-back` | 205 | 3 | 196: is on every page what it was there, over two acts' ends and a reload, and the same presses lead ... |
| `game` | 181 | 22 | 69: t2 finishes each of the pack's fights with the starter, and wins Act 1's first fights |
| `run-plan` | 174 | 4 | 91: agrees with four thousand runs down the usual way |
| `c/seal` | 169 | 77 | 68: says it on every landing of the kept fights |
| `c/columns` | 159 | 9 | 59: has what is stuck on him nearer to him than to anybody, and off what they will do while a card ... |
| `c/would` | 152 | 24 | 26: are the numbers after it is played, for every play of the hand in every kept fight |
| `c/phone` | 148 | 83 | 21: is a page of choices to what a finger holds open on it, and the wiki's word there is all of its ... |
| `c/bodies` | 144 | 33 | 31: comes over a slow line in a first copy that is fit to stand in his place |
| `c/facts` | 120 | 19 | 37: are the client's |
| `c/bill` | 119 | 2 | 118: the blows and the parts, less her Block, are what every end of every fight takes |
| `c/map-names` | 95 | 6 | 1: leads from each name on the map of Act 1 to whoever stands there, else to such a stop's page |
| `c/undo` | 93 | 10 | 45: leaves a record that is played again to the same end |
| `c/changed` | 90 | 1 | 88: is on her in every fight and every picture, whichever gods it was, whatever hangs on her and ... |
| `forks` | 85 | 31 | 40: drafts a strict plan's run by its kind alone |

Three files spend theirs before their first test: `c/pages` (221 s, for 3 tests), `c/last-stand` (183 s), `c/phone` (88 s). They play or draw at the
top of the file.

Red as it was measured, ten tests of the 3,450:

- `c/terms` (3) and `c/words` (1) hold an older sentence of the wiki's on the 720 ("×4"); it was mended that morning (39ea245d55) and now says what
  the fourth spin brings. The game's words again: step 3
- `c/between` (2) looks for the words under WALK ON at the pump room, which now says TAKE NONE by itself (ed038198e9): step 3
- `c/card-plus` (2) takes "Hands you Sign Here" for a card named without its +, since the sentence now begins with a capital letter: the test's own
  fault
- `card-plus` (1) is right: client/spot-sign.tsx names When in Rome by its bare name where hers is a fixed one. A small real fault, and more than one
  line: the sign has to know which card is hers
- `c/bodies` (1 of 33) measures the angle of Lord Alabaster's rod, which is looked at and not measured: step 5

And in the sweeps four, none of which found a fault of the game: `game.soak` asks for a move the Crawler no longer has, plants a break that no longer
breaks, and plays its big one past its own ten minutes (so whether a fight is left at the turn cap was not answered here; `yard playable` and the
counting ask it); `hub` finished no whole run in its four minutes. They ask the clock, not the game: step 5

## Promises

- **What the page says before a thing is done is what then comes of it**: every number, every fall, every price on LAND, RIDE ON, END TURN, on a card
  and over a foe. `c/truth` (every fight, played through the page's words); `c/planted` (every fight in the few states that matter most, and a row for
  each state in which something else once came). What is said of the turn after: `c/would`
- **The same seed gives the same run**: `c/undo` (a record is played again to the same end), `game` (Tier 0 on every fight)
- **A step never changes what it was given, and looking ahead never changes the fight**: `game` (Tier 0), `copy`
- **A saved run opens in the next build and goes on; a kept one opens too**: `c/saved`, `c/end`
- **No fight and no turn goes on for ever**, whoever plays and whatever she holds: `standoff`, `stale`
- **On every turn there is an end she may take**, held, whistled or roped, and one that does not kill her: `game`
- **A click or a tap never spends**: `c/second-tap`
- **UNDO brings back what was, whole**, and the same choice made again gives the same: `c/undo` (Hard and Regular), `c/way-back` (Regular, over acts
  and a reload)
- **Whatever she can do can be done by mouse, finger and key, and every sign answers**: `c/over-him`, `c/tips`, `c/thumb`; that each card and each
  control can be used is asked by `yard touch`
- **No page has a dead end**: `yard playable` plays a run and answers every question once; a page that asks where nobody can answer: `c/answers`,
  `c/undo-over`
- **The wiki says what is true**: `c/wiki-questions` and `wiki-questions` (each answer is played), `c/wiki-health`, `c/wiki-turns`
- **Whoever has all her health is not felled by one blow of a debt**: `bailiff`
- **What an act's end gives back is what the map said before it** (2026-12-25): `c/given-back`; it goes into the truth test's walk, or stays as it is,
  34 lines

## Rulings of the owner's

The words are in docs/yard/BRIEF.md under the number, unless they stand here.

- 5.99 "sometimes I will click on a card and I don't actually want to play it": `c/second-tap`, `c/shop`
- 5.4 every control has its words under the pointer: `c/tips`
- 5.27 the map shows the whole act, and who waits at its end: `c/map`
- 5.39 the price of a gift comes later: `hub`. LN264, the line when a debt goes, to the letter: `story`
- 5.39, LN612 two gifts an act, eight a run; LN621 with eight she can redeem Velvet at 1 health; LN613, LN614 the last fight in three parts: `hub`,
  `park`
- 5.42 an offer can be refused, and has a couple of things: `hub`
- 5.53 LN503, LN508 "I can't seem to play pressure flip!": `c/second-tap`
- 5.53 LN498, LN509 four of a kind is an Ultimate and pays: `feats`; its star stands before the sum: client/sum.tsx
- 5.53 LN500, LN501 a ride keeps every trick, and its price is said: `line`
- 5.53 LN496 a word opens its page of the wiki: `c/tips`, on the map `c/map`
- 5.54 every kind has its own god-trick and its own feat: `line`, `feats`
- 5.55 LN528 a card held under the other button shows what a fix makes of it: `c/peek`; LN529 a fix worth wanting: `pool`
- 5.56 LN535 the game's one sentence, to the letter: `story`
- 5.56 LN538 the cart sells what no fight pays; LN540 a fight's coin varies: `run`
- 5.56 LN539 "card removal (should only show your deck when you click and should allow you to back out)": `c/shop`
- 5.57 LN545 a run begins with three parts dealt, one taken: `run`
- 5.58 LN563 nothing is earned by staying: `staying`
- 5.58 LN577 "It needs to be a bit more sinister": the gift is held out of the dark, its price written on it: `c/offer`
- 5.58 LN566 a Bailiff knocked out takes no gift away: `bailiff`
- 5.59 LN598 to LN623 the figures of the rule: one symbol of each kind goes at a ride, a grind gives Block, spin multiplies, Hands give Grip, doubles
  let two debts go, 2, 4, 8, 16 as they close in: `line`, `feats` (once each, by hand; the figures live in tuning.ts beside their LN)
- 5.59 LN602 the counter "Land 2 more grinds to clear the debt": `feats`
- 5.60 LN624 a god for each kind, and a gift is mostly a trap: `feats` (each god takes the feat his own kind leads)
- 5.59 LN601 a boss may fall on the first turn: `game`
- 5.62 LN661 the starter has a trick of each kind: `pool`; LN663, LN665, LN666 what a second and a third of a kind bring: `line`
- 5.87 and 5.145 undo, far more generous: `c/undo`, `c/way-back`, `c/way-list`
- 5.99 "a divine golden hand reaches out and gives you a high five", with coin, for the longest line of the run: `hand`
- 5.111 "it feels good to break the game; I guess I'm just a little disappointed because I got it in like my first couple of fights": `run`
- 5.116 "The 'Baliffs' do not need to fight on your side; having the blessings is sufficient.": `bailiff`
- 5.116 "help figure out how to keep the fun but give it some challenge": `play-first`
- 5.120 a card pointed at covers no other: `c/hand-on`; the lists of cards are one: client/card-list.tsx
- 5.129 a sign and a number, the odd rule in one or two plain sentences: `place-sign`; said large until her first press: `c/place-sign`
- 5.133 an act has several bosses, one of them dealt to the run and seen from its first step: `map`, `c/map`, `c/doors`
- 5.135 one villain a game: `story`
- 5.138 the same four signs at the same corner, the map always there: `c/corner`; the wiki has hints: `hints`
- 5.143 "Little + next to the card title!": `c/card-plus`
- 5.144 nobody plays a fight with an older drawing: `c/late`
- 5.147 REGULAR, HARD and TUTORIAL start in one press: `c/title`; "we should store run histories locally but only on demand": `c/end`
- 5.148 what is picked up shows every place that takes it, and no other: `c/takes`
- 5.159 no kettle and no teapot: `no-kettles`
- 5.160 "this leads to optimal play being unfun where people cycle through their decks to pick the right card": `staying` (every part, and
  every card that gives coin, health or anything for later)
- 2026-12-22 "it would be nice to be able to avoid taking them if we desire.": `gifts`
- 2026-12-23 "Names jump in the hand" and "+4 is white, +2 yellow" (two inks, two meanings, said under the pointer): `c/signs`
- 2026-12-23 "Two numbers stand alone and say nothing of what they are": client/sum.tsx
- 2026-12-24 "NEXT: the heads of the next foes.": client/next-in.tsx
- 2026-12-24 no change of a god on her is a long cut along an arm: `c/changed`

The house's own, beside them: no name, figure or word of the wargame that the one sentence jokes about (`story`).

## Real bugs

One line for a kind of bug, the single cases in it. "Somebody" is a person who played; "whole runs" are the machine's players, whose finds a person
would have met. After the colon stands the test that shows it; **class** means that the test asks it everywhere and not only where it was met.

### What the page says before is not what comes

- Whom a landing fells: three Pressed Men marked as fallen, one fell; a Crawler of 36 gone under a line of 32, unsaid (12-24); two Bailiffs felled
  with one of the Two Brothers, unmarked (12-25); "Trooper 1 stands at 6. Trooper takes 18 and falls." (12-23). Class: `c/truth`; by hand `c/planted`
- What an end takes off her: "RIDE ON: -13 and -4. I read 13 and lost 17" (12-23); LAND 14 beside a 9 over the foes (12-24); 0 on the button and 209
  taken with Bail Money (12-23); -10 on both buttons under the Town Clock's -9 (12-24); a soldier who falls down the stairs counted in the ride
  (12-23). What a place takes, said beside it and not as a part of it: 39, and 7 in his pot (12-25). Class: `c/truth`
- What the last landing of a fight takes: ALL DOWN, no heart on it, 39 health became 33; a room's 6 that were 24; the flood with nobody left to take
  (12-23, 12-24). Class: `c/truth`
- What a card takes and gives: cards that took 4 to 8 health unsaid (12-23); an Overrotate of 3 that took 6 under the Twin Tail, a Handrail of 4 that
  gave 7 (12-24); Block of 5 that was 101 under the Medal (12-25); every card one energy less until the first was played (12-23). Class: `c/truth`; by
  hand `c/planted`
- A card or a part that does nothing of its words, or does it over and over: Brass Kicktail, a fixed card under Locals Only, High Five again for each
  blow of whoever steps in (12-25); a fixed card's second Block that comes to nothing (12-25). Class: `c/truth`; by hand `line`,
  `c/planted`, `c/idle`
- The men stood in another order than the landing runs in, on a phone (12-23, 12-24). Class: `c/vigil`, every fight at a desk and on a phone
- What a card brings to the line: +39 in the hand and 78 in the line (12-24), +24 for a trick the No board refuses (12-24), whose spins the multiplier
  is, with Tre Flip (12-25). Class: `c/truth`
- What a landing or a ride pays: the tram fells the last of them and nothing is paid (12-25); Kick Out paid a debt and nothing said so, and before
  that did not pay it (12-24); 50 coin promised to somebody with none (12-24): `c/planted`, `staying` (the tram), `feats` (Kick Out)
- What a foe does next: "Swing 12" and 18 or 21 came (12-24); a cleaver three turns off shown as the next blow (12-24); a Bailiff announced with 20
  health who had 160 (12-23); "no Gallery Attendants arrive and 7 damage" (12-24). The number over him in the Deep Pool was the ride's, then a
  landing's (12-24). Class: `c/would`; by hand `c/planted`, `arrives`
- Somebody who gets up again: "he goes down" and "he stands at 270" in one breath (12-23); how often he still does, one too few (12-24); after he is
  up in her own turn, his blow unsaid (12-25). Class: `c/truth`; by hand `c/planted`
- A move that is hidden: both cards said "4 now" and 74 came (12-24). Class: `c/planted`
- A number that counts itself twice or another thing as well: 379200 for a landing of 2528 (12-23); Lean On It twice in the next line (12-23); Decay
  unsaid (12-24); "159 x38.17" over a landing of 1,045 on a pot (12-24); the half of a number, "2.5 Block". Class: `c/truth`; by hand
  `c/planted`, `stale`
- "Your line: 13" under the pointer while LAND said 25 (12-22): `c/truth`
- END TURN said 0 where a trick still waited for the draw (12-23): `c/planted`
- What is next turn's: a promised number that fell, a guard that was gone (12-23, 12-24). Class: `c/would`
- The page of the wiki gave foes 20 health who had 160 (12-23), a next move to men who only come in (12-24), nothing of what Hard changes at the clock
  (12-24): `c/wiki-health`, `c/wiki-turns`

### Something happens, and nothing says what or why

- A debt's price, struck over the line, came back for the next debt; one landing paid another debt than the one meant (12-23, 12-24): `feats` (the
  ways to pay)
- No LAND behind the Oathless's sword and not a word of why (12-23); held by one man, "you can land only on him", and the pot could be landed on (12-24).
  Class: `unreached`
- A trick that scores nothing, a roped spin, a trick that "is none": bright in the hand as any other (12-23, 12-24): `c/place-sign`,
  `place-sign`. The Pebble, which nobody can play, stayed bright as the others went dark (12-24): `c/hand`; two plain cards that Quick Feet does not
  count (12-22): client/asks.tsx
- A sign's count that leaves a trick out or takes one too many: Locals Only (12-23), the Wrights' Shrine, the Plaza (12-24, 12-25): `crowd`,
  `place-sign`
- A Style that promised a circle ended after one round (12-24): `line`
- Why the second Bailiff hits harder was said nowhere (12-23): `c/offer`
- Somebody steps in out of nowhere, or a place's rule passes one by, or a boss's sign hangs over a Bailiff too (12-23, 12-24): `arrives`, `no-part`
- Energy gone next turn for falling: two gone, then four, and nothing on either button (12-24): `c/over-him`
- What one who waits will hit for, doubled each turn he waits: 58 and 35, two runs lost (12-24): `c/over-him`
- The multiplier stood at 27 before a card was played (12-23): `c/times`
- Coin a trick earned was never seen to come; a fight took 100 off the boss of the act, unsaid on the map; the landing to beat was a
  number she had never seen (12-23, 12-24); won unseen, and the next Provost moved all the same (12-25): `later`, `c/pays-later`, `c/map`
- "Which something of yours looks for", a price only in what the line would pay with, a sign that went dark with its trick while the place went on
  taking (12-23, 12-24): `c/place-sign`, `place-sign`, `c/planted`
- The last page: "Greedygut beat you" of one who had hit only her Block (12-23); "three more Block and you're still up" to somebody who could get none
  (12-24); a run without a number, a gift left out (12-24, 12-25): `c/end`, `c/hindsight`
- A price the coin does not reach, "or it's gone" (12-24): `c/shop`
- A small card without its price in health or coin, or without half of what it does (12-22, 12-25): `glance`, `c/signs` (each card there is)
- Of six cards up the last sticker showed its grind and not its +11; a ride took signs off the bar, and each card went on showing the one it had put
  there (12-23): `c/chips`, every card there is
- Of 12 health the lesson's first line took 6, and the 6 on his bar could be what it takes or what it leaves (12-24): `c/lesson`, and that each of its
  steps is solved by the act it asks for and by no other
- "4/11" on a page whose corner said 12: a count of the deck that leaves some out (12-24): `run`
- The sum of a line that had landed stood on, on a slow machine (12-23): `c/num`
- A name that led to a word and not to who it is: the bosses on the map (12-24): `c/map`
- A sign read as another thing: coins over a soldier, the bolt as a price of energy, "½" on a card (12-24, 12-25). Whether a sign is read right is
  asked of somebody new; the tests hold only what was done about it: `c/misread`
- The two piles were pictures with a number, and a press on them did nothing (12-23): `c/piles`

### A fight, or a turn, that never ends

- A small deck behind Block before foes who call more: 430 turns (12-22); Block and blow that both double, 26 turns (12-23); a ride for ever with no
  Grip (12-24); a line that stays after a landing puts the last boss down each turn (12-23). Class: `standoff`; it takes in the ride, the last park
  and the gods
- A turn that goes on by itself: two Mixtapes in a deck of eight (12-22), Primo beside a Powerslide with nothing left, under Bail Money, over a
  landing (12-23), cards at no cost that draw each other (12-24). Class: `stale`, asked of all cards of a small deck in hand
- A deck that throws its last scoring cards away: the worms and the chipper between them (12-22, 12-23): `company`

### No way on

- A Rest had no control (12-15); from a Rest and its fix the map lit no way on (12-24): `c/answers`, `c/corner`
- Long Game asked to sort the draw pile in the middle of the foes' turn, and nothing answered (12-23). Class: `game`, `c/answers`
- RIDE ON could be pressed while the crowd asked, and their turn played behind the question (12-23): `c/answers`
- UNDO on the kerb under a picture did nothing (12-24); WALK ON lay over the hammock's own button (12-24): `c/undo-over`, `c/second-tap`
- With an explanation open, a tap on LAND, RIDE ON or a card only shut it (12-24); a card dragged to the place drawn for it did nothing (12-24):
  `c/thumb`, `c/onto-board`
- After a won run CONTINUE played the ending again (12-22): `c/title`
- Every way out of a room killed her: only the pots were left to land on (12-23). Class: `game`

### The game stopped

- What riding costs was worked out by writing into the state: the page stopped (12-22). Class: `game`
- A foe felled by the answer to a landing (12-22); Kick Out laid at Old No while he forbids hand tricks: he hits her for it, it lands at once, and the
  price of a trick was asked of an empty line (12-25, found by the test). Class: `game`, Kick Out in every fight
- The golden hand's bones, which she has none of (12-24): `c/changed`
- The landing that brings the Receiver out of Velvet: the boss's name went by the foes the page knew of and his place by those it had laid out,
  and the page said that it had stopped (12-25): `c/steps-in`
- A word the browser's shader language keeps for itself: `c/shader-words`
- Links to pictures that were not in the store: the site could not be built (12-23): `c/pictures-in-git`
- A ring of files that closed: the wiki could not be built, nor the site with it, and every test was green (12-25): `c/doors`

### A saved run

- Every new build refused the run somebody was in the middle of (12-22); one from before the boards threw at the next trick (12-23); a board won on
  Hard could not be gone on with (12-23); the worms' meals, "unknown card 1" (12-24). Class: `c/saved`; into its table go a run on each of Wheels's
  boards, a fight saved before its place had its trick on Hard, and one of a build whose worms and Lost Property kept other things

### UNDO

- A card fixed at a Rest stood though the choice was taken back; the map's picture played again; the deck stood open; UNDO had two places (12-24).
  Class: `c/undo`; what stood open over the page: `c/undo-over`
- A lost run gone back into and given up before its first fight had never been (12-24): `c/way-back`

### A press does another thing than what is under it

- The neighbour's card was played; the third of seven was up and the first took the press; a card put back came up again; the mouse resting where the
  map had been (12-23, 12-24): `c/hand-on`, `c/thumb`
- A press bought or fixed at once (12-22); a finger held to ask took the thing (12-24); in the shop the second tap put it back (12-24). Class:
  `c/second-tap`
- LAND under a raised card landed the line, and a click over LAND's head did (12-24): `c/over`
- SKIP where NEXT had been: the whole lesson gone (12-24): `c/thumb`
- A card let go on the one beside him went to another foe; one held by its corner hung far off (12-24): `c/takes`, `c/onto-board`
- A mouse that rests on RIDE ON after the press said the next ride's 37 for 10 (12-24): `c/thumb`
- Escape out of the map put down the card behind it as well (12-24): `c/corner`

### A blow nobody can answer

- A debt's Bailiff: 54 to 72 on turn 1 (12-22), two or three hitting at once and doubling (12-23), 150 on turn 2 of a plain fight (12-23). Class:
  `bailiff`. Three soldiers of a plain fight for 90 on turn 1, with nothing owed (12-23), Act 4's weaker than Act 3's (12-23): the same
- The last boss: 268 worn Block as two hits of 78, the Block let out as a first blow of 46 to 422 (12-23): `park`
- The hardest blows of a room in one turn, the turn after an easy one (12-23): `bailiff`

### The map and what is offered

- No Shop in all of Act 2 with 400 coin in hand; an act that ended in four Rests alike (12-22): `map`
- The same fight twice in an act (12-13), the same three fights opening two runs one after the other (12-23): `map`, `c/next-run`
- The pump room showed the same two in every run (12-22), and a debt there is a Bailiff of 600 in the last fight (12-24): `hub`
- A part that "suits" every deck, so nine runs in ten were offered it (12-22): `run`
- A part went on her board unasked (12-23); three rides for a prize that was one part, take it or leave it (12-24). Class: `gifts`
- A win that keeps a whole bar for the next fight won most of Act 1 on turn 1 (12-24, 12-25). Class: `staying`
- First cards that speak of a bar she has not seen (12-23), a card that does nothing in the act it is offered in (12-25): `run`
- Coin words that did not say who pays whom (12-24): `words`
- Three boards waited and the title did not say so; one was taken for another, and the run given up for it; the page's one sentence sent somebody to
  Hard and lit REGULAR (12-24): `c/title`, `c/stood`

### A slow line, a slow machine

- The first fight was played to its end by the stand-in figures; the bodies came a quarter of a minute late; the kerb had holes in it (12-24). Class:
  `c/site`, and how old a figure may be: `c/late`
- A page left stood for five to fifteen seconds while the next was on its way (12-24): `c/first-minute`
- The whole track beside the first bodies, a third of the line (12-24): `c/first-minute`
- 2.3 seconds without a picture at the press on HARD, the fight's page painted under the story that covers it (12-25): `c/first-minute`
- With no 3D the box of a missing picture stood where she rides (12-22), the grey slab of one beside two of the bosses' names (12-24): `c/look`

### One thing lies over another, or runs off the page

- Some eighty single cases, desk and phone, 12-22 to 12-25: signs over heads, prices over prices, a tail over a card's words, the map's sign over her,
  rows past the page's edge. They are one bug. `pnpm yard playable` asks for it on every new page of a run and on every page our frames have, at 1728 by
  934, 1280 by 720 and 844 by 390 (loops/laid.ts), so what stood of it in twenty-nine files of the page goes. What it does not ask stays, one test for
  each kind: a card taken up, a step held in its middle, cards over cards, what an open panel covers: `c/over`

### Seen on film

- The page went on before he lay, she was hurt with no blow, a debt paid under the next Bailiff's words, a man stood up in another's body (12-23,
  12-24): one test, that a fight's end waits till whoever fell lies and that every loss of hers has a blow and a number: `c/ends-wait`. Asked so, it found
  what a place takes of her at a ride or a landing, which went off her bar with no number at her (12-25). The rest is looked at
- Bodies: feet in the floor, a cloak through both legs, a hammer through a hood, a badge over a face (12-23, 12-24). No test: a film and a look. Every
  card one pose, "nobody skates" (12-21), and the first hand there all at once (12-23) were seen the same way. `c/bodies` keeps
  that every figure has its file, its clips and its joints, `c/vigil` that every fight has its place and everybody in it a figure, and `c/changed` the one
  ruling on her arms (2026-12-24)

## One test for a class

Each goes in by the door a player uses. The first group is there and takes in the others' cases; the second has to be written.

There, to be kept and widened:

- **The page's word is kept**, `c/truth`: every fight, played by turns nobody chose, each word of LAND, RIDE ON, END TURN and the cards held against
  the step. Takes in the single cases of `c/hand-points`, `c/brings`, `c/bill`, `c/falls`, `c/seal`, `c/ride-on`, `c/brothers`,
  `c/clock`, `c/hammers`, `c/strip`, `c/on-a-thing`. What the dealt fights do not reach stands as one planted state each in one table, `c/planted`,
  read by the same eyes (`client/test/truth/says.ts`): the rules' single cases of LAND, RIDE ON and the cards are there
- **What holds next turn too**, `c/would`: each card with each gift, one turn further. Takes in the "next turn" cases of `c/over-him`
- **Every fight ends**, `standoff`: a small deck that only blocks, in every fight, at the last park and on a ride without Grip; seven who play so
- **Every turn ends**, `stale`: whoever plays what leaves the most cards and energy, over every card, part and Style, and the loops
  that were found
- **An old run goes on**, `c/saved`: a table of runs as earlier builds left them, each opened and played one turn. Takes in a run on each of Wheels's
  boards, a fight saved before its place had its trick on Hard, and one of a build whose worms and Lost Property kept other things
- **UNDO at every stop**, `c/undo`, Hard and Regular. Takes in `c/undo-up`, `c/marks`, the undo cases of `c/seen`
- **First press lifts, second takes**, `c/second-tap`: every page that offers something, mouse and finger. Takes in `c/shop`, `c/between`,
  `c/fixer-r5`, `c/thumb`, `c/parts-choice`, `c/takes` where they ask the same
- **The press takes the card that is seen**, `c/hand-on`: a pointer that goes, rests and presses while cards are drawn, played and put back. Takes in
  `c/hand-aside`, `c/hand-row`, `c/stickers`
- **Nothing better by staying**, `staying`: a won fight ended now or three turns later, with every part and every card of coin, health or later
- **All of her health, one blow**, `bailiff`: the debts' men and whoever stands in any fight
- **Nothing reaches a run unasked**, `gifts`
- **Nothing asks where nobody can answer**, `game`: every card and every part in a fight, played, done again by Ghost Ride and landed; at each moment
  she can answer, the turn cannot go on behind the question, and the end of the turn ends it. For the page's own buttons `c/crowd`, `c/undo-over`,
  `c/rest-seen`
- **A first fight on a slow line**, `c/site`: what is asked for, in which order, and how long a page may wait. Takes in `c/first-minute`, `c/late`,
  `c/next`, `c/tune`, `c/waits`, `c/held`, `c/laid`, `c/under`
- **Whoever waits on the map is who comes**, `c/doors` with `map`. Takes in the bosses of `c/ahead`

Written since:

- **Nothing asks where nobody can answer**, `c/answers`. Door: the page. Every card, part, Style and gift in a fight where it does the most, played, ridden and
  landed; at each moment the page has something that answers, and the turn cannot go on behind the question. In place of `effects` (Long Game),
  `payload` (39) and the single cases of the crowd's questions and the Rest's. `yard touch` presses each card in a browser, and neither rides nor lands
- **Nothing lies over anything, on any page**: the trunk's `loops/page-run.ts`, which `pnpm yard playable` runs. With NEXT put at the page's left edge
  and the tail out past its right one its lines named both (12-25). `c/over` has the four kinds it does not ask
- **A fight's end waits for its end**, `c/ends-wait`. Door: the replay of the last landing, in every fight, at every speed: whoever fell lies, or she does, before
  the page turns; every loss of hers has somebody's blow and a number. In place of some ninety single cases

## Files that show nothing of this

Forty-six files show nothing that stands above, and seven more have one or two such cases among many. They are where the cleaning begins; whoever
takes one out reads it first, for a planted case may hide in it.

- **The rules' files are done** (25 December): those of the plan, of the gate's rounds and the counting, of the test players, and those that said the
  game's tables again are gone; thirty stay, each named above
- **Rows of the game's own tables, said again**: `c/shape`, `c/wheels`, `c/sign-told`, `c/shut-out` are gone
- **Of the graphics loop's frames**: `c/facts`, `c/frame-claims`, `c/frames` and `c/unclaimed` are gone. `c/pages` stays: every card there is, drawn in the
  hand, on the line and offered, and each claim it makes held to the step
- **How it looks and sounds**: `c/pictures` is gone; `c/heard` keeps that a fight asks only for sounds there are, `c/end` which ending a run has
- **Tools that wear a test's name**: `art/spans` (3 files) writes what each body reaches, the outlines and the drawings to files, for `measure.mjs`,
  which runs them. They stay
- **Mostly one of these, with a case above that stays**: `c/hand` (1); `c/looked`, `c/fixer-r6`, `c/terms` and `c/first-fight` are gone
- `c/addresses` (9 lines) is the shell's rule asked of this game (ADDENDUM-470): it stays with the shell's own

## What the last hours added

From the night of 24 to 25 December until 07:14, each with a mend of its own. All of it is in the lines above.

- What an end says: `c/hung` (LAND and the pieces that go back up), `c/brings` (whole), `c/bill`, `c/falls` (marks), `c/ride-on` (Two Brothers),
  `c/would` (the turn after), `c/planted` (the tram, Bail Money, cards at hidden moves, the Medal, the Bought, the Wanted, the Ditch, the Attendants, one
  left, the Collection), `c/beats` (the pot's numbers), `c/on-a-thing`, `c/idle`, `arrives`, `no-part`
- What a run leaves: `staying` (Finders Keepers, Long Ride Home), `stale` (Bail Money), `later` (won unseen), `c/given-back`, `c/hindsight` (the Brothers),
  `c/lost-page` (gifts), `boards` and `c/stood`, `feats` (nearest)
- Cards: `line` (Crumple Zone), `c/signs` (Block on a phone), `c/hand-slim`, `c/misread`, `c/look` (inks), `c/card-plus`
- The page: `c/place-sign` (the pot, the kinds), `c/phone` (Styles), `c/columns` (the beam), `c/hand-on`, `c/between` (the pump room),
  `c/fits`, `c/offer`, `c/corner` (a story skipped), `c/story-page` (a boss falls), `c/moved-parts`, `c/last-stand`, `no-kettles`
- A slow start: `c/under`, `c/held`, `c/next`

- While this list was written, until 08:00: `c/brings` (what a card brings stays what it was as the line goes on; a card that turns the whole bar),
  `c/strip` (the blow of whoever steps in before a smaller part), `c/place-sign` (nobody still to come once the trick is done after which nobody
  comes), `c/truth` (a card that asks twice asks for all of it at once)

- The rules from 08:00 to 11:28, before the cleaning began: what a card costs where a price tag hangs is what it says before the press, past any Block,
  once a kind and turn (`c/planted`; class: `c/truth`). What the last boss asks for getting up on Hard: nothing else goes on until she has answered,
  what she gives is what the slip says, each only once, and LAND says the least of it (`park`). A room's hardest blows on both settings (`bailiff`)
- The page in the same hours: the landing that brings the Receiver out of Velvet (`c/steps-in`); what a place takes is said as a part of what she takes
  (`c/truth`); the place's sign calls When in Rome by its own name, with its + where hers is fixed (`c/card-plus`); the page under a story is not painted
  with it (`c/first-minute`). A piece of the collection that comes down on her head is looked at

What the open work still lands comes on top, a test or two each, and is read again when the cleaning begins.

## Words of the owner's that stand in no line of the game

They are in BRIEF.md or only in a test. Whoever takes the test out puts them, with their date, at the line of the game that holds them.

- `c/fight`, 2026-12-23: "Two numbers stand alone and say nothing of what they are" (nowhere else): to the sum in client/sum.tsx
- `c/signs`, 2026-12-23: "+4 is white, +2 yellow" (nowhere else): to the two inks in client/signs.tsx
- `c/looked-r2`, 2026-12-24: "NEXT: the heads of the next foes." (nowhere else): to client/next-in.tsx
- `c/margins`, 2026-12-23, "a few nits in the interface" (5.130): to client/margins.ts
- `c/tips` (5.4), `c/title` (5.147), `c/takes` (5.148): the words are in BRIEF.md; the line of the game that holds each needs the number and the date.
  `run` (5.111), `staying` (5.160), `no-kettles` (5.159), `story` (5.135), `map` (5.133), `hand` (5.99), `gifts`, `bailiff` (5.116) and `place-sign`
  (5.129) stay, and have the words and the date themselves
