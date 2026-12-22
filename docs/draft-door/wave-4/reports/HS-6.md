# HS-6 report: one play path for Hearthstone, with a reason for every refusal

Branch `hd-w4/HS-6`, base `360f486bf9d7b959676b83b138be66c6ae843623`. Scratch paths below are under the run's scratch folder, written `<scratch>/hd/w4/HS-6/`.

## What a player and a caller see now

- A refused move answers with the engine's reason and costs nothing: "Needs 4 mana", "Your board is full", "Attack a Taunt minion first", "Choose a target". The server used to answer "Action accepted" to every Hearthstone move.
- A person's targeted spell hits the target the request names. A request that names no target for a spell that needs one is refused with "Choose a target" and spends nothing. The board sends no spell target until HS-8, so from the board a Fireball is now refused, not wasted.
- A person's Secret goes into play and fires (Explosive Trap on the bot's attack).
- Arcane Intellect with 9 cards in hand draws 2: a spell leaves the hand before it resolves, on every path.
- The hand never holds more than 10 cards. A card that would go back to a full hand goes to its owner's graveyard.
- A minion the Riftclash Throne returns from the graveyard is as printed (Ember Channeler with +6 Attack comes back a 2/4).
- Rift Conflagration's free Hero Power works on the legal list, for the bot, in the payment and on the server (`hero_power_cost` 0). The board still reads `hero_power_cost || 2` (HS-8), so it shows 2 and may block the click.
- Who goes first comes from the game's seed (`state.rng_seed`), not the global `random`.
- A countered spell goes to the graveyard, its mana spent, and its effect does not run.
- Callers: `src/engine/hearthstone_play.py` (`play_card`, `use_hero_power`, `attack`, each `PlayResult(ok, reason, events)`); `apply_hearthstone_action` answers `(ok, reason, events)`; `HearthstoneTurnManager` stores `human_action_result`, so `submit_human_action` returns the engine's answer.

## Commits, in order

```
eae9b7b53 test(hearthstone): regression tests for one play path (HS-6 step 1)
4ec137871 feat(hearthstone): one rule for a card play and the Hero Power (HS-6 step 2)
731f3ec57 feat(hearthstone): attacks answer with their reason (HS-6 step 3)
d2c04fd8c refactor(hearthstone): every caller plays through the one rule (HS-6 step 4)
1cc499214 fix(hearthstone): seeded first player, full-hand returns burn, graveyard returns reset (HS-6 step 5)
11198faa7 test(hearthstone): seed the RNG Nat Pagle draws from (HS-6 step 6)
(this report)  docs(draft-door): HS-6 report (step 7)
```

Step 1 is red on purpose (tests before the source). Every later commit is green on step 0.2's tests (see proofs 1 and 2).

## Files changed (added / removed lines, base to code head 11198faa7)

```
  2   2  scripts/play/hearthstone_codex_match.py
 31 228  src/ai/hearthstone_adapter.py
  1   1  src/cards/hearthstone/riftclash.py
  3  48  src/engine/game.py
 58  57  src/engine/hearthstone_combat.py
  7   8  src/engine/hearthstone_cost.py
 35 169  src/engine/hearthstone_legal_actions.py
206   0  src/engine/hearthstone_play.py            (new)
 19 159  src/engine/hearthstone_turn.py
 80  15  src/engine/mode_adapter.py
 10   9  src/server/modes/hs.py
  3   1  tests/ai/hearthstone/puzzle_setup.py
 15  14  tests/hearthstone/unhappy/test_hs_unhappy93.py
  2   1  tests/hearthstone/unhappy/test_hs_unhappy96.py
 10  27  tests/test_hearthstone_cost.py
183   0  tests/test_hearthstone_human_path.py      (new)
369   0  tests/test_hearthstone_play.py            (new)
249   0  tests/test_hearthstone_play_refusals.py   (new)
  4   4  tests/test_hearthstone_rng.py
 14  14  tests/test_hs_secret_fix.py
  6   3  tests/test_hs_token_keywords.py
  2   2  tests/test_mtg_engine_rules.py
  2   0  tests/test_server_hearthstone_match_create.py
  2   2  tests/test_zone_gating.py
24 files changed, 1313 insertions(+), 764 deletions(-)
```

Plus this report.

## As built

### `src/engine/hearthstone_play.py`

Imports only `src.engine.hearthstone_cost` and `src.engine.types` (no `random`, no `src.ai`, no card module).

```python
class PlayResult(NamedTuple):
    ok: bool
    reason: str            # "" when ok
    events: list[Event]

minion_count(game, player_id) -> int
play_refusal(game, player_id, card_id, targets=()) -> str | None
play_card(game, player_id, card_id, targets=()) -> PlayResult
hero_power_refusal(game, player_id) -> str | None
use_hero_power(game, player_id, target_id=None) -> PlayResult
attack(game, player_id, attacker_id, target_id) -> PlayResult
```

