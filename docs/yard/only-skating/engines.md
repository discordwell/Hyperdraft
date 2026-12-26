# Only Skating: the engines

What this is for: every deck used to play the same turn, a pile of points and symbols landed at once. From here a card
in the line can *do* something for as long as the line is up, and a few cards stay for the whole fight. The question the
game already asks every turn, **land now or ride on**, becomes what a deck is built around.

## Four new words

| Word | On a card | What it does |
|---|---|---|
| **Ride** | `Ride: gain 4 Block.` | Fires each time you ride on with the card in your line, in line order, before the closing-in hit and their turn. |
| **Land** | `Land: your next line starts with a spin.` | Fires as you land, after the hit, when the fight goes on. |
| **Style** | a card type | Stays with you until the fight ends. It joins no line and is no trick. Drawn in play, in reach of a hover. |
| **Snap** | `Snap.` | Played, the card is gone until the next fight. |

A card may also say what is true **while it is in your line**. Everything a card does is one entry of data; the rule, the
card's words, the preview, the wiki and the test player's price are all read from that entry. No sentence is written
beside a rule.

Every word a card may use is a row of `mechanics/line/effects.ts`: `MOMENTS` (when), `COUNTS` (what it counts), `ACTS`
(what it does). A new card is one entry of data in `mechanics/line/cards.ts`; a new word is one row there.

A Style in play, or a card in the line, lights on the screen when it does something. One that only makes a thing so (Wax,
Kinetic, Spin Cycle) lights when that changed what happened.

## Three cards that turn the question itself

*Land now or ride on* is asked every turn, and these three each change what it asks. They are the measure for a new card:
it does something no other does, it may be far too strong for a turn, and what ends it is a thing of the fight and no cap.

| Card | What it does | What ends it |
|---|---|---|
| **Lap of Honour** (0) | Everything in the line that says Ride happens now, and it is still her turn; fixed, it happens twice. A lap counts for what counts rides, and is no ride for anything else: no Grip goes, no god trick, nothing comes off the bar, nobody acts. | They close in after it, and that hit doubles, as after a ride. |
| **Any Second Now** (1) | The next closing-in hit is on the multiplier too, twice over when fixed: the longer the line rides, the more the hit that is coming is worth. | The same hit. She lands before it finds her, and it starts again from the smallest. |
| **Back to Basics** (1) | The plain cards of the line are multiplied like its tricks, and fixed, each of them adds 1. An Ollie is a card to keep. | The line's own end. |
| **From the Top** (1) | The line she lands is her next hand, so one good line is skated again, room after room; fixed, each of its tricks is 3 points better every time round. | She pays for the line again each time. She stops by leaving this card out. |
| **Crumple Zone** (1) | For one ride no hit reaches her: what gets past her Block takes the line's points, however few those are; fixed, half as many. | That ride. The card leaves the line after it, with its points and its symbol. |
| **One of These Days** (1) | The first fall of a fight with it in the line makes it a better trick for the rest of the run; fixed, by the length of that line. | Once a fight. The fall costs what a fall costs. |
| **You're Doing Great** (1) | The foe she picks turns to his weakest hit, now and for as long as the line lasts; fixed, that hit goes stale as well, down to nothing. | The line's own end. The weak hit has its own trick, and he goes on making it. |
| **On the Nose** (1) | A landing that clears a room it wouldn't clear without this card keeps whoever is next in out of it, so a fight of three rooms can be two, or one. Two in the line keep out two. | The room: a line that is far too big for it lets them in. Act 1 offers none, for its rooms hold one lot. |
| **High Five** (0) | It fixes the trick before it for good, there and then; fixed, the two before it. | It is gone from the deck with the fix it gives. It asks for no long line, so there is never a turn to wait for it. |

Played out for 35 turns in all three acts on Hard, riding on was the better answer in 12 of them with a lap in the hand and
landing in 20, so a lap leaves the question open and needs no price of its own.

