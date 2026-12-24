# Only Skating, the `session` attempt, third design: what was measured

2026-12-20 (UTC). Everything here is under `hd-scratch/skating-attempts/session/`. The second design's measures are in
`v2/measures.md` and its data in `v2/data/`; the first design's are in `v1/`. Nothing below reads either.

## What ran

- **The simulation is `sim/gs.py`.** It is the second design's simulation with the attack's players added
  (`break-session/sim/gs2.py`, taken whole so that every player the attack used can be run against the new rules) and
  the third design's rules changed in it. `sim/patch3a.py` to `patch3d.py` are the first edits, kept as a record; later
  edits were made by hand and are listed in `notes-session.md`. `sim/GS_SHA1` is the file's checksum when the final
  queue started.
- **The attack's own numbers were run again first,** on its unchanged copy: `repro/sim/gs2.py`, `repro/repro.out`,
  `repro/data/`. Seventeen arms; every one gave the attack's number exactly (section 8 of DESIGN.md lists them).
- **The fight.** Her turn, then theirs. The same functions play a card for the fight and for the player's preview of
  it, so what the player is told a landing or a ride will do is what it does.
- **The foes** are the built game's cases (`tools/pack.json` health, the T3 simulation's party table), with plain
  moves: a hit, several hits, Block, a hit that grows, a call for help. Their special moves (polish, rope, grab,
  whistle, sand) are not played.
- **The run.** Four acts. Acts 1 to 3 walk the T3 road of twelve stops (fight, fight, stash, fight, fight, Rest, hard
  fight, fight, shop, fight, Rest, boss). Act 4 is a Rest and the last park. One part of three before the first fight;
  one of two at a stash and after a hard fight; one of three after a boss. Three cards after a fight at 60 / 33 / 7.
- **The player of a turn** tries every set of cards her hand and energy allow, in one fixed order, and ends each the
  best way (land on each foe, or ride). When both landing and riding are open she plays both out three turns ahead
  on three redraws of her deck and keeps the better. She sees no hidden card.
- **The drafter** scores a card by a base worth and by her plan: one kind only (`focus`), one kind and a set number
  of the others (`splash`: a spin deck wants 4 flips and 4 hands; a grind or hands deck wants 9 spins and 3 or 4
  flips; a flip deck wants 9 spins, 5 hands and 3 grinds), an even mix (`even`), or all four kinds toward two Grooves
  (`groove`).
- **Seeds.** Every final arm ran 100 `dev` seeds (1000 to 1099) and 100 `confirm` seeds (50000 to 50099): 200 runs.
  Tables (g) and (k) ran the 100 dev seeds and are paired with the dev half of the arm beside them. Every arm plays the
  same seeds, so a difference between two arms is paired.
- **Intervals.** A rate's interval is Wilson's, 95%. A difference's interval is the 95% interval of the paired
  per-seed difference.
- **The foes' scale** is section 5.4 of DESIGN.md and `rules.json` `foes`: it was set last, so that a deck of one kind
  and a splash that takes no blessing wins about half its runs on the greedy road.

## The players of the gods' offer

| Name | What it does |
|---|---|
| takes none (`never`) | refuses every blessing |
| the plain rule (`rule:1234:1:2`) | the attack's rule: owing nothing, she takes one blessing at every Rest, whichever god's it is. With `finale=1`, holding six awake at the last Rest she takes both. |
| counts her deck (`rule:1234:1:2 pick=count`) | the same, but she takes a god's blessing only when a count of her deck's symbols says it holds that god's feat. Act 1: five symbols of the god's kind, or two of it and three kinds in the deck. Act 2: seven of the god's kind and all four kinds. From Act 3: seven of every kind. A rule a person can apply at the offer. |
| plays it out (`judge`) | at each offer plays the feat out eight times: her deck, her health (or 60% of it if she is lower), a foe that only hits, and the Bailiff himself with his doubling hit. Takes a blessing if she lands its god's feat and keeps a quarter of her health in at least 4 tries of 10. Tries the second blessing the same way against both Bailiffs. |
| plays it out, eager (`builder`) | the same at 3 tries in 10 |
| takes every blessing (`always`) | two an act, never gives one back |
| the careful line (`careful`) | `play.md`'s reference: one debt at a time, one blessing in Act 1, none at the Rest before a boss |
| one blind blessing (`once:N`, `blind=N`) | the first blessing shown in act N, whatever it is; `blind` adds it to another player's run |
| `first2` | both blessings at the first Rest, then none |
| all but `always` | at a Rest, give back a blessing whose Bailiff has come at least once if its feat's odds are under 1 in 3 |

## The placed player

The owner agreed to a test player "simply placed at the endgame as though it played greedily and successfully".
`KITS` in `gs.py` holds five of them: a deck of each kind with its splash, and a Groove deck.

- **At Act 3:** 20 cards, 4 of them fixed, 6 parts, 4 blessings awake, 78 of 85 health. She then plays Act 3 and Act 4
  as the eager player.
- **At Act 4's Rest:** 25 cards, 8 fixed, 10 parts, 6 blessings awake, 80 of 85 health. She takes the last two
  blessings and rides for the 8x4.
- **She holds out.** The second design's placed player valued a landing by its damage when the feat was not on the
  bar and often landed short; the attack showed a player who only refuses to land short redeems Velvet twice as often.
  That is now the placed player: over 35% health she does not land a line that puts Velvet down without clearing both
  debts.

## How to run it again

```sh
cd hd-scratch/skating-attempts/session/sim
nice -n 19 python3 -B gs.py <name> plan=spin draft=splash gods=judge pool=both n=100 workers=4   # one arm of whole runs
nice -n 19 python3 -B gs.py <name> place=act4 kit=groove gods=always pool=both n=100             # the placed player
nice -n 19 python3 -B gs.py x plan=groove gods=builder log=1005                                  # one run, every play printed
./q.sh arms/final.txt out/final.out      # the final arms, one after another; waits while the load average is over 12
./q.sh arms/g.txt out/g.out              # table (g); arms/k.txt out/k.out is table (k)
# (as run, under a loaded machine, the same arms went in this order: the first eleven of final.txt, then
#  arms/final-b.txt, g-b.txt, k-b.txt, final-c.txt and rest.txt; out/final.out, g.out, k.out and rest.out hold their lines)
python3 -B report.py > ../tables.md      # every table below, from ../data/*.json
python3 -B dump.py                       # ../rules.json and ../cards.md from gs.py
python3 -B assemble.py                   # ../DESIGN.md and this file from ../parts/
python3 -B k.py <set> [n] [GS_X=v ...]   # a grid of tuning arms (data-tuning3/)
```

