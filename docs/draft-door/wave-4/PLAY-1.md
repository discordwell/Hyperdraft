# PLAY-1: A seeded walk through each game's server, first on SCP, and the corpus of what a person sees

Wave 4. Needs SCP-4 (wave 3, merged): its `scp.legal` lists each action the person may take, with the request that sends it. Later units that build on this one: SCP-5 and CATS-8 (wave 5), the first boards to render a corpus and turn on the word budget; then every other board unit that adds `tests/play/test_walk_<game>.py` and `frontend/src/test/corpus/<game>.test.tsx` (PKM-7, DEP-9, FIN-8, HS-10, MTG-14, YGO-12, CLK-8 and MC-13). Plan: `docs/draft-door/PLAN.md` §4.6, row PLAY-1, and §4.9 item 135. Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed and for what happens in a game to be made clear. His standing rule is that gameplay is tested headless and graphics apart, with the whole-game browser run last, and he does not playtest for defects (PLAN §7). So each game needs a check that plays a person's side through the real server and fails on the breaks a person would meet. It also needs a record of every screen state that person was sent, so the client can be rendered and counted without a browser. This unit builds that check as a helper every game uses, proves it on SCP, and commits SCP's first corpus.

What a caller sees when it is done:

- **`tests/play/walk.py`** walks one seeded match per call. A scripted person plays against the bot through the match routes (`POST /api/match/create`, `/start`, `/action`, `GET /state`). At each of the person's decisions the walk picks one enabled offered action with a seeded RNG and sends it. It also sends one disabled offered action. The walk fails, naming the step, the request and the rule broken, on any of these:
  - the server refuses an action it offered as enabled;
  - a refusal has no reason or a generic one;
  - a refusal changes the person's state or the log;
  - a success changes neither the person's state nor the log;
  - an exception: an HTTP 5xx, an exception raised in the walk, an ERROR record from the server, or a session that finishes while its game is not over;
  - the person's turn offers no enabled action (the walk is stuck);
  - the game has not ended within N of the person's actions.