## The four kinds are four ways to play

| Kind | Its god | How it wins | When it lands |
|---|---|---|---|
| Spin | the Carver | One enormous multiplier, again and again | Every turn, or every other |
| Grind | the Scab | Sits on the rail: Block grows, foes hurt themselves on her, then the Block goes into the line | Late, on a full wall |
| Hands | the Catch | Hangs on: being hit and closed in on is fuel; Grip is money to spend | As late as she can stand |
| Flip | the Kick | Many tricks a turn, the last one again, nothing lost | When the turn has gone off |

No two kinds get the same shape of card. If grind has a doubling trick, hands does not.

## The sum

`points × multiplier`, where the multiplier is 1, and 0.25 for each trick on the bar, and 0.5 / 1 / 2 for two / three /
four kinds, and spin's own: 0.25 a spin, a 720's jump at four, 0.5 a spin after (the owner, 2026-12-19 and 2026-12-20).
**The signature line goes.** It switched itself off when a good card was added, and nothing on the screen said why.
Plain cards' points still join after the multiplier. A card that adds to the multiplier (Spin Cycle, Both Hands, Clean
Catch) is its own part of the sum on the screen.

**The crowd, at the Last Park.** As the last fight opens a crowd asks what she came to do, and she calls one of the four
kinds. Every trick of it in a landing then adds more than the one before: a step for the first, two steps for the second,
three for the third, with no limit (`LINE_TUNING.crowd`). The run's last test pays the run's plan: a deck built on one
kind is paid whole, and a heap of everything gets a little. The Receiver's reach takes the other kinds' tricks first, so
the called ones are the last to go. She sees her opening hand and how many of each kind her deck holds before she calls.

## The first forty-two

Cost, print, points and Block are the card as dealt; ↑ is the fix.

**Every Style costs 1 or less.** An Act 1 fight lasts two to four turns once a deck has six cards of a kind. At 2 and 3
energy no Style was ever worth playing there, and the ones that cost 1 paid back in the third turn. So a Style asks one
thing: is this fight long enough? At a boss the answer is yes.

### Spin
| Card | | Cost, print | Says | ↑ | Its one job |
|---|---|---|---|---|---|
| Windmill | common | 1, spin, 5 | Land: your next line starts with a spin. | with two | carries spin over a landing |
| Blur | common | 0, spin, 2 | When you land a 720, this is back in your hand next turn. | two spins | the free piece a 720 deck gets back |
| Overrotate | common | 0, two spins | Lose 3 health. | three spins | health for speed |
| Big Spin | common | 2, two spins, 10 | Costs 1 less for each landing this fight. | three spins | pays the deck that lands often |
| Backspin | uncommon | 1, spin | Add the points of the trick before it to the line. | costs 0 | makes order matter |
| Who's Next? | uncommon | Style 1 | When a landing fells a foe, draw 3 cards and gain 3 energy next turn. | costs 0 | turns crowds into turns |
| Vertigo | uncommon | Style 0 | At the start of your turn, put two spins on the bar. | three | spins from nothing, landed or not |
| Spin Cycle | uncommon | Style 1 | Each spin past the second adds 2 more to the multiplier. | costs 0 | why to go past a 360 |
| Eye of the Storm | rare | 1, two spins | In the line: everything on the bar counts as a spin. | costs 0 | any deck's tricks become a 720 |
| Kinetic | rare | Style 1 | Landing does not clear your spins. | costs 0 | the one that takes off |

