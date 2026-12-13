# Block world's two lines joined: the report (2026-12-13)

The owner asked for Codex's block world and the harness's to be one game that keeps the better of each and plays whole
(BRIEF 5.41, LN306). Codex's line (`hyperdraft-yard-design-64a80661` at `a79c75b48`) is merged into `yard-combo` by the
plan in `yard/notes/combo-plan.md`, and the joined game is tested and played in a browser. Nothing is deployed, no release
pin moved, and nothing is merged into `yard-trunk`.

## Results

- **The merge is committed**: `a8e760e0b`, parents `b33466c86` (the trunk's head with the three notes) and `a79c75b48`.
  Every `yard/games/<id>/release.json` equals Codex's byte for byte at the merge and at the head (`cmp`, all four equal).
- **The head** is the commit that adds this report, on `yard-combo`, pushed to `origin/yard-combo`.
- **The money is on the bar of every page.** In the browser, 86 pages read after each of the expert's 86 keys (fights,
  rewards, the map, the trader) showed the engine's gold every time; a test holds it on every scripted frame.
- **Block world is heard.** Its client gives the shell a `GameAudio`; `audio.heard` passes (54 examined) and the browser
  logged 20 sounds after the first press and none before it.
- **Every suite the task names is green** but two things. Two tests failed under load and passed run alone (the sim's
  `runlog-read.test.ts`, timed out; the dry run's "killed between the journal and state.json"). Her Mark's map fails the
  resize sweep with the trunk's own client code as well (see "Not done").
- **Her Mark's trace gate**: no line moved: `trace gate: 101 items, 0 differ, identical (1691.5 s on 2 workers)`, run
  alone by its own command. The text digest's test passed in every `pnpm game`.
- The content hash is `5669ff00d7cf546b` (`25074b7df50055ca` for ring-and-a-half), the pinned shelf build's
  (`node yard-combo-scratch/trunk-reader/tools/hash.ts <yard-combo>`), so runs saved on the shelf open on the head.

## The suites, last lines

All run in `yard-combo/yard` on 2 workers, at a machine load of 12 to 20 (the trace gate's first run at 40 to 80). The
`pnpm game` runs are at `6514f4cd0` to `6fb71f334`; the commits after them touch block world's sound, Her Mark's stage
and gfx recorder, and the shell's player, each run again by its own suite at the head (the rows marked head).

| Suite | Last line |
|---|---|
| `pnpm typecheck` (head) | `typecheck: 44 projects clean` |
| `pnpm game --game delve` (at `6fb71f334`) | `pnpm game: ok in 804.6 s`; fast tests 5,561 passed with `sim/test/runlog-read.test.ts` timed out under load, then `run again alone (55.4 s): Tests 12 passed`; delve client 21 files, 547 passed, 1 expected fail |
| `pnpm game --game four-dollars` | `pnpm game: ok in 445.2 s` |
| `pnpm game --game beast` | `pnpm game: ok in 448.7 s` |
| `pnpm game --game last-train` | `pnpm game: ok in 431.5 s` |
| `pnpm game --game only-skating` | `pnpm game: ok in 431.0 s` |
| `pnpm game --game mothlight` | `pnpm game: ok in 484.9 s` |
| `pnpm yard ledger check` (inside each `pnpm game`) | `ok` |
| `harness/test` (inside `pnpm game`) | `Test Files 75 passed (75); Tests 556 passed (556)` |
| `harness/brief/test` (inside `pnpm game`) | `Test Files 8 passed (8); Tests 93 passed (93)` |
| `harness/intake/test` (inside `pnpm game`) | `Test Files 19 passed (19); Tests 140 passed (140)` |
| `harness/test/stage` | `Test Files 6 passed (6); Tests 81 passed (81)` |
| `harness/test/lanes-run` | `Test Files 7 passed (7); Tests 31 passed (31)` |
| `harness/test/dryrun` | 42 of 43 passed in the suite; the 43rd, "killed between the journal and state.json", passed run alone (`Tests 1 passed`) |
| `pnpm shell:test` (head) | `Test Files 67 passed (67); Tests 392 passed (392)` |
| `pnpm gfx:input --game delve` (at `03591713f`) | `pnpm gfx:input: green in 350.5 s`; 35 passed, 19 skipped |
| `pnpm client:test` (Her Mark, at `80dfa248e`) | `Test Files 109 passed (109); Tests 754 passed (754)` |
| Her Mark's input specs (`playwright --project=input`, at `80dfa248e`) | `253 passed (10.3m)`, 3 skipped |
| Her Mark's resize sweep (`node loops/resize.ts --game four-dollars`) | `FAIL map: ... jump 4`; the other 13 screens `ok` (see "Not done") |
| Frontend page tests (`frontend`, vitest) | `Test Files 12 passed (12); Tests 61 passed (61)` |
| `audio.heard` on delve (at `03591713f`) | `pass gate audio.heard examined 54` |
| `pnpm audio:report --game delve` | `PASS` |
| Her Mark's trace gate | First as the `soak-trace` project (`YARD_TRACE_WORKERS=2`, alone): the test hit its own 600 s cap at load 40 to 80 and was stopped. Then by its command, `node packages/sim/bin/trace.ts --workers 2`, alone: `trace gate: 101 items, 0 differ, identical (1691.5 s on 2 workers)` |

Logs are in `yard-combo-scratch/joiner/` (`game-<id>.log`, `gfx-input-*.log`, `fd-*.log`, `trace-gate.log`, `trace-bin.log`).

## Each decision

The plan's rows stand as written (`combo-plan.md` section 2). How each was carried out at the merge (`a8e760e0b`):

- **Release pins**: Codex's, byte for byte.
- **`.gitignore`**: both blocks.
- **Wiki `pages.ts`**: Codex's plainer tile lines and Quick start, plus the trunk's Credits tile; `familiarLine(t)` in
  Codex's form.
- **The Beast**: the trunk's cage, whole. 223 Codex-only paths removed (59 under `yard/games/beast`, 164 under
  `art-runs/yard-beast`); `yard/games/beast`, `docs/yard/beast` and `art-runs/yard-beast` as the trunk has them;
  Codex's `cover.webp`, `release.json`, `cover` and hook kept.
- **Block world**: `intro.ts` deleted; `engine.tsx` keeps Codex's seam removal and `migrateSave` with the trunk's fixtures
  and the foe that took Wren; `shape.tsx` and `slice.tsx` are the trunk's without seam, scene, rowScene or ending;
  `facts.tsx` keeps the trunk's frames less every intro, row-scene, seam-picture and ending-picture frame; `views.tsx` is
  the trunk's pages and map with Codex's 3D title, empty `over`, opening lines and ending lines. The trunk-only files that
  used the story (`parity.ts`, the between, tips, bar, stats and rendered tests, `art.tsx`'s scene stand-ins) lose it.
- **Content, mechanics, bible, art tables**: Codex's (King's Miners, no scenes, no PEOPLE).
- **The shell, front door, shelf, landing, Her Mark's 3D and drag-only play, Mothlight**: Codex's, with the trunk's won
  flag, credits and audio module beside them.
- **Lock file**: Codex's, unchanged by the merge; `pnpm install --frozen-lockfile` added `three` 0.180.0 and its types
  (8 packages).

Decided at the join, where the plan did not foresee it (each a row in `combo-plan.md`, "Decided at the join"):

- `docs/yard/beast/style/{packet-gloss.md,references.json}` are the trunk's.
- The Beast's story test reads the owner's two-sentence hook as whole sentences.
- Block world's won ending is the walked run's summary and credits; the "ending, won" frame is dropped (it showed "0 rows
  down", the trunk's G2 regression).
- `FRAME.seam` stays, as Codex kept it, with nothing played over it.
- The first page's two teaching lines stay up front, drawn as story and rules text (16 words at rest, where bare they
  made 43 against a budget of 30). Moving the rule beside Work would undo the owner's "teach up front". **For the owner.**
- A bed is named only where `audio/build.ts` built it in the checkout.

## Each fix beyond the merge

Each its own commit, with the test that fails without it.

| Commit | What | Held by |
|---|---|---|
| `9aeb698d1` | The shell's resize recorder reads a canvas styled "100%" (Codex's 3D stage) by its laid-out size; the rest spec's watch begins at rest. | `gfx/input/resize.spec.ts`, `rest.spec.ts` (red on the merge). The rest spec counted the first frame it read as a rest, raced by the first save's load: 3 of 3 red on the 3D stage, 1 of 2 on the 2D. |
| `cc8756642` | The 3D stage draws its buffer at the design box's scale. | `resize.spec.ts` "stretch" at 1920 by 1080 (1440 drawn, 1728 asked) |
| `24a53b880` | Test: the run's gold is on the bar of every scripted run page, the engine's number (LN294). | Fails at the first fight with the bar's gold removed |
| `418a43592` | Block world's sound as a `GameAudio` (sounds by the shared synth, seeded as the report renders them; built beds; cues.ts's rules). | `test/audio.test.tsx` (4 of 5 red on the old table); `audio.heard` failed "first shape", now passes |
| `f14d07264` | `words.credits` from the beds: CREDITS on Codex's 3D title. | `test/audio.test.tsx` credits test; `page.credits-shown`'s page side now passes |
| `981090865` | The first-fight hints done are the device's (`Slice.device`), not the save's: they no longer come back on each new run. | `test/hints.test.tsx` "a hint done stays done on the device" |
| `98ef1b49c` | Codex's opening lines named (`OPENING_STORY`, `OPENING_RULE`), held to the words tests, drawn as story and rules text. | `test/between.test.tsx` (red with bare text) |
| `175b1d3f4` | Tests: a save of every released content hash opens on the head; a won save of the old hash keeps its win. | Both red with `migrateSave` answering null; the first is the guard A3 trips |
| `6514f4cd0` | Her Mark's LOOK spec, `YARD_E2E_SKIN` and the skin choice taken out of the README, palette helper and gfx server. | The spec clicked a setting Codex removed |
| `6fb71f334` | The plan's "Decided at the join" rows for these. | (notes) |
| `2887a9d52` | `COPY.json` no longer names the deleted LOOK spec. | `shell/test/copy.test.ts` |
| `03591713f` | A card laid or lifted is heard by its row event; the audio table names its bed build. | `test/audio.test.tsx`; `gfx/input/audio.spec.ts` (red: no event-named sound) |
| `8d869e647` | Her Mark's resize recorder reads the stage's own canvas, not Codex's 3D street behind it. | Her Mark's `resize.spec.ts`: 5 screens and the 5K drag red on the merge |
| `80dfa248e` | Her Mark's stage probe measures the plate where it stands under the 3D street. | `stage-v2.spec.ts` "Augie's spot", 547 px off on the merge |
| `129c8225e` | The shell's player counts no fault when a bed's start is cut short by the next bed (seen in the browser: NEW RUN then START logged an AbortError). | `shell/test/audio.test.ts` "counts no fault when a bed's start is cut short" |

