# A player that chooses its cards by trial fights

From `yard/`, on any build the kit plays:

    node packages/sim/bin/play-build.ts --game delve --commit 2a30fb78f --player "strongest --bot t2 --max-steps 5000" --draft trials --seeds dev --runs 20 --out trials.jsonl

At each card reward the player fights the same fights with its deck as it stands and with each card offered, on the same shuffles, and takes the card that does best, or none. The rest of the run it plays as it did. `src/trial-draft.ts` holds it; its numbers are `TRIAL_DRAFT`.

- **It knows what a person knows.** The run on the screen, and which foes and cards the game has. What this seed still holds it never reads: a trial's foe comes from the pools, its shuffles and rolls from the trials' own seed.
- **The fights** are the hard ones and the bosses of this act and the next two, those first that the deck could win or lose. By a later act the deck holds some cards more, drawn from the game's own offers.
- **The score** is the health kept in a won fight, and the foes' health left standing, as a loss, in one that was not won.
- **How many:** two rounds at the least, then more while the trials' work stays under its share of the run's own fights. A card plainly behind drops out. Between cards the trials cannot tell apart, the player's own order decides.
- **Left out:** cards in a shop, cards given elsewhere than at a reward, and what to remove or upgrade. The player does those as before.

`players/strongest.json` holds the trials below, and the command goes by them (`src/strongest.ts`): on Hard, that player drafts by trials on every build of Delve! and of Last Train without being asked, and says so; a run then takes about four times the seconds. `--draft own` turns it off. It is laid on just the players it was measured on: one with another flag, with habits, told what cards are worth or going by a route chooses for itself, because nobody has played the two together. On Delve! plain `strongest`, which looks one turn ahead (`next-turn.ts`), is one of them since 2026-12-23.

## With the look one turn ahead (2026-12-23)

Both together are the strongest player there is of Delve!. Hard, the same sixty seeds for the two rows of a build, seeds no setting was chosen on (confirm 460 on and 520 on). In brackets the 95% interval, in 100.

| Won | the look and trials | one of them alone | only both, only the one |
| --- | --- | --- | --- |
| 1fd26270f, the look laid on it (d2778e9ff) | 45 of 60 (63 to 84) | trials alone 28 of 60 (35 to 59) | 19 and 2 (p 0.0002) |
| 8f1029360, live that night | 46 of 60 (65 to 86) | the look alone 33 of 60 (42 to 67) | 18 and 5 (p 0.011) |

A run takes 140 to 170 processor seconds, where trials alone took 39 and the look alone 73.

A batch with a `--limit` by the clock beside a heavier one on the same machine loses its runs to it: eight of these were given up after 45 minutes that needed four of their own.

## What it was worth (2026-12-22)

A hundred and fifty seeds that no setting was chosen on (confirm 400 on), Hard, the same seeds for every row of a game. The player is `strongest --bot t2 --max-steps 5000`, the strongest without its look ahead between fights; the full one was not tried. In brackets the 95% interval, in 100.

**Two of the three builds were changed before the test.** It was planned on the hosted builds of Last Train, Only Skating and Pelagic. Before any of its seeds was played, Delve! took Only Skating's place and a harder build of Pelagic the hosted one's (6ba2c6e96), because the own choice had won every one of the few runs tried on those two (5 of 5 and 6 of 6). So nothing is known of trials on a build the player already wins.

| Won | Delve! 2a30fb78f | Last Train 22f16ea82 | Pelagic a4530e9e2 | all |
| --- | --- | --- | --- | --- |
| by trials | 34 of 60 (44 to 68) | 34 of 60 (44 to 68) | 12 of 30 (25 to 58) | 80 of 150 |
| the player's own choice | 21 of 60 (24 to 48) | 10 of 60 (9 to 28) | 16 of 30 (36 to 70) | 47 of 150 |
| a card at random, always | 12 of 60 (12 to 32) | 20 of 60 (23 to 46) | 5 of 30 (7 to 34) | 37 of 150 |
| told (beside the test) | 17 of 60 (19 to 41) | 37 of 60 (49 to 73) | not played | |
| cards taken by trials, own | 435 of 654, 566 of 596 | 892 of 1161, 998 of 1016 | 419 of 577, 215 of 559 | |
| processor time by trials, own = 1 | 3.8 | 4.1 | 2.5 | |

