# Slay the Spire's figures for the right player: top difficulty, winning runs

Research unit R1, 2026-12-07. DESIGN 5.2 banded the strongest player on Hard
with Slay the Spire's base-difficulty and first-run figures. This page gives
the same figures for the top difficulty (Ascension 20) and for winning runs,
with strong players' win rates, enemy growth by act, the damage a winning deck
deals, and the days off strong players take. The data file is
`yard/harness/reference/figures.json` on the trunk: every figure there has an
id, a value, a tag, a population and a source.

Tags: **read** (a source states it), **counted** (R1 counted it from run
data), **inferred** (R1's arithmetic on read or counted values, shown).

## Populations

| Id | Difficulty | Players | Sample | Years | Version | Source |
|---|---|---|---|---|---|---|
| `dump-a20-heart` | A20 | everyone who uploaded, runs that killed the Heart; hours on the account median 358 (p10 137, p90 882) | 9,189 runs: Ironclad 3,117, Silent 2,229, Defect 1,331, Watcher 2,512 | 2020-07-09 to 2020-08-07 | builds 2020-01-27 and 2020-07-30 | Mega Crit's run dump |
| `dump-a20-all` | A20 | everyone who uploaded, every run | 289,453 runs | same | same | same |
| `dump-a0-heart` | A0 | runs that killed the Heart; median 89 hours | 20,148 runs | same | same | same |
| `bl-a20-heart` | A20 | Baalorlord, a streamer, Heart kills; 1,157 to 3,994 hours on the account | 1,423 runs: Ironclad 424, Silent 335, Defect 344, Watcher 320 | 2020-12-16 to 2026-02-27 | builds 2022-12-18 (795), 2020-12-22 (286), 2022-03-07 (224), 2022-10-04 (81), 2022-02-27 (16), 2022-12-01 (15), 2020-12-13 (6); 233 of the files list their mods (BaseMod, information mods and RNG Fix), the rest list none | his public run log |
| `bl-a20-all` | A20 | Baalorlord, every run | 2,400 runs | 2020-12-16 to 2026-03-04 | builds of those years | same |
| `spirebench-experts` | A20, Ironclad | four streamers; Baalorlord's runs are his complete log, the other three shared blocks the players chose (SpireBench Table 9) | 834 runs | 2020-04 to 2026-02 | not stated | SpireBench Table 1 |
| `fa-2020` | A20 with the Heart | TerrenceM and Lifecoach, last 50 runs per character | 50 a character | to June 2020 | 2020 builds | Forgotten Arbiter |

Strong players at the top difficulty: `bl-a20-heart`, `bl-a20-all`,
`spirebench-experts` and `fa-2020`. The `dump` populations are everyone who
played; their figures are for comparison and never a band for the strongest
player, and `dump-a0-heart` is also the base difficulty. The data file
carries this as `band_use` on each population and on each figure from the dump.

The dump is the Internet Archive item `slay-the-data.-7z`; R1 decoded 4,709,248
runs from one contiguous range (method in `reference-parity.md`). Baalorlord's
log is `https://baalorlord.tv/profile/0/runs`; each run's file is at
`/runs/<id>/raw`. R1 read all 1,432 won runs' files. It dropped 5 that carry
a mod beyond BaseMod, the information mods and RNG Fix, 2 seeded runs, and 2
that end on floors 54 and 56. The other 1,423 end on floor 57: a run his list
marks "victory" killed the Heart.

Act 1 is floors 1 to 17, Act 2 18 to 34, Act 3 35 to 52 at A20 (bosses on 50
and 51), Act 4 53 to 57. A fight's type is its room's mark in
`path_per_floor`. HP lost is the fight's `damage` (HP lost after Block, overkill
included, healing not netted) over max HP. 34% of `dump-a20-heart` runs took
Neow's Lament, which sets the first three fights' enemies to 1 HP; those three
fights are left out (91% of them end in one turn).

## 1. Win rates of strong players at A20

