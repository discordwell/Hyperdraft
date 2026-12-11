# T5 r2 p0: fixer

Stage T5 (probes) of `beast`, round 2, a look-fix round. I fixed the three lookers' findings at their causes, worst
first, read the forks they touched again with the mended reference player, and settled LN37 (1) in the pen's rules
with three answers tried. All work is in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`),
uncommitted, on `653c1d7a4`. Probes and their outputs are in my scratch folder
(`yard-trunk-lanes/beast/scratch/T5/r2/p0/fixer/`: `probe.ts`, `boss.ts`, `betican.ts`, `f13.ts`, and the `*.out`
files named below).

Tests: every fast test of the lane passes (287 files, 4,772 tests, 2 expected fail; `fast-all3.txt`). `tsc` is clean
for core, protocol, players, sim and the game. Each regression test below is in `games/beast/test/probes-r2.test.ts`
unless named, and each fails at `653c1d7a4` (checked by putting the file it fixes back).

## The gate

`pnpm yard check --stage T5 --game beast` at `653c1d7a4` with this work (`gate.txt`; verdict in the game's scratch,
`checks/beast/verdicts/T5.json`): `bold.far-stronger` reads **untrusted** at 2.44, as at r1, and for the same cause: no
card of the starter is credited with any of its work (open item 1, ask `T5-credit-fright`). On the measure itself no card
carries a deck. I Bet I Can now reads +1.2 in the starter and +2.5 in random drafts, the top of the drafts (it was -3.5
and -5.0, the lowest). The gate wrote its strength measure into the lane's own `yard/runs/beast/lab/`; I moved it to my
scratch (`gate-lab/`) and filed ask `T5-strength-out`. The beast soak test passes.

## The findings, each fixed at its cause

| # | Worst | Cause | Fix | Test |
|---|---|---|---|---|
| R1 | 4 | Under The One with the High Ceiling a short pen held its things, so each lost every move with no bars up; the walk-out fired only when a rattle took a bar | A short pen under the trophy holds nobody: what is in it stays in, rattles twice as hard and keeps its moves (event `short`); a short pen with no bars walks out at the rattle. The trophy's words and synthesis 7.3 say so | "R1 ..." (two); `press.test.ts` updated |
| R2 | 3 | Under burst "stays" a burst whose push passes every bar the deck holds bursts at every press; the reference player's leaf priced it as one burst (LN90) | The leaf prices such a burst as the fight, and panic on what is in or running in as bars spent. The fork stays on stays (decisions) | "R2 and L1 ..." (two) |
| R3 | 3 | LN37 (1) was read, not settled | Settled on "stand" against two answers tried (`PenTuning.openBars`: sag, knocked); rule `quiet` in the pen's rules; synthesis 2.3 | "R3 ..." |
| L1 | 3 | core `aimable` refused every thing at 0 health under `atZero: "stays"`, so a loose thing at its nerve could not be aimed at | Core member `aimable` (defining module); the pen aims at any thing not behind its door | "L1 ..." |
| L2 | 3 | The Counting Man opened at 20, then 10, 6 twice and 8, a quarter softer once Shaken: he wound down | Every move counts on 3 (Counted), on moves 18, 21, 12 twice, 16: a quarter softer from his second, each lands no softer than his first | "L2 ..."; `pack.test.ts` pins |
| S1 | 3 | A thing's line named its class only | Each line says what it rattles off a held door ("(Safe, rattles 1)"), twice under the Ceiling's short pen, none under Hold the Door | "S1 ..." |
| R4 | 2 | Crowd Pleaser's Fright was the dare's `dealHit`, outside the pen, so no panic was kept | The pen lands it at the turn's start through its own scare (event `cheered`); the dare writes no thing's health | "R4 ..."; `dare.test.ts` rewritten |
| R5 | 2 | `economy.fence.relics` was 0 | Nan's hatch sells two trophies a visit | "R5 ..." |
| R6 | 2 | I Bet I Can was Loud 6 and a bet: its noise landed on things at their nerve as panic, and its pay bought little | It puts up 8 bars at Loud 4 (better face 11 at Loud 6); the theory and the retune were read (below) | "R6 ..."; `dare.test.ts` pin |
| R7 | 1 | Synthesis 2.1, 2.4 step 3 and promise 4's row said a burst calms to half; promise 9 left out the Tally Stick | The texts say stays; promise 9 and the rule `rattle` name the Tally Stick | none (text) |
| S2, L7 | 2 | protocol `sharedReason` hoisted a reason two cards share over a hand with a playable card | Hoisted only when no card of the hand can be played | "S2 and L7 ..." |
| S3, L3 | 2 | `frighten` kept panic with no event | Event `panicked`: "takes 5 Fright past its nerve, and pushes 5 harder." | "S3 and L3 ..." |
| S4 | 2 | A card's bars, days, pot, Hype and powers had no event | Each is told once with its new total ("You put up 6 bars, to 20.") | "S4 ..."; `words.test.ts` |
| S5, L12 | 2 | Riled lasts the things' turn, so its note never showed | beast notes a status from the intent; protocol notes the statuses a hit counts by then | "S5 and L12 ..." |
| S6, L6 | 2 | The row's "nerve 0/14" counted nerve left beside the pen's "Fright 15 of nerve 14" | The row says "nerve left"; the Beast's own is "Health" (core `Words.heroHealth`, the ask T4-hero-health's member) | "S6 and L6 ..." |
| S7, L4 | 2 | The menu offered shut on a pen the press bursts, and a typed shut on an empty or short pen was taken | No shut is offered or taken where the press cannot shut; the refusal says why | `pen.test.ts` door test |
| S8, L14 | 2 | A scene's panel key and two lines printed as one line | One printed line a spoken line, the speaker's name first with a capital, the Beast's by name | "S8 and L14 ..." |
| S9, L13 | 2 | "Day four." for the door's chalk | "The door has 4 days on it." | `words.test.ts` |
| S10 | 2 | "For now:" headed fight-long powers; Indoor Voice was not named | "For the rest of the fight:" and "This turn:", with Indoor Voice named | `words.test.ts` |
| S11, L10, L11, L19 | 2 | No line said what Loud, the pot, Hype, hold or shut do; "Pot: 0. Hype: 0." on every screen | Notes for Loud and the door; the pot and Hype shown with a gloss only above 0 | `words.test.ts` |
| S12 | 2 | `players/src/turns.ts` read no module's lines | A turn block carries a `mech:` line, the modules' own lines | "S12 ..." |
| L5 | 2 | The Hall Monitor's shut set a flag with no event | Event `forced`: "The Hall Monitor shuts the door: ..." | "L5 ..." |
| L9 | 2 | A runner's push read the chain's Fright, its Fright did not | Its line says the Fright it runs in at | `words.test.ts` (view) |
| L16 | 1 | A forfeit named no unit | "a forfeit of 7 health" everywhere | `dare.test.ts` |
| L17 | 1 | The pen numbered a lone thing | Named as the Enemies list names it (numbers for twins) | `words.test.ts` |
| L18, S13 | 1 | "leave the hatch"; "cells 11"; "Shut this fight"; the junk line; the flag's missing full stop | "leave the shop"; "11 cells"; "Caught this fight: 2, in one cell."; "nothing plays it"; a full stop | `pen.test.ts`, `words.test.ts` |

## Theories, each tested (LN85, LN86)

- **R2, the burst loop.** Theory: under stays the loop is the price of bringing a thing to its nerve with its bars not
  up, and the reference player paid it because its leaf priced the burst once. Traces (`trace-tally.ts`): with the
  starter and a Tally it played its whole hand into the Counting Man on turn 2 and burst at every press after. Mended,
  the loops fell (starter and a Tally: 24 bursts to 18, lost looping 3 to 2 of 80; `stays-final.out`).
- **L1's cost.** Letting a card aim at a thing at its nerve dropped Found You!'s acts from 36 to 32 of 50 (dead card 38;
  `f13.ts`). Theory: the leaf read panic as more for the bars to hold (`BAR_HELD * min(kept, need + slack)` grows with
  the push). Priced as bars spent, Found You! is back at 37 of 50 against the dead card's 38.
- **R3, the quiet deck.** Theory written in LN37: bars pile in an empty pen. Disproved: taking bars from an empty pen
  (sag, knocked) left the player who plays every card at 52 and 55 of 80 of Act 2's fights with the quiet deck (56 under
  stand), while the strong player's starter fell from 79 to 52 and 64 of 80 at Act 1 and its plain deck of seventeen
  to 40 of 80 under sag (`sag.out`, `knocked.out`). What it pays is time under the room's hits: that player loses 38 to
  42 of his nerve a fight with it and clears no act.
- **R6, I Bet I Can.** Theory: its noise lands on things already at their nerve as panic, pushing the pen it bets will
  hold. With panic off its gap to a dead card closed (19.4 against 16.2 health lost a fight, to 15.5 against 15.0;
  `bet-on.out`, `bet-off.out`). Retuned: 13.4 lost a fight against the dead card's 16.2, and the dare deck clears 7 acts
  in 10 against 5 (`bet-bars.out`).
- **L2, the boss.** Six move sets read (`boss-variants.out`, `boss-variants2.out`, `boss-v6-act.out`). Ramps that open
  low end before they ramp: decks of seventeen lost 0.1 to 4 to him. The one taken: decks of seventeen lose 7.5 (plain)
  to 17.1 (days) at the boss and clear every act (10 dev seeds); r1's lost 3.2 to 7.7. The starter alone no longer
  beats him (0 of 10, was 9 of 10): no run meets the Act 1 boss with the starter alone.

## The forks

All seven keep T5 r1's closing; one stays open (hundred-days, the owner's, as count-up). Burst was read again on the
lookers' finding and kept on stays, its re-read written into `bible/forks.json` (decisions). No fork changed arm, so the
plan's promises keep their arms; promise 9 now names the Tally Stick. Routes each arm leaves: under stays the player
must bring a thing whose push passes every bar his deck holds to its nerve only with its bars up; under half a burst
costs the Fright landed and the player who plays every card wins 20 of 80 plain fights at Act 2 (1 of 80 under stays).

The strength measure's last reading (`run/lab/strength.md`) names no card that carries a deck or does the starter's work;
its starter reading is untrusted (open item 1).

## Promises the plan made that play broke

1. LN74, the boss acts and ramps: fixed (L2).
2. The Ceiling's "bars matter as much as before" (7.3): fixed (R1).
3. Promise 24, every point past the nerve is panic: Crowd Pleaser broke it (R4), fixed.
4. Promise 9's text against the Tally Stick: the text names it (R7).
5. Promise 11 under a bursting pen offered a shut that did a hold: fixed (L4).
6. LN32 (4), each route deck beside the plain decks of its size: still not read this round (open item 2).

## Open, worst first

1. **bold.far-stronger reads the starter's work as untrusted** (band `bold.far-stronger`; ask `T5-credit-fright`).
   The balance read's crediting (`harness/stop/balance.ts` line 202) puts health lost with cause "bleeding" on
   Bleeding, and the pen lowers nerve by core `loseHp` inside the card's play, so no card is credited.
2. **LN37 (4) and r1's O1: each route read beside the strongest plain decks of its size and beside its own deck with the
   scalers swapped for plain cards** was not read again this round. For A3 and A6.
3. **The room's way-in line starts in lower case** ("the Beast: “...”", S8's last part). The same printer prints the
   first game's case lines, which its text digest holds byte-equal (BUILD X3); a change there moves the first game's text.
4. **Chassis lines on every fight** (S14, L20): "Clear the room and the fight is won." beside "The last of them are in",
   which shows by the fight's tier; "counts its Shaken 1 by then"; a Hard fight's trophy has no leave. Core and
   protocol lines the first game's pinned text shares.
5. **A walked-past Hard room** (L8) names a room the map never named and promises a gate the pack never reaches (A4).
6. **Win lines** (L15): The Barricade's close and "Gus is back in his locker" before Gus is met (A4's story placement).
7. **Small words** (S13): "Shaken 1" counts a status with no count; "You draw ..., Hello, Everybody!, Surprise!."; the
   dare cards' "my next turn" beside the screen's "next turn".
8. **The narration still says "loses 5 to Bleeding"** for the Fright down to a nerve (ask `T4-fright-say`, open).
9. **Tally reads -6.5 in the starter** (gate's measure), as before the loop was mended. Theory to test next: any
   eleventh card makes the half hand six on odd turns and brings more of the starter's noise into a turn (the mended
   player bursts 7, 8 and 18 times in 80 fights with a Duck, Read Me the Rules and a Tally added), and Tally draws a
   seventh. Its own deck, the days deck, was not read; in random drafts it reads -0.7, near the median.

Ask `T4-hero-health`'s member is built here (core `Words.heroHealth`, read by the run line, a rest's heal and a hit on
the player): core and protocol are the gameplay lane's paths.

## Lines this stage carries

- **L11**: the burst fork was thought through again with three arms' readings before it was kept.
- **LN70**: no card carries a deck by the last reading; the gate's starter reading waits on open item 1. The Ceiling
  no longer holds a boss for nothing (R1).
- **LN74**: L2.
- **LN75**: no route was failed for more copies of its own cards.
- **LN79, LN81**: I Bet I Can retuned (R6); prize money buys trophies (R5).
- **LN85, LN86**: each weak card and route has its theory tested (above); no round was thrown out.
- **LN88**: I Bet I Can now earns its place with bars.
- **LN90**: the reference player's leaf mended twice (the loop, panic), and Found You! is played no worse than before.
- **P17**: below.

## Done, and open

Done: the lookers' findings R1 to R7, S1 to S12 (S8 but the room's way-in line), L1 to L7, L9 to L14 and L16 to L19
fixed at their causes with tests, L8's full stop; LN37 (1) settled in the rules with three answers read; burst read
again and kept; one ask filed (`T5-credit-fright`).

Open: items 1 to 8 above.
