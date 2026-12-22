# PKM-3 report: one Pokémon rules path with a legality gate, one bot per seat, one turn line

Branch `hd-w3/PKM-3`, base `7851c1f6f986837a3fc74d52d7ca87354c597205` (code as `hd-bots` `2851400b8`), code head `fb423caa2f7f39110fbea270b4b7dc107d0b572c` (this report is the commit after it). Scratch files named below are in the run's scratch folder under `hd/w3/PKM-3/`.

## What a player or a caller sees now

| Who | Base (measured at step 0) | Head (measured) |
|---|---|---|
| A player attacks without the Energy | It lands (0-Energy Bite: the opponent's counters 0 → 1) | Refused. Through the `submit_action` route the play note's 1-Energy Flare answers `success=False`, `"Growlithe needs more Energy for Flare."`; Pidgey keeps 0 counters; the human is still asked; Bite then lands for 1 counter (`demo_flare_head.txt`) |
| An Asleep or Paralyzed Active | Listed, and it lands (Asleep Squirtle with 3 Energy: 0 → 4 counters) | Not listed; refused with `"Squirtle is Asleep."` |
| The going-first player attacks on turn 1 | The turn ends and nothing happens (asked once) | Refused with `"The player going first can't attack on turn 1."`; asked again |
| A wrong evolution, a card not in hand, the opponent's Pokémon | `can_evolve` accepted a library card (`(True, '')`) | Refused (`"Wartortle evolves from Squirtle."`, `"Choose an evolution card from your hand."`, `"Choose one of your Pokémon in play."`) |
| Rare Candy with no pair or in the opening turns; Ultra Ball with < 2 other cards | The card went to the discard and did nothing | Refused; the card stays in the hand |
| Retreat to a Pokémon not on the player's Bench | Energy 3 → 2, no swap | Refused before the cost; the Energy stays |
| An Ability used twice in a turn | The effect ran twice; the flag was never set | The effect runs once; the engine sets the flag; the second use is refused |
| The log | 4 turn lines for one turn of three moves; 25 of the last 50 lines of the recorded game were turn lines | 1 turn line per turn and seat (11 of the last 50) |
| Bot-vs-bot, bot1 easy, bot2 hard | Both seats played by `easy` | Bot 1 by `easy`, Bot 2 by `hard` (`head_probes_b.txt`) |
| The legacy bot ("ultra", game turn 2, Rare Candy and Blastoise ex in hand) | Rare Candy left the hand; nothing evolved | Rare Candy stays in hand (`head_probes_candy.txt`) |
| A caller | Four dispatch copies; seven copies of the first-turn arithmetic | `apply_pokemon_action`, `refusal_reason`, `PokemonTurnState.is_first_players_first_turn`, `in_opening_turns` |

A move that was legal at the base stays legal and does what it did. The recorder's human plays only listed moves, and from step 4 to step 6 no snapshot differs outside the log.

## Commits, in order

1. `da7cd5d4ab658db539d673326c226df6d9174157`: step 2. One first-turn rule on `PokemonTurnState`; no behavior change.
2. `6dbcb068120fcad7242c2df191bb38b77599eacf`: step 3. `refusal_reason`, the list built on it, `apply_pokemon_action`, `rare_candy_pairs` and two play conditions, and `tests/test_pokemon_apply.py`.
3. `07b19b95f2631f27c000f1d277bf70e6c79e2e0a`: step 4. The executors' own faults (`_retreat`, `_use_ability`, `can_evolve`).
4. `8fa5f6889c4d7a2ee75474884a724d12670c9e2a`: steps 5a and 5b. The human's turn goes through `apply_pokemon_action` and reports; the `ABSENT` case of `test_action_result.py`; `tests/test_pokemon_legality.py` without the bot test.
5. `c58ed6ce55bc878483924af4158ce0d0f087a6a9`: step 5c. The bot's engine calls go through `apply_pokemon_action`, and the bot regression test is added.
6. `80c4a2eba1a55464f8f9cd340b032aa8eccb17bd`: step 5d. The Codex referee.
7. `4cc0f517b87f8ad0178f2e83d51d0b5c21458702`: step 5e. The puzzle loader; `_execute_attack` deleted.
8. `fb423caa2f7f39110fbea270b4b7dc107d0b572c`: step 6. One bot per seat, one turn line, and the stray import; `tests/test_pokemon_server.py`.
9. This report.

The legality tests through `_run_human_turn` also assert the engine's answer. That answer exists only from step 5a, so the step-4 fixes' tests land with 5a. At step 4, the retreat, Ability and evolution tests already passed their board checks and failed only on the answer (`None == (False, ANY)`).

## Files changed (base to code head)

| File | + | − |
|---|---|---|
| `src/engine/pokemon_legal_actions.py` | 334 | 197 |
| `src/engine/pokemon_turn.py` | 48 | 112 |
| `src/server/modes/pkm.py` | 64 | 25 |
| `src/cards/pokemon/sv_starter.py` | 76 | 43 |
| `src/ai/pokemon/adapter.py` | 27 | 33 |
| `src/ai/pokemon/lethal.py` | 5 | 7 |
| `scripts/play/pokemon_codex_match.py` | 6 | 47 |
| `tests/ai/pokemon/puzzle_setup.py` | 7 | 32 |
| `tests/server/test_action_result.py` | 3 | 0 |
| `tests/test_pokemon_deck_quality.py` | 1 | 1 |
| `tests/test_pokemon_apply.py` (new) | 393 | 0 |
| `tests/test_pokemon_legality.py` (new) | 318 | 0 |
| `tests/test_pokemon_server.py` (new) | 155 | 0 |

## The API

```python
refusal_reason(game, player_id: str, action: dict) -> str | None
apply_pokemon_action(game, player_id: str, action: dict) -> tuple[bool, str, list[Event]]
PokemonTurnState.is_first_players_first_turn(player_id) -> bool  # game_turn_count == 1 and player_id == first_player_id
PokemonTurnState.in_opening_turns() -> bool                       # game_turn_count <= 2
rare_candy_pairs(state, player_id) -> list[tuple[str, str]]       # src/cards/pokemon/sv_starter.py
```

`apply_pokemon_action` works as follows:

- A move `refusal_reason` refuses gets `(False, reason, [])` and changes nothing.
- `PKM_END_TURN` gets `(True, "", [])`.
- An attack is `game.combat_manager.declare_attack(active, attack_index, targets)`.
- Every other move goes to the turn manager's executor.
- Each accepted move is followed by `_check_pokemon_knockouts()`.
- If an executor returns no event after the gate passed, the answer is `(False, "The game did not take the move", [])`. The property test shows that this does not happen for a listed move.

`legal_pokemon_actions` keeps its candidates, labels, tags, order and entry shape, and keeps a candidate only when `refusal_reason` returns None. Ids are numbered over the kept list. `validate_pokemon_action` is unchanged.

### `refusal_reason`'s reasons as written, one per check, in check order

- Any type: an unknown type gets `That is not a move in this game.` and an unknown player gets `You are not playing this game.`
- `PKM_ATTACK`:
  - `The player going first can't attack on turn 1.`
  - `You have no Active Pokémon.`
  - `<name> is Asleep.` or `<name> is Paralyzed.` (from `pokemon_status.can_attack`; a Confused Pokémon may attack)
  - `<name> has no such attack.`
  - `<name> needs more Energy for <attack>.`
- `PKM_RETREAT`:
  - `You already retreated this turn.`
  - `You have no Active Pokémon.`
  - `<name> is Asleep.` or `<name> is Paralyzed.` (from `can_retreat`)
  - `Choose one of your Benched Pokémon.`
  - `<name> needs <n> Energy to retreat.`
- `PKM_USE_ABILITY`:
  - `Choose one of your Pokémon in play.`
  - `<name> has no Ability.`
  - `<name>'s <ability> can't be used.` (the Ability has no `effect_fn`)
  - `<name> already used <ability> this turn.`
- `PKM_EVOLVE`:
  - `Choose an evolution card from your hand.`
  - `<card> doesn't evolve from another Pokémon.`
  - `Choose one of your Pokémon in play.`
  - Then `can_evolve`'s reason, rewritten for a player: `Choose an evolution card and a Pokémon in play.`, `The evolution card must be in your hand.`, `Only a Pokémon in play can evolve.`, `<card> evolves from <name>.`, `No Pokémon can evolve on a player's first turn.`, `<name> came into play this turn.` or `<name> already evolved this turn.` Nothing read the old messages (grep).
- `PKM_PLAY_BASIC`:
  - `Choose a Basic Pokémon from your hand.`
  - `Your Bench is full.`
- `PKM_ATTACH_ENERGY`:
  - `You already attached Energy this turn.`
  - `Choose an Energy card from your hand.`
  - `Choose one of your Pokémon in play.`
- `PKM_PLAY_ITEM`, `PKM_PLAY_SUPPORTER`, `PKM_PLAY_STADIUM`:
  - `Choose a card from your hand.`
  - `<card> is not an Item.`, `<card> is not a Supporter.` or `<card> is not a Stadium.`
  - `None of your Pokémon can hold a Tool.`
  - `The player going first can't play a Supporter on turn 1.`
  - `You already played a Supporter this turn.`
  - `You already played a Stadium this turn.`
  - Then the card's `play_condition`: `Rare Candy can't be played on a player's first turn.`, `Rare Candy needs a Basic Pokémon that has been in play a turn and its Stage 2 in your hand.` or `Ultra Ball needs 2 other cards in your hand.`
- `PKM_END_TURN`: always None.

The gate checks one thing the brief did not list: a Trainer must be played as its own type. At the base, `_play_trainer(pid, card, 'item')` never read the card's type, so a Supporter sent as `PKM_PLAY_ITEM` was played past the one-per-turn limit. The list never offered that move, and the property test's "every candidate not listed is refused" needs the check (`test_boss_orders_is_a_supporter_not_an_item`).

`RARE_CANDY.play_condition` and `ULTRA_BALL.play_condition` are attributes on the definitions, as Hearthstone assigns `dynamic_cost`, so they survive a fork.

## The per-seat bot object

`PokemonSeatBots` in `src/server/modes/pkm.py` is the turn manager's `pokemon_ai_handler`. It forwards each method below by the `player_id` the call carries:

- `take_turn` (`pokemon_turn.py` `_run_ai_turn`)
- `choose_setup_active` (`_auto_place_basics`)
- `choose_promote` (`pokemon_combat.py` `_choose_promotion`, and Switch in `sv_starter.py`)
- `choose_boss_target`, `choose_potion_target` and `choose_nest_ball_target` (`sv_starter.py`)
- `make_choice` (`pending_choice_helpers.py`)

The methods are explicit, and a seat with no bot raises `KeyError`. Each caller asks only for a seat in `ai_players`. `setup_game` detaches the Ultra seats first, then builds one bot per seat left in `turn_manager.ai_players`. Each bot gets that seat's profile difficulty, else `session.ai_difficulty`, else `DEFAULT_DIFFICULTY`, normalized as before.

The grep that found the readers was `git grep -n "ai_handler" -- src/cards/pokemon 'src/engine/pokemon*' src/engine/pending_choice_helpers.py src/server src/ai/pokemon`. It finds readers in these places and nowhere else in `src/server`, `src/cards/pokemon/beyond` or `src/ai/pokemon`:

- `sv_starter.py:27,43,59,75`
- `pending_choice_helpers.py:36,97-100`
- `pokemon_combat.py:410-414`
- `pokemon_turn.py` (`_auto_place_basics`, `_run_ai_turn`)
- `pkm.py`

## Proofs

**Step 0, at the base.** Every break in the brief reproduced (`step0_probes_a.txt`, `step0_probes_b.txt`):

- A 0-Energy Bite gives `['PKM_ATTACK_DECLARE', 'PKM_PLACE_DAMAGE_COUNTERS']`, and the opponent's counters go 0 → 1.
- An Asleep Squirtle's attack is listed and takes the opponent's counters 0 → 4.
- A retreat to a stale id gives no event, and the Energy goes 3 → 2.
- `can_evolve` with a library card gives `(True, '')`.
- In the human turn, the turn-1 attack was asked once, and an Ability used twice ran 2 times with the flag unset.
- Three moves were each answered `(True, 'Action accepted')` and left 4 turn lines.
- In a bot game with easy and hard seats, both seats were played by `easy`.
- `probe_bot_candy`: on game turn 2, `['PKM_PLAY_ITEM']` and Rare Candy left the hand. On turn 3, `['PKM_PLAY_ITEM', 'PKM_REVEAL']`. Ultra Ball with 1 other card went to the discard.
- Set A was 274 passed and 8 xfailed. Set B was 152 passed and 7 xfailed. `ci_quick --base <wave base> pokemon` was 357 passed and 15 xfailed. Ruff found 2 issues (`pokemon_legal_actions.py:15`, `test_pokemon_deck_quality.py:71`). `pokemon.base.json` equals the fixture (64 snapshots).

**1. Engine and bot regression tests** (`tests/test_pokemon_legality.py`). For the base run, the diff of `pokemon_turn.py`, `pokemon_legal_actions.py`, `adapter.py`, `lethal.py`, `sv_starter.py` and `pkm.py` was reversed with `git apply -R`, then `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q --tb=line tests/test_pokemon_legality.py tests/test_pokemon_server.py` was run and the files were restored with `git checkout --`.

| Test | Base: where it fails | Head |
|---|---|---|
| `test_an_attack_without_its_energy_is_refused` | `:107 assert 1 == 0` (counters) | passed |
| `test_the_play_notes_one_energy_flare_is_refused_and_bite_lands` | `:122 assert [0] == [0, 0]` (Flare ended the turn) | passed |
| `test_an_asleep_or_paralyzed_pokemon_cannot_attack[asleep, paralyzed]` | `:140 assert 4 == 0` | passed |
| `test_the_player_going_first_cannot_attack_on_turn_one` | `:157 assert 1 == 2` (not asked again) | passed |
| `test_a_retreat_to_a_pokemon_not_on_your_bench_keeps_the_energy[missing, opponents_bench]` | `:174 assert 1 == 3` (Energy) | passed |
| `test_an_ability_is_used_once_a_turn` | `:199 assert 2 == 1` (effect ran twice) | passed |
| `test_an_evolution_needs_the_card_in_your_hand_and_your_pokemon[3 cases]` | `:222` (a Charmander became Charmeleon) | passed |
| `test_rare_candy_with_nothing_to_evolve_stays_in_hand[no_stage2_in_hand, game_turn_2]` | `:250` (the hand lost Rare Candy) | passed |
| `test_rare_candy_with_a_pair_evolves_straight_to_stage_2` | passed (as the brief expects) | passed |
| `test_ultra_ball_needs_two_other_cards_in_hand` | `:280` (the hand lost Ultra Ball) | passed |
| `test_the_bot_keeps_rare_candy_on_game_turn_two` | `:301` (Rare Candy not in hand) | passed |
| `test_a_supporter_on_the_first_players_first_turn_is_refused_with_a_reason` | `:317 assert None == (False, <ANY>)` (the answer only) | passed |

Base: `16 failed, 1 passed` in this file, every failure an `AssertionError` on the test's own assertion. Head: `17 passed`.

**2. Server regression tests** (`tests/test_pokemon_server.py`, base run as above with `pkm.py` reversed too):

| Test | Base | Head |
|---|---|---|
| `test_a_refused_attack_reaches_the_client_with_its_reason` | `:71 assert 1 == 0` (the attack landed) | passed |
| `test_three_moves_in_one_turn_write_one_turn_line` | `:116 assert 4 == 1` | passed |
| `test_each_bot_seat_plays_at_its_own_difficulty` | `:151` seen `[(…, 'easy') ×4]`, wanted easy and hard | passed |

Base: `3 failed`, all `AssertionError`. Head: `3 passed` (`proof123_head.txt`: `43 passed in 9.03s` for the three new files).

**3. The list and `apply` agree** (`tests/test_pokemon_apply.py`, a new API, so it has no base run).

- The property test plays 4 seeded referee games (seeds 1 to 4) for 30 decisions each: **120 decisions**.
- Each run applies 525 to 534 listed moves, each on a `fork`, and refuses 11,143 to 11,383 candidates.
- It took **3.6 to 4.2 s** with the machine quiet and 16 to 26 s while it was loaded. With 40 decisions it took 26 s under load, so it was cut to 30, inside the 30 s bound. The time is printed, not asserted.
- The counts vary between processes at one commit (string-hash order differs between runs) and the outcome does not.
- There are unit tests of both first-turn methods and of each action type's checks.

**4. Nothing deleted has a caller.** `git grep -n -e _execute_attack -e _is_first_player_first_turn HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints only `src/ai/hearthstone_adapter.py:219`, `:1660`, `:1691` and `:2101`. At the base it also printed 9 Pokémon lines.

**5. One path into the rules.** `git grep -nE "(turn_mgr|turns|tm)\.(_play_trainer|_attach_energy|_retreat|_use_ability|_play_basic|evolve_pokemon|_execute_attack)\(|\.declare_attack\(" -- src/ai/pokemon scripts/play/pokemon_codex_match.py tests/ai/pokemon src/server/modes/pkm.py` prints nothing (exit 1). At the base it printed 31 lines.

**6. One first-turn rule.** The first-turn grep prints only these two lines (12 at the base):

```
src/engine/pokemon_turn.py:48:        return self.game_turn_count == 1 and player_id == self.first_player_id
src/engine/pokemon_turn.py:52:        return self.game_turn_count <= 2
```

**7. What the gate changes for the bot.** The setup was 20 seeded games, Fire against Water, `PokemonAIAdapter("hard")` on both seats, with `state.rng_seed` and `random` seeded. The script is `proof7_bot_games.py` (scratch, not committed).

| Commit | Wins (Water / Fire) |
|---|---|
| Base checkout | 18 / 2 |
| Step 5a: the gate exists, the bot still calls the turn manager, and the table counts what the gate would refuse | 17 / 3 |
| Head | 17 / 3 |

The base and step-5a games differ because of step 4. With only step 4's diff reversed, the wins and every game length equal the base's. My reading of the code, not run: the step-4 change that matters is the retreat. The bot's 18 retreats to a Pokémon not on its Bench discarded Energy at the base and are refused now. The Ability flag and `can_evolve` changes never reach the bot's own moves.

Refused calls at the head (the bot's 1,070 moves):

| Count | Type | Reason |
|---|---|---|
| 30 | `PKM_PLAY_ITEM` | Ultra Ball needs 2 other cards in your hand. |
| 20 | `PKM_PLAY_SUPPORTER` | The player going first can't play a Supporter on turn 1. |
| 15 | `PKM_RETREAT` | Choose one of your Benched Pokémon. |
| 14 | `PKM_ATTACK` | The player going first can't attack on turn 1. |
| 11 | `PKM_PLAY_ITEM` | Rare Candy needs a Basic Pokémon that has been in play a turn and its Stage 2 in your hand. |
| 6 | `PKM_PLAY_ITEM` | Rare Candy can't be played on a player's first turn. |
| 6 | `PKM_PLAY_ITEM` | Choose a card from your hand. |

At step 5a the would-refuse counts were 20, 18, 14, 6, 6, 5 and 4, in the order Supporter, retreat, attack, item not in hand, Ultra Ball, Rare Candy with no pair, and Rare Candy on an opening turn. The base already did nothing for the Supporter, attack and not-in-hand cases. The Ultra Ball and Rare Candy refusals are the cards the bot no longer throws away; it retries them on later passes of its action loop.

**8. Lint.** `ruff check --isolated --select F` over the 13 Python files edited or added prints `All checks passed!` (2 findings at the base).

**9. Pokémon tests, three runs** (`proof9_*.txt`):

- Set A: `317 passed, 8 xfailed` three times (the base's 274 plus the 43 new tests).
- Set B: `152 passed, 7 xfailed` three times. Every id of `test_action_result.py` keeps its outcome.
- `scripts/ci_quick.sh --base 7851c1f6f… pokemon`: `400 passed, 15 xfailed`, `ci_quick: pokemon passed.` (357 at the base, plus 43).
- `tests/test_pokemon_rng.py`: `4 passed`.
- `tests/ai/pokemon/test_puzzles.py -rxX` run twice: `107 passed, 1 xfailed` both times (the xfail is PKM-4's promotion), as at the base. No position lost its `avoid` action. `pokemon-rare-candy-blastoise` passes with its `after: [PKM-3]` left as it is.

**10. Imports.** `python3 -c "import src.server.main"` exits 0. `python3 -m scripts.play.pokemon_codex_match --help` exits 0.

**11. The recording.** See the next section.

**12. suite_diff.** I ran `run_suite.py … after` at `fb423caa2`, then `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt`.

- The result is `15074 base ids, 15117 after, 44 differences`.
- 43 differences are `NEW … passed`, this unit's tests.
- One is `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[pokemon]: passed -> failure`, on purpose.
- No id was deleted. The direct-run exit codes are identical (`diff` is empty).
- I reran the changed id twice in `hd-bots` (`1 passed`, `1 passed`) and twice at the head (`1 failed`, `1 failed`: `snapshot 1 (decision, human viewer) differs at .state.game_log: length 3 != 2`). It is stable on both sides, not flaky.

## Recording differences, per step

Every step was recorded with `python3 -m tests.server.snapshot_recorder pokemon --out pokemon.<step>.json` and compared whole (`cmp_rec.py`, plus `cmp_log.py`, which splits log-only differences from the rest).

| Step | Difference from the previous step | Cause | Counterfactual (that commit's source reversed, recorded again) |
|---|---|---|---|
| 2 | none (64 = 64) | | |
| 3 | 64 → 138 snapshots. The first difference is snapshot 26 (point 13, turn 3), and the game differs from there on. | At the base the recorder's human played Rare Candy there with Charizard ex in hand. Its only Basic, a Charmander, had come into play that turn, so the card was discarded with a `rare_candy_no_target` whiff. Rare Candy is no longer listed, so the human plays Switch, and the game runs to turn 33. | equals step 2 |
| 4 | none (138 = 138) | | |
| 5a | the log only (136 snapshots, none outside the log) | A move's line is written after the engine answers, so the turn line that followed each move moves or goes. Lines also enter or leave the 50-line window. | equals step 4 |
| 5c, 5d, 5e | none | The recorded game's medium bot made 49 moves and the gate refused none of them (counted with `rec_bot_refusals.py`). The referee and the puzzle loader are not on the server path. | |
| 6 | the log only (134 snapshots, none outside the log) | One turn line per turn and seat. Across all snapshots, the most turn lines for one turn and seat is 10 at the base, 5 at step 5 and 1 at step 6. | equals step 5 |

The head was recorded twice, and the two files are byte-identical and equal to step 6's. Snapshot counts: base 64, head 138. From base to head, snapshots 0 to 25 differ in the log only (turn lines), and from 26 on the game differs (step 3). No recording is committed. The recording id is listed as changed on purpose, for the integration to re-record.

## Test ids whose outcome changed, and tests edited

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]`: passed → failed, on purpose (the recording above).
- `tests/server/test_action_result.py`: the `ABSENT` branch of `_reporting_session` now deletes `tm.human_action_result` (`else:` with a comment), because the Pokémon turn manager reports now. That case keeps modelling a turn manager that does not report. All 5 ids keep their outcome.
- `tests/test_pokemon_deck_quality.py:71`: the unused `FIRE_ENERGY` import is removed.
- `tests/ai/pokemon/puzzle_setup.py` `_dispatch` now goes through `apply_pokemon_action`. `puzzles.yaml` is unchanged.
- No existing `tests/test_pokemon*.py` setup needed a change (step 5f). No test in a file I do not own flipped. Every BRV test is green.

## What the brief asked that I did not do

- Nothing is left undone.
- The brief's probe `probe_gate.py` calls `_execute_attack`, which no longer exists, so I did not rerun it at the head. Its cases are covered by `tests/test_pokemon_legality.py` and `tests/test_pokemon_apply.py`.
- The property test runs 30 decisions per game, not 40, to stay inside 30 s while the machine is loaded.

## Breaks met that belong to another unit

- Rare Candy's pair rule needs a Stage 1 object somewhere in the game, and `evolve_pokemon` deletes the card it evolves with. With no Wartortle left anywhere, Rare Candy with Squirtle and Blastoise ex is refused (`head_probes_candy.txt`, turn 3). Owner: PKM-5 (the evolution stacks).
- A Pokémon Tool sent as `PKM_PLAY_CARD` answers "Unknown card type for PKM_PLAY_CARD" (`pkm.py`, `handle_action`). Owner: PKM-4 ("Tools playable").
- `_check_and_log_kos` still writes KO lines from the board and not from engine events. Owner: PKM-6. The bot's turn also writes no log lines, so a turn the bot plays shows nothing between the human's turn lines (`demo_flare_head.txt`). Owner: PKM-6.
- `PokemonSeatBots` lives in `src.server`, which `src.ai.core.fork` cuts. A fork of a served Pokémon game therefore has `pokemon_ai_handler = None`, and a bot seat's card choices made inside that fork (promotion, Boss's Orders, Potion, Nest Ball) use the cards' non-bot fallback. At the base the single `PokemonAIAdapter` was copied into the fork. Owner: PKM-8, whose planner forks served games.
- The legacy bot takes its retreat target from a context built at the start of the turn. It asked 15 times in 20 games to retreat to a Pokémon no longer on its Bench (refused now; at the base this cost Energy). It also retries a refused Ultra Ball on each pass of its action loop. Owners: PKM-8 (the new bot) and PKM-9 (which deletes the legacy one).
- The Codex referee and the puzzle loader leave a Trainer's target choice open for a non-bot seat, as at the base. Not changed here.
