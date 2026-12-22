# YGO-3 report: each bot seat plays its own deck, one card per name, legal decks, one turn line, and a Concede that ends the match

Branch `hd-w3/YGO-3`, base `7851c1f6f986837a3fc74d52d7ca87354c597205`. The suite ran at `562ff776a32ae0ce2c0f82956a7642e8a0379edc`, the last code commit. This report is the only later commit.

## What changed

- **Each bot plays its own deck.** In Watch bot vs bot (`start_bot_game`) and in a bot-against-bot match (`create_match`), each bot seat now has its own `YugiohAIAdapter`. It uses that seat's deck strategy and that seat's difficulty. The turn manager's handler is `SeatAdapters` (`src/server/modes/ygo.py`). It sends each call to the adapter of the seat the call names. The routes write each seat's strategy into its profile, under `ygo_strategy`. In a human-against-bot match, the bot seat gets the AI deck's strategy and the request's difficulty, as before.
- **One turn line per turn.** The log writes "Turn N - Human's turn." once per turn and seat. The recorded game has 14 fewer of these lines.
- **Concede ends the match at once, in every mode.** `POST /api/match/{id}/concede` now calls `finish_match()`, makes the other seat the winner and sends every seat the final state. The game loop ends within 1 s in all ten modes. At the base, the loop kept waiting in seven of them.
- **One card per name, one deck table.** Each of the 12 names that had two definitions now has one. Swords of Revealing Light flips face-down monsters in every deck that runs it. The eight decks come from `src/cards/yugioh/decks.py` (`YGO_DECKS`). The match route, the bot-game route, `/ygo-decks` and the puzzle loader all read that table. The `/ygo-decks` answer is equal to the base answer.
- **Legal decks.** Every offered deck passes `DeckRules`, and every Extra Deck is empty. `src/engine/yugioh_summon.py` (562 lines) is deleted, with its 15 tests and `test_fusion_blue_eyes_ultimate`.
- **The deckbuilder sees the real cards.** The Yu-Gi-Oh! pool is exactly the 106 cards of the eight decks. Each card now has its level, ATK, DEF and attribute (Dark Magician: DARK, 7, 2500, 2100). The deck stats fill their attribute chart. The Yu-Gi-Oh! cost curve now groups cards by level, because `_ygo_level` reads `level`.
- **Less false text.** The Ultra prompt no longer names `chain_links`. `ARCHITECTURE.md` no longer describes the summon manager.

## Commits

1. `541089046` step 1: fix(yugioh): give each bot seat its own adapter, deck strategy and difficulty
2. `4be07a3ea` step 2: fix(yugioh): write the human's turn line once per turn and seat
3. `cd43a325c` step 3: refactor(yugioh): read the eight decks from one table, src/cards/yugioh/decks.py
4. `ec0cc03d6` step 4: fix(yugioh): define each card once; the pool is the eight decks' cards
5. `a4faf7467` step 5: fix(yugioh): make every offered deck legal, empty the Extra Decks, delete the summon manager
6. `88208b8ac` step 6: fix(deckbuilder): read the Yu-Gi-Oh! numbers CardDefinition really has
7. `8f76d6c90` step 7: docs(yugioh): stop telling the Ultra agent about chain_links
8. `562ff776a` step 8: fix(server): end the match at once on Concede, in every mode
9. this report

## Files changed (base to code head)

