# SCP-5 report: the SCP board on the kit, and a person's own decisions

Branch `hd-w5/SCP-5`, base `876b2401914e0e6478f44cd9dac55ba9a194e253` (wave 4 merged, plus the wave-5 briefs; no source differs from `ce560a848`). Scratch files are in the run's scratch folder under `hd/w5/SCP-5/`.

## What a player sees now

- **A person decides their own SCP choices.** When the bot's run meets a face-down layer the person can pay for, the bot's turn stops, the banner reads "Rez Blast Door?", the layer and the run's cell are lit, and two buttons answer: "Rez Blast Door for 4" and "Leave Blast Door unrezzed". The bot's turn then goes on. The breaker a sentry the person rezzed trashes is theirs to pick. Ending a turn over the hand limit asks each discard, one at a time, with "Discard down to 6" in the banner; no card leaves the hand unasked.
- **Placement and Activate.** Selecting a hand card lights the places the server offers for it: a new cell, an empty walled cell, any cell, HQ, Research or Archives. Clicking a lit place plays the card there. An operation plays from a Play control. Site Director and Mobile Task Force activate from their face. A card offered only disabled says why on hover.
- **A board read by eye.** Every card is a face of name and icons with numbers; each icon and number names itself on hover and links to its glossary entry. Cells show heat against threshold. Layers show type, strength and rez cost wherever the viewer may see them. A score area lists contained anomalies with Value. Hover shows rules text, and right-click opens the Inspector.
- **The kit.** The turn banner (whose turn, or the prompt), the log of both seats with SCP's icons, refusals at the controls (a socket refusal too), and the end screen with the cause in words, the final numbers, Rematch and Back to Draft.
- **One board.** Replays and spectators draw the same parts read-only; the header names the cause in words.
- **Fog and size.** The state no longer carries the generic `battlefield` and `graveyard` lists. No face-down Foundation card's name reaches an Insurgency viewer, and seed 1's last state went from 93,967 bytes to 15,669 (a different game at the head, since the person now decides its discards and rezzes; the two lists were 74,455 bytes of the base's).

What did not change: the rules and the engine, how either legacy bot chooses, a person's break during their own run (the stand-in's "break"), `/bot-game`, the existing `scp` keys, and the request of every `main` action.

## Commits, in order

| Commit | Step | What |
|---|---|---|
| `048d5014f` | 1 | `client_fields` sends `battlefield: []`, `graveyard: {}` and the new `scp` keys; `tests/test_scp_server_client.py` (5 tests) |
| `f4ad8f4a2` | 2, 8, 9 | A person's rez, sentry choice and discards wait for the person; answers as `SCP_ACTIVATE` + `ability_id`; the gate is the deciding seat; the layer stopgap deleted; 6 more server tests; the walk's and the server-turn tests' `settle`; the two replaced tests |
| `e592a79aa` | 3, 4, 5, 6 | The hook, the shared parts (`SCPParts.tsx`, `SCPTerms.ts`), `SCPBoard`, the page on the kit, the page's tests. One commit: the hook's new `dispatch(offer)` and the page must change together to build |
| `61b16c55d` | 7 | `frontend/src/test/corpus/scp.test.tsx` |
| this report's commit | report | `docs/draft-door/wave-5/reports/SCP-5.md` |

## Files changed (added / removed, base to `61b16c55d`)

| File | + | − |
|---|---|---|
| `src/server/modes/scp.py` | 189 | 52 |
| `tests/test_scp_server_client.py` (new) | 409 | 0 |
| `tests/test_scp_server_turns.py` | 98 | 72 |
| `tests/play/test_walk_scp.py` | 5 | 4 |
| `frontend/src/hooks/useSCPGame.ts` | 98 | 77 |
| `frontend/src/pages/SCPGameView.tsx` | 175 | 331 |
| `frontend/src/pages/SCPGameView.test.tsx` | 271 | 76 |
| `frontend/src/components/game/SCPBoard.tsx` | 18 | 134 |
| `frontend/src/components/game/SCPParts.tsx` (new) | 542 | 0 |
| `frontend/src/components/game/SCPTerms.ts` (new) | 119 | 0 |
| `frontend/src/test/corpus/scp.test.tsx` (new) | 116 | 0 |
| `docs/draft-door/wave-5/reports/SCP-5.md` (new) | this file | |

## Proofs

### 1. Each regression test fails at the base and passes at the head (passed)

Server, with `git diff 876b24019..HEAD -- src/server/modes/scp.py | git apply -R`, then `git checkout -- src/server/modes/scp.py` (`git status --short` clean after):

