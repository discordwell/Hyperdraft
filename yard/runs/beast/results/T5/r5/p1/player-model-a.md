# T5 r5 p1: player-model-a

Seat: a model player using the engine's tools and playing to win. I played the cage pack's text game through
`pnpm play:session` on Hard. The lane is `yard-trunk-lanes/harness` (branch `yard/beast/T5`). I changed no code.
Notes: `run/notes/T5-r5p1-player-model-a.md`. Scratch, with the three session folders: `yard-trunk-lanes/beast/scratch/T5/r5/p1/player-model-a/`
(`run1`, `run2`, `slow1`). Model runs started: 0. I played all three sessions myself.

## Result

| Run | Seed (dev) | Outcome | End | Fights | Turns a fight | Held doors | Deck |
|---|---|---|---|---|---|---|---|
| run1 | 1021710 (i 3101) | won, line 116 | 31/70, Party Popper, The Bullhorn, Ring Light | 9 | 1 to 2 | 3 (4, 2, 22 health) | 20 |
| run2 | 1021717 (i 3102) | won, line 151 | 18/70, The Biscuit Tin, Party Popper | 8 | 1 to 5 | 3 (4, 10, 2) | 21 |
| slow1 | 1021710 | probe, The Drain only | 44/70 after it | 1 | 4 | 0 | 11 |

The pack's act is Act 1 only, so winning the boss ends the run. In run 1 the boss cost 31 of the 39 health I lost. Run 2
lost 24 at the Showers, 12 of them to a misread end of turn (defect 1). It also lost 31 at the boss over five turns.

## The job's numbers, read before play (`run/jobs/T5/r5/p0`, dev 0 to 40)

| Fork | As decided | Other arms |
|---|---|---|
| door-price | careless 2/40, reference 17/40 | one-a-bar: 20 and 34; no-held-door: 0 and 13 |
| cell-bars | careless 2, reference 17, a won fight costs 15.2 | needed: 16 and 28, 13.2 |
| hype-rule | Show 5, makers alone 0 | aimed: Show 2, makers 0 |
| push | Show 5, Volume 0, every plain deck 0 | half: every deck 0 |
| left | slow player's rise -2.60, reference Act 1 17 | cornered-quarter -2.18 and 0; cornered-half -1.42 and 0; bite -2.27 and 0 |
| draw-back | draw3 0, Show 5 | free: draw3 4, Show 9 |
| gate | best plain 0, Show 5, Volume 0 | boss-as-rooms: 2, 6, 1; count-one: 1, 8, 0 |

No fight in any arm reached the cap. Under every `left` arm except `nothing`, the reference player clears 0 of 40 Act 1
acts with the starter, where it clears 17 under `nothing`. No arm makes waiting cost more as the turns pass: the rise is
negative on all four arms.

## What I did

Line numbers are the session log's `[N]`. "A vs B" means push against bars.

**Run 1**: Party Popper from Nan, then The Bullhorn. This became the Volume by accident: Hello, Everybody!, Encore and
You Won a House! feed Air Horn.

| Fight | Lines | Play | Cost |
|---|---|---|---|
| The Drain | 1-11 | t1 Put Up Bars, two Surprise! on Hands 1, one on the moth (exactly 8), Duck, held the door: 8 vs 6 | 5 |
| The Laundry | 14-21 | t1 Put Up Bars x2, Hello, then You Won a House! (Loud 4 sent both moths in), Duck: 12 vs 12 | 0 |
| Two Chairs | 22-32 | t1 both chairs at exactly 8, 6 vs 6; t2 the guard in, A Hundred Days ended it mid-turn | 1 |
| The Barricade (3 guards) | 34-45 | t1 House (no moves), bars banked to 12; t2 Hello, then Air Horn at big noise 4 (19 to each), 15 vs 18 | 0 |
| The Mirror (Unknown) | 47-57 | t1 Air Horn put moth 1 in; A Hundred Days shut it and left 16 bars up; t2 moth 2 free | 0 |
| The Lockers | 58-68 | t1 chair and hands in, held for 2; t2 moth | 2 |
| Side by Side (Hard) | 75-85 | t1 House, 10 bars banked; t2 Air Horn, Encore, Surprise put both rats at exactly 19, 14 vs 17 | 0 |
| Cell Nine | 88-99 | t1 A Hundred Days shut the moth and kept 10 bars, 15 Block against 15; t2 Found You! at Loud 5, 15 vs 16 | 0 |
| The Counting Man | 103-116 | t1 A Hundred Days drawn with the cage empty, 12 bars banked, took 9; t2 Encore+ (Loud 8 with The Bullhorn), Hello, House, Air Horn at big noise 16 (67 to every loose thing), Duck, Lean on It x2: 31 vs 20, held for 22 | 31 |

