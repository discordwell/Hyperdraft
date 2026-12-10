# Harness unit HK: the independent check and the merge

I built none of HK. I merged HK-B (the built art route) into HK-A (the owner's go back) on `yard-hk-a`, ran the
real case on copies of the second game's run, broke the go back four ways, wrote a sixth subject cold in the built
route's format, timed a cast of thirty, and ran the first game's gates. Five defects are fixed, each with a test that
fails without its fix. Progress log: `hk-check.notes.md`. Kept files: `hk-check/`.

## Verdict

**Yes: with this branch on the trunk, the harness can take the second game back to its story and style stages.**
The commands are in `harness-HK.md`, "Taking the second game back". Two gaps stay open (below). Neither stops the
send-back. The session should watch for both while the following rounds run.

## The merge

- The trunk was already in `yard-hk-a` (`HEAD..origin/yard-trunk` was empty, and still is after a last fetch).
- `origin/yard-hk-b` merged clean at `0475b9200`. Both sides touched `brief/cast.ts`, `brief/roles.ts` and
  `docs/yard/harness/DESIGN.md`. I read both sides of each: the hunks are apart (HK-A's follow and critic duties and the
  `following` cast; HK-B's art duties and the `own` looker lens; DESIGN 1.x and 2.5 against section 7).
- Results at the merged head:
  - `pnpm typecheck`: 31 projects clean.
  - harness unit tests: 29 files, 277 tests.
  - briefs: 74. intake: 69.
  - lanes-run `back.test.ts`: 8 tests.
  - `tools/art`: 69 tests. `tools/art/check`: 58 tests, 12 skipped (as at the trunk).

## 1. The redirect on the real case

I worked on copies of `yard-trunk/yard/runs/delve`, with `--runs` set to the copy and no lanes. The live run was never
written.

The command was `yard back --game delve --to T2,T6 --keep T3 --note LN48 --stands … --dry`. The plan:

- T2 again (round 3 replaces 2) and T6 again (round 4 replaces 3).
- T3 following and kept, with no drafts.
- T4, T5, T7 and T8 following. Stop 1 is reached again.
- A1 to F8 are left as they are.
- Launch order: T2, T6, T3, T4, T5, T7, T8.

Applied, then run again: `Already sent back`.

I read every brief it hands out, as the agent who receives it:

- **The story stage (T2 drafts, synthesis)** knows what he faulted. It gets LN48's quote, and the brief points it to
  the row's reading, which it cannot inline because the reading names a date. It also knows what he did not fault:
  the `--stands` lines, T3 kept, and whatever his words do not name. It is told the round is drafted fresh and that its
  last result is being replaced, not used as a base.
- **The style stage (T6 drafts)** knows it may build. Its text says a treatment may be built from cube models where
  the theme's kind of game is made of blocks, names the format heads and the `art:build` line, and says a built
  picture spends nothing from the image plan. It also gives the line on what belongs to one game.
- **The mechanic stage (T3) before my fix** read: "The owner's words keep this stage's result: change only what the
  change before it forces". The follow duty said "keep everything else", and the critic duty treated any change the
  change "did not need" as a finding. But LN48's reading asks the mechanic stages to change their names and the
  starter's scaler, as LN44 says, and the story and style changes do not force that. **Defect a**, fixed: a kept or
  following stage may take what a late note asks of it, and its critics do not fault that.
- **The slice (T7)** got "What changed before it" with T3 listed only as "following". Nothing told it that the
  mechanic, and so the turn and its gestures, stands. **Defect b**, fixed: a kept stage is listed as "following, kept
  (his words keep its result: it stands)". With that, the slice can tell which parts of its client stand (the turn,
  its gestures, the recorder, the shell) and which follow the new story and style (names, pictures, the intro).

Then I broke it:

- **Sent back twice before a round ran.** I sent the run back to T2 and T6 (LN48), then to T6 alone (a new owner row)
  before anything launched. Each round's brief found only the second send-back:
  - T6's brief lost LN48, the words it was being redone for.
  - T3 was no longer kept.
  - T3 and T7 no longer knew the story had changed.

  A stage opened "again" that a later send-back moved as following lost "again" too, so its panel would draw no
  drafts for words no agent had read. **Defect c**, fixed in two places:
  - `backOfRound` folds in every earlier send-back whose round of this stage never ran: their rows, what they moved,
    kept and did not fault.
  - `backPlan` keeps "again" for an again round that has not launched.

  On the copy, T6's brief now holds LN48 and LN50, T3 is kept, and T7 lists T2, T6, T3 (kept), T4 and T5.
- **Sent back to a stage not yet run** (`--to A3`, and `--to T6,A3`): refused, with "A3 has not run: its brief
  carries the owner's rows when it launches". Nothing was written.
- **Kept stage before the redone one** (`--to T6 --keep T2`): refused, with "T2 is not after T6". Also refused, each
  with a clear line: every named stage kept, a maintainer's row, a stage that does not exist, a lower-case id.
- **Caught running with uncommitted work in its lane.** HK-A tested the slice caught while the send-back went to the
  probes, in another lane. I added the harder case to the fixture run: the slice is caught in the graphics lane, the
  send-back goes to the style in that same lane, and the slice has also left a file outside its paths.
  - The slice's round is committed on its branch.
  - The style takes the lane only after the lane is parked, and the parking refuses while the stray file is there.
  - **Defect d**, fixed: `yard back` said nothing about that file. It now names the file and says that no other stage
    starts in the lane while the file is there. Before, the session first learned of it from `advance`.
  - Once the file is gone, the style takes the lane, the slice follows it, and the trunk holds the slice's caught work.
- **A fixture defect** (test only): the test reused one run id for every held launch. `advance` reads a run id it has
  already seen as a launch recorded twice, so a second hold was never recorded. Held ids now carry the round.

## 2. The art route, cold

The subject is `hk-check/gloomwing.vox`, a cave bat-thing with its wings folded at rest and spread when it strikes. I
wrote it from the T6 draft text and the format heads in `model.ts` and `look.ts`, and rendered it beside the example's
hero with the route's own `buildStyle` in a scratch folder.

- **It took three tries, each found by looking.**
  - First try: the "spread" wings opened sideways and came out edge-on, a stick. From this camera, a wing spread
    sideways is seen edge-on, and nothing in the heads warns of it.
  - Second try: the ears read as a rabbit's.
  - Third try (`hk-check/gloomwing-sheet.png`): the wings fold down the sides and rise over the back, and it reads.
- **The art check passes it.** The built part has no faults. Alone, the batch fails only busyness, which "read
  nothing" because the batch holds no plate; any batch without a background does the same. With the example's plate,
  the batch passes.
- **I planted the built check's three faults in my own subject, and each was caught:**
  - a loose tail below the feet: three poses faulted, 30 to 90 px off the baseline;
  - a hit pose that is the idle again: 0.1% changed;
  - a second enemy that is the gloomwing recoloured: silhouettes 100%, colour layout 0.74.
- **A gap the check misses** (`hk-check/probe-wing-below-feet.png`). A part not marked `loose` that a pose drops below
  the feet becomes the footing. Here the folded wings drop below the feet: the figure stands on its wing tips, its
  feet float, and the check passes. The format head names a tool and a tail as loose parts, never a wing or a fist.
  Not fixed:
  - A real fix compares each pose's footing with the rest pose's. That is more than a checker's small fix.
  - A comment in `model.ts` would also render every built picture again, because the renderer's hash includes that
    file.
- **At 96 px** (`hk-check/figures-96-a.png`, `figures-96-b.png`):
  - The miner reads in every pose: the hat, the striped sleeves and the pick. Its walk frames differ only at the legs.
  - The prowler reads as a long beast with a crystal spine. The lunge and the thrown-up head read.
  - The boss reads as a stone block with glowing seams. The slam reads from the arms; idle against hit is weak.
  - The gloomwing reads from its eyes and the wing panel. Its dark violet on a dark ground is held by the keyline
    alone.
- **Against BRIEF 5.25** (nothing that is one game's creature, character or texture):
  - No texture and no interface is taken. The renderer draws flat colour with a keyline, which that game does not
    have.
  - The prowler is this world's own.
  - Three figures sit close to one game's creatures:
    - The example miner has a cube head and a pick, with a teal top over blue. That is near that game's default
      hero's colours, and the hat and stripes are its only distance.
    - The example boss is grey stone with green moss and glowing seams. That is near that game's golem, and its cave
      boss's glow.
    - My gloomwing is blue-violet with glowing green eyes on membrane wings. That is near that game's night flyer's
      colours.

  None is a copy. Each is the kind of nearness the new `own` looker lens has to name. The style stage should vary the
  hero's colours first.
- **The same bytes**: built twice, the raw PNGs and the final WebPs are identical.
- **Against the second game's catalog** (its manifest and finals table read, models and output in scratch): 10
  pictures rendered, 94 catalog keys listed as not modelled, no error. A two-or-three-model treatment builds there.
- **Blender**:
  - Headless, it works only from an APFS clone of the app with the quarantine flag removed:
    `<clone>/Contents/MacOS/Blender -b --factory-startup --version` ran under `perl -e 'alarm 60; exec @ARGV'` and
    exited 0 in 3.4 s.
  - `/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --version` printed nothing until its alarm,
    25 s, because the app carries `com.apple.quarantine`.
  - The route does not use Blender.

## 3. Time and upkeep

A cast of thirty figures with four poses each is 120 pictures. My cast: the hero, 26 beasts and bats, and three bosses.
Rendered from nothing on this machine (Apple M4 Max, 16 cores, 64 GB, load 10 to 15):

- **192 s in all.**
  - Rendering: 62 s, in one Node thread, about 0.5 s a picture (a boss takes several times that).
  - The finals step: about 130 s, two jobs.
  - Peak memory: 1.3 GB.
- **A rebuild with nothing changed still took 140 s** (at load 28). The finals are laid out again for the whole cast
  each time, so each model fix costs the finals of the whole cast. The DESIGN text's "seconds" holds for HK-B's
  15-picture batch, not for a cast.
- **On another machine:**
  - Rendering is plain single-threaded JavaScript with no GPU, so it scales with one core's speed. A laptop core at
    half this one's speed takes about two minutes.
  - The finals step is Python and Pillow in two jobs, and scales with cores.
  - Nothing else is needed: no Blender, no browser, no image plan.
  - Modelling dominates. HK-B measured about 25 agent-minutes a figure. My one subject took three tries, about 20
    minutes.

## 4. The first game

- **Its art check.** `yard art check --game four-dollars` on its kept finals, pulled from the art store with
  `git lfs pull --include "art-runs/yard-noir/final/B/**"`, prints the same 36 lines at the trunk's head and at this
  head. I compared the trunk's output from a sparse worktree of `9bd537b63` in scratch, which I removed afterwards.
  The output is kept in `hk-check/four-dollars-art-check.txt`. The verdict is FAIL at both heads, for the same faults:
  `person/clerk` has no picture, and four defeat poses stand off their baselines.
- **The built gate.** `yard check --check art.built --game four-dollars` passes, with 0 examined. That run wrote a
  verdict file under `yard/runs/four-dollars/`, which I deleted. It was never committed.
- **`pnpm game --game four-dollars --workers 2`** at the merged head, with my fixes: ok, 38 of 38 steps, in 246 s.
  - Fast tests: 4071 passed and 22 skipped, in 235 files.
  - The wiki check builds 360 pages, with rule coverage 168 of 187.
  - The harness tests (277), the briefs (74) and the art tools' and art check's tests all pass.
- **How this shows it reads, plays and looks as before.**
  - No file under `yard/packages`, `yard/games` or `yard/loops` differs from the trunk.
  - It reads and plays: the wiki and the fast tests above.
  - It looks: the art check's output is identical at both heads, and HK-B's change to `finals.ts` leaves the painted
    path as it was. The new `heights` and `feet` apply only when the built route passes them, and `finishOfKind` is
    the same switch, moved.

## Fixes, each with its test

| | Defect | Fix | Test (fails without) |
|---|---|---|---|
| a | A kept or following stage could not take what a late note asks of it; its critics would fault it | `brief/back.ts`, `brief/roles.ts` follow and critic | `test/back.test.ts` "a following or kept stage may take what a late note asks of it" |
| b | A later stage was not told which earlier stage was kept | `brief/back.ts` `earlier` | the same file, "sent back twice …" (the T7 line) |
| c | Sent back twice before a round ran: the first send-back's words, kept stage and moved stages vanished; an again round became following | `brief/back.ts` `backOfRound`, `run/state.ts` `backPlan` | `test/back.test.ts` "sent back twice before its rounds run …" |
| d | A caught stage's file outside its paths, which keeps every other stage out of the lane, was not named | `cmd/back.ts` | `test/lanes-run/back.test.ts` "a stage caught running in the lane of the stage sent back …" |

## Open

- **The runner's own step back** (T4, T5 or A1 back to T3, bound 1 each, unused in the second game) reopens a
  following round that has not run as `rerun`. That round loses its "Sent back" section, and a panel gets full drafts.
  In this case: if T4 or T5 fails while following, T5, T7 and T8 go round as reruns, and the slice is no longer told
  that its last result is its base. HK-A listed the general case. The fix (reopen leaves a round that has not launched
  as it is) moves the dry run's expectations, so it is a harness unit's work, not a checker's.
- **The built check's footing gap** for a part not marked loose (section 2).
- **A draft's write paths.** The T6 draft text tells a draft to write models under `yard/games/<id>/art/built/<name>/`,
  while the brief head's paths line says a draft writes only `run/`. The same tension already holds for the story and
  style drafts' documents and pictures, and past rounds followed the task.
- **LN48 is placed at T6** in the live run, though its own reading says it is placed at the story stage. It reaches T2
  through `--note` either way.

## Where a merge meets the other units

- `yard-hj` meets this branch in `docs/yard/harness/DESIGN.md` and `yard/package.json`. `yard-hj-b` meets it in
  `yard/package.json`. `git merge-tree` merges both clean.
- `yard-hi-a` and `yard-hi-b` have nothing past the trunk.
- My fixes touch `run/state.ts` in `backPlan` only, apart from `afterGate`. They also touch HK-A's own `brief/back.ts`,
  `cmd/back.ts` and the follow and critic duties in `brief/roles.ts`.
- The following rounds read the T3 and A3 texts that `yard-hj` owns, with no edit of mine.
