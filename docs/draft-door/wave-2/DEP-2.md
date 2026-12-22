# DEP-2: Depths rules in the engine and combat

Wave 2. Needs DEP-1 (merged at the wave base). Runs beside DEP-3, which owns `depths_turn.py`, `depths_mode.py` and `depths_adapter.py` this wave. Later units that need it: DEP-4 (W3, the next owner of `depths.py`), DEP-6, DEP-12 (the wiki replaces the rules sheet). Plan: `docs/draft-door/PLAN.md` §4.7, row DEP-2. Brief written 2026-12-13.

## Goal

The owner asked for normal mechanics that work as printed, and for what happens in a game to be clear. In Depths four rules are wrong or stated wrong today. This unit makes the engine follow one set of rules and makes the `?` sheet state them:

- **One detection price.** `depths.py` and `depths_combat.py` each hold a detection table, and they disagree on PERISCOPE (0 against 1). The client holds a third copy. It agrees with `depths.py`, so the board labels and prices a PERISCOPE ping 1 Sonar below what combat charges. After this unit there is one table, combat's, and detecting costs 1, 2, 2, 3 and 4 Sonar from SURFACE to CRUSH (+1 for silent running), in the engine, in `depths.detection_cost` and on the board's band headers.
- **The fleet-wipe loss is live.** "Lose when you have no Vessel in play, hand or deck" cannot fire today, because `count_vessels` counts the Flagship. After this unit the Flagship does not count, so a player with nothing left but a Flagship loses.
- **Wolfpack counts the whole attack.** Each attacker's trigger fires as it is declared and sees only the attackers declared before it. Three Pack Runners get +0, +1 and +1, and a Pack Leader declared first pumps nobody. After this unit every attacker is declared before any attack trigger fires.
- **A refused payment says what is short.** Every handler says "Cannot pay … cost". After this unit it says "Needs 2T, you have 1T". DEP-3 carries the reason to the player in the same wave.
- **The `?` sheet is true.** Today it says a fleet wipe wins, that oxygen ticks down and that a depth charge fired at Mid "can't reach Crush at all". It also leaves out the empty-deck loss that decided a play-note game. After this unit it states the rules as the merged wave-2 head runs them, and a test ties its numbers to the engine's constants.

The plan also gives this unit `DepthsModeAdapter.create_combat_manager`. That part cannot land this wave; see "Not this unit's" below.

## Read first

- PLAN §3.1 (the Depths row), §3.6 (Depths: deck-out stays a loss and is shown), §4.2 (Recordings; A test that fails at the base; Machine), §4.3, §4.7 (rows DEP-2 to DEP-6), §4.8 (the rows for DEP-2 and the `depths.md` correction).
- `docs/draft-door/games/depths.md` §1 items 4-6, §2 ("Wolfpack N depends on declaration order"), §5 (the second detection table, the fleet-wipe loss, `:1334-1346` factory fallbacks), §7 units 2 and 5. The line numbers there predate wave 1; use the ones below.
- `docs/draft-door/games/depths.play.md` breaks 4 (the empty-deck loss nobody was told about), 9 ("PING +0S" at PERISCOPE) and 11 (the false rules sheet).
- `docs/draft-door/wave-1/reports/DEP-1.md` (Breaks: the combat-manager factory), and the Depths section of `wave-1/reports/INTEGRATION.md`.
- The code, at the wave base:
  - `src/engine/depths.py`: `DETECTION_DIFFICULTY` `:84-92`; `DepthsChargeSystem` `:212-360` (`can_pay` `:245`, `_can_pay_parsed` `:249-274`, `pay_cost` `:276-312`); `count_vessels` `:449-454`; `detection_cost` `:482-484`; the six cost refusals at `:597-598` (deploy), `:649-650` (dive), `:731-732` (mine), `:772-773` (attach), `:816-817` (cast), `:894-895` (activate); the mode adapter `:1284-1431` (factories `:1329-1346`, `check_loss` `:1396-1412`).
  - `src/engine/depths_combat.py`: `DETECTION_DIFFICULTY` `:84-92`; `detection_cost` `:143-162`; `declare_attackers` `:475-517`; `__all__` `:919-934`.
  - `src/cards/depths/submarine_fleet/wolfpack.py:98-135` (`_attacking_allied_submarines` counts allies whose `state.attacking` is set when the trigger runs).
  - `frontend/src/games/depths.tsx:68-75` (`DETECT_DIFFICULTY`, used for the band header at `:432` and the ping batch at `:846`, `:860`); `frontend/src/games/depths.test.tsx` (fixture builders).
  - `frontend/src/data/rulesSheets/depths.md`, and `frontend/src/data/rulesSheets/minecraft.md` with its test as the model of a sheet rewritten from the engine (MC-0).

