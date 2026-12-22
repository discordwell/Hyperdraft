# SCP-4 report: the SCP server through `apply`

Branch `hd-w3/SCP-4`, base `7851c1f6f986837a3fc74d52d7ca87354c597205` (wave 3). Brief: `docs/draft-door/wave-3/SCP-4.md`. Code head `1e87eaa24`. The commit after it adds only this report.

## What a player or a caller sees now

- **End Turn answers at once, and the bot's turn is shown.**
  - End Turn returns `(True, "Turn ended")` with the bot active. `scp.your_turn` is false, so the header reads OPPONENT'S TURN.
  - The bot's turn then runs as a task kept on the session (`modes.scp.bot_turn(session)`). It takes one action at a time and pushes the state to both seats after each.
  - When a person is sent the states, the server waits 0.4 s before each bot action (see "Where this differs from the brief").
- **The log says what both seats did.** There is one line per turn and per action. A run also gets one line per step:
  - the target;
  - each layer, passed face-down, broken or fired;
  - a breaker trashed, a trap sprung;
  - the free, and a raid's effect.

  Damage, exposure, Total Breach, the win and every card that reaches a discard also get a line. No line names a face-down card or a card in a hand. The old "Name: verb" and "ended turn" lines are gone.
- **No card leaves a hand at random.** The end-of-turn discard is `scp_actions`' `discard` decision.
  - A bot seat's own adapter answers it.
  - A person's seat takes its stand-in bot's answer until SCP-5 asks the person.
  - Over 6 global seeds, the same two cards now go. At the base, 6 seeds gave 5 different pairs, real anomalies among them.
- **The Foundation decides its own rez.** A bot Insurgency's run asks the Foundation seat's adapter: a bot Foundation's own, or a person's stand-in. A person's run stops at the rez, and the server asks that same adapter.
- **The engine refuses what `legal_actions` does not offer, before it spends anything.** Each refusal uses the reason `apply` gives for the same action, and nothing changes. The refused moves:
  - the Foundation's run;
  - a run on a missing cell or central;
  - an anomaly sent to an occupied or missing cell, or to a central;
  - a layer with no place, or sent to a missing cell or central;
  - a place given to a card that takes none;
  - an unplayable card kind.
- **`scp.legal`** in the client state lists what the deciding viewer may do. Each entry holds the action's label, its disabled reason and the request that sends it.
- **Deleted:**
  - the server's copies of the turn start and end;
  - the rez-policy injection;
  - `get_human_action` and `_scp_consecutive_timeouts`;
  - the turn manager's dead human-turn path;
  - the retired SCP fields in `models.py` and `game.ts`;
  - `scp.open_cell`.
- **The property test** takes 7.5 s in the full suite (42.4 s in the base suite run). Run alone under the same counting wrapper: 5.6 s, against 31.6 s at the base.

## Commits (in order)

1. `6f3688fe7` step 1: the engine refuses runs and placements it does not offer, before spending.
2. `87c77ac37` step 2: the legacy bot's seams `act`, `rez_policy`, `neutralize` and `discard`.
3. `4a6519121` step 3: the server goes through `apply`. End Turn answers at once and the bot plays after it. Includes the deletions of 3.7 (`_describe` and `_log` wait for step 5) and the tests of 3.8 and 3.9.
4. `62f0d73b6` step 4: the turn manager's dead human-turn path goes, and the puzzle loader's docstrings are fixed.
5. `5428be4f9` step 5: the log, with three new payload keys. `SCP_INSTALL` is emitted before the card's effect. `_describe` and `_log` are deleted.
6. `6539f2581` step 6: `scp.legal`.
7. `725bd9224` step 7: the retired SCP fields leave `models.py` and `game.ts`, and a stale `scp.py` docstring line goes.
8. `bccd5a130` step 8: the property test goes under 30 s.
9. `9abc46019` step 3 tests: they fail at the wave base on the behaviour, not on a missing seam.
10. `e3fc84e0f` step 3 follow-up: a 0.4 s pause before each bot action where a person is sent the states, with its test.
11. `1e87eaa24` step 3 test: a person in seat 1, and the decisions a person's run asks.
12. This report.

## Files changed (added / removed, base to `1e87eaa24`)

