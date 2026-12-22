# Wave 1 integration

Goal of the wave (PLAN §4.4): 23 independent units that subtract, split the shared files by game and stop the worst breaks. This report covers the 21 units that passed verification, merged into one branch.

Branch `hd-w1-all`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Merged head before this report: `38386110c`. Written 2026-12-13.

**Verdict: not green.** Three tests fail at the merged head and pass at the base. Two come from two units meeting: SRV-1 + CATS-1, and SRV-1 + MC-1. The third comes from FE-0 alone, which ran no Python suite. Nothing was fixed here. The client type-checks, its tests pass and it builds. `src.server.main` imports.

## What merged

21 merges, one `--no-ff` merge commit each, in this order. No merge had a conflict.

| # | Unit | Unit head | Merge commit |
|---|---|---|---|
| 1 | SRV-1 | `7603e74a8` | `06c3b625f` |
| 2 | CORE-1 | `81439bfae` | `49cdc9f2b` |
| 3 | DC-1 | `01852d3ce` | `fbd719b35` |
| 4 | T1a | `3966d4d61` | `cc11383a0` |
| 5 | CATS-1 | `161bc82a0` | `84b70a716` |
| 6 | HS-2 | `a6ea21922` | `d648ca4f0` |
| 7 | MTG-2 | `384317586` | `cf9b20b47` |
| 8 | FIN-1 | `da8919f0b` | `393a12d5d` |
| 9 | FE-0 | `e35a37cf1` | `026f8b2f0` |
| 10 | T1b | `6040f3d3a` | `26cc1c0c7` |
| 11 | T1c | `0958efb1e` | `16a95b29c` |
| 12 | DC-2a | `c1bcc431e` | `79c8c870b` |
| 13 | CATS-2 | `1106f877d` | `db2f5726d` |
| 14 | SCP-1 | `8a74792df` | `59b07ec6e` |
| 15 | DEP-1 | `3fe725969` | `2d60f487b` |
| 16 | DC-2b | `c731dae4c` | `40c03faf0` |
| 17 | HS-1 | `b5dd8b372` | `5d93c47c9` |
| 18 | PKM-1 | `78f31c655` | `a5e395ea3` |
| 19 | CLK-1 | `9dd2ae4aa` | `a346be6d7` |
| 20 | MC-1 | `ee38ce904` | `765b9b30e` |
| 21 | MC-0 | `cf34f1964` | `38386110c` |

- **Disjoint files.** The 21 units change 301 paths, and no path appears in two units (`git diff --name-only 7fdc571e6 hd-w1/<unit>` for each unit, then `uniq -d` over the union: empty).
- **Each unit arrives whole.** For every unit, `git diff --name-only hd-w1/<unit> HEAD -- <its files>` is empty at the merged head. `git diff --stat 7fdc571e6 HEAD` gives `301 files changed, 14443 insertions(+), 72231 deletions(-)`.

## Left out

| Unit | Branch head | Why |
|---|---|---|
| MTG-1 | `b3f7388be` | Verification round 3 failed on scope only. `src/engine/mana.py` is changed (+214 −108 over three commits), and it is not in MTG-1's files. No wave-1 brief owns `mana.py`. Every proof the brief names passed. The coordinator can add `mana.py` to MTG-1's files, or move the three mana commits to a unit that owns it. |
| MTG-3 | `54d7a1ff6` | Verification round 3 failed on scope only. `src/engine/targeting.py` is changed (10 lines), and it is outside MTG-3's files. Every proof the brief names passed, and no other branch touches `targeting.py` or `priority.py`. |

## The Python suite

Command: `run_suite.py <merged worktree> <scratch> after` at `38386110c`, then `suite_diff.py base.xml after.xml --deleted <the 14 test files below> --direct base_direct.txt after_direct.txt`.

| | ids | passed | failed | skipped | xfailed |
|---|---|---|---|---|---|
| base `7fdc571e6` | 12,418 | 12,141 | 253 | 24 | 0 |
| merged `38386110c` | 13,268 | 12,658 | 256 | 205 | 149 |

The pytest line at the merged head: `256 failed, 12658 passed, 205 skipped, 149 xfailed, 53 warnings in 235.80s`. The 253 base failures are all still failures. The 3 more are the merge faults below.

