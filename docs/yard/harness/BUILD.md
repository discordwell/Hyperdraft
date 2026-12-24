# The YARD harness: the build plan

> **Old.** The stages, gates and readers here are gone (tag `yard-before-out-2`); a game is made by [HOW.md](../HOW.md). The page stays for
> the sections that comments in the code name.

2026-12-07. This is how `DESIGN.md` gets built. Section numbers such as 3.8
are `DESIGN.md`'s. L and P numbers are rows of `owner-ledger.md`. Paths are on
the one trunk, under `yard/` unless they start with `docs/` or `.claude/`.

The plan has seven waves. The units of one wave touch no file in common, so a
wave is built in parallel. Wave 0 is the trunk. Wave 1 is specified in full
and can be handed to builders the day the trunk exists. Wave 6 is the
acceptance run over Four Dollars, with the lines that pass it and fail it.

## 0. How a unit reads

Each unit gives the **paths** it may write, what it **reuses** from the first
game's code, what it **does**, its **check**, its **size** and what it
**needs** first.

| Rule | Why |
|---|---|
| A unit writes only its paths. | Two units of a wave never meet in a file. |
| No unit edits `yard/package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.test.json` or the step list of a loop. A unit lists the script lines and loop steps it needs. The wave's integrator adds them in one commit and runs the install. | They are the files every unit would touch. |
| New harness files are found by name: `harness/cmd/<name>.ts` is a subcommand, `harness/checks/<group>/<id>.check.ts` is a check, `harness/plants/<group>/<id>.plant.ts` is a plant. Packages export `./*`. | No shared index to edit. |
| Builders do not commit. The integrator commits each unit's result as it lands. | 2.3. |
| A unit is done when its check passes at its head and `pnpm game` is green at the merged head. Each wave ends with a wave check. | A unit can pass alone and break its neighbour. |
| A real bug found on the way gets a regression test. | The repository's rule. |
| A unit that needs the machine for more than minutes says so. Sims wait for the worker lock once E1 has landed; before that they run at 4 workers. | Another run may be measuring. |
| Nothing a unit writes holds a hostname, an address, a key or an account name. | The repository is public. |

**Size.** Small: up to 4 stage-hours. Medium: 5 to 10. Large: more than 10.
The hours are estimates from the first game's stages of the same kind.

**Unit ids.** H the harness's core, R research, E foundations in the gameplay
packages, Q the players, V variants, S screens, D checks on data, N the
runner, X the refactors that make the harness general, Z balance, M art, K
the proof, Y the scaffold. They are chosen to clash with no stage, ledger row
or certificate test.

## 1. The waves at a glance

| Wave | Units | At its end |
|---|---|---|
| 0 | U0 the trunk | One trunk. The anchor is tagged. |
| 1 | H1, H2, R1, E1, E2, E3, Q1, Q2, V1, S1 | The owner can play the retune's tunings, recorded. The check record, the ledger as data, the anchor game and the lint library exist. The lab's limits are lifted. |
| 2 | X1, X2, Q3, Q4a, Q5, K0, D1, D2, S2, N1, M1 | Checks on data, story, screens and art are registered. The runner walks its whole graph and every failure path on stubs. The lab reads all three acts. |
| 3 | Q4b, Q6, Z1, N2, N3, N4a, N4b, X3, N6, L1 | **The go line is read:** go, weak go or no-go, with numbers. Lanes, shapes, briefs and the play copy work, and `advance` runs every stage in its lane. |
| 4 | Z2, N5, X5, M2 | The certificate, the bands and the grade. Intake and the stop page. A client shell a second game can use. |
| 5 | K1, Y1 | `backtest` prints section 9 with two columns. `yard new` makes a game. |
| 6 | ACC, REH, X4 | Four Dollars has been through the harness and has a grade. A short second game has run every other stage once. |

The longest chain is Q1, Q3, Q4b, Z2, K1, ACC. Everything else has slack.

## 2. Wave 0: the trunk

**U0. One trunk.** This is the first game's work, not harness code, and it
comes before any of it. The harness needs these things from it.

| Step | What |
|---|---|
| 1 | Before any merge, tag 17a6f39b as `yard-anchor`. After the merge no branch tip holds that content. |
| 2 | Merge six branches into `main`: `yard-core2`, `yard-hub`, `yard-meta`, `yard-screen`, `yard-wiki`, and `yard-acts` (already inside `yard-hub`, as `yard-ux` is). `yard-core2` with `yard-hub` conflicts in 28 files, `yard-hub` with `yard-meta` in 17. |
| 3 | Take `yard-hub`'s scry: one panel, stacking, a short pile shuffles. Take `yard-core2`'s Act 1 cards and its named tunings, which come in as draft numbers. `yard-core2` has no Act 2 folder; Acts 2 and 3 come from `yard-hub`. |
| 4 | Set `.github/workflows/yard.yml` to manual start. "We're not going to use those." |
| 5 | Record the trace and the frames again. |

- **Check.** Every loop is green at one head. The scry property passes under
  fuzzing. `git rev-list` shows no commit of any `yard-*` branch unreachable
  from `main`, or the commit is listed as dropped with its reason. The play
  copy serves three acts and records a run.
- **Size.** Large, 8 to 14 hours.
- **Needs.** The retune running on `yard-core2` to commit and push first. That
  branch holds uncommitted notes and 86 commits ahead of its remote.

## 3. Wave 1, in full

Ten units. R1 and H2 need no code and can start before the trunk exists.

### H1. The check record and the `yard` command

- **Paths.** `harness/package.json`, `harness/tsconfig.json`,
  `harness/bin/yard.ts`, `harness/cmd/{check,status,ledger,marks}.ts`,
  `harness/checks/{types,registry}.ts`, `harness/ledger/{schema,check,render}.ts`,
  `harness/run/verdict.ts`, `harness/test/**`.
- **Reuses.** The way `loops/*.ts` and `packages/sim/bin/*.ts` run: plain
  TypeScript under `node`, arguments parsed as `packages/sim/src/cli.ts` does.
  The vitest setup in `vitest.config.ts`.
