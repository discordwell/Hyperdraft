# DEP-6b report: six unserved Depths cards do what they print, ABYS text is rendered from its data, and a census lists the cards whose text the code does not do

Goal (brief, PLAN §3.5): every Depths card does what its page says. DEP-6 did it for the four served decks. This unit fixes the six named cards outside them, renders every ABYS card's text from the rules its code runs, and commits a census of every card that still prints what its code does not do, for DEP-11 and DEP-12.

Wave base `876b2401914e0e6478f44cd9dac55ba9a194e253` (its code equals `ce560a848`, the brief's base). Scratch files named below are in the run's scratch folder under `hd/w5/DEP-6b/`.

## What a player and a caller see now

- A player: Echo Repeater's ally and Loaded Tubes' target fire with Homing until end of turn; Magma Intake gives its host "{1S}: gain 1 TC", once each turn; Glass-Sphere Observer's ability draws 1 and gains 1 TC, once each turn; Leviathan Wake pumps your Leviathans; Apex Sounding pumps your attacking Leviathans. Every ABYS card prints what it does, names its keywords, and no card prints a placeholder or a design note.
- A caller: each builder in `abyssal_expanse/_mechanics.py` returns its setup or effect with `depths_text`, the sentence its arguments make; `abyssal_expanse/rules_text.render_text(card)` makes a card's text from its keywords and rules; the `abys_*` makers take no text. `UNDONE` in `tests/cards/depths/test_depths_card_census.py` lists 29 cards with why.

## Commits

| Commit | Step |
|---|---|
| `a7476a426` fix(depths): six unserved Depths cards do what they print | 1 |
| `ed87bc930` feat(depths): render every ABYS card's text from the rules it runs | 2 |
| `099aadbc0` test(depths): build the sample ABYS rules inside the test | 2 (so the module collects at the base and each check can be counted) |
| `7ef46a9c7` test(depths): census of the Depths cards whose text the code does not do | 3 |
| `2941bcf2e` docs(depths): name the Thermals module without the placeholder's words | proof 4 (the only `src` line the placeholder grep still found) |
| the commit that adds this report | report |

## Files changed (`git diff --numstat 876b24019..2941bcf2e`)

| Added | Removed | File |
|---|---|---|
| 286 | 78 | `src/cards/depths/abyssal_expanse/_mechanics.py` |
| 115 | 0 | `src/cards/depths/abyssal_expanse/rules_text.py` (new) |
| 16 | 16 | `src/cards/depths/abyssal_expanse/convoy.py` |
| 16 | 16 | `src/cards/depths/abyssal_expanse/leviathans.py` |
| 22 | 22 | `src/cards/depths/abyssal_expanse/minefield.py` |
| 17 | 17 | `src/cards/depths/abyssal_expanse/research.py` |
| 16 | 16 | `src/cards/depths/abyssal_expanse/salvage.py` |
| 8 | 22 | `src/cards/depths/abyssal_expanse/thermals.py` |
| 10 | 5 | `src/cards/depths/keywords.py` |
| 16 | 23 | `src/cards/depths/submarine_fleet/wolfpack.py` |
| 190 | 0 | `tests/cards/depths/test_depths_card_fixes.py` (new) |
| 127 | 0 | `tests/cards/depths/test_depths_card_abys_text.py` (new) |
| 70 | 1 | `tests/cards/depths/test_depths_card_census.py` |
| 39 | 0 | `tests/cards/depths/test_depths_card_gains.py` |
| 20 | 18 | `tests/cards/depths/test_depths_card_text.py` |

Plus this report. No deck list, engine, bot, server, client or fixture file is touched.

## Each open item reproduced at the base

`probes/probe_base.py` at `876b24019` (output `probes/probe_base.base.txt`):

```
ABYS 180 SUBS 150
placeholder texts: 85
ABYS missing a keyword name: 77
ABYS types: Counter({'DEPTHS_VESSEL': 119, 'INSTANT': 28, 'DEPTHS_CREW': 14, 'ENCHANTMENT': 12, 'DEPTHS_MINE': 5, 'DEPTHS_WEAPON': 2})
Coastal Raider SURFACE->DEEP, no grant deals 1
Coastal Raider SURFACE->DEEP, homing granted deals 3
Echo Repeater: ally has homing: False temp attr: {'homing'}
Loaded Tubes: True Spell cast power 2 -> 5 homing: False
Magma Intake attach: True Attached host abilities 0 -> 0
Glass-Sphere 1st: (True, 'Ability activated') pools (1, 4) hand + 0
Glass-Sphere 2nd same turn: (True, 'Ability activated') pools (2, 3)
Leviathan Wake: Leviathan power 3 -> 3 ; Wake's own power 2
Apex Sounding: attacking Leviathan with a mate at its band, power 3 -> 3
served decks hold any of the 16: []
```

Every row of the brief's "What is true now" holds. §4.12 item 69 (DEP-6's census names) is reproduced in the census below (`probes/probe_census.txt`).

