# Round 6's measures (synthesis.md, section 13.15)

Nothing here is the game's code. The lane's module is as T4 round 3 built it. T4 builds round 6's rule from
`synthesis.md` section 16.0.

## What is here

- `probe.patch`: the switches, on the lane's module as it stands (`yard/games/delve/mechanics`, `content/foes.ts`,
  `yard/notes/delve-balance/drive.ts`). It holds round 5's patch whole and round 6's on top. Every switch is off by
  default, so the patched copy plays as built.
- `rules/`: each rule as switches. `X.json` is round 5's decided rule. `Y.json` is round 6's. The others are the
  candidates that were measured and not taken (`Yc.json`: Drive Home counts only Cairns that stood as the Work
  began; `R4.json` and `R6.json`: Drive Home's blow carries on; `R5.json`: every built thing in the first hand below
  the meadow; `V1`, `V5`, `V6`: the mason's first strike at other sizes).
- `arms.jsonl`: every whole-run arm of the round, one line an arm: its rule, the player's switches (`env`), seeds,
  start, grants, the cap on worked edges, runs won and acts cleared with 95% intervals, stalled runs, the bosses
  felled on a first Work (`boss1`, % of runs: the Great Tor, the Mason, the King), what stood (`st`), each road's
  share of the health taken off foes, and the seeds won (`wonSeeds`, for pairing).
  - `yp-*`: rule Y, the planning player, confirm seeds 0 to 199. `ys-*`: the same arms with round 5's player.
    `ycp-*`: `Yc.json`. These are the arms section 13.15 prints.
  - `d-`, `r1-`, `x-`, `p0-`, `p15-`, `r3-`, `r4-`, `v1-` to `v6-`, `z10-`, `z15-`, `a5`, `a6z`, `k*`: the work, on dev
    seeds. `notes` in the run folder says what each batch asked.
- `probe/`: the scripts. `arm.py` runs one arm. `y.sh`, `y2.sh` and `y3.sh` are the decided rule's batches as run.
  `grid.py` prints a batch with each arm paired by seed against the arm before it. `locked.ts` holds the worker lock.

## What round 6 adds to the probe

- **The course** (`T3R5_COURSE` keys): `firstHandSpike` (the first hand deals a spike before any other built
  thing), `firstHandBy` (the first hand's count by place), `temperWaits` (Temper lifts nothing in the Work it is
  set), `driveThrough` (what Drive Home has left when a foe falls goes on to the next), `driveStood` (Drive Home
  counts only Cairns that stood as the Work began). `foldSteps` (round 5's) gives the Fold's steps by walls.
- **The player** (environment; the leaf, not a rule): `T3R6_WAVETERM=1` prices a written wave still to come as foes
  already in the room. `T3R6_ROADBONUS=n` adds n at the leaf for each Cairn or drystone wall standing and twice n
  for a Fold or a Temper, outside the mend's cap. `T3R6_DRIVETERM` sets the weight of round 4's term.
- **The driver** (`drive.ts`): `--grant kind@tier:N` (a card joins the deck once N fights are won), `--worked-cap K`
  (the forge raises no further edge to bluesilver once the deck holds K worked edges, and the bot is shown no
  raise), a record of what stood in each fight, and `DRIVE_TRACE_FILE` (the trace goes to a file).

## To remake them

With `S` a scratch folder outside every checkout:

1. Copy the lane's `yard/` to `S/copy/yard` without `node_modules`; link the lane's `yard/node_modules` beside it
   and copy each `packages/*/node_modules`.
2. From `S/copy`: `patch -p1 < probe.patch`.
3. Put `probe/locked.ts` in `S/copy/yard/probe/`, the other scripts in `S/probe/`, and `rules/*.json` in `S/out/`.
4. `sh S/probe/y.sh yp 15 c` runs the cairn road's arms for the planning player; `m`, `s` and `x` are the mason,
   the smith and the controls; `sh S/probe/y.sh ys std c` is round 5's player. About five minutes a part at two
   workers. Each job holds its slots of the worker lock.
