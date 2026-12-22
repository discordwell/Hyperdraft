# YGO-6: The Yu-Gi-Oh! client: every move the server takes can be made on the board

Wave 6. Built from `hd-bots` at `910384974` (wave 5 merged with its closing and its landing); not a late unit. Depends on YGO-5 (wave 5, merged: the server side of the person's path). Builds beside YGO-14 (the cards; an early unit too). YGO-7 (the legal list and the synchronous `apply`) is a late unit, cut from the wave's branch after every early unit, this one included, has merged there (the checker, 2026-12-15). The three file lists are disjoint. FE-5 (a late unit) waits for this one: it rewrites `handleConcede` and the conceded end in `YGOGameView.tsx`, so leave both as they are. Two things meet only on the merged head, and the wave's integration checks both: the activation rule YGO-14 adds (`card_def.ygo_activation`, read here by name), and YGO-7's legal list, the one source that YGO-8 (wave 7) will read in place of this unit's copy of an engine check (step 2.3). Later units that build on it: YGO-8 (wave 7, the response window), YGO-12 (wave 9, faces, flavor, the log and the paced bot turn), BROWSER-ygo. Plan: `docs/draft-door/PLAN.md` §4.7 row YGO-6, §4.9 item 33 (the slots), §4.10 item 31 (the Extra Deck), §4.12 items 27 and 28 (the two helpers), §4.14 item 40. Brief written 2026-12-15; every line number below was read at `910384974`.

## Goal

The owner asked for the breaks a player meets to be fixed and for what happens in a game to be clear (PLAN §3.1, §3.3). Since YGO-5, the Yu-Gi-Oh! server takes a Tribute Summon, a set card's activation, a monster's effect, a target, and the End Phase discard, and says why it refuses a move. The board offers none of them: a person still cannot Tribute Summon, aim a spell, use a set trap or a monster's effect, or drag a card from the hand. This unit puts each move the server takes on the board, and fixes the board's own breaks the play note found.

What a player sees when it is done:

- **A Level 5 or higher monster asks for its tributes.** Choosing Normal Summon or Set for it asks the person to pick 1 or 2 of their monsters, then sends them (`targets=[[ids]]`, YGO-5's request shape). Lava Golem asks for 2 of the opponent's monsters. Today the board sends no tribute (`useYGOGame.ts:61-69`), and the server refuses with "Tribute 1 monster to summon …".
- **A targeted card asks for its target.** Monster Reborn, Mystical Space Typhoon, Nobleman of Crossout, Brain Control and the rest light the cards they may target, from what the server sends, and the person picks. Today `onActivateCard(card.id)` sends no target (`YGOGameBoard.tsx:930`, `:1035`, `:1344`), and the server refuses with "Choose a target for …".
- **A set card and a monster's effect can be used.** Selecting a set Spell or Trap on your field offers Activate. Selecting a face-up monster whose effect can be activated offers its effect. A card whose cost is a choice (Armed Dragon, Tribe-Infecting Virus, from YGO-14) or whose effect has modes (Enemy Controller) lists its choices. Today the action bar has no control for any of these (`YGOActionBar.tsx`).
- **Attack is offered only in the Battle Phase.** Today the Attack button shows for any face-up Attack Position monster in any phase (`YGOActionBar.tsx:117-124`), and the server refuses it in a Main Phase.
- **A hand card can be dragged to an empty zone.** The server sends each Monster Zone and Spell & Trap Zone as 5 slots, empty ones `null`. Today it sends the list the engine has grown, so at the start both lists are `[]`, the client finds no empty slot and no hand card is draggable (`yugioh.play.md` break 6).
- **A new match opens on itself**, not on the last match's state (break 7).
- **The card panel stays inside the window and Escape closes it** (break 10). Today it is fixed at the left edge (`YGOCardDetailPanel.tsx:59`); at 1440×900 its bottom is off-screen and only a second right-click unpins it.
- **The board fits the window.** At 1440×900 the page is 957 px tall, so End Phase and End Turn sit below the fold (`yugioh.play.md`, "The first minute"). A guess at the cause, to check first: the board's root is `h-screen` (`YGOGameBoard.tsx:1085`) inside `GameViewLayout`, whose header adds 3.5 rem (900 + 56 = 956).
- **The End Phase discard is a choice on screen**, the `discard` choice YGO-5 opens (the view already mounts `ChoiceModal`, `YGOGameView.tsx:336-346`).
- **Dark Hole and Mirror Force no longer move the survivors.** Today both helpers drop the empty slots after destroying (`yugioh_helpers.py:288-289`, `:319-320`), so a monster left standing shifts to another slot.
- **The Extra Deck counter and window are gone.** No served deck has an Extra Deck since YGO-3, so they always read 0 and empty.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md` (the Yu-Gi-Oh! section).
- PLAN: §1.3 (an action carries its targets: the pickers send them with the move); §3.1, the Yu-Gi-Oh! row; §3.2 (the rule for text: a picker's prompt is one short line, at most 8 words, and no new standing sentence on the board); §3.3 items 1, 3, 6; §4.2 ("Files", "Machine" (Vite's `cacheDir`, vitest's `--minWorkers` with `--maxWorkers`), "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files", "Proof greps"); §4.3 (the rows for `models.py`/`game.ts` (HS-8's this wave: new fields go in `mode_state`), `snapshot_recorder.py` (HS-8's), the kit (FE-5's), `ReplayView.tsx`, `SpectatorGameBody.tsx`, `ChoiceModal.tsx` (the MTG track's: a change goes to the report)); §4.5 (wave 6, FE-5's wait on this unit); §4.7 rows YGO-5 to YGO-8, YGO-12, YGO-14; §4.14 item 40; §5, the row on the board's height.
- `docs/draft-door/games/yugioh.md` §6 ("What a player meets", breaks 1-8); `docs/draft-door/games/yugioh.play.md`: "The first minute", breaks 2, 4, 6-12.
- Reports: `wave-5/reports/YGO-5.md` whole, above all "As built" (the request shapes, `YgoTarget`, `ygo_targets`, the activation checks, the discard choice, Lava Golem's procedure), "Recording differences" (the `_ygo_move` patch) and "Breaks for other units"; `wave-5/reports/INTEGRATION.md`, the closing's "What was fixed" row for `test_a_special_summon_request_is_not_part_of_this_game`, and "Still open for wave 6" (the dead refusal); `wave-4/reports/YGO-4.md`, "Breaks for other units" (the two helpers); `wave-6/YGO-14.md`, "The activation rule".
- The code at `910384974`:
  - `src/server/modes/ygo.py` whole (415 lines): `handle_action` (`:148-213`, the unreachable `else` at `:209-210`), `serialize_card` (`:291-333`), `client_fields` (`:337-401`), `_slots` (`:403-415`).
  - `src/server/session.py:66-71` (`_YGO_ACTION_TYPES`, read only) and `:860-861` (the routing).
  - `src/engine/yugioh_turn.py` (read only): `YgoTarget`, `ygo_targets` (`:36-66`), `_tribute_refusal` (`:711-727`, the tribute counts), `_do_activate_monster_effect` (`:1012-1067`; the effect test at `:1057-1061`), `_find_empty_monster_slot` (`:1089-1101`).
  - `src/engine/yugioh_helpers.py`: `destroy_all_monsters` (`:262-290`), `destroy_attacking_monsters` (`:293-321`), `revive_from_graveyard` (`:354-407`), `make_ygo_battle_damage_trigger` (`:446-470`); `src/engine/yugioh_combat.py:113-124` (read only: `YGO_BATTLE_DAMAGE`'s `source` is the monster that inflicted it).
  - The client: `frontend/src/pages/YGOGameView.tsx` (350 lines), `hooks/useYGOGame.ts` (253), `components/game/YGOGameBoard.tsx` (1,474: `YGODraggableHandCard`'s `validZones`, `:110-130`; `YGOMonsterZoneSlot`, `:220-380`; `handleHandCardClick`, `:861-974`; `handleFieldCardClick`, `:976-986`; the two drop handlers, `:997-1044`; the root, `:1085`; the action bar's props, `:1329-1351`; the Extra Deck parts, `:16`, `:615`, `:675-677`, `:733-734`, `:765-766`, `:784`, `:1115`, `:1283-1287`, `:1466-1470`), `YGOActionBar.tsx` (172), `YGOCardDetailPanel.tsx` (208), `YGOExtraDeckModal.tsx` (64); the model for a new match: `hooks/usePokemonGame.ts:23-32`.

## Files you own

- `frontend/src/pages/YGOGameView.tsx`, but `handleConcede` (`:124-135`) and its button, which FE-5 rewrites after you.
- `frontend/src/hooks/useYGOGame.ts`.
- `frontend/src/components/game/YGO*.tsx`; `YGOExtraDeckModal.tsx` is deleted.
- New client tests beside them: `frontend/src/components/game/YGOGameBoard.test.tsx`, `YGOActionBar.test.tsx`, `YGOCardDetailPanel.test.tsx`, `frontend/src/hooks/useYGOGame.test.ts`, `frontend/src/pages/YGOGameView.test.tsx` (as you need them).
- `frontend/src/pages/ReplayView.tsx` (`:149-150`, `:170-171`) and `frontend/src/components/spectator/SpectatorGameBody.tsx` (`:175-177`, `:199-200`): the two Extra Deck props they pass to `YGOGameBoard`, only. Added by this brief (scope item 2).
- `src/server/modes/ygo.py`.
- `src/engine/yugioh_helpers.py`.
- `tests/test_yugioh_server_path.py` and new `tests/test_yugioh_server_*.py`, `tests/test_yugioh_helpers*.py`.
- Your report: `docs/draft-door/wave-6/reports/YGO-6.md`.

## Scope against the plan's row

1. **What the server sends goes in `mode_state`** (step 2). The row says the server sends `ygo_targets(card_def)` "with each card". A field on `CardData` would need `models.py` and `game.ts`, which HS-8 holds this wave (§4.3: new per-game fields go in `mode_state`). So the viewer's picks travel as `mode_state.ygo_cards`, keyed by card id, with the tribute count, the targets and their legal ids, the activation's choices (YGO-14's `ygo_activation`, read by name) and whether a monster's effect can be activated.
2. **`ReplayView.tsx` and `SpectatorGameBody.tsx`, two props each.** Both pass `myExtraDeckSize` and `oppExtraDeckSize` to `YGOGameBoard`. Deleting the props breaks the type check there, and no wave-6 unit holds either file. The server's `extra_deck_sizes` field stays (it is in `models.py` and `game.ts`, HS-8's): name it for the next owner of those files.
3. **One copy of an engine check, named** (step 2.3). Whether a monster has an effect to activate is decided in the engine (`yugioh_turn.py:1057-1061`, YGO-7's file). The server needs it before YGO-7's list exists, so it computes the same test once, in one function of the mode; YGO-8 (the server checks every action against `legal_actions`) replaces it. Say so in its docstring.
4. **Found in the play note, not in the row** (reproduce first; fix only if it reproduces): clicking your own monster on the field after selecting a hand monster offers "Normal Summon / Set" for the hand card again (break 8; `yugioh.play.md`'s guess: the zone's click handler plays the card still primed from the hand).
5. **The board's height** is the play note's guess (§5); the vitest cannot measure a layout (happy-dom has none, a guess to confirm), so the measured check is BROWSER-ygo's, and the report says the height was not measured if you cannot measure it.

## Do not touch

- `handleConcede` and the conceded end (FE-5). The kit, `frontend/src/components/draft/*` (FE-5's): use it, never edit it; a change you need goes to the report.
- `src/server/models.py`, `frontend/src/types/game.ts` and `tests/server/snapshot_recorder.py` (HS-8's), `src/server/session.py` (no unit this wave), `frontend/src/components/actions/ChoiceModal.tsx` (MTG track: pass it props; a change it needs goes to the report).
- `src/engine/yugioh_turn.py`, `src/engine/yugioh_legal_actions.py` (YGO-7), the card files (YGO-14), `src/ai/yugioh_adapter.py`, `src/cards/yugioh/beyond/**`.
- `tests/fixtures/**`: never commit a recording.

## Change

Commit each green step on its own.

### Step 0. Reproduce at the base

Keep each output in your scratch folder (`<scratch>/hd/w6/YGO-6/`, with `notes.md`).

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/ai/yugioh tests/server` and record its last line. From `frontend/`, with a `cacheDir` of your own (§4.2): `npx tsc --noEmit`, and `npx vitest run --minWorkers=1 --maxWorkers=2`, and record both.
2. A server probe through a live session (`tests/server/test_mode_loop.py`'s `new_match("yugioh")` and `wait_for_human_turn`): `client_fields` for the person at the first decision (the length of each slot list; any Extra Deck size); a Mirror Force resolved with a Defense Position monster of the opponent's in slot 2 and Attack Position monsters in slots 0 and 1 (where the survivor is after); a Dark Hole on three monsters (the zone's length after); a `YGO_BATTLE_DAMAGE` event emitted with `source` the defender's monster and `attacker_id` a Spirit Reaper (does Spirit Reaper's discard fire); `revive_from_graveyard` of a card whose owner is A, sitting in B's graveyard, revived by B (which graveyards hold it after).
3. The client at the base, in vitest: a hand monster's `draggable` with the zones the server sends at the first decision; the Attack button's presence in Main Phase 1; the request a hand Level 5 monster's Normal Summon sends; the request Monster Reborn's Activate sends; the controls offered for a selected set Trap and for a selected face-up Tribe-Infecting Virus; the panel's pin and Escape; a store holding the last match's state while `matchId` is new (what the board draws).

### Step 1. The slots and the helpers (server and engine)

1. `_slots` (`modes/ygo.py:403-415`) always returns 5 entries, `null` for an empty slot, whatever length the engine's list has grown to.
2. `destroy_all_monsters` and `destroy_attacking_monsters` keep the empty slots (delete `:288-289` and `:319-320`).
3. `make_ygo_battle_damage_trigger` reads the monster that inflicted the damage, `event.payload['source']` or `event.source`, and never `attacker_id` (`:456-459`), so a later unit can put the battle's attacker on the event without firing Airknight Parshath's draw or Spirit Reaper's discard on damage the defender's monster inflicted.
4. `revive_from_graveyard` takes the card out of whichever graveyard holds it, not only its owner's (`:369-373`).
5. Regression tests (`tests/test_yugioh_helpers.py` and `tests/test_yugioh_server_slots.py`, say), each failing at the base: the person's client state at the first decision holds 5 slots in each of the four slotted zones; after Mirror Force the Defense Position survivor is still in slot 2, and the zone has 5 entries; after Dark Hole the zone keeps its length and every slot is empty (the row's "Dark Hole leaves a survivor in its slot" cannot hold, since Dark Hole destroys every monster; Mirror Force is the case with a survivor, the brief writer's reading); the planted battle-damage event fires nothing for Spirit Reaper, and one with `source` Spirit Reaper fires its discard (a guard); the revived card is in no graveyard. Commit.

### Step 2. What the server sends for the viewer's picks

1. `client_fields` adds, for the viewer only, `mode_state["ygo_cards"]`: one entry per card the viewer holds in the hand or controls on the field, keyed by card id, with only the keys that apply:
   - `tributes`: for a monster in the hand, how many tributes its Normal Summon or Set takes (0, 1 or 2, by the rule in `_tribute_refusal`, `yugioh_turn.py:715-716`).
   - `targets`: for a card whose definition declares `YgoTarget`s (`ygo_targets(card_def)`), one entry per declaration, `{"what": t.what, "count": t.count, "ids": [...]}`, the ids every object in `state.objects` other than the card itself that passes `t.legal(state, viewer, o)` now, in a stable order (by zone, then slot or position; never by id). Lava Golem's is its summon procedure's.
   - `options`: for a card whose definition has `ygo_activation` (YGO-14's activation rule, read with `getattr(card_def, "ygo_activation", None)`; no card has one at this unit's head), its `options(state, viewer, card)`, each id paired with the name the viewer may see (a face-down card the viewer does not control reads "Set card").
   - `effect`: `true` for a face-up monster the viewer controls whose effect the engine would take now (scope item 3).
   No hidden information leaves: the ids are ones the board already shows, and no name of a face-down opposing card is sent.
2. `handle_action`: the unreachable `else` at `:209-210` goes. Every type in `session._YGO_ACTION_TYPES` is mapped (a test asserts that no type in it answers "That move is not part of this game."), and the mapping is written so that a type outside it cannot leave `action_dict` unset (a table, say); the closing's `test_a_special_summon_request_is_not_part_of_this_game` keeps passing (the session refuses that type before the mode).
3. The effect test (scope item 3): one function in the mode, the engine's test at `yugioh_turn.py:1035-1061` (face-up, in the viewer's Monster Zone under their control, not used this turn, an interceptor whose `source` is the monster and whose `filter` accepts the `YGO_ACTIVATE_MONSTER_EFFECT` event the engine would build), with a docstring naming the engine's lines and YGO-8.
4. Server tests: each targeted card in a served deck (every card of the eight `YGO_DECKS` that declares `YgoTarget`s), placed in the viewer's hand with a legal target on the board, is sent with its `what`, its `count` and that target's id; a card with a stub `ygo_activation` (set on a test card definition) is sent with its options and names; a face-up Tribe-Infecting Virus is sent with `effect: true` and a face-up Luster Dragon without it; the opponent's view of the same state holds none of the person's entries. Commit.

### Step 3. The hook and the requests

1. `useYGOGame` clears a state from another match, as `usePokemonGame.ts:23-32` does (break 7).
2. The senders take the picks: `normalSummon(cardId, tributes)` and `setMonster(cardId, tributes)` send `targets=[tributes]` when there are any; `activateCard(cardId, picks)` sends `targets=[picks]` (cost picks first, then targets, as YGO-14's rule orders them). The hook exposes `mode_state.ygo_cards` typed locally (`game.ts` types `mode_state` as `Record<string, unknown>`).
3. The Extra Deck parts go: the hook's two sizes (`:196-205`, `:235-236`), the view's line (`YGOGameView.tsx:316-317`) and its props (`:61-62`, `:190-191`), the board's counters, props, state and window (step 0's list), `YGOExtraDeckModal.tsx`, and the two callers' props (scope item 2).
4. Vitest (each fails at the base): a store holding another match's state gives the hook no state and the view fetches this match's; the requests carry the picks in `targets`. Commit.

### Step 4. The board: pickers and controls

1. **A pick mode.** One state on the board: the card being played, the picks still needed (from `ygo_cards`: the tribute count and the person's own monsters; each declaration's `count` and `ids`; or the activation's options as a short list of buttons named by their cards), and the picks made. While it is on, the legal cards are lit and clickable, others are not; a click on a lit card adds it; Escape and a Cancel button leave it; when every pick is made the move is sent. Its prompt is one line of at most 8 words ("Pick 1 monster to tribute.", "Pick a target: {what}" only where `what` fits). Starting a new move leaves the old pick mode (Minecraft's board kept a target mode lit after another card was played, §4.14 item 6: test it here).
2. **Where it starts.** The hand inspector's Normal Summon and Set (`:903-925`), the drop choice after a drag to a Monster Zone (`:997-1016`), and the action bar's buttons start a tribute pick when `tributes` is above 0 (Lava Golem: a pick among its `targets` ids). Activate on a hand Spell (`:927-933`, `:1018-1044`, `:1344`) starts a target pick when the card has `targets` or `options`, and sends at once when it has neither.
3. **New controls.** Selecting your set Spell or Trap offers Activate (the engine refuses a Trap or a Quick-Play set this turn with its reason, which the board shows as it shows any refusal). Selecting your face-up monster with `effect: true` offers its effect, by the card's name ("Use Tribe-Infecting Virus"), with its options when it has any.
4. **Attack only in the Battle Phase.** The Attack button, attack mode and the attack drag are offered only while `isInBattlePhase(ygoPhase)` (`YGOGameBoard.tsx:70-72`).
5. **Break 8**, if step 0 reproduced it: selecting a field card clears the primed hand card, so no hand card's choices open from a zone click.
6. **The End Phase discard.** The view's `ChoiceModal` shows a `discard` choice's options by their labels and submits the picked ids; if it cannot, the board shows the choice in its own picker and the report names what `ChoiceModal` lacks.
7. Vitest (each fails at the base unless named a guard): at the first decision a hand monster is draggable onto an empty Monster Zone; a hand Zaborg's Normal Summon asks for 1 tribute, lights only the person's monsters, and sends `targets=[[the picked id]]`; Lava Golem lights only the opponent's monsters and needs 2; Monster Reborn lights only the ids the server sent and sends the pick; a card with neither `targets` nor `options` sends at once (a guard); a selected set Trap offers Activate, and a face-up monster with `effect: true` offers its effect; a card with `options` lists them by name; there is no Attack control in Main Phase 1, and there is one in the Battle Phase; Escape leaves a pick mode and nothing is sent; a second card started during a pick leaves the first pick mode; the `discard` choice shows its eight labels and sends two ids. Commit.

### Step 5. The panel and the height

1. `YGOCardDetailPanel` stays inside the window at 1440×900 and 1024×768 (its height capped to the window, its rules text scrolling inside it), does not cover the action bar or the hand, and a pinned panel closes on Escape. The kit's `Inspector` (right-click, long-press, flavor) is YGO-12's, so this unit fixes the panel in place.
2. The board fills the layout's body, not the whole window (check step 0's guess before changing it), so the hand and the action bar sit inside the first screen at both sizes.
3. Vitest: Escape closes a pinned panel (fails at the base); the panel carries a height bound; the board's root is not a full-window height inside `GameViewLayout` (a check of the class, which proves only the guess's cause; say so). If you can measure the page in a real browser from your own worktree without leaving a process running, record `document.documentElement.scrollHeight` against the window at both sizes before and after; otherwise write that the height was not measured and leave it to BROWSER-ygo. Commit.

## Open items the planner gave this unit

| Item | Found by | Step |
|---|---|---|
| Tribute picker, target picker, activate a set card, monster effect control, Attack only in Battle (row; `yugioh.md` U6a-c) | the notes | 4 |
| Hand drag: the server sends the fixed 5-slot zones (row; play note break 6) | play note | 1 |
| A new match after Concede opens on the old one (row; break 7) | play note | 3 |
| The card panel inside the viewport with Escape (row; break 10) | play note | 5 |
| The Dark Hole and Mirror Force helpers delete empty slots (§4.9 item 33) | PUZ-ygo | 1 |
| The Extra Deck counter and window are always 0 and empty (§4.10 item 31) | YGO-3 | 3 |
| `make_ygo_battle_damage_trigger` reads `attacker_id` before `source` (§4.12 item 27) | YGO-4 | 1 |
| `revive_from_graveyard` takes a card only from its owner's graveyard (§4.12 item 28) | YGO-4 | 1 |
| `ygo_targets` not sent to the client; the unreachable refusal at `modes/ygo.py:210`; the `_ygo_move` recorder patch (§4.14 item 40) | YGO-5, the closing | 2, 2, "Recordings" |
| The discard choice answered from the board (YGO-5's report) | YGO-5 | 4 |
| Whether the board overflows the window at 1440×900 (§5) | play note | 5 |
| Found in the play note: a field click offers the primed hand card's summon (break 8) | play note | 4 |

## Proofs

Run the Python ones from your worktree root with `PYTHONPATH=.`, the client ones from `frontend/` with your own `cacheDir`.

1. **Each regression test fails at the base and passes at your head** (§4.2's method): `git diff 910384974..HEAD -- src frontend/src/pages/YGOGameView.tsx frontend/src/hooks/useYGOGame.ts frontend/src/components/game frontend/src/pages/ReplayView.tsx frontend/src/components/spectator | git apply -R`, run the new Python tests and the new vitest files, then `git checkout -- <those paths>` and check `git status --short` shows only your new test files. Paste both runs as a table, and name the guards.
2. **The Python tests.** Step 0.1's command gives its base count plus your new tests, apart from `test_client_state_matches_recording[yugioh]` (on purpose); every other changed id named with its cause.
3. **The client.** `npx tsc --noEmit` exits 0; `npx vitest run --minWorkers=1 --maxWorkers=2` passes every file (the base's count plus yours); `npm run build` (into a scratch `--outDir`) exits 0.
4. **Imports.** `python3 -c "import src.server.main"` exits 0.
5. **Nothing deleted has a caller.** `git grep -n -e YGOExtraDeckModal -e ExtraDeckSize -e showExtraDeck HEAD -- frontend/src` prints nothing at your head; at the base it prints exactly the lines this unit removes (run it there and paste both, §4.2 "Proof greps"). `git grep -n "That move is not part of this game" HEAD -- src/server` prints nothing at your head (the engine's own words in `yugioh_turn.py:538` are outside the path).
6. **Lint.** `ruff check --no-cache --select F --output-format concise` on `modes/ygo.py`, `yugioh_helpers.py` and each test file you edit reports no more than at the base.
7. **The recording**, as under "Recordings".
8. **suite_diff** (PLAN §2.1), as under "Rules". The allowed differences: your new ids, all passed; `test_client_state_matches_recording[yugioh]`, on purpose; every other changed id named with its cause.

## What must not change

- The other nine games: no file of theirs, their recordings, the Depths event log. Pokémon's, Finance's and the others' views: none of them reads `YGOGameBoard`.
- What the engine takes and refuses, and the request shapes YGO-5 made: this unit sends them, it does not widen them.
- `handleConcede` and the conceded end (FE-5).
- A bot seat's game: the helpers' fixes change where a survivor sits and which interceptor hears a battle's damage, so a bot game can differ; name each difference in the recording.
- **The recording rule** (PLAN §4.2): a deliberate change to how a game plays or to what the server sends is recorded to a scratch file, every difference is checked and named with its cause, and no recording is committed.

## Recordings

`tests/server/test_client_state_snapshots.py` compares the Yu-Gi-Oh! client state at every decision point of one seeded game (Yugi's deck on both seats) with `tests/fixtures/client_state/yugioh.json.gz`. This unit changes it on purpose: every slot list now has 5 entries, and the person's state carries `mode_state.ygo_cards`. After each step, record with `python3 -m tests.server.snapshot_recorder yugioh --out <scratch>/hd/w6/YGO-6/yugioh.<step>.json` and compare with the step before, every snapshot and path; name each difference with its cause and step.

The recorder's scripted human sends no tributes and no set-card or monster-effect activation (`snapshot_recorder.py:369-392`). YGO-5's report holds a `_ygo_move` patch that sends a listed action's `tribute_ids` as `targets=[ids]` and maps `YGO_ACTIVATE_TRAP` and `YGO_ACTIVATE_MONSTER_EFFECT` to `YGO_ACTIVATE`, never applied. Re-prove it: apply it to a scratch copy of the recorder at your head, record the game with it, and check that every request it sends is answered as the engine answers it. Write the patch, its run and the differences it makes in your report; the wave's integration applies it over HS-8's recorder (§4.3). Do not commit a recording, and do not edit the recorder.

## Rules every wave-6 unit follows

- **Base.** `910384974` (`hd-bots`, wave 5 merged with its closing and its landing). Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no ladder, no tournament and no long-lived process; a Vite or vitest run sets its own `cacheDir` (§4.2). A live session in a test is closed in the test (`session_manager.remove_session`). Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** The run's prompt names the wave's base files (at the time of writing `<scratch>/hd/base6/base.xml` and `base_direct.txt`, made at `910384974` on the Linux suite box; pytest's last line `249 failed, 19894 passed, 223 skipped, 156 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <scratch>/hd/w6/YGO-6 after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed and does not count. A full `ci_quick.sh` run is not a proof while the base fails (§4.2). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`; write `<scratch>/...`). Scratch files, XML, JSON runs and recordings go in your scratch folder, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Step 0's probes, filled in again at your head.
- As built: `mode_state.ygo_cards`'s shape with one real example from a served deck; the mode's effect test and its docstring; the pick mode (its states, how it starts and ends); each request the board now sends, by move.
- The height: measured (both sizes, before and after) or not measured, said plainly.
- Every test id added, deleted, rewritten or changed in outcome, with the reason.
- Every recording difference, with its cause and its step; the `_ygo_move` patch with its run.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: `extra_deck_sizes` in `models.py:521` and `game.ts:445` (for their next owner); the mode's copy of the effect test (YGO-8, once the server reads YGO-7's list); anything `ChoiceModal` lacks for the discard choice (the MTG track); a kit change you needed (FE-5's files, for the coordinator).
