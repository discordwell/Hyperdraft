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
