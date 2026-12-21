# T5 r7 p1: player-model-c (a model player with the engine's tools, playing to win)

Two whole runs and one short probe on Hard through `pnpm play:session`, the session arm (the fork defaults: `bargain`
session, `god-tricks` lead, `signature` three, `spin-on` tricks), dev seeds. Logs and summaries are in this seat's
scratch folder (`scratch/T5/r7/p1/player-model-c/run1`, `run2`, `run3`). The lane as played is at aea93f0b5: its
starter is still five Ollies, four Braces, a Boneless and Hard's Pebble, and a landing has no kind additions, so
LN661, LN665, LN666 and LN669 are not in what I played.

| Run | Seed | Plan | Result |
|---|---|---|---|
| 1 | 31 | Play to win; take what each offer gives | **Won** at 68/70. Acts 2 and 3: 12 fights, 2 health lost, 9 won on turn 1, both bosses on turn 1 |
| 2 | 47 | Play to win with no spin card taken (LN568, LN576: do the other kinds win?) | **Won** at 85/85. Acts 2 and 3: 14 fights, 14 health lost (7 of them my own mis-sent ride, line 296) |
| 3 | 31 | Probe of greedy play (LN571): take both gifts at the first stash with the starter | **Lost** in fight 2, turn 3 (Pressed Men and two Bailiffs) |

## What the play says

