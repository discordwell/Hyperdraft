# MC-9 report: Minecraft's forward model, one legal-action list and one synchronous `apply`; a seeded game that replays; the fork test and the ladder's registry; the board reads the list

Branch `hd-w6/MC-9`. A late unit: its cut is `b536b3938bb97a92b379ffd7048b9f14e968a22c` (`hd-w6-all` after CORE-4, MC-6 and every other early unit merged; "Merge hd-w6/CLK-6 into hd-w6-all"). Scratch paths below are relative to the run's scratch folder, `<scratch>/hd/w6/MC-9/`.

## What a player and a caller see now

| | At the cut | At the head |
|---|---|---|
| Explore on a level-3 biome | lit; the click is refused | greyed, "Biome cannot be upgraded further" on hover (vitest `disables Explore on a level-3 biome`; server test through a live match) |
| A Block after the day's discount is spent | Play lit (`canPlayCard` true); the engine refuses "Not enough materials" | greyed with that reason (hook vitest; server test: the offer's request is answered `(False, "Not enough materials")`) |
| A card played while a targeted card waits for its target | the first card stays lit with "Target …" (vitest at the cut: `found <button title="Target Zombie">`) | nothing stays lit |
| A person blocks | the log reads "Human acted." | "Human blocked Zombie with Iron Golem." (server test, live match) |
| A caller (bot, ladder, test) | no list, no synchronous `apply` across a turn's end | `src/engine/minecraft_legal_actions.py`: `decision`, `legal_actions`, `apply`, `start`, `from_request`, `to_request`, `state_facts`, `declaration`, `block_answer`; a person's moves go through `apply` |
| `mode_state` | `targets` (hand card to its targets) | `legal`: every offer of the deciding person or Ultra seat, `{id, kind, label, disabled_reason, request}`; `targets` is gone |
| The ladder | no Minecraft | `src/ai/minecraft/registry.py`: `random` and `legacy`, every game a function of its seed |
| A seeded all-legacy game under two id streams (`probe_ties.py`) | 4 of 12 replay | 12 of 12 |
| A person's attack on a defender that is not a bot (an Ultra seat, a second person) | the engine blocked for it with the bot's choice, never asking | the defender is asked (PLAN §4.7, the item in MC-11's row; a consequence of `auto_block=False`, with a regression test) |
| A sick Alex's Scout (Haste, MC-6) | the board's `canUseMob` kept its Worker button grey (MC-6's report) | the board reads the engine's offer: the Scout mines the turn it is played |

Bot play changes only where the legacy bot met two cards of equal score (step 1).

## Commits, in order

| Commit | Step | Subject |
|---|---|---|
| `839fde5b687de2cc7e73b00d6119596c32c7ec2b` | 1 | the legacy bot breaks a tie between equal cards by hand order, not by object id |
| `9d292520115c00f5a5f792b67ab6b0fd88ce9beb` | 2 | a turn's start and end are two synchronous steps |
| `759d83b75a034f2a3d6467775e45128758a38237` | 3 | one legal-actions list and one synchronous apply (`minecraft_legal_actions.py`) |
| `57c5ef2aff6332ae532fdcfe2e920c28e837011a` | 4 | a person's move goes through apply; a person's attack asks a defender that is not a bot |
| `e12f75153a05500969abda0f6ae09a331c75a630` | 5 | the registry, with the random and legacy rungs (and `apply(end)` writes no End Turn event) |
| `a23ed8b60a5302af7a5d089f0fe9086ddc6a6744` | 6 | the fork test, and what a fork and a step cost |
| `fa96c55ba2eac9a7f15282d2e26df01fb9a8ec6a` | 7 | `mode_state.legal` in place of `targets`; a block's log line names the blocker |
| `f8dbcb7a3f3a1c3f09c8b19c9e3605897e19c880` | 8 | the board reads the server's legal list; a played card ends a target pick |
| `50a3d8e0d58737a2c2318d7e25b2c782d67963ef` | 9 | the Ultra prompt: `mode_state.legal` in place of `mode_state.targets` |
| `d2537e563cbe57a3915cfa4e50bdc2cb0df40790` | 3 (fix) | a refused Worker's label is cut to six words like the others |
| `6b1f77fb9f3627d2df92dfa929f7c0f19fe8d3b3` | 7 (test) | the block log-line test sends the block itself, so at the cut it fails on the line |
| this report's commit | report | docs(draft-door): MC-9's report |

The suite ran at `6b1f77fb9`; the report's commit changes only this file.

## Files changed (`git diff --numstat b536b3938..6b1f77fb9`)

| File | + | − |
|---|---|---|
| `src/engine/minecraft_legal_actions.py` (new) | 531 | 0 |
| `src/engine/minecraft_turn.py` | 50 | 41 |
| `src/server/modes/mc.py` | 45 | 21 |
| `src/ai/minecraft/__init__.py` (new) | 1 | 0 |
| `src/ai/minecraft/registry.py` (new) | 266 | 0 |
| `src/ai/minecraft_adapter.py` (the tie, `:869`) | 1 | 1 |
| `frontend/src/hooks/useMinecraftGame.ts` | 56 | 46 |
| `frontend/src/hooks/useMinecraftGame.test.ts` | 29 | 1 |
| `frontend/src/components/game/MCGameBoard.tsx` | 51 | 30 |
| `frontend/src/components/game/MCGameBoard.test.tsx` | 88 | 16 |
| `prompts/ultra_ai/minecraft.md` (the `mode_state` line and the `MC_PLAY_CARD` row) | 9 | 3 |
| `tests/test_minecraft_legal_actions.py` (new) | 392 | 0 |
| `tests/test_minecraft_legal_server.py` (new) | 225 | 0 |
| `tests/ai/minecraft/test_replay.py` (new) | 81 | 0 |
| `tests/ai/minecraft/test_registry.py` (new) | 115 | 0 |
| `tests/ai/minecraft/test_fork.py` (new) | 228 | 0 |
| `tests/test_minecraft_targets.py` (`test_the_client_is_told_each_hand_cards_targets` deleted) | 0 | 22 |

`MCGameView.tsx` and `puzzle_setup.py`/`puzzles.yaml` did not need a line: no position's answer moved.

## Step 0 at the cut

- Tests (step 0.1's command): `5 failed, 576 passed`. The five are the recordings of mtg, hearthstone, pokemon, yugioh and minecraft (minecraft: `snapshot 65 ... .state.battlefield[7].domain: 'TOKEN' != 'MC'`, MC-6's change; the integration re-records). `step0_tests.base.txt`.
- Tie probe (`probe_ties.cut.txt`): `served legacy bot: 4 of 12 games give one digest under two id streams`, `tie on the score alone: 12 of 12`. The diverging games (`which_ties.py`): 1001, 1003, 1004, 1005, 1006, 1007, 1008, 1009.
- Fork probe at the cut, on CORE-4's fork, load 9.0 (`probe_fork.cut.txt`): reference ms 1.73 / 2.13 / 1.85 (raider v compleated_dominion, turns 4/8/12) and 1.79 / 2.32 / 2.22 (deep_dark_echo v bastion_raid); fork per deep copy 0.30 to 0.43; 100-101 objects, 31 interceptors; `closure_census` (0, 3). At `910384974`, before CORE-4: reference 3.35 to 5.10 ms, 0.58 to 0.98 of a deep copy (the planner's `probe_fork.base.txt`).
- The four breaks, reproduced at the cut: the step-8 `startPlay` vitest fails with the Putrefy target still lit; the server test of a person's block fails on `'Human acted.' == 'Human blocked Zombie with Iron Golem.'`; the board's Explore vitest fails on `Received element is not disabled`; the hook vitest fails on `canPlayCard` true for a Block at its discounted price with the discount spent (`proof1.client.cut.txt`, `proof1.cut.txt`).
- Bot digest (MC-6's `bot_digest.py`, 24 seeded all-legacy games): `24 games, 552 turns, 8762 events`, identical twice (`digest.cut.run1/2.jsonl`). It differs from MC-6's verified head digest in 2 of 24 games (1011, 1023: the empty-library loss now comes before a main phase's start), a change of a unit merged into the cut before MC-9, not traced here; every comparison below is against this cut's digest.
- Minecraft recorded to `minecraft.base.json`.
- `ruff check --select F` on step 0.7's paths: `All checks passed!` (`ruff.base.txt`).
- The suite's base files: the coordinator's `<scratch>/hd/base6b/base.xml` and `base_direct.txt`, made at this cut.

## As built

### The types

```python
Kind = Literal["main", "block"]

@dataclass(frozen=True)
class MCDecision:
    seat: str    # the player id that owes it
    kind: Kind   # "main": the active seat's turn; "block": the defender, while a declaration waits
    turn: int

@dataclass(frozen=True)
class MCAction:
    kind: str                                    # play | mine | explore | avatar_attack | declare | block | end
    seat: str
    card: Optional[str] = None                   # play: the hand card; mine: the Worker (None: the avatar mines)
    cell: Optional[tuple[int, int]] = None       # play: a grid card's cell (x, y)
    target: Optional[str] = None                 # play: the target (mc.target_choices; an avatar is its player id)
    biome: Optional[int] = None                  # mine, explore
    column: Optional[int] = None                 # avatar_attack
    attackers: tuple[tuple[str, Aim], ...] = ()  # declare: (mob, column) pairs, in the order they deal damage
    blocks: tuple[tuple[str, str], ...] = ()     # block: (attacker, blocker) pairs; () is "no block"
    disabled_reason: Optional[str] = field(default=None, compare=False)
    label: str = field(default="", compare=False)
    # id: JSON of [kind, seat, each set field], stable for one action in one position

@dataclass(frozen=True)
class MCResult:
    ok: bool
    reason: str                 # the engine's answer: why it refused, or what it did ("Card played")
    events: tuple[Event, ...]
```

`Aim` is `int | str | None`: a column 0 to 2 in every listed offer; a request with no usable column keeps its legacy target id (a string, which the engine maps to that card's column, `mc._column_from_raw`) or None (the engine picks), so `from_request` changes no answer. `MCResult.reason` holds the engine's message when the move is taken too, because `execute_action` returns it and tests read it (`(True, "Mined biome")`).

### `decision`

None once the game is over, before the first turn begins (no active seat) and between a turn's end and the next one's start (`turn_state.phase == ENDING`). `block` of `minecraft_combat["defending_player"]` while the combat waits at `declare_blockers`; else `main` of `state.active_player`.

### The offers, as built

At `main`, in this order: plays (hand order), Worker mines (battlefield order × biome), the avatar's mines (per biome), explores (per biome), avatar attacks (columns 0 to 2), declarations (own mobs in battlefield order × column), `end`. At `block`: one offer per (attacker in declared order, defender's mob in battlefield order), then the empty `block` ("No block").

| Offer | Refused when (the engine's check read) | Reason given (the engine call's own words) |
|---|---|---|
| `play` | `card.controller != seat` | "You do not control that card" (`play_card`) |
| `play` | `target_choices` is `[]` | `target_refusal`: "No legal target for X" |
| `play` (grid card) | no empty cell | "Grid cell is occupied" (`play_card`; the offer carries cell (0, 0)) |
| `play` | not `can_pay(_discounted_cost(...))` (a spent day discount counts) | "Not enough materials" (`play_card`) |
| `mine` (Worker) | `attacker_refusal` is not None (tapped or exhausted; sick without Haste), once per Worker at its first unmined biome | "Worker is exhausted", "Worker is not ready" (`mine_biome`) |
| `mine` (Worker, ready) | the biome is mined | "Biome already mined this turn" (`mine_biome`) |
| `mine` (avatar) | the biome is mined, or the avatar action is used | "Biome already mined this turn", "Avatar action already used" (`mine_biome`) |
| `explore` | the avatar action is used, or the biome's name has no `BIOME_UPGRADES` entry | "Avatar action already used", "Biome cannot be upgraded further" (`explore_biome`) |
| `avatar_attack` (a column, never a bare target) | the avatar action is used | "Avatar action already used" (`avatar_attack`) |
| `declare` | `attacker_refusal`, once per mob (at column 0) | "X is exhausted", "X is not ready" (`attacker_refusal`) |
| `block` | `blocker_refusal` | "X is exhausted", "X already blocked this turn" (`blocker_refusal`) |
| `block` | not `can_block` | "Only Aerial or Reach can block X" (`declare_blockers`) |

A refused offer's words come from the engine call `apply` makes for it, run on the game itself: every refusal of `play_card`, `mine_biome`, `explore_biome`, `avatar_attack` and `declare_blockers` returns before the call changes anything, and `_refused` raises if a call it expected to refuse takes the move. The property test (below) shows each refused offer leaves a fork's digest as it was. The brief's table worded the full grid "No empty cell"; the engine's words are "Grid cell is occupied", and the model writes no wording of its own. Labels are at most 6 words with no ids ("Place Bed 2,3", "Play Putrefy on Zombie", "Steve's Helper mines Forest", "Avatar attacks column 2", "Block Zombie with Iron Golem", "End turn").

`apply`'s own gate, before the engine: "The game is over"; "Not your turn" (a seat that does not hold the decision); "Choose your blocks first" (a non-block move at a block decision); "No turn has begun" (`end` in a game no turn has begun in). A game set up by hand with no active seat (as `tests/test_minecraft_effects.py` builds one) has no decision, and its moves go to the engine's checks alone, as they always have.

### A declaration and a block answer

`declaration(offers)` joins `declare` offers into one action whose `attackers` are their (mob, column) pairs in the order given; `block_answer(offers)` joins `block` offers' pairs. Both raise on offers of two seats or another kind. `apply` hands the whole set to `declare_attackers(..., auto_block=False)` or `declare_blockers`, which take it whole or refuse it whole with the first refused entry's reason.

### `apply`

`end`: `end_turn()`, then `begin_turn()` for the next seat unless the game is over; it returns at that seat's `main`. It writes no End Turn event: that event records a person's request, and `_run_human_turn` still writes it (with it, a registry game of two legacy bots would not be the game `run_turn` plays). Any other action: its engine call, then `game.check_state_based_actions()` and `mc.handle_avatar_deaths`, with the deaths' events added to the result. A `declare` is the exception (round 2): it waits at the defender's `block` with its deaths unchecked. The `block` resolves the combat, `resolve_combat` checks the deaths once, after every attack, the attack triggers included, and play returns to the active seat's `main`. `MAX_MOVES_PER_TURN` stays in `_run_human_turn`.

### `begin_turn` and `end_turn` (`minecraft_turn.py`)

`begin_turn(player_id=None) -> list[Event]`: the active seat, the turn number, `reset_for_turn`, the start bonuses, the day flip, `TURN_START`, the draw, `PHASE_START`. `end_turn() -> list[Event]`: `PHASE_END`, the cleanup driven by `run_sync(self._do_cleanup_step())` (`run_sync` copied from Finance's into `minecraft_turn.py`; it raises if the coroutine ever waits), `TURN_END`, the next seat's index. `run_turn` is `begin_turn`, the bot's `take_turn` and pending block or the person's moves, then `end_turn`.

### `start`

`run_sync(game.start_game())` (the session's own start: the seats in the order added, `MinecraftModeAdapter.setup_starting_hands` with no mulligan handler, so six cards each and every hand kept; it never waits then), then `begin_turn()` for the first seat. Returns the events it logged. Used by the ladder and the tests, never by the server.

### `from_request` and `to_request`

`from_request(seat, action_dict)` reads the dict `modes/mc.py` hands the engine (`card_id`, `cell` through `mc._coerce_cell`, `target_id`, `worker_id`/`source_id`, `biome_index`, `kind`, `target_column`, `attackers`, `blockers`) and the client's names for the same fields (`targets`, `source_id`, `action_kind`). An unknown avatar kind and an unknown type stay unknown, and `apply` answers "Unknown avatar action" and "Unknown Minecraft action", as `execute_action` did. `to_request(action)` gives the `PlayerActionRequest` fields a client sends (`MC_PLAY_CARD` with `card_id`, `cell`, `targets`; `MC_ASSIGN_WORKER` with `source_id`, `biome_index`; `MC_AVATAR_ACTION` with `action_kind` and `biome_index` or `target_column`; `MC_DECLARE_ATTACKERS` with `attackers`; `MC_DECLARE_BLOCKERS` with `blockers`; `MC_END_TURN`). Every offer round-trips (`test_a_request_round_trips_through_to_request_and_from_request`).

### `state_facts`' keys

`players` (each seat's materials, gear, oil, avatar action used and exhausted, `max_life`, `has_lost`), `biomes` (each seat's biome dicts: name, level, yields, mined), `grid` (each seat's cells by occupant), `day` (`minecraft_day_phase`, `minecraft_round_turns`), `combat` (`minecraft_combat` as JSON: attackers with columns, defender, legal blockers, blocks), `turn_data` (every JSON entry: `mc_first_mine_used_*`, `mc_day_craft_discount_used_*`, `mc_blocked_this_turn`, `mc_human_players`), `battlefield` (each permanent's sickness, exhaustion, attacking, blocking, gear slot, keywords, P/T modifiers), `turn` (number, phase, active seat, the next seat's index). Ids are renumbered by `state_digest`.

### A person's move (`execute_action`)

`execute_action(player_id, action)` is `rules.apply(game, rules.from_request(player_id, action))`, returning `(ok, reason, events)`. A person's declaration waits for the block (`auto_block=False`); `_run_human_turn` runs `_run_pending_block_prompt` after each move. Its bot branch answers with the bot's `choose_blockers` and `resolve_combat`, as `auto_block=True` did, and now stores the combat's result as the person's answer, so a person's attack on the bot is still answered `(True, "Combat resolved")` (test `test_a_persons_attack_on_a_bot_is_blocked_by_the_bot_and_answered_with_the_combat`, which passes at the cut and the head). The events and their order are the cut's: the declaration's attack triggers, the combat, then the state-based check and avatar deaths, which `resolve_combat` makes once after every attack, so an avatar an attack trigger takes to 0 does not respawn at a Bed the same attack destroys. `_run_human_turn`'s own check after each move is gone: `apply` makes it after every taken move but a declaration, and `resolve_combat` after a declaration's combat (round 2; the build as first returned ran it between the triggers and the combat).

## The model's tests

`tests/test_minecraft_legal_actions.py` (49 tests): the property and the fuzz over 20 seeded random-legal games (seeds 4000 to 4019, `DECKS[i % 12]` against `DECKS[(i + 5) % 12]`, so every starter deck sits in seat 0 at least once; to turn 16), the puzzle agreement over the 20 positions of `tests/ai/minecraft/puzzles.yaml`, and the row's cases.

Totals over the 20 games (`proof1.head.txt`): **952 decisions visited; 8,102 enabled offers each applied on its own fork and taken, every one changing the digest; 11,617 disabled offers each refused on a fork with exactly its reason, the fork's `state_digest` with `state_facts` unchanged; 101 joined sets checked (whole declarations and block answers of enabled offers taken whole; with a disabled offer in them refused with its reason and nothing changed); 120,218 raw moves tried; accepted raw moves with no offer: 0.** The raw moves: each hand card with no cell or target, with each empty cell, with each permanent and each avatar as its target; each Worker at each biome; the avatar's mine and explore at each biome and attack at no column and each column; each single-mob declaration at each column; at a block, each of the defender's mobs against each attacker and the empty answer. Each goes to the `mc.*` call `execute_action` made at the cut (declarations with `auto_block=False`); one whose engine reading (a card that takes no cell ignores one) is an enabled offer is covered by the property, and every other one must be refused. The 20 games take 53 s of one core here at load 13.

The puzzle agreement: on every position, the loader's accepted list, its multi-mob declarations and multi-pair blocks aside, equals the model's enabled offers mapped field for field (20 passed).

The row's cases: an avatar attack is offered per column, never with a target; Explore on a level-3 biome is one refused offer, "Biome cannot be upgraded further", and `apply` gives that reason; after one Cobblestone Wall takes the day's discount, the second (discounted price 1 stone, all the seat has) is offered refused "Not enough materials"; a play's enabled targets are `mc.target_choices` in its order; a card with an empty list is one refused offer with `target_refusal`'s reason; a declaration holding an exhausted mob is refused whole with "Iron Golem is exhausted" and nothing taps; a Haste Worker is offered a mine the turn it is played; `apply(end)` reaches the next seat's `main` (turn 2) with its draw done and no event loop running.

## The registry

`src/ai/minecraft/registry.py`, to `bench.py`'s contract. `GAME = "minecraft"`; `pairings()`: the 144 ordered pairs of the 12 starter decks; `deck_list(deck)`.

- Rungs: `random` (`RandomLegal` over this file's `_Port`: `decision`, `legal`, `apply`, `outcome` on the model; MC-11's port replaces it) and `legacy` (`MinecraftAIAdapter()`, the served bot).
- `build_match`: `Game(mode="minecraft")`, `state.rng_seed = seed` before any shuffle, two seats ("Player", "AI Opponent"), `setup_minecraft_player` and `shuffle_library` each, the legacy seats in `ai_players` with one `_Dispatch` as the turn manager's handler (`take_turn` and `choose_blockers` by seat), `turn_data["mc_human_players"]` the port seats, then `start`. Port bots are kept off the game.
- The driver (`play`): a port seat's decision through `bot.decide` and `apply` (a refusal is an error); a legacy seat's `main` runs its whole `take_turn` (through `run_sync`; it awaits nothing), and at its `main` again (after a port seat's block) `apply(end)`; a legacy seat's `block` through `choose_blockers` and `apply` of the block answer. A game that ends inside a turn closes it with `end_turn`, as `run_turn` does. Every bot call is metered (`meter.call(seat, kind, turn)`) and counted.
- `CAPS = Caps(turns=125, decisions=434)`, measured with no cap in reach, run seed 1 (`measure_caps.txt`): 100 legacy-against-legacy games (50 pairs) and 50 random games (25 pairs); the longest game 83 turns (legacy; random 51), so `turns` = ceil(1.5 × 83) = 125; the most bot calls in one game 289 (random; legacy 117), so `decisions` = ceil(1.5 × 289) = 434. Written in the docstring.
- `casts` counts each card's `MC_MATERIAL_SPEND` (every play emits one from the played card; `MC_PLAY_CARD` is returned by `play_card` but never emitted); `in_play` and `digest` as the other registries.

`tests/ai/minecraft/test_registry.py` (7 tests): `bench.run(bench.load("minecraft"), "legacy", "random", 2)` twice gives the same JSON but `timing`; one seed's legacy pair gives one digest in two processes under `PYTHONHASHSEED` 1 and 2; an all-legacy game through the registry gives the digest `run_turn` gives for the same deal (seeds 11 and 12); each rung plays a pair against legacy; a mixed game asks the legacy seat through its dispatcher (`main` and `block`), and its call count is the legacy seat's count.

### The two recorded ladder runs (not a bar; MC-11 reads them)

`python3 scripts/ladder.py run --game minecraft --a legacy --b random --pairs 50 --run-seed 1` (`ladder.legacy-random.txt`, `.json`): legacy's paired share **0.850, 95% interval [0.780, 0.920]** over 50 pairs; 85 won, 15 lost, 0 drawn, 0 errors. Per deck (legacy's paired share): builder 0.812 (16 pairs), miner 0.938 (16), raider 0.867 (15), compleated_dominion 0.867 (15), box_of_horrors 0.750 (6), trial_chambers 0.750 (4), tamed_trails 0.750 (4), copper_pulse 0.875 (4), deep_dark_echo 0.875 (4), bastion_raid 0.875 (4), end_voyage 1.000 (4), ender_warboss_midrange 1.000 (4); none flagged. Causes: avatar_no_bed 90, compleated 7, empty library 3. Turns: min 9, median 17, max 72. Reference ms per call: legacy p50 0.164, p95 0.689 (1,372 calls); random p50 0.101, p95 0.207 (3,448 calls).

The same with `--a random --b random` (`ladder.random-random.txt`): random's paired share **0.510, [0.420, 0.600]**; 51 won, 49 lost. Per deck: builder 0.656 (16), miner 0.312 (16, p 0.035, not flagged after Holm), raider 0.500 (15), compleated_dominion 0.567 (15), box_of_horrors 0.667 (6), trial_chambers 0.375 (4), tamed_trails 0.375 (4), copper_pulse 0.625 (4), deep_dark_echo 0.625 (4), bastion_raid 0.500 (4), end_voyage 0.750 (4), ender_warboss_midrange 0.375 (4). Causes: avatar_no_bed 90, empty library 8, compleated 2. Turns: min 9, median 25, max 52. Reference ms per call p50 0.104, p95 0.222 (11,739 calls). Both runs took 3.3 s and 5.8 s of CPU here.

## The fork and a step's costs (PLAN §5's row)

`tests/ai/minecraft/test_fork.py` (8 tests), on this Mac (Apple silicon, the coordinator's), load 84.5 when it ran (`proof1.head.txt`):

| Turn | Fork CPU ms here | Deep copy CPU ms | Fork per deep copy | Fork ms on the reference machine | Objects | Interceptors |
|---|---|---|---|---|---|---|
| 4 | 3.03 | 8.81 | 0.33 | 1.70 | 100 | 31 |
| 8 | 3.09 | 10.33 | 0.27 | 1.72 | 100 | 31 |
| 12 | 3.06 | 10.17 | 0.29 | 1.76 | 100 | 31 |

`assert_fork_is_cheap` at turn 8 passes (0.27 of a deep copy, 1.72 ms against 15). A step, read through CORE-4's calibration (each call's thread CPU × a calibration taken at its game's start), over 20 random-legal games (1,984 decisions), load 80.0: `apply` p50 **0.098 ms**, p95 **0.26 ms**; `legal_actions` p50 **0.119 ms**, p95 **0.23 ms**; game 0: 187 decisions, 36 turns, 49 ms; the 20 games 478 ms. The earlier run of the same test (load 140.8) read `apply` p50 0.094, p95 0.292 and `legal_actions` p50 0.111, p95 0.248, fork 1.56 / 1.77 / 1.74. The reading holds at two loads within 10%; no bound sits near these numbers, so they were not read on the reference machine.

The other fork tests: after 8 turns a fork's closures point only into the fork; a fork stepped 2 turns through `apply` leaves the original's digest; a fork at the first `block` decision of a seeded game answers it, plays 2 turns and leaves the original and its decision; a fork of a live server match at the person's turn holds no `GameSession`, future or event (a plain `cloudpickle.dumps` of that game raises `TypeError`), its `decision` is the person's `main`, it plays 4 turns, and the session's game digest and pending future are untouched; one seed gives one list of per-turn digests twice, and again after three other random games and a 6-pair legacy ladder run in the same interpreter.

## Bot play: the digest after each step

MC-6's `bot_digest.py`, 24 seeded all-legacy games (`digest.*.jsonl`):

| After | Totals | Against step 1 (`cmp`) |
|---|---|---|
| the cut | 24 games, 552 turns, 8762 events | — |
| step 1 | 24 games, 551 turns, 8760 events | — |
| step 2 | 24 games, 551 turns, 8760 events | identical |
| steps 3 and 4 | 24 games, 551 turns, 8760 events | identical |
| step 5 | 24 games, 551 turns, 8760 events | identical |
| the head (steps 6 to 9 and the two fixes) | 24 games, 551 turns, 8760 events | identical |

Step 1 changes 17 of the 24 games (`first_diff.step1.txt`: "7 of 24 games identical"), each first at a play where the legacy bot met two candidates of equal score. In 15 games it is another copy of one card (another object id, the same name); in 2 it is another card of the same score, now the first in hand order (1013: Pack Howl, not Tame Wolf; 1023: Snow Golem, not Wolf Pack). Three:

```
game 1000 (builder v miner): first difference at event 114 (turns 24 -> 24, winner P2 -> P2)
   a: ["ZONE_CHANGE", "Wooden Pickaxe", {"object_id": "#12", "from_zone_type": "HAND", "to_zone_type": "BATTLEFIELD", ...}]
   b: ["ZONE_CHANGE", "Wooden Pickaxe", {"object_id": "#10", "from_zone_type": "HAND", "to_zone_type": "BATTLEFIELD", ...}]
game 1001 (miner v builder): first difference at event 55 (turns 17 -> 17, winner P1 -> P1)
   a: ["ZONE_CHANGE", "Strip Mine", {"object_id": "#23", "from_zone_type": "HAND", "to_zone_type": "GRAVEYARD", ...}]
   b: ["ZONE_CHANGE", "Strip Mine", {"object_id": "#2", "from_zone_type": "HAND", "to_zone_type": "GRAVEYARD", ...}]
game 1013 (copper_pulse v tamed_trails): first difference at event 170 (turns 18 -> 18, winner P2 -> P2)
   a: ["MC_MATERIAL_SPEND", "Tame Wolf", {"player": "#8", "materials": {"wood": 1}}]
   b: ["MC_MATERIAL_SPEND", "Pack Howl", {"player": "#8", "materials": {"wood": 1, "stone": 1}}]
```

`probe_ties.py` at the head: `served legacy bot: 12 of 12 games give one digest under two id streams` (its second variant asserts the old line exists and stops there, as it must at the head; `probe_ties.head.txt`).

## Proofs

1. **Each regression test fails at the cut and passes at the head.** Python: `git diff b536b3938..HEAD -- src/engine/minecraft_turn.py src/engine/minecraft_legal_actions.py src/server/modes/mc.py src/ai/minecraft_adapter.py src/ai/minecraft | git apply -R`, the new test files run, then `git checkout --` of those paths; `git status --short` printed nothing before and after. At the cut (`proof1.cut.txt`): the three `test_replay.py` ids fail (two digests: `'76ebc619…' == 'e9d04396…'`, and two more); `test_a_persons_attack_asks_a_defender_that_is_not_a_bot_to_block` fails (the defender was never asked: `['5792f5d4', '5792f5d4'] == ['5792f5d4', …, '5792f5d4']`); `test_a_persons_block_writes_a_line_naming_the_blocker` fails on `'Human acted.' == 'Human blocked Zombie with Iron Golem.'`; the two `legal` tests fail on `KeyError: 'legal'` (the cut sends `targets`); `test_a_persons_attack_on_a_bot_is_blocked_by_the_bot_and_answered_with_the_combat` passes (it guards what did not change): `7 failed, 1 passed`. `test_registry.py`, `test_fork.py` and `test_minecraft_legal_actions.py` fail at collection on the missing module (`cannot import name 'minecraft_legal_actions'`, `cannot import name 'registry'`), as expected (`proof1.cut.import.txt`). At the head all five files: `72 passed in 82.09s`. Client: the same with `useMinecraftGame.ts` and `MCGameBoard.tsx` (`proof1.client.cut.txt`): `9 failed | 27 passed (36)` at the cut; the three new regression vitests fail on the bugs (`found <button title="Target Zombie">`; Explore `Received element is not disabled`; `canPlayCard` `expected true to be false`), and MC-5's five target vitests and `reads mode_state` fail because the cut's client reads `targets`, not `legal`. At the head the three Minecraft vitest files: `45 passed (45)`.
2. **Tests.** Step 0.1's command at the head (`step0_tests.head.txt`): `5 failed, 647 passed`, the five the cut's five recordings. 647 = 576 − 1 (the deleted test) + 72 new ids.
3. **Bot play.** The table above.
4. **The model.** `tests/test_minecraft_legal_actions.py` passes: 49 tests, the totals above.
5. **Fork and replay.** `test_fork.py` 8 passed, `test_replay.py` 3 passed, `test_registry.py` 7 passed; the costs above beside step 0.3's; `probe_ties.py` at the head 12 of 12.
6. **The ladder.** The two runs above.
7. **Searches** (`proof7_greps.txt`), each at the cut and the head:
   - `git grep -n "canPayCost\|discountedCost" HEAD -- frontend/src`: nothing (the cut: `useMinecraftGame.ts:129`, `:134`, `:152`, `:153`).
   - `git grep -n "mode_state\[.targets.\]\|\"targets\": targets" HEAD -- src/server/modes/mc.py`: nothing (the cut: `:198`).
   - `git grep -n "acted\." HEAD -- src/server/modes/mc.py`: nothing. The fallback line is gone, not kept: `MC_EXPLORE_BIOME` was the one request type that reached it, and it now writes the avatar action's line; `handle_action` refuses every other type before `_move_log`.
   - `git grep -n "candidates.sort(reverse=True)" HEAD -- src/ai/minecraft_adapter.py`: nothing (the cut: `:869`).
   - `git grep -n "mode_state.targets\|mode_state\[.targets.\]\|modeState.targets\|canPay(" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`: nothing.
   - `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py`: `3 passed`.
8. **Lint.** `ruff check --select F --output-format concise` on step 0.7's paths plus every new Python file: `All checks passed!` (`ruff.head.txt`), as at the cut.
9. **Imports and the client.** `python3 -c "import src.server.main"` exits 0. From `frontend/`: `npx tsc --noEmit` exits 0; the three Minecraft vitest files pass (45); `tsc && vite build` with the scratch config (`vite.mc9.config.mts`, `--outDir <scratch>/hd/w6/MC-9/dist`) exits 0, `✓ built in 1.74s`. `hd-bots/frontend/node_modules/.vite` kept its times.
10. **suite_diff.** Run exactly as the run's prompt gives it, at `6b1f77fb9f3627d2df92dfa929f7c0f19fe8d3b3` (`after.head`), on the suite box against the coordinator's base files made at this cut (`<scratch>/hd/base6b/`): `remote_suite.sh <worktrees>/hd-w6/MC-9 <scratch>/hd/w6/MC-9 after` (`pytest exit 1`, `direct files 17`), then `suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt` (`suite_diff.txt`): **`20846 base ids, 20917 after, 73 differences`**: the 72 new ids, every one `passed`, and one `MISSING tests.test_minecraft_targets::test_the_client_is_told_each_hand_cards_targets (was passed)`, the test this unit deleted (`--deleted` takes whole files, and no file was deleted, so the id is listed here instead). Failures 350 at the base and 350 after (the JUnit totals; the recording of Minecraft is among both, failing at the cut on MC-6's change and at the head on that and this unit's, so its outcome did not change). The 17 direct-run files exit as at the base (`base_direct.txt` and `after_direct.txt` identical). No id exists at both commits with another outcome, so no rerun for flakiness applied.

## Recordings

Minecraft recorded at the head to `minecraft.head.json` (step 7) and again at the last commit (`minecraft.final.json`, identical); `json_diff.py` against step 0.6's `minecraft.base.json` (`recording_diff.txt`): 300 differences, all intended:

- 134 snapshots gain `mode_state.legal` and 134 lose `mode_state.targets` (step 7). `legal` is non-empty in exactly the person's decision snapshots, 63 main (kinds play, mine, explore, avatar_attack, end) and 2 block, and empty in the bot's 66, the mulligan's and the two end snapshots. The longest label holds 3 words.
- 32 log lines `"Human acted."` become `"Human did not block."` (step 7; the recorder's person answers every block with no blockers, and the line rides in every later snapshot's log).
- Nothing else: with `legal`, `targets` and the block line set aside, every snapshot is identical. Steps 1 to 4 changed nothing in the recording (`minecraft.step2.json` and `minecraft.step4.json` equal the cut's): the recorded game meets no tie.

`tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]` is changed on purpose (it already failed at the cut on MC-6's token domain); the integration re-records it.

## Tests added, changed and deleted

- Added: `tests/ai/minecraft/test_replay.py` (3), `tests/ai/minecraft/test_registry.py` (7), `tests/ai/minecraft/test_fork.py` (8), `tests/test_minecraft_legal_actions.py` (49), `tests/test_minecraft_legal_server.py` (5); vitests `MCGameBoard targets > leaves no card lit when a card is played after a targeted one`, `MCGameBoard biome buttons > disables Explore on a level-3 biome, with the reason on hover`, `useMinecraftGame > cannot play a card the list offers disabled`.
- Changed on purpose: MC-5's five target vitests (same names) read `legal` offers, and `cannot play a card with no legal target` now expects the engine's words, "No legal target for Putrefy"; the grid-placement and Worker-list vitests carry the offers the board now reads; `useMinecraftGame > reads mode_state, with empty maps for the keys a state lacks` expects `legal: []` and no `targets`; `lets the active player act while the game is live` gives its state an enabled play and declare offer.
- Added in round 2: `tests/test_minecraft_legal_server.py::test_a_persons_attack_that_kills_the_avatar_and_its_last_bed_gives_no_respawn[bot defends]` and `[person defends]`, `tests/test_minecraft_legal_actions.py::test_a_declarations_avatar_deaths_are_checked_after_the_combat_its_block_resolves`. Changed back in round 2: `cannot play a card with no legal target` gives the board `canPlayCard: () => true` again, as at the cut.
- Deleted: `tests/test_minecraft_targets.py::test_the_client_is_told_each_hand_cards_targets` (its replacement is `tests/test_minecraft_legal_server.py::test_the_person_is_told_each_hand_cards_targets_through_legal`).

## Ids whose outcome changed

On the suite box, none: no test id present at both the cut and the head changed outcome (`suite_diff.txt`). Changed on purpose but failing at both: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]` (see "Recordings"). Locally, step 0.1's set: 576 passed at the cut, 647 at the head, the same five recordings failing at both.

## The Ultra prompt's new lines (step 9)

```
- `mode_state` — `oil` (oil counters per player), `oil_to_lose` (5: that many
  loses the game), `attack` (what each mob on the battlefield deals in combat
  now, attacking or blocking, night, pack and lord bonuses included), `avatar`
  (each player's avatar `attack` and `armor`) and `legal`: while the move is
  yours (your turn, or your block), every move you may make, each
  `{id, kind, label, disabled_reason, request}`. `kind` is `play`, `mine`,
  `explore`, `avatar_attack`, `declare`, `block` or `end`; `disabled_reason`
  is null for a move the server takes, else why it refuses it; `request` is
  the body to POST, with your `player_id` added. `legal` is `[]` when the move
  is not yours.
```

```
| `MC_PLAY_CARD` | ... | Pay materials. A structure or block takes an empty cell of your 3×3; a mob, tool or action takes no cell. A card's legal targets and cells are its `play` offers in `mode_state.legal` (an avatar is its player id); a card whose one offer has a `disabled_reason` cannot be played now, for that reason. Send an offer's `request` as it is. A wrong or missing target refuses the play with its reason. |
```

Checked against a live match at the head (`check_prompt.txt`): an offer's keys are `disabled_reason, id, kind, label, request`; the person's kinds at turn 1 are avatar_attack, end, explore, mine, play; a refused offer reads `'disabled_reason': 'Not enough materials'` with its request; the bot's `legal` while the move is the person's is `[]`; an enabled play's request (`{'action_type': 'MC_PLAY_CARD', 'card_id': …, 'cell': {'x': 0, 'y': 0}}`) POSTed through the route with the player id is answered `True Card played`. The block case is the server test above. `tests/test_tool_paths.py` stays green.

## Not done

- Nothing the brief asked is left undone. Two readings differ from its words: the full-grid reason is the engine's "Grid cell is occupied", not "No empty cell" (the model writes no wording of its own); and `apply(end)` writes no End Turn event, since the brief's other requirement (an all-legacy registry game is the game `run_turn` plays) holds only without it.
- The board's other copies of the rules that the brief did not name stay: `canBlockMob` and the board's Aerial check in `blockersForAttacker` (the block prompt also filters by the server's `legal_blockers`). The block offers in `legal` hold the same answers; MC-13's board work can read them.

## Breaks for other units

- A Haste Worker (Alex's Scout) is offered a mine the turn it is played, since MC-6's engine allows it: checked at the cut and the head (`test_a_haste_worker_is_offered_a_mine_the_turn_it_is_played`); the board now lights it (no owner named; MC-6 decided the rule).
- (MC-10, MC-11 or MC-12, whichever moves the legacy bot's attack onto `apply`) The legacy bot's own declaration against a person, or against a port seat on the ladder, checks avatar deaths between its attack triggers and the block: `MinecraftAIAdapter.take_turn` calls `check_state_based_actions` and `handle_avatar_deaths` right after `declare_attackers(..., auto_block=False)` (`minecraft_adapter.py:321-322`, the same at the cut). So an avatar the trigger takes to 0 respawns at a Bed the same attack destroys, against `resolve_combat`'s rule. Probe `r2/bot_attacks_person_bed.py`, at the cut and at the head: `bed on battlefield: False | P life: 20 | P has_lost: False | events: ['MC_RESPAWN']`. It is outside this unit's one line of that file ("the legacy bot but its one tie" must not change), so it stays.
- (MC-11) The bot's own turn still calls `mc.*` directly and is not split around a person's block (§7.16); the legacy bot keeps playing its turn after declaring against a person, who blocks at its end.
- (no owner named; PKM-7 holds `mode_adapter.py` this wave) A served Minecraft match always gives the seat added first, the person, turn 1: `MinecraftModeAdapter` keeps the default `shuffle_turn_order` and there is no coin. Reproduced through six served matches, seeds 1 to 6: every turn order `['person', 'bot']`, every turn 1 the person's (`first_seat.txt`).
- (MC-11) The item in MC-11's row, "a person's attack asks a defending seat that is not a bot to block", is done here as a consequence of `auto_block=False` (`test_a_persons_attack_asks_a_defender_that_is_not_a_bot_to_block`); MC-11 can drop it.

## Round 2

The verifier (`<scratch>/hd/w6/MC-9/verify-r1.md`) found one fault that blocks and two notes. Round 2's outputs are `r2.*` and `r2/` in this unit's scratch folder.

### Finding 1 (blocks): a person's attack checked avatar deaths between its attack triggers and its combat

Real. Reproduced at `c76b1c29b` with the verifier's probe (`verify/onattack_bed.py`: the person's The Man From The Fog, whose attack trigger deals 2 to the defending avatar, attacks the bot's only Bed; the bot has 2 life):

| | Bed | Defender's life | Defender lost | Events |
|---|---|---|---|---|
| The cut | gone | 0 | yes | `['PLAYER_LOSES']` |
| Round 1 (`c76b1c29b`) | gone | 20 | no | `['MC_RESPAWN']` |
| The head | gone | 0 | yes | `['PLAYER_LOSES']` |

The cause: at the cut, `declare_attackers` blocked for every defender (`auto_block=True`), so a person's combat resolved before any death check. Round 1 made a declaration wait for its block, and two places then checked deaths while it waited:

- `apply` ran `check_state_based_actions` and `handle_avatar_deaths` after every taken action, a `declare` included.
- `_run_human_turn` ran them after every move, before `_run_pending_block_prompt`.

`resolve_combat` (`minecraft.py:1295`) checks a declaration's deaths once, after every attack, so its attack triggers and its combat count as one.

The fix (`caed98362`):

- `apply` skips the check for a `declare`. The declaration waits with its deaths unchecked, and the `block` reaches `resolve_combat`, which checks them.
- `_run_human_turn`'s own check is deleted. `apply` already makes it after every taken move except a declaration, `resolve_combat` makes it after a declaration's combat, and a refused move changes nothing.

The events and their order on a person's attack are now the cut's.

Regression tests:

- `tests/test_minecraft_legal_server.py::test_a_persons_attack_that_kills_the_avatar_and_its_last_bed_gives_no_respawn[bot defends]` and `[person defends]`: the probe through `_run_human_turn`, with a bot defender and with a defender that is asked to block.
- `tests/test_minecraft_legal_actions.py::test_a_declarations_avatar_deaths_are_checked_after_the_combat_its_block_resolves`: the path the ladder and a fork use. The `declare` offer leaves the defender at 0 and unchecked; the empty `block` offer resolves the combat, and the defender loses.

| Source | These three ids |
|---|---|
| Round 1's (`git diff c76b1c29b..HEAD -- src/engine/minecraft_legal_actions.py src/engine/minecraft_turn.py \| git apply -R`, then restored) | `3 failed` (`r2.proof1.round1head.txt`): `has_lost` False at life 20 for both server ids; `(20, False, ['MC_RESPAWN']) == (0, False, [])` for the `apply` test |
| The cut (proof 1's reverse) | the two server ids pass, because the cut has the rule they hold; the `apply` test fails at collection on the missing module |
| The head | `3 passed` |

What stays: the legacy bot's own declaration against a person still checks deaths before the block, at the cut and at the head (`minecraft_adapter.py:321-322`, outside this unit's one line). It is listed under "Breaks for other units". Round 1's paragraph under "A person's move" said both seats then met one order; that paragraph now says what is true.

### Note 2: the board's own refusal of a card with no legal target

Done (`a3b28c739`). `cannot play a card with no legal target` gives the board `canPlayCard: () => true` again, so the refusal comes from the offer alone. At the cut it fails on `draggable` (the cut's board reads `targets`, which this state does not have); at the head it passes.

### Note 3: Explore's log line

Left as it is, as the verifier advised. `MC_EXPLORE_BIOME` writes the avatar action's line. `handle_action` refuses every other type before `_move_log`, so no request reaches a fallback.

### Commits of round 2

| Commit | Subject |
|---|---|
| `caed9836246e8bac83279fac54524fbc118b2f0e` | a declaration's avatar deaths are checked once, after its combat, on a person's attack too |
| `a3b28c739696c083a12271e86ec12049c0f20c9c` | a card with no legal target is refused by the board itself while `canPlayCard` is true, as at the base |
| `b713e1f628a2de072c19f92f4275c8be1dc44af4` | the `apply`-path death-order test moves beside the model's other row cases, so the server test file still runs at the cut |
| this report's round-2 commit | docs only: the suite ran at `b713e1f62` |

`git diff --numstat c76b1c29b..b713e1f62`: `src/engine/minecraft_legal_actions.py` +9 −5, `src/engine/minecraft_turn.py` +0 −2, `tests/test_minecraft_legal_actions.py` +32 −0, `tests/test_minecraft_legal_server.py` +42 −1, `frontend/src/components/game/MCGameBoard.test.tsx` +1 −1.

### Every proof, rerun at `b713e1f62`

1. **Python, cut against head.** Cut (`r2.proof1.cut.txt`, `r2.proof1.cut.import.txt`): `7 failed, 3 passed`. The seven failures are round 1's: three replay digests, the defender never asked, `'Human acted.'`, and two `KeyError: 'legal'`. The three passes are the bot-defender answer test and the two new server ids. `test_registry.py`, `test_fork.py` and `test_minecraft_legal_actions.py` fail at collection on the missing module, as expected. `git status --short` showed only this report before and after. Head (`r2.proof1.head.txt`): `75 passed`.
   **Client.** Cut (`r2.proof1.client.cut.txt`, the three Minecraft vitest files): `9 failed | 36 passed (45)`. Head (`r2.vitest.head.txt`): `45 passed (45)`.
2. **Tests.** Step 0.1's command at `a3b28c739` (`r2.step0_tests.head.txt`): `5 failed, 650 passed`. The five failures are the recordings of mtg, hearthstone, pokemon, yugioh and minecraft, as at the cut. 650 = 647 + the 3 new ids. `b713e1f62` only moves one of those tests from one file to another, and those files pass at it (proof 1).
3. **Bot play.** `bot_digest.py` at the head: `24 games, 551 turns, 8760 events`; `cmp` with `digest.step1.jsonl`: identical (`digest.r2.jsonl`).
4. **The model.** The 20-game totals are the same as round 1's: `decisions 952, enabled 8102, disabled 11617, joined 101, raw 120218, accepted_without_offer 0`.
5. **Fork and replay.** Fork, replay and registry tests pass. Fork at load 25.5, reference ms 2.24 / 2.01 / 1.87 at turns 4, 8 and 12, which is 0.35 / 0.32 / 0.32 of a deep copy (100 objects, 31 interceptors). A step at load 24.9: `apply` p50 0.088, p95 0.257; `legal_actions` p50 0.115, p95 0.217. `probe_ties.py`: `12 of 12` (`probe_ties.r2.txt`).
6. **The ladder.** Both runs give the same JSON as round 1's, apart from `timing` (`ladder.r2.*.json`). legacy against random: 0.850 [0.780, 0.920]. random against random: 0.510 [0.420, 0.600].
7. **Searches** (`r2.proof7_greps.txt`): all five print nothing. `tests/test_tool_paths.py` and `tests/test_doc_paths.py`: `4 passed`.
8. **Lint.** `ruff check --select F` on step 0.7's paths plus the new files: `All checks passed!` (`r2.ruff.head.txt`).
9. **Imports and the client.** `import src.server.main` exits 0. `npx tsc --noEmit` exits 0. `vite build` to scratch exits 0 (`✓ built in 2.49s`). The times in `hd-bots/frontend/node_modules/.vite` are unchanged.
10. **suite_diff.** Run exactly as the run's prompt gives it, at `b713e1f628a2de072c19f92f4275c8be1dc44af4` (`after.head`), on the suite box against the coordinator's base files made at this cut (`<scratch>/hd/base6b/`). `remote_suite.sh` printed `pytest exit 1` and `direct files 17`. `suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt` (`r2.suite_diff.txt`) printed **`20846 base ids, 20920 after, 76 differences`**:
    - 75 NEW ids, every one `passed`: round 1's 72 and round 2's 3.
    - One MISSING id, `tests.test_minecraft_targets::test_the_client_is_told_each_hand_cards_targets (was passed)`, the test this unit deleted. No test file was deleted, so `--deleted` names nothing.
    - Failures: 350 at the base and 350 after (JUnit totals; skipped 378 at both). The 17 direct-run files exit as at the base (`cmp` of `base_direct.txt` and `after_direct.txt`: identical).
    - No id exists at both commits with another outcome, so no flakiness rerun applied.
    - Round 1's suite files are kept in `r1suite/`. Against them, the only differences are the 3 new ids.

**Recording.** Minecraft recorded at the head (`minecraft.r2.json`) is byte-identical to round 1's `minecraft.final.json`.
