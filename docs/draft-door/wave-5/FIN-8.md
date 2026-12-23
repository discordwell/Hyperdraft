# FIN-8: The Finance board says what happened, in far fewer words: a log from events, faces to budget, the hand on the first screen, and an end screen that names the winner

Wave 5. Needs FIN-5 (wave 4), FE-1 (wave 2, the kit) and PLAY-1 (wave 4, the walk), all merged on `hd-bots` at `ce560a848` with wave 4's closing. Runs beside FIN-7 (∥, disjoint files: FIN-7 owns the engine, `src/engine/finance_turn.py`, `finance_combat.py`, the new `finance_actions.py`, the FINA card files and every `tests/test_finance_*.py` but yours). No wave-5 unit needs this one, and this one needs none: you read the engine as it stands at `ce560a848`. Later units that build on it: FIN-10 (wave 7, the swap, which seats the new bot behind this board), FIN-11 (wave 7, the wiki and introduction, which this board's Rules button and glossary links open), FIN-12 (wave 9, deck choice), BROWSER-fin (wave 10). Plan: `docs/draft-door/PLAN.md` §4.7 row FIN-8; §3.1 (the Finance row), §3.2, §3.3; §4.2 ("Recordings", "Walks of a game whose loop runs in `/start`'s task"); §4.10 item 95; §4.12 items 77 to 80 and 96. Brief written 2026-12-14. Every line number below was read at `ce560a848`.

## Goal

The owner asked for far less text on screen, flavor only on a right-click, what happens in a game made clear, and the breaks a player meets fixed. On the Finance board today a person reads about 300 words at rest (`finance.play.md`, "Text": 310 on the page, about 200 on the first screen, none of them a card name in play or in hand). A fake price ticker scrolls 46 words. The feed says "X played Y" for the bot's cards but never what the bot attacked, what blocked, what died, what the Leverage tick took or what the Dark Pool fired. The hand starts below the first screen (FIN-5's Chromium measurement: the first hand card's top at y 1052 at 1024×768 and y 819 at 1440×900). A card that a cost reduction makes affordable reads "Need N Liquidity". The game ends on "MARKET DOMINANCE" or "BANKRUPTCY" alone, with no winner, cause or Rematch (`FinanceGameView.tsx:114-133`).

**What a player sees when it is done:**

- **One log, both seats, from the engine's events.** A line for each card played, cast, resolved or countered; each attack, block, hit and Trader liquidated; the Leverage tick; a Dark Pool Order staged (no name) and fired (named); each draw (no name) and discard; the game's end. Each line is an icon, at most 8 words and one number. The kit's `ActionLog` draws it, replays the bot's turn line by line, and shows at most 6 lines at rest.
- **Whose turn and what to do now,** in the kit's `TurnBanner`: "Your turn", "AI Opponent's turn", or the pending decision ("Block?", "Respond?", "Choose a target").
- **Card faces hold at most 8 words**: name, cost, numbers, a type icon and keyword icons with tooltips (Alpha Strike, Leverage, Arbitrage, Dark Pool). Rules text is on hover and in the right-click inspector, not on the face. Tile names fit their tiles.
- **The board at rest holds at most 100 words, at most 40 outside card faces.** The ticker, the scanlines and the MTG phase fallbacks are gone.
- **The hand and the primary buttons are on the first screen** at 1024×768 and 1440×900, with no sideways scroll.
- **Buttons say what they do**: in the Trading Session "Attack" (attackers chosen) or "Skip combat" (none), in Settlement "End turn". The two presses are the same requests as today.
- **Your declared attackers stay marked** on your own board until combat is over.
- **A card's cost is its real cost.** Each hand card shows the engine's price, and a card a reduction makes affordable is playable. A card you cannot play says why, in the engine's words.
- **An ability button** on a permanent that has an activated ability. No served deck holds one yet; the request it sends is the one the engine reads.
- **The end screen is the kit's `EndScreen`**: "You win" or "You lose", the cause in words ("AI Opponent went bankrupt", "Monopoly Position won it"), the final Capital Reserve of both seats, Rematch (the same match again, from `match_config`) and Back to Draft.

**What a caller sees:** `src/server/modes/finance.py` has a `log_line(session, event)` and no longer wires `action_log_handler`. Its `mode_state` gains the fields in step 2. A seeded walk of Finance (`tests/play/test_walk_finance.py`) and Finance's first corpus (`tests/fixtures/corpus/finance/`) exist.

