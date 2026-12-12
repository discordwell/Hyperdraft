# T7 r8 p0: premise (notes)

Lane: yard-trunk-lanes/graphics (branch yard/beast/T7, at 7464bbf61, clean at start).
Scratch: yard-trunk-lanes/beast/scratch/T7/r8/p0/premise.

## Start (late notes read: 57 rows, LN6 to LN169)

- The gate that failed twice (r6, r7; also r3 to r5): the band `art.screens`. Every gate check passes.
- r7: 36 faults. 25 fight/run screens over the figure-band line, 11 scenes under the scenes' hue line.
- The line: `docs/yard/beast/style/references.json` `accepted.screens`: the FIRST game's three accepted fights
  (art-runs/yard-noir/review/b-quiet/img/*.jpg), "carried until the owner accepts a composed screen of beast's".
- r4's probe: stage hidden 5.1 to 7.3 at 1920; plates hidden 10.6 to 13.5; as drawn 12.3 to 15.9. Line 10.5.
- LN169 names the assumption and the probe: the screens with cage bars and plates off, read by the same check.

## Plan

1. Write the assumption. 2. Probe: what the line was read from (look at the three accepted screens, what stands in
rows 430 to 880), the style's own kept screens read by the same check, beast's screens with cages and plates off.
3. Report; step_back if the assumption is false.

## Offline readings (scratch `read.py`, the check's own measure.py; late notes read again: 57 rows)

- Sanity: the three accepted screens read 10.55, 9.83, 9.90 at 1920: the line reproduces.
- The gate's numbers reproduce from final/gloss/screens (boss 12.97, caged 13.33, cells 16.28, eyes 12.34, run 10.88 at 1920).
- `boss`, `eyes` and `run` hold no cage at all and are over the line at all five sizes. So cage bars are not the cause there.
- r4's "cages" arm hid `[data-cage-drawn],[data-cage-of]`; neither is on any composed screen. The bars on `cells` are
  `[data-held-door]`, on `caged` the painted caged pose. So the cage bars were never taken out by any round.
- Band split by rows (430-580, 580-730, 730-880) at 1920:
  accepted (noir): 8.1 / 7.9 / 15.7. T6's kept Deep Cells fight @2560: 11.4 / 12.3 / 6.6. T7 eyes: 11.8 / 13.8 / 11.4.
  The style's figure rows read about half again the accepted screens' figure rows at T6 already. T6's mock kept the
  band's bottom third nearly empty (hand below row 880, small health bars), which is how it passed.
- delve (the second game, the same shell, plates and hand in the band) passes the same line at 7.1 to 10.4.

## Next: browser probe, arms none / plates / doors / ln169 (plates + doors) / bare (stage alone)

## The probe (late notes read again: 57 rows, last LN169)

`probe.sh` in scratch: `games/beast/art/screens.ts --out <scratch> --no-check --hide <selectors>`, build index.html
a0b7fd644190, five sizes, read by `table.py` with the check's measure. `table.txt`, `band.json`.

- none: 0 of 25 inside the line (reproduces the gate).
- doors (`[data-held-door]`, the cage bars the page draws): 0 of 25. Moves `cells` by 1.1 to 1.9 points, nothing else.
- LN169's arm (plates and cage bars off): 7 of 25 inside, 18 out.
- bare (plates, doors, hand, captions, chips, pen, rule hidden; the foot fade kept): 18 of 25 inside. Out: cells at
  1024 and 1440, run at all five.
- calm (plates on the page's dark ground, rough): saves 0.5 to 1.9, 0 of 25 inside.
- The painted cage (`caged`) reads inside the line in the bare arm at every size.
- First bare run hid `[data-player-foot]` too: it is a fade over the stage's foot, and hiding it added edges. Dropped.
- JPEG is no factor: beast's screens saved at quality 75 to 95 read within 0.15 of the PNG.
- Figures' feet stand at crop rows 635 to 718 on the shell's page: 161 to 244 of the band's 450 rows are under them
  (plates, rule, hand top). On the accepted screens the figures stand to about row 870.
- The lane lacks the trunk's b2fa0ba08 (`kept?: true`): LN169 (1) cannot be done in this tree; it is the next round's.

## Verdict

The rounds' assumption (the cage bars are what put the band over; it is the game's subject, so it is carried) is false.
LN169's reading of it (the line is wrong because no cage was on it) fails its own test. No step back: the kept
style's own screens pass the line; the slice's page under the figures' feet is what left them.
- Report written; late notes read last: 57 rows, last LN169. Lane unchanged. Ask T7-band-under-feet filed.