- An arm writes `data/<name>-<pool>.json`: its settings, every rule number (`P`), and one record a run.
- Every rule number is in `P` at the top of `gs.py` and can be set as `GS_<NAME>`. The switches that bring back a rule
  of the second design: `GS_JUMP=1.5` (a 720 at ×3), `GS_SOAK=50 GS_ULTH=0` (Grip halves), `GS_FLIPBURN=0
  GS_FLIPSELF=1 GS_SAVEORDER=most` (flips save every turn and are kept), `GS_GODKIND=0` (any kind leads a feat),
  `GS_SLEEP=2 GS_GRACE=1,2` (awake until the Bailiff first comes), `GS_BPER=75 GS_BVISIT=50 GS_BHOLD=0 GS_FLESH=0,0,0,0`
  (the old Bailiff), `GS_FRONT=0` (Velvet not in front), `GS_HOLDOUT=0` (the old placed player), `GS_AGAINULT=1`,
  `GS_KICKPER=symbol`. `GS_STAND=0` lets a feat clear a debt in any fight. `GS_SECOND=1` is Act 4's other reading.

## (a) The blessings

Whole runs, Hard, 100 dev seeds (1000+) and 100 confirm seeds (50000+). Runs won (the true last boss beaten, or Velvet redeemed), with the 95% interval.

- **takes none**: never takes a blessing.
- **the plain rule**: the attack's rule. Owing nothing, she takes one blessing at every Rest, whichever god's it is.
- **counts her deck**: the same, but only a blessing whose god's feat her deck holds by a count of its symbols.
- **plays it out**: before taking, she plays the feat out eight times against a foe that only hits and the Bailiff himself, and takes at four clears in ten.
- **takes every blessing**: two an act.
- **the careful line**: `play.md`'s reference: one debt at a time, one in Act 1, none at the Rest before a boss.

| Deck | takes none | the plain rule | counts her deck | plays it out | takes every blessing | the careful line |
|---|---|---|---|---|---|---|
| spin and a splash | 118/200 = 59% (52 to 66) | 117/200 = 58% (52 to 65) | 157/200 = 78% (72 to 84) | 162/200 = 81% (75 to 86) | 47/200 = 24% (18 to 30) | 126/200 = 63% (56 to 69) |
| grind and a splash | 126/200 = 63% (56 to 69) | 134/200 = 67% (60 to 73) | 157/200 = 78% (72 to 84) | 160/200 = 80% (74 to 85) | 11/200 = 6% (3 to 10) | not run |
| hands and a splash | 112/200 = 56% (49 to 63) | 95/200 = 48% (41 to 54) | 142/200 = 71% (64 to 77) | 150/200 = 75% (69 to 80) | 5/200 = 2% (1 to 6) | not run |
| flip and a splash | 73/200 = 36% (30 to 43) | 121/200 = 60% (54 to 67) | 139/200 = 70% (63 to 75) | 139/200 = 70% (63 to 75) | 28/200 = 14% (10 to 19) | not run |
| all four kinds, drafted for the Groove | 109/200 = 54% (48 to 61) | 160/200 = 80% (74 to 85) | 166/200 = 83% (77 to 88) | 163/200 = 82% (76 to 86) | 73/200 = 36% (30 to 43) | 153/200 = 76% (70 to 82) |
| an even mix of the four kinds | 132/200 = 66% (59 to 72) | 176/200 = 88% (83 to 92) | 171/200 = 86% (80 to 90) | 169/200 = 84% (79 to 89) | not run | not run |

The same as the paired difference from taking none, in points:

| Deck | the plain rule | counts her deck | plays it out | takes every blessing | the careful line |
|---|---|---|---|---|---|
| spin and a splash | -0 (-10 to +9) | +20 (+11 to +28) | +22 (+13 to +31) | -36 (-45 to -26) | +4 (-5 to +13) |
| all four kinds, drafted for the Groove | +26 (+17 to +34) | +28 (+20 to +37) | +27 (+18 to +36) | -18 (-27 to -9) | +22 (+14 to +30) |

What each player did. Taken and cleared are a run's mean, by act (1 / 2 / 3 / 4). The cut is the most health the Bailiffs took in a run.