| File | + | − |
|---|---|---|
| `src/engine/yugioh_summon.py` (deleted) | 0 | 562 |
| `src/cards/yugioh/ygo_classic.py` | 66 | 130 |
| `src/cards/yugioh/ygo_optimized.py` | 14 | 129 |
| `src/cards/yugioh/ygo_starter.py` | 35 | 34 |
| `src/cards/yugioh/__init__.py` | 5 | 22 |
| `src/cards/yugioh/decks.py` (new) | 54 | 0 |
| `src/server/routes/match.py` | 29 | 78 |
| `src/server/routes/bot_game.py` | 13 | 58 |
| `src/server/modes/ygo.py` | 36 | 21 |
| `src/server/services/game_registry.py` | 8 | 8 |
| `ARCHITECTURE.md` (line 93 and one blank line) | 0 | 2 |
| `prompts/ultra_ai/yugioh.md` (line 49) | 0 | 1 |
| `tests/test_yugioh_summons.py` (deleted) | 0 | 475 |
| `tests/test_yugioh_cards.py` | 3 | 34 |
| `tests/ai/yugioh/puzzle_setup.py` | 4 | 18 |
| `tests/test_yugioh_seats.py` (new) | 158 | 0 |
| `tests/test_yugioh_decks.py` (new) | 88 | 0 |
| `tests/server/test_concede.py` (new) | 79 | 0 |

Total: 18 files, +592 −1572. Under `src/`, 1042 lines were removed and 260 added, which is 782 fewer source lines.

## The 12 names

Each name is defined once, in the lowest module that lists it. The order is `ygo_starter`, then `ygo_classic`, then `ygo_optimized`. Imports go only one way, so no two modules import each other.

| Name | Defined in (object) | Body kept | Text kept |
|---|---|---|---|
| Dark Hole | `ygo_starter.DARK_HOLE` | the same in both | "Destroy all monsters on the field." |
| Mystical Space Typhoon | `ygo_starter.MYSTICAL_SPACE_TYPHOON` | the same in both | "Destroy 1 Spell/Trap on the field." |
| Monster Reborn | `ygo_starter.MONSTER_REBORN` | the same in both | Classic's "Special Summon 1 monster from either player's GY." |
| Mirror Force | `ygo_starter.MIRROR_FORCE` | the same in both | Starter's "When an opponent's monster attacks: Destroy all ATK-position monsters your opponent controls." |
| Swords of Revealing Light | `ygo_starter.SWORDS_OF_REVEALING_LIGHT` | Classic's `_swords_resolve`, moved to Starter | Classic's "Opponent cannot attack for 3 turns. Flip all face-down opponent monsters face-up." |
| Summoned Skull | `ygo_starter.SUMMONED_SKULL` | Normal monster | Classic's "A fiend summoned from the depths." |
| Giant Soldier of Stone | `ygo_starter.GIANT_SOLDIER` | Normal monster | Starter's "A huge soldier made of stone." |
| Luster Dragon | `ygo_starter.LUSTER_DRAGON` | Normal monster | Optimized's "A very beautiful dragon covered with sapphire." |
| Spear Dragon | `ygo_starter.SPEAR_DRAGON` | no effect wired | Optimized's "Piercing battle damage. After it attacks, change to Defense Position." |
| Mountain | `ygo_starter.MOUNTAIN_FIELD` | no effect wired | Optimized's "All Dragon, Winged Beast, and Thunder monsters gain 200 ATK/DEF." |
| Enemy Controller | `ygo_classic.ENEMY_CONTROLLER` | no effect wired | Optimized's "Change 1 monster's battle position, OR tribute 1 monster to take control of 1 opponent's monster." |
| Marshmallon | `ygo_classic.MARSHMALLON` | Optimized's `_marshmallon_flip` and `setup_interceptors=_battle_indestructible_setup`, both moved to Classic | Optimized's "Cannot be destroyed by battle. When flipped face-up by attack: Inflict 1000 damage to opponent." |

Deleted definitions:

- From Classic: Dark Hole, Mystical Space Typhoon, Monster Reborn, Mirror Force, Swords of Revealing Light, `GIANT_SOLDIER_OF_STONE`, `SUMMONED_SKULL_CLASSIC` and `_marshmallon_classic_flip`, with the resolve helpers that only they used.
- From Optimized: Luster Dragon, Spear Dragon, Mountain, Enemy Controller, Marshmallon, `_marshmallon_flip` and `_battle_indestructible_setup`.
- Dragon's Mirror and its registry entry (step 4.3).

