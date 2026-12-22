# MTG-6b: The cast path: Spree, warp, modal spells, lands from exile and the costs a person pays by hand

Wave 4. Runs beside MTG-7, MTG-18 and MTG-19 (disjoint files). Depends on MTG-5 and MTG-17 (wave 3), both merged on `hd-bots`. Later units that need it: MTG-9 (W5, the port, whose `apply` goes through this cast path), MTG-11 (W6, the bot, which plays these spells), and the unit that brings back Abrade, Archenemy's Charm and Get Out (PLAN §7). Plan: `docs/draft-door/PLAN.md` §4.7, row MTG-6b, and §4.10 items 37, 41 (the hand path's half), 44, 46, 65 and 67 (Tersa's land and Avarice), with the changes under "Scope against the plan's row". Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`).

## Goal

The owner asked for normal mechanics that work as printed and for the breaks a player meets to be fixed. A served Magic deck holds cards the cast path cannot carry out: Spree spells that are offered and do nothing, modal spells offered with nothing to target, a land its card lets you play from exile that you cannot play, and costs a person pays by hand that pick for them. This unit fixes the cast path, in `priority.py` and the mechanic modules beside it.

What a player or a caller sees when it is done:

- **Spree works.** Three Steps Ahead (Azorius ×4, Izzet ×1) and Insatiable Avarice (UB ×2) are offered when some choice of modes is affordable and has its targets, ask for their modes with each mode's cost and text as the label, take each chosen mode's targets as the spell is cast (CR 601.2c), and do what the chosen modes say. Today a mode row is blank (the options carry `text`, not `label`, `spree.py:642-645`), the options have no `id`, so picking one drops the spell (`mtg.play.md` break 6, lines 97-106), and Insatiable Avarice is offered and then refused "nothing happened" when no mode is affordable (MTG-5's report). Their census entries go.
- **A modal spell is offered only when it can be cast.** `_required_targets_exist` (`priority.py:2257-2283`) reads only a card's own `target_requirements`, so a `make_modal_resolve` spell whose every mode targets is offered with nothing to target. After: it is offered only when at least `min_modes` of its modes can have their targets. (Abrade, Archenemy's Charm and Get Out were cut for this, MTG-6; whether they come back is deck work, PLAN §7.)
- **A land you may play from exile can be played.** Tersa Lightshatter (Mono-Red ×2) exiles a card at random and says "You may play that card this turn"; a spell works, a land is never offered (`priority.py:1640-1668` offers land plays from the hand and, with a permission, the graveyard only). After: the land is offered, and Tersa's census entry goes.
- **Warp ends where the card says.** The engine offers the warp casts of Nova Hellkite (Mono-Red ×4) and Quantum Riddler (`priority.py:1302-1330`), and the Hellkite reaches the stack (PUZ-mtg). This unit checks the rest end to end: the warped permanent is exiled at the next end step (`priority.py:3381-3390`, `warp.py:175-271`), and it can be cast from exile later for its mana cost. It fixes what fails.
- **Costs a person pays by hand ask.** A hand-tapped "Tap an untapped permanent you control" (Gene Pollinator, Simic ×4) taps the first eligible permanent, a land included (`priority.py:2643-2645`), and "Tap an untapped creature" reads printed types (`casting_costs.py:549-568`). After: it asks which when there is a choice, and reads current types. Waterbend's "tap your artifacts and creatures to help" (Aang's Iceberg, Azorius ×4; The Unagi of Kyoshi Island, Jeskai ×1) is offered beside mana; today every waterbend cost is paid in mana (`bending.py:547-633`).
- **One reading of each rule.** `_has_flash` (`priority.py:2243-2255`) keeps its own parse of rules text beside `queries.printed_keywords`; the hand mana path re-parses a line's spend restriction (`priority.py:4397-4412`) instead of the ability's own `restriction`, which MTG-17 read with the permanent as its source. So hand-tapped Cavern of Souls, Secluded Courtyard and Eclipsed Realms mana admits no spell (MTG-17's report). `ActionValidator` (`priority.py:4781-4845`), which nothing calls, is deleted with its export.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §3.1 (the MTG row), §3.6 ("Best reading"), §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files"), §4.3 (rows `priority.py`/`mana.py`, `{stack,spree,warp,casting_costs,bending}.py`, `{planeswalker,cast_permission,mtg_legal_actions}.py`, `tests/test_mtg_deck_census.py`, `src/ai/__init__.py`/`src/engine/__init__.py`), §4.7 (rows MTG-5, MTG-6, MTG-17, MTG-6b, MTG-18, MTG-19, MTG-9, MTG-11), §4.9 items 47 and 59, §4.10 items 37, 41, 44, 46, 47, 65, 67 and the paragraph under the table, §7 (Abrade, Archenemy's Charm, Get Out).
- `docs/draft-door/games/mtg.play.md` breaks 6 and 7 (lines 97-109) and "Why a move was refused" (line 188).
- Wave-3 reports: `wave-3/reports/MTG-5.md` ("The answer contract as built", "The cost choices as built"; Insatiable Avarice under "Breaks for others"), `MTG-17.md` ("The mana reader as built", "`parse_spend_restriction` ... card by card", "Breaks for others"), `MTG-6.md` (round 2 item 1, "Kept", "How the cards were wired", "Breaks for others"), `INTEGRATION.md` ("MTG-6b", "Next owner of `src/engine/priority.py`", "Next owner of `src/engine/casting_costs.py`").
- `wave-2/reports/PUZ-mtg.md` (the warp finding).
- The code at `aeefe21f6`:
  - `src/engine/priority.py`: `get_legal_actions` `:1246` on (the hand casts `:1260-1300`, warp `:1302-1330`, cast from a zone `:1573-1631`, the target filter `:1633-1638`, land plays `:1640-1668`); `_graveyard_land_permission_active` `:2038`; `_can_cast` `:2198-2231`; `_has_flash` `:2243-2255`; `_required_targets_exist` `:2257-2283`; `_mana_ability_payable` `:2583-2600`; `_pay_text_mana_cost` `:2609-2653`; `_handle_cast_spell_sync` `:2863` on (warp `:2999-3007`, Spree `:3060-3098`, the stack item `:3305-3320`, the warp exile `:3381-3390`); `_ask_activation_cost` `:1156-1203` (MTG-5's model for asking a cost); `_handle_activate_registered_ability_sync` `:986` on; the hand mana path `:4363-4497` (the restriction re-parse `:4397-4412`); `_handle_play_land` `:4537` on; `ActionValidator` `:4781-4845`.
  - `src/engine/__init__.py:93`, `:213` (the `ActionValidator` export).
  - `src/engine/spree.py` whole (741 lines): `SpreeMode` `:107-170`, `compute_affordable_spree_modes` `:199-222`, `_normalize_picked_indices` `:259-284`, `make_spree_setup` `:287-330`, `_enumerate_legal_targets` `:333-399`, `_build_spree_target_choice` `:401-438`, `_resolve_spree_mode_chain` `:440-534`, `make_spree_resolve` `:536-621`, `open_spree_choice` `:624-707`.
  - `src/engine/warp.py` whole (312 lines).
  - `src/engine/cast_permission.py`: `_impulse_play_grant` `:203-237`, `query_cast_permission` `:239-312`, `is_castable_from_zone` `:314-325`.
  - `src/engine/casting_costs.py`: `eligible_battlefield_permanents` `:549-568`.
  - `src/engine/bending.py:497-633` (the waterbend marker and `make_waterbend_activated_ability`).
  - Read only: `src/engine/activated.py:526-635` (`can_pay_activation`, which takes an `effective_mana_cost`), `:637` on (`pay_activation_cost`, the same); `src/engine/mana.py:996-1011` (`summoning_sick`, MTG-19 changes its rule this wave), `:1469-1510` (`pay_cost`); `src/engine/queries.py:94-97` (`get_types`), `:130-165` (`PRINTED_KEYWORDS`, `printed_keywords`); `src/cards/interceptor_helpers.py:11392-11450` (`ModeSpec`, `make_modal_resolve`'s `mode_specs` and `min_modes`); `src/cards/tarkir_dragonstorm.py:3173-3230` (Tersa's exile and its `_playable_from_exile_*` flags); `src/cards/outlaws_thunder_junction.py:4985-5185`, `:7200-7214`, `:7476-7483` (the two Spree cards); `tests/test_mtg_deck_census.py` whole.

## Files you own

- `src/engine/priority.py`
- `src/engine/spree.py`, `src/engine/warp.py`, `src/engine/cast_permission.py`, `src/engine/casting_costs.py`, `src/engine/bending.py`
- `src/engine/__init__.py`: the two `ActionValidator` lines (`:93`, `:213`) only.
- `tests/test_mtg_deck_census.py`
- New: `tests/test_mtg_cast_path_w4.py`.
- Added by this brief (no wave-4 unit owns them; the mechanics they test are this unit's): `tests/test_spree.py`, `tests/test_phase5b_otj_spree_final.py`, `tests/test_warp_casting.py`, `tests/test_phase5b_waterbend.py` (only tests your change flips, rewritten to the rule); `tests/ai/mtg/puzzles.yaml` and `tests/ai/mtg/puzzle_setup.py` (W4's owner of the Magic puzzle files: a position your change moves, or one MTG-18 or MTG-19 reports, PLAN §4.2 "Puzzle files move with the change").
- Your report: `docs/draft-door/wave-4/reports/MTG-6b.md`.

## Scope against the plan's row

Each change was made by the writer of the four wave-4 Magic briefs, who checked the code for it. The coordinator is told in the return.

1. **Kicker and optional additional costs leave this unit for MTG-18, card-side.** Firebending Lesson and Consult the Star Charts ask for their kicker on their own `CAST`, and that prompt first sets `kicked = False` (`avatar_tla.py:5403`). A cast-path kicker here would set `kicked` and then the card's prompt, in MTG-18's file, would overwrite it and ask (and charge) again. MTG-18 fixes the served breaks with the same card-side helper: Burst Lightning's kicker, Analyze the Pollen's and Deadly Cover-Up's optional collect evidence. The cast-path offer waits for a unit that holds `priority.py` and the card files together: the wave-4 checker placed it on a new unit, MTG-20 (wave 5), with the census check for a served card's dead optional cost (Analyze the Pollen's and Deadly Cover-Up's went unseen); this unit adds no such check.
2. **Warp's client offer goes to MTG-7**, which owns the client. This unit does the engine's end-step exile and later cast.
3. **The hand path's `TAP` of a mana source carries `for_mana`** (the contract below), so Badgermole Cub hears a hand-tapped creature.
4. **Six test files are added** (above).

## The contracts with MTG-18 and MTG-19

Each contract is worded the same in every wave-4 Magic brief it concerns (MTG-6b, MTG-18, MTG-19). Build your half to its words; a change you need to one is reported, not made.

- **A creature tapped for mana.** A permanent tapped to pay its own mana ability's {T}, by hand or by auto-pay, is tapped by a `TAP` event whose payload holds `object_id` and `for_mana: True`, processed by the game's pipeline. A permanent tapped to pay another part of a cost (Gene Pollinator's "Tap an untapped permanent you control") gets a `TAP` event without `for_mana`. **Yours:** the hand path, `_pay_text_mana_cost`'s tap of the source (`priority.py:2617-2623`). MTG-19 does auto-pay; MTG-18 makes Badgermole Cub hear it.
- **Spree's shape.** `SpreeMode`'s fields stay as at `aeefe21f6` (`name, extra_cost, effect_fn, description, targets_required, target_kind, legal_targets_filter`), and `make_spree_setup` and `make_spree_resolve` keep their signatures. **Yours:** take each chosen mode's targets at cast from `targets_required`, `target_kind` and `legal_targets_filter`, and hand each `effect_fn(spell, state, targets)` its mode's targets as a list of ids, as today. MTG-18 corrects Three Steps Ahead's modes this wave in those fields, so your tests of the real card must not depend on its current modes (step 4).
- **`make_modal_resolve`'s modes.** **Yours:** read a modal spell's modes from its resolve's closure, the names `mode_specs` and `min_modes`, as `tests/test_mtg_deck_census.py:333-352` does. MTG-18 keeps both names.
- **`summoning_sick(obj, state)` keeps its name and signature.** MTG-19 changes its rule this wave; `_mana_ability_payable` (`priority.py:2592`) keeps calling it and does not copy it.

## Do not touch

- `src/engine/mana.py`, `activated.py`, `combat.py`, `turn_state.py`, `src/engine/pipeline/**`: MTG-19 this wave. `can_pay_activation` and `pay_activation_cost` take an `effective_mana_cost` (`activated.py:537`, `:645`); waterbend's help goes through that argument, not through an edit of `activated.py`.
- `src/engine/stack.py`, `src/cards/**` (every card file and `interceptor_helpers.py`), `tests/cards/mtg/*`, `tests/test_ward.py`, `tests/test_phase5b_spell_copy.py`: MTG-18 this wave. A card change you need goes to your report.
- `src/engine/game.py`, `mode_adapter.py` (HS-6), `src/engine/types.py` (no unit), `src/engine/queries.py`, `targeting.py`, `planeswalker.py`, `mtg_legal_actions.py`, `src/engine/pending_choice_helpers.py`: read only.
- `src/server/**` and every frontend file: MTG-7 this wave. `src/decks/*.py`: no deck changes this wave.
- Every other existing test file. A test your change flips is named in the report with its cause and the expectation it should now hold (PLAN §4.2).

## Change

Do the steps in this order. Commit each green step on its own.

### Step 0. Record the base and reproduce

At your base, before any edit:

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_priority_rules.py tests/test_mtg_engine_rules.py tests/test_mtg_engine_rules_w3.py tests/test_mtg_cost_choices.py tests/test_mtg_seat_choices.py tests/test_mtg_mana_rules.py tests/test_mtg_mana_pool.py tests/test_mtg_deck_census.py tests/test_spree.py tests/test_phase5b_otj_spree_final.py tests/test_phase5b_spell_copy.py tests/test_otj_rulings.py tests/test_warp_casting.py tests/test_edge_eternities_rulings.py tests/test_phase5b_waterbend.py tests/test_avatar_rulings.py tests/test_phase5b_altcost.py tests/test_any_color_mana.py tests/test_server_priority_window.py tests/cards/mtg tests/ai/mtg tests/server/test_client_state_snapshots.py` and keep the output (the neighbours list).
2. Record Magic: `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json`.
3. Run MTG-6's modal probe from the run's scratch folder (`<run-scratch>`, whose path the coordinator gives): `PYTHONPATH=.:tests/cards/mtg python3 <run-scratch>/hd/w3/MTG-6/r2/modal_probe.py`. At `aeefe21f6` it prints `Abrade offered: ['Cast Abrade']`, `Archenemy's Charm offered: ["Cast Archenemy's Charm"]`, `Get Out offered: ['Cast Get Out']` (with only basic lands on the battlefield) and `Iroh's Demonstration offered: [...]`.
4. Reproduce, with a short probe each (`tests/cards/mtg/mtg_card_kit.py`'s `Table` builds a game), and keep the output:
   - Three Steps Ahead in hand with three untapped Islands in the main phase: what `get_legal_actions` offers; then cast it, read the pending choice's options, and answer it with what the client would send (an option's `id`). Insatiable Avarice with three Swamps (one mode affordable) and with one Swamp (none): offered or not, and the answer (`(False, "Insatiable Avarice: nothing happened")` is MTG-5's refusal).
   - Nova Hellkite warped with three Mountains: on the stack, on the battlefield, then at the next end step (exiled or not), then on a later turn (offered from exile for its mana cost or not).
   - Tersa Lightshatter attacking with seven cards in the graveyard, the random card a land: is a `PLAY_LAND` offered for it that turn.
   - Gene Pollinator tapped by hand (`mana:0:U`) with a Forest and an untapped creature beside it: which permanent is tapped, and is anyone asked.
   - Aang's Iceberg's "Waterbend {3}" with two lands and two untapped creatures: offered or not.
   - Cavern of Souls (a chosen type set by hand on its state) tapped by hand for its green: does the mana pay for a creature spell of that type (MTG-17 says not).
   - `_has_flash` against `queries.printed_keywords` over every served card's text: list any card where they disagree.

### Step 1. Delete `ActionValidator` (no behaviour change)

Grep first: `git grep -n "ActionValidator" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md` prints only `src/engine/__init__.py:93`, `:213` and `src/engine/priority.py:4781` at `aeefe21f6`. Delete the class and the two export lines. Proof for this step: the grep prints nothing; `python3 -c "import src.engine; import src.server.main"` exits 0; the neighbours list passes as at the base.

### Step 2. One reading of flash and of a hand-tapped land's restriction

1. `_has_flash` (`:2243-2255`) returns whether `'flash' in printed_keywords(text)` or `has_ability(card, 'flash', state)`. If step 0.4's comparison found a served card where they disagree, say which and why the printed-keyword reading is right for it.
2. In the hand mana path (`:4397-4412`), use the `ManaAbility`'s own `restriction` and `restriction_text` (MTG-17 reads them with the permanent as the source, its report "The mana reader as built"), and delete the line re-parse and the card-text fallback.

Regression tests (`tests/test_mtg_cast_path_w4.py`): a card that prints Flash is offered at instant speed and one that does not is not (a guard: both hold at the base; say so); Cavern of Souls, its chosen type set, tapped by hand for green pays for a creature spell of that type and not for one of another type (fails at the base).

### Step 3. A modal spell is offered only when it can be cast

In `_required_targets_exist` (`:2257-2283`): for a spell whose `resolve` is a `make_modal_resolve` closure (read `mode_specs` and `min_modes` from `inspect.getclosurevars(resolve).nonlocals`, in one small function with a docstring that names the census's reader of the same names), count the modes that can be chosen: a mode with no target requirement, or one whose requirements each have `min_targets()` legal targets (walk them as the function does for a card's own requirements). The spell is offered only when that count is at least `min_modes`. A spell with its own `target_requirements` is checked as today.

Regression tests, each failing at the base: with only basic lands on the battlefield, Abrade, Archenemy's Charm and Get Out (cut from the decks; their definitions and tests remain) are not offered; with a legal target for one mode, each is offered; Iroh's Demonstration (served; one untargeted mode) is offered with nothing to target (a guard). `modal_probe.py` prints `[]` for the first three at your head.

### Step 4. Spree as printed

1. **Labels and ids.** `open_spree_choice`'s options (`spree.py:642-645`) carry an `id` (the mode's index as a string) and a `label` (the mode's cost and its text, `SpreeMode.label()` at `:161-166`, or shorter if it reads better), and keep `index`. `_normalize_picked_indices` (`:259-284`) already reads a string id.
2. **Offered only when castable.** In `get_legal_actions`, a Spree card is offered only when its base cost plus the cost of at least `min_modes` modes is affordable and each of those modes can have its targets (a mode with `targets_required` > 0 needs that many legal targets from `legal_targets_filter`, or from `target_kind` through `_enumerate_legal_targets`, `:333-399`). The mode prompt lists only such modes.
3. **Targets at cast.** After the modes are chosen, ask each chosen mode's targets before the cost is paid (CR 601.2c), as the cast path asks a spell's own targets; record them with the chosen modes (`record_spree_choice`, `spree.py:240-245`, holds indices today; keep the targets beside them in `state.turn_data` or on the stack item, and say which). `make_spree_resolve` hands each mode's `effect_fn` its recorded targets and re-checks each against the mode's filter as it resolves: an illegal target does nothing (CR 608.2b), and a mode with no legal target left does nothing. The resolve-time prompt goes for a cast that recorded targets; keep it only for a spell resolved with no recorded choice (`spree.py:599-607`'s fallback), or delete the fallback if nothing reaches it and say so.
4. **The census.** In `tests/test_mtg_deck_census.py`, a Spree spell (`make_spree_resolve`'s modes, read from its closure as `modal_with_an_untargeted_mode` reads a modal spell's, or from the card definition's `_spree_modes`) is not `untargeted` when every mode whose description says "target" has `targets_required` > 0. Then delete the `KNOWN_GAPS` entries of Three Steps Ahead and Insatiable Avarice (`:387-388`). Add a census case that a Spree card whose targeted mode declares no target is still `untargeted`.

Regression tests, each failing at the base:

- On a test-built Spree card (two modes: one draws a card, one deals 2 damage to a target creature): its mode options carry `id` and `label`; with no creature on the battlefield only the draw mode is offered; choosing the damage mode asks its target before mana is paid, and the creature takes 2; a target that leaves before resolution takes nothing and the draw mode still happens.
- Insatiable Avarice (its modes are as printed): with four Swamps, choosing the search mode casts with no target and puts the card searched on top; choosing the draw mode asks a target player, who draws three and loses 3 life; with one Swamp it is not offered.
- Three Steps Ahead, mode-agnostic (MTG-18 corrects its modes this wave): with enough mana it is offered, every option is labelled, and a cast that chooses one mode needing no target reaches the stack and resolves that mode's `effect_fn`. Do not assert what the mode does.
- The census passes with the two entries gone.

Then rerun the Spree tests of the neighbours list (`tests/test_spree.py`, `tests/test_phase5b_otj_spree_final.py`): each test the move to cast-time targets flips is rewritten to the rule in those two files; a flip in `tests/test_phase5b_spell_copy.py` or `tests/test_otj_rulings.py` is reported (MTG-18 owns the first; the second has no owner).

### Step 5. Warp end to end

From step 0.4: if the warped permanent is not exiled at the next end step, or cannot be cast from exile later for its mana cost (`warp.py`'s module docstring, `:1-28`), fix the engine side (`priority.py:3381-3390`, `warp.py:175-302`); if both work, add the tests as guards and say so. Regression tests (or guards): a warped Nova Hellkite is exiled at the next end step; on a later turn it is offered from exile for its mana cost and not its warp cost; a Hellkite cast for its mana cost is not exiled.

### Step 6. A land you may play from exile

In the land-play part of `get_legal_actions` (`:1640-1668`): for the player, also offer each land in exile that a permission lets them play now: the impulse flags Tersa sets (`_playable_from_exile_by` and `_playable_from_exile_through_turn`, read by `cast_permission._impulse_play_grant`, `:203-237`) and a `make_castable_from_zone` permission for a land (`query_cast_permission`, `:239-312`). A land play still needs a land play left (`_can_play_land`). `_handle_play_land` (`:4537` on) accepts a land in exile under the same check and moves it from exile. Then delete Tersa's `KNOWN_GAPS` entry (`tests/test_mtg_deck_census.py:383`).

Regression tests, each failing at the base: a land Tersa's attack exiles is offered as a land play that turn and can be played; it is not offered the next turn; with the turn's land play used it is not offered. The census passes with the entry gone.

### Step 7. Costs a person pays by hand ask

1. **Which permanent to tap.** In the hand mana path, when a "Tap an untapped <type> you control" step has more candidates than it needs, ask the controller which, before any part of the cost is paid, and produce the mana once answered: follow MTG-5's `_ask_activation_cost` (`:1156-1203`, the answer re-enters the action with `cost_picks`), and pay the picked permanents in `_pay_text_mana_cost` (`:2643-2645` takes the first today). Exactly as many candidates as needed are tapped without asking. A bot seat answers through `heuristic_pick` (MTG-5's `_bot_cost_pick` rule).
2. **Current types.** `eligible_battlefield_permanents` (`casting_costs.py:549-568`) reads `queries.get_types(obj, ctx.state)`, not `obj.characteristics.types`, so a land animated this turn is a creature for "Tap an untapped creature you control", and every spell additional cost that calls it reads current types too (name each caller in the report).
3. **The contract.** The source's own `TAP` in `_pay_text_mana_cost` (`:2617-2623`) carries `for_mana: True`; the cost taps do not.

Regression tests, each failing at the base: Gene Pollinator tapped by hand with a Forest and an untapped creature beside it asks which, and taps the one chosen; with only one candidate it asks nothing; a land animated this turn can be tapped for Springleaf Drum's "Tap an untapped creature you control"; the source's `TAP` event carries `for_mana` and the cost tap does not.

### Step 8. Waterbend's help

"While paying a waterbend cost, you can tap your untapped artifacts and creatures. Each one pays for {1}." In `bending.py`, mark an ability made by `make_waterbend_activated_ability` as a waterbend one in a way `priority.py` reads (for example an attribute on the descriptor it returns; `activated.py` is not yours). In `priority.py`:

- **Offer.** For a waterbend ability, the affordability check passes `can_pay_activation` an `effective_mana_cost` lowered by one generic for each untapped artifact or creature its controller controls (the source too, unless its own cost taps it; generic mana only).
- **Pay.** Before paying, ask which artifacts and creatures help (any number up to the generic part; none is a valid answer; a bot seat helps with what auto-pay cannot tap for mana first), tap them (`TAP` events without `for_mana`), and pay the rest with `pay_activation_cost(..., effective_mana_cost=<the rest>)`.
- Keep the waterbend marker event (`bending.py:497-515`); its amount is the amount paid in total.

Regression tests, each failing at the base: Aang's Iceberg's Waterbend {3} with one land and two untapped creatures is offered, asks which creatures help, taps both and one land, and resolves; with no artifact or creature it needs three mana. The Unagi's ward cost is not an activated ability and stays mana-only this wave (MTG-18's ward helper); say so.

## Open items the planner gave this unit

Each was found in wave 2 or 3 (PLAN §4.9, §4.10). Reproduce it first (step 0), then fix it.

| # | Item | Step |
|---|---|---|
| §4.9 47 | `priority._has_flash` keeps its own parse | 2.1 |
| §4.9 59 | MTG-6b's premise is false: warp is already offered (row restated: the end-step exile and the client's offer; the client's half is MTG-7's) | 5 |
| §4.10 37 | `ActionValidator` is unused but exported | 1 |
| §4.10 41 | A hand-tapped "Tap an untapped permanent" taps the first one (the hand path and `casting_costs.py`; auto-pay is MTG-19's) | 7 |
| §4.10 44 | Tersa Lightshatter and Cori Mountain Monastery need a land play from exile (the Monastery is cut, MTG-6) | 6 |
| §4.10 46 | A modal spell whose every mode targets is offered with nothing to target | 3 |
| §4.10 47 | Kicker and optional additional costs are never offered | moved to MTG-18 (scope item 1) |
| §4.10 65 | Waterbend's taps are not offered | 8 |
| §4.10 67 | Tersa's land and Insatiable Avarice kept against MTG-6's brief (accepted) | 6, 4 |
| MTG-17 | The hand mana path re-parses a line's restriction | 2.2 |
| §3.1 | Spree uncastable; Spree modes shown as blank rows | 4 (the labels here; the modal's drawing is MTG-7's) |

## Proofs

Run from your worktree root with `PYTHONPATH=.` (add `:tests/cards/mtg` where a probe imports the kit). For each, give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** For each step, PLAN §4.2's form: `git diff <base>..HEAD -- <that step's source files> | git apply -R`, run its tests, then `git checkout -- <those files>`. Paste both runs, with the failing assertion of each base failure. A guard says so in its docstring.
2. **The census**: `python3 -m pytest -q -p no:cacheprovider tests/test_mtg_deck_census.py` passes, and `KNOWN_GAPS` holds no entry for Three Steps Ahead, Insatiable Avarice or Tersa Lightshatter. Badgermole Cub's and Sunspine Lynx's entries stay: MTG-19 and MTG-18 name them for the integration.
3. **The probes at your head**: `modal_probe.py` (`[]` for the three cut cards), and step 0.4's probes, each with its base and head output.
4. **No AI seat is refused.** Eight seeded bot-against-bot games through a `GameSession`, as MTG-5's proof 4 ran them (`<run-scratch>/hd/w3/MTG-5/bot_games.py`): Azorius Control against Mono-Red Aggro, UB against Simic Ouroboroid, seeds 1-4, the medium bot. Count the refusals per seat (zero), and how often each bot cast a Spree spell, a warped spell, a land from exile and a waterbend ability. These eight are the only games you run.
5. **The puzzles**: `python3 -m pytest -q -p no:cacheprovider tests/ai/mtg` gives the base's result, or each changed position is named with its cause and its fix in `puzzles.yaml` (Three Steps Ahead is in a hand at `puzzles.yaml:95`).
6. **Nothing deleted has a caller**: the step-1 grep prints nothing.
7. `python3 -c "import src.engine; import src.server.main"` exits 0.
8. `scripts/ci_quick.sh --base <wave base> mtg` (PLAN §4.2). `priority.py` is shared, so it escalates, and it cannot exit 0 while the base's failures stand; show it green by suite_diff.
9. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>` with the base files the run's prompt names. Each difference is one of: your new ids, all passed; the ids you rewrote in your test files; the `[mtg]` recording, changed on purpose; any other id, named with its cause and the expectation it should now hold. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- MTG-5's answer contract (refusals with reasons, priority kept, the combat requests, the cost choices of registered abilities), MTG-17's mana reading and auto-pay, MTG-8's mana rules: `tests/test_mtg_cost_choices.py`, `tests/test_mtg_seat_choices.py`, `tests/test_mtg_engine_rules_w3.py`, `tests/test_mtg_mana_rules.py`, `tests/test_mtg_priority_rules.py` pass unchanged.
- A spell with its own `target_requirements` is offered and targeted as today; the graveyard cast options (flashback and the rest) as today.
- `SpreeMode`, `make_spree_setup`, `make_spree_resolve` and `open_spree_choice` keep their signatures (contract).
- `summoning_sick` is called, not copied.
- Every other game: the other nine recordings pass unchanged.

## Recordings

`tests/server/test_client_state_snapshots.py` compares each mode's client state, at every decision point of one seeded game, with `tests/fixtures/client_state/<mode>.json.gz`. This unit changes how Magic plays (Spree, modal offers, lands from exile, hand-paid costs), so:

1. Record Magic after each step that can change it (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.<step>.json`) and compare it with step 0's, every snapshot and every path. Name each difference with its cause and its step. Expected, as a guess to check: the recorded game deals UB to both seats, and its scripted human's cast of Insatiable Avarice was refused "nothing happened" in wave 3 (MTG-5's report), so step 4 changes the game from that point (Avarice is now not offered, or offered and castable); step 2's restriction change touches no UB land.
2. Run all ten recording tests at your head: every mode but Magic passes.
3. Do not commit a recording. List `test_client_state_matches_recording[mtg]` as changed on purpose; the wave's integration re-records once on the merged head (PLAN §4.2). MTG-7, MTG-18 and MTG-19 change it too.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names (`hd-bots` at `aeefe21f6` when this brief was written). Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process; proof 4's eight games are the only games you run. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion unless this brief names it as allowed. Report it.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- The step-0.4 probes, base beside head.
- Spree as built: the option shape (`id`, `label`, `index`), where the cast-time targets are recorded, how the resolve re-checks them, and what happened to the resolve-time prompt.
- The modal check as built: the closure names read, and the census cases.
- Waterbend as built: how an ability is marked, the offer's lowered cost, the helper choice and the bot's pick.
- The callers of `eligible_battlefield_permanents` that now read current types.
- Every test id added, deleted or changed in outcome, with the reason and the expectation it should now hold.
- Each difference in the Magic recording, with its cause and its step; the other nine recordings' result; each puzzle position changed.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include, for the wave's integration: the end-to-end check of Three Steps Ahead's corrected modes (MTG-18) cast with this unit's cast-time targets; Badgermole Cub hand-tapped with MTG-18's card half; and, for the coordinator, the cast-path kicker (scope item 1).
