# A5 r1 p1 solo: getting good, Delve!

This is the seat's report and the certificate the tuning stage reads. Every run is on Hard. "Won" means the whole run was won. "Reached the final boss" means the run met The King (act 3, day 7) or won. Intervals are 95%: Wilson for a rate, and paired by seed for a difference. Lab and drafter work used the dev seeds. Every certificate reading used the confirm seeds the ladder job played, confirm[0..300), so each reading pairs with the job's rungs. No frozen seed was used.

## Short version

- The reference player is now the turn search with this game's leaf and a drafter made from the lab, committed as `yard/games/delve/players/run-policy.json`. On the 300 confirm seeds it won 153 runs (51.0% [45.4, 56.6]) and reached the final boss in 181 (60.3%). The A3 fit it replaces won 96 of the same 300.
- **Every rung beats the one below where it can.** Random wins nothing. Greedy beats random only on fights reached, since both win nothing. Search beats greedy, the reference beats search, and the mended rollouts rung beats the reference (+12.0 [+1.3, +22.7] on 50 seeds).
- **It passes the C3 margin.** Against the search rung, its rate of reaching the final boss is +58.0 points [+52.3, +63.7]; the margin is 15.
- **Each mechanic does something.** With noise off the reference wins +21.3 points more. With the course's chain off it wins 18.0 points less.
- **It falls short of the certificate on dead content.** 28 of 119 cards are never played in 300 runs, and Lucky Coin is never held. The reasons are below.
- **Two player defects were mended, each with a failing-then-passing test.** C3 was inert on delve, and the lab's reference was the bare search.
- **One player defect is open.** In 2 of the job's 300 runs the old reference stalled for 100 turns behind a wall that grows without bound. The new reference has no stalls in 300 runs, but the cause is still in the leaf.

## The certificate

### 1. Planted content (`pnpm discover:plant`)

| plant seed | verdict | plants found | decoys flagged | also flagged | each decoy against the median of its peers | cost |
|---|---|---|---|---|---|---|
| 1 | PASS | pair, spend, upgrade (none missed) | none | pair c04+c11 | loud (c02): card value 1.2 against 5.6, below. flat (c06): upgrade 0.0 against 2.5, below. quiet (c12): spent text 0.5 against 6.0, below | 47.8 thread-minutes, 9,760 fights |

Each decoy reads below the median on the measure its trap targets. On the other readings, the quiet and flat decoys stand above the median: quiet's card value is 8.0 and flat's is 10.2, both against 5.6, and quiet's upgrade is 5.8 against 2.5. That is expected, because those are their honest parts. The tool does not read them as good: no good finding names a decoy.

The run asked for seeds 1, 2 and 3. Seed 1 passed (it also passed earlier this round, 35.1 thread-minutes). Seeds 2 and 3 were stopped before they started, to free a lock slot for the confirm arms (see Decisions).

**Not read: "nothing above noise in the empty pack".** `packages/content-plant` has no empty pack: every planted game plants a pair, a spend and an upgrade. Ask `A5-empty-pack` to harness.

### 2. The reference beats the rung below by `cert.c3-margin`

The rung below the reference is the search, the one-turn search on the prior run policy: the job's p0, the same 300 seeds.

| | won | reached the final boss |
|---|---|---|
| search (the job) | 6 (2.0% [0.9, 4.3]) | 7 (2.3% [1.1, 4.7]) |
| reference (this round) | 153 (51.0% [45.4, 56.6]) | 181 (60.3% [54.7, 65.7]) |
| reference minus search, paired over 300 seeds | +49.0 [+43.2, +54.8] | **+58.0 [+52.3, +63.7]** |

The margin is 15 points on reaching the final boss. **It holds, and the interval is above zero.** The job's own reference (the A3 fit) also held it: +39.3 [+33.4, +45.2].

### 3. Every rung beats the one below; random wins nothing

| rung | seeds | won | reached the final boss | reached act 3 |
|---|---|---|---|---|
| random (the job) | 300 | 0 (0.0% [0.0, 1.3]) | 0 | 0 |
| greedy (the job) | 300 | 0 (0.0% [0.0, 1.3]) | 1 | 1 |
| search (the job) | 300 | 6 (2.0%) | 7 | 7 |
| reference (the job: the A3 fit) | 300 | 96 (32.0% [27.0, 37.5]) | 125 | 130 |
| **reference (this round)** | 300 | **153 (51.0%)** | **181** | **186** |
| rollouts (C3 as mended, this round) | 50 (confirm[0..50)) | 35 (70.0% [56.2, 80.9]); the reference won 29 of the same 50 | 39; the reference 32 | |

