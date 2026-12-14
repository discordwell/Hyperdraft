# Block world's two lines joined: the report (2026-12-13)

## For the owner

Block world is one game again. It plays from the title through Act 1, with your money on screen the whole way.
From Codex: the 3D look, no story pages breaking in, saved runs that carry over, and cards played only by dragging.
From the harness: money on the top bar, the branching map that shows each stop ahead, sound, credits, first-fight hints.

Where the two differed, what I kept and why:
- Story pages: out, as you told Codex, and only in block world, since that's the game you said it about.
- The top bar: the harness's, because Codex's had no money on it, which is what you ran into.
- The ending: Codex's lines, plus what took Wren and how deep she got, so a lost run says what happened.
- Teaching: Codex's two lines up front, as you asked, and the harness's hints by the first fight's buttons, shown once.
- The Beast: the code keeps the rebuild you asked for; Codex's 3D one, on the old rules, stays on the site and plays.
- The site: nothing on it moved, since you didn't ask for a release. Every game's pinned build is Codex's.

Look at first: the coins at the top left after the first fight and at the trader, then the map, then drag a card.

Still not right:
- The site still serves Codex's block world, with no money on the bar, until its pin moves.
- Take a card out at the trader with too little gold left to buy one, and you go straight on; nothing says which card.
- The computer's best player loses Act 1 on Regular every time, as before the join. I think the bot is weak (a guess).

Yours to decide: can block world's pin move to this build, so the site shows your money? Should the other games lose
their story pages too? Does Her Mark's look setting stay gone, as Codex left it?

To play it, in `yard-combo/yard`: `node games/delve/audio/build.ts` once, then `pnpm yard play --game delve --build --port 4981`.

## Where it stands now (the last pass)

The head is the commit that adds this page, on `yard-combo`, pushed to `origin/yard-combo`. This pass mended what the
check (`combo-check.md`, at `770ce957b`) proved, ran every suite again and played block world again. Scratch, logs and
screenshots are in `yard-combo-scratch/mender/`, outside every checkout.

### What changed since the check

- **The trunk's head is merged in** (`94b13bd17`; the trunk at `875618aac`, 144 commits past the join's base), the
  check's finding 3. No conflict. Every `release.json` still equals Codex's (`cmp` on beast, delve, four-dollars and
  mothlight; last-train and only-skating have none on either line). Block world's content hash is still
  `5669ff00d7cf546b` (`25074b7df50055ca` for ring-and-a-half). `git diff yard-trunk HEAD -- yard/packages/sim/test/trace
  yard/packages/sim/test/text` prints nothing.
- **One fault came with the trunk, and is mended** (`09688af0a`). The trunk's core now leaves the trader once a buy or a
  removal leaves nothing to pay for (`a31de7be7`; asks G2-fence-one-way, G2-fence-buy, WORDS.md rule 8). Block world's
  `trader-removed` frame pressed its removal from 114 gold, so after the 75-gold removal no card was in reach and the
  frame's page was the next fight's: no recorded page showed the card taken out. Three trader tests in
  `test/map-run.test.tsx` failed. They fail on the trunk's own head too: 3 of 27 at `875618aac`, run in a scratch
  worktree. The frame now holds the gold for her removal and her cheapest card; the buy and removal tests are made where
  her page stays, and one holds that a removal leaving the gold short of every card leaves her. The frame's test places
  it with its own press, as the graphics loop does; without the frame's gold it is red (`expected { view: 'run' }`).
- **Finding 1, the Beast, is not a fault of the join; shown by runs.** At the head, `pnpm yard play --game beast
  --build --port 4997` prints `ManifestError: beast has no client: yard/games/beast/game.json names none, and yard play
  needs one`. The trunk's `game.json` names no client either (`git show yard-trunk:yard/games/beast/game.json`): the
  owner sent the Beast back to research and the mechanic and kept v0.5 (BRIEF 5.34), and the cage has no screen yet.
  Codex's 3D Beast is the shelf's: its pin `d6710594b` is unchanged, is an ancestor of the head, and all 142 of its
  pictures are in the local LFS store. Built from that commit as the shelf builds it (a scratch worktree, `pnpm yard play
  --game beast --build --port 4996`) and played by mouse: the 3D title, the intro's SKIP, the first fight in 3D (the Beast
  and three moths) won, its reward; no page or console error (`mender/beast-pin-browser/`). What the cage's T7 takes from
  it, the code-built cast and Site (`client/skin/{world,cast,theatre}` at `d6710594b`), is in `combo-plan.md`; no ask in
  `yard/runs/beast/asks.jsonl` names it yet.
