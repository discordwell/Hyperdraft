# Harness unit HJ: the check

The owner played the second game's slice five times on Hard (BRIEF 5.24) and found it solved: one card laid last
behind whatever is in hand carries the run, the last boss does nothing, the first turn hits a hand with no defence, and
a harder fight pays nothing more. This unit makes the harness ask, in every game, for more than one arranged way to
break the game, a boss that acts, an answerable first turn, and a harder fight that pays and says so. I built none of
it. I merged builder B (`origin/yard-hj-b`) and the trunk into `yard-hj`, made the changes both builders left, played
the slice, broke the measure, and read the fight checks on both games. Notes: `yard/notes/hj-check.notes.md`. The
unit's report: `yard/notes/harness-HJ.md`.

## Merges and what I changed

- `origin/yard-hj-b` merged clean (`0122e0305`): BRIEF 5.23 and 5.24 were the same lines on both sides; `targets.ts`,
  `package.json` and `rows.json` took both builders' blocks.
- `origin/yard-trunk` at `12e746944` (the third game's T1 run, harness units HK and HL's asks, the second game's
  balance read) merged clean (`2b23ab185`). Nothing in it touches `harness/checks/bold`, `harness/checks/fights`,
  `packages/discover` or `packages/sim`'s new files; its stage texts (G1, G3, T2, T6, T7) are not the ones this unit
  changed, and its stage-text test now reads the send-back roles too: the briefs suite passes 74 at the merged head.
- **The contract member** (builder A's ask). `Mechanic.scales(game, card)` in `packages/core/src/mechanic.ts`: what a
  card the module fires grows with, in the module's words, or core's "turns"; documented in
  `docs/yard/harness/X4-contract.md` ("What HJ added"). `packages/discover/src/scalers.ts` reads it with no cast.
  `mechanic.contract` fails a `scales` that is not a function (`mechanic.type`).
- **Its gate is a check of its own, `mechanic.scales`** (T4; `harness/checks/mechanic/scales.check.ts`, plant
  `mechanic.scales-unstated`, test `harness/test/mechanic-scales.test.ts`, 4 tests). It fails cards that carry a
  module's data when the defining module states no `scales`, and a statement that throws or is not a list of words.
  It is not inside `mechanic.contract`, as builder A asked, because the second game's own test
  (`games/delve/test/game.test.ts`) asserts that `mechanic.contract` passes on delve with no fault, its course states
  no `scales` yet, and that file is the game's lane's: a fault there would turn the trunk red. Read on the games: the
  first game 0 of 112 cards carry module data (pass); the fixture 0 of 6 (pass); the second game 22 of 23 (fail, each
  named). With the measure's stand-in as its `scales` the second game passes (read by hand: the test reads fixed games
  only). The plant is caught on the first game, the fixture and the second game.
- **A defect, fixed, with a test.** `bold.routes` and `bold.one-route` filed every fault under L122, a row of the first
  game alone ("there's just not enough bleed"), though they hold every game. BRIEF 5.24's rule is now a row of every
  game, `B5.24-routes` (philosophy, kept), held by `bold.routes`; both checks file under it, `bold.spike-proved` names it,
  and the three targets and plants name it. Test: "file every fault under a row of every game" in
  `harness/test/bold-routes.test.ts` (it fails with L122). L124 was pending on `bold.spike-proved`, now registered:
  bound.
- **A6** names `routes.count` and `routes.one-route` among its bands and the command that reads them. My first wording
  took it 18 words past its page; cut back (`1938b9e5d`).
- My first test of `mechanic.scales` read the second game; `live-games.test.ts` (no harness test reads a live game)
  caught it in `pnpm game`, and the test now reads the first game and the fixture only (`95fe81547`).

## 1. Play before the measure

Seed 2412, Hard, the text game (`pnpm play:session`, logs in my scratch `hj/runA`, `runB2`, `runB3`). The slice's head
(9fb60486e, T7 r7) is an ancestor of `yard-hj`, so "T7 merged with this one" is this branch. I played the first
fights of each run by hand with forecasts, and the plain fights after them by a script that applies my stated policy
(`hj/drive.py`), stopping at each boss to play it by hand.

