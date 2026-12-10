# Harness unit HM: several games side by side

Three games are built at once, and running them side by side showed where the harness made them wait on each other.
One set of four lanes served the machine, so one game's story stage held the gameplay lane and another game's could
not start. Two games' seats shared one scratch folder. A seat's own check left a file in its lane that the stage's end
refused. HM also answers the open asks the second and third games filed for the introduction, the names, and the built
art. The harness names no game: every fix is for any game, with a game's data in its own folders.

- HM-A built each game's lanes, each seat's scratch, a lane's check outside the lane, and the runner's own step back
  under a send-back (`harness-HM-a.md`).
- HM-B built the introduction of pictured screens, the names held to titles, the built step's skips and stale
  batches, and the text floor with Names on (`harness-HM-b.md`).
- The checker merged both on `yard-hm-a` and broke each item on scratch clones of the repository. Four defects were
  fixed, each with a test that fails without its fix (`harness-HM-check.md`).

## The asks

Each line is the answer the ask will carry, then the commits.

### Beast (`yard/runs/beast/asks.jsonl`)

| Ask | Answer | Commits |
|---|---|---|
| `T2-lane-verdict` | `yard check` run in a lane with no `--runs` writes its verdicts outside the lane, under the game's scratch (`<lanes folder>/<game>/scratch/checks/`), and reads the lane's run folder as before; the gate names its run folder, and every brief's gate line says where each goes. | `09941683f`, `a88d16e64` |
| `T2-intro-pictures` | An introduction may be screens in order, each a picture's key and its lines (a line may name who says it), drawn one at a time with CONTINUE, SKIP and Escape over a page that takes no press; `screen.intro-read` reads every screen, and a game that gives one page of `lines` is drawn as before. | `17edfc277`, `778cec1af`, `58bab1b5f` |
| `T2-entry-titles` | A research folder may keep `titles/<list>.json`, each title with where it was read and when; `research.names-list` lists from T2, and `research.names` fails at F6, every name of the manifest, the bible, the pack and the client that equals a title with case, accents, punctuation and a leading "the" dropped; a game with no titles folder is asked nothing. | `be0081eac`, `82d9e21bb` |

### Delve (`yard/runs/delve/asks.jsonl`)

| Ask | Answer | Commits |
|---|---|---|
| `T2-intro-pictures` | As beast's line above. | `17edfc277`, `778cec1af`, `58bab1b5f` |
| `T6-built-skip` | `pnpm art:build` names every model, scene and stray file it did not render, with why, and exits 1 when the style's own table plans the picture one is named for; the art check reads a batch older than its models (a model renamed or changed since) as a fault, never a throw. | `81d7b0bae` |

### Not answered by HM

These are open to the harness and are not built here:
- beast: `T6-art-hint`, `T6-batch-orphans`, `T6-cage-stays`, `T6-sidecar-paths`, `LN19-holder`, `LN20-holder`,
  `LN21-holder`, `LN22-holder` and `LN23-holder`;
- delve: `T6-screens-strong` and `T6-job-launcher`.

## Built without an ask

- **Each game's own lanes.** A lane is a game's, keyed by game and kind. It is made, or taken from the spares, at the
  game's first stage that needs it, sparse and installed. Today's shared four are adopted in place (`stage lanes
  --adopt`, or the first record write). Within a game a lane still runs one stage at a time. Commits `09941683f`,
  `e2245e8d8`.
- **The trunk, lanes and job locks** let one process in at a time. Two holders were inside together, 4 runs in 4.
  Commits `5a5eeec58`, `df19b87d1`.
- **Each seat's own scratch folder**, outside every checkout, named in every brief by `pnpm yard stage scratch`. Commit
  `09941683f`.
- **The owner's send-back holds until every stage it moved is done.** A fix round and a round the runner's own step
  back opens carry his words, and a following panel keeps following. Commit `aa054e6ef`.
