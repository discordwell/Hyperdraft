# tune-damage-census: damage as it stands, on Hard first (the baseline and the target for the card work)

Task (2026-12-06): put the economy back where the owner played it (BRIEF 5.11), then measure damage on Hard first
without changing game content: (1) the ceiling (the expert's leaving builds, forced damage builds per deck, the owner's
deck, the starter; per encounter damage a turn, the largest turn, Grit and Bleeding by turns 3 and 6, turns to kill
each elite and boss form when fighting, the share of fights passed by fighting; luck quartiles); (2) the reference
(Slay the Spire); (3) the gap (routes per deck, dead ends, every cap, Exposed and Shaken overrides, Bleeding) and
targets for the build step. Labels: measured, inferred, guess. Scratch: `yard/packages/sim/out/tdc/` (git-ignored).

## Progress

- 16:05 start. `hyperdraft-yard-design-64a80661` already merged (500cd4a3). rulings.md identical to the main line's.
  No earlier census notes or half-written files (git status clean).
- 16:10 the economy back where the owner played it: reverse of 588deb7c, d50c1906 and 9b190b87 on everything but the
  notes and the trace (one conflict in the wiki's onFillAndSwap example: HP 62 at heal 3 -> 64 at heal 5). Study 2
  upgrades; heal after a case Regular 5, Hard 3; after the boss 75%, Hard 50%. economy.ts carries the dated comment
  (2026-12-06, BRIEF 5.11); the bible's 3.1 table cites the owner and its note for the owner says he ruled. The hand run
  re-recorded on seed 19 (meets every check); the recorder reads "Study: 2 upgrades left" (its Two Swings 5x2 fix kept).
  `pnpm game` ok, `pnpm game:soak` ok, trace re-recorded (101 of 101 items moved: the content hash and the heals).
- 16:20 the tool (2c7d6248): `pnpm sim:damage runs|fight|ab` (bin/damage.ts, src/damage-census.ts, src/damage-table.ts).
  `runs` plays whole runs with the census beside the fight log: per fight, each of your turns' hits on enemies (Block
  and overkill included: the turn's damage) and the enemy HP they took, Bleeding's ticks in the enemy turn after,
  the statuses you put on enemies, attack hits that landed on an Exposed enemy (a third of each is Exposed's), your Grit
  and the Bleeding on enemies as turns 3 and 6 start, the turn the case's largest enemy fell, cards played and spent;
  per run the build it ends with and what Study upgraded. `fight` plays builds into named cases from a fresh state
  (initialRun with the build, day 11 and its flags, at 70 HP) **fight only**: every symbol step asks 99, so an ordinary
  case is won only by passing it (rule 181) and an elite or boss fight stops the turn its largest enemy falls (rule 182
  never passes them). `ab` pairs two `runs` files by seed. `--upgrade-first attack|id` makes Study upgrade those first
  (forced builds). Core gains optional probe knobs for rules 74-76 (`exposedBps`, `shakenBps`, `exposedExtra`,
  `shakenExtra`): absent in noir, so the game plays as written (trace gate identical); sim overrides may set them
  (overrides.ts PROBE_TUNING). Tests: damage-census.test.ts (8).
- 18:50 continued after the earlier agent was stopped (17:06, during the bench). Kept from it, uncommitted: `sim:damage
  ab` (paired by seed), the fight mode's late flags by day (rule 185: `word_out` from day 5, `ragman_paying` from day 9;
  it had set both whatever the day), tests for `ab` and the luck table. `pnpm game` ok; committed. Left: the bench, the
  cards' in-and-out values and the luck table.
- 19:46 the cards' in-and-out values (`card-arms.ts`, 80 cards, the expert on Hard, dev[1000..1080), 80 runs an arm;
  54 min on a loaded machine) and `sim:damage luck RUNS --arms ARMS` (the luck table from a census file and a card-arms
  file; `inOutValues`; the table gains HP into the boss; tests). 19:52 the STAND-IN bench of the expert's, the owner's
  deck's, the forced bruiser's and mid's leaving builds and the starter (Hard, dev[0..40)). 20:05 `pnpm game` ok,
  `pnpm game:soak` ok, trace gate identical (101 items, 0 differ: no content changed after the economy), `pnpm
  game:frames` ok; committed.
- The owner's late notes (BRIEF 5.14, `owner-late-notes.md`) ask for a full or near-full heal between acts, which
  supersedes the after-boss heal restored above (Regular 75%, Hard 50%). It moves no Act 1 number (the run on this
  branch ends at the boss), and the note leaves "full or near full" to what Act 2 asks, so it is left to the step that
  joins Acts 2 and 3; this step changes no content after the economy.
- No refit: the shipped run policy (run-policy.json) was fitted at Study 2 and heal 5 (game2-players; tune-economy
  found no refit at its cut economy that beat it and kept it), which is the economy restored above. Every run-level
  number below is that table's play, on Hard, dev[0..300), measured.

## 1. The ceiling (measured; Hard, dev[0..300), the shipped table; `out/tdc/*.txt`)

How the forced builds were made (`out/tdc/forced.sh`): the expert's table with `--archetype <home symbol>`, `--prefer`
every Attack card that carries the deck's symbol (or a wild), every Grit source (Spit on Your Hands, Knuckle Up, Mean
Drunk, Dutch Courage, Bad Temper, Brass Knuckles, Lead Pipe) and every Bleeding source (Cheap Shot, Mark, Mutual Friend,
Switchblade), the grifter also its status payoffs (Con Artist, Get Under His Skin, Squeeze, Rumor Mill, Calling Card),
and `--upgrade-first attack`. **The owner's deck** (BRIEF 5.11: "draw-heavy, plus strength gain, plus multi-hit, and
then plus big blocks"): `--prefer` Spit on Your Hands, Knuckle Up, Flurry, Sucker Punch, Combination, Bar Brawl, Double
Cross, Telegraphed, Iron Jaw; the draw (Cross-Reference, Pick the Lock, Lucky Break, Absinthe, Coffee Royale, Night Owl,
Tip-Off, Grease Palm, Lateral Thinking, Loose Thread); the Block (Walk It Off, Index Cards, Sleeve Card, Fire Escape,
Applejack, Inside Man); Brass Knuckles, Lead Pipe, Bellboy's Tip, Bar Tab; Study upgrades Spit, Flurry, Knuckle Up,
Iron Jaw, Combination and Attacks first. Every other choice is the expert's.

### Whole runs, Hard (300 runs each; won is Act 1 survival, this branch's run being Act 1)

