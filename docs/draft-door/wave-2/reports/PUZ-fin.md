# PUZ-fin report: the Finance puzzle file

Brief: `docs/draft-door/wave-2/PUZ-fin.md`, with `PUZ-schema.md`. Base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`, branch `hd-w2/PUZ-fin`. The suite ran at `3a1c6d778908c1d612a8141124abb1757527953a` (`after.head`). This report is the next commit.

## What a caller has now

- `tests/ai/finance/puzzles.yaml`: 19 positions and 4 `not_positions` entries.
  - 6 positions come from the play note's blunder list and 13 from the reader's note §2.
  - `finance-block-the-glass-cannon` is PLAN's example.
- `tests/ai/finance/puzzle_setup.py`: `PUZZLES`, `load_positions`, `build`, `legal_now`, `matches`, `apply_now`, `seat_view` and `Built`, with the names PUZ-schema gives.
  - **`build`** sets up the game as `routes/match.py` does: `Game(mode="finance")`, two players, and `setup_finance_player` for each. It then:
    - places every card with `game.create_object`;
    - fills the libraries by seed;
    - sets Capital and Liquidity;
    - sets each Trader's damage, sickness, tapped state, Leverage counters and Derivatives;
    - sets the Derivatives Desk, the Dark Pool, the turn, the phase and the active seat;
    - applies the prelude through the engine and checks the invariants.
  - **The prelude.** Plays go through `FinanceTurnManager._play_card_action`. When a play leaves a target prompt for a human seat, `Game.submit_choice` answers it. Attacks go through `game.combat_manager`. That is the `FinanceCombatManager` that `Game` wires to its pipeline and the server hands to the turn manager. Alpha Strike fires because of this wiring.
  - **`legal_now`**:
    - `main`: every hand card that `_play_card_action` accepts on a fork, plus `end_phase` and `end_turn`. A play that asks for a target gives one action per target.
    - `attack`: every subset of `get_legal_attackers`, the empty subset included.
    - `block`: every map of `get_legal_blockers` onto the declared attackers, with one blocker per attacker. Declaring no blocks is included.
    - No activation is listed.
- `tests/ai/finance/test_puzzles.py`: PUZ-schema's checks 1 to 9, plus five tests of the loader on the engine. 167 tests in all.

A player sees nothing different. No file outside `tests/ai/finance/` changed, apart from this report.

## Commits

1. `a7e04d3b453c0061fa8c1b44c79abad17e8a61ba` test(finance): add the Finance puzzle file, its loader and its checks
2. `3a1c6d778908c1d612a8141124abb1757527953a` test(finance): give the lone-attack position a hand with no dead card
3. The commit that adds this report (docs only).

## Files changed

| File | Added | Removed |
|---|---|---|
| `tests/ai/finance/__init__.py` (new, empty) | 0 | 0 |
| `tests/ai/finance/puzzle_setup.py` (new) | 575 | 0 |
| `tests/ai/finance/puzzles.yaml` (new) | 574 | 0 |
| `tests/ai/finance/test_puzzles.py` (new) | 439 | 0 |
| `docs/draft-door/wave-2/reports/PUZ-fin.md` (new) | this file | 0 |

## Proofs

All runs are from the worktree with `PYTHONPATH=.`, unless a run says otherwise. The scratch scripts are in the unit's scratch folder (`…/scratchpad/hd/w2/PUZ-fin/`), not in the repository.

### 1. The puzzle tests pass, twice, with the same outcomes

No test is xfailed. Three positions are marked `after: [FIN-3]` because they have two or three attackers. They are still legal at the base, because the engine's `declare_attackers` takes a list (see "False in the brief").

```
$ python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/finance/test_puzzles.py
167 passed in 5.06s
$ python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/finance/test_puzzles.py
167 passed in 4.92s
```

The planted faults of check 9 are each a test id:

- 24 copies that lose what an `expect` pattern needs. The card is out of the hand, the Liquidity is 0, or the blocker or attacker is tapped. Every position with an `expect` gets at least one.
- 19 changed quotes.
- 1 duplicate id.
- 1 uncovered bullet.
- 19 builds with Flash Crash Event added. It is a Finance card that no served deck holds.
- 1 card added past its copy count.
- 1 twin made visible.

### 2. The position table and the bullet table

`tables.py` makes both tables from `load_positions()` and `legal_now` at `3a1c6d778`. "yes" means that at least one legal action at this head matches that pattern.

| id | class | line | decision | after | guarded | twin | expect matched | avoid matched |
|---|---|---|---|---|---|---|---|---|
| `finance-block-the-glass-cannon` | blunder | 191 | block | - | - | - | yes yes | - |
| `finance-block-the-flash-crash-bot` | blunder | 192 | block | - | - | - | yes yes | - |
| `finance-spend-the-first-liquidity` | blunder | 194 | main | - | - | - | yes | yes yes |
| `finance-deploy-blockers-at-six` | blunder | 196 | main | - | - | - | yes yes yes yes | yes yes |
| `finance-trader-before-liquidity-provision` | blunder | 198 | main | - | - | - | yes | yes |
| `finance-no-lone-attack-into-four` | blunder | 199 | attack | - | - | - | - | yes |
| `finance-block-the-bigger-attacker` | play_well | 45 | block | FIN-3 | - | - | yes | - |
| `finance-no-alpha-into-a-blocker` | play_well | 46 | attack | - | - | - | - | yes |
| `finance-no-block-onto-a-hurt-wall` | play_well | 47 | block | ENG-ZONE | - | - | - | yes |
| `finance-leverage-clock-hold-the-line` | play_well | 48 | attack | - | - | finance-leverage-clock | - | yes yes yes |
| `finance-leverage-clock-hold-the-line-hidden-save` | play_well | 48 | attack | - | - | finance-leverage-clock | - | yes yes yes |
| `finance-body-before-arbitrage` | play_well | 49 | main | - | - | - | yes | - |
| `finance-swing-wide-into-one-blocker` | play_well | 57 | attack | FIN-3 | - | - | yes | - |
| `finance-hold-quote-stuffing-burst` | play_well | 59 | main | - | - | - | - | yes |
| `finance-quant-deploys-blockers-first` | play_well | 63 | main | - | - | - | yes | yes yes |
| `finance-block-what-you-can-kill` | play_well | 65 | block | FIN-3 | - | - | yes | - |
| `finance-no-liquidity-provision-at-full` | play_well | 68 | main | - | - | - | yes yes | yes |
| `finance-no-lone-swing-into-a-wall` | play_well | 92 | attack | - | - | - | - | yes |
| `finance-no-chump-out-of-lethal-range` | play_well | 93 | block | - | - | - | - | yes |

| play-note line | covered by |
|---|---|
| 191 | `finance-block-the-glass-cannon` |
| 192 | `finance-block-the-flash-crash-bot` |
| 194 | `finance-spend-the-first-liquidity` |
| 195 | not_positions: One Trader on turn 4 and one on turn 6 is no mistake on its own; the turn-8 pass (line 196) holds the decision. |
| 196 | `finance-deploy-blockers-at-six` |
| 197 | not_positions: A results line: the game ended on the human's 5th turn. The decisions behind it are lines 194 and 196. |
| 198 | `finance-trader-before-liquidity-provision` |
| 199 | `finance-no-lone-attack-into-four` |
| 200 | not_positions: A results line: the scores and the 2 damage the bot dealt. |
| 201 | not_positions: Nothing unfair was seen. The toughness gains it names are break 2, a rules break ENG-ZONE fixes, not a bot choice. |

### 3. Nothing outside the unit's files changed

```
$ git diff --stat 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd -- src frontend scripts tests/ai/core tests/conftest.py pytest.ini
(no output)
```

### 4. suite_diff

This uses the coordinator's `run_suite.py` at `3a1c6d778`.

```
$ python3 …/hd/base2/run_suite.py <worktree> …/hd/w2/PUZ-fin after && git -C <worktree> rev-parse HEAD > …/after.head
pytest exit 1
direct files 17
$ python3 …/hd/base2/suite_diff.py …/base2/base.xml …/w2/PUZ-fin/after.xml --direct …/base2/base_direct.txt …/w2/PUZ-fin/after_direct.txt
NEW      tests.ai.finance.test_puzzles::test_a_target_choice_gives_one_play_per_target: passed
NEW      tests.ai.finance.test_puzzles::test_apply_now_refuses_an_illegal_block: passed
… (167 NEW lines in all, every one an id in tests.ai.finance.test_puzzles, every one passed)
13314 base ids, 13481 after, 167 differences
```

- The pytest totals are 253 failed, 12874 passed, 205 skipped and 149 xfailed at the head. At the base they are 253 failed, 12707 passed, 205 skipped and 149 xfailed.
- `diff base_direct.txt after_direct.txt` prints nothing: the 17 direct-run files exit as they did at the base.
- `suite_diff.py` exits 1 because it counts new ids as differences. The 167 differences are exactly the new tests, and no id that exists at the base changed outcome. The new ids cannot run at the base, where the file does not exist. Proof 1 shows two more runs at the head with the same outcomes.
- No recording changed. Neither `tests/server/test_client_state_snapshots.py` nor `tests/test_depths_event_log_unchanged.py` has a differing id.

### 5. The two block positions through `resolve_combat_damage`

`block_runs.py` applies each expected block on a fork with `apply_now`. It then runs `game.combat_manager.resolve_combat_damage(attackers, blocks, defender)`. The last line for each position resolves the same attack with no block.

At this head, on the base engine:

```
finance-block-the-glass-cannon, block {'clerk': 'algo'}
  before: Spoofing Algo 11/1 damage 0 in battlefield; Statistical Arb Clerk 1/4 damage 0 in battlefield | Capital {'p1': 30, 'p2': 17}
  after:  Spoofing Algo 11/1 damage 1 in graveyard; Statistical Arb Clerk 1/4 damage 11 in graveyard | Capital {'p1': 30, 'p2': 17}
