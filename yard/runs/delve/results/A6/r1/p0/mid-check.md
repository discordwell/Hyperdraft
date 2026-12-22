# A6 r1 p0 mid-check: the builder's claims, measured again

Every reading is on Hard. The player is the reference (`t2` with a run policy) unless named. A difference is paired by seed, with a 95% interval. Each claim is marked **measured**, **inferred** or **guess**. I changed no code. The lane is as the builder left it: his work is there, uncommitted (content hash `d1ac30d71588760b`).

My confirm seeds are confirm[300..600), which the builder did not use.

## Short version

- **The headline holds.** On new seeds the reference wins 204 of 300 with the round's work and 149 without it: +18.3 [+12.2, +24.4]. The builder read +20.0. Over both sets of seeds it wins 417 of 600 (69.5% [65.7, 73.1]).
- **Nearly all of it is the drafter mend:** +16.3 [+10.7, +21.9] on new seeds (the builder read +15.7).
- **All eight card buffs hold** on new seeds, each clear of zero.
- **One claim does not come back.** The builder says the census changes take 3.7 points [-7.0, -0.3] off runs ended in Act 1. On new seeds they take 1.3 [-4.1, +1.4]. Pooled: -2.5 [-4.7, -0.3].
- **`content.counts-explained` still fails.** The builder made LN463's edit and did not read the check again. I did.
- **The `content.core-share` mend does not read what he says it reads.** Of the 59 cards it now reads as making or paying Cairns, 46 do not name a Cairn. His cause for the missing trophies is only part of it.
- **The drafter still leaves strong cards.** Freeze and Thaw, one of the six cards that newly go unplayed, pays as much alone as the strongest of the twelve he repriced (+4.53 fights a run; Split the Stone reads +4.37 in his table). Its weight is -3.83.
- **Act 1 is not tuned yet.** The certificate is now older than eight card changes and a new drafter, so the ladder must be read again before a number moves.

## 1. The headline arms

**Measured**, confirm[300..600), 300 seeds an arm:

| comparison | won | ended in Act 1 | ended in Act 2 | ended in Act 3 | the builder's won, confirm[0..300) |
|---|---|---|---|---|---|
| drafter mend alone, against A5's game and policy | +16.3 [+10.7, +21.9] (149 to 198) | -11.0 [-15.4, -6.6] | -5.7 [-9.7, -1.6] | +1.0 [-2.8, +4.8] | +15.7 [+10.1, +21.2] |
| the census changes on top of it | +2.0 [-3.1, +7.1] (198 to 204) | -1.3 [-4.1, +1.4] | -0.7 [-4.0, +2.7] | -0.3 [-4.4, +3.8] | +4.3 [-1.0, +9.7] |
| all of the round, against A5's game and policy | +18.3 [+12.2, +24.4] (149 to 204) | -12.3 [-17.1, -7.6] | -6.3 [-10.7, -2.0] | +0.7 [-3.9, +5.2] | +20.0 [+13.5, +26.5] |

- Pooled over 600 seeds: the drafter +16.0 [+12.1, +19.9] won; the census changes +3.2 [-0.5, +6.8] won.
- Deaths per run that reaches the act fell from 25.7%, 21.2% and 13.8% to 13.3%, 10.8% and 11.3%.
- Two runs of the 300 stall (confirm indexes 302 and 589). `pnpm sim:ends` calls both the player's: a player five times as wide wins each in 4 turns.
- My copy of the old game plays A5's reference rows the same, 12 of 12. The builder's numbers also come out the same from his own run files.

## 2. The eight buffs

**Measured**, the builder's design on new seeds: the card added to a starter that takes no card, the card as it is now against the card as it was, in fights a run.

