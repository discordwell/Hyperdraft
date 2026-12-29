# Cats

Two houses, forty cats, ten rounds. You lead a cat to a place in the room, the other side answers with a cat, and whoever wins takes both home. The house worth more at the end wins. A match takes three or four minutes.

Rules: `src/engine/cat_house.py`. Cats, heads and decks: `src/cards/cats/house.py`. Port and bots: `src/ai/cat_house/`, on the ladder as `src/ai/cats/registry.py`. Table: `src/table/games/cats.py`.

## The three places

Each house has all three. A cat you win lies on your side of the place that was at stake, and stays there.

| Place | What it gives |
|---|---|
| **Couch** | Every cat on it makes all your cats 1 better. No points. |
| **Sunbeam** | 2 points a cat. Always. |
| **Bowl** | 3 points a cat, for up to 4 cats. With one more, everybody there is sick, and each costs you 1 point until there are few enough again. |

## A round

1. **One side leads**: a cat, and the place it is played for.
2. **The other answers** with a cat.
3. **The bigger number wins.** A tie goes to the lead. The winner takes both cats home to that place.

Then the other side leads. So a turn is always: answer their cat, then lead one of yours. (The Prima Donna and Greg can change who leads. When both would, she does.)

You start with six cats and get five more after round 5. You play one a round, so one of the eleven stays in your hand, and the last cat before the new ones come is still a choice between two.

A cat's number is what is printed on it, plus 1 for each cat on your couch, plus what its breed, its power and the last trick's gift add. The number on the screen is always the whole of it.

Winning is not always good. A trick for the bowl that you cannot help winning makes you sick, and the better your couch, the harder it is to lose on purpose.

## The four breeds

| Breed | Always |
|---|---|
| **Sleek** | 2 better when it leads. |
| **Fluffy** | Too heavy to take: when it loses, it lies down in its owner's house, at the place at stake. |
| **Scrappy** | When it leads, the **smaller** number wins. |
| **Sneaky** | Leads under a blanket. The other side sees the place and not the cat, until it has answered. |

## The cats

Every cat has one power that no other cat has: how it fights, where it lies down, what it does there, or what it does to the house it lands in. A cat works for the house it lies in, whoever played it. So a good one can be stolen, and a bad one (the Yowling Stranger, Hairball, Eclipse) is best lost to the other side.

Where a power says "you may" or "take one", the winner chooses.

## The six houses

A deck is fourteen different cats and a head, whose rule holds all match.

| House | Its head | What it wants |
|---|---|---|
| **Couch Empire** | Karen the Dignified Calico: Each cat on your couch makes the others 2 better, not 1. | Get cats onto your couch first. Each one there adds 2 to the number of your other cats, so you win more rounds. |
| **Naptime Tyrants** | Sir Reginald Loafington: Nothing goes wrong in the sunbeam: your cats lie down in yours even when they lose. | Fill the sunbeam: 2 points for each cat, and there your cats come home even when they lose. |
| **Snack Rush** | Princess Mayhem the Third: Your bowl holds 7. | Win rounds for the bowl. It gives the most points, and yours feeds 7 cats before they get sick. |
| **Shadow Cats** | Gary the One-Eyed Tabby: You always see their hand. | You see their hand, so you know which rounds you can win. Your cats steal, hide and come back. |
| **Greg's Diary** | Greg: After you lose a round you lead the next, and that cat is 2 better. | Lose a round with a cat that is good at losing. In the next one you play first, and your number is 2 higher. |
| **Naptime Denial** | The 3 a.m. Zoomies: Nobody naps: their sunbeam is worth 1 less a cat. | Spoil their house: the sunbeam gives them 1 point a cat, and an overfull bowl costs them points. |

## What the board must show

