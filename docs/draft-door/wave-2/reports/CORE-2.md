# CORE-2 report: the ladder harness, first on SCP

Goal: build the one harness every later bot is judged by (`src/ai/core/bench.py`, `scripts/ladder.py`, PLAN §1.10) and prove it on SCP's legacy bots. Files added only; no game plays differently.

Branch `hd-w2/CORE-2`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Code head (suite run): `5787b185f6e0a582b995a76ff659bddeef63a273`.

## What a caller sees now

- `python3 scripts/ladder.py run --game scp --a legacy --b legacy-easy --pairs 200 --out run.json` plays 200 seed pairs, two games per deal with the bots swapped. It prints the paired share of `--a` with a 95% bootstrap interval, the win, loss, draw and error counts (draws by cause), the per-deck share with its sign-test p-value and Holm flag, the cards each bot played and the deck cards it never played, ms per bot call at p50 and p95, and CPU per game. It writes the same as JSON. It exits 1 if any game raised.
- `python3 scripts/ladder.py bar --vs-legacy run.json [--vs-random r.json] [--vs-regular g.json]` prints pass, fail or "not judged" per criterion of PLAN §1.10 and exits 1 on a fail.
- `python3 scripts/ladder.py ladder --game scp --rungs legacy-easy legacy-medium legacy --pairs 200` runs each rung against the one below it and exits 1 on an inversion, naming the pair (`INVERTED  legacy-easy over legacy`).
- The same command gives the same games and numbers in any process and under any `PYTHONHASHSEED`. Clocks feed only the `timing` key.
- No file outside the five new ones changed.

## Commits

1. `0adeb69eb526f512bdf8e3e03f70d78c0ce1992e` feat(ai-core): the ladder harness: paired seeded games, caps, bootstrap share, Holm per-deck test, bar and ladder checks
2. `df3772c924140db6437391b2d0102d8fe739c6f3` feat(ai-scp): SCP ladder registry with the legacy tiers as rungs and measured caps
3. `3515b5438afd133133639aa271aae99d7c7e1daf` feat(ladder): scripts/ladder.py with run, bar and ladder subcommands
4. `5787b185f6e0a582b995a76ff659bddeef63a273` test(ai-core): ladder harness proofs on SCP and a toy port game
5. This report.

## Files changed (lines added, removed)

| File | + | − |
|---|---|---|
| `src/ai/core/bench.py` | 440 | 0 |
| `src/ai/scp/__init__.py` | 0 | 0 |
| `src/ai/scp/registry.py` | 157 | 0 |
| `scripts/ladder.py` | 146 | 0 |
| `tests/ai/core/test_bench.py` | 371 | 0 |
| `docs/draft-door/wave-2/reports/CORE-2.md` | this file | 0 |

## Caps, and the measurement behind them

`CAPS = Caps(turns=66, decisions=66)`, both in half-turns. Reproduced with `scripts.play.scp_tournament.play_game` (cap 200) over seeds 1000 to 1024, all 24 pairings, each legacy tier on both seats, 600 games per tier:

```
$ PYTHONPATH=. python3 <scratch>/measure_caps.py
easy: games 600, longest finished 36 half-turns, unfinished []
medium: games 600, longest finished 44 half-turns, unfinished [('SCP_blacksite_interrogation', 'SCP_black_lodge_cell', 1014, 200)]
hard: games 600, longest finished 40 half-turns, unfinished []
cpu 11.7 s
```

So `turns = ceil(1.5 × 44) = 66`. A legacy bot is called once per half-turn, so `decisions = turns`. The turn cap is checked first, so the decision cap binds only for a port-driven bot. The registry's docstring says the same. The game that never ends is a draw at the turn cap through the registry: `Played(winner=None, cause='turn cap', turns=66, calls=(33, 33))`. In the Proof 9 runs (1,200 games) no game reached the cap; the longest went 42 half-turns.