| Who | Ironclad | Silent | Defect | Watcher | Runs | Tag, population |
|---|---|---|---|---|---|---|
| Baalorlord, every run on his site | 62.9% (425 of 676) | 53.7% (337 of 627) | 52.5% (347 of 661) | 74.1% (323 of 436) | 2,400, 59.7% overall | counted, `bl-a20-all` |
| Baalorlord in SpireBench | 63% | | | | 687 | read, `spirebench-experts` |
| panacea108 | 65% | | | | 51 | read, same |
| vmService | 58% | | | | 50 | read, same |
| cheg0 | 46% | | | | 46 | read, same |
| TerrenceM, last 50 per character | 52% | 40% | 46% | 72% | 200 | read, `fa-2020` |
| Lifecoach, last 50 | | | | 94% | 50 | read, `fa-2020` |
| Everyone at A20, Heart kills | 2.9% | 2.8% | 2.0% | 7.0% | 289,453, 3.2% overall | counted, `dump-a20-all` |
| Everyone at A20, any win | 4.7% | 4.0% | 3.2% | 9.2% | same, 4.7% overall | counted, same |

- Win rates count every started run. 30% of A20 runs in the dump were
  abandoned (they ended without a victory and with HP above 0, most of them
  mid-fight); over the other runs the Heart rate is 4.6% [counted].
- Baalorlord's rate by year [counted]: 2021 63.7% (331 runs), 2022 60.2%
  (668), 2023 51.0% (469), 2024 60.9% (440), 2025 62.5% (392). His longest
  streak is 23 runs; the last 50 runs won 32.
- Forgotten Arbiter's estimates of optimal play (at least 75% Ironclad, 60%
  Silent, 65% Defect, 96% Watcher, and about 83/73/75/97% for runs without the Heart)
  are his judgement, not measurements [read].
- SpireBench's expert table also gives Baalorlord's Ironclad clear rates by
  act: 89%, 77%, 70% and 63% for the Heart [read].
- Hours played barely separate the dump population at A20 [counted]: the
  Heart rate is 3.0% under 200 hours, 3.5% at 500 to 1,000 and 5.0% at 1,000
  to 2,000 (12,460 runs). Hours on an account are not skill.

## 2. Ordinary fights by act, winning runs at A20

The figures DESIGN 5.2 needs: turns, the share of fights with no damage taken,
and the 90th percentile of cost, by act and fight type [counted]. The base
(`dump-a0-heart`) follows for comparison.

