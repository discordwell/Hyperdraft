# MTG-9 report: the Magic port, your own mulligan and discard, and a counterspell that no longer hangs the match

Branch `hd-w5/MTG-9`, base `876b2401914e0e6478f44cd9dac55ba9a194e253` (wave 4 merged, `ce560a848`, plus the wave-5 briefs). `<scratch>` below is `scratchpad/hd/w5/MTG-9` in the run's scratch folder. Python ran from the worktree root with `PYTHONPATH=.`, tests under `nice -n 10`, ladder runs under `nice -n 19`.

## What a player or a caller sees now

- **You keep or mulligan your own opening hand.** In a Magic session the person is asked a `mulligan` choice before turn 1: "Keep 7" / "Mulligan to 6" (then "Keep 6" / "Mulligan to 5", and so on). After a keep with N mulligans taken, a `mulligan_bottom` choice of N hand cards (each `{"id", "label": <name>}`, min = max = N) picks the cards that go to the bottom, in that order. A bot seat keeps the land-count rule and the default bottom pick, and is asked nothing.
- **Seven cards is the most a hand keeps at cleanup (CR 514.1).** A person with 9 cards at their cleanup is asked a `discard` choice of 2 (MTG-19's handler), and the next turn begins once they answer. A bot seat discards at once by MTG-19's pick rule. Other games discard nothing here.
- **A counterspell cast while a trigger is on the stack counters its spell.** It'll Quench Ya! over a waiting trigger counters its target, the trigger then resolves, and the loop goes on.
- **While your own choice is open, you are sent the choice and no action** (before: Pass and your casts, each refused "Choose first: …").
- **A caller:** `src/ai/mtg/port.py` is Magic's `GamePort` over a synchronous driver whose place lives on the game, so a fork plays on; `src/ai/mtg/registry.py` puts Magic on the ladder (`legacy`, `legacy-medium`, `random`).
- **Deleted from `session.py`:** the `YGO_SPECIAL_SUMMON` entry of `_YGO_ACTION_TYPES`, the `DECLARE_ATTACKERS`/`DECLARE_BLOCKERS` refusal, both `card_def.depths_cost` reads and their arguments, and its five ruff F findings.

## Commits (in order)

| Commit | Step |
|---|---|
| `0c0fb6b1799adfde49ef45a89d22cc2ea93c38ac` fix(mtg-engine): a counter finds its spell while a trigger is on the stack | 1 |
| `d6101fba2c3da051567180397f0c48464a1279a1` fix(mtg-engine): the cleanup step discards to the maximum hand size | 2 |
| `c0b52c10400743490e35ea25a7e1a35cd9bbbb12` test(mtg-engine): the Minecraft cleanup check is a guard on what is emitted | 2 |
| `78e289561967f031660525b239e27e4cf9e505c0` feat(mtg-server): a person keeps or mulligans and picks the bottom cards | 3 |
| `3a561106bb0979c3e86124726f3bf15d28224e5e` test(mtg-server): the default-bottom guard reads behaviour only | 3 |
| `70674232bd00c80c1da813614831695f37906158` fix(mtg-server): no priority list while a person's own choice is open; dead code out | 4 |
| `4b5e51334709c47195361f1245d222f6abdd0a5c` feat(mtg-ai): Magic's port over a synchronous driver, held equal to run_turn | 5 |
| `79de22dc75259be6f2ba95263443872fe8ca7c99` test(mtg-ai): the port's actions, refusals, puzzle reading, chance census and view | 6 |
| `ab5c1f380c98035faa1ff73c7aebe1dd7872344f` test(mtg-ai): the redeal deals what the seat cannot see, and pins what it saw | 7 |
| `a7241c9b70c7dd378accfeb4ddaa47256b357221` test(mtg-ai): forks of a port game are coherent, independent, resumable and cheap | 8 |
| `94aff9881fb5dfc910da67bdab89d9c841b5fb29` feat(mtg-ai): Magic on the ladder: the registry's rungs and its legacy seat | 9 |
| `1648330413bbcbea3e0e79103defa9f86a430c14` feat(mtg-ai): the Magic registry's caps, measured: 78 turns, 1,833 decisions | 9 |
| `1109149fb31a5f4d978397451ceb75bdcca3c6b5` refactor(mtg-ai): the port encodes an engine action's id; the registry asks it | 9 |
| `de4f07e5f496f778c0d5ac4def4aedf02160fb10` fix(mtg-ai): a legacy seat's refused answer is asked again, as the priority loop asks | 9 |
| `24df22064d98bb9324452f1c173f617f7bb318f6` test(mtg-engine): no unused name in the Minecraft cleanup guard | 2 |
| `f9a8de9425d188276155d731d8ec5800e8fd0d88` fix(mtg-engine): a kept hand smaller than the mulligans taken bottoms all of it | 3, 8 |
| (this report) docs(draft-door): MTG-9 report | — |

## Files changed (base to head, added / removed)

| File | + | − |
|---|---|---|
| `src/ai/mtg/__init__.py` (new) | 1 | 0 |
| `src/ai/mtg/port.py` (new) | 1259 | 0 |
| `src/ai/mtg/registry.py` (new) | 307 | 0 |
| `src/engine/game.py` | 92 | 67 |
| `src/engine/turn.py` | 42 | 18 |
| `src/server/session.py` | 72 | 38 |
| `tests/ai/mtg/test_driver.py` (new) | 154 | 0 |
| `tests/ai/mtg/test_fork.py` (new) | 276 | 0 |
| `tests/ai/mtg/test_port.py` (new) | 419 | 0 |
| `tests/ai/mtg/test_redeal.py` (new) | 242 | 0 |
| `tests/ai/mtg/test_registry.py` (new) | 112 | 0 |
| `tests/test_mtg_engine_rules_w5.py` (new) | 341 | 0 |
| `tests/test_mtg_mulligan_w5.py` (new) | 243 | 0 |
| `docs/draft-door/wave-5/reports/MTG-9.md` (this report) | new | |

`game.py` changes only `_counter_spell_handler`, `_make_uncounterable_handler` (with their one helper `_stack_item_for`), `_resolve_mulligans`, `_put_cards_on_bottom` and the new helpers beside them (`_mulligan_deal`, `_mulligan_take`, `_mulligan_default_bottom`, `_put_hand_cards_on_bottom`). `turn.py` changes only `_do_cleanup_step` and its two new halves (`_discard_to_hand_size`, `_end_cleanup`). `port.py` is longer than the brief's guess of about 150 lines for the sequence: the sequence and the window are about 340 lines; the rest is `legal`, the id grammar, `apply`, `view`, `facts` and `redeal`, with docstrings.

## Step 0: reproductions at the base, and the same probes at the head

Probe `<scratch>/repro0.py`; outputs `<scratch>/base/repro0.txt` (run in the base checkout) and `<scratch>/head_repro0.txt`.

| Probe | Base (`876b24019`) | Head |
|---|---|---|
| `COUNTER_SPELL` naming a spell with a trigger below it | `AttributeError: 'TriggeredStackItem' object has no attribute 'card_id'` | no error; the spell countered, the trigger left |
| `MAKE_UNCOUNTERABLE` the same way | the same `AttributeError` | no error; the spell's `can_be_countered` False |
| MTG-7's `counter_repro.py` | `AttributeError: … 'card_id'` | `no error` |
| MTG-7's `proof4.py 20261213` (a server session) | **does not reproduce at this base:** the game ends at turn 37, bot wins, 1 refusal (the script's own Spree pick, "Not enough mana for those modes") | game ends at turn 32, 1 refusal (the same Spree pick). Wave 4's merge moved this seed's game off the hang; the regression test builds the position instead |
| Active player with 9 cards plays turn 1 (`run_turn`, bots) | ends with 9; `DISCARD` events: 0 | ends with 7; `DISCARD` events: 3 (the cleanup's, then one per card) |
| Server session start (`human_vs_bot`, Magic): choices asked before turn 1 | `[]`, start done | `['mulligan']`, start waits for the person |
| `_resolve_mulligans` with a handler whose coroutine answers "mulligan" | hand 7, library 53 (the coroutine read as a keep) | hand 0, library 60 (awaited: seven mulligans, the variant cap's empty hand) |
| A person's own choice open while they hold priority: `legal_actions` | `['PASS']` | `[]`, the choice sent |
| `ruff check --select F` on `session.py` | 5 findings (F401 `Player`, `ZoneType`, `GameObject`; F821 `AIEngine` ×2) | `All checks passed!` |
| `ruff … game.py` / `turn.py` | 32 / 0 | 32 (the same findings, `<scratch>/base/ruff_game.txt`) / 0 |
| `driver_probe.py 7 12` (PYTHONHASHSEED=0) | `equal per turn: True \| turns 12 12` | (the port's own differential, proof 2) |
| `fork_resume_probe.py` | four lines ending `fork == original after 4 turns True` | (proof 3, `test_fork.py` resumption) |

Step 0.1, the neighbours at the base: `792 passed, 3 xfailed in 85.98s` (`<scratch>/base/neighbours.txt`). The ten recordings at the base: `<scratch>/rec/<mode>.base.json`.

## Proofs

1. **Each regression test fails at the base and passes at the head.** With everything committed, `git diff 876b24019..HEAD -- src/engine/game.py src/engine/turn.py src/server/session.py | git apply -R`, then `python3 -m pytest -q -p no:cacheprovider --tb=line -rfp tests/test_mtg_engine_rules_w5.py tests/test_mtg_mulligan_w5.py`, then `git checkout -- <those files>` (`git status` clean). `<scratch>/regress.base.txt`, `regress.head.txt`.
   - base: `13 failed, 5 passed`. The failing assertions:
     - step 1 (six tests): `game.py:764: AttributeError: 'TriggeredStackItem' object has no attribute 'card_id'` (`:802` for `MAKE_UNCOUNTERABLE`), the It'll Quench Ya! loop test included;
     - step 2: `assert [] == [('discard', 2, 2, 9)]` (the person is never asked), `assert [] == ['a02afe76', '7d0e73f5']` (the bot discards nothing);
     - step 3: `AttributeError: 'str' object has no attribute 'choice_type'` and `… 'id'` (the server asks the person for an action, not a mulligan), `assert [] == [(0, 7), (1, 7)]` (the coroutine handler is never awaited), `'Game' object has no attribute '_mulligan_deal'` (the refusal test calls the new step functions, which the base lacks);
     - step 4: `assert [LegalActionD...es_mana=True)] == []`.
     - The 5 that pass at the base are guards, each saying so in its docstring: a counter with the trigger above the spell; seven cards ask nothing; Minecraft's cleanup emits no `DISCARD`; the bot holding priority keeps its list; a plain keep handler bottoms the default pick.
   - Steps one at a time, each just after its commit, gave the same split (step 1: 6 failed, 1 passed with `game.py` reversed; step 2: 2 failed, 9 passed with `turn.py` reversed; step 3: 4 failed, 1 passed with `game.py` and `session.py` reversed; step 4: 1 failed, 12 passed with `session.py` reversed).
   - head: `18 passed in 2.71s`. **Passed.**
2. **The differential** (`tests/ai/mtg/test_driver.py`): `PYTHONHASHSEED=0 python3 -m pytest -q tests/ai/mtg/test_driver.py` → `6 passed in 22.75s`. Six seeded games of six served pairings, all played to a game over (16, 21, 24, 13, 26 and 26 turns; 301 to 726 events), the id-free digest equal after every turn and the event types equal at the end. The port's side made `mulligan`, `main`, `respond`, `choice`, `target`, `attack` and `block` decisions (`<scratch>/diffstats.py`: for seed 11, 56 main, 171 respond, 12 attack, 5 choice, 2 target, 1 block). **Passed.**
3. **The port:** at the head, `python3 -m pytest -q -p no:cacheprovider tests/ai/mtg` → `266 passed, 2 xfailed in 61.74s` (the 25 puzzle positions and `tests/ai/mtg/test_puzzles.py` included; the 2 xfails are the puzzle file's own); with `tests/ai/core` at `94aff9881` → `367 passed, 2 xfailed`, `tests/ai/core/test_bench.py` unchanged and passing. Costs below. **Passed.**
4. **The ladder:** both of step 9.7's runs finished with 0 errors (numbers below). **Passed**, after the fix in `de4f07e5f`: the first random-against-legacy run had 2 errors, both the legacy seat's "Bitter Triumph: nothing happened" refused and raised by `bench.play_port`; the registry now asks a refused legacy answer again, as `run_priority_loop` does (`test_a_legacy_answer_the_engine_refuses_is_asked_again_as_the_priority_loop_does`).
5. **The neighbours** of step 0.1, plus this unit's tests and `tests/test_cost_reduction.py`, at the head: `2 failed, 892 passed, 3 xfailed in 124.84s` (`<scratch>/head_neighbours.txt`; base `792 passed, 3 xfailed` without the added files). The two are changed on purpose:
   - `tests/test_mtg_seat_choices.py::test_combat_declarations_through_action_point_to_the_choice` (Scope item 6): `assert (False, 'Unknown action') == (False, 'Choo...sks for them')`. The refusal is deleted; at this head alone the answer is `(False, "Unknown action")`, and on the merged head SRV-3's request model refuses the type before the session sees it, so the integration deletes the test.
   - `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]`: `snapshot 0 (decision, human viewer) differs at .state.turn_number: 1 != 0` (the mulligan ask; see "The Magic recording").
   **Passed** by the rule of PLAN §4.2.
6. `python3 -c "import src.server.main"` → exit 0. `ruff check --select F src/server/session.py` → `All checks passed!`; on `turn.py`, `src/ai/mtg/` and the seven new test files → `All checks passed!`; on `game.py` the 32 findings of the base, the same list (`<scratch>/base/ruff_game.txt`). **Passed.**
7. `scripts/ci_quick.sh --base 876b2401914e0e6478f44cd9dac55ba9a194e253 --plan mtg` → `Shared code changed since 876b24019… (src/engine/game.py) — escalating from 'mtg' to 'full'.`, `domain: full`, `pytest: -q`, `frontend: skip`. The full run is proof 8.
8. **suite_diff.** At `f9a8de9425d188276155d731d8ec5800e8fd0d88` (the last code commit; this report adds a doc only): `SUITE_TOOLS=<run-scratch>/hd/base5 <run-scratch>/hd/remote_suite.sh <worktree> <scratch> after`, then `python3 <run-scratch>/hd/base5/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt` (`<scratch>/suite_diff.txt`). pytest's last line on the box: `251 failed, 16776 passed, 216 skipped, 158 xfailed, 50 warnings in 1127.98s` (the base: `249 failed, 16693 passed, 216 skipped, 158 xfailed`). `17316 base ids, 17401 after, 87 differences`, no direct-run file different:
   - `NEW` × 85, all `passed`: this unit's tests (below).
   - `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[mtg]: passed -> failure`: the Magic recording, changed on purpose (steps 3 and 4).
   - `CHANGED tests.test_mtg_seat_choices::test_combat_declarations_through_action_point_to_the_choice: passed -> failure`: Scope item 6.
   - Reruns on this Mac, both ids together, twice each (`<scratch>/reruns.txt`): at the base checkout `2 passed` both times; at the head `2 failed` both times. Neither is flaky.
   **Passed** by the rule of PLAN §2.1.

   **The first box run** (`<scratch>/first_suite/`, at `24df22064`) had 89 differences, four ids beyond the expected ones, each fixed or explained: `tests/test_cost_reduction.py::test_cast_pipeline_consumes_reduced_cost` and `::test_cast_pipeline_blocks_when_unreduced_cost_unaffordable` failed with `ValueError: 4 cards go to the bottom after 4 mulligans, not 0` (their game starts with empty libraries, so the default rule keeps an empty hand after four mulligans; fixed in `f9a8de942`, the cards due are min(mulligans, hand size), and both pass in the second run); the new `tests/ai/mtg/test_fork.py::test_costs_are_recorded_at_turns_4_8_and_12` failed its 15 ms gate at 20.3 ms of CPU (see "Costs"; the gate now runs on the fixture's decks); and `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` failed at 16.25 ms against 15 (an SCP fork timed on the loaded box; it passes twice at the base and twice at the head on this Mac and in the second box run: flaky, and no file of this unit's).

## As built

### The port (`src/ai/mtg/port.py`)

```python
CURSOR = "_mtg_port"; MAX_LISTED = 4096; CAPPED: Counter      # listings that met the cap, by kind
CHANCE_CARDS: frozenset[str]
def run_sync(coroutine) -> Any                                # an engine step that never suspends
def priority_actions(game, seat) -> list[Action]              # a main/respond decision's actions
def choice_actions(game, seat) -> list[Action]                # a choice/target decision's actions
def player_action(game, seat, action_id, legal) -> PlayerAction
def selection(action_id) -> list                              # the option ids of a choose: id
def encode(action: PlayerAction) -> str                       # the id of an engine action (the legacy seat)
def option_id(option) -> Any
class MTGPort:
    def start(self, game) -> None            # decks loaded and shuffled -> the first decision (the mulligan)
    def adopt(self, game, kind) -> None      # a game built at a decision (the puzzle loader's) gets its cursor
    def decision(self, game) -> Optional[Decision]
    def legal(self, game, d) -> list[Action]
    def apply(self, game, a) -> Result       # Result(ok, reason, event type names to the next decision)
    def view(self, game, seat) -> View
    def outcome(self, game) -> Optional[Outcome]
    def known_lists(self, game) -> dict[str, list[str]]
    def redeal(self, fork, seat, rng) -> None
    def facts(self, game) -> dict
PORT = MTGPort()
```

**The cursor** (`state._mtg_port`, JSON only): `seg`, `window` (`{"log": [[type, card name], …], "n": iterations}` or None), `decision` (`{"seat", "kind"}` or None), `extra`, `first`, `regular`, `mull` (`{"order", "i", "taken", "dealt", "bottom"}` or None), `seen` (per seat, `[object id, zone key, place]`).

**The segments**, in `run_turn`'s order: `mulligan`, `turn_begin` (run_turn's opening lines, `_emit_turn_start`, `_set_phase(BEGINNING)`), `untap` (untap step, upkeep step start, window), `draw` (draw step with the first player's skip, window), `main1`, `after_main1` (combat unless `skip_combat`; an extra combat's main always goes on to combat), `begin_combat`, `declare_attackers` (`reset_combat`; the attack decision, else `_declare_attackers_step` with no declaration), `after_attackers` (blockers only if attackers were declared), `declare_blockers`, `first_strike` (first strikers and regular-damage creatures read once, as `_combat_damage_step` does), `combat_damage`, `end_combat`, `after_combat` (attacking and blocking flags cleared; an extra combat), `main2`, `end_step`, `cleanup` (`_discard_to_hand_size`), `cleanup_end` (a person's discard, then `_end_cleanup`), `turn_end` (`_emit_turn_end`, the next seat). The declare steps run with the decision's declarations as the combat manager's handlers and `run_priority_loop` shadowed by a no-op on the instance, restored at once; the driver then opens its own window, but after attackers only when the step reached its loop (`combat.py:160-167`). The window is `run_priority_loop`'s body as a step: SBAs, triggers, game over, a pending choice of a seat in `ai_players` answered with `_auto_choice_fallback`, a pending choice of any other seat as its decision, then the holder's actions; Pass, resolution, refusal and the eight-in-a-row forced pass as the loop does them. Once the game is over the driver runs the turn to its end with no decision and stops at the next `turn_begin`.

**The decisions:**

| Kind | When | `legal` |
|---|---|---|
| `mulligan` | each seat in turn order, before turn 1 | `keep`, `mulligan` (both `chance`) |
| `choice` | the kept hand's bottom cards; a pending choice of a seat outside `ai_players` | each selection the choice accepts (`validate_selection`), fewest options first |
| `target` | such a pending choice of type `target` or `target_with_callback` | the same |
| `attack` | the active seat has a legal attacker | every assignment of legal attackers to the defending player or one of their planeswalkers, fewest attackers first |
| `block` | the defending seat has a (blocker, attacker) pair `_block_refusal` takes | every assignment `check_blocks` accepts whole, fewest blockers first |
| `main` | the active seat, a main phase, an empty stack, with an action other than Pass and auto-paid mana | Pass, then the engine's actions but auto-paid mana, a cast once per target choice, X and Spree modes |
| `respond` | any other such priority | the same |

**The `Action` id grammar:** `pass`; `keep`; `mulligan`; `land:<card>[|ab:<ability>]`; `cast:<card>[|s:<source>][|ab:<ability>][|x:<n>][|m:<i>,…][|t:<ids>;<ids>]`; `act:<source>[|c:<card>][|ab:<ability>][|x:<n>]` (and `special:`, `adventure:`, `left:`, `right:`, `crew:`, `cycle:`); `attack:<attacker>><defender>,…`; `block:<blocker>><attacker>,…`; `choose:<JSON list of option ids>`. `t:` holds one group of target ids per requirement (per chosen mode for Spree), groups split by `;`, ids by `,`. `apply` decodes the id and checks it against the open decision; it never reads the other fields. An `Action` sets `source`, `targets` (flat), `modes`, `x`, `attackers` with each one's defender at the same index in `targets` (the contract with MTG-10), `blocks`, `chance`.

**What `legal` supplies with a cast, and what is still asked.** Supplied: the targets of a card's `target_requirements` (the loader's reading, cross-target builders included), X from 0 to the most `can_cast` pays for a normal cast of an X spell (Nature's Rhythm is the only served one), and the Spree modes with each targeted mode's targets (`spree_modes`, `spree_targets`). Still asked, as a `choice`/`target` decision of the same seat, from the chance census position (`<scratch>/probes/asked.py`, `asked.out`): 41 of the 110 served cards. Casts: Abandon Attachments, Deep-Cavern Bat, Duress, Formidable Speaker, Marang River Regent, Requiting Hex, Seam Rip, Stock Up, Ugin, Eye of the Storms, Aang's Iceberg (`target`, their resolution's or enters trigger's target); Get Lost, Lightning Helix, The End (`target_with_callback`, a target asked at resolution); Bitter Triumph (`additional_cost_or`, `discard`, `target_with_callback`); Burst Lightning, Firebending Lesson, Consult the Star Charts (kicker, still a `shockland` True/False prompt, then a target); Analyze the Pollen, Insatiable Avarice, Earthbender Ascension (`library_search`); Iroh's Demonstration (`modal_with_callback`); Tersa Lightshatter, Winternight Stories (`discard`). Lands: the shocklands (`shockland`), the surveil lands (`surveil`), Multiversal Passage (`modal`, `shockland`). Activations: Aang's Iceberg (`tap`, `scry`), Agna Qel'a (`discard`), Ba Sing Se, Formidable Speaker, Vivien Reid (`target`), Escape Tunnel, Fabled Passage, Promising Vein (`library_search`).

**`CHANCE_CARDS` (24):** Aang's Iceberg, Agna Qel'a, Analyze the Pollen, Boomerang Basics, Consult the Star Charts, Deep-Cavern Bat, Duress, Earthbender Ascension, Elegant Parlor, Escape Tunnel, Fabled Passage, Fecund Greenshell, Insatiable Avarice, Jeskai Revelation, Meticulous Archive, Nature's Rhythm, Promising Vein, Quantum Riddler, Stock Up, Thundering Falls, Ugin, Eye of the Storms, Undercity Sewers, Vivien Reid, Winternight Stories. **The census** (`test_port.py::chance_census`): on a fork of a fixed position (seat 0's main phase, turn 3, five basics and two Grizzly Bears a side, Shock, Grizzly Bears and a Forest in each hand, 8 of each mana in the pool), each served card is put in the hand and its first cast or land play taken, then put on the battlefield and its first non-mana activation taken; the stack is played out (passes, each choice's first selection) until the window closes. A card is chance when that drew, searched, scried, surveilled, milled, looked at or revealed (the `DRAW`, `SCRY`, `SURVEIL`, `MILL`, `SEARCH_LIBRARY`, `LIBRARY_SEARCH`, `LOOK_*`, `REVEAL_*`, `IMPULSE_DRAW`, `MAY_PAY_DRAW`, `LIBSEARCH_*`, `LANDER_SEARCH_LAND` events), moved a card out of a library, showed its seat a card of a library or another seat's hand in a choice, or called the state RNG (a counting `random.Random` in its place). An action is `chance` when its card is one of these, a Pass that resolves a stack item whose source is one, or keep/mulligan. **Limits:** a trigger of another permanent (a landfall draw) is not counted; the five counterspells are never offered on the census position's empty stack (they draw nothing); Doomsday Excruciator's "exile all but six face down" is not implemented, so no face-down exile was met.

**`view` keys:** `me`, `opponent` (seat indexes), `turn`, `phase`, `step`, `active`, `priority`, `players` (per seat: `life`, `pool`, `hand` — names for the seat, a count for the other — `library` count, `graveyard` names), `battlefield` (`card`, `controller`, `tapped`, `power`, `toughness`, `damage`, `counters`, `keywords`, `attacking`, `blocking`; an opposing face-down card is "a face-down card"), `exile` (`card`, `owner`; face-down cards of the other seat hidden), `stack` (`card`, `controller`, `targets` by name), `attacks`, `blocks`, `choice` (the seat's own: `type`, `prompt`, `min`, `max`, option labels), `seen` (the cards it saw, still where it saw them). No object or player id.

**`facts` keys:** `cursor`, `phase`, `step`, `turn`, `active`, `priority`, `passed`, `lands_played`, `current_player_index`, `pools`, `stack` (kind, source name, controller seat, chosen target ids), `choice` (type, seat, option ids, min, max), `attacks`, `blocks`. Ids inside are renumbered by the digest's walk.

**`redeal`:** pools `[[library_<seat>], [hand_<opp>, library_<opp>]]` with `redeal_pools`; when the opponent has face-down exiled cards, `exile` joins the opponent's pool with every other exiled card pinned. Pinned: each card in the seat's `seen` that is still where it was seen (a library card at its place; an opponent's hand card anywhere in that hand). `seen` is written when the port surfaces a choice whose options name cards of a library or of another seat's hand (scry, surveil, look, search, Duress).

### The registry (`src/ai/mtg/registry.py`)

- `GAME = "mtg"`; `pairings()`: the 36 pairs of the 8 served decks, seat 0 first in `ALL_DECKS` order; `deck_list(deck)`; `deal(seed, deck_a, deck_b)`: `tests/ai/core/conftest.py`'s deal (`Game()`, decks into libraries, `rng_seed`, both shuffled), the global `random` seeded from the seed.
- **Rungs:** `legacy` (`AIEngine(MidrangeStrategy(), "hard")`), `legacy-medium`, `random` (`RandomLegal(seat, bot_rng(seed))`).
- **Play:** all legacy: both seats in `ai_players`, the `AIEngine` handlers wired as the conftest does, `run_turn`, each handler call metered; the mulligan is the engine's default rule. Any port bot: `PORT.start`, then `bench.play_port`; a legacy seat is in `ai_players` and answers through `_Legacy`: priority with `AIEngine.get_action` on the engine's own legal list (its answer encoded by `port.encode`, applied by its id even when the port does not list it), attack and block with `get_attack_declarations` / `get_block_declarations` (blocks `check_blocks` refuses dropped, as the engine drops them), the mulligan with `_default_mulligan_decision`, the bottom cards with the default pick.
- **`CAPS = Caps(turns=78, decisions=1833)`**, measured (`<scratch>/probes/caps.py`, `<scratch>/caps.out`, 277 s CPU): legacy against legacy on the 36 pairings with two seeds each to a cap of 60 turns: 69 of 72 finished (68 on life, 1 on an empty library, 3 at the cap); the longest finished game ran 52 turns, so ceil(1.5 × 52) = 78. The most bot calls in one game: 1,222 (Jeskai Control's mirror, drawn at the cap); random against random over 20 pairs at most 298; so ceil(1.5 × 1,222) = 1,833.
- `casts`, `in_play`, `digest` as SCP's.

## The turn managers that reach `_do_cleanup_step` (step 2.3)

`git grep -n "_do_cleanup_step\|_run_ending_phase" 876b24019 -- src`: `turn.py:197` (`run_turn` → `_run_ending_phase`) and `turn.py:358`, `minecraft_turn.py:105` (Minecraft calls it directly), `pokemon_turn.py:1023` (Pokémon overrides `_run_ending_phase` and does not call it), a comment in `clankers_turn.py:881` and one in `interceptor_helpers.py`. So the base `TurnManager.run_turn` (Magic; also every mode whose adapter builds the base `TurnManager`) and `MinecraftTurnManager.run_turn` reach it. Hearthstone, Pokémon, Yu-Gi-Oh!, SCP, Depths, Finance and Clankers override `run_turn` and do not.

## Costs, ladder runs and listing caps

**The gate** (`test_a_fork_of_the_core_fixture_at_turn_8_costs_at_most_15_ms_of_cpu`): the core's MTG fixture decks (Mono-Red Aggro against Dimir Control, `tests/ai/core/conftest.py`), random-legal through the port, seed 8: a fork's CPU time, best of 7, is 5.17 ms at turn 4, 5.13 ms at turn 8 and 5.19 ms at turn 12 (this Mac, load average 12.4, 12.4, 13.4). At most 15 ms at turn 8: **passed**.

**Recorded, not gated: a served pairing** (`python3 -m pytest -q -s tests/ai/mtg/test_fork.py tests/ai/mtg/test_redeal.py`, this Mac, load average 13.9, 13.8, 13.5; Mono-Red Aggro against Golgari Midrange, random-legal, seed 8):

| Turn | Fork, best of 7 (wall) | Fork, median of 7 (wall) | Fork CPU, best of 7 |
|---|---|---|---|
| 4 | 9.77 ms | 10.05 ms | 9.61 ms |
| 8 | 9.75 ms | 10.14 ms | 9.75 ms |
| 12 | 10.38 ms | 11.46 ms | 10.35 ms |

- `legal`: p50 1.03 ms, p95 2.78 ms; `apply`: p50 5.02 ms, p95 32.3 ms, over 161 decisions of five random-legal games to turn 12. `apply` runs to the next decision, so it carries every segment and auto-pass between (a whole opponent's turn when it has nothing to do).
- The redeal itself (`PORT.redeal` on a fork, turn 6, Azorius against Izzet): median 0.09 ms, max 0.12 ms over 9.
- The brief writer measured a fork at 5.6-6.5 ms at turn 12 of the core's fixture; through the port it is 5.1-5.2 ms here. A served pairing costs about twice that: at turn 9 of this game 120 objects, 137 interceptors, 259 KB pickled (the fixture: 149 KB), and a deep copy of the same game takes 9.1 ms against the fork's 8.9 (`<scratch>/probes/forksize.py`).
- **On the Linux suite box** (the first suite run, at `24df22064`, several units' suites at once) the served pairing's fork took 20.3 ms of CPU at turn 8 (21.4 at turn 4), against 9.7 here; the gate was first written on this game and failed there. It now runs on the fixture's decks, the game the brief's figure names; MTG-11 should budget a served game's fork at 10 to 20 ms (PLAN §5's fork-cost row).

**Step 9.7's runs** (`<scratch>/ladder_runs.sh`: `python3 scripts/ladder.py run --game mtg --a <A> --b <B> --pairs 36 --out <scratch>/<label>.json` under `nice -n 19`, run through `runpy` to print the port's listing-cap counter after; outputs `<scratch>/legacy.json`, `legacy.ladder.txt`, `random.json`, `random.ladder.txt`; the first, failed random run is `random.first.*`):

| Run | Paired share of A, 95% interval | Games of A | Causes of the 72 games | CPU | Caps met |
|---|---|---|---|---|---|
| `legacy` against `legacy-medium` (at `164833041`) | 0.500 [0.424, 0.569], 36 pairs | 35 won, 35 lost, 2 drawn (1 at the turn cap, 1 both at 0 life), 0 errors | life 67, empty library 4, turn cap 1 | 213.7 s (2.97 s a game) | turn cap once; decision cap never (most calls 1,325) |
| `random` against `legacy` (at `de4f07e5f`) | 0.354 [0.264, 0.444], 36 pairs | 25 won, 46 lost, 1 drawn (both at 0 life), 0 errors | life 66, empty library 6 | 138.5 s (1.92 s a game) | neither (most calls 439) |

Per deck, A's paired share (pairs, above, below, sign-test p; none flagged by Holm):

| Deck | legacy vs legacy-medium | random vs legacy |
|---|---|---|
| Azorius Control | 0.594 (8, 2, 1, 0.875) | 0.375 (8, 0, 2, 0.25) |
| Mono-Red Aggro | 0.500 (8, 0, 0, 1) | 0.219 (8, 0, 5, 0.031) |
| Mono-Green Landfall | 0.500 (8, 0, 0, 1) | 0.312 (8, 0, 3, 0.125) |
| Golgari Midrange | 0.500 (8, 1, 1, 0.75) | 0.469 (8, 1, 2, 0.5) |
| UB Midrange | 0.562 (8, 3, 2, 0.812) | 0.250 (8, 0, 4, 0.062) |
| Izzet Lessons | 0.469 (8, 1, 2, 0.5) | 0.500 (8, 0, 0, 1) |
| Jeskai Control | 0.375 (8, 0, 2, 0.25) | 0.562 (8, 2, 1, 0.875) |
| Simic Ouroboroid | 0.500 (8, 0, 0, 1) | 0.250 (8, 1, 5, 0.109) |

`timing`: legacy against legacy-medium, ms per legacy call p50 3.90 / p95 15.19 over 15,069 calls, per legacy-medium call 3.79 / 14.52 over 15,151; random against legacy, ms per random call 1.38 / 4.71 over 3,836, per legacy call 10.01 / 30.06 over 4,292 (a legacy call in a port game includes the port's apply to the next decision). The legacy hard tier does no better than its medium tier, and random-legal takes 35% of the games from it: data for MTG-11 and MTG-12, not a verdict of this unit.

**How often a listing met the 4,096 cap (step 6.1)**, the port's `CAPPED` counter over the random-against-legacy run (the all-legacy run plays no port game): `choice` twice, `targets`, `attack`, `block`, `priority` and `spree` never. Over the 72-game random smoke (`<scratch>/randsmoke72.txt`): no error, causes life 51, turn cap 17, empty library 4.

## Tests added, deleted or changed in outcome

- **Added, 85 ids, all passed at the head:** `tests/test_mtg_engine_rules_w5.py` 13 (12 functions, one parametrized twice), `tests/test_mtg_mulligan_w5.py` 5, `tests/ai/mtg/test_driver.py` 6, `tests/ai/mtg/test_port.py` 36 (25 of them one per puzzle position), `tests/ai/mtg/test_redeal.py` 7, `tests/ai/mtg/test_fork.py` 11, `tests/ai/mtg/test_registry.py` 7. The regressions and guards are named in proof 1. For the planner's `files.py`, the new test files beyond its list are `tests/ai/mtg/test_driver.py`, `tests/ai/mtg/test_registry.py` and `tests/test_mtg_engine_rules_w5.py`.
- **Deleted:** none.
- **Changed in outcome, on purpose:** `tests/test_mtg_seat_choices.py::test_combat_declarations_through_action_point_to_the_choice` (passed → failed; the refusal it asserts is deleted, Scope item 6; at this head it should expect `(False, "Unknown action")`, and on the merged head the integration deletes it) and `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]` (passed → failed; re-record on the merged head).
- **Flaky, met in the first box run:** `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` (see proof 8).

## The Magic recording, and the other nine

Recorded to `<scratch>/rec/mtg.{base,step1,step2,step3,step4,head}.json` (`python3 -m tests.server.snapshot_recorder mtg --out …`, each step's source with the later steps reversed) and compared every snapshot and key (`<scratch>/recdiff.py`):

- **Steps 1 and 2:** byte-identical to the base. The recorded game meets no counter over a trigger and no hand over seven at cleanup.
- **Step 3:** one decision point more at the start: snapshot 0 is the person's `mulligan` choice (`turn_number` 0, options Keep 7 / Mulligan to 6), answered Keep by the recorder. At the base the server's land-count rule mulliganed the person (a hand of 6, library 54); now the person keeps the first seven (hand 7, library 53), so the game takes another path from point 0 on: `hand` and `players` differ in 158 of 160 snapshots, `battlefield` and `game_log` in 152, and so on (the first land played is Watery Grave instead of Gloomlake Verge). The 160 snapshots end at turn 8 instead of 7, and the 18 `[recorder] refused` lines of the base (Winternight Stories' discard) are gone: this path never casts it.
- **Step 4:** against step 3, only `legal_actions` differs, in 8 human snapshots, `[…] → []`: each is a point where the person's own choice is open (a shockland's pay-2, a cast's target, Bitter Triumph's additional cost and its discard, a destroy target asked at resolution, Insatiable Avarice's Spree modes and its library search, Stock Up's pick).
- **Steps 5 to 9 (the port):** the head's recording is byte-identical to step 4's.
- **The other nine:** in the head neighbours run, `test_client_state_matches_recording` passes for cats, clankers, depths, finance, hearthstone, minecraft, pokemon, scp and yugioh on this Mac. The Depths recording at step 4 is byte-identical to the base's (`cmp`), with `tests/test_depths_event_log_unchanged.py` passing. No recording is committed.

## Not done

- **The proof4 seed 20261213 hang does not reproduce at this base.** At `876b24019` the game ends at turn 37 (the merges of wave 4 moved it off the counter-over-trigger moment MTG-7 met). The hang is reproduced by MTG-7's `counter_repro.py` and by this unit's probe, and its regression test builds the position and plays it through `run_priority_loop`.
- **Activations are listed without their targets.** A cast carries its targets; an activated ability's targets are asked by the engine as a `target` decision after the activation, as the puzzle loader reads activations (one action each). The id grammar's `t:` field is read for activations too, so MTG-11 can add them.
- **X is listed only for a normal cast of an X spell** (Nature's Rhythm is the only served one); an alternative cost's X is not.
- **`_put_cards_on_bottom` keeps its signature `(player_id, count)`.** The brief suggested `(pid, card_ids)`, but `tests/test_game_mulligan_zone_updates.py::test_put_cards_on_bottom_moves_to_library_bottom_and_updates_zone` (not this unit's) calls it with a count. It now moves the default pick through `_put_hand_cards_on_bottom(player_id, card_ids)`, the new function that moves exactly the named hand cards in order and refuses a card not in the hand.
- **A person is not offered a mulligan to an empty hand** (no chooser with one choice): with one card left to keep the session keeps without asking. The port lists keep and mulligan at every mulligan decision, as the puzzle loader does, so a bot may still mulligan to the variant's cap.
- Everything else the brief asks is done.

## Breaks for others, and for the coordinator

- **For the coordinator: the turn's sequence now lives in two places.** `TurnManager.run_turn` / `CombatManager.run_combat` / `PrioritySystem.run_priority_loop` (async, the server's) and `src/ai/mtg/port.py`'s driver (sync, the forks'). `tests/ai/mtg/test_driver.py` holds them equal. MTG-13 (W8) holds `turn.py`, `combat.py` and `priority.py` together, as §4.13 decided; it should move the server onto the driver (`PORT.apply` from `/action`, a person's decisions from `PORT.decision`) and delete the async copy, keeping the differential until the async copy is gone.
- **For the coordinator: no core change was needed.** The port uses `GamePort`, `Action`, `redeal_pools`, `state_digest` and `bench` as they are.
- **SRV-3 (`src/engine/mode_adapter.py`) or MTG-14 (the end screen):** a Magic seat that draws from an empty library loses with no `PLAYER_LOSES` event (`handle_empty_library_draw` sets `has_lost` directly), so nothing in the event log names the cause; the port's `outcome` reads an empty library as the cause. 4 of the 72 legacy ladder games ended this way.
- **MTG-20 (the cast path, the card files):** Lightning Helix, Get Lost and The End ask their target at resolution (`target_with_callback`), not as the spell is cast (CR 601.2c), so no caller can supply it with the cast; the kicker of Burst Lightning, Firebending Lesson and Consult the Star Charts is still a `shockland` True/False prompt (MTG-20 adds the optional casts this wave); Doomsday Excruciator's "each player exiles all but the bottom six cards of their library face down" is not implemented (only its upkeep draw).
- **MTG-11 / MTG-12:** the legacy hard tier scores 0.500 [0.424, 0.569] against legacy medium, and random-legal takes 0.354 [0.264, 0.444] of the pairs from legacy hard; the legacy seat answers casts the engine then refuses ("Bitter Triumph: nothing happened"), which the registry asks again.
- **The puzzle file (MTG-11's this wave on):** `mtg-no-counter-on-an-empty-stack` is posed as `main`, and the port names that priority `respond` (`PORT.adopt` keeps the position's seat; the actions listed equal `legal_now`).
- **SRV-3's recorder (informational):** the recorder's Magic person now meets a `mulligan` choice first; it answers with the first option (Keep), as the brief planned.
