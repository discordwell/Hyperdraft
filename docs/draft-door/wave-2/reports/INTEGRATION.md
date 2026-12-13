# Wave 2 integration

Goal of the wave (PLAN §4.5 to §4.7): the foundations (the bot ladder on SCP, an honest `ci_quick`, zone gating, one server loop with a result and a log, the client kit, the wiki shell, each game's puzzle file) and each game's rule fixes and dead code, as units with disjoint files. This report covers the 31 units that passed verification, merged into one branch.

Branch `hd-w2-all`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Merged head before this report: `9c7d56e20`. Written 2026-12-13.

**Verdict: not green, on one merge fault.** `tests/test_fae_but_mid_extended.py::TestEirduLifelink::test_eirdu_gains_life_on_damage` passes at the base and at every unit's head, and fails at the merged head. ENG-ZONE and MTG-16 together cause it: Eirdu gains life twice. MTG-16's report predicted that cause, but no report names this test or calls the double gain intended. Every other suite difference is one a unit's report names, with its reason. Nothing was fixed here. The client type-checks, its 525 tests pass and it builds. `src.server.main` imports.

## What merged

31 merges, one `--no-ff` merge commit each, in this order. No merge had a conflict.

| # | Unit | Unit head | Merge commit |
|---|---|---|---|
| 1 | SRV-2 | `d8d8fb9f4` | `7850e5ebf` |
| 2 | CORE-2 | `d3a1a7731` | `4fc604367` |
| 3 | T2 | `96092d62e` | `8721294e9` |
| 4 | ENG-ZONE | `69525c060` | `fc5538336` |
| 5 | FE-1 | `809dbc4db` | `62ee7317b` |
| 6 | FE-2 | `0af95d519` | `5550de18c` |
| 7 | MTG-16 | `20d30775c` | `a6feb15ee` |
| 8 | SCP-3 | `cd86aa623` | `5d60e9687` |
| 9 | CATS-3 | `181ba67d2` | `e58e9d62a` |
| 10 | PUZ-cats | `088fa8447` | `76ad8f5b4` |
| 11 | FE-3 | `24b296579` | `22bfe100a` |
| 12 | MTG-8 | `76ee9b633` | `ef00122e1` |
| 13 | SCP-2 | `b65d9cded` | `a95383615` |
| 14 | PUZ-scp | `ce85942c1` | `63c47c5c4` |
| 15 | PUZ-mtg | `ccb0a4a2d` | `e32c0fb42` |
| 16 | MTG-4 | `312b4135d` | `0a59db15f` |
| 17 | HS-3 | `46edb3d50` | `e41ad1ac9` |
| 18 | DEP-2 | `371a12084` | `46c560461` |
| 19 | PUZ-hs | `9787c44e2` | `54bf820ed` |
| 20 | PUZ-dep | `01e4bb300` | `0c49f2bf7` |
| 21 | DEP-3 | `9a3f2f0b8` | `7a8d361a5` |
| 22 | FIN-2 | `66053481a` | `a931013a8` |
| 23 | PUZ-fin | `41bcd65cf` | `5dd34ffc4` |
| 24 | PUZ-pkm | `955fd08d5` | `87b527785` |
| 25 | FIN-3 | `e29e6ea9a` | `c8cd4a8a5` |
| 26 | YGO-2 | `62e5e062f` | `fdb5a971f` |
| 27 | CLK-2 | `1cf4c50eb` | `8de11b440` |
| 28 | PUZ-ygo | `e84fd51e6` | `03f15edc1` |
| 29 | PUZ-clk | `08ce8158b` | `d52dce16c` |
| 30 | MC-2 | `2892c0f85` | `70ea17b71` |
| 31 | PUZ-mc | `e21f76b2f` | `9c7d56e20` |

- **Disjoint files.** The 31 units change 327 paths, and no path appears in two units (`git diff --name-only 8ced7db79 hd-w2/<unit>` for each unit, then `uniq -d` over the union: empty).
- **Each unit arrives whole.** For every unit, `git diff --name-only hd-w2/<unit> HEAD -- <its files>` is empty at the merged head. `git diff --stat 8ced7db79 HEAD` gives `327 files changed, 40659 insertions(+), 16420 deletions(-)`.
- **MTG-8 has no report file.** The harness refused its write ("Subagents should return findings as text"), so its branch holds only its six code commits. Its test changes and breaks in this report come from its return. In short: mana pools empty at each step and phase end; a land that taps for one of two colours offers one action per colour; summoning sickness has one rule per path, and the flag clears at its controller's turn; `mana.py` holds the one reader of a permanent's mana abilities, which auto-pay now uses; the lands-only solver is deleted. Its return also states a choice beyond its brief: an ability whose condition counts untapped permanents (Heritage Druid) is never auto-paid, because the payment's own taps can make that condition false.

## Left out

- **PKM-2** (`hd-w2/PKM-2` at `0e591a1c0`). It failed three verification rounds on one finding: its brief says proof 3b (a grep) prints nothing, and it prints `deploy.sh:142: --exclude='codex-pokemon-strategy/scratch/' \`. Each verifier found no defect in the code. What is needed is a coordinator's decision on the brief, not a change to the branch. Not merged. PUZ-pkm, cut from the base, merged without it.

## The Python suite

`run_suite.py <merged root> <scratch> after`, then `suite_diff.py base.xml after.xml --deleted tests/test_cats_knock_over_server.py tests/test_clan.py tests/test_yugioh_chain.py --direct base_direct.txt after_direct.txt`.

| | Failed | Passed | Skipped | Xfailed | Ids | Time |
|---|---|---|---|---|---|---|
| Base `8ced7db79` | 253 | 12707 | 205 | 149 | 13314 | 184 s |
| Merged `9c7d56e20` | 272 | 14434 | 205 | 161 | 15072 | 461 s |

`suite_diff`: `13314 base ids, 15072 after, 1831 differences`. Of these, 1796 are new ids and 35 are base ids that changed or are gone (after the three deleted files are set aside). The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` is empty).

The added time is in the new tests. By junit times, the suite runs 272 s more, and new tests take 262 s of that: SCP-3's two in `tests/test_scp_actions.py` take 148 s (`test_property_every_listed_action_applies_and_ever…` alone takes 132 s, the slowest test in the suite), T2's 25 s, PUZ-mc's 17 s, FE-2's 16 s, MTG-4's 16 s and CORE-2's 15 s. Tests that were already there take 10 s more. This is not a fault, but it matters to `ci_quick`'s time (T3) and to SCP's next unit.

### Each difference and the unit that explains it

| Test id | Base -> merged | Unit and reason (from its report) |
|---|---|---|
| `test_client_state_matches_recording[cats]` | passed -> failure | SRV-2: Cats' own log lines now sent, and `match_config`. CATS-3: pile cards no longer carry `is_activatable` (158 paths). First difference at the head: `.state.game_log: length 0 != 1`. |
| `…[clankers]` | passed -> failure | SRV-2: log fields, `match_config`. CLK-2: false "Action accepted" plays refused, turn numbers from 1, workshop fields. First: `.state.turn_number: 0 != 1`. |
| `…[depths]` | passed -> failure | SRV-2: battlefield power set, log fields, `match_config`. DEP-3: End no longer answers the next two prompts, and a refused move writes no log line. First: `.state.battlefield[0].power: NoneType != int`. |
| `…[finance]` | passed -> failure | SRV-2: stack fix, battlefield `image_url`, log fields, `match_config`. ENG-ZONE: statics in the library no longer pump Traders. FIN-2: HF cards no longer carry a factory subtype. First: `.state.hand[0].subtypes: length 1 != 0`. |
| `…[hearthstone]` | passed -> failure | SRV-2: Hearthstone template lines, `match_config`. HS-3: Soulfire's discard draws from the state RNG. First: `.state.match_config`. |
| `…[minecraft]` | passed -> failure | SRV-2: log fields, Alex's Scout haste in hand, `match_config`, the new mulligan prompt. T2's recorder answers that prompt, so the test now fails in 4.4 s, where SRV-2's head waited out 180 s. First: `.state.turn_number: 1 != 0`. |
| `…[mtg]` | passed -> failure | SRV-2: `match_config`. MTG-8: pools empty, the summoning-sickness flag clears. MTG-4: the recorder's no-deck match is dealt a served deck. First: `.state.players.#3.hand_size: 7 != 6`. |
| `…[pokemon]` | passed -> failure | SRV-2: `icon`/`card_ids`/`amount` on every log entry, `match_config`. |
| `…[scp]` | passed -> failure | SRV-2: log fields, `match_config`. SCP-2: the threshold key on the Foundation viewer's own cell anomalies. |
| `…[yugioh]` | passed -> failure | SRV-2: log fields, `match_config`. |
| `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture` | passed -> failure | DEP-2: two-pass `declare_attackers` (step 4). DEP-3: oxygen deleted (step 4). |
| `tests/test_fae_but_mid_interceptors.py::test_card_blood_crypt`, `_hallowed_fountain`, `_overgrown_tomb`, `_steam_vents`, `_temple_garden` | passed -> failure | MTG-8 step 2: a shockland offers one `mana:` action per colour, each adding its one colour. The test still taps the first action and expects both colours. |
| `…::test_card_brion_stoutarm`, `_gristle_glutton`, `_scarblade_elite`, `_scarblade_scout` | passed -> failure | MTG-16 step 7: these abilities' costs need a choice the engine does not offer, so it refuses them. The tests should assert that the ability is not offered. |
| `…::test_card_reaping_willow` | passed -> failure | MTG-16 step 7: "Remove two -1/-1 counters" is read as the Willow's own counters, and the test gives it none. |
| `tests/test_jjk_spice.py::test_cursed_object_collection_menace_on_attach` | passed -> failure | ENG-ZONE commit B: Jujutsu Trainee prints "Menace.", and the test's precondition asserted the printed keyword was ignored. |
| `tests/test_finance_card_bugs.py::test_bug3_low_latency_strike_card_has_cast_effect_attribute` | passed -> gone | FIN-2: replaced by `test_bug3_low_latency_strike_played_lets_sick_alpha_strike_trader_attack`, which passes. |
| `tests/test_blb_interceptors.py::test_mockingbird` | failure -> gone | MTG-4 step 5: Mockingbird's inert setup is deleted, so the per-card test is not built. |
| `…::test_moonstone_harbinger`, `…::test_wax_wane_witness` | failure -> passed | MTG-4 step 2: `make_life_loss_trigger` is imported. |
| `tests/test_cats_p1_punchlist.py::test_cannot_activate_tapped_card`, `::test_pile_activated_ability_fires_on_knock_over`, `tests/test_cats_smoke.py::test_cats_trick_manager_constructs` | passed -> gone | CATS-3: knock-over and the unplayed trick manager are deleted. |
| `tests/test_beyond_kamigawa.py::test_imperial_edict_mid_chain_does_not_corrupt_stack`, `::test_jugan_soulshift_mid_chain_does_not_corrupt_stack` | passed -> gone | YGO-2: rewritten on the played path as `test_imperial_edict_ai_activation_on_the_played_path` and `test_jugan_destroyed_by_dark_hole_soulshifts_for_ai`. Both are new and pass. |
| `tests/test_ygo_recovery_fixes.py::test_add_from_gy_to_hand_orphan_makes_no_phantom_card`, `::test_add_from_gy_to_hand_real_recovery_still_works` | passed -> gone | YGO-2: `add_from_gy_to_hand` has no caller and is deleted. |
| `tests/test_ygo_ignition.py::test_bk_modified_mirror_fires_ignitions` | failure -> passed | Flaky. HS-3 ran it twice at the base checkout and twice at its head, and it passed all four times. |
| `tests/test_fae_but_mid_extended.py::TestEirduLifelink::test_eirdu_gains_life_on_damage` | passed -> failure | **Merge fault, ENG-ZONE + MTG-16.** See below. |
| Deleted files | (excluded) | `tests/test_cats_knock_over_server.py` (CATS-3, 6 ids), `tests/test_clan.py` (CLK-2, 5 ids moved to `test_clan_card_creation.py`), `tests/test_yugioh_chain.py` (YGO-2, 18 ids, 9 ported to `test_yugioh_spell_trap.py`). |

