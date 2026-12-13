# T5 r5 p1: player-model-b

The seat: a model player with the engine's tools, playing to win. Three whole runs of Act 1 on Hard, through
`pnpm play:session`, one as decided and two on fork arms that no other seat of this round played or that the job
read worst. Each run's log, `report.json` (it passes `play:session check`) and a probe copy are in the seat's scratch,
`yard-trunk-lanes/beast/scratch/T5/r5/p1/player-model-b/run1..run3`. Turn-by-turn notes, with the reason for each
turn, are in `run/notes/T5-r5p1-player-model-b.md`. Line numbers below are each run's log lines, written `[run:line]`.

## What was played

| Run | Seed (dev index) | Rules | Build | Result |
|---|---|---|---|---|
| 1 | 1036753 (5250) | as decided | Party Popper; Turn It Up, Hype Man, Lights Out, Previously On, You Won a House!, Double Take, The Unboxing, Take Cover, Creepy Mask, Cool Down; Biscuit Tin, Confetti Cannon | won, 29/70, boss on turn 5 |
| 2 | 1036760 (5251) | `left:cornered-half` | Biscuit Tin; Turn It Up x2, Steel Bars x2, Found You!, Previously On, Jump Scare, Crowd Barrier; Stick of Chalk | lost at Cell Nine (row 10) |
| 3 | 1036767 (5252) | `hype-rule:aimed` | Biscuit Tin; Last to Leave, Turn It Up, The Unboxing, Squeeze In, Double Take, Jump Scare, Cool Down, Found You!, Steel Bars; Confetti Cannon | won, 31/70, boss on turn 3 |

Health lost by fight (measured, from `play:session summary`):

- Run 1: 7, 4, 0, 5, 4, 2, Hall Monitor (Hard) 9, Cell Nine 8, Counting Man 23.
- Run 2: 14, 3, 10, 0, 11, Side by Side (Hard) 13, 9, Cell Nine 31 (dead).
- Run 3: 17, 8, 13, 2, 16, 15, Cell Nine 13, Counting Man 18.

## Mechanic actions used

Counted from the three logs (measured):

| | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| Turn ends | 21 | 19 | 22 |
| Doors shut on one / two / three | 12 / 2 / 2 | 9 / 3 / 1 | 9 / 5 / 1 |
| Doors held (health paid) | 2 (10) | 1 (6) | 4 (14) |
| Bursts | 0 | 2 (one the driver's, one forced) | 0 |
| Duck's calm | 7 | 8 | 10 |
| Fright past the nerve (panic points) | 40 | 47 | 120 |
| Most played | Put Up Bars 27, Surprise! 24, Duck 11, Hello 8 | Put Up Bars 21, Surprise! 21, Duck 13, Turn It Up 10 | Put Up Bars 19, Surprise! 19, Duck 15, Hello 7 |

- **Most doors shut on one thing.** A cell takes every bar, and a hand of five rarely brings two or three things to
  their nerve at once. So the square-of-heads pay of a big cell came seldom (inferred from the counts above).
- **I held the door every time the cage came up short (7 of 7). I never chose the burst.** A burst loses the bars,
  lets the things out at half their nerve and Corners them, and that cost more than 2 health a bar every time.
- **Duck carries the panic.** Under the aimed arm, panic tripled (120 against 40 and 47), and Duck was played 15 times.

## Each time the game surprised me

- "You lose 2 nerve." then "You hold the door, and lose 2 health." [1:70]. The player's health is called by the
  things' word. This is ask `T4-hero-lost` (open, harness).
- "You spend 5 Hype. You gain 33 Block, to 45." [1:140]. Cool Down with Confetti Cannon gives 3 Block for each Hype
  held (11), not for each Hype spent (5), as its card says.
- I typed `End turn: shut the door on one` and the log shows "[96] End turn: the cage bursts (1 gets out)" [2:96].
  The cage was 3 short. The moth got out Cornered and hit for 9.
- "It got out once." and "Cornered: it got out of your cage" on an Office Chair that was never in the cage [2:38],
  under `left:cornered-half`.
- "Hall Moth 2 mends 4, to 4." [2:96]: the line that tells a burst thing's Fright falling to half its nerve.
- "You put up 27 bars, to 33." [3:120]: Squeeze In counted the boss's push with its panic (27), then Duck took the
  panic off (23). An overshoot became free bars.
- Under the aimed arm, Double Take took a moth from 4 to 15 at Hype 3 [3:71]: the Hype is added first, then doubled.

## Turns where one choice was plainly the only one

- Every short cage: hold or burst. I held 7 of 7, because the burst was never cheaper (see above). The choice is
  shown as two, but for me it was one.
- Row 11 is three Rest stops [1:113], and four in runs 2 and 3. All of them lead to the boss: one way on, drawn as three.
- Stores at 9d offered only Confetti Cannon [1:99]. It reads two cards I did not hold, and taking it was free.
- A hand with no bars against two or three things: Lockers [2:53], Laundry turn 2 [3:75], Cell Nine turn 3 [2:116].
  Any Fright card sent things in with nothing to hold them, so the only play was to take the hits.

## Rules I read twice

- Whether Party Popper's draw counts for Previously On. It does not: only a card's draw counts. Previously On drew 2
  after Turn It Up's draw [1:142].
- When Spooked ends. It lasted across turns on the boss [1:132 to 1:145]. The screen says only what it does.
- The aimed arm's order in Double Take [3:71].
- The cage list says "Fright 6 of nerve 14" (rising) and the enemy list says "nerve left 8/14" (falling) for one bar
  [1:5].
- What a Cornered number is. It showed "+3" at a burst and "+2" at the next turn's start [2:96]. It is the bonus to
  the next hit, not a count of escapes.

## The forks, from my play

| Fork | Arm my play favours | Turns that show it | Routes each arm leaves, and what it asks |
|---|---|---|---|
| door-price | **two-a-bar** (as decided) | held 2 [1:70], 8 [1:107], 6, 2, 2, 4 [3:14, 3:23, 3:50, 3:97]: each held door was the right call at 2 a bar, and each one still hurt | At 1 a bar, holding becomes the plain answer to every short cage (job: careless player 20/40, reference 34/40). No held door would have burst Cell Nine's hands and moth into Cornered at [1:107]. Both routes stand under either arm. Two-a-bar asks for bars before Fright. |
| cell-bars | **every** (as decided) | 12 bars for a chair of push 3 [1:20]; 40 bars for one moth of push 5 [2:115] | Under "needed", bars pile into one stack that serves every cell, and the order of bars and Fright stops mattering (job: careless 16/40 against 2/40). As decided, the cost is many cells of one. The bank-of-bars cards (Double Up, Check the Locks) stay dead under "every", as 8.3 says. |
| hype-rule | **named** (as decided) | Turn It Up held back until the aimed cards were played [3:40]; no play at all [3:75]; a wait at 18/19 [3:100] | Aimed with the Tin lifts the four starter Surprise! by 3 from turn 1, and that lift holds no place (LN139). On Act 1's small things it was overshoot: 120 panic points in run 3 against 40 and 47. On the boss it pops: Unboxing 19, Jump Scare 18, Found You! 17, and he was caged on turn 3. The owner's rule decides it: under aimed the scaler peaks with any aimed card beside it, the starter's included, and that makes it the weaker arm. The job agrees: the Show clears 5/40 named and 2/40 aimed. One point goes the other way: under aimed, Hype shows its work on every aimed card [3:20]. Under named it sat at 8 all fight with no reader [1:41 to 1:52], which is the gate's `content.counts-explained` fail on Hype (see The gate). |
| push | **third** (inferred, not played) | the boss's 23 took a stack of bars over three turns [1:130 to 1:143], and Squeeze In [3:120] | At half, the boss would push about 35 and Act 1's rooms 6 to 10. That is one more bar card a cage, in a hand already short of bars at [2:53] and [3:75]. Job: the Show 5/40 at third, 0 at half. |
| left | **nothing** (as decided) | a Duck-only turn 1 to keep three moths under half [2:1]; Turn It Up's Loud 1 put the rats at 10/19 and the hands at 5/10 with no bars in reach, and I died [2:116] | The arm taxes the set-up turn (Fright spread over turns), not the wait. A thing kept under half its nerve is never Cornered, so bars first and one big turn stays safe. Job: the slow player's cost falls with the turns under every arm, and the reference player's acts drop from 17/40 to 0 under all three. The arm's words are false: "It got out once." |
| draw-back | **put-back** (as decided) | I passed Read Me the Rules four times [1:12, 1:53, 1:64, 2:17]: it never made my turn bigger, and Turn It Up and Previously On did | "Free" lifts the plain draw deck (job: 4/40) and the Show more (9/40). Put-back keeps a plain draw from carrying a plain deck. |
| gate | no reading from this seat | Act 1's boss threatened every turn: 6, 9, 17 and 10 at Counted 0 to 4 [1:120 to 1:145] | Its arms resize Act 2's boss, and the text game refuses size arms. |

## The safest slow line I found (LN180)

- **Run 1, boss, turns 4 and 5** [1:136 to 1:141]. He stood at 74 of 75 and was Spooked, and I had 6 bars. I played
  only bars and took 17. The next turn Cool Down with Confetti Cannon gave 45 Block, so the wait cost nothing.
  - What it won: the boss, with a door of one at 23 against 25.
  - What it risked: his count rose one a move.
  - What pressed me: the 17-health hit, not anything that grew in the room.
- **Run 3, Laundry turn 2** [3:75]: the wait cost 12. **Cell Nine turn 2** [3:100]: the wait cost 5. Both were steady
  prices in an ordinary room, as LN254 says.
- **No fork arm makes a wait cost more in an ordinary room.** `left` taxes the set-up, not the wait. The Cool Down
  and Confetti Cannon pair made one boss wait free (finding 2).

## The job's readings, as my play reads them

- **Census duds** (Double Dare, Rattle the Bars, Never Seen Anything Like It). I passed Rattle the Bars twice
  [3:51, 1:113] and Never Seen once [1:64].
  - Theory for Rattle the Bars: it takes the bars down to make Fright at a half, so the cage is bare for what that
    Fright sends in. With a cell taking every bar, any bars past one cell's push are already wasted.
  - Theory for Never Seen: my decks gave a thing at most one or two statuses in Act 1, so it does 4 to 8 Fright,
    which is under a Surprise!.
  - Both theories fit the census's "adds +0.3 to +0.5 a turn" (inferred).
- **Census top payers** are You Won a House!, Lean on It, Encore, Lean In Hard, Take Cover and Crowd Barrier: Block,
  bars and draw. My worst turns were set-up turns with no Block in hand: 13 at [2:72], 13 at [3:35], 12 at [3:75]. The
  reading fits (inferred).
- **Boss.** Act 1's boss threatened every turn from turn 1, and his count rose one a move. A strong deck felled him on
  turn 3 [3:122] and on turn 5 [1:145]. No turn did nothing.
- **Growth.** Every pick I made lifted the run. The starter alone would not have caged the Hall Monitor (38) on turn 3
  [1:89] or the boss (75) by turn 5.

## Findings for the fixer

1. **A typed end of turn that names a shut bursts the cage** (`mechanics/cage/index.ts` endTurn `read`, lines
   203-207). `read` maps any "shut..." to `press`, and `press` bursts when the bars are short, so the command
   `End turn: shut the door on one` played "the cage bursts (1 gets out)" [2:96]. Other seats of this round met it
   too. Mend: `read` refuses a shut word when `press` would burst, and a burst word when it would shut. Regression
   test: a short cage, the typed shut refused and the state unchanged.
2. **Cool Down and The Big Reveal with Confetti Cannon read all the Hype and spend half** (`rules.ts` `spendHype`,
   which says this is meant). The card says "gain 3 Block for each Hype spent". At Hype 11 it spent 5 and gave 33
   [1:140].
   - The words are false with the trophy, and the pair is a Block cash-in that keeps half its fuel each time it comes
     round. That is LN139's power-up that keeps no place, here as a trophy over a card that already pays (LN141's
     class).
   - Mend: the card says what it reads, for example "3 Block for each Hype you have", or the rule follows the words.
     Weigh the pair with the strength measure.
