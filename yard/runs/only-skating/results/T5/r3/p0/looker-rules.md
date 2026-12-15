# T5 r3 p0: looker-rules

Stage T5 (probes) of `only-skating`, round 3, the look through the rules and the owner's rows. The lane is
`yard-trunk-lanes/only-skating/gameplay` at `75273ad5e`: the game as round 2's fixer left it (checkpoint `11551fe77`)
with the trunk merged in (harness units HY and HZ). Nothing under `yard/games/only-skating` changed since the last gate,
so `run/verdicts/T5.json` reads this game. What changed is the harness: the census now reads route decks and the
strength measure reads a landing's named tricks, each where the game states them, and the gate gains
`balance.taking-everything-loses` and `content.players-weigh-an-offer-census`.

I trusted neither the builders' summary nor their tests. Each finding was seen on the real pack with a probe or a sample
of my own, in `yard-trunk-lanes/only-skating/scratch/T5/r3/p0/looker-rules/`: `probe.ts <name>` (run with `node` from
the lane's `yard/` folder), `tally_offers.py`, `halves.py`, the 40-run drafted sample (`lift40.json`, accounts in
`lift-report/`), the forks job's offer arms on 200 dev seeds (`forks/owes.json`), and a 20-run sample with the 540 added
(`c540.json`, `c540-report/`).