New ids, by the unit that added the file. Each id has the same outcome at the merged head as at its unit's own head (`merge_faults.py` compares the merged `after.xml` with each unit's `after.xml`). Junit records an xfail as skipped. Every skipped id here is an xfail its unit declared.

| Unit | New ids | Outcome |
|---|---|---|
| SRV-2 | 30 in `tests/server/test_action_result.py`, `tests/server/test_client_state_fixes.py`, `tests/server/test_game_log.py`, `tests/server/test_match_config.py`, `tests/server/test_mode_loop.py` | 30 passed |
| CORE-2 | 21 in `tests/ai/core/test_bench.py` | 21 passed |
| T2 | 14 in `tests/server/test_client_state_snapshots.py`, `tests/test_suite_census.py` | 14 passed |
| ENG-ZONE | 58 in `tests/test_keywords_from_text.py`, `tests/test_zone_gating.py` | 58 passed |
| FE-2 | 68 in `tests/wiki/test_wiki_checks.py` | 68 passed |
| MTG-16 | 28 in `tests/test_mtg_engine_rules.py` | 28 passed |
| SCP-3 | 26 in `tests/test_scp_actions.py` | 26 passed |
| CATS-3 | 7 in `tests/test_cats_bot_game.py`, `tests/test_cats_draws.py`, `tests/test_cats_server_smoke.py` | 7 passed |
| PUZ-cats | 144 in `tests/ai/cats/test_puzzles.py` | 144 passed |
| MTG-8 | 22 in `tests/test_mtg_mana_pool.py`, `tests/test_mtg_mana_rules.py` | 22 passed |
| SCP-2 | 2 in `tests/test_scp_client_fields.py` | 2 passed |
| PUZ-scp | 130 in `tests/ai/scp/test_puzzles.py` | 130 passed |
| PUZ-mtg | 203 in `tests/ai/mtg/test_puzzles.py` | 201 passed, 2 xfail |
| MTG-4 | 12 in `tests/test_mtg_deck_census.py` | 12 passed |
| HS-3 | 4 in `tests/test_hearthstone_nightmare.py`, `tests/test_hearthstone_rng.py` | 4 passed |
| DEP-2 | 19 in `tests/test_depths_rules.py` | 19 passed |
| PUZ-hs | 85 in `tests/ai/hearthstone/test_puzzles.py` | 82 passed, 3 xfail |
| PUZ-dep | 131 in `tests/ai/depths/test_puzzles.py` | 131 passed |
| DEP-3 | 6 in `tests/test_depths_turn_server.py` | 6 passed |
| FIN-2 | 29 in `tests/test_finance_card_bugs.py`, `tests/test_finance_dark_pool_orders.py` | 26 passed, 3 xfail |
| PUZ-fin | 167 in `tests/ai/finance/test_puzzles.py` | 167 passed |
| PUZ-pkm | 108 in `tests/ai/pokemon/test_puzzles.py` | 107 passed, 1 xfail |
| FIN-3 | 10 in `tests/test_finance_bot_errors_surface.py`, `tests/test_finance_multi_attack.py` | 10 passed |
| YGO-2 | 11 in `tests/test_beyond_kamigawa.py`, `tests/test_yugioh_spell_trap.py` | 11 passed |
| CLK-2 | 10 in `tests/test_clan_card_creation.py`, `tests/test_clankers_server.py` | 10 passed |
| PUZ-ygo | 119 in `tests/ai/yugioh/test_puzzles.py` | 118 passed, 1 xfail |
| PUZ-clk | 132 in `tests/ai/clankers/test_puzzles.py` | 130 passed, 2 xfail |
| MC-2 | 16 in `tests/test_minecraft_effects.py`, `tests/test_minecraft_interceptors.py` | 16 passed |
| PUZ-mc | 184 in `tests/ai/minecraft/test_puzzles.py` | 184 passed |
| Total | 1796 | |

### The merge fault: Eirdu gains life twice

```
$ PYTHONPATH=. python3 -m pytest -q "tests/test_fae_but_mid_extended.py::TestEirduLifelink::test_eirdu_gains_life_on_damage"
E       AssertionError: Expected 25 life, got 30
1 failed in 0.34s
```

- At `hd-w2/ENG-ZONE` (`69525c060`) alone: `1 passed`. At `hd-w2/MTG-16` (`20d30775c`) alone: `1 passed`. On the base with only those two merged (a scratch detached worktree, since removed): `Expected 25 life, got 30`, `1 failed`. Each of the other 27 unit suites that ran it has it passing.
- Cause, as MTG-16's breaks predict: FBM Eirdu, Carrier of Dawn applies lifelink with its own damage trigger and prints the keyword only in its text. ENG-ZONE makes the printed keyword visible to `has_ability`, and MTG-16's engine lifelink then gains a second time.
- Enduring Innocence (Duskmourn) does the same: a probe at the merged head shows 2 damage taking its controller from 20 to 24. No test covers it. `git grep "Enduring Innocence" -- src` finds no deck that names it outside `duskmourn.py`, and MTG-4 says no custom card is served, so no served deck reaches either card.
- The fix MTG-16 names (not applied here, since this run fixes nothing): delete the two hand-rolled lifelink triggers and let the engine's keyword lifelink do the work.
- What the merge was meant to do works. A probe at the merged head puts two served cards with lifelink only in their text (Deep-Cavern Bat, Qarsi Revenant) on the battlefield, deals 2 damage with each, and its controller goes from 20 to 22.

### What PLAN §4.2 gives the integration that this run did not do

This run's brief says to change no source file and not to fix a merged head that is not green. So the following stay for the wave's closing.

- **Re-record** with `python3 -m tests.server.snapshot_recorder <mode> --write` on the merged head, then check each difference against the reports: all ten client-state modes and the Depths event log (`tests/fixtures/depths/medium_game_event_log.json.gz`). No unit's counterfactual checks the Magic recording under ENG-ZONE and MTG-16 together, so the `[mtg]` re-record may also carry the text-keyword change. CATS-3 also notes that the recorder's `_cats_pile_edges` (`tests/server/snapshot_recorder.py:836`) still builds a knock-over handler that changes nothing.
- **Test expectations the units name:** the five shockland tests (MTG-8: one action per colour), the five FBM cost tests (MTG-16: assert the ability is not offered, and give Reaping Willow its two counters), `test_cursed_object_collection_menace_on_attach` (ENG-ZONE: test the grant on a creature that prints no menace). Eirdu also needs either its trigger deleted or a changed expectation, with Enduring Innocence too.

## The client

`frontend/node_modules` is a symlink to hd-bots' packages, and it is not committed (`info/exclude`). vitest ran with a scratch config that imports `frontend/vitest.config.ts` and sets only `root` and `cacheDir` (a scratch folder), as FE-1 and FE-2 did. `hd-bots/frontend/node_modules/.vite` kept its mtimes (`deps` Dec 12 20:23, `vitest` Dec 12 16:51).

- `npx tsc --noEmit`: exit 0, no output.
- `npx vitest run`: `Test Files 61 passed (61)`, `Tests 525 passed (525)`, exit 0. No failure, so no base run was needed.
- `npm run build`: exit 0, `✓ built in 3.13s` (into the gitignored `frontend/dist`).

## The server import

`python3 -c "import src.server.main"` from the merged root: exit 0. It prints the 27 "Loaded … cards" lines that CORE-2 reports.

## Breaks for others: next wave's intake, by owning unit

Every unit's `breaks_for_others`, gathered: 177 items. 157 are still open and filed below under the owner the reporting unit named. The reporting unit is in parentheses. Where an owner is a wave-2 unit that has now merged, the item goes to that file's next owner. 11 are gone at the merged head, and 9 were addressed to this integration. Each of those 20 is listed with how the merged head shows it.

### CATS-4

- (PUZ-cats) CATS-4: The Magnificent Bartholomew draws 1 card on entering Nap; his text says 2 (fork: hand 3 -> 4 after the Nap claim)
- (PUZ-cats) CATS-4: a Trinket played as a 0 and claimed into a pile applies its pile bonus as if attached. An empty Snack pile scores 1 with The Cardboard Box in Territory, and an 8-card Territory holding Yarn Ball and Window Perch scores 15, not 13

### CATS-5

- (PUZ-cats) CATS-5: the server's CATS_CHOOSE_PILE accepts any pile name, including one _available_piles does not offer (src/server/modes/cats.py:234-244). Snack at 4 goes to 6 for -6; a full pile goes to Attention

### CATS-6

- (PUZ-cats) CATS-6/CATS-7: today's bots fail the file (Medium 7/21, Hard 14/21; the twin pair catches Hard reading the hidden hand)

### CATS-8

- (FE-1) Board units adopting the kit (CATS-8 first): mount ActionLog with the first state's entries. If it mounts with [] before the state loads, the whole first log replays as new.

### CATS-10

- (CATS-3) CATS-10: comments at src/ai/cats_adapter.py:8 and :85 name the deleted CatsTurnManager.

### CLK-3

