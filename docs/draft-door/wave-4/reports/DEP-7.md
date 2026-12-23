# DEP-7 report: a person plays every Depths card type, uses abilities, and reads true costs

Base `360f486bf9d7b959676b83b138be66c6ae843623` (hd-bots, wave 4). Branch `hd-w4/DEP-7`. Code head `82f0bc89f`; the commit after it adds this report only.

## Commits, in order

| Commit | Step | What |
|---|---|---|
| `1ed6b9bee` | 1 | `handle_action` refuses an answer id that is not a string |
| `9f1171c2e` | 2 | `DEPTHS_PLAY_CARD` plays a hand card by its type; its log line says what happened |
| `5b6089ac6` | 3 | real `depths_cost` on hand and board; `mode_state.depths_cards` |
| `502319b15` | 3 | test: the cost test reads the state before any play |
| `fc3b58715` | 3 | test: the hand's costs are checked before the card entries |
| `a2d6275c4` | 4 | the board, the hook and the view; their vitest |
| `c2fabed64` | 5 | the Ultra prompt |
| `82f0bc89f` | 4 | a tile that takes a click stops it reaching its band; test typing |
| (next) | — | this report |

## Files changed (base to code head, added / removed)

| File | + | − |
|---|---|---|
| `src/server/modes/depths_mode.py` | 203 | 17 |
| `tests/test_depths_client_play.py` (new) | 342 | 0 |
| `frontend/src/games/depths.tsx` | 473 | 152 |
| `frontend/src/games/depths.test.tsx` | 335 | 1 |
| `frontend/src/hooks/useDepthsGame.ts` | 17 | 23 |
| `frontend/src/pages/DepthsGameView.tsx` | 0 | 2 |
| `frontend/src/pages/DepthsGameView.test.tsx` (new) | 135 | 0 |
| `prompts/ultra_ai/depths.md` | 19 | 19 |

## Open items, reproduced at the base