1. **Hard is far too soft for a strong player, and the enemies do not scale.** The bosses are 120, 120 and 125
   health in Acts 1, 2 and 3 (Pay Wagon, the Cook, Lord Alabaster), while a built deck lands 150 to 450. Run 1 felled
   the Cook for 153 and Lord Alabaster for 271 on turn 1, each with three cards. Run 2, which played safe all run and
   held no spin card, ended at full health. The job agrees: every deck plan wins 86% to 100% of runs, any drafter
   wins 96% to 100% (`run/lab/growth.md`), and the starter with one 540 and nothing after it wins 199 of 200
   (`spin-on-tricks`). Theory: the acts are set against a player who builds no deck (the referee's T-1, LN640), and
   no act's foes grow with the multipliers a deck reaches by then. LN601 and LN602 are not met: a careful run never
   has to take a risk.
2. **540+ with Bell-Metal Bearings is a 720 for one energy.** The fix makes the 540 cost 1; Bearings puts a fourth
   spin on the first spin trick; Shrine Nose adds 4. One card felled The Ditch (66 health of foes, run 1 lines 158 and 159).
   From the Act 1 boss on, run 1 never needed a second plan. Bearings is offered as a boss part, the part round 1
   cut as the strongest in the pack (LN346).
3. **Riding is free most of the time, so it is no priced choice (LN502, LN180).** In this arm Block stops the
   closing-in hit, and Toe Caps, Wire Pads, Organ Trucks and grind cards give Block every turn. 13 of my 15 rides took
   no health. Under Last Rail Block stays, so a grind lead rode the Licensed for three turns at Block 26, 32, 49
   against closing-in hits of 2, 4, 8 (run 2 lines 156, 160 and 164; it cost 8 coin, no health), and the Oathless
   for three free turns before a landing of 145 (lines 309 to 320). Points never decay, so each free ride is pure gain. The job's scripted
   grind waiter pays (4.6, 11, 25, 46 health by turn) because it rides a plan deck without the Block parts.
4. **Grip has little to do.** In two runs I never wiped out and spent Grip twice (once by my own mis-send). Block,
   not Grip, is what made rides safe. Theory: Grip only stops the wipe-out's 4 health and energy, after health is
   already taken, and Block stops the health first, so the two counts do one job in most turns (LN174).
5. **The other kinds win this build.** Run 2's grind lead with flips won every fight: Darkslide (4 a grind on the bar),
   Last Rail's kept Block, Showboat (5 a flip on the bar) after a Four Under ride (147 on Lord Alabaster, turn 3, line 373).
   Spin still does the most damage (LN604): run 1's fights ended in one landing, run 2's in two to four.
6. **A gift is paid early and then helps, for a deck that can pay.** Run 1 took Blood In at the Act 1 Rest and paid
   it with a 720 on turn 2 of the boss (line 87); run 2 took Regrowth at the same Rest and paid it with a Hat Trick with a
   grind (Hardflip after a free ride kept Hands and a flip; line 119). Both then helped all run. The counter said exactly what
   was missing ("Land 1 more grind to clear the debt"). The debt bites before the boss in this arm: the Bailiff walks
   into every fight from the next one (LN561).
7. **Taking every gift at the first stash ends the run.** With the starter, Afterglow and Blood In brought two
   Bailiffs into Pressed Men: 32 incoming on turn 1, 31 on turn 2, 63 on turn 3; dead on turn 3 (run 3). The job's
   "always" arm wins 1 of 200. LN324 holds; the first offer is never a live choice for a starter deck.
8. **A deck with no spin can pay no debt after Act 1.** The 4x4 and the Groove need spin among their kinds (LN611), so
   run 2 refused every Act 2 and Act 3 offer. Act 3's offers can never wake in this build either: no Act 4 follows.
9. **Blood In's cost is skipped on a landing that ends a fight.** `deal()` in
   `yard/games/only-skating/mechanics/line/landing.ts` takes the 1 health after the landing, and core's `loseHp`
   returns once the fight's outcome is set. In run 1, 13 of 15 landings after it woke cost nothing.

## Mechanic actions used

| | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| Landings | 33 | 61 | 8 |
| Rides / free rides | 2 / 2 | 13 / 11 | 0 |
| Wipe-outs / Grip spent | 0 / 0 | 0 / 2 | 0 / 0 |
| 720s / other Ultimates | 10 / 0 | 0 / 10 (grind and flip) | 0 |
| Signature bonus on a landing | 6 | 6 | 0 |
| Gifts shown / taken / let go | 10 / 1 / 1 | 10 / 1 / 1 | 2 / 2 / 0 |

I rode when the preview said the ride was free and the line had something to gain: a lead to keep (Last Rail, Four
Under), a foe whose Block or move came next turn, or a hand too weak to land well. I landed every other turn.

## Surprises

- "Land on The Huntsman: 20 × 5.33 = 106, a 720. Signature line, two fifths more: 149. × 1.33 for Blood In: 199.
  Fells The Huntsman." Act 2's hard fight, turn 1 (run 1).
- "Ride on: you take nothing. Last Rail keeps your Block. Decay takes a grind." four turns running, then "You land the
  line with ten grinds and three flips." (run 2, the Licensed). The bar holds any number of one kind.
- "You heal 15, to 78. You heal 6, to 84." Regrowth's most health arrives when the fight ends, not when it wakes.
- "Incoming: 63, 63 after Block" on turn 3 of the second fight (run 3).
- "Land on Front Trooper: ... Fells Front Trooper." (run 2 line 194) The landing then carried 16 into Greedygut (36 to
  20); the button
  names only foes it fells, so a partial carry is unseen (synthesis 2.3 says so).
- "+3 for the rides" on a landing: Trench Wheels counts only rides that cost something, which its words ("each ride
  you paid for") say once read twice.

## Turns with one plain choice

- Every starter turn: play three Ollies or Braces and land on the weakest foe. Run 2's first five fights were mostly
  this.
- Grabbed (Greedygut, the Cook), Whistled (the Provost) and Roped (Attendants) turns: the rule leaves one landing.
- With 540+ or 900 in hand after Act 1 (run 1): play it and land. No other line came close.

## Rules I read twice

- Whether Block stops the closing-in hit: only the ride preview ("you take nothing") said so.
- Lean On It: "half the Block of your grind tricks" is half their printed Block; Organ Trucks, the spot and Shrine
  Nose do not count. It added 6 on a line of three grind cards.
- Where a landing's rest goes (to the right, then round from the left) and how much a partial carry leaves.
- "Dues +26" on a Bailiff: its note says it is what he collects and that his hit doubles.

## What felt strong, what felt flat

Strong: 540+ with Bell-Metal Bearings; 900 and 900+; Showboat after a ridden flip line; Darkslide; Regrowth;
Blood In (and nearly free, item 9); Toe Caps, Wire Pads and Organ Trucks, which make rides free; Mixtape.
Flat: Lean On It (+6), Trench Wheels (+3), The Dark God's Wheels and Cracked Deck at one blessing awake (a tenth and
1 a trick), Late Grab, Grip as a whole, Brace and Boneless once a deck has tricks.

## The forks, by the job's numbers and then by play

- **`bargain`** (the owner's; stays open). I played the session arm only: the codex arm's Bailiff line is not built
  (asks T3-judge-line, T3-rest-service, T3-reward-first). In the session arm a debt bites in every fight until paid,
  a deck that can land its god's feat pays within a turn or two of the boss, and the blessing then helps all run.
  The job reads 200 of 200 won under weighing, never, the staller and both bound and unbound powers, and 1 of 200
  under always: no arm can be told apart at this level.
- **`god-tricks`**: the job's three arms read the same (strict 86%, splash 99.8%, mix 99%). Play favours `oneshot`
  by the fork's own direction: Last Rail let a grind waiter ride three turns at no cost. The deeper cause is item 3
  (Block stops the closing-in hit), which no arm of this fork changes.
- **`signature`**: `three` and `two` read the same; splash beats strict by 13.5 ± 3.2 points and the even mix by
  0.75 ± 2.1, not told apart. Play: the bonus fired on focused lines with a splash (one to three fifths) and never on
  my mixed lines. Favour `three`, but by the direction the step rises before it closes, and nothing closes until the
  acts are levelled (item 1).
- **`spin-on`**: the lone 540 gets as far under `tricks` as under `all` (2.99 against 2.94 acts cleared). Play
  favours `tricks`: my spin deck killed everything with plain points added after the multiplier; `all` would only
  multiply the Ollies too. The 540's reach is the 540's and Bearings' to mend (item 2), as the direction says.

## Done and open

Done: two whole runs won and one probe lost on Hard, every finding above with its theory, the forks read by the job
and by play. No code changed: the defects go to the fixer, each with the test that should fail without its fix.

Open, worst first: the act levels and boss scaling (item 1); 540+ with Bearings (item 2); free rides under Block
(item 3); Grip's job (item 4); Blood In's skipped cost (item 9, a defect with a regression test to write: a landing
that ends a fight with Blood In awake costs 1 health); the starter and the kind additions of LN669, unbuilt when I
played; the codex arm, Act 4 and the secret ending, which no seat can play yet (ask T2-fourth-act).