| Act | Fight | Population | Fights | Turns, median (mean) | p90 turns | No damage | HP lost, median | HP lost, p90 | HP entering, median |
|---|---|---|---|---|---|---|---|---|---|
| 1 | normal | `dump-a20-heart` | 38,281 | 3 (3.4) | 5 | 38% | 2.8% | 16% | 71% |
| 1 | normal | `bl-a20-heart` | 7,706 | 3 (3.4) | 5 | 39% | 2.7% | 15% | 74% |
| 1 | normal | `dump-a0-heart` | 101,992 | 3 (3.5) | 5 | 42% | 1.4% | 12% | 79% |
| 1 | elite | `dump-a20-heart` | 18,602 | 5 (5.2) | 8 | 20% | 15.2% | 44% | 66% |
| 1 | elite | `bl-a20-heart` | 3,585 | 5 (5.0) | 8 | 23% | 10.7% | 35% | 65% |
| 1 | elite | `dump-a0-heart` | 31,968 | 5 (6.0) | 10 | 10% | 20.0% | 45% | 78% |
| 1 | boss | `dump-a20-heart` | 9,159 | 8 (8.5) | 13 | 20% | 18.3% | 50% | 50% |
| 1 | boss | `bl-a20-heart` | 1,423 | 8 (8.2) | 12 | 21% | 15.2% | 41% | 51% |
| 1 | boss | `dump-a0-heart` | 20,136 | 9 (9.2) | 14 | 12% | 25.0% | 56% | 64% |
| 2 | normal | `dump-a20-heart` | 42,943 | 4 (4.1) | 6 | 41% | 4.2% | 26% | 77% |
| 2 | normal | `bl-a20-heart` | 7,175 | 4 (4.1) | 6 | 43% | 2.8% | 23% | 80% |
| 2 | normal | `dump-a0-heart` | 105,814 | 4 (4.5) | 7 | 32% | 6.0% | 25% | 89% |
| 2 | elite | `dump-a20-heart` | 21,085 | 4 (4.4) | 7 | 29% | 10.3% | 42% | 68% |
| 2 | elite | `bl-a20-heart` | 3,457 | 4 (4.2) | 6 | 32% | 7.8% | 35% | 74% |
| 2 | elite | `dump-a0-heart` | 31,564 | 5 (5.1) | 7 | 18% | 16.0% | 45% | 79% |
| 2 | boss | `dump-a20-heart` | 9,160 | 7 (7.8) | 12 | 29% | 13.3% | 56% | 66% |
| 2 | boss | `bl-a20-heart` | 1,423 | 7 (7.8) | 12 | 27% | 11.7% | 49% | 71% |
| 2 | boss | `dump-a0-heart` | 20,138 | 8 (8.4) | 12 | 16% | 23.8% | 65% | 76% |
| 3 | normal | `dump-a20-heart` | 43,442 | 4 (4.0) | 6 | 53% | 0.0% | 22% | 88% |
| 3 | normal | `bl-a20-heart` | 7,256 | 4 (4.4) | 7 | 57% | 0.0% | 19% | 91% |
| 3 | normal | `dump-a0-heart` | 105,905 | 4 (4.2) | 6 | 41% | 3.5% | 25% | 97% |
| 3 | elite | `dump-a20-heart` | 23,602 | 5 (5.0) | 8 | 50% | 1.1% | 34% | 87% |
| 3 | elite | `bl-a20-heart` | 3,845 | 5 (4.9) | 7 | 53% | 0.0% | 25% | 90% |
| 3 | elite | `dump-a0-heart` | 30,544 | 5 (5.6) | 9 | 35% | 7.3% | 43% | 89% |
| 3 | boss | `dump-a20-heart` | 18,334 | 7 (8.0) | 14 | 27% | 14.6% | 58% | 86% |
| 3 | boss | `bl-a20-heart` | 2,846 | 8 (9.2) | 15 | 25% | 14.0% | 49% | 89% |
| 3 | boss | `dump-a0-heart` | 20,138 | 8 (8.6) | 13 | 12% | 32.1% | 80% | 93% |
| 4 | Shield and Spear | `dump-a20-heart` | 9,173 | 5 (5.0) | 9 | 34% | 9.4% | 58% | 100% |
| 4 | Shield and Spear | `bl-a20-heart` | 1,423 | 5 (5.2) | 8 | 35% | 7.1% | 46% | 100% |
| 4 | Shield and Spear | `dump-a0-heart` | 20,136 | 5 (5.2) | 8 | 21% | 17.7% | 56% | 100% |
| 4 | the Heart | `dump-a20-heart` | 9,161 | 8 (8.2) | 12 | 7% | 45.7% | 97% | 91% |
| 4 | the Heart | `bl-a20-heart` | 1,423 | 8 (8.4) | 11 | 7% | 35.8% | 88% | 96% |
| 4 | the Heart | `dump-a0-heart` | 20,136 | 8 (8.2) | 12 | 3% | 64.1% | 118% | 89% |

Against the figures DESIGN 5.2 used (A0 and first runs, from
`gap-spire-run-data-act-and-fight-loss.md`):

| Figure | DESIGN 5.2 (base, first runs) | `dump-a20-heart` | `bl-a20-heart` |
|---|---|---|---|
| Normal fights with no damage, Acts 1/2/3 | 15 to 40% | 38 / 41 / 53% | 39 / 43 / 57% |
| 90th percentile of HP lost, normal fights | at least 12% | 16 / 26 / 22% | 15 / 23 / 19% |
| Median turns, normal fights | 3, then 4 to 5 | 3 / 4 / 4 | 3 / 4 / 4 |
| Elite fights with no damage | | 20 / 29 / 50% | 23 / 32 / 53% |
| Boss fights with no damage | | 20 / 29 / 27% | 21 / 27 / 25% |

The right player takes no damage in more of its ordinary fights than a
newcomer does, and its worst fights still cost a sixth to a quarter of its
HP. Both ends of the spread exist in every act.

## 3. Pace in runs that did not go off

DESIGN 5.2 reads pace on runs that did not go off. Proxy for going off [counted]:
the run won an Act 2 to 4 elite or boss fight, the Heart excepted, in two turns
or fewer (`reference-spikes.md` section 1).