- **A new game joins by one file.** A board unit adds its own `tests/play/test_walk_<game>.py`, which defines how its game lists offers and waits for the bot. It never edits `walk.py`, so board units of one wave never share a file.
- **`tests/fixtures/corpus/scp/`** holds every client state the SCP person was sent in the corpus walks: the answer to each request, the state read at each decision, and each state pushed during the bot's turn. Ids are renumbered and clocks are fixed, so the same seed gives the same bytes on any machine. A test fails when the committed corpus differs from a fresh walk. SCP-5 renders it in wave 5.
- **No game plays differently.** This unit adds tests and a fixture folder. It changes no source file.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.3: `legal` returns disabled actions with their reason, and the client reads the same list;
  - §2.1: the proof rule, and why "identical" means id-free;
  - §3.2: the text rule and its check, which runs over this corpus;
  - §3.3, items 1-3;
  - §4.2: "Machine", "Proof words", "A test that fails at the base", "Recordings", "New test files" and "A tool names no generated path";
  - §4.3: the rows for `tests/server/snapshot_recorder.py`, `scripts/ci_quick.sh`, `pytest.ini` and `tests/conftest.py` (T4's this wave);
  - §4.6, rows PLAY-1 and T4; §4.7, rows SCP-5, SCP-6 and CATS-8;
  - §4.9, item 135; §4.10's closing paragraph ("Wave 3 also did parts of later rows").
- `docs/draft-door/tests.md` §4.2 (layer 1, the server walk, and layer 2, the corpus renders) and §4.3 (the word count over the corpus renders).
- Reports:
  - `wave-3/reports/SCP-4.md`: "What a player or a caller sees now", and "As built" (the decision-answer table, `to_action`'s mapping, a `legal` entry; lines 231-286); "Where this differs from the brief" (the 0.4 s pause, lines 373-377).
  - `wave-2/reports/SRV-2.md`: "The answer contract as built" (lines 147-156), for what a refusal carries.
  - `wave-2/reports/FE-1.md` line 143 (open item 135).
  - `wave-1/reports/SRV-1.md`: "The recorder" (lines 41-90): how a client state is recorded id-free.
- The code at `aeefe21f6`:
  - `src/server/modes/scp.py`:
    - `BOT_ACTION_PAUSE_S` (`:47`), `bot_turn` (`:61-63`);
    - `to_action` and `to_request` (`:102-136`), `_legal` (`:139-147`);
    - `_pause` (`:183-187`), `_play_bot_turn` (`:190-205`): it logs and swallows a bot exception at `:196-202`;
    - `setup_game` (`:417-459`), `run_game_loop` (`:462-480`), `handle_action` (`:483-510`), `client_fields` (`:530`).
  - `src/server/routes/match.py`:
    - `create_match` (`:259`) and its SCP branch (`:625-642`: `player_deck_id` picks the person's Foundation deck, `ai_deck_id` the bot's Insurgency deck);
    - `start_match` (`:921-941`) and `run_game_session` (`:944-981`), which prints and swallows an exception and sets `is_finished`;
    - `get_match_state` (`:1133-1148`), `submit_action` (`:1151-1216`): a game already over is an HTTP 400 (`:1165-1167`), a refusal passes the engine's message through (`:1173-1179`), and a success answers "Action processed" (`:1213`).
  - `src/server/main.py:276` (`app`) and `:293` (the match router under `/api`).
  - `src/server/modes/base.py:163-169`: `broadcast_state` sends `state.model_dump()` to `session.on_state_change`, which only `main.py:117` sets (a socket).
  - `src/server/models.py`: `CreateMatchRequest` (`:148-167`), `GameLogEntry.timestamp` (`:479`), `GameStateResponse` (`:489`), `ActionResultResponse` (`:581-586`).
  - `src/engine/scp.py`: `setup_scp_game` (`:1297-1315`) deals with `rng or game_rng(game.state)` (`:1305`).
  - `src/ai/core/fork.py`: `renumber` (`:152`). `game_ids` (`:146`) counts zone names as ids, so do not use it for the corpus: it would renumber every `"battlefield"` in a state.
  - `tests/server/snapshot_recorder.py`: `_collect_ids` (`:131-143`) is the id list the recordings use, and `_blank_clock` (`:97-103`). This is T4's file this wave: read it, but do not import it.
  - `tests/test_scp_server_turns.py`: `_suppress_ultra_subprocess_spawn` (`:30-36`), `settle` (`:53-57`), and the walk this unit grows from, `test_legal_lists_the_persons_offered_actions_and_each_request_sends_its_action` (`:371-399`).
  - `tests/conftest.py:35-37`: the rule that already gives `play/test_walk_<game>.py` to its game.
  - `frontend/src/test/wordsAtRest.ts:78`: the text walk over `childNodes`.

## Files you own

- New: `tests/play/walk.py`.
- New: `tests/play/test_walk_scp.py`.
- New: the files under `tests/fixtures/corpus/scp/`.
- Your report: `docs/draft-door/wave-4/reports/PLAY-1.md`.

Add no `__init__.py` in `tests/play/`. `tests/` is not a package, and the recorder is reached as `tests.server.snapshot_recorder` the same way.

## Scope against the plan's row

- **The walk sends one disabled offer at each decision.** The row lists "a refusal with no reason" as a failure. The server refuses only what it does not offer as enabled, so the walk must send something it may refuse. A disabled entry of `legal` is the request the client would send if the person clicked a greyed-out control.
- **A stuck turn fails.** A person whose turn offers no enabled action cannot go on. The walk reports this as its own failure rather than as "no end".
- **The committed corpus is compared with a fresh walk.** The corpus is only worth its renders while it is what the server sends. That makes it a recording under PLAN §4.2: after this unit, a unit that changes what SCP sends records it to scratch, names each difference, and leaves the re-recording to the wave's integration. This unit commits the first corpus, since the folder is new and no other wave-4 unit writes it. The wave-4 checker added `tests/fixtures/corpus/<game>/` and the walk's `--write` to PLAN §4.2's "Recordings", and a §4.3 row; your report need not propose it.
- **Open item 135 is met by the corpus's documentation.** This unit owns no frontend file. The corpus tests are the board units'. `walk.py`'s docstring tells them how to read text (step 1.6).

## Do not touch

- `src/**`. If the walk finds a break in SCP, report it and mark that check `xfail(strict=True)`, naming the break and the unit that owns the file (Proofs, item 1). SCP's files this wave:
  - `src/server/modes/scp.py` has no wave-4 owner and is SCP-5's in wave 5;
  - `src/ai/scp/*`, `scp.py`'s `game_rng` and `fork.py`'s `state_digest` are SCP-6's;
  - `src/server/session.py` is MTG-7's.
- `tests/test_scp_server_turns.py` and every other `tests/test_scp_*.py` (the SCP track's). SCP-4's walk test stays.
- `tests/server/snapshot_recorder.py`, `tests/server/test_client_state_snapshots.py`, `tests/conftest.py`, `pytest.ini`, `scripts/ci_quick.sh` (T4's this wave), and `tests/fixtures/client_state/*`.
- Every frontend file. Do not commit the scratch vitest of step 0.4.

## Change

Do the steps in this order, and commit each green step on its own.

### Step 0. Reproduce at the base

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp*.py tests/server tests/ai/scp` and keep the output.
2. Record SCP's client state to scratch: `python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.base.json`.
3. Check the walk's premises in-process, as the brief writer did at `aeefe21f6` with two scratch scripts (`play1_probe.py` and `play1_disabled.py`, under `hd/w4/_plan/` in the run's scratch folder). Each script set `session.game.state.rng_seed` before `setup_game`, used SCP-4's weights (contain 20, advance 6, end turn 0.5, others 1), and drove `session.handle_action` directly. Expect:

   | Probe | At `aeefe21f6` |
   |---|---|
   | 12 walks, 2 seeds for each of the 6 Foundation decks, to game over | all 12 ended, after 7 to 46 of the person's actions (turns 5 to 24); the bot Insurgency won 11 |
   | every disabled `legal` entry of 6 walks, sent through `handle_action` | 564 sent; each was refused with its own `disabled_reason`; none changed the person's client state or the log length |
   | SCP-4's walk test (`test_scp_server_turns.py:371`) | `1 passed`, 0.12 s for 48 decisions |

4. **Open item 135** (FE-1): in your worktree, with `frontend/node_modules` linked to hd-bots' packages, write a scratch vitest in `frontend/src/test/`. It renders `<p>two words</p>` and counts the text nodes found by `document.createTreeWalker(root, NodeFilter.SHOW_TEXT)` and by a `childNodes` walk. Run it with a `cacheDir` outside hd-bots, as `scripts/ci_quick.sh:188-201` writes one; PLAN §4.2, "Machine", says why. Expect 0 and 1. Paste the output, then delete the file. Never commit it, and never let Vite write into `hd-bots/frontend/node_modules/.vite`.

### Step 1. The walk (`tests/play/walk.py`)

The names below are fixed, so that later briefs can cite them. Fields and internals are yours.

```python
@dataclass(frozen=True)
class Offer:                     # one action the person is offered, as the client would send it
    id: str
    label: str
    disabled_reason: str | None
    route: str                   # "action" or "choice": the POST it goes to under /api/match/{id}/
    body: dict                   # the JSON body, player_id included

class GameWalk(Protocol):        # one per game, defined in tests/play/test_walk_<game>.py as WALK
    game_mode: str
    max_actions: int             # N: a walk with no end after N of the person's requests fails
    exact_reasons: bool          # a refused disabled offer answers its disabled_reason word for word
    def create_body(self, seed: int) -> dict      # the POST /create body (the decks this seed plays)
    def prepare(self, session, seed: int) -> None # after /create, before /start: seed the state
    def offers(self, state: dict, seat: str) -> list[Offer]
    async def settle(self, session) -> None       # until the person decides or the game is over
    def weight(self, offer: Offer) -> float       # the seeded choice's bias

class WalkFault(AssertionError): ...  # .kind, .step, .offer, .detail
async def walk(game: GameWalk, seed: int) -> WalkResult  # the states sent, the steps, the end
```

1. **The routes.** Drive the real app, `src.server.main.app`, through `httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test")` (httpx 0.28.0 here). Everything then runs in one event loop: the requests, `/start`'s background task, and the bot turn SCP's End Turn leaves running. So `settle` can await the bot turn. A synchronous `TestClient` runs the app in another thread, and the walk could then only poll. This is a suggestion; if you use something else, say why. Reach into the session (`session_manager.get_session(match_id)`) only for `prepare`, `settle`, the push listener and the ids, never to make a move.
2. **One walk.**
   - `POST /create` with `game.create_body(seed)`, then `game.prepare(session, seed)`, then `POST /start`.
   - Install a push listener on `session.on_state_change` that keeps the states pushed to the person.
   - Then loop until the game is over:
     - `GET /state?player_id=<person>`, then `game.offers(...)`;
     - if any offer is disabled, send one, chosen by the walk's RNG;
     - send one enabled offer, chosen by `weight`;
     - `await game.settle(session)`.
   - The walk's RNG is `random.Random(seed)`. It never touches the global `random`.
   - Remove the session at the end (`await session_manager.remove_session(...)`), on a fault too.
3. **The checks.** Each raises `WalkFault` with one of these kinds:

   | Kind | When |
   |---|---|
   | `refused_offer` | an enabled offer answers `success: false` |
   | `reasonless_refusal` | a refusal's message is empty, blank or generic: one of a short list you keep in `walk.py`, starting with SRV-2's "The game did not take the move", "Action accepted", "Action processed" and SCP's "Unknown action"; with `exact_reasons`, any message other than the offer's `disabled_reason` |
   | `refusal_changed_state` | after a refusal, the person's state (from `GET /state`, clocks zeroed) or the log length differs from before |
   | `no_change` | after an accepted offer and `settle`, the person's state and the log are both as before |
   | `exception` | an HTTP status of 500 or more; an exception in the walk; a log record at ERROR or above from any logger while the walk runs (catch them with a handler on the root logger; `_play_bot_turn` logs and swallows a bot fault at `modes/scp.py:196-202`); `session.is_finished` while the game is not over (`run_game_session` swallows a setup fault, `match.py:944-953`) |
   | `stuck` | the person decides, the game is not over, and no offer is enabled |
   | `no_end` | `max_actions` of the person's requests sent and the game not over |

   A disabled offer that the server accepts is a `refused_offer`'s mirror. Report it as kind `accepted_disabled`: the client would grey out a move the server takes.
4. **The states a person is sent.** Keep three kinds of state, each with its step and with what sent it:
   - the `new_state` of each accepted answer (`answer`);
   - the state read at each decision (`state`);
   - each state pushed to the person (`push`).

   Store each as the JSON the client receives: `model_dump(mode="json")` for a push, the body for an answer or a read. Drop a state equal to the one kept just before it.
5. **Id-free and clock-free.** Renumber each walk's states with `src.ai.core.fork.renumber`. Use the ids the recorder counts (`snapshot_recorder.py:131-143`): the session id, the players, the objects, the interceptors, the stack items and the pending choice. Collect them at every step. Do not count zone names. Set every `game_log[].timestamp` to `0`, a number, so a client that formats it does not meet a string.
6. **The corpus file and its contract.** One gzip file per seed, `tests/fixtures/corpus/<game>/seed-<n>.json.gz`, written with `mtime=0` and compact JSON, as `snapshot_recorder.write_fixture` does (`:956-962`), so equal walks are equal bytes. Its JSON:

   ```json
   {"game": "scp", "seed": 3, "create": {"...": "the /create body"}, "person": "#2",
    "states": [{"step": 0, "source": "state", "offer": null, "state": {"...": "GameStateResponse"}}],
    "end": {"over": true, "winner": "#3", "actions": 27}}
   ```

   `walk.py`'s module docstring states this contract, in words a board unit can follow:
   - where the files are, and the fields above;
   - that ids are renumbered and clocks are 0;
   - that the file is read in Node with `zlib.gunzipSync(fs.readFileSync(path))`;
   - that a corpus test reads text by walking `childNodes`, as `frontend/src/test/wordsAtRest.ts:78` does, because happy-dom 15's `document.createTreeWalker(root, NodeFilter.SHOW_TEXT)` returns no text nodes here (open item 135, step 0.4).
7. **The command.** `python3 -m tests.play.walk <game> --seed <n> [--seed <n> ...] (--out <dir> | --write)`. It loads `WALK` from `tests.play.test_walk_<game>`. `--write` replaces the game's corpus folder. `--out` writes the same files elsewhere. Keep each `test_walk_<game>.py` free of import side effects: pytest imports it as `test_walk_scp` and the command imports it as `tests.play.test_walk_scp`.

### Step 2. SCP's walk (`tests/play/test_walk_scp.py`)

1. **`WALK`:**
   - `game_mode` is `"scp"`. The person is seat 0, the Foundation; no route seats a person as the Insurgency yet (SCP-8).
   - `create_body` gives `player_deck_id` from `SCP_FOUNDATION_DECKS` and `ai_deck_id` from `SCP_INSURGENCY_DECKS`, chosen by the seed, so the test's seeds cover the 6 Foundation and the 4 Insurgency decks.
   - `prepare` sets `session.game.state.rng_seed = seed`. The deal then reads the state's RNG (`scp.py:1305`), so the walk does not depend on the global `random` or on SCP-6's change to `game_rng`'s fallback.
   - `offers` maps each `state["scp"]["legal"]` entry to an `Offer` on the `action` route, with body `{"player_id": <person>, **entry["request"]}`.
   - `settle` awaits `bot_turn(session)` when it is not done.
   - `weight` uses SCP-4's weights.
   - `exact_reasons` is true: SCP-4 makes the verb and `apply` give one reason, and step 0.3 found every refusal word for word.
   - `max_actions` is about three times the longest walk you measure over the test's seeds; step 0.3 found 46. Record the number and how you chose it.
   - The walk sets `scp_mode.BOT_ACTION_PAUSE_S` to 0 while it runs and puts it back after. Its push listener makes the server pause 0.4 s before each bot action (`modes/scp.py:183-187`).
2. **Tests:**
   - one walk per seed over at least 6 seeds, one for each Foundation deck, each with no fault;
   - the committed corpus equals a fresh walk of its seeds (step 3);
   - the planted faults below.
3. **Planted faults.** Each monkeypatches the SCP server inside the test and asserts the walk raises `WalkFault` of that kind:
   - `reasonless_refusal`: `SCPModeAdapter.handle_action` answers `(False, "")` for a disabled offer. The row names this one.
   - `refused_offer`: it answers `(False, "Not now")` for the third enabled offer.
   - `no_change`: it answers `(True, "Action accepted")` for one enabled offer without applying it.
   - `refusal_changed_state`: for a disabled offer, it first applies one of the decision's enabled actions through `scp_actions.apply`, then answers `(False, <the offer's disabled_reason>)`.
   - `exception`: the bot's `act` raises once. The server logs it at `modes/scp.py:197` and carries on.
   - `no_end`: `max_actions` is set to 3.

### Step 3. SCP's first corpus

1. Choose the corpus seeds: at least 2, among them one the Foundation wins. In step 0.3, seed 52 on `SCP_blacksite_interrogation`, against the default Insurgency deck, did at turn 5. Keep the corpus under 1 MB gzipped in all, which is a guess at what the repository should carry. The recording `client_state/scp.json.gz` holds 32 states in 13.8 KB.
2. Run `python3 -m tests.play.walk scp --seed ... --write` and commit `tests/fixtures/corpus/scp/`.
3. The corpus test runs the same seeds and compares the whole files. On a difference it names the seed, the first differing state, and the path inside it (`first_difference` in the recorder is a model to copy, not to import), and says how to re-record.

## Open items the planner gave this unit

Reproduce each first.

| # | Item | Found by | Where |
|---|---|---|---|
| §4.9 135 | happy-dom 15's `createTreeWalker` returns no text nodes | FE-1 | step 0.4 reproduces it; step 1.6 documents the `childNodes` walk for every corpus test |
| §4.10 closing | SCP-4's walk already sends one offered request per decision | wave-3 closer | the row loses that part; this unit builds the helper from it (step 1) and leaves SCP-4's test where it is |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **The walk passes on SCP.** `python3 -m pytest -q -p no:cacheprovider tests/play` passes. Give the time and, per seed, the person's actions, the states kept, and the winner. If a seed meets a real break, do not fix it. Keep that seed's test as `xfail(strict=True)` with the fault's kind, step and request, and name the unit that owns the file (SCP-5 for `modes/scp.py`, SCP-6 for its files). List it first in the report.
2. **Each check bites.** Each planted-fault test passes. Then, in a scratch edit of `walk.py`, remove the reason check: the `reasonless_refusal` test fails. Restore it with `git checkout -- tests/play/walk.py`. Do the same for `no_change` and `exception`. Paste the three failing runs.
3. **Same seed, same bytes, on any machine.** `python3 -m tests.play.walk scp --seed <a corpus seed> --out <scratch>/h1` under `PYTHONHASHSEED=1`, and again into `<scratch>/h2` under `PYTHONHASHSEED=2`. `cmp` prints nothing, and both equal the committed file. If the run's prompt gives access to the Linux suite box (the coordinator's `hd/remote_suite.sh`, in the run's scratch folder, shows how a commit is pushed there), run `tests/play` there too and give the result. Four recorded games already play differently there (T4's item).
4. **Node reads the corpus.** `node -e "const z=require('zlib'),f=require('fs');const c=JSON.parse(z.gunzipSync(f.readFileSync(process.argv[1])));console.log(c.game,c.seed,c.states.length,c.end.over)" tests/fixtures/corpus/scp/seed-<n>.json.gz` prints the game, the seed, the state count and `true`.
5. **The ids are renumbered and the zone names are not.** A test, or a one-line check in the report: no raw id the walk collected (step 1.5) appears anywhere in the corpus, and `"battlefield"` and the other zone names appear as they are.
6. **The domain.** `scripts/ci_quick.sh --base <wave base> --plan scp` prints `domain: scp` and lists `tests/play/test_walk_scp.py` (`tests/conftest.py:36`). Without `--base` it escalates to `full`, since this branch is far from `origin/main` (PLAN §4.2, "Proof words"). `scripts/ci_quick.sh --base <wave base> scp` runs it and passes.
7. **Nothing else plays differently.** `python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.head.json` equals step 0.2's file. `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[scp]` passes.
8. **No new lint.** `ruff check --select F --output-format concise tests/play` reports nothing.
9. **suite_diff** (PLAN §2.1), with the base files the run's prompt names. The only allowed differences are your new ids, all passed, or a strict xfail of proof 1. Rerun any other differing id twice at the base and twice at your head. One whose outcome changes between runs of one commit is flaky: list it, and it does not count.

## What must not change

- Every source file. Every recording. Every existing test's outcome.
- The SCP server's own pause in a live match: the walk restores `BOT_ACTION_PAUSE_S`.

## Recordings

This unit changes no code under `src`, so the ten client-state recordings and the Depths event log are unchanged (proof 7). It commits the first SCP corpus. From the next unit on, `tests/fixtures/corpus/scp/` follows PLAN §4.2's rule for recordings: a unit records to scratch with `--out`, names each difference with its cause, lists the corpus test's id as changed on purpose, and commits nothing; the wave's integration re-records with `--write`. Say this in `walk.py`'s docstring as well.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names: wave 3 merged on `hd-bots`, `aeefe21f6`. Work in your own git worktree. In a sparse checkout, include `src tests scripts docs prompts frontend/src .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a planted-fault run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process. Vitest through a linked `node_modules` must not write into another checkout's Vite cache (PLAN §4.2), and this vitest (2.1.9) refuses `--maxWorkers` without `--minWorkers`.
- **Bugs.** A real bug you find in SCP is reported with its reproduction and a strict xfail, not fixed (proof 1).
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and logs in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files added, with their lines, and the corpus's file sizes.
- Each proof: the command and the last lines of its output.
- Step 0's table filled in again at your head, through the routes, and step 0.4's vitest output.
- As built:
  - `Offer`, `GameWalk`, `WalkFault`'s kinds, `walk`'s signature and the command line;
  - the list of generic refusal messages;
  - how the walk waits, and how it catches an ERROR record;
  - the corpus contract as the docstring states it.
- Per seed: the decks, the person's actions, the disabled offers sent, the states kept by source, the winner and the turn.
- `max_actions` for SCP and how it was chosen.
- Every test id added, with its outcome.
- What a board unit writes to add its game: the `WALK` fields it fills, and where its pending choices go.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include whether SCP-4's `test_legal_lists_the_persons_offered_actions_and_each_request_sends_its_action` is now covered by this walk (for SCP-5 or T3), and the sentence for PLAN §4.2's "Recordings" that names the corpus.
