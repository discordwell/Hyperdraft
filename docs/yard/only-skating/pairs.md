# Good alone, better together

What each board part and each gift of the dark gods does by itself in Only Skating, which two are the strongest together, and where a run finds each half. Counted on 2026-12-23 by `players/pairs.ts`.

The owner, 2026-12-23: "artifacts can have downsides they generally shouldn't be one-trick-combo-ponies", and "a few combos that are just good are fine, it's a roguelike, it feels good to break the game; I guess I'm just a little disappointed because I got it in like my first couple of fights and it's like okay that run is locked".

Two rules follow:

1. A part is good by itself in most decks. What it does with one certain card comes on top.
2. Two that break the game stay as strong as they are, and are met far apart: by rarity, by act, by a hard fight, by a price. Act 1 gives the first half of several.

`test/pairs.test.ts` holds the second: the strongest pairs are listed there, and none of them has both halves at hand in Act 1.

## Each alone

Thirty-two ordinary fights out of whole runs, eight from each of four moments (the run's third fight or the next, Act 1's last before its boss, the middle of Act 2, the middle of Act 3). Each is played with the run's own deck and no part, then again with one part: the same foes and the same shuffles.

- **Did something in** is the share of those fights in which the part did anything at all.
- **Worth** is the health it saved in a fight, with 6 more for every turn the fight was shorter. It is good to about ±2.5.
- A part that does nothing reads 1.8 here, not 0: holding any part at all makes the test player play two of the 32 fights another way. A gift that does nothing reads 0.

### What was changed

| | Said before | Says now | did something in | worth |
|---|---|---|---|---|
| **Swellbow** | When you wipe out, gain 20 Block. | Gain 20 Block when you wipe out, and on the turn after you are first hurt in a fight. | 9%, now 94% | 3.2, now 5.2 |
| **The Provost's Whistle** | When a line rides on a second time, make every foe lose its turn. | When a line rides on a second time, every foe loses its turn, and nobody closes in. (Blown on a fight's first ride too until 12:05 on 23 December: two rides running cost her nothing then, on 18 boards of 20.) | 13%, now 76% | 2.4, now 16.1 |
| **Afterglow** | Each flip saves 1 more symbol. After a ride, 1 more energy. | Ride: each flip keeps 1 more symbol. 1 more energy on turn 1 and after riding. | 25%, now 75% | 2.4, now 7.5 |
| **Bald Grip Tape** | Every ride takes a Grip, hurt or not. When you spend a Grip, draw 2 cards. | Draw 2 cards for every Grip you spend. Every ride spends one, hurt or not, or 3 health in its place. | 31%, now 31% | 2.4, now 2.2 |
| **Loophole** | They start closing in 2 turns late. | They start closing in 2 turns late. Bailiffs start hitting a turn late. | 31%, now 34% | 0.5, now 0.8 |
| **Night Wheels** | After you ride on, draw 3 more cards next turn. | Draw 3 more cards on the first turn of a fight, and after every ride. | 34%, now 100% | 3.7, now 10.5 |
| **Mosh Pit Pass** | When they close in, every foe takes four times the hit. | When a foe hits you, it takes 4. When they close in, every foe takes four times the hit. | 34%, now 97% | 3.1, now 2.9 |
| **Sawdust** | When you lose a symbol from the bar, +8 to the line. | When you lose a symbol from the bar, +8 to the line. When you land, your next line starts with 2 points for each symbol on the bar. | 34%, now 97% | 4.6, now 10.6 |
| **Folded Deck** | When you ride on, nothing comes off the bar, and what you have most of gets one more. | When you ride on, nothing comes off the bar, and what you have most of gets one more. When you land, one of it stays. | 38%, now 97% | 2.9, now 4.0 |
| **The Strongbox** | Every landing deals 1 more for each 2 coin you hold over 150. | The landing that wins a fight pays 15 coin. Every landing deals 1 more for each 2 coin you hold over 150. | 38%, now 100% | 10.8, now 10.8 |
| **Heavy Wheels** | Your tricks with a printed cost of 2 or more have 15 more points. | Your tricks have 2 more points, or 15 more if their printed cost is 2 or more. | 38%, now 100% | 5.9, now 14.6 |
| **On Guard** | Start every turn with 1 Grip. | Start every turn with 1 Grip. End it with 2 Block for each Grip you have. | 38%, now 97% | 1.9, now 8.8 |
| **Unbending Plate** | Your Block stays from turn to turn. | Start each fight with 10 Block. Your Block stays from turn to turn. | 41%, now 100% | 3.1, now 9.3 |
| **Trench Wheels** | Every landing deals 20 more for each ride on this line. | Every landing deals 10 more, and 20 more for each ride on this line. | 47%, now 100% | 3.0, now 5.3 |
| **Slate Tape** | Start each fight with 1 Grip for every three hand tricks in your deck. | Start each fight with 2 Grip, and 1 more for every three hand tricks in your deck. | 53%, now 100% | 2.5, now 2.7 |
| **Razor Tail** | Your plain cards cost 0 and Snap. | Your plain cards cost 0 and Snap. On the first turn of a fight your other cards cost 1 less. | 53%, now 100% | 3.6, now 9.3 |
| **Locals Only** | Your plain cards are tricks of this spot's kind. | Your plain cards are tricks of this spot's kind, and every trick of that kind has 5 more points. | 53%, now 91% | 5.9, now 8.5 |
| **Training Wheels** | You can't wipe out. Your multiplier stops at 4, plus 5 for each ride on this line. | You can't wipe out, and each ride on this line adds 1 to your multiplier. It stops at 6, plus 5 for each ride. | 59%, now 41% | -9.4, now -3.9 |
| **Finders Keepers** | Each turn it holds the dearest card left in your hand. Play it and you have it back every turn of that fight, and it goes off once more for each turn it waited. | Each fight, it holds the dearest card you leave, till you play it. Then you have it every turn of that fight, and it goes off once more for each turn it waited, five at most. Coin, health and a Fix come once. | 97%, now 97% | 10.6, now 10.6 |
| **Cargo Shorts** | The cards left in your hand stay there. Draw 1 fewer each turn. | The cards left in your hand stay there. Draw 3 more on the first turn of a fight, and 1 fewer on every other. | 100%, now 100% | -5.4, now 12.1 |

