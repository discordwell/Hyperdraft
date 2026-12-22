# HS-4: One cost rule on every Hearthstone path, and cost auras that act only from the board

Wave 3. Needs ENG-ZONE and HS-3 (both merged in wave 2, at `2851400b8`). Runs beside HS-5, whose files are disjoint from yours. Later units that build on it: HS-6 (wave 4: one `play_card`, `use_hero_power` and `attack`; it pays the hero power through your function), HS-7 (wave 5: target specs), HS-8 (wave 6: the client takes each card's cost from the server), HS-9 (wave 6: the port and planner, whose forks price cards through your function). Plan: `docs/draft-door/PLAN.md` §4.7, row HS-4, and §4.9 item 18. Brief written 2026-12-13. Every path and line number below was read at `2851400b8` (wave 2 merged on `hd-bots`); if one has moved at your base, find the code by name.

## Goal

The owner asked for the breaks a player meets to be fixed and the badly written code torn out. Hearthstone prices a card in three places that read the modifiers two ways, and each is wrong somewhere: the human's play path, the bot's play path and the legal-action list (`hearthstone.md` §5, row "Three cost functions"). Six cards write their discount or tax in the wrong convention or from the wrong zone. This unit makes one cost function that all three paths call, puts every cost writer on one convention, and makes the cost auras act only while their card is on the battlefield.

What a player sees when it is done (each measured at `2851400b8`, see "What is true now"):

- **A human Mage with a Sorcerer's Apprentice in play pays 1 less for a spell**, as printed. Today the human pays 1 more for every card, minions included: Mana Wyrm (1) cannot be cast with 1 mana. ENG-ZONE stopped the Apprentices in the library; the one on the battlefield still taxes the human.
- **Preparation makes the next spell this turn cost 3 less, for a human and for the bot.** Today it makes every human card cost 3 more for the rest of the turn, and it does nothing for the bot or the legal list: their play paths spend Preparation's own discount on Preparation itself.
- **The Riftclash Throne makes each turn's first spell cost 2 less.** Today it makes every human card cost 2 less for the whole turn (`hearthstone.play.md` break 5) and gives the bot nothing.
- **Void Matrix makes its owner's spells cost 1 less while it is in play.** Today it makes every human card cost 1 less, stays after Void Matrix is returned to the hand, doubles when it is replayed, and gives the bot nothing.
- **Void Anchor (served, Stormrift Cryomancer), Mana Wraith and Pint-Sized Summoner change costs only while they are on the battlefield.** Today each writes its modifier when the card is created, in the library or the hand. With the bot's Void Anchor still in its library, a human's every card costs 1 less from turn 1.
- The client still marks a hand card playable by its printed cost until HS-8 (`useHSGame.ts:120-135`, `parseMana`). That is not this unit's.

What a caller sees: one function, `effective_cost(card, player_id, state)`, that the human path, `apply_hearthstone_action` and the legacy bot all call, and one convention for `player.cost_modifiers`.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §2.4 (the bullet "Hearthstone's three card-play paths and three cost functions"), §3.1 (the Hearthstone row: "a human Mage pays 2 more", "Riftclash Throne discounts every card all turn", "Void Anchor (served), Mana Wraith and Pint-Sized Summoner change costs from the hand or library"), §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files"), §4.3 (this wave: `game.py` is ENG-RNG's, `mode_adapter.py` MC-3's, `interceptor_helpers.py` MTG-17's, `session.py` MTG-5's), §4.7 rows HS-4 and HS-6, §4.9 item 18 and the paragraph under the table ("HS-4 (a human Mage's Mana Wyrm at 1 mana, ENG-ZONE)").
- `docs/draft-door/games/hearthstone.md`: §3 "Decisions it gets wrong" item 10; §5, the row "Three cost functions"; §6 "Breaks" item 2; §7 unit 4. Where the note and this brief differ, this brief wins: the note's line numbers predate waves 1 and 2.
- `docs/draft-door/games/hearthstone.play.md`: breaks 2 and 5 (lines 27-33, 41-44) and the bullet at line 115 (the bot's Throne play).
- Wave-2 reports: `wave-2/reports/ENG-ZONE.md` ("The design as built": `interceptor_is_live` and `make_cost_reduction_aura`; the census "Hearthstone cost modifiers on the players at deck load"; the table naming Mana Wraith, Pint-Sized Summoner and Void Anchor; "Breaks for others", HS-4); `HS-3.md` (the state RNG; your new tests must not draw from the global `random`); `PUZ-hs.md` ("Breaks met": the library discount; the `hearthstone-full-hand-plays-the-minion` position); `INTEGRATION.md`, the section "### HS-4" (line 272).
- The code, read whole: `src/engine/hearthstone_turn.py:272-463` (`_run_human_turn`, `_execute_human_card_play`) and `:465-490` (`_run_end_phase`, which drops `this_turn` modifiers of the active seat); `src/engine/hearthstone_legal_actions.py:172-221`, `:251-279`, `:343-480`, `:574-585`; `src/ai/hearthstone_adapter.py:659-876`; `src/cards/interceptor_helpers.py:3788-3884` (`make_cost_reduction_aura`) and `:3918-3935` (`add_one_shot_cost_reduction`); the five cards' code named under "What is true now"; `tests/test_zone_gating.py:95-158` (ENG-ZONE's Hearthstone tests, the fixture shape to copy).

## Files you own

- New: `src/engine/hearthstone_cost.py`, the one cost module (see step 2). It is a new file in the Hearthstone track's own namespace (`src/engine/hearthstone_*`, PLAN §4.2); no other wave-3 unit has it.
- `src/engine/hearthstone_turn.py`: the human path's pricing and spending only (`_execute_human_card_play`, `:347-363` and after each payment).
- `src/engine/hearthstone_legal_actions.py`: the pricing and spending only (`_legal_play_card_actions`, `_legal_attune_actions`, `_legal_hero_power_actions`, `_execute_card_play`, `_private_hand_card_view`; `_mana_cost` and `_consume_cost_modifiers` are deleted).
- `src/ai/hearthstone_adapter.py`: cost only (`_get_mana_cost`, `:659-699`; the spending block in `_execute_card_play`, `:861-874`; the hero-power cost reads named in step 3).
- `src/cards/hearthstone/riftclash.py`: Rift Conflagration's modifier (`:1051-1060`), Void Matrix (`void_matrix_setup`, `:1074-1182`), the Riftclash Throne (`riftclash_throne_setup`, `:1256-1392`). Nothing else in the file.
- `src/cards/hearthstone/classic.py`: Mana Wraith (`mana_wraith_setup`, `:3400-3441`) and Pint-Sized Summoner (`pint_sized_summoner_setup`, `:3445-3500`). Nothing else in the file.
- `src/cards/hearthstone/stormrift.py`: Void Anchor (`void_anchor_setup`, `:1650-1705`). Nothing else in the file.
- New: `tests/test_hearthstone_cost.py`.
- `tests/test_zone_gating.py`: only `test_bot_fireball_cost_follows_an_apprentice_in_and_out_of_play` (`:132-158`), whose local import of `_mana_cost` (`:133`) becomes an import of `effective_cost`. No wave-3 unit owns this file; the plan's row does not name it, and without this line the test fails on an import of a deleted name.
- Test files of the Hearthstone domain (the 160 files `scripts/ci_quick.sh --base <wave base> --plan hearthstone` lists) whose tests the intended change flips, except `tests/test_server_hearthstone_match_create.py` (MTG-5's this wave). Expected: `tests/test_riftclash_legendaries.py`, whose Void Matrix test (`:302-306`) and Rift Conflagration test (`:626-630`) assert the old convention (`card_type == "spell"`, `"hero_power"`, `amount == -1`, `-2`). Edit a test only where it asserted the wrong convention or a cost the printed text contradicts, keep its id, and list it with the reason. Not `tests/test_hearthstone_client_state.py` (HS-5's new file).
- `tests/ai/hearthstone/{puzzles.yaml,puzzle_setup.py}`, only if a position's answer moves (PLAN §4.2, "Puzzle files move with the change"). Expected: none moves.

## Do not touch

- `src/engine/game.py` (ENG-RNG this wave; HS-6 next wave). `Game.use_hero_power` (`:1082-1130`) pays the printed hero-power cost; it stays so. See step 3, "Hero powers".
- `src/cards/interceptor_helpers.py` (MTG-17 this wave). Call `make_cost_reduction_aura` if you use it; do not edit it.
- `src/engine/mode_adapter.py` (MC-3), `src/server/**` (`hs.py` is HS-5's, `session.py` MTG-5's), every frontend file, `src/engine/types.py` (no unit edits it).
- The writers already in the convention: Sorcerer's Apprentice (`mage.py:130`), Kirin Tor Mage (`mage.py:146`), Preparation (`rogue.py:804-818`), Summoning Portal (`warlock.py:737-738`), Venture Co. Mercenary (`classic.py:506-507`) and Millhouse Manastorm (`classic.py:3583-3597`). Their effects change only through the paths that now price them correctly.
- Secrets on the human path (`_execute_human_card_play` has no SECRET branch: a human's secret stays in the hand), spell targets on the human path, the hand limit and refusal reasons: HS-6 and HS-7.
- `scripts/play/stormrift_play.py:59-64` (its own printed-cost helper; HS-13 deletes the script) and the client's four `parseMana` copies (HS-8).
- `tests/server/**`, `tests/fixtures/client_state/*.json.gz`, `tests/ai/core/**`, `tests/conftest.py`, `pytest.ini`.

## What is true now

Measured at `2851400b8` with the probes `probe_cost.py`, `probe_prep.py` and `probe_anchor.py` (in the wave-3 planning scratch folder `hd/w3/_plan/hs/`; the run's prompt gives the scratch root). Rebuild them from this description if you cannot read them.

- **Three prices.**
  - The human path (`hearthstone_turn.py:347-360`): the printed cost, replaced by `dynamic_cost` when the card has one, then `cost + amount` for **every** modifier, whatever its `card_type`. It spends no `uses_remaining`.
  - The legal list and `apply_hearthstone_action` (`hearthstone_legal_actions.py:446-467`, `_mana_cost`): the same base, then `cost - amount` for each modifier whose `card_type` is in the card's types, floored at the highest matching `floor`, then 0. After the play, `_consume_cost_modifiers` (`:470-480`, called at `:428`) spends one use of every matching modifier, including one the card's own effect just wrote.
  - The bot (`hearthstone_adapter.py:659-699`, spending at `:861-874`): the same rule as the legal list.
- **The convention the paths disagree on.** The legal list and the bot read `card_type` as a `CardType` and a positive `amount` as a discount. `make_cost_reduction_aura` documents the same ("positive = reduce, negative = increase", `interceptor_helpers.py:3804`). The human path adds `amount` and ignores `card_type`, so every enum-convention writer acts with the wrong sign on every card type.
- **The six writers out of the convention or out of the zone:**
  - Mana Wraith (`classic.py:3400`, "ALL minions cost (1) more."): writes `{MINION, -1}` on every player when the card is created, in any zone.
  - Pint-Sized Summoner (`classic.py:3445`, "The first minion you play each turn costs (1) less."): writes `{MINION, +1, uses_remaining 1}` on its controller when created, in any zone, and again at each of its controller's turn starts while on the battlefield.
  - Void Anchor (`stormrift.py:1650`, "Enemy minions cost (1) more."): writes `{MINION, -1}` on each enemy when created, in any zone; its leave cleanup (`_register_leave_cleanup`, `stormrift.py:688-711`) removes it only once it has been on the battlefield and left.
  - Void Matrix (`riftclash.py:1074`, "Your spells cost (1) less."): on entering the battlefield writes `{"spell", -1}` (a string type, the human path's sign), guarded by a flag kept in its setup's closure (`:1084`, `:1093-1096`); removed only on `OBJECT_DESTROYED` (`:1108-1120`).
  - The Riftclash Throne (`riftclash.py:1256`, "Each turn's first spell costs (2) less."): at every `TURN_START` writes `{"spell", -2, uses_remaining 1, this_turn}` on the active seat (`:1308-1324`); its end-of-turn handler removes it (`:1284-1302`).
  - Rift Conflagration (`riftclash.py:1051-1060`, "Your next Hero Power this turn costs (0)."): writes `{"hero_power", -2, uses_remaining 1, this_turn}`. No path prices a hero power through `cost_modifiers`: `Game.use_hero_power` (`game.py:1097-1105`) and `HearthstoneModeAdapter.get_hero_power_cost` (`hs.py:134-141`) read the printed cost, and the legal list and the bot read `_mana_cost(...) or 2`.
- **Measured** (each a fresh two-seat game, the card created with `create_object`, the human path called as `game.turn_manager._execute_human_card_play`):

  | Case | Human path | Legal list and bot |
  |---|---|---|
  | Sorcerer's Apprentice on the battlefield; Mana Wyrm (1) | refused with 1 mana; cast with 2, spending 2 | 1 |
  | Preparation cast; Fireball (4), Chillwind Yeti (4) | Fireball refused with 4 mana, cast with 7, spending 7; the modifier stays all turn | Fireball 1, Yeti 4 when the modifier is written by hand; after Preparation is cast through `_execute_card_play` or the bot's `_execute_card_play`, the modifier is gone and Fireball costs 4 |
  | Throne on the battlefield, `TURN_START` for the seat | a Yeti cast with 2 mana, then a second Yeti with 2 mana; the modifier is never spent | Fireball 4, Yeti 4 |
  | Void Matrix cast by a human, then returned to the hand, then replayed | every card 1 less; after the return the modifier stays; after the replay there are two | Fireball 4, Yeti 4 |
  | Mana Wraith in a library or hand | (not run) | every Yeti 5, both seats |
  | Pint-Sized Summoner in a library or hand | (not run) | its controller's Yeti 3 |
  | Void Anchor in the bot's library | the human casts Yeti and Fireball (both 4) with 3 mana | the human's Yeti 5 |
  | Rift Conflagration cast | the modifier is written; the hero power is refused with 1 mana | hero power 2 |

## Change

Reproduce first, write the tests before the source change, then change the source in separate commits. Commit each green step at once.

### Step 0. Reproduce at the base

Before any edit, rebuild the table above (or run the probes) and keep the output in your scratch folder. Every row must reproduce. Also run the Hearthstone domain and the two other files your change can reach, and keep the per-test outcomes (`-rA`, or a JUnit file): `scripts/ci_quick.sh --base <wave base> --plan hearthstone` prints the domain's pytest arguments (about 160 files: `tests/hearthstone/**`, `tests/test_hearthstone*.py`, `tests/test_hs_*.py`, `tests/test_riftclash_*.py`, `tests/test_stormrift*.py`, `tests/test_frierenrift_*.py`, `tests/ai/hearthstone/test_puzzles.py`, the hero-power, weapon and keyword files and `tests/test_server_hearthstone_match_create.py`); run `PYTHONPATH=. python3 -m pytest -p no:cacheprovider <those arguments> tests/test_zone_gating.py tests/test_mtg_engine_rules.py`.

### Step 1. Tests first

New file `tests/test_hearthstone_cost.py`. Each test below must fail at the base (shown by PLAN §4.2's form) and pass at your head, except test 7, a guard that passes at both. Build games as `tests/test_zone_gating.py:103-118` does (`Game(mode="hearthstone")`, `setup_hearthstone_player`, `create_object` with a deep copy of the characteristics); set the turn order and the active seat as `tests/test_mtg_engine_rules.py:399-406` does. "Every path" means three prices or plays: the human path (`game.turn_manager._execute_human_card_play`), the legal list and `apply_hearthstone_action` (`legal_hearthstone_actions`, `_execute_card_play`), and the bot (`HearthstoneAIAdapter(difficulty="hard")._get_mana_cost` and its `_execute_card_play`).

1. `test_preparation_makes_the_next_spell_cost_3_less_on_every_path`. For each path: cast Preparation through that path, then Fireball costs 1 there (the human path casts it with 1 mana and leaves 0; the legal list offers it with 1 mana; the bot's `_get_mana_cost` is 1), a Chillwind Yeti costs 4, and once one spell has been cast a second Fireball costs 4.
2. `test_the_throne_discounts_each_turns_first_spell_only`. The Throne on the battlefield and a `TURN_START` for a seat: that seat's first spell costs 2 less on every path, its second spell costs its printed cost, and a minion costs its printed cost throughout (the human path cannot cast a Yeti with 2 mana). The other seat's first spell at its own turn start costs 2 less too ("each turn's").
3. `test_void_matrix_discounts_its_owners_spells_while_in_play`. On every path: spells 1 less, minions printed; the opponent's spells printed; after Void Matrix is returned to the hand, printed; after it is replayed, 1 less, not 2; after it is destroyed, printed.
4. `test_a_cost_aura_in_a_hand_or_library_changes_no_cost`. Void Anchor, Mana Wraith and Pint-Sized Summoner, each created in the hand and in the library of each seat: both seats' `cost_modifiers` stay empty, and a Yeti costs 4 for both seats on every path.
5. `test_cost_auras_on_the_battlefield`. Void Anchor: the enemy's minions cost 1 more, its owner's minions and the enemy's spells their printed cost. Mana Wraith: both seats' minions 1 more. Pint-Sized Summoner, on the battlefield at its controller's `TURN_START`: the first minion costs 1 less, the second its printed cost, and at the next turn start the first minion is 1 less again. Each change is gone once its card leaves the battlefield (returned to the hand, and destroyed).
6. `test_a_human_mage_with_an_apprentice_in_play_casts_mana_wyrm_with_one_mana`. The battlefield half of play-note break 2; ENG-ZONE's test covers the library half.
7. `test_hero_powers_stay_at_their_printed_cost_on_every_path`. A guard, not a regression test: after Rift Conflagration is cast, the legal list offers the hero power only with 2 mana, the bot prices it at 2, and `game.use_hero_power` refuses it with 1 mana. All three agree, so no path offers what the payment then refuses (see step 3, "Hero powers").
8. `test_every_cost_modifier_writer_uses_the_one_convention`. An AST scan of `src/cards/hearthstone/*.py`: every dict literal appended to, or assigned into, a `cost_modifiers` list names `card_type` as `CardType.<member>`, and every call of `make_cost_reduction_aura`, `add_one_shot_cost_reduction` or your aura helper passes `CardType.<member>` as the type. (The helpers take the type from their caller, so the call sites are what is checked.) At the base it lists the three string writers in `riftclash.py`: Rift Conflagration, Void Matrix and the Throne.
9. `test_the_three_paths_agree_on_every_served_card`. For every distinct card of the 15 served decks (`HEARTHSTONE_DECKS`, `decks.py:537`; `RIFTCLASH_DECKS`, `riftclash.py:1478`; `STORMRIFT_DECKS`, `stormrift.py:2634`; `FRIERENRIFT_DECKS`, `frierenrift.py:2370`), in the active seat's hand, under each of these states: no modifier; a Sorcerer's Apprentice on the battlefield; after Preparation; the Throne at a turn start; Void Matrix on the battlefield; an enemy Void Anchor on the battlefield; an enemy Mana Wraith on the battlefield; the seat's Pint-Sized Summoner at a turn start. Build each deck's game as a match of its variant does (its heroes, and its `install_<variant>_modifiers` for a variant deck), as `tests/ai/hearthstone/puzzle_setup.py`'s `build` does. Put one Chillwind Yeti on each side so targeted spells have a target. Then:
   - the bot's `_get_mana_cost` equals `effective_cost`;
   - a card the legal list offers with 10 mana is offered with exactly `effective_cost` mana and, when that is above 0, not with one less (a card the list never offers, for want of a target, is skipped and counted);
   - the human path refuses every card but a secret with one mana less than `effective_cost` (it stays in the hand and no mana is spent), and plays every minion and weapon with exactly `effective_cost` (it leaves the hand and exactly that much mana is spent). Spells are played on the human path with no target until HS-6, so their acceptance is proved by tests 1-3, not here; secrets have no human path until HS-6.

   Use one game per deck and state, and a fresh card object per check. Keep the test under 30 s and record its time. At the base it fails on the human path in every state but the first.

### Step 2. The one function, in its own commit

New module `src/engine/hearthstone_cost.py`. It imports from `src.engine.types` (and `src.engine.queries` if needed), never from `src.ai` or a card module. Names below are suggestions, except `effective_cost`, which is the plan's.

- **The convention**, stated in the module docstring: a cost modifier is a dict on `player.cost_modifiers` with `card_type` (a `CardType`), `amount` (positive lowers the cost, negative raises it), and optionally `floor`, `uses_remaining`, `duration` (`this_turn` modifiers are dropped at the end of the active seat's turn, `hearthstone_turn.py:484-490`), `id` and `source`.
- `printed_cost(card) -> int`: the sum of the `{n}` in `characteristics.mana_cost`, 0 when there is none.
- `effective_cost(card, player_id, state) -> int`: start from `printed_cost`, or from `card_def.dynamic_cost(card, state)` when the definition has one, with no broad `except` (a card whose `dynamic_cost` raises is a bug to see; test 9 runs every served card). Then subtract the `amount` of each of the player's modifiers whose `card_type` is in the card's types. A floor limits only how far the discounts go: the result is never below `min(base, highest matching floor)`, so Summoning Portal ("not less than (1)") leaves a 0-cost minion at 0 and a 2-cost minion at 1. Never below 0.
- The modifiers that priced a card, and spending them: each path takes the list of modifiers that applied **when it priced the card, before the card resolves**, and after a successful play spends one use of each of those with `uses_remaining`, removing one that reaches 0. A modifier the card's own effect writes (Preparation's) is never spent by that card. This is the fix for Preparation on the legal and bot paths.
- One aura helper for the HS cost auras, in the shape of `make_cost_reduction_aura` (`interceptor_helpers.py:3788-3884`, which stays): `cost_aura(obj, card_type, amount, *, seats, floor=0, first_each_turn=False, state)` with `seats` one of "you", "enemies", "all". It writes one modifier per seat named, with an id fixed per card, type and seat (so it is never written twice), only while `obj` is on the battlefield: at setup when `obj.zone` is the battlefield, on a `ZONE_CHANGE` into it, and removed on a `ZONE_CHANGE` out of it or an `OBJECT_DESTROYED`. With `first_each_turn`, the modifier carries `uses_remaining` 1 and duration `this_turn` and is written for a named seat at that seat's `TURN_START` (`hearthstone_turn.py:566-578` emits it with `payload["player"]`), not when the card enters, as the Throne does today.

Write the module's own unit tests into `tests/test_hearthstone_cost.py` (the floor rule, the spending rule, `seats`).

### Step 3. The three paths call it, in its own commit

- **Human path** (`hearthstone_turn.py:347-363`): price with `effective_cost`, refuse as today when mana is short, and after each successful payment (the minion branch `:380`, the spell branch `:398`, the weapon branch `:443`) spend the modifiers that priced the card. The spell branch resolves the spell before the card leaves the hand; take the priced list before `spell_effect` runs.
- **Legal list and `apply_hearthstone_action`** (`hearthstone_legal_actions.py`): `_legal_play_card_actions` (`:187`), `_legal_attune_actions` (`:245`), `_execute_card_play` (`:353`, and the spending at `:428`, which must spend the priced list, not every matching modifier) and `_private_hand_card_view` (`:579`) call the new module. Delete `_mana_cost` (`:446-467`) and `_consume_cost_modifiers` (`:470-480`).
- **Bot** (`hearthstone_adapter.py`): `_get_mana_cost` (`:659-699`) returns `effective_cost(card, player_id, state)` when it is given a state and a player, and the printed cost otherwise (as today for a call with no state; `tests/test_server_hearthstone_match_create.py:305` makes one, and that file is MTG-5's). Its spending block (`:861-874`) spends the priced list, taken before the spell resolves at `:773-776`.
- **Hero powers.** Every hero-power cost read stays at the printed cost this wave, because the payment, `Game.use_hero_power` (`game.py:1097-1105`), is in a file you do not own: `_legal_hero_power_actions` (`:259`) and the adapter's hero-power reads (`:1133`, `:1232`, `:1495`, `:1539`, `:1652`, each `self._get_mana_cost(hp_obj, ...) or 2`) read `printed_cost`. Rift Conflagration's modifier is still written, in the convention (step 4), and has no effect until HS-6 pays hero powers through `effective_cost` on every path. Test 7 guards that all three agree meanwhile. Report it for HS-6.

### Step 4. The cards, in its own commit

- **Void Matrix** (`riftclash.py:1074-1182`): its discount becomes the aura helper (`CardType.SPELL`, 1, seats "you"), or `make_cost_reduction_aura(obj, CardType.SPELL, 1, state=state)`; delete the closure flag, the ETB writer and the destroy-only remover. Keep "Can't attack" and the Frost Wraith token on each spell.
- **The Riftclash Throne** (`riftclash.py:1256-1392`): its discount becomes the aura helper (`CardType.SPELL`, 2, seats "all", `first_each_turn`); delete its own `TURN_START` writer and the modifier removal in its end-of-turn handler. Keep the end-of-turn draws for both seats and the three-turn return to hand.
- **Rift Conflagration** (`riftclash.py:1051-1060`): `{"card_type": CardType.HERO_POWER, "amount": 99, "uses_remaining": 1, "duration": "this_turn", "floor": 0}`, Kirin Tor Mage's way of writing "costs (0)" (`mage.py:146`).
- **Mana Wraith** (`classic.py:3400-3441`): the aura helper (`CardType.MINION`, -1, seats "all").
- **Pint-Sized Summoner** (`classic.py:3445-3500`): the aura helper (`CardType.MINION`, 1, seats "you", `first_each_turn`). Today it also discounts the turn it enters; after this step it does not (it is itself the first minion played that turn). Name this in the report.
- **Void Anchor** (`stormrift.py:1650-1705`): the aura helper (`CardType.MINION`, -1, seats "enemies"); keep its Rift Storm armor interceptor. `_register_leave_cleanup` (`stormrift.py:688-711`) keeps its other callers (`:737` among them); leave it as it is.
- No card text, stat or deck list changes.

### Step 5. Tests the change flips

Rerun step 0's pytest command. For each test whose outcome differs from step 0: if it asserted the old convention or a price the card's printed text contradicts, fix the test in a file you own (keep its id) and list it; otherwise your change is wrong. A flipped test in a file you do not own is listed in your report with the expectation it should now hold (PLAN §4.2); `tests/test_server_hearthstone_match_create.py` is MTG-5's.

### Step 6. The recording

Record the Hearthstone game to scratch (`python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hearthstone.head.json`) and compare it with `tests/fixtures/client_state/hearthstone.json.gz` using the recorder's `load_fixture` and `first_difference`. Expected, as a guess to check: unchanged. The recorded game is a human Warlock against a bot Rogue at medium; no card in its log writes a cost modifier (Preparation is in the Rogue deck, but the bot never cast it in the recorded game). If it changes, find the first differing snapshot, show its cause, name it in your report and list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]` as changed on purpose. Never run `--write` and never commit a fixture.

## Open items the planner gave this unit

- **Mana Wraith (`classic.py:3400`), Pint-Sized Summoner (`:3445`) and Void Anchor (`stormrift.py:1650`) write `player.cost_modifiers` in setup, so they change costs from the hand and the library** (PLAN §4.9 item 18, found by ENG-ZONE). Reproduce with step 0 (rows "Mana Wraith", "Pint-Sized Summoner", "Void Anchor"), then fix in step 4. Regression tests: step 1 tests 4 and 5. The plan's row places these cards at `:3401` and `:3446`; the functions start at `:3400` and `:3445`.
- **Found while writing this brief, inside the row's scope:** Preparation spends its own discount on the legal and bot paths (step 0, row "Preparation"); Void Matrix leaks after a return to the hand and doubles on a replay; a human facing the served Stormrift Cryomancer pays 1 less for every card from turn 1. Each is reproduced in step 0 and covered by step 1.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. Give each command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** PLAN §4.2's form: `git diff <base>..HEAD -- src/engine/hearthstone_turn.py src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py src/cards/hearthstone | git apply -R`, run `python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_cost.py`, then `git checkout -- src/engine/hearthstone_turn.py src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py src/cards/hearthstone` and confirm `git status --short` is clean. Leave the new module in place: nothing at the base imports it, so each regression test fails on the base's paths and cards, not on an import. Tests 1-6, 8 and 9 fail at the base (test 9 on the human path); test 7 and the module's own unit tests pass at both. Show both runs.
2. **The Hearthstone tests.** Step 0's pytest command at your head: every test has its step-0 outcome, apart from your new tests (passed) and the ids your report lists as flipped on purpose, each with its reason.
3. **The domain.** `scripts/ci_quick.sh --base <wave base> hearthstone`: it does not escalate to `full` (none of your files is shared), and its failures, if any, are the same ids as at your base.
4. **Nothing deleted has a caller.** `git grep -n -w -e _mana_cost -e _consume_cost_modifiers HEAD -- .claude .codex scripts prompts src frontend/src tests` shows only `src/ai/finance_adapter.py` (its own `_mana_cost`, another function). At the base it also lists `hearthstone_legal_actions.py:187, :245, :259, :353, :428, :446, :470, :579` and `tests/test_zone_gating.py:133, :138`. `git grep -n "cost_modifiers" -- src/engine/hearthstone_turn.py src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py` shows only the end-of-turn `this_turn` filter (`hearthstone_turn.py:484-490`); every other read goes through `src/engine/hearthstone_cost.py`.
5. **The puzzles.** `python3 -m pytest -q -p no:cacheprovider tests/ai/hearthstone/test_puzzles.py`: the same outcomes as at your base (82 passed and 3 xfailed at wave 2's integration). If a position's answer moved, fix the file (PLAN §4.2) and say how.
6. **Imports.** `python3 -c "import src.cards.hearthstone"` and `python3 -c "import src.server.main"` exit 0.
7. **The recording**, as in step 6.
8. **suite_diff** (PLAN §2.1, with the base files the run's prompt names): the only differences are your new ids (all passed) and the ids your report names as flipped on purpose. Rerun each differing id twice at the base and twice at your head; an id that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- Every card's text, stats, deck lists and the 15 decks (`tests/test_hearthstone_one_definition.py` passes unchanged).
- The price of every card under no modifier: printed, or its `dynamic_cost`.
- The six writers already in the convention (listed under "Do not touch").
- How the legacy bot decides, except through the prices it now sees.
- Hero-power costs on every path (until HS-6), the human path's missing secret branch and dropped spell targets (HS-6, HS-7).
- **Recordings** (PLAN §4.2): a deliberate change to how a game plays or what the server sends changes that game's recording. Record to scratch, check every difference, name each with its cause, and list the recording test's id as changed on purpose. The wave's integration re-records on the merged head; no unit commits a recording.

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names; its code equals `hd-bots` at `2851400b8`. Work in your own git worktree. In a sparse checkout, include `src tests scripts docs`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-3 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader), and keep no alias for a deleted name. Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process, and never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **New test files** are named so that `tests/conftest.py`'s table gives them their game (`tests/test_hearthstone*`), PLAN §4.2.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output; for each regression test, its base run and its head run.
- Step 0's table at the base, and the same table at your head.
- The one function as built: its module, its signatures, the convention as its docstring states it, and the aura helper's signature.
- Test 9's time, and the number of cards and states it covers.
- Every test id added, deleted, or whose outcome changed, with the reason; every test edited, with the reason; every flipped test in a file you do not own, with the expectation it should now hold.
- The Hearthstone recording: changed or unchanged; if changed, the first differing snapshot and its cause.
- For HS-6: the hero-power reads left at the printed cost (file and line), and Rift Conflagration's modifier waiting for `Game.use_hero_power` to price through `effective_cost`.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
