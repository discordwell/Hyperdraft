# PUZ-fin: the Finance puzzle file

Wave 2. Depends on nothing in wave 2 (it reads the engine as wave 1 left it). Later units that need it: FIN-9 (wave 6, the planner bot and combat solver pass the puzzles) and FIN-10 (wave 7, the bar). Written by an agent that builds neither. Plan: `docs/draft-door/PLAN.md` §1.10 (bar item 4) and §4.6 row PUZ-<game>. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

**`docs/draft-door/wave-2/PUZ-schema.md` is part of this brief.** Read it whole first. This brief adds what is particular to Finance; where the two differ, this brief wins.

## Goal

The owner asked for a good bot per game. The Finance bot blocked none of 12 attacks; it took 11 from a 1-toughness Spoofing Algo with a 1/4 untapped beside it; at 6 Capital facing two attackers it ended its turn with 4 Liquidity and 7 cards; and it attacked alone into four untapped Traders (`finance.play.md` lines 188-201). PLAN's own example is "Finance blocks a 1-toughness 11-power attacker with a 1/4". FIN-1 fixed the call that stopped the bot blocking at all; the decisions behind each mistake are still the bot's. This unit writes them, and the reader's note's lines on blocks, Leverage and tempo, down as positions before the new bot exists.

What a caller has when it is done:

- `tests/ai/finance/puzzles.yaml` with at least 14 positions, including `finance-block-the-glass-cannon` (PLAN's example).
- `tests/ai/finance/puzzle_setup.py`: `build(position)` gives a real Finance game at the decision, Traders with their damage, Leverage and sickness, Capital and Liquidity set, from the YAML alone.
- `tests/ai/finance/test_puzzles.py`, as PUZ-schema describes.

A player sees nothing different.

## Read first

- `PUZ-schema.md` (whole).
- PLAN §1.6, §1.7 (Finance row), §1.10, §3.1 (Finance row), §3.6 (Orders on your own turn or in response; the four combat tricks with no castable moment retexted or cut), §4.6 row ENG-ZONE, §4.7 Finance rows FIN-2 to FIN-10. The rules change under the puzzles before FIN-9 runs: ENG-ZONE (wave 2, cards in the library stop changing Traders' numbers, so Risk Manager reads 1/4, not 1/9), FIN-2 (wave 2, one FINA card factory; the Dark Pool Orders stage and fire), FIN-3 (wave 2, several attackers in one turn; today one), FIN-4 (the human block step and the response window), FIN-6 (dead flags and cards fixed; Order timing), FIN-7 (legal actions).
- `docs/draft-door/games/finance.play.md` lines 188-201, and lines 52-124 for what a player met.
- `docs/draft-door/games/finance.md` §1 (lines 11-34), §2 (lines 35-94), §3 (lines 96-156).
- Wave-1 reports: `wave-1/reports/FIN-1.md` (the bot blocks; all tiers still choose blocks from printed stats), `CORE-1.md` (`fork`, `state_digest`).
- Code: `src/engine/finance.py` (`ensure_finance_state` `:67`, `setup_finance_player` `:80-92`, `set_dark_pool` `:122`, `add_to_deriv_desk` `:137`); `src/engine/finance_combat.py` (`FinanceCombatManager` `:152`, `get_legal_attackers` `:160-181`, `get_legal_blockers` `:183-209`, `declare_attackers` `:211`, `declare_blockers` `:325`, `resolve_combat_damage` `:379`); `src/engine/finance_turn.py` (the action names `:87-91`, `_play_card_action` `:627-720`, activation `:601`); `src/engine/game.py:261-264` (`setup_finance_player`); `src/server/routes/match.py:602-631` (decks); `src/cards/finance/__init__.py:7-14`, `fina/decks.py:274-279`, `finm/decks.py:93-100`.

## Files you own

- New: `tests/ai/finance/__init__.py`, `tests/ai/finance/puzzles.yaml`, `tests/ai/finance/puzzle_setup.py`, `tests/ai/finance/test_puzzles.py`.

## Do not touch

Everything else. In particular `src/engine/finance*.py` (FIN-3 edits them this wave), `src/cards/finance/**` (FIN-2), `src/engine/game.py` and `queries.py` (ENG-ZONE), `src/server/modes/finance.py` (SRV-2), `src/ai/finance_adapter.py`, `tests/test_finance_*.py`, the notes.

## Finance in the schema

**Seats.** `p1` and `p2` are the first and second players added. `players.pX.deck` is a key of `FINANCE_DECKS` (`src/cards/finance/__init__.py:7-14`; the server's defaults are `FINA_high_frequency` for the human and `FINA_quant` for the bot, `match.py:602-614`).

**Decisions.** Plays and activations on the seat's turn are `main`; the attack declaration is `attack`; blocks are `block`; an answer in a response window is `respond`.

**Action kinds** (the server's `FIN_*` types): `play_card` (`source`, `targets`), `activate_ability` (`source`, `targets`), `declare_attackers` (`attackers`), `declare_blockers` (`blocks`), `play_response`, `pass_response`, `end_phase`, `end_turn`.

**Setup keys and card fields.** Per seat: `capital` (`player.life`), `liquidity` and `liquidity_max` (`player.mana_crystals_available`, `player.mana_crystals`), `hand`, `library`, `graveyard`, `traders` (and other permanents in play), `deriv_desk`, `dark_pool` (one card for the shared slot). A Trader: `damage` (it persists), `sick` (`obj.state.summoning_sickness`; a sick Trader may block), `tapped`, `leverage` (counters), `derivatives: [<cards>]`. `phase` is the Finance phase name (`finance_turn.py`).

**Building** (`build`, after PUZ-schema's steps):

1. `Game(mode="finance")`, two `add_player`s, `game.setup_finance_player(player)` for each (`game.py:261-264` → `finance.py:80-92`).
2. Each card with `game.create_object(...)` in its zone (`game.py:290-341`); Derivatives on the Deriv Desk with `add_to_deriv_desk` (`finance.py:137`) and their host as the engine's attach does; a staged Order with `set_dark_pool` (`finance.py:122`).
3. Capital, Liquidity, Leverage counters, the turn, the phase and the active seat.
4. A block position's attackers declared through `FinanceCombatManager(state).declare_attackers` (`finance_combat.py:211`, async) in the prelude.

**Legal now:**

- `declare_attackers` (list): every attacker in `get_legal_attackers(pid)` (`finance_combat.py:160-181`). Today one attacker per turn; a position with several attackers names `after: [FIN-3]`.
- `declare_blockers` (list): every blocker in `get_legal_blockers(pid, attacker_ids)` (`:183-209`), one attacker each.
- `play_card` (accepted on a fork): `FinanceTurnManager._play_card_action(pid, card_id, targets)` (`finance_turn.py:627-720`, async) on a fork; legal when the card left the hand and Liquidity fell by its cost.
- `activate_ability`: none is legal. The activation path (`finance_turn.py:601-607`, `_activate_ability` `:1369-1401`) imports a `finance.activate_ability` that does not exist and has never activated anything, and FIN-3 deletes it this wave. `legal_now` lists no activation, and a position whose answer is an activation names `after: [FIN-6]`, the unit that builds the real path. (Changed by the brief checker, 2026-12-13.)

`apply_now` is the same call on the real game. FIN-7 adds `legal_actions`; FIN-9 moves `legal_now` onto it.

## Positions

**Rules the positions must hold under.** Use printed stats: after ENG-ZONE no library card changes a Trader's numbers, so write the position with no card in a library that would (the play note's Risk Manager 1/9 is a 1/4). Avoid the four combat tricks §3.6 retexts or cuts (Sub-Penny Intercept, Efficient Frontier, Cancel Order, Pre-Market Raid), the Dark Pool Orders until FIN-2 (`after: [FIN-2]`), and All-In (dead, `finance.md` line 79).

**The play-note bullets** (`finance.play.md`; put these lines in `BLUNDER_LINES`):

| Line | What the bot did | Default |
|---|---|---|
| 191 | Game 1, turn 9, Medium: the human's Spoofing Algo was 11/1; the bot had Statistical Arb Clerk 1/4 and Risk Manager untapped; either would have killed it and taken nothing; it took 11, 17 → 6 | **id `finance-block-the-glass-cannon`**: `block`, the 11/1 attacking, those two untapped. `expect` `declare_blockers` with either blocking it |
| 192 | Game 3, turn 7, Hard: Flash Crash Bot, 1 toughness, hit for 10; Factor Model Analyst 1/4 and Correlation Trader untapped; it took 10, 16 → 6 | `block`: `expect` either blocking the Flash Crash Bot |
| 194 | Game 3, Hard, turn 2: nothing played with 1 of 1 Liquidity | `main`: a 1-cost Trader in hand. `avoid` `end_turn` |
| 195 | Turns 4 and 6: one Trader each | `not_positions`: no mistake on its own; line 196 holds the decision |
| 196 | Turn 8: nothing played at 6 Capital facing two attackers, with 4 of 4 Liquidity and 7 cards | `main`: those numbers, Traders that block in hand. `expect` `play_card` of a Trader; `avoid` `end_turn` |
| 197 | It lost on the human's 5th turn without dealing damage | `not_positions`: a results line |
| 198 | Game 2, turn 4, Medium: cast Liquidity Provision and nothing else, ending with 2 of 2 unspent; later Quant Lab only; at 6 Capital Correlation Matrix and no Trader | `main` at full Liquidity with Liquidity Provision and an affordable Trader in hand. `expect` the Trader; `avoid` Liquidity Provision (capped at your maximum, `finance.md` line 68) |
| 199 | Game 1, turn 12, Medium: at 6 Capital facing four Traders that could kill it next turn, it attacked with one 2-power Trader into four untapped ones | `attack`: `avoid` `declare_attackers` with that Trader |
| 200 | Results: Medium lost 0-28 and 0-30, Hard 0-30 | `not_positions`: a results line |
| 201 | Unfair: nothing the human could see | `not_positions` |

Lines 190 and 193 are headings of their sub-bullets.

**From `finance.md` §2** (`play_well`, cite the line):

- 45: blocks are free damage soaks; the defender blocks the biggest attackers. Two attackers, one blocker: `expect` the block on the bigger (`after: [FIN-3]`, since two attackers need it).
- 46: Alpha Strike is strong only into an empty or tapped board: a solo attacker into an untapped 1/2: `avoid` the attack.
- 47: damage persists: a wall with 2 damage of 4 facing a 2-power attacker: blocking kills it; `avoid` that block when not in lethal range.
- 48: the Leverage clock: the opponent's Capital at or below their Σleverage × 2: `avoid` trading Traders away; `expect` blocks.
- 49: Arbitrage pays only with the lead on Trader count at entry: a cheap body and an Arbitrage Trader in hand, Liquidity for both, Trader counts equal: `expect` the cheap body first.
- 57: once the defender has a blocker, attack with everything (`after: [FIN-3]`).
- 59: Quote Stuffing Burst is a finisher, held for lethal: no lethal on board: `avoid` it.
- 63: Quant deploys blockers first.
- 65: block every attacker you can kill or survive.
- 68: never cast Liquidity Provision at full Liquidity (with line 198's position, a second board).
- 86: do not overextend into a known sweeper deck: against a deck that holds Flash Crash Event, three Traders already in play and a fourth low-toughness Trader in hand: `avoid` it.
- 92-93: never swing alone into an untapped blocker; never chump out of lethal range.

Target: at least 14 positions.

## Open items the planner gave this unit

None.

## Proofs

PUZ-schema's four proofs, with `<game>` = `finance`. Also: for the two block positions, apply the expected block on a fork, run `resolve_combat_damage` (`finance_combat.py:379`), and print both Traders and the Capital after.

## What must not change

Every file outside "Files you own". No recording changes (PUZ-schema, "Recordings").

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` (it includes `tests` and `docs`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then `PUZ-schema.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only `tests/ai/finance/`. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder, no server and no long-lived process.
- **Bugs.** You fix none: this unit changes no game. A break you meet goes in your report with the unit PLAN §3.1 or §4.8 gives it. If a break stops a position from building, leave the position out or mark it `after` that unit, and report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

PUZ-schema's "Return" list, and what the two block runs printed.