| Deck | Player | runs won | beat Act 3 | held eight at the last park | redeemed Velvet | taken | cleared | cleared of taken | given back | the cut | fights a Bailiff left unpaid | died in act 1/2/3/4 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| spin and a splash | takes none | 118/200 = 59% (52 to 66) | 199/200 | 0/200 | 0/200 | 0.0 / 0.0 / 0.0 / 0.0 | 0.0 / 0.0 / 0.0 / 0.0 | - | 0.0 | 0.0 | 0.0 | 0 / 0 / 1 / 81 |
| spin and a splash | the plain rule | 117/200 = 58% (52 to 65) | 181/200 | 0/200 | 0/200 | 1.7 / 1.2 / 1.0 / 0.5 | 1.2 / 0.4 / 0.0 / 0.0 | 38% | 1.8 | 35.4 | 9.4 | 0 / 2 / 17 / 64 |
| spin and a splash | counts her deck | 157/200 = 78% (72 to 84) | 192/200 | 0/200 | 0/200 | 1.3 / 0.5 / 0.0 / 0.0 | 1.1 / 0.4 / 0.0 / 0.0 | 83% | 0.3 | 7.9 | 2.0 | 0 / 2 / 6 / 35 |
| spin and a splash | plays it out | 162/200 = 81% (75 to 86) | 193/200 | 0/200 | 0/200 | 1.6 / 0.7 / 0.0 / 0.1 | 1.3 / 0.5 / 0.0 / 0.0 | 81% | 0.4 | 10.3 | 2.6 | 0 / 1 / 6 / 31 |
| spin and a splash | takes every blessing | 47/200 = 24% (18 to 30) | 71/200 | 71/200 | 0/200 | 2.0 / 1.8 / 1.0 / 0.7 | 1.5 / 0.5 / 0.0 / 0.0 | 36% | 0.0 | 43.2 | 20.2 | 8 / 62 / 59 / 24 |
| spin and a splash | the careful line | 126/200 = 63% (56 to 69) | 185/200 | 0/200 | 0/200 | 1.0 / 1.0 / 1.0 / 0.9 | 0.7 / 0.2 / 0.0 / 0.1 | 27% | 1.9 | 29.7 | 7.8 | 0 / 1 / 14 / 59 |
| grind and a splash | takes none | 126/200 = 63% (56 to 69) | 196/200 | 0/200 | 0/200 | 0.0 / 0.0 / 0.0 / 0.0 | 0.0 / 0.0 / 0.0 / 0.0 | - | 0.0 | 0.0 | 0.0 | 0 / 0 / 4 / 70 |
| grind and a splash | the plain rule | 134/200 = 67% (60 to 73) | 162/200 | 0/200 | 0/200 | 1.7 / 1.2 / 0.9 / 0.6 | 1.3 / 0.4 / 0.0 / 0.1 | 42% | 1.6 | 31.6 | 8.3 | 0 / 13 / 25 / 28 |
| grind and a splash | counts her deck | 157/200 = 78% (72 to 84) | 180/200 | 0/200 | 0/200 | 1.2 / 0.6 / 0.0 / 0.0 | 1.1 / 0.4 / 0.0 / 0.0 | 84% | 0.2 | 6.4 | 1.7 | 0 / 5 / 15 / 23 |
| grind and a splash | plays it out | 160/200 = 80% (74 to 85) | 183/200 | 0/200 | 0/200 | 1.5 / 0.5 / 0.0 / 0.1 | 1.3 / 0.3 / 0.0 / 0.0 | 80% | 0.3 | 7.5 | 2.0 | 0 / 9 / 8 / 23 |
| grind and a splash | takes every blessing | 11/200 = 6% (3 to 10) | 15/200 | 15/200 | 0/200 | 2.0 / 1.4 / 0.5 / 0.1 | 1.2 / 0.3 / 0.0 / 0.0 | 39% | 0.0 | 31.1 | 11.5 | 44 / 64 / 77 / 4 |
| hands and a splash | takes none | 112/200 = 56% (49 to 63) | 165/200 | 0/200 | 0/200 | 0.0 / 0.0 / 0.0 / 0.0 | 0.0 / 0.0 / 0.0 / 0.0 | - | 0.0 | 0.0 | 0.0 | 0 / 0 / 35 / 53 |
| hands and a splash | the plain rule | 95/200 = 48% (41 to 54) | 112/200 | 0/200 | 0/200 | 1.7 / 1.1 / 0.7 / 0.4 | 1.2 / 0.3 / 0.0 / 0.1 | 41% | 1.5 | 29.4 | 7.8 | 0 / 8 / 80 / 17 |
| hands and a splash | counts her deck | 142/200 = 71% (64 to 77) | 158/200 | 0/200 | 0/200 | 1.2 / 0.6 / 0.0 / 0.0 | 1.1 / 0.5 / 0.0 / 0.0 | 85% | 0.2 | 6.1 | 1.6 | 0 / 6 / 36 / 16 |
| hands and a splash | plays it out | 150/200 = 75% (69 to 80) | 170/200 | 0/200 | 0/200 | 1.6 / 0.7 / 0.0 / 0.0 | 1.5 / 0.6 / 0.0 / 0.0 | 87% | 0.2 | 6.3 | 1.7 | 0 / 3 / 27 / 20 |
| hands and a splash | takes every blessing | 5/200 = 2% (1 to 6) | 17/200 | 17/200 | 0/200 | 2.0 / 1.6 / 0.4 / 0.2 | 1.5 / 0.4 / 0.0 / 0.0 | 44% | 0.0 | 31.9 | 11.5 | 18 / 94 / 71 / 12 |
| flip and a splash | takes none | 73/200 = 36% (30 to 43) | 155/200 | 0/200 | 0/200 | 0.0 / 0.0 / 0.0 / 0.0 | 0.0 / 0.0 / 0.0 / 0.0 | - | 0.0 | 0.0 | 0.0 | 0 / 0 / 45 / 82 |
| flip and a splash | the plain rule | 121/200 = 60% (54 to 67) | 138/200 | 0/200 | 0/200 | 1.8 / 1.4 / 0.9 / 0.4 | 1.4 / 0.8 / 0.2 / 0.2 | 57% | 1.2 | 27.4 | 7.3 | 0 / 9 / 53 / 17 |
| flip and a splash | counts her deck | 139/200 = 70% (63 to 75) | 169/200 | 0/200 | 0/200 | 1.4 / 0.9 / 0.0 / 0.0 | 1.3 / 0.7 / 0.0 / 0.0 | 89% | 0.1 | 5.8 | 1.6 | 0 / 5 / 26 / 30 |
| flip and a splash | plays it out | 139/200 = 70% (63 to 75) | 161/200 | 0/200 | 0/200 | 1.7 / 1.2 / 0.2 / 0.2 | 1.6 / 0.9 / 0.1 / 0.1 | 80% | 0.3 | 12.0 | 3.2 | 0 / 4 / 35 / 22 |
| flip and a splash | takes every blessing | 28/200 = 14% (10 to 19) | 45/200 | 45/200 | 0/200 | 2.0 / 1.7 / 0.9 / 0.5 | 1.6 / 0.7 / 0.1 / 0.0 | 48% | 0.0 | 36.1 | 12.9 | 15 / 63 / 77 / 17 |
| all four kinds, drafted for the Groove | takes none | 109/200 = 54% (48 to 61) | 180/200 | 0/200 | 0/200 | 0.0 / 0.0 / 0.0 / 0.0 | 0.0 / 0.0 / 0.0 / 0.0 | - | 0.0 | 0.0 | 0.0 | 0 / 0 / 20 / 71 |
| all four kinds, drafted for the Groove | the plain rule | 160/200 = 80% (74 to 85) | 168/200 | 43/200 | 7/200 | 1.9 / 1.6 / 1.3 / 0.8 | 1.6 / 1.2 / 0.8 / 0.5 | 75% | 0.7 | 23.0 | 6.0 | 0 / 4 / 28 / 8 |
| all four kinds, drafted for the Groove | counts her deck | 166/200 = 83% (77 to 88) | 175/200 | 6/200 | 1/200 | 1.6 / 1.1 / 0.5 / 0.4 | 1.5 / 0.9 / 0.4 / 0.4 | 86% | 0.2 | 8.6 | 2.3 | 0 / 1 / 24 / 9 |
| all four kinds, drafted for the Groove | plays it out | 163/200 = 82% (76 to 86) | 171/200 | 1/200 | 1/200 | 1.8 / 1.5 / 0.6 / 0.6 | 1.6 / 1.3 / 0.5 / 0.4 | 86% | 0.2 | 12.8 | 3.4 | 0 / 5 / 24 / 8 |
| all four kinds, drafted for the Groove | plays it out, eager | 168/200 = 84% (78 to 88) | 176/200 | 2/200 | 2/200 | 1.9 / 1.6 / 0.8 / 0.6 | 1.7 / 1.3 / 0.7 / 0.5 | 86% | 0.3 | 13.6 | 3.6 | 3 / 5 / 16 / 8 |
| all four kinds, drafted for the Groove | takes every blessing | 73/200 = 36% (30 to 43) | 89/200 | 89/200 | 2/200 | 2.0 / 1.8 / 1.1 / 0.9 | 1.7 / 1.0 / 0.2 / 0.1 | 53% | 0.0 | 36.2 | 12.5 | 17 / 44 / 50 / 16 |
| all four kinds, drafted for the Groove | the careful line | 153/200 = 76% (70 to 82) | 174/200 | 0/200 | 0/200 | 1.0 / 1.0 / 0.9 / 0.9 | 0.9 / 0.7 / 0.4 / 0.5 | 69% | 0.7 | 17.6 | 4.6 | 0 / 2 / 24 / 21 |
| an even mix of the four kinds | takes none | 132/200 = 66% (59 to 72) | 196/200 | 0/200 | 0/200 | 0.0 / 0.0 / 0.0 / 0.0 | 0.0 / 0.0 / 0.0 / 0.0 | - | 0.0 | 0.0 | 0.0 | 0 / 0 / 4 / 64 |
| an even mix of the four kinds | the plain rule | 176/200 = 88% (83 to 92) | 180/200 | 34/200 | 6/200 | 1.9 / 1.7 / 1.3 / 0.7 | 1.7 / 1.3 / 0.7 / 0.5 | 76% | 0.7 | 23.7 | 6.1 | 0 / 2 / 18 / 4 |
| an even mix of the four kinds | counts her deck | 171/200 = 86% (80 to 90) | 177/200 | 4/200 | 3/200 | 1.5 / 1.1 / 0.8 / 0.4 | 1.4 / 0.8 / 0.4 / 0.5 | 80% | 0.3 | 13.5 | 3.5 | 0 / 2 / 21 / 6 |
| an even mix of the four kinds | plays it out | 169/200 = 84% (79 to 89) | 178/200 | 0/200 | 0/200 | 1.8 / 1.3 / 0.6 / 0.5 | 1.6 / 1.1 / 0.4 / 0.4 | 85% | 0.3 | 11.6 | 3.0 | 1 / 6 / 15 / 9 |

