# FIN-3: Finance: attack with several Traders, and the scaffolding torn out

Wave 2. Needs FIN-1 (merged on `hd-bots`). Runs beside FIN-2, with disjoint files. Later units that need it: FIN-4 (the human block step and the response window). Plan: `docs/draft-door/PLAN.md` §4.7, Finance row FIN-3, and §2.2 row 5. Brief written 2026-12-13.

## Goal

The owner asked for the breaks a player meets to be fixed and the badly written code torn out. This unit does both in Finance.

- **The break.** A person can attack with only one Trader per turn (`finance.play.md` break 5). Each click on a Trader sends a declaration that names that one Trader, and the engine keeps only the last declaration. The board also offers "click an enemy Trader", which the engine ignores (break 6).
- **The bad code.** The Finance engine still carries the scaffolding parallel agents left while they wrote it: guarded imports of modules that exist, `_HAS_*` flags nothing reads, "unit-test mode" branches, and two call wrappers, `_call_ai` and `_invoke_combat`. The wrappers turn any `TypeError` into a silent pass. That is how the bot's swapped `choose_blockers` call hid from every difficulty until FIN-1.

**What a player sees when it is done:**
- On your turn's Trading Session, clicking one of your Traders that can attack marks it ATK and adds it to the attack. Clicking it again takes it back. Pressing CLOSE MARKET runs combat with every marked Trader. Today only the Trader clicked last attacks.
- Enemy Traders are no longer offered as targets. The hint no longer says "click an enemy Trader".
- The "⚔ ATTACK DIRECT" button is gone. At 1024×768 it sat off-screen (break 11).
- Nothing else changes in play. Bot games play the same, event for event.

**What a caller sees:**
- An error inside a bot method (`choose_play_action`, `choose_attackers`, `choose_blockers`, `choose_discard`, `choose_response_action`) or inside a combat-manager call now reaches the caller of `run_turn`.
- Before this unit, the turn manager swallowed it and played on as if the bot had passed. Measured by this brief's writer with `swallow_probe.py` (in the run's scratch folder, under `hd/w2/_plan/fin/`): 33 AI-against-AI games, over all 11 served decks at easy, medium and hard. They made 11,521 wrapped calls, and the wrappers swallowed no exception. So no bot raises today; this change only stops hiding the next one.
- How the server reports a turn that raises is the server loop's business (SRV-2), not this unit's.

## Read first

- PLAN §4.7 (Finance rows FIN-1 to FIN-5), §2.1 (the proof rule; "identical" means id-free), §2.2 row 5, §2.5 (scaffolding removal: one seeded headless game, recorded before the edit), §4.2 ("Recordings", "A test that fails at the base", "Machine"), §4.8 (the FIN-1 row).
- `docs/draft-door/games/finance.md`:
  - §3, "Order of calls";
  - §5 items 2 to 4;
  - §6 break 4, and the "Declared attackers are never highlighted" line;
  - §7 unit 4.
- `docs/draft-door/games/finance.play.md`: breaks 5, 6 and 11, and "What is not clear" ("What my attack did").
- `docs/draft-door/dead-code.md` §G (the `_call_ai` clone shared with Depths) and §I (broad excepts, scaffolding markers).
- Wave-1 reports:
  - `wave-1/reports/FIN-1.md`, section "`_call_ai` swallows the error";
  - `wave-1/reports/DEP-1.md`, and its `tests/test_depths_event_log_unchanged.py`, the model for the event-log proof;
  - `wave-1/reports/INTEGRATION.md`, its Finance intake.

## Files you own

- `src/engine/finance_turn.py`, `src/engine/finance_combat.py`, `src/engine/finance.py`.
- `frontend/src/games/finance.tsx`. Only the attack selection, as in step 6.
- `scripts/play/finance_wet_test.py`, only its three `tm._invoke_combat(...)` calls (`:286-306`). This file is not in the plan's row; see step 4.
- New: `tests/test_finance_multi_attack.py`, `tests/test_finance_bot_errors_surface.py`, `frontend/src/games/finance.test.tsx`.

## Do not touch

