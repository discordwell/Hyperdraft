# The site, checked again (site2)

Independent check, 2026-12-08, of the second site unit: main's side (`yard-site2-main`) and the trunk's side
(`yard-site2`), joined here. The list was CHECK.md's "Open" table and "What is left". Last code commit `2e5ee7ad`. Notes:
`docs/yard/site/site2-check.notes.md`. Tools, to run again against `scripts/roguelike/local-site.sh`:
`docs/yard/site/site2-tools/` (`visitor-off.ts`, `forge.mjs`, `plant-docker.sh`, and main's side's `play-shell.mjs`).

## For the maintainer

**Safe to deploy: yes, once the pin moves to `7e76b8b8` and the art is seeded.** Nothing found stops it. Know these
first:

1. **The pin.** The branch still pins Her Mark at `41eae9bc`, which keeps recording a run after RECORD RUNS is switched
   off. Move it to `7e76b8b8296c47ab64e707c153814e3ce24b7353`, the joined head (step 2 below). That build is the one this
   check played in a browser. The pin's art, `art-runs/yard-noir/final/B-frozen-story3`, holds every picture that build
   ships (498 pictures and its manifest, none missing, none different).
2. **Her Mark is still untuned.** Its content at `7e76b8b8` is `b1f83bd6e14a9046`, the same as at `41eae9bc`. The
   new-run screen offers LOOSE and EXTRA LOOSE above REGULAR and HARD. The tuning run has not landed on the trunk.
3. **Saves from the live build do not carry over.** The live build has other content, so a visitor's run in progress
   is refused as "from another build". Their profile is kept. This has always happened when content changes.
4. **The art must be on the host first.** Step 4 of `deploy.sh` stops with the old site up while `B-frozen-story3` is
   not whole there. `make seed-yard-art` puts it there. It is safe to run again.
5. **Step 5 can hang on a Docker daemon.** On this machine every build that uses `node:20-slim` hangs after the images
   are named. Step 5 now stops at its time limit and says which site runs, and the old site stays up. It also stops
   when docker does not answer at all (fixed here). The host's builds finished on 2026-12-06.
6. **The reader's fight table misses each run's first fight.** The records are complete. Read them again once the
   trunk fixes the reader (see "What is left").

Commands, in order, from a checkout of main on this machine. You need node 25, pnpm, ffmpeg and unzip for the build.

```sh
# 1. The join (yard-site2-main holds the trunk side at f9d090ef and the trunk at f26eaf99; it merges into main cleanly)
git fetch origin
git checkout main && git merge --ff-only origin/main
git merge --no-ff origin/yard-site2-main
python3 -m pytest -q tests/test_server_roguelike.py tests/test_build_yard.py tests/test_check_shelf.py \
  tests/test_deploy_steps.py tests/test_pinned_art.py tests/test_fetch_runs.py        # 47 passed
(cd yard && pnpm install && pnpm game --workers 2)                                     # ok

# 2. The pin: Her Mark at the joined head
python3 -c 'import json,pathlib; p=pathlib.Path("yard/games/four-dollars/release.json"); d=json.loads(p.read_text()); d["commit"]="7e76b8b8296c47ab64e707c153814e3ce24b7353"; p.write_text(json.dumps(d, indent=1)+"\n")'
git commit -m "feat(site): Her Mark's pin at the joined head: RECORD RUNS off stops the record" yard/games/four-dollars/release.json
git push origin main

# 3. The art the pin names, onto the host (safe to run again)
make seed-yard-art YARD_ART_REF=origin/main

# 4. The deploy (DEPLOY_REF defaults to origin/main)
./deploy.sh

# 5. Later: the runs, then the numbers
scripts/roguelike/fetch-runs.sh
(cd yard && pnpm yard runs --from ~/.yard/hosted-runs/runlogs)
```

**Checks after the deploy.** `deploy.sh` ends with "=== Deploy successful! ===". Its shelf check should print: 1 game
(four-dollars), "its wiki; 11 music beds; 548 pictures", a malformed chunk answered 400, and a check run stored (1
appended, then 0). Then, in a browser at the site's address:

- The front door's Roguelike plate reads "1 GAME ON THE SHELF · HER MARK".
- `/roguelike` shows the row, and Play opens the title "HER MARK, Harrow, 1931".
- NEW RUN shows the notice once.
- `/roguelike/games.json` names commit `7e76b8b8`.

After the first runs, `fetch-runs.sh` copies a `builds.jsonl` that names `7e76b8b8`.

**If step 5 stops,** read its last lines:

- "The old site is still up": nothing was replaced. Deploy again when docker is well.
- "A new site container ... is running": the new site is up. Run the shelf check by hand.
- "No site container is running": run the command it prints.
- "docker did not answer ... nothing was built or replaced": the host's docker needs looking at.

**To go back,** deploy the commit that the host's `DEPLOYED_SHA` named before, with that commit's own `deploy.sh`.
This is the same as in CHECK.md:

```sh
git worktree add ../hd-back <previous-sha>
(cd ../hd-back && DEPLOY_REF=<previous-sha> ./deploy.sh)
```

The run store's volume and its runs stay. To go back on the game alone, set the pin back to its previous commit,
commit it, push, and run `./deploy.sh`. A commit before the site unit has no `runlog` service, so its compose file
leaves that container behind. Remove it with `docker compose -f docker-compose.prod.yml -p hyperdraft up -d
--remove-orphans`.

## 1. The join

Merge `7e76b8b8`: `origin/yard-site2` (`f9d090ef`, which holds `origin/yard-trunk` `f26eaf99`) into `yard-site2-main`.

- Two files conflicted: `yard/harness/cmd/shelf-build.ts` and its test. Both take the trunk side's version.
- Under `yard/`, the result now matches the trunk side's except Her Mark's `game.json`, `cover.webp` and
  `release.json`. Main's side changed those, and the trunk side did not touch them.
- Merging `origin/yard-trunk` again changed nothing.
- `pnpm install` was already up to date.
- `pnpm game --workers 2` passed in 2,137 s. Most of that time was spent waiting for the machine's worker lock. It ran
  199 test files with 3,590 tests, 138 harness tests and 26 play-server tests.
- A shell game with a wiki still gets its `wiki/index.html`: the trunk side's `shelf:build` refuses a build that does
  not have it.

## 2. As a visitor

The production image was built by `local-site.sh up` from a fixture commit. The fixture pinned Her Mark at
`7e76b8b8` and, for section 4, the shell's stub at the same commit. It was made with `git commit-tree` and was never on
a branch. The branch's pin stayed at `41eae9bc` throughout, so there was nothing to restore. `B-frozen-story3` was
mounted read-only as the host's `art-runs`. The site check passed: 2 games, Her Mark with 11 music beds and 548
pictures.

The visitor was Chromium with no test hooks (`visitor-off.ts`). Every move was a mouse click or a key press on the
real controls. The moves came from the e2e player.

- **The front door plate:** "2 GAMES ON THE SHELF · STUB". With the stub's fixture on the shelf, the plate names the
  newest game. Section 5 shows the plate as a visitor will see it.
- **The row:** "NO. 01 REGULAR · HARD EARLY ACCESS, STILL BEING TUNED Her Mark", the hook, PLAY, RULES WIKI, "PLAYS IN
  YOUR BROWSER · SAVES ON THIS DEVICE · RUNS RECORDED WITHOUT A NAME", and the window line.
- **NEW RUN:** LOOSE, EXTRA LOOSE, REGULAR, HARD, and below them "Runs are recorded without a name, to tune the game:
  the cards, the choices, the times. Turn it off in Settings." The next NEW RUN did not show the notice.
- **Settings, RECORD RUNS:** "Each run is recorded without a name, to tune the game: the cards, the choices, the times
  and the size of the window. A random id is kept in this browser. Off: nothing is recorded or sent."

What the visitor did, and what was then in the service's files:

| Run | What the visitor did | In the run store |
|---|---|---|
| A, Regular | A fight with recording on (7 actions). OFF. A fight while off (11 actions). ON. Another fight (11 actions). Then a new run, which abandoned A. | The header and actions 1 to 7. No footer. Nothing of the 22 actions taken after OFF. |
| B, Hard | A fight (16 actions). OFF on the title. Then a new run, which abandoned B. | The header and actions 1 to 16. No footer: the abandon came while off, so nothing was sent. |
| D, Regular | Started while off. A fight (11 actions). | No file. |
| C, Regular | ON on the title. A fight (7 actions). Then the tab closed. | The header and actions 1 to 7. |

**The Settings line is true of the code:** with recording off, nothing of a run is recorded or sent. The reader
counts A as one run "in play" with 7 actions. It is not a whole run: it has no result, and only the part played before
OFF feeds the time, device and biggest-turn tables. The reader cannot tell A from a run whose player closed the tab.