| line | won | act damage | elites | Study (upgrades) / Rest / Fence | leaving build: deck, upgraded, relics | Spit played / spent a run |
|---|---|---|---|---|---|---|
| expert preset | 275 (91.7%) | 73.2 | 1.1 | 1.80 (3.6) / 0.98 / 1.20 | 18.2, 3.7, 2.1 | 0.59 / 1.06 |
| **the owner's deck** | **289 (96.3%)** | **65.4** | 1.2 | 2.00 (4.0) / 0.80 / 1.19 | 20.0, 4.0, 2.2 | 1.07 / 1.67 |
| forced bruiser (boot) | 215 (71.7%) | 92.6 | 1.1 | 1.42 (2.8) / 1.14 / 1.43 | 16.8, 3.3, 2.1 | 0.96 / 2.37 |
| forced fixer (key) | 251 (83.7%) | 84.0 | 1.1 | 1.61 (3.2) / 1.07 / 1.30 | 17.1, 3.5, 2.1 | 1.36 / 2.44 |
| forced scholar (book) | 228 (76.0%) | 86.3 | 1.0 | 1.59 (3.2) / 0.95 / 1.45 | 16.8, 3.7, 2.0 | 1.37 / 2.43 |
| forced grifter (lips) | 196 (65.3%) | 91.9 | 1.2 | 1.66 (3.3) / 0.99 / 1.33 | 17.6, 3.8, 2.2 | 1.20 / 2.27 |
| forced legwork (lens) | 173 (57.7%) | 102.7 | 1.1 | 1.26 (2.5) / 1.39 / 1.34 | 16.9, 3.1, 2.1 | 1.08 / 2.31 |
| mid preset | 61 (20.3%) | 123.2 | 1.0 | 0.71 (1.4) / 1.95 / 1.18 | 18.2, 2.9, 2.1 | |

Paired by seed against the expert (`sim:damage ab`, 95% intervals, measured):
- The owner's deck: won +4.7 [1.1, 8.2] points, act damage -7.9 [-11.0, -4.8]; elite and boss fights the same (boss
  HP -0.5 [-1.9, 0.9], damage a turn -0.4 [-1.0, 0.2], best turn +0.2 [-1.2, 1.6]). **It is the strongest line found**,
  and it wins on draw and Block, not on damage: its damage a turn, its best turn and its Grit by turn 3 (0.6 at the
  boss) are the expert's.
- Forced bruiser: won -20.0 [-25.4, -14.6], act damage +19.4; the boss 1.25 turns shorter [-1.59, -0.91] for 8.7 HP
  more [7.2, 10.3]; damage a turn at the boss +0.5 [-0.2, 1.1], best turn -1.3 [-2.7, 0.2]. Forced fixer: won -8.0
  [-13.3, -2.7]; boss damage a turn -2.4 [-3.0, -1.7] (the fixer has no Attack of its own: its forced build takes
  the key-carrying Attacks of others, Flurry, Spit on Your Hands and the bridge Double Cross).
- **The builds they leave Act 1 with, on the STAND-IN bench** (measured; ten Act 1 cases made harder, on Hard, from 70
  HP, played by the expert on 2 shuffles a fight; the builds of dev[0..40); `out/tdc/bench.sh`, `bench-*.txt`; a build's
  value is the mean over its fights of minus the HP lost, a death 100 more): the expert preset -24.7 [-29.1, -20.3] (37
  builds: 18.3 cards, 3.8 upgraded, 2.1 relics); the owner's deck -22.0 [-25.3, -18.7] (38; 20.1, 3.8, 2.1), paired
  +2.4 [-1.1, 5.9] over the expert; the forced bruiser -23.5 (26; 16.1, 3.2, 2.1), paired -0.8 [-5.7, 4.1]; mid -27.7
  (8 of 40 left Act 1), paired -7.7 [-13.5, -1.9]; the starter deck (Regular's ten cards) -72.8. The bench's Peacoat
  (Block against Two Swings) kills a committed build as often as a mixed one (the expert 31 of 74, the owner's deck 34,
  the forced bruiser 17 of 52); the forced bruiser reaches the Cage's end 1.3 turns sooner and pays 9 HP more there.
  No line leaves with a build that grows: every one scores what the expert's does, within the noise.
- **Committing to damage does not raise the ceiling.** Every deck's committed build deals what the expert deals a turn,
  and pays for the cards it took in place of Block and draw. A built deck has no card that grows, so taking damage
  cards adds a flat number that the starter's Jab and Rough Up nearly match (inferred from the paired rows above and
  the census below).

### The census, every line on Hard (measured; whole runs, dev[0..300); "damage a turn" is every hit you landed on an enemy in the turn, Block and overkill included, plus the Bleeding it left that ticked in the enemy turn after; "best turn" is each fight's largest)

