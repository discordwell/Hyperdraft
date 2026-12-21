# A6 r1 p0 refuter: each claim of both diagnoses, probed

Every reading is on Hard. The player is the reference unless named: `--bot t2 --policy games/delve/players/run-policy.json`.
A difference is paired by seed and carries a 95% interval. Each claim is marked **measured**, **inferred** or **guess**.
I changed no file in the lane.

Most of my own arms run on **dev[200..400)**, which neither diagnosis played. The sim is deterministic per seed: the two
diagnoses' arms agree run for run wherever their seeds overlap (base 100 of 100, Light the Room 100 of 100, Temper 100 of
100, elites risky and safe 60 of 60). So B's dev[0..200) arms hold A's dev[0..100) runs, and the two diagnoses never
replicated each other. Only new seeds can.

## Short version

1. **The gate's reader calls one stall the game's, and neither diagnosis found it.** Dev seed 1002460 (dev index 351),
   Marl's Lamp in Act 2. The gate's own reader (`pnpm sim:ends`) plays it again with a player five times as wide, and
   that player also goes 100 turns with no health moving. Its verdict is `game`. The gate reads dev[0..200) only, so it
   cannot see this seed. The rollouts player, on its own path, wins the same fight in 8 turns.
2. **The four stalls the diagnoses named are the player's.** On each one the wider player wins the fight in 2 to 19
   turns. This refutes B ("neither side can end the fight", "a risk for the gate"). A's reading of them stands.
3. **Light the Room holds on new seeds:** +18.0 [+11.7, +24.3] won. **Temper is a whole-run gain, not noise:**
   +9.5 [+3.8, +15.2] on new seeds, +8.0 [+3.6, +12.4] over 400. Both diagnoses read Temper's gain as inside noise.
4. **No card buff can pass `content.fire-census` alone.** The drafter's take score for every delve card is that card's
   own weight and nothing else, so a buff to a card's numbers does not change it. The census's player drafts by that
   score. 22 of the 24 offered cards the reference never lays were also never taken. LN749 cannot pass until the drafter
   is refit.
5. **B's "Act 1 costs the most" is an artefact of the denominator.** Per run that plays each act: 47.7, 43.6 and
   60.5 HP. Act 3 costs the most.
6. **A's "the fight log does not record the arrivals" is wrong.** A's own log names each wolf's damage. Wolves deal
   42.8% of Act 1's elite and boss damage there and 45.5% in B's log. A's guess that noise kills is B's measurement.
7. **A's draw mechanism is refuted.** One more card every turn wins +8.5 [+3.0, +14.0]. That is about what Temper taken
   at every offer is worth. An overflowing hand does not make draw worthless.
8. **`elites.by-choice` was not shown on its own line, which is the next act.** A reads +8.8 [-6.4, +24.0] and B reads
   +8.3 [-2.4, +19.1]. On new seeds it holds: +14.8 [+5.3, +24.2]. A's "own choice beats both rules" is refuted: own
   choice minus risky is -0.5 [-7.2, +6.2].
9. **The lode road built whole wins no more than the base:** -4.0 [-12.1, +4.1]. B's conclusion survives. B's
   evidence (Hush and Muffle) was the wrong cards.
10. **Smaller code facts refuted.** The trader's second shelf costs a fifth more, not twice. Shake Loose rings once for
    its 2 ore. Dowsing's ore counts as beyond once the seam's own ore is out.

## 1. Refuted