| File | + | − |
|---|---|---|
| `frontend/src/types/game.ts` | 2 | 66 |
| `src/ai/scp_adapter.py` | 55 | 15 |
| `src/engine/scp.py` | 94 | 42 |
| `src/engine/scp_actions.py` | 5 | 45 |
| `src/engine/scp_turn.py` | 0 | 52 |
| `src/server/models.py` | 2 | 43 |
| `src/server/modes/scp.py` | 461 | 258 |
| `tests/ai/scp/puzzle_setup.py` | 5 | 5 |
| `tests/server/snapshot_recorder.py` | 11 | 0 |
| `tests/test_mode_adapter_dead_llm.py` | 0 | 2 |
| `tests/test_scp_actions.py` | 15 | 5 |
| `tests/test_scp_bot_seams.py` (new) | 88 | 0 |
| `tests/test_scp_refusals.py` (new) | 154 | 0 |
| `tests/test_scp_server.py` | 4 | 1 |
| `tests/test_scp_server_turns.py` (new) | 437 | 0 |

Source and client together: 619 lines added and 521 removed. `modes/scp.py` grows by about 200 lines, most of them the log's templates. Every deletion the brief names is made.

## Proofs

Each was run from the worktree root with `PYTHONPATH=.`.

### 1. Each regression test fails at the base and passes at the head

**Whole base.** The command was `git diff 7851c1f6f..HEAD -- src frontend/src | git apply -R`, then the tests, then `git checkout -- src frontend/src`; `git status` was clean afterwards.

- `tests/test_scp_refusals.py`: 21 failed and 4 passed at the base; 25 passed at the head. The 4 that pass at the base are guards: "a run on something that is no target" (begin_run and infiltrate), "each offered placement lands where it says" and "a run the Insurgency may make still runs".
- `tests/test_scp_server_turns.py`: 8 failed and 2 passed at the base; 10 passed at the head. The 2 base passes are the guards "two contains score once" (§4.9 item 10, already refused at the base) and "bot against bot pushes to both seats and records a frame per turn". The base failures:
  - End Turn: `AssertionError: the bot's turn already ran`.
  - Foundation run: `assert (True, 'Action accepted') == (False, 'Only the Insurgency runs')`.
  - Discard: `5 different discards over 6 global seeds: [('Emergency Lockdown', 'SCP-0863 Anomalous Specimen'), ('Kill-on-Sight Order', 'MTF Response Team'), ...]`.
  - Rez and the log test: `module 'src.server.modes.scp' has no attribute 'seat_bots'`. One adapter plays both seats at the base, so the lookup fails.
  - `legal`: `KeyError: 'legal'`.
  - The pause test and the seat-1 test fail at the base too.
- `tests/test_scp_bot_seams.py`: 4 failed at the base (`SCPAIAdapter` has no `act`, `discard` or `neutralize`); 4 passed at the head.

**Step 1.** The command was `git show 6f3688fe7 -- src/engine/scp.py src/engine/scp_actions.py | git apply -R`, then the tests, then `git checkout`.

```
base: FAILED ...[unplayable kind] ... FAILED ...test_a_new_cell_is_a_place_for_an_anomaly_and_for_a_layer
      21 failed, 4 passed in 0.77s
head: 25 passed in 0.65s
```

**Step 3.** Later commits edit `modes/scp.py`, and the base server calls `execute_action`, which step 4 deletes. So the source parts of commits 6, 5, 4 and 3 were reversed in that order (`git show <c> -- <source> | git apply -R`).

```
E       AssertionError: the bot's turn already ran
E       AttributeError: module 'src.server.modes.scp' has no attribute 'seat_bots'
E           AssertionError: 0          (discard: the random pick is not the stand-in's)
PASSED test_the_foundation_cannot_run      (step 1's engine already refuses it)
PASSED test_two_contains_score_once        (guard)
PASSED test_bot_against_bot_pushes_to_both_seats_and_records_a_frame_per_turn   (guard)
FAILED test_end_turn_returns_before_the_bots_first_action
FAILED test_the_foundation_seats_adapter_is_asked_its_rez
FAILED test_a_persons_discard_is_the_stand_ins_choice_never_a_random_card
3 failed, 3 passed, 2 deselected
head: 6 passed, 2 deselected
```

**Step 5.** The command was `git show 5428be4f9 -- src/server/modes/scp.py src/engine/scp.py | git apply -R`.

```
E       assert 0 >= (4 + 1)          the bot's turn wrote no line
1 failed, 7 deselected      head: 1 passed, 7 deselected
```

