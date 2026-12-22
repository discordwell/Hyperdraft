# MC-1 report: Minecraft shared-card mutation and end-of-turn expiry

Branch `hd-w1/MC-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`.

## What a player sees now

- An Enchanting Table raises only the weapon equipped in its own game. Every other Iron Sword, in that game or any other game on the server, still hits for 4. `MINECRAFT_CARDS` keeps its printed values.
- Fog Roll, Bloodmoon Ritual, Inkmoth Surge and Skinwalker give their keyword to the one object they hit. No other copy of that card gains Climb, Aerial or Infect, in that game or another.
- "Until end of turn" effects end when the turn ends: Elder Guardian's +1 on Workers, Blaze's +1 per redstone spend, temporary abilities and end-of-turn interceptors. Damage on mobs and structures still never heals, and permanent grants stay.

## How

- `alpha._enchant_weapon` emits a `PT_MODIFICATION` (+1, `duration: "permanent"`) on the equipped weapon object. `minecraft.avatar_attack` deals the printed `mc_attack` plus `get_power(weapon)`.
- One helper, `alpha._grant_keyword(keyword)`, emits `GRANT_KEYWORD` with `duration: "permanent"`. Fog Roll, Bloodmoon Ritual and Inkmoth Surge use it. It replaces horror's `_grant_keyword_to_target` and phyrexia's `_add_keyword_to`, which are deleted. Skinwalker emits `GRANT_ABILITY` with the target's keywords onto itself. The grants land in the object's `characteristics.abilities`, which `create_object` deep-copies per object (`game.py:309`).
- `minecraft.mc_keywords_of(obj)` returns the card's printed `mc_keywords` plus `obj.characteristics.keywords`.
- `MinecraftTurnManager.run_turn` ends each turn with the base `_do_cleanup_step()`, between `PHASE_END` and `TURN_END`. Its `__init__` sets `state.clear_damage_on_cleanup = False`, so the cleanup keeps damage.

## Commits

1. `1f51ef647afc88cdf205a1c585cde780d7d66357` fix(minecraft): keep card effects in their own game and expire end-of-turn effects
2. `23a38a6142c97b15b9fd360bb8c5e7bf003caeea` test(minecraft): permanent grants and damage survive the new end-of-turn cleanup
3. The commit that adds this report. It touches only this file.

## Files changed (lines added / removed, against the base)

| File | + | − |
|---|---|---|
| `src/cards/minecraft/alpha.py` | 27 | 8 |
| `src/cards/minecraft/horror.py` | 14 | 21 |
| `src/cards/minecraft/phyrexia.py` | 2 | 13 |
| `src/engine/minecraft.py` | 13 | 6 |
| `src/engine/minecraft_turn.py` | 8 | 0 |
| `tests/test_minecraft_regressions.py` (new) | 195 | 0 |
| `docs/draft-door/wave-1/reports/MC-1.md` (this report) | new | 0 |

## Proofs

`$S` is the coordinator's scratch folder for this wave, `<hd-bots>` the base checkout and `<MC-1>` this unit's worktree (local paths, left out of the repository).

**1. The regression tests fail at the base.** The test file is copied to `$S/w1/MC-1/basecheck/` and run against the base's own `src`. `test_where.py` prints which `src` was imported.

```
cd <hd-bots> && PYTHONPATH=. python3 -m pytest -p no:cacheprovider \
  -c <hd-bots>/pytest.ini --rootdir=<hd-bots> \
  $S/w1/MC-1/basecheck/test_where.py $S/w1/MC-1/basecheck/test_minecraft_regressions.py -q -s --tb=line
IMPORTED <hd-bots>/src/engine/minecraft.py
.../test_minecraft_regressions.py:65: AssertionError: assert 5 == 4                                      (game B Iron Sword)
.../test_minecraft_regressions.py:96: AssertionError: assert 'climb' not in {'climb'}                    (Fog Roll)
.../test_minecraft_regressions.py:96: AssertionError: assert 'aerial' not in {'aerial', 'climb'}         (Bloodmoon Ritual)
.../test_minecraft_regressions.py:96: AssertionError: assert 'infect' not in {'aerial', 'climb', 'infect'} (Inkmoth Surge)
.../test_minecraft_regressions.py:96: AssertionError: assert 'aerial' not in {'aerial'}                  (Skinwalker)
.../test_minecraft_regressions.py:125: assert (2, 0) == (0, 2)                                           (game B Zombie climbs the Wall)
.../test_minecraft_regressions.py:189: assert 2 == 1                                                     (Worker pump survives the turn)
7 failed, 1 passed in 0.68s
```

