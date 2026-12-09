# site unit notes (join + study + design)

Goal: join yard-trunk into yard-site; study the site as it is; write docs/yard/site/DESIGN.md (shelf from build data, hosted stat capture, reader, fetch, test plan); commit + push yard-site.

## Progress
- 2026-12-08: started. No prior notes. Branch yard-site at 9f576815, clean.
- join: merge-base 77457bd1; trunk 8fe59168 (436 ahead); ours 24 ahead. Both-touched: docs/yard/noir/style/packet-B.md + 7 files in yard/tools/art (main: art top-ups 4-6; trunk: unit M2 'art from a game's tables').
- join resolution: art code (yard/tools/art, yard/games/four-dollars/art) = trunk wholesale; main's yard/tools/art/skins.ts removed (identical copy at games/four-dollars/art/skins.ts on trunk). Lost from main: art top-up 6 rows (80fd9d9e) - to port. Protected docs paths: no conflict; merge keeps main's edits + trunk's in files main didn't touch. pnpm install ok. Next: pnpm game --workers 2.
- merge committed 2c4af0d3 (parents 9f576815, 8fe59168). pnpm game --workers 2 ok in 245 s (machine loaded: 8/8 worker slots held by other runs while fast tests waited).
- Repeat join later: `git fetch origin yard-trunk` then `git merge origin/yard-trunk` (on yard-site). Conflicts in art code: `git checkout origin/yard-trunk -- <path>`.

## Study findings (site today)
- deploy.sh: DEPLOY_REF default origin/main; git archive to STAGE; build-yard.sh <ref> STAGE/roguelike; rsync --delete to host dir (excludes storage/, logs/, art-runs/...); compose up --build; post-deploy check reads hrefs from frontend/src/roguelike/shelf.ts.
- build-yard.sh: git archive REF (yard docs/yard scripts/roguelike) into mktemp; pnpm install; wiki:build; client:build; copies dist -> OUT/four-dollars. Names one game. No VITE_YARD_COMMIT -> buildCommit() runs git in a non-repo -> commit null in every hosted run header.
- Image: python:3.12-slim + Node 20 (NodeSource, for claude CLI; Node 20 cannot run .ts). Volumes: hyperdraft-claude-home, hyperdraft-storage (/app/storage), art binds ro incl. yard art over roguelike/four-dollars/art/B.
- roguelike.py: mounts each roguelike/<dir> with index.html at /roguelike/<id>/ (StaticFiles); art status.json computed from disk; POST /roguelike/<id>/runlog -> StaticFiles 405 -> client sets noEndpoint, keeps chunks queued (outbox cap 400k chars, oldest dropped).
- Shelf.tsx reads hand-written SHELF list in frontend/src/roguelike/shelf.ts; visit.ts reads <href>save-format.json for continue.
- Client: keys yard.noir.{save,settings,player,runs,run.<id>,outbox} (origin-wide localStorage, not path-scoped). RECORD RUNS switch in Settings with RECORD_NOTE; no once-told notice. Default record: true.
- Recorder: header(game=content name, build{commit,contentHash,schema,tuning}, setup, runId r-uuid, playerId p-uuid, client{speed,input,width,height,dpr}); chunk sent at encounterEnded/day/runEnded/abandon/pagehide(beacon). Retry on 0/5xx/408/429; drop on other; stop page on 404/405/501.
- handler.ts: MAX_BODY 1 MiB; parseChunk; per-run serialized append of unseen lineIds to <dir>/<runId>.jsonl; torn-line repair. No caps on runs/day/disk, no rate limit, no playerId pattern check, no who check.
- Harness DESIGN 2.4 plans games/<id>/release.json (release pin) read by the shelf build; F7 moves it. None exist yet.
- Manifests: four-dollars has client; delve has hook, no client; anchor/probe neither. parseManifest refuses unknown keys.
- PROTOTYPE (endpoint fork): handler.ts + 4-line http entry bundled by the workspace's rolldown 1.3.4 (--platform node --transform.target node20) = 8.4 kB, imports only node:fs/promises, node:http, node:path. Ran in node:20-alpine (v20.20.2): chunk0 200 appended 40, chunk1 200 appended 100, chunk1 resent appended 0, junk 400, GET 405, file 140 lines. Container and image removed.
- Verified: POST /roguelike/four-dollars/runlog -> 405 (TestClient on mount_roguelikes). buildCommit in a git-archive copy -> null ("not a git repository").
- Story v3 BUILD S3 plans hand edits of shelf.ts/build-yard.sh/Dockerfile/compose/roguelike.py/deploy.sh/Makefile for the rename and says no redirect needed ("path has not shipped") - wrong, it shipped 2026-12-06. N2: save keys untouched (yard.noir.*).
- sim already has digest/corpus (runlog-report.ts: RunDigest, corpusOf: picks offered/taken/win rates, ends, builds, time, agreement). on-build.ts hardcodes owner-runs -> generalize to a named command.
- Decisions: release pins (harness DESIGN 2.4) drive build-yard; per-game `shelf:build` in pinned workspace; games.json written by build; node service in app image (bundled handler) behind a Python forward route; refuse new runs at disk cap (no prune); reader = `pnpm yard runs` over digests made on the writing build; replay-verified numbers only.
- Next: write docs/yard/site/DESIGN.md, commit, push.
- DESIGN.md written (docs/yard/site/DESIGN.md, ~3,900 words with tables). Committed + pushed with these notes.

## Build (S1-S5)
- 2026-12-08: build started. origin/yard-trunk still 8fe59168 (no re-join needed). main at c5e570a0 (docs only).
- cf59e448: manifest formerly/cover; shelf-build cmd (pnpm shelf:build); hosted.ts + tests (every 4.2 row); bundle.ts (rolldown via client's vite; 17 kB, node: imports only).
- 33a45ce2: build-yard over pins + games-json.mjs (python test on a scratch repo); roguelike.py list/formerly/art root/forward route (+tests); Shelf/FrontDoor fetch list; compose runlog service + volume hyperdraft-yard-runs + art-runs ro mount (host var HYPERDRAFT_YARD_ART_RUNS_PATH); Makefile seeds pins' art (pinned-art.sh); deploy.sh check via check-shelf.py (+test). frontend/node_modules is a symlink to ~/Projects/HYPERDRAFT/frontend/node_modules (same lock), excluded locally.
- Next: client ?hooks&record, one-time notice, RECORD_NOTE; brand.md words; pin; reader; fetch; local-site.sh; proof.
- 974feade: client notice (NewRun, Store.recordNotice, RunLogBox.started), RECORD_NOTE + wiki RECORDING words, ?hooks&record; brand.md proposed words.
- reader: harness/cmd/runs.ts + run/site-runs.ts; on-build.ts runOnBuild(o, reader) (readOnBuild = owner-runs reader). Expert asked only at card offers (compareRun on every action took >10 min on the owner's 1,094-action run; now 1.7 s). Owner fixture: 1 read here (r-5dd89281, hard, extra-loose, won), 2 on 096dab53 refused "older than the site's run reader" (real readOnBuild). Third owner run copied from the main checkout (untracked there) into yard/playtests/runlogs.
- d15f1c0a fetch-runs.sh (+test) and local-site.sh; 1c2d255e first pin four-dollars -> d15f1c0a (art B-frozen-acts, note "Early access, still being tuned").
- PROOF (2026-12-08, Docker image built, not the no-Docker path): local-site.sh up HEAD -> image built, check-shelf: 1 game, 11 beds, 0 pictures (empty art), malformed 400, check run 1 then 0 appended. Playwright site.spec (Chromium, ?hooks&record): shelf lists four-dollars; notice shown on a new browser; first fight -> chunk 200 with header; second run abandons first -> footer 200; RECORD RUNS off in Settings -> nothing sent. Volume: 8 runs, headers commit d15f1c0a + content 6e7f6337d7459390 (D1 fixed); builds.jsonl one line; today.json no source; runlog logs only its start line. restart runlog + up --build --force-recreate: sha256 of 8 files unchanged. fetch-runs --local: 8 new, then 8 unchanged. yard runs: 8 read, 0 not replayed. runOnBuild(d15f1c0a, digestsReader): 8 read in 0.9 s. local-site down --volumes: no container, volume or image left.
- Only 404 in the browser: art/B/manifest.json with no art seeded (same as before the move; production's folder has manifest.json).
- Tests: pnpm game --workers 2 ok (344 s; fast tests waited for slots other runs held). ci_quick (full, server changed): 251 failed / 12,120 passed; 250 of the failing ids fail the same at the base 47205a27 (card interceptor suites); the 251st (test_ygo_ignition bk_modified_mirror) is flaky, passes 2 of 3 alone. Frontend: tsc + vite build ok, src/pages 56 tests ok.
- Defect found and fixed: test_check_shelf ran uvicorn with its default loop, which set uvloop's policy process-wide; 155 later Python tests then failed ("There is no current event loop"). Fixed with loop="asyncio".
- Slip, repaired: a chained command ran `git sparse-checkout set src tests data` in this worktree (its cd had not happened). Restored as non-cone '/*' '!/assets/card_art/' '!/frontend/public/scp-art/' with LFS smudge skipped; status clean, nothing was uncommitted.