A refused call changes nothing and returns `PlayResult(False, reason, [])`. Each accepted call ends with `game.turn_manager.check_state_based_actions()`.

- `play_card`: the refusal check; `pricing_modifiers` and `effective_cost`, the cost taken from `mana_crystals_available`, `spend_modifiers`; a minion, weapon or Secret moves hand to battlefield by ZONE_CHANGE; a spell moves hand to its owner's graveyard by ZONE_CHANGE, then SPELL_CAST is emitted, and only when SPELL_CAST was not prevented does `spell_effect(card, state, list(targets))` run, its events emitted with `pipeline.sba_deferred` set, then the state-based check; then `cards_played_this_turn += 1` and the state-based check. `events` are the top-level events emitted, as the three old copies returned.
- `use_hero_power`: the refusal check; `effective_cost` and `pricing_modifiers` of the Hero Power object; HERO_POWER_ACTIVATE emitted (with `target` when given); prevented gives "The Hero Power cannot be used now" and costs nothing; else the mana is taken, `hero_power_used` set, the modifiers spent, the state-based check. `events` are what the pipeline processed for the activation. There is no `or 2`.
- `attack`: refuses an attacker its player does not control, then calls `HearthstoneCombatManager.attack` (the rules are there), then the state-based check.
- Whose turn it is is not checked by `play_card` or `use_hero_power` (as the brief says); `attack` keeps the combat manager's check.

### The reasons, in check order

| Call | Check | Reason |
|---|---|---|
| `play_card` | the card is not in `hand_<player_id>` | That card is not in your hand |
| | `effective_cost` above the mana available | Needs N mana |
| | a minion while the player has `max_minions_on_board` (7) minions | Your board is full |
| | `card_def.requires_target` and no target | Choose a target |
| | a target that is not a minion or hero on the battlefield | Choose a minion or hero in play |
| `use_hero_power` | no Hero Power | You have no Hero Power |
| | used this turn | Hero Power already used this turn |
| | `effective_cost` above the mana available | Needs N mana |
| | the text says "summon" and the board is full | Your board is full |
| | HERO_POWER_ACTIVATE was prevented | The Hero Power cannot be used now |
| `attack` (`hearthstone_play`) | the attacker exists and another player controls it | That attacker is not yours |
| `attack_refusal` (combat) | the attacker is missing or not on the battlefield | That attacker is not in play |
| | not the attacker's controller's turn | Not your turn |
| | Frozen | It is Frozen |
| | `attacks_this_turn` at its limit (2 with Windfury) | It already attacked this turn |
| | a minion with no Attack | It has no Attack |
| | a minion with summoning sickness and no Charge or Rush | It cannot attack the turn it is played |
| | a hero with no weapon Attack or Durability | Your hero has no weapon |
| | the target is missing, not on the battlefield, the attacker's own, or not a minion or hero | Attack an enemy minion or hero |
| | the target has Stealth | Stealthed minions cannot be attacked |
| | Rush with summoning sickness at a hero | Rush attacks only minions this turn |
| | an enemy Taunt minion stands and the target is not one | Attack a Taunt minion first |