**2. The same copy passes at the head.**

```
cd <MC-1> && PYTHONPATH=. python3 -m pytest -p no:cacheprovider \
  -c <MC-1>/pytest.ini --rootdir=<MC-1> $S/w1/MC-1/basecheck/test_where.py $S/w1/MC-1/basecheck/test_minecraft_regressions.py -q -s --tb=line
IMPORTED <MC-1>/src/engine/minecraft.py
8 passed in 0.68s
```

**3. The brief's test run** (base: 165 Minecraft tests; head: 165 + 7 new).

```
PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_minecraft*.py
172 passed in 4.88s
```

**4. The real engine path** (`$S/w1/MC-1/probe.py`): `mc.play_card`, `mc.avatar_attack` and `MinecraftTurnManager.run_turn`, two games in one process.

```
base (7fdc571e):                                    head:
Iron Sword printed mc_attack after game A: 5        Iron Sword printed mc_attack after game A: 4
 game B fresh Iron Sword hit: 5                      game B fresh Iron Sword hit: 4
 game B zombie keywords: {'climb'}                   game B zombie keywords: set()
Zombie printed mc_keywords after: {'climb'}         Zombie printed mc_keywords after: None
next turn worker 2  blaze 4                         next turn worker 1  blaze 3  worker mods []
```

On both commits, game A's enchanted sword hits for 5, and game A's pumped Worker and Blaze read 2 and 4 during the turn. The Mimicer probe (`$S/w1/MC-1/probe_lib.py`) prints the same at base and head: `mimic power 8`, with the printed Mimicer still `3 3`. At the base it also prints `Skinwalker kw {'aerial'}` on the card definition after one play; at the head, `None`.

**5. No card definition is written anywhere in the Minecraft code.**

```
grep -rnE "card_def\.[a-z_]+ *(=|\+=|-=|\|=)[^=]|setattr\([^)]*card_def|card_def\.characteristics\.[a-z_]+(\.add|\.update|\.append| *=[^=])" \
  src/cards/minecraft src/engine/minecraft.py src/engine/minecraft_turn.py src/ai/minecraft_adapter.py
(no output, exit 1)
```

**6. The deleted helpers have no caller.**

```
grep -rn "_grant_keyword_to_target\|_add_keyword_to" .claude scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests; git grep ... HEAD -- .codex
(no output, exit 1)
```