| line | tier | fights | turns med / mean | HP lost | damage a turn med / P90 / max | best turn med / P90 / max | Grit as turns 3 / 6 start (fights with any, most) | Bleeding on enemies t3 / t6 | share of damage: Bleeding / Exposed | turn the largest enemy fell, med / mean |
|---|---|---|---|---|---|---|---|---|---|---|
| expert preset | normal | 1754 | 4 / 3.8 | 7.4 | 8/21/81 | 18/30/81 | 0.2 / 0.6 (11%, max 6) | 0.1 / 0.1 | 1%/7% | 3.0 / 2.7 |
| expert preset | elite | 340 | 4 / 5.1 | 8.4 | 16/29/63 | 27/39/63 | 0.4 / 0.5 (26%, max 5) | 0.3 / 0.4 | 3%/10% | 4.0 / 4.8 |
| expert preset | boss | 295 | 9 / 9.2 | 20.7 | 19/36/94 | 39/53/94 | 0.6 / 0.9 (38%, max 6) | 0.3 / 0.8 | 5%/16% | 9.0 / 9.1 |
| the owner's deck | normal | 1749 | 3 / 3.5 | 6.1 | 6/20/80 | 18/27/80 | 0.2 / 0.5 (14%, max 7) | 0.0 / 0.1 | 1%/7% | 3.0 / 2.7 |
| the owner's deck | elite | 347 | 4 / 5.0 | 8.7 | 15/29/62 | 28/40/62 | 0.4 / 0.5 (30%, max 7) | 0.1 / 0.2 | 2%/11% | 4.0 / 4.9 |
| the owner's deck | boss | 298 | 9 / 9.6 | 20.2 | 18/35/81 | 39/54/81 | 0.6 / 1.1 (50%, max 8) | 0.2 / 0.4 | 3%/16% | 9.0 / 9.5 |
| forced bruiser | normal | 1757 | 4 / 3.7 | 8.8 | 9/23/96 | 18/30/96 | 0.3 / 0.8 (20%, max 6) | 0.1 / 0.1 | 1%/7% | 3.0 / 2.7 |
| forced bruiser | elite | 336 | 4 / 4.7 | 11.1 | 17/29/59 | 28/40/59 | 0.5 / 1.1 (42%, max 7) | 0.2 / 0.3 | 3%/9% | 4.0 / 4.5 |
| forced bruiser | boss | 290 | 8 / 8.0 | 29.6 | 20/37/72 | 38/52/72 | 0.7 / 1.3 (58%, max 7) | 0.3 / 0.7 | 4%/15% | 8.0 / 8.1 |
| forced fixer | normal | 1766 | 4 / 3.7 | 8.0 | 6/20/46 | 18/24/46 | 0.3 / 0.6 (20%, max 6) | 0.1 / 0.2 | 2%/6% | 3.0 / 2.7 |
| forced fixer | elite | 325 | 4 / 5.6 | 10.9 | 15/25/42 | 25/32/42 | 0.5 / 0.8 (44%, max 7) | 0.3 / 0.4 | 4%/8% | 4.0 / 5.4 |
| forced fixer | boss | 289 | 10 / 9.7 | 26.0 | 17/33/67 | 35/47/67 | 0.6 / 1.3 (60%, max 7) | 0.3 / 1.1 | 7%/14% | 10.0 / 9.8 |
| forced scholar | normal | 1781 | 3 / 3.5 | 7.2 | 6/18/44 | 16/22/44 | 0.3 / 1.0 (20%, max 7) | 0.1 / 0.3 | 2%/7% | 3.0 / 2.7 |
| forced scholar | elite | 310 | 5 / 5.8 | 13.9 | 13/24/44 | 24/32/44 | 0.5 / 0.8 (46%, max 6) | 0.3 / 0.4 | 4%/9% | 4.0 / 5.7 |
| forced scholar | boss | 285 | 10 / 10.0 | 30.7 | 17/31/64 | 33/47/64 | 0.8 / 1.4 (63%, max 7) | 0.2 / 1.2 | 7%/13% | 10.0 / 10.4 |
| forced grifter | normal | 1720 | 3 / 3.6 | 8.4 | 7/20/81 | 18/27/81 | 0.3 / 0.6 (20%, max 7) | 0.1 / 0.1 | 1%/8% | 3.0 / 2.7 |
| forced grifter | elite | 368 | 4 / 5.4 | 13.0 | 16/27/79 | 27/37/79 | 0.5 / 0.7 (44%, max 5) | 0.2 / 0.4 | 4%/12% | 4.0 / 5.2 |
| forced grifter | boss | 277 | 8 / 8.3 | 29.9 | 18/35/72 | 36/49/72 | 0.7 / 1.4 (63%, max 6) | 0.3 / 1.0 | 6%/19% | 8.0 / 8.6 |
| forced legwork | normal | 1765 | 4 / 3.7 | 9.7 | 8/20/50 | 18/25/50 | 0.3 / 0.9 (20%, max 6) | 0.1 / 0.2 | 1%/9% | 3.0 / 2.9 |
| forced legwork | elite | 321 | 4 / 5.3 | 14.5 | 15/25/48 | 24/33/48 | 0.5 / 0.7 (44%, max 5) | 0.2 / 0.3 | 3%/11% | 4.0 / 5.1 |
| forced legwork | boss | 268 | 8 / 8.4 | 33.6 | 18/33/85 | 34/48/85 | 0.6 / 1.2 (60%, max 7) | 0.3 / 1.1 | 6%/18% | 9.0 / 9.0 |
| mid | normal | 1695 | 4 / 4.1 | 14.2 | 9/20/102 | 16/27/102 | 0.1 / 0.2 (9%, max 6) | 0.1 / 0.1 | 1%/4% | 3.0 / 3.1 |
| mid | elite | 303 | 6 / 7.0 | 24.3 | 12/26/59 | 26/39/59 | 0.2 / 0.4 (23%, max 5) | 0.2 / 0.2 | 3%/7% | 6.0 / 6.5 |
| mid | boss | 188 | 9 / 9.1 | 29.5 | 13/28/81 | 30/45/81 | 0.3 / 0.6 (32%, max 6) | 0.2 / 0.4 | 4%/11% | 11.0 / 11.3 |
| newcomer | normal | 1218 | 3 / 3.6 | 8.3 | 9/18/72 | 15/24/72 | 0.1 / 0.1 (7%, max 4) | 0.0 / 0.0 | 1%/5% | 3.0 / 3.0 |
| newcomer | elite | 568 | 6 / 6.3 | 32.3 | 12/23/84 | 22/35/84 | 0.1 / 0.2 (16%, max 5) | 0.1 / 0.2 | 2%/8% | 6.0 / 5.9 |
| newcomer | boss | 98 | 7 / 6.9 | 20.7 | 15/32/74 | 31/47/74 | 0.5 / 0.6 (36%, max 4) | 0.2 / 0.4 | 3%/13% | 10.0 / 10.0 |
| careless | normal | 1026 | 4 / 3.8 | 11.8 | 7/15/64 | 14/21/64 | 0.1 / 0.0 (5%, max 4) | 0.0 / 0.0 | 1%/3% | 3.0 / 3.3 |
| careless | elite | 410 | 6 / 6.4 | 38.9 | 10/21/64 | 20/32/64 | 0.1 / 0.2 (15%, max 4) | 0.1 / 0.2 | 2%/5% | 6.0 / 5.7 |
| careless | boss | 17 | 6 / 6.3 | 22.3 | 14/33/44 | 34/39/44 | 0.4 / 0.7 (41%, max 4) | 0.1 / 0.3 | 4%/11% | 9.0 / 9.7 |

- Fight-log lines, the expert preset (`out/tdc/lines.ts`): ordinary 1,754 fights, clean 25%, HP lost median 5, mean 7.4,
  P90 18, 11+ 24%, 4 turns (mean 3.76), one-turn 0.5%; elites 340 (Big Sal 298: 7.3 HP over 4.7 turns), 8.4 HP over
  5.1 turns, no death; the boss 20.7 HP over 9.25 turns at 53.4 HP going in, 20 deaths (Cage 9, Vault 7, Roofs 4). The
  owner's deck: ordinary clean 29%, mean 6.1, P90 15, 3 turns (mean 3.45); boss 20.2 over 9.6, 9 deaths. Mid: ordinary
  mean 14.2, elites 24.3, boss 29.5 at 34.0 HP in, 127 boss deaths. Each weaker preset pays clearly more (won 91.7,
  20.3, 8.3, 1.0%): on Hard the step from the expert to mid is a cliff, as tune-economy found on Regular at its cut
  economy.
- Grit is not a plan for any line: at the boss the expert reaches any Grit in 38% of fights and 3 or more in 22%; the
  forced bruiser, taking every Grit source offered, 58% and 30%, most 7. Bleeding is 1-6% of damage everywhere: it is
  applied in half of boss fights (8.2 stacks a fight there, worth 17.6 HP), in a tenth of ordinary ones. Exposed adds
  7% of ordinary damage, 10% at elites and 16% at the boss, where 6.1 stacks a fight are applied (`out/tdc/status.ts`).
- The ceiling is flat (inferred from the table): damage a turn at the boss is 17-20 median and 31-37 at P90 for every
  line, the best turn of a boss fight 33-39 median and 47-54 at P90, the largest single turn in 300 runs 64-94. Every
  committed build kills the Ragman (165 HP on Hard) on turn 8-10, as the expert does. The starter's numbers are below.

### What a card is worth, forced in and forced out (measured; the expert, Hard, dev[1000..1080), 80 runs an arm; `bin/card-arms.ts`, `out/tdc/card-arms.*`)

A card's value: the HP the act ends on (a death scoring 0) with the card always taken when offered, less with it never
taken, each arm paired with the base on the same seeds (`inOutValues`). The base won 75 of 80. 80 commons and
uncommons; the rares are not valued (21 of the 2,700 options in the owner's deck's first three rewards are rare).
Across cards the values spread with an SD of 1.7 HP, of which about 1.0 is each value's own noise (inferred from the
arms' intervals): one card's value is not to be read alone, a group's mean is.

- Best: Fire Escape +5.5, Index Cards +3.7, Bluff +3.0, Cross-Reference +2.8, Coffee Royale +2.7, Talk Him Down +2.4,
  Inside Man +2.1, Bar Brawl +1.9. Worst: Stakeout -5.8, Canvass -3.5, Peephole -3.1, Rotgut -2.8, Black Coffee -2.7,
  Train of Thought -2.6, Bourbon -2.5, Mean Drunk -2.5, Needle Beer -2.4.