## The registry contract as built

A registry is a module `src.ai.<game>.registry`, loaded by `bench.load(game)` with `importlib`; `bench.py` imports no game (a test checks its imports).

| Member | Signature (SCP) |
|---|---|
| `GAME` | `"scp"` |
| `CAPS` | `Caps(turns: int, decisions: int)`; SCP `Caps(66, 66)` |
| `BOTS` | `dict[str, Callable[[int, str], bot]]`: label → `factory(bot_seed, deck)`. SCP: `legacy` (`SCPAIAdapter("hard")`), `legacy-medium`, `legacy-easy` |
| `pairings()` | `-> list[tuple[str, str]]`, seat-0 deck first. SCP: each (Foundation, Insurgency), 24 |
| `deck_list(deck)` | `-> list[str]`, one name per copy (no identity card) |
| `build_match(seed, deck_a, deck_b, bot_a, bot_b)` | `-> Game`. SCP: `random.seed(seed)`, `Game(mode="scp")`, two players, `state.rng_seed = seed`, `setup_scp_game(..., rng=random.Random(seed))`, `DispatchSCPAIAdapter` with one adapter per seat, both seats AI |
| `play(game, caps, meter)` | `-> Played(winner: int \| None, cause: str, turns: int, calls: tuple[int, ...])`; times every bot call with `meter.call(seat)` |
| `casts(game)` | `-> list[dict[str, int]]`, per seat; SCP counts `SCP_INSTALL` by the object's name and owner |
| `in_play(game)` | `-> list[list[str]]`, per seat, sorted names on the battlefield, identity cards left out |
| `digest(game)` | `-> str`: sha256 of `[[type name, payload], ...]`, payloads made plain JSON (enum → name, other non-JSON → type name), then `renumber(..., game_ids(game))` |

The registry replays `scp_tournament.play_game` exactly. Over seeds 1000 to 1009 and all 24 pairings, 240 hard games and 480 medium games gave the same winner, cause and turn count both ways (`<scratch>/faithful.py`: `hard same 240 differ 0`, `medium same 480 differ 0`).

The rest of `bench.py`: `run(registry, a, b, pairs, run_seed=1) -> dict`, `ladder(registry, rungs, pairs, run_seed=1) -> dict`, `bar(vs_legacy, vs_random=None, vs_regular=None) -> list[Verdict(criterion, status, detail)]`, `play_port(game, port, bots, caps, meter, turn=<state.turn_number>) -> Played`, `RandomLegal(seat, rng).decide(game, decision, port) -> Action`, `Meter(labels, sink).call(seat)`, and the statistics `bootstrap`, `percentile`, `sign_p`, `holm`, `deck_table`. A bot is given as a label from `BOTS` or as `(label, factory)`.

Result JSON, top-level keys: `game`, `run_seed`, `caps`, `bots`, `pairs`, `games`, `share`, `outcomes`, `decks`, `fire`, `set_summary`, `matchup`, `card_scores`, `timing`. A game record holds `pairing`, `index`, `game` (0 or 1 of its pair), `seed`, `bot_seeds`, `bots`, `outcome` (seen from A), `cause`, `winner`, `turns`, `calls`, `casts`, `in_play`, `digest`, `error`. Every clock reading is under `timing` (`labels.{label}.{calls, p50_ms, p95_ms}`, `cpu_s`, `cpu_ms_per_game`).

## Proofs

All at the code head. `S` is this unit's scratch folder.

```
$ PYTHONPATH=. python3 -m pytest -p no:cacheprovider tests/ai/core -q
............................................                             [100%]
44 passed in 22.68s
```

