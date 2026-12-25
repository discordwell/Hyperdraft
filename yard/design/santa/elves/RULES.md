# Send them out

You never strike. Five helpers do, and only when they are home again.

## The four answers

1. **What can I always do, whatever I drew?** Keep them home: each at home stops 4 a night. And send one on the Errand: one helper, back tomorrow, 2 damage. It is there every turn, beside the hand, and it lights a window like any job.
2. **What does the special thing cost against everything else?** There is no energy. A job costs its helpers for its nights, and each of them would have stopped 4 on each of those nights. The door is what one pays with.
3. **Why build a deck around it?** What comes home on one day counts together: two jobs count twice, three three times. A deck can make that surer (Wait, Whistle, Candle, Fourth light, Choir), get more out of one long trip (Rolling ball, Again, Fast road) or have more helpers for more jobs (New hand, Full house, Post). All three win by one great day, not by being hit less.
4. **How do I read a foe's plan?** The line shows tonight and four more nights: who strikes, what the door stops, what is left of the health, if nothing more is done. It is `step` itself, played on. Which cards come is not shown, so the fight is not solved on turn one.

## The turn

1. **Day.** What is due comes home, all at once. The day has three windows; each job home lights one. Everything these jobs bring counts as often as windows are lit. Then two cards are drawn. The hand stays, eight at most.
2. **You send.** Drag a job to a foe (or to the road, if it is for nobody). Its helpers are gone until its day. Yellow cards are calls: no helpers, they bend the line now. What comes home by a call counts with what came home that morning.
3. **Night.** The foes strike from left to right. Helpers at home stop 4 each, shutters that came home today stop theirs. The rest is taken from your health, 40.

If a job's foe is gone, it goes to the next. From night 8 on every blow is 3 harder each night: the clause against waiting.

## Cards

| Job | Helpers, nights | Brings |
|---|---|---|
| Errand (always) | 1, 1 | 2 damage |
| Snowballs / Axe / Log | 1, 1 / 1, 2 / 2, 3 | 4 / 8 / 28 damage |
| Sledge | 2, 2 | 12 to every foe |
| Shutters | 1, 1 | stops 7 on the night of its day |
| Rolling ball | 1, 3 | 6 for each night it was out |
| Choir | 1, 2 | 5 for each job home that day |
| Full house | 1, 2 | 3 for each helper at home then |
| Post | 1, 1 | 1 card |
| New hand (once) | 1, 2 | 1 more helper for the fight, nine at most |

| Call | Does |
|---|---|
| Whistle / Fast road | one job / every job a day sooner; with one night left it is home now |
| Wait | one job a day later; on its last night its helpers stand at the door and hold it |
| Again | a job goes out again by itself when it comes home |
| Candle | one window more on a day you choose |
| Fourth light (once) | from now on a day can hold four |
| Bar the door | tonight each helper at home stops 3 more |

Decks of twelve: Plain, All at once, The long way, Many hands (`DECKS` in `rules.mjs`).

## Foes (Regular / Hard)

- **The Clock** hits every third night, to the minute. Asks: who is home on that night.
- **The Heap** hits a little harder each night until anything reaches it. Asks for a trickle, against the one great day.
- **The Riser** gets up whole unless 28 / 36 land on it in one day. Asks for the great day.
- **The Lamp** hits every other night.
- **The Sack**, alone: three blows in turn, 6, 15, 25 / 10, 22, 36. If any of the third gets through, a helper goes into the sack. 30 / 40 in one day open it.

Fights: To the minute (Clock, Heap), Gets up again (Riser, Lamp, Riser), One of each (Heap, Riser, Clock), The one with the sack. Health and blows stand in `FIGHTS`.

## The proof

`node test.mjs` (20 seconds) and `node table.mjs 24 hard`. Wins of 100 on Hard, all four fights and all four decks:

| Plan | Plain | All at once | The long way | Many hands | all |
|---|---|---|---|---|---|
| looks three turns ahead | 90 | 96 | 86 | 100 | 93 |
| never sends anybody | 0 | 0 | 0 | 0 | 0 |
| only the Errand, never plays a card | 0 | 0 | 0 | 0 | 0 |
| sends all it can at once, the largest first | 1 | 6 | 0 | 33 | 10 |
| only what is back tomorrow | 0 | 0 | 0 | 0 | 0 |
| shutters every turn, and the Errand | 0 | 0 | 0 | 0 | 0 |
| sends only whom tonight can spare | 0 | 0 | 0 | 11 | 3 |
| the best of one night, no further | 17 | 5 | 4 | 4 | 8 |

## Cut, and why

- **Energy.** Helpers are the price already; two prices hid the question who stays.
- **Damage half as much again for each job.** Windows with ×2 and ×3 are read without a word, and three is a goal one can see.
- **Choosing how long a job takes.** The card's nights and the turn it is sent in are the puzzle.
- **Helpers who differ or get hurt.** One would have to look at each before every drag.
- **Two that wait for each other** (the deadlock). A fight in which nothing happens until one starts it lets one wait for the perfect hand.
