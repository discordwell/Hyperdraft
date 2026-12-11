# T5 r1 p1: player-model-a

Seat: a model player with the engine's tools, playing to win. I played the probe pack's text game through
`pnpm play:session` on Hard, in the lane `yard-trunk-lanes/harness` (branch `yard/beast/T5`). Notes:
`run/notes/T5-r1p1-player-model-a.md`. Scratch, with the three session folders and the probe scripts:
`yard-trunk-lanes/beast/scratch/T5/r1/p1/player-model-a/` (`run1`, `run1-shut`, `run2`, `tools/`).

## Result

| Run | Seed (dev) | Outcome | End | Fights | Turns a fight | Dares | Gold left |
|---|---|---|---|---|---|---|---|
| run1 | 1014710 | won, line 149 | 62/70 health, deck 21, Bullhorn | 10 | 1 to 4 (mean 2.1) | 11 played, 11 won | 121 |
| run2 | 1014717 | won, line 145 | 53/70 health, deck 22, High Ceiling, Mixed Bag | 8 | 1 to 4 (mean 2.3) | 9 played, 8 won | 120 |
| run1-shut | 1014710 | test, fight 1 only | 61/70 after fight 1 | 1 | 4 | none | - |

The probe's act is Act 1 only, so a won boss ends the run. I lost 8 health in run 1 and 17 in run 2 (7 of them a
forfeit I chose). No fight took more than four turns, and no press of mine burst.

## The job's numbers, read before play

From `run/jobs/T5/r1/p0/` (19 chunks, dev seeds 0 to 20, the reference player unless named):

| Fork | As decided | Other arms |
|---|---|---|
| hundred-days | tally changed the line 1% / 12% / 6% (Act 1/2/3) | count-up 18% / 38% / 29%; fights and bosses the same |
| burst | gap greedy vs reference 3.1 health; twice running 0 | stays: gap 5.6, twice running 1.1%; braver: gap 3.5 |
| strain | kept in hand 0.74; greedy clears 0.51 of acts, plays-everything 0 | lower: 0.66, 0.86 vs 0.06; higher: 0.82 (above 4/5), 0.19 vs 0 |
| rattle | held 0.11 (starter, plain, pot, Hype decks 0.00; days 0.44) | safe-free 0.10; flat 0.11 |
| dare | dare cards played 0.48, won 0.95, forfeit 0.6 health a fight, end 62.3 health vs 63.1 plain | two-for-cards: won 0.59, forfeit 3.8 a fight, end 45.4 |
| megaphone | Hype deck won 1.00, 0.05 bursts a fight, route reading 0.77 | nearest: won 0.41, 1.2 bursts, reading 0.18 |
| hidden | 26% of intents hidden; found before acting 0.35 of the 48 that acted; 32 of 80 never acted | none: 0% hidden |

## What I did, turn by turn

Lines are the session log's `[N]`. "Push" is the pen's push at the press against its bars.

**Run 1** (seed 1014710).

