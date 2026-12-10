# HO-B notes (the tools)

Progress log. Scratch: yard-ho-scratch/b/ (outside every checkout).

## 2026-12-10 start
- Base: b6362b032 (HN merged into the trunk). Read harness-HN.md, harness-HN-check.md, the asks.
- Order: 1 wiki for any game; 2 sidecar paths; 3 batch orphans; 4 art hint; 5 screens strong; 6 cage stays; 7 titles list.

## Item 1: a new game's wiki is its own (done)
- Base build of the first game's wiki kept in yard-ho-scratch/b/wiki-base (365 files + report, 12 s). After every change:
  `node packages/wiki/bin/build.ts --out <scratch>/wiki-head/site` and `diff -r` site and report: empty.
- Her Mark's manual moved whole to packages/wiki/src/noir/manual.ts; its page lines (relics, cards, rarity, intents,
  drawn as, cases, case fold, people, examples), deck names, symbols, Drunk's table and the flags rule to noir/own.ts
  (`WikiOwn`, src/own.ts). Source and Model carry `own`.
- pack.ts: packBook (each module's MechRule list a section), statusTerms (status table, canonical by behaviour),
  ownOf (default lines from the words table), packArt (art names as the art run names finals), packWiki.
- which-game: a manifest with no wiki builds the pack's wiki; a module may export `wikiData` (PackWikiData) built on
  the pack, or `wikiGame` whole. Scaffold template harness/scaffold/wiki/index.ts exports wikiData.
- Found and fixed on the way: simulate.ts simGame dropped the game's statuses and words (delve crashed: "status rise is
  not one the game states"); cases.ts and the module rules printed the first game's rule numbers for a game whose
  words name none (asCited); the frame's nav linked people.html on a game with no people; a one-act game hid act 1 as
  a spoiler.
- wiki.pages: reads the pack's wiki when the manifest names none (wiki.none + its faults), new fault wiki.no-differ.
  Read only: stub fail (wiki.none, wiki.no-differ; 22 pages, 12/12 own checks), delve fail (same two; 73 pages,
  12/12), four-dollars pass (360 pages).
- Red before: pack.test.ts with ownOf returning the first game's lines: 4 of 7 fail; green after.

## Items 2 and 3: the image tool's paths and its stopped sessions (done)
- tools/art/paths.py: `shown(path)` (from the work tree's root found by a .git entry; a checkout since removed cut at
  its art-runs/yard/docs folder; else ~ for the home folder) and `paths.py fix FOLDER [--dry-run]` (JSON and JSONL,
  every path string shown, a home folder inside a longer string as ~; idempotent).
- codex_image.py writes out, refs, session_rollout and raw_saved_path shown, and its error messages and batch lines
  too. CODEX_HOME is read from the environment as codex itself reads it.
- Each session in its own process group (start_new_session), kept in a registry and a record beside the lock
  (`<lock>.sessions.json`). SIGTERM/SIGINT: stop each group (TERM, then KILL after 5 s), release the lock, print
  {"stopped_by","sessions_stopped","lock"}, exit 128+sig. A run that starts finds sessions it did not start (the record,
  and `ps` read only for codex-image-* folders) and leaves them, saying so on stderr.
- Stand-in: tools/art/test-standin/codex (no model; sleeps FAKE_CODEX_SLEEP; writes the rollout under CODEX_HOME).
- Red on base (scratch copy of the base tool, b/red-art): 3 of 7 fail (an absolute out; sessions [13807, 13808,
  13809] left running; no word of a foreign session). Green now. The base run's orphans were my stand-ins; the test
  kills them by the pids they wrote.
- harness/checks/art/public-paths.check.ts (gate, T6 G1 G3 F1) + plant art.provenance-home-path. Read only in this
  checkout: delve 64 of 162 JSON files hold an absolute path, the first game 1319 of 1770, beast none on disk here.
  `paths.py fix` on a scratch copy of delve's (b/delve-art-copy): 64 changed, again 0 changed.

## Item 4: the art checks on a game with no art block (done)
- Reproduced on the stub (no art block): hue and vibrancy said "stub has no art run on disk (set YARD_ART_RUNS to its
  folder)", fix "pull the art run (git lfs pull) or set YARD_ART_RUNS", code art.no-batch.
