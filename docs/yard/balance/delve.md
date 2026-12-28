# Delve!: what breaks it, and what it takes

**The finding.** Nothing breaks it, and nothing one finds wins by itself. Its two strongest tricks are real and grow threefold with every step, but given to a run from the start they win *less*, not more: they want hands in a certain order, and each piece takes
a block of the row that a wall needed. So nothing is too cheap. Two things are odd instead: **the last boss costs whoever reaches him nothing** (seven of eight beat him, the middle one for 0 health), and the best tricks
hang on which hand follows which, so they are luck where they could be a plan.

**What is scarce in a turn:** the blocks of the row, four in Act 1 and five from Act 2 on. No card costs anything else. More of it: cards that make another activate twice (Counting Stones, Once More, Double Shift, Deep Echo, Splitting Wedges, Long Shift) or a level higher
(Light the Room, Step Up, Salt the Ice, Temper). Their price: the block they lie on, two for the strongest, and noise.

## 1. The great turn: it is at the bosses, where it belongs

| 32 runs by the strongest player, Hard | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A usual turn takes off the foes | 17 | 63 | 220 |
| The best turn of a boss's fight | 72 | 401 | 1,914 |
| **Bosses** of whom one turn takes half or more | 41 of 100 | 36 | 50 |
| What a boss costs whoever beats him, in health | 7 | 27 | **0** |

A run's best turn is 7 times its usual one (half of the runs: 5 to 17 times). One of four times the act's usual comes in Act 1 in 13 of 32 runs, in Act 2 in 9 more, never in 9.

## 2. The tricks

4,206 decks before foes that hardly fall. No card alone is worth more than 9 health a boss's fight over a plain Pick, and none lifts the best turn by more than a third. What stands out are pairs:

| Trick | Best turn, against an ordinary deck's | By hand |
|---|---|---|
| **Crack It Open** (rare: 5 Cracks on every foe, then doubled) lying on **Counting Stones** (uncommon: what lies on block 4 activates twice) | x7.2 | The Mason (Act 2, 689 health), half the starting deck: 30 Cracks after turn 1, 150 after turn 2, a third time 630 and he is down. But by then she stands at 24 of 70 health with 95 coming: the two cards hold three of five blocks, and their noise has woken a Crawler. |
| **Salt the Ice**, and on the next turn **Burst the Vein** (both common) beside a digging tool | x5.0 | Hard, Act 2, half the starting deck: Salt on turn 1; on turn 2 Burst lies 3 levels higher, the Pick digs the seam, and every one of three eels takes 280. They had 80 each. |
| Burst the Vein with two Light the Room (rare), or with Double Shift (rare) | x7.2, x5.0 | |

Burst grows threefold with every ore, and a level is an ore more. That is this game's steepest curve, and it is hers alone: right that it is there.

**What holds it back is the order of the hands.** Salt must be in one hand and Burst in the very next. With 14 cards that happens within four turns in 52 of 100 fights, with 18 in 31, with 22 in 18. Played at the first boss with the whole starting deck, Burst did not
come after the Salt.

## 3. Who goes for one, and what it wins

| Hard, the same starts | Has it together by the end of Act 1 / 2 / 3, of 100 runs | Won |
|---|---|---|
| Takes what is good as it comes (plain player) | | 3 of 40 |
| Goes for Salt the Ice and Burst the Vein | 2 / 5 / 7 | 1 of 60 |
| Goes for Crack It Open and whatever doubles it | 20 / 30 / 30 | 3 of 60 |
| Takes what is good (strongest player) | | 7 of 32 |
| Has Salt the Ice and Burst the Vein from the start | all | 2 of 32 |
| Has Crack It Open and Counting Stones from the start | all | 4 of 32 |

Crack It Open is had early because it is one of the first morning's offers, and rightly: by itself it decides nothing. With it together one turn took half of the foes in 47 of 100 fights, against 41.

*The quiet kind.* Light the Room lay in all 7 won decks and in 16 of the 24 lost ones that got past Act 1, Dirt Heap in 7 and in 14. Given to 32 runs from the start, Light the Room won 5, not 7. It is a card everybody takes (35 of 39 times) and not one that decides.

## 4. Automatic takes

None among the cards: each takes a block, and hardly any draws. Among the things one: **Heavy Pack** (from a boss: two cards more every turn; a Rubble joins the deck after each fight won), taken 15 of 15 times. It has a price and it lies among three boss things, so it is a
choice there and not a find.

Our players pass Salt the Ice (0 of 9), Counting Stones (0 of 7), Double Shift (0 of 10) and Temper (1 of 32). A good player who has read them would not. If he says they are strong, our numbers for this game are too low.

*Held back until Act 2 today:* only Tinker's Box (rare thing: every card gains a level for each different status on the front foe). It is what a deck could be built round, so it belongs into the whole run.

## 5. The stop

There is none here, and none is needed: a turn has five blocks.

## One thing to try

**Let one card stay in the hand.** Salt the Ice, Once More, Step Up, Double Shift all promise something for the *next* card, and next turn's hand is a new one. A choice "hold one card" at the end of a turn (the block it would have lain on is its price) makes every one of these
tricks a plan and not luck. No number has to change: nothing here wins too often.

After that, the last boss. Three forms of him, and none takes health from whoever comes with a grown deck. His blows, not his health.

## How it was counted

Whose numbers: section 1 and the lower half of the table by the sim's strongest player for this game in the fights (7 of 32 won, 22%; it was measured at 4 of 20); the rest by a plainer one (3 of 40). Both choose cards by the sim's own judgement, which knows nothing of pairs. 32 runs tell
differences of about 25 in 100. Build: trunk e3e55f6dc6, 27 December. Again: `pnpm yard count tricks --game delve`.
