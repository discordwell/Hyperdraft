# PLAY-1 report: a seeded walk through each game's server, first on SCP, and SCP's first corpus

Branch `hd-w4/PLAY-1`, base `360f486bf9d7b959676b83b138be66c6ae843623` (wave 4). Brief: `docs/draft-door/wave-4/PLAY-1.md`. Code head `bc8a34f8b7573e47d70c2eb96d909ca52f3ed88b`. The commit after it adds only this report.

No source file changed. The unit adds two test files and a fixture folder.

## What a caller sees now

- `tests/play/walk.py` walks one seeded match per call through the real app (`src.server.main.app`) and its match routes. A scripted person plays the bot. At each of the person's decisions the walk:
  - reads `GET /state`;
  - sends one disabled offer, when the decision has one;
  - sends one enabled offer, picked by `random.Random(seed)` and the game's weights;
  - waits for the bot.

  It raises `WalkFault` with the kind, the step, the request and the rule broken. Example (a planted fault): `refused_offer at step 2, POST /action {"action_type": "SCP_PLAY", "card_id": "b3251a33", "player_id": "b22b4376", "scp_target": ["central", "archives"]} ('MTF Response Team to Archives'): an enabled offer was refused: 'Not now'`.
- A game joins with one file, `tests/play/test_walk_<game>.py`, which defines `WALK`. It does not edit `walk.py`.
- `python3 -m tests.play.walk <game> --seed <n> [--seed <n> ...] (--out <dir> | --write)` writes `seed-<n>.json.gz` per seed. `--write` replaces `tests/fixtures/corpus/<game>/`.
- `tests/fixtures/corpus/scp/` holds four walks, 334 KB gzipped in all. A test fails when a fresh walk differs from a committed file, and names the seed, the first differing state and the path inside it.
- `pytest tests/play` runs 23 tests in about 6 s. No SCP walk meets a break: every SCP check passes, and no test is an xfail.

## Commits (in order)

| Commit | Step | What |
|---|---|---|
| `e3e926993` | 1 | `tests/play/walk.py`: the walk, its checks, the corpus files and the command |
| `96e3ba829` | 2, 3 | `tests/play/test_walk_scp.py` (six walks, the corpus test, six planted faults) and `tests/fixtures/corpus/scp/` |
| `4c8528c05` | 1 | a fault's message names the route (`POST /action`) |
| `acdde3f10` | 2 | planted faults for `accepted_disabled` and `stuck` |
| `98480317b` | 1 | `/start` runs as a task beside the walk, so a game whose loop waits on the person can join |
| `0511748ce` | 2 | a planted setup fault that the server swallows; the `/start` check tidied |
| `d49461166` | 1 | `waits_on_person` made public, for a game's `settle` |
| `7558768c3` | 1 | the corpus docstring says the JSON is compared, not the gzip bytes |
| `c0d61501e` | 1, 2 | a corpus difference in a folder outside the repository is named, not raised; a test of the three corpus messages; an answer body that is not JSON is a refusal |
| `bc8a34f8b` | 2 | the walk results are held by a module fixture and dropped when the file is done, not kept for the whole session (the code head; see proof 9) |
| (next) | — | this report |

## Files changed (base to code head)

| File | Added | Removed |
|---|---|---|
| `tests/play/walk.py` | 575 | 0 |
| `tests/play/test_walk_scp.py` | 288 | 0 |
| `tests/fixtures/corpus/scp/seed-61.json.gz` | 18,864 bytes | |
| `tests/fixtures/corpus/scp/seed-4.json.gz` | 21,955 bytes | |
| `tests/fixtures/corpus/scp/seed-45.json.gz` | 131,834 bytes | |
| `tests/fixtures/corpus/scp/seed-5.json.gz` | 161,238 bytes | |
| `docs/draft-door/wave-4/reports/PLAY-1.md` | this file | |

## Proofs

Each was run from the worktree root with `PYTHONPATH=.`. Proofs 2 to 5 and 7 were run at `c0d61501e`. The code head, `bc8a34f8b`, changes only how `test_walk_scp.py` holds its walk results, so proofs 1, 6 and 8 and the suite were run again there.

### 1. The walk passes on SCP

```
$ python3 -m pytest -q -p no:cacheprovider tests/play
.......................                                                  [100%]
23 passed in 4.96s
```

No seed meets a break, so no test is an xfail. The per-seed numbers are under "Per seed".

### 2. Each check bites