Names bound by import:

- `ygo_classic` imports these from `ygo_starter`: `DARK_HOLE`, `GIANT_SOLDIER`, `MIRROR_FORCE`, `MONSTER_REBORN`, `MYSTICAL_SPACE_TYPHOON`, `SUMMONED_SKULL` and `SWORDS_OF_REVEALING_LIGHT`. Yugi's list and `YGO_CLASSIC_CARDS` use the kept names. `GIANT_SOLDIER_OF_STONE` and `SUMMONED_SKULL_CLASSIC` are dropped, because nothing outside the module read them.
- `ygo_optimized` imports these from `ygo_classic`: `BLUE_EYES_WHITE_DRAGON`, `BOOK_OF_MOON`, `ENEMY_CONTROLLER`, `MAGIC_CYLINDER`, `MARSHMALLON`, `RING_OF_DESTRUCTION` and `_battle_indestructible_setup`, which Spirit Reaper uses.
- `ygo_optimized` imports these from `ygo_starter`: `BREAKER_THE_MAGICAL_WARRIOR`, `CALL_OF_THE_HAUNTED`, `DARK_HOLE`, `LUSTER_DRAGON`, `MAGICIAN_OF_FAITH`, `MAN_EATER_BUG`, `MIRROR_FORCE`, `MONSTER_REBORN`, `MYSTICAL_SPACE_TYPHOON`, `SAKURETSU_ARMOR`, `SOLEMN_JUDGMENT`, `SPEAR_DRAGON`, `SWORDS_OF_REVEALING_LIGHT`, and `MOUNTAIN_FIELD as MOUNTAIN`.
- These imports used to be a block of `as _X` aliases in the middle of `ygo_optimized`, plus a separate mid-module import of `BLUE_EYES_WHITE_DRAGON`. They are now one import block at the top of the module.

Every name that other code imports from the three modules still resolves. The step-4.1 grep, run again at head, shows this. The three module registries stay for `src/depth/report.py` and hold the kept objects. `YGO_OPTIMIZED_CARDS` is now a dict comprehension. The old loop left its loop variable `card` at module level, bound to the Mountain definition. `src/cards/yugioh/__init__.py` now holds only `YGO_DECKS` and `ALL_YGO_CARDS`. No code imported its other names through the package, so those re-exports are removed. This takes the file's ruff F errors from 12 to 0.

## Yugi and Kaiba as written (step 5)

- Yugi (40): Dark Magician 2, Dark Magician Girl 2, Kuriboh 3, Summoned Skull 2, Celtic Guardian 3, Feral Imp 3, Giant Soldier of Stone 3, Buster Blader 1, Marshmallon 3, Gamma The Magnet Warrior 3, Beta The Magnet Warrior 3, Swords of Revealing Light 1, Dark Hole 1, Monster Reborn 1, Mystical Space Typhoon 3, Book of Moon 2, Mirror Force 2, Magic Cylinder 2.
- Kaiba (40): Blue-Eyes White Dragon 3, Lord of D. 2, La Jinn the Mystical Genie 3, Saggi the Dark Clown 3, Judge Man 2, Kaiser Sea Horse 3, Blade Knight 3, X-Head Cannon 3, Y-Dragon Head 3, Z-Metal Tank 3, Polymerization 2, Flute of Summoning Dragon 1, Enemy Controller 2, Cost Down 1, Negate Attack 2, Ring of Destruction 2, Crush Card Virus 1, Interdimensional Matter Transporter 1.

These lists use the brief's default fill, unchanged. Each list gives one count per card, in the order the cards first appear.

Three cards do nothing and stay in the offered decks: Polymerization (Kaiba, 2 copies), Black Illusion Ritual and Relinquished (Spellcaster, 1 copy each). YGO-9 implements or cuts them. `_ritual_resolve`'s docstring now says that nothing performs a Ritual Summon.

