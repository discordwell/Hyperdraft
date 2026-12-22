# MTG-8 report: mana is right

*Written by the wave's closer on 2026-12-13, not by the unit.* The harness refused MTG-8's own write of this file ("Subagents should return findings as text"), so its branch holds only its six code commits. This report is put together from those commits and from the unit's return, as the wave-2 integration recorded it. Numbers and quoted output are the unit's own, measured at its head. `<scratch>` is `scratchpad/hd/w2/MTG-8` in the run's scratch folder.

Branch `hd-w2/MTG-8`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`, head `76ee9b6330fa8388099157e46a9e0b70a039b5f0`. Merged into `hd-w2-all` as `ef00122e1`.

## What changed for a player or caller

- **Every pool empties when a step or phase ends** (CR 500.4). `TurnManager._set_phase` and `_set_step` empty it, and the combat manager's steps go through `_set_step`. Only a Magic `ManaSystem` is emptied; Depths' charge system is left alone. Before, no code emptied a pool, so banked mana cast a seven-drop off two lands.
- **A land that taps for one of two colours adds the one chosen.** Restless Reef offers two actions: `mana:0:U`, "Activate Restless Reef: {T}: Add {U}.", adds only U, and `mana:0:B` adds only B. A plain `mana:0` on a choice line adds nothing and taps nothing. Only the first sentence of an effect is read as mana. "Any color" lines keep the {C} fallback.
- **Summoning sickness has one rule per path.** A creature that entered this turn is not offered mana: the offer asks `mana.summoning_sick` (entered at or after the turn began, no haste), the rule auto-pay uses. `run_turn` clears `obj.state.summoning_sickness` on the active player's permanents right after the turn-start stamp (CR 302.6), so registered {T} abilities such as Rhys the Redeemed's are offered from the controller's next turn. The server's `summoning_sickness` field reads False from then on.
- **Auto-pay reads the one mana reader.** It reads Verge clauses, counts every unit a source makes (Bloom Tender, Suspended Island with its counter, Lys Alana Dignitary, {C}{C} lands) and puts what the cost does not take in the pool. It never counts restricted mana or an ability whose cost is more than {T}. The lands-only solver is deleted, so `can_cast` and `pay_cost` both use `_plan_payment`.
- **New offers:** Bloom Tender (both printings) and Suspended Island (with its counter). A basic-typed land whose text omits its mana (OPC/PKH basics) is offered "{T}: Add <colour>." with id `mana:<number of text abilities + colour place>`, which does not move when a clause turns true or false.
- **A choice beyond the brief:** an ability whose clause counts untapped permanents (Heritage Druid) is never auto-paid. The planner checks clauses on the board before the payment, and its own taps can make such a clause false (two Druids beside one Elf would both be tapped). It stays a hand action, as at the base.

## The reader

`mana.mana_abilities(obj, player_id, state) -> list[ManaAbility]`, with fields `index` (the N of `mana:N`), `text`, `cost` (`TextManaCost`, with `.tap_only`), `options` (one tuple of `ManaType` per choice; `()` when the amount is not read), `exact` (tapped by hand it adds one option), `restricted` and `condition`. `ManaAbility.choices()` gives (letters, line) per option, for the offer and the executor.

- It reads text abilities with {T} in the cost and an effect that adds mana. The cost must be one the mana path pays (`read_text_mana_cost` refuses any step outside `_TEXT_MANA_STEPS`, so MTG-16's new step kind is refused). The clause must hold now.
- A station ability counts only with its charge counters; a counter-held "As long as it has a <kind> counter, it has ..." ability only with its counter.
- "One mana of any color" is five options with `exact=False`. Bloom Tender's "for each color" is one option holding one unit of each colour among the controller's permanents. Any other amount is `()`: offered by hand with the old reading, never auto-paid.
- A card whose text carries "Spend this mana only" apart from its only mana ability marks that ability restricted.
- Moved from `priority.py` unchanged: the text-ability and clause regexes, `TextManaCost`, `read_text_mana_cost`, `parse_text_abilities` (now returning `TextAbility(text, grantees, while_counter)`), `text_abilities` (the method stays as a delegate, so the loyalty path is untouched), the activation-condition functions and `STATION_RE`. A census of every card's parsed text abilities (8,879 cards) differs from the base only for Suspended Island.

## Commits

1. `b73e890b6` fix(mtg): empty every mana pool when a step or phase ends (step 1)
2. `8dcd7cd00` fix(mtg): a land that taps for one of two colours adds the one chosen (step 2)
3. `39fdca47e` fix(mtg): summoning sickness, one rule per path (step 3)
4. `c1c4b9fe5` refactor(mtg): one reader of a permanent's mana abilities, in mana.py (step 4)
5. `267a8488a` fix(mtg): auto-pay reads the one mana reader (step 5)
6. `76ee9b633` refactor(mtg): fix basic-type mana ability ids by colour, drop dead imports (step 4/5 follow-up)

## Files changed

| File | Added | Removed |
|---|---|---|
| `src/engine/mana.py` | 597 | 421 |
| `src/engine/priority.py` | 63 | 284 |
| `src/engine/turn.py` | 30 | 8 |
| `tests/test_mtg_mana_pool.py` (new) | 129 | 0 |
| `tests/test_mtg_mana_rules.py` (new) | 311 | 0 |

## Proofs

1. **Regression tests.** With `git diff 8ced7db..HEAD -- src/engine/turn.py src/engine/priority.py src/engine/mana.py | git apply -R`, then `git checkout` of those files: `21 failed, 1 passed` (the pass is a guard: a one-choice line keeps `mana:0`). At the head: `22 passed`.
2. **The brief's probes.** `mtg8_probe.py`, base -> head: the Reef offers `mana:0` "Add {U} or {B}" and produces U and B -> `mana:0:U` and `mana:0:B`, producing U; the fresh Elf is offered `mana:0` -> nothing; Verge plus Mountain `can_cast {U}` True -> False; Bloom Tender (both printings) no offer and `{G}{G}` False -> offered and True; Suspended Island no offer and `{U}{U}` False -> offered and True; the pool after a step change `R` -> empty. `tap_ability_sick.py` prints `offered: []` at both, because it stamps `turn_start_timestamp` by hand and never runs `run_turn`, where step 3 clears the flag. The same scenario begun by `run_turn`: base `[]` -> head `['activated:0']`. This proof did not pass as written; the tests prove it through `run_turn` instead.
3. **The step 0 command** (`tests/test_mtg_priority_rules.py`, the w1 regressions, the mana and land files, the recordings): base `123 passed`; head `1 failed` (the Magic recording, on purpose), `122 passed`. The 56 test files that touch the mana system or legality (Hearthstone left out): `5 failed, 1059 passed`. The five are the FBM shockland tests, which flip at step 2 (step 2 put back: that file runs `385 passed`).
4. **No caller left** for the deleted solver: `git grep -n "find_auto_tap_solution\|execute_tap_solution\|_can_pay_with_lands\|TapSolution"` prints nothing. The same grep for the other deleted names prints only `mode_adapter.py:323` and `:505`, the definitions left for MC-3.
5. **Seeded medium-bot games**, golgari against mono-red and azorius against mono-red, seeds 1-3, 30-turn cap. Every game ends in a win, base and head alike; no `get_action` raises; no mana action chosen; worst time ratio 1.1x the base.
6. `python3 -c "import src.server.main"` exits 0.
7. **The Magic recording**, base -> head: 126 of 160 snapshots differ. From snapshot 34 (turn 3 upkeep) `battlefield[].summoning_sickness` reads False: step 3. From snapshot 74 (turn 5 upkeep) the game takes another course: the scripted human pays Lash Out {1}{R} with two Mountains, not one Mountain plus banked mana: step 1. Each step put back in a scratch copy: step 1 gives 0 differences from the base with the flag ignored; step 3 differs from the head only in the flag; steps 2, 4 and 5 give 0 differences from the head. Not committed.
8. **suite_diff** at `76ee9b633`: 28 differences. 22 new ids, all passed. 6 changed on purpose: the Magic recording and the five FBM shockland tests, each rerun twice at the base (passed) and twice at the head (failed). Direct-run files identical. Suite: `259 failed, 12723 passed, 205 skipped, 149 xfailed`.

## Tests whose outcome changed

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]`: passed -> failed, on purpose. Pools empty (step 1) changes play from point 37; the flag clears at the controller's turn (step 3). The wave's integration re-records.
- `tests/test_fae_but_mid_interceptors.py::test_card_blood_crypt`, `_hallowed_fountain`, `_overgrown_tomb`, `_steam_vents`, `_temple_garden`: passed -> failed at `8dcd7cd00` (step 2). Each asserted one shockland tap adds both colours. New expectation: one `mana:` action per colour, each adding its one colour, together adding the expected colours. Not this unit's file; the closing applied it.
- 22 new ids in `tests/test_mtg_mana_pool.py` (4) and `tests/test_mtg_mana_rules.py` (18): all pass.

