# The site, checked

Independent check, 2026-12-08, of branch `yard-site` as built (head `3ed872e2`), against `docs/yard/site/DESIGN.md`.
The check joined `yard-trunk` again (`0aa291fa`, trunk at `8e0fca85`) and fixed what it found (`0a24d010` to
`2d091e70`). Notes: `yard/notes/site-check.notes.md`. The tools, to run again against `scripts/roguelike/local-site.sh
up`: `yard/notes/site-check-tools/`.

## For the maintainer

**Safe to merge into main and deploy: yes.** Nothing found stops it. Five things to know first:

1. The deploy publishes the pinned build `d15f1c0a`: the trunk's game as the owner last played it, untuned. Its
   new-run screen shows two tunings, LOOSE and EXTRA LOOSE, above Regular and Hard. The one-tuning run will replace
   that. Deploy now, or wait for that run and move the pin first. Moving the pin later needs no code change.
2. The three recording lines are still the proposals in `docs/design/brand.md`. Visitors will read them.
3. On this machine `docker compose up -d --build` hung twice after both images were built, with no container
   created. The deploy runs the same command at step 5. If it hangs there, the old site is still up and nothing
   has been replaced. Stop it and run `docker compose -f docker-compose.prod.yml -p hyperdraft up -d` on the host.
   A small two-service test build did not hang, and the builder's own run did not. The cause is unknown.
4. The rate limits assume Caddy is the first hop, so the rightmost `X-Forwarded-For` entry is the visitor. If a CDN
   ever sits in front, every visitor behind one edge address shares one bucket and the 50-new-runs-a-day cap.
5. The deploy's last check runs after the new site has replaced the old one. If the run log service is down or the
   disk is within 2 GiB of full, the deploy prints ERROR and exits 1 with the new site live. Browsers keep their
   chunks and send them when the service answers.

Commands, in order:

```sh
# On this machine, from a checkout of main (main is 2 commits ahead of yard-site's fork; the merge has no conflicts)
git fetch origin
git checkout main && git merge --ff-only origin/main
git merge --no-ff origin/yard-site
scripts/ci_quick.sh            # the same failures as main before the merge (section 6)
(cd yard && pnpm game)         # green
git push origin main
./deploy.sh                    # DEPLOY_REF defaults to origin/main; needs node 25, pnpm, ffmpeg and unzip here
# Later, the runs
scripts/roguelike/fetch-runs.sh
(cd yard && pnpm yard runs --from ~/.yard/hosted-runs/runlogs)
```

`make seed-yard-art` is not needed: the pin names `B-frozen-acts`, the folder the host serves today.

To go back, deploy the commit the host's `DEPLOYED_SHA` named before, with that commit's own `deploy.sh`. Today's
`deploy.sh` cannot build an older ref: its `build-yard.sh` needs the ref's `runlog:bundle` and stops before rsync.

```sh
git worktree add ../hd-back <previous-sha>
(cd ../hd-back && DEPLOY_REF=<previous-sha> ./deploy.sh)
# then on the host: stop the runlog container the old compose file no longer names (its volume and runs stay)
docker compose -f docker-compose.prod.yml -p hyperdraft up -d --remove-orphans
```

What the owner will see at the site's address. The front door's Roguelike plate reads "1 game on the shelf · Four
Dollars". At /roguelike, one row: No. 01, Regular · Hard, "Early access, still being tuned", Four Dollars, its hook,
Play and Rules wiki, "Plays in your browser · saves on this device · runs recorded without a name", and the window
line. Play opens the game. The first new-run screen in a browser says once that runs are recorded. Every run is
recorded on the host. The Buried Sun is not on the shelf: it has no client.

What is left:

- Move the pin to the tuned build when the one-tuning run lands and the owner says yes. Join `yard-trunk` again first.
- The owner's approval of the recording lines, then the dated comment.
- The Buried Sun needs a client before its pin. Its client needs its own storage keys, all of them. The site's build
  refuses two games with one save key, but the client also keeps `player`, `runs`, `outbox` and `settings` under
  `yard.noir.*`. A second game that changes only the save key passes the build and shares the rest.
