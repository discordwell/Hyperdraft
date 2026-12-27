# What somebody knows who has played ten games of this kind

**What this is for.** Part 1 is read once by a language model at the start of a run. Part 2 is the same for a program, as numbers it can work out. Part 3 is how often such a player should win and where he should fall. Part 4 says what was decided where the sources disagree. The tools, `look` and `weigh`, are described in SEARCH.md beside this. Written in December 2026 for test players of our own roguelike deckbuilders.

**Not proven yet**

- That Part 1 helps in a game the model has never seen. No source shows it for any such page, and we have not tried it yet.
- Any rule of 2.2 to 2.5 in whole runs. They are reckoned from sums and from other games.
- What the real runs mean. They come from one game. The table in 2.4 is a true trial, for luck deals the rewards; nobody has counted yet whether the same holds in our games. All other counts are links and no causes.
- The aim for Hard. It is a judgement and no count.

---

## Part 1. For a language model that plays

You have played ten games of this kind. This one is new to you. You know only what its pages have shown you.

You have two tools. **look** answers "what do my next turns look like if I play this?" **weigh** answers "what does this card, relic or removal do to my fights?" They know the odds and not the future. Write down your own choice before you ask. The answer names the one that is ahead, also when it is close. Take it, unless you can name a thing the tool cannot see. **weigh** starts every fight at full health and knows nothing of money, or of what pays outside fights.

### The first minutes

1. Read your starting deck. Find what limits a turn: energy, places, hands, or how many cards you may play. Do not waste that.
2. Find out what stays from one turn to the next: protection, unplayed cards, things on the table, harm done to a foe.
3. Find out when health comes back, and how much. Health that will be given back anyway is yours to spend.
4. Look at the whole map and at who waits at the end of the act.
5. After each of the first three fights, write down its turns, its cost in health, and what you could not do.

### Choosing a card

For each card, and for "none", write two short answers. What does it change in the next hard fight? What does it change at the boss?

Two kinds of card look weaker than they are, for other cards do their work. Reckon them out first:

- **It draws cards or looks ahead in the deck.** It does what the cards do that it brings, as far as you can still pay for them. If it does something else besides, it is as good as any other card at any time. If it only draws, leave it among your first three cards. After that it is an ordinary card, and from the second act on a better one.
- **It makes other cards stronger.** Count the cards in your deck that it lifts. If you picked two or more of them, take it before an ordinary card, in the first act too. With one, or with start cards only, it is an ordinary card. With none, leave it.

1. Strike out each card that changes neither. If all are struck out, take none.
2. If one choice makes you clearly likelier to live through the next fights, take it. If they are alike there, the boss decides.
3. A card that stays and works every turn, and needs no other card, is good from the first act on. What loses early is waiting for a partner.
4. The deck you are building only breaks a tie. A plan begins when you own a card that pays for something. Say it in one sentence, with what is still missing. Change it when better pieces come.
5. If what a card makes stays, one that makes it and one that pays for it are a beginning. If nothing stays, both must lie in one hand, and you need several of each.

A new card is drawn in place of an average one of yours. So the better your deck, the fewer offers are worth taking. There is no right deck size.

Call **weigh** whenever two choices are close, and always let "none" be one of them. A card that was hardly ever played was not tested.

### What works without being drawn

Some things work in every fight and take no card's place. Before you choose one, count how often it would have worked in your last three fights. Take the one that helps most against the boss, or that feeds the card you play most. One with a drawback is good if your deck hardly ever does what it forbids. Afterwards read your whole deck again: which cards are better now?

What is given now and works in every fight from then on is worth most when it is given early. If you can have it in return for a thing that would help you in one fight only, give that thing away, from the first act on. Keep it only where you would not live through the fight without it.

### The way ahead

Look first what a hard fight pays here that a plain one does not. If it is only more of the same, do not seek it. Otherwise look for one or two in the first act, after a few easy ones and with more than half your health. Turn away below a third. Choose a road that lets you turn off.

If your deck would lose to the boss as it is, the safe road is a slow loss. Then take the risk that could change that.

### Shops and resting places

1. Rest or improve a card? How likely are you to die before health comes back if you rest, and if you improve? Rest only if it saves at least 10 lives in 100. If you cannot tell, rest below a third of full health and improve above it. You will want to rest more often than is right.
2. Improve a card you picked and play in every fight, best where the improvement counts more than once: on several foes, several hits, every turn, or through other cards. Plain start cards come last.
3. Buy what changes your next hard fight or the boss most for its price. Taking out a weak card is one of the things to buy, once there are good ones to draw instead. Keep enough protection.
4. After the last shop, money is worth nothing.

