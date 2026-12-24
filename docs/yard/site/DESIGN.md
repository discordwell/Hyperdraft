# The site: every YARD game on the shelf, every run read back

Design, 2026-12-08. Branch `yard-site`. Notes: `yard/notes/site.notes.md`.

The owner, 2026-12-08 (BRIEF 5.19): "I like the regular and hard selections so just tune it a bit and get stat
capture ready. If other people play it on the site, I want to have it hosted and I want to have Minecraft hosted so
that you can select either one and then we'll make some more games."

This design gives him four things:

- The shelf lists every YARD game that has a release build, and a visitor picks one. A new game appears when its
  build exists, with no change to the site's code and no list written by hand.
- Every run played on the site is recorded without a name, on a volume that outlives deploys.
- `pnpm yard runs` reads the records back as the numbers a designer tunes from, each run on the build that wrote it.
- One command copies the records from the host.

Nothing here names a game. Four Dollars (`four-dollars`, soon `noir`) and The Buried Sun (`delve`) are examples only.

## 1. The join

Merge `2c4af0d3` joins `yard-trunk` at `8fe59168` (436 commits) into `yard-site`, which was cut from main's line.

| Path | Side | Why |
|---|---|---|
| The six conflicts: `yard/games/four-dollars/art/rows.ts`, `yard/tools/art/{catalog.test,finals,jobs,people,scenes}.ts` | trunk | Main's art top-ups 4 to 6 edited files the trunk's unit M2 split into a tool that names no game and the first game's tables. M2 holds the tables as of top-up 5. |
| The rest of `yard/tools/art` and `yard/games/four-dollars/art` | trunk | Top-up 6's edits merged cleanly into four moved files but its rows did not, and half a top-up is worse than none. Main's `yard/tools/art/skins.ts` is gone: the trunk has the same bytes in the game's folder. |
| `docs/yard/BRIEF.md`, `docs/yard/noir`, `docs/yard/delve/research`, `docs/yard/harness/process`, `yard/playtests/runlogs`, `art-runs` | both | No conflict. Every edit main made is kept. The trunk's edits land only in files main left alone since the fork. |

Not carried: art top-up 6's rows for the third story (`80fd9d9e`: the stove, the desk's carbon, the witness column,
the gray glove, The Float, the retired `four_dollars` row). The pictures are in `art-runs`. The rows go to the third
story's run (section 9).

`pnpm game --workers 2` passes: 195 test files, 3,516 tests, in 245 s. That is over the 90 s budget because other runs
held all 8 worker slots while the fast tests waited.

To repeat the join, on `yard-site`:

```sh
git fetch origin yard-trunk
git merge origin/yard-trunk
```

On a conflict, code under `yard/` takes the trunk's side (`git checkout origin/yard-trunk -- <path>`). Runs, art runs,
notes and the documents above keep main's. Then `pnpm game`.

## 2. The site today

- **Build.** `deploy.sh` stages `DEPLOY_REF` (default `origin/main`) with `git archive` and runs
  `scripts/roguelike/build-yard.sh <ref> <stage>/roguelike`. That script archives `yard`, `docs/yard` and
  `scripts/roguelike` at the same ref into a temporary folder, runs `pnpm install`, `wiki:build` and `client:build`,
  and copies `packages/client/dist` to `roguelike/four-dollars`. It names one game. It runs on the deploying machine
  because the host's disk had no room for a Node 25 stage.
- **Image.** `python:3.12-slim` with Node 20, which is there for the `claude` CLI. It holds the server, the frontend
  and `roguelike/<id>/`. `.dockerignore` drops `yard/`, `docs/yard` and `art-runs`. Compose bind-mounts the host's
  frozen finals folder over `roguelike/four-dollars/art/B`, read-only.
- **Serving.** `src/server/roguelike.py` mounts every `roguelike/<dir>` holding an `index.html` at `/roguelike/<dir>/`
  and writes `art/<style>/status.json` from the images on disk. Pages and JSON revalidate; hashed assets keep a year.