- The reader and the store items under "Open" below.

## 1. As a visitor

The production image, built by `scripts/roguelike/local-site.sh up HEAD` (the ref staged as `deploy.sh` stages it,
`build-yard.sh`, `docker-compose.prod.yml`), on 127.0.0.1:8130. The pinned art (`B-frozen-acts`, real pictures) was
mounted read-only as the host mounts `art-runs`. The deploy check passed: 1 game, 11 music beds, 430 pictures, a
malformed chunk 400, the check run appended 1 and then 0.

A script played as a person (`site-check-tools/visitor.ts`): Chromium, no test hooks, no address switches, every move a
mouse click or a key press on the real controls. The moves came from the e2e player (sim's greedy bot), read off the
game's own save in the page's storage.

- The front door, the Roguelike plate, the shelf, Play. The new-run screen showed the recording line. Regular.
- Two cases played out: Somebody's Been in Her Room and Down in the Wine Cellar, both cracked, 19 actions.
- Back to the title. The recording line was gone. Hard started, which abandoned the Regular run. Its footer was sent
  ("abandoned"). The Hard run played its first fight out.
- Three more runs by a cruder mouse player: one Regular lost, one Regular abandoned after one case, one Hard lost.

Five runs landed on the volume. Each file starts with its header: commit `d15f1c0a`, content `6e7f6337d7459390`,
seed, difficulty, cold open, profile, the two random ids, start time, and the client (speed, mouse, 1440 by 900,
pixel ratio 1). Each action has its key and its times. No address, no user agent.

`fetch-runs.sh --local` copied 5 runs. `pnpm yard runs` read all 5 on this tree (same content) and none was refused.
Its tables: runs by who, build, difficulty and act; where runs end (case or screen, HP, day); cards offered and taken
with pick rate, win rate taken and passed, and the expert's pick rate on the same offers; the biggest turns; time a
run, a turn and a decision; devices. Every number carries its count, and below 10 runs it prints "fewer than 10 runs".

**Could a designer tune from it? Yes, for cards and run length; not yet for fights.** A designer tunes Regular and
Hard by the fights, and the report has no table per case: fights entered, passed, lost, HP lost, turns. The digest
holds those numbers (`site-runs.ts` keeps each case's result and HP lost). Nothing is split by difficulty below the
run counts either, so a Hard card's win rate pools with Regular's.

## 2. A second game

In a throwaway clone: one commit adds `yard/games/scratch-two` (the first game's manifest under another id and title)
and moves the client's storage keys from `yard.noir.*` to `yard.scratch.*`. A second commit pins it. No file outside
`yard/` changed. `local-site.sh up` built both: games.json lists Four Dollars at `d15f1c0a` and Scratch Two at its
pin. The deploy check passed for both. The shelf showed No. 01 and No. 02, and the front door "2 games on the shelf ·
Scratch Two". Play on the second showed its own recording line and saved under its own keys, and only its row then
read "Continue the run". Its wiki was served (`site-check-tools/two.mjs`).

A pin for a game with no client (The Buried Sun) stops the whole build at "delve has no client", before games.json.
In a deploy that is step 3b, before rsync: the old site stays and no game ships, the other one included.

## 3. The endpoint, attacked

Every request went through the site's Python server, as production reaches it behind Caddy
(`site-check-tools/attack.mjs` and `cap.mjs`).

| Attack | Answer | Stored |
|---|---|---|
| 1 MiB + 1 byte; 20 MiB; just over 1 MiB of two-byte characters | 413 | nothing |
| 27 kinds of junk that almost parse (BOM, ids of the wrong shape, `..` and NUL in the run id, format 2, a header naming another run, a bad difficulty, actions numbered 0 or 1.5, a footer without its summary) | 400 | nothing |
| A bot's or a model's header, a sim variant, setup with HP or relics, a player id that is an email or a path | 400 | nothing |
| A route path with `..%2f`, `%2e%2e`, capitals, or `_runlog` | 404 or 405 | nothing |
| A new run's first chunk without its header | 409 | nothing |
| Another build's commit and content hash | 200 | the run; the reader refuses it ("commit deadbeef cannot be found") |
| The same chunk again; an action number already held with another key | 200, 0 appended | the first copy |
| One run grown past 2 MiB | 413 | the run up to its cap |
| 1,000 new runs in 21.7 s from one address | 50 × 200, 950 × 429 | 50 runs |
| Then another address; then a forged left `X-Forwarded-For` entry before the first | 200; 429 | as designed |
| Disk cap set to use + 1 KiB | new runs until past the cap, then 507; a held run 200 | as designed |
| Free-space floor above the free space | every write 507; the deploy check exits 1 | nothing |

No address was stored and nothing was written outside the volume. `docker diff` of the run log container shows only
its mount point. Its log is one start line. The site's access log names only the compose network's gateway, never a
forwarded address or a user agent. `today.json` holds the date and two totals.

Two answers the design does not cover:

- **A header's extra keys are stored as sent.** A hand-made chunk whose header carried `email`, `ip` and `userAgent`
  was stored with them. No browser sends such keys. Anyone can still put text on the volume, up to the caps, and it
  travels with `fetch-runs.sh`. Keep fetched runs outside the repository, as the default folder does.
- **Lines after a run's footer are appended.** The reader then drops the footer and reads the run as still in play.
  Only the run's own browser knows its id.

## 4. Planted faults

Each fault was planted alone, its checks run, and the file put back (`site-check-tools/plant.mjs`). 17 plants: 11 were
caught as built, 6 were not. The 6 are fixed, each with a test that fails on the fault:

| Fault | As built | Now |
|---|---|---|
| The server serves and lists a game with no build | caught (the server fails to start) | caught |
| The site's build lists a game whose build wrote no page | **missed** | caught: `games-json.mjs` refuses it (`test_build_yard.py`) |
| `shelf:build` builds a game with no client | caught | caught |
| The per-source bucket lets an empty bucket through | caught | caught |
| Default new runs a source a day 5,000; default store 200 GiB | **missed** (every guard's test sets its own limit) | caught: the defaults are pinned to DESIGN 4.2 (`hosted.test.ts`) |
| Default free-space floor 0; a run's cap never refuses | caught | caught |
| Replay takes another content hash; or a footer whose state differs | caught | caught |
| The site's build does not compare save keys | caught | caught |
| A rate from fewer than `--least` runs is printed | caught | caught |
| A time from fewer than `--least` runs is printed | **missed** | caught (`runs.test.ts`, on the site-recorded fixtures) |
| A session takes chunks with RECORD RUNS off; the switch no longer reaches the recorder | caught | caught |
| The queue is flushed, or beaconed, with RECORD RUNS off | **missed** (no test held a queue while off) | caught (`runlog.test.ts`) |

One more defect, found reading `hosted.ts`: a run's cap added the chunk's length in characters to the file's size in
bytes, so three-byte characters grew a run past 2 MiB. It counts bytes now (`2d091e70`, with a test).

The server still lists a game in games.json whose folder holds no build. Dropping it from the list was tried and put
back (`1c814df1`): it hid the game from the deploy check. The build's page check makes the case unreachable.

## 5. `deploy.sh`, read as the person who runs it

- **Step 3b, the build.** `build-yard.sh` runs here, before anything reaches the host. Any game's failure (a missing
  pin commit, no client, a page not written, two games with one save key) exits non-zero, and `set -e` stops the
  deploy before rsync. The old site is untouched and no game ships.
- **Step 4, art.** `mkdir -p art-runs` on the host, then a count per pinned folder. A host `.env` that set the old
  `HYPERDRAFT_YARD_ART_PATH` is now ignored. The new mount is the whole `art-runs`, read-only.
- **Step 5, first deploy.** Compose builds two images from one context, `hyperdraft` and `runlog`, sharing their layers.
  It creates the volume `hyperdraft_hyperdraft-yard-runs`, empty and owned by root, and the service creates its
  folders (seen locally). `runlog` listens only inside the compose network. It runs as root, like the site.
- **Step 5, a nearly full disk.** A failed build stops compose before it recreates anything, so the old site stays
  (inferred: compose builds before it recreates). A build that fits but leaves under 2 GiB free starts the new site,
  then the last check fails on the run store (507) and the deploy exits 1.
- **Last check.** `check-shelf.py` runs in the container: every listed game served whole, a malformed chunk 400, a
  check run stored and read back, then its file deleted. The deleted check run still counts in the service's totals
  until it restarts: a few hundred bytes a deploy.
- **Going back.** See the commands above. The old compose file has no `runlog`, so its container stays up as an orphan
  until `--remove-orphans`. The old server answers 405 to `runlog`, and browsers then stop sending for that page and
  keep their queue.

## 6. The join and the tests

`origin/yard-trunk` had moved from `8fe59168` to `8e0fca85`: 11 commits of the second game's T6 and a harness stage
fix. The merge had no conflicts (`0aa291fa`, art left as LFS pointers). Main has 2 newer document commits; merging
this branch into main has no conflicts.

| Run | Result |
|---|---|
| `pnpm game --workers 2`, after the join | ok: 195 files, 3,517 tests (721 s, mostly waiting for other runs' worker slots) |
| `pnpm game --workers 2`, at this head | ok: 195 files, 3,517 tests; play-server 23 tests (2 new); harness 112 tests (1,133 s, mostly waiting for slots) |
| Client unit tests (`vitest --project client`, the graphics loop's, not in `pnpm game`) | `runlog.test.ts` 17 passed (1 new). The whole project: 558 passed, 6 failed, every one on `yard/loops/frames.jsonl` missing (ENOENT), a generated file this worktree never made. `pnpm game:frames` waited 25 minutes for a worker slot and was stopped |
| Frontend `vitest run` | 38 files, 259 tests passed |
| Frontend `npm run build` (tsc, vite) | ok |
| Site Python tests (server, build, check, fetch) | 27 passed |
| `scripts/ci_quick.sh` (full) | 251 failed, 12,121 passed, 24 skipped. 250 of the failing ids fail the same on main's tree (card interceptor suites). The 251st, `test_ygo_ignition.py::test_bk_modified_mirror_fires_ignitions`, passes alone here 3 times of 3 |

## Open

| Item | Weight | Where |
|---|---|---|
| The report has no table per case, and nothing split by difficulty below run counts | the gap between these numbers and tuning fights | `harness/run/site-runs.ts` |
| `yard runs` hands a run to a scratch build of any commit its header names that this repository holds. Forged headers naming many real commits make it copy and install each, up to 2,000 new runs a day. Hand runs only to the builds in the fetched `builds.jsonl` | medium | `harness/cmd/runs.ts` |
| One-run-once folds runs together before they replay. A longer forged copy of a real run displaces it, and if the copy fails its replay the real run is lost from the numbers. Fold among the runs that replayed | low | `harness/cmd/runs.ts` |
| A header's extra keys are stored as sent | low | `tools/play-server/hosted.ts` |
| Lines after a footer are appended | low | `tools/play-server/handler.ts` |
| A second game's storage keys beyond the save key are not checked | before The Buried Sun's pin | client split; `games-json.mjs` |
| RECORD RUNS off keeps recording the run in the browser, and switched back on later sends the part played while off. "Off: nothing is sent" is true while it is off. The owner may want to know before approving the words | words | client (`runlog.ts`), `brand.md` |
| `compose up -d --build` hang | watch step 5 | local Docker only so far |