**Storage:** the page kept `hd.door` (the site's own key) and `yard.noir.*` only. With the stub also played in the same
browser, the keys were `yard.noir.*` and `yard.stub.*`, kept apart. Both rows then read "Continue the run", and Her
Mark's title offered CONTINUE on its own run.

**Seen, not fixed (the first game's client):** on the reward screen after a fight, the first click on the Menu (≡)
does nothing, and the second opens Settings. This happened 3 times out of 3. `App.tsx` takes a press as a skip while
the store's timeline is busy with an "other" beat, although the page's `data-busy` reads false. To show it again, run
`visitor-off.ts` with `PROBE_MENU=1`.

## 3. Forgeries

Each forgery went through the site's Python route, as production reaches it (`forge.mjs`). The fetched runs were then
read with `pnpm yard runs` and `builds.jsonl` beside them.

| Forgery | Answer | After this check |
|---|---|---|
| A header naming a real commit (`41eae9bc`) not in `builds.jsonl` | stored (200) | The reader refuses it: "its build, 41eae9bc, is not one the site served". No scratch build is made for it. |
| A longer copy of a real run (B plus 3 actions no game offers), under a new id | stored | Its replay fails. The reader hands it to the served build `7e76b8b8`, which refuses it too. B is still counted. |
| An exact copy of B under the id `forged00` | stored | The reader replays it and counts B and the copy once. |
| A header with an extra key at the top, or in `build`, `setup`, `who` or `client` | 400 | 400 |
| An object where the header has a plain value (`build.tuning`, `client.speed`, `startedAt`), or an object in `setup.profile` | **stored** | 400 (fixed) |
| An action or a footer with an extra key | **stored** | 400 (fixed) |
| A key inside `setup.profile` or the footer's `summary` | stored | stored: each game sets the keys of those two objects (left, below) |
| An action after a footer; with a new footer that counts it; past a second footer | 409 | 409 |
| A second footer; an action sent again with another key | 200, 0 appended | the same |
| A file with an action after its footer (a fetched file edited by hand) | | Counted apart, under "With a hole" |
| A header and a footer that counts 1,000, then 3 actions | stored | Counted apart, under "With a hole" |
| Two games with one save key, or one storage prefix, or one prefix that a build without `storage` falls back to | the build is refused | the same |
| A run under any id the service takes that does not start with `r-` (`forged00`) | stored | **`fetch-runs.sh` refused the whole archive, so no run could be fetched.** Now it fetches every run (fixed). |

The first check's 47 attack cases (`yard/notes/site-check-tools/attack.mjs basic`) all still pass through the site.

## 4. A second game

The stub was pinned at `7e76b8b8` beside Her Mark (fixture, above).

- `games.json` listed the stub with save key `yard.stub.save`, storage `yard.stub.`, envelope version 2, schema 13 and
  content `1d26f8d31dd0692f`.
- The site check passed for both games.
- The shelf showed No. 02, Stub, on a plain plate with no wiki link.
- The new-run page showed the notice.

The stub was played from the shelf to its ending twice (`play-shell.mjs`). Regular was lost after 113 actions, Hard
after 141. Every chunk answered 200.

The reader counted "stub: 3 runs (2 regular, 1 hard)". It splits every table by difficulty, and it has a Fights table
with fights met, won, deaths, health lost, turns and the cards played most. **Each run's first fight is missing from
that table.** The Regular run had 2 fights and the table shows 1 (Scaffold Pair). The Hard run had 3 and the table
shows 2. For Her Mark, every run here played only its opening case, so the table reads "(none)". "The biggest turns"
names those same cases, because it reads them from the run's summary.

The cause: a replay starts from `newRun`, and no step comes before the first action. So the opening fight's `fight`
mark is never made, and `fightsFromMarks` drops its `fought` mark because no fight is open. The pin was never on a
branch, so there was nothing to unpin.

## 5. Deploy step 5 and the old path

**Planted hangs.** The site from section 2 was running. `scripts/deploy/compose-up.sh`, the script `deploy.sh` runs at
step 5, was run in the stage with deploy.sh's settings. Its docker was the real one with one planted hang
(`plant-docker.sh`):

| Planted | Last lines | The site |
|---|---|---|
| `compose build` never returns | "did not finish in 20 s ... Nothing was replaced. The old site is still up: its container (be7b0a5f25b8) was not replaced." | 200, the same container |
| `compose up` never returns | "docker compose up did not finish in 20 s ... The old site is still up" | 200, the same container |
| `compose up` stops the site's container, then never returns | "No site container is running: the site is down. Start it with: docker compose ... up -d --no-build" | down. The printed command brought it back, and the site check passed. |
| every `compose ps` never returns | **as built: printed nothing and never stopped** (killed by an outer 90 s alarm). Fixed: "ERROR: docker did not answer (compose ps) in 10 s. Nothing was built or replaced: the site runs as it did before this step." | 200 |

The natural hang behaved as planted. On the first `up`, the real build hung after both images were named. It was
stopped at 900 s with "Nothing was replaced ... No site container is running", which was true: no site had started
yet.

`deploy.sh` itself was not run, because it reaches the production host. Its step 5 runs this same script over ssh,
prints its lines, and stops under `set -e`.

**The old path.** A scratch copy of the built shelf had the id changed: `four-dollars` became `noir`, with
`formerly: ["four-dollars"]`, and the stub was taken out. The production image served it with that copy mounted.

- Every old address answered 308 to the new one with its subpath and query kept: `/roguelike/four-dollars`, the wiki
  with `?q=1`, `save-format.json`, `art/B/status.json`.
- The new page answered 200.
- A POST to the old path's `runlog` reached the forward route. It answered 503 because no run log service ran there.
- In a browser, the front door read "1 GAME ON THE SHELF · HER MARK", the shelf had one row, and Play opened
  `/roguelike/noir/`.

## 6. Defects found

| Defect | Fixed | Regression test |
|---|---|---|
| One forged chunk under a run id the service takes but that does not start with `r-` made `fetch-runs.sh` refuse every archive | `356acbe5` | `tests/test_fetch_runs.py`: fails before, passes after |
| The header allowlist stopped at its first objects. An object under a plain key, an object in the profile, and an action's or a footer's extra key were stored | `d31a9304` (`yard/tools/play-server/hosted.ts`) | `hosted.test.ts`: fails before, 27 of 27 after; 1,627 real lines (today's runs, the site fixtures, the owner's runs) all pass |
| Step 5 asked docker which container runs with no time limit, and hung silently when the daemon did not answer | `2e5ee7ad` | `tests/test_deploy_steps.py`: 2 fail before, 12 of 12 after |
| The reader drops each run's first fight | not here: the trunk's reader and its engine contract | with its fix |

## 7. Tests at this head

| Run | Result |
|---|---|
| `pnpm game --workers 2` at the join (`7e76b8b8`) | ok, 2,137 s |
| play-server tests and `tsc tools/play-server`, after the service fix | 27 passed; clean |
| Site Python tests (server, build, check, deploy steps, pinned art, fetch) | 47 passed |
| `scripts/ci_quick.sh` | Not run again. After main's side's run (251 failed, the same 250 as on `origin/main` plus one flaky test), this check changed only `yard/`, `docs/`, `scripts/deploy/compose-up.sh`, `scripts/roguelike/fetch-runs.sh` and two site tests, all covered above |
| Frontend | Not run again: unchanged since main's side's run (38 files, 261 tests) |

Everything was closed afterwards. `local-site.sh down --volumes` removed the containers, volumes, images, network and
stage. The scratch container is gone, and no browser or planted process is left.

## What is left

- **The reader's opening fight** (trunk). Replay could pass the start's marks: an engine hook for the state `newRun`
  makes. For the first game, the first step's observation already names its case. Until this is fixed, the Fights table
  undercounts the fight that every run meets.
- **The reader's wording** (trunk, small). A run refused by its own build reads "refused it too (its report says why)",
  but the why is not carried over. A run with a line after its footer is called "a chunk was lost".
- **The trunk must take main's fix under `yard/`** (`d31a9304`, `hosted.ts` and its test). Merge `origin/yard-site2-main`
  into the trunk, or take that commit. Otherwise the next join brings it back, but the trunk's own service runs without
  it.
- **Keys that are each game's own:** `setup.profile` and the footer's `summary`. They are stored as sent. Text can also
  ride in any string value, for example a look. Keep fetched runs outside the repository, as the default folder does.
- **Runs left in play:** a run abandoned while recording is off, or one whose tab was closed, stays "in play" in the
  reader for good. The reader cannot tell the two apart.
- **The Menu's first click on the reward screen** (the first game's client).
- **`origin/yard-trunk` moved** two commits after this join (`9f1f608b`, `230e96c7`: `pnpm game`'s budget, and the
  sim's search keys). It merges cleanly. It is not in this deploy, and the pin does not need it.
- **The Buried Sun:** its client must fill `Engine.marks`. It also gets the opening-fight fix.
- **The recording words** wait for the owner's answer. They are dated 2026-12-08 in
  `yard/packages/protocol/src/runlog/words.ts`, `frontend/src/pages/Shelf.tsx` and `docs/design/brand.md`.