| # | Proof | Test (in `tests/ai/core/test_bench.py`) or command |
|---|---|---|
| 1 | Two subprocesses, `PYTHONHASHSEED` 1 and 2, 20 pairs of `legacy` against `legacy-easy`: the 40 lines of pairing, index, game, outcome, cause, turns and digest are identical | `test_twenty_pairs_replay_identically_under_two_hash_seeds` |
| 2 | Two runs in one process give equal JSON with `timing` removed | `test_the_same_run_twice_gives_the_same_json_but_for_timing` |
| 3 | With `time.perf_counter`, `time.time` and `time.monotonic` each jumping an hour per call, 5 pairs give the same outcomes, causes, turns and digests; the meter read exactly 3,600,000 ms per call, so nothing else read `perf_counter` inside a bot call | `test_clocks_jumping_an_hour_per_call_change_no_game` |
| 4 | `legacy-easy` relabelled `new-hard` against `legacy`, 200 pairs: share below 0.5, criterion 1 fails, and `ladder.py bar` exits 1 | `test_easy_relabelled_as_new_hard_fails_criterion_one` |
| 4 | `ladder` over `legacy-medium,legacy,legacy-easy` (48 pairs a step) exits 1 and prints `INVERTED  legacy-easy over legacy`; over `legacy-easy legacy-medium legacy` it exits 0 | `test_ladder_fails_on_easy_placed_on_top_and_passes_in_order` |
| 4 | The bar reads each criterion, on hand-made results: all pass; lower bound, pair count and opponent each fail criterion 1; 0.59 at 200 pairs prints the extension band, at 400 it does not; a flagged deck, a weak random-legal run, a Regular lower bound of 0.50 and one error each fail theirs | `test_the_bar_reads_each_criterion` |
| 5 | Hand-made pairs: a deck whose 6 pairs all score 0 has p = 1/64 and is flagged; the deck beside it has p = 386/1024 and stops the walk | `test_a_deck_whose_pairs_all_score_zero_is_flagged` |
| 5 | Decks near 0.5 (p = 11/16, 11/16, 1) flag none | `test_decks_near_one_half_flag_none` |
| 5 | Holm over 0.01, 0.03, 0.04 flags only the first; over 0.01, 0.02, 0.04 all three | `test_holm_stops_at_the_first_deck_it_keeps` |
| 5 | The SCP mirror (`legacy` against `legacy`, 200 pairs, run seed 1) flags no deck | `test_the_scp_mirror_flags_no_deck` |
| 5 | A pilot that plays `legacy` but takes no action with Discordwell's Gambit, 200 pairs against `legacy`: the Gambit is flagged with the smallest p-value of all decks and a score under 0.1 (see Not done for Dr. Light) | `test_a_pilot_that_idles_with_one_deck_gets_that_deck_flagged` |
| 6 | `analyze_round(mirror, set_label="SCP", archetypes=<10 decks>, cycle=1)`: `error is None`, `cards_analyzed > 0` | `test_the_balance_loop_reads_a_balance_mode_run` |
| 7 | A take-1-or-2 pile game with a `GamePort`: two `RandomLegal` bots end every game, with calls equal to moves; caps of 3 decisions and 2 turns give draws naming the cap; a refused take-3 is an error naming `take3 (take 3); refused: cannot take 3`, and `ladder.py run` exits 1 on it and 0 without it | `test_random_legal_bots_end_every_pile_game_and_each_call_is_counted`, `test_the_caps_end_a_game_as_a_draw_naming_the_cap`, `test_a_refused_action_is_an_error_and_fails_the_run` |
| 8 | `test_seeds.py::test_core_never_calls_the_global_random` passes with `bench.py` in `src/ai/core`; a subprocess importing `src.ai.core.bench` loads no `src.server` module; `bench.py` imports nothing from `src` outside `src.ai.core` | `test_bench_imports_no_server_code`, `test_bench_imports_no_game` |
| 10 | `run --help`, `bar --help`, `ladder --help` exit 0; `python3 scripts/ladder.py --help` works with no `PYTHONPATH` | `test_each_subcommand_has_help[run, bar, ladder]`, `test_the_script_runs_from_the_repository_root_without_pythonpath` |

