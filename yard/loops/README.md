# The two loops

The owner, 2026-12-05 (`docs/yard/BRIEF.md` 5.6): "I want a super efficient setup: just a gameplay loop and a
graphics loop." and "We'll do the full integration test once at the very end." Each loop is one command, fast
enough to run after every change, and neither needs the other.

A red loop is a finding, and holds no stage (the owner, 2026-12-21, BRIEF 5.89). A stage's end asks one thing, whether
the game can be played through: `pnpm yard playable --game <id>`, a minute, which walks whole runs by the rules, builds
the client and plays one run in a browser (`harness/run/playable.ts`). Once the stage has landed, its loops run whole on
the landed commit beside the next stage's work, and each failing step goes to the stage that can mend it (DESIGN 2.6).

| Command | Loop | What it does | When |
|---|---|---|---|
| `pnpm game` | gameplay | Plays and measures the game with no browser: the engine, the content, the rules' text, the text game, the simulated players, the sims. Never builds or tests the client; compiles it (`tsc -p packages/client`, seconds) so the trunk always compiles. Its budget is 90 s; 66 to 71 s on 4 workers at ordinary load (bench 1.00 to 1.08 before each run, 2026-12-08, L2; 198 s before it). | After every change |
| `pnpm game:soak` | gameplay | The slow tests that play whole runs, the trace gate, the behaviour digest under a planted move, the sweeps whose samples `pnpm game` runs, a small fire census, the harness runner's dry run through real lanes, the lanes' tests and the machine's. Its budget is 6 minutes. On 4 workers its own work is more than 6 minutes can hold (12 to 13 minutes on a loaded machine, 2026-12-07; 48 before L1); on 8, the same files' times give about 5 minutes (an estimate; not yet run on 8). `--lab` adds the strategy lab's acceptance, 20 to 40 minutes. | Before a step is called done; `--lab` after a change to the lab, the pilots or the sim's search, and before a review stop |
| `pnpm game:frames` | gameplay | Plays the game headless and records the frames the graphics loop draws (`loops/frames.jsonl`). About 30 s on a quiet machine, many minutes on a loaded one; under a second when the game has not changed. Each round of play is kept as it ends, so a record stopped part way resumes at the next round. | After a change to the game, before the graphics loop runs |
| `pnpm gfx` | graphics | Typechecks the client, then side by side runs its unit tests (all but `*.soak.test.ts`) and builds it, loads every recorded frame with motion frozen, checks what each draws and photographs it, writes each frame's facts at five sizes, then draws what a hook draws with no save behind it (card and lead galleries, the symbol sheet, the title). Never plays the game. About 2 minutes, plus about 4 for the facts after a change to the client. On a game the shell draws (`--game <id>`): the shell's typecheck and tests, the game's build, the shell's frames pass over the frames its page scripts, and the facts. | After every change |
| `pnpm gfx:input` | graphics | Builds the client, runs the resize sweep, and checks drag, aim, keys, touch, tooltips, drawers and motion on loaded states, each a frame or a fixture, never a whole game. About 3 minutes. | After a change to input |
| `pnpm full` | neither | Integration, the whole game in a real browser. The first game: the client's slow unit tests (`packages/client/test/**/*.soak.test.ts`), whole runs clicked through a real browser, SPEC §15's acceptance list, sound over a played run, a lost run's account (`pnpm client:e2e`), tens of minutes. A game the shell draws: the whole game from its title to an ending by the game's own gestures, the sim's expert choosing, in step with a headless copy, on each difficulty at two window sizes, each run's record replayed, three planted faults caught (`loops/whole.ts`; 1 to 3 minutes on the fixture games). | Once at a join (J1) and once at the integration (F6) |