Step 0: the Depths tests passed at the base (`1098 passed`, `step0_tests.base.txt`); both recordings recorded to scratch equal their fixtures (`cmp_rec.py`: 0 differing paths each); the card dump is `cards.base.json` (`dump_cards.py`, `PYTHONHASHSEED=0`); `ruff check --select F` reported 0 findings on every file this unit edits (`ruff.base.txt`).

## Proofs

### 1. Each regression test fails at the base and passes at the head

Step 1, source reversed with `git diff 876b24019..a7476a426 -- <the five source files> | git apply -R`, then `git checkout --` (status clean after):

```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/cards/depths/test_depths_card_fixes.py   # base
FAILED ...::test_echo_repeater_gives_the_other_attacking_submarine_homing_this_turn
FAILED ...::test_loaded_tubes_gives_its_submarine_three_power_and_homing_this_turn
FAILED ...::test_magma_intake_gives_its_host_a_once_a_turn_sonar_to_torpedo_ability
FAILED ...::test_glass_sphere_observer_draws_and_gains_once_a_turn
FAILED ...::test_leviathan_wake_gives_your_leviathans_one_power_per_vessel_at_deep_or_crush
FAILED ...::test_apex_sounding_pumps_a_leviathan_that_attacks_with_another_vessel_at_its_band
6 failed, 3 passed in 0.91s
$ (head)
9 passed in 0.76s
```

The three that pass at the base pin what must hold on both sides: Echo Repeater alone grants nothing, Leviathan Wake does nothing from the hand, Apex Sounding leaves a Leviathan alone or beside a Vessel at another band.

Step 2, the eight source files reversed to the base with `git diff 876b24019..ed87bc930 -- <them> | git apply -R`, keeping the new `rules_text.py` the test imports; then `git checkout --` (status clean after):

```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/cards/depths/test_depths_card_abys_text.py tests/cards/depths/test_depths_card_text.py tests/cards/depths/test_depths_card_gains.py -rf   # base
437 failed, 842 passed in 5.49s
$ (head)
1304 passed in 2.70s
```

Cards failing each check at the base:

| Check | Fail at base |
|---|---|
| `test_a_card_names_each_keyword_it_has` (all 330 cards) | 77 (all ABYS) |
| `test_a_card_prints_each_keyword_and_mechanic_as_the_vocabulary_spells_it` | 68 |
| `test_an_abys_card_prints_no_placeholder_or_design_note` | 87 (85 placeholders, Magma Intake, Apex Sounding) |
| `test_an_abys_card_prints_the_rendering_of_its_rules` | 179 of 180 |
| `test_a_builder_says_what_its_arguments_make` | 21 of 21 |
| the granted-ability, Mine, compose and no-sentence tests | 4 of 4 |
| `test_every_gain_card_has_a_row` | 1 (25 ABYS cards print their gain only now) |
| `test_an_abys_card_labels_its_rules_by_the_vocabulary` | 0: it guards the rendered labels; the base texts used " - ", not a label |

### 2. The card tests, twice

```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/cards/depths
1800 passed in 4.47s
1800 passed in 3.91s
```

1800 ids collected, 1800 passed, 0 xfailed, both runs.

### 3. The cards did not change but for their text and the six

```
$ PYTHONHASHSEED=0 PYTHONPATH=. python3 dump_cards.py cards.head.notext.json --no-text && cmp cards.head.notext.json cards.base.notext.json
330 cards
cmp: no difference (text removed)
```

With text: 160 cards differ, only in `text`, all ABYS. The changed effects are the six named cards' and nothing else: Echo Repeater's and Loaded Tubes' effects (`wolfpack.py`), Magma Intake's granted ability, Glass-Sphere Observer's ability (`make_simple_activated_setup(draw=1, once_per_turn=True)`), Leviathan Wake's setup (`make_pressure_count_setup(subtype="Leviathan")`), Apex Sounding's setup (`make_formation_attack_setup(subtype="Leviathan")`). The builders' other users run the same code: six seeded medium ABYS games (`abys_games.py`: Minefield v Research, Salvage v Leviathans, Thermals v Convoy, Research Midrange v Minefield, Leviathans v Thermals, Convoy v Research) logged the same events at step 1 and step 2 (`cmp_rec.py abys_games.step1.json.gz abys_games.step2.json.gz`: 0 differing paths), so step 2 changed only text in play.

### 4. Deletions have no caller

