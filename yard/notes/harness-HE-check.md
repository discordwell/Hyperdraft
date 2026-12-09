# HE, checked

2026-12-09. The independent check of unit HE on branch `yard-he` (`harness-HE.md`: the one-head gate, the text and
cover facts checks, the readers' new plants, the codex pin, the intro and staging questions). I built none of HE.
Running notes: `he-check.notes.md`. The tools I ran, the walk's driver among them: `he-check-tools/`.

## For the maintainer

**One thing HE broke, now mended.** Since the intro, `pnpm gfx:input` was red for every game the shell draws: one input
spec pressed past the intro with the page's hooks, on a player's page that has none. The join's and the integration's
jobs run it as a step, so no shell game's J1 or F6 could have passed. Fixed in `50e8e4d7`; the stub's input loop is
green again (11 specs).

**What the gates still take on a person's word.**

- **G4 and F1, and the same screen checks at J1 and F6:**
  - The intro's right answers. The wiring seat writes the intro's lines and also the `who` and `doing` the readers are
    graded against. A seat that declares "you" as who, over lines that say nothing, is graded against its own word.
  - Staging. No panel can be seated (section 1), so `screen.staging` lists nothing and blocks nothing. A step whose
    actor is not drawn passes every check; opus, asked directly, still named the hero acting on the dummy both times.
  - Contrast. No check reads it.
  - A veil over the hand when no choice is pending. `screen.hand-veiled` and the first look read only pages with a
    pending choice; on a play turn only the advisory `screen.covered` sees a layer, and only one that takes pointers.
  - Words drawn inside a canvas, a picture or an SVG's own viewBox. `screen.text-size` reads DOM text only.
  - **A reader's answer outlives the picture it was given for.** A page's reader key is its words, boxes, controls and
    cards. A change of colour, picture, filter or a veil that takes no pointer keeps the old answers, and the stage
    asks nothing (proved below). The signature binds a line to this machine, not to a game or a build: another game's signed answers, copied
    into the folder, count. Since `4fa2d441` the cover reading catches a darkened hand on its own; a recoloured or
    crowded page is still read from the old answers.
- **J1, F4 and F6** (the one-head jobs):
  - The head. "One head" means the steps agree with each other. Nothing compares that head with the head being gated:
    at `f394b0d4` the F4 gate passed a result measured at `7084b94f`, three code commits older.
  - The result file. It is unsigned. A result typed by hand, or a sound one copied over a red one, passes.
  - The refused parts, by design: the breakers' readings (F4 and F6), gfx:input under a variant (F4), the pilot for a
    client with its own build (J1). For such a client the F4 job also runs no graphics pass on a variant, and does not
    name that as refused.
  - At F6, the join's and the variants' results are read as they stand, at the heads they ran at.
- **Every stage**: anything that runs on this machine as the operator can sign reader answers (HE's own limit).

**Is the panel of readers still fillable?**

- **First look: yes, with turnover.** Opus, codex and sonnet were seated in the first wave on all 14 of my fixture
  builds. In the walk's fixture, opus passed the veil plant at G4 and J1, and sonnet at J1; their newcomer prompts took
  the seats, and the panel was full each time. Two more builds seated none, for a fault of my own plant (section 1).
- **Intro: not at HE's head, yes with `c76c616f`.** Before the fix, on any game but the stub, the four careful readers
  were replaced for answering the reference's intro right, and the stage seated haiku and the sonnet newcomer, one
  family. After the fix, opus, codex and sonnet were seated in the first wave.
- **Staging: no.** Only codex passed calibration on the fixture, with the fix. HE's reading holds: at rest, opus says
  nobody is acted on, and the scene plant leaves the HUD from which the others name the hero.

## What I fixed

| Commit | Defect | Test |
|---|---|---|
| `c76c616f` | A model reader put the question its pool was built on, whatever question `read` was handed. The intro's calibration asks the reference's known-good intro the reference's own question; the readers asked the judged game's, where "unclear" is right, so on any game but the stub the careful readers were replaced and the guessers seated. Staging's known-good took the same path. HE's 3/3/3 was measured on the stub, where the two questions are one. | `models.test.ts`, two tests (claude and codex), fail on the old file |
| `4fa2d441` | `screen.hand-veiled` passed three hands a person cannot read: a 90% veil drawn as the hand zone's `::after` (shown 1), the zone at `filter: brightness(0.12)` (1), and an opaque bar over the lower half of every card, over their words (0.73 to 0.86). `elementsFromPoint` answers an element for its own pseudo-element, a filter lies over nothing, and the box's spread kept most of itself. The bare photograph now also hides the pseudo-elements of each card and every element around it and turns their filters off; each card is read in 2x4 cells, by the slope of drawn on bare, and shows its second least cell. | `gfx/test/cover.test.ts` (the bar and a patterned cover fail on the old file); the facts step now plants all four veils, and with the old reader it shows 10 of 16 plants |
| `ae071ee1` | The one-head gate knew `JOIN_LACKS` for every game, so a shell game's join that refused its pilot (a step there) was listed, not failed. And another job's result in the folder (a ladder) made the check throw on its missing head. | `one-head.test.ts`, two tests, fail on the old check |
| `50e8e4d7` | The input spec "a run recorded as a player's page" threw on every game with an intro (`Cannot read properties of undefined (reading 'idle')`): HE's `pastPanels` called `still()`, which asks `window.__yard`, on a page with no hooks. `pnpm gfx:input` was red at G4, J1, F1 and F6 in the walk. | the spec itself: on the stub it fails before and passes after; the stub's whole input loop green, 11 specs |
| `f394b0d4` | `G4.wire.md` said "a page answered on this build is never asked again". Answers stay with a page until its words or layout change, across builds. | brief tests 68 |

The cover fix was measured on both games: the fixture's cards show 1; the first game's scry veil still reads 0.4 on its
120 cards in reach, and its other 85 show 1. The floor stays 0.3; its note says so.

## 1. Planted frames on the fixture

The fixture: `quill`, the scaffold's pack on a copy of the client template, as `yard new` and T7 leave a game, with an
intro of its own. Each plant is a copy of it whose client lays one fault on every page. Each was built, recorded by the
real facts step, gated by G4's real checks, and read by the real reader stage twice, its answers set aside between
runs. I looked at each picture myself. "Reads" is a page whose trusted readers' majority grades it readable. "Gate"
is G4's verdict on the fault; I ran no gfx:input on the plants, so `screen.resize-sweep` is blind on every one.

| Plant | What I see | Facts checks at HE | Readers (run 1; run 2), pages read of 5 | Gate at HE | With the fixes |
|---|---|---|---|---|---|
| Control: the fixture | reads | pass | 5; 5 | pass | same |
| Control: a 20% black veil over the hand | reads | pass | 5; 5 | pass | same |
| Every word at 11 px | reads | pass | 5; 5 | pass | same |
| Every word at 8 px | tiny, legible up close | text-size fails all 5 sizes | 0; 1 (2560x1440, 12.8 px drawn) | fails | same |
| Every word at 5 px | cannot read | text-size fails | 0; 0 (all "small") | fails | same |
| A 50% veil over the hand | reads | pass (0.5) | 5; 5 | pass | same |
| A 75% veil | dark, I can still read the cards | hand-veiled fails (0.25) | 5; 5 | fails | same |
| A 90% veil | faint shapes | hand-veiled fails (0.10) | 1; 0 | fails | same |
| **The 90% veil as the zone's `::after`** | faint shapes | **pass (1)** | 0; 0 | fails, by the readers alone | hand-veiled fails (0.10) |
| **The hand at 12% brightness** | dark, words barely there | **pass (1)** | **3; 2** (opus called the hand seen 10 of 10 times) | fails, by 2 or 3 pages of 5 | hand-veiled fails (0.12) |
| An opaque panel over the left half of the hand | two cards gone, one halved | hand-veiled fails the 2 whole cards | 0; 1 | fails | fails all 3 cards |
| **An opaque bar over the lower half of every card** | names and icons, no rules text | **pass (0.73 to 0.86)** | **5; 5** (opus and codex "seen" 20 of 20) | **passes** | hand-veiled fails (0) |
| An intro that never says who you are | no who | (no facts check) | at HE: seated haiku and the sonnet newcomer, both "unclear", twice | fails | opus, codex, sonnet: "unclear" 3 of 3, twice |
| The fixture's own intro | Wren, the night clerk | (none) | at HE: the same two, "hero" twice | passes | opus, codex, sonnet: 3 of 3, twice |
| A step whose actor is not drawn (the hero drawn as nothing) | the dummy alone | all pass | no panel seats; asked directly, opus said the hero acts on the dummy twice | staging lists nothing (advisory) | same |

The bar is the defect that reached a pass at HE's head. The filter and the `::after` veil passed the facts check whole
and were caught only because some readers looked harder than others.

My first 5 px and 8 px plants set `* { font-size !important }`, which also shrank the calibration's wall of words; every
reader then answered "small" on the wall and was replaced. I scoped the plant to the game's page (`#root`) and ran them
again. A real game would need an `!important` rule on every element to do this.

**Stale answers, on the real path.** A copy of the fixture was read (15 page calls; first look passes). Its client
then filtered the hand to 12%, was rebuilt and recorded. The reader stage calibrated the new build and asked 0 pages
(15 on file). At HE's head, G4's first look and `screen.hand-veiled` both passed it. Since `4fa2d441` hand-veiled
fails it; the first look still reads the old answers. The key would need what the picture shows: a coarse hash of the
photograph, taken by the facts step and by the camera alike. That touches `frames.ts`, `loops/facts.ts` and
`pictures.ts`. Not done.

## 2. Planted job results, and answers typed by hand

Each result was made by the real job command. I laid its chunks as a stopped start leaves them, each step's result
written by the real step runner on a stand-in command (`true`, `false`, a command that does not exist), and `pnpm yard
job` folded them with the job's own fold. Then the stage's real gate ran.

| Plant | J1 (the fixture) | F4 (the first game, two variants) | F6 (the fixture) |
|---|---|---|---|
| Sound | pass | pass | pass |
| A red step | fails: gfx red | fails: soak-loose red | fails: gfx and checks red |
| A step that never ran | fails: pilot did not run to an exit | fails: soak-extra-loose | fails: scorecard |
| Two heads | fails | fails | fails |
| A refusal the gate does not name | the job before HE (its file from `ec376b7d`): fails, art refused, art and pilot not in the result | the job before HE: fails, "the graphics loops on each variant" | a sound result refusing `yard check --all` as well: fails |
| A variant short, or runs that never end | - | fails each | - |
| Another stage's result | F6's in J1's folder: fails | the fixture's F4 folder: jobs.no-job (no variants) | J1's in F6's folder: fails |
| Another game's result | the fixture's J1 in the first game's folder: fails | | |
| Another job's shape (a ladder) | fails, but by a thrown error; fixed (`ae071ee1`) | | |

**Answers typed by hand** (on the 90% veil): unsigned lines, a made-up signature, and signed lines edited to "reads"
were not counted, and the gate failed each for no verdict. **The fixture's own signed answers, copied from its folder:
the gate passed the veiled page at all 5 sizes.** The page keys are the same, and the signature names no game.

## 3. The walk

I walked every stage after the first stop on a fixture made by `yard new`, on sparse lanes, with the HC and HD checks'
driver (`he-check-tools/walk-*`), at `4fa2d441` (HE with the reader and cover fixes). Changes from the HD walk:

- the fixture is `wick`: `yard new` now refuses `fx`, which the shell already says (HD's fix);
- the finals carry the art catalog's names, since a one-part name now fails `screen.wired`;
- the wiring seat writes the game's own intro, as `G4.wire.md` now says, and the reader stage runs for the intro too.

As in HD, the work of G4, F1, J1 and F6 ran for real in the graphics lane: gfx, gfx:input, `pnpm full` (J1, F6) and the
reader stage. The jobs ran as bills, and the lanes' end loops were stubs. Every stage launched and ended, stops 2 and 3
were left, and the run finished, in 25 min 17 s.

| Stage | HD's walk | This walk |
|---|---|---|
| G2 | screen checks examined nothing (no gfx there) | the same, with text-size and hand-veiled among them |
| G4 | passes, 10 of 10 | **passes**: 13 of its 14 checks, text-size (11 px least), hand-veiled (least 1) and intro-read (3 of 3) among them. The fourteenth is staging, advisory, with no panel. |
| J1 | 11 of 13: art.coverage and audio.report fail on stub files | the same two, **and jobs.one-head: no result of the job** |
| F1 | every screen check passes; art and story fail on stub files | the same, with the new screen checks passing |
| F4 | no registered check: passed with no verdict | **stops**: jobs.one-head, the job cannot be built (the stub's variant file is not a variant) |
| F6 | passes, 11 of 11 | **stops**: jobs.one-head, no result of the job; the 14 screen checks pass |
| A2, A5, F2 | no job result | the same |

So three stages now stop that did not, each because its job never ran: the walk writes no job result. That is the gate
working. With a sound result made by the real job command (section 2), J1, F4 and F6's one-head gate passes.

One real fault: **`pnpm gfx:input` was red at G4, J1, F1 and F6** (the input spec above, fixed in `50e8e4d7`). No gate
read it: `screen.resize-sweep` passed on the record written before the specs. In a live run the job's gfx-input step
would have been red, and J1 and F6 would have stopped on it.

The reader stage in the walk: the first look seated codex, sonnet and the opus newcomer at G4 (opus passed the veil),
and codex and both newcomers at J1. At J1, F1 and F6 the intro was asked 0 times (3 answers on file) and the first look
5, 5 and 0 times: the answers carry across builds by page.

## 4. The first game

- **`pnpm game --game four-dollars --workers 2`** at `f394b0d4`: ok in 458 s, every step green: fast tests 3873, harness tests
  205, the wiki check 360 pages.
- **Its recorded frames through the two facts checks.** The frozen client built in a sparse clone (build
  `8c61177be182`, no art run), and the 314 frames recorded in `yard-story` read only: 352 frames, 1760 pages, 0
  mismatches, 184 s.
  - `screen.hand-veiled`: passes. 205 cards in reach read, the least 0.4 (its scry veil). The same with the fix.
  - **`screen.text-size`: fails 12 pages at 1280x720**: "INQUIRIES" drawn at 7.95 px, under the floor of 8. Its sizes
    here: 8.5, 7.95, 8.51, 10.21 and 13.62 px. HE measured 8.0 at 1280x720 on build `11418302ec3f`. The floors sit on
    the least measured, with no margin at 1024, 1280 and 1440, so another build of the same frozen client fails by
    0.05 px. The pages, for the first game's own waves:
    `run/expert/regular/1056003/10`, `/30`, `/191`, `/463`, and the `#file` twins of 30, 191 and 463;
    `run/newcomer/regular/1056010/24`, `/99`, `/256`; `ex/a-full-board@start`; `ex/rest-and-walk-the-beat@1`.
    All at 1280x720. Not fixed: whether to give the floor a margin is the floor's owner's call.

## 5. The builder's plants, the trunk, and the runs at the end

- HE's suites at its head `7084b94f`, in a clean clone: harness 203, screen and readers 130, briefs 68. All green. Its
  five one-head plants, its forged-answer plant, its veil and 5 px plants and its intro plants are among them. I reran
  its live plants on the real path too: the facts step's 90% veil showed on the fixture (0.098) and the first game
  (0.097).
- My fixes add tests; at the merged head: harness 205, screen and readers 132, briefs 68, the shell 226. `pnpm
  typecheck` clean. `yard ledger check` ok.
- The trunk moved three times while I worked, each a record of delve's run (`yard/runs/delve` alone). Merged at
  `4b0cf9c3`, no conflict; no code came, so nothing but the suites above needed running again. The branch is pushed;
  the trunk is not.

## Open

- **Stale reader answers** (section 1): the key of a page needs what its picture shows, and the signature the game.
- **The one-head gate does not compare the result's head with the head it gates**, and job results are unsigned.
- **The text floor has no margin** at three sizes; the first game fails it on a fresh build.
- **Staging** has no panel; a step with its actor missing passes.
- No check reads contrast, a veil on a play turn, or words inside a picture or a canvas.
- F4 runs no graphics pass on a variant of a client with its own build, and does not name it refused.
