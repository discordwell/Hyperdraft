# FIN-2: Finance: one FINA card factory, one Dark Pool flag

Wave 2. Needs FIN-1 (merged on `hd-bots`). Runs beside FIN-3, with disjoint files. Later units that need it: FIN-6 (dead flags and cards), FIN-9 (the bot's Dark Pool plans). Plan: `docs/draft-door/PLAN.md` §4.7, Finance row FIN-2. Brief written 2026-12-13.

## Goal

The owner asked for the breaks a player meets to be fixed and the badly written code torn out. In Finance, four card files each carry their own copy of the six card factories, and the copies disagree on how a Dark Pool Order is marked: High Frequency (HF) sets `card_def.dark_pool`, Dark Arbitrage (DA) sets `card_def._dark_pool`, Derivatives sets neither. The engine reads `_dark_pool`. So the HF Dark Pool Orders never stage: they resolve with no effect and go to the graveyard. And DA's two cost reducers read `dark_pool`, so they never discount DA's own Dark Pool Orders.

This unit puts the factories in one module with one flag, `_dark_pool`, the name the engine and the legacy bot already read.

**What a player sees when it is done:**
- The Draft door's human deck (FINA High Frequency) holds 4 Dark Pool Flash Orders. Each now stages face-down: the Dark Pool panel reads ACTIVE, and the card is not in the graveyard. When the bot's next Trading Session starts, it fires, and the player picks the opposing Trader that takes 2 damage. The bot's turn does not wait for that pick yet (open item 3). Before this unit, the card cost 1 Liquidity, went to the graveyard and dealt nothing (`finance.play.md` break 7).
- Spoofed Bid and Regulatory Halt (HF, in no served deck today) stage and fire the same way.
- In the Dark Arbitrage deck, Dark Flow Engine and Shadow Protocol Module make each Dark Pool Order cost 1 less, as printed. Today they discount nothing.
- The right-click card box of an HF card no longer repeats its type: "TRADER — TRADER" becomes "TRADER". The factories stop adding a subtype that only restates the card type (see step 3).

**What a caller sees:** `src/cards/finance/fina/factories.py` is the only place a FINA card is built. Every Order carries `_dark_pool` (a bool) and `_dark_pool_consumer`. No card carries `dark_pool`.

## Read first

- PLAN §4.7 (Finance rows FIN-2 to FIN-9), §4.2 ("Recordings", "A test that fails at the base", "Machine"), §2.1 (the proof rule), §3.1 (Finance row), §3.6 (Finance's design call on Order timing, which is FIN-6's), §5 (the Finance doubts row).
- `docs/draft-door/games/finance.md`:
  - §2, the "Dark Pool fires on the opponent's next Trading Session" bullet;
  - §5 item 5 (the four factory copies);
  - the end of §5 (Dark Flow Engine and Shadow Protocol Module check `dark_pool`; the flags written and never read);
  - §6 break 6;
  - §7 unit 5.
- `docs/draft-door/games/finance.play.md`, break 7 (Dark Pool Flash Order seen doing nothing) and break 13 ("TRADER — TRADER").
- Wave-1 reports: `wave-1/reports/FIN-1.md`, `wave-1/reports/INTEGRATION.md` (its Finance intake and "Closing"), and `wave-1/reports/SRV-1.md` (how the client-state recorder works).
- The code, as it is at `hd-bots` `2ecfae5aa`:
  - `src/engine/finance_turn.py:796-847`: staging. `:801` reads `card_def._dark_pool`. `:807-815`: a new Order replaces a staged one. `:826-845`: the card's `setup_interceptors` is run again at staging. `:1049-1051`: a Dark Pool Order cannot be cast as a response.
  - `src/engine/finance.py:187-226` (`_register_dark_pool_trigger`): at any `PHASE_START` of `trading_session` with the slot full, it clears the slot and emits `FIN_MARKET_EVENT` with `obj_id`.
  - `src/engine/finance_turn.py:670-680`: the `QUERY_COST` reduction that Dark Flow Engine and Shadow Protocol Module feed.
  - `src/ai/finance_adapter.py:353-365` (`_is_dark_pool_order` reads `_dark_pool`). Read only.

## Files you own

- `src/cards/finance/fina/high_frequency.py`, `derivatives.py`, `quant.py`, `dark_arbitrage.py`.
- New: `src/cards/finance/fina/factories.py`.
- `tests/test_finance_card_bugs.py`, only the bug-3 tests (`:175-220`) and `test_bug28_dark_flow_engine_reduces_cost` (`:1680-1752`), as step 8 says.
- New: `tests/test_finance_dark_pool_orders.py`.

`src/cards/finance/fina/__init__.py`, `decks.py` and `style.py` are inside the plan's `fina/*.py` but need no change. Leave them as they are.

## Do not touch

- `src/engine/finance*.py`. FIN-3 owns them this wave. The engine already reads `_dark_pool`, so no engine edit is needed.
- `src/ai/finance_adapter.py` (FIN-10 deletes it). Its `_filter_trap_cards` refuses every Dark Pool Order. Whether the bot stages them is FIN-9's.
- `src/server/**`, `frontend/**`, `src/cards/finance/finm/**` and `src/cards/finance/decks.py`.
- Every Finance test file but the two in "Files you own". FIN-3 may edit others this wave.
- `tests/fixtures/client_state/*.json.gz`. The wave's integration re-records it (PLAN §4.2).
- Card names, costs, rules text, rarity, types, power and toughness, and every effect other than the Dark Pool flag and the two discounts.
- Dead flags and text that lies (Crossed Market's flags, Momentum Ignition, Front-Running Algo and the rest of `finance.md` §5's list). They are FIN-6's.

## Open items (reproduce each first, at the base, before any edit)

1. **HF Dark Pool Orders never stage.** Measured by this brief's writer with `fin_dp_probe.py` (in the run's scratch folder, under `hd/w2/_plan/fin/`). P1 stages each of the 12 Dark Pool Orders through `FinanceTurnManager._play_card_action`, then P2's `run_turn` runs.
   - The 3 HF Orders: `staged=False`, zero `FIN_MARKET_EVENT`, card in the graveyard.
   - Off-Exchange Position stayed in hand, because it needs a filled slot to be cast.
   - The other 8 DA Orders each staged and fired exactly once. For example, Internalization Order dealt 3 and Iceberg Order dealt 1.
