# PKM-7: The Pokémon board on the kit, the coin that decides who goes first, the Energy a move discards, and the loss a deck-out writes

Wave 6, an early unit: cut from `hd-bots` at the wave's base, `910384974` (wave 5 merged with its closing and its landing). Needs PKM-5 and PKM-6 (wave 5: evolution stacks, the SV pool, every Pokémon event in the event log, and the log written from those events), FE-1 and FE-4 (the client kit and its log cap), PLAY-1 (the seeded walk and the corpus), all merged at `910384974`. Runs beside every other early unit; no early unit shares a file with it (the planner's disjointness check). Two late units wait for it: PKM-8 (this wave: the port, which lists the Energy a move discards as this unit makes it a field of the move) and FE-5 (this wave: the concede in six views, `PKMGameView.tsx` among them). Later units that build on it: PKM-9 (W7, the bar and the swap), PKM-10 (W8, decks), PKM-11 (W9, the wiki and the introduction), BROWSER-pkm (W10). Plan: `docs/draft-door/PLAN.md` §4.7 row PKM-7; §4.14 items 1, 11, 17 and 39; §3.1 Pokémon row; §3.2; §3.3; §4.2; §4.3 rows `src/engine/mode_adapter.py`, the kit, `frontend/src/pages/GameView.tsx`, `tests/server/snapshot_recorder.py`. Brief written 2026-12-15. Every line number below was read at `910384974`.

## Goal

The owner asked for far less text on screen, flavor only on a right-click, what happens in a game made clear, and the breaks a player meets fixed. A person playing Pokémon today (`pokemon.play.md`, `pokemon.md` §6) meets:

- **The coin is ignored.** The log reads "AI Opponent goes first." and then "Turn 1: Human." The person always plays turn 1, and when the coin chose the bot the person is not held by the first turn's rules (no draw, no Supporter, no attack): those rules are applied to the bot's id (play note break 7, PKM-6's report).
- **Attacks look free and evolutions land anywhere.** Every attack button is always enabled, and dragging a Stage 1 lights every Pokémon in play. The server refuses with a reason now (PKM-3), but the board shows none until the click.
- **The board says too much and shows too little.** A Trainer in hand prints its whole rules text in 7 px type (Rare Candy 37 words). An Active prints 13-14 words. A benched Pokémon shows no Energy. HP is the printed maximum with a badge of counters over it. The hover panel opens the rules on every mouse-over; right-click pins it, and the pin does not clear.
- **The bot's turn is still a jump.** Since PKM-6 the log holds the bot's lines, but the log is a sidebar tab, and nothing steps through the bot's turn or lights the acting card.
- **The engine picks for the person.** Which Energy Ember, Twin Cannons or a retreat discards is chosen by `select_energy_for_cost`. A deck search's options (Nest Ball, Ultra Ball) and a Rare Candy pair draw as rows of text, not faces.
- **Silent events.** A Burn's checkup flip, the status it removes, and a deck-out's loss write no log line. A move sent while the person's own choice is open answers "No pending action expected".
- **Controls below the fold.** At 1440×900 the attack buttons and End Turn sit below the first screen; at 1024×768 the hand does too.

This unit fixes the engine and the server sides first, then redraws the board on the kit (`frontend/src/components/draft/`), adds Pokémon's seeded walk and commits the first Pokémon corpus. As `mode_adapter.py`'s owner this wave it also fixes one rule Magic meets: a draw from an empty library loses with no event, so nothing names the cause.

What a person sees when it is done:

- **The coin decides.** When it picks the bot, the bot plays turn 1 under the first turn's rules, and the person plays turn 2 and draws.
- **One banner line** above the board says whose move it is and what to do: "Your turn", "Bot's turn", "Choose your new Active", "Choose a target".
- **Attack buttons** are enabled only when the attack is legal, and each shows its damage against the opposing Active after Weakness. A disabled one shows the engine's reason on hover ("Charmander needs more Energy for Ember.").
- **A Stage 1 or Stage 2 lights only the Pokémon it can evolve.** Energy lights only legal holders; a Trainer lights only when it can be played.
- **A refused move** shows the engine's reason at the control (the kit's `RefusalNote`), not a toast.
- **Faces at rest**: name, HP left as a number, type and Weakness as icons, Energy pips (on the Bench too), status icons. A Trainer in hand shows its name and its kind (Item, Supporter, Stadium, Tool) and no rules text. At most 8 words a face.
- **Hover** shows the rules text in a tooltip. **Right-click** (long-press on touch) opens the kit's `Inspector` with the full text and the current numbers; Escape and a click outside close it.
- **The bot's turn plays back** line by line (about 400 ms each, skippable), each line lighting its card, with damage floaters on the Active and the Bench.
- **The log** of both seats is on the board, its last 6 lines at rest.
- **A move that discards Energy** asks which, when the choice changes anything: a Pokémon holding a Fire and a Water that retreats for 1 asks which one goes.
- **A deck search, Ultra Ball's discards and a Rare Candy pair** draw their options as card faces.
- **The log** names a Burn's flip and whether the Burn ended, and a loss by deck-out ("AI Opponent could not draw.").
- **The hand and the primary buttons** sit inside the first screen at 1024×768 and 1440×900 (checked by structure here; measured in BROWSER-pkm).