- (CLK-2) CLK-3: a FORGE-Δ chassis printed one above the pool is refused although it would cost one less. The check reads the printed cost, and the discount transforms cannot be asked for a price without using them up.
- (CLK-2) Ultra prompt rules claims left for the rewrite from the corrected engine (CLK-3 to CLK-7): deathclock on both turns, scrap from kills, optional refill, human blocks, end-of-turn triggers, armor absorbing, Reclaim/Reticulate, and effects the engine drops (targets, returned DRAW, combat-damage triggers).
- (PUZ-clk) CLK-3: play_card_from_hand compares the printed compute_cost with the pool (clankers.py:1071-1076) before _spend_compute applies a Core's discount (:379-407). With 3 compute, FORGE-Δ cannot play Ironclad Foreman (printed 4, costs 3); ETHOS-7 with 1 compute cannot play Heuristic Loop as its first transient. Probe <scratch>/probe/p6.py. clankers-forge-discount-buys-the-foreman waits on this.
- (PUZ-clk) CLK-3 (CLK-7 deletes this combat): a solo part that takes lethal combat damage is never removed. For a part, _apply_lethal_check only emits markers (clankers_combat.py:571-622). The combat manager's game is the GameState (built at game.py:103, before state._game is set at :121), so _emit only appends to the event log. A solo Decoder Spike that blocked Apex Hulk stayed on the floor untapped and is still a legal blocker (probe <scratch>/probe/p3.py).
- (PUZ-clk) CLK-3: Salvager-7's activation ('Pay 2 scrap, Reassemble') is accepted with 0 scrap and in Assemble. The cost check sits inside effect_fn, while activate_ability still returns its CLANKERS_ACTIVATE marker (clankers.py:1757-1790; clan_forge.py:517-593). Probe <scratch>/probe/p5.py.

### CLK-7

- (CLK-2) CLK-7: the server takes CLANKERS_PLAY_CARD in Combat, because there is no phase check on plays (probes/play_in_combat.py: (True, 'Action accepted')).

### CORE-3

- (CORE-2) The self-play floor run is degenerate under the seat-keyed bot seeds of PLAN 1.10 and this brief. One label on both seats plays each pair's two games as one game: share exactly 0.5, interval width 0, true for any bot. Hard-bot units (CATS-7, SCP-7 and the rest) need bot seeds that differ between the two games of a pair, or should read the width from the run against legacy. CORE-3 owns bench.py from wave 3.
- (CORE-2) Port bots in bench.play_port answer decide(game, decision, port), while PLAN 1.2 says decide(game, decision). A port-bot factory may return a function of the seat, and play_port takes turn= (default state.turn_number). CORE-3 may reshape these.

### DEP-4

- (DEP-2) Charges gained from cards are capped at 10, not at the turn number (ABYS _add_charges in src/cards/depths/abyssal_expanse/_mechanics.py:144-149, and add_charges(cap=None)). The sheet states only what holds for both. DEP-4 (one charge-gain path) decides it.
- (DEP-2) Left as the brief says: the free deploy band (DEP-6), the dead SUBS charge gains, activated abilities and the cast_spell/activate_ability TypeError fallbacks (DEP-4), and the get_pool/get_untapped_lands shims (DEP-4 or later).

### DEP-5

- (DEP-3) DEP-5: DEPTHS_DECLARE_ATTACKERS, DEPTHS_DETECT from the active seat and DEPTHS_DECLARE_INTERCEPTORS sent in a main phase now come back to the client as (False, 'Unknown Depths action'), not 'Action accepted'.

### DEP-7

- (DEP-3) DEP-7: the client's Play sends DEPTHS_PLAY_CARD, which the server maps to deploy for every card, so Actions, Doctrines, Crew and Weapons now show 'Card is not a Vessel' (22 such refusals in the seeded recording).

### DEP-8

- (PUZ-dep) The Flagship is a legal attacker and a legal interceptor: _validate_attacker and can_intercept (depths_combat.py:519, :225) do not exclude it, so a declaration can tap the 0-power Flagship for nothing. legal_now lists those declarations because the engine accepts them, and every attack pattern names its attackers exactly. PLAN 3.1 and 4.8 do not name it; it fits DEP-8 (one legal-actions function) or DEP-2 (combat rules).

### DEP-9

- (DEP-2) The client's other false lines are still there: 'untargetable until pinged' (depths.tsx:838), 'FLEET n + FLAG' and the '/ 10' charge pills. Owners: DEP-9, SRV-2.

### DEP-10

- (DEP-3) DEP-10: the medium policy's Regroup answered Done on all 22 calls of the seeded game, so the second main phase adds nothing to the medium bot. MAX_ACTIONS_PER_PHASE caps a whole turn, though its name says phase.

### ENG-RNG

- (ENG-ZONE) ENG-RNG (game.py next): the comment at game.py:326-329 says hidden-zone query effects apply. A while_on_battlefield query now applies in a hidden zone only to its own card.
- (MTG-8) ENG-RNG (game.py, wave 3): Game.empty_mana_pools (game.py:1367-1369) still has no caller. The turn manager empties pools itself.
- (HS-3) Not new, already placed by the plan: in an HS game the library shuffles still use the global random (game.py, ENG-RNG W3), the first-player shuffle does too (mode_adapter.py, HS-6 W4), and the legacy bot's noise does at every difficulty below ultra (HS-13).
- (FIN-3) ENG-RNG/FIN-7: FinanceAIAdapter's self.rng = random.Random() is seeded from the OS (finance_adapter.py:935), so the counter eagerness roll is not reproducible from a game seed.

### FIN-4

- (FIN-2) FIN-4: the human's Dark Pool choice does not pause the bot's turn (open item 3). At the head, Dark Pool Flash Order leaves a pending 'target' choice in the client state ('Choose an opposing Trader to deal 2 damage'). The bot's Trading Session, combat included, finishes first. The 2 damage lands only when the human answers, or never.
- (PUZ-fin) A human's targeted Order (Quote Stuffing Burst) ignores the target sent with the play and asks again through a pending choice (pending_choice_helpers.py:91-93); the loader answers it with game.submit_choice - FIN-4
- (FIN-3) FIN-4: _poll_response still turns an exception from the human's handler into a pass.

### FIN-5

- (FIN-2) FIN-5: Dark Pool choice options show printed P/T. FINM cards still carry a subtype that repeats their type next to their family tag (e.g. ('Activist','Asset')), so the type-line fix is still needed for FINM.

### FIN-6