## What the browser showed

`pnpm yard play --game delve --build --port 4981` (server process 92444, stopped after), one headless Chromium with
WebGL, the page's own controls by the mouse: the title's buttons clicked, every card dragged to its block, Work clicked.
The sim's expert chose the keys on a headless copy (seed 2; seed 1's expert lost its second fight). Driver:
`yard-combo-scratch/joiner/tools/browser-check.ts`; shots and log in `yard-combo-scratch/joiner/browser/` (first run, on
`6fb71f334`, no beds built) and `browser-final/` (on `129c8225e`, beds built). Both runs read the same; where they
differ it is said.

- **The 3D title**: the night valley, Wren with her pick and lamp, the hook with *somebody* in italics, NEW RUN,
  SETTINGS and CREDITS.
- **No story interruption**: NEW RUN, REGULAR and START went straight to "CHOOSE A STARTING CARD" with Codex's two lines
  under "Next: Wolves at the Door". No page was drawn over at any point of the run (`data-page-over` never set).
- **The money**: 99 at the start, 114 after the first fight, 39 after the trader took 75, 54 after the second fight;
  equal to the engine's after every key. The trader page shows 114 on the bar beside its 50 and 75 prices.
- **3D staging**: the fight is Codex's voxel stage (the moon, the castle, Wren, the wolves, a lamp), with the trunk's
  plates, intents and the first hint "Drag cards onto blocks." beside WORK.
