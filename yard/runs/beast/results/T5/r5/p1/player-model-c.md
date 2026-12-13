# T5 r5 p1: player-model-c

Seat: a model player with the engine's tools, playing to win. I played the round-5 cage pack (the T4 r2 build in the
lane `yard-trunk-lanes/harness`, branch `yard/beast/T5`) on Hard through `pnpm play:session`. I changed no code and
started no other model (`model_runs` 0).

| Run | Seed (dev) | Arm | Deck it became | Result |
|---|---|---|---|---|
| A | 1003608 | as decided | Party Popper, The Bullhorn, 2 Lean In Hard, 2 Take Cover, 2 Creepy Mask, Prize, Encore, Read Me, Last to Leave, Unboxing | won, 56/70, boss caged on turn 3 |
| B | 1003608 | `left:cornered-half` | the same picks and lines as A | won, 56/70; the arm cost 7 health |
| C | 1003643 | as decided | the Show: Biscuit Tin, Hype Man, 2 Unboxing, 2 Turn It Up, 2 Squeeze In, A Hundred Days, Lean on It | won, 39/70; low point 9/70 |
| D | 1003608 | as decided | the starter, one fight | the slow line on Two Guards: 20 health against A's 2 |

Session folders, each with `log.jsonl`, and for A and C a `report.json` that `session check` passes:
`yard-trunk-lanes/beast/scratch/T5/r5/p1/player-model-c/run-{a,b,c,d}/`. The turn log and why are in
`run/notes/T5-r5p1-player-model-c.md`. Line numbers below are the driver's `[N]` in run A unless a run is named.

## What I met

The cage plays as one clean puzzle: bars up first, then send the whole room in on the same card, then calm what
overshot. In run A, 6 of 9 fights cost 0 health, and every fight ended by turn 3. Nothing ever waited in the cage, and
nothing made waiting tempting. The two hard edges are the boss's nerve, which needs a multiplier, and the noise after a
run-in, which turns every extra loud card into push.

### Mechanic actions, counted from the logs

| | Run A (9 fights, 17 turn ends) | Run C (9 fights, 24 turn ends) |
|---|---|---|
| Cards played | Surprise! 24, Put Up Bars 16, Duck 10, Lean In Hard 8, Take Cover 6, Hello 4, Creepy Mask 4, Prize 3, Read Me 2, Last to Leave 2, Encore 2, Unboxing 1 | Surprise! 19, Put Up Bars 18, Duck 14, Hello 7, Hype Man 6, Unboxing 4, Squeeze In 4, Lean on It 4, Turn It Up 4, A Hundred Days 1 |
| Run-ins | 22 | 22 |
| Doors shut | 12: cells of three 3, of two 4, of one 5 | 17: cells of two 4, of one 13 |
| Doors held | 2 ([41] for 4, [124] for 14) | 3 (2, 10 and 4) |
| Bursts | 0 | 0 |
| Lines of panic ("past its nerve") | 25 | 35 |
| Dares | won 1 ([97]), lost 1 ([124]) | none |

### What felt strong

- **Creepy Mask with The Bullhorn on the boss.** Spooked doubles every loud card on him, and the Bullhorn's +3 is
  doubled too. The Counting Man (75 nerve on Hard) went 9, 21, 44, then 78 in three turns ([101] to [123]). By
  arithmetic on the same turns without Spooked, he ends turn 3 at about 58 and needs about two more turns, which is
  roughly 20 to 25 health of his hits (inferred). Theory: Spooked lifts the deck's own loud cards for the whole fight
  from one common card, and its price, doubled panic after the run-in, is dodged by running him in on the last loud
  card. It is arranged (it needs the loud cards and the Bullhorn), so I read it as a route spike, not a fault. The
  census pays Creepy Mask +0.68 fights a run, mid-table, and the strength reading flags no card.
- **The one-card run-in.** Cell Nine in run A ([92] to [97]): Read Me drew Encore and Last to Leave. 23 bars went
  up, then Encore (Loud 6 with the Bullhorn, doubled on the Spooked rat) sent all three things in on one card: 22
  push against 23 bars, a cell of three, and a won dare.
- **The Old Padlock at the boss.** The moths ran in early, and the first door left 3 bars for him ([116]).
- **Squeeze In and A Hundred Days under the Show.** They are what hold the Show's overshoot. Squeeze In covered the
  moth ([104]) and the boss ([125]: 24 bars for a push of 24) in run C.

