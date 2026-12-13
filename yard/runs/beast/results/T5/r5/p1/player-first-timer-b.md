# T5 r5 p1: player-first-timer-b

Seat: a first-timer who has read only the front page. Game `beast` (the cage, T3 round 5's mechanic), Hard, dev seeds 1000073 and 1000080.

## What I played

- **Front page.** The manual's "Before you start", "Cage" and "Dare" (rules 1 to 22), built with `pnpm wiki:manual --game beast`. Before run 1 I read nothing else: no Cards, Relics, enemies, Glossary, source, bible, forks or jobs.
- **Tools.** `play:session new`, `show`, `act`, `summary` only. No `forecast`, `turns` or `replay` while playing.
- **Run 1** (seed 1000073, as decided, blind): won. 8 fights, lowest health 30/70, ended 35/70 with 22 prize money, deck 19, trophies Party Popper, The Biscuit Tin, Mixed Bag. Two Hard fights taken.
- **Run 2** (seed 1000080, `--arm left:cornered-half`, after reading the forks and the job): won. 8 fights, ended 25/70 with 44 prize money, deck 20, trophies The Old Padlock, The Bullhorn. A bars-and-Block deck with two Last to Leave and A Hundred Days.
- **Logs.** Turn by turn, with why: `run/notes/T5-r5p1-player-first-timer-b.md`. Session folders `run1/`, `run2/` and the counter `count.py` are in my scratch folder. Line numbers below are `[N]` of the run named.
- **Model runs:** none.

## Mechanic actions used

| Action | Run 1 | Run 2 |
|---|---|---|
| Turn ends: door shut free | 12 | 13 |
| Turn ends: door held (health paid) | 4 (32 health, 16 bars short) | 1 (4 health) |
| Turn ends: cage empty | 5 | 8 |
| Bursts | 0 | 0 |
| Bar cards (Put Up Bars, Squeeze In, Lean In Hard, Lean on It, Last to Leave) | 23 | 29 |
| Aimed scares (Surprise!, Jump Scare, The Unboxing, Found You!) | 27 | 24 |
| Loud alone or spread (Hello, Everybody!, Bump in the Night, Slam the Door, You Won a House!) | 16 | 13 |
| Duck: calmed panic / Block only | 9 / 3 | 6 / 6 |
| Dares taken / won | 0 / 0 | 3 / 3 |
| Hype read (The Unboxing with The Biscuit Tin) | 4 | 0 |

- Every fight ended. Fights took 2 to 4 turns in run 1 and 1 to 7 in run 2 (the 7 was the boss under the arm).
- Cells: run 1 one cell of three and three of two; run 2 one of three and four of two.

## Surprises (quoted)

1. Run 1 [13]: "That's two guards in one cell, with a chalk mark on the door for each of them." The header said "cells 2, each of one". Same class: [25] "It's in its cell" after three went in; [66] "They're shut in together, and they seem happier." over two cells of one; run 2 [34] "They're in a cell with the door shut." for one chair. (ask T7-close-true)
2. Run 1 [15]: Nan's scene prints after the trophy choice it introduces, and says "That was the Porter at your door." No Porter has been met in the text game. (asks T4-nan-order, T5-text-intro)
3. Run 1 [26]: "Ruth! You came back." on first sight of Ruth. (asks T7-ruth-cold, T5-text-intro)
4. Run 1 [52]: "Gus is back in his locker" closes a fight with no Gus in it. (ask T5-gus-early)
5. Run 1 [68]: "A Thousand Eyes, loose ahead: you walked past A Thousand Eyes, and what was in it climbs the stairs ahead of you to the front gate." The map had called it only "Hard fight". (ask T5-walked-hard)
6. Run 1 [35]: "You lose 12 nerve." then "You hold the door, and lose 12 health." for one loss. The front page calls my health "nerve" ("70 nerve left"), the screen "Health 70/70". (ask T4-hero-lost)
7. One count, three readings: the log says "Night Guard 1 loses 4 nerve to Hello, Everybody!", the enemy row "nerve left 8/14", the cage row "Fright 6 of nerve 14".
8. Run 1 [78]: Slam the Door with an empty cage shut nothing; only its Loud 3 landed. The card does not say so.
9. Run 1 [62]-[64]: Read Me the Rules' put-back went straight back to my hand: Party Popper's draw took the card I had just put on top.
10. Run 1 [102], run 2 [87]: the row before the boss is three or four Rests and nothing else. Every choice is the same.
11. Run 2 under the arm, [1], [6], [32], [81]: "Note: Cornered: it got out of your cage" and "It got out once." for things that never got out; they were left loose at half their nerve. At [81] the Rat Swarm read "Cornered 2" and "It got out once." while its Gnaw 5 was forecast at 10, though the note says "half again as hard for each time". As decided, run 1 [27]'s burst forecast read Baton 6 as 9 for one escape, which matches.
12. Rule 12's big noise never showed on a screen in either run, after Jump Scare, Slam the Door, Hello, Everybody! and You Won a House! (each Loud 3 or more). No card I was offered read it.

## Turns with one plain choice

- Run 1 [1]-[6]: every card in hand played; the only choice was the order.
- Run 1 [97]: the last thing was 4 short of its nerve and every loud card in hand overshot it by 11 or more. Jump Scare and a hold.
- Run 2 [89]-[93] and [111]-[114]: no scare in hand at the boss; bars and Block only.
- Run 2 [46], [73], [82], [121]: one scare finishes the room.
- Run 1 [102], run 2 [87]: the identical Rests.
- After a stop with one way on, the game goes straight into the next room (run 1 [26], [43], [69]; run 2 [61]). That is by design.

## Rules I read twice

- **Rule 7**, "The cell takes every bar, and a new cage stands. An empty cage keeps its bars." This is the rule every turn turns on: bars played on the turn a small thing is shut are lost to its cell, and bars played into an empty cage wait. I learned it by wasting four bar cards (run 1 [27]-[31], [104]-[108]).
- **Rule 5**, "its own target too": an aimed card's target takes its number and the Loud.
- **Rule 6**, "after the card that did it": a thing runs in after the whole card, so a big card can push it well past its nerve.
- **Rule 11**, Hype. It says what reads Hype, not what makes it or what it is for. I learned both from The Biscuit Tin and The Unboxing at fight 6 of run 1.
- **Rule 12**, big noise. I never found it on the screen.
- **Rules 16, 17 and 21** with two dares open (run 2 [94]-[99]). One door judged both; both won.

## The counts, read as a first-timer (LN172, LN174, LN175)

Before playing, from the front page alone, and again after run 1:

| Count | Before | After run 1 | Screen words that told me |
|---|---|---|---|
| Bars | Shut the door when they cover the push. | Clear. Raised by bar cards; a cell takes them all; an empty cage keeps them. | "Cage: X, pushing 7 against 7 bars." "End of turn: the door shuts on two." |
| Fright | Runs a thing in at its nerve. | Clear, but read three ways (surprise 7). | "Fright 6 of nerve 14; loose; in the cage it would push 5." |
| Panic | Fright past nerve; pushes harder. | Clear. Duck takes it off. | "takes 1 Fright past its nerve, and pushes 1 harder in the cage." |
| Hype | Lost. | Raised by The Biscuit Tin; makes The Unboxing frighten more. Learned from the cards, not the screen. | "Hype: 3." says nothing more. |
| The pot | Not on the front page. | Not in this build. Prize money by the square of a cell's heads took its place. | "+9 prize money", "cells 3, the biggest of three" |
| The days on the door | Not on the front page. | Not a count in this build. A Hundred Days still says "with 100 days on its door", and nothing reads the days. | none |
| Cornered, Counted | | Clear the moment each appears. | Each gets a "Note:" line. |

So Hype is understood once a reader is held, not before: The Biscuit Tin is offered at Nan's, first, before any card that reads Hype (asks T5-offer-gloss, T5-card-now). No two counts did one job in my play. Fright and nerve left are one count shown in two directions.

## The forks

Job numbers are `run/jobs/T5/r5/p0/` (40 dev seeds). Run 1 is the as-decided arm of every fork; run 2 is `left:cornered-half` and the as-decided arm of the rest.

**door-price.** Favours **two-a-bar** (inferred).
- Job: careless/reference acts of 40: two-a-bar 2/17, one-a-bar 20/34, no-held-door 0/13.
- My play: 4 holds in run 1, 32 health, a third of all I lost. Each hold ended a fight ([35], [66], [100], [127]). At [32] I weighed a hold of 20 against a turn of 10 hits and waited; at one a bar the hold would win every such turn, and bars matter less. Under no-held-door, [127] bursts the Counting Man at 76 of 75, Cornered, with 18 bars gone, at 47 health against his count; I would likely have lost run 1.
- Routes: two-a-bar keeps bar cards worth arranging for the run-in turn (Squeeze In, Steel Bars) and the hold as a finisher. One-a-bar flattens both. No-held-door makes Squeeze In and A Hundred Days the only finishers.

**cell-bars.** Favours **every** (inferred from both runs).
- Job: every 2/17 (reference health lost a won fight 15.2), needed 16/28 (13.2).
- My play: under every, the question of each turn was which things run in this turn and whether this hand holds their bars. It made the plays I liked best: run 1 [17]-[25], bars into an empty cage and one scare that ran three in for a cell of three; the boss [104]-[127], small things first on the fewest bars, then pile. It also cost most of my lost health (Two Chairs, [27]-[35], 27 health, because two bar cards in hand were held back from the guard's cell). Run 2 played The Old Padlock, which is "needed" for each fight's first door: at the boss [94]-[99] it left 23 bars after the moths, and from then the boss was pile and scare, with no bar decision left.
- Routes: every asks bars timed to the run-in turn and rewards a group cell (squared prize money, dares, Mixed Bag). Needed turns bars into a pile any deck carries and makes the slow line safer (LN179).

**hype-rule.** Favours **named** (inferred).
- Job: show 5 named, 2 aimed; makers over show 0 both.
- My play: The Biscuit Tin's Hype 3 mattered only on The Unboxing (run 1 [70], [89], [110], [115]: 15 Fright each). Under aimed, every Surprise! and Jump Scare is 3 more from one trophy that holds no place: The Biscuit Tin becomes the pick at Nan for any deck (LN139).
- Routes: named keeps the Show a route a player arranges (a Hype maker and its readers). Aimed makes Hype a flat lift for every deck.

**push.** Favours **third** (inferred).
- Job: third show 5; half every deck 0.
- My play: bars were already my limit. Half again on push makes the Counting Man about 35 and [127]'s hold about 18 short, 36 health.

**left.** Favours **nothing**, the as-decided arm (measured on one run each, inferred for the rest).
- Job: reference acts 17 under nothing, 0 under each of cornered-quarter, cornered-half and bite. No arm raises the slow player's cost with the turns (rise −2.60, −2.18, −1.42, −2.27).
- My play as decided: waiting is not safe. Loose things hit every turn (run 1 [17]-[23] waited for a cell of three, 8 health; [32] waited for bars, 10). No thing sits in the cage without a door at the turn's end, so the owner's held door (LN179) cannot happen here.
- My play under cornered-half: it changes the opening scare. Every room I kept each loose thing under half its nerve or ran it in that turn (run 2 [22]-[26] aimed at the 14-nerve guard because 6 of 14 stays under; [51]-[53]). In rooms it fired in four of seven fights and cost about 2 health each time (a hit of 4 or 5 lifted to 6 or 7). At the boss it is a race: from 37 of 75 no five-card hand reaches 75, so crossing half is forced ([105]-[110]), and each turn past half adds Cornered on top of Counted: hits 24, 16, 25, then 36 forecast. A hand with no scare ([111]-[114]) cost a whole cornered turn. Boss 42 health against run 1's 33.
- Routes: nothing leaves the slow bars line paid by plain hits. The cornered arms punish a boss whose nerve no hand clears, whatever the route; the reference player's 17 to 0 says the same.

**draw-back.** Favours **put-back** (inferred).
- Job: draw3 0 under put-back, 4 under free; show 5 and 9.
- My play: three Read Me plays. [90]-[91] I put a bar card back for the next turn's last thing, a real choice. [62]-[64] Party Popper took the put-back card straight back. Free would be a plain draw two.

**gate.** Size arms; a run cannot play them.
- My boss reading: the Counting Man threatened in both runs (LN74). Counted rose 1 a turn, hits 6, 9, 12, 17; he cost 33 and 42 health. He never idled. A first-turn kill is out of reach with these cards: 75 nerve and a push of 23.

## What felt strong, what felt flat

- **Strong.** The group cell: one Surprise! running three things in at exactly their nerve against bars set the turn before (run 1 [24]). Squeeze In, which answers rule 7 exactly. You Won a House! at the boss (run 2 [94]): every thing lost its move, and two dares won. Party Popper: nearly every card is loud.
- **Flat.** Dead hands: a hand of only loud cards with no bars on the turn things must run in (run 1 [32]), or only bars and Block at the boss (run 2 [89], [111]). A Hundred Days: twice in hand at the boss with an empty cage, never played (LN251). Its condition, a thing in the cage, exists only mid-turn after the scare that runs it in, and it pays only when that turn's bars are short. Bars pile freely in an empty cage over the turns before (53 bars in run 2). The theory to test: its worth at a boss is the chance it shares a hand with the run-in, times the hold it saves.
- **Janky (LN170).** Bars I could not play because a small cell would eat them. Story lines that miscount the cells. The Old Padlock and Read Me against Party Popper behave as written but read odd.
- **The remover (LN255).** In run 1 [42] the only starter card the shop would take out was Surprise!, my one aimed starter card and the card I played most in run 2 (23 plays).
- **Take Cover (LN253).** One copy in run 2 blocked 9 twice at the boss. It did not carry the deck alone.
- **A bars-and-Block deck (LN252).** Run 2 was one and cleared Act 1 at 25/70 on Hard, with the boss as its wall. One run.

## Late notes

Read at the start, at each notes append and before finishing; the file stood at LN256 (866 lines) every time. Each row's status is in the result.

## Kept from the base

My last report (r1 p1) read the pen, which is gone. Of its twelve surprises, four no longer happen: Fright logged as Bleeding, relics with no words, Nan with no choice, "+0 gold". Still true: the walked-past Hard room's line (surprise 5), the Rest that plays with no click (ask T7-rest-seen), one act only. The rest belonged to the pen.

## Done

- Two whole runs on Hard, both won, one as decided and one under `left:cornered-half`, with every turn logged.
- Each fork's favoured arm, with the turns behind it.
- One ask filed: `T5-text-intro` (harness). The text game never plays the intro, so the Porter, Ruth and the Counting Man's call are met cold.

## Open

- A Hundred Days' worth at a boss: the theory above is untested.
- The left fork: no arm meets its own direction (the slow player's cost falls with the turns under every arm); cornered arms drop the reference to 0. A rule that prices a wait without punishing a boss no hand can clear is still to find.
- The cornered arms' words (surprise 11), if an arm is taken.
- Story lines that miscount cells or name people before they are met: asks T7-close-true, T7-ruth-cold, T5-gus-early, T5-walked-hard, T5-text-intro.