Every planted-fault test passes at the head (proof 1). For each check, a scratch edit of `walk.py` turned the check's condition to `False`, the planted test was run, and the file was restored with `git checkout -- tests/play/walk.py`. Afterwards `git status` was clean. The three checks the brief names come first:

```
== reason:  1 file changed, 2 insertions(+), 2 deletions(-)
E       Failed: DID NOT RAISE <class 'tests.play.walk.WalkFault'>
FAILED tests/play/test_walk_scp.py::test_a_refusal_with_no_reason_fails_the_walk
1 failed in 2.91s
== no_change:  1 file changed, 1 insertion(+), 1 deletion(-)
E       Failed: DID NOT RAISE <class 'tests.play.walk.WalkFault'>
FAILED tests/play/test_walk_scp.py::test_an_accepted_offer_that_changes_nothing_fails_the_walk
1 failed in 2.77s
== error_record:  1 file changed, 1 insertion(+), 1 deletion(-)
E       Failed: DID NOT RAISE <class 'tests.play.walk.WalkFault'>
ERROR    src.server.modes.scp:scp.py:197 SCP bot turn failed (match db8a574e, seat dee2524b)
FAILED tests/play/test_walk_scp.py::test_a_bot_fault_the_server_logs_and_swallows_fails_the_walk
1 failed in 2.28s
== accepted_disabled:  1 file changed, 1 insertion(+), 1 deletion(-)
E       AssertionError: WalkFault('reasonless_refusal at step 4, POST /action {"action_type": "SCP_PLAY", ...} ('Play Black Site Funding'): refused with 'Action processed'')
E       assert ('reasonless_refusal' == 'accepted_disabled'
== stuck:  1 file changed, 1 insertion(+), 1 deletion(-)
E       AssertionError: WalkFault('accepted_disabled at step 0, POST /action {...} ('SCP-2776 to new cell'): the server took a move the client shows disabled ('Greyed out'): 'Action processed'')
E       assert ('accepted_disabled', 0) == ('stuck', 0)
== finished_session:  1 file changed, 1 insertion(+), 1 deletion(-)
E       Failed: DID NOT RAISE <class 'tests.play.walk.WalkFault'>
FAILED tests/play/test_walk_scp.py::test_a_setup_fault_the_server_swallows_fails_the_walk
1 failed in 1.54s
```

The corpus-message test, `test_a_corpus_difference_names_the_seed_the_state_and_the_path`, failed at `7558768c3` with `ValueError: '<tmp>/missing/seed-61.json.gz' is not in the subpath of '<worktree>'`. That was a mistake in this unit's own `corpus_difference`, caught while writing, and `c0d61501e` fixes it. With a value changed in a copy of seed 61's file, the message reads: `scp seed 61: the committed corpus differs from a fresh walk at state 9 (step 4, push): .states[9].state.scp.me.credits: 4 != 3. If the change is meant, walk it to scratch (python3 -m tests.play.walk scp --seed 61 --out <dir>), name each difference in the report, and leave --write to the wave's integration (PLAN §4.2, Recordings).`

Without the finished-session check, a setup fault goes unseen. `run_game_session` prints the fault and marks the session finished, so the state the person reads says `is_game_over: true`.

### 3. Same seed, same bytes

```
$ PYTHONHASHSEED=1 python3 -m tests.play.walk scp --seed 61 --seed 4 --seed 45 --seed 5 --out <scratch>/h1
scp seed 61: 15 actions, 11 refusals, 27 states {'push': 27}, turn 6, winner #2 -> <scratch>/h1/seed-61.json.gz (18864 bytes)
scp seed 4: 15 actions, 9 refusals, 27 states {'push': 27}, turn 6, winner #3 -> <scratch>/h1/seed-4.json.gz (21955 bytes)
scp seed 45: 33 actions, 19 refusals, 66 states {'push': 66}, turn 14, winner #3 -> <scratch>/h1/seed-45.json.gz (131834 bytes)
scp seed 5: 34 actions, 23 refusals, 66 states {'push': 66}, turn 14, winner #3 -> <scratch>/h1/seed-5.json.gz (161238 bytes)
$ PYTHONHASHSEED=2 python3 -m tests.play.walk scp --seed 61 --seed 4 --seed 45 --seed 5 --out <scratch>/h2
(the same four lines, into h2)
$ for s in 61 4 45 5; do cmp h1/seed-$s.json.gz h2/seed-$s.json.gz; cmp h1/seed-$s.json.gz tests/fixtures/corpus/scp/seed-$s.json.gz; done
(no output; exit 0)
```