- **Built on Drive Home, laid last behind whatever is in hand.** Every fight fell in 1 to 4 Works. Drive Home dealt 32
  on turn 1, 72 on turn 2 behind Swing Through, 96 to the Ice Cave's elite on turn 3, and 48 then 96 to the Great Tor:
  Act 1's boss (143) died on Work 2. In Act 2 it hit 120 and 144. The run died on Maren's first turn: at 26 health,
  her Spear (14 twice) reaches past walls and nothing in the deck answers it. A careless plain fight had cost 44
  health before her; no other fight came close.
- **Refusing Drive Home** (the same seed). The same rows deal 8 to 26 a Work. Wolves at the Fold took 7 Works against 4.
  Where a built row would let Drive Home on the last block hit 32, Chisel there hits 12. Both runs died in Act 1, before
  the first rare choice (Temper, Raise the Fold, Light the Room come at the Act 1 boss): one played by my script
  throughout, at Three Wolves; one by hand for two fights and then the script, at the Ice Cave, which Hard forces on day
  4. My script is a weak player, so these deaths say the starter without Drive Home is slow (a quarter of its damage),
  not that it cannot win.
- **The owner's five runs** (`pnpm sim:runlog --bot none`, then the damage in each turn log counted per card firing):
  Drive Home dealt 69, 37, 68, 74 and 74% of all damage; it was laid last in 23 of 26, 2 of 6, 23 of 26, 28 of 31 and 6
  of 7 of the rows that held it; it dealt every hit of 100 or more but six. Every run forged it first or second, and
  both wins forged it to the top tier. Temper was taken in three runs and laid 6 to 14 times; its worth is inside Drive
  Home's share (it raises Drive Home's tier). **Both wins rode Drive Home. No win rode another route.** The trunk's
  balance read (`yard/notes/delve-balance/solved.md`) finds the same by its own count (66 to 72%), and that a strong
  player wins 64% of Hard with the starter alone, Drive Home forged first, taking no card.

**The measure, run again by me** (`pnpm discover:routes --game delve --scales notes/harness-HJ-a/delve-scales.ts#scales`,
seed 7, 48 fights an arm; builder A used seed 1): it agrees with builder A to within the intervals.