3. **Under `left:cornered-half` (and quarter) the words of the burst are reused.** "Cornered: it got out of your
   cage" and "It got out once." show on things never caged [2:38]. The end-of-turn line does not warn that a thing
   left at half its nerve will be Cornered [2:37]. This only matters if the arm is taken.
4. **Squeeze In reads the push with its panic, and Duck then takes the panic off and leaves the bars** [3:120]. It
   pays twice for one overshoot, once a fight, since it is used up. Measure it as LN141 asks. It may stand, because
   it is used up.
5. **"Hall Moth 2 mends 4, to 4."** [2:96] tells a burst's fall to half nerve as healing. Mend the words of the
   burst's Fright fall in the cage's words or the event it emits.

Met and already filed, not filed again: `T4-hero-lost` ("You lose N nerve"), `T5-barricade-close`, `T5-gus-early`,
`T5-room-story`, `T7-close-true` (two cells of one closed as "two guards in one cell" [3:14]), `T5-walked-hard`.

## Kept from round 4

Round 4 was a look-fix round on beast v0.5's pen. The mechanic it read is gone (LN187), so its pen findings do not
carry. I keep its asks that are still open and still met (the list above), and carry nothing else.

## The gate

I ran `pnpm yard check --stage T5 --game beast` in the lane at 2fee7ea3371f. It remade growth, strength, tiers, boss,
player-cause, census and ends for the lane's run folder, and it **fails**. Its verdicts are in
`yard-trunk-lanes/beast/scratch/checks/beast/verdicts/T5.json`, and the log is in the seat's scratch `gate.log`.

