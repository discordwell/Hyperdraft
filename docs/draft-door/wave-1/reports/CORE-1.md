# CORE-1 report: bot core types, fork, redeal and seeds

Goal: build `src/ai/core/{port,fork,seeds,budget}.py` (PLAN §1.2-1.4) and prove the fork and the redeal on real MTG and Hearthstone games.

Branch `hd-w1/CORE-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Code head (suite run): `dbd051483913a91265027620cff7b7067f1fc6d9`.

## What a caller sees now

- `import src.ai.core` gives `GamePort`, `Decision`, `Action`, `Result`, `View`, `Outcome`, `fork`, `fork_for_seat`, `redeal_pools`, `state_digest`, `closure_census`, `renumber`, `game_ids`, `seed_for`, `bot_rng`, `Budget`, `REGULAR` and `HARD`. It loads no `src.server` module.
- `fork(game)` copies a live `Game`, even one held by a `GameSession` with a pending action future, an `asyncio.Event` and an `on_state_change` callback. In the copy, every server handler is `None`. A plain `cloudpickle.dumps` of the same game raises `TypeError: cannot pickle '_contextvars.Context' object`.
- `fork_for_seat(game, seat, port, rng)` returns a fork whose own library order, opponent hand and library, and `state._rng` are dealt again from `rng`. Two true games that the seat cannot tell apart give the same digest.
- `state_digest(game)` returns a sha256 hex string. Two tables played separately from the same seeds, with different uuids, give one digest. A digest costs 0.39 ms (Hearthstone) and 0.59 ms (MTG) at turn 8, mean of 20 calls.

## Commits

1. `9f30cd0c6588eec891170fe3da34209919f726e2` feat(ai-core): bot core port types, game fork with server cut, seat redeal, digest, seeds and budgets
2. `ae776a1037bed4e1b0f6e44688b0996be439f943` test(ai-core): seeds across hash seeds, no global random in the core, digest blind to ids
3. `dbd051483913a91265027620cff7b7067f1fc6d9` refactor(ai-core): View needs its facts; the test port's fork argument no longer shadows fork()
4. This report.

## Files changed (lines added, removed)

| File | + | − |
|---|---|---|
| `requirements-server.txt` | 1 | 0 |
| `src/ai/core/__init__.py` | 5 | 0 |
| `src/ai/core/budget.py` | 23 | 0 |
| `src/ai/core/fork.py` | 253 | 0 |
| `src/ai/core/port.py` | 118 | 0 |
| `src/ai/core/seeds.py` | 22 | 0 |
| `tests/ai/__init__.py` | 0 | 0 |
| `tests/ai/core/__init__.py` | 0 | 0 |
| `tests/ai/core/conftest.py` | 176 | 0 |
| `tests/ai/core/test_fork.py` | 111 | 0 |
| `tests/ai/core/test_redeal.py` | 88 | 0 |
| `tests/ai/core/test_seeds.py` | 42 | 0 |
| `docs/draft-door/wave-1/reports/CORE-1.md` | this file | 0 |

## Proofs

All at the code head. `S` is `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd`.

| Proof | Test (in `tests/ai/core/`) |
|---|---|
| Fork, MTG and Hearthstone: 0 closure cells in the fork point at the original, and nothing reachable from the fork (by `gc.get_referents`, short of modules, classes and module globals) is the original's game, state, object, player, zone or interceptor | `test_fork.py::test_fork_closures_point_only_into_the_fork` |
| Stepping the fork 2 turns leaves the original's `state_digest` unchanged, and the fork's digest moves | `test_fork.py::test_stepping_a_fork_two_turns_leaves_the_original` |
| Fork time recorded at turns 4 and 8 (printed) | `test_fork.py::test_fork_cost_is_recorded_at_turns_4_and_8` |
| Server attachment, MTG and Hearthstone (the critic's recipe; for Hearthstone the server's `setup_game` also binds its `human_action_handler` lambda): plain `cloudpickle.dumps` raises `TypeError`; the fork reaches no `GameSession`, `Future` or `Event`; its seven handler slots are `None`; the original session, its future (not done), its event (not set) and its bound handler are untouched | `test_fork.py::test_fork_cuts_a_live_server_session` |
| No leak, for each seat of each game: a plain fork carries both libraries' top 5 and the next 3 RNG draws (the case guarded); over 50 `fork_for_seat` calls the top 5 ids of each library match the truth in at most 2 forks, and the next 3 `state._rng` draws never match | `test_redeal.py::test_fork_for_seat_does_not_carry_library_order_or_rng` |
| Canonical redeal: a card swapped between the opponent's hand and library and both libraries permuted give a different true digest, and the same digest after `fork_for_seat` with each of 5 seeds | `test_redeal.py::test_two_games_with_one_view_deal_the_same_world` |
| `redeal_pools` keeps zone sizes, the pooled cards, pinned cards' places and each card's `zone` field, and refuses the seat's own hand | `test_redeal.py::test_redeal_keeps_zone_sizes_pinned_cards_and_zone_fields`, `test_redeal_refuses_the_seats_own_hand` |
| Seeds: `seed_for` and `bot_rng` give the same values in subprocesses under `PYTHONHASHSEED` 1 and 2 | `test_seeds.py::test_seed_for_is_the_same_under_any_hash_seed` |
| Nothing in `src/ai/core` calls the global `random` (AST scan) | `test_seeds.py::test_core_never_calls_the_global_random` |
| The digest ignores ids: two separately played tables give one digest | `test_fork.py::test_digest_is_blind_to_ids` |
| `import src.ai.core` loads no `src.server` module | `test_fork.py::test_core_imports_no_server_code` |

```
$ PYTHONPATH=. python3 -m pytest -p no:cacheprovider tests/ai/core -q -s | grep -E 'turn [48]:|passed'
mtg turn 4: fork 4.8 ms, redeal 0.07 ms, blob 140 KB
mtg turn 8: fork 5.0 ms, redeal 0.06 ms, blob 154 KB
hearthstone turn 4: fork 4.5 ms, redeal 0.04 ms, blob 134 KB
hearthstone turn 8: fork 4.6 ms, redeal 0.04 ms, blob 139 KB
23 passed in 5.18s

