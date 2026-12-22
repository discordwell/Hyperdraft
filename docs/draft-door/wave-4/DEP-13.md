# DEP-13: The medium Depths bot keeps what its Regroup play needs, and plays it

Wave 4. Needs DEP-4 (merged in wave 3). Runs beside DEP-6 (∥, the Depths engine and cards) and DEP-7 (∥, the Depths client and server mode); none of the three touches another's files. Later units that build on it: DEP-10 (wave 6: the port and the planner bot, which replaces every policy in this file) and DEP-11 (wave 7: the swap, which deletes `depths_adapter.py` and the tournament adapter's loop). Plan: `docs/draft-door/PLAN.md` §4.7, row DEP-13; §4.10 items 86 and 87. Brief written 2026-12-13. Every path and line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`); if one has moved at your base, find the code by name.

## Goal

The owner asked for a good bot in every game and for the breaks a player meets to be fixed. Until DEP-11 swaps in the planner bot, the bot a person meets in Depths is this file's medium policy (Hard plays it too). Its second main phase, REGROUP, does nothing in play. DEP-3 gave the adapter a Regroup method and DEP-4 gave it a Regroup policy (the Maneuver rules, then the body the 1.5 ratio skipped), and still the medium bot took a REGROUP action in 0 of 251 Regroup phases of DEP-4's games and in 0 of 56 of the wave-3 verifier's seeded `/bot-game` games.

The cause, measured for this brief (see "What is true now"): the bodies the ratio skips are the decks' finishers, Black Demon X-7 (`{4T,4S}`, Deep Strike, 2 copies) and Fleet Admiral Yamamoto (`{6T,2S}`, Carrier, 1 copy). Torpedo income is 1 a turn, and the Maneuver rules spend every Torpedo each turn (cheap deploys, Battery Reroute's `{2T}`), so the pool never banks the 4 or 6 Torpedo either body needs. Over 20 seeded games, a seat held such a body at the start of 190 of its Maneuvers and could pay for it at 0 of them. So "deploy it at Regroup if affordable" never fires.

This unit makes the Maneuver keep the charges of the skipped body in hand, across turns if it must, so that Regroup can deploy it once the pool holds its cost. It also makes the bot's Exhaust check read what the engine reads.

What a player sees when it is done:

- A medium or hard Deep Strike bot lands Black Demon X-7, and a Carrier bot lands Fleet Admiral Yamamoto, in its second main phase after it has saved for them. Today neither ever reaches the board in bot play (0 of 240 prototype games at the base).
- While it saves, the bot plays only what it can pay for above the saved charges.
- Tournament play (the `/new-set` balance step's adapter) plays Regroup the way the server does.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §1.7 (row Depths: what the new bot will script), §3.1 (the Depths row: "the bot never acts in REGROUP"), §4.2 (all of it, chiefly "Recordings", "A test that fails at the base" and "Tests a deliberate change flips"), §4.7 rows DEP-4, DEP-10, DEP-11 and DEP-13, §4.10 items 86, 87 and 114 (one extra query shifts every later id).
- `docs/draft-door/games/depths.md` §2 (lines 26-32: economy decides tempo; deploy bodies whose hull beats the opponent's best power; keep Sonar to detect the biggest attacker), §3 "Decisions it gets wrong" item 7 (the 1.5 ratio skips Black Demon X-7 and Fleet Admiral Yamamoto). Its line numbers into the code are stale; use this brief's.
- `docs/draft-door/games/depths.play.md` line 180 (a bot that banked 10 and 10 and played nothing).
- Wave-3 reports: `wave-3/reports/DEP-4.md` ("The bot", and "Breaks for other units": the Battery Reroute spending and the Exhaust misread, both filed for DEP-10 and moved here by the plan), and `wave-3/reports/INTEGRATION.md`, section "Closing", subsections "After the verifier" (the 56 Regroup phases and how they were counted) and "Still open for wave 4".
- The wave-3 brief `wave-3/DEP-4.md`, step 7, which built the Regroup policy you extend.
- The code at the base:
  - `src/ai/depths_adapter.py` (1,555 lines): `MEDIUM_DEPLOY_VALUE_RATIO` `:135`; `MAX_ACTIONS_PER_PHASE` `:159`; `_value_ratio` `:254-258`; `_ability_can_activate` `:347-380` (the Exhaust guard `:355-358`); `_ability_cost` `:383-390`; `DepthsAIAdapter.__init__` `:433-444`; `_note_action_call` `:448-461`; `choose_maneuver_action` `:465-473`; `choose_regroup_action` `:475-481`; `_medium_maneuver` `:636-691`; `_medium_regroup` `:693-715`; `_regroup_pick_skipped_body` `:717-728`; `_medium_pick_deploy` `:730-747`; `_medium_pick_activate` `:965-1035`; `_regroup_sonar_reserve` `:1490-1503`.
  - `src/engine/depths.py`: `activate_ability` `:892-951` (the engine's once-per-turn and once-per-game refusals `:929-932`, the counters `:939-945`); `DepthsChargeSystem.can_pay` `:245`; `parse_charge_cost` `:142` and `ChargeCost` `:110-139` (`torpedo`, `sonar`, `hybrid`, `x_pool`).
  - `src/engine/activated.py:51-140` (`ActivatedAbility`: `once_per_game` `:77`, `is_exhaust` `:81`, `once_per_game_used` `:101`, `activations_this_turn` `:98`) and `:369-430` (`register_activated_ability`; `is_exhaust` mirrors `once_per_game`). Read only.
  - `src/engine/depths_turn.py:841-920` (`_run_action_loop`: it calls `choose_maneuver_action` or `choose_regroup_action` once per action, up to `_ACTION_LOOP_CAP` 200, `:105`). Read only.
  - `scripts/new_set/_adapters/depths_tournament_adapter.py:144-161` (the wrapper's `choose_maneuver_action` and `choose_regroup_action`; the second calls the inner Maneuver policy).
  - `tests/test_depths_regroup.py` (DEP-4's four Regroup tests and its `_game`, `_put` and `_server_bot_regroup` helpers, `:26-121`), which must keep passing.
  - `src/server/routes/bot_game.py:447-485` (how `/bot-game` deals Depths decks: a random pick from `SUBS_STARTER_DECKS` through the global `random`, which includes `SUBS_wolfpack_lean`).

## Files you own

- `src/ai/depths_adapter.py`: `_ability_can_activate`, the medium Maneuver and Regroup policy (`_medium_maneuver`, `_medium_regroup`, `_regroup_pick_skipped_body` and any helper you add for them), and the module and method docstrings those changes make false.
- New `tests/test_depths_bot_regroup.py`.
- `scripts/new_set/_adapters/depths_tournament_adapter.py`: only the wrapper's `choose_regroup_action` (`:153-160`). Added by this brief (see "Scope against the plan's row").
- Your report: `docs/draft-door/wave-4/reports/DEP-13.md` (added by the wave-4 checker: the wave's report folder).

## Scope against the plan's row

- **Added: the tournament wrapper's Regroup.** The wrapper answers Regroup with the inner Maneuver policy (`depths_tournament_adapter.py:153-154`, DEP-4's report filed it for DEP-11). Today that only loses Regroup's skipped-body deploy. After this unit the Maneuver keeps charges for that deploy, so a wrapper that never calls `choose_regroup_action` would save them for a play it never makes, and every tournament (the `/new-set` balance step, `tests/test_depths_optimized_decks.py`'s helpers) would misplay Deep Strike and Carrier. The fix is one call: `self.inner.choose_regroup_action(state, player_id)`. No other wave-4 unit touches the file; DEP-11 deletes the loop in wave 7.
- **Decided here, not in the row: what "keeps what a Regroup play needs" means.** The row says the Maneuver keeps it. A prototype settled how (see "What is true now"): keeping only when the body is payable now changes nothing, because it is never payable; keeping across turns lets it land. This brief decides the second, as the medium policy's rule until DEP-10 replaces it. Reverse it only on evidence, and report it.
- **Not done: the bot's other misplays.** `_medium_pick_activate` gives a target only to an ability whose description mentions damage (`:1017-1024`), so a targeted utility ability (Frogman Squad's tap) is chosen with none and refused; the medium bot never chooses a firing band or attack order (`depths.md` §3 items 2 to 6). None is in a served deck's play today (a probe of 60 seeded medium games found 0 refused bot actions; scratch `hd/w4/_plan/dep/probe_refused.py`), and DEP-10 replaces all of it. Report, do not fix.

## Do not touch

- `src/engine/**`, `src/cards/depths/**`, `tests/cards/depths/` and `frontend/src/data/rulesSheets/depths.md`: DEP-6's this wave. DEP-6 changes engine rules the bot meets (deploying below a card's default band costs Sonar; Crush-Dive triggers fire once per Vessel per turn; a scan lasts through the opponent's next turn; Iron Discipline stops a detection). None changes a medium choice in a served deck that this unit's tests set up (the medium bot deploys at the default band); the integration reruns both units' tests on the merged head.
- `src/server/**`, the Depths client and `prompts/ultra_ai/depths.md`: DEP-7's this wave.
- In `src/ai/depths_adapter.py`: the easy policy (`_easy_*`), the three combat policies (`choose_attackers`, `choose_detections`, `choose_interceptors` and their `_medium_*` bodies), `_enumerate_legal_actions`, `_regroup_sonar_reserve`'s rule, the per-phase cap, and the `__init__` RNG (`:436`, which builds `random.Random()` from OS entropy when none is passed; DEP-8 moves Depths' RNG onto the state in wave 5).
- `tests/test_depths_regroup.py` (DEP-4's file, no wave-4 owner): its four tests must pass unchanged. If your change flips one, do not edit it; report it (PLAN §4.2, "Tests a deliberate change flips").
- `tests/server/snapshot_recorder.py`, `tests/test_depths_event_log_unchanged.py` and every fixture: never commit a recording.
- `tests/ai/depths/**`: the 131 puzzle tests must pass unchanged.

## What is true now

Measured for this brief at `aeefe21f6` with headless medium-against-medium games (both seats run the same policy; seat A holds the body's deck; `PYTHONHASHSEED=0`, ids drawn from a seeded `uuid4`, `state.rng_seed` and the global `random` seeded per game). The scripts are in the run's scratch folder (the run's prompt names its full path) under `hd/w4/_plan/dep/`: `probe_regroup.py`, `proto_keep.py` (a monkeypatch prototype, not the build) and its output `proto_keep.out`.

| What | Measured |
|---|---|
| Served Vessels the 1.5 ratio skips | Black Demon X-7 (Deep Strike ×2, ratio 1.25) and Fleet Admiral Yamamoto (Carrier ×1, 1.38). No other in the four served decks. |
| Turns a seat began its Maneuver holding one, over 20 games (Deep Strike and Carrier against two decks each, 5 seeds) | 190 |
| Of those, turns it could pay for the body | 0 |
| Regroup actions, base policy, 240 games (40 seeds × Deep Strike against Wolfpack, Silent Hunter, Carrier; Carrier against Wolfpack, Silent Hunter, Deep Strike) | 0 |
| The same 240 games with the keep-across-turns prototype | Regroup deploys of the body in 4 of the 6 pairings: Deep Strike–Wolfpack 11 (10 games), Deep Strike–Carrier 31 (25), Carrier–Wolfpack 20 (20), Carrier–Silent Hunter 7 (7), Carrier–Deep Strike 24 (24); Deep Strike–Silent Hunter 0 (Silent Hunter's attackers keep the Sonar reserve above what Black Demon X-7 leaves) |
| Seat A's wins out of 40, base → prototype | Deep Strike–Wolfpack 15 → 14; Deep Strike–Silent Hunter 5 → 2; Deep Strike–Carrier 40 → 22 (Carrier now also lands its body); Carrier–Wolfpack 12 → 26; Carrier–Silent Hunter 0 → 5; Carrier–Deep Strike 0 → 22 |
| A second prototype rule, "never activate an ability whose only effect is a gain into a pool already at 10" | No change in any of the 240 games once the keep rule runs, so this brief does not ask for it |
| Refused bot actions in 60 seeded medium games (six pairings, 10 seeds) | 0 |

Forty games per pairing gives an interval of about ±15 points on each win count, so the win changes are a guess at direction, not a measure of strength. The one firm result is the Regroup count.

`_ability_can_activate` (`:355-358`) treats an Exhaust ability as used only when `activations_this_turn > 0`; the engine refuses it by `once_per_game_used` (`depths.py:931-932`). In a Depths game `activations_this_turn` is never reset at a turn change (only `activate_ability` writes it, `depths.py:939-941`), so after a real activation both checks agree. They disagree on an ability whose `once_per_game_used` is true while `activations_this_turn` is 0: the state MTG's activation path leaves at a new turn (`activated.py:843`), and a state a test or the puzzle loader can build. No Depths card has an Exhaust ability today (`git grep -n once_per_game -- src/cards/depths` prints nothing). It is a latent misread, fixed so the bot and the engine read one field.

## Open items the planner gave this unit (reproduce each first)

1. **The medium bot takes no REGROUP action in play** (§4.10 item 86, DEP-4 and the verifier). Reproduce it two ways and keep both outputs:
   - Rerun the verifier's seeded `/bot-game` games at your base. The verifier's script is `hd/w3/_close/verify/bvb.py` in the run's scratch folder (usage in its docstring: `PYTHONHASHSEED=0 PYTHONPATH=<worktree> python3 bvb.py depths 11 <global seed> <out.json>`); copy it into your scratch folder and run it with global seeds 1 and 2. Count, from each event log, the Regroup phases (a `PHASE_START` with phase `regroup` to its `PHASE_END`) and those holding any event between start and end. The verifier counted 35 and 21 phases, none with an event.
   - Rerun `proto_keep.py 40 base` (it imports the adapter from your worktree): 0 Regroup actions in every pairing.
2. **`_ability_can_activate` misreads an Exhaust ability** (§4.10 item 87, DEP-4). At the base, register an ability with `once_per_game=True` on a Depths Vessel (through `make_activated_ability`), set `once_per_game_used = True` and `activations_this_turn = 0`, and show `_ability_can_activate(ability, vessel, state)` returns `True` while `depths.activate_ability` refuses it with "Already used".

## Change

Commit each step on its own. Write each step's regression test first and show it failing at the base.

### Step 0. Record the base

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_depths_regroup.py tests/test_depths_turn_server.py tests/test_depths_bot_game.py tests/test_depths_smoke.py tests/test_subs.py tests/test_depths_optimized_decks.py tests/ai/depths` and keep the output.
2. Record both recordings to scratch: `python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.base.json` and `PYTHONHASHSEED=0 PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <scratch>/events.base.json.gz`. Each must equal its committed fixture.
3. Run `ruff check --select F --output-format concise src/ai/depths_adapter.py scripts/new_set/_adapters/depths_tournament_adapter.py` and keep the counts.
4. Run the measurement of proof 4 at the base and keep its table.

### Step 1. The Exhaust check reads what the engine reads

In `_ability_can_activate` (`:355-358`), an ability with `once_per_game` (or `is_exhaust`) is usable only while `once_per_game_used` is false; drop the `activations_this_turn` read there. Keep the once-per-turn guard as it is (it already reads `last_activation_turn`, as the engine does). Fix the docstring (`:348-352`).

Regression tests (`tests/test_depths_bot_regroup.py`):
- open item 2's ability: `_ability_can_activate` is `False` (base: `True`);
- the same ability with `once_per_game_used = False`: `True` (holds at both);
- a medium seat whose only payable ability is that used Exhaust ability: `_medium_pick_activate(state, seat, vessels)` returns `None` (base: an `ActivateAbility` for it).

### Step 2. The Maneuver keeps the skipped body's charges

1. **The kept body.** Add one helper that returns the skipped Vessel in the seat's hand that Regroup would deploy: among hand Vessels with `_value_ratio < MEDIUM_DEPLOY_VALUE_RATIO`, the one with the most printed hull, ties to the higher printed power (the rule `_regroup_pick_skipped_body` uses, `:727`), whether or not the seat can pay for it now. Read printed characteristics and `parse_charge_cost` only, never `get_power`, `has_ability` or another query: each query builds `Event`s, each `Event` draws an id, and one extra draw shifts every later id and id-ordered tie in a seeded game (§4.10 item 114; DEP-4's report, "The bot").
2. **The Maneuver keeps its charges.** In `_medium_maneuver` (both phase labels), when the seat holds a kept body, the rules see each pool lowered by that body's fixed cost in that pool, `min(pool, cost.torpedo)` from `tc` and `min(pool, cost.sonar)` from `sc`, and the pools are restored in a `finally`, as `_medium_regroup` already does for its Sonar reserve (`:705-715`). So no Maneuver rule spends the body's charges, today or on a later turn, and the pool banks toward it. A body with a hybrid or X cost keeps only its fixed parts (no served body has one).
3. **Regroup plays it first.** In `_medium_regroup`, under the Sonar reserve as today: if the kept body is payable, deploy it (counting the call against the `"regroup"` cap through `_note_action_call`, as the Maneuver rules do); otherwise run the Maneuver rules, which keep its charges; then Done. `_regroup_pick_skipped_body` is then the kept-body helper plus a payability check; fold it in or keep it, your choice.
4. The easy policy, the combat policies and the Maneuver rules' order stay as they are. With no skipped body in hand, every choice is the base's.
5. Update the module docstring (`:1-21`) and `choose_regroup_action`'s (`:476-478`) to say what the medium policy now does.

Regression tests (`tests/test_depths_bot_regroup.py`), built with a two-seat game as `tests/test_depths_regroup.py::_game` and `_put` build one (copy the two helpers; do not import from another test module):
- the Maneuver keeps the charges: a medium seat holding Black Demon X-7 and Coastal Raider (`{2T}`, ratio 2.0), with Battery Reroute on its battlefield and 4T 4S: `choose_maneuver_action` answers `Done()` (base: `DeployVessel` for the Raider), and then `choose_regroup_action` answers `DeployVessel` for Black Demon X-7;
- across turns: the same hand at 3T 4S: `choose_maneuver_action` answers `Done()` (base: the Raider);
- above the kept charges: the same hand at 6T 4S: `choose_maneuver_action` deploys the Raider (2T above the 4T kept), holds at both;
- through the turn manager: a server-wired bot seat, built as `tests/test_depths_regroup.py::_server_bot_regroup` (`:86-117`) builds one, holding Black Demon X-7 and Coastal Raider with 4T 4S: `await tm.phase_maneuver(game, bot)` then `await tm.phase_regroup(game, bot)` leave Black Demon X-7 on the battlefield, and the Regroup phase's events hold its `ZONE_CHANGE` to the battlefield (base: the Raider is deployed in Maneuver and the Demon stays in hand);
- no skipped body, no change: a hand of Coastal Raider and Pack Runner at 4T 0S gives the same Maneuver answer at the base and at your head.

Name the module docstring of the new file after what it guards, as `tests/test_depths_regroup.py`'s does.

### Step 3. The tournament wrapper plays Regroup

In `depths_tournament_adapter.py`, the wrapper's `choose_regroup_action` (`:153`) calls `self.inner.choose_regroup_action(state, player_id)` instead of the Maneuver policy; the rest of the method stays. Proof: `python3 -m pytest -q -p no:cacheprovider tests/test_depths_optimized_decks.py` passes, and a one-game run of the adapter finishes (its CLI is in its docstring, `:18-23`: `--decks SUBS_deep_strike,SUBS_carrier --games 1 --out <scratch>/tournament.json`). No regression test: it is a one-line wiring change of a file DEP-11 deletes.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** Steps 1 and 2. Use PLAN §4.2: `git diff <base>..HEAD -- src/ai/depths_adapter.py | git apply -R`, run `python3 -m pytest -q -p no:cacheprovider tests/test_depths_bot_regroup.py`, then `git checkout -- src/ai/depths_adapter.py`. A run with `PYTHONPATH=<hd-bots>` is not a base run. Paste both runs.
2. **The new file passes twice**: `python3 -m pytest -q -p no:cacheprovider tests/test_depths_bot_regroup.py`.
3. **The Depths tests**: step 0's command. Everything passes. DEP-4's four tests in `tests/test_depths_regroup.py` and the 131 puzzle tests pass unchanged.
4. **The plan's measurement.** At the base and at your head, play the verifier's seeded `/bot-game` games (`bvb.py`, `rng_seed` 11, global seeds 1 and 2) and 20 more (`rng_seed` 11, global seeds 3 to 22). `/bot-game` deals the decks at random, so record each game's two decks. For each game and seat give: its deck; the Regroup phases; the Regroup phases holding an action; the turns it began its Maneuver holding a skipped body; the Regroup phases that began with the kept body payable (pools above the Sonar reserve); the bodies it landed; and the winner. Add a wrapper around `choose_maneuver_action` and `choose_regroup_action` in your copy of the script for the per-turn counts; the Regroup-phase counts come from the event log as in open item 1. The bar, from the plan's row: at your head, every Regroup phase that began with the kept body payable holds an action, in every game. Report the totals at the base and at your head beside each other. If none of the 22 games deals Deep Strike or Carrier to a seat, add global seeds from 23 until four of them do, and say so.
5. **The prototype's pairings, built code**: run `proto_keep.py 40 base` against your head (the script's `base` variant installs no patch, so it plays your built policy) and give its table beside the prototype's `keep` row above. The built rule and the prototype need not match game for game (the prototype is a monkeypatch around the base's methods, and any difference in what runs between two id draws moves later ties); name each pairing whose Regroup deploys or seat-A wins differ by more than 15 from the prototype's row, with the cause if you find one.
6. **Recordings**: both recorded games are Wolfpack against Silent Hunter, and neither deck holds a skipped body, so step 2's rule never applies in them, and no served card has an Exhaust ability. Both recordings must equal step 0's. If either differs, find the cause (an extra query is the likely one) and fix it, or name the difference and its cause and list the recording id as changed on purpose (PLAN §4.2).
7. **Lint**: `ruff check --select F` on each file you edit reports no more findings than at step 0.
8. **`ci_quick`**: `scripts/ci_quick.sh --base <wave base> depths` passes. If it escalates to a full run, show the run green by proof 10, not by its exit code (PLAN §4.2, "Proof words").
9. **The server imports**: `python3 -c "import src.server.main"` exits 0.
10. **suite_diff** (PLAN §2.1), with the `base.xml` and `base_direct.txt` the run's prompt names. Every difference is a new id of yours (passed) or a recording id named under proof 6. Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- With no skipped body in the seat's hand, every medium and hard choice is the base's, in both main phases.
- The easy policy; the attack, detection and interception choices; the Sonar reserve rule (`_regroup_sonar_reserve`); the per-phase cap and its counter; the action dataclasses and their fields, which the turn manager's `_normalise_action` (`depths_turn.py:976-1055`) and the tournament wrapper convert.
- The names other code calls: `DepthsAIAdapter(difficulty, rng)`, `choose_maneuver_action`, `choose_regroup_action`, `choose_attackers`, `choose_detections`, `choose_interceptors`, `MAX_ACTIONS_PER_PHASE`, `MEDIUM_DEPLOY_VALUE_RATIO`. `tests/test_subs.py`, `tests/test_depths_smoke.py`, `tests/test_depths_regroup.py`, `scripts/play/depths_*.py` and the tournament adapter call them.
- **Recordings** (PLAN §4.2): a deliberate change to how a game plays re-records that game's fixture after every difference is checked. Proof 6 expects no difference here. Never pass `--write` and never commit a fixture; DEP-6 and DEP-7 change the Depths recordings this wave, and the integration re-records once on the merged head.

## Not this unit's (report, do not fix)

- The medium bot's targeted utility abilities (chosen with no target and refused), firing band and attack order, and its 1.5 ratio itself: DEP-10.
- `__init__`'s RNG from OS entropy (`:436`): DEP-8.
- `_medium_pick_surface` reads the `bottom_crawler` keyword (`:758-771`, `:790`). DEP-6 gives that keyword its rule this wave (Mines do not trigger on it); the bot's reading stays as it is.
- Anything DEP-6's engine changes make the medium bot do worse (for example a deploy below a card's default band now costs Sonar, which the medium bot never chooses): report it for DEP-10.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names; its code equals `hd-bots` at `aeefe21f6`. Work in your own git worktree. In a sparse checkout, include `src tests scripts docs prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader), and keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Proofs 4 and 5 (about 260 games at about 0.05 s each, twice) are the one batch of games allowed; start no tournament beyond step 3's one game, no ladder and no long-lived process, and never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion. Report it.
- **New test files** are named so that `tests/conftest.py`'s rules give them their game (`tests/test_depths*`), PLAN §4.2.
- **A tool names no generated path** (PLAN §4.2): a comment, docstring or script line you write names no build output or installed folder.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each open item's reproduction at the base.
- Each proof: the command and the last lines of its output; for each regression test, its base run and its head run.
- The policy as built: the kept-body rule (which body, which charges, in which phases), Regroup's order, and the Exhaust check.
- Proof 4's per-game table at the base and at your head, with the totals, and proof 5's pairing table beside the prototype's.
- Every bot choice your change altered in those games, grouped by cause, with one example game and turn each.
- Every test id added, deleted or whose outcome changed, with the reason; every flipped test in a file you do not own, with the expectation it should now hold.
- The recordings: proof 6's result, and each difference with its cause if there is one.
- The keep rule kept or reversed, and the evidence.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each, the items under "Not this unit's" among them.
