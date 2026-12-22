# FIN-8 report: the Finance board says what happened, in far fewer words

Brief: `docs/draft-door/wave-5/FIN-8.md`. Branch `hd-w5/FIN-8`, base `876b2401914e0e6478f44cd9dac55ba9a194e253` (`ce560a848` with the wave-5 briefs). The suite ran at `989a0ef12fabc472d7a65b3241c2a53b3030db56` (`after.head`); the commit after it adds only this report. Scratch files named below are in the run's scratch folder under `hd/w5/FIN-8/`.

## What a player and a caller see now

- **One log, both seats, from the engine's events.** A bot's draw, play, attack, the person's block, each hit and each Trader liquidated, the Leverage tick and a Dark Pool firing each write one line; a staged Dark Pool Order and a draw name no card. Both seats get the same lines. The kit's `ActionLog` draws them, steps through the bot's turn, and shows the last 6.
- **The banner** (`TurnBanner`) reads "Your turn", "AI Opponent's turn", or what the game waits for: "Block?", "Respond?", the choice's own prompt, "Choose a target".
- **Faces**: a name, a cost pip and number, the numbers, a type icon, keyword icons (each a `KeywordTip` with the keyword's rule) and status icons (entered this turn, tapped, attacking). Every face carries `data-card`. Rules text is on hover and in the kit's `Inspector` (right-click or long-press, Escape or a click outside closes it). A name has its own row and wraps to three lines; Chromium found none cut.
- **The page at rest**: FIN-5's fixture as the whole view holds 53 words, 18 of them outside faces (it was 209, all outside faces, on the board alone). The ticker, scanlines, phase box, MTG phase fallbacks, market feed, hint lines, side rails, ATTACK panel and card box are gone.
- **The hand and the primary button are on the first screen** at 1024×768 and 1440×900 (Chromium: the hand at y 336-416 at both sizes; it was at y 1052 and y 819).
- **Buttons say what they do**: "Skip combat" or "Attack" in your Trading Session, "End turn" in Settlement. Each sends `FIN_END_TURN`, as CLOSE MARKET did.
- **Declared attackers stay marked** (⚔) on the attacker's board, yours or the bot's, until the Trading Session ends; the mark is the server's `finance_combat`.
- **A card costs what the engine says.** A card a reduction makes affordable is playable; a refused card shows the engine's reason on hover and in the play box. A Trader that cannot attack shows its reason and cannot be clicked. The block panel offers only the Traders the server allows; the response window offers only the Orders it allows and shows the reason on the others.
- **An ability control** under a permanent with an activated ability: no target sends at once; with a target, the next Trader clicked (or the opponent's Capital for "Trader or opponent") is sent; Escape or ✕ cancels. It sends `ability_index`.
- **The end screen** is the kit's `EndScreen`: "You win"/"You lose", the cause ("AI Opponent went bankrupt", "Monopoly Position won it", "Your deck ran out", "You conceded"), both seats' Capital and the turn, Rematch (create then start from `match_config`) and Back to Draft.
- **Caller.** `FinanceModeAdapter.log_line(session, event)` writes the log; `action_log_handler` is not wired. `mode_state` gains `finance_hand`, `finance_attackers`, `finance_blockers`, `finance_abilities`, `finance_end`, and `finance_combat` is sent while the turn has attackers. A seeded game seeds each bot's RNG. `tests/play/test_walk_finance.py` and `tests/fixtures/corpus/finance/` exist.

## Commits

1. `ab281ef47` step 1: the log is written from the engine's events, for both seats
2. `779ed2346` step 2: hand costs and reasons, attackers, combat, abilities, the end, `ability_index`, the bot's RNG
3. `999d78b2e` step 2: the defender is sent which of its Traders can block (`finance_blockers`)
4. `8955e0f93` steps 3 and 4: the board reads the server, on the kit, in far fewer words
5. `816d33b37` step 2: a choice another seat left open does not hold the person's hand (found by the walk, seed 1)
6. `f4ca81720` step 6: names on faces are never cut; settings move into the banner's row (found in Chromium)
7. `b39e352ab` step 5: the walk, the first corpus, the corpus at rest
8. `f3efeef5d` an ability's target is dropped when the game asks anything else
9. `f7604a24b` test: the response window offers only the Orders the server allows
10. `b9f4ff170` step 2: while one seat blocks or responds, the other's hand says to wait for it
11. `989a0ef12` step 2: while the server waits on one seat's choice, the other's hand waits too
12. this report

Steps 3 and 4 are one commit: they rewrite one component, and each test of step 3 renders the step-4 board.

## Files changed

| File | Added | Removed |
|---|---:|---:|
| `src/server/modes/finance.py` | 488 | 92 |
| `frontend/src/games/finance.tsx` | 495 | 1440 |
| `frontend/src/games/finance/faces.tsx` (new) | 507 | 0 |
| `frontend/src/games/finance/ResponseWindow.tsx` | 54 | 176 |
| `frontend/src/games/finance/ChoicePanel.tsx` | 20 | 8 |
| `frontend/src/games/finance/ChoicePanel.test.tsx` | 1 | 1 |
| `frontend/src/games/finance.test.tsx` | 452 | 463 |
| `frontend/src/pages/FinanceGameView.tsx` | 120 | 87 |
| `frontend/src/pages/FinanceGameView.test.tsx` | 165 | 7 |
| `frontend/src/hooks/useFinanceGame.ts` | 16 | 14 |
| `frontend/src/hooks/useFinanceGame.test.ts` | 29 | 12 |
| `frontend/src/hooks/useFinanceSounds.ts` | 13 | 16 |
| `frontend/src/test/corpus/finance.test.tsx` (new) | 97 | 0 |
| `tests/test_finance_board_fields.py` | 419 | 9 |
| `tests/test_finance_log_lines.py` (new) | 438 | 0 |
| `tests/play/test_walk_finance.py` (new) | 383 | 0 |
| `tests/fixtures/corpus/finance/seed-0.json.gz`, `seed-12.json.gz` (new) | 354,809 B and 18,011 B | |
| `docs/draft-door/wave-5/reports/FIN-8.md` (new) | this file | |

(Counts from `git diff --numstat 876b24019..989a0ef12`.)

## Open items at the base, and at the head

Probes in `probes.py` (output `probes_base.txt`), the recording, Chromium and the client tests:

| Item | At the base | At the head |
|---|---|---|
| §4.10 95: the attacker's board gets no `finance_combat` | P1: two attackers declared and accepted, `attacker_mode_state_finance_combat: null` | `{"phase": "declared", "attacking_player": human, ... both attackers}` to both seats (`test_the_attackers_own_board_holds_its_declared_attackers_until_the_turn_ends`) |
| §4.12 77: the button sends `ability_id`, the server reads `ability_index` | P2: a request with `ability_id: "1"` reaches the engine with `ability_index: None` | the hook sends `ability_index` and no `ability_id` (vitest); the server passes it as sent (`test_an_ability_request_reaches_the_engine_with_the_index_sent`) |
| §4.12 78: the reason guesses from the printed cost | P3: Internalization Order printed {3}, Liquidity 2, Dark Flow Engine in play: the engine's `_play_cost` is `[2, null]`, the client gets no price | `finance_hand` gives `{"cost": 2, "reason": null}` and the play is taken; the board plays a card with `cost 1, reason null` at Liquidity 1 and printed {2} |
| §4.12 79: hand below the first screen; names cut; no `data-card` | Chromium (`step0_chromium_base.json`): first hand card at y 1052 (1024×768) and y 819 (1440×900); `git grep data-card` in the Finance client finds nothing | hand at y 336-416 at both sizes; no name clipped on any face or tile (`scrollHeight` against `clientHeight`); 11 to 17 faces carry `data-card` |
| §4.12 80: end screen names no winner or cause, no Rematch | `FinanceGameView.tsx:122` "MARKET DOMINANCE" / "BANKRUPTCY" | the kit's EndScreen with winner, cause, numbers, Rematch (vitest) |
| §4.12 96: a walk of a `/start`-loop game turns the archive off and settles on `waits_on_person` | no Finance walk (`ls tests/play`: `test_walk_scp.py walk.py`) | `FinanceWalk.running` patches `replay_archive.archive_match`, `settle` yields until `waits_on_person` or finished (`test_the_walk_puts_the_replay_archive_back`) |
| §3.1: the feed never logs the bot's attacks, blocks, damage, liquidations, Leverage, Dark Pool, draws | the base recording, 30 turns: the bot's lines are only `play_card` 24, `fin_card_cast` 5, `fin_card_resolved` 5 (`step0_feed_base.txt`) | the head recording: the bot writes `attack_declared` 22, `life_change` 22, `draw` 17, `block_declared` 2, `object_destroyed` 2 and more (`recording_log_lines.txt`) |
| §3.2: 310 words, the ticker, the scanlines | Chromium on FIN-5's harness page: 225 words, all outside faces; `TICKER_ITEMS`, `<TickerTape />`, the scanline overlay in `finance.tsx` | Chromium at a corpus state: 50 words, 20 outside faces; none of the three names in the tree |

## Proofs

**1. Each regression test fails at the base and passes at the head.** With everything committed, `git diff 876b24019..HEAD -- src/server/modes/finance.py frontend/src/games/finance.tsx frontend/src/games/finance frontend/src/pages/FinanceGameView.tsx frontend/src/hooks/useFinanceGame.ts frontend/src/hooks/useFinanceSounds.ts | git apply -R`, the tests, then `git checkout --` on those paths; `git status --short` was empty before and after (`proof1_base_reversal.txt`). The base runs were at `f3efeef5d`, and again for the three tests added after it (`proof1_base_vitest_response.txt`, `proof1_base_py_late.txt`).

```
base, Python (proof1_base_py_full.txt):  28 failed, 6 passed in 7.72s
      + the two later tests:              2 failed
base, vitest (proof1_base_vitest.txt):   Test Files 4 failed | 1 passed (5)   Tests 39 failed | 10 passed (49)
      + the response window test:         1 failed
head, Python (proof1_head_py.txt):        34 passed in 27.07s
head, vitest (proof1_head_vitest.txt):    Test Files 5 passed (5)   Tests 49 passed (49)
```

- Python, failing at the base (each reason in `proof1_base_py_reasons.txt`): every new test of `tests/test_finance_log_lines.py` but two, every new test of `tests/test_finance_board_fields.py` but one, and `test_a_seeded_walk_meets_no_break[0]` (`refused_offer at step 0 ... 'Play Ticker Tape Derivative'`: with no `finance_hand` the walk offers a play the engine refuses). Examples: `'Raider attacks.' appears 0 times in ['Human closed the market.', 'Human ended the turn.']`; `KeyError: 'finance_hand'`; `KeyError: 'finance_end'`; the seeded-response test `AssertionError: [True, True, True, True, True, False, ...]`.
- Python, passing at the base too (guards): `test_a_countered_order_and_the_counter_each_write_their_lines` (the base wrote those four texts among others), `test_a_win_that_did_not_end_the_game_writes_no_line`, `test_an_ability_request_reaches_the_engine_with_the_index_sent` (the server already passed `ability_index`; the bug was the client's field), and FIN-5's three attachment tests.
- vitest, failing at the base: all 30 cases of `finance.test.tsx` (the two storage cases only because their face helper finds `data-card`), the three new hook cases, five of the view's new cases and its discard case, and the corpus test. Passing at the base: FIN-5's three other choice cases, FIN-4's hook case, and the six `ChoicePanel.test.tsx` cases (the reversal also reverts that test file's one changed line).

**2. The log test.** `tests/test_finance_log_lines.py`, 16 tests, passes (`proof6_py_head.txt`). Templates with one example each are under "As built".

**3. The walk and the corpus.**
```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/play/test_walk_finance.py
24 passed in 192.54s (0:03:12)
```
Seeds 0 to 10 put each deck on the person's side; how each ended is under "As built". The corpus is `seed-0.json.gz` (354,809 B) and `seed-12.json.gz` (18,011 B), 372,820 B in all; `--out` under `PYTHONHASHSEED=991` gave the same bytes as the `--write` under `PYTHONHASHSEED=7`.

**4. The word budget.** `FinanceGameView at rest > keeps the word budget` and `src/test/corpus/finance.test.tsx` pass (256 corpus states rendered). FIN-5's fixture: 209 words, 209 outside faces, no face (the board alone, at the base) → 53 words, 18 outside faces, largest face 3 words, 15 faces (the whole view at the head).

**5. The client** (`proof5_vitest.txt`, `proof5_tsc.txt`, `proof5_build.txt`):
```
$ npx vitest run --config <scratch>/vitest.fin8.config.mts --minWorkers=1 --maxWorkers=4 src/games/finance.test.tsx src/games/finance src/pages/FinanceGameView.test.tsx src/hooks/useFinanceGame.test.ts src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx src/test/corpus/finance.test.tsx
 Test Files  7 passed (7)
      Tests  60 passed (60)
$ npx tsc --noEmit; echo tsc_exit=$?
tsc_exit=0
$ npm run build; echo build_exit=$?
✓ built in 2.02s
build_exit=0
```
The response-window case was added after this run; `finance.test.tsx` then holds 30 cases and ci_quick (proof 9) ran all 657 client tests. `stat` of `hd-bots/frontend/node_modules/.vite`, `.vite/deps` and `.vite/vitest` gave the same mtimes before step 0 and after the build (`vite_mtimes_before.txt`, `vite_mtimes_after.txt`, `diff` empty).

**6. The server.**
```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_finance*.py tests/server/test_client_state_snapshots.py tests/server/test_mode_loop.py tests/server/test_client_state_fixes.py tests/server/test_action_result.py
base (step0_py_base.txt):  597 passed in 74.69s
head (proof6_py_head.txt): FAILED tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]
                           1 failed, 626 passed in 67.33s      (at f7604a24b)
$ PYTHONPATH=. python3 -c "import src.server.main"; echo $?
0
```
The one failure is the recording, changed on purpose. `tests/server/test_client_state_snapshots.py` alone at `989a0ef12`: `1 failed, 14 passed` (finance only).

**7. Chromium** (`measure_head.py`, a scratch Vite harness `harness-head/` mounting the real `FinanceGameView` with the store holding a corpus state; Vite on a free port with its own `cacheDir`, stopped by its PID). Corpus seed 0, state 25: your Trading Session, turn 7, 6 cards in hand, 6 permanents (`chromium_head_state25.json`):

| | 1024×768 | 1440×900 |
|---|---|---|
| hand cards (6), top-bottom | y 336-416, all inside, no name clipped | y 336-416, all inside, no name clipped |
| primary button | "Skip combat" x 554 y 65 (126×30) | "Skip combat" x 970 y 65 |
| sideways scroll | `scrollWidth` 1024 | 1440 |
| words at rest (page = screen) | 50, 20 outside faces, largest face 3, 11 faces; log 29 words in 6 lines | the same |
| Inspector | | right-click on a bot's tile opens it at x 77 y 157, Escape closes it |

The busiest state of the corpus (seed 0, state 144: 19 permanents, 1 card in hand; `chromium_head_dense.json`): the hand at y 490-570 (1024×768) and y 346-426 (1440×900), 63 words, 20 outside faces, largest face 4, no name clipped. Screenshots: `shots/head-1024x768.png`, `shots/head-1440x900.png`, `shots/head-1440x900-inspector.png`, `shots/dense/`, and the base's `shots/base-1024x768.png`, `shots/base-1440x900.png`. The first head measurement found hand names cut after two monospace lines and the settings button over the log's corner; `f4ca81720` fixed both and the numbers above are after it.

**8. Deletions have no caller** (`proof8_deletions.txt`):
```
$ git grep -n "TICKER_ITEMS\|TickerTape\|fin-scanline\|_log_ai_action\|PRECOMBAT_MAIN\|ability_id" HEAD -- frontend/src/games/finance.tsx frontend/src/games/finance frontend/src/pages/FinanceGameView.tsx frontend/src/hooks/useFinanceGame.ts src/server/modes/finance.py
(nothing; exit 1)
```
The other deleted names, searched in `.claude scripts prompts src frontend/src tests`: `CardDetailModal`, `playRefusal`, `liquidityCost`, `cardBorderClass`, `cardTypeLabel`, `FinanceCSSInjector`, `CapitalBar`, `LiquidityPips`, `TradingFloorRow`, `_block_prompt`, `_move_log`, `PHASE_LABELS`. Every hit is another module's own name (`LabCardDetailModal`, Hearthstone's local `cardTypeLabel`, the `_move_log` methods of `mc.py`, `pkm.py`, `ygo.py`, Yu-Gi-Oh!'s and MTG's own `PHASE_LABELS`). `action_log_handler` is read only in `src/engine/finance_turn.py` (FIN-7's; see the breaks).

**9. ci_quick** (`proof9_ci_quick.txt`):
```
$ scripts/ci_quick.sh --base 876b2401914e0e6478f44cd9dac55ba9a194e253 finance; echo ci_quick_exit=$?
790 passed in 220.13s (0:03:40)
    Test Files  71 passed (71)
    Tests  657 passed (657)
ci_quick: finance passed.
ci_quick_exit=0
```
(At `f7604a24b`; the two commits after it change only `_waiting` in `modes/finance.py` and add one test, run in proofs 1 and 6.)

**10. suite_diff**, on the suite box, at `989a0ef12`:
```
$ SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <worktree> <scratch>/hd/w5/FIN-8 after
after.head: 989a0ef12fabc472d7a65b3241c2a53b3030db56
pytest: 250 failed, 16747 passed, 216 skipped, 158 xfailed, 50 warnings in 1014.85s   (base: 249 failed, 16693 passed, 216 skipped, 158 xfailed)
$ python3 <scratch>/hd/base5/suite_diff.py <base5>/base.xml <FIN-8>/after.xml --deleted --direct <base5>/base_direct.txt <FIN-8>/after_direct.txt
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[finance]: passed -> failure
NEW      ... 55 ids, all passed (16 tests.test_finance_log_lines, 15 tests.test_finance_board_fields, 24 tests.play.test_walk_finance)
17316 base ids, 17371 after, 56 differences
```
- No test file was deleted (`--deleted` is empty), and the direct-run files exit as at the base.
- The one CHANGED id is the recording, changed on purpose; rerun here twice at hd-bots (`876b24019`): `1 passed`, `1 passed`; twice at the head: `1 failed`, `1 failed` (`reruns.txt`). It is not flaky.
- The failure count rose by 1 (249 to 250): that id. The first box run, at `f7604a24b`, gave the same single CHANGED id and 54 new ids (`run1/`).

## As built

### The log (`FinanceModeAdapter.log_line`)

One line per resolved event below, `None` for any other and for any event not resolved. `event_type` is the event's name in lower case, so the sounds still read `fin_card_cast`, `fin_card_resolved`, `fin_card_countered`. `player` is the acting seat; a combat result (damage, a hit, a liquidation) is the attacking seat's, so the log steps through the bot's turn even where a blocker hits back. Examples are from the tests and the seeded two-bot games.

| Event | Line | Icon | Example | Hides |
|---|---|---|---|---|
| `FIN_PLAY_CARD` of a Trader, Asset, Structure, Derivative | `<Seat> played <Card>.` | play | "Human played Cheap Desk." | |
| `FIN_PLAY_CARD` of a Dark Pool Order | `<Seat> staged a Dark Pool Order.` | play | "AI Opponent staged a Dark Pool Order." | the name and the card id |
| `FIN_PLAY_CARD` of another Order or a Strategy | none: its cast line names it | | | |
| `FIN_CARD_CAST` | `<Seat> cast <Card>.`, or `<Seat> responded with <Card>.` | cast | "Human cast Plain Order.", "AI Opponent responded with Execution Glitch." | |
| `FIN_CARD_RESOLVED` | `<Card> resolved.` | cast | "Execution Glitch resolved." | |
| `FIN_CARD_COUNTERED` | `<Card> was countered.` | cast | "Plain Order was countered." | |
| `FIN_MARKET_EVENT` | `Dark Pool: <Card> fired.` | cast | "Dark Pool: Dark Pool Flash Order fired." | |
| `ATTACK_DECLARED` | `<Trader> attacks.` | attack | "Raider attacks." | |
| `BLOCK_DECLARED` | `<Blocker> blocks <Attacker>.` | block | "Wall blocks Raider." | |
| `DAMAGE` to a Trader / a player | `<Trader> took damage.` / `<Seat> took damage.`, `amount` | damage | "Wall took damage." 3; "AI Opponent took damage." 2 | |
| `LIFE_CHANGE`, `finance_combat_unblocked` or `_overflow` | `<Trader> hit <Seat>.`, `amount` | damage | "Raider hit Human." 3 | |
| `LIFE_CHANGE` lost to another seat's card | `<Seat> lost Capital.`, `amount` | damage | "AI Opponent lost Capital." 4 | |
| `LIFE_CHANGE` gained | `<Seat> gained Capital.`, `amount` | heal | "Human gained Capital." 3 | |
| `OBJECT_DESTROYED` | `<Trader> was liquidated.` / `<Card> was destroyed.` | death | "Raider was liquidated." | |
| `FIN_LEVERAGE_TICK` | `<Seat> paid Leverage.`, `amount` the whole charge, `card_ids` each leveraged card | damage | "Human paid Leverage." 3 | |
| `DRAW` | `<Seat> drew a card.`, or `<Seat> drew cards.` with the count in `amount` | draw | "AI Opponent drew a card."; "Human drew cards." 5 (the opening hand) | the name and the card id |
| `DISCARD` | `<Seat> discarded <Card>.` | discard | "AI Opponent discarded Spare Desk 3." | |
| `FATIGUE_DAMAGE` | `<Seat> has no cards to draw.`, `amount` | damage | "Human has no cards to draw." 1 | |
| `PLAYER_LOSES` | `<Seat> went bankrupt.` (reason `bankruptcy`) | turn | "AI Opponent went bankrupt." | |
| `PLAYER_WINS` | `<Seat> won with Monopoly Position.`, only when the win ended the game | turn | none: no win took (see the breaks) | |
| request `FIN_ACTIVATE_ABILITY`, taken | `<Seat> activated <Card>.` (no event names it) | ability | none: the base engine refuses every activation | |

The `LIFE_CHANGE` that the Leverage tick and an empty deck send after their own event has no line: a loss with no source is the empty deck's, and a loss with no reason charged by the losing seat's own card is the tick's. A line over 8 words falls back to a shorter one (`<Card> played.`, `<Blocker> blocks.`); the census never needed one. `handle_action` drains the event log once the move is answered (`session._drain_event_log()`), so the move's lines are in the log its request reads; FIN-4's tests read `session._game_log` straight after a move.

### `mode_state` (`client_fields`), with an example from the head recording

- `finance_hand` (viewer's own): `{"#4": {"cost": 2, "reason": "Need 2 Liquidity, you have 1"}, ...}` (point 0). The reason is `_play_cost`'s at a main decision, `_response_cost`'s in the viewer's response window, else "Finish your choice first", "Choose your blocks first", "Not your turn", "Wait for <seat>" (the other seat blocks, responds or owes a choice the server waits on), "Cards are played in your Trading Session or Settlement", "The game is over". In the recording: the person's reasons are `None` 64, "Need N Liquidity" 179, "Finish your choice first" 16, "<card> is not an Order" 9; the bot's "Not your turn" 349, "Wait for Human" 37, `None` 16.
- `finance_attackers` (viewer's own, at their Trading Session decision): `{"#10": null, "#12": null}`; a refused one reads "Front-Running Algo entered this turn".
- `finance_blockers` (the viewer asked to block): `{"#15": "Front-Running Algo is tapped", "#31": "Latency Arbitrageur is tapped", "#34": null, ...}` (point 65).
- `finance_combat` (both seats): `{"phase": "declared", "attacking_player": "#2", "defending_player": "#3", "attackers": [{"attacker_id": "#8"}, {"attacker_id": "#15"}]}` (point 54); `"declare_blockers"` only while the defender is asked.
- `finance_abilities` (viewer's own): none in the recorded game; the test's Capital Skimmer gives `{"<id>": [{"index": 0, "cost": "{T}", "text": "Deal 1 damage to target Trader or opponent.", "targets": 1, "target_kind": "trader_or_player"}]}`.
- `finance_end` (both seats, once finished): `{"winner": "#3", "cause": "bankruptcy"}` (point 95).
- `finance_attachments` unchanged (FIN-5).

### The client

- **Kit parts**: `TurnBanner`, `ActionLog` (entries `gameState.game_log`, viewer the person, `icons={death: '📉', heal: '💰'}` over the kit's `LOG_ICONS`), `Inspector` with `useInspector` (every tile, hand card and Derivative badge), `KeywordTip`, `DisabledReason` (the response window), `EndScreen`. No kit file is edited; the test imports `LOG_LINES_AT_REST` from `components/draft/ActionLog`.
- **KeywordTip sentences**, each read from the engine: Alpha Strike "+3 power when it attacks alone." (`fina/rules.py` `alpha_strike_bonus`: +3/+0 when the controller's only attacker); Leverage N "Enters with N counters; each is +1 power and costs 1 Capital at your Market Close." (`fina/dark_arbitrage.py` `_add_leverage_etb`, `_make_leverage_power_query`; `fina/derivatives.py` `_make_leverage_setup`; `engine/finance.py` `_register_leverage_tick`, the active seat's cards only); Arbitrage N "On entering, gain N Liquidity if you control more Traders than your opponent." (`fina/rules.py` `arbitrage`); Dark Pool "Staged face down; fires at the start of the next Trading Session." (`engine/finance.py` `stage_dark_pool_order`, `_register_dark_pool_trigger` on any seat's `trading_session` start). A keyword is read from the card's text as its own sentence; Leverage shows the counters the card carries now.
- **Faces** (`frontend/src/games/finance/faces.tsx`): a hand face (108×80) shows the name (sans, up to three lines), a gold pip and the price, a type icon, a Trader's printed numbers and keyword icons; hover shows the reason it cannot be played, else its rules text. A Trader tile (112 px wide, 72 tall) shows the name, the numbers (FIN-5's form), keyword icons, Derivative badges and status icons; hover shows why it cannot attack, else its rules text. An Asset, Structure or a Derivative waiting on a desk is a 104-px tile. Words on a face: the name only (largest 4 in Chromium). A tile is a `div` with the button role, so a keyword's glossary link may sit in it.
- **The first screen**: one column (banner and its button, the opponent's line, both floors, your line, the hand) with the log beside it from 1024 px wide (`lg`) and under it below. No side rails: Liquidity, hand and deck sizes and a staged Dark Pool Order are icons with numbers in each seat's line; a Derivative waiting on a desk is a tile on its seat's floor.

### The walk (`tests/play/test_walk_finance.py`)

- **Offers**, built as the board builds them: plays (disabled with `finance_hand`'s reason), attack declarations from `finance_attackers` (each single able Trader, all of them, none when an attack is held; never the held one; one disabled per refused Trader with its reason), abilities per target, `FIN_END_TURN`; responses `finance_hand` allows and Pass; no blocks, each attacker blocked by the first allowed blocker, all blocked by distinct ones; a choice's options one by one, or its first and last k. `exact_reasons` is true and held: every refused disabled offer answered with its reason word for word.
- **Weights**: play 4, attack 2, ability 2, response 2, end 0.5, other 1.
- **prepare** sets `rng_seed` and deals again from it: the match route deals at `/create`, before a seed can be set, from an RNG drawn from the global random, so a walk's deal moved between runs (found: the first state's hand differed). It puts each library back in the order its cards were made and repeats `add_cards_to_deck`'s foil roll and shuffle from `random.Random(seed)`.
- **max_actions** 1000: the longest of 22 seeded walks (seeds 0-21, `walk_measure_a.txt`, `walk_measure_b.txt`) took 343 of the person's actions (seed 11).
- **Seeds** (test seeds 0-10; person deck against bot deck, the winner, the person's actions, the last turn): 0 High Frequency/Quant, person, 206, 17 · 1 Derivatives/Dark Arbitrage, person, 118, 16 · 2 Quant/Credit Covenant, bot, 211, 26 · 3 Dark Arbitrage/Treasury Coupon, bot, 83, 19 · 4 Credit Covenant/Risk Hedge, bot, 147, 20 · 5 Treasury Coupon/Activist All-In, bot, 89, 20 · 6 Risk Hedge/Distressed Restructure, bot, 159, 26 · 7 Activist All-In/M&A Buyback, person, 139, 21 · 8 Distressed Restructure/Voltron Premium, bot, 218, 24 · 9 M&A Buyback/High Frequency, bot, 147, 20 · 10 Voltron Premium/Derivatives, bot, 46, 16. Seeds 11-21 also end with no fault; the person won 5 of 22.
- **Corpus**: seed 0 (the person wins at turn 17, 224 states) and seed 12 (Derivatives against Dark Arbitrage; the bot wins at turn 11, 71 states). Both are FINA against FINA (see the breaks: a FINM card's subtypes move with `PYTHONHASHSEED`).

## The recording

`snapshot_recorder finance --out` at the base and at `989a0ef12` (`finance.base.json`, `finance.head.json`): 196 snapshots each, the same points, kinds and viewers. With `game_log` and the new `mode_state` fields set aside (`rec_rest.py`), nothing differs: the game is the same, and the bot's play is unchanged (no seeded eagerness roll changed an answer in this game). The differences (`recording_groups.txt`, `recording_fields.txt`):

- `game_log` in all 196 snapshots: the lines are the event lines above, the same for both viewers at every point. Distinct lines over the game: 103 → 157; the bot now writes attacks 22, hits 22, draws 17, blocks 2, liquidations 2; the person's Order plays, declarations, ends of phase and "declared blockers" request lines are gone. Cause: step 1.
- `mode_state.finance_hand` (human 69, bot 98), `finance_attackers` (human 30), `finance_blockers` (human 8), `finance_combat` "declared" (16 per viewer), `finance_end` (2 per viewer, the game's end). Where `mode_state` was absent it now appears (72 snapshots). Cause: step 2.

## Tests

- **Added, Python** (all pass): `tests/test_finance_log_lines.py` 16 (12 functions); `tests/test_finance_board_fields.py` 15 new (`test_a_dark_pool_order_a_reduction_makes_affordable_is_priced_after_it_and_playable`, `test_a_card_the_engine_refuses_carries_the_engines_reason`, `test_a_choice_the_bot_left_open_does_not_hold_the_persons_turn`, `test_while_the_person_chooses_a_dark_pool_target_the_bots_turn_waits_on_them`, `test_on_the_bots_turn_the_persons_hand_says_why_and_the_bots_hand_is_not_priced`, `test_in_a_response_window_an_order_is_priced_as_a_response`, `test_the_attackers_own_board_holds_its_declared_attackers_until_the_turn_ends`, `test_a_trader_that_entered_this_turn_says_so_and_cannot_be_offered_to_attack`, `test_at_the_block_prompt_each_of_the_defenders_traders_says_whether_it_can_block`, `test_a_permanents_activated_ability_is_sent_with_its_index_cost_and_target`, `test_an_ability_request_reaches_the_engine_with_the_index_sent`, `test_a_lost_game_names_the_bot_and_bankruptcy`, `test_an_empty_deck_that_ends_the_game_is_named_as_the_cause`, `test_a_conceded_game_is_named_as_conceded`, `test_one_seed_gives_the_same_bot_response_in_every_session`); `tests/play/test_walk_finance.py` 24 (11 walks, 2 corpus, folder, a win per seat, raw ids, same twice, archive put back, 3 planted refusals, stuck, no end, the difference message).
- **Added, vitest**: `finance.test.tsx` (30 cases, rewritten), `FinanceGameView.test.tsx` 5 new, `useFinanceGame.test.ts` 3 (replacing FIN-5's `canPlayCard` case), `src/test/corpus/finance.test.tsx` 1.
- **Deleted or rewritten, vitest** (no Python test is deleted; `--deleted` is empty): FIN-3's "lists the attack in the right rail, and Clear sends an empty attack" (the rail is gone; a marked Trader is taken back by a click); FIN-3's and FIN-4's attack and block cases rewritten for the server's declaration and the new labels; FIN-5's "holds no more words than at the base" rewritten as the view's word gate; FIN-5's card-box, inspector and refusal cases rewritten for the kit's Inspector and `finance_hand`.
- **Tests this change flips, in a file I do not own**: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]`, passed → failed from `ab281ef47` (step 1) and `779ed2346` (step 2): every difference is listed above. It should hold a recording re-made on the merged head, after FIN-7 also changes Finance. Base `1 passed`, `1 passed`; head `1 failed`, `1 failed` (`reruns.txt`). No `tests/test_finance_*.py` test flips.

## Design calls

- **One happening, one line.** An Order writes its cast and its resolution (two events with the response window between), not "played" as well; a Leverage tick is one line a Market Close with the whole charge (the tick charges each card in one batch, and later ticks of that batch add to the first line). The request lines for declarations, "ended the phase", "closed the market" and "ended the turn" are gone: no event writes them, they were the person's only, and the banner and the next draw line show a turn's change.
- **Lines beyond the brief's table**: damage to a player ("took damage") and Capital lost to another seat's card ("lost Capital": Pre-Positioned Strike, Latency Arbitrageur's extra point, FINM's burn), since both move a Capital Reserve.
- **"<Seat> has no cards to draw."** for an empty deck, and "Your deck ran out" on the end screen: "Book" is a word of the rules sheet only.
- **A win line only when the win took**, since Monopoly Position's `PLAYER_WINS` does not end the game today.
- **The primary button sends `FIN_END_TURN`**, as CLOSE MARKET did (the brief's goal: the same requests as today; its step 3.4 names `FIN_END_PHASE`, which the engine reads the same). The walk offers `FIN_END_TURN` for the same reason.
- **`finance_blockers`** is beyond the row: without it the block panel offered a Trader a card had stopped from blocking (§3.3 item 3), and the walk could not build its block offers.
- **`finance_abilities` carries `target_kind`**, so the board knows a fitting target: any Trader for the Trader kinds, the opponent's Capital as well for "Trader or opponent".
- **Hand reasons a person says**: "Not your turn", "Choose your blocks first", "Finish your choice first", "Wait for <seat>", "Cards are played in your Trading Session or Settlement", "The game is over".
- **The attack on the board is the server's**: the mark is `finance_combat`; a click sends the whole new attack, and a second click before the answer builds on the one in flight.
- **End screen numbers**: both seats' Capital Reserve and the turn.
- **The order sounds** read new log lines by overlap (the kit's `appendedCount`): by the index they stopped once the log held its 50 lines (the regression test is in `finance.test.tsx`).

## What the brief asked that I did not do

- Steps 3 and 4 are one commit, not two (above).
- The walk's pick of k options uses the first and the last k, not the choice's `heuristic_pick`: the client state does not carry it.
- Everything else in the brief is done.

## Breaks for other units

- **FIN-7 (`finance_turn.py`)**: `action_log_handler` has no setter now; delete it and its calls (`:183`, `:913-914`, `:1018-1019`, `:1178-1179`, `:1206-1207`, `:1254-1255`, `:1305-1306`).
- **FIN-7 or FIN-9**: a person's ability activation has no engine event, so its line is a request line; an `ABILITY_ACTIVATED` event would let `log_line` write it for both seats.
- **FIN-10**: the board and the walk build their offers from `_play_cost`, `_response_cost`, `get_legal_attackers` and `get_legal_blockers` through `mode_state`; once FIN-7's `legal_actions` is merged, `modes/finance.py` can send that list instead.
- **FIN-11**: the `?` sheet and a Rules button wait for the wiki; each `KeywordTip` already links to `/draft/finance/wiki#glossary-<term>`.
- **CATS-8**: `LOG_LINES_AT_REST` is not exported from the kit's index; `finance.test.tsx` imports it from `components/draft/ActionLog`.
- **FIN-7**: a refused response closes the person's window instead of asking again (`_run_priority_loop`); the board no longer sends one.
- **FIN-7 (`finance_combat.py`)**: a combat kill sets `has_lost` with no `PLAYER_LOSES` (`_check_bankruptcy`), so the commonest end writes no "went bankrupt" line; `finance_end` reads the loser's Capital instead.
- **FIN-7 (`fina/quant.py`, the engine)**: Monopoly Position's `PLAYER_WINS` has no handler, so the alternate win does not end the game (`test_a_win_that_did_not_end_the_game_writes_no_line`: the event resolves, the game goes on).
- **FIN-7 or FIN-9 (the bot)**: a bot's pending choice is never answered in Finance. Dark Inventory Position's library search for the bot stays in `state.pending_choice` while the person's turns go on (walk seed 1, in the person's Trading Session), so the bot never gets its Dark Pool Order.
- **MTG-9 (`session.py`)**: `_serialize_card` and `_serialize_permanent` send `list(obj.characteristics.subtypes)`, a set's order, which `PYTHONHASHSEED` moves for every FINM and FINX card (two subtypes). A corpus with one differs between interpreters (found: seed 10's first state). `sorted(...)` fixes it; until then Finance's corpus is FINA only.
- **MTG-9 (`session.py` `add_cards_to_deck`) or SRV-3 (`routes/match.py`)**: the match route deals at `/create`, from `_get_rng`, before a walk or a caller can set `rng_seed`; the RNG is then seeded from the global random. Finance's walk deals again in `prepare`.
- **SRV-3 (`base.py`)**: `submit_human_action`'s 0.05 s sleep makes each Finance walk 5-40 s; the walk file takes 192 s for 11 walks.