| card | seeds | mine | the builder's, confirm[0..100) |
|---|---|---|---|
| Shake Loose | 100 | +4.64 [+3.64, +5.64] | +5.03 |
| Split the Stone | 150 | +3.79 [+3.19, +4.40] | +5.21 |
| Fault Line | 100 | +2.90 [+2.22, +3.58] | +3.02 |
| Read the Stones | 150 | +1.74 [+1.22, +2.26] | +1.48 |
| Lamp Niche | 150 | +1.34 [+0.83, +1.85] | +1.36 |
| Wheelbarrow | 250 | +0.56 [+0.22, +0.90] | +0.68 |
| Hush | 250 | +0.48 [+0.21, +0.75] | +0.35 |
| Muffle | 250 | +0.44 [+0.15, +0.73] | +0.49 |

I threw out a first try at this table. It compared the old game with the new one, and the player bought the other changed cards at the trader, so it read their gain as Hush's.

## 3. The cards left unplayed

The builder says he did not read the pay of the six cards that newly go unplayed. I did, with his measure.

**Measured**, dev[0..150), over Rubble in the same place, in fights a run:

| card | pay alone | drafter's weight | taken in my 300 lane runs |
|---|---|---|---|
| Freeze and Thaw | **+4.53 [+3.94, +5.12]** | -3.83 | 1 of 110 offers |
| Counterweight | +0.19 [-0.08, +0.46] | -11.23 | 0 of 81 |
| Set the Foot | +0.04 [-0.23, +0.31] | -12 | 0 of 80 |
| Mother Lode | -0.10 [-0.50, +0.30] | 0.83 | 9% of 132 |
| Prospector's Lamp | -0.99 [-1.56, -0.41] | 0.17 | no offer in my log |
| Brittle Ground | -2.99 [-3.66, -2.33] | -1.5 | 0 of 128 |

A4 added Freeze and Thaw with other cards that start Cracks. I read those too:

| card | pay alone | weight | taken |
|---|---|---|---|
| Drill the Line | +3.93 [+3.31, +4.54] | -0.33 | 2% of 82 |
| Wedge Cairn | +3.57 [+2.96, +4.17] | -3.83 | 0 of 83 |
| Scoring Iron | +3.01 [+2.40, +3.63] | 11.17 | 31% of 86 |
| Spalling Hammer | +2.95 [+2.34, +3.55] | 10.17 | 30% of 71 |

So the reference still passes over the cards the owner asked for in LN452 and LN465. This is the defect the builder mended for Light the Room and Temper.

**But pay alone is not a sound price.** I set the unpriced ones by the builder's own rate and played whole runs, confirm[300..600), against the lane (**measured**):

| weights set | won | ended in Act 1 | ended in Act 3 |
|---|---|---|---|
| Freeze and Thaw 65 | +1.0 [-1.4, +3.4] | -2.0 [-3.6, -0.4] | +1.7 [-0.3, +3.6] |
| and Drill the Line 57, Wedge Cairn 52 | +0.0 [-4.2, +4.2] | -4.7 [-7.1, -2.3] | +5.3 [+1.8, +8.9] |

The cards are taken (80 to 93% of offers) and laid. They save runs in Act 1, and as many more end in Act 3. **Inferred:** the measure reads a starter that takes nothing, which mostly dies in Act 1, so it prices Act 1 strength and not the run. The builder set twelve weights by it, and the twelve with their buffs do not show a gain in runs won (section 1). The mend is a refit of the drafter on whole runs (`pnpm sim:fit`), not more weights by hand.

**The cards that stand.** Counting Stones and Through-Stone stand, and I read each beside two Cairns, as a deck that wants them holds (dev[0..150), over Rubble): +0.20 [-0.21, +0.61] and -0.10 [-0.59, +0.39] fights a run. The builder's reason for Counting Stones ("draw buys choice, not plays") is the claim the refuter had already measured as wrong: one card more a turn wins +8.5 [+3.0, +14.0].

## 4. The checks

