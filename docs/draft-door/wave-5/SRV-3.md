# SRV-3: Dead shared fields and hooks, a move's log line and answer, bot-against-bot decks, and a resurrected minion as printed

Wave 5. Needs YGO-3 and MC-3 (wave 3), both merged. It builds on SRV-1 and SRV-2 (the server split by game, one game loop, the engine's answer and the structured log, waves 1 and 2), on T4 (the recorder's caps and guards, wave 4), and on the wave-4 units whose finds it takes: MTG-7, DEP-7, CATS-5, HS-6 and YGO-4. Runs beside YGO-5 and MTG-9, which delete the other two `YGO_SPECIAL_SUMMON` entries (`modes/ygo.py`, `session.py:67`) and `session.py`'s refusal of `DECLARE_ATTACKERS`/`DECLARE_BLOCKERS` (`:873`) in the same wave; no file is shared. Later owners of its files: SCP-8 (W6, `bot_game.py`'s SCP branch), HS-12 (W8, `mode_adapter.py`), PKM-10 (W8) and FIN-12 (W9, `routes/match.py`). Plan: `docs/draft-door/PLAN.md` §4.6 row SRV-3; §3.1 (the Hearthstone row's last break, and "The move that ends a game is missing from the log"); §4.8 items 7 and 40; §4.9 items 92 and 124; §4.10 items 89, 106, 108, 109 and 111; §4.11 row "YGO-4, the `YGO_SPECIAL_SUMMON` request type"; §4.12 items 14, 21, 89, 90, 92, 93 and 98, and the list under §4.12's table ("Line numbers", "MTG-7's 'they can go'", "Shared files with one owner"). Brief written 2026-12-14. Every line number below was read at `ce560a848` (wave 4 merged on `hd-bots`).

## Goal

The owner asked for the badly written code torn out and the dead code deleted, the breaks a player meets fixed, and what happens in a game made clear. This unit is the shared server's part of that for wave 5.

What a player or a caller sees when it is done:

- **The move that ends a game is in the last state the server pushes.** Today, in a mode whose engine reports its answer, a person's move line is written only when the HTTP request that sent it wakes up, after the game loop has already pushed its final state. Measured by the brief writer at `ce560a848` (probes below): in Minecraft, Finance, Pokémon and Depths the last state pushed after a game-ending move lacks that move's line ("Human ended the turn.", "Human closed the market.", "Human ended their turn."). Yu-Gi-Oh!'s turn manager does not report, so its lines go in at the submit and it already shows them. After this unit a taken move's lines are written as soon as the engine's answer is known, before any later push.
- **A taken move's HTTP answer is the engine's words.** `POST /api/match/{id}/action` answers "Action processed" for every taken move (`routes/match.py:1212`). It answers what the engine said ("Turn ended", "Mined biome", or "" where the engine says nothing).
- **A resurrected Hearthstone minion comes back as printed.** Heiter, Priest of the Goddess (Frierenrift) returns a minion from the graveyard by `RETURN_FROM_GRAVEYARD`. A Chillwind Yeti that died at +3 comes back at power 7 with `pt_modifiers [(3, 'permanent')]` (HS-6's probe, rerun at `ce560a848`). After: 4/5, as a minion returned to the hand already is.
- **Bot-against-bot decks are drawn from a generator of the match's own.** Watch-bot (`/bot-game`) and the spectator's demo matches (`create_match` with `bot_vs_bot`) draw their decks and heroes from the global `random`, so they move with every other draw in the process. After: from a generator seeded by the match's `state.rng_seed` when it is set, else by one draw from the global `random` (the convention `_get_rng` keeps). Two matches with one seed get the same decks.
- **Each bot gets its own deck, and no deck is dealt to an empty seat.** Found while writing this brief, in the same lines (probes below). In a `bot_vs_bot` match made by `create_match`, `human_id` is `""` (`match.py:310`), yet Magic, Minecraft, Pokémon and Finance deal a whole deck to it (60, 50, 60 and 40 objects owned by `""`). Cats, Clankers and Depths give both bots the second draw, so every such match is a mirror. A Hearthstone variant match (Stormrift, Riftclash, Frierenrift) gives both bots the same hero and deals its 30 cards to `""`, so neither bot has a library.
- **The wire loses names nothing writes or sends.** These go: `chain_links` and `minecraft_exposed_targets` from the state; the `CATS_KNOCK_OVER`, `YGO_SPECIAL_SUMMON`, `DECLARE_ATTACKERS` and `DECLARE_BLOCKERS` request types; and `oxygen` from the client's card type. A request with a deleted type is refused by the request model (HTTP 422). Today `YGO_SPECIAL_SUMMON` is answered "Action accepted" while the engine does nothing (YGO-4).
- **The client's types say what the server sends.** `game.ts` gains the Depths request types, `depths_cost.either` and `.x`, the four fields of a `depths_combat` attacker row, and a type for `mode_state.depths_cards`. A test keeps `game.ts`'s `ActionType` equal to the server's.
- **One dead hook goes.** `includes_game_log_in_state` is true for every mode since SRV-2 and nothing in the server reads it: 9 definitions, 4 lines of `mode_metrics.py` and 1 assertion.
- **The recorder plays as a person can.** It answers a choice with a set the engine takes, not its first `min_choices` options (Winternight Stories' discard is refused 18 times in the Magic recording, MTG-7). Its Depths person plays every hand card through `DEPTHS_PLAY_CARD`, so the recording covers mines, Actions, Crew and Weapons as well as Vessels.
- **`routes/match.py` lints clean** (ruff F: 3 findings today, 0 after).

What does not change:

- The request's `attackers` and `blockers` fields. The Finance, Depths and Minecraft modes read them (`modes/finance.py:151`, `depths_mode.py:145`, `mc.py:102`).
- `game.ts`'s `Step` union (`:104-117`), `'DECLARE_ATTACKERS'` and `'DECLARE_BLOCKERS'` at `:110-111` included. These are Magic's step names, which the server sends as `step` (`session.py:1399`). The plan's row named `:110-111` with the action types; only `:17-18` go.
- Every human-against-bot match. Its deck choices stay on the global `random`, exactly as today, because the recordings play them.
- How every game plays, apart from the bot-against-bot deck draws and a resurrected Hearthstone minion.
- `src/engine/types.py` (no unit edits it): `EventType.CATS_KNOCK_OVER`, `YGO_SPECIAL_SUMMON` and the other event members stay.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §2.1 (the proof rule; "identical" means id-free; callers outside `src` move with a deletion);
  - §3.1, the Hearthstone row and "The move that ends a game is missing from the log";
  - §4.2, all of it: "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings" (the corpus sentence too), "Tests a deliberate change flips", "New test files", "A tool names no generated path";
  - §4.3, the rows for `models.py` and `game.ts`, `modes/base.py`, `mode_adapter.py`, `routes/match.py`, `routes/bot_game.py`, `snapshot_recorder.py`, `test_minecraft_client_state.py`, `mode_metrics.py`, `session.py`, `src/engine/pipeline/**` and the fixtures;
  - §4.6, rows SRV-1, SRV-2, T4 and SRV-3;
  - the items listed in the header, and §4.12's table rows 20 and 96.
- Reports:
  - `wave-2/reports/SRV-2.md`: "The answer contract as built" (lines 147-157) and "The log" (lines 158-178).
  - `wave-3/reports/MC-3.md` lines 255-262 (the end snapshot loses the last line) and 283-285; `wave-3/reports/FIN-4.md` line 265; `wave-3/reports/DEP-5.md` line 143; `wave-3/reports/YGO-3.md` lines 143 and 231.
  - `wave-4/reports/MTG-7.md` lines 190-193; `DEP-7.md` lines 122-131, 187 and 195-197; `CATS-5.md` line 462; `HS-6.md` "The reset's new guard" (lines 147-149) and line 323; `YGO-4.md` lines 391-392; `T4.md` "Step 3: the ends" and "The recorder as built" (lines 90-120).
  - `wave-4/reports/INTEGRATION.md`: "Recorder" and "Other" under "Breaks for others", and in "Closing" the sections "The recordings" and "After the verifier" (the choice route's `to_jsonable_python` fix in `match.py`, which must stay).
- The code at `ce560a848`:
  - `src/server/models.py`: `ActionType` (`:39-128`), `PlayerActionRequest` (`:170-209`), `GameStateResponse` (`:489`; `chain_links` `:527`, `minecraft_exposed_targets` `:533`).
  - `frontend/src/types/game.ts`: `ActionType` (`:11-96`), `Step` (`:104-117`), `CardData` (`:119`; `depths_cost` `:182`, `oxygen` `:185`), `GameState` (`:375`; `chain_links` `:412`, `minecraft_exposed_targets` `:418`, `depths_combat` `:429-435`, `mode_state` `:450`).
  - `src/server/modes/base.py`: `broadcast_state` (`:163-169`), `run_game_loop` (`:205-234`, its final push `:229-232`), `get_human_action` (`:251-290`, its push `:275`), `submit_human_action` (`:296-365`).
  - `src/server/routes/match.py`: imports (`:29`); `create_match` (`:259`), its seats (`:307-344`) and every deck branch (`:349-743`); `submit_action` (`:1150-1214`); `get_match_replay`'s unused `total` (`:1064`).
  - `src/server/routes/bot_game.py`: `get_deck_cards` (`:163-174`), `start_bot_game` (`:213-583`) and its deck draws (`:296-461`, `:506-517`).
  - `src/engine/mode_adapter.py`: the hook (`:320-322`), its overrides (`:704`, `:749`, `:882`, `:918`), `on_leave_battlefield_to_hidden` (`:170-183`) and `HearthstoneModeAdapter`'s override (`:437-473`). `src/engine/pipeline/handlers/zone.py:525` calls it on every zone change; `pipeline/handlers/graveyard.py:248-330` turns `RETURN_FROM_GRAVEYARD` into a graveyard-to-battlefield `ZONE_CHANGE`. Read both; HS-7 holds `zone.py` this wave.
  - `src/engine/mode_metrics.py` (`:27`, `:59`, `:87`, `:146`); `tests/test_non_mtg_mode_health.py:47`; the overrides at `src/engine/clankers.py:2073`, `depths.py:1729`, `finance.py:635`.
  - `src/server/modes/depths_mode.py` (DEP-9's this wave; read only): `_PLAY_BY_TYPE` and `_PLAY_ACTIONS` (`:27-41`), `charge_cost_fields` (`:56-67`), `_card_entries` (`:87-117`), `DEPTHS_PLAY_CARD` (`:274-287`), `_log_line` (`:370`), `client_fields` (`:436-472`). `src/engine/depths_turn.py:715-744` (`_combat_context`); `src/engine/depths.py:126-133` (`x_pool`) and `:918-923` (the `depths_target` shape).
  - `frontend/src/games/depths.tsx:102-142` (the board's own copies of these types; DEP-9's file).
  - `tests/server/snapshot_recorder.py`: `_YGO_REQUEST` (`:359-362`), `_hand_then_end` (`:391-397`), `_depths_move` (`:421-424`), the choice answer in `_play_future_mode` (`:543-550`), `_submit` (`:503-523`), `POINT_CAPS` and `ENDS` (`:79-88`).
  - `tests/server/test_mode_loop.py`: `new_match`, `wait_for_human_turn`, `ENDINGS` (`:34-133`). Import them; do not edit the file.
  - `src/engine/types.py:1483-1523` (`PendingChoice.validate_selection`); `src/cards/tarkir_dragonstorm.py:2486-2521` (Winternight Stories' choice and its validator).

## Files you own

From the plan's row and the wave-5 file table (`hd/w5/_plan/files.py` in the run's scratch folder):

- `src/server/models.py`
- `frontend/src/types/game.ts`
- `src/engine/mode_adapter.py`: the hook, and `HearthstoneModeAdapter.on_leave_battlefield_to_hidden` with the base hook's docstring
- `src/engine/clankers.py`, `src/engine/depths.py`, `src/engine/finance.py`: the `includes_game_log_in_state` override only
- `src/engine/mode_metrics.py`
- `tests/test_non_mtg_mode_health.py`
- `tests/test_minecraft_client_state.py`: the `:131` assertion only
- `src/server/modes/base.py`: `submit_human_action`, `broadcast_state` (step 4 needs both) and `pipeline_log_line` (step 9); the file is wholly yours this wave
- `src/server/routes/match.py`: a taken move's answer, the ruff findings, the bot-against-bot deck choice
- `src/server/routes/bot_game.py`: the deck choices
- `tests/server/snapshot_recorder.py`
- New: `tests/server/test_srv3_*.py` and `tests/test_hearthstone_return_from_graveyard.py`
- Your report: `docs/draft-door/wave-5/reports/SRV-3.md`

## Scope against the plan's row

- **`game.ts:110-111` stay.** They are the `Step` union (Magic's step names), not request types. Only `:17-18` go.
- **"A generator seeded by the match" is read as `state.rng_seed`.** The recorder and `tests/server/test_mode_loop.py` set it at session creation by wrapping `session_manager.create_session` (`snapshot_recorder.py:219-222`), so it is known when `create_match` draws. Do not call `_get_rng` for the draw: as CATS-5 warned, it would build the game's RNG, and it would also spend the game's own stream on decks. With no `rng_seed`, one draw from the global `random` seeds the generator, so a caller that seeds only the global stream still replays.
- **Added: each bot its own deck, and nothing dealt to the empty seat** (probes `probe_phantom.py`, `probe_hs_variant.py`, `probe_deck_choice.py`). These faults are in the lines this unit rewrites, and the spectator's Magic and Pokémon demos meet the phantom deck. No other unit owns these files this wave.
- **Pokémon is affected too, and the fix covers every push.** The row names Minecraft, Finance and Depths. The probe shows Pokémon has the same fault. The fix writes the lines where the answer becomes known, so it is not limited to the game's end (step 4).
- **Added: an `ActionType` parity test,** the regression test for the class "the client's request types drift from the server's". Wave 4 found `game.ts` without the Depths types, and this unit deletes four dead ones. Holding the two lists equal also removes nine client-only names from `game.ts`'s union: `CLANKERS_PLAY_CHASSIS`, `_PLAY_PART`, `_PLAY_TRANSIENT`, `_PLAY_STRUCTURE`, `_ACTIVATE`, `_DECLARE_ATTACK`, `_DECLARE_BLOCK`, `_REFILL_RESPONSE` and `_PASS_PHASE` (`:72-75`, `:78`, `:80`, `:82`, `:84`, `:87`). The Clankers client types these intents with its own `ClankersAction` union (`useClankersGame.ts:137-147`) and maps each to a server type. Guess: `tsc` stays clean without them. `tsc` decides; if it does not, stop that part and report the error.
- **`test_minecraft_client_state.py:131` is replaced, not only deleted.** The new line asserts that the key is not sent, so the test still checks something.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **The three tests you flip in files no wave-5 unit owns** stay with the wave's integration (PLAN §4.2), with the expectations under "Tests your change flips". `test_mtg_seat_choices.py::test_combat_declarations_through_action_point_to_the_choice` is deleted there: the request model refuses both types, and `test_srv3_wire.py` holds that.
- **Step 4's test reads each move's lines from the move.** PKM-6, FIN-8 and DEP-9 rewrite the Pokémon, Finance and Depths logs from engine events in this wave and pass fewer request lines, or none. A test that names the lines as text would fail on the merged head. Step 4 says how.
- **`pipeline_log_line` writes a number once** (DEP-9's brief writer's question): yours, as `base.py`'s owner. Step 9.
- **The Depths board's own types** go in DEP-11 (W7), which adopts yours. Name them in your report for DEP-11.
- **The human-against-bot deck draws** stay on the global `random`; PKM-10 moves Pokémon's with its deck picker (PLAN §7).

## Do not touch

- `src/server/session.py` (MTG-9): its `:67` entry and `:873` refusal are MTG-9's to delete. `src/server/modes/ygo.py` (YGO-5): its `YGO_SPECIAL_SUMMON` branch (`:154-155`, `:183-184`) is YGO-5's. At your head alone these lines are dead but harmless.
- `src/server/modes/depths_mode.py` and every Depths frontend file (DEP-9). Leave the board's local types (`depths.tsx:102-142`) as they are.
- `src/engine/pipeline/**` (HS-7 holds `handlers/zone.py`; MTG-20 holds `core.py`). The reset goes in the adapter, which `zone.py:525` already calls.
- `src/cards/hearthstone/*` (HS-7), `src/decks/*` (the Magic track), `src/cards/yugioh/decks.py` (`resolve_deck_key` stays for the human-against-bot path).
- `src/engine/types.py` (no unit, ever).
- `tests/server/test_mode_loop.py`, `tests/server/test_action_result.py`, `tests/server/test_client_state_snapshots.py`: import or run them, do not edit.
- `tests/fixtures/client_state/*.json.gz`, `tests/fixtures/depths/*`, `tests/fixtures/corpus/**`, `tests/play/**`: never write a recording or a corpus.
- A test in a file you do not own that your change flips ("Tests your change flips").

## Change

Do the steps in this order and commit each green step on its own.

### Step 0. Reproduce at the base

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/server tests/test_non_mtg_mode_health.py tests/test_minecraft_client_state.py tests/test_hearthstone*.py tests/test_cats_bot_game.py tests/test_cats_server_smoke.py tests/test_mtg_seat_choices.py tests/test_minecraft_tcg.py tests/test_pokemon_server.py tests/test_depths_bot_game.py tests/test_finance_bot_game.py tests/test_bot_game_list.py tests/test_hearthstone_bot_vs_bot.py tests/test_yugioh_seats.py tests/test_scp_server_turns.py tests/test_ultra_telemetry.py tests/play/test_walk_scp.py tests/test_depths_event_log_unchanged.py`. Keep the output.
2. Record the ten modes to scratch, stderr kept: `python3 -m tests.server.snapshot_recorder <mode> --out <scratch>/base/<mode>.json 2> <scratch>/base/<mode>.err`, for mtg, hearthstone, pokemon, yugioh, minecraft, finance, depths, cats, clankers and scp. Count the Magic recording's `Discard two cards, or one creature card` refusals (MTG-7 counted 18) and the Depths recording's `Card is not a Vessel` refusals.
3. Walk the SCP corpus seeds to scratch: `python3 -m tests.play.walk scp --seed 61 --seed 4 --seed 45 --seed 5 --out <scratch>/base/corpus-scp`.
4. The client: from `frontend/`, with `node_modules` linked to hd-bots' packages (a folder of links, never `npm install` into hd-bots) and a vitest config in your scratch folder that spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir` there, run `npx tsc --noEmit` and `npx vitest run --config <scratch config> --minWorkers 1 --maxWorkers 2`. Keep both. Note the mtimes of `hd-bots/frontend/node_modules/.vite`.
5. `ruff check --select F --output-format concise` on each Python file you will edit. At `ce560a848`: `routes/match.py` 3 (`STANDARD_DECKS` and `get_deck` unused at `:29`, `total` at `:1064`), every other file 0.
6. Rerun the brief writer's probes, in `hd/w5/_plan/srv3/` in the run's scratch folder, with `PYTHONPATH=.` from your worktree. What they printed at `ce560a848`:

| Probe | At `ce560a848` |
|---|---|
| `probe_last_push.py` | Minecraft `(True, 'Turn ended')`: the last push lacks "Human ended the turn."; Finance `(True, '')`: it lacks "Human closed the market."; Pokémon `(True, '')`: it lacks "Human ended their turn."; Yu-Gi-Oh! `(True, 'Action accepted')`: the line is there |
| `probe_depths_end.py` | Depths: emptying the bot's library and sending `DEPTHS_END_TURN` ends the game, answer `(True, 'Turn ended')`; the last push lacks "Human ended the turn." |
| `probe_deck_choice.py` | With `rng_seed` 7 set at session creation, global seeds 1, 2 and 3 deal different decks: `/bot-game` Cats, Clankers, Finance, Depths and SCP; `create_match` Cats, Clankers, Finance, Depths and Minecraft. Pokémon dealt the same pair three times (a guess: chance, with two decks) |
| `probe_phantom.py` | `create_match` `bot_vs_bot`: objects owned by `""`: Magic 60, Minecraft 50, Pokémon 60, Finance 40, and `""` is a key of `deck_card_defs_by_player`; Cats both seats `Snack Rush`, Clankers both `CLAN_forge`; Depths both seats the same deck |
| `probe_hs_variant.py` | Stormrift, Riftclash and Frierenrift `bot_vs_bot`: each bot owns 2 objects (hero and hero power) and no library card, 30 cards are owned by `""`, both heroes are the same |
| `probe_resurrect.py` (HS-6's) | Resurrected Yeti: power 7 (printed 4), `pt_modifiers [(3, 'permanent')]` |

7. Reproduce each open item ("Open items" below) and keep the output.

### Step 1. Dead names on the wire, and the parity test

1. **Grep first**, in the HEAD tree, for each name: `git grep -n -E "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. Expected hits outside your files at `ce560a848`:
   - `chain_links`, `minecraft_exposed_targets`: none. YGO-3 already deleted the Ultra prompt's line (`git grep -n chain_links HEAD -- prompts` prints nothing).
   - `CATS_KNOCK_OVER`: `src/engine/types.py:657` (an event member; stays), `tests/test_cats_server_smoke.py:261` (flipped, see below), `tests/test_mtg_seat_choices.py:171` (built with `model_construct`, so it still passes).
   - `YGO_SPECIAL_SUMMON`: `EventType` uses in `src/engine` and `src/cards/yugioh` and two Beyond Kamigawa tests (event members; stay); `modes/ygo.py:154`, `:183-184` (YGO-5); `session.py:67` (MTG-9).
   - `"DECLARE_ATTACKERS"`/`"DECLARE_BLOCKERS"` as request types: `session.py:873` (MTG-9); `tests/test_mtg_seat_choices.py:254` (flipped); `scripts/wet/wet_test.py:265-275`. That branch fires only when the legal actions list a `DECLARE_ATTACKERS`, which none has since MTG-5 made declarations a choice, so it is dead; name it for the Magic track and leave it. `frontend/src/pages/GameView.test.tsx:161` and the engine's `Step` and `EventType` members are step and event names; they stay.
   - `docs/games/cats.md:162` and `docs/strategy/cats.md:118` name `CATS_KNOCK_OVER`; CATS-9 deletes both documents in wave 6. Name them in your report.

   Any other hit stops that deletion; report it.
2. `models.py`: delete the `ActionType` members `DECLARE_ATTACKERS` (`:46`), `DECLARE_BLOCKERS` (`:47`), `YGO_SPECIAL_SUMMON` (`:74`) and `CATS_KNOCK_OVER` (`:111`), and the `GameStateResponse` fields `chain_links` (`:527`) and `minecraft_exposed_targets` (`:533`). Keep `PlayerActionRequest.attackers` and `.blockers` (`:179-180`).
3. `game.ts`: delete the `ActionType` members `:17`, `:18`, `:42` and `:71`, and the nine client-only Clankers names ("Scope"). Add the four server types the union lacks: `DEPTHS_DEPLOY_VESSEL`, `DEPTHS_SURFACE_VESSEL`, `DEPTHS_ATTACH` and `DEPTHS_CAST_SPELL`. Delete `GameState.chain_links` (`:412`), `GameState.minecraft_exposed_targets` (`:418`) and `CardData.oxygen` (`:185`). Keep `Step` whole.
4. The recorder: `_YGO_REQUEST` (`:359-362`) loses `"YGO_SPECIAL_SUMMON"`. The Yu-Gi-Oh! legal actions list no such type since YGO-4 (`git grep -n YGO_SPECIAL_SUMMON -- src/engine/yugioh_legal_actions.py` prints nothing), so the recording does not move.
5. `tests/test_minecraft_client_state.py:131` becomes `assert "minecraft_exposed_targets" not in session.get_client_state(p1.id).model_dump()`.
6. **Regression tests,** in `tests/server/test_srv3_wire.py`:
   - `game.ts`'s `ActionType` union, read from the `export type ActionType =` block, equals `{t.value for t in models.ActionType}`. It fails at the base (9 names only in `game.ts`; `DEPTHS_ATTACH`, `DEPTHS_CAST_SPELL`, `DEPTHS_DEPLOY_VESSEL` and `DEPTHS_SURFACE_VESSEL` only in `models.py`). Its failure message names each extra and each missing type.
   - For each deleted request type, building `PlayerActionRequest(action_type=<it>, player_id="p")` raises `pydantic.ValidationError`. At the base each is built.
   - `GameStateResponse.model_fields` holds neither `chain_links` nor `minecraft_exposed_targets`.

### Step 2. The `includes_game_log_in_state` hook

Delete the base method (`mode_adapter.py:320-322`) and its overrides: Pokémon `:704`, Yu-Gi-Oh! `:749`, Minecraft `:882`, SCP `:918`, `clankers.py:2073`, `depths.py:1729` and `finance.py:635`. Delete its flag in `mode_metrics.py`: the three expectation entries (`:27`, `:59`, `:87`) and the computed flag (`:146`). Delete the assertion at `tests/test_non_mtg_mode_health.py:47`. Grep first, as in step 1.1. Expected: no hit outside these lines (`src/server` reads it nowhere since SRV-2). `scripts/play/non_mtg_health_report.py` prints the report whole and names no flag.

### Step 3. The client's Depths types (`game.ts`)

Type what the server sends, and nothing it does not:

1. `CardData.depths_cost` (`:182`) becomes `{ tc?: number; sc?: number; either?: number; x?: 'T' | 'S' | 'either' }`. These are the keys of `charge_cost_fields` (`depths_mode.py:56-67`) and the values of `x_pool` (`depths.py:126`).
2. Each `depths_combat.attackers` row (`:433`) gains `power?: number`, `detected?: boolean`, `cost?: number` and `interceptors?: string[]`. Its `firing_band` may be null (`depths_turn.py:731`). These are the fields of `_combat_context` (`depths_turn.py:715-744`).
3. A type for `mode_state.depths_cards`, exported from `game.ts`: one entry per object id (`_card_entries`, `depths_mode.py:87-117`). An entry holds `play` (`'deploy' | 'mine' | 'cast' | 'attach' | null`), `default_band`, `target` (`{side: 'own' | 'opp' | 'any'; flagship: boolean; count: number; subtype?: string; bands?: string[]}`, `depths.py:918-923`), `attached_to`, `charges`, and `abilities` (`index`, `cost`, `text`, `targets`, `used`). Then a `DepthsModeState` with `depths_cards`. Suggested names: `DepthsCostData`, `DepthsTargetSpec`, `DepthsAbilityEntry`, `DepthsCardEntry`, `DepthsModeState`. Do not use `DepthsCost`, which `depths.tsx:107` exports.
4. `GameState.mode_state` (`:450`) keeps its type, `Record<string, unknown>`. Narrowing it would break `depths.test.tsx:539` and `:560`, which pass a `Record<string, unknown>` there (DEP-9's file).

`npx tsc --noEmit` is the proof. The board keeps its own copies until a Depths board unit adopts these. Name that in your report for the Depths track (DEP-9 cannot import them, since it does not see your change until the merge).

### Step 4. A taken move's line is written before the next push (`base.py`)

Today `submit_human_action` inserts a reporting engine's move lines only after its own wait ends (`:360-364`). The game loop's final push (`:229-232`) and the next prompt's push (`:275`) can run first. When the game ends there is no later push, and the recorder cancels its submission when the loop ends first (`snapshot_recorder.py:503-523`), so its end snapshot lacks the line too (MC-3).

1. `submit_human_action` records the move as pending on the session: its lines, `log_at` and the turn manager.
2. One helper settles a pending move:
   - it writes the lines at `log_at` when `human_action_result` is ok;
   - it drops them when the result is a refusal;
   - it leaves them pending while the result is still `None`.
3. `broadcast_state` calls the helper first, before its `on_state_change` check. So the final push, the next prompt's push, and a caller with no socket (the recorder, a test) all see the line.
4. `submit_human_action` calls the helper after its wait and then closes the move. If the answer is ok the lines are written; otherwise they are dropped. A late engine answer writes nothing, as today.
5. A turn manager without `human_action_result` keeps today's path: its lines are written at the submit (`:336-339`).
6. Every line is written once.

**Regression test,** `tests/server/test_srv3_move_log.py`. Use `new_match`, `wait_for_human_turn` and `ENDINGS` from `tests.server.test_mode_loop`, imported and not edited.

- Parametrize over Minecraft, Finance and Pokémon, and add a Depths ending of your own: empty the bot's library, then send `DEPTHS_END_TURN` (measured above: it ends the game). The Depths off-turn answer goes in through `monkeypatch.setitem(test_mode_loop._OFF_TURN_ANSWER, "depths", "DEPTHS_DETECT")`.
- **Read each case's lines from the move, never as text.** Wrap the mode adapter's `submit_human_action` (`base.py:296`, which each mode calls as `self.submit_human_action(session, request, action_dict, log)`) and keep the `log` the mode passed for the game-ending move. PKM-6, FIN-8 and DEP-9 rewrite these modes' logs from engine events in this wave and pass fewer request lines, or none; read from the move, each case holds on the merged head with no edit. At your head every case finds at least one line (at the base all four modes pass one: step 0's table).
- For each: the last state pushed to the person holds each of those lines exactly once, and the state built after the loop ends, with no socket set, holds each exactly once too.
- **A stub case no wave-5 unit changes:** a reporting turn manager whose one move ends the game, behind a mode that passes one line for it. The same two assertions. It fails at the base.
- Yu-Gi-Oh! is a guard case: it passes at the base and at your head.

The four lines measured at the base are in step 0's table.

### Step 5. The route answers in the engine's words, and lints clean (`match.py`)

1. `submit_action` returns the `message` that `session.handle_action` gave (`:1210-1214`), not "Action processed". A refusal's answer is unchanged.
2. Delete the unused `STANDARD_DECKS` and `get_deck` from the import at `:29`, and the unused local `total` at `:1064`. Grep first: `git grep -n -E "match_routes\.(STANDARD_DECKS|get_deck)\b" HEAD -- tests scripts src` prints nothing at `ce560a848`.
3. Keep the choice route's `to_jsonable_python` (`:8`; the wave-4 verifier's fix, `tests/server/test_choice_route.py`).

**Regression test,** in `tests/server/test_srv3_move_log.py`: through `submit_action` (the route function), a Minecraft End Turn that the engine takes answers `success=True, message="Turn ended"`. At the base it answers "Action processed".

### Step 6. Bot-against-bot decks (`match.py`, `bot_game.py`)

1. **The generator.** One function in `match.py`, which `bot_game.py` imports (it already imports `_spawn_ultra_subprocess` from there). Given the session, it returns a `random.Random`:
   - seeded by a string built from `state.rng_seed` (for example `f"decks:{seed}"`) when the seed is set. A string seed is hashed with SHA-512, so `PYTHONHASHSEED` does not move it.
   - else seeded by one `random.getrandbits(64)` from the global stream.

   It never calls `_get_rng`. Its docstring says both.
2. **Every bot-against-bot draw uses it, and nothing else changes in a human-against-bot match.**
   - `create_match` when `request.mode == "bot_vs_bot"`: Minecraft `:409`, Yu-Gi-Oh! `:428-429` (draw a key the request leaves out from `YGO_DECKS` in the route; leave `resolve_deck_key` to the human path), Pokémon `:466`, Hearthstone `:496`, Finance `:573`, Clankers `:611`, Cats `:666`, Depths `:703`, and Magic `:727`/`:734` (a deck the request names none for). In a human-against-bot match each of these lines keeps drawing from the global `random`, exactly as today.
   - `start_bot_game`: Yu-Gi-Oh! `:300-301`, Pokémon `:321`, SCP `:347-348`, Clankers `:367`/`:371`, Cats `:390`/`:394`, Finance `:418`/`:422`, Depths `:457`/`:461`, Hearthstone heroes `:515`/`:517`, and a Magic deck id that names no deck (`get_deck_cards`, `:163-174`). The SCP branch is SCP-8's in wave 6; its two draws are yours this wave.
3. **Each bot its own deck; nothing for the empty seat.** In a `create_match` `bot_vs_bot` match the first bot seat (`ai_id`) gets what the branch picks for the human seat today, and the second (`ai2_id`) what it picks for the AI seat. Nothing is dealt to `human_id`, which is `""` there (`:310`). Today's mapping:
   - Magic `:737` and `:742-743`: `ai_deck` to both bots, `player_deck` to `""`. Draw two different decks, as `bot_game.py`'s branches do with `k != b1_key`.
   - Minecraft `:417`, Pokémon `:477`, Finance `:581`: a deck to `""`. Pokémon's two bots also take the draws the other way round from this rule (`:481-483`).
   - Clankers `:620-622`, Cats `:676-679`, Depths `:715-717`: both bots take the second draw.
   - The Hearthstone variants (`:376-396`): both bots take `ai_class` (`:383`), and the deck goes to `""` (`:394-396`).

   Keep which request fields each branch honors today. Change only where a draw comes from and which seat it goes to.
4. **Regression tests,** `tests/server/test_srv3_deck_choice.py`:
   - For each branch of item 2 that draws, through both routes: with `rng_seed` set at session creation (wrap `session_manager.create_session` as the recorder does) and the global `random` seeded 1, 2 and 3 in turn, the three matches deal each seat the same deck. Compare the deck ids where the session records them, else each seat's library as a multiset of card names, and the heroes for Hearthstone. It fails at the base (step 0's `probe_deck_choice.py`).
   - For each `create_match` `bot_vs_bot` branch: no object is owned by `""`, `""` is not a key of `deck_card_defs_by_player`, and each bot seat's library is not empty. Where the request names no deck and the pool holds two or more, the two seats' decks differ. It fails at the base (`probe_phantom.py`, `probe_hs_variant.py`).
   - A guard: with no `rng_seed`, seeding the global `random` alone still replays a bot-against-bot match's decks (passes at the base and at your head).

### Step 7. A resurrected minion comes back as printed (`mode_adapter.py`)

`HearthstoneModeAdapter.on_leave_battlefield_to_hidden` (`:437-473`) resets a minion moving from the battlefield or the graveyard into the hand or the library (HS-6). Add one case: a minion moving from the graveyard to the battlefield is reset the same way (its damage, its keyword flags, its `pt_modifiers`, its characteristics from `card_def`, summoning sickness unless it has Charge). The hook runs before `zone.py` sets up the returning card's interceptors (`zone.py:525-536`), so its abilities register on the printed card. Update the base docstring (`:170-183`) and the override's comment to say which moves reset. Every other mode's hook is unchanged; Magic's base hook stays a no-op.

**Regression tests,** `tests/test_hearthstone_return_from_graveyard.py`, through the pipeline (HS-6's helpers in `tests/test_hearthstone_play.py` may be imported):

- A Chillwind Yeti given +3 Attack permanently, destroyed and returned by `RETURN_FROM_GRAVEYARD`, is a 4/5 with no `pt_modifiers` (HS-6's probe; 7 at the base).
- Heiter, Priest of the Goddess's Deathrattle, the served path, returns the lowest-cost friendly minion that died buffed, as printed. If Heiter needs the Frierenrift setup to fire, build it as the Frierenrift tests do.
- A minion with a printed keyword that lost it before dying, such as Divine Shield, comes back with it.
- A minion returned to the hand is still reset (HS-6's case; it passes at both).

### Step 8. The recorder answers what the engine takes, and plays every Depths card

1. **Choice answers** (`_play_future_mode`, `:543-550`). Answer with the first set, in a fixed order, that `choice.validate_selection` accepts:
   - sizes from `max(min_choices, 0)` to `max_choices`;
   - within a size, `itertools.combinations` of the option ids in option order;
   - at most a fixed number of tries, about 2,000.

   The first candidate is today's answer, so a choice whose first `min_choices` options are taken gets the same answer as today. If nothing within the limit is accepted (a `divide_allocation`, whose answers are dicts, among them), send today's answer and print why to stderr. `validate_selection` only reads the choice and calls the card's validator, which for Winternight Stories (`tarkir_dragonstorm.py:2504-2507`) is pure. Check that no other validator a recorded game meets has a side effect.
2. **The Depths person plays by `DEPTHS_PLAY_CARD`** (`_depths_move`, `:421-424`). Per hand card, in hand order, read the entry the person is sent in `mode_state.depths_cards`:
   - `deploy` and `mine`: no band (the server takes the printed band).
   - `cast` with a `target` spec: the first `count` objects on its side in the battlefield order the person is sent, the Flagship only when `flagship` is true.
   - `cast` without one: no target.
   - `attach`: the person's first Vessel, its Flagship last.
   - `play` None: skip the card.

   The off-turn answer (`DEPTHS_DETECT`) is unchanged. Today's deploys send the same engine action as before (`depths_mode.py:274-296`); only their log line may differ (`_log_line`, `:370`; DEP-7's report, line 131).
3. **The Depths end.** `ENDS` holds depths, so its recording must still reach game over within its cap (132, `:80`). If it does not, set the cap by T4's rule: the measured points plus half, at most 240, with the recording test under 20 s on this Mac. If the game needs more than 240 points, keep today's `_depths_move` out of your head and report the count and the point where the two games part.
4. **Regression tests,** `tests/server/test_srv3_recorder.py`:
   - The recorder's answer to a Winternight-shaped discard (a non-creature first, a creature later, Winternight's own validator) is accepted by `validate_selection`. Today's first-`min_choices` answer is refused.
   - The recorder's Depths person sends `DEPTHS_PLAY_CARD` for a Mine, an Action with a target, a Crew card and a Vessel, each with the band, target or host above.
   - The whole-recording proof is in "Proofs" item 6.

### Step 9. A log line's number appears once (`pipeline_log_line`, `base.py`)

The checker's decision (PLAN §4.13), from DEP-9's brief writer. `pipeline_log_line`'s damage and life lines put their number in the text and in `amount` (`base.py:141-160`), and the kit's `ActionLog` draws both, so Hearthstone's log (`hs.py:127`) shows each number twice. Magic's mode already writes it once, in the text (`modes/mtg.py`; `tests/test_mtg_session_w4.py:147-149`). Pass `amount=None` in those two lines, so the number is in the text only, and say so in the function's docstring.

**Regression test,** in `tests/server/test_srv3_move_log.py`: a Hearthstone `DAMAGE` and a `LIFE_CHANGE` through `pipeline_log_line` give a line whose number is in the text and whose `amount` is `None`. It fails at the base.

## Open items the planner gave this unit

Reproduce each at the base first and keep the output.

| Item | Found by | Step |
|---|---|---|
| §4.8 item 7: `ActionType.CATS_KNOCK_OVER` and `game.ts:71` remain | CATS-3 | 0.7, 1 |
| §4.8 item 40: the Ultra prompt names the dead `chain_links` (the field half; YGO-3 did the prompt) | SRV-2 | 0.7, 1 |
| §4.9 item 92: `oxygen` in `game.ts` | DEP-3 | 1 |
| §4.9 item 124: `includes_game_log_in_state` is read by nothing but metrics | SRV-2 | 2 |
| §4.10 item 89: `depths_combat`'s type lacks four fields | DEP-5 | 3 |
| §4.10 item 106: `test_minecraft_client_state.py:131` asserts the dead field | MC-3 | 1 |
| §4.10 item 108: a game-ending move's line comes after the final push | MC-3, FIN-4 | 0.6, 4 |
| §4.10 item 109: the move route answers "Action processed" | MC-3 | 5 |
| §4.10 item 111 and §4.12 item 98: ruff F in `match.py` (3) | YGO-3, the wave-4 closing | 0.5, 5 |
| §4.11, YGO-4: the `YGO_SPECIAL_SUMMON` request type (`models.py`, `game.ts`, the recorder) | YGO-4 | 1 |
| §4.12 item 14: the bot-against-bot deck choice draws from the global `random` | CATS-5 | 0.6, 6 |
| §4.12 item 21: a resurrected Hearthstone minion keeps its buffs | HS-6 | 0.6, 7 |
| §4.12 item 89: `DECLARE_ATTACKERS`/`DECLARE_BLOCKERS` (the two types only; the fields stay) | MTG-7 | 1 |
| §4.12 item 90: `game.ts` lacks the Depths action and cost types | DEP-7 | 1, 3 |
| §4.12 item 92: the recorder answers a choice with its first `min_choices` options | MTG-7 | 0.2, 8 |
| §4.12 item 93: the recorder's Depths person sends `DEPTHS_DEPLOY_VESSEL` for every card | DEP-7 | 0.2, 8 |
| Added by the checker: `pipeline_log_line` writes a number in the text and in `amount` | DEP-9's brief writer | 9 |
| Added: each bot its own deck, none for the empty seat | this brief | 0.6, 6 |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head:** steps 1, 4, 5, 6, 7, 8 and 9. Use PLAN §4.2: `git diff <base>..HEAD -- <the step's source files> | git apply -R`, run the tests, then `git checkout -- <those files>`. A run with `PYTHONPATH=<hd-bots>` is not a base run. Paste both runs per step.
2. **Nothing names a deleted thing:** step 1.1's greps and step 2's grep at your head print only the expected hits listed there.
3. **The client:** with step 0.4's config, `npx tsc --noEmit` exits 0, and `npx vitest run --config <scratch config> --minWorkers 1 --maxWorkers 2` gives the base's file and test counts, all passed. `npm run build -- --outDir <scratch>/dist --emptyOutDir` exits 0. The `.vite` mtimes are unchanged.
4. **The server imports:** `python3 -c "import src.server.main"` exits 0.
5. **Lint:** `ruff check --select F --output-format concise` gives `routes/match.py` 0, and no finding in any other file you changed or added.
6. **The recordings,** as "Recordings" says: every difference named. Two counts must hold. The Magic recording's stderr holds no `Discard two cards, or one creature card` refusal (18 at the base). The Depths recording logs an accepted Mine, Action, Crew or Weapon play (a "laid a mine.", "cast" or "attached" line) and its stderr holds no `Card is not a Vessel`.
7. **The Depths event log is unchanged:** `tests/test_depths_event_log_unchanged.py` passes.
8. **The step-0 test files** pass at your head, except the ids under "Tests your change flips".
9. **`ci_quick.sh`:** `scripts/ci_quick.sh --base <wave-5 base> --plan` escalates to `full`, since you edit shared files. It cannot exit 0 while the base's failures stand (PLAN §4.2), so suite_diff (item 10) is the proof.
10. **suite_diff** (PLAN §2.1). The run's prompt names the wave's base files, made at the wave-5 base. Make your head's files the same way they were made, after your last commit. Then run `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. Each difference must be one of these:
    - your new ids, all passed;
    - the ids under "Tests your change flips";
    - anything else, named with its cause.

    Rerun each other differing id twice at the base and twice at your head. One whose outcome changes between runs of one commit is flaky: list it, and it does not count.

## What must not change

- Every human-against-bot match's deck choice, and so every recorded game, except as "Recordings" names.
- How each game plays, except a bot-against-bot match's decks and a Hearthstone minion back from the graveyard.
- A refused move's answer, and when a refused move writes nothing.
- The answer contract: `(ok, reason)` from the engine; "The game did not take the move" when a reporting engine stored nothing; "Action accepted" from one that does not report.
- `PlayerActionRequest.attackers` and `.blockers`; `game.ts`'s `Step`; `GameState.mode_state`'s type.
- HS-6's reset of a minion bound for the hand or the library; Finance's own `on_leave_battlefield_to_hidden` (`finance.py:661`); Magic's no-op hook.
- The recorder's command line, its id rule (`seed_ids`, which `tests/test_depths_event_log_unchanged.py` imports), its constructed states and its guards (`ENDS`, `SHOWN_CHOICES`). The only exceptions are step 8's answers and moves, and a Depths cap step 8.3 raises.
- The choice route's serialization (`to_jsonable_python`).

## Recordings

This unit changes what every mode sends, so every recording changes on purpose (PLAN §4.2).

1. After each step that touches a source file or the recorder, record the ten modes to scratch (`--out`), and walk the SCP corpus seeds to scratch (`python3 -m tests.play.walk scp --seed 61 --seed 4 --seed 45 --seed 5 --out <scratch>/corpus-scp`).
2. Compare each with step 0's file. First drop `chain_links` and `minecraft_exposed_targets` from every snapshot of the base file: every snapshot of every mode loses those two keys, and nothing else should explain a difference. Then group every remaining differing path, and name each with its cause and step. Expected, a guess to check:
   - **Minecraft, Finance, Pokémon, Depths (step 4):** only the `end` snapshot changes, gaining the last move's line where the recorded game ends on a person's move. Mid-game snapshots already held their lines, because the recorder waits for each submit.
   - **Magic (step 8.1):** from the first Winternight Stories discard on, the person discards and play goes on differently.
   - **Depths (step 8.2):** from the person's first non-Vessel card on, and the end may move.
   - **Hearthstone (steps 7 and 9):** every damage and life line's `amount` becomes null (step 9), and nothing else beyond the two keys unless the recorded game returns a minion from the graveyard.
   - **Cats, Clankers, SCP, Yu-Gi-Oh!:** nothing beyond the two keys.
   - **The SCP corpus:** each of the four files loses the two keys in every state, and nothing else.
   - **Bot-against-bot (step 6):** no recording plays one.
3. Record each mode twice at your head; the two are byte-identical.
4. Do not commit a recording or a corpus, and never run `--write`. List every recording id and the four SCP corpus ids as changed on purpose. The wave's integration re-records and re-walks on the merged head. There, CATS-8, DEP-9 and FIN-8 commit their first corpora, made at heads without this change, so those corpora lose the two keys at the integration too. Say so in your report.

## Tests your change flips

These are in files you do not own. Do not edit them. Name each in your report with its cause and the expectation it should now hold; the wave's integration applies them (PLAN §4.2).

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[<mode>]`, all ten: "Recordings".
- `tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[61]`, `[4]`, `[45]`, `[5]`: the two keys.
- `tests/test_cats_server_smoke.py::test_knock_over_request_is_refused_and_changes_nothing`. It builds `PlayerActionRequest(action_type="CATS_KNOCK_OVER")`, which now raises `ValidationError`. Suggested expectation: build the request with `model_construct`, as `tests/test_mtg_seat_choices.py:171` does, so it still proves the mode refuses an unknown type and changes nothing.
- `tests/test_mtg_seat_choices.py::test_combat_declarations_through_action_point_to_the_choice`. Its `_act` builds the two deleted types (`ValidationError`), and MTG-9 deletes the refusal it asserts. The integration deletes it (the checker's decision): `test_srv3_wire.py` holds the model's refusal of both types.
- `tests/test_minecraft_tcg.py::test_create_match_minecraft_bot_random_pool_includes_expansion_starters`. It forces the bot decks by patching the module's `random.shuffle`, which the match's generator no longer calls. The file is MC-5's this wave, so the integration applies the expectation after both merge. Suggested expectation: patch `random.Random.shuffle` with the same forcing function, taking `self`; or set `rng_seed` at session creation to a seed you find that deals Trial Chambers to the first bot and Tamed Trails to the second, and name it.
- Any other id suite_diff shows changing, with its cause.

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit the coordinator names: wave 4 merged on `hd-bots`, `ce560a848`, where this brief's line numbers were read. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base or planted-fault run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Keep no compatibility alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process. Vitest through a linked `node_modules` sets its own `cacheDir`, and passes `--minWorkers` with `--maxWorkers` (PLAN §4.2). Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`).
- **Deleting a name.** Grep the HEAD tree first, as step 1.1 does. A hit in a file you do not own stops that deletion unless this brief names it.
- **A tool names no generated path** (PLAN §4.2). A comment or doc line you write names only tracked paths.
- **suite_diff on one machine.** Compare a Linux run only with a Linux run, and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Keep scratch files, XML, recordings and walks in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Step 0's reproductions, and the probe table filled in again at your head.
- The wire as built: the `ActionType` lists of `models.py` and `game.ts` (they are equal), the deleted fields, and the Depths types with their names.
- The log fix as built: the helper's name, where it is called, and the pending move's lifetime.
- The deck generator as built: its signature, its seed rule, and per branch of step 6 which seat gets which draw.
- The Hearthstone reset as built: which moves reset.
- The recorder as built: the answer search and its limit, the Depths person's requests, and the Depths cap if it moved.
- Every recording difference, per mode, with its cause and step; the SCP corpus differences.
- Every test id added, deleted or changed in outcome, with the reason; the "Tests your change flips" list with each new expectation.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each with its next owner. Include:
  - the Depths board's local types (`depths.tsx:102-142`), which can import step 3's (the Depths track);
  - `scripts/wet/wet_test.py:265-275`, a dead `DECLARE_ATTACKERS` branch (the Magic track);
  - `docs/games/cats.md:162` and `docs/strategy/cats.md:118` (CATS-9);
  - the human-against-bot deck draws left on the global `random`: Pokémon `:466` (the person has no deck choice), Hearthstone `:496`, Yu-Gi-Oh! `:428-429`, Magic `:727`/`:734` (PKM-10 and the tracks that own those decks);
  - anything PKM-6, DEP-9 or FIN-8 must know about step 4's contract: a move's lines passed as `log` are written when the engine answers ok, before the next push.