Runs won by the number of debts cleared in the run:

| Player | 0 | 1 | 2 | 3 | 4 or 5 | 6 or more |
|---|---|---|---|---|---|---|
| spin, the plain rule | 6/49 | 18/46 | 42/53 | 32/33 | 17/17 | 2/2 |
| spin, counts | 10/28 | 56/76 | 62/65 | 25/27 | 4/4 | - |
| spin, plays it out | 12/29 | 42/56 | 48/55 | 28/28 | 30/30 | 2/2 |
| all four kinds, the plain rule | 0/7 | 2/18 | 10/23 | 17/21 | 72/72 | 59/59 |
| all four kinds, counts | 0/5 | 7/19 | 39/50 | 43/49 | 62/62 | 15/15 |
| all four kinds, plays it out | 0/6 | 5/16 | 16/29 | 30/37 | 66/66 | 46/46 |

## (x) A careless blessing

`once` takes the first blessing shown in the named act, whatever it is, and nothing else. `blind` adds one such blessing to a run that otherwise counts her deck. `first2` takes both blessings at the first Rest and nothing after.

| Player | runs won | less the same player without it | beat Act 3 | beat Act 3, less the same without it | died in act 1/2/3/4 | the cut, a run | given back, a run |
|---|---|---|---|---|---|---|---|
| spin: one blind blessing in Act 1, nothing else | 150/200 = 75% (69 to 80) | +16 (+7 to +25) | 200/200 | +0 (-0 to +1) | 0 / 0 / 0 / 50 | 5.5 | 0.20 |
| spin: one blind blessing in Act 3, nothing else | 108/200 = 54% (47 to 61) | -5 (-12 to +2) | 182/200 | -8 (-12 to -5) | 0 / 0 / 18 / 74 | 11.4 | 0.90 |
| the same, never given back | 99/200 = 50% (43 to 56) | -10 (-17 to -2) | 180/200 | -10 (-14 to -5) | 0 / 0 / 20 / 81 | 16.8 | 0.00 |
| spin: both at the first Rest, then none | 154/200 = 77% (71 to 82) | +18 (+9 to +27) | 183/200 | -8 (-12 to -4) | 10 / 2 / 5 / 29 | 13.8 | 0.41 |
| all four kinds: both at the first Rest, then none | 157/200 = 78% (72 to 84) | +24 (+15 to +33) | 171/200 | -4 (-11 to +2) | 19 / 1 / 9 / 14 | 7.3 | 0.12 |
| spin, counts her deck, and one blind blessing in Act 1 | 158/200 = 79% (73 to 84) | +0 (-7 to +8) | 191/200 | -0 (-4 to +3) | 4 / 0 / 5 / 33 | 12.6 | 0.42 |
| the same in Act 2 | 148/200 = 74% (68 to 80) | -4 (-11 to +2) | 189/200 | -2 (-5 to +2) | 0 / 3 / 8 / 41 | 16.3 | 0.82 |
| the same in Act 3 | 148/200 = 74% (68 to 80) | -4 (-9 to +0) | 192/200 | +0 (-1 to +1) | 0 / 2 / 6 / 44 | 17.4 | 1.05 |
| the same in Act 3, never given back | 146/200 = 73% (66 to 79) | -6 (-10 to -1) | 192/200 | +0 (-1 to +1) | 0 / 2 / 6 / 46 | 22.7 | 0.28 |
| the same at the Rest before Lord Alabaster | 155/200 = 78% (71 to 83) | -1 (-5 to +3) | 193/200 | +0 (-0 to +1) | 0 / 2 / 5 / 38 | 14.6 | 0.28 |