### Before a boss

Read all the page says about it. Count the turns you need to win and the turns you would last. If you need more than you last, spend what you have on closing that gap. Use things that work only once in hard fights first, and keep one for the boss.

### A turn

1. Can I win now? Look for that first.
2. Can they kill me this turn or next? Then that comes before all else.
3. Price every play in health. Protection saves only what would have got through this turn. Removing a foe saves its blow on every turn it would still have stood. So does damage that ends the fight a turn sooner. Do what saves more over the whole fight. Slow down only if your next turns are really stronger than this one, and save more than you give up now.
4. Write down what your health will be when your next turn starts. If you were wrong, read the foe again.
5. First write your best ordinary turn: use what you have, remove who can be removed, stop the rest. Then change one thing at a time: one foe less, one blow more stopped, one card kept, one card that draws played first. Ask **look** about all of these. If the best one starts with a draw, play only that card, look at your hand, and ask again, until there is nothing left to draw or to pay for. If the fight may kill you, choose the smallest chance of dying.
6. Do this every turn against bosses and hard foes. In easy fights, only when unsure.

### Mistakes that cost most

- Missing a win you had in hand.
- Forgetting the order. Where cards work in a line, what feeds comes before what counts. Draw before you decide.
- Forgetting the ground. Where places matter, one step can save more than a card.
- Building up in a fight that ends before it pays.
- Ending a turn with a draw unplayed that you could pay for, and energy left for what it might bring.

---

## Part 2. For a program

A program of this kind reads from the cards' own words what each one makes and wants, keeps a deck in mind, and passes cards that do not help it.

**How sure:** *sure* = counted or exact. *Fair* = several good sources, or one count from another game. *Guess* = a place to begin; try half and double.

### 2.1 What he may know

| May use | May not use |
|---|---|
| The page: his deck, the offers, the shown moves, the forecast, the map, the named boss | What a card was worth in counted runs of this game |
| All card words the page or its wiki shows | Combinations found by our tools |
| Foes met in this run or an earlier one of his | Moves of a foe he has not met, a boss's too, unless the page tells them |
| Odds of his own draw pile | The order of the pile, the coming offers |

### 2.2 What the deck lacks

Play the deck with the quick player against the worst hard fight in reach and against the boss, both sides striking. **Judge by the chance to win.** Set the foe's health so that today's deck wins about half the time, or no card can show a gain.

**To find the hole,** play the same deals twice more: once with the foe's blows a quarter weaker, once with its health a quarter lower. What helps more is what the deck lacks, protection or damage. *Guess, not tried.*

Health paid at a boss is no sign of a weak deck: of real players who beat one, 50 to 57 of 100 had paid more than 30% of theirs.

| Smaller holes | Measure | Short when | How sure |
|---|---|---|---|
| Alone against many | Damage on three foes, divided by damage on one | Below 1.5 from Act 2 on | Guess |
| Does not grow | Output a turn on turns 7 and 8, divided by turns 2 and 3 | Below 1.3 from the middle of Act 2 | Guess |
| Short of cards | Share of turns that end with energy left and nothing to play | Above 15% | Guess |
| Short of energy | Share of turns that end with a good card he could not pay for | Above 33% | Guess |
| Cannot find it | Chance to hold one of the cards that do a needed job by turn 3 | Below 60% | Exact sum, limit a guess |

**Foes he has not met yet** he reckons from those he has. A boss has about 3 times the health of a plain fight of its act. A plain fight of Act 2 has about 1.9 times that of Act 1; Act 3 has 1.15 times that of Act 2. These are the numbers our games start from. *Fair.*

Never use average damage per card as the strength of a deck. In a small model of ours it said nothing about winning a long fight, while damage by turn 6 did.

### 2.3 How whole a plan is, and what completes it

A card **makes** a thing or **wants** it. **Ask first what stays:** nothing, the wanting card, or what was made, such as poison on a foe, strength, a shell, a wreck on the table. Which of the two stays hardly matters. Whether one does matters most.

Chance that the two have met by turn 4, 5 cards a turn, no extra draw, paying left out. First number: nothing stays. Second: one of the two stays.