- **A card dropped on purpose**: a click on a hand card laid nothing, and a drag let go back over the hand laid nothing
  (the page's revision did not move; the row held 0 cards). Dragged to a block, it was laid.
- **Sound after the first press**: no audio context before the first press, running after it; 20 sounds logged across
  the two fights (`row.lay`, `fire.stone`, `hit.foe`, `foe.arrive` and others). The first run had no bed (none built)
  and no audio error. With the beds built (`node games/delve/audio/build.ts`, six CC0 tracks against their pinned
  hashes), the second run asked the Long Meadow's bed on every run page and logged one error, "bed home: AbortError"
  from NEW RUN then START inside the crossfade; fixed in `129c8225e` and looked at again: no audio error. The shell's
  `gfx/input/audio.spec.ts` hears a bed playing under the page.
- **A reload in the middle of the first fight**: after its first Work, the page was reloaded; CONTINUE on the title came
  back to the same fight (the page's `here()` fingerprint equal before and after), plates fading in as the figures came in.
- **The map with its paths**: after the first fight's reward, the Long Meadow drawn as a dug section with branching
  paths, the legend (Fight, Bench, Trader, Hard fight, Rest, Boss), "Harder +3" ore, and the forge beside it. The run ended
  on the map after the second fight's reward.
- No page error and no console error.

## Not done

- **The owner's story ask is not filed as a row.** The plan's step 6 (a `game:delve` kept row through `pnpm yard note`,
  and an ask that `screen.intro-read`, `screen.intro-pictured`, `content.act-seams` and `screen.scene-shown` read it) was
  not in this seat's task. Until it is filed and built, those checks fail block world at G4, J1, F1 and F6. Whether the
  ask holds for every game is the owner's call (`combo-plan.md` section 4, item 1).
- **`page.credits-shown` still fails on delve**, on one fault: "delve names no wiki, so the wiki credits none of its
  sources". The game page's side passes. Delve's wiki is the words stages' to build.
- **Her Mark's map in the resize sweep** (`node loops/resize.ts --game four-dollars --screen map`): two lead labels jump
  50 to 110 px at two window steps. The same four jumps come with the trunk's `packages/client/src` checked out
  (`b33466c86`), so Codex's Her Mark changes do not cause it (*inferred*: the rest of the tree was the join's). It stops
  `pnpm gfx:input --game four-dollars` before its specs; run directly, the specs pass.
- **Environment that the harness's loops do not make here**: Her Mark's specs need its style B pictures
  (`art-runs/yard-noir/{final,style}/B`, fetched by name, 84 MB) and its wiki built (`pnpm wiki:build`); block world's
  audio spec needs its beds built. Without them, 216 of Her Mark's specs fail on a 404 for `art/B/manifest.json`.
- **`pnpm gfx` for Her Mark** still schedules a "skin A" sample (`packages/client/gfx/run.ts`, `sheets.ts`, `known.ts`)
  that now draws skin B; not changed here.
- **Mothlight's wider pool** (`yard-moth-pool`) and A3 come after the join, as the plan says. A3 must teach
  `migrateSave` every released hash: `175b1d3f4`'s guard fails until it does.
- **The plan's longer browser list** was not all walked: the forge's raise, the trader's removal, a lost and a won ending,
  `?nowebgl`, and 1024 by 768 with Names on were not looked at in this run.

## The play command for the joined build

From `yard-combo/yard`: `node games/delve/audio/build.ts` once (the beds, ignored by git), then
`pnpm yard play --game delve --build --port <a free port>`. It prints the address and the server's process; `kill <pid>`
stops it.
