# CORE-2: The ladder harness, first on SCP

Wave 2. Needs CORE-1 (wave 1, merged). Runs beside SCP-3, which changes `src/engine/scp.py` and `scp_turn.py` this wave; the two share no file. Later units that build on it:

- CORE-3 (wave 3) owns `src/ai/core/*` next and may widen the bench for the planner.
- CATS-6 and CATS-7 add the first port-driven registry and run the first bar.
- SCP-6 and SCP-7 add the new SCP bots to the registry this unit writes; SCP-8 retires `scripts/play/scp_tournament.py` onto it.
- Every other game's bar and swap unit adds `src/ai/<game>/registry.py` and moves its old tournament loop onto `scripts/ladder.py`.

Plan: `docs/draft-door/PLAN.md` §1.10 and §4.6 row CORE-2. Brief written 2026-12-13. Line numbers are at `2ecfae5aa` (hd-bots with wave 1 merged).

## Goal

The owner asked for a good bot per game, and his standing word is to balance against the strongest player and to judge on evidence. Today no number about a bot can be trusted: every game measures with its own loop, seats are not paired, several loops cut games by wall clock, and one runner reseeds itself by `hash()` (`ai-core.md §4`; `tests.md §3`). Unchanged decks swing ±18 points between identical runs.

This unit builds the one harness every later bot is judged by, and proves it on SCP, whose games are deterministic and cost about 0.01 s each.

When it is done, a caller sees this:

- `python3 scripts/ladder.py run --game scp --a legacy --b legacy-easy --pairs 200` plays 200 seed pairs. Each pair is one deal played twice with the bots swapped. It prints the paired win share of `--a` with a 95% bootstrap interval, the four outcome counts (win, loss, draw at cap, error), the share per deck, how often each card was played, and milliseconds per bot call at p50 and p95. It writes the same as JSON, including the `{set_summary, matchup, card_scores}` shape that `scripts/new_set/balance_loop.py` reads.
- `python3 scripts/ladder.py bar ...` prints a pass or fail for each criterion of PLAN §1.10 that a run can decide, and exits non-zero on a fail.
- `python3 scripts/ladder.py ladder ...` checks that a list of rungs is ordered by strength and fails on an inversion.
- The same command gives the same games and the same numbers in any process, under any `PYTHONHASHSEED`, however loaded the machine is. No clock decides anything.
- No game plays differently. This unit adds files only.

## Read first

- PLAN §1.10 whole (the harness, the rungs, the bar and why 200 pairs), §1.2 (the `bench.py` and `registry.py` rows), §1.3 (`GamePort`), §2.1 ("identical" means id-free), §4.2, §4.3 (the `src/ai/core/*` row), §4.6 row CORE-2.
- `ai-core.md` §4 (how bots are measured today) and §7.5 (the harness it asks for); `tests.md` §3 ("Seeds that are not fixed", "Wall-clock caps change outcomes") and §4.1.
- `wave-1/reports/CORE-1.md`: what `src/ai/core` gives a caller, and the renumbering choices.
- `wave-2/SCP-3.md`, "Change" step 1 and "Recordings": SCP's RNG moves onto the state this wave, beside you.
- The core, at `2ecfae5aa`:
  - `src/ai/core/seeds.py:17-22` (`seed_for`, `bot_rng`); `src/ai/core/port.py:24-118` (`Decision`, `Action`, `Result`, `Outcome`, `GamePort`); `src/ai/core/fork.py:127-179` (`game_ids`, `renumber`).
  - `tests/ai/core/test_seeds.py:32-45`: an AST scan that fails if any file in `src/ai/core/` uses `random.<anything but Random>` or `from random import <anything but Random>`. `bench.py` lives there.
  - `tests/ai/core/test_fork.py:107-111`: `import src.ai.core` must load no `src.server` module.