An accepted attack whose ATTACK_DECLARED a PREVENT interceptor cancels (a Secret, Ancient Watcher's `make_cant_attack`) answers ok: the attack was declared and counts.

### Synchronous names under the kept `async` ones

- `HearthstoneTurnManager._check_state_based_actions` (async) calls `check_state_based_actions()` (the old body).
- `HearthstoneCombatManager.declare_attack` (async) returns `self.attack(attacker_id, target_id)[2]`; `attack` and `attack_refusal` are synchronous; `_resolve_attack` is synchronous; `_can_attack` reads `_attacker_refusal` (the attacker-only checks), so the rules are written once.
- `Game.use_hero_power` (async, `bool`) returns `hearthstone_play.use_hero_power(self, player_id, target_id).ok`.
- `apply_hearthstone_action` stays `async` for `HS_END_TURN` and `HS_ATTUNE_CARD` (`Game.attune_card` is async).

### `apply_hearthstone_action`'s answer, per action type

- `HS_PLAY_CARD`: `play_card(game, pid, payload["card_id"], payload["targets"] or [])`.
- `HS_HERO_POWER`: `use_hero_power(game, pid, payload.get("target_id"))`.
- `HS_ATTACK`: `attack(game, pid, payload["attacker_id"], payload["target_id"])`.
- `HS_ATTUNE_CARD`: `(True, "", [])` after the state-based check, or `(False, "You cannot attune that card now", [])`.
- `HS_END_TURN`: `(True, "Turn ended", <end_turn's events>)`.
- Anything else: `(False, "Unknown action", [])`.

The person's turn (`_run_human_turn`) stores `(True, "Turn ended")` and awaits `end_turn()` for `HS_END_TURN`; every other action goes through `apply_hearthstone_action(game, pid, {"type": action_type, "payload": action})`, so the person and the legal list answer the same way. Its `(ok, reason)` is stored as `human_action_result` before the handler is asked again. `_execute_human_card_play` and the legal list's `_execute_card_play` are deleted. The server's action dict carries `targets` (every id of `request.targets`, flattened) beside `target_id` (the first).

### The hand limit, as built

`HearthstoneModeAdapter.register_system_interceptors` registers a TRANSFORM interceptor (source and controller "SYSTEM", duration "forever"). It rewrites:

- RETURN_TO_HAND and BOUNCE of a card, into its owner's hand;
- a ZONE_CHANGE whose destination is a hand (`to_zone_type` HAND, or a `to_zone` key that names a hand zone);

when that hand holds `hand_size_limit` cards (10) and the card is not already in it. The new event is `ZONE_CHANGE {object_id, to_zone_type: GRAVEYARD, to_zone: graveyard_<owner>, hand_full: True}`. It emits no OBJECT_DESTROYED and names no `from_zone_type`: `interceptor_helpers.make_death_trigger` counts a ZONE_CHANGE from the battlefield to a graveyard as a death, so a payload that named the battlefield would fire Deathrattles. Game's own BOUNCE rewrite is registered first, so a BOUNCE reaches this interceptor as a ZONE_CHANGE to the hand (test 8 checks BOUNCE). This rule is a design call: a card returned to a full hand is burned like an overdrawn card, with no Deathrattle. It is a reading of the game that was not checked against a source (the wave-4 checker accepted it).

### The reset's new guard

`HearthstoneModeAdapter.on_leave_battlefield_to_hidden` returns early when `from_zone_type` is None, HAND or LIBRARY, or when the destination is not the hand or the library. So a minion that moves into the hand or the library from the battlefield (as before) or the graveyard (the Throne's return, `from_zone_type` GRAVEYARD) is reset. The base class docstring says so.

### The coin toss

The `shuffle_turn_order` override is deleted. `setup_starting_hands` shuffles a copy of `player_ids` with `_get_rng(game.state)`, sets it as the turn order, and deals by it (the first draws 3, the second 4 and The Coin). `game.py`'s turn-order call is not edited.

## Step 0's table, at the base and at the head

Base: the planner's probe, rerun in this worktree at the base (`<scratch>/hd/w4/HS-6/probe_hs6.base.out`; identical to the planner's output). Head: the same probe with the human path as the person's turn now reaches it (`apply_hearthstone_action` with the person's action dict, the request naming the Yeti for Fireball), one row added, and the Rift Conflagration row reading the bot before the Hero Power is used (`probe_hs6_head.py`, output `probe_hs6.head.out`).