How to work in each loop is below: [the gameplay loop](#the-gameplay-loop) and
[the graphics loop](#the-graphics-loop). [What neither loop covers](#what-neither-loop-covers) is `pnpm full`'s.

## Before you start

- Run every command from `yard/`. Node 24 or later and pnpm 10; `pnpm install` once.
- The graphics loop needs Playwright's Chromium (`@playwright/test` 1.65.0, in `~/Library/Caches/ms-playwright`) and
  the art: set `YARD_ART_OUT` to the frozen art folder, for example
  `export YARD_ART_OUT=<main checkout>/art-runs/yard-noir/final/B-frozen-1205c`. Without it the build draws its
  stand-ins and the checks hold those instead.
- Every loop, sim command, wiki and players command and the text game takes `--game <id>`: the game by its manifest,
  `yard/games/<id>/game.json` (`packages/core/src/manifest.ts`), four-dollars when none is given. A step or command
  that needs a part the game lacks (a wiki, a client, a recorded trace, the STAND-IN bench's cases) says which part:
  `pnpm game` lists such a step as not run, and a command that needs it refuses. The graphics loops draw any game
  whose manifest names a client (`loops/client.ts`; docs/yard/harness/X5-shell.md): the first game by its own client
  (`packages/client`), a game whose client is a module by the shell (`packages/shell`). `pnpm gfx --dry-run` and
  `pnpm gfx:input --dry-run` print what they would run for the game.
- The first game's graphics loop draws what the gameplay loop recorded (`loops/frames.jsonl`, which its client reads
  there). Git ignores the file, so a fresh worktree has none: `pnpm gfx` and `pnpm gfx:input` record it first
  (`pnpm game:frames --game <id>`, a few minutes; seconds when its cache under `loops/.cache` holds the game). A game
  the shell draws has no recorded frames yet: its page scripts them (`__yard.frames()`), and the loops keep them in
  `loops/.cache/<id>/frames.jsonl`.
- The machine is shared. Each sim and gameplay command takes `--workers N`; its default is the fast cores less 4.
  Every sim pool, lab pool and loop test step takes its threads from one worker lock for the machine
  (`packages/lock`, 8 slots here): a job waits for its share and runs on what it is granted, and `--workers` narrows
  a job but never widens the machine. `pnpm lock` prints who holds the slots.
  `pnpm gfx` uses four browser pages, `pnpm gfx:input` four Playwright workers, both on port 4831 (`YARD_GFX_PORT`
  moves it when another worktree's loop holds it).

## The contract between the loops

The gameplay side owns both halves of the contract. The graphics side reads them and changes neither.

- **The protocol's types**: the observation, the events and the save (`packages/core`'s exports, rendered by
  `packages/protocol`). A change to one of them is a contract change: the gameplay side makes it, and its loop
  compiles the client so the trunk never stops compiling, but does not test the client. When the change breaks the
  client's compile, the gameplay side makes the smallest edit in `packages/client` that compiles (a renamed field
  read under its new name) and says so in its commit; the graphics side then runs its loop on it.
- **The frame file**, `loops/frames.jsonl` (not in git; `pnpm game:frames` writes it): JSON lines, each one frame:

  ```
  {"id": string, "tags": string[], "save": <a save exactly as the engine writes it and the client's session loads it>}
  ```

  A frame's id says where its state came from: `run/<skill>/<difficulty>/<seed>/<n>` is the state after `n` actions of
  that skill's whole run on that seed, `encounter/<skill>/<seed>/<n>` the same in a sampled encounter (a random deck,
  as the fire census draws them), and `encounter/<skill>/<case>/<seed>/<n>` one of that case alone, played when an Act 1
  case's beat has no frame after a round, or while the flood at Sluice Gate Nine lacks one of its states (its water at
  each level, its fall, the strikers there and gone, Hale's first turn). `pnpm game:frames --seed <seed> --skill <skill> --every 1` (with `--hard` for a
  Hard run) records that whole run state by state, to look at what led to a frame.

  Tags come from this vocabulary and no other, as `packages/sim/src/frames.ts` (`frameTags`) settles them:

  | Tag | Meaning |
  |---|---|
  | `case:<id>` | The case on screen. |
  | `beat:<n>` | The open beat, from 1 (the last once every step has filled). |
  | `tier:normal`, `tier:elite`, `tier:boss` | The case's tier. |
  | `turn-start` | A player turn has just started: the step into this state started it and nothing is played yet (a run's cold open counts). |
  | `tell` | A wave's tell shows: the Scene's, or a waiting enemy due next turn. |
  | `wave-in` | A wave came in at the end of the enemy turn just played; the new turn has just started. |
  | `just-in` | An enemy came in during this turn (a cleared room, a step's call, a last wave again): it will not act in the coming enemy turn, and its intent is for the turn after (rule 54, the observation's `justIn`). |
  | `choice:<kind>` | A choice is pending: a card's (`scryPlace`, `topdeck`, `exhaustFromHand`) or a reward's (`card`, `eliteRelic`, `bossRelic`). |
  | `drunk:<n>` | Augie's Drunk. |
  | `hand:<n>` | Cards in hand. |
  | `enemies:<n>` | Enemies standing. |
  | `dying` | The coming enemy turn, after Block, takes all of Augie's HP (the observation's `incoming.afterBlock` >= HP). |
  | `meter:<n>` | A case with a rival: its meter's boxes filled (rules 60, 61; the water's level at Sluice Gate Nine). |
  | `meter-down` | The step into this state took boxes off the rival's meter (rule 60's drain: the water falling after Close the gate). |
  | `people:<n>` | In a fight: the bystanders standing in the picture (rule 184; one leaves as her `until` step fills, as the strikers do when Get the men out fills). |
  | `screen:office`, `screen:study`, `screen:shop`, `screen:reward`, `screen:relic`, `screen:won`, `screen:lost` | A screen between fights: the observation's view (`office` is the board, drawn as Augie's office; `shop` the Fence; `reward` is a card reward, `relic` an elite's or the boss's relic). |
  | `screen:rest` | The board just after a rest healed: the save is that board, and the client plays its rest beat over it (Rest has no view). |
  | `screen:map`, `screen:district` with `district:<id>`, `screen:close`, `screen:file` | A place between cases drawn from an office frame (office-and-city.md §1.1): the same save, opened on the city map, a district, the day's close scene or the case file (`__yard.place`). Of each act, the office with the most leads gives them; its id is the office's with `#` and the place. |
  | `screen:card`, `screen:prologue` with `prologue:<phase>` | The case's name over its fight's first frame (each act's first case's first turn; there is no card before a case since BUILD-WORDS W3) and the run's opening (`freeze`, `black`, `panel0`, `panel1`, `panel3`, `act`; the first run's cold open), drawn over that frame's save. |
  | `screen:cutscene` with `cutscene:<id>` and `panel:<n>` | A picture of a cutscene between acts (rule 186): `1-closing` (4), `2-opening` (3), `2-closing` (3), `3-opening` (4), drawn over the next act's cold open's first turn as the notebook plays it (`__yard.place`). The graphics loop shoots each at every size, 1024 among them. |
  | `screen:cutscene` with `cutscene:ending`, `panel:<n>` and `ending:<picture>` | A picture of the won run's ending (R9; story v2 K7), played by the same player, drawn over a won frame (`screen:won`): the Ledger, the court, the doorstep and the last image, and the last image again with each flag the ending reads toggled in the save (`joe_put_down`: the last image alone), so both last images are drawn. `ending:<picture>` names the painting (`ledger`, `end.court`, `doorstep_home`, `last_image`, `last_image_alone`). |
  | `seam:<beat>` with `screen:heal`, `screen:act-card` | The seam into a later act over its cold open's first turn (rule 186): the heal between acts (`heal`, the HP bar filling) and the act card, its number alone (`act`). The cold open's fight follows the opening's last picture: an act's day 1 has no office (BUILD-WORDS W3). |
  | `scenes:<n>` | On a `screen:file` frame: the cutscenes its case file lists, to play again (two for each seam crossed). |
  | `screen:calendar` | The office's calendar opened large, drawn from the same office frame as the map (its strip of twelve days; in an act with a late case, rule 107, its day 11 holds that case). |
  | `day:<n>` | The day of the act. On every frame. |
  | `act:<n>` | The act (1 to 3). On every frame. |
  | `act-card:<n>` | The first state of a later act: the step into it showed that act's card (the `actStarted` event, run-whole.md R8). It is the cold open's first turn. |
  | `leads:<n>` | Leads open on the board (with `screen:board` or `screen:rest`). |
  | `tip` | The board holds the hot tip's elite, open today only (rule 187). |
  | `forced:<rule>` | The board on a day a lead must be followed (rule 120, the midpoint on the act's last free day; rule 132, Hard's first elite): the office's door is the way on, and the case file and the map drawn from it (`#forced-file`, `#forced-map`) carry no FOLLOW. |
  | `find` | The board holds a lead whose case would give a piece of the kit today (rule 190), shown beside its pay on its card and pin. |
  | `last:<case>` | The board's close tells this case (the run's last encounter). Of Act 2's office the morning after Down Number Nine, both of its closes are drawn (`screen:close` with `close:down_number_nine` and `close:down_number_nine.walt_home`, Walt home toggled in the save). |
  | `kit:<n>` | In the act that keeps a kit (rule 189): the pieces in it, the book's too. On every frame of that act. |
  | `found:in`, `found:refused` | A card reward whose step put the closed case's find in the kit, or paid its 15 gold for a find the kit did not take (rule 190): the receipt shows it. |
  | `rite:<n>`, `set:<n>` | In a fight whose open beat's steps are worked with the kit's pieces (rule 193, the last boss's rite): how many steps wear one, and how many have filled, each piece set at its mark; after that beat, `set:<n>` alone. |
  | `foe:<id>` | In a fight: each kind standing (Graves, Ashworth's Reflection). |
  | `started-by` | In a fight: a step started with symbols from flags or a piece (rules 141, 193), named under its pointer (the Ball's exhibits on Serve the papers). |
  | `stands:<figure>` | In a fight: each bystander's figure, their own id or the pose the stage names. Dot is `stands:dot_vault`, `stands:dot_loft` or `stands:dot_cage` while the Ragman holds her and `stands:dot` once she is out, behind Augie (the Vault's and the Roofs' beat 2, the Cage's beat 3; C1). |
  | `line:<who>` | In a fight: a line shows (rule 175's opening, a beat's line or a filled step's), with its speaker's face beside it: a person's id (`line:ashworth`, his face cut from his lectern figure at the Ball), `augie`, or an enemy's id. |

Beside the frame file the graphics loop draws the client's own frames (`packages/client/gfx/client-frames.ts`, written
to `gfx/out/client-frames.jsonl`): the combat screen's reference states (`ref/<id>`, three of them on staged games,
geometry tests no real play reaches) and the scripted examples the browser specs loaded (`ex/<example>@<moment>`).
They are kept under a hash of the engine, the content and the client's hooks, so they are built only when one of
those changes.

## Who owns which path

A builder edits only the paths its loop owns, so the two builders never edit the same lines. A path not listed is
neither loop's; change it only when a task says so.

| Path | Owner |
|---|---|
| `packages/core` | gameplay |
| `packages/mechanics` | gameplay |
| `packages/content-noir` | gameplay |
| `packages/protocol` | gameplay |
| `packages/sim` | gameplay |
| `packages/players` | gameplay |
| `packages/wiki` | gameplay |
| `loops/game.ts`, `loops/soak.ts`, `loops/frames.ts`, `loops/frames-rounds.ts`, `loops/steps.ts`, `loops/shared-worker.ts`, `loops/.gitignore` | gameplay |
| `vitest.config.ts` | gameplay |
| `packages/client` | graphics |
| `loops/gfx.ts`, `loops/gfx-input.ts`, `loops/facts.ts`, `loops/full.ts`, `loops/whole.ts` | graphics |

In `package.json`, each loop's own script lines (`game`, `game:soak`, `game:frames`; `gfx`, `gfx:input`, `full`)
belong to its owner.

## The gameplay loop

- **`pnpm game`** runs side by side: `tsc` on each gameplay package, their tests and bins (`tsconfig.test.json`), the
  loops, and the client (the contract: compiled, never built or tested); vitest's `game` and `game-isolated` projects
  (every gameplay package's `*.test.ts` but the slow ones: the engine, the content and every content lint, the rules'
  examples, the text game, the players' and the sims' unit tests, the worker lock's, the loops' own
  `loops/*.test.ts`, and the wiki built with every check `pnpm wiki:check` runs, in `packages/wiki/test/build.test.ts`),
  less the tests tagged `sweep`; and the harness's own steps (`yard ledger check`, the harness's tests, `tsc -p
  harness`, the shapes' and briefs' tests, intake's, the stop page's and the restart job's tests, the screen checks'
  and readers' tests, the story checks' tests and `tsc -p packages/lint`, the art check's tests and `tsc -p
  tools/art/check`); and, for a game whose manifest names a wiki, that wiki's check (`pnpm wiki:check --game <id>`: the
  wiki built in memory from the game's wiki module, its `wikiGame`, with every check of its build: every keyword linked,
  every number on a page the game's data, every rule's text the bible's, every link to a page), listed as not run for a
  game with none. It prints one line a step and the output of a step that failed. The vitest projects' steps hold the worker lock's slots while they run.
- **`pnpm game:soak`** runs, side by side: vitest's `soak` project (the `*.soak.test.ts` files, which play whole runs
  or thousands of encounters and searches); `soak-trace`, the trace gate and the behaviour digest over its items, on the trace gate's own threads; the
  fire census at a small size (`packages/sim/bin/coverage.ts 300 30 20`), which fails on a crash, a broken invariant
  or a run that never ends, and after it the sweeps (`sweeps`); the harness runner's dry run (`harness/test/dryrun`,
  about 4 minutes): the stage graph walked on stubs through every failure path, each lane stage through a real lane of
  a scratch repository with a bare remote; the lanes' tests (`harness/test/stage`, about 7 minutes): `stage start`,
  checkpoints and `stage end` on scratch repositories; and `advance` in its lanes (`harness/test/lanes-run`, about 20
  minutes): what holds a landing and what does not, a landed commit's reading, a session killed mid-lane, a late row, a
  stage parked and resumed; and
  the machine's tests (`harness/test/machine`, about 40 s): the reaper, the disk plan, jobs, the bench and the browser
  guard, on processes and scratch folders of their own. Every soak test carries its own timeout, long enough for a
  loaded machine. `--lab` adds `lab-soak`, the strategy lab's acceptance (`packages/discover/test/*.soak.test.ts`: lab
  passes on the planted and probe games at 2 workers each, 20 to 40 minutes, more than any soak's budget): run it after
  a change to the lab, the pilots or the sim's search, and before a review stop.
- **A loop's budget** (DESIGN 2.5, L86): `pnpm game` prints its time and does not stop at its budget. The reading of a
  landed commit stops a loop still running at its hard stop, `loop.hard-stop` times its budget with a loaded machine
  allowed for, and says it was not read. `pnpm yard bench` says how much of the machine's load is the harness's own.
- **The trace gate** (`packages/sim/src/trace.ts`, `test/trace/digest.txt`): every named skill plays 6 Regular and 2
  Hard runs and 12 sampled encounters, and the expert's first build plays the STAND-IN bench; each item's digest of
  every action, search result, event and result must match the one recorded. A speed-up never re-records it; a
  change to the game or the bots does: `node packages/sim/bin/trace.ts --write`.
- **Proving a refactor that moves state** (BUILD.md X2). The trace gate hashes the state, so a move of one field
  changes it. These hold behaviour instead. Before the refactor: `pnpm sim:digest --out <file>` (the legal actions
  offered, the action taken, the health and each result, over the trace gate's items, 2 threads), `pnpm gfx:pictures
  record loops/frames.jsonl --out <records>` (each frame as its start and the actions that reach it) and `pnpm
  gfx:pictures take A`. After it: `pnpm sim:digest --against <file>` (exit 1 on any change), `pnpm gfx:pictures
  convert <records> --out <frames>` (the frames made again in the new build; a frame whose path now plays to another
  moment is refused), `pnpm gfx:pictures take B --frames <frames>` and `pnpm gfx:pictures diff A B`, which names each
  changed picture's box and any shift of up to 4 px. A take draws in software and in two browsers, and lists a frame
  the two drew differently as unsteady instead of judging it. About 1 s a frame.
- **The tiers** are vitest projects in `vitest.config.ts`, which reads each file to place it, so a new file needs no
  line there. A test file is slow (`*.soak.test.ts`) when it plays whole runs or many searches. Split a file whose
  cheap part should stay in `pnpm game` (search.test.ts' spend scoring is spend.test.ts; its tree against brute force
  is search.soak.test.ts), or run the same checks on a sample: `fork-meter.suite.ts` holds the fork meter's checks,
  which `fork-meter.test.ts` runs on 3 greedy runs and `fork-meter.soak.test.ts` on whole T2 runs (`lead-board` the
  same). One test over the whole content whose file's other tests are its sample carries the `sweep` tag (`it(name, {
  tags: ["sweep"] }, fn)`, its work inside the test): `pnpm game` skips it and `pnpm game:soak` runs it. A test that
  plays many runs or fights can run twice in its file, on the whole input tagged `sweep` and on a small one untagged as
  `pnpm game`'s sample, each played in the first test that reads it (L2, 2026-12-08: the census's T2 runs, the behaviour
  digest's share, sim:spread's three runs, lint 6's model over the whole content, and the elites' takes).
- **Shared workers.** The `game` project's files share a worker, which evaluates the engine, the content and the sim
  once instead of once a file (L1, 2026-12-07). A file that mocks a module (`vi.mock`) runs isolated in
  `game-isolated`, found by reading the files. `loops/shared-worker.ts` fails a shared file that leaves `process.env`
  or the working folder changed: put it back in `afterEach`, as `loops/steps.test.ts` does.
- **`pnpm game:frames`** writes `loops/frames.jsonl` (and keeps it in `loops/.cache`, keyed by a hash of the engine,
  content and bots, so an unchanged game costs nothing; `--force` plays again). Each round of play is kept as it ends
  (`loops/.cache/frames-<hash>.rounds/`), so a record stopped part way resumes at the round after the last one kept and
  plays what it would have played; the rounds go once the record is whole. When `pnpm gfx` or `pnpm gfx:input` records
  the frames first, the record has a budget of its own (40 minutes, `YARD_FRAMES_BUDGET_S`) and its time is noted as the
  loop's waiting, which a stage's end does not count against the loop's budget. A record stopped at its own budget keeps
  its rounds; the loop then runs every step but those that read the frames (the client's unit tests, the frames pass,
  the facts, the resize sweep, the input specs), says so, and does not fail for them. Its states are real play by the named
  skills, in rounds until every needed item has one, and a small set of them is kept that covers: every value of the
  vocabulary above (each case of all three acts, each act and each later act's card, beat, tier, choice, Drunk 0, 3
  and 5 (10 where real play shows it), hands of 3 to 10, 1 to 6 enemies, every screen, the won run's ending among them, the office with 2 to 5
  leads; each act's office, Fence, Study and Rest where real play shows them; rows of 7 to 9 where real play shows them); every Act 1 case's every beat (its first turn and a later one, a
  tell, a wave in, where real play shows them), and Acts 2 and 3's cases' beats and tells where real play shows them; each screen between fights on
  an early, a middle and a late day; and every state of one whole fight of the first case, the wine cellar and Big
  Sal's office (cards played, energy spent, a choice open: what no tag tells apart). The report
  (`loops/.cache/frames-<hash>.report.txt`) names the frame each item got; the command fails when a vocabulary value,
  a case's beat or a whole fight has none. `pnpm game:frames --seed N --every K [--skill S] [--hard]` records one
  whole run instead, every K-th state and the last, to `loops/.cache/run-<skill>-<seed>-every-<K>.jsonl` or
  `--out PATH`.
- **Tunings** (BRIEF 5.11): a game with named tunings is checked on its default by `pnpm game`; `pnpm game:soak
  --tuning NAME` plays the slow tests under another (YARD_TUNING), the census under it, and the trace gate against
  `test/trace/digest.NAME.txt` (`node packages/sim/bin/trace.ts --tuning NAME [--write]`); `pnpm game:frames --tuning
  NAME` writes `loops/frames.NAME.jsonl`, so the graphics loop can draw either. The first game has one tuning since
  2026-12-08 (BRIEF 5.19: extra loose folded into its content and dialled), so it names none.
- **After a change**: `pnpm game`; before calling a step done, `pnpm game:soak`, and `pnpm game:frames` when the game
  changed, so the graphics side draws the game as it now is. A change to the game changes which states the frames
  hold and their ids; the graphics side reads the new ones on its next run.

## Playing headless: the text game

A person or a model plays the game with no browser through either of two doors. Both print every screen as text,
name every legal action, and take a number from the list or the action's name.

- **`pnpm play [--seed N] [--hard] [--json]`**: one process for a whole run, one command a line on stdin (`quit`
  ends it). With `--json`, each screen is one JSON line, `{happened, observation, actions: [{n, name, key}]}`, for an
  agent.
- **`pnpm play:session <verb> --dir D`**: a run folder, one process a batch, which a model player uses one shell
  call at a time: `new --dir D --seed N` starts the run; `act --dir D "c1; c2; ..."` applies commands in order (a
  batch stops when the screen changes under it, a fight ending or a choice opening, and says which commands it did
  not apply); `show`, `replay` (every logged hash checked), `summary` (the result as JSON), `check` (the player's
  report) and `turns` (the run as game state, a block a turn: the status, the options, what was done, what followed;
  `--fights elite,boss` keeps those fights' turns) read it.

`packages/players/test/text-game.soak.test.ts` plays a whole Act 1 run to its end through each door with the
expert's choices (in the slow tier).

## The graphics loop

1. After a change, run `pnpm gfx`. It fails on a typecheck error, a unit test, a frame whose drawing breaks a check,
   or a drawn suite test, and runs every part to its end, so a failing unit test never hides a failing frame. A
   failing frame prints `FAIL <frame id> @<size>` and its problems, one line each.
2. Look at the sheets: `packages/client/gfx/out/sheets/index.html` (or the PNGs beside it). `by-case` and `by-screen`
   hold every frame at 1440 by 900, `sizes` the sample at 1440 by 900, 1280 by 720 and 1024 by 768, `skin-a` the
   sample in skin A, and `failing` every failing frame large, its problems listed. A failing frame has a red border
   and its id and first problem written over its picture. The photographs are in `gfx/out/shots/`, the checks' full
   results and each frame's time in `gfx/out/report.json`. The sample is the client's own frames, each case's first
   turn and the first frame of each screen.
3. To draw one case or one screen alone, in seconds: `pnpm gfx --tag case:wine_cellar`, `pnpm gfx --tag screen:fence`,
   `pnpm gfx --id ref/v2-boss` (repeat `--tag` to narrow, `--tag '!turn-start'` to leave a tag out). With a tag or an
   id the loop builds and draws only (no typecheck, unit tests or drawn suite). `--frames <file>` (or
   `YARD_FRAMES=<file>`) draws another frame file alone, such as one whole run from `pnpm game:frames --every 1`.
4. After a change to input, run `pnpm gfx:input` (a file or `-g "a title"` narrows it).
5. Resizing (BRIEF 5.13) is gfx:input's `resize.spec.ts`: each kind of screen dragged, flung, snapped, taken full
   screen and zoomed a frame at a time, every frame read after layout and before paint (`gfx/resize.ts`). To film it
   for a look, `node packages/client/gfx/resize-capture.ts --label NAME [--dist DIR] [--screens fight,fence]` writes
   a film, a strip and the findings per screen to `packages/client/shots/resize/NAME/`. Before the input tests,
   gfx:input runs the resize sweep (`loops/resize.ts`, `pnpm gfx:resize` alone, about 2 minutes on 2 pages): every
   kind of screen walked through the grid's five sizes and back a frame at a time and held to three tests (no blank
   frame, the layout after a resize equals a fresh page's, nothing moves farther than the window's edge moved), plus
   three planted faults that must fail. It writes `loops/.cache/<id>/resize/record.json`, which `screen.resize-sweep`
   reads. On a game the shell draws, the screens are the first frame of each page kind its page scripts.
6. Frame facts (`loops/facts.ts`, `pnpm gfx:facts` alone) run after the frames pass: one JSON file of facts for every
   frame at each of the five sizes of `harness/targets.ts` `SIZE_GRID`, in `loops/.cache/<id>/facts/` (not in git), with
   `index.json` (which file holds which frame at which size) and `report.json`. While it reads a page it holds the
   facts to the live checks (words at rest, a control inside the window, the move-on control, an overlay over the
   hand) and fails on any difference, then lays three planted faults that must show. Cached by the frame, the build
   and the walker: about 4 minutes on 2 pages after a client change, seconds when nothing changed. On a game the shell
   draws it then reads the pages as a phone does (`loops/phone-facts.ts`, `--no-phone` skips it).

   `--explain` (`pnpm gfx:facts --game <id> --explain`) then walks what they mark (`loops/explain-facts.ts`): every
   frame's words, unmarked things and symbols, and the frames at rest by the mouse and by a finger in Chromium and
   WebKit, each word and thing explained, held, gone into, taken to its wiki page and back, and each card offered held
   for its upgrades, with ten planted faults. It is asked for because it takes 6 to 25 minutes a game, and it feeds six
   checks that advise: `screen.keyword-marked`, `screen.hover-tooltip-click-wiki`,
   `screen.right-click-holds-the-explanation`, `screen.nested-explanations-click-to-wiki`,
   `screen.right-click-shows-upgrades` and `screen.one-symbol-a-kind-everywhere`. Read their lists with `pnpm yard check
   --game <id> --check <check>`. They hold no stage and open no fix round, and nothing that fails in the pass fails this
   step. Cached whole by the build, the walker and the frames.

   `pnpm gfx:hand --game <id>` (`loops/hand-facts.ts`) walks the hand of every scripted fight, by the mouse at 1440 by
   900 and by a finger in WebKit at 750 by 340: each card pressed twice in one place, lifted and let go over the hand and
   where nothing takes it, and still in the hand each time; then each card played by a drag and by a press on it and on
   its place. One to five minutes a game after `pnpm client:build --game <id>`; it writes `facts/hand.json`, which
   `screen.a-click-keeps-the-card` reads. That check advises.

   `pnpm yard touch --game <id>` (`loops/touch.ts`) asks more of fewer states: every card of the pool, the ones no frame
   deals among them, on one fight, an attack at each of two foes as well; whether what a card asks can be answered, after
   it is dragged and after it is pressed and its place pressed; and every control of each kind of page pressed once. A
   state is a frame of the page's own with the card put in its hand (`touch-state.ts`), so with `--at <url>` it reads any
   served build, an old one too. A choice nothing drawn answers is a finding, which `yard playable --cards` holds a build
   for, also where UNDO takes the play back; every other line advises. The upgraded cards come last, for what they ask, and
   the answer says how many of them the time let it try.

### How the frames pass works

`packages/client/gfx/run.ts` serves `dist/` on port 4831 and opens four pages in Playwright's Chromium in its new
headless mode, which draws WebGL on the GPU (`gfx/browser.ts`). Each page is frozen (`?hooks=1&frozen=1`): the
clock held from the start, every idle, the rain and every CSS transition and animation at its end, every placement
snapped, and the stage rendering one frame when a state or an image lands. For each frame a page loads the save
(`__yard.loadSave`), waits for its fonts, images and stage (`__yard.settled`), runs the checks in the page
(`__yard.check`, `src/shared/hooks/checks.ts`), photographs it, and reads the photograph's text contrast. Node reads
only the frames' tags; it never steps the engine. A check holds the drawing to the observation and the session's own
plan (the heart tag to Incoming, the ghost pips to the plan's landing); that those are what the engine does is the
gameplay loop's to hold (`packages/protocol/test/truth`).

### Adding a check

- A rule every state of a kind must keep (a fight screen, a screen between fights): a function in
  `src/shared/hooks/checks.ts`, called from `checkPage` for the screens it applies to, returning its problems as
  sentences. It runs on every frame at every size.
- A check one frame alone needs: an entry in `packages/client/gfx/specific.ts` naming the frame (a client frame's
  id, which stays put; a real-play frame's id changes when the game does).
- A state no save holds, drawn by a hook: a test in `packages/client/gfx/drawn/`.
- An interaction: a test in `packages/client/gfx/input/`, opening a frame with `loadFrame(page, tags)`
  (`gfx/input/frames.ts`) or a fixture with `__yard.load`; animation is checked by holding the clock
  (`__yard.clock.freeze()`) and stepping it (`advance(ms)`), never by waiting.
- A finding on a state the owner has not ruled on: an entry in `packages/client/gfx/known.ts` with why, held to its
  frame with `where` (a frame id at any size) so the same problem on another frame still fails. It is reported and
  does not fail the loop; one no frame shows any more is printed so it can be cut (after a change to the game, check
  whether the state moved to another frame before cutting it).

## What neither loop covers

`pnpm full` runs the whole game in a real browser once at a join (J1) and once at the integration (F6), never in a
loop. The play spec of `pnpm gfx:input` stays the short one (a run from the title to the first ending within its step
limit, its motion, undo and a save continued).

### A game the shell draws (`loops/whole.ts`)

`pnpm full --game <id>` builds the game, then plays it whole:

- **Who plays.** The sim's expert (`--skill expert`: T2's turn search with the fitted run policy), which plays to win
  and so reaches the last act. It is told the page's state through a headless copy of the game's engine, loaded in Node
  from the game's own client module, which takes every action the page takes and is held equal to it: it reads the
  pack's state inside the copy by its observation and a public model, as the sim's players do, so it knows no more than
  the page shows (`loops/player.ts`). An engine whose keys are not its pack's names how to make a turn of
  the pack's actions (`Engine.pack`, `packages/shell/src/engine.ts` `PackBridge`; the bench's places each card the pack
  plays and fires).
- **What it plays.** Each difficulty at 1440x900 and at 1024x768, from the title (NEW RUN, the difficulty, START) to an
  ending, every action made by the game's gesture for it (`ShellHooks.gesture`, `packages/shell/gfx/drive.ts`). Each
  difficulty's seed is the first whose run, played by the copy alone, reaches the last act and ends, a won run first
  (`--seed N` names one).
- **In step.** After every action: the page's observation (`__yard.observation()`) equals the copy's, the page offers
  the copy's legal actions, every number the page marks with `data-value-of` (read by the shell's facts walker) is the
  engine's, the page said no error, and the page's run moved (`__yard.revision()`), so a gesture the page did not take
  is told apart. The first difference stops the run and is printed with the action and both values.
- **Recorded.** The page records the run with the shell's own recorder (`&record=1`) and sends it to its run log; the
  test takes what it sends, and replays it through the engine (`packages/shell/node/replay.ts`) to the copy's final
  state hash.
- **Planted.** Three faults, one run each, must be caught: a view that shows one more than the engine's number, a
  fight's control that moves the game on taking no press, and a recorder that leaves one action out (`--no-plants`,
  `--plants-only`).
- **Its record** is `loops/.cache/<id>/full/record.json`, which the gate check `screen.recording-replays` reads at J1
  and F6 (B5.13-record): every run in step to an ending in the last act and replayed, every plant caught, of the build
  under the root.

### The first game (`pnpm client:e2e`)

`pnpm full` runs these, because each needs a game played through the page:

- The client's session over many played actions, with the sim's random or search player
  (`packages/client/test/**/*.soak.test.ts`, run first): a save restored after every step of random runs (`save`), undo
  and redo over random play (`undo`), the event player landing on `observe()` after every step of whole runs
  (`replay`), the guided cellar left at each action of its script (`guided`), the run's account and the profile over
  whole runs (`account`), and the cue table over four runs' events (`cues`). The client's other unit tests read the
  recorded frames (`test/shared/frames.ts`) and never play: the screen truth, the band's ghosts, the stage at rest
  after a replay, the previews and every control's key (`truth`, `band`, `stage`, `preview`, `controls`).

- A whole run clicked through the real controls, the page's observation equal to a Node copy after every action, and
  every executable example clicked (`e2e/act1.spec.ts`): the joint between the client's session and the engine on
  every action, which the loops test only on the two sides of the frame file.
- The sound following a played run and a loss's cut to Room 9 (`audio.spec.ts`): heard on transitions, not states.
- A lost run's account, Room 9 then the summary, and the title's profile count after it (`run-screens`, `screens`):
  the client's own history, written as a run is played, which a save does not carry.
- SPEC §15's acceptance list as one document (`acceptance.spec.ts`).
- Real-time motion as a player sees it (the idles, the rain, the cuts at 60 frames a second); the loops hold the clock.
- Anything only a look can judge: a picture painted facing the wrong way, art that reads badly.
