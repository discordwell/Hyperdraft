# T5 r1 p1: player-model-d

The seat: a model player with the engine's tools, playing to win, on Hard. I read the T5 job first
(`run/jobs/T5/r1/p0/*.json`, all 19 arms complete), then played two whole runs of the act through
`pnpm play:session` on the default tuning (every fork's as-decided arm). Notes: `run/notes/T5-r1p1-player-model-d.md`.

## What was played

| Run | Seed (dev pool, index) | Route taken | Result | Health lost | Gold at the end |
|---|---|---|---|---|---|
| run1 | 1030803 (4400) | the held door: Last to Leave from fight 1, Squeeze In x3, Mixed Company | won, Counting Man caged turn 3 | 18 of 70 (7 of it a forfeit I chose) | 92, 8 cells |
| run2 | 1030810 (4401) | Hype on purpose: Turn It Up, Wait For It, Crowd Barrier x2, The Unboxing+, no Megaphone offered | won, Counting Man caged turn 3 | 38 (37 in fights 1 to 3), 21 healed at a Rest: 53 of 70 at the end | 92, 10 cells |

16 fights, all won: 2 hard fights in 2 turns each with no damage, both bosses in 3 turns with no hit landed. Logs,
`report.json` and the screens are in the seat's scratch folder,
`yard-trunk-lanes/beast/scratch/T5/r1/p1/player-model-d/run1` and `run2`; the tools I wrote to read them are in
`tools/` there (`turns.ts` rebuilds a run by its keys and counts the cards kept at each end of turn).

## Mechanic actions used (both runs)

| Action | run1 | run2 |
|---|---|---|
| End turn: hold the door | 10 | 13 |
| End turn: shut the door | 8 | 10 |
| Put Up Bars / Lean on It / Surprise! | 15 / 16 / 17 | 22 / 19 / 18 |
| Last to Leave (a dare) | 11 | 5 |
| Squeeze In / Mixed Company | 12 / 2 | 0 / 0 |
| Turn It Up / Wait For It / Crowd Barrier / The Unboxing | 0 | 8 / 3 / 8 / 3 |
| Hello, Everybody! / Lights Out | 7 / 2 | 7 / 0 |
| Hold the Door / A Week Goes By / Room for One More | 1 / 0 / 5 | 6 / 3 / 5 |

- The door was held at 15 of the 33 presses with something in the pen (45%); the job's reference player holds it
  at 10.7% (`rattle-as-decided`). Holding was my main tool: a held thing frightens the loose ones a point a turn
  with no noise, and Squeeze In counts it.
- No pen burst in 41 turns. The screen says before each press "the push will be 24 against 25 bars: it holds",
  so a careful player never bursts.
- 30 of 41 ends of turn kept a playable card in hand (73%; job: 74%).
- Days on any door: at most 9. No door came near a hundred.

## Each time the game surprised me

- run1 line 136: "The discard pile is shuffled into a new draw pile of 25." I expected turn 3's hand to be the
  cards of turn 1. The pile ran out at the draw, so the whole deck was shuffled. Not a defect.
- run1 line 11: every moth "intends Dive at the Light 8 (counts its Riled 4 by then)", the one in the pen too. The
  intents show the burst the press would cause. Useful once understood.
- run2 line 10: the pen went from 16 to 12 bars. The log names "you take 8" and "rattles 2 bars"; the 2 bars
  Cut the Bars took have no line.
- run2 line 95: the Rest healed 21 with no screen and no choice.
- Every line of noise reads "Hall Moth 1 loses 1 to Bleeding." (run1 line 3).

## Turns where one choice was plainly the only one

- run1 line 15 and run2 line 161: things at their nerve, bars over the push, every card spent: shut.
- run2 line 27 (the Laundry, turn 3): no unaimed Loud-1 card in hand; any aimed card put one moth 5 past its nerve
  and burst the pen. Only Lean on It and waiting were sound.
- run2 line 47 (the Barricade, turn 3): holding left turn 4 short by 2 bars; shutting on two was the only line.
- Both bosses' turn 3: quiet bars first (Last to Leave, Hold the Door), then the last Loud point, then shut.

## Rules I read twice

- A card's Loud number lands on its own target as well: Surprise! is 6 on its target, not 5.
- A thing in the pen takes no Loud (it is not loose), so after the press it holds its push. I worked this out from
  the numbers; no screen says it.
- Squeeze In and Mixed Company count the pen when played, and things at their nerve go in only at the press. On
  the turn a thing reaches its nerve these cards count nothing for it.
- "nerve 0/8" on the enemy line against "Fright 12 of nerve 8, 4 past it" on the pen line; and the Beast's own
  health is "Nerve 70/70" (open ask `T4-hero-health`).

## The forks, from my play

My play ran every fork's as-decided arm. Where an arm was not played, the reading is the job's, or the arithmetic
of turns I did play, and is labelled so.

**1. hundred-days** (the owner's, open to stop 1). No line of mine was changed by the tally in 16 fights: the
most days on a door was 9 (run2 Side by Side). Count-up pays a bar per ten days, so it would have changed nothing
either. The days deck was never assembled: Jump Cut offered twice, Day One Hundred once, A Week Goes By three
times. Job: tally changes the line in 1%, 12%, 6% of fights at Acts 1 to 3 as given; 18%, 38%, 29% under count-up.
Routes: as given, the lock asks for a held door with someone behind it and Jump Cut after the adders; count-up asks
for the same and pays a little from ten. Stays open.

**2. burst.** Flat in play: no burst in 41 turns, so no arm decided a line. The job's measure is not flat: the gap
between greedy and the reference player is widest under `stays` (5.64 against 3.08 and 3.47), with the reference
player bursting twice running in 1.05% of fights overall but 5.6% with the days deck. `stays` keeps a burst
thing's Fright and panic (`press.ts` `burstPen`), so it runs back into a pen with no bars: it is not a softer burst.
Lean: `stays`, with the days deck's 5.6% named.

**3. strain.** Strain axis: as decided. Lines that held by 0 to 3 bars: run1 fight 1 (25 against 24), Lockers (27
against 24), run2 Two Guards (24 against 23), the Barricade (22 against 20), boss turn 1 (12 against 12). A quarter higher breaks most of them; a quarter lower widens every margin.
Job: kept in hand 74% (as decided), 66% (lower), 82% (higher, outside the band). As decided is the arm where
landing each thing at its nerve decides the fight. Size axis: no play evidence (I played Act 1's sizes only). In
the job no arm meets "a won fight takes no more turns than Act 1's with the starter", and the plain deck loses
almost no fight a route deck wins (0 to 8 of 160): the measure cannot settle the size axis as written.

**4. rattle.** Played as decided: held 45% of the presses that could hold, inside the direction's band. I held
safes and euclids and never held a keter (the Monitor and both bosses went in at the shutting press), so the class
changes the share in play. Rattle never forced a shut. Days earned by rattle: about 1.4 a fight in my play against
0.29 for the job's player. The job reads the bot's 10.7%, below the band in every arm: the measure reads the
player, not the rule. Lean: as decided.

**5. dare.** Dare cards in hand played 16 of 18 times (89%, above the direction's four fifths); won 15, lost 1 by
choice; 7 health lost to forfeits in 16 fights; prize money 120 of the 254 gold I gained; I bought 10 cards
at Nan's. The run with dares ended no poorer. Job: as decided ends 0.8 health poorer, two-for-cards 17.7. Lean:
as decided, with the finding below that Last to Leave's bet carries no risk. Under two-for-cards ("two shut in")
my shuts were on two or more in 16 of 18 presses, so the bet would still be met; it is the money that matters.

**6. megaphone.** Megaphone offered 4 times in run1 and never in run2; never taken (run1 had no Hype). The Hype
route won run2 without it: The Unboxing+ at Hype 5 frightens 21, two Crowd Barriers made 20 bars. Inferred: every
cage I made depended on landing a thing exactly at its nerve; `nearest` adds the Hype to the nearest thing on
every card, which takes that control away in a room of two or three. Job agrees: wins 100% against 41%, bursts 0.05
against 1.2 a fight, route reading 0.77 against 0.18. Lean: as decided.

**7. hidden.** Two hider fights; neither hider acted (run1 Coat Rack: found turn 1 by Surprise!; run2 Crates:
never aimed at, caged turn 1). Job: found before acting 35%, the same in both arms to four digits, because the
reference player's play does not change when intents are hidden. The measure counts the 32 hiders caged before they
acted apart: counted as answered, 49 of 80 hiders (61%) are found or caged before they act. Lean: as decided;
the fork is flat because its player cannot see hiding, not because hiding is idle.

## Routes each arm leaves (as played)

- The held door (Last to Leave, Squeeze In, Mixed Company, Hold the Door): arranged by holding two cheap things,
  then landing the big one at its nerve. It won run1 with 18 health lost.
- Hype (Turn It Up, Wait For It, then Crowd Barrier and The Unboxing): arranged by building Hype quietly first.
  It won run2; Megaphone was not needed.
- Pot and days: not assembled; their scalers were offered too rarely to build in one act.

## Findings for the fixer

1. **Core's `step` changes the state it is given** once a turn has two card plays (worst). `engine/encounter.ts:323`
   pushes the played card into `turnState.out` in place; `engine/clone.ts:89` does not copy `out`. Every beast
   session's hash chain breaks at the second card of a turn, so `play:session replay`, `summary`, `turns` and `check`
   stop with "REPLAY FAILED: line 2" on every beast run, mine included: no player's `report.json` can be checked. A
   search that steps one state into several branches shares the list across them. Ask `T5-out-shared` filed to
   harness. Probe: `tools/mut3.ts` in my scratch prints `.screen.enc.turnState.out.1 undefined -> 7`.
2. **The boss never threatens a careful player** (LN74). Both Counting Man fights: hits of 8, 7 and 8, 7, all
   blocked; caged on turn 3 both times, before his 24-point move. Theory: his first three moves are his smallest,
   and a cage needs no damage race, so a deck that pens the two moths on turn 1 has two quiet turns to build bars.
   Test: put Ready or Not (or a ramp) in his first three moves and read the boss turns that land a hit.
3. **Last to Leave is far stronger than its neighbours** (LN70). Ten quiet bars, and its bet (the door shuts on
   one by the end of my next turn) is met by every winning line: 15 of 16 won; with Double or Nothing three dares
   at one press paid 30. Run1 had it from fight 1 and lost 9 health after fight 1; run2 had none until fight 5 and
   lost 37 in fights 1 to 3 (the Barricade's three guards alone took 18). Steel Bars (Bars 10, Loud 2) is strictly worse. Theory: the bet asks for what the
   player does anyway. Test: a bet on two, or on this turn, read against the dares' played share.
4. **The hidden fork's measure cannot see the rule**: identical numbers in both arms, and hiders caged before acting
   counted apart. Settle it on a player that reads intents, or count a hider caged before it acts as answered.
5. **The rattle fork's measure reads the reference player's 10.7% holds**; careful play holds 45% under the same
   rule. The fork's band is met by play, missed by the bot.
6. Cut the Bars takes 2 bars with no log line (run2 line 10).
7. The Barricade's line says "Four night guards"; the room holds three (run2 line 31).
8. Met again, already asked: relic words blank (`T4-relic-words`; run1 line 71, run2 line 114), noise said as
   Bleeding (`T4-fright-say`), "+0 gold" after each fight (`T4-money-words`), the Beast's health called nerve
   (`T4-hero-health`).

## The gate, part by part

The gate's words: "each fork has a named measure and direction; at most two forks stay open". As a player I close
no fork. Each of the seven forks has its measure and direction in `bible/forks.json`; above, each has my play's
reading and lean: hundred-days open (the owner's); burst `stays`; strain as decided (size: the measure cannot
settle it as written); rattle, dare, megaphone, hidden as decided. That leaves one fork open by my reading, two if
the referee keeps strain's size axis.

## Done and open

Done: the job read; two whole Hard runs played and won, logged with `report.json` each; every fork given a reading
from play and the job; one harness defect proved and asked (`T5-out-shared`).

Open:
- `T5-out-shared` (harness): until it is fixed, `play:session check` fails on both my reports.
- The boss's threat (finding 2) and Last to Leave's risk (finding 3): content for the gameplay lane.
- The hidden and rattle measures (findings 4 and 5): for the referee.
- Not played: any arm but as decided; the pot and days routes; Act 2 and Act 3 sizes.