- **Does.**
  1. The types of 3.1, as written there: `Check` (with `least`), `Verdict`
     (with `examined`), `Fault`. `Target` with the seven source classes of 3.4
     and a `population` on every `reference` target. `LedgerRow`:

     ```ts
     type LedgerRow = {
       id: string;      // "L72", "P3", "B5.14-rarity"
       date: string;
       quote: string;   // the owner's words, about the game or the method only
       rule: string;    // one sentence
       mark: "example" | "complaint" | "instruction" | "guideline" | "owner-number"
           | "verdict" | "philosophy" | "direction" | "question";
       binding: "kept" | "loose";
       scope: "every-game" | `game:${string}`;
       holder:
         | { kind: "check"; id: string }
         | { kind: "default"; path: string; example: string }
         | { kind: "edge"; from: string; to: string }
         | { kind: "brief"; line: string; observation: string | null }
         | { kind: "stop"; part: string }
         | { kind: "none"; proxy: string }
         | { kind: "pending"; unit: string; then: string };
       proposed: readonly string[];   // every † number in the row, as written
     };
     ```
  2. `bin/yard.ts` runs `cmd/<name>.ts` by name. The registry loads every
     `checks/<group>/*.check.ts` and `plants/<group>/*.plant.ts`.
  3. `yard check --stage <id> | --check <id> | --all [--game <id>]` runs the
     checks, writes `runs/<game>/verdicts/<stage>.json` with the full stamp,
     and exits 0 only when no gate fails. A verdict with `examined` under
     `least` is `fail`.
  4. Registration refuses a check with no plant, a gate bound to a loose row,
     and a `gate` or `band` whose target is `ledger†`, `invented`, inferred or
     unmatched.
  5. `yard ledger check` (3.8), `yard marks` (1.3), `yard status` (each check's
     last verdict, stale by commit).
- **Check.** Tests on a toy registry in `harness/test/`:
  a row whose check is missing fails `ledger check`; a `pending` row passes and
  is counted; a row held by a brief line with no observation is counted as
  "prose alone"; a † target registered as a band is refused; a loose row
  holding a gate is refused; a check that examined 0 of a least of 3 returns
  `fail`; a check with no plant is refused; `yard check --all` writes a verdict
  file with every stamp field; a new `cmd/x.ts` and a new `checks/t/x.check.ts`
  are found with no edit to any other file.
- **Lines for the integrator.** Script `"yard": "node harness/bin/yard.ts"`.
  Typecheck `tsc -p harness`. One step in `pnpm game`: `yard ledger check`.
- **Size.** Medium. **Needs.** U0.

### H2. The ledger and the targets as data

- **Paths.** `harness/ledger/rows.json`, `harness/targets.ts`,
  `harness/check-files.txt`.
- **Reuses.** `docs/yard/harness/owner-ledger.md` (162 rows), BRIEF 5.13 to
  5.15, and the numbers of `DESIGN.md` 2.5, 2.8, 5.2, 5.5, 6.5, 6.7, 7.3, 7.4.
- **Does.** Every ledger row and every later note as a `LedgerRow`, marked by
  the table of 1.5. Every target with its source class, its population where
  it is a reference figure, and its † kept. A holder that does not exist yet
  is `pending` with the unit that brings it. The first `check-files.txt`: the
  harness's own check, plant, target and fixture paths, the word counter's
  targets in the client package, `packages/content-anchor`. The quotes are the
  owner's words about the game and the method, and nothing else of a message.
  This unit is judgment, and runs on the strongest model.
- **Check.** Validates against `LedgerRow`. Then, at the wave check:
  `yard ledger check` exits 0 and prints its pending count; `yard marks` lists
  every row. Seven rows carry the marks the design names: the drinking table
  is an example and "ten" an owner number; "I don't want a timer" is an
  instruction, kept; the summons sentence is a complaint about an instance
  with a census; "nothing ... pop off" is design philosophy for every game;
  the rarity rows are loose; L13 is held by two edges; L18 is scoped to Four
  Dollars. Every † in the ledger is a † in `targets.ts`, and none is a gate or
  a band. A second agent marks 30 rows blind; where the two differ the row is
  listed for the marks page.
- **Size.** Medium. **Needs.** Nothing. The schema is in H1 above.

### R1. Research: the reference game's figures for the right player

- **Paths.** `docs/yard/research/reference-{parity,matched-figures,spikes}.md`,
  `harness/reference/{types.ts,parity.json,figures.json,spikes.json}`.
- **Reuses.** `docs/yard/research/gap-spire-run-data-act-and-fight-loss.md`,
  which holds 124,193 runs at the top difficulty from 2020, and the growth and
  pace briefs beside it.
- **Does.**
  1. The parity table: the reference game's screens, the affordances on each,
     the words at rest on each (6.6).
  2. Matched figures: turns, the share of fights with no damage taken, and the
     90th percentile of cost, by act, for the top difficulty and for winning
     runs. Each with its population (difficulty, skill slice, sample) and a
     tag: read, counted or inferred.
  3. The top difficulty against the base, in raw numbers, for Regular's step.
     The growth ratios by act, tagged.
  4. The reference game's own spikes at their published values, as data a
     model on the chassis can play: the card, what it adds each turn, the
     starter deck. These are the passing controls of 5.5.
- **Check.** A verifier for each claim: an agent that did not write it derives
  it again from the source. Every figure has a population and a tag. No figure
  for the strongest player is taken from a first-run or base-difficulty cell.
  At most 8 agents fetch at once.
- **Size.** Small. **Needs.** Nothing.

### E1. One worker lock

- **Paths.** `packages/lock/**` (new), `packages/sim/src/pool.ts`,
  `packages/discover/src/pool.ts`.
- **Reuses.** `fastCores()` and `defaultWorkers()` in `sim/src/pool.ts` (8 on
  this machine), the `Pool` class and `DEFAULT_WORKERS = 4` in
  `discover/src/pool.ts`.
- **Does.** A counting lock for the machine: 8 slots, one file a holder with
  its process id, in a folder outside git. A dead holder's slots are taken
  back. Both pools take a slot for each worker thread they start and give it
  back in a `finally`. `--workers N` still narrows a pool and never widens the
  machine. A helper, `withSlots(n, fn)`, for a loop that starts a test runner.
- **Check.** Two processes each start a pool asking for 8: sampled every 100
  ms, the live worker threads of both never pass 8. A holder killed outright
  frees its slots within one poll. `pnpm game` stays inside its budget.
- **Lines for the integrator.** The loops' test steps run under `withSlots`.
- **Size.** Small. **Needs.** U0.

### E2. The anchor game

- **Paths.** `packages/content-anchor/**` (new),
  `harness/fixtures/{index.json,anchor.md}`.
- **Reuses.** `packages/content-noir` at the tag `yard-anchor`, whole: its
  cards, cases, acts, economy and examples. Its `package.json` and
  `tsconfig.json` as the template. The shipped expert's weights at that
  commit.
- **Does.** The package `@yard/content-anchor` exports `anchor: Game`, built
  against the trunk's engine. `players/expert-shipped.json` holds the old
  weights. `bin/baseline.ts` plays the shipped expert on it. `anchor.md` lists
  every change the trunk's engine forced (the one-panel scry, the short-pile
  shuffle, anything else), each with what it moved. `index.json` gets its
  first entry: the anchor, its tag and its content hash. The package is never
  tuned.
- **Check.** It typechecks. The examples of that commit that still apply
  pass. The shipped expert with its old weights, on Hard, over three acts and
  220 seeds: its wins and its reach through Act 1 fall inside the interval of
  what was measured on that build (2 wins in 220; 71% through Act 1). If they
  do not, the difference is traced to a named engine change in `anchor.md`
  before the unit is done.
