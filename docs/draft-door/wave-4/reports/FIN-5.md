# FIN-5 report: the Finance board shows what is in play, in one set of numbers, and every choice with card faces

Brief: `docs/draft-door/wave-4/FIN-5.md`. Branch `hd-w4/FIN-5`, base `360f486bf9d7b959676b83b138be66c6ae843623`. The suite ran at `7689adae7e335f900e2dcf6fc0ebf41ced3d2fac` (`after.head`); the commit after it adds only this report. Scratch files named below are in the run's scratch folder, under `hd/w4/FIN-5/`.

## What a player and a caller see now

- **Board tiles show name and numbers.** Every Trader, Asset and Structure tile shows its name, numbers and status over its art. In Chromium at 1024×768 the name box of a tile sits at y 460, inside its 84 px tile (`shots/report.json`).
- **One set of numbers.** A Trader shows `3/2` on its tile, in its card box, in the hand, in the inspector, in the block panel, in the attack list and in a choice. The first number is Aggression, and the second is the Defense left after damage. A damaged Trader's second number is marked in rose with a dotted underline. A tooltip names both numbers: "Aggression 3 · Defense 2 of 4". The words AGG, DEF and P/T no longer appear on the board.
- **A played Derivative is on the board.** Each Derivative attached to a Trader shows as a `◆` badge on that Trader's tile, with `◆2` for two copies. The badge's tooltip names the Derivative, and right-clicking the badge opens the Derivative's card box. This holds on both seats' tiles.
- **A card you cannot play says why.** Clicking the card opens the inspector with Play disabled and a reason such as "Need 2 Liquidity, you have 1" or "Not your turn". Hovering the card shows the same reason.
- **The attack controls are on the first screen at 1024×768.** In Chromium, CLOSE MARKET is at y 200, the YOUR TRADING FLOOR label at y 432 and your first tile at y 449-533. LIQUIDITY POOL comes after them at y 564. At 1440×900 the layout is as before, and nothing scrolls sideways at either width.
- **The card box closes on Escape**, and a click outside still closes it. Its type line names the type once: "ASSET — Activist", or "ASSET" alone.
- **A target or discard choice shows the cards.** For a Dark Pool or Quote Stuffing Burst target, the board's Traders show as tiles with their current numbers. The discard at Market Close shows your hand's faces. You choose between the choice's minimum and maximum, then press Confirm. The choice has no Cancel, and Escape does not close it.
- **The `?` rules sheet** no longer says Pre-Market pays interest. It says each Leverage counter bills 1 Capital Reserve.
- **Caller.** While any Derivative is attached, the client state carries `mode_state.finance_attachments`, which maps each Derivative's id to its host's id. Every viewer gets it. Nothing else the server sends changes (see "Recording differences").
- **Unchanged.** The request shapes, `FinanceGameBoardProps`, FIN-3's attack selection and FIN-4's block panel and refusal display stay as they were. So do the response window and the storage fallbacks. `SpectatorGameBody.tsx` and `ReplayView.tsx` need no change.

## Commits

1. `c16c989bd9a7256d41179132afe9263af309c874` step 1: Finance board tiles show their name and numbers over the art
2. `4c231ebf429d25e3cc9a87bd422446f6361fd5e4` step 2: a Trader reads one set of numbers everywhere on the board
3. `f628e7908c9e470a24e8cd291ec53746f3a3c28d` step 3: Escape closes the card box, and its type line names the type once
4. `d50eb14aca8b1ad518e5c8bcce5908cd156ff0d6` step 4: a hand card you cannot play opens the inspector and says why
5. `29581273cdde6714f4c2592ee816567846212337` step 5: the Trading Floor comes straight after the header below 1280 px
6. `e096d0169fb0ca8fb8b35277229156077d480ddb` step 6: a played Derivative shows on its host Trader
7. `519b40cb6167fdda8fb418dafd2b28cb721086db` step 7: a choice the engine asks is drawn as the cards it is about
8. `519fb0d790062b1a4e27448d786c67d6148d5b12` step 8: the Finance rules sheet says what the engine does
9. `2397426b81a6d64d937d1d2b90f0db9ef744b0ef` step 0's fixture: the at-rest fixture prints only its counts (tests only)
10. `7689adae7e335f900e2dcf6fc0ebf41ced3d2fac` tidy: CardArt's doc comment back on CardArt; the number helpers not exported
11. The commit that adds this report.