| Population | Runs | Act | Normal fights, median turns (mean) | One-turn |
|---|---|---|---|---|
| `dump-a20-heart`, did not go off | 5,464 | 1 | 3 (3.6) | 3% |
| `dump-a20-heart`, did not go off | 5,464 | 2 | 4 (4.6) | 2% |
| `dump-a20-heart`, did not go off | 5,464 | 3 | 4 (4.6) | 2% |
| `dump-a20-heart`, went off | 3,725 | 1 | 3 (3.2) | 7% |
| `dump-a20-heart`, went off | 3,725 | 2 | 3 (3.4) | 9% |
| `dump-a20-heart`, went off | 3,725 | 3 | 3 (3.2) | 15% |
| `bl-a20-heart`, did not go off | 844 | 1 | 3 (3.5) | 3% |
| `bl-a20-heart`, did not go off | 844 | 2 | 4 (4.5) | 2% |
| `bl-a20-heart`, did not go off | 844 | 3 | 5 (4.8) | 2% |
| `bl-a20-heart`, went off | 579 | 1 | 3 (3.3) | 4% |
| `bl-a20-heart`, went off | 579 | 2 | 3 (3.6) | 8% |
| `bl-a20-heart`, went off | 579 | 3 | 3 (3.7) | 11% |

## 4. The HP budget per act, and fights per act

[counted] HP lost in all of an act's fights, as a share of max HP at the end
of the act, and the mean number of fights of each kind.

| Population | Act | HP lost in the act, median (p90) | Normal | Elite | Event fights | Boss |
|---|---|---|---|---|---|---|
| `dump-a20-heart` | 1 | 80% (145%) | 4.90 | 2.30 | 0.12 | 1 |
| `dump-a20-heart` | 2 | 93% (196%) | 4.67 | 2.29 | 0.29 | 1 |
| `dump-a20-heart` | 3 | 89% (217%) | 4.73 | 2.57 | 0.56 | 2 |
| `dump-a20-heart` | 4 | 65% (135%) | 0.00 | 1.00 | 0.00 | 1 |
| `bl-a20-heart` | 1 | 78% (143%) | 5.60 | 2.60 | 0.09 | 1 |
| `bl-a20-heart` | 2 | 81% (172%) | 5.04 | 2.43 | 0.21 | 1 |
| `bl-a20-heart` | 3 | 76% (183%) | 5.10 | 2.70 | 0.46 | 2 |
| `bl-a20-heart` | 4 | 53% (110%) | 0.00 | 1.00 | 0.00 | 1 |
| `dump-a0-heart` | 1 | 83% (142%) | 5.56 | 1.71 | 0.14 | 1 |
| `dump-a0-heart` | 2 | 104% (197%) | 5.25 | 1.57 | 0.31 | 1 |
| `dump-a0-heart` | 3 | 103% (209%) | 5.26 | 1.52 | 0.61 | 1 |
| `dump-a0-heart` | 4 | 87% (154%) | 0.00 | 1.00 | 0.00 | 1 |

A20 Heart winners fight more elites than A0 Heart winners do (2.3 to 2.7 an
act against 1.5 to 1.7) and lose less HP per act. The expert fights the most
elites in Act 1 (2.60). SpireBench counts the same for its four experts: 2.61
elites before the Act 1 boss against 1.95 for the population, in A20 Ironclad
runs that reached it, won or lost [read].

## 5. Enemy growth by act, and the damage a winning deck deals

**Enemy HP and the biggest hit, by act, at A20** [inferred; method in
`reference-parity.md` section 2]:

| Fight | Act 1 HP | Act 2 HP | Act 3 HP | Act 1 to 2 | Act 2 to 3 | Peak hit, Acts 1/2/3 |
|---|---|---|---|---|---|---|
| normal | 49 | 100 | 153 | x2.03 | x1.54 | 15 / 26 / 42 |
| elite | 109 | 172 | 320 | x1.58 | x1.86 | 22 / 32 / 56 |
| boss | 223 | 420 | 584 each, two of them | x1.89 | x1.39 | 39 / 40 / 55 |
| Act 4 | Shield and Spear 305; the Heart 800 | | | | | 78; 45 |

**The damage a winning deck deals** [inferred]: the main enemy's A20 HP over
the median turns of the fight. Minions, splits, heals and Block are not
counted, so these are floors.