- The room, with both houses' cats lying where they lie, each known by sight; how many cats each place counts, and what each place is worth now.
- For each side: the score, how much better its cats are (the couch), how many cats its bowl holds and how close it is, whether it is sick. What the places do not count (a cat's own points) stands on a plate of its own beside the score, so that the numbers add up. Hovering over a score says where it comes from.
- The cat that leads, the place it leads for, its number, and whether the bigger or the smaller number wins, and that a tie goes to the lead. A blanket when it leads unseen.
- On each cat in your hand while you answer: its number now, and whether it wins. While you lead: its number, which changes with the place you hold it over.
- Over a place, before you let go: what goes where and what both scores become (`preview`). Green is good for you and red is bad for you, whichever side's number it is, before the move and after it.
- **What nobody can know yet is shown as a range and never as a fact.** While you hold a cat to lead, or an answer to a blanket: the faces of every cat it may meet, with their numbers, the ones that beat it in front (`bets` on the board, `src/ai/cat_house/bets.py`); and at each score a ticket with the least and the most that house gets: torn in two, your win on the left and theirs on the right, where it hangs on who wins; one half where the other brings it nothing, and whole where both come to the same. Where one or two cats of theirs alone bring the worst end of a lead, their faces hang on that ticket (`worst` in `answered`): a cat that beats all of them can still bring nothing in the sunbeam, because of Eclipse. A preview is certain only where every deal that is still possible agrees (`deals()` in the engine).
- The head of each house with its rule, and a gift waiting for the next cat ("3 better").
- Their hand, as far as you see it (always, with Gary at the head). Hovering over the ears behind the hedge names the cats still to come.
- At the end, the ten rounds side by side: how far each went your way or theirs, and the one that turned the match.
- Whose lead it is, the round out of ten, and that five more cats come after the fifth.

## The round that cost a lost match

"Round 7 cost you the most" on the last page, and that round played again ([TABLE.md](TABLE.md)). Counted on 29 December 2026 with the rules of 21ca4cd89e (before Regular and Hard were each made a step weaker), 182 fresh lost matches of all six houses (Regular against Hard, one round in four played badly), against 160 whole matches a round that the measure had not seen. The bounds are Nine Fires', nothing was chosen on these matches.

| | A round is named | The dearest itself | It, or one within 5 wins of 100 | Worth nothing |
|---|---|---|---|---|
| **What the page names** | 40 (22 of 100) | 38 (83 to 99 of 100) | 39 (87 to 100) | 0 |
| The measure alone | 118 (65) | 107 (84 to 95) | 112 (89 to 98) | 3 |

By house, named of played, and it or one within 5: Couch Empire 3 of 22, 3. Greg's Diary 5 of 29, 5. Naptime Denial 7 of 32, 7. Naptime Tyrants 11 of 30, 10. Shadow Cats 6 of 31, 6. Snack Rush 8 of 38, 8. Too few a house to say more than that none falls out. It takes 15 s of a core on a full machine.

- **"Better" has to end the round better in something one sees** (`seen_better` in `src/table/games/cats.py`): the score, or how much better the couch makes one's cats, each against theirs. The same or worse is silence. A new player saw 17 to 16 both ways, with another cat gone, and could not tell what was better about it; and whoever sees the score come out lower takes the page to be wrong. That silences 58 of the 118.
- **Where the better cat would really have come to no more** against the hand they held, nothing is named either (`looks_better`): 20 of the 118.
- **Each move is a choice of its own here** (`rounds`): an answer and the cat one leads next are no line. **The round is played to its end** by Regular on both sides, their cat and who takes both: one cat put down teaches nothing.

## For whoever builds on

- **How strong the two levels are (29 December 2026).** Asked of newcomers (Sonnet without a memory, all six decks, both seats, the same deals for both versions; the school, branch `cards/school`). Meant are about 67 and 33, a wish and no law (decided by the coordinator).

  | Won by newcomers, of 100 | At its best | As it is served |
  |---|---|---|
  | Regular (240 matches) | 52 ±6 | 59 ±6 |
  | Hard (239 and 240) | 20 ±5 | 26 ±6 |
  | Behind at the end against Hard, the median | 8 points | 5 points |
  | Lost to Hard by 10 points and more, of the matches that points decided | 44 | 27 |

  By share alone neither step is beyond chance (+7 ±8 and +6 ±7); against its old self each level wins 37 of 100 (1,108 matches of Regular, 156 of Hard). The first 120 deals of Regular had said +10 and the next 120 said +4; one more step of about the same size is what is missing there. Deck by deck on Regular, of 40, now and before: Naptime Denial 27 and 22, Shadow Cats 27 and 26, Snack Rush 23 and 16, Naptime Tyrants 22 and 18, Greg's Diary 22 and 22, Couch Empire 20 and 20. On Hard, of 40, now and before: Greg's Diary 16 and 5, Naptime Denial 12 and 6, Shadow Cats 11 and 11, Snack Rush 8 and 5, Naptime Tyrants 7 and 4, Couch Empire 7 and 16. Against the Shadow Cats newcomers win 9 of 40 now, not 3.
- **What makes them weaker is one line, `LEVELS` in `src/ai/cat_house/bot.py`:** Regular takes a cat it holds to be up to 6 points worse than its best, the nearer the more often; Hard looks 2,500 times and gives up at most 4 of 100 of its chance. Neither does so in the last round or where a won cat goes. Regular therefore wins with a bigger cat than it needs in 150 of 469 of the rounds it answers and wins (56 of 373 before), and the wiki says so.
- **What is measured by Regular is measured by one that never slips** (`yardstick` in `src/table/games/cats.py`): "Round 7 cost you the most" and the answers a visiting AI is told to expect. It moves as the old Regular did in 889 of 889 positions, so the counts above hold.
- **Counted in whole matches (28 December 2026, before the lists of today, [count.md](count.md)):** Naptime Tyrants won 58 ±7 of 100 and Shadow Cats 40 ±7, no pairing was surely beyond 60 to 40. One round moves the scores by 15 points or more in 19 ±3 of 100 matches, but a lead of 20 before round 9 or 10 was never lost.
- **Hard still gets stronger with more looks, and Cats is not compiled** (`CORES` in `scripts/compile_cores.py`). With 10,000 looks it won 57 of 100 against 2,600, and a move takes .67 s. A quicker core would make it stronger, which more thinking did in none of the games where it was counted.
- **The judge was fitted on other lists than the ones served.** `python scripts/table/learn.py` makes `src/ai/cat_house/judge.json` anew in a few minutes (`play cats`, then `fit cats`); let the new one play the old one before it goes in.
- **The even table of the decks was counted before Hard had that judge:** 48 to 52 a deck, no pairing beyond 59 (6,404 matches). With it only 384 matches over all pairings are counted.
- **Who leads names the place, not who won the last trick.** When the winner picked it, the lead won 26 to 36 of 100 and the bowl never overflowed between good players; now the lead wins 60, and who only rushes the couch 1 to 4.
- **Fluffy cats have low numbers on purpose** (4.9, the others 5.4 to 6.3): to stay at home after a lost trick is worth a lot. Naptime Tyrants won 68 of 100 with it and 24 without.
- **The second click, "Lie down here", is meant.** Undo could take back only 33 of 140 such picks.
- **Shadow Cats are weak on Regular because of the bot, not of their list:** it looks one trick ahead and hardly uses the hand they see. Lists that were even on Regular gave Couch against Shadow 33 of 100 on Hard.
- **Six new players, 28 December 2026:** what they ran into and what became of it is in [hands/cats.md](hands/cats.md), what their twelve matches showed of the balance in [hands/cats.balance.md](hands/cats.balance.md). The largest thing there was Princess Mayhem the Fourth: her trade was the great round of eight of the twelve.
- **Princess Mayhem trades only where two of her own house lie** (`TradesPlaces.needs`, 29 December 2026). She was the one trick: drawn, she won her deck 9 ±2 more of 100 matches on Regular (6,803 matches; 6 to 12 in each of her four decks, no other cat of several decks above 3), and on Hard she made the great swings twice as often as the next cat. When she was led for 8 points or more, the other hand held a cat that beats her in 5 of 100 cases (125 on Hard), and 80 of 100 such trades were made from behind. Now both see a round before where she can strike (`trades_at` on the board), and one round won there is what it asks, for that brings two cats.
  Before and after, in 100 matches of a deck with her: trades that move the scores by 10 or more 16.4 ±3.1 and 10.3 ±2.8 on Hard (500 and 395 matches, 2,500 looks), 10.8 ±0.7 and 4.6 ±1.0 on Regular (6,803 and 1,325); the largest 42 and 45, 59 and 59. The two decks without her gain by it: Naptime Tyrants 47 ±7 and 57 ±9 on Hard, Couch Empire 48 ±7 and 56 ±8; Shadow Cats 54 ±8 and 44 ±9. On Regular the rule alone put four pairings beyond 60 to 40 (Tyrants over Shadow Cats 70 ±4, Couch over Shadow Cats 68, Couch over Greg 67, Denial over Shadow Cats 66; 8,404 matches), so the lists were changed the same day:
- **The lists since 29 December 2026:** Shadow Cats: Lord Tufts and Sergeant Snuggles for Two Dinners and The Penumbra Twin, since who sees their hand knows which round is lost and may as well be paid for it. Couch Empire: The Unobserved for Empress Pomf. Naptime Tyrants: Cinnamon Bun for Tabitha. Snack Rush: Biscuit for The Bedraggled Earl. A new cat stands where the old one stood in the list, so that the tutorial keeps its deal.

  | Of 100 matches won | Couch | Tyrants | Greg | Denial | Snack | Shadow | surely beyond 60 to 40 |
  |---|---|---|---|---|---|---|---|
  | Regular, before the rule (6,803) | 55 | 50 | 55 | 54 | 47 | 39 | none |
  | Regular, the rule alone (8,404) | 60 | 57 | 51 | 52 | 46 | 34 | four |
  | Regular, rule and lists (3,686, ±3) | 50 | 54 | 51 | 52 | 47 | 47 | none, widest 61 ±6 |
  | Hard, before (500, ±8) | 48 | 47 | 56 | 49 | 46 | 54 | none |
  | Hard, the rule alone (604, ±7) | 55 | 55 | 55 | 48 | 44 | 43 | none |
  | Hard, rule and lists (568, ±7) | 56 | 48 | 44 | 45 | 48 | 58 | none, widest 67 ±16 |

  Hard's 568 were played after the choice was made; by 1,476 of Regular's 3,686 the last of it was made. Hard had 2,500 looks a move, not the 10,000 of the table, and a pairing there has 38 matches: only a large fault would show.
- **A new player takes who leads for a reward or a punishment.** One lost a round on purpose in two matches because "the loser leads next", and another could not tell who would: it looks so until one side leads after a round it won, and Greg's rule makes it true for one house. So who leads next is said by name.
- **How a round is told (29 December 2026):** the number that is beaten is knocked off its collar at the contact; the cat that won takes the other by the scruff and leaps home with it (the rules lay the beaten one down first and the other right after it: `takenBy` in `beats.ts` tells both as one, and only where both go to one place in the winner's house); what each brings flies from it to the number of the house, which goes up point by point as it arrives; then the next round is rung in, and only then does their next cat come (`rests`). Who goes home by itself (Fluffy, Naptime Tyrants in the sun) has its ears back.
- **An answer goes beside their cat, and the ring there says so.** Let go over your own wall, where the head and the number of your house hang, it goes back to the hand; anywhere else it is played.
- **On a phone held sideways one leans in** (`low.ts`, `Leans.tsx`). There the height is short, and the desk's room at 39 % had digits of 8 pixels. While you lead, are asked something, or it is over, all six places stand there, with little grass and no empty wall (`whole`). As soon as a place is fought for, that one stands there alone, theirs beside yours, until everybody is at home; of the others the number is left (`near`, `away`). It was chosen from three drafts filmed on a table with a dozen cats: larger all the time; one place alone; the place wider within its row, which gained least, because rows are limited by their height. What a move makes of the score stands where the rule of the house hangs. The door keeps the desk's room: nobody plays in it.
- **The number on a cat is always its number now.** What is not in it is not written beside it: a grey "+2" was, on a Sleek cat that does not lead, and two players counted it or did not. What it is made of is told to who points at it.
- **The paper with the ten rounds shows what each was worth,** over the line on your side, under it on theirs, and 0 for one in which nobody gained; whose doing it was stands as a head before the line below. With a face over every round five players asked what the faces stood for. Its line names both cats that met.
- **Beside a blanket every face has its number and its place,** the biggest first, whatever you hold; how many of them your cat beats stands on the blanket itself. The faces of those that may answer a lead stay as the cat leaves the place, and say who they are to a mouse that rests on them. With the count over the faces, four or six of them were too small for a number on a phone, and they stood in a new order for every cat one pulled.
- **Where Princess Mayhem the Fourth could trade now, the two arrows of her own sign stand at the number of the place** (`trades_at`, both houses; yours once she is in your hand). Pointed at, they say whose she is, whether they surely have her, and what she would do there. Under her on the sill her signs come alight only when two or more of her house lay there before she won (`there` in `comesTrue`).
- **While you hold a cat to lead over no place, only your own three places say what they are worth;** what it may bring the other house stands at its number once the cat is over a place. With both there were seven spans on the table at once.
- **The lamp of a house burns while it leads,** all round long, and at the end in the house that has won. As a round begins (`leadScene`, on `board.turn`: whoever answers and then leads is asked twice in a row, and nothing said so) the lamp goes on, the head of that house rises on its shelf, the arrow comes from it into the garden and points at the other house, and its three places come alight one after another. When you are asked for an answer, the ring falls into its place beside their cat (`turnScene`).
- **The last round is told by a string of lights along the hedge** that goes on with its bell, struck twice.
- **The number of your sunbeam stands on the near edge of the light;** the cats in it lie far enough up (`beamTo`), and at the end, when they sit up, clear of the panel on a phone.
- **"Again" clears the room** (`again.ts`, with the cover of `door/cover.ts`): it gets light, everybody runs home, the heads leap back on their shelves with their plates at 0, and the page turns behind it. If no match comes they are all there again.
- **The end is painted** (`Portrait.tsx`), a win and a loss for each of the six heads: `frontend/src/table/games/cats/won/<head>.webp` (1440 by 960) and `lost/<head>.webp` (1200 by 800), 50 to 165 KB. Only the one that is needed is fetched, once the last move has come. **A win** comes down before everything, as large as the page is, stays for two seconds and goes to its nail on your wall; the words and the ways on come as it leaves. A press or Enter sends it there at once ("Again" has the focus, and nobody has seen it yet). Where cats sit on the back of the couch it hangs smaller, clear of their ears. **A loss** is one thing: the words and the score, under them the picture on the floor of the dark room, beside it the rounds and "Again", which is there at once. A press on either picture makes it large, and the next one sends it back. A head without a picture has the page without one.
- **No head stands over a round any more:** it lay on the number of its round. It stands before the line that tells of the round (`Story.tsx`), and a frame marks the round. One page names one round: as soon as it says "Round N cost you the most", the frame stands round N.
- **The list of what happened adds up:** every beat that moves a score says so (`scored`, `beats.ts`), also where the points came with a cat that lay down or was sent. It is held over whole matches (`recorded/cats-told.json`).
- **Whose head a round shows is asked both ways:** one player wanted the cat that did it, another the cat that won. It is the one that did it, and the line begins with its name, so that the two agree.
- **Why a forecast is not what one expects:** `python scripts/table/cats_bet.py MATCH CAT PLACE` prints what each answer they may have would bring, best for them first. The sign over a cat goes from the worst to the best of these; the words of the sign name the first that they are likely enough to hold, "you most likely get at least 3". (The sign began there once: "+3 ... 6" over a cat that one of nine beats, and a player missed the 0.)

- **On Hard the Shadow Cats win more than their share, and it is The Shadow Loaf** (29 December 2026, the lists of that day, 2,500 looks a move): 58 ±4 of 100 (503 matches; Naptime Denial 66, Snack Rush 63, Greg 56, Couch 52, Tyrants 51, each ±10). With Pillow Princess in her place they win 40 for 59 on the same 275 deals, 19 ±7 less, and less against all five. Who sees their hand knows when they must play 8 or better, and she wins nine rounds in ten. Taking her out goes too far: the deck needs a part of her, and nothing was changed.

**Tried, and did not work**

- Madam Inkblot in the Shadow Cats: on Hard they then beat Naptime Denial in 73 of 100 (three lists with her, 78, 87 and 72 matches), for she sends away for 4 points each what Denial gives them to do harm. Without her 55 ±12 for Denial. Loud Kevin beside her: 39 on Regular and 60 on Hard.
- In Couch Empire, on Hard: The Brigadier out, 38 ±9; Jealous Delilah for Empress Pomf 40 ±7; Midnight Pancake for her about 60, and 78 ±17 over Greg and over Snack Rush. All of them were even on Regular: a list has to be asked on both levels.
- A higher number for Princess Mayhem: with 5 or 6 for 4 she is worth as much as before on Regular (+12 ±5 and +10 ±5 of 100), for she is led where she wins anyway and is the better answer; on Hard 6 lowers her trades of 10 or more to 10.7 ±3.5, and nobody sees it coming. One cat of her own at the place in place of two: +7 ±5.
- Other ways to spend the same looks: play-outs mixed into the estimate 47.7 of 100, play-outs alone 49.8, more curiosity 47, less 52 (576 matches each).
- An exact search for sure wins at the end: in the last two rounds Hard already keeps 468 of 470.
- Evening the decks with a quick Hard, or by adding up single swaps: lists that were even at 600 looks had a pairing of 68 at 10,000. Two swaps can be worth more together than each alone.
- A sign that falls back to the number printed on a cat when nobody has told it one: it is taken for the truth and stays (The Shadow Loaf sat with her 1 beside three that had the couch counted). Only a number she has had is kept.
- Numbers of their open hand on the cats behind the hedge: they lay on those in the sunbeam in front. They are pinned to the leaves.
- Cats on your couch may be played again: who leads at half time then wins 73 of 100, as the rules are 64. One bowl for both houses: 70, and the Snack deck dies.
