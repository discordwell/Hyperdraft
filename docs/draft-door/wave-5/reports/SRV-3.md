# SRV-3 report: dead shared fields and hooks, a move's log line and answer, bot-against-bot decks, a resurrected minion as printed

Unit SRV-3, wave 5. Branch `hd-w5/SRV-3`, base `876b24019` (wave 4 merged on `hd-bots`, plus the wave-5 briefs; no file under `src`, `tests`, `frontend` or `scripts` differs from `ce560a848`, where the brief's line numbers were read). Every run below was made on this Mac unless it says "Linux". `<S>` is this unit's scratch folder; nothing in it is committed.

## Commits

| Commit | Step | What |
|---|---|---|
| `244e74358` | 1 | Delete the dead request types and state fields; `game.ts`'s `ActionType` equals the server's |
| `504a3d197` | 2 | Delete the `includes_game_log_in_state` hook |
| `f69260ea2` | 3 | Type the Depths cost, combat rows and card entries the server sends |
| `ab9323741` | 4 | A taken move's log lines are written before the next push |
| `a91acf6c5` | 5 | The move route answers in the engine's words; `match.py` lints clean |
| `313ed1f4a` | 6 | Bot-against-bot decks come from the match's own generator, one deck per bot |
| `d412c49d9` | 6 | The deck test seeds six global seeds (with three, Pokémon's two decks matched by chance at the base) |
| `160e8c6e3` | 6 | Bind `ai2_id` in a human-against-bot match (my own slip in `313ed1f4a`, caught by the step-0 files before any push), with a guard test |
| `4194cdd59` | 7 | A Hearthstone minion resurrected from the graveyard comes back as printed |
| `09f9a5398` | 7 | The lost-keyword case is a silenced Argent Squire (a shield popped by hand comes back at the base too) |
| `ee49989fb` | 8 | The recorder answers what the engine takes and plays every Depths card |
| `8bdf02f48` | 9 | A damage or life line's number is written once, in the text |
| (this file) | | The report |

## Files changed

| File | Added | Removed |
|---|---|---|
| `frontend/src/types/game.ts` | 59 | 18 |
| `src/engine/clankers.py` | 0 | 3 |
| `src/engine/depths.py` | 0 | 3 |
| `src/engine/finance.py` | 0 | 3 |
| `src/engine/mode_adapter.py` | 16 | 25 |
| `src/engine/mode_metrics.py` | 0 | 4 |
| `src/server/models.py` | 0 | 6 |
| `src/server/modes/base.py` | 90 | 38 |
| `src/server/routes/bot_game.py` | 24 | 68 |
| `src/server/routes/match.py` | 113 | 90 |
| `tests/server/snapshot_recorder.py` | 85 | 10 |
| `tests/server/test_srv3_deck_choice.py` (new) | 194 | 0 |
| `tests/server/test_srv3_move_log.py` (new) | 256 | 0 |
| `tests/server/test_srv3_recorder.py` (new) | 108 | 0 |
| `tests/server/test_srv3_wire.py` (new) | 54 | 0 |
| `tests/test_hearthstone_return_from_graveyard.py` (new) | 94 | 0 |
| `tests/test_minecraft_client_state.py` | 1 | 1 |
| `tests/test_non_mtg_mode_health.py` | 0 | 1 |
| `docs/draft-door/wave-5/reports/SRV-3.md` | this file | |

No recording, corpus or fixture was written; `--write` was never run.

## What a player or a caller sees now

- The last state pushed after a game-ending move holds that move's line (Minecraft, Finance, Pokémon, Depths), and so does a state built when the loop ends with no socket (the recorder's end snapshot).
- `POST /api/match/{id}/action` answers a taken move with the engine's words ("Turn ended", "" where the engine says nothing), not "Action processed".
- A Chillwind Yeti that died at +3 Attack and is resurrected by Heiter is a 4/5 again; a silenced minion resurrected has its printed keywords back.
- A bot-against-bot match (watch-bot or the spectator's demo) deals the same decks for one match seed; each bot has its own deck; no deck is dealt to the empty person seat.
- A request with `DECLARE_ATTACKERS`, `DECLARE_BLOCKERS`, `YGO_SPECIAL_SUMMON` or `CATS_KNOCK_OVER` is refused by the request model (HTTP 422); the state no longer carries `chain_links` or `minecraft_exposed_targets`.
- Hearthstone's log shows a damage or life number once.

## Step 0: reproductions at the base

1. The step-0 test files: `908 passed, 2 warnings in 56.19s`.
2. The ten modes recorded to `<S>/base/`, stderr kept. `Discard two cards, or one creature card` refusals in the Magic recording: **18**. `Card is not a Vessel` in the Depths recording: **22**.
3. The SCP corpus seeds 61, 4, 45, 5 walked to `<S>/base/corpus-scp`.
4. Client: `npx tsc --noEmit` exit 0; `npx vitest run --config <S>/vite/vitest.scratch.config.mjs --minWorkers 1 --maxWorkers 2` → `Test Files 70 passed (70)`, `Tests 639 passed (639)`. `hd-bots/frontend/node_modules/.vite` mtimes: `.vite` and `.vite/deps` Dec 12 20:23:37, `.vite/vitest` Dec 12 16:51:32.
5. `ruff check --select F`: `routes/match.py` 3 (`STANDARD_DECKS`, `get_deck` at `:29`; `total` at `:1064`); every other file I edit 0.
6. The probes, rerun at the base and at the head:

| Probe | Base (`876b24019`) | Head |
|---|---|---|
| `probe_last_push.py` | Minecraft `(True, 'Turn ended')`, last push tail `[]`, missing "Human ended the turn."; Finance `(True, '')`, missing "Human closed the market."; Pokémon `(True, '')`, missing "Human ended their turn."; Yu-Gi-Oh! `(True, 'Action accepted')`, nothing missing | every mode: "in the answer's state, not in the last push: []" (Minecraft's last push `['Human ended the turn.']`, Finance's ends `'Human closed the market.'`, Pokémon's ends `'Human ended their turn.'`) |
| `probe_depths_end.py` | `(True, 'Turn ended')`, over, last push `[]` | `(True, 'Turn ended')`, over, last push `['Human ended the turn.']` |
| `probe_deck_choice.py` | with `rng_seed` 7, global seeds 1, 2, 3 deal different decks: `/bot-game` Cats, Clankers, Finance, Depths, SCP; `create_match` Cats, Clankers, Finance, Depths, Minecraft. Pokémon the same pair three times | every row deals one pair three times (e.g. `/bot-game` Cats `['Naptime Tyrants', 'Naptime Denial']` ×3, `create_match` Cats `['Shadow Cats', 'Couch Empire']` ×3) |
| `probe_phantom.py` | objects owned by `""`: Magic 60, Minecraft 50, Pokémon 60, Finance 40, `""` a key of `deck_card_defs_by_player`; Cats both `Snack Rush`, Clankers both `CLAN_forge`, Depths both one deck | no object owned by `""`, `""` in no deck map; Cats `Couch Empire`/`Greg's Diary`, Clankers `CLAN_bulwark`/`CLAN_forge` |
| `probe_hs_variant.py` | each bot owns 2 objects, 30 owned by `""`, both heroes one (`Glaciel, the Voidfrost` ×2 …) | each bot owns 32; Stormrift `Ignis, the Riftburner` / `Glaciel, the Voidfrost`, Riftclash `Ignis, Rift Vanguard` / `Glaciel, Icebound Regent`, Frierenrift `Frieren, Last Great Mage` / `Macht of El Dorado` |
| `probe_resurrect.py` | power 7 (printed 4), `pt_modifiers [(3, 'permanent')]` | power 4, `pt_modifiers []` |

7. The open items reproduced: the greps of step 1.1 at the base show `CATS_KNOCK_OVER` (`models.py:111`, `game.ts:71`), `chain_links` (`models.py:527`, `game.ts:412`), `oxygen` (`game.ts:185`), the four request types, and the `includes_game_log_in_state` hook with 7 overrides, 4 metrics lines and 1 assertion; the move-line, route-answer, deck, phantom-deck and resurrection items are the probes above and the base runs below; the recorder items are the counts in item 2.

## The wire as built

- `models.ActionType` and `game.ts`'s `ActionType` are one list of 75 (held by `tests/server/test_srv3_wire.py`): `PASS, CAST_SPELL, ACTIVATE_ABILITY, PLAY_LAND, SPECIAL_ACTION, HS_PLAY_CARD, HS_ATTUNE_CARD, HS_ATTACK, HS_HERO_POWER, HS_END_TURN, PKM_PLAY_CARD, PKM_ATTACH_ENERGY, PKM_ATTACK, PKM_RETREAT, PKM_EVOLVE, PKM_USE_ABILITY, PKM_END_TURN, YGO_NORMAL_SUMMON, YGO_SET_MONSTER, YGO_FLIP_SUMMON, YGO_CHANGE_POSITION, YGO_ACTIVATE, YGO_SET_SPELL_TRAP, YGO_DECLARE_ATTACK, YGO_DIRECT_ATTACK, YGO_CHAIN_RESPONSE, YGO_CHAIN_PASS, YGO_END_TURN, YGO_END_PHASE, MC_PLAY_CARD, MC_ASSIGN_WORKER, MC_AVATAR_ACTION, MC_EXPLORE_BIOME, MC_DECLARE_ATTACKERS, MC_DECLARE_BLOCKERS, MC_END_TURN, MC_MULLIGAN_DECISION, FIN_PLAY_CARD, FIN_DECLARE_ATTACKERS, FIN_DECLARE_BLOCKERS, FIN_ACTIVATE_ABILITY, FIN_END_PHASE, FIN_END_TURN, FIN_PLAY_RESPONSE, FIN_PASS_RESPONSE, DEPTHS_DEPLOY_VESSEL, DEPTHS_PLAY_CARD, DEPTHS_DIVE, DEPTHS_SURFACE_VESSEL, DEPTHS_SURFACE, DEPTHS_ATTACH, DEPTHS_CAST_SPELL, DEPTHS_LAY_MINE, DEPTHS_ACTIVATE_ABILITY, DEPTHS_DECLARE_ATTACKERS, DEPTHS_DETECT, DEPTHS_DECLARE_INTERCEPTORS, DEPTHS_END_TURN, CATS_PLAY_CARD, CATS_CHOOSE_PILE, CLANKERS_PLAY_CARD, CLANKERS_ATTACH_PART, CLANKERS_ACTIVATE_ABILITY, CLANKERS_DECLARE_ATTACKERS, CLANKERS_DECLARE_BLOCKERS, CLANKERS_REFILL_DECISION, CLANKERS_END_PHASE, SCP_GAIN, SCP_DRAW, SCP_PLAY, SCP_ADVANCE, SCP_CONTAIN, SCP_INFILTRATE, SCP_ACTIVATE, SCP_END_TURN`.
- Deleted: the request types `DECLARE_ATTACKERS`, `DECLARE_BLOCKERS`, `YGO_SPECIAL_SUMMON`, `CATS_KNOCK_OVER` (both lists); the nine client-only Clankers names (`CLANKERS_PLAY_CHASSIS`, `_PLAY_PART`, `_PLAY_TRANSIENT`, `_PLAY_STRUCTURE`, `_ACTIVATE`, `_DECLARE_ATTACK`, `_DECLARE_BLOCK`, `_REFILL_RESPONSE`, `_PASS_PHASE`; `tsc` stays clean, the Clankers board keeps its own `ClankersAction` union); `GameStateResponse.chain_links` and `.minecraft_exposed_targets` and their `game.ts` fields; `CardData.oxygen`. Added to `game.ts`: `DEPTHS_DEPLOY_VESSEL`, `DEPTHS_SURFACE_VESSEL`, `DEPTHS_ATTACH`, `DEPTHS_CAST_SPELL`. Kept: `PlayerActionRequest.attackers`/`.blockers`, `game.ts`'s `Step` whole, `GameState.mode_state: Record<string, unknown>`.
- Depths types (step 3), exported from `game.ts`: `DepthsCostData` (`tc`, `sc`, `either`, `x: 'T' | 'S' | 'either'`; now `CardData.depths_cost`'s type), `DepthsTargetSpec` (`side`, `flagship`, `count`, `subtype?`, `bands?`), `DepthsAbilityEntry` (`index`, `cost`, `text`, `targets`, `used`), `DepthsCardEntry` (`play`, `default_band`, `target`, `attached_to`, `charges`, `abilities`), `DepthsModeState` (`depths_cards: Record<string, DepthsCardEntry>`). A `depths_combat.attackers` row gains `power`, `detected`, `cost` and `interceptors`, and its `firing_band` may be null.

## The log fix as built (step 4)

- `PendingMove` (a dataclass in `src/server/modes/base.py`): the move's `lines`, `log_at` (the log's length at the submit), the `turn_manager`, and the `answer` once known.
- `settle_move(session)`: when the session's pending move has an answer (`turn_manager.human_action_result` is not None), it keeps the answer, clears the pending move, and writes the lines at `log_at` if the answer is ok (a refusal drops them). With no answer yet the move stays pending.
- Called by `broadcast_state` first, before its `on_state_change` check (so the final push, the next prompt's push, and a state built later with no socket all hold the lines), and by `submit_human_action` in a `finally` once its wait ends (also when the recorder cancels it).
- Lifetime: set in `submit_human_action` after `human_action_result` is cleared and before the engine is handed the action; settled by the first push after the answer or by the submit's own end; closed when the submit returns (a move still unanswered is dropped, so a late answer writes nothing). The submit returns the kept answer, else `(False, "The game did not take the move")`. A turn manager without `human_action_result` keeps today's path (lines at the submit, "Action accepted"). The pending move lives on the session as `session._pending_move`, set with plain attribute assignment because `session.py` is MTG-9's this wave (see breaks).

## The deck generator as built (step 6)

- `bot_match_rng(session: GameSession) -> random.Random` in `src/server/routes/match.py`: `random.Random(f"decks:{seed}")` when `session.game.state.rng_seed` is set, else `random.Random(random.getrandbits(64))`. It never calls `_get_rng`. `lazy_bot_match_rng(session) -> Callable[[], random.Random]` makes it at the first draw (`functools.cache`), so a match that draws nothing takes nothing from the global stream. `draw_deck_keys(rng, keys, first, second)` returns the requested keys where they name a deck, else draws from `rng()`, a drawn second key unlike the first. `bot_game.py` imports `lazy_bot_match_rng` and `draw_deck_keys`.
- `create_match`, `bot_vs_bot` (the first bot is `ai_id`, the second `ai2_id`; the person's pick goes to the first and the bot's to the second through `_by_seat`; nothing goes to `""`):

| Branch | Draw (from the match's generator) | First bot | Second bot | Before |
|---|---|---|---|---|
| Hearthstone variants | none | `human_class` (request's `hero_class` or the default) | `ai_class` | both `ai_class`; 30 cards to `""`, no library for either bot |
| Minecraft | shuffle of the starter keys | key 0 | key 1 | the same draws, and a deck to `""` |
| Yu-Gi-Oh! | `draw_deck_keys` for a key the request leaves out | `player_deck_id` or drawn | `ai_deck_id` or drawn, unlike the first | both drawn independently from the global stream |
| Pokémon | shuffle of fire/water | option 0 | option 1 | first bot option 1, second option 0, option 0 to `""` |
| Hearthstone | shuffle of the nine classes | class 0 | class 1 | unchanged seats |
| Finance | shuffle of the deck keys | key 0 | key 1 | a deck to `""` |
| Clankers | shuffle | key 0 | key 1 | both key 1 |
| Cats | shuffle | key 0 | key 1 | both key 1 |
| Depths | shuffle of the four keys | key 0 | key 1 | both key 1 |
| Magic | a served deck for a deck the request leaves open (`_bot_mtg_deck`) | the request's player deck (id, else names, else drawn) | its AI deck, a drawn one unlike the first | `player_deck` to `""`, `ai_deck` to both bots |

  SCP draws nothing and is unchanged. A human-against-bot match draws from the global `random` exactly as before.
- `start_bot_game`: Yu-Gi-Oh! (`draw_deck_keys`), Pokémon (shuffle), SCP (`choice` of a Foundation and an Insurgency deck), Clankers, Cats, Finance, Depths (`draw_deck_keys`), Hearthstone heroes (two `choice`s), and a Magic deck id that names no deck (`get_deck_cards(deck_id, rng)`) draw from the generator; seats are unchanged (bot 1 the first key, bot 2 the second).

## The Hearthstone reset as built (step 7)

`HearthstoneModeAdapter.on_leave_battlefield_to_hidden` resets a minion (damage, Divine Shield, Stealth, Windfury, Frozen, `pt_modifiers`, characteristics from `card_def`, summoning sickness unless it has Charge) when it moves into the hand or the library from any zone but those two (HS-6's case, unchanged), and when it moves from the graveyard to the battlefield. The hook runs before `zone.py` sets up the returning card's interceptors. The base hook's docstring says which moves reset; Magic's no-op and Finance's own hook are unchanged.

## The recorder as built (step 8)

- `_choice_answer(choice)`: sizes from `max(min_choices, 0)` to `max_choices`, within a size `itertools.combinations` of the option ids in option order, the first that `choice.validate_selection` takes; at most `CHOICE_TRIES = 2000` tries; with none taken, the first `min_choices` options (the old answer) are sent and the reason is printed to stderr. No recording printed that line. The validators the recorded games call (counted by wrapping `validate_selection` in a recorder run of each future mode, `<S>/probes/validators.py`): Magic's Winternight Stories `allowed` and spree's `open_spree_choice.<locals>.validator` (it calls `ManaSystem.can_cast`, which plans a payment and pays nothing), Pokémon's `_each_once`; Hearthstone, Yu-Gi-Oh!, Minecraft, Finance (no validator) and Depths call none. None writes.
- The Depths person, on its own turn, sends per hand card in hand order a `DEPTHS_PLAY_CARD` read from `mode_state.depths_cards`: `deploy` and `mine` with no band; `cast` with a `target` spec with the first `count` Vessels on its side in the battlefield order the person is sent, a Flagship only when `flagship` is true, of the spec's `subtype` and `bands` where it names them (the brief named side and Flagship; the engine refuses any other target, `target_refusal`); `cast` without a spec with no target; `attach` on the person's first Vessel, its Flagship last; a card whose `play` is None is skipped. The off-turn answer is `DEPTHS_DETECT`, as before.
- The Depths cap did not move: the recording ends at point 99 (turn 22) of 132.

## Proofs

Each base run reverses only the step's source files in this worktree (`git diff 876b24019..HEAD -- <files> | git apply -R`), runs the test, then `git checkout -- <files>`; `git status --short` was empty after each restore.

1. **Regression tests, base beside head.**

| Step | Source reversed | Base | Head |
|---|---|---|---|
| 1 | `src/server/models.py`, `frontend/src/types/game.ts` | `7 failed in 1.10s` (`game.ts ActionType names types the server does not take: ['CLANKERS_ACTIVATE', … 'CLANKERS_REFILL_RESPONSE']; the server takes types game.ts does not name: ['DEPTHS_ATTACH', 'DEPTHS_CAST_SPELL', …]`; `DID NOT RAISE` ×4; both fields present) | `7 passed in 1.03s` |
| 4 | `src/server/modes/base.py` | `10 failed, 2 passed in 3.04s` (Minecraft, Finance, Pokémon, Depths × socket/no socket, and the stub × 2; the two Yu-Gi-Oh! guards pass) | `12 passed in 2.33s` |
| 5 | `src/server/routes/match.py` | `assert (True, 'Action processed') == (True, 'Turn ended')`, `1 failed` | `1 passed` |
| 6 | `src/server/routes/match.py`, `src/server/routes/bot_game.py` | `28 failed, 6 passed in 2.08s` (every drawing branch of both routes, every faulty `create_match` branch; passing: Hearthstone, Yu-Gi-Oh! and SCP's own-deck cases, which had no fault, and the three guards) | `34 passed in 1.58s`; with the human-against-bot guard of `160e8c6e3`, `44 passed in 1.69s` |
| 7 | `src/engine/mode_adapter.py` | `3 failed, 1 passed in 1.06s` (`assert (7, 5) == (4, 5)` ×2, `assert False is True`; the hand case passes, as the brief expects) | `4 passed in 0.94s` |
| 8 | `tests/server/snapshot_recorder.py` | `4 failed in 1.19s` (`no attribute '_choice_answer'` ×2, the Depths person sends `DEPTHS_DEPLOY_VESSEL`, `no attribute '_depths_play'`) | `4 passed in 1.13s` |
| 9 | `src/server/modes/base.py` | `assert [... ('…', 'heal', 4)] == [... ('…', 'heal', None)]`, `1 failed` | `1 passed` |

2. **Nothing names a deleted thing** (`git grep -n -E <name> HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`, `<S>/proof2_greps.txt`): `chain_links`, `minecraft_exposed_targets` only in `test_srv3_wire.py` and the new `test_minecraft_client_state.py:131`; `CATS_KNOCK_OVER` only `types.py:657` (event), `test_cats_server_smoke.py:261` (flipped), `test_mtg_seat_choices.py:171` (`model_construct`), `test_srv3_wire.py`; the two declaration types only `GameView.test.tsx` (step names), `game.ts:101-102` (`Step`), `scripts/wet/wet_test.py:265,275`, `session.py:873` (MTG-9), `test_mtg_seat_choices.py:254` (flipped), `test_srv3_wire.py`; `YGO_SPECIAL_SUMMON` only `modes/ygo.py:154,183-184` (YGO-5), `session.py:67` (MTG-9), the two Beyond Kamigawa tests and 30 `EventType` lines in `src/engine` and `src/cards`, `test_srv3_wire.py`; `includes_game_log_in_state` nowhere; `oxygen?` nowhere in `game.ts`.
3. **Client**: `npx tsc --noEmit` exit 0; `npx vitest run --config <S>/vite/vitest.scratch.config.mjs --minWorkers 1 --maxWorkers 2` → `Test Files 70 passed (70)`, `Tests 639 passed (639)` (the base's counts); `npm run build -- --outDir <S>/dist --emptyOutDir` exit 0, `✓ built in 1.77s`; `.vite` mtimes unchanged (Dec 12 20:23:37, 20:23:37, 16:51:32).
4. **Server imports**: `python3 -c "import src.server.main"` exit 0.
5. **Lint**: `ruff check --select F --output-format concise` on the 17 Python files changed or added → `All checks passed!` (`routes/match.py` 0).
6. **Recordings**: see "Recording differences". Magic stderr: 0 `Discard two cards, or one creature card` (18 at the base). Depths: "Human cast Saturation Strike." logged, 0 `Card is not a Vessel` (22 at the base). Every mode recorded twice at the head: the two are byte-identical (`cmp`, all ten).
7. **Depths event log**: `tests/test_depths_event_log_unchanged.py` passes (in the step-0 run at the head).
8. **Step-0 files at the head**: `17 failed, 964 passed, 2 warnings in 56.04s`; the 17 are exactly the ids under "Tests my change flips" (ten recordings, four SCP corpus seeds, the Cats knock-over test, the Magic declarations test, the Minecraft pool test). 964 + 17 = 981 = the base's 908 + the 73 new tests.
9. **`ci_quick.sh`**: not run; it escalates to `full` and cannot exit 0 while the base's failures stand (PLAN §4.2), so suite_diff is the proof.
10. **suite_diff** (Linux, both sides made by `remote_suite.sh`): after `8bdf02f48`, the last code commit (only this report follows), `python3 suite_diff.py base5/base.xml <S>/after.xml --direct base5/base_direct.txt <S>/after_direct.txt` → `17316 base ids, 17389 after, 90 differences`: 73 `NEW … passed` (every test this unit adds) and 17 `CHANGED … passed -> failure`, exactly the ids under "Tests my change flips"; no direct-run file differs (17 direct files). Each of the 17 rerun twice at the base checkout (`hd-bots`, `876b24019`) and twice at my head (`<S>/rerun.py`): base `17 passed in 35.69s`, `17 passed in 35.09s`; head `17 failed in 37.06s`, `17 failed in 36.49s`; each side gives the same outcome per id both times, so none is flaky. No deleted test.

## Recording differences

Compared with step 0's file after dropping `chain_links` and `minecraft_exposed_targets` from every base snapshot (`<S>/recdiff.py`, `<S>/logdiff.py`). Every head snapshot lacks both keys.

| Mode | Differences | Cause, step |
|---|---|---|
| Cats, Clankers, SCP, Yu-Gi-Oh! | none | (the two keys only) |
| Minecraft | the two `end` snapshots gain "Human acted." (turn 12, the person's block that ended the game) | step 4 |
| Finance | the two `end` snapshots and the four constructed ones after them gain "Human declared blockers." (the person's last block, in the turn that ended the game); the 50-line window loses its oldest line, "Human played Momentum Ignition.", so every later index shifts | step 4 |
| Pokémon | the two `end` snapshots and the two constructed ones gain "Charmander attacked with Ember for 30!" (the person's game-ending attack); the oldest line, "Human attached Fire Energy to Charmander.", leaves the window | step 4 |
| Hearthstone | 578 paths, all `game_log[].amount`: every damage and life line's `amount` becomes null (e.g. snapshot 10, `game_log[5].amount: 2 -> None`); the recorded game resurrects no minion | step 9 |
| Magic | identical to point 63 (turn 7); there the person's Winternight Stories discard is taken (Quantum Riddler, a creature, to the graveyard) where the base's was refused, and play goes on differently; no end within the cap at either | step 8.1 |
| Depths | to point 24 only the event type of the person's deploy lines (`depths_deploy_vessel` → `depths_play_card`, the text the same "Human deployed X."); at point 24 (turn 7) the person casts Saturation Strike, and the games part; game over at point 99, turn 22 (base: point 88, turn 20), the same winner (the bot) | step 8.2 |

SCP corpus (`<S>/head/corpus-scp`): each of the four files loses the two keys in every state (54, 54, 132, 132 keys for 27, 27, 66, 66 states) and nothing else.

No recording plays a bot-against-bot match, so step 6 moves none.

Changed on purpose, for the wave's integration to re-record and re-walk: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]`, `[hearthstone]`, `[pokemon]`, `[yugioh]`, `[minecraft]`, `[finance]`, `[depths]`, `[cats]`, `[clankers]`, `[scp]`, and `tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[61]`, `[4]`, `[45]`, `[5]`. Yu-Gi-Oh!, Cats, Clankers and SCP change only by the two keys. CATS-8, DEP-9 and FIN-8 commit their first corpora this wave at heads without this change; those corpora lose the two keys at the integration too.

## Tests added, deleted, changed in outcome

Added (73, all passing at the head): `tests/server/test_srv3_wire.py` (7), `tests/server/test_srv3_move_log.py` (14: 10 game-ending cases, 2 stub, the route answer, the number once), `tests/server/test_srv3_deck_choice.py` (44: 9 `create_match` and 9 watch-bot seed cases, 13 own-deck cases, 3 no-seed guards, 10 human-against-bot guards), `tests/server/test_srv3_recorder.py` (4), `tests/test_hearthstone_return_from_graveyard.py` (4). Deleted: none.

### Tests my change flips (files I do not own; for the wave's integration)

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[<mode>]`, all ten: re-record (`--write`) on the merged head; the differences are those above.
- `tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[61]`, `[4]`, `[45]`, `[5]`: re-walk; only the two keys go.
- `tests/test_cats_server_smoke.py::test_knock_over_request_is_refused_and_changes_nothing`: `PlayerActionRequest(action_type="CATS_KNOCK_OVER", ...)` now raises `ValidationError`. Expectation: build it with `PlayerActionRequest.model_construct(...)`, as `test_mtg_seat_choices.py:171` does. Checked: a copy with that one change passes at my head.
- `tests/test_mtg_seat_choices.py::test_combat_declarations_through_action_point_to_the_choice`: builds the two deleted types; the integration deletes it (the checker's decision); `test_srv3_wire.py` holds the model's refusal.
- `tests/test_minecraft_tcg.py::test_create_match_minecraft_bot_random_pool_includes_expansion_starters` (MC-5's file this wave): it forces the bot decks by patching the module `random.shuffle`, which a bot-against-bot match no longer calls. Expectation: patch `random.Random.shuffle` with the same forcing function taking `self` (`original_shuffle = random.Random.shuffle`, `def choose_expansion_starters(self, deck_keys)`, `original_shuffle(self, deck_keys)`, `monkeypatch.setattr(random.Random, "shuffle", ...)`). Checked: a copy with that change passes at my head.

suite_diff shows no other id changing.

## Not done

Nothing the brief asks is left undone. Two choices beyond its words, both named above: the Depths person also honors a target spec's `subtype` and `bands`; the deck test seeds six global seeds, not three.

## Breaks for others

- The Depths board (`frontend/src/games/depths.tsx:102-142`, DEP-11 in W7) keeps its own `DepthsCost`, `DepthsTarget`, `DepthsAbility`, `DepthsCardInfo`; it can import `DepthsCostData`, `DepthsTargetSpec`, `DepthsAbilityEntry`, `DepthsCardEntry` and `DepthsModeState` from `types/game.ts` (the Depths track).
- `scripts/wet/wet_test.py:265-275`: a dead `DECLARE_ATTACKERS` branch (no legal action lists that type since MTG-5) that now also names a type the request model refuses (the Magic track).
- `docs/games/cats.md:162` and `docs/strategy/cats.md:118` name the deleted `CATS_KNOCK_OVER` (CATS-9, W6).
- `src/server/session.py:67` (`YGO_SPECIAL_SUMMON` in `_YGO_ACTION_TYPES`) and `:873` (the declarations refusal), and `src/server/modes/ygo.py:154-155, 183-184`: dead at my head (the model refuses the types), MTG-9's and YGO-5's to delete this wave.
- `session.py` (MTG-9 this wave, the Magic track after): `GameSession` could declare `_pending_move: Optional[PendingMove] = None` beside `_pending_action_future`; `base.py` sets and reads it as a plain attribute (`getattr(session, "_pending_move", None)`) because `session.py` is not mine this wave.
- The human-against-bot deck draws stay on the global `random`: Pokémon `routes/match.py` (the person has no deck choice), Hearthstone (the class shuffle), Yu-Gi-Oh! (`resolve_deck_key`), Magic (`get_deck_cards()`): PKM-10 and the tracks that own those decks.
- PKM-6, DEP-9 and FIN-8 (step 4's contract): a move's lines passed as `log` to `submit_human_action` are written as soon as the engine answers ok (the first `broadcast_state` after the answer, or the submit's end), at the log's position at the submit, before any later push; a refused or unanswered move writes nothing. A mode that composes its lines from engine events instead is unaffected.
- HS-7 (Silence, `pipeline/handlers/misc.py`): Silence replaces the minion's `card_def` with a stripped copy (no setup, no Deathrattle), so a silenced minion resurrected now has its printed stats and keywords back (my reset) but still no Deathrattle or Battlecry; in Hearthstone a resurrected minion is a new, unsilenced copy.
- PLAN §3.1's Hearthstone row ("a resurrected minion keeps its buffs → SRV-3") and "The move that ends a game is missing from the log" are fixed by this unit.
