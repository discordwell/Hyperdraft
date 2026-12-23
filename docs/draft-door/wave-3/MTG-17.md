# MTG-17: Mana read exactly, planeswalkers that count once, and the reads wave 2 left

Wave 3. Runs beside MTG-5 and MTG-6 (disjoint files). Depends on MTG-8, MTG-16 and ENG-ZONE (wave 2), all merged on `hd-bots`. Later units that need it: MTG-7 (W4: once mana actions leave the client's list, auto-pay must spend every served mana source's colours), MTG-6b (W4: any `priority.py` change this unit's report names), MTG-9 (W5). Plan: `docs/draft-door/PLAN.md` §4.7, row MTG-17, with the changes under "Scope against the plan's row". Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for cards that work as printed. Wave 2 found a set of engine rules that still read Magic cards loosely: mana abilities that make "one mana of any color" add {C} when tapped by hand, auto-pay that never spends "Spend this mana only" mana or pays a cost beyond {T}, lifelink that gains nothing when it hits a planeswalker, a planeswalker workaround that is now redundant, two interceptor walks that ignore where a card is, a re-export defined twice, and two readers that miss keywords printed in rules text. This unit fixes each where the engine reads it.

What a player or a caller sees when it is done:

- **"One mana of any color" adds the colour you choose.** Today `mana.mana_abilities` marks such an ability inexact (`mana.py:919`: `exact = not any_colour and bool(options)`), so it is offered once and adds {C} (`priority.py:4244-4252`, `:4277`). After: it is offered once per colour, each action named by its colour ("{T}: Add {G}."), and adds that colour. The served card this reaches is Gene Pollinator ("{T}, Tap an untapped permanent you control: Add one mana of any color.", Simic Ouroboroid); Starting Town, Cavern of Souls, Eclipsed Realms, Maelstrom of the Spirit Dragon and Secluded Courtyard read the same way.
- **Auto-pay spends what a source can make.** Today auto-pay counts an ability only when its whole cost is {T} and it carries no restriction (`mana.py:1022-1039`). After: it spends "Spend this mana only …" mana on a spell the restriction admits and on no other, and it taps a source whose cost also asks for life ("Pay 1 life", Starting Town) or for tapping another permanent you control (Gene Pollinator), paying that part too. With MTG-7 (W4) taking mana actions off the client's list, this is the only way a person's Gene Pollinator makes mana.
- **Restrictions read as printed.** Today `parse_spend_restriction` (`mana.py:1499-1624`) reads Cavern of Souls' "a creature spell of the chosen type, and that spell can't be countered" as the subtypes "Type or Can'T or Be or Countered", and returns `None` for Eclipsed Realms' "a spell of the chosen type …" and Interdimensional Web Watch's "spells from exile". After: each reads as written (below).
- **Inexact mana read exactly.** Flamebraider and Interdimensional Web Watch's "Add two mana in any combination of colors" and Pit of Offerings' "Add one mana of any of the exiled cards' colors" are offered with the old reading today and never auto-paid. After: each makes what it says and auto-pay counts it.
- **Lifelink damage to a planeswalker gains life.** Today the planeswalker's TRANSFORM turns the damage into a `COUNTER_REMOVED` before the damage handler's lifelink runs (`planeswalker.py:333-391`), so a 2-damage lifelink hit takes loyalty 4 to 2 and its controller stays at 20 (MTG-16). After: 22.
- **Less code.** The planeswalker double-decrement workaround (`planeswalker.py:289-328`), redundant since MTG-16 marks paid counter costs, is deleted; so is the second import of `get_station_charge` in `interceptor_helpers.py` (ruff F811, `:5956` and `:6098`).
- **Zone gating everywhere.** `query_cast_permission`'s walk (`cast_permission.py:275-281`, read at `:286-302`) and `becomes_copy_of`'s abilities chain (`interceptor_helpers.py:10096-10105`) read every QUERY interceptor, wherever its card is (ENG-ZONE). After: each asks `queries.interceptor_is_live`.
- **Printed keywords seen by the codex packet and the legacy bot.** `mtg_legal_actions.py:68` sends `characteristics.keywords` (keyword dicts only), and `AIEngine`'s threat scores (`src/ai/engine.py:545`, `:1018`) read the same, so a real-set flyer whose Flying is printed in its text has none. After: both read what `has_ability` reads.
- **An animated land waits like a creature.** `mana.summoning_sick` reads the printed types (`mana.py:957`), so a land made a creature this turn (by a types query) taps for mana at once, and, once MTG-5 points `CombatManager._can_attack` at this function this wave, would attack at once. After: it reads `queries.is_creature` (CR 302.6).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §3.1, the MTG row; §4.2 ("Machine", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files"); §4.3, rows `priority.py`/`mana.py`, `combat.py`, `planeswalker.py`, `interceptor_helpers.py`; §4.7, rows MTG-17, MTG-5, MTG-7, MTG-6b; §4.9 rows 45, 48, 49, 50, 60, 61, 62, 67 and 68.
- Wave-2 reports: `wave-2/reports/MTG-8.md` whole (the mana reader `mana_abilities`, auto-pay `_plan_payment`, "Breaks for others"); `wave-2/reports/MTG-16.md` (step 6's `paid_as_cost`, "Breaks for others": the workaround, lifelink to a planeswalker); `wave-2/reports/ENG-ZONE.md` ("The design as built": `interceptor_is_live`; "Readers of `characteristics.keywords`"; "Breaks for others"); `wave-2/reports/MTG-4.md` ("Breaks for others": `get_station_charge`); `wave-2/reports/INTEGRATION.md`, "Breaks for others" under MTG-6, MTG-7, "Next owner of interceptor_helpers.py" and "No unit named".
- The code:
  - `src/engine/mana.py:575-592` (the reader's regexes and colours), `:761-817` (`TextManaCost`, `read_text_mana_cost`), `:819-851` (`ManaAbility`, `choices`), `:853-875` (`_read_mana_text`), `:890-948` (`mana_abilities`), `:951-964` (`summoning_sick`), `:967-1003` (`LandManaSource`, `_Made`, `_Payment`), `:1022-1060` (`_auto_pay_options`, `get_untapped_mana_sources`), `:1111-1290` (`can_cast`, `_plan_payment`, `_units_made`, `pay_cost`), `:1291-1333` (`produce_mana`, `produce_mana_restricted`), `:1428-1497` (the restriction predicates), `:1499-1624` (`parse_spend_restriction`).
  - `src/engine/priority.py:2429-2452` (the per-choice mana offer) and `:4226-4300` (the mana execution, which calls `parse_spend_restriction(ability_line)` with no source at `:4261`). Read only: MTG-5 owns `priority.py` this wave.
  - `src/engine/planeswalker.py:216-536` (`make_planeswalker_setup`: the workaround at `:289-328`, the damage redirect at `:333-391`, the damage marker at `:394-431`, the returned list at `:529`).
  - `src/engine/cast_permission.py:80-200` (`make_castable_from_zone`, whose own filter already checks the battlefield), `:238-308` (`query_cast_permission`).
  - `src/cards/interceptor_helpers.py:5950-5980` and `:6089-6100` (the two imports of `get_station_charge`), `:9821-10130` (`becomes_copy_of`; its abilities handler at `:10078-10125`, the chain at `:10096-10105`).
  - `src/engine/queries.py:22-47` (`interceptor_is_live`), `:130-163` (`PRINTED_KEYWORDS`, `printed_keywords`), `:166-224` (`has_ability`), `:226-233` (`is_creature`). Read only.
  - `src/engine/mtg_legal_actions.py:51-75` (`_public_card`); `src/ai/engine.py:484-560` (`_score_target`) and `:985-1030` (`_score_damage_target`).
  - `src/engine/types.py:1028-1030` (`ObjectState.exiled_with_source`). Read only. The as-enters creature-type choice is stored on `obj.state.chosen_type` by the Fae but Mid cards (`src/cards/custom/fae_but_mid.py:349-391`); no real-set card records one (Cavern of Souls' setup is a stub, `src/cards/lost_caverns_ixalan.py:4946-4951`).
- Probes in the run's scratch folder (`<run-scratch>`, whose path the coordinator gives): `<run-scratch>/hd/w3/_plan/mtg-briefs/served_mana_gaps.py` and its base output `served_mana_gaps.base.out`; `<run-scratch>/hd/w3/_plan/mtg-briefs/mana_texts.py` and `mana_texts.base.out`; `<run-scratch>/hd/w2/MTG-16/breaks_probe.py` (case 1: lifelink to a planeswalker); `<run-scratch>/hd/w2/MTG-16/pw_workaround_redundant.py`.

## Files you own

- `src/engine/mana.py`
- `src/engine/planeswalker.py`
- `src/engine/cast_permission.py`
- `src/engine/mtg_legal_actions.py`
- `src/cards/interceptor_helpers.py`: only the duplicate `get_station_charge` import and `becomes_copy_of`'s abilities chain.
- `src/ai/engine.py`: only the two keyword reads in `_score_target` and `_score_damage_target`.
- `tests/test_mtg_mana_rules.py`
- New: `tests/test_mtg_engine_rules_w3.py`

## Scope against the plan's row

Changes made by the writer of this brief (who also writes MTG-5's), each with its reason. The coordinator is told in the return.

1. **No `combat.py`.** MTG-5 needs `combat.py` this wave (a human's attack and block declarations are awaited requests, and `_get_player_attacks` does not await its handler), so the file moves to MTG-5 with the turn-start rule the row gave this unit: MTG-5 points `_can_attack` at `mana.summoning_sick`. Keep that function's name and signature.
2. **`summoning_sick` reads `is_creature`** (added). Once `_can_attack` calls it, its printed-types check would let a land animated this turn attack; it already lets one tap for mana.
3. **What is served is corrected.** The row calls the six lands "served". At `2851400b8` none of Cavern of Souls, Eclipsed Realms, Maelstrom of the Spirit Dragon, Secluded Courtyard, Rockface Village, Starting Town, Flamebraider, Interdimensional Web Watch or Pit of Offerings is in a served deck: MTG-8 counted them on the 46-deck list, and MTG-4 cut it to 8 (`mana_texts.base.out`, `served=False` for each). The one served card whose mana auto-pay does not count is Gene Pollinator (`served_mana_gaps.base.out`). The rules are still fixed for every card, and Gene Pollinator is the served proof.

## Do not touch

- `src/engine/priority.py`, `src/engine/activated.py`, `src/engine/combat.py`, `src/server/**`: MTG-5 this wave. If the per-colour offer or the mana execution needs a `priority.py` change (for example passing the source to `parse_spend_restriction` at `:4261`), write the change in your report; MTG-6b makes it in W4.
- `src/engine/queries.py`, `src/engine/pipeline/**`, `src/engine/types.py`, `src/engine/game.py`: read only (ENG-RNG owns `game.py` and `pipeline/handlers/library.py` this wave; `types.py` is edited by no unit).
- The rest of `src/cards/interceptor_helpers.py`, and every card file: MTG-6 owns the 15 real-set files this wave; the custom sets wait for the owner (PLAN §6 ask 4). A card that must record its chosen type or its exiled cards is listed in the report.
- `tests/test_mtg_priority_rules.py`, `tests/test_fae_but_mid_interceptors.py`, `tests/test_mtg_engine_rules.py`, `tests/test_mtg_combat_rules.py`, `tests/test_mtg_codex_playtest.py`: not yours. A test your change flips is named in the report with its cause and the expectation it should now hold (PLAN §4.2). Expected flips, to check: `tests/test_mtg_priority_rules.py::test_paying_life_is_part_of_the_cost` (`:374-379`, expects `["C"]` from Starting Town's plain `mana:N`) and `::test_the_source_leaving_is_part_of_the_cost[Buried Treasure…]` (`:382-392`); `tests/test_fae_but_mid_interceptors.py::test_card_great_forest_druid` (`:2977-2981`) and the Flamebraider test (`:2983` on), which expect {C}.

## Change

Do the steps in this order. Commit each green step on its own.

### Step 0. Record the base and reproduce

At your base, before any edit:

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_mana_rules.py tests/test_mtg_mana_pool.py tests/test_mtg_priority_rules.py tests/test_mtg_engine_rules.py tests/test_mtg_combat_rules.py tests/test_keywords_from_text.py tests/test_zone_gating.py tests/test_mtg_codex_playtest.py tests/test_fae_but_mid_interceptors.py tests/ai/mtg tests/server/test_client_state_snapshots.py` and keep the output.
2. Record Magic: `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json`.
3. Run `served_mana_gaps.py` and `mana_texts.py` (from your worktree root, `PYTHONPATH=.`). At `2851400b8`: one line, Gene Pollinator, `exact=False … auto_counts=False`; and the nine other cards `served=False`, with Cavern's restriction read as `"Type or Can'T or Be or Countered spells"` and Eclipsed Realms', Starting Town's, Web Watch's and Pit of Offerings' as `None`.
4. `breaks_probe.py` case 1: a 2-damage lifelink hit on a planeswalker takes loyalty 4 to 2 and life stays 20. `pw_workaround_redundant.py`: with the workaround removed, Ral's registered `-3` takes 4 to 1.
5. `ruff check --isolated --select F811 --output-format concise src/cards/interceptor_helpers.py`: one finding, `:6098`.
6. Reproduce with a short probe each: a QUERY_CAST_LEGALITY interceptor with no duration, registered by a card in a library, makes another card castable from a graveyard (`is_castable_from_zone`); `becomes_copy_of` copying a source whose granted keyword comes from a QUERY interceptor of a card in a library carries that keyword; `_public_card` for a real-set creature that prints Flying has `"abilities": []`; `AIEngine._score_target` scores that creature the same as the same body without Flying; `summoning_sick` is False for a land that entered after the turn began and that a types query (`becomes_creature`, `interceptor_helpers.py:9285`) makes a creature.

### Step 1. "One mana of any color" by hand

1. In `mana_abilities` (`mana.py:919`), an any-colour ability is exact: its five options are each offered by hand. Keep `each_colour` (Bloom Tender) as it is.
2. `ManaAbility.choices` (`:835-851`) names each option of an any-colour line with its colour: "{T}: Add one mana of any color." gives `("W", "{T}: Add {W}.")` and so on, keeping the cost and any sentence after the mana sentence. Today it returns the whole line five times.
3. Check, without editing `priority.py`, that the offer (`priority.py:2429-2452`) now gives five `mana:N:<letter>` actions and that the execution (`:4244-4252`, `:4277`) adds the named colour. A plain `mana:N` on such a line then adds nothing (MTG-8's rule for a choice line). If anything in `priority.py` must change, stop that part and report it.

Regression tests (`tests/test_mtg_engine_rules_w3.py`, failing at the base): Starting Town tapped by hand for green adds `G` and costs 1 life; Gene Pollinator, beside an untapped Forest, is offered five actions, and tapping it for blue adds `U` and taps the Forest as its cost; each label names one colour. The plan's first proof, added by the wave-3 checker (2026-12-13): Cavern of Souls tapped by hand through its any-colour ability for green adds one `G` to the pool, carrying a restriction (base: `C`). What that mana may pay for by hand waits for the source argument of step 2, which MTG-6b passes in `priority.py`; say so in the test's docstring.

### Step 2. Restrictions read as printed

`parse_spend_restriction(text, source=None)` (`mana.py:1499`): the new keyword argument is the permanent whose ability makes the mana, used by clauses that depend on it. Read:

- "a creature spell of the chosen type" (Cavern of Souls; "… and that spell can't be countered" is not a spending rule and is ignored here; name it in the report) and "a creature spell of the chosen type or activate an ability of a creature source of the chosen type" (Secluded Courtyard): a creature spell whose subtypes hold `getattr(source.state, 'chosen_type', None)`; with no source or no chosen type, no spell.
- "a spell of the chosen type or activate an ability of a source of the chosen type" (Eclipsed Realms): a spell whose subtypes hold the chosen type; the same fallback.
- "spells from exile" (Interdimensional Web Watch): a spell cast from exile. Find where the predicate can tell (the card's zone when its cost is paid, `priority.py:3139`, or a flag the cast path sets); if it cannot tell without a `priority.py` change, return a predicate that admits nothing and report the change.
- Every clause that reads correctly today keeps its reading (Maelstrom: Dragon or Omen spells; Rockface Village: creature spells; Flamebraider: Elemental spells; the mana-value and {X} clauses).
- The activated-ability halves ("or activate an ability of …") stay unread, as the docstring says; name them.

`mana_abilities` gives each restricted `ManaAbility` its predicate, built with `source=obj`, so auto-pay uses the source's chosen type. The hand path in `priority.py` calls `parse_spend_restriction(ability_line)` with no source (`:4261`); report the one-argument change for MTG-6b.

Regression tests: Cavern of Souls with `chosen_type = "Elf"` set on its state (as a card that records the choice would) and auto-pay: its coloured mana pays a green Elf creature spell, and not a green Goblin creature spell or a green instant; with no chosen type, none of them; `parse_spend_restriction` of each card's text gives the reading above. Cavern's and Eclipsed Realms' fail at the base.

### Step 3. Auto-pay spends restricted mana and pays costs beyond {T}

1. **Restricted sources.** `_auto_pay_options` (`:1022-1039`) leaves out a restricted ability today. Count it, with its predicate on the `LandManaSource` (`:967-981`), and have `_plan_payment` (`:1131-1210`) offer its units only when `for_card` is given and the predicate admits it. A unit such a source makes beyond the cost goes to the pool with its restriction (`produce_mana`'s `restriction`, `:1291-1311`), not as free mana. `can_cast` and `pay_cost` called with no `for_card` (an activated ability's mana cost, `activated.py`) never use a restricted source.
2. **Costs beyond {T}.** An ability whose `TextManaCost` steps are only `pay_life` and `tap` (`_TEXT_MANA_STEPS`, `:575`) counts for auto-pay. When the planner taps such a source it also pays the step: the life, if the player has at least that much (CR 119.4); for "Tap an untapped permanent you control", another untapped permanent that this payment does not tap for mana and that is not the source, preferring one with no mana ability auto-pay could use. Plan it with the rest of the payment so a permanent is not both tapped for the cost and counted for mana. `pay_cost` pays it on the state directly, as it taps lands today (`:1284-1289`); no TAP or LIFE_CHANGE event is emitted for an auto-paid cost, as for an auto-tapped land today: name that in the report for MTG-7 and MTG-9. A step kind other than these two keeps the ability a hand action.
3. MTG-8's Heritage Druid rule stays: an ability whose clause counts untapped permanents is never auto-paid (`:1036-1037`).

Regression tests: Starting Town pays a `{G}` spell by auto-pay and its controller loses 1 life; at 0 life it does not; Gene Pollinator with one other untapped permanent pays `{U}` and taps both; with none it is not counted; Maelstrom of the Spirit Dragon's mana pays a Dragon spell and not a Goblin; Rockface Village's `{R}` pays a creature spell and not an instant, and the `{C}` ability still pays the instant's generic. Update `test_auto_pay_does_not_spend_restricted_mana_from_a_land` (`tests/test_mtg_mana_rules.py:297-303`) to what the clause admits. Each new one fails at the base.

### Step 4. Two mana in any combination, and the exiled cards' colours

1. "Add two mana in any combination of colors" (Flamebraider, Interdimensional Web Watch): options are every pair of colours, a colour twice included (15), exact, each labelled ("{T}: Add {R}{G}."); auto-pay counts it (with its restriction from step 2). Check that `_plan_payment`'s cap on choices (`_MOST_SOURCE_CHOICES`, `:1003`) still finds the payments in the tests.
2. "Add one mana of any of the exiled cards' colors" (Pit of Offerings): options are the colours among the cards in `obj.state.exiled_with_source` (`types.py:1028-1030`). Pit's enters trigger exiles nothing today (`lost_caverns_ixalan.py:2137-2142`, a placeholder), so it offers no coloured mana until a card unit wires it; list it.

Regression tests: Flamebraider pays `{R}{G}` for an Elemental spell and not for a non-Elemental; Pit of Offerings with a red and a blue card in `exiled_with_source` is offered `R` and `U` only; with none, no coloured action. Both fail at the base.

### Step 5. One summoning-sickness rule for anything that is a creature

`summoning_sick` (`mana.py:951-964`) reads `queries.is_creature(obj, state)` instead of `CardType.CREATURE in obj.characteristics.types`. Name and signature stay (MTG-5 calls it from `activated.py` and `combat.py` this wave). Regression test: a land that entered after the turn began and that `becomes_creature` makes a 2/2 is sick and its mana ability is not offered; one that entered before the turn began is not sick. The first fails at the base.

### Step 6. Planeswalkers

1. **Lifelink.** In `make_planeswalker_setup`, the damage redirect (`planeswalker.py:342-391`) marks its replacement `COUNTER_REMOVED` as coming from damage (a payload key such as `from_damage: True`), and the damage marker (`:404-431`), on such an event whose source has lifelink (`has_ability` on the source object, which may be in a graveyard by then), also returns a `LIFE_CHANGE` for the source's controller of the damage amount (CR 702.15b: the damage dealt, not the loyalty left). Check that no other path also gains (search for a hand-rolled lifelink on a planeswalker hit; MTG-16 and the wave-2 closing found three on creatures, none on planeswalkers).
2. **The workaround.** Delete `_suppress_double_decrement_filter`, `_suppress_double_decrement_handler`, `suppress_interceptor` and their comment (`:289-328`) and drop `suppress_interceptor` from the list at `:529`. Grep `_loyalty_eager_paid` and the three names first. Note, for the report: the text loyalty path (`priority.py:4175-4224`, MTG-5's) writes a `-N` itself and emits an unmarked self-sourced `COUNTER_REMOVED`; today the workaround zeroes it, so at your head alone a text `-N` on a planeswalker with this setup counts twice. MTG-5 marks that event `paid_as_cost` this wave, which makes it count once with or without the workaround. Show it with a probe at your head and name it as a merge note; do not touch `priority.py`.

Regression tests: a 2-damage lifelink hit on a planeswalker with loyalty 4 takes it to 2 and its controller from 20 to 22, by a `DAMAGE` event and in combat (an unblocked lifelink attacker attacking the planeswalker, `run_combat`); a hit without lifelink gains nothing. MTG-16's Ral guard (`tests/test_mtg_engine_rules.py:465`) still passes, and `pw_workaround_redundant.py`'s case holds at your head. The lifelink tests fail at the base.

### Step 7. Zone gating in the two walks

1. `query_cast_permission` (`cast_permission.py:275-281`): keep an interceptor only when `interceptor_is_live(i, state, card_id)`; the card being cast is the subject, so a card's permission for itself holds in every zone.
2. `becomes_copy_of`'s abilities chain (`interceptor_helpers.py:10096-10105`): the same, with the live source's id as the subject.

Regression tests (each with a fixture interceptor, as `tests/test_zone_gating.py` builds them): a cast permission from a card in the library does not make another card castable from the graveyard, and the same card on the battlefield does; a card's permission for itself, registered while it is in the graveyard, still lets it be cast from there; a copy does not take a keyword granted by a card in the library, and does take one granted from the battlefield. The first and the copy case fail at the base. While there, probe whether `becomes_copy_of` copies keywords the source prints only in its text (the chain reads keyword dicts and grants, `:10091-10107`, not `printed_keywords`) and whether the copy keeps its own printed keywords; report what you find, do not fix it (three unserved callers: `outlaws_thunder_junction.py:3633`, `:6616`, `wilds_of_eldraine.py:5950`).

### Step 8. Small reads

1. `get_station_charge`: delete it from the `eoe_mechanics` import list at `interceptor_helpers.py:6098`; the import at `:5956`, used at `:5973`, stays. It is the same function (`eoe_mechanics.py:55-58` re-exports `station.get_station_charge`). Proof: ruff F811 clean on the file, and every importer of `src.cards.interceptor_helpers.get_station_charge` still resolves it.
2. `mtg_legal_actions._public_card` (`:68`): `"abilities"` lists `characteristics.keywords` together with each keyword of `queries.PRINTED_KEYWORDS` that `has_ability` answers, lowercase with spaces, each once, sorted. MTG-5 sends the client's `keywords` the same way this wave; use the same spelling.
3. `AIEngine._score_target` (`src/ai/engine.py:545-553`) and `_score_damage_target` (`:1018-1026`): ask `has_ability(obj, '<keyword>', state)` for each keyword they score.

Regression tests: `_public_card` of a real-set creature that prints Flying lists `flying`; `_score_target` scores it above the same body without Flying. Both fail at the base.

## Open items the planner gave this unit

Each was found in wave 2 (PLAN §4.9). Reproduce it first (step 0), then fix it.

| Item (§4.9 row) | Step |
|---|---|
| 60: auto-pay never spends restricted mana or pays a cost beyond {T}; any-colour mana adds {C} by hand (row says six served lands; none is served now, Gene Pollinator is) | 1, 3 |
| 61: `parse_spend_restriction` misreads Cavern of Souls and Eclipsed Realms | 2 |
| 62: Flamebraider, Interdimensional Web Watch and Pit of Offerings read inexactly | 4 |
| 45: the turn-start rule's copy in `CombatManager._can_attack` | moved to MTG-5; step 5 makes the one rule cover animated lands |
| 48: lifelink damage to a planeswalker gains nothing | 6 |
| 49: the planeswalker double-decrement workaround is redundant | 6 |
| 67: `cast_permission.py:277` and `becomes_copy_of` skip `interceptor_is_live` | 7 |
| 68: `get_station_charge` defined twice (ruff F811; now `:5956`, `:6098`) | 8 |
| 50: readers of `characteristics.keywords` in `mtg_legal_actions.py` and `src/ai/engine.py` | 8 |

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head**, by PLAN §4.2's base run: `git diff <base>..HEAD -- src/engine/mana.py src/engine/planeswalker.py src/engine/cast_permission.py src/engine/mtg_legal_actions.py src/cards/interceptor_helpers.py src/ai/engine.py | git apply -R`, run `tests/test_mtg_engine_rules_w3.py` and `tests/test_mtg_mana_rules.py`, then `git checkout --` on those paths. Paste both runs.
2. **The probes at your head**: `served_mana_gaps.py` prints nothing (Gene Pollinator now exact and counted); `mana_texts.py` shows the readings of step 2; `breaks_probe.py` case 1 shows life 22.
3. **Ruff**: `ruff check --isolated --select F811 --output-format concise src/cards/interceptor_helpers.py` prints `All checks passed!`.
4. **Nothing deleted has a caller**: `git grep -n "_suppress_double_decrement\|suppress_interceptor\|_loyalty_eager_paid" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing.
5. **Auto-pay in a served game.** Two seeded medium-bot games through `run_turn` with Simic Ouroboroid (Gene Pollinator) against Mono-Red, seeds 1-2, 30-turn cap: every game ends with a winner, no `get_action` raises, and Gene Pollinator is tapped by auto-pay at least once (say on which turn), or say why the seeds never drew it.
6. **The neighbours**: the step-0 test list at your head. Every test passes, or its change is named with its cause and the expectation it should now hold (the flips listed under "Do not touch", and any other).
7. `python3 -c "import src.server.main"` exits 0.
8. `scripts/ci_quick.sh --base <wave base> mtg` (PLAN §4.2); `mana.py` and `interceptor_helpers.py` are shared paths, so expect it to escalate.
9. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --deleted --direct <base_direct.txt> <after_direct.txt>` with the base files the coordinator hands you (the run's prompt names their paths). Each difference is one of: your new ids, all passed; an id of `tests/test_mtg_mana_rules.py` you changed on purpose; the `[mtg]` recording, if it changed; any other id, named with its cause and the expectation it should now hold. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- MTG-8's mana rules: pools empty at each step end; "{T}: Add {U} or {B}." offers one action per colour; Verge conditions; Bloom Tender and Suspended Island; the Heritage Druid rule; a {C}{C} land pays two generic (`tests/test_mtg_mana_rules.py`, `tests/test_mtg_mana_pool.py` pass, apart from the expectation step 3 updates).
- Registered loyalty abilities and the planeswalker damage redirect (MTG-16's Ral guards); a planeswalker still dies at 0 loyalty.
- `ManaSystem`'s public signatures (`can_cast`, `pay_cost`, `get_untapped_mana_sources`, `get_available_mana`), `mana_abilities`' fields, `summoning_sick`'s signature, and `parse_spend_restriction`'s one-argument call (the new argument is keyword-only with a default).
- Every engine but Magic. Depths' charge system is not a `ManaSystem` (MTG-8); the other nine recordings pass unchanged.

## Recordings

`tests/server/test_client_state_snapshots.py` compares each mode's client state, at every decision point of one seeded game, with `tests/fixtures/client_state/<mode>.json.gz`. The recorded Magic game is UB Midrange against itself (MTG-4); it holds no card whose mana this unit changes, as far as `served_mana_gaps.py` shows, but the lifelink and keyword reads may meet it. So:

1. Record Magic at your head (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.after.json`) and compare it with step 0's recording. Name each difference with its cause and its step; check a cause by putting back only the step that made it and recording again. If none differs, say so.
2. Run all ten recording tests at your head: every mode but Magic passes.
3. Do not commit a recording. If `[mtg]` changed, list it as changed on purpose; the wave's integration re-records once on the merged head (PLAN §4.2). MTG-5 and MTG-6 change the Magic recording in this wave too.

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names (`hd-bots` at `2851400b8` when this brief was written). Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`. Never work in the coordinator's checkout: two servers run from it.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-3 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process; proof 5's two games are the only games you run. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- The mana reader as built: which abilities are exact now, the labels, how a restricted source and a cost beyond {T} enter `_plan_payment`, and what `pay_cost` changes on the state for each.
- Each `parse_spend_restriction` reading as built, card by card, and the clauses still unread (the activated-ability halves, "can't be countered").
- Every test id whose outcome changed, with the reason and the expectation it should now hold.
- The Magic recording at your head against the base, and the other nine recordings' result.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: the `priority.py` changes MTG-6b should make (the source passed to `parse_spend_restriction` at `:4261`, anything the offer or execution needed); the text loyalty `-N` count at your head alone (a merge note for MTG-5); cards that must record a chosen type or their exiled cards (Cavern of Souls, Secluded Courtyard, Eclipsed Realms, Pit of Offerings); what `becomes_copy_of` does with printed keywords; no event emitted for auto-paid costs.