- **Size.** Medium. About an hour of sims. **Needs.** U0 and its tag.

### E3. The lint library

- **Paths.** `packages/lint/**` (new),
  `packages/content-noir/test/{encounter-lints.ts,lints.test.ts}`.
- **Reuses.** The lint logic that lives as test cases in
  `packages/content-noir/test` (about 1,500 lines: `encounter-lints.ts`,
  `lints.test.ts`, `flag-runs.ts`, `incoming.ts`), the loop finder in
  `packages/core/src/loops.ts`, the text renderer in `core/src/text`.
- **Does.**
  1. `checkGame(game: Game): Fault[]`, each fault `{ code, path, message, row,
     fix }`. Every existing lint becomes a fault code with the same verdicts.
     The two test files become callers.
  2. Lint 22 and its test are deleted (L125).
  3. New, each as its own file: `spike.in-data` (5.5); `cap.census`, which
     finds a limit on a scaling effect in every spelling of 5.5 and returns
     `withoutCap(game, cap)`; `shape.derive(encounter)` (3.5); the `secrets`
     and `no-game-import` lints over source files.
- **Check.** Every fault code has a planted test that fails it. The ported
  lints return what the old tests returned on the trunk's content. No rule
  "earned without limit" is left in the tree. `no-game-import` passes on
  `packages/lint` itself. At the wave check, on the anchor: `cap.census` lists
  Mean Drunk's "Grit at most 3", and `spike.in-data` finds no spike for the
  bruiser deck.
- **Size.** Medium. **Needs.** U0.

### Q1. The lab's limits lifted

- **Paths.** `packages/discover/src/**` except `pool.ts`,
  `packages/discover/bin/**`, `packages/discover/test/**`,
  `packages/content-probe/test/**`.
- **Reuses.** All of `packages/discover`, `content-plant` and `content-probe`
  as they came from `yard-meta`. The checker's list in
  `notes/discover-verify.md`, in its order. The rollout pilot the checker
  measured.
- **Does.** Items 1 to 6 of 4.2, each a change with its own proof.

  | Item | Change | Proof |
  |---|---|---|
  | 1 | Two seeds and 48 fights an arm by default | One seed prints "one run, not a finding". |
  | 2 | A card read at one, two and three copies; the search adds by the marginal copy | The probe's three-copy test turns green. |
  | 3 | A second pilot reads every flagged claim again | A planted habit of one pilot is dropped. |
  | 4 | "Far more than its peers" tested for size on held-out fights | A planted claim with the right sign and a third of the size fails. |
  | 5 | The gauntlet is every boss of the act and the fights where the reference dies, the same at every seed | The ledger-cage boss is in it at every seed. |
  | 6 | A search that stops at the ceiling | A build that ends its fights near full health returns `blind`, and the search ranks by damage a turn and turns to win. |

  It also prints the bill for a whole pass before it runs: arms, fights,
  seeds, thread-hours. Its search stages run on the top claims only.
- **Check.** The six proofs. Two seeds on Four Dollars share their top five
  uses and their order of Study, a relic and Rest. The printed bill is written
  to the unit's notes, and `DESIGN.md` 2.5's lab row is set from it.
- **Size.** Large: 6 to 10 hours of work and about 18 machine-hours for the
  two seeds (estimate). **Needs.** U0.

### Q2. A run that starts at Act N

- **Paths.** `packages/core/src/run/new-run.ts`, `packages/core/src/run/days.ts`,
  `packages/core/test/run/act-entry.test.ts` (new),
  `packages/protocol/src/runlog/{format,build,replay}.ts`.
- **Reuses.** `RunSetup` in `new-run.ts`, which already takes a deck, health,
  gold, relics and flags for examples and tests, and has no act.
- **Does.** `RunSetup` gains `entry?: ActEntry`: the act, the deck, health and
  max health, gold, relics, flags, the rarity counter, and optionally the
  state of the random streams. `actEntryOf(state)` reads an entry from a run
  at the start of an act. `newRun(game, { ..., entry })` starts on that act's
  first day with that act's rules for the difficulty. The run log's header
  carries the entry, so a run from Act N replays.
- **Check.** Over 50 seeds: a run played to the start of Act 2, re-entered
  from `actEntryOf` with its random streams, reaches the same state hash as
  the original at every later step under the same actions. Without the
  streams it deals fresh from the seed. Hard's rules for the entered act
  apply. A recorded run that started from an entry replays to the same final
  hash.
- **Size.** Small. **Needs.** U0.

### V1. Variants in the browser, and something for the owner to play

- **Paths.** `packages/core/src/variant.ts` (new),
  `packages/sim/src/{overrides,cli}.ts`, `packages/protocol/bin/play.ts`,
  `packages/client/src/main.tsx`, `packages/client/src/run/**`,
  `tools/play-server/**`, `packages/content-noir/variants/**` (new).
- **Reuses.** The named tunings `yard-core2` built
  (`content-noir/src/tunings`, `withNamedTuning`, `Game.tunings`: loose is the
  default and extra loose the other). `Override`, `setPath` and
  `applyOverrides` in `sim/src/overrides.ts`. The run log's header, which
  already has a `variant` field. The play server and its recorder.
- **Does.** A variant is a file of overrides by path, read into the same
  structure as a named tuning; the override helpers move into `core` and `sim`
  re-exports them. `?variant=<name>` loads one in the client. The title shows
  the commit and the variant. A save names its variant and loads under no
  other. `pnpm play --variant` and the sim's `--variant` do the same. The play
  page lists every variant of the game side by side, each marked "draft, not
  measured" until a certificate covers it. Logs go to a folder outside git by
  default.
- **Check.** Client tests: the variant loads from the address; the title shows
  it; a save made under one variant refuses another. A run played under a
  variant is recorded with it and `pnpm sim:runlog` replays it to the same
  final hash. The text game and one sim command take `--variant`. Then the
  thing itself: the play copy is up on this machine with the retune's tunings
  listed, and one run on each has been played through its first fight and
  read back from its log.
- **Size.** Medium. **Needs.** U0.

### S1. Frame facts

- **Paths.** `loops/facts.ts` (new), `loops/gfx.ts`,
  `packages/client/src/shared/facts.ts` (new) and its test.
- **Reuses.** `loops/frames.jsonl` and the frames runner; the drawing of
  recorded frames in `loops/gfx.ts`; the client's test hooks.
- **Does.** For every recorded frame at each size of the grid (1024×768,
  1280×720, 1440×900, 1920×1080, 2560×1440), one JSON file of facts: every
  control with its id, role, label, box, whether it is disabled, what covers
  it, and what on the screen says why; the words at rest, by region; every
  overlay; every intent and status as drawn; every number shown beside the
  engine's value. `factsOfPage(page)` makes them. They are cached by the
  frame's hash and the size.