**Delve!'s gain, best read over 120 seeds: 68 won by trials, 51 by the own choice**, 14 points of a hundred more (95% interval 5 to 24); 27 seeds were won only by trials, 10 only by the own choice (p 0.008). The table's sixty gave 34 against 21. A second sixty, played after the test on seeds no setting was chosen on either (dev 700 to 759), gave 34 against 30, which alone could be luck.

In the test, seed by seed, 48 were won only by trials and 15 only by the own choice (exact paired p below 0.0001). That is one game with a plain gain, one with a large one, and **one with none**: on Pelagic trials won 5 seeds that the own choice lost and lost 9 that it won, which thirty seeds cannot tell from no difference. There the player's own order passes three rewards in five by itself, and choosing at random does badly. On Last Train the own choice takes a card nearly every time, and won fewer runs than a card at random (only own 2 seeds, only random 12, p 0.01).

- **Told** is the same player told what each card is worth by the runs of `find-cards.ts`, a table made once for a build. It costs a run nothing, so try it first: on Last Train it did as well as trials. On Delve! its table held a pass better than nearly every card, and trials won twice as many.
- What a choice costs: 9 to 14 trial fights, 5 to 12 processor seconds on a busy machine, about two thirds of a run's time. A run by trials also goes on longer, because it is lost later.

## Which card is made better (`--draft raise`, 2026-12-25)

Cards by trials as above; where one card is made better, it is the one that reads best in the deck (`src/genre.ts`), without a fight. The player's own way makes start cards better first: of all it had made better by the end of Delve!'s Act 1, one in twenty was a card it had picked. By `raise` it is one in four.

Hard, Delve! 906d2c3db, `strongest --bot t2 --ahead 4,4,600`, the same seeds for both, each forty judged alone. In brackets the 95% interval of the difference, in 100.

| Won | `--draft raise` | `--draft trials` | only raise, only trials |
| --- | --- | --- | --- |
| confirm 0 to 39 | 15 of 40 | 9 of 40 (-1 to 31) | 9 and 3 (p 0.15) |
| confirm 40 to 79 | 12 of 40 | 8 of 40 (-4 to 24) | 6 and 2 (p 0.29) |

- **It leans to a gain that neither forty proves, so no player takes it up by itself.** All eighty together would pass (27 against 17, p 0.041), but the second forty were played because the first fell short, and it was the third way tried here: that p is too good.
- It wins 1.5 fights more a run (0.8 to 2.2), and loses 20 of 100 health a fight where trials alone lose 24. A run takes about a third longer, and goes further.
- On the Beast 93da6247f it shows nothing: 7 of 20 against 7.
- **Weighing every such question by fights** (`--draft weigh`: cards, cards made better, shops) won no more: Delve! 4 of 20 against 5, the Beast 9 of 20 against 7, for seven and two and a half times the seconds.

## A thin deck, and what the trials see of one card (2026-12-25)

**A thin deck by itself wins nothing, and most likely less.** The same player, only it takes and buys no card once its deck holds as many as it has at the end of Act 1 (`--turned "never take card: with 20 cards; never buy card: with 20 cards"`), or none at all. Hard, confirm 0 to 39, the same starts for both. In brackets the 95% interval of the difference, in 100.

| Won | thin | the player as it is | only thin, only as it is | fights won a run |
| --- | --- | --- | --- | --- |
| Harrow 7ccb60314, stops at 20 cards (as it is: 33 at the end) | 12 of 40 | 17 of 40 (-27 to 2) | 2 and 7 | -1.2, give or take 0.9 |
| Delve! 906d2c3db, stops at 16 (21) | 3 of 40 | 9 of 40 (-30 to 0) | 2 and 8 | -0.9, give or take 0.4 |
| Santa Claude 48f757843, no card at all (23) | 22 of 40 | 27 of 40 (-28 to 3) | 3 and 8 | -1.5, give or take 0.5 |

No game alone settles it; together it is 37 of 120 against 53 (7 only by the thin one, 23 only by the other, p 0.005). One more count leaned the other way: an older player of the same Santa Claude build, which did not yet leave its presents at the desks, won 5 of 20 with no card at all and its start cards put out, and 3 of the same twenty as it is. With that one in it is 42 of 140 against 56 (11 and 25, p 0.029). So no player leaves a card because a small deck is good in itself. (Give or take: one standard error.)

The sizes 20 and 16 were read off the player's own runs of these same starts, before a thin run was played. On starts nobody counted on (dev) its decks are as big when Act 2 begins: 20.6 cards in Harrow on both, 16.2 and 16.5 in Delve!. The player's own rows are older than the thin ones; eight of those runs, played again beside the thin ones, came out the same step for step.