**Step 6.** The command was `git show 6539f2581 -- src/server/modes/scp.py | git apply -R`.

```
E           KeyError: 'legal'
1 failed, 7 deselected      head: 1 passed, 7 deselected
```

### 2. The legacy games are unchanged

`legacy_digests.py` is SCP-3's step-0 script. It plays the 24 pairings with seeds 1 and 2, medium bots behind `DispatchSCPAIAdapter` and `run_turn`, to a cap of 200 turns, with renumbered hashes. It does not import `scp_actions`.

`diff legacy.base.txt legacy.after<step>.txt` printed nothing after steps 1, 2, 3, 4 and 5 and at the head. Both files have 48 lines.

### 3. The tests

The command was `python3 -m pytest -q -p no:cacheprovider tests/test_scp*.py tests/ai/scp tests/ai/core/test_bench.py tests/test_mode_adapter_dead_llm.py tests/server tests/test_non_mtg_mode_health.py tests/test_phase4_routes.py`.

```
FAILED tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]
... (the ten recording ids, failed on purpose)
10 failed, 405 passed in 63.62s
```

No `tests/ai/scp/test_puzzles.py` outcome changed: all pass at the base and at the head.

### 4. Nothing deleted has a reader

These greps were run at HEAD. Each printed nothing (exit 1):

- `git grep -nE "_open_turn|_run_ai_turn|_finish_if_over|_run_human_turn|human_action_handler|execute_action" HEAD -- src/server/modes/scp.py src/engine/scp_turn.py src/engine/scp.py src/engine/scp_actions.py 'tests/test_scp*.py' tests/ai/scp`
- `git grep -n "_scp_consecutive_timeouts" HEAD -- .claude .codex scripts prompts src frontend/src tests`
- `git grep -nwE "fast_track|staff_ids|contained_id|scp_red_tape|…|SCPSiteState|SCPIncident" HEAD -- src/server frontend/src`
- `git grep -nE "scp_rules|active_id|\bsealed\b|\bmood\b|\bprotocol\b" HEAD -- src/server/models.py frontend/src/types/game.ts`. This git's `-E` does not honour `\b`, so the same names were also run with `-w`; that also printed nothing.
- `git grep -nE "request\.(fast_track|sealed|staff_ids|contained_id|active_id|mood|protocol|index|amount)([^A-Za-z0-9_]|$)" HEAD -- src`
- `git grep -n "open_cell" HEAD -- .claude .codex scripts prompts src frontend/src tests`

The third grep's names, run over `.claude .codex scripts prompts src tests`, hit only the allowed lines:

- `obj.state.scp_status` as an engine attribute: `src/engine/scp.py:601,674,708,1140`, `src/ai/scp_adapter.py:209`, `tests/ai/scp/puzzle_setup.py:198`, `tests/test_scp.py:101`, `tests/test_scp_actions.py:415`, `tests/test_scp_cards.py:83`;
- `.claude/commands/test-interceptors.md:101,118,120,121`.

The `scp.py` docstring line that named `scp_anomalies` was rewritten.

### 5. The server imports, and the client types check

- `python3 -c "import src.server.main"` exits 0.
- `cd frontend && npx tsc --noEmit` exits 0. `node_modules` was linked to hd-bots' packages, and the link is not committed.

### 6. The property test

The command was `python3 -m pytest -q -p no:cacheprovider tests/test_scp_actions.py -s -k property`.

```
SCP property: 8 games, 446 decision points, 1014 enabled actions applied to 1014 forks, 10157 refusals, 892 digests, 6.1 s
  enabled met: {'activate': 38, 'advance': 59, 'break': 1, 'contain': 11, 'decline': 8, 'discard': 57, 'draw': 87, 'end_turn': 160, 'gain': 95, 'infiltrate': 137, 'neutralize': 2, 'play': 352, 'rez': 7}
  refused met: {'activate': 869, 'advance': 1016, 'break': 390, 'contain': 1168, 'decline': 394, 'discard': 890, 'draw': 517, 'end_turn': 446, 'gain': 517, 'infiltrate': 1129, 'neutralize': 809, 'play': 1622, 'rez': 390}
```

The same test was also run with `fork` and `scp_digest` counted (scratch script `count_property.py`):