## Files you own

- `src/engine/depths.py`
- `src/engine/depths_combat.py`
- `frontend/src/data/rulesSheets/depths.md`
- new `tests/test_depths_rules.py`
- `frontend/src/games/depths.tsx`, only the `DETECT_DIFFICULTY` literal at `:69-75`. The plan's row does not list this file, but its "PERISCOPE costs 1 everywhere" covers the client's copy, and no other wave-2 unit owns the file
- `frontend/src/games/depths.test.tsx`, one new case

## Do not touch

- `src/engine/depths_turn.py`, `src/server/modes/depths_mode.py`, `src/ai/depths_adapter.py`: DEP-3's this wave.
- `src/server/session.py`, `src/server/models.py`, `frontend/src/types/game.ts`: SRV-2's.
- `src/engine/types.py` (no unit edits it) and `src/engine/__init__.py` (no owner this wave). It re-exports `depths.detection_cost` and `count_vessels` by name (`:119-137`, `:252-254`), so both names stay.
- The Depths cards (`src/cards/depths/**`, DEP-4 onward), every other Depths frontend file (DEP-7, DEP-9), `scripts/new_set/_adapters/depths_tournament_adapter.py` (DEP-11).
- The `except TypeError` fallbacks inside `cast_spell` (`depths.py:839-846`) and `activate_ability` (`:901-907`). DEP-4 reworks activated abilities on that path.
- Do not rename or change the signature of anything DEP-3 and the bot call: `parse_charge_cost`, `DepthsChargeSystem.{can_pay,pay_cost,add_charges,cap_for_turn}`, `depths.detection_cost`, `count_vessels`, `depths_combat.{detection_cost,can_intercept,DEFAULT_INTERCEPT_RANGE,REACH_INTERCEPT_RANGE,AttackerSpec,BlockerSpec}`, the `DepthsCombatManager` step methods, and every handler's `(ok, message, events)` return.

## Open items the planner gave this unit (reproduce each first)

The brief writer reproduced all four at the wave base with `<run-scratch>/hd/w2/_plan/dep/probe_dep2.py`, where `<run-scratch>` is the run's scratch folder, whose path the run's prompt gives. Run it from the repo root with the reader's probe folder as its argument: `python3 <run-scratch>/hd/w2/_plan/dep/probe_dep2.py <run-scratch>/hd/depths`. It also prints the reader's other probes. Among its output:

```
[wolfpack] 3x Pack Runner (Wolfpack 1: +1 power) power after declare, in order: [2, 3, 3]
[wolfpack] Pack Leader declared first with 2 cubs -> powers [3, 2, 2]
[scuttle] no cards but Flagship: count_vessels=1 check_loss=False
[detect] depths.detection_cost: {'SURFACE': 1, 'PERISCOPE': 1, 'MID': 2, 'DEEP': 3, 'CRUSH': 4}
[detect] combat table: {'SURFACE': 1, 'PERISCOPE': 2, 'MID': 2, 'DEEP': 3, 'CRUSH': 4}
[factory] game.combat_manager: src.engine.combat CombatManager
```

1. **The rules sheet is false** (FE-0, INTEGRATION.md). Read it against the engine before rewriting.
2. **`create_combat_manager` falls back to MTG's `CombatManager`** (DEP-1). `depths.py:1334-1339` calls `DepthsCombatManager(state)`. The constructor takes no argument (`depths_combat.py:452`), so the call raises `TypeError` and the `except Exception` returns the base manager. Reproduced above. What this unit does with it is step 6.

## Change

Commit each step on its own. The tests of step 1 come first.