2. **Dark Flow Engine and Shadow Protocol Module discount no DA Order.**
   - `dark_arbitrage.py:2007-2008` and `:2245-2246` read `dark_pool`.
   - Expected at the base: with Dark Flow Engine on the battlefield, staging Internalization Order ({3}) spends 3 Liquidity.
3. **The human path.** Measured with `human_dp_probe.py` (same folder), at the base, with a DA Order, which takes the path the HF Orders will take after this unit.
   - A human stages Internalization Order through `GameSession.handle_action`.
   - The bot's Trading Session then runs to its end without waiting.
   - The Dark Pool fires and leaves a target choice pending for the human. The client state carries it, and nothing is dealt until the human answers.
   - So the human's Dark Pool damage lands after the bot's attack, or never if the human does not answer.
   - Reproduce this with Dark Pool Flash Order at your head and report it. Do not fix it: the human's prompts on the bot's turn are FIN-4's (§5's doubt "whether a Dark Pool choice pauses the engine").
4. **A fired Dark Pool Order is in no zone.** Measured, same probe, at the base: after firing, the DA Order's `zone` is `EXILE` and its id is in no zone's object list, so it never reaches the graveyard. Staging (`finance_turn.py:817-822`) and the system trigger (`finance.py:202-211`) are engine code. Report it for FIN-6. Your tests mark this behaviour as a strict xfail (step 9).

## Change

