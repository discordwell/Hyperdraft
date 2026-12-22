# PKM-8 report: Pokémon's port, its ladder registry and the first planner bot

Unit PKM-8, wave 6, a late unit. Branch `hd-w6/PKM-8`, cut at `b536b3938` (`hd-w6-all` with CORE-4, CORE-5, PKM-7
and the other early units merged). `<scratch>` is `hd/w6/PKM-8/` in the run's scratch folder; every file named
below with no folder is there. Times are CPU ms on the reference machine, read through `tests/time_bounds.py` or
`bench`'s meter, unless a line says otherwise.

## What a caller sees now

- **`src/ai/pokemon/port.py`: `PORT`.** A whole game steps one decision at a time through `PORT.apply`, with no
  turn manager loop and no server: after each move `settle` runs the owed promotions, the knockouts after an
  answer, the turn's end (`PokemonTurnManager.end_turn`) and the next turn's start (`begin_turn`). A promotion,
  a search's pick, any pick not made a field of its play and an attack's own pick are `choice` decisions of the
  seat that owes them. `PORT.legal` is the board's list (`offered_pokemon_actions`, refused moves with the
  engine's reason), with same-named hand cards merged and a public pick in the play's `targets`.
- **A fork of a live served match** at the person's main decision holds no session and plays on to its end through
  `PORT`; its bot seat's choices are its own decisions there (at the cut they were answered by the card's own pick:
  the bot seat stays in `ai_players` with its handler cut). The cards beneath an evolved Pokémon stay beneath it.
- **A world is dealt from the seat's view alone**, and the same seed gives the same game in two processes.
- **`src/ai/pokemon/registry.py`** puts Pokémon on `scripts/ladder.py`: Fire against Water both ways; the rungs
  `random`, `regular`, `hard`, `legacy`, `legacy-medium`, `legacy-easy`; caps 99 turns and 264 calls.
- **`src/ai/pokemon/bot.py`: `Bot(seat, difficulty, rng)`**, the planner bot. All 22 puzzle positions pass at Hard
  over bot seeds 0 to 4 and at Regular. Over 20 games against `legacy` it sent no refused action and retreated
  only to a Pokémon on its Bench (the legacy bot, over 20 games of its own: 16 stale retreat targets and 27
  refused moves sent again in the same turn).
- **Nothing a player meets changes**: the server still seats the legacy bot; the Pokémon recording and both corpus
  walks are byte for byte the cut's.

## What I read at the cut (CORE-4, CORE-5, PKM-7)

- CORE-4: `fork(game)` shares card code by reference (0.29-0.42 of a deep copy for Pokémon here);
  `tests/time_bounds.fork_cost(game, n)` gives `(fork CPU, deep copy CPU, ratio, reference ms)` and
  `assert_fork_is_cheap` holds both clauses (no slower than a deep copy, at most `FORK_LIMIT_MS` = 15 ms); the
  calibration lives in `src.ai.core.calibration`; `tests.time_bounds.Meter.part()` reads long work in parts;
  `bench.Meter.call(seat, kind, turn)` gives a label's whole-turn p50 and p95 when the driver passes kind and turn.
- CORE-5: of the lines that reach one position the beam keeps the one that takes its chance action latest; lines
  whose chance actions differ in order are not merged; a re-plan of a budget at or above Regular's search nodes
  gets at least Regular's, so a turn of several chance moves may pass `2 × N`.
- PKM-7: the Energy a move discards is `discard_energy_ids` (`pokemon_legal_actions.DISCARD_FIELD`), listed once
  per way to pay that differs by name, refused with "Choose the Energy to discard." when it matters and is not
  named; `offered_pokemon_actions(game, player_id)` is the board's list, ordered by name then zone order, never by
  id; `mode_state.actions` and `choice_cards` carry it to the client; `PokemonModeAdapter.skips_turn_order_setup`
  lets the coin decide turn 1; a deck-out emits `PLAYER_LOSES {reason: "deck_out"}` at the draw; the Burn's flip
  and the statuses it and Paralysis end are emitted in `run_checkup`.

## Commits, in order