| Want + make | 15 cards | 20 cards | 25 cards | 30 cards |
|---|---|---|---|---|
| 1 + 1 | 0.35 / 0.77 | 0.21 / 0.60 | 0.13 / 0.38 | 0.09 / 0.26 |
| 1 + 3 | 0.75 / 0.92 | 0.54 / 0.85 | 0.35 / 0.63 | 0.24 / 0.48 |
| 2 + 2 | 0.82 / 0.96 | 0.63 / 0.89 | 0.43 / 0.75 | 0.31 / 0.60 |
| 2 + 4 | 0.95 / 0.99 | 0.85 / 0.96 | 0.68 / 0.87 | 0.52 / 0.76 |
| 3 + 5 | 0.99 / 1.00 | 0.96 / 0.99 | 0.86 / 0.96 | 0.73 / 0.90 |

- **Count up to the turn when the fight is decided:** plain 3, hard 4, boss 6. By turn 6 in 20 cards, 1 + 1 stand at 0.29 and 0.80. Whoever counts one hand by turn 3 and nothing that stays calls whole decks pieces.
- **A meeting is no payout.** Measure the pay: damage or protection by that turn with the pair, against the same deck with two average cards in their places. It is a plan when the pair does better.
- **What completes it** is whichever side raises the chance more. In 20 cards with nothing staying, 1 + 3 gains 0.19 from a second card that wants and 0.06 from a fourth that makes. If one of the two stays, 0.07 and nothing. A card that draws two helps every plan at once: 1 + 3 goes from 0.54 to 0.61 with one of them, 2 + 2 from 0.63 to 0.71.

**Will the missing piece come?** Chance that offers of three show at least one of *n* fitting cards, pool of 75, all equally likely:

| Fitting cards | 3 offers | 5 | 8 | 12 |
|---|---|---|---|---|
| 1 | 0.11 | 0.18 | 0.28 | 0.38 |
| 3 | 0.31 | 0.46 | 0.62 | 0.77 |
| 8 | 0.64 | 0.82 | 0.93 | 0.98 |

Count from the pool the wiki shows, by rarity, where it is shown. Push a plan when this is 0.6 or more for its missing side before the next boss; else keep it as a hope only.

**A plan begins** when he owns a card that pays for something, not at a count of cards or rewards. It changes when another promises 1.5 times as much (*guess*).

**How hard to push.** A card off the plan keeps **0.5** of its worth to begin with. In two strong programs hard pushes cost 6 to 13 wins of 100 and a mild one cost nothing. In 200 first runs of a game of ours 0.5, 0.85 and 1 came equally far, but there cards matter less than elsewhere. Try the three before any fight is retuned on what this player says. Where a card is tried in fights, the plan only breaks ties. **A card that lifts two or more cards he picked is never off the plan,** nor is one that draws.

### 2.4 What a card is worth

**With time (the better way):** play the same shuffles and foe rolls with each card and with none, against the next plain fight, the worst hard fight in reach and the act's boss. From Act 2 on, add a boss with half as much health again.

- **Worth of a choice = chance to be alive at the next healing x chance to beat the act's boss from there.** Take the largest. If the near fights are as safe with either, the boss decides by itself. No gate stands before it: in real runs a stretch between two healings kills 10 or 11 of 100, so a gate at 5% would never open.
- **Count his own guess as ten trial fights,** in the same unit: (fights x measured gain + 10 x guessed gain) / (fights + 10). Take the highest. Play more fights only while two are level. In a sum with four options this gave away 0.007 of a health bar; keeping his own choice until the other is ahead by two errors gave away 0.022. Two errors are for what we claim in a report. *Fair; 5 to 20 came out of the sum.*
- If the card was drawn often and seldom played, answer "not tested".

**Without time:** worth = strength alone + (chance that it meets its partner) x (what the partner adds) - what a place costs.

- Strength alone: printed effect against cards of its rarity. For two kinds that is too little, for they work through other cards:
  - **It draws *n*:** *n* x what the average card of this deck does, for as many as he can still pay for. So its worth rises with the deck. *Fair.*
  - **It lifts others:** gain at each use x uses a turn of all the cards it lifts, start cards too x turns it works. If it stays, it has worked 3, 2.5 and 2 turns by the end of turn 4 in 15, 20 and 25 cards, and 5, 4.5 and 4 by the end of turn 6. A plain card has been drawn 1.3, 1 and 0.8 times by then, and 2, 1.5 and 1.2. *Exact.*
- Partner not owned yet: multiply by the chance from the second table of 2.3.
- A place costs what the average card of the deck does when drawn, for the new card takes its draw. In 200 first runs of a game of ours this won 7.7 fights a run against 6.8 with a fixed price.