## Not done

- This report file (see the top).
- Proof 2 as written: the hand-stamped probe still prints `offered: []`. Making it pass would mean `activated.can_pay_activation` reading the turn-start rule instead of the flag, and `activated.py` is MTG-16's file this wave.

## Breaks for others

- MC-3 (`mode_adapter.py`, wave 3): `GameModeAdapter.tap_ability_blocked_by_summoning_sickness` (`mode_adapter.py:323-338`) and Hearthstone's override (`:505-506`) have no caller now.
- ENG-RNG (`game.py`, wave 3): `Game.empty_mana_pools` (`game.py:1367-1369`) still has no caller. The turn manager empties pools itself.
- A later unit that owns both `mana.py` and `combat.py`: two copies of the turn-start rule remain, `mana.summoning_sick` and `CombatManager._can_attack` (`combat.py:517-528`), beside the flag step 3 keeps true.
- MTG-6 (Ugin) and MTG-5 (`priority.py`, wave 3): the text loyalty path writes the loyalty count and also emits `COUNTER_ADDED`/`COUNTER_REMOVED`, which the handler applies again (Ugin +2 takes 6 to 10). Ral, Crackling Wit is offered its text loyalty abilities beside its registered ones.
- MTG-6: the FBM Bloom Tender is offered twice, as its registered `activated:0` (`fae_but_mid.py:12748`) and as the text `mana:0`. Delete the registered one.
- MTG-6: cards that keep unspent mana, none served (Brazen Collector, Savage Ventmaw, Electro, Assaulting Battery, The Last Agni Kai, Ozai, the Phoenix King): their pools now empty too.
- MTG-7 (wave 4): auto-pay never spends "Spend this mana only" mana and never pays a mana ability's cost beyond {T}. With mana actions off the client list, these served lands make only {C}: Cavern of Souls, Eclipsed Realms (both printings), Maelstrom of the Spirit Dragon, Secluded Courtyard, Rockface Village and Starting Town. At the base, auto-pay spent their coloured mana for free. They need a colour choice, and auto-pay needs to spend restricted mana when the restriction admits the spell.
- No owner named (pre-existing; `parse_spend_restriction` is in `mana.py`): it reads Cavern of Souls' "creature spell of the chosen type, and that spell can't be countered" as subtypes "Type or Can'T or Be or Countered", so Cavern's hand-tapped any-colour mana pays for nothing. It returns None for Eclipsed Realms' clause.
- Served text mana abilities the reader does not read exactly: Flamebraider and Interdimensional Web Watch ("two mana in any combination of colors", restricted) and Pit of Offerings ("one mana of any of the exiled cards' colors"). They are offered by hand with the old reading and never auto-paid.