Inside pytest the walk runs with a random hash seed and random uuids, and the corpus tests still pass. They were run three times alone and once beside `tests/test_scp_server_turns.py`, `tests/test_scp_server.py` and `tests/server/test_mode_loop.py`. They were also run after every folder the suite collects before `tests/play` (`tests/ai tests/auto_repair tests/hearthstone tests/play`: `6199 passed, 9 xfailed in 76.60s`). A fresh interpreter with `PYTHONHASHSEED=random` walked all four corpus seeds twice, with the global `random` seeded 999 and then 12345, and got the committed JSON each time: the walk does not draw on the global `random`. On the Linux suite box `tests/play` ran in the whole suite four times (Python 3.12.3 there, 3.12.12 here): at `4c8528c05`, `7558768c3`, `c0d61501e` and `bc8a34f8b`. Every walk test passed each time, the corpus tests among them. So a fresh walk on Linux gives the committed JSON.

### 4. Node reads the corpus

```
$ node -e "const z=require('zlib'),f=require('fs');const c=JSON.parse(z.gunzipSync(f.readFileSync(process.argv[1])));console.log(c.game,c.seed,c.states.length,c.end.over)" tests/fixtures/corpus/scp/seed-<n>.json.gz
scp 61 27 true
scp 4 27 true
scp 45 66 true
scp 5 66 true
```

(Node v25.8.1, one run per file.)

### 5. The ids are renumbered and the zone names are not

This is a test, `test_the_corpus_holds_no_raw_id_and_keeps_zone_names` (seed 61). Run over all four corpus seeds:

```
seed 61: 115 raw ids collected, 0 found in the corpus; 8-hex tokens left: 0; highest #n: 25; "battlefield": x27, "graveyard": x27, "hand": x81, "stack": x27, library_size x54
seed 4: 115 raw ids collected, 0 found in the corpus; 8-hex tokens left: 0; highest #n: 23; ...
seed 45: 115 raw ids collected, 0 found in the corpus; 8-hex tokens left: 0; highest #n: 39; ...
seed 5: 115 raw ids collected, 0 found in the corpus; 8-hex tokens left: 0; highest #n: 52; ...
```

The SCP client state holds zone names only as keys (`battlefield`, `graveyard`, `hand`, `stack`) and in field names (`library_size`). No value names a zone. So the test checks two things: every kept state has exactly `GameStateResponse`'s keys, and each zone word occurs.

### 6. The domain

```
$ scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 --plan scp
domain: scp
pytest: -q tests/ai/scp/test_puzzles.py tests/play/test_walk_scp.py tests/test_scp.py tests/test_scp_actions.py tests/test_scp_balance.py tests/test_scp_bot_seams.py tests/test_scp_cards.py tests/test_scp_client_fields.py tests/test_scp_refusals.py tests/test_scp_selfplay.py tests/test_scp_server.py tests/test_scp_server_turns.py
frontend: skip
$ scripts/ci_quick.sh --plan scp
==> Shared code changed since origin/main (pytest.ini) — escalating from 'scp' to 'full'.
domain: full
pytest: -q
frontend: vitest and build
$ scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 scp
==> Checking untracked-but-imported files...
    OK
==> Backend tests (scp)...
325 passed in 27.09s
==> Frontend unchanged — skipping vitest and the build.

ci_quick: scp passed.
```

### 7. Nothing else plays differently

```
$ python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.head.json
$ cmp <scratch>/scp.base.json <scratch>/scp.head.json && echo equal
equal
(both 976984 bytes, sha1 49969e1da7cada5d834e0df20ec30ab994d9aab0; the same again at c0d61501e)
```

`tests/server/test_client_state_snapshots.py` was run on this Mac, all of it:

- at the base checkout (hd-bots at `360f486bf`): `14 passed in 29.96s`;
- at the head: `14 passed in 30.10s` at `d49461166`, and `14 passed in 30.41s` at `c0d61501e`.

The scp case `test_client_state_matches_recording[scp]` is among the 14. This unit changes no file that `tests/test_build_yard.py` reads, so that test was not run.

### 8. No new lint

```
$ ruff check --select F --output-format concise tests/play
All checks passed!
```

### 9. suite_diff

The run's prompt gives the commands. The base files were made by the coordinator; their `base.head` is `aeefe21f6`, which differs from `360f486bf` only under `docs/`.