**Run 2**: The Biscuit Tin from Nan, then Party Popper from Stores. I aimed for the Show, but no Hype payoff but Crowd
Barrier was offered in 9 rewards and 1 shop.

| Fight | Lines | Play | Cost |
|---|---|---|---|
| Two Guards | 1-14 | Surprise! x2 on one guard each turn, one cell a turn | 11 |
| The Coat Rack | 17-27 | t1 12 bars banked, chair and moth at 7, took 8; t2 Hello, Surprise!, Duck: 11 vs 12 | 8 |
| The Prize Cupboard | 28-33 | one chair, t1 | 0 |
| The Showers | 36-58 | t1 one in; t2 a full Block turn (Take Cover, Duck x2 against 14); t3 I sent a second hand in by mistake (13 vs 12), and my typed "shut" burst the cage (line 52, defect 1); t4 held for 4 | 24 |
| The Lockers | 59-73 | t1 Block 19 against 15; t2 Hello sent hands and moth in with no Duck left, held for 10; t3 held for 2 | 13 |
| The Gym (forced after the Rest) | 81-96 | guard t1; rat t3 behind 28 banked bars | 1 |
| Cell Nine | 97-116 | one a turn; Read Me the Rules put a Put Up Bars back | 6 |
| The Counting Man (rested to 49) | 119-151 | t1 Block 19; t2 moths in (16 vs 18); t3 Creepy Mask; t4 Crowd Barrier x2 at Hype 5 (16 bars each), 59 bars banked, him at 64 of 75; t5 Read Me found the Surprise! that sent him in: 25 vs 59 | 31 |

## Mechanic actions used

| | run1 | run2 |
|---|---|---|
| Doors shut at turn end / mid-turn (A Hundred Days) | 8 / 3 | 12 / 0 |
| Doors held / bursts | 3 / 0 | 3 / 1 (the misread) |
| Turns ended with the cage empty (bars kept) | 5 | 8 |
| Duck played (its calm erased all panic before the door, every time it was in hand) | 12 | 15 |
| Surprise!, Put Up Bars, Hello, Everybody! | 19, 17, 5 | 31, 18, 8 |
| Air Horn, You Won a House!, A Hundred Days, Encore | 5, 4, 3, 4 | 0, 0, 0, 3 |
| Crowd Barrier, Creepy Mask, Take Cover, Read Me the Rules | 0 | 5, 5, 4, 3 |
| Double Take, Double Up (taken, never played) | 0, 0 | - |

## Surprises

- Run 1, line 97: "Big noise this turn: 0." This came after Found You! landed at Loud 5 under The Bullhorn. At line 89, Encore
  (Loud 3) landed at 6 and counted 6. See defect 2.
- Run 2, line 52: I typed `End turn: shut the door on one`, and the log records `End turn: the cage bursts (2 get out)`. See defect 1.
- Run 1, line 19: You Won a House! narrates "Hall Moth 2 loses its next move. / Hall Moth 2 takes the prize, and loses its
  next move." The same pair appears for every thing it reaches.