**The Provost's Whistle** was blown for a while by every fight's first turn, for nothing. Played again in 54 fights with each, it was worth 15.0 then and is worth 16.1 now (the change is good to about ±1.6), so it is still the best of the commons counted beside it: Shrine Nose 9.2, Toe Caps 9.6, Kicker 5.4 in some thirty to fifty of the same fights. What changed is who gets it. The test player here goes looking for the ride. In 56 fights of Acts 2 and 3 by the players whose runs they came from, who don't, foes had made 0.2 moves a fight with the old one in her bag and make 1.2 with this; in the 28 of Act 2, where it was also taken out, they make 0.9 without it.

Three of these read lower than they are:

- **Bald Grip Tape** and **Slate Tape** pay whoever rides on, and the test player seldom does. The next table has her ride on.
- **Loophole** comes with its own god's Bailiff, who then starts hitting a turn late in every fight. These fights have no Bailiff.

**Training Wheels** still cost a deck of Act 3 that lands at once: its ceiling is the price of never falling. In Act 2 they went from a loss of 8 to a gain of 4.

The same fights against foes of twice their health, by a player who rides on until a landing wins:

| Ridden on every turn | did something in | worth |
|---|---|---|
| The Provost's Whistle (blown by the first turn, as it was then) | 66%, now 100% | 15.0, now 30.7 |
| Swellbow | 59%, now 100% | 13.1, now 20.0 |
| Sawdust | 97%, now 97% | 4.9, now 13.1 |
| Bald Grip Tape | 91%, now 100% | 3.9, now 9.1 |
| Folded Deck | 100%, now 100% | 7.1, now 8.5 |
| Training Wheels | 69%, now 69% | 5.4, now 7.9 |
| Trench Wheels | 91%, now 91% | 6.6, now 7.0 |
| Night Wheels | 100%, now 100% | 14.5, now 6.2 |
| Slate Tape | 53%, now 100% | 2.6, now 5.2 |

A part that does nothing reads 5 in this table, and all of it is good to about ±4: a line held for seven turns against that much health ends in a win or a wreck, and which of the two hangs on one card. The Night Wheels' two numbers are five such fights.

### What was left as it is

