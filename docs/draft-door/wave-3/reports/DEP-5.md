# DEP-5 report: a person can fight in Depths, choose their discards, and read true numbers

Branch `hd-w3/DEP-5`, from the wave-3 base `7851c1f6f986837a3fc74d52d7ca87354c597205`. Code head `097428308` (the suite ran there); this report is the commit after it.

## Commits, in order

| Commit | Step | What |
|---|---|---|
| `b278f1261` | 1 | The Flagship is no attacker and no interceptor |
| `85fa9c7d2` | 2 | Depths uses the base game loop and human prompt |
| `e2bcda91e` | 3 | A person attacks with a volley sent from Maneuver |
| `0669995e1` | 4 | A person who could block is asked to detect and intercept |
| `9e5d98bba` | 5 | A person over the hand limit picks the cards to discard |
| `8e1b278fe` | 6 | Each Vessel's current hull and this turn's charge caps are sent |
| `6e41a234f` | 7 | The board stages a volley, answers the defence prompts, drops its false lines |
| `097428308` | 7 | The board test's combat contexts typed for `tsc` (the build type-checks tests) |

## Files changed (added / removed lines, base to code head)

| File | + | − |
|---|---|---|
| `src/engine/depths_combat.py` (the two Flagship checks only) | 5 | 0 |
| `src/engine/depths_turn.py` | 361 | 22 |
| `src/server/modes/depths_mode.py` | 88 | 121 |
| `frontend/src/games/depths.tsx` | 226 | 138 |
| `frontend/src/games/depths.test.tsx` | 276 | 2 |
| `tests/test_depths_human_combat.py` (new) | 643 | 0 |

## Open items, reproduced at the base

1. **The Flagship attacks and intercepts.** `probe_dep5.py` at the base: `Flagship as attacker: (True, 'ok')`, `Flagship as interceptor: True`.
2. **A person cannot attack.** Step 3's tests with `depths_turn.py` reversed: every declaration answers `(False, 'Unknown Depths action')` (for example `assert (False, 'Unkn...epths action') == (True, '1 attacking')` through the session).
3. **A person is never asked to defend.** Step 4's session test with `depths_turn.py` and `depths_mode.py` reversed: `no detection prompt: {'answers': [(True, 'Turn ended'), (False, 'Unknown Depths action'), (False, 'Unknown Depths action')], 'at_detection': {}, 'at_interception': {}, 'hull_lost': 3, ...}`. No prompt, `depths_combat` is `{}`, the Flagship takes 3.
4. **No discard choice.** Step 5's session test reversed: `no choice; the engine discarded hand positions [8, 9] of 0-9` (the two newest).
5. **The copied loop.** `grep -n "async def run_game_loop\|async def get_human_action\|_depths_consecutive_timeouts" src/server/modes/depths_mode.py` at the base: `:67`, `:104`, and the counter at `:128`, `:132`, `:133`, `:135`. `git grep -n _depths_ending_turn -- src tests` prints nothing (exit 1): DEP-3 already deleted the auto-forward, so nothing was kept.
6. **Toughness sent printed.** Step 6's test reversed: `turn 3: toughness 1 (printed 1)` for a Coastal Raider given +0/+1.
7. **`tc_max`/`sc_max` read 10.** Same run: `caps {...: (10, 10), ...: (10, 10)}` at turn 3.
8. **The board's false lines.** The step-7 vitest on the base board: the pills test finds 2 of 4 `/ 3` (the bot's pills read `/ 51` on turn 51), and the Sonar section's "untargetable until pinged" and the `fleet n + flag` chip render.
9. **The board's fields are not read.** At the base `depths_mode.py:207-223` read a detection only from `attackers` then `targets`, and interceptors only from `attackers`; `useDepthsGame.ts:65-66` sends `detect_targets` and `interceptors`. Now both are read first (step 2); the session defence test sends exactly the hook's fields and passes.

## Proofs

