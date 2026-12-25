# What each fight of Acts 2 and 3 costs

On Hard the strongest test player should win 20 to 30 runs of 100, one with a person's habits 10 to 20, and a clever newcomer's first run should end in Act 2 or 3 more often than not. His power has no limit; the people grow. Act 1 stays as it is, and Regular stays clearly kinder.

**Where the level is set.** `yard/packages/content-noir/src/level.ts`. A fight's file says who is there and what its rule does. The table says what Hard makes of it, by the act and by who somebody is: one of the ordinary people, a hard case's own man, or the act's boss. It raises three things: his health, each of his hits, and what a step asks.

- `CASES` and `MEN` hold the fights and people with a level of their own.
- A number that a fight's line says ("21 an energy") stands in the fight's file, with Hard's beside it.
- On Hard the man of a hard case also hits with a move that only gets him ready (`MEANWHILE`), so nobody has a free turn there. A boss does it where `MEN` gives him a number: Hale at the sluice gate, and Ashworth in his house and on the Incline.
- The ordinary people of an act stand in its hard cases and beside its bosses too. Raise them, and those rooms cost more, unless `MEN` holds the man at his old number.
- `REGULAR` is Regular's one number: times each printed hit of everybody in Acts 2 and 3, and never above what Hard makes of the same hit. A number that a fight's line says stays as it is on Regular too.
- `GROWS`, and `grows` on one case, count on Regular too. The rest of the table is Hard's alone.

**Between the fights** (2026-12-25, `hard-round-2.md`, 1). A closed case heals in Act 1 alone, 5 on Regular and 3 on Hard, and from Act 2 on nothing, on both settings (`healAfterCase` in `act2/act.ts` and `act3/act.ts`). A Rest heals 45 of 100, in every act and on both settings (`restHeal` in `economy.ts`). Before that every case healed, on Hard about 28 health a run and most of it for cases that took none, so on 42 of 100 days off nobody was hurt. Now each day off is home or the books, and what a case costs is carried on. A room of Acts 2 and 3 that heals you is a reason to stay in it: on Hard the bishop in Five Chairs takes something off every blow instead; on Regular he still heals 5 a turn. Where nothing heals after a case, Head Start's price is a Rest of 15 less, so 30.

**Regular, one step down on 2026-12-25.** Of a hundred first runs by somebody who knows such games and has never seen this one, about 30 are to be won on Regular, and anything from 25 to 45 is there. The players counted 24 of 40 at f7918c032: 1 lost in Act 1, 6 in Act 2, 9 in Act 3. In those runs the 5 after a case gave back 45 to 49 health from Act 2 on, where the fights took 198 and a Rest was taken once. So Hard's rule holds on Regular too, and there is one rule to learn: nothing after a case, and a Rest of 45 where it was 30. Act 1's 5 after a case and everybody in the cases stay as they were. It is said on Act 2's first page, before anything can be chosen.

Reckoned on those forty runs, not played: each with the step laid on it, and a fight that would take more than he has ending the run half of the times, as it does in the rows (11 of the 23 such fights on Regular, 20 of 38 on Hard). Between a third and three quarters of the times moves each line by 4 to 9.

| One step alone | Won of 100 |
| --- | --- |
| As it was | 59 |
| Nothing after a case from Act 2 on | 38 |
| **The same, with Hard's Rest of 45** | **42** |
| 3 after a case; 2; 1 | 48; 46; 42 |
| A Rest of 20; of 10 | 54; 50 |
| 10 health fewer from Act 2 on; 20 | 44; 38 |
| Ordinary cases of Acts 2 and 3 a quarter dearer; half | 49; 38 |

Counted at 807607d164, with nothing after a case and a Rest still of 30: 22 of 40, from the same starts. The step was hardly felt. Runs drawn anew out of the rows had said 53 of 100 and were right; laying the step on the very runs had said 38 and was wrong.

**Regular, the blows of Acts 2 and 3, on 2026-12-25.** Everybody there hits for 1.4 times the printed number: ordinary people, the men of hard cases and bosses. It is one number, `REGULAR` in `level.ts`, and no hit comes out above Hard's. Health, what a step asks, the rooms that hurt by themselves, Act 1 and Hard are as they were. The reason: 112 of the 182 ordinary cases of Act 2 in those forty runs, and 98 of the 178 of Act 3, cost nothing at all, and the owner wants an ordinary case to cost health.

Not raised: a blow that counts something, and one whose number the fight's own line says. Those are the Undertaker, the Barber in Five Chairs, the sleepers in The Quiet House, the Croupier, the Other Mr. Sloane, Yes or No, The Night Exchange, Mr. Pope, the house itself, Lott's blow with tags, the man at the gate, the truck in Both Sides of the Street, the shot in Everybody Sit Down and the judge's nephews. Two moves with a number of their own for Hard stay as well: Hale's Speech on his train, and the lamplighter who comes for the name.

A first run's player on 194 real boards out of both counts, each played as printed, at 1.4 and with Hard's own hits; health a fight takes, give or take one standard error:

| | Boards | As printed | 1.4 | Hard's hits |
| --- | --- | --- | --- | --- |
| Act 2, ordinary | 70 | 5.2 | 8.0 (+2.9 ± 1.2) | 8.8 (+3.6 ± 1.4) |
| Act 2, hard and boss | 38 | 13.6 | 17.8 (+4.3 ± 1.5) | 19.9 (+6.4 ± 1.8) |
| Act 3, ordinary | 55 | 9.3 | 9.8 (+0.5 ± 1.1) | 9.4 (+0.1 ± 1.5) |
| Act 3, hard and boss | 31 | 28.5 | 27.0 (-1.4 ± 3.6) | 28.0 (-0.5 ± 3.3) |
| All | 194 | 11.7 | 13.5 (+1.8 ± 0.8) | 14.2 (+2.5 ± 0.9) |

- Hard's own hits take 0.7 ± 0.7 more a fight than 1.4 does, which this many boards cannot tell from nothing, so the smaller number stands. The worst single turn on any of these boards took 42 health as printed, 48 at 1.4 and 59 with Hard's hits.
- **No size of this number reaches 40 of 100.** That would take about 9 health more from every fight. Runs drawn anew say 58 where they say 64 for the game before, and they are about 7 too kind; the very runs say 51 and 53 where they say 55. With Hard's hits it is 56, and 51 and 52. So expect about 50 first runs won of 100.
- The last bosses feel it most. On 36 of their boards a first run's player fell 6 times as printed and 12 times at 1.4 (8 new falls, 2 fewer). Most of these decks came in hurt, with 65 of 100 of their health. If whole runs show the same, fewer than 50 are won.
- The free cases stay free: 56 of 100 fights cost 5 or less before, 54 at 1.4. On Regular a case closes before its people act, so whoever closes it on turn 2 never meets the blow, however heavy it is. What would reach them is how long an ordinary case holds before it closes (what its steps ask), or Hard's rule that a blow already shown lands as the case closes.