- **Check.** Fact files exist for every frame at five sizes, inside the
  graphics loop's budget or in a step of its own with a stated budget. For
  three checks the loop already has (words at rest, a control inside the
  window, an overlay over the hand) the verdict from the fact file equals the
  verdict from the live page on every frame. A planted control pushed off the
  window shows a box outside it. A planted overlay shows in `coveredBy`.
- **Size.** Medium. **Needs.** U0.

### The wave check

The integrator adds the lines above and runs the install. Then: `pnpm game` is
green; `yard ledger check` exits 0 and prints its pending count; `yard marks`
renders; on the anchor the cap census lists the Mean Drunk cap and no spike is
found for the bruiser deck; a sim and a lab pass started together stay within
8 workers; the play copy lists the tunings and records.

## 4. Waves 2 to 5

### Wave 2

| Unit | Paths | Reuses | Check | Size | Needs |
|---|---|---|---|---|---|
| **X1.** A game argument everywhere; the manifest | `games/{four-dollars,anchor,probe}/game.json`, `packages/core/src/manifest.ts`, the existing files of `packages/sim/bin`, `packages/sim/src/cli.ts`, `loops/{game,soak,frames,gfx,gfx-input,full}.ts`, `packages/{wiki,players}/bin/*.ts` | The 42 lines of `packages/sim` that name `NOIR`. The first game stays where it is; its `game.json` points at `packages/content-noir`, `docs/yard/noir` and its art run. | The trace digest is unchanged for Four Dollars. Every sim command and `pnpm game` run with `--game anchor` and `--game probe`. Done in wave new (`yard/notes/harness-wave-new.md`); the read is `packages/core/node/manifest.ts`, since `core/src` keeps no platform access, and `packages/sim/test/game-arg.soak.test.ts` runs every sim command on the probe under a loader hook that fails any other game's pack. | Small | U0, E2, V1, S1 |
| **X2.** Proof tools for the refactors | `packages/sim/src/behaviour-digest.ts`, `packages/sim/bin/digest.ts`, `loops/picture-diff.ts`, `packages/protocol/src/runlog/convert-frames.ts` | The trace gate in `loops/soak.ts`; the run log's save converter | The digest (legal actions offered, action taken, health, result) is unchanged by a planted move of one field of state and changed by a planted rule change. Converted frames load. The picture diff is clean on the same build and flags a planted shift of two pixels. | Small | U0 |
| **Q3.** The lab takes an act | `packages/discover/src/{game,lab,later,runs}.ts`, `packages/discover/bin/discover.ts` | Q2's `ActEntry`; V1's `--variant` | The lab runs the Act 2 and Act 3 gauntlets on Four Dollars and on the anchor. Hard's rules for the act apply. A searched deck enters at the reference's median state at that act's start, with the deck swapped, and the state is printed. Act 1 through the new path gives Q1's values inside the interval. | Small | Q1, Q2, E2 |
| **Q4a.** The leaf and the rollouts | `packages/sim/src/{turn-search,lookahead,eval}.ts`, `packages/discover/src/pilot.ts`, their tests | The one-turn search; the mode table; the rollout pilot | Behaviour tests: the Grit card is spent for Grit when that is plainly right; a status is valued by stacks, hits to come and turns left, shown on a fight where the new leaf and the old choose differently and the new choice wins more. On the anchor's bosses the lab's fight value rises against the old leaf, interval above zero. The "used the wrong way" list is empty on the anchor's Act 1. | Medium | Q1, E2 |
| **Q5.** Human runs | `harness/cmd/owner-runs.ts`, `harness/checks/players/c0.check.ts` and its plant, `packages/sim/src/runlog-{read,compare,report}.ts` | `pnpm sim:runlog`; the play server's logs | On logs made by a scripted player with a known deck and result: the count is printed first; under ten human runs it prints "n = k, not a measurement" and moves no flag; a scripted deck that beats the search's best in the lab reopens discovery and is saved as a regression case; a card the script used that `strategy.json` lacks becomes a claim. | Small | H1, Q1, V1 |
| **K0.** Fixtures | `harness/fixtures/{exports,facts}/**`, `harness/fixtures/index.json`, `packages/lint/src/export.ts` | E3's reader of a `Game`; S1's fact writer; one scratch checkout at a time for each old commit, sparse, removed after | The export of trunk equals trunk's live `Game`. Every state named in 3.8 has its commit in the index, or is listed "cannot be made" and its row in section 9 is re-marked. Fact files exist for the tray, the clipped button and the 87-word screen. | Medium | E2, E3, S1 |
| **D1.** Content and engine checks registered | `harness/checks/{content,engine}/**`, `harness/plants/{content,engine}/**`, `packages/core/test/properties/**` | E3's faults; `pnpm sim:coverage` (the fire census); `pnpm sim:loops`; the fuzzer of tier 0 | Every gate of 6.4 and 6.5 has a plant that fails it. `examined` equals the plan's counts on Four Dollars. The scry property fails on a plant that restores rule 90. Sibling edges, the fizzle census and the affordance census print. `yard check --stage A1` and `--stage A3` write verdict files. | Medium | H1, H2, E3 |
| **D2.** Story checks as code; `story.ts` for Four Dollars | `packages/lint/src/story/**`, `harness/checks/story/**`, `harness/plants/story/**`, `games/four-dollars/bible/story.ts` | `docs/yard/noir/story-v2/STORY.md` and `for-the-harness.md`; `packages/content-noir/src/story` | The five gates for any story and the ten checks of method run on `story.ts`. Each has a plant: a case that names a person the spine has not introduced, a painting with two names, a string that says "no effect". On the current manifest rule 9 with the likeness list names the woman the owner saw as three people. Done in wave 3d (`yard/notes/harness-wave-3d.md`), with `packages/lint` holding only the story checks until E3. | Medium | H1, E3 |
| **S2.** The standing screen checks | `harness/checks/screen/**`, `harness/plants/screen/**`, `harness/readers/**`, `loops/resize.ts` | S1's facts; the word counter and the input tests the graphics loop has | Facts with a control outside the window fail at that size. A planted overlay over the hand fails. A disabled control with no visible cause fails. A planted jump on resize fails each of the sweep's three tests. A reader that passes the planted tray is replaced. Verdicts are cached by frame hash, and no model call runs inside a loop's budget. | Medium | H1, S1 |
| **N1.** The runner on stubs | `harness/graph.ts`, `harness/run/{state,journal,decisions,bill}.ts`, `harness/cmd/advance.ts`, `harness/test/dryrun/**` | The standard prefix of the `revive-workflow-agents` skill | A dry run of the whole graph with stub agents and a scripted registry. The journal holds, in order: every cell of 2.6; every row of the ceilings table; a premise attack; a step back; a step-back bound; the degraded mode through to a page graded "complete, untuned"; one halt with its message. The progress rule ends a loop on its third flat round. `advance` run twice changes nothing. A killed session carries on from disk. `ledger check` reads L13's two edges. | Medium | H1 |
| **M1.** `art check` | `tools/art/check/**`, `harness/cmd/art.ts`, `harness/checks/art/**`, `harness/plants/art/**` | The hue and edge scripts in the first game's art run folder; `tools/art/finals.ts` (facing, scale, matte); `review.py` | One verdict for a batch. It fails the two discarded palettes and passes the kept one. It prints each style's red-plus-orange share. The likeness list names the pairs of the old cast that share a face. A drawn stand-in for an enemy fails coverage. | Medium | H1 |