```
$ SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <worktree> <scratch>/hd/w4/PLAY-1 after \
    && git -C <worktree> rev-parse HEAD > <scratch>/hd/w4/PLAY-1/after.head
$ cat after.head
bc8a34f8b7573e47d70c2eb96d909ca52f3ed88b
$ tail -1 after.pytest.log
254 failed, 15634 passed, 216 skipped, 162 xfailed, 50 warnings in 1035.52s (0:17:15)
$ python3 <scratch>/hd/base4/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt
CHANGED  tests.test_scp_actions::test_fork_is_independent_and_cheap: passed -> failure
NEW      tests.play.test_walk_scp::test_a_bot_fault_the_server_logs_and_swallows_fails_the_walk: passed
... (23 NEW lines in all, every one tests.play.test_walk_scp, every one passed)
16243 base ids, 16266 after, 24 differences
```

No test file was deleted, so there is no `--deleted`. No direct-run file changed its exit code. The base's last line is `253 failed, 15612 passed, 216 skipped, 162 xfailed ... in 470.46s`. The head's counts are the base's counts plus the 23 new passes, with one passed test moved to failed.

**The one other difference is a flaky wall-clock bound.** `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` asserts that a median SCP fork takes at most 15 ms. On the box it failed in three of the four head runs:

- 17.54 ms at `7558768c3`;
- 17.84 ms at `c0d61501e`;
- 20.70 ms at `bc8a34f8b` (turn medians `{4: 28.55, 8: 20.7, 12: 18.7}`).

It passed at `4c8528c05`, a commit that already held the walk tests. Each head run shared the box with other units' suites. The whole suite took 861 to 1036 s there, against 470 s for the base run. The test's own time was 0.33 to 0.51 s, against 0.175 s at the base, and that includes its game play, not only the fork. Here it passed twice at the base checkout and twice at the head:

```
base (hd-bots 360f486bf) run 1: SCP fork ms (median of 5): {4: 3.79, 8: 3.86, 12: 4.08} 1 passed in 0.62s
base (hd-bots 360f486bf) run 2: SCP fork ms (median of 5): {4: 3.94, 8: 3.95, 12: 3.93} 1 passed in 0.64s
head (bc8a34f8b) run 1: SCP fork ms (median of 5): {4: 3.55, 8: 3.81, 12: 3.85} 1 passed in 0.61s
head (bc8a34f8b) run 2: SCP fork ms (median of 5): {4: 3.58, 8: 3.68, 12: 3.58} 1 passed in 0.62s
```

So it is listed as flaky and does not count. One thing this unit did change it, and that is fixed. Until `bc8a34f8b`, an `lru_cache` kept eight walk results, about 200,000 objects, alive for the rest of the session. Every later test's garbage collection paid for them: this fork ran at 4.7 ms after `tests/play` in one session here, against 3.9 ms alone. A module fixture now drops them when the file ends. After that, the fork runs at 4.3 ms after `tests/play` and 4.0 ms alone, and the walks leave about 900 more live objects than before they ran. The box failed even so, at 20.7 ms. A guess, not measured: the remaining gap is the box's load.

Earlier runs at older heads gave the same picture:

- `4c8528c05`: 19 new tests passed, and no other difference;
- `7558768c3`: 22 new tests passed, plus the fork bound;
- `c0d61501e`: 23 new tests passed, plus the fork bound.

## Step 0, at the base and at the head