| Fight | Act | HP at A20 | `dump-a20-heart`: turns, median (mean) | HP a turn | `bl-a20-heart`: turns, median (mean) | HP a turn |
|---|---|---|---|---|---|---|
| The Guardian | 1 boss | 250 | 10 (10.2) | 25 | 10 (10.3) | 25 |
| Hexaghost | 1 boss | 264 | 8 (8.0) | 33 | 7 (7.5) | 38 |
| Slime Boss | 1 boss | 150 | 7 (7.2) | 21 | 6 (6.7) | 25 |
| Champ | 2 boss | 440 | 8 (8.9) | 55 | 9 (9.3) | 49 |
| Automaton | 2 boss | 320 | 7 (7.5) | 46 | 7 (7.3) | 46 |
| Collector | 2 boss | 300 | 7 (6.9) | 43 | 6 (6.8) | 50 |
| Awakened One | 3 boss | 640 | 8 (9.3) | 80 | 10 (11.3) | 64 |
| Time Eater | 3 boss | 480 | 7 (8.3) | 69 | 8 (9.0) | 60 |
| Donu and Deca | 3 boss | 530 | 6 (6.5) | 88 | 7 (7.2) | 76 |
| The Heart | 4 boss | 800 | 8 (8.2) | 100 | 8 (8.4) | 100 |
| Gremlin Nob | 1 elite | 87.5 | 3 (3.3) | 29 | 3 (3.1) | 29 |
| Lagavulin | 1 elite | 113.5 | 6 (5.7) | 19 | 6 (5.7) | 19 |
| 3 Sentries | 1 elite | 126 | 6 (6.5) | 21 | 6 (6.1) | 21 |
| Gremlin Leader | 2 elite | 150 | 5 (4.8) | 30 | 4 (4.6) | 38 |
| Slavers | 2 elite | 160.5 | 4 (4.1) | 40 | 4 (4.0) | 40 |
| Book of Stabbing | 2 elite | 170 | 4 (4.3) | 42 | 4 (4.1) | 42 |
| Giant Head | 3 elite | 520 | 5 (5.4) | 104 | 5 (5.3) | 104 |
| Nemesis | 3 elite | 200 | 5 (5.3) | 40 | 5 (5.0) | 40 |
| Reptomancer | 3 elite | 195 | 4 (4.2) | 49 | 4 (4.3) | 49 |
| Shield and Spear | 4 elite | 305 | 5 (5.0) | 61 | 5 (5.2) | 61 |

The Awakened One's HP is both phases (320 each). Gremlin Leader's and Reptomancer's are the leader's alone: the minions flee or die when the leader dies.

A deck that beats the Heart deals 100 HP a turn to it. It dealt 21 to 33 to the
Act 1 bosses. Per turn, the built deck grows 3.0 to 4.7 times across a run
(4.0 against the middle Act 1 boss, the Guardian).

## 6. Days off: smith against rest

[counted] Each rest-site visit by act; "HP before" is the HP entering the rest
site's floor. Rest heals 30% of max HP; Smith upgrades a card; Recall takes the
ruby key (needed for the Heart); Lift, Toke and Dig need relics.