1. **No ability button.** `git grep -n onActivateAbility HEAD -- frontend/src/games/depths.tsx` → only `depths.tsx:587` (the prop's type); the board does not destructure or call it. The hook sent `ability_id: opts.abilityId` (`useDepthsGame.ts:67`); the server reads `ability_index` (`depths_mode.py:177`).
2. **`canIntercept` unread.** `git grep -n canIntercept HEAD -- frontend/src` → `SpectatorGameBody.tsx:390`, `depths.test.tsx:156`, `:318`, `depths.tsx:575` (the prop type), `useDepthsGame.ts:158`, `:224`, `DepthsGameView.tsx:40`, `:162`, `ReplayView.tsx:326`; no read inside the board.
3. **A list `attacker_id`.** Through `tests/test_depths_turn_server.py`'s `_running`, at the person's Maneuver prompt, `DEPTHS_DECLARE_ATTACKERS` with `attackers=[{"attacker_id": [<Coastal Raider id>], "target_id": <bot Flagship id>}]`:
   ```
   answer: (False, 'The game did not take the move')
   loop task done: True
   loop task exception: TypeError("unhashable type: 'list'")
   ```
   The game loop died; the request came back as an ordinary refusal after its 5 s wait.
4. **The Ultra prompt.** `prompts/ultra_ai/depths.md:29-30` named `box_of_horrors_plan.md` and `night_rush_plan.md`; `:49` the phases `DIVE` / `MANEUVER` / `ENGAGEMENT` / `REGROUP` / `SURFACE`; `:78` "ENGAGEMENT phase." for `DEPTHS_DECLARE_ATTACKERS`; `:79` `DEPTHS_DETECT` "Sent during opponent's ENGAGEMENT"; `:81` End "Forces phases … to auto-advance".

Step 0 at the base: the Depths tests `682 passed, 1 xfailed`; `snapshot_recorder depths` and `test_depths_event_log_unchanged.py --out` each equal their committed fixture; `depths.test.tsx` 11 passed; `tsc --noEmit` exit 0; `ruff check --select F` on `depths_mode.py`: `All checks passed!` (0).

## Proofs

Run from the worktree with `PYTHONPATH=.`; vitest with a scratch config that spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir` in scratch, `--minWorkers 1 --maxWorkers 2`.

**1. Regression tests fail at the base and pass at the head.** Each base run: `git diff 360f486bf..HEAD -- <the step's source files> | git apply -R`, run, `git checkout -- <files>`, `git status --short` empty.

- Step 1 (`depths_mode.py` reversed), `pytest tests/test_depths_client_play.py` (the file then held the step-1 tests):
  ```
  E           TypeError: unhashable type: 'list'
  src/engine/depths_turn.py:937: TypeError
  E           assert ((False, 'x: ...essel'), True) == ((False, 'tar...ct id'), True)
  FAILED tests/test_depths_client_play.py::test_a_list_attacker_id_is_refused_and_the_game_goes_on
  FAILED tests/test_depths_client_play.py::test_each_answer_id_and_band_must_be_a_string
  2 failed in 6.26s
  ```
  Head: `2 passed in 1.15s`.
- Step 2 (`depths_mode.py` reversed), the whole file at that commit: `15 failed, 1 passed in 7.25s`. The one that passes is the Coastal Raider shortfall case, which holds at the base (a Vessel was always deployed). Sample reasons: `assert (False, 'Card...not a Vessel') == (True, 'Spell cast')`, `== (True, 'Attached')`, `assert ['Human acted.'] == ['Human deployed Coastal Raider.']`. Head: `16 passed in 1.99s`.
- Step 3 (`depths_mode.py` reversed), `-k "client_reads or card_with_a_target"`:
  ```
  E       AssertionError: assert {} == {'sc': 0, 'tc': 2}
  E       KeyError: 'depths_cards'
  E           KeyError: 'depths_cards'
  3 failed, 16 deselected in 1.64s
  ```
  Head, the whole file: `19 passed in 2.33s`.
- Step 4 (`depths.tsx`, `useDepthsGame.ts`, `DepthsGameView.tsx` reversed), `vitest run src/games/depths.test.tsx src/pages/DepthsGameView.test.tsx`: `Tests 17 failed | 13 passed (30)`; the 17 are every new test but two: "casts an Action with no target at once" (the base's Play already sent a non-Mine card's id) and "marks a card you cannot pay for as not playable" (the base hook compared T and S; the base server sent `{}`, which step 3 fixes). Head: `Test Files 2 passed (2)`, `Tests 30 passed (30)`.

**2. The new file twice:** `python3 -m pytest -q -p no:cacheprovider tests/test_depths_client_play.py` → `19 passed in 2.87s`, `19 passed in 2.37s`.

**3. The Depths tests** (step 0's command) at the head: `701 passed, 1 xfailed in 8.09s` (682 + the 19 new). `tests/test_depths_turn_server.py` and `tests/test_depths_human_combat.py` unchanged: 29 passed; `tests/ai/depths`: `131 passed`.

**4. The client.** `vitest run … src/games/depths.test.tsx src/pages/DepthsGameView.test.tsx` → `Tests 30 passed (30)`; also `ReplayView.test.tsx`, `SpectatorView.test.tsx`, `WatchLive.test.tsx`, `useCardInspector.test.ts` with them: `Tests 56 passed (56)`. `npx tsc --noEmit` → exit 0 (it type-checks `ReplayView.tsx` and `SpectatorGameBody.tsx` against the widened props). `npm run build -- --outDir <scratch>/dist --emptyOutDir` → exit 0, `✓ built in 1.66s`. `hd-bots/frontend/node_modules/.vite`: the mtimes of its 34 entries, listed before step 0 and after the build and after `ci_quick`, are identical (`diff` empty).

**5. Deletions have no caller.**
```
$ git grep -n canIntercept HEAD -- frontend/src
HEAD:frontend/src/components/spectator/SpectatorGameBody.tsx:390:      canIntercept={noopFalse}
HEAD:frontend/src/games/depths.test.tsx:158:      canIntercept={noopFalse}
HEAD:frontend/src/games/depths.test.tsx:320:      canIntercept={noopFalse}
HEAD:frontend/src/games/depths.tsx:680:  canIntercept?: (card: CardData) => boolean;
HEAD:frontend/src/pages/ReplayView.tsx:326:        canIntercept={() => false}
$ git grep -n ability_id -- frontend/src/hooks/useDepthsGame.ts
(exit 1, nothing)
```
The same `canIntercept` grep over `.claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md` finds the same five lines. The hook's `canPayCost` (deleted; `chargeShortfall` replaces it) has no Depths caller; the only other `canPayCost` is `useMinecraftGame.ts`'s own.

**6. Lint:** `ruff check --select F --output-format concise src/server/modes/depths_mode.py` → `All checks passed!` (0, as at step 0).

**7. `ci_quick`:** `TMPDIR=<scratch>/tmp scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 depths` (the domain run, no escalation: `depths_mode.py` is not a shared path) → exit 0:
```
701 passed, 1 xfailed in 8.80s
==> Frontend changed — running vitest and the build...
    Test Files  66 passed (66)
    Tests  584 passed (584)
    OK
ci_quick: depths passed.
```
Its build writes `frontend/dist` in the worktree (ignored); I removed it after.

**8. The server imports:** `python3 -c "import src.server.main"` → exit 0.

**9. suite_diff:** see "Suite".

**The recordings, here on this Mac** (`tests/server/test_client_state_snapshots.py`): at the base checkout (hd-bots, `360f486bf`) `14 passed in 29.54s`; at the head `FAILED …::test_client_state_matches_recording[depths]`, `1 failed, 13 passed in 29.88s`, the change on purpose (below). `tests/test_build_yard.py` reads nothing I touched. The event-log recording at the head equals step 0's (`events.head == events.base: True`).

## The request contract as built

`DepthsModeAdapter.handle_action`, in order:

1. **The id check** (every action type, before anything else; nothing reaches the engine and no log line is written). For each row of `attackers` and of `interceptors`:
   - a row that is not a dict → `(False, "Each of attackers must be an object")` (or `interceptors`);
   - `attacker_id`, `target_id` or `interceptor_id` present, not null and not a string → `(False, "<field> must be an object id")`;
   - `firing_band` present, not null and not a string → `(False, "firing_band must be a band name")`.
   A missing key is left to the engine's own refusals.
2. `Not your turn` for any type but the two defence answers, as before.
3. **`DEPTHS_PLAY_CARD`** looks the card up in the requester's hand:
   - not in the hand → `(False, "<id>: not in your hand")`, or `"<name>: not in your hand"` when the card is in a public zone (battlefield, graveyard, exile); a card in another hand or a library is named only by id. No `card_id` → `"Choose a card to play"`;
   - `DEPTHS_VESSEL` → `DEPTHS_DEPLOY_VESSEL` with `card_id` and `depth_band` (none: the engine's default, the card's band or SURFACE);
   - `DEPTHS_MINE` → `DEPTHS_LAY_MINE` with `depth_band`, else the card's `depths_default_depth`, else `"Choose a band for <name>"`;
   - `INSTANT`, `SORCERY`, `ENCHANTMENT` → `DEPTHS_CAST_SPELL` with `targets` = the first id of each row;
   - `DEPTHS_CREW`, `DEPTHS_WEAPON` → `DEPTHS_ATTACH` with `target_id` = `targets[0][0]`; with no target, `"Choose a Vessel for <name>"`;
   - any other type (no Depths card has one) → `"<name> cannot be played"`.
   Then the engine answers as for the explicit type: its refusals (`"Needs 2T, you have 1T"`, `"Card is not a …"`, `"Cannot attach to opposing permanent"`, …) come back unchanged, and nothing is paid or logged on a refusal.
4. `DEPTHS_DEPLOY_VESSEL`, `DEPTHS_LAY_MINE`, `DEPTHS_CAST_SPELL`, `DEPTHS_ATTACH`, `DEPTHS_ACTIVATE_ABILITY` and every combat answer map as before (the recorder's human still sends `DEPTHS_DEPLOY_VESSEL`; its recording at step 2 equals the base's).
5. **Log line** for an accepted `DEPTHS_PLAY_CARD`: `"<player> deployed <card>."`, `"<player> laid a mine."`, `"<player> cast <card>."`, `"<player> attached <card> to <host>."` (with `fits_log_line` false, `"<player> attached <card>."`). Event type stays `depths_play_card`.

## The client fields as built

- **`depths_cost`** on every card of the viewer's `hand` and of `battlefield`: `{"tc": n, "sc": n}`, plus `"either": n` when the cost has a part either pool pays and `"x": "T" | "S" | "either"` when it has an X, from `parse_charge_cost(obj.characteristics.mana_cost)`. One serializer, `DepthsModeAdapter.serialize_card` (the `base.py` hook): a battlefield object goes through `session._serialize_permanent` with a Vessel's current hull, anything else through `session._serialize_card`. `client_fields` builds `hand` from `session.game.get_hand(viewer_id)` (empty with no viewer) and `battlefield` with it. Graveyards are still the session's (`depths_cost {}`; below).
- **`mode_state.depths_cards`**, keyed by object id. Examples from a live match (ids shown by name):
  - a hand card: `"Magnetic Mine": {"play": "mine", "default_band": "PERISCOPE", "target": null}`; a Vessel: `{"play": "deploy", "default_band": "SURFACE", "target": null}` (`default_band` is the printed band, else SURFACE, the engine's fallback); an Action: `{"play": "cast", "target": null}` (`target` is `card_def.depths_target` whole once DEP-6 sets it);
  - an attachment: `"Forward Torpedo Tube": {"attached_to": "<Coastal Raider>", "charges": 3}` (a Crew: `{"attached_to": …}` alone; `charges` is the Weapon's live `state.depths_weapon_charges`, else its printed count);
  - a permanent with abilities, controlled by the viewer: `"Battery Reroute": {"abilities": [{"index": 0, "cost": {"tc": 2, "sc": 0}, "text": "{2T}: gain 1 SC", "targets": 0, "used": false}, {"index": 1, "cost": {"tc": 0, "sc": 2}, "text": "{2S}: gain 1 TC", "targets": 0, "used": false}]}`; the Tube's host: `{"abilities": [{"index": 0, "cost": {"tc": 1, "sc": 0}, "text": "{1T}: deal 1 damage to a target Vessel", "targets": 1, "used": false}]}`. `used` is true when once-per-turn and used this turn, or once-per-game and used.
  The other seat's hand cards and the abilities of permanents the viewer does not control are never sent.

## The board as built

- **Costs.** Hand faces show cost chips (`2T`, `1S`, `2T/S` for either, `XT`/`XS`/`XT/S`); a cost of nothing reads `0`; "Free" is gone. The inspector's cost line is the same text. The hook's `canPlayCard` uses `chargeShortfall` (the engine's `shortfall` ported: an either part draws on what the two pools have left; X counts 0), and the inspector's disabled Play names the reason: `"Not your turn"` or the shortfall (`"Needs 2T, you have 1T"`). A board tile's cost shows in its inspector, not on its face (no new words at rest).
- **Play by type** (the inspector's Play, from `depths_cards[id].play`; a missing entry falls back to Mine or Vessel by type):
  - `deploy`: sends with no band (the engine's default); a drag or click-prime onto a band sends that band;
  - `mine`: the band pick that exists ("Lay Mine" in the ladder header);
  - `cast` with no `target`: sends at once; with a `target`: **target mode** (below);
  - `attach`: **host mode** (target mode over your Vessels other than the Flagship); the click sends `targets: [[host]]`.
  Only a playable `deploy` or `mine` card lists the bands as valid zones.
- **Target mode** (for a card or an ability): entered from Play or from an ability button whose `targets` is above 0; the legal tiles carry an amber frame (`data-aimed`): for a card, Vessels of the `side` named (`opp`, `own`, `any`), Flagships only when `flagship` is true; for a host, your non-Flagship Vessels; for an ability, every Vessel tile, Flagships included (the engine checks no ability target; DEP-8). A click on a legal tile picks it; the `count`th pick sends (`onPlayCard(id, undefined, [[a], [b]])` or `onActivateAbility(source, index, [[a]])`); with `count` above 1 a "Confirm (n)" button sends fewer. Left by Escape, by "Cancel" (in the ladder header, with the card's or source's name), by sending, or when your turn or the phase changes. While aiming, a click on a tile that is not legal does nothing.
- **Abilities.** The Selected Vessel panel lists your selected Vessel's abilities, and the Doctrine panel your Doctrines', as buttons: cost chips and the text without its leading `{cost}:`. A button is disabled with its reason as its tooltip: `"Not your turn"`, `"Already used"` (the engine's word for both limits) or the shortfall. The hook sends `source_id`, `ability_index` and `targets`.
- **Selection.** On your turn any of your non-Flagship Vessels can be selected, so a summoning-sick or fired Vessel can dive, surface or use an ability; only one that `canUseVessel` accepts stages an attack.
- **Doctrines and attachments.** The Doctrine panel lists the Doctrines on the battlefield, yours first (yours green, theirs red, rules text on hover), with your abilities; with none, no panel ("No active Doctrines." is gone). Under each Vessel tile (Flagships too), its attachments show as name chips; a Weapon's chip ends with its charges.
- **Inspect.** A right-click (default prevented) on any Vessel or Flagship tile, Mine, Doctrine or attachment chip opens the inspector: name, cost, type line, current power and hull, rules text, and when they apply Damage, On (the host) and Charges. Tiles no longer use `disabled` (it swallows the right-click), but `aria-disabled`; a tile that takes a click stops it, so it no longer also plays a primed hand card at its band (found while building: a primed hand Vessel deployed on a click that selected a Vessel; regression test "takes a click on a tile as the tile, not as its band").
- **Props.** No required prop added. `onPlayCard(cardId, depthBand?, targets?)` and `onActivateAbility(sourceId, abilityIndex?, targets?)` are widened; `canIntercept` is optional and unread. The hook and the view no longer have `canIntercept`. A refusal stays in the view's banner until the next move is taken (the hook now clears it on success).
- **Words at rest** (`frontend/src/test/wordsAtRest.ts` on one mid-game render: your Maneuver, 2 Flagships, 3 + 2 Vessels, a Mine, 5 hand cards; happy-dom has no layout, so the whole render is counted): (a) no Doctrine or attachment in play: base data at the base board **136**, head **134** (−"Doctrine No active Doctrines.", −5 "Free", +7 cost chips that carry a letter); (b) with a Doctrine of each seat and a Crew under a Vessel: base **136** (none of them drawn), head **148** (+the two Doctrine names, Battery Reroute's two buttons, the Crew's chip). No word is outside a button, a cost, a name or the panel's existing title.

## Recordings

Recorded to scratch after steps 2 and 3 and at the head (`python3 -m tests.server.snapshot_recorder depths --out`), every differing path grouped:

- **Step 2:** none (equal to the base recording).
- **Step 3** (and the head, which equals step 3's): 162 snapshots → 162, 4,642 paths:
  - `hand[].depths_cost.tc` and `.sc` added in every snapshot (1,006 paths each): the real cost instead of `{}`;
  - `battlefield[].depths_cost.tc` and `.sc` added (1,234 paths each);
  - `mode_state` added in every snapshot (162): `{"depths_cards": …}` with the viewer's hand cards (`play`, `default_band`, `target`); no attachment and no ability is in play in the recorded game, and no cost there has an either or X part.
  No id renumbered and nothing else changed. The event-log recording is unchanged.

`tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]` changes on purpose. No `--write`, no fixture committed.

## Tests added, deleted, changed

- Added, `tests/test_depths_client_play.py` (19 ids): `test_a_list_attacker_id_is_refused_and_the_game_goes_on`, `test_each_answer_id_and_band_must_be_a_string`, `test_a_vessel_deploys_at_its_default_band_or_the_band_sent`, `test_a_mine_is_laid_at_the_band_sent_or_its_own`, `test_an_action_with_no_target_is_cast`, `test_a_targeted_action_is_cast_with_its_target`, `test_a_doctrine_is_cast_onto_the_battlefield`, `test_a_crew_is_attached_to_the_vessel_sent`, `test_a_weapon_attached_gives_its_host_an_ability`, `test_a_crew_with_no_vessel_named_is_refused_and_costs_nothing`, `test_a_card_the_person_cannot_pay_for_is_refused_with_the_shortfall[…]` × 5, `test_a_card_outside_your_hand_is_refused_without_its_name`, `test_the_client_reads_real_costs_and_how_each_card_plays`, `test_the_client_reads_abilities_attachments_and_charges`, `test_a_card_with_a_target_sends_it`.
- Added, vitest: 16 in `frontend/src/games/depths.test.tsx` (costs 2, plays 6, abilities 3, Doctrines and attachments 3, inspect 2) and 3 in the new `frontend/src/pages/DepthsGameView.test.tsx`.
- Deleted: none. Existing tests unchanged in body; `depths.test.tsx`'s two old renderers still pass `canIntercept`.
- Outcome changed on purpose: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]` (passed → failed; the integration re-records). No test in a file I do not own flips otherwise (see "Suite").

## For DEP-6 and the integration

- **The board asks for a target once `depths_target` exists.** Server: `test_a_card_with_a_target_sends_it` patches `DEPTHS_CARDS["Crush-Depth Charges"].depths_target = {"side": "opp", "flagship": False, "count": 1, "subtype": None}` and the client state carries it whole as `depths_cards[id]["target"]`. Board: "aims a targeted Action at the opponent's Vessels only and sends the one clicked" gives that entry and sees Play enter target mode with only the opponent's Vessel framed (not either Flagship, not your Vessel), and the click send `onPlayCard('h1', undefined, [['o1']])`. Without the attribute (every card at this base) an Action is cast at once with no target, and the engine's own pick stands.
- **Read as written, with these readings:** the server passes `depths_target` whole (extras `subtype` and `bands` included); the board reads only `side`, `flagship` and `count`. A `count` of 0 or missing is treated as 1. A sent target the engine refuses comes back as its reason in the banner.
- **The band surcharge:** my deploy test sends Salvage Diver to PERISCOPE, above its own DEEP, so its price holds with DEP-6's surcharge; the Coastal Raider test sends no band.

## Not done

- `game.ts`'s `ActionType` still lacks `DEPTHS_CAST_SPELL` and `DEPTHS_ATTACH`, and `CardData.depths_cost` lacks `either` and `x`; the board routes through `DEPTHS_PLAY_CARD` and reads the cost through its own `DepthsCost` (SRV-3, as briefed).
- No per-band deploy price on the drop target (DEP-9, after DEP-6), no X choice (DEP-6/8/9).
- Graveyard cards still carry `depths_cost {}`: the session serializes graveyards with `_serialize_card` unless the engine adapter uses the Pokémon serializer (`session.py:580-588`, not mine). The board shows only the graveyard's count.

## Breaks met that belong to another unit

- DEP-9: `ReplayView.tsx:326` and `SpectatorGameBody.tsx:390` pass the board a `canIntercept` it no longer reads, then the optional prop goes. "Click an enemy Vessel or the enemy Flagship to fire." now also shows when the selected Vessel cannot fire (selection is wider; the sentence is DEP-9's to cut). The phase label, the other standing sentences, "ping +nS", the log lines (`"Human declared attackers."` and the rest) and the end screen, as briefed. The hand face still prints a line of rules text and the cost chips count as words (`2T`), so the faces are over 8 words.
- DEP-8: `activate_ability` checks only the number of targets, so the board offers every Vessel, Flagships included, to an ability; one legal-actions function would let the board frame only legal targets and take its disabled reasons from the engine. The dispatch passes no X (`depths_turn.py:1083-1087`).
- SRV-3: `game.ts` lacks `DEPTHS_CAST_SPELL`, `DEPTHS_ATTACH`, `depths_cost.either` / `.x` and a type for `mode_state.depths_cards`.
- `session.py`'s owner (MTG track; SRV-3 for the dead fields): `_serialize_permanent` and `_serialize_card` read `card_def.depths_cost` (`session.py:2254-2260`, `:2304-2310`), which no card has; the Depths adapter now sets the cost itself, so those reads are dead for every mode.
- Recorder (`tests/server/snapshot_recorder.py`, no owner this wave): its human sends `DEPTHS_DEPLOY_VESSEL` for every hand card, refused for non-Vessels (`[recorder] refused: ('Card is not a Vessel',)` in its log); with `DEPTHS_PLAY_CARD` the recording could cover every card type.

## Suite

At code head `82f0bc89f382a03329daae8091748500470f8ccd` (`after.head`), with the run's own commands, on the Linux suite box like the base files:

```
SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <worktree> <scratch>/hd/w4/DEP-7 after
python3 <scratch>/hd/base4/suite_diff.py <base4>/base.xml <DEP-7>/after.xml --deleted --direct <base4>/base_direct.txt <DEP-7>/after_direct.txt
```

The suite: `254 failed, 15630 passed, 216 skipped, 162 xfailed, 50 warnings in 715.15s` (base: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). `suite_diff`: `16243 base ids, 16262 after, 20 differences` (exit 1, for these only):

- 19 `NEW tests.test_depths_client_play::<each test>: passed`, this unit's file;
- `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[depths]: passed -> failure`, the recording id, changed on purpose (Recordings).

The direct-run files differ in nothing. The one changed id, rerun here twice at the base checkout and twice at the head: `1 passed`, `1 passed`; `1 failed`, `1 failed`; not flaky. Tests deleted: none. This report's commit changes only this file.