## Proofs

Scratch outputs are in this run's scratch folder, `hd/w3/YGO-3/`.

**Step 0, at the base before any edit** (all reproduced):

- 0.1: the Yu-Gi-Oh! test set printed `360 passed, 1 xfailed in 5.33s`. The other-users set printed `118 passed in 34.91s`.
- 0.2: the bot game from `start_bot_game(goat_control medium, dragon_beatdown hard)` had one adapter with `difficulty=medium strategy=Goat Control`.
- 0.3: the probe found 12 names with two definition objects each. They are exactly the brief's 12. Optimized's Mountain showed up under the leaked module name `ygo_optimized.card`.
- 0.4: `validate` failed for `yugi` (Celtic Guardian 5, Feral Imp 4) and `kaiba` (La Jinn 4, Blade Knight 4). It passed for the other six decks.
- 0.5: Dark Magician's `extras` were all `None`. The pool held 65 cards, and 45 deck cards were missing from it.
- 0.6: the committed recording's final state has 3, 4, 3 and 3 `turn_start` lines for the human's turns 4, 6, 8 and 10. Live, three human moves in turn 2 left 4 lines (the step-2 test at the base).
- 0.7: after the concede, the loop was still running in 7 modes and had ended in Cats, Clankers and SCP (table below).
- 0.8: `git grep -n chain_links -- prompts` printed `prompts/ultra_ai/yugioh.md:49`. The `list_ygo_decks()` JSON was saved for step 3.

**1. Each regression test fails at the base and passes at head.**

Whole-unit reversal, with everything committed: `git diff 7851c1f6f..HEAD -- src/server src/cards/yugioh src/engine/yugioh_summon.py | git apply -R`. Then I ran each new file, removed the restored `src/engine/yugioh_summon.py`, ran `git checkout -- src/server src/cards/yugioh`, and `git status --short` printed nothing.

| File | Base (reversed) | Head |
|---|---|---|
| `tests/test_yugioh_seats.py` | `9 failed in 1.87s` | 9 passed |
| `tests/test_yugioh_decks.py` | `1 error` (collection: `No module named 'src.cards.yugioh.decks'`) | 12 passed |
| `tests/server/test_concede.py` | `10 failed in 8.50s` | 10 passed |

Head run of the three files: `31 passed in 1.63s`.

`tests/test_yugioh_decks.py` cannot import at the base, because `decks.py` is new. So each of its steps was also shown failing with only that step's source change reversed. The rest of the head stays, `YGO_DECKS` included.

- Steps 1 and 2 were run on the base source, before their edits. Step 1: the decision test failed with `{goat: 'Tribe-Infecting Virus', dragon: 'Tribe-Infecting Virus'}`, where the expected value is `'Luster Dragon'` for the Dragon seat. The 7 per-seat tests failed with `AttributeError: 'YugiohAIAdapter' object has no attribute 'adapters'`.
- Step 2: `assert ["Turn 2 - Human's turn."] * 4 == [one line]`.
- Step 4 (`git diff cd43a325c..ec0cc03d6 -- src`, reversed): `3 failed`. The failures were 12 duplicate names (`['Dark Hole', ...]`), 45 names missing from the pool, and Swords leaving the monster `face_down`.
- Step 5 (`git diff ec0cc03d6..a4faf7467 -- src`, reversed): `4 failed, 7 passed`. `yugi` and `kaiba` failed with `(False, ['Too many copies ...: 4 (max 3)'])`. `warrior` and `spellcaster` failed with Extra Deck `[Flame Swordsman, ...] != []`.
- Step 6 (`git diff a4faf7467..88208b8ac -- src`, reversed): `1 failed, 11 passed`. The failure was `{'atk': None, ...} == {'atk': 2500, ...}`.
- Step 8 (`git diff 8f76d6c90..562ff776a -- src`, reversed): `10 failed`. Seven modes failed with "the game loop still runs 1.0 s after the concede". Cats, Clankers and SCP failed with `assert set() == {<both seats>}`, because no final state was sent.

