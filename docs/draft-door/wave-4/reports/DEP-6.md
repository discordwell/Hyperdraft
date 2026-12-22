# DEP-6 report: Depths cards do what they print, the surface loops have a limit, and the rules a player meets hold

Branch `hd-w4/DEP-6`, from the wave-4 base `360f486bf`. Every command below ran from the worktree root with `PYTHONPATH=.` unless it says otherwise. Scratch files (harnesses, recordings, logs) are in the run's scratch folder under `hd/w4/DEP-6/`, outside the repository.

## Commits

| Commit | Step | What |
|---|---|---|
| `c6e3223f0` | 1 | Crush-Dive is one trigger (`_factories.make_crush_dive_trigger`) that fires once each turn per Vessel; Crush-Depth Doctrine once each turn per Vessel; Crush Capacitor once each turn; Black Demon X-7's text names the enemy Flagship |
| `946c02146` | 1 | test: the Doctrine case split into once per Vessel (holds at the base) and once each turn |
| `60c1be701` | 2 | deploying below a Vessel's own band costs 1 Sonar a band (`depths.deploy_cost`) |
| `f964d0a9a` | 3 | one detection path (`detect_event`, `scan_event`, one REACT handler, the decay rule); Iron Discipline, Sonar Jammer, Failed Ping's text, Bottom-crawler, Silent Service Doctrine, Decoy Buoy; the unused import |
| `75e253bb6` | 4 | `depths_target` on 18 Actions; `cast_spell(x=)` and its target checks; `card_targets`; `TARGET_RULES` and `activate_ability`'s target check; X for Contingency Plan and Final Surge; Brace for Impact's effect; Refit Run through `DAMAGE_REMOVE` |
| `ec6c728bc` | 4 | test: the census passes X only to an X card |
| `7144a562a` | 3, 4 | the four system handlers this unit added get fixed ids (see "Recordings") |
| `9f0d81c72` | 6 | `src/cards/depths/keywords.py`; SUBS text names every keyword by it; the six design notes deleted |
| `2c69f9508` | 7 | the `?` sheet's sentences steps 1 to 3 changed |
| `ed8deeed2` | (dead code) | the unused imports and locals in `src/engine/depths.py` and `src/cards/depths/` (ruff F: 43 at the base, 0 now) |

The report is the commit after these.

## Files changed (`git diff --numstat 360f486bf..ed8deeed2`)

| File | + | − |
|---|---|---|
| `frontend/src/data/rulesSheets/depths.md` | 2 | 2 |
| `src/cards/depths/abyssal_expanse/_mechanics.py` | 5 | 24 |
| `src/cards/depths/abyssal_expanse/thermals.py` | 0 | 1 |
| `src/cards/depths/keywords.py` (new) | 31 | 0 |
| `src/cards/depths/submarine_fleet/_factories.py` | 85 | 2 |
| `src/cards/depths/submarine_fleet/carrier.py` | 54 | 48 |
| `src/cards/depths/submarine_fleet/decks.py` | 1 | 6 |
| `src/cards/depths/submarine_fleet/deep_strike.py` | 60 | 140 |
| `src/cards/depths/submarine_fleet/neutral.py` | 70 | 124 |
| `src/cards/depths/submarine_fleet/silent_hunter.py` | 94 | 246 |
| `src/cards/depths/submarine_fleet/style.py` | 0 | 2 |
| `src/cards/depths/submarine_fleet/wolfpack.py` | 40 | 65 |
| `src/engine/depths.py` | 311 | 34 |
| `src/engine/depths_combat.py` | 26 | 21 |
| `tests/ai/depths/puzzle_setup.py` | 2 | 1 |
| `tests/cards/depths/test_depths_card_census.py` | 11 | 2 |
| `tests/cards/depths/test_depths_card_crush_dive.py` (new) | 189 | 0 |
| `tests/cards/depths/test_depths_card_detection.py` (new) | 311 | 0 |
| `tests/cards/depths/test_depths_card_gains.py` | 9 | 9 |
| `tests/cards/depths/test_depths_card_rules.py` (new) | 70 | 0 |
| `tests/cards/depths/test_depths_card_targets.py` (new) | 263 | 0 |
| `tests/cards/depths/test_depths_card_text.py` (new) | 82 | 0 |

`depths_combat.py`: only the import, `detection_cost`, `resolve_detection`, and the intercept-once read in `can_intercept` and `declare_interceptors`. `depths.py`'s `includes_game_log_in_state` is untouched.

## Each open item reproduced at the base

`hd/w4/DEP-6/probe_open_items.py`, run in the base checkout (`cd hd-bots && PYTHONPATH=. python3 probe_open_items.py`, a plain script, not pytest) and at the head:

| Item | Base (`360f486bf`) | Head |
|---|---|---|
| Stalker Sub, four changes in a turn, 3S, two dives paid | ends 5S: gained 4 | ends 2S: gained 1 |
| Black Demon X-7 at DEEP + Crush-Depth Doctrine, 2S, surface dive surface dive | 20 to the enemy Flagship | 5 |
| Coastal Raider (`{2T}`) deployed at DEEP with 2T 0S | `(True, 'Vessel deployed')`, pools 0T 0S | `(False, 'Needs 2T 3S, you have 2T 0S')`, pools 2T 0S |
| Iron Discipline; defender with 5S detects Bottom-Crawler Probe at DEEP for 4 | detected, 1S left | not detected, 5S left |
| Sonar Jammer cast | opponent 3S → 2S; price of caster's SR Vessel at DEEP 4 → 4 | 3S → 3S; 4 → 5 |
| Crush-Depth Charges sent the opposing Raider (Probe also in play) | Raider 0, Probe 0, Flagship 4 | Raider 4, Probe 0, Flagship 0 |
| Periscope Sweep on turn 5, then turn 5's Surface | detected, then undetected | detected, still detected |
| Salvage Diver (Bottom-crawler) dives into a Magnetic Mine | 3 damage, Mine gone | 0 damage, Mine stays |
| Triton-Class dives into a Pressure Mine | 5 damage, not detected | 5 damage, detected |
| Decoy, two attacks | interceptions accepted `[1, 1]` | `[1, 0]` |
| Silent Service Doctrine, undetecting an undetected Vessel | +1 Sonar | +0 |
| Wire-Guided Spread 3 bands away, 1T | `(True, 'Ability activated')`, 0T left, 0 damage | `(False, 'Out of range')`, 1T left |
| Contingency Plan | no X argument exists; cast for free, gains nothing | `x=2` pays 2 and gains 1T 1S |
| `ruff check --select F src/engine/depths_combat.py` | `:27:21: F401 .depths.DETECTION_DIFFICULTY imported but unused` | `All checks passed!` |

Glass-Sphere Observer and the ABYS tuple text (items 77, 78) are DEP-6b's, as the brief says.

## Proofs

### 1. Regression tests fail at the base and pass at the head

Each run reverses only the source change in this worktree (`git diff 360f486bf..HEAD -- <files> | git apply -R`), runs the tests, then `git checkout -- <files>`; `git status` was empty after each. Script: `hd/w4/DEP-6/base_run.sh`.

Per step, at that step's commit (sources: that step's files):

- Step 1 (`_factories.py`, `deep_strike.py`, `silent_hunter.py`; `test_depths_card_crush_dive.py`): base `5 failed, 1 passed, 1 skipped` (the parametrized census has no ids at the base: no Vessel is tagged); `assert 20 == (4 + 1)` for the Demon, `assert 2 == 1` twice for the Doctrine and the Capacitor, `assert [] == ['Bathysphere...` for the tag; the per-Vessel Doctrine case passes, as the brief says it holds at both. Head: `15 passed`.
- Step 2 (`depths.py`; `test_depths_card_rules.py`): base `3 failed, 2 passed` (`assert (True, 'Vesse...') == (False, 'Need...ve 2T 0S', [])`, `assert (True, 'Vessel deployed') == (False, 'Need...u have 4T 4S')`; the two holds-at-both cases pass). Head: `5 passed`.
- Step 3 (`depths.py`, `depths_combat.py`, `silent_hunter.py`, `neutral.py`, `_mechanics.py`; `test_depths_card_detection.py`): base `11 failed, 5 passed` (the 5 are the holds-at-both cases: MID detection, combat detection ends at Surface, a non-crawler is hit, Silent Service on a detected Vessel, Whisper Below feeding it). Head: `16 passed`.
- Step 4 (all source files, since step 4's cards import step 3's helpers; `test_depths_card_targets.py`, `test_depths_card_gains.py`, `test_depths_card_census.py`): base `13 failed, 443 passed, 2 skipped` (the two parametrized target tests have no ids at the base: no card has `depths_target`). Head: `492 passed`.
- Step 6 (all source files but the new `keywords.py`, which the test imports; `test_depths_card_text.py`): base `20 failed, 283 passed`: 1 card misses a keyword name (Anti-Sub Drone, "reach"), 17 print a keyword name otherwise than the vocabulary, 1 design-note test (6 cards), 1 Crush-Dive tag test. Head: `303 passed`.

At the final head, every source file reversed (but `keywords.py`), `tests/cards/depths` whole:

```
base: 52 failed, 741 passed, 3 skipped in 1.91s
head: 838 passed in 2.12s
```

(base_run output: `hd/w4/DEP-6/final_full.txt`; per step: `step{1,2,3,4,6}_*`.)

### 2. The card tests, twice

```
$ python3 -m pytest -q -p no:cacheprovider tests/cards/depths
838 passed in 2.19s
838 passed in 1.97s
$ ... --collect-only
838 tests collected
```