**What does not change:** the requests the board sends (but `ability_index` for an ability, which replaces `ability_id`), the engine, the rules, the cards.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §3.1, the Finance row; §3.2 (the rule for text, every rule); §3.3 (what makes a game legible, every item);
  - §4.2: "Files" (the board-unit rule on `frontend/src/draft/<game>.ts`), "Machine" (Vite's `cacheDir`, vitest's `--minWorkers`), "Proof words", "A test that fails at the base", "Recordings", "Walks of a game whose loop runs in `/start`'s task", "Tests a deliberate change flips", "New test files";
  - §4.3, the rows for the kit (`frontend/src/components/draft/*`: CATS-8 edits `index.ts` this wave; you edit no kit file), `ChoiceModal.tsx` (MTG track), `src/server/models.py` and `frontend/src/types/game.ts` (SRV-3), `src/server/modes/base.py` (SRV-3), `tests/server/snapshot_recorder.py` (SRV-3), `tests/fixtures/corpus/<game>/` (you commit Finance's first corpus);
  - §4.7, Finance rows FIN-5 to FIN-11; §4.10 item 95; §4.12 items 77 to 80 and 96.
- `docs/draft-door/games/finance.play.md`, whole: "The first minute", breaks 1-13, "What is not clear" (lines 125-158) and "Text" (lines 160-186). `docs/draft-door/games/finance.md` §6 (lines 265-313) and §7 units 9 and 16 (lines 327, 334).
- Reports:
  - `wave-4/reports/FIN-5.md`, whole: "As built" (`traderNumbers`, `playRefusal`, `finance_attachments`, `ChoicePanel`, the layout), proof 4 (the at-rest fixture and its counts), "Screenshots" (the scratch Vite harness and Playwright Chromium in `hd/w4/FIN-5/harness/` and `shoot.py` in the run's scratch folder), "Breaks for other units".
  - `wave-4/reports/PLAY-1.md`: "How a game joins" (lines 425-449), "How the walk waits" (lines 336-345), and the corpus format.
  - `wave-4/reports/FIN-6.md`: "Breaks for other units" (the ability field).
  - `wave-4/reports/INTEGRATION.md`: "Finance" (lines 243-249); "Closing", the recordings table's finance row.
  - `wave-2/reports/SRV-2.md`: "The log" (how `log_line` is called) and the answer contract. `wave-2/reports/FE-1.md`: the kit's parts.
  - `wave-3/reports/FIN-4.md`: the block prompt, the response window, the choice wait.
- The code at `ce560a848`:
  - `src/server/modes/finance.py`, whole (382 lines): `setup_game` `:30-80` (the adapter `:53`, the `action_log_handler` wiring `:76-80`), `handle_action` `:116-197` (the ability request `:143-149`), `_log_ai_action` `:199-233`, `_move_log` `:235-262`, `client_fields` `:264-316`, `_dark_pool_for` `:323-332`, `_attachments` `:349-366`, `_block_prompt` `:369-382`.
  - `src/server/modes/base.py` (read only): `log_entry` `:36-56`, `fits_log_line` `:63-65`, `pipeline_log_line` `:89-160` (its damage and life lines put the number in the text and in `amount`, which §3.2 rule 7 forbids; do not copy that), `get_human_action` `:251-290`, `submit_human_action` `:296-366`, `log_line` `:368-377`.
  - `src/server/session.py` (read only): `_drain_event_log` `:723-732`.
  - `src/server/models.py` (read only): `PlayerActionRequest` `:170-209` (`ability_index` `:201`, `ability_id` `:177`). `frontend/src/types/game.ts` (read only): the request's `ability_index?: number` `:528`, `match_config` `:456`.
  - `src/server/routes/match.py:559-586` (read only: the Finance deal, `player_deck_id` and `ai_deck_id`); `:955-978` (read only: the replay archive at game end, `replay_archive.archive_match`).
  - Read only, the engine (FIN-7's this wave; read it as it stands): `FinanceTurnManager._play_cost` `finance_turn.py:778-818`, `_price` `:820-845`, `_response_cost` `:1114-1144`, `_trader_refusal` `:737-753`, `attacking_now` `:728-735`, `fin_turn_state` (`:133-145`), `FinanceCombatManager.get_legal_attackers` `finance_combat.py:107-132` and `get_legal_blockers` `:134-164`; the event types `src/engine/types.py:633-640` (`FIN_PLAY_CARD`, `FIN_CARD_CAST`, `FIN_CARD_RESOLVED`, `FIN_CARD_COUNTERED`, `FIN_MARKET_EVENT`, `FIN_LEVERAGE_TICK`, `FIN_CAPITAL_CALL`, `FIN_BANKRUPTCY`); the Monopoly win event `src/cards/finance/fina/quant.py:754-758` (`PLAYER_WINS`, reason `monopoly_position`); `_check_game_over` `finance_turn.py:1541-1566` (`PLAYER_LOSES`, reason `bankruptcy`).
  - The client: `frontend/src/games/finance.tsx` (1,748 lines): the CSS keyframes `:46-75`, the ticker `:77-118`, `PHASE_LABELS` `:120-132` (MTG fallbacks `:126-131`), `playRefusal` `:189-194`, `TraderTile` `:454-543` (`maxWidth: 130` `:494`), `PermanentTile` `:545-591`, `CardDetailModal` `:593-703`, `HandCard` `:705-774`, `HandFace` `:776-822`, `BlockerPanel` `:824-913`, `TradingFloorRow` `:917-1027` (`isAttacker={marked}` `:1009`), `FinanceGameBoardProps` `:1029-1057`, `FinanceGameBoard` `:1059-1680` (the phase label `:1158`, the scanline overlay `:1229`, the ticker mount `:1242`, CLOSE MARKET `:1330-1345`, the market feed `:1550-1590`, the hand footer `:1623-1666`). `frontend/src/pages/FinanceGameView.tsx` (232 lines; the end overlay `:114-133`). `frontend/src/hooks/useFinanceGame.ts` (232 lines; `ability_id` `:27`, `:39`; `activateAbility` `:172-173`). `frontend/src/hooks/useFinanceSounds.ts` (its stack cues read log `event_type`s `fin_card_cast`, `fin_card_resolved`, `fin_card_countered`, `:5-10`, `:27-29`). `frontend/src/games/finance/{ChoicePanel,ResponseWindow,SettingsPopover}.tsx`.
  - The kit (read only): `frontend/src/components/draft/index.ts`, `ActionLog.tsx` (`LogEntry` `:22-32`, `LOG_ICONS` `:49-62`, the `icons` prop `:70-71`, `LOG_LINES_AT_REST` `:76`, not yet exported from `index.ts`: import it from `./ActionLog`'s path or leave it), `TurnBanner.tsx` (`:8-15`), `EndScreen.tsx` (`:11-35`), `Inspector.tsx` (`InspectorCard` `:16-30`, `InspectorProps` `:169-174`), `KeywordTip.tsx` (`:25-33`), `RefusalNote.tsx`. `frontend/src/test/wordsAtRest.ts` (`WORD_BUDGETS` `:19-30`, `countWords` `:92`, `checkAtRest` `:142`).
  - Models to copy: `frontend/src/pages/MCGameView.tsx:204-232` (Rematch from `match_config`); `src/server/modes/depths_mode.py:70-121` (`_abilities` and per-card entries in `mode_state`); `tests/play/walk.py` (docstring `:1-80`, `waits_on_person` `:404`); `tests/play/test_walk_scp.py`, whole (a game's walk file); `frontend/src/games/finance.test.tsx:587-670` (the at-rest fixture); `frontend/src/pages/FinanceGameView.test.tsx` (mounting the view).

## Files you own

- `src/server/modes/finance.py`.
- The Finance client: `frontend/src/games/finance.tsx` and `finance.test.tsx`, `frontend/src/games/finance/*`, `frontend/src/pages/FinanceGameView.tsx` and its test, `frontend/src/hooks/useFinanceGame.ts` and its test, `frontend/src/hooks/useFinanceSounds.ts`. Not `frontend/src/draft/finance.ts` (FIN-11's) and not `frontend/src/data/rulesSheets/finance.md` (FIN-11's).
- `tests/test_finance_board_fields.py` (FIN-5's server tests of the client fields; extend it) and new `tests/test_finance_log_lines.py`.
- New `tests/play/test_walk_finance.py`, new `frontend/src/test/corpus/finance.test.tsx`, new `tests/fixtures/corpus/finance/` (its first corpus, PLAN §4.2).
- Your report: `docs/draft-door/wave-5/reports/FIN-8.md`.

## Scope against the plan's row

- **`tests/test_finance_board_fields.py`** is not in the row. It is FIN-5's file of server tests for `client_fields`, the natural home of step 2's tests, and FIN-7 does not edit it this wave.
- **More `mode_state` than the hand costs.** The row names the hand costs and the declared attackers. Two more fields come with them, for the same reason (the client draws a refusal only from what the server says, PLAN §3.3 item 3): which of the person's Traders can attack now, with the engine's reason for each that cannot, and each permanent's activated abilities (for the ability button the row names). Without the first, the walk offers attacks the engine refuses; without the second, there is no button to send `ability_index`.
- **The kit's `Inspector`, `TurnBanner` and `KeywordTip`.** The row names `EndScreen`. Taking rules text off the faces (§3.2 rule 1) needs the hover tooltip and the right-click inspector it moves to (rules 2 and 3), and the banner replaces the board's own turn lines (§3.3 item 1); PLAN decision 8 builds these once in the kit. FIN-5's `CardDetailModal` gives way to the kit's `Inspector`; the left-click hand box that holds the Play button stays as the play control.
- **The server's bot RNG.** `setup_game` builds `FinanceAIAdapter(difficulty=...)` with no `rng` (`:53`), so it draws from the OS. Its response eagerness roll (`finance_adapter.py:1085-1088`, eagerness 0.6) then makes a seeded session play differently each run, and the walk's corpus could not be compared. When `state.rng_seed` is set, give each adapter `random.Random(f"finance-bot:{rng_seed}:{seat index}")` (a string seed is the same under any `PYTHONHASHSEED`, and it draws nothing from the game's RNG, so the deal does not move). With no `rng_seed`, as today. This is your file; it is not FIN-7's `rng` line (that is the ladder's).
- **`action_log_handler`.** The server stops wiring it (step 1). The engine's calls stay in `finance_turn.py` (FIN-7's file); name them in your report for its next owner.

## Do not touch

- The engine: `src/engine/**`, `src/cards/**`, `src/ai/**` (FIN-7 and others). Call `_play_cost`, `_price`, `_response_cost`, `_trader_refusal`, `attacking_now`, `get_legal_attackers` and `get_legal_blockers` read-only; change nothing they read. A change you need in the engine goes to your report.
- `src/server/session.py` (MTG-9), `src/server/modes/base.py`, `src/server/models.py`, `src/server/routes/**` (SRV-3), `frontend/src/types/game.ts` (SRV-3): new fields go in `mode_state`, typed in your own files.
- The kit, `frontend/src/components/draft/*` (CATS-8 edits `index.ts`): use it, edit nothing. A kit change you need goes to your report; the coordinator assigns it.
- `frontend/src/components/actions/ChoiceModal.tsx` (MTG track), `frontend/src/components/brand/*`, `frontend/src/draft/finance.ts`, `frontend/src/data/rulesSheets/finance.md`.
- `tests/play/walk.py` (a game joins with its own file only), `tests/server/**`, `tests/fixtures/client_state/**`: never commit a client-state recording.
- Every `tests/test_finance_*.py` but your two (FIN-7's). A test there that your change flips is named in your report, not edited (PLAN §4.2).
- `CLAUDE.md`, `ARCHITECTURE.md`.

## Change

Do the steps in this order. Commit each green step on its own. Steps 1 and 2 are the server; the client steps read what they send.

### Step 0. Reproduce at the base

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_finance*.py tests/server/test_client_state_snapshots.py tests/server/test_mode_loop.py tests/server/test_client_state_fixes.py tests/server/test_action_result.py`. Keep the output.
2. The client, from `frontend/` with your own `cacheDir` (PLAN §4.2, "Machine"; FIN-5's `vitest.fin5.config.mts` in `hd/w4/FIN-5/` is the model): `npx vitest run --minWorkers=1 --maxWorkers=4 src/games/finance.test.tsx src/games/finance src/pages/FinanceGameView.test.tsx src/hooks/useFinanceGame.test.ts src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx`, `npx tsc --noEmit`. Keep the output.
3. `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.base.json` (196 snapshots, ending at game over).
4. FIN-5's at-rest counts: its fixture test prints `total 209`, `outside 209`; keep it.
5. Measure the board in Chromium with FIN-5's harness (`hd/w4/FIN-5/harness/` and `shoot.py`, copied to your scratch folder; a free port, your own `cacheDir`, the server started and stopped by its PID): the first hand card's top and bottom, CLOSE MARKET's position, and the page's word count, at 1024×768 and 1440×900. FIN-5 measured the hand's top at y 1052 and y 819.
6. Reproduce each open item (table below) and keep the output. The brief writer did not run these probes; write your own.

### Step 1. One log from the engine's events, for both seats (`modes/finance.py`)

1. Write `FinanceModeAdapter.log_line(session, event)`: one `log_entry` per event below, None for any other. An event that did not resolve gets no line (`event.status`, as `pipeline_log_line` checks). Each line: an icon key, at most 8 words (`fits_log_line`), and its number in `amount` or in its text, never both (§3.2 rule 7).

   | Event | Line (suggested words) | Icon | Hidden information |
   |---|---|---|---|
   | `FIN_PLAY_CARD` of a Trader, Asset, Structure or Derivative | "<Seat> played <Card>." | play | |
   | `FIN_PLAY_CARD` of a Dark Pool Order | "<Seat> staged a Dark Pool Order." | play | no name, no card id |
   | `FIN_CARD_CAST` | "<Seat> cast <Card>." (`event_type` `fin_card_cast`) | cast | |
   | `FIN_CARD_RESOLVED` | "<Card> resolved." (`fin_card_resolved`) | cast | |
   | `FIN_CARD_COUNTERED` | "<Card> was countered." (`fin_card_countered`) | cast | |
   | `FIN_MARKET_EVENT` (a Dark Pool Order fired) | "Dark Pool: <Card> fired." | cast | named now: it is face up |
   | `ATTACK_DECLARED` | "<Trader> attacks." | attack | |
   | `BLOCK_DECLARED` | "<Blocker> blocks <Attacker>." | block | |
   | `LIFE_CHANGE`, reason `finance_combat_unblocked` (`finance_combat.py:425-433`; `finance_combat_overflow` at `:407-415` needs trample, which no card has) | "<Trader> hit <Seat>.", `amount` | damage | |
   | `DAMAGE` to a Trader | "<Trader> took damage.", `amount` | damage | |
   | `OBJECT_DESTROYED` of a Trader | "<Trader> was liquidated." | death | |
   | `FIN_LEVERAGE_TICK` | "<Seat> paid Leverage.", `amount` | damage | |
   | `DRAW` | "<Seat> drew a card." (count in `amount` when over 1) | draw | no name |
   | `DISCARD` | "<Seat> discarded <Card>." | discard | |
   | `FATIGUE_DAMAGE` | "<Seat>'s Book is empty.", `amount` | damage | |
   | `LIFE_CHANGE` gained by a card | "<Seat> gained Capital.", `amount` | heal | |
   | `PLAYER_WINS` / `PLAYER_LOSES` | "<Seat> won with Monopoly Position." / "<Seat> went bankrupt." | turn | |

   One happening is one line. The Leverage tick sends `FIN_LEVERAGE_TICK` and then the `LIFE_CHANGE` that charges it (`finance.py:313-322`), and fatigue sends `FATIGUE_DAMAGE` and its `LIFE_CHANGE` (`finance_turn.py:1659-1684`): the named event gets the line, the `LIFE_CHANGE` it caused none. Read each event's payload from the engine at `ce560a848`; the words are suggestions. Keep the two texts FIN-4's and FIN-6's tests read ("<Seat> played <Card>.", "<Seat> staged a Dark Pool Order." with no card id: `tests/test_finance_human_prompts.py:213`, `:690`, `:704-705`). The sounds read the three `fin_card_*` `event_type`s; keep them.
2. Delete `_log_ai_action` and the wiring of `action_log_handler` (`:76-80`), and `_move_log`'s lines that an event now writes. A person's ability activation has no event of its own at `ce560a848`: keep its request line ("<Seat> activated <Card>.") and say so. `handle_action` then passes `submit_human_action` only the lines that remain.
3. Tests (`tests/test_finance_log_lines.py`), each through a real match made by `create_match` and moves sent through `GameSession.handle_action`, or through the engine's events on a seeded two-bot game: each template gives its line once, for both viewers alike; a bot's attack, a block, a liquidation, the Leverage tick and a Dark Pool firing each write their line (each fails at the base: the play note's "What the bot did"); a staged Dark Pool Order's line names no card and carries no card id; the opponent's draw names no card; no line has more than 8 words; no line has its number in both text and `amount`; no move writes two lines for one event (the old feed's "played" / "cast" / "resolved" triple for one card is three events, so three lines; name it if you judge it noisy and keep it).

### Step 2. What the board needs from the server (`modes/finance.py` `client_fields`, `handle_action`, `setup_game`)

Every new field goes in `mode_state`, for the viewer only where it is the viewer's own information. Each read is read-only (no event, no RNG).

1. **`finance_hand`** (§4.12 item 78): for each card in the viewer's hand, `{"cost": <_price(viewer, obj)>, "reason": <None or the engine's refusal>}`. While the viewer owes a main decision (their Trading Session or Settlement, no response window, block prompt or choice open for them), the reason is `_play_cost(viewer, card_id)`'s. While the viewer's response window is open (`fin_turn_state.pending_response_player == viewer`), it is `_response_cost`'s. Otherwise a short reason a person says ("Not your turn", "Choose your blocks first"). The hand of the other seat is never priced.
2. **`finance_attackers`**: during the viewer's Trading Session main step, each of the viewer's Traders mapped to None when `get_legal_attackers(viewer)` holds it, else `_trader_refusal(id, viewer, attacking=True)`.
3. **`finance_combat`** (§4.10 item 95): sent to both seats whenever this turn has attackers: the person's stored declaration during the Trading Session (`fin_turn_state.attackers_declared`), and after combat the attackers the combat manager took, until the turn ends. Its shape stays FIN-4's (`phase`, `attacking_player`, `defending_player`, `attackers`); `phase` is `"declare_blockers"` only while the defender is asked (`awaiting_blocks_from`, today's `_block_prompt`) and `"declared"` otherwise. The block panel opens only for `"declare_blockers"` and the defender.
4. **`finance_abilities`**: for each permanent the viewer controls with entries in `obj.state.activated_abilities`, a list of `{"index", "cost", "text", "targets"}` in index order (the Depths model, `depths_mode.py:70-84`). At `ce560a848` four Finance cards register one (Capital Skimmer, High-Speed Network, Order Matching Engine, Greeks Dashboard) and no served deck holds them; test with one placed on the battlefield.
5. **`finance_end`**, once the game is over: `{"winner": <player id or None>, "cause": <"bankruptcy" | "monopoly_position" | "fatigue" | "conceded">}`, read from the event log (the last `PLAYER_WINS` reason, else the loser's last `PLAYER_LOSES`; fatigue when the loser's last Capital loss was a `FATIGUE_DAMAGE`'s; conceded when the session finished with no losing event).
6. **The ability request** (§4.12 item 77): `handle_action` passes `request.ability_index` as it comes (an int, or None, which the engine reads as 0, FIN-7's contract), with `source_id` and `targets`. Drop the `hasattr` guard (`:147`): the field always exists.
7. **The bot's RNG**: "Scope", above.

Tests (in `tests/test_finance_board_fields.py`, each through a real match):
- with Dark Flow Engine in play, a Dark Pool Order whose printed cost is above the person's Liquidity and whose reduced cost is not: `finance_hand` gives the reduced cost and no reason (fails at the base: no field; the client's guess reads "Need N");
- during the bot's turn the person's hand reasons say so; the bot's hand is not priced;
- the person declares two attackers in the Trading Session: the person's own state holds them in `finance_combat` with `phase` `"declared"` (fails at the base: the attacker's board gets no `finance_combat`);
- a Trader that entered this turn is in `finance_attackers` with "<name> entered this turn";
- a Capital Skimmer on the person's battlefield is in `finance_abilities` with index 0 and 1 target;
- an ability request with `ability_index` 1 reaches the engine's action dict with `ability_index` 1 (a spy on `submit_human_action`'s `action_dict`; the row's server test);
- after a game a person loses, `finance_end` names the bot and `bankruptcy`;
- two sessions with one `rng_seed` and the bot holding a counter give the same bot response (fails at the base only when the roll is met; if you cannot reach it, say so and keep the test as a guard).

### Step 3. The client reads the server (`useFinanceGame.ts`, `finance.tsx`, `FinanceGameView.tsx`)

1. **Costs and reasons from the server.** A hand card's cost is `finance_hand[id].cost`, and it is playable exactly when `reason` is None; the hover title and the inspector's disabled reason are `reason`. `playRefusal`'s guess from the printed cost (`finance.tsx:181-194`) goes; a view with no `finance_hand` (spectator, replay) says "Cannot play right now", as FIN-5's fallback does. The response window (`games/finance/ResponseWindow.tsx`) offers an Order only when its `finance_hand` reason is None and shows the reason on the others.
2. **Attack selection** offers only Traders whose `finance_attackers` entry is None; another shows its reason on hover. Declared attackers (`finance_combat.attackers`) are marked on the attacker's own board (`isAttacker`), on both boards.
3. **The ability button.** A permanent with `finance_abilities` shows one control per ability (an icon and its cost, the text in a tooltip). Pressing one with no target sends `FIN_ACTIVATE_ABILITY` with `source_id` and `ability_index`; with a target, the next click on a fitting tile (or the opponent's Capital Reserve for "Trader or opponent") sends it, and Escape cancels. The hook's `activateAbility(sourceId, abilityIndex, targets?)` sends `ability_index`; `ability_id` goes from the hook (`useFinanceGame.ts:27`, `:39`, `:172-173`).
4. **Phase-aware buttons.** CLOSE MARKET becomes "Attack" in your Trading Session with attackers chosen, "Skip combat" with none, and "End turn" in Settlement. The requests stay `FIN_DECLARE_ATTACKERS` then `FIN_END_PHASE`, and `FIN_END_PHASE`.

Tests (vitest; each fails at the base): a card a reduction makes affordable is playable (the row's proof: `finance_hand` says cost 1 and no reason, Liquidity 1, printed cost 2); a card the server refuses shows the server's reason; a Trader the server says cannot attack is not selectable and shows its reason; after a declaration the declared Traders are marked on the attacker's board; the ability control sends `ability_index` 0 for the first ability and the clicked target; the button reads "Attack", "Skip combat" and "End turn" in the three cases.

### Step 4. The kit, the faces and the first screen

1. **Delete** the ticker (`TICKER_ITEMS`, `TickerTape`, its keyframes and mount: `:46-118`, `:1242`), the scanline overlay (`:1229` and its keyframes), the MTG fallbacks in `PHASE_LABELS` (`:126-131`), the market feed (`:1550-1590`, replaced below), the hand header's hint lines ("YOUR TURN — CLICK A CARD TO INSPECT, THEN PLAY", "AWAITING OPPONENT", `:1636-1640`), and every other standing advice sentence or decorative label the count finds. Search for each deleted name in `frontend/src` (`git grep -n "<name>" HEAD -- frontend/src`) before it goes.
2. **Mount the kit:**
   - `TurnBanner` above the board: `turn` from the active seat and game over; `prompt` for a decision the person owes ("Block?" during their block prompt, "Respond?" during their response window, the choice's own short prompt during a pending choice). It replaces the pulsing phase box's turn line and the hint lines.
   - `ActionLog` in the feed's place, with `entries` from `gameState.game_log`, `viewer` the person, and Finance's icon keys through the `icons` prop (no kit edit). It shows the bot's turn line by line and at most 6 lines at rest.
   - `Inspector` on right-click (and long-press) of any card, hand or board, in place of `CardDetailModal`: name, cost, current numbers (FIN-5's `traderNumbers`), type, full rules text, and each keyword's reminder (`flavor` is empty: no Finance card has any, `finance.md` §6). Escape and a click outside close it; it never covers the primary buttons.
   - `KeywordTip` for each keyword icon on a face: Alpha Strike, Leverage N, Arbitrage N, Dark Pool. Its sentence is the keyword's rule in a player's words (Alpha Strike: "+3 power when it attacks alone"; Leverage N: "Enters with N counters; each is +1 power and costs 1 Capital at your Market Close"; Arbitrage N: "On entering, gain N Liquidity if you have more Traders"; Dark Pool: "Staged face down; fires at the start of the next Trading Session"). Check each against the engine (`finance.md` §1 item 5; FIN-6's rules) before you write it.
   - `EndScreen` (§4.12 item 80) when `is_game_over`: `outcome` from `finance_end.winner`, `cause` in words from `finance_end.cause` ("<Seat> went bankrupt", "Monopoly Position won it", "<Seat>'s Book ran out", "<Seat> conceded"), `numbers` the two seats' final Capital Reserve and the turn, `onRematch` creating and starting the same match from `gameState.match_config` (copy `MCGameView.tsx:204-232`), `onBack` to the Draft page.
3. **Faces to budget** (§3.2 rule 1, §4.12 item 79). Every card face, in hand and on the board, carries `data-card` and holds at most 8 words: its name, its cost, its numbers (FIN-5's form), a type icon, keyword icons. No rules text at rest. A board tile's name fits its 130 px tile (`TraderTile`, `:494`): shorten what surrounds it, make the font fit, or wrap to two lines; never cut a name. Status chips (fresh, tapped, attacking) are icons with tooltips.
4. **The first screen** (§3.3 item 6, §4.12 item 79). At 1024×768 and 1440×900 every hand card's name and numbers and the primary buttons (Attack, Skip combat, End turn, the block and response controls) are inside the viewport, with no sideways scroll. One way: the hand moves above the side rails below 1280 px wide, and the tiles and faces get shorter; your choice, measured in Chromium.

Tests (vitest; each fails at the base):
- the word gate (the row's "word budget"): on FIN-5's `restFixture` rendered as the whole view (`FinanceGameView`, header included, as `FinanceGameView.test.tsx` mounts it), `checkAtRest` returns no fault (at most 100 words, at most 40 outside faces, each face at most 8, each log line at most 8); FIN-5's test that pinned the base counts is rewritten to this gate;
- no element of the at-rest view holds a card's rules text (each served card's `text` in the fixture is absent from the DOM at rest; it appears in the tooltip or the open inspector);
- the end screen names the winner and the cause, and its Rematch calls create then start with `match_config` (the row's proof);
- at rest the hand's first card is in the first screen: the structure that puts it there (for example its place in document order before the rails below `xl`), as FIN-5 tested the attack controls. happy-dom has no layout, so the measured proof is step 6's Chromium run;
- `ActionLog` mounted with a 12-line log shows 6 lines; a staged Dark Pool line shows no card name;
- Escape closes the inspector; right-click on a bot's tile opens it.

### Step 5. The walk and the corpus

1. **`tests/play/test_walk_finance.py`**, to PLAY-1's form ("How a game joins"), with no import side effects:
   - `create_body(seed)`: `{"mode": "human_vs_bot", "game_mode": "finance", "player_name": "Walker", "ai_difficulty": "medium", "player_deck_id": ..., "ai_deck_id": ...}`, the decks chosen by the seed so the walk seeds cover the 11 decks on the person's side (the route honors both ids, `routes/match.py:563-570`), the Draft door's pairing (High Frequency against Quant) among them.
   - `prepare(session, seed)`: `session.game.state.rng_seed = seed` (step 2.7 then seeds the bot).
   - `offers(state, seat)`: the moves the board offers, built from the person's state as the board builds them, each with the reason the board shows: at the person's main decision, `FIN_PLAY_CARD` per hand card (disabled with `finance_hand`'s reason), in the Trading Session a few `FIN_DECLARE_ATTACKERS` built from `finance_attackers` (each single able Trader, all of them; never one equal to the stored declaration, which would change nothing), `FIN_END_PHASE`; at the person's response window, `FIN_PLAY_RESPONSE` per Order in hand that `finance_hand` allows, and `FIN_PASS_RESPONSE` (no disabled response: at `ce560a848` a refused response closes the window, FIN-4's rule in `_run_priority_loop`, `finance_turn.py:1040-1078`, so the walk would read it as a refusal that changed the state; the board disables such an Order, so a person cannot send one; name it in your report); at the person's block prompt, no blocks and a few assignments of able blockers; at a pending choice the person owes, route `"choice"`, one offer per option for a single pick, and for a pick of k the choice's `heuristic_pick` and the first k. `exact_reasons` is true if every refusal repeats the offered reason word for word; if one kind cannot, set it false and say which.
   - `settle(session)`: yield (`await asyncio.sleep(0)`) until `waits_on_person(session, person)` or `session.is_finished` (PLAN §4.2, "Walks of a game whose loop runs in `/start`'s task").
   - `running()`: turns the replay archive off while the walk runs (patch `src.server.replay_archive.archive_match` to return None, and put it back), so `run_game_session` writes nothing under `storage/replays` (`routes/match.py:955-978`).
   - `weight(offer)`: plays and attacks up, `FIN_END_PHASE` down.
   - `max_actions`: about three times the longest walk you measure over your seeds.
   - Tests: the walks of 6 or more seeds meet no break and end in game over; the committed corpus is a fresh walk; the corpus folder holds its seeds only; the corpus holds no raw id; the person wins one corpus walk and the bot another. Copy the planted-fault tests of `test_walk_scp.py` only where Finance needs its own plant (a reasonless refusal, a refused enabled offer); the walk's own faults are PLAY-1's and tested there.
   - A walk fault whose cause is in a file you do not own (the engine, the session) is reported with its seed, step and request, and that seed's test is a strict xfail naming the cause and the unit that owns the file. Never drop a seed to make the run pass.
2. **The first corpus**: `python3 -m tests.play.walk finance --seed <n> ... --write` once, for 2 or 3 seeds (a person's win and a bot's win; under about 1 MB gzipped in all; give the size). You commit it (PLAN §4.2: only the unit that creates a game's folder does).
3. **`frontend/src/test/corpus/finance.test.tsx`**: reads `tests/fixtures/corpus/finance/seed-*.json.gz` with Node's `zlib`, renders each state at which the person owes a main decision at rest (no prompt open), as the view renders it, and runs `checkAtRest` on it; every render passes, and the test names the seed and the state index of any fault. It counts text by walking `childNodes`, as `wordsAtRest.ts` does (happy-dom 15's tree walker returns no text nodes, PLAN §4.9 item 135).

### Step 6. Check in Chromium, the recording, then the suite

1. **Chromium** (the real proof of the first screen): with step 0.5's harness, mount the board at a mid-game state from your corpus (the person's Trading Session, a full hand) at 1024×768 and 1440×900. Report: every hand card's name box inside the viewport (top and bottom y), the primary buttons' positions, no sideways scroll, the page's word count at rest by `countWords` in the page, and screenshots in your scratch folder. A miss is fixed, not reported as a gap.
2. **The recording.** `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.head.json`; compare it with step 0's whole, every differing path grouped (FIN-6's `rec_diff.py` and `rec_group.py` in `hd/w4/FIN-6/`). Expected: `mode_state`'s new fields; `game_log`'s lines (the event lines, and no AI-only lines); the bot's play from the first seeded eagerness roll, if the recorded game meets one (step 2.7). Name each with its cause. If the bot's play differs anywhere else, the cause is a read that is not read-only, or a line that orders by raw id after your extra cost queries drew more ids (PLAN §5, the id row): find which, and report it for FIN-7 (the engine) with the first differing event.
3. Then the proofs.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| # | Item | Found by | Step |
|---|---|---|---|
| §4.10 95 | `finance_combat` is sent only while a block is asked, so the attacker's own board never shows its declared attackers | FIN-4 | 2.3, 3.2 |
| §4.12 77 | The ability button sends `ability_id`; the server reads `ability_index` (`useFinanceGame.ts:172-173`, `modes/finance.py:143-149`) | FIN-5, FIN-6 | 2.6, 3.3 |
| §4.12 78 | The play reason guesses from the printed cost, so a card a reduction makes affordable reads as unaffordable | FIN-5 | 2.1, 3.1 |
| §4.12 79 | The hand is below the first screen; tile names are cut at 130 px; no element carries `data-card` | FIN-5 | 4.3, 4.4, 6.1 |
| §4.12 80 | The end screen names no winner or cause and has no Rematch (`FinanceGameView.tsx:114-133`) | FIN-5 | 4.2 |
| §4.12 96 | A walk of a game whose loop runs in `/start`'s task turns the replay archive off and settles on `waits_on_person` | PLAY-1 | 5.1 |
| §3.1, Finance | The feed never logs the bot's attacks, blocks, damage, liquidations, the Leverage tick, a Dark Pool firing or draws (`finance.play.md`, "What is not clear") | the play note | 1 |
| §3.2, Finance | 310 words on the page at rest, the ticker and the scanlines | the play note | 4 |

## Proofs

Run the Python from your worktree root with `PYTHONPATH=.`, the client from `frontend/` with your own `cacheDir` and `--minWorkers=1 --maxWorkers=4`.

1. **Each regression test fails at the base and passes at your head.** PLAN §4.2's form: with everything committed, `git diff ce560a848..HEAD -- src/server/modes/finance.py frontend/src/games/finance.tsx frontend/src/games/finance frontend/src/pages/FinanceGameView.tsx frontend/src/hooks/useFinanceGame.ts frontend/src/hooks/useFinanceSounds.ts | git apply -R`, run the tests, then `git checkout -- <those paths>`; `git status --short` empty before and after. Paste both runs.
2. **The log test** (`tests/test_finance_log_lines.py`) passes; list each template with one example line.
3. **The walk and the corpus**: `python3 -m pytest -q -p no:cacheprovider tests/play/test_walk_finance.py` passes; give its time, the seeds and how each walk ended, and the corpus files' sizes.
4. **The word budget**: the vitest word gate and `frontend/src/test/corpus/finance.test.tsx` pass; give the at-rest counts (total, outside faces, the largest face) before and after.
5. **The client**: the step 0.2 command and the new tests pass; `npx tsc --noEmit` exits 0; `npm run build` exits 0 with its output in scratch; `hd-bots/frontend/node_modules/.vite` keeps its mtimes (compare before and after).
6. **The server**: step 0.1's command passes apart from the ids you name; `python3 -c "import src.server.main"` exits 0.
7. **Chromium**: step 6.1's numbers at both sizes, with the screenshots' paths.
8. **Deletions have no caller**: `git grep -n "TICKER_ITEMS\|TickerTape\|fin-scanline\|_log_ai_action\|PRECOMBAT_MAIN\|ability_id" HEAD -- frontend/src/games/finance.tsx frontend/src/games/finance frontend/src/pages/FinanceGameView.tsx frontend/src/hooks/useFinanceGame.ts src/server/modes/finance.py` prints nothing; for each other name you delete, `git grep -n "<name>" HEAD -- .claude .codex scripts prompts src frontend/src tests` finds nothing outside your files.
9. **`ci_quick`**: `scripts/ci_quick.sh --base ce560a848 finance` passes apart from the ids you name.
10. **suite_diff** (PLAN §2.1), with the base files the run's prompt names. Every difference is a new id of yours (all passed), an id you changed on purpose in a file you own (named), a test your change flips in a file you do not own (named under "Tests your change flips"), or the Finance recording. Rerun any other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## Tests your change flips

You do not own these; do not edit them. Name each in your report with the commit, the cause and what it should now hold (PLAN §4.2).

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]`: changed on purpose (step 6.2). The wave's integration re-records it on the merged head, after FIN-7 also changes it.
- Any test in a `tests/test_finance_*.py` file (FIN-7's) or under `tests/server/` that reads a Finance log text or `finance_combat`. Expected: none, if steps 1 and 2 keep the texts and shapes they name.

## What must not change, and the recording rule

- Every request the board sends but the ability's, and every answer the server gives.
- The engine and the rules: the bot's play changes only where step 2.7 seeds a roll.
- FIN-4's block prompt and response window, FIN-5's numbers form, Derivative badges, choice panel and Escape behavior.
- The spectator and replay views (`SpectatorView.test.tsx`, `ReplayView.test.tsx` pass; they mount the board).

**Recordings** (PLAN §4.2). This unit changes what the server sends for Finance. Record to scratch (step 6.2), check that every difference is the intended one, name each with its cause, and list the recording test as changed on purpose. Do not commit a client-state recording. Finance's walk corpus is yours to create and commit this once; after this wave it follows §4.2 like any recording, and the wave's integration re-walks it on the merged head with FIN-7's engine.

## Rules every wave-5 unit follows

- **Base.** `ce560a848` (wave 4 merged with its closing, on `hd-bots`). Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`. Run the client through the coordinator's linked `node_modules` with your own `cacheDir`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no ladder, no tournament and no long-lived process; a Vite harness or server you start runs on a free port and is stopped by its PID. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree (proof 8's command). A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** The run's prompt names the wave's base files (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848` on the Linux suite box; pytest's last line `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Scratch files, XML, screenshots, recordings and harnesses go in the scratch folder the run's prompt names, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Each open item's reproduction at the base, and the same check at your head.
- As built:
  - the `log_line` templates, one example line each, and what each hides;
  - the `mode_state` fields with one example each from the recording;
  - the kit parts mounted, the Finance icon map, and the KeywordTip sentences with the code each was checked against;
  - the faces: what a hand face and a board tile show at rest, and how tile names fit;
  - the layout change that puts the hand on the first screen;
  - the walk's offers, weights, seeds, `max_actions` and how it was measured, and the corpus seeds with how each ended.
- The at-rest word counts before and after (total, outside faces, the largest face), and Chromium's numbers at both sizes.
- Every recording difference, with its cause.
- Every test id added, deleted or changed in outcome, with the reason, the flipped ones in files you do not own among them.
- Design calls you made, with the reason: the log's words, the end screen's causes, the button labels, the ability targeting, anything the brief left open.
- What this brief asked that you did not do, and why.
- Breaks for other units, one line each. Include: the engine's `action_log_handler` and its calls in `finance_turn.py` have no setter once this lands (the next owner of that file deletes them); a person's ability activation has no event of its own, so its line is a request line (FIN-7 or FIN-9, if an event is added); the client builds its offers from `_play_cost`, `_response_cost` and `get_legal_attackers`, and once FIN-7's `legal_actions` is merged the next owner of `modes/finance.py` (FIN-10) can send that list instead; the `?` sheet and the Rules button wait for FIN-11's wiki; `LOG_LINES_AT_REST` is not exported from the kit's index until CATS-8's change merges; a refused response closes the person's window instead of asking again (`_run_priority_loop`; the board no longer sends one, so it is for the next owner of `finance_turn.py` to judge).