## (b) Stalling

The staller rides on whenever she owes and the feat is not yet on her bar, while the ride leaves her over 40% health and does not wipe her out. It also will not finish a fight it could ride on in.

| Deck | Gods | does not stall | stalls | staller less plain | debts cleared a run (plain / staller) | turn ends ridden | health lost to closing in, a run |
|---|---|---|---|---|---|---|---|
| spin and a splash | plays it out | 162/200 = 81% (75 to 86) | 139/200 = 70% (63 to 75) | -12 (-20 to -3) | 1.9 / 1.3 | 21% / 16% | 22 / 16 |
| all four kinds, drafted for the Groove | plays it out | 163/200 = 82% (76 to 86) | 122/200 = 61% (54 to 67) | -20 (-29 to -12) | 3.9 / 2.5 | 27% / 20% | 21 / 15 |
| all four kinds, drafted for the Groove | counts her deck | 166/200 = 83% (77 to 88) | 115/200 = 58% (51 to 64) | -26 (-35 to -16) | 3.1 / 2.0 | 28% / 22% | 28 / 18 |

## (c) The kinds

No blessings, so that the gods are out of the reading. `splash` is one kind and a little of the others; `one kind only` drafts no other kind.

| Deck | runs won | one kind only | died in act 1/2/3/4 | damage a turn, acts 1/2/3 | share: spin's multiplier | spin cards | flip cards | grind cards | hands cards | no kind and readers | symbols in the deck at the end: spin / flip / grind / hands |
|---|---|---|---|---|---|---|---|---|---|---|---|
| spin and a splash | 118/200 = 59% (52 to 66) | 111/200 = 56% (49 to 62) | 0 / 0 / 1 / 81 | 24 / 84 / 203 | 86 | 4 | 3 | 0 | 2 | 5 | 20 / 6 / 2 / 6 |
| grind and a splash | 126/200 = 63% (56 to 69) | 33/200 = 16% (12 to 22) | 0 / 0 / 4 / 70 | 19 / 49 / 122 | 81 | 4 | 4 | 3 | 0 | 8 | 9 / 5 / 18 / 2 |
| hands and a splash | 112/200 = 56% (49 to 63) | 48/200 = 24% (19 to 30) | 0 / 0 / 35 / 53 | 21 / 60 / 147 | 77 | 4 | 4 | 0 | 8 | 7 | 9 / 5 / 2 / 19 |
| flip and a splash | 73/200 = 36% (30 to 43) | 10/200 = 5% (3 to 9) | 0 / 0 / 45 / 82 | 21 / 60 / 140 | 74 | 3 | 14 | 1 | 3 | 5 | 8 / 19 / 4 / 6 |
| all four kinds, drafted for the Groove | 109/200 = 54% (48 to 61) |  | 0 / 0 / 20 / 71 | 21 / 65 / 168 | 81 | 3 | 8 | 1 | 3 | 4 | 9 / 14 / 9 / 10 |
| an even mix of the four kinds | 132/200 = 66% (59 to 72) |  | 0 / 0 / 4 / 64 | 22 / 67 / 175 | 82 | 3 | 7 | 1 | 4 | 4 | 10 / 12 / 10 / 11 |

The ride, the same runs. Longest ride in a fight is the share of fights by the most turns one line rode.

| Deck | turn ends ridden | longest ride in a fight: 0 / 1 / 2 / 3 / 4+ turns, % | closing-in hits, a run | health lost, a run | symbols lost to decay, of the kinds on the bar | Grip spent, a run | wipe-outs, a run |
|---|---|---|---|---|---|---|---|
| spin and a splash | 24% | 61 / 32 / 4 / 2 / 2 | 36 | 129 | 18 of 41 | 6.9 | 0.04 |
| grind and a splash | 44% | 29 / 37 / 20 / 7 / 7 | 443 | 115 | 58 of 127 | 5.1 | 0.12 |
| hands and a splash | 34% | 38 / 41 / 14 / 4 / 3 | 34 | 164 | 30 of 71 | 9.2 | 0.00 |
| flip and a splash | 32% | 41 / 39 / 13 / 4 / 3 | 46 | 173 | 22 of 73 | 10.4 | 0.04 |
| all four kinds, drafted for the Groove | 32% | 43 / 41 / 10 / 3 / 3 | 49 | 156 | 25 of 76 | 7.7 | 0.04 |
| an even mix of the four kinds | 32% | 45 / 39 / 10 / 3 / 3 | 67 | 132 | 36 of 76 | 6.3 | 0.01 |