- `src/cards/finance/**` and `tests/test_finance_card_bugs.py`. FIN-2 owns them this wave.
- `src/server/**` and `frontend/src/types/game.ts`. SRV-2 owns them this wave.
- `src/ai/finance_adapter.py`. FIN-10 deletes it. Its comment at `:1401` names the deleted `depths_adapter._simulate_action`; it goes with the file.
- `frontend/src/hooks/useFinanceGame.ts`, `frontend/src/pages/FinanceGameView.tsx`, and every other Finance client file.
- `tests/fixtures/**`.
- These belong to other units:
  - the human block step, the response window and its swallow of the human's handler (`finance_turn.py:972-979`), refusal reasons, the human discard prompt: FIN-4;
  - board tiles and reachability at 1024 wide: FIN-5;
  - the Order-timing docstring (`finance_turn.py:19-21`), dead card flags, the Dark Pool staging code (`:796-847`), activated abilities: FIN-6;
  - feed lines, button labels and word counts: FIN-8.

## Open items (reproduce each first, at the base, before any edit)

1. **`_call_ai` and `_invoke_combat` swallow a `TypeError`** (FIN-1, PLAN §4.8).
   - `_call_ai` (`finance_turn.py:1733-1746`) retries a call that raised `TypeError` with two arguments, then turns any exception into `None`.
   - `_invoke_combat` (`:1754-1778`) retries with one argument, then returns `[]` on any exception, also from the await.
   - `_poll_response` does the same for the bot's response (`:967-970`, `except Exception: return None`).
   - Reproduce with a stub bot whose `choose_blockers` raises `TypeError("boom")`. At the base, `_run_combat` returns as if no block was declared.
2. **One attacker per click.**
   - Measured by this brief's writer with `attack_probe.py` (same scratch folder), driving `_run_trading_session` with a scripted human handler:
     - one declaration naming three Traders gives three `ATTACK_DECLARED`, and all three hit;
     - three declarations of one Trader each give one `ATTACK_DECLARED`, the last;
     - a declaration naming one Trader twice, `[A, A]`, gives two `ATTACK_DECLARED`, and A's damage is dealt twice.
   - So the engine takes a whole attack in one declaration (`:609-614` replaces the list). The break is the client, which sends one Trader per click (`finance.tsx:1015-1025`). The repeated id is an engine bug.

## Change

Order matters. Record first, then remove the scaffolding in one commit per file, then the wrappers, then the attack.

1. **Record at the base, before any edit** (PLAN §2.5). Write a scratch script, kept outside the repo, modelled on `tests/test_depths_event_log_unchanged.py`. Run each game in its own interpreter, with:
   - `PYTHONHASHSEED=0`, `random.seed(seed)` and `uuid.uuid4` seeded before `src` is imported;
   - the game wired the way `scripts/play/finance_tournament._run_game` (`:172-264`) wires it: two `FinanceAIAdapter` seats, `FinanceCombatManager(game.state, game.pipeline)`, `run_turn` until the game ends or 80 turns. FIN-1's `probe_blocks.py` (run's scratch folder, under `hd/w1/FIN-1/`) shows how to capture the `Game`.

   Record four games:
   - FINA_high_frequency against FINA_quant, at medium and at hard;
   - FINA_derivatives against FINA_dark_arbitrage, at medium;
   - FINM_risk_hedge against FINX_voltron_premium, at medium.

   For each, record every event of `state.event_log` as its type and payload, plus the turn count and the winner, with ids renumbered by `src.ai.core.fork.renumber` over `game_ids(game)`. Run the base twice. The two runs must be identical. If they are not, find the order dependence before you edit anything, and report it.

   Also run `python3 -m pytest -q tests/server/test_client_state_snapshots.py -k finance`. It passes at the base.