### What felt flat

- **The Show in ordinary rooms, without Crowd Barrier.** Run C fell from 70 to 9 over six rooms before two rests.
  Theory: its makers add noise and no bars, and its reader overshoots small things two or three times over. The
  Unboxing at Hype 9 put 33 on a rat of nerve 19 ([100]), and at Hype 8 it put 30 on a guard of 14 ([44]). Each
  point past the nerve is push the deck had no bars for, so it held the door for 10 ([46]). Crowd Barrier, the
  Show's bar reader and the census's second-best card, was never offered in run C. The synthesis already prices
  this (8.1, "its rooms cost 30 health"). It is data for A3 on how often the route's bars come, not a defect.
- **A Hundred Days drawn early.** At the boss it was in my first hand with nothing in the cage, so it could not be
  played and went to the discard ([109] to [114]). It never came back. This is LN251's case: the card is live on
  one turn of a fight, the turn the hardest pusher runs in. Steel Bars banks bars in an empty cage on any turn.
- **Hype offers to a deck without a reader.** In run A I was offered Ring Light, Cool Down twice, Megaphone, The Crowd
  Goes Wild, Double Dare and Wait For It, and I took none of them. That is expected for route cards.

### Surprises (quoted)

1. [41] "Incoming: 19, 7 after Block" while "hold the door (take 4)" was offered. Holding left only the moth's 4 into
   12 Block. The line counts a burst's Cornered hits (ask `T4-incoming-hold`, open). The same happened at [124]:
   "Incoming: 12, 3 after Block" when holding ended the fight.
2. [124] "You lose 14 nerve." and then "You hold the door, and lose 14 health." (ask `T4-hero-lost`, open).
3. [124] "The run is won." with "owes a forfeit: 7" on the last screen. A dare lost on the run's last door is never
   paid. New.
4. [11] to [12]: Nan's three things are offered before she is introduced. Her lines, ending "Take one.", print after
   the take (ask `T4-nan-order`, open).
5. [99] Row 11 is four Rest stops, and each is the only way on to the boss. Run C's row 11 is three. That is a
   chooser with one choice. New.
6. Run C [102] and [121]: "A Hundred Days would shut Rat Swarm in a cell of its own." prints while the card is used up
   or in the discard pile. New.
7. [35] A caged Office Chair still reads "intent hidden" and "Hiding: its intent shows once you aim a card at it".
   New, minor.
8. Run B [42], [61], [78], [91]: under `left:cornered-half`, the screen says "It got out once." and "Cornered: it got
   out of your cage" of things that were never caged.
9. [116] "The Counting Man has Counted +2" after a turn he lost to the Prize. This is the rule (12.4), but the line
   reads as if the Prize did nothing to him.
10. Already filed: "Ahead: Fight, 0 prize money and a card" while a cell of three paid 9 (`T4-zero-pay`); "Gus is back
    in his locker" ([46], `T5-gus-early`); The Coat Rack's hider is an Office Chair, and The Tenant is one moth
    (`T5-room-story`, `T7-tenant-moth`).

### Turns with one plain choice

In run A, about half of the turn ends had one line that arithmetic finds: F1 T1 and T2, The Coat Rack, The Tenant,
A Thousand Crates, Side by Side T2, Cell Nine T2 once Read Me had drawn, and the boss T1. The work in those turns is
order, not choice. The turns that asked something were the boss's T2 put-back ([110]), the boss's T3 hold ([124]),
the Lockers' partial cage ([41]), and every turn where the Bullhorn's opener would overshoot a small thing.

### Rules I read twice

- Spooked doubles the noise of the card that spooks: the Hall Monitor took 4 + 8 from Creepy Mask at Loud 4 ([56]).
- The Old Padlock leaves what the first door does not need, even when the moths' panic set the push ([116]).
- A prized boss still counts the move he lost ([116]).
- Squeeze In reads the push with its panic (run C [104]).
- The driver stops a batch at every End turn. A card put back by Read Me is lost to the reshuffle at the next fight.

## The forks: the arm my play favours

I played the as-decided arms in runs A, C and D, and `left:cornered-half` in run B. Other arms are read from my turns
by arithmetic, beside the job's numbers (`jobs/T5/r5/p0`, 40 dev seeds an arm).

