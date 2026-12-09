# Harness HE: what the later stages' gates read now

2026-12-09. Branch `yard-he`. HE closes the list the HD check left (`harness-HD-check.md`). The harness names no game.
Running notes: `harness-HE.notes.md`.

## For the maintainer

### What each later stage's gate reads that it did not

| Stage | New in its gate |
|---|---|
| T7, G2 | `screen.text-size`: the smallest text at each size of the grid, against a measured floor. `screen.hand-veiled`: what lies over the cards in reach during a choice. |
| G4, F1 | The two above. `screen.intro-read`: an intro page exists, it is the game's own, and two trusted readers say who the player is and what they are doing. `screen.staging` (advisory). First look: answers are signed, and the calibration holds a veil and 5 px words. |
| J1 | All of G4's. `jobs.one-head`: every step of the join's job green at one head, only the known refusals. The job now runs one art top-up and a model pilot in the browser as steps. |
| F4 | `jobs.one-head` on the variants' job, which now runs the graphics loop's facts pass on each variant. |
| F6 | All of G4's. `jobs.one-head` on the integration's job. That job's own `yard check --all` reads the join's and the variants' results. |
| A5, F2 | `players.ladder` fails a ladder missing any rung of the whole ladder. |

### What a person still judges

- **The judge-line stages** (A1, A3, A6, A7, W1, F3, F4's step sizes, F5, F7) end on the session's `--judged`, as designed.
- **Accepting a painted picture.** The top-up paints and measures. A looker accepts.
- **The breakers' readings:** the step sizes at F4 and the before-and-after reading at F6. Model players run them in the
  stage's seat, and their result is a preference.
- **Staging.** Its readers cannot be seated on the fixture (see section 4). The scene is a person's call until frames of
  a moment of action exist.
- **The first game's own intro.** It uses its frozen client's panels, not the shell's intro, so the intro question does
  not apply to it.
- **Contrast.** The facts read each text run's contrast, and since HE they read it off the right picture. No check
  reads contrast yet. My first intro panel drew dark words on a dark ground, and three of four readers still read it.

## 1. The gate on the one-head jobs (`e63706dd`)

`jobs.one-head` (checks/jobs/one-head.check.ts) is registered at J1, F4 and F6. It builds the job that the stage defines
for the game now, using the job file's own builder. It then reads the job's latest result and fails on any of these:

- a missing, halted or unfinished result;
- a refusal it does not know by name (the job files export `JOIN_LACKS`, `VARIANTS_LACKS` and `INTEGRATION_LACKS`,
  and the gate lists those for the seats);
- a red step;
- a step with no exit, or one that the job defines but the result lacks (the walk's F6, whose `check --all` never ran);
- two heads, or a head that was never read;
- a variant that played fewer runs than its bill, or whose runs never ended.

With no stage named, as F6's own `check --all` runs it, the gate reads J1's and F4's results, never F6's own. It has
five plants: red, unrun, two heads, refused, and a variant that stalls (`test/one-head.test.ts`).

## 2. Tiny words and a veiled hand (`ab7593c5`, `df9efd3e`)

### Two facts checks, no model

- **`screen.text-size`** reads the smallest drawn text, with the computed size times every scale. The floor
  (`LIMITS["screen.text-floor"]`) is 8.5, 8, 8.5, 10 and 13.5 px at the five sizes. It is the smallest each size
  shows on the first game's pages or the fixture's, rounded down to the half pixel:
  - **first game:** 1570 pages of its frozen build: 8.51, 8.0, 8.51, 10.21 and 13.62 px;
  - **fixture:** 11, 10.31, 11, 13.2 and 17.6 px.

  To move the floor, name an accepted page that draws smaller words in its note and set that size's floor to it.
- **`screen.hand-veiled`** reads a new cover fact (`packages/shell/gfx/cover.ts`), which works for both fact versions.
  The frozen client is not edited.
  - On each page with a pending choice, the facts step finds every layer painted over each card in reach. It calls
    `elementsFromPoint` while every element takes pointers, so a layer with `pointer-events: none` is found.
  - It hides those layers, photographs the page again, and puts them back.
  - `shown` is the card's brightness spread as drawn over the spread with the layers lifted, times its own opacity.
  - The floor is 0.3 (`screen.cover-floor`). The darkest accepted veil is the first game's scry veil, at 0.4 on all 100
    cards. The fixture's cards show whole.
  - The live plant in the facts step, a 90% black veil that takes no pointer, reads 0.098 on the fixture and 0.097 on
    the first game.

Both games pass both checks, and both plants fail.

### The same two plants in the readers' calibration

- The question can now say what was missing: `glance` has `small` ("too small to read"), and `hidden` reads "covers
  or darkens the hand".
- Seats on three runs each, at the pinned codex effort (xhigh):
  - **fixture:** 3, 3, 3 (opus, codex, sonnet);
  - **first game:** 3, 3, 3. Run 1 had no codex seat, because codex passed the veil and the sonnet newcomer took its
    place.
- At medium effort first:
  - **fixture:** 3, 3, 3;
  - **first game:** 3, 2, 3. In the run that seated two, codex passed the veil and sonnet passed the tray.
- With `--panel 6`, five of the six fixture readers pass. Haiku reads the known-good choice as "play".
- On the first game the veil is near the edge of what the models see: opus and the opus newcomer pass it in most runs.

My recommendation, since the panel can fall to two: keep the bar. With two seated, a page decides only when both
agree, and otherwise it fails as no verdict. `screen.hand-veiled` now holds the veil without a model. If runs seat two
often, add a seat to the pool, such as a second codex model, rather than drop the plant.

## 3. The codex reader's configuration (`df9efd3e`)

The reader now passes these flags on every call, and all of them are in its version hash:

- `--ignore-user-config`, which drops the operator's `config.toml` whole: its MCP servers, plugins, features, effort,
  personality, notify and project trust;
- `--ignore-rules`;
- `-c model_reasoning_effort="xhigh"`;
- `--disable` for view_image, shell_tool, plugins, apps, hooks, goals, multi_agent, image_generation and
  shell_snapshot.

Some checks behind these flags:

- `codex` on PATH is the Paradev wrapper, which adds `--enable hooks --dangerously-bypass-hook-trust`. The later
  `--disable hooks` wins (checked with `codex features list`).
- With the user config ignored, the model said no AGENTS.md text reached it. Tokens in fell from 18.6k to 14.3k.
- On the first game's veil, medium effort called the hand hidden 2 times of 3, and xhigh 3 of 3.

These cannot be pinned by a flag:

- the CLI's version, with its system prompt and built-in tools;
- the model behind the name on the provider's side;
- the signed-in account.

## 4. The intro and staging questions (`0c2630a2`, `dd55cfcf`)

### Intro (L109)

- **The declaration.** A game declares `words.intro` (lines, who, doing) and the shell draws it over a new run. A press
  closes it, the frame tag `intro` opens it, and `__yard.facts()` carries who and doing while it is open.
- **What a game's stage writes.** The wiring seat (G4.wire.md) writes the client's `intro.ts` from the story's opening
  and tags its frame `intro`. Then it runs the reader stage with `--question intro`. The template's own intro is
  refused on any other client.
- **The question.** Its options are the declared answers beside the game's own enemy, people and lead words. A
  known-good page is asked the reference's own question.
- **Its plant** is the intro with every line that names the hero taken out, and `who` must then read "unclear".
- **Seats on the fixture:** 3, 3, 3. The first game's intro is its frozen client's panels, so the question does not
  apply to it.

### Staging (L78, advisory)

- `FactsTable.staging` declares the cast, the frame tag is `staging`, and the options are the cast's names.
- The plant draws over the scene, and `screen.staging` lists pages that are read otherwise.
- **On the fixture no reader passes calibration, in three runs.** Two reasons:
  - At rest, codex answers "nobody is acted on". That answer is fair, because nothing has happened yet.
  - The plant leaves the HUD, the plates and the cards, so every Claude reader still names the hero acting on the
    dummy.
- It needs frames of a moment of action (a `place` hook that holds the stage mid-attack) and a plant that moves a
  figure, which needs a stage hook. Neither is built.

## 5. The small ones

- **`screen.wired`** fails a final whose name gives no call (`logo`). **`players.ladder`** fails a ladder missing any
  rung, using `LADDER_RUNGS`, which a test ties to `rungsOf` (`db17c358`).
- **A push pending for good** (`0fa9cd36`). With no `renew` in lanes.json, a stage end uses the repository's own helper,
  `infra/giftless/scripts/issue-token.sh --install <owner/repo>`, which wires a credential helper that mints tokens
  on demand. `yard stage lanes --renew "<cmd>"` names a renew command, and `yard stage lanes` shows which one is used.
  The live run's lanes.json names none, and this machine already has the helper and its `.env`. Once the trunk takes
  this change, its pending pushes go through.
- **Typed answers** (`312c0343`). The reader stage signs each answer and calibration with an HMAC. The key is in
  `<git common dir>/yard/reader-key`, made 0600 by the stage and never put in a worktree. The cache counts only what
  verifies. Its plant appends lines in the seated readers' names, some unsigned and some signed then edited. Without
  the check, all 15 slots read "seen".
  - **Its limit:** anything that runs on this machine as the operator can read the key and sign. The signature stops a
    line typed or edited in the folder, and answers copied from another machine. Those verify only where they were
    written, so a clone asks its pages again.
- **The short photograph** (`b4c97c36`).
  - **Cause:** the fast photograph used a DevTools session of its own, and Chromium keeps the size that
    `setViewportSize` sets on Playwright's session only. A clip made the size right, but the page was still drawn for
    the shorter window, so a clip is not a fix.
  - **Fix:** set the page's size on that session before each photograph at a new size. It then equals
    `page.screenshot()` pixel for pixel at all five sizes.
  - Each pass now holds the fast photograph to Playwright's once per size. With the fix removed, it fails five sizes.

## 6. The jobs' refusals

Each job's bill was printed on the fixture. The refusals, by name:

| Job | Refused | Now |
|---|---|---|
| A2 | each mechanic action's uses (the turn search's choice log) | left: a players unit's work. It needs the turn search (packages/sim) to write, per turn, its plans with their scores and the mechanic actions each holds. Then the job counts each action's uses against the other choices of its turn. |
| A5, F2 | the reference's rungs | Not a tool. The game's own `players/run-policy.json`, which A2 fits with `pnpm sim:fit`, is missing on the fixture. |
| J1 | one art top-up | built (`24904a15`): `yard art-topup --game <id> [--max N] --paint` paints the keys still without a picture as one small batch through the image tool, writes finals through the tool, and runs the art check. It is a J1 step. |
| J1 | one model pilot in the browser | built (`24904a15`): `pnpm pilot --game <id> --minutes 20`. A model picks each legal action from the page's picture, and the pilot makes it by the game's gesture. It fails only on page errors, refused actions, or a run that never started. On the fixture in 2 minutes: the intro read, 4 fights, 2 services, 34 actions. A J1 step for a shell game, and still refused for a client with its own build. |
| F4 | the graphics loops on each variant | partly built (`fb580e8e`): `pnpm gfx:facts --game <id> --variant <v>`. The page hands its variant to the game's scripted frames, the template scripts each variant's states, the facts go to `facts@<v>/`, and an unknown name is refused. F4's job runs it on each variant. Left: `gfx:input` under a variant, because its specs open the page at the default and need `?variant=` and a record of their own. |
| F4 | the breakers' blind reading | the seat's work (model players), by design |
| F6 | the before-and-after reading | the seat's work (model players), by design |
| F4 on the fixture | the whole job: its pack lists no variant | the stage writes the variants first |

While building the pilot I found and fixed a fault that would have broken `pnpm full` on any game with a panel: the
drivers pressed the first `[data-move-on]` on the page, which is the page's own END TURN under the panel. They now
press the panel's own control, the last one.

## The runs at the end

- **Typecheck:** `tsc` is clean for the harness, the loops, the shell, the client template, the shell's bench and
  `tsconfig.test.json`.
- **Harness suites, all green:**
  - unit: 203;
  - stage: 49;
  - lanes-run: 14;
  - machine: 41;
  - briefs: 68;
  - screen and readers: 130;
  - the shell: 221;
  - the dry run: 28 of 28 on sparse lanes, in 9 min 3 s.
- **`pnpm full --game stub`:** green in 116 s. Four runs won and three plants caught. The intro was pressed past by its
  own control.
- **`pnpm game --game four-dollars --workers 2`:** ok in 285 s, all 38 steps green: fast tests 3873, harness tests
  203. On its first run the art check tests failed on two LFS pointer pictures. I pulled the seven accepted screens that
  step reads (`git lfs pull --include`), and the run again was green.
- **`yard ledger check`:** ok.
- **The trunk:** `origin/yard-trunk` was merged at the end (`ab091043`). It brought only delve's run records, no code, and the harness unit tests passed again at the merged head (203).

## Open

- **Staging** needs frames of a moment of action and a stage hook to move a figure.
- **`gfx:input` on each variant.**
- **A players unit's choice log** for A2.
- **Contrast** has no check, and the first intro panel showed why one is needed.
- The first game's crowded scry page (HD) is unchanged: its client is frozen.
