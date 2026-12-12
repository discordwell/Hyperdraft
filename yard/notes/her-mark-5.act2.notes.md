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
