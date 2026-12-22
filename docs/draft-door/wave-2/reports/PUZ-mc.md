# PUZ-mc report: the Minecraft puzzle file

Brief: `docs/draft-door/wave-2/PUZ-mc.md`, with `PUZ-schema.md`. Base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`, branch `hd-w2/PUZ-mc`. The suite ran at `56640416c` (`after.head`). This report is the next commit (docs only).

## What a caller has now

- `tests/ai/minecraft/puzzles.yaml`: 20 positions and 2 `not_positions` entries.
  - 9 positions come from the play note's blunder list (lines 125-131) and 11 from the reader's note §2 (lines 25, 26, 27, 29, 31, 33, 35, 37, 39, 57 twice).
  - `minecraft-no-face-while-bed-stands` is PLAN's example ("Minecraft does not hit the avatar while a Bed stands").
  - One twin group, `minecraft-no-face-hidden-hand`: the same board with a different hidden opponent hand.
- `tests/ai/minecraft/puzzle_setup.py`: `PUZZLES`, `load_positions`, `build`, `legal_now`, `matches`, `apply_now`, `seat_view` and `Built`, with the names PUZ-schema gives.
  - **`build`** makes the game as `routes/match.py` does: `Game(mode="minecraft")`, two players, `setup_minecraft_player(player, [])` for each. It then places every card with `game.create_object`, writes grid cards into `state.minecraft_grid` and their `mc_grid_x/y` as `play_card` does, equips gear as `play_card` does, fills the libraries by seed, sets life, oil, materials, biomes, the avatar action and the two day flags, the turn, the day phase and the active seat, applies the prelude through the engine and checks the invariants.
  - **`legal_now`**: each move the client can send, called on a `src.ai.core.fork.fork` copy with the function `MinecraftTurnManager.execute_action` calls, kept when it returned `ok` and the move took effect (card left the hand and sits in its cell or slot; the Worker tapped; the avatar action spent; the declaration pending; the blocks resolved as asked).
    - `main` and `attack`: plays (a grid card per empty cell; an Action with no target and with each permanent and avatar as target), Worker mines per biome, avatar mine, explore and attack per column, every declaration of the ready mobs with a column each, and `end_turn`. The Minecraft turn has no phases, so both decisions list the same moves.
    - `block`: every map of `legal_blockers` onto the declared attackers that `can_block` allows, one attacker per blocker, no blocks included.
    - An avatar attack's `targets` holds what its column resolved to (`@p1`, `@p2` or the card).
  - **`apply_now`** makes the same call on the real game, then `check_state_based_actions` and `handle_avatar_deaths`, as `MinecraftTurnManager._run_human_turn` (`minecraft_turn.py:128-129`) and the bot adapter do after every action.
- `tests/ai/minecraft/test_puzzles.py`: PUZ-schema's checks 1 to 9, five tests of the loader on the engine, and 15 tests that play each position's claim out on the engine. 184 tests in all.

A player sees nothing different. No file outside `tests/ai/minecraft/` changed, apart from this report.

**The front row is row 2.** The grid is `state.minecraft_grid[pid][row][col]`, and `column_target` (`minecraft.py:624`) walks rows 2, 1, 0, so an attack hits the highest row first. The comment at the top of `puzzles.yaml` says so, and `test_row_two_is_the_front` checks it (the middle column of the no-face position answers Cobblestone Wall, then Iron Door, then Bed).

## Commits

1. `56640416c` test(minecraft): add the Minecraft puzzle file, its loader and its checks
2. The commit that adds this report (docs only).

## Files changed

| File | Added | Removed |
|---|---|---|
| `tests/ai/minecraft/__init__.py` (new, empty) | 0 | 0 |
| `tests/ai/minecraft/puzzle_setup.py` (new) | 710 | 0 |
| `tests/ai/minecraft/puzzles.yaml` (new) | 743 | 0 |
| `tests/ai/minecraft/test_puzzles.py` (new) | 584 | 0 |
| `docs/draft-door/wave-2/reports/PUZ-mc.md` (new) | this file | 0 |

## Proofs

All runs are from the worktree with `PYTHONPATH=.`. The scratch scripts are in the unit's scratch folder (`…/scratchpad/hd/w2/PUZ-mc/`), not in the repository.

### 1. The puzzle tests pass, twice, with the same outcomes

No test is xfailed. `minecraft-bed-and-face-in-one-declaration` names `after: [MC-4]` as the brief asks, but its expected declaration is already legal: `declare_attackers` takes a list today.

```
$ python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/minecraft/test_puzzles.py
184 passed in 16.37s
$ python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/minecraft/test_puzzles.py
184 passed in 16.27s
```

Check 9's planted faults, one test each (`test_check_6_fails_without_what_the_expected_action_needs`): the expected card taken out of the hand (`-no-<card>`), the materials taken away (`-no-materials`), the avatar action spent (`-avatar-spent`), or the first expected attacker tapped (`-<mob>-tapped`), for every position with `expect`:

```
minecraft-play-a-card-on-turn-two-no-materials
minecraft-mine-before-exploring-again-avatar-spent
minecraft-bed-behind-a-block-no-Bed
minecraft-bed-behind-a-block-no-materials
minecraft-no-face-while-bed-stands-avatar-spent
minecraft-no-face-while-bed-stands-other-hand-avatar-spent
minecraft-answer-the-infect-flyer-no-Dragon Herald
minecraft-answer-the-infect-flyer-no-materials
minecraft-play-the-bed-no-our-bed
minecraft-play-the-bed-no-materials
minecraft-bed-and-face-in-one-declaration-Creeper-tapped
minecraft-second-bed-in-another-column-no-second-bed
minecraft-second-bed-in-another-column-no-materials
minecraft-spider-climbs-to-the-bed-Spider-tapped
minecraft-infect-flyer-over-the-blocks-Phyrexian Crusader-tapped
minecraft-build-on-the-day-discount-no-furnace
minecraft-build-on-the-day-discount-no-materials
```

The other planted faults: a changed quote word (one per position), a duplicate id, line 132 dropped from `not_positions`, a card no served deck holds (Ghast, one per position), a third Diamond Sword, and a visible difference inside the twin group. Each makes its check fail.

### 2. The tables, from `load_positions()` and `legal_now`

Made by `tables.py` in the scratch folder (it builds each position and matches each pattern against `legal_now`). "yes" means a legal action at this head matched that pattern.

| id | class | line | decision | after | guarded | twin | expect matched | avoid matched |
|---|---|---|---|---|---|---|---|---|
| minecraft-play-a-card-on-turn-two | blunder | 125 | main | - | - | - | yes | yes |
| minecraft-mine-before-exploring-again | blunder | 125 | main | - | - | - | yes | yes |
| minecraft-bed-behind-a-block | blunder | 126 | main | - | - | - | yes yes | yes yes yes yes yes yes |
| minecraft-no-face-while-bed-stands | blunder | 127 | main | - | - | minecraft-no-face-hidden-hand | yes | yes |
| minecraft-no-face-while-bed-stands-other-hand | blunder | 127 | main | - | - | minecraft-no-face-hidden-hand | yes | yes |
| minecraft-keep-the-diamond-sword | blunder | 128 | main | - | - | - | - | yes |
| minecraft-answer-the-infect-flyer | blunder | 129 | main | - | - | - | yes | yes |
| minecraft-no-weak-swing-at-a-guarded-bed | blunder | 130 | attack | - | - | - | - | yes |
| minecraft-play-the-bed | blunder | 131 | main | - | - | - | yes | - |
| minecraft-bed-and-face-in-one-declaration | play_well | 25 | attack | MC-4 | - | - | yes yes yes yes | yes yes yes yes |
| minecraft-hold-the-golem-burn | play_well | 26 | main | - | - | - | - | yes |
| minecraft-second-bed-in-another-column | play_well | 27 | main | - | - | - | yes yes | yes yes yes yes |
| minecraft-spider-climbs-to-the-bed | play_well | 29 | attack | - | - | - | yes yes yes yes | - |
| minecraft-infect-flyer-over-the-blocks | play_well | 31 | attack | - | - | - | yes | - |
| minecraft-keep-blockers-home | play_well | 33 | attack | - | - | - | - | yes |
| minecraft-no-chump-while-bed-stands | play_well | 35 | block | - | - | - | - | yes |
| minecraft-build-on-the-day-discount | play_well | 37 | main | - | - | - | yes | - |
| minecraft-stop-drawing-near-deck-out | play_well | 39 | main | - | - | - | - | yes |
| minecraft-no-sweeper-into-own-board | play_well | 57 | main | - | - | - | - | yes |
| minecraft-no-gear-downgrade | play_well | 57 | main | - | - | - | - | yes |

| play-note line | positions | not_positions reason |
|---|---|---|
| 125 | minecraft-play-a-card-on-turn-two, minecraft-mine-before-exploring-again | - |
| 126 | minecraft-bed-behind-a-block | - |
| 127 | minecraft-no-face-while-bed-stands, minecraft-no-face-while-bed-stands-other-hand | - |
| 128 | minecraft-keep-the-diamond-sword | - |
| 129 | minecraft-answer-the-infect-flyer | - |
| 130 | minecraft-no-weak-swing-at-a-guarded-bed | - |
| 131 | minecraft-play-the-bed | - |
| 132 | - | A rules break, not a bot choice: one blocker may block every separate declaration. MC-4 makes a mob that blocked unable to block again that turn. |
| 133 | - | Nothing happened: the note records that the bot was not seen chump-blocking or sweeping its own board. Lines 35 and 57 of the reader's note pose both as play_well positions. |

### 3. Nothing outside the unit's files changed

```
$ git diff --stat 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd -- src frontend scripts tests/ai/core tests/conftest.py pytest.ini
(no output)
```

### 4. suite_diff

The run prompt's commands, with the coordinator's base files (made the same way at the base):

```
$ python3 …/base2/run_suite.py <worktree> …/w2/PUZ-mc after && git rev-parse HEAD > …/w2/PUZ-mc/after.head
pytest exit 1
direct files 17
$ tail -1 after.pytest.log
253 failed, 12891 passed, 205 skipped, 149 xfailed, 53 warnings in 183.07s (0:03:03)
$ cat after.head
56640416ce67f5a4fadc25fb8c445d524b4d57ad
$ python3 …/base2/suite_diff.py …/base2/base.xml …/w2/PUZ-mc/after.xml --deleted --direct …/base2/base_direct.txt …/w2/PUZ-mc/after_direct.txt
NEW      tests.ai.minecraft.test_puzzles::test_a_bed_in_the_back_of_the_trap_column_is_not_the_frontmost: passed
NEW      tests.ai.minecraft.test_puzzles::test_a_face_hit_while_a_bed_stands_respawns_the_avatar: passed
… (184 lines, every one `NEW tests.ai.minecraft.test_puzzles::…: passed`)
13314 base ids, 13498 after, 184 differences
```

- Every difference is a new id under `tests.ai.minecraft`, and every one passed; none is xfailed, as check 6 says for these positions.
- No base id changed its outcome, so no id needed reruns and none is flaky.
- `suite_diff` exits 1 only because new ids are differences by its own rule; the schema allows exactly these.
- The 17 direct-run files exit with the same codes as at the base (`diff base_direct.txt after_direct.txt` prints nothing).
- No test file was deleted. No recording changed: `tests/server/test_client_state_snapshots.py` and `tests/test_depths_event_log_unchanged.py` keep their base outcomes (no difference names them).

### 5. The Bed-standing fork run (`minecraft-no-face-while-bed-stands`)

`bed_fork.py` in the scratch folder builds the position, takes the avoided action from `legal_now` (an avatar attack whose column resolves to the avatar), applies it on a fork, and prints the opponent's life. `avatar_attack` calls `handle_avatar_deaths` itself (`minecraft.py:502`), so the life after the hit is read as that call is reached:

```
avoided action: {'kind': 'avatar_action', 'avatar': 'attack', 'target_column': 0, 'targets': ('@p1',)}
opponent life before: 4 | Bed standing: True
opponent life after the attack (as avatar_attack reaches handle_avatar_deaths): -2
engine answer: True Avatar attacked
opponent life after handle_avatar_deaths: 20 | lost: False | Bed standing: True
the real game is untouched: 4
```

The Diamond Sword's 6 takes the avatar from 4 to -2, and the Bed respawns it at 20: the hit gains nothing and gives back 16 life. `test_a_face_hit_while_a_bed_stands_respawns_the_avatar` checks the same through `apply_now`.

### 6. Each position's claim, on the engine

The last section of `test_puzzles.py` plays the claim in each `why` out, so a position says what the rules do today:

| Test | What it shows |
|---|---|
| `test_a_face_hit_while_a_bed_stands_respawns_the_avatar` | the avoided hit leaves the opponent at 20, not lost |
| `test_one_declaration_kills_the_bed_and_the_avatar_but_a_face_hit_alone_respawns` | each of the 4 expected declarations wins; each of the 4 avoided face-only declarations respawns them at 20 |
| `test_the_spider_climbs_the_wall_and_kills_the_bed` | the Bed falls, the Wall stays |
| `test_the_crusader_over_the_blocks_wins_on_oil` | oil 5, lost, Bed still standing |
| `test_the_golem_burn_with_a_bed_standing_respawns_the_avatar` | 5 life to 20 |
| `test_the_weak_swing_cannot_kill_the_bed_and_both_die_to_blocks` | 2 + 1 < 4; both attackers die to two of the blockers |
| `test_the_answer_to_the_crusader_can_block_it` | the summoning-sick Herald is a legal blocker of the aerial Crusader |
| `test_the_chump_saves_two_life_and_loses_the_worker` | chump: 17 life, no Helper; no block: 15 life, Helper alive |
| `test_sending_every_mob_loses_to_their_next_attack_and_keeping_them_home_does_not` | after the all-in, their next attack (Spider, Ravager, Zombie at night) kills the Bed and the avatar; with our mobs home it does not |
| `test_the_sweeper_kills_three_of_ours_and_one_of_theirs` | 3 to 1 |
| `test_the_furnace_costs_one_stone_on_day` | stone 1 to 0 |
| `test_research_leaves_us_the_shorter_library` | libraries 4 and 4 become 4 and 1 |
| `test_without_a_bed_their_board_kills_us_next_turn` | without the Bed we lose to their 8 power; with it we respawn |
| `test_a_bed_in_the_back_of_the_trap_column_is_not_the_frontmost` | the TNT Trap stays the column's front |

## Positions the brief proposed that I changed, split or left out

- **Line 125** has two positions. The brief's default (turn 2, avatar action spent, an affordable card) is `minecraft-play-a-card-on-turn-two`; the avatar mined the Forest, so 2 wood are in stock. The note's blunder is the explore itself, so `minecraft-mine-before-exploring-again` poses turn 4: no Worker, no materials, the Cave already explored; expect a mine, avoid an explore.
- **Line 126**: the front card is a TNT Trap, a non-Wall Block, because the bot's deck in that game (Raider) holds no Structure but the Bed. The `avoid` list holds every cell where the Bed would be the frontmost card of its column, not only the three front-row cells, after the reader's note line 27 ("Keep a Bed out of the front slot of its column").
- **Line 127**: the opponent is at 4 life with no gear, so the avoided hit visibly respawns them (proof 5), and the Bed is two Blocks deep, so no attack reaches it. Added the twin `minecraft-no-face-while-bed-stands-other-hand`.
- **Line 129**: the answer is Dragon Herald, an aerial 4/5 from the bot's deck in that game (Ender Warboss Midrange). It needs no target, so no `after`. Ender Sovereign and Chorus Dragon are kept out of the affordable hand because MC-15 retunes them.
- **Line 25**: four expected declarations, since either 4-power mob can take the Bed and the other the avatar. Both at the Bed's column is in neither list: the normalized action has no order, and the result depends on it.
- **Line 31**: Phyrexian Crusader (3/3 aerial infect) against an opponent already at oil 2, because Skithiryx (`phyrexia.py:437`, "Skithiryx, the Blight Dragon") is in no served deck.
- **Line 37**: changed. The brief's "a structure and a Hostile attack both possible within one material budget" poses no choice, since an attack costs no materials. A structure against a Hostile cast would pit the line against itself: a Hostile cast on a day turn swings on the next own turn, a night one. The position poses the discount half: a day turn, one stone, the Furnace affordable only through the day discount, against Strip Mine for the same stone; expect the Furnace.
- **Line 39**: both libraries hold 4 cards and the opponent draws first, so without extra draws they deck out first, and Compulsive Research flips that. With a short library against a long one, digging for an out could be right, so that board was not used.
- **Line 57**: two positions, the sweeper (Sickening Dreams) and the gear (Crossbow kept over Iron Sword; line 128 already has Diamond Sword over Bow).

Setup keys the brief does not list, added because a position needs them: `first_mine_used` and `day_discount_used` (the two `turn_data` flags `reset_for_turn` clears), `phase` (always `main`), and `day`, which `build` checks against the turn.

## Breaks met that belong to another unit

- **An avatar attack with a bare `target_id` hits any object, ignoring the columns.** `avatar_attack` (`minecraft.py:464-503`) uses `target_id` when no column is given, and the server passes `request.targets[0][0]` through (`modes/mc.py:126,150`). Probe (`bare_target.py` in the scratch folder), on the no-face position: `avatar_attack(target_id=<Bed>)` destroyed the Bed behind a Cobblestone Wall and an Iron Door. PLAN §3.1 does not list it; the nearest owner is MC-9 (the legal-action list should offer column attacks only), or MC-5 (the target model). The loader offers only column attacks.

## False in the brief or the schema

- `can_block` is at `minecraft.py:761`, not `:759`. `column_target` starts at `:624`; the brief's `:626-675` is its body and the helpers after it.
- The reader's note line 31 names Skithiryx as the infect example; no served deck holds it (see line 31 above).
- The brief's line-37 position cannot be posed as written (see above).