**The thinnest deck, all its picked cards out, does worse in a hard fight too.** Decks as Act 2 begins, fought as they are and with cards out: the hard fights and bosses to come, from full health, on the same shuffles, by a better pilot (beam 4, 40 nodes). What a fight loses by it, in health bars:

| Out of the deck | all picked cards | one picked card | one start card | the junk Hard deals |
| --- | --- | --- | --- | --- |
| Delve! 906d2c3db, 12 decks, 6.4 picked | 0.26, give or take 0.07 | 0.043, 0.018 | 0.007, 0.006 | -0.021, 0.010 |
| the Beast 93da6247f, 11 decks, 7.4 picked | 0.30, 0.08 | 0.039, 0.021 | 0.007, 0.011 | -0.051, 0.019 |
| Santa Claude 48f757843, 15 decks of the older player, 5.1 picked | 0.052, 0.015 | not played | not played | it deals none |

Later in Santa Claude it is not told apart from nothing: 0.04, give or take 0.03, as Act 3 begins (11 decks), and a gain of 0.17, give or take 0.15, at Act 4 (7 decks).

**Putting out start cards at every chance shows no gain either, and does not make a much thinner deck.** Santa Claude 48f757843, the same forty starts, `--turned "always remove card:fix; always remove card:check"`: 29 of 40 won against 27 (4 only by it, 2 only by the player as it is, p 0.69, 95% interval -7 to 17). The player as it is puts out 2.3 start cards a run by itself, all of them Double-Checks; with the rule it was 3.0, nearly all Quick Fixes, and the deck ended 1.3 cards smaller. So this is as much a trade of attacks for block as a thinner deck. One run had no Quick Fix left and was cut off in a fight of 101 turns; it counts as not won.

**What one card is worth is little, and the trials hardly see it.** Twenty rewards of Santa Claude at which `--draft trials` took a card were asked again: each card as one copy in that very run as it stood at the last reward of the act, 72 fights by a better pilot (beam 4, 40 nodes) against the hard fights and bosses to come.

