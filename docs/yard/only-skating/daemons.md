# The gods' daemons

What a gift of the dark gods costs, since 1 January 2027. Before that a Bailiff came to every fight until the debt was paid.

The owner, 31 December 2026: "maybe they give you a few "free" fights before coming to collect. Maybe some things get harder, like they mark some
fights with a hazard and you have to path around them then kick the daemon's ass to pass. Daemons always show up for act bosses."

In short: a gift works at once and is hers for good. For three stops nobody comes for it. After that one plain fight in every row of the map is
his: on one of them he stands himself, and his mark hangs over the others. Beat him there and the debt is gone. Go round him, and he stands beside
the act's boss, one size bigger. Or land the trick he wants to see, right in front of him, and he goes home.

## 1. The road of a debt

`mechanics/debt/road.ts` `layRoad` lays it, once, from where she stands as she takes the gift. The offer shows it with the same function
(`price.ts` `giftPrice`), so what is shown is what is laid, and it never moves.

- **Three free stops** (`FREE`). They hold two fights on average.
- **His own stop** is in the fifth row after the gift, or in the sixth, the seventh or the fourth, whichever is the first with room.
- **His mark** hangs over one fight in each of the other rows, up to the last row of fights.
- Only plain fights are his: no hard fight, no Rest, Shop or Stash, and nothing in the undercity. One whose people aren't known yet can be his.
- He takes the fight most roads lead to. Two things always hold from where she stands: one road meets nothing of his, and one comes to him past no
  mark. Where no fight leaves both true he has none, and waits at the boss alone.
- Two debts never share a stop, and a clean road is left round both.