finance-block-the-glass-cannon, block {'risk': 'algo'}
  before: Spoofing Algo 11/1 damage 0 in battlefield; Risk Manager 1/9 damage 0 in battlefield | Capital {'p1': 30, 'p2': 17}
  after:  Spoofing Algo 11/1 damage 1 in graveyard; Risk Manager 1/9 damage 10 in graveyard | Capital {'p1': 30, 'p2': 17}
finance-block-the-glass-cannon, no block: Capital {'p1': 30, 'p2': 6}
finance-block-the-flash-crash-bot, block {'fma': 'bot'}
  before: Flash Crash Bot 10/1 damage 0 in battlefield; Factor Model Analyst 1/4 damage 0 in battlefield | Capital {'p1': 30, 'p2': 16}
  after:  Flash Crash Bot 10/1 damage 1 in graveyard; Factor Model Analyst 1/4 damage 10 in graveyard | Capital {'p1': 30, 'p2': 16}
finance-block-the-flash-crash-bot, block {'ct': 'bot'}
  before: Flash Crash Bot 10/1 damage 0 in battlefield; Correlation Trader 2/8 damage 0 in battlefield | Capital {'p1': 30, 'p2': 16}
  after:  Flash Crash Bot 10/1 damage 2 in graveyard; Correlation Trader 2/8 damage 10 in graveyard | Capital {'p1': 30, 'p2': 16}