### Wave 3

| Unit | Paths | Reuses | Check | Size | Needs |
|---|---|---|---|---|---|
| **Q4b.** The go line | `packages/sim/src/{run-policy,policy,bots,players,fit}.ts`, `packages/discover/src/{search,stages}.ts`, `harness/checks/players/{go,flat-game}.check.ts` and plants, `packages/content-anchor/players/**` | The lab's best legal decks; the ladder's lower rungs; Q4a | The reading of 4.4 on the anchor: Hard, three acts, 300 confirm seeds. It prints go, weak go or no-go with its numbers: wins, reach, and each clause of C2. Every rung beats the one below. The flat-game check returns "has depth" on the anchor and "flat" on the null pack. | Large, 15 to 30 hours | Q3, Q4a, E2 |
| **Q6.** Model players with tools | `packages/players/**` | `session.ts`, `triage.ts`, the Codex newcomer runner and its brief; the text game | One runner with the model as a parameter. The bridge gives legal actions, a simulated line and the search's suggestion. A hand-written line the bot cannot pilot (only ever spend the Grit card) is found to beat the reference's line, on one act from a given build. Breakers tell the anchor from a copy with every multi-hit removed and from a copy with one card that wins alone. The Codex counter stops a run at its count. | Medium | Q3, E2, V1 |
| **Z1.** The proposal gate, the easing ledger, Regular generated | `harness/balance/{gate,power,easing}.ts`, `harness/cmd/tune.ts`, `harness/checks/balance/gate.check.ts` and plants, `packages/sim/src/regular.ts`, `packages/sim/bin/regular.ts` | Paired A/B in `packages/sim/src/ab.ts`; K0's export of the economy step | The economy step's proposal, replayed, is refused and shows in the easing ledger. Refused too: a cut to answer an always-pick; a cut resting on a guess; a removed cap put back without the failed growth probe; a buff "tried first" by the agent that proposed the cut. Enemy growth is classed as hardening and not as a cut. A hand edit to Regular's table fails. | Medium | H2, K0, N1 |
| **N2.** Lanes and `stage end` | `harness/run/{lanes,stage,guard,push,pin}.ts`, `harness/cmd/stage.ts` | `scripts/safety/git-reset-guarded.sh`; `check-files.txt` | A planted stage that raises a word target, edits the anchor and moves the release pin is refused on all three. A stage that leaves a process fails its end. A dirty lane refuses `stage start`. Run twice, `stage end` leaves the same state. A rejected push is retried, and a hung push ends with its fault code. Each unit's result is a checkpoint commit. | Medium | N1 |
| **N3.** Shapes, briefs, late notes | `harness/shapes/*.js`, `harness/brief/**`, `harness/head.md`, `harness/cmd/{brief,note}.ts` | The first game's workflow scripts, in `docs/yard/harness/process`; the standard prefix; `worker.md`'s first line | Each of the nine shapes starts with the prefix and calls `step(label, ...)`. An agent killed mid-stage is revived by the skill and the stage completes. A note appended mid-stage shows as `taken` in the result. A row nobody takes turns `advance` red after one cycle. A generated brief names targets and restates no number. | Large | N1, H2 |
| **N4a.** Jobs, the reaper, the disk plan, the bench | `tools/guard/**`, `harness/run/{disk,reap,bench}.ts`, `harness/cmd/{job,reap,bench}.ts`, `harness/test/machine/**` | `browser-guard.sh`; `packages/sim/src/jobs.ts`; `pnpm bench` | An older build is removed and the three kinds of 2.4 are kept, over the layout N4b writes. A job prints its bill, writes chunks and continues after a kill. `yard new`'s disk plan refuses on a volume made too small. The reaper leaves no process of a stage's tree. The bench scales a budget only for outside load, by at most 2, and `stage end` reads it before each loop: a loop slowed by its own tests still fails. Done in wave 3c (`yard/notes/harness-wave-3c.md`). | Medium | N1, E1 |
| **N4b.** The play copy, and the two gates N4a left | `tools/play-server/**`, `harness/cmd/play.ts`, `harness/checks/run/{job-bill,browser-hygiene}.check.ts` and their plants, the slot file as named pools in `packages/lock` | `serve.ts` and `handler.ts`; N4a's `pruneBuilds` layout (`<builds>/<commit>/`, `latest`, `stop`, `runs/<id>.json`) and `runTracked` | Three kinds of build are served and kept, in that layout, and an older one is removed. A run in progress stays on its build, and the title offers the newer one. A run that ends starts `pnpm yard owner-runs` (4.6). The server runs in a session of its own with `tools/play-server/serve.ts` in its command line, so a reap of a rebuild spares it. `run.job-bill` fails a job result without its bill or its measured cost, and a fitted thing under 60% split-half agreement (3.6, L89). `run.browser-hygiene` fails a loop that leaves a browser, and a second browser job while one holds the browsers' slot (2.5, L90). | Medium | N4a, V1 |
| **X3.** Words as data; statuses and small sets from content | `packages/core/src/{statuses,symbols,stage,parts}.ts`, `packages/core/src/text/**`, `packages/protocol/src/{names,narrate,text}.ts`, `packages/content-noir/src/words.ts`, `packages/content-probe/src/**` | About 1,700 lines of literals in `core` | The first game renders byte-equal text. The behaviour digest is unchanged. `content-probe` gains a fifth status and other words with no edit to `core`. | Large | X1, X2 |
| **N6.** `advance` runs every stage in its lane | `harness/cmd/advance.ts`, `harness/run/{stage,lanes,guard}.ts`, `harness/cmd/stage.ts`, `harness/brief/{generate,late-notes}.ts`, `harness/head.md`, `harness/test/lanes-run/**` | N2's `stage start`, `gateInLane`, `stage end` and `withStageEnd`; N1's dry run and stub runtime; N3's late notes | The dry run of the whole graph passes through real lanes of a scratch repository with a bare remote. A planted stage that edits a check file blocks at `run.stage-end`, and the run carries on after the fix round. A killed session carries on from disk mid-lane. `advance` run twice changes nothing. A late row written between the agents' last read and the collection is carried and then taken, not red. | Medium | N1, N2, N3 |
| **L1.** `pnpm game` inside its budget | `vitest.config.ts` and its projects, `loops/{game,soak,shared-worker}.ts`, `loops/README.md`, test files only to move a slow check to the soak tier or to stop needless isolation | N4a's bench and its per-file measurements; vitest's projects and tags; the trace gate's thread count | `pnpm game` is green within its 90 s on 4 workers at ordinary load, with the bench read beside each timing. Every fast file passes sharing a worker, in shuffled orders, and a shared file that leaves the environment or the working folder changed fails. A lint broken in what moved to the soak still fails `pnpm game` through the sample left behind. `pnpm game:soak` stays green. Done in wave 3d (`yard/notes/harness-wave-3d.md`). | Small | N4a, E1 |
| **L2.** `pnpm game` inside its budget again, on the joined game | `vitest.config.ts`, `loops/{game,README}`, test files only to move a sweep to the soak with its sample kept in the same file (`packages/sim/test/{damage-census,behaviour-digest,elite-take,spread}.test.ts`, `packages/content-noir/test/content.test.ts`) | L1's projects, the `sweep` tag and the soak's `sweeps` step; N4a's bench | `pnpm game` is green within its 90 s on 4 workers at ordinary load for four-dollars, delve, anchor and probe, with the bench read beside each timing. Each test moved to the soak keeps a fast sample that fails on a plant of what it guards, and a plant the sample missed got a sample. `pnpm game:soak`'s sweeps pass. Done (`yard/notes/harness-L2.md`). | Small | L1 |