| Player | runs won | died in act 1/2/3/4 |
|---|---|---|
| spin, takes none, lands every turn | 0/200 = 0% (0 to 2) | 1 / 0 / 19 / 180 |
| all four kinds, counts her deck, lands every turn | 32/200 = 16% (12 to 22) | 2 / 22 / 66 / 78 |

## (e) Safe play against greedy play

`safe` takes no hard fight and rests at every Rest under 85% health. `greedy` takes the hard fights and fixes a card at a Rest over 55% health.

| Player | beat Act 3 | runs won | died in act 1/2/3/4 | cards | parts | damage a turn, acts 1/2/3 |
|---|---|---|---|---|---|---|
| spin, safe road, takes none | 184/200 | 73/200 = 36% (30 to 43) | 0 / 0 / 16 / 111 | 28.4 | 8.1 | 23 / 75 / 177 |
| spin, safe road, the plain rule | 155/200 | 89/200 = 44% (38 to 51) | 0 / 4 / 41 / 66 | 28.1 | 8.0 | 25 / 92 / 215 |
| spin, safe road, counts her deck | 185/200 | 109/200 = 54% (48 to 61) | 0 / 2 / 13 / 76 | 28.9 | 8.2 | 25 / 89 / 213 |
| spin, greedy road, takes none | 199/200 | 118/200 = 59% (52 to 66) | 0 / 0 / 1 / 81 | 28.9 | 11.1 | 24 / 84 / 203 |
| spin, greedy road, counts her deck | 192/200 | 157/200 = 78% (72 to 84) | 0 / 2 / 6 / 35 | 28.8 | 11.2 | 25 / 100 / 255 |
| hands, safe road, takes none | 86/200 | 38/200 = 19% (14 to 25) | 0 / 1 / 113 / 48 | 29.3 | 7.6 | 21 / 52 / 113 |
| hands, greedy road, takes none | 165/200 | 112/200 = 56% (49 to 63) | 0 / 0 / 35 / 53 | 30.6 | 11.0 | 21 / 60 / 147 |
| all four kinds, safe road, takes none | 120/200 | 32/200 = 16% (12 to 22) | 0 / 0 / 80 / 88 | 32.3 | 8.2 | 21 / 57 / 134 |
| all four kinds, safe road, the plain rule | 122/200 | 105/200 = 52% (46 to 59) | 0 / 7 / 71 / 17 | 31.7 | 8.2 | 22 / 72 / 182 |
| all four kinds, safe road, counts her deck | 140/200 | 117/200 = 58% (52 to 65) | 0 / 7 / 53 / 23 | 32.1 | 8.3 | 22 / 68 / 176 |
| all four kinds, greedy road, takes none | 180/200 | 109/200 = 54% (48 to 61) | 0 / 0 / 20 / 71 | 33.3 | 11.7 | 21 / 65 / 168 |
| all four kinds, greedy road, counts her deck | 175/200 | 166/200 = 83% (77 to 88) | 0 / 1 / 24 / 9 | 33.0 | 11.8 | 22 / 80 / 218 |

## (f) The last park

The placed player starts at Act 4's Rest holding what a greedy run that went well holds: a deck of about 25 cards, 8 of them fixed, 10 parts, six blessings awake, 80 of 85 health. She takes the last two blessings at the Rest and rides for the 8x4. She does not land short of it while she is over 35% health.

| Kit | redeemed Velvet (landed the 8x4) | won the run either way | died at the last park | most symbols on the bar there: spin / flip / grind / hands | turns in Act 4 |
|---|---|---|---|---|---|
| groove | 149/200 = 74% (68 to 80) | 200/200 = 100% (98 to 100) | 0/200 | 11.7 / 14.6 / 11.6 / 9.9 | 2.6 |
| flip | 11/200 = 6% (3 to 10) | 191/200 = 96% (92 to 98) | 9/200 | 14.4 / 28.6 / 6.7 / 5.5 | 4.7 |
| spin | 0/200 = 0% (0 to 2) | 192/200 = 96% (92 to 98) | 8/200 | 30.9 / 7.6 / 2.7 / 5.1 | 4.5 |
| hands | 0/200 = 0% (0 to 2) | 174/200 = 87% (82 to 91) | 26/200 | 12.2 / 5.6 / 3.5 / 30.7 | 6.1 |
| grind | 0/200 = 0% (0 to 2) | 192/200 = 96% (92 to 98) | 8/200 | 13.2 / 4.3 / 27.9 / 3.0 | 7.0 |