```
$ git grep -n "_temp_keywords_eot" HEAD -- src tests scripts
HEAD:tests/cards/depths/test_depths_card_fixes.py:9:Tubes wrote their Homing into ``_temp_keywords_eot``, which nothing reads;
$ git grep -n -E "Large pressure threat|escort support|minefield support|scan/draw support|Salvage attrition|Thermals archetype|ABYS approximates" HEAD -- src
(nothing; exit 1)
$ git grep -n -E "(^|[^A-Za-z_])_domain\(" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md
(nothing; exit 1)
$ git grep -n -F "pressure_count(" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md
(nothing; exit 1)
```

The one `_temp_keywords_eot` line is the regression test's docstring. The placeholder grep over `tests` finds only `test_depths_card_abys_text.py`'s list of forbidden sentences and its docstring, which the test needs. Deleted names: `_temp_keywords_eot`, `_domain`, `pressure_count`, the `description` argument of `make_simple_activated_setup` and `granted_ability` (no caller passes one: `git grep -n "description=" HEAD -- src/cards/depths/abyssal_expanse` finds only the call that registers the derived one).

### 5. The Depths tests

```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths
2060 passed in 14.91s          (base: 1098 passed)
$ ... tests/ai/depths/test_puzzles.py
131 passed in 5.27s
$ ... tests/test_depths_abyssal_expanse.py tests/test_depths_optimized_decks.py
13 passed in 1.15s
```

No flip. The 962 more ids are this unit's: 9 in `test_depths_card_fixes.py`, 565 in `test_depths_card_abys_text.py`, 360 more in `test_depths_card_text.py` (its checks now cover ABYS), 25 gain rows, 3 census tests.

### 6. Recordings unchanged

```
$ rec.sh head
client state head vs base:
differing paths: 0
event log head vs base:
differing paths: 0
```

Same at step 1 and step 2. No recording is written or committed.

### 7. The server imports

```
$ python3 -c "import src.server.main"
exit 0
```

### 8. Lint

`ruff check --select F --output-format concise` reports 0 findings on each of the 15 edited files, as at step 0 (`proof8_ruff.txt`).

### 9. `ci_quick`

```
$ scripts/ci_quick.sh --base 876b2401914e0e6478f44cd9dac55ba9a194e253 depths
==> Checking untracked-but-imported files...
    OK
==> Backend tests (depths)...
2060 passed in 13.98s
==> Frontend unchanged — skipping vitest and the build.

ci_quick: depths passed.
```

It did not escalate (the change touches only Depths files). Exit 0.

### 10. suite_diff

Made with the run's `remote_suite.sh` on the suite box at `2941bcf2e` (`after.head`; the commit after it adds only this report), compared with the wave's base files:

```
$ python3 suite_diff.py base5/base.xml w5/DEP-6b/after.xml --direct base5/base_direct.txt w5/DEP-6b/after_direct.txt
...
17316 base ids, 18278 after, 1566 differences
```

| | Base (`876b24019`) | Head (`2941bcf2e`) |
|---|---|---|
| pytest | 249 failed, 16693 passed, 216 skipped, 158 xfailed | 249 failed, 17655 passed, 216 skipped, 158 xfailed |
| direct-run files | `base_direct.txt` | the same (`diff` prints nothing) |

The 1566 differences, all in `tests/cards/depths/`:

- 1264 NEW, all passed: `test_depths_card_fixes.py` 9, `test_depths_card_abys_text.py` 565, `test_depths_card_gains.py` 25 rows, `test_depths_card_census.py` 3, and `test_depths_card_text.py`'s 662 renamed ids (330 + 330 + 2).
- 302 MISSING, all passed at the base: `test_depths_card_text.py`'s old ids (`test_a_subs_card_names_each_keyword_it_has[*]` 150, `test_a_subs_card_prints_each_keyword_and_mechanic_as_the_vocabulary_spells_it[*]` 150, `test_no_subs_card_prints_a_design_note`, `test_every_keyword_a_subs_card_has_is_in_the_vocabulary`), renamed on purpose when the checks were extended to every card.

No id outside my files differs, so no id needed the two reruns at each commit, and none is flaky. Full output: `suite_diff.txt`. A first run at `7ef46a9c7` failed on the box's ssh (exit 255) before testing anything; the run above is the only one.

## The six cards