- **The text floor with Names on** (the rest of the closed ask `T7-names-card-size`). The facts step records a frame of
  each kind of page with Names on, and `screen.text-size` holds it. Commit `934a9f08b`.
- **The four defects the check found** (`harness-HM-check.md`):
  - `f4bbe7c7d`: an end the old code had in flight across the adoption left its game's lane held by a stage that had
    ended.
  - `374d365b5`: every lane's loop failed the first game's card-close test, which looked on disk for finals no lane
    checks out. This is on the trunk today, with or without HM.
  - `8e423e43e`: a free lane whose folder was removed by hand refused every later stage of its game.
  - `ab8b64014`: a lane adopted where it stood lacked its new game's art run. Beast T6's checkpoint on the live
    graphics lane will throw without this fix.

## Not built

- **Pruning the seats' scratch folders.** `yard reap` does not prune them.
- **Releasing a finished game's lanes.** No command turns them into spares.
- **Two games changing one shared file.** The later end's merge conflicts and goes to a fix round. Nothing warns
  earlier.
- **The lock's text across the merge.** A process of the old code still in flight reads a new lock as a dead
  holder's. The maintainer merges between advances (below).
- **The same stage's end run twice at once.** It throws after the first merges. This is pre-existing, and one game's
  advance never runs twice at once.
- **HK's footing measure and a faster finals step.** HM-B measured both and left them (`harness-HM-b.md`).
- **The asks listed above as not answered.**

## What each game's lanes and client change to use it

**Delve.** Nothing changes at once.
- T3 goes on in the gameplay lane it holds, which becomes delve's gameplay lane where it stands. T4 and T5 run there
  too.
- At its slice (T7, graphics), delve has no graphics lane: the shared one is beast's. It takes a spare (the shared
  words or harness worktree, whichever beast's T3 left), or a lane is made at `yard-trunk-lanes/delve/graphics`.
  Either way the lane checks out delve's art run, about 0.5 GB from the local art store, and is installed.
  - Its screen facts are made again by its gate's `--record`.
  - Until they are, `screen.text-size` fails with `facts.no-names`. `pnpm gfx` writes the Names-on frames.
- When G1 has the three intro pictures, the stage that declares the intro writes `client/intro.ts` as `screens`,
  scripts a frame of each screen in `client/facts.tsx`, and adds the panels to `client/art.tsx`'s finals. HM-B's report
  gives the code.
  - Until then its intro of words is drawn as before, with CONTINUE focused and the page under it inert.
  - Its intro question is asked once more at its next reader stage (about 3 calls), and about eight of its cold read's
  lines move.
- `pnpm art:build` on its voxel style prints its `tile_*.scene` files as not rendered, and exits 0.

**Beast.** Nothing changes at once.
- T6 goes on in the graphics lane it holds, which becomes beast's graphics lane. At its next checkpoint the lane
  checks out `art-runs/yard-beast`, where the round's 577 files already stand.