- SCP, at `2ecfae5aa`:
  - `scripts/play/scp_tournament.py:35-88`: today's loop. It seeds the global `random` (`:37`), because in-game choices draw from it (`src/engine/scp.py:707, 743, 850, 1069`), and passes `rng=random.Random(seed)` to the deal (`:46`).
  - `tests/test_scp_selfplay.py:25-60`: the same loop, counting events.
  - `src/engine/scp.py:1076-1113` (`setup_scp_game`: shuffles with the `rng` it is given; Foundation moves first, `:1111-1113`); `src/engine/scp_turn.py:33-97` (`run_turn` plays one half-turn).
  - `src/ai/scp_adapter.py:139-160` (`SCPAIAdapter.take_turn`, one call per half-turn, at most 24 actions) and `:510-517` (`DispatchSCPAIAdapter`, one adapter per seat). The tiers are `easy`, `medium` and `hard` (`:22`).
  - `src/cards/scp/decks.py:286-311`: 6 Foundation decks and 4 Insurgency decks, so 24 pairings.
  - `src/engine/types.py:696-708`: the SCP event types. `SCP_INSTALL` carries `object_id` for every card played, one-shots included (`scp.py:504-506`); `SCP_ACTIVATE` for every ability used; `SCP_WIN` carries `winner` and `reason`.
  - `docs/draft-door/games/scp.md` §3.3 (measurement and speed today).