| Population | Act | Visits | Smith | Rest | Other | Rests a run | Smiths a run | HP before Rest, median | HP before Smith, median | Rests of Rest-or-Smith, entered at 70%+ HP | at 50-70% | under 50% |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `dump-a20-heart` | 1 | 26,923 | 83% | 12% | Recall 3%, Lift 1% | 0.35 | 2.43 | 24% | 61% | 0% | 4% | 28% |
| `dump-a20-heart` | 2 | 26,337 | 68% | 21% | Recall 5%, Dig 2%, Purge 2%, Lift 2% | 0.60 | 1.96 | 32% | 65% | 4% | 14% | 47% |
| `dump-a20-heart` | 3 | 23,527 | 46% | 15% | Recall 30%, Dig 4%, Purge 3%, Lift 2% | 0.37 | 1.18 | 63% | 86% | 15% | 30% | 59% |
| `dump-a20-heart` | 4 | 9,029 | 65% | 21% | Dig 7%, Purge 5%, Lift 3% | 0.21 | 0.64 | 89% | 93% | 25% | n/a | n/a |
| `bl-a20-heart` | 1 | 4,221 | 89% | 9% | under 1% | 0.28 | 2.64 | 25% | 60% | 0% | 2% | 22% |
| `bl-a20-heart` | 2 | 4,169 | 75% | 17% | Recall 3%, Purge 2%, Lift 2%, Dig 1% | 0.49 | 2.21 | 38% | 70% | 3% | 12% | 47% |
| `bl-a20-heart` | 3 | 3,567 | 46% | 10% | Recall 36%, Purge 3%, Lift 2%, Dig 2% | 0.26 | 1.16 | 70% | 89% | 12% | 20% | 67% |
| `bl-a20-heart` | 4 | 1,403 | 64% | 27% | Dig 4%, Purge 3%, Lift 2% | 0.26 | 0.63 | 88% | 95% | 30% | n/a | n/a |
| `dump-a0-heart` | 1 | 56,337 | 69% | 19% | Recall 10%, Dig 1% | 0.53 | 1.92 | 38% | 71% | 3% | 18% | 50% |
| `dump-a0-heart` | 2 | 57,553 | 63% | 25% | Recall 8%, Dig 2%, Lift 2% | 0.71 | 1.79 | 42% | 76% | 6% | 28% | 64% |
| `dump-a0-heart` | 3 | 56,410 | 52% | 21% | Recall 18%, Dig 4%, Lift 2%, Purge 2% | 0.60 | 1.46 | 57% | 89% | 14% | 44% | 75% |
| `dump-a0-heart` | 4 | 20,005 | 77% | 11% | Dig 7%, Purge 3%, Lift 3% | 0.11 | 0.77 | 100% | 100% | 12% | 84% | 62% |

- Winners smith. At Act 1 sites entered at 70% HP or more, 0 to 1% of the
  Rest-or-Smith choices are rests; under 50% HP, about a quarter. These shares
  leave out Recall, Lift, Dig and Toke.
- Rests come later in the run at higher HP: in Act 3 the median rest is taken
  at 63% (`dump-a20-heart`) and 70% (`bl-a20-heart`) of max HP, before the double boss.
- A0 Heart winners rest more in Acts 1 to 3 (19, 25 and 21% of visits,
  against 12, 21 and 15%). In Act 4 they rest less (11% against 21%): they
  reach its rest site at full HP, since the heal after the Act 3 boss is 100%
  at A0 and 75% at A20.
- SpireBench reports the same for its four experts (A20 Ironclad, won and lost
  runs): 15% of all visits are rests, 9% on floors 1 to 15, and none at 70% HP
  or more [read].

## 7. Limits

- The dump is one month of 2020 on two builds. The expert's runs span later
  builds, up to the last (2022-12-18). Turns and no-damage shares of the two
  populations agree within a few points. The expert loses less HP in elite,
  boss and Heart fights: the Heart costs him a median 36% of max HP against
  46%, and his 90th percentiles there run 7 to 12 points lower.
- Winning runs at A20 by the population are the 3% of runs that went well. The
  expert's wins are 60% of his runs. Both are winning runs; the expert's are
  the less selected.
- `damage` is gross HP lost. In-fight healing (Reaper, Feed, Bite) makes a
  fight look costlier than it was.
- One expert carries `bl-a20-heart`. SpireBench's other three experts and
  `fa-2020` give only win rates.
- The proxy for going off (section 3) counts targeted kills that end a fight
  early (Gremlin Leader, Reptomancer).

## How to check

1. Win rates: count `victory` with `floor_reached` 57 over all runs at
   `ascension_level` 20 in the dump range, with the filters in
   `reference-parity.md`; Baalorlord's from the class names ("victory run",
   "loss run") of the 49 list pages.
2. Fight tables: group `damage_taken` entries by act (from `floor`) and room
   mark (`path_per_floor[floor - 1]`); drop the first three fights of runs
   whose `neow_bonus` is `THREE_ENEMY_KILL`.
3. Days off: `campfire_choices` keys by act; HP before from
   `current_hp_per_floor[floor - 2]` over `max_hp_per_floor[floor - 2]`.
4. Throughput: A20 HP from sts_lightspeed `MonsterIds.h` (and the wiki for the
   Heart and the Awakened One) over the counted median turns.
