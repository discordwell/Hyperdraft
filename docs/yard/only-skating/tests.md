# Only Skating: what its tests keep

Step 1 of docs/yard/TESTS.md, 25 December 2026: what has to stay whatever else goes. One line for each promise, each ruling of the owner's and each
kind of real bug, with the test that shows it. A name is a file of `yard/games/only-skating/test`; with `c/` before it, of `client/test`; `.test.ts`
is left off. Dates are of 2026. A slip that a builder made and caught in the same hour has no line. The cleaning was done the same day, and what is
named here is what stands after it.

## The suite as it stands

On a rented machine of 8 cores that others used too, before at `d4b6292e13` (load 2 to 10, four files at a time) and after (on an idle one, six files at a time):

| part | | files | tests as run | lines | minutes |
|---|---|---|---|---|---|
| the page (`client/test`) | before | 131 | 1,635 | 23,294 | 23.4 |
| | after | 60 | 418 | 4,994 | 1.0 |
| the rules (`test`) | before | 88 | 1,815 | 21,868 | 5.3 |
| | after | 30 | 390 | 1,933 | 0.2 |
| the sweeps, run by themselves | before | 1 more | 34 | in the above | 15.4 |
| | after | none | | | |
| `art/spans`, which are tools | both | 3 | 3 | 94 | 0.3 |

Of the page's tests 97 are `c/planted`'s, which ask the page for what thirty of the rules' old files asked their insides. Nothing is red.

The page takes 1.3 to 3 minutes and the rules half a minute to one where others work too (3.5 on a machine whose host took two fifths of its processor away). They are few
because the pages the client scripts, half a minute's work, are made once for a whole run (`client/test/page.tsx` `scripted`), and because the files
share a worker (`client/vitest.config.ts`): a test leaves nothing behind it, and one that mocks a module or loads one anew has a worker of its own.

## Promises

- **What the page says before a thing is done is what then comes of it**: every number, every fall, every price on LAND, RIDE ON, END TURN, on a card
  and over a foe. `c/truth` (every fight, played through the page's words); `c/planted` (every fight in the few states that matter most, and a row for
  each state in which something else once came). What each card will do: `c/would`. What the pages between fights claim: `c/pages`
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
- **What an act's end gives back is what the map said before it** (2026-12-25): `c/given-back`
- **HARD, and each board that Wheels lends out, is what its words say**: `c/words`, `boards`

## Rulings of the owner's

The words are in docs/yard/BRIEF.md under the number, unless they stand here.

- 31 December: the soldiers chasing her bag "was an Act 1 thing": nobody of the Levy stands in the dome: `story`
- 5.99 "sometimes I will click on a card and I don't actually want to play it": `c/second-tap`, `c/shop`
- 5.4 every control has its words under the pointer: `c/tips`
- 5.14 "instead of going from a force battle to a force battle" (written so): she goes into every fight from the map, by a press: `map`
- 5.27 the map shows the whole act, and who waits at its end: `c/map`
- 5.39 the price of a gift comes later: `hub`. LN264, the line when a debt goes, to the letter: `story`
- 5.39, LN612 two gifts an act, eight a run; LN621 with eight she can redeem Velvet at 1 health; LN613, LN614 the last fight in three parts: `hub`,
  `park`
- 5.42 an offer can be refused, and has a couple of things: `hub`
- 5.59, and the owner on 12-31 of "way too many phases": what comes out of Velvet is one boss with one bar, alone, and with that empty the fight is
  over: `park`. A fight saved while it still got up goes on: `c/saved`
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
- 5.101 "Skip is already a meaningful choice in a normal deck builder": to pass a card pays nothing: `wiki-questions`
- 5.111 "it feels good to break the game; I guess I'm just a little disappointed because I got it in like my first couple of fights": `run`
- 5.116 "The 'Baliffs' do not need to fight on your side; having the blessings is sufficient.": `bailiff`
- 5.116 "help figure out how to keep the fun but give it some challenge": `play-first`
- 5.120 a card pointed at covers no other: `c/hand-on`; the lists of cards are one: client/card-list.tsx
- 5.129 a sign and a number, the odd rule in one or two plain sentences: `place-sign`; said large until her first press: `c/place-sign`
- 5.133 an act has several bosses, one of them dealt to the run and seen from its first step: `map`, `c/map`, `c/bosses`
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
  landing's (12-24). Class: `c/truth`, `c/would`; by hand `c/planted`, `arrives`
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
- A foe felled by Kick Out as he hit her marked, whistled or roped her all the same (12-22): `game`
- Somebody steps in out of nowhere, or a place's rule passes one by, or a boss's sign hangs over a Bailiff too (12-23, 12-24): `arrives`, `no-part`
- Energy gone next turn for falling: two gone, then four, and nothing on either button (12-24): `c/over-him`
- What one who waits will hit for, doubled each turn he waits: 58 and 35, two runs lost (12-24): `c/over-him`
- The multiplier stood at 27 before a card was played (12-23): `c/times`
- Coin a trick earned was never seen to come; a fight took 100 off the boss of the act, unsaid on the map; the landing to beat was a
  number she had never seen (12-23, 12-24); won unseen, and the next Provost moved all the same (12-25): `later`, `c/pays-later`, `c/map`
- "Which something of yours looks for", a price only in what the line would pay with, a sign that went dark with its trick while the place went on
  taking (12-23, 12-24): `c/place-sign`, `place-sign`, `c/planted`
