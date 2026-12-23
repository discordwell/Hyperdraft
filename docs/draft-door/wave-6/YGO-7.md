# YGO-7: Yu-Gi-Oh!'s rules path: one legal list that is exactly what the engine takes, a synchronous `apply`, the game's RNG on the state, and the fork

Wave 6, a **late unit** (PLAN §4.2, §4.5): cut from the wave's branch `hd-w6-all` once CORE-4 has merged there, not from `hd-bots`. It reads CORE-4's fork (`src/ai/core/fork.py`) and its time bounds (`tests/time_bounds.py`: `fork_cost`, `assert_fork_is_cheap`, `FORK_LIMIT_MS`) as they are at the cut, with no waiver of its own; the report names the cut's commit. Depends on YGO-5 (wave 5, merged: the engine's refusals and the target declarations). YGO-6 (the client and the server mode) and YGO-14 (the cards) are early units: every early unit of the wave has merged at your cut (the checker, 2026-12-15), and the three file lists are disjoint. So the two contracts with YGO-14 are on your cut, and you check them there as well as on stubs: YGO-14's activation rule (`card_def.ygo_activation`), which this unit's engine and list read by name, and YGO-14's shorter `what` words, which this unit's reason template wraps. Later units that build on it: YGO-8 (wave 7, the response window; the server checks every action against this list), YGO-10 (wave 9, the port and the planner, budgeted on this unit's measured costs). Plan: `docs/draft-door/PLAN.md` §4.7 row YGO-7, §4.9 items 34 and 36, §4.10 item 30, §4.14 items 4 and 16, §5 (the id row; the fork-cost row). Brief written 2026-12-15; every line number below was read at `910384974` (`hd-bots`). At your cut your own two engine files are as they were there, but YGO-6 has changed `src/server/modes/ygo.py` and `src/engine/yugioh_helpers.py` and YGO-14 the three card files; read those at your cut, with their reports.

## Goal

The owner asked for a good non-LLM bot per game and for the breaks a player meets to be fixed (PLAN, Goal). A search bot plays on a game's forward model: one list of legal moves, one synchronous `apply`, a fork that plays on without touching the live game (PLAN §1.3). Yu-Gi-Oh! has none of the three. Its legal list is a text heuristic that offers moves the engine refuses and leaves out moves the engine takes; its turn runs inside a coroutine, so a game can only move forward by awaiting handlers; its shuffle and coin flip use the global `random`. This unit makes the list exactly what the engine takes, puts the turn's progress on the `Game` behind a synchronous `apply`, moves the RNG onto the state, and proves the fork.

What a caller sees when it is done:

- **`legal_actions(game, seat)` lists exactly what `_execute_action` takes**, with the targets the cards' declarations name. Today it offers moves the engine refuses: Lava Golem's summon with its owner's tributes; an untargeted Magic Cylinder (`yugioh_legal_actions.py:381-382`); Sakuretsu Armor, Bottomless Trap Hole and Dimensional Prison at any visible opposing monster (`:372-380`); Premature Burial "equipped" to your own monster (its Equip branch, `:206-214`, comes before its revive); a face-up Continuous Trap's activation (`:363-383` does not check the card is set); Inari Ascendant Foxguard's activation (Beyond Kamigawa, 1 of 195 offers in YGO-5's census); "Enter Battle Phase" (`:458-459`), an action type the engine does not know. And it leaves out moves the engine takes: a set Spell's activation, a monster effect the engine accepts but the text markers miss (`:285-324`), the untargeted Mirror Force and Solemn Judgment.
- **An activation whose cost cannot be paid is refused with the card's reason and not listed**, read from the card's activation rule (YGO-14 declares it for Armed Dragon LV5 and LV7, Tribe-Infecting Virus and Enemy Controller). Today Armed Dragon with no monster in the hand is accepted, resolves, does nothing, and spends its once-per-turn mark.
- **A refusal reads as a person says it.** Today Monster Reborn's reads 16 words: "Choose a target for Monster Reborn: a monster in either Graveyard, with room on your field." (`_target_refusal`, `yugioh_turn.py:827-845`).
- **One synchronous `apply`.** `start`, `decision`, `legal_actions`, `apply` and `state_facts` drive a whole game, one decision at a time, with the phase moves in it; `run_turn` drives the same steps for the server and the legacy bot. A fork taken between two decisions is a whole game and plays on.
- **One seed, one game.** The deal and the coin flip draw from `_get_rng(state)` (`turn_state.py:126-140`), not the global `random` (`yugioh_turn.py:140`, `:147`); ties are broken by a card's place, never by an id (`_tribute_ids`, `yugioh_legal_actions.py:150-159`, and the `(name, id)` sorts at `:198-200`, `:222`, `:235`, `:259`, `:269`, `:373`, `:391-394`, `:472`, `:480-481`).
- **The fork is proved and its cost measured**, at turns 4, 8 and 12, beside the cost of an `apply` and of a legal list, since YGO-10's bot is budgeted on them.

