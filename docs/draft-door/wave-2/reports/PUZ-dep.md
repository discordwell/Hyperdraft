# PUZ-dep report: the Depths puzzle file

Branch `hd-w2/PUZ-dep`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`.

## What a caller has now

- `tests/ai/depths/puzzles.yaml`: 15 positions (2 `blunder`, 13 `play_well`, one twin pair), each citing its note line. No position needs an `after` unit or a `guarded` test.
- `tests/ai/depths/puzzle_setup.py`: `build(position)` makes a real Depths game from the YAML alone; `legal_now`, `matches`, `apply_now`, `seat_view` and `load_positions` as PUZ-schema names them.
  - `build`: `Game(mode="depths")`, two players, `setup_depths_player(game, player, [], make_subs_flagship(...))` for each, `has_lost` set back to `False`; then every card made with `game.create_object` in its zone, the library filled (listed cards on top, the deck rest shuffled by seed), the pools, the Flagship hull, the turn order, turn, phase and active seat, the state RNG, and the prelude.
  - Combat positions declare their attackers, and detect, through a `DepthsCombatManager()` the loader holds in `Built.combat`, never `game.combat_manager`.
  - `legal_now`: main kinds are accepted on a fork (`src.ai.core.fork.fork`) by the `depths` function `execute_action` dispatches to, with a check that the action made its change (the card left the hand and landed at its band, the band moved, the Sonar fell); `declare_attackers` is the product of each Vessel's options that pass `_validate_attacker` with a target from `legal_targets_for` (no attack included); `detect` is every set of undetected attackers whose `detection_cost` total the seat holds; `declare_interceptors` is every one-to-one set of pairs that pass `can_intercept`.
  - Normalized action: PUZ-schema's fields plus `fire_from` (attacker → band name), `attack_targets` (attacker → target id) and `sonar` (attacker → charges). Patterns match those three by equality after references resolve. `@p1.flagship` and `@p2.flagship` name the Flagships.
  - `end_turn` ends the seat's main phase, as the turn manager's loop treats `DEPTHS_END_TURN`; `apply_now` refuses it, because it runs the turn manager.
- `tests/ai/depths/test_puzzles.py`: PUZ-schema's checks 1-9 (131 tests), plus a check that each position's first expected action applies on the real game, and one that the loader's fleet fields no position uses yet (an attached Crew, a Doctrine in play, a Crew in hand) build and list.

A player sees nothing different. No file outside `tests/ai/depths/` and this report changed.

## Commits

1. `2ee8fe8a1e650883f0828b9edc0dd2ce1c5cb26f` test(depths): add the Depths puzzle file, its loader and its checks
2. `ac2a6fcf02cc2c0b5714bdeca26108ba4f73b78f` test(depths): the apply check xfails a position whose after-units have not landed
3. `193ae742569f320188390950fdefad263f0539d3` test(depths): cover the loader's attached Crew, a Doctrine in play and attach choices
4. this report

## Files changed

| File | + | - |
|---|---|---|
| `tests/ai/depths/__init__.py` | 0 | 0 |
| `tests/ai/depths/puzzle_setup.py` | 646 | 0 |
| `tests/ai/depths/puzzles.yaml` | 554 | 0 |
| `tests/ai/depths/test_puzzles.py` | 410 | 0 |
| `docs/draft-door/wave-2/reports/PUZ-dep.md` | this file | |

## Proofs

Run from the worktree root with `PYTHONPATH=.`.

1. **The puzzle tests pass, twice, the same.** `python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/depths/test_puzzles.py`, run twice:
   ```
   131 passed in 2.64s
   131 passed in 2.68s
   ```
   No xfail: no position has `after`.
2. **The tables** below come from `tables.py` in the scratch folder, which reads `load_document()` and runs `build`, `legal_now` and `matches` for every pattern.
3. **No source changed.** `git diff --stat 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd -- src frontend scripts tests/ai/core tests/conftest.py pytest.ini` prints nothing. The same command on `tests/server/test_client_state_snapshots.py tests/test_depths_event_log_unchanged.py tests/fixtures` prints nothing, so no recording changed.
4. **suite_diff.** Commands, exactly as the run's prompt gives them: `run_suite.py <worktree> <scratch> after` at `193ae742569f320188390950fdefad263f0539d3` (written to `after.head`), then `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt`.
   ```
   pytest: 253 failed, 12838 passed, 205 skipped, 149 xfailed (base: 253 failed, 12707 passed, 205 skipped, 149 xfailed)
   NEW      tests.ai.depths.test_puzzles::test_avoided_actions_are_real[depths-banked-charges-play-a-vessel]: passed
   ...  (131 NEW lines, every one tests.ai.depths.test_puzzles::..., every one passed)
   13314 base ids, 13445 after, 131 differences
   ```
   `suite_diff.py` exits 1 because new ids appear; that is the only kind of difference. All 131 differences are this unit's new test ids, each passed (`grep -c '^NEW      tests.ai.depths' suite_diff.out` = 131, none other than `: passed`). No pre-existing id changed outcome, and `diff base_direct.txt after_direct.txt` prints nothing, so no other id needed a rerun.
5. **Each attack position, resolved on a fork.** `attack_runs.py` (scratch folder) builds the position, forks the game, and calls `DepthsCombatManager().resolve_combat(state, attacker_specs=...)` with every legal declaration that matches each `expect` (and `avoid`) pattern, with no detection and no interception. Output at the head:
   ```
   depths-sink-the-new-vessel-then-the-flagship
     expect: Periscope Recon -> Coastal Raider from SURFACE, Stalker Sub -> Player Flagship from SURFACE | accepted 2/2 | sank ['Coastal Raider'] | Flagship damage {'p1': 1, 'p2': 0}
     expect: Periscope Recon -> Coastal Raider from SURFACE, Stalker Sub -> Player Flagship from PERISCOPE | accepted 2/2 | sank ['Coastal Raider'] | Flagship damage {'p1': 2, 'p2': 0}
     expect: Periscope Recon -> Coastal Raider from PERISCOPE, Stalker Sub -> Player Flagship from SURFACE | accepted 2/2 | sank ['Coastal Raider'] | Flagship damage {'p1': 1, 'p2': 0}
     expect: Periscope Recon -> Coastal Raider from PERISCOPE, Stalker Sub -> Player Flagship from PERISCOPE | accepted 2/2 | sank ['Coastal Raider'] | Flagship damage {'p1': 2, 'p2': 0}
   depths-sink-the-sick-frigate
     expect: Coastal Raider -> Escort Frigate from SURFACE, Surface Skirmisher -> AI Opponent Flagship from SURFACE | accepted 2/2 | sank ['Escort Frigate'] | Flagship damage {'p1': 0, 'p2': 2}
     expect: Coastal Raider -> AI Opponent Flagship from SURFACE, Surface Skirmisher -> Escort Frigate from SURFACE | accepted 2/2 | sank ['Escort Frigate'] | Flagship damage {'p1': 0, 'p2': 2}
   depths-fire-from-the-flagship-band
     expect: Pressure Hull Veteran -> Player Flagship from PERISCOPE | accepted 1/1 | sank nothing | Flagship damage {'p1': 3, 'p2': 0}
   depths-fire-from-the-target-band-to-sink
     expect: Pressure Hull Veteran -> U-Class Stalker from MID | accepted 1/1 | sank ['U-Class Stalker'] | Flagship damage {'p1': 0, 'p2': 0}
   depths-shallow-attacker-picks-the-shallow-target
     expect: Heavy Cruiser Escort -> Snorkel Stalker from SURFACE | accepted 1/1 | sank ['Snorkel Stalker'] | Flagship damage {'p1': 0, 'p2': 0}
     avoid: Heavy Cruiser Escort -> U-Class Stalker from SURFACE | accepted 1/1 | sank nothing | Flagship damage {'p1': 0, 'p2': 0}
   ```
   The other numbers the `why` lines state were checked the same way (`why_checks.py`): Pressure Hull Veteran at DEEP deals 2/3/2/1 to the Flagship fired from SURFACE/PERISCOPE/MID/DEEP; Saturation Strike takes Coastal Raider and Surface Skirmisher from 3 to 5 power and their two PERISCOPE hits on the Flagship from 6 to 10; with Pilot Cadet detected and blocked by Surface Skirmisher the Cadet sinks and the Skirmisher lives, with the Cruiser blocked the Skirmisher sinks and the Cruiser lives; Listening Post blocking the Wolf-cub takes 1 and floats, and the Flagship takes 1 when it does not block; in the no-blocker position the Flagship takes 4 whether or not it intercepts a detected Raider.
6. **Check 9 bites.** Every planted fault fails its check (`plant_reasons.py` printed the reason for each): a removed expected card fails on the unresolvable reference; the same card kept with no charges fails as "matches no legal action"; a tapped expected attacker or interceptor and a seat with no Sonar fail the same way. A changed quote word, a duplicate id, a dropped `not_positions` entry for line 186, a card the deck does not hold, one copy too many, and a twin the seat can tell apart each raise.

## The position table

| id | class | line | decision | after | guarded | twin | patterns matched by a legal action |
|---|---|---|---|---|---|---|---|
| `depths-banked-charges-play-a-vessel` | blunder | play:180 | main | - | - | - | avoid1: yes (1) |
| `depths-sink-the-new-vessel-then-the-flagship` | blunder | play:181 | attack | - | - | - | expect1: yes (4) |
| `depths-spend-idle-sonar` | play_well | reader:26 | main | - | - | - | avoid1: yes (1) |
| `depths-sink-the-sick-frigate` | play_well | reader:28 | attack | - | - | - | expect1: yes (1); expect2: yes (1) |
| `depths-deploy-hull-over-their-power` | play_well | reader:28 | main | - | - | depths-hull-over-power | expect1: yes (5) |
| `depths-deploy-hull-over-their-power-other-hand` | play_well | reader:28 | main | - | - | depths-hull-over-power | expect1: yes (5) |
| `depths-fire-from-the-flagship-band` | play_well | reader:30 | attack | - | - | - | expect1: yes (1) |
| `depths-fire-from-the-target-band-to-sink` | play_well | reader:30 | attack | - | - | - | expect1: yes (1) |
| `depths-dive-the-two-power-cub` | play_well | reader:30 | main | - | - | - | expect1: yes (1) |
| `depths-dive-the-drone-without-homing` | play_well | reader:49 | main | - | - | - | expect1: yes (1) |
| `depths-shallow-attacker-picks-the-shallow-target` | play_well | reader:30 | attack | - | - | - | expect1: yes (1); avoid1: yes (1) |
| `depths-detect-the-one-you-can-block` | play_well | reader:32 | respond | - | - | - | expect1: yes (1) |
| `depths-no-blocker-keep-the-sonar` | play_well | reader:32 | respond | - | - | - | expect1: yes (1) |
| `depths-wall-blocks-the-small-attacker` | play_well | reader:32 | block | - | - | - | expect1: yes (1) |
| `depths-saturation-strike-before-combat` | play_well | reader:39 | main | - | - | - | expect1: yes (1) |

## The bullet table

| play-note line | covered by |
|---|---|
| 180 | `depths-banked-charges-play-a-vessel` |
| 181 | `depths-sink-the-new-vessel-then-the-flagship` |
| 186 | not_positions: A guess from the screen: the bot's Sonar fell and the human's did not rise. No bot decision is shown, and the card guessed at, Sonar Jammer, is DEP-6's to fix. |

Lines 182-185 are sub-bullets of 181.

## Positions the brief proposed that I left out or changed

- **Line 37, Archive Submersible in the attack: left out.** No served deck holds it. The brief's Seats paragraph limits `deck` to `SUBS_STARTER_DECKS`, and the card is ABYS (`src/cards/depths/abyssal_expanse/research.py:36`), in `DEPTHS_research_midrange` (`src/cards/depths/decks.py:34`) and the ABYS research deck. The loader refuses it (it is the planted foreign card of check 9).
- **Line 43, no mine over a Vessel play: left out.** No served deck holds a Mine. The real Mines (Shelf Mine, Cold Pressure Mine) are ABYS (`src/cards/depths/abyssal_expanse/decks.py:100-101`); the SUBS Mines in `neutral.py` and `silent_hunter.py` are in no starter deck spec.
- **Line 32, the 0-power wall: changed to one attacker.** Listening Post 0/3 blocks a detected Wolf-cub 2/1. Mine Tender is ABYS. With two attackers the depth modifier lets the wall survive both 2- and 3-power hits from SURFACE, and which one to block becomes a judgment call, so one attacker keeps the idea plain.
- **Line 181: patterns constrain targets, not firing bands.** The play note says the bot sank the new Vessel and put the rest into the Flagship; it says nothing of bands. Firing band is posed by the two line-30 positions.
- **Added beyond the brief's list** (all from `depths.md` §2): line 30 a second time (fire from MID to sink a MID target), line 30 "Deep Vessels are also safe from shallow attackers" (pick the shallow target), line 32 "Sonar spent on an attacker you cannot block is wasted" (detect nothing), line 39 "Cast Saturation Strike before combat", line 49 (dive the Drone without homing), and a twin of the line-28 deploy position whose opponent hand differs.
- **Line 39** is the line the brief warns about for Wolfpack declaration order. The position uses only its last sentence: Saturation Strike's +2/+0 is applied at cast and does not depend on order or on any attack trigger (checked above).

## Breaks met that belong to another unit

- The Flagship is a legal attacker and a legal interceptor: `_validate_attacker` and `can_intercept` (`depths_combat.py:519`, `:225`) do not exclude it, so a declaration may tap the 0-power Flagship for nothing. `legal_now` lists those declarations because the engine accepts them; every attack pattern names its attackers exactly, so a bot that adds the Flagship fails the position. Not in PLAN §3.1 or §4.8; it fits DEP-8 (one legal-actions function) or DEP-2 (combat rules).

## Found false in the brief or PUZ-schema at `2ecfae5aa`

- PUZ-dep.md, "Building" step 1: `setup_depths_player` with an empty deck draws **5**, not 7 (`OPENING_HAND_SIZE = 5`, `src/engine/depths.py:99`; the two logged DRAW events carry `count: 5`). It draws first (`depths.py:965-966`) and makes the Flagship after (`:968` on), not the other way round. The rest holds: both seats end with `has_lost = True` and `game.is_game_over()` true, and setting `has_lost` back is enough.
- PUZ-dep.md, "Rules the positions must hold under": SURFACE also costs the same in both detection tables (difficulty 0 in `depths.py:83-89` and `depths_combat.py:85-91`), so a SURFACE detection cost is as safe as MID, DEEP or CRUSH. Two positions rely on it (1 Sonar to detect a SURFACE attacker without silent_running).
- PUZ-dep.md proposes positions for lines 37 and 43 with cards no served deck holds (above).

## Not done

- Positions for `depths.md` lines 37 (Archive Submersible) and 43 (mines): no served deck holds those cards (above). When DEP-11 offers `DEPTHS_research_midrange` or the ABYS decks, the loader's `DECKS` tuple and its deck registry need those decks before such positions can be written.
- The loader's mine placement, `lay_mine` candidates and `activate_ability` candidates are written but no position reaches them: no served deck holds a Mine, and no card in play has `state.activated_abilities` at the base (DEP-4 makes activated abilities work).
