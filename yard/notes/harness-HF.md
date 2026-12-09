# Harness HF: what the gates read after the HE check

2026-12-09. Branch `yard-hf`. HF closes the list the HE check left (`harness-HE-check.md`). The harness names no game.
Running notes, with every measurement and run: `harness-HF.notes.md`. The tools I measured with: `hf-tools/`. The
reader stage made this machine's reader key, as designed, at `<git common dir>/yard/reader-key`.

## For the maintainer

### What changed in the gates

| Gate | New |
|---|---|
| Every reader question: G4, J1, F1, F6 (staging advisory) | An answer is filed with a coarse look of the picture its reader saw. It counts only while the page still looks like that. The signature covers the game's id. |
| J1, F4, F6 (`jobs.one-head`) | The result must be signed by the job runner and be its round's own. It must be measured at the gated head, or at an ancestor with nothing the steps read changed since. |
| T7, G2, G4, J1, F1, F6 | `screen.text-contrast`: the faintest drawn text against a measured floor. `screen.hand-veiled` now reads play turns too. |
| Staging (advisory) | Its frames hold a step at its moment of action, at each motion level. Its calibration has a plant that moves a figure. Still no panel. |
| F4 | For a client with a build of its own, the facts pass and the save rule on each variant are refused by name. |

### What the gates still take on a person's word

**G4 and F1, and the same screen checks at J1 and F6:**

- **The intro's right answers.** The wiring seat writes the intro's lines and the `who` and `doing` the readers are
  graded against.
- **Staging.** No panel is seated (section 4), so `screen.staging` lists nothing and blocks nothing. A stage that draws
  no figure passes, since the readers answer from the HUD.
- **Words inside a canvas, a picture or an SVG's own drawing.** `screen.text-size` and `screen.text-contrast` read DOM
  text only, and say so. So does a run whose colour is not opaque, or one too small or covered to sample: the contrast
  check counts these as not measured.
- **What the readers pass.** Facts checks now hold a veil (both turns), tiny words and faint words. The readers still
  judge a page that is crowded or that reads wrong: on the 90% veil the fixture's own panel passed 2 of 5 pages.
- **A change under the look's tolerance.** A recolour or a swapped picture that moves no cell's mean by more than 12
  keeps the old answers. On the choice page the least change measured moved 14. A hue turn of a grey title page moved
  4 to 11.
- **Words under a layer that takes no pointer.** The contrast check names them and holds them apart, and nothing fails
  them: the first game's "IN PLAY" under a speech bubble is one.
- **The key.** Anything that runs on this machine as the operator can read the key and sign answers and job results.

**J1:** all of G4's, and:

- `jobs.one-head` holds the signed result to the gated head. By design it refuses, for a client with a build of its
  own, the model pilot.
- Accepting a painted picture stays a looker's. The lookers' play stays a person's.

**F4:**

