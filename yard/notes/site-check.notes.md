# site-check notes (independent checker of yard-site)

Started 2026-12-08. Base head checked: 3ed872e2 (origin/yard-site).

## Progress
- [ ] read design + builder notes
- [ ] 1 visitor run (prod image, browser, Regular 2 fights + abandon, Hard start), read records
- [ ] 1b scratch second game listed with no code change
- [ ] 2 endpoint attacks
- [ ] 3 planted faults
- [ ] 4 deploy.sh diff read
- [ ] 5 join check, pnpm game, frontend tests, ci_quick, push
- [ ] CHECK.md written, committed, pushed

## Log
- origin/yard-trunk moved 8fe59168 -> 8e0fca85 (11 commits: delve T6 content/art, harness stage fix). Merge clean (merge-tree). Joined: 0aa291fa (GIT_LFS_SKIP_SMUDGE=1 so delve art stays pointers). Not pushed yet.
- pnpm game --workers 2 on 0aa291fa started (log: scratchpad/logs/game-joined.log); local-site.sh up HEAD started (scratchpad/logs/site-up.log).
- Read: deploy.sh/compose/Dockerfile/Makefile diff, build-yard.sh, games-json.mjs, check-shelf.py, roguelike.py, hosted.ts, handler.ts, protocol parseChunk, runs.ts, games.ts/Shelf/FrontDoor, client notice.
- Early reads (to verify): header lines stored verbatim incl. unknown keys (parseLine returns v as-is); maxRun counts UTF-16 length not bytes; deploy check-shelf runs AFTER compose up (failure leaves new site live); runlog service built as a 2nd image (build: context .).
- pnpm game --workers 2 on 0aa291fa: ok, 195 files / 3517 tests (721 s, mostly waiting on other runs' worker slots).
- local-site.sh up HEAD: build-yard ok, images built, then `compose up -d --build` hung >10 min after the image export with no container made (killed; `compose up -d --no-build` with local-site's env then started both at once). Once only; the builder's run did not hang.
- check-shelf on local site: 1 game, 11 beds, 0 pictures (empty art); with my main worktree's real art-runs mounted read-only: 430 pictures. Malformed 400; check run 1 then 0.
- Visitor (scratchpad/visit/visitor2.ts: no hooks, no ?record; mouse clicks on real controls; moves from e2e Player read off the page's own save): front door -> shelf -> Play -> notice shown -> Regular: 2 cases cracked (19 actions) -> title -> notice gone -> Hard (abandons Regular: footer 'abandoned' sent) -> 1 fight. Earlier DOM-only player runs: 1 regular lost, 1 regular abandoned after 1 case, 1 hard lost. 5 runs stored; headers: commit d15f1c0a, content 6e7f6337d7459390, seed, difficulty, cold open, profile, ids, startedAt, client {speed,input,width,height,dpr}. No address.
- fetch-runs --local: 5 new. yard runs: 5 read, 0 not replayed; tables by who/build/difficulty/act, where runs end, cards (offered/taken/pick/won taken/passed/expert), biggest turns, time, devices. GAP: no per-case table (entered/passed/lost, HP lost, turns) and nothing split by difficulty below the run counts.
