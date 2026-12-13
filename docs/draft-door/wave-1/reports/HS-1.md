# HS-1 report: dead Hearthstone code and one definition per card

Branch `hd-w1/HS-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Written 2026-12-12.

## What changed for a player or a caller

- A player sees nothing different. The nine class decks resolve to the same card names, counts, costs, stats, rules text and effect functions as at the base. So does the deckbuilder's Hearthstone pool (`game_registry._hs_pool_dict`, 380 names). Both were compared field by field, before and after.
- Every Hearthstone card name now has one `CardDefinition` (544 names). At the base, 12 names had two. `basic.WISP is classic.WISP` is now true, and the same holds for the other 11.
- Code that imported basic.py's copies of the 10 duplicated minions now gets the copy the decks use. Its rules text ends in a full stop, and Acidic Swamp Ooze destroys the enemy weapon card. Basic's Ooze only zeroed the player's weapon numbers and left the weapon card on the battlefield.
- `classic.FIERY_WAR_AXE` now costs 3. It cost 2 at the base, but the decks used basic's 3-mana axe.
- `decks.py` imports each card by name from the module that defines it. It no longer star-imports eleven modules, so module load order cannot change a deck.
- These are gone: `scripts/play/meta_tournament.py`, `scripts/stress/stress_test_hearthstone.py` and `scripts/stress/stress_test_stormrift.py`; `HearthstoneAttack`; the `get_attack_decision` slot; four MTG no-op methods on `HearthstoneCombatManager`; three no-op phase overrides on `HearthstoneTurnManager`; and `add_temporary_crystal`, `add_empty_crystal` and `refill_crystals`.

## Commits

1. `220500e5c1891f939b8cb233eb29369a9aa6ae49` refactor(hearthstone): delete dead HS scripts and engine stubs
2. `de917de0c94e96ca762c0c62f956b72bccb2bfc7` refactor(hearthstone): one definition per card name
3. `16320190b69f3760a57ee916b76ee857f9f5e12e` test(hearthstone): list each duplicate's holders once in the one-definition failure message
4. This report.

## Files changed (added / removed)

| File | + | - |
|---|---|---|
| `scripts/play/meta_tournament.py` | 0 | 495 |
| `scripts/stress/stress_test_hearthstone.py` | 0 | 463 |
| `scripts/stress/stress_test_stormrift.py` | 0 | 326 |
| `src/cards/hearthstone/basic.py` | 14 | 196 |
| `src/cards/hearthstone/classic.py` | 1 | 1 |
| `src/cards/hearthstone/decks.py` | 169 | 11 |
| `src/cards/hearthstone/warrior.py` | 1 | 1 |
| `src/engine/hearthstone_combat.py` | 1 | 35 |
| `src/engine/hearthstone_mana.py` | 0 | 29 |
| `src/engine/hearthstone_turn.py` | 0 | 14 |
| `tests/hearthstone/unhappy/test_hs_unhappy61.py` | 0 | 23 |
| `tests/test_hearthstone_one_definition.py` | 249 | 0 |
| `docs/draft-door/wave-1/reports/HS-1.md` | this file | 0 |

## The 12 duplicated names

Every survivor lives in `classic.py`. `basic.py` imports them under its own names, which include `ACIDIC_SWAMP_OOZE_BASIC` and `NOVICE_ENGINEER_BASIC`, because one test file imports each of those names. `warrior.py` imports the two weapons from `classic.py`. `classic.py` imports neither module, so there is no import cycle.

Each survivor is the definition the decks and the deckbuilder pool already resolved to at the base. The star imports let `classic` overwrite `basic` for the minions, and `warrior`'s re-export of `basic` overwrite `classic` for the two weapons. For that reason no deck's text or stats changed.

| Name | In decks | Survivor and why | Deck text/stats, old → new | What a `basic.X` / `classic.X` importer sees change |
|---|---|---|---|---|
| Acidic Swamp Ooze | none | classic's. Text as printed. Its battlecry destroys the weapon card. | — | `basic.ACIDIC_SWAMP_OOZE_BASIC`: text gains "."; the battlecry now emits `OBJECT_DESTROYED` on the weapon card. Before, it zeroed `weapon_attack`/`weapon_durability` and left the card on the battlefield. |
| Arcanite Reaper | Warrior ×1 | classic's object; both copies were identical (5 mana 5/2, no text) | unchanged ({5} 5/2, no text) | none |
| Bloodfen Raptor | none | classic's; identical copies (Beast 3/2) | — | none |
| Boulderfist Ogre | Mage, Shaman | classic's; identical copies | unchanged ({6} 6/7) | none |
| Chillwind Yeti | Paladin, Priest, Shaman | classic's; identical copies | unchanged ({4} 4/5) | none |
| Fiery War Axe | Warrior ×2 | The 3-mana axe the Warrior deck uses and lists in its "3-cost" slot (basic's stats), now at classic's site. Classic's copy cost {2}. | unchanged ({3} 3/2, no text) | `classic.FIERY_WAR_AXE`: {2} → {3} |
| Harvest Golem | Mage, Paladin, Rogue, Warlock, Druid | classic's (text as printed; same Damaged Golem deathrattle) | unchanged | `basic.HARVEST_GOLEM`: text gains "." |
| Ironforge Rifleman | none | classic's (text as printed; same battlecry) | — | `basic.IRONFORGE_RIFLEMAN`: text gains "." |
| Novice Engineer | none | classic's (text as printed; same battlecry) | — | `basic.NOVICE_ENGINEER_BASIC`: text gains "." |
| Sen'jin Shieldmasta | Warrior, Paladin, Priest, Druid | classic's (`keywords={"taunt"}`, the same Taunt ability) | unchanged ({4} 3/5 Taunt) | `basic.SEN_JIN_SHIELDMASTA` now carries a setup function that registers nothing |
| Shattered Sun Cleric | Warlock ×2 | classic's (text as printed; same battlecry) | unchanged | `basic.SHATTERED_SUN_CLERIC`: text gains "." |
| Wisp | none | classic's; identical copies | — | none |

The brief says basic's Fiery War Axe "has empty text". Both copies had empty text. The printed card has no rules text, so empty is correct. The copies differed only in cost.

## Proofs

**The new test fails at the base and passes at the head.** I ran the base from its own checkout, because in this worktree `pytest.ini`'s `pythonpath = .` puts the worktree's `src` ahead of `PYTHONPATH`. A probe test prints which `src` each run loaded.

```
cd hd-bots && PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=. python3 -m pytest -p no:cacheprovider -c pytest.ini --rootdir=. -q -s <scratch>/basecheck/test_which_src.py <scratch>/basecheck/test_hearthstone_one_definition.py
SRC USED: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/hd-bots/src/cards/hearthstone/basic.py
E       AssertionError: card names with more than one definition: {'Wisp': [['basic.BASIC_CARDS', 'basic.WISP', 'decks.BASIC_CARDS'], ['classic.CLASSIC_CARDS', ...]], ... 12 names
1 failed, 2 passed

cd hd-w1/HS-1 && PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q -s <scratch>/basecheck/test_which_src.py tests/test_hearthstone_one_definition.py
SRC USED: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/hd-w1/HS-1/src/cards/hearthstone/basic.py
3 passed
```

The deck test passes at the base by construction, because it records the base lists.

**Census of definitions by name** (every module attribute in `src/cards/hearthstone/`, through lists and dicts). An AST scan of the `make_*(name=...)` calls agrees: 556 calls, 544 names, 12 duplicated, all at module level.

```
head: names: 544 names with >1 object: 0
base: names: 544 names with >1 object: 12
```

**Decks and the deckbuilder pool are unchanged.** `deck_snapshot.py` serializes each deck card's name, count, cost, types, subtypes, power, toughness, text, rarity, abilities and battlecry/deathrattle/spell function names. `registry_snapshot.py` does the same for every name in `_hs_pool_dict()`. Base from `hd-bots`, head from this worktree:

```
diff base_decks.json head_decks.json && echo "decks identical: names, counts, cost, stats, text, abilities, effect functions"
decks identical: names, counts, cost, stats, text, abilities, effect functions
diff base_registry.json head_registry.json && echo "deckbuilder HS pool identical"
deckbuilder HS pool identical
```

**Imports.**

```
PYTHONPATH=. python3 -c "import src.cards.hearthstone"   -> ok
PYTHONPATH=. python3 -c "import src.server.main"         -> ok
```

**The brief's test set.**

```
PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone*.py tests/hearthstone/unhappy/test_hs_unhappy61.py
615 passed, 2 warnings in 11.31s
```

**Deletions have no caller.** At the base, the three script basenames had no hit in `.claude`, `.codex`, `scripts`, `prompts`, `Makefile`, `deploy.sh`, `Dockerfile`, `src` or `frontend/src` (searched with `git grep` in the HEAD tree, so the sparse checkout hides nothing). The head tree has no hit for any deleted path or name:

```
git grep -nE 'meta_tournament|stress_test_hearthstone|stress_test_stormrift|HearthstoneAttack\b|get_attack_decision|add_temporary_crystal|add_empty_crystal|refill_crystals' HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests
git grep exit=1
```

The no-op phase and combat methods are called only from `TurnManager.run_turn` (`turn.py:178-197`) and `TurnManager._run_combat_phase` (`turn.py:287`). `HearthstoneTurnManager.run_turn` replaces the first and never calls `super()`. The one test that calls `_run_beginning_phase` (`tests/test_game_design_rules.py:22`) uses an MTG `Game()`.

**suite_diff** (coordinator's base files, run_suite.py at `16320190b`):

```
python3 run_suite.py hd-w1/HS-1 <scratch>/w1/HS-1 after      -> pytest exit 1, direct files 26
253 failed, 12129 passed, 24 skipped, 53 warnings in 233.26s     (base: 253 failed, 12141 passed, 24 skipped)
python3 suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt
MISSING  tests.hearthstone.unhappy.test_hs_unhappy61.TestExcessManaCrystalsWasted::test_add_empty_crystal_at_10_stays_at_10 (was passed)
MISSING  tests.hearthstone.unhappy.test_hs_unhappy61.TestExcessManaCrystalsWasted::test_excess_gain_from_card_effect_wasted (was passed)
MISSING  tests.test_hearthstone_core_interceptors::test_card_interceptor[classic-battlecry-Acidic_Swamp_Ooze] (was passed)
MISSING  ...[classic-battlecry-Ironforge_Rifleman], [classic-battlecry-Novice_Engineer], [classic-battlecry-Shattered_Sun_Cleric],
         [classic-deathrattle-Harvest_Golem], [classic-vanilla_minion-Arcanite_Reaper], [classic-vanilla_minion-Bloodfen_Raptor],
         [classic-vanilla_minion-Boulderfist_Ogre], [classic-vanilla_minion-Chillwind_Yeti], [classic-vanilla_minion-Fiery_War_Axe],
         [classic-vanilla_minion-Sen_jin_Shieldmasta], [classic-vanilla_minion-Wisp] (each was passed)
NEW      tests.test_hearthstone_one_definition::test_class_decks_hold_the_same_cards_as_at_the_base: passed
NEW      tests.test_hearthstone_one_definition::test_every_hearthstone_card_name_has_one_definition: passed
12418 base ids, 12406 after, 16 differences
```

No test present at both commits changed outcome, and no direct-run file changed its exit code. The 16 differences are the ones explained below.

**Reruns of the differing ids.** I ran the 14 missing ids twice at the base: `14 passed` both times. At the head they are not generated (`ERROR: not found`, `no tests ran`) both times. I ran the 2 new ids, plus the 12 `basic-*` ids of `test_hearthstone_core_interceptors.py` that now cover the survivors, twice at the head: `14 passed, 392 deselected` both times. No id is flaky.

## Test ids deleted

- `tests/hearthstone/unhappy/test_hs_unhappy61.py::TestExcessManaCrystalsWasted::test_add_empty_crystal_at_10_stays_at_10`
- `tests/hearthstone/unhappy/test_hs_unhappy61.py::TestExcessManaCrystalsWasted::test_excess_gain_from_card_effect_wasted`

Both tests asserted only the 10-crystal cap inside `add_empty_crystal`, and no engine path or card calls that function. A direct state write in its place would assert only the test's own arithmetic, so the brief's other option was taken. The real caps live in Wild Growth (`druid.py:100-105`) and Nourish (`druid.py:444-453`), which neither test exercised.

## Test ids whose outcome changed

None changed outcome. Twelve ids are no longer generated. `test_hearthstone_core_interceptors.py` tests each distinct card object once, under the first file label that lists it, and the merged cards are now one object that `BASIC_CARDS` lists first. So each `classic-*` id below is gone, and its card is still tested under the matching `basic-*` id, which passes at the head:

`test_card_interceptor[classic-battlecry-Acidic_Swamp_Ooze]`, `[classic-battlecry-Ironforge_Rifleman]`, `[classic-battlecry-Novice_Engineer]`, `[classic-battlecry-Shattered_Sun_Cleric]`, `[classic-deathrattle-Harvest_Golem]`, `[classic-vanilla_minion-Arcanite_Reaper]`, `[classic-vanilla_minion-Bloodfen_Raptor]`, `[classic-vanilla_minion-Boulderfist_Ogre]`, `[classic-vanilla_minion-Chillwind_Yeti]`, `[classic-vanilla_minion-Fiery_War_Axe]`, `[classic-vanilla_minion-Sen_jin_Shieldmasta]`, `[classic-vanilla_minion-Wisp]`.

## Not done

Nothing the brief asked for is left undone.

## Breaks met that belong to another unit

- `README.md:50` names `scripts/stress/stress_test_hearthstone.py` as an example of a stress test, and this unit deleted that script. README is outside the brief's grep list and is DC-1's file this wave.
- Nightmare (`src/cards/hearthstone/classic.py:2754`, the Ysera Dream card) raises `NameError: name 'Interceptor' is not defined` when cast on a minion, at both the base and the head. `nightmare_effect` uses `Interceptor`, `InterceptorResult`, `InterceptorAction`, `InterceptorPriority` and `new_id` without importing them (ruff F821 at `classic.py:2771-2785`). No unit names it. HS-3 owns `src/cards/hearthstone/*.py` next, in wave 2.
