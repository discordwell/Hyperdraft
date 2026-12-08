# Wave 4a integrator's notes (X3, M2)

2026-12-08. Integrator's working notes, appended as I go. The result is harness-wave-4a.md.

## Start

- Read worker.md, BUILD.md 0 and the X3 and M2 rows, the late notes (all for the join run; none names this wave), the
  builders' notes (harness-X3.notes.md, harness-M2.notes.md).
- Base: b2d7cebd (yard-w4). Uncommitted: X3's core, protocol, content-noir, content-probe edits; M2's tools/art,
  tools/audio, games/four-dollars/{art,audio}; docs/yard/noir/style/packet-B.md (to sort).

## Sorting (02:00)

- X3: packages/core/src/** (statuses.ts, text/words.ts new; rules, observe, index, run/rewards, engine/{damage,encounter,
  forecast,interpreter,statuses,triggers}, ops/{applyStatus,attack,damage,gainGrit}, parts, text/{grammar,render}),
  packages/core/test/statuses-table.test.ts, packages/protocol/src/{names,narrate,text}.ts and three test files plus
  test/words.test.ts, packages/content-noir/src/{index,words}.ts and three test fixtures, packages/content-probe/src/index.ts
  and test/words.test.ts, notes/harness-X3.notes.md.
- M2: tools/art/** (five deleted data files, subjects/, amendments.json, hub.design.json; catalog, jobs, packets, people,
  scenes, cuts, finals and their tests), tools/audio/**, games/four-dollars/{art,audio}/**,
  docs/yard/noir/style/packet-B.md (the design branch's packet B: Narrows raining, the mine's plate, Dot's skirt, top-up
  4's legs and shoes; the catalog reads it), notes/harness-M2.notes.md.
- No path without an owner. node_modules/.vite caches under tools/art, tools/audio, games/four-dollars/art are ignored.
- origin/yard-trunk = b2d7cebd = this branch's base: nothing to merge yet. Fetch again before finishing.

## Checks rerun (02:00 to 02:10)

- X3 packages' fast tests (core, protocol, content-probe, content-noir; game projects, 4 workers): 117 files, 2739 pass.
- M2: tools/art catalog 14, games/four-dollars/art 70, tools/audio 11 pass; tsc clean on tools/art, tools/audio,
  games/four-dollars/{art,audio}, tools/art/check, harness, core, protocol, content-noir, content-probe.
- M2 "same keys": the catalog for B written to scratch and compared by key with the design branch's catalog/B at
  7c1f19f8 (top-up 5, the state the builder ported): 559 of 565 keys equal in prompt, refs, out, size, transparency,
  file and kind (paths resolved against each catalog's folder); the 6 missing are the cards the retune dropped; hub.json
  byte-equal. Against the design branch's head (cd0d2f89, top-up 6 for the third story, committed 01:08 today, after
  the port): 4 keys only there, 4 only here, 6 panels' prompts and refs differ. Top-up 6 is not ported (open).
- M2 plan: four-dollars 559 + 252 redo = 811; delve 0 (scaffold, no art run, no style); anchor 367 + 168 = 535 (made 0);
  probe 36 + 18 = 54.
- M2 audio report on four-dollars with the design worktree's built beds and downloaded sources: PASS (45 cues, 51
  sounds, 136 effects, 11 beds); exit 0. Without them it fails on every bed (exit 1), as it should.

## Plants (02:10 to 02:40), each in a scratch copy of the tree (yard, docs/yard, art-runs), never in the worktree

- M2, the engine skips a game's amendments (jobs.ts `prompt: prompt` for `amended(...)`): 4 of games/four-dollars/art's
  70 tests fail; the catalog compared with top-up 5's catalog/B differs in 6 prompts. Caught.
- M2, the engine gains an event kind no cue covers (`rumourSpread` in core events.ts): the audio report fails it
  (`FAIL rumourSpread: no cue`, exit 1) and tools/audio's test fails. Caught.
- X3, the narration writes the chassis's "Fight won" where it read the game's `fightWon` (noir says "Case closed"):
  all 3,516 fast tests pass (192 files, 2 workers, 226 s). The text digest of one greedy run differs at its first won
  fight. DEFECT: X3's byte-equal check ran with a tool left in a scratch folder, so nothing standing reads the text.
  Fixed: packages/sim/src/text-digest.ts (the tool, in the repository), bin/text-digest.ts (every item, --sample,
  --tuning by name), test/text-digest.test.ts with test/text/digest.txt (three greedy items, 1.6 s): red on the plant
  (both its tests), green without it. Its sample lines equal the builder's base lines for the same items.
- Also: bin/digest.ts's `--tuning` took only path=value, so the named tunings could not be digested by the command
  (X3 used a wrapper); it now reads a bare name as the sim commands do (overrides.ts tuningFlags, shared by both bins).

## Lines added (02:40 to 03:05)

- package.json: sim:text-digest, art:plan, audio:report, audio:pick; typecheck gains tools/audio and four-dollars' art
  and audio tables. loops/game.ts: art tool tests (catalog.test.ts only; finals.test.ts runs python, ~60 s, left out),
  tsc tools/art, audio report tests, tsc tools/audio, and `gameTableSteps(game)` (steps.ts): a game's own
  games/<id>/{art,audio} tests and types where it has them (four-dollars: three steps; anchor, probe: none), tested in
  loops/game-arg.test.ts.
- packages/client: test/assets/catalog.test.ts drops "the image jobs" (moved to games/four-dollars/art/art.test.ts by
  M2) and its tools/art imports; test/stage/facing.test.ts reads games/four-dollars/art/rows.ts. tsc packages/client
  clean; both files pass (15 tests).
- games/four-dollars/game.json: lanes.graphics gains yard/games/four-dollars/{art,audio}/**.
- harness/scaffold/content/index.ts: the scaffold states `statuses` (CLASSIC_STATUSES) and `words` (CHASSIS_WORDS) as
  stand-ins with where a game states its own; harness tests 83 pass.
- The ledger: L37 and P14 default at tools/art/codex_image.py, L38 at tools/art/jobs.ts, L39 at tools/art/people.ts,
  L47 check audio.report (harness/checks/audio/report.check.ts, harness/plants/audio/silent-event.plant.ts,
  harness/test/audio-check.test.ts: passes a made-up game's audio, fails the plant naming the event). Pending 121 ->
  116; `yard ledger check` ok, exit 0. No row was pending on X3.

## Commits and the loops (02:05 to 02:30)

- Commits: ca7f37ee X3; 85fafe1f M2; cae1c499 the text digest and X3's follow-ups; 141bd403 the lines, the audio check
  and the five rows. pnpm install (offline, frozen): already up to date.
- origin/yard-trunk fetched at 02:06 and 02:13: still b2d7cebd, the base. No merge to make; the merged head is HEAD.
- pnpm game at 141bd403, 4 workers, my text digest beside it on 2: four-dollars ok 167 s (193 files, 3519 tests),
  anchor ok 162 s, probe ok 286 s, delve ok 172 s (load 11 to 27).
- X3's text, loose, every item (my base copy by git archive, and the tree, 2 workers each): base 779 s, tree 931 s;
  identical, 101 items, 89.5 million characters; my base equals the builder's base file. The lines carry each item's
  behaviour line from the same play, so the behaviour digest is unchanged on loose too.
- The wiki built at base and at the tree: 365 files, diff -r clean.
- Beds for the client build: the design worktree's built beds and download cache copied into this worktree's ignored
  folders, so `music.ts --ensure` builds nothing and fetches nothing.

## Soak's harness steps, more checks (02:27 to 02:36)

- At 4834d299, 2 workers each, one after another: dry run 28 pass (237 s), stage 25 (60 s), lanes-run 6 (36 s),
  machine 39 (42 s). The gameplay soak was not run (the brief's word).
- tools/art/finals.test.ts once: 32 pass (74 s).
- `yard check --check audio.report`: four-dollars pass, examined 243 (with the design worktree's beds copied in);
  delve fail, examined 0 (no audio table yet: G5 not reached). Verdicts written to scratch (--runs).
- `yard marks` renders. The text digest's sample runs on the probe and delve too (0.3 s each).
- Four Dollars' manifest: M2's lane lines were redundant (lanes.ts gives every game's graphics lane its art, audio,
  style and skin folders); reverted, 4834d299.
- game:frames started at 2 workers (no frames file in this worktree) for pnpm gfx and the picture diff.
- Trace gate on loose at 141bd403 (no gameplay path changed after it): 101 items, 0 differ, identical (803 s on 2).
  Extra loose not run: no text or status path is used by extra loose alone (a named tuning is a content patch; no
  code reads its name in core's text or the text game), and the builder's extra-loose trace and text were identical.

## Graphics (02:36 to 03:25)

- Pushed the unit commits: `git push -u origin yard-w4` (new branch) at 4834d299.
- game:frames at 2 workers (it waited on the machine's worker lock behind two other runs): 285 frames cover 515 of 524
  items, 0 needed missing, 27 frames of the places between cases; 2585 s at load 8 to 25.
- pnpm gfx (YARD_GFX_PORT=4885, YARD_ART_OUT = the design worktree's final/B, VITEST_MAX_WORKERS=2, --workers 2):
  green in 407 s: client typecheck, unit tests (23 s), build; 350 frames, 701 pictures, 0 failing; facts at 5 sizes,
  1750 pages, 0 mismatches, 6 of 6 plants shown; drawn 20 passed. Its browsers and server closed with it.
- The picture diff base against head: the base copy's client given the worktree's synced public/ (art, sounds,
  music, by link), each built by vite alone (`take --build`), the same frames file, port 4885, software rendering.
- The picture diff: clean, 350 pictures the same, 0 unsteady (a first base take given `--frames` left out the
  client's own 38 frames; taken again with the frames file copied into the base copy). Nothing left on port 4885.

## The merge and the finish (03:25 to 03:45)

- origin/yard-trunk moved to 3fcf73ed (L2 and delve's T2 lane). Merged at 61ce742f, no conflict; nothing of delve's
  touched. L2 changed tests, loops' notes and the manifest's optional `hook`: no trace or text digest again.
- pnpm game at 61ce742f, 4 workers: four-dollars 158 s (load 50 at its start), anchor 80 s, probe 65 s, delve 65 s;
  195 files, 3516 tests, 22 sweeps skipped. The text digest's test and gameTableSteps' run (9 tests). ledger check ok,
  pending 116.
- The late notes file is as it was at the start (121 lines, all for the join run).
- Result: notes/harness-wave-4a.md.