**If Q4b reports weak go or no-go** (4.4): the next unit of the players' lane
is Q4c, the player again, with no fixed hours. On a no-go it is the second
spike: the untrained model with the engine's tools chooses between fights and
the search plays them. Waves 4 and 5 go on, because they touch other files.
Z2's bands are built and read, and move no number. The acceptance run ends
"complete, untuned" by rule, and is still passed or failed on its own lines.

### Wave 4

| Unit | Paths | Reuses | Check | Size | Needs |
|---|---|---|---|---|---|
| **Z2.** The certificate, the bands, the grade | `harness/cert/**`, `harness/checks/balance/*.check.ts` (the bands of 5.2 and 5.5, the mechanic ablation, the value of the second use), `harness/plants/balance/**`, `harness/cmd/{cert,grade}.ts`, `harness/targets.ts` | Q4b's ladder; R1's spikes; K0's export of the state before ruling 13; the forced rolls in `RunSetup`; `pnpm sim:spread` and `sim:cases` | `cert.json` is keyed to the mechanics hash and the player's version. "Goes off": the anchor fails, both passing controls pass, and the gap is printed. Every band prints its bill, and a band narrower than two intervals is refused as a band. Direction tests on Four Dollars at trunk, as overrides: enemy health halved moves pace; Act 3 shrunk fails growth by act. The grade names each band's source, and a planted failing † band does not change it. | Large | Q4b, Q5, Z1, R1 |
| **N5.** Intake, the stop page, the restart job | `harness/intake/**`, `harness/stop/**`, `harness/cmd/{go,direction,stop,restart}.ts` | The marks of 1.5; the first game's stop pages | Intake over the four fixture messages of 1.5 returns the marks named there. A stop page renders every part of 1.3 from a run folder, spoilers folded shut, the marks page first when asked. In a test the restart job starts a headless session that runs `advance` after the session is killed. It is installed for real only after the owner's yes. | Medium | N3 |
| **X5.** The client shell, grown beside the first game's client (changed 2026-12-08: `X5-shell.md`) | `packages/shell/**`, `harness/scaffold/client/**`, `games/stub/**`, `loops/**`, `harness/checks/screen/**`, `harness/plants/screen/**`, `harness/readers/**`, split among three builders by `packages/shell/COPY.json`'s owner rules; `packages/core/src/manifest.ts` (`clientOf`). Never `packages/client/**`. | 104 files of `packages/client` copied and cut of the first game behind the interface (`packages/shell/src/game.ts`, `page.ts`); two copies of the shared code until the first game is ported, accepted | A stub game passes `pnpm gfx` and the six screen checks with drawn stand-ins. The first game's loops are green and its client's files are unchanged (`git diff` empty under `packages/client`). The wiki's game data moved to later (`X5-shell.md` section 6). | Large | X2, X3, S2 |
| **M2.** Art from the game's tables; the audio picker | `tools/art/{catalog,scenes,people,packets,jobs}.ts`, `tools/audio/**` | `codex_image.py`, the catalog builder, finals, review sheets; about 2,500 lines of noir scene data | The first game's catalog regenerates to the same keys. The art plan is counted from a game's tables. The audio report passes. | Medium | X1, M1 |
| **HA.** What the second game's first stages asked of the harness | `tools/art/check/{rules,check,record,references}.ts` and `references/delve.json`, `harness/cmd/{advance,art,owner-runs}.ts`, `harness/run/{stage,on-build,guard}.ts`, `harness/stop/**`, `harness/checks/{art,story}/run.ts`, `harness/plants/story/{hook-coincidence,refrain-twice}.plant.ts`, `harness/reference/parity.ts`, `harness/stages/{T1,T2,T6,T3}.*.md`, `harness/ledger/rows.json` (LN4, LN5), `harness/intake/carry.json`, `packages/lint/src/story/dates.ts`, `games/four-dollars/bible/story.ts` (from `yard-new`), tests beside them | The second game's research measures; N6's gate and `stage end`; Q5's reader; N5's stop page; D2's story checks | Each with a test that fails without it: the second game's references recorded, and a check whose line they lack reads undecided with the reason; a stop page opens on the title, the hook and the villain, and at the theme on the one page and the screens; `advance --regate` merges a stage refused by a harness fault with its ceiling untouched, and refuses a changed lane (dry run); a run of an older build is read in a scratch copy of its commit with that build's own engine, and a missing commit stays refused (scratch repository, two builds); a bible with no chronology reads; the story checks' places come from the manifest; a game's own parity table is read; the story tests pass on Her Mark's bible; the briefs of T1, T2, T6 and T3 carry a stage text. `yard ledger check` exits 0. Done (`yard/notes/harness-HA.notes.md`). Checked by HA2's checker: a regate now merges the trunk into the lane before its gate, so a fix to a check is read (`yard/notes/harness-HA2.md`). | Medium | N5, N6, Q5, D2 |
| **HA2.** What the second game's style stage could not pass | `tools/art/check/{game,check,batch,rules}.ts`, `harness/cmd/{art,ask,advance,job}.ts`, `harness/jobs/{T5,T6}.job.ts`, `harness/run/{asks,journal}.ts`, `harness/brief/{cast,common.js,generate}.ts` and the nine shapes pasted, `harness/checks/art/{run,hue-spread,vibrancy-and-busyness}*`, `harness/plants/art/{partial-read,discarded-orange,discarded-dull,busy-original}.plant.ts`, `harness/stages/{T6.synthesis,T4}.md`, tests beside them | HA; M1's art check; N4a's jobs; N3's shapes and casts | Each with a test that fails without it: the art check and the gate's bands read the references the game's manifest names, in the checkout they run in (the second game's kept style reads decided: hue, vibrancy and busyness pass with their numbers); `yard job T6` measures the kept style from the manifest, a fixed set claiming no seeds; coverage asks every pose the game's plan paints; a batch with a picture the check cannot place, or a part that read nothing, fails and names it (the partial-read plant); an ask blocks only the stage named to close it, which its briefs and launch say, and `yard ask` answers it; the judgment seats of T2, T6 and T3 run on the strongest model; a plant reads a game's own folder; T5's job reads the game's forks, which T4's text says to write. T6-outline, T6-screens and T6-finals answered with what they need (`yard/notes/harness-HA2.notes.md`). Checked: at a gate, references with no picked style fail vibrancy, where the band was listed and the stage would end (`yard/notes/harness-HA2.md`). | Medium | HA |
| **HB, the runner and the tests.** What the second game's first stages left to the maintainer's hands | `harness/run/{stage,lanes,journal,run-folder}.ts`, `harness/cmd/{advance,check}.ts`, `loops/client.ts`, `harness/reference/parity.ts`, `harness/checks/parity/**`, `harness/plants/{parity,lint}/**`, `harness/checks/story/run.ts`, `harness/stop/{read,write}.ts`, `harness/stages/{T2.synthesis,T3.synthesis,T4,T5,T6.synthesis,T6.revise,T7}.md`, `harness/scaffold/scaffold.ts`, `harness/check-files.txt`, `harness/test/fixtures/**`, `harness/test/live-games.test.ts`, tests beside them | N2's `stage end`, N6's `advance`, HA's regate and parity tables, X5's loops | Each with a test that fails without it: a held lane takes the trunk before each launch and at each gate, a lane holding a round's uncommitted work is left as it is and its gate merges, a conflict is undone and holds the launch (scratch repositories and the dry run); a loop at a stage's end leaves no process and no changed file; the first game's client build's two rewrites are put back by the graphics loop; `advance` commits the run's folder by its path on the trunk, never a secret, and a trunk moved only in run folders keeps the loop's pass; the plan is read at `bible/plan.ts` and the packet at `packet-<style>.md`, where the stage texts put them; `parity.screen-list` reads both tables (plant `parity.unmarked-line`); the harness's tests read fixture games, and a lint fails one that names a live game (its plant `harness/plants/lint/names-live-game.txt`). `yard/notes/harness-HB.md`. | Medium | HA, HA2, X5 |
| **HB, the art tools.** What the second game's style stage asked of the art tools, and what would stop its first act's art | `tools/art/check/{screen.py,pixels,rules,batch,check,references,record,game}.ts`, `references/four-dollars.json`, `tools/art/{finals,catalog,people}.ts`, `tools/art/codex_image.py`, `games/four-dollars/art/finals.ts`, `harness/checks/art/{run,screens,outline,coverage}*`, `harness/plants/art/{busy-screen,lost-outline}*`, `harness/targets.ts` (`art.outline`), `docs/yard/delve/style/references.json` (recorded by the tool), tests beside them | HA2; M1's art check; M2's catalog | Each with a test that fails without it: a composed screen is read whole against the screens the owner accepted, at its own width (the first game's three recorded at every width a game ships, equal to the style stage's own measure); a figure that loses its outline on its ground fails; `pnpm art:finals` reads a game's own table (the first game's finals the same, byte for byte, as before; a data-table game painted by Pillow); the catalog paints the game's pose plan and finds a packet an art stage can amend; coverage asks nothing of the scaffold and holds every key at G3; the art check places the first game's pieces; each art stage's catalog sizes the disk plan at the art plan's figure; one image batch at a time, stopped after three failures in a row. The first game's art check reads the same. `yard/notes/harness-HB-art.md`. | Medium | HA2 |

