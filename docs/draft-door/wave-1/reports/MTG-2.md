# MTG-2 report: trample and menace

Branch `hd-w1/MTG-2`, base `7fdc571e6`.

## What changed for a player

- A blocked attacker with trample now assigns lethal damage to each blocker in block order and the rest to the player or planeswalker it attacks. Lethal damage is 1 if the attacker has deathtouch, otherwise toughness minus damage already marked. A blocker that has left the battlefield needs none (CR 702.19e). Before this change, a 5/5 trampler blocked by a 1/1 dealt 5 to the blocker and 0 to the player. It now deals 1 to the blocker and 4 to the player.
- A block of a menace attacker by exactly one creature is now refused: the engine emits no `BLOCK_DECLARED`, the creature does not block, and the attacker is unblocked. Before this change, one creature could block a menace attacker because the check was a `pass`.
- `CombatManager.check_blocks(defender_id, declarations)` returns `(accepted, refused)`. Each entry in `refused` is `(declaration, reason)`, for example `"Menacer has menace: block it with two or more creatures"`. `_declare_blockers_step` uses it. MTG-5 can use it to show a human why a block was refused. It replaces the boolean `_can_block`, which had no caller outside `combat.py` (`git grep -n "\._can_block(" HEAD` finds only `src/ai/evaluator.py`'s own method and `combat.py`). It also refuses a blocker that is not a creature on the battlefield.
- Non-trample damage assignment, first strike and lifelink are unchanged.

## Commits

1. `ff8c9f7a7` fix(mtg combat): trample assigns lethal to blockers then the rest to the player; menace refuses a lone blocker
2. this report

## Files changed

| File | Added | Removed |
|---|---|---|
| `src/engine/combat.py` | 100 | 73 |
| `tests/test_mtg_combat_rules.py` (new) | 191 | 0 |
| `docs/draft-door/wave-1/reports/MTG-2.md` (new) | this file | 0 |

## Proofs

**1. The engine path before and after.** This probe runs `CombatManager.run_combat()` on a bare `Game`, with the attack and block handlers the session sets. Script: `scratchpad/hd/w1/MTG-2/probe.py`.

At the base:
```
(5, 5, 'trample') vs [(1, 1)]: life 20, damage [('B0', 5), ('Atk', 1)], blocks declared 1
(5, 5, 'trample', 'deathtouch') vs [(3, 3)]: life 20, damage [('B0', 5), ('Atk', 3)], blocks declared 1
(2, 2, 'menace') vs [(1, 1)]: life 20, damage [('B0', 2), ('Atk', 1)], blocks declared 1
(2, 2, 'menace') vs [(1, 1), (1, 1)]: life 20, damage [('B0', 1), ('B1', 1), ('Atk', 1), ('Atk', 1)], blocks declared 2
```
At the head:
```
(5, 5, 'trample') vs [(1, 1)]: life 16, damage [('B0', 1), ('player', 4), ('Atk', 1)], blocks declared 1
(5, 5, 'trample', 'deathtouch') vs [(3, 3)]: life 16, damage [('B0', 1), ('player', 4), ('Atk', 3)], blocks declared 1
(2, 2, 'menace') vs [(1, 1)]: life 18, damage [('player', 2)], blocks declared 0
(2, 2, 'menace') vs [(1, 1), (1, 1)]: life 20, damage [('B0', 1), ('B1', 1), ('Atk', 1), ('Atk', 1)], blocks declared 2
```

**2. The regression tests at the head.** Passed.
`PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_combat_rules.py`
```
..........                                                               [100%]
10 passed in 0.32s
```

**3. The same tests against the base's code.** 8 of 10 fail. The command runs from `/private/tmp` with `-c /dev/null` so that the worktree's `pytest.ini` (`pythonpath = .`) does not put the head's `src` first:
`cd /private/tmp && PYTHONPATH=<hd-bots> python3 -m pytest -p no:cacheprovider -q -c /dev/null --rootdir=/private/tmp -o asyncio_mode=auto <MTG-2>/tests/test_mtg_combat_rules.py`
```
FAILED ::test_trampler_blocked_by_a_1_1_deals_4_to_the_player - AssertionErro...
FAILED ::test_deathtouch_trampler_needs_only_1_per_blocker - AssertionError: ...
FAILED ::test_trample_counts_damage_already_marked_on_the_blocker - Assertion...
FAILED ::test_trample_over_two_blockers_gives_each_lethal_then_the_player - a...
FAILED ::test_double_strike_trampler_hits_the_player_in_full_once_its_blocker_is_gone
FAILED ::test_lone_blocker_on_a_menace_attacker_is_refused_with_a_reason - As...
FAILED ::test_two_blockers_on_a_menace_attacker_are_allowed - AttributeError:...
FAILED ::test_menace_counts_only_the_blockers_that_may_block - AttributeError...
8 failed, 2 passed in 0.48s
```
- The lone-blocker test fails at the base on its behaviour: `assert not [Event(type=<EventType.BLOCK_DECLARED ...>)]`.
- The two-blocker test fails at the base only because `check_blocks` does not exist there. Its `run_combat` half already passed at the base, because the base allows every block.
- The 2 tests that pass at the base are guards: a trampler short of lethal, and a non-trampler.

**4. The existing combat tests.** Passed.
`PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider $(git grep -l "combat" tests/test_*.py | head) tests/test_mtg_combat_rules.py`
```
281 passed in 3.14s
```

**5. suite_diff at `ff8c9f7a7`.** This uses the coordinator's `run_suite.py` and `suite_diff.py`.
```
NEW      tests.test_mtg_combat_rules::test_attacker_without_trample_still_deals_nothing_past_its_blocker: passed
... (the 10 new ids, all passed)
12418 base ids, 12428 after, 10 differences
```
- pytest at the head: `253 failed, 12151 passed, 24 skipped`. At the base: `253 failed, 12141 passed, 24 skipped`.
- The direct-run files are identical (`diff base_direct.txt after_direct.txt` exits 0).
- The 10 differences are the 10 new ids. No base id changed outcome, so nothing needed a rerun.
- `suite_diff.py` exits 1 only because it counts new ids as differences.

## Tests deleted

None.

## Test outcomes changed

None. Only new ids appear.

## Not done

Nothing the brief asks for.

## Breaks met that belong to others

- **Deathtouch does nothing in the engine.** No engine code reads `deathtouch` (`git grep -n -i deathtouch -- 'src/engine/*.py' 'src/engine/pipeline/**'` finds only the keyword-counter list in `pipeline/_shared.py`). A 3/3 that takes 1 from a deathtouch trampler survives (proof 1, second line). The plan names no unit for this. It belongs to the MTG track, and MTG-10's differential test will meet it.
- **Lifelink does nothing in the engine** (same search, same result). A 5/5 double-strike lifelink attacker leaves its controller at 20. The plan names no unit for this. It belongs to the MTG track.
- **A blocked attacker without trample damages a blocker already in the graveyard.** In the regular step, a double striker whose blocker died in the first-strike step emits `DAMAGE 5` at the dead blocker. By CR 510.1c it should deal no damage. The base does the same. This is not trample's lethal count, so it was left alone. It belongs to the MTG track (MTG-10).
- **The session's `_get_blocks` still assigns one blocker per attacker in list order** (`session.py:2145`). A lone blocker that it sends at a menace attacker is now refused, so that creature blocks nothing. MTG-5 replaces `_get_blocks` and can use `check_blocks` for the reasons.
- **`CombatManager.get_damage_assignment` is never set** by any caller in `src`, `tests` or `scripts`. It is a dead hook in `combat.py`, which this unit owns, and was left because the brief does not ask to delete it.
