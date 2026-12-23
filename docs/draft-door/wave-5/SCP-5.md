# SCP-5: The SCP board on the kit: a person chooses where a card goes, activates, rezzes and discards, and reads the board by eye

Wave 5. Needs SCP-4 (wave 3: the server through `apply`, the bot's turn logged and pushed per action), FE-1 and FE-4 (the client kit and its capped log), and PLAY-1 (wave 4: the seeded walk and SCP's first corpus), all merged on `hd-bots` at `ce560a848` with wave 4's closing. Runs beside SCP-7 (∥, the Insurgency bot; disjoint files: SCP-7 owns `src/ai/scp/*`, `tests/ai/scp/*` and `renumber`). No wave-5 unit needs this one, and this one needs none. Later units that build on it: SCP-8 (wave 6: a person seated as the Insurgency, with the break choice; it must not seat one before this unit's fog fix), SCP-9 (wave 7: the wiki and the two-screen introduction). Plan: `docs/draft-door/PLAN.md` §4.7 row SCP-5; §3.1 row SCP; §4.9 items 9, 12, 13 and 14; §4.10 items 12 and 13; §4.12 items 17 and 18 and "The kit". Brief written 2026-12-14. Every line number below was read at `ce560a848`.

## Goal

The owner asked for the breaks a player meets to be fixed, far less text on screen with flavor only on a right-click, and what happens in a game made clear. The SCP board mounts none of the kit, and a person playing it still cannot make most of the choices the game has (`scp.play.md`, "Breaks"):

- They cannot choose where a card goes: the page sends Play with no place (`SCPGameView.tsx:312`), so an anomaly opens a new cell and a layer lands on the newest cell (the server's stopgap, `modes/scp.py:94-98`); HQ, Research and Archives can never be walled.
- They cannot use an asset: nothing sends Activate.
- They never decide a rez or an end-of-turn discard: a stand-in bot answers both for them (`modes/scp.py:167-174`, `:444-451`).
- The board is codes with no meaning (`5/3`, `B 4/4`, `⌑ 5 ◇ 4`), a layer shows no type or strength, a contained anomaly vanishes with no score area, and one banner is a 25-word sentence (`SCPGameView.tsx:344-364`).
- The bot's turn has no log on screen, the header shows no prompt for a pending choice, a refusal that comes by socket is silent, and End Turn's answer can paint the board as it was before the bot's turn.
- The state sends the generic `battlefield` list, which names the Foundation's face-down cards to an Insurgency viewer, and with `graveyard` is 74 KB of a 94 KB late state that no SCP client file reads.

What a player sees when it is done:

- **Choosing a place.** Selecting an anomaly or a layer lights the places the server offers for it: a new cell, an empty walled cell, any cell, HQ, Research or Archives. Clicking a lit place plays the card there. A card the server offers in no place, or only disabled, says why on hover.
- **Activate** on each asset with an ability (Site Director, Mobile Task Force), from the server's offers.
- **The rez prompt.** When the Insurgency's run meets a face-down layer the person can pay for, the bot's turn stops; the banner reads "Rez Blast Door?" with the layer and the run's target lit; two buttons, "Rez Blast Door for 4" and "Leave Blast Door unrezzed", answer it; the bot's turn goes on.
- **The discard choice.** Ending a turn over the hand limit asks which card to discard, one at a time, with the limit in the banner. No card leaves the hand at random or by a stand-in's choice.
- **The breaker a sentry trashes** is the person's choice too, whenever the run is in the server's hands (below).
- **A board read by eye.** Card faces of name, cost, a type icon and numbers with icons (threshold and Value; type, strength and rez cost; breaker type, power and boost). Every number and icon names itself on hover and links to its glossary entry. Cells show heat against threshold; layers show type and strength wherever the viewer may see them; a score area lists contained anomalies with their Value. Hover shows rules text; right-click opens the kit's Inspector.
- **The kit:** the turn banner (whose turn, or the pending prompt), the log of both seats with SCP's own icons, refusals at the control (the socket's included), and the end screen with the cause in words, the final numbers, Rematch and Back to Draft.
- **One board for play, replays and spectators.** The read-only `SCPBoard` and the live page draw the same components; the spectator header no longer prints a raw reason such as `foundation_collapse` (`SCPBoard.tsx:140`).
- **No face-down card's name reaches an Insurgency viewer,** and the SCP state no longer carries the generic `battlefield` and `graveyard` lists.

