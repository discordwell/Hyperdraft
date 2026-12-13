# Her Mark 5, Act 2 on Hard: working notes

Appended as the step goes. The read is `her-mark-5-read.md`; the changes table `her-mark-5-changes.tsv`. Scratch tools
and every arm's rows: `yard-hm-scratch/tune/` (the read's `measure.ts`, `fightprobe.ts`, `pair.py`, `fpair.py`), this
step's arms under `out/a2-*`.

## Method

- The reference: the sim's expert as shipped since cd993a0f0 (T2 with `policy/run-policy.json`, `restLow` 120: it rests
  when hurt). Hard, dev seeds. Whole runs read to Act 3's start (`STOP_ACT=3`): Act 2's numbers do not need Act 3, and
  Act 3 is another step's (its stall makes it the slow third).
- Arms pair by seed against the baseline (`pair.py`), fight probes pair by board (`fightprobe.ts`, `fpair.py`); 95%
  intervals, normal, paired.
- Tools added for this step (scratch): `a2measure.ts` (the read's `measure.ts`, keeping the run log when stopped at
  `STOP_ACT`, and booking each fight's HP at its `encounterEnded` event, before the case's heal: the read's rows book
  `hpAfter`, which in a run without Head Start already holds the case's 3), `a2queue.py`, `a2sum.py` (Act 2 by case,
  Hale by arrival HP, the HP budget to Hale), `a2q.py` (the questions), `a2turns.ts` + `a2hale.py` (a fight turn by
  turn and the run's days off), `a2boss.ts` + `a2judge.ts` (content.boss-threatens's own `bossJob` and `judgeBoss`, the
  line from targets.ts, on this step's boards).

## The baseline on Hard (measured; 22:17 to 22:51; load 12 to 51, 3 workers)

The reference, Hard, dev[0..200), read to Act 3's start (`out/a2-base`, run logs kept).

- Act 2 reached 191, survived 133: **69.6% [62.8, 75.7]** (the bible's Act 2 band 57%). Deaths 58: **Hale 46 (79%)**,
  Coyle's Furnace 5, Down Number Nine 3, Crates Off the Molly B. 2, the Last Rally 1, Rosa 1.
- By tier (HP lost is hpStart - HP at the fight's end, before the case's heal; the bible's newcomer bands in brackets):
  ordinary 997 fights, deaths 0.7% [0.3, 1.4] (2.4%), lost median 3 (7 to 10.5), P90 22, clean 36%, 4 turns (4 to 5);
  elite 351, deaths 1.4% [0.6, 3.3] (10%), median 7 (14 to 21), 5 turns (5 to 6); boss 179, **deaths 25.7% [19.9,
  32.6]** (19%), median 20 (28 to 35), 7 turns (9 to 10).
- **Hale**: 179 arrivals at a mean 39.4 HP (median 39), 52 (29%) under 30. Killed by arrival: under 20, 26 of 30
  (87%); 20 to 29, 12 of 22 (55%); 30 to 39, 8 of 43 (19%); 40 or more, 0 of 84. Won fights 8.0 turns, 20.4 HP.
- **Hale's fight is its enemy turn 2** (84 logged fights, `a2hale.py`): HP lost on enemy turn 1, 2, 3, 4, 5: 0.9,
  **14.4**, 0.6, 1.5, 1.7, then under 1 a turn. 13 of 23 kills on turn 2, 9 on turns 4 and 5. Turn 2 on Hard shows
  Gavel 17, two Shoves of 7 (both Divers shove on even turns), the Deep Shift's Dig 10 (its wave comes on turn 2 on
  Hard), Rising 5: 46. After it the deck is set up and nothing much reaches it.
- **The HP budget to Hale** (179 runs reaching him): Act 2 starts at 66.7, Hale is met at 39.4 (-27.4). Fights cost
  52.5 a run: Down Number Nine 15.6 (30%), Coyle's Furnace 10.3 (20%), the Last Rally 7.0 (13%), Section Four 2.3:
  **the four fights a player cannot refuse take 35.2 of the 52.5 (67%)**; chosen fights 17.3 (Molly B. 4.8 in the 111
  runs that met it 7.7, Pour Night 4.3, Benny 2.1, the Steward 2.0, the rest under 1.5 each). Heals and rests give back
  25.2 (the case's 3, a Rest 0.49 a run, Nell's 5).
- **Head Start** (the Float, no heal after a case) held as Act 2 starts in 39 of 179 Hale arrivals: they meet Hale at
  31.5 HP against 41.5 and he kills **17 of 39 (44%) against 29 of 140 (21%)**. The read's open defect 2 (the policy
  books Head Start's cost at nothing).
- **The Last Rally then Hale:** HP into the rally about 40 to 47 in every bin; the rally cost under 5 in 98 runs (Hale
  then kills 11%), 5 to 14 in 44 (23%), 15 or more in 37 (68%).
- **The deadlines:** Down Number Nine on its last day (10) in 25 of 191 (13%; it costs 8.0 then, 17.2 earlier). Coyle's
  Furnace on its last day (9) in 134 of 188 (71%; HP in 45.3, 4 deaths); entered under 25 HP 13 times, 3 died; at 25
  or more 175, 2 died. Elites an Act 2: none 3 runs, one 41, two 131, three 16.
- **Optional pays:** Say Nell's name (heal 5) 185 of 191; the pin (10 gold) 172 of 180; Rosa's tip 38 of 49, an elite
  the next fight after it 7, lost none.
- **Section Four** 2.3 HP mean (median 0, P90 9), 5.0 turns, no death; Act 2's second fight 4.4.
- **Down Number Nine** 16.0 HP mean (median 15, P90 34, clean 13%), 4.4 turns, 3 deaths: out of the midpoint's band.
- Where each spine fight's damage lands (enemy turn by turn, the logged fights): Down Number Nine 7.1, 2.3, 5.7, 4.7
  (the two Deep Shifts' Digs and the Miner's Pick on turn 1, 29 shown; the Digs again on turns 3 and 4, grown by the
  Hum's Grit); Coyle's Furnace 2.2, 3.9, 1.0, 4.0, 1.7; the Last Rally 1.2, 3.2, 3.5, 2.8.

## Why the deck meets Hale at 39 of 70 (the task's "27": the never-rest player's figure)

The act's price, not one fight's, and most of it in fights nobody chooses: of the 52.5 HP Act 2's fights take before
Hale, the four forced ones take 35.2 (Down Number Nine 15.6 alone, the largest; the Furnace, forced on day 9 in 71%,
10.3; the Last Rally 7.0; Section Four 2.3). Then two things the player brings: Head Start (22% of arrivals, 10 HP
lower, Hale kills 44% of them against 21%), and the Last Rally's tail (a fifth of runs lose 15 or more there, on the day
before Hale with no day off between, and Hale kills 68% of those). Hale himself is an HP check: his fight's damage is
enemy turn 2.

## Arm: the Deep Shift's Dig 10 to 8 (measured, 200 paired seeds, 22:53 to 23:39, load 15 to 60)

`--content enemies.deep_shift.pattern.actions.0.effect.0.amount=8` against the baseline, Hard, dev[0..200), to Act 3.
The Deep Shift is in two fights only, Down Number Nine and Hale's (its Hard wave on turn 2), and nowhere before Down
Number Nine, so that fight's board is the same in both arms.

- Down Number Nine: -2.78 HP [-3.65, -1.91] (16.0 to 13.2; median 15 to 12, P90 34 to 29, clean 13 to 14%), turns
  +0.02. Toward the midpoint's band (median 7 to 10.5), not in it.
- Hale: kills given met in both -5.3 points [-10.2, -0.3]; 46 of 179 (25.7%) to 34 of 177 (19.2%, the band 19%). HP at
  Hale +0.9 [-0.6, +2.4]: the kills fall mostly in his own fight (turn 2's Dig, 46 shown to 44), not from health
  brought. His turns +0.3 [-0.05, +0.64].
- Act 2 survival +5.2 points [+0.04, +10.4] (69.6% to 74.9%); reached Act 3 +5.0 [+0.04, +9.96]. Eases.
- The Furnace and the Rally unmoved; rests in Act 2 -0.08 [-0.16, +0.00].
- (A queue fault, mine: a second queue resumed part-102 while its first writer still ran; the duplicate writer was
  stopped and its `.more` file deleted, so no seed is counted twice.)

## Probe: Down Number Nine by the Dig (measured, 190 boards of the baseline, paired by board, 23:39 to 23:52)

Each board's fight played under each arm. HP lost here is the board's HP less the HP after the fight (the case's 3
included); put on the run's scale (+3) in brackets.

| Dig | HP lost, B-A | mean (run scale) | median (run scale) | P90 | deaths |
|---|---|---|---|---|---|
| 10 (as built) | | 13.9 (16.9) | 16 | 35 | 3 |
| 8 | -2.77 [-3.64, -1.91] | 11.1 (14.1) | 12 | 30 | 1 |
| 7 | -5.23 [-6.29, -4.17] | 8.7 (11.7) | 12 | 25 | 1 |
| 6 | -6.92 [-8.01, -5.82] | 7.0 (10.0) | 9 | 23 | 1 |

Dig 8 here matches the whole-run arm to a hundredth (-2.78). The Dig alone reaches the midpoint's band (median 7 to
10.5) only at 6, a cut of two fifths, and the Dig is also Hale's (his turn 2): at 8 he is in his band already. So the
Dig is not Down Number Nine's own cause past 8. The case is built above an Act 2 ordinary: enemy health over the case
160 (two Deep Shifts and the Miner, the Crawler, the last Deep Shift; the bible's ordinary 49 to 108, elite 105 to
126), shown incoming 29 on turn 1 (band 9 to 15) and about 47 on turn 3 on Hard (two Digs grown by two Hums' Grit, the
Pick, the Crawler's first Bite, its wave on turn 2 on Hard). Next probe: Dig 8 with the case's own waves a turn later.

## content.boss-threatens on Act 2's elites (measured, the check's own `bossJob` and `judgeBoss`, line from targets.ts)

Each elite board of the baseline played once more by the reference (`a2boss.ts`, `a2judge.ts`; 23:50 to 23:56):

| Elite | Fights | Foe turns after the set-up | Did nothing | Verdict |
|---|---|---|---|---|
| Coyle's Furnace | 188 | 440 | 81 (18.4%) | passes |
| Pour Night (Gus) | 87 | 239 | 71 (29.7%) | **fails** (line 25%) |
| Benny's Envelope | 76 | 264 | 72 (27.3%) | **fails** |

HT read 33% and 31% on the never-rest player; the resting reference agrees. Hale passed at 11% (HT). Next: which foe
turns read as nothing and what the room showed for them (`a2idle.ts`).

## Probe: Down Number Nine's own waves, with the Dig at 8 (measured, 191 boards, 23:59 to 00:12)

Run scale (each board's own offset to its logged fight; the as-played arm reproduces the run's 16.0 and 15):

| Arm | HP lost, B-A | mean | median | P90 | clean |
|---|---|---|---|---|---|
| as built | | 16.0 | 15 | 34 | 13% |
| Dig 8 | -2.76 [-3.62, -1.90] | 13.3 | 12 | 29 | 14% |
| Dig 7 | -5.23 [-6.29, -4.17] | 10.8 | 10 | 24 | 18% |
| Dig 6 | -6.92 [-8.01, -5.82] | 9.1 | 8 | 22 | 21% |
| Dig 8, the Crawler's wave on turn 4 (Hard 3) | -4.80 [-5.96, -3.63] | 11.2 | 10 | 26 | 19% |
| Dig 8, the last Deep Shift on turn 5 or 6 (Hard 4 or 5) | -5.37 [-6.39, -4.35] | 10.7 | 10 | 23 | 16% |
| Dig 8, both | -5.12 [-6.35, -3.88] | 10.9 | 10 | 25 | 19% |

Turns move by under 0.1 in every arm; deaths 3 to 1 in every arm (too few to read). The last wave's lever is refused:
an ordinary case's last wave is due on turn 4 or 5 (the bible's §3.3 table, lint 14). The Crawler's wave is not a last
wave. Its cause: on Hard rule 134 brings the Crawler on turn 2, so its first Bite lands on turn 3 with both Digs grown
by both Hums' Grit and the Miner's Pick (about 47 shown, inferred from the content); a turn later, its first Bite falls
on the Deep Shifts' Hum turn.

## Why Pour Night and Benny's Envelope read idle (measured, `a2idle.ts`: the check's BossBook and turnReads, with the
## intents each foe showed; every board once, 00:10 to 00:16)

| | Foe turns after the set-up | Idle | With the elite standing and acting | Idle then | Idle with only just-arrived foes (rule 54) | Idle among the fight's last two foe turns |
|---|---|---|---|---|---|---|
| Pour Night | 245 | 73 (29.8%) | 151 | 24 (15.9%) | 27 | 55 |
| Benny's Envelope | 249 | 69 (27.7%) | 207 | 37 (17.9%) | 15 | 57 |

What the room showed on its idle turns: Pour Night, the last wave just in (Union Man and Torpedo, both sitting the turn
out) 27, Gus pouring alone 14, a lone Torpedo reloading 12; Benny's Envelope, Benny calling a Flatfoot in alone 16, the
last wave just in 15, a lone Flatfoot looking the other way 6. Without the just-arrived turns the cases read 21.1% and
23.1%. So Gus and Benny threaten on their own turns (16% and 18% idle, under the 25% line); the cases fail on turns
after the elite is down (rule 54's turn after the room is cleared, which the owner asked for, BRIEF 5.8: "when you
defeat the current enemy and new enemies come in, they should not attack right away"), on leftovers, and on set-ups
whose fight ended before they came due. No game change: listed for the maintainer (the check counts a turn idle when
any foe stands, `packages/discover/src/boss.ts` `standingOf`, so a turn where only rule-54 arrivals stand is booked as
the elite doing nothing).

## Probe: Down Number Nine with one Deep Shift moved from the first wave to the last (measured, 191 boards, 00:14 to 00:20)

The content's own lints list this case for this wave: lint 25 (`LAST_WAVE_UNTIL_TUNED`: "last wave 32 HP against the
first's 94, and 7.0 a turn against 21.3", tuning question 6; the owner's 5.4, "around turn 5, more or harder enemies
show up") and lint 8 (`OVER_THE_BAND_UNTIL_TUNED`: top 45 against Act 2's ordinary 18). The first wave carries the case.
Arm R: the first wave a Deep Shift and the Miner, the last wave two Deep Shifts (the case's 160 HP unchanged).

| Arm | HP lost, B-A | turns, B-A | mean | median | P90 | clean | deaths |
|---|---|---|---|---|---|---|---|
| as built | | | 16.0 | 15 | 34 | 13% | 3 |
| R, Dig 10 | -7.17 [-8.50, -5.84] | +0.09 [-0.02, +0.20] | 8.9 | 6 | 22 | 22% | 0 |
| R, Dig 8 | -9.02 [-10.45, -7.59] | +0.10 [-0.02, +0.22] | 7.0 | 5 | 18 | 22% | 0 |

R at Dig 10 puts the case's mean in the midpoint's band (7 to 10.5) and its median a point under it; it touches no
other fight. Hale's reading needs no lever of his own once the player's Head Start defect is set aside: under Dig 10
he kills 29 of 140 arrivals not holding Head Start (21%), under Dig 8 21 of 136 (15%; holders 32%). So the Dig stays at
10: its 8 was in band only for a player with the defect. Chosen: R at Dig 10, measured next as whole runs (dev and
confirm).

## The order of work (A6), for Act 2

- **Cards, statuses and scaling:** no Act 2 finding. The act's cards and relics are the run's (the whole-run step reads
  them); its one status lever is the Deep Shift's Hum (the room's Grit and Shaken), read inside Down Number Nine (the
  read: the Hum without Grit -4.6 HP [-7.5, -1.8], without Shaken -2.4 [-4.5, -0.4], 28 boards).
- **Enemy growth:** `enemies.grow-by-act` holds from Act 1 to Act 2 (the read: a winning deck's ordinary fight 4.3 to
  4.7 HP, 3.3 to 4.1 turns). No change.
- **Fights:** Down Number Nine (below); Hale (below); the elites' boss reading (above, no change).
- **The economy:** the heal between acts, the optional pays, the deadlines: read below, no change.

## Interim arms (measured, dev, the first ~100 seeds; the full 200 follow)

- **R (one Deep Shift moved to the last wave), Dig 10, 101 seeds:** Down Number Nine -8.0 HP [-9.9, -6.1] (to 9.7,
  median 8); HP at Hale +5.9 [+3.8, +8.1]; Hale kills -13.8 points [-21.1, -6.5] (to 17 of 94, 18%); his fight +0.8
  turns [+0.3, +1.3] and +2.0 HP [+0.1, +4.0]; the Furnace's deaths -5.3 [-9.9, -0.8]; Act 2 survival +15.5 [+7.7,
  +23.3] (64% to 79% on these seeds). Eases, by much.
- **No Head Start (`--omit float`, the player probe), 102 seeds:** Act 2 survival +7.1 [+1.3, +13.0]; reached Act 3
  +6.9 [+1.2, +12.5]; HP at Hale +2.3 [+0.6, +4.1]; Hale kills -3.3 [-8.2, +1.5] (21%). The read's defect 2 now costs
  measured survival: the reference does better never taking Head Start than taking it as it does (the read's 37-seed
  arm, +2.7 [-6.6, +12.0], could not see it). A player defect: the game is not tuned around it.
- The tension: on the reading without the defect Hale already kills about 21% (in his band) at the content as built,
  and R lifts the health the deck brings him by about 6, so R may leave him under his band on that reading. Next arm:
  R with no Head Start (`a2-r10nf`), before the confirm arms.

## Arm: R at Dig 10, all 200 dev seeds (measured, 00:31 to 01:02)

| Against the baseline, paired | B-A [95%] | A | B |
|---|---|---|---|
| Down Number Nine HP lost | -7.34 [-8.66, -6.01] | 16.0 (median 15) | 8.7 (median 6, P90 22, clean 26%) |
| Down Number Nine turns | +0.09 [-0.02, +0.20] | 4.40 | 4.49 |
| HP at Hale | +4.12 [+2.58, +5.66] | 39.7 | 43.9 |
| Hale kills, met in both | -7.95 points [-12.81, -3.10] | 25.6% | 17.6% |
| Hale turns / HP lost | +0.63 [+0.33, +0.94] / +1.30 [-0.10, +2.69] | 6.85 / 20.1 | 7.48 / 21.4 |
| Coyle's Furnace deaths | -2.69 points [-5.02, -0.36] | 2.7% | 0 |
| Rests in Act 2 | -0.18 [-0.26, -0.10] | 0.48 | 0.30 |
| Act 2 survival | +9.42 points [+4.15, +14.70] | 69.6% | 79.1% [72.7, 84.2] |
| Reached Act 3 | +9.00 [+3.95, +14.05] | 66.5% | 75.5% |

The arm alone: Hale kills 36 of 187 (19.3% [14.2, 25.5]; under 20 HP 16 of 20, 20 to 29 10 of 25, 30 to 39 7 of 37,
40 to 49 2 of 35, 50 or more 1 of 70); Act 2's deaths 40, Hale 36 (90%). Act 2's fights before Hale cost 44.2 a run
(the Furnace 10.3, Down Number Nine 8.3, the Rally 6.3); Head Start's holders meet Hale at 32.6 and die 39%, the rest
at 46.0 and 13%.

**Written into the content (01:05):** `act2/spine.ts` Down Number Nine's first wave a Deep Shift and the Miner, its last
wave two Deep Shifts. The confirm arms carry the old shape as an explicit override, so the edit cannot reach a base arm
still to start. Tests moved with it: `acts-2-3.test.ts` (the case's shape; turn 1's hits 10 + 9), `lints.test.ts`
(lint 25's tuning-wave list is empty: Down Number Nine passes; lint 8's idle reading 45 to 31, still over Act 2's
ordinary top of 18 and kept listed with the tuning wave's answer, as is Sluice Gate Nine's 36; the fast-fill reading 45
to 31). `pnpm wiki:check` ok.

## The reading without the Head Start defect (measured, `--omit float`, dev)

| Arm (both without Head Start) | Seeds | Act 2 survival | Hale kills | HP at Hale | Down Number Nine |
|---|---|---|---|---|---|
| as built | 200 | 76.4% [69.9, 81.9] | 39 of 185, 21.1% [15.8, 27.5] | 41.6 | 16.8 (median 15) |
| R | 102 | 86.7% (+10.2 [+3.0, +17.5]) | 10 of 95, 10.5% (-9.7 [-16.4, -2.9]) | 45.7 (+4.1 [+1.6, +6.6]) | 10.5 (median 8) |

No Head Start against the reference as it plays (200 paired): Act 2 survival +6.8 points [+2.2, +11.4], reached Act 3
+6.5 [+2.1, +10.9], HP at Hale +2.4 [+1.1, +3.7], Hale kills -4.5 [-8.6, -0.4]. So the read's defect 2 is measured:
it costs the reference about 7 points of Act 2. On this reading Hale is in his band as built (21%), and R, which Down
Number Nine's own band and lint 25 ask for, takes him to 10.5%, under it. Down Number Nine's tax was part of what made
Hale lethal; moving it into its band moves the act's risk off a fight nobody chooses, and leaves Hale as the act's
check, killing 19% on the reference as it plays and about 11% once it stops taking Head Start blind. Hale is not moved
here: on the reference he is in band, and the reading that puts him under it waits on the player's fix (the read's
step 3, the three-act refit). Listed for that step: after the refit, read Hale again; if he sits under the band, he
grows for the healthier deck (power meets power), on his later turns, which reach a set-up deck for under 2 HP each.

## Probe: Act 2's elites grown by health (measured, the baseline's elite boards replayed under the old Down Number Nine,
## 01:31 to 01:52)

Act 2's elites cost the built deck less than Act 1's (the baseline: Act 1's elites 10.8 HP mean, median 8, 6.3 turns,
0.4% deaths; Act 2's 9.5, median 7, 5.6 turns, 1.4%; under R 8.6, median 6, 0 deaths in 359), so the act's elites do
not grow from Act 1 for the built deck. Tested whether their health is the lever (every elite x1.25 and x1.5: Coyle 90
and 108, Gus 100 and 120, Benny 105 and 126; Hard adds its 10%):

| Elite, boards | x1.25: turns, HP lost (B-A) | x1.5: turns, HP lost (B-A) |
|---|---|---|
| Coyle's Furnace, 188 | +0.31 [+0.19, +0.43], +0.53 [-0.45, +1.51] | +0.60 [+0.44, +0.75], +0.71 [-0.28, +1.70] |
| Pour Night, 87 | +0.20 [+0.00, +0.39], +1.22 [-0.13, +2.57] | +0.49 [+0.25, +0.74], +3.00 [+1.03, +4.97] |
| Benny's Envelope, 76 | +0.29 [+0.09, +0.49], -1.11 [-2.25, +0.04] | +0.55 [+0.31, +0.80], -0.09 [-1.36, +1.17] |

Deaths unmoved (5, 0, 0 as played). Disproved: half again the health adds half a turn and about a point of health; the
built deck's Grit outgrows an elite's health, and what an Act 2 elite costs is its room's hits. No change here (the act
moves no elite in this step); for the whole-run step, if Act 2 must harden: the elites' hits, not their health.

## Story v2's questions, Act 2's part (the reference, Hard, dev[0..200), as built and with R; measured)

1. **The heal between acts (Act 2's half).** Act 2 starts at 66.7 HP (median 67). Its first fights bite little:
   Section Four 2.3 HP (median 0, P90 9), the act's second fight 4.4. The read disproved the heal as a cause of Act 2's
   deaths; no change.
3. **Section Four.** A normal case's reward (its card); 2.3 HP, 5.0 turns, no death in 191. It costs no health that
   matters after the heal. No change.
4. **The Last Rally on day 11, then Hale.** 7.0 HP a run (median 3, P90 22), 1 death in 180. No cliff on average; its
   tail is the act's last real risk before Hale: HP into the rally is 40 to 47 whatever it then costs, and with no day
   off between the two, a rally that costs 15 or more (37 of 179 runs) sends the deck to Hale to die in 68% (25 of 37),
   one that costs under 5 in 11% (11 of 98). The day lost to the late case costs no day off (3.8 an act taken). No
   change: an ordinary fight's spread, "a very costly one happens" (BRIEF 5.2).
5. **The deadlines a day earlier.** Down Number Nine on its last day (10) in 25 of 191 (13%), costing 8.0 then against
   17.2 earlier (a stronger deck by then). Coyle's Furnace, Hard's forced first elite, on its last day (9) in 134 of 188
   (71%): HP in 45.3, 11.5 lost, 4 deaths (3%); entered under 25 HP 13 times, 3 died. The bible names timing a forced
   elite as one of Hard's taxes (01-mechanics.md, rules 131 to 136); it costs an elite's price at the deadline and kills
   under the elite band. With R the Furnace kills none of 186. No change.
6. **Down Number Nine.** Out of the midpoint's band as built: 16.0 HP (median 15, P90 34), against Act 2's ordinary
   7 to 10.5, and four times the act's other ordinary fights; its first wave carried the case (lint 25). Changed (R):
   8.7 HP (median 6, P90 22, clean 26%), 4.5 turns, 0 to 3 deaths in 191: its mean inside the band, its median a point
   under it; still the act's costliest ordinary fight but the Molly B. (7.6 a meeting).
7. **The flood and Hale.** As built, Hale kills 46 of 179 (25.7% [19.9, 32.6]; the boss band 19%), 79% of Act 2's
   deaths. The deck meets him at 39.4 of 70 (the wave-d "27" was the never-rest player's): the act's price, most of it
   in fights nobody chooses (Down Number Nine alone 15.6 of the 52.5 the act's fights take), plus Head Start's unseen
   cost and the rally's tail. Hale is an HP check: his fight's damage is enemy turn 2 (Gavel 17, two Shoves of 7, the
   Deep Shift's Dig 10 on Hard, Rising 5: 46 shown; 14.4 HP lost there against under 2 on any other turn). His 210 HP,
   the Divers' Block (the read) and the Dig (Dig 8: in band only for a player with the Head Start defect) are not his
   cause. With R he kills 36 of 187 (19.3% [14.2, 25.5]), 90% of the act's deaths, the deck meeting him at 42.7; his fight
   7.5 turns, 21.4 HP. Fights do get shorter as the water thins the room: the expert closes the gate early (the read:
   the water at 0 of 3 in 52 of 73 fights).
12. **Optional pays (Act 2).** Say Nell's name (heal 5) filled in 185 of 191; the pin under the seats (10 gold) 172 of
   180; Rosa's tip 38 of 49, its elite followed next in 7 of 38 and lost in none.

## Confirm: R against the content as built, confirm[0..150), paired (measured, 01:48 to 02:24)

| | B-A [95%] | as built | R |
|---|---|---|---|
| Down Number Nine HP lost | -8.30 [-9.89, -6.72] | 18.8 (median 19, P90 37) | 10.5 (median 9, P90 24, clean 14%) |
| HP at Hale | +3.02 [+0.79, +5.24] | 40.2 | 43.2 |
| Hale kills, met in both | -2.38 points [-8.81, +4.04] | 25.8% (34 of 132) | 24.6% (33 of 134, [18.1, 32.6]) |
| Act 2 survival | +2.10 [-4.20, +8.39] | 68.5% | 70.6% |
| Rests in Act 2 | -0.17 [-0.27, -0.06] | 0.43 | 0.27 |

Confirmed: Down Number Nine into its band and the health it gives back to Hale's arrival. Not confirmed: the size of
the ease at Hale (dev -8.0 [-12.8, -3.1], confirm -2.4 [-8.8, +4.0]). Both pools together, Hale with R kills 69 of
321 (21.5%, Wilson [17.3, 26.3]) against 80 of 311 (25.7%) as built: the boss band's 19% inside its interval, Hale 85%
of Act 2's deaths on confirm (33 of 39). The ease to the act is between +2 and +9 points of survival by pool. Kept.

## Written with the change

- `docs/yard/noir/bible/02-story.md` §5 (Down Number Nine): who the deep shift sends, first and last, so the bible says
  what the game does. No story line changed; no words-table line names the case's numbers (searched `words.json`).
- `notes/her-mark-5-changes.tsv`: the act 2 row.
- `pnpm game --workers 3` before the trace (02:23, load 35): 37 of 38 steps green; the text digest's sample failed on
  two greedy runs whose Act 2 play moved through Down Number Nine (greedy regular 1063010, greedy hard 1063052), as the
  change means it to; re-recorded with `--sample --out packages/sim/test/text/digest.txt`.

## The trace and the loops

- **Trace re-recorded** (`bin/trace.ts --write --workers 2`, 02:28 to 02:52, load 30 to 40): 101 items in 1,467.6 s on
  two workers (the read's re-record 2,453 s at load 12 to 75; the test's 600 s still not met, the long items Act 3's).
  Every item's hash moved (the state hash holds the content's); 31 moved in result or action count, every one a run that
  reaches Act 2 or the bench built from one: the expert's 8 runs, the mid rung's 6, the newcomer's 4 Regular, the
  careless 5 Regular, the greedy 8, and the bench (expert-build 1063003: 10 fights, lost 10 to 23). By result: mid
  Regular 1063010 lost in Act 2 to won, mid Regular 1063031 won to lost in Act 2, careless Regular 1063003 lost on day
  10 to day 12, and **expert Regular 1063003 won to stalled in Act 3**: the read's open defect 3 (the expert waits in
  front of a fill that brings harder foes; HT read this very item stalling at the house before the read's rest fix).
  Act 3's step owns it. No Act 1 item moved in result or actions.
- **Text digest sample** re-recorded (greedy Regular 1063010 and greedy Hard 1063052, Act 2 play through Down Number
  Nine).
- `pnpm game --workers 3` (02:52, load 31 to 38): ok, 191 s.
