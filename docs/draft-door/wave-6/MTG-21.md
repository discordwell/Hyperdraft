# MTG-21: Magic rules and served cards a person meets wrong: a planeswalker's death, illegal blocks, targets chosen as a spell is cast, and three cards that do less than they print

Wave 6, an early unit: cut from `hd-bots` at `910384974` (waves 1 to 5 merged with wave 5's closing and landing). It needs MTG-19 (wave 4: indestructible on every destroy path, the blocks against an attack on a planeswalker) and MTG-20 (wave 5: optional costs, Deadly Cover-Up's "any number of cards with that name"), both merged. It builds beside CORE-4, CORE-5, CATS-9, HS-8, HS-7b, PKM-7, YGO-6, YGO-14, CLK-6 and MC-6; no file is shared with any of them. The unit that builds on it: MTG-11 (wave 6, a late unit: the Magic bot, which owns `src/ai/mtg/*` and `tests/ai/mtg/*` and reads this unit's combat and planeswalker rules; see "Tests this unit flips"). Plan: `docs/draft-door/PLAN.md` §3.1 row MTG, §4.3 rows `src/engine/combat.py`, `src/engine/{planeswalker,...}.py`, the 15 real-set card files, `src/cards/interceptor_helpers.py` and `tests/test_mtg_deck_census.py`, §4.7 row MTG-21, §4.14 items 17 and 36. Brief written 2026-12-15. Every line number below was read at `910384974`.

## Goal

The owner asked for the breaks a player meets to be fixed and for "normal mechanics": a card does what it prints, and the rules of Magic hold. Wave 5 found Magic rules and served cards that do not (MTG-9, MTG-10), in files no other wave-6 unit holds. A person meets each of these in a served deck today:

- **A planeswalker dies twice, and a hit is lost.** Combat damage that takes Ugin, Eye of the Storms (Azorius Control) or Vivien Reid (Mono-Green Landfall) to 0 loyalty destroys it on the spot, with two `OBJECT_DESTROYED` events, and a second attacker's damage to it in the same step is lost, with its lifelink.
- **Blocks the rules forbid are accepted.** `CombatManager.check_blocks` takes one creature declared as the blocker of two attackers (it then deals its damage to both), a creature with "can't block", and a creature with shadow blocking one without shadow.
- **A target is asked twice, and the second answer wins.** Six served spells declare their target, so the cast asks for it, and then ask for a target again as they resolve, from every legal object, and act on the second answer: Lightning Helix and No More Lies (Murders at Karlov Manor), Get Lost and Bitter Triumph (Lost Caverns of Ixalan), The End and Disdainful Stroke (Wilds of Eldraine). CR 601.2c chooses targets as the spell is cast, and CR 608.2b checks them as it resolves.
- **Three served cards do less than they print.** Doomsday Excruciator (UB, 4 copies) never exiles the libraries ("each player exiles all but the bottom six cards of their library face down"); The End (Golgari Midrange) exiles its target only ("Simplified - just exile the target", `wilds_of_eldraine.py:2447`): no same-name search, no draw, and its cost reduction is unchecked; Get Lost's two Map tokens are created as plain objects, not tokens, with no ability.

What a player sees when it is done:

- A planeswalker that combat takes to 0 loyalty is destroyed once, at the state-based check after the damage step, and every hit declared at it in that step lands, with its lifelink.
- A block the rules forbid is refused with its reason, whichever seat declares it.
- Each of the six spells asks its target once, as it is cast, and hits that target; a spell whose target has left or become illegal by the time it resolves does nothing (Lightning Helix gains no life, Get Lost makes no Maps).
- Doomsday Excruciator, cast, leaves each library at its bottom six cards and the rest in exile face down. The End does all it prints. Get Lost's Maps are tokens with their ability.

What does not change: every other card, the server, the client, the bot (`src/ai/**`), the legacy bot's choices except where a rule above refuses them, and the cards' printed text.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN: §2.1 (the proof rule); §3.1 row MTG; §3.5 item 1 (a card's behaviour test, `text_sha`, `@covers`); §3.6 (normal mechanics); §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files", "Proof greps"); §4.3 (the rows named above); §4.7 rows MTG-11, MTG-13, MTG-21; §4.14 items 17 and 36; §7, the bullets on Magic cards no served deck holds (this unit fixes served cards only).
- Reports: `wave-5/reports/MTG-10.md` "Engine findings" (lines 156-165: findings 1 to 4 with their probes) and "As built", the engine departures (lines 89-95); `wave-5/reports/MTG-9.md` "What `legal` supplies with a cast, and what is still asked" (line 153) and "Breaks for others" (lines 242-250); `wave-5/reports/MTG-20.md` "As built", Deadly Cover-Up (line 124); `wave-5/reports/INTEGRATION.md` "Breaks for others", Magic (lines 168-180).
- The code at `910384974`:
  - `src/engine/planeswalker.py`: the module docstring `:1-44` (it says the 0-loyalty check lives in the SBA loop); `make_planeswalker_setup` `:216-490`, above all the damage redirect `:292-339`, the damage marker `:342-385` (`PLANESWALKER_DAMAGED` and lifelink) and the zero-loyalty interceptor `:443-480` (`_sba_filter` `:451-455` hears both `COUNTER_REMOVED` and `PLANESWALKER_DAMAGED`); `planeswalkers_with_zero_loyalty` `:493`.
  - `src/engine/turn.py:825-850` (`check_planeswalker_zero_loyalty_sbas`); `src/engine/priority.py:5112` (`_check_state_based_actions`, which calls it at `:5180`); `src/engine/game.py:399-470` (`check_state_based_actions`, which calls it at `:467`).
  - `src/engine/combat.py`: `_declare_blockers_step` `:238-294` (`check_blocks` at `:272`), `_combat_damage_step` `:305-351` (a priority loop, with its state-based check, after each damage step), `_deal_combat_damage` `:358`, `_get_legal_blockers` `:548-577` (tapped and `cant_block` excluded, `:567-572`), `check_blocks` `:579-606`, `_block_refusal` `:608-643` (shadow `:637-639` reads the attacker only).
  - The callers of `check_blocks` and `_block_refusal` (read only): `src/server/session.py:2003-2046` (a person's block request and its validator), `src/ai/mtg/port.py:378-384`, `:733-751`, `:885-906`, `src/ai/mtg/registry.py:115-121`.
  - `src/engine/stack.py:440-470` (a spell's targets checked at resolution; no legal target counters it, `no_legal_targets`); `src/engine/spell_resolve.py:69-90` (`_flatten_targets`, `_first_target`).
  - The six spells: `src/cards/murders_karlov_manor.py` No More Lies `:2807-2850` and Lightning Helix `:2952-3012` (definition `:8831-8838`); `src/cards/lost_caverns_ixalan.py` Get Lost `:2150-2235` (definition `:5181-5192`) and Bitter Triumph `:5929-6006` (definition `:6008`); `src/cards/wilds_of_eldraine.py` Disdainful Stroke `:2239-2283` and The End `:2437-2482` (definition `:7514-7524`).
  - Doomsday Excruciator: `src/cards/duskmourn.py:594-598` (its setup: the upkeep draw only) and `:7093-7101`; an "if it was cast" enters trigger: `src/cards/lost_caverns_ixalan.py:892-905` (`was_cast` in the `ZONE_CHANGE` payload); `src/engine/pipeline/handlers/zone.py:809-845` (`_handle_exile`, which sets no face-down state); `src/engine/face_down.py:58-61` (`is_face_down`); `src/ai/mtg/port.py:1120-1133` (the port's redeal deals the opponent's face-down exiled cards).
  - Deadly Cover-Up's same-name search (MTG-20): `src/cards/murders_karlov_manor.py:3985-4070`. A self cost reduction: `src/cards/interceptor_helpers.py:810` (`make_cost_reduction(..., self_only=True)`), used at `src/cards/foundations.py:6998`. `treasure_token` `src/cards/interceptor_helpers.py:6189` (a token maker whose token carries its ability, MTG-20).
  - `tests/test_mtg_deck_census.py`: the docstring `:1-116`, `optional_cost_offered` `:371-393` (its table), `computed_gaps` `:444`, `KNOWN_GAPS` `:452`, `GAP_KINDS` `:457`.
  - `tests/cards/mtg/mtg_card_kit.py` (the table) and `tests/cards/mtg/test_mtg_cards_duskmourn.py` (a card test's form: `@card_test`, `text_sha`, `@covers`); `tests/cards/mtg/test_mtg_card_tests_match_their_text.py`.
  - `tests/test_planeswalker.py:344-405` and `tests/test_planeswalker_deep.py:199-224` (tests that call the zero-loyalty check themselves).
  - `tests/ai/mtg/test_combat_differential.py:196-210` (block legality against the engine, both ways) and `:440-460` (the planeswalker cases); `src/ai/mtg/combat.py:59-72` (the engine departures the model follows).

## Files you own

- `src/engine/planeswalker.py`.
- `src/engine/combat.py`: `check_blocks` and `_block_refusal` only.
- `src/cards/murders_karlov_manor.py`: Lightning Helix and No More Lies.
- `src/cards/lost_caverns_ixalan.py`: Get Lost (with its Maps) and Bitter Triumph.
- `src/cards/wilds_of_eldraine.py`: The End and Disdainful Stroke.
- `src/cards/duskmourn.py`: Doomsday Excruciator.
- `src/cards/interceptor_helpers.py`: only a helper one of these cards needs (a Map token maker beside `treasure_token`, say); nothing else in it.
- `tests/test_mtg_deck_census.py`: the new gap kind of step 3, its tests, and `KNOWN_GAPS` entries only if a step must leave a gap (named, with its reason).
- New `tests/test_mtg_engine_rules_w6.py`.
- In `tests/cards/mtg/`: these cards' tests in `test_mtg_cards_murders_karlov_manor.py`, `test_mtg_cards_lost_caverns_ixalan.py`, `test_mtg_cards_duskmourn.py`, and a new `test_mtg_cards_wilds_of_eldraine.py`, with its module added to `mtg_card_kit.py`'s `_REGISTRIES` if it is missing (it is there today).
- Your report: `docs/draft-door/wave-6/reports/MTG-21.md`.

## Scope against the plan's row

1. **Three more targeted spells.** The row names Lightning Helix, Get Lost and The End. A scan of the served cards (the brief writer's, at `910384974`: each served spell's `resolve` that calls `create_target_choice`) finds three more with the same break, all served and all in this unit's files: No More Lies (Azorius, Jeskai), Bitter Triumph (Golgari, UB) and Disdainful Stroke (Simic). They take the same fix.
2. **A census rule for the class** (step 3). The owner's rule asks a regression test for a bug or its class. One census gap kind catches the next served spell that asks its target again as it resolves.
3. **The End's and Get Lost's printed text** (steps 5 and 6). Not in the row; found by the brief writer while reading their code. Both are served, a person meets them, and their code is this unit's. They come last: if the unit runs long, the report names the step left.
4. **Shadow.** The row's list of `check_blocks` faults includes the shadow creature blocking one without shadow. That is `_block_refusal`'s rule (`:637-639`), not `check_blocks`'s; both are this unit's.
5. **Not this unit's:** the empty-library loss with no `PLAYER_LOSES` (PKM-7, as `mode_adapter.py`'s owner this wave); the combat model's rules in `src/ai/mtg/combat.py` and its tests (MTG-11; see "Tests this unit flips"); the faces of the choices (MTG-14).

## Do not touch

- `src/engine/combat.py` beyond `check_blocks` and `_block_refusal`; `src/engine/priority.py`, `turn.py`, `game.py`, `stack.py`, every file under `src/engine/pipeline/` (`handlers/zone.py` is MC-6's this wave, `handlers/misc.py` HS-7b's), `src/engine/mode_adapter.py` (PKM-7's). A fix that needs one of them stops at that point and goes in your report with its probe.
- `src/ai/**` and `tests/ai/**` (MTG-11's this wave), `src/server/**`, `frontend/**`.
- Every other card in the four set files, and every other real-set or custom card file. A card's printed `text` (its `text_sha` is a card test's key).
- `tests/server/snapshot_recorder.py`, `tests/fixtures/**`: never commit a recording.
- `CLAUDE.md`.

## Change

Commit each green step on its own, in this order.

### Step 0. Reproduce at the base

Before any edit, write probes in your scratch folder and keep their output. MTG-10's probes (`check_blocks_probe.py`, `walker_probe.py`, `shadow_probe.py`) were in its scratch folder, which a reboot emptied on 2026-12-15; write your own from its report's numbers. Expect:

| Probe | At `910384974` (the brief writer's reading and MTG-10's run) |
|---|---|
| A 3/3 and then a 2/2 lifelink attack Vivien Reid at 3 loyalty, through `run_combat` with sync handlers | `COUNTER_REMOVED Vivien Reid 3`, `OBJECT_DESTROYED Vivien Reid zero_loyalty` twice, the 2/2's `DAMAGE` to it lost, attacker's life 20 |
| `check_blocks` with one 2/2 declared on two attacking 2/2s, then combat | accepted 2, refused 0; both attackers die (the blocker damaged both) |
| `check_blocks` with a creature that has `cant_block` | accepted 1 |
| `_block_refusal` for a blocker with shadow and an attacker without | `None` |
| Whether a served seat can declare either illegal block: a person (`session.py:2003-2046`) and the legacy bot (`AIEngine.get_block_declarations` in 36 seeded legacy games through `src/ai/mtg/registry.py`) | the person cannot (the session offers only `_get_legal_blockers` pairs `_block_refusal` takes, and its validator refuses a blocker twice); for the legacy bot, count what it declares and report it |
| Each of the six spells cast through `mtg_card_kit.Table` with its target | resolution opens a `target_with_callback` choice over every legal object, and the effect follows that second answer. The brief writer ran it for Lightning Helix (`<scratch>/hd/w6/_plan/mtg/helix_probe.py`): cast at an opposing Bear Cub, resolution asked `target_with_callback` over 4 options (both players, both Bear Cubs); answered with the first option, the Bear Cub took 0 damage |
| Lightning Helix cast at a creature that leaves the battlefield before it resolves | the stack finds the chosen target illegal and counters the spell (`stack.py:459-467`, `no_legal_targets`), so nothing happens at the base either: this case is a guard, kept so the fix does not lose it |
| Doomsday Excruciator cast with 20 cards in each library | each library still holds 20; nothing exiled |
| The End at a Grizzly Bears with a second Grizzly Bears in its controller's hand and graveyard | only the target is exiled; nothing drawn |
| The End's cost with its caster at 5 life | report what `can_cast` reads (it has no setup, so a guess: no reduction) |
| Get Lost destroying a creature | two objects named "Map Token", `is_token` False, no ability offered to their controller |

Run `ruff check --select F --output-format concise` on each Python file you will edit and keep the counts. Record Magic to scratch: `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json`.

### Step 1. A planeswalker dies once, at the state-based check (`src/engine/planeswalker.py`)

1. The zero-loyalty interceptor (`:443-480`) destroys the planeswalker as a `REACT` on each `COUNTER_REMOVED` and each `PLANESWALKER_DAMAGED` that names it. One hit fires both, so it is destroyed twice; and it is destroyed in the middle of the damage step, so a later hit in that step finds it gone.
2. The rule (CR 704.5i, 510.2): combat damage is dealt at once, and a planeswalker with 0 loyalty is put into its owner's graveyard by the state-based check that follows. The engine already runs that check: `check_planeswalker_zero_loyalty_sbas` (`turn.py:831`), from the priority loop's `_check_state_based_actions` (`priority.py:5180`), which `_combat_damage_step` runs after each damage step (`combat.py:325-328`, `:347-349`), and from `Game.check_state_based_actions` (`game.py:467`). So the destroy waits for that check: the interceptor goes, or keeps no destroy of its own. Fix the module docstring and `make_planeswalker_setup`'s docstring to say so.
3. A hit on a planeswalker already at 0 loyalty in the same step is still damage dealt: its `COUNTER_REMOVED` removes what is left (nothing), and its lifelink gains the full amount (CR 702.15b, CR 120.3c). Read the counter handler's floor at 0 and keep it.
4. Reproduce, then decide on evidence, whether a loyalty ability's cost that takes a planeswalker to 0 still destroys it before the ability resolves (CR: the check runs before the ability resolves; the ability resolves all the same). Report what the engine does.
5. **Tests** in `tests/test_mtg_engine_rules_w6.py` (each regression test fails at the base):
   - Two attackers at Vivien Reid with 3 loyalty, a 3/3 declared first and a 2/2 lifelink second: one `OBJECT_DESTROYED` with reason `zero_loyalty`, Vivien Reid in the graveyard after the step, and the attacker's controller at 22 (the 2/2's damage landed). This is the row's "destroyed once, and the second attacker's damage goes where it was assigned".
   - A served planeswalker (Ugin, Eye of the Storms) dealt 7 combat damage at 7 loyalty by one attacker: one destroy (the double destroy alone).
   - A guard (says so in its docstring): a planeswalker whose loyalty an ability's cost takes to 0 is in the graveyard after the next state-based check.
   - `tests/test_planeswalker.py` and `tests/test_planeswalker_deep.py` pass unchanged.

### Step 2. Blocks the rules forbid are refused (`src/engine/combat.py`, `check_blocks`, `_block_refusal`)

1. `_block_refusal` refuses, each with a reason a player can be shown, in the words the file already uses:
   - a blocker with "can't block" (`has_ability(blocker, 'cant_block', ...)`, as `_get_legal_blockers` reads it at `:571`): "{name} can't block";
   - a blocker with shadow on an attacker without it (CR 702.28b): "{name} has shadow: it can block only a creature with shadow".
2. `check_blocks` refuses a second declaration of one blocker (CR 509.1a): "{name} can block only one attacker", the session validator's words (`session.py:2034`). No served creature can block more than one attacker; check that with a grep of the served cards' text for "block an additional" and say what you found.
3. The order in `check_blocks` stays: each pair, then the one-blocker rule, then menace, so a refused pair never counts toward menace.
4. **Tests** in `tests/test_mtg_engine_rules_w6.py`: one creature declared on two attackers is refused with its reason and blocks one; a "can't block" creature is refused with its reason; a shadow blocker on a creature without shadow is refused with its reason; guards: a shadow blocker on a shadow attacker is taken, and `tests/test_mtg_combat_rules.py` and `tests/test_keywords_from_text.py` pass unchanged.

### Step 3. Targets are chosen as the spell is cast (the six spells; the census)

1. Each of the six spells' `resolve(targets, state)` acts on the targets the cast chose, which the stack hands it after checking them (`stack.py:445-470`), and opens no target choice. A spell whose every target is illegal at resolution is countered by the stack (`no_legal_targets`) and does nothing: Lightning Helix gains no life (CR 608.2b), Get Lost makes no Maps.
   - Lightning Helix: 3 damage to the target and 3 life for the caster.
   - No More Lies: counter the target spell unless its controller pays {3}, exiled if countered this way. The "pay {3}?" question to the spell's controller is not a target; it stays.
   - Get Lost: destroy the target creature, enchantment or planeswalker; its controller creates two Maps (step 6 makes them real).
   - Bitter Triumph: destroy the target creature or planeswalker. Its additional cost (discard a card or pay 3 life) stays where it is paid, on the cast.
   - The End: exile the target creature or planeswalker (step 5 adds the rest of its text).
   - Disdainful Stroke: counter the target spell with mana value 4 or greater. Read its target filter: `target_requirements` must say "mana value 4 or greater", or the cast offers spells the resolve refuses.
   - Each one's caster is the spell's controller (`_get_spell_and_caster`, or the stack item's), never `state.active_player`.
2. A handler of the old choice that nothing calls any more is deleted; keep a function the new `resolve` calls. Each deleted name is listed in the report, with proof 6's grep.
3. **The census, a gap kind for the class.** In `tests/test_mtg_deck_census.py`, a new kind (name it, say `target_at_resolution`), in `GAP_KINDS`: a served instant or sorcery with `target_requirements` that, cast with a legal choice of its targets on a fixed table and resolved, opens a pending choice of type `target` or `target_with_callback` whose options are objects or players of the kind its requirements target. Use `optional_cost_offered`'s table (`:371-393`) or one like it, and give the spell a legal target there. Write the rule into the docstring's list of gaps. A choice that is not a target (No More Lies' "pay {3}?", a discard, a search) is not the gap.
4. **Tests:**
   - card tests (step 7) for each of the six: the cast's target is the one hit, and the cast asks no second target;
   - in `tests/test_mtg_engine_rules_w6.py`: Lightning Helix cast at a creature that then leaves the battlefield does nothing, and its caster's life is unchanged (a guard: the base does this too, and the docstring says so);
   - in the census: the new kind computes no gap for any served card at your head; a planted copy of Lightning Helix's base `resolve` (a test-local card whose resolve opens a target choice) has the gap; a spell whose resolve asks only "pay {3}?" does not.

### Step 4. Doomsday Excruciator exiles all but the bottom six (`src/cards/duskmourn.py`)

1. "When this creature enters, if it was cast, each player exiles all but the bottom six cards of their library face down." An enters trigger that reads `was_cast` in the `ZONE_CHANGE` payload, as Geological Appraiser does (`lost_caverns_ixalan.py:892-898`); check first that a cast creature's entry carries `was_cast` and one put onto the battlefield another way does not.
2. Which end of a library's `objects` list is its top: read `pipeline/handlers/draw.py`'s draw and say. Each player's cards other than the bottom six go to exile, each with `obj.state.face_down` set, so `is_face_down` reads true and the port's redeal deals them as hidden cards (`port.py:1120-1133`). `_handle_exile` (`zone.py:809-845`) sets no face-down state and is MC-6's file this wave: set the flag from this card's own code (a `REACT` on the exile events this trigger emitted, say, or the trigger's effect), and if that cannot be done without `zone.py`, stop this step and report it with your probe.
3. A library of six or fewer cards loses nothing. The upkeep draw stays.
4. **Tests** (card test, step 7): cast, it leaves each library its bottom six, in order, and the rest in exile face down; put onto the battlefield by `create_object` (not cast), it exiles nothing; and, in `tests/test_mtg_engine_rules_w6.py`, a fork of the game after the exile, redealt for one seat with `src.ai.mtg.port.PORT.redeal`, keeps the other seat's exiled cards face down and in exile (reading `src.ai.mtg` is allowed; editing it is not).

### Step 5. The End does all it prints (`src/cards/wilds_of_eldraine.py`)

"This spell costs {2} less to cast if your life total is 5 or less. Exile target creature or planeswalker. Search its controller's graveyard, hand, and library for any number of cards with the same name as that permanent and exile them. That player shuffles, then draws a card for each card exiled from their hand this way."

1. After the target is exiled, its controller's cards with its name in their graveyard, hand and library are offered to The End's caster (min 0, max all), the chosen ones exiled, that library shuffled, and its owner draws one card per card exiled from their hand. MTG-20 built the same search for Deadly Cover-Up (`murders_karlov_manor.py:3985-4070`): share it if the two read alike (both files are yours), and a bot seat takes all.
2. The cost: reproduce whether it is applied; if not, a self cost reduction (`make_cost_reduction(..., self_only=True)` with a condition on the caster's life), checked from the hand (ENG-ZONE: a cost interceptor outside the battlefield applies to its own card).
3. **Tests** (card test): the target and its namesakes in hand and graveyard exiled, one card drawn for the one from hand; at 5 life it is offered with two lands' mana of the right colours, and at 6 it is not.

### Step 6. Get Lost's Maps are Map tokens (`src/cards/lost_caverns_ixalan.py`, a helper)

"Its controller creates two Map tokens. (They're artifacts with "{1}, {T}, Sacrifice this token: Target creature you control explores. Activate only as a sorcery.")"

1. Reproduce what Get Lost's two `OBJECT_CREATED` events make (`lost_caverns_ixalan.py:2175-2187`). A Map is a token (`is_token`), an artifact with subtype Map, with that ability. A maker beside `treasure_token` (`interceptor_helpers.py:6189`) whose token carries its ability, as MTG-20's Treasure does, is the suggested shape; only Get Lost calls it (the other Map makers in the file are unserved cards; §7).
2. Explore (CR 701.44): the engine has an `EXPLORE` event type and no handler. The Map's ability does it in its own effect: reveal the top card of the controller's library; a land goes to the hand; otherwise the creature gets a +1/+1 counter and its controller may put that card into the graveyard. If explore cannot be done within your files, the Maps still become tokens with the ability's cost, and the report says what is left.
3. **Tests** (card test): Get Lost makes two Map tokens for the destroyed creature's controller; a Map activated at sorcery speed with {1}, tapped and sacrificed, makes a creature explore (one case for a land on top, one for a nonland).

### Step 7. The card tests (`tests/cards/mtg/`)

Each of the cards above gets a behaviour test through `mtg_card_kit.Table`, registered with `@card_test(<module>, <name>, text_sha=...)` and `@covers(...)` for each sentence it proves, as `test_mtg_cards_duskmourn.py` does. `tests/cards/mtg/test_mtg_card_tests_match_their_text.py` then checks each `text_sha` and sentence. Every sentence of each card's text is covered by some test, Doomsday's "Flying" and "At the beginning of your upkeep, draw a card." included.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| Item | Found by | Step |
|---|---|---|
| §4.14 item 17: a planeswalker taken to 0 by combat damage is destroyed twice and a later hit is lost | MTG-10 (finding 4) | 1 |
| §4.14 item 17: Lightning Helix, Get Lost and The End take their target at resolution | MTG-9 | 3 |
| §4.14 item 17: Doomsday Excruciator's face-down exile is missing | MTG-9 | 4 |
| §4.14 item 36: `check_blocks` accepts illegal blocks; whether a served seat can declare such a block is reproduced first | MTG-10 (findings 1 to 3) | 0, 2 |
| §4.14 item 17: the empty-library loss writes no `PLAYER_LOSES` | MTG-9 | not this unit's: PKM-7 |

Found by the brief writer: No More Lies, Bitter Triumph and Disdainful Stroke ask their target again as they resolve (step 3); The End exiles only its target (step 5); Get Lost's Maps are not tokens and have no ability (step 6).

## Tests this unit flips in files it does not own

PLAN §4.2 ("Tests a deliberate change flips"): do not edit them. Name each in your report with its commit, its cause and the expectation it should now hold. MTG-11 (cut after this unit merges) owns `src/ai/mtg/*` and `tests/ai/mtg/*` and brings its combat model and tests to the engine you leave. The brief writer expects (a guess until your suite run):

- `tests/ai/mtg/test_combat_differential.py::test_step_zero_case_resolves_as_the_engine_does[a planeswalker a hit takes to 0 dies at once: the next attacker's lifelink hit on it is lost]`: the engine now gives life A 22 (step 1).
- Seeded cases of the same file's three random-position tests where a lifelink attacker hits a planeswalker another attacker took to 0 earlier in the step (MTG-10's seed 128 was one), and positions with a shadow blocker on an attacker without shadow, where the legality check (`:196-210`) compares `may_block` with `_block_refusal` both ways (step 2).
- `tests/ai/mtg/test_port.py::test_chance_cards_are_the_served_cards_whose_play_draws_searches_reveals_or_uses_the_rng`, if Doomsday's exile moves cards out of a library the way the census counts (`_from_library`, a `ZONE_CHANGE` from the library; step 4).
- The model's docstring `src/ai/mtg/combat.py:59-72` (departures 3 to 5) becomes false; say so for MTG-11.

## Proofs

Run each from your worktree root with `PYTHONPATH=.`; give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** PLAN §4.2's form: `git diff 910384974..HEAD -- <that step's source files> | git apply -R`, the test, then `git checkout -- <those files>` (show `git status` clean). Paste both runs for steps 1 to 6.
2. **The tests:** `python3 -m pytest -q -p no:cacheprovider tests/test_mtg_engine_rules_w6.py tests/cards/mtg tests/test_mtg_deck_census.py tests/test_planeswalker.py tests/test_planeswalker_deep.py tests/test_mtg_combat_rules.py tests/test_keywords_from_text.py tests/test_mtg_engine_rules_w5.py tests/test_mtg_end_to_end_w5.py` passes.
3. **The census:** `KNOWN_GAPS` holds no new entry, or each new one is named with its reason; the new kind's planted fault fails as step 3.4 says, shown on a scratch copy.
4. **Step 0's probe table, filled in again at your head**, beside the base's.
5. `python3 -c "import src.engine; import src.cards; import src.server.main"` exits 0.
6. **Nothing deleted has a caller.** For each function you delete, `git grep -n "<name>" -- src tests scripts .claude .codex prompts` prints nothing at your head. At the base the same grep prints only the definition and the one `callback_data['handler'] = ...` line in its own card file (the brief writer ran it for the six handlers: `_handle_lightning_helix_target`, `_handle_no_more_lies_target`, `_get_lost_execute`, `_bitter_triumph_execute`, `_the_end_execute`, `_disdainful_stroke_execute`).
7. **No new lint:** `ruff check --select F --output-format concise` on each edited file shows no finding step 0 did not.
8. **suite_diff** (PLAN §2.1) against the wave's base files, `<scratch>/hd/base6/base.xml` and `base_direct.txt`, made at `910384974` on the suite box (pytest's last line: `249 failed, 19894 passed, 223 skipped, 156 xfailed`). Make your head's the same way after your last commit: `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 <scratch>/hd/base6/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`. The only differences allowed: your new test ids, all passed; the ids of "Tests this unit flips" and any other id your change flips on purpose, each named with its cause; the Magic recording test if the recording changed (below). A differing id that changes between runs of one commit is flaky: rerun it twice at the base and twice at your head. `scripts/ci_quick.sh --base 910384974 mtg` escalates to the full suite (`src/cards/interceptor_helpers.py` and `src/engine/` are shared code), so suite_diff is the full run.

## What must not change

- The printed text of every card, so no `text_sha` moves.
- Every card other than the ones named; the engine outside `planeswalker.py`, `check_blocks` and `_block_refusal`.
- The person's block request (`session.py`): it already refuses the blocks step 2 makes the engine refuse; its answers stay as they are.
- `tests/test_planeswalker.py`, `tests/test_planeswalker_deep.py`, `tests/test_mtg_combat_rules.py`, `tests/test_keywords_from_text.py`, and every Magic test outside "Tests this unit flips", unchanged in outcome.

## Recordings

A change to how Magic plays changes its recording when the recorded game meets it. Record Magic to scratch at the base (step 0) and at your head (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.head.json`) and compare them. If they differ, check that each difference is one of this unit's changes (a target asked once, a planeswalker destroyed once, a refused block, Doomsday's exile), name each with its cause, and list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]` as changed on purpose. Do not commit a recording: the wave's integration re-records on the merged head (PLAN §4.2). Magic has no corpus yet.

## Rules every wave-6 unit follows

- **Base.** `910384974` on `hd-bots` (waves 1 to 5 merged), where this brief's line numbers were read. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff, on the suite box through `remote_suite.sh`. Start no tournament and no long-lived process; step 0's 36 legacy games run here at `nice -n 19`. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **suite_diff on one machine.** Compare a box run only with a box run.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Scratch files go in your folder under `<scratch>/hd/w6/MTG-21/` (make it; keep `notes.md` there and continue from it after an interruption), never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output; the base run beside the head run for every regression test.
- Step 0's probe table, at the base and at your head, the legacy bot's illegal blocks counted.
- As built: how a planeswalker now dies (what became of the zero-loyalty interceptor; the loyalty-cost case); the three block refusals and their words; each of the six spells' resolve and what it does with an illegal target; the census's new kind, its table and its planted faults; Doomsday's exile (which end is the top, how the face-down state is set); The End's search, draw and cost; the Map token and explore.
- Every test id added, changed in body or deleted, with the reason; every deleted function with its grep.
- "Tests this unit flips": each id with its commit, its cause and the expectation it should hold, for MTG-11.
- The Magic recording: equal, or each difference with its cause.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