| Probe | Brief, at `aeefe21f6` | Base, rerun here (`360f486bf`, in-process) | Head, through the routes |
|---|---|---|---|
| 12 walks, 2 seeds for each of the 6 Foundation decks, to game over | all 12 ended after 7 to 46 actions, turns 5 to 24; the bot won 11 | the same: 7 to 46 actions, turns 5 to 24, the bot won 11 (seed 52 on Black-Site Interrogation is the Foundation's win, at turn 5) | Seeds 0 to 11, two per Foundation deck under the walk's seed-to-deck map. All 12 ended after 15 to 61 actions, turns 6 to 32, and the bot won all 12. Over seeds 0 to 80, all 81 ended after 5 to 71 actions, turns 2 to 34, and the person won 6 |
| every disabled `legal` entry of 6 walks, sent | 564 sent, each refused with its own `disabled_reason`, none changed the state or the log | the same 564, same result | Seeds 0 to 5, with every disabled entry of every decision sent through `POST /action` and checked by the walk: 819 sent. Each was refused with its own `disabled_reason`, and none changed the person's state or the log |
| SCP-4's walk test (`test_scp_server_turns.py:371`) | 1 passed, 0.12 s | 1 passed, 0.09 s call | 1 passed, 0.08 s call (the file is unchanged) |

The head's walks differ from the brief's probe in two ways:

- the deck map: seed `n` plays Foundation deck `n % 6` against Insurgency deck `n % 4`;
- the walk's RNG also picks the disabled offer it sends at each decision.

So the same seed plays a different game, and the brief's seed 52 is not a Foundation win here (dr_light against black_queen_cell).

Step 0.1, at the base:

```
$ python3 -m pytest -q -p no:cacheprovider tests/test_scp*.py tests/server tests/ai/scp
356 passed in 60.04s (0:01:00)
```

At `d49461166`, the same command plus `tests/play` gave `378 passed in 57.97s`: the same 356, and the 22 tests the walk then had.

Step 0.2 wrote `<scratch>/scp.base.json`, 976,984 bytes. Proof 7 compares the head's recording with it.

Step 0.4 (open item 135) was a scratch vitest, `frontend/src/test/play1TreeWalker.scratch.test.tsx`. It rendered `<p>two words</p>` and counted text nodes two ways. It ran with `cacheDir` in the scratch folder, through a config written the way `ci_quick.sh` writes one. No file under `hd-bots/frontend/node_modules/.vite` or `.vitest` changed. The file was then deleted, and nothing of it was committed:

```
 RUN  v2.1.9 .../hd-w4/PLAY-1/frontend

stdout | src/test/play1TreeWalker.scratch.test.tsx > text nodes found by a TreeWalker and by a childNodes walk
treeWalker=0 childNodes=1

 ✓ src/test/play1TreeWalker.scratch.test.tsx (1 test) 7ms
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

## As built

### The names

```python
@dataclass(frozen=True)
class Offer:
    id: str
    label: str
    disabled_reason: Optional[str]
    route: str          # "action" or "choice": the POST under /api/match/{id}/
    body: dict          # the JSON body, player_id included

class GameWalk(Protocol):           # tests/play/test_walk_<game>.py defines one as WALK
    game_mode: str
    max_actions: int                # the person's enabled actions before no_end
    exact_reasons: bool
    def create_body(self, seed: int) -> dict
    def prepare(self, session, seed: int) -> None
    def offers(self, state: dict, seat: str) -> list[Offer]
    async def settle(self, session) -> None
    def weight(self, offer: Offer) -> float
    def running(self) -> contextlib.AbstractContextManager   # added: see "Where this differs"

class WalkFault(AssertionError):    # .kind, .step, .offer, .detail
FAULT_KINDS = ("refused_offer", "accepted_disabled", "reasonless_refusal", "refusal_changed_state",
               "no_change", "exception", "stuck", "no_end")

@dataclass(frozen=True)
class WalkResult:                   # .corpus (the file's document), .ids (the raw ids), .end, .sources()

async def walk(game: GameWalk, seed: int) -> WalkResult
def waits_on_person(session, person: str) -> bool            # for a game's settle
def corpus_difference(fresh: dict, folder: Path | None = None) -> str | None
def write_corpus(corpus: dict, folder: Path) -> Path
def corpus_text(corpus: dict) -> bytes                        # the compact JSON a file holds
```

The command is `python3 -m tests.play.walk <game> --seed <n> [--seed <n> ...] (--out <dir> | --write)`. It loads `WALK` from `tests.play.test_walk_<game>`. It prints one line per seed: the actions, the refusals, the states by source, the turn, the winner, and the file and its size.

### The checks, in the order the walk meets them

- **At each decision:**
  1. The state is read and kept.
  2. If it is over, the walk ends.
  3. If `max_actions` enabled actions have been sent: `no_end`.
  4. If no offer is enabled: `stuck`.
- **A disabled offer**, picked with `rng.choice`:
  - accepted: `accepted_disabled`;
  - a generic message, or with `exact_reasons` any message other than the offer's `disabled_reason`: `reasonless_refusal`;
  - a `GET /state` after it that differs from the one before: `refusal_changed_state`.
- **An enabled offer**, picked with `rng.choices` and the weights:
  - refused: `refused_offer`;
  - after `settle`, a state equal to the one before: `no_change`.

  A 4xx answer is a refusal, with its `detail` (or its text, when it is not JSON) as the message.
- **After every request and every `settle`:** an HTTP status of 500 or more, an exception, or an ERROR record gives `exception`. So does a finished session whose game is not over, or a `/start` that failed.

### The generic refusals

Compared without case and without a final period:

- "The game did not take the move" (SRV-2);
- "Action accepted" and "Action processed";
- "Unknown action" (SCP's `to_action`);
- "Invalid action", "Illegal action", "Action failed", "Not allowed" and "Error".

An empty or blank message is generic too.

### How the walk waits, and how it catches an ERROR record

- **One event loop.** The walk sends its requests with `httpx.AsyncClient(transport=httpx.ASGITransport(app=app))` (httpx 0.28.0). The requests, `/start`'s background task and SCP's bot-turn task all run in that one loop.
- **`/start` runs as a task beside the walk.** The ASGI transport answers a request only after its background task is done. In seven of the ten games that task runs the game loop until the game ends. The walk yields with `asyncio.sleep(0)` until one of two things happens:
  - the task has ended (Cats, Clankers, SCP);
  - `waits_on_person` sees the session wait on the person: a pending action, choice or mulligan future.

  A 120 s wall-clock guard turns a hang into an `exception` fault. Only a hang reaches it. A loop still running at the end is cancelled.
- **SCP's `settle`** awaits `modes.scp.bot_turn(session)` when it is not done.
- **No clock.** `running()` sets `BOT_ACTION_PAUSE_S` to 0 and puts it back afterwards, on a fault too (a test checks this). Nothing waits on a clock, so the order of events is the same on each run.
- **ERROR records.** A `logging.Handler` at ERROR is added to the root logger for the walk and removed afterwards. Every record that reaches it is kept, and the first one fails the walk at the next check. No module in `src` or `tests` disables a logger or stops it propagating (searched for `dictConfig`, `fileConfig`, `logging.disable`, `basicConfig`, `.disabled =` and `propagate = False`: no hits).
- **The push listener** is set on `session.on_state_change` before `/start`, so the opening board is kept.

### The corpus contract, as the docstring states it

`tests/fixtures/corpus/<game>/seed-<n>.json.gz` holds every client state the person was sent in the walk of seed `n`. It is gzipped compact JSON with a fixed mtime, so equal walks are equal bytes. Read it in Node with `JSON.parse(zlib.gunzipSync(fs.readFileSync(path)))`. Its fields:

- `game` and `seed`; `create`, the `/create` body; `person`, the person's player id.
- `states`, in the order sent, each `{"step", "source", "offer", "state"}`:
  - `state` is a `GameStateResponse` as the client receives it;
  - `source` is `"state"` (the `GET /state` read at the person's decision `step`), `"answer"` (the `new_state` of an accepted request) or `"push"` (a state pushed to the person's socket);
  - `offer` is the id of the offer whose request or wait produced the state, or null;
  - a state equal to the one before it is left out.
- `end`, `{"over", "winner", "actions", "refusals", "turn"}`: the person's enabled actions, the disabled offers sent, and the last turn number.

Ids (the match, the players, objects, interceptors, stack items and the pending choice) are renumbered `#1`, `#2`, ... by first appearance, through `src.ai.core.fork.renumber`. Zone names are not ids and stay as they are. Every `game_log[].timestamp` is `0`. The same seed gives the same JSON on any machine, whatever `PYTHONHASHSEED` is. A corpus test compares that JSON (`corpus_difference`), not the gzip bytes, which another zlib build may write differently.

A corpus test that renders these states counts text by walking `childNodes`, as `frontend/src/test/wordsAtRest.ts` does: happy-dom 15's `document.createTreeWalker(root, NodeFilter.SHOW_TEXT)` returns no text nodes here (open item 135).

The corpus is a recording under PLAN §4.2. A unit that changes what a game sends does four things:

- walks it to scratch with `--out`;
- names each difference with its cause;
- lists the corpus test's id as changed on purpose;
- commits nothing.

The wave's integration re-records with `--write`.

## Per seed

All kept states are pushes. In SCP, every accepted answer equals the push the same request sent, and every decision read equals the bot turn's last push. So the rule "drop a state equal to the one before it" drops them all. "Disabled sent" is the walk's one disabled offer per decision that had one.

| Seed | Foundation (the person) | Insurgency (the bot) | Actions | Disabled sent | States kept | Winner, cause | Turn | Corpus |
|---|---|---|---|---|---|---|---|---|
| 0 | site19_containment | black_queen_cell | 26 | 23 | 53 (push 53) | bot, liberation | 12 | |
| 1 | blackfile_bait | containment_breach | 61 | 36 | 125 (push 125) | bot, total_breach | 26 | |
| 2 | recontainment | black_lodge_cell | 43 | 38 | 90 (push 90) | bot, liberation | 20 | |
| 3 | sentry_aggro | discordwell_gambit | 39 | 33 | 76 (push 76) | bot, liberation | 16 | |
| 4 | dr_light | black_queen_cell | 15 | 9 | 27 (push 27) | bot, liberation | 6 | 21,955 B |
| 5 | blacksite_interrogation | containment_breach | 34 | 23 | 66 (push 66) | bot, foundation_collapse | 14 | 161,238 B |
| 45 | sentry_aggro | containment_breach | 33 | 19 | 66 (push 66) | bot, total_breach | 14 | 131,834 B |
| 61 | blackfile_bait | containment_breach | 15 | 11 | 27 (push 27) | the person, burnout | 6 | 18,864 B |

- **Test seeds.** Seeds 0 to 5 play all six Foundation decks, and all four Insurgency decks among them.
- **Corpus seeds.** The corpus is seeds 61, 4, 45 and 5: one walk for each way the seeded walks ended over seeds 0 to 80:
  - burnout, the Foundation's win (6 of 81);
  - liberation (67);
  - Total Breach (5);
  - the Foundation's collapse (3).

  The seeded walker never won by Containment. It is a random walker, not a player, so this says nothing about balance.
- **Size.** Seed 1 alone would be 418 KB: 125 states, each carrying the generic `battlefield` and `graveyard` lists (see the breaks). So the corpus seeds are the short walks of each ending.

## `max_actions` for SCP

`max_actions` is 200, about three times the longest walk measured when it was chosen. Over seeds 0 to 80, all 81 walks ended, the longest after 71 of the person's actions (seed 47). The longest among the test's own seeds is 61 (seed 1). A later run over seeds 81 to 200 also ended every walk, with no fault, after 5 to 75 actions (the person won 9 of 120). So 200 is 2.7 times the longest of 201 walks.

## Test ids added (all passed at the head)

`tests/play/test_walk_scp.py::`

- `test_a_seeded_walk_meets_no_break[0]` to `[5]`
- `test_the_committed_corpus_is_a_fresh_walk[61]`, `[4]`, `[45]`, `[5]`
- `test_a_corpus_difference_names_the_seed_the_state_and_the_path`
- `test_the_corpus_folder_holds_its_seeds_only`
- `test_the_corpus_seeds_hold_a_win_for_each_faction`
- `test_the_corpus_holds_no_raw_id_and_keeps_zone_names`
- `test_a_refusal_with_no_reason_fails_the_walk`
- `test_a_refused_enabled_offer_fails_the_walk`
- `test_an_accepted_offer_that_changes_nothing_fails_the_walk`
- `test_a_refusal_that_changes_the_state_fails_the_walk`
- `test_a_bot_fault_the_server_logs_and_swallows_fails_the_walk`
- `test_a_setup_fault_the_server_swallows_fails_the_walk`
- `test_a_disabled_offer_the_server_takes_fails_the_walk`
- `test_a_decision_with_nothing_enabled_fails_the_walk`
- `test_a_game_with_no_end_within_max_actions_fails_the_walk`

23 in all. No test was deleted, and no existing test's outcome changes.

## What a board unit writes to add its game

One file, `tests/play/test_walk_<game>.py`, with no import side effects. It holds a frozen dataclass and `WALK = <Game>Walk()`. The fields:

- `game_mode`.
- `max_actions`: about three times the longest walk measured over the unit's seeds.
- `exact_reasons`: true when the game's refusal repeats its legal list's `disabled_reason` word for word.
- `create_body(seed)`: the `/create` body, with the decks chosen by the seed so the test's seeds cover the game's decks.
- `prepare(session, seed)`: at least `session.game.state.rng_seed = seed`, and whatever else the game's deal draws on.
- `offers(state, seat)`: one `Offer` per entry of the game's legal list in its client state, disabled ones included.
  - A move goes on route `"action"`, with a `PlayerActionRequest` body.
  - A pending choice goes on route `"choice"`, with body `{"choice_id", "player_id", "selected"}`, one offer per answer the client would send.
- `async settle(session)`: return once the person decides or the game is over.
  - In a game whose loop runs in `/start`'s task, yield (`await asyncio.sleep(0)`) until `waits_on_person(session, person)` or `session.is_finished`. The person is in `session.human_players`.
  - In a game whose requests drive it, await the game's own bot task, as SCP does.
- `weight(offer)`: the seeded bias.
- `running()`: a context manager for what the server needs set while the walk runs, put back afterwards. For SCP it is the bot's pause. In a game whose loop ends inside `/start`'s task, `run_game_session` archives the finished replay under `storage/replays`, and `running()` should turn that off.

The tests are:

- the walks, `asyncio.run(walk(WALK, seed))`;
- the corpus test, `assert corpus_difference(result.corpus) is None`;
- the folder test.

The unit that creates the game's folder runs `python3 -m tests.play.walk <game> --seed ... --write` once. After that, the corpus follows PLAN §4.2.

A scratch check showed that `/start` does not block the walk: a `GameWalk` that offers nothing reaches the person's first decision, and stops there as `stuck` at step 0, in Hearthstone, MTG, Pokémon and Cats. No archive was written. Only SCP's `settle` and offers are built and tested here.

## Where this differs from the brief

- **`GameWalk.running()` is added.** The walk must set SCP's `BOT_ACTION_PAUSE_S` to 0 while it runs and put it back afterwards. The command loads only `WALK`, so the protocol needs one place to do that.
- **`/start` is not awaited.** It runs as a task beside the walk; see "How the walk waits". The brief's suggestion assumed `/start` returns. With the ASGI transport it returns only when its background task ends, which in a game whose loop waits on the person happens only at game over.
- **The push listener is installed before `/start`,** so the opening board push is kept.
- **The corpus test compares the decompressed JSON text,** not the gzip bytes. A guess, not tested: a machine whose zlib build compresses differently would give different bytes for equal JSON. On this Mac, proof 3 shows the gzip bytes equal too.
- **More faults are tested than the brief's six:** `accepted_disabled`, `stuck`, and a setup fault caught by the finished-session check.
- **`end` has two more fields,** `refusals` and `turn`.
- **The corpus has four seeds** (61, 4, 45, 5), not two. They are 334 KB in all, under the 1 MB guess. Seed 52 is not among them; see step 0.

## What this brief asked that I did not do

Nothing.

## Breaks met that belong to another unit

- **The SCP client state leaks face-down cards in the generic `battlefield` list.** The list names the Foundation's face-down cards to an Insurgency viewer, while the `scp` board shows `[FACE-DOWN]`. A probe after one face-down install:

  ```
  install: True facedown: True
  scp board to the Insurgency: ['[FACE-DOWN]']
  generic battlefield to the Insurgency: ['SCP-2451 Sentient Lockbox']
  ```

  No route seats a person as the Insurgency yet, so no person sees this today, and the bot reads no client state. Owners: `session.get_client_state` is MTG-7's file this wave; the dead fields are SRV-3's (W5); SCP-8 seats a person as the Insurgency and needs this fixed first.
- **The SCP state carries generic lists the SCP client never reads.** The generic `battlefield` and `graveyard` lists are 74 KB of a 94 KB late SCP state (seed 1, the last state). No SCP client file reads either list (a search of `useSCPGame.ts`, `SCPGameView.tsx` and `SCPBoard.tsx` for `battlefield` and `graveyard` finds nothing). Dropping them for SCP would make that state about a fifth of its size, and the corpus and each push with it. For SRV-3, or SCP-5.
- **SCP-4's walk test is covered only in part.** This walk covers its seeded loop, one enabled entry accepted per decision, through the routes, and adds the disabled entries. It does not cover the test's other checks:
  - the bot's and a spectator's `legal` is `[]`;
  - every entry's `request` maps back to its `id` through `to_action`;
  - each entry's key set.

  So `test_legal_lists_the_persons_offered_actions_and_each_request_sends_its_action` stays. SCP-5 or T3 may cut its loop down to those checks.
- **`tests/test_scp_actions.py::test_fork_is_independent_and_cheap` has a 15 ms wall-clock bound that fails on a loaded box.** It failed 3 of 4 times on the shared Linux box, and it passes here (proof 9). It is the same class as `test_bench`'s flake under load, which is T4's this wave. The file is the SCP track's: SCP-6 owns its `scp_digest` this wave. Either could measure the fork against a baseline in the same process, or mark the bound as a local-only check.
- **PLAN §4.2, "Recordings".** It already holds the sentence that names the corpus (the wave-4 checker's), and it matches the unit as built: "PLAY-1's corpus (`tests/fixtures/corpus/<game>/`, written by `python3 -m tests.play.walk <game> --seed <n> ... --write`) is a recording too: a unit that changes what a game sends walks it to scratch (`--out`), names each difference, and leaves `--write` to the wave's integration. Only the unit that creates a game's folder commits its first corpus (PLAY-1 for SCP)." One sentence could follow it: "The corpus test compares each file's JSON with a fresh walk, so it fails on any change to what the person is sent, the bot's play included."
