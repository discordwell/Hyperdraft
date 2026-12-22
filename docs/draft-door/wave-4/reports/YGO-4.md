# YGO-4 report: battle, phases and tributes through the pipeline

Unit YGO-4, wave 4. Branch `hd-w4/YGO-4`, base `360f486bf9d7b959676b83b138be66c6ae843623`.
Brief: `docs/draft-door/wave-4/YGO-4.md`. Every step of the brief is done; the
deviations are listed under "What the brief asked that I did not do".

## Commits, in order

| Commit | Step | What |
|---|---|---|
| `617175fa4` | 1 | The turn's own events and the End Phase discards through the pipeline (`_emit`, `PHASE_CHANGE`) |
| `68ad7bdc8` | 2 | Tributes through `YGO_SEND_TO_GY`, to the owner's graveyard |
| `bc635c688` | 3 | Each battle through the pipeline, in the rules' order; `_battle_destroyed_filter` |
| `6b92d4fa0` | 4 | Marshmallon burns the player who attacks it, not on a Flip Summon |
| `a104693ed` | 5 | The battle-position rule |
| `b7afd6fa0` | 6 | A bot whose attack the engine refuses ends its Battle Phase |
| `5be1befc5` | 7 | The `special_summon` action deleted |
| `edaa23b0a` | 8 | The face-down attack test runs its `can_attack` assertion |
| `f28d6ce4e` | 9 | Position 267 waits for YGO-4 |
| (this report) | | |

Step 10 (the census) changes no file; its script stays in the scratch folder.

## Files changed (added / removed lines, base to `f28d6ce4e`)

