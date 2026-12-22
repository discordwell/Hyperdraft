# MC-3 report: Minecraft answers with the engine's reason, shows the numbers a player loses to, and loses its dead combat module

Branch `hd-w3/MC-3`, base `7851c1f6f986837a3fc74d52d7ca87354c597205` (code = `hd-bots` `2851400b8`).
`$S` below is this unit's scratch folder (`hd/w3/MC-3` in the run's scratch folder). The scratch scripts named here are not committed.

## What a player or caller sees now

| | At the base | Now |
|---|---|---|
| A move the engine refuses (sick or tapped Worker, occupied cell, too few materials, biome mined, explore past level 3, block with no attack pending) | `(True, "Action accepted")`, nothing happens, and the log says it did | The engine's reason (`(False, "Worker is not ready")`), shown next to End Turn at every width. No log line |
| A move the engine takes | "Action accepted" | The engine's message from `session.handle_action` ("Mined biome"). The HTTP route still answers "Action processed" on success (`routes/match.py`, not this unit's) |
| Oil counters | Not sent; the end screen guessed oil by elimination | `mode_state.oil`, "Oil 3/5" under a seat's HP once it has a counter, the end screen reads the count |
| Deck sizes, the bot's hand size | Sent, never drawn | Drawn for both seats (hand: opponent only), each with a tooltip |
| The avatars' hit and armor | Not sent; the bot's gear invisible | `mode_state.avatar`; the hit and (while equipped) the armor under each seat's HP, each tooltip naming the gear card; the gear panel shows the same numbers |
| A mob's number | Printed power (Wolf Pack 3, hits for 5) | `mode_state.attack`: what it deals when it attacks now (night, pack, lord bonuses) |
| An avatar attack naming a target and no column | Hit that object anywhere (a Bed behind a Door and a Wall) | `(False, "Pick a column to attack")` |
| Rematch | Medium, default decks | Posts the state's `match_config` |
| Ultra pilot prompt | Mulligan it is never asked, 8 biomes, every card takes a cell, explore costs 1 wood | Corrected; names `mode_state` |
| `/new-game` | Points at the dead `minecraft_combat.py`; writes `blurb` and `accent` | Points at the column combat in `minecraft.py`; writes neither |

Bot play is unchanged event for event (proof 3). Spectators and replays render the same board and now show the numbers too; a replay recorded before this unit has no `mode_state` and shows what it showed before.

## Commits (in order)

1. `4e948814f4cf82f8c1dad67c47d8a3c404e07ed2` step 1: fix(minecraft): answer a move with the engine's reason, log only taken moves
2. `2590896cf0c4e01cde040342de52ccc319990de7` step 2: fix(minecraft): an avatar attack from the server must name a column
3. `c10266500ed5c94e17db72a854b0df5644f53560` step 3: refactor(minecraft): delete the unused MinecraftCombatManager
4. `fc5268da3dce1de9f01b4b8f826271a94a695e5f` step 4: refactor(engine): delete the uncalled summoning-sickness tap hook
5. `3d240e889f9169f7347d2bfc28dc8a5236d4a3fc` step 5: refactor(minecraft): one reader each for the avatar's hit and armor
6. `4f0c5d6cd1aed9853e2d735f7d93a851566e12e9` step 6: feat(minecraft): send oil, each mob's hit and the avatars' hit and armor
7. `90c86a8e8e929c7eb0b82b1af6c16e9eaa70d38e` step 7: feat(minecraft client): show oil, decks, hand, avatar gear and real mob hits; refusals by the board
8. `0e75118ac1d722eb33d63ab8094bd34d71c298f8` step 8: fix(minecraft client): Rematch replays the same match
9. `182832912417f986744e6e8371281bc3fbb4ec93` step 9: docs(minecraft): tell the Ultra pilot what is true; /new-game writes no blurb or accent
10. The commit that adds this report (this file only).