| | did something in | worth |
|---|---|---|
| Shrine Nose | 100% | 15.3 |
| Best Trick Medal | 100% | 13.3 |
| More | 94% | 13.0 |
| Thin Soles | 100% | 12.6 |
| Toe Caps | 94% | 11.3 |
| Blood In | 100% | 11.0 |
| Bolts | 97% | 10.8 |
| Kicker | 97% | 10.8 |
| Pay to Play | 100% | 10.3 |
| Again | 69% | 10.0 |
| Wood Chipper | 97% | 9.6 |
| Grip Tape Halo | 100% | 8.3 |
| Up the Sleeve | 78% | 8.0 |
| Frenzy | 78% | 7.8 |
| Stamp of Approval | 100% | 7.8 |
| Edge | 63% | 7.8 |
| Marble Bearings | 38% | 7.7 |
| Overgrowth | 100% | 7.5 |
| Knee Pads | 97% | 7.5 |
| Callus | 100% | 7.4 |
| Brass Kicktail | 91% | 7.2 |
| Twin Tail | 72% | 7.1 |
| Two-Tone Deck | 88% | 6.8 |
| Patchwork Deck | 72% | 6.7 |
| Worn-In Deck | 75% | 6.3 |
| Blood Tape | 84% | 5.7 |
| Pro Model | 31% | 5.6 |
| Regrowth | 94% | 5.5 |
| Bell-Metal Bearings | 72% | 3.8 |
| Organ Trucks | 75% | 2.9 |
| Notched Deck | 100% | 2.6 |
| The Cleaver | 97% | 2.0 |
| Spare Pads | 88% | 2.0 |
| The Dark God's Wheels | 0% | 1.8 |
| Cracked Deck | 0% | 1.8 |
| Bail Money | 0% | 1.8 |
| Long Ride Home | 16% | 1.8 |
| Can of Worms | 97% | 0.2 |
| Loose Trucks | 100% | -0.7 |
| Double Set | 100% | -3.3 |
| Flat Bar | 84% | -11.8 |

- **Marble Bearings, Pro Model, Patchwork Deck:** each is for a deck a run does not have in Act 1, so none is offered there any more. Pro Model is only offered with a Style in the deck.
- **The Dark God's Wheels, Cracked Deck:** only offered to someone who holds a blessing.
- **Bail Money** is a second life and **Long Ride Home** works between two fights. One fight shows neither; for the second see "Between two fights".
- **Flat Bar, Double Set, Loose Trucks, Can of Worms:** each has a price, and a deck of its own. Flat Bar is worth 2 to 4 to a deck of Act 1, which is where it is first offered, and costs a deck of Act 3 with many free cards.
- The parts that work on the map, at a shop or at a card reward are not weighed by a fight: Bolt Cutters, All-Nighter, Shopping Cart, Dumpster Key, Stencil, Hat on the Ground, No Skating Sign.

## Between two fights

Long Ride Home, counted over fights one after another with the same run (2026-12-24, on Hard, a reward taken after each). In the first two columns the player knows the order of her draws and wins as soon as she can: six chains, 39 fights before the boss of Act 1. In the third she plays for the bar: three chains.

| | won on turn 1 | the first boss | played for the bar: the first boss |
|---|---|---|---|
| without the part | 4 | not before turn 5 | |
| the bar of every win is kept (as it was) | 21 | on turn 1 in one of six | turn 2 or 3 for 4 to 19 health, and 9 to 20 paid on the way |
| only what this fight put up is kept | 19 | not before turn 5 | turn 4 for 30 to 45 |
| the bar of a win after turn 1 (as it was until 25 December) | 12 | not before turn 5 | turn 2 or 3 for 9 to 19, and 40 to 55 health paid on the way; not in five turns for the one who spent the bar on the fight before |

A player who does not know her draws and does not play for the bar lost to that boss in two of four chains without the part and in one of four with it. In Act 2 it is as strong as it was, since hardly a fight there is won on turn 1: the same player came to that act's boss in three chains of three, and without the part fell in the fourth fight in all three.

Since 25 December it is the bar of her first line that could have won, after turn 1. Who wins as soon as she can keeps what the last row counted, to the symbol. Who rides on with a line that wins takes no more along than she had when it first could, so the last column is gone: playing for the bar brings 2.2 symbols fewer than winning at once (staying.md).

## The strongest two

Every two parts or gifts, and every part or gift with every card the game deals, are about twelve thousand pairs. Eleven thousand fights with a handful of things drawn at random said which were worth asking about. Those 910 were each played by themselves, and the best of them in 32 fights each.

These fights are against foes with about a boss's health for the time (three times their own in Act 1, twice in Act 2, half as much again in Act 3): an ordinary fight is won in two to four turns, and hides what a pair can do. A card is dealt into the first hand.

- **Together** and **Each alone** are worth as above, against the fight with neither. The part or gift is first.
- **Beyond the two** is what both are worth on top of what each is worth alone. A half that only cost her something alone counts as 0.
- "Now" stands where the change above moved a number.

