# HF, checked

2026-12-09. The independent check of unit HF on branch `yard-hf` (`harness-HF.md`). HF files each reader answer with
the look of the picture the reader saw. It holds a job result to the gated head and signs it. It adds a contrast check
and reads a veil on a play turn. It adds moment frames for staging. I built none of HF. Running notes:
`hf-check.notes.md`. My tools: `hf-check-tools/`.

## For the maintainer

**HF's look holds.** On a fixture made by `yard new`, every change a person would see was asked again, and the gate's
verdict followed the page. Another game's signed answers did not count. A rebuild with nothing changed asked nothing.
The one-head gate passed a sound result, passed one with only a run record since, and failed a code change since and an
edit after signing.

**Four defects, mended.** Each has a test that fails on the old code.

| Commit | Defect | Test |
|---|---|---|
| `3efc29eb` | The job folded any chunk file in its folder and signed the result. A red step's chunk edited to exit 0, or every chunk typed by hand with no step run, became a signed green result that the one-head gate passed at J1, F4 and F6. | `machine/job.test.ts` |
| `e21af944` | The job's tree counted each game's reader cache. J1.md and F6.md run the reader stage last, after the job, so every join and integration would have run its job twice. | `one-head.test.ts`; the real path |
| `dda51af1` | `screen.text-contrast` held apart nearly every faint word on a shell game's own pages, as "under" the shell's clear full-page layers. Dark run-bar words at 1.55:1 passed. | a live plant in the facts step, both walkers |
| `348ae9a6` | `pnpm gfx:input` was red for every game the shell draws: the resize spec opened HF's moment frames on a page whose clock runs. J1's and F6's jobs run it, so neither stage could pass for a shell game. | the stub's input loop, red before and green after |

**Found, not mended.**

- **The first game fails the contrast floor on three pages** (section 3): the plate's grit number at 2.37:1 and 2.43:1
  at 1024x768. HF's floor of 2.5 was set while the clear-layer defect held those runs apart. This is for the first
  game's waves, or the floor's owner moves the floor to 2.2.
- **Contrast is read from the declared colour.** Words faded by an ancestor's opacity or dimmed by a filter pass:
  near-black words measured 11.6:1 and 16.74:1.
- **A staging blow can be drawn without its actor**, and the readers still name the actor (section 4).
- **The facts files are not signed.** The screen checks read the facts in the lane's ignored cache as they stand.

**What the gates still take on a person's word.**

**G4 and F1, and the same screen checks at J1 and F6:**

- **The intro's right answers.** The wiring seat writes the intro, and also the `who` and `doing` the readers are graded
  against.
- **Staging.** No panel can be seated: in my run all six readers passed the drawn-over plant. Asked directly, opus,
  codex and sonnet named the hero acting on the dummy in a blow where no hero is drawn. A game with idle finals alone
  draws its blows wrong, and nothing reads it. The check is advisory and blocks nothing.
- **Words the contrast check does not measure.** These are words in a canvas, a picture or an SVG's own drawing; words
  faded or dimmed by an ancestor, which are measured as declared; and words under a painted layer that takes no
  pointer, which are named but not failed.
- **What only the readers judge**, such as a crowded or misleading page. On my changes the readers passed every hard
  page the facts checks failed: the hand at 20% brightness, card faces at 2.26:1, and rules text at 1.27:1. The
  first-look question asks about the hand, the turn and the choice, not the cards' words.
- **A change under the look's tolerance of 12.** I found none on the choice pages; the least visible change I made moved
  16. HF measured hue turns of 4 to 11 on grey title pages.
- **The facts files**, which nothing signs.
- **The key.** Anything that runs on this machine as the operator can sign answers, chunk files and results.

**J1:** all of G4's, and:

- `jobs.one-head` now holds a result whose every chunk its runner signed for the chunk's own command, at the gated head
  and on the same tree. Inputs outside the tree are not held: the recorded frames under `loops/.cache` and the first
  game's `loops/frames.jsonl` (both ignored), and the machine's browser and models.