- The balance-loop shape: `scripts/new_set/balance_loop.py:268-330` (`analyze_round`, the reader), `scripts/new_set/coverage.py:81-130` (a key is `<deck label>::<card name>`; a deck label `SCP_<name>` belongs to set `SCP`), and `scripts/play/custom_set_tournament.py:1351-1447` (today's writer; the per-card fields are at `:500-515`).

## Files you own

New: `src/ai/core/bench.py`, `scripts/ladder.py`, `src/ai/scp/__init__.py` (empty), `src/ai/scp/registry.py`, `tests/ai/core/test_bench.py`.

`src/ai/scp/__init__.py` is not in the plan's row. The registry needs a package; SCP-6 owns `src/ai/scp/*` from wave 4.

## Do not touch

- `src/ai/core/{__init__,port,fork,seeds,budget}.py`. They are CORE-1's; T2 edits `fork.py`'s `renumber` this wave. Import `bench` as `src.ai.core.bench`.
- `src/engine/**`. SCP-3 owns `scp.py` and `scp_turn.py` this wave.
- `src/ai/scp_adapter.py`, `scripts/play/scp_tournament.py`, `tests/test_scp*.py`. SCP-8 retires the old loop once the new bots pass.
- `src/ai/__init__.py`, `requirements-server.txt`. Add no dependency: the statistics below need only `math` and `random.Random`.

## The harness, as it must behave

Write the shapes first, in `bench.py`'s module docstring, because nine more registries will follow them.

**A registry** is the one module per game the bench imports by name (`src.ai.<game>.registry`, found with `importlib`; `bench.py` imports no game). It gives:

| Member | What it is |
|---|---|
| `GAME` | the name `--game` takes (`"scp"`) |
| `CAPS` | `Caps(turns, decisions)`; the registry's docstring says how they were set |
| `pairings()` | every served deck pairing, seat-0 deck first. For SCP: each (Foundation deck, Insurgency deck) |
| `deck_list(deck)` | the deck's card names, one per copy |
| `BOTS` | rung label → a factory `(bot seed, deck) -> bot`. A bot may know the deck it pilots (PLAN §1.5 allows one weight set per deck plan) |
| `build_match(seed, deck_a, deck_b, bot_a, bot_b)` | a ready game: seat 0 plays `deck_a` with `bot_a`, seat 1 `deck_b` with `bot_b` (PLAN §1.2) |
| `play(game, caps, meter)` | plays to the end or a cap. Returns the winner's seat index or `None`, the cause, the turn count and the bot calls per seat. It times every bot call through `meter` |
| `casts(game)`, `in_play(game)` | per seat: card name → times played; card names on the board at the end |
| `digest(game)` | an id-free digest of the game's event log |

The bench's run function takes each bot as a label from `BOTS` or as a factory with a label, so a test can plant a bot without editing the registry.

**Seeds and pairs.**

- The deal of pair `index` of pairing `(X, Y)` comes from `seed_for(run_seed, f"{game}:{X}|{Y}", index)`. Bot labels never enter it, so every run with the same `--run-seed` plays the same deals, whichever bots sit down. A bot's own seed is `seed_for(run_seed, f"{game}:{X}|{Y}:seat{k}", index)`.
- A pair is two games on one deal: bot A in seat 0 and bot B in seat 1, then bot B in seat 0 and bot A in seat 1. Decks stay in their seats, so A pilots both decks. In SCP the seats are the factions: A plays Foundation X, then Insurgency Y.
- `--pairs N` spreads pairs over the pairings in a fixed order: pair `k` is pairing `k mod P`, index `k div P`. Each game is keyed by `(pairing, index, which game of the pair)`, so a later process pool changes no result. No pool is built here.

**Caps and outcomes.**

- A game ends at its end, at `CAPS.turns`, or at `CAPS.decisions` bot calls, whichever comes first. A cap is a draw at cap, with the cap named as the cause.
- An exception is an error, with its traceback. Any error makes the run exit non-zero, and an error is never scored as a win, loss or draw.
- From bot A's side each game is a win (1 point), a loss (0) or a draw (0.5). A's pair score is the mean of its two games.

**Time.** A `Meter` the bench owns times each bot call with `time.perf_counter`, for the report only. No value it records reaches a game, an outcome or a verdict. A whole run's JSON, with the timing fields removed, is identical between two runs.

**Statistics**, all deterministic:

- Paired share: the mean of A's pair scores. Interval: a percentile bootstrap over pairs, 10,000 resamples drawn from `random.Random(seed_for(run_seed, "bootstrap", 0))`, the 2.5th and 97.5th percentiles.
- Per deck (criterion 2): deck d's score is the mean of A's pair scores over the pairs whose pairing holds d. Its p-value is an exact one-sided sign test that A is worse with d: over the pairs that hold d and do not score exactly 0.5, with `n_up` pairs above 0.5 and `n_down` below, `p = P(Binomial(n_up + n_down, 0.5) ≤ n_up)`, computed with `math.comb`. Then Holm over the served decks at α = 0.05: sort the p-values from smallest; the k-th (from 1) is rejected while `p ≤ 0.05 / (m − k + 1)`; stop at the first that is not. A rejected deck is flagged. A sign test because a pair score takes only five values and the test is exact with no new dependency.
- The ladder check: given rungs weakest first, each rung plays the one below it; the check fails, naming the pair, when the upper bound of the higher rung's share is below 0.50.

**The bar verdict** (PLAN §1.10), from the run of the new bot against `legacy`, plus the runs against random-legal and Regular when given:

- Criterion 1: at least 200 pairs, share ≥ 0.60, lower bound ≥ 0.55. A share from 0.58 to below 0.60 at fewer than 400 pairs prints "in the extension band" (the one declared extension of §1.10).
- Criterion 2: no deck flagged by the Holm test.
- Criterion 3, when those runs are given: share ≥ 0.95 against random-legal; share ≥ 0.55 with lower bound > 0.50 against Regular.
- Criterion 4 (the puzzles) prints "not judged here".
- Criterion 5: zero errors in every run given. The milliseconds per call are printed, not judged: the time budget belongs to the reference machine (ask 9).

**The port path.** No game has a port yet, but every later bot is port-driven, and from wave 3 this file is CORE-3's. So `bench.py` also gives:

- `play_port(game, port, bots, caps, meter)`: while `port.decision(game)` is not `None` and no cap is reached, ask the bot of that decision's seat for an action and `port.apply` it. A refused action is an error naming the action and the reason. A registry with a port calls it from its `play`.
- `RandomLegal(seat, rng)`: chooses uniformly among the enabled actions of `port.legal`.

**What `src/ai/core/bench.py` may not do:** call the global `random` (the AST scan), import `src.server` or any game module (use `importlib` on the registry name), or read a clock outside the `Meter`.

## Change

Commit after each step.

1. **Measure SCP's caps.** PLAN §1.10 sets the turn cap at 1.5 times the longest game measured. The note's figure (17 to 21 half-turns, `scp.md` §1 item 9) is too short. Probed while writing this brief: over `scp_tournament`'s seeds 1000 to 1024, all 24 pairings, each legacy tier playing both seats (600 games each), the longest finished game was 36 half-turns at easy, 44 at medium and 40 at hard. One medium game never ends (Black-Site Interrogation against Black Lodge Cell, seed 1014: it reaches the tournament's 200 cap). Reproduce the measurement, set `CAPS.turns` to `ceil(1.5 × longest finished game)` (66 by these numbers) and write the measurement into the registry's docstring. The legacy SCP bot is called once per half-turn, so set `CAPS.decisions` equal to `CAPS.turns` and say so there; that cap binds only for port-driven bots.
2. **`src/ai/scp/registry.py`.**
   - `BOTS`: `legacy` is today's `hard` tier, frozen under that name until SCP-8's swap (PLAN §1.10, "The rungs"); `legacy-medium` and `legacy-easy` are the other two tiers. Each is `SCPAIAdapter(<tier>)`. SCP has no random-legal rung until SCP-6 adds its port.
   - `build_match`: as `scp_tournament.play_game` does (`:37-53`): `random.seed(seed)`, `Game(mode="scp")`, the two players, `game.state.rng_seed = seed`, `setup_scp_game(..., rng=random.Random(seed))`, one adapter per seat behind `DispatchSCPAIAdapter`, both seats set as AI. The global seed keeps today's engine reproducible. `rng_seed` seeds SCP-3's state RNG once it merges (SCP-3 step 1); until then the engine never reads it. This file is outside `src/ai/core`, so the AST scan does not apply to it.
   - `play`: `run_turn` until the game is over or a cap; the winner from the `SCP_WIN` event; the cause is its `reason`. Wrap each seat's adapter so every `take_turn` call is counted and timed through `meter`.
   - `casts`: `SCP_INSTALL` events in `state.event_log`, by the played object's card name and owner. `in_play`: each seat's objects on the battlefield at the end, identities left out.
   - `digest`: the event log as `[type name, payload]` pairs, the payload made plain JSON first (an enum becomes its name, any other non-JSON value its type name), then `renumber(..., game_ids(game))` and sha256 of the compact JSON. Making it plain first keeps the digest the same under CORE-1's `renumber` and T2's merged one, which differ only on non-JSON values.
