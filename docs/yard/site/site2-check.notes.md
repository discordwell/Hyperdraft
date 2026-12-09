# Site 2, the independent check: notes

Worktree `yard-site2-main`, branch `yard-site2-main`. Report: `docs/yard/site/CHECK2.md`. Progress is appended below
as it happens; a later session continues from the last line.

## Log

- 2026-12-08: started. yard-site2-main at `4f67d13f` (= origin). origin/yard-site2 at `f9d090ef`, holding
  origin/yard-trunk `f26eaf99`. Outside yard/, the trunk side adds only docs/yard (delve mechanic drafts, harness docs).
- Join: merged origin/yard-site2 as 7e76b8b8. Two conflicts, yard/harness/cmd/shelf-build.ts and its test: took the
  trunk side's. yard/ now equals origin/yard-site2's but for four-dollars' game.json, cover.webp, release.json (main
  side's, untouched by the trunk side). origin/yard-trunk f26eaf99 was already in: merging it again is a no-op.
  pnpm install: up to date. `pnpm game --workers 2` started (scratchpad pnpm-game.log).
- Art: this worktree's art-runs are LFS pointers. The primary worktree (big-fluffy) holds B-frozen-story3 smudged
  (549 files, none under 200 B); mounted read-only as the host's art-runs. At J, the pinned build ships 499 files;
  B-frozen-story3 lacks none and differs on none (test_pinned_art's functions at J).
- Fixture commits, never on a branch (commit-tree, a scratch index): F1 db0e1098 = J + Her Mark's pin at J;
  F2 3c5ec444 = F1 + the stub pinned at J (art null). The branch's pin stays 41eae9bc throughout.
- local-site.sh up F2 started (scratchpad up-F2.log), COMPOSE_BUILD_TIMEOUT=900.
- Site Python tests at J (server, build, check-shelf, deploy steps, pinned art, fetch): 44 passed.
- games-json.mjs forged (scratch entries): one save key, one storage prefix, a pin without storage falling back to the
  other's prefix: each refused. Nested prefixes (yard.a. and yard.a.x.; yard. ; "") are listed: they share no key,
  since every key is <prefix><one of save, settings, player, runs, run.<r-id>, outbox, tried> and no client enumerates
  keys by prefix (grep), so not a defect.
- DEFECT (read, then proved below): the service stores a run under any ID_PATTERN id (8-64 letters, digits, dashes);
  fetch-runs.sh's archive check takes only r-<6..62>.jsonl and refuses the whole archive otherwise. One forged chunk
  under "forged00" would stop every fetch. Fixed in fetch-runs.sh (names by ID_PATTERN; the total counts every
  .jsonl), regression test tests/test_fetch_runs.py (fails before: 1 failed, 3 passed; after: 4 passed).
- Not a defect by design: setup.profile's keys are each game's own (the shell's profile is {runs, seen}, the first
  game's {runsPlayed, coldOpensSeen}), so the allowlist stops at setup. To measure on the site.
- pnpm game --workers 2 --game four-dollars at J: ok in 2,137 s (fast 199 files / 3,590 tests; harness 138;
  play-server 26), most of it waiting for the machine's worker lock.
- local-site.sh up F2: build-yard built both (Her Mark content b1f83bd6e14a9046 at 7e76b8b8, variants loose and
  extra-loose; stub 1d26f8d31dd0692f); compose-up's build hung after both images were named, stopped at 900 s: "Nothing
  was replaced ... No site container is running" (true: none was). `local-site.sh start`: check OK, 2 games, Her Mark
  11 music beds and 548 pictures (big-fluffy's art-runs mounted read-only), stub no wiki.
- Visitor (docs/yard/site/site2-tools/visitor-off.ts, no hooks; visit4 in the scratchpad): door plate "2 GAMES ON THE
  SHELF · STUB" (fixture); the shelf rows; NEW RUN showed LOOSE, EXTRA LOOSE, REGULAR, HARD and the notice word for
  word; Settings' note word for word ending "Off: nothing is recorded or sent." Run A: 7 actions recorded and sent
  (head + 7 on the volume), OFF, 11 actions, ON, 11 more, then Hard (A abandoned): A's file still head + 7, no footer.
  B (Hard, recorded) 16 actions, then OFF on the title and run D: B gets no footer (abandoned while off: nothing sent);
  D (started off) has no file. C (on again) recorded from its start. The second NEW RUN had no notice. Keys: hd.door
  and yard.noir.* only; with the stub played too, yard.noir.* and yard.stub.* apart, both rows "Continue the run".
- Seen: the first click on the Menu (≡) on the reward screen after a fight opens nothing; the second opens Settings.
  3 of 3 (visits 3, 4, and PROBE_MENU=1). App.tsx's onPointerDownCapture eats a press while the store's timeline is
  busy with an "other" beat (interceptsInput), though body data-busy reads false. The first game's client; reported.
- Stub (play-shell.mjs): Regular 113 actions, lost; Hard 141 actions, lost; every POST 200.
- Service forgeries (forge.mjs service): extra key at top, build, setup, who, client: 400. Stored as sent (200): a
  key inside setup.profile, an object under build.tuning / client.speed, an object in profile.coldOpensSeen, an
  action's extra key, a footer's extra key. Lines after a footer: 409 (action past it, with a new footer counting it,
  past a second footer); a second footer 200 0 appended; a resent action 0 appended.
- FIX hosted.ts: every header key holds a plain value but the four objects and setup.profile; profile's values plain
  or lists of plain; action and footer keys from LINE_KEYS. Regression test in hosted.test.ts (fails before: r-deep-0001
  200; after: 27 of 27). 1,627 real lines (today's noir and stub runs, the site fixtures, the owner's) all pass.
  Left: setup.profile's keys and the footer's summary are each game's own, so their keys are taken as they come.
- Forged copies (forge.mjs copy of B): commit 41eae9bc (real, not served) stored; a longer copy (+3 forged actions)
  stored; a copy under id "forged00" stored. Old fetch-runs.sh: "the archive holds something other ...: runlogs/
  forged00.jsonl", nothing copied (the defect, live). Fixed fetch-runs.sh: 23 fetched.
- Reader (scratchpad runs1, report/): 12 read, 9 not replayed (7 deadbeef and 1 41eae9bc: "is not one the site
  served"; the longer copy: replay failed here, handed to the served 7e76b8b8's scratch copy, "refused it too (its
  report says why)", the why not shown), 1 with a hole (the footer counting 1000), B and forged00 counted once.
  noir: 9 runs (3 hard, 6 regular), all in play; stub 3 (2 regular, 1 hard). Run A is one "in play" run of 7 actions.
- DEFECT (reader, trunk code): the opening fight of every run is missing from the Fights table. Replay starts from
  newRun (no step), so the opening fight's `fight` mark is never made and its `fought` mark is dropped
  (fightsFromMarks: no open fight). Stub Regular: 2 fights, table shows 1 (Scaffold Pair); Hard: 3 fights, shows 2.
  noir: every run here played only its opening case: Fights "(none)", while "The biggest turns" (from the summary's
  cases) names those same cases. Not fixed here: the shell's fix needs the engine contract (marks for the start).
- Step 5 on the live local site (site2-tools/plant-docker.sh: the real docker with one planted hang, through
  compose-up.sh's DOCKER), the F2 site running: build hang -> "did not finish in 20 s ... Nothing was replaced. The old
  site is still up: its container (be7b0a5f25b8) was not replaced", site 200, same container. up hang -> "docker compose
  up did not finish ... The old site is still up", same container.
- DEFECT: every `compose ps` hanging (a daemon that does not answer): compose-up.sh printed nothing at all and never
  stopped (killed by an outer 90 s alarm, exit 142); its `site` and report calls had no limit. Fixed: ps and inspect
  under COMPOSE_PS_TIMEOUT (default 30 s); before the build, "ERROR: docker did not answer (compose ps) in N s. Nothing
  was built or replaced"; after it, "which site container runs is not known. Look with: ...". Regression tests in
  tests/test_deploy_steps.py (2 failed before, 12 of 12 after). Live, fixed: ps hang -> the ERROR after 10 s, site 200.
  up-after-stop (the plant stops the site's container, then hangs) -> "No site container is running: the site is down.
  Start it with: docker compose ... up -d --no-build"; that command (local-site.sh start) brought it back, check OK.
- Old path: a scratch copy of the built shelf (four-dollars renamed noir, formerly four-dollars, stub out) served by the
  production image (mounted from a folder under the home directory: Colima mounts only that): every old address 308 to
  /roguelike/noir/ with subpath and query; noir 200; POST runlog at the old path 503 (forward route, no service there).
  Browser: door "1 GAME ON THE SHELF · HER MARK", one row, Play opened /roguelike/noir/. Container and copy removed.
- A file with an action after its footer: counted apart ("the footer counts 113 actions and the log holds 114: a chunk
  was lost"); the wording is the trunk's to fix.
- attack.mjs basic through the site: 47 OK. origin/yard-trunk moved 2 commits (9f1f608b, 230e96c7) after the join;
  merges cleanly; not joined (not needed by the pin).
- local-site.sh down --volumes: containers, volumes, images, network, stage gone; no browser or planted sleep left.
- Site Python tests at 2e5ee7ad: 47 passed; play-server 27 passed.
- CHECK2.md written.