- **On Hard in Act 1 a damage card is worth nothing to the expert.** The 25 damage cards (every Attack, Grit and
  Bleeding source valued) average **-0.66 ± 0.41 HP**; the 17 Block and draw cards **+1.31 ± 0.82**. Above zero are
  only Bar Brawl +1.9, Double Cross +0.7, Every Angle +0.7, Spit on Your Hands +0.6 and Theory +0.3; Haymaker -1.4,
  Cheap Shot -1.7 and Needle Beer -2.4, which the expert takes 100%, 88% and 63% of the time, cost it HP. This is the
  owner's deck's lesson in another form: draw and Block pay, damage does not, because damage has no way to grow.

### Luck: the runs split by their first three rewards (measured; Hard, dev[0..300); `sim:damage luck RUNS --arms card-arms.json`)

A run's luck score: for each of its first three card rewards (after the fights of days 1, 2 and 4) the best option's
in-and-out value (never below 0, skipping's), summed. The values come from other seeds (dev[1000..1080)) than the runs
split here, so no run's own outcome is in its score. Quartiles of 75 runs.

| line | Q1 (poorest) won / act damage / HP into the boss | Q2 | Q3 | Q4 (best) | Q4 - Q1: won, act damage |
|---|---|---|---|---|---|
| **the owner's deck** (the strongest line) | 92.0% [85.9, 98.1] / 76.1 / 53.1 | 96.0% / 68.2 / 54.9 | 97.3% / 62.1 / 57.6 | 100% / 55.0 / 58.1 | +8.0 [1.9, 14.1] points, -21.1 [-29.8, -12.5] HP |
| expert preset | 84.0% [75.7, 92.3] / 83.0 / 49.4 | 92.0% / 77.6 / 52.2 | 93.3% / 70.0 / 55.0 | 97.3% / 62.4 / 56.9 | +13.3 [4.3, 22.4], -20.5 [-29.0, -12.1] |
| forced bruiser | 64.0% / 102.0 | 68.0% / 97.0 | 72.0% / 87.9 | 82.7% / 83.4 | +18.7 [4.8, 32.5], -18.6 [-26.7, -10.5] |
| mid preset | 16.0% / 126.7 | 13.3% / 126.0 | 26.7% / 119.5 | 25.3% / 120.7 | +9.3 [-3.5, 22.2], -6.0 [-13.2, 1.2] |

- Checks (measured): with the card values shuffled among the cards (three shuffles) the owner's deck's quartiles differ
  by nothing (Q4 - Q1 act damage +4.5, -6.1, +0.9 HP, every interval across 0), so the gradient is the values' and not
  the split's. With values from the win change alone (80 runs at 94% leave few discordant seeds) there is no gradient:
  that value is noise at this size, which is why the HP the act ends on is the measure.
- Reading (inferred): the first three rewards explain a twelfth to a fifteenth of a run's act damage (r = -0.29 for
  the owner's deck, -0.26 for the expert). Luck is real and is not the gate: the strongest line's poorest quartile still
  survives Act 1 92% of the time, 8 points under its best, and the expert's 84%, 13 points under. A good first offer
  is a Block or draw card (Fire Escape, Index Cards, Cross-Reference, Coffee Royale), not a damage card. The floor
  stands high because Act 1 on Hard is easy for these lines today; once enemies grow and the bold cards land, the
  target below holds it.

### Fight only: how fast each build kills each elite and boss form, and whether it can pass a case by fighting (measured; `sim:damage fight`, builds left by the Hard runs above, from 70 HP on day 11 with the late-act flags and a boss form's own; every symbol step asks 99; the expert plays; `out/tdc/fights.sh`)

Turns to kill the case's largest enemy (median / mean), HP lost by then, and damage a turn and the best turn (median /
P90 / max). Big Sal 36 x1.1 = 39 HP, the Peacoat 48 x1.1 = 52, the Professor, the Ragman 150 x1.1 = 165 (Hard).

| builds | Big Sal | the Peacoat | the Professor | the Cage | the Vault | the Roofs | elite: damage a turn / best turn | boss: damage a turn / best turn | Grit t3 / t6 at the boss |
|---|---|---|---|---|---|---|---|---|---|
| the starter (12 shuffles; deaths of 12) | 10 / 10.4 (0 died) | 16 / 15.6 (7 died) | 23 / 21.5 (8 died) | 20 / 20.8 | 22 / 21.5 | never (12 died) | 10/18/27 / 18/24/27 | 10/18/27 / 18/24/27 | 0 / 0 |
| expert preset (40 builds) | 3 / 3.4 | 6 / 6.5 | 8 / 7.3 | 8 / 8.3 | 9 / 9.3 | 11 / 11.8 | 18/34/78 / 34/49/78 | 19/40/100 / 44/63/100 | 0.8 / 1.2 |
| the owner's deck (40) | 3 / 3.6 | 6 / 8.9 | 8 / 8.0 | 8 / 9.1 | 10 / 9.9 | 11 / 12.8 | 16/32/62 / 32/46/62 | 18/39/122 / 44/68/122 | 0.5 / 0.8 |
| forced bruiser (24) | 3 / 2.8 | 5 / 5.3 | 7 / 6.4 | 7 / 7.1 | 7 / 7.6 | 8 / 8.2 | 21/37/68 / 36/46/68 | 25/46/100 / 49/66/100 | 1.1 / 1.8 |
| forced legwork (24) | 3 / 3.1 | 8 / 7.7 | 8 / 7.8 | 8 / 9.0 | 9 / 8.8 | 10 / 9.8 | 18/32/61 / 32/51/61 | 20/40/70 / 44/58/70 | 1.4 / 2.2 |
| forced grifter (24) | 4 / 3.4 | 8 / 8.6 | 8 / 7.0 | 8 / 8.4 | 10 / 9.6 | 10 / 10.6 | 17/34/75 / 34/46/75 | 20/39/66 / 44/55/66 | 0.5 / 1.1 |
| forced fixer (24) | 4 / 4.6 | 8 / 8.8 | 8 / 9.3 | 10 / 10.5 | 10 / 10.5 | 13 / 14.6 | 16/28/63 / 30/41/63 | 16/35/81 / 39/55/81 | 0.8 / 1.6 |
| forced scholar (24) | 4 / 5.0 | 12 / 12.3 | 8 / 8.3 | 10 / 11.3 | 11 / 11.8 | 11 / 12.1 | 14/28/59 / 29/40/59 | 16/33/70 / 38/52/70 | 0.9 / 1.5 |

- Fighting alone, the forced bruiser's builds are the fastest (the Ragman on turn 7-8, best turn 49 median, P90 66,
  Grit 1.1 by turn 3): with no card spent, its Attacks and Grit do show. In whole runs the same builds lose 20 points
  of survival, because a played card is not spent and its damage cards crowd out Block and draw (inferred: the two
  tables above).
- The expert's builds kill the Ragman fighting alone on turn 8-11, as they do in its runs (9.25 turns): the kill, not
  the case, sets the boss's length. Its damage a turn at the boss is 19 median, 40 at P90; its best boss turn 44
  median, 63 at P90, 100 the most in 40 builds.
- The starter deck: 10 damage a turn, 18 at P90, never more than 27 in a turn; it kills Big Sal on turn 10, the
  Ragman on turn 20-22, and dies to the warned Ragman on the Roofs in all 12 shuffles.