| claim | whose | probe | result | label |
|---|---|---|---|---|
| The dev stalls (seeds 1000367, 1000808) are A5's class: "a wall that grows without bound behind which neither side can end the fight"; "a risk for the gate `fights.every-fight-ends`" | B 5, Open 2 | `pnpm sim:ends`, one run each, the gate's reader | The wider player wins Glow Moss in 19 turns and The Ravine in 4. With Temper preferred, it wins the Menders' Yard (1000080) in 4 and the Keystone (1000689) in 2. All four read `player`, and the check lists a player's stall without failing it (`harness/checks/fights/every-fight-ends.check.ts`, line 11). | measured |
| "The fight log does not record delve's arrivals (its `waveDmg` is 0), so what makes the long fights cost stays a guess" | A 3.1 | read A's own fight log, dev[0..60) | `dmg` and `lingering.byAct` name every wolf hit. Wolves deal 42.8% of Act 1's elite and boss damage. No Act 1 elite or boss fields a wolf of its own (`yard/games/delve/content/act1/index.ts`), so every wolf there is a noise arrival. | measured |
| "Damage taken by act: Act 1 47.7, Act 2 31.6, Act 3 34.8. Act 1 costs the most" | B 3.1 | B's own fight log, read again | B divided Acts 2 and 3 by all 200 runs, the dead included. Per run that plays the act: 47.7, 43.6, 60.5. Per run that clears it: 32.5, 34.3, 55.3. Act 3 costs the most. The noise-off "flip" has the same fault. | measured |
| Temper's whole-run gain "is inside noise" | A 2.1; B 3.3 | `--prefer delve_temper` on dev[200..400) | won +9.5 [+3.8, +15.2]. Pooled with B's dev[0..200): +8.0 [+3.6, +12.4] | measured |
| "The hand always holds more cards than the course can lay ... so draw is worth less than usual, not more" | A 5 | `--tuning mech.course.drawOver=3` on dev[200..400) | won +8.5 [+3.0, +14.0]. One card more a turn is worth about what Temper is worth. The relative "less than usual" is not tested. | measured |
| "The builder reruns `sim:coverage` after a change", meaning a buff can pass the census | A 5, Open 3 | the drafter's score of each card (`packages/sim/src/policy.ts` `cardFeatures`, read with the committed policy) | Every delve card's features are `cost` (weight 0) and its own `card.<id>`. The `misc` weight is 0, and the course prices no `cardWorth`. So the score is the card's weight alone: Hush -32.0, Night Eyes -10.2, Anvil -17.8. A buff does not change it, and the census's turn-search drafts by it. | measured |
| "The reference's own mix beats both rules" (own minus risky +15.0 [+3.8, +26.2]) | A 3.3 | B's 100-seed elite arms, which hold A's 60; my risky arm on dev[200..400) | own minus risky +7.0 [-1.5, +15.5] on B's 100; -0.5 [-7.2, +6.2] on new seeds | measured |
| Trader-only cards are "sold only on the trader's second shelf, at twice the price" | A 5; B 4 (and A5's table) | `yard/games/delve/content/index.ts` `secondShelf.price.markup: 2000`; core `fence.ts` | 2000 basis points: a fifth over the first shelf's price | measured (code) |
| Shake Loose and Dowsing: "more ore is more noise" | B 4 | `yard/games/delve/mechanics/course/work.ts` `loose`; `mechanics/noise/index.ts` `workNoise` | Loose ore is "loosed", which is not heard; Shake Loose rings once, 1 noise, for its 2 ore. Dowsing itself makes no noise; its ore is heard only as it is dug. | measured (code) |
| "Dowsing ... goes to the seam's own, which Burst does not count" | A 5 | `yard/games/delve/mechanics/course/ops/dig.ts` `take` | Ore dug past what the seam held at the start counts as beyond. So once the seam's own ore is out, Dowsing's ore feeds Burst, as its own words say. | measured (code) |
| "Only Shake Loose's loose ore, Hammer and Gad and diggers along Follow the Vein make that ore" | A 2.1 | `dig.ts` books; `content/pool/skeleton.ts` `ROAD_POOL.lode` | Struck Lode's loose ore, Mother Lode's second count, Dowsing past the seam's own and Pick Strap's loose ore count too | measured (code) |
| Hail of Stones alone: "+2.5 [-2.4, +7.4]", read as no gain | A 6 (LN441) | `--draft none --card delve_hail`, dev[0..80) | won +8.8 [+2.5, +15.0] (13 against 6 of 80). Act 1 deaths -32.5 [-42.8, -22.2]. Its conclusion stands (below). | measured |

## 2. Corrected: the claim stands with a fix

- **`elites.by-choice` "holds" (A) or "passes" (B).** The band's line is the next act. A's reading of it, +8.8 [-6.4,
  +24.0], and B's, +8.3 [-2.4, +19.1], both hold zero, so neither showed it. On new seeds it holds:
  +14.8 [+5.3, +24.2] (section 3.4). (measured)
- **A's Temper arm, "ended in Act 3 +9.0 [+2.1, +15.9]", counts 2 stalls as Act 3 endings.** Both stalls end at 70 of 70
  HP, and the wider player wins each one. This is the trap the brief names: a bot's stall read as an enemy's damage.
  With stalls set aside, A's 100 seeds read +7.2 [+0.6, +13.8]. Over 400 seeds it is **+8.2 [+4.6, +11.8]**, so "Temper
  decks die more in Act 3" stands. Deaths per run that reaches the act: base 21%, 21%, 15% (dev[200..400)); Temper 10%,
  14%, 18%; B's Temper arm 10%, 13%, 25%. (measured)
- **A swapped two names.** Seed 1000080 is the Menders' Yard and 1000689 is the Keystone. A's description of the Menders'
  Yard (Blinded 56, the deck holds attacks it never lays) fits 1000080's board. (measured)
- **The fire census's causes.** Both diagnoses give each of the 20 a play-side cause. But 22 of the 24 offered cards
  the reference never lays were never taken (picked 0, bought 0 or 1; A5 job, 300 confirm runs). The census plays no
  card it does not take. A's flat-card numbers reproduce (20 of 62 flat never laid, against 4 of 43 tiered). Within
  roads the gap is mixed: cairn 4/8 flat against 0/5 tiered, edge 2/6 against 0/6, lamplight 4/8 against 0/3, lode 4/9
  against 1/6, mason 1/6 against 1/6, neutral 3/19 against 4/17, quarry 2/6 against 2/8. Light the Room and Temper are
  flat by A's text test, and they are the two strongest forced picks. **Inferred:** flatness tracks the drafter's prices,
  and the cards' weakness in play is untested by the reference, since it never holds them. The lab's seed-2 readings
  (A5) are the only play-side evidence.
- **Clear the Rubble (B 4: "clears one card once").** The Hard starter holds one Rubble (`content.hardJunk`). The op sends
  every Rubble in hand out of the fight, not the deck, so it works again in every fight. Heavy Pack adds a Rubble after
  each fight won: the board at seed 1002460 holds three. (measured, code and board)
- **Night Eyes (A 5 measured; B 4 guess).** A's code reading stands with one detail. The starter's Lampstone shows
  every move only after it is laid. Until then, Night Eyes shows them in the hall, and on the fell for the foes behind
  the front. B's guess is superseded. (measured, code)

## 3. Stands: probes that failed to refute

### 3.1 The headline arms, on new seeds

**Measured** (the reference, dev[200..400), paired by seed with the base: 104 won, 42 ended in Act 1, 2 stalled):

| arm | won | ended in Act 1 | ended in Act 2 | ended in Act 3 | stalled |
|---|---|---|---|---|---|
| Light the Room preferred | **+18.0 [+11.7, +24.3]** (140) | -9.0 [-14.0, -4.0] | -6.0 [-10.3, -1.7] | -3.0 [-6.1, +0.1] | 2 |
| Temper preferred | **+9.5 [+3.8, +15.2]** (123) | -10.5 [-14.8, -6.2] | -4.5 [-9.6, +0.6] | +5.5 [+0.6, +10.4] | 3 |
| one card more a turn (`drawOver` 3) | +8.5 [+3.0, +14.0] (121) | -4.0 [-8.8, +0.8] | -1.5 [-6.2, +3.2] | -3.0 [-6.4, +0.4] | 2 |
| noise off (`mech.noise.mark=100000`) | +21.0 [+14.5, +27.5] (146) | -16.5 [-22.2, -10.8] | +0.0 [-5.7, +5.7] | -4.5 [-8.7, -0.3] | 3 |

- B's noise reading stands on new seeds: Act 1 deaths fall from 42 to 9. A's guess that noise kills is right.

- Pooled with B's dev[0..200) (400 seeds): Light the Room +17.2 [+12.7, +21.8]; Temper +8.0 [+3.6, +12.4], Act 1 deaths
  -13.8 [-17.2, -10.3].
- The reference's drafter never takes either card. On the A5 job (300 confirm runs), Temper was offered 272 times and
  taken 0, and Light the Room 253 and 0. The rollouts rung did the same, 285 and 0, 277 and 0. The Fold was taken 256 of
  256, Feather and Plug 153 of 247, Hail of Stones 66 of 72 and the Cairn 64 of 72. All are as both diagnoses read them.
  Both diagnoses call this the player defect LN575 names, and that stands.

### 3.2 The certificate and the reference

- **The certificate stands.** The lane has no diff from `68ff60dbc` to its head in `yard/games/delve` or
  `yard/packages`, and nothing is uncommitted there. My base on new seeds won 104 of 200 (52%), beside the
  certificate's 51.0%. (measured)
- **Act 1 deaths are elite and boss fights** (A, B). Recounted from the A5 job: the Great Tor 31 of 258, the Stone Ring
  26 of 174, the Ice Cave 15 of 166. The rollouts rung's Act 1 deaths are 36, against 73. On my new seeds the Act 1
  deaths number 42 of 200. (measured)
- **The reference's fight play** (A 2.2). On seed 1000080 with Temper preferred, the reference wins the Great Tor in 7
  turns and loses 36 HP. The wider player wins it in 3 turns and loses none. (measured, one fight)
- **Wolves and noise** (B 3.2). Recounted from B's log: lost Ice Cave fights last 10.4 turns and kill 0.6 wolves; won
  ones last 7.7 turns and kill 6.4. (measured)
- **Code facts that stand.** LN463's edit is not made: `mechanics/noise/counts.ts` claims `does: []` and has no
  `lands`. The Cairn count's `set` is `throwDownTo`. Hush is floored at the last mark. A won fight cancels what was told.
  Temper and Light the Room both ring. `--card` arms start at the found tier (core `new-run.ts` `untiered`), so A's lone
  arms are not confounded by tier. (measured, code)

### 3.3 Lone cards (LN420, LN441)

**Measured** (the reference, dev[0..80), `--draft none`, paired with the starter alone, which won 6):

| added to the starter | won | ended in Act 1 |
|---|---|---|
| Hail of Stones | +8.8 [+2.5, +15.0] (13) | -32.5 [-42.8, -22.2] |
| Light the Room | -1.2 [-7.8, +5.3] (5) | +17.5 [+3.7, +31.3] |
| Temper | -1.2 [-7.8, +5.3] (5) | +17.5 [+3.7, +31.3] |
| Temper, noise off in both arms | -10.0 [-18.3, -1.7] | +25.0 [+12.2, +37.8] |

- A's lone readings replicate on twice the seeds. Hail of Stones lifts a starter that takes nothing to 16% of runs won.
  That is far under any line at which one card carries a run, so LN441's "stands as it is" holds.
- **Probe that failed:** I guessed that Temper alone loses Act 1 because it rings each Work and the noise wakes wolves.
  With noise off in both arms, Temper alone still loses more Act 1 runs. The cause is not its noise, and it is still
  not found.
- B infers that Temper "likely reaches its height with the starter alone" (the B5.24-routes fault). In whole runs,
  Temper alone does worse than nothing, with noise or without. That reading is not the routes measure's, which the gate
  makes. (inferred)

### 3.4 Elites by choice, on new seeds

**Measured** (the reference, dev[200..400), copies of its run policy with `weights.elite` at +1000 (risky) and -1000
(safe), paired by seed):

| comparison | won | reached Act 3 | cleared Act 2, on the seeds both reached |
|---|---|---|---|
| risky minus safe | +15.5 [+6.9, +24.1] | +4.5 [-3.8, +12.8] | **+14.8 [+5.3, +24.2]** (115 seeds) |
| own choice minus safe | +15.0 [+6.9, +23.1] | +10.0 [+2.1, +17.9] | +11.2 [+2.7, +19.7] (134) |
| own choice minus risky | -0.5 [-7.2, +6.2] | +5.5 [-0.9, +11.9] | -5.3 [-11.8, +1.1] (131) |

- Deaths per run that reaches the act: own choice 21%, 21%, 15%; risky 32%, 16%, 6%; safe 25%, 30%, 28%.
- **The band's line holds on new seeds.** The forced-risky build clears the next act more often than the forced-safe
  one, and the interval excludes zero. Both diagnoses reached the right verdict from readings that could not show it.
- **A's "own choice beats both rules" is refuted twice.** It reads -0.5 against risky here, and +7.0 [-1.5, +15.5] on
  B's 100 seeds. The reference's own choice ties forced risk and beats forced safety.

### 3.5 The lode road built whole

Neither diagnosis read the lode road as a build. B read Hush and Muffle, which are answers to noise and not the road's
cards. A read Burst the Vein alone and inferred that it needs its partners.

**Measured** (the reference, dev[200..400), Burst the Vein and every partner `content/pool/skeleton.ts` `ROAD_POOL.lode`
names, preferred: Follow the Vein, Hammer and Gad, Dowsing, Shake Loose, Struck Lode, Mother Lode):

- Won 96 against 104: -4.0 [-12.1, +4.1]. Act 1 deaths +6.0 [-0.2, +12.2].
- Burst the Vein was taken at 98% of its offers. It is laid in 23% of the hands that hold it, against A's 56 laid in
  1,975 drawn with Burst alone. So A's inference holds: Burst needs its partners.
- The road built whole still wins no more than the base, which rides the Fold. B's "lode is not worth building" survives
  on the right cards. B's evidence for it does not.

## 4. Found: what neither diagnosis has

1. **A fight the gate's reader calls the game's (seed 1002460, dev index 351, Marl's Lamp, Act 2).** **Measured:**
   `pnpm sim:ends` on that seed reads `game`. The reference goes 100 turns and loses 11 HP. The wider player goes 100
   turns and loses 17. No health moves in the last 20 turns. The board at turn 101:
   - Two Crawlers, at 30 of 38 and 25 of 49, with Blinded 186 and 251 and Rise 2.
   - Walls at 480, 399 and 145 health.
   - The seam is dug out, and the noise is 0 of 3.
   - The screen says "Clear the room and 1 Crawler comes in."
   - The hand holds two Picks and an Adze.
   Nothing grows that would make the wait cost: the case's own foes gain no Rise, and nothing is dug. **Measured:** the
   rollouts player, on its own path to the same fight with a different deck, wins Marl's Lamp in 8 turns. The fight can
   be ended. **Inferred:** the t2 leaf, which the wider player shares, prices the next arrival above a hit while the walls
   hold everything. Under B5.29 the gate calls this the game's, and its mend is the game's rules (what repeats costs more
   each time it repeats), never a turn limit. The gate's reading plays dev[0..200)
   (`harness/checks/fights/every-fight-ends.check.ts` `endsArgv`, `census.runs`), so it passes without seeing it. LN154
   asks the harness to find such a state before a person does. My new base's other stall (seed 1002334, Crawlers) is the
   player's: the wider player wins it in 8 turns.
2. **The free wait is real.** On the four player stalls, walls reach 1,217 to 8,676 health and Blinded reaches 129 to
   148 stacks. Foes' Rise climbs to 99 and still costs the waiter nothing over 100 turns. A's item 11 (LN180) stands, and
   seed 1002460 shows the wait costs nothing even where Rise does not climb. (measured)
3. **Act 2's elites cost a quarter of Act 1's** (B's log, dev[0..200)). Act 1 elites cost 21.3 HP a fight, with 24
   deaths in 220. Act 2 elites cost 5.4, with 2 in 170. Act 3 elites cost 13.9, with 2 in 141. Bosses cost 20.3, 32.5
   and 34.8. For LN438, the shape after Act 1 is a cheap Act 2 elite and a dear Act 3. (measured)

## 5. Late notes

`run/late-notes.md` held 257 rows at each read, the last one just before this report. The rows placed at A6, as this
seat bears on them:

- **LN749** (taken): the census plays no card its drafter will not take, and the drafter's score is the card's weight
  alone (section 1). A buff cannot pass `content.fire-census` without a refit. Not rerun: this seat changes no code.
- **LN438** (taken): Act 3 costs the most per run that reaches it (section 1). Temper decks die more there (section
  2). Act 2's elites are cheap (section 4).
- **LN441** (taken): Hail of Stones alone wins 16% of runs, far under a carrying line (section 3.3).
- **LN420** (taken): Temper and Light the Room alone lose Act 1 runs on 80 seeds, and Temper's loss is not its noise
  (section 3.3). The routes measure is not read again.
- **Not mine**, since this seat changes no code and reads no new measure of these: LN419, LN421, LN422, LN427, LN428,
  LN429, LN430, LN431, LN463, LN679, LN680, LN688, LN689. Their code facts stand as A read them (section 3.2).
- **LN90** (placed at T3, taken): the drafter misses Light the Room and Temper, the plays that lift what follows, so
  its measures stay untrusted until it is mended (Open 2).
- Every other row is placed at another stage and is not mine. The result lists each one.

## Decisions

- **New seeds, not the diagnoses' seeds.** Re-running dev[0..200) repeats their runs exactly, so it would refute
  nothing. My arms play dev[200..400) instead. To overrule, pool them with B's runs, as section 3.1 does.
- **No ask filed for the gate's sample.** Seed 1002460 is a game defect for the builder to mend and pin with a test.
  The gate reading 200 seeds is its design, not a fault. To overrule, file an ask to `harness` to read more seeds.
- **No confirm seed played.** A5's open stall (confirm 2001326, the rollouts player) is not replayed, because confirm
  seeds are kept for confirming. To overrule, run `pnpm sim:ends` there.

## Open, worst first

1. **Seed 1002460 (Marl's Lamp, Act 2) is not ended by the reference or the wider player.** The gate's reader calls it
   the game's, and the gate's sample cannot see it. A rule mend is the builder's (B5.29, LN154, LN180). The seed is the
   regression test's.
2. **The drafter prices each card by its own weight alone.** It skips Light the Room (+17.2 [+12.7, +21.8]) and Temper
   (+8.0 [+3.6, +12.4]), and no buff moves the census. Every Act 1 measure on this player understates the strong deck
   (LN575, LN90).
3. **The free wait.** Walls grow past any hit and Blinded has no top. The waiter loses nothing over 100 turns.
4. **Why Temper or Light the Room alone loses Act 1 runs** is not found. It is not Temper's noise.

## Left

- Seed 1002460 is not played from the same start by the rollouts player.
- Hail of Stones, Light the Room and Temper are read alone on dev[0..80) only.
- Feather and Plug's 2.6% laid, B's status table and B's one-route count are not probed again. They are measured
  readings, and nothing I ran bears on them.
- `bold.goes-off`, `archetypes.worth-building`, `status.not-dead` and `fights.spread` still have no reader: the
  diagnoses' asks `A6-goes-off-line` and `A6-band-readers`.

## Seeds and cost

- Dev[200..400), Hard, the reference, 2 workers: base; Light the Room, Temper; `drawOver` 3; noise off; the lode road;
  elites risky and safe.
- Dev[0..80), Hard, `--draft none`, 1 worker: none; Hail of Stones, Light the Room, Temper; none and Temper with noise
  off.
- `pnpm sim:ends`, one run each: dev indexes 52, 115, 333, 351, and 11 and 98 with Temper preferred.
- One rollouts run on dev index 351.
- The A5 job's chunks and both diagnoses' run files, read again. No confirm or frozen seed was played.