| | Base (hd-bots) | Head |
|---|---|---|
| Decision points | 446 | 446 |
| Forks | 4,311 | 1,014 (4.25× fewer) |
| Digests | 10,603 | 892 (11.9× fewer) |
| Time, alone | 31.6 s | 5.6 s |
| junit time in the full suite | 42.4 s | 7.5 s |

The moves and refusals are drawn from the same RNG stream as before, so the test plays the same 446 points. The extra forks draw from a second seeded RNG.

### 7. No new lint

`ruff check --select F` on each edited Python file finds only `tests/test_mode_adapter_dead_llm.py:172 F841 real_wait_for`, which was at `:174` at the base. Every other file has 0 findings, at the base and at the head.

### 8. suite_diff

The suite was run with `run_suite.py <worktree> <scratch> after` at `1e87eaa24`: 259 failed, 14482 passed, 205 skipped, 163 xfailed, in 260.7 s. The base had 249 failed and 14457 passed.

`suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt` reported 15074 base ids, 15109 after and 53 differences:

- 39 new ids, all passed. They are listed under "Test ids".
- 4 deleted SCP ids of `tests/test_mode_adapter_dead_llm.py`, reported MISSING. `--deleted` does not cover them.
- The 10 `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[<mode>]` ids, which change from passed to failure on purpose.