**2. The Yu-Gi-Oh! tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py tests/ai/yugioh` printed `365 passed, 1 xfailed in 4.94s`. That is 360 − 16 deleted + 21 new. `tests/ai/yugioh/test_puzzles.py` alone printed `118 passed, 1 xfailed in 2.00s`. No puzzle position had to change.

**3. Other users.** `python3 -m pytest -q -p no:cacheprovider tests/server tests/test_deckbuilder_multigame.py tests/test_depth_calibration.py tests/test_depth_rubric.py tests/test_mode_adapter_dead_llm.py tests/test_non_mtg_mode_health.py tests/test_tool_paths.py` printed `1 failed, 127 passed in 36.68s`. The one failure is `test_client_state_matches_recording[yugioh]`, which fails on purpose. At the base the same command printed 118 passed. The difference is that failure plus the 10 new concede tests.

**4. Imports.** `python3 -c "import src.server.main"` exited 0. `python3 -c "import src.cards.yugioh, src.cards.yugioh.decks, src.cards.yugioh.beyond.kamigawa, src.ai.yugioh_adapter, src.depth.report"` exited 0.

**5. Nothing deleted has a caller.** The brief's grep over `HEAD -- src tests scripts frontend/src .claude .codex prompts Makefile deploy.sh Dockerfile ARCHITECTURE.md README.md` printed only:

```
HEAD:src/server/session.py:212:    ygo_ai_strategy: Optional[dict] = None
```

`git grep -n -E '"ygo_(level|attribute|atk|def|type|spell_trap_kind)"' -- src` printed nothing. `git grep -n chain_links -- prompts` printed nothing. `git grep -n chain_links -- prompts .claude .codex scripts src/server/modes frontend/src` printed only `frontend/src/types/game.ts:439`, which belongs to SRV-3.

**6. One deck table.** `git grep -n -w -E "YUGI_DECK|KAIBA_DECK|WARRIOR_DECK|SPELLCASTER_DECK|YGO_OPTIMIZED_DECKS" -- src/server tests/ai/yugioh` printed nothing. `list_ygo_decks()` printed `equal to saved: True` against step 0.8's JSON.

**7. Lint.** `ruff check --no-cache --select F` errors per file, head (base):

- `src/cards/yugioh/__init__.py`: 0 (12)
- `ygo_starter.py`: 0 (0)
- `ygo_classic.py`: 0 (0)
- `ygo_optimized.py`: 0 (0)
- `src/server/modes/ygo.py`: 0 (0)
- `src/server/routes/match.py`: 3 (3)
- `bot_game.py`: 1 (1)
- `game_registry.py`: 1 (1)
- `tests/test_yugioh_cards.py`: 15 (16)
- `tests/ai/yugioh/puzzle_setup.py`: 0 (0)
- New files `decks.py`, `test_yugioh_seats.py`, `test_yugioh_decks.py` and `test_concede.py`: 0 each.

**8. The recording.** See "Recording differences" below.

**9. suite_diff.** I ran the run's `run_suite.py` at `562ff776a`. Pytest printed `250 failed, 14471 passed, 205 skipped, 163 xfailed in 343.98s`; the base printed `249 failed, 14457 passed`. Then `suite_diff.py base.xml after.xml --deleted tests/test_yugioh_summons.py --direct base_direct.txt after_direct.txt` printed `15074 base ids, 15089 after, 33 differences`:

- `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[yugioh]: passed -> failure`. This change is on purpose.
- `MISSING tests.test_yugioh_cards::test_fusion_blue_eyes_ultimate`. This test was deleted.
- 31 `NEW` ids, all passed: 10 in `test_concede`, 12 in `test_yugioh_decks` and 9 in `test_yugioh_seats`.
- The direct-run files show no difference. All 17 exit as at the base: `test_blb_interceptors.py` and `test_dsk_interceptors.py` exit 1 at both, and the rest exit 0. This includes `test_beyond_kamigawa.py`, `test_beyond_kamigawa_full.py`, `test_ygo_lord_atk_swings.py` and `test_ygo_recovery_fixes.py`.

The changed id was rerun twice at the base checkout and twice at head. The results were `base run 1: 1 passed`, `base run 2: 1 passed`, `head run 1: 1 failed` and `head run 2: 1 failed`. So it is not flaky. Head fails at snapshot 0, `.state.hand[0].name: 'Celtic Guardian' != 'Mystical Space Typhoon'`, because Yugi's list changed.

## Concede, per mode

Probe: the run's `concede_times.py`. It uses the recorder's seed and concedes once the server waits on the human.

| Mode | Base: route / loop 3 s after | Head: route / loop | Winner and later move (base and head) |
|---|---|---|---|
| mtg | 0.0 ms / still running | 0.0 ms / ended after 0.1 ms | bot; "Game is already over." |
| hearthstone | 0.0 ms / still running | 0.0 ms / ended after 0.1 ms | bot; refused |
| pokemon | 0.0 ms / still running | 0.0 ms / ended after 0.1 ms | bot; refused |
| yugioh | 0.0 ms / still running | 0.0 ms / ended after 0.1 ms | bot; refused |
| minecraft | 0.0 ms / still running | 0.0 ms / ended after 0.1 ms | bot; refused |
| finance | 0.0 ms / still running | 0.0 ms / ended after 0.1 ms | bot; refused |
| depths | 0.0 ms / still running | 0.0 ms / ended after 0.1 ms | bot; refused |
| cats | 0.0 ms / ended (no wait) | 0.0 ms / ended | bot; refused |
| clankers | 0.0 ms / ended (no wait) | 0.0 ms / ended | bot; refused |
| scp | 0.0 ms / ended (no wait) | 0.0 ms / ended | bot; refused |

`tests/server/test_concede.py` fails at the base in all ten modes. The brief guessed that Cats, Clankers and SCP would pass. They fail on the brief's own assertion that every seat is sent a final state: the base route sent none. All ten pass at head.

The brief's guess to check was a concede while Minecraft's opening-hand prompt is pending. `finish_match` keeps the hand, the setup finishes, and `run_game_loop` sees `is_finished` and stops. The probe `concede_mulligan.py` at head printed `waited on mulligan; loop ended after 0.3 ms; winner is bot: True; still waiting on human: None`. Only Minecraft asks a human about a mulligan (`session._get_mulligan_decision`); MTG keeps or redraws by heuristic. No mode's loop survives `finish_match` at head.

## Tests deleted

- `tests/test_yugioh_summons.py`, the whole file (15 tests).
- `tests/test_yugioh_cards.py::test_fusion_blue_eyes_ultimate`.

## Outcomes changed

- `tests.server.test_client_state_snapshots::test_client_state_matches_recording[yugioh]` changes from passed to failed, on purpose. The deliberate changes of steps 2, 4 and 5 change the yugioh recording, and the wave's integration re-records it. No other existing test changed its outcome.

## Recording differences

After each step I recorded with `python3 -m tests.server.snapshot_recorder yugioh --out <scratch>/yugioh.<step>.json`. I compared every snapshot and every path with the previous step's recording, using `recdiff.py`. I committed no recording.

- **Base:** the base recording equals the committed fixture.
- **Step 1:** no difference.
- **Step 2:** 3518 differences, all in `game_log`. `logcheck.py` checked all 42 snapshots. Every field outside `game_log` is equal. Each `game_log` equals the last 50 lines of the old full log with the repeated `turn_start` lines removed. Across the game, 14 lines are removed.
- **Step 3:** no difference.
- **Step 4:** 150 differences.
  - 108 are card text: Mirror Force in 57 places and Giant Soldier of Stone in 51, as the brief guessed. Marshmallon is never on screen in this game.
  - 42 are play order, and need explaining. Marshmallon now has `setup_interceptors`, and `Game.create_object` runs that function in every zone (`src/engine/game.py:326-333`). So the four Marshmallons in the two Yugi libraries each register an interceptor when the deck is built, and each interceptor takes an id. That shifts the seeded id stream by 4. `drawcount.py` counted 113 id draws up to the end of `create_match` at step 3 and 117 at step 4; the extra 4 come from `ygo_classic.py:100` via `game.py:331`.
  - `legal_yugioh_actions` sorts the human's monsters by `(name, raw id)`. With the new ids, at point 11 the scripted human changes the position of its other Feral Imp first. That gives 4 `ygo_position` differences in snapshots 22-23. From point 12 on, the board is the same and only the card ids of the two log lines are swapped, which gives 38 differences through the end. No rule changed.
- **Step 5:** a different game from snapshot 0, because Yugi's list changed. It has 34 snapshots instead of 42, `extra_deck_sizes` is 0 for both seats in every snapshot, and the scripted human loses on turn 9. To check this step's share, I put back only the old Yugi list and kept the Extra Decks empty. That recording differs from step 4's only in `extra_deck_sizes`, 1 → 0 for both seats in all 42 snapshots (84 differences). So everything else in the step-5 change comes from the new list.
- **Steps 6, 7 and 8:** no difference.

## Not done

Nothing in the brief is left undone. One proof does not read the way the brief expected. `tests/test_yugioh_decks.py` cannot be imported at the base, because it tests the new `decks.py`. So the whole-unit reversal shows it as a collection error, and each step's failure is shown with that step alone reversed (proof 1).

## Breaks that belong to another unit

- `GameSession.ygo_ai_strategy` (`src/server/session.py:211-212`) has no reader or writer now. Its comment, "YGO AI strategy hints (set in match.py, applied when adapter is created)", is false. MTG-5 owns `session.py` this wave.
- Polymerization (Kaiba), Black Illusion Ritual and Relinquished (Spellcaster) do nothing. YGO-9 owns them.
- The rules sheet's Extra Deck line (`frontend/src/data/rulesSheets/yugioh.md`) is now wrong. YGO-6 or YGO-13 owns it.
- The client's Extra Deck counter and window are now always 0 and empty. YGO-6 or YGO-12 owns them.
- The docstring at `src/engine/yugioh_turn.py:779` names Extra Deck mechanics. YGO-4 owns it.
- Marshmallon's battle-indestructible interceptor, now in every deck, does nothing until battle destruction emits `YGO_DESTROY`. YGO-4 owns that.
- `legal_yugioh_actions` breaks ties between equal names by raw object id. Any change in how many ids are drawn before or during a game reorders those choices, for the scripted human and for any bot that takes the first legal action. A card that gains an interceptor is one such change. ENG-RNG may move the yugioh recording the same way. The YGO units that own `yugioh_legal_actions.py` (YGO-4 to YGO-7) own this.
- `scripts/play/variant_tournament.py:670-685` and `scripts/play/beyond_kamigawa_wet_test.py:47-60` keep their own per-seat dispatchers. `scripts/play/variant_tournament.py`, `scripts/play/yugioh_codex_match.py`, `src/cards/yugioh/deck_builder.py` and `deck_quality.py` keep their own deck tables. YGO-11 owns them.
- `chain_links` stays in `src/server/models.py` and `frontend/src/types/game.ts`. SRV-3 (wave 5) owns it.
- Ruff F errors that the base already had in files I edited stay unchanged: `match.py` 3 (unused `STANDARD_DECKS` and `get_deck`, unused `total`), `bot_game.py` 1 (unused `generate_id`) and `game_registry.py` 1.