```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider \
    tests/test_scp_server_client.py::test_no_state_sent_to_the_insurgency_names_a_face_down_foundation_card \
    tests/test_scp_server_turns.py::test_a_bot_run_that_meets_the_persons_layer_asks_the_person_to_rez_it \
    tests/test_scp_server_turns.py::test_a_person_over_the_hand_limit_chooses_each_discard \
    tests/test_scp_server_client.py::test_a_layer_goes_where_the_person_plays_it_and_a_layer_with_no_place_is_refused
# base source:
E       AssertionError: assert ['SCP-FBN-900...Site Funding'] == []
E         Left contains 4 more items, first extra item: 'SCP-FBN-9000 Worldspine Wurm'
E       AssertionError: the bot's turn stops at the person's rez            (rez and decline)
E       AssertionError: no card leaves the hand unasked
E       AssertionError: assert (True, 'Action accepted') == (False, 'Choo...here it goes')
5 failed in 1.64s
# head:
5 passed in 1.15s
```

Client, with the five client source files reversed the same way (`useSCPGame.ts`, `SCPGameView.tsx`, `SCPBoard.tsx`, and the two new files deleted), then restored:

```
$ npx vitest run --config <scratch>/vitest.scp5.config.ts src/pages/SCPGameView.test.tsx -t regressions
# base source:
   × keeps a state pushed while End Turn was out over End Turn's own answer
     → expected { match_id: 'm1', …(3) } to be { match_id: 'm1', …(3) } // Object.is equality
   × shows a refusal that came by socket, and the next move clears it
     → Unable to find an accessible element with the role "alert"
   × shows an asset's rules text on hover and opens the Inspector on right-click
     → Unable to find an accessible element with the role "tooltip"
      Tests  3 failed | 27 skipped (30)
# head:
      Tests  3 passed | 27 skipped (30)
```

### 2. The server tests (passed, but for the five changed on purpose)

```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp*.py tests/play/test_walk_scp.py \
    tests/test_mode_adapter_dead_llm.py tests/server tests/ai/scp          # at f4ad8f4a2; no Python changed after
FAILED tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[61]
FAILED tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[4]
FAILED tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[45]
FAILED tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[5]
FAILED tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[scp]
5 failed, 472 passed in 233.65s
```

Step 0's run of the same files at the base: `466 passed`. The five failures are the recording and the four corpus comparisons (section "Recordings"). The six walks pass (`test_a_seeded_walk_meets_no_break[0..5]`), and so does every planted-fault test, unchanged.

### 3. The client (passed)

```
$ npx vitest run --config <scratch>/vitest.scp5.config.ts src/pages/SCPGameView.test.tsx src/test/corpus/scp.test.tsx \
    src/pages/ReplayView.test.tsx src/pages/SpectatorView.test.tsx src/components/draft
 Test Files  11 passed (11)
      Tests  118 passed (118)
$ npx tsc --noEmit                      # exit 0 (base: exit 0)
$ npm run build -- --config <scratch>/vite.scp5.config.ts --outDir <scratch>/dist --emptyOutDir
✓ built in 3.09s
$ npx vitest run --config <scratch>/vitest.scp5.config.ts --minWorkers=1 --maxWorkers=4     # the whole client suite
 Test Files  71 passed (71)
      Tests  652 passed (652)
```

The scratch configs import the client's own and set `cacheDir` in the scratch folder (FE-1's pattern).

### 4. The word budget (passed)

`frontend/src/test/corpus/scp.test.tsx` renders each corpus state whose `scp.legal` offers the person something through the live page and runs `checkAtRest(root, { flavors: [] })`; it also checks that every card the state holds is drawn as a `data-card` face.

| Corpus | States rendered | Largest board | Most words outside faces |
|---|---|---|---|
| committed (base walk) | 97 | 58 words (seed 45, state 48) | 27 (seed 5, state 53) |
| scratch walk at the head, seeds 61, 4, 45, 5 (`SCP_CORPUS=<scratch>/corpus.head`) | 106 | 61 words (seed 45, state 55, the rez prompt) | 27 (seed 5, state 53) |
| scratch walk at the head, seed 1 | 34 | 67 words (state 65) | 24 (state 65) |

No face passes 8 words: a face holds its name and icons, and the longest name in the pool is 5 words ("SCP-2998 Reliquary of Bad Ideas"). A mid-game board like the play note's (2 cells, a 4-card rig, 1 asset, 4 hand cards; head seed 4, state 21, turn 5) holds **54 words**, 21 outside faces; the play note counted 69 for 2 cells, a 5-card rig, 1 asset and 3 hand cards. Budgets: 100 and 40.

### 5. The recordings (named below, in "Recordings")

### 6. No caller is left of a deleted name (passed)

`git grep -n <name> HEAD -- src frontend/src tests scripts .claude`:

| Name | Hits |
|---|---|
| `_default_place` (the layer branch, and the function) | 0 |
| `_answer_pending` (renamed `_answer_until_a_person_decides`) | 0 |
| `cells[-1]` (the stopgap's newest cell) | 1, `tests/test_scp_cards.py:544`, unrelated |
| `buildWireRequest` | 2, both `useClankersGame.ts`'s own function |
| `type SCPAction` / `SCPAction }` (the client union) | 0; one doc mention of the engine's `SCPAction.id` in `SCPParts.tsx` |
| `NO_ACTIONS`, `NO_CREDITS`, `interface Gates`, `function Verb`, `function Bar`, `function CardChip`, `function CellView`, `function SeatHeader`, `function SeatBoard` | 0 each |
| `function Track`, `function Chip` | `SCPParts.tsx`'s new `Track`; `components/lab/Chip.tsx`, unrelated |
| `_RezSpy` (the replaced test's spy) | 0 |

### 7. The server imports (passed)

`PYTHONPATH=. python3 -c "import src.server.main"` exits 0.

### 8. No new lint (passed)

`ruff check --select F --output-format concise` on `src/server/modes/scp.py`, `tests/test_scp_server_turns.py`, `tests/play/test_walk_scp.py` (all three clean at the base) and the new `tests/test_scp_server_client.py`: "All checks passed!".

### 9. suite_diff

In the section "suite_diff" at the end.

## Step 0's probe table, at the base and at the head

Probe script `<scratch>/probe.py`, run at both (`probe.base.txt`, `probe.head.txt`); the vitest probes are the regression frames of proof 1.

| Probe | Base | Head |
|---|---|---|
| a person Foundation with one face-down Sentient Lockbox; `get_client_state(<Insurgency>)` | `scp`: `['[FACE-DOWN]']`; generic `battlefield` names "SCP-2451 Sentient Lockbox"; the only key naming it: `battlefield` | `scp`: `['[FACE-DOWN]']`; `battlefield` `[]`, `graveyard` `{}`; no key names it |
| the last state of walk seed 1: `battlefield` and `graveyard` against the whole | 25,593 + 48,862 = 74,455 of 93,967 bytes (79%) | both empty; the last state is 15,669 bytes |
| `SCP_PLAY` of a Blast Door with no place | `(True, 'Action accepted')`, guarding `('cell', 1)` | `(False, 'Choose where it goes')`; the door stays in hand |
| a person ends a turn two cards over the limit (6) | `(True, 'Turn ended')`; MTF Response Team and Emergency Lockdown left the hand (the stand-in's choice); the turn passed to the bot; the person's `legal` empty | `(True, 'Turn ended')`; nothing left the hand; decision `discard`; `legal` is 8 discards; no bot turn yet |
| the bot Insurgency runs the person's cell behind an unrezzed Blast Door, 10 Funding | the stand-in was asked: `[('Blast Door', False)]`; the person's `legal` at each push: `[0, 0, 0, 0, 0, 27]` | the stand-in is not asked; the bot's turn waits; pushes `[0, 2]`; decision `rez`; `your_turn` false; `legal` "Rez Blast Door for 4", "Leave Blast Door unrezzed"; `run` `{'target': ['cell', '1'], 'layer': <door>, 'pending': 'rez'}`; the person's Rez: accepted, rezzed, Funding 10 → 6, the bot's turn then ends |
| the person's `scp.legal` at a `discard` and at a `rez` decision built with `scp_actions` | `[]` and `[]` | three or more `discard` entries; the two rez entries with `{'action_type': 'SCP_ACTIVATE', 'ability_id': 'rez:<door>'}` |
| End Turn's answer resolving after a newer push | the older answer replaced the push | the push stays |
| `ui.error` set to "Not your turn to act" | nothing shows it | a `role="alert"` note shows it; the next move clears it |
| an asset chip with rules text | a disabled `<button title>`; no tooltip element; no `contextmenu` handler | a face whose rules text shows in a `role="tooltip"` on hover and focus; right-click opens the Inspector |
| `SCPBoard` with `win_reason: "foundation_collapse"` | "GAME OVER · foundation_collapse" | "Game over. The Foundation can no longer reach 6 Containment." |

## As built

### The `scp` payload's new keys

Every existing key keeps its name and type. Beside `scp`, `client_fields` returns `"battlefield": []` and `"graveyard": {}`, which `get_client_state` lays over the generic lists for every viewer (person, bot, spectator).

- **A visible layer** (the viewer's own, or rezzed), in `cells[*].layers` and `centrals.{hq,research,archives}`, gains `ltype`, `strength` (`scp._effective_strength`), `rez` and `text`. A hidden one keeps `{id, name: "[FACE-DOWN]", rezzed, hidden}`. The Foundation sees its own: `{"id": "#27", "name": "Tripwire Sensor", "rezzed": false, "hidden": false, "ltype": "sensor", "strength": 1, "rez": 1, "text": "Sensor 1/1. Expose the Insurgency."}`; the Insurgency sees `{"id": "#4", "name": "[FACE-DOWN]", "rezzed": false, "hidden": true}`.
- **A visible cell anomaly** (the owner's) gains `value`, `trap` and `text` beside its `threshold`: `{"id": "#15", "advancement": 3, "name": "SCP-2451 Sentient Lockbox", "hidden": false, "threshold": 3, "value": 1, "trap": false, "text": "Safe 3/1. When contained, gain 2 Funding."}`. A hidden one is unchanged (`{id, advancement, name, hidden}`).
- **Each seat's `hand_limit`** (`scp.hand_limit`), sent for both seats: `6` for Site-19 Command, else `5`.
- **Each seat's `contained`**: the seat's anomalies on the battlefield with `scp_status == "contained"`, in battlefield order, the same for every viewer (face-up since `contain`): `[{"id": "#8", "name": "SCP-1190 Sealed Vault", "value": 1}]`; `[]` for the Insurgency.
- **`run`**, top level: `{"target": ["cell", "1"], "layer": "#27", "pending": "rez"}` while a run is in progress (the same for both seats; `layer` is null past the last layer, `pending` is `"rez"`, `"break"`, `"neutralize"` or null); `null` otherwise.

Every other generic key sent to an Insurgency viewer was checked by the regression test, which searches the whole `model_dump_json()` for the four face-down names (a cell anomaly, a cell layer, an HQ layer, an asset): `hand` is the viewer's own, `players` holds counts, `legal_actions`, `pending_choice` and `stack` are empty for SCP, and `game_log` names no face-down card (SCP-4's rule). No other field needed emptying.

### The decision rule

| Decision | A bot's seat | A person's seat |
|---|---|---|
| `main` | its bot's `act`, in the bot's turn task | the person's request |
| `rez` | `rez_policy(game, runner)(record, layer)` of that seat's bot | the person's request; in a bot's run the turn task waits |
| `break` | in its own legacy run, `scp.infiltrate`'s `break_policy` (unchanged); at a stop the server answers (after a person's rez), the same legacy policy, `_bot_breaks` | the stand-in's "break", until SCP-8 asks |
| `neutralize` (the Foundation chooses) | `neutralize(game, runner)`, the oldest breaker | the person's request |
| `discard` | `discard(game, seat)` | the person's request, one card at a time |

`_answer_until_a_person_decides` answers every non-`main` decision that no person answers and stops at a `main` one or at any other decision of a person's. `_legal` lists the viewer's offers at any decision of the viewer's but a `break`.

### The answer requests

`to_request` gives a `main` action its own request, as before. Every other action is `{"action_type": "SCP_ACTIVATE", "ability_id": <the offered action's id>}`, for example `{"action_type": "SCP_ACTIVATE", "ability_id": "rez:#27"}`; the docstring says why (no `ActionType` member for an answer; the client sends the offer's request as written). `to_action` reads an `SCP_ACTIVATE` with `ability_id` by parsing the id (`kind:card:place`, place parts joined by `/`) into an `SCPAction` with the requester as its seat; an unknown kind is "Unknown action". `scp_actions.apply` refuses one not offered at the decision with its own reason: a Gain during a rez prompt is "A run is in progress", `rez:<an anomaly>` is "Not the layer being met", and a request from a seat that is not deciding (the bot's, or the person's out of turn) is refused by `handle_action` as "Not your turn to act". Each changes nothing (`scp_digest` and the log length compared in the test).

### How the bot's turn waits on the person

```python
# 2026-12-14 stopgap (SCP-5): the legacy Insurgency plays each run whole inside its `act`, through
# `scp.infiltrate`, which asks the rez policy it is handed at each rez stop. When the Foundation is a
# person's seat, that policy raises `_PersonDecides` instead of answering: `infiltrate` has started
# the run and left it at that stop, and the server takes the run from there, asking the person at
# each of their stops. SCP-8 deletes this when it seats SCP-7's bot, which answers through the port.
class _PersonDecides(Exception):
```

`_bot_actions` hands `act` the raising `_persons_rez` when the Foundation is a person's seat, catches `_PersonDecides` around `act`, pushes the state, and awaits `_wait_for_person`. That keeps an `asyncio.Event` on the session (`_scp_person_answered`), which `handle_action` sets after each request it takes. The wait loop clears the event, returns once the decision is no longer a person's or the session is finished, and otherwise waits on the event for at most `PERSON_RECHECK_S` (1 s), so a match conceded during the prompt ends the task within a second (`test_a_match_finished_during_a_prompt_ends_the_bot_turn`, through the real `concede_match`). Each later stop of the run is answered as it comes: a bot's in `handle_action` by `_answer_until_a_person_decides`, a person's by waiting again. `waits_on_person(session)` is true while the task waits at a person's decision; the walk's, the tests' and the recorder patch's `settle` yield until the task is done or `waits_on_person`, with no clock. `handle_action` starts the bot's turn once a bot seat's `main` is pending and no turn task runs: after End Turn, or after the last discard End Turn asked for.

### The client

- **`useSCPGame.ts`**: `SCPOffer {id, kind, label, disabledReason, request}`, `SCPLayer`, `SCPCentrals`, `SCPContained`, `SCPRun`, and `SCPSeat` with `centrals`, `hand_limit`, `contained`; `SCPState` with `activePlayer`, `legal` and `run`. `projectSCPState` keeps its name and export. `dispatch(offer)` sends `{...offer.request, player_id}` and nothing else; it keeps the store's `gameState` object as sent and applies the answer's `new_state` only if the store still holds that object (no version number was needed: the vitest frame shows it). It clears the socket's `ui.error` when the next move is sent. `buildWireRequest`, the `SCPAction` union and the protocol table are gone.
- **`SCPParts.tsx`**, drawn by both the page and `SCPBoard`: `SCPFace` (a face, `data-card`, name plus `faceGlyphs`; rules text in a `role="tooltip"` on hover and focus; `useInspector().bind` on right-click and long-press; a button only where a `FaceControl` is given), `Glyph` (an icon and number in the kit's `KeywordTip`, linking to `glossaryHref('scp', term)`), `SCPTracks`, `SCPSeatBar` (identity face, money, actions, hand against its limit, deck, discard, exposure), `SCPFoundationSite` (cells with heat against threshold, layers, Advance, Contain and Run where offered, the lit places, a "New cell" place, the centrals, the score area, the assets), `SCPInsurgencyRig`, `SCPSeatArea`, and `OfferButton` (an offer as a button, disabled inside the kit's `DisabledReason`).
- **`SCPTerms.ts`**: the terms and their sentences, written from `src/engine/scp.py` (Funding, Cells, actions, hand, deck, discard, heat, threshold, Value, rez, barrier, sentry, sensor, strength, breaker, power, boost, exposed, trap, anomaly, layer, asset, operation, event, tool, identity, face-down, HQ, Research, Archives, Containment, Liberation, Total Breach, collapse, burnout); the targets fill the three win numbers from the state. It says SCP-9's wiki glossary becomes their one source. `SCP_ICONS` (one icon per type, so `S` no longer means both sentry and sensor: barrier ▦, sentry ⚔, sensor ◉, anomaly ☣, trap ⚠, breaker ⚒ with the icon of the type it breaks, tool ⚙, asset ⌂, operation ✦, event ✶, identity ♛, face-down ▮; heat ▲, Value ★, strength ⛨, rez ⚡, power ✊, boost ⇡, money ⌑, actions ◇, hand ✋, deck ⛁, discard ⌫, exposed ⊘, collapse ⛓), `SCP_LOG_ICONS` (advance ▲, contain 🔒, run ➤, layer ▦, free 🔓, trap ⚠, expose ⊘, breach ☢, gain ⌑, win ♛) and `causeOf`.
- **How a control finds its offer**: by the id the server gives it (`SCPAction.id`): `gain`, `draw`, `end_turn`, `advance:<anomaly>`, `contain:<anomaly>`, `activate:<card>`, `infiltrate:cell/<n>` or `infiltrate:central/<name>`, `play:<card>` or `play:<card>:<place>`, `discard:<card>`, and the prompt offers by kind (`rez`, `decline`, `neutralize`). No offer, no control. The page's own gates (`NO_ACTIONS`, `NO_CREDITS`, `Gates`, `Verb`, the `containable` test) are deleted.
- **The kit, mounted by the page**: `TurnBanner` (`turn` = `over`, `mine` from `your_turn`, else `theirs`; `opponent` = the bot's name from `players`; `prompt` = "Rez <layer>?", "Choose a breaker to trash" or "Discard down to <limit>"), `ActionLog` (`entries` = `game_log`, `viewer` = the person, `icons` = `SCP_LOG_ICONS`), `RefusalNote` (the answer's refusal, else the socket's `error`), `Inspector` (`game="scp"`, mounted once; `SCPBoard` mounts one too), `EndScreen` (`outcome` from the winner and the viewer, `cause` from `causeOf`, `numbers` Containment, Liberation and Total Breach against their targets, `onRematch` posts `match_config` then `/start` as `MCGameView.tsx` does, `onBack` to the Draft). The 25-word collapse banner is a ⛓ "reachable N/6" glyph with a tooltip, shown to the Foundation as before. The game-over banner and the old header line are gone. Kept: the route bootstrap, the no-match screens, `usePageRulesSheet('scp')`, "← Home".
- **`SCPBoard.tsx`** keeps its path, export and props and draws `SCPTracks` and `SCPSeatArea` with no controls; its header reads "Foundation's turn", "Insurgency's turn" or "Game over. <cause>".

A rendered check on real server states (the head walk's own corpus, through the page):

```
SEED 45 state 55 | banner: Rez Tripwire Sensor? | buttons: Back to HYPERDRAFT main / Rez Tripwire Sensor for 1 /
  Leave Tripwire Sensor unrezzed / Containment Budget / Containment Budget / Surveillance Grid / Log | lit: Cell 1,#27
SEED 4 state 5 | banner: Discard down to 5 | buttons: ... / Discard SCP-0863 Anomalous Specimen / Discard Containment Budget /
  Discard Containment Recovery / Discard SCP-1004 Euclid Subject / Discard SCP-0863 Anomalous Specimen / Discard SCP-1190 Sealed Vault / Log
```

## Recordings

### The recorder patch (for SRV-3's `tests/server/snapshot_recorder.py`; the wave's integration applies it)

Against the base's recorder (unchanged since `ce560a848`):

```diff
--- a/tests/server/snapshot_recorder.py
+++ b/tests/server/snapshot_recorder.py
@@ -456,13 +456,28 @@
 
 
 def _scp_candidates(session, human):
-    state = session.game.state
-    turn_key = getattr(state, "turn_number", None)
-    plays = [_request(action_type="SCP_PLAY", player_id=human, card_id=cid)
-             for cid in _hand_ids(session, human)]
-    return turn_key, plays + [_request(action_type="SCP_END_TURN", player_id=human)]
+    """At the person's main decision, each hand card's first offered play (with its place), then End
+    Turn; at any other decision of theirs (a rez, a sentry's choice, a discard), the first enabled offer."""
+    from src.engine import scp_actions
+    from src.server.modes.scp import _legal
 
+    game = session.game
+    legal = _legal(game, human)
+    decision = scp_actions.decision(game)
+    if decision is not None and decision.kind != scp_actions.MAIN:
+        enabled = [entry for entry in legal if not entry["disabled_reason"]]
+        # Each answer is a decision of its own: none is skipped as tried.
+        return ("answer", len(game.state.event_log)), [
+            _request(player_id=human, **entry["request"]) for entry in enabled[:1]]
+    plays = {}
+    for entry in legal:
+        if entry["kind"] == "play":
+            plays.setdefault(entry["request"]["card_id"], entry["request"])
+    requests = [_request(player_id=human, **plays[cid]) for cid in _hand_ids(session, human) if cid in plays]
+    return getattr(game.state, "turn_number", None), requests + [
+        _request(action_type="SCP_END_TURN", player_id=human)]
 
+
 _TRANSACTIONAL_MOVES = {
     "cats": _cats_candidates,
     "clankers": _clankers_candidates,
@@ -562,12 +577,12 @@
 
 
 async def _scp_bot_turn(session) -> None:
-    """Wait for the SCP bot turn that End Turn leaves running, so the next decision is the human's."""
-    from src.server.modes.scp import bot_turn
+    """Return once the person decides: the SCP bot turn End Turn left running is done, or it waits on the
+    person's answer (a rez its run met). No clock: it yields to the task until one of the two holds."""
+    from src.server.modes.scp import bot_turn, waits_on_person
 
-    task = bot_turn(session)
-    if task is not None and not task.done():
-        await task
+    while (task := bot_turn(session)) is not None and not task.done() and not waits_on_person(session):
+        await asyncio.sleep(0)
 
 
 async def _play_transactional_mode(mode, session, human, recorder) -> None:
```

The scratch run, a copy of the recorder with the patch at the head (`PYTHONHASHSEED=0 PYTHONPATH=<worktree> python3 <scratch>/recorder/snapshot_recorder.py scp --out <scratch>/scp.head.json`): exit 0, decision points 0 to 8, `end point 9`, then the six constructed points, the same 32 snapshots as the base's recording; the game ends by Liberation on turn 4 in both. Without the patch the recorder does not hang at the head: its layer plays with no place are refused ("Choose where it goes"), and the game ends by Liberation on turn 2.

### Recording differences (base recording against the patched recorder at the head)

`<scratch>/recdiff.py` groups every differing path (1,404 differences in 43 groups, `recdiff.recording.txt`). Every group is one of these:

| Difference | Cause |
|---|---|
| `state.battlefield` 2 → 0 items; `state.graveyard.#2`, `.#3` removed | step 1: the generic lists sent empty |
| every renumbered id from `#3` on shifts down by 2 (`hand[*].id`, `game_log[*].card_ids`, `scp.legal[*].id`, `request.card_id` and `anomaly_id`, cells, rig, assets) | step 1: the identities no longer appear first in the generic `battlefield`, so ids are numbered later by first appearance |
| `scp.run` added (null), `scp.me.hand_limit` and `scp.opponent.hand_limit` added, `scp.me.contained` and `scp.opponent.contained` added, a visible layer's `ltype`, `strength`, `rez`, `text` added | step 1: the new keys |
| the person's layers guard new cells 1, 2 and 3, not cell 1 three times; so more cells, fewer layers per cell, more play offers (79 against 62), and the log lines, offers, labels, targets and later anomaly slots that follow | the patch's "first offered play" (a new cell) plus step 2.6: a layer with no place is refused, so the person must name a place |

No rez prompt or discard comes up in this recording: the bot frees both anomalies by turn 4.

### Corpus differences (the committed corpus against a head walk, `--out <scratch>/corpus.head`)

`recdiff.corpus.txt`: 14,290 differences in 268 groups, all from these causes:

| Seed | Base | Head | Cause |
|---|---|---|---|
| 61 | 27 states, person wins by burnout, turn 6 | the same states, ids aside | the emptied lists and the id shift; the new keys |
| 4 | 27 states, bot wins by Liberation, turn 6 | 45 states, the same winner and cause, turn 10; diverges at state 5 | the person's end-of-turn discard is now asked (6 discard offers) where the stand-in discarded Containment Recovery; the walk's seeded pick plays on from there |
| 45 | 66 states, bot wins by Total Breach, turn 14 | 67 states, the same winner and cause; diverges at state 55 | the bot's run meets the person's Tripwire Sensor and the person is asked the rez ("Rez Tripwire Sensor for 1" / "Leave Tripwire Sensor unrezzed"), where the stand-in rezzed it |
| 5 | 66 states, bot wins by collapse, turn 14 | the same states, ids aside | the emptied lists and the id shift; the new keys |

Layers placed "where the walk's person chose" are no difference: the walk already sent `scp.legal`'s requests, which named the place. The four files shrink from 333,891 bytes gzipped to 52,343. `test_the_corpus_seeds_hold_a_win_for_each_faction` still holds (the person wins seed 61, the bot the rest), and each seed keeps the win the `CORPUS_SEEDS` comment names. The six walks end with a winner at the head.

Changed on purpose: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[scp]` and `tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[61]`, `[4]`, `[45]`, `[5]`. No recording or corpus is committed; the integration applies the patch, then re-records SCP with `--write` and walks the corpus with `--write`.

## Test ids added, changed or replaced

Added, `tests/test_scp_server_client.py`:

- `test_no_state_sent_to_the_insurgency_names_a_face_down_foundation_card` (regression, §4.12 item 17)
- `test_the_generic_battlefield_and_graveyard_go_out_empty_to_every_viewer`
- `test_a_rezzed_layer_shows_its_type_and_strength_to_both_seats_an_unrezzed_one_to_its_owner`
- `test_each_seat_sends_its_hand_limit_and_the_score_area_lists_a_contained_anomaly`
- `test_run_names_the_target_and_the_layer_at_a_rez_stop_and_is_null_after_the_run`
- `test_the_person_picks_the_breaker_a_sentry_they_rezzed_trashes` (the neutralize)
- `test_a_layer_goes_where_the_person_plays_it_and_a_layer_with_no_place_is_refused` (the place; regression for the stopgap)
- `test_the_person_activates_site_director_from_its_offer`
- `test_a_request_from_a_seat_that_is_not_deciding_is_refused_and_changes_nothing` (the gate)
- `test_a_match_finished_during_a_prompt_ends_the_bot_turn`
- `test_every_offer_at_every_decision_kind_maps_back_to_its_id` (the round trip: seed 11 meets two rez prompts, seed 1 with Draw weighted up meets discards; the kinds met are exactly `main`, `rez`, `discard`; `neutralize`'s round trip is checked in its own test)

Replaced, `tests/test_scp_server_turns.py` (step 9.2):

- `test_the_foundation_seats_adapter_is_asked_its_rez` → `test_a_bot_run_that_meets_the_persons_layer_asks_the_person_to_rez_it[rez]` and `[decline]` (regression: the stand-in answered the person's rez)
- `test_a_persons_discard_is_the_stand_ins_choice_never_a_random_card` → `test_a_person_over_the_hand_limit_chooses_each_discard` (regression: `scp.play.md` break 6)

Changed in body, same id, `tests/test_scp_server_turns.py`: `settle` (returns once the person decides), new helpers `answer_prompts` and `rez_all`; `test_the_bots_turn_is_logged_a_line_per_action_and_per_run_step` (the person now rezzes both layers and picks the oldest breaker by request, where a stand-in that rezzed all was swapped in; the expected lines are the same); `test_legal_lists_the_persons_offered_actions_and_each_request_sends_its_action` (the person decides at every state it is sent, its turn or a prompt during the bot's; the loop stays, T3's). `test_a_person_in_seat_one_..._asks_the_foundation` passes unchanged.

Changed in body, `tests/play/test_walk_scp.py`: `SCPWalk.settle`. `offers`, `_offered` and every planted-fault test are unchanged and pass.

Client: `frontend/src/pages/SCPGameView.test.tsx` rewritten around offers (30 tests: refusals and one request in flight kept; a disabled offer's reason; placement ×4; Activate ×2; the rez and discard prompts; the three regression frames; the log's free icon; the end ×5 causes, Rematch, Back; the read-only board; the seven no-match and `?` cases kept). The gated-verb cases (the client's own gates and the client-side Contain test) are gone with the gates: the server's offers carry those reasons now. New: `frontend/src/test/corpus/scp.test.tsx`.

## What this brief asked that I did not do

- **Steps 3 to 6 are one commit**, not four: the hook's `dispatch(offer)` replaces the action union the old page called, so the hook and the page build only together.
- **Step 7's state filter.** The brief says to render the states with `source: "state"`; SCP's corpus keeps none (each `GET /state` read equals the push before it and is left out, so all 205 head states are pushes). The test renders every state whose `scp.legal` offers the person something.
- **No browser run.** The rendered checks are vitest renders of the real page and hook, on fixtures and on every corpus state the server sent; no server or browser was started.
- **The neutralize test** builds its run with the rules API (the person's End Turn and the bot's run through `scp_actions.apply`) and answers through `handle_action`; the bot's turn task meets the same stop in `test_the_bots_turn_is_logged_...`.

## Breaks met that belong to another unit

- The engine refuses with "Insufficient credits" (`src/engine/scp_actions.py:151`, `:169`, `:181`) where the board and the terms say Funding and Cells. `src/engine/scp*` is no wave-5 unit's.
- Two SCP cards carry flavor in their rules text, which now shows on hover: Honeypot Cell ("Dressed as a fat Euclid") and the Black Lodge Cell identity ("(deny the Foundation its containment supply)"). SCP-10 (`src/cards/scp/*`).
- A sentry inside the legacy Insurgency's own run still trashes the oldest breaker unasked (`src/engine/scp.py:1010`) when no rez stop of the person's came first in that run; the person is asked only once the run is in the server's hands. SCP-8 removes it by seating SCP-7's bot.
- `ARCHITECTURE.md:101` says "a person's seat answers through a stand-in bot until SCP-5", false now. SCP-8 (W6). It should read: "during a run the server asks the Foundation seat's own bot for each rez; a person's seat answers its own rez, sentry choice and discards by request, and a stand-in bot answers only a person's break during their own run, until SCP-8 asks it."
- A spectator's SCP payload (`client_fields` with no viewer) shows the Foundation's perspective, its hand included (`scp.me.hand`). `SCPBoard` draws no hand, so nobody sees it on screen, but the payload carries it. Older than this unit; for SCP-8, which lists SCP under Watch.
- The kit: no change needed. One cosmetic for the kit's owner: on a disabled face control, the kit's `DisabledReason` tooltip (above) and the face's rules tooltip (below) show together on hover.
- PLAY-1's corpus contract (`tests/play/walk.py`'s docstring) says a corpus test renders the `source: "state"` entries; for SCP there are none (above). Whoever next owns `walk.py` could say "a state whose offers are non-empty".

## suite_diff

At `61b16c55d` (the last code commit; this report's commit adds only this file), on the Linux suite box through `remote_suite.sh`, against the wave's `base5` files. pytest's last line: base `249 failed, 16693 passed, 216 skipped, 158 xfailed`; head `254 failed, 16700 passed, 216 skipped, 158 xfailed`.

```
$ python3 <scratch>/hd/base5/suite_diff.py <scratch>/hd/base5/base.xml <scratch>/hd/w5/SCP-5/after.xml \
    --direct <scratch>/hd/base5/base_direct.txt <scratch>/hd/w5/SCP-5/after_direct.txt
CHANGED  tests.play.test_walk_scp::test_the_committed_corpus_is_a_fresh_walk[45]: passed -> failure
CHANGED  tests.play.test_walk_scp::test_the_committed_corpus_is_a_fresh_walk[4]: passed -> failure
CHANGED  tests.play.test_walk_scp::test_the_committed_corpus_is_a_fresh_walk[5]: passed -> failure
CHANGED  tests.play.test_walk_scp::test_the_committed_corpus_is_a_fresh_walk[61]: passed -> failure
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[scp]: passed -> failure
MISSING  tests.test_scp_server_turns::test_a_persons_discard_is_the_stand_ins_choice_never_a_random_card (was passed)
MISSING  tests.test_scp_server_turns::test_the_foundation_seats_adapter_is_asked_its_rez (was passed)
NEW      ... 14 ids, all passed (the 11 of tests/test_scp_server_client.py, the rez test's [rez] and [decline], the discard test)
17316 base ids, 17328 after, 21 differences
```

Every difference is allowed: the five changed on purpose (the `[scp]` recording and the four corpus comparisons, section "Recordings"), the two replaced ids (with their replacements among the new ones), and the new ids, all passed. No direct-run file changed its exit code. No test file was deleted, so no `--deleted`. The five changed ids, rerun here twice at the base checkout (`hd-bots`) and twice at the head: base `5 passed`, `5 passed`; head `5 failed`, `5 failed`. None is flaky. No other mode's recording moved.