| File | + | - |
|---|---|---|
| `src/engine/yugioh_turn.py` | 129 | 117 |
| `src/engine/yugioh_combat.py` | 125 | 159 |
| `src/cards/yugioh/ygo_classic.py` (Marshmallon only) | 19 | 10 |
| `src/cards/yugioh/ygo_optimized.py` (`_battle_destroyed_filter` only) | 3 | 5 |
| `prompts/ultra_ai/yugioh.md` (line 70 only) | 0 | 1 |
| `tests/ai/yugioh/puzzles.yaml` (position 267's comment and `after`) | 4 | 3 |
| `tests/test_yugioh_battle.py` (new) | 520 | 0 |
| `tests/test_yugioh.py` | 16 | 37 |
| `tests/test_yugioh_lp_change.py` | 17 | 8 |
| `tests/test_ygo_ignition.py` | 11 | 7 |
| `docs/draft-door/wave-4/reports/YGO-4.md` (new) | this file | |

`tests/test_ygo_ignition.py` is the one track file outside the brief's named files: step 5's
deliberate rule change flips a test in it (below).

## As built

**The emission method.** `YugiohTurnManager._emit(events)` sends each event through
`self.pipeline or self.state._pipeline`, in order, calls `lock_positions` on what came back,
and returns every processed event. Every event the turn manager makes leaves through it:
`TURN_START`, each `PHASE_CHANGE` (via `_enter_phase`, which sets `ygo_turn_state.phase`
first), the Draw Phase's `YGO_DRAW`, `TURN_END`, the End Phase discards, the tributes, and
each action's events. `_execute_action` runs the `_do_*` method, then walks its events: one
whose `status` is `RESOLVED` or `PREVENTED` (a tribute, which `_do_normal_summon` and
`_do_set_monster` emit at once, before the free slot is looked up) is kept as it is; every
other (a new `Event` is `RESOLVING`) goes through `_emit`. So none goes through twice. The
combat manager has its own `_emit` with the same pipeline rule (`self.pipeline or
self.state._pipeline`; `tests/test_ygo_lord_atk_swings.py` builds one with no pipeline of its own).

**Payloads this unit emits.**

| Event | Payload | From |
|---|---|---|
| `TURN_START` | `{player, turn}` | `run_turn` |
| `PHASE_CHANGE` | `{phase: <YGOPhase value>, player}`: `draw` (when the turn draws), `standby`, `main1`, `battle_start` and `battle_end` (when the Battle Phase is entered), `main2`, `end` | `_enter_phase` |
| `YGO_DRAW` | `{player}` (as before) | `run_turn` |
| `TURN_END` | `{player}` | `run_turn` |
| `YGO_SEND_TO_GY` | `{card_id, player, reason: 'discard', from_zone: 'hand_<pid>'}` | `_run_end_phase` |
| `YGO_SEND_TO_GY` | `{card_id, player: <tributer>, reason: 'tribute', from_zone: <its zone key>}` | `_tribute` |
| `YGO_FLIP` | `{card_id, card_name, cause: 'flip_summon'}`, for every monster | `_do_flip_summon` |
| `YGO_BATTLE_DECLARE` | `{attacker_id, target_id, attacker_player}` | `resolve_attack` |
| `YGO_FLIP` | `{card_id, card_name, cause: 'attack', attacker_id, attacker_player}` | `resolve_attack` |
| `YGO_LP_CHANGE` | `{player, amount: -N, source: <the inflicting monster's name>, _engine_apply: True}` | `resolve_attack` |
| `YGO_BATTLE_DAMAGE` | `{player, amount: N, source: <the inflicting monster's id>}`, plus `direct: True` for a direct attack | `resolve_attack` |
| `YGO_DESTROY` | `{target_ids: [every monster the battle destroys], reason: 'battle', source_id: <the other monster; the attacker in a tie>}` | `resolve_attack` |

The pipeline's handlers then fan out `YGO_SENT_TO_GY`, `YGO_DESTROYED`, `YGO_LP_CHANGED` and
`YGO_GAME_OVER` as they did. `PHASE_START` is gone from both files.

**A battle's order.** `resolve_attack` refuses (returns `[]`, changes nothing) unless the
attacker passes `can_attack`, is controlled by the attacking player and sits in their Monster
Zone, and the target is a monster in the opponent's Monster Zone that the opponent controls, or
`None` while the opponent controls no monster. Then: count the attack and lock the attacker's
position; `YGO_BATTLE_DECLARE` (if it comes back `PREVENTED`, or either monster has left the
field, the battle ends there); flip a face-down target to `face_up_def` with one `YGO_FLIP`
(cause `attack`); damage calculation by the old table, reading ATK and DEF after the flip;
for the player who takes damage, `YGO_LP_CHANGE` then `YGO_BATTLE_DAMAGE`; one `YGO_DESTROY`
with reason `battle`; the flipped monster's `flip_effect`, once, whether or not it was
destroyed; then `lock_positions` on every processed event (a recruiter summons inside a
battle). `_destroy_monster` is deleted; the combat manager writes no LP and no `has_lost`.

**Marshmallon.** No `flip_effect`. `setup_interceptors=_marshmallon_setup`:
`_battle_indestructible_setup` (unchanged, still imported by Spirit Reaper) plus one REACT
interceptor, `duration='until_leaves'`, that hears a `YGO_FLIP` with this card's `card_id` and
`cause == 'attack'` and emits `emit_lp_change(<attacker_player>, -1000, "Marshmallon")`. The
printed text stays.

**The method that fills `position_changes`.** `YugiohTurnManager.lock_positions(events)` marks
the `card_id` of every `YGO_NORMAL_SUMMON`, `YGO_TRIBUTE_SUMMON`, `YGO_SET_MONSTER`,
`YGO_FLIP_SUMMON` and `YGO_SPECIAL_SUMMON` that was not `PREVENTED`. `_emit` and
`resolve_attack` call it; `_track_attack` marks the attacker at the declaration;
`_do_change_position` marks the monster it changes (as before). The field's comment says
what it holds now.

**A bot's refused move.** In `_run_battle_phase`, a bot seat's move that produced no events
(a refused declaration, or a move that is no attack) ends that seat's Battle Phase. A person's
refused attack returns to the person.

## Proofs

Each was run from the worktree root with `PYTHONPATH=.`, on this Mac, under `nice -n 10`,
except proof 10 (the suite box).

### 1. Each regression test fails at the base and passes at the head

Base run: `git diff 360f486bf..HEAD -- src/engine/yugioh_turn.py src/engine/yugioh_combat.py src/cards/yugioh | git apply -R`,
then the command below, then `git checkout -- src/engine/yugioh_turn.py src/engine/yugioh_combat.py src/cards/yugioh`;
`git status --short` printed nothing afterwards.

```
python3 -m pytest -q -p no:cacheprovider -rfEp tests/test_yugioh_battle.py \
  tests/test_yugioh.py::test_end_phase_discard tests/test_yugioh.py::test_tribute_summon_level5 \
  tests/test_yugioh.py::test_tribute_summon_level7 tests/test_yugioh.py::test_change_position \
  tests/test_yugioh.py::test_defense_position_cannot_attack tests/test_yugioh.py::test_face_down_monster_cannot_attack \
  tests/test_yugioh_lp_change.py::test_marshmallon_flip_burn tests/test_ygo_ignition.py::test_bk_modified_mirror_fires_ignitions
```

| Test | Base (source reversed) | Head |
|---|---|---|
| `test_yugioh_battle.py::test_lava_golem_burns_its_controller_once_at_its_standby_phase` | FAILED | passed |
| `::test_wave_motion_cannon_burns_the_opponent_at_its_controllers_standby_phase` | FAILED | passed |
| `::test_messenger_of_peace_takes_its_upkeep_at_the_standby_phase` | FAILED | passed |
| `::test_a_turn_logs_its_start_each_phase_and_its_end_once_in_order` | FAILED | passed |
| `::test_the_end_phase_discards_through_the_pipeline` | FAILED | passed |
| `::test_a_discarded_sangan_searches_nothing` (guard) | passed | passed |
| `::test_a_tributed_monster_goes_to_its_owners_graveyard` | FAILED | passed |
| `::test_sangan_tributed_for_zaborg_searches_its_controllers_deck` | FAILED | passed |
| `::test_each_tribute_is_sent_to_the_graveyard_once` | FAILED | passed |
| `::test_a_tribute_summon_with_five_monsters_takes_the_freed_slot` (guard) | passed | passed |
| `::test_a_face_up_marshmallon_survives_battle_and_its_controller_takes_the_damage` | FAILED | passed |
| `::test_in_a_tie_the_other_monster_is_destroyed_and_marshmallon_stays` | FAILED | passed |
| `::test_spirit_reaper_survives_battle` | FAILED | passed |
| `::test_mystic_tomato_destroyed_by_battle_recruits_a_dark_monster_from_its_deck` | FAILED | passed |
| `::test_mystic_tomato_destroyed_by_dark_hole_recruits_nothing` | FAILED | passed |
| `::test_masked_dragon_destroyed_by_battle_recruits_a_dragon` | FAILED | passed |
| `::test_airknight_parshath_draws_when_it_inflicts_battle_damage` | FAILED | passed |
| `::test_spirit_reaper_battle_damage_discards_from_the_opponents_hand` | FAILED | passed |
| `::test_spirit_reaper_that_takes_damage_attacking_a_wall_discards_nothing` (guard) | passed | passed |
| `::test_sangan_destroyed_by_battle_searches` | FAILED | passed |
| `::test_giant_germ_destroyed_by_battle_burns_its_controllers_opponent` | FAILED | passed |
| `::test_an_attack_on_a_card_in_the_opponents_hand_is_refused` | FAILED | passed |
| `::test_an_attack_on_the_attackers_own_monster_is_refused` | FAILED | passed |
| `::test_a_lethal_direct_attack_ends_the_game_through_the_lp_change` | FAILED | passed |
| `::test_an_attack_on_a_stronger_face_down_wall_logs_declare_flip_and_damage_in_order` | FAILED | passed |
| `::test_an_attack_that_destroys_a_weaker_monster_logs_damage_before_the_destruction` | FAILED | passed |
| `::test_a_flip_effect_resolves_after_damage_calculation` | FAILED | passed |
| `::test_a_flip_summoned_marshmallon_burns_nobody` | FAILED | passed |
| `::test_attacking_a_face_down_marshmallon_costs_the_attacking_player_1000` | FAILED | passed |
| `::test_a_flip_summoned_stealth_bird_still_burns_the_opponent` (guard) | passed | passed |
| `::test_a_monster_flip_summoned_this_turn_cannot_change_position` | FAILED | passed |
| `::test_a_monster_normal_summoned_this_turn_cannot_change_position` | FAILED | passed |
| `::test_a_monster_revived_by_monster_reborn_this_turn_cannot_change_position` | FAILED | passed |
| `::test_a_monster_that_attacked_this_turn_cannot_change_position` | FAILED | passed |
| `::test_a_monster_summoned_on_an_earlier_turn_changes_position_once` (guard) | passed | passed |
| `::test_a_bot_whose_attack_is_refused_ends_its_battle_phase` | FAILED | passed |
| `::test_a_special_summon_request_moves_no_card` | FAILED | passed |
| `test_yugioh.py::test_end_phase_discard` (rewritten) | FAILED | passed |
| `test_yugioh_lp_change.py::test_marshmallon_flip_burn` (rewritten) | FAILED | passed |
| `test_yugioh.py::test_tribute_summon_level5`, `_level7`, `test_change_position`, `test_defense_position_cannot_attack`, `test_face_down_monster_cannot_attack`; `test_ygo_ignition.py::test_bk_modified_mirror_fires_ignitions` (rewritten; hold at both) | passed | passed |

Last lines: base `34 failed, 11 passed in 1.26s`; head `45 passed in 0.85s`.

The guards that pass at both: the full-field tribute, Stealth Bird's Flip Summon and the
earlier-turn position change (the brief's three), plus two of mine:
`test_a_discarded_sangan_searches_nothing` guards the `from_zone` on the discards (with the
`from_zone` key removed from `_run_end_phase` in the worktree it FAILED; restored with
`git checkout`), and `test_spirit_reaper_that_takes_damage_attacking_a_wall_discards_nothing`
guards leaving `attacker_id` out of `YGO_BATTLE_DAMAGE` (below).

Step 8's planted fault: with the position check removed from `can_attack`,
`test_face_down_monster_cannot_attack` failed (`1 failed`); `git checkout -- src/engine/yugioh_combat.py`
restored it. Since `resolve_attack` also calls `can_attack`, the first assertion failed first; a
scratch count of `can_attack` calls made by the test shows the new assertion runs:
`test_yugioh_base.py can_attack calls: 1`, `test_yugioh.py can_attack calls: 2`.

### 2. The Yu-Gi-Oh! tests

`python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py tests/ai/yugioh`:
base `365 passed, 1 xfailed in 7.79s`; head `401 passed, 1 xfailed in 4.80s` (365, less
`test_special_summon`, plus 37 new). Three more head runs gave the same. No Beyond Kamigawa
test changed outcome here. `tests/ai/yugioh/test_puzzles.py` alone: `118 passed, 1 xfailed in 1.37s`
(the xfail is `yugioh-mirror-force-on-their-attack`, needs YGO-8, as at the base).

### 3. Other users

`python3 -m pytest -q -p no:cacheprovider tests/server tests/test_mode_adapter_dead_llm.py tests/test_non_mtg_mode_health.py tests/test_tool_paths.py tests/test_yugioh_seats.py`:
base `92 passed in 34.82s`; head `1 failed, 91 passed in 32.26s`, the one failure
`tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[yugioh]`
(on purpose, "Recordings").

`tests/server/test_client_state_snapshots.py` on this Mac: at the base checkout `14 passed in 29.92s`;
at the head `1 failed, 13 passed in 29.54s` (the `[yugioh]` case). `tests/test_build_yard.py` reads none
of this unit's files (no Yu-Gi-Oh! or prompt path in it), so it was not run.

### 4. Imports

`python3 -c "import src.server.main"` exit 0;
`python3 -c "import src.cards.yugioh, src.cards.yugioh.decks, src.cards.yugioh.beyond.kamigawa, src.ai.yugioh_adapter, src.depth.report"` exit 0.

### 5. Nothing deleted has a caller

- `git grep -n -w -E "_do_special_summon|_destroy_monster" HEAD -- .claude .codex scripts prompts src frontend/src tests ARCHITECTURE.md README.md`: prints nothing (exit 1).
- `git grep -n -E "'special_summon'|\"special_summon\"" HEAD -- src tests scripts`: prints
  `src/server/modes/ygo.py:155` (YGO-5's, listed) and
  `tests/test_yugioh_battle.py:517`, the regression test that sends the request and asserts it moves nothing.
- `git grep -n YGO_SPECIAL_SUMMON HEAD -- prompts`: prints nothing.
- `git grep -n PHASE_START HEAD -- src/engine/yugioh_turn.py src/engine/yugioh_combat.py`: prints nothing.
- `_marshmallon_flip`: its only callers were `MARSHMALLON`'s `flip_effect` and `tests/test_yugioh_lp_change.py:198`
  (through `MARSHMALLON.flip_effect`), both changed here. `frontend/src/components/game/shared/gameLogShared.ts:147`
  tests a log line's text for the substring `special_summon` to pick an icon; it calls nothing and was left.

### 6. The hang is gone

Step 0.3 at the base (cap 40 asks per phase): `64 games in 0.4 s; cap 40; games that hit the cap: 1`,
`seed 1001 goat_control vs monarch_control: cap hit at [(8, 'battle_step'), (10, 'battle_step')]`.

Step 6 at the head, no cap: `64 games in 0.6 s; cap none; games that hit the cap: 0`; every game
ends (longest 46 turns; none reaches 60). Game 1 (seed 1001, Goat Control against Monarch
Control): Monarch Control wins on turn 10, LP 0 to 150 (at the base, capped, Goat Control won on
turn 19, 1400 to 0). The 256-game run of step 10 also ends every game with no cap.

### 7. The census (step 10)

256 games: every ordered pairing of the eight decks, `random.seed(1000 + 64k + i)`,
`state.rng_seed` the same, both seats `YugiohAIAdapter("hard")` with their deck's strategy behind
`SeatAdapters`. The base needs the 40-ask cap (game 1001 hangs without it); the head runs with
none. A fire is a card's own interceptor returning anything but PASS, keyed by card, event type
and the payload's `reason`.

| Card | Mechanism | Base (256, capped) | Head (256, no cap) |
|---|---|---|---|
| Airknight Parshath | REACT on `YGO_BATTLE_DAMAGE` it inflicts | 0 | 25 |
| Spirit Reaper | PREVENT on `YGO_DESTROY` `battle`; REACT on `YGO_BATTLE_DAMAGE` | 0; 0 | 49; 26 |
| Marshmallon | PREVENT on `YGO_DESTROY` `battle`; REACT on `YGO_FLIP` cause `attack` | 0; burns on Flip Summon 8 (the old `flip_effect`) | 165; 22 |
| Mystic Tomato | REACT on `YGO_DESTROY` `battle` | 0 battle; 38 on reason-less effect destruction (wrongly) | 57 battle; 0 other |
| Masked Dragon | REACT on `YGO_DESTROY` `battle` | 0 battle; 17 on reason-less effect destruction (wrongly) | 44 battle; 0 other |
| Giant Germ | REACT on `YGO_DESTROY` `battle` | 0 battle; 13 reason-less + 1 `effect` | 42 battle; 15 reason-less + 2 `effect` (YGO-9's generic trigger) |
| Sangan | REACT on leaving a monster zone (`YGO_DESTROY`, `YGO_SEND_TO_GY` tribute) | 0 battle, 0 tribute; 15 reason-less + 2 `effect`; 2 `thestalos_discard` | 28 battle, 17 tribute; 17 reason-less + 2 `effect`; 2 `thestalos_discard` |
| Lava Golem | REACT on `PHASE_CHANGE` `standby` | 0 | 15 |
| Wave-Motion Cannon | REACT on `PHASE_CHANGE` `standby` | 0 | 0 |
| Messenger of Peace | REACT on `PHASE_CHANGE` `standby` | 0 | 161 |

`PHASE_CHANGE` in `state.event_log`: base 0, head 18999; `YGO_BATTLE_DAMAGE`: base 0, head 1839.
`YGO_LP_CHANGE` with source `Marshmallon`: base 8, head 31; at the head that count also holds the
battle damage Marshmallon itself inflicts (the battle's `YGO_LP_CHANGE` names the inflicting
monster), so the burn is the 22 interceptor fires.

**Wave-Motion Cannon, 0 (a level-3, AI-dead card, for YGO-10 and YGO-11).** In the 256 head games
the legacy bot never activates or sets it (a scratch count of `YGO_ACTIVATE_SPELL` and
`YGO_SET_SPELL_TRAP` for it: `{}`). It is not in `_pick_spell_activation`'s named table, and
`_pick_generic_spell_activation` activates a Continuous Spell only when its text holds "draw",
"add 1", "search", "gain", "cannot attack", "piercing" or "special summon"; Wave-Motion's holds
none. Its mechanism is proved by
`test_wave_motion_cannon_burns_the_opponent_at_its_controllers_standby_phase`.

### 8. Lint

`ruff check --no-cache --select F --output-format concise <file>`, head (base): `yugioh_turn.py` 0 (0),
`yugioh_combat.py` 0 (0), `ygo_optimized.py` 0 (0), `ygo_classic.py` 0 (0), `tests/test_yugioh.py` 16 (16),
`tests/test_yugioh_lp_change.py` 2 (2), `tests/test_ygo_ignition.py` 6 (6), `tests/test_yugioh_battle.py` 0 (new).

### 9. The recording

See "Recording differences". `test_client_state_matches_recording[yugioh]` changes on purpose; no
recording is committed.

### 10. suite_diff

Made on the suite box by the run's `remote_suite.sh` at `f28d6ce4e6d06fffe96e9c52b50fe92881f9fd68`
(`after.head`), compared with the wave's base files by the wave's `suite_diff.py`
(`--deleted` with no file: this unit deleted a test function, not a test file).

pytest's last line: base `253 failed, 15612 passed, 216 skipped, 162 xfailed`; head
`255 failed, 15646 passed, 216 skipped, 162 xfailed`. `suite_diff.py`: `16243 base ids, 16279 after, 40 differences`:

- 37 `NEW tests.test_yugioh_battle::...: passed`, the new tests.
- `MISSING tests.test_yugioh::test_special_summon (was passed)`: deleted with the action (step 7).
- `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[yugioh]: passed -> failure`: on purpose ("Recording differences").
- `CHANGED tests.test_scp_actions::test_fork_is_independent_and_cheap: passed -> failure`: a wall-clock
  assertion (`assert times[8] <= 15`; the box measured 15.25 ms for an SCP fork). Rerun on this Mac twice at the
  base checkout and twice at the head: `1 passed` each time. The SCP fork imports no file this unit changed.
  Listed as a timing failure of the box, not counted.

The direct-run files exit as at the base (`diff` of the two `_direct.txt` files is empty), among them
`tests/test_beyond_kamigawa.py`, `test_beyond_kamigawa_full.py`, `test_ygo_lord_atk_swings.py` and
`test_ygo_recovery_fixes.py`, each `0`. No Beyond Kamigawa test changed outcome.

## Step 0's probe, base and head

`probe.py` (scratch) on a `Game(mode="yugioh")`, decks from `YGO_DECKS` dealt unshuffled.

| Case | Base (matches the brief) | Head |
|---|---|---|
| Flip Summon of a face-down Marshmallon | opponent 8000 to 7000 | opponent 8000 |
| `change_position` right after it | accepted, now `face_up_def` | refused, stays `face_up_atk` |
| `change_position` after a Normal Summon this turn | accepted | refused |
| `change_position` after attacking | accepted | refused |
| Luster Dragon attacks a face-up ATK Marshmallon | graveyard, controller at 6400 | stays, controller at 6400 |
| the same against Spirit Reaper | graveyard | stays |
| Luster Dragon attacks a face-down Marshmallon | graveyard, attacker's LP 8000; returns `YGO_FLIP, YGO_FLIP, YGO_LP_CHANGE`; `event_log` gained none | stays; attacker 7000; returns and logs `YGO_BATTLE_DECLARE, YGO_FLIP, YGO_LP_CHANGE, YGO_LP_CHANGED, YGO_DESTROY` (the last `PREVENTED`) |
| Mystic Tomato destroyed by battle | monsters 1 to 0, no recruit | monsters 1 to 1 (a recruited Mystic Tomato) |
| Mystic Tomato destroyed by Dark Hole | a DARK monster recruited (Mystic Tomato here: the unshuffled deck's first; the writer's deck gave Sangan) | nothing recruited |
| Airknight Parshath attacks directly | opponent 6100, hand 0 to 0 | opponent 6100, hand 0 to 1 |
| Sangan destroyed by battle | hand 0 to 0 | hand 0 to 1 |
| Sangan tributed for Zaborg | hand 1 to 0 (Zaborg left; no search) | hand 1 to 1 (Zaborg left; one searched) |
| B-owned Sangan tributed by A | A's graveyard | B's graveyard |
| `run_turn` with Lava Golem and Wave-Motion Cannon on A's side | A 8000, B 8000; no `PHASE_CHANGE` logged | A 7000, B 7000; `TURN_START`, 7 `PHASE_CHANGE`, `TURN_END` logged |
| `_run_end_phase` with 8 in hand | returns two `DISCARD`; log gains none | returns and logs `YGO_SEND_TO_GY, YGO_SENT_TO_GY` twice |
| attack aimed at a card in the opponent's hand | card destroyed | refused; card in hand, LP 8000 |
| attack aimed at the attacker's own monster | destroyed, opponent 7100 | refused; both 8000 |
| `special_summon` of B's monster on B's field | on A's field under A | stays on B's field under B |
| `special_summon` of a card in A's deck | on A's field | stays in the library |
| bot repeating a refused attack | asked 51 times (stub gives up at 50) | asked once; the turn ends normally |

## Tests added, deleted, rewritten, changed in outcome

- Added: the 37 tests of `tests/test_yugioh_battle.py` listed under proof 1.
- Deleted: `tests/test_yugioh.py::test_special_summon` (and its runner entry): it tested the deleted action.
- Rewritten, same names:
  - `tests/test_yugioh.py::test_end_phase_discard`: asserted `len(events) == 2` (two `DISCARD`); now asserts hand 6,
    the last two cards in the graveyard, and two `YGO_SENT_TO_GY` with reason `discard` (step 1).
  - `tests/test_yugioh.py::test_tribute_summon_level5` and `::test_tribute_summon_level7`: read `events[0]` as the
    `YGO_TRIBUTE_SUMMON`; the processed tributes now come first, so each asserts the one `YGO_TRIBUTE_SUMMON`
    among the events (step 2; they failed at step 2 before the rewrite).
  - `tests/test_yugioh_lp_change.py::test_marshmallon_flip_burn`: called `MARSHMALLON.flip_effect`; now attacks a
    face-down Marshmallon through `combat_manager.resolve_attack` and checks the attacker's controller 8000 to 7000
    and Marshmallon on the field face-up (step 4).
  - `tests/test_yugioh.py::test_change_position` and `::test_defense_position_cannot_attack`: summoned and changed
    position in one turn; each clears `position_changes` as a new turn does before the change (step 5). Both
    still passed without the rewrite, since they call `_do_normal_summon` directly and the lock is applied to
    emitted events.
  - `tests/test_yugioh.py::test_face_down_monster_cannot_attack`: reads `turn_mgr.combat_manager` with no guard (step 8).
  - `tests/test_ygo_ignition.py::test_bk_modified_mirror_fires_ignitions` (step 5, a deliberate change flips it):
    5 unseeded Beyond Kamigawa Modified mirror games, at least 5 `YGO_ACTIVATE_MONSTER_EFFECT` asked. With step 5
    the unseeded batch fell to 3-14 fires over 16 runs (3 below 5; the base gave 11-60 over 12 runs). Cause,
    measured on 20 seeded games: the legacy bot Normal Summons Reckoner Bankbuster and switched it to Defense
    Position the same turn; it no longer can, so Bankbuster dies in battle sooner (seed 5008: base 21 turns 17
    fires, head 7 turns 2 fires; the first difference is "A changed Reckoner Bankbuster's position." on turn 2).
    Mean fires per game: base 4.2, head 1.9, head with `lock_positions` patched to a no-op 4.0, head with
    `PHASE_CHANGE` not emitted 1.9. The games are now seeded (`random.seed(i)`, `state.rng_seed = i`), the floor
    stays 5, and the batch gives 16 at the head (30 at the base), the same in every run.
- Changed in outcome: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[yugioh]`,
  passed to failed, on purpose (below). On the suite box `tests.test_scp_actions::test_fork_is_independent_and_cheap`
  also failed once on a 15 ms timing bound; it passes here at both commits (proof 10).

## Recording differences

Recorded after each step with `python3 -m tests.server.snapshot_recorder yugioh --out <scratch>/yugioh.<step>.json`
and compared with the previous step's, every snapshot and path (`recdiff.py`, scratch). The base recording equals
the committed fixture.

| Step | Differences | Cause |
|---|---|---|
| 1 | none | (A first version skipped `battle_end` after a lethal attack and changed the last four snapshots' `ygo_phase` from `BATTLE_END` to `BATTLE_STEP`; I put `battle_end` back as the base has it, and the step records none.) |
| 2 | none | No tribute in the recorded game is owned by another player. |
| 3 | 419 paths; equal up to snapshot 22, then a different game (34 snapshots to 62; the human still loses, 0 to 8000) | Turn 5: the bot's Dark Magician Girl attacks the human's Defense Position Marshmallon. At the base Marshmallon was destroyed, the attack was not logged (the old combat returned no event for a battle with no damage) and Gamma The Magnet Warrior attacked directly (1500). Now `resolve_attack` returns `YGO_BATTLE_DECLARE`, so "Dark Magician Girl attacks Marshmallon!" is logged, Marshmallon survives (battle-indestructible), and Gamma attacks Marshmallon too: the human is at 5200, not 3700. |
| 4 | none | The brief's guess (one more interceptor id per Marshmallon reorders the scripted human's ties) did not show in this game, nor did the bot's loss of Marshmallon's `flip_effect` (it no longer Flip Summons or prefers to Set it for that bonus). |
| 5 | 2147 paths; equal up to snapshot 4, then a different game (62 snapshots to 36; the human still loses, 0 to 8000) | Turn 2: the scripted human Normal Summons Gamma The Magnet Warrior and can no longer change its position that turn, so it activates Book of Moon instead of "changed Gamma The Magnet Warrior's position." |
| 6-9 | none | |

Base to head: 1913 paths, equal up to snapshot 4 (step 5's cause), 34 snapshots to 36; the
other top-level keys are equal. The wave's integration re-records Yu-Gi-Oh!.

## What the brief asked that I did not do, and why

- **`attacker_id` in `YGO_BATTLE_DAMAGE`.** Left out. `make_ygo_battle_damage_trigger` reads
  `attacker_id` before `source` (`src/engine/yugioh_helpers.py:457-459`, YGO-6's file), so the battle's
  attacker under that key would fire Airknight Parshath's draw and Spirit Reaper's discard when the
  defending monster inflicts the damage on the attacker (Spirit Reaper attacking a 2000-DEF wall:
  `test_spirit_reaper_that_takes_damage_attacking_a_wall_discards_nothing`). The battle's attacker is in the
  `YGO_BATTLE_DECLARE` that opens every battle. If YGO-6 makes the trigger read `source` only, the key can be added.
- **Proof 5's second grep** prints one more line than the brief expects: the regression test that sends
  `special_summon` and asserts it moves nothing.
- **Additions the brief did not name, each small:** the tributes and the End Phase discards carry
  `from_zone` (the handler's documented hint), because Sangan's and Witch of the Black Forest's filters read
  a missing `from_zone` as "from the field", and a discarded Sangan would otherwise search
  (`test_a_discarded_sangan_searches_nothing`); a `YGO_BATTLE_DECLARE` that comes back `PREVENTED` (a Beyond
  Kamigawa ninja card's PREVENT interceptor answers it so), or a monster gone after it, ends the battle; a bot
  move in the Battle Phase that is not an attack and changes nothing also ends that seat's Battle Phase (it
  would loop the same way).

## Breaks for other units

- The `YGO_SPECIAL_SUMMON` request (`src/server/modes/ygo.py:154-155`, `session.py:67`, `models.py:74`,
  `game.ts:42`) now maps to an action the engine refuses, yet is answered "Action accepted": wave 5, SRV-3
  (`models.py:74`, `game.ts:42`, the recorder's `_YGO_REQUEST` entry), YGO-5 (`ygo.py:154-155`, `:183-184`),
  MTG-9 (`session.py:67`).
- The server's change-position refusal text, "That monster already changed position this turn."
  (`src/server/modes/ygo.py:264-265`), is now also shown for a monster summoned or attacking this turn: YGO-5.
- Tributes are not checked to be the player's own monsters on the field: YGO-5.
- Giant Germ's generic destroy trigger also burns on effect destruction (15 reason-less and 2 `effect` fires
  in the census) though its text says "by battle": YGO-9.
- Lava Golem is summoned to its owner's own side, where its text gives it to the opponent: YGO-9.
- A battle-damage change such as Kuriboh's needs a hook before the battle's `YGO_LP_CHANGE`: YGO-8, YGO-9.
- `revive_from_graveyard` removes a card only from its owner's graveyard (`yugioh_helpers.py:369-373`):
  YGO-6; harmless now that tributes go to the owner's graveyard.
- `make_ygo_battle_damage_trigger` reads `attacker_id` before `source` (above): YGO-6.
- Sangan's and Witch of the Black Forest's filters read a missing `from_zone` as "sent from the field", so a
  discard that names none searches: Thestalos's discard (2 Sangan fires in the census at both base and head)
  and now Spirit Reaper's (its `YGO_SEND_TO_GY` carries no `from_zone`): YGO-9.
- Wave-Motion Cannon is never activated or set by the legacy bot (census 0): YGO-10, YGO-11.
- Beyond Kamigawa (ask 5): Kitsune Diviner has both a `flip_effect` and a `make_ygo_flip_trigger`, so it now
  searches twice when attacked face-down (it already did twice on a Flip Summon at the base); Reconstruct's
  `PHASE_CHANGE` interceptor (`until_leaves`, so live in every zone) checks no zone, so it now acts at its
  controller's End Phase from the deck or the graveyard: over 20 seeded Modified mirrors at the head it
  returned an Equip Spell to hand 28 times from the deck, 3 from the graveyard and 11 from the field.
  No Beyond Kamigawa test changed outcome in my runs.
- The legacy bot Normal Summons a monster in Attack Position and used to switch it to Defense the same turn
  (Reckoner Bankbuster above, Gamma The Magnet Warrior in the recording); it can no longer: YGO-11.