Each run from the worktree root with `PYTHONPATH=.`. Base runs reverse only the step's source files (`git diff 7851c1f6f..HEAD -- <files> | git apply -R`, run, `git checkout -- <files>`, `git status` clean after each). Full logs are in the run's scratch folder `hd/w3/DEP-5/` (`step<N>.head.txt`, `step<N>.base.txt`).

1. **Regression tests fail at the base, pass at the head.**

   | Step | Source reversed | Head | Base |
   |---|---|---|---|
   | 1 | `depths_combat.py` | `3 passed` | `3 failed` |
   | 3 | `depths_turn.py` | `11 passed` | `7 failed, 4 passed` (the 4: step 1's three, whose source is not reversed, and "an End in Maneuver is no attack", a must-not-change guard) |
   | 4 | `depths_turn.py`, `depths_mode.py` (`-k "defend or detect or intercept or prompt or asks"`) | `9 passed` | `5 failed, 4 passed` (the 4: step 1's interceptor test and the three "no prompt opens" guards, which hold at the base too) |
   | 5 | `depths_turn.py`, `depths_mode.py` (`-k discard`) | `3 passed` | `3 failed` |
   | 6 | `depths_mode.py` (`-k client_state`) | `1 passed` (`turn 3: toughness 2 (printed 1), caps (3, 3) both seats`) | `1 failed` (`toughness 1`, caps `(10, 10)`) |
   | 7 | `frontend/src/games/depths.tsx`, vitest | `11 passed` | `6 failed, 5 passed` (the 5 are the file's earlier art and band-header tests) |

2. **The new file, twice:** `python3 -m pytest -q -p no:cacheprovider tests/test_depths_human_combat.py` → `23 passed` and `23 passed` (times under "Suite").
3. **One loop:** `grep -n "async def run_game_loop\|async def get_human_action\|_depths_consecutive_timeouts\|_pending_action_future" src/server/modes/depths_mode.py` prints nothing (exit 1); `_action_processed_event` is read only by the choice wait (`:91-93`). `git grep -n "_depths_consecutive_timeouts" HEAD -- src tests scripts` prints one line, `tests/test_mode_adapter_dead_llm.py:116`, the old row of a file this unit does not own; once the integration applies the row below, only the kept id string remains.
4. **The Depths tests:** `python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/test_mode_adapter_dead_llm.py tests/server/test_client_state_fixes.py` → `2 failed, 256 passed`. The 2 are the Depths cases of `test_consecutive_timeouts_finish_match` and `test_streak_resets_when_action_arrives` (step 2.4). The scratch copy with the replacement row, run from the worktree root (`python3 -m pytest -p no:cacheprovider -c pytest.ini --rootdir=. <scratch>/test_mode_adapter_dead_llm_dep5.py -v`): `24 passed`, the four Depths ids unchanged (`...[depths-DepthsModeAdapter-_depths_consecutive_timeouts-DEPTHS_END_TURN-DEPTHS] PASSED`). `tests/ai/depths`: `131 passed`. `tests/test_depths_turn_server.py`: `6 passed`.
5. **Bot games unchanged:** the event-log recording (`PYTHONHASHSEED=0 python3 tests/test_depths_event_log_unchanged.py --out <scratch>/events.<step>.json.gz`) equals the fixture at step 0 and at every step to the head (`0 differing paths` each time). Step 1 changed no bot choice: the seeded medium game never put its Flagship into an attack or an interception.
6. **The client** (from `frontend/`, `node_modules` linked to hd-bots' packages, not committed; a scratch config `vitest.dep5.config.ts` that spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir`): `npx vitest run --config <scratch config> src/games/depths.test.tsx src/components/actions/ChoiceModal.test.tsx` → `Test Files 2 passed (2)`, `Tests 15 passed (15)`. `npx tsc --noEmit` → exit 0. `npm run build -- --outDir <scratch>/dist --emptyOutDir` → exit 0, `✓ built in 2.09s` (output kept out of the worktree). `hd-bots/frontend/node_modules/.vite`: the mtimes of all 34 entries are the same before and after (`diff` empty).
7. **`ci_quick`:** `scripts/ci_quick.sh --base 7851c1f6f986837a3fc74d52d7ca87354c597205 depths` → exit 0: `227 passed in 7.35s`, `Frontend changed — running vitest and the build... OK`, `ci_quick: depths passed.` Its frontend step sets no cache dir, so for this run `frontend/node_modules` was a folder of links to each hd-bots package except `.vite` (not `npm install`); hd-bots' `.vite` mtimes were the same after. Its `frontend/dist` was deleted after.
8. **The server imports:** `python3 -c "import src.server.main"` → exit 0.
9. **suite_diff:** see "Suite".

## The answer contract as built

All four prompts are answered through `POST /action` (`session.handle_action` → `DepthsModeAdapter.handle_action` → the base `submit_human_action`), except the discard, which is answered through `POST /choice`. The engine's `(ok, reason)` comes back; a refused answer writes no log line and the same prompt opens again.

| Prompt | When | Answer | Passed by | A refusal |
|---|---|---|---|---|
| Attack | your Maneuver (any main-phase prompt in Maneuver) | `DEPTHS_DECLARE_ATTACKERS`, `attackers: [{attacker_id, target_id, firing_band}]`; a player id as `target_id` means that player's Flagship; no `firing_band` fires from the target's band when it is at or above the Vessel's, else from the Vessel's. Valid (empty too) → `(True, "2 attacking")` / `(True, "No attack")`, Maneuver ends, ENGAGEMENT declares it | End (ends the turn, no attack) | `Human Flagship: The Flagship does not attack`; `Coastal Raider: firing depth deeper than vessel depth`; `<Vessel>: named twice`; `<Vessel>: not your Vessel`; `<Vessel>: DEPTH9 is not a band`; in Regroup `This turn's attack is over` |
| Detection | the other seat attacked, you are in `defence_prompt_seats`, and some undetected attacker that one of your Vessels could then intercept costs no more than your Sonar | `DEPTHS_DETECT`, `detect_targets: [attacker ids]` (or the Ultra shape `attackers: [{attacker_id}]`, or `targets` rows); each priced at `detection_cost`; → `(True, "1 detected")` / `(True, "No detection")` | End, the prompt's 300 s timeout answer (`(True, "No detection")`) | `Needs 3S, you have 2S`; `<id>: not attacking`; any other action: `Choose which attackers to detect first` |
| Interception | after detection, when some detected attacker has a legal interceptor (`can_intercept`) | `DEPTHS_DECLARE_INTERCEPTORS`, `interceptors: [{attacker_id, interceptor_id}]` (or the Ultra shape in `attackers`); → `(True, "1 intercepting")` / `(True, "No interception")` | End (timeout) | `Human Flagship: cannot intercept Coastal Raider`; `Surface Skirmisher: named twice`; `Coastal Raider: intercepted twice`; `Coastal Raider: not detected`; `<id>: not your Vessel`; any other action: `Choose your interceptors first` |
| Discard | your Surface with more than 8 cards and the server's `human_choice_handler` wired | `POST /choice` with exactly the excess ids among the hand | the 300 s timeout answers the first options, which are the newest cards (what the engine discarded before) | the shared `submit_choice` validation: `Must choose at least 2 option(s)`, `Invalid choice: <id>`; the choice stays open |

`handle_action` still refuses anything but the two defence types from the seat that is not active (`Not your turn`), so a person's End at a defence prompt is refused there; only the timeout's End reaches the engine.

## The combat context as built

`state.depths_combat_context`, which `client_fields` sends as `depths_combat`:

- `phase`: `detection_resolution` or `declare_interceptors`; `attacking_player`; `defending_player`;
- `attackers`: one row per accepted attacker: `attacker_id`, `target_id` (an object id; the Flagship's for an attack on the player), `firing_band` (a band name), `power` (`get_power` now), `detected`, `cost` (`detection_cost` now, 0 once detected), `interceptors` (the defender's Vessel ids that can intercept it; at the detection prompt, as if it were detected, every check of `can_intercept` but detection);
- `legal_interceptors`: the union of the rows' `interceptors`.

It is set before each prompt opens (rebuilt for the interception prompt after detection resolves) and set to `{}` when ENGAGEMENT ends, by a `finally` around the phase, so also when the game ends during a prompt.

## The choice wait as built

- Hook: `DepthsTurnManager.human_choice_handler`, an async `(player_id, state) -> None`, wired by `DepthsModeAdapter.setup_game` under the same condition as `human_action_handler` (people or Ultra seats). `_discard_to_hand_limit` pushes one `PendingChoice(choice_type="discard", min_choices = max_choices = excess, options newest first as {"id", "label": name}, callback_data["handler"] records the selection and returns [])`, awaits the hook, pops the choice if it is still pending, and discards the picks with the same `ZONE_CHANGE`; a short or missing selection tops up from the newest cards.
- Session fields: `DepthsModeAdapter.get_human_choice` sets and clears `session._action_processed_event` (the End Turn that reached Surface returns at once: 0.05 s in the test), then sets `session._pending_choice_future`, `_pending_choice_player_id` and `_pending_choice_id`, so `session.handle_choice`, `POST /choice` and the recorder answer it unchanged; it broadcasts the state and waits.
- Timeout: after `HUMAN_ACTION_TIMEOUT_S` it submits the first `min_choices` option ids through `session.game.submit_choice` (the newest cards).
- Game over during the wait: `finish_match` cancels the future; the wait returns quietly (a cancellation of the game loop's own task still propagates, read from `asyncio.current_task().cancelling()`), the engine tops up from the newest cards, and the fields are cleared if they still name this choice. The test: the loop ends with no exception, `_pending_choice_future` and `state.pending_choice` are both `None`, 2 cards discarded.

## Recordings

Recorded to scratch after every step (client state with `python3 -m tests.server.snapshot_recorder depths --out`, events as above); every differing path compared, grouped (`cmp.py`), and the client-state ones aligned by inserted points (`aligned.py`).

- **Step 1:** none in either (no medium-bot Flagship attack or interception in the seeded game).
- **Step 2:** none.
- **Step 3:** none (the recorder's human never attacks).
- **Step 4:** client state only. 7 decision points inserted, one at each bot attack the human could have blocked (turns 6, 8, 10, 12, 14, 16, 18, the bot's COMBAT), with `depths_combat` set, for example `{"phase": "detection_resolution", "attacking_player": "#4", "defending_player": "#2", "attackers": [{"attacker_id": "#12", "target_id": "#3", "firing_band": "PERISCOPE", "power": 2, "detected": false, "cost": 3, "interceptors": ["#8"]}], "legal_interceptors": ["#8"]}`. The recorder answers `DEPTHS_DETECT` with nothing: `(True, "No detection")`, logged as "Human resolved detection."; no interception prompt follows. Paired with the base's snapshots, everything else is equal except id renumbering in `hand`, `battlefield` and `graveyard` (equal with ids blanked: 100 of 100 pairs) and the log's extra lines (equal with the `depths_detect` lines removed). The inserted points use 7 of the recorder's 80 (`MAX_POINTS`), so the recording now stops at turn 19, before the game's end at turn 20: the base recording's `end` snapshot drops out (164 snapshots → 162). The constructed `combat_context` point is taken at that earlier state.
- **Step 5:** none (the recorder's human deploys every card it can, so it is never over 8 at Surface within the recorded points).
- **Step 6:** `tc_max` and `sc_max` of both seats: 304 paths, 76 snapshots × 4, from 10 to the turn's cap (1 on turn 1 up to 10). No `toughness` change: nothing changed a Vessel's hull in the seeded game.
- **Step 7:** client only.

Recording ids changed on purpose: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]`. `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture` is unchanged and passes. No fixture was written.

## Tests your change flips

- `tests/test_mode_adapter_dead_llm.py::test_consecutive_timeouts_finish_match[depths-DepthsModeAdapter-_depths_consecutive_timeouts-DEPTHS_END_TURN-DEPTHS]` and `::test_streak_resets_when_action_arrives[...same id...]` (SCP-4's file this wave), commit `85fa9c7d2`: they read `session._depths_consecutive_timeouts`, which the base prompt replaces with `session._consecutive_timeouts`. The integration replaces line 116,

  `    ("depths", DepthsModeAdapter, "_depths_consecutive_timeouts", "DEPTHS_END_TURN", "DEPTHS"),`

  with

  `    pytest.param("depths", DepthsModeAdapter, "_consecutive_timeouts", "DEPTHS_END_TURN", "DEPTHS", id="depths-DepthsModeAdapter-_depths_consecutive_timeouts-DEPTHS_END_TURN-DEPTHS"),`

  which keeps all four Depths ids (scratch copy: `24 passed`).
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]`: changed on purpose (Recordings). The integration re-records once on the merged head.

## Design calls

- **The attack is sent from Maneuver** (the brief's): it is the only way a request ends Maneuver without ending the turn, and the Ultra prompt already sends it there. An empty declaration ends Maneuver with "No attack". The board's Fire is disabled with nothing staged, so a person who does not attack uses End; Regroup then offers nothing Maneuver did not.
- **Prompts open only when a block is possible** (the brief's): detection only when some undetected attacker that one of your Vessels could then intercept is affordable; interception only when a detected attacker has a legal interceptor. The detection row's `interceptors` are the ones that could intercept once it is detected, so the board can show why detecting is worth it.
- **Which seats are asked:** `defence_prompt_seats = set(session.human_players)`; a seat is asked when it is in the set, is not a bot and a human handler is wired. I did not also require the attacker to be a bot (the brief's wording): nothing in the prompt depends on it, and a person attacked by another person or by an Ultra seat should defend too. An Ultra seat is never in the set and defends as before (no detection, no interception).
- **A person's answers are checked for ownership:** `_validate_attacker` and `can_intercept` do not check whose Vessel it is, so `_volley` refuses another seat's Vessel as an attacker and `_read_interception` refuses another seat's Vessel as an interceptor (`<name>: not your Vessel`).
- **Discard options newest first:** so the server's timeout answer and the recorder's first-options answer discard exactly what the engine discarded before people were asked.
- **Refusal reasons** read `<name>: <reason>`; the reasons that come from `_validate_attacker` keep its engine wording (`vessel is tapped`, `summoning sick`), which this unit does not own.
- **The board:** the volley sits where the Sonar section was; clicking another target for a staged Vessel replaces its row; band choices run from SURFACE down to the Vessel's band. The detection and interception panels lost their advice sentences (titles and rows only). The `ChoiceModal` opens only for your own `discard` choice. A pill with no `tc_max`/`sc_max` shows no maximum, never 10 or the turn number.
- **Vitest "fleet" check:** the brief's "none of `fleet` renders" is read as the chip (`/fleet \d/`): the headers "Hostile Fleet" and "Your Fleet" are not the chip and are not this unit's.
- **Turn 3:** the step-6 test reads the caps at the human's second prompt, which with seed 7 is turn 3 (it asserts turn 3 or 4, whichever seat order the seed gives).

## Not done

- The replacement row in `tests/test_mode_adapter_dead_llm.py` is not applied (SCP-4's file; the integration applies it).
- No recording re-recorded and no fixture written, as briefed.
- Proof 3's second grep still prints the old row at `tests/test_mode_adapter_dead_llm.py:116` until the integration applies the row.

## Breaks met that belong to another unit

- Integration / recorder owner (SCP-4 this wave): the Depths recording now reaches `MAX_POINTS = 80` at turn 19, so its `end` snapshot (game over at turn 20) is no longer recorded; raising the cap for Depths by about 8 points would keep the end covered.
- SRV-3: `game.ts`'s `depths_combat` type (`:456-462`) lacks `power`, `detected`, `cost` and `interceptors`; the board casts to its own `DepthsCombatPrompt`, and the board test casts through one helper.
- §7 `types.py` list: `GameState.depths_combat` (`types.py:1658-1662`) is declared and read by nothing; the context lives in `depths_combat_context`.
- Next owner of `prompts/ultra_ai/depths.md`: its table says `DEPTHS_DECLARE_ATTACKERS` is an ENGAGEMENT action; it is now sent from Maneuver and ends Maneuver (loop step 5 already does that). Its agent exits when it is not the active seat, so it is not asked to defend (`defence_prompt_seats` excludes it); asking it needs the agent to stay for a pending prompt.
- DEP-9: the phase label `PRECOMBAT_MAIN`; the standing sentences "Click one of your vessels…", "Click an enemy Vessel or the enemy Flagship to fire.", "Your turn — deploy / dive / engage.", "No active Doctrines."; the end screen; the move log lines kept from `_add_log` ("Human resolved detection." is now logged at each answered detection prompt); the engine-worded attack refusals (`vessel is tapped`).
- DEP-7: every card plays as a Vessel, no ability button, "Free" costs; `useDepthsGame.ts`'s `canIntercept` (ignores summoning sickness) is no longer read by the board, which uses the server's lists, and can go.
- DEP-8: two `DepthsCombatManager`s per game once DEP-4 lands; the attacker and interceptor ownership checks live in `_volley` and `_read_interception`, not in `_validate_attacker` / `can_intercept`, which bots and the puzzle loader call (one legal-actions function would hold them); the global `random` calls in `depths_turn.py` stay.
- No owner named: `src/engine/depths_combat.py:27` imports `DETECTION_DIFFICULTY` unused (ruff F401 at the base too; this unit owns only the two Flagship checks there).

## Suite

At code head `097428308c5b75be79e8e630d06a454acc859cc7` (`after.head`), with the run's own commands:

```
python3 <scratch>/hd/base3/run_suite.py <worktree> <scratch>/hd/w3/DEP-5 after
python3 <scratch>/hd/base3/suite_diff.py <base3>/base.xml <DEP-5>/after.xml --deleted --direct <base3>/base_direct.txt <DEP-5>/after_direct.txt
```

The suite: `252 failed, 14477 passed, 205 skipped, 163 xfailed, 51 warnings in 640.25s (0:10:40)`; every one of the 252 failures has the same outcome at the base. `suite_diff`: `15074 base ids, 15097 after, 26 differences` (exit 1, for these differences only):

- 23 `NEW ... tests.test_depths_human_combat::<each test>: passed`, this unit's file.
- `CHANGED tests.test_mode_adapter_dead_llm::test_consecutive_timeouts_finish_match[depths-...]: passed -> failure` and `::test_streak_resets_when_action_arrives[depths-...]: passed -> failure`: under "Tests your change flips".
- `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[depths]: passed -> failure`: the recording id, changed on purpose.

The direct-run files exit as at the base (`after_direct.txt` equals `base_direct.txt`). No other id differs, so no flaky reruns were needed. Tests deleted: none.

The new file run twice after the suite: `23 passed in 2.96s`, `23 passed in 2.65s`. The End Turn time bound (`< 1 s`) never missed: 0.05 s in the logged run.

## A gap left open

The turn manager reads a person's answer ids as dictionary keys. The board and the Ultra prompt send strings, but `PlayerActionRequest.attackers` and `interceptors` are `list[dict]` with untyped values, so a hand-made request whose `attacker_id` is a list would raise inside the game loop. Not a break a person meets through the board; a boundary check in `depths_mode.handle_action` (ids as strings) would close it, for DEP-7, the next owner of `depths_mode.py`.