| check | state | what I read |
|---|---|---|
| `balance.proposal-gate` | passes | the check itself, on a copy of the run folder: 11 rows, no fault |
| `content.fire-census` | fails, 14 | read from the builder's `run/lab/coverage.json`; the same 13 cards and Lucky Coin he lists |
| `content.counts-explained` | **fails** | noise toward the next mark showed what it does in 21 fights over 24 runs. The line is one fight a run. It was 0 before LN463's edit. Cairns standing now passes (LN422) |
| `content.core-share` | fails | Cairns and lights: 0 trophies each |
| delve's tests | pass | 1,333 tests in 68 files |
| delve's client tests | pass | 827 tests in 41 files, the saved-game tests among them. The builder's report names only `games/delve/test` |
| the wiki's check, the game's types | pass | |

Both new tests fail on the old game and pass on the lane.

**`content.core-share`, what is wrong (measured).**
- **Cards.** The Cairns count's `set` now builds a plain Cairn, and a plain Cairn lifts every card to its right a tier. So any card whose number grows with its tier reads as paying Cairns: Pick, Brace, Hail of Stones. The probe reads 59 of 119 cards (the builder wrote 56). By their data, 16 name a Cairn, and the probe misses 3 of those. With a Waymark built in its place it reads 27, with 14 false.
- **Trophies.** The builder says the probe adds the trophy after the fight has started. That is true for Cairn-Builder's Mallet. It does not explain Stonemason's Gloves, which reads Cairns at every Work. The probe sets a Cairn and replays each fight's recorded rows. The first row lays a card on the block the Cairn holds, the play is refused, and the replay stops: 0 of 120 recorded steps are taken.
- I filed `A6-share-replay` to the harness for both.
- **Lights are the game's own gap.** By their words, two trophies act on lights (the one that starts a fight with a Lampstone, and Sun-Stone). A third, Hard Hat, reads foes in the dark, which a light could change. The probe credits none of them. LN177 asks for three.

## 5. The fight that does not end (seed 1002460)

- **Measured.** The refuter's stall is still there on the changed game with the new drafter. `pnpm sim:ends` reads `game`: neither the reference nor the wider player ends Marl's Lamp in 100 turns.
- **Measured.** From turn 60, the greedy, first-time and rollouts players stall too. A plain hand that lays the edges it holds (Adze, Pick, Chisel) wins from that same turn in 17 turns and loses no health.
- So a person can end it, as the builder says. The fault is the judgement all the sim's players share, not the fight. No rule mend is needed for this seed. The gate would still fail on it if its sample held the seed.

## 6. Ore for waiting (LN563)

- **Measured, one board I set up by hand:** the board above, with a Muffle and a Shake Loose added to the hand. Laying only that pair, and nothing on other turns, earns 12 loose ore in 40 turns, and the fight ends at turn 50. Nothing is heard and no health is lost. A tier at the forge costs 3 to 6 ore.
- Without the Muffle, the noise kills by turn 19.
- The round narrows this. Shake Loose now hits every foe, and those hits are what end the fight. As it was, it hit nothing.
- LN563 says nothing a player wants is earned by prolonging a won fight. This pair breaks it, slowly. How often a real run could do it is not read.

## 7. The judge rows

