# T3 r3 p0 revise: notes

Lane: `yard-trunk-lanes/gameplay`, branch `yard/delve/T3`, head bd59cf722 at start.
Late notes read at start: LN1 to LN61.

## What this round is

- Base: `run/results/T3/r2/` (the course). The owner's words keep it (LN48: "the mechanic stands").
- Mine by late note: LN48 (names and the starter only), LN50 (new world's names; the starter's scaler as LN44 asks),
  LN51 (the scaler: decide; two drafted decks that beat the bare starter), LN52 (first hand holds built things from
  act 2 on: take or not), LN53 (the dark needs an answer a player can see and would use).
- What changed before: T2 r3 (*The King Below* replaces *The Buried Sun*), T6 r5 (voxel look).

## Log

- Read brief, worker.md, late notes, r2 report, T2 r3 report.
- Late notes re-read before this append: LN1 to LN61, none new.
- Read the mechanic's document whole (1,538 lines), story sections 5, 6, 7.4, 11, 12, the balance read (READ.md), the
  module (kinds.ts, types.ts, work.ts, value.ts, tuning.ts), T6 r5's report.
- The throwaway sim (`synthesis/sim.ts`) is two stages behind the built module: no Cairn, Drive Home, snaps or closed
  forks. The scaler is measured on the real module instead, with the balance read's own tool (`drive.ts`), in a scratch
  copy of the lane's `yard/` (no file of the lane's modules is changed). Probe switches added in the copy only.
- Baseline reproduced: the read's strong player (beam 60, ore x3, Drive Home forged first, no card), Hard, dev 0-199:
  64.0% (128/200), the read's number. Newcomer's and expert's Act 1: 54.6% and 58.2%, the read's.
- DEFECT of the measuring player (the read's finding 9): `value.ts` prices what stands over the turns left from the
  foes' health AFTER the Work, so a row that hits harder lowers the leaf. Under a rule that pays for standing things it
  stalls in 32 to 56 runs of 200. Probe fix (player only): what stands is worth at most half the foes' health at the
  leaf's price (`standCap` 0.5). As built: 63.5% against 64.0% (+15/-16), 0 stalls against 1. All arms below use it.
- Scaler candidates, the bare starter, Hard, dev 0-199 (Act 1 / Act 2 / win):
  as built 98.0 / 93.0 / 63.5; edges fired before it (the read's change 1) 64.5 / 42.5 / 12.0;
  M + M a thing standing on the course 91.0 / 70.5 / 24.0; M + 2M a thing 99.5 / 94.0 / 69.0;
  2M + M a thing 99.0 / 94.0 / 66.5; raisers x2 98.5 / 95.5 / 68.5; things to its left x2 99.5 / 94.5 / 70.0.
- First minute (fork fell-turn's runner, Hard, 700 fights; line (a) >= 44.8%, (b) < 8%): as built 47.9 / 2.7;
  M + 2M a thing 45.3 / 2.4; to its left 45.4 / 2.3; 2M + M 43.6; M + M 41.8 (Tor 20%); edges 40.1 (Tor 5%);
  raisers x2 45.6. A leaf term I tried for standing things (each adds to a Drive Home drawn later) made the player
  overbuild and read (a) 39.9: dropped, the module's value needs no new term for the rule.
- Newcomer / sim expert Act 1 (Hard, dev 0-499): as built 54.6 / 58.2; M + M a thing 29.2 / 16.2;
  M + 2M a thing 64.6 / 66.0; 2M + M 51.4 / 45.8.
- DECIDED: Drive Home hits M, and 2M more for each thing standing on the course. Reasons: the count is a block
  each (P1), not the row (LN44); Act 1 holds for the strong player and the first minute's lines hold; M + M breaks
  both; the read's change 1 breaks Act 1 (Tor 5%).
- LN53: a Lampstone leaves its block after its Work in every place. Light laid, reference player, Hard, 20 dev seeds:
  the Old Country 25.4% -> 96.0% of fights (0.8% -> 88 to 98% for decks whose light is a Lampstone), health a fight
  59.0 -> 59.8 (never laid: 59.0); the caves 58.4% -> 80.2%, health 32.7 -> 31.9 (never laid 35.5).
- LN52: first hand 3 below the meadow: as built 63.5 -> 83.0 (+46/-7); with the new scaler 65.5 -> 89.0: the bare
  starter is dealt its three built things, which are now the scaler's count. A wall first below: 63.5 -> 77.5. NOT
  taken at this stage; both numbers handed to A2 and A4 (LN45 (2)).
- Decided package (scaler + lamp), drafted decks against the bare starter, confirm seeds 0-499, paired:
  bare 66.4% [62, 70]; + Raise the Fold 75.0% (+89/-46); + Brace 72.8% (+71/-39); + both 77.2% (+103/-49).
  As built with the same player: bare 68.6%; + Fold 77.8% (+94/-48); + Brace 72.4% (+70/-51, not beyond noise).
  So the read's "no drafted deck beats the bare starter" was partly its player's stall.
- Lost and remade: on a case-blind disk `C-x.jsonl` overwrote `c-x.jsonl` (the first 200 confirm seeds of seven arms);
  rerun as `k0-*`, same numbers as first printed.
- Dev-pool lifts of 12 to 15 points for one card did not all hold on the first 200 confirm seeds (Fold +1.5): the
  500-seed confirm pool is the reading.
- Correction to my own reading: the read's (unmended) player's stalls under the package come from the LIGHT rule,
  not the scaler. Unmended, dev 0-199: as built 64.0% (1 stalled); + lamp leaves everywhere 47.5% (40 stalled, 53 runs
  end at fight_18); scaler alone 67.0% (1); scaler + lamp 46.0% (38). Unmended + a drafted Fold: 43.5% (the read's own
  row) against 76.5% mended. So the read's "no drafted card lifts it" is its player.
- Example fight checked by playing chosen rows on the module (probe/row.ts): Cairn, wall@2, Drive Home then Swing
  Through, Drive Home wins on turn 2 at 70; the reference player's wall@3 wins on turn 3; Pick, Pick, Drive Home, wall
  costs 24 and fells nothing.
- Document: renamed by script (scratch rename.py), then hand edits section by section (scratch b1..b9.py, each edit
  asserted to match once). Files in the lane: docs/yard/delve/mechanic/synthesis.md; synthesis/r3/ (probe.patch,
  run.sh, locked.ts, fm.ts, light.ts, trace.ts, acts.py, collect.py, results-r3.json, example-r3.txt).
- Late notes re-read before this append and before finishing: LN1 to LN61, none new.
- More arms for the record (dev 0-199, mended): with Temper 49.0%, with a prop 48.5% (the player cannot play them);
  a wall first below the meadow under the rules 79.0%; three built things 89.0%.
- Asks filed: T3-moves-order, T3-lamp-beside (both to graphics; no stage named yet).
- Report written: run/results/T3/r3/p0/revise.md.

## State at the end

- Lane: `docs/yard/delve/mechanic/synthesis.md` modified; `docs/yard/delve/mechanic/synthesis/r3/` new (11 files).
  No code changed; nothing committed; no process left.
- The scratch copy of `yard/` with the probe is in the session's scratchpad and can be thrown away: `r3/run.sh` says
  how to remake it.
- For whoever goes next (T4): section 16.1's list of six, then the first-minute soak's two lines under the rule
  (45.3% and 2.4% on Hard in the probe, half a point over the line), and mend `value` before reading any gate.