## Files changed (lines added / removed, against the base)

| File | + | − |
|---|---|---|
| `.claude/commands/new-game.md` | 2 | 4 |
| `frontend/src/components/game/MCGameBoard.test.tsx` | 82 | 1 |
| `frontend/src/components/game/MCGameBoard.tsx` | 117 | 18 |
| `frontend/src/hooks/useMinecraftGame.test.ts` | 48 | 2 |
| `frontend/src/hooks/useMinecraftGame.ts` | 40 | 7 |
| `frontend/src/pages/MCGameView.test.tsx` | 63 | 29 |
| `frontend/src/pages/MCGameView.tsx` | 26 | 15 |
| `prompts/ultra_ai/minecraft.md` | 12 | 11 |
| `src/engine/minecraft.py` | 22 | 5 |
| `src/engine/minecraft_combat.py` (deleted) | 0 | 31 |
| `src/engine/minecraft_turn.py` | 15 | 7 |
| `src/engine/mode_adapter.py` | 2 | 31 |
| `src/server/modes/mc.py` | 22 | 8 |
| `tests/test_minecraft_client_state.py` (new) | 131 | 0 |
| `tests/test_minecraft_server_answers.py` (new) | 153 | 0 |
| `docs/draft-door/wave-3/reports/MC-3.md` (this report) | new | 0 |

## Step 0 at the base

1. The brief's test set: `437 passed in 54.52s` (`$S/step0.1.base.txt`).
2. `PYTHONPATH=. python3 $S/probe_answers.py` (`$S/step0.2.base.txt`):
   ```
   sick Worker: (True, 'Action accepted') 0.05s biome mined: False new log lines: ['Human assigned a worker to mine.']
   tapped Worker: (True, 'Action accepted') biome mined: False
   frontmost of column 1 is the Wall: True
   bare-target avatar attack: (True, 'Action accepted') Bed zone: ZoneType.BATTLEFIELD Bed damage: 1 avatar action used: True
   client state mode_state: {} | exposed targets sent: True
   ```
   At the head the same probe prints (`$S/step0.2.head.txt`):
   ```
   sick Worker: (False, 'Worker is not ready') 0.05s biome mined: False new log lines: []
   tapped Worker: (False, 'Worker is exhausted') biome mined: False
   frontmost of column 1 is the Wall: True
   bare-target avatar attack: (False, 'Pick a column to attack') Bed zone: ZoneType.BATTLEFIELD Bed damage: 0 avatar action used: False
   client state mode_state: {'oil': {'eed5c32e': 0, '151c68c9': 0}, 'oil_to_lose': 5, 'attack': {'eac6a174': 1, '9e776214': 1}, 'avatar': {'eed5c32e': {'attack': 1, 'armor': 0}, '151c68c9': {'attack': 1, 'armor': 0}}} | exposed targets sent: False
   ```
3. `PYTHONPATH=. python3 $S/probe_combat_none.py` (`$S/step0.3.base.txt`), as the brief measured:
   ```
   as shipped: combat_manager: MinecraftCombatManager
   as shipped: GameSession built
   returning None: combat_manager: NoneType
   returning None: GameSession raised AttributeError 'NoneType' object has no attribute 'get_attack_declarations'
   override removed (base factory): combat_manager: CombatManager
   override removed (base factory): GameSession built
   ```
   At the head its first two lines read `as shipped: combat_manager: CombatManager` / `as shipped: GameSession built`.
4. The Ultra mulligan. `$S/probe_ultra_mulligan.py` makes `create_match(game_mode="minecraft", ai_difficulty="ultra")` with `_spawn_ultra_subprocess` patched to a recorder, wraps the session's mulligan handler, answers the human's prompt with keep, and runs `start_game` (`$S/step0.4.base.txt`):
   ```
   spawn recorded for seat: True
   ultra seat in human_players: False | in ultra_ai_player_ids: True | in mc_human_players: False
   ultra seat asked: [(0, 'kept at once')]
   ultra entry in minecraft_mulligan_pending: False
   after start: ultra seat in mc_human_players: True
   ultra hand is its first deal: True 6 cards
   ```
   The Ultra seat is in `mc_human_players` (set by `setup_game`) and still never asked: `_get_mulligan_decision` asks only `human_players` (`session.py:1961-1968`).