| Fight | Turn, lines | What I did | Why |
|---|---|---|---|
| The Drain (2 Drain Hands, moth) | 1, 1-6 | Surprise on the moth, Put Up Bars x2 (moth exactly at nerve), Surprise on Hands 1 (9 of 10), Duck; **hold** the moth | 12 bars hold it; holding keeps the bars and the next turn's scarecrow puts Hands 1 at its nerve for free |
| | 2, 7-9 | Lean on It x2 (15 bars vs 14); **shut** on two | Any Loud card pushed Hands 1 past its nerve and the forecast said it would burst |
| | 3, 10-13 | Lean, Put Up Bars, Hello (Hands 2 to exactly 10); shut | Won t3, 66/70 |
| The Coat Rack (chair that hides, 2 moths) | 1, 15-21 | Surprise on the chair, Hello, Put Up Bars, Lean, Wait For It; chair 11 vs 8 bars; **shut** it | Holding would leave both moths at 7 with 9 bars against a later push of 20 |
| | 2-3, 22-29 | Bars and Block only; hold an empty pen (8, then 10 bars) | One Surprise overshoots a moth at 7 by 5 and bursts the pen |
| | 4, 30-32 | Lean, Put Up Bars: both moths at exactly 8, 18 vs 12; shut | Won t4, no loss |
| The Laundry (3 moths) | 1, 35-40 | Lean, Last to Leave, Hello, Put Up Bars, Surprise on moth 1 (push 9 vs 18); hold | |
| | 2, 41-43 | Lean, Put Up Bars: scarecrow + Loud 1 put both others at exactly 8; 21 vs 25; shut three | Won t2; cell of three +9 gold, dare +5 |
| The Prize Cupboard (chair) | 1, 45-49 | Last to Leave, Surprise x2, Lean; shut | Won t1. Line 46 was my wrong card number |
| Nan's hatch | 51-53 | Bought Steel Bars | Bars are what runs out |
| The Night Shift's Lockers | 1, 54-60 | Put Up Bars x2, Last to Leave, Surprise on chair and on moth (22 bars vs 13); hold | Hands stay at 4 so the scarecrow brings them on |
| | 2, 61-64 | Lean x2, Room for One More on the Hands (29 vs 21); shut three | Won t2 |
| The Hall Monitor (Keter 38, Night Guard 14) | 1, 67-76 | Tally drew Last to Leave; Hello, Surprise x3 on the Monitor (22), Last to Leave, Lean, Duck, Wait For It; hold an empty pen at 12 bars | Nothing could be caught yet; bars kept |
| | 2, 77-84 | Surprise x2 on the Monitor, Room for One More on the Guard, Put Up Bars x2, Steel Bars, Lean: both at nerve, 34 vs 41; shut | Won t2. Relic picked blind (Bullhorn) |
| The Drains (Rat Swarm, moth) | 1, 87-96 | Surprise x3 on the Rat, one on the moth, Put Up Bars x2, Last to Leave, Lean: 22 vs 24; shut | Won t1 |
| The Tenant (moth) | 1, 99-104 | Wait For It (Hype 4 by the Bullhorn), Crowd Barrier (8 bars), Last to Leave, Surprise, Steel; shut | Won t1 |
| Cell Nine (Rat, Hands, moth) | 1, 106-117 | Read Me the Rules; Rat and Hands in (20 vs 33), moth at 6; hold | Two in: the scarecrow adds 2 to the moth |
| | 2, 118-119 | Moth at exactly 8 at the turn's start (26 vs 29); a second Last to Leave; shut three | Won t2, two dares +10 |
| The Counting Man (Keter 75, 2 moths) | 1, 123-132 | Wait For It+ (Hype 6), Surprise x3 on him, Crowd Barrier, Put Up Bars, Hello: moths in (14 vs 18); hold | Holding keeps the moths from acting and feeds him 2 a turn |
| | 2, 133-144 | Wait For It+ (Hype 9), The Unboxing (27) and every scare on him to 68, 51 bars; hold | Kept him under 75 so nothing ran short |
| | 3, 145-149 | Scarecrow to 70; Surprise (76), Last to Leave x2, Lean: 53 vs 71; shut three | Won the run |

**Run 2** (seed 1014717).

| Fight | Turn, lines | What I did | Why |
|---|---|---|---|
| Hall Moths (3 moths) | 1, 1-4 | Surprise on moth 1, Put Up Bars, Lean (8 bars, nobody runs); hold empty; took 8 | No set of these six cards puts one moth in without a second at its nerve |
| | 2-3, 5-13 | Two moths in (14 vs 16), hold; next turn one bar short for the third, so hold again | The scarecrow brings the third to its nerve |
| | 4, 14-15 | Forecast: "the push will be 21 against 20 bars: it bursts"; Lean makes 22; shut three | Won t4, 62/70 |
| The Laundry | 1-3, 18-30 | Same opening; two in and held; Squeeze In with two held (10 bars), Surprise on the third: 25 vs 26; shut | Won t3, 60/70 |
| Two Chairs (2 chairs, guard) | 1-2, 33-43 | Both chairs at exactly 8 (10 vs 20), hold; Hello, Surprise and Put Up Bars on the guard (20 vs 24); shut | Won t2 |
| Nan's hatch, Read | 45-51 | Bought Steel Bars, Hype Man, I Bet I Can, Tally; Squeeze In+ | |
| The Lockers | 1, 52-59 | Surprise on the Hands, Hype Man, Crowd Barrier (10 bars), Put Up Bars, Steel, Lean: three at nerve, 21 vs 28; shut | Won t1. I Bet I Can held back: its Loud 6 made the push 31 vs 28 |
| The Showers (3 Hands) | 1-2, 62-74 | Two at exactly 10 (14 vs 26), hold; Tally, Squeeze In+ (14), Lean x2, I Bet I Can: 25 vs 40; shut | Won t2, both dares |
| The Hall Monitor | 1-2, 77-93 | Guard at exactly 14 in (8 vs 22), Monitor 29, hold; Monitor to exactly 38 (29 vs 45); shut | Won t2. Relic picked blind |
| Stores, Cell Nine, Read | 97-112 | Mixed Bag (blind); Cell Nine won t1, 33 vs 54 (+18 gold with Mixed Bag); Last to Leave+ | |
| The Counting Man | 1, 113-122 | Moths in at 14 each (24 vs 28), him to 24 with I Bet I Can's noise; hold | |
| | 2, 123-137 | Him to 51, 70 bars; **hold, and lose the dare** | Shutting the moths would win 10 gold and throw away 70 bars and the scarecrow |
| | 3, 138-145 | Forfeit 7 lands; him to exactly 75: 62 vs 104; shut three | Won the run |