838 ids, 838 passed, 0 xfailed (Contingency Plan's mark is gone).

### 3. One detection path

```
$ git grep -n -E "detected *= *True|detected_until *=|mark_detected\(" -- src/cards/depths
(no output, exit 1)
$ git grep -n "chosen_targets\|x_value" -- src/engine/depths.py
src/engine/depths.py:992:    effect then reads ``obj.state.chosen_targets`` (what was sent; with none,
src/engine/depths.py:993:    the card picks) and ``obj.state.x_value``.
src/engine/depths.py:1025:    obj.state.chosen_targets = chosen
src/engine/depths.py:1026:    obj.state.x_value = x
```

`_temp_keywords_eot` stays in Echo Repeater and Loaded Tubes (DEP-6b).

### 4. Deletions have no caller

`git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`:

- `_make_crush_dive_trigger` (deep_strike's): no hit.
- `_flip_undetected` (silent_hunter's): no hit.
- ABYS `mark_detected` and `_detect` (`_mechanics.py`): the only hits left are `src/engine/depths_combat.py:151: def mark_detected(` (combat's own, kept; `tests/test_depths_human_combat.py` uses it) and `tests/test_depths_human_combat.py:344: def _detect(*ids):` (a local test helper).
- Stalker Sub's, Black Sea Veteran's and Submersion Veteran's private filters: no hit (each is built on `make_crush_dive_trigger`).
- The six design notes: no Depths hit; the remaining "Vanilla." texts are Clankers' (`src/cards/clankers/CLAN/clan_bulwark.py`, `clan_forge.py`) and a Finance test fixture.
- `DETECTION_DIFFICULTY` in `depths_combat`: read only by `tests/test_depths_rules.py:75` (see "Tests in files I do not own").
- The unused imports: no name removed is imported from these modules elsewhere (`git grep` of every `from src.engine.depths import`, `…submarine_fleet.decks import`, and the card modules).

### 5. The Depths tests (step 0's command)

```
$ python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths
base: 682 passed, 1 xfailed in 8.61s
head: FAILED tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture
      FAILED tests/test_depths_rules.py::test_combat_reads_the_one_detection_table
      2 failed, 1067 passed in 7.30s
```

The first is the recording (changed on purpose); the second is the flip of the import (below). The 131 puzzle tests pass; no position moved.

### 6. The sheet's client test

`frontend/node_modules` links to hd-bots' packages; the config `hd/w4/DEP-6/vite/vitest.dep6.config.ts` spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir` (`hd/w4/DEP-6/vite/cache`).

```
$ npx vitest run --config <scratch config> --minWorkers 1 --maxWorkers 2 src/components/lab/RulesSheet.test.tsx
 ✓ src/components/lab/RulesSheet.test.tsx (19 tests) 134ms
 Test Files  1 passed (1)
      Tests  19 passed (19)
$ python3 -m pytest -q -p no:cacheprovider tests/test_depths_rules.py -k sheet
2 passed, 17 deselected
```

`hd-bots/frontend/node_modules/.vite`: the mtimes of every entry two levels deep are the same before and after (diffed lists).

### 7. Lint

`ruff check --select F --output-format concise` per edited file: base total 44 (`depths.py` 3, `depths_combat.py` 1, `_factories.py` 1, `carrier.py` 19, `decks.py` 7, `deep_strike.py` 2, `neutral.py` 2, `silent_hunter.py` 4, `style.py` 1, `wolfpack.py` 3, `thermals.py` 1, tests 0); head total 0. Nothing at `depths_combat.py:27`.

### 8. `ci_quick`

```
$ scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 depths
domain: depths (no escalation)
FAILED tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture
FAILED tests/test_depths_rules.py::test_combat_reads_the_one_detection_table
2 failed, 1067 passed in 8.09s          (exit 1)
```

The two ids are the recording and the import flip named here. The script stops at the pytest failure before its frontend step, so I ran that step by hand, as the script writes it (configs that spread the real ones, `cacheDir` and the build's `outDir` in scratch):

```
$ npm test -- --config <scratch vitest.ci.config.mts> --minWorkers=1 --maxWorkers=4 && npm run build -- --config <scratch vite.ci.config.mts> --outDir <scratch>
 Test Files  65 passed (65)
      Tests  565 passed (565)
✓ built in 1.75s
```

### 9. The server imports

`python3 -c "import src.server.main"` exits 0.

### 10. suite_diff

On the Linux suite box, for `ed8deeed2` (`after.head`), with the run's `remote_suite.sh` and `hd/base4` tools; then `suite_diff.py hd/base4/base.xml after.xml --direct hd/base4/base_direct.txt after_direct.txt` (no test file deleted):

```
pytest: 257 failed, 15995 passed, 216 skipped, 161 xfailed, 50 warnings in 1008.08s   (base: 253 failed, 15612 passed, 216 skipped, 162 xfailed)
16243 base ids, 16629 after, 391 differences
```

- 386 `NEW … passed`: this unit's new ids (crush_dive 15, rules 5, detection 16, targets 47, text 303).
- `CHANGED tests.cards.depths.test_depths_card_gains::test_a_gain_card_gains_what_it_prints_and_stops_at_ten[Contingency Plan]: skipped -> passed`: the strict xfail removed (the XML counts an xfail as skipped).
- `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[depths]: passed -> failure` and `CHANGED tests.test_depths_event_log_unchanged::test_seeded_medium_game_event_log_matches_base_fixture: passed -> failure`: the two recordings, changed on purpose (below).
- `CHANGED tests.test_depths_rules::test_combat_reads_the_one_detection_table: passed -> failure`: the import flip (below).
- `CHANGED tests.test_scp_actions::test_fork_is_independent_and_cheap: passed -> failure` on the box: `assert times[8] <= 15` with `18.70` ms, a wall-clock limit on a fork's cost. Rerun here: base checkout `1 passed`, `1 passed`; head `1 passed`, `1 passed`. This unit changes no SCP code; it is the box's load against a 15 ms limit, not this change. Listed, not counted.

The direct-run files: no difference reported.

## The loops: the record and the decision

Harness `hd/w4/DEP-6/loops_record.py`: seeded headless medium-against-medium games built as `tests/test_depths_event_log_unchanged.py` builds one (`Game(mode="depths")`, its turn manager, one `DepthsAIAdapter("medium")` per seat, `state.rng_seed`, the global `random` and `uuid4` seeded per game, 80 turns at most). Deep Strike against Wolfpack, Silent Hunter and Carrier, seeds 0–49, each deck in each seat: 100 games a pairing, 300 a run. A Crush-Dive firing is a call of a Crush-Dive trigger's effect (the builder is wrapped). Two runs of one commit give the same numbers game by game. The scripted line runs after the games (run first, it changed later games: some state outlives a game; not chased).

Deep Strike's wins out of 100, Wilson 95% interval:

| Opponent | Base | After step 1 | Head |
|---|---|---|---|
| Wolfpack | 32 (23.7–41.7) | 32 (23.7–41.7) | 34 (25.5–43.7) |
| Silent Hunter | 10 (5.5–17.4) | 10 (5.5–17.4) | 9 (4.8–16.2) |
| Carrier | 98 (93.0–99.4) | 98 (93.0–99.4) | 100 (96.3–100.0) |

Per game (base → head): Crush-Dive firings 0.27 → 0.28, 0.31 → 0.29, 0.37 → 0.37 (at most 2 in any game; 25–33 games of 100 have one); Crush-Depth Doctrine's damage 0.39 → 0.41, 0.33 → 0.35, 0.69 → 0.69 (at most 6, 6, 12); Black Demon X-7's Crush-Dive damage 0 in every game; the Deep Strike seat's depth changes 0.51, 0.49, 0.67 a game. After step 1 every game is the same as at the base: the medium bot never moves one Vessel twice in a turn. The head's small moves come from step 4 (Crush-Depth Charges hits a Vessel, not the Flagship) and step 3 (Sonar Jammer); none is near 15.

The scripted line (Black Demon X-7 at DEEP, Crush-Depth Doctrine in play, 4S, surface and dive while it can, the enemy Flagship's hull raised so every hit counts): base 9 depth changes for 4S, 45 damage; head 9 changes, 5 damage.

**Decision: once per Vessel per turn stays.** On design grounds: unlimited, a Black Demon at CRUSH or DEEP dealt 5 a change for 1 Sonar a dive (45 for 4S), a win from one Vessel and a few Sonar that no opposing play could answer. The seeded record shows no loss: the medium bot never ran the loop, so Deep Strike's wins do not fall by 15 against any deck. Deep Strike's strength (9 of 100 against Silent Hunter, 34 against Wolfpack) is DEP-11's, with Hard on both seats.

## As built

- **Crush-Dive.** `_factories.make_crush_dive_trigger(obj, effect_fn)`: a REACT interceptor on `DEPTHS_DIVE` and `DEPTHS_SURFACE_VESSEL` whose `object_id` is the Vessel, while it is on the battlefield; it runs `effect_fn` only if `fires_once_this_turn(vessel, state, "Crush-Dive")`. Tagged `interceptor.depths_mechanic = keywords.CRUSH_DIVE`. Its nine users: Pressure Probe, Pressure Hull Veteran, Deep-Lurker, Bathysphere Veteran, Black Demon X-7, Shadow-Vector, Stalker Sub, Black Sea Veteran, Submersion Veteran.
- **The once-each-turn record.** `_factories.fires_once_this_turn(obj, state, per="")`: `obj.state.depths_fired_turn`, a dict `{per: turn number}`; true the first time it is asked for `per` this turn. Crush-Dive keys it `"Crush-Dive"` on the Vessel; Crush-Depth Doctrine keys it by the moving Vessel's id on the Doctrine; Crush Capacitor on itself.
- **The deploy price.** `depths.deploy_cost(obj, band)`: the printed cost plus 1S for each band below `depths.default_band(obj)` (the card's `depths_default_depth`, else SURFACE), as `{4T,8S}` (`_cost_text`). `deploy_vessel` checks the whole price with `pay_cost` before paying any of it and refuses with `shortfall` of it.
- **The detect event.** `depths.detect_event(target_id, source_id, controller, *, until="end_of_turn", **extra)`: `DEPTHS_DETECT` with `object_id` and `attacker_id` both the Vessel, `until`, and combat's `defender` and `cost_paid`. `depths.scan_event(state, target_id, source_id, controller)` is a card's: `until = state.turn_number + 1`. Combat's stays `"end_of_turn"`. Users: combat, Sonar Sweep, Black Sea Veteran, Periscope Sweep, the ABYS scans (`make_scan_etb_setup`, `make_dive_phase_scan_setup`, `make_simple_activated_setup(scan=True)`, `action_scan_damage`), and the Mines with `depths_mine_detects` (Acoustic Decoy, Pressure Mine, Cold Pressure Mine, Crush Mine).
- **Its handler.** System REACT handler (`depths-system:detect`): marks the Vessel `detected` and sets `detected_until` to the event's `until` unless the detection it has lasts longer (`_last_turn_detected`: `None`/`"end_of_turn"` → this turn, a number → that turn, `until_leaves`/`forever` → never). A prevented event skips REACT, so a prevention stops a detection.
- **The decay rule.** At the Surface phase's end on turn T the decay handler clears a detection whose last turn is at most T.
- **Combat.** `resolve_detection`: a commitment below the price is lost as before; otherwise, if the defender holds the price, it emits the detect event, and pays only if the attacker is then detected (Iron Discipline prevented it otherwise: nothing paid, not detected). The direct `mark_detected` call is gone.
- **Sonar Jammer's record.** `depths.raise_detection_cost(state, player_id, amount=1)` writes `state.depths_detection_raise[player_id] = (turn, raised)`; `depths.detection_cost_raise(state, player_id)` returns it on that turn, else 0. `depths_combat.detection_cost` adds `detection_cost_raise(state, vessel.controller)`, so the person's prompt, the bot's budget and combat all read the raised price.
- **Bottom-crawler.** The mine handler fires no Mine on a Vessel with `bottom_crawler`; the Mine stays.
- **Silent Service Doctrine.** A system TRANSFORM step on `DEPTHS_BECOME_UNDETECTED` (`depths-system:was-detected`) writes `payload["was_detected"]` before the REACT handler flips the Vessel; the Doctrine's filter requires it.
- **Decoy.** `declare_interceptors` sets `depths_intercepted` on an accepted interceptor whose card has `depths_intercept_once`; `can_intercept` refuses such a Vessel. The turn manager's defence context reads `can_intercept`.
- **`depths_target`** (`make_action(target=...)`, filled to `{"side": "any", "flagship": False, "count": 1, **given}`):

  | Card | `depths_target` |
  |---|---|
  | Brace for Impact | `{side: own, flagship: False, count: 1}` |
  | Coordinated Strike | `{side: own, flagship: False, count: 3, subtype: Submarine}` |
  | Crush-Depth Charges | `{side: any, flagship: False, count: 1}` |
  | Damage Control | `{side: own, flagship: False, count: 1}` |
  | Dead-Stop Maneuver | `{side: own, flagship: False, count: 1}` |
  | Deep Charge | `{side: any, flagship: False, count: 1, bands: [MID, DEEP, CRUSH]}` |
  | Dive Bomber Squadron | `{side: any, flagship: False, count: 1}` |
  | Final Surge | `{side: own, flagship: False, count: 1}` |
  | Implosion Strike | `{side: any, flagship: True, count: 1}` |
  | Kamikaze Run | `{side: any, flagship: False, count: 1}` |
  | Loaded Tubes | `{side: any, flagship: False, count: 1, subtype: Submarine}` |
  | Periscope Sweep | `{side: any, flagship: False, count: 1}` |
  | Quiet Reload | `{side: own, flagship: False, count: 1}` |
  | Refit Run | `{side: any, flagship: False, count: 1, subtype: Carrier}` |
  | Reload at Dock | `{side: any, flagship: False, count: 1, subtype: Submarine}` |
  | Strike Group Bonsai | `{side: own, flagship: False, count: 2, subtype: Drone}` |
  | Torpedo Spread | `{side: any, flagship: False, count: 2}` |
  | Whisper Below | `{side: any, flagship: False, count: 1}` |

  `side` follows the printed words: "target Vessel you control" is `own`; "target Vessel" / "target Submarine" with no owner is `any`.
- **`cast_spell(game, player_id, *, card_id, targets, modes, x=0)`.** Before paying: an X card (`{X(T/S)}`) with `x < 1` → `"Choose X"`; for a card with `depths_target`, more targets than `count` → `"At most N targets"`, and each target through `depths.target_refusal`. Then `pay_cost(cost, x=x)` (a shortfall names X's share), `obj.state.chosen_targets` (the sent targets, or `[]`) and `obj.state.x_value` (`x`, or 0 for a card with no X). A card with no `depths_target` ignores sent targets, as before.
- **`target_refusal(state, player_id, source, target_id, spec=None, *, rule=None)`**, the refusal texts: `"Target is not on the battlefield"`, `"<name> is not a Vessel"`, `"Can't target a Flagship"`, `"Target a Vessel you control"`, `"Target an opposing Vessel"`, `"Target a <subtype>"`, `"Target a Vessel at Mid, Deep, Crush"`, and a `TARGET_RULES` rule's own (`"Out of range"`).
- **`activate_ability`.** After the existing checks and before paying, each target must pass `target_refusal(..., rule=ability.target_kind)`: a Vessel on the battlefield, plus the `TARGET_RULES` entry its `target_kind` names. `TARGET_RULES = {"within 2 bands": _within_two_bands}`; Wire-Guided Spread's granted ability sets `target_kind: "within 2 bands"` and its effect no longer checks range.
- **`card_targets(obj, state, candidates)`** (`_factories.py`): the sent targets, else `candidates` (the card's own pick, best first) without a Flagship the card may not choose, up to `count`. All 18 cards read targets through it.
- **The X rule.** X is chosen at cast (`x`), paid from the pool its cost names (`{X(T/S)}`: from the fuller pool, ties to Sonar, as `pay_cost` did), and read by the card from `x_value`. The turn manager's dispatch passes no X (`depths_turn.py`, not this unit's), so only direct callers cast an X card; no served deck holds one.
- **Fixed ids.** The four system handlers this unit added have the ids `depths-system:detect`, `depths-system:was-detected`, `depths-system:brace`, `depths-system:brace-ends` (one each per game). With `new_id()` each drew a `uuid4`, which in a seeded game shifts every later id and every tie broken by id; that alone moved one medium-bot attack target in the recorded game (proved: with only Brace's two ids fixed, the step-4 event log equalled step 3's).

## Named cards: what each does now

| Card | Now | Test |
|---|---|---|
| Black Demon X-7 | Crush-Dive, once each turn: 4 to the enemy Flagship | `test_depths_card_crush_dive.py::test_black_demon_with_crush_depth_doctrine_deals_five_for_four_changes`, `::test_a_crush_dive_fires_once_each_turn[Black Demon X-7]` |
| Crush-Depth Doctrine | 1 to the enemy Flagship when a Vessel of yours changes depth, once each turn for each Vessel | `::test_crush_depth_doctrine_hits_once_for_each_vessel_that_moves`, `::test_crush_depth_doctrine_hits_a_vessel_once_each_turn` |
| Crush Capacitor | 1 to the enemy Flagship when its host changes depth, once each turn | `::test_crush_capacitor_hits_once_each_turn` |
| Stalker Sub | Crush-Dive (the one trigger), once each turn: +1 Sonar | `::test_stalker_sub_gains_once_for_four_depth_changes_in_a_turn` |
| The nine Crush-Dive Vessels | fire once on a dive, not on a second change that turn, again next turn | `::test_a_crush_dive_fires_once_each_turn[*]` (9 ids) |
| Iron Discipline | a detection of your Vessel at DEEP (combat's or a card's) fails and costs nothing | `test_depths_card_detection.py::test_iron_discipline_stops_a_detection_at_deep_and_it_costs_nothing`, `::test_iron_discipline_stops_a_scan_of_a_vessel_at_deep` |
| Sonar Jammer | this turn, detecting the caster's Vessels costs 1 more; no drain | `::test_sonar_jammer_raises_the_price_of_detecting_the_casters_vessels_this_turn`, `::test_a_jammed_detection_is_paid_at_the_raised_price` |
| Periscope Sweep (a scan) | the detection lasts through the scanned Vessel's next turn | `::test_a_scan_lasts_through_the_scanned_vessels_next_turn` |
| Pressure Mine (and the other detecting Mines) | detects the Vessel it hits | `::test_a_pressure_mine_detects_the_vessel_it_hits` |
| Bottom-crawler (29 cards) | a Mine does not hit it and stays | `::test_a_mine_does_not_hit_a_bottom_crawler_and_stays` |
| Silent Service Doctrine | +1 Sonar only for a Vessel that was detected | `::test_silent_service_doctrine_gains_nothing_for_a_vessel_that_was_not_detected`, `::test_whisper_below_on_a_detected_vessel_feeds_silent_service_doctrine` |
| Decoy Buoy's Decoy | intercepts once | `::test_a_decoy_intercepts_once` |
| Crush-Depth Charges | 4 to the Vessel sent; with none, the opposing Vessel with the most hull; never the Flagship | `test_depths_card_targets.py::test_crush_depth_charges_*` (3 ids) |
| Quiet Reload (and the 17 others) | its target, checked before paying | `::test_quiet_reload_sent_an_opposing_vessel_is_refused_and_pays_nothing`, `::test_a_targeted_card_lands_on_the_target_it_is_sent[*]`, `::test_a_targeted_card_sent_an_illegal_target_is_refused_before_paying[*]` (18 ids each) |
| Wire-Guided Spread | out of range refused "Out of range" before the 1T; in range 2 damage and a charge | `::test_wire_guided_spread_out_of_range_is_refused_before_paying`, `::test_wire_guided_spread_in_range_deals_two_and_spends_a_charge` |
| Contingency Plan | X paid from the fuller pool, X gained split evenly, the odd one as Sonar; no X refused | `::test_contingency_plan_pays_x_and_gains_it_split_evenly`, `::test_an_x_card_with_no_x_is_refused`, `test_depths_card_gains.py::...[Contingency Plan]` |
| Final Surge | +X/+0 and Homing until end of turn on your Vessel | `test_depths_card_targets.py::test_final_surge_gives_plus_x_and_homing_until_end_of_turn` |
| Brace for Impact | its target gets 4 Brace counters; a system PREVENT handler takes damage off them; the Surface phase's end clears them (it was a stub returning nothing) | `::test_brace_for_impact_prevents_the_next_four_damage_this_turn` |
| Failed Ping | each opponent loses 2 Sonar (unchanged effect, new text) | (text) |
| Refit Run | repairs its Carrier through `DAMAGE_REMOVE` (it wrote `damage = 0`) | `::test_a_targeted_card_lands_on_the_target_it_is_sent[Refit Run]` |

Reprinted cards (each keeps its name and cost):

| Card | Old text | New text |
|---|---|---|
| Black Demon X-7 | Crush-Dive: deal 4 damage to target Vessel. Homing. | Crush-Dive: deal 4 damage to the enemy Flagship. Homing. |
| Crush-Depth Doctrine | Whenever a Vessel you control changes depth, deal 1 to opposing Flagship. | Whenever a Vessel you control changes depth, deal 1 to the enemy Flagship. Once each turn for each Vessel. |
| Crush Capacitor | Equipped Vessel: when it changes depth, deal 1 to opposing Flagship. | Equipped Vessel: when it changes depth, deal 1 to the enemy Flagship. Once each turn. |
| Failed Ping | Counter target detection attempt; opponent loses 2 Sonar. | Each opponent loses 2 Sonar. |
| Contingency Plan | Gain X charges in either pool (at most until cap). | Gain X charges split evenly between Torpedo and Sonar, the odd one as Sonar. |

## `keywords.py` and the step-6 texts

`src/cards/depths/keywords.py`: `KEYWORDS = {"silent_running": "Silent Running", "homing": "Homing", "reach": "Reach", "defender": "Defender", "bottom_crawler": "Bottom-crawler"}`, `CRUSH_DIVE = "Crush-Dive"`, `MECHANICS = ("Crush-Dive", "Wolfpack", "Vent", "Salvage", "Pressure", "Formation", "Scan", "Shadow-Count")`. Names only.

At the base 1 SUBS card's text missed a keyword it has (Anti-Sub Drone; 78 cards in all `DEPTHS_CARDS`, the rest ABYS, DEP-6b's). SUBS texts changed in step 6:

| Card | Old | New |
|---|---|---|
| U-Boat Wolf-cub | Cheap pack body. | (empty) |
| Surface Skirmisher | Vanilla aggressor. | (empty) |
| Pilot Cadet | Vanilla token-style body. | (empty) |
| Diesel-Electric Sub | Vanilla generic body. | (empty) |
| Coastal Patrol Boat | Vanilla. | (empty) |
| Steam Pinnace | Vanilla. | (empty) |
| Anti-Sub Drone | Homing, reach. | Homing. Reach. |
| Brass Conduit Mate | Equipped Submarine gets +0/+1 and silent_running. | … and Silent Running. |
| Echo Chamber Mate | Equipped Vessel has silent_running; … | Equipped Vessel has Silent Running; … |
| Cold Hull Engineer | Equipped Vessel has silent_running and +0/+1. | … Silent Running … |
| Cold-Cathode Periscope | Equipped Vessel has silent_running. {1S}: … | … Silent Running. {1S}: … |
| Dead-Stop Maneuver | … gains silent_running EOT. | … gains Silent Running EOT. |
| Acoustic Camouflage | … with silent_running. | … with Silent Running. |
| Sonar Tech | Equipped Vessel has silent_running. | … Silent Running. |
| Abyssal Doctrine | … get homing and silent_running. | … get Homing and Silent Running. |
| Echo Repeater | … gets homing EOT. | … gets Homing EOT. |
| Gunnery Officer | Equipped Submarine has homing. | … Homing. |
| Loaded Tubes | … +3/+0 and homing EOT. | … and Homing EOT. |
| Wolf at the Door | … While undetected, has homing. | … has Homing. |
| Fleet Admiral Yamamoto | … and have homing. | … and have Homing. |
| Carrier Air Wing Doctrine | … and have homing. | … and have Homing. |
| Sound-Channel Pilot | Equipped Vessel has homing and reach. | … Homing and Reach. |
| Final Surge | … +X/+0 EOT and homing. | … and Homing. |

## Recordings

Both recorded to scratch after each step (`snapshot_recorder depths --out`, `test_depths_event_log_unchanged.py --out`), each compared with the previous step's, every differing path grouped (`hd/w4/DEP-6/cmp_rec.py`). Base recordings equal the committed fixtures (0 differing paths each). No `--write`; no fixture committed.

- Step 1: client state 0, event log 0 (no Vessel changes depth twice a turn in the recorded game).
- Step 2: 0 and 0 (no deploy names a band).
- Steps 3 + 4 at their final form (with the fixed ids), against step 2:
  - Client state: 16 paths, all at snapshots 152–161: `players.#2.sc` +1 (Silent Hunter's Sonar Jammer cast no longer drains Wolfpack) and `depths_combat.attackers[0..2].cost` 3 → 4 (the jammed price that turn).
  - Event log: event 194 (`DEPTHS_DETECT`) gains `object_id` and `until: "end_of_turn"` (the one detect event's payload); base event 244, the Jammer's `DEPTHS_RESUPPLY` drain, is gone; from there the game differs (Wolfpack detects with one less Sonar and at the raised price): 651 → 711 events, 30 → 32 turns, the same winner. The brief's guess of a difference at Iron Discipline did not happen: no seat cast Iron Discipline in the recorded game (replayed with `evprobe.py`: casts are Saturation Strike, Sonar Jammer twice).
  - Step 4 alone, once the ids were fixed: 0 and 0 (neither deck holds a targeted Action).
- Step 6: client state 316 paths, all `text`: Wolf at the Door "has homing." → "has Homing." (142), U-Boat Wolf-cub "Cheap pack body." → "" (105), Surface Skirmisher "Vanilla aggressor." → "" (69). Event log 0.
- Step 7 and the lint commit: 0 and 0.

Changed on purpose: `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture` and `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]`. On this machine, `tests/server/test_client_state_snapshots.py` at the base checkout: `14 passed`; at the head: `1 failed, 13 passed`, the one `[depths]`. `tests/test_build_yard.py` reads nothing this unit changed (no Depths path in it); not run.

Puzzle positions moved: none (131 pass at every step).

## Tests added, deleted, changed

- Added: `tests/cards/depths/test_depths_card_crush_dive.py` (15 ids), `test_depths_card_rules.py` (5), `test_depths_card_detection.py` (16), `test_depths_card_targets.py` (47), `test_depths_card_text.py` (303). Two of the rules tests, one Doctrine test, five detection tests and the Wire-Guided in-range test hold at the base on purpose (they pin what must not change).
- Deleted: none.
- Changed, my files: `test_depths_card_gains.py::test_a_gain_card_gains_what_it_prints_and_stops_at_ten[Contingency Plan]` strict xfail → passed (the mark and `NOT_FIRING` are gone; an X card is cast with X=2); `test_depths_card_census.py::test_every_spell_is_cast_with_a_vessel_on_each_side[*]` sends each targeted spell a legal target and each X spell X=1 (ids unchanged; at the base its X ids would fail on the new `x` argument).
- Changed, files I do not own:
  - `tests/test_depths_rules.py::test_combat_reads_the_one_detection_table` passed → `AttributeError: module 'src.engine.depths_combat' has no attribute 'DETECTION_DIFFICULTY'`, commit `f964d0a9a`, cause: the brief's step 3.9 drops the unused import that the test asserted. It should now hold that combat keeps no table of its own, for example `assert not hasattr(depths_combat, "DETECTION_DIFFICULTY")`, or go: `test_detection_costs_one_two_two_three_four_in_the_engine_and_in_combat` beside it already shows one price table through both functions.
  - The two recording ids above.
  - `tests/test_depths_become_undetected_and_damage_remove.py` and `tests/test_depths_rules.py`'s sheet tests: pass, as the brief expected.

## For DEP-7 and the integration: the target contract as built

- `CardDefinition.depths_target` is set on the 18 Actions above and on no other card; it always holds `side`, `flagship` and `count` (`make_action` fills the defaults), plus `subtype` and `bands` where the text restricts them. As the brief: no difference in names or shape.
- `side: "any"` is used for every "target Vessel" with no owner in the text (Crush-Depth Charges, Torpedo Spread, Deep Charge, Kamikaze Run, Dive Bomber Squadron, Periscope Sweep, Whisper Below, Loaded Tubes, Reload at Dock, Refit Run, Implosion Strike), so a picker for those offers both sides' Vessels; a Flagship only for Implosion Strike.
- `cast_spell` refuses an illegal target with a reason before paying, and a card picks for itself when no target is sent.

## Not done

- Nothing the brief kept for this unit is left. Steps 5, 6.2 and 6.4 are DEP-6b's (wave 5), as the brief says.
- Brace for Impact's effect was a stub; it is built (Brace counters) because the brief's parametrized target test covers every card with `depths_target`, and a target that changes nothing would not pass. It is not in a served deck.

## Breaks for other units

- DEP-8: the turn manager's dispatch passes no X to `cast_spell` (`depths_turn.py:1083-1087`) and no person can choose X; the defence context still prices an attacker Iron Discipline protects (`depths_turn.py:715-745` reads `detection_cost`; the person spends nothing and it stays undetected).
- DEP-9: the request mapping for X; a band's deploy price on the board can read `depths.deploy_cost(obj, band)`.
- DEP-10: the medium bot sends the opposing Vessel with the most power to every Action, the Flagship included (`depths_adapter.py:1047-1053`): Crush-Depth Charges with only the Flagship on the other side is refused "Can't target a Flagship" and the bot repeats it to its per-phase cap; the puzzle loader casts each card once with no target. The bot uses Scan, the band surcharge and the loops on no purpose.
- DEP-11: the Vent loop (ABYS, a dive to DEEP or CRUSH can repeat each turn by surfacing and diving); Deep Strike's strength (9/100 against Silent Hunter at the head).
- DEP-6b: Echo Repeater and Loaded Tubes still grant Homing through `_temp_keywords_eot`, which nothing reads; the five other named dead cards, the ABYS rendering and the census. Seen while building, for the census: Strike Group Bonsai taps both its Drones, so neither attacks; Deep Vector Doctrine, Bathyscaphe Pilot, Dive Master, Thermocline Cloak, Cold-Water Engineer, Hydrophone Operator and Scuba Saboteur are stubs; Periscope Sweep and Reload at Dock still write `tapped`/`damage` directly.
- DEP-12 / the sheet's next owner: "Damage never heals." (`depths.md` Combat) is false for Damage Control, Reload at Dock and Refit Run, none in a served deck; left, as the brief limits the sheet to steps 1 to 3.
- Integration: re-record both Depths recordings on the merged head; apply the `test_depths_rules.py` expectation above.
- No owner named: `loops_record.py` showed that a game run in the same interpreter after the scripted line played differently; some module-level state outlives a `Game` (the rig and the scripted line pass a card's `characteristics` object itself to `create_object`, so a card that edits its own characteristics edits the definition). Not chased.