- The last page: "Greedygut beat you" of one who had hit only her Block (12-23); "three more Block and you're still up" to somebody who could get none
  (12-24); a run without a number, a gift left out (12-24, 12-25); no name but whom her biggest landing was on, and the words over her where he was across
  the place (12-27): `c/end`, `c/hindsight`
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
- The Huntsman had a name only on the page of a run lost to him: whoever a hard fight is against has it on the page as it begins (12-27): `c/steps-in`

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
- And the other way: the Bailiff who came in last had 20 health where the three before him had 160 (12-23): `arrives`
- The last boss: 268 worn Block as two hits of 78, the Block let out as a first blow of 46 to 422 (12-23): `park`. Its blow past her Block is said the
  turn before, and a landing meets it (12-31): `park`, and that the page says so: `c/planted`
- The hardest blows of a room in one turn, the turn after an easy one (12-23): `bailiff`

### The map and what is offered

- No Shop in all of Act 2 with 400 coin in hand; an act that ended in four Rests alike (12-22): `map`
- The same fight twice in an act (12-13), the same three fights opening two runs one after the other (12-23): `map`, `c/next-run`
- The pump room showed the same two in every run (12-22), and a debt there is a Bailiff of 600 in the last fight (12-24); a gift there
  that would take her health for more health (12-24): `hub`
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

## The tests that ask a whole class

Each goes in by the door a player uses. A new find goes into one of these as a row or a state, before anybody writes it a test of its own.

- **The page's word is kept**, `c/truth`: every fight, played by turns nobody chose, each word of LAND, RIDE ON, END TURN and the cards held against
  the step; and a round over every place with every card, part and gift of the pack somewhere in it. What the dealt fights do not reach stands as one
  planted state each in one table, `c/planted`, read by the same eyes (`client/test/truth/says.ts`)
- **What a card will do**, `c/would`: every card of the hands the page's scripts hold, each number before it against the same number after it; what a
  card takes of her health, every card with every gift
- **Every fight ends**, `standoff`: a small deck that only blocks, in every fight, at the last park and on a ride without Grip; seven who play so
- **Every turn ends**, `stale`: whoever plays what leaves the most cards and energy, over every card, part and Style, and the loops that were found
- **An old run goes on**, `c/saved`: a table of runs as earlier builds left them, each opened and played on
- **UNDO at every stop**, `c/undo`, Hard and Regular; **over whatever stands open**, `c/undo-over`
- **First press lifts, second takes**, `c/second-tap`: every page that offers something, by mouse and by finger
- **The press takes the card that is seen**, `c/hand-on`: a pointer that goes, rests and presses while cards are drawn, played and put back
- **Nothing asks where nobody can answer**, `c/answers`: every card, part, Style and gift in a fight where it does the most, played, ridden and landed;
  at each moment the page has something that answers. `game` asks the same of the rules: the turn cannot go on behind the question. `yard touch`
  presses each card in a browser, and neither rides nor lands
- **A fight's end waits for its end**, `c/ends-wait`: the last landing played to its end in every fight, at every speed. Whoever fell lies, or she does,
  before the page turns; every loss of hers has somebody's blow and a number
- **Every sign answers**, `c/tips`: every control of every page has its words; over the foes `c/over-him`
- **The four corner signs, and the map over any page**, `c/corner`
- **Whoever waits on the map is who comes**, `c/bosses` with `map`; what the map draws and says, `c/map`
- **A first fight on a slow line**, `c/site`: what is asked for, in which order, and how long a page may wait. How it looks meanwhile: `c/first-minute`
- **Every fight has its place, and everybody in it a figure**, `c/vigil`, in the order a landing runs in; every file, clip, joint and sound: `c/bodies`,
  `c/heard`; every picture: `c/look`
- **Nothing better by staying**, `staying`: a won fight ended now or three turns later, with every part and every card of coin, health or later
- **All of her health, one blow**, `bailiff`: the debts' men and whoever stands in any fight
- **Nothing reaches a run unasked**, `gifts`
- **Nothing lies over anything, on any page**: the trunk's `loops/page-run.ts`, which `pnpm yard playable` runs. With NEXT put at the page's left edge
  and the tail out past its right one its lines named both (12-25). `c/over` has the four kinds it does not ask

Each test of the page that was written or rewritten for this was seen red with a fault planted in the game (43 plants, 12-25).
Somebody who had cleaned nothing then planted 37 more, each a fault that was once in the game or could be, one at a time under the whole suite: 31 were
seen. Of the six that were not, one cannot come any more, and five have a test again: `game`, `arrives`, `hub`, `map`, and `c/map` for a phone's map that
opens with the ways on out of its box, which the page-run does not ask (it leaves out what a box scrolls to).

## Files that show nothing of the above

- `art/spans` (3 files) are tools that wear a test's name: they write what each body reaches, the outlines and the drawings to files, for `measure.mjs`,
  which runs them
- `c/pages` is every game's: every card there is, drawn in the hand, on the line and offered, and each claim it makes held to the step
- `c/addresses` (9 lines) is the shell's rule asked of this game (ADDENDUM-470)

## Words of the owner's

Those that stood only in a test that went are at the line of the game they are about, with their date: client/sum.tsx, client/signs.tsx,
client/next-in.tsx, client/margins.ts, client/takes.tsx, client/title.tsx. Every test that stays has its own above it.