$ PYTHONPATH=. python3 -c "import src.ai.core"; echo $?
0

$ python3 $S/base/run_suite.py <worktree> $S/w1/CORE-1 after
pytest exit 1
direct files 26
(after.pytest.log: 253 failed, 12164 passed, 24 skipped in 222.47s; base: 253 failed, 12141 passed, 24 skipped)

$ python3 $S/base/suite_diff.py $S/base/base.xml $S/w1/CORE-1/after.xml --direct $S/base/base_direct.txt $S/w1/CORE-1/after_direct.txt
NEW      tests.ai.core.test_fork::test_core_imports_no_server_code: passed
... (23 NEW lines, every one an id in tests/ai/core, every one passed)
12418 base ids, 12441 after, 23 differences

$ diff $S/base/base_direct.txt $S/w1/CORE-1/after_direct.txt && echo identical
identical
```

`suite_diff.py` exits 1 because it counts new ids as differences. The 23 differences are exactly the new tests; no existing id changed outcome and every direct-run file exits as at the base. The new tests passed in two more runs at the head (`23 passed` twice). They cannot run at the base, where `src.ai.core` does not exist.

**Each test fails when the behaviour it guards is removed.** `S/w1/CORE-1/mutate.py` breaks one behaviour, runs `tests/ai/core`, and restores the file with `git checkout`:

```
no server cut (plain cloudpickle): 2 failed       test_fork_cuts_a_live_server_session[hearthstone, mtg]
no sort before the shuffle: 2 failed              test_two_games_with_one_view_deal_the_same_world[hearthstone, mtg]
state RNG not reseeded: 4 failed                  test_fork_for_seat_does_not_carry_library_order_or_rng[all four]
fork_for_seat skips the redeal: 6 failed          the four above, and the two same-view tests
digest hashes raw zone keys: 1 failed             test_digest_is_blind_to_ids[mtg]
seed_for uses hash(): 1 failed                    test_seed_for_is_the_same_under_any_hash_seed
core calls global random: 1 failed                test_core_never_calls_the_global_random
worktree clean: True
```

The raw-zone-key mutation fails only on MTG. The renumbering already turns a raw `library_<player>` key into `#n`, so what the seat-index rewrite protects is the zone sort order, and the Hearthstone uuids happened to sort the same way.

## Fork and redeal cost

Medians of 5, recorded by the fixtures while the tables were played. This machine is shared, so the costs vary from run to run:

| Game | Turn | Fork | Redeal (on a fork) | Blob |
|---|---|---|---|---|
| MTG (Mono-Red Aggro vs Dimir Control) | 4 | 4.8 ms | 0.07 ms | 140 KB |
| MTG | 8 | 5.0 ms | 0.06 ms | 154 KB |
| Hearthstone (Mage vs Warrior) | 4 | 4.5 ms | 0.04 ms | 134 KB |
| Hearthstone | 8 | 4.6 ms | 0.04 ms | 139 KB |

The first run, taken while other jobs ran, gave MTG 6.0 and 8.4 ms and Hearthstone 6.1 and 9.5 ms. Both runs are under PLAN §1.3's 15 ms limit at turn 8.

## Choices the brief left open, and one departure

- **The cut is in `reducer_override`, not `persistent_id`.** The contract holds: every server attachment loads as `None`. A `persistent_id` hook is called for every object pickled, atoms included: 38,508 calls per MTG fork at turn 8. A no-op hook alone raised the fork from 5.87 to 8.15 ms, and my first type check in it raised it to 69.7 ms. cloudpickle already calls `reducer_override` once per non-atomic object, and the cut there measured 5.85 ms against 5.87 ms for plain cloudpickle (`S/w1/CORE-1/proto2.py`). The copy loads with plain `pickle.loads`.
- **What is cut:**
  - instances whose type's module is under `src.server`, `asyncio`, `_asyncio`, `contextvars`, `_contextvars`, `socket`, `_socket`, `socketio`, `engineio`, `fastapi` or `starlette`;
  - functions defined under `src.server`, such as the Hearthstone mode's `human_action_handler` lambda;
  - bound methods and partials whose target is cut.

  Functions from `asyncio` and similar modules stay. They are importable and hold no state, and card code may call them.
- **Renumbering, for T2's merge:**
  - The known ids are the keys of `state.objects`, `state.players`, `state.zones` and `state.interceptors`. The shared zone names (`battlefield`, `stack`, `exile`, `command`) therefore count as ids.
  - Where two ids start at the same place, the longest wins, so `library_<player>` is one id.
  - Numbers start at `#1`.
  - After renumbering, a set's elements are sorted by their compact JSON.
  - The walk accepts JSON values, tuples and sets, and raises `TypeError` on anything else.
- **Digest details.** Counters on players and cards are hashed sorted by key, so the order in which they were added does not change the digest. A zone entry with no object behind it is hashed as its renumbered id.
- **`redeal_pools` uses `seat`.** It refuses any pool that holds `hand_<seat>`. The seat always sees its own hand, so a port that pools it has made a mistake.
- **Value types:**
  - `Result.events` holds the event type names in order.
  - `View` holds canonical JSON (`View.of(seat, dict)`, read back with `.data`), so it stays frozen and hashable.
  - `Action` carries `kind`, `source`, `targets`, `modes`, `placement`, `x` and `disabled_reason`.
  - `Decision.kind` is checked against the nine kinds of PLAN §1.3.

  CORE-3 and the ports may widen these types.
- The tests are a package (`tests/ai/__init__.py`, `tests/ai/core/__init__.py`), so later `tests/ai/<game>/test_fork.py` files do not collide by basename.

## Tests deleted

None.

## Test outcomes changed

None. The only new ids are the 23 tests above, all passing.

## Not done

- The fork cuts server attachments through `reducer_override` instead of the `persistent_id` the brief names. The reason is the measured cost given above.
- Nothing else in the brief was left undone.

## Breaks met that belong to another unit

- `import src.ai.core` runs `src/ai/__init__.py`, which imports `AIEngine` and, through it, every card set (27 "Loaded ... cards" lines, about 1.4 s). `src/ai/__init__.py` is owned by the first swap unit of its wave, and MTG-13 rewrites it (PLAN §4.3).
- On the shared engine, 10 card names in the MTG fixture's decks register live interceptors while still in the library, at deck load. They are Temporal Horizons suspend cards such as Chrono-Berserker and Time Rager, whose interceptors have the `while_on_battlefield` duration. `redeal_pools` moves cards between hand and library without a zone-change event. It updates `obj.zone`, and any interceptor moves with its card. The MTG port's redeal test should cover these cards (MTG-9; HS-9 for Hearthstone).
- The renumbering rule now has a third copy, in `src/ai/core/fork.py` (`renumber`, `game_ids`). T2 (wave 2) merges it with the SRV-1 and DEP-1 copies, and the choices listed above are the ones to reconcile.
