# site2, the trunk's side: notes

2026-12-08. Branch `yard-site2` (worktree `yard-site2`). The unit's list: CHECK.md "Open" and "What is left".

## Progress

- Started. Read DESIGN.md, CHECK.md, X5-shell.md, X5b check.
- The trunk had none of the site's yard/ code (runs.ts, site-runs.ts, hosted.ts, shelf-build.ts, the client's notice):
  yard-site was merged into main, never into yard-trunk. Main's side had just merged trunk 66d98eb3 into main's line
  (7c4601dd, local, its 4 conflicts outside yard/ resolved there). Fast-forwarded yard-site2 to 7c4601dd: yard/ here is
  now trunk + site, byte-equal to `git merge-tree origin/yard-trunk origin/yard-site` for yard/, and the outside-yard
  conflicts carry main's side's own resolution, so a later merge either way is clean.
- Decision (item 1): a run is recorded whole from its start or not past the moment RECORD RUNS was switched off. A run
  started while off is never recorded; switched off mid-run, its record stops there (Session.stopRecording, called by
  the store) and goes from the save (the first game's save says rec "off" so a reload never rebuilds it from the
  journal); switched on again, nothing more of that run is recorded; the next run is recorded from its start. No client
  writes a partial run. What was queued while on waits while off and goes when on again.
- 3e0ebcd3 shell: words from @yard/protocol runlog/words.ts (dated 2026-12-08), off semantics, notice on the shell's
  new-run page, every key yard.<ns>.* (player id was yard.player, the probe yard.probe). Shell tests 216/216.
- cdcb1db1 service: header key allowlist (400), nothing past a footer (409; late actions <= footer.n still land).
  play-server tests 26/26.
- 5aa410d9 first client: same off semantics. runlog.test 17/17; client project 594 pass, 8 fail all ENOENT
  loops/frames.jsonl (generated; game:frames started in background, scratchpad frames.log).
- Plants: old behaviour planted in each of the three: the new tests fail (shell 3, client 4, service 2).
- Check tools (b0? see log): attack.mjs basic against the bare service (node tools/play-server/hosted.ts on 127.0.0.1:8941,
  scratch RUNLOG_DIR): 43 as designed, 4 not: the 4 route-path cases (`..%2f`, `%2e%2e`, capitals, `_runlog`), which
  only the site's Python route refuses (main's side; the bare service takes any path ending /runlog). Flood: 50 x 200,
  950 x 429; another source 200; a forged left XFF entry 429. plant.mjs "switch" "store" "keys" "limit": 18 of 18 caught
  (stale plant texts updated: the run cap's Buffer.byteLength line, the store's setEnabled line).
- 2c91f86b item 4: the shell build writes save-format.json {key, storage, v 2, game, schema, contentHash, variants}
  from the client module and refuses ns/id mismatch; the first client publishes storage "yard.noir."; shelf-build builds
  shell games and writes entry.storage. Proof: stub + bench built side by side into one folder (shelf-build.test.ts and
  scratchpad site/); main's games-json.mjs today lists both, and also lists a planted clash (bench under yard.stub. with
  another save key); with the patch below it refuses the clash ("stub and bench share one storage prefix").