3. **`src/ai/core/bench.py`**, as described above, with the result JSON holding at least: the game, the run seed, the caps, the bot labels, one record per game (pairing, index, seed, bots by seat, outcome, cause, winner seat, turns, bot calls, casts, the digest, the error if any), the paired share and interval, the outcome counts, the per-deck scores with their p-values and flags, the fire census (per bot label: card → times played, and the cards of each served deck that label never played), the per-label p50 and p95, and `set_summary`, `matchup` and `card_scores` in `custom_set_tournament`'s field names.
4. **`scripts/ladder.py`**: the subcommands `run`, `bar` and `ladder`, each with `--help`. `run` takes `--game`, `--a`, `--b`, `--pairs`, `--run-seed` (default 1) and `--out`. `bar` takes `--vs-legacy` and optional `--vs-random` and `--vs-regular` result files. `ladder` takes `--game`, `--rungs` weakest first, `--pairs` and `--out`. A run with `--a` and `--b` the same label is the balance mode: both seats play one bot, and `set_summary` then measures decks.
5. **Record the runs** of Proof 9 and keep their JSON in your scratch folder.

## Open items

The planner placed no wave-1 item on CORE-2. Found while writing this brief, each to reproduce first and report, not fix:

- One legacy medium SCP game never ends (above). In the ladder it is a draw at cap, not an error. The brief checker placed it in PLAN §4.8: SCP-7's bot, or SCP-10's pool if no win stays reachable.
- SCP-3 found, writing its brief, that `src.ai.core.fork.state_digest` reads no SCP state (credits, AP, heat, cells, rez state, win counters). Your registry's `digest` hashes the event log instead, so your replay proof does not rest on it. Do not use `state_digest` as the SCP replay check.
- `scp.md` §1 item 9 gives 17 to 21 half-turns; the measured longest is 44.

## Proofs

Everything below is in `tests/ai/core/test_bench.py`, run with `PYTHONPATH=. python3 -m pytest -p no:cacheprovider tests/ai/core -q`, unless it says otherwise. The whole file should run in under a minute here.

1. **Replay.** Two subprocesses, one with `PYTHONHASHSEED=1` and one with `2`, each run 20 pairs of `legacy` against `legacy-easy` with one run seed and print every game's digest and outcome. The two outputs are identical. (Probed while writing: 40 legacy SCP games with ids renumbered gave the same digests under hash seeds 1 and 2.)
2. **Same run, same JSON.** Two runs of the same command in one process give equal JSON once the timing fields are removed.
3. **No clock in the path.** With `time.perf_counter` patched to jump by an hour per call, 5 pairs give the same outcomes and digests as without the patch.
4. **A planted inversion fails the gate.** Probed while writing (216 pairs each, legacy SCP bots): hard against easy 0.852, hard against medium 0.597, medium against easy 0.852, so the legacy ladder is ordered.
   - `legacy-easy` relabelled as the new Hard, run against `legacy` for 200 pairs: criterion 1 fails.
   - `ladder` over `legacy-medium, legacy, legacy-easy` (easy placed on top): the check fails and names the top pair. Over `legacy-easy, legacy-medium, legacy` it passes.
