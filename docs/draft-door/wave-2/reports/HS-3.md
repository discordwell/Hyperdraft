# HS-3 report: Hearthstone draws from the game's own RNG, and Nightmare casts

Branch `hd-w2/HS-3`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd` (code equal to hd-bots at `2ecfae5aa`). Written 2026-12-13. `<scratch>` below is this unit's scratch folder `hd/w2/HS-3/`, outside the repository.

## What changed for a player or a caller

- **A player** sees random cards behave as before: every candidate list, its order and its number of draws are unchanged, so each pick has the same odds. Nightmare (from Ysera's Dream) now gives its minion +5/+5 and destroys it at the start of the caster's next turn. At the base, casting it raised `NameError: name 'Interceptor' is not defined`.
- **A caller** sees three things:
  - An HS game with `state.rng_seed` set plays the same in any process, whatever the global `random` holds after setup.
  - Replacing `state._rng`, as `redeal_pools` does (`src/ai/core/fork.py:124`), changes every later random effect.
  - No Hearthstone engine or card module imports `random`.
- **Scripts**: `hearthstone_codex_match.py` and `stormrift_play.py` set `state.rng_seed` to their seed. `variant_tournament.py` draws one from the seeded global stream for each HS game and for each Pokémon game. So one `--seed` still reproduces card draws.

## Commits

1. `1b4d714049ddb65fac3d739b3a63c8fa2ba6e929` fix(hearthstone): import the interceptor names Nightmare uses, so casting it works
2. `68f36504a7a5ec1bb7542163bdc9657e56be49ac` fix(hearthstone): draw every random card effect from the game state's RNG
3. `eb8ed5affdfdd7baffabdc5280483cdf566bdab9` fix(scripts): seed the state RNG where a script reproduces an HS or Pokemon game
4. `ae44ceabb1cad611bc38e7b2f63b40ce8e054603` test(hearthstone): seed the state RNG in the two Animal Companion seed sweeps
5. This report (docs only).

## Files changed (added / removed)

| File | + | - |
|---|---|---|
| `scripts/play/hearthstone_codex_match.py` | 1 | 0 |
| `scripts/play/stormrift_play.py` | 1 | 0 |
| `scripts/play/variant_tournament.py` | 2 | 0 |
| `src/cards/hearthstone/basic.py` | 3 | 3 |
| `src/cards/hearthstone/classic.py` | 34 | 35 |
| `src/cards/hearthstone/druid.py` | 13 | 13 |
| `src/cards/hearthstone/hero_powers.py` | 4 | 6 |
| `src/cards/hearthstone/hunter.py` | 7 | 7 |
| `src/cards/hearthstone/mage.py` | 3 | 3 |
| `src/cards/hearthstone/paladin.py` | 11 | 11 |
| `src/cards/hearthstone/priest.py` | 12 | 12 |
| `src/cards/hearthstone/rogue.py` | 9 | 9 |
| `src/cards/hearthstone/shaman.py` | 10 | 10 |
| `src/cards/hearthstone/stormrift.py` | 24 | 24 |
| `src/cards/hearthstone/warlock.py` | 15 | 15 |
| `src/cards/hearthstone/warrior.py` | 10 | 10 |
| `tests/hearthstone/unhappy/test_hs_unhappy106.py` | 1 | 0 |
| `tests/hearthstone/unhappy/test_hs_unhappy15.py` | 2 | 0 |
| `tests/hearthstone/unhappy/test_hs_unhappy75.py` | 1 | 0 |
| `tests/hearthstone/unhappy/test_hs_unhappy96.py` | 8 | 4 |
| `tests/test_hearthstone_nightmare.py` | 50 | 0 |
| `tests/test_hearthstone_rng.py` | 168 | 0 |
| `docs/draft-door/wave-2/reports/HS-3.md` | this file | 0 |

`src/engine/hearthstone_{combat,legal_actions,mana,turn}.py` did not change. They draw nothing at random and import no `random` (see the census below).

## How the draws moved

A codemod (`<scratch>/tools/codemod.py`) did the 138 rewrites. Each `random.<m>(` or `rng.<m>(` call became `_get_rng(<p>).<m>(`, where `<p>` is the `s` or `state` parameter of the innermost enclosing function. The codemod also deleted the 19 import statements and added `from src.engine.turn_state import _get_rng` once per file. Every site had such a parameter, so no site needed a hand fix (`unfixed sites: []`).

A second AST check covered all 138 rewritten calls. The name passed to `_get_rng` is a parameter of the call's own function, and that function never assigns to it (`calls checked: 138 problems: []`). The interceptor handlers use their own `s`. The effects, battlecries, deathrattles and hero powers use their `state`. No card keeps a generator in a closure or a module global, and no card creates a `random.Random`.

Nightmare's fix is the five names added to `classic.py`'s import from `src.engine.types`. Nothing else in `nightmare_effect` changed. Ruff F401 still reports 60 unused imports in these files, the same count as at the base.

## Census

The census is an AST scan of calls into the `random` module, aliases included, and of `import random` / `from random import` at any depth (`<scratch>/tools/census.py`).

| File | Base imports | Base calls | Head imports | Head calls |
|---|---|---|---|---|
| `basic.py` | 1 | 2 | 0 | 0 |
| `classic.py` | 5 (`:14`, `:135`, `:231`, `:271`, `:522` as `rng`) | 29 | 0 | 0 |
| `druid.py` | 1 | 12 | 0 | 0 |
| `hero_powers.py` | 3 (`:308`, `:438`, `:460`) | 3 | 0 | 0 |
| `hunter.py` | 1 | 6 | 0 | 0 |
| `mage.py` | 1 | 2 | 0 | 0 |
| `paladin.py` | 1 | 10 | 0 | 0 |
| `priest.py` | 1 | 11 | 0 | 0 |
| `rogue.py` | 1 | 8 | 0 | 0 |
| `shaman.py` | 1 | 9 | 0 | 0 |
| `stormrift.py` | 1 | 23 | 0 | 0 |
| `warlock.py` | 1 | 14 | 0 | 0 |
| `warrior.py` | 1 | 9 | 0 | 0 |
| `src/engine/hearthstone_*.py` | 0 | 0 | 0 | 0 |
| **Total** | **19** | **138** | **0** | **0** |

```
base: TOTAL imports 19 calls 138 kinds {'choice': 131, 'random': 2, 'sample': 5}
head: TOTAL imports 0 calls 0 kinds {}
```

## Cards that draw from the state RNG, by file (for HS-7 and HS-9)

A number in brackets is the count of draw sites in that card's function, where it is more than one.

- `basic.py`: Elven Archer, Stormpike Commando.
- `classic.py`: Arcane Missiles, Shattered Sun Cleric, Ironforge Rifleman, Knife Juggler, Abusive Sergeant, Young Priestess, Hungry Crab, Master Swordsmith, Crazed Alchemist, Mad Bomber, Mind Control Tech, Alarm-o-Bot, Demolisher, Ironbeak Owl, Spellbreaker, Dark Iron Dwarf, Ancient Brewmaster, Stampeding Kodo, Faceless Manipulator, Big Game Hunter, Frost Elemental, Sylvanas Windrunner, The Black Knight, Ragnaros the Firelord, Ysera, Youthful Brewmaster, Tinkmaster Overspark [2], Nat Pagle.
- `druid.py`: Mark of the Wild, Swipe, Starfire, Moonfire, Naturalize, Wrath [2], Keeper of the Grove [2], Starfall, Mark of Nature, Savagery.
- `hero_powers.py`: Totemic Call, Mind Spike, Mind Shatter.
- `hunter.py`: Animal Companion, Houndmaster, Multi-Shot, Deadly Shot, Misdirection, Explosive Shot.
- `mage.py`: Pyroblast, Ice Lance.
- `paladin.py`: Blessing of Might, Humility, Blessing of Kings, Hammer of Wrath, Avenge, Aldor Peacekeeper, Avenging Wrath, Argent Protector, Blessed Champion, Holy Wrath.
- `priest.py`: Holy Smite, Power Word: Shield, Divine Spirit, Mind Vision, Inner Fire, Silence, Lightwell, Holy Fire, Temple Enforcer, Thoughtsteal, Mindgames.
- `rogue.py`: Shiv, Cold Blood, SI:7 Agent [2], Perdition's Blade, Master of Disguise, Kidnapper, Shadowstep.
- `shaman.py`: Frost Shock, Rockbiter Weapon, Lightning Bolt, Lava Burst, Fire Elemental, Earth Shock, Forked Lightning, Lightning Storm, Windspeaker.
- `stormrift.py`: Rift Spark Elemental, Rift Firehound, Pyroclasm Adept, Inferno Golem, Singe, Rift Bolt [2], Searing Rift, Chain Lightning [2], Spell Echo [2], Frost Wisp, Void Sprite, Glacial Sentinel, Rift Watcher, Void Seer, Stormrift Apex Dragon, Frost Spike, Rift Sight, Glacial Tomb, Void Drain, and the Arcane Feedback modifier (`install_stormrift_modifiers`, not a card).
- `warlock.py`: Soulfire [2], Mortal Coil, Shadow Bolt, Drain Life, Power Overwhelming, Demonfire [2], Bane of Doom, Siphon Soul, Succubus, Doomguard, Blood Imp, Sacrificial Pact.
- `warrior.py`: Cleave, Charge, Inner Rage, Slam, Cruel Taskmaster, Mortal Strike, Brawl, Shield Slam, Rampage.

Many of these pick at random where the printed text names a choice: HS-7's 19 random-target deck cards, and Arcane Missiles' minions-first pool. This unit kept every pool as it was.

## Proofs

The base runs use PLAN §4.2's form. With everything committed, I reversed only my source changes in this worktree, ran the checks, restored the files, and confirmed the tree was clean:

```
git diff 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd..HEAD -- src/cards/hearthstone scripts/play | git apply -R
  ... run ...
git checkout -- src/cards/hearthstone scripts/play   ->  clean after restore: 0 changes
```

**1. The new tests fail at the base and pass at the head.**

Base (source reversed):
```
python3 -m pytest -q tests/test_hearthstone_rng.py tests/test_hearthstone_nightmare.py
E   Left contains 19 more items, first extra item: 'src/cards/hearthstone/basic.py:7 import random'
E   AssertionError: hits [3, 0, 3, 3, 3, 3, 2, 0, 3, 1, 1, 2, 2, 3, 0, 0, 2, 3, 3, 0] vs [1, 2, 2, 1, 2, 1, 1, 1, 0, 2, 2, 1, 0, 2, 1, 2, 1, 2, 0, 1]
E   AssertionError: A and B differ in cases [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 13, 15, 16, 17, 18, 19]; C differs from A in cases []
E   NameError: name 'Interceptor' is not defined
FAILED tests/test_hearthstone_rng.py::test_no_hearthstone_module_imports_random
FAILED tests/test_hearthstone_rng.py::test_a_card_draws_from_the_state_rng_when_it_fires
FAILED tests/test_hearthstone_rng.py::test_seeded_games_replay_identically_in_two_processes
FAILED tests/test_hearthstone_nightmare.py::test_nightmare_buffs_a_minion_then_destroys_it_at_the_casters_next_turn
4 failed in 1.91s
```
Head:
```
4 passed in 1.63s
```
At the base, Ragnaros's hit followed the global seed for all 20 values of `a`. Its index is exactly the first `random.choice(range(4))` after `random.seed(1000 + a)` and after `random.seed(5000 + a)`. I checked this separately.

Before any source change, the Nightmare reproduction was a headless game: a Chillwind Yeti on P2's battlefield, Nightmare in P1's hand, cast through `apply_hearthstone_action`. It printed `RAISED NameError name 'Interceptor' is not defined`.

**The replay check** (`test_seeded_games_replay_identically_in_two_processes`): 20 cases. A runs under `PYTHONHASHSEED=1` with perturbation 1001, B under `PYTHONHASHSEED=2` with 2002, and C is A with `rng_seed + 10000`. The same three processes were also run outside pytest (`<scratch>/tools/replay_report.py`) to list the cases.

| | Base | Head |
|---|---|---|
| Cases where A and B differ | 16: `[0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 13, 15, 16, 17, 18, 19]` | 0 |
| Cases where C differs from A | 0 | 16: `[0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 13, 15, 16, 17, 18, 19]` |

At the head, C differs in exactly the cases where A and B differed at the base, which points to them as the games where a card's draw changed the play. Cases 1, 5, 9 and 14 give equal digests under both seeds. My guess, not checked, is that no card drew in them, or that every draw picked the same. The games lasted 11 to 34 half-turns (A at the head: `[34, 19, 20, 15, 32, 17, 16, 11, 11, 12, 11, 21, 17, 19, 19, 13, 15, 22, 14, 14]`). The three processes run in parallel, and the test takes about 1.5 s.

**2. Ruff F821.**
```
ruff check --select F821 src/cards/hearthstone src/engine/hearthstone_combat.py src/engine/hearthstone_legal_actions.py src/engine/hearthstone_mana.py src/engine/hearthstone_turn.py
base: Found 7 errors.
head: All checks passed!
```

**3. Imports.**
```
PYTHONPATH=. python3 -c "import src.cards.hearthstone"  -> exit 0
PYTHONPATH=. python3 -c "import src.server.main"        -> exit 0
```

**4. The HS tests.**
```
python3 -m pytest -q tests/test_hearthstone*.py tests/test_hs*.py tests/hearthstone tests/ai/core
5303 passed, 2 warnings in 14.03s
```
`tests/test_hearthstone_one_definition.py`: `2 passed`, unchanged.

Step 6 ran these tests eight times under a scratch plugin (`<scratch>/plugin/seed_k.py`, loaded with `-p`). The plugin sets `rng_seed = K` on every new `GameState` whose `rng_seed` is None, for K = 1 to 8. A sanity test confirmed that the plugin applied. The first pass:
```
K=1..8: 2 failed, 5301 passed (each K)
FAILED tests/hearthstone/unhappy/test_hs_unhappy106.py::TestAnimalCompanion::test_animal_companion_different_seeds   (all 8 K)
FAILED tests/hearthstone/unhappy/test_hs_unhappy75.py::TestAnimalCompanionAllThreeReachable::test_all_three_companions_reachable   (all 8 K)
```
Both tests loop over seeds and expect different beasts, but they seeded only the global `random`. At the head they passed only because each new state's RNG came from OS entropy. With one forced seed every trial gave the same beast. Each loop now also sets `game.state.rng_seed = seed` (commit 4). After that:
```
K=1..8: 5303 passed (each K)
ids: 5303, ids whose outcome differs across K: 0
```

**5. The Hearthstone recording: changed.**

`python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/rec/hs_head.json`, compared with `tests/fixtures/client_state/hearthstone.json.gz` by `first_difference`:
```
snapshots old/new: 50 50
first difference: .snapshots[2].state.hand[0].id: '#10' != '#9'
```
- **The first differing snapshot** is snapshot 2: point 1, the human viewer, turn 1.
- **What differs there**: only `hand` and `graveyard`. The human cast Soulfire ("Deal 4 damage. Discard a random card."). Its discard draw (`warlock.py` `soulfire_effect`, `_get_rng(state).choice(list(hand.objects))`) discarded Knife Juggler at the base, from the global stream. At the head it discarded Flame Imp, from the state RNG seeded by the recorder. Snapshots 0 and 1 are equal.
- **After that** the game takes another path. 48 of 50 snapshots differ, and the winner changes from the bot (`#5`, human at 0 life) to the human (`#2`, bot at -1). The game still ends at point 24, turn 12.
- **Two counter-checks**: recorded with only the card files and scripts reversed, the recording equals the fixture exactly (`first difference: None`). Recorded twice at the head, the two recordings are byte-identical.

So `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]` changes on purpose. I did not run `--write` and did not commit a fixture (§4.2). The wave's integration re-records it.

**6. suite_diff.** `run_suite.py` at `ae44ceabb1cad611bc38e7b2f63b40ce8e054603` (`253 failed, 12711 passed, 205 skipped, 149 xfailed, 53 warnings in 159.65s`), then `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt`:
```
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[hearthstone]: passed -> failure
CHANGED  tests.test_ygo_ignition::test_bk_modified_mirror_fires_ignitions: failure -> passed
NEW      tests.test_hearthstone_nightmare::test_nightmare_buffs_a_minion_then_destroys_it_at_the_casters_next_turn: passed
NEW      tests.test_hearthstone_rng::test_a_card_draws_from_the_state_rng_when_it_fires: passed
NEW      tests.test_hearthstone_rng::test_no_hearthstone_module_imports_random: passed
NEW      tests.test_hearthstone_rng::test_seeded_games_replay_identically_in_two_processes: passed
13314 base ids, 13318 after, 6 differences
```
The direct-run files have identical exit codes. Each changed id was rerun twice at the base checkout (hd-bots, at `8ced7db79`, `src` and `tests` equal to the base) and twice at the head:

| Id | Base run 1 | Base run 2 | Head run 1 | Head run 2 | Verdict |
|---|---|---|---|---|---|
| `test_client_state_matches_recording[hearthstone]` | passed | passed | failed | failed | changed on purpose (proof 5) |
| `test_ygo_ignition::test_bk_modified_mirror_fires_ignitions` | passed | passed | passed | passed | flaky: it failed in `base.xml` and passed when rerun at the same commit. A Yu-Gi-Oh! test this unit does not touch. It does not count. |

The five edited tests keep their ids and pass at both commits. At the base, with the source reversed, they gave `5 passed`. They do not appear in the diff.

**The scripts, on the real path.** `<scratch>/probe/variant_repro.py` plays `variant_tournament._hs_run_one` twice from one global seed, for seeds 1 to 6. With the new line, all 6 outcomes were equal. With only the `variant_tournament.py` lines removed, 3 of 6 differed, because the state RNG was unseeded:
```
with:    (1, True, ...) (2, True, ...) (3, True, ...) (4, True, ...) (5, True, ...) (6, True, ...)
without: (1, True, ...) (2, False, ...) (3, False, ...) (4, False, ...) (5, True, ...) (6, True, ...)
```
`tests/test_hearthstone_codex_playtest.py::test_hearthstone_codex_fallback_match_is_deterministic` passes. `tests/test_variant_tournament.py` passes.

## Tests added, deleted, changed or edited

- **Added**:
  - `tests/test_hearthstone_rng.py`: `test_no_hearthstone_module_imports_random`, `test_a_card_draws_from_the_state_rng_when_it_fires` and `test_seeded_games_replay_identically_in_two_processes`.
  - `tests/test_hearthstone_nightmare.py::test_nightmare_buffs_a_minion_then_destroys_it_at_the_casters_next_turn` (the regression test for Nightmare's `NameError`).
- **Deleted**: none.
- **Outcome changed**: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]`, passed to failed until the integration re-records. The cause is Soulfire's discard drawing from the state RNG (proof 5).
- **Edited** (each keeps its id and passes at the base and the head):
  - `test_hs_unhappy15.py::test_nat_pagle_draws_with_favorable_rng` and `::test_nat_pagle_no_draw_with_unfavorable_rng`: each sets `game.state.rng_seed` to the value it passes to `random.seed` (1 and 0). `Random(n).random()` gives the same first value (0.134, 0.844), so each test keeps its meaning.
  - `test_hs_unhappy96.py::TestRagnaros::test_ragnaros_single_enemy_always_hits`: rewritten to the card's text. It checks exactly one 8-damage `DAMAGE` event from Ragnaros, aimed at P2's hero or the Yeti. The docstring now says the hero is also a random enemy.
  - `test_hs_unhappy106.py::TestAnimalCompanion::test_animal_companion_different_seeds` and `test_hs_unhappy75.py::TestAnimalCompanionAllThreeReachable::test_all_three_companions_reachable`: found by step 6. Each sets `game.state.rng_seed = seed` in its seed loop.

## For HS-13

`tests/test_hearthstone_rng.py` imports `src.ai.hearthstone_adapter.HearthstoneAIAdapter` in one place, `_play_case`, the replay test's game driver. It seats `difficulty="ultra"` on both seats. When the legacy bot goes, repoint that one helper to the new bot, which must not draw from the global `random`.

## Not done

Nothing in the brief is left undone.

## Breaks met that belong to another unit

- None new. These still draw from the global `random` in an HS game, as the brief says, and are owned elsewhere: the library shuffles (`game.py`, ENG-RNG), the first-player shuffle (`mode_adapter.py`, HS-6), and the legacy bot's noise at every difficulty below `ultra` (HS-13).

## Process notes

- Once I lost an uncommitted edit to `variant_tournament.py`: I reverse-applied it for the probe, then restored the file with `git checkout`, which put back the committed version. I redid the two lines before committing. All later reverse-applies ran on a fully committed tree.
- I ran one read-only `git stash list` by mistake. It changed nothing.