- Patch for main's side, scripts/roguelike/games-json.mjs (proved in scratchpad proof/games-json.mjs):
    in the games map, after `saveKey: e.saveKey,`:
      storage: typeof e.storage === "string" ? e.storage : e.saveKey.slice(0, e.saveKey.lastIndexOf(".") + 1),
    after `twice("saveKey", "save key");`:
      twice("storage", "storage prefix (every key either keeps in the browser would be the other's)");
  The fallback covers a pin built before entry.storage existed (the first game's d15f1c0a: yard.noir.save -> yard.noir.).
- eb9c7442 item 2, the reader. RunMark (protocol runlog/marks.ts) + coreMarks; Engine.marks? (optional) in the shell's
  engine.ts, filled by the client template and the bench (delve's client must fill its own: until then its runs count
  with no fight table, and the report says so). site-runs: FightLine, shellDigest, corpora per game+tuning+difficulty,
  Fights table, refusals grouped by game+reason, holes counted apart. runs.ts: shell games by header id; builds.jsonl
  gate (beside the runs, or --builds; with none, nothing is handed out); fold after replay; builds.jsonl never read as a
  run. 19/19 harness runs tests (the d15f1c0a fixtures handed to their build, now named by a fixture builds.jsonl).
  Pre-existing failure found: the owner's-runs test expected r-5dd89281 to replay here, but the trunk's Her Mark changed
  the content (585e4441 vs 649fbd4c), so at 7c4601dd that test already failed; rewritten to hold the gate instead.
- Reader plants (plant.mjs "reader"): 7 of 7 caught (fold before replay, builds gate off, hole read as a run, Hard
  pooled with Regular, deaths uncounted, and the first unit's two). shelf-build plants: storage prefix 2 of 2 caught;
  the old "no client" plant retired (buildCommand refuses too).
- CLI end to end: 6 stub/bench runs + builds.jsonl -> "bench: 3 runs (2 regular, 1 hard)", Fights rows with id, met,
  won, deaths, health lost, turns, cards played most.
- 8664db20: merged origin/yard-trunk 4eea1f0a (2 commits: sim pool, stage wait), clean.
- game:frames --workers 2 started 19:4x, waited ~24 min for the lock, then ran.
- Pictures: base dist (client src at 7c4601dd) and head dist built with VITE_YARD_COMMIT=picture into scratchpad
  pics/; the base carries "Off: nothing is sent.", the head "Off: nothing is recorded or sent.". One-browser script
  pics/onebrowser.ts (the take of picture-diff runs two browsers at once): A base, B head, C base again (unsteady).
- Pictures, the first game (scratchpad pics/, one browser at a time, software render, base = client src at 7c4601dd,
  head = HEAD, both VITE_YARD_COMMIT=picture): the client's 38 scripted frozen-page frames: 38 judged, 0 unsteady, 0
  differ. The drawn screens (title, NEW RUN, NEW RUN extra loose, Settings, credits; skins B and A; 1440x900 and
  1024x768): 20 shots, 0 unsteady, 4 differ, exactly the Settings drawer in each skin and size: the RECORD RUNS note
  (now four lines at 1440: "...Off: nothing is recorded or sent.") and the LOOK and ELSEWHERE groups below it, one
  line lower. No frozen-page frame opens Settings; the one-time notice never shows under ?hooks (the page records
  nothing there). game:frames' frames (loops/frames.jsonl) still being recorded for the full frame set.
- game:frames stopped after two rounds (~70 min, most of it waiting on the machine's lock; drunk:10 still missing) so
  that pnpm game could run within two workers. loops/frames.jsonl was never written here: the client project's 8 tests
  that read it stay ENOENT, as in the first unit's check, and the picture check covers the client's 38 frames and the
  drawn screens, not game:frames' frames (none of which opens Settings).
- pnpm game --workers 2 at 77083722: ok, 1,185 s (fast 197 files / 3,550; harness 124; play-server 26).
- Joined origin/yard-trunk 059b597d (43 commits, X4's engine contract: schema 12 -> 13), clean. After it: typecheck
  clean; shell 216, play-server 26, client runlog + save-format 19, harness runs + shelf-build 23. pnpm game caught one
  test of mine: the owner's runs are now refused by schema, not content; loosened, then pnpm game again.

## For main's side

- yard-site2 started from your 7c4601dd (fast-forward), so merging origin/yard-site2 brings only trunk-side commits:
  yard/ and docs/yard/harness/X5-shell.md, plus the trunk's own (059b597d). You edited yard/games/four-dollars/
  {game.json,cover.webp}; I did not.
- scripts/roguelike/games-json.mjs must compare storage prefixes (patch above, proved in the scratchpad): entry.json
  now has `storage`; an older pin's entry (d15f1c0a) has none, so fall back to its save key's prefix. A test in
  tests/test_build_yard.py: two entries with one storage prefix and different save keys are refused.
- A shell game's build writes save-format.json: {key, storage, v: 2, game, schema, contentHash, variants}. visit.ts
  can also hold env.game === format.game for v2; its "over" test reads state.screen, which only chassis-shaped states
  have (stub, bench; delve's may not).
- shelf:build builds a game the shell draws (stub and bench proved). A pin for delve must name a commit at or after
  2c91f86b. runlog:bundle must be bundled from this head: the service now refuses a header with a key no browser sends
  (400) and a chunk past a run's footer (409). check-shelf.py's check chunk passes both.
- yard runs finds builds.jsonl in or beside each --from folder (fetch-runs.sh's DIR/builds.jsonl); with it, a run
  naming any other build is refused and nothing is handed to it. It never reads builds.jsonl as a run.
- brand.md's Settings line already says "Off: nothing is recorded or sent." (your 0084689e); the code now makes it
  true. The words live in yard/packages/protocol/src/runlog/words.ts with the dated comment.
- The four route-path cases of attack.mjs are the Python route's: against the bare service they are 200.
- pnpm game --workers 2 after the join and the test fix (b1b... see git log): ok, 1,532 s (fast 199 files / 3,590;
  harness 138; play-server 26), most of it waiting on the lock. Then joined origin/yard-trunk f26eaf99 (stage texts
  only; harness briefs and shapes tests pass, harness typecheck clean) and pushed.