- harness/checks/art/run.ts `noArtBlock`: the manifest names no art run -> before the style stage (or no stage) a note,
  undecided, code art.not-yet; at T6 a fail (art.no-art-block) whose fix says the synthesis names the block and a draft
  reads its own folder with `pnpm yard art check <its folder> --game <id>`; after T6 a fail, fix: name the block.
  plantSource says the same when it has no art to change.
- harness/test/art-hint.test.ts: red with the early return disabled (3 of 3), green with it.

## Item 5: a composed screen's strong colour (done)
- rules.ts: ScreenFacts.strong (screen.py's colour.saturated on the whole screen); References.picked.screens
  (StyleScreens: the picked style's own kept screens, each strong share, their least). screens(): a screen under the
  floor fails; with no floor recorded the reading is undecided (NO_STRONG_FLOOR), which runParts turns into
  art.no-anchor with the fix `record.ts --style-screens`.
- record.ts `--style-screens <screen|folder> ... --into <refs> --what <words>`; the first game's `record()` records
  B's floor from its three accepted screens. tools/art/check/references/four-dollars.json gains picked.screens
  (39.1%, read on the accepted three, real files from another checkout, read only).
- Plant art.dull-screen (harness/plants/art/dull-screen.plant.ts): the game's own screens, colour drawn to 0.25.
- Read only (copies in b/screens): delve kept voxel screens 71.0% to 90.0% (20 of 20 pass at their own floor
  71.0%); delve draft-1 built and figure screens 14.5% to 65.2% (20 of 20 fail on strong colour alone; they pass
  hues and band); the first game's accepted 39.1% to 45.4% (3 of 3 pass at 39.1%).
- Red without the floor's fault line: 2 tests fail (the rule, the plant); green with it. screens.test.ts skips the
  first game's own screens when only LFS pointers are on disk (2 tests failed in this checkout before for that).

## Item 6: a defeat that stays on the stage (done)
- packages/shell/src/game.ts: DefeatLook `stays`; StageFigure.kind `down` (a figure out of the fight that stays where it
  went down in its defeat pose).
- stage/director.ts: defeat() with `stays`: falls into its defeat pose (crumples in its hit pose with none), at
  reduced, light and lively alike, sets kind down, sets no leaveAt, plays no ink, drain, split or fade; a `down`
  figure placed with no rig (a save mid-fight) lies down from the first frame (lieDown); it never flinches; goingMs
  holds a cut only until it lies still (staysMs). The probe lists it (it stays a rig), so the resize sweep and what
  else reads `__yard.stage()` counts it. fallback.tsx draws a down figure in its defeat pose.
- Fixture: packages/shell/test/stage/fixture.ts sceneOf `stays`, stage-harness mount `stays`;
  test/stage/stays-down.test.ts (8: three motion levels x a figure with and without a defeat pose; first frame; cut).
  Red without lieDown and the going branch: 2 fail; the motion cases pass on the base's runtime too, since an unknown
  look fell through the base's switch and a figure the scene names again is kept (the base had no such look or kind to
  declare: a type error).
- The template (harness/scaffold/client/art.tsx) says how a game declares it.

## Item 7: the titles list's fill (done)
- tools/research/titles.py `fill --dir DIR --list NAME --site SITE --read YYYY-MM-DD PAGE...`: saved pages (HTML list
  items, or text lines) "<work> - <title>" (hyphen, en or em dash), inline tags joined, entities read, a title with
  no letter left out, repeats left out, `from` = the site and each page's own title; linted; idempotent.
- On a scratch copy of the T2 r4 draft-1 seat's eleven saved pages (b/titles): 10,425 titles, lint clean, a second
  run writes the same bytes; "The Water Tower" is the title "Water Tower" (SCP-2646). Against the seat's own
  extract (10,361 distinct): 80 only here (placeholders such as "[ACCESS DENIED]", menu items of the pages' side
  bars, a different split of a work's name), 16 only there (titles with no letter, which no name can equal).
- tools/research/test_tools.py Fill (3): red on the base tool (2 of 3), green now.
- T1's text is not this unit's file: the line for the checker is in the report.

## The end
- Trunk merged at d7838d4b7 (beast T2 r4, LN25). Runs at the head: typecheck clean; harness 358; brief 83; story 50
  (+1 skipped); dryrun 29 (399 s); shell 308; wiki 128; art check 59 (+14 skipped); art tools 74; python art 7,
  research 47; ledger ok; the first game's wiki the same bytes; trace gate 101 identical (600 s); text digest sample
  the same; pnpm game four-dollars ok 301.8 s, stub ok 625.7 s.