**7. suite_diff at `23a38a6142c97b15b9fd360bb8c5e7bf003caeea`** (the coordinator's `run_suite.py` into `$S/w1/MC-1/after*`).

```
pytest: 253 failed, 12148 passed, 24 skipped in 239.94s   (base: 253 failed, 12141 passed, 24 skipped)
python3 $S/base/suite_diff.py $S/base/base.xml $S/w1/MC-1/after.xml --deleted --direct $S/base/base_direct.txt $S/w1/MC-1/after_direct.txt
NEW      tests.test_minecraft_regressions::test_enchanting_table_raises_only_the_weapon_in_its_own_game: passed
NEW      tests.test_minecraft_regressions::test_end_of_turn_effects_end_at_turn_end_and_damage_stays: passed
NEW      tests.test_minecraft_regressions::test_fog_roll_climb_reaches_the_bed_only_in_its_own_game: passed
NEW      tests.test_minecraft_regressions::test_keyword_grant_stays_on_the_one_object[Bloodmoon Ritual-aerial-Zombie-False]: passed
NEW      tests.test_minecraft_regressions::test_keyword_grant_stays_on_the_one_object[Fog Roll-climb-Zombie-False]: passed
NEW      tests.test_minecraft_regressions::test_keyword_grant_stays_on_the_one_object[Inkmoth Surge-infect-Zombie-False]: passed
NEW      tests.test_minecraft_regressions::test_keyword_grant_stays_on_the_one_object[Skinwalker, Wearer of Faces-aerial-Skinwalker, Wearer of Faces-True]: passed
12418 base ids, 12425 after, 7 differences
```

The 7 differences are the 7 new ids, all passing. No existing id changed, and no direct-run file's exit code changed. With no differing existing id, no flaky reruns were needed.

## Tests deleted

None.

## Test outcomes changed

None beyond the 7 new ids. No existing test relied on the mutation. `test_horror_mimicer_gains_power_from_target` would have, if The Mimicer had changed (see Not done).

## Behavior differences beyond the two fixes

- Skinwalker copies every keyword the target object has: printed ones, granted ones, and the engine keyword `haste` that 5 cards print (Alex's Scout, Urabrask, Skithiryx, Cave Dweller, Vindicator). Before, it copied the target card definition's `mc_keywords`, which never holds haste. The card text says "copy a target enemy mob's keywords". No player or bot path passes a mob target today (`minecraft.md` §3.1, §6.1), so only tests reach this.
- A keyword grant also works on a token. Before, the grant returned nothing for an object with no `card_def`.
- Between turns, `turn_state.phase` and `turn_state.step` now read `ENDING` and `CLEANUP`, where they used to read `PRECOMBAT_MAIN` and `MAIN`. Nothing in the Minecraft server, client, bot or scripts reads them (grep of `get_current_phase`, `turn_state.phase` and `turn_state.step` in `src/server/modes/mc.py`, `src/server/routes`, `src/server/spectator.py`, `scripts/play/mc_wet_test.py` and `scripts/play/minecraft_capability_test.py` finds nothing).

## Not done

- **The Mimicer: no code change, by choice.** It already writes only to its own object (`obj.characteristics`, a per-object deep copy), never to the card definition. The probe below shows the printed 3/3 unchanged after a Mimicer grows to 8. Moving its bonus to a modifier would break `tests/test_minecraft_tcg.py::test_horror_mimicer_gains_power_from_target`. That test checks `characteristics.power`, and the file is outside this unit.

## Breaks for others

- `src/server/session.py:2365` and `:2418` send `mc_keywords` from the card definition only. A granted keyword now reaches the client in `keywords` but not in `mc_keywords`, and the client's Aerial checks read `mc_keywords` (`MCGameBoard.tsx:476-480`, `:680`). Before this unit, grants showed there because they leaked into the definition. The fix is `mc.mc_keywords_of(obj)` at both sites. Owner: SRV-1 holds `session.py` this wave with no behavior change, so SRV-2 or MC-3.
- `tests/test_minecraft_interceptors.py:36`, `:56` and `:57` give skip reasons that are now false ("mutates in-place, returns [] by design"). Enchanting Table, Fog Roll and Bloodmoon Ritual now return events. Owner: the unit that replaces that file (MC-2 or MC-7).
- The coordinator's base-run form, `PYTHONPATH=<hd-bots> python3 -m pytest -p no:cacheprovider <worktree test file>`, imports the worktree's `src`, not the base's. Pytest resolves `pytest.ini`'s `pythonpath = .` against the rootdir, which is the worktree, and puts it first on `sys.path`. After `src/` is edited, new tests "pass at the base". A form that works: copy the test file to a scratch folder, then run from `hd-bots` with `-c <hd-bots>/pytest.ini --rootdir <hd-bots>`. Owner: coordinator (every unit).
- MC-2: `_grant_keyword` now lives in `alpha.py`. The §5.8 effects module can absorb it.
