# Site 2, main's side: notes

Worktree `yard-site2-main`, branch `yard-site2-main`. Brief: the second site unit (shelf under Her Mark, a second
game's mount, the art mount, deploy step 5, the words). Progress is appended below as it happens.

## Log

- 2026-12-08: started. Branch at `dad1fc1d`; `origin/yard-trunk` at `66d98eb3`, 97 commits ahead of the last join
  (`8e0fca85`). `origin/main` is one docs commit ahead (`e9a743e7`, a process record); not merged here.
- Join: merged origin/yard-trunk 66d98eb3 (97 commits) as 7c4601dd. No conflict under yard/. Four conflicts outside
  yard/, all from the trunk's 752fe1fa (old per-game art mount to B-frozen-story3): Makefile, compose, deploy.sh and
  tests/test_server_roguelike.py kept main's (the pin names the folder); the trunk's test came out (it read lines main
  no longer has), its regression to come back on the pin. pnpm install: up to date. The trunk side fast-forwarded
  yard-site2 to 7c4601dd, so both branches share the join.
- The join brought: Her Mark stage 1 (client words, skin title "Her Mark", art top-up 6 rows, wiki), the shell (X5,
  X5b: packages/shell, its recorder, clientOf in core, client:build via packages/shell/bin/build.ts), HB's art and
  runner fixes, delve's stage records. The manifest's title was still "Four Dollars" (the trunk never had hook/cover).
- 0084689e: manifest title Her Mark + story v3 line; cover recut from B-frozen-story3 (Flats plate changed);
  make_cover.py takes the game id and writes the manifest's cover; FrontDoor tests on Her Mark (+ plate test, + a
  shell game's v2 save continues); brand.md and Shelf.tsx mark the words as the maintainer's. Frontend test file: 12 ok.
- Known: the trunk lacks shelf:build, runlog:bundle, hosted.ts, runs.ts (yard-site never merged into the trunk). A pin
  must name a main-line commit (one that holds shelf:build). The shell's build writes no save-format.json: shelf-build
  must write it for a shell game (via packages/shell/node/load.ts loadShellClient).
- 41eae9bc: shelf-build builds any client by `pnpm client:build --game <id>`; for a shell client writes the wiki (if
  any) and save-format.json from the client's engine (loadShellClient), entry.game = id. build-yard.sh links the
  music cache into folder clients only (a module client made mkdir run through a file: regression test). Rename test:
  one data change, old path 308 with subpath. tests/test_build_yard.py 9 ok; shelf-build.test.ts 4 ok.
- Measured (sync-art with YARD_ART_OUT=final/B at the pinned build): 498 pictures shipped. B-frozen-story3 holds all
  498 byte for byte + manifest; B-frozen-acts lacks 78, differs on 37 + manifest.
- 03d24a8c: pin four-dollars at 41eae9bc, art B-frozen-story3; tests/test_pinned_art.py (pins found by data);
  deploy.sh step 4 stops (old site up) while a pinned folder is not whole (scripts/roguelike/check-art.sh;
  YARD_ART=optional overrides); Makefile seed sends its own script (host copy may be pre-33a45ce2, other argument).
- 7bc0cb2f tests for check-art. fa5e26be FIXTURE pin of the stub at 41eae9bc (to be removed).
- Step 5: scripts/deploy/compose-up.sh (build, then up --no-build, each limited by a perl alarm: macOS has no
  `timeout`; Go ignores SIGALRM so the limit sends TERM then KILL). Says old site up / new running / none. deploy.sh
  calls it over ssh. 5 fake-docker tests. local-site.sh to call the same script (edit after the running `up` ends:
  bash reads a running script as it goes).
- local-site.sh up HEAD (fa5e26be) started 19:4x in background: log in the scratchpad (local-site-up1.log).
- 19:47 local-site up (fixture head fa5e26be): both games built (four-dollars "Her Mark" content b1f83bd6e14a9046,
  stub 1d26f8d31dd0692f), games.json 2 games. `compose up -d --build` hung after both images' "exporting to image
  DONE": no container. SIGQUIT to the child `docker-buildx bake` (buildx 0.31.1): both targets' buildkit
  client.solve wait in the Solve RPC's RecvMsg (buildkit client solve.go:319) for 3+ min: the daemon never answered.
  Dump: scratchpad bake-goroutines.txt.
- Bisect (each under a perl time limit, this machine's Colima docker 28.4.0, BuildKit 0.24.0, containerd store):
  `compose build` both services: hangs. `compose build hyperdraft` alone: hangs (not two services). plain
  `docker build` of the stage: hangs (not compose or bake). Tiny FROM python + RUN, with or without the syntax line:
  returns. Big context `COPY . .` on python: returns. Tiny layer on the built 1.7 GB site image: returns. Dockerfile
  without `# syntax`: hangs. Without the final git RUN: hangs. Runtime stage alone (no node:20-slim frontend stage):
  returns in 5 s. Two lines `FROM node:20-slim` + `RUN echo`: hangs; after `docker pull node:20-slim`: still hangs.
  Every node:20-slim build extracts its 5 layers again, and dockerd logs "extraction snapshot removal failed ...
  calling snapshotter.Remove is forbidden". Cause, as far as this machine shows it: this daemon cannot finish a solve
  that uses node:20-slim (its layers are extracted anew each time and the extraction snapshots cannot be removed), so
  the Solve RPC never returns although the image is exported and named. Not compose, not the two services, not the
  context. Not fixable here without restarting or pruning the shared Colima daemon (other runs use it). The host's
  deploys of the same Dockerfile have finished (2026-12-06), so it is likely this daemon's; compose-up.sh's limits
  cover it either way.
- 188b716a: games-json.mjs lists `storage` and refuses one prefix twice (the trunk side's patch from its notes; a
  build without entry.storage reads its save key less the last name). Tests.
- Local site from the staged images (`local-site.sh start`, stage fa5e26be): check-shelf OK, 2 games. games.json:
  four-dollars "Her Mark" + story v3 line, commit 41eae9bc, art B-frozen-story3; stub "Stub", game "stub", save
  format {yard.stub.save, v 2, schema 12, content 1d26f8d31dd0692f}. Browser: door "2 GAMES ON THE SHELF · STUB";
  shelf No. 01 Her Mark with the new cover, No. 02 Stub on a plain plate. Defect: the stub's row linked "Rules wiki"
  to a 404 (no wiki). Fixed in 01adab34 (games.json `wiki`, the shelf links only a listed wiki, check-shelf fails a
  listed wiki not served), with tests.
- Stub played by docs/yard/site/site2-tools/play-shell.mjs (no hooks, mouse only): fight > reward > run > fight >
  reward > run > fight > ending, 183 actions, lost; 5 run log POSTs, all 200. On the volume: r-652d1b2e...jsonl, 185
  lines (head game stub, commit 41eae9bc, content 1d26f8d31dd0692f; 183 actions; footer lost). builds.jsonl names
  both games. fetch-runs.sh --local: 1 new. `pnpm sim:runlog` replays it through the stub's engine: 183 decisions,
  0 refused, lost. `pnpm yard runs` at this head lists it as not replayed (shell runs: the trunk side's reader).
- Art: YARD_SITE_ART_RUNS=<this worktree's art-runs> local-site.sh start: four-dollars status.json source art/B,
  548 pictures (the folder's 548 + manifest = 549 files); the pulled bg.district.flats.webp served byte for byte.
- 49f96245: the stub's fixture pin removed. ci_quick at 188b716a: 251 failed, 12137 passed; 250 fail the same at
  origin/main (card interceptor suites); test_ygo_ignition bk_modified_mirror passes alone 3 of 3 (flaky, as in CHECK.md).
- Final local up at 49f96245 with COMPOSE_BUILD_TIMEOUT=600, the old containers running: log local-site-up2.log.
- Final local up at 49f96245 (COMPOSE_BUILD_TIMEOUT=600, the fixture-head containers still running): build-yard built
  Her Mark alone; compose-up.sh's build hung after both images were exported and named, was stopped at 600 s, and
  said "Nothing was replaced. The old site is still up: its container (080e9f92e5ff) was not replaced." The old site
  still answered (2 games). `local-site.sh start`: new containers, check OK, 1 game; games.json Her Mark, 41eae9bc,
  B-frozen-story3, wiki true, storage yard.noir.. Browser: door "1 GAME ON THE SHELF · HER MARK"; the row as before;
  Play opened "Her Mark · 41eae9bc" (title HER MARK, Harrow, 1931); /roguelike/four-dollars 308 to the slash.
  `local-site.sh down --volumes`: containers, volumes, images, network and stages gone; probe images and the
  node:20-slim pulled for the bisect removed; no browser left.
- ci_quick at 2929d3d1+: 251 failed, 12138 passed; the same 250 fail at origin/main; test_ygo_ignition
  bk_modified_mirror passes alone. Frontend: 38 files, 261 tests; tsc and vite build ok. Site Python tests: 44 passed.
- Harness tests at this head: 120 of 121; runs.test.ts "the owner's three recorded runs" fails because the join's Her
  Mark content changed the owner's run's hash (not this unit's change; the trunk side's branch rewrote that test).