**What a kind of card did in a real game of this kind.** Counted on 361,000 runs and 2.1 million rewards of Act 1. Luck deals the rewards, so this is a true trial and no link: runs that were shown such a card against runs in the same state that were not. The numbers are runs of 100, give or take 1: what taking it did, against what they would have taken otherwise, with the same rarities laid out.

| Taken in Act 1 | Through Act 1 | Through Act 2 | Won | People took it, of 100 shown |
|---|---|---|---|---|
| Lifts others (it *wants* them, 2.3), none of them picked yet | -7 | -4 | -2 | 22 |
| Lifts others, one picked | 0 | +1 | +1 | 44 |
| Lifts others, two or more picked | +3 | +4 | +3 | 60 |
| Lifts start cards | +1 | 0 | 0 | 43 |
| Works every turn, lifts nothing | +3 | +2 | +2 | 49 |
| Draws and does something else | 0 | +1 | +1 | 29 |
| Only draws, first three rewards | -4 | -1 | 0 | 33 |
| Only draws, later | -1 | 0 | +1 | 36 |

Taken in Act 2, one that lifts two or more won 2 or 3 more, and one that only draws 2 more, also as the third of its sort. Each kind was sorted by the words of its cards before it was counted. Any game's own runs can be counted this way: for a margin of 4 a kind must have been shown 1,500 to 7,000 times.

| | Rule | Start with | How sure |
|---|---|---|---|
| **By its kind,** where the sum above cannot be made | x 0.5: lifts others with none picked; only draws, among his first three cards. x 1.5: lifts two or more he picked; works every turn by itself. All else x 1 | 0.5, 1.5 | Order sure in one game, numbers a guess |
| **Take none** | No card changes the next hard fight or the boss | | Fair |
| **Third for one job** | Each further card for a job already covered counts less. Not so for cards that draw | x 0.7 each | Guess; draw counted |
| **Check, not a goal** | Share of offers passed | Act 1 about 20%, Act 2 30 to 40%, Act 3 40 to 50% | Fair |

In real runs people at the hardest setting passed 21, 39 and 53 of 100 in the three acts, people new to a sequel 23 of all, and strong programs only 4 to 12 and then 12 to 30.

Do not reward a small deck. Of 7,762 real runs that got through Act 1, those that passed 0, 20, 40 and 60% of its cards won 38, 40, 43 and 38 of 100.

### 2.5 When health is to be spent

The product of 2.4 prices health by itself. Without trials:

| Choice | Rule | Start with | How sure |
|---|---|---|---|
| **Price** | A point of health costs only the share that the next boss's fall does not give back | 10% where it gives 90% | Fair |
| **Hard fight** | Go if the extra chance to die, against the other road, is below 1 - *W* / *W'*. *W* is his chance to win the run, *W'* the same with the prize | *W'* = 1.2 x *W*, which gives 17% on both settings. No cap | Sum exact, 1.2 a guess |
| **Hard fight, no simulation** | Three plain fights done, health above half; never below 35% | 50%, 35% | Fair. Real deaths there: 46 of 100 below a fifth of full health, 15 at 30 to 40%, 7 at 50 to 60% |
| **Rest** | Only if it saves at least 10 lives in 100 before the next healing | Without simulation: below 35% | Guess. A cut at 35% rests at 24 of 100 stops; players who win most rest at 23, all players at 43 |
| **Improve** | Try each improvement as in 2.4: today's deck against the same deck with this card improved. Without trials: gain at each use x foes, hits or cards it reaches x times drawn by turn 6. Half of that for a plain start card, for he will want it out | x 0.5, a guess | Fair. In Act 1 real people put 86 of 100 on a picked card, 13 on the special start card, 1 on a strike or defend. A picked card in place of a start card went with at most 2 more runs of 100 through Act 2, a link, so spend few fights on it |
| **Things used once** | At hard fights first; keep one for the boss | | Fair. Real winners used 56 of 100 first-act potions in hard fights and 30 at the boss |

How much a prize helps is not known. In one count each hard fight of Act 1 went with 1.38 times the odds to get through Act 2. But of runs with the same five relics after Act 1, those with 1, 2 and 3 hard fights won 25, 34 and 43 of 100. So the count mostly shows who was strong already.

**Things that work without being drawn:** weigh them like cards. Which one he takes matters, not how many he owns: real runs with two hard fights and 5, 6, 7 or 8 relics all won 34 to 37 of 100.

### 2.6 Shops