- T3 takes a spare (the shared harness worktree, if delve's T7 has not taken it). T4 and T5 run there.
- Its client comes from the template, which already has three screens. The stage that writes beast's client puts its
  three pictures and their lines in `client/intro.ts`.
- Its research keeps `docs/yard/beast/research/titles/<list>.json`, the wiki's titles as T2 read them. The file is
  fetched with beast's own tools, then `titles.py lint` passes. From then on the names checks hold the game's names to
  it.

**The first game.** Nothing changes. No file it plays changed, and its wiki is byte for byte the trunk's.

**Every game.** Briefs name each seat's scratch command. A seat's `yard check` in a lane writes outside the lane.

## On the trunk: the merge and after

From the trunk checkout. Each command is safe to run twice.

```sh
# 1. Before the merge: no advance, stage or back command of the old code is running. A process of the old code
#    still in flight can break the new trunk lock (harness-HM-check.md). Wait until this prints nothing.
pgrep -fl 'harness/bin/yard.ts (advance|stage|back)'

# 2. The merge.
git fetch origin && git merge --no-ff origin/yard-hm-a

# 3. From yard/: adopt the shared four. --dry prints the plan: delve's gameplay lane and beast's graphics lane where
#    they stand, still held; words and harness spares. A second --adopt says there is nothing to adopt.
cd yard
pnpm yard stage lanes --adopt --dry
pnpm yard stage lanes --adopt
pnpm yard stage lanes

# 4. The asks, each answered in the words of the tables above.
pnpm yard ask --game beast --answer T2-lane-verdict --by "harness unit HM" --how "yard check run in a lane with no --runs writes its verdicts outside the lane, under the game's scratch (<lanes folder>/<game>/scratch/checks), and reads the lane's run folder as before; the gate names its run folder, and every brief's gate line says where each goes (harness/run/scratch.ts verdictsHome, cmd/check.ts; HM, 09941683f, a88d16e64)"
pnpm yard ask --game beast --answer T2-intro-pictures --by "harness unit HM" --how "An introduction may be screens in order, each a picture's key and its lines (a line may name who says it), drawn one at a time with CONTINUE, SKIP and Escape over a page that takes no press; screen.intro-read reads every screen, and a game that gives one page of lines is drawn as before (packages/shell/src/game.ts Intro, src/app/Intro.tsx; HM, 17edfc277, 778cec1af, 58bab1b5f)"
pnpm yard ask --game beast --answer T2-entry-titles --by "harness unit HM" --how "A research folder may keep titles/<list>.json, each title with where it was read and when; research.names-list lists from T2, and research.names fails at F6, every name of the manifest, the bible, the pack and the client that equals a title with case, accents, punctuation and a leading article dropped; a game with no titles folder is asked nothing (tools/research/titles.py, harness/checks/research/run.ts; HM, be0081eac, 82d9e21bb)"
pnpm yard ask --game delve --answer T2-intro-pictures --by "harness unit HM" --how "An introduction may be screens in order, each a picture's key and its lines (a line may name who says it), drawn one at a time with CONTINUE, SKIP and Escape over a page that takes no press; screen.intro-read reads every screen, and a game that gives one page of lines is drawn as before (packages/shell/src/game.ts Intro, src/app/Intro.tsx; HM, 17edfc277, 778cec1af, 58bab1b5f)"
pnpm yard ask --game delve --answer T6-built-skip --by "harness unit HM" --how "pnpm art:build names every model, scene and stray file it did not render, with why, and exits 1 when the style's own table plans the picture one is named for; the art check reads a batch older than its models (a model renamed or changed since) as a fault, never a throw (tools/art/built/build.ts, record.ts, tools/art/check/built.ts; HM, 81d7b0bae)"
```

Skipping step 3 loses nothing: the next stage start or end adopts. Nothing here installs a package for the trunk,
because HM changes no package file.

## Plainly, for the maintainer

- **Answered:** beast's `T2-lane-verdict`, `T2-intro-pictures` and `T2-entry-titles`; delve's `T2-intro-pictures` and
  `T6-built-skip`.
- **Not answered:** beast's `T6-art-hint`, `T6-batch-orphans`, `T6-cage-stays`, `T6-sidecar-paths`, and `LN19-holder`
  to `LN23-holder`; delve's `T6-screens-strong` and `T6-job-launcher`.
- **Delve's running stage** (T3, round 4, gameplay) keeps its lane and its agents' folder. Its next gate merges the
  trunk into the lane first. Its end runs `pnpm game --game delve`, which passes with HM and fails on the trunk
  without it (the card-close test, 3 tests).
  - Its next stages: T4 and T5 run in the same lane. T7 takes a spare or makes a lane that holds its art run.
- **Beast's running stage** (T6, round 1, graphics) keeps its lane. Its round's checkpoint commits its art run, which
  throws on the trunk without HM.
  - Its next stages: T3 takes a spare gameplay lane. T7 runs in the graphics lane T6 leaves, which now holds beast's
    art run.
- **Neither game waits on the other for a lane again.**