`--deleted` was given the test files the units deleted or moved out of `tests/`. T1a: `test_pokemon_ui.py` and the four `test_pokemon_horizons*.py`, which it renamed to `test_mtg_pokemon_horizons*.py`. T1b: `test_clan_interceptors.py`. T1c: `test_ai_pain_points.py` and `test_netdecks.py`, and five files it moved to `scripts/stress/` (`test_ai_game.py`, `test_ai_games.py`, `test_decks_direct.py`, `test_stress_netdecks_random.py`, `test_stress_standard_random.py`). CATS-2: `test_cats_llm.py`. suite_diff then printed `12418 base ids, 13268 after, 1164 differences`.

### Each difference and the unit that explains it

Each difference was matched against the unit's own suite run (`hd/w1/<unit>/after.xml` and `after_direct.txt`, all at a head whose code equals the branch head). A difference is attributed to a unit when that unit's run shows the same outcome for the same id. FE-0 and MC-0 changed no Python and ran no suite. Every attributed difference is also named in that unit's report.

| Unit | Differences | What they are |
|---|---|---|
| SRV-1 | 9 new, passed | `tests/server/test_client_state_snapshots.py`: the recordings for mtg, hearthstone, pokemon, yugioh, finance, depths, clankers and scp, and `test_renumber_follows_the_id_rule`. The cats and minecraft recordings fail here; see Merge faults. |
| CORE-1 | 23 new, passed | `tests/ai/core/*` |
| DC-1 | 3 new, passed | `tests/test_tool_paths.py` |
| T1a | 326 new passed; 248 gone | 244 ids renamed from `tests.test_pokemon_horizons*` to `tests.test_mtg_pokemon_horizons*` (passed at both commits). 82 new ids replace direct-run checks: 55 in `test_pokemon`, 24 in `test_pokemon_ai` and 3 in `test_card_fire_debug`. Four module-skip ids are gone: `::tests.test_pokemon`, `::tests.test_pokemon_ai`, `::tests.test_card_fire_debug` and `::tests.test_pokemon_ui`. |
| CATS-1 | 4 new, passed | `tests/test_cats_softlock.py` |
| HS-2 | 4 new, passed | `tests/test_hs_token_keywords.py` |
| MTG-2 | 10 new, passed | `tests/test_mtg_combat_rules.py` |
| FIN-1 | 3 new, passed | `tests/test_finance_block_regression.py` (easy, medium, hard) |
| T1b | 600 new | `test_clan_text_drift` 151 (107 passed, 44 skipped), `test_mha_interceptors` 121 (25 passed, 63 skipped, 33 strict xfail), `test_otj_interceptors` 221 (45 passed, 74 skipped, 102 strict xfail) and `test_one_piece_interceptors` 107 (97 passed, 10 skipped). The outcomes match T1b's own run id for id. |
| T1c | 127 new; 6 gone | 113 passed and 14 strict xfail in the six Beyond Kamigawa, Beyond Ravnica and YGO gate files. The six module-skip ids `::tests.test_beyond_kamigawa`, `_full`, `::tests.test_beyond_ravnica`, `_full`, `::tests.test_ygo_lord_atk_swings` and `::tests.test_ygo_recovery_fixes` are gone. |
| CATS-2 | 7 gone | `tests/test_cats_llm.py` (deleted) |
| SCP-1 | 1 gone | `tests.test_scp_selfplay::test_report_win_split` (deleted on purpose) |
| DEP-1 | 6 new, passed | `tests/test_depths_bot_imports.py` (5) and `tests/test_depths_event_log_unchanged.py` (1) |
| HS-1 | 2 new passed; 14 gone | `tests/test_hearthstone_one_definition.py` (2 new). 2 ids deleted from `test_hs_unhappy61.py` (`add_empty_crystal` had no caller). 12 `classic-*` ids of `test_hearthstone_core_interceptors.py` are no longer generated, because the 12 merged cards are now tested under their `basic-*` ids. |
| MC-1 | 7 new, passed | `tests/test_minecraft_regressions.py` |
| DC-2a, DC-2b, PKM-1, CLK-1 | 0 | Their own runs had 0 differences. |

Direct-run files:

| File | Base → merged | Unit |
|---|---|---|
| `tests/test_card_fire_debug.py` | 1 → 0 | T1a (the SCP probe that crashed is deleted; the file now has no `__main__`) |
| `tests/test_pokemon_ui.py` | 0 → missing | T1a (deleted) |
| `tests/test_clan_interceptors.py` | 0 → missing | T1b (deleted) |
| `tests/test_beyond_ravnica.py`, `tests/test_beyond_ravnica_full.py` | 1 → 0 | T1c (the failing checks are now strict xfails; the direct run calls pytest) |
| `tests/test_ai_pain_points.py`, `tests/test_netdecks.py` | 0, 1 → missing | T1c (deleted) |
| `tests/test_ai_game.py`, `test_ai_games.py`, `test_decks_direct.py`, `test_stress_netdecks_random.py`, `test_stress_standard_random.py` | 0, 1, 0, 0, 1 → missing | T1c (moved to `scripts/stress/`) |