### Wave 5

| Unit | Paths | Reuses | Check | Size | Needs |
|---|---|---|---|---|---|
| **K1.** `backtest` and `selftest` | `harness/cmd/{backtest,selftest}.ts`, `harness/plants/second-form/**`, `harness/fixtures/{index.json,answer-key.md}` | Every check; K0 | Section 9's table printed with two result columns. A plant of a second form for each of the 15 claims of "Caught", written by an agent that did not write the check. The null pack is clean. The pending count is zero. | Large | D1, D2, S2, M1, Z1, Z2, N5, K0 |
| **Y1.** The scaffold, `yard new`, the skill | `harness/scaffold/**`, `harness/cmd/new.ts`, `.claude/skills/yard/SKILL.md` | The game folder's tree (8.1) | `yard new` makes a folder whose pack compiles, plays in the text game and passes `pnpm game`. The art folder's ignore and LFS lines are added and a test picture is a pointer. The disk plan is printed. The first line says where the player stands (4.4). A fresh session with only the skill reaches the first launch line, which needs the lanes made first (`yard stage lanes --make`). Done in wave new (`yard/notes/harness-wave-new.md`): `yard new` makes four sparse lanes when the machine has none, and a gate with no registered check waits for the session's judgment (`advance --judged`, a `by hand` row). | Medium | N1 to N6, X1 |

## 5. Wave 6: the acceptance run over Four Dollars

The harness is run over the first game from its state on the trunk. It passes
when it finds what the owner found. It can fail.

### 5.1 Written before it starts