| step, paired by seed | won | reached the final boss | fights reached a run |
|---|---|---|---|
| greedy minus random | +0.0 [+0.0, +0.0] | +0.3 [-0.3, +1.0] | +2.4 [+2.3, +2.6] |
| search minus greedy | +2.0 [+0.4, +3.6] | +2.0 [+0.2, +3.8] | +0.4 [+0.1, +0.7] |
| reference minus search | +49.0 [+43.2, +54.8] | +58.0 [+52.3, +63.7] | +6.3 [+5.8, +6.9] |
| reference minus the A3 fit | +19.0 [+12.6, +25.4] | +18.7 [+12.3, +25.1] | +1.8 [+1.3, +2.4] |
| rollouts minus reference (50 seeds) | +12.0 [+1.3, +22.7] | +14.0 [+4.3, +23.7] | +1.2 [+0.4, +2.0] |

- **Random wins nothing (0 of 300).**
- **Greedy does not beat random on wins or on reaching the final boss**, because both are at nothing. It beats random only on fights reached: +2.4 a run [+2.3, +2.6]. Greedy is not a player that wins Delve on Hard. It is a rung that goes further before it dies.
- **The job's rollouts rung did not measure rollouts.** C3 was inert on delve, so its 300 runs equal the reference's run for run (0 [0, 0]). That fault is mended this round (see Defects). Measured again on 50 seeds, the rollouts rung beats this round's reference: won +12.0 [+1.3, +22.7]. Only 5 of 50 HP curves match the reference's. It costs 124 thread-seconds a run. Ask `A5-ladder-again` to harness: play the job again, since its reference rung also played the drafter this round replaced.

### 4. Nothing is dead to the reference

This reading comes from the reference's own 300 confirm runs (whole runs only, from sim coverage). Laid or spent cards count as played.

- **Elites and bosses: all taken.** The Ice Cave 166, The Stone Ring 174, The Great Tor 258, The Thing in the Lake 139, The Foreman 127, The Mason 215, The Lamp-thief 116, The Shield-bearer 113, The King 181.
- **Relics: 47 of 48 fire.** Lucky Coin is never held. It sits only in the trader's stock, and the fitted run policy prices a bought keepsake at -29.9 plus its price, so the reference never buys it. The lab reads it at +0.0 a fight, because it pays gold, not HP. It was also never held in the fire census of A3.
- **Cards: 28 of 119 never played. This is short of the certificate.** The A3 fit's reference left 26 unplayed, 19 of them the same cards. They fall into three groups:
  - **The lab reads them below nothing a copy:** Temper -5.7 (seed 1; seed 2 reads it among the best three), Hush -2.3, Shake Loose -1.9 (never-play at both seeds), Anvil -1.1, Muffle -1.0, Freeze and Thaw -0.5, and Quarryman's Bar (never-play at both seeds). These are A6's to tune, or to keep as traps on purpose.
  - **The lab cannot read them, and the A3 fit prices them low:** Light the Room (weight -49), Lamp Niche (-30), Counting Stones, Set the Foot, Night Eyes, Clear the Rubble, Counterweight, Read the Stones, Burst the Vein, Fault Line, Take Down a Peg, Waymark, Split the Stone, Buttress, Staggered Stones, Mother Lode, Mirror Stone, Through-Stone, Prospector's Lamp, Look for Flaws. Each reads within 0.25 of nothing a copy in the lab's shell. The shell wins 100% of its fights at 63.7 of 70 HP (seed 1), so the lab is at the ceiling and blind to them.
  - **A card in a best build the drafter now never takes:** Cairn Hammer. It is in seed 1's best build, but in the shell it reads -0.17 a copy, and the drafter reads the shell only because the best build is blind.
- **LN417, Muffle: it stands, and the lab says why.** At seed 1 the lab finds "never play delve_muffle: the pilot loses by playing it": play -1.8 [-3.5, -0.1], held-out -0.9 [-1.6, -0.1], second pilot -0.8 [-1.6, -0.1]. In the shell its first copy reads -1.0 and two copies -2.5 [-4.7, -0.3]. The finding did not repeat at seed 2, which reads it near nothing. With two Muffles put in the starter, the reference lays them (13 times in 4 dev runs), so the search can play it. The card costs a block and pays less than the block. That is tuning for A6, not a dead mechanism.