What a player sees: no move on the board changes (the board is YGO-6's), and a person's refusals read shorter. The deal of a seeded match changes, since it now comes from the state's RNG.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md` (the Yu-Gi-Oh! section).
- PLAN: §1.3 whole (the port, the fork and its tests, `facts`); §1.4 (why the cost of a fork and of a step sets the budget); §2.1 (the proof rule); §3.6 (ask 1's default: one Yu-Gi-Oh! response link, YGO-8); §4.2 ("Late units", "Time bounds and slow tests", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "Proof greps"); §4.3 (the rows for `src/ai/core/*` and `tests/time_bounds.py` (CORE-4's), `snapshot_recorder.py` (HS-8's)); §4.5 (the late units, the two contracts); §4.7 rows YGO-5 to YGO-10 and YGO-14; §4.13 (the FIN-7/DEP-8 row on `assert_fork_is_cheap`); §5 (the id row and the fork-cost row).
- `docs/draft-door/games/yugioh.md` §3 (the bot today) and §7 U7 (line 507). Its line numbers are from `c86569bdf`.
- `docs/draft-door/wave-2/PUZ-schema.md`: the normalized action (lines 121-123), `guarded` (line 63), check 7 (line 194).
- Reports and briefs:
  - `wave-5/reports/YGO-5.md` whole: "As built" (the answer contract, `last_refusal`, `YgoTarget`, the activation checks in order, the discard choice, Lava Golem's procedure), proof 6 (the census and the 20-ask valve), "Breaks for other units" (the YGO-7 line).
  - `wave-5/DEP-8.md` ("The shape", step 3 and step 4) and `wave-5/FIN-7.md` (steps 2, 3 and 6) with their reports: the two forward models built last wave on the same pattern. `src/engine/depths_actions.py` and `src/engine/finance_actions.py` are how they were built; `tests/ai/depths/test_fork.py`, `tests/ai/finance/test_fork.py` and `tests/ai/finance/test_replay.py` are the tests to copy.
  - CORE-4's report (`wave-6/reports/CORE-4.md`, merged at your cut): how the fork shares card code now, and `tests/time_bounds.py` as it stands.
  - `wave-6/YGO-14.md`, "The activation rule"; `wave-6/YGO-6.md`, step 2 (what the server reads by name).
  - `wave-5/LANDING.md`, "Time bounds" (how a bound is read on another machine).
- The code (at `910384974`; check each at your cut):
  - `src/engine/yugioh_legal_actions.py` whole (610 lines).
  - `src/engine/yugioh_turn.py` whole (1,235 lines): `setup_game` (`:122-163`), `run_turn` (`:187-287`), `_emit` (`:289-299`), `_enter_phase` (`:310-317`), `_run_main_phase` (`:319-351`), `_answer` and `_refuse` (`:353-364`), `_run_battle_phase` (`:366-445`), `_ask_discards` (`:447-480`), `_run_end_phase` (`:482-506`), `_execute_action` (`:508-551`), the `_do_*` methods (`:595-1067`), `_target_refusal` (`:827-845`), `_should_enter_battle_phase` (`:1206-1212`), `_advance_turn` (`:1221-1228`), `_check_game_over` (`:1230-1235`).
  - `src/engine/yugioh_combat.py`: `can_attack`, `declaration_refusal`, `resolve_attack` (read only).
  - `src/engine/turn_state.py:126-140` (`_get_rng`).
  - `src/server/modes/ygo.py` (read only, YGO-6's): how the server wires `human_action_handler`, `human_choice_handler` and the bot's `SeatAdapters` (`:41-98`), and reads `human_action_result` through `modes/base.py`'s `submit_human_action`.
  - `src/ai/yugioh_adapter.py` (read only): `get_main_phase_action`, `get_battle_action`, `should_enter_battle` (`:687`), the 20-ask valve (`:36-48`).
  - The callers of `legal_yugioh_actions` (`git grep -n legal_yugioh_actions`): `scripts/play/yugioh_codex_match.py:23-26`, `:255`, `:306-308`, `:334`, `:370`; `tests/ai/yugioh/puzzle_setup.py:49`, `:415`, `:421-447`, `:546`; `tests/server/snapshot_recorder.py:369-392`; `tests/test_ygo_ignition.py:27`, `:99`, `:152-161`, `:205`; `tests/test_yugioh_battle.py:22`, `:428-430`; `tests/test_yugioh_codex_playtest.py:8-10`, `:80-85`.
  - `tests/ai/yugioh/puzzles.yaml`: the four positions from the play note's lines 258, 261, 263 and 265 (`yugioh-traps-at-a-face-down-monster`, `:46-71`; `yugioh-solemn-judgment-with-nothing-to-negate`, `:73-98`; `yugioh-sakuretsu-armor-on-own-turn`, `:100-125`, already `guarded` by YGO-5; `yugioh-magic-cylinder-on-own-turn`, `:127-153`); `tests/ai/yugioh/puzzle_setup.py:23-31` (the docstring) and `:421-460` (`_accepted_on_fork`, `_listed`, `legal_now`: the loader adds untargeted trap activations the list leaves out); `tests/ai/yugioh/test_puzzles.py:299`, `:307`, `:319-324`, `:358` (the `enter_battle` kind and the Mirror Force case).

## Files you own

- `src/engine/yugioh_legal_actions.py`.
- `src/engine/yugioh_turn.py`.
- New `tests/test_yugioh_legal_actions.py` (and other `tests/test_yugioh_legal*.py`).
- `tests/ai/yugioh/`: the new `test_fork.py`, `test_replay.py` and any shared helper there (a seeded deal, say), and `puzzles.yaml`, `puzzle_setup.py`, `test_puzzles.py` (§4.2, "Puzzle files move with the change").
- Your report: `docs/draft-door/wave-6/reports/YGO-7.md`.

## Scope against the plan's row

1. **The activation rule is read here, declared elsewhere** (step 2). YGO-14 declares `card_def.ygo_activation` in the card files, which this unit does not hold; this unit reads it by name in the engine and the list, and tests the reading on a stub card definition. The rule is written the same in the three briefs (below).
2. **The reason template is this unit's; the words it wraps are YGO-14's.** The row asks that a refusal read as a person says it, "shortened where it is written". The template is here; each card's `what` sits in the card files, which YGO-14 trims to at most 8 words. This unit's template adds at most 2 words, so a reason is at most 10; count them on YGO-14's real `what`s at your cut.
3. **The untargeted traps, by one rule: the list holds what the engine takes** (step 3). The row lets the rule list or refuse. The engine takes Mirror Force and Solemn Judgment with no target in a Main Phase, so the list now lists them, and the puzzle loader's addition goes (`puzzle_setup.py:421-447`); their two positions keep their `avoid`s, which stay real blunders. When a trap may be activated is YGO-8's response window and YGO-9's card text (a trap that answers an attack has no legal moment on its own turn), not a rule of the list's. Magic Cylinder's untargeted activation is refused since YGO-5 and is no longer listed, so its position gets `guarded:`; Sakuretsu Armor's already has it.
4. **No registry.** The ladder's registry and the port are YGO-10's (`src/ai/yugioh/*`, wave 9). The fork and replay tests build their games with a seeded deal helper in `tests/ai/yugioh/` and play them with random-legal choices over this unit's list, as `tests/ai/finance/test_replay.py` does.

## Do not touch

- `src/server/modes/ygo.py`, `src/engine/yugioh_helpers.py` and `tests/test_yugioh_server*.py` (YGO-6); `src/cards/yugioh/**` (YGO-14; `beyond/**`, ask 5); `src/ai/yugioh_adapter.py` (YGO-11 deletes it); `scripts/**` (the Codex referee keeps working on the packet shape, step 3.4).
- `src/ai/core/*`, `tests/time_bounds.py`, `tests/test_time_bounds.py` (CORE-4's, merged at your cut): read and import them. If a Yu-Gi-Oh! fork fails a bound, report the measurement; never add a waiver.
- `tests/server/**` (HS-8 holds the recorder), `tests/fixtures/**`: never commit a recording.
- `src/engine/types.py`, `src/engine/game.py`, `src/engine/pipeline/**`.
- Every other test file: a test this unit's deliberate change flips is named in the report with its new expectation (§4.2), not edited. Known: `tests/test_yugioh_server_path.py:396`, `:460`, `:470` and the parametrized reason cases assert today's target template.

## The activation rule (the contract with YGO-6 and YGO-14)

Written the same in the three briefs. This unit never imports the class; it reads the attribute by name.

```python
# declared by YGO-14 in src/cards/yugioh/ygo_starter.py
@dataclass(frozen=True)
class YgoActivation:
    """How a card's activation takes its picks when a list of YgoTargets cannot say it: a cost
    paid with a card its controller chooses (Armed Dragon, Tribe-Infecting Virus), or a choice
    of modes (Enemy Controller). Set as ``card_def.ygo_activation``; read by name by the engine
    (yugioh_turn.py, yugioh_legal_actions.py) and the server (modes/ygo.py). A card that has one
    declares no YgoTarget in ``target_requirements``.

    The picks travel in the activation's ``targets``, cost picks first, then the effect's own
    targets. Both functions are pure and module-level, so a fork or a pickle keeps them."""
    options: Callable[[GameState, str, GameObject], list[list[str]]]
    # Every `targets` list the activation takes now, for the player choosing and the card, in a
    # stable order (by card name, then zone and slot; never by id); [] when none is legal now.
    refusal: Callable[[GameState, str, GameObject, list[str]], Optional[str]]
    # Why this activation with these `targets` cannot be made now, in at most 10 words a person
    # reads ("Armed Dragon LV5 needs a monster in your hand."); None when it can. An empty
    # `targets` is taken when `options` is not empty: the card then pays with `options(...)[0]`
    # (the legacy bot sends no picks; a person's client always sends one).
```

This unit's part: `_do_activate_spell`, `_do_activate_trap` and `_do_activate_monster_effect` call `refusal` after their own zone and turn checks, and before anything moves, turns face-up, resolves, or sets the once-per-turn mark (`yugioh_turn.py:1064-1065`), and refuse with the reason it returns; for such a card `_target_refusal` is not called. The list lists one activation per entry of `options`, and none when `options` is empty.

## The shape

Names are suggestions; the behavior is the brief. Write the data shape before the logic (step 4).

```python
# src/engine/yugioh_legal_actions.py: the one rules path of a Yu-Gi-Oh! game (PLAN §1.3). Imports only src.engine.

Kind = Literal["main", "battle", "discard"]     # YGO-8 adds "respond"

@dataclass(frozen=True)
class YgoDecision:
    seat: str            # the player id that owes it
    kind: Kind           # main: Main Phase 1 or 2; battle: the Battle Step; discard: over the hand limit at the End Phase
    phase: str           # the YGOPhase value

def start(game) -> list[Event]                       # a dealt game (setup_game done) to its first decision
def decision(game) -> Optional[YgoDecision]           # None once the game is over; pure
def legal_actions(game, seat) -> list[YgoAction]      # [] when the seat owes nothing; pure
def apply(game, action) -> tuple[bool, str, list[Event]]
                                                      # refuse and change nothing, or act and run every automatic
                                                      # step to the next decision; never starts an event loop
def state_facts(game) -> dict                         # JSON values state_digest cannot read
def legal_yugioh_actions(game, player_id) -> list[dict]   # kept: today's packet shape, built from legal_actions
```

- **`YgoAction`** is frozen, hashable and JSON-able, with a stable `id` built from its fields (never from a list position or an object's id order) and a `label` of at most 6 words. It carries what `_execute_action` takes today: the kind (`normal_summon`, `set_monster`, `flip_summon`, `change_position`, `activate_spell`, `activate_trap`, `set_spell_trap`, `activate_monster_effect`, `declare_attack`, `end_phase`, `end_turn`, `discard`), the card, `tribute_ids`, `targets`, the attacker and its target. Every choice is a field of the action, never a later prompt (§1.3).
- **The packet shape stays.** `legal_yugioh_actions` returns today's dicts (`id`, `type`, `payload`, `label`, `tags`, `:180-193`) built from `legal_actions`, with today's `type` names (`YGO_NORMAL_SUMMON`, `YGO_SET_MONSTER`, `YGO_FLIP_SUMMON`, `YGO_CHANGE_POSITION`, `YGO_ACTIVATE_SPELL`, `YGO_ACTIVATE_TRAP`, `YGO_ACTIVATE_MONSTER_EFFECT`, `YGO_SET_SPELL_TRAP`, `YGO_DECLARE_ATTACK`, `YGO_END_PHASE`, `YGO_END_TURN`) and payload keys (`action_type`, `card_id`, `tribute_ids`, `targets`, `attacker_id`, `target_id`): the Codex referee, the puzzle loader, the recorder and two test files read them. `YGO_ENTER_BATTLE` goes, since the engine has no such move; Main Phase 1's `end_phase` is labelled "To the Battle Phase" (or "To Main Phase 2" on the first turn). `visible_yugioh_packet` and `validate_yugioh_action` keep working.
- **Where progress lives.** Between two decisions every fact the game needs is on the `Game`: the phase (`ygo_turn_state.phase`), whether the turn's Battle Phase was entered, the end-of-turn flag (today `self._end_turn_requested`, `:200`), and the discard still owed. No coroutine holds progress, so a fork between decisions is a whole game.
- **The turn boundary.** `apply` called by a test or a bot runs on through the End Phase into the next turn's first decision (its Draw, Standby and Main Phase 1 entry), so `decision(game)` is None only when the game is over. `run_turn` keeps today's boundary: it returns after `TURN_END` and `_advance_turn`, before the next `TURN_START`, so the server's per-turn frame and broadcast show what they show today. One internal step function with a stop-at-turn-end flag, or a `begin_turn` that both call, does it.
- **The phases.** In Main Phase 1, `end_phase` moves to the Battle Phase (on the game's first turn, to Main Phase 2, as `run_turn` skips the Battle Phase today, `:255-262`); in the Battle Phase, to Main Phase 2; in Main Phase 2, to the End Phase. `end_turn` moves to the End Phase from any of them. Each phase's events (`PHASE_CHANGE`, with the Battle Phase's `battle_start` and `battle_end`) are emitted as today, in today's order.
- **The discard.** One `discard` action at a time while the active seat is over the hand limit at the End Phase, each a card in the hand. `run_turn` answers it for a bot seat with today's newest-first rule (`_run_end_phase(pid)`), and for a person through the one `discard` PendingChoice and `human_choice_handler` (`_ask_discards`, `:447-480`), the picks then applied one by one.
- **The legacy answer** (used by `run_turn` for a bot seat):

  | Decision | Today's call | Applied as |
  |---|---|---|
  | main | `get_main_phase_action(pid, state, yts)` | its dict as an action; `end_phase` and `end_turn` as they are. After Main Phase 1's `end_phase`, `should_enter_battle(pid, state)` returning False skips the Battle Phase with no Battle Phase events, as today (`:256-259`): an internal step, not a listed action |
  | battle | `get_battle_action(pid, state, yts)` | its dict; a declaration the engine refuses ends the bot's Battle Phase (`:437-440`) |
  | discard | none | newest first, as `_run_end_phase(pid)` does |

  A legacy move the engine refuses in a Main Phase is today's no-op: the main loop asks again, to the adapter's own 20-ask valve (`yugioh_adapter.py:36-48`). Keep it, so a legacy game's events stay as today's (step 4's proof).
- **A person's path** stays as the server reads it: `run_turn` awaits `human_action_handler` for the seat that owes a `main` or `battle` decision and stores `human_action_result` (`:339-349`, `:393-416`), so `modes/base.py`'s answer contract and YGO-5's tests hold.

## Change

Do the steps in this order and commit each green step on its own. If the unit runs long, stop at a step boundary and report the steps left; the next owner of these files takes them.

### Step 0. Reproduce at your cut

Keep each output in your scratch folder (`<scratch>/hd/w6/YGO-7/`, with `notes.md`).

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py tests/ai/yugioh tests/server` and record its last line.
2. The list against the engine. Over 200 positions from seeded games (every ordered pairing of the eight `YGO_DECKS`, games seeded as YGO-5's census seeds them, both seats `YugiohAIAdapter("hard")` behind `SeatAdapters`, a position at each bot decision of each game until 200), apply every listed action to a fork with `turn_manager._execute_action` (a battle declaration through the combat manager) and count the refused ones by action type and card; and for each position try a bounded universe of actions (every card the seat holds or controls, each action kind, targets from none, each single object on the field or in a graveyard, and each pair where a card declares a count of 2 or a summon takes 2 tributes) and count the ones the engine takes that the list leaves out, by kind and card. Paste both tables. The writer's expectation, from YGO-5's report: refused offers of Lava Golem, an untargeted Magic Cylinder, Sakuretsu Armor, Bottomless Trap Hole and Dimensional Prison at an illegal monster, Premature Burial "equipped", a face-up Continuous Trap, `YGO_ENTER_BATTLE`; left out: set Spells, untargeted Mirror Force and Solemn Judgment, some monster effects.
3. Order. Two processes with `PYTHONHASHSEED` 1 and 2, the same seeded position: print the listed actions' labels in order and the tributes chosen for a Level 7 with three equal-ATK monsters (two monsters of one name, say). Differences mean an order by id.
4. The global `random`: a seeded match (`state.rng_seed` set, the global `random` seeded differently in two runs) deals two different hands today (`setup_game`, `:140`, `:147`).
5. Record the Yu-Gi-Oh! client state: `python3 -m tests.server.snapshot_recorder yugioh --out <scratch>/hd/w6/YGO-7/yugioh.base.json`; it must equal the committed fixture at your cut.

### Step 1. The game's RNG on the state

`setup_game`'s shuffle and coin flip draw from `_get_rng(self.state)`; `import random` goes from `yugioh_turn.py` if nothing else uses it. Regression test (fails at the cut): with `state.rng_seed` set, two runs whose global `random` differs deal the same hands and the same first player. This changes every seeded match's deal: name the recording's difference (step 0.5). Commit.

### Step 2. The engine's checks: the activation rule, the reason template, stable tributes

1. The activation rule's reading (the contract above), in the three `_do_activate_*` methods.
2. The template: a missing target reads "Pick {what}." and an illegal one "{card} can't target that." (or words of yours, at most 2 words besides `what`, and the card's name only where `what` would not say whose turn it is). Lava Golem's procedure refusal (`:659`) and the reasons YGO-5 wrote stay within 10 words; a test counts every reason string this file can return (with a stub `what` of 8 words for the templates).
3. Ties by place: wherever a choice is ordered (the list's tributes and targets, below), break ties by zone and slot or position in the zone, never by `GameObject.id`.
4. Regression tests (each fails at the cut): a stub monster whose card definition carries a stub activation rule whose `options` is empty is refused with the rule's reason, nothing moves, and its once-per-turn mark stays unset; with an illegal pick, refused; with a legal pick, taken and the pick reaches the event's `targets`; a stub Spell with the rule is refused before it leaves the hand; Monster Reborn with no target reads the new template. Name in the report the tests in files you do not own whose expected text changes (the scope list), with the new text. Commit.

### Step 3. The one rule: the list holds exactly what the engine takes

1. `legal_actions(game, seat)` builds every action from the engine's own checks and the cards' declarations, never from rules text:
   - Summons and Sets: a monster in the hand that `_summon_refusal` would take, with every legal set of tributes (`_tribute_refusal`'s rule, each set once, in place order); Lava Golem with every pair its declaration takes (its procedure); none once the Normal Summon is used.
   - Flip Summons and position changes: as `_do_flip_summon` and `_do_change_position` would take them.
   - A Spell from the hand or set on the field, a Trap set on the field: each activation `_do_activate_spell` or `_do_activate_trap` would take, with one action per legal target list (`ygo_targets`: every candidate, a count of 2 as every pair), or per entry of the activation rule's `options`; a card with neither, one action with no targets.
   - A monster's effect: one action per face-up monster whose effect `_do_activate_monster_effect` would take (its interceptor test, `:1057-1061`, not the text markers of `_monster_has_ignition_effect`, which goes), times its `options` when it has an activation rule.
   - Sets of Spells and Traps; in the Battle Phase, each (attacker, target) and direct attack the combat manager's `declaration_refusal` returns None for; the phase moves; `discard` at the End Phase.
   Whether to check by calling the engine's refusal functions or by applying to a fork is yours; a fork per candidate is slow (step 5 measures the list), so prefer the checks, and keep one source for each rule: the `_do_*` methods and the list call the same check functions.
2. `legal_yugioh_actions` returns the packet dicts built from it (the shape above); its `tags` stay as the Codex referee reads them.
3. `_tribute_ids`, `_monster_has_ignition_effect`, the text-match branches of `_spell_actions` and `_trap_actions`, and every helper they alone call go, each after proof 5's grep.
4. The puzzle loader (`puzzle_setup.py`): `_listed`'s addition and `_accepted_on_fork` go, with the docstring's paragraph (`:23-31`); the normalized `enter_battle` kind is the normalization of Main Phase 1's `end_phase` (not on the first turn), so every position's answer stays as written. The four positions: `yugioh-traps-at-a-face-down-monster` keeps Mirror Force's `avoid` (now listed) and loses the comment about YGO-7; `yugioh-solemn-judgment-with-nothing-to-negate` keeps its `avoid`; `yugioh-sakuretsu-armor-on-own-turn` is already `guarded`; `yugioh-magic-cylinder-on-own-turn` gets `guarded:` naming your test that the engine refuses that board's untargeted Magic Cylinder (step 3.5). Check each at your cut before editing: if the list's new answer differs from what this item says, the position follows the engine and the report says how. No other position's answer may change; if one does, stop and report.
5. Tests in `tests/test_yugioh_legal_actions.py`:
   - **The property test**: over 200 positions from seeded games (step 0.2's), every listed action applied to a fork is taken (returns events), and every action of step 0.2's bounded universe that the engine takes on a fork is listed. It fails at the cut (step 0.2's tables). If it runs over five minutes on the suite box it carries the `slow` marker (§4.2); keep a 20-position version unmarked.
   - Regression tests (each fails at the cut): Lava Golem is listed only with two of the opponent's monsters; a set Spell's activation is listed; Premature Burial is listed as a revive of each monster in its owner's Graveyard and never as an Equip; a face-up Continuous Trap's activation is not listed; Magic Cylinder is not listed with no target, and on `yugioh-magic-cylinder-on-own-turn`'s board the engine refuses it (the guard the position names); no listed action has the type `YGO_ENTER_BATTLE`; a stub monster whose activation rule's `options` is empty is not listed; and on YGO-14's real cards at your cut, an unpayable Tribe-Infecting Virus (no monster in the hand to discard) is refused with its reason and not listed, and an unpayable Armed Dragon LV5 likewise (§4.5's contract, checked here since YGO-14 merged first).
   - **Order**: in two processes with `PYTHONHASHSEED` 1 and 2 and ids from `uuid4` as shipped, one seeded position lists the same labels in the same order and picks the same tributes, read through `src.ai.core.fork.renumber` (fails at the cut, step 0.3).
6. Run `tests/ai/yugioh/test_puzzles.py`; every position passes, with the counts before and after named. Commit.

### Step 4. The model: `decision`, `start`, `apply`, `state_facts`; `run_turn` drives it

1. Move the turn's progress onto the `Game` and write `decision`, `start`, `apply` and `state_facts` as "The shape" says. `apply` refuses an action that is not in `legal_actions` (by `id`, or by its fields) with the engine's reason when it has one, and changes nothing; it never awaits.
2. `state_facts(game)`: the Yu-Gi-Oh! state `state_digest` cannot read from objects and zones: each player's LP, the turn's Normal Summon flag, the phase, the Battle Phase flag, the end-of-turn flag, each object's position lock (`position_changes`), its attacks declared, its `turns_set`, `ignition_used_turn`, `equipped_to` and `ygo_position`, with ids renumbered by `state_digest`'s rule (§1.3). Two states that differ only in one of these have different digests (a test).
3. `run_turn` drives the steps (the legacy answer table, a person's path) and keeps its boundary.
4. Tests: a seeded random-legal game through `start` and `apply` only reaches its end (a deck-out or LP 0) with no error, over 20 seeds; `decision` is None only at the end; a person-shaped seat (a test `human_action_handler`) gets each refused move's reason through `human_action_result` as before (YGO-5's `tests/test_yugioh_server_path.py` passes unchanged, but for the template's expected text, scope).
5. **Legacy games are unchanged.** Over 64 seeded legacy-against-legacy games (step 0.2's seeds), the renumbered event log of each game at your head after step 4 equals the one after step 3 (the model changes no game). Paste the count. Commit.

### Step 5. The fork, a live session, one digest per seed, and the costs

In `tests/ai/yugioh/test_fork.py`, modelled on `tests/ai/finance/test_fork.py` (read through CORE-4's `tests/time_bounds.py` as it is at your cut), and `tests/ai/yugioh/test_replay.py`, modelled on `tests/ai/finance/test_replay.py`:

1. On a seeded random-legal game through `apply`: after 8 turns, `closure_census(fork(game), game)` finds no cell of the copy pointing into the original; stepping a fork 2 turns through `apply` leaves the original's `state_digest(game, state_facts(game))` unchanged; a fork taken at a `battle` decision and at a `discard` decision plays on through `apply` and leaves the original unchanged.
2. **A fork of a live game plays on without touching it.** Start a server session (`tests/server/test_mode_loop.py`'s `new_match("yugioh")`), run its loop until the person is asked, and fork `session.game`: the fork holds no `GameSession`, future or event, and its handlers are `None`; `decision(fork)` is the person's `main`; play the fork to its end through `apply`; the live game's digest is unchanged and its pending future is not done; close the session in the test.
3. **The same seed gives the same digest twice**: in one process; and a seeded random-legal game and a seeded legacy game, each in two interpreters with `PYTHONHASHSEED` 1 and 2 and ids from `uuid4` as shipped, give one renumbered event-log digest (`test_replay.py`).
4. **The costs, recorded** (§5; YGO-10 budgets its planner on them): the fork's round trip, a deep copy beside it and the fork's CPU time on the reference machine at turns 4, 8 and 12 with `fork_cost`; `assert_fork_is_cheap` at turn 8 (no slower than a deep copy, and at most 15 ms of CPU on the reference machine, §4.2), with no waiver; `apply` per action and `legal_actions` per decision at p50 and p95 over 20 random-legal games, through `tests/time_bounds.py`'s `Meter` (CPU converted to the reference machine) and in wall time beside it; one whole random-legal game's decisions, turns and time. Report the machine's load average. If the fork fails a bound, report the measurement, the fork's size and what it pickles (CORE-4's census); do not mark the test.
5. A test fails at the cut only where the cut has no model (the first, second and fourth items cannot run there; say so instead of a base column). Commit.

## Open items the planner gave this unit

| Item | Found by | Step |
|---|---|---|
| Authoritative `legal_actions`, synchronous `apply` with phase moves, RNG on the state, fork test (row; `yugioh.md` U7) | the notes | 1, 3, 4, 5 |
| The untargeted Mirror Force, Bottomless, Sakuretsu and Solemn: listed or refused by one rule; the four positions (§4.9 item 34) | PUZ-ygo | 3 |
| `_tribute_ids` breaks ties by a uuid4 id (§4.9 item 36) | PUZ-ygo | 2, 3 |
| `legal_yugioh_actions` sorts equal names by raw object id (§4.10 item 30) | YGO-3 | 2, 3 |
| The list offers moves the engine refuses and omits set Spells and monster effects (§4.14 item 4) | YGO-5, its verifier | 3 |
| An activation whose cost cannot be paid is refused with the card's reason and not listed; the 16-word reason template (§4.14 item 16) | YGO-5 | 2, 3 |
| Found while writing this brief: `YGO_ENTER_BATTLE` is listed and the engine has no such move | brief writer | 3 |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`.

1. **Each regression test fails at your cut and passes at your head** (§4.2's method): `git diff <cut>..HEAD -- src/engine/yugioh_legal_actions.py src/engine/yugioh_turn.py | git apply -R`, run your new test files, then `git checkout -- <those paths>` and check `git status --short` shows only your new test files. Paste both runs as a table, and say which tests cannot run at the cut (step 5.5).
2. **The Yu-Gi-Oh! tests.** Step 0.1's command gives its count at the cut plus your new tests; every changed id is named with its cause, with the new expectation for each test you do not own (the template's text; any test that asserted a deal the state's RNG now changes).
3. **Imports and callers.** `python3 -c "import src.server.main"` exits 0; `tests/test_yugioh_codex_playtest.py`, `tests/test_ygo_ignition.py` and `tests/test_yugioh_battle.py` pass (they read the packet shape).
4. **The bar for a port** (PLAN §1.3): step 5's fork, live-session, digest and cost tests pass, and the report gives the costs.
5. **Nothing deleted has a caller.** `git grep -n -w -e _tribute_ids -e _monster_has_ignition_effect -e _accepted_on_fork -e YGO_ENTER_BATTLE -e enter_battle HEAD -- src tests` prints, at your head, only the lines you name as kept (the puzzle schema's normalized `enter_battle` kind, if you keep it) and nothing in `src`; at your cut it prints exactly the lines this unit removes plus those (§4.2, "Proof greps": run it at the cut and paste both). `scripts/play/yugioh_codex_match.py:334` and `:370` read `YGO_ENTER_BATTLE` and are not yours: they become dead branches; name them for YGO-11.
6. **Lint.** `ruff check --no-cache --select F --output-format concise` on each file you edited reports no more than at your cut; your new files report none.
7. **The recording**, as under "Recordings".
8. **suite_diff** (PLAN §2.1) against the base files the run's prompt names for your cut. The allowed differences: your new ids, all passed; the puzzle ids you name; `test_client_state_matches_recording[yugioh]`, on purpose; the template's text in YGO-6's file and any deal-dependent test, each named with its new expectation; every other changed id named with its cause.

## What must not change

- The other nine games: no file of theirs, their recordings, the Depths event log.
- What the engine takes and refuses, but for the activation rule's refusals (step 2) and the template's words.
- A legacy game's events, from the deal on (step 4.5), and the server's per-turn frame (`run_turn`'s boundary).
- The signatures other code calls: `_execute_action`, `_run_end_phase(player_id)` with one argument, `_resolve_attack`, `setup_game`, `run_turn`, `lock_positions`, `_tribute`, `_send_to_graveyard`, `_find_empty_monster_slot`, `human_action_handler`, `human_choice_handler`, `human_action_result`, `last_refusal`; the packet shape of `legal_yugioh_actions`.
- Every puzzle position's answer, and every position but the four named.
- **The recording rule** (PLAN §4.2): a deliberate change to how a game plays or to what the server sends is recorded to a scratch file, every difference is checked and named with its cause, and no recording is committed.

## Recordings

`tests/server/test_client_state_snapshots.py` compares the Yu-Gi-Oh! client state at every decision point of one seeded game against the bot (Yugi's deck on both seats) with `tests/fixtures/client_state/yugioh.json.gz`. Step 1 changes the deal, so the whole game changes; record after it (`python3 -m tests.server.snapshot_recorder yugioh --out <scratch>/hd/w6/YGO-7/yugioh.<step>.json`) and name it as one difference with its cause. After steps 2 to 5, compare each recording with step 1's: the recorder's scripted human plays from `legal_yugioh_actions` (`snapshot_recorder.py:369-392`), so the list's new answers can change its moves; name each with its cause. Do not commit a recording; list `test_client_state_matches_recording[yugioh]` as changed on purpose.

## Rules every wave-6 unit follows

- **Base.** A late unit: `hd-w6-all` at the commit the coordinator cuts you from, once CORE-4 has merged there; the report names it. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude` (`tests/test_beyond_kamigawa_depth.py` imports a module from `scripts/`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Step 0's and step 4's seeded games are the only games you run besides the tests; start no ladder, no tournament and no long-lived process. A live session in a test is closed in the test (`session_manager.remove_session`). Never stop a process by pattern. A time bound is read through `tests/time_bounds.py`; one a game comes near is read on the reference machine (§4.2).
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** The run's prompt names the base files for your cut (the wave's base run is `<scratch>/hd/base6/base.xml` and `base_direct.txt`, at `910384974` on the Linux suite box, pytest's last line `249 failed, 19894 passed, 223 skipped, 156 xfailed`; for a late unit the coordinator names the run of `hd-w6-all` at the cut, or tells you to diff against base6 and name the merged early units' differences from their reports). Make your head's files after your last commit: `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <scratch>/hd/w6/YGO-7 after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed and does not count. A full `ci_quick.sh` run is not a proof while the base fails (§4.2). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`; write `<scratch>/...`). Scratch files, XML, JSON runs and recordings go in your scratch folder, never `/tmp` and never the repository.

## Return

- The cut you started from, and the commit hashes in order, one line each, with the step each one is; any step left, and why.
- The files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the cut's run beside the head's for every regression test.
- Step 0's tables (refused offers, missing offers, order, the deal), filled in again at your head.
- As built: `YgoDecision`, `YgoAction` (its fields, `id` and `label`), `start`, `decision`, `legal_actions`, `apply`, `state_facts`; where the turn's progress lives; how `run_turn` drives the steps and keeps its boundary; the legacy answer; how each kind of action is listed and which check function it shares with the engine; the activation rule's reading; every reason the template gives, with its word count.
- The costs: fork, deep copy and fork CPU on the reference machine at turns 4, 8 and 12; `apply` and `legal_actions` at p50 and p95, CPU converted and wall; a whole game; the load average.
- Every test id added, deleted, rewritten or changed in outcome, with the reason and, for a test you do not own, its new expectation; the four positions as changed.
- Every recording difference, with its cause and its step.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: the Codex referee's dead `YGO_ENTER_BATTLE` branches (YGO-11); a trap that answers an attack (Mirror Force, Solemn Judgment, Magic Cylinder, Sakuretsu Armor, Dimensional Prison, Bottomless Trap Hole) is activatable on its own turn wherever a target is legal (YGO-8, YGO-9); the server's copy of the effect test (YGO-6's, for YGO-8 to replace with this list).