- Findings 2 and 4 are under "Open".

### Block world in the browser at the head

`pnpm yard play --game delve --build --port 4997` (beds built), one headless Chromium with WebGL, the page's own
controls by the mouse: the title's buttons clicked, every card dragged to its block (`mender/tools/play.ts`, the
checker's). The sim's expert chose fights and rewards on a headless copy of seed 3, and the route preferred a trader,
then a bench (`mender/tools/guided.ts`).

- **The whole of Act 1 at 1440 by 900** (`mender/act1-1440/`, 114 keys): the 3D title with CREDITS, "Choose a starting
  card" with no story page, four fights, two traders (a card taken out for 75, the second left), four forge raises, the
  Great Tor, and the lost ending "The King's miners got through." with the Great Tor and depth 1 · 7 under it. The
  bar's gold equalled the engine's after all 114 keys (99, 114, 39, 54, 69). No control was covered or off the window.
  A reload brought CONTINUE back to the same place on the first choice, a fight, the map and the trader. 30 kinds of
  sound played; the beds were the meadow's, the boss's and the ending's. No page or console error.
- **Title through two fights** first, before the trader frame's mend (`mender/play-1440/`, 60 keys): the same pages and
  the same counts.
- **Seen:** at the first trader the removal left the gold short of every card, so the run went straight on into the
  next fight, and no page named the card she took (key 21 to 22). That is the trunk's new rule; the page side is open.

### The suites at the head

All in `yard-combo/yard` on 2 workers, at a machine load of 12 to 96 (six other long runs share it). Every `pnpm game`
but block world's ran at `94b13bd17` or with `09688af0a`'s two files in the tree; those files are block world's client
alone, which only its run reads, and that run was made again at `09688af0a`. A step that failed on a timeout was run
again alone before anything was called a failure. Logs: `yard-combo-scratch/mender/` (`game-<id>.log`,
`harness-<suite>.log`, `shell-test.log`, `ledger.log`).

| Suite | Last line |
|---|---|
| `pnpm typecheck` | `typecheck: 45 projects clean`; at `09688af0a`, `tsc -p games/delve/client` and `-p games/delve/client/test` clean |
| `pnpm game --game delve` (at `09688af0a`) | `pnpm game: ok in 1238.8 s`; delve client `Test Files 21 passed (21); Tests 548 passed \| 1 expected fail (549)`; fast tests' `runlog-read.test.ts` timed out under load and passed alone (`Tests 12 passed (12)`) |
| `pnpm game --game delve` (at `94b13bd17`, before the mend) | `pnpm game: 1 of 41 steps FAILED in 622.1 s`: the three trader tests above |
| `pnpm game --game four-dollars` | `pnpm game: ok in 550.4 s`; `wiki check: 375 pages` |
| `pnpm game --game mothlight` | `pnpm game: ok in 775.7 s` |
| `pnpm game --game beast` | `pnpm game: 1 of 36 steps FAILED in 1192.5 s`: the screen checks' `registry.test.ts`, `HookTimeoutError: Hook timed out in 10000ms` in its `beforeAll` at load 34; its `afterAll` then throws, so the loop does not take it for a timeout. Run alone: `Tests 2 passed (2)`. The loop ran its four other timeouts again alone, all passed |
| `pnpm game --game last-train` | `pnpm game: 1 of 36 steps FAILED in 1581.3 s`: the same hook timeout, at load 80 to 96; its other timeouts passed alone |
| `pnpm game --game only-skating` | `pnpm game: 1 of 36 steps FAILED in 982.6 s`: the same hook timeout; its other timeouts passed alone |
| screen check tests, alone after the three | `Test Files 30 passed (30); Tests 264 passed (264)` |
| `pnpm yard ledger check` | `ok`, alone and inside each `pnpm game` |
| harness tests (inside each `pnpm game`) | `Test Files 83 passed (83); Tests 591 passed (591)` |
| harness shapes and briefs; intake, stop page, restart job | `Tests 95 passed (95)`; `Tests 141 passed (141)` |
| `harness/test/stage` | `Test Files 6 passed (6); Tests 81 passed (81)` |
| `harness/test/lanes-run` | `Test Files 12 passed (12); Tests 44 passed (44)` |
| `harness/test/dryrun` | `Test Files 5 passed (5); Tests 43 passed (43)` |
| `harness/test/machine` | `Tests 2 failed \| 44 passed (46)`, red alone too: `job.test.ts` finds `progress.json` among a job's chunk files, which the trunk's HW-2b (`da7b6019b`) writes there. These files equal the trunk's; the trunk's problem |
| `pnpm shell:test` | `Test Files 67 passed (67); Tests 392 passed (392)` |

