# Pelagic: what breaks it, and what it takes

**The finding.** One rare card makes the great turn here, Stargazer, and it is earned: it costs health every time, and a run is shown it by the end of Act 2 in one of four. It pays with the game's own sentence, "I'm going to take damage, so I choose where". What is wrong is that it stands alone: of 173 cards only two pay
for a strike that is let through, Stargazer and Chum. So the best idea in this game is one lucky find and not a way to build.

**What is scarce in a turn:** what each animal does. It strikes, or guards, or eats: one thing a turn. Before that, mana, which grows by a source a turn. More of the first: cards that make an animal strike again or out of its turn (Stargazer, Moray, Sperm Whale, The Shoal Turns, Lantern Shark, Frilled Shark, Bait Ball). Its price is
nearly always the same and right: a strike that nobody guards goes into Maren.

## 1. The great turn

| 18 runs by the strongest player, Hard | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A usual turn takes off the hunter | 6 | 14 | 19 |
| The best turn of a boss's fight | 32 | 54 | 66 |
| **Bosses** of whom one turn takes half or more | 39 of 100 | 25 | **10** |
| What a boss costs whoever beats him, in health | 19 | 26 | 32 |

A run's best turn is 7 times its usual one (half of the runs: 5 to 10 times). One of four times the act's usual comes in Act 1 in 14 of 18 runs. But the bosses grow faster than the great turns do: from 68 to 354 health, while the best turn goes from 32 to 66.

## 2. The trick: one card

**Stargazer** (rare, 4 mana): "When a strike nobody guards reaches Maren, all your followers that wait strike that foe." The hunter strikes three times a turn. Leave all three unguarded, let everybody wait, and the whole floor strikes three times in *his* turn.

**Played by hand** at Mother Holdfast (Act 2, 160 health), the starting deck and this one card: on turn 3 a Wreckfish, a Rockfish, Bosun and the Stargazer wait, her three strikes go through, and each time all four strike: **48 off her for 25 of 80 health**, where a usual turn takes 14. Even who joined this turn strikes, and
otherwise it could only guard.

With the starting deck and this one card, three shuffles each at the full strength of the fight (played by a program; a usual turn takes 11):

| | Mother Holdfast (Act 2, 160 health) | The boss of Act 1 (70 health) |
|---|---|---|
| With Sixgill Shark in its place | won 1 of 3; best turns 31, 42, 56; seven or eight turns | won 2 of 3 |
| **With Stargazer** | **won 3 of 3; best turns 104, 113, 99; four or five turns** | won 3 of 3 |
| Health it cost | 63, 51, 41 of 80 | 72, 47, 37 |

**In whole runs** (50, by two players): laid out by the end of Act 1 / 2 / 3 in 10 / 24 / 26 of 100, taken 7 of 13 times. With it in the deck one turn takes half of what the hunter has in 68 of 100 fights of Act 2 (28 without it) and in 52 of Act 3 (36), and the fight costs 4 health more. **Given to every run from the start it wins no more:** 0 of 32 by the plainer player, who wins 2 of 32 without it, and 0.3 fights further (±1.1). It makes a turn and no run.

## 3. Automatic takes

| Card or thing | Gives | Price | Taken |
|---|---|---|---|
| **Sperm Whale** (rare) | a strike nothing blocks, as it joins | seven mana, or one and six food | 19 of 19 |
| **Coelacanth** (uncommon) | one joins free, from anywhere, for every four of yours that sink | mana | 28 of 32 |
| Enough for All (rare) | each eats all the food, as if the others had not | mana | 14 of 15 |
| Silky's Tooth, Long Whisker (from bosses) | each guard bites for 2; the dearest card costs 2 less each turn | none | 17 of 17, 19 of 19 |

None of the cards is for nothing: each wants a floor to work on. What gives mana or cards back is passed: Comb Jelly 0 of 15, King Tide 1 of 25, No Vacancy 1 of 16, Light Up 0 of 25, Everything She Knows 0 of 7. A card kept at home costs nothing here, so whoever takes everything and brings what the hunter asks for has an answer to all of them;
our players never do that. A person will, and there the numbers say nothing.

## 4. The stop at 99 cards, and turns without end

None in 176,000 small decks over eight rolls. The longest turn of 50 runs had 7 cards. **It can go.**

## One thing to try

**Let other cards pay for a strike that is let through.** Three or four, common and uncommon, in the other colours, each with its own reason: draw a card for it, drop food for it, the next one is halved, the one who waits nearest strikes back. Then what Stargazer does has places that several cards can fill, one can begin with it in Act 1, and Stargazer stays
the rare one that makes it a great turn. Its price needs no change, and nothing has to be curbed: it is health, every time.

Afterwards count it: `pnpm yard count tricks --game pelagic --trick "stargazer|..., ..."`: who goes for it should have two of them together by the end of Act 1 in about one run of ten.

## How it was counted

Whose numbers: our strongest player for Pelagic (4 of 18 won here; 24 of 40 when it was last measured, on 26 December), and a plainer one (2 of 32) where 50 runs are named. A run of the strongest takes a quarter of an hour, so there are few. The search for tricks by thousands of decks does not suit this game, for a deck without the right mana does
nothing; Stargazer was found in the greatest turns of whole runs. Build: trunk e3e55f6dc6, 27 December.