2. **Reproduce open items 1 and 2.**
3. **Remove the scaffolding, one commit per file.**
   - **`src/engine/finance.py`:**
     - the "Parallel agents are writing" docstring lines `:7-11`;
     - the `find_spec` probes `_HAS_FINANCE_COMBAT` and `_HAS_FINANCE_TURN` (`:33-51`), which nothing reads;
     - the `ImportError` fallbacks of `create_combat_manager` (`:564-571`) and `create_turn_manager` (`:573-578`);
     - `on_game_start` and `on_turn_start` (`:630-643`), which nothing calls. The docstring at `:83` names `on_game_start`; make it name the real caller, `Game.setup_finance_player` (`src/engine/game.py:263-264`).
     - `register_ai_player` (`:645-655`) builds a medium `FinanceAIAdapter` that is never used: no `game.finance_turn_manager` exists anywhere in `src`. Reduce it to `game.turn_manager.set_ai_player(player_id)`. The server mode registers the real adapter (`src/server/modes/finance.py:44-52`).
   - **`src/engine/finance_combat.py`:**
     - the guarded `FIN_TRADER` (`:52-60`), and the subtype fallback in `_is_fin_trader` (`:117-119`);
     - the exception fallback in `_has_trample` (`:69-81`), leaving one plain `has_ability(obj, "trample", state)` call. No Finance card defines `abilities` (checked at the base). If a recorded game raises there, stop and report it;
     - the guarded `queries` import (`:84-102`);
     - the "unit-test mode" branches. These are `:549-564` (the comment) and `:573-576` in `_apply_damage`, `:655-658` in `_adjust_capital_reserve`, and in `_emit` (`:670-697`) everything but one `self.pipeline.emit(event)`. `EventPipeline` has only a synchronous `emit` (`src/engine/pipeline/core.py:25`), and every construction in `src`, `tests` and `scripts` passes a pipeline (searched). `create_combat_manager` builds it without one, and `Game._connect_subsystems` sets it (`game.py:138-144`).
     - `clear_summoning_sickness` (`:624-639`), with the turn manager's "belt-and-braces" call to it (`finance_turn.py:356-364`). Pre-Market already clears sickness at `:342-354`.
     - In the module docstring: the ownership note (`:24-25`), and the overflow lines (`:13`, `:18-19`). Blocked damage overflows only with trample (`:448-451`). Make the docstring say so.
   - **`src/engine/finance_turn.py`:**
     - the docstring note on guarded imports (`:23-24`), and the guarded imports with their fallbacks (`:50-78`);
     - the `getattr(CardType, ...)`, `getattr(EventType, ...)` and `hasattr(ZoneType, ...)` guards on members that exist (checked at the base). These are `:711`, `:739-744`, `:1021`, `:1245`, `:1274-1276`, `:1483`, `:1605`, and the `ImportError` guards at `:1308-1312` and `:1335-1338`;
     - `_run_combat`'s "not yet available" `None` check (`:436-439`). Every Finance session wires the combat manager (`src/server/modes/finance.py:55-58`), and so does every test that runs combat (searched). If suite_diff shows a test that runs a Trading Session with no combat manager, report it, and keep the check with a one-line reason.
     - the legacy `spell_effect`/`cast_effect`/`effect` branch (`:1199-1216`). Measured by this brief's writer: every Order and Strategy among the 353 Finance cards that is not a Dark Pool Order has a callable `resolve`, which wins first (`:1164-1167`). FIN-2 deletes Low-Latency Strike's `cast_effect` at the same time; each half is safe alone.
     - `_activate_ability` (`:1369-1401`), its branch in `_action_loop` (`:601-607`) and `ACTION_ACTIVATE` (`:88`). It imports `finance.activate_ability`, which does not exist, and swallows the error, so it has never done anything. FIN-6 builds the real activated-ability path. A `FIN_ACTIVATE_ABILITY` the server forwards then falls through the action loop, as it effectively does today.
     - `ACTION_DISCARD` (`:89`), which nothing reads;
     - the MTG-compat no-op phase overrides (`:1780-1794`). Only the base `TurnManager.run_turn` calls these methods (`src/engine/turn.py:178-197`), and Finance overrides it.
4. **The wrappers, one commit.**
   - Delete `_call_ai` and `_invoke_combat`. Call the bot and the combat manager directly at `:449`, `:454-456`, `:471-473`, `:484-486`, `:493-499`, `:578` and `:1637`, keeping `_maybe_await`.
   - Keep the `ai is not None` checks. A seat marked AI with no adapter (`set_ai_player`) stays legal: tests and `register_ai_player` use it.
   - In `_poll_response`, keep the `hasattr(ai, "choose_response_action")` check, and remove the `try`/`except` around the call (`:967-970`).
   - Point the three `tm._invoke_combat(...)` calls in `scripts/play/finance_wet_test.py` (`:286-306`) at the combat manager's methods. `tests/test_finance_two_pilot_block_window.py` drives that harness. FIN-10 deletes both later.
5. **The engine side of the attack.** At `_action_loop`'s `FIN_DECLARE_ATTACKERS` branch (`:609-614`), a declaration still names the whole attack, and it replaces the previous one. Drop repeated ids, keeping the order, so a Trader named twice attacks once.

   This keeps replace, not the append that `finance.md` §7 unit 4 proposed: with replace, a player can take an attacker back before combat. Report this design call.