### Merge faults: three tests that fail at the merged head

| Test | Merged head | Unit heads | Cause |
|---|---|---|---|
| `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[cats]` | failed: `cats: snapshot 7 (decision, human viewer) differs at .state.cats.player.hand: length 0 != 5` | passes at SRV-1; absent elsewhere | **SRV-1 + CATS-1.** SRV-1 recorded the Cats game at the base, where the human's hand was empty by snapshot 7. CATS-1 refills hands, so the same seeded game now holds 5 cards there. CATS-1's report foresaw this. |
| `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]` | failed: `minecraft: snapshot 66 (end, human viewer) differs at .state.phase: 'PRECOMBAT_MAIN' != 'ENDING'` | passes at SRV-1; absent elsewhere | **SRV-1 + MC-1.** MC-1 runs the end-of-turn cleanup, so between turns the phase reads `ENDING`. MC-1's report names the phase change but says nothing reads it. SRV-1's recording reads it. |
| `tests/test_minecraft_tcg.py::test_minecraft_home_deck_options_stay_in_sync_with_registered_starters` | failed: `assert "value: 'builder'" in <Home.tsx source>` | passes at all 19 units that ran the suite | **FE-0 alone.** FE-0 moved the Minecraft deck options from `frontend/src/pages/Home.tsx` to `frontend/src/draft/minecraft.ts` (`{ value: 'builder', label: 'Builder Control' }` is at line 5). The test still reads `Home.tsx`. FE-0 changed no Python and did not run the suite, so its report does not name this. |

Each cause was checked on scratch worktrees outside the repository:

```
SRV-1 head + CATS-1's src/engine/cats.py:   [cats]       1 failed  (length 0 != 5)
SRV-1 head + MC-1's five source files:      [minecraft]  1 failed  (PRECOMBAT_MAIN != ENDING)
SRV-1 head alone:                           [cats] [minecraft]  2 passed
FE-0 head alone:                            home_deck_options  1 failed
base 7fdc571e6:                             home_deck_options  1 passed
```