| Card | Now | Old text | New text | Tests |
|---|---|---|---|---|
| Echo Repeater (SUBS) | when it attacks with another attacking Submarine of yours, that Submarine (the first on the battlefield, as the code picked before) gains Homing until end of turn through `GRANT_KEYWORD`; the Surface phase's sweep removes it | When this attacks alongside another attacking Submarine, that other Submarine gets Homing EOT. | unchanged (served-set text is DEP-6's) | `test_depths_card_fixes.py::test_echo_repeater_gives_the_other_attacking_submarine_homing_this_turn`, `::test_echo_repeater_attacking_alone_gives_no_homing` |
| Loaded Tubes (SUBS) | its target gets +3/+0 and Homing until end of turn (`GRANT_KEYWORD`) | Target Submarine gets +3/+0 and Homing EOT. | unchanged | `::test_loaded_tubes_gives_its_submarine_three_power_and_homing_this_turn` |
| Magma Intake | its host gets "{1S}: gain 1 TC", once each turn (`granted_ability(cost="{1S}", tc=1, once_per_turn=True)`, `effect_fn(host, state, targets)`) | Equipped Vessel gets +1/+0. ABYS approximates the printed charge valve on dedicated Vessels instead. | Equipped Vessel gets +1/+0. Equipped Vessel has "{1S}: gain 1 TC. Once each turn." | `::test_magma_intake_gives_its_host_a_once_a_turn_sonar_to_torpedo_ability`, `test_depths_card_gains.py::...[Magma Intake]` |
| Glass-Sphere Observer | "{1S}: draw 1 and gain 1 TC", once each turn; a second use is refused "Already used this turn" | Research scan/draw support. | Defender. Bottom-crawler. {1S}: draw 1 and gain 1 TC. Once each turn. | `::test_glass_sphere_observer_draws_and_gains_once_a_turn`, `test_depths_card_gains.py::...[Glass-Sphere Observer]` |
| Leviathan Wake | your Leviathans get +1/+0 for each of your Vessels at DEEP or CRUSH, up to +3 (a dynamic boost over your Leviathans; the Doctrine gets nothing) | Source gets +1/+0 for each deep friendly Vessel, capped at +3. | Your Leviathans get +1/+0 for each of your Vessels at DEEP or CRUSH, up to +3. | `::test_leviathan_wake_gives_your_leviathans_one_power_per_vessel_at_deep_or_crush`, `::test_leviathan_wake_does_nothing_from_the_hand` |
| Apex Sounding | one REACT interceptor on `ATTACK_DECLARED` registered by the Doctrine: a Leviathan of yours that attacks with another attacking Vessel of yours at its band gets +1/+0 until end of turn | A narrow simulated anthem body for Leviathan attacks. | Your Leviathans have Formation 1: +1/+0 until end of turn. | `::test_apex_sounding_pumps_a_leviathan_that_attacks_with_another_vessel_at_its_band`, `::test_apex_sounding_leaves_a_leviathan_alone_or_beside_a_vessel_at_another_band` |

The brief said Echo Repeater's ally is "the first in declaration order, as today". Today's code takes the first allied attacking Submarine in battlefield order (`_attacking_allied_submarines`), and that is kept.

## The rendering as built

