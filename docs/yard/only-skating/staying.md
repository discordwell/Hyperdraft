# Staying in a won fight: what pays for it, and what changes

Written on 2026-12-25 and built the same day, all eight; `test/staying.test.ts` holds them. The most-met comes first. "Now" is what stood before, "Then" is what stands.

**The question** (the owner, 24 December 2026: "this leads to optimal play being unfun"). Would somebody who plays as well as possible stay a turn longer for it, or lay a card for nothing? If yes, it goes or it is mended. Every card, part, gift, deal and place was held against it.

**What a turn costs.** Decks as they stand at the door of each act, on Hard. Once they win as soon as they can. Then they ride on for a turn, or for two, with the line that would have won.

| | Win at once | One turn longer | Two |
| --- | --- | --- | --- |
| Act 1, 36 fights | 5.6 health | 10.3 | 18.9 |
| Act 2, 40 fights | 6.8 health | 11.8, one lost | 21.9, two lost |
| Act 3, 32 fights | one lost | seven lost | |

So a turn is worth about 5 health, or 50 coin at the game's own price. What pays less than that for a turn needs no change, because nobody who plays well stays for it. In twenty runs the strongest test player stayed in 31 of 357 won fights, 21 times for one turn. It won 14 runs with staying and 14 without.

**One law for all of it.** What lasts beyond a fight is settled on turn 1, or comes once a fight, or is the same however long she stays. What works inside a fight stays as strong as it is.

Paths below are inside `yard/games/only-skating/`. "Never stays" is the game's quick player, which lands as soon as it wins.

## 1. Long Ride Home

**Now.** "Win after turn 1: your bar starts the next fight."

**Then.** "Win after turn 1: the bar of your first line that could win starts the next fight."

**Why.** The strongest player stayed for it in 5 of 7 fights, up to eight turns, and nobody had named it. Two decks that rode on for it took 27 to 58 symbols along. Winning at once they took 5 to 8.

**Counted.** Somebody who plays for the bar, four fights of Act 2: 3.5 symbols more than by winning at once as it is, 2.2 fewer with the new rule, for some 14 health both times. Who never stays: forty fights of Act 2, exactly as before (2.7 turns, 6.0 health, 6.5 symbols kept).

**What a player who never stalled loses.** Nothing. The first line that could win is the one she wins with.

**Steps.**

1. `mechanics/types.ts`, beside `landedWith`: an optional `firstWin`, a bar. `mechanics/line/state.ts` copies it with the rest. A saved fight has none and goes on as it was.
2. `mechanics/line/payload.ts`, `lineTurnEnd`, before anything is landed or ridden: if she rides on, nothing is noted yet and `landRefusal(es, s)` is null, note `{ ...s.bar }` where one of her landings would end the fight. That is `endsFight` of `landingUntold` for each foe in `landable`, and for the thing in the row.
3. `state.ts`, `keepLine`: `s.firstWin ?? s.landedWith ?? s.bar`. The "after turn 1" there stays.
4. The sentence in `mechanics/line/parts.ts`, and `players/acts.ts`.
5. `wiki/hints.ts` tells people to stay. It says then: "A ride takes nothing off the bar with Folded Deck, so the bar you start on is still whole when your line can win."
6. `pool.md` (its row and its note), `acts.md`, `pairs.md` ("Between two fights").

"After turn 1" has to stay. Without it, and with one symbol of each kind fewer in its place, 20 of 39 fights of Act 1 were won on turn 1. It is 12 now and 4 without the part. What is left of the pull: somebody who could win on turn 1 may wait a turn for the bar. That costs about 5 health, the bar brings about 1 in the next fight, and hardly a fight after Act 1 is won on turn 1.

## 2. Stamp of Approval

**Now.** "Each landing bigger than the one before turns its first card into a copy of its last trick, for good. It's in your next hand. The last five copies are free."

**Then.** "As turn 1 ends, the first two cards of your line turn into copies of its last trick, for good. They're in your next hand. The last five copies are free."

**Why.** A small landing, a bigger one, a small one again: a copy every second turn. The strongest player stayed for it in 4 of 11 fights, once for six turns.

**Counted**, who never stays:

| | Health a fight, now and then | Copies held, now and then |
| --- | --- | --- |
| Act 1 | 3.8, 3.3 | 3.2, 3.8 |
| Act 2 | 6.7, 5.1 | 3.3, 4.1 |
| Act 3 | 7.3, 7.2 | 3.7, 2.8 |

With one card in place of two, a fight of Act 3 cost 10.5.

**What a player who never stalled loses.** Nothing in Acts 1 and 2. In Act 3 she holds one copy fewer, for the same health.

**Steps.**

1. `mechanics/line/company.ts`: `stampOf` gives the first two cards of the line that can leave her deck, are hers for the run and are no free copy of its last trick yet. Where the last trick is one of the two, it is turned last. `stampsFor` and `Company.before` go; a saved run's number is not read.
2. `mechanics/line/payload.ts`: `landOn` stamps nothing. `lineTurnEnd` on turn 1 reads the two before she lands or rides, and turns them after it, in a won fight too. A landing in the middle of turn 1 that wins the fight ends that turn, so the line that won is the line.
3. `mechanics/line/observe.ts` says it on LAND and on RIDE ON on turn 1, with the words LAND has for it today. In `client/quits.tsx` his sign is awake on turn 1 and rests after it.
4. How many cards is a number in `mechanics/line/tuning.ts` (`parts.stampCards`, 2). The sentence in `parts.ts`, and `players/acts.ts`.
5. The head of `company.ts`, `pool.md`, `acts.md`.

## 3. Notched Deck

**Now.** "The last trick of a landing that fells a foe has 3 more points, for good."

**Then.** "On turn 1, the last trick of a landing that fells a foe has 12 more points, for good."

**Why.** She waits until the trick she wants is in her hand to be the last. The strongest player stayed in 9 of 44 fights.

**Counted** at 10, who never stays: points for good a fight 4.9, 6.0 and 9.6 in Acts 1, 2 and 3 as it is, 5.4, 6.0 and 6.8 then. Health 4.0, 5.6 and 6.7 as it is, 4.3, 6.3 and 5.9 then. At 12 the points come to about 6.5, 7.2 and 8.1.

**What a player who never stalled loses.** A point and a half a fight in Act 3. In Acts 1 and 2 she has a point more.

**Steps.** `mechanics/line/payload.ts`, `notchLast`: nothing after turn 1. `tuning.ts`: `parts.notch` 12. The sentence in `parts.ts`. `pool.md`, `acts.md`.

## 4. Cover Shot and Whiplash Claim

| | Now | Then |
| --- | --- | --- |
| Cover Shot | When you land a 720, gain 30 coin. | Once a fight, when you land a 720, gain 30 coin. |
| Cover Shot, fixed | When you land a 720, gain 10 coin for each spin on the bar. | Once a fight, when you land a 720, gain 60 coin. |
| Whiplash Claim | When you lose health, gain three times that much coin. | Once a fight, when you lose health, gain 20 coin. |
| Whiplash Claim, fixed | When you lose health, gain five times that much coin. | Once a fight, when you lose health, gain 30 coin. |

**Why.** For Cover Shot the strongest player stayed in 4 of its 14 fights, all in Act 3, for 60 to 90 coin. Whiplash Claim pays at an act's boss, where most of the health she misses comes back afterwards: she sold 45 health for 245 coin in one turn.

**Counted**, coin a fight of Act 2, who never stays: Cover Shot 7.2 as it is and 6.8 then, fixed 12.2 and 12.8. Whiplash Claim 8.1 and about 9.5, fixed 11.7 and about 14.

**What a player who never stalled loses.** Two 720s in one fight are paid once. Whoever loses much health in one fight gets less for that one: 30 health was 90 coin and is 20.

What is left of the pull: a turn more for the one 720, where the winning line has none. That is 30 or 60 coin, once, against the 50 a turn costs.

**Steps.**

1. `mechanics/line/cards.ts`: the four clauses, with `if: "once"`.
2. `mechanics/line/effects.ts`: `once` goes by `s.learned`, and today only `learns` writes there. The act `coin` writes its card there too where its clause asks `once`.
3. `mechanics/line/observe.ts` takes whoever is new in `learned` for a card with more points for good. It leaves out one that has none.
4. `clauseWords`: today it would say "Once a fight When you land a 720". It says "Once a fight, when you land a 720, gain 30 coin."
5. `pool.md`, `acts.md`, `pool.json`.