5. **Criterion 2's Holm test.**
   - On hand-made pair lists, with exact expected p-values and flags: a deck whose pairs all score 0 is flagged; a list where every deck is near 0.5 flags none; the Holm walk stops at the first deck it keeps (with p-values 0.01, 0.03 and 0.04 over three decks only the first is flagged, though 0.04 is below its own threshold of 0.05).
   - On SCP: the mirror (`legacy` against `legacy`, 200 pairs) flags no deck. Holm allows a mirror to flag a deck at most 5% of the time; if run seed 1 does, say so with its p-values and use run seed 2. A planted weak pilot, a test-only bot that plays `legacy` except that it takes no action while piloting `SCP_dr_light`, played against `legacy` for 200 pairs, flags `SCP_dr_light`. Report any other deck it flags.
6. **The balance-loop shape.** `analyze_round(result, set_label="SCP", archetypes=<the 10 deck names>, cycle=1)` on a balance-mode run returns no `error` and `cards_analyzed > 0`.
7. **The port path.** A toy game written in the test file (for example, take 1 or 2 from a pile, last take wins) with a `GamePort`: `play_port` with two `RandomLegal` bots ends every game, counts decisions, stops at the decision cap with a draw at cap, and turns a refused action into an error.
8. **The core's rules hold for `bench.py`:** `tests/ai/core/test_seeds.py::test_core_never_calls_the_global_random` passes (its AST scan reads every file in `src/ai/core/`, `bench.py` included). `test_fork.py::test_core_imports_no_server_code` imports only the package, which does not import `bench`, so add the same check for it: a subprocess that runs `import src.ai.core.bench` loads no `src.server` module.
9. **The self-play floor** (PLAN §1.10, recorded, not asserted): `python3 scripts/ladder.py run --game scp --a legacy --b legacy --pairs 200 --out <scratch>/floor.json`. Report the share, the interval, its half-width against the binomial 4.9 points, and the CPU time per game. Also run `legacy` against `legacy-medium` and against `legacy-easy` for 200 pairs each and report the same.
10. `python3 scripts/ladder.py run --help`, `bar --help` and `ladder --help` exit 0.
11. suite_diff: the only new ids are in `tests/ai/core/test_bench.py`; no id changes outcome.

## What must not change

- How any game plays and what the server sends: this unit adds files only. No recording changes.
- `src/ai/core`'s existing tests and its two import rules.
- SCP-3's merge: after the wave's merge, SCP games draw from `state._rng`, so the numbers you record here may move a little. Proofs 1 to 5 must still hold on the merged head; the wave's integration reruns `tests/ai/core/test_bench.py`.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`. This unit needs `src`, `tests` and `scripts`, all in that list.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once, because parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded.
  - While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff.
  - No run over 10 CPU-minutes and no long-lived process. The runs of Proof 9 are about 1,600 SCP games, under a minute of CPU. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs with PLAN §4.2's form: reverse only your source change (`git diff <base>..HEAD -- <source files> | git apply -R`), run the test, restore with `git checkout -- <those files>`. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code. This unit adds new files only, so it has no regression test of its own.
- **suite_diff** (PLAN §2.1). The run's prompt gives you the wave base's `base.xml` and `base_direct.txt`.
  1. At your head, run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`, outside the repository.
  2. Run `python3 scripts/safety/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`.
  3. Rerun each differing test id twice at the base and twice at your head. One whose outcome changes between runs of one commit is flaky: list it, and it does not count.
- **Recordings** (PLAN §4.2). This unit changes no game, so `tests/server/test_client_state_snapshots.py` and `tests/test_depths_event_log_unchanged.py` must pass unchanged. Never run `--write` and never commit a fixture.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and run results in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output.
- The caps you set and the measurement behind them.
- The registry contract as built: each member's signature, and the result JSON's top-level keys.
- Proof 9's numbers: the floor's share, interval and half-width; `legacy` against `legacy-medium` and `legacy-easy`; CPU time per game; p50 and p95 per bot call.
- Every test id added, with its outcome.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