The drafted sample is the census's own player (`--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2
--la-horizon 0 --probes 1 --distinct 1`, Hard) with the selective drafter on `run/lab/lift.json`, dev seeds 0 to 39. It
won 27 of 40.

## Findings, worst first

### 1. A ride still never risks a bail (worst 3; LN350, LN352, LN316; promises 9 and 10)

- **Rule.** Rules `line.bail` and `line.hold`, promises 9 and 10. The page: Ridden is the risk inside a fight.
- **Seen.** The drafted sample rides on 305 of 2,723 turn ends (11.2%) and bails 0 times. It spends 31 Holds, and
  Marble Bearings saves a line 26 times: with every hit shown, the player rides past a known bail once a fight for free.
  The forks job (200 runs, its own players): rides on 9.9% of turn ends, 0.02 bails a run, 0 Bailiffs outside a boss.
- **LN352 is worse than round 1.** The forks job's party reading: 12 of 15 parties change how she ends her turn on under
  a tenth of turns (round 1: 4), and only the troupe on a fifth or more (round 1: 5).
- **Cause.** As round 2 found: every hit of their turn is on the screen before she ends hers, and round 2's priced ends
  now say the result in words ("If you ride on: you take 17, and the line bails at ..."). A bail is a known result.
- **What it leaves dead.** Everybody Falls' reader, Wire Pads, the bail's Bailiff, Ridden's count (band
  `content.counts-explained`), Stalefish's Hold (band `content.dud-census`, finding 3), the stash's Slate Grip Tape
  (finding 8), Speed, Air and Grip (finding 7), and the wants of the parties that act on a riding line.
- **This is the last look round.** A mend that changes promise 3, 8 or 9 is a step back to T3. One mend keeps them: the
  plan already holds a party whose move is hidden while the line rides (the Forewarned, B5.23-hidden). More parties
  with a hidden move, or a move shown as a range, put something unknown at the choice. Test: the strongest player's
  bails a run rise above 0, and the ride share with them.

### 2. The measuring player's run choices are blind to every trick and every debt (worst 3; LN90, LN86, LN77, LN323)

- **Rule.** LN90: the harness's players make the play a person sees at once, and a measure from a player who misses it
  is not trusted. Core holds `Mechanic.cardWorth` for this (beast's ask T5-run-blind). Neither `line` nor `debt` gives
  one (`yard/games/only-skating/mechanics/line/index.ts`, `mechanics/debt/index.ts`).
- **Seen in the policy.** The run policy's score of each card (`packages/sim/src/policy.ts` `cardFeatures`, prior
  weights): Ask Them 13.1, Lockdown 6.5, Boardslide 3.4, Brace 1.8, Frontside 180 0.9, Ollie and Kickflip -1.3, 540 and
  360 -3.5. A trick's "+N to the line" and a debt's "owe" read as nothing.
- **Seen in play.** The drafted sample spent 74 of 84 Rest fixes on Brace and none on a trick. It paid at a shop to
  remove a 540 52 times (82 were taken). It bought Ask Them 13 times, the only card it bought: the 10 runs that bought
  it won 2, the other 30 won 25, and 7 of those 8 losses ended "by Bailiff" at a boss. With the 540 added to the starter
  and no draft (`c540`, dev 0 to 19), it removed that 540 in 20 runs of 20 and fixed Brace 24 times of 27.
- **What it reaches.** The dud census's arms are kept from the shop (`packages/discover/src/census.ts`), but their Rest
  fixes are the policy's. The forks job (`yard/games/only-skating/players/forks.ts`) and every `sim:runs` sample use the
  blind shop too. By the brief, no reading moves a card while the player is the cause.
- **Need.** `cardWorth` for `line` (a trick's number at the leaf's price, its kind, spin and Hold) and for `debt` (an
  owe at the weighing's cost). Test: the drafted sample fixes a trick and removes no 540. Filed ask
  `T5-card-worth-check` for the check that would have caught it.

### 3. Ask Them at a boss is priced at nothing (worst 2; LN79, LN85, LN86, LN90; band `content.dud-census`)

- **Seen.** `probe.ts askleaf`: playing Ask Them changes the modules' leaf value (core `mechValue`) by -22.1 in a plain
  fight owing nothing and -161.9 owing two. At a boss it changes it by -3.0 owing nothing, and by 0.0 owing two, in Acts
  1 and 2.
- **Cause.** A debt opened at a boss brings its Bailiff in at once, and `debt/value.ts` prices a standing Bailiff at
  nothing ("the leaf counts him as any foe"). The leaf then misses what he costs at a boss: Winded each turn he stands,
  the boss not beaten while he is owed, and every Bailiff still to come half again bigger for his debt. The queued
  Bailiff's price did not move when the new debt was opened.
- **In play.** 16 of the drafted sample's 50 Ask Them plays were at a boss. The census reads Ask Them -4.44 and Borrowed
  Air -4.97 against a card never played, so its own player would do better never playing either. Round 2's mend (a
  Bailiff priced by the turns he stands) reached only debts whose Bailiff comes later.
- **Test.** At the Pay Wagon, the leaf prices Ask Them at its Bailiff's cost to the fight. Then the census's Ask Them arm.

### 4. The game's half of two closed harness asks is not done (worst 2; LN79, LN70; bands `content.dud-census`, `bold.far-stronger`)

- **Census routes.** Ask `T5-census-partners` was closed by harness HY-b: the census reads each card in its route's deck
  where the game states `censusRoutes` in `players/census.ts`. "The game's half: its players/census.ts states the
  seven-twenty and bargain decks (its T5 fix round)." `yard/games/only-skating/players/` holds no `census.ts`, so Ask
  Them, Borrowed Air and Wind Up are still read only in a starter that cannot turn a 720. The brief: "state each route
  first."
- **Named tricks.** Ask `T5-strength-credit` was closed by HY-b with core `MechAbout.shares`: "the line module names its
  tricks on its landed event". No file of the game names them, so `bold.far-stronger` will still read 100% of the
  starter's work as unnamed.

### 5. Against the Forewarned, the priced ends say a hidden move takes nothing (worst 2; the Forewarned's rule, promise 3)

- **Seen.** `probe.ts masks2 a3_masks` (two Long Masks). After the line has ridden a turn, both intents read "intent
  hidden" and Incoming reads "unknown, enemy intents are hidden". The ends read "If you land: you take nothing." and "If
  you ride on: you take nothing, and the line holds." With Block 0 the ride took 18 health and the line bailed.
- **A mixed board** (`probe.ts masks3`, a Gallery Attendant and a Long Mask): Incoming reads "12, 12 after Block, and
  what the hidden intents bring", but the ends read "If you land: you take 8." and "If you ride on: you take 12, and
  the line bails at Gallery Attendant's hit of 12." with no such words. The ride took 19.
- **Cause.** Round 2's priced ends (looker-screen S1) count a hidden move as no move.
- **Need.** With a move hidden, an end says what it cannot know, as Incoming does. Test: the same state says no number
  for the hidden foes, or says it is unknown.

### 6. The forks job's debt-cost reading is always 0 (worst 2; LN315 reading 3, LN262)

- **Seen.** `probe.ts hpev`: Nerve's Bailiff hits her for 6, and `readStep(...).lostTo(bailiffs)`
  (`yard/games/only-skating/players/record.ts`) reads 0. The hp event a hit makes is
  `{"e":"hp","unit":{"unit":"player"},"delta":-6,"cause":"damage"}`, with no `by`, and `lostTo` counts only events whose
  `by` names a Bailiff. The forks job at this head reads `hpPerBailiff` 0. In the drafted sample, debt Bailiffs took
  920 health in 86 arrivals (10.7 each), 764 of it at Gristle.
- **Why it matters.** LN315 compares drafts on what a debt costs against what the power gave, and LN262 holds that the
  power always costs. This reading says a debt costs no health.

### 7. The gods' offer still asks little judgement (worst 2; LN322, LN348, LN351, LN373, LN324)

- **Seen.** Drafted sample, gifts shown and taken by act: 196 and 17, 146 and 10, 100 and 12 (91%, 93%, 88% refused);
  whole offers refused 102 of 118, 65 of 73, 39 of 50. 23 of 40 runs take a gift.
- **The forks job, 200 dev seeds:** weighed 169, never 177, always 10. Taking everything is the worst arm (LN324), but
  judging each offer does not beat refusing them all (LN348). Nerve is 105 of the 169 gifts taken (62%), so LN351's
  dominance is back. Runs that take a gift win 106 of 121 and runs that never do 63 of 79.
- **Theory.** Three of the five gifts (Speed, Air, Grip) pay only on a ride, and rides are rare and safe (finding 1), so
  only Nerve and Luck are live, and Nerve is the one that pays on every turn of every fight. Test: the share of each gift
  taken when it is shown, and the arms' order, once the ride carries risk.

### 8. The stash's pick of two is one choice (worst 2; LN319, LN325)

- **Seen.** The stash offers Shrine Nose or Slate Grip Tape in every run. The player took Shrine Nose in 40 runs of 40,
  and 20 of 20 in the `c540` sample.
- **Rule.** LN325 puts a mostly-upside part behind a hard fight or as one of a couple to pick between, and LN319 says a
  thing a player would always take is not a choice. The owner has also asked for no chooser with one choice.
- **Theory.** Slate Grip Tape's Hold pays only on a ride (finding 1); Shrine Nose's +3 pays on every turn. The pool
  census also reads the same two parts in every run (LN340, A3's).

### 9. Two hard foes have turns that do nothing (worst 1; LN74, LN180)

- **The Teeming, Grown.** `probe.ts grow`: once four Crawlers stand, the Gorged Crawler's Brood and every Crawler's More
  Come bring no one ("no Crawlers arrive") and eat a spot that is already eaten. Every second turn, the whole board
  takes nothing. The band credits a Brood as a set-up when a Gnaw follows.
- **Lord Alabaster.** `probe.ts lord7`: while his Attendant stands, the screen reads "Call an Attendant ... does nothing
  now: it would change nothing". In the drafted sample about 4 of his 32 calls brought no one.

### 10. Words of the rules against the game (worst 1)

- Rule `line.hits` and promise 30: "A foe's hit grows only when its intent says so." Round 2 put each growth in a trait
  beside the intent (Bloodied Knife, Unbending, Reloads, Swelling Organ, Gorging, Oathbreaker, The Levy). The intents
  read "Trophy Knife 18". The rule should name the trait, or the intent should carry the words.
- A hard fight's growth stops after its spelled-out rounds (`content/act1.ts` `ELITE_ROUNDS` 10, the Pay Wagon's 8),
  while each trait says it grows "each time". The Walking Cathedral's organ stops growing after turn 21.

## Held as built, checked

- Promise 7: `probe.ts windup` reads 540, 360, 180, 0 (round 2's finding 2 is mended).
- Promise 30's numbers: every growing move shows its number on the intent and deals it (`probe.ts grow`).
- LN74: the Unbending's Plate Wall shoves for 5 (Captain) as it goes up.
- Promises 14 and 17 (`probe.ts boss3`): a boss felled on turn 1 while owing three leaves the rest of the Bailiffs to
  come in at once, and the fight goes on until they are beaten. They come in sized at three owed, before the first
  Bailiff's debt reads as paid (40 health and hits of 12 in Act 1).
- A Bailiff who comes in does not act that turn, and the screen says so ("just in, does not act this turn").
- LN263 and LN264: let-offs in 77 of 200 forks runs, each said with the owner's line to the letter.
- LN317: all the gifts shown were taken at 4 offers of the 241 in the drafted sample.
- LN347 as written no longer holds: runs that never landed a 720 won 37 of 58 (forks job). In the drafted sample, 24 of
  27 wins landed one, and decks with five half turns won 21 of 28 against 6 of 12 for the rest.
- LN296 and LN316, noted: 6 of 200 forks runs let a debt go in Act 1 and won all 6. Their plain fights in Acts 2 and 3
  cost 1.48 and 3.35 health against 2.47 and 4.38 for the rest. Six runs are too few to read.
- LN139, read: Bell-Metal Bearings held from the run's start (round 1's strongest part) won 48 of 60 drafted runs
  against 46 of 60 without it (dev 100 to 159), well inside noise. Shrine Nose, which keeps no place and lifts the
  starter's first trick each turn by 3, is taken in every run at the stash (finding 8); its own arm was not read.
- LN344 (`debt/fight.ts` `debtAfterDraw`), LN345 (`debt/tuning.ts` `weigh.fightCost`), LN346 (`bellMetal` "second").
- LN353: no `held` count; Winded 4.76 times a run in 154 of 200 forks runs.

## Open, for the harness

- `T5-card-worth-check` (filed this round): no check holds the beast lesson T5-run-blind, so a game whose modules price
  none of their cards passes every check while its measuring player is blind (finding 2).
- `T5-boss-elites` (round 2) is still open: the boss reading fights every elite in the lab from the starter.

## Done

- Read the plan's promises, the rules as the player reads them, both modules, the pack and the players' measures, each
  against the owner's rows.
- Ran 9 engine probes, a 40-run drafted sample, a 20-run sample with the 540 added, and the forks job's three offer arms
  on 200 dev seeds. Opened one Hard session to its first screen.
- Filed one ask to the harness: `T5-card-worth-check`.
- Changed no game code and wrote no test.

## Open

- Findings 1 to 10, for the fixer. Finding 1 is open from round 1 and this is the last look round.
- Asks `T5-card-worth-check` and `T5-boss-elites`, for the harness.
- Not re-checked this round: round 2's open items for the screen (the stash's scene order, Penance's first number, the
  last row of Rests) and the pool census (noted for A3).