- `rules_text.render_text(card)`: the card's keyword display names in `KEYWORDS`' order, one sentence each ("Homing."); for a Mine, its damage sentence and its band; then `card.setup_interceptors.depths_text` and `card.cast_effect_fn.depths_text`. A setup or effect without a sentence raises `ValueError`, so a builder cannot make a card that prints nothing for a rule (`test_a_rule_without_a_sentence_cannot_make_an_abys_card`). The makers call it; the test calls it on each card's stored data.
- `abys_vessel`, `abys_crew`, `abys_weapon`, `abys_mine`, `abys_action`, `abys_doctrine` take explicit arguments and no text. The one exception: `abys_vessel(is_flagship=True, text=...)`, because `make_abys_flagship` in `abyssal_expanse/decks.py` (DEP-11's file) passes its Flagship's rule, which is the engine's and carried by no setup; any other card that passes `text` raises `TypeError`.
- `equipment_setup(power, hull, keywords, abilities)` builds a Crew's or Weapon's `make_equipment_setup` with the same arguments `make_crew` and `make_weapon` passed, and its sentence.
- An ability's button description is its sentence without the cost (`_ability_text`), so the hand-written "Deal 2 damage." / "Scan target." / "Draw and gain TC." are gone. The bot's text sniff (`_ability_emits_damage`, `_ability_is_utility_draw`) classifies each ABYS ability as before.

Each builder's sentence, with one card:

| Builder | Sentence | Card |
|---|---|---|
| `make_vent_setup(tc, sc, pump, draw)` | Vent: gain 1 TC and 1 SC, and draw 1. | Admiral of the Vents |
| `make_salvage_setup(tc, sc, draw, drone)` | Salvage: draw 2 and create an Abyss Drone (1/1, Homing) at SURFACE. | Last Bolt Leviathan |
| `make_formation_attack_setup(n, power, draw, flag_damage)` | Formation 1: +1/+0 until end of turn and deal 2 damage to the enemy Flagship. | Lantern-Back Colossus |
| … `same_depth_only=False` | When this attacks with another of your Vessels, it gets +2/+0 until end of turn. | Convoy Tender |
| … `subtype=` | Your Leviathans have Formation 1: +1/+0 until end of turn. | Apex Sounding |
| `make_scan_etb_setup(count, damage_detected, draw_if_any)` | When this enters, Scan the opposing Vessel longest in play and draw 1 if there was one. | Probe Scribe |
| `make_pressure_setup(power, hull, keywords)` | Pressure: +1/+1. | Cathedral Ray |
| `make_same_depth_lord_setup(subtype, power, hull, keyword)` | Your Convoy Vessels at its band get +1/+1. | Quartermaster Sato |
| `make_depth_end_charge_setup(tc, sc, drones)` | At the start of your Surface phase, gain 1 TC and 1 SC. | Convoy Charter |
| `make_dive_phase_scan_setup(count)` | At the start of your Dive phase, Scan the enemy Flagship. | Listening Net |
| `make_damage_flagship_draw_setup()` | Whenever this deals combat damage to the enemy Flagship, draw 1. | Abyss Cartographer |
| `make_simple_activated_setup(cost, …, once_per_turn)` | {1S}: draw 1 and gain 1 TC. Once each turn. | Glass-Sphere Observer |
| `granted_ability(cost, …)` inside `equipment_setup` | Equipped Vessel has "{1S}: gain 1 TC. Once each turn." | Magma Intake |
| `equipment_setup(power, hull, keywords)` | Equipped Vessel gets +1/+2 and Homing. | Pressure Crown |
| `make_pressure_count_setup(subtype, cap)` | Your Leviathans get +1/+0 for each of your Vessels at DEEP or CRUSH, up to +3. | Leviathan Wake |
| `compose_setups(...)` | its parts' sentences in order | Old Hundred Fathoms |
| `action_damage(amount)` | Deal 4 damage to the opposing Vessel with the least hull left, the Flagship included. | Superheated Lance |
| `action_scan_damage(amount, count)` | Scan the enemy Flagship and deal 2 damage to it. | Marked for Depth Charges |
| `action_draw_charge(draw, tc, sc)` | Draw 1, and gain 1 TC and 1 SC. | Grant Extension |
| `action_create_drones(count)` | Create 3 Abyss Drones (1/1, Homing) at SURFACE. | Hold the Route |
| a Mine (`render_text`) | Deals 3 damage to the enemy Vessel that sets it off and detects it. Laid at MID unless you choose another band. | Cold Pressure Mine |

Mechanic names: none added. `keywords.py` gained the constants `VENT`, `SALVAGE`, `PRESSURE`, `FORMATION`, `SCAN`, which `MECHANICS` now uses; every name and value is as before.

Where a builder's arguments change what its mechanic means, the sentence says what the code does:

- `make_formation_attack_setup(same_depth_only=False)` counts attacking allies at any band, which is not Formation: it prints "When this attacks with another of your Vessels, …" or "… with 2 or more other Vessels of yours, …". Cards: Convoy Tender, Depth-Flag Runner, Twin-Line Frigate, Screen Cutter. A `subtype` with `same_depth_only=False` raises, since it would print Formation for a rule that is not.
- `make_formation_attack_setup(subtype=…)` (Apex Sounding) is Formation applied to your Leviathans' attacks: "Your Leviathans have Formation 1: …".
- `make_pressure_count_setup` is not Pressure (a count of your Vessels at DEEP or CRUSH, not this Vessel's band), so it does not print Pressure.
- Targets the code picks are said as it picks them: `_lowest_hull` over the opposing Vessels, which include the Flagship ("the opposing Vessel with the least hull left, the Flagship included"); a scan on entering skips the Flagship and takes the opposing Vessels longest in play (battlefield order); `action_scan_damage` and `make_dive_phase_scan_setup` take the first opposing Vessels on the battlefield, and the enemy Flagship is always the first, so they print "Scan the enemy Flagship and …" (probe `probes/probe_targets.py`).
- A Mine's band: `lay_mine` lays it at the band chosen; the server sends the printed band when a person chooses none and the bot always sends it, so the text says "Laid at MID unless you choose another band" rather than a fixed band.
- `_draw` draws at least 1, so `action_draw_charge` prints `max(1, draw)`.
- Phases are named as the code fires them: "At the start of your Surface phase" (`PHASE_START` `surface`), "At the start of your Dive phase".

A sample of the 160 ABYS texts that changed (all 160, old and new, in `abys_text_old_new.tsv`):

| Card | Old | New |
|---|---|---|
| Pressure Calf | Vent - gain 1 SC. | Bottom-crawler. Vent: gain 1 SC. |
| Ridgeback Whale | Large pressure threat. | Vent: gain 1 TC. |
| Old Hundred Fathoms | Homing. Pressure +2/+0. Salvage - draw 2. | Homing. Bottom-crawler. Pressure: +2/+0. Salvage: draw 2. |
| Last Bolt Leviathan | Salvage attrition Vessel. | Homing. Salvage: draw 2 and create an Abyss Drone (1/1, Homing) at SURFACE. |
| Lantern-Back Colossus | Formation 1 - deal 2 to opposing Flagship. | Homing. Formation 1: +1/+0 until end of turn and deal 2 damage to the enemy Flagship. |
| Convoy Tender | Formation 1 - +2 power EOT. | Reach. When this attacks with another of your Vessels, it gets +2/+0 until end of turn. |
| Probe Scribe | ETB scan 1; if you do, draw 1. | When this enters, Scan the opposing Vessel longest in play and draw 1 if there was one. |
| Cold Census Cruiser | Research scan/draw support. | Reach. When this enters, Scan the opposing Vessel longest in play and deal 1 damage to it. |
| Cathedral Ray | Large pressure threat. | Bottom-crawler. Pressure: +1/+1. |
| Quartermaster Sato | Same-depth Convoy lord. Surface phase gain 1 TC. | Reach. Your Convoy Vessels at its band get +1/+1. At the start of your Surface phase, gain 1 TC. |
| Convoy Charter | At your Surface phase gain 1 TC and 1 SC. | At the start of your Surface phase, gain 1 TC and 1 SC. |
| Listening Net | At your Dive phase, scan 1 opposing Vessel. | At the start of your Dive phase, Scan the enemy Flagship. |
| Abyss Cartographer | Research scan/draw support. | Homing. Whenever this deals combat damage to the enemy Flagship, draw 1. |
| World-Shell Sleeper | {2S}: deal 2 to a target opposing Vessel. | Bottom-crawler. {2S}: deal 2 damage to the opposing Vessel with the least hull left, the Flagship included. |
| Faultline Snare-Sub | Scan/minefield support Vessel. | {1S}: Scan the opposing Vessel with the least hull left, the Flagship included. |
| Rift Geologist | Equipped Vessel gets +0/+1 and bottom_crawler. | Equipped Vessel gets +0/+1 and Bottom-crawler. |
| Cold Pressure Mine | Mine for 3 at MID; detects. | Deals 3 damage to the enemy Vessel that sets it off and detects it. Laid at MID unless you choose another band. |
| Boiler Breach | Deal 2 to the lowest-hull opposing Vessel. | Deal 2 damage to the opposing Vessel with the least hull left, the Flagship included. |
| Marked for Depth Charges | Scan 1 and deal 2 to it. | Scan the enemy Flagship and deal 2 damage to it. |
| Grant Extension | Draw 1 and gain 1 TC/SC. | Draw 1, and gain 1 TC and 1 SC. |
| Hold the Route | Create three homing Drone tokens. | Create 3 Abyss Drones (1/1, Homing) at SURFACE. |

Glass-Sphere Observer, Magma Intake, Leviathan Wake and Apex Sounding are in the six-card table.

## The census

`UNDONE` (29 cards) in `tests/cards/depths/test_depths_card_census.py`. Found by `census.py` (scratch), which plays every one of the 330 cards in the rig through its canonical events (enter by the real play path; the Dive and Surface phase starts, own and the opponent's; a dive and a surface; an attack with six allies at its band, with a failed detection of it; a Drone made; a Vessel deployed; an undetection; its abilities; a Mine set off; a death) and wraps every interceptor and triggered ability of the card to record what it made; then each flagged card was probed through a real path (`probes/probe_census.py`, output `probes/probe_census.txt`). Checks: (a) text but no setup, cast effect, ability or attribute the engine reads; (b) a setup that registers nothing; (c) a trigger that ran and made nothing, or a card none of whose interceptors made anything; (d) a choice no Depths path asks; (e) DEP-6's names; (r) found by reading the code.

| Card | Set | Printed text | What the code does (why) | Found by | Decks that hold it |
|---|---|---|---|---|---|
| Bathyscaphe Pilot | SUBS | Equipped Vessel's dives cost 0. | no setup: a dive still costs 1 Sonar (probe: SC 3 → 2) | a, c, e | none |
| Dive Master | SUBS | Equipped Vessel's dives cost 0. | sets `depths_dive_cost_zero`, which the engine never reads: a dive costs 1 (probe) | c, e | none |
| Deep Vector Doctrine | SUBS | The first dive each turn for each Vessel you control is free. | registers nothing: a dive costs 1 (probe) | b, c, e | none |
| Thermocline Cloak | SUBS | Equipped Vessel: detection cost +2 while at MID/DEEP/CRUSH. | no setup: the price is unchanged | a, c, e | none |
| Cold-Water Engineer | SUBS | Equipped Vessel: each Crush-Dive trigger fires twice. | registers nothing | b, c, e | none |
| Helm Officer | SUBS | Equipped Vessel can fire from one band shallower than its actual depth. | registers nothing; every Vessel may already fire from a shallower band | b, c | none |
| Hydrophone Operator | SUBS | Equipped Vessel: at your upkeep, look at top card of opponent's library. | its Dive-phase trigger emits `PRIORITY_PASS`, which does nothing (probe) | e | none |
| Kriegsmarine Banner | SUBS | Your Submarines that entered this turn lose summoning sickness. | clears the flag on entering, then `deploy_vessel` sets it again: "No legal attackers" the turn it entered (probe) | c | none |
| Line Ahead Doctrine | ABYS | Your Convoy Vessels at its band get +1/+0. | a Doctrine's `depth_band` is None, so no Vessel is at its band: a Convoy Vessel keeps its power (probe) | c | ABYS_convoy |
| Scuba Saboteur | SUBS | … you may put a Mine card from your hand on the battlefield free at any depth. | emits `MAY_SACRIFICE`, which nothing handles; no Mine is put in play | d, e | none |
| Strike Group Bonsai | SUBS | Two target Drones you control attack as one (combine power for one strike, both tap). | taps both Drones, so neither attacks | e | none |
| Coordinated Strike | SUBS | Up to 3 target Submarines you control gain Wolfpack 1 EOT and untap. | gives +1/+0 until end of turn, not Wolfpack 1; untaps by writing `tapped` | r | none |
| Hangar Tech | SUBS | Equipped Carrier produces 1 extra Drone token per trigger. | the bonus is per player: on one of two Escort Carriers, both make 2 Drones (probe: 4, against 1 for one bare Carrier) | c | none |
| Catapult Officer | SUBS | Equipped Carrier produces +1 Drone per trigger. | as Hangar Tech (same setup) | c | none |
| Drone Catapult | SUBS | Equipped Carrier creates 1 additional Drone per trigger. | as Hangar Tech (same setup) | c | none |
| Skipjack Drone | SUBS | When this is sunk, you may pay {1T} to create a 1/1 Drone token. | creates the Drone free and asks nothing (probe: TC 3 → 3, 1 Drone) | d | **SUBS_carrier (served)** |
| Black Sea Veteran | SUBS | … Crush-Dive: detect target Vessel an opponent controls (free). | no path asks for the target: it detects the undetected opposing Vessel longest in play | d | none |
| Implosion Strike | SUBS | Sacrifice a Vessel at DEEP: … | no path asks which: it takes your Vessel at DEEP with the most hull | d | none |
| Kamikaze Run | SUBS | Sacrifice a Drone: … | no path asks which: it takes your Drone with the least power | d | none |
| Dive Order | SUBS | Up to 2 Vessels you control dive 1 band (free). | no path asks which: your 2 shallowest dive | d | none |
| Surface Order | SUBS | Up to 2 Vessels you control surface 1 band. | no path asks which: your 2 deepest surface | d | none |
| Dönitz's Recall | SUBS | Untap up to 2 tapped Submarines you control. | no path asks which: the 2 tapped ones longest in play | d | none |
| Bridge Logbook | SUBS | At your upkeep, scry 1. | its `SCRY` leaves a `PendingChoice` that no Depths path answers (the turn manager awaits only its discard choice; inferred from reading `depths_turn.py`); the library stays as it was (probe) | probe | none |
| Periscope Sweep | SUBS | Detect target Vessel; if it has cost 3 or less, also tap it. | works by writing `tapped` directly: no event, no log line, no trigger | e | none |
| Reload at Dock | SUBS | Untap target Submarine and remove all damage from it. | works by writing `damage` and `tapped` directly | e | none |
| Repair Crew | SUBS | Equipped Vessel: at your upkeep, remove 1 damage from it. | works by writing `damage` directly (probe: 2 → 1 at the Dive phase) | c | none |
| Acoustic Camouflage | SUBS | Your Vessels enter the battlefield with Silent Running. | works by writing `abilities` and `detected` directly (probe) | c | none |
| Hangar Bay Doctrine | SUBS | Your Carriers create 1 extra Drone per trigger. | works through a per-player bonus written into `turn_data` (probe: 2 Drones) | c | none |
| Carrier Battle Group | SUBS | Your Carriers have +0/+3; create 1 additional Drone per trigger. | as Hangar Bay Doctrine (probe) | c | none |

Tests: `test_every_undone_card_is_a_depths_card`; `test_no_served_deck_holds_an_undone_card_but_the_known_one` (the served decks hold exactly `{"Skipjack Drone"}` of the list; a fix takes it off both sets, and any other served card in the list fails it); `test_no_card_fixed_by_dep_6b_is_undone`.

Flagged by the tool and not in the census, each checked: the five ABYS Mines' "choose another band" (a real choice: the board's drop and the server's band); Forward Torpedo Tube, Spare Torpedo, Wire-Guided Spread, Frogman Squad (their abilities need a target, so the board asks for one); Battery Drain and Leviathan Wake ("up to" is a cap, not a choice); Iron Discipline (works, DEP-6's tests; the battery made no detection at DEEP); Surface Strike Doctrine (works: Flagship damage 4 → 5 at the real Surface phase after two Submarines attacked); Leviathan Wake's and Threat Board Analyst's query handlers (they pass on a read with nothing to add).

For DEP-11, beside the census:

- The ABYS Vent loop (§4.12 item 68): a Vent Vessel that surfaces and dives again gains its Vent each turn (`make_vent_setup` has no once-each-turn limit). A design question, not a card whose text is false.
- True but probably not designed: 12 ABYS cards scan or hit the enemy Flagship because it is the first opposing Vessel on the battlefield: Listening Net, Sonar Fence Guard, Sonar Mathematician, Lantern Array, Abyssal Exclusion Zone, Net Captain Orlov and Professor Vela (Dive-phase scans), Black Box Warning, Peer Review, Ping Cascade, No-Sail Order, Marked for Depth Charges. A Dive-phase scan of the Flagship does nothing useful. The least-hull damage picks (5 Actions, 2 abilities) take the Flagship when it has the least hull left, which is always when the opponent has no other Vessel.

## Tests added, deleted, changed

- Added: `tests/cards/depths/test_depths_card_fixes.py` (9 ids; 6 fail at the base), `tests/cards/depths/test_depths_card_abys_text.py` (565 ids), 25 rows of `test_depths_card_gains.py::test_a_gain_card_gains_what_it_prints_and_stops_at_ten[...]` (23 ABYS cards that print their gain only now, Glass-Sphere Observer and Magma Intake; a `_granted` fire mode for a Weapon's ability), 3 census tests in `test_depths_card_census.py`.
- Changed on purpose, my files: `test_depths_card_text.py`'s five checks now cover every Depths card; its ids are renamed (`test_a_subs_card_names_each_keyword_it_has[*]` → `test_a_card_names_each_keyword_it_has[*]`, 150 → 330; `test_a_subs_card_prints_each_keyword_and_mechanic_as_the_vocabulary_spells_it[*]` → `test_a_card_prints_…[*]`, 150 → 330; `test_no_subs_card_prints_a_design_note` → `test_no_card_prints_a_design_note`; `test_every_keyword_a_subs_card_has_is_in_the_vocabulary` → `test_every_keyword_a_card_has_is_in_the_vocabulary`; `test_every_crush_dive_vessel_says_crush_dive` keeps its id and walks all cards, still 9 tagged).
- Deleted: no test file.
- Flips in files I do not own: none (proof 5, proof 10).

## Not done

- Proof 4's placeholder grep over `tests` is not empty: the regression test must name the sentences it forbids.
- Skipjack Drone stays in a served deck while its text is false: the brief keeps served cards and their text unchanged, so it is listed and pinned by the census test, not fixed.

## Breaks for other units

- DEP-11: Skipjack Drone (SUBS_carrier, served) prints "you may pay {1T}" and creates its Drone free; fix the text ("When this is sunk, create a 1/1 Drone token at SURFACE.") or the card, then take it off `UNDONE` and `SERVED_AND_UNDONE`.
- DEP-11: `make_abys_flagship` (`abyssal_expanse/decks.py`) passes `text` and `is_flagship` to `abys_vessel`; built with `make_vessel` as `make_subs_flagship` is, `abys_vessel` could drop both.
- DEP-11: ABYS_convoy holds Line Ahead Doctrine, which does nothing; the census and the two notes above (the Vent loop, the Flagship-first scans).
- DEP-8 (engine): `lay_mine` falls back to PERISCOPE when sent no band, not to the card's printed band (the server and the bot send the printed band; a direct caller gets PERISCOPE).
- DEP-10: the medium bot sends its own target to an ABYS damage ability (the lowest-hull opposing Vessel with hull left, else the Flagship), which the effect uses over its own pick; a person's board sends none (`targets_required` 0), so the printed default is what a person gets.
- DEP-12: the glossary's entries for Vent, Salvage, Pressure, Formation and Scan come from `keywords.py`; an ABYS card prints the Abyss Drone's stats in its text.