### Grind
| Card | | Cost, print | Says | ↑ | Its one job |
|---|---|---|---|---|---|
| Handrail | common | 1, grind, 3, Block 4 | Ride: gain 8 Block. | 5 for each grind on the bar | Block that comes back every ride |
| Hot to the Touch | common | Style 1 | When a foe hits you, it takes 6 for each grind on the bar. | 9 | their hits are your damage |
| Not a Scratch | common | 1, grind, Block 7 | If nothing got through to you last turn, draw 1 card and gain 1 energy. | costs 0 | pays a turn blocked whole |
| Body Armour | common | 1, grind and Hands, 3 | Gain 3 Block for each Grip you hold. | costs 0 | Grip into Block |
| Slow Grind | uncommon | 1, grind, 4, Block 3 | Ride: triple this trick's points. | costs 0 | outgrows the closing-in hit |
| Dead Weight | uncommon | 1, grind, Block 4 | Add the Block you hold to the line. | costs 0 | the wall, thrown |
| Wax | uncommon | Style 1 | The first grind trick you play each turn costs 0. | costs 0 | speed for the slow kind |
| Wallride | uncommon | 2, grind, 6, Block 12 | Land: your Block does not fall at the start of your next turn. | costs 1 | lands without dropping the guard |
| Rot | rare | Style 1 | When you ride on, every foe loses 5 health for each grind on the bar. | 8 | wins without landing |
| Gravel Rash | rare | Style 1 | When you gain Block, the foe with the least health takes as much. | twice as much | every Block card is an attack |

### Hands
| Card | | Cost, print | Says | ↑ | Its one job |
|---|---|---|---|---|---|
| White Knuckles | common | 0, Hands, 2 | Spend 2 Grip to draw 2 cards. | 1 Grip | Grip into cards |
| Take the Hit | common | 1, Hands, 3 | In the line: +2 for each health you lose. | +3 | pain into points |
| Death Grip | common | 1, Hands, 4 | Ride: gain 2 Grip. | costs 0 | Grip that grows |
| Long Game | common | 1, Hands, 4 | Scry 1 for each Grip you hold. Draw 1 card. | costs 0 | Grip into the card you need |
| Disarm | uncommon | 1, Hands, 5 | Land: spend 1 Grip to halve what every foe deals until your next turn. | costs 0 | Grip into safety |
| Grudge | uncommon | Style 1 | When you spend a Grip, +20 to the line. | +8 for each Hands on the bar | makes every Grip spender an attack |
| Let Go | uncommon | 1, Hands | Spend all your Grip, +7 to the line for each one. | costs 0 | the Grip finisher |
| Crash Test | uncommon | Style 1 | When you lose health, gain 3 Grip. | costs 0 | pain into Grip, so a hit pays for its own ride |
| Hangtime | rare | Style 1 | A closing-in hit smaller than your health goes into your line as points, five times over, not into you. | costs 0 | ride as long as you dare |
| Both Hands | rare | Style 1 | Each Grip you hold adds 1 to the multiplier. | costs 0 | keep it or spend it |

### Flip
| Card | | Cost, print | Says | ↑ | Its one job |
|---|---|---|---|---|---|
| Sticky Feet | common | 0, flip, 3 | Land: put this on top of your draw pile. | back in your hand | the same trick every turn |
| Switch Up | common | 1, flip, 5 | Swap your hand for as many new cards. | costs 0 | a new hand when this one is wrong |
| Quick Feet | common | Style 1 | Every third trick you play in a turn, up to the ninth, draw 2 cards and gain 1 energy. | costs 0 | pays a long turn |
| Flip Out | uncommon | 0, flip | +3 to the line for each trick this turn. | for each trick in the line | the storm card |
| Double Take | uncommon | 1, flip | Do the trick before it again. | costs 0 | copies anything |
| Clean Catch | uncommon | Style 1 | Each flip on the bar adds 0.5 more to the multiplier. | 1 | makes flips a multiplier |
| Ghost Ride | uncommon | 1, flip, 2 | Ride: do the trick before it again. | costs 0 | a copy every ride |
| Kitchen Sink | uncommon | 1, flip, 4 | Put one of each kind you are missing on the bar. | costs 0 | the bridge to every kind |
| Déjà Vu | rare | Style 1 | The first trick you play each turn happens twice. | costs 0 | the one that takes off |
| All at Once | rare | 1, no kind. Snap. | Double everything on the bar. | costs 0 | the road to the Groove |

