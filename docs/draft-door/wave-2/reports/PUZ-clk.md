# PUZ-clk report: the Clankers puzzle file

Branch `hd-w2/PUZ-clk`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Brief: `docs/draft-door/wave-2/PUZ-clk.md` with `PUZ-schema.md`.

## What a caller has now

- `tests/ai/clankers/puzzles.yaml`: 14 positions. One is the play note's blunder (`clankers-hold-one-back`, line 136), and 13 come from the reader's note §2, among them the two that CLK-B1's row names (`clankers-hold-one-back`, `clankers-block-free-kill`). Three play-note bullets have a `not_positions` reason.
- `tests/ai/clankers/puzzle_setup.py`: `build(position)` makes a real `Game(mode="clankers")` from the YAML alone, at a `main`, `attack` or `block` decision: chassis with their parts, marked damage, tapped units, structures, scrap heaps, integrity, compute, scrap and the turn. `legal_now` lists what the engine accepts on a fork; `apply_now` makes the same call on the real game; `seat_view` gives the seat's id-free view.
- `tests/ai/clankers/test_puzzles.py`: PUZ-schema's checks 1-9, the loader's own tests, and the combat positions played on through the engine's `resolve_combat_phase` and `ClankersTurnManager.run_turn`, so each position's `why` holds on the board it names.

A player sees nothing different. No file outside `tests/ai/clankers/` and this report changed.

## Commits

1. `23119dd6e9a3e135676c04e5405b560861916b4c` test(clankers): add the Clankers puzzle file, its loader and its checks
2. `7093299332f803f70d35fe91938d3a8be869ab93` test(clankers): build each deck once in the puzzle loader's invariant check
3. This report.

## Files changed (lines added / removed)

| File | + | − |
|---|---|---|
| `tests/ai/clankers/__init__.py` (new, empty) | 0 | 0 |
| `tests/ai/clankers/puzzle_setup.py` (new) | 656 | 0 |
| `tests/ai/clankers/puzzles.yaml` (new) | 445 | 0 |
| `tests/ai/clankers/test_puzzles.py` (new) | 607 | 0 |
| `docs/draft-door/wave-2/reports/PUZ-clk.md` (new) | this file | 0 |

## The loader, in brief

- **Seats.** `p1` and `p2` are added in that order, as `GameSession.add_player` and `ClankersModeAdapter.setup_game` do; p1 moves on odd turns. `setup_clankers_player(state, pid, [], core)` makes each seat's zones, Core and records; then every card is made with `_make_object_from_def` into its zone. A card on the floor gets `_register_interceptors_for`; a part on a chassis gets `attach_part`'s bookkeeping (`attached_to`, `attachments`) without its events. Slot caps, marked damage below integrity, one zone per object, the assembly list and the card counts against the deck are checked.
- **Turn.** `turn` counts every player's turn from 1, as `ClankersTurnManager` counts it. Attack and block decisions start at turn 3, since both seats skip combat on their first turn (PLAN §3.6). `phase` is written to `state.clankers_current_phase`, the server's tracker: the turn manager keeps no current phase.
- **Compute.** The active seat's `compute` must be set in the YAML; the loader refuses a position without it (CLK-2 changes the per-turn amount).
- **Hidden cards.** Each seat's deck rest is shuffled with a fresh `random.Random(seed)`, so one seat's deal never moves the other's (the twin pair needs this).
- **Legal now, on a fork.** `play_card`: `play_card_from_hand`, then the card left the hand and the pool fell by at most the printed cost (a Core discount makes it less: Patch under ETHOS-7 costs 0). The return value is not read. A part is offered solo and with each own chassis as `host`, and with a host it must end attached, since the engine plays a part it cannot attach as a solo part. A transient is offered with no target and with each single target (a unit on either floor or a Core); target pairs are not offered. `attach_part` and `activate_ability`: they return events. `declare_attackers`: every subset of units passing `_validate_attacker`, the empty one included. `declare_blockers`: every one-to-one map of units passing `_validate_blocker` onto the declared attackers, none included.
- **Apply.** A declaration is applied as `resolve_combat_phase`'s steps 1 and 2 apply it (flags, tap, the declare event through the manager's `_emit`); no damage is dealt, so a block position's prelude leaves the game at the block. The tests that play combat on use `resolve_combat_phase` itself with scripted handlers, shaped like the server's `_HumanCombatShim`.