| Case | Base | Head |
|---|---|---|
| A human Fireball, 6 mana, an enemy Yeti | mana 6 → 2; Fireball in GRAVEYARD; Yeti damage 0; enemy life 30 | mana 6 → 2; Fireball in GRAVEYARD; Yeti damage 6; answer `(True, '')` |
| A human Explosive Trap, 2 mana | mana 2 → 2; trap in HAND | mana 2 → 0; trap in BATTLEFIELD |
| An attack past Sen'jin Shieldmasta | 0 events, no reason; no `human_action_result` | 0 events, reason "Attack a Taunt minion first"; `human_action_result` defined |
| Arcane Intellect with 9 cards, each path | human, legal, bot: hand 9, 2 left the library, 1 burned | human, legal, bot: hand 10, 2 left the library, 0 burned |
| Rift Conflagration, then the Hero Power | legal list offers it at [2, 3]; bot cost 0, `_should_use_hero_power` at 1 mana False; `game.use_hero_power` at 1 mana False | legal list offers it at [0, 1, 2, 3]; bot cost 0, `_should_use_hero_power` at 1 mana True; `game.use_hero_power` at 1 mana True, 1 mana left, modifier spent |
| The Throne; Ember Channeler +6 dies with 10 cards in hand | hand 10 → 11; in the hand at power 8 with `[(6, 'permanent')]`; replayed at 8 | hand 10 → 10; Channeler burned to the GRAVEYARD (its buffs stay on the graveyard card) |
| (added) The same with 5 cards in hand | (test 9 at the base: in the hand at power 8) | in the HAND at power 2, `pt_modifiers` []; replayed at 2 |
| A Yeti +3 returned from the battlefield | in HAND at power 4, no `pt_modifiers` | the same |
| A minion returned to a 10-card hand | hand 11, the minion in HAND | hand 10, the minion in GRAVEYARD |
| Fireball (legal path) into Counterspell | Fireball in HAND; mana 4 → 0; no damage | Fireball in GRAVEYARD; mana 4 → 0; no damage |
| First seat, `rng_seed` 7, global `random` seeded 0..5 | A, B, B, B, B, A | A, A, A, A, A, A |
| Rift Conflagration into Counterspell, each path | card in HAND, 0 mana left, Hero Power modifier written | card in GRAVEYARD, 0 mana left, no Hero Power modifier |
| Freezing Trap on an attacking Yeti | back in the hand at `{4}` | the same (HS-7's) |

## Proofs

Run from the worktree root with `PYTHONPATH=.`.

1. **Each regression test fails at the base and passes at the head.** `<scratch>/hd/w4/HS-6/proof1.sh`: `git diff 360f486bf..HEAD -- <the ten source files of the brief> | git apply -R`, the two regression files run, `git checkout -- <those files>`, `git status --short` clean, then the head run. Output `proof1.out`:
   ```
   status before: []
   reversed
    M src/ai/hearthstone_adapter.py ... D src/engine/hearthstone_play.py ... M src/server/modes/hs.py
   PASSED tests/test_hearthstone_play.py::test_with_no_rift_conflagration_the_hero_power_costs_2_on_every_path
   PASSED tests/test_hearthstone_play.py::test_each_seat_goes_first_for_some_seed
   FAILED tests/test_hearthstone_human_path.py::test_a_human_fireball_on_a_minion_deals_6
   FAILED tests/test_hearthstone_human_path.py::test_a_human_fireball_with_no_target_is_refused_and_costs_nothing
   FAILED tests/test_hearthstone_human_path.py::test_a_humans_explosive_trap_goes_live
   FAILED tests/test_hearthstone_human_path.py::test_attacking_past_a_taunt_is_refused_with_its_reason
   FAILED tests/test_hearthstone_human_path.py::test_a_refused_play_says_why
   FAILED tests/test_hearthstone_play.py::test_arcane_intellect_with_nine_cards_draws_two[human|legal|bot]   (3)
   FAILED tests/test_hearthstone_play.py::test_the_next_hero_power_after_rift_conflagration_costs_0_on_every_path
   FAILED tests/test_hearthstone_play.py::test_a_card_returned_to_a_full_hand_goes_to_the_graveyard
   FAILED tests/test_hearthstone_play.py::test_a_minion_returned_from_the_graveyard_is_as_printed
   FAILED tests/test_hearthstone_play.py::test_the_first_player_comes_from_the_games_seed
   FAILED tests/test_hearthstone_play.py::test_a_countered_spell_goes_to_the_graveyard_and_does_nothing[human|legal|bot]   (3)
   15 failed, 2 passed in 4.03s
   status after restore: []
   --- head run
   17 passed in 2.92s
   ```
   Each base failure is on behaviour (an assertion on state or the answer), never an import. The two guards pass at both. `tests/test_hearthstone_play_refusals.py` imports the new module and is a guard at the head only: `25 passed`.
2. **The tests.** Step 0.2's command (the 162 Hearthstone-domain files of `scripts/ci_quick.sh --base 360f486bf --plan hearthstone`, plus `tests/test_zone_gating.py tests/test_mtg_engine_rules.py tests/server tests/ai/core tests/test_mode_adapter_dead_llm.py tests/test_finance_smoke.py`), with junit, under `nice -n 10`:
   - base: `5731 passed, 3 xfailed`;
   - head (with the three new files added): `1 failed, 5771 passed, 3 xfailed`.
   - Outcome diff (`outcome_diff.py step02.base.xml step02.head.xml`): only at the base `tests.test_hearthstone_cost::test_hero_powers_stay_at_their_printed_cost_on_every_path` (deleted); only at the head 42 new ids, all passed; changed: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]` passed → failed (on purpose, see "The Hearthstone recording").
3. **The domain.** `scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 --plan hearthstone` at the head:
   ```
   ==> Shared code changed since 360f486bf... (src/engine/game.py) — escalating from 'hearthstone' to 'full'.
   domain: full
   ```
   A full run cannot exit 0 while the base's failures stand, and the run's rules keep the full suite off this Mac, so the verdict is suite_diff (proof 10).
4. **The legal list did not move.** `<scratch>/hd/w4/HS-6/puzzle_legal_dump.py` writes `legal_now(built)` (ids renamed to labels, names and seats) plus each raw action's type, label, tags and score for every position of `puzzles.yaml`: base `15 positions; 51 actions`, head the same, `diff puzzle_legal.base.json puzzle_legal.head.json` prints nothing (exit 0). The dump is deterministic (two base runs equal). `pytest tests/ai/hearthstone/test_puzzles.py`: `82 passed, 3 xfailed`, as at the base.
5. **Nat Pagle.** `<scratch>/hd/w4/HS-6/natpagle_200.py` calls `TestNatPagle().test_nat_pagle_50_percent_draw()` 200 times, each after `random.seed(i)`: `200 passes of 200; draw count per run: {6: 200}`. `pytest tests/hearthstone/unhappy/test_hs_unhappy96.py`: `46 passed`.
6. **The legacy bot still plays.** `pytest tests/test_hearthstone_bot_vs_bot.py tests/test_hearthstone_rng.py`: `6 passed`. `<scratch>/hd/w4/HS-6/thirty_games.py`: 30 seeded games, hard bot on both seats, cap 60 half-turns: 30 ended with a winner, 0 at the cap, 0 exceptions (results below).
7. **One rule, no copies.** At the head each prints nothing: `git grep -n -w _execute_human_card_play HEAD -- .claude .codex scripts prompts src frontend/src tests` (base: 8 hits in 6 files); `git grep -n "hearthstone_legal_actions import.*_execute_card_play" HEAD -- scripts src tests`; `git grep -n -e "mana_crystals_available -=" -e "spell_effect(" -e "HERO_POWER_ACTIVATE" HEAD -- src/engine/hearthstone_turn.py src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py`; `git grep -n -e "printed_cost(hp_obj)" -e "or 2$" HEAD -- src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py src/server/modes/hs.py src/engine/game.py`; `git grep -n random HEAD -- src/engine/mode_adapter.py` (base: lines 282, 488, 490). And `git grep -n "mana_crystals_available -=" HEAD -- src/engine/game.py src/engine/hearthstone_play.py` shows only `src/engine/hearthstone_play.py:113` and `:184`.
8. **Imports.** `python3 -c "import src.server.main"` exit 0; `python3 -c "import src.cards.hearthstone"` exit 0; `python3 -m py_compile scripts/play/stormrift_play.py scripts/play/hearthstone_codex_match.py` exit 0 (and `import scripts.play.stormrift_play` exit 0).
9. **No new lint.** `ruff check --select F --output-format concise` per edited file, the base counted from `git show 360f486bf:<file> | ruff check --stdin-filename <file> -`: no file has more findings at the head. Fewer: `game.py` 33 → 32, `hearthstone_combat.py` 2 → 0, `hearthstone_legal_actions.py` 3 → 2, `test_hs_unhappy93.py` 43 → 38 (its assigned-but-unused minions are now asserted on); the new files have 0; every other edited file is unchanged.
10. **suite_diff.** See the section at the end.

Also run here, at the base checkout (`hd-bots`, at 360f486bf) and at the head, as the run asks: `pytest tests/server/test_client_state_snapshots.py`: base `14 passed`; head `1 failed, 13 passed` (`[hearthstone]`, on purpose). `tests/test_build_yard.py` reads nothing this unit touched, so it was not rerun.

## Proof 6: the 30 games

```
vanilla Mage v Priest seed 100: Priest won in 27 half-turns
vanilla Warrior v Rogue seed 101: Rogue won in 18
vanilla Hunter v Shaman seed 102: Hunter won in 19
vanilla Paladin v Warlock seed 103: Paladin won in 16
vanilla Priest v Druid seed 104: Druid won in 17
vanilla Rogue v Mage seed 105: Mage won in 21
vanilla Shaman v Warrior seed 106: Warrior won in 11
vanilla Warlock v Hunter seed 107: Hunter won in 11
vanilla Druid v Paladin seed 108: Druid won in 20
vanilla Mage v Priest seed 109: Priest won in 24
vanilla Warrior v Rogue seed 110: Warrior won in 18
vanilla Hunter v Shaman seed 111: Shaman won in 17
vanilla Paladin v Warlock seed 112: Paladin won in 12
vanilla Priest v Druid seed 113: Druid won in 19
vanilla Rogue v Mage seed 114: Mage won in 13
vanilla Shaman v Warrior seed 115: Shaman won in 18
vanilla Warlock v Hunter seed 116: Hunter won in 11
vanilla Druid v Paladin seed 117: Paladin won in 23
riftclash Pyromancer v Cryomancer seed 200: Pyromancer won in 28
riftclash Pyromancer v Cryomancer seed 201: Cryomancer won in 26
riftclash Cryomancer v Pyromancer seed 202: Pyromancer won in 20
riftclash Cryomancer v Pyromancer seed 203: Pyromancer won in 23
stormrift Pyromancer v Cryomancer seed 204: Cryomancer won in 20
stormrift Pyromancer v Cryomancer seed 205: Pyromancer won in 28
stormrift Cryomancer v Pyromancer seed 206: Pyromancer won in 25
stormrift Cryomancer v Pyromancer seed 207: Cryomancer won in 27
frierenrift Frieren v Macht seed 208: Macht won in 16
frierenrift Frieren v Macht seed 209: Frieren won in 25
frierenrift Macht v Frieren seed 210: Frieren won in 24
frierenrift Macht v Frieren seed 211: Macht won in 17
30 games, 0 exceptions
refused by reason: {('attack', 'It is Frozen'): 2}
```

The rule refused the bot no card play and no Hero Power. It refused two attacks, both "It is Frozen". A guess at why, not traced: `_execute_attacks` takes its attacker list once per round, so a character frozen by an earlier attack of the same round is still tried. At the base `declare_attack` refused the same attacks silently.

## Tests added, deleted, edited, flipped

Added (all pass at the head):
- `tests/test_hearthstone_human_path.py`: `test_a_human_fireball_on_a_minion_deals_6`, `test_a_human_fireball_with_no_target_is_refused_and_costs_nothing`, `test_a_humans_explosive_trap_goes_live`, `test_attacking_past_a_taunt_is_refused_with_its_reason`, `test_a_refused_play_says_why` (regression; server and route).
- `tests/test_hearthstone_play.py`: `test_arcane_intellect_with_nine_cards_draws_two[human|legal|bot]`, `test_the_next_hero_power_after_rift_conflagration_costs_0_on_every_path`, `test_a_card_returned_to_a_full_hand_goes_to_the_graveyard` (also asserts no Deathrattle: a burned Harvest Golem makes no Damaged Golem), `test_a_minion_returned_from_the_graveyard_is_as_printed`, `test_the_first_player_comes_from_the_games_seed`, `test_a_countered_spell_goes_to_the_graveyard_and_does_nothing[human|legal|bot]` (regression); guards `test_with_no_rift_conflagration_the_hero_power_costs_2_on_every_path`, `test_each_seat_goes_first_for_some_seed` (pass at both).
- `tests/test_hearthstone_play_refusals.py`: `test_a_refused_move_says_why_and_changes_nothing[...]` (23 cases, one per reason of the table, each asserting no player field, zone, damage or event log changed), `test_a_prevented_hero_power_is_refused_and_costs_nothing`, `test_an_accepted_play_pays_and_answers_ok` (guards of the new module).

Deleted: `tests/test_hearthstone_cost.py::test_hero_powers_stay_at_their_printed_cost_on_every_path` (it asserted the old printed Hero Power cost; replaced by `tests/test_hearthstone_play.py::test_the_next_hero_power_after_rift_conflagration_costs_0_on_every_path`).

Outcome changed on purpose: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]` (passed → failed; the recording changes, see below; T4's file, not edited).

Edited, ids kept:
- `tests/test_hearthstone_cost.py`: the docstring; `_human_plays` calls `play_card` and aims a spell that needs a target at the enemy hero.
- `tests/test_hs_secret_fix.py`: the five imports of the deleted legal-list `_execute_card_play` call `play_card` (the docstring names the change).
- `tests/test_hs_token_keywords.py`: `_play_as_human` calls `play_card`; `_play_as_bot` calls the bot's own `HearthstoneAIAdapter._execute_card_play` (it called the legal list's deleted copy). Ids `human_path`, `bot_path` kept. Both pass.
- `tests/test_zone_gating.py:118` and `tests/test_mtg_engine_rules.py:413`: the call becomes `play_card`; the `asyncio` import each used only for that call becomes the `play_card` import (otherwise an unused import).
- `tests/test_server_hearthstone_match_create.py::test_hs_end_turn_does_not_clear_next_pending_action_future`: its stand-in engine stores `human_action_result = (True, "Turn ended")` before `first_event.set()`.
- `tests/ai/hearthstone/puzzle_setup.py`: `apply_now` reads the answer and raises `PuzzleError` on a refusal.
- `tests/test_hearthstone_rng.py`: the `_play_case` docstring (the toss no longer reads the global `random`).
- `tests/hearthstone/unhappy/test_hs_unhappy96.py::TestNatPagle::test_nat_pagle_50_percent_draw`: seeds `state._rng` each turn (step 6).
- `tests/hearthstone/unhappy/test_hs_unhappy93.py`: three tests asserted that a return could overfill the hand (the old wrong behaviour) and failed after step 5: `TestSapBounce::test_sap_with_full_hand_goes_to_hand_anyway` and `TestHandSizeLimits::test_bounce_to_10_card_hand_exceeds_limit` now assert the hand stays at 10 and the minion is in the graveyard; `TestVanishBounce::test_vanish_with_full_hand_exceeds_limit` (9 cards, 3 minions) asserts a hand of 10 and two minions burned. Ids kept; docstrings updated.