- `jobs.one-head` on the variants' job, at the gated head.
- Refused, and the seat's: the input specs and resize record on a variant; the breakers' blind reading of each step,
  which sizes the step (the session's judgment).
- For a client with a build of its own, the facts pass and the save rule on each variant, now named.

**F6:** all of G4's, and:

- `jobs.one-head` on its own job at its head.
- Its job's `yard check --all` reads the join's and the variants' results as gated at their own stages, not at F6's
  head. F6's job measures the loops, the build and the browser run again. Nothing measures again the pilot, the art
  top-up, or the variants' soaks, facts and runs at F6's head.
- The before-and-after reading is the breakers' (refused by design). The held-out players' reports are preferences.

**What the head comparison does not see.** It sees the checkout, not what a step reads by path: the run's folder,
ignored caches (a game's recorded frames under `loops/.cache`, the first game's `loops/frames.jsonl`), and the
browser and models the machine has.

## 1. A reader's answer and the picture it was given for (`46cc483d`)

**The cause.** A page's reader key held its words, boxes, controls and cards. A change of colour, picture, filter or a
veil that takes no pointer kept the key, so the old answers counted. The signature named the machine and not the game.

**The fix.**

- **What a reader was shown is part of what its answer is filed under.** The facts step takes a look of each page off
  the photograph it already reads contrast from (`loops/facts.ts`). The camera takes the same of the picture it hands a
  reader (`harness/readers/pictures.ts`). A look is the page cut into a 48 by 30 grid, each cell's mean red, green and
  blue (`harness/readers/look.ts`). An answer counts for a page only while the page's look is within 12 of the one its
  reader saw, where the distance is the largest change of one channel of one cell. The camera refuses a page whose
  picture is not the facts' own.
- **The signature names the game.** The reader stage signs each answer and calibration with the game's id inside what
  is signed. A line copied from another game's folder does not verify for this one.
- **Answers on file from before** carry no game. They are counted as old, not counted, and their pages are asked again
  once. Today that costs nothing: no game folder in the repository holds answers (delve has not reached its reader
  stage). On a game that holds them it costs one call a page and seat, once. On the fixture a call took 4 to 9 s and
  about 7k tokens in (claude) or 14k (codex), four at a time.

**Why a distance and not a hash.** Any exact hash of a coarse picture flips when noise moves one cell's mean across a
step's edge, however coarse the steps. So a look is compared by its largest cell change, which a change to one card's
picture counts as fully as a change to the whole page.

**How the coarseness was chosen.** On the fixture's pending choice at the five sizes, the largest distance at grids of
16x10, 32x20, 48x30 and 64x40:

| Change | 16x10 | 32x20 | 48x30 | 64x40 |
|---|---|---|---|---|
| Drawn again | 0 | 0 | 0 | 0 |
| Shifted 0.4 px (title pages too) | 2 | 4 | 8 | 8 |
| Pictures resampled another way | 1 | 2 | 3 | 4 |
| The facts step's photograph against the camera's | | | 1 | |
| *Least* under a 20% veil over the cards | 31 | 47 | 48 | 48 |
| *Least*, the cards at 12% brightness | 136 | 206 | 210 | 210 |
| *Least*, the page's hue turned 25 degrees | 16 | 34 | 35 | 39 |
| *Least*, the cards' faces painted another colour | 7 | 8 | 14 | 14 |
| *Least*, one card's picture swapped | 90 | 209 | 217 | 217 |

At 48x30 the same renderer's noise stays at 8 or under, and the smallest change on the choice page is 14, so the
tolerance sits at 12. A coarser grid lets a recoloured card hide under the noise (8 at 32x20). A finer one lets
anti-aliasing noise climb. Two readings fall on the other side:

- On the title pages, which hold little colour, the same hue turn moved the look 4 to 11, and a cut in saturation 3 to
  7. Both are under the tolerance, so the old answers stand.
- A different text smoothing (another browser build) moves the look by up to 17, so a browser change asks every page
  again, once.

**On the real path** (the fixture `hfq`, the scaffold's pack on a copy of the template; claude and codex readers):

- Read pristine: 15 page calls; the first look passes.
- The hand filtered to 12%, rebuilt and recorded: the stage asked all 15 pages again. The HE check's run at HE's head
  asked 0. The gate then failed one size (2 of 3 readers: "hidden"); `screen.hand-veiled` fails every size.
- Back to pristine: the 10 answers of readers seated both times counted again with no call; the newly seated reader
  was asked 5.
- A pristine copy (`hfq2`, the same pages and looks) with `hfq`'s signed answers copied in: 35 lines not counted, no
  verdict at 5 of 5, fail. With its own read: pass. The 90% veil (`hfv`) with `hfq`'s answers copied in: the same.
- While building item 4 the look caught a real fault: three of nine held moments were drawn otherwise by the camera
  than by the facts step (98 apart). That fault is in section 4.

**Plants:** `screen.first-look-stale` (the hand's look darkened after a read, words and boxes the same) and
`screen.first-look-copied` (another game's answers for the same pages). Tests also hold that noise under the
tolerance keeps the answers, and that lines signed before the game was named are asked again once.

An answer line is about 5.9 KB with its look.

## 2. The one-head gate's head (`f903e979`)

**What "the steps read" is.** It is decided by subtraction, so that it stays simple enough to be right
(`harness/jobs/tree.ts`):

- It is every file of the checkout that `git add -A` would take, committed or not, ignored files left out.
- Less two folders no step reads from the tree: `yard/runs/` (the run's records; a step that reads a run reads it by
  the path the job hands it) and `yard/notes/` (prose).

It is written as one git tree, through a copy of the checkout's index in a temporary file. The checkout's own index
is not touched, and only what changed is hashed again.

**The job.** It reads the head and that tree first and last, and needs both equal for one head. The join's art
top-up writes pictures into the tree, so it now runs before the first read.

**The gate.** At a named stage it reads the head and tree where it runs, and fails:

- `jobs.other-head`: the result's head is neither the gated head nor an ancestor of it;
- `jobs.stale`: the tree differs, with the files that changed named;
- `jobs.no-tree`: a result from before the tree was read;
- `jobs.unsigned`: the job runner now signs every result with the machine's key, the game and stage inside;
- `players.other-result`: a result of another round in a round's file.

With no stage (`yard check --all`, inside F6's job), the join's and the variants' results are read as gated at their
own stages, not held to F6's head (section "What the gates still take").

**On the real path** (a scratch clone; the J1 job on the stub, its steps run by the real step runner on `true`, its
head chunks by the real tree reader, folded and signed by the real `pnpm yard job`; the stage's real gate):

| Case | Gate |
|---|---|
| Sound, at its head | pass |
| A commit of a note only since | pass |
| `harness/jobs/common.ts` changed, not committed | `jobs.stale`, naming the file |
| The same, committed | `jobs.stale` |
| Edited after signing: a red step made green | `jobs.unsigned`: does not verify |
| The signature removed | `jobs.unsigned`: not signed |
| Round 1's sound result copied in as round 2's | `players.other-result` |

**Plants:** `jobs.one-head-stale` (the nearest ancestor whose files the steps read differ) and `jobs.one-head-unsigned`
(signed red, edited green).

**What it costs a live run.** A fix after the job, or code the trunk merges in before the gate, now sends the job round
again. J1.md and F6.md say so; J1's text said before that a fix after the browser run did not earn a second one. At F4
the words stage (F5) runs beside it, and its wiki changes are files the gameplay loop reads, so a F5 merge before F4's
gate reruns F4's job.

## 3. Contrast, and a veil on a play turn (`53423d5d`, `45016d28`, `cf24cd5a`, `0d9f510f`)

**`screen.text-contrast`** reads the facts both walkers already took: each text run's colour against the paint around
its letters, off the page's photograph. It fails a page whose faintest measured run is under
`screen.contrast-floor`, now 2.5:1. The floor:

- **The first game** (its client at the trunk's one tuning, a fresh build, 1690 pages): the faintest run is 2.65, the
  Fence's relic prices, at every size.
- **The fixture** (the stub, 155 pages): 7.44.
- It is rounded down to the tenth, then a tenth lower. The note in `targets.ts` says how to move it: name an accepted
  page that draws fainter words, and set the floor a tenth under it.

Its first reading of the first game found 1:1 on seven pages: "IN PLAY" under a speech bubble that takes no pointer
(I looked at the picture). That reads the bubble against itself, not the words against their ground. So the facts step
now reads each run under 3:1 for a layer painted over it (`wordsUnder` in `packages/shell/gfx/cover.ts`). The check
holds such a run apart and names it: 11 runs on the first game, the seven "IN PLAY" and four numbers on the player's
plate. No check reads words under a layer that takes no pointer.

The check says, as its text requires, what it leaves to the readers: words inside a canvas, a picture or an SVG's own
drawing, a run whose colour is not opaque, and a run too small or covered to sample. That is 6290 of 78370 runs on the
first game.

**Plants:**

- `screen.text-faint`: every run of a page at 1.2:1.
- Two live plants in the facts step, on both walkers: words in their ground's own ink, which read 1:1 under no layer;
  and the same words under a layer that takes no pointer, named under it. Both are shown on the stub and the first game.

**The veil on a play turn.**

- The cover reading now runs on every fight at rest with cards in reach, not only under a pending choice.
  `screen.hand-veiled` reads both and gives each one's least.
- The floor stays 0.3. No game's own page leaves a card in hand under 1 on a play turn: the first game has 7325 such
  cards, the stub 375. Under a choice the first game's least is still its scry veil, 0.399.
- Plants: `screen.hand-veiled-play`, and a live plant in the facts step of a 90% veil on a play turn, which reads 0.097
  on both games.

## 4. Staging at the moment of action (`3a098fd7`)

**The hook.** Two frame tags (`packages/shell/src/page.ts`):

- `moment:<key>`: the shell presses that legal action on the frame's save, then moves the held clock 16 ms at a time
  until a figure stands in a hit, stagger or guard pose. That is the moment the actor has stepped in and the target
  reacts.
- `motion:<off|light|lively>`: the level that frame is drawn at, put back at the next save.

The template's staging frames are each encounter's first blow at the three levels. Its frames at rest are no longer
tagged `staging`.

Two faults turned up while building it, both fixed:

- A frozen page snaps every placement to its end on each scene update, which killed the blow: no figure was struck in
  9.6 s. The store's `holding` flag keeps the stage playing while a moment is held.
- The director limits hit flashes over the last second of stage time, so frames drawn before a moment changed it. The
  look caught this: 3 of 9 pages drawn otherwise. The hook now lets 2 s of held time pass before the press, and all
  nine are drawn alike.

**The calibration.** The known-good page is the stub's first blow at light. Two plants:

- the scene drawn over (HE's);
- new, a plant that moves a figure: the same save, another legal step held at its moment (the turn ended, the dummy
  lunging at the hero), graded against the frame's own cast.

**Three runs on the stub, six readers each:**

| Frame | Read as expected | The rest answered |
|---|---|---|
| The hero's blow (known good) | 17 of 18 | haiku once: actor unclear |
| The dummy striking instead | 17 of 18 | haiku once: the hero acts |
| The scene drawn over | 2 of 18 (codex in run 2, the opus newcomer in run 3: unclear) | the hero acts on the dummy, read off the HUD: an empty card slot, energy spent, the dummy at 24 of 30 |

Seated: 0, 1 and 1. So no panel, and staging stays advisory.

At the moment of action every reader reads the blow right, in both directions, where at rest (HE) codex said nobody
was acted on. What keeps them out is the drawn-over scene. Answered from the HUD, it passes a stage that draws no
figure, the HE check's `qstg`. Without that plant, five of six would be seated in each run. I kept the plant, because
it is the one that catches a missing figure.

## 5. The small ones

- **F4's refusals** (`f903e979`). For a client with a build of its own, the variants' job runs no facts pass and no
  save test on a variant. It now refuses both by name (`OWN_BUILD_LACKS`), and the gate lists them for the seat.
- **The text floor on fresh builds of the first game.** The floor sits half a pixel under the least measured value (`targets.ts`). I measured
  two fresh builds of the frozen client at the trunk's one tuning, each with its own `dist` removed first, each read
  whole at every size:

  | Size | Smallest text, build A and build B | Floor |
  |---|---|---|
  | 1024x768 | 8.51 px | 8 |
  | 1280x720 | 8.0 px | 7.5 |
  | 1440x900 | 8.51 px | 8 |
  | 1920x1080 | 10.21 px | 9.5 |
  | 2560x1440 | 13.62 px | 13 |

  `screen.text-size` passes both builds. The frames were recorded afresh, because the one tuning changed the content.
  The record allows ten rounds to find its three rarest items (Drunk 10 and two Act 1 beats), and its second round
  sat on the worker lock, all eight slots held by other jobs. So these are its first round's 300 frames, with the
  client's own 38. The HE check's build drew a sign at 7.95 px at 1280x720; these two draw their smallest there at 8.0,
  half a pixel over the floor.
- **A stale frames file** (`3dd81322`). After the trunk's one tuning changed the first game's content, its facts step
  crashed: "the save is from other content". It made the client's own frames only when their file was missing, so it
  read the old file. It now asks for them each pass, and they are made again only when their inputs' hash moved. The
  test (`loops/facts-frames.test.ts`) fails on the old step.
- **The stage texts.** `G4.wire.md` says an answer stays until a page's words, layout or look change, and that a
  staging frame holds a blow. J1.md, F4.md and F6.md say the gate reads the result at the gated head and a later fix
  reruns the job. All pass the brief tests (68).

## The runs at the end

At the final merged head (`8d2360fe`), on this machine under load, with at most 2 workers and one browser at a time.
After it came only this report, the tools in `hf-tools/`, and `941ff54f`: the copied-answers plant takes its other game
from the manifests instead of naming one. The unit and screen suites ran again on that: 211 and 141.

- **Typecheck:** `pnpm typecheck` is clean: the harness, the loops, the shell, the template, the bench and the tests.
- **Harness suites, all green:**
  - unit: 211;
  - stage: 49;
  - lanes-run: 14;
  - machine: 41;
  - briefs: 68;
  - screen and readers: 141;
  - the shell: 226;
  - the dry run: 28 of 28.
- **`pnpm gfx --game stub`:** green in 48 s. The frames pass and the facts read the held moments, and all 22 live plants are shown.
- **`pnpm full --game stub`:** green. Four runs were won by mouse, two sizes on each difficulty, and three plants were caught.
- **`pnpm game --game four-dollars --workers 2`:** ok in 265 s, 38 of 38 steps. That covers fast tests 3952, harness
  tests 211, screen check tests 141 and the wiki check's 360 pages. I ran it in a scratch clone with the art it reads
  checked out of the LFS store; the standing screen checks there read build B's facts. An earlier run at `acecdb4a` lost
  one fast-test worker to SIGILL under load; that file alone passed (92), and the whole run at the final head is green.
- **`yard ledger check`:** ok.
- **The trunk** was merged twice: at `3ce4841f` (the first game's one tuning, the words standard, delve's records) and
  at `8d2360fe` (delve's T5 rounds and their changes to `packages/core`). Only `jobs.test.ts` was touched on both sides,
  and it merged clean.

## Open

- **Staging has no panel.** The readers read a held blow right, in both directions, and answer a drawn-over scene from
  the HUD. A plant that hides the figures without leaving the step on the HUD needs the engine to show a moment the
  state has not reached. Or the question could ask what the figures do, with the HUD cut from the picture.
- **The integration does not measure again at its head** what only the join and the variants' jobs run: the pilot,
  the art top-up, and each variant's soak, facts and runs.
- **The look's tolerance** sits 2 under the least change I measured: a quiet recolour of a dark card. A game whose
  accepted pages show smaller real changes should move it, as the look's header says.
- **Recorded frames are not in the job's tree.** A game's frames under `loops/.cache`, and the first game's
  `loops/frames.jsonl`, are ignored files. A step that reads stale ones is not caught by the head comparison.
- **The first game's crowded scry page** (HD) is unchanged: its client is frozen.