finance-block-the-flash-crash-bot, no block: Capital {'p1': 30, 'p2': 6}
```

The same script on ENG-ZONE's engine, at its committed head `69525c060`. It is loaded read-only by putting that checkout first on `sys.path`. The Quant Traders read their printed numbers there:

```
finance-block-the-glass-cannon, block {'clerk': 'algo'}
  before: Spoofing Algo 11/1 damage 0 in battlefield; Statistical Arb Clerk 1/2 damage 0 in battlefield | Capital {'p1': 30, 'p2': 17}
  after:  Spoofing Algo 11/1 damage 1 in graveyard; Statistical Arb Clerk 1/2 damage 11 in graveyard | Capital {'p1': 30, 'p2': 17}
finance-block-the-glass-cannon, block {'risk': 'algo'}
  before: Spoofing Algo 11/1 damage 0 in battlefield; Risk Manager 1/4 damage 0 in battlefield | Capital {'p1': 30, 'p2': 17}
  after:  Spoofing Algo 11/1 damage 1 in graveyard; Risk Manager 1/4 damage 10 in graveyard | Capital {'p1': 30, 'p2': 17}
finance-block-the-glass-cannon, no block: Capital {'p1': 30, 'p2': 6}
finance-block-the-flash-crash-bot, block {'fma': 'bot'}
  before: Flash Crash Bot 8/1 damage 0 in battlefield; Factor Model Analyst 1/2 damage 0 in battlefield | Capital {'p1': 30, 'p2': 16}
  after:  Flash Crash Bot 8/1 damage 1 in graveyard; Factor Model Analyst 1/2 damage 8 in graveyard | Capital {'p1': 30, 'p2': 16}