**Counted: 35 of 100, so it is there** (the players, 0a3669f96e, forty first runs from the same forty starts): 14 won where 24 were, 1 lost in Act 1, 7 in Act 2 and 18 in Act 3 (1, 6 and 9 before). Thirteen starts were won both times, fifteen lost both times, eleven went from won to lost and one the other way. A plain case takes 10.3 health in Act 2 (7.5 before) and 14.3 in Act 3 (11.1), a hard one 16.9 (13.7) and 23.4 (18.4), Act 3's bosses 34.7 (26.0); Act 1 is as it was. Both yardsticks above were too kind by 15 or more (51 to 58 reckoned); nobody has looked why. Most runs end at the last bosses, the Ashworth House 5 of 7 meetings, the Midnight Incline 4 of 11, Pruitt Against the Ashworth Trust 3 of 8.

Regular rests now until the owner has said what it should be.

**Hard, Act 3 one step up on 2026-12-25** (`hard-round-2.md`, "Counted, and the step after it"). With that round in, the strongest test player won 21 of 40 and the one with a person's habits 16. So in Act 3 an ordinary person hits for 1.92 times the printed number where it was 1.6, and a step of his case asks 1.75 times where it was 1.5. On the same boards an ordinary case there took a strong deck 5 health before and takes 12. The Undertaker, The Bailiff Calls and Benny's Envelope ask a symbol or two more a step, for strong decks went through them for 5 or less two times in three. (Benny's steps ask what they ask on Regular since: his room has a question of its own, `hard-round-2.md`.) The act's other hard cases keep their numbers: raised the same way they took 0.7 turns more from a strong deck and no health. Act 2's rows stay as well. Tried on real decks, a tenth on the hits there took nothing from strong decks and 2 a fight from first runs, and a quarter on the health of its ordinary people nothing and 8. That page has what hits, health and symbols do alone, and what to turn after the next count.

**The order of the steps.** A press on a step puts it first for all that comes; the rules place the rest to finish the most steps. Left alone they do it as well as anybody at 207 of 214 ends of a turn with two or more steps open (five runs of the strongest player, every step tried first at every end). At the other 7 a step pressed was better, three times by 7 to 9 health: Read one more page in The Reading Room, Learn the chalk marks in The Jungle under the Viaduct, and the train stopped at The Mayor's Special. That is about a quarter health a fight, which our counts do not have in them yet.

**What moves a fight's cost.**

- Turns do. Nobody in an ordinary case swings on turn 1. On Regular, and in Act 1, a case closes before its people act, so one closed on turn 2 meets no blow and one closed on turn 3 meets one, which a grown deck blocks. Hits alone hardly count there: a third more on every hit of Act 2's ordinary people took them from 3.0 to 3.8. Half more on hits and steps together took them to 8.
- On Hard an ordinary case of Acts 2 and 3 no longer closes under a swing. Whoever showed a blow as your turn began, and still does when the last step fills, lands it as the turn ends, at you or at somebody your Block keeps (Old Tuesday, the strikers), and then the case closes. You have the rest of that turn to block it, to put him down or to hold him still. With nobody left to swing, the case closes at once. Whatever happens whenever a step fills happens at the last one too, before those blows: Closing Argument hits, the Getaway Car leaves them Shaken, a Faceless Guest goes back into the dark. A move that a filled step turns into a blow in the middle of your turn is none of them: it may come with the very pitch that closes the case, and nothing can be done after a pitch (the Union Men's Picket Sign in The Last Rally, and somebody each in The Funhouse, Lot Thirty-One and The Client Wants to Go). Five rooms are left out (`lastBlows: false` in `CASES`): three are dear already, and two end in a way of their own.
- In Act 3 on Hard, whoever comes in later does something as he comes, so he has done it however soon he is down (`STEPS_IN` in `level.ts`). A Faceless Guest or a Mover empties 1 circle of the open step, an usher leaves you Shaken 2, a lamplighter Exposed 2. It is never a blow: the owner does not want a newcomer to attack at once. The sign of who comes says it the turn before. One man does it for each wave. A place in a case can have a trick of its own instead (`hardAtIt`), shown over him the turn after he comes, with a symbol that stops it: the Lamplighters of Every Death in Harrow hold up the lamp (Exposed 2, boot), so the blows that go with it come a turn later, and the Bailiff's Movers carry out your newest Habit (boot). In three cases whoever comes in only comes in (`stepsIn: false` in `CASES`): Stop Press, The Athenaeum Choir and, since 2026-12-24, The Reading Room. There, too, the wave of turn 2 comes with turn 3 on Hard (`hardTurn`).
- A turn with energy in hand and nobody worth hitting is a turn that asks nothing. So on Hard, where a wave says so (`ifQuiet`), it is in with your next turn once nobody is left who would ever hit you, and its sign shows from that moment: the two who call on the Recorder in Every Death in Harrow, one and then the other. One man and not all: with both at once that room took 25 from a strong deck, and 11 without.
- On Hard Amos Crale nails up the best card you begin turn 1 with, as you play it or as the turn ends, with 2 more on his box (one key stops both), and his sons have him up again as your next turn starts if you beat him while one of them stands. A strong deck has his other steps done before he falls: it met him up again in none of 36 fights, so the sons are a threat it heeds, and what costs is the 2 more and his blow. A son the register sends home is no man beaten, or the step the case asks for would cost you 12 for each of them.
- A deck quick with symbols leaves a room before anybody in it has cost a thing, and a man more or a heavier blow does not reach it. There the case has to be longer, and not by symbols, which a slow deck pays for: a step can open the turn after the one before it (`nextTurn`, on Hard alone or everywhere) and a case can have steps only Hard has (`hardBeats`). Nothing goes on such a step before its turn, so a case has as many turns as it has of them, and one. The Midnight Reading has both.
- A second man who comes on turn 3 is no part of a fight that a strong deck ends on turn 3 or 4. On Hard he can stand there from the start (`hardFromTheStart`), as in The Midnight Reading, and then no wave brings him. So that he costs a middling deck no more than he did, one symbol stops him for the turn, and it is the one the open step asks for: early it is a part of the case or his blow, and once that step is filled it is nearly free.
- On Hard the man of three hard cases is at something on turn 1, where nobody swings (`hardAtIt` on his place in the case). Matron Pruce locks the linen room (2 more, boot). Orr raises the stake (2 more energy next turn, and every red to come costs 14 more, lips). The Recorder finds your page (3 symbols on the October books, no more than they still ask, and the next Lamplighter comes in, lips).
- An offer is a question only when its price weighs more for one deck than for another. Refusing takes one of the turn's spends, so a price every deck pays alike (Drunk, an energy less) is either always worth it or never. Orr's price is paid once for each red, so it is nothing for a deck that fills his wheel each time and 42 for one that never does. The Recorder's is one more man for as many symbols as the books still ask: three of them are worth a man, one is not. With the usher first through the door, who swings at once and leaves you Shaken, letting him read cost a strong deck 64 health on one board, so the Lamplighter, who only holds up his lamp on his first turn, comes before him.
- Somebody left to swing as the last step fills matters more than a bigger blow. On Hard the men's step of The Steward's Report brings both of the Steward's men (`hardOnFill`). It costs in a room that is dear already: when the October books of Every Death in Harrow brought its Lamplighter and its Usher in, the room took 25 from the strongest on twelve boards, and 11 without, so there they come on their own turn.
- One symbol more on one step is often one turn more. A fight that lasts to turn 5 costs a strong deck about 18. Ask for a symbol before you add health, make the blows heavier with it, and change one thing at a time in a full room.
- About half of the ordinary cases of Acts 2 and 3 still cost a strong deck nothing: it blocks or beats everybody before the second blow. The mean comes from the other half, and one of those can take a third of your health.
- A hard case and a boss's case end with their man. There his health is the length of the fight, and the steps are help against him.
- A deck that stops every blow stops a heavier one too. Before the raise of 2026-12-23 the two strongest players lost nothing in 46 of 108 hard cases and bosses, and up to 46 health in the others. So a heavier blow moves the decks in the middle. For the ones at the top, make a blow of a turn that was free: the man who hits as he gets ready, the house that hits harder each turn, the stake the Croupier takes on either color.

**How to measure one** (`yard/tools/level/bench.ts`; its head has every command). Play whole runs with `take`: it keeps the run as each fight begins. Then play any case on those boards with `play`: an ordinary case on boards that came to an ordinary case, a boss on boards that came to a boss. Every row is then a real deck with the health it really had. After a change to Acts 2 and 3 only, `on` plays whole runs from the first fight of Act 2 that `take` kept, so both settings start from the same decks and Act 1 is not played twice.

**What thirty runs can tell.** Fifteen won of thirty means a player who wins somewhere from 33 to 67 of 100. Two counts of thirty have to stand about eight wins apart before it is more than luck. So thirty runs tell seven in ten from four in ten. They do not tell 45 from 35, and they say nothing about one fight, which each run meets once or never. For a fight, play the same boards before and after.

**Raised on 2026-12-23: the hard cases and the last bosses.** The players' own count that morning (3e338e7b0) had the strongest winning 22 of 30 and a person's habits 21 of 30. No hard case ended any of 418 meetings, and the last bosses ended 2 of 45. So on Hard those rooms now do more to you, and nobody was given more health to stand on. Down Number Nine was eased a little: its people grow less by the day. The first six rows below were played by the bench's quick player, a weaker one, and the House by the strongest. Each fight has the same boards before and after.

| Fight | What it does now on Hard | Health it took, before | after | Boards | Lost, before and after |
| --- | --- | --- | --- | --- | --- |
| Sluice Gate Nine | Hale hits harder, and 10 as he opens the gate | 21 | 38 with 14 there; eased since | 8 | 1, 2 |
| Pour Night | Gus hits harder, and 14 as he pours | 17 | 23 | 8 | 1, 2 |
| Benny's Envelope | Benny hits harder | 24 | 29; eased a little since | 12 | 1, 2 |
| Soldier Dace | Dace hits harder, and 12 as he ties you up | 6 | 9 | 12 | 0, 0 |
| The Bailiff Calls | 24 a turn and 10 more a tag | 18 | 20 | 8 | 1, 1 |
| The Midnight Incline | Ashworth hits harder, and 18 from behind his friends | 38 | 39 | 8 | 2, 2 |
| The Ashworth House | 7 harder each turn, his blows heavier, and 16 behind the glass | 15 | 40 | 7 | 0, 2 |

Soldier Dace has 210 health on Hard since 2026-12-24, 176 before: once he has been told, any symbol goes on him too, each worth 6 of it, and the 34 more are there so that he is no cheaper for it (`MEN` in `packages/content-noir/src/level.ts`).

**Half your Block, 2026-12-25.** A deck that stops every blow stopped these two as well: played with care, six of thirteen strong boards paid Dace or the Bailiff 3 health or less. So on Hard each 2 of your Block stop 1 of their blows, and everybody else in the room meets it whole (`halfStopped` in `packages/content-noir/src/dsl.ts`). Dace's numbers are the ones above. At the Bailiff the rule stands in the place of the heavier blow: 22 with nothing in writing where it was 29, and 20 a turn and 8 more a tag where it was 24 and 10. The quick player, the same boards before and after, health lost:

| Fight | Decks | Fights | Before | After | At 5 or less | Lost |
| --- | --- | --- | --- | --- | --- | --- |
| Soldier Dace | strong | 20 | 9.6 | 21.9 | 9, 2 | 0, 1 |
| | middling | 14 | 11.5 | 20.7 | 3, 1 | 0, 1 |
| The Bailiff Calls | strong | 18 | 30.4 | 38.3 | 4, 1 | 1, 3 |
| | middling | 18 | 31.2 | 30.3 | 4, 4 | 2, 2 |

Each board was dealt twice. Played with care on one deal, six strong boards paid Dace 7.3 and then 16.3, and seven paid the Bailiff 11.7 and then 14.6. The fights are no longer than they were.

The County Recorder and Matron Pruce take symbols the same way since then, each worth 12 of their health, as everybody in Act 3 stands that much longer. So on Hard he has 2.1 times his printed health (1.6 before) and she twice hers (1.4): 303 to 425 and 260 to 364, by the day. At 12 a symbol and no more health both rooms were cheap (16.3 where Every Death in Harrow took 21.4 on the same ten boards).

Ashworth's Mirrors, the Wire Chief, the Croupier, the Mayor's Special and Pruitt's court were raised too and moved by 4 health or less, up or down, on 4 to 8 boards each. The Special and the Croupier went up once more after that (his rake on black), and those two last steps have not been measured.

**Whole runs since.** Both settings play on from the same first fight of Act 2, on Hard:

| Who plays | Won before | Won now |
| --- | --- | --- |
| The strongest | 3 of 4 | 3 of 4 |
| A person's habits | 5 of 9 | 6 of 9 |
| The quick player | 8 of 18 | 5 of 18 |

These are far fewer than thirty, and they do not show that Hard is where it should be. What they do show is the cost: a hard case or a boss took the first two players 9 health a time before (108 fights) and 12 now (98), and cost them nothing 43 times in 100 before and 34 now. Expect Hard to be still easier than wanted, until thirty runs of each say otherwise.

**The last blow and the newcomers, 2026-12-23.** Both settings play on from the same first fights of Act 2, on Hard. Before is that day's build without either.

| Who plays | Won before | With the last blow | With both, on seven of these starts |
| --- | --- | --- | --- |
| The strongest | 2 of 7 | 4 of 7 | 2 of 4 |
| A person's habits | 2 of 6 | 3 of 6 | 2 of 3 |

So few runs cannot show whether either makes a run harder to win, and no hit was raised with them. The strongest stands near half. A person's habits stand near half too, and a third is wanted. In the ordinary cases of Act 2 the strongest lost 5.8 health a fight before and 7.7 with the last blow (31 fights each), and in those of Act 3 14.5 and 13.0 (24 each). Seventy fights of Act 3 were then played on the same boards without and with the newcomers' tricks and the three men at it on turn 1: 10.9 health a fight without, 10.6 with, one fight lost of the seventy. They change what you do in a turn and not what a fight costs.

**The Last Rally, 2026-12-23.** The strongest player on the same boards each time, on Hard, each fight begun as that run came to it: twelve strong decks and twelve middling ones, 43 to 87 health. Health lost a fight; no fight was lost.

| The Last Rally with | Strong decks | Middling decks |
| --- | --- | --- |
| No last blow | 2.3 | 3.7 |
| The last blow | 5.0 | 7.6 |
| None from somebody who showed none as your turn began | 2.4 | 5.9 |
| And the Torpedo of turn 2 coming in with his drum to load (`hardAtIt`) | 3.1 | 3.3 |
| One Torpedo at a time (`upTo: 1`), the last three still together, the second Union Man a move ahead of the first (`skip: 1`) | 2.1 | 7.2 |
| The squad one at a time from turn 2 on, the second Union Man two moves ahead: **as it stands** | 3.2 | 6.3 |
| The same with the Goon before the second Torpedo, left out | 3.3 | 5.6 |
| The last three together and no sooner than on Regular, left out | -0.5 | not counted |
| Everybody who comes in getting ready first, left out | not counted | -0.1 |

With the hall of the fourth row the average was right and the worst turn was not: a deck that had put nobody down met all seven at once, and they swung for 90 on turn 3 (two Picket Signs, two Torpedoes' bursts, the Dick and the Goon). With one Torpedo at a time that was 57 to 62, and most strong decks had won as the last three came in. As it stands the Dick comes with the first Torpedo on turn 2, the second Torpedo on turn 3 and only if the first is down by then, and the Goon on turn 4 (on Regular on turns 4 and 5). An untouched hall swings for 33 on turn 2, 37 on turn 3 and 58 to 63 on turn 4, and five strong decks of twelve lose something where two did. The Goon came last because a Grab on turn 3 leaves you Exposed for the 62 of turn 4, which makes 93. The second Union Man's place in his round and the cap on Torpedoes count on Regular too. So look at the worst turn of a room beside its average (what comes if nobody is down yet), and keep it at about 60 or less.

What each hard case of Act 3 takes from the strongest now, on six boards each: The Bailiff Calls 0, The Undertaker 1, The Other Mr. Sloane 6, The Quiet House 8, The Athenaeum Choir 9, Every Death in Harrow 14, Ashworth's Mirrors 15, The Croupier 29. The first two were the ones to give more to, and the Croupier the one to leave alone.

What the tricks of 2026-12-23 (the box, the Habit, the drink with its energy, the page, the lamp a turn later, Matron Pruce up sooner) cost the strongest, each room beside itself on the same boards, before and after: The Bailiff Calls 2.8 and 0 (6 boards), The Undertaker 8.0 and 11.1 (8), The Quiet House 6.8 and 5.2 in a turn less (5), Every Death in Harrow 9.8 and 10.2 (4), and The Croupier has the 3 Drunk he had and gives an energy with them, which is not measured (5 Drunk took 32.9 and 4 took 29.4, where the old room took 25.2, on eleven boards); of the ordinary cases The Midnight Reading 5.0 and 2.5 (8) and The Steward's Report 1.2 and 0.5 (11). They change what you decide, and hardly what a fight costs. The Steward's Report is still a walk for a strong deck: it beats everybody there in ten fights of twelve, so who comes in with a step seldom meets it. The strongest stopped the drink 5 times of 10 at 4 Drunk and 7 of 10 at 5. In Every Death it stopped 1 move of 13, page and lamp together, and with the page at 2 less energy 1 of 15, where the room took 14.3 and not 10.8 (twelve boards). It never stopped Crale's nail (0 of 11).

**Three rooms of 2026-12-24.** The strongest player on Hard, the same boards before and after, dealt once after the change. The Croupier, his wheel opening again and the stake for the drink: 8.9 and 13.6 on eight boards, in 5.3 and 4.9 turns; he stopped the raise 2 times of 7. A red took 14 and 26 an energy then, and 14 more once raised: 80 for a two-energy card, the one blow in the room that ended a healthy run, and a hand with no lens, key, draw or Block had no answer to it. It takes 20 and 20 since, 34 and 20 raised, so a one-energy card costs what it cost and a two-energy one 74 (not counted). Every Death in Harrow, the page with a Lamplighter and the callers one at a time: 21.8 with one fight lost and 15.0 with none on eight boards, 18.6 on all twelve after it; page and lamp together were stopped 8 times of 21, where it had been 1 of 12. What stopping the page was worth on three boards: 16 health lost by it, 4.5 won, nothing. The Midnight Reading: 4.7 and 4.7 on twelve, the same fights to the card, for in none of them was the usher down before the Lamplighter was due; so he has stood there from the start since: 7.1 on the same twelve, in 3.2 turns for 3.5. The four boards that paid before pay the same 14 each, and the eight that paid nothing pay 4. He was stopped 12 times of the 24 he could be. Decks quick with symbols still had the case shut on turn 2 before he cost them a thing (seven of ten meetings), so on Hard there is a third step since, and each opens the turn after the one before it: three turns at least, for 13 symbols where it asked 14. On the same twelve it takes 8.3 in 3.5 turns, none of them cracked before turn 3, and nobody is lost. With the last step alone opening a turn later it took 9.2 in 3.3, and a deck that laid ten symbols on turn 1 was still out on turn 2. Eight boards dealt once tell a room that has turned over, and not a few health.

**Exposed on you in a full room, 2026-12-24.** Each of these is what a room swings for on Hard if nobody in it is touched. In Five Chairs Mr. Lindauer's look left you 2 Exposed, and the turn after it every blow in the room hit half harder: over all orders of the chairs 40 on turn 3 and 55 on turn 4, but 88 and 121 at worst, and one order went from 25 to 96 in a turn. It took 20.0 from the strongest in ten meetings and ended two runs that came in with 74 and 64 health, while four of the ten cost nothing. His look shakes you now, and the Barber's razor counts his friends on their feet and not the turns: 26 and 36, 54 and 76 at worst, and 9.6 health in 18 meetings of twelve decks. The Reading Room had the same in it: the Lamplighter who comes in as turn 1 ends left you 2 Exposed in a room that is full already, so late in the act it hit for 166 on turn 2, and from day 5 for 139, where it is 111 and 93 now. It cost the strongest 14.4 in whole runs before. Before the decks that fourteen strong runs brought to it, two deals each, it took 6.4 and ended one fight, and takes 3.7 now and ends none; before ten strong decks of an older build 11.6 and 11.2, the dearest 60 and 46. The turn that killed is gone, and the room is light for a strong deck now: 20 of the 28 cost nothing. What is still dear in it is to close it under everybody's last blow: one deck paid 46 of its 47 for that on turn 2, by its own choice. If it is to ask more, then on its first turn and not again on its second. So give nobody Exposed on you in a room where three others are about to swing.

**Five rooms that paid for staying, 2026-12-25** (`staying.md`). The Pot, Dunphy's, The Funhouse, Five Chairs and Around the Block give nothing more for a turn more. What closing at once left before and after, on the same boards of whole runs: The Pot $35 and $37 (8 boards), Dunphy's $6 lost and $16 won (8), The Funhouse 49 and 50 health (13, on Hard), Around the Block 48 and 52 (13, on Hard), Five Chairs 54 and 52 (11, on Regular; Hard is as it was). The rows of the first two of Act 3 in the tables below are of the old rules.

**The Midnight Reading, who still stands on turn 3, 2026-12-24.** Strong decks felled everybody there by turn 2 or 3, and with the last of them the meeting was over: 2.4 health in ten meetings, seven of them free, so neither a longer case nor a heavier blow reached them. Five ways were played by the quick player on the same boards, six of runs that were won with health to spare and six of runs that were lost in this act (health lost, turns). As it was: 1.8 in 3.2, and 15.3 in 4.0. Somebody more, a Dead Man who comes in as Merrill falls, or once nobody is left who hits: 14 to 17 in 5.3, and 17 to 24 in about 6, with single fights of 54 and 72 over eight and nine turns. As the first man falls, whoever it is: 9 on three strong boards, and 58 on two middling ones that pay 11. The Usher and the Lamplighter with half as much health again: 10.8 in 3.5, and 18.5 in 4.3; with twice as much, 20.3 and 32.5 with one lost. The Usher and Merrill with half as much again, which it has: 12.2 in 3.8, and 11.8 in 4.5, no turn over 29. On a seventh strong board it took 43. Four strong decks of six then ended it by the case, where two had. A deck that fells or stops one man a turn still leaves on turn 3 without a scratch. So where everybody is down too soon, give the ones who are there a second full hand to stand, and not the room another man: he comes to the slow deck too, and it is the slow deck that is still there to meet him. Twelve boards of older runs, some of them lost ones, had said 8.3 for the room the players left for 2.4: for a strong deck, count on decks that won. The players' next twenty meetings, with the health in, took 8.7 in 3.5 turns where it had been 4.3 in 3.1, and somebody stood on turn 3 in 19 of them; nine still cost nothing. Heavier blows were then tried by hand, half as much again for the Usher and the Lamplighter. They did not reach a strong deck, which had stopped or felled both by turn 2. On a middling board that had no such card the Usher alone made 12 health into 36, in the same four turns and with the same cards. He has 88 health and nothing in the room stops him, so a heavier blow of his is a bill. The Lamplighter has 52, and any lips stop him, so his alone went up, from 22 to 33. That was played by hand on a few boards and is not counted yet.

**Lot Thirty-One and The Reading Room, without the last blow, 2026-12-24.** On three boards each the strongest lost 17 a fight in the Lot and 10 in the Reading Room, more than most hard cases of the act take, and the last blow as the case closes was 28 of the 51 health there and 10 of the 29 here. An ordinary case closes with people on their feet, and a hard one with its man on the floor, so these two full rooms swung once more than a hard case does. Nobody has a last blow in them now (`lastBlows: false`). Nothing else in the Lot doubles: 20 a turn while the lot is open, 40 once it is sold, and an Usher more each turn after that, two at most. An older count of it, of 22 meetings, has 12.

**The Reading Room, a first turn that asks something, 2026-12-24.** With the last blow gone the room cost most strong decks nothing and a few of them everything at once: the strongest closed it on turn 1 or 2 on eight boards of twelve before anybody had swung, and one of the others lost 80 on turn 2, where 111 stood waiting. On turn 1 he played nothing in one fight and sat on up to eight cards in another, for the fire took one of them and that was a card he was glad to lose. So on Hard the fire takes one card you keep and hits you for 8 for each other one, and those who came on turn 2 come on turn 3 (`hardTurn`). The same twelve boards before and after: 12.2 and 7.5 health, 2.5 turns both, no fight lost, and the most in one turn 80 and 24. His first turn is another on eleven of the twelve: he puts down eight cards where it was four, spends the whole hand and gives up a book, has both Lamplighters down and the fire out, or pays 17 to 24 and keeps what he wants to close with. Twelve middling boards, played by habit: 6.4 and 7.8. Tried and left:

- Each Lamplighter burns a card, and *Find the missing men* asks 1 more for each: 5 became 7, 10 and 12, and a deck with 47 health that closes on turn 2 as it stands was dead on turn 4. Whatever makes a full room longer is paid in the full room.
- The same, and a Lamplighter with a card in his hands doesn't swing: 1.1 health. Whoever draws eight always has three to spare, so it was no choice. At half a blow: 9.3, all of it in two decks, one of them lost.
- 6 for every card, the one that burns too: 8.3 from the strong and 11.6 from the middling. A hand with only a Hangover left paid as well, and nothing can be done about a Hangover.
- 4 for every card with the wave still on turn 2: 14.8, and 67 in one turn.

**Nobody Move, a first turn for whoever hits, 2026-12-24.** Pike stands behind the clerk while he is calm, and a hit on him lands on her. Until now nothing opened the way but a card that shakes him or her own way out, two or three turns with one spend a turn, so a hand of hits had no use on turn 1. Now the hit that lands on her shakes him, and the rest of that turn's are his. Every number of the case stands as it was. Hard, the same boards before and after, dealt once:

| Nobody Move | Lost a fight | Fights at nothing | Fell | Turns | She got away | Something landed on him on turn 1 |
| --- | --- | --- | --- | --- | --- | --- |
| the quick player, 54 boards, before | 14.2 | 13 | 1 | 6.3 | 34 | 19 |
| after | 16.0 | 9 | 1 | 6.2 | 40 | 39 |
| the strongest, 14 boards, before | 16.6 | 2 | 0 | 5.3 | 10 | 8 |
| after | 16.9 | 4 | 0 | 5.6 | 11 | 11 |

Fight by fight the quick player's difference is 1.7, give or take 1.9, so it cannot be told from none. The peak is turn 4 both times, his 35 with his driver's 18 beside it. *Get him talking*, 5 symbols for 2 Shaken, is filled in 41 fights of the 54 and 8 of the 14, so it stays as it is.

**The Undertaker, 2026-12-24.** The strongest player on Hard on twelve boards, seven of strong decks and five of middling ones, 46 to 101 health, dealt twice. Health lost a fight over the 24; no fight was lost.

| The Undertaker | Lost a fight | Fights at nothing | The dearest |
| --- | --- | --- | --- |
| before | 6.3 | 13 | 33 |
| with the 2 more on his box beside the card | 11.8 | 9 | 39 |
| and sons sent home not counted | 5.1 | 11 | 21 |
| and his blow at 18, not 14 | 6.5 | 13 | 52 |
| and at 22 | 6.6 | 10 | 24 |
| and the card out of your hand, the best one left as the turn ends | 4.7 | 11 | 22 |
| that card the best you begin the turn with, taken as you play it, and 12 more for every man beaten, not 8 | 3.3 | 17 | 22 |

The last row is the form as it stands, and it asks less than any other here: 17 of the 24 fights cost a strong player nothing. The strongest leaves the sons standing, reads the register, and has the card he played back free when the box opens. What the 12 asks is whether to sweep the room with that card before the register is read: on one strong board that is 28 health, and waiting a turn is none.

The Other Mr. Sloane was tried in two more ways on twelve boards the same night, and neither asked a strong deck anything: he plays the best hit of your deck again each turn (1.7 health a fight, before it 3.2), and he plays a card for each you play but one (0.5). What made the difference was that he never got to act: a full drawer made him Hesitate and a boot stopped him, and a strong deck has both by turn 2. Without those two, with your Block standing in front of him until the signature is full, and three cards a turn on Hard, he takes 8 from the strongest where he took nothing (100 health over 12 boards, none lost, the dearest 36). Since then your Grit is not in the cards he plays, and the quick player loses 11 to him on the same boards (`fights.md`, 58).

**Whole runs on Hard on 2026-12-22**, when the table was new (528b4ca99). Before is that morning, without it.

| Who plays | Won before | Won now | Lost now in Act 1, 2, 3 |
| --- | --- | --- | --- |
| The strongest | 25 of 32 | 14 of 28 | 1, 6, 7 |
| A person's habits | 24 of 33 | 16 of 26 | 1, 3, 6 |
| Never looks ahead | not read | 2 of 40 | 7, 21, 10 |

One who never looks ahead was where he should be. The strongest player was at the top of his band or a little over it, and one with a person's habits won about twice as often as he should. The two play a fight in exactly the same way and differ only between fights, so harder people move both rows together: taken as one, they won 30 of 54.

**Health a fight takes in those runs**, the mean over all of them, before and now. In brackets: how many fights, and how many of them ended the run.

| Act | Kind | The strongest, before | now | A person's habits, before | now |
| --- | --- | --- | --- | --- | --- |
| 1 | ordinary | 5.0 (69, 0) | 4.5 (154, 0) | 5.0 (44, 0) | 4.8 (142, 1) |
| 1 | hard | 8.1 (15, 0) | 9.9 (41, 1) | 10.3 (30, 0) | 8.9 (71, 0) |
| 1 | boss | 16.0 (12, 0) | 10.2 (27, 0) | 15.4 (10, 1) | 8.7 (27, 0) |
| 2 | ordinary | 5.2 (62, 1) | 9.7 (130, 2) | 3.8 (41, 0) | 7.7 (126, 0) |
| 2 | hard | 6.6 (25, 0) | 7.4 (48, 0) | 8.1 (27, 0) | 6.9 (61, 0) |
| 2 | boss | 11.6 (11, 1) | 11.1 (25, 4) | 13.6 (9, 0) | 9.6 (27, 3) |
| 3 | ordinary | 6.6 (44, 0) | 8.6 (90, 3) | 3.7 (39, 1) | 8.7 (93, 2) |
| 3 | hard | 7.7 (26, 1) | 12.4 (59, 3) | 5.3 (27, 1) | 9.6 (59, 0) |
| 3 | boss | 8.4 (9, 1) | 20.7 (15, 1) | 18.5 (6, 1) | 21.9 (20, 4) |

**Every fight of Acts 2 and 3**, softest first by what it costs now. Health is the mean for one who never looks ahead / a person's habits / the strongest; the turns and the ends are of the last two. Now is every fight played on the numbers it had on 2026-12-22, in whole runs and on boards of real runs. Most have two to fifteen fights, so read a row as soft, fair or dear and no finer.

| Fight | Act | Kind | Health before | Turns | Ends | Health now | Turns | Ends |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Coffee in the Jungle | 3 | ordinary | -1 / - / -1 | 3.0 | cracked 3, passed 2 | - / - / -6 | 3.0 | cracked 3 |
| The Funhouse | 3 | ordinary | 14 / 0 / 0 | 2.8 | cracked 3, passed 7 | 44 / -1 / -5 | 3.8 | cracked 7, passed 9 |
| The Raid Wagon | 2 | ordinary | 0 / - / 6 | 3.5 | cracked 2, passed 2 | - / - / 0 | 3.0 | cracked 2, passed 1 |
| After Hours at Lindauer's | 3 | ordinary | 8 / 0 / 6 | 4.0 | cracked 1, passed 2 | 0 / 0 / 0 | 3.4 | cracked 4 |
| Five at Table | 3 | ordinary | - / - / - | - | - | 1 / 0 / 0 | 2.8 | cracked 4, passed 4 |
| Crates Off the Molly B. | 2 | ordinary | 13 / 0 / 15 | 3.8 | cracked 3, passed 2, lost 1 | 14 / 4 / 0 | 2.5 | cracked 8, passed 3 |
| Glass Plates | 2 | ordinary | 13 / - / 10 | 4.0 | cracked 3, passed 1 | 47 / - / 1 | 3.3 | passed 3 |
| The Toll on Hill Road | 3 | ordinary | - / - / - | - | - | 0 / 2 / 0 | 4.8 | cracked 13 |
| On the Book | 2 | opening | 10 / 54 / 4 | 3.7 | cracked 3, passed 3 | - / - / 1 | 3.0 | cracked 2, passed 1 |
| Rats in the Coal Cellar | 3 | ordinary | 19 / - / 6 | 3.2 | passed 5 | - / - / 1 | 3.3 | cracked 2, passed 1 |
| The New Lamp | 3 | ordinary | 15 / 2 / 14 | 3.6 | cracked 9, passed 3 | 0 / 0 / 3 | 3.3 | cracked 7, passed 8 |
| The Other Mr. Sloane | 3 | hard | 3 / 3 / 0 | 4.0 | cracked 8 | 2 / 1 / 4 | 4.2 | cracked 14, lost 1 |
| The Old Man's Last Box | 2 | ordinary | 2 / - / 0 | 3.5 | cracked 2 | 4 / 18 / 0 | 5.9 | cracked 7 |
| The Last Car Up the Hill | 3 | ordinary | 0 / - / 2 | 3.0 | cracked 3, passed 2 | 8 / 3 / 2 | 2.6 | cracked 5, passed 6 |
| Going Up | 2 | ordinary | 11 / - / 6 | 5.0 | cracked 8 | - / - / 3 | 4.7 | cracked 1, passed 2 |
| The Undertaker | 3 | hard | 12 / 8 / 8 | 3.2 | cracked 13 | 25 / 1 / 5 | 3.6 | cracked 16 |
| The Hill Account | 2 | ordinary | 10 / 0 / 13 | 3.3 | cracked 2, passed 4 | 18 / - / 3 | 3.4 | cracked 1, passed 4 |
| Section Four | 2 | opening | 3 / 1 / 1 | 4.2 | cracked 25 | 5 / 3 / 4 | 4.5 | cracked 124 |
| A Truck Off Pier Nine | 3 | ordinary | 17 / - / 8 | 3.3 | cracked 4 | - / - / 4 | 4.0 | cracked 3 |
| The Client Wants to Go | 3 | ordinary | - / - / - | - | - | 12 / 2 / 5 | 5.6 | cracked 9 |
| Last Call at the Gilded Bell | 2 | ordinary | 5 / 0 / 0 | 2.5 | cracked 4, passed 2 | 0 / 0 / 6 | 2.7 | cracked 3, passed 3 |
| The Wire Chief | 2 | hard | 1 / 8 / 4 | 3.8 | cracked 12 | 13 / 4 / 5 | 4.3 | cracked 16 |
| The Midnight Reading | 3 | ordinary | - / - / - | - | - | 6 / 5 / 3 | 3.9 | cracked 6, passed 6 |
| Rye on the Trolley | 2 | ordinary | 3 / - / 9 | 3.8 | cracked 2, passed 2 | - / - / 4 | 3.0 | cracked 3 |
| The Civic Improvement Ball | 3 | opening | 8 / 1 / 3 | 2.9 | cracked 10, passed 3 | - / 14 / 0 | 3.0 | cracked 2, passed 1 |
| The Quiet House | 3 | hard | 23 / 11 / 12 | 4.3 | cracked 5, lost 1 | 18 / 0 / 9 | 4.3 | cracked 10 |
| The Judge's Private Bottle | 2 | ordinary | - / - / - | - | - | 2 / 0 / 7 | 3.6 | cracked 17 |
| Benny's Envelope | 2 | hard | 5 / 1 / 2 | 6.0 | cracked 8 | 18 / 6 / 4 | 5.8 | cracked 24 |
| Coffee on the Picket Line | 2 | ordinary | 7 / - / 2 | 3.0 | cracked 2, passed 2 | 4 / 0 / 7 | 3.6 | cracked 3, passed 2 |
| The Pit Mouth | 2 | ordinary | 9 / - / 2 | 3.8 | cracked 2, passed 3 | - / - / 6 | 4.0 | cracked 1, passed 2 |
| Both Sides of the Street | 2 | late | - / - / - | - | - | 11 / 5 / 7 | 3.9 | cracked 19 |
| Bread over the Wall | 2 | ordinary | - / - / - | - | - | 6 / 6 / 6 | 2.9 | cracked 22, passed 4 |
| Yes or No, Mr. Sloane | 2 | hard | 6 / 4 / 15 | 3.9 | cracked 10 | 14 / 5 / 6 | 3.9 | cracked 71 |
| The Wrong Husband | 3 | ordinary | 0 / 2 / 4 | 3.9 | cracked 11, passed 1 | - / 0 / 8 | 2.8 | cracked 3, passed 1 |
| Around the Block | 3 | ordinary | 8 / 0 / 2 | 3.1 | cracked 3, passed 4 | - / - / 6 | 3.0 | cracked 1, passed 2 |
| Dutch Albrecht's Funeral | 2 | ordinary | - / - / - | - | - | 11 / 4 / 7 | 2.7 | cracked 2, passed 10 |
| The Night Exchange | 2 | opening | - / - / - | - | - | 10 / 3 / 9 | 4.9 | cracked 35 |
| The Croupier | 3 | hard | 11 / 4 / 1 | 3.5 | cracked 12 | 0 / 6 / 7 | 4.8 | cracked 12 |
| Air | 2 | ordinary | - / - / - | - | - | 21 / 15 / 4 | 3.7 | cracked 21, lost 1 |
| The Shell Game | 3 | ordinary | 7 / - / 0 | 2.8 | cracked 2, passed 3 | - / - / 7 | 3.3 | cracked 2, passed 1 |
| Too Heavy | 2 | ordinary | - / - / - | - | - | 17 / 5 / 9 | 4.7 | cracked 15 |
| Soldier Dace | 2 | hard | 18 / 11 / 9 | 5.5 | cracked 17 | 11 / 8 / 8 | 4.7 | cracked 77 |
| The Steward's Report | 2 | ordinary | 12 / 0 / 1 | 2.8 | cracked 7, passed 1 | 14 / 2 / 11 | 4.1 | cracked 8, passed 10 |
| Everybody Sit Down | 2 | ordinary | - / - / - | - | - | 0 / 0 / 10 | 3.4 | cracked 2, passed 3 |
| Knock Three Times | 2 | ordinary | 0 / 6 / 8 | 4.1 | cracked 4, passed 3 | 20 / 16 / 7 | 2.9 | cracked 8 |
| The Reading Room | 3 | midpoint | 21 / 4 / 8 | 3.3 | cracked 10, passed 9, lost 1 | - / - / 8 | 2.8 | cracked 14, passed 5, lost 1 |
| The Other Detective | 2 | ordinary | 6 / 1 / 3 | 3.2 | cracked 10 | 11 / 9 / 7 | 3.9 | cracked 7 |
| Forty Men at the Pay Window | 3 | ordinary | 13 / 3 / 3 | 3.8 | cracked 8, passed 2 | - / - / 8 | 3.7 | cracked 6 |
| Five Chairs | 3 | opening | - / - / - | - | - | 8 / 7 / 10 | 5.8 | cracked 18, passed 3 |
| The Last Rally | 2 | late | 17 / 7 / 9 | 3.0 | cracked 15, passed 9, lost 1 | 20 / 11 / 6 | 3.3 | cracked 14, passed 19 |
| The Long Drift | 2 | ordinary | - / - / - | - | - | 0 / 0 / 12 | 4.0 | cracked 7, passed 1 |
| Ten Cards | 3 | ordinary | 16 / 5 / 8 | 3.1 | cracked 10 | 36 / 8 / 9 | 3.1 | cracked 11 |
| Walk Tuesday Home | 3 | ordinary | - / - / - | - | - | 0 / 9 / 9 | 4.5 | cracked 10 |
| Coyle's Furnace | 2 | hard | 40 / 9 / 11 | 5.6 | cracked 11 | 39 / 9 / 9 | 4.8 | cracked 12 |
| The Bailiff Calls | 3 | hard | 5 / 1 / 2 | 4.2 | cracked 9 | 15 / 7 / 12 | 5.0 | cracked 14 |
| Rosa Hears Things | 2 | ordinary | 18 / - / 2 | 3.0 | cracked 5, passed 1 | 5 / 0 / 14 | 3.3 | cracked 4, passed 2 |
| The Mayor's Special | 2 | boss | 21 / 14 / 13 | 5.4 | cracked 11, lost 1 | 28 / 9 / 11 | 4.2 | cracked 50, lost 5 |
| One of Each | 2 | ordinary | 33 / 2 / 3 | 3.6 | cracked 5, passed 5 | 33 / 14 / 8 | 3.8 | cracked 9, passed 1 |
| Ashworth House | 3 | boss | 15 / 44 / 13 | 8.3 | cracked 7, lost 1 | 0 / 15 / 3 | 4.7 | cracked 10 |
| Election Night | 2 | boss | 9 / 44 / 15 | 5.7 | cracked 7 | 26 / 9 / 11 | 5.6 | cracked 34, lost 5 |
| The Bag Man | 2 | ordinary | 6 / - / 4 | 3.3 | cracked 2, passed 2 | 29 / - / 10 | 3.0 | cracked 1, passed 2 |
| The Women at the Gate | 2 | midpoint | 1 / -1 / 3 | 3.4 | cracked 8, passed 3 | 16 / 9 / 12 | 3.7 | cracked 18, passed 3 |
| Rye Under the Bread | 2 | ordinary | 3 / - / 5 | 3.8 | cracked 4 | - / - / 11 | 3.0 | cracked 3 |
| Ashworth's Mirrors | 3 | hard | 9 / 9 / 0 | 4.5 | cracked 13 | 22 / 10 / 16 | 4.9 | cracked 17 |
| Pour Night | 2 | hard | 37 / 10 / 6 | 5.5 | cracked 14 | 21 / 14 / 11 | 4.8 | cracked 46 |
| Sluice Gate Nine | 2 | boss | 3 / 6 / 14 | 7.4 | cracked 11, lost 2 | 22 / 11 / 15 | 5.6 | cracked 53, lost 4 |
| The Dead Cart | 3 | ordinary | 0 / - / 2 | 3.3 | cracked 4 | 3 / 15 / 13 | 3.2 | cracked 9, passed 1, lost 1 |
| Grudge Night | 3 | ordinary | - / - / - | - | - | - / 3 / 17 | 3.2 | cracked 6, passed 3 |
| Down Number Nine | 2 | midpoint | 1 / 2 / 12 | 4.2 | cracked 9, passed 9 | 31 / 11 / 17 | 3.4 | cracked 39, passed 9, lost 1 |
| Lot Thirty-One | 3 | midpoint | - / - / - | - | - | 13 / 17 / 13 | 4.4 | cracked 15, lost 1 |
| The Powder Shed | 2 | ordinary | 18 / 6 / 9 | 3.8 | cracked 2, passed 4 | 49 / - / 15 | 3.0 | cracked 2, passed 1 |
| Nobody Move | 2 | hard | 17 / 9 / 7 | 5.5 | cracked 8 | 29 / 13 / 19 | 6.6 | cracked 43 |
| The League's Free Clinic | 3 | ordinary | 5 / 20 / 27 | 3.0 | cracked 8 | 9 / 19 / 14 | 2.1 | cracked 16, passed 1 |
| The Breakwater Light | 2 | ordinary | 22 / - / 18 | 4.2 | cracked 4, passed 2 | 13 / - / 16 | 2.2 | cracked 4, lost 1 |
| Dead Letter Office | 3 | ordinary | -6 / 0 / 14 | 3.4 | cracked 3, passed 4 | 24 / 17 / 17 | 3.4 | cracked 6, passed 1 |
| The Numbers Man | 2 | ordinary | 0 / - / 11 | 4.0 | cracked 3, passed 1 | 17 / 21 / 16 | 3.2 | cracked 6, passed 2, lost 2 |
| The Wake at the Anchor | 2 | ordinary | 2 / - / 2 | 3.5 | cracked 3, passed 1 | - / - / 19 | 4.0 | passed 3 |
| The Paddy Wagon | 3 | ordinary | 0 / - / 0 | 2.4 | cracked 3, passed 2 | - / - / 21 | 2.7 | cracked 3 |
| Every Death in Harrow | 3 | hard | 5 / 6 / 12 | 5.7 | cracked 8, lost 1 | 54 / 23 / 19 | 5.1 | cracked 15, lost 1 |
| The Roxy | 2 | ordinary | - / - / - | - | - | 17 / 19 / 24 | 2.7 | cracked 19, passed 12 |
| The Athenaeum Choir | 3 | hard | 17 / 1 / 2 | 4.9 | cracked 14 | 38 / 22 / 23 | 4.7 | cracked 17, lost 1 |
| The Man in the Rain | 3 | ordinary | 8 / - / 6 | 3.0 | cracked 4, passed 1 | 47 / 27 / 24 | 3.4 | cracked 5, passed 3 |
| Stop the Presses | 3 | ordinary | 7 / - / 13 | 3.8 | cracked 3, passed 1 | - / 42 / 18 | 4.0 | cracked 3, passed 4, lost 1 |
| Pruitt Against the Ashworth Trust | 3 | boss | 17 / 0 / 21 | 4.8 | cracked 6, lost 2 | 45 / 18 / 35 | 4.8 | cracked 23, lost 6 |
| The Midnight Incline | 3 | boss | 0 / 12 / 5 | 3.6 | cracked 10 | 43 / 26 / 30 | 3.9 | cracked 14, lost 4 |
| The Wake for Augie Sloane | 3 | opening | - / - / - | - | - | - / - / 29 | 2.8 | cracked 1, passed 3, lost 1 |
| Strand at My Door | 3 | ordinary | 1 / 0 / 3 | 4.4 | cracked 9 | - / 48 / 23 | 6.3 | cracked 2 |
| Two Drunks Swinging | 3 | ordinary | 0 / - / 5 | 2.4 | cracked 4, passed 1 | - / - / 30 | 3.0 | cracked 2, passed 1 |
