# Mothlight: what breaks it, and what it takes

**The finding.** What this game lacks is a great turn, and a rule of its own forbids it where it would count most. Every boss of Acts 2 and 3 comes in several shapes, and **who has just come cannot be hurt until the next hand** ("Rising"; only Bleeding goes through). So in 30 fights with them no single turn ever
took half of one, and what a great blow has left over is lost. A run's best turn is four times its usual one, the least of our nine. Nothing is too cheap here; it is flat where it should pop.

**What is scarce in a turn:** energy (3), and the last one of it, which one wants to keep. More of it: Red Buoy, Burn Both Ends, Ash Moths, Sea Sparkle, Beach Fire, Kindling; Ballast Stone, Tide Clock, Moon Dial, Twin Flint among the things. The price of nearly all of them: the card burns, or a card less.

## 1. The great turn: hardly there

| 32 runs by the strongest player, Hard | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A usual turn takes off the foes | 30 | 56 | 88 |
| The best turn of a boss's fight | 72 | 134 | 187 |
| **Bosses** of whom one turn takes half or more | 33 of 100 | **0** | **0** |
| What a boss costs whoever beats him, in health | 9 | 18 | 17 |

Half of the runs have a best turn between 3 and 5 times their usual one. One of four times the act's usual comes in Act 1 in 4 of 30 runs, in Act 3 in one more, never in 25. The greatest turns are made of Fireflies, Comet and Afterglow: many small cards on one good hand.

## 2. The tricks

5,692 decks before foes that hardly fall (x: the best turn against an ordinary deck's):

| Trick | Best turn | By hand |
|---|---|---|
| **Open the Sluice, made better** (uncommon, 0: all energy, 16 to every foe for each, and next turn again) with **Moon Dial** (rare thing: what is set for next turn happens now too) and **Tide Clock** (from a boss: two energy more) | x6.9 | The Organ Loft (Act 2, 168 health in its first shape): six energy on turn 1, **192 for one card**, the Organ is down before it has played. The three eels that rise from it are "hit for nothing". |
| Red Tide (rare habit), Urchin Spines, Prism (uncommon): Bleeding on everybody, and every hit grows with it | x4.2 to 5.2 | by a program with the starting deck: 211 in a turn at an Act 2 boss, where that deck alone does 28 |
| **Without end:** Everburning Lamp, made better, and Smoulder (both rare) with two Red Buoys, or with Red Buoy and Updraft | no end | Both rares are laid out by the end of Act 1 / 2 / 3 in 6 / 12 / 17 of 100 runs. It goes round only while at most four to nine other cards are in the deck; a run's has 26 to 33. Two Reef Knots with Wick Trimmer go round too, and give nothing but Block. |

**Who goes for the Sluice** (made better, and any of seven things that give energy; 32 runs by the strongest player): has it together by the end of Act 1 / 2 / 3 in 3 / 44 / 53 of 100 runs, and wins **1 of 32, where the same player taking what is good wins 6.** With it one turn takes half of what the
foes had in 41 of 100 fights, without it in 44. At bosses 21 of 100 against 17. The card is not weak in itself; it is flat. Sixteen damage for each energy is what an ordinary turn of Act 2 makes of its energy too, and the whole hand stays unplayed for it.

## 3. Automatic takes

| Card | Gives over what it takes | Price |
|---|---|---|
| Red Buoy (common, 1) | a card for each kind of mark on the foe, two of which it puts there itself | an energy |
| Updraft (uncommon, 0) | two cards | a Flame |
| Ash Moths (uncommon, 1) | four Fireflies | two cards of the hand, and it burns |
| Owe the Ferryman, Burn Both Ends, Beach Fire, Sea Sparkle, Kindling | one or two energy or cards | they burn |

None is automatic; our player passes Updraft 70 of 75 times and Red Buoy 29 of 29. *What is always taken* are things that give energy or a card for nothing: **Twin Flint** (rare: an energy and a card on turn 1) 29 of 29 times, Plimsoll Line 20 of 20, Owl Feather 20 of 22, and **Ballast Stone** (from a boss: an energy
more each turn; what costs nothing costs 1) 27 of 27. The last is the odd one: in most decks its price is not felt.

Nothing is held back for a later act.

## 4. The stop at 99 cards

The longest turn of 72 runs had 18 cards. **It can go.**

## One thing to try

**Take Rising away:** what is left of a blow goes on into who comes next. Played in a copy, 28 runs by the strongest player:

| | As it is | Without Rising |
|---|---|---|
| Won, on the same starts | 3 of 28 | 2 of 28 |
| Bosses of Act 2 of whom one turn takes half or more | 0 of 100 | 11 |
| The Sluice with Moon Dial and Tide Clock on turn 1, starting deck | 162 to 168 | **282 and 300** |

It makes nobody win more, and a great turn counts where one is met. No health has to change. That is the first half. The second is something that *grows*, for today everything adds: the Sluice with 8, 16, 24 and so on for each energy, tried in the same way, still won only 2 of 30. The light one carries from fight to fight is what
only this game has. Let it be spent at a beacon, all at once, in one turn: whoever has won five fights on exactly one energy has earned that turn.

## How it was counted

Whose numbers: our strongest player for Mothlight (6 of 32 won, 19%; 38% when it was last measured, on 24 December); 2 of 40 by a plainer one, whose runs are counted with it where cards are laid out. Neither goes for anything. 32 runs tell differences of about 25 in 100. Build: trunk e3e55f6dc6, 27 December.
Again: `pnpm yard count tricks --game mothlight --look strongest`.