- **Passing an ordinary case by fighting** (every Act 1 ordinary case, 16 builds each, 1 shuffle): the expert's leaving
  builds pass 246 of 304 (81%; 56 deaths) in a median 8 turns at 25.6 HP; the owner's deck 264 (87%) at 25.2 HP; the
  starter on day 3's people 61 of 76 (80%) at 25.7 HP over 10 turns. Hardest: the Shell Game (5 of 16), the wine cellar
  and the water tower (10 of 16). Against the 7.4 HP and 4 turns a cracked case costs the expert, **cracking is about
  three times cheaper than fighting through**, which is the owner's "much easier to finish the cases than it is to
  fight" (BRIEF 5.8), kept. In whole runs the expert passes 1% of ordinary fights.

## 2. The reference: Slay the Spire

Labels: [D] measured in the repo's research (gap-spire-run-data Table 2, spire-economy section 4, both from game
data or the game's code); [K] my knowledge of the game's cards and numbers, not measured here; [G] a guess from play
experience; [I] inferred from the others.

**Enemy HP by act** [D, spire-economy section 4, Ascension 0]:

| | Act 1 | Act 2 | Act 3 | Act 1 to 2 | Act 2 to 3 |
|---|---|---|---|---|---|
| normal encounter (easy / hard pool, mean) | 40 / 54 | 87 / 113 | 120 / 165 | x2.1 | x1.4 |
| elite (encounter) | 84-120, about 100 | 153-178, about 165 | 185-230, about 205 (Giant Head 500 aside) | x1.6 | x1.25 |
| boss | 140 / 240 / 250, about 210 | 282 / 300 / 420, about 335 | 456, 2x250, 2x300, about 500 | x1.6 | x1.5 |
| single hit | 6-14 | 12-20 | 15-30 | | |

Ascension's raise [K]: A7 to A9 give normal enemies, elites and bosses about 5-10% more HP (Jaw Worm 40-44 to 42-46,
Gremlin Nob 82-86 to 85-90, Hexaghost 250 to 264, The Champ 420 to 440, Time Eater 456 to 480); A2 to A4 raise their
damage by roughly 10-20%; A17 to A19 harden their move sets. So Ascension 20 sits within about a tenth of the base game
in HP, which is the owner's "look at how closely ... Max Ascension and Normal are" (BRIEF 5.11).

**Turns do not grow** [D, Table 2, A0]: normal 3 / 4 / 4 (means 3.3 / 4.7 / 4.4), elite 5 / 5 / 6, boss 9 / 9 / 8-9 in
Acts 1 / 2 / 3. With HP growing x1.6 to x2.1 an act and turns flat, **a committed deck's damage a turn grows about x1.6
to x2 from Act 1 to Act 2 and about x1.4 again to Act 3** [I]. Spire's damage a turn implied by HP over turns [I]: an Act
1 elite about 20 (100 / 5), the Act 1 boss about 23-28 (210-250 / 9); Act 2 elite about 33, boss about 37-47 (the Champ
420 / 9); Act 3 elite about 35-40, boss about 55 (500 / 9). Spend-or-play takes about 40% of this game's cards off the
board, which the bible already prices by sizing enemy HP at 0.7 of Spire's budget (3.3).

**What a committed Spire deck does** [K, G]:
- End of Act 1: a committed Ironclad has one or two Strength sources (Inflame +2/+3; Spot Weakness +3/+4 when the enemy
  attacks), a big hit (Heavy Blade 14 with Strength x3, x5 upgraded; Bludgeon 32 for 3; Carnage 20; Hemokinesis 15),
  Vulnerable from Bash (2 turns, 3 upgraded) or Uppercut, and multi-hits (Twin Strike 5x2, Pummel 2x4 with Strength on
  each, Sword Boomerang 3x3). Typical turn in an elite or boss fight 20-30; best turn 40-60 (Bludgeon on a Vulnerable
  boss 48; Heavy Blade with 3 Strength on a Vulnerable target 34) [G].