What stands at his stop is a fight dealt onto it (`MapState.dealt`, which goes before the stop's own case). When his debt goes, or she has walked past
him, the fight he drove out is there again.

Nobody leaves an act owing. In Act 4 no daemon comes: Her Highness stands on more Block for each debt still open (`content/park-level.ts` `owed`).

A run saved before this keeps its two newest debts, laid from where she stands, and the older ones are let go (`mechanics/saved.ts` `onTheRoad`).

## 2. The marks

`mechanics/line/marks.ts`. The place keeps its own rule, and the mark's is on top of it. Each pulls at the one question of every turn, to land or to
ride on, so LAND and RIDE ON both say what it makes of them.

| God | What hangs there | The rule |
|---|---|---|
| The Carver | an axe | As a turn ends in which nobody fell, it comes down. Never on turn 1. |
| The Scab | flies | A landing that fells somebody and leaves another of those who stood there gets everybody it felled up again, whole. |
| The Kick | a whip | As two turns running end the same way, it cracks. Not where only one way was open to her. |
| The Catch | a long hand | It takes the first trick of every turn out of her line. Ride on, and it is back, counted twice. Land, and the card is gone for this fight. |

The axe and the whip go past her Block, since both can be kept off altogether. What pays for a fall pays once for each foe, when he stays down.

A fight under a mark pays double coin (`markPays`, core `run.coinTimes`): the map's sign says the doubled sum, and the fight pays what the map said as she went in.

## 3. Who stands where

Each god has three: small ones who come in numbers, a middle one and a great one (`mechanics/debt/daemons.ts` `DAEMONS`).

| | At his own stop | Beside the boss |
|---|---|---|
| Act 1 | the small ones, all at once | the middle one |
| Act 2 | the small ones, then the middle one | the great one |
| Act 3 | the small ones, the middle one, then the great one | the great one |

At his own stop the place has no rule, and the next of them steps in as every second turn ends, whoever still stands (`line/spots.ts` `nextOnTurn`), or at once where the room is
cleared before that. So he is there by the end of turn 2 in Act 2, and the great one by the end of turn 4 in Act 3. NEXT says which turn, and RIDE ON and LAND what he hits for. It pays what the fight he drove out would have paid. Beside a boss he is there from the start and does
nothing on turn 1. Either of the two can be landed on, and what is left of a landing that fells one goes on into the other. With the boss
down his rule is over and his men go home, and the two who are left finish it. Of two debts the second steps in as the first is gone.

**The trick that sends him home** goes by his size (`mechanics/feats.ts`): four of his kind, or one of it and two others, for a small one; the 4x4 for
a middle one; the Emperor's Own Groove for a great one. One such line sends one of them, and two in one line send two. It counts right
in front of him and nowhere else, and it goes before the blow: one whom the landing also fells has gone home. In the last fight, where the gods
watch from the walls, it counts for every debt.

## 4. What each of them does

`mechanics/line/daemons.ts`. All of it goes by how she ends her turns and by what is in her line (`watched.ts`). The number over his head is
what comes if she rides on now, and each LAND says what comes after it.

| | The deed |
|---|---|
| Skinners | Land, and one of them swings. Ride on, and all of them do. |
| Hill Bomb | Twice as hard for each turn she doesn't land on him. A landing on him starts him again. |
| Butcher's Bill | The axe and the whip by turns. What she lands on him in the axe's turn takes something off it. |
| Weepers | One bar for all of them. |
| Good Boy | He jumps at a landing on him that doesn't fell him. One on another that runs on to him doesn't count. Past her Block. |
| Old Bellyful | A landing under his number goes into his belly, never one that would fell him. One that reaches it brings all of that out with it. A bell every turn. |
| Heels | Every second turn nothing reaches them, and they come down on her as it ends. |
| Seen It | A whip, unless she has done a kind of trick this turn that she hadn't in the last. Past her Block. |
| Too Much | Four blows, one less for each kind of trick in her line. |
| Two-for-Ones | Two halves climb out of each she fells. |
| The Fine Print | The last trick in her line, so many times over. Past her Block. |
| Told You So | Three boards: this turn's and the next two, LAND or RIDE, never three alike. He hits her when she does what the first one says. Past her Block. |

Past her Block goes what she could have kept off altogether, and nothing else of theirs does.

Told You So's boards come out of a roll drawn as he comes (`DaemonOn.roll`), from the fight's own dice (`DebtState.dice`) and not from the run's seed: the copies
that price a card or an end of the turn have a seed of their own.

**The trick that sends him home** (`feats.ts`): a small one goes for four of his kind in one line, or one of it and two other kinds; the middle one for four of his
kind and one of each other; the great one for four of every kind. Each gets one turn first (`looks`), in which no trick counts. LAND says so when the
line has what he wants and he doesn't go yet. Whoever has fallen earlier in the turn is not sent home as well.

## 5. The numbers, and how they are counted

They stand in `mechanics/debt/tuning.ts`, three for each: Acts 1, 2 and 3, on Hard. On Regular they have 65 in 100 of the health, and so has what goes by how much
she deals (Old Bellyful's number, what knocks the axe aside). Their blows and the marks' are half in Act 1 and the same from Act 2 on.

**Each blessing held makes the next one's daemon bigger** (`perHeld`, a quarter; `Debt.held`, written down as she takes it, so what the offer shows is what comes). His
health and every blow of his that her Block can stop are so many times his own, and so is what goes by them: what Old Bellyful swallows, and what it takes to knock the axe aside. It
holds at his own stop, beside the boss, and for Her Highness's Block in the last act. A blow that goes past her Block never grows (`PAST`:
Good Boy, Seen It, The Fine Print, Told You So): it is nearly all her health already, and two of them can't always be kept off. His people who come before him stay as they are, and the marks too. Blessings she has
paid for count. Core asks the debt how this run meets his fight (`run.meets`, `debt/fight.ts` `hisFightMet`), so what stands on NEXT, what a button says and
what the test players reckon with are one number. The owner: "My request is more to have more difficult/scaling clears of dark god debt".

Why it goes by their number and not by which they are: priced one by one (`players/pairs.ts --ones`, 1 January 2027, 69 fights at a boss and 70 others, the decks of two test
players, no other blessing), none of the twelve stands out. The five that led or were thought to, played with a long search,
lie between 7 and 10 health at a boss, half of what Thin Soles does there. A
catch for Frenzy, More and Up the Sleeve was built and thrown away for that: an offer shows two of twelve, so in 95 of 100 one without a catch lies beside it.

`players/daemons.ts` counts:

1. **Whole runs** from the same starts with no gift, with gifts as the player likes and with every gift: how many are won, how many gifts an act are taken, how each debt
   ends, whose the last blow of a lost run is, and how often she goes in where his stop and another are both open.
2. **What each of them costs**: the same fight, the same run and the same dice, without him and with him, for each of the twelve at his own stop, each mark, and each of the
   bigger ones beside a boss.

The test players weigh a stop by what the debt says of it (`weigh.ts` `stopCosts`, core `run.costs`): what his fight or his mark costs there, and what beating him
spares them at the boss.

Two sizes were counted in whole runs on Hard, the same starts, by the careful player and the one who only knows the genre (before blows past her Block were taken out of it):

| A blessing held adds | as she likes | every one | none | his blow ended |
|---|---|---|---|---|
| nothing | 14 of 39 | 13 of 39 | 3 of 39 | 5 of 51 lost runs |
| a quarter | 9 of 39 | 8 of 39 | 3 of 39 | 8 of 61 |
| a half | 8 of 40 | 1 of 40 | 3 of 39 | 17 of 71 |

A half makes taking every one the trap it was meant to be, and shuts the good ending with it, which asks for all eight: the eighth one's daemon would be four and a half times
himself. So it is a quarter. `perHeld` is the one number to turn.

### What he costs (1 January 2027)

Health more than the same fight without him, at the size he really comes: for a blessing taken with all she brought into the act, and in every second run one more
(`players/daemons.ts --price … --held own`). On Hard, the careful test player; a fight lost is all the health she began it with.

| | Health more | Turns at the median, the longest | Lost, and without him |
|---|---|---|---|
| His own fight, Act 1 | 7.1 (±0.8) | 3, 5 | 0 and 0 of 100 |
| Act 2 | 7.3 (±1.0) | 3, 6 | 7 and 5 |
| Act 3 | 5.5 (±1.7) | 4, 17 | 5 and 2 |
| Beside Act 1's boss | 8.1 (±1.3) | 4, 12 | 8 and 6 |
| Act 2's | 7 to 10 (±2) | 4, 12 | 20 and 12 |
| Act 3's | 6.2 (±2.4) | 4, 14 | 17 and 9 |

In health the two lie close together. In fights lost going in is the better way in every act: 0, 2 and 3 more of 100 than without him, and 2, 8 and 8 at the gate. Act 3's two fights over nine turns are one deck with four cards left in it.

**What was wrong until that evening:** he had been priced as for a first blessing, which never happens in Act 2. At his real size his own fight there cost 28 more and went on for nine turns at the
median, up to 18, and 45 of 100 were lost. Turn by turn it was not his health and not his deed: the next came only once the room was cleared, so she left two of his people there with
2 and 3 health, who did her no harm, and built up her line for nine turns. Letting the next in as soon as a single one was left took the median to four with
all his health; only the second turn's end took away the long ones. His health then set the price.

A deck that holds no blessing pays 12.5 beside Act 2's boss. What was found on the way:

- His trick sent 64 of 100 home on Act 2's road, most before he had done anything, and those cost her less than nobody. Since then he gets one turn first, and it is 35.
- More health makes the fights longer and costs her little. Harder blows cost her health and make them hardly longer.
- Old Bellyful swallowed what was under 200 in Act 2, where nine of ten landings deal more than 632. The lines the great ones draw stand where her landings are now, and Old Bellyful's at
  three quarters of his health at the most.
- At 162 places where she could go round a marked fight the test players went in three times. It pays double coin since.
- His numbers alone can't make a blessing a bad deal: with everything of his doubled, 6 of 27 runs were won with them and 2 without, and his blow ended half of the
  lost ones.

## 6. To stand anywhere by hand

`?start=` on the dev server's page, and `DEBTS[door](seed)` in a test (`client/doors.ts`):

| Door | Where she stands |
|---|---|
| `offer-2` | at the gods' offer on the map of Act 2 |
| `right-2` | at an offer right before the boss |
| `gift-2-spin` | a debt to the Carver just taken |
| `him-2-spin` | before his own fight |
| `mark-2-spin` | before a fight under his mark |
| `gate-2-spin` | before the boss with him beside |
| `two-2-spin-hands`, `gates-2-spin-hands` | the same with two debts, on the map and at the boss |

Acts 1 to 3; gods `spin`, `grind`, `flip`, `hands`.