## 5. Hat on the Ground

**Now.** "Fights pay no coin. The landing that wins one pays you 60, and 10 more for each time it could have won the whole fight."

**Then.** "Fights pay no coin. The landing that wins one pays you 60."

**Why.** The most any one thing pays for staying: 100 to 190 coin a turn, and in the best cases for no health at all.

**Counted**, a fight of Act 2, who never stays: 45.3 coin as it is and 44.5 then, in as many turns and for the same health.

**What a player who never stalled loses.** The 10 for a landing twice as big as it had to be. It comes in one fight of four in Act 2, and in fewer than half in Act 3.

**Steps.** `mechanics/line/tuning.ts`: `hatPer` goes. `parts.ts`: the sentence, `hatPays`, and the sign "Your last fight would have paid you N coin." `payload.ts`: `hatCoin` and the coin it pays. `over`, in the fight and in the run, goes where nothing else reads it (`state.ts`, `types.ts`). `pool.md` (its row and its note), `acts.md`.

## 6. Photo Incentive, fixed

**Now.** "Gain 7 coin for each symbol on the bar."

**Then.** "Gain 14 coin for each kind on the bar." The plain card keeps its 8.

**Why.** A common card, once a fight: it brought 80 to 130 coin more for the turn or two it waited.

**Counted**, coin a fight of Act 2, who never stays: 15.3 as it is, 16.7 then.

**What a player who never stalled loses.** A long bar of one or two kinds pays less: twenty symbols were 140, and 56 is the most then.

**Steps.** One clause in `mechanics/line/cards.ts`: `does("coin", 14, "kinds")`. `pool.md`, `pool.json`.

## 7. Finders Keepers

**Now.** "It holds the dearest card you leave, till you play it. Then you have it every turn of that fight, and it goes off once more for each turn it waited, five at most."

**Then.** "Each fight, it holds the dearest card you leave, till you play it. Then you have it every turn of that fight, and it goes off once more for each turn it waited, five at most. Coin, health and a Fix come once."

**Why.** A won fight ridden out winds a card up, for this fight and for the next one. After three turns a fixed Photo Incentive paid 112 coin at once, and a fixed Salad Grind healed 48. Those two are the only cards that pay coin or health as they are played. Lunch Money pays as the landing fells somebody, and High Five gives its Fix with the landing: one turn's wait made 40 coin of the 20, three turns 80, and a High Five that had waited three turns put 24 points for good on two tricks. The test player never did it. A person who reads the sentence will.

**Counted.** The same hands with the new rule: 28 coin, and 12 health. Points, Block and symbols go off as often as before. Forty fights of Act 2, who never stays:

| | Health a fight, now and then | Coin a fight, now and then |
| --- | --- | --- |
| Her own deck | 6.5, 4.9 | 13, 12 |
| With a fixed Photo Incentive | 6.6, 7.0 | 22, 21 |
| With a fixed Salad Grind | 4.2, 4.6 | 12, 12 |

**What a player who never stalled loses.** A card in the first hand of the next fight that goes off twice. In health and coin the count shows next to nothing.

**Steps.**

1. `mechanics/line/state.ts`, `keepLine`: the run keeps the company with nobody waiting.
2. `mechanics/line/company.ts`: `takesLeft` is for a turn that ends and not for a fight that is won, so the won half of `takesNow` goes, and the waiting half of `companyOpens`. A run saved with a card held lets it go.
3. `waited` there leaves the call for a Bailiff out of what goes off once more. A card's own coin, health and Fix come from its own place in the line and from none that it has for a turn it waited (`LineCard.waited`, `effects.ts` `happen`).
4. `client/quits.tsx`: between two fights Lost Property has nothing in his hands.
5. The sentence in `parts.ts`, the head of `company.ts`, `players/acts.ts`, `pool.md`, `acts.md`, `pairs.md`.

## 8. The Same Ten

**Now.** On the board: "Ten cards and a pebble, ever. Nobody gives you one and nobody takes one. Every time you do a trick it gets 1 better, for good."

**Then.** "Ten cards and a pebble, ever. Nobody gives you one and nobody takes one. Every trick you do on turn 1 gets 3 better, for good."

In a fight: "On turn 1 a trick is worth 3 more each time you do it, for good, and so is an Ollie." Its sign: "3 better on turn 1", and under it "A trick you do on turn 1 is worth more from then on, for the rest of the run. Its card says how much." It is awake on turn 1 and rests after it.