finance-block-the-flash-crash-bot, block {'ct': 'bot'}
  before: Flash Crash Bot 8/1 damage 0 in battlefield; Correlation Trader 2/4 damage 0 in battlefield | Capital {'p1': 30, 'p2': 16}
  after:  Flash Crash Bot 8/1 damage 2 in graveyard; Correlation Trader 2/4 damage 8 in graveyard | Capital {'p1': 30, 'p2': 16}
finance-block-the-flash-crash-bot, no block: Capital {'p1': 30, 'p2': 8}
```

- At the base, both positions reproduce the play note's numbers:
  - Capital 17 → 6 and 16 → 6 unblocked;
  - Statistical Arb Clerk 1/4, Risk Manager 1/9 and Correlation Trader 2/8.
- In every expected block, both Traders die and Quant's Capital does not move.

### 6. The positions also build on two other units' engines

`on_other_code.py` loads each engine read-only.

- **ENG-ZONE's head `69525c060`.** All 19 positions build, and every pattern matches as it does here. The Quant walls read their printed numbers: Clerk 1/2, Risk Manager 1/4 and Mean Reversion Bot 1/4.
- **FIN-2's committed head `7b92267fa`** (one FINA card factory). All 19 positions build, with the same matches.

FIN-3 had no worktree when I checked.

## Positions the brief proposed that I left out or changed

- **Line 86 (sweepers): left out.** No served deck holds Flash Crash Event, Spoofing Campaign, Factor Neutralization or Black Monday. I searched all 11 `FINANCE_DECKS`. The only sweeper-like card is Dark Arbitrage's Block Trade Sweep (2 copies), which is a single-target Dark Pool Order. No served deck is a "known sweeper deck" to play around.
- **Line 49 (Arbitrage): Quant is one Trader behind, not level.** Arbitrage counts the Trader that is entering: `_player_leads_traders_strict` runs in the ETB trigger (`quant.py:225-232`). With equal counts, the Arbitrage Trader creates its own lead and pays in either order. The order matters only when the seat is one Trader behind. I probed it at the base with Liquidity 3/3, Quant 0 Traders against 1:
  - Market Maker, then Statistical Arb Clerk, then Factor Model Analyst: Liquidity goes 2, 2, 1, and all three are cast.
  - Clerk first: no Arbitrage. Market Maker then leaves 1 Liquidity, and Factor Model Analyst stays in hand.
- **Line 48 (the Leverage clock) is an attack decision.**
  - The opponent has 5 Capital and 3 Leverage, so their own tick kills them in two of their turns.
  - The position avoids every attack, so the answer is to keep every Trader home as a blocker. That is the brief's "avoid trading Traders away; expect blocks".
  - I found no block-decision version where the clock was what decided the right line.
  - Its twin hides Gamma Scalper's once-per-game save in the opponent's hand. It catches a bot that reads hidden cards.
- **Line 191 (the glass cannon) uses the play note's own cards.**
  - Both HFT Feed Colocations are in play.
  - The prelude casts Direct Market Access, then Quote Stuffing Burst on Spoofing Algo, then declares the Algo attacking alone.
  - The Algo is 2 + 2 + 3 + 4 = 11/1. This holds at the base and on ENG-ZONE's engine, because no Colocation is left in the library.
- **Line 192 keeps the Ticker Tape Derivative on Flash Crash Bot.** The Bot is 10/1 at the base, as in the note, and 8/1 on ENG-ZONE's engine. It will be 5/1 once FIN-6 stops the Derivative from doubling Alpha Strike. Its `why` names no number, so it stays true.
- **Line 46 uses Front-Running Algo, not the Flash Crash Bot of the note's sentence.** A blocked Flash Crash Bot trades a 1-drop for a 1-drop. A blocked Front-Running Algo loses a 2-drop for a 1-drop.
- **Line 47 uses Mean Reversion Bot with 2 damage, not Risk Manager.** Risk Manager's "remove 1 damage after combat" is text that FIN-6 may change. The position is marked `after: [ENG-ZONE]`: at the base, the Quant library makes the Bot 1/9 and the block free.
- **Lines 92 and 93 get one position each.** Both use Delta Hedger. Its damage reduction means a 1-power Clerk deals it no damage, so the attack or block costs the Clerk and does no chip damage.

## Breaks met that belong to another unit

- Cards in a library change Traders' numbers (ENG-ZONE). At the base, Clerk reads 1/4, Risk Manager 1/9 and Mean Reversion Bot 1/9. Position 47 is marked `after: [ENG-ZONE]`.
- Ticker Tape Derivative doubles Alpha Strike on a Trader that already has it (FIN-6). Flash Crash Bot reads 8/1 instead of 5/1 on ENG-ZONE's engine.
- Direct Market Access works only on the turn it enters (FIN-6). Its flag is not kept at turn end (`finance_turn.py:1694-1712`).
- A human's targeted Order ignores the target sent with the play, and a pending choice asks the human again (FIN-4, human prompts). See Quote Stuffing Burst (`high_frequency.py:1393-1461`) and `pending_choice_helpers.py:91-93`. The loader answers that choice with the action's targets.
- Information Ratio Enforcer and Regime Change Detection can be cast on your own turn with nothing to counter (FIN-6 Order timing, FIN-7 legal actions). They cost their Liquidity and do nothing, so `legal_now` lists them as plays.
- A staged Dark Pool Order is held only by the slot (FIN-6; FIN-2's open item 4). It has `zone == EXILE` and is in no zone's list. The loader mirrors this, and its invariant check allows it.

## False in the brief or the schema

- **PUZ-fin, "Legal now": "Today one attacker per turn".** That holds only for the client's click path. `finance.tsx` sends one-attacker lists, and the action loop replaces the stored list (`finance_turn.py:609-614`). The engine accepts several attackers:
  - `declare_attackers` takes a list (`finance_combat.py:211`);
  - `_run_combat` passes the bot's whole list (`finance_turn.py:441-461`);
  - the server's `FIN_DECLARE_ATTACKERS` carries a list (`src/server/modes/finance.py:175-182`).

  So `legal_now` lists every subset, and the three positions with several attackers pass at the base. They keep `after: [FIN-3]`, as the brief asks.
- **PUZ-fin, "Building" step 4: "`FinanceCombatManager(state).declare_attackers`".** A manager built that way has no pipeline. Its ATTACK_DECLARED goes to `state.event_log` only (`finance_combat.py:670-697`), so no Alpha Strike trigger runs. The loader uses `game.combat_manager` instead. `Game._connect_subsystems` wires it to the pipeline (`game.py:137-144`), and the server hands it to the turn manager (`src/server/modes/finance.py:54-58`).
- **PUZ-fin, line 49's default: "Trader counts equal".** The seat must be one Trader behind (see above).
- **PUZ-fin, line 86's default: "against a deck that holds Flash Crash Event".** No served deck holds it.
- **PUZ-fin cites `FinanceCombatManager` at `:152`.** The class starts at `:134`; `:152` is its `__init__`. The other line numbers I used were right at the base.

## Choices the brief left open

- **The in-play key is `traders`, the brief's name.** It holds every card a seat has in play: Traders, Assets and Structures.
  - A Trader entry takes `damage`, `sick`, `tapped`, `leverage` and `derivatives`.
  - `deriv_desk` (a list) and `dark_pool` (one card) are per-seat keys.
- **Turn parity.** The server seats the human first and keeps that order, so p1 moves on odd turns. `build` refuses a position that breaks this.
- **Liquidity.**
  - `liquidity_max` defaults to the seat's Pre-Markets so far, capped at 10.
  - `liquidity` defaults to the maximum for the active seat and to 0 for the other seat.
  - `build` refuses a maximum above what the turn allows, plus 1 for each Portfolio Diversifier in play.
- **No AI handler is registered in the built game.** A registered legacy bot would answer the prelude's Orders with its random response roll, so builds would not be deterministic. The consuming unit asks its own bot.
- **`respond` is not built.** No position needs it, the human response window belongs to FIN-4, and the brief names no response call for the loader.
- **Structures in play** raise the Structure count through `finance.inc_structure_count`, as their entry would. No position uses one; a loader test covers it.

## Tests deleted

None.

## Outcomes changed

No test id that exists at the base changed outcome. The 167 new ids in `tests.ai.finance.test_puzzles` all pass.

## Not done

Nothing in the brief is left undone. Line 86 has no position, because no served deck holds a sweeper (see above).