| row | reading |
|---|---|
| LN438 | **Not met.** A rolling run is asked for less than before: deaths in Acts 2 and 3 are 10.8% and 11.3% of the runs that reach them. The opening also got easier for the reference (Act 1 deaths 25.7% to 13.3%), nearly all from the drafter and not the game. Growth in the later acts is the mend, once the certificate is read again |
| LN439 | Holds in the rules (`offerTierByAct`: half the late offers at the act's metal, half one below). Whether late cards are worth taking is not read |
| LN441 | Holds. Hail of Stones is untouched, and the refuter's lone arm wins 16% of runs |
| LN465 | Holds in the pool: Wedge, Plug Drill, Scoring Iron and Spalling Hammer are commons, and Spalling Hammer hits and cracks. The reference takes the last two at 30% of offers |
| LN467 | The bridges exist (Lamp Niche, Wedge Cairn). The reference takes Wedge Cairn at 0 of 83 offers, so a deck across two roads is not measured |
| LN511 | Not measured: no reader builds a focused deck with a splash beside a deck of one line |
| LN538, LN540, LN541 | Hold in the content: seven cards and three keepsakes at the trader against three cards after a fight; gold in ranges by fight kind; Slay the Spire's proportions |
| LN502 | Not measured this round |
| LN563 | A slow fault: section 6 |
| LN571, LN602 | The refuter's risky and safe arms are of the old drafter. Not read on the new one |
| LN626 | Not done: no player is placed at the endgame |
| LN721 | Draw is still priced low: Second Wind draws two cards, its weight is 2.5, and it is taken at 8% of offers, though one card more a turn wins +8.5 points |
| LN733, LN735 | Hush and Wheelbarrow now have a number the forge raises, and it is only their added Guard (6, 9, 13). That is the small bump LN735 names. Read the Stones, Lamp Niche and Muffle do not change with a raise |

## Decisions

- **The builder's changes stand.** The alternative is to put the three smallest buffs back (Wheelbarrow, Hush and Muffle, with their weights). The evidence: each one holds on new seeds, and the round's game is no worse than its base on any reading. To overrule, revert the rows in `run/changes.tsv`.
- **No fight is called endless for seed 1002460.** The alternative is a rule mend, as the refuter asks. The evidence is section 5. To overrule, give walls a cost that grows as they stand.
- **I stopped one arm of my own** (the new cards with only the drafter's two weights) to free the shared workers. It would split the census changes into cards and weights. To overrule, run it on confirm[300..600).

## Open, worst first

1. **Hard is easy for the reference:** 69.5% [65.7, 73.1], over `hard.band`'s advised top. Enemy growth in the later acts is the mend, and it waits on item 2.
2. **The certificate is out of date.** Eight cards and the drafter changed after it. The ladder and the player's cause must be read again before a number moves.
3. **The drafter is priced by hand on a measure that does not buy runs,** and leaves Freeze and Thaw, Drill the Line and Wedge Cairn. Refit it on whole runs.
4. **`content.counts-explained` fails** on noise toward the next mark, 21 fights against 24.
5. **`content.core-share`, lights:** two trophies where three are asked.
6. **`content.core-share`, Cairns:** waits on `A6-share-replay`.
7. **The players' shared judgement stalls** at seed 1002460 and lays no edge it holds.
8. **Ore for waiting:** Muffle with Shake Loose.
9. **The measuring player's cause** (LN427 to LN429): no `yard/games/delve/players/search.json`, so three bands stay untrusted.
10. **`content.fire-census` fails** with 14. By today's rule it advises.
11. **Hush and Wheelbarrow's raise** is a small bump of a second number.

## Left

- Not read on today's content, by the builder or me: `balance.pool-seen`, `bold.spike-proved`, `bold.routes`, `bold.one-route`, `content.route-gain`, `fights.safe-wait`, `fights.every-fight-ends` over its whole sample, `balance.growth-pays`, `balance.no-cruise`, `balance.taking-everything-loses`, `content.dud-census`. The gate makes them.
- Not read on the new drafter: `fights.spread`, `pace.median-turns`, `elites.by-choice`, `skill.ladder`.
- No reader: `archetypes.worth-building`, `status.not-dead`, `bold.goes-off` (asks `A6-band-readers`, `A6-goes-off-line`). So whether fewer wins go off, the stage's ratchet, cannot be said.
- The advisory rows LN430, LN431, LN688 and LN689.

## Seeds and cost

- Confirm[300..600), whole runs: the old game and policy, the drafter alone, the lane, Freeze and Thaw priced, and three Cracks cards priced.
- Confirm from 300, 100 to 250 seeds, a starter that takes no card: the eight cards, each as it is and as it was.
- Dev[0..150), a starter that takes no card: Rubble, ten cards, and two Cairns beside each of Rubble, Counting Stones and Through-Stone.
- I read 5 whole-run comparisons, with several endings each, and 20 of cards. At 95%, about one reading in twenty clears zero by luck. The headline and the eight buffs are repeats of set claims; section 3's are first readings.
- Confirm[300..600) is now used. The next round should take others. No frozen seed was played.
- The machine's four worker slots were shared with another game's gate throughout.