**Why.** One weak foe left up until turn 9 and three tricks a turn: 18 points for good in six turns, for 2 health.

**Counted**, 24 fights of Act 1, who never stays: 7 points for good a fight as it is, 8 then, for the same 3.3 health.

**What a player who never stalled loses.** Tricks of later turns add nothing. The sum is the same or a little more.

On a turn 1 that wins already, she puts down what else she has first. It takes no turn, and the landing is bigger for it.

**Steps.** `deals/the-same-ten.ts`: the face. `mechanics/line/boards.ts`: `TEN_BETTER` 3, `gotBetter` only on turn 1, the view says whether it is turn 1, `boardSays`. `client/board-sign.tsx`.

## What stays, and why

- **Lunch Money.** One stay in 338 won fights, at the boss of Act 1, for 80 coin. Most of its coin came at The Teeming, Grown, where tricks woke more and more of them. Since 25 December tricks wake nobody there, and those who come are counted. It still pays to wait for it where more come, or where one landing fells several (25 December): 100 coin, the golden hand's with it, for two turns and 2 health at The Teeming, Grown; 60 for a turn and no health with a deck of Act 3 that has Block to spare.
- **Debts.** A goal with an end, which she took on herself, gone once it is paid. It asks for a better line, and staying stops the moment it is done. Of 174 won fights that end with a god still owed, the strongest player stays in 19, most for one or two turns, and wins no more runs for it.
- **The golden hand's 20 coin.** Each one asks for a longer line than the last. Going for it brought 3 to 5 coin a turn, and a turn costs 50.
- **What a place asks for** (a Fix, a card out, a tip). Once a fight, said as the fight begins, and what the places are for.
- **Salad Grind.** Once a fight, at most 12 health a go, now and then for one turn. With what does a trick again it is more: a deck of Act 3 that no hit got through to had 27 for one turn longer (25 December).
- **One of These Days, fixed.** A fall costs the line, an energy and about 12 health, for about 10 points on one card, once a fight.
- **High Five and Crumple Zone** are being changed by an order of their own: High Five fixes there and then and is gone.

## Tried and left

- **No RIDE ON with a line that wins**, or nothing that lasts once she could have won. It takes the one tension of the game away (land now, or ride on), and debts and the golden hand with it. Against small landings it does nothing.
- **Long Ride Home**, health a fight with four decks of Act 2 put together by hand: 20.4 without it, 13.3 as it is. The bar stays after the first landing of a fight: 22 to 24. The symbols of turn 1 come along: 18.4. Half the bar: 16.3 to 17.6. One symbol a win, for good: 18.6.
- **The Hat pays for the first line that could win.** Whoever keeps the line just short of a win and then lays everything down at once still had 48 coin more a fight.
- **Notched Deck: the first trick of turn 1, 8 points.** It pays in every fight and asks nothing.
- **The Same Ten: every card a point better after each fight.** Nothing is left to do for it.
- **Each card left in the hand costs health** (it was proposed for Act 3). She would lay cards for nothing.

## The test

One for the game (`test/staying.test.ts`): a won fight leaves her the same, whether she ends it now or three turns later. It is turn 2, with one foe who does little and a line that wins. Once she lands it there. Once she rides on for three turns behind enough Block, does other tricks each turn, and lands then. What comes once a fight has come both times: a 720 is in the line that wins, and a blow got through on turn 1. What the run holds afterwards is the same: coin, points for good and whose they are, the deck, the bar of the next fight, the card held. One row each for the parts of 1, 2, 3, 5 and 7, the four cards of 4, and the deal of 8.

Plant the old rule of the Notched Deck, and then of Long Ride Home, and see it go red each time.

Older tests that only say these numbers and sentences are deleted and named, not mended. They are in `test/parts.test.ts`, `test/company.test.ts`, `test/pool-cards.test.ts`, `test/boards.test.ts`, `test/scales.test.ts` and `test/said.test.ts`. "A fight won on its first turn leaves nothing for the next" stays: it is a real bug's test.

## The order

1 to 8 as they stand, a commit each, with the sentence, the hint and the documents that name it in the same commit. The test comes with 1 and gets its rows as they are built. None of them waits for another.