| | Together | Each alone | Beyond the two | First half | Second half |
|---|---|---|---|---|---|
| 1. **Flat Bar** + Triple Flip | 28 | -4, -7 | 28 ± 8 | any boss, end of Act 1 at the soonest | a rare card |
| 2. **Flat Bar** + Impossible | 33 | -4, 6 | 27 ± 7 | any boss, end of Act 1 at the soonest | a rare card |
| 3. **Flat Bar** + 900 | 26 | -4, -5 | 26 ± 8 | any boss, end of Act 1 at the soonest | a rare card |
| 4. **Blood Tape** + Triple Flip | 41 | 18, -7 | 23 ± 4 | any boss, end of Act 1 at the soonest | a rare card |
| 5. **Sawdust** + Powerslide | 28, now 31 | 7, -3, now 21, -3 | 21 ± 5, now 11 | a shop or a hard fight, **from Act 2 on** | a common card |
| 6. **Pro Model** + Too Easy | 28 | 5, 5 | 18 ± 4 | a shop or a hard fight, **from Act 2 on** | a rare card |
| 7. **Wood Chipper** + 900 | 41 | 25, -5 | 17 ± 7 | the first Stash, now a hard fight's own, a shop or a hard fight, **from Act 2 on** | a rare card |
| 8. **Sawdust** + Push | 22, now 27 | 7, -3, now 21, -3 | 15 ± 5, now 7 | a shop or a hard fight, **from Act 2 on** | an uncommon card |
| 9. **Sawdust** + All In | 21, now 27 | 7, -4, now 21, -4 | 14 ± 4, now 6 | a shop or a hard fight, **from Act 2 on** | a common card |
| 10. **Pay to Play** + Triple Flip | 40 | 27, -7 | 13 ± 4 | a shop | a rare card |
| 11. **Flat Bar** + Long Rail | 13 | -4, -3 | 13 ± 7 | any boss, end of Act 1 at the soonest | an uncommon card |
| 12. **Pro Model** + Who's Next? | 18 | 5, 0 | 13 ± 3 | a shop or a hard fight, **from Act 2 on** | an uncommon card |
| 13. **Double Set** + Broken Record | 35 | -8, 24 | 12 ± 3 | any boss, end of Act 1 at the soonest | a rare card |
| 14. **Organ Trucks** + Dead Weight | 24 | 6, 6 | 12 ± 4 | a shop or a hard fight; the Walking Cathedral's own, a hard fight of Act 1 | an uncommon card |
| 15. **Flat Bar** + Double Flip | 13 | -4, 2 | 11 ± 7 | any boss, end of Act 1 at the soonest | an uncommon card |
| 16. **Pro Model** + Kinetic | 25 | 5, 10 | 11 ± 2 | a shop or a hard fight, **from Act 2 on** | a rare card |
| 17. **Double Set** + Bolts | 43 | -8, 33 | 11 ± 2 | any boss, end of Act 1 at the soonest | a shop or a hard fight |
| 18. **Bald Grip Tape** + White Knuckles | 27, now 30 | 8, 9, now 13, 9 | 10 ± 3, now 8 | the first Stash | a common card |
| 19. **Patchwork Deck** + Kitchen Sink | 34 | 12, 13 | 8 ± 4 | a shop or a hard fight, **from Act 2 on** | an uncommon card |
| 20. **Swellbow** + Loose Trucks | 26, now 29 | 9, 9, now 20, 9 | 8 ± 3, now 1 | a shop or a hard fight | any boss, end of Act 1 at the soonest |
| 21. **Kicker** + The More the Merrier | 25 | 17, -30 | 8 ± 9 | a shop or a hard fight | an uncommon card |
| 22. **Heavy Wheels** + Run It Back | 22, now 29 | 15, 0, now 25, 0 | 7 ± 4, now 5 | the first Stash | a rare card |
| 23. **Night Wheels** + Double Set | 18 | 11, -2 | 7 ± 6 | a shop or a hard fight | any boss, end of Act 1 at the soonest |
| 24. **Pro Model** + Hangtime | 24 | 5, 12 | 7 ± 3 | a shop or a hard fight, **from Act 2 on** | a rare card |
| 25. **Cracked Deck** + Up the Sleeve | 29 | 2, 22 | 6 ± 2 | a shop or a hard fight | the gods, from the first Stash on |
| 26. **Again** + Triple Flip | 34 | 28, -1 | 6 ± 6 | the gods, from the first Stash on | a rare card |
| 27. **Pro Model** + Vertigo | 36 | 5, 25 | 6 ± 3 | a shop or a hard fight, **from Act 2 on** | an uncommon card |
| 28. **Heavy Wheels** + 900 | 20, now 25 | 15, -5, now 25, -5 | 6 ± 4, now 1 | the first Stash | a rare card |
| 29. **Pro Model** + Both Hands | 29 | 5, 18 | 6 ± 3 | a shop or a hard fight, **from Act 2 on** | a rare card |
| 30. **Cracked Deck** + Frenzy | 29 | 2, 22 | 5 ± 2 | a shop or a hard fight | the gods, from the first Stash on |

