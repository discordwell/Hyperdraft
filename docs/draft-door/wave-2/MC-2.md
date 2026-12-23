# MC-2: Minecraft: one effects module, dead engine and card code out

Wave 2. Needs MC-1 (merged). Later units that build on it: MC-3 (W3), MC-5 (W5, the card-target model), MC-8 (W8, effects as data and rendered text). Plan: `docs/draft-door/PLAN.md` §4.7, Minecraft table, row MC-2. Brief written 2026-12-13. Line numbers are at `hd-bots` `2ecfae5aa`.

## Goal

The owner asked for the badly written code torn out and the dead code deleted. Minecraft's four card files (`alpha.py`, `horror.py`, `phyrexia.py`, `tricky_trials.py`) each carry their own copy of one small effects library: four `_opponent`, four `_draw`, four `_heal`, four `_damage_target`, and more. The four `_damage_target` copies do not agree on what "Deal N to a target" means. In Alpha, Horror and Phyrexia the engine picks the target for a human. In Tricky Trials (MCT) the human is asked. This unit keeps one copy of each shared effect in a new `src/cards/minecraft/effects.py`, makes the damage effect behave one way, and deletes the dead engine and card code that `minecraft.md §7.1` lists (without its server and `mode_adapter` parts, which are MC-3's).

What a player sees afterwards:

| Who plays a "deal N to a target" card with no column chosen (the hand card's Play button sends none, `MCGameBoard.tsx:523-530`) | At the base | After MC-2 |
|---|---|---|
| A human plays TNT Blast, Disfigure, Voltage Surge or Wither Skull while the opponent has a grid card | The engine hits the first frontmost grid card, columns left to right | The human is asked "Deal N damage to which target?" and picks among each column's frontmost card and the opponent's avatar, as the MCT cards already ask |
| A human plays one of the 19 MCT damage cards while the opponent has a grid card | Asked | Unchanged |
| A human plays any of these cards while the opponent's grid is empty | Alpha, Horror and Phyrexia hit the avatar. MCT shows a prompt with one choice, the avatar | The avatar is hit at once, with no prompt |
| A bot seat plays any of them | First frontmost card, else the avatar | Unchanged |

This is the unit's one intended behavior change. Every other card, and every bot game, plays as before. Measured at the base with the brief writer's probe (`hd/w2/_plan/mc2_probe.py` in the run's scratch folder): TNT Blast, Disfigure and Wither Skull played by a human hit the Wall, with no prompt. Wind Burst (MCT) opens a prompt with 2 options, or with 1 option when the grid is empty. `session.get_client_state(human).pending_choice` carries the prompt to the client, and `MCGameView.tsx:317-327` renders it.

Why the prompt wins over auto-pick. The card says "a target", and a person should choose it. The MCT path already reaches the client and `/choice` (`routes/match.py:1300-1345`). MC-5 builds its target model on "the MCT prompt" (`minecraft.md §7.8`). Auto-pick everywhere would delete about 60 lines, but it would take the only real target choice away from the 19 MCT cards until W5. No prompt for a single option follows the owner's standing word: no chooser with one choice.

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`.
- PLAN §4.7 Minecraft table: row MC-2 (`PLAN.md:679`), and rows MC-3, MC-5 and MC-8 for what comes later. §4.2 (files; "A test that fails at the base"; "Recordings"). §4.3 (SRV-2 owns `session.py`, `src/server/modes/*`, `mode_adapter.py` this wave; ENG-ZONE owns `game.py` and `queries.py`; MTG-16 owns `pipeline/handlers/zone.py`). §2.1 (the proof rule). §4.8 rows at `PLAN.md:702` (`mc_keywords_of`) and `:722` (the skip reasons).
- `docs/draft-door/games/minecraft.md` §5 items 1, 2, 5, 6, 7, 8 and 14 (the two docstring bullets), §6 break 1 (targets), §7 units 1, 8 and 11. This brief overrides the note where they differ. The note says the four `_damage_target` copies have "three different behaviors". In the code there are two. Alpha's copy (`alpha.py:206-222`) leaves out `is_combat`, and Horror's and Phyrexia's set it to `False`. Every reader in `src` treats a missing `is_combat` as `False`, and no Minecraft code reads it. MCT's copy is the second behavior.
- Wave-1 reports: `wave-1/reports/MC-1.md` (whole: `_grant_keyword`, `mc_keywords_of`, its "Breaks for others"). `wave-1/reports/INTEGRATION.md` lines 188-194 (the Minecraft intake) and line 270 (the Minecraft recording re-recorded after MC-1).

## Files you own

- `src/engine/minecraft.py`
- `src/cards/minecraft/alpha.py`, `horror.py`, `phyrexia.py`, `tricky_trials.py`
- new `src/cards/minecraft/effects.py`
- `tests/test_minecraft_tcg.py`: only the two `is_exposed_grid_object` lines (`:126`, `:133`)
- `tests/test_minecraft_interceptors.py`: only the three false `SKIPPED_CARDS` entries (`:36`, `:56`, `:57`) and three new tests
- `tests/test_minecraft_tricky_trials.py`: only the three `_damage_target` imports (`:151`, `:192`, `:208`)
- new `tests/test_minecraft_effects.py`

The last two are not in the plan's row. The plan's row cannot be built without the first one: those tests import `_damage_target` from `tricky_trials`. The second one holds the regression tests. No other wave-2 unit touches either file.

## What must not change

- Play, except the one change above. Every card's events and every bot game stay as they are (proofs 3 and 4).
- `src/server/**` and `src/engine/mode_adapter.py` (SRV-2 this wave). SRV-2 calls `mc.mc_keywords_of(obj)` at `session.py:2118` and `:2171`, so that function keeps its name, signature and behavior (`minecraft.py:612-621`).
- `src/engine/minecraft_turn.py` and `src/engine/minecraft_combat.py` (MC-3, W3).
- `src/engine/game.py`, `queries.py` (ENG-ZONE), `src/engine/pending_choice_helpers.py`, `src/engine/pipeline/**` (MTG-16).
- `src/ai/**`. The string "Factory Reset" at `src/ai/minecraft_adapter.py:827` names an omitted card. It stays, because it is harmless and MC-12 deletes the adapter.
- `src/cards/minecraft/__init__.py` and `synergies.py` (MC-12), `scripts/**`, `frontend/**`, `docs/**`, `tests/fixtures/**`, `tests/server/**`, `tests/test_minecraft_regressions.py`.
- Every card's name, text, cost, stats and deck list. Disfigure says "a target mob" but cannot hit a mob. That is MC-5's job (`minecraft.md §6` break 1).
- The prompt's words and option labels (`tricky_trials.py:175-192`). Every grid card is labelled "Mob". That is listed for MC-5, not fixed here.
- `mc.exposed_grid_targets` (`minecraft.py:659-667`). The server (`src/server/modes/mc.py:250`) and the bot (`minecraft_adapter.py:387`) call it, and MC-3 deletes the server field.

## Change

Commit each step on its own.

1. **Reproduce the planner's open item first.** At your base, a scratch probe plays Enchanting Table with an Iron Sword equipped and gets a `PT_MODIFICATION` (+1) on the sword. It plays Fog Roll and Bloodmoon Ritual with a target and gets `GRANT_KEYWORD` (`climb`, `aerial`). So the skip reasons at `tests/test_minecraft_interceptors.py:36,56,57` ("mutates in-place, returns [] by design") are false since MC-1. Put the output in the report.

2. **Record the base before any edit** (the proofs below compare against it):
   - A card-pool dump. For each of the 414 cards in `MINECRAFT_CARDS`, write its name, types, subtypes, power, toughness, text, every non-callable `mc_*` attribute, and the names of the hook slots that hold a callable (`mc_on_play`, `mc_on_attack`, `mc_on_block`, `mc_on_death`, `mc_on_event`, `mc_on_damage`, `mc_dynamic_attack_bonus`).
   - A seeded bot-play digest. Play 24 bot-against-bot games: each of the 12 starter decks against the next one, in both seat orders. Model the runner on `scripts/play/minecraft_capability_test.py:234-298`, with no wall-clock cap and a 60-turn cap. Both seats are AI, with one `MinecraftAIAdapter(difficulty="medium")`. For every event in `game.state.event_log`, write its type, the name of its source object (looked up before renumbering), and its payload with ids renumbered (`src/ai/core/fork.py` `game_ids` and `renumber`, after turning enums into names and sets into sorted lists). Run it as a subprocess with `PYTHONHASHSEED=0` and `random.seed(<seed>)` per game. Seed `uuid.uuid4` before `src` is imported, as `tests/server/snapshot_recorder.py` `seed_ids` does. Run it twice at the base: the two outputs must be identical. A prototype is in the run's scratch folder at `hd/w2/_plan/mc2_bot_digest.py` (24 games in about 1 s). It does not yet write the source card's name. Measured: without the `uuid4` seed, 4 of 6 seeded games at one commit differ between runs. Minecraft play depends on id values.

3. **Dead engine code in `src/engine/minecraft.py`**:
   - Delete `column_for_object` (`:670-672`, no caller).
   - Delete `is_exposed_grid_object` (`:675-681`, "Backward-compat shim"). Its only callers are `tests/test_minecraft_tcg.py:126` and `:133`. Delete those two lines: the lines above them (`:125`, `:132`) already assert the same thing with `column_target`.
   - Delete `legal_blockers_for` (`:772-775`, no caller).
   - Delete the unused import `deque` (`:11`), the unused import `Characteristics` (`:17`) and the unused local `grid` (`:728`).
   - Fix the docstring at `:5`: the grids are 3x3 (`GRID_SIZE = 3`), not 4x4.

4. **Dead card code**:
   - Delete `alpha.MINECRAFT_STARTER_DECKS` (`alpha.py:889-893`). The package dict (`__init__.py:203`) shadows it, and every importer reads the package. Keep `make_builder_deck`, `make_miner_deck`, `make_raider_deck` and `BUILDER_NAMES`: `__init__.py:5-10` and `scripts/play/minecraft_capability_test.py:80` use them.
   - Delete alpha's `_wither_aoe` (`:292-304`, no caller) and MCT's `_on_death_summon` (`tricky_trials.py:238-244`, no caller).
   - Delete the `kind == "mob"` branch of MCT's `_destroy_target` (`:220-221`). Its one call passes `"block"` (`:631`).
   - Delete the ten definitions named in `_LIMITED_RELEASE_OMITS` from their loops: Wax On `:630`, Factory Reset `:634`, Swift Sneak Boots `:689`, Ancient Hoe `:690`, Gold Rush `:752`, Soul Speed Boots `:764`, Chorus Fruit `:811`, Void Map `:817`, Elytra Launch `:818`, Dragon Head `:826`. Then delete the set and its filter (`:834-849`) and the import-time size check (`:853-854`). `tests/test_minecraft_tricky_trials.py:48` already asserts `len(MCT_CARDS) == 200`, which is stricter. `MCT_CARDS` must stay the same 200 cards.
   - Fix the docstrings: `alpha.py:24` (`mc_armor`, "description-only for now") is false, because armor lowers avatar damage while equipped (`MinecraftModeAdapter.apply_player_damage`, `mode_adapter.py:808-816`). `tricky_trials.py:24-26` ("There are no hidden choices ... deterministic targets") has been false since the MCT prompt, and must say what is true after this unit.
   - Remove the unused imports ruff reports in the four card files (ruff `F` at the base lists `alpha.py:35`, `horror.py:27,28,32,43`, `phyrexia.py:23,24,28`).

5. **`src/cards/minecraft/effects.py`**. Move each shared effect here once. The card files import from it, and their copies are deleted. The table is the whole list: nothing else moves. Each card-specific helper stays in its file. A name may differ from the table if the report says so.

   | In `effects.py` | Replaces (at `2ecfae5aa`) | Behavior |
   |---|---|---|
   | `opponent(state, controller)` | `_opponent`: alpha `:190`, horror `:53`, phyrexia `:49`, tricky_trials `:46` | identical copies |
   | `gain(materials)` | alpha `_gain` `:194`; tricky_trials `_gain` `:95` and `_on_attack_gain` `:341`; phyrexia `_gain_material(m, n)` `:74` (call sites become `gain({m: n})`); horror `_on_attack_gain_redstone` `:328` | identical events |
   | `draw(count)` | `_draw`: alpha `:200`, horror `:111`, phyrexia `:80`, tricky_trials `:101` | identical |
   | `heal(amount)` | alpha `_heal_avatar` `:247`; `_heal`: horror `:117`, phyrexia `:86`, tricky_trials `:107` | identical |
   | `damage_opponent(amount)` | alpha `_on_attack_burn` `:552`; phyrexia `_on_attack_burn` `:308`; horror `_damage_avatar` `:123` and `_on_attack_chip_avatar` `:286`; tricky_trials `_damage_avatar` `:113` | identical events; used as play and attack hooks |
   | `damage_attacker(amount)` | alpha `_on_block_chip` `:532`; horror `_on_block_sleep` `:333` | identical |
   | `damage_target(amount, *, destroy_block=False)` | alpha `_damage_target` `:206` and `_damage_then_destroy_block` `:225`; horror `:136`; phyrexia `:213`; tricky_trials `_damage_target` `:138` and `_damage_resolve` `:126` | the one change, below |
   | `aoe_enemy_grid(amount)` | horror `:158`, phyrexia `:92` | identical |
   | `aoe_enemy_mobs(amount)` | horror `:177`, phyrexia `:109`, alpha `_warden_smash` `:307` (as `aoe_enemy_mobs(4)`) | identical events |
   | `summon_token(name, attack, health, subtypes, count=1)` | alpha `_summon_token` `:238`, `_on_block_token` `:546`, `_on_death_summon` `:588`; horror `_on_death_summon` `:346`; tricky_trials `_summon_token` `:232` | the token's subtypes are the given set plus "Mob". Every call site today passes a set that already holds "Mob", or goes through MCT's helper, which adds it, so the tokens are identical. Alpha's `on_death` parameter is never passed and goes (MC-6 gives tokens their deathrattles) |
   | `grant_keyword(keyword)` | alpha `_grant_keyword` `:375` (MC-1's helper; horror `:45` and phyrexia `:40` import it from alpha today) | identical |
   | `explore_free`, `explore_with_avatar_action` | alpha `_explore_any` `:282` (Explore Map); tricky_trials `_explore_any` `:367` (Scout New Biome) | two behaviors, both kept as they are. MCT's copy returns the `MC_EXPLORE_BIOME` event that `mc.explore_biome` already emitted (`minecraft.py:460`), so play_card emits it a second time. Nothing listens to that event. Leave it and list it in the report |

   **`damage_target`, the one behavior.** If a target was chosen (a `target_id`, or a column that `play_card` resolved, `minecraft.py:300-304`), hit it. If no opponent is left, do nothing. If the opponent has no grid card in front of any column, hit the opponent's avatar with no prompt. Otherwise, ask the controller through `create_choice_and_resolve`, as MCT does today (`tricky_trials.py:138-212`). The options are each column's frontmost card and the avatar. A bot seat takes `heuristic_pick`, the first frontmost card (`MinecraftAIAdapter` has no `make_choice`, so `resolve_pending_choice_inline` uses it). A human's choice stays pending until `/choice`. The `DAMAGE` payload is `{"target", "amount", "source", "is_combat": False}`. With `destroy_block=True` (TNT Blast), the resolve step also emits `OBJECT_DESTROYED` (`reason: "tnt"`) when the target that is hit is an `MC_BLOCK`, on both the direct path and the chosen path. Today's `_damage_then_destroy_block` reads `events[0]` and would lose the destroy whenever a choice is pending.

## Proofs

Each proof is a command, and its output must show what is written here.

1. **Regression tests that fail at the base and pass at your head**, in `tests/test_minecraft_effects.py`. They use only public paths: `MINECRAFT_CARDS`, `game.turn_manager.execute_action(seat, {"action_type": "MC_PLAY_CARD", "card_id": ...})` (the function the human turn calls, `minecraft_turn.py:176-186`), `game.submit_choice` and `GameSession.get_client_state`. So they run at the base. Build the setup like the probe: two seats, the second one AI, both stocked with materials, a Cobblestone Wall at the opponent's cell (1, 2).
   - For TNT Blast, Disfigure, Voltage Surge and Wither Skull played by the human with no target: `game.state.pending_choice` belongs to the human, and its options are exactly the Wall and the opponent. The Wall is undamaged until the choice. Choosing the opponent takes N life from them and leaves the Wall at 0 damage.
   - The human plays TNT Blast and chooses the Wall: it takes 4 and is in the graveyard.
   - With the opponent's grid empty, Disfigure and one MCT card (Breeze Charge) played by the human leave no pending choice, and the opponent loses N at once.
   - A bot seat that plays each of the five cards with walls in columns 1 and 2 hits the column-1 wall and leaves no pending choice. This one passes at the base too, and says so in its docstring.
   - A `GameSession` with the human seat (as `tests/test_minecraft_tcg.py:1954-1974` builds one): after the human's TNT Blast, `get_client_state(human).pending_choice.options` names the Wall and the opponent's avatar, and `get_client_state(bot).pending_choice` is `None`.

   Show the base failures with PLAN §4.2's form: `git diff <base>..HEAD -- src/engine/minecraft.py src/cards/minecraft | git apply -R`, run the file, then `git checkout -- src/engine/minecraft.py src/cards/minecraft`. The reverse removes the new `effects.py` from the working tree, and the checkout brings it back, because it is committed. Do not use the `PYTHONPATH=<hd-bots>` form.

2. **The three skip reasons.** The three entries at `tests/test_minecraft_interceptors.py:36,56,57` are deleted. Three new tests in that file play Enchanting Table (with an Iron Sword equipped), Fog Roll and Bloodmoon Ritual (each with an own Zombie as the target) through `mc.play_card`. Each test asserts the event and its effect on state: the sword's `get_power` is 1, so the avatar hits for 5, and `mc.mc_keywords_of(zombie)` holds `climb` or `aerial`.

3. **Card pool unchanged.** The card-pool dump of step 2 is byte-identical at your head (414 cards).

4. **Bot play unchanged.** The 24-game digest of step 2 at your head, diffed against the base. The only allowed difference is `"is_combat": false` added to `DAMAGE` events whose source is TNT Blast. Report how many there were. Any other difference stops the unit until it is explained and fixed. Report the games, total events and turns.

5. **Tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_minecraft*.py`: all pass (172 at the base, measured, plus your new ones). `python3 -m pytest -q -p no:cacheprovider "tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]"`: passes. If it fails, follow the recording rule below.

6. **Searches, each with no output.** The search for the engine names is `grep -rnw "column_for_object\|is_exposed_grid_object\|legal_blockers_for\|_wither_aoe\|_LIMITED_RELEASE_OMITS\|_damage_resolve\|_damage_then_destroy_block" src scripts tests frontend/src .claude prompts`, plus `git grep -n <same names> HEAD -- .codex`. For the moved helpers, `grep -n "^def _\(opponent\|gain\|gain_material\|on_attack_gain\|on_attack_gain_redstone\|draw\|heal\|heal_avatar\|damage_target\|damage_avatar\|on_attack_burn\|on_attack_chip_avatar\|on_block_chip\|on_block_sleep\|aoe_enemy_grid\|aoe_enemy_mobs\|warden_smash\|summon_token\|on_block_token\|on_death_summon\|grant_keyword\|explore_any\)\b" src/cards/minecraft/*.py` shows no copy left in the four card files. `grep -rn "minecraft\.\(alpha\|horror\|phyrexia\|tricky_trials\) import\|from \.\(alpha\|horror\|phyrexia\|tricky_trials\) import" src scripts tests` shows only names that still exist. Every public function in `effects.py` has at least one caller in the card files.

7. **Lint.** `ruff check --select F src/engine/minecraft.py src/cards/minecraft/{alpha,horror,phyrexia,tricky_trials,effects}.py` prints `All checks passed!`. At the base it reports 11 findings.

8. **Imports.** `python3 -c "import src.server.main"` exits 0.

9. **suite_diff** (PLAN §2.1) at your head against the wave's `base.xml` and `base_direct.txt`. The new ids pass. Expect no existing id to change. If the Minecraft recording test changes, list its id as changed on purpose, with the named differences.

## The recording rule

`tests/fixtures/client_state/minecraft.json.gz` records one seeded human-against-bot game. MC-2 changes play only for a human who plays a damage card with no column. The recorder's scripted human plays the first card it can (`tests/server/snapshot_recorder.py:434-437`), so a difference is possible. If the recording test fails:

1. Record to a scratch file with `python3 -m tests.server.snapshot_recorder minecraft --out <scratch file>`.
2. Check that every difference comes from the prompt or the immediate avatar hit, and name each one with its cause in the report.
3. List the test id as changed on purpose.

Do not commit the recording. The wave's integration re-records it once on the merged head (§4.2).

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Its code is `hd-bots` at `2ecfae5aa`. Work in your own git worktree. Under `.claude/worktrees/agent-*`, run the sparse checkout in `CLAUDE.md` first.
- **Precedence.** This brief wins over `PLAN.md` and the notes where they differ. Never edit `CLAUDE.md`.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it.
- **Git.** Commit each green step at once (parallel agents reset the main checkout). Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader), and never leave a re-export of a moved helper under its old name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Run no tournament, ladder, server or long-lived process. The 24-game digest takes about a second and is allowed.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head, shown with PLAN §4.2's form.
- **Deleting a name or path.** First grep for it in `.claude/`, `.codex/` (with `git grep ... HEAD`), `scripts/`, `prompts/`, `src/`, `tests/` and `frontend/src/`. A hit outside your files stops that deletion. Report it.
- **suite_diff.** The coordinator hands you `base.xml` and `base_direct.txt`. At your head, run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`. Rerun each differing id twice at the base and twice at your head. An id that changes between runs of one commit is flaky: list it, and it does not count. Keep the XML out of the repository.
- **Public repository.** No key, token or local path of the owner's in anything you commit. Name scratch files relative to the run's scratch folder.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, including the base failures of proof 1.
- The step-1 probe output (the three false skip reasons).
- The helper map as built (old name and file to new name), with any name that differs from the table.
- The digest: games, turns, events, and every difference with its cause.
- Every test id deleted, and every test id whose outcome changed, with the reason. The recording result, with its named differences if it changed.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include the double `MC_EXPLORE_BIOME` from `explore_with_avatar_action`.