- Acts 2 and 3, the engines that make a turn grow: Demon Form (+2 Strength every turn, +3 upgraded: the play that
  makes every later turn stronger), Limit Break (double your Strength), Whirlwind (X hits to all, each with Strength),
  Heavy Blade at 10+ Strength (60-100 a hit), Corruption with Dead Branch or Feel No Pain. Silent: poison that stacks
  (Deadly Poison 5/7, Bouncing Flask 3x3, Noxious Fumes 2-3 a turn to all) multiplied by Catalyst (double, triple
  upgraded) and finished by Corpse Explosion (an enemy's max HP to all on death); Shivs with Accuracy (+4/+6 each) and
  Blade Dance; Glass Knife 8x2 shrinking by 2 a play. Defect: Focus (Defragment, Biased Cognition +4), Echo Form
  (doubles the first card each turn), Electrodynamics, Claw (+2 to every Claw each play). Typical turn in Act 2 boss
  fights 35-50, Act 3 50-80; a deck that goes off has turns of 150-500 in Act 3 [G].
- The shape that matters here: each class has **several multiplying systems** (Strength x hits x Vulnerable; poison x
  Catalyst; Focus x orbs x Echo), each with a **power that makes every later turn stronger and needs no narrow
  condition** (Demon Form, Noxious Fumes, Defragment), and at least one **multiplier of a whole turn** (Limit Break,
  Catalyst, Echo Form). That is what BRIEF 5.10 asks of each of the five decks [I].

**Scaled to this game** [I]. The bible's HP table (3.3) already keeps Spire's ratios: normal 18-50 / 49-108 / 67-119
(x2.2, x1.2), elite 60-84 / 105-126 / 130-161 (x1.6, x1.25), boss 100-170 / 200-290 / 315-420 (x1.8, x1.5); Hard adds 10%
to elites and bosses (economy `eliteBossHp` 11000). So by the table, Act 2 asks about x1.6 to x2 the damage a turn of Act
1 to keep Spire's flat turn counts, and Act 3 about x1.3 to x1.5 more; whether yard-acts' content keeps the table is to
be checked when those acts join (the owner: "the enemies here don't [grow], not really").

## 3. The gap

### Every cap and condition in a card's or relic's text or trigger (inferred from the text, `out/tdc/cards.txt`)

The texts are printed from the content by core's renderer (`out/tdc/cards.ts`). "Safety only" means the cap exists to
keep the card from being strong, which BRIEF 5.10 overrules; a cap that stays must name another job.

| card or relic | the cap or condition | what it guards | safety only? |
|---|---|---|---|
| Mean Drunk (bruiser, Habit) | gain 1 Grit per Drink played "if you have 3 or fewer Grit" (stops at 4) | ruling 13, bruiser.ts: drinks "fed [it] without end" | **yes**: drinks are already priced by the bill (misses, dead symbols) and refused at Drunk 10; the owner named this cap |
| Bad Temper (bruiser rare, Habit) | Grit when an enemy applies a status "if you have 4 or fewer Grit" (stops at 5) | ruling 13: an enemy that grabs every turn | **yes**: the player takes the grab and its damage each time; elites and bosses gain Grit too (constraint 17) |
| Lead Pipe (relic, uncommon) | Grit on a kill on your turn "if you have 3 or fewer Grit" (stops at 4) | ruling 13: rats that keep coming (drains, a boss's pickers that come again) | **yes** as written; the job it could claim (lingering to farm kills, which BRIEF 5.4 says must earn nothing) is real only if a farm is cheaper than the HP each turn costs: to be read by a stall probe once uncapped |
| the bible's standing constraint 22 (ruling 13) | "no card or relic ... grows you by the turn or by the kill without limit inside an encounter" | lingering earns nothing with no timer | **yes**: it is the rule all three caps cite; BRIEF 5.10 overrules it as a design rule, so its sentence should keep only true infinites (below) |
| Thermos (rare relic) | unused energy carries over "up to 3" | banking energy across turns of stalling | mostly: a bank is bounded by the cards a turn can draw and play; keep 3 only if a probe shows stall-banking |
| Prize Belt (rare relic) | +1 spend limit on a kill "if your spend limit is 2 or less" | a spend-limit loop | job: a cracking engine, not damage; a true loop with Double Shift and kills that refill, kept |
| plays a turn (economy, ruling 2026-12-03) | "You can play at most 30 cards in one turn" | a true infinite (Combination with a zero-cost draw loop) | **no**: the one cap with the job the maintainer names; it stays |
| Drunk cap 10 (owner, BRIEF 5.3) | "You refuse to drink any more once you've hit ten" | the owner's rule | no: binding |
| Hand of 10, spend limit at least 1 | rules 18, 23 | rules of the table | no |
| Knuckle Up, Dutch Courage (bruiser) | Exhaust: once a fight | a Grit gain per play | partly: Knuckle Up is Spire's Inflame in all but a Power's name, which is fair; Dutch Courage reads Drunk once |
| Telegraphed (bridge) | the second pair of hits "if your window holds 4 or more cards" | a legwork synergy | no; a narrow condition of the kind the owner named ("you have to have the right conditions") |
| Eyes Open (legwork) | energy "if your window holds 4 or more" (**5 or more upgraded**) | an energy engine | the upgrade tightens it: an upgrade that makes the card worse in a thin window is a text defect to look at |
| Case Board (legwork rare, Habit) | spend limit +1 "if your window holds 4 or more" | cracking | no (narrow) |
| Lateral Thinking (scholar) | energy "if the other cards in your hand show 4 or more different symbols" | an energy engine | no (narrow) |
| Cross-Check (bridge) | draw 2 "if your window shows 4 or more different symbols" | draw | no (narrow) |
| Twist the Knife (grifter) | Fill 1 "if the target has 4 or more Shaken" | cracking | no (narrow) |
| Rap Sheet (grifter relic) | energy "if Exposed, Shaken and Bleeding are each on at least one enemy" | an energy engine | no; three conditions at once, the narrowest in the game |
| Index Box (relic) | Both "if your hand shows all 5 symbols" | cracking | no (narrow) |
| Flashlight, Ashtray, Union Card (relics) | "window 3 or more", "3 or more Exhausted", "3 or more enemies" | energy, draw | no |
| Bellboy's Tip, Forged Warrant, Skeleton Key, Pawn Ticket (relics) | "if it is turn 1" | an opening | no: the relic's shape |
| Hip Flask, Breath Mints, Typewriter (relics) | the first Drink, "if you played no Drink card", "1 or fewer cards" | drinking and slow turns | no: the relic's shape |
| Throw Him Out, Brass Tacks, Back Alley Rules | "if this defeats the target", "an enemy defeated on your turn" | rewards the kill | no: the card's identity |
| Rotgut | +2 energy "if your Drunk is 3 or more" | the drink's payoff | no |
| Old Partner (rare Habit) | Fill 1 "if you have 1 or more energy" | cracking | no |
| Paired cards (Pick the Lock, Inside Man, Sleeve Card, Ace in the Hole, Marked Bill, Double Cross, Squeeze) | "Paired:" | the fixer's mechanic (rule 91) | no; Double Cross is a damage card behind it |
| Process of Elimination, Clear Your Head | "Exhaust up to 2 (3)" | a choice, not a limit | no |
| Elementary, Theory | 3 (4) for each different symbol: at most 5 | the five symbols | not a written cap but a ceiling of 15 (20): a dead end, below |
| Every Angle | 4 (5) for each different status on the target: at most 4 | the four statuses | the same: at most 20 (25) |
| Closing In | 4 (5) for each filled step | a case's 2-5 steps | the same: at most about 24 |
| Exhaust on Bluff, Everybody Freeze, Deduce, Leap of Logic, Crime Scene, Under the Table, Marked Bill, Snap Judgment, Double Shift, Black Coffee, Sacramental Wine, Bathtub Gin (base), Sneaky Pete, Off the Books (base), Clear Your Head | once a fight | a loop or a lock (Hesitate, Fill, energy) | no: each guards a real loop or a lock of every intent; none is a damage card |

Reading (inferred): three caps are safety only and the owner overruled them by name or by kind: **Mean Drunk's 4, Bad
Temper's 5, Lead Pipe's 4**, and the bible's constraint 22 that they cite. Thermos's 3 is near it. The one cap with a
job is the 30 plays a turn. The rest are conditions, and several are narrow in the way the owner complained of
(Rap Sheet's three statuses, Index Box's five symbols, Telegraphed's window, Eyes Open's upgrade that asks more).

### Each deck's route to a big turn and to scaling, today (inferred from the card texts and the census; "taken" is the expert's take rate when offered, Hard, `out/tdc/picks.ts`)

| deck | a big turn today | scaling today | what it lacks |
|---|---|---|---|
| Bruiser (boot) | drink energy (Bourbon, Rotgut, Bathtub Gin) into Flurry 3x3, Sucker Punch 3x2, Bar Brawl 4x2 to all, Combination 4 a card played; Haymaker 15, Throw Him Out 12 | Grit, the only multiplying system (x hits): Spit on Your Hands spent (+1, repeatable), Knuckle Up +2 (Exhaust), Mean Drunk (stops at 4), Bad Temper (stops at 5), Dutch Courage (Grit = Drunk, Exhaust), Brass Knuckles, Lead Pipe (stops at 4); Iron Jaw and Low Blow turn Grit into Block and Exposed | a Demon Form (Grit every turn, no condition); a multiplier of Grit (Limit Break); one hit that counts Grit several times (Heavy Blade); a big hit that grows. Grit reached at the boss: any in 38% of the expert's fights, 3+ in 22% |
| Grifter (lips) | Con Artist (3 per status applied: Mutual Friend is three applications) and Every Angle (4 + 4 a status, at most 20) | Bleeding (Mark 4, Cheap Shot 2, Mutual Friend 1; Switchblade +2 an application), decaying 1 a turn; Exposed (Get Under His Skin, Squeeze, Rumor Mill), a turn a stack; The Long Con (rare) keeps Exposed and Shaken | Bleeding that is a plan: no source that adds every turn (Noxious Fumes), no multiplier (Catalyst), no payoff (Corpse Explosion). Three Bleeding cards against Spire's ten poison cards and three relics. Bleeding is 1-6% of every line's damage |
| Legwork (lens) | Paper Trail (3 a window card, 2 energy), Telegraphed (4x2, 4x2 more with a window of 4), Dragnet 4 to all, Field Glasses 2 to all a scry | none inside a fight: the window is the only number, and it does not grow turn on turn | anything that grows; Dragnet, Stakeout and Case Board are never taken (0 of 45, 131 and 64 offers) |
| Fixer (key) | none of its own: Double Cross (bridge, 7 or 7x2 Paired); energy and draw (Under the Table, Marked Bill, Pick the Lock) for other decks' Attacks | none | an Attack card of its own; its spike would be an engine that pays in plays (Paired draw and energy into Combination or Snap Judgment) |
| Scholar (book) | Elementary (3 a different symbol in the window, at most 15), Theory (bridge, at most 15), Burned Bridges (4 + 3 a card Exhausted), Closing In (4 + 4 a filled step) | Burned Bridges with Exhaust, Closing In with the case: both bounded by the fight | a power; anything past five symbols |

**Damage dead ends** (a number with no way to grow but +1 a Grit on its one hit): Haymaker (15/20; taken 100% by the
expert), Throw Him Out (12/16), Brass Tacks (8/11), Needle Beer (7/10), Smoking Gun (8/12), Shoe Leather (5/7), Cheap
Shot's hit (5/7), the starter's Jab and Rough Up. **Capped by the game's own counts**: Elementary and Theory (five
symbols: 15/20), Every Angle (four statuses: 20/25), Closing In (a case's steps), Paper Trail and Telegraphed (the
window). The multi-hits (Flurry, Sucker Punch, Bar Brawl, Telegraphed, Double Cross, Combination) are the only cards that
grow with anything, and only with Grit, which no line reaches.

**What the expert preset does differently from the owner's deck** (measured, Hard, dev[0..300)): it never takes
Telegraphed (0 of 45 offers), Lucky Break (0 of 39), Iron Jaw (0 of 38) or Cross-Reference (3 of 114), seldom Lateral
Thinking (13%), Loose Thread (12%), Pick the Lock (22%), Combination (21%) or Grease Palm (21%), and takes Haymaker
(100%), Double Cross (98%), Rumor Mill (96%), Cheap Shot (88%), Throw Him Out (80%) and Mark (74%) instead: flat damage
and statuses over draw and Block that scales. It skips 247 of 2,364 offers (the owner's deck 229). Spit on Your Hands:
the expert holds it in 25% of its leaving decks and the owner's deck in 42%; both spend it more than they play it (the
expert 1.06 spends to 0.59 plays a run, 64%; the owner's 1.67 to 1.07, 61%). Upgrades: 3.6 a run (Rough Up, Gumshoe,
Haymaker, Case File first) against the owner's 4.0 (Jab, Rough Up, Gumshoe). Plays (a run): the owner's deck plays
Snoop 5.5 times to the expert's 1.8, Pick the Lock 2.7 to 0.6, Coffee Royale 3.2 to 2.6, Applejack 1.9 to 1.4, and
Haymaker 1.4 to the expert's 3.2; it spends its draw and Block cards (Index Cards 1.9, Cross-Reference 1.4, Sleeve Card 1.3)
where the expert spends Cheap Shot and Rotgut. Elites: both 1.1-1.2 a run, the one Hard
forces by day 10 (rule 132). Rest 0.98 against 0.80. **The expert's run policy undervalues draw and Block**: the owner's
deck, made by taking them, survives 4.7 [1.1, 8.2] points more on the same seeds while dealing the same damage. That is
the strategy-discovery gap BRIEF 5.11 names; the table needs a refit that can see it, or a player that searches decks.

### Exposed and Shaken as they stand, and five probes (measured; the expert, Hard, dev[0..300), each arm paired by seed with the base, `sim:damage ab`; core's probe knobs by `--tuning`; `out/tdc/ab-*.txt`)

Today (rules 74-76): Exposed x1.5, Shaken x0.75, each losing a stack at the end of its owner's side's turn, so 1 Exposed
put on an enemy in your turn helps that turn only. In the expert's fights Exposed is applied in 61% of ordinary
fights (2.2 stacks), 88% of elite and 98% of boss fights (6.1 stacks), and adds 7%, 10% and 16% of the damage (a third
of every attack hit that landed on an Exposed enemy). Shaken is applied in 50% / 66% / 92% (3.0 / 4.0 / 5.3 stacks).

| arm (B) | won B-A (points) | act damage B-A | boss: damage a turn B-A | boss: best turn B-A | boss: turn the Ragman fell B-A | boss: HP lost B-A | ordinary: damage a turn / HP lost B-A |
|---|---|---|---|---|---|---|---|
| Exposed lasts a turn longer (`exposedExtra=1`: each Exposed put on an enemy is a stack more; for one application this is also "until its owner's next turn ends") | +2.0 [-0.4, 4.4] | -2.4 [-3.8, -1.1] | +1.09 [0.82, 1.37] (+5%) | +1.8 [0.9, 2.6] | -0.49 [-0.63, -0.36] | -0.76 [-1.51, 0.00] | +0.19 / -0.29 |
| Exposed at 75% (`exposedBps=17500`; on you too) | +2.0 [-0.4, 4.4] | -1.7 [-3.3, -0.1] | +1.67 [1.31, 2.04] (+8%) | +4.3 [3.4, 5.3] | -0.64 [-0.81, -0.47] | -1.28 [-2.12, -0.45] | +0.41 / -0.08 |
| both | +3.3 [0.7, 5.9] | -4.8 [-6.7, -2.9] | +3.02 [2.66, 3.39] (+14%) | +6.9 [5.8, 8.1] | -1.25 [-1.43, -1.06] | -2.74 [-3.65, -1.82] | +0.65 / -0.35 |
| Shaken cuts 33% (`shakenBps=6700`; on you too) | +3.7 [1.0, 6.3] | -2.6 [-3.8, -1.4] | +0.19 [-0.07, 0.46] | +0.4 | -0.06 | -2.11 [-2.84, -1.38] | +0.03 / -0.12 |
| Shaken cuts 40% (`shakenBps=6000`) | +5.3 [2.2, 8.5] | -5.7 [-7.4, -4.0] | +0.29 | +0.8 | -0.04 | -3.56 [-4.43, -2.69] | -0.07 / -0.28 |
| Shaken lasts a turn longer (`shakenExtra=1`) | +3.3 [0.3, 6.4] | -2.3 [-3.9, -0.6] | -0.12 | +0.3 | +0.12 | -2.37 [-3.18, -1.56] | -0.23 / +0.09 |

- Reading (inferred): Exposed is a small part of damage today (16% at the boss at best), so making it last or hit
  harder moves damage a turn by 5-14%: worth doing for the owner's sentence, not a scaling system. A turn longer and
  75% together shorten the boss by a turn and add 7 to its best turn. Shaken is defence: at 40% the expert survives
  5.3 points more and loses 5.7 HP less over the act, nearly all of it at the boss, and deals the same. Either change
  makes Hard easier for the expert at today's numbers, so whichever lands, the enemies' numbers have to move with it.

### Bleeding as it stands (measured where marked; `out/tdc/status.ts`)

- Sources: Cheap Shot (5 and 2 Bleeding; 7 and 3), Mark (4; 6), Mutual Friend (1 with an Exposed and a Shaken; 2),
  Switchblade (2 damage an application). Rule 77: N stacks tick N, N-1, ... so a Mark is 10 HP over four enemy turns
  (Mark+ 21) if nothing adds; Block does not stop it [rules].
- In the expert's fights (measured): applied in 10% of ordinary fights (3.7 stacks there), 39% of elite and 51% of boss
  fights (8.2 stacks there, worth 17.6 HP); 1.1%, 2.9% and 4.8% of all damage dealt; on the board as turns 3 and 6
  start, 0.3 and 0.8 stacks summed over every enemy at the boss. The forced grifter, taking every Bleeding source
  offered: 55% of boss fights, 7.6 stacks, 5.5% of damage. Bleeding is never more than a twentieth of any line's damage.
- What it lacks (inferred): Spire's poison is the same rule (ticks then decays by 1) with ten cards and three relics
  behind it, a source that adds every turn (Noxious Fumes), a multiplier (Catalyst) and a payoff (Corpse Explosion).
  Bleeding has three cards that add a few stacks once each, so its stacks never outrun their decay.

### Growth inside a fight (measured; elite and boss fights of 8+ turns; `out/tdc/growth.ts`)

| line | damage a turn on turns 1-2 / 3-4 / 5-6 / 7-8 | turns 7-8 over 1-2 |
|---|---|---|
| expert, whole runs | 16.8 / 19.0 / 21.2 / 19.3 | 1.15 |
| the owner's deck, whole runs | 15.8 / 17.5 / 20.5 / 19.5 | 1.23 |
| forced bruiser, whole runs | 16.9 / 20.3 / 22.9 / 21.2 | 1.25 |
| expert's builds, fight only | 19.5 / 22.5 / 23.7 / 19.7 | 1.01 |
| the starter, fight only | 11.6 / 10.2 / 11.7 / 10.3 | 0.89 |

A built deck's eighth turn deals what its first did. With Demon Form+ a Spire deck's eighth turn carries 21 more
Strength than its first [K]. Nothing in this game makes a later turn of a fight larger than an earlier one beyond a
point or two of Grit (inferred from the table and the Grit line above): this is the owner's "nothing that feels like
it's going to absolutely pop off".

### How often the safety caps bind today (measured, Hard, dev[0..300))

Mean Drunk was played in 19 of the expert's 2,389 fights (Grit reached its stop of 4 in 9 of them), 104 of the forced
bruiser's (30); Bad Temper was played in 1 fight of 4,800. The caps bind in about half the fights their cards are played
in, and those cards are seldom drawn: the caps are the owner's complaint in kind, and taking them off alone moves
almost nothing (inferred), because the sources are few and flat.

### Is the low Grit a bot defect? (measured; disproved)

The turn search's leaf prices a stack of your Grit at a flat 2 HP-equivalents (eval.ts `playerStatus.grit`), whatever
the fight has left, which could undervalue Knuckle Up and Spit on Your Hands in a long fight. Probe: the expert at 4
and at 6, paired with the base on Hard dev[0..300): won +0.3 [-0.8, 1.5] and 0.0 [-0.9, 0.9] points; boss damage a turn
+0.13 [0.02, 0.24] and +0.19 [0.05, 0.32]; Grit at the boss by turn 3 0.6 at every price. The bot plays the Grit it
has; the game gives it little. No bot fix.

## 4. Targets for the build step (the maintainer's numbers, at the expert preset unless named; they move by measurement)

Each is measured with `pnpm sim:damage` on Hard first, the strongest line named beside the expert (today: the owner's
deck), and the starter's and the weaker presets' read after.

| what | today (measured, Hard) | target |
|---|---|---|
| a committed Act 1 build at the Act 1 boss, fight only: damage a turn, median / P90 | 19 / 40 (expert's builds); 25 / 46 (forced bruiser's) | 25 / 60 |
| the same: best turn of a boss fight, median / P90 / the best in 300 runs | 44 / 63 / 100; 49 / 66 / 100 | 60 / 100 / 150 or more |
| growth inside a fight: damage on turns 7-8 over turns 1-2, elite and boss fights of 8+ turns | 1.0-1.25 every line | 1.8 or more for a build that took its deck's power (Demon Form's shape); 1.3 for the expert's mixed build |
| turns to kill, committed build, fight only: the Peacoat (52 HP) / the Ragman (165 HP) | 5-6 / 8-11 (expert 6 / 8-11; forced bruiser 5 / 7-8) | 4 / 6-7: a built deck breaks the act a little |
| the expert preset in its own runs: the boss's length and cost | 9.25 turns, 20.7 HP, 20 deaths in 300 | 8-10 turns, 15-22 HP (the rulings' band holds for the typical build) |
| the leaving build at the start of Act 2 (the same build on Act 2's numbers) | not measurable until Acts 2-3 join; the STAND-IN bench below | damage a turn by mid-fight x1.6 Act 1's (P90 about 70-80, best turn 120-150), so an Act 2 elite (x1.6 HP) falls in 5 turns and the Act 2 boss (x1.7) in 9: Spire's flat turn counts |
| Grit: fights of the boss where a committed bruiser reaches 3+ / 6+ Grit | 30% / under 5% | 70% / 30% |
| Bleeding: share of a committed grifter's boss damage; stacks on the board as turn 6 starts | 5.5%; about 1 | 30%; 10 or more |
| a damage card's forced in-and-out value (the expert, Hard, Act 1; 25 Attacks and Grit and Bleeding sources) | -0.66 ± 0.41 HP (Block and draw +1.31 ± 0.82) | at least Block and draw's: a damage card is worth taking for the expert, and a deck's power is worth the most |
| Exposed: share of the expert's boss damage | 16% | 20-25%, from Exposed that outlasts its turn (the owner's sentence), not from more stacks |
| enemy HP growth per act (per enemy, not only more waves) | yard-hub 17a6f39b: ordinary every-wave HP x1.28 then x1.40, the largest ordinary enemy 32 / 30 / 38 (flat); elite x1.5 / x1.23; boss x1.54 / x1.36 | Spire's shape sized for the bold build: ordinary x2.0 / x1.4, elite x1.6 / x1.3, boss x1.7 / x1.5; Hard's 10% on elites and bosses kept |
| Hard, Act 1 survival: the strongest line / the expert preset | 96.3% / 91.7% | 92-96% / 88-93%, held while player power and enemy growth rise together |
| Regular, Act 1 survival | not measured here (Regular derives from Hard by a small step) | 3-5 points over Hard for each |
| three acts (once Acts 2-3 join): Hard / Regular wins, the strongest line | anchor: the shipped expert 1.7% / 8.3% (yard-hub, BRIEF 5.11's anchor) | 30-50% / 50-70% (a strong human loses close at the final boss on a second run) [guess] |
| three acts, the expert preset | 1.7% / 8.3% | 10-25% / 25-40% [guess] |
| the bottom quartile of first rewards (the strongest line, Hard): Act 1 survival | 92.0% [85.9, 98.1], 8.0 points under the top quartile (the expert 84.0%, 13.3 under) | 85% or more, and within 8 points of the top quartile, held as Act 1 gets harder |
| each weaker preset | mid 20.3%, newcomer 8.3%, careless 1.0% | pays clearly more, without the cliff: mid 60-75% of the expert's Act 1 survival [guess] |

How the sizes fit together (inferred): a committed build whose damage a turn grows 1.8x inside a fight and whose
deck-level spike pays 25-50% more than today's best turn kills Act 1's elites and boss a turn or two faster than the
typical build; enemy HP growing on Spire's shape then puts Act 2 and 3 back at Spire's turn counts for that build,
while a deck that never built (today's flat curve) falls behind by Act 2: x1.6 the HP at the same damage a turn is
x1.6 the turns, and the boss at 15 turns kills it. Exposed that lasts and a deeper Shaken make Hard easier by 2-5
points at today's numbers (measured above), so they land together with the enemy growth, not alone.