What does not change: the rules and the engine; how either legacy bot chooses; the bot's own answers at its own decisions; a person's break during their own run (still the stand-in's "break whenever able", until SCP-8 asks); `/bot-game`; the `scp` payload's existing keys and the request fields of every main action.

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md` (the SCP section, lines 97-103) and `docs/design/brand.md` (before any player-facing copy).
- PLAN:
  - §3.2 (the rule for text: 8 words a face, 100 words a board at rest with 40 outside faces, flavor only on right-click, every number and icon named, a log line's budget) and §3.3 (what makes a game legible, items 1 to 7);
  - §3.1, row SCP; §3.6 (a person makes their own choices);
  - §2.1 (the proof rule);
  - §4.2 ("Files", "Machine" (Vite's `cacheDir`; `--minWorkers` with `--maxWorkers`), "Proof words", "A test that fails at the base", "Recordings" (the corpus sentence), "Tests a deliberate change flips", "New test files");
  - §4.3, rows `src/server/models.py, frontend/src/types/game.ts` (SRV-3's this wave: new per-game fields go in the mode's payload), `frontend/src/components/draft/*` (the kit: no board edits it), `tests/server/snapshot_recorder.py` (SRV-3's) and `tests/fixtures/corpus/<game>/`;
  - §4.7 rows SCP-4 to SCP-9; §4.12 items 17-19 and "The kit".
- `docs/draft-door/games/scp.play.md`, whole (lines 24-114): every break and unclear point it lists is this unit's or is named as another's below.
- `docs/draft-door/games/scp.md`: §1 (lines 8-19), §6 (lines 175-207), §7 units 4, 6 and 8 (lines 216, 218, 220).
- Reports:
  - `wave-4/reports/PLAY-1.md`: "The corpus contract" (lines 347-371), "What a board unit writes to add its game" (lines 423-449), "Breaks met that belong to another unit" (lines 465-484).
  - `wave-3/reports/SCP-4.md`: "As built", the decision-answer table and `to_action`'s mapping (lines 225-270), and the icon keys (line 333).
  - `wave-2/reports/SCP-2.md`, "Breaks met that belong to other units" (lines 131-137).
  - `wave-2/reports/FE-1.md` and `wave-3/reports/FE-4.md`: the kit's parts as built.
  - `wave-4/reports/INTEGRATION.md`: "SCP" (lines 188-193).
- The code at `ce560a848`:
  - `src/server/modes/scp.py`, whole (643 lines): `_default_place` `:88-99` (the layer stopgap `:94-98`), `to_action` `:102-124`, `to_request` `:127-136`, `_legal` `:139-147`, `_answer` `:151-164`, `_answer_pending` `:167-174`, `_start_bot_turn` `:178-180`, `_pause` `:183-187`, `_play_bot_turn` `:190-205`, `_bot_actions` `:208-222` (the Foundation's rez policy is handed to the Insurgency's `act` at `:216-218`), `_end_turn` `:225-233`, the log `:236-410`, `setup_game` `:417-459` (one stand-in per seat, `:444-451`), `handle_action` `:483-510` (the active-player gate `:488-489`; the bot's turn starts only after End Turn, `:506-510`), `client_fields` `:530-643`.
  - `src/engine/scp_actions.py`: `decision` `:109-120`, `legal_actions` `:123-134`, `_main_actions` `:137-191` (one `play` per place), `_run_actions` `:206-219` (the labels "Rez X for N", "Leave X unrezzed", "Trash X"), `apply` `:233-247`, `_take` `:250-281`.
  - `src/engine/scp.py`: `begin_run` `:860-881`, `_advance_run` `:884-910`, `run_decision` `:937-945`, `answer_run` `:948-982`, `infiltrate` `:985-1013` (it asks `rez_policy` at each rez stop, `:1004-1005`, and trashes the oldest breaker at a neutralize stop, `:1010`), `card_hidden_from` `:1177-1182`, `public_board` `:1185-1250`, `hand_limit` `:1268`.
  - `src/ai/scp_adapter.py`, read only: `act` `:166-180`, `rez_policy` `:182-185`, `_insurgency_action` `:408-430` (its runs call `scp.infiltrate` whole, `:429-430`).
  - `src/server/session.py`, read only: `get_client_state` `:500-723`, the mode's fields laid over the shared ones last (`:690-723`, `**mode_fields`).
  - `frontend/src/hooks/useSCPGame.ts`, whole (267 lines); `frontend/src/pages/SCPGameView.tsx`, whole (432 lines); `frontend/src/components/game/SCPBoard.tsx`, whole (159 lines); `frontend/src/pages/SCPGameView.test.tsx`, whole (290 lines).
  - The kit, `frontend/src/components/draft/`: `index.ts`; `TurnBanner.tsx` (`TurnBannerProps` `:8-15`); `ActionLog.tsx` (`LogEntry` `:22-32`, `LOG_ICONS` `:49-62`, `ActionLogProps` `:64-73`, its `icons` prop laid over `LOG_ICONS`); `RefusalNote.tsx` (`useRefusal` `:21`, `RefusalNote` `:51`, `DisabledReason` `:60-67`); `EndScreen.tsx` (`EndScreenProps` `:20-33`); `Inspector.tsx` (`InspectorCard` `:16-31`, `useInspector` `:115`, `InspectorProps` `:169-174`); `KeywordTip.tsx` (`glossaryHref` `:21`, `KeywordTipProps` `:25-33`).
  - `frontend/src/test/wordsAtRest.ts` (`WORD_BUDGETS` `:19-30`, `countWords` `:92`, `checkAtRest` `:142`; a face is the nearest `data-card`, a log line the nearest `data-log-line`).
  - `frontend/src/pages/MCGameView.tsx:204-232`: a Rematch from the state's `match_config`, the model to copy.
  - Read only: `frontend/src/pages/ReplayView.tsx:341` and `frontend/src/components/spectator/SpectatorGameBody.tsx:47-48`, `:439` (DEP-9's files this wave; both render `<SCPBoard gameState playerId readOnly />`), and the two tests that mock `SCPBoard` by its module path (`ReplayView.test.tsx:40-41`, `SpectatorView.test.tsx:71-72`).
  - Tests: `tests/test_scp_server_turns.py`, whole (444 lines); `tests/play/test_walk_scp.py`, whole; `tests/play/walk.py`'s docstring (`:1-72`); `tests/server/snapshot_recorder.py:458-469` and `:564-600` (how the recorder plays SCP; SRV-3's file).

## Files you own

- `src/server/modes/scp.py`.
- `frontend/src/hooks/useSCPGame.ts`, `frontend/src/pages/SCPGameView.tsx`, `frontend/src/pages/SCPGameView.test.tsx`, `frontend/src/components/game/SCPBoard.tsx`, and new `frontend/src/components/game/SCP*.ts(x)` files (the shared board parts, the SCP icon map, the SCP terms for tooltips).
- New `frontend/src/test/corpus/scp.test.tsx`.
- New `tests/test_scp_server_client.py`.
- `tests/test_scp_server_turns.py`: the tests your change flips (step 9), its `settle` helper, and new tests.
- `tests/play/test_walk_scp.py`: `SCPWalk.settle`, `SCPWalk.offers` if it must change, the `_offered` helper, and the planted-fault tests your change flips.
- Your report: `docs/draft-door/wave-5/reports/SCP-5.md`.

Not `frontend/src/draft/scp.ts` (SCP-8 and SCP-9 name it), `frontend/src/games/scp.tsx` (the deckbuilder, SCP-10), `frontend/src/pages/SCPCardViewer.tsx` or `frontend/src/data/rulesSheets/scp.md` (SCP-9).

## Scope against the plan's row

- **How a person's answer travels.** A rez, a discard or a neutralize answer is a request, and `ActionType` (`src/server/models.py:39-128`, mirrored in `frontend/src/types/game.ts:88-95`) has no SCP member for one. Both files are SRV-3's this wave, and two units may not share a file. So the server offers each answer in `scp.legal` with its own request, built from members and fields that exist: `{"action_type": "SCP_ACTIVATE", "ability_id": <the offered action's id>}`. At a decision that is not `main`, `to_action` reads `ability_id` as the id of an action `legal_actions` offers there. `ability_id` is a generic optional field (`models.py:177`, `game.ts:506`) that no SCP request uses today. The client never builds these requests: it sends the offer's `request` as the server wrote it. No dedicated request type is added (the checker's decision, PLAN §4.13).
- **The neutralize choice too.** The row names the rez prompt and the discard choice. `NEUTRALIZE_CHOOSER` is the Foundation (`scp.py:834`), so the breaker a firing sentry trashes during the bot's run is the person's decision; today the stand-in answers it with the oldest breaker (`modes/scp.py:164`). The rule this unit builds is one rule ("a decision a person's seat owns waits for the person, but a person's break, which SCP-8 asks"), and neutralize falls under it at no extra cost. One limit stays, as SCP-6 recorded for the bots: inside the legacy Insurgency's own `infiltrate`, a neutralize stop the server never sees trashes the oldest breaker (`scp.py:1010`). The person is asked whenever the run is in the server's hands, which is always after a rez stop of theirs in that run. SCP-8 removes the limit by seating SCP-7's bot, which answers through the port.
- **`tests/test_scp_server_turns.py` and `tests/play/test_walk_scp.py`.** The row names "server test per new action" and "SCP corpus". Step 2's change flips three tests in the first file and the walk's `settle` in the second (both SCP track files, no other wave-5 unit's). §4.12 item 19 (cutting the server-turn test's seeded loop) stays T3's: keep that loop, and only make it pass.
- **The recorder** (`tests/server/snapshot_recorder.py`) is SRV-3's this wave. Its SCP person sends `SCP_PLAY` for each hand card with no place and then End Turn, and waits for the bot's task (`:458-469`, `:564-600`). After this unit it must send a layer's place and answer the person's new decisions. Write the patch in your report and prove it on a scratch copy (step 10); the wave's integration applies it and re-records (PLAN §4.2), as wave 4's did with CATS-5's patch.
- **Not this unit's:** the two SCP cards whose rules text carries a flavor clause (Honeypot Cell, the Black Lodge Cell identity; PLAN §3.2 rule 4) live in `src/cards/scp/*` (SCP-10). The engine's refusal "Insufficient credits" (`scp_actions.py:151`, `:169`, `:181`) names the resource a third way (the board says Funding and Cells, `scp.play.md:81`); `src/engine/scp*` is no wave-5 unit's. `ARCHITECTURE.md:101` says "a person's seat answers through a stand-in bot until SCP-5", which this unit makes false; the file is CATS-7's this wave (line 7 only). Report all three.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **No `SCP_ANSWER` type.** An answer is the offered action's own request, `SCP_ACTIVATE` with `ability_id`, as step 2 builds it. The client never builds one, so a new name would buy nothing a person sees.
- **`ARCHITECTURE.md:101`** is SCP-8's (W6). Name in your report the words it should say.
- **Size.** The unit stays whole, its steps in order; the report names any step left.

## Do not touch

- `src/engine/**`, `src/cards/**`, `src/ai/**` (SCP-7 owns `src/ai/scp/*`; `src/ai/scp_adapter.py` is SCP-8's).
- `src/server/models.py`, `frontend/src/types/game.ts` (SRV-3). New per-game data goes in the `scp` payload. A type the client needs for it is declared in `useSCPGame.ts`.
- `src/server/session.py` (MTG-9), `src/server/modes/base.py` and `src/server/routes/*` (SRV-3). Call them; edit nothing.
- `frontend/src/components/draft/*` (the kit; CATS-8 edits `index.ts` this wave). SCP's log icons go through `ActionLog`'s `icons` prop; a kit change you need goes in your report.
- `frontend/src/pages/ReplayView.tsx`, `frontend/src/components/spectator/SpectatorGameBody.tsx` (DEP-9) and the tests that mock `SCPBoard`: keep `SCPBoard`'s module path, export name and props (`{ gameState, playerId?, readOnly? }`).
- `tests/server/snapshot_recorder.py`, `tests/server/test_client_state_snapshots.py`, `tests/fixtures/**` (no recording or corpus is committed), `tests/play/walk.py`.
- `CLAUDE.md`.

## Change

Do the steps in this order and commit each green step on its own. The server comes first, so the client builds on what it sends.

### Step 0. Reproduce at the base

Before any edit:

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp*.py tests/play/test_walk_scp.py "tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[scp]" tests/test_mode_adapter_dead_llm.py tests/server` and keep the output.
2. Record SCP to scratch (`python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.base.json`) and walk the corpus seeds to scratch (`python3 -m tests.play.walk scp --seed 61 --seed 4 --seed 45 --seed 5 --out <scratch>/corpus.base`).
3. In `frontend/`, run `npx vitest run src/pages/SCPGameView.test.tsx` and `npx tsc --noEmit` with your own `cacheDir` (PLAN §4.2, "Machine"), and keep both.
4. Run `ruff check --select F --output-format concise` on each Python file you will edit, and keep the counts.
5. Reproduce each open item. Write your own scratch scripts (in the run's scratch folder). Expect:

   | Probe | At `ce560a848` |
   |---|---|
   | a server session with a person Foundation: one face-down Sentient Lockbox installed; `session.get_client_state(<Insurgency>)` | `scp` shows `[FACE-DOWN]`; the generic `battlefield` names "SCP-2451 Sentient Lockbox" (PLAY-1's probe) |
   | the last state of walk seed 1, serialized: the bytes of `battlefield` and `graveyard` against the whole | about 74 KB of about 94 KB (PLAY-1) |
   | a person's layer request with no place (`SCP_PLAY`, a Blast Door, no `scp_target`, no `cell_id`) | accepted onto the newest cell, or a new one (`_default_place`) |
   | a person ends a turn two cards over the limit | two cards leave the hand with no question: the stand-in's choice (`test_a_persons_discard_is_the_stand_ins_choice_never_a_random_card`) |
   | the bot Insurgency runs a cell where the person has an unrezzed Blast Door and Funding to rez it | the person's stand-in decides the rez inside the bot's `act` (`test_the_foundation_seats_adapter_is_asked_its_rez`); `scp.legal` is never non-empty for the person during the bot's turn |
   | the person's `scp.legal` at a `rez` or `discard` decision (built with `scp_actions` on a session) | `[]`: `_legal` lists only `main` decisions (`:144`) |
   | vitest: `useSCPGame`'s End Turn answer resolving after a newer state was put in the store | the board shows the older state (`useSCPGame.ts:254` sets it unconditionally) |
   | vitest: the store's `ui.error` set to "Not your turn to act" | nothing on the SCP page shows it |
   | vitest: an asset chip with rules text | a disabled `<button>` with a native `title` (`SCPGameView.tsx:93-97`); no element appears on hover, and `contextmenu` is not handled. Whether a browser shows the title of a disabled button is the play note's guess, not probed here |
   | `SCPBoard` with `win_reason: "foundation_collapse"` | the header reads "GAME OVER · foundation_collapse" |

### Step 1. What the server sends (`src/server/modes/scp.py`, `client_fields`)

1. **The generic lists, emptied** (§4.12 items 17 and 18). `client_fields` (`:530-643`) returns `"battlefield": []` and `"graveyard": {}` beside `"scp"`. `get_client_state` lays the mode's fields over the shared ones last (`session.py`, `**mode_fields`), so they replace the generic lists for every viewer. No SCP client file reads either (PLAY-1 searched `useSCPGame.ts`, `SCPGameView.tsx` and `SCPBoard.tsx`).
   - Then check every other key of the whole state sent to an Insurgency viewer for a face-down Foundation name: `hand` (the viewer's own), `players`, `legal_actions`, `pending_choice`, `game_log`. Empty any other generic field that names one, and say which in your report.
2. **New `scp` keys** (all existing keys keep their names and value types):
   - each seat's `centrals` is already sent (from `public_board`); the client starts reading it (step 4);
   - a layer the viewer may see (its own, or rezzed) carries `ltype`, `strength` (`scp._effective_strength`), `rez` and `rezzed`, in cells and centrals; a hidden one keeps only `id`, `name: "[FACE-DOWN]"`, `rezzed` and `hidden`;
   - each seat's `hand_limit` (`scp.hand_limit`, `:1268`) and `contained`: the Foundation's contained anomalies (`scp_status == "contained"`, face-up since `contain`) with name and Value, for the score area;
   - `run`: while a run is in progress, `{"target": <the target as the request writes it>, "layer": <the id of the layer the run is at>, "pending": <"rez" | "break" | "neutralize" | null>}`; else null. The target and the layer's slot are public; the layer's identity stays as its own visibility gives it.
3. **Tests** in `tests/test_scp_server_client.py`:
   - **Regression test** (§4.12 item 17): in a session whose Foundation has a face-down anomaly, a face-down layer on a cell, a face-down layer on HQ and a face-down asset, each a card whose name appears nowhere public in that game, no string in `session.get_client_state(<Insurgency>).model_dump_json()` holds any of their names. It fails at the base on `battlefield`.
   - The state's `battlefield` is `[]` and `graveyard` `{}` for the person, the bot and a spectator (`viewer None`).
   - The new keys, per viewer: a rezzed layer's type and strength reach both seats; an unrezzed one reaches only its owner; `contained` lists an anomaly once contained; `run` names the target and the layer at a rez stop and is null after the run.

### Step 2. A person's decisions wait for the person (`src/server/modes/scp.py`)

The rule: a decision whose seat is a person's waits for that person's request, except a person's `break`, which the stand-in still answers with "break" until SCP-8 asks it. Every decision a bot's seat owns is answered by that seat's bot, as today.

1. **`_answer_pending`** (`:167-174`) answers only decisions a bot owns, and a person's `break`; it stops at any other decision of a person's seat and returns. Name it for what it does.
2. **`_legal`** (`:139-147`) lists the viewer's offered actions at any decision of the viewer's that the server does not answer for it (`main`, `rez`, `neutralize`, `discard`; a person's `break` never reaches it). Its entries keep their keys (`id`, `kind`, `label`, `disabled_reason`, `request`).
3. **`to_request` and `to_action`** (`:102-136`). A `main` action's request is as today. Any other action's request is `{"action_type": "SCP_ACTIVATE", "ability_id": <its id>}` ("Scope against the plan's row"). `to_action` reads a request with `ability_id` set by parsing the id back into its action (`SCPAction.id` is the kind, the card and the place joined by `:`, `scp_actions.py:60-67`), with the requester as its seat; `scp_actions.apply` then refuses one that is not offered at that decision, with its own reason. Write in `to_request`'s docstring why `SCP_ACTIVATE` carries the answers. `test_legal_lists_the_persons_offered_actions_and_each_request_sends_its_action` already checks that every entry's request maps back to its id; it now covers the answers too.
4. **`handle_action`** (`:483-510`).
   - The gate is the decision's seat, not the active player (`:488-489`): a person answers a rez during the bot's turn. A request from a seat that is not deciding is refused in a player's words (today's "Not your turn to act").
   - After an accepted request: answer the bot seats' pending decisions (item 1); push the state; then, if the bot's turn is waiting on this person (item 5), wake it; else, if the decision is now a bot seat's `main` and no bot turn is running, start one. That covers the end of a person's discards, after which the bot's turn begins.
   - The answers ("Action accepted", "Turn ended") stay as they are.
5. **The bot's turn waits on the person** (`_bot_actions`, `:208-222`). The legacy Insurgency plays its runs whole inside `act`, through `scp.infiltrate`, which asks the `rez_policy` it is given at each rez stop (`scp.py:1004-1005`), synchronously. When the Foundation is a person's seat, hand `act` a policy that raises a private exception of this module (for example `_PersonDecides`) instead of answering. `infiltrate` has then started the run and left it at that rez stop (`begin_run` and `_advance_run` set `run["pending"]` before the policy is asked; nothing in `infiltrate` or the adapter catches it). Catch it around `act`, push the state (the person now sees the prompt), and wait until the decision is no longer a person's or the session is finished; then go on with the loop (the next `act`). Mark the exception with a dated comment as the stopgap SCP-8 deletes when it seats SCP-7's bot, which answers through the port.
   - Wait on an `asyncio.Event` kept on the session (as `_scp_bot_turn` is, `:180`), set by `handle_action`. Recheck `session.is_finished` at least once a second, so a match conceded during a prompt ends the task. The second is a bound on a leaked task, not an order: the walk and the tests settle on "the person decides", never on a clock.
   - Each later stop of that run is answered as it comes: a bot's by `_answer_pending`, a person's by waiting again. The run's log lines come from its events, as today.
6. **The layer stopgap goes.** Delete `_default_place`'s layer branch and its dated comment (`:94-98`). A layer request with no place is refused with the engine's reason and changes nothing. An anomaly with no place keeps `("new",)`, the documented meaning of a missing `cell_id` (`models.py:193`).
7. Fix the module docstring (`:1-18`) and `setup_game`'s comment (`:444-446`) to say what is now true: a person's seat has a stand-in only for its break.
8. **Server tests** in `tests/test_scp_server_client.py`, one per new action, each through `session.handle_action` with the request `scp.legal` offers:
   - **the rez** (§3.1: a person decides their rez; SCP-4 left it to the stand-in): the bot Insurgency runs a cell whose unrezzed Blast Door the person can pay for. The bot's turn task stops before the run ends; the person's `legal` is exactly "Rez Blast Door for 4" and "Leave Blast Door unrezzed"; `your_turn` is false; the Rez request rezzes it and spends its rez cost, 4 Funding (`foundation.py:243`); in a second game the Leave request leaves it face-down; in both, the bot's turn then goes on to its end. It fails at the base (the stand-in answers).
   - **the discard** (a regression test of `scp.play.md` break 6 as SCP-4 left it): a person ends a turn two over the limit: no card leaves; `legal` offers one discard per hand card; two discard requests discard exactly those cards; the bot's turn starts after the second, not before. It fails at the base.
   - **the neutralize**: after a person's rez of a sentry that fires on a rig of two breakers, `legal` offers each breaker; the answer trashes the one named.
   - **the place**: a layer played to HQ through `scp_target: ["central", "hq"]` guards HQ; a layer request with no place is refused with a reason and changes nothing (fails at the base); an anomaly to an empty walled cell lands there.
   - **Activate**: the person's Site Director activation from `legal` draws a card and costs 1 AP and 1 Funding.
   - **the gate**: a request from the bot's seat, and a main action sent by the person while a rez is pending, are refused with reasons and change nothing.
   - **a conceded prompt**: a match finished while the bot waits on the person's rez ends its bot-turn task.
   - **the round trip**: every `scp.legal` entry, at every decision kind met in a seeded match, maps back to its id through `to_action`.

### Step 3. The client's data (`frontend/src/hooks/useSCPGame.ts`)

1. Project the new keys and `legal` into typed state: `SCPOffer { id, kind, label, disabledReason, request }`, the seat's `centrals`, `handLimit`, `contained`, layer detail, and `run`. Keep `projectSCPState`'s name and export: `SCPBoard` imports it (`SCPBoard.tsx:15-20`).
2. **One way to act.** `dispatch` sends an offer's `request` as the server wrote it (with `player_id`), so the client builds no request by hand and no answer request by type. Delete `buildWireRequest` (`:188-213`) and the `SCPAction` union (`:116-124`) once nothing uses them, and the docstring's protocol table (`:9-17`).
3. **The newest state** (§4.10 item 12, SCP-4). An answer's `new_state` is applied only if no state reached the store while the request was out: keep the store's `gameState` object as it was when the request was sent, and skip the answer if it has changed since (a push arrived; every push after the request is at least as new as the answer). A guess to check in the vitest: no case needs a version number from the server.
4. **The socket's refusal** (§4.9 item 13). The hook already returns `store.ui.error` as `error` (`:266`); the page shows it (step 5), and `dispatch` clears it (`setError(null)`) when the next move is sent.

### Step 4. One board for play and for watching (`frontend/src/components/game/SCP*.tsx`)

1. Build the board once, in SCP component files: the three tracks, each seat's cells (heat against threshold where the viewer has it; layers with a type icon, strength and rez cost where it may see them; face-down ones as one icon), the centrals with their stacks, the rig, the assets, the score area (contained anomalies with Value; Liberation by the Insurgency's track), and the hand.
2. **Faces** (PLAN §3.2 rules 1, 6). Each card face has `data-card` (the word counter finds faces by it), at most 8 words at rest, the name included: the name, the cost, a type icon and numbers with icons (anomaly: threshold and Value; layer: type, strength, rez cost; breaker: the type it breaks, power, boost; asset and the rest: cost). One type icon per type, so `S` no longer means both sentry and sensor (`scp.play.md:79`). Show the full name; no 150-pixel cut (`SCPGameView.tsx:103`).
3. **Names for every number and icon.** Each glyph and number has a tooltip (`role="tooltip"`, shown on hover and focus, so the counter leaves it out) and each game term links to the glossary through the kit's `KeywordTip` (`glossaryHref('scp', term)`). The terms and their one-sentence meanings live in one SCP file (for example `SCPTerms.ts`): Funding, Cells, actions, heat, threshold, Value, rez, barrier, sentry, sensor, strength, breaker, power, boost, exposed, trap, HQ, Research, Archives, Containment, Liberation, Total Breach, collapse, burnout. Write each as the rules are coded (`scp.md` §1 and §2.1), never a strategy line. SCP-9's wiki glossary becomes their one source later; say so in the file.
4. **Hover and right-click** (§4.9 item 14). A face shows its rules text in a tooltip on hover and focus, not a disabled button's `title`. Right-click (long-press on touch) opens the kit's `Inspector` through `useInspector().bind(card)`, with the rules text, the current numbers (`stats`, `meta`) and `flavor` when a card has one (none does today). A face that is a control (a hand card, an asset to activate) is a button that is enabled when its offer is; a face that is not a control is not a button.
5. **`SCPBoard`** (`SCPBoard.tsx:125`) keeps its module path, name and props and renders the same components read-only, for `ReplayView` and `SpectatorGameBody`. Its copies (`Track`, `Chip`, `CellView`, `SeatBoard`, `:24-123`) and the page's (`Bar`, `CardChip`, `CellView`, `SeatHeader`, `SeatBoard`, `SCPGameView.tsx:64-223`) go. Its header names the cause in words (the page's `causeOf`, moved where both use it), never a raw reason.

### Step 5. The page on the kit (`frontend/src/pages/SCPGameView.tsx`)

1. **Controls from `legal` alone.** Gain, Draw, End Turn, each advance and contain, each play-to-place, each activate (and, for an Insurgency viewer once SCP-8 seats one, each run) is the offer of that id: enabled when the offer has no `disabledReason`, disabled with the kit's `DisabledReason` showing the reason on hover when it has one, absent when there is no such offer. Delete the page's own gates (`NO_ACTIONS`, `NO_CREDITS`, `Gates`, `Verb`, the `containable` test; `:28-51`, `:118`, `:301-308`): the server's list already holds those reasons.
2. **Placement.** Selecting a hand card lights the places its `play` offers name (`play:<card>:new`, `play:<card>:cell/<n>`, `play:<card>:central/<name>`); a lit place is a control that sends that offer. A card with one offer and no place (an operation) plays from a Play control. Escape or a second click on the card clears the selection.
3. **Prompts.** At a `rez`, `neutralize` or `discard` decision of the viewer's, the banner shows the prompt (`TurnBanner`'s `prompt`, at most 8 words, such as "Rez Blast Door?", "Trash a breaker?", "Discard down to 5"), the run's target and layer are lit (`run`), and the offers are buttons with the server's labels. A discard is a click on a hand card while the prompt is up.
4. **The kit's parts** (FE-1, FE-4):
   - `TurnBanner`: `turn` is `over`, `mine` (`your_turn`) or `theirs`; `opponent` is the bot's name from the state; `prompt` as in item 3, or none. The old header line (`:330-332`) goes.
   - `ActionLog`: `entries` from the state's `game_log`, `viewer` the person's id, and `icons` with SCP's keys over the kit's: `advance`, `contain`, `run`, `layer`, `free`, `trap`, `expose`, `breach`, `gain`, `win` (SCP-4, `wave-3/reports/SCP-4.md:333`; the server's lines use these and the kit's `turn`, `play`, `set`, `ability`, `damage`, `draw`, `discard`). Each icon names itself on hover.
   - `RefusalNote` for the answer's refusal and for the socket's `error` (step 3.4), beside the controls.
   - `EndScreen` when the game is over: `outcome` from the winner and the viewer; `cause` from `causeOf`; `numbers` of Containment, Liberation and Total Breach against their targets; `onRematch` from the state's `match_config` as `MCGameView.tsx:204-232` does; `onBack` to the Draft. The game-over banner (`:366-373`) goes.
   - `Inspector`, mounted once, with `game="scp"`.
5. **Fewer words at rest** (PLAN §3.2 rule 5: at most 100 at rest on the person's turn, at most 40 outside faces). The collapse telegraph (`:344-364`, a 25-word sentence) becomes an icon and the number "reachable N/6" with a tooltip, shown as today only when reachable Containment nears the target, and only to the Foundation. No standing advice sentence; button labels as the server's labels or one word.
6. Keep: the route bootstrap and the no-match screens (`:239-291`), `usePageRulesSheet('scp')` (`:237`), "← Home".

### Step 6. The page's tests (`frontend/src/pages/SCPGameView.test.tsx`)

Rewrite the fixtures to carry `legal` and the new keys, and keep every existing case's intent (refusals, one request in flight, no-match screens, `?`). Frames, each through the real hook with the socket and API mocked as today:

- **placement:** an anomaly selected lights "new cell" and the empty walled cell and nothing else; a layer lights every cell and the three centrals; clicking HQ sends the offer's request (`scp_target: ["central","hq"]`);
- **activate:** Site Director's Activate sends its offer; disabled, it shows the server's reason on hover;
- **rez prompt:** with `your_turn` false and `legal` holding the two rez offers, the banner reads the prompt, the layer is lit, and clicking Rez sends `{"action_type":"SCP_ACTIVATE","ability_id":"rez:<layer>"}`;
- **discard:** with discard offers, clicking a hand card sends that card's discard offer; the banner names the limit;
- **the newest state** (regression test, §4.10 item 12): End Turn's answer resolving after the store received a newer pushed state leaves the newer state on the board. It fails at the base;
- **the socket's refusal** (regression test, §4.9 item 13): `ui.error` set in the store shows on the page, and the next move clears it. It fails at the base;
- **hover and right-click** (§4.9 item 14): hovering an asset's face shows its rules text in a `role="tooltip"` element; `contextmenu` on it opens the Inspector with the text, and Escape closes it;
- **the log:** an entry with icon `free` draws SCP's free icon, not nothing;
- **the end:** the EndScreen names the cause in words for each of the five reasons, Rematch posts `match_config`, Back goes to the Draft;
- **the read-only board:** `SCPBoard` with `win_reason: "foundation_collapse"` shows the cause in words, and renders no control.

### Step 7. The corpus test (`frontend/src/test/corpus/scp.test.tsx`)

PLAY-1's contract (`tests/play/walk.py:44-72`; `wave-4/reports/PLAY-1.md:347-371`):

1. Read each `tests/fixtures/corpus/scp/seed-*.json.gz` and render every state where the person decides (`source: "state"`) through the page, with the store holding that state and the corpus's `person` as the player.
2. For each: `checkAtRest(root, { flavors: [] })` from `wordsAtRest.ts` returns no violation (each face at most 8 words, the board at most 100 with at most 40 outside faces, no flavor at rest); every rendered face has `data-card`.
3. A known obstacle: the frontend has no Node type declarations (`frontend/node_modules/@types` holds no `node`; `tsconfig.json` sets `"types": ["vitest/globals"]`), and `npm run build` runs `tsc` over every file in `src`, tests included, so a static `import ... from 'fs'` breaks the build. A way that type-checks, a guess not probed: load `node:fs` and `node:zlib` with `await import(name)` where `name` is a `string` variable (TypeScript types it `any` and resolves nothing), with a small local interface for the three functions used, and the corpus path from `new URL('../../../../tests/fixtures/corpus/scp/', import.meta.url)`. CATS-8 writes `cats.test.tsx` beside this file in the same wave: each test carries its own loader, and no shared helper is added this wave.
4. Let an environment variable name another corpus folder (read through `globalThis`, for the same reason), so you can run the test on your scratch walk (step 10), which holds the prompts the committed corpus does not have yet.

### Step 8. The walk (`tests/play/test_walk_scp.py`)

1. `SCPWalk.settle` (`:55-60`) returns once the person decides: when the bot's turn task is done, or when `scp_actions.decision` names the person's seat while the task waits. It must not wait on a clock (`walk.py:30-38`).
2. `offers` already sends every `scp.legal` entry's `request` to `/action`; the answers are such entries. Change it only if a test shows it must.
3. `_offered` (`:162-167`) and each planted fault that calls `to_action` or `_legal` follow their new behaviour; each test keeps its id and its intent.

### Step 9. The server-turn tests (`tests/test_scp_server_turns.py`)

1. Its `settle` helper follows step 8.1's rule.
2. Replace, by new tests with names that say what is now true, and name each old and new id in your report:
   - `test_the_foundation_seats_adapter_is_asked_its_rez` (`:148`): the person is asked (step 2.8's rez test may live here instead of the new file);
   - `test_a_persons_discard_is_the_stand_ins_choice_never_a_random_card` (`:177`): the person chooses.
3. `test_legal_lists_the_persons_offered_actions_and_each_request_sends_its_action` (`:378`) keeps its id: the person decides at every pushed state that offers it something (its turn, or a prompt during the bot's), and every entry, answers included, round-trips through `to_action`. Its loop stays (T3, §4.12 item 19).
4. `test_a_person_in_seat_one_plays_after_the_bot_foundations_first_turn_and_its_run_asks_the_foundation` (`:409`) passes unchanged: a person's break is still the stand-in's, and the bot Foundation answers its own rez.

### Step 10. The recordings and the recorder patch (reported, not committed)

1. **The recorder patch** (for SRV-3's `tests/server/snapshot_recorder.py`, applied by the wave's integration). Write it against `ce560a848` as a unified diff in your report:
   - `_scp_candidates` (`:458-463`): at a `main` decision, each hand card's first offered `play` (with its place) from `scp.legal`, then End Turn, as today's order; at any other decision of the person's, the first enabled offer;
   - `_scp_bot_turn` (`:564-570`): return once the bot's task is done or the person decides, as step 8.1.
   Prove it on a scratch copy of the recorder at your head: SCP records to its end (`ENDS` includes `scp`, `:88`), and every difference from `tests/fixtures/client_state/scp.json.gz` is named with its cause.
2. **The corpus.** Walk the four corpus seeds to scratch at your head (`--out`), name every difference from the committed files with its cause (the emptied generic lists; the new `scp` keys; the new offers and the prompts they bring; layers now placed where the walk's person chose), and run step 7's test on that scratch walk. List `tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[...]` as changed on purpose.
3. Run `test_walk_scp.py`'s six walks at your head: every seed still ends with a winner (`test_a_seeded_walk_meets_no_break`).

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| Item (PLAN) | Found by | Step |
|---|---|---|
| §4.12 item 17: the generic `battlefield` list names the Foundation's face-down cards to an Insurgency viewer | PLAY-1 | 1 |
| §4.12 item 18: the generic `battlefield` and `graveyard` lists are 74 KB of a 94 KB SCP state | PLAY-1 | 1 |
| §4.10 item 12: End Turn's HTTP answer overwrites a newer pushed SCP state | SCP-4 | 3, 6 |
| §4.10 item 13: the SCP log icon keys for `ActionLog`, through its `icons` prop (§4.12 "The kit") | SCP-4 | 5 |
| §4.9 item 9: `play_card` moved a placement (the engine half done in SCP-4); the client's placement | PUZ-scp | 2, 4, 5 |
| §4.9 item 12: the header never reads the bot's turn (the server half done in SCP-4); the banner | SCP-2 | 5 |
| §4.9 item 13: a socket refusal lands in `ui.error`, which no SCP page reads | SCP-2 | 3, 5 |
| §4.9 item 14: rig and asset chips are disabled buttons with a `title` (a guess) | SCP-2 | 4 |
| §3.1: a person cannot choose where a card goes; assets cannot be activated; a card leaves the hand at random at end of turn (SCP-4 made it the stand-in's choice) | the play note | 2, 5 |
| SCP-4's stopgap: a layer with no place guards the newest cell (`modes/scp.py:94-98`, "SCP-5 deletes it") | SCP-4 | 2.6 |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`; the frontend's from `frontend/` with your own `cacheDir`.

1. **Each regression test fails at the base and passes at your head.** PLAN §4.2's form: reverse only that step's source commit, run the test, restore with `git checkout -- <files>`. Paste both runs for: the face-down names test; the rez and discard tests; the layer-with-no-place test; the newest-state, socket-refusal and hover frames.
2. **The server tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_scp*.py tests/play/test_walk_scp.py tests/test_mode_adapter_dead_llm.py tests/server tests/ai/scp` passes, but for the ids you list as changed on purpose (the `[scp]` recording; the four corpus comparisons).
3. **The client.** `npx vitest run src/pages/SCPGameView.test.tsx src/test/corpus/scp.test.tsx src/pages/ReplayView.test.tsx src/pages/SpectatorView.test.tsx src/components/draft` passes; `npx tsc --noEmit` and `npm run build` pass. Run the whole vitest suite once at the end (`--minWorkers=1 --maxWorkers=4`).
4. **The word budget.** The corpus test's counts per state (the largest board and the largest outside-faces count, at the base corpus and on your scratch walk), and the mid-game board's count beside the play note's 69 words.
5. **The recordings.** Step 10's named differences, the recorder patch and its scratch run.
6. **No caller is left of a deleted name.** For `_default_place`'s layer branch, `buildWireRequest`, the `SCPAction` union and each deleted component: `git grep -n <name> HEAD -- src frontend/src tests scripts .claude` finds nothing but your own new code.
7. **The server imports.** `python3 -c "import src.server.main"` exits 0.
8. **No new lint.** `ruff check --select F --output-format concise` on each edited and new Python file shows no finding step 0's counts did not.
9. **suite_diff** (PLAN §2.1), against the base files the run's prompt names. The allowed differences are your new test ids (all passed), the ids you replaced (named), and the recording and corpus ids you list as changed on purpose. Rerun any other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky. Anything else is a defect.

## What must not change

- The rules, the engine and every bot's choices; `/bot-game` and a bot-against-bot match.
- A person's break during their own run (the stand-in's "break", until SCP-8).
- The existing `scp` keys and their value types, and the request of every `main` action (`to_request` for `main` kinds).
- `SCPBoard`'s module path, export name and props.
- Every other mode's state and recording.

## Recordings

This unit changes what SCP sends (the emptied generic lists, the new keys, the new offers) and how the person's turn flows (the prompts, the placed layers), so SCP's client-state recording and SCP's corpus change on purpose. Record and walk to scratch (step 10), check that every difference is an intended one, name each with its cause in your report, and list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[scp]` and the four `test_the_committed_corpus_is_a_fresh_walk` ids as changed on purpose. Commit no recording and no corpus: the wave's integration applies your recorder patch, re-records SCP once on the merged head and walks the corpus with `--write` (PLAN §4.2). No other mode's recording may move; if one does, it is a defect.

## Rules every wave-5 unit follows

- **Base.** `ce560a848` (wave 4 merged with its closing, on `hd-bots`), as the run's prompt names it. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff. A Vite or vitest run through the coordinator's linked `node_modules` sets its own `cacheDir`, and `--maxWorkers` needs `--minWorkers` (PLAN §4.2). Start no dev server you do not stop by its pid, and no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree (proof 6's command). A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** The run's prompt names the wave's base files (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848`; pytest's last line `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run and a Mac run only with a Mac run.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Scratch files, XML, recordings and walks go in the scratch folder the run's prompt names, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output; the base run beside the head run for every regression test.
- Step 0's probe table, filled in again at your head.
- As built:
  - the `scp` payload's new keys with an example of each, per viewer;
  - the decision rule: who answers each decision kind for a person's seat and a bot's;
  - the answer requests (`SCP_ACTIVATE` with `ability_id`), and `to_action`'s handling of one that is not offered;
  - how the bot's turn waits on the person (the exception, the event, the recheck), and the dated stopgap comment;
  - the client: the components, the kit parts mounted with their props, the SCP icon map, the terms file, how a control finds its offer;
  - the word counts of step 7, largest board and largest outside-faces count.
- The recorder patch as a unified diff, its scratch run, and every recording and corpus difference with its cause.
- Every test id added, changed in body or replaced, with the reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: "Insufficient credits" in the engine's SCP refusals (`src/engine/scp_actions.py:151`, `:169`, `:181`) where the board says Funding and Cells; the two SCP cards with flavor in their rules text (SCP-10's files); a sentry inside the legacy Insurgency's own run still trashes the oldest breaker unasked (`scp.py:1010`) until SCP-8; `ARCHITECTURE.md:101`'s stand-in sentence, false after this unit; any kit change you needed (PLAN §4.3).