### No kind
| Card | | Cost | Says | ↑ | Its one job |
|---|---|---|---|---|---|
| Powerslide | common | 0 | Gain 5 Block for each symbol on the bar and empty the bar. | 7 | the way out |
| Revert | common | 1, spin, 5 | Turn every flip on the bar into a spin. | costs 0 | flip decks land like spin decks |

### Out of the offers now (near-copies)
Kick Turn, the old Revert, Pivot, Inverted 540, Fakie 360, Fifty-Fifty, Boardslide, Nosegrind, Crooked Grind, Lockdown, Scab
Over, Tail Grab, Melon, Indy, Madonna, Heelflip, Late Flip, Varial, Hardflip, Casper, Laser Flip, Pressure Flip, Long Way Round (since Any Second Now), Feeble (From the Top), Japan
(Crumple Zone), Wind Up (One of These Days), Stalefish (You're Doing Great) and One Foot (High Five). They stay in the pack at rarity `special`, which no offer deals, because its test fights and
pages use them.

## Hard edges, decided

- A copy (Double Take, Déjà Vu, Ghost Ride) puts the trick in the line again and does its words again, so what it copied
  rides and lands twice. It never copies a copy card: two Double Takes in a row copy the same trick.
- What a landing keeps on the bar (Kinetic, Windmill) decays like anything else on the next ride.
- Points added to a card in the line are that card's: the playback shows them on it.
- Hot to the Touch, Rot and Gravel Rash are damage outside a landing: Block stops Hot to the Touch and Gravel Rash, not Rot. A foe
  they fell counts as felled, not as landed on.
- A foe held to his weakest hit goes back to his own order from the turn after she lands. A copy of the card that holds him
  has the same foe, whoever is picked with it.
- Nothing is capped for safety. What must not exist is a loop that never ends: a card that comes back to the hand costs
  energy or needs a landing.

## What fights say (2026-12-22)

Two measures, both played by the test player on Hard.

`players/engines.ts`: the starter and six cards of one kind. Every card is played and fires. At Act 1's boss the bare
starter wins 7 fights of 16 and each engine deck wins 16 of 16. In Act 2 the starter wins 12 of 68, and the engine decks
47 to 66. A grind deck rides more than half its turns at that boss, a hands deck two in five, and a flip deck lays four
cards a turn and is done in three.

`players/worths.ts`: 5,000 fights of random decks, each card's share of the health kept.

- A grind deck loses the least in Act 1 (4 health a fight, the others 7). Flip and spin decks lose the least in Act 2 (44
  and 47, grind and hands 55), where a fight not ended soon ends her.
- Cards good in any deck: Body Armour, Vertigo, Déjà Vu, Flip Out, Big Spin, Dead Weight, White Knuckles, Take the Hit.
- Hot to the Touch, Rot, Gravel Rash, Crash Test, Spin Cycle, Grudge and Hangtime were a loss in a random deck, as they should be,
  and saved next to nothing in their own, as they should not. Their numbers went up by half or more, and Kitchen Sink went
  to 1 energy. In their own decks Spin Cycle, Gravel Rash and Kitchen Sink now save 4 health at Act 1's boss, Hangtime 3.
- Still thin: Crash Test saves nothing the test player can find, though by hand it is what lets a hands deck ride with no
  Block. Hang On and Dig In are worth about nothing in any deck.

The test player's drafter prices a card from the same rows (`mechanics/line/value.ts`, `PAYS`). On Hard, over the same 58
seeds, she now beats Act 2 in 41 runs where the old prices beat it in 11. A price does not know the deck it joins, so she
never drafts what only its own deck wants: Hot to the Touch, Rot, Wax, Gravel Rash, Crash Test, Hangtime, Quick Feet, Who's Next? When
cards are added, run `worths.ts` again and refit it.