- For a client with a build of its own, the model pilot is refused by name and left to the seats.
- Accepting a painted picture is a looker's call, and the lookers' play is a person's.

**F4:**

- `jobs.one-head` on the variants' job, as at J1.
- Refused, and left to the seat: the input specs and resize record on each variant, and the breakers' blind reading
  that sizes each step (the session's judgment). For a client with a build of its own, also the facts pass and the
  save rule on each variant.

**F6:** all of G4's, and:

- `jobs.one-head` on its own job, as at J1.
- Its `yard check --all` reads J1's and F4's results as gated at their own stages. Nothing measures again at F6's
  head the pilot, the art top-up, or each variant's soak, facts and runs.
- The before-and-after reading is the breakers' (refused by name). The held-out players' reports are preferences.

## 1. Reader answers and the picture they were given for

The fixture is `wick`, made by `yard new` in a scratch clone, with the template's client copied in (T7's stand-in).
`hf-check-tools/wire.ts` then wrote G4's state: eight small finals, the art table naming them, and the game's own
intro. Each change below started from pristine and went through the real build, the real facts step, the real reader
stage (claude and codex readers) and G4's real gate. The look column is the largest look distance from pristine on the
five choice pages. The first look applies to those five pages, so a full ask is 15 page calls.

| Change | Build | Look moved | Key | Pages asked | Calibration calls | G4's verdict |
|---|---|---|---|---|---|---|
| Pristine, first read | new | - | - | 15 | 21 | passes |
| Nothing: same source, built again | same id | - | same | 0 | 0 | passes |
| Nothing, the facts photographed afresh | same id | 0 | same | 0 | 0 | passes |
| An empty module imported: code, nothing drawn | new | 0 | same | 5 (opus replaced, its newcomer seated) | 35 | passes |
| The hand at 20% brightness | new | 191 | same | 15 | 21 | fails: hand-veiled 0.20. The readers all said "seen", and I can read it. |
| The hand at 85% | new | 36 | same | 15 | 21 | passes |
| The health colours swapped | new | 36 to 42 | same | 15 | 21 | passes |
| The card faces tinted | new | 44 | same | 15 | 21 | passes |
| The hero's picture swapped | new | 160 | same | 15 | 21 | passes |
| DONE moved 2 px | new | 3 to 13 | changed | 15 | 21 | passes |
| Back to pristine | the first id | 0 | same | 0 (15 on file) | 0 | passes |
| Card faces stone: ink on stone, 2.26:1 | new | 165 | same | 15 | 21 | fails: contrast 2.26. The readers said "clear". |
| Card words #d6d0c4 on paper, 1.27:1 | new | 23 to 29 | same | 15 | 21 | fails: contrast, and the first look at one size (opus "small") |
| Rules text alone at #d6d0c4 | new | 16 to 21 | same | 15 | 21 | fails: contrast 1.27. The first look passes. |

- **Every change a person would see was asked again.** The least move was 16, at the larger sizes, for faint rules text.
  I found no change on these pages that a person would notice and that stays under the tolerance of 12.
- **The verdict follows the page.** Where the hand or the words became hard to read, the gate failed. It failed through
  the facts checks, not the readers: the readers passed a hand at 20% brightness, ink on stone at 2.26:1, and rules text
  at 1.27:1. The first-look question asks about the hand, the turn and the choice, not the words on the cards.
- **What a rebuild costs.** Every new build id calibrates every seated reader again: 7 frames each, 21 calls for three
  readers and 35 when one is replaced. That happens even when nothing drawn changed, as with the empty module. Its pages
  were not asked again, except of the newly seated reader. A 2 px move asks every page again (15 calls), because the key
  holds boxes to the pixel. A build with no change keeps its id (the id hashes `index.html` and the art status) and asks
  nothing.