| Check | Verdict | What it says, and how my play reads it |
|---|---|---|
| fights.every-fight-ends (gate) | **fail** | Four lost fights of the first-time player are read as soft locks. Two examples: The Counting Man (seed 1000031: "push ... was back where it started by the next turn: every turn undoes his work") and The Gym (13 health, lost in 2 turns, "nothing in its log says why"). **Theory:** the cage empties at every turn's end by rule, and a shut door takes every bar. So push and bars return to their start every turn, and the work-undone reading (`sim/src/fight-ends-read.ts`) calls any lost fight with a run-in a lock. Both players lost from those boards in 2 to 8 turns: the fights ended. Filed as ask `T5-loss-read-as-lock`. In my 25 fights, none held me in a loop; the one I could not win killed me in 3 turns [2:119]. |
| content.counts-explained (band) | **fail** | Hype "stood in 137 fights ... and showed what it does in 0". My run 1 shows how: Hype stood at 8 from the Barricade [1:41] for five fights before The Unboxing was bought [1:94]. The Tin and the makers come before any reader. Cornered and the dares' forfeit timing are also named. |
| content.dud-census (band) | untrusted | It names Never Seen Anything Like It, Rattle the Bars and Double Dare. My theories for the first two are in "The job's readings" above. |
| balance.growth-pays, content.boss-threatens (bands) | untrusted | No fault listed. |
| bold.far-stronger, content.card-words, content.count-twice, fights.safe-wait (bands) | pass | Not applicable. |
| content.act-seams, content.board-ways, fights.harder-pays, players.wins-through (gates) | pass | Not applicable. |
| content.player-cause, players.growth-use (advisory) | pass | Not applicable. |

## Done and open

Done:

- Three whole runs on Hard: one won as decided, one won under `hype-rule:aimed`, one lost under `left:cornered-half`.
- Each run has a checked report.
- The mechanic actions are counted, and each fork has its arm and turns.
- The safest slow line is read, and five findings are written for the fixer.

Open:

- The gate fails on fights.every-fight-ends. I read it as the check calling losses locks, and it waits on ask
  `T5-loss-read-as-lock` (harness).
- The content.counts-explained band fails on Hype, Cornered, the big noise and the dares.
- Findings 1 to 5 above, for the fixer.
- `push` and `draw-back` were read from the job and from inference, not from a run.
- `gate` cannot be played from the text game.