**run1-shut** replays run 1's first five lines and shuts the moth at line 6 instead of holding it. With best play
after, it won on turn 4 at 61/70; the hold won on turn 3 at 66/70.

## Mechanic actions used, and how often

| Action | run1 | run2 |
|---|---|---|
| Presses with something in or running in | 18 | 16 |
| of them held | 6 (0.33) | 8 (0.50) |
| of them shut | 12 | 8 |
| Holds of an empty pen (to keep bars) | 3 | 2 |
| Presses with a playable card kept in hand | 16 of 21 (0.76) | 14 of 18 (0.78) |
| Bursts | 0 | 0 |
| Dare cards played / won | 11 / 11 (all Last to Leave) | 9 / 8 (5 Last to Leave, 4 I Bet I Can) |
| Most played | Surprise 26, Lean 20, Put Up Bars 17, Last to Leave 11 | Surprise 24, Lean 18, Put Up Bars 16, Steel 8 |
| Day count at most | 4 | 6 |
| Hype at most | 9 | 5 |
| Pot | never used | never used |

Every press I made, I first read the pen line ("At the press: ... it holds") and set the cards so the push met
the bars. Half the deck in hand meant I almost always had more cards than the bars could take.

## Surprises (I expected one thing, the rules gave another)

- run1 line 1: "Hall Moth loses 5 to Bleeding." A scare reads as bleeding (ask `T4-fright-say`).
- run1 line 14: Nan: "I've kept these for sixty years. Take one." Nothing was offered; the map came next. The
  story's run-opening choice (story synthesis section 9, "Nan holds three things") is not in the probe pack.
- run1 line 49: "Dare won: 5 gold." on the turn I played Last to Leave (line 45). I expected "by the end of my next
  turn" to start next turn. It counts this turn's press, so a dare played once the forecast shows a shut cannot lose.
- run1 line 85, run2 lines 93 and 96: "The Bullhorn: ", "The One with the High Ceiling: ", "Indoor Voice: ",
  "Mixed Bag: ". Every relic offered had no words; I chose four blind (ask `T4-relic-words`).
