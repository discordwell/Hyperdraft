# Harrow, 1931: what breaks it, and what it takes

**The finding.** The tricks are here, good ones, and **nobody ever holds one**. Two Rumor Mills and Twist the Knife beat a boss of Act 2 out of the starting deck. But in 128 runs Rumor Mill was laid out in 24, Twist the Knife in 20, and never once both. The game has 301 finds, twice as many
as our others, and a run is shown 34 of them by the end of Act 1. Two uncommon cards named beforehand are both laid out by the end of Act 2 in 5 to 22 of 100 runs of our other games, and here in 3. So nothing is too cheap. What is wrong is the other end: a trick one can see on the wiki and never build.

**What is scarce in a turn:** energy (3) and cards (5), and each card twice over: it can be played, or its symbols spent on the case. More of it: the drinks (Bourbon, Rotgut, Absinthe, Moonshine, Two Fingers), the pairs (Payday, Ace in the Hole), Cross-Reference, Jack of All Trades,
Squeeze. The drinks' price is Drunk, from the next turn on (attacks miss, cards lose their symbols); the others ask for a hand of the right kind. That is a good price list: each gives much to one kind of hand and little to the rest.

## 1. The great turn

| 24 runs by the strongest player, Hard | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A usual turn takes off the foes | 25 | 57 | 74 |
| The best turn of a boss's fight | 82 | 126 | 228 |
| **Bosses** of whom one turn takes half or more | 17 of 100 | 36 | 23 |
| What a boss costs whoever beats him, in health | 8 | **0** | **0** |

A run's best turn is 5 times its usual one (half of the runs: 4 to 7 times): after Mothlight the flattest of our nine. One of four times the act's usual comes in Act 1 in 8 of 24 runs, in Act 2 in 6 more, in Act 3 in 4, never in 5. And what lies in the greatest turns is Jab and Case File: starting
cards, made better, under Bad Temper and The Long Con. The great turn here is a good hand and not a find.

## 2. The tricks