What does not change: the person's end box (`PKMEndOverlay`, PKM-1's: it names the cause and has Rematch, Back and Escape; FE-5 adds the conceded end after this unit), the Concede button and `handleConcede` (FE-5's this wave), the client's request types, the bot (PKM-8 and PKM-9), the decks (PKM-10).

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`, `docs/design/brand.md`.
- PLAN:
  - §3.1 the Pokémon row; §3.2 (the rule for text) whole; §3.3 (what makes a game legible) items 1 to 7.
  - §1.3, the bullets on `Action` ("Targets, modes, placements and X are fields of the action, never a later prompt") and `legal` (disabled actions with their reason, which the client reads).
  - §4.2: "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Walks of a game whose loop runs in `/start`'s task", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "Proof greps".
  - §4.3 rows: `src/engine/mode_adapter.py` (yours this wave), the kit (FE-5's this wave), `frontend/src/types/game.ts` and `src/server/models.py` (HS-8's this wave), `frontend/src/pages/GameView.tsx` (FE-5 after you, in `PKMGameView.tsx` too), `tests/server/snapshot_recorder.py` (HS-8's; your patch goes in your report), `tests/fixtures/corpus/<game>/`.
  - §4.7 rows PKM-7 to PKM-11; §4.14 items 1, 11, 17, 39 and the bullets after its table ("The kit", "`mode_adapter.py`", "Recordings").
- `docs/draft-door/games/pokemon.md`: §6 "What a player meets" (lines 398-513), §7 U10 and U11 (lines 589-607). `docs/draft-door/games/pokemon.play.md`: "The first minute", "Breaks" (lines 50-144), "What is not clear" (lines 146-193), "Text" (lines 195-223).
- Reports:
  - `wave-5/reports/PKM-6.md`, whole: the lines as built, the icon keys this unit maps, and "Breaks for others" (the coin, the panel's icon reading).
  - `wave-5/reports/PKM-5.md`: "The event contract as built" and "Breaks for others" (the Stadium's use, the Energy pick, the discard view, Artazon's text).
  - `wave-5/reports/INTEGRATION.md`: "Breaks for others", the **Pokémon** bullets; the Closing's "The recordings", row pokemon.
  - `wave-4/reports/PKM-4.md`: "The data shape as built" and "Breaks for others".
  - `wave-5/reports/CATS-8.md` ("The board as built", "The words", "The walk") and `wave-5/reports/FIN-8.md` ("As built": the walk of a game whose loop runs in `/start`'s task; "The client"): your two models.
  - `wave-4/reports/PLAY-1.md`: "As built" and the section on what a board unit writes to add its game. `wave-2/reports/FE-1.md`: the components and the notes for board units.
  - `wave-5/reports/MTG-9.md`, "Breaks for others": the empty-library loss with no event.
- The code at `910384974`:
  - `src/engine/mode_adapter.py`: the base `handle_empty_library_draw` `:151-164`; `delegates_start_to_session` `:269-276` and `skips_turn_order_setup` `:278-283`; `PokemonModeAdapter` `:671-708`; `YugiohModeAdapter` `:743-747` (it has both hooks). `src/engine/game.py:905-925` (`start_game`). `src/engine/pipeline/handlers/draw.py:41-52` (the empty-library branch: a non-empty answer `continue`s the loop for the next card), `src/engine/pipeline/handlers/misc.py:9-13` (`PLAYER_LOSES`'s handler sets `has_lost`). `src/engine/game.py:415-430` (a life loss's `PLAYER_LOSES`, reason `'life'`).
  - `src/engine/pokemon_turn.py`: `setup_game` `:94-158` (the coin `:135-147`), `run_turn` `:160-223`, `_run_draw_phase` `:225-257` (the deck-out `:239-246`, returned and never emitted), `_retreat` `:577-651` (the engine's pick `:617-622`), `_emit` `:973-978`, `_run_checkup` `:710-713`.
  - `src/engine/pokemon_combat.py`: `declare_attack` `:97-197` (the discard `:180-186`).
  - `src/engine/pokemon_energy.py`: `can_pay_cost` `:104-133`, `select_energy_for_cost` `:135-178`, `discard_energy` `:180-208`.
  - `src/engine/pokemon_status.py`: `remove_status` `:66-82`, `run_checkup` `:102-197` (the Burn flip `:151-160`, returned and never emitted; the Paralysis removal `:179-195`).
  - `src/engine/pokemon_legal_actions.py`: `_attack_refusal` `:224-240`, `_retreat_refusal` `:243-259`, `refusal_reason` `:373-386`, `legal_pokemon_actions` `:407-493`, `apply_pokemon_action` `:499-534`.
  - `src/cards/pokemon/sv_starter.py`: Ember `:811-812`, Twin Cannons `:921-922` (their `discard_cost`); `make_fire_deck` `:1344` and `make_water_deck` `:1370` (22 Energy of one type each).
  - `src/server/modes/pkm.py`, whole (334 lines): `handle_action` `:133-213`, `log_line` `:217-232`, `serialize_card` `:236-295` (`ability_text` `:265-269`), `client_fields` `:299-334`. `src/server/modes/pkm_log.py`, whole (347 lines). `src/server/session.py:884-888` (Magic's "Choose first: <prompt>", the model) and `:61-64` (`_PKM_ACTION_TYPES`, which has no `PKM_USE_STADIUM`). `src/server/modes/base.py:336-372` (`submit_human_action`; "No pending action expected" `:372`). `src/server/modes/mtg.py:53-110` (`MTGModeAdapter.log_line`). `src/server/modes/depths_mode.py:171-205`, `:537-544` (Depths' loss line).
  - The kit, whole: `ActionLog.tsx` (`icons` prop `:71`, merged `:158`), `TurnBanner.tsx`, `RefusalNote.tsx` (`useRefusal`, `DisabledReason`), `Inspector.tsx` (`useInspector`, `Inspector`), `KeywordTip.tsx`, `index.ts`; `frontend/src/test/wordsAtRest.ts` (`checkAtRest`, `WORD_BUDGETS`).
  - The Pokémon client: `pages/PKMGameView.tsx` (363 lines; the sidebar `:234-345`, the toast `:219-231`, `handleConcede` `:104-114`), `components/game/PKMGameBoard.tsx` (912; the drop targets `:80-108`, the shared floaters hook `:325`, `useCardInspector` `:328`, the hover store `:331-332`, `handleHandCardClick` `:416-...`, `PKMTurnBanner` `:638`, `PKMCardDetailPanel` `:645`, `PKMActionBar` `:871`, `PKMChoiceModal` `:885`, `PKMDiscardModal` `:901`), `PKMActionBar.tsx` (attacks `:45-67`, always enabled), `PKMCard.tsx` (the Trainer face's rules text `:245-247`; the damage badges `:313`, `:420`, `:542`), `PKMChoiceModal.tsx` (an option not in `cards` is a text row, `:30-39`, `:143-160`), `PKMDiscardModal.tsx`, `PKMGameLog.tsx`, `PKMTurnBanner.tsx`, `PKMCardDetailPanel.tsx`, `hooks/usePokemonGame.ts` (the senders `:73-118`; `targets` `:47-57`), `hooks/useBattlefieldEvents.ts:104-133` (shared; it reads `gameState.battlefield`, where no Pokémon is).
  - Walk models: `tests/play/walk.py` (`Offer` `:113`, `GameWalk` `:123`, `waits_on_person` `:404`), `tests/play/test_walk_finance.py` and `tests/play/test_walk_depths.py` (games whose loop runs in `/start`'s task), `frontend/src/test/corpus/cats.test.tsx` and `finance.test.tsx`.

## Files you own

From the plan's row:

- Pokémon frontend files: `frontend/src/pages/PKMGameView.tsx` (not `handleConcede`, below), `frontend/src/pages/PKMGameView.test.tsx`, `frontend/src/hooks/usePokemonGame.ts` (+test), `frontend/src/components/game/PKM*.tsx` (+tests), and new test files beside them.
- `src/server/modes/pkm.py`, `src/server/modes/pkm_log.py`.
- `src/engine/mode_adapter.py`: `PokemonModeAdapter`'s turn order, and the base `handle_empty_library_draw`. Nothing else in it.
- `src/engine/pokemon_turn.py`, `pokemon_combat.py`, `pokemon_energy.py`, `pokemon_status.py`, `pokemon_legal_actions.py`: the Energy choice and the emits.
- `tests/test_pokemon_*.py` (new ones and the ones your change flips), `tests/play/test_walk_pokemon.py` (new), `frontend/src/test/corpus/pokemon.test.tsx` (new), `tests/fixtures/corpus/pokemon/` (new: you create the folder and commit its first corpus, PLAN §4.2).

Beyond the row (see "Scope against the plan's row"):

- New `tests/test_mtg_empty_library_loss.py` (Step 2's Magic regression test; `tests/conftest.py` gives it to mtg, and no wave-6 unit holds it).
- `src/server/modes/mtg.py`: one branch of `MTGModeAdapter.log_line`, the line a `PLAYER_LOSES` writes. Granted by the checker (2026-12-15): no other wave-6 unit holds the file (PLAN §4.3).
- Your report: `docs/draft-door/wave-6/reports/PKM-7.md`.

## Scope against the plan's row

- **The Stadium's use goes through `PKM_USE_ABILITY`.** The row asks for a `PKM_USE_STADIUM` mapping in `pkm.py`. A request of that type cannot reach `pkm.py`: `ActionType` (`models.py:53-59`) and `game.ts` (`:22-28`) do not have it, and `session._PKM_ACTION_TYPES` (`session.py:61-64`) does not route it. Those are HS-8's files this wave and `session.py` is no unit's. So a person's Stadium use is sent as `PKM_USE_ABILITY` whose `source_id` is the Stadium in play, and `pkm.py` maps it to `{"action_type": "PKM_USE_STADIUM"}`. Artazon is in no served deck yet (PKM-10), so no served game sends it.
- **The Energy choice is a field of the move, sent in the request's second target group.** `PlayerActionRequest` already carries `targets: list[list[str]]`; Pokémon reads only `targets[0]` (the attack index, the retreat's Benched Pokémon). The Energy a move discards goes in `targets[1]`, so no request type changes.
- **The served decks never make the Energy choice matter.** The Fire deck holds 22 Fire Energy and the Water deck 22 Water Energy (`sv_starter.py:1366`, `:1392`), so every served game and the Pokémon recording play as before on this point. The choice is proved on constructed positions.
- **The search options' faces.** A Nest Ball or Ultra Ball option is a card in the library, which the client state does not send, so `PKMChoiceModal` draws it as a text row. `client_fields` sends, for the viewer's own open choice only, each option's card as a face (`mode_state.choice_cards`, name yours). A card the searching seat sees while it searches is the seat's to see; the other seat gets nothing.
- **The Magic loss line.** The row's regression test asks that a Magic seat that draws from an empty library "ends the game with a line naming the cause". The base handler's `PLAYER_LOSES` names the cause in the event log, which this unit owns. A line in the person's game log also needs `MTGModeAdapter.log_line` to write one for `PLAYER_LOSES` (it writes none today, `modes/mtg.py:53-110`). `mtg.py` is granted for that branch (the checker, 2026-12-15): write it (one line per `PLAYER_LOSES`, life and empty library both).
- **The end box stays `PKMEndOverlay`.** It names the cause and has Rematch, Back to Draft and Escape (PKM-1). FE-5, after this unit, shows the conceded end in the views whose end panels are their own, Pokémon's among them. Make the board behind it `inert` and `aria-hidden` while it shows (§3.3 item 5), and change nothing else in it.
- **The floaters without the shared hook.** `useBattlefieldEvents` (`hooks/useBattlefieldEvents.ts`) is shared with Hearthstone, Yu-Gi-Oh! and Magic, and reads `gameState.battlefield`, which holds no Pokémon. Do not edit it. Feed it, from the board, a memoized state whose `battlefield` is both seats' Active and Bench cards, or drive the floaters from the log's `onStep`; say which.
- **Size.** The row is large: five engine fixes, the server, the board, the walk and the corpus. The steps are ordered so each commit is a usable milestone, engine and server first. If the unit runs long, the report names the steps left; do not cut a proof to finish.

## Decided by the coordinator

These are PLAN's decisions of 2026-12-15 (§4.3, §4.5, §4.14); they override anything else in this brief.

- **The concede is FE-5's.** Leave `handleConcede` and the Concede button as they are; FE-5 is cut after you merge and edits them in your view.
- **The kit is FE-5's this wave.** Use it; edit none of it. A board's own log icons go through `ActionLog`'s `icons` prop. A kit change you need goes in your report. Known kit faults FE-5 fixes after you: `KeywordTip` renders an `<a>`, so do not put one inside a face that is a `<button>` (put the glossary link in the tooltip or the inspector); a disabled face's `DisabledReason` tooltip and its rules tooltip show together (accept it; FE-5 fixes the kit after you, and writes any patch your board needs for the wave's integration).
- **The recorder is HS-8's.** A recorder change you need is written in your report as a patch, proved on a scratch copy, and the wave's integration applies it.
- **The base empty-library loss is yours**, as `mode_adapter.py`'s owner (the plan's custom: SRV-3 took a Hearthstone rule in wave 5 as that file's owner). Name every Magic, Yu-Gi-Oh!, Minecraft, SCP or Depths test it flips (§4.2).

## Do not touch

- The kit (`frontend/src/components/draft/*`), `frontend/src/test/wordsAtRest.ts`, `frontend/src/components/brand/*`, `hooks/useBattlefieldEvents.ts`, `hooks/useCardPreview.ts`, `components/game/shared/*` (all shared; your board stops using the last two).
- `frontend/src/types/game.ts`, `src/server/models.py` (HS-8), `src/server/session.py`, `src/server/modes/base.py`, `src/server/routes/*`.
- `handleConcede` and the Concede button in `PKMGameView.tsx` (FE-5).
- `frontend/src/draft/pokemon.ts`, `frontend/src/data/rulesSheets/pokemon.md` (PKM-10, PKM-11); `IntroScreens` (PKM-11 mounts it).
- `src/ai/**` (PKM-8, PKM-9), `src/cards/pokemon/**` (PKM-10), `tests/ai/pokemon/*` (PKM-8; see "Puzzle files" under Recordings), `scripts/play/pokemon_codex_match.py` (PKM-9).
- Every other mode adapter class in `mode_adapter.py`, and every other mode's server file (`modes/ygo.py` is YGO-6's, `modes/mc.py` MC-9's, `depths_mode.py` DEP-10's this wave).
- `tests/server/*`, `tests/fixtures/client_state/*`, `tests/fixtures/depths/*`, every other game's corpus, `CLAUDE.md`.

## Change

Paths: `<run scratch>` is the run's scratch folder, whose full path the run's prompt gives; `<scratch>` is your folder in it, `hd/w6/PKM-7/`, with your `notes.md`. Do the steps in this order and commit each green step on its own.

### Step 0. Reproduce at the base (no commit)

1. Python sets, kept for comparison (`PYTHONPATH=.`): set A `python3 -m pytest -q -p no:cacheprovider tests/test_pokemon*.py tests/cards/pokemon tests/ai/pokemon tests/play` ; set B `python3 -m pytest -q -p no:cacheprovider tests/server tests/test_mtg_engine_rules*.py tests/ai/mtg/test_port.py tests/test_depths_event_log_unchanged.py tests/test_yugioh_server_path.py tests/test_minecraft_client_state.py tests/test_scp_server.py`. `scripts/ci_quick.sh --base 910384974 pokemon`: keep its last lines.
2. Record to scratch, each with `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder <mode> --out <scratch>/<mode>.base.json`, for `pokemon`, `mtg`, `yugioh`, `minecraft`, `scp` and `depths`. Each must equal its committed fixture.
3. The client, from `frontend/`, with a scratch `cacheDir` config (FE-1's report): `npx vitest run --config <scratch>/vitest.config.ts --minWorkers=1 --maxWorkers=2 src/components/game src/pages src/hooks src/components/draft src/test`, then `npx tsc --noEmit`. Keep both.
4. `ruff check --isolated --select F --output-format concise` on each Python file you will edit: keep the counts.
5. Reproduce each open item (the table below) with a probe of your own in `<scratch>`, run at `nice -n 19`. Expect:

   | Probe | At `910384974` |
   |---|---|
   | served matches through `tests.server.test_mode_loop.new_match("pokemon")`, seeds 1-8: the `PKM_SETUP` event's `first_player` against the seat of the first `TURN_START` | they differ whenever the coin picks the bot (PKM-6 saw seeds 7 and 8) |
   | a Charmander holding a Fire and a Water Energy uses Ember; a Pokémon holding both retreats for 1 | the engine discards the first attached, chosen by `select_energy_for_cost`; the legal list offers one attack and one retreat per target, with no Energy named |
   | a Burned Active at the checkup, the RNG set so the flip is heads | `PKM_CHECKUP_BURN` is in `state.event_log`; the `PKM_COIN_FLIP` (`reason: "burn_cure"`) and the `PKM_REMOVE_STATUS` are returned by `run_checkup` and are not; the game log has no line for either |
   | a Paralyzed Active past its turn, at the checkup | `PKM_REMOVE_STATUS` returned, not in the event log |
   | a seat with an empty library at its draw | `PLAYER_LOSES` (`reason: "deck_out"`) returned by `_run_draw_phase`, not in the event log; no line |
   | a Magic game (`Game(mode="mtg")`) whose seat draws from an empty library | `has_lost` set; no `PLAYER_LOSES` in the event log |
   | a person's move sent while their own choice is open (`/action` during Nest Ball's target choice) | "No pending action expected" |
   | `serialize_card` on Artazon in play | `ability_text` repeats the card's text |
   | the person's Nest Ball choice through `client_fields` | its options' ids are not among any card the state sends |
   | the PKM panel's icon (`gameLogShared.iconForEvent`) for `setup`, `prize`, `status`, `coin_flip`, `switch`, `promote`, `opening`, `mulligan`, `reveal`, `checkup` | "set" for `setup`; the default glyph for the other nine |

### Step 1. The coin decides who goes first (`src/engine/mode_adapter.py`)

1. `PokemonModeAdapter` (`:671-708`) gains `skips_turn_order_setup` returning True, as `YugiohModeAdapter` has (`:746-747`). `Game.start_game` (`game.py:905-925`) then returns before `set_turn_order(player_ids)`, which today replaces the order `setup_game` set from the coin (`pokemon_turn.py:135-139`). Check that nothing else `start_game` did for Pokémon is lost: `delegates_start_to_session` returned right after `set_turn_order`. Fix the docstrings of both hooks (`:269-283`) to say what is true.
2. Find every path that sets up a Pokémon game and then calls `Game.start_game` (the server; any script or test) and check that each keeps the coin's order.
3. **Regression test** (`tests/test_pokemon_first_player.py`, name yours): a served match whose coin gives the bot the first turn plays the bot's turn 1 first: its first `TURN_START` is the bot's, the bot draws no card on it and plays no Supporter and no attack, and the person's first turn is turn 2, on which the person draws. A seed whose coin gives the person turn 1 plays the person first. It fails at the base on its assertion.
4. Every served Pokémon game whose coin picks the bot now plays differently: the recording changes (below). Tests under `tests/server/` that assume the person plays first are not yours: name each one your change flips, with the expectation it should hold (§4.2).

### Step 2. An empty-library loss names its cause (`mode_adapter.py`'s base handler)

1. The base `handle_empty_library_draw` (`:151-164`) returns `[Event(PLAYER_LOSES, {"player": <id>, "reason": "empty library"})]` when it sets `has_lost` for this draw, and `[]` when `state.empty_library_draw_loses` is false or the player had already lost. The draw handler `continue`s its loop after a non-empty answer (`draw.py:47-50`), so returning the event only on the draw that sets `has_lost` is what keeps a three-card draw from writing three losses. Keep setting `has_lost` in the hook, so a check right after the draw reads the loss as it does today; the pipeline's handler (`misc.py:9-13`) sets it again.
2. The reason is `"empty library"`, the cause `src/ai/mtg/port.py`'s `outcome` already names (`:1097-1110`, and `tests/ai/mtg/test_port.py:79`), so the Magic port's causes do not change. The port's own fallback branch (`:1106-1107`) then has no case; it is MTG-11's file, so your report names it for MTG-11.
3. Which adapters use the base handler: Magic, Yu-Gi-Oh!, Minecraft, SCP and Depths (Hearthstone, Finance, Cats and Clankers override it; Pokémon sets `empty_library_draw_loses = False`, `pokemon_turn.py:92`). Each such mode's game that ends this way gains one event. Depths writes a line for it (`depths_mode.py:540-544`: "<seat> lost: empty deck." after "<seat> drew from an empty deck."): record Depths and its event-log fixture and name each difference. Name every test the change flips in a file you do not own, with the expectation it should hold.
4. **Regression tests** (a Magic test goes in a file `tests/conftest.py` gives to mtg, such as `tests/test_mtg_empty_library_loss.py`): a Magic seat that draws from an empty library loses with one `PLAYER_LOSES` whose reason is "empty library", once for a three-card draw; a Hearthstone fatigue draw is unchanged. Each fails at the base on its assertion.
5. `MTGModeAdapter.log_line` (`mtg.py`, granted) writes a line for each `PLAYER_LOSES` that names the cause ("Human lost: no cards to draw.", "AI Opponent lost at 0 life."; at most 8 words, its number in the text), and the test reads it from the person's `game_log`. The Magic recording changes only if its recorded game ends on a `PLAYER_LOSES`; name it.

### Step 3. The Pokémon events that reach no line (`pokemon_turn.py`, `pokemon_status.py`, `pkm_log.py`)

1. **The deck-out.** `_run_draw_phase` (`:239-246`) emits its `PLAYER_LOSES` through `self._emit` (`:973-978`) where it now only returns it.
2. **The Burn flip.** `run_checkup` (`pokemon_status.py:151-160`) emits the `PKM_COIN_FLIP` (`reason: "burn_cure"`) and, on heads, the `PKM_REMOVE_STATUS` through `pipeline`, as it emits the checkup events beside them. The same for the Paralysis removal (`:192-195`). Emit each once: `run_checkup`'s caller (`_run_checkup`, `pokemon_turn.py:710-713`) does not emit what it returns.
3. **Their lines** (`pkm_log.py`, PLAN §3.2 rule 7, with the three seat names PKM-6 tests: "Human", "AI Opponent", "Claude Ultra A"):
   - a deck-out's `PLAYER_LOSES`: "<seat> could not draw." (icon `end`, `event_type` `loss`; wording yours);
   - the Burn flip: one line that names the result and what it did, for example "Charmander flipped heads: Burn ended." (icon `coin`), and no second line for its `PKM_REMOVE_STATUS`;
   - Paralysis ended at the checkup: "<pokemon> is no longer Paralyzed." (icon `status`).
   - A `PKM_REMOVE_STATUS` from an evolution or a retreat still writes none (PKM-6's rule).
4. `tests/test_pokemon_event_log.py`'s `_left_out` (`:45-53`) leaves these three out; it goes, so the test holds every event a bot game returns logged once. Name the test's change in your report.
5. **Regression tests** (`tests/test_pokemon_log.py` gains them, or a new file): a Burn flip on heads writes its line and ends the Burn; on tails writes its line and keeps it; a deck-out writes its line and ends the game; a Paralysis that ends writes its line. Each fails at the base. Served decks burn and paralyze nothing (Thunder Shock's Pikachu is in no served deck), so the served recording does not change from this step; the deck-out may (check the recorded game's end).

### Step 4. The Energy a move discards is a field of the move (`pokemon_energy.py`, `pokemon_combat.py`, `pokemon_turn.py`, `pokemon_legal_actions.py`, `pkm.py`)

PLAN §1.3: a move is complete when it is chosen; no later prompt.

1. **Where the choice changes anything.** A discard of `k` Energy from a Pokémon's attached Energy is a choice only when two sets of `k` differ by name (a Fire and a Water attached; Ember discards 1). When every set of `k` has the same names, there is nothing to choose, and the engine's pick stands.
2. **The move carries it.** `PKM_ATTACK` and `PKM_RETREAT` take `discard_energy_ids` (name yours) where the choice matters. `refusal_reason` checks it: each id attached to that Pokémon, no id twice, and exactly the count the move discards (a retreat's cost; an attack's `discard_cost`, discarded after its damage as today). Where the choice matters and the move names none, the refusal is "Choose the Energy to discard." (wording yours, at most 8 words). `declare_attack` (`pokemon_combat.py:180-186`) and `_retreat` (`pokemon_turn.py:617-622`) discard the named ids, and `select_energy_for_cost` stays the pick where nothing is to choose.
3. **The legal list** (`legal_pokemon_actions`, `:407-493`) lists an attack or a retreat once per distinct set of names it may discard where the choice matters, each with concrete ids (lowest by name, then id, within a name), and once with no field where it does not. The label names the discard where it is listed more than once ("Retreat Lapras; discard Fire Energy").
4. **The request.** `pkm.py`'s `handle_action` reads the ids from `request.targets[1]` for `PKM_ATTACK` and `PKM_RETREAT`.
5. **Regression tests:** a person whose Active holds a Fire and a Water picks the one its retreat discards (the other stays attached); the same for Ember; a request that names an Energy not on that Pokémon, or the wrong count, is refused with its reason and changes nothing; a Pokémon whose Energy are all Fire is listed once and discards as today. Each fails at the base.
6. PKM-8 lists the field in its port; name it in your report.

### Step 5. What the server sends and answers (`pkm.py`, `pokemon_legal_actions.py`)

1. **The offers.** A new function beside `legal_pokemon_actions` (for example `offered_pokemon_actions(game, player_id)`, name yours) lists what the board may show the person at their own main decision: every legal move as `legal_pokemon_actions` lists it, plus each move the board draws that is refused now, with `refusal_reason`'s words as `disabled_reason`: each attack of the Active, the retreat, a hand card's play or attach, the Ability, the Stadium's use. Each attack carries `damage`: `PokemonCombatManager.calculate_damage` against the opposing Active (Weakness and Resistance in it, as `:474-482` computes the `lethal` tag). An evolution or Energy lists only its legal targets. End turn last. Its order and ids are stable (no raw id comparison but as a tie-break after names, as `legal_pokemon_actions` sorts).
2. `client_fields` (`:299-334`) sends them as `mode_state.actions` (name yours) to the viewer only, and only while the decision is the viewer's; a spectator and the other seat get `[]`. It also sends `mode_state.choice_cards`: for the viewer's own open choice, each option that is a card, as `serialize_card` makes it (Nest Ball's and Ultra Ball's library options, Ultra Ball's two discards, a Rare Candy pair's Stage 2, Super Rod's discard options).
3. **"Choose first."** `handle_action` (`:133-142`) answers a move sent while the person owes their own open choice with `"Choose first: <prompt>"`, as Magic's session does (`session.py:886-888`), before `submit_human_action` is called.
4. **The Stadium's use.** `PKM_USE_ABILITY` whose `source_id` is the card in `stadium_zone` maps to `{"action_type": "PKM_USE_STADIUM"}` (Scope).
5. **Artazon's text.** `serialize_card` (`:265-269`) sends no `ability_text` for a Stadium whose ability text repeats its card text (`ability_name` stays, for the button).
6. **Tests** (`tests/test_pokemon_server_board.py`, name yours), through a real session: the offers equal `legal_pokemon_actions` plus the disabled ones, each disabled reason equal to what `apply_pokemon_action` answers for it; each attack's `damage` equals the damage the engine then deals with no effect in between; the other seat's state holds no offers and no `choice_cards`; a move during the person's own choice answers "Choose first: …" and changes nothing (regression: "No pending action expected" at the base); a Stadium's use sent as `PKM_USE_ABILITY` uses Artazon (constructed position); Artazon's state holds no repeated text (regression).

### Step 6. The board on the kit (Pokémon frontend files)

The board keeps its look (`docs/design/brand.md`). It changes what it says, where, and how much. The hook (`usePokemonGame.ts`) types the new `mode_state` fields and the log entries (the kit's `LogEntry`), and its senders resolve to `{ ok, reason }` for the kit's `useRefusal` instead of writing the store's error; the Energy ids go in `targets[1]` (Step 4).

**Delete** (each holds words at rest, a second copy of a rule, or a dead path):

- the sidebar's Info tab and its tab bar (`PKMGameView.tsx:252-344`: "Turn Actions", "Energy Attachment (available)", the Active's HP line, the discard count's sentence) and the toast (`:219-231`); keep the Concede button where FE-5 will find it;
- `PKMGameLog.tsx` and the sidebar's log tab (the kit's `ActionLog` replaces them);
- `PKMTurnBanner.tsx` (the kit's `TurnBanner` replaces it);
- `PKMCardDetailPanel.tsx` and the hover-and-pin preview on Pokémon faces (`useCardPreviewBindings` in `PKMGameBoard.tsx`, the store at `:331-332`): hover is a tooltip, right-click is the kit's `Inspector`;
- the shared click-to-inspect modal on hand cards (`useCardInspector`, `:328`, `handleHandCardClick` `:416-...`): a click plays or primes the card, as the drag does;
- the Trainer face's rules text (`PKMCard.tsx:245-247`) and the attack rows on a fallback Pokémon face (`:549-565`): attacks are the action bar's;
- the "expose all field Pokémon as evolution targets" branch (`PKMGameBoard.tsx:91-97`).

Proof for each deletion: a `git grep` over `frontend/src` that prints nothing for the deleted component's name (PLAN §4.2 "Proof greps": name the paths, and leave out lines you do not own; `gameLogShared.ts` stays for the boards that use it).

**Build**, each from the kit where it has the part:

1. **Banner** (`TurnBanner`): above the board, always in the first screen. "Your turn", "Bot's turn", and the person's open choice ("Choose your new Active", "Choose a target", "Choose the Energy to discard") from the state's `pending_choice` and the turn.
2. **Offers from `mode_state.actions`.** Attack buttons are enabled only when offered, show the damage after Weakness, and a disabled one sits in `DisabledReason` with its reason. Retreat, the Ability and End Turn likewise. A hand card lights and drags only where an offer names it; a Stage 1 or Stage 2 lights only the Pokémon its offers name; Energy lights only its offered holders. The client computes no legality of its own: `canPlayCard` and `canAttachEnergy` (`usePokemonGame.ts:186-227`) go.
3. **The Energy choice.** An attack or a retreat offered more than once by its discard asks, before it is sent, which Energy go, from the offers' own sets, drawn as Energy pips with names on hover.
4. **Refusals** (`useRefusal`, `RefusalNote`): a refused submit shows the engine's reason at the control.
5. **Faces** (`PKMCard`): each face's root carries `data-card` (the word counter's marker). At rest, at most 8 words: the name, HP left as a number (printed HP less damage; the badge of counters goes), type and Weakness as icons, Energy pips (Active and Bench), status icons, a Tool icon. A Trainer in hand shows its name and its kind. Every icon and number has a tooltip that names it (`KeywordTip` with `game="pokemon"`, outside any `<button>` face until FE-5's fix). Hover shows the rules text; right-click and long-press open `Inspector` with the rules text, the attacks with their costs and damage, Weakness, Retreat and the current numbers. Pokémon cards carry no flavor; the inspector's flavor slot stays empty.
6. **The choice modal** (`PKMChoiceModal`): an option that is a card draws as its face from `mode_state.choice_cards` (Nest Ball, Ultra Ball, a Rare Candy pair, Super Rod), never a text row; only a non-card option stays a row.
7. **The log** (`ActionLog`, on the board, not in a sidebar tab): `entries` is `game_log`, `viewer` the person, `icons` maps PKM-6's keys `evolve`, `energy`, `retreat`, `status`, `coin`, `prize` and this unit's `end` onto glyphs (the kit has the rest), `onStep` lights the cards in each line's `card_ids` and fires its floater. That is the paced bot turn (§3.3 item 2): the bot's lines step about 400 ms apart and can be skipped.
8. **Floaters** on the Active and the Bench (Scope).
9. **The discard view** (`PKMDiscardModal`): every card of the pile, a knocked-out Pokémon's lower stages included (PKM-5), and no damage badge on any. Reproduce at the base first; if it already holds, the test is the proof.
10. **It fits.** The hand, the attack buttons and End Turn sit in the first screen at 1024×768 and 1440×900: a layout with no sidebar column and no element whose height pushes the action bar down. happy-dom has no layout, so check structure here (the action bar is a sibling above or beside the hand, not after a scrolled region) and list it for BROWSER-pkm.
11. **The end.** While `PKMEndOverlay` shows, the board behind it is `inert` and `aria-hidden="true"`.

Tests beside the board, on hand-built states: the banner at each decision; an unaffordable attack disabled with its reason and an affordable one enabled with its damage after Weakness; a Stage 1 lights only its legal targets; a refused submit shows its reason; the Energy choice asks and sends `targets[1]`; a Nest Ball option draws as a face; a right-click opens the inspector and Escape closes it; no Trainer face holds rules text; the discard view holds no badge.

### Step 7. The Pokémon walk (`tests/play/test_walk_pokemon.py`)

One file defining `WALK`, as `test_walk_finance.py` does (Pokémon's loop runs in `/start`'s task, PLAN §4.2):

- `create_body(seed)`: a person against the bot at `"medium"` (the legacy bot the server seats until PKM-9). The server deals the decks from the global `random` at `/create` (PKM-10 moves the deal); seed it in `create_body` or take the deal the seed gives, and say which seeds play Fire and which Water. Seeds where the coin gives the bot turn 1 and seeds where it gives the person turn 1 are both walked.
- `prepare(session, seed)`: `session.game.state.rng_seed = seed`.
- `offers(state, seat)`: from `mode_state.actions` at the person's main decision, each as the client sends it (the hook's request shape); at the person's open choice, each answer the choice takes (route `choice`): the opening, a promotion, a Trainer's target, Ultra Ball's discards, Super Rod's picks, a Tool's holder. Disabled offers with their reasons.
- `exact_reasons = True`: a disabled offer is refused with its `disabled_reason` word for word.
- `settle`: yields until `waits_on_person(session, person)` or `session.is_finished`.
- `running()`: turns off the replay archive the finished loop writes under `storage/replays`; show that a walk leaves `storage/` as it was.
- `weight`: attacks and plays above End Turn, so walks end.
- `max_actions`: about three times the longest walk you measure.

Tests as `test_walk_finance.py` has them: the walks of the seeds meet no break; the corpus test; the folder test. **The corpus**: the fewest seeds whose walks hold the frames the vitest reads: an attack offered disabled with its reason; a person's promotion; a Trainer target choice whose options are faces (Nest Ball); a bot turn with an attack and a knockout; a game the person wins and one the bot wins; a game where the bot plays turn 1. Write them with `python3 -m tests.play.walk pokemon --seed <n> ... --write`; name which seed holds which frame and each file's size.

### Step 8. The corpus renders (`frontend/src/test/corpus/pokemon.test.tsx`)

As `cats.test.tsx` does, reading the files with `process.getBuiltinModule('node:fs')` and `('node:zlib')` behind a local type (no `@types/node` here; CATS-8's report). For every state of every corpus file, render the board as the person sees it, then:

1. **The word gate:** `checkAtRest(root, { flavors: [] })` returns no problem: faces of at most 8 words, a screen of at most 100, at most 40 outside the faces, log lines of at most 8 (PLAN §3.2). Report the largest counts and the state that met them, beside the play note's 154 words at rest.
2. **Right-click:** on a state with a hand, `contextmenu` on a hand face opens the inspector with that card's rules text; Escape closes it.
3. **The frames:** the disabled attack's reason on hover; the promotion's banner and its faces; Nest Ball's options as faces; the bot's turn lines with the bot as `player`; `PKMEndOverlay` naming the cause, with the board behind it inert.

## Open items the planner gave this unit

Reproduce each at the base first (Step 0.5) and keep the output.

| Item | Found by | Step |
|---|---|---|
| §4.14 item 1: a served match always gives the person turn 1, whatever the coin says | PKM-6 | 1 |
| §4.14 item 17: a Magic seat that draws from an empty library loses with no `PLAYER_LOSES` | MTG-9 | 2 |
| §4.14 item 11: the engine picks the Energy that Ember, Twin Cannons and a retreat discard | PKM-5 | 4 |
| §4.14 item 11: the Burn flip, its status removals and a deck-out write no line | PKM-5, PKM-6 | 3 |
| §4.14 item 11: the discard view's lower stages show no damage | PKM-5 | 6 (item 9) |
| §4.14 item 39: `PKM_USE_STADIUM` has no mapping in `pkm.py`; Artazon's `ability_text` repeats its card text; the icon keys `evolve`, `energy`, `retreat`, `status`, `coin`, `prize` | PKM-5, PKM-6 | 5, 6 (item 7) |
| PLAN row, wave 4: a deck search's options and a Rare Candy pair draw as rows; a move sent during the person's own choice answers "No pending action expected" | PKM-4, PKM-6 | 5, 6 (item 6) |
| PLAN row (U10-U11): legal actions in `mode_state`, attacks only when legal with damage after Weakness, legal evolution targets only, refusals, Trainer faces, rules on hover and inspector on right-click, floaters, remaining HP, bench Energy pips, controls above the fold, the paced bot turn | the notes | 5, 6 |

## Proofs

Run the Python ones from your worktree root with `PYTHONPATH=.`, the client ones from `frontend/` with your scratch `cacheDir` config and `--minWorkers=1 --maxWorkers=2`. For each, give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head** (PLAN §4.2's form: `git diff 910384974..HEAD -- <that step's source files> | git apply -R`, run, `git checkout -- <files>`). Paste both runs for: the first player (Step 1); the empty-library loss (Step 2); the Burn flip, the deck-out and the Paralysis lines (Step 3); the Energy choice (Step 4); "Choose first", Artazon's text (Step 5). Each fails on its own assertion, never on an import.
2. **The Pokémon tests:** set A three times at your head (the base counts plus yours, less the flips you name; no id varies between runs). `scripts/ci_quick.sh --base 910384974 pokemon` green, or failing only where the base fails and on the flips you name; if it escalates to a full run, suite_diff is the proof.
3. **The other modes:** set B at your head; every difference from Step 0.1 is a flip your report names, with its cause.
4. **The walk and the corpus:** `python3 -m pytest -q -p no:cacheprovider tests/play` passes (every game's walks and yours). The same seeds walked twice, under `PYTHONHASHSEED=1` and `2`, give the committed JSON. `node -e` reads each corpus file.
5. **The client:** `npx vitest run src/test/corpus/pokemon.test.tsx src/components/game src/pages src/hooks src/components/draft src/test` passes; the whole client suite once at the end; `npx tsc --noEmit` exits 0; `npm run build -- --config <scratch>/vite.config.ts --outDir <scratch>/dist --emptyOutDir` exits 0; `hd-bots/frontend/node_modules/.vite` keeps its mtimes.
6. **The word gate bites:** plant a rules text on one face, then a ninth word on one face; show the corpus test failing on each; restore with `git checkout -- <file>`.
7. **Words before and after:** the largest at-rest counts over the corpus at your head (per face, outside the faces, total), beside the play note's 154 at rest and the Rare Candy face's 40.
8. **Nothing deleted has a caller:** `git grep -n -E "PKMGameLog|PKMTurnBanner|PKMCardDetailPanel" HEAD -- frontend/src/components/game frontend/src/pages frontend/src/hooks` prints nothing; `git grep -n -E "canPlayCard|canAttachEnergy" HEAD -- frontend/src/hooks/usePokemonGame.ts 'frontend/src/components/game/PKM*.tsx' frontend/src/pages/PKMGameView.tsx` prints nothing. Run by the checker at `910384974`, the first prints 15 lines, all in `PKMCardDetailPanel.tsx`, `PKMGameLog.tsx`, `PKMTurnBanner.tsx`, `PKMGameBoard.tsx` and `PKMGameView.tsx`, and the second 30 lines, all in your files. The one other hit in `frontend/src`, a comment in `components/pokemon-gatherer/PKMCardDisplay.tsx:7` that names `PKMCardDetailPanel`, is not yours: report it.
9. **The kit is untouched:** `git diff 910384974..HEAD -- frontend/src/components/draft frontend/src/test/wordsAtRest.ts frontend/src/hooks/useBattlefieldEvents.ts frontend/src/hooks/useCardPreview.ts` prints nothing.
10. **The server imports:** `python3 -c "import src.server.main"` exits 0.
11. **Lint:** `ruff check --isolated --select F --output-format concise` on each Python file you edited or added: no finding Step 0.4's counts did not have.
12. **suite_diff** (PLAN §2.1) against the wave's base files, `<run scratch>/hd/base6/base.xml` and `base_direct.txt` (made at `910384974` on the Linux suite box: `249 failed, 19894 passed, 223 skipped, 156 xfailed`). Make your head's files after your last commit: `SUITE_TOOLS=<run scratch>/hd/base6 <run scratch>/hd/remote_suite.sh <your worktree> <scratch> after`, then `python3 scripts/safety/suite_diff.py` on the two. Each difference is one of: your new ids, passed; `tests.server.test_client_state_snapshots::test_client_state_matches_recording[<mode>]` for each mode you re-record on purpose; `tests.test_depths_event_log_unchanged` if the Depths log changes; a flip you name with its expectation. Rerun every other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky and does not count.

## What must not change

- How Pokémon plays, but for the coin (Step 1), the Energy choice where it matters (never in a served deck), and the deck-out's emitted event.
- What a move or a choice answers, but for "Choose first" and the Energy refusals.
- Every key of the client state that exists today; `mode_state` gains fields.
- `handleConcede`, the Concede button and `PKMEndOverlay`'s content (FE-5's after you).
- The kit, the word counter, every other board, the request types.
- The Hearthstone fatigue and every other mode adapter's hook but the base handler.

## Recordings

- **Pokémon.** Steps 1 and 5 change what the server sends and Step 1 how the game plays (when the recorded game's coin picks the bot). Record to scratch after each of Steps 1 to 5 (`--out <scratch>/pokemon.<step>.json`), the head twice (byte-identical), and compare each with the one before it, path by path. Name each difference with its step. For each step run a counterfactual (reverse that step's source, record, show it equals the previous recording, restore).
- **Magic, Yu-Gi-Oh!, Minecraft, SCP, Depths** (Step 2): record each at your head and name every difference: one `PLAYER_LOSES` more in a game that ends on an empty library, and Depths' extra line. A mode whose recorded game never draws from an empty library must equal its base recording. Record the Depths event log the same way (`tests/test_depths_event_log_unchanged.py`'s fixture) and name its difference.
- **No recording is committed** (§4.2): list each recording test's id as changed on purpose; the wave's integration re-records on the merged head.
- **The corpus.** You create `tests/fixtures/corpus/pokemon/` and commit its first walks. Write in your report the seeds and the frames each must keep, so the integration can check a re-walk on the merged head still holds every frame your vitest reads. Every other game's corpus is the integration's.
- **The recorder** (`tests/server/snapshot_recorder.py`, HS-8's): its Pokémon person (`:325-360`) sends moves from `legal_pokemon_actions`. The served decks never make the Energy choice matter, so it should need no change; if your offers or the Stadium mapping need one, write the patch in your report, proved on a scratch copy.
- **Puzzle files** (`tests/ai/pokemon/{puzzles.yaml,puzzle_setup.py}`, PKM-8's this wave): every position uses a served deck, so the Energy choice moves no answer. If `tests/ai/pokemon/test_puzzles.py` changes outcome at your head, name each id and its cause in your report for PKM-8, which is cut after you merge.

## Rules every wave-6 unit follows

- **Base.** `910384974` on `hd-bots`, or the commit the run's prompt names. Work in your own git worktree; its sparse checkout includes `src tests frontend/src scripts docs data prompts .claude`. Never work in the coordinator's `hd-bots` checkout: two servers run from it, and you start no server.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run, a counterfactual or a planted fault.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full Python suite and the whole client suite once, at the end. Vite and vitest run with your own `cacheDir`. Start no tournament, no ladder and no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`); show both runs. A bug this brief does not name: reproduce it, report it, and fix it only if it is in a file you own and the fix is small.
- **Deleting a name.** First `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** Compare a Linux run only with a Linux run and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`). Scratch files, configs, XML and recordings go in your scratch folder; the corpus files are the one exception, and hold no path.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with lines added and removed; the corpus files with their sizes.
- Each proof: the command and the last lines of its output, the base run beside the head run for every regression test.
- Step 0.5's probe table, filled in again at your head.
- As built:
  - the turn order: what `start_game` now does for Pokémon, and every setup path you checked;
  - the empty-library loss: the event, the reason, which modes meet it, and `mtg.py`'s line;
  - the new lines (deck-out, Burn flip, Paralysis ended) with their full and short forms and icon keys;
  - the Energy field: its name, the refusal reasons, how the legal list enumerates the choices, and the request's `targets[1]` (for PKM-8 and the client);
  - the offers' function and `mode_state` fields, with an example from your recording; `choice_cards`;
  - the board: the kit parts it mounts and where; the banner's prompts; what a face shows and which icon stands for what; the terms linked to the glossary (for PKM-11); how the floaters are fed.
- The words: the largest at-rest counts over the corpus, and the counts before.
- The walk: the seeds, the deck and first player of each, `max_actions` and how you measured it, which corpus seed holds which frame, the `storage/` check.
- The recordings: each mode's differences with their step and cause; the counterfactuals.
- Every test id added, changed in body or flipped, with the reason; each flip in a file you do not own with the expectation it should hold.
- What happy-dom could not check, one line each, for BROWSER-pkm: the hand and the buttons in the first screen at both sizes, the floaters' places, the paced replay's feel.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each with its owner. Include: the Energy field and the offers' function for PKM-8; the Magic port's dead fallback (`src/ai/mtg/port.py:1106-1107`) for MTG-11; any kit change you needed (FE-5); the recorder patch if any (the wave's integration).