What the table says:

- No pair wins by itself. The strongest saves about 28 health in a boss's fight beyond its halves.
- Six of the first eleven are one thing: a part that pays for dear cards, with a dear card. In five of the six the part is a boss's, and the sixth is a shop's.
- Sawdust is worth much more alone than it was, so less of what it does with Powerslide, Push or All In is owed to the pair. The two together are stronger than they were.
- Of the first seventeen, one can be whole in Act 1 without a rare card: Organ Trucks, most often won from the Walking Cathedral, with Dead Weight.

Bald Grip Tape with On Guard, the pair the first Stash once gave whole, is not in the table, because it is a pair for someone who rides. Ridden on every turn it is worth 21, against 11 and 6 alone.

`packages/sim`'s census plays every two of 168 cards and 57 parts from the starting deck (25,368 pairs), and looks for a fight won at once. It found twelve pairs that do it and none that plays itself. The strongest are cards, both in the first hand:

- **Primo with Seeing Stars** and **Take the Hit with Primo**: won by turn 2 in 18 of 36 fights, 6 with the better one alone.
- **Showboat with Juggling Act**: won by turn 2 in 17 of 36 fights, 9 with the better one alone.

They keep their strength. Seeing Stars and Juggling Act are rare cards already: three in a hundred of those an ordinary fight of Act 1 shows are rare, ten in a hundred after a hard one. Take the Hit is common and Primo was uncommon, so both could be had in the first fights. Primo is rare now.

## What was moved

| | Before | Now | Kept away from |
|---|---|---|---|
| **On Guard** | the gods, from the first Stash on | from Act 2 on | Bald Grip Tape, Afterglow |
| **Sawdust** | any shop or hard fight | from Act 2 on | Powerslide, Push, All In |
| **Pro Model** | any shop or hard fight | from Act 2 on | Too Easy, Who's Next?, Kinetic |
| **Patchwork Deck** | any shop or hard fight | from Act 2 on | Kitchen Sink |
| **Primo** | an uncommon card | a rare card | Take the Hit |
| **Wood Chipper** | the first Stash | from Act 2 on | a 900, and any reward of the first fights: 15 of the 21 cards the first offer can hold won the second fight by turn 2 with it, and none without |
| **Marble Bearings** | any shop or hard fight | from Act 2 on | nothing: Act 1 has no use for it |

The act a part or a gift is first found in is one number in its row: `since` in `content/parts.ts`, `from` in `mechanics/debt/blessings.ts`.

So Act 1 gives the first half of several, each with a second half to hope for: Bald Grip Tape for On Guard, Powerslide or All In for Sawdust, Kitchen Sink for the Patchwork Deck, Take the Hit for Primo, a 540 for the Wood Chipper, a Long Rail or a Double Flip for the Flat Bar.

Whole runs, the careful player and the one with a strong person's habits, on the same seeds. The share that held both halves of any of the pairs in `test/pairs.test.ts`:

| | by the third fight | by the end of Act 1 | by the end of Act 2 | won |
|---|---|---|---|---|
| Before | 0% | 13% | 17% | 18 of 24 |
| Now | 0% | 8% | 17% | 21 of 24 |

Twelve seeds with each player, played while Sawdust still left 3 points a symbol. That is too few runs to call the difference in wins: it says they did not fall. The wiki's plan of a run (`wiki/plan.ts`) deals by the same rule, and agrees with ten thousand runs dealt by the game.

## Counting again

```
node games/only-skating/players/pairs.ts --keep --out DIR
node games/only-skating/players/pairs.ts --ones --rows 32 --out DIR
node games/only-skating/players/pairs.ts --pairs sawdust+bank_it --rows 32 --tough 3,3,2,1.5 --out DIR
node games/only-skating/players/pairs.ts --out DIR --read DIR/fights.jsonl [--two]
node games/only-skating/players/pairs.ts --held ROWS.jsonl --pairs sawdust+bank_it
```

`--keep` plays whole runs and keeps the fights the others start from, so it comes first. `ROWS.jsonl` is what `players/rows.ts` writes. Count a new part with `--ones` before it lands: one that did something in fewer than half the fights needs a use of its own.