- Run 1, line 102: Read offers "A Hundred Days+" and "Double Up+" with the same text as the cards they upgrade.
- Run 2, lines 121-122: I put Duck back with Read Me the Rules. Party Popper's draw on my next loud card was that same Duck.
- Run 1, screens after lines 29, 44 and 66: "A Hundred Days would shut Office Chair 1 in a cell of its own." The card was
  in the draw pile, not in my hand.
- Run 2, line 52: the row reads "Cornered 3; intends Pull Under 10", while the cage list says "It got out once." The
  row's number is the hit bonus. This is the class of ask `T4-row-counts`.

## Turns with one plain choice

About a third of my turns were cleanup turns with one plain play: the last thing was within one card of its nerve, and
bars and a scare were in hand. Run 1: lines 7-11, 55-57, 65-68. Run 2: lines 11-14, 94-96, 112-116. Every end-of-turn
after the cage held was also plain (shut). Rows 11 of both maps offer three or four Rests, and each leads only to the
boss. That is a choice with one answer (defect 4).

## Rules I read twice

- Does a card's own Loud land on the thing it just sent in? It does: Surprise! on Drain Hands 1 at 6 "loses 4 nerve; takes 1 Fright past
  its nerve; takes 1 Fright past its nerve; runs into the cage" (run 1, line 3). The card's own noise is panic on its target.
- What counts toward the big noise under The Bullhorn (defect 2).
- Whether "Used up" means the fight or the run. It means the fight: A Hundred Days was back in the next fight (run 1, line 53).

## Forks: the arm my play favours

| Fork | Arm my play favours | The turns that show it | Routes each arm leaves, and what each asks him to arrange |
|---|---|---|---|
| door-price | two-a-bar (as decided) | Six held doors, every one a real choice: run1 6 (4), 64 (2), 116 (22: shut all three at the boss, or face two more turns of a counting boss); run2 58, 70 (10), 73. At one a bar the boss door costs 11 and holding is always right, so the door asks nothing. With no held door, line 116 bursts, and LN153 loses the answer every deck holds. | All three arms leave the same routes. The door price sets what a short big turn costs, so the Volume's one-turn finish (run 1's boss) pays more at two a bar and asks for more bars arranged first. |
| cell-bars | every (as decided) | A Hundred Days' "the bars stay up" was the best thing it did: run1 53 (16 bars kept), 94 (10 kept). Under `needed`, every door does that, and A Hundred Days, Scaffolding and The Old Padlock lose their job. | `needed` turns bars into a pool that never empties, so a bars-only deck needs nothing arranged. `every` asks the player to time bars to the cell. |
| hype-rule | named (as decided) | Run 2 held Hype 3 to 7 in every fight, and only the named Crowd Barrier read it (lines 89, 123, 140-142). Under `aimed`, each of my 31 Surprise!s would have gained the Hype, so the starter's own scares become the payoff, and the Tin pays with no card arranged. | `aimed` leaves one Show that any deck with the Tin enters. `named` asks for Hype makers plus a named reader. |
| push | third (as decided) | At half, the Counting Man pushes about 37: the run 1 boss door would cost about 50 rather than 22 (53 to 3 health), and Two Chairs' 6 vs 6 (line 29) would be short. | `half` leaves no route over plain decks (job: everything 0). `third` leaves the Show, and the Volume's one big turn. |
| left | nothing (as decided) | slow1 shows that a wait costs the room's hits every turn: 11, then 15. My only free waits came from used-up prizes (run1 36, 76) or from a hand of all Block (run2 46, 65). | Every other arm drops the reference to 0 Act 1 acts (job), with no rising cost. That would remove every route's room to set up. |
| draw-back | put-back (as decided) | Read Me the Rules was worth its place three times (run2 105, 120, 148; line 148 found the boss's last Surprise!). With Party Popper the put-back cost nothing (121-122). Without the Popper I parked Buffering on top (149), which is a real price. | `free` lets a plain draw deck carry (job: draw3 4 of 40). `put-back` keeps draw as a bridge, not a route. |
| gate | as decided | The Counting Man's count made waiting cost more each turn: run 2 hits 6, 9, 12, 17, then 10 shown at count 4 (lines 127-146). His 75 nerve took a five-turn Fright build in run 2, and one Volume turn at big noise 16 in run 1. | As decided, both routes I built pass: the Volume in one arranged turn, and bars plus Spooked in five. |

## The job's readings beside my play

- **LN250 (a route's lead is one draw card).** In run 1, Encore was the Volume's best card. With The Bullhorn it landed at
  Loud 6 to 8, counted toward the big noise, and drew twice with the Popper (lines 89, 109). Inferred: Encore's Loud 3 plus its draw is what the Volume reads.
- **LN251 (A Hundred Days below Steel Bars at a boss).** Theory, from play: in rooms its worth is "the bars stay up"
  (run1 53, 94). At the boss it is all-or-nothing on being in the hand of the one turn he runs in. I drew it on turn 1
  with the cage empty (line 104), so it was dead. On the turn he ran in, it would have saved 22 (line 116). Steel Bars
  banks on any earlier turn. Test: run the boss with the card held for the run-in turn, against drawn at random.
- **LN252 and the dud census's Rattle the Bars.** Run 2's bars deck (Crowd Barrier x2, Steel Bars, Lean In Hard, Hold
  Still) banked 59 bars against a need of 25 at the boss (line 146). The binding constraint was 75 Fright. Theory: Rattle
  the Bars is the family's one converter, and it takes every bar down in the turn the shut needs them. So it pays only when
  a later turn can rebuild the bars, which happens in boss fights, while half the fights end by turn 2 (census). Not played, so inferred.
- **LN253 (Take Cover).** Take Cover plus two Ducks covered a whole room's hits twice (run2 46: 19 against 14; 65: 19
  against 15). Those were my only free waits outside prizes.
- **LN254 / LN180 (safest slow line).** slow1 is run 1's seed, The Drain, played bars first with loud cards only once the
  bars would hold the whole room. It won on turn 4 for 26 health (11, 15, 0, 0), against run 1's fast line, which won on
  turn 2 for 5. The price is the room's hits. It is steady and follows the intent cycle, and it does not rise in a room.
  At the boss it rises (the count).
- **LN255 (kept starter cards).** On Hard the shop's removal list offered only the Surprise!s and found cards (run1 line
  70, run2 line 74). Put Up Bars x3, Duck x2, Hello and Buffering are 7 of the starter's 11, and none can be removed.
  The shop never says why.