Flipped tests in files this unit does not own: none besides the recording. `tests/server/test_mode_loop.py::test_the_action_that_ends_the_game_returns_at_once[hearthstone]`, `tests/server/test_game_log.py::test_hearthstone_log_shows_both_seats` and `tests/server/test_action_result.py` pass unedited. No test that calls the bot's `_use_hero_power` (`tests/test_all_hero_powers.py`, `tests/test_hero_power_effects.py`, `tests/test_weapon_mechanics.py`) changed outcome: none gave too little mana.

## The Hearthstone recording

`PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hd/w4/HS-6/hearthstone.head.json`, compared with `tests/fixtures/client_state/hearthstone.json.gz`. Not written, not committed.

- The base recording (`hearthstone.base.json`) equals the fixture. After step 4 (everything but the mode adapter) the recording test still passed: the human's moves, the bot's play path, the refusals and `hero_power_cost` change nothing in this game (no refused move, no targeted spell by the human, no Hero Power discount).
- One cause for every difference: the coin toss now draws from the game's RNG instead of the global `random`. `<scratch>/hd/w4/HS-6/rec_old_toss.py` records the head with only the toss put back as the base had it (a global `random.shuffle`, dealing by that order): that recording equals the fixture (`first_difference` None, 52 snapshots).
- How it shows: the toss picks the same first seat (the bot), so the first 30 of 52 snapshots are identical. The global stream the medium bot's play-choice noise reads (`random.uniform`, `random.random`) is no longer advanced by the toss, so at point 15 (the bot's turn 9) the bot plays Defias Ringleader before Fan of Knives instead of after (no Combo Bandit). From there the game differs: 56 snapshots instead of 52; grouped paths: `game_log[]` entries (text, card ids, icons, turns, amounts, players), `battlefield[]` contents and order, `hand[].id`, `graveyard.<id>[]`, `players.<id>.life`, and the end (`is_game_over`, `winner`, `has_lost`, `kind`). The human still wins on turn 12 (life 17 against -3; fixture 21 against -1).
- No `hero_power_cost` path differs (no Rift Conflagration in the recorded decks).