### Open

- **Land the join on the trunk before A3 takes it** (finding 2). `git merge-tree --name-only yard/delve/A3 HEAD` now
  lists 9 conflicted files: the check's 8, and `games/delve/test/probes-r3.test.ts`, which A3 and the trunk's HW mends
  (`f9612e215`) both changed. A3 must also teach `migrateSave` every released hash (`175b1d3f4`'s guard).
- **The page a one-way trade comes to says nothing of it.** After a buy or a removal that leaves the trader, the run
  goes on, and no page names the card bought or taken out. The ask G2-fence-one-way wanted the step "says what it did on
  the page it comes to"; the core's log names the card and block world's client keeps it (`Local.removed`), but draws it
  only on the trader's page. The trunk's, not the join's: it is so on the trunk's head.
- **The sim's expert loses Act 1 on Regular** (finding 4): 16 of 16 seeds `end="lost"` at the head (`tools/probe.ts 1
  16`, 9 s), as on Codex's pin. The owner found Temper a cruise (BRIEF 5.40), so the bot, not the game, is read as the
  weak side (*a guess*). Block world's tuning (A3, T5).
- **The owner's story ask is not a row.** Until it is filed (`pnpm yard note`, a `game:delve` kept row) and the checks
  read it, `screen.intro-read`, `screen.intro-pictured`, `content.act-seams` and `screen.scene-shown` fail block world
  at G4, J1, F1 and F6. Whether it holds for every game is the owner's (section "For the owner").
- **`page.credits-shown` fails on delve**: delve names no wiki, so no wiki credits its sources.
- **The Beast's T7** should take Codex's cast and Site from `d6710594b`; no ask records it (finding 1).
- **Not walked in a browser:** a won run (no seed's expert reaches it), `pnpm gfx:input` after the trunk merge, and Her
  Mark's resize sweep, whose map fails with the trunk's own client code (the join's report).
- **The boss's opening line** ("Stay off my roof.", Wren's) stands right of the boss, far from Wren: the caption takes
  the widest stretch free of figures (`fight.tsx` `lineRoom`), which on the 3D stage is there. The checker's note.
- **`pnpm gfx` for Her Mark** still schedules a "skin A" sample that draws skin B (the join's report).
- **The screen checks' `registry.test.ts`** throws in its `afterAll` when its `beforeAll` timed out, so under load
  `pnpm game` does not take the failure for a timeout or run it again alone, and exits 1 (three runs here). The harness's.
- **`harness/test/machine` `job.test.ts`** fails 2 of 12, alone too, on files equal to the trunk's (see the table).
- The trunk keeps moving: merge its head again when the join lands. `git merge-tree` of the head with the trunk at
  `49e0ef5d1`, 19 commits past the merge (run records and a lab test's mend), is clean and moves no pin.

## The join, as built (`770ce957b`)

The owner asked for Codex's block world and the harness's to be one game that keeps the better of each and plays whole
(BRIEF 5.41, LN306). Codex's line (`hyperdraft-yard-design-64a80661` at `a79c75b48`) is merged into `yard-combo` by the
plan in `yard/notes/combo-plan.md`, and the joined game is tested and played in a browser. Nothing is deployed, no release
pin moved, and nothing is merged into `yard-trunk`.

What the join left undone is in "Open" above, as it stands now. Its own list said the plan's longer browser list was
not walked; the check walked the forge's raise, the trader's removal, the lost ending, `?nowebgl` and 1024 by 768
(`combo-check.md`).

### Results at the join

- **The merge is committed**: `a8e760e0b`, parents `b33466c86` (the trunk's head with the three notes) and `a79c75b48`.
  Every `yard/games/<id>/release.json` equals Codex's byte for byte at the merge and at the head (`cmp`, all four equal).
- **The join's head** was `770ce957b`, the commit that added this report. The head now is in "Where it stands now".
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

### The suites at the join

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

### Each decision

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

### Each fix beyond the merge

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

### What the browser showed at the join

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