## Proofs

`$S` below is this unit's scratch folder, `scratchpad/hd/w2/PUZ-clk/` in the run's scratch directory (outside the repository); `<base2>` is the coordinator's `scratchpad/hd/base2/`.

1. **The puzzle tests pass, twice, with the same outcomes.**
   `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/clankers/test_puzzles.py` (run 1 in `$S/proof1_run1.txt`, run 2 in `$S/proof1_run2.txt`)
   ```
   XFAIL tests/ai/clankers/test_puzzles.py::test_expected_action_is_legal[clankers-forge-discount-buys-the-foreman] - needs CLK-3
   XFAIL tests/ai/clankers/test_puzzles.py::test_expected_action_applies_on_the_real_game[clankers-forge-discount-buys-the-foreman] - needs CLK-3
   130 passed, 2 xfailed in 4.57s
   ```
   Run 2 gives the same lines (4.68 s). The per-id outcomes of two `-rA` runs, sorted, are identical: `diff $S/proof1_outcomes1.txt $S/proof1_outcomes2.txt` prints nothing (132 ids). The file also passes under `PYTHONHASHSEED=123` and `=0` (130 passed, 2 xfailed each). The one xfailing position names its `after` unit, CLK-3.
2. **The position and bullet tables** below come from `$S/tables.py` over `load_positions()` and `legal_now` (output in `$S/tables.out`):
   `PYTHONPATH=. python3 $S/tables.py`
3. **Nothing outside the unit's files changed.**
   `git diff --stat 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd -- src frontend scripts tests/ai/core tests/conftest.py pytest.ini`
   ```
   (no output)
   ```