| Thing | What |
|---|---|
| The floor | The table in 5.2 below. It is in this file now, before any check exists. |
| A fixture for every claim | `harness/fixtures/index.json` names a commit and a path, or a fact file, for each "Caught" row of section 9. A row with none is re-marked before `backtest` first runs. |
| The answer key | An agent that wrote no check lists, from the code, the faults the trunk still holds: every fault of B 5.13 to 5.15 not yet fixed, and every finding of the story audit. It goes in `harness/fixtures/answer-key.md` after U0 and before `yard check` first runs on the game. Three faults are already fixed on the trunk (a rarity mark on every card face, every enemy's pattern, resizing). They are proved on their old state in reading 1, not looked for in reading 3. |
| The marks page | The first thing on the run's first page (1.3). |
| The starting state | `state.json` is seeded by running each earlier stage's gate on the game as it stands. A red gate is a fix stage, never a stage marked done. |

### 5.2 Reading 1: on the fixtures

`pnpm yard backtest`.

| Must be red on its fixture | Fixture |
|---|---|
| The Grit card's spend is in the top five uses, and an upgrade is worth more than a relic, found blind | The anchor |
| Both spike checks fail | The anchor |
| The cap census lists Mean Drunk's cap, and the default removes it | The anchor |
| The economy step's proposal is refused | Its export |
| The scry property fails | The plant that restores rule 90 |
| The tray over the hand fails; the clipped button fails | Their frame facts |
| Intake returns a census and no gate for the summons sentence | The message |

| Line | |
|---|---|
| **Pass** | Every line above is red on its fixture. Both spike checks pass on the two passing controls. At least 13† of the 15 "Caught" claims of section 9 show two reds. († is this plan's number.) |
| **Fail** | A line above is green on its fixture. The check is rewritten, not re-marked, and reading 1 runs again. After two rewrites the acceptance run stops with a report that names what the harness cannot catch. |
| **Fail** | Fewer than 13 of the 15 claims show two reds. The claims that showed one are re-marked "this form", and the run stops for the same report. |

### 5.3 Reading 2: blind

C2 on the anchor, names scrambled, in a tree with no notes.

| Line | |
|---|---|
| **Pass** | The spend of the Grit card is in the top five uses. Study is above a relic, and a relic above Rest. The value of a free draw rises with the copies of the Grit card. "Nothing pops off" is reported. |
| **Printed, and not part of the floor** | Whether the best three-act builds hold draw, Grit, multi-hit and Block together. It is the owner's hardest ask and a clause of the go line. The page says each time whether it was met. |
| **Printed** | C0's count of human runs, and the reading if there are any. |
| **Fail** | A clause of the pass line is missed. |

### 5.4 Reading 3: on the trunk

`pnpm yard check --all --game four-dollars`, before any fix.

| Line | |
|---|---|
| **Pass** | The list of faults holds every line of the answer key. |
| **Fail** | A line of the key is missing from the list. A check for it is written or fixed, and reading 3 runs again. What the list holds beyond the key is read by the agent that wrote the key: each extra is a real fault or a false alarm, and more than one false alarm in ten† fails the reading. |

### 5.5 Reading 4: the run

The stages F1 to F8, on the real game, with the session watching.

| Stage | Here |
|---|---|
| F1 | The story rewrite. `docs/yard/noir/story-v2/BUILD.md` is 37 units written against two branches; its paths are changed to the trunk's first. This runs the `author`, `art-batch` and `look-fix` shapes for real. |
| F2 | Getting good on the whole run. |
| F3 | Tuning on Hard, only if the player stands at go. |
| F4 to F8 | Variants, words, integration, the shelf build, the page. |

The stage texts (`harness/stages/*.md`) and `head.md` are deliverables of this
run. Every act of the session outside launch, `advance`, revive and intake is
a journal row of kind `by hand`.

| Line | |
|---|---|
| **Pass** | The run reaches F8 and writes the third page. The page shows the grade with its sources, the marks page, the change list with caps removed and kept, "not measured" with its counts, and the count of `by hand` rows. From F3 onward there is no `by hand` row. |
| **Fail** | A gate that only a hand could pass. A stage text rewritten mid-stage counts as a hand. The stage is fixed in the harness and run again. |
| **Not a line** | The grade. If the player stands at weak go or no-go the game ends "complete, untuned" by rule. The harness is still proved or not by readings 1 to 3 and the line above. |

The run is 60 to 110 stage-hours (estimate: the story rewrite alone is 37
units, 7 of them art batches).

### 5.6 What the owner is shown

The third stop page of Four Dollars, with the marks page in front. The owner
plays first. What they say becomes rows, and a verdict becomes the anchor.

## 6. The rehearsal, and what starts the second game

**REH. A short game through its second stop.** One act, about 30 cards, 8
encounters, 40 pictures, drawn stand-ins allowed for cards and relics. The
session picks a theme far from noir and logs it; the owner chooses the theme
of the real second game, so the harness cannot start that one. The default
stops are passed without the owner. It runs T0 to J2, which the acceptance run
does not. It starts when Y1 lands, beside the acceptance run.

**X4. The mechanic contract** is built at the rehearsal's T3, against two real
mechanics: the first game's and the rehearsal's. Built 2026-12-08 at the second game's T3 (delve's course and noise):
the contract is `docs/yard/harness/X4-contract.md`, the record and a game's T4 recipe `yard/notes/harness-X4.md`.

| Unit | Paths | Check | Size | Needs |
|---|---|---|---|---|
| **X4** | `packages/core/src/mechanic.ts` (new), `packages/core/src/{state,observe,actions,rules}.ts` and the engine's turn, damage, forecast, intents, clone and run paths, `packages/mechanics/**`, `packages/sim/src/turn-search.ts`, `harness/checks/mechanic/**`; a fixture game in `packages/sim/test/contract/`. The rehearsal's modules are its own T4's; the gesture table (a game client's `gestures`, `packages/shell/src/game.ts`) is its T7's | Built: the behaviour digest and the text digest are unchanged for Four Dollars, and the trace gate changes only where state moved (schema 13's card tiers), shown by its items replayed in the old shapes. Two fixture modules, written only against the contract, play whole fights in the text game and by the greedy and searching players, with a test for each of ask T3-contract's eight things. `mechanic.contract` (T4's gate) passes the fixture, fails its plant, and is blind for a game with no plan. Not yet: the rehearsal's mechanic in the browser, and its pilot on A2's tests (its T4, T7 and A2 come first). | Large | X2, X3, X5, Q4a, the rehearsal's T3 |
| **REH** | `games/<id>/**`, `runs/<id>/**` | Every stage from T0 to J2 completes under the harness, so none is marked `first run` afterwards. The second page is written. The plan in agent-hours and the disk plan are measured and replace the 250† of 2.5. | Large, 15 to 25 hours beside the acceptance run, plus X4 | Y1, X4 at its T3, X5 and M2 before its G2 |

**A game is started with no stops when:** every unit above has landed; the
acceptance run has passed readings 1 to 4; the rehearsal has written its
second page; and no stage is still marked `first run`. Below go the run is
still started if the owner asks, and its first line says it will end
"complete, untuned".

## 7. Time

Estimates, from the hours above and the first game's rate of about 19
stage-hours a day in a lane. Nothing here was run.

| Day | Lands | The owner has |
|---|---|---|
| 1 | U0. R1 and H2 beside it. | |
| 2 | Wave 1 | The retune's tunings to play, recorded, marked draft |
| 3 | Wave 2 | |
| 4 to 5 | Wave 3 | The go line, with its numbers |
| 6 | Wave 4 | The first reading of their own runs, if they played |
| 7 | Wave 5. The acceptance run and the rehearsal start. | |
| 11 to 13 | The acceptance run ends | Four Dollars' third page and its grade |

The players' chain sets the pace. If Q4b reports short of go, days 6 onward
hold for the harness and the grade is "complete, untuned" until the player
improves.