5,038 decks before foes that hardly fall (x: the best turn against an ordinary deck's):

| Trick | Best turn | Both or all laid out by the end of Act 1 / 3, in 128 runs |
|---|---|---|
| **Rumor Mill twice and Twist the Knife** (uncommon each, made better) | x11.9 | 0 / 0 |
| Wade In and Lead With Your Chin (uncommon, common), with The First Call of the Day | x5.6 | 6 / 8 (without the Call) |
| The Whole Story (rare) or Index Cards (common), alone | up to x3.6 | The Whole Story: 15 / 30 |

**Played by hand** at The Mayor's Special (boss of Act 2, 301 health and three beside him), the three cards and the starting deck. Rumor Mill puts 4 Bleeding on everybody, and what its target has on all the others besides. Played on the Mayor and then on the Bandsman it leaves him with 12, and
Twist the Knife hits for 73 and lets him bleed at once: **88 of 301 on turn 1 for three energy and a Rye**, and all four go on bleeding. A usual turn there takes 52. The same deck without the three cards does 15 a turn and loses.
It goes round the table: each Rumor Mill adds one foe's Bleeding to every other. The more foes, the steeper. By the third turn a program had 231 and 254 in one turn, and won with 43 and 25 health left where the starting deck loses.

## 3. What it wins

It cannot be counted by going for it: nobody ever has it. What a run would win that is given the three cards on the first day has not been played.

## 4. Automatic takes

Forty-three of its cards give back their place and more in the right hand (Payday up to nine, Cross-Reference and Absinthe seven, Rotgut five). None is automatic: each asks for pairs, for four different symbols, for a foe with three statuses, or is paid with Drunk. The strongest player takes Bourbon 2 of 15 times,
Two Fingers 2 of 18, Cross-Reference 8 of 28.

What *is* taken always are two that go on by themselves: **Bad Temper** (uncommon habit: 3 Grit at the start of every turn) 21 of 21 times and **The Long Con** (uncommon habit: 4 Bleeding on every foe at the start of every turn) 17 of 17. They ask for one turn's energy and give for the whole fight, in every
deck. Bad Temper lay in 10 of the 12 won decks and in 6 of the 11 lost ones. Whether they decide has not been asked; of the things nearly everybody takes in four other games, none did.

*Held back until Act 2 today,* nine things: Field Glasses, Range Finder, Switchblade, Rap Sheet, Dossier, Police Gazette, Swizzle Stick, Bar Mirror, Thermos; seven of them come only from one certain fight. That is a story each, so leave those. Rap Sheet and Swizzle Stick are what a Bleeding and a
drinking deck would begin with: they belong into the whole run.

## 5. The stop at 30 cards

The longest turn of 128 runs had 19 cards. No turn without end in 349,000 small decks. **It can go**, and nothing has to become dearer.

## One thing to try

**Let one ask for a kind.** Harrow is the game with the largest pool, and what it lays out takes no notice of the deck (Last Train, Moult, Mothlight and Pelagic lean a little to what one holds). Leaning alone does not mend it; tried on 80 runs each of somebody who goes for Bleeding:

| What a reward does | Rumor Mill and Twist the Knife both laid out by the end of Act 1 / 2 / 3, of 100 runs |
|---|---|
| Today | 0 / 1 / 1 |
| One of its three cards leans to the deck, as in Moult | 1 / 4 / 5 |
| One of its three is always of the kind the deck holds most of | 0 / 3 / 5 |

So somebody has to be able to *look* for it, and in this world one asks. An informant (a stop, or a row at the Fence): for money he lays out three cards of a kind you name, Bleeding, Drinks, Pairs, and so on. A kind has about 20 cards. Two such visits an act bring two particular ones
together in some 7 of 100 runs by the end of Act 1 and 20 by the end of Act 2: earned, by money and by intention, and not by luck. That sum is on paper only; count it with
`pnpm yard count tricks --game four-dollars --trick "rumor_mill, rumor_mill, twist_the_knife"` before and after.

## 6. The telephone (29 December)

He can ask now: Opal Finch lays out three cards that say one word, for $75 and $25 more each time after (`packages/content-noir/src/informant.ts`). The same starts, before and after:

| | Before | After |
|---|---|---|
| Whoever goes for the trick (40 runs, the plain player): Rumor Mill and Twist the Knife both in the deck by the end of Act 1 / 2 / 3, of 100 runs | 0 / 0 / 0 | 5 / 20 / 20 |
| the whole trick, Rumor Mill twice | 0 / 0 / 0 | 0 / 5 / 8 |
| how far he gets, in fights a run | 11.7 | 12.1 |
| Forty first runs on Hard (`genre`): won | 2 | 2 |
| lost in Act 1 / 2 / 3 (one was cut off before) | 3 / 25 / 9 | 2 / 25 / 11 |
| calls a run; bought at the door; relics at the end | 0; 4.8; 8.0 | 2.6; 2.4; 7.7 |

So a plan can be looked for, and the game got no easier: what is paid for a call is not paid at the door. With every fight won and all the money put into calls, both cards are there in 17 / 39 / 61 of 100 runs and the
whole trick in 4 / 15 / 31: that is the most anybody can have. Calls that never lay out a card twice brought both to 79 by the end of Act 2 at $60, and to 60 at $75: too sure, so only what the last call laid out stays away.
**Not counted:** a strong player who asks. The strongest and the one with habits do not know that they can.

## How it was counted

Whose numbers: the strongest player we have, thinking as long as it was measured with (13 of 24 won, 54%; 17 of 40 on 25 December). With a tenth of that thought it wins 1 of 32: Harrow's turns are the hardest to think through of all our games, and most of what is hard in it is there. How often cards are laid out:
all 128 runs, whoever played. The tries with thick foes: a thin, quick player. 24 runs tell differences of about 28 in 100. Build: trunk e3e55f6dc6, 27 December. Again: `pnpm yard count tricks --game four-dollars --look strongest`.