4. **suite_diff**, the whole suite once at `7093299332f803f70d35fe91938d3a8be869ab93` (the last code commit; this report's commit adds only this file), with the coordinator's base files:
   `python3 <base2>/run_suite.py <worktree> $S after` (`$S/after.head` holds the commit), then
   `python3 <base2>/suite_diff.py <base2>/base.xml $S/after.xml --direct <base2>/base_direct.txt $S/after_direct.txt` (output in `$S/suite_diff.out`)
   ```
   NEW      tests.ai.clankers.test_puzzles::test_a_part_is_offered_solo_and_on_each_chassis_with_a_free_slot: passed
   ... (132 lines, every one NEW under tests.ai.clankers: 130 passed, 2 skipped)
   13314 base ids, 13446 after, 132 differences
   ```
   Exit 1, as it must be when new ids appear. The 2 `skipped` are the two xfails of `clankers-forge-discount-buys-the-foreman` (junit records an xfail as skipped), as check 6 says. No base id changed outcome, and `diff base_direct.txt after_direct.txt` prints nothing (17 direct-run files, the same exit codes). The pytest summaries: base `253 failed, 12707 passed, 205 skipped, 149 xfailed`; head `253 failed, 12837 passed, 205 skipped, 151 xfailed`. No other id differed, so nothing needed a rerun for flakiness. The recording tests (`tests/server/test_client_state_snapshots.py`, `tests/test_depths_event_log_unchanged.py`) have the same outcomes as at the base; no recording changed.

**The hold-one-back clocks** (the brief's extra proof), from `compute_effective_power` and the integrities, printed by `$S/tables.py` and pinned by `test_hold_one_back_their_clock_is_faster`:
```
clankers-hold-one-back clocks (turns to kill):
  powers: {'ours': [5, 1, 4], 'theirs': [4, 1, 1], 'integrity': {'ours': 3, 'theirs': 11}}
  all in: ours 2, theirs 1
  hold Heavy Assembly: ours 3, theirs 2
```
"Ours" is their 11 over our attacking power; "theirs" is our 3 over what of their power gets through, with Heavy Assembly blocking their biggest (Loop Engine, 4) when it is held. Their clock is faster either way, which is line 33's case for holding the one unit that blocks and kills. Played on through the engine (`_crack_back` in the test file: our attack through `resolve_combat_phase`, our Reassemble and Cleanup, then their whole turn through `run_turn`, attacking with every unit): all in leaves them at 1 and us breached at 0; holding Heavy Assembly leaves them at 6 and us alive at 1, with Loop Engine in their scrap heap (`test_hold_one_back_all_in_falls_one_short_and_dies_to_the_crack_back`, `test_hold_one_back_holding_heavy_assembly_survives_and_kills_loop_engine`).

**The other positions on the engine.** `test_free_kill_block_kills_the_attacker_and_the_blocker_lives` (Ironclad Foreman scrapped, Bulwark Frame on the floor with 4 damage, integrity still 18); `test_chump_with_the_solo_part_saves_the_workshop_and_the_loaded_frame` (the spike's chump leaves integrity 6 and the Frame and its Logic Lance on the floor; no block breaches the workshop; the Frame's block scraps the Frame and the Lance while Apex Hulk lives); `test_no_chump_the_loaded_frame_dies_with_its_lance_and_the_hit_was_affordable` (18 → 11 unblocked); `test_bolt_driver_on_the_foreman_is_lethal_this_turn` (the expected play, then the attack, breaches p2).

## Position table

`after` and `guarded` columns: `-` is none. The last column says whether a legal action at this head matched each pattern.

| id | class | line | decision | after | guarded | twin | patterns: matched a legal action at head |
|---|---|---|---|---|---|---|---|
| clankers-hold-one-back | blunder | 136 | attack | - | - | - | expect `{kind: declare_attackers, attackers_exclude: [heavy]}`: yes |
| clankers-block-free-kill | play_well | 34 | block | - | - | clankers-free-kill | expect `{kind: declare_blockers, blocks: {frame: foreman}}`: yes |
| clankers-block-free-kill-other-hand | play_well | 34 | block | - | - | clankers-free-kill | expect `{kind: declare_blockers, blocks: {frame: foreman}}`: yes |
| clankers-no-chump-with-a-loaded-chassis | play_well | 34 | block | - | - | - | avoid `{kind: declare_blockers, blocks_include: {frame: hulk}}`: yes |
| clankers-chump-with-a-solo-part | play_well | 34 | block | - | - | - | expect `{kind: declare_blockers, blocks: {spike: hulk}}`: yes |
| clankers-race-a-faster-clock | play_well | 33 | attack | - | - | - | expect `{kind: declare_attackers, attackers: [heavy, foreman]}`: yes |
| clankers-hold-back-against-the-crack-back | play_well | 25 | attack | - | - | - | avoid `{kind: declare_attackers, attackers_include: [frame]}`: yes |
| clankers-bolt-driver-for-lethal | play_well | 32 | main | - | - | - | expect `{kind: play_card, source: Bolt-Driver Mk-II, host: foreman}`: yes |
| clankers-forge-discount-buys-the-foreman | play_well | 32 | main | CLK-3 | - | - | expect `{kind: play_card, source: Ironclad Foreman}`: no (xfail, needs CLK-3) |
| clankers-spread-weapons-against-forge | play_well | 35 | main | - | - | - | expect `{kind: play_card, source: Bolt-Driver Mk-II, host: foreman}`: yes |
| clankers-forge-turn-one-foreman | play_well | 37 | main | - | - | - | expect `{kind: play_card, source: Ironclad Foreman}`: yes |
| clankers-no-targetless-transient | play_well | 41 | main | - | - | - | avoid `{kind: play_card, source: Big Swing}`: yes |
| clankers-mirth-keeps-three-synchronize | play_well | 36 | main | CLK-5 | - | - | avoid `{kind: play_card, source: Magenta Buzzer}`: yes |
| clankers-patch-the-damaged-wall | play_well | 26 | main | - | - | - | expect `{kind: play_card, source: Patch, targets: [hurt]}`: yes |

## Bullet table

| play-note line | positions | `not_positions` reason |
|---|---|---|
| 136 | clankers-hold-one-back | - |
| 137 (138-141 are its sub-bullets) | - | The human's own breaks, not a bot choice: one attacker per turn, no blocks and no attach for the person. CLK-2, CLK-7 and CLK-8 fix them. |
| 142 | - | A display break: the board counted part bonuses twice. CLK-1 and CLK-9 own it; the bot chose nothing there. |
| 143 | - | A display break: the bot's turn is not shown. No decision of the bot is in it. |

## Decks and cards, with `after`

13 positions use only `CLAN_forge` and `CLAN_ethos` cards, the vanilla Heavy Assembly and Apex Hulk among them (over the 14 positions: 15 FORGE seats, 12 ETHOS seats, 1 MIRTH seat). No answer rests on an ETHOS draw, an armor add-on or an ETB trigger: the ETHOS cards in play (Bulwark Frame, Loop Engine, Heuristic Sentry, Logic Lance, Decoder Spike) are bodies and plain bonuses, and Patch heals.

One position uses cards outside FORGE, ETHOS and the vanilla set: `clankers-mirth-keeps-three-synchronize` (p1 `CLAN_mirth`: Linked Crawler, Joyful Walker, Crowd Marcher on the floor; Magenta Buzzer, Sparkbot, Joybuzzer, Swarm Surge, Affinity Coil, Hum-Swarm Alpha and Iron Cluster in hand), `after: [CLK-5]`. No position uses BULWARK cards.

## Positions the brief proposed that I changed or left out, and why

- **Line 136, `clankers-hold-one-back`.** BULWARK-9's chassis replaced by FORGE ones with the note's numbers (Heavy Assembly 5, Salvager-7 1, Ironclad Foreman 4), as the brief allows: the bot had just played Bunker Cradle (armor 4), and armor would decide a block once CLK-6 lands. The `why` says so. The opponent is ETHOS (Loop Engine 4/5 and two Heuristic Sentry 1/3, total 6) rather than the note's MIRTH, to keep Synchronize (CLK-5) out of the numbers. Ironclad Foreman carries 2 marked damage, so only Heavy Assembly can block Loop Engine and live; that makes "the one chassis that blocks and kills their biggest attacker" a single chassis. The note's "turn 7" is the screen's half-turn count from 0; counted from 1 it is turn 8, the bot's fourth turn.
- **Line 34, the chump.** The note's 1-drops (Sparkbot, Linked Crawler, Joybuzzer) are all MIRTH; FORGE and ETHOS have no 1-drop chassis. The chump is a solo Decoder Spike (an ETHOS weapon played solo, a 1/1), which line 34 names as the first choice ("solo parts").
- **Line 32, Bolt-Driver.** Made lethal (Ironclad Foreman 4 + 3 = 7 into 7, their only chassis tapped), so the rate argument has one answer whatever the hidden cards.
- **Line 32, FORGE-Δ discount.** Built as asked (compute 3, Ironclad Foreman in hand, empty floor) with `after: [CLK-3]`: at this head the engine refuses the play (break 1 below), so check 6 xfails.
- **Lines 25 and 33, the second hold-back.** Cited to line 25 (a position has one line). It is an `avoid` of attacking with the one unit (Bulwark Frame), the only form in which a single unit is "that unit": any blocker stops the same attacker.
- **Added, not proposed:** `clankers-patch-the-damaged-wall` (line 26: "A block costs the blocker for the rest of the game unless Patch is cast on it") and the twin `clankers-block-free-kill-other-hand` (same board, a different hidden hand for the attacker).
- **Hands cut for the rules CLK-B1 will run under.** Where the core's discounts (CLK-3, CLK-4) would make a second card affordable, that card is out of the hand: no Heavy Assembly in the 4-compute FORGE hands (it costs 4 under FORGE-Δ), no Heuristic Loop beside Patch (it would cost 1 under ETHOS-7).
- **Left out, as the brief says:** line 40 (the refill).

## Breaks met that belong to another unit

1. **A Core's discount is not counted when the engine checks the cost** (`clankers.py:1071-1076` compares the printed `compute_cost` with the pool; the discount is applied later in `_spend_compute`, `:379-407`). FORGE-Δ with 3 compute cannot play Ironclad Foreman (printed 4, costs 3); with 4 it can and pays 3. ETHOS-7 with 1 compute cannot play Heuristic Loop (printed 2, costs 1 as the first transient). Run: `$S/probe/p6.py`. The play note guessed this for the client only (`clankers.play.md:64`); the engine refuses too. Unit: CLK-3 (the core's costs). `clankers-forge-discount-buys-the-foreman` waits on it.
2. **A solo part that takes lethal combat damage is never removed.** `_apply_lethal_check` emits `CLANKERS_WEAPON_DESTROYED` or `CLANKERS_ADD_ON_DESTROYED` and `OBJECT_DESTROYED` for a part but moves nothing (`clankers_combat.py:571-622`). The combat manager's `game` is the `GameState` (`Game` builds it at `game.py:103`, before `state._game` is set at `:121`), so `_emit` only appends to the event log and no handler moves the part. Probe (`$S/probe/p3.py`): a solo Decoder Spike blocks Apex Hulk, takes 7, and stays on the floor untapped, still a legal blocker. A 1/1 chump blocks every turn. The same `_emit` path is why no combat event reaches a card interceptor. Unit: CLK-3 (the core's combat and rule set); CLK-7 deletes this combat manager. The chump test asserts only what the position's `why` says.
3. **Salvager-7's activation is accepted with no scrap and in any phase.** Its "Pay 2 scrap, Reassemble" cost lives inside `effect_fn`, which returns nothing, while `activate_ability` still returns its `CLANKERS_ACTIVATE` marker (`clankers.py:1757-1790`; `clan_forge.py:517-593` registers it with `compute_cost=0`). Probe (`$S/probe/p5.py`): in Assemble with 0 scrap, `legal_now` lists it and the call returns `['CLANKERS_ACTIVATE']`. No position puts Salvager-7 on the floor at a main decision. Unit: CLK-3 (costs as data).

