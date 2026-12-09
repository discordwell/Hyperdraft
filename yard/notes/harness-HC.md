# Harness HC: the runner, the graph and the jobs

2026-12-08. Branch `yard-hc`. What changed for a stage's author, from the asks in `stage-texts-referee.md`. Running
notes: `harness-HC-runner.notes.md`. The loops and the browser run (asks 6 and 7) were the other builder's in this
branch: `harness-HC-loops.notes.md`.

## Lanes

- A game's `client/` folder is the graphics lane's (`harness/run/lanes.ts`). T7 can end with the client it copies in,
  and G2, G4 and F1 can change it. The scaffold's brief lists the folder.
- The shell, `yard/packages/shell`, is the harness lane's. A game's stage never edits it. What it lacks is an ask to
  `harness` with a `path` that names the shell's file (`head.md`'s ask line). The ask prints with its path.
- A game's own `lanes` in `game.json` are read where the stage ends as well as at its base. Paths added at the end
  count only inside the game's own folder, so a stage can end with a part it made and named. It cannot widen its
  lane outside its game.

## The graph

| Stage | Before | Now |
|---|---|---|
| G4 | `look-fix` | `solo` (the `wire` seat), then `look-fix` |
| F1 | `author`, `art-batch`, `look-fix` | `author`, `art-batch`, `solo` (the `wire` seat), `look-fix` |
| A3's fix rounds | the author shape's fix seat | the `several` shape: the four critics, a `revise` seat, the referee |
| F5's gate | held `screen.words-at-rest-fight` and `screen.words-at-rest` | holds no screen check |

- The wiring seat's text is `harness/stages/G4.wire.md`. It names the finals, adds a frame for every encounter and
  step, records the frames on one build, and runs the reader stage. It judges nothing. The first look now sees the
  wired screens. Later look-fix rounds run without it. F1's wiring seat reads `F1.md`, which points at `G4.wire.md`.
- A3's revise seat writes the revision into the content and runs what the integrator ran (`A3.revise.md`). The
  critics criticise the pool as built (`A3.judge.md`). The rule lives in `graph.ts` `ROLE_SHAPE`.
- The registry refuses a `screen.*` check registered on a stage that holds no graphics lane.
- A run started before a graph change takes the new work for any stage still pending at its first round and never
  started. Each change is a `stale` journal row with the key `graph|<stage>|...`. The second game's G4 and F1 get the
  wiring seat this way.

## When the machine, not the stage, fails an end

A stage's end refused only by these faults halts the run. It opens no fix round:

- `machine.loaded`: the loop ran past its budget while the bench read the machine as loaded from outside at its cap.
- `machine.lock-wait`: the loop ran past its budget after waiting longer for the worker lock than the budget forgives.
- `lane.install`: the lane's packages did not install after the trunk merged.

The stage stays at its gate. The halt message and `advance` name the one command that reads the gate again:
`pnpm yard advance --game <id> --regate <stage> --why "<what freed the machine>"`. Any other fault still opens a fix
round. DESIGN 2.8 lists the halt.

## The disk at an art batch's launch

Before `advance` prints the launch line of an `art-batch` part, it reads the run's disk plan again. It counts the art
plan's own pictures and the redo allowance, by the catalog's rule, against the free disk now. While the content is
still the scaffold's, it reads the run's own plan instead. If the plan does not fit with the floor, the run halts
(`disk-floor`) with the figure. No agent starts and no picture is made. Free the disk, then `--resume`.

## The jobs

Every stage whose work holds a job now has a file in `harness/jobs/`. Each job reads the game's manifest and pack.
Each prints its bill before it runs. A part that no tool makes yet is refused by name: its bill prints it, its result
lists it under `job.lacks`, and the rest of the job runs. No stage waits for a tool that nobody has built. One start of
a job runs at most `job.start-hours`†. Run it again to continue.

| Job | Runs | Refuses (the missing tool) |
|---|---|---|
| A2 | The pilot as it stands: the turn search on the game's fitted run policy, or the prior table, over dev seeds. Keeps each card drawn, played and held, and where runs died. | Each mechanic action's uses, each scored against its turn's other choices. It needs a choice log from the turn search. |
| A5, F2 | The ladder on hard, on confirm seeds: random, greedy, the one-turn search, the reference (the game's own leaf and fitted drafter), and the reference with rollouts. Keeps each rung's wins and interval, each rung against the one below by seed, the acts reached, and where the top rung dies by encounter and act. | The reference's two rungs when the game has no `players/run-policy.json`. A2 writes that file. |
| J1 | At one head: `pnpm game`, `gfx`, `gfx:input`, the build, `pnpm full`, and each variant loaded and played to its runs' end. | The art top-up: no command paints only the missing keys and publishes accepted pictures. The model pilot in the browser: no model pilot drives a browser. |
| F4 | At one head: `pnpm game`, the slow tier under each variant, random and greedy runs on both difficulties under each, and the shell's save tests. | The graphics loops on a variant: `pnpm gfx` has no variant flag. The breakers' blind reading: it needs model players. |
| F6 | At one head: `pnpm game`, `gfx`, `gfx:input`, `yard check --all` into the run's own folder, the build, `pnpm full`. | The frozen-seed scorecard: `yard status --for final` is not built. The before-and-after reading: it needs model players. |

A job at one head reads the lane's head first and last. Its result says whether every step ran at that one commit.

## The blind paired test

When `advance` launches a round of players that includes breakers (A7), it plants each breaker's two builds:

- the base;
- one planted variant: flattened (every scaling amount of the cards and relics set to none) or inflated (one starter
  card that deals damage made to outlast every enemy, for nothing).

Both plants are made from the game's content by core's shape alone. They work for the first game and for a game the
shell draws. A mechanic module's own growth is code, and the flattened build does not reach it.

- The builds live outside the repository, under names like `b-1a2b3c4d`. The session driver plays one with
  `pnpm play:session new ... --build <name>`.
- `run/blind/A7/r<n>/builds.md` names each breaker's two builds and the command for each. It also holds the sealed
  key's hash.
- The triage unblinds the builds first: `pnpm yard blind unblind --game <id> --stage A7`. This writes `key.json`
  beside the builds, after checking the key against its hash. `A7.md` says both.

## Small ones

- `yard owner-runs` reads the strategy file at `games/<game>/players/strategy.json` by default. That folder is in the
  gameplay lane.
- `pnpm discover --game <id>` takes a game's id. `A3.md` and `A5.md` name it that way.
- Not done: the sim's `--archetype` and `Example.teaches`. Both need core's shapes to change: a card's archetype is
  core's fixed list of the first game's names, and an example's `teaches` holds the first game's rule numbers, which
  the wiki maps to its rules. Another unit is changing core now. `teaches` belongs with W1's first unit, which moves the
  wiki to a game's own rules.

## Still open from the referee's list

- Ask 8: the shelf for a second game.
- Ask 11: the stages whose gates have no registered check.
- The tools the jobs refuse for (above).
- The archetype flag and `teaches` (above).