- **Copied answers.** I copied wick's `answers.jsonl` and `calibration.json` into `wickb`, a pristine copy with the same
  pages. None of the 190 lines counted ("not signed for wickb"), no reader was trusted, and the first look was untrusted.

## 2. Job results held to the gated head

The results were made the HE check's way, by the real `pnpm yard job`. Each step's chunk was written by the real step
runner on a stand-in command, and the head chunks by the real tree reader. The gate is each stage's real `yard check
--stage`. The game is wick, given two variants so that F4's job can be built.

| Case | J1 | F4 | F6 |
|---|---|---|---|
| Sound, at the gated head | pass | pass | pass |
| Then a commit of a run record alone | pass | pass | pass |
| Then a code commit (a comment in `harness/jobs/common.ts`) | `jobs.stale`, naming the file | the same | the same |
| Red, then edited green by hand after signing | `jobs.unsigned` | `jobs.unsigned` | `jobs.unsigned` |
| **Every chunk typed by hand, no step run, then folded by `pnpm yard job`** | **pass** | **pass** | **pass** |
| **A red step's chunk edited to exit 0, the result removed, `pnpm yard job` again** | **pass** | | |
| **The reader stage run after the job, as J1.md and F6.md say** | **`jobs.stale`** | | |

The three rows in bold were wrong, from two causes, and both are mended:

- **The chunks.** HF signed the result, but the result folds chunk files that nobody signed, and the fold never
  compared a chunk's command with its step's. The edited chunk still read `cmd: ["false"]`. The sound results of the HE
  check and of HF were themselves made from stand-in chunks. Since `3efc29eb` the job runner signs each chunk file with
  the command it ran. A chunk that does not verify, or that ran another command, is named and run again. On the real
  command, the typed J1 chunks went from "done 11 of 11" to none done. A typed chunk in a one-chunk job was named, run
  and signed. One cost for the trunk: a job that was killed before this change and is started after it runs its old
  chunks again once.
- **The reader cache.** The job's tree is every file the steps could read, less `yard/runs/` and `yard/notes/`. That
  included `games/<id>/readers/`, which the reader stage writes when it runs last on the job's build. At J1 and F6 the
  build is new (the art top-up, the fixes), so every join and integration would have run its job twice, and J1's job
  holds `pnpm full`. Since `e21af944` the cache is left out like the run's records. The gate's own screen checks read it
  where the gate runs. On the real path, a sound J1 result then the reader stage (`--recalibrate`) passes, and a client
  edit beside the cache is still stale.

**The real steps leave the tree alone.** HF proved its gate on stand-in steps that write nothing. I ran the join's
real steps on wick, one at a time, and read the job's tree before and after each (`hf-check-tools/steptree.sh`): `pnpm
game`, `pnpm gfx`, `pnpm gfx:input`, `pnpm client:build`, `pnpm full --stage J1` and `yard check --all`. The tree was the
same after every one, so a real job does not split its own head.

That run found the next defect. **`pnpm gfx:input` was red for every game the shell draws** since HF's moment frames.
The resize spec opens every frame on a page whose clock runs, and the template's moment frames throw "the page's clock
is not held". The join's and the integration's jobs run `gfx:input` as a step, so no shell game's J1 or F6 could have
passed. HF ran `gfx` and `full` on the stub, but not `gfx:input`. On the stub at the merged head the loop failed 1 of
11 specs. Since `348ae9a6` the resize spec and the sweep leave out frames held at a moment; the fight's frames at rest
stand for its page. The stub's input loop is green: 11 specs, and the sweep's 8 screens.

## 3. Contrast and the veil on a play turn

My plants on wick went through the real facts step and G4's real gate. `hf-check-tools/faint.mjs` counts the runs under
the floor, measured or held apart as "under a layer".

| Plant | What I see | At HF's head | Since `dda51af1` |
|---|---|---|---|
| Run-bar words #343a44 on the night ground, 1.55:1 | dark on dark, hard to read | **passes**: all 290 faint runs held apart, under `<div in app>` or `<div in fx>` | fails, 1.55:1 on 130 pages |
| END TURN and DONE white on paper, 1:1 | blank buttons | fails, but only on the title and new-run pages; on every fight page held apart | fails on every page that shows them |
| DONE in amber with ink words (a control that is fine) | reads | passes | passes |
| The hand at 20% brightness | dim, legible up close | passes: the card words, 1.33:1, held apart | fails, 1.33:1 (hand-veiled fails it too) |
| Card faces stone, card words faint, rules text faint | (section 1) | failed only through the deck drawer: 1697 of 1822 faint runs held apart | fails on every page that shows a card |
| A 90% layer over the hand on play turns only | faint shapes | hand-veiled fails, 0.097 on 375 cards on play turns; choices pass | the same; the words under the painted layer stay held apart |
| The same veil as the hand's `::after` | faint shapes | hand-veiled fails, 0.097 | the same, and contrast fails the words 1:1 |
| Run-bar words at `opacity: 0.15` | near-black on black | passes, measured 11.6:1 | **passes**, 11.6:1 |
| Run-bar words under `filter: brightness(0.25)` | dark grey on black | passes, measured 16.74:1 | **passes**, 16.74:1 |

**The cause of the first rows.** `cover.ts` `wordsUnder` makes every element take pointers, then calls it a layer
over the words when anything above the words' element is not inside it. The shell keeps clear, full-page layers above
its pages: the flight layer in `App.tsx` and the effects layer. So every faint run on a shell page was named as under
a layer and left out of the check. HF's live plant drew its faint panel at z-index 2147483646, above those layers, so
the plant never met them. Since `dda51af1` a layer counts only where it paints: a fill, a picture, words of its own, a
shape, a replaced element, or a painted `::before` or `::after`. The facts step plants a third faint panel, the same
dark words under a clear layer over the whole window, which must be measured. With the old reading it is not shown
(22 of 24), and with the new one it is (24 of 24).

**Not fixed: the colour measured is the one declared, not the one drawn.** `contrastOf` in `gfx/facts.ts` holds
`getComputedStyle(el).color` against the photograph. Words faded by an ancestor's opacity, or dimmed by its filter, are
measured as if they stood at full strength. Measuring the drawn colour off the photograph would change the reading of
every small, anti-aliased run, and so the floor. The first game's walker is frozen. This is the floor owner's to weigh.

**The first game's recorded frames through both checks.** I built the frozen client in a scratch clone with its art
(498 of 558 keys real). I recorded its frames afresh, round one only as HF did, because no frames file on the machine
is of its content (`4212ffca37cc7226`). The run was 338 frames at five sizes, 1690 pages, 0 mismatches and 22 of 22 live
plants.

- `screen.text-size` passes: 8.51, 8, 8.51, 10.21 and 13.62 px, the same as HF's two builds.
- `screen.hand-veiled` passes: under a choice, 160 cards in reach with the least 0.399 (the scry veil); on a play turn,
  7325 cards with the least 1.
- **`screen.text-contrast` fails three pages, all at 1024x768, all the grit number on the player's plate:**
  `run/expert/regular/1056059/272` ("9", 2.37:1), `run/mid/regular/1056059/123` ("8", 2.43:1) and
  `run/expert/regular/1056003/147` ("8", 2.43:1). For the first game's own waves. HF's notes measured the 2.37 before
  `wordsUnder` existed. `wordsUnder` then held it apart, and the floor of 2.5 was set from the next least, 2.65 (the
  Fence's prices). What lay over the digit was a 1024x768 div of the region "encounter" with a clear background: it
  paints nothing. The digit, light grey-blue on its slate chip, is small and legible in the picture. By the floor's own
  rule, if that page is accepted the floor moves to 2.2. I left the floor where it is: it is its owner's call.
- 7 runs stay held apart: "IN PLAY" under the speech bubble, which paints.

## 4. Staging

I looked at the moment frames at 1440x900, as the camera draws them (`hf-tools/shots.ts`).

- **On the stub, with the template's stand-in figures, they are action.** In the hero's blow, the hero has lunged into
  the dummy, with a hit star, -6 and motion lines. In the plant that holds another step, the dummy strikes the hero.
- **On a game with an idle final and no final for its attack pose, they are not.** That is how my fixture stands, and
  the HD and HE walks' too: they name `char.<id>.idle` alone. With an opaque square final, the hero's blow leaves the
  hero off the stage (x -2379, -2998 at lively), and the dummy takes a hit from nobody. With a cut-out final (a
  transparent ground, `hf-check-tools/cutout.ts`), the hero's blow draws two giant legs from the top of the stage to the
  floor. The cause is in `actors.ts` `loadPose`. A pose with no final falls back to the template's stand-in, which is
  measured on its own box and drawn at the idle final's scale. The template declares the poses idle, play and attack.
- **The readers.** The staging stage on wick seated nobody: all six readers passed the drawn-over scene and were
  replaced. I then asked opus, codex and sonnet directly, once each, who acts on whom in three pictures: the stub's
  blow, wick's blow with no hero drawn, and wick's blow with the giant legs. All nine answers were the hero acting on
  the dummy. The readers answer from the HUD, as HF found, so they cannot tell a drawn blow from an undrawn actor.

Staging stays a person's call. Whether a real game reaches the mixed state depends on its art run painting every pose
the stage declares, and no check holds that at G4.

## 5. The builder's plants, the first game, the trunk

- **HF's plants** are in its suites, and all of them are green at the final head: `screen.first-look-stale`,
  `screen.first-look-copied`, `screen.text-faint`, `screen.hand-veiled-play`, `jobs.one-head-stale` and
  `jobs.one-head-unsigned`. Its live plants in the facts step show on both walkers: 24 of 24 on the stub and wick, and 22
  of 22 on the first game. My clear-layer plant is among them.
- **The trunk** was merged once at `a31eba24`. It brought X4c: core, protocol, wiki, and the first game's client (its
  store, timeline, save format and symbols). It touched none of my files. The first game's content hash did not change,
  so its recorded frames stand. Its client did change, so I built it again and read its facts again at the final head:
  the same three contrast pages, and nothing else changed. A last fetch found nothing new. The branch is pushed, and the
  trunk is not.
- **At the final head** (`348ae9a6`, then notes only):
  - `pnpm game --game four-dollars --workers 2` is ok in 297 s, with every step green: 3984 fast tests, 219 harness
    tests, 141 screen check tests and the wiki check's 360 pages. It ran in the first game's scratch clone, whose
    frames record alone is cut to one round.
  - `pnpm gfx --game stub` is green in 68 s, with 24 of 24 plants. `pnpm gfx:input --game stub` is green: 11 specs, and
    the sweep's 8 screens.
  - The suites are green: harness unit 219, machine 42, stage 49, lanes-run 14, the dry run 28 of 28, briefs 68, screen
    and readers 141, intake 67, and the shell's unit tests. The typecheck of every project in `pnpm game` is clean.

## Open

- **The contrast floor and the first game.** Three plate numbers read 2.37:1 and 2.43:1, under the floor of 2.5.
  Either they are a defect for the first game's waves, or the floor moves to 2.2.
- **Contrast reads the declared colour.** Words under an ancestor's opacity or filter are measured at full strength.
- **Staging has no panel, and its frames hold only the poses a game has finals for.** A pose with no final is drawn
  as the template's stand-in at the idle final's scale. No check holds a final for each pose the stage declares.
- **The facts files are unsigned.** They are what every screen check reads.
- **A rebuild costs a calibration.** Every new build id calibrates each seated reader again: 21 to 35 calls a question,
  even when nothing drawn changed. A 2 px move asks every page again.
- **F6 does not measure again** the pilot, the art top-up, or each variant's soak, facts and runs (HF's open item, still
  open).