## Choices made

- The person's turn sends every move but End Turn through `apply_hearthstone_action`, so there is one dispatcher, not two; the brief's per-action answers hold.
- The hand-limit rewrite names no zone it came from, so no Deathrattle fires (the brief's call). The cost of that, measured (`probe_aura_burn.py`): a cost-aura minion burned this way keeps its modifier, because `cost_aura`'s remover also keys on a ZONE_CHANGE from the battlefield. `BOUNCE` of Mana Wraith into a 5-card hand: enemy modifiers 1 → 0; into a 10-card hand: 1 → 1 (burned). RETURN_TO_HAND keeps it in both cases, at the base too (its handler moves the card with no ZONE_CHANGE through the pipeline). See "Breaks".
- The bot chooses its spell's targets before it pays (as the legal list and a person do), not after SPELL_CAST as its old copy did; its lethal check therefore sees the mana before the payment. No game in proof 6 shows a refusal from it.
- The bot's play loops no longer call the state-based check after each play (`play_card` runs it).
- `_can_attack` keeps its signature and reads `_attacker_refusal`, so the attack rules are written once.
- No `cant_attack` refusal was added: Ancient Watcher's attack is listed and answers ok while its ATTACK_DECLARED is prevented, as at the base; a refusal would change the legal list (see "Breaks").

## For HS-7, HS-8, HS-9

- HS-7: `play_card` checks of a target only that it exists and is a minion or a hero on the battlefield, and that a `requires_target` card has one; per-card target specs (minions only, undamaged, not Stealthed enemies, friendly only) are left to target specs. The server passes `targets`: every id of `request.targets`, flattened, for every action type, and `target_id` (the first). `play_card(game, player_id, card_id, targets=())` takes no `position` or `choice` yet. Secrets: no duplicate or five-Secret refusal yet (the TODOs moved with the code: they were in the deleted copies).
- HS-8: the server answers each Hearthstone move with the engine's reason (`ActionResultResponse.message`), and sends `hero_power_cost` from `effective_cost`, 0 after Rift Conflagration. The board still reads `hero_power_cost || 2` and sends no spell target, so a targeted spell from the board is refused with "Choose a target".
- HS-9: synchronous calls a port can make: `hearthstone_play.play_card`, `use_hero_power`, `attack`, the refusal checks (`play_refusal`, `hero_power_refusal`, `HearthstoneCombatManager.attack_refusal`), `HearthstoneTurnManager.check_state_based_actions`, and `legal_hearthstone_actions`. Still async: ending a turn and starting the next (`end_turn`, `run_turn` and the draw phase), `Game.attune_card`, and so `apply_hearthstone_action` for `HS_END_TURN` and `HS_ATTUNE_CARD`.

## What the brief asked that I did not do

- Proof 3's full `ci_quick.sh` run was not run on this Mac: it escalates to the full suite, which the run sends to the Linux suite box (proof 10 is the verdict). Its plan output is shown.
- The suite run was made at the code head `11198faa7`; the commit after it adds only this report (a file under `docs/`).

## Breaks met that belong to another unit

- HS-7 (cards). Freezing Trap's "costs (2) more" is undone by the reset on the return (`hunter.py:400-406`): back in the hand at `{4}`, at the base and the head.
- HS-7. A Secret can be played twice and past five; the refusal belongs in `hearthstone_play.play_refusal` with the per-card rules.
- HS-9 (wave 6). The turn steps a port needs synchronously (end of turn, start of turn) are still `async` in `hearthstone_turn.py`.
- HS-7. Execute and the other `create_choice_and_resolve` cards still do nothing for a person.
- HS-8. The board's `hero_power_cost || 2` shows 2 for a free Hero Power and may block the click; the board sends no spell target.
- HS-7 (or the shared track that owns `interceptor_helpers.py`). A minion burned by the full-hand rule keeps its leave-the-battlefield watchers unfired: a cost aura (Mana Wraith, Void Anchor, Pint-Sized Summoner) keeps its modifier after a BOUNCE into a full hand. `make_death_trigger` treats any ZONE_CHANGE from the battlefield to a graveyard as a death, so the rewrite cannot name the battlefield without firing Deathrattles. A death trigger that skips `hand_full` would let the rewrite name its zone. RETURN_TO_HAND never runs leave watchers at the base or the head (`pipeline/handlers/zone.py`'s `_handle_return_to_hand` calls the zone handler directly).
- HS-7. A resurrected minion keeps its buffs: Heiter, Priest of the Goddess (Frieren's deck, frierenrift) returns a minion graveyard → battlefield by RETURN_FROM_GRAVEYARD, and the battlefield entry resets damage but not `pt_modifiers` or characteristics (`probe_resurrect.py`: a Yeti +3 dies and comes back at power 7, `pt_modifiers [(3, 'permanent')]`). Riftborn Phoenix makes a new token, so it is not affected. Left as it is, as the brief says.
- HS-7. Ancient Watcher (and any `make_cant_attack` minion) is offered an attack, and the attack answers ok and uses the attack while its ATTACK_DECLARED is prevented; a `cant_attack` refusal in `attack_refusal` would give the reason "It cannot attack" and take it off the legal list.
- T4 (recordings). `test_client_state_matches_recording[hearthstone]` needs a re-record on the merged head (the toss's RNG stream).

## suite_diff

Run at the code head `11198faa715357bf034d7f6146a29f9a5507d3d8` on the Linux suite box with the run's `remote_suite.sh` (`SUITE_TOOLS=<scratch>/hd/base4`), against the wave's base files from the same box. pytest's last line: after `255 failed, 15651 passed, 216 skipped, 162 xfailed`; base `253 failed, 15612 passed, 216 skipped, 162 xfailed`.

`python3 <scratch>/hd/base4/suite_diff.py base.xml after.xml --deleted tests/test_hearthstone_cost.py::test_hero_powers_stay_at_their_printed_cost_on_every_path --direct base_direct.txt after_direct.txt` (full output `<scratch>/hd/w4/HS-6/suite_diff.out`): `16243 base ids, 16284 after, 45 differences`. The direct-run files are equal (`diff base_direct.txt after_direct.txt` prints nothing). The `--deleted` flag names deleted files, so the one deleted id is still printed as MISSING. The 45:

- 42 NEW, all passed: the ids of `tests/test_hearthstone_human_path.py`, `tests/test_hearthstone_play.py` and `tests/test_hearthstone_play_refusals.py`.
- MISSING `tests.test_hearthstone_cost::test_hero_powers_stay_at_their_printed_cost_on_every_path`: deleted on purpose.
- CHANGED `tests.server.test_client_state_snapshots::test_client_state_matches_recording[hearthstone]`, passed → failure: on purpose (the toss's RNG stream, above). On this Mac too: base 14 passed, head 1 failed and 13 passed.
- CHANGED `tests.test_ygo_ignition::test_bk_modified_mirror_fires_ignitions`, passed → failure: flaky, does not count. It plays five unseeded Yu-Gi-Oh games (no `rng_seed`, no `random.seed`) and needs at least 5 ignitions; the box's run counted 4. Rerun on this Mac: base (`hd-bots` at 360f486bf) 20 runs, 20 passed; head 14 runs, 13 passed and 1 failed (the second run). It changes between runs of one commit. No code this unit changed runs in a Yu-Gi-Oh game.