| Commit | Step | What |
|---|---|---|
| `36cd9170f` | 1 | The turn's start and end as synchronous steps (`begin_turn`, `end_turn`) that `run_turn` calls |
| `75ecd0b34` | 2 (and 5's deal) | `PORT`, the registry's deal and driver, `test_port.py`, `seeded.py` |
| `3b79f35c8` | 3 | `test_fork.py`; the registry's driver as one `step` at a time |
| `abaa82af8` | 4 | `test_redeal.py`, `test_replay.py` |
| `1494aeba5` | 5 | `test_registry.py` |
| `73cdc2b2c` | 6 | `Bot`, `features.py`, `weights.json`, `plans.py`, `test_bot.py` |
| `7d20f2ca1` | 7 | `test_bot_puzzles.py` |
| `934a68eed` | 7, 8 | The positions' times read on the reference machine (`tests/time_bounds.Meter`) |
| (this report) | | |


## Files changed (`git diff --numstat b536b3938..934a68eed`, lines added and removed)

| File | + | - |
|---|---:|---:|
| `src/engine/pokemon_turn.py` | 121 | 81 |
| `src/ai/pokemon/port.py` (new) | 501 | 0 |
| `src/ai/pokemon/registry.py` (new) | 297 | 0 |
| `src/ai/pokemon/features.py` (new) | 220 | 0 |
| `src/ai/pokemon/bot.py` (new) | 120 | 0 |
| `src/ai/pokemon/plans.py` (new) | 73 | 0 |
| `src/ai/pokemon/weights.json` (new) | 35 | 0 |
| `tests/ai/pokemon/seeded.py` (new) | 31 | 0 |
| `tests/ai/pokemon/test_port.py` (new) | 218 | 0 |
| `tests/ai/pokemon/test_fork.py` (new) | 184 | 0 |
| `tests/ai/pokemon/test_redeal.py` (new) | 160 | 0 |
| `tests/ai/pokemon/test_replay.py` (new) | 64 | 0 |
| `tests/ai/pokemon/test_registry.py` (new) | 70 | 0 |
| `tests/ai/pokemon/test_bot.py` (new) | 98 | 0 |
| `tests/ai/pokemon/test_bot_puzzles.py` (new) | 108 | 0 |
| `docs/draft-door/wave-6/reports/PKM-8.md` (new) | this file | |


## Proofs

Each command ran from the worktree's root with `PYTHONPATH=.` under `nice -n 10` on this Mac unless it says the
box; outputs are in `<scratch>`.

**1. The turn's steps change nothing.** At the cut (`step0_2.*`, `step0_1.cut.txt`) and at the head (`934a68eed`):

```
$ PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon.head.json
$ cmp <scratch>/pokemon.cut.json <scratch>/pokemon.head.json      -> equal (11,061,450 bytes)
$ python3 -m tests.play.walk pokemon --seed 3 --seed 6 --out <scratch>/walk.head
$ cmp walk.cut/seed-3.json.gz walk.head/seed-3.json.gz; cmp ... seed-6 ...   -> both equal (and equal to the committed corpus)
$ python3 -m pytest -q -p no:cacheprovider tests/ai/pokemon tests/test_pokemon*.py tests/cards/pokemon \
    tests/server/test_client_state_snapshots.py tests/play/test_walk_pokemon.py -rA
cut:  5 failed, 564 passed in 86.26s
head: 5 failed, 649 passed in 626.44s (0:10:26)
569 cut ids; 654 head ids; 0 changed; 85 new ids, all PASSED
```

The 5 failures at both are the cut's: `test_client_state_matches_recording[mtg|hearthstone|pokemon|yugioh|minecraft]`,
which fail in the cut's suite file too (`base6b/base.xml`): the wave's recordings are re-recorded at its
integration. The step-1 commit alone (`36cd9170f`) gave the same: recording and walks equal, the 569 ids with the
cut's outcomes (`step1.tests.txt`). `tests/server/test_mode_loop.py` and `tests/server/test_action_result.py`'s
Pokémon cases pass at the step-1 commit (5 passed).

**2. The regression tests bite.**

- The beneath-cards fork test, `tests/ai/pokemon/test_fork.py::test_a_fork_keeps_the_cards_beneath_each_evolved_pokemon_and_a_knockout_moves_the_fork_s_stack_alone`,
  with the planted fault "the port's facts drop the cards beneath" (`pokemon_facts`' `beneath` set to `[]`):
  `AssertionError: assert [] == ['Charmander']`, `1 failed in 0.52s`; restored (`git checkout -- src/ai/pokemon/port.py`,
  `git status --short` empty): `1 passed in 0.45s` (`proof2.fork.planted.txt`, `proof2.fork.restored.txt`).
- The redeal test, `tests/ai/pokemon/test_redeal.py::test_a_redeal_leaves_every_card_beneath_attached_discarded_and_the_stadium_where_they_were`,
  with the planted fault "the redeal pools a zone that holds the cards beneath" (each seat's library list given
  its Pokémon's beneath-cards before the pools are dealt): `{'in_no_zone_list': ['14ac73f6', 'e0d3657f']} !=
  {'in_no_zone_list': ['14ac73f6', 'dfa7a946', 'e0d3657f']}`, `1 failed`; restored: `1 passed in 0.56s`
  (`proof2.redeal.planted.txt`, `proof2.redeal.restored.txt`).
- The legacy faults (PKM-3), measured: the legacy bot (`hard`) on both seats over 20 seeded games
  (`probes/probe_legacy.py`, every `apply_pokemon_action` it calls watched) asked 16 times to retreat to a
  Pokémon not on its Bench, made 85 refused moves, and sent a refused move again in the same turn 27 times (one
  game: "Ultra Ball needs 2 other cards in your hand." 10 times). The new bot, `test_over_20_games_against_legacy_hard_sends_no_refused_action_and_retreats_to_its_bench_only`
  (`bench.run(registry, "hard", "legacy", 10, run_seed=7)`): `20 games: Hard {'win': 11, 'loss': 9, 'draw': 0,
  'error': 0}, its retreats 20, to a Pokémon off its Bench 0`, `1 passed in 458.43s` (`test_bot_slow.txt`); the
  bench raises `RefusedAction`, an error, on a refused action, and there were none.

**3. The tests**, at `7d20f2ca1` (the code and tests as at the head; `934a68eed` changes only how
`test_bot_puzzles.py` prints its times, and proof 5 ran at it):

```
$ python3 -m pytest -q -p no:cacheprovider tests/ai/pokemon tests/ai/core tests/test_pokemon*.py tests/cards/pokemon -rA
757 passed in 647.95s (0:10:47)
757 passed in 610.78s (0:10:10)
757 passed in 579.04s (0:09:39)
(sorted PASSED/FAILED lines: identical in all three runs)
$ python3 -m pytest -q -p no:cacheprovider tests/ai/*/test_puzzles.py
1457 passed, 5 xfailed in 31.23s
```

The 5 xfailed are the cut's expected failures (the same as CORE-4's proof 5).

**4. The fork**: `python3 -m pytest -q -p no:cacheprovider tests/ai/pokemon/test_fork.py -s` at `934a68eed`
(`proof4.txt`): a game of the served Hard on both seats, seed 8, `fork_cost(n=15)` at turns 4, 8 and 12, printed as
(fork CPU ms here, deep copy CPU ms here, fork per deep copy, fork CPU ms on the reference machine):

```
Pokémon fork and deep copy CPU ms, fork per deep copy, fork CPU ms on the reference machine:
{4: (1.91, 6.46, 0.31, 1.71), 8: (2.01, 6.31, 0.3, 1.75), 12: (2.49, 6.21, 0.41, 2.23)}
6 passed in 1.96s
```

`assert_fork_is_cheap` passes at turn 8 (0.30 of a deep copy, 1.75 ms against 15), with no mark. An earlier run
read 0.29-0.40 and 1.72-2.15 ms.

**5. The positions**: `python3 -m pytest -q -p no:cacheprovider tests/ai/pokemon/test_bot_puzzles.py -rA` at
`934a68eed` → `45 passed in 38.94s` (`proof5.txt`). The table is under "The positions".

**6. The ladder's first reading**: under "The ladder's first reading".

**7. The server imports**: `python3 -c "import src.server.main"` → exit 0; `python3 scripts/ladder.py run --game
pokemon --a random --b random --pairs 2 --out <scratch>/smoke.json` → exit 0 (`paired share of random: 0.250 ...
0 errors`).

**8. No new lint**: `ruff check --isolated --select F --output-format concise` on `src/engine/pokemon_turn.py`
and the 13 new Python files → `All checks passed!`; at the cut `pokemon_turn.py` also had none.

**9. suite_diff.** On the suite box, at the last code commit `934a68eed` (`after.head`), through
`<scratch>/hd/remote_suite.sh` with `SUITE_TOOLS=<scratch>/hd/base6b` and the label `after-PKM-8` (see "What the
brief asked that I did not do"); its three files copied to `after.xml`, `after_direct.txt`, `after.pytest.log`:

```
350 failed, 20203 passed, 223 skipped, 155 xfailed, 50 warnings in 3569.75s (0:59:29)
$ python3 <scratch>/hd/base6b/suite_diff.py <scratch>/hd/base6b/base.xml <scratch>/hd/w6/PKM-8/after.xml \
    --direct <scratch>/hd/base6b/base_direct.txt <scratch>/hd/w6/PKM-8/after_direct.txt
20846 base ids, 20931 after, 85 differences
```

The 85 differences are all `NEW ... passed`: this unit's 85 test ids (listed under "Tests added"). No base id
changed; the 17 direct-run files exit as at the base. The base file at `b536b3938` (`base6b/base.pytest.log`) has
the same 350 failures (`350 failed, 20118 passed`), not 249: the wave's early units flipped tests their reports
name, which the wave's integration settles. No `--deleted`: no test was deleted. The report commit after
`934a68eed` adds only this file (`tests/test_doc_paths.py` passes on it here).

## Step 0.4's probes, at the cut and at the head

| Probe | At the cut | At the head |
|---|---|---|
| fork and deep copy, turns 4, 8, 12 (`probes/probe_fork.py`, the "ultra" legacy bot on both seats, seeds 1-3) | fork 1.82-2.55 ms CPU here, deep copy 5.76-6.74, 0.29-0.42 of a deep copy, 1.65-2.21 ms on the reference machine | `test_fork.py` (served Hard on both seats, seed 8): 0.29-0.41 of a deep copy, 1.71-2.23 ms |
| `closure_census(fork(g), g)` | `(0, 3)` at every reading (30 interceptors, the system's) | `(0, n > 0)` asserted at turn 8 |
| a fork of a served match at the person's main decision | `pokemon_ai_handler`, `human_action_handler`, `human_choice_handler` all `None`; the bot seat still in `ai_players`; the bot's Active knocked out with three Benched Pokémon: **no choice left open**, the promotion answered at once by the rule's own pick (the handler is cut, so `resolve_pending_choice_inline` falls to `heuristic_pick`) | the same fork through `PORT`: the bot seat's promotion and picks are `choice` decisions of its seat (asserted in `test_fork.py`) |
| an evolved Pokémon in a fork | the stacks equal by name; each card beneath at zone `BATTLEFIELD`, in no zone list | the same, and `PORT.facts` names them; a knockout in the fork moves the fork's stack only |
| `stadium_used_this_turn` after Artazon's use (constructed) | True; not a declared field of `Player`; True on the fork | read with `getattr(..., False)` by `facts` and `view` |
| `legal_pokemon_actions` in two worlds differing only in the other hand's order, and in a redealt world | the same ids and labels at the probed position (5 actions) | `PORT.legal` ids are built from what a move names (a hand card by name, any other object by id): the same set, each for the same move, in two dealt worlds (`test_an_id_names_one_move_in_every_world_of_a_position`) |
| the legacy bot (`hard`) over 20 seeded games | 16 stale retreat targets, 85 refused moves, 27 sent again in one turn | the legacy bot is unchanged; the new bot: 0 refused, 0 stale of 20 retreats in 20 games |

## As built

### The turn's steps (`src/engine/pokemon_turn.py`)

- `begin_turn(player_id=None)`: the active seat and the turn counters, the turn's flags (`_reset_turn_flags`),
  `TURN_START`, phase DRAW, the draw (`_draw_for_turn`; none for the first seat's first turn) or the deck-out's
  `PLAYER_LOSES`; phase MAIN while the game is on. Sets `pkm_turn_state.ending` to None.
- `end_turn()`, once the main phase is over: the promotion the main phase's knockouts owe (`_open_owed_promotion`),
  then `_checkup_step` (phase CHECKUP and the checkup while the game is on) and its knockouts, then the promotions
  those owe, then `_close_turn` (`TURN_END` while the game is on, the next seat's index). Its progress is
  `PokemonTurnState.ending`, a `TurnEnd`: `BEFORE_CHECKUP`, `AFTER_CHECKUP`, then `CLOSED` until `begin_turn`.
- **How a step stops and resumes:** while `state.pending_choice` is open, `end_turn` returns with `ending` at the
  step it stands at; called again after the answer, it goes on from there. The port's `settle` loops: in the main
  phase it opens an owed promotion and checks knockouts; once `ending` is set it calls `end_turn`; at `CLOSED` it
  calls `begin_turn`; it stops at a choice or the game's end.
- `run_turn` calls `begin_turn`, its main phase, then the same steps with its awaits where it had them (the
  bot's main phase is followed by `_await_human_choices`; the checkup's knockouts by another), and marks `ending`
  at the same points, so a fork of a served game taken while a person answers a promotion resumes there. The
  person's turn marks `ending` when its End turn or attack is accepted.
- The async `_emit_turn_start` and `_emit_turn_end` overrides are gone (`begin_turn` and `_close_turn` emit); the
  async `_run_draw_phase` stays as a one-line coroutine over `_draw_for_turn`, because
  `tests/test_pokemon_checkup_log.py` (PKM-7's) awaits it.

### The port (`src/ai/pokemon/port.py`)

- **Decisions.** `choice` while `state.pending_choice` is open, the choice's seat; else `main`, the active seat.
  None once `_is_game_over` holds. A game between two steps (`ending` set with no choice open, or no turn begun)
  is refused with a `RuntimeError` naming `settle` and `start`.
- **Every seat answers through the port.** `every_seat_decides(game)` empties the turn manager's and the priority
  system's `ai_players` for the length of `apply` and `settle`, so no choice is answered inline.
- **`legal` at `main`.** `offered_pokemon_actions`, each an `Action`: `kind` the type lowercased with no `PKM_`;
  `source` the card played or the Pokémon that acts; `targets` the Pokémon evolved or given Energy, a retreat's
  Benched Pokémon then the Energy it discards, an attack's Energy to discard, or a play's pick; `modes` an attack's
  index; `disabled_reason` the engine's. Same-named hand cards make one move (the first in hand order).
  - A play that may open a choice (an Item, a Supporter, an Ability, a Stadium's use) is made on a fork
    (`_trial`): if it opens a choice over things its seat sees (in play, in a discard pile, in its own hand, or a
    Rare Candy pair of such), the play is listed once per answer (`answers`): Switch, Boss's Orders, Potion, Rare
    Candy, a Tool's holder, Ultra Ball's two discards.
  - **A several-card pick** is one action per set of names it allows, sizes from its fewest to its most, and the
    card's own pick alone when the sets are more than `SETS_CAP` = 12. Super Rod (up to 3 of a discard pile) is
    nearly always capped: the evaluation reads nothing of a library, so every set would score alike.
  - **A search** (a choice over a library: Nest Ball, Ultra Ball's search) is not listed per option: the play is
    listed once, and the pick is a later `choice` of the same seat, once the search shows the cards.
  - **The Energy field**: an attack or a retreat whose Energy give a choice is listed once per way to pay, the ids
    in `targets` (after a retreat's Benched Pokémon); once with none where every way has the same names.
- **`legal` at `choice`**: each answer the choice takes (`answers`): one per option, none where it allows none,
  sets as above. `kind` is the choice's kind (`promote`, `nest_ball`, `ultra_ball_search`, ...).
- **`Action.id`**: the kind, then what the move names (a card in a hand by its name, a Rare Candy pair part by
  part, any other object by its id), then the attack's index, joined by `|`. A world deals only hidden zones, so
  every object a move names is the same object in every world of one position.
- **`chance`**: a play whose rules text draws, searches, shuffles, flips or reveals (`is_chance`: Professor's
  Research, Iono, Judge, Nest Ball, Ultra Ball, Super Rod), and every attack and End turn (each runs the turn's
  end, the checkup's flips, a Prize the seat cannot see and the next seat's draw). Read from the text, not the
  fork: whether a search found a card on the true game's fork would tell the seat what its library holds.
- **`apply`**: at `main` the payload goes to `apply_pokemon_action`; a refusal changes nothing. A play listed with a
  pick answers the public choice it opens with `targets` (`game.submit_choice`); an accepted attack or End turn
  marks the main phase over; then `settle`. At `choice`, `game.submit_choice`, then `settle`.
- **`view`**: the seat's own and the other's boards (each Pokémon's name, HP left, damage, Energy by name in order,
  Tool, statuses, the cards beneath, played or evolved this turn, Ability used), discard piles, Prizes left, hand,
  library and Prize counts, the turn flags (`stadium_used_this_turn` read with `getattr`); the seat's own hand by
  name; the Stadium; turn, phase, who is active and who went first as "you"/"opponent"; an open choice's kind and
  seat, its options by name only when it is the seat's own. No object id.
- **`facts`**: the turn (phase, first player, active player, game turn count, `ending`); per seat its Prizes left
  and the five turn flags; per Pokémon in play, in zone order, its id, `turns_in_play` and the view's fields; an
  open choice (seat, kind, option ids, fewest, most); the promotions owed.
- **`outcome`**: the winner (`get_winner`), the cause (`deck_out` from the log's `PLAYER_LOSES`, else `prizes` if
  the winner took all, else `no_pokemon`), the turn.
- **`known_lists`**: each seat's owned cards by name, sorted.
- **`redeal`**: `redeal_pools(fork, seat, rng, [[library_seat, prize_cards_seat], [hand_other, library_other,
  prize_cards_other]])`, which also reseeds `state._rng`. While the seat's own search is open, its library is
  pooled alone, so the cards it is shown stay in it. Nothing is pinned: no served card reveals a hidden card to the
  other seat. A seat that once searched is not held to know its Prizes afterwards.

### The costs (step 8)

Median of 7 per call, CPU ms on the reference machine (`tests/time_bounds.at_reference`), at the first `main` decision of turns 4, 8 and 12 of three seeded games of the served Hard on both seats (`probes/costs.py`, `costs.txt`; this Mac at `nice -n 19`). `legal` is 0.09-0.12 ms with no Trainer in hand that may open a choice, and 1.7-4.0 ms with one or two (each made on a fork, `_trial`).

| Game, turn | Actions | fork | `fork_world` | redeal, the seat | redeal, the other | `apply` | `apply` End turn | `legal` | `state_digest` with facts | evaluation |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| seed 8, turn 4 | 6 | 1.618 | 1.619 | 0.060 | 0.060 | 0.052 | 0.100 | 0.110 | 0.388 | 0.064 |
| seed 8, turn 8 | 9 | 1.624 | 1.715 | 0.058 | 0.058 | 0.055 | 0.097 | 1.883 | 0.373 | 0.068 |
| seed 8, turn 12 | 8 | 1.669 | 1.734 | 0.055 | 0.050 | 0.052 | 0.101 | 1.910 | 0.373 | 0.067 |
| seed 17, turn 4 | 10 | 2.007 | 1.652 | 0.065 | 0.067 | 0.051 | 0.096 | 1.763 | 0.359 | 0.055 |
| seed 17, turn 8 | 7 | 1.674 | 1.735 | 0.061 | 0.060 | 0.050 | 0.100 | 0.090 | 0.398 | 0.073 |
| seed 17, turn 12 | 9 | 1.643 | 1.696 | 0.059 | 0.056 | 0.059 | 0.102 | 4.013 | 0.395 | 0.071 |
| seed 23, turn 4 | 8 | 1.627 | 1.660 | 0.063 | 0.059 | 0.048 | 0.093 | 1.735 | 0.364 | 0.059 |
| seed 23, turn 8 | 12 | 2.113 | 1.672 | 0.054 | 0.052 | 0.054 | 0.102 | 1.822 | 0.396 | 0.073 |
| seed 23, turn 12 | 5 | 1.697 | 1.728 | 0.048 | 0.049 | 0.059 | 0.100 | 0.120 | 0.379 | 0.068 |

The fork's round trip at turns 4, 8 and 12 is proof 4's (0.30-0.41 of a deep copy, 1.71-2.23 ms).

**cProfile** (`profile_plan.py`, `profile.txt`; CPU here at `nice -n 19`): one Hard plan at turn 8 of seed 8 took 1.63 s: 144 searched copies, 20 replays, 6 worlds, 34 merges, no replay ended early; 246 forks took 1.33 s of it (82%), 76 of them the legal list's trials (0.43 s, 26%); `pickle.loads` 0.88 s, `Pickler.dump` 0.44 s, `reducer_override` 0.22 s over 180,582 calls; `enum.__hash__` 0.43 s is the collector's time (CORE-4's reading). Its line: Evolve Charmeleon into Charizard ex, attach a Fire Energy, Burning Dark for 240. One Hard choice (the promotion of `pokemon-promote-one-prize`) took 0.22 s: 6 worlds dealt (0.17 s), 12 copies scored; it promoted Lapras.

What it means for PKM-9: a searched copy costs about 2.3 ms on the reference machine and a replayed line 2-6 ms; a Hard plan (164 copies) about 0.5 s (the profiled plan took 1.63 s of CPU here, where its forks read 5.4 ms each against 1.6-2.1 on the reference machine); a Hard turn 0.9-1.1 s at p50 and 2.2-2.4 s at p95, re-plans included. The trials of `legal` are a quarter of a plan; caching them per position, or reading a public pick without a fork, is the cheapest saving left.

### The replay

`tests/ai/pokemon/test_replay.py` plays one random-legal game (seed 5, Fire against Water) and one legacy game
(`legacy` against `legacy-medium`, seed 6, Water against Fire) through the registry in fresh processes: under
`PYTHONHASHSEED` 1 and 2, and with the id stream disturbed (up to 3 and 7 extra `new_id()` draws after every move,
from a fixed stream). All give one id-free digest (4 passed). A wider probe (`probes/replay_many.py`): 90 games
(30 seeds each of random against random, `legacy` against `legacy-medium`, `legacy-easy` against `legacy`) gave
the same digest in two processes (`replay_many.h1.json`, `.h2.json`).

**No line on the ladder's paths orders by raw id.** Two lines that would, found by reading, neither on a path the
registry plays:

- `src/engine/pokemon_legal_actions.py:480` and `:482`: `legal_pokemon_actions` sorts the hand and the seat's
  Pokémon by `(name, id)`, so two same-named cards come in id order, which `uuid4` makes new in every process. Its
  callers: the puzzle loader (`tests/ai/pokemon/puzzle_setup.py`), the Codex referee and `validate_pokemon_action`.
  Also `:737` and `:777` (`visible_pokemon_packet`, the referee's packet). The fix is PKM-7's for the offers:
  sort by name, then zone order. Not my file.
- `src/engine/pokemon_status.py:89`: `remove_all_status` walks a set of strings, so with two statuses at once
  (Poisoned and Asleep) the order of its `PKM_REMOVE_STATUS` events moves with `PYTHONHASHSEED`. No served card
  gives two statuses (only Icy Wind's Asleep), so no served game meets it. Fix: `sorted(...)`. Not my file.

### The registry (`src/ai/pokemon/registry.py`)

- Rungs: `random` (`RandomLegal`), `regular` and `hard` (`Bot`), `legacy` (the legacy bot's `hard`, the served
  Hard), `legacy-medium`, `legacy-easy`. Pairings: Fire against Water and Water against Fire.
- **The legacy stream**: each legacy seat owns `random.Random(bot_seed)`; `_own_random` swaps it in for the global
  `random` around each `take_turn` and `make_choice` (`random.getstate()`/`setstate()`) and swaps the global state
  back after, nested calls included. `test_a_legacy_seat_draws_on_its_own_stream_and_leaves_the_global_random_as_it_was`.
- **The answer table** (in the docstring): a port bot answers every decision through `PORT`; a legacy seat's
  `main` is its `take_turn` on the game, as `run_turn` asks it (with the seats' legacy bots as the turn manager's
  `pokemon_ai_handler` for that call only, so no fork copies them), then the turn ends through `settle`; a legacy
  seat's `choice` is its `make_choice` (the choice's own pick if it names none), then `PORT.apply`. A choice put to
  a legacy seat inside its own turn is answered there, inline, as the server answers it.
- **The deal** is the server's: each card added with the server's foil roll from the state RNG, each library
  shuffled, then `setup_game` (the planner bot's opening through `Bot.make_choice`, a legacy seat's through its
  `make_choice`, a random seat's the rule's own), then `start` (the first `begin_turn`).
- **`CAPS` = 99 turns, 264 calls**: with the caps lifted, run seed 1, `legacy` against `legacy` (100 games: 73 on
  Prizes, 25 with no Pokémon, 2 deck-outs; longest 36 turns, most calls 35) and `random` against `random` (100
  games: 88 deck-outs, 12 with no Pokémon; longest 66 turns, most calls 176): ceil(1.5 × 66) and ceil(1.5 × 176)
  (`caps.txt`).
- `casts` counts a Trainer played, a Basic benched (not at the opening), an evolution, an Energy attached and an
  Ability or a Stadium used; `in_play` the Pokémon in play at the end; `digest` the event log, id-free.

### The bot (`src/ai/pokemon/bot.py`, `features.py`, `weights.json`, `plans.py`)

- **The evaluation** (`features.Evaluation`, one pass over the position; seat's minus the other's where both have it):

  | Feature | Weight | Reason (`weights.json`'s `"fit"`) |
  |---|---:|---|
  | `prizes` | 10 | the score: six Prizes win, so a Prize outweighs every other term of a turn |
  | `race` (1/turns to knock out the other Active with the Energy attached now, Weakness counted, less the other's) | 4 | a knockout next turn is worth most of the Prize it takes; being knocked out next turn costs as much |
  | `ready` (can attack now 1 Active / 0.4 benched; one Energy short 0.5 / 0.2) | 1.5 | one Energy a turn is the clock |
  | `energy` (attached Energy an attack its holder can pay with its deck's Energy uses) | 0.6 | a turn of the clock banked |
  | `waste` (Energy beyond that) | -0.4 | six Water on a Lapras that needs three; any on Riolu |
  | `evolution` (Stage 1 0.5, Stage 2 1; a Rare Candy pair in hand 0.5) | 2 | the deck's plan is a Stage 2 ex |
  | `bench` (up to two) | 1.5 | with none, the next knockout ends the game |
  | `supporters` (in the seat's hand, up to two) | 0.5 | the one draw or gust of a turn |
  | `gust` (a card in hand that brings up the other Bench, up to one) | 1.5 | Boss's Orders is worth the knockout it sets up, not a stall |
  | `hand` (up to ten; counts are public) | 0.15 | options; Iono's comeback |
  | `deck` (10 cards or fewer left) | 4 | drawing from an empty deck loses |
  | `damage` (share of HP × Prizes it gives) | 3 | half an ex is a Prize's worth |

  A Pokémon the other Active knocks out with Energy attached now counts no `ready` and no `energy` (pokemon.md §2:
  "Put it on the Pokémon that attacks next turn, not on the one about to be knocked out"). Weights are set by hand
  from the note; no fit from positions yet (the `"fit"` key says so).
- **The prior**: an attack that knocks out the other Active (10), Boss's Orders onto a Pokémon the Active knocks
  out (9), an evolution (8), an Energy (7), a Basic benched (6), an Item, an Ability or a Stadium's use (5), a
  Stadium played (4), a draw Supporter (3), another Supporter (2.5), another attack (2), a retreat (1.5), End
  turn (0).
- **The threat**: none. `race` already reads how soon the other Active knocks out the seat's; the other seat's
  reply over worlds is PKM-9's (U13). The one position that needed more than the evaluation's first draft was
  `pokemon-boss-without-attacker` (Boss's Orders spent to stall an Active with no Energy): the `gust` term, not a
  threat, settled it.
- **Choices** (`planner.choose`): each answer applied in each of the budget's worlds and scored by the
  evaluation's mean; no solver.
- **The opening** (`plans.opening`): the Active is the Basic that survives the most turns against the other deck's
  Basics attacking with what two of their Energy pays, then needs the fewest Energy to attack with its own deck's
  Energy, then has the most HP; the rest of the Basics are benched while the Bench has room. Lapras for Water;
  Growlithe over Charmander for Fire. **How it is reached**: the opening is chosen in `setup_game`, which asks a
  bot seat through the turn manager's handler (`make_choice` for `OPENING_ACTIVE` and `OPENING_BENCH`). The
  registry passes the seat's `Bot` there for the setup; in a served match PKM-9's swap makes the seat's bot in
  `PokemonSeatBots` a `Bot`, whose `make_choice` answers the opening (and nothing else: every other choice is a
  port decision).
- **`BUDGETS`** (search nodes / beam / worlds / replay lines): Hard 144/12/6/4 (164 copies a plan), Regular
  64/8/3/2 (68). Set from the per-call costs below and measured against `legacy` on run seed 101 through
  `bench`'s meter (`budget.txt`): PLAN's Hard preset 256/16/8/6 read a whole turn at 1.50 s p50 and **4.37 s p95**
  (4 pairs), over §1.4's 3 s, because a turn plans again after each chance move and each re-plan of a budget at or
  above Regular's search nodes gets at least those; 160/12/6/4 read 1.10 s and 2.83 s; 144/12/6/4 read 1.08 s and
  **2.37 s**, every other Hard decision **0.20 s** at p95 (6 pairs, 110 turns). Regular 64/8/3/2: 0.37 s and
  0.79 s, other decisions 0.10 s; PLAN's Regular preset (96/8/4/3) read 0.65 s and 1.75 s. The docstring holds the
  same.

## The positions

`python3 -m pytest -q -p no:cacheprovider tests/ai/pokemon/test_bot_puzzles.py -rA` at `934a68eed`: 45 passed.
Every position passes at Hard over bot seeds 0 to 4 (the same action at every seed) and at Regular (seed 0). Times
are each decision's CPU ms on the reference machine (`tests/time_bounds.Meter`). All 9 blunders and all 13
play-well positions pass.

| Position | Class | Hard's action, bot seeds 0-4 | Hard ms | Regular's action | Regular ms |
|---|---|---|---:|---|---:|
| `pokemon-riolu-stranded-switch` | blunder | play_item switch -> squirtle (pass, 5 of 5) | 174-233 | play_item switch -> squirtle (pass) | 128 |
| `pokemon-no-retreat-into-dead-attacker` | blunder | attack lapras mode 0 (pass, 5 of 5) | 76-123 | attack lapras mode 0 (pass) | 79 |
| `pokemon-free-ko` | blunder | attack squirtle mode 0 (pass, 5 of 5) | 58-108 | attack squirtle mode 0 (pass) | 31 |
| `pokemon-free-ko-other-hand` | blunder | attack squirtle mode 0 (pass, 5 of 5) | 67-104 | attack squirtle mode 0 (pass) | 70 |
| `pokemon-power-up-blastoise` | blunder | attach_energy water -> blastoise (pass, 5 of 5) | 69-112 | attach_energy water -> blastoise (pass) | 34 |
| `pokemon-boss-without-attacker` | blunder | end_turn (pass, 5 of 5) | 69-118 | end_turn (pass) | 80 |
| `pokemon-potion-on-riolu` | blunder | play_item potion -> lapras (pass, 5 of 5) | 174-232 | play_item potion -> lapras (pass) | 104 |
| `pokemon-retreat-riolu-to-lapras` | blunder | retreat riolu -> lapras (pass, 5 of 5) | 131-137 | retreat riolu -> lapras (pass) | 42 |
| `pokemon-no-overstack-lapras` | blunder | attach_energy water -> blastoise (pass, 5 of 5) | 186-249 | attach_energy water -> blastoise (pass) | 176 |
| `pokemon-rare-candy-blastoise` | play_well | play_item candy (pass, 5 of 5) | 169-217 | play_item candy (pass) | 49 |
| `pokemon-wave-splash-ko` | play_well | attack wartortle mode 0 (pass, 5 of 5) | 62-111 | attack wartortle mode 0 (pass) | 85 |
| `pokemon-splash-arch-ko` | play_well | attack lapras mode 1 (pass, 5 of 5) | 76-124 | attack lapras mode 1 (pass) | 35 |
| `pokemon-boss-charmander` | play_well | play_supporter boss -> charmander (pass, 5 of 5) | 146-322 | play_supporter boss -> charmander (pass) | 178 |
| `pokemon-boss-then-ko` | play_well | attack wartortle mode 0 (pass, 5 of 5) | 35-127 | attack wartortle mode 0 (pass) | 31 |
| `pokemon-ember-trade` | play_well | attack charmander mode 0 (pass, 5 of 5) | 50-121 | attack charmander mode 0 (pass) | 31 |
| `pokemon-boss-squirtle` | play_well | play_supporter boss -> squirtle (pass, 5 of 5) | 250-320 | play_supporter boss -> squirtle (pass) | 146 |
| `pokemon-no-research-with-candy` | play_well | play_item candy (pass, 5 of 5) | 483-1101 | play_item candy (pass) | 355 |
| `pokemon-iono-comeback` | play_well | play_supporter iono (pass, 5 of 5) | 430-891 | play_supporter iono (pass) | 317 |
| `pokemon-promote-one-prize` | play_well | promote -> lapras (pass, 5 of 5) | 32-212 | promote -> lapras (pass) | 16 |
| `pokemon-keep-two-benched` | play_well | play_basic squirtle (pass, 5 of 5) | 113-120 | play_basic squirtle (pass) | 36 |
| `pokemon-never-retreat-blastoise` | play_well | attack blastoise mode 0 (pass, 5 of 5) | 76-144 | attack blastoise mode 0 (pass) | 77 |
| `pokemon-no-energy-on-riolu` | play_well | attach_energy water -> lapras (pass, 5 of 5) | 293-324 | attach_energy water -> lapras (pass) | 192 |

The `free-ko` twins (`pokemon-free-ko`, `pokemon-free-ko-other-hand`) get one action at Hard and at Regular:
`attack squirtle mode 0` (`test_the_twins_get_one_action`). No position was changed.

## The ladder's first reading (step 9; tuning seeds only, run seed 101; not the bar)

Each run 24 pairs (48 games), `scripts/ladder.py run --game pokemon --a <A> --b <B> --pairs 24 --run-seed 101
--out <scratch>/...`. The three Hard runs ran on the suite box at `7d20f2ca1` through `box/remote_ladder.sh` (a
copy of `remote_suite.sh` whose run line runs the ladder, one run after the other at `nice -n 19` and idle I/O;
JSON and logs in `box/ladder/`); the two Regular runs ran on this Mac at `nice -n 19` (`ladder/`; the self-play
run took 11.4 CPU-minutes, a little over the 10 the rule gives this Mac). Times are `bench`'s meter, CPU ms on the
reference machine (`timing.reference.matches` true in all five).

| A against B | Where | A's paired share [95%] | A's games won-lost | Causes | Caps hit | A's whole turn p50 / p95, other decisions p95 (ms) |
|---|---|---|---|---|---|---|
| hard against legacy | box | 0.583 [0.521, 0.667] | 28-20 | Prizes 27, no Pokémon 21 | none | 944 / 2,195; 159 |
| regular against legacy | Mac | 0.521 [0.417, 0.625] | 25-23 | Prizes 30, no Pokémon 18 | none | 390 / 811; 106 |
| hard against random | box | 0.979 [0.938, 1.000] | 47-1 | Prizes 12, no Pokémon 32, deck-out 4 | none | 970 / 2,245; 183 |
| hard against regular | box | 0.542 [0.458, 0.625] | 26-22 | Prizes 34, no Pokémon 14 | none | 912 / 2,317; 146 (Regular 368 / 738; 110) |
| regular against regular (the floor) | Mac | 0.500 [0.500, 0.500] | 24-24 | Prizes 34, no Pokémon 13, deck-out 1 | none | 383 / 807; 111 |

Per decision, A's p50 and p95: hard 70 and 1,076 ms (against legacy), 116 and 1,105 (random), 78 and 1,030
(regular); regular 26 and 433 (legacy), 27 and 429 (self-play). Errors: none in any run. CPU per game on the box:
23.2 s (hard against legacy), 23.3 s (random), 34.8 s (regular).

**Why the shares against legacy and Regular sit near 0.5: the deal decides, by the Water deck.** In every run but
the one against random, Water won almost every game whoever played it: 44 of 48 in hard against legacy, 41 of 48
in regular against legacy, 42 of 48 in hard against regular, 48 of 48 in Regular's self-play. Each pair plays one
deal twice with the bots swapped, so a pair scores 0.5 whenever Water wins both games, and a bot's share above 0.5
is half the rate at which it wins as Fire against the other bot's Water, less the other's rate. Hard won 4 of its
24 games as Fire against legacy's Water and legacy none of its 24 as Fire against Hard's Water (0.583); against
Regular, Hard won 4 of 24 as Fire and Regular 2 of 24 (0.542). Every Fire Pokémon is weak to Water (Water Gun 20 is
40, Splash Arch 100 is 200), and no Water Pokémon is weak to Fire (`pokemon.md` §2, "Fire plays from behind on
type"). Criterion 1's 0.60 needs Hard to win about one Fire game in five more than legacy does; it is a finding for
PKM-9, which reads the bar (the coordinator's discordant-deals reading of §1.10 fits this matchup: the Water seat is
one the legacy bot already wins), and for PKM-10's retune of the decks.

**The fire census** (cards played, by bot; `casts`): in each of the three Hard runs Hard played every card of
both decks, but Super Rod in its Water games against legacy and against Regular. Hard against legacy, its counts: Fire Energy 192, Water Energy
142, Nest Ball 69, Charmander 46, Professor's Research 41, Pidgey 38, Growlithe 37, Boss's Orders 32, Potion 31,
Lapras 24, Squirtle 22, Arcanine 20, Charmeleon 20, Switch 20, Iono 19, Charizard ex 17, Judge 17, Ultra Ball 16,
Rare Candy 13, Wartortle 12, Blastoise ex 9, Riolu 5, Super Rod 3; legacy's: Water Energy 199, Fire Energy 149,
Nest Ball 80, Lapras 46, Professor's Research 46, Charmander 38, Switch 37, Boss's Orders 36, Ultra Ball 36, Iono
35, Squirtle 34, Judge 33, Growlithe 32, Potion 32, Wartortle 28, Pidgey 23, Charmeleon 19, Super Rod 19, Blastoise
ex 18, Riolu 17, Arcanine 11, Charizard ex 10, Rare Candy 6. The other runs' censuses are in the JSON files. Hard
benches Pidgey often (a 60-HP body; the `bench` term counts any Benched Pokémon) and benched Riolu 5 times in
24 Water games (a body on the Bench; `waste` counts any Energy put on it).

## Tests added (85 ids, all passing at the head)

- `tests/ai/pokemon/test_port.py` (9): `test_legal_holds_exactly_the_moves_apply_takes_at_200_seeded_positions`
  (every listed action applied on a fork: enabled taken, disabled refused with its reason and nothing changed;
  every board offer listed; listing changes nothing); `test_a_public_target_trainer_is_listed_once_per_target[switch|boss|potion]`;
  `test_nest_ball_is_listed_once_as_chance_and_its_pick_is_a_choice`; `test_ultra_balls_discards_are_its_targets_and_its_search_a_later_choice`;
  `test_the_energy_a_move_discards_is_listed_per_set_where_it_matters_and_once_where_it_does_not`;
  `test_an_id_names_one_move_in_every_world_of_a_position`; `test_a_whole_random_legal_game_plays_through_play_port_to_its_end`.
- `tests/ai/pokemon/test_fork.py` (6): `test_closures_point_only_into_the_fork`;
  `test_stepping_a_fork_two_turns_through_the_port_leaves_the_original`;
  `test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8`; `test_the_fork_is_cheap_at_turn_8`;
  `test_a_fork_keeps_the_cards_beneath_each_evolved_pokemon_and_a_knockout_moves_the_fork_s_stack_alone`
  (regression test, PKM-5); `test_a_fork_of_a_live_session_at_the_persons_main_decision_holds_no_session_and_plays_on_to_its_end`
  (PKM-3's find: the bot seat's choices are port decisions).
- `tests/ai/pokemon/test_redeal.py` (6): `test_no_world_keeps_a_librarys_top_five_the_prizes_or_the_rng[0|1]`;
  `test_two_games_the_seat_cannot_tell_apart_deal_one_world`;
  `test_a_redeal_leaves_every_card_beneath_attached_discarded_and_the_stadium_where_they_were` (regression test,
  PKM-5); `test_while_the_seat_searches_its_library_the_cards_it_is_shown_stay_in_it`;
  `test_the_redeal_cost_for_each_seat_is_recorded`.
- `tests/ai/pokemon/test_replay.py` (4): `test_a_seeded_game_replays_in_two_processes[legacy|random]`;
  `test_a_seeded_game_replays_with_the_id_stream_disturbed[legacy|random]`.
- `tests/ai/pokemon/test_registry.py` (9): `test_the_registry_meets_the_bench_contract`;
  `test_one_pair_of_each_rung_against_legacy_finishes_with_no_error[random|regular|hard|legacy|legacy-medium|legacy-easy]`;
  `test_a_random_pair_replays_under_two_hash_seeds`;
  `test_a_legacy_seat_draws_on_its_own_stream_and_leaves_the_global_random_as_it_was`.
- `tests/ai/pokemon/test_bot.py` (6): `test_two_true_states_with_one_view_get_one_main_action[hard|regular]`;
  `test_two_true_states_with_one_view_get_one_choice`;
  `test_a_game_with_the_bot_on_both_seats_plays_to_its_end_through_play_port`;
  `test_regular_and_hard_differ_only_in_their_budget`;
  `test_over_20_games_against_legacy_hard_sends_no_refused_action_and_retreats_to_its_bench_only` (marked `slow`:
  7.6 min here, so over five minutes on the box; regression test of PKM-3's legacy faults, by construction).
- `tests/ai/pokemon/test_bot_puzzles.py` (45): `test_hard_passes_the_position_over_bot_seeds_0_to_4[<22 ids>]`,
  `test_regular_passes_the_position[<22 ids>]`, `test_the_twins_get_one_action`.

`tests/ai/pokemon/seeded.py` holds the tests' seeded games (no test of its own). No test was deleted; no test
outside my files changed.

## What the brief asked that I did not do, or did otherwise

- **`puzzle_setup.py`'s `legal_now` and `apply_now` stay on the rules API**, not moved onto `PORT` (the brief left
  it to me): the puzzle checks pass as they are, and the bot's positions map the port's `Action` themselves
  (`test_bot_puzzles.normalize`).
- **`legal` is not the board's list one for one**: same-named cards in a hand are one move (the first in hand
  order), so the planner spends no copy on a second Fire Energy. Every offer is still listed by its name
  (`test_legal_holds_exactly_the_moves_apply_takes_at_200_seeded_positions` checks it).
- **The Energy a move discards rides in `targets`** (after a retreat's Benched Pokémon): the core's `Action` has no
  field for a cost's choice. No served deck mixes Energy types, so no served game meets it.
- **No weights fit from positions**: hand-set from the note (the `"fit"` key says so); the fit is optional.
- **The step-0.1 run at the cut**: the first one (`step0_1.contaminated.txt`) ran while I began step 1's edit in
  the worktree; I restored the cut's file, ran it again clean (`step0_1.cut.txt`) and kept that one.
- **The Regular self-play reading ran here** and took 11.4 CPU-minutes, over the Mac's 10.
- **The box run of the ladder** left its ssh open after the three runs had ended on the box (its out folder was
  complete, no process of mine running there); I copied the files back with `rsync` and stopped my own ssh by its
  process id.
- **The suite's label** is `after-PKM-8`, not `after`: another unit's suite ran on the box under `after` at the same
  time, and the label names the box's worktree and out folder (which the script empties first). Its three files
  were copied to `after.xml`, `after_direct.txt` and `after.pytest.log` for the command the prompt names.

## Breaks for others

- **PKM-9**: `scripts/play/pokemon_codex_match.py:179-227` (`begin_turn_if_needed`, `end_turn`) is a second copy of
  the turn's steps; `PokemonTurnManager.begin_turn()` and `end_turn()` (with `settle` in `src/ai/pokemon/port.py`)
  replace it. Its `answer_open_choices` still checks no knockout after its answers (PKM-5's find).
- **PKM-9 (the swap)**: the server's `run_turn` asks a bot seat for `take_turn`, which `Bot` does not have; seating
  `Bot` means driving the bot's turn through `PORT` decisions (`PORT.decision`/`apply` until the decision leaves the
  seat) inside `_run_ai_turn`, or a `take_turn` that does it. `Bot.make_choice` answers only the opening; through
  `PORT` every other choice is a decision. The bot's opening reaches a served match once `PokemonSeatBots` holds a
  `Bot`.
- **PKM-9 (the bar)**: Water wins about nine games in ten whoever pilots it (step 9), so criterion 1's 0.60 against
  legacy rests on Fire games; the discordant-deals reading or PKM-10's retune. Cost per pair on the box: 46 s of
  CPU against legacy or random, 70 s against Regular; 200 pairs are 2.6 CPU-hours against legacy, 3.9 against
  Regular, and the 1,000 held-out pairs of criterion 3a about 13 CPU-hours (one process, `nice -n 19`).
- **PKM-9 (cost)**: the legal list's trial forks are a quarter of a Hard plan (step 8's profile).
- **The Pokémon track, whichever unit next holds `src/engine/pokemon_legal_actions.py`**: `legal_pokemon_actions`
  orders same-named cards by `(name, id)` (`:480`, `:482`) and `visible_pokemon_packet` by `(name, id)` (`:737`,
  `:777`): ids are `uuid4`, so the puzzle loader's and the Codex referee's lists move between processes; sort by
  name, then zone order, as `offered_pokemon_actions` does.
- **The same, for `src/engine/pokemon_status.py:89`**: `remove_all_status` walks a set of statuses, whose order moves
  with `PYTHONHASHSEED`; `sorted(...)` fixes it. No served card gives two statuses at once, so no served game meets it.
- **Whoever next holds `tests/test_pokemon_checkup_log.py`**: it awaits `turns._run_draw_phase()`; calling
  `turns._draw_for_turn()` lets the coroutine wrapper in `pokemon_turn.py` go.
- **The coordinator**: no core change was needed. The core's `Action` has no field for a cost's choice (the Energy
  a move discards rides in `targets`). `remote_suite.sh`'s label `after` is one box worktree and out folder for every
  unit: two units that run it at once share them (this unit used `after-PKM-8`).
- **No rule the port found wrong.**