```
$ for c in run bar ladder; do python3 scripts/ladder.py $c --help >/dev/null 2>&1; echo "$c --help exit $?"; done
run --help exit 0
bar --help exit 0
ladder --help exit 0
```

**Each test fails when the behaviour it guards is removed.** `S/mutate.py` breaks one thing, runs `test_bench.py`, and restores the file with `git checkout` (output condensed to the failing tests):

```
deal seed by hash():            FAILED test_twenty_pairs_replay_identically_under_two_hash_seeds
digest without renumber:        FAILED replay, same JSON, clocks, mirror (4 failed)
Holm keeps walking:             FAILED test_holm_stops_at_the_first_deck_it_keeps
clock decides the turn cap:     FAILED replay, clocks, planted inversion, ladder, planted pilot (5 failed)
sign test two-sided:            FAILED test_a_deck_whose_pairs_all_score_zero_is_flagged
errors scored as losses:        FAILED test_a_refused_action_is_an_error_and_fails_the_run
caps ignored by play_port:      FAILED test_the_caps_end_a_game_as_a_draw_naming_the_cap
clean: True
```

### Proof 9: the self-play floor and the legacy rungs

Commands `python3 scripts/ladder.py run --game scp --a legacy --b <rung> --pairs 200 --out S/proof9/<name>.json`, each exit 0. JSON and printed output are in `S/proof9/`.

| Run | Paired share of `legacy` | 95% interval | Half-width | Binomial half-width at that share, 400 games | Games won, lost, drawn, errors | CPU per game |
|---|---|---|---|---|---|---|
| floor: against `legacy` | 0.500 | [0.500, 0.500] | 0.0 points | 4.9 | 200, 200, 0, 0 | 10.28 ms |
| against `legacy-medium` | 0.660 | [0.623, 0.698] | 3.75 points | 4.64 | 264, 136, 0, 0 | 10.51 ms |
| against `legacy-easy` | 0.865 | [0.830, 0.897] | 3.38 points | 3.35 | 346, 54, 0, 0 | 9.55 ms |

ms per bot call (one call is one whole SCP half-turn), p50 and p95: floor `legacy` 0.170 and 0.464; against medium `legacy` 0.164 and 0.428, `legacy-medium` 0.165 and 0.434; against easy `legacy` 0.162 and 0.425, `legacy-easy` 0.140 and 0.408. No deck was flagged in any of the three runs.

**The floor is zero by construction, so it is not a noise floor.** With one deterministic bot on both seats, both games of a pair are the same game: the deal is the same, and the bot seeds are keyed by seat, so each seat's bot gets the same seed in both games. All 200 pairs gave equal digests and a score of exactly 0.5 (the mirror test asserts this). This holds for any bot under one label, random ones included. A Hard-bot unit cannot read its noise floor from a self-play run of this harness. The widths that mean something are the real runs': pairing narrowed the interval against medium (3.75 points against 4.64 unpaired) and not against easy (3.38 against 3.35).

**The brief's probe does not reproduce.** The brief gives hard against medium 0.597 and hard against easy 0.852 over 216 pairs. On scp_tournament's seeds 1000 to 1008, paired with seats swapped and the cap at 66, I measure 0.674 [0.637, 0.711] and 0.917 [0.891, 0.942] (`S/brief_probe.py`). My guess is that the probe was built differently, perhaps unpaired. The legacy ladder is ordered either way.

## Suite

Run with the coordinator's `base2/run_suite.py` at the code head `5787b185f6e0a582b995a76ff659bddeef63a273` (written to `S/after.head`):

