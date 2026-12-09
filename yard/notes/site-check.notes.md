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
- Attacks (scratchpad/attack/attack.mjs, through the site's Python server): 41 of 41 as designed: 413 (1 MiB+1, 20 MiB, multibyte), 27 junk cases 400, bot/model/variant/hp/relics headers 400, playerId email/path 400, odd route paths 404/405, headerless first chunk 409, same chunk again 0 appended, held action number with another key kept first, run file past 2 MiB 413. Flood: 1000 new runs from one source in 21.7 s -> 50 stored, 950 x 429; another source then 200; a forged left XFF entry still 429. Disk cap at use+1 KiB: new runs taken until past it, then 507; a held run 200. Free floor above free space: every write 507, and check-shelf exits 1 (deploy would fail after the site is replaced).
- Stored as sent: a header with extra keys (email, ip, userAgent) is stored verbatim (parseLine returns the object). A chunk after a run's footer is appended (the reader then drops the footer: run reads as in play). Neither is in DESIGN 4.2.
- Logs: runlog logs one start line. Site access log has the compose gateway address only (no forwarded address, no UA). docker diff: runlog wrote nothing outside /app/runs. today.json: no source.
- Reader on the attacked store (66 runs): 4 read, 3 not replayed, 59 "held twice and counted once": the partOf dedupe runs BEFORE replay, so forged runs with the same `start` are folded into one, and a longer forged copy of a real run displaces the real one (here my copy of r-c998a2f6 with junk appended was kept, the real one dropped as "same"). A run whose header names any commit the repo holds is handed to a scratch build of that commit (git archive before the `needs` check): forged headers naming many real commits make `yard runs` build each one.
- Second game (scratch clone, scratchpad/two): commit 79df2a53 = games/scratch-two (copy of four-dollars' manifest) + client keys yard.noir.* -> yard.scratch.*; commit 10b30e7b pins it. No file outside yard/ changed. local-site up: games.json 2 games; check-shelf OK for both; shelf shows No. 01 Four Dollars, No. 02 Scratch Two; front door "2 games on the shelf · Scratch Two"; Play on the second: notice shown, its own keys, "Continue the run" on its row only. compose up --build hung again after the export (2 of 2 here; a toy two-service build did not hang).
- Failed pin: delve (no client) pinned -> build-yard exits 1 at "delve has no client", no games.json: deploy stops at [3b/6] before rsync; no game ships.
- Plants (scratchpad/plants/plant.mjs, 17): 11 caught, 6 missed: games-json listing a pin with no page, default sourceRunsPerDay, default maxBytes, a time from < --least runs, flush with switch off, beacon with switch off. Fixed: games-json refuses a game with no page (+test); LIMITS pinned to DESIGN 4.2 (+empty-env test); site-runs times (+assertion on the site fixtures); runlog off-switch over a queue (+test). Re-planted: all 5 caught. Tried also listing only served games in roguelike.py: it hid the game from check-shelf (test_check_shelf failed) -> restored (1c814df1).
- Also fixed: hosted.ts run cap counted chars not bytes (2d091e70, +test that fails on the old line).
- Frontend: vitest 38 files / 259 tests ok; npm run build (tsc + vite) ok.
- ci_quick (full) at 2d091e70: 251 failed / 12,121 passed / 24 skipped (222 s). The 251 ids run on an archive of origin/main's src+tests+data: 250 fail there too; the 251st (test_ygo_ignition bk_modified_mirror) passes alone here 3/3.
- Tools copied into yard/notes/site-check-tools/ (relative paths): visitor.ts, two.mjs, attack.mjs, cap.mjs, plant.mjs.
- CHECK.md written (docs/yard/site/CHECK.md). Remaining: pnpm game at head, re-plant the games-json plant, push.
- pnpm game --workers 2 at 3f369705: ok (195 files / 3517; play-server 23; harness 112), 1,133 s.
- Re-plant "games-json lists a pin whose build wrote no entry": still MISSED (no test makes a build without entry.json; the toy always writes it). The fault class the fix targets is caught: removing the new index.html check fails test_refuses_a_pinned_game_whose_build_wrote_no_page.
- Client unit tests (`vitest --project client`, not part of pnpm game): 6 failed / 558 passed; all 6 read yard/loops/frames.jsonl, a generated file this worktree did not have (ENOENT). Generating it with `pnpm game:frames --workers 2`, then rerunning.
- `pnpm game:frames --workers 2` waited ~25 min for slots (8 of 8 held by other runs) and was stopped; the 6 client failures stay as environmental (frames.jsonl missing). Re-plant of the new page check: removing it fails test_refuses_a_pinned_game_whose_build_wrote_no_page.
- Closed: no container, volume, image, browser or server of mine left; scratch clone, main-base archive and delve-out removed.
- Done: CHECK.md committed and pushed.