| Scaler | Alone | Among filler | Verdict | Partners |
|---|---|---|---|---|
| Drive Home | 2.69 with two copies added (the starter's one: 1.66) | 2.37 | self-starting | Temper x3: 36.9 |
| Temper | 14.54 | 12.72 | self-starting | Drive Home x3: 27.7 |
| Light the Room, Struck Lode, Raise the Fold | 6.24, 4.18, 3.99 | about the same | self-starting | each other |
| Burst the Vein | 1.54 | 1.48 | rides Struck Lode | |

Separate arranged routes: 0. Routes: Drive Home + Temper (one route: each names the other its partner) and Raise the
Fold + Light the Room + Struck Lode + Burst the Vein, both self-starting. No share of wins is read: the lab's players
win 0 of 40.

**Does it tell the same story?** Yes on the verdict: the pool is solved, no route asks anything, and Drive Home asks
nothing. Three differences, each one a limit of the measure, not of the game:

- **It calls Drive Home self-starting only at three copies.** One Drive Home, the owner's case, reads 1.66, under the
  line, because the lab reads every card at the starter's tier, and what carried the owner's runs is the forge raising
  that one copy. The run-level growth (the forge, a tier over a run) is not in the lab's fights.
- **It joins Temper to Drive Home.** That matches play (Temper's worth is raising Drive Home). The owner counted them as
  two ways; by the measure's own rule a route that feeds another is one.
- **It calls Temper, Light the Room and Struck Lode self-starting** on fights stretched to nine turns at ten times the
  health, where a counter that grows by one a Work has time to grow. In whole runs on Hard the balance read finds each
  a trap for a strong player (one taken: 11%, 7.5%, 3.5% against 64% with none), and they did 6 to 13% of the owner's
  damage. The growth line over-reads slow turn counters; it prices neither the noise they make nor the fights that end
  by Work 3.

Shares: unread by the tool. By the owner's runs, the Drive Home route takes both wins (100%).

## 2. Breaking the measure

Plants on the first game (core operations, read as data), the measure at a cut shape (15 fights an arm, quick 4,
shortlist 3, partners 3, filler 3 draws), and arms read directly. Scripts: my scratch `hj/break/`.

| Case | What the tool said | Would a designer agree |
|---|---|---|
| A scaler that needs one partner and nothing else (Cash grows with a tally only Mark gives) | At 3 a stack: dead (Cash and Mark 1.03; with three Marks 1.25). At 15 a stack: arranged with Mark (2.78; alone 0.80, among filler 1.44, Mark without it 0.60) | Yes both times: the weak pair truly never breaks a game, the strong one is the textbook arranged route |
| A scaler whose count is the turns passed (a Habit: 1 Grit each turn) | Self-starting at three copies (2.70; one copy 2.00) | Yes by the rule (it asks nothing); a designer may call three copies a choice, which the rule does not |
| Strong, not scaling: a multi-hit of 14 x3, and a single hit of 45 | The multi-hit: "strong: its size carries it, no route" (3.07 with its count held at nothing). The single hit is no scaler by data and is never judged | Yes: neither is called a route |
| Two scalers fed by the same partner | The second payoff was too weak to clear the line (dead, 2.23), so I read the merge directly: one partner shared, one route; own partners, two; sharing one generic card of two (Jaccard 1/3), two | Yes |
| Ten routes, each weak | All ten dead (0.81 with its partner); 0 arranged; `bold.routes` fails 0 of 2 while `bold.spike-proved` passes | Yes: ten ways that never break the game are none |

And one the stand-in missed: the second game's Topple hits for the health of the walls to its left, which mend at every
Work, so it is a scaler; the stand-in states nothing for it, so the measure never read it. Read with one line added,
it is dead at the line (alone 1.00, among filler 2.41, no partner kept). The pilot does not build walls for several
turns to topple them later, so an arranged route that needs foresight over turns reads as dead: the measure sees as
far ahead as its pilot.

## 3. The fights checks, by my own count

**A boss that does nothing.** From the owner's runs, each enemy turn the named foe lived, by its own lines in the turn
log (it hit you, met your Guard or a wall, called someone in, or put a status on you; else quiet):

| Fight | My count (owner's play) | The tool (random / strongest) |
|---|---|---|
| Aldous Stowe | 4 of 4 quiet, 2 fights | 63% / 67%, 54 turns |
| Maren | 2 of 8 quiet (her Stand) | 0% / 0% |
| The Great Tor | 5 of 11 | 27% / 31% |
| The Sea Serpent | 4 of 10 | 31% / 34% |
| The Ice Cave | 1 of 16 | 0% / 0% |
| Two Cage-Tenders | 1 of 4 | 29% / 28% |

Same verdict: Stowe is the one idle boss, above the 45% line by any count; his opener and his call are taken off by the
kit's warmth and song, and he dies by Work 3. My Tor and Serpent read higher than the tool's on 10 to 11 turns each
(their Gather and Coil turns); the intervals are wide.

**The first turn**, 200 opening hands of the starter on Hard against each fight's first enemy turn, an answer being a
card that, laid alone, takes health off that turn (by the engine):

| Fight | No answer | Costs with none / with one | The tool |
|---|---|---|---|
| The Woken Bear | 31% | 26% / 11% of 70 | 23% (decks as met) |
| The Ice Cave | 30% | 27% / 15% | 30% |
| The Great Tor | 32% | 37% / 23% | 30% |
| Maren | 100% | 40% / none | 100% |

The only answer the starter ever holds is its one Drystone Wall. The tool agrees.

**The elite's pay, by the content.** `games/delve/content/acts.ts`: gold 15 a plain fight, 30 an elite, with no shop to
spend it; `eliteRelicOffer: 0`; an elite's offer is rarer odds, one card choice as a plain fight. In play the Ice Cave
paid 30 gold and Chisel, Read the Grain or Pick. The tool's fail on all three elites is right.

**The page.** On a scratch build of the slice (`packages/shell/bin/build.ts`, the frames pass, and `loops/facts.ts`, 52
frames at 5 sizes, client 68fc81e83283): `screen.harder-way` fails `screen.harder-unseen`: 5 pages offer ways on, the
elite on none. (The graphics lane's own facts are older than its client and the check calls them untrusted, as it
should.) Planted pages, on the second game and on the fixture's stub: the harder way unmarked fails
`harder-unmarked` and `harder-pay-undrawn` on both; marked with its pay not drawn fails `harder-pay-undrawn` on both; a
page with one way fails `one-way`; marked and paid passes on the stub and fails on the second game, whose elite pays
nothing a word could draw. Right: the page cannot show pay the fight does not give.

## 4. The first game

- **Routes** (builder A's run, `yard/notes/harness-HJ-a/four-dollars/`): Grit self-starting and riding 100% of the
  reference's 15 wins; Bleeding 93%; the case's steps 73%; Dutch Courage and Jimmy 60%; one arranged route, Paper Trail
  with Coffee Royale, which the reference never takes. As a player of the first game: right. The owner said so in his
  own words ("the only way to scale damage is the grit"; Bad Temper, the card "incredibly powerful" because it is
  tossed, not spent), and the 5.10 rule gave every deck a spike that pops by itself. The shares are inflated: a deck
  "rides" a self-starting route when it holds any one of its starting cards, and Grit's route holds five plus six
  riders, so nearly every deck rides it. Direction right, size noisy.
- **Bosses**: every boss and elite passes `fights.boss-acts` (0 to 9% quiet under random play, one elite 22%).
  **First turns**: none listed (2 to 4% an act). Both read right for the first game: its bosses press, and a case's
  opening hits are small. I did not run the first game's fight checks again (77 and 38 minutes at this load); these
  are builder B's readings.
- **Unchanged.** My changes to shared code are an optional type member in `packages/core/src/mechanic.ts` (no code
  reads it at run time; the first game's modules state none) and the cast dropped in `packages/discover`. At the merged
  head: typecheck 31 projects clean; `pnpm game --game four-dollars --workers 2` ok in 243 s, 38 of 38 steps (fast
  tests 4,081 passed, the behaviour digest and the text digest's sample among them; harness tests 295; briefs 74;
  screen checks 183; ledger ok); the trace gate (`vitest --project soak-trace`): `trace.soak` passed; `behaviour-digest.soak` timed out at its own 1,200 s, with the other file and again alone (load 7 to 9), as it did for the her-mark-4a and L2 checks under load (a problem the base has); the routes soak (the line's controls and the planted Demon Form) passed. I did not play the full
  text digest (about 15 minutes an item at 2 workers): no code the first game runs changed.

## 5. The stage texts, as the designer handed them

- **Would they still produce "the card that gets more powerful when you just place it at the end"?** Less likely: T3's
  draft, judge and synthesis, A3 and its seats, T5 and A7 each name it ("a card that pays for being laid last", "one
  laid last behind whatever is in hand") as what a route must not be, and A3's gate reads the measure. But the measure
  that holds the gate would pass the owner's own case: one copy, raised by the forge. A designer who cuts Drive Home's
  size until three copies read under the line clears `bold.spike-proved` of Drive Home and leaves the run as it was. The texts say
  "keep its height" and "a count the player arranges"; until the lab reads a card at the tier a run reaches, that is
  held by words alone.
- **Would they produce a pool with no scaling, or a cap?** No. `bold.routes` needs two separate arranged routes over the
  line and `bold.spike-proved` fails a pool with no scaler; every text keeps "never a cap" (L125) and T5 keeps "never
  closed toward the safer arm". One risk to name: T3's "not a lasting effect that grows by itself" reads, to a
  designer, as "no Demon Form", the owner's own example in 5.10. That is the owner's 5.24 turn ("I know I said ...");
  the texts should keep saying what replaces it (a count the player arranges, at full height), and they do.
- A4 and G2 (builder B) ask for a boss that asks something most turns, an answerable first turn, and a harder way that
  pays, marked with its pay drawn. Plain and checkable.

## What I did not do

- I did not run the first game's fight checks or its full text digest again (see 4).
- The owner's latest request, relayed with this run (the second game's figures in a block-world, voxel look), is not
  this unit's.