```
$ python3 <base2>/run_suite.py <worktree> S after
pytest exit 1
direct files 17
(after.pytest.log: 253 failed, 12728 passed, 205 skipped, 149 xfailed in 221.70s;
 base.pytest.log:  253 failed, 12707 passed, 205 skipped, 149 xfailed)

$ python3 <base2>/suite_diff.py <base2>/base.xml S/after.xml --direct <base2>/base_direct.txt S/after_direct.txt
NEW      tests.ai.core.test_bench::test_a_deck_whose_pairs_all_score_zero_is_flagged: passed
... (21 NEW lines, every one an id in tests/ai/core/test_bench.py, every one passed)
13314 base ids, 13335 after, 21 differences

$ diff <base2>/base_direct.txt S/after_direct.txt && echo "direct identical"
direct identical
```

`suite_diff.py` exits 1 because it counts new ids as differences. The 21 differences are exactly the new tests; no existing id changed outcome, and every direct-run file exits as at the base. The new ids cannot run at the base, where `tests/ai/core/test_bench.py` does not exist. At the head they passed in two more runs (`21 passed in 29.64s`, `21 passed in 53.68s`; the second ran while the machine was loaded, close to the brief's one-minute aim). No recording changed: `tests/server/test_client_state_snapshots.py` and `tests/test_depths_event_log_unchanged.py` keep their base outcomes, and nothing was re-recorded.

## Test ids added

All in `tests/ai/core/test_bench.py`, all passed at the head:

- `test_twenty_pairs_replay_identically_under_two_hash_seeds`
- `test_the_same_run_twice_gives_the_same_json_but_for_timing`
- `test_clocks_jumping_an_hour_per_call_change_no_game`
- `test_easy_relabelled_as_new_hard_fails_criterion_one`
- `test_ladder_fails_on_easy_placed_on_top_and_passes_in_order`
- `test_the_bar_reads_each_criterion`
- `test_a_deck_whose_pairs_all_score_zero_is_flagged`
- `test_decks_near_one_half_flag_none`
- `test_holm_stops_at_the_first_deck_it_keeps`
- `test_the_scp_mirror_flags_no_deck`
- `test_a_pilot_that_idles_with_one_deck_gets_that_deck_flagged`
- `test_the_balance_loop_reads_a_balance_mode_run`
- `test_random_legal_bots_end_every_pile_game_and_each_call_is_counted`
- `test_the_caps_end_a_game_as_a_draw_naming_the_cap`
- `test_a_refused_action_is_an_error_and_fails_the_run`
- `test_bench_imports_no_server_code`
- `test_bench_imports_no_game`
- `test_each_subcommand_has_help[run]`, `[bar]`, `[ladder]`
- `test_the_script_runs_from_the_repository_root_without_pythonpath`

## Tests deleted

None.

## Test outcomes changed

None. The only new ids are the 21 tests above.

## Choices the brief left open

- **Port bots get the port.** `play_port` calls `bot.decide(game, decision, port)`, so `RandomLegal(seat, rng)` needs no port of its own. PLAN §1.2's `decide(game, decision)` has no port argument; CORE-3 may reshape this when it takes `bench.py`.
- **A port bot's factory may return a function of the seat.** `RandomLegal` needs a seat id, which exists only once `build_match` has made the game, while a factory sees only `(bot_seed, deck)`. The toy registry's factories return `lambda seat: RandomLegal(seat, rng)`, and its `build_match` calls them.
- **`play_port` takes `turn=`**, a function giving the number of the turn in progress, by default the engine's `state.turn_number`. A port has no turn accessor before the game ends, and the turn cap needs one.
- **`ladder` also takes `--run-seed`** (default 1), like `run`.
- **`card_scores` carries what SCP's contract measures**: `games`, `deck_copies`, `cast`, `in_play_at_end`, `on_winning_side` and the four rates `cast_per_game`, `copies_per_game`, `cast_per_copy`, `win_rate_in_play`. It leaves out `drawn`, `dmg_dealt`, `kills`, `deaths` and `triggers_fired` instead of writing zeros for them.
- **Percentiles** (bootstrap bounds, p50, p95) interpolate linearly between the closest ranks.
- **An error pair is not scored**, and a deck's errors count in `set_summary.errors`, as `custom_set_tournament.aggregate` does.
- **Proof 3 patches three clocks** (`perf_counter`, `time`, `monotonic`), not only `perf_counter`.

## Not done

- **Proof 5's planted pilot on Dr. Light is not flagged.** A pilot that idles with `SCP_dr_light` against `legacy` for 200 pairs gives that deck a score of 0.477 over 32 pairs, 1 above and 2 below 0.5, p 0.5 (run seed 1). At run seed 2 it gives 0.430, 1 above and 5 below, p 0.109. Measured why: legacy's Foundation loses most games to legacy's Insurgency. Over seeds 1000 to 1009, hard against hard, the Foundation won 41 of 240 games, against 117 of 240 at medium; Dr. Light won 9 of 40. In the planted run the idle Dr. Light lost 31 of its 32 games 0 (the other was a draw at the turn cap), and legacy's Dr. Light lost 30 of 32 games 1 as well, so 29 of the 32 pairs score 0.5 and the sign test drops them. Idling with any Foundation deck gives up too little to see against this bot. The test plants the idle pilot on an Insurgency deck, Discordwell's Gambit. That deck is flagged at score 0.03, 0 above and 47 below, p 7.1e-15. The idle pilot on Black Queen Cell is flagged the same way (p 5.7e-14).
- **Decks other than the planted one were flagged.** In the Gambit run at run seed 1, all six Foundation decks were flagged too, at p 0.002 to 0.0078, each with 7 to 9 pairs below 0.5 and none above. Each Foundation deck meets the Gambit in a quarter of its pairs, and those pairs are losses. Its other pairs are exact 0.5 ties, because the planted pilot plays legacy there and both games of the pair are one game, so the sign test sees only the losses. With Black Queen Cell planted, two Foundation decks were flagged at run seed 1 and all six at run seed 2. This is how PLAN §1.10's per-deck score works ("the pairs whose pairing includes it"), not a bug in the test. A reader of a bar failure should start from the deck with the smallest p.
- **The wave's merge with SCP-3 is not checked here.** No SCP-3 branch was pushed when this unit ended. The integration reruns `test_bench.py` on the merged head. Proofs 1 to 5 rest on the seeds reaching the game and on bots that do not read the global `random`, which SCP-3 keeps.

## Breaks met that belong to another unit

- The legacy `hard` tier favours the Insurgency heavily. Hard against hard, the Foundation wins 41 of 240 games (17%), against 117 of 240 at medium (seeds 1000 to 1009); in the floor run it won 56 of 400. The deck notes' balance figures are medium-on-medium. SCP-7 (the bot) and SCP-10 (the pool rebalanced with the new bots).
- The Foundation's rez choices during a run are made by the Insurgency's adapter: `src/ai/scp_adapter.py:386` builds `foundation_rez_policy(game, pid)` inside the Insurgency's turn. So the Foundation seat's tier does not decide its own rezzes, and the planted idle Foundation still rezzed. SCP-3 (a resumable run with the rez decided by the Foundation), then SCP-6.
- A self-play floor run with one label is degenerate under the seat-keyed bot seeds of PLAN §1.10 and this brief (see Proof 9). Any Hard-bot unit that must measure its floor (CATS-7, SCP-7 and the rest) needs bot seeds that differ between the two games of a pair, or should read the width from its run against legacy. CORE-3 owns `bench.py` from wave 3.
- `docs/draft-door/games/scp.md` §1 item 9 gives 17 to 21 half-turns per game; the longest measured is 44 (SCP track).
- Importing any `src.ai` module prints 27 "Loaded ... cards" lines to stdout and 27 to stderr, from `src/ai/__init__.py`. This was already reported by CORE-1; the owner is the first swap unit that edits `src/ai/__init__.py`.
