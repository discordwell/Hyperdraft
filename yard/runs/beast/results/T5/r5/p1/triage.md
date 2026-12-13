# T5 r5 p1: triage

Stage T5 (probes) of `beast`, round 5, on the cage pack (T3 r5's mechanic as T4 r2 built it). I read the job's 25
chunks (`run/jobs/T5/r5/p0/`), the lab's readings (`run/lab/`), the six players' reports and `bible/forks.json`, and
ran the stage's gate. I settled the seven forks, wrote them into `forks.json`, the plan and the variants, ran four
probes for what the job left open, wrote one failing test for each defect, and filed two asks to the harness.

The work is in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`), uncommitted, on `2fee7ea33`:
`bible/forks.json` (each fork's `settled`), `bible/plan.ts` (a comment), `variants/as-decided.ts` (a comment),
`test/variants.test.ts` (every fork settled) and `test/probes-r5.test.ts` (new). Probes and outputs are in my scratch
folder, `yard-trunk-lanes/beast/scratch/T5/r5/p1/triage/` (`settle.py`, `cellbars-noise.ts`, `cause-b*.log`,
`gate.log`, `gate-T5.json`).

Tests: the game's fast tests give 12 failed (the findings below) | 437 passed | 1 expected fail; `tsc -p games/beast`
is clean.

## The gate

`pnpm yard check --stage T5 --game beast` in the lane, at `2fee7ea3371f+dirty` (`gate.log`). It reads the same as
player-model-b's run at the head: **fail**, blocked by one gate.

| Check | Verdict | Cause |
|---|---|---|
| fights.every-fight-ends (gate) | **fail** | Two of the first-time player's lost fights are read as soft locks. Neither one is a lock (see "The job's readings"). Asks `T5-loss-read-as-lock` and `T5-lock-healthy`, to the harness. |
| content.counts-explained (band) | fail | Hype shows nothing in 137 fights (finding F8). Cornered, the big noise and the dares are open (O3). |
| content.dud-census, balance.growth-pays, content.boss-threatens (bands) | untrusted | The measuring player is the cause (player-cause), and no beam mends it. Ask `T5-end-turn-full-hand`. |
| bold.far-stronger, content.card-words, content.count-twice, fights.safe-wait (bands) | pass | |
| content.act-seams, content.board-ways, fights.harder-pays, players.wins-through (gates) | pass | |
| content.player-cause, players.growth-use (advisory) | pass | |

## The forks

All seven are closed on the arm the pack already plays, so no promise and no number changes. The job ran 40 dev seeds
for each arm, and no fight in any arm reached the cap. "Seats" counts the six players who read the fork, from play
or from the job. Each fork's `settled.why` in `forks.json` holds the full reading.

| Fork | As decided | Other arms | Direction | Seats | Settled |
|---|---|---|---|---|---|
| door-price | careless 2 of 40, reference 17 | one-a-bar 20, 34; no-held-door 0, 13 | careless lower, reference within 5 | 6 of 6 two-a-bar | **two-a-bar** |
| cell-bars | careless 2, reference 17; 15.2 health lost a won fight | needed 16, 28; 13.18 | careless lower, reference health within the noise | 6 of 6 every | **every** (the guard is breached; see below) |
| hype-rule | makers over Show 0; Show 5 | aimed 0; Show 2 | lower | 5 of 5 named | **named** |
| push | Show 5, Volume 0, plain 0 | half: every deck 0 | higher | 5 of 5 third | **third** |
| left | rise -2.60; reference 17 | quarter -2.18, 0; half -1.42, 0; bite -2.27, 0 | rise higher, reference within 5 | 6 of 6 nothing | **nothing** (no arm meets it) |
| draw-back | draw3 over the better route 0 | free 0.44 (draw3 4, Show 9) | lower | 5 of 5 put back | **put-back** |
| gate | best plain over Show 0 | boss-as-rooms 0.33; count-one 0.125 | lower, a route clearing 3 in 10 | not playable | **as decided** (the floor is unmet in every arm) |

The four hard calls:

- **cell-bars closes on `every`, though `every` breaches its own guard.** Every raises the reference player's health
  lost in a won fight from 13.18 to 15.2. I paired the arms fight by fight (`cellbars-noise.ts`, 320 fights): +2.02,
  90% interval [+1.64, +2.39]. That is past the noise, but it is 3% of his health. The other arm, needed, misses the
  direction by 14 acts of 40. It also turns the bars into one pile that every door draws on, so the slow line gets
  safer (LN179, LN180). And it leaves Scaffolding and The Old Padlock with nothing to do, because their only job is
  needed's rule for one fight or one door (LN79).
- **door-price: the measure is flat between `two-a-bar` and `no-held-door`.** The careless acts are 2 against 0 and
  the reference acts 17 against 13, both under the five-act noise. Two-a-bar keeps the held door, which is the answer
  to a short cage that every deck holds at every turn's end (LN153, LN154). Without it, the careless player bursts 1.32
  times a fight. Its turns also swing: every seat held 1 to 4 doors a run, and each hold was a priced choice.
- **left: no arm meets the direction.** Under every arm, the slow player's cost a turn falls as the turns pass,
  because the room thins as things are caged. Every arm but `nothing` drops the reference player's Act 1 from 17 acts
  of 40 to 0, losing at the boss and the Eyes. The cornered arms tax a thing's progress toward its nerve, not a wait. A
  thing kept under half its nerve is never Cornered, so bars first and one big turn stay safe. A 75-nerve boss that no
  single hand can scare to his nerve is Cornered for turns: first-timer-a's hits went 13, 19, 28, and model-d's quarter
  arm cost 18 health over the act on the same seed and lines. Under `nothing`, no wait is safe: everything not shut in
  acts every turn, at a steady price (LN254, fights.safe-wait passes). A rule that prices a long wait in a room needs a
  new arm, and promise 25 forbids one keyed on the turn's number.
- **gate closes as decided, with its floor unmet.** No route clears three acts of Act 2 in ten in any arm: the Show
  clears 0.125, 0.15 and 0.2. A smaller boss lifts the plain decks as well as the routes, so the miss belongs to the
  routes (O1; LN250, LN252), not to the boss's size.

### The routes each arm leaves

| Fork | Arm | Routes it leaves | What it asks the player to arrange |
|---|---|---|---|
| door-price | two-a-bar | the Show, the Volume, the cage route (Spooked and the loud cards) | bars up before the run-in turn; a hold priced against a turn of hits |
| | one-a-bar | the same, flatter | little: the hold is always right, and Spare Key does nothing |
| | no-held-door | the same, with A Hundred Days and Squeeze In the only finishers | the run-in turn exactly covered, or a burst |
| cell-bars | every | all three; group cells pay by the square | bars timed to the run-in turn, a room brought to its nerve on one card |
| | needed | a bars pile that every deck carries | nothing; Scaffolding and the Padlock are blank |
| hype-rule | named | the Show, a route of makers and readers | a maker and a named reader |
| | aimed | Hype as a flat lift for any deck holding the Tin | nothing: the starter's own scares carry it (LN139) |
| push | third | the Show (5 of 40 at Act 2) | as door-price |
| | half | none: every deck clears 0 | |
| left | nothing | as decided | |
| | cornered, bite | none at Act 1 for the reference player (0 of 40) | each thing kept under half its nerve until one turn sends it in |
| draw-back | put-back | draw as a bridge | what goes back on top |
| | free | a plain draw deck (4 of 40) next to the routes | nothing |

No arm leaves one route winning every run. At Act 1 the seats won 15 of 16 runs with five kinds of deck: the Volume's
one big turn (Air Horn to 67 Fright with Bullhorn, Encore, Hello and House), the Show with Crowd Barrier or Squeeze In,
the Spooked cage route, bars and Block with dares, and a near-plain deck.

## The job's readings

- **Strength** (`run/lab/strength.md`): no card carries a deck and none does the starter's work. The strongest card
  is 1.0 times the next (bold.far-stronger passes at 1.02). Nothing to do.
- **Player cause** (`run/lab/player-cause.json`): **the player is the cause**. A search five times as wide beat 7.8% of
  its turns (the line is 2%) and won +0.065 more runs. The brief asks for the narrowest trusted beam in
  `players/search.json`, so I read the measuring flags with `--beam` (200 dev runs each):

  | Beam | Turns beaten | Runs won, then wider |
  |---|---|---|
  | 20 | 5.8% | .410 to .430 (ns) |
  | 30 | 4.9% | .420 to .440 (ns) |
  | 60 | 9.5% | .355 to .440 (+.085, significant) |
  | 30, 360 nodes | 4.9% | the same 171 of 3500 turns as at 120 nodes |

  No beam reads trusted, and the node cap is not what binds. At every beam, the worst turn ends the turn with a full
  hand of playable cards, where the wide search plays four cards and saves the fight: seed 1000220, fight 5, turn 1,
  +997 HP. I wrote no `search.json` and filed `T5-end-turn-full-hand` to the harness (the class of `T5-search-order`).
  While the player is the cause, no reading moves a card, so the census and growth findings below wait on the ask.
- **Dud census** (`run/lab/census.md`): Double Dare (-0.18), Rattle the Bars (-0.08) and Never Seen Anything Like It
  (+0.09) are below the line for both players, and no card's pay changes sign between them. The reading is untrusted
  (above), so the cards wait. Their causes, as the seats theorise them, are in T2.
- **Growth** (`run/lab/growth.md`): growing pays. Act 1's boss falls in 24% of runs for the first-offer drafter and 49%
  for the table drafter, against 10.5% for a drafter who takes nothing. The gate's own reading is untrusted for the
  player cause.
- **Boss** (`run/lab/boss.md`): the Counting Man threatens on every turn after set-up (0% idle). Every seat's boss
  fight was the run's costliest, with hits of 6, 9, 12 and 17 as his count rose. LN74 holds. No measuring run reached
  the three elites, which are read in the lab only (`T5-relic-value`).
- **Fight ends** (`run/lab/fight-ends.json`): no fight cannot end. 62 Counting Man fights end slowly, in 11 to 13 turns
  against the ordinary 6, but they end. The gate fails on the first-time player's two "soft locks", and both are
  losses:
  - The Counting Man (seed 1000031, fight 37) reads as "work undone" because push returns to 0 every turn. The cage
    empties at each turn's end by rule, so this is not the player's work being undone.
  - The Gym (seed 1000150, fight 155) reads as a lock because `trapOf` (packages/sim/src/soft-lock.ts) counts the hero
    as healthy at half the health he began the fight with. He began it at 13 of 70 and died in two turns against an
    incoming 14.

  Asks: `T5-loss-read-as-lock` (model-b's) and `T5-lock-healthy` (mine, naming the second cause). In play, no seat met
  a lock in the sixteen runs.

## Late notes placed at T5

- **LN250** (the route's lead is a draw card). The Show, which holds Turn It Up, clears 5 of 40 at Act 2. The Volume,
  which holds Encore, clears 0, so Encore does not lift its route there. In whole runs, Encore pays +1.38 (third of 49)
  and Turn It Up +0.94. The reading the row asks for, each route with its draw card swapped for a plain one, waits on a
  trusted player (O1).
- **LN251** (A Hundred Days below Steel Bars at a boss). Four seats give the same theory. A Hundred Days can be played
  only with something in the cage, and the cage holds something only in the middle of the turn the hardest pusher runs
  in. Drawn on an earlier turn, it is dead and goes to the discard. Steel Bars banks into an empty cage on any turn. In
  whole runs it pays +0.77 (above the median), so the gap is the boss's alone (T3).
- **LN252** (no bars or crowd deck clears an act). The plain bars deck clears 0 of 40 at Act 2. Model-a's bars deck
  banked 59 bars against a need of 25 at the boss: Fright was the limit, not bars. The family's one converter, Rattle
  the Bars, is a dud for the reason the seats give (T2). The families' makers, payoffs and bridges are A3's (LN256).
- **LN253** (Take Cover carries every deck). On the real engine it does not. In the starter it reads +0.7 over the
  median card [-0.1, +1.7], at 1.0 times the next card, and it is fourth of 49 in the census (+1.41, between Lean on It
  +1.59 and Encore +1.38). The row's reading came from the synthesis's simulation. It stands, and no card moves anyway
  while the player is the cause.
- **LN254** (a slow line pays a steady price). Confirmed. Every seat's slow probe paid the room's hits each turn,
  steady and not rising: model-a paid 11 then 15, model-c 2, 18 then 0. fights.safe-wait passes at 9.0 health for four
  turns of waiting.
- **LN255** (six starter cards cannot be taken out). I weighed it and picked one kept copy of each kept kind (F11).
  Every seat that met the shop saw only Surprise! and found cards on its take-out list. The Surprise!s are the
  starter's only aimed scare, so the remover can thin only the cards a deck most needs. LN77 asks for a means that
  lessens what a larger deck costs, and this remover hardly does. One kept Duck still puts the calm in every deck
  (LN153).

## Promises play broke

- Promise 10 ("what the screen shows ... is what the end of the turn does"): a typed shut bursts the cage (F1), and
  the cage names a play of A Hundred Days that is not in hand (F6).
- Promise 19 (a lost dare's forfeit "lands at the first turn of the next fight"): the run's last fight has no next
  fight, so its dare is free (F2).
- Promise 8 (Cornered "until it is caged"): the status falls off a thing that is still Cornered (F9).
- Promise 14 ("her page says why"): the text game's shop says nothing about the kept cards (F11's page; model-a,
  first-timer-a and first-timer-b).

## Findings for the fixer

Each finding has a failing test in `yard/games/beast/test/probes-r5.test.ts`, which fails at `2fee7ea33` for the reason
its name gives. Duplicates are merged and named once.

| # | Worst | Finding | Seats | Where |
|---|---|---|---|---|
| F1 | 2 | A typed `End turn: shut the door on one` plays press, which bursts a short cage (6 to 12 health and Cornered) or passes a turn on an empty one. Wanted: a typed shut is refused unless press would shut. | a, b, d | `mechanics/cage/index.ts` `endTurn.read`. `read` has no fight, so the fix needs a payload `problem` can refuse, or the fight passed in. |
| F2 | 2 | A dare lost as the run's last fight clears is owed at a next fight that never comes, so its forfeit is never paid and the dare card's bars and Loud are free at the boss. | c, d, first-timer-a | `mechanics/dare/index.ts` (`owed`, `run.close`). Promise 19 changes with the fix. |
| F3 | 2 | The Bullhorn makes the first loud card "Loud 3 more", but the big noise reads the printed Loud. Found You! at Loud 5 added 0, while Encore at 6 added 6. Fix the rule, or reword The Bullhorn and the big-noise line. | a | `mechanics/cage/rules.ts` `noise` |
| F4 | 2 | Double Up+ and A Hundred Days+ have their base's face, so a Rest's study can buy nothing. | a, first-timer-a | `mechanics/cage/cards.ts` lines 102, 137 |
| F5 | 1 | Row 11 is three or four identical Rests, each only the way on to the boss: a chooser with one choice. content.board-ways cannot see it. | all six | `content/map.ts` `beforeLast`, `width` |
| F6 | 1 | "A Hundred Days would shut X in a cell of its own." shows while the card is in the draw pile or used up. | a, c, first-timer-a | `mechanics/cage/words.ts` `picks.lockOne` reads the whole deck |
| F7 | 2 | Cool Down says "3 Block for each Hype spent", but under Confetti Cannon it spent 5 of 11 Hype and gave 33 Block. This is a cash-in that keeps half its fuel (LN139, LN141). Fix the words or the rule, then weigh the pair. | b | `mechanics/cage/rules.ts` `spendHype`; The Big Reveal too |
| F8 | 2 | The Biscuit Tin puts Hype on the screen of a deck where no card names it, against the view's own rule. This is most of the band's "137 fights, shown in 0" (LN172). | first-timer-a, b; gate | `mechanics/cage/words.ts` `cageView` `hype` |
| F9 | 1 | Cornered is a share of the shown hit, rounded down, so a hit of 1 leaves 0 stacks and the screen says "Cornered ends" while the thing is still Cornered. | d | `mechanics/cage/rules.ts` `corneredStacks` |
| F10 | 1 | The narration says one event twice: a prize's lost move ("loses its next move" twice a thing), and the count's line "counts on, and hits harder for it" beside "has Counted +1". A burst's fall to half the nerve reads as healing ("Hall Moth 1 mends 4, to 4."). Two tests; the count line is the same class, so extend the first. | a, b, d | `mechanics/cage/words.ts` 345, 363 |
| F11 | 2 | LN255: Put Up Bars, Duck and Hello, Everybody! are kept by kind. Keep one copy of each kind and let the rest go; promise 14 and the shop's words follow. Core's `removable` keeps by card definition (`kept`), so a per-copy keep may need an ask to the harness, as its "last Attack" rule does. | a, d, first-timer-a, b | `mechanics/cage/cards.ts`, `bible/plan.ts` promise 14, core `run/fence.ts` |

Tuning findings (data for the fixer, each with its theory; no card moves while the player is the cause):

- **T1, worst 2: no route carries Act 2.** At 17 cards, the Show clears 5 of 40 acts, the Volume 0 and every plain
  deck 0. This is LN250, LN252, LN201's T1 and the gate fork's floor. Model-d's theory: on the real modules, Fright
  is the limit, not bars, and the Volume's makers do not feed its readers often enough. The test: each route with its
  draw card swapped for a plain card, and with its readers swapped, at Act 2's size, once the player reads trusted.
- **T2, worst 2: the three census duds**, retuned from their causes once the census is trusted (LN85, LN86):
  - **Rattle the Bars** takes every bar down on the turn the cage needs them. It pays only on a slow line that piles
    bars over turns, which is LN180's line (b, d, first-timer-a). Test: the census with it reading "half your bars".
  - **Never Seen Anything Like It** scares 4 for each status on its target. Act 1's decks give a thing 0 to 2 statuses,
    so it scares 0 to 8, less than a Surprise! (b).
  - **Double Dare** bets on a cell of three in rooms of one to three things, and its Hype needs a reader that Act 1
    decks seldom hold (d). It pays nothing in Act 1 for both reasons.
- **T3, worst 1: A Hundred Days at a boss** (LN251). The theory is above. Test: the boss fight with the card held
  until the run-in turn, against dealt at random (model-a's probe).
- **T4, worst 2: The Hall Monitor** cost 23 to 32 health in model-d's three runs, more than the boss. It pays +2 prize
  money plus a trophy and a card, and the measuring players never fight it (`T5-relic-value`).

Read and left as they are: Squeeze In's push with panic, then Duck (pays twice, but used up; census +0.66, mid-table;
LN141). The Spooked and Bullhorn spike on the boss (arranged; owner wants power that pops). Hard fights paying less
prize money than plain ones (the trophy is their pay, and fights.harder-pays passes). The Biscuit Tin as Nan's
first pick (a resource that pays once a reader comes, LN81; F8 takes its screen).

## Open

- **O1.** No route carries Act 2 (T1). This waits on a trusted player and A3's pool (LN256).
- **O2.** The gate's fights.every-fight-ends fails on two losses read as locks (asks `T5-loss-read-as-lock`,
  `T5-lock-healthy`).
- **O3.** content.counts-explained also names Cornered (2 fights, too few to read), the big noise (shows its work in
  9 of 53 fights; theory: its readers are played before the noise builds, or not at all) and the dares. The dares' sentence says the
  forfeit lands "next turn", while the check reads it at the turn's end, and their money pays only as the fight closes.
- **O4.** content.dud-census, balance.growth-pays and content.boss-threatens are untrusted until the turn search stops
  ending turns with a full hand (`T5-end-turn-full-hand`, `T5-search-order`). The elites are read in the lab only
  (`T5-relic-value`).
- Asks still open that the seats met again: `T4-hero-lost`, `T4-incoming-hold`, `T4-nan-order`, `T4-zero-pay`,
  `T4-row-counts`, `T5-trophy-leave`, `T5-card-now`, `T5-offer-gloss`, `T5-text-intro`, `T5-target-slot`, and
  gameplay's story asks for A1 and A4 (`T5-gus-early`, `T5-room-story`, `T5-walked-hard`, `T5-barricade-close`,
  `T7-close-true`, `T7-ruth-cold`, `T7-room-lines`, `T7-cell-nine-line`, `T7-tenant-moth`).
- Data for the words stage, not a defect: A Hundred Days still says "with a hundred days on its door", and no count
  or line shows a day (first-timer-a F4, LN171). The wording is the owner's LN7 example, kept under its dated comment.
  One count reads three ways on one screen: "nerve left 8/14" on the row, "Fright 6 of nerve 14" on the cage, and
  "loses 4 nerve" in the log. Both first-timers still explained it.

## Kept from round 4

Round 4 read beast v0.5's pen, which is gone (LN186, LN187), so none of its readings, findings or tests carry. Its
`probes-r4` tests left with the pen at T4 r2. I kept its method: each route read beside plain decks of its size, a
weak card retuned from its cause, and a need in another lane filed as an ask. I also kept its asks that are still open
and still met (`T5-search-order`, `T5-relic-value`, and those above).

## Done, and what is open

Done: the seven forks settled and written into `forks.json`, the plan and the variants, with the test that holds
them. Four probes: the cell-bars guard, and the player at three beams and at a node cap. Eleven findings with twelve
failing tests. Four tuning findings with their theories. Two asks to the harness. The gate is shown.

Open: F1 to F11 for the fixer. O1 to O4 and the asks above. No fork stays open.