- Rank everything by gain for its price: cards, relics, taking a card out. One list, same trials. *Fair.*
- Buy while the next hard fight or boss is not safe. If all is safe, keep money only for a shop still on the road. At the last one money counts 0.
- Take out the card whose absence gains most. Not the last of its job.

### 2.7 A turn

1. **Kill first.** A small search of damage alone. Then: can the shown blows kill him?
2. **List where the turn can end,** not every order. Merge equal positions.
3. **Look at the ends that differ** (SEARCH.md 2): 8 deals, 32 where somebody may die. Always among them: the best line that draws, played on to its last draw, the one that keeps most health, the one that hurts the foes most.
   **After each draw search the rest of the turn as widely as at its start,** and take the plain mean over the deals. A narrow search after the first draw, or a margin taken off for luck, hides every long chain: a draw that is truly 2 better than a sure line, with a spread of 6, is taken 39 times in 100 with 3 deals less one error, 83 with 8 plain deals and 91 with 16. All lines get the same deals, or the luckiest wins. Test: hands that win only after 1, 2, 4 and 6 draws in a row.
4. **At hard foes and bosses add four whole plans of three turns:** all attack, all protect, one foe first, build up then strike. *Fair.*
5. **Order of worth:** alive, then won, then health and things kept. A death counts as two full bars of health. In the very last fight only winning counts.
6. **Slips:** he overlooks one thing in one turn of five, as now. Turn this until he loses 15 to 25% more health than the strongest in the same fights and takes as many turns. That is the gap between ordinary and better people. *Fair.* Set it anew once he has the tools.

### 2.8 Where a rule fails

| Rule | Fails where | There instead |
|---|---|---|
| Use up your energy | There is no energy, but noise, room on the table, hands, or two kinds of strength | Count what limits a turn there |
| | Ending on an exact number pays | Look ahead with it kept and with it spent |
| Do not pay early turns for later ones | What you can spend grows by what you lay each turn | Laying it is the plan. Count from the turn it can pay |
| What you do not play is gone; two cards must meet in one hand | The hand is kept, or cards stay on the table | Use the second numbers of the first table |
| Protecting is waste when nobody strikes | Protection stays, or counts double next turn | Price what is left next turn |
| Every order that ends alike is the same | Cards work from front to back, or a card played again is weaker | Order is part of the position |
| Taking a card costs a draw | The deck is packed anew between fights, or passing pays | Worth = mean gain over coming foes after packing anew for each. Passing has its own price |
| Remove one foe first | When one goes, the next comes in | Remove two together, or the one who hurts most |
| Foes have a list of moves | The foe plays a deck of his own | Deal his hand from his known deck |
| Look only at cards | There is a board with places | Every move and place goes into the search |
| Health before a boss is money | The boss's fall gives back only a part, or nothing | The price follows the share. At half, a point costs 0.5 |
| Rest and improve are one choice at one stop | Both cost days or hours | Price the day or the hour first |
| Three acts, a boss each | There are floors, or one more fight at the end | Read "act" as the next thirds of the climb |
| Look for hard fights | A hard fight pays only more of the same. In one game of ours a bold road gained nothing, in another it did | Let 2.5 decide, not a fixed count |

---

## Part 3. The aims

**From real first runs.** 95 people were followed from their first run of a sequel whose genre they knew. In runs 2 to 5 they won 17 of 100 on the lowest setting (15 to 24 over runs 2 to 10). The very first run is left out, for that game helps in it. 43 of 100 ended in Act 1, 31 in Act 2, 9 in Act 3. People new to the genre won about 7, in an older game. 34 people were seen on both ends of the scale: they won 29 of 100 on the two lowest settings and 15 on the hardest, and had practised in between.

| Of 100 first runs | Won | End in Act 1 | Act 2 | Act 3 |
|---|---|---|---|---|
| **Regular** | **30** (25 to 45) | below 40 | | |
| **Hard** | **4** (2 to 8) | 37 (30 to 40) | 40 (35 to 45) | 19 (15 to 25) |

- **Both are aims of ours** and no counts. Regular is kinder than the real game on purpose. Hard is reckoned: half of 17 is 8 or 9 for people who had practised, and our Hard is harder than theirs. What is harder comes from Act 2 on.
- **No single foe** ends more than a quarter of all runs. The worst real boss of a first act ended 24.
- **Run after run:** in the real game a quarter had won by run 2, half by run 8, three quarters by run 20. Make several players of unequal strength; one average player cannot show this.
- **The others on Hard:** the strongest player 20 to 30, one who plays by habit 10 to 20, a beginner new to the genre near 0.