- **LN141 (defense into offense).** You Won a House! pays twice for one play. Every loose thing loses its move, and its
  Loud 4 frightens the room and feeds the big noise (+16 Fright to Air Horn). Run 1: line 19 (Laundry won on turn 1),
  36 and 76 (no hits on a whole turn), 113 (boss). It is the census's top card (+1.62). Being used up holds it to once
  a fight, but in two-turn fights that is half the fight.
- **Strength.** No card carried on its own in my play. The Volume's spike was arranged: The Bullhorn on Encore+, plus Hello
  and House, sent Air Horn to 67 Fright on every loose thing (line 113). That is the arranged power the owner asks for.
- **Boss (LN74).** He threatened from his first turn and ramped (see the gate row). In run 2 he took 31 health.

## Defects

1. **A typed shut bursts the cage** (worst 2). `games/beast/mechanics/cage/index.ts` `endTurn.read` maps both
   "shut the door ..." and "the cage bursts" to `press`. A typed `End turn: shut the door on one` therefore played the burst
   that the screen offered (run2 line 52, key `endTurn:press`): two things got out Cornered, and I took 12 hits. Wanted: a
   typed shut is refused when the press would burst. A typed burst is refused when the press would shut. Regression test:
   `read` of a shut against a short cage is refused.
2. **The Bullhorn's +3 does not count toward the big noise on a Loud 1 or 2 card** (worst 2). In
   `games/beast/mechanics/cage/rules.ts` `noise()`, `if (n >= bigLoud) s.noise += landed` reads the printed Loud. The
   Bullhorn says "Your first loud card each turn is Loud 3 more", so a player expects Found You! at Loud 5 to feed Air
   Horn. It added 0 (run1 line 97), while Encore at 6 added 6 (line 89). Either count the Loud as it landed, or say on The
   Bullhorn and the big-noise line that the card's own Loud decides.