## Files changed

| File | Added | Removed |
|---|---:|---:|
| `frontend/src/games/finance.tsx` | 284 | 138 |
| `frontend/src/games/finance.test.tsx` | 370 | 1 |
| `frontend/src/games/finance/ChoicePanel.tsx` (new) | 121 | 0 |
| `frontend/src/games/finance/ChoicePanel.test.tsx` (new) | 101 | 0 |
| `frontend/src/pages/FinanceGameView.tsx` | 14 | 1 |
| `frontend/src/pages/FinanceGameView.test.tsx` (new) | 234 | 0 |
| `frontend/src/hooks/useFinanceGame.ts` | 2 | 1 |
| `frontend/src/hooks/useFinanceGame.test.ts` | 33 | 0 |
| `frontend/src/data/rulesSheets/finance.md` | 4 | 4 |
| `src/server/modes/finance.py` | 29 | 2 |
| `tests/test_finance_board_fields.py` (new) | 217 | 0 |
| `docs/draft-door/wave-4/reports/FIN-5.md` (new) | this file | 0 |

`finance.tsx`'s large count is mostly step 5's block move: the floor's JSX moved above the left rail unchanged, which accounts for 85 added and 83 removed lines.

## Open items reproduced at the base, before any edit

I wrote every regression test first and ran them at the base, with no source changed (`step0_repro_vitest.txt`, `step0_repro_py.txt`, `step0_repro_sheet.txt`). Proof 1 reran them with the source reversed and got the same failures.

| Item | At the base |
|---|---|
| Board tiles show art only | `expected [ 'relative', 'overflow-hidden', …(4) ] to not include 'relative'`: the art root inside a TraderTile and a PermanentTile carries `relative` and `absolute` together |
| Four sets of numbers | `Unable to find an element with the title: Aggression 3 · Defense 2 of 4`: the tile reads `3/4` for a 3/4 Trader with 2 damage. The failure's DOM dump shows the block panel reading `3 AGG / 4 DEF`. The inspector's line for a hand Trader is built as `` `${power} AGG / ${toughness} DEF` `` (`finance.tsx:1040-1042` at the base); the hand test fails before it reaches the inspector |
| Escape leaves the card box open | `expected <div …(2)>…(7)</div> to be null` after Escape |
| The type line repeats the type (FINM) | `Expected /^ASSET — Activist$/, Received: ASSET — Activist Asset` |
| An unplayable card gives no reason | `title="Right-click to inspect"` where the test wants `title="Need 2 Liquidity, you have 1"`; the card is a disabled button, so a click opens nothing |
| Attack controls below the rails at 1024 | `expected false to be true`: YOUR TRADING FLOOR does not come before LIQUIDITY POOL in document order |
| A played Derivative is drawn nowhere | Python: `assert None == {'3cbead6b': '63171b85'}`, although `deriv.state.attached_to == trader.id` had just passed. With the block prompt open: `KeyError: 'finance_attachments'`. Vitest: `Unable to find an element with the title: Speed Amplifier` |
| §4.9 item 96: Dark Pool options show printed numbers | the modal's text holds `Retail Flow ChaserP/T 1/2Spoofing AlgoP/T 2/1` |
| §4.10 item 94: the discard shows no faces | the modal's text holds `Desk A1 Liquidity · TraderDesk B2 Liquidity · Trader…` |
| The rules sheet is false | `grep -n "interest\|bills 1"` finds line 7 (`…collect passive income, pay interest, refill Liquidity…`) and line 15 (`…every Market Close it bills 1 Capital Reserve…`) |

## Proofs