- A card is worth -0.01 of a health bar a fight over a pass on the mean; cards lie 0.05 apart. The best card of each reward was worth +0.025 (picked on one half of the fights and read on the other), what the trials took -0.01.
- The trials agree with that at r 0.23, and no better over 48 fresh rounds of theirs: more fights of the same kind do not help.
- **Three copies overrate some cards by far.** One that grows each time it is played read +0.75 over 48 rounds, one that costs nothing once the energy is gone +0.71; as one copy they were worth +0.01 and -0.01.
- **One copy alone does not mend it: what is missing is the run of later, and its deck is only a part of that.** By the act's last reward, where the truth is measured, a run had more than other cards: new relics at fourteen of the twenty rewards, and at ten of them four presents in the sack that were not there on the day. So one copy was tried by the same quick pilot in the run of the day, in the later one, and with parts of the later one laid on the day's, 144 rounds each:

  | One copy tried in | agrees with the truth at r (95% interval) |
  | --- | --- |
  | the run of the day | 0.22 (-0.21 to 0.69) |
  | the same, with the relics and the health of the act's end | 0.38 (-0.01 to 0.79) |
  | the same, with the deck of the act's end | 0.51 (0.24 to 0.75) |
  | the same, with the presents of the act's end | 0.67 (0.33 to 0.85) |
  | the run of the act's end, with the deck of the day | 0.61 (0.39 to 0.84) |
  | the run of the act's end | 0.69 (0.45 to 0.91) |

  Once the rest of the run is the later one, the later deck adds 0.08 (-0.02 to 0.18). Twenty rewards are too few to put the parts in order: the later deck alone gains 0.28 over the day (0.02 to 0.53), the presents alone 0.44 (-0.15 to 0.95). So this says little for or against a player that knows its later deck. (Until 2026-12-26 this page read it as a card's worth lying in the later deck; that had compared whole runs, and not decks.) With cards at random in the deck of the day it was 0.00 over 48 rounds.
- Leaving is one of four answers put in order by luck: a reward gets 7 rounds on the mean and in Act 3 fewer than 3, and one round moves by 0.38. Two in three rewards end in a card, though over all 456 offered three copies of a card read -0.05 against a pass.

One copy, in the deck the run is becoming, is what `--draft weigh` tries (above), and it won no more in whole runs.

## A deck chosen from a collection (`--draft deck`, 2026-12-23)

The same command with `--draft deck` lays `src/deck-trials.ts` on the player. It is for a game that keeps some of the cards a run owns out of its fights, and plays an ordinary deck too. What it does beyond the trials above:

- A pass is worth what it pays, in health and money, and a card is taken only where its deck beats the passed one twice, the second time on fresh rolls.
- A new card is tried two ways: in for the card the game puts out by itself, and in for the one the trials like least. The trials fight with three copies of it, so three cards are out in them; in the run itself it is one for one. The second and third worst are not tried one by one.
- Where no card is plainly worth its place, each is tried beside each card at home as well, for two that only work together.
- Between fights the deck is changed by one swap at a time.
- The best of many pairs or swaps is mostly luck, so one of these has to be plainly ahead, and then win again.
- At the reward of an act's boss the trials are with the next acts' foes: that boss does not come again. (Until 2026-12-23 it did, in every such reward on Delve! that was looked at. `--draft trials` still does it.)

Hard, the same player, seeds that no setting was chosen on (confirm 400 on):

| Won | Delve! 2a30fb78f | Last Train 22f16ea82 | Pelagic a4530e9e2 |
| --- | --- | --- | --- |
| `--draft deck` | 32 of 60 (41 to 65) | 39 of 60 (52 to 76) | 36 of 60 (47 to 71) |
| the player's own choice | 21 of 60 (24 to 48) | 10 of 60 (9 to 28) | 27 of 60 (33 to 58) |
| `--draft trials` | 34 of 60 (44 to 68) | 34 of 60 (44 to 68) | 12 of 30, where deck won 17 |
| no card ever | 4 of 60 (3 to 16) | 4 of 60 (3 to 16) | 4 of 30 (5 to 30) |
| cards taken by deck | 230 of 633 | 514 of 1150 | 420 of 1115 |

- **An ordinary deck: as good as trials and no better, so trials stay.** Together 71 of 120 against 68 (20 seeds only by deck, 17 only by trials). With the look one turn on, on Delve! d2778e9ff, trials won 45 of 60 and deck 39 (only trials 10, only deck 4, p 0.18). It takes half as many cards as trials do.
- **A deck from a collection: it leans to a gain that sixty seeds do not prove.** On Pelagic 18 seeds were won only by it and 9 only by the own choice: 15 points of a hundred more, 95% interval -2 to 32, p 0.12. So no player takes it up by itself.
- **With the look one turn on it shows no gain there, and costs three times as much.** On Pelagic 97090fa6a (confirm 0 to 29) the look alone won 25 of 30, and 19 of the same without it (8 only with the look, 2 only without, p 0.11). The look with this draft won 13 of 18 and the look alone 15 of the same (1 only with the draft, 3 only without, p 0.63). That pair was stopped at 18 of 30 because the machines were needed.
- **What it costs**, in processor seconds a run: 41 on Delve!, 412 on Last Train, 586 on Pelagic, where the own choice took 204. With the look 154 on Delve! and 2,800 on Pelagic, where the look alone took 1,000: the trials may take a share of the run's own work, and the look is most of that. A card reward takes about 3 on Delve!, 9 to 14 on Last Train and 15 on Pelagic, its stops between fights among them.
- **Two cards that work only together are looked for, but seldom.** A question about pairs is played until it is settled, 4 to 24 rounds. As it ships the player finds the pair in 11 of 12 starts of a made-up game, where it is worth a tenth to a fifth of a health bar a fight, and passes the card in 12 of 12 where its partner is not owned. (Before 2026-12-23 a question had two rounds, which cannot show a pair plainly ahead, and it found 0 of 12.) On Pelagic one question costs 90,000 to 250,000 search steps, and all of a run's own fights without the look about 320,000. The next question waits until all of them together have had no more than half the work of the fights, so a run without the look asks about once, early. With the look it has more work to spend; how often it asks then is not counted. In three runs made to ask at every reward, none of 21 questions in Acts 1 and 2 ended in a pair: whether that game has any worth finding is not known.
- **The table was played before the mends of 2026-12-23** to the pairs and to a boss's reward. On Delve!, whose deck has no pairs to ask about, all sixty were played again with them: 32 won, as before (6 only after, 6 only before, 95% interval -11 to 11 in 100). Last Train and Pelagic were not.
- **Swaps between fights win next to nothing there.** On seven stops of Acts 2 and 3 a deck chosen by 192 trial fights was worth as much as the one the game leaves by its own rule, that the card cast least goes home (0.00 of a health bar a hard fight, 95% interval -0.05 to 0.05).