6. **The client side of the attack, in `frontend/src/games/finance.tsx`.**
   - Replace the single `selectedAttackerId` (`:954`) with the set of attacking Trader ids.
   - **Clicking.** A click on one of your Traders that can attack (`selectableMyTraders`, `:985-988`) toggles it in or out of the set. It then sends the whole set at once with `onDeclareAttackers(set.map(id => ({ attacker_id: id })))`. Send no `target_id`. The server forwards `attackers` as it is (`src/server/modes/finance.py:175-182`). Each click also makes the server write its "declared attackers." feed line (`_add_log`). That stays until SRV-2 and FIN-8 build the feed from engine events. Say so in your report.
   - **Marking.** A Trader in the set shows the existing ATK badge: `TraderTile`'s `isAttacker` (`:353`, `:369`, `:395-399`), which `TradingFloorRow` passes as `false` today (`:874`). Keep a marked Trader clickable, so it can be taken back.
   - **Clearing.** The set clears when `currentPhase` leaves the Trading Session (`inTradingSession`, `:984`) or the turn changes. The server does not send the declared attackers. FIN-4 owns `src/server/modes/finance.py` next and can send them in `mode_state`; until then the board shows what it sent.
   - **Enemy Traders.** Delete `selectableOppTraders` (`:990-993`) and `handleOppTraderClick` (`:1015-1019`). The opponent's row gets no selection and no click handler (`:1381-1383`).
   - **The button.** Delete `handleAttackPlayer` (`:1021-1025`) and the "⚔ ATTACK DIRECT" button (`:1172-1185`).
   - **The hint.** The line at `:1349-1357` offers enemy Traders. Make it one true line of at most 8 words, saying that combat runs when CLOSE MARKET is pressed. FIN-8 rewrites the buttons later.
   - **The SELECTED TRADER panel.** The right-rail panel (`:1464-1493`) lists each Trader in the attack, by name and current power and toughness, one line each. Its button clears the attack by sending an empty set.
   - Keep `FinanceGameBoardProps` and the type of `onDeclareAttackers` as they are. `FinanceGameView.tsx` and the Spectator and Replay tests depend on them.

## Proof

1. **Event logs.** Run the step-1 script at the scaffolding commits' head (after step 4) and at your final head. Each of the four games must equal the base recording, ids renumbered: every event's type and payload, the turn count and the winner. Show the event counts per game.
2. **No scaffolding left.** `grep -nE "_HAS_|except ImportError|Agent [0-9]|unit-test mode|not yet available|in flight|Parallel agents|getattr\(CardType|getattr\(EventType|hasattr\(ZoneType" src/engine/finance.py src/engine/finance_turn.py src/engine/finance_combat.py` prints nothing.
3. **No caller left.** Search the places the rules list for each deleted name: `_call_ai`, `_invoke_combat`, `clear_summoning_sickness`, `on_game_start`, `on_turn_start`, `_activate_ability`, `ACTION_ACTIVATE`, `ACTION_DISCARD`, `_HAS_FINANCE_MODULE`, `_HAS_COMBAT_MODULE`, `_HAS_FINANCE_COMBAT`, `_HAS_FINANCE_TURN`.
   - The only hits allowed are other games' methods of the same name: `depths_turn.py`'s `_call_ai`, and other modes' `on_turn_start` and `clear_summoning_sickness`. Name each one you leave.
   - For `_run_beginning_phase`, `_run_main_phase`, `_run_combat_phase` and `_run_ending_phase`, the only callers allowed are `turn.py:178-197` and other games' turn managers.
4. **The legacy-branch census.** A short script prints every Order or Strategy in `src.cards.finance.FINANCE_CARDS` that is not a Dark Pool Order and has no callable `resolve`. It prints none, at the base and at your head.
5. **Regression tests that fail at the base and pass at your head.** Show both runs, at the base with your source change reversed as described in the rules below.
   - `tests/test_finance_bot_errors_surface.py`. One parametrized test per call site. A stub bot raises `TypeError` from:
     - `choose_play_action`, inside `_action_loop`;
     - `choose_attackers` and `choose_blockers`, inside `_run_combat`;
     - `choose_discard`, at Market Close with 8 cards in hand;
     - `choose_response_action`, while an Order is on the stack.

     Add a stub combat manager whose `declare_blockers` raises `TypeError`. In each case the `TypeError` reaches the caller.
   - `tests/test_finance_multi_attack.py::<repeated id>`. A human declaration `[A, A]`, through a scripted `human_action_handler`, gives one `ATTACK_DECLARED` for A, and A's damage is dealt once.
   - `frontend/src/games/finance.test.tsx`. Model it on `frontend/src/games/depths.test.tsx`, and mock `useFinanceSounds`. Render `FinanceGameBoard` in your Trading Session with two of your untapped, non-sick Traders A and B and one enemy Trader. Then:
     - click A: `onDeclareAttackers` is called with `[{attacker_id: A}]`, and A shows ATK;
     - click B: it is called with `[A, B]`;
     - click A again: it is called with `[B]`, and A no longer shows ATK;
     - the enemy tile is disabled, and clicking it calls nothing;
     - the DOM holds neither "ATTACK DIRECT" nor "ENEMY TRADER";
     - after a re-render with `currentPhase` `SETTLEMENT`, no Trader shows ATK.

     At the base, the first click calls nothing, so the test fails.