There is nothing else. The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` is empty).

The 10 recording ids were rerun twice at hd-bots and twice at the head: base 10 passed, 10 passed; head 10 failed, 10 failed. None is flaky.

## The step-0 probe table, at the base and at the head

| Probe | Base `7851c1f6f` | Head |
|---|---|---|
| `scp.infiltrate(<Foundation>, ("cell", own))`, 50 AP | `(True, '')`; AP 49 → 48; Foundation Liberation 0 → 2 | `(False, 'Only the Insurgency runs')`; AP 49 → 49; Liberation 0; no event |
| `scp.infiltrate(<Insurgency>, ("cell", 999))` | `(True, '')`; AP 4 → 3 | `(False, 'No such cell')`; AP 4 → 4 |
| anomaly `cell_id=1` (occupied), then `cell_id=999`, then `target=("central","hq")` | `(True, '')` each; new cells 2, 3, 4 | `Cell already holds an anomaly` / `No such cell` / `Anomalies go in cells`; nothing spent; cells `[1]` |
| layer with no place; `cell_id=999`; `target=("central","vault")`; `target=("cell",999)` | `(True, '')` each; each guards the newest cell | `Choose where it goes` / `No such cell` / `No such central` / `No such cell`; nothing spent |
| an asset with `target=("cell",1)` | `(True, '')` | `(False, 'This card takes no place')`; nothing spent |
| a copy of the identity card, `play_card` | `(False, 'Cannot play card of kind CardType.SCP_IDENTITY')`; AP 4 → 3 | `(False, 'Cannot play this card')`; AP 4 → 4 |
| two `SCP_CONTAIN` through `session.handle_action` | second `(False, 'Anomaly is not in a cell')`; points 1 → 1 | the same |
| `SCP_INFILTRATE` from the Foundation through the server | `(True, 'Action accepted')`; AP 49 → 48; Liberation 1 | `(False, 'Only the Insurgency runs')`; AP 49 → 49 |
| `SCP_END_TURN` through the server | `(True, 'Turn ended')` in 0.001 s; `your_turn` true; person active; one line "TestHuman: ended turn" | `(True, 'Turn ended')` in 0.000 s; `your_turn` false; bot active. After `bot_turn`: person active, AP 4, lines "Turn 2: Insurgency", "Insurgency installed Ghost", "Insurgency played Black Market", ... "Turn 3: Foundation" |
| a person's End Turn one card over the limit, 6 global seeds | 3 different cards | 1: the stand-in's answer, `Emergency Lockdown`, every time |
| `turn_manager.scp_ai_handler` | one `SCPAIAdapter` for both seats | `DispatchSCPAIAdapter` with one `SCPAIAdapter` per seat |
| SCP-3's property test | 4,311 forks, 10,603 digests, 31.6 s alone | 1,014 forks, 892 digests, 5.6 s alone |

## As built

### The decision-answer table

The server asks each decision of the seat that `decision(game)` names, through `apply`:

| Decision | Seat | Answer |
|---|---|---|
| `main`, a person's | the active person | the request, through `to_action` |
| `main`, a bot's | the active bot | `adapter.act(game, seat, rez_policy=<Foundation seat's adapter>.rez_policy(game, seat))` when the bot is the Insurgency; the bot's run resolves inside the legacy `infiltrate`, so it leaves no stop |
| `rez` (a person's run) | the Foundation | the Foundation seat's adapter: `rez_policy(game, runner)(<Foundation record>, layer)`. For a person's Foundation, its stand-in until SCP-5 |
| `break` | the runner | only a person's run stops here: `break`, the engine's old default, until SCP-8 asks |
| `neutralize` | `NEUTRALIZE_CHOOSER`, the Foundation | that seat's adapter: `neutralize(game, runner)`, the oldest breaker |
| `discard` | the seat ending its turn | that seat's adapter: `discard(game, seat)`. For a person, its stand-in until SCP-5 |

### The adapter's new methods (`src/ai/scp_adapter.py`)

```python
SCPAIAdapter.act(self, game, player_id: str, *, rez_policy=None) -> tuple[bool, list]
SCPAIAdapter.rez_policy(self, game, runner: str)    # -> policy(foundation_record, layer) -> bool
SCPAIAdapter.neutralize(self, game, runner: str) -> str
SCPAIAdapter.discard(self, game, player_id: str) -> str
SCPAIAdapter._insurgency_action(self, game, pid, state, r, *, rez_policy=None)
```

`take_turn` is now a loop of up to 24 `act` calls with the same stops.

### `to_action`'s mapping (`src/server/modes/scp.py`)

| Request | Action |
|---|---|
| `SCP_GAIN`, `SCP_DRAW`, `SCP_END_TURN` | `gain`, `draw`, `end_turn` |
| `SCP_ADVANCE`, `SCP_CONTAIN` | that kind, `card` = `anomaly_id` else `card_id`. With neither, "Choose an anomaly" |
| `SCP_ACTIVATE` | `activate`, `card` = `card_id`. With none, "Choose a card" |
| `SCP_INFILTRATE` | `infiltrate`, `place` from `scp_target`. With none, "Choose what to run" |
| `SCP_PLAY` | `play`, `place` from `scp_target` (`["new"]` → `("new",)`, `["cell","3"]` → `("cell", 3)`, `["central", n]` → `("central", n)`), else `("cell", cell_id)`. With neither: an anomaly gets `("new",)`; a **layer gets the newest cell, or `("new",)` when there is none**; any other kind gets no place. The layer rule is the stopgap, in `_default_place`, with a comment dated 2026-12-13 that names SCP-5 |
| anything else | "Unknown action" |

`to_request(action)` gives back `action_type` and the fields `to_action` reads (`card_id` or `anomaly_id`, and `scp_target` as strings).

### A `legal` entry

`scp.legal` is a list of entries of this shape:

```json
{"id": "play:<card>:cell/2", "kind": "play", "label": "Blast Door to cell 2",
 "disabled_reason": null, "request": {"action_type": "SCP_PLAY", "card_id": "<card>", "scp_target": ["cell", "2"]}}
```

The list covers every `legal_actions` entry when `decision` names the viewer and is a `main` one; it is `[]` for the other seat and for a spectator. The server answers every other decision itself before it pushes, so a viewer never sees one pending. The test walks one seeded match: 48 of the person's decisions, every entry's `request` maps back to its `id`, and one enabled entry per decision is accepted by `handle_action`.

### The stand-in discard rule

The stand-in never discards a real anomaly (Value above 0) while the hand holds another card. Among the rest it discards the highest credit cost; a tie goes to the card held longest (hand order). There is no randomness.

For the fixed hand Lockbox, Audit, Blast Door, Site Director, Honeypot, Recovery, Vault, the order is Containment Recovery, Mandatory Audit, Site Director, Honeypot Cell, Blast Door, then the anomalies. This is the brief's rule; I had no reason for a better one.

## The log

`SCPModeAdapter.log_line` writes one line per event. Each line carries `player` (the seat whose turn the event fell in), `icon`, `card_ids` and `turn` (the turn the event fell in, not the one when the log is read). The setup's events are skipped: `setup_game` moves `session._event_log_cursor` past them.

Numbers sit in the text and `amount` stays None. A long name falls back to the anomaly's designation. Over 24 bot-against-bot server matches, 2,710 lines were written and none broke rule 7.

Examples come from those matches or from the tests. Templates marked "(not met)" did not come up there.

| Event | Template | Example |
|---|---|---|
| `TURN_START` | `Turn {n}: {Faction}` | Turn 1: Foundation |
| `SCP_INSTALL`, a Foundation anomaly, layer or asset | `{Faction} installed a card in cell {c}` / `guarding cell {c}` / `guarding {HQ}` / `as an asset` | Foundation installed a card in cell 1; Foundation installed a card guarding cell 1 |
| `SCP_INSTALL`, face-up | `{Faction} installed {card}`; for an operation or event, `{Faction} played {card}` | Insurgency installed Field Infiltrator; Insurgency played Data Heist |
| `SCP_ADVANCE` | `{Faction} advanced cell {c} to heat {h}` | Foundation advanced cell 1 to heat 1 |
| `SCP_CONTAIN` | `{Faction} contained {card}: Value {v}` | Foundation contained SCP-3001 Reality Bender: Value 2 |
| `SCP_ACTIVATE` | `{Faction} activated {card}`, or `activated a face-down card` | Insurgency activated Black Budget |
| `SCP_INFILTRATE` | `{Faction} ran cell {c}` / `ran HQ` | Insurgency ran cell 1 |
| `SCP_LAYER_ENCOUNTER`, unrezzed | `{Faction} passed a face-down layer` | Insurgency passed a face-down layer |
| ... broken | `{Faction} broke {layer}` | Insurgency broke Sniper Nest |
| ... fired, trashing a breaker | `{layer} trashed {breaker}` | Sniper Nest trashed Ghost |
| ... fired, ending the run | `{layer} ended the run` | Containment Field ended the run |
| ... fired otherwise | `{layer} fired` | Surveillance Grid fired |
| `SCP_ACCESS`, a trap | `{Faction} sprang {trap}` | Insurgency sprang SCP-2052 Cerebral Relay |
| `SCP_FREE` | `{Faction} freed {card}: Value {v}` | Insurgency freed SCP-1190 Sealed Vault: Value 1 |
| `SCP_SABOTAGE` | `HQ raid trashed a hand card` / `Research raid milled the deck` / `Archives raid drew a card` / `{Central} raid found nothing` | Archives raid drew a card (the other three not met) |
| `SCP_DAMAGE` | `{Faction} took {n} damage` | Insurgency took 2 damage |
| `SCP_EXPOSE` | `{Faction} was exposed` / `was exposed {n} times` | Insurgency was exposed |
| `SCP_BREACH` | `Total Breach rose to {t}` / `fell to {t}`; none when it is unchanged | Total Breach rose to 1 |
| `SCP_WIN` | `{Faction} won by {Containment, Liberation, Total Breach, burnout, collapse}` | Insurgency won by Liberation |
| `ZONE_CHANGE` to a discard, from a hand | `{Owner} discarded {card}` | Foundation discarded Blast Door |
| ... from a deck | `Milled {card} from {Owner}'s deck` | Milled Blast Door from Foundation's deck |
| ... from the board | `{Owner}'s {card} was trashed` | Insurgency's Black Budget was trashed |
| Gain (no event; the seat's credits) | `{Faction} gained 2 {Funding / Cells}` | Foundation gained 2 Funding |
| Draw (no event; the seat's hand) | `{Faction} drew a card` / `drew nothing` | Insurgency drew a card |

A card that reaches a discard through an event whose line already names it gets no second line: a played operation or event, a freed anomaly, a sprung trap, a breaker a layer trashed.

**Payload keys added.** Each is new, and each is set only when it has a value:

- `scp_from` on `_relocate`'s `ZONE_CHANGE`: the zone left (`hand`, `library`, `battlefield`, `graveyard`);
- `scp_trashed` on `SCP_LAYER_ENCOUNTER`: the breaker a firing layer trashed;
- `scp_anomaly` on `SCP_ACCESS`: the anomaly a cell held.

`play_card` now emits `SCP_INSTALL` before the card's effect, so the log reads cause before effect. The event list it returns keeps the order it had.

**Icon keys added for SCP-5's `icons` map:** `advance`, `contain`, `run`, `layer`, `free`, `trap`, `expose`, `breach`, `gain`, `win`. The SRV-2 keys used are `turn`, `play`, `set`, `ability`, `damage`, `draw` and `discard`.

## Recording differences, per mode, with cause and step

Each mode was recorded to scratch at the base and after step 7; SCP was also recorded after steps 3, 5, 6 and at the head. The whole recordings were compared (`recdiff.py`, every differing path grouped). No recording is committed.

| Mode | Difference | Cause, step |
|---|---|---|
| MTG, Hearthstone, Pokémon, Yu-Gi-Oh!, Minecraft, Finance, Depths, Cats, Clankers | Only the deleted keys. With them stripped, the base recording equals the step-7 one (`rec_removed_only.py`: True for all nine). The 18 `scp_*` card keys go from every card (MTG 34,902 = 1,939 × 18; Cats has none on its cards), and the 8 SCP state keys from every snapshot | step 7 |
| SCP | `state.phase` and `state.step` read `PRECOMBAT_MAIN`/`MAIN` for the person's first turn, where they read `BEGINNING`/`UNTAP` (10 snapshots): `begin_turn` sets the action phase, and `_open_turn` set none | step 3 |
| SCP | `game_log`: both seats' lines and the turn lines. The old "Human: play X" and "ended turn" lines are gone. At step 3 alone, the "ended turn" line was stamped with the bot's turn and was also written on the game-ending End Turn; step 5 removed it | steps 3, 5 |
| SCP | `scp.legal` added to all 32 snapshots (`[]` for the bot viewer) | step 6 |
| SCP | the 18 card keys (6,894 = 383 × 18) and the 8 state keys removed | step 7 |
| SCP | No change in the decision points: 32 snapshots of the same kinds, viewers and turns at every step. The game played the same, since no seat went over its hand limit in this seed. The recording at the head equals the step-7 one; the pause does not apply without a push listener | — |

All ten `test_client_state_matches_recording[<mode>]` ids are changed on purpose. The wave's integration re-records them.

## Test ids added, deleted or changed in outcome

**Added, all passed at the head (39).**

- `tests/test_scp_refusals.py` (25): `test_play_card_refuses_what_is_not_offered_and_spends_nothing[...]` ×11 (unplayable kind, anomaly to an occupied cell, ... by target, anomaly to a missing cell, anomaly to a central, layer with no place, layer to a missing cell, ... by target, layer to a missing central, asset given a cell, asset given a central); `test_a_run_that_is_not_offered_is_refused_and_spends_nothing[...]` ×10 (the Foundation runs its own cell / a central, a run on a missing cell / central, on something that is no target; each with `begin_run` and `infiltrate`); `test_the_foundations_refused_run_frees_nothing_onto_its_own_record`; `test_each_offered_placement_lands_where_it_says` (a guard); `test_a_new_cell_is_a_place_for_an_anomaly_and_for_a_layer`; `test_a_run_the_insurgency_may_make_still_runs` (a guard). The two "no target" ids are guards too.
- `tests/test_scp_bot_seams.py` (4): `test_discard_keeps_real_anomalies_and_drops_the_dearest_card_held_longest`, `test_twenty_four_act_calls_play_the_turn_take_turn_plays`, `test_act_hands_its_rez_policy_to_the_insurgencys_runs`, `test_the_foundation_seats_answers`.
- `tests/test_scp_server_turns.py` (10): `test_end_turn_returns_before_the_bots_first_action`, `test_a_watched_bot_turn_pauses_before_each_action`, `test_the_foundation_seats_adapter_is_asked_its_rez`, `test_a_persons_discard_is_the_stand_ins_choice_never_a_random_card`, `test_the_foundation_cannot_run`, `test_two_contains_score_once` (a guard, passes at the base), `test_bot_against_bot_pushes_to_both_seats_and_records_a_frame_per_turn` (a guard, passes at the base; it replaces the deleted row's checks), `test_the_bots_turn_is_logged_a_line_per_action_and_per_run_step`, `test_legal_lists_the_persons_offered_actions_and_each_request_sends_its_action`, `test_a_person_in_seat_one_plays_after_the_bot_foundations_first_turn_and_its_run_asks_the_foundation`.

**Deleted (4).** These are the SCP row of `tests/test_mode_adapter_dead_llm.py`; they tested the deleted `get_human_action` and a stubbed loop:

- `test_consecutive_timeouts_finish_match[scp-SCPModeAdapter-_scp_consecutive_timeouts-SCP_END_TURN-SCP]`
- `test_streak_resets_when_action_arrives[...scp...]`
- `test_bot_vs_bot_broadcast_targets_all_seats[...scp...]`
- `test_run_game_loop_records_per_turn_frame[...scp...]`

No test file was deleted.

**Changed (10).** The ten `tests.server.test_client_state_snapshots::test_client_state_matches_recording[<mode>]` ids go from passed to failed. The cause is the recordings, as described above.

**Changed in their body, same outcome.** `tests/test_scp_server.py::test_scp_match_setup_and_fog_of_war` now awaits `bot_turn` before it reads the next turn. `tests/test_scp_actions.py::test_property_every_listed_action_applies_and_everything_else_is_refused` is the step-8 cut.

## Where this differs from the brief

- **A pause before each bot action where a person is sent the states.** The constant is `BOT_ACTION_PAUSE_S = 0.4`, and it applies when the match has a person and a push listener. Otherwise the turn yields once, as briefed. Without the pause, two things happen:
  - the bot's whole turn and its pushes land within milliseconds, so a person never sees OPPONENT'S TURN or the bot's actions one at a time;
  - End Turn's own answer (the bot active, its turn not yet played) can reach the client after the bot's last push, because `useSCPGame.ts` applies `result.new_state` whenever it arrives. That would leave the board on a stale state with no further push.

  Bot against bot, the tests and the recorder have no listener, so they are not paused. `test_a_watched_bot_turn_pauses_before_each_action` covers it.
- **`play_card` takes `target=("new",)`,** the place `legal_actions` offers to anomalies and layers. `apply` now passes every place through, and `scp.open_cell` (its only use) is gone.
- **The verb and `apply` share one rule.** `scp.placement_refusal` and `scp.run_refusal` live in `scp.py`, and `scp_actions._why_not` reads them. A side effect: an unplayable card kind given a place now says "Cannot play this card", not "This card takes no place". No card in the pool reaches this.
- **`SCP_INSTALL` is emitted before the card's effect.** The registry's event-log digests (`src/ai/scp/registry.py`) change order for plays of operations and events. No test pins a digest; the ladder compares runs of one commit.
- **The SCP request fields in `models.py`** (`anomaly_id`, `cell_id`, `scp_target`) are also grouped under the SCP comment, as in `game.ts`. `scp_target`'s description names `['new']`.
- **Seats get their difficulty from `session._player_difficulty(pid)`, as briefed.** On `/bot-game`, a seat requested at easy or hard now plays that tier; before, both seats played the session's default, medium. Games at the default (medium) are unchanged.
- **`_answer_pending` is synchronous;** no decision needs an await.
- **One more test than the brief lists:** a person in seat 1, which exercises the server's rez and break answers during a person's run.

## What this brief asked that I did not do

Nothing in the brief is left undone.

## Breaks met that belong to another unit

- `/bot-game` still plays SCP through `run_turn`. There, the Insurgency's adapter still makes the Foundation's rez, and the end-of-turn discard is still random (`bot_game.py:655-657`). Owner: YGO-3's file this wave, then SCP-8.
- The puzzle loader treats a layer placed `new_cell` as a place-less play, which the engine now refuses, while `scp_actions` opens a cell for it (`tests/ai/scp/puzzle_setup.py:365-366`). Measured: `scp-hold-interrogation-low-exposure`'s `legal_now` loses "play Sniper Nest, new_cell" (9 → 8 actions); its test still passes. `play_card` now takes `target=("new",)`, so the loader's fix is one line. For SCP-6.
- `NEUTRALIZE_CHOOSER` stays with the Foundation (SCP-3's open question). The server asks the Foundation seat's adapter, which gives the oldest breaker. For SCP-6 or the owner.
- `frontend/src/hooks/useSCPGame.ts:254` applies the HTTP answer's `new_state` whenever it arrives, even after a newer pushed state. End Turn's answer is the state before the bot's turn. The pause makes it arrive first, but the client should not apply an answer older than a pushed state. For SCP-5.
- SCP-5's board should pass the SCP icon keys above to `ActionLog`'s `icons` (`ActionLog.tsx:61-62`).
- `ARCHITECTURE.md:103` says "the server supplies the bot Foundation's rez policy on a human-Insurgency run", and `:105` names the deleted `_serialize_scp_state`. Both are stale. No unit owns those lines this wave.
- `tests/test_mode_adapter_dead_llm.py:11`'s docstring still lists SCP among the modes it covers. The brief let me change only the SCP row. For whoever next owns the file (DEP-5 this wave, or the integration).