If such a player wins far more or less than this, ask first whether he is too good or too poor for a first run: his turns, his slips, and what he knows of the foes (2.1). Only then look at the game.

**Do not prove the player by his wins.** They are what we want to learn from him. Prove him by his habits and by the fights:

| | Should be | Someone new to the genre |
|---|---|---|
| Offers passed, by the end of Act 2 | 20 to 30% | 5 to 8% |
| Cards taken out by then, where it is sold | about 2 | 0.6 |
| Improve, of all stops where he may rest or improve | 55 to 70% | 53% |
| Improvements in Act 1 that go to a picked card | about 85% | about 85% |
| Takes a card that lifts others, in Act 1, with none, one, two or more of them picked | 22, 44, 60 of 100 shown | 24, 43, 54 |
| Takes a card that draws, against others of its rarity | as often in Act 1, 1.3 times as often later | as often |
| Hard fights in Act 1 | 1.5 | 1.5 |
| Health lost against the strongest in the same fights | 15 to 25% more, in as many turns | |

The best check is people's own first runs of these games, once there are enough: same start, same place reached, same kind of card taken.

**How many runs.** 200 for a share like this: 34 won of 200 means 12 to 23 of 100. 0 of 40 can still be 9 of 100. **Never read difficulty from the wins of a language model that plays five runs:** at 17 of 100 it wins none in two cases of five. Read where it fell, what the fights cost, and the habits.

---

## Part 4. Where sources disagree, and what is left out

| Question | Decided | Why |
|---|---|---|
| Choose the final deck early, or take what is good? | Name a plan when a card that pays is owned, let it break ties only | Guides say commit; two counted programs lost by hard pushing and not by a mild one (2.3) |
| Thin deck or many cards? | No size as a goal; most cards in Act 1 | Winners pass more only because they live to Act 3, where everybody passes more |
| Act at once or build up, in Act 1? | Build up with a card that needs no other; leave one whose partners are missing | Reports say early setup cards lose. Counted on offers, only the missing partner loses (2.4) |
| Early hard fights? | Yes, where the prize is more than a plain fight's | The gain shows at every level of health, though strong players choose them more |
| Rest or improve? | Improve, unless resting saves 10 lives in 100 | Language models rested at 57 to 75% of such stops and people at 23%; the models fell behind in Act 2 |
| Protect or attack? | Whichever saves more health over the whole fight | "Who wins the long fight?" comes from games of two equal players. Here a long fight is paid for in health |
| Look deeper or wider? | Wider: more lines and deals, to the fight's end by a quick player | Three projects gained nothing from depth once the judgement was good |
| Help for this fight, or something for all later ones? | For all later ones, from the first act on | Counted on one of our games, where a present makes one turn whole again or can be left with somebody for a relic: our strongest player won 27 of 40 runs on Hard by leaving every one until the last fight, and 6 of the same 40 by opening them as it liked |
| Save or spend money? | Spend while weak | A fixed reserve cost one stage of 24; a learnt player saved well, then hoarded |
| Guidance or tools? | Tools first, this text short | A 7,000-word guide made models no better; exact facts did |

**Test this guide before trusting it.** Same starts, four ways: nothing, Part 1 only, tools only, both.

**Left out,** because everybody says it and nobody has shown it, or it was shown wrong: a best deck size; a perfect spread of costs; tier lists and the win rate of runs that hold a card; a fixed pick at which to commit; what each act asks for; always keep some money; reading other drafters; and anything true in one game only.

**Sources that carry the most:** [AlphaDefect](https://arxiv.org/html/2611.31076v2) and [SpireNet](https://arxiv.org/pdf/2612.14299) (pushing a plan, passing, search); [Spire Codex](https://spire-codex.com/stats) (1.1 million and more runs; first runs, rests, deaths); its [public file of runs](https://spire-codex.com/api/exports/runs/manifest) (our own count of every reward in 2.4; an earlier one [by others](https://gamerofpassion.com/slay-the-spire-2-card-win-rates/)); [SpireBench](https://arxiv.org/html/2610.12596v1) (how language models and people play); the public projects balatro_rl (with and without a card, money) and spire-mentor (many futures); [solving the Spire with jobs](https://sts2.untapped.gg/en/articles/slay-the-spire-deckbuilding-strategy-solving-the-spire-with-jobs); [who's the beatdown](https://articles.starcitygames.com/articles/whos-the-beatdown/) (who wins the long fight).