6. **Behaviour proofs that pass at the base too,** in `tests/test_finance_multi_attack.py`:
   - One declaration of three Traders, then `FIN_END_TURN`, through a scripted `human_action_handler`, against a defender with no untapped Trader. It gives three `ATTACK_DECLARED`, and the defender's Capital falls by the sum of the three attackers' `get_power` values, read just before combat.
   - A second declaration naming two of them leaves only those two attacking.
   - Use Traders without static query effects. ENG-ZONE changes those this wave.
7. **The Finance suite.** `python3 -m pytest -q -p no:cacheprovider tests/test_finance*.py tests/test_fina.py tests/test_fin_*.py` passes, apart from the tests that failed at the base, which you name.
8. **The recording is unchanged.** `python3 -m pytest -q tests/server/test_client_state_snapshots.py -k finance` passes at your head. Nothing this unit does changes what a seeded game plays or what the server sends. A difference here is a defect: find it.
9. **The client.** From `frontend/`:
   - `npx vitest run src/games/finance.test.tsx src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx`;
   - `npx tsc --noEmit`;
   - `npm run build`.
10. **Imports.** `python3 -c "import src.server.main"`.
11. **suite_diff.** Zero changed ids. The new ids are the only differences.

## What must not change, and the recording rule

- How a bot-against-bot game plays: proofs 1 and 8.
- What the server sends, and the shape of the attack request: a list of `{attacker_id}` dicts.
- `FinanceGameBoardProps`, the bot adapter, and every card.
- **The recording rule** (PLAN §4.2). A deliberate change to how a game plays, or to what the server sends, re-records that game's fixture after every difference is checked. This unit makes no such change, so `tests/fixtures/client_state/finance.json.gz` must still match. Do not commit a recording.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names (`hd-bots` at `2ecfae5aa` unless told otherwise). Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, run the sparse checkout in `CLAUDE.md` first, and add any directory your files need.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once (parallel agents reset the main checkout). Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Never stop a process by pattern.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded.
  - While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for the proof.
  - No tournament, no ladder, no long-lived process.
  - Link `frontend/node_modules` to `hd-bots`' packages, and give every Vite or vitest run its own `cacheDir` in your scratch folder (PLAN §4.2). Otherwise Vite re-optimizes into `hd-bots/frontend/node_modules/.vite/deps`, under the coordinator's running client.
- **Scratch.** Scratch files go in the folder the run's prompt names, never `/tmp` and never the repo. The repository is public: nothing you commit holds a key, a token or a private path.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
  - For the base run, reverse only your source change in your own worktree: `git diff <base>..HEAD -- <source files> | git apply -R`.
  - Run the test, then `git checkout -- <those files>`.
  - `PYTHONPATH=<hd-bots>` alone still imports your worktree's `src` (PLAN §4.2).
- **Deleting a path or a name.** First grep for it in `.claude/`, `.codex/` (read tracked files with `git show HEAD:<path>` if the sparse checkout hides them), `scripts/`, `prompts/`, `Makefile`, `deploy.sh`, `Dockerfile`, `src/`, `frontend/src/` and `tests/`. A hit outside the files you own stops that deletion. Report it.
- **suite_diff** (PLAN §2.1). The run's prompt names `base.xml` and `base_direct.txt`, made once at the wave base.
  - At your head, run the two commands at the top of `scripts/safety/suite_diff.py`, into `after.xml` and `after_direct.txt`.
  - Then run `python3 scripts/safety/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`.
  - Rerun each differing id twice at the base and twice at your head. An id whose outcome changes between runs of one commit is flaky: list it, and it does not count.
  - Keep the XML files out of the repo.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output.
- The event-log comparison: per game, the event count and the turn count, and whether base and head are identical. Include the two base runs.
- Each deleted name, with the search that found no caller and the hits you left, and why.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