**The fire census** (`pnpm sim:coverage --game delve --out run/lab/coverage.json`, run in the lane on this round's content and drafter): 3,000 encounters and 300 whole runs each for random and greedy, and 500 T2 runs on Regular dev seeds (304 won, 0 capped). No crash or broken invariant; 2,997 s. In whole runs by any player, **19 cards were never played and 1 relic never fired**, so the gate `content.fire-census` fails with 20 faults (`content.never-fired`). Before this round the run's census was of older content, which the gate refuses, so it could not pass either way. The faults fall into three groups:
- **Trader-only, sold on the second shelf at twice the price:** Through-Stone, Cairn Hammer, Claim Cairn, Look for Flaws, and the keepsake Lucky Coin. The other four trader cards are played (Burnished Mallet ends in 40% of the reference's decks).
- **The lab reads them below nothing:** Muffle, Hush, Shake Loose, Quarryman's Bar, Anvil, Fault Line and Dowsing (the last two are never-play at seed 2).
- **The lab cannot read them, and the run policy prices them low:** Counting Stones, Read the Stones, Lamp Niche, Night Eyes, Split the Stone, Wheelbarrow, Take Down a Peg, Clear the Rubble.

None of them is unfired by design, so none was added to the plan's `unfired`. Making them worth playing is tuning (A6), or a player that can read them (a lab off the ceiling, see Open).

The gate's other check, `players.ladder`, passes on the job's p0, which is stale (see section 3).

### 5. People's runs

`pnpm yard check --stage A5 --game delve`, run in the lane against the run folder's census and job results (a copy of the run folder's links, so the gate's own verdicts were not written):
- `players.c0`: **0 people's runs** ("n = 0, not a measurement"). `pnpm yard owner-runs --game delve --strategy yard/games/delve/players/strategy.json` reads the strategy file and finds none on disk. Under `cert.c0-runs` (10), this is a reading, not a measurement.
- `players.ladder`: pass.
- `content.fire-census`: fail, 20 faults, as above.

## The ablation

The reference played the same 300 confirm seeds with each mechanic switched off. The drafter was not refitted. Each row is paired with the reference by seed.

| switched off | how | won | difference | reached the final boss, difference | HP lost a fight | turns a fight |
|---|---|---|---|---|---|---|
| nothing (the reference) | | 153 (51.0%) | | | 11.45 | 5.26 |
| the risk module, noise | `--tuning mech.noise.mark=100000`: no mark is ever reached. Arrivals per fight fall from 3.42 to 2.70; the written waves remain | 217 (72.3%) | **+21.3 [+15.4, +27.3]** | +19.7 [+14.1, +25.3] | 9.64 | 4.81 |
| the defining module's chain: what a card does to the cards after it | 14 content overrides: every `tier`, `tierKeep` and `liftEdges` op at n=0 and every `tierPer` at per=0 (Chisel, Grain, Cairn, Hone, Light the Room, Heaped Cairn, Capstone, Read the Stones, Anvil, Keld's Mark, Keld's Heirloom, Lamp Niche, Shim, Tinker's Kit) | 99 (33.0%) | **-18.0 [-23.3, -12.7]** | -18.7 [-24.0, -13.4] | 13.47 | 5.79 |

Both mechanics change the results. Noise is a cost that takes a fifth of the reference's wins. Without the chain, the reference loses a third of its wins and more HP each fight.

With noise off, one run stalled and one was capped. With the chain off, one run stalled. None did with both on. Noise makes a fight end.

Delve's modules do not declare `secondWay`, so no second-way run was needed.

## The lab

`pnpm discover --game delve --hard` ran at `lab.seeds` 2 and `lab.fights-per-arm` 48, with `--set refit=0 --set regret=0` (see Decisions).

- **The gauntlet**, the same at both seeds: The Stone Ring@70, An Old Tunnel@68, The Ice Cave@70, The Great Tor@70. That is the act's boss and the three fights where the reference died most.
- **The shell** is the reference's median act-1 build, 16 cards, nearly all upgraded.
  - Seed 1: wins 100% at 63.7 HP left. The start deck wins 35%.
  - Seed 2: wins 100%, worth 53.7. The start deck wins 40%.
- **The best builds are blind at both seeds**, keeping the HP ceiling, so they are ranked by damage a turn.
  - Seed 1: 3x Brace+, Cairn Hammer, Cave-in, Chisel+, Fold, Gap, Lamp, Mattock+, Pail, Pen In+, 3x Pick+, Rubble, Spit+, Wall+, with Annex and Double Hook. It deals 59.7 a turn and kills in 1.7 turns.
  - Seed 2: 3x Brace+, Chisel+, Hatchet, Lamp+, Mattock+, Pail, 3x Pick+, Rampart, Rubble, Temper, with Heavy Pack and Annex. It deals 87 a turn and kills in 1 turn.
- **Findings** (held on held-out fights and repeated at both seeds): 137 of 169 claims.
  - Card-high: Pail, Hurdle, Rampart, Shale Wall, Cave-in.
  - Never-play: Commission, Shake Loose, Quarryman's Bar, Brittle Ground.
  - Relic-high: Glowglass, Plumb, Crook, Echo Stone, Box, Bargain, Annex, Double Hook, Heavy Pack.
  - Upgrade-null: 119, every card. Core's upgrade changes no delve card, because its base and upgraded faces are the same and a card rises by its course tier at the forge. The lab's upgrade stage therefore reads nothing in this game, and the strategy file holds no upgrades. The forge's raises are read as choices between fights (section (c) of each seed's report).
