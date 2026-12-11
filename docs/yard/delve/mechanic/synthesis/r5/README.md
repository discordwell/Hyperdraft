# Round 5's measures (synthesis.md, section 13.14)

Nothing here is the game's code. The lane's module is as T4 round 3 built it; T4 builds round 5's rule from
`synthesis.md` section 16.0.

## What is here

- `probe.patch`: the switches, on the lane's module as it stands (`yard/games/delve/mechanics`, `content/foes.ts`,
  and `yard/notes/delve-balance/drive.ts`, which records each hit under the card that fired it). Every switch is off
  by default, so the patched copy plays as built. It holds draft-1's switches (round 5, `out/probe-r5.diff` in that
  seat's scratch folder) and the synthesis's: a count's numbers by list (`driveSteps`, `foldSteps`, `temperSteps`),
  Temper's row count (`temperCounts` "chisels" with `temperKind` "chisel", "brace", "edge", "forged" or "placed"),
  `temperRings`, `foldFresh` (true: the base mend; "full": a whole mend), and `toppleFold`.
- `X.json`: the decided rule as switches. `draft-1-rule.json`: draft-1's rule.
- `arms.jsonl`: every whole-run arm, one line an arm: its rule, seeds, take list and seed deck, runs won and acts
  cleared with 95% intervals, stalled runs, and each road's share of the health taken off foes (all runs, and wins).
  Arms named `A-` to `H-` are dev seeds 0 to 199; `Xc-` and `Bc-` are confirm seeds 0 to 199. `B` in a name is the
  module as built.
- `routes/`: `pnpm discover:routes` as the trunk has it (filler read hand by hand), seed 1, under draft-1's rule,
  under the Chisel count with Temper beside the course, under the Brace count, and under the decided rule.
- `trace/`: the example fights of section 9.0, in the engine's own lines.
- `probe/`: the scripts. `arm.py` runs one arm; `rule.py` lays keys over a rule; `routes1.sh` runs the routes
  measure; `batchA.sh` to `batchX.sh` are the batches as run; `trace5.ts` (draft-1's) tells one fight.

## To remake them

With `S` a scratch folder outside every checkout:

1. Copy the lane's `yard/` to `S/copy/yard` without `node_modules`; link the lane's `node_modules` beside it and copy
   each `packages/*/node_modules` (they hold the workspace links). If the lane is behind the trunk, lay the trunk's
   `yard/packages` and `yard/harness` over the copy, so the routes measure is the trunk's.
2. From `S/copy`: `patch -p1 < probe.patch`.
3. Put `probe/locked.ts` and `probe/trace5.ts` in `S/copy/yard/probe/`, the other scripts in `S/probe/`, and
   `X.json` and `draft-1-rule.json` (as `H.json`) in `S/out/`.
4. `sh S/probe/batchX.sh` runs the decided rule's ten arms on confirm seeds and the routes measure, about an hour
   at two workers on a busy machine. Each job holds its slots of the worker lock.

## What reaches the module

`T3R5_COURSE`, a JSON object in the environment, is laid over the course's tuning, so a tool with no `--set` (the
routes measure) reads a rule without a file changing between arms. `T3R5_FELL` and `T3R5_PLACE` size foes; no arm
of the synthesis uses them.

## The whole-run footing

`drive.ts --beam 60 --ore-share 3`, Hard, 200 runs an arm. The forge raises the wall early in every arm (draft-4's
finding), then the road's own scaler. Each road's deck starts from its seed, added to the starting deck:
a Cairn; Raise the Fold and a Drystone Wall; Temper and a Chisel at bluesilver.