| Fork | Job's reading | My play | Favours | Turns |
|---|---|---|---|---|
| door-price | careless acts 2 / 20 / 0 of 40 (two a bar, one a bar, no held door); reference 17 / 34 / 13; capped 0 | Two holds, 4 and 14. At one a bar they cost 2 and 7, and the boss hold stops being a weighed choice; Spare Key (1 a bar) becomes a dead trophy. With no held door, [124] bursts him to half his nerve with his count rising | **two a bar** (no held door removes one of LN153's two answers; one a bar takes the decision away) | [41], [124]; run C [46] |
| cell-bars | careless 2 / 16; reference acts 17 / 28, health lost a won fight 15.2 / 13.2 | The Old Padlock's whole job at the boss ([116]) is the `needed` rule. Under `needed`, it and Scaffolding are blank, and bars pile up across doors | **every** | [116]; run C [42] (a cell took 12 bars for a push of 3) |
| hype-rule | Show 5 / 2 acts; makers alone 0 / 0 | Run C: under `aimed`, every Surprise at Hype 8 to 14 adds 8 to 14 Fright and overshoots small things further. It is a lift for the starter's four scares that keeps no place (LN139) | **named** | run C [44], [100], [117] |
| push | third: Show 5, Volume 0, best plain 0; half: all 0 | At half, the boss's push is about 37: [124] would need 18 more bars, and every room cell more | **third** | [124]; run C [125] |
| left | reference Act 1 acts 17 / 0 / 0 / 0 (nothing, quarter, half, bite); the slow player's cost a turn falls with the turns under every arm (rise -2.60 / -2.18 / -1.42 / -2.27) | Run B cost 7 health: the guard at [60] hit for 13, not 9, and a rat hit 4x3 at [77]. Every Bullhorn opener puts small things at half their nerve, so the arm falls on any set-up turn, not on a wait. Theory for the job's 0 of 40: the starter-only reference player leaves the 75-nerve boss above half for many turns, and Cornered stacks each turn with no top | **nothing**. No arm meets LN180's "costs more the longer it is held" in a room: each arm's slope still falls | run B [60], [77], [116] |
| draw-back | draw3 over the better route 0 (put back) / 0.44 (free) | Both of my Read Me plays chose what to put back. At [110], Hello went on top and opened T3 for 14 on the boss. Free, I would have played it at once and held the moths' door for 10 | **put back** | [92], [110] |
| gate | best plain 0 / 2 / 1, Show 5 / 6 / 8, Volume 0 / 1 / 0 (as decided, boss as rooms, count one) | Act 2 is not in the pack, so I have no reading. No arm meets its own floor of a route clearing three acts in ten | none | |

The routes each arm leaves, from my play: as decided, both the cage route (Spook with loud cards, the one-card run-in)
and the Show (Hype into The Unboxing, with Squeeze In for the bars) win Act 1. What each asks: the cage route asks for
the order of the loud cards and the bars first; the Show asks for a bar answer to its own overshoot.

## The safest slow line (LN180)

Run D played Two Guards slow: bars first, Block, and a loud card only while the bars would hold the room. It took 3
turns and lost 20 health (2, then 18, then 0), against run A's 2 turns and 2 health. The 18 is both guards' Cut the
Bars into no Block. Nothing in the cage waits, and the room hits every turn. So no wait I found is safe. Its price is
steady, not rising, as the job's slope says (synthesis 9, the referee's T5).

## Done and open

Done: three whole runs of Act 1 on Hard, all won: two as decided on two seeds, and one under `left:cornered-half`.
Also one slow-line probe, a fork table from play, and `report.json` for runs A and C.

Open:

- No arm of `left` makes a wait in an ordinary room cost more as it goes on, and every Cornered arm drops the
  reference player's Act 1 to 0 of 40. LN180 stays unmet in rooms (band `fights.safe-wait`).
- Row 11 offers three or four identical Rests with one way on (content `map.ts` `beforeLast`, with Cell Nine as a
  through row).
- A dare lost on the run's last door is never paid.
- The A Hundred Days forecast line shows while the card cannot be played. A caged hider keeps "Hiding".
- Waiting on open asks to the harness: `T4-incoming-hold`, `T4-hero-lost`, `T4-nan-order`, `T4-zero-pay`. Waiting on
  gameplay's story asks: `T5-gus-early`, `T5-room-story`, `T7-tenant-moth`.
- The `gate` and `push` forks are read at Act 2's sizes, which the pack cannot play.