- **The two seeds agree only in part.** The shell worths have a Spearman correlation of 0.58 over 113 cards. Temper goes from the bottom at seed 1 to the top three at seed 2, because its worth depends on the edges to its right. Card-high claims at one seed only: Cairn, Raise a Course, Pen In, Moonstone, Walling, Mallet, Turf, Behind the Wall (seed 1); Temper (seed 2).
- **Does the reference build what the lab calls strongest?** Only in part. The reference's final decks hold 2 or more of the six non-starter cards of seed 1's best build (Cairn Hammer, Cave-in, Fold, Gap, Pail, Pen In) in 46% of runs, and 3 or more in 14%. The Fold is in 64%. The lab's own reading: in seed 1 the reference's median build is worth 60.6 a fight against the best build's 68.8; in seed 2 it is 52.9 against 69.5. Every best build ends its fights at the ceiling, so "the strongest" is many decks, not one.
- **Cost.**
  - Seed 1: 42.1 thread-minutes, plus 72.3 thread-minutes of an earlier stopped run's fights read from its cache.
  - Seed 2: 179.6 thread-minutes on 3 workers.

## The drafter

`yard/packages/discover/src/draft.ts` reads each card's worth a copy in HP left at a gauntlet fight's end. The worth is the mean of the shell reading (the first copy's own worth) and the best-build reading. A blind report's best-build reading is left out, because there it reads +0.0 for every card.

`bin/draft.ts --add --scale 8` adds 8 times that worth to each card's own weight (`card.<id>`) in the A3 fit, and keeps every other weight. The ladder's reference reads this file, so no harness flag changed.

The scale was chosen on 100 Hard dev runs each:

| policy | won of 100 | paired |
|---|---|---|
| the A3 fit | 30 | |
| weights set to 4 x the worth | 36 | +6.0 [-4.7, +16.7] against the fit |
| weights set to 8 x the worth | 42 | |
| the fit + 4 x the worth | 50 | +20.0 [+8.9, +31.1] against the fit |
| **the fit + 8 x the worth (committed)** | **54** | +4.0 [-3.3, +11.3] against +4 |
| the fit + 8 x the mean worth of both seeds | 55 | +1.0 [-11.0, +13.0] against the committed |

The committed drafter reads seed 1 only. Seed 2 arrived after the confirm arms had started. The two-seed drafter shows no difference on dev seeds.

## The strategy file

`yard/games/delve/players/strategy.json`, made by `node packages/discover/bin/strategy.ts --pass <the lab> --out ... --with ladder --with bosses --with drafter`, holds:

- **`uses`**: 38 cards worth more than nothing a copy, as `{card, use: "play", worth}`. A delve card has one use: it is laid.
- **`upgrades`**: none. Core's upgrade changes no delve card.
- **`values`**: every card's shell and best-build worth.
- **`pairs`**: 11, each read at one seed.
- **`builds`**: the best build of each seed.
- **`claims`**: 137 findings, each with its rule.
- **`ladder`**: the rungs and steps above, with the rollouts rung on its 50 seeds.
- **`bosses`**: one note each for the 3 bosses and 6 elites. Each note gives the foes and their turns, what beats them, the reference's deaths and HP lost there, and the cards that go with less HP lost there.
- **`drafter`**: the drafter and its calibration.

It reads back through `parseStrategy` in `yard/packages/sim/src/runlog-compare.ts` with no faults. Two tests hold this. `yard/packages/discover/test/draft.test.ts` round-trips a made strategy. `yard/games/delve/test/strategy-file.test.ts` reads the committed file and checks that its uses name only the game's cards and that it has a note for every elite and boss.

## Defects

**Mended, each with a regression test that fails without its fix:**

1. **C3 was inert on delve.** It took candidates from turn-search plans with distinct first actions. A delve turn is one end-of-turn payload, so every decision had one candidate (71 of 71 in a probe). Every HP curve matched the reference's on 50 runs, and the ladder's rollouts rung equals its reference.
   - The fix: when the turn search returns a lone plan that is an end with no play and no chance, C3 adds the search's best other payloads, up to its width. The new function is `topPayloads` in `yard/packages/sim/src/turn-search.ts`, used in `yard/packages/sim/src/encounter-search.ts`.
   - The test, `yard/packages/sim/test/contract/c3-lone-end.test.ts`, counts decisions with more rollout samples than one candidate's. It reads 0 without the fix and more than 3 with it.
2. **The lab's reference was the search rung.** `pnpm discover` played `{bot: "t2"}`, the prior run policy (6 of 300 won on the ladder), for every game. It now plays the game's fitted run policy where one exists (`referenceOf` in `yard/packages/discover/src/game.ts`; test in `yard/packages/discover/test/game-ref.test.ts`). Seed 1's lab and the plant check ran after this fix.
3. **The plant verdict could not read "the decoy below the median".** It now reads each decoy's card value, upgrade and spent text against the median of every card's (`decoyReadings` in `yard/packages/discover/src/plant.ts`; test in `yard/packages/discover/test/runs.test.ts`).

**Found and not mended: the reference can stall behind a wall that grows without bound.** In the job's runs, confirm seeds 2000108 and 2001326, both at The Stone Ring, the A3 reference laid Shim and Brace behind a Drystone Wall for 100 turns and never struck. Shim raised the wall's tier, and Wren's Rise of 20 added to its mend, so the wall's health went from 10 to 5,603 in 80 turns. Each run ended "stalled".

At turn 50, laying a Pick on the front stone (33 to 14 HP) lowers the leaf by 45. Three terms fall with the foes' health, and together they outweigh the hit:
- the stone's Blinded, 46 stacks priced over the turns it has left (66 of the 45);
- Wren's Rise, capped at all the foes' health;
- the stand cap, half of it.

Capping Rise at half alone still leaves the hit at -1 (tried and reverted). Earlier rounds mended this class one term at a time (the Hone term, the won value, the Rise cap). The fix the class needs is that every term pricing the fight yet to come sums below the foes' health, so a hit always pays.

The new reference has no stalls in the same 300 seeds, but the cause is unchanged. The probes that found it (replay to the stall, the search's payloads, and the leaf's terms) are throwaway and not committed. The seeds and the turn above are enough to find it again.

## Late notes

- **LN417** (Muffle unplayed): taken. It stands, with the lab's reason (see section 4).
- **LN670, LN671, LN672** (the title Delve!, the mountain Slop Mountain): already on the trunk (22502bc6e). The title is set in one place, `yard/games/delve/game.json`, and held by `yard/games/delve/client/test/title.test.tsx`. The mountain is `MOUNTAIN` in `yard/games/delve/bible/story.ts`, held by `yard/games/delve/test/mountain.test.ts`. Both tests pass in this lane. Nothing more was needed.
- **LN681, LN682** (the look at the pile): no delve card looks at the pile. The shared look and its class test are in this lane from the trunk.
- **LN571, LN602** (judged rows): the reference plays for a streak, not greedily. The forced-action table of seed 1 shows greed pays: always taking a card is +6.7 [0.2, 13.2] points of survival, never taking one is -26.7 [-40.8, -12.5], and never buying is -16.7 [-28.5, -4.9].
- **LN575** (people find the strong deck): see "Does the reference build what the lab calls strongest" above. It does so in part.
- **LN323** (a player weighs an offer it may leave): the reference leaves some offers. The same forced-action table says it leaves a few too many, since always taking reads +6.7.
- **LN237** (cards are added for how they work together, and the players measure it): the lab's pair stage found 11 pairs, each at one seed, and none at both. The strategy file holds them. The drafter reads each card alone, not pairs.
- **LN235** (runs of one game do not feel alike): its check, `balance.pool-seen`, runs at A3 and A6. This round's reference does not build one deck: the Fold ends in 64% of its decks and the Mallet in 40%, and the two lab seeds' best builds differ.
- **LN626** (an endgame player placed at the endgame): not built this round. It is open.

Of the late notes' 255 rows, these six are taken (LN235, LN237, LN417, LN670, LN671, LN672). The other 249 are placed at other stages.

## The addendum relayed this round

ADDENDUM-23 asks that two Beast branches be merged into the Beast's lane and the trunk, and that one PLAYABLE line be written for a Beast build. It is not this seat's game or lane, and the brief forbids commits. It was recorded and not acted on.

## Decisions

- **The lab ran with `--set refit=0 --set regret=0`.**
  - The pilot refit and the regret cost cost about 1.5 thread-hours a seed.
  - The machine's 4 slots are shared with the beast lane.
  - A refit leaf would not reach the ladder's reference, whose flags are only the game's run policy.
- **The drafter is set through the run policy's per-card weights**, so the reference the ladder and the harness's jobs play is the drafter. It adds to the A3 fit rather than replacing it, because adding won 50 and 54 of 100 where setting won 36 and 42.
- **The committed drafter reads seed 1 alone.** Seed 2 came in after the confirm arms had started, and the two-seed drafter shows no difference on dev seeds (+1.0 [-11.0, +13.0]).
- **The plant check stopped after seed 1.** The lock held the confirm arms at 0 slots for 45 minutes behind the beast lane's stage-end tests.
- **The ablation is by flags, not by code.** Noise off is a mark no run reaches. The chain off is the course's tier ops at zero.
- **The rollouts rung was measured on 50 seeds, not 300.** C3 now really rolls out, at 124 thread-seconds a run (300 seeds would be about 10 thread-hours). Its step over the reference is above zero on 50 seeds.

## Seeds and cost

- **Seeds.**
  - Certificate: confirm[0..300), Hard; rollouts confirm[0..50).
  - Drafter: dev[0..100), Hard.
  - Lab: seeds 1 and 2.
  - Plant: seed 1.
- **Every arm took its threads from the machine's worker lock.** Most of the time it gave this seat 1 or 2 of its 4 slots.

## Open, worst first

1. **Dead content: the `content.fire-census` gate fails.** 19 cards and 1 relic are never fired by any player, and 28 cards are never played by the reference. The groups and reasons are in section 4. This is the stage's own fault and gets no ask.
2. **The reference can stall behind a wall that grows without bound.** The leaf prices the fight yet to come above a hit (see Defects). The A3 reference stalled 2 of 300 runs; this round's reference stalled none of 300. It is the gameplay lane's to mend: one cap for every future-fight term.
3. **The lab sits at the HP ceiling.** The shell wins 100% at 63.7 of 70 HP, and both best builds are blind. A copy of most cards reads within 0.25 of nothing, so the lab cannot price the cards the reference leaves dead, and Temper flips sign between seeds. A gauntlet the shell does not win at full health (the act's fights at the HP a run brings to them, or act 2's) would read them. This is the next round's.
4. **The lab's upgrade stage reads core's upgrade, which changes no delve card.** A card rises by its course tier at the forge. The 119 upgrade-null findings are true and empty, and the strategy file holds no upgrades.
5. **The ladder job's result is stale.** Its rollouts rung played C3 inert, and its reference played the old drafter. Ask `A5-ladder-again`.
6. **No empty pack for the plant test.** Ask `A5-empty-pack`.
7. **No endgame test player (LN626).** It was not built this round.

## Left

- Plant seeds 2 and 3 were not run again after the fixes.
- The empty-pack reading was not done (no empty pack exists).
- The rollouts rung was played on 50 confirm seeds, not 300.
- The two-seed drafter was measured and not committed.
- The stall class is not mended.
- The endgame test player (LN626) was not built.
- The full discover and sim suites were not run in the lane, because they wait on the worker lock. The targeted tests named above pass, and tsc is clean for `yard/packages/discover`, `yard/packages/sim` and `yard/games/delve`. The full suites are left to the stage's end.
