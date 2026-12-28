# Only Skating: what breaks it, and what it takes

**The finding.** Nothing breaks it any more, and nothing wins by itself. The turn without end is gone, no one kind of trick wins more than the others, and no two or three finds do more than double a
landing. The great turn is still there, but it is not *found*: from the first boss on, every run has it, with any seven finds in the deck. So nothing is too cheap. What is missing is the other half: a
find one can shout about.

**What is scarce in a turn:** energy (3) and new cards (5), and one landing. More of it: Scout, Mixtape, Energy Drink, Push, Not Yet, Manual. Its price: a card, 10 coin, the bar, the next hand; for Scout
and Mixtape nothing at all.

## 1. The great turn: everybody has one, early

| | Act 1 | Act 2 | Act 3 | Last Park |
|---|---|---|---|---|
| A usual turn takes off the foes | 37 | 157 | 392 | 699 |
| The best turn of the act's last fight | 840 | 1,464 | 4,200 | 1,899 |
| That fight falls half or wholly to one turn | 97 of 100 | 73 | 84 | 53 |
| What the whole fight costs whoever wins it, in health | **2** | 9 | 20 | 46 |

- A run's best turn is 13 times its usual one (half of the runs: 8 to 20 times). One of four times the act's usual turn comes in Act 1 in 38 of 40 runs.
- How it is made: she rides on once or twice and lands it all. In Act 1 almost half the cards of that line are starting cards. But the starting deck *alone* lands 40 to 80 there and loses to two of the three
  bosses. Any seven finds make it 840.
- So the turn is a decision (ride on, and be hit) and not a prize. That is the game's own sentence, and right. Only the price is missing in Act 1: two health.

## 2. Tricks: none that stands out

3,040 decks before foes that hardly fall, the best taken apart until only what makes the turn is left. The best turn against that of a deck with ten ordinary finds:

| Finds together | Best turn | The strongest |
|---|---|---|
| 1 | x1.6 | Take the Hit; x1.4 Put Money on It |
| 3 | x2.0 | Frontside 180 + Tough Crowd + Cannonball |
| 4 | x2.6 | Tough Crowd + Fingerflip + Cannonball + Cargo Shorts |
| 7 | x3.2 | the same with Big Spin, Long Game, Bald Grip Tape, Razor Tail |
| 10 | x4.6 | the same with Muscle Memory, Bluntslide, Best Trick Medal |

It grows evenly with every find. The count of every pair on 23 December says the same: no pair wins by itself. Played by hand, the three on the first turn of
The Flyover: 35 points times 6.5, 227 on foes of 72, and the turn goes on.

## 3. One trick and nothing else

25 runs each, the same starts, Hard. "Goes for it" takes every card of that kind and passes to nothing else before it has nine.

| | Won | Fights won a run, against the other |
|---|---|---|
| Takes what is good as it comes | 5 of 25 (9 of 40 in all; 11 of 40 by the mended player of the evening) | 15.6 |
| Spins only | 3 of 25 | +0.6 (±2.2) |
| Grinds only | 6 of 25 | +1.3 (±2.7) |
| Flips only | 4 of 25 | -1.4 (±1.7) |
| Hand tricks only | 1 of 25 | **-1.9 (±1.8)** |

No way is dominant. Spins, which carried everything on 19 December, are level. **Hand tricks alone are the weak way.**

*The quiet kind.* Twin Tail (free tricks happen twice) lay in 7 of the 9 won decks and in 6 of 29 lost ones. It looked like the one that decides. Given to 25 runs from the start it won 3, not 5: it is found
by runs that live long, it does not make them.

## 4. Automatic takes

| Card | Gives, over what it takes | Price | How many |
|---|---|---|---|
| **Scout** (common, 0) | two cards | **none** | as many as are offered |
| **Mixtape** (uncommon, 0) | a card and an energy | **none** | as many as are offered |
| Energy Drink (common, 0) | two energy and a card | 10 coin | as many |
| Learn the Hard Way (common, 0) | three cards | a wipe-out | as many |
| Not Yet, Push, Manual (0) | two energy; an energy or a card for each kind | a card back on the pile; the bar; needs a bar | as many |

By their words Scout and Mixtape are what every deck takes, and here they are worth nothing: with **three Scouts from the start 8 of 40 runs were won, without them 11 of 40**, on the same starts (the study of 23 December said the same). A drawn card still wants energy, and the second Scout in a line draws less.

## 5. The stop at 30 cards, and turns without end

- Never met: in 2,101 turns the most cards in one is 20, and two turns had 15 or more. Turns without end: none in 188,000 small decks over ten rolls, searched with the stop taken away. What closed them is the rule of
  24 December that a card's draw and energy fade too when it comes again in one line (`mechanics/line/stale.ts`).
- **So the stop can go here, and nothing has to become dearer for it.**

## What to try, one thing

**Give one rare thing the right to go round.** The rule that everything fades is why nothing pops: it curbs every deck, and the loop it was made against had common pieces. Primo already says "never stale". Let one thing say
that the *draw and energy* of one kind of trick do not fade. Then the turn without end is back, for whoever has it and builds for it.
- **It may lie anywhere, from the first Stash on.** Whoever finds it early builds the run around it, and that is the better story. Its price: it is rare, there is one of it, and it asks for something once one has it: two
  or three free cards of that kind that draw or pay, and a deck small enough to come round.
- The stop of 30 cards goes with the same change, so that such a turn may finish.
- Count it before and after: how often a player who goes for it has it all together, and what a run wins that meets it in Act 1 beside one that meets it in Act 3.

**What comes only late today, to be looked at with the same eyes:** Sawdust, Wood Chipper, Pro Model, Patchwork Deck and Marble Bearings (things) and On Guard (a gift) are held back until Act 2 since 23 December, to keep the halves of a
pair apart. What they would do from the start has not been counted.

Second: the first boss falls for two health. His blows, not his health.

## How it was counted

Whose number: a program that thinks a turn through by the game's own sense of a position and picks cards by the sim's run policy. It won 9 of 40 on Hard; our strongest measured player 8 of 40, so it is no weaker. What
it does badly: it never plans for a trick, so section 3 forces it to. 25 runs tell differences of about 25 wins in 100, no smaller. Build: trunk e3e55f6dc6, 27 December. Again:
`pnpm yard count tricks --game only-skating`.