- (ENG-ZONE) FIN-2: HFT Feed Colocation's filter ignores 'with Alpha Strike' and boosts every friendly Trader. *Integration:* Still true at the merged head: the filter at high_frequency.py:1788-1795 checks controller and FIN_TRADER only. FIN-2 merged without it.
- (FIN-2) FIN-6: Low-Latency Strike's text says 'Traders with Alpha Strike', but _low_latency_strike_apply clears summoning sickness on every Trader its controller controls.
- (FIN-2) FIN-6: a fired Dark Pool Order is in no zone (open item 4). Staging at finance_turn.py:817-822 sets EXILE with no zone list, and finance.py:202-211 only empties the slot. Strict xfail test_fired_dark_pool_order_goes_to_its_owners_graveyard.
- (FIN-2) FIN-6: Crossed Market's fin_cant_block_*/fin_cant_attack_* are written and never read. Strict xfail effect_as_printed[Crossed Market].
- (FIN-2) FIN-6: Payment for Order Flow gives +1 Liquidity capped at the turn maximum, which is 0 after the Pre-Market refill. Its text says 3. Strict xfail effect_as_printed[Payment for Order Flow].
- (FIN-2) FIN-6 (Order timing, PLAN 3.6): Hidden Aggression fires on the opponent's Trading Session, so its +2/+0 lands on the owner's Trader when it cannot attack.
- (FIN-2) FIN-3/FIN-6: staging's re-run of setup_interceptors (finance_turn.py:826-845) registers nothing. The turn manager has no game, and the pipeline has neither register_interceptor nor interceptors. It only appends dangling ids to obj.interceptor_ids. The trigger that fires is the one create_object registered. Guess, not probed: an Order whose trigger a ZONE_CHANGE removed would stage and do nothing.
- (FIN-2) FIN-6: derivatives.py:1510 assigns discount_key and never reads it (ruff F841, present at the base).
- (PUZ-fin) Ticker Tape Derivative doubles Alpha Strike on a Trader that already has it (Flash Crash Bot 8/1 instead of 5/1 on ENG-ZONE's engine) - FIN-6
- (PUZ-fin) Direct Market Access works only on the turn it enters; its flag is not kept at turn end (finance_turn.py:1694-1712) - FIN-6
- (PUZ-fin) Information Ratio Enforcer and Regime Change Detection can be cast on your own turn with nothing to counter; they cost Liquidity and do nothing, so legal_now lists them - FIN-6 (Order timing) / FIN-7 (legal actions)
- (PUZ-fin) A staged Dark Pool Order is held only by the slot (zone EXILE, in no zone list); the loader mirrors it and its invariant allows it - FIN-6 (FIN-2 open item 4)

### FIN-7

- (FIN-3) FIN-7/FIN-9: _run_combat passes the bot's choose_attackers list through unchanged, so a bot naming a Trader twice would deal its damage twice (shown by the mutation check). No bot does this today; the dedupe covers the human declaration only, as briefed.

### FIN-9

- (PUZ-fin) For FIN-3/FIN-9: the loader declares attacks through game.combat_manager (pipeline wired). The brief's FinanceCombatManager(state) has no pipeline, so Alpha Strike would never fire; if FIN-3 changes how the combat manager gets its pipeline, tests/ai/finance/puzzle_setup.py _apply must follow

### HS-4

- (ENG-ZONE) HS-4: Mana Wraith (classic.py:3401), Pint-Sized Summoner (:3446) and Void Anchor (stormrift.py:1650) write player.cost_modifiers in setup and leak from the library or hand. Void Anchor does so in the served stormrift Cryomancer deck. Void Matrix and The Riftclash Throne do not leak.

### HS-6

- (PUZ-hs) HS-6: the bot path (_execute_card_play) resolves a spell while the card is still in hand, so Arcane Intellect at 9 cards burns its own second draw.

### HS-9

- (PUZ-hs) HS-9 (a note, not a break): Execute and other create_choice_and_resolve cards resolve only for a seat in turn_manager.ai_players, and otherwise do nothing. The loader registers both seats as bots, and a port's forks must keep that.

### HS-13

- (HS-3) HS-13: tests/test_hearthstone_rng.py::_play_case imports src.ai.hearthstone_adapter.HearthstoneAIAdapter (ultra on both seats). Repoint that one helper when the adapter is deleted.

### MC-3

- (SRV-2) Minecraft Ultra seats are never asked for a mulligan (they keep at once, as briefed), though prompts/ultra_ai/minecraft.md:44-80 tells the agent to answer one (MC-3 or the Ultra owner).
- (MTG-8) MC-3 (mode_adapter.py, wave 3): GameModeAdapter.tap_ability_blocked_by_summoning_sickness (mode_adapter.py:323-338) and Hearthstone's override (:505-506) have no caller now.

### MC-5

- (MC-2) MC-5 / MC-11: the bot names a target for every card it plays (minecraft_adapter.py:338-389, _preferred_target). So bot games never reach damage_target's prompt, and a bot's Fog Roll or Bloodmoon Ritual targets an enemy grid card or the opponent.
- (MC-2) MC-5: Disfigure says "a target mob" but can hit only a frontmost grid card or the avatar, and the prompt labels every grid card "Mob".

### MC-7

- (MC-2) MC-7: Yawgmoth's Will replays an action with on_play(target, state) and no target. A human who replays TNT Blast or Disfigure through it now gets the target prompt, sourced from the graveyard card. The card is in no starter deck.

### MC-8

- (MC-2) MC-8: explore_with_avatar_action (Scout New Biome) returns the MC_EXPLORE_BIOME event that mc.explore_biome already emitted, so play_card emits it a second time. Nothing listens to that event today.

### MC-9

- (PUZ-mc) An avatar attack with a bare target_id hits any object and ignores the columns: avatar_attack (minecraft.py:464-503) uses target_id when no column is given, and the server passes request.targets[0][0] through (modes/mc.py:126,150). A probe destroyed a Bed behind a Cobblestone Wall and an Iron Door. PLAN §3.1 does not list it; the nearest owner is MC-9 (legal actions should offer column attacks only), or else MC-5. The loader offers column attacks only.

### MTG-5

- (ENG-ZONE) MTG-5: priority._has_flash keeps its own all-parts parse and should call queries.printed_keywords.
- (MTG-16) MTG-5/MTG-6: the text loyalty path (priority.py:4425-4447) counts twice. At the head, Ugin's text +2 takes loyalty 6 to 10 and Ral's text +1 takes it 6 to 8.
- (MTG-16) MTG-5: a typed sacrifice cost ('Sacrifice a creature' on Vampiric Rites, 'Sacrifice a land' on Ripchain Razorkin) is read and offered, but paying it sacrifices nothing (base and head).
- (MTG-16) MTG-5/MTG-6: 17 refused abilities need cost choices. Real: Agency Coroner, Ayli, Boneyard Desecrator, Hungry Ghoul, Immersturm Predator, Sawblade Skinripper, Umbral Collar Zealot, Phantom Train, Slagdrill Scrapper, Wanderbrine Trapper (ECL), Gristle Glutton and Sting-Slinger (ECL). FBM: Brion Stoutarm, Gristle Glutton, Scarblade Elite, Scarblade Scout, Glen Elendra Guardian. None is on a served definition.
- (CATS-3) MTG-5 (session.py is SRV-2's this wave): session._serialize_cats_state (session.py:2240) now has no caller in src or tests.
- (MTG-8) MTG-6 (Ugin) and MTG-5 (priority.py, wave 3): the text loyalty path writes the loyalty count and also emits COUNTER_ADDED/COUNTER_REMOVED, which the handler applies again (Ugin +2 takes 6 to 10). Ral, Crackling Wit is offered its text loyalty abilities beside its registered ones. Not touched.

### MTG-6

- (ENG-ZONE) MTG-6/MTG-14: readers of characteristics.keywords do not see printed keywords: session.py:2105 and :2164, mtg_legal_actions.py:68, src/ai/engine.py:545 and :1018, bloomburrow.py:433/978/986/1622/1680/1771, avatar_tla.py:689/2129, spider_man.py:425/4901, lorwyn_eclipsed.py:5710, foundations.py:1769.
- (ENG-ZONE) MTG-6: station spacecraft lines ('8+ | Flying, deathtouch') give no keyword at any charge count and need station-threshold support. No served deck holds one.
- (ENG-ZONE) MTG-6: a new 'loses all abilities' effect must take printed keywords away through an abilities query that replaces granted (as make_type_overwrite_aura does). Clearing characteristics.abilities alone leaves them.
- (MTG-16) MTG-6: the planeswalker double-decrement workaround (planeswalker.py:288-327) is redundant after step 6. With it removed, Ral's registered -3 still takes loyalty 4 to 1.
- (MTG-16) MTG-6: lifelink damage to a planeswalker gains nothing. A 2-damage lifelink hit takes loyalty 4 to 2 and leaves its controller's life at 20.
- (MTG-8) MTG-6: the FBM Bloom Tender is now offered twice, as its registered activated:0 (fae_but_mid.py:12748) and as the text mana:0. Delete the registered one.
- (MTG-8) MTG-6: cards that keep unspent mana, none served: Brazen Collector, Savage Ventmaw, Electro, Assaulting Battery, The Last Agni Kai, Ozai, the Phoenix King. Their pools now empty too.
- (PUZ-mtg) MTG-6: once Sear declares target_requirements, the engine stops offering it on an empty board. mtg-sear-needs-a-target's avoid then matches nothing and check 7 fails, until the position gets guarded: naming MTG-6's Sear test.
- (PUZ-mtg) MTG-6: Shock, Lightning Strike and Sear declare no target_requirements, so the engine offers them with no target check and the loader cannot list their targets. Position 251 uses Burst Lightning for this reason.
- (PUZ-mtg) MTG-6: mtg-seam-rip-takes-squelcher puts Seam Rip's enters-trigger target in the cast's targets. If MTG-6 exposes that target as a pending choice instead, MTG-11 re-poses the position and states why.
- (MTG-4) MTG-6 / real-set import owner (no unit named): 151 non-basic ALL_CARDS definitions have no rules text, among them double-faced/split/adventure cards imported without faces (Esper Origins, Aang Swift Savior, Ashling Rekindled, Cecil, Hearth Elemental, Ojer Axonil, The Legend of Roku, Bramble Familiar...); none served now; the census refuses a served one.
- (MTG-4) MTG-6: unserved cards still carry inert or part-inert setups (Airbender Ascension, Inti, WOE Soul-Guide Lantern, several Duskmourn room door-one effects); matter only if their decks return. Meddling Youths' deleted first def (8ced7db79:src/cards/murders_karlov_manor.py:778) read COMBAT_DECLARED for 3+ attackers; Crime Novelist's two defs used different MANA_ADDED payloads (deleted at :480).
- (MTG-4) MTG-6: make_life_loss_trigger has no 'you only' option; a 'whenever you lose life' card must check the player in its effect.

### MTG-6b

- (PUZ-mtg) MTG-6b/PLAN 3.1: 'Warp not offered' is not true in the engine. At the base, get_legal_actions offers the warp casts of Nova Hellkite and Quantum Riddler, and the Hellkite warp reaches the stack. I did not check whether the client shows it or whether the end-step exile works.

### MTG-7

- (MTG-8) MTG-7 (wave 4): auto-pay never spends 'Spend this mana only' mana and never pays a mana ability's cost beyond {T}, as the brief says. With mana actions off the client list, these served lands make only {C}: Cavern of Souls, Eclipsed Realms (both printings), Maelstrom of the Spirit Dragon, Secluded Courtyard, Rockface Village and Starting Town. At the base, auto-pay spent their coloured mana for free, ignoring the restriction and paying no life. Tapped by hand, 'one mana of any color' still adds {C}. They need a colour choice, and auto-pay needs to spend restricted mana when the restriction admits the spell.

### MTG-13

- (MTG-4) MTG-13: ALL_DECKS now holds only the 8 served decks; rename it (readers src/server/routes/match.py, bot_game.py). standard_decks.get_decks_by_archetype/get_decks_by_color have no caller.

### MTG-14

- (MTG-4) MTG-14 or next owner of draft/mtg.ts text: blurb now reads '8 decks from 15 Magic sets and 0 fan-made ones' and the rack '0 fan-made sets'; this unit owned only the three literals.

### PKM-3 / YGO-5 (or PKM-6 / YGO-12)

- (SRV-2) Pokemon and Yu-Gi-Oh! still write a duplicate 'Turn N - X's turn.' after every human move (today's on_human_prompt check, kept as briefed); it goes away once the engine reports (PKM-3/YGO-5) or with a check by turn and seat (PKM-6/YGO-12).

### PKM-4

- (PUZ-pkm) PKM-4: a non-bot seat never chooses its new Active. _choose_promotion picks by Energy x 10 + HP, and here it promoted a damaged Blastoise ex one hit from losing the game. This is the exact mistake pokemon-promote-one-prize names.

### PKM-5

- (PUZ-pkm) PKM-5: the evolution stacks change what evolve_pokemon leaves. tests/ai/pokemon/puzzle_setup.py _deal_seat builds evolutions as today's engine leaves them, in one loop, and PKM-5 should update that loop.

### PKM-8

- (PUZ-pkm) PKM-8: src.ai.core.fork.state_digest does not see Pokémon damage_counters or attached_energy. Measured: +5 counters or one Energy removed leaves the digest unchanged. The Pokémon fork test and beam merge must hash them, as SCP-6 does for SCP state.

### PLAY-1

- (FE-1) PLAY-1 and the per-game corpus tests: in this environment happy-dom 15's createTreeWalker(root, NodeFilter.SHOW_TEXT) returned no text nodes, so wordsAtRest.ts walks childNodes itself. A corpus DOM walker should do the same.

### SCP-4

- (SCP-3) SCP-4, SCP-5: the server still calls discard_to_max (a random card leaves the hand) and infiltrate with the bot rez policy; routing it through scp_actions.apply makes both decisions.
- (SCP-2) The header never reads OPPONENT'S TURN, because the bot's whole turn runs inside the End Turn request (modes/scp.py handle_action SCP_END_TURN). Owners: SCP-4 and SCP-5.
- (PUZ-scp) scp.infiltrate has no faction check. The Foundation can run its own cells and free its own anomaly onto its own record (fork probe: (True, ''), liberation_points 1). The server passes SCP_INFILTRATE from any seat (src/server/modes/scp.py:214-226, src/engine/scp_turn.py:135-141). Owner: SCP-3 (legal_actions/apply). *Integration:* Half true at the merged head: SCP-3's `legal_actions` offers infiltrate to the Insurgency only (scp_actions.py:187), but `scp.infiltrate` and the server's SCP_INFILTRATE path still take it from any seat.

### SCP-5

- (SCP-2) useSocket's handleError and onActionError write socket errors into the store's ui.error, which no SCP page reads, so a refusal that arrives by socket would be silent. The SCP hook submits over HTTP, so no SCP move takes that path today. Owner: SCP-5 (RefusalNote).
- (SCP-2) SCPBoard.tsx (replays, spectators) still reads 'heat N', although the spectator payload now carries threshold; the brief keeps that board's rendering unchanged. Owner: SCP-5, which merges the boards.
- (SCP-2) Rig and asset chips are disabled buttons with a title, so some browsers may show no tooltip for an installed card's text. This is a guess from scp.md section 6 and was not probed. Owner: SCP-5.

### SCP-6

- (CORE-2) The Foundation's rez choices are made by the Insurgency's adapter (src/ai/scp_adapter.py:386 builds foundation_rez_policy inside the Insurgency's turn), so the Foundation seat's tier never decides its own rezzes. Owners: SCP-3 (resumable run, Foundation decides the rez), then SCP-6.
- (SCP-3) CORE-2, SCP-6: src.ai.core.fork.state_digest reads no SCP state (a Gain taking credits 5 to 7 leaves it equal; it also misses AP, heat, cells, rez state, win counters). Use scp_actions.state_facts: SCP digest = sha256([state_digest(game), renumber(state_facts(game), game_ids(game))]) in canonical JSON (scp_digest in tests/test_scp_actions.py).

### SCP-7

- (CORE-2) The legacy SCP hard tier is heavily Insurgency-favoured: hard against hard, the Foundation wins 41 of 240 games, against 117 of 240 at medium (seeds 1000-1009), and 56 of 400 in the floor run. Owners: SCP-7 (bot) and SCP-10 (pool rebalanced with the new bots).

### T3

- (T2) A test file this wave adds whose name matches no rule falls to mtg. Its unit names the rule it needs in its report, and T3 (wave 12, next owner of tests/conftest.py) adds it.

### YGO-4

- (YGO-2) YGO-4: YugiohCombatManager.resolve_attack, now the only attack path, emits no YGO_BATTLE_DECLARE. Its _destroy_monster moves cards between zones without a YGO_DESTROY event. So attack triggers (Argentum Armor) and battle-destroy triggers do not fire in a played game. This is games/yugioh.md U4. The deleted inline fallback did emit YGO_BATTLE_DECLARE, but no game reached it.

### YGO-5

- (YGO-2) YGO-5: confirmed. The played path activates a Quick-Play Spell the same turn it is set: after _do_set_spell_trap (turns_set 0), _execute_action(activate_spell) returns [YGO_ACTIVATE_SPELL] and the card goes to the graveyard. Nobody can reach this today, because modes/ygo.py:304-306 refuses YGO_ACTIVATE for a card that is not in the hand.
- (PUZ-ygo) Magic Cylinder, Ring, Sakuretsu and Bottomless accept any object as target, including the seat's own or a face-down monster. Measured: Magic Cylinder on the seat's own Stealth Bird burned the opponent for 700. Owners: YGO-5, then YGO-8.

### YGO-6

- (PUZ-ygo) The Dark Hole and Mirror Force helpers delete empty Monster Zone slots (yugioh_helpers.py:312, :343), so the surviving monsters' slots shift. Owner: YGO-6 (fixed 5-slot zones), a guess.

### YGO-7

- (PUZ-ygo) legal_yugioh_actions omits the untargeted activation of Mirror Force, Bottomless, Sakuretsu and Solemn while _do_activate_trap accepts it (yugioh_legal_actions.py:363-382). Owners: YGO-7, then YGO-8. Once the engine refuses these, the own-turn trap positions 258, 261, 263 and 265 need `guarded`.
- (PUZ-ygo) A monster Flip Summoned this turn can change battle position in the same turn, because _do_flip_summon does not mark position_changes (yugioh_turn.py:625-636, yugioh_legal_actions.py:426-429). No unit in PLAN names this; YGO-7 is my guess at the owner.
- (PUZ-ygo) _tribute_ids breaks ties by a uuid4 object id (yugioh_legal_actions.py:150-159), so which of two equal monsters gets tributed varies between runs. Owner: YGO-7.

### YGO-9

- (YGO-2) YGO-9: confirmed. Giant Germ's text promises 'then Special Summon up to 2 copies from Deck', but its live setup (the only body left) deals only the 500 damage.
- (YGO-2) YGO-9: confirmed. Kuriboh has no effect: KURIBOH.resolve and KURIBOH.setup_interceptors are both None.
- (PUZ-ygo) Marshmallon's burn fires on a Flip Summon (yugioh_turn.py:600-610), but its text says only when it is flipped by an attack. Owner: YGO-9 (a guess: Marshmallon is not on the reader's note's U9 list).
- (PUZ-ygo) Cost Down has no resolve and does nothing (ygo_classic.py:405-409). Owner: YGO-9. If YGO-9 cuts it from kaiba, position yugioh-cost-down-with-nothing-to-discount stops building.

### Board units (Concede)

- (SRV-2) POST /concede sets is_finished without finish_match, so the loop waits on the human prompt until timeout; the unit that takes Concede (FE-1/board units) should release waiters. finish_match takes the engine's winner (None on concede), so set winner_id after it.

### Coordinator (briefs and notes)

- (CORE-2) The brief's probe numbers (hard vs medium 0.597, hard vs easy 0.852 over 216 pairs) do not reproduce. Paired on seeds 1000-1008 with cap 66 I get 0.674 [0.637, 0.711] and 0.917 [0.891, 0.942]; the ladder's own seeds give 0.660 and 0.865. The order holds either way. For the brief writer (coordinator).
- (CORE-2) docs/draft-door/games/scp.md section 1 item 9 says 17 to 21 half-turns; the longest measured game is 44 (SCP track).
- (FE-1) Coordinator (a design call to confirm): countWords holds each log line to 8 words but keeps log words out of the screen's 100 and 40. A both-seat log visible by default (PLAN §3.3 item 2) would fill the 40 by itself at the play notes' rate (Finance feed: 81 words in 16 lines, finance.play.md:167). For the stricter reading, change one line in countWords.
- (PUZ-mtg) Note owner (docs/draft-door/games/mtg.md line 36): it says Azorius runs 22 nonbasics. The list has 19.
- (DEP-2) PUZ-dep brief (docs/draft-door/wave-2/PUZ-dep.md:22) lists 'game.combat_manager becomes a DepthsCombatManager' among DEP-2's changes. It does not this wave; its line 51 is right (DEP-4, wave 3).
- (PUZ-hs) Reader note false at the base (docs/draft-door/games/hearthstone.md:52): 'Force of Nature plus Savage Roar is 14 damage at 9 mana' cannot happen here. The Treants have no Charge (src/cards/hearthstone/druid.py:494-502). Owner: whoever next edits the notes.
- (PUZ-dep) Brief correction (PUZ-dep.md, Building step 1): setup_depths_player with an empty deck draws 5, not 7 (OPENING_HAND_SIZE = 5, depths.py:99; the DRAW events carry count 5). It also draws first (depths.py:965-966) and makes the Flagship afterwards, not the reverse. has_lost handling is as the brief says.
- (PUZ-dep) Brief note (PUZ-dep.md, Rules): SURFACE has the same detection cost in both tables (difficulty 0 at depths.py:83-89 and depths_combat.py:85-91), as MID, DEEP and CRUSH do. Two positions rely on a 1-Sonar SURFACE detection.
- (PUZ-pkm) Brief errors found: (a) legal_pokemon_actions gives Switch, Potion and Boss's Orders no targets, because each one's target is a PendingChoice. The loader expands them per target on a fork. (b) The Pidgey at play-note line 243 is the person's Fire card, so a Fire Growlithe stands in, not a Water card. (c) At line 228, retreating Riolu with no Energy is not payable, so only Switch is expected.

### Custom-set owner (no unit named)

- (MTG-16) MTG-4 / custom-set owner: Enduring Innocence (duskmourn) and FBM Eirdu hand-roll lifelink through their own damage trigger, with the keyword in text only. Each will gain twice once ENG-ZONE reads text keywords.
- (MTG-16) custom-set owner: FBM Reaping Willow is never offered in play. Its registered cost needs two of its own -1/-1 counters, and nothing gives it the counters it enters with (a hand-to-battlefield ZONE_CHANGE leaves its counters {}).
- (MTG-16) custom-set owner: man_of_pider.py:3365 has the token ability 'This Vehicle gets +1/+1 for each Spider you control.', which has no colon and so becomes a keyword that matches nothing. Token ability text no engine path reads is at man_of_pider.py:429/1157/1407/2045/2050/3639/4192/4900 and one_piece.py:140/1612/1878/3878.
- (MTG-16) Token sites left alone: copy_of (temporal_horizons.py:1935) and token_kind (fae_but_mid.py:13308). There are also 13 payloads that are not dict literals, listed in the report.

### DEP (next Depths unit; DEP-3 named)

- (SRV-2) depths_mode.py:67-97: Depths' copy of the loop is now the base loop with prefix DEPTHS; only its prompt's _depths_ending_turn auto-forward differs (DEP-3 or a later Depths unit drops the copy by setting action_prefix/timeout_action/end_turn_actions and moving the auto-forward into a prompt override).
- (SRV-2) _serialize_permanent sends printed toughness for any object that is not a creature, structure, block or trader, so a modified Depths Vessel toughness shows printed (brief scoped power only; DEP-3 or a later Depths unit).
- (SRV-2) tc_max/sc_max in PlayerData still default to 10 per Depths player while the cap is per turn (Depths' own client_fields, untouched as briefed).

### Every unit

- (T2) Every unit of this program that runs scripts/ci_quick.sh <game> must pass --base <wave base>, or the run escalates to full (PLAN 4.2). Usage text and report say so.
- (T2) The frontend step of ci_quick.sh sets no vitest cacheDir. Run from a worktree whose frontend/node_modules links to hd-bots, it writes into hd-bots' Vite cache (PLAN 4.2). Relevant to FE-1, FE-2 and FE-3 if they run it.
- (FE-1) FE-3 and any storage test: under Node 25 with happy-dom 15, window.localStorage is Node's own object with no methods, so getItem throws a TypeError. Tests that need storage install a shim, as discoveryStore.test.ts and IntroScreens.test.tsx do.

### FIN track (no unit named)

- (FIN-2) FIN track (whoever next edits it): tests/test_finance_hf_pending_choice.py:125's docstring names the deleted _make_dark_pool_setup.
- (FIN-3) FIN-2: the docstring at tests/test_finance_card_bugs.py:2574-2582 names the deleted FinanceModeAdapter.on_game_start. Game(mode='finance') already registers the system interceptors at init (game.py:869), so _wire_system_interceptors registers them twice.

### FIN track, client (no unit named)

- (FE-3) Finance track (no wave-2 unit names the file): frontend/src/games/finance/SettingsPopover.tsx:30,:39 read localStorage with no try/catch inside useState initialisers, so where storage is blocked the Finance view throws on render; :63,:70 write the same way.
- (FE-3) Finance track (no wave-2 unit names the file): frontend/src/hooks/useFinanceSounds.ts:46 window.localStorage?.getItem with no try/catch throws where the getter throws.

### Log units (SRV-2's log, SCP-4, CATS-5, PKM-6, FIN-8, DEP-9, MTG-7, HS-10, YGO-12, MC-13)

- (FE-1) SRV-2 and the log units (SCP-4, CATS-5, PKM-6, FIN-8, DEP-9, MTG-7, HS-10, YGO-12, MC-13): ActionLog draws icon, text, then amount. A line whose text already holds its number and also sets amount shows the number twice ("Bot drew 1 1"). Put the number in the text or in amount, not both.

### MTG track, client (no unit named)

- (FE-3) MTG track: Magic's game-over panel is absolute inset-0 z-50 inside the board (GameBoard.tsx:556), not over the header, so after a Magic game ends the header still asks "Leave the match?"; GameView.tsx can pass live={!gameState.is_game_over}.

### Next owner of SCP's rules (SCP-3 named)

- (SCP-2) The engine can still score a double contain if two requests reach it; the client now sends only one. Owner: SCP-3.
- (PUZ-scp) scp.play_card moves a placement instead of refusing it. An anomaly sent to an occupied cell lands in a new cell and returns ok (scp.py:529-531), and a layer with no cell goes onto the last cell (scp.py:552-553). Owners: SCP-3 (apply should refuse), then SCP-5 (client placement).

### Next owner of interceptor_helpers.py (ENG-ZONE named)

- (MTG-4) ENG-ZONE: src/cards/interceptor_helpers.py:6072 ruff F811, get_station_charge defined twice (also :5930). *Integration:* Still true at the merged head: `ruff check --select F811 src/cards/interceptor_helpers.py` finds 1 error.

### Next owner of the server files (SRV-2 named)

- (CATS-3) SRV-2: ActionType.CATS_KNOCK_OVER (models.py:111), the CATS_KNOCK_OVER entry of _CATS_ACTION_TYPES (session.py:90) and 'CATS_KNOCK_OVER' in game.ts:71 remain. The server now refuses the action ('Unknown Cats action').
- (FIN-3) SRV-2: an action after which the engine prompts the human for nothing more waits 30 s and returns 'action timed out (>30s)' (seen in the server demo; finance.play.md break 3).

### No unit named

- (SRV-2) includes_game_log_in_state is no longer read by the server, only by src/engine/mode_metrics.py and tests/test_non_mtg_mode_health.py:47 (later owner of mode_metrics.py).
- (SRV-2) session.handle_hs_action kept only for tests/test_server_hearthstone_match_create.py:366 (goes when that test calls handle_action).
- (CORE-2) Importing any src.ai module prints 27 'Loaded ... cards' lines to stdout and 27 to stderr (src/ai/__init__.py; already reported by CORE-1). Owner: the first swap unit that edits src/ai/__init__.py.
- (ENG-ZONE) No unit named: no engine path applies indestructible.
- (ENG-ZONE) No unit named: src/engine/cast_permission.py:277 and becomes_copy_of's abilities chain (interceptor_helpers.py:10072) walk QUERY interceptors without interceptor_is_live.
- (FE-2) `?` on /deckbuilder/<game> opens Magic's sheet. RulesSheet is mounted outside <Routes> in App.tsx, so useParams() inside it is always empty and resolveEngine's route-params step never runs. I saw this at the head; this unit did not change resolveEngine, so the base does the same. Out of FE-2's scope, and the plan gives RulesSheet.tsx no owner after this wave. Suggested fix: read :game with matchPath('/deckbuilder/:game', location.pathname).
- (MTG-16) ENG-ZONE/MTG-8: indestructible is read by neither state-based-action loop. An indestructible 2/2 dealt 2 damage dies at both the base and the head, and deathtouch makes this more frequent.
- (MTG-16) Pre-existing: Decoy Buoy (depths) raises AttributeError 'CardDefinition' object has no attribute 'get'. SWR Coruscant Peacekeeper raises AttributeError in the lifelink probe. Both happen at the base and at the head.
- (SCP-3) Already at the base, no unit named: play_card spends AP and credits before it refuses an unplayable card kind; no card in the pool reaches it.
- (CATS-3) No unit: EventType.CATS_KNOCK_OVER (types.py:657) and CATS_PILE_ACTIVATE remain; nothing in Cats emits CATS_KNOCK_OVER now.
- (FE-3) No unit named: frontend/src/pages/AdminTraining.tsx:35,:44 bare localStorage getItem/setItem with no try/catch.
- (FE-3) No unit named: .claude/commands/new-game.md:222-223 template writes GameModeMeta.blurb (blocks its deletion) and accent.
- (FE-3) No unit named: frontend/src/components/brand/modes.ts:152-186 ACCENT_CLASSES, its re-export at brand/index.ts:7, and the GameModeMeta.accent field are dead now (only the deleted GameModeTile and Monogram read them); outside FE-3's owned part of modes.ts.
- (FE-3) frontend/tailwind.config.js (list only): brand-tile box shadow (:143) and brand-foil-sweep background image (:126-130, comment :128 names GameModeTile) unused; legacy-serif and legacy-mono families (:19-20) unused; comment :12-14 names Phyrexian-frame components. Fraunces, Cinzel, Inter, JetBrains Mono and font-display are still used.
- (FE-3) No wave-2 unit owns it: frontend/src/pages/ReplayView.tsx:820 comment still calls the Timeline the same widget as the removed lobby ticker.
- (MTG-8) A later unit that owns both mana.py and combat.py: two copies of the turn-start rule remain, mana.summoning_sick and CombatManager._can_attack (combat.py:517-528), beside the flag step 3 keeps true.
- (MTG-8) No owner named (pre-existing; parse_spend_restriction is in mana.py): it reads Cavern of Souls' 'creature spell of the chosen type, and that spell can't be countered' as subtypes 'Type or Can'T or Be or Countered', so Cavern's hand-tapped any-colour mana pays for nothing. It returns None for Eclipsed Realms' clause.
- (MTG-8) Served text mana abilities the reader does not read exactly: Flamebraider and Interdimensional Web Watch ('two mana in any combination of colors', restricted) and Pit of Offerings ('one mana of any of the exiled cards' colors'). They are offered by hand with the old reading and never auto-paid.
- (DEP-3) No owner: a human seat has no discard choice at Surface. It now loses its newest cards with no prompt (before, the prompt swallowed the next click). This is a missing feature.
- (DEP-3) SRV-2: oxygen?: number in frontend/src/types/game.ts:185. No owner this wave: EventType.DEPTHS_OXYGEN_TICK and ObjectState.oxygen in src/engine/types.py, now unused.
- (FIN-3) No owner named in the PLAN: finance_turn.py keeps broad except-pass around a card's resolve, dynamic_cost, the cost query, cast_prerequisite, action_log_handler and the Dark Pool setup_interceptors call, so a card that raises resolves as if it did nothing.
- (YGO-2) No owner named: tests/test_yugioh.py:840-842 (test_face_down_monster_cannot_attack) checks turn_mgr._combat_manager, which no code sets (the real attribute is combat_manager), so its can_attack assertion never runs. It is outside this brief's scope.

### YGO track

- (SRV-2) prompts/ultra_ai/yugioh.md:49 names the dead chain_links field (YGO track); remove it, then delete the field.

### Gone at the merged head

- (SRV-2) frontend SCPBoard.tsx:6 and useSCPGame.ts:5,26 still name the deleted _serialize_scp_state (SCP-2, this wave). *Gone at the merged head:* `git grep -n _serialize_scp_state -- frontend/src src tests` finds nothing (SCP-2).
- (SRV-2) Minecraft recording at the head stops at the new mulligan prompt until T2 adds the recorder's MC_MULLIGAN_DECISION answer (T2, this wave). *Gone at the merged head:* T2 added the recorder's Minecraft mulligan answer (`test_recorder_keeps_a_pending_minecraft_mulligan` passes); see the [minecraft] row of the suite table.
- (CATS-3) SRV-2: match.py:796-806 still spawns the external agent for a human-vs-bot Cats match at Ultra, and :807-821 spawns two for a /match/create bot-vs-bot Cats game at Ultra. The seat is still labelled 'Claude Ultra' (:319-320). The launcher now exits 1 ('Ultra AI brief not found'); the match itself plays Hard. *Gone at the merged head:* SRV-2's `create_match` sets `agent_seats = ultra and request.game_mode != "cats"` (match.py:291).
- (CATS-3) CLK-2: comments at src/engine/clankers_turn.py:38, :137, :1390 and src/engine/clankers_combat.py:241 name the deleted Cats copies. docs/sets/clan_balance_plan.md:858 cites the deleted prompts/ultra_ai/cats.md. *Gone at the merged head:* `git grep -n -i cats -- src/engine/clankers_turn.py src/engine/clankers_combat.py` finds nothing (CLK-2), and `git grep -n ultra_ai/cats -- docs/sets` finds nothing.
- (SCP-2) An SCP Ultra request still spawns the launcher, which now exits 1 at once with 'Ultra AI brief not found'. Owner: SRV-2, which refuses the request. *Gone at the merged head:* SRV-2's `create_match` answers 400 "SCP has no Ultra opponent" (match.py:284-288).
- (MTG-4) Census classification: no served card unclassifiable; limit stated in its docstring: printed keyword lines count as carried out though nothing reads them at this base (ENG-ZONE). *Gone at the merged head:* ENG-ZONE now reads printed keyword lines, so the census docstring's stated limit no longer holds; the census itself passes at the merged head.
- (PUZ-hs) ENG-ZONE/HS-4: at the base, Mage spells cost 2 less when Sorcerer's Apprentice x2 sit in the library (their aura joins player.cost_modifiers at creation), so the list offers Fireball at 2 mana. The pushed ENG-ZONE branch removes this on a scratch merge. *Gone at the merged head:* ENG-ZONE's live-zone rule stops library auras; HS-4 still owns the cards that write `player.cost_modifiers` (ENG-ZONE's own break, under HS-4).
- (PUZ-hs) HS-3/HS-7: Cruel Taskmaster's battlecry uses global random.choice over every minion (src/cards/hearthstone/warrior.py:363-375). *Gone at the merged head:* Cruel Taskmaster now picks with `_get_rng(state).choice` (warrior.py:370, HS-3).
- (DEP-3) DEP-2: frontend/src/data/rulesSheets/depths.md:7 still says 'oxygen ticks down on submerged Vessels'. *Gone at the merged head:* `grep -n -i oxygen frontend/src/data/rulesSheets/depths.md` finds nothing.
- (FIN-3) FIN-2: the HF Dark Pool Orders (Dark Pool Flash Order, Spoofed Bid, Regulatory Halt) set dark_pool, not _dark_pool, and have no resolve, so they go onto the stack and do nothing (known). *Gone at the merged head:* The HF Dark Pool Orders now use `dark_pool_setup` and `dark_pool=True` (high_frequency.py:838-845, FIN-2); FIN-2's `test_dark_pool_order_stages_then_fires_once` passes for all three.
- (CLK-2) T2: tests/test_clankers_server.py is new; the clankers marker table must include it if it lists files by name rather than by the test_clankers_* pattern. *Gone at the merged head:* conftest's `_game("clankers")` adds `test_clankers*`, so tests/test_clankers_server.py is a Clankers test.

### Addressed to this integration

- (ENG-ZONE) On the merged head, MTG-16's deathtouch and lifelink read keywords that commit B makes visible, so MTG tests may flip there only. (MTG-16) Deathtouch and lifelink in rules text only do nothing until `has_ability` reads text keywords; check both at integration. *Checked:* exactly one MTG test flips, the Eirdu merge fault above, and Enduring Innocence has the same double gain. Text-only lifelink now works on the served Deep-Cavern Bat and Qarsi Revenant.
- (SCP-3) SCP games with `state.rng_seed` set now draw from `state._rng`, so a result CORE-2 recorded at its head can differ after the merge. *Checked:* CORE-2's 21 ids in `tests/ai/core/test_bench.py` pass at the merged head.
- (CATS-3) Re-record `[cats]`, where the only expected difference is the 158 `is_activatable` paths. (FIN-2) Re-record Finance. (CLK-2) Re-record `[clankers]`, with the expected differences in its report's Recordings section. *Not done here.* See "What PLAN §4.2 gives the integration".
- (FE-3) No client view test clicks GameViewLayout's ← Lab or wordmark, so the integration has no view test to update for the header question. *Checked:* vitest passes at the merged head.
- (PUZ-fin) Position `finance-no-block-onto-a-hurt-wall` is marked after ENG-ZONE. Three positions marked `after: [FIN-3]` already pass at the base and will not turn from xfail to xpass. *Checked:* all 167 PUZ-fin ids pass at the merged head, as at PUZ-fin's own head.

## Not done by the units, for the intake

- SRV-2: `chain_links` is still in `GameStateResponse` and `game.ts`, because `prompts/ultra_ai/yugioh.md:49` names it. Delete the prompt line first, then the field.
- FE-3: `GameModeMeta.blurb` and its ten values stay, because the `/new-game` template (`.claude/commands/new-game.md:222`) writes the field.
- CORE-2: the planted idle pilot is flagged on an Insurgency deck, not on `SCP_dr_light`, because legacy hard's Foundation loses most games anyway (41 of 240).
- MTG-8: no report file (see "What merged"). Proof 2's hand-stamped probe still prints `offered: []`, because the flag clears in `TurnManager.run_turn`. The same scenario started through `run_turn` offers the ability.
- No unit committed a recording or a re-recorded fixture. That was by design (PLAN §4.2).

## How this was checked

- Merges: `git merge --no-ff hd-w2/<unit>` in the order above, in a sparse worktree (`src tests frontend/src frontend/public/sounds scripts docs data prompts codex-pokemon-strategy .claude`).
- Suite: `run_suite.py` and `suite_diff.py` from the run's scratch folder, with the base's `base.xml` and `base_direct.txt`.
- Merge faults: a scratch script reads the merged `after.xml` and each unit's own `after.xml` (29 units; FE-1 and FE-3 changed no Python and ran none). It lists (1) ids failing at the merged head and failing at no unit head, and (2) ids whose merged outcome differs from the outcome at the head of the unit that changed their file. (1) gives only the Eirdu test. (2) gives only the recording tests and the Depths event log, whose file T2 changed and whose changes other units explain.
- Breaks: the units' returns, each break filed under the owner its text names. Items that name a wave-2 unit were checked against the merged head with `git grep`, `ruff` or a probe, as each line says.

## Closing

Written 2026-12-13 by the wave's closer at `fdbd90c1a`, then amended after the verifier at `0ec8c8895` ("After the verifier"); this section is the only later change. **Verdict: green.** Every test that fails here fails at the base, and every changed outcome is one a unit's report or this closing explains. All 32 wave-2 units are merged: PKM-2 joined on the coordinator's ruling. The Eirdu merge fault is fixed at its cause, with a regression test for its class that found a third card. The expectations the units named are applied, MTG-8 has a report, and all ten recordings and the Depths event log are re-recorded, each difference traced to a named unit. After the verifier, a person's Finance blocks reach the engine, Brion Stoutarm's and Gristle Glutton's tests hold their printed effect as strict xfails, and a flaky Clankers test is fixed. Suite: `249 failed, 14457 passed, 205 skipped, 163 xfailed` (base `253 failed, 12707 passed`); the client type-checks, its 525 tests pass and it builds.

### What was fixed

| Fault | Fix | What proved it |
|---|---|---|
| Eirdu, Carrier of Dawn (FBM) and Enduring Innocence (Duskmourn) gained 4 life for 2 damage | Their hand-rolled lifelink triggers are deleted; the engine's keyword lifelink, read from the text, does the work (`12036da60`). Eirdu's setup held only that trigger, so Eirdu has no setup now, like the Lorwyn Eclipsed Eirdu. | `test_eirdu_gains_life_on_damage` passes again. A probe over all 11,494 card definitions in `src/cards` (every one whose object has lifelink or deathtouch: 125 and 147) found a third card of the class. |
| Reverse Technique Master (Jujutsu Kaisen) gained 4 life for 2 combat damage | Its "Reverse Cursed Technique" trigger, which is lifelink in combat only, is deleted with its one-caller helper (`12036da60`). Its text is `Lifelink`. | This was not a merge fault: the card carries `keywords=['Lifelink']`, so it already gained twice at MTG-16's own head (probe: 20 to 24 in combat there, 20 to 22 at the base). MTG-16's report counted 21 such cards as "now gain life" without checking for a second gain. No served deck holds it. |
| The class | New `tests/test_mtg_keywords_apply_once.py`: every card definition whose object has lifelink deals 2 damage, combat and not, to a player and to a creature, and must make exactly one life gain; every one with deathtouch deals 1 to a 5/5 and must remove it exactly once. | Before the fix the lifelink test failed with 10 rows, for exactly these three cards. After it, both pass. No deathtouch card doubles: Basilisk, Gamora and Moonfish print a destroy or exile trigger beside deathtouch, and each removes its victim once. Rhox Faithmender gains 4 from one event (its own doubling), and Elegy Acolyte nets 1 (lifelink, then its "lose 1 life"); both are their printed text. |

### Test expectations the units named, applied

Each one was checked against the card's rule text and the unit's report. Where the unit's change is what the test now asserts, the test was shown to fail with only that change reversed (`git diff 8ced7db79..HEAD -- <files> | git apply -R`, run, `git checkout`).

| Tests | New expectation | Unit | Reversed, it fails with |
|---|---|---|---|
| `test_card_blood_crypt`, `_hallowed_fountain`, `_overgrown_tomb`, `_steam_vents`, `_temple_garden` | The land is tapped for each mana action it is offered, one at a time; each adds one mana, and together they add both colours: "{T}: Add {B} or {R}." adds one of the two (`a424378e6`) | MTG-8 step 2 | `mana.py`, `priority.py`, `turn.py`: `Blood Crypt mana:0: expected one mana, got ['B', 'R']`, 5 failed |
| `test_card_scarblade_elite`, `_scarblade_scout` | The ability is not offered, and activating it pays nothing and does nothing: "Exile an Assassin/Elf card from your graveyard" needs a choice the engine cannot ask for, and the test's graveyard holds no such card, so the printed cost cannot be paid either (`a424378e6`) | MTG-16 step 7 | `activated.py`: `expected no activated ability offered, got ['activated:0']` |
| `test_card_gristle_glutton`, `_brion_stoutarm` | The printed effect, as `xfail(strict=True, raises=AssertionError)` naming MTG-5: the Glutton takes its own Blight counter, discards and draws; Brion sacrifices the 5/5 and deals 5. Each test's board can pay the printed cost, but the engine refuses the ability, because the cost needs a choice it cannot ask for (`44be08938`, after the verifier) | MTG-16 step 7; MTG-5 | At this head each fails at `expected its ability offered, got []`. With `activated.py` reversed each fails because the cost is paid in part: `Blight 1 should put a -1/-1 counter on the Glutton, got ['TAP', 'ACTIVATE']`, `should sacrifice the 5/5, got ['TAP', 'CRIME_COMMITTED', 'ACTIVATE', 'TARGET_CHOSEN']` |
| `test_card_reaping_willow` | The Willow gets two -1/-1 counters, activates, reanimates (creature, mana value 3 or less) and has none left (`a424378e6`) | MTG-16 step 7 | `activated.py`: the counters stay at 2 |
| `test_cursed_object_collection_menace_on_attach` | The grant is tested on Guardian Shikigami, which prints no menace; Jujutsu Trainee prints it (`ac3b14077`) | ENG-ZONE commit B | (the precondition now holds at the base and the head) |

Refusing a cost the engine cannot pay, rather than paying it in part, is MTG-16's rule, and its own `test_ability_with_a_cost_part_the_engine_cannot_read_is_not_offered` holds it (a `{T}, Sacrifice another creature` ability with one other creature on the board). Brion and the Glutton are not done cards: when MTG-5 adds cost choices (wave 3, `activated.py`), their tests pass, and a strict xfail that passes fails the run. The file's direct runner (`python tests/test_fae_but_mid_interceptors.py`) counts a strict xfail too: `383 passed, 0 failed, 2 xfailed`, exit 0.

### PKM-2, merged on the coordinator's ruling

The coordinator ruled that `deploy.sh:142` (`--exclude='codex-pokemon-strategy/scratch/'`) is a deploy exclude, not a reference PKM-2 had to remove, so its brief's proof 3b was wrong and the unit stands.

- Its 27 paths share none with the merged head (`comm -12` of the two `git diff --name-only 8ced7db79` lists is empty). `git merge --no-ff hd-w2/PKM-2` (`0e591a1c0`, merge `fb98cb896`): no conflict, and every PKM-2 path equals the branch afterwards.
- Its own proofs at the merged head: the Pokémon set `167 passed, 7 xfailed` twice; the eleven other files `174 passed, 7 xfailed`; PUZ-pkm's `tests/ai/pokemon/` `107 passed, 1 xfailed` (PUZ-pkm was cut without PKM-2); proof 1 with step 4's four engine files reversed `4 failed`, restored `4 passed`; 3a no output; 3b only `deploy.sh:142`; 3c empty; 4 no output; 5 `All checks passed!`; 6 both exit 0.
- `docs/draft-door/wave-2/PKM-2.md` proof 3b now says the grep may print that one line, and why (`e59e02748`).

### MTG-8's report

`docs/draft-door/wave-2/reports/MTG-8.md` is written from its six commits and its return, marked as written by the closer (`4097825f9`).

### The recordings

Method, for each mode: record to scratch at the head (twice; byte-identical), diff the whole recording against the fixture with every differing path grouped, then put back only the source changes of the units whose reports name the mode, in a scratch copy of the head, and record again. For all ten modes and the Depths event log, that counterfactual records the old fixture exactly (0 differing paths). So no difference comes from a unit no report names: not ENG-ZONE or MTG-16 in `[mtg]`, not this closing's lifelink fix, not T2's renumbering. Then each named unit was put back alone, to check that its share is the one its report describes. Only then was each mode re-recorded with `--write` (`43eebd5c4`, `fdbd90c1a`); each written fixture equals the checked scratch recording.

| Mode | Snapshots | Each unit's share, by putting it back alone |
|---|---|---|
| mtg | 160 → 160 | SRV-2: `match_config` only. MTG-4: the no-deck match is dealt a served deck (every card differs from snapshot 0). MTG-8, step by step: step 1 (pools empty) changes the play from snapshot 42; step 2 offers Restless Reef as `mana:0:U` and `mana:0:B` (8 snapshots); step 3 clears `summoning_sickness` (428 paths from snapshot 36); steps 4, 5 and the follow-up change nothing. |
| hearthstone | 50 → 50 | SRV-2: `match_config`, and the template log lines (`game_log` was empty). HS-3: Soulfire's discard draws from the state RNG, so the game differs from snapshot 2. |
| pokemon | 96 → 64 | SRV-2: `icon`, `card_ids`, `amount` on every log line, `match_config`. PKM-2: the deal comes from `state.rng_seed`, so the game differs from snapshot 0. |
| yugioh | 42 → 42 | SRV-2 only: the log fields and `match_config`. |
| minecraft | 134 → 136 | SRV-2: the log fields, `match_config`, Alex's Scout's haste in `mc_keywords`, and the mulligan decision point, which T2's recorder answers. With those fields set aside and the new point skipped, every snapshot equals the fixture's except `point`, which counts one more. With T2's recorder answer put back alone, the recording stops at the prompt (`_settle` times out), as both reports say. |
| finance | 150 → 150 | SRV-2: log fields, battlefield `image_url`, ids renumbered, `match_config`, and 10 snapshots that recorded `raised` are whole states. ENG-ZONE: library statics no longer pump Traders (power and toughness, from snapshot 6). FIN-2: HF cards carry no factory subtype. |
| depths | 118 → 164 | SRV-2: log fields, battlefield `power`, `match_config`. DEP-3: End no longer answers the next two prompts, and a refused move writes no log line. |
| cats | 32 → 32 | SRV-2: Cats' own log line and `match_config`. CATS-3: 158 pile cards lose `is_activatable`. |
| clankers | 166 → 50 | SRV-2: log fields and `match_config`. CLK-2: false "Action accepted" plays refused, turns numbered from 1, the workshop fields. |
| scp | 32 → 32 | SRV-2: log fields and `match_config`. SCP-2: `threshold` on the viewer's own cell anomalies (12 paths). |
| Depths event log | 515 events, 23 turns → 665 events, 29 turns, same winner | DEP-2: the two-pass attacker declaration (Sea Wolf Scout sees the Pack Runner declared after it). DEP-3: oxygen is gone. |

The recorder's `_cats_pile_edges` (CATS-3's note): its matching and raising knock-over handlers, and the two untap patches that went with them, existed only for `is_activatable`. With them deleted, the Cats recording is byte-identical, so they are gone (`71fb04b91`).

### After the verifier

The verifier ran the suite at `1015f9475` and matched the numbers above, played Finance and Depths over HTTP, and confirmed each fix and changed expectation by reversing its source. It returned two findings. A rerun of the suite then found a third.

| Finding | Worst | What became of it | Proof |
|---|---|---|---|
| A person's Finance block never reached the engine. `PlayerActionRequest.blockers` is `list[dict]`, and the board sends `[{attacker_id, blocker_id}]`, but `FinanceModeAdapter` read the field only when it was a dict, so every block became "no blocks". At the base too (`8ced7db79:src/server/modes/finance.py:184`). | 2 | Fixed at its cause (`6bf62b2cb`): the adapter builds `{attacker_id: blocker_id}` from the list and refuses an entry that lacks either id; the log line names the blockers. The Finance Ultra prompt gave attacker and blocker shapes that the request model rejects (a list of ids, a dict); it now gives the list shapes. This was the "list-of-dict blockers" part of FIN-4's row. | New `tests/test_finance_human_block.py` plays a match made by the match route: the bot is scripted to attack with a 3/5, and the person blocks with a 1/5 in the board's shape. With only the adapter change reversed it fails (`assert 27 == 30`: the attacker hit the Capital Reserve); restored, it passes, and the blocker carries 3 damage. `tests/server/` and `tests/test_finance_*.py`: `448 passed, 3 xfailed`. |
| `test_card_brion_stoutarm` and `test_card_gristle_glutton` asserted a refusal that the card text contradicts: each test's board can pay the printed cost. | 1 | Each test now checks the printed effect as a strict xfail naming MTG-5 (`44be08938`); see the expectations table. The Scarblade refusals match their text and stay. | Before and after, as the table gives. |
| `tests/test_clankers_server.py::test_the_board_gets_maximum_integrity_floor_costs_and_structure_kind` (CLK-2's) failed in the first rerun of the suite, and once in three runs alone. | — | A flaky test, fixed in the test (`0ec8c8895`). The match's deal differs from match to match, because `setup_clankers_player` keys its shuffle on `rng_seed + hash(player_id)` and a seat's id is a fresh uuid. In about 1 match in 20 the test drew a 2-slot weapon (Modular Railgun, Apex Coilgun) for a 1-slot chassis (Iron Spire, Carbon-Steel Drudge); that play lands the weapon solo, as designed, so `attached_to` was `None`. `draw()` takes a filter, and the attached weapon is now one the chassis has room for. | A probe of the test's set-up over 40 matches gave 2 solo landings and 10 different first chassis. The fixed test passed 105 runs alone. |

### Final numbers

- **Python suite**, `run_suite.py` at `0ec8c8895`: `249 failed, 14457 passed, 205 skipped, 163 xfailed, 51 warnings in 249.46s`. Base `8ced7db79`: `253 failed, 12707 passed, 205 skipped, 149 xfailed`. The merged head before this closing: `272 failed, 14434 passed`. The closer's run at `fdbd90c1a`: `249 failed, 14458 passed, 161 xfailed`.
- **suite_diff**, `suite_diff.py base.xml after.xml --deleted tests/test_cats_knock_over_server.py tests/test_clan.py tests/test_yugioh_chain.py tests/test_pokemon_spice_loop.py --direct base_direct.txt after_direct.txt`: `13314 base ids, 15074 after, 1819 differences`. **No id that passed at the base fails.** The 249 failures are the base's 253 less four that pass or are gone.
  - 5 CHANGED. Three are failure → passed: `test_blb_interceptors::test_moonstone_harbinger` and `::test_wax_wane_witness` (MTG-4 step 2's import), and `test_ygo_ignition::test_bk_modified_mirror_fires_ignitions` (flaky at the base, as the table above says). Two are passed → skipped: `test_fae_but_mid_interceptors::test_card_brion_stoutarm` and `::test_card_gristle_glutton`, the strict xfails of `44be08938` (junit writes an xfail as skipped).
  - 11 MISSING, each a deletion its unit reports: YGO-2 4 (two rewritten on the played path, two for the deleted `add_from_gy_to_hand`), CATS-3 3, PKM-2 2 (the deck-quality report script's tests), MTG-4 1 (Mockingbird), FIN-2 1 (replaced). The four deleted files are set aside by `--deleted`; PKM-2's `tests/test_pokemon_spice_loop.py` held 3 ids.
  - 1,803 NEW: 1,791 passed and 12 skipped, which are the xfails their units declared. They are the integration's 1,796, PKM-2's 4 in `tests/test_pokemon_rng.py`, this closing's 2 in `tests/test_mtg_keywords_apply_once.py` and 1 in `tests/test_finance_human_block.py`.
  - Against the merged head before this closing, exactly 23 ids turn from failed: 21 to passed (the 11 recordings, Eirdu, 8 FBM tests, the JJK menace test) and 2 to xfailed (Brion, the Glutton). Nothing else changes besides PKM-2's ids and the 3 new ones.
  - The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` prints nothing), including `tests/test_beyond_ravnica_full.py` and `tests/test_card_fire_debug.py`, which PKM-2 changed.
- **Client**, from `frontend/` at `44be08938` (no client file changed after it; vitest with a scratch `cacheDir` and `--maxWorkers=4 --minWorkers=1`; `hd-bots/frontend/node_modules/.vite` kept its mtimes): `npx tsc --noEmit` exit 0, no output; `npx vitest run` `61 passed (61)` files, `525 passed (525)` tests; `npm run build` exit 0.
- `python3 -c "import src.server.main"`: exit 0.

### Still open for wave 3

The intake above ("Breaks for others") stands as filed, except what this closing settled: the custom-set owner's Eirdu and Enduring Innocence line, and every item "Addressed to this integration" (the re-recordings and the flipped expectations). Worst first, what remains from this closing's own work:

- **Refused abilities are not done cards.** The 17 abilities MTG-16 lists (12 real-set, 5 FBM) are refused because their costs need a choice. Four have tests: Brion Stoutarm's and Gristle Glutton's are strict xfails on the printed effect, and Scarblade Elite's and Scarblade Scout's assert the refusal. All four flip when MTG-5 adds cost choices (wave 3, `activated.py`).
- **Reaping Willow is never offered in a game.** Its test gives it the two -1/-1 counters it "enters with"; nothing in play does (MTG-16's break, custom-set owner).
- **MTG-8's hand-stamped summoning-sickness probe** still prints `offered: []`: `activated.can_pay_activation` reads the flag, not the turn-start rule. MTG-5 owns `activated.py` in wave 3.
- **PKM-2's leftovers.** `deploy.sh:142` and `.dockerignore:77` go together, once no checkout holds `codex-pokemon-strategy/scratch/`; `.gitignore:39-48` likewise (keep `:47` until then). `CLAUDE.md:37` still lists `codex-pokemon-strategy` (the coordinating session). `scripts/beyond/wet_test/{multi_seed,round_robin}.py` seed only the global `random`, which no longer fixes a Pokémon deal (BRV, ask 6). `tests/test_pokemon_deck_quality.py:71` imports `FIRE_ENERGY` unused (PKM-10). `README.md:50` and `variant_tournament.py`, also named by PKM-2, are already fixed at this head (T2, HS-3).
- **A seeded Clankers match is not reproducible.** `setup_clankers_player` keys its shuffle on a seat's uuid, so the same `rng_seed` deals differently each match (CLK-3, the core's RNG). A weapon played onto a chassis without room lands solo and the server answers "Action accepted", with no word to the player (CLK-3, CLK-8).
- **Suite time.** SCP-3's property test is the slowest in the suite (T3 and SCP's next unit).
- No browser check of any game, as in wave 1.

How this was checked: no stash, reset, clean or rebase ran. The counterfactual recordings ran in scratch copies of the head (`git archive`, then `git apply -R` of each unit's `src` diff), so source was reversed in the worktree only for test runs (MTG-8's three files, MTG-16's `activated.py` twice, PKM-2's four engine files, the Finance adapter), each restored with `git checkout`. The scripts (`recdiff.py`, `cf.sh`, `rec_all.sh`, `mc_shift.py`, `probes/keyword_double.py`), the recordings and the suite logs (`after.xml`, `after_direct.txt`, `suite_diff.txt`) are in the scratch folder `hd/w2/_close/`, outside the repository; the runs after the verifier are in `hd/w2/_close/mend/` and `mend2/`.
