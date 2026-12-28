# Moult: what breaks it, and what it takes

**The finding.** There is one trick here that ends any fight on its first turn, and it is **earned**: of 100 runs that go for nothing else, 2 have it together by the end of Act 1, 18 by the end of Act 2, 38 by the end of Act 3. That is about as seldom as
one would wish, so it may stay near to what it is. What makes it a little too good once one has it is one number: Shoehorn asks the same 2 health for the tenth moult of a turn as for the second.

**What is scarce in a turn:** energy (3), cards (5), and one moult. More of it: Shoehorn, The Key to Your Room, Horn of the Stag, Shell Puller, Split the Back (moults); Not Yet, Drop Your Guard, Come On, Then, Have a Stretch, Eat One of Your Own
(energy and cards). Its price: health, a limb, foes that all strike at once.

## 1. The trick

| Place | What fills it | Where |
|---|---|---|
| 1 | **Shoehorn** (uncommon thing): moult as often as you like in a turn, 2 health each after the first | laid out by the end of Act 1 in 27 of 100 runs, of Act 2 in 58 |
| 2 | **Shell Puller** (common thing), Horn of the Stag or The Key to Your Room (bosses' things): a moult costs no energy | by the end of Act 1 in 27, 20 and 42 of 100 |
| 3 | **Small Claw First, made better** (common card): one hit more for every moult of the turn, and each moult brings it back; or The Old Claw Will Do (common) | by the end of Act 1 in 30 of 100 |

**Played by hand at the interface**, Hard, nothing but the starting deck beside it, The Robber of Act 2 (570 health):
- Shoehorn, Shell Puller, Small Claw First+: moult, claw, moult, claw, eight times. He is down on **turn 1, for 14 of 68 health.** Might and the number of hits grow with every round, so the eighth claw does 180. The last boss's 1,300 take eleven rounds and 20 health.
- Shoehorn, Horn of the Stag, The Old Claw Will Do: the same, twenty rounds, **38 health.** Its claw always hits once; that is the whole difference.

**How often it comes together.** 60 runs of Moult's own player (`knows`) that go for it: 2 / 18 / 38 of 100 by the end of Act 1 / 2 / 3. A plainer player, who seeks fewer hard fights, 0 / 12 / 20. With it one turn takes half of all the foes had in
54 to 85 of 100 fights, against 38 to 42 without.

**What it wins:** for a program little. Whoever goes for it won 5 of 60 runs, the same player without 2 of 48. Given all three pieces from the start, Moult's own player won 1 of 48 runs (2 without), the plain one 0 of 40. Its fights last 3.6 turns instead of 5.1, but it moults in every fight and bleeds itself. A
person keeps it for the bosses, so what a person says of it stands above our numbers. It is the strongest thing in the game.

## 2. What to try, one thing

(Decided on 28 December: the trick stays as it is. What follows is there for the day it is met too often.)

**Let Shoehorn's price climb within a turn: 2 health, then 3, then 4, and so on.** No cap, and no other card touched.

| Moults in the turn | Today | Climbing |
|---|---|---|
| 3 | 4 | 5 |
| 4 | 6 | 9 |
| 8 (The Robber) | 14 | 35 |
| 11 (the last boss) | 20 | 65 |

Who moults three or four times a turn, as the thing is used without the trick, pays nearly what he pays now. The endless turn still ends a boss, and it takes half the health or nearly all of it. Because it is had so seldom, a softer climb
(a health more for every second moult: 2, 2, 3, 3, 4, 4: eight rounds 23, eleven 40) would do as well; both are to be played by hand. One thing to know: The Old Claw needs twenty rounds (209 health climbing, 119 softly), so with either climb
that second way is gone as a way to end a boss. It hangs on the Stag anyway.

## 3. The great turn, and one way alone

By Moult's own player (`knows`, 48 runs): a usual turn takes 20 / 37 / 80 in Act 1 / 2 / 3, a run's best one is 9 times its usual (half of the runs 6 to 11), and one of four times the act's usual comes in Act 1 in 45 of 48 runs. One turn takes half
of a boss in 23 / 45 / 30 of 100. That is healthy: great turns are there, and they do not end every fight.

Other sets the search found (1,056 decks): Clear the Slab+ (rare: every other card twice, free) with Too Big for Your Shell+ (rare) and The Robber's Thumb x6.9, with One Is Plenty, Shan't Miss It and Eat One of Your Own x5.4, with Lobster Pick, Quick Hook
and Camp Bed x4.6; Too Big for Your Shell+ with Camp Bed and Oil for New Joints x5.0. All of rares and bosses' things. Clear the Slab alone x2.0 is the strongest single card. None is common, none too cheap.

## 4. Automatic takes

| Card | Gives over what it takes | Price |
|---|---|---|
| Not Yet (common, 0) | the whole hand and all energy for the next turn | the turn ends |
| Drop Your Guard (uncommon, 0) | an energy and two cards | 2 health, and one foe hits twice as hard |
| Come On, Then (common, 0) | a card for each foe | all of them strike |
| Have a Stretch (common, 1) | a card for every 3 Shell shed | a moult first |
| Eat One of Your Own (common, 0) | an energy for each limb gone | a limb |

Every one has a price, and it is the game's own. Nothing to do here.

**Held back until Act 2:** Oil for New Joints, Oiled Silk, Borrowed Cuirass, Shell Soup Pot, Scarecrow Pole, Sledgehammer. Horn of the Stag comes only from the Stag, one of five first bosses. A piece one can build on belongs into the whole run.

## 5. The stop at 30 cards, and turns without end

A moult is no card, so the stop does not even see the trick above. In whole runs the longest turn had 15 cards. The other turns without end (5 to 20 found in each of four rolls of 15,000 small decks) want a deck of five cards or fewer: Lead With the Left twice, Drop Your
Guard twice. **The stop can go**; what stands in for it is Shoehorn's price.

## How it was counted

Whose numbers: Moult's own player `knows` where it says so (2 of 48 won; the strongest its lead ever measured won 34 of 96), the sim's turn search elsewhere (0 of 40). Both are weak here, weaker than a person with patience, and neither saves a trick for
the fight that needs it. The two lines above were played by hand. Build: trunk e3e55f6dc6. Again: `pnpm yard count tricks --game moult`.