What would fix each one (not done here, per the run's rules):
- The two recordings: re-record on the merged head with `python3 -m tests.server.snapshot_recorder cats --write` and `... minecraft --write`, as SRV-1's report says to do after a deliberate change. Only the first difference of each recording was read. Check that the rest are CATS-1's refill and MC-1's cleanup before taking the new recording.
- The deck options test: point it at `frontend/src/draft/minecraft.ts`. `tests/test_minecraft_tcg.py` belongs to the Minecraft track.

## The client

Run from `frontend/` at `38386110c`, with `node_modules` linked to hd-bots' packages.

- `npx tsc --noEmit`: exit 0, no output.
- `npx vitest run`: exit 0, `Test Files 49 passed (49)`, `Tests 367 passed (367)`. No test failed, so the base was not run.
- `npm run build` (`tsc && vite build`): exit 0, `✓ built in 2.12s`.

## The server import

`python3 -c "import src.server.main"` from the merged root: exit 0. It prints 27 `Loaded ... cards` lines and nothing else.

## Breaks for others: next wave's intake, by owning unit

Each item names the unit that reported it. Paths are at the base unless marked "at the merged head".

**Resolved inside this merge**
- SRV-1's "Cats human-vs-bot game stops at round 6 Pounce" is CATS-1's fix. `tests.test_cats_softlock::test_200_human_vs_bot_games_reach_round_9` passes at the merged head.
- FE-0's false rules sheets for Minecraft, Clankers and the Pokémon Prize line were rewritten by MC-0, CLK-1 and PKM-1.
- MC-0's `engineMeta.ts:86` "raid the End": no hit at the merged head.
- DC-1's warning to SCP-1: SCP-1 kept `frontend/public/scp_art_manifest.json`, and `tests/test_tool_paths.py` passes.
- DC-2a's `.orphan_reports/` and `.missing_reports/`: DC-1 deleted both.

**SRV-2 (server modes)**
- Finance `get_client_state` raises `AttributeError: 'Characteristics' object has no attribute 'name'` whenever a card is on the Finance stack (`src/server/modes/finance.py:332` after SRV-1). `/state` and broadcasts fail in response windows. Shared with the FIN track. (SRV-1)
- `FIN_PLAY_RESPONSE` and `FIN_PASS_RESPONSE` are missing from `session._FIN_ACTION_TYPES`, so they are refused. The human can pass a response window only through `FIN_DECLARE_BLOCKERS`. Shared with FIN. (SRV-1)
- Finance art: `_serialize_permanent` sets the Finance art URL, then overwrites it with `card_def.image_url`. 0 of 1694 Finance battlefield cards in the recording carry an image. Shared with FIN. (SRV-1)
- `mc_keywords` is sent from the card definition only, at the merged head `src/server/session.py:2118` and `:2171`. After MC-1, a granted keyword reaches `keywords` but not `mc_keywords`, which the client's Aerial checks read. The fix is `mc.mc_keywords_of(obj)`. Shared with MC-3. (MC-1)
- Pokémon: when the bot wins on its own turn, the human's End Turn waits 30 s and fails (`src/server/modes/pkm.py:261-268`). Nothing sets `_action_processed_event` after `run_game_loop` breaks on game over. Shared with `pokemon.md` U4/U6. (PKM-1)
- Clankers: a play refused for too little compute returns `[]` and the mode answers "Action accepted" (`clankers.py:1074-1076`). Shared with CLK-2. (CLK-1)
- Rematch keeps no difficulty, deck or hero class in Pokémon, Minecraft and Hearthstone, because the client state carries none (`frontend/src/types/game.ts`, `src/server/models.py`). (PKM-1, MC-0, HS-2)
- `session._serialize_cats_state` and `_serialize_scp_state` remain only as one-line calls for `tests/test_cats_knock_over_server.py:252,275` and `tests/test_scp_server.py:307`. Repoint the three calls and delete the two methods. (SRV-1)
- Every later game unit: a deliberate change to a game's play or client payload changes its recording. Re-record with `python3 -m tests.server.snapshot_recorder <mode> --write`. New per-game fields go in `mode_state` through the mode's `client_fields`. (SRV-1)

**Finance (FIN-3, FIN-4, FIN-9, FIN-10, FIN-12)**
- FIN-4: when the bot attacks a human, the engine waits 300 s for a block, and the client never shows a block prompt. (FIN-1)
- FIN-9 / FIN-10: all three bot tiers choose blocks from printed P/T (`_power`/`_toughness` in `finance_adapter.py`), not effective P/T. (FIN-1)
- FIN-9 / FIN-12: Hard Dark Arbitrage vs Quant is slow. One unseeded probe each took 55 turns at the base and hit the 60-turn cap at the head. (FIN-1)
- FIN-3: `_call_ai` (`src/engine/finance_turn.py:1733-1747`) and `_invoke_combat` (`:1754-1776`) swallow a TypeError. (FIN-1)
- FIN-3: the comment at `src/ai/finance_adapter.py:1401` names `depths_adapter._simulate_action`, which DEP-1 deleted. (DEP-1)

**Depths (DEP-2, DEP-3, DEP-10)**
- DEP-3, then DEP-10: a server bot seat never acts in REGROUP. The turn manager asks `choose_regroup_action`, which `DepthsAIAdapter` lacks. (DEP-1)
- DEP-3 scope: the inline loss duplicates are already gone. Oxygen is still DEP-3's. (DEP-1)
- DEP-2: `DepthsModeAdapter.create_combat_manager` calls `DepthsCombatManager(state)`, the constructor takes no arguments, and `game.combat_manager` falls back to MTG's `CombatManager`. (DEP-1)
- DEP-2: the `depths.md` rules sheet is false. (FE-0)
- DEP track: nothing in `src` sets `state.depths_combat_context`, so `depths_combat` is always `{}` in live play. (SRV-1)
- DEP track: `docs/draft-door/games/depths.md` and `depths.play.md` break 3 blame `state._game` for Hard's deepcopy failure. The real cause is the session's asyncio Future, so it fails only against a human seat. (DEP-1)
- Left by DEP-1: `mulligan_decision` (no caller), `_parse_charge_cost*`, `_can_afford`, `_can_intercept`, the `iter-N` constants, and the TypeError catches in `_call_ai` and `execute_action`. (DEP-1)

**Cats (CATS-3, CATS-4, CATS-8, CATS-9)**
- CATS-4 / CATS-8: `_process_cats_effect_events` (`src/engine/cats.py:433-464`) marks handled DRAW events by `id(ev)` for the whole game. A reused address can skip a later draw silently: 2 of 200 seeds differ per run unless every event is kept alive. (CATS-1)
- CATS-3: `scripts/play/cats_tournament.py:148,155` end a game on an empty hand at round start, which no longer happens. The `cats_turn.py` docstring still says hands refill when both are empty. (CATS-1)
- CATS-3: `prompts/ultra_ai/cats.md:129` cites the deleted `docs/games/cats_llm_tournament_results.md`. (CATS-2)
- CATS-9: `docs/strategy/cats.md:115` cites the deleted `docs/games/cats_punchlist.md`. (CATS-2)
- Cats client unit: `CatsBoard.tsx:17` and `useCatsGame.ts:7,24` name the session.py serializer, which SRV-1 moved to `CatsModeAdapter.client_fields`. (SRV-1)

**Clankers (CLK-2, CLK-3 to CLK-6, CLK-5, CLK-8)**
- CLK-2: the serializer sends no `workshop_integrity_max`, and no `compute_cost` on floor cards or structures. Structures come labelled `kind: "Part"`. (CLK-1)
- CLK-5 (CLK-2 if sooner): `session.start_game` runs `mode_adapter.setup_game`, then `game.start_game()` resets `turn_number` to 0. Compute runs 4, 5, 7, 9, 10 for the human and 4, 6, 8, 10 for the bot, and the header reads "Turn 0". (CLK-1)
- CLK-5: the deathclock is checked and ticks only in the bot's Allocate. (CLK-1)
- CLK-8: `RefillPrompt`, `RefillDot` and `CombatLanes` show only fixed stub state. Solo parts get no ATTACK button. `frontend/src/pages/ClankersGameView.tsx:8` still says "Currently mock-data only" (at the merged head). (CLK-1)
- CLK-2: `prompts/ultra_ai/clankers.md:7` gives starting integrity 30, and `:81` names Iron Frame and Heavy Iron. (CLK-1)
- CLK-2: `src/ai/clankers_llm_adapter.py:43` and `scripts/play/clankers_llm_tournament.py:4` mention the deleted Cats LLM files in comments. (CATS-2)
- CLK-3 to CLK-6: Clankers has no per-card effect test now that `tests/test_clan_interceptors.py` is deleted. (T1b)
- CLK-2 / CLK-8, found at integration: CLK-1's new comments in `frontend/src/hooks/useClankersGame.ts:233` and `useClankersGame.test.ts:4-5,13` name `session.py _serialize_clankers_state`. SRV-1 moved it to `ClankersModeAdapter.client_fields` (`src/server/modes/clankers.py:685`). This is comments only.

**Hearthstone (HS-3, HS-5)**
- HS-3: Nightmare (`src/cards/hearthstone/classic.py:2754`) raises `NameError: name 'Interceptor' is not defined` when cast. It is broken at the base and at the head (ruff F821 at `:2771-2785`). (HS-1)
- HS-5: the end overlay now lives in `frontend/src/pages/HSGameView.tsx` (`HSEndOverlay`), not in `HSGameBoard.tsx`. (HS-2)
- HS track: there is no targeted hero-power flow, and the engine ignores a hero-power target. `useHeroPower(targetId?)` keeps its signature. (HS-2)

**Minecraft (MC-2, MC-3, MC-7)**
- MC track, merge fault: `tests/test_minecraft_tcg.py` reads `Home.tsx` for the deck options (above).
- MC-3: `src/server/modes/mc.py:174-202` answers "Action accepted" whether or not the engine refused the move. (MC-0)
- MC-3: the winning action's request hangs about 5 s, because only the next `get_human_action` sets `_action_processed_event` (`mc.py:75-77`, `:188-193`). This is from reading the code. (MC-0)
- MC-3: oil counters are not sent, so the end box infers the oil cause. Send `mc_oil_counters` and read it in `lossCause` (`MCGameView.tsx`). (MC-0)
- MC-2 or MC-7: the skip reasons at `tests/test_minecraft_interceptors.py:36,56,57` ("mutates in-place, returns [] by design") are false now. (MC-1)
- MC-2: `_grant_keyword` lives in `src/cards/minecraft/alpha.py`, and the §5.8 effects module can absorb it. (MC-1)

**Pokémon (PKM-3, PKM-9, PKM-10)**
- PKM-3: `src/server/modes/pkm.py:28-41` builds one `PokemonAIAdapter` from the first AI profile's difficulty for every seat. This is from reading the code. (T1a)
- PKM-9: `diagnose_card_fire.py` still drives BRV guild decks the Draft door does not deal. (T1a)
- After PKM-10: the 14 Beyond Ravnica strict xfails are stale checks, not card bugs. (T1c)

**MTG (MTG-4, MTG-5, MTG-6, MTG-7, MTG-9, MTG-10, MTG-13, T20)**
- MTG-10 / MTG track: the engine never applies deathtouch or lifelink. A blocked non-trampler deals DAMAGE to a blocker already in the graveyard (CR 510.1c). (MTG-2)
- MTG-5: `session.py _get_blocks` assigns one blocker per attacker. A lone blocker sent at a menace attacker is now refused, so it blocks nothing. `CombatManager.check_blocks` gives the reasons. (MTG-2)
- MTG track: `CombatManager.get_damage_assignment` is a dead hook. (MTG-2)
- MTG-13: `import src.ai.core` runs `src/ai/__init__.py`, which loads every card set (27 lines, about 1.4 s). (CORE-1)
- MTG-9 (HS-9 for Hearthstone): 10 Temporal Horizons suspend cards in the MTG fixture decks register live interceptors from the library at deck load. `redeal_pools` moves cards without a zone-change event. (CORE-1)
- MTG unit, else MC-6 (the next pipeline owner): a flat `CREATE_TOKEN` payload makes a nameless "Token" with no P/T (133 sites, 17 with keywords). A token with string `abilities` makes `has_ability` raise `AttributeError` (`man_of_pider`, `one_piece`). (HS-2)
- MTG-7: `frontend/src/stores/gameStore.ts:133-139` `saveConnection` and `clearSavedConnection` use `localStorage` with no try/catch. Where storage is blocked, no match can start, and Rematch breaks. (HS-2, MC-0)
- MTG-4 / MTG-6: Vampire Neonate (FDN) has no ability wired, at the base and the head. The deleted `vampire_neonate_setup` is at `7fdc571e6:src/cards/foundations.py:8375`. (DC-2a)
- MTG-4: `frontend/src/draft/mtg.ts` holds the counted literals 46 decks, 15 Magic sets and 3 fan-made sets. Recount them when the list is cut. (FE-0)
- `mtg.md` unit 14: `engine_gaps.md:173-205` names the 9 deleted Final Fantasy placeholder setups. (DC-2a)
- A later subtraction or lint unit: ruff F811 finds 37 setups shadowed before use (final_fantasy 25, murders_karlov_manor 10, duskmourn, outlaws), and `star_wars.py` defines `wookiee_warrior_setup` twice. The custom sets hold about 150 unused imports (OWN-*, ask 4). (DC-2a, DC-2b)
- T20: 10 OTJ cards are not implemented, and 22 OTJ and 7 MHA triggers fire but return no event. 96 of the 135 MHA/OTJ xfails are blind spots of the checks. (T1b)

**Yu-Gi-Oh (YGO-2)**
- `tests/test_beyond_kamigawa.py` keeps 11 unused local variables (ruff F841), the same count as at the base. (T1c)

**SCP (SCP-2, SCP-8)**
- SCP-2: the `scp.md` rules sheet is false. (FE-0)
- SCP-8: `.claude/commands/new-set.md` names the missing `scripts/new_set/_adapters/scp_tournament_adapter.py` (DC-1). Its line 302 says `/card-fire-debug` supports SCP, which is Pokémon only now (T1a).
- SCP client unit: `SCPBoard.tsx:6` and `useSCPGame.ts:5,26` name the session.py serializer, which SRV-1 moved to `SCPModeAdapter.client_fields`. (SRV-1)

**T2 (tests, wave 2)**
- `scripts/ci_quick.sh` names the missing `src/engine/{state,events,interceptors,interceptor_helpers}.py`. (DC-1)
- A third copy of the id-renumbering rule is in `src/ai/core/fork.py` (`renumber`, `game_ids`), to merge with SRV-1's and DEP-1's. (CORE-1)
- The four MHA, OTJ, One Piece and clan-drift files now collect under pytest and can be selected. (T1b)

**MC-12, MTG-13 and HS-14 (spice-pass owners)**
- `.claude/skills/spice-pass.md` names the missing `tests/test_star_wars_spice.py`. (DC-1)

**FE-1 and shared client**
- FE-1: the "← Lab" button and the HYPERDRAFT wordmark in `frontend/src/components/brand/GameViewLayout.tsx` leave a live match without asking. (MC-0)
- No unit named: `EnginePicker.tsx` (⌘E) opens the deckbuilder, not the Draft selection. `Timeline.tsx:4` describes a removed lobby ticker. `components/brand/GameModeTile.tsx` and `GameModeMeta.blurb` are dead. (FE-0)
- No unit named: the header comment of `frontend/src/hooks/usePendingChoice.ts` still lists PKM among its users. (PKM-1)
- Next owner of `frontend/src/types/game.ts`: lines 476-479 still say the Clankers hook "falls back to a mock fixture". (CLK-1)

**No owner named (coordinator to assign)**
- `docs/design/brand.md:60` lists "No metas, no tutorial — figure it out." as approved copy, against PLAN §3.4. (FE-0)
- At the merged head, `README.md:39` says `python tests/test_pokemon.py`, which now runs no test (T1a). `README.md:50` names the deleted `stress_test_hearthstone.py` (HS-1). DC-1 owned README this wave, but these lines were made stale by units that ran beside it.
- `.codex/skills/implement-mtg-cards/SKILL.md` names `tests/test_lorwyn.py`. `.codex/skills/card-art-director/SKILL.md` names `scripts/art/scp_art_manifest.py` and `scripts/split_manifest.py`. `.gitignore:79` names the deleted `scripts/build_cardsrealm_extra_context.py`. (DC-1, SCP-1)
- Whoever deletes `frontend/public/scp_art_manifest.json` must first change `.codex/skills/card-art-director/SKILL.md:18,19,43` and `art-runs/mnr/production/_generate_slices.py:21`. (SCP-1)
- `scripts/new_set/art_chatgpt_runner.py:25,31,78` use the retired slug `foundations_beyond` as the example. (SCP-1)
- `scripts/stress/ai_games.py`, moved as is, crashes on its first combat with `obj.damage_marked` (the field is `damage_taken`). It crashes at the base too. (T1c)
- These cite deleted Cats docs or scripts: `docs/yard/research/hyperdraft-lessons.md:35,41,62,130`, `docs/yard/research/notes/hyperdraft-lessons.notes.md:179-181` and `docs/sets/clan_balance_plan.md:856`. (CATS-2)
- `docs/audits/dbz_phase0_slice_audit_2026-05-28.md` names two deleted `_dbz_s14_*` helpers. It is a dated record (dead-code.md §H). (DC-2b)

**Coordinator**
- The brief's base-failure form, `PYTHONPATH=<hd-bots> python3 -m pytest <worktree test>`, imports the worktree's `src`, because `pytest.ini`'s `pythonpath = .` resolves against the worktree. Run from hd-bots with `-c hd-bots/pytest.ini --rootdir=hd-bots`, or add `-o pythonpath=`. (HS-2, FIN-1, MC-1)
- A Vite run through the linked `node_modules` re-optimizes dependencies into `hd-bots/frontend/node_modules/.vite/deps`. If the client served from hd-bots shows "Outdated Optimize Dep", hard-reload it or restart that Vite. (PKM-1)

## How this was checked

- `git merge --no-ff hd-w1/<unit>` 21 times, with no rebase, reset, clean or stash. One read-only `git stash list` ran by mistake inside a scratch worktree. It changed nothing.
- The attribution script, the suite logs (`after.xml`, `after_direct.txt`, `after.pytest.log`, `suite_diff.out`, `attribution.out`) and the client logs are in the wave's scratch folder `hd/w1/_integrate/`, outside the repository.
- The three scratch worktrees for the pair checks were removed with `git worktree remove` afterwards.

## Closing

Written 2026-12-13 at `d5079f241`. **Verdict: green.** Every test id that exists at the base and at this head has the same outcome. No test fails here that passed at the base. All 23 wave-1 units are merged.

### MTG-1 and MTG-3 merged

The coordinator ruled `src/engine/mana.py` into MTG-1 and `src/engine/targeting.py` into MTG-3. Neither file is in any other unit, and the two units share no path. `git merge --no-ff hd-w1/MTG-1` (`b3f7388be`, merge `e362ab91d`), then `hd-w1/MTG-3` (`54d7a1ff6`, merge `3f098bd45`): no conflict.

### The merge faults, fixed

| Fault | Fix | What proved it |
|---|---|---|
| `[cats]` recording | re-recorded (`d5079f241`) | Whole-recording diff: snapshots 0-13 (points 0-6) are equal. At point 7 the only change is the human's hand, 0 cards → 5. The old game stopped there, stuck in round 6. The new one plays on to round 9 and ends at point 12, and its three constructed states are built on that final state. Putting only `src/engine/cats.py` back to the base records the old fixture exactly. |
| `[minecraft]` recording | re-recorded (`d5079f241`) | 132 of 134 snapshots are equal. In the end state, both viewers, `phase`/`step` read `ENDING`/`CLEANUP`, not `PRECOMBAT_MAIN`/`MAIN`. Nothing else differs. Removing only MC-1's four cleanup lines from `minecraft_turn.py` records the old fixture exactly. |
| `[mtg]` recording (new with MTG-1 and MTG-3) | re-recorded (`d5079f241`) | MTG-3 alone changes 10 labels only: `Activate Mountain: ({T}: Add {R}.)` becomes `Activate Mountain: {T}: Add {R}.`. MTG-1 alone changes the play from point 13: the bot no longer taps its Mountain for nothing in turn 2. On turn 4 it no longer casts Hovel Hurler and Knucklebone Witch from two lands and banked mana. It plays Blood Crypt and pays for the Witch with it. Putting MTG-1's and MTG-3's source files back to the base records the old fixture exactly. |
| `test_minecraft_home_deck_options_stay_in_sync_with_registered_starters` | reads `frontend/src/draft/minecraft.ts` (`7cd55e6a9`) | Passes. It fails when one deck line is removed from that file. |
| `test_card_lys_alana_dignitary` (MTG-3's named outcome change) | the test puts an Elf card in the graveyard first (`f7281f618`) | Passes at this head and with MTG-3's files reverted. Without the Elf it fails at this head, which is the card's "Activate only if" rule. |

Each re-recorded mode was recorded five more times (cats) or twice more (minecraft, mtg), and every recording matched. The diff and counterfactual scripts are in the scratch folder `hd/w1/_close/`.

### Final numbers

- Python suite: `run_suite.py` at `d5079f241`: `253 failed, 12707 passed, 205 skipped, 149 xfailed, 53 warnings in 198.26s` (base: `253 failed, 12141 passed, 24 skipped`).
- `suite_diff.py base.xml after.xml --deleted <the same 14 files> --direct ...`: `12418 base ids, 13314 after, 1213 differences`. There are 0 CHANGED ids. That is the earlier 1164, minus the deck-options test, plus MTG-1's 18 new ids and 2 deleted `tests.test_ai` ids, plus MTG-3's 30 new ids. All 48 new ids pass, and both recordings that failed now pass. The 12 direct-run differences are the earlier T1a, T1b and T1c ones.
- Client, from `frontend/`: `npx tsc --noEmit` exit 0; `npx vitest run` `49 passed (49)` files, `367 passed (367)` tests; `npm run build` exit 0.
- `python3 -c "import src.server.main"`: exit 0, 27 `Loaded` lines.

### For the intake: MTG-1's and MTG-3's breaks

Each was reported by the unit named. "Probed" means checked again at this head.
- Tapped by hand, a `{T}: Add {U} or {B}.` land adds both colours (probed: Restless Reef adds `U`, `B`). (MTG-1)
- Legality offers a creature's `{T}: Add` ability on the turn it enters, because `priority.py` checks `entered_zone_at == state.timestamp` (probed). (MTG-1)
- Auto-pay counts every Verge as both colours with no condition, and counts one mana for a source that makes more. (MTG-3, MTG-1)
- `src/cards/bloomburrow.py:2184,2834` call `make_life_loss_trigger`, which the file never imports, so the setup raises `NameError`. Patched Plaything (`duskmourn.py`) raises `AttributeError: InterceptorPriority.RESOLVE` in the hand. (MTG-1, MTG-3)
- `queries.has_ability` does not read keywords from rules text, so a ground Hired Claw can block a flying Aang. (MTG-3)
- The MTG execution handlers do not repeat the legality checks: a crafted `activated:N` activates a hand card's battlefield ability. (MTG-3)
- OBJECT_DESTROYED skips `setup_in_graveyard` (`pipeline/handlers/zone.py`). `activated.pay_activation_cost` removes a cost's counter twice. `parse_activation_cost` drops cost parts it cannot read. (MTG-3)
- `frontend/index.html` still loads VT323, Crimson Text and UnifrakturCook, which only the deleted `.phx-*` rules used. (MTG-1)

### Not done

- No browser check of any game, as for the rest of wave 1.