3. **Read offers two upgrades that change nothing** (worst 2). In `cage/cards.ts`, line 102 (Double Up) and line 137 (A Hundred
   Days) give `upgraded` the same face as `base`. Read lists them as upgrades (run1 line 102), so a rest's pick can do nothing.
4. **Row 11 is a choice with one answer** (worst 1). Three Rests in run 1 and four in run 2 all lead to 12a (run1 line 100,
   run2 line 117).
5. **The narration says one event twice** (worst 1). `cage/words.ts` 345 ("takes the prize, and loses its next move") repeats
   the chassis's "loses its next move" (run1 line 19). Line 363 ("counts on, and hits harder for it") repeats "has
   Counted +1" (run1 line 108, run2 lines 127, 133, 139, 146).
6. **"A Hundred Days would shut X" shows while the card is not in hand** (worst 1). Run 1, screens after lines 29, 44
   and 66. The line reads as an action available now.

Seen again, each already filed: `T4-hero-lost` ("You lose 22 nerve.", run1 116), `T4-incoming-hold` ("Incoming: 20" while
holding meant 6, run1 5), `T4-nan-order` (Nan's scene after her offer, run1 13), `T4-zero-pay` ("Fight, 0 prize money"
on every map, while fights paid +2 to +9), `T4-row-counts` (Cornered 3 against "got out once", run2 52; Counted 1),
`T5-trophy-leave` (run1 85), `T5-barricade-close` ("each got a cell of their own" for a cell of three, run1 45),
`T5-gus-early` (run1 68, run2 73), `T5-room-story` (the Coat Rack's chair, run2 17), `T5-walked-hard` (run2 80-81),
`T7-close-true` ("two guards in one cell" for two cells, run2 14), `T7-cell-nine-line` (run1 88, run2 97),
`T7-room-lines` (the Gym, run2 81), `T7-ruth-cold` (run1 22).

## What felt strong, what felt flat

Strong:
- Party Popper: a 6-card hand every turn. It was Nan's opening offer in both runs.
- Duck: its calm erases all panic when played last. With Duck in hand, panic never cost me a door.
- Air Horn on a big noise: 19 to every loose thing at noise 4, and 67 at 16.
- You Won a House!.
- A Hundred Days, for the bars it leaves standing.
- Crowd Barrier with The Biscuit Tin: 16 bars a card.

Flat:
- Hype, except as bars (run 2).
- Double Take and Double Up. I took them for the boss, and neither reached a turn where it played.
- Ring Light, with nothing to read its Hype in run 1.
- Buffering, a dead place in every hand cycle on Hard.
- Read Me's put-back, when the Popper draws it back.

Panic decided nothing while a Duck was in hand. Its decision ("which loud cards stay in my hand") came up only in turns
with no Duck: run2 lines 52 and 70.

## Kept from round 4

Round 4's T5 results judged the pen, which is gone. This seat had no result in round 4. I kept nothing of it, and I named
again every filed ask whose line still shows in the cage pack (above).

## Late notes

109 rows at my last read (LN6 to LN256), with none added while I worked. Each row's status is in the result's `late_notes`.

## Done, and open

Done: two won Hard runs and one slow-line probe. I read every fork against my turns, and I gave each job reading I
played into a tested or testable theory. I found six defects of the gameplay lane's own module and saw fourteen filed
asks still showing.

Open: the six defects above (worst first: 1, 2, 3, then 4, 5, 6) for the fixer. These need readings beyond my play: the A
Hundred Days timing test (LN251) and the Rattle the Bars theory (LN252). I did not play the hype-rule arm `aimed`, or any
arm other than as decided. The fork rows above come from my turns under the decided arms and from the job's numbers. I
did not run the stage gate, which is the stage's end.