| Arm | redeemed | of those, with no line that cleared two | won the run | died at the last park |
|---|---|---|---|---|
| the spin kit, tries two Grooves one after the other (Velvet in front) | 0/200 = 0% (0 to 2) | 0/200 | 192/200 = 96% (92 to 98) | 8/200 |
| the flip kit, the same | 11/200 = 6% (3 to 10) | 0/200 | 190/200 = 95% (91 to 97) | 10/200 |
| the Groove kit, the same | 149/200 = 74% (68 to 80) | 0/200 | 200/200 = 100% (98 to 100) | 0/200 |
| the spin kit, the same, with Velvet NOT in front (the second design's park) | 0/200 = 0% (0 to 2) | 0/200 | 195/200 = 98% (94 to 99) | 5/200 |
| the flip kit, the same, with Velvet not in front | 8/200 = 4% (2 to 8) | 0/200 | 196/200 = 98% (95 to 99) | 4/200 |
| the Groove kit without Again | 150/200 = 75% (69 to 80) | 0/200 | 200/200 = 100% (98 to 100) | 0/200 |
| the spin kit without Again | 0/200 = 0% (0 to 2) | 0/200 | 190/200 = 95% (91 to 97) | 10/200 |
| the flip kit without Again | 1/200 = 0% (0 to 3) | 0/200 | 194/200 = 97% (94 to 99) | 6/200 |
| the Groove kit, the other reading (a second 8x4 after she stands at 1 health) | 2/200 = 1% (0 to 4) | 0/200 | 53/200 = 26% (21 to 33) | 147/200 |
| the Groove kit, the last park without the Ultimate bonus | 108/200 = 54% (47 to 61) | 0/200 | 199/200 = 100% (97 to 100) | 1/200 |
| the Groove kit, the last park with no bonus at all | 0/200 = 0% (0 to 2) | 0/200 | 200/200 = 100% (98 to 100) | 0/200 |
| the Groove kit, never takes the second button: hits her and fights the true last boss | 0/200 = 0% (0 to 2) | 0/200 | 197/200 = 98% (96 to 99) | 3/200 |

Placed at the start of Act 3 with four blessings awake, then playing on (plays it out, eager):

| Kit | beat Act 3 | held eight at the last park | redeemed | won the run | taken by act | cleared by act |
|---|---|---|---|---|---|---|
| groove | 200/200 | 16/200 = 8% (5 to 13) | 9/200 = 4% (2 to 8) | 200/200 = 100% (98 to 100) | 0.0 / 0.0 / 2.0 / 0.7 | 0.0 / 0.0 / 1.6 / 0.9 |
| spin | 200/200 | 0/200 = 0% (0 to 2) | 0/200 = 0% (0 to 2) | 200/200 = 100% (98 to 100) | 0.0 / 0.0 / 0.0 / 0.0 | 0.0 / 0.0 / 0.0 / 0.0 |

Whole runs, from the first fight:

| Deck | Player | beat Act 3 | reached the last Rest with six awake | held eight at the last park | redeemed | redeemed, of those holding eight | won the run |
|---|---|---|---|---|---|---|---|
| all four kinds, drafted for the Groove | the plain rule | 168/200 | 43/200 | 43/200 | 7/200 = 4% (2 to 7) | 7/43 | 160/200 = 80% (74 to 85) |
| all four kinds, drafted for the Groove | counts her deck | 175/200 | 6/200 | 6/200 | 1/200 = 0% (0 to 3) | 1/6 | 166/200 = 83% (77 to 88) |
| all four kinds, drafted for the Groove | plays it out | 171/200 | 28/200 | 1/200 | 1/200 = 0% (0 to 3) | 1/1 | 163/200 = 82% (76 to 86) |
| all four kinds, drafted for the Groove | plays it out, eager | 176/200 | 35/200 | 2/200 | 2/200 = 1% (0 to 4) | 2/2 | 168/200 = 84% (78 to 88) |
| all four kinds, drafted for the Groove | takes every blessing | 89/200 | 12/200 | 89/200 | 2/200 = 1% (0 to 4) | 2/89 | 73/200 = 36% (30 to 43) |
| an even mix of the four kinds | the plain rule | 180/200 | 34/200 | 34/200 | 6/200 = 3% (1 to 6) | 6/34 | 176/200 = 88% (83 to 92) |
| an even mix of the four kinds | counts her deck | 177/200 | 4/200 | 4/200 | 3/200 = 2% (1 to 4) | 3/4 | 171/200 = 86% (80 to 90) |
| an even mix of the four kinds | plays it out | 178/200 | 20/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 169/200 = 84% (79 to 89) |
| spin and a splash | the plain rule | 181/200 | 1/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 117/200 = 58% (52 to 65) |
| spin and a splash | counts her deck | 192/200 | 0/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 157/200 = 78% (72 to 84) |
| spin and a splash | plays it out | 193/200 | 1/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 162/200 = 81% (75 to 86) |
| spin and a splash | takes every blessing | 71/200 | 0/200 | 71/200 | 0/200 = 0% (0 to 2) | 0/71 | 47/200 = 24% (18 to 30) |
| hands and a splash | the plain rule | 112/200 | 0/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 95/200 = 48% (41 to 54) |
| hands and a splash | counts her deck | 158/200 | 0/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 142/200 = 71% (64 to 77) |
| hands and a splash | plays it out | 170/200 | 0/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 150/200 = 75% (69 to 80) |
| hands and a splash | takes every blessing | 17/200 | 1/200 | 17/200 | 0/200 = 0% (0 to 2) | 0/17 | 5/200 = 2% (1 to 6) |
| grind and a splash | the plain rule | 162/200 | 1/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 134/200 = 67% (60 to 73) |
| grind and a splash | counts her deck | 180/200 | 0/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 157/200 = 78% (72 to 84) |
| grind and a splash | plays it out | 183/200 | 0/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 160/200 = 80% (74 to 85) |
| grind and a splash | takes every blessing | 15/200 | 0/200 | 15/200 | 0/200 = 0% (0 to 2) | 0/15 | 11/200 = 6% (3 to 10) |
| flip and a splash | the plain rule | 138/200 | 7/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 121/200 = 60% (54 to 67) |
| flip and a splash | counts her deck | 169/200 | 0/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 139/200 = 70% (63 to 75) |
| flip and a splash | plays it out | 161/200 | 0/200 | 0/200 | 0/200 = 0% (0 to 2) | - | 139/200 = 70% (63 to 75) |
| flip and a splash | takes every blessing | 45/200 | 2/200 | 45/200 | 0/200 = 0% (0 to 2) | 0/45 | 28/200 = 14% (10 to 19) |

## (g) Each blessing, awake from the first fight

A deck of one kind and a splash that takes nothing, given one blessing awake from the first fight: what the blessing alone is worth to that deck, in points of runs won over the same deck with none. 100 dev seeds an arm (about 13 points either way). A god's own deck is in bold.

| Blessing | spin deck | grind deck | hands deck | flip deck |
|---|---|---|---|---|
| Frenzy (Mince) | **89/100, +36** | 87/100, +25 | 82/100, +27 | 73/100, +37 |
| Edge (Mince) | **82/100, +29** | 80/100, +18 | 67/100, +12 | 52/100, +16 |
| Blood In (Mince) | **82/100, +29** | 85/100, +23 | 75/100, +20 | 50/100, +14 |
| Callus (Mulch) | 95/100, +42 | **80/100, +18** | 84/100, +29 | 58/100, +22 |
| Overgrowth (Mulch) | 82/100, +29 | **95/100, +33** | 82/100, +27 | 58/100, +22 |
| Regrowth (Mulch) | 80/100, +27 | **71/100, +9** | 69/100, +14 | 66/100, +30 |
| More (Encore) | 90/100, +37 | 95/100, +33 | 77/100, +22 | **69/100, +33** |
| Again (Encore) | 90/100, +37 | 96/100, +34 | 72/100, +17 | **53/100, +17** |
| Afterglow (Encore) | 89/100, +36 | 85/100, +23 | 72/100, +17 | **59/100, +23** |
| Foresight (Sleight) | 86/100, +33 | 78/100, +16 | **73/100, +18** | 54/100, +18 |
| Loophole (Sleight) | 88/100, +35 | 85/100, +23 | **61/100, +6** | 59/100, +23 |
| Up the Sleeve (Sleight) | 92/100, +39 | 90/100, +28 | **85/100, +30** | 76/100, +40 |
| (no blessing) | 53/100 | 62/100 | 55/100 | 36/100 |

## (k) Each part, held from the first fight

100 dev seeds an arm (about 13 points either way). The number is runs won; the difference is from the same deck without the part.

| Part | Rarity | For | spin deck, takes none | its own deck |
|---|---|---|---|---|
| Bell-Metal Bearings | uncommon | spin | 76/100, +23 |  |
| Flywheel | rare | spin | 72/100, +19 |  |
| Loose Trucks | uncommon | flip | 66/100, +13 | flip deck: 40/100, +4 |
| Skate Key | rare | flip | 59/100, +6 | flip deck: 39/100, +3 |
| Organ-Pipe Trucks | common | grind | 70/100, +17 | grind deck: 72/100, +10 |
| Mossy Ledge | uncommon | grind | 73/100, +20 | grind deck: 72/100, +10 |
| Rusted Coping | uncommon | grind | 69/100, +16 | grind deck: 71/100, +9 |
| Slate Grip Tape | common | hands | 74/100, +21 | hands deck: 54/100, -1 |
| Chalk Bag | uncommon | hands | 71/100, +18 | hands deck: 59/100, +4 |
| Wrist Guards | rare | hands | 74/100, +21 | hands deck: 58/100, +3 |
| Shrine Nose | common | any | 67/100, +14 |  |
| Brass Kicktail | common | any | 72/100, +19 | all four kinds deck: 66/100, +10 |
| Wire Pads | common | any | 74/100, +21 |  |
| Field Dressing | common | any | 69/100, +16 |  |
| Candle Wax | uncommon | ride | 78/100, +25 |  |
| Trench Wheels | common | ride | 69/100, +16 |  |
| Old Tape | uncommon | any | 60/100, +7 |  |
| The Zine | rare | any | 78/100, +25 |  |
| Rocket Trucks | rare | any | 72/100, +19 |  |
| Patchwork Deck | rare | mix | 68/100, +15 | all four kinds deck: 60/100, +4 |
| Warm-Up Wheels | uncommon | mix | 66/100, +13 | all four kinds deck: 65/100, +9 |
| Scorecard | uncommon | gods | 65/100, +12 | all four kinds, counts her deck: 86/100, +4 |
| Cracked Deck | uncommon | gods | 66/100, +13 | all four kinds, counts her deck: 90/100, +8 |
| The Dark Gods' Wheels | rare | gods | 66/100, +13 | all four kinds, counts her deck: 87/100, +5 |
| Bailiff's Receipt | uncommon | gods | 60/100, +7 | all four kinds, counts her deck: 85/100, +3 |
| Hook Bearings | uncommon | gods | 60/100, +7 | all four kinds, counts her deck: 89/100, +7 |
| (no part added) |  |  | 53/100 |  |

## Arms that did not get a turn

Every arm of `arms/final.txt`, `g.txt` and `k.txt` ran.

## What was tried on the way, and dropped

The lines are in `sim/out/k*.out` and `m*.out` (100 dev seeds an arm, about ten points either way) and
`notes-session.md`; the data in `data-tuning3/`. The second design's own list is in `v2/measures.md`.

- **Grip without the halving, at the second design's hits** (`GS_SOAK=0`, before any other change): a spin deck
  taking none won 5 of 100. The foes' hits were lowered to 70 / 85 / 100%.
- **An Ultimate effect for grind, hands and flip** (`GS_ULTG`, `GS_ULTH`, `GS_ULTF`, `GS_ULTFEN`; `gs.pre-noult.py` is
  the simulation with them on). Hands, "riding costs no Grip": the even mix +18 points, the hands deck +32, the spin
  deck +14. Hands, "hits halved while she rides", with grind, "Block stays": at a hard scale spin 44, grind 51, hands
  46, the Groove deck 47, the even mix 66. With neither: spin 25, grind 39, hands 19, the even mix 18. Paid by the
  symbol and not at four (`GS_ULTH=3 GS_ULTG=2`): the even mix 92 to 95 against 86 to 91. Flip, an energy: every deck
  +4 to +6 and flip +10. Flip, no decay at four: flip 20 against 18. All dropped.
- **A flip that saves and stays, as in the second design:** kept as the switch above; the attack's measure of it
  (decay takes a quarter of what it could) is in section 8.7 of DESIGN.md beside the new one.
- **Bigger, softer foes** (health ×1.6, hits ×0.75) to lengthen fights: the order of the decks did not change.
- **A spin past the 720 worth three quarters or a whole** (`GS_PAST=3`, `4`): the spin deck 79 and 91 against 61 to 67.
  His half was kept and spin cards were given bigger numbers instead.

## What the simulation cannot answer, and what would

- **Levels.** Only differences between arms are readings. The built engine's own forks job (`state.md` 7.1) gives
  levels.
- **A person's stall.** The staller here is a rule. Whether a person finds a foe that makes waiting beside a Bailiff
  cheap needs the built foes.
- **The map.** The road is fixed, so routing the Bailiff's first visit to a soft fight, or routing to more Rests, is
  not played.
- **The whole pool.** 74 cards of 150 and 26 parts of 48 were played.
- **The foes' special moves** against a bar and against Grip, and the two foes that call a Bailiff.
- **Whether the screen makes the price plain.** Only a person can say.