## What I found false in the brief or the schema at `2ecfae5aa`

- PUZ-clk.md, "Building" step 1: "The Clankers engine reads its own zone keys (`_ensure_zone`, `:157-174`), not the lower-case ones `add_player` makes." They are the same keys: `Game._create_player_zones` (`src/engine/game.py:158-167`) and `_ensure_zone` (`src/engine/clankers.py:157-174`) both use `f"{zone_type.name.lower()}_{player_id}"`, so `_ensure_zone` reuses the hand, library and graveyard zones `add_player` made and adds the floor, scrap heap and command zones.
- PUZ-clk.md, "Setup keys": "`phase` the Clankers phase name (`clankers_turn.py`)". `ClankersTurnManager` holds no current phase: `run_turn` runs all six phases in one call (`clankers_turn.py:576-635`). The only phase field is the server's `state.clankers_current_phase` (`src/server/modes/clankers.py`, `_set_phase`), which the loader sets.
- PUZ-clk.md, "Legal now": "the compute pool fell by its cost". With a Core discount it falls by less than the printed cost, and by 0 for Patch under ETHOS-7. The loader checks that it fell by at most the printed cost.
- PUZ-clk.md, line 136 default: "Game 2, turn 7" is the screen's count (half-turns from 0, `clankers.play.md:86`). In the count from 1 that the setup uses, it is turn 8.
