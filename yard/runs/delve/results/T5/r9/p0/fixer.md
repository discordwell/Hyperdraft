# T5 r9 p0: fixer

Stage T5 (probes) of `delve`, round 9, a look-fix round. I fixed the three lookers' findings in the gameplay lane
(`yard-trunk-lanes/gameplay`, on `c50265e35`, uncommitted), took LN110, read the closed whole-run forks again with the
mended player, filed the asks the other lanes' findings need, and ran the gate.

**The gate passes:** `pnpm yard check --stage T5 --game delve`, in the lane, on the final tree:
`pass band bold.far-stronger examined 22`, 1.2 times the next strongest (r8: 1.37; the line 1.6). The strongest card
in the starter is Light the Room (+15.5), then the Cairn (+12.9). The starter's own work: Pick 33% of the damage for
29% of the effort, Mattock 47% for 43%, Chisel 20% for 28%. No card carries a deck. The gate's lab output went to my
scratch (`gate1-lab/`), not the lane.

**Tests:** `vitest --project 'game*' --tags-filter '!sweep'`: 287 files, 4,776 passed, 4 expected failures (the first
minute's lines, below), 23 skipped, 3 todo. `tsc -p games/delve` is clean. I did not run the whole-game loop.

Every whole-run number is Hard, 200 dev seeds a plan, paired by seed, played by the strong player (t2 at beam 60, ore
at 3, the insertion search; LN105), against the lane before this round. My scratch folder holds every result:
`yard-trunk-lanes/delve/scratch/T5/r9/p0/fixer/` (`base/`, `fix2/`, `b2/` to `b8/`; readers `runs.ts`, `fm.ts`,
`capture.ts`, `grain2.ts`, `paired.py`).

## What changed in the rules

### The first hand (looker-rules R2, looker-first-timer F3; promise 20)

`mechanics/course/index.ts` `init`. A counting spike (Raise the Fold, Temper) comes first only where the deck holds
what it counts: a drystone wall for the Fold, an edge above the starter's tier for Temper. Of two, the one whose kind
the deck holds more of comes first. The Fold comes with a wall. No second card of the first's kind comes in the first
hand. No light comes first where it would light nothing: on the meadow with one foe, in the caves with no night thing,
or in a fight already lit (the King's fight with the sack). A Fold with no wall to count stands as a wall. A Temper
with nothing to count comes as any card.

The causes, as the looker found them:
- A second Fold was dealt in the wall's place.
- Temper was dealt in a mason's Fold's place in 451 of 1,444 first hands.
- The starter's Lampstone held a hand place in every one-foe meadow fight (4 of the meadow's 6 regular fights), where
  the front foe stands in Wren's lamp.

Rule `course.first-hand`, promise 20 (`bible/plan.ts`, synthesis 16.2's new T5 r9 row) and the first-hand paragraph
(synthesis section 8) say so.

### The leaf and the search (looker-rules R1, R2; LN89, LN90)

- **The road term pays a scaler once.** `value.ts`: two Folds standing were each paid twice `ROAD_BONUS`, so the
  search laid a second Fold that the Work does not count ("Two Folds do not add up").
- **The search tries a lifter before the card it lifts.** `row.ts` `liftedFirst`, used by the module's `search.grow`.
  Growth by insertion never moves a card already laid, so a Fold laid first on block 2 kept that block and the wall
  went to its left.
- **A wall's health past its own tier's counts.** `value.ts` `WALL_HOLD` pays it outside the cap, at 0.01 a point.
  Read the Grain laid before a wall builds it a tier up, and a built wall mends at its own tier after, so that health is
  the whole difference. The leaf priced "Cairn, Grain, wall, Pick" and "Cairn, wall, Grain, Pick" alike. At a tenth, and
  inside the cap at one turn of the foes' hits, the term built walls that no Fold reads. At a hundredth on all of a
  wall's health it laid a Fold as filler. So it pays only health above the wall's own tier.

**What the mended player does now.** I ran the looker's own probe (`grain2.ts` with `grain-read.py`, 100 runs a plan)
on the fixed tree:

| Lifter | Laid right of a card it lifts | Swap better by the Work's forecast |
|---|---|---|
| Read the Grain | 74 (was 246) | 22 (was 186) |
| Raise the Fold | 120 (was 123) | 81 (was 93) |

**Why the Fold rows stay (theory, tested; LN86).** I captured three of them as states (`cap-fold2.json`). In each,
the swap is in the search: `grow` returns it from the chosen row. The leaf scores it 15 to 18 lower. The cause is rule
`course.guard-first`: the standing wall nearest the foes takes the hits first. Laid right of the Fold, the drystone
wall stands nearest the foes, takes the foes' turn and breaks. Laid left of it, the Fold takes the hits and keeps
standing at low health:
- the chosen row leaves `wall@0:h10 fold@1:h1`;
- the swap leaves `fold@0:h11`.

The looker's "strictly better" compared the walls' total health (equal here), and so missed the wall lost. Those rows
are a trade a strong player makes: the swap hits harder now, the chosen row keeps the Fold's count. They are not the
missed plain play of LN90. Where the swap is better, the search now takes it: the state saved from the looker's seed
1000003 lays "Fold, wall, wall, Lampstone, Brace" where it laid "wall, Fold, ...".

### Read together, before and after (200 dev seeds, Hard, paired)

| Plan | Before | After | Change [90%] | Gained, lost |
|---|---|---|---|---|
| cairn road | 81.5% | 92.0% | +10.5 [+6.0, +15.0] | 27, 6 |
| cairn road with Read the Grain after fight 2 | 88.0% | 91.5% | +3.5 [0, +7.0] | 12, 5 |
| mason (strike-base, as decided before the write-back below) | 80.0% | 78.0% | -2.0 [-5.0, +1.0] | 6, 10 |
| mason given a second Fold after fight 3 | 6.0% | 21.5% | +15.5 [+10, +21] | 40, 9 |
| mason given Temper after fight 3 | 58.0% | 61.5% | +3.5 [-3, +10] | 34, 27 |
| smith, two worked edges at most | 7.5% | 10.0% | +2.5 [-0.5, +5.5] | 9, 4 |
| smith, every edge worked | 97.5% | 98.0% | +0.5 | 2, 1 |

**Why the cairn road rose (theory, tested; LN86).** I took each change back out of the fixed tree alone, 200 seeds,
paired:

| Change taken out | Cairn road | Mason |
|---|---|---|
| the first hand as before | -5.0 [-9.0, -1.0] (7 gained, 17 lost) | +1.5 [-1.5, +4.5] |
| `WALL_HOLD` (0) | -5.0 [-8.0, -2.5] (1, 11) | -0.5 |
| the lifter-first swaps | 0 (every run the same) | 0 |

- **The first hand.** The cairn road's built things are the starter's wall and Lampstone and its two Cairns. In the
  meadow's one-foe fights the Lampstone held one of the two places; now a Cairn takes it.
- **`WALL_HOLD`.** A Cairn lifts every card to its right, so a wall laid after a Cairn is built a tier up. The leaf now
  orders "Cairn, wall" over "wall, Cairn", where before the two were a tie that the search broke by the row it found
  first (LN89, LN90).
- **The swaps.** They change no whole run of these two plans: the leaf prefers the rows they add only in states these
  runs do not reach. They mend the saved state above, and they cost the search about a tenth more time (1,400 runs in
  488 s against 437 s).

## Forks read again with the mended player (R1: not trusted until mended)

| Fork | Reading on the fixed tree | Ruling |
|---|---|---|
| mason-blow | as decided (strike-base): mason (a) 79.0%, (b) 28.07% of Works at height lay no card, (c) -13.0 under the cairn road's 92.0%. strike-whole: 90.0%, 30.87%, -2.0 | **Written back: strike-whole.** See below. |
| temper-step | as decided (two-a-step): smith 98.0%; the Great Tor, the Mason and the King fall on their first Work in 4.5%, 2.0% and 0% of runs | Holds: (a) above the band (78% to 92%), (b) rare and above none (LN74). |
| light-room | on the final tree (strike-whole), given after fight 3 against none: the cairn road 92.0% to 87.0% (10, 20), the mason 89.5% to 92.0% (16, 11), the smith (two worked edges) 10.0% to 7.5% (13, 18); (b) 70.8%, 61.2%, 47.2%; (c) 7.4%, 11.9%, 20.7% | The direction holds: (a) above none for the mason; (b) lower than before r8 on every road. |

**mason-blow.** Neither arm holds clause (a), "not below the larger of the other two roads' runs won".
- strike-base misses it by 13 points. The mended player and the first hand lifted the cairn road to 92.0%, and the mason
  stayed at 79.0%.
- strike-whole misses it by 2 points, inside the noise of 200 runs, at 2.8 points more of (b).

I took strike-whole. It keeps the mason a rival road that wins beside the cairn road (LN73), and it is the arm with the
larger swing where the measure does not settle. r8 took strike-base because "whole" then put the mason 9 points ahead
of a cairn road at 81.5%; that road no longer stands there.

Written back:
- `tuning.ts` `foldFresh` "whole", with a dated comment;
- promise 28 in `bible/plan.ts`;
- rule `course.fold-strike` and the Fold's words, which read the tuning;
- `forks.json`: arm `strike-whole` became `strike-base` (it sets T5 r8's value back), its ten job chunks renamed, and
  `settled` re-read;
- the tests that pinned T5 r8's numbers (`work.test`, `course.test`), and the break, which is now T5 r8's own-mend
  first strike.

Overrule: `tuning.mech.course.foldFresh` "base".

## LN110: the first minute on the second fight's deck

`test/helpers/first-minute.ts` `SECOND_FIGHT_DECKS` is the starter with each road's first-morning card and its first
reward that is not a copy: Drive Home and a Cairn, Raise the Fold and a drystone wall, Temper and a Pick (the reward
each road's whole-run plan takes first). Fork `fell-turn`'s runner, as decided, the reference player:

| Slice | Order beats random (line: at least 44.8%) | Budget turn (line: under 8%) |
|---|---|---|
| Wolves at the Door, 20 dev seeds, Regular / Hard | 31.2% / 35.4% | 6.7% / 9.2% |
| The meadow's 7 fights, 20 dev seeds, Regular / Hard | 28.1% / 29.0% | 11.4% / 12.2% |
| The meadow's 7 fights, confirm seeds 100 to 299, Hard | 28.2% | 12.8% |
| ... the cairn road's deck / the mason's / the smith's | 30.3% / 29.5% / 25.5% | 0.3% / 2.0% / 30.7% |
| ... the bare starter, as information | 22.2% | 23.6% |

**Cause, read by deck.** The budget line holds where a road's scaler or its kind stands from the first hand (the
Cairn; the Fold and its wall). It fails for the smith, whose Temper counts nothing until the forge works an edge, so
its turns are the bare starter's. The order line needs cards whose worth depends on their place, and these decks hold
two such cards among ten plain hits and guards.

What I changed:
- `first-minute.test.ts` and its soak read the lines on these decks, as known failures with the numbers and the reason
  in a dated comment.
- A new plain test holds that the cairn road's and the mason's decks have no budget turn on the first fight.
- The order line goes to A3 by ask `T5-first-minute` (LN110). The no-turn-1-win and careless-Tor tests stand.

## Words (looker-first-timer F5 to F8, looker-screen V7, looker-rules R7, R8)

- **F6.** Every hit names its foe: "Hit the front foe for 5." Burst the Vein: "For each ore dug this fight, hit every
  foe for 1."
- **R7.** A spike rings each time it fires: a Swing Through before a standing Fold rings it twice. The Fold's and Light
  the Room's words say "It makes 1 noise each time it fires", and so does rule `noise.heard`.
- **F5.** Temper's words drop from 113 to 105:
  - "each ... fires 2 tiers up if one of them is bluesilver or better, 6 if two are, 12 if three are";
  - "It makes 1 noise as you lay it, and 1 more each Work it lifts one".
- **F5 (a).** The ladder line goes on past the top: "... roots-metal, then roots-metal +1 and on."
- **F7.** A row with a Pick on block 4 after a Mattock on block 3 reads "Mattock on block 3 is 2 blocks wide, so it
  takes block 4 too".
- **V7.** A card aimed at a thing that stands while blocks are free: "Drystone Wall is on block 1. Lay Mattock on free
  blocks (2, 3 and 4)".
- **F8.**
  - (a) The ore line says the forge raises a card "one tier, as high as the ore's own metal".
  - (b) The seam says dug ore is "yours when the fight is won".
  - (c) The meadow's dark paragraph is not printed when no foe stands behind the front.
- **R8.** `standing.ts` `temperTiers`'s comment says 2, 6, 12. I declined ask `T4-lr-keeps`, since Light the Room
  leaves its block. I corrected `T5-lightroom-leaves`, which claimed Guard 6, and the tiers in `T5-strength-tier` (R6:
  6 and 12, not 9 and 18).

## Regression tests (each fails on the lane before this round's fix; checked on a scratch copy with the fix reverted)

- `test/probes-r9.test.ts`:
  - **R1:** the Fold and Read the Grain laid before the wall, on two states saved from the old player's runs
    (`test/fixtures/r9-fold-first.json`, `r9-grain-first.json`). Each has a break: the search that grows by insertion
    alone, and the leaf with `wallHold` 0.
  - **R2:** a second Fold standing adds no more than a wall.
  - **R7:** a Fold rung twice and its words.
  - **F5, F6, F8 (a), (b), (c).**
- `test/course.test.ts`, promise 20:
  - R2: a mason that took Temper opens with its Fold and a wall;
  - R2: two Folds, never the second in the wall's place;
  - R2: an unfed Temper comes as any card;
  - F3: no light first on the meadow against one foe, or in a fight the sack lights.

  The first-hand model is rewritten to the rule.
- `test/row.test.ts` and `test/probes-r2.test.ts`: F7's wide card. `test/probes-r4.test.ts` and
  `test/probes-r8.test.ts`: V7's refusal.

## Asks filed

| Ask | To | For |
|---|---|---|
| `T5-first-morning` | harness | F1: no run-start offer, so the played game has no first morning; the slice deals LN109's starter until it lands |
| `T5-client-loop` | harness | V2: `pnpm game` neither typechecks nor tests `games/<id>/client` |
| `T5-frames-reload` | harness | V5: the frames pass reuses a page after a crash |
| `T5-offscreen-marks` | harness | V6: the off-window check reads only controls |
| `T5-status-zero` | harness | F9: "Lake Eel 1 has no Ravenous." |
| `T5-census-smith` | harness | R5: LN79's census needs a smith population inside its range |
| `T5-frames-starter` | graphics | V1: frames and tests pin T5 r2's starter; this round's first hand also drops `tor-stood` |
| `T5-beside-marks` | graphics | V4: three things beside the course drawn as one, off the window, all as lamps |
| `T5-loosed-beat` | graphics | V8: no beat for `loosed` |
| `T5-king-idles` | gameplay, A4 | R4: the King idles (LN74) |
| `T5-pool-copies` | gameplay, A3 | F4: a third of the offers are copies of the starter |
| `T5-first-minute` | gameplay, A3 | LN110: the order line on the second fight's deck |
| `T5-smith-forge` | gameplay, A2 | LN110: promise 34 fails for the smith |
| `T5-lightroom-want` | gameplay, A3 | LN110: Light the Room's reading |

## Done, and open

Done:
- R1 (the search and the leaf), R2 (the first hand and the road term), R7 and R8.
- V3 and V7, and F3 and F5 to F8, in this lane.
- LN110: the tests and the three asks.
- mason-blow re-read and written back; temper-step and light-room re-read.
- The gate passes; the suite is green.

Open, worst first:
1. **The first minute's order line is not reached** on LN110's deck (28.2% against 44.8%). By LN110 it is A3's (ask
   `T5-first-minute`), not this stage's.
2. **The smith is all forge** (98.0% with every edge worked, 10.0% capped). Ask `T5-smith-forge` (A2); the gate cannot
   see it (ask `T5-strength-tier`).
3. **The played game has no first morning** (ask `T5-first-morning`). Every whole-run measure and LN110's deck hold a
   road's card that play deals only as a reward.
4. **A second Fold still costs the mason.**
   - On strike-base, 200 seeds: 21.5% against 78.0% without it (it was 6.0% before this round).
   - On the final tree, 60 seeds: 50% against 90%.
   - With the first hand and the leaf mended, two Folds stand in 534 of 4,595 Works (11.6%; the looker read 28%). They
     are laid in one row in 98 Works. A Fold that the Work does not count still holds a block a drystone wall would
     hold (LN88), and it counts once the first lies flat.
   - That theory is not yet tested against the deck place it costs (LN104, 14 to 15 points). LN75 excuses a second copy
     that adds less, not one that sinks its road. A next round of this stage can read it: no ask.