- **Shelf.** `Shelf.tsx` and the front door's plate read `SHELF`, written by hand in `frontend/src/roguelike/shelf.ts`.
  `visit.ts` reads each game's `save-format.json` to offer "Continue the run". `deploy.sh`'s last check finds the
  games by grepping `shelf.ts`.
- **What the client sends.** `RunRecorder` writes a header, one line per committed action and a footer. A line leaves
  only once no undo can take it back. `Session` takes a chunk at an encounter's end, a new day, the run's end, an
  abandon, and when the page is hidden (by beacon). Chunks count from 0 per run, and chunk 0 holds the header. Ids are
  `r-<uuid>` a run and `p-<uuid>` a browser (`yard.noir.player`). `RunLogBox` queues chunks in `localStorage`, up to
  400,000 characters with the oldest dropped, and posts them in order to `runlog` beside the page. On 2xx, 400 or 413
  it drops the chunk; on no answer, 408, 429 or 5xx it keeps it for the next flush (page load, `online`, the next
  chunk); on 404, 405 or 501 it stops sending for the page and keeps the queue. RECORD RUNS in Settings is on by
  default; off, nothing is sent.
- **`handler.ts`.** The handler the play server and the dev server mount, and the one BRIEF 5.13 meant a hosted site
  to mount. It refuses a body over 1 MiB (413) and anything `parseChunk` refuses (400). It appends each line the run's
  file lacks to `<dir>/<runId>.jsonl`, one run at a time, and mends a torn last line, so a resend changes nothing. It
  caps nothing else, and it does not check `who`, the player id's shape, or a first chunk without its header.
- **Where a run could live.** Compose's named volumes survive `up --build`. A folder under the deploy folder does not,
  because `deploy.sh` runs `rsync --delete` over it. A new named volume is the place.

Defects found. Each gets a regression test in the unit that fixes it (section 8).

- **D1.** Every hosted run names its commit as `null`. `vite.config.ts` asks git for the commit, and the `git archive`
  copy has no `.git` (measured: "not a git repository"). Without a commit no reader finds the build that wrote a run.
- **D2.** Hosted runs pile up in visitors' browsers. `POST /roguelike/four-dollars/runlog` answers 405 (measured with
  `mount_roguelikes`), so the box stops and keeps its queue. Those chunks arrive the day the endpoint ships.
- **D3.** The client's storage keys are fixed as `yard.noir.*`. `localStorage` is the whole site's, so a second game on
  this shell would overwrite the first game's save, settings and queue.
- **D4.** The deploy check greps a TypeScript file for the games.

## 3. The shelf

### 3.1 What is listed

A game whose manifest (`yard/games/<id>/game.json`) names a `client` and that has a release pin,
`yard/games/<id>/release.json`. The pin is the harness's own design (`docs/yard/harness/DESIGN.md` 2.4): it names one
commit, the site builds that commit, and only the shelf stage moves it, after the owner's yes. Without it, a deploy
made for any other reason would publish each game's unfinished trunk head.

```json
{ "commit": "<40 hex>", "art": "art-runs/yard-noir/final/B-frozen-acts", "note": "Early access: Act 1, still being tuned" }
```

`art` is the frozen finals folder the release ships with (`null`: drawn in code). `note` is the shelf's status line.

### 3.2 The data

`scripts/roguelike/published.py` makes one row a published game (3.6). The server serves exactly those games at
`/roguelike/games.json`; the shelf and the front door read it.