The Python runs from the worktree root with `PYTHONPATH=.`. The client runs from `frontend/`, with `node_modules` linked to hd-bots' (not committed) and `vitest.fin5.config.mts` in the scratch folder. That config spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir` (scratch `vite-cache`).

**1. Each regression test fails at the base and passes at the head.** With everything committed, I reversed the source change with `git diff 360f486bf..HEAD -- frontend/src/games/finance.tsx frontend/src/pages/FinanceGameView.tsx frontend/src/hooks/useFinanceGame.ts src/server/modes/finance.py | git apply -R`. I then ran the tests and restored the files with `git checkout --` on those four. `git status --short` was empty before and after (`proof1_base_vitest.txt`, `proof1_base_py.txt`). All the steps share `finance.tsx`, so one base run covers every step.

| Step | Test | Base | Head |
|---|---|---|---|
| 1 | `Finance board tiles > lay the art under the name and numbers, and a hand card keeps its art strip` | `expected [ 'relative', … ] to not include 'relative'` | passed |
| 2 | `A Trader reads one set of numbers > on its tile, in its card box and in the attack list: its remaining Defense, marked` | `Unable to find an element with the title: Aggression 3 · Defense 2 of 4.` | passed |
| 2 | `… > in the block panel, for an attacker and for a blocker` | the same | passed |
| 2 | `… > in the hand and the inspector: its printed numbers, with no AGG or DEF` | `Unable to find an element with the title: Aggression 1 · Defense 2.` | passed |
| 3 | `The right-click card box > closes on Escape` | `expected <div …(2)>…(7)</div> to be null` | passed |
| 3 | `… > names the type once` | `Received: ASSET — Activist Asset` | passed |
| 4 | `A card you cannot play says why > opens the inspector with Play disabled and the reason, also on hover` | `title="Right-click to inspect"` | passed |
| 4 | `… > says "Not your turn" on the bot's turn` | `title="Right-click to inspect"` | passed |
| 4 | `… > plays an affordable card from the inspector on your turn` | passed (a guard, as the brief asks) | passed |
| 5 | `The attack controls come first > puts CLOSE MARKET, then your Trading Floor, before the side panels` | `expected false to be true` | passed |
| 6 | `A Derivative attached to a Trader > shows on its host as a badge named on hover, whose right-click opens its card box` | `Unable to find an element with the title: Speed Amplifier.` | passed |
| 6 | `… > counts copies of one Derivative on one badge` | `Unable to find an element with the title: /Speed Amplifier/.` | passed |
| 6 | `tests/test_finance_board_fields.py::test_an_attached_derivative_is_sent_with_its_host_to_both_seats` | `assert None == {'33316e65': '1d8d35a1'}` | passed |
| 6 | `…::test_a_derivative_waiting_on_the_desk_is_not_sent_until_a_trader_takes_it` | `assert None == {'3851ef1d': '8b57759a'}` (after the Trader takes it) | passed |
| 6 | `…::test_the_block_prompt_and_the_attachments_are_sent_together` | `KeyError: 'finance_attachments'` | passed |
| 7 | `FinanceGameView choices > shows a target choice as the board's Traders, with their current numbers` | `Expected element not to have text content: P/T 1/2` | passed |
| 7 | `… > shows the discard at Market Close as the hand's faces, and confirms exactly the cards asked for` (the plan's proof) | `Expected element not to have text content: Liquidity · Trader` | passed |
| 7 | `… > offers no way to dismiss a choice the engine waits on` | `Unable to find an element by: [data-testid="finance-choice"]` | passed |
| 7 | `… > still opens ChoiceModal for a modal choice, and for an option the client does not hold` | passed (a guard) | passed |

```
base:  Test Files  2 failed | 1 passed (3)      Tests  14 failed | 12 passed (26)
       tests/test_finance_board_fields.py: 3 failed in 1.33s
head:  Test Files  3 passed (3)                 Tests  26 passed (26)
       tests/test_finance_board_fields.py: 3 passed
```
At the base, 12 tests pass: FIN-3's and FIN-4's 7 cases, the at-rest word count (equal to the base by construction), the two guards above, and the two `useFinanceGame` cases.

**2. The client** (`proof2_vitest.txt`, `proof2_tsc.txt`, `proof2_build.txt`):
```
$ npx vitest run --config <scratch>/vitest.fin5.config.mts --minWorkers=1 --maxWorkers=4 src/games/finance.test.tsx src/games/finance/ChoicePanel.test.tsx src/hooks/useFinanceGame.test.ts src/pages/FinanceGameView.test.tsx src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx
 ✓ src/pages/ReplayView.test.tsx (6 tests)
 ✓ src/pages/SpectatorView.test.tsx (5 tests)
 ✓ src/pages/FinanceGameView.test.tsx (4 tests)
 ✓ src/games/finance.test.tsx (20 tests)
 ✓ src/games/finance/ChoicePanel.test.tsx (6 tests)
 ✓ src/hooks/useFinanceGame.test.ts (2 tests)
 Test Files  6 passed (6)
      Tests  43 passed (43)
$ npx tsc --noEmit; echo tsc_exit=$?
tsc_exit=0
$ npm run build; echo build_exit=$?
✓ built in 1.66s
build_exit=0
```
The built CSS holds `xl\:col-start-2` and `xl\:row-start-1`. `stat` of `hd-bots/frontend/node_modules/.vite`, `.vite/deps` and `.vite/vitest` gave the same mtimes before step 0 and after proof 5 (`vite_mtimes_before.txt`, `vite_mtimes_after.txt`; `diff` printed nothing). After commit 10 I reran all three: 43 passed, `tsc` exit 0, and `build_exit=0` (`✓ built in 1.47s`). The mtimes were still the same after that.

**3. The Python, twice** (`proof3_py.txt`):
```
$ python3 -m pytest -q -p no:cacheprovider tests/test_finance_board_fields.py tests/test_finance_human_prompts.py tests/test_finance_human_block.py
27 passed in 4.13s
27 passed in 3.95s
```

**4. No word added at rest.** The fixture is `restFixture()` in `finance.test.tsx`: your turn, turn 9, Trading Session, four Traders a side (one of yours damaged 2 of 4, one tapped on each side, one fresh), a Derivative attached to Retail Flow Chaser, seven hand cards and three feed lines. Its test pins the base counts and fails if any count rises.

| | Base (`360f486bf`) | Head |
|---|---:|---:|
| `total` | 209 | 209 |
| `outside.length` | 209 | 209 |
| Retail Flow Chaser | 4 | 4 |
| Spoofing Algo | 4 | 4 |
| Market Maker | 3 | 3 |
| Latency Arbitrageur | 4 | 4 |
| Statistical Arb Clerk | 4 | 4 |
| Risk Manager | 3 | 3 |
| Correlation Trader | 3 | 3 |
| Factor Model Analyst | 5 | 5 |

No count fell, because AGG, DEF and P/T are not on the board at rest: they showed only in the block panel, the inspector and a choice. `outside` equals `total` because no Finance element carries `data-card` yet. That is FIN-8's, with the faces. The badge is an icon and the numbers' names are tooltips, so neither adds a word.

**5. `ci_quick`**, at `7689adae7` (`proof5_ci_quick_final.txt`; the run at `2397426b8`, `proof5_ci_quick.txt`, gave the same counts):
```
$ scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 finance; echo ci_quick_exit=$?
602 passed, 3 xfailed in 13.74s
    Test Files  67 passed (67)
    Tests  589 passed (589)
ci_quick: finance passed.
ci_quick_exit=0
```

**6. The server imports.** `python3 -c "import src.server.main"` exits 0 (`proof6_import.txt`).

**7. The recording.** See "Recording differences" below. I did not commit a recording: the brief forbids it, and the wave's integration re-records Finance on the merged head. The run's prompt also says to run `--write`, but the brief's rule wins on scope, as it did for FIN-4. The recording test, run here on this Mac:
```
base checkout (hd-bots at 360f486bf):  14 passed in 56.58s
head:  FAILED tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]
       1 failed, 13 passed in 46.61s
```
I changed nothing that `tests/test_build_yard.py` reads (the YARD shelf build scripts), so I did not run it.

**8. suite_diff**, on the Linux box, at `7689adae7`:
```
$ SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <worktree> <scratch>/hd/w4/FIN-5 after
after.head: 7689adae7e335f900e2dcf6fc0ebf41ced3d2fac
pytest: 255 failed, 15613 passed, 216 skipped, 162 xfailed, 50 warnings in 856.98s   (base: 253 failed, 15612 passed, 216 skipped, 162 xfailed)
$ python3 <scratch>/hd/base4/suite_diff.py <base4>/base.xml <FIN-5>/after.xml --deleted --direct <base4>/base_direct.txt <FIN-5>/after_direct.txt
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[finance]: passed -> failure
CHANGED  tests.test_scp_actions::test_fork_is_independent_and_cheap: passed -> failure
NEW      tests.test_finance_board_fields::test_a_derivative_waiting_on_the_desk_is_not_sent_until_a_trader_takes_it: passed
NEW      tests.test_finance_board_fields::test_an_attached_derivative_is_sent_with_its_host_to_both_seats: passed
NEW      tests.test_finance_board_fields::test_the_block_prompt_and_the_attachments_are_sent_together: passed
16243 base ids, 16246 after, 5 differences
```
- No test file was deleted (`--deleted` is empty), and the direct-run files exit as at the base.
- Each CHANGED id was rerun twice at hd-bots (`360f486bf`) and twice at the head, here on this Mac (`reruns.txt`):
  - `test_client_state_matches_recording[finance]`: base `1 passed`, `1 passed`; head `1 failed`, `1 failed`. This is the change the brief names. It is not flaky.
  - `test_scp_actions::test_fork_is_independent_and_cheap`: base `1 passed`, `1 passed`; head `1 passed`, `1 passed`. On the box it failed at the head on a time bound, `assert 15.94272581860423 <= 15` (`times[8]`, milliseconds per fork, `tests/test_scp_actions.py:601`), so one commit gave both results. It is flaky, listed here, and does not count. This unit touches no SCP file.
- Every other difference is a new id of mine, and all of them passed. The failure count rose by 2 (253 to 255): the two CHANGED ids above.

## As built

- **Numbers.** In `finance.tsx`, `traderNumbers(card)` returns `{power, defense, toughness, damaged}`, where `defense = max(0, toughness − damage)`. `TraderNumbers` draws `power/defense` and wraps the second number in a `data-damaged` span (rose, dotted underline) when it is damaged. Its `title` is "Aggression P · Defense D", with " of T" added when damaged. `traderNumbersText` gives `P/D` as plain text for an `<option>` and for the inspector's `stats` string. The numbers are used on the Trader tile, in the card box (its "N DMG" chip is gone), on the hand card (printed numbers, since a hand card's damage is 0), on the inspector's stats line, on the block panel's attacker line and options, in the attack list, and on the choice panel's Trader tiles.
- **The play reason.** `playRefusal(card, isMyTurn, liquidity)` in `finance.tsx` returns "Not your turn", then "Need N Liquidity, you have M", or null. These are the engine's words from `FinanceTurnManager._play_cost`. `useFinanceGame`'s `canPlayCard` is `playRefusal(...) === null`. The board's `refusalOf(card)` feeds both the hand card's `title` and the inspector's `disabledReason`. When the caller's `canPlayCard` says no and `playRefusal` gives no reason, `refusalOf` falls back to "Cannot play right now" (the spectator and replay views pass `() => false`).
- **`finance_attachments`.** `_attachments(game_state)` in `src/server/modes/finance.py` collects each Derivative on the battlefield whose `state.attached_to` names an object on the battlefield, mapped to that object's id, in battlefield order. `client_fields` merges it into `mode_state` beside `finance_combat` and sends `mode_state` only when either one is present. An example from the recording, at point 60 for both viewers: `{"finance_combat": {...}, "finance_attachments": {"#6": "#8", "#9": "#8", "#30": "#18"}}`. Here Speed Amplifier (#6) and Ticker Tape Derivative (#9) are on the person's Front-Running Algo (#8), and Signal Processing Rig (#30) is on the bot's Market Maker (#18).
- **`ChoicePanel`** (`frontend/src/games/finance/ChoicePanel.tsx`):
  - `choiceCards(choice, battlefield, hand)` returns `{card, inHand}[]` in option order. It does so only when `choice_type` is `target` or `discard` and every option id is a card in the hand or on the battlefield. Otherwise it returns null. Options are matched by `id`.
  - `FinanceChoicePanel({choice, options, viewerId, onSubmit, isLoading})` shows the prompt and the faces. A battlefield Trader shows as `TraderTile`, and another battlefield card as `PermanentTile` inside a toggle button. A hand card shows as `HandFace` inside a toggle button.
  - It also shows the chosen count and a Confirm button, enabled when `min_choices ≤ chosen ≤ max_choices` and no answer is being sent. Confirm calls `onSubmit(chosen)`, which is `usePendingChoice`'s `handleChoiceSubmit`. With `max_choices` 1, a click moves the choice to the card clicked. At the maximum, a further click is ignored.
  - `FinanceGameView` shows the panel, keyed by the choice's id, whenever `choiceCards` returns cards. For any other choice it shows `ChoiceModal` with unchanged props.
- **Layout.** The floor's column is first in the `<main>` grid and carries `xl:col-start-2 xl:row-start-1`. The left rail carries `xl:col-start-1 xl:row-start-1` and the right rail `xl:col-start-3 xl:row-start-1`. Below `xl` (1280 px) the grid is one column in document order: the floor, then the left rail's panels, then the feed. At `xl` and above, the three columns are as before.
- **The badge.** `DerivativeBadges` groups a Trader's attached Derivatives by name and draws one `◆` per name, with the count after it for more than one copy. The badge's `title` is the Derivative's name. Its `onContextMenu` stops propagation and opens the first copy's card box. The badges sit at the foot of the tile's existing spacer, so the tile's size does not change.

## The rules sheet, sentence by sentence

| Sentence (part) | Code behind it |
|---|---|
| Hand (max 7) | `finance_turn.py:66` `_DEFAULT_HAND_LIMIT = 7`, enforced at Market Close (`:559-575`) |
| Trading Floor: Traders with their attached Derivatives | `finance_turn.py:905-915` (a played Derivative attaches; a played Trader takes the Desk's), `attach.py:72` |
| up to 3 Structures | `finance.py:33` `MAX_STRUCTURES = 3`, `_register_structure_cap_check` (`:266`) |
| Liquidated (graveyard) | `finance_combat.py:17`, `finance_turn.py:879` |
| Written Off (exile) | `ZoneType.EXILE`: Short Selling's exiled Trader comes back at Pre-Market (`finance_turn.py:298-339`) |
| the Dark Pool: a shared face-down slot for one Dark Pool Order | `finance.py:91-98` (one `finance_dark_pool` slot), `modes/finance.py` `_dark_pool_for` (face down to the other seat, FIN-4) |
| the Derivatives Desk: up to 3 unattached Derivatives, which the next Trader you play takes | `finance.py:34` `MAX_DERIV_DESK = 3`, `_register_derivative_attach_on_etb` (`:340`), `finance_turn.py:912-915` and `_attach_desk_derivatives_to_trader` (`:1466-1500`) |
| Pre-Market: the Liquidity maximum rises by 1, to at most 10, and refills | `finance.py:31` `LIQUIDITY_MAX = 10`, `:73-84` `reset_liquidity_for_turn`, called at `finance_turn.py:293` |
| your cards untap | `finance_turn.py:342-355` (every tapped permanent you control) |
| Research (draw 1) | `finance_turn.py:380-397` |
| Trading Session: play cards, declare attackers, declare blockers, simultaneous damage | `finance_combat.py:1-13`; the play loop in `_run_trading_session` |
| damage stays on a Trader across turns | `finance_combat.py:16` ("Damage persists (does NOT reset at Market Close)"); no Finance path resets `state.damage` |
| Settlement (post-combat main) | `finance_turn.py:525-539` |
| Market Close: Leverage is billed, end-of-turn triggers | `finance_turn.py:557` (PHASE_START market_close), `finance.py:203-249` |
| discard to 7: you choose which | `finance_turn.py:559-575`, `_person_discards` (FIN-4) |
| Reduce the opponent's Capital Reserve from 30 to 0 | `finance.py:32` `STARTING_CAPITAL = 30`, `finance_turn.py:1576-1590` `_check_game_over` |
| Monopoly Position wins at 20 Portfolio Value counters | `fina/quant.py:739-787`, the check at `:774` (`pv >= 20`) |
| each Leverage counter on your cards bills you 1 Capital Reserve at your Market Close | `finance.py:229-249`: `LIFE_CHANGE` of `-leverage` per object, for the active player's cards |

Dropped: "pay interest" and "collect passive income" (no Pre-Market code does either), the "+4/+0" Leverage example (each counter gives +1/+0 on the cards that grant it, `fina/derivatives.py:80-94`, `fina/dark_arbitrage.py:55-75`), and "a slow combo route, not a default plan" (strategy). Kept out because FIN-6 changes it this wave: when Orders can be cast, and Liquidity gains.

## Recording differences

I recorded at the base (`finance.base.json`) and at step 6's head (`finance.head.json`) with `python3 -m tests.server.snapshot_recorder finance --out <scratch>/…`. `rec_diff.py` walks every path of every snapshot (`recording_diff.txt`):

- 162 snapshots at both. No snapshot is gained or lost, and no point, kind or viewer changes.
- The only difference is `mode_state.finance_attachments`. It appears in 88 snapshots (44 points × 2 viewers, the same map for both). In 78 of them `mode_state` is new; in the other 10 (the block prompts at points 60, 64, 68, 72 and 77) it sits beside `finance_combat`.
- The Derivatives are Speed Amplifier (#6, from point 37) and Ticker Tape Derivative (#9, from point 38), both on the person's Front-Running Algo (#8), and the bot's Signal Processing Rig (#30) on its Market Maker (#18).
- A check that pops `finance_attachments` from both recordings finds 0 differences elsewhere.
- Cause: step 6.

## Tests added

- Python (`tests/test_finance_board_fields.py`, 3 ids, all passing):
  - `test_an_attached_derivative_is_sent_with_its_host_to_both_seats`
  - `test_a_derivative_waiting_on_the_desk_is_not_sent_until_a_trader_takes_it`
  - `test_the_block_prompt_and_the_attachments_are_sent_together`

  Each one plays a real match made by `create_match` and sends the person's play through `GameSession.handle_action`. The Derivative attaches through the engine's own play path.
- Vitest:
  - `finance.test.tsx`: 13 new cases. They are the 12 in proof 1's table and `Finance board at rest > holds no more words than at the base, on the screen, outside the faces or on any tile`. FIN-3's and FIN-4's 7 cases are unchanged.
  - `FinanceGameView.test.tsx`: 4 cases.
  - `ChoicePanel.test.tsx`: 6 cases. They check which choices it takes, current numbers, single-choice moves, an empty allowed selection, a take-back, and that Confirm is held while an answer is being sent.
  - `useFinanceGame.test.ts`: 1 new case, `useFinanceGame canPlayCard > allows a card you can pay for on your turn, and nothing on the bot's turn`. It passes at the base too: it guards that the hook now reads `playRefusal` with the same result.

## Outcomes changed

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]` changed from passed to failed at `e096d0169` (step 6). The cause is that the client state now carries `mode_state.finance_attachments` while a Derivative is attached. It should hold a recording re-made on the merged head, which the wave's integration makes after FIN-6 and T4 also change the Finance game. Every difference is listed above.
- `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` failed on the box at the head and passed in both reruns at the head and at the base. It is flaky (a time bound of 15 ms per fork, measured at 15.94 under load), it is not caused by this unit, and it does not count.
- The 3 new Python ids, all passing. No other id changed (proof 8).

## Design calls

- **The number form** is `3/2`: Aggression, then the Defense left. The damaged second number is rose with a dotted underline, so it does not rely on colour alone. The tooltip gives "Defense 2 of 4". I dropped the card box's "2 DMG" chip, since the marked number and its tooltip say the same thing. I kept the tile's thin damage bar, which has no number and no word.
- **In a `<select>` option** the numbers are plain `3/2`, because an option cannot hold a styled span. The option's `title` names the numbers.
- **The badge** is one `◆` per Derivative name, with a count for copies of one name, rather than one badge per copy. Several copies on one Trader then take one badge's width on a tile at most 130 px wide. Right-click opens the first copy's box; copies share their text.
- **`playRefusal` lives in `finance.tsx`**, beside `liquidityCost`, and `useFinanceGame` imports it. The board module then imports nothing from the hook's socket and store modules. The spectator and replay views mount the board without them.
- **The choice panel reuses the board's own faces.** `TraderTile` and `PermanentTile` are exported, and the hand card's face is split out of `HandCard` as `HandFace`. That way a choice shows exactly what the board shows.
  - A toggleable Trader tile reports `aria-pressed`, which also marks attack selection for a screen reader.
  - A tile shows "Right-click to inspect" only where a right-click does something. Board tiles always pass `onShowDetail`, so they still show it.
- **Right-click on a disabled tile.** FIN-3 made the bot's tiles disabled buttons. In real Chromium a right-click on one still opens the card box, and a right-click on a badge on one opens the Derivative's box (`shots/report.json`: `right_click_enemy_tile_opens_box: true`, `right_click_enemy_badge_opens_box: true`). No change was needed.

## Screenshots

`shots/board-1024x768.png`, `shots/board-1440x900.png`, `shots/board-1440x900-enemy-badge-box.png` and `shots/board-1440x900-unaffordable.png` are in the scratch folder.

To make them, a scratch Vite harness (`harness/`) mounted the real `FinanceGameBoard` with the fixture inside `GameViewLayout` and a copy of the view's local header. Vite ran on a free port with its own `cacheDir`, and Playwright's Chromium took the shots. I started the server by PID and stopped it by that PID after each run.

## Not done, and why

- **The recording was not re-recorded with `--write`.** The brief forbids committing a recording and leaves it to the wave's integration (see proof 7).
- Everything else in the brief is done.

## Breaks for other units

- **FIN-8:** the play reason is a guess from the printed cost. The client is not sent a card's cost after reductions (Dark Flow Engine, Shadow Protocol Module, the Derivatives cost query), so a reduced card reads as unaffordable when it is not. FIN-8 can send each hand card's real cost from FIN-7's legal actions.
- **FIN-8:** the hand is still below the first screen. In Chromium at 1024×768 the first hand card starts at y 1052, and at 1440×900 at y 819, with only its art strip showing (PLAN §3.3 item 6). This needs the footer moved and the faces made smaller.
- **FIN-8:** tile names are cut at the tile's 130 px width ("RETAIL FLO…", "MARKET MAK…"), with the faces.
- **FIN-8:** no Finance element carries `data-card`, so `countWords` counts every word as outside the faces (209 of 209 on the fixture). The word-budget check needs faces marked.
- **FIN-8 (ability button, on FIN-7's engine path):** the board's `activateAbility` sends `ability_id` while the server reads `ability_index` (`useFinanceGame.ts:171-173`, `modes/finance.py:143-149`).
- **No Finance unit names it yet (PLAN §3.3 item 5):** the end screen still reads "MARKET DOMINANCE" or "BANKRUPTCY", with no winner, no cause and no Rematch (`FinanceGameView.tsx:114-133`).
- **FIN-11:** the `?` sheet keeps "Written Off (exile)", a zone name that no code and no screen uses. The wiki should name zones from the code.