1. **Record at the base, before any edit.** Keep all three records in your scratch folder.
   - **(a) The shape of every FINA card.** Start from `fin_shapes.py` (run's scratch folder, `hd/w2/_plan/fin/`). For each of the 173 cards in `FINA_CARDS`, dump:
     - name, `mana_cost`, `domain`, `text`, `rarity`, types, subtypes, power, toughness;
     - the attributes `dark_pool`, `_dark_pool`, `_dark_pool_consumer`, `cast_effect`, `cast_prerequisite`, `dynamic_cost`, `setup_in_graveyard`;
     - the `__qualname__` of `resolve` and `setup_interceptors`.
   - **(b) Every deck by card name.** The card names, in order, of all 11 decks in `src.cards.finance.FINANCE_DECKS`.
   - **(c) The Finance recording.** `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance_base.json`.
2. **Reproduce open items 1 to 4.**
3. **Write `src/cards/finance/fina/factories.py`.** It holds `make_trader`, `make_order`, `make_strategy`, `make_asset`, `make_structure`, `make_derivative`, and one Dark Pool registration helper.
   - **Parameters.** Take only the parameters some card passes today. No FINA card passes `subtypes`, `keywords` or `domain` (searched by this brief's writer). The domain is `"FINA"`. Every card passes its rarity.
   - **Cost.** Call the parameter `cost` and pass it positionally or by keyword, as today. DA calls it `mana_cost` only inside its factory bodies.
   - **The Dark Pool flag.** `make_order` sets `cd._dark_pool = dark_pool` and `cd._dark_pool_consumer = dark_pool_consumer` on every Order. Nothing sets `dark_pool`.
   - **Subtypes.** No factory adds a subtype. A card's types say what it is, and every Dark Pool Order's text begins "Dark Pool.". Today:
     - HF adds "Trader", "Strategy", "Asset", "Structure", "Derivative", and "Market Order" or "Dark Pool Order";
     - Derivatives adds "Market Order" or "Dark Pool Order" to Orders;
     - Quant and DA add none, so 123 of the 173 cards already have none.

     No game logic reads a FINA subtype (searched). Two kinds of code do read them:
     - display code: the board's right-click type line (`frontend/src/games/finance.tsx:540`) and the shared card views that print any card's subtypes;
     - a fallback that FIN-3 deletes (`finance_combat.py:117-119`).

     This is a design call: report it.
   - **The Dark Pool helper.** Use one helper with `duration="until_leaves"`, as DA's `dark_pool_setup` has (`dark_arbitrage.py:208-236`). It is the only one measured to fire from the staged slot. HF's `_make_dark_pool_setup` (`high_frequency.py:300-331`) uses `"while_on_battlefield"` and has never fired.
4. **Point the four files at the module, and delete their copies:**
   - HF `:57-229`, with `_int_cost` `:61-67`;
   - Derivatives `:40-196`;
   - Quant `:100-218`, and `_cost_int` `:42-44`;
   - DA `:33-201`, with `_parse_cost` `:37-45`;
   - HF's `_make_dark_pool_setup` and DA's `dark_pool_setup`.

   The three cost parsers have no caller (searched). Keep every per-card function's name and signature, because tests import them:
   - `tests/test_finance_hf_pending_choice.py` imports `_dark_pool_flash_order_effect`, `_spoofed_bid_effect` and `_regulatory_halt_effect`, and calls each as `(event, state, obj)`;
   - `tests/test_finance_spice_cards.py` imports DA setups such as `_iceberg_order_setup(obj, state)`.
5. **One flag everywhere.** Each reader reads `_dark_pool` only:
   - Dark Flow Engine, `dark_arbitrage.py:2007-2008`;
   - Shadow Protocol Module, `:2245-2246`;
   - the two readers that accept either name, `dark_arbitrage.py:2425-2426` and `high_frequency.py:2524-2525`.
6. **HF scaffolding.** Replace the guarded import at `high_frequency.py:37-48` with a plain import of what the file uses. `ensure_finance_state` is imported and never used. Replace the `getattr(EventType, ...)` guards at `:50-54` with `EventType.FIN_MARKET_EVENT` and `EventType.FIN_PLAY_CARD`.
7. **Low-Latency Strike's `cast_effect`.**
   - Delete the comment at `high_frequency.py:1704-1714`, `_low_latency_strike_cast_effect` (`:1735-1737`) and its assignment (`:1747-1748`). Keep `_low_latency_strike_apply`, which a test calls.
   - Why it is safe: the engine runs `resolve` first (`finance_turn.py:1164-1167`). Measured by this brief's writer: every Order and Strategy among the 353 Finance cards that is not a Dark Pool Order has a callable `resolve`.
   - FIN-3 deletes the engine branch that looked for `cast_effect`.
8. **The existing tests in `tests/test_finance_card_bugs.py` that name the old path:**
   - `test_bug3_low_latency_strike_card_has_cast_effect_attribute` (`:212-220`) asserts the attribute you delete. Replace it with a test that plays Low-Latency Strike through `_play_card_action`, lets it resolve from the stack, and checks that the caster's summoning-sick Alpha Strike Trader can then attack.
   - The text says "Traders with Alpha Strike". The code clears every Trader. Assert only what the text says, and report the mismatch for FIN-6.
   - The docstring of `test_bug3_low_latency_strike_clears_summoning_sickness` (`:182-185`) describes the `cast_effect` path. Make it say what the test does.
   - In `test_bug28_dark_flow_engine_reduces_cost`, delete the sanity assertion on the `dark_pool` attribute (`:1708-1711`). The cost assertion below it is the behaviour.
9. **Write `tests/test_finance_dark_pool_orders.py`.** It holds one parametrized test over the 12 Dark Pool Orders:
   - HF: Dark Pool Flash Order, Spoofed Bid, Regulatory Halt;
   - DA: Iceberg Order, Off-Exchange Position, Block Trade Sweep, Crossed Market, Hidden Aggression, Internalization Order, Payment for Order Flow, Pre-Positioned Strike, Coordinated Block Strategy.

   Set up each game through the real turn loop:
   - `Game(mode="finance")` with `setup_finance_player` for both seats and the system interceptors registered.
   - A `FinanceTurnManager` with `FinanceCombatManager(game.state, game.pipeline)`.
   - Both seats are bots. A stub returns the stage play once from `choose_play_action`, then `end_phase`. Bots resolve target choices inline.
   - Stage the Order inside `run_turn(owner)`, and let it fire inside `run_turn(opponent)`.
   - The Order starts in the owner's library and is drawn, as in a real game. `create_object` registers a card's interceptors in every zone (`src/engine/game.py:326-333`), and staging registers them again. The effect must still happen once, with the printed number. At the base it does, for DA Orders drawn from the library (`fin_dp_probe_from_library.py`, same folder).
   - Libraries hold only cards with no static query interceptor, such as Tick Sniper. ENG-ZONE changes those statics in this wave.

   Each case asserts:
   - **After the stage.** The Liquidity spent equals the printed cost. The card is in neither hand nor graveyard. `get_dark_pool(state)` is its id.
   - **At the opponent's next Trading Session.** Exactly one `FIN_MARKET_EVENT` names the card.
   - **The printed effect.** It is visible in state with the printed number: damage on a Trader, a Trader destroyed, Capital lost, a card drawn, Liquidity gained, or power changed.
     - Read "until Market Close" effects from inside the opponent's first `choose_play_action` call in that Trading Session. A recording stub does this.
     - Off-Exchange Position needs a filled slot, so stage another Order first.
     - Payment for Order Flow and Crossed Market re-stage until their controller's own session (`dark_arbitrage.py`, the bug #29 fix). Assert where the text says the effect lands.
   - **Effects the engine does not apply today** are marked `xfail(strict=True, reason="FIN-6: <what is unread>")`. Crossed Market's `fin_cant_block_*` and `fin_cant_attack_*` are written and never read (`finance.md` §5).
   - **One more case:** after firing, the card is in its owner's graveyard. Mark it `xfail(strict=True, reason="FIN-6: a fired Dark Pool Order is in no zone")` (open item 4).

   Two more tests in the same file:
   - Staging Internalization Order with Dark Flow Engine on the battlefield spends 2.
   - Staging it while Shadow Protocol Module is attached to your Trader spends 2. Attach the Module by playing it with a Trader on your floor, through the engine's auto-attach.

## Proof

1. **Card shapes.** Dump (a) again at your head and compare. The only differences allowed:
   - subtypes removed: 45 HF cards and the 5 Derivatives Orders;
   - `_dark_pool` and `_dark_pool_consumer` present on every Order, with `_dark_pool` true on the 3 HF Dark Pool Orders. The HF, Derivatives and Quant Orders lacked both attributes;
   - `dark_pool` gone;
   - `cast_effect` gone from Low-Latency Strike;
   - the `__qualname__` of the shared Dark Pool setup.

   Every other field of all 173 cards is equal. `len(FINA_CARDS) == 173`, with the same keys.
2. **Decks.** Record (b) again: all 11 decks give the same card names in the same order.
3. **Regression tests.** At your head: `python3 -m pytest -q -p no:cacheprovider tests/test_finance_dark_pool_orders.py tests/test_finance_card_bugs.py`. At the base, reverse your source change as described in the rules below. Then:
   - the 3 HF cases fail at the "after the stage" assertion;
   - the two discount tests fail;
   - the 9 DA cases pass at both commits. They are proofs, not regression tests.
4. **The Finance suite.** `python3 -m pytest -q -p no:cacheprovider tests/test_finance*.py tests/test_fina.py tests/test_fin_*.py` passes, apart from the tests that failed at the base, which you name.
5. **No caller left.** Search for each deleted name in the places the rules list: `_int_cost`, `_parse_cost`, `_cost_int`, `_make_dark_pool_setup`, `dark_pool_setup` (if renamed), `_HAS_FINANCE`, `_low_latency_strike_cast_effect`, `cast_effect`, and the attribute `dark_pool`. Each must find nothing outside the new module and the engine branch FIN-3 deletes (`finance_turn.py:1199-1216`). A mention in a comment or docstring of a file you do not own is listed in your report, not edited. One is known: `tests/test_finance_hf_pending_choice.py:125` names `_make_dark_pool_setup`.
6. **Imports.** `python3 -c "import src.server.main"` and `python3 -c "from src.cards.finance import FINANCE_DECKS"`.
7. **The recording.** `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance_head.json`, compared with (c). Expect the subtypes of HF cards and nothing else. This brief's writer checked that the recorded game holds no Dark Pool Order, Dark Flow Engine, Shadow Protocol Module or Low-Latency Strike. Name every difference and its cause. Any other difference is a defect: find it before you finish.
8. **suite_diff.** The changed ids allowed:
   - `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]`, on purpose;
   - the replaced `test_bug3_...cast_effect_attribute` id;
   - the new ids.

## What must not change, and the recording rule

- Every FINA card's name, cost, rules text, rarity, types, power, toughness and effect, other than the Dark Pool flag and the two discounts. The 173-card count and every deck list stay as they are.
- FINM, FINX, the engine, the bot and the server.
- **The recording rule** (PLAN §4.2). A deliberate change to how a game plays, or to what the server sends, changes that game's recording.
  - Record to scratch.
  - Check that every difference is the intended one, and name each in your report with its cause.
  - List the recording test's id as changed on purpose.
  - Do not commit a recording. The wave's integration re-records Finance once on the merged head. SRV-2 also changes it this wave.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names (`hd-bots` at `2ecfae5aa` unless told otherwise). Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, run the sparse checkout in `CLAUDE.md` first, and add any directory your files need.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once (parallel agents reset the main checkout). Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Never stop a process by pattern.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for the proof. No tournament, no ladder, no long-lived process.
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
- The shape comparison: each field that differs, with the count of cards and the reason.
- Per Dark Pool Order: whether it staged and fired, and whether its effect was seen, or its xfail reason.
- The human path at your head (open item 3): what the client state carries, and when the damage lands.
- The recording differences, each with its cause.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include the Low-Latency Strike text mismatch and open item 4 for FIN-6, and open item 3 for FIN-4.