| Field | From |
|---|---|
| `id`, `title`, `hook`, `formerly` | The manifest at the pinned commit. `formerly` is new: ids the game was served under before. |
| `cover` | The manifest's new `cover`, a committed 16:10 picture, copied to `roguelike/<id>/cover.webp`. None: the title on a plain plate. |
| `difficulties`, `screen`, `contentHash`, `saveKey`, `runlogFormat` | The game's own build: core's difficulties, the client's smallest window, `save-format.json`, the protocol's format. |
| `commit`, `note` | The pin (`commit` as 8 hex, the form a run's header names). |
| `art` | `{folder, style}`: the pin's folder and the manifest's style, for a client that reads its pictures as it starts; null for one that carries them in its build. |
| `date`, order | The pinned commit's date; games in the order they were first published, so No. 01 is the first released. |
| `version`, `published` | The build that is live and since when. |

### 3.3 `build-yard.sh <ref> <out> <id>...`

1. Each game's `yard/games/<id>/release.json` at `<ref>`: check the commit is here (else "fetch it"), archive `yard` and
   `docs/yard` at it, `pnpm install`, and run that commit's own `pnpm -s shelf:build --game <id> --out <out>/<id>/build` with
   `VITE_YARD_COMMIT` set (fixes D1). `shelf:build` is new and lives in the yard workspace, so a game's build steps
   travel with the game. It refuses a manifest with no client, and writes the page, `save-format.json`, the wiki, the
   audio, the cover and `entry.json`. The audio is every track the game's table names (`games/<id>/audio/table.ts`),
   made before the client from downloads kept once in `YARD_AUDIO_CACHE`. A bed a game plays from a score of its own is
   kept there too, in `composed/`, for as long as nothing that makes it has changed; one no build has used for thirty days
   goes. A track that cannot be made is said on lines that start with `!!`, and the build goes on (2026-12-22: two games
   were hosted silent and the build said nothing).
2. The first game's own client has its music checked as today (`yard-beds-built.mjs`).
3. A build is kept by its pin and settings, so only a moved pin is built.

`build-runlog.sh <ref> <out>` bundles the runlog service (section 4) from `<ref>`'s `yard/tools/play-server/hosted.ts`
into `<out>/server.mjs`, with `service.json` naming the run log formats it reads. `deploy.sh` puts it in the image.

### 3.4 The server and the page

`roguelike.py` serves each game in the published folder (3.6), asking the folder on every request, and the list at
`/roguelike/games.json` uncached. A folder nothing names is not served. Each id in `formerly` answers 308 to the new path,
subpath kept. Art comes from one read-only mount of the host's `art-runs`: `art/<style>/*` and its status for a game
are read from its row's `art` folder. The per-game mount in compose goes, and `make seed-yard-art` seeds every pin's
folder.

`Shelf.tsx` and the front door fetch the list and draw a row each: cover, title, hook, "Regular · Hard", the note, the
window line, and Play or "Continue the run" (`visit.ts` unchanged). If the list cannot be read: "The shelf could not be
read. Reload the page." `frontend/src/roguelike/shelf.ts` is deleted. `deploy.sh` checks each game in `games.json`
(fixes D4) with `scripts/roguelike/check-shelf.py`, which also posts one malformed chunk (400: the route and the
service's parser), then stores a check run and sends it again (appended 1, then 0: the volume written and read back).
`deploy.sh` deletes the check run's file after.

### 3.5 The rename to `noir`

Story v3's N2 moves `yard/games/four-dollars` to `yard/games/noir`, with its pin. The manifest adds
`"formerly": ["four-dollars"]` and its new title, hook and cover. After the next deploy:

- `/roguelike/noir/` serves the game. Every old address answers 308 with its subpath: bookmarks, the wiki,
  `save-format.json`.
- Saves survive. `localStorage` belongs to the site, not the path, and the keys are `yard.noir.*`, named after the
  content and not the URL (N2 leaves them alone). A rename alone does not change the content hash, so the save loads.
  A content change refuses saves, as it always has. History, player id and queue carry over.
- A tab opened before the deploy still posts to `/roguelike/four-dollars/runlog`. The forward route takes any id there.

Story v3's S3 plans hand edits to `shelf.ts`, `build-yard.sh`, the Dockerfile, compose, `roguelike.py`, `deploy.sh`
and the Makefile, and says no redirect is needed because the path "has not shipped". It shipped on 2026-12-06. With
this design S3 is the manifest alone.

### 3.6 Publishing (2026-12-21)

A roguelike is a finished static build, so publishing one is copying a folder. Until 2026-12-21 every game was built
into the server's image: a deploy a game, minutes long, that answered 502 for a moment and ended every card match.

```
storage/roguelike/                    on the host, beside the deployed tree; mounted read-only at /app/shelf
  live.json                           {"games": [row + "version" + "was": [the rows before, newest first]]}
  <id>/<version>/version.json, build/
```

`scripts/roguelike/publish.sh <id>...` builds main's pin or takes it from the cache, sends the files that changed into
`.incoming/`, checks the copy against its hashes, renames it into place and replaces `live.json` under a lock. It then
reads the page, its scripts, its wiki and its questions back from the site. `--back <id>` makes the version before live
again, `--off <id>` takes a game off, `--live` lists them, `--all` publishes every pin.

- **A page open on an earlier version** asks for that build's files by their hashed names. The server finds them in the
  versions in `was`, kept a week. Pages and JSON are the live version's alone.
- **Refused:** a copy that is not whole; two games with one save key or storage prefix (D3); an id in another game's
  `formerly`; a `runlogFormat` the deployed service does not read; a pin that moved while its build was made.
- **`deploy.sh`** ships the server and the card games. It stops before it replaces anything when the published folder
  lacks a game the site shows (`published.py ready`; `compose-up.sh` asks again, for deploys from older checkouts).
- **The one switch:** `scripts/roguelike/first-switch.sh`, then `deploy.sh`. The script copies every game out of the
  running container. `first-switch.sh --undo` starts the images from before.

## 4. Stat capture

### 4.1 The endpoint

| Option | Parser | New parts | Against |
|---|---|---|---|
| A. Python takes the POST, parser ported | a second copy | route, port, a shared corpus | Two parsers drift; other runs change the protocol in TypeScript only. |
| B. Node service, Caddy routes `/roguelike/*/runlog` to it | `handler.ts` | service, Caddy rule, bundle | The local container test has no Caddy; the deploy check cannot reach it. |
| C. Node child of the Python server | `handler.ts` | supervision by hand, route, bundle | Two lifecycles in one container. |
| **D. Node service in the app's image; Python forwards to it** | `handler.ts` | service (same image), a 25-line route, bundle | One hop more than B. |

**D.** The image already has Node 20. Node 20 cannot run `.ts`, but the workspace's rolldown bundles `handler.ts` and
the protocol code it uses into 8.4 kB that imports only `node:fs/promises`, `node:http` and `node:path`. In
`node:20-alpine` it appended a 40-line and a 100-line chunk, appended 0 lines for a resend, and refused junk (400) and
a GET (405) (measured; notes). Python already owns the path, so Caddy stays as it is, and the local test and the deploy
check reach the whole path through port 8030.

- `yard/tools/play-server/hosted.ts`: a `node:http` server that applies 4.2, then calls `makeRunlogStore(dir)` from
  `handler.ts`, unchanged. The dev and play servers keep using the handler directly.
- Compose service `runlog`: the app's build, `node roguelike/_runlog/server.mjs`, the new named volume
  `hyperdraft-yard-runs` at `/app/runs`, the published folder for the builds it names, port 8031 inside the compose
  network only, `restart: unless-stopped`.
- `roguelike.py`: `POST /roguelike/{id}/runlog`, before the mounts. It streams the body through unbuffered (the
  service caps and drains it), passes `X-Forwarded-For` as received, answers what the service answers, answers 503
  when the service is down (the browser keeps the chunk), and logs nothing of the request.

### 4.2 Guards

| Case | Limit (default; env) | Answer | Browser then |
|---|---|---|---|
| Body | 1 MiB (the handler's `MAX_BODY`) | 413 | drops |
| Not a chunk (`parseChunk`) | | 400 | drops |
| Not a person's header: `who` not `human`; a sim's overrides (`variant`, `deck`, `hp`, `gold`, `relics`, `flags`); `playerId` not 8 to 64 letters, digits, dashes | | 400 | drops |
| A new run's first chunk without its header | | 409 | drops; a beacon that raced chunk 0 is still queued and goes in order next flush |
| One run's file | 2 MiB | 413 | drops; the reader cuts the run there |
| New runs a day, all sources | 2,000 a UTC day | 429, `Retry-After` midnight | keeps |
| Requests from one source | 30 a minute, burst 60 | 429 | keeps |
| New runs from one source a day | 50 | 429 | keeps |
| Records on disk | 2 GiB | 507 for a new run; a held run goes on to its own cap | keeps |
| Free space on the volume | 2 GiB floor | 507 | keeps |
| The same chunk again | | 200, 0 appended | done |

A source is the rightmost `X-Forwarded-For` entry, the one Caddy adds, which a client cannot forge. Buckets are keyed
by HMAC-SHA256 of it under a random key made at start, replaced daily and never written. Idle buckets go after 10
minutes. The day's totals (date, new runs, bytes; no source) live in `runs/today.json`. The disk total is summed at
start and kept current.

**Full: new runs are refused, old ones never pruned.** Pruning deletes runs nobody has fetched. A flood would prune
every real run, where refusing stops at "no new runs until the maintainer acts". And real traffic is far below the
cap: the owner's Act 1 run of 140 lines is 16.9 kB (measured), a whole run a few hundred kB (estimate), so 2 GiB holds
thousands. `fetch-runs.sh` warns past 75%.

### 4.3 What is kept, and what never is

- `runs/runlogs/<runId>.jsonl`: each run's lines exactly as sent. A new run is refused without its header, so every
  file starts with the header that names its build: `commit` (after D1), `contentHash`, `schema`, `tuning`.
- `runs/builds.jsonl`: each build the site serves (id, content name, commit, date, content hashes), added at start and
  whenever a publish changes the list.
- `runs/today.json`.

A header holds the build, the setup (seed, difficulty, cold open, how many runs came before), two random ids, start and
end times, and the client: speed setting, mouse or touch, window size in CSS pixels, pixel ratio. Never kept: an
address (the service holds only a keyed hash, in memory, and logs no request), a user agent, a cookie (none is set;
the ids live in the game's `localStorage`), a name.

### 4.4 Telling the player

For the owner to approve; written to `docs/design/brand.md` (plain, calm, no flattery):

- **Once**, on the new-run screen of a browser that never started a run, under Regular and Hard, gone when the first
  run starts: "Runs are recorded without a name, to tune the game: the cards, the choices, the times. Turn it off in
  Settings."
- **Settings, RECORD RUNS** (replaces `RECORD_NOTE`): "Each run is recorded without a name, to tune the game: the
  cards, the choices, the times and the size of the window. A random id is kept in this browser. Off: nothing is
  sent."
- **The shelf row:** "Plays in your browser · saves on this device · runs recorded without a name".

The first two are client screens, built by the client's owner, with a dated comment once approved.

## 5. The reader: `pnpm yard runs`

```
pnpm yard runs [--game ID] [--from DIR]... [--least N] [--players expert] [--workers 2] [--out DIR]
```

`harness/cmd/runs.ts`, beside `owner-runs`, which reads one person closely; this reads everyone as numbers. It reuses:

- **The build that wrote it.** Runs are grouped by their header's commit. This tree's are read here. Each other commit
  goes to `readOnBuild` (`harness/run/on-build.ts`: a scratch copy of the commit runs its own reader, then goes).
  It runs `owner-runs` today and becomes a function of the command; here it runs that build's
  `yard runs --digests <dir>`. A build older than `yard runs`, or a run naming no commit (D2's), is listed as not
  replayed.
- **The digest and the corpus** (`packages/sim/src/runlog-report.ts`). `RunDigest` has the offers, the player's time
  by decision, and agreement with a player. `corpusOf` has picks with pick and win rates, where runs end, builds and
  time, one corpus a tuning, never pooled. The digest gains difficulty; HP, act and day at the end; where it ended;
  each case's result, HP lost and biggest turn; the run's time and the player's own; time a turn (between END TURNs);
  input, window band and pixel ratio; and at each card offer the expert's choice on the same state. Only the offers are
  asked: `compareRun` on every action took over 10 minutes on the owner's 1,094-action run (measured). Names travel in
  the digest, from the build that wrote them. The digest is the harness's own JSON (`harness/run/site-runs.ts`), so the
  sim is unchanged.
- **One run once.** The same start and actions under any run id count once (`partOf` in `owner-runs`).

For each game and tuning:

1. Runs, won, lost, abandoned, unfinished: by build, by difficulty, by act reached.
2. Where runs end: act and case (or screen), lost or abandoned, HP at the end, day.
3. Cards and relics: offered, taken, pick rate, win rate taken and not taken, the expert's pick rate on the same offers.
4. The 20 biggest turns, with case and act.
5. Time: a run, a turn by act, each decision kind (median and quartiles).
6. Devices: mouse or touch, window width bands, pixel ratio.

Every number carries its count ("41% (17 of 41)"). A number from fewer than `--least` runs (default 10) prints "fewer
than 10 runs". Win rates count runs that ended (`corpusOf`'s rule). Every number comes from runs that replay on their
build: a run that does not (a well-formed fake, a torn log) is counted by reason and its footer unused, since anyone
can send a well-formed chunk and only the replay checks one.

Out: text to stdout and `runs.txt`; `runs.json` (every table with counts, and what was refused); `runs.html`, one
static page of the tables and two bar charts with no outside scripts. Default `<first --from>/report/`, outside git.

### One run at a time: `pnpm yard read-runs`

`yard runs` reads everyone as numbers; `harness/cmd/read-runs.ts` reads each run a person played, soon after it is
logged, whether or not they say so. It watches the fetched folder. A run that ended, or whose log has been still for ten
minutes, gets a page: how it ended and where, health by fight, what was offered, taken and passed, rests and hard fights,
a card held and looked at and never played, a choice still open where the run was left, the longest pauses. The
strongest player and the player with habits then play from the same start on the same build, and their runs are set beside
it (`--beside none` leaves them out). The pages go to `~/.yard/run-pages` or `--out`, never into a checkout. The command's
own head lists its flags.

A header names any build it likes, so a run is copied and run only on a build `builds.jsonl` names; where there is no
such list, only on a commit on a branch of this repository or its origin. A run that could not be read and a test player
that did not play are tried again after an hour, then two, then four. A card held and looked at and not played is said to
stand out only while no other run read of that game has played it.

It reads only what is on this machine: `fetch-runs.sh` (below) has to run on a schedule where the site's host can be
reached, into the folder the watch reads.

## 6. Fetching

`scripts/roguelike/fetch-runs.sh [DIR]` (default `$YARD_HOSTED_RUNS`, else `~/.yard/hosted-runs`):

1. Takes the host and folder from `deploy.sh` itself, by evaluating its `SSH_HOST=` and `REMOTE_DIR=` lines, so
   `DEPLOY_SSH_HOST` and `DEPLOY_REMOTE_PATH` override them as for a deploy. It writes no host anywhere.
2. One ssh: `docker compose ... exec -T runlog tar -C /app/runs -czf - runlogs builds.jsonl today.json`.
3. Lists the archive and refuses it whole if any entry is not `runlogs/r-<id>.jsonl`, `builds.jsonl` or `today.json`.
4. Unpacks to a scratch folder. A run is copied in when new or when the local copy is a prefix of it; a shorter or
   different host copy is kept beside as `<run>.jsonl.host` (not `.jsonl`, so the reader does not read it twice) and
   named. Nothing local is deleted. `--from-archive FILE` merges an archive already fetched.
5. Prints runs fetched, new and grown, the total, and the host's use of its cap.

Then `pnpm yard runs --from DIR/runlogs`. `--local` runs the same `docker compose exec` here, for the test plan.

## 7. Test plan

The lever: `scripts/roguelike/local-site.sh up|down [--volumes]` stages a ref as `deploy.sh` does, publishes its
games into the stage, and starts `docker compose -p yard-site-test` with an override that publishes a local port and mounts
an empty art folder.

1. **Unit, fast** (`pnpm game`, `ci_quick`, the frontend's tests): `hosted.test.ts` on every row of 4.2, in-process,
   with a fake clock and a stubbed `statfs`; `test_server_roguelike.py` on the list, unlisted folders, art from the
   entry, `formerly` 308s, and the forward route (streams, rightmost `X-Forwarded-For`, 503 when down); the shelf and
   front door from a fetched list; the assembler refusing a duplicate id, save key or `runlogFormat`; regressions for
   D1 (the bundle names the pinned commit) and D4.
2. **The image**, built and run: `local-site.sh up` at the branch's head.
3. **A real browser** (Playwright with the client's `e2e/drive.ts` and `policy.ts`, on `?hooks&record`, a new switch
   that records under test hooks): the shelf lists the game; New run on Regular shows the one-time line; the driver
   plays the first fight out, and one file lands whose header names this build's commit and content hash; a second
   run abandons the first and its footer lands; with RECORD RUNS off, an action sends nothing to `runlog`.
4. **Survives:** `docker compose restart runlog`, then `up -d --build --force-recreate`; the files' SHA-256 sums hold.
5. **Reads back:** `fetch-runs.sh --local`, then `pnpm yard runs` reports both runs with counts, each rate "fewer than
   10 runs".
6. **Abuse**, by a node script through the published port: 1 MiB plus 1 byte gets 413; junk 400; a bot's header 400;
   a player id with "@" 400; a headerless first chunk 409; 200 requests in 10 s from one source get 429 past the
   burst, and a browser's chunk lands once the window passes; a run replayed (the same chunk appends 0; the same lines
   under a new id are stored and counted once by `yard runs`); a full disk (`RUNLOG_MAX_BYTES` at use plus 1 KiB: a
   new run 507, a held run 200; the floor above free space: every write 507); a small `RUNLOG_MAX_RUN` gives 413.
7. **Close:** `local-site.sh down --volumes`; `docker ps` shows nothing of the project; no browser or server left.

## 8. Build order

Each unit ends with its tests and the container pass for what it touched. The maintainer deploys; the first pin waits
for the owner's yes.

| Unit | What | Done when |
|---|---|---|
| S1 shelf from data | Pins (the first game's at the commit served now); `shelf:build`; `build-yard.sh` over pins; `games.json`; `roguelike.py` (list, `formerly`, art); the page and front door; `deploy.sh`'s check; compose's art mount; D1, D4 | The container serves the game from `games.json`; a two-entry fixture lists two |
| S2 capture | `hosted.ts`, the bundle, the compose service, the route, `?hooks&record` | 7.1, 7.3 to 7.6 |
| S3 the words | The one-time line and the Settings note (the client's owner) | The owner approves; frames show the line once |
| S4 reader | `yard runs`, `readOnBuild` by command, the digest's fields, the page | Fixtures of two builds read on their own builds |
| S5 fetch | `fetch-runs.sh` | `--local` round trip; a bad path refused |

## 9. Open

- Top-up 6's rows (`80fd9d9e`) go into `yard/games/four-dollars/art`: the third story's run.
- Story v3's S3 touches the same site files. With S1 first, S3 is the manifest; its "no redirect" is wrong.
- D3: a second game's client keeps its storage under `yard.<content name>.*`. The shell fixes `yard.noir.*`. The site
  refuses two games with one save key, but the client split must change the keys before `delve` gets a pin.
- The first pin (`yard/games/four-dollars/release.json`) names `d15f1c0a`: the trunk's game at the join plus this
  branch's client changes. It moves to the tuned build when that run lands, with the owner's yes.
- The image's Node 20 is past its end of life. The bundle runs on it (measured) and on any later Node.
- Runs queued since 2026-12-06 (D2) arrive when S2 ships, with no commit, so `yard runs` lists them as not replayed.