- run1 line 86, run2 lines 61 and 76: "A Thousand Eyes, loose ahead: the Hard fight beast_eyes was walked past, and
  its thing is loose ahead (story 6.2)". An internal id and a document section in the run line, and nothing came:
  the gate and the boss held the usual things (`content/fights.ts:13`: Act 1's boss holds no queue).
- run1 line 98: "This man's been in his cell for eleven years. He's reading the paper". The fight was one Hall Moth.
- run1 line 99 to 100: Wait For It and Crowd Barrier said nothing of Hype or bars ("You gain 4 Block.", "Hall Moth
  loses 1 to Bleeding."). The pen's events have no bars or Hype gain, so only the pen line shows them.
- run1 line 120: "6 stops are unknown until reached." with only Rest, Read and the Boss ahead (ask
  `T5-unknown-passed`, filed).
- After every win: "+0 gold, N in all." and the map's "Fight, 0 gold and a card" though every fight paid gold by its
  cells (ask `T4-money-words`).

## Turns where one choice was plainly the only one

- run1 line 33, run1 line 105, run2 line 31: Last to Leave over the other two cards. Ten quiet bars is the scarcest
  thing in the game, and its bet cost nothing.
- run1 lines 7-9 (The Drain t2): only the two Lean on It could be played; any Loud card burst the pen.
- run1 lines 22-29 (The Coat Rack t2 and t3): only quiet cards and Put Up Bars; a Surprise overshoots a moth at 7.
- run2 line 13 (Hall Moths t4): only Lean on It; the forecast showed a burst by one bar.
- Every Read: Wait For It+ or Last to Leave+; the plain upgrades add 2 or 3 of something.

## Rules I had to read twice

- Nerve. The run line's "Nerve 62/70" is the Beast's health (ask `T4-hero-health`); the enemy list's "nerve 2/8"
  is nerve left; the pen list's "Fright 6 of nerve 8" is nerve filled. One word, three readings on one screen.
- Squeeze In "for each thing in the pen": it counts at the moment it is played, so on a fight's first turn it is
  0 bars (run2 line 118), and things that will run in at this press do not count.
- A dare's window ("by the end of my next turn") includes the turn it is taken.
- "Dive at the Light 5" on a shaken moth: the intent already counts Shaken (7 x 3/4) but says so only when the
  Shaken is gained this turn ("Batter 3 (counts its Shaken 1 by then)").

## Forks: what my play favours, and the turns that show it

| Fork | My play favours | Turns that show it | Routes each arm leaves, and what each asks |
|---|---|---|---|
| hundred-days (owner's, open) | Neither: identical for my decks | Day count reached 4 (run1) and 6 (run2); holds last 1-2 turns, so a fight chalks 2-6 days. No lock, and count-up gives no bar below 10 days | Only a days deck reads it; I took Tally twice for its draw and passed Jump Cut twice and Day One Hundred three times, because a deck that shuts in two turns never fills the door. As given asks the player to hold for many turns; count-up pays a little from 10 days |
| burst | No reading: I never burst | 34 presses, 0 bursts; run2 line 13 shows the forecast warning one bar short. A forced run (the scarecrow) is mended with one quiet card | All routes stay under every arm. The arm bites only a player who presses into "it bursts", so the job's gap measure decides: stays (gap 5.6, twice running 1.1%) by the direction as written |
| strain (strain axis) | As decided | Kept a card in hand at 30 of 39 presses (0.77): inside the band at its top. Bars met the push on every press, and the expert already walks Act 1 on Hard (lost 8 and 17) | Lower makes every deck cage sooner and the plain deck as good as a route; higher puts kept-in-hand above 4/5 (job 0.82). Size: not playable in the probe's one act |
| rattle | As decided; the job's measure is not trusted (LN90) | I held at 14 of 34 presses (0.41, inside the band); the reference player holds 0.11 and never with four decks of five. run1 line 6 vs run1-shut line 6: holding won a turn sooner and lost 5 health less | Safe-free makes the held-door route (Squeeze In, run2 lines 27, 70, 141) stronger with Safe things; flat makes holding a moth cost 2 a turn, still cheap beside 10-14 bars a Squeeze In |
| dare | As decided over two-for-cards, but neither meets the direction | Played 20, won 19. Ten were played on the turn of the shut, after the forecast said "it holds" (run1 lines 45, 118, 146-147); nine the turn before a shut I had already set up with held things and bars (run1 line 36, run2 line 35). The one loss (run2 line 137) was I Bet I Can played for its Loud 6, and I chose the forfeit over shutting early. Played share about 0.9 of turns in hand, above 4/5 | Two-for-cards costs 17.7 health a run (job) and pays in cards a half-deck hand does not need. As decided pays 5-10 gold a dare that nothing buys (121 and 120 left) |
| megaphone | As decided (aimed) | Not offered in play beyond one shop and one reward, both passed. Hype gave bars through Crowd Barrier (run1 line 100: 8 bars; run2 line 54: 10) | Nearest makes every bar card frighten the nearest thing, which turns quiet bars into panic (job: 1.2 bursts a fight, reading 0.18). The Hype route asks a Hype card before its reader in the same fight |
| hidden | No reading | One hider in 18 fights (run1 Coat Rack): the first card I aimed went at it and it was caged at the first press (line 21) before it acted | No route depends on it. Note for the referee: any aimed card finds a hider, so a cheaper Found You! (the direction's fallback) does not change what finding costs |

## What felt strong, what felt flat (each with a theory, LN86)

- **Holding the door is the game's best play, and the reference player does not make it.** Theory: `pen/value.ts`
  prices a held thing at `HELD_SHARE` 0.8 of a catch and the bars it keeps at 0.5 a bar only up to the push plus 6,
  and prices nothing for the next turn's scarecrow Fright or the moves the held things lose. A one-turn search
  therefore shuts. Only `HOLD_PRICE`, for decks with day cards, lifts it, which is why the days deck alone holds
  (0.44) in the job. Tested on one seed: run1 line 6 (hold) won t3 at 66/70; run1-shut line 6 (shut) won t4 at 61/70.
- **Last to Leave is the best common card.** Theory: bars are what every press is short of, and noise costs bars
  through panic; Last to Leave is the only card with 10 bars and no noise. Its bet is judged on presses the
  forecast already shows, so its 5 gold is free. Steel Bars has the same bars with Loud 2 and is fine.
- **Never Seen Anything Like It is a dud in this pack** (LN79): offered three times. Only Shaken (and Riled, after a
  burst a strong player never takes) can be on a thing, so it reads 4 where Surprise reads 5 for the same Loud 1.
  The synthesis's own simulation never plays it.
- **Gold has nothing to buy.** Both runs ended with about 120 gold and passed one shop each. The cell's n-squared pay
  and the dares' prize money therefore change nothing (LN81: a resource is sound only when it buys something).
- **The boss never threatens** (LN74). The Counting Man's three turns read One, Two 8; Seek 10; Peek 4x2 in both
  runs, with no ramp; I took 0 from him in both. His threat is only his nerve of 75, which a held pen and a Hype or
  scare hand meet on turn 3.
- **Hype into bars felt good**: Hype Man then Crowd Barrier is 10 bars for Loud 4 (run2 lines 53-54), the
  Bullhorn doubles the first Hype (run1 line 99: Hype 4 from Wait For It).

## Findings for the fixer (worst first)

1. Replay of every beast session stops at line 2 ("REPLAY FAILED: line 2: the state before it hashes to
   54feb8e00070b4ef, but the log recorded 3b371f58e827b87c"), so `replay`, `summary`, `turns` and `check` fail on
   every player's run. I traced it with probes in scratch `tools/`: `core/src/engine/clone.ts:89` does not copy
   `turnState.out`, and `engine/encounter.ts:323` pushes into it, so `step` changes its input from a turn's second
   play. Filed by another seat as `T5-out-shared`; my probe reproduces it on run1 and run1-shut.
2. The reference player undervalues a held door (above), so the rattle fork's held share (0.11) is read by a player
   who misses the plain play (LN90). Fix in `games/beast/mechanics/pen/value.ts`; its test: on run1's first fight
   (seed 1014710, line 6) the searching player holds.
3. Dares cannot be lost by a player who reads the forecast: a dare's window counts the press of the turn it is
   taken (run1 line 45 to 49), and with half the deck in hand the next turn's cards are known. 19 of 20 won.
4. Relics show no words anywhere (ask `T4-relic-words`).
5. Gold piles up with nothing to buy (about 120 at both runs' ends).
6. The boss deals 8 to 10 a turn and never ramps (LN74).
7. Nan's run-opening choice is not offered after "Take one." (run1 line 14).
8. Never Seen Anything Like It is offered though nothing in the pack can feed it (LN79).
9. The walked-past Hard room's flag prints `beast_eyes` and "(story 6.2)" and promises a thing that never comes in
   Act 1 (`content/fights.ts:157`).
10. Bars, Hype and days gained by a card are not narrated; the pen emits no event for them.
11. Smaller wording: Fright as Bleeding (`T4-fright-say`), "+0 gold" and "0 gold" (`T4-money-words`), the hero's
    nerve (`T4-hero-health`), the map's unknown count (`T5-unknown-passed`), The Tenant's line.

## The gate, by its words ("each fork has a named measure and direction; at most two forks stay open")

- **Each fork has a named measure and direction:** all seven are written in `yard/games/beast/bible/forks.json`
  (T4). Above, each fork has the arm my play favours, the turns that show it, and the routes each arm leaves.
- **At most two forks stay open:** the closing is the referee's. From my play: hundred-days stays open (the
  owner's). Rattle should not close on the job's reading until the reference player holds (finding 2); if it must
  close now, as decided, which is inside the band in my play (0.41). Every other fork can close: burst on the job's
  measure (stays), strain as decided, dare as decided with finding 3 open, megaphone as decided, hidden as decided.
- I could play only the as-decided arms: the text game cannot play a fork's arm (ask `T5-armplay`). I did not plant
  a blind build by hand to get round it (B5.18).

## Done, and open

Done: two whole runs on Hard (both won), one same-seed test of hold against shut, the job read before play, each
fork given a reading from play, one ask filed (`T5-unknown-passed`).

Open: the replay break (`T5-out-shared`), arms not playable (`T5-armplay`), relic words (`T4-relic-words`), the
reference player's holds, riskless dares, unspent gold, the idle boss, Nan's choice, the dud card, the flag's text,
bars and Hype not narrated, and the wording asks above.
