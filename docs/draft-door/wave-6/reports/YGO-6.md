# YGO-6 report: the Yu-Gi-Oh! client, every move the server takes on the board

Branch `hd-w6/YGO-6`, base `8ea9e5a8192226df999ba28d4fe82279396f83cb` (hd-bots; only docs differ from the
brief's `910384974`, so its line numbers held). Brief: `docs/draft-door/wave-6/YGO-6.md`. `<scratch>` below is
`hd/w6/YGO-6` in the run's scratch folder. Python ran from the worktree root with `PYTHONPATH=.`; the client from
`frontend/` with hd-bots' `node_modules` linked (not committed) and scratch configs that import the real ones
and set `cacheDir` in `<scratch>/vite` (hd-bots' `node_modules/.vite` kept its mtime, Dec 12).

What a person sees now, each shown on the real path below: a Level 5+ monster asks for its tributes and Lava
Golem for 2 of the opponent's monsters; a targeted card lights the cards the server says it may target; a set
Spell or Trap offers Activate and a face-up monster whose effect the engine would take offers "Use {name}"; an
activation with options lists them by card name; Attack shows only in the Battle Phase; a hand card can be dragged
at the first decision; a new match opens on itself; the card panel stays inside the window and Escape closes a
pinned one; the hand and End Turn are inside the first screen at 1440×900 and 1024×768; Dark Hole and Mirror
Force leave survivors in their slots; the Extra Deck counter and window are gone.

## Commits, in order

| Commit | Step |
|---|---|
| `32f1b4ae4` fix(yugioh): send each slotted zone as 5 slots and keep a destroyed monster's slot empty in place | 1 |
| `5e9947029` feat(yugioh): send the viewer's picks in mode_state.ygo_cards and map every request type in one table | 2 (it also carried `YGOExtraDeckModal.tsx`'s deletion by mistake, a staged `git rm` from step 3; that commit's client alone fails `tsc` on the board's import, and the next commit removes the import) |
| `14fe8884b` fix(yugioh client): open a new match on itself, send picks in targets, and drop the Extra Deck parts | 3 |
| `74e6e73a5` feat(yugioh client): put every move the server takes on the board | 4 |
| `d0bd5e8ac` fix(yugioh client): keep the card panel and the board inside the window | 5 |
| `646fab8c0` refactor(yugioh): plain entries in the request table, one callback for a field activation | 2 and 4, no behavior change |
| this report | |

## Files changed (lines added / removed, base to `646fab8c0`)

| File | + | − |
|---|---|---|
| `src/server/modes/ygo.py` | 171 | 68 |
| `src/engine/yugioh_helpers.py` | 13 | 20 |
| `tests/test_yugioh_helpers.py` (new) | 83 | 0 |
| `tests/test_yugioh_server_slots.py` (new) | 49 | 0 |
| `tests/test_yugioh_server_picks.py` (new) | 197 | 0 |
| `frontend/src/components/game/YGOGameBoard.tsx` | 300 | 120 |
| `frontend/src/components/game/YGOGameBoard.test.tsx` (new) | 362 | 0 |
| `frontend/src/components/game/YGOPickBar.tsx` (new) | 58 | 0 |
| `frontend/src/components/game/YGOActionBar.tsx` | 29 | 1 |
| `frontend/src/components/game/YGOCardDetailPanel.tsx` | 20 | 6 |
| `frontend/src/components/game/YGOCardDetailPanel.test.tsx` (new) | 43 | 0 |
| `frontend/src/components/game/YGOExtraDeckModal.tsx` (deleted) | 0 | 64 |
| `frontend/src/hooks/useYGOGame.ts` | 56 | 26 |
| `frontend/src/hooks/useYGOGame.test.ts` (new) | 93 | 0 |
| `frontend/src/pages/YGOGameView.tsx` (not `handleConcede` or its button) | 5 | 9 |
| `frontend/src/pages/YGOGameView.test.tsx` (new) | 109 | 0 |
| `frontend/src/pages/ReplayView.tsx` (the two Extra Deck props and their two lines) | 0 | 4 |
| `frontend/src/components/spectator/SpectatorGameBody.tsx` (the same) | 0 | 6 |
| `docs/draft-door/wave-6/reports/YGO-6.md` (this report) | | |

## As built

**The slots.** `_slots` returns 5 entries for each Monster Zone and Spell & Trap Zone, `None` for an empty slot,
however far the engine's list has grown (`[]` at the start).

**The helpers.** `destroy_all_monsters` and `destroy_attacking_monsters` no longer drop the empty slots.
`make_ygo_battle_damage_trigger` reads `event.payload['source'] or event.source` (the monster that inflicted the
damage) and never `attacker_id`. `revive_from_graveyard` takes the card out of whichever player's graveyard holds it.

**`mode_state.ygo_cards`** (for a seated viewer only; `_card_picks` in `modes/ygo.py`): one entry per card the
viewer holds in the hand or controls on the field (by the zone lists the board shows), keyed by id, with only the
keys that apply:

- `tributes`: a monster in the hand without a declaration: 2 from Level 7, 1 from Level 5, else 0 (the rule of
  `_tribute_refusal`, copied in `_tributes`).
- `targets`: a Spell or Trap (hand or field), or a monster in the hand that declares `YgoTarget`s (Lava Golem,
  its procedure): `[{"what", "count", "ids"}]` per declaration, the ids every card the viewer can see, but the
  card itself, that `t.legal(state, viewer, o)` takes now, in the order: the viewer's hand, then each seat (the
  viewer's first) by Monster Zone, Spell & Trap Zone, Field Zone (by slot), Graveyard, banished (by position). A
  card in a Deck or the opponent's hand is never listed; a face-down card's id is one the board already shows and
  no name goes with it.
- `options`: a card with YGO-14's `ygo_activation` (read with `getattr`), but a monster in the hand: each list
  `options(state, viewer, card)` returns, as `[{"id", "name"}]`, the name "Set card" for a face-down card the
  viewer does not control.
- `effect`: `true` for a face-up monster whose effect the engine would take now (`_effect_ready`).

A real example (the person's first decision of a match made by the route, Yugi's deck; `<scratch>/probe_example_head.txt`):

```json
{"0450badb": {"tributes": 0}, "3a1c27e7": {"tributes": 0}, "69de6e11": {"tributes": 0},
 "172faf5e": {"tributes": 0},
 "aee1d429": {"targets": [{"what": "a Spell or Trap on the field", "count": 1, "ids": ["ba1c10b2"]}]},
 "60b910a8": {"tributes": 0}}
```

`aee1d429` is Mystical Space Typhoon; `ba1c10b2` is the bot's face-down Ring of Destruction, sent by id only.

**The effect test** (`_effect_ready`), docstring as committed:

> Whether the engine would take ``viewer``'s activation of ``obj``'s monster effect now.
> A copy of the checks in ``YugiohTurnManager._do_activate_monster_effect`` (``yugioh_turn.py:1035-1061``): ``obj``
> is face-up in ``viewer``'s Monster Zone under their control, its effect was not used this turn, and one of its
> own interceptors (``source`` the monster) has a ``filter`` that accepts the ``YGO_ACTIVATE_MONSTER_EFFECT``
> event the engine builds. The server needs it before YGO-7's ``legal_actions`` lists monster effects; YGO-8,
> which checks every action against that list, replaces this copy.

**`handle_action`** reads `_MOVES`, one entry per request type of `session._YGO_ACTION_TYPES` but the chain's
two, which answer "There is nothing to respond to." (`_NOTHING_TO_RESPOND`); a type outside the table raises
`KeyError` instead of leaving an action unset. The unreachable `else` and its words are gone.

**The pick mode** (`YGOGameBoard.tsx`). One state, `PickMode`, or none:

- `cards`: the steps in order (`{count, ids, prompt}`: one tribute step with the person's own monsters, or one
  step per `targets` declaration) and the picks made. The current step's ids not yet picked are lit
  (`data-pick="lit"`, the red ring) and clickable on the field; lit cards off the field (a Graveyard, the
  banished cards) get a button each in the pick bar. A click on a lit card adds it; any other click does nothing.
  The last pick sends the move.
- `options`: one button per option, named by its cards ("Luster Dragon + Set card"); a click sends it.
- It starts from the hand inspector's Normal Summon, Set and Activate, the drop choice after a drag to a Monster
  Zone or a Spell & Trap Zone, a drop on the Field Zone, and the action bar's Normal Summon, Set, Activate, field
  Activate and "Use {name}". A summon with `targets` picks among them (Lava Golem), else one with `tributes` above
  0 picks tributes, else it sends at once; an activation with `options` lists them, else one with `targets`
  picks, else it sends at once. A step the server lists fewer ids for than it needs sends the move at once, so
  the engine's refusal says why.
- It ends when the last pick is sent, on Escape, on Cancel, or when another move starts (a hand card clicked or
  dragged, a summon or activation begun, End Phase, End Turn).
- The prompt is one line of at most 8 words: "Pick 1 monster to tribute.", "Pick a target: {what}" when that fits
  in 8 words (else "Pick a target."), "Pick 2 targets: 2 monsters your opponent controls", "Pick one for
  {name}." (else "Pick one.").

**Each request the board now sends, by move** (YGO-5's shapes, through `useYGOGame`):

| Move | Request |
|---|---|
| Normal Summon / Set, Level 4 or lower | `YGO_NORMAL_SUMMON` / `YGO_SET_MONSTER`, `card_id`, `targets: []` |
| the same, Level 5+ | the same with `targets: [[tribute ids]]` |
| Lava Golem | `YGO_NORMAL_SUMMON`, `targets: [[2 opposing ids]]` |
| a Spell from the hand, a set Spell or Trap, a monster's effect | `YGO_ACTIVATE`, `card_id`, `targets: [[picks]]` (cost picks first, then targets) or `[]` |
| Set Spell/Trap, Flip Summon, change position | unchanged |
| attack a monster | `YGO_DECLARE_ATTACK`, `source_id`, `targets: [[target]]`, now from a click on the target as well as a drag |
| direct attack, End Phase, End Turn | unchanged |

**The other controls.** Selecting my set Spell or Trap offers Activate (a Trap set this turn is refused by the
engine with its reason). Selecting my face-up monster with `effect: true` offers "Use {name}". Attack is offered
only while `isInBattlePhase(ygoPhase)`, and leaving the Battle Phase ends attack mode.

**Break 8, reproduced and its cause.** An occupied slot of mine passed the zone's drop props, `onClick`
included, to its card, and `YGOCard` spreads them after its own `onClick`. A click on my monster therefore never
selected it (which is also why "Clicking my monster in the Battle Phase shows no Attack button", the play note's
first minute) and instead played the hand card still primed in the card-zone store, opening the "Monster" box
(vitest at the base: the drop choice opened with `{id: 'h-tomato', name: 'Monster'}`). The same held for the
opponent's monsters in attack mode (a click did nothing). Now an occupied slot of mine is no drop target, the
opponent's card gets drag handlers only, a field click unprimes the hand card, and every move clears the prime.

**The discard choice.** The view's `ChoiceModal` already shows the `discard` choice's options by their labels and
submits the picked ids (a guard; it passes at the base). It needed nothing.

**The panel.** Fixed below the header (`top-[4.5rem]`), `max-h-[calc(100vh-19rem)]` so it ends above my info bar,
the hand and the action bar, its body scrolling inside; a hovered panel has `pointer-events-none`; a pinned one
closes on Escape.

**The height.** The guess held: the board's root was `h-screen` inside `GameViewLayout`, whose header is 57 px (a
56 px strip and a 1 px border). The view's wrapper is now `h-[calc(100vh-3.5rem)]`, the board's root `h-full`,
and the zone slots 96 px tall instead of 106 (at 1024×768 the four rows overlapped both info bars by about 10 px
once the board fit the body).

## The height, measured

Measured in Chromium (Playwright) from my own worktree: a scratch Vite harness (`<scratch>/harness/`) mounting the
real `YGOGameView` with a recorded human state in the store (the recording's snapshot 0, the first decision, and
24, the fullest field), on a free port, started and stopped by its PID (20759). "Before" is the same harness with
the base's six client files put back for the run. `<scratch>/harness/before.jsonl`, `after.jsonl`:

| Window | | scrollHeight | End Turn (top–bottom) | hand cards (top–bottom) | pinned panel (top–bottom), state 0 / 24 | Escape |
|---|---|---|---|---|---|---|
| 1440×900 | before | 957 | 921–949 | 810–921 | 450–910 / 450–1003 | stays pinned |
| 1440×900 | after | 901 | 865–893 | 754–865 | 72–522 / 72–615 | closes |
| 1024×768 | before | 825 | 789–817 | 678–789 | 384–844 / 384–937 | stays pinned |
| 1024×768 | after | 769 | 733–761 | 622–733 | 72–482 / 72–536 | closes |

At 1024×768 after, the zone rows run 111–545 and my info bar starts at 554. The 1 px over the window left at both
sizes is `GameViewLayout`'s: its header is 57 px and its body's minimum is `calc(100vh - 3.5rem)`, so every game
view is 1 px taller than the window (see "Breaks for other units").

## Proofs

### 1. Each regression test fails at the base and passes at the head

Method: with everything committed, `git diff 8ea9e5a81..HEAD -- src frontend/src/pages/YGOGameView.tsx
frontend/src/hooks/useYGOGame.ts frontend/src/components/game frontend/src/pages/ReplayView.tsx
frontend/src/components/spectator ':!*.test.tsx' ':!*.test.ts' | git apply -R` (the test files kept), the new
tests run, then `git checkout --` those paths and the re-created untracked `YGOExtraDeckModal.tsx` removed;
`git status --short` printed nothing. Runs: `<scratch>/proof1_py_base.txt`, `proof1_py_head.txt`,
`proof1_vitest_base.txt`, `proof1_vitest_head.txt`.

Python (`pytest -q -rA tests/test_yugioh_helpers.py tests/test_yugioh_server_slots.py tests/test_yugioh_server_picks.py`):
base `12 failed, 2 passed`, head `14 passed`.

| Test | Base | Head |
|---|---|---|
| `test_yugioh_helpers.py::test_mirror_force_leaves_the_survivor_in_its_slot` | failed | passed |
| `test_yugioh_helpers.py::test_dark_hole_empties_every_slot_and_keeps_the_zone` | failed | passed |
| `test_yugioh_helpers.py::test_damage_the_defender_inflicts_on_spirit_reapers_attack_discards_nothing` | failed | passed |
| `test_yugioh_helpers.py::test_damage_spirit_reaper_inflicts_discards_a_card` (guard) | passed | passed |
| `test_yugioh_helpers.py::test_a_revived_card_leaves_the_graveyard_that_held_it` | failed | passed |
| `test_yugioh_server_slots.py::test_the_first_decision_sends_five_slots_in_each_zone` | failed | passed |
| `test_yugioh_server_slots.py::test_after_mirror_force_the_survivor_is_sent_in_its_own_slot` | failed | passed |
| `test_yugioh_server_picks.py::test_each_targeted_card_in_a_served_deck_is_sent_with_its_targets` | failed | passed |
| `test_yugioh_server_picks.py::test_monster_reborn_lists_the_graveyard_monsters_and_lava_golem_the_opponents` | failed | passed |
| `test_yugioh_server_picks.py::test_a_monster_in_the_hand_is_sent_with_its_tribute_count` | failed | passed |
| `test_yugioh_server_picks.py::test_a_card_with_an_activation_rule_is_sent_with_its_options_and_their_names` | failed | passed |
| `test_yugioh_server_picks.py::test_a_face_up_monster_whose_effect_can_be_used_says_so` | failed | passed |
| `test_yugioh_server_picks.py::test_every_request_type_the_session_routes_is_a_move_of_this_game` | failed | passed |
| `test_yugioh_server_picks.py::test_no_request_type_is_refused_as_not_part_of_this_game` (guard) | passed | passed |

Client (`npx vitest run --minWorkers=1 --maxWorkers=2` on the four new files): base `Tests 17 failed | 3 passed (20)`,
head `Tests 20 passed (20)`.

| Test | Base | Head |
|---|---|---|
| YGOGameView › opens a new match on its own state, not the last match's | failed | passed |
| YGOGameView › shows the End Phase discard by its labels and sends the two picked ids (guard) | passed | passed |
| summons › lets a hand monster be dragged onto an empty Monster Zone at the first decision (guard: the fix is the server's 5 slots, `test_the_first_decision_sends_five_slots_in_each_zone`) | passed | passed |
| summons › asks a Level 5 monster for 1 tribute among my monsters and sends it in targets | failed | passed |
| summons › asks Lava Golem for 2 of the opponent's monsters | failed | passed |
| summons › selects my monster on the field and does not offer the summoned card again (break 8) | failed | passed |
| activations › lights only the Graveyard monsters the server sent for Monster Reborn and sends the pick | failed | passed |
| activations › sends a card with no targets and no options at once (guard) | passed | passed |
| activations › lists an activation's options by their cards' names and sends the one picked | failed | passed |
| activations › offers Activate for my set Trap | failed | passed |
| activations › offers a face-up monster's effect by its name when the server says it can be used | failed | passed |
| attacks and pick mode › offers Attack only in the Battle Phase | failed | passed |
| attacks and pick mode › leaves a pick mode on Escape and sends nothing | failed | passed |
| attacks and pick mode › leaves the first pick mode when a second card is started | failed | passed |
| attacks and pick mode › fills the layout's body rather than the whole window (the class only; proves only the guess's cause, the measure is above) | failed | passed |
| useYGOGame › gives no state when the store holds another match's, and clears it | failed | passed |
| useYGOGame › keeps the state of the match it belongs to and reads its picks | failed | passed |
| useYGOGame › sends a summon's tributes and an activation's picks in targets | failed | passed |
| YGOCardDetailPanel › closes a pinned panel on Escape | failed | passed |
| YGOCardDetailPanel › caps its height to the window above the hand and lets a hovered panel pass clicks | failed | passed |

### 2. The Python tests

`PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/ai/yugioh tests/server`:
base `508 passed, 1 xfailed in 492.84s`; head `1 failed, 521 passed, 1 xfailed in 255.63s`. 521 = 508 + the 14
new − `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[yugioh]`, which fails on
purpose (the recording below). No other id changed.

### 3. The client

`npx tsc --noEmit`: exit 0 at the base and at the head. `npx vitest run --minWorkers=1 --maxWorkers=2` (all files):
base `Test Files 76 passed (76)`, `Tests 756 passed (756)`; head `Test Files 80 passed (80)`, `Tests 776 passed
(776)` (756 + the 20 new). `npx vite build --outDir <scratch>/build_head`: exit 0, `✓ built in 1.70s`.

### 4. Imports

`python3 -c "import src.server.main"`: exit 0.

### 5. Nothing deleted has a caller

`git grep -n -e YGOExtraDeckModal -e ExtraDeckSize -e showExtraDeck HEAD -- frontend/src`: prints nothing at the
head (exit 1). At the base it prints 36 lines, exactly the ones this unit removes: `YGOExtraDeckModal.tsx`:2, 10,
16, 20; `YGOGameBoard.tsx`:16, 615, 627, 675, 676, 733, 734, 765, 766, 784, 1115, 1283, 1285, 1467, 1468;
`SpectatorGameBody.tsx`:175, 176, 199, 200; `useYGOGame.ts`:197, 202, 235, 236; `ReplayView.tsx`:149, 150, 170,
171; `YGOGameView.tsx`:61, 62, 190, 191, 317.

`git grep -n "That move is not part of this game" HEAD -- src/server`: prints nothing (exit 1); at the base,
`src/server/modes/ygo.py:210`. The engine's own words stay at `src/engine/yugioh_turn.py:538`.

### 6. Lint

`ruff check --no-cache --select F --output-format concise` on `modes/ygo.py` and `yugioh_helpers.py` at the base
(copies from `git show`) and at the head, and on the three new test files: `All checks passed!` each time.

### 7. The recording

See "Recording differences". `python3 -m tests.server.snapshot_recorder yugioh --out <scratch>/yugioh.head.json`;
the base is the committed fixture, unzipped to `<scratch>/yugioh.base.json`. No recording is committed.

### 8. suite_diff

The run that counts: `<scratch>/remote_suite_ygo6.sh`, a copy of the run's `remote_suite.sh` (as CORE-5 made one)
that checks the box's worktree out with the run's sparse list (`src tests frontend/src frontend/public/sounds
scripts docs data prompts codex-pokemon-strategy .claude`), at `646fab8c0f12e2c476a2532e44756ec3add5fafd`
(`<scratch>/after.head`), label `YGO-6-after`, its three files copied to `after.xml`, `after.pytest.log`,
`after_direct.txt`. Two earlier runs collected nothing: the exact command (label `after`) and the same script with
label `YGO-6-after` both got a YARD-only sparse worktree with no `tests/` ("No files were found in testpaths", 10
collection errors in under 3 s; `<scratch>/first_after_run/`, `<scratch>/second_run_yard_sparse/`).

Box, pytest's last line: base `249 failed, 19894 passed, 223 skipped, 156 xfailed` (2576 s); head `251 failed,
19906 passed, 223 skipped, 156 xfailed` (3358 s). The direct-run files are the same as the base's (`diff`: none).
`suite_diff.py` (`hd/base6` in the run's scratch folder) on `base.xml` and `after.xml` with `--direct base_direct.txt after_direct.txt`
(`<scratch>/suite_diff.txt`), 16 differences:

- NEW, all passed: the 14 Python tests of proof 1.
- CHANGED `tests.server.test_client_state_snapshots::test_client_state_matches_recording[yugioh]`: passed →
  failure, on purpose (the recording). Local reruns: base (hd-bots, read-only) passed twice, head failed twice.
- CHANGED `tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists`: passed → failure on the box
  (0.018 s; `_verify_fix` runs `python3 -m pytest` in a subprocess, which fails at once there). Local reruns: passed
  twice at the base and twice at the head (`<scratch>/rerun_base.txt`, `rerun_head.txt`). It reads no file this
  unit changed; CORE-5 met the same difference with the same sparse-list copy. Not this unit's; it does not count.

## Step 0's probes, at the base and the head

Server and engine (`<scratch>/probe_step0.py`, `probe_step0_base.txt`, `probe_step0_head.txt`):

| Probe | Base | Head |
|---|---|---|
| `client_fields` for the person at the first decision: slot lists (person / bot) | monster 0 / 1, spell & trap 0 / 1 | 5 / 5 and 5 / 5 |
| Extra Deck sizes | 0 / 0 | 0 / 0 (the field stays, HS-8's) |
| `mode_state` | `{}` | `{"ygo_cards": {...}}` |
| Mirror Force on Attack Position monsters in slots 0 and 1, Defense Position in slot 2 | zone `[defender]`, the survivor in slot 0 | `[None, None, defender]`, slot 2 |
| Dark Hole on three monsters (1 of A's, 2 of B's): the zones' lengths | 1, 2 → 0, 0 | 1, 2 → 1, 2, every slot `None` |
| `YGO_BATTLE_DAMAGE`, `source` the defender's monster, `attacker_id` Spirit Reaper | the discard fired (B's hand 1 → 0) | nothing fired (1 → 1) |
| `revive_from_graveyard` of A's card in B's graveyard, by B | on B's field and still in B's graveyard | on B's field, in no graveyard |

Client (vitest, the tables in proof 1): at the first decision a hand monster is `draggable` given the 5 slots
(the base's `[]` gave no empty slot: the play note's break 6); in Main Phase 1 the base offered no Attack because a
click on my monster never selected it; a hand Level 5 monster's Normal Summon sent `targets: []` at once; Monster
Reborn's Activate sent `targets: []` at once; a selected set Trap and a selected face-up Tribe-Infecting Virus got
no control (the Virus was not even selected); the panel did not close on Escape; a store holding the last match's
state while `matchId` is new drew the last match (`m1-cyl` on the board, no fetch of `m-2`).

## Tests added, deleted, rewritten, changed in outcome

- Added: the 14 Python tests and 20 vitest tests listed in proof 1.
- Deleted: none. Rewritten: none.
- Changed in outcome: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[yugioh]`,
  passed → failed, on purpose (steps 1 and 2); the wave's integration re-records it.

## Recording differences

Recorded after each step to `<scratch>/yugioh.step1.json`, `yugioh.step2.json`, `yugioh.head.json` and compared
path by path (`<scratch>/recdiff.py`).

1. **Step 1** (`32f1b4ae4`), 528 paths, all of one kind: in every one of the 36 snapshots each seat's
   `monster_zones` and `spell_trap_zones` list gains `null` entries up to 5 (every difference is an absent entry
   becoming `null`; checked by script). The recorded game holds one Dark Hole (the person's, turn 2); after it the
   engine's lists hold `None` where they were empty, which the 5-slot state shows the same way, so no card moved.
2. **Step 2** (`5e9947029`), 36 paths: `mode_state` becomes `{"ygo_cards": {...}}` in every snapshot. In each, the
   keys are exactly the viewer's hand and field cards (checked for all 36); the entries are 39 with `tributes`,
   29 with `targets`, 81 empty; none has `options` (no card has `ygo_activation` at this head) or `effect` (no
   face-up monster in this game has an effect the engine takes).
3. Steps 3 to 5 and `646fab8c0`: no difference (the head recording equals step 2's).

Base fixture against the head: 564 paths, exactly these two kinds.

**The `_ygo_move` patch** (YGO-5's, re-proved; applied to a scratch copy, `<scratch>/snapshot_recorder_patched.py`,
diff in `<scratch>/recorder_patch.diff`; the recorder is not edited):

```python
        if atype in _YGO_REQUEST:
            tributes = payload.get("tribute_ids") or []
            req = _request(action_type=atype, player_id=human, card_id=payload.get("card_id"),
                           targets=[list(tributes)] if tributes else None)
        elif atype in ("YGO_ACTIVATE_SPELL", "YGO_ACTIVATE_TRAP", "YGO_ACTIVATE_MONSTER_EFFECT"):
            targets = payload.get("targets") or []
            req = _request(action_type="YGO_ACTIVATE", player_id=human, card_id=payload.get("card_id"),
                           targets=[list(targets)] if targets else None)
```

Run at `646fab8c0` with a scratch-only log of each request and answer (`PYTHONHASHSEED=0 python3
<scratch>/snapshot_recorder_patched.py yugioh --out <scratch>/yugioh.patched.json`, log `<scratch>/patched_requests.json`):
16 requests; 13 accepted (`(True, "")`), among them the person's Tribute Summon of Dark Magician Girl with
`targets: [[the tribute]]` on turn 8 and two targeted Spell activations; 3 refused, each with the engine's own
`last_refusal` word for word: the set Magic Cylinder, offered by YGO-7's legal list with no target (YGO-5's known
break), "Choose a target for Magic Cylinder: a face-up Attack Position monster your opponent controls." on turns
4, 6 and 8. Every request was answered as the engine answers it. Against the head recording: 38 snapshots instead
of 36 and 335 differing paths, from decision point 9 on (each refusal is one more decision point on turns 4 and 6,
and turn 8 differs by the Tribute Summon); the bot still wins on turn 9 with the person at 0 LP. The wave's
integration applies the patch over HS-8's recorder.

## What the brief asked that I did not do, and why

- Proof 8's command as written: the box's run under the label `after` collected nothing (proof 8); the run that
  counts used my own copy of the script with the run's sparse list, under the label `YGO-6-after`.
- Step 0.1's client half (`tsc`, the whole vitest at the base) ran at the end instead of first, by the same
  reverse-apply method; the counts are in proof 3.
- Every other step was done as written. The brief's guess that the vitest cannot measure a layout held; the height
  was measured in a browser instead.

## Breaks for other units

- `extra_deck_sizes` in `src/server/models.py:521` and `frontend/src/types/game.ts:445` (HS-8 this wave, then
  their next owner): no client reads it now; `modes/ygo.py` still fills it.
- YGO-8: `_effect_ready` in `modes/ygo.py` is the mode's copy of the engine's monster-effect check; replace it
  with YGO-7's legal list once the server reads it.
- MTG track (`ChoiceModal.tsx`): nothing lacking for the discard choice.
- Kit (FE-5's files): no change needed.
- `GameViewLayout.tsx` (`components/brand`, no unit this wave; for the coordinator): its header is 57 px (56 px
  strip, 1 px border) while its body's minimum height is `calc(100vh - 3.5rem)`, so every game view scrolls by 1 px
  (measured 901 at 900 and 769 at 768 here).
- YGO-7: the legal list still offers an untargeted Magic Cylinder (refused three times in the patched recorder's
  game).
- YGO-14 / the wave's integration: `test_each_targeted_card_in_a_served_deck_is_sent_with_its_targets` reads every
  declaring card of the served decks and asserts its board holds a legal target for each; a new declaration whose
  target that board lacks fails with the card's name. `ygo_activation` is read by name only.
- The coordinator (the suite box): `remote_suite.sh`'s label `after` shares the box's `hd/wt/after` and
  `hd/out/after` between units, and the box's repository hands a new worktree a YARD-only sparse checkout (no
  `tests/`), as CORE-5 found. My first run (label `after`) checked `hd/wt/after` out at `646fab8c0` and cleared
  `hd/out/after`; my second (label `YGO-6-after`) left `hd/wt/YGO-6-after`, branch `hd-suite/YGO-6-after` and
  `hd/out/YGO-6-after` on the box.