1. **Tests, failing at the base.** Write `tests/test_depths_rules.py` (Proof lists the cases). Build games the way `tests/test_depths_bot_imports.py:41-63` does (`_two_seat_game`, `_put`), or the way the probe does. Commit them with the first fix they cover, and show each failing at the base (§4.2's reverse-apply method).

2. **One detection table.**
   - Keep the table in `depths.py`, where the other rules constants live and which `depths_combat.py` already imports. Give it combat's values: PERISCOPE becomes 1, so the costs are 1, 2, 2, 3 and 4.
   - Delete the literal at `depths_combat.py:84-92` and import the table from `.depths`. Drop `"DETECTION_DIFFICULTY"` from combat's `__all__` (`:923`): nothing imports it from there.
   - `depths_combat.detection_cost(vessel, state)` gets its base cost from `depths.detection_cost(band)`, then adds 1 for silent running. One formula. Import it under a local name so the two `detection_cost`s do not shadow each other.
   - Fix the comment at `depths.py:84-85` so it says what the table is now.
   - In the client, set `PERISCOPE: 1` in `DETECT_DIFFICULTY` (`frontend/src/games/depths.tsx:71`). Change nothing else in that file. The header then reads "ping +1S", and the ping batch prices a PERISCOPE target at 2, as combat charges.
   - Combat's own table already had PERISCOPE at 1, so no game plays differently.

3. **The Flagship is not a Vessel for the fleet-wipe loss.**
   - `count_vessels` (`depths.py:449-454`) leaves out the player's Flagship. Use the same test the dive and surface handlers use (`"Flagship" in obj.characteristics.subtypes`).
   - Fix its docstring, and the `check_loss` docstring and the "Hooks overridden" line that call this the scuttle loss (`:1300`, `:1396-1402`).
   - `all_vessels` keeps counting the Flagship. Its callers want every Vessel.

4. **Attack triggers see the whole attack.** `DepthsCombatManager.declare_attackers` (`depths_combat.py:475-517`) runs two passes:
   - Pass 1 validates each spec in order, then taps the accepted attacker and sets its `attacking` flag. A spec that names an attacker already accepted fails as "vessel is tapped", as now.
   - Pass 2 emits one `ATTACK_DECLARED` per accepted attacker, in declaration order, with the same payload as now.
   - Return the same `(ok, message, accepted)`.
   - Every trigger that counts attacking allies now counts every attacker: the eight callers of `_attacking_allied_submarines` in `wolfpack.py` (`:251` to `:530`; Sea Wolf Scout, Pack Runner, Pack Leader U-99, Echo Repeater and Admiral Dönitz among them) and the ABYS pack mechanic (`src/cards/depths/abyssal_expanse/_mechanics.py:319-333`). Wolfpack games now play differently on purpose.

5. **A cost refusal names the shortfall.**
   - Add one method to `DepthsChargeSystem`: `shortfall(player_id, cost_str, x=0) -> str | None`. It returns `None` when the cost is payable, and otherwise `"Needs <cost>, you have <pools>"`.
   - `<cost>` lists the cost's parts in the order T, S, either-pool, as `2T`, `1S`, `2 T or S`, joined by single spaces.
   - `<pools>` names the pools the cost draws on: `1T` for a Torpedo-only cost, `0S` for a Sonar-only cost, otherwise `1T 0S`.
   - The six refusals listed under Read first return it in place of their "Cannot pay … cost" strings. Examples: `Needs 2T, you have 1T`; `Needs 1S, you have 0S` (a dive); `Needs 1T 1S, you have 1T 0S`.
   - Nothing else about payment changes. DEP-3 passes this text to the client this wave. The plan's DEP-3 proof quotes this wording, and only this file can produce it.

6. **The combat-manager factory, the part that can land now.**
   - Delete the `create_combat_manager` override (`depths.py:1334-1339`) and the "Agent 2 / Agent 3 / Agent 4" comment above it (`:1329-1332`).
   - Make `create_turn_manager` return `DepthsTurnManager(state)` with no `try/except` (`:1341-1346`).
   - `game.combat_manager` then comes from the base factory: the same MTG `CombatManager` as today, with no `TypeError` caught along the way.
   - Add one sentence to the class docstring, in place of the factory comment. It says that the turn manager runs combat on its own `DepthsCombatManager`, and that `game.combat_manager` stays the base manager because the server reads MTG combat state from it.
   - Why the plan's "`game.combat_manager` is a `DepthsCombatManager`" does not land here:
     - `GameSession.get_client_state` reads `self.game.combat_manager.combat_state` whenever the phase is COMBAT (`src/server/session.py:565-578`, SRV-2's file this wave).
     - A Depths game ends in ENGAGEMENT, which is COMBAT. The recording's end snapshot (point 57) is one.
     - With `DepthsCombatManager()` wired in, the Depths recorder dies at the end of the game with `AttributeError: 'DepthsCombatManager' object has no attribute 'combat_state'`, raised from `session.py:568`. The probe is `<run-scratch>/hd/w2/_plan/dep/probe_combat_mgr.py`, run as `PYTHONHASHSEED=0 python3 <probe> <repo root> patch`.
     - With that one read satisfied, all 118 Depths snapshots are identical to the fixture. The probe is `<run-scratch>/hd/w2/_plan/dep/probe_combat_mgr2.py`, run as `PYTHONHASHSEED=0 python3 <probe> <repo root>`.
     - So the factory line waits for that read to be guarded. Decided by the brief checker (2026-12-13): SRV-2 guards that read this wave (its step 5.8), and DEP-4 (wave 3, the next owner of `depths.py`) makes `create_combat_manager` return `DepthsCombatManager()`. Do not add a `combat_state` attribute to `DepthsCombatManager` to get around it.

7. **The rules sheet.** Rewrite `frontend/src/data/rulesSheets/depths.md` to what the merged wave-2 head runs. Follow MC-0's Minecraft sheet: short sections, plain sentences, no strategy, no flavor, at most 300 words. Read each fact from the code it cites:
   - **Winning and losing.**
     - Sink the enemy Flagship: hull `FLAGSHIP_HULL` (25), fixed at `FLAGSHIP_DEPTH` (Periscope), never moves, deals no damage.
     - You lose when your Flagship sinks, when you have no Vessel left in play, in hand or in your deck (the Flagship does not count; step 3), or when you must draw from an empty deck. The last one comes from `mode_adapter.py:152-164` and `types.py:1624`.
   - **A turn.**
     - Dive: your Vessels untap; you gain `RESUPPLY_TC` Torpedo and `RESUPPLY_SC` Sonar charge; you draw 1. The first player skips the first draw (`types.py:1623`, `depths_turn.py:411-416`).
     - Then Maneuver, Engagement, Regroup (a second main phase) and Surface.
     - At Surface you discard down to `HAND_SIZE_LIMIT` (8), and detection ends.
     - You start with `OPENING_HAND_SIZE` (5) cards. There is no mulligan.
   - **Charges.** Unspent charges stay. Each pool is capped at the turn number, which counts both players' turns, up to `MAX_CHARGE_CAP` (10) (`cap_for_turn`, `depths.py:236-239`). Costs read `2T`, `1S`, or `2` for either pool.
   - **Depth.**
     - Five bands, Surface to Crush. Diving one band costs 1 Sonar; surfacing one band is free (`depths.py:621-710`).
     - A Mine sits at one band and hits an enemy Vessel that dives or surfaces into it, never one deployed there (`depths.py:1018-1021`).
     - Do not describe the depth a Vessel enters at: the engine honours any band for free (`depths.py:604-606`), a break DEP-6 fixes.
   - **Combat.**
     - A Vessel can attack and intercept from its controller's next turn on; sickness clears at its controller's Dive (`depths_turn.py:379-389`).
     - Each ready Vessel may attack one enemy Vessel or the enemy Flagship. It fires from its own band or any shallower one.
     - Damage drops by 1 for each band between the firing band and the target, to a minimum of 1. Homing ignores this.
     - An attacked Vessel does not fire back. Attacking taps a Vessel until your next Dive, so it cannot intercept. Damage never heals.
   - **Detection and interception.**
     - The defender may spend Sonar to detect each attacker: 1, 2, 2, 3 and 4 from Surface to Crush, +1 for silent running. A smaller spend is lost.
     - Only a detected attacker can be intercepted: 1 to 1, by an untapped Vessel that can act, within 1 band of the attack's target (2 with reach). The two trade damage, and the target is spared.
   - Leave out what is gone or false: oxygen (DEP-3 deletes it this wave), "wipe their fleet" as a way to win, "untargetable", "can't reach Crush".
   - Keep the keyword names as the cards print them (Silent Running, Homing, Reach).

## Proof

Each item is a command and what its output must show. Run the Python tests with `python3 -m pytest -p no:cacheprovider -q`.

1. `tests/test_depths_rules.py`, every case passing at your head and failing at the base:
   - `depths_combat.DETECTION_DIFFICULTY is depths.DETECTION_DIFFICULTY`.
   - For each band, `depths.detection_cost(band)` equals `depths_combat.detection_cost(v, state)` for an undetected Vessel `v` without silent running at that band, and the five values are `[1, 2, 2, 3, 4]`. A silent-running Vessel costs one more. At the base, PERISCOPE gives 1 against 2.
   - A player left with only a Flagship (hand and library emptied as `probe_scuttle` does) has `count_vessels == 0`, and the mode adapter's `check_loss` is `True`. With one Vessel card in the library, `check_loss` is `False`.
   - Three Pack Runners declared together each have their printed power + 1 after `declare_attackers`. At the base the first has its printed power.
   - Pack Leader U-99 declared first with two U-Boat Wolf-cubs: all three have printed power + 1.
   - Deploying Coastal Raider (`{2T}`) with 1T and 0S returns `(False, "Needs 2T, you have 1T", [])`. The card stays in hand and the pools are unchanged. A dive with 0S returns `"Needs 1S, you have 0S"`.
   - The rules sheet holds the numbers the engine uses: the test builds each number from `FLAGSHIP_HULL`, the five detection costs, `HAND_SIZE_LIMIT`, `OPENING_HAND_SIZE` and `MAX_CHARGE_CAP`, and finds it in its sentence. The sheet names the empty-deck loss. It contains none of `oxygen`, `untargetable`, `can't reach` and `wipe`.
2. The client: `cd frontend && npx vitest run src/games/depths.test.tsx` with Vite's `cacheDir` set to your scratch folder (§4.2 Machine). Link `frontend/node_modules` to hd-bots' packages as wave 1 did. The new case renders `DepthsGameBoard` and reads the five band headers top to bottom: `ping +0S`, `ping +1S`, `ping +1S`, `ping +2S`, `ping +3S`. At the base the second reads `ping +0S`. Also `npx tsc --noEmit`: exit 0.
3. Searches for what was deleted, run over `src tests scripts .claude .codex prompts frontend/src`:
   - `git grep -n "DETECTION_DIFFICULTY"` finds the table in `depths.py`, its use in `depths.detection_cost`, and the import in `depths_combat.py`, nothing else;
   - `git grep -n "DETECT_DIFFICULTY"` finds only `frontend/src/games/depths.tsx`;
   - `git grep -n "except Exception" src/engine/depths.py` shows no line inside `DepthsModeAdapter`.

   Then `python3 -c "from src.engine.game import Game; print(type(Game(mode='depths').combat_manager))"` `python3 -c "from src.engine.game import Game; print(type(Game(mode='depths').combat_manager))"` prints the base `CombatManager`, as at the base.
4. `python3 -m pytest -p no:cacheprovider -q tests/test_depths*.py tests/test_subs.py`. Every failure is one of the recordings named under Recordings.
5. suite_diff (PLAN §2.1, rules below). Every changed id is named with its reason.
6. `python3 -c "import src.server.main"`: exit 0.

## What must not change, and the recordings

- No combat number changes except the Wolfpack counting of step 4. Unchanged: the damage modifier, interception range, which Vessels may attack or intercept, the detection costs combat charges, mines and charge income.
- **Recordings** (PLAN §4.2). Two tests compare a seeded Depths game with a fixture:
  - `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]`;
  - `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture`, a Wolfpack against Silent Hunter game.
- Step 4 will change at least the event log. Steps 3 and 5 may change either one.
- Record both at the base first. Your machine's base recording must equal the committed fixture.
- After each of steps 2-6, record again to scratch:
  - `python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.<step>.json`;
  - `PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <scratch>/events.<step>.json.gz`.
- Compare each recording with the one before it. Use `first_difference` in the recorder to find the first difference, then read the rest. Name every difference with its step and cause.
- Never pass `--write` and never commit a fixture. The wave's integration re-records each mode once.
- At your head the two recording tests may fail on purpose. List their ids as changed on purpose, with the named differences.

## Not this unit's (report, do not fix)

- `game.combat_manager` as a `DepthsCombatManager`: DEP-4 in wave 3, after SRV-2's guard (step 6).
- The client's other false lines: "Hostile vessels marked SILENT are untargetable until pinged" (`depths.tsx:838`), "FLEET n + FLAG", and the "/ 10" charge pills. DEP-9 and SRV-2 own these.
- The free deploy band (DEP-6), dead SUBS charge gains and activated abilities (DEP-4), and the `get_pool` / `get_untapped_lands` shims (`depths.py:354-360`).

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, run the sparse checkout in `CLAUDE.md` first and add any directory your files need.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once (parallel agents reset the main checkout). Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for the proof. No tournament, no ladder, no long-lived process.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. For the base run, reverse only your source change in your own worktree: `git diff <base>..HEAD -- <source files> | git apply -R`. Run the test, then `git checkout -- <those files>`. `PYTHONPATH=<hd-bots>` alone still imports your worktree's `src` (PLAN §4.2).
- **suite_diff** (PLAN §2.1). The coordinator hands you `base.xml` and `base_direct.txt`, made once at the wave base.
  - At your head, run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`.
  - Then run `python3 scripts/safety/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`.
  - Rerun each differing id twice at the base and twice at your head. An id whose outcome changes between runs of one commit is flaky: list it, and it does not count.
  - Keep the XML files out of the repo.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, at your head and, for each regression test, at the base.
- Every test id whose outcome changed, with the reason. Every recording difference, by step and cause.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