5. `git grep -n "tap_ability_blocked_by_summoning_sickness" HEAD -- . ':!docs'` at the base: `src/engine/mode_adapter.py:323` and `:505` only.
6. The digest (`$S/bot_digest.py`, MC-2's): two base runs with `PYTHONHASHSEED=0`, `24 games, 606 turns, 9729 events`, `cmp` identical. The recording: `$S/minecraft.base.json`. `ruff check --select F` on the four Python files: `All checks passed!` each.

## The answer contract as built

`MinecraftTurnManager.human_action_result` (`minecraft_turn.py:28`) is set:

- `_run_human_turn`, End Turn: `(True, "Turn ended")` before the `break` (`:127`).
- `_run_human_turn`, every other move: `(ok, message)` from `execute_action` (`:130`), refused or taken.
- `_run_pending_block_prompt`, the human defender's `MC_DECLARE_BLOCKERS`: its `(ok, message)` (`:154`).

`submit_human_action` (`base.py:296-365`, SRV-2's) clears it before the submit, returns it, and writes the move's log line only when it is ok. `mc.py` is unchanged for this. Answers on the real path (`$S/probe_contract.py`, a match from `create_match`, moves through `session.handle_action` and the route; `$S/probe_contract.head.txt`):

```
avatar mine: (True, 'Mined biome')
route, explore after the avatar action was used: False 'Avatar action already used'
end turn: (True, 'Turn ended')
blocks answered during the bot's turn: [(<ActionType.MC_DECLARE_BLOCKERS: 'MC_DECLARE_BLOCKERS'>, (True, 'Combat resolved'))]
game log tail: ['Human used an avatar action.', 'Human ended the turn.', 'Human acted.']
```

A refused move: the engine's reason (tests below). A block on your own turn with nothing pending: `(False, "No blocks are being declared")`. An End Turn that ends the game during the bot's turn still answers ok (`tests/server/test_mode_loop.py`, passes).

## `mode_state` as sent

From the head recording (`$S/minecraft.head.json`, point 52, the human's view; ids renumbered by the recorder):

```json
{"oil": {"#2": 0, "#3": 0}, "oil_to_lose": 5, "attack": {"#11": 4, "#23": 4, "#27": 4}, "avatar": {"#2": {"attack": 1, "armor": 0}, "#3": {"attack": 4, "armor": 0}}}
```

`attack` holds every `MC_MOB` on the battlefield, both seats, from `mc._mob_attack_power` (what `resolve_combat` deals, `minecraft.py:1028` at the base). `avatar` comes from the new readers `mc.avatar_hit` and `mc.avatar_armor` (`minecraft.py:462`, `:473`), which `avatar_attack` (`:501`) and `MinecraftModeAdapter.apply_player_damage` (`mode_adapter.py:785-786`) now call. The names are the brief's.

## Proofs

### 1. Each regression test fails at the base and passes at the head

Python. With everything committed: `git diff 7851c1f6f..HEAD -- src/engine/minecraft_turn.py src/server/modes/mc.py src/engine/minecraft.py src/engine/mode_adapter.py src/engine/minecraft_combat.py | git apply -R`, then `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_minecraft_server_answers.py tests/test_minecraft_client_state.py`, then `git checkout --` the four files and `rm src/engine/minecraft_combat.py`; `git status --short` printed nothing (`$S/proof1.py.base.txt`):

```
FAILED tests/test_minecraft_server_answers.py::test_a_summoning_sick_worker_is_refused_with_the_engines_reason   assert (True, 'Action accepted') == (False, 'Worker is not ready')
FAILED tests/test_minecraft_server_answers.py::test_a_tapped_worker_is_refused_as_exhausted                    assert (True, 'Action accepted') == (False, 'Worker is exhausted')
FAILED tests/test_minecraft_server_answers.py::test_an_avatar_mine_answers_mined_and_writes_its_line            assert (True, 'Action accepted') == (True, 'Mined biome')
FAILED tests/test_minecraft_server_answers.py::test_an_avatar_attack_must_name_a_column                         assert (True, 'Action accepted') == (False, 'Pick...mn to attack')
FAILED tests/test_minecraft_server_answers.py::test_a_block_with_no_attack_pending_is_refused                   assert (True, 'Action accepted') == (False, 'No b...ing declared')
FAILED tests/test_minecraft_client_state.py::test_oil_counters_are_sent_and_track_infect_damage                 KeyError: 'oil'
FAILED tests/test_minecraft_client_state.py::test_a_mobs_number_is_what_it_hits_for                             KeyError: 'attack'
FAILED tests/test_minecraft_client_state.py::test_the_avatars_hit_and_armor_are_sent                            KeyError: 'avatar'
FAILED tests/test_minecraft_client_state.py::test_exposed_targets_are_no_longer_sent                            Left contains 2 more items: {'e983e39c': ['93af256c', 'c318be0a'], 'fa9ec541': []}
9 failed in 1.49s
```

At the head: `9 passed in 1.40s` (`$S/proof1.py.head.txt`).

Client. The same with `frontend/src/pages/MCGameView.tsx frontend/src/components/game/MCGameBoard.tsx frontend/src/hooks/useMinecraftGame.ts`, running the three test files with `NODE_PATH=$PWD/node_modules npx vitest run --config $S/vitest.mc3.config.mts ...` (`$S/proof1.fe.base.txt`): `Tests  17 failed | 12 passed (29)`. The new assertions fail for their own reasons:

```
× MCGameBoard numbers > shows a seat's oil counters once it has one          Unable to find an element with the text: Oil 3/5
× MCGameBoard numbers > shows the opponent's armor and weapon by ...          Unable to find an element with the title: /Diamond Armor/
× MCGameBoard numbers > shows both deck counts and the opponent's hand count  Unable to find an element with the title: Deck: 31 cards
× MCGameBoard numbers > shows what a mob hits for, not its printed power      Unable to find an element with the title: Hits for 5 when it attacks now
× MCGameBoard numbers > shows the engine's refusal by End Turn, ...           Unable to find an accessible element with the role "alert"
× useMinecraftGame > reads mode_state, with empty maps ...                    expected undefined to deeply equal { oil: { alice: +0, bob: 3 }, …(3) }
× useMinecraftGame > keeps a refused move's reason, not the store's error ... expected undefined to be 'Worker is not ready'
× useMinecraftGame > shows a failed request the same way and does not reject  expected undefined to be 'Network down'
```

The nine `MCGameView` tests all fail at the base with `TypeError: actual.readMinecraftModeState is not a function`: the view test's hook mock now spreads the real hook module and calls its new reader. To show the Rematch test fails for its own reason, a second base run put a literal `modeState` in that mock (in the reversed checkout, restored after; `$S/proof1.fe.base.view-only.txt`):

```
× MCGameView Rematch > posts the state's match_config, so the rematch keeps the difficulty and decks
AssertionError: expected "spy" to be called with arguments: [ { mode: 'human_vs_bot', …(5) } ]
Tests  1 failed | 8 passed (9)
```

The oil end-screen test passes at the base in that run: the base guessed oil by elimination, and the test keeps its id and now sends `mode_state.oil.alice = 5`.

At the head (`$S/proof1.fe.head.txt`): `Test Files  3 passed (3)`, `Tests  29 passed (29)`. `git status --short` printed nothing after each restore.

### 2. Tests

The step-0.1 command at the head (`$S/proof2.head.txt`): `1 failed, 445 passed in 49.63s`. The one failure is `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]`, changed on purpose (Recordings, below). 437 base ids plus 9 new ids = 446.

### 3. Bot play unchanged

`PYTHONHASHSEED=0 PYTHONPATH=. python3 $S/bot_digest.py $S/digest.head.jsonl` at the head: `24 games, 606 turns, 9729 events`. `cmp $S/digest.base.run1.jsonl $S/digest.head.jsonl`: identical. It was also identical after step 3 and after step 5.

### 4. Searches

```
git grep -n "minecraft_combat\.py\|minecraft_combat import\|MinecraftCombatManager" HEAD -- . ':!docs'   # no output, exit 1
git grep -n "tap_ability_blocked_by_summoning_sickness" HEAD -- . ':!docs'                               # no output, exit 1
git grep -n "blurb:\|accent:" HEAD -- .claude/commands/new-game.md                                       # no output, exit 1
git grep -n "minecraft_exposed_targets" HEAD -- src frontend/src tests prompts .claude
HEAD:frontend/src/types/game.ts:445:  minecraft_exposed_targets?: Record<string, string[]>;
HEAD:src/server/models.py:565:    minecraft_exposed_targets: dict[str, list[str]] = Field(default_factory=dict)
HEAD:tests/test_minecraft_client_state.py:131:    assert session.get_client_state(p1.id).minecraft_exposed_targets == {}
python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py                                       # 3 passed in 1.02s
```

The third `minecraft_exposed_targets` hit is the brief's own step-6 regression test ("with grid cards in front, `minecraft_exposed_targets == {}`"); the brief's proof list did not count it. SRV-3 removes that assertion when it deletes the field.

Before deleting `minecraft_combat.py`, the grep the rules ask for (`git grep ... HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`) found only `new-game.md:115` and `mode_adapter.py:732-733`, both changed in the same commit.

### 5. Lint

`ruff check --select F src/engine/minecraft_turn.py src/server/modes/mc.py src/engine/minecraft.py src/engine/mode_adapter.py tests/test_minecraft_server_answers.py tests/test_minecraft_client_state.py`: `All checks passed!`

### 6. Imports and the client build

`PYTHONPATH=. python3 -c "import src.server.main"`: exit 0. From `frontend/`: `NODE_PATH=$PWD/node_modules npx tsc --noEmit`: exit 0. `npx tsc && npx vite build --config $S/vite.mc3.config.mts --outDir $S/dist --emptyOutDir`: exit 0, `✓ built in 1.54s` (`$S/build.head.txt`). `hd-bots/frontend/node_modules/.vite` kept its times (`deps` Dec 12 20:23:37, `vitest` Dec 12 16:51:32).

### 7. suite_diff

At `182832912417f986744e6e8371281bc3fbb4ec93` (`$S/after.head`), the run's `run_suite.py` into `$S/after.xml` and `$S/after_direct.txt` (`251 failed, 14464 passed, 205 skipped, 163 xfailed in 324.34s`; the base had 249 failed, 14457 passed), then `suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt` (`$S/suite_diff.txt`):

```
CHANGED  tests.ai.core.test_bench::test_the_same_run_twice_gives_the_same_json_but_for_timing: passed -> failure
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[minecraft]: passed -> failure
NEW      tests.test_minecraft_client_state::test_a_mobs_number_is_what_it_hits_for: passed
NEW      tests.test_minecraft_client_state::test_exposed_targets_are_no_longer_sent: passed
NEW      tests.test_minecraft_client_state::test_oil_counters_are_sent_and_track_infect_damage: passed
NEW      tests.test_minecraft_client_state::test_the_avatars_hit_and_armor_are_sent: passed
NEW      tests.test_minecraft_server_answers::test_a_block_with_no_attack_pending_is_refused: passed
NEW      tests.test_minecraft_server_answers::test_a_summoning_sick_worker_is_refused_with_the_engines_reason: passed
NEW      tests.test_minecraft_server_answers::test_a_tapped_worker_is_refused_as_exhausted: passed
NEW      tests.test_minecraft_server_answers::test_an_avatar_attack_must_name_a_column: passed
NEW      tests.test_minecraft_server_answers::test_an_avatar_mine_answers_mined_and_writes_its_line: passed
15074 base ids, 15083 after, 11 differences
```

The direct-run files did not differ. The nine new ids are this unit's, all passed. The `[minecraft]` recording id is changed on purpose.

`tests/ai/core/test_bench.py::test_the_same_run_twice_gives_the_same_json_but_for_timing` is flaky: rerun twice at `hd-bots` and twice at the head (`$S/rerun.bench.txt`), it passed all four times (`1 passed in 0.85s`, `0.88s`; head `0.88s`, `1.07s`), so it changed between runs of one commit. It is an SCP bench test that runs before every Minecraft test file in the suite's order, and its diff is in an SCP game's `in_play` list; this unit touches no SCP or bench code. It does not count.

### 8. The prompt, line by line

| `prompts/ultra_ai/minecraft.md` now | The code that makes it true |
|---|---|
| `minecraft_biomes` — biome slots per player (3 each, levels 1 to 3). | `STARTING_BIOMES` has three entries (`minecraft.py:33-37`); `BIOME_UPGRADES` tops out at `"level": 3` (`:42-44`) |
| `mode_state` — `oil`, `oil_to_lose` (5), `attack`, `avatar` | `MinecraftModeAdapter.client_fields` (`mc.py:177-186`); `OIL_COUNTERS_TO_LOSE = 5` (`minecraft.py:521`) |
| `MC_PLAY_CARD`: `cell:{x,y}` for a structure or block; a mob, tool or action takes no cell | `play_card` asks for a cell only `if CardType.MC_STRUCTURE in types or CardType.MC_BLOCK in types` (`minecraft.py:304-308`) |
| `MC_AVATAR_ACTION`: `mine` or `explore` with `biome_index`; `attack` with `target_column` (0-2), no `target_id` | `execute_action` (`minecraft_turn.py:205-216`): `kind == "mine"`, `"explore"`, `"attack"`; an attack without a column 0-2 answers "Pick a column to attack"; `mc.py:88-95` sends no `target_id` |
| `MC_EXPLORE_BIOME`: spends the avatar action and costs no material; one level, up to level 3 | `explore_biome` (`minecraft.py:437-460`) calls no `pay_materials` and sets `mc_avatar_action_used = True` (`:452`); "Biome cannot be upgraded further" past level 3 |
| Turn loop 1: your opening hand is already kept: the server never asks an Ultra seat to mulligan | `_get_mulligan_decision` (`session.py:1961-1968`) awaits only seats in `human_players`; step 0.4 |
| Reminder: `MC_EXPLORE_BIOME` (spends the avatar action, no material) | as above |

The `minecraft_mulligan_pending` field line, the mulligan turn-loop step and the `MC_MULLIGAN_DECISION` table row ("Pre-game only") are deleted: an Ultra seat is never asked. The strategy-document pointers (`:14-25`) are left for MC-14.

## Test ids

Deleted: none.

New (all pass at the head): the five in `tests/test_minecraft_server_answers.py` and the four in `tests/test_minecraft_client_state.py`, plus the client tests above (vitest, not in suite_diff).

Changed outcome on purpose: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]` (passed → failed), because this unit changes what the server sends and which log lines it keeps. Not re-recorded and not committed (the wave's integration re-records it on the merged head).

## Recording differences

`python3 -m tests.server.snapshot_recorder minecraft --out $S/minecraft.<step>.json` after step 1, after step 6 and at the head (the head equals step 6, `cmp`). `$S/recdiff.py` walks every path; `$S/logdiff.py` rebuilds each recording's whole game log from its 50-line windows and diffs them.

Base → step 1 (5,854 paths, every one under `snapshots[*].state.game_log`):

- 57 "Human crafted <card>." lines are gone: the recorder plays each hand card with no cell, and the engine refused them, 20 with "A grid cell is required" and 37 with "Not enough materials" (the recorder's stderr at step 1 lists exactly those 57 refusals). At the base each wrote a line. Step 1.
- 1 "Human acted." line (turn 12) is gone from the end snapshot: the human's last block, which ended the game (the human at 3 HP dropped to -12). It was taken, and its line is written when its answer returns, but the recorder cancels a submission when the game loop ends first (`snapshot_recorder.py` `_submit`), so its end snapshot is taken before the line goes in. Before this unit the line was written at the submit. Step 1. In a live match the route's answer to that request carries the line; the final pushed state does not (see "Breaks met").
- No line appears that the base did not have; later entries only shift.

Step 1 → step 6 (408 paths): `minecraft_exposed_targets` is `{}` in all 136 snapshots (272 paths), and `mode_state` holds the four keys in all 136. Step 6.

Nothing else differs.

## Not done

Nothing the brief asked is left undone. Two choices beyond the letter of the brief:

- The board reads `mode_state` itself through the hook file's exported `readMinecraftModeState`, and its `refusal` prop is optional. `SpectatorGameBody.tsx` and `ReplayView.tsx` (not this unit's) render `MCGameBoard` with neither prop; a required prop would have broken `tsc` there. The hook returns `modeState` from the same reader for the end screen.
- `dismissRefusal` is returned by the hook as the brief asks, and nothing calls it yet.

## Breaks met that belong to other units

- `mc.avatar_attack` still takes a bare `target_id` (MC-4, MC-9). Two tests call it with no column to hit the avatar (`tests/test_minecraft_regressions.py:49`, `tests/test_minecraft_interceptors.py:1297`).
- A blocker deals back `get_power`, without the night, pack and lord bonuses an attacker gets (`minecraft.py` `resolve_combat`, the blocker's damage against `_mob_attack_power`). Whether a bonus applies on defense is a rule question (MC-4, MC-10). The block prompt's tooltip says the blocker deals back its power with no attack bonus.
- `exposed_grid_targets` and `mc_human_players` are now read only by the legacy bot (MC-12).
- The client still offers Explore on a level-3 biome, and the day discount after it was used (`minecraft.md` §6 break 2). The engine now says why it refuses. MC-9's legal actions retire the client's copy.
- `declare_attackers` drops an illegal attacker, and `declare_blockers` an illegal block, without a word, when the rest of the declaration is legal (MC-4).
- `_run_human_turn` ends a turn without asking after 200 actions, refused ones included (`minecraft_turn.py:116`).
- `/new-game` Stage 10b (`new-game.md:230-265`) still tells a run to write `subtitle`, `stat` and `pickerStats` into `engineMeta.ts`'s `META`, which since FE-0 holds only `ix`, `completeness` and `leadEngine`, and never asks for the game's `frontend/src/draft/<game>.ts`. A guess from the types, not run: a run that follows it fails `tsc`. Not this unit's lines.
- `tests/test_minecraft_client_state.py:131` reads `minecraft_exposed_targets` to assert it is empty; SRV-3 drops that assertion when it deletes the field (SRV-3, W5).
- A move whose answer arrives after the game ends (the game-ending block or End Turn) has its log line written after the loop's final broadcast, so the last pushed state lacks it; the route's answer carries it (`base.py` `submit_human_action`, SRV-2's contract; the Minecraft log is MC-13's).
- The route answers a taken move with "Action processed", not the engine's message (`routes/match.py`; no unit named).
- The Minecraft log has no line for any bot move, and a block's line reads "Human acted." (MC-13).
