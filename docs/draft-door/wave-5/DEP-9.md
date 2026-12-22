# DEP-9: The Depths board on the kit: a log of both seats, whose turn and what to do, an end screen that names the cause, far fewer words, and Depths' first walk and corpus

Wave 5. Needs DEP-7 (wave 4), FE-1 (wave 2, the kit) and PLAY-1 (wave 4, the walk), all merged on `hd-bots` at `ce560a848` with wave 4's closing. Runs beside DEP-8 (∥, the forward model, `depths_turn.py` and `depths_combat.py`) and DEP-6b (∥, the cards); none of the three touches another's files, and none needs another: your X request and DEP-8's X dispatch, and DEP-8's `detectable` key and your detection panel, meet only on the merged head. Later units that build on it: DEP-12 (wave 8: the wiki and the introduction; its glossary gives the keywords their sentences), BROWSER-dep (wave 9: the whole game in a real browser). Plan: `docs/draft-door/PLAN.md` §4.7 row DEP-9; §3.1 (the Depths row), §3.2, §3.3; §4.2 ("Recordings", "Walks of a game whose loop runs in `/start`'s task"); §4.11 (the DEP-6 and DEP-7 rows: X, the `canIntercept` senders); §4.12 items 64 and 96. Brief written 2026-12-14. Every line number below was read at `ce560a848`; if one has moved at your base, find the code by name.

## Goal

The owner asked for far less text on screen, flavor only on a right-click, what happens in a game made clear, and the breaks a player meets fixed. A person can now play every Depths card and fight (DEP-5, DEP-7), but cannot follow the game:

- **The bot's turn is invisible.** The log ("Detection Log", `frontend/src/games/depths.tsx:1484-1498`) holds only the person's own moves (`src/server/modes/depths_mode.py:370-418`, written per request). The bot's deploys, dives, attacks, damage, sinkings, detections and interceptions write no line, and its whole turn arrives as one jump (`depths.play.md` "What is not clear", lines 106-114).
- **Phase names are engine words.** The header prints `PRECOMBAT_MAIN` (`depths.tsx:1117-1125`); the button that ends the turn reads "Surface (End)" (`:1144`) beside "↑ Surface" and a band named SURFACE (`depths.play.md:33`).
- **Standing sentences and labels fill the screen.** "Click one of your vessels in the depth ladder to pick a firing platform." (`:1241`), "Your turn — deploy / dive / engage." and "Awaiting opponent maneuver." (`:1507`), "No contact events yet." (`:1495`), "ping +nS" and "empty" on every band (`:561`, `:580`, `:607`), "Hostile Fleet", "Your Fleet", "Phase", "Bridge Status" and its four labels. The play note counted 153 words at rest on turn 1 and 206 mid-game (`depths.play.md:140-152`); the budget is 100, 40 outside card faces (PLAN §3.2 rule 5).
- **A hand face prints its rules text and cost chips** (`DepthsHandCard`, `:1554-1624`, the rules line at `:1618`), so faces pass 8 words (DEP-7's report).
- **"Click an enemy Vessel or the enemy Flagship to fire."** (`:1234`) shows for any selected Vessel, also one that cannot fire (DEP-7 widened selection).
- **The end screen names no winner or cause.** "ENEMY FLAGSHIP SUNK" or "FLAGSHIP LOST" and a SURFACE button (`frontend/src/pages/DepthsGameView.tsx:97-121`), also after a deck-out (`depths.play.md` break 4).
- **The drop target shows no price**, though since DEP-6 a band below a Vessel's own costs 1 Sonar a band (`depths.deploy_cost`); a person learns it from the refusal.
- **A person cannot choose X**: the board never asks it and the server drops `x_value` (`depths_mode.py:316-321`).
- **The hand sits below the first screen**: at 1024×768 it starts about 370 px below the fold, at 1440×900 its rules and costs are cut off (`depths.play.md:95-97`).

**What a player sees when it is done:**

- One banner above the board says whose turn it is, in the game's own words, and what to do now: "Your turn · Maneuver", "Bot's turn", "Detect?", "Intercept?", "Discard 2", "Pick a target" (the kit's `TurnBanner`).
- A log of both seats, visible by default, replays the bot's turn one action at a time and highlights the acting Vessel: "Stalker Sub fired at your Flagship." then "Your Flagship took damage. 3" (the kit's `ActionLog`).
- A refused move shows its reason at the control (the kit's `RefusalNote`).
- An end screen names the winner and the cause in words ("Bot sank your Flagship", "Bot drew from an empty deck"), shows both hulls and the turn, and offers Rematch and Back to Draft (the kit's `EndScreen`).
- At rest the board holds at most 100 words, 40 outside the faces; each face holds at most 8; numbers and icons carry tooltips; the rules text shows on hover and right-click only.
- Dragging a Vessel over a band shows that band's price; a card with an X asks for X.
- The end-turn button reads "End turn".

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`, `docs/design/brand.md`.
- PLAN §3.1 (the Depths row), §3.2 (all seven rules and the check), §3.3 (all seven items), §4.2 ("Files", "Machine" for vitest's `cacheDir` and worker flags, "Proof words", "A test that fails at the base", "Recordings", "Walks of a game whose loop runs in `/start`'s task", "Tests a deliberate change flips", "New test files", "A tool names no generated path"), §4.3 rows for the kit (`frontend/src/components/draft/*`: no board unit edits a kit file; a board's own log icon keys go through `ActionLog`'s `icons` prop), `ReplayView.tsx`, `SpectatorGameBody.tsx`, `models.py`/`game.ts` (SRV-3's), the corpus; §4.7 rows DEP-7 to DEP-12, CATS-8 and FIN-8 (the two other board units this wave); §4.12 items 64 and 96.
- `docs/draft-door/games/depths.play.md`, whole: it is what a person met. `docs/draft-door/games/depths.md` §6 (lines 153-175) and §7 units 11 and 12 (lines 191-192).
- Reports: `wave-4/reports/DEP-7.md` ("The request contract as built", "The client fields as built", "The board as built", "Breaks met": your items), `wave-4/reports/DEP-6.md` ("As built": `deploy_cost`, `cast_spell`'s `x`, the `depths_target` shape), `wave-4/reports/PLAY-1.md` ("As built", "The corpus contract", "What a board unit writes to add its game", lines 265-450), `wave-4/reports/FIN-5.md:263-279` (how a scratch Vite harness and Playwright's Chromium measured a board's layout), `wave-2/reports/FE-1.md` (the kit as built), `wave-4/reports/INTEGRATION.md` (the Depths rows of "Breaks for others"; "The recordings").
- `docs/draft-door/wave-5/DEP-8.md`: "The contract DEP-9 and the old callers read" (what your server code may rely on) and the `detectable` key.
- The code at `ce560a848`:
  - `src/server/modes/depths_mode.py` (472 lines), whole.
  - `src/server/modes/base.py` (read only; SRV-3's this wave): `log_entry` (`:36-56`), `fits_log_line` (`:63-65`), `pipeline_log_line` (`:89-160`), `broadcast_state` (`:163-169`), `run_game_loop` (`:203-235`), `get_human_action` (`:249-293`), `submit_human_action` (`:296-353`), `log_line` (`:368-376`).
  - `src/server/session.py` (read only): `get_client_state`, which lays a mode's fields over the shared ones (`:684-715`), and `_drain_event_log` (`:723-731`), which passes every engine event through the mode's `log_line` before a state is built.
  - `src/engine/depths.py` (read only): `deploy_cost` (`:696-703`), `default_band` (`:684`), `parse_charge_cost`, `get_flagship`, `count_vessels` (`:491`), `check_loss` (`:1702-1719`); a draw from an empty library sets `has_lost` with no event (`src/engine/mode_adapter.py:151-164`). The events a Depths game emits: `depths.py` (`ZONE_CHANGE` hand to battlefield, `DEPTHS_DIVE`, `DEPTHS_SURFACE_VESSEL`, `DEPTHS_LAY_MINE`, `ATTACH`, `SPELL_CAST`, `DEPTHS_DETECT`, `DEPTHS_MINE_TRIGGER`, `DAMAGE`, `OBJECT_DESTROYED`), `depths_combat.py` (`ATTACK_DECLARED`, `DEPTHS_DETECTION_FAIL`, `BLOCK_DECLARED`, `DAMAGE`, `OBJECT_DESTROYED`), `depths_turn.py` (`TURN_START`, `PHASE_START`/`PHASE_END`, `DEPTHS_RESUPPLY`, `DRAW`, `UNTAP`, `DEPTHS_PING_DECAY`, the Surface discard's `ZONE_CHANGE`, `PLAYER_LOSES`).
  - `src/server/routes/match.py:943-981` (`run_game_session` archives a finished replay, `:977`) and `:1351-1381` (Concede: the winner is set by the route; no seat has lost).
  - `frontend/src/games/depths.tsx` (1,721 lines), whole; `frontend/src/hooks/useDepthsGame.ts` (231 lines), whole (`sendDepthsAction` `:42-81` sends no `x_value`); `frontend/src/pages/DepthsGameView.tsx` (177 lines), whole; their tests `frontend/src/games/depths.test.tsx` and `frontend/src/pages/DepthsGameView.test.tsx`.
  - The kit, read only: `frontend/src/components/draft/index.ts`, `TurnBanner.tsx`, `ActionLog.tsx` (the `icons` prop `:71`, `LOG_LINES_AT_REST` `:76`, the line drawn icon, text, then amount `:183-201`), `EndScreen.tsx`, `RefusalNote.tsx`, `Inspector.tsx`, `KeywordTip.tsx`; `frontend/src/test/wordsAtRest.ts` (faces are `data-card` elements, log lines `data-log-line`).
  - `frontend/src/pages/MCGameView.tsx:206-232`: a Rematch from the state's `match_config`, the model for yours.
  - `frontend/src/pages/ReplayView.tsx:326` and `frontend/src/components/spectator/SpectatorGameBody.tsx:390`: the last two senders of `canIntercept`.
  - `tests/play/walk.py` (whole) and `tests/play/test_walk_scp.py` (the model of a game's walk file); `tests/server/snapshot_recorder.py:210-236` (how the recorder sets `rng_seed` before `/create` deals); `tests/test_depths_turn_server.py:56-121` and `tests/test_depths_client_play.py` (the server test harness).

## Files you own

- The Depths frontend files: `frontend/src/games/depths.tsx`, `frontend/src/games/depths.test.tsx`, `frontend/src/hooks/useDepthsGame.ts`, `frontend/src/pages/DepthsGameView.tsx`, `frontend/src/pages/DepthsGameView.test.tsx`, and a new test file beside any of them.
- `src/server/modes/depths_mode.py`.
- `frontend/src/pages/ReplayView.tsx` (`:326` only) and `frontend/src/components/spectator/SpectatorGameBody.tsx` (`:390` only): the `canIntercept` lines.
- New `tests/play/test_walk_depths.py`, `frontend/src/test/corpus/depths.test.tsx`, `tests/fixtures/corpus/depths/` (its first corpus, PLAN §4.2), `tests/test_depths_log_lines.py`.
- `tests/test_depths_client_play.py` (added by this brief): its log-line assertions and new server tests of the fields you send.
- Your report: `docs/draft-door/wave-5/reports/DEP-9.md`.

## Scope against the plan's row

- **`tests/test_depths_client_play.py`.** DEP-7's file asserts today's per-request log lines (`:151`, `:196`, `:207`), which this unit replaces with lines built from events; it also holds the harness for the client fields this unit adds. No other wave-5 unit touches it (checked by `hd/w5/_plan/dep/files_dep.py` in the run's scratch folder: the planner's `files.py` with the Depths briefs' additions, still disjoint).
- **Two keys DEP-8 adds in parallel are read here, defaulted.** DEP-8 adds `detectable` to each row of `depths_combat.attackers`: draw no detection checkbox for a row whose `detectable` is `false`, and read a missing key as `true`. DEP-8 makes the turn manager pass an action dict's `"x"` to `cast_spell`: send a person's `x_value` as `"x"`. Your tests set the key and read the dict; the integration checks both on the merged head.
- **The inspector stays DEP-7's.** Right-click opens `useCardInspector`'s inspector, which DEP-7 wired to every tile. Depths cards print no flavor, and the kit's `Inspector` takes each keyword's reminder text, which DEP-12's glossary writes (wave 8). Moving Depths to the kit's `Inspector` is DEP-12's, with the glossary. Name it in your report.
- **Keyword tooltips name the keyword only.** Each keyword on a face is an icon whose tooltip names it (rule 6). The one-sentence meanings and their glossary links are DEP-12's.
- **"No active Doctrines." is already gone** (DEP-7): keep `depths.test.tsx:801`'s test passing.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **`pipeline_log_line`'s doubled number** is fixed by SRV-3 this wave. Your Depths lines do not call it, as written.
- **The board's own Depths types and DEP-8's legal list** reach the board in DEP-11 (W7). Keep the local types, as written.

## Do not touch

- The kit, `frontend/src/components/draft/*` (CATS-8 edits `index.ts` this wave; import `LOG_LINES_AT_REST` from `./components/draft/ActionLog` if you need it). A kit change you need goes in your report.
- `frontend/src/types/game.ts`, `src/server/models.py`, `src/server/modes/base.py`, `src/server/routes/*`, `tests/server/snapshot_recorder.py` (SRV-3's); `src/server/session.py` (MTG-9's). New per-game fields go in `mode_state`, read through local types in `depths.tsx` (DEP-7's way).
- `src/engine/**` (DEP-8's and SRV-3's), `src/cards/**` (DEP-6b's), `src/ai/**`.
- `frontend/src/draft/depths.ts` (DEP-11, DEP-12), `frontend/src/data/rulesSheets/depths.md` (DEP-12), `prompts/ultra_ai/depths.md`.
- `frontend/src/components/actions/ChoiceModal.tsx` (the discard prompt mounts it; MTG track's).
- `tests/test_depths_turn_server.py`, `tests/test_depths_human_combat.py` and every other Depths test file you do not own: they must pass; a flip goes in your report (PLAN §4.2).

## What is true now

Measured or read at `ce560a848`; reproduce each before you change it (step 0).

| What a person meets | What happens |
|---|---|
| The bot plays a turn | no log line from it; the person's own moves only, one line per accepted request |
| The header's phase | `PRECOMBAT_MAIN`, `COMBAT`, `POSTCOMBAT_MAIN` |
| A deck-out loss | "FLAGSHIP LOST" (or "ENEMY FLAGSHIP SUNK"), a SURFACE button, no winner, no cause, no Rematch |
| A Concede | the view navigates to the Draft page at once |
| Drag Coastal Raider (`{2T}`, SURFACE) over DEEP | nothing shows the price, `{2T,3S}` (`depths.deploy_cost`) |
| Play Contingency Plan (`{X(T/S)}`) | sent with no X; `cast_spell` refuses "Choose X" |
| A hand face | name, power/hull, art, a rules line, cost chips: over 8 words for most cards |
| A selected Vessel deployed this turn | "Click an enemy Vessel or the enemy Flagship to fire." shows |
| `git grep -n canIntercept -- frontend/src` | `SpectatorGameBody.tsx:390`, `depths.test.tsx:158`, `:320`, `depths.tsx:680` (the optional prop), `ReplayView.tsx:326` |

## Open items the planner gave this unit

Reproduce each first and keep the output.

| # | Item | Found by | Step |
|---|---|---|---|
| §4.12 item 64 | The drop target shows no per-band deploy price; send it per hand Vessel and band from `depths.deploy_cost(obj, band)` in `mode_state` | DEP-6, DEP-7 | 1.3, 3.5 |
| §4.12 item 96 | A walk of a game whose loop runs in `/start`'s task turns the replay archive off in its `WALK.running()` and settles until `waits_on_person` or `is_finished` | PLAY-1 | 4 |
| row (wave-4 checker) | A person's X reaches the server | DEP-6 | 1.4, 3.6 |
| row (wave-4 checker) | The last two `canIntercept` senders go, then the board's optional prop | DEP-7 | 3.8 |
| row (DEP-7's report) | The fire hint shows when the selected Vessel cannot fire; a hand face's rules line and cost chips count toward its 8 words | DEP-7 | 3.3, 3.4 |

## Change

Commit each step on its own, in this order: the server first (the board reads what it sends), then the board, then the walk and the corpus. Write each step's regression tests first and show them failing at the base.

### Step 0. Record the base

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/ai/depths tests/cards/depths tests/server/test_client_state_snapshots.py tests/play`; keep the output.
2. Record the Depths client state to scratch: `python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.base.json`; it must equal its committed fixture.
3. From `frontend/`, with `node_modules` linked to hd-bots' packages (a folder of links, as DEP-7 did; never `npm install` into hd-bots) and a vitest config in your scratch folder that spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir` there: run `npx vitest run --config <scratch config> --minWorkers 1 --maxWorkers 2 src/games/depths.test.tsx src/pages/DepthsGameView.test.tsx`, and `npx tsc --noEmit`; keep both. Note the mtimes of `hd-bots/frontend/node_modules/.vite`.
4. Count the words at rest on one mid-game render with `frontend/src/test/wordsAtRest.ts` (DEP-7 counted 134 and 148, its report "The board as built"), and measure the first screen in Chromium at 1024×768 and 1440×900 (step 3.7's harness): where the first hand card starts, and whether End and the hand are inside the first screen.
5. `ruff check --select F --output-format concise src/server/modes/depths_mode.py`; keep the count.

### Step 1. The server: a log of both seats, the end, the prices, X

1. **The log from events** (PLAN §3.2 rule 7, §3.3 item 2). Add `log_line(self, session, event)` to `DepthsModeAdapter`; the session passes every engine event through it (`session.py:723-731`). One template per event a player needs, for both seats, from `event.payload`, only for an event that resolved (`EventStatus.RESOLVED`):
   - a Vessel deployed (`ZONE_CHANGE` hand to battlefield of a Vessel), a Mine laid (`DEPTHS_LAY_MINE`, with its band), a card cast (`SPELL_CAST`), an attachment (`ATTACH`, with its host), an ability used;
   - a dive and a surface (`DEPTHS_DIVE`, `DEPTHS_SURFACE_VESSEL`, with the band reached);
   - an attack (`ATTACK_DECLARED`: the attacker, its target, its firing band when it is not the attacker's own), a detection and a failed one (`DEPTHS_DETECT` with a `defender`, `DEPTHS_DETECTION_FAIL`), an interception (`BLOCK_DECLARED`);
   - damage (`DAMAGE` above 0: the target, the number in `amount`), a Mine's hit (`DEPTHS_MINE_TRIGGER`), a sinking (`OBJECT_DESTROYED` of a Vessel), the Surface discard (a count);
   - each turn's start (`TURN_START`, the seat whose turn it is), and the game's end.

   No line for the routine steps every turn repeats (untap, `DEPTHS_RESUPPLY` at Dive, the Dive draw, `DEPTHS_PING_DECAY`, phase changes). Each line is an icon key, at most 8 words, its number in `amount` or in its text, never both; `player` is the acting seat (the kit replays the other seat's lines); `card_ids` names the acting card and its target, so the board can highlight them. Seats are named by `session.player_names`; a Flagship by its owner ("your Flagship" is the board's to say, so write the seat's name). No line names a card in a hand: the discard and any draw give counts. Do not call `pipeline_log_line` for damage: it writes the number in both the text and `amount` (`base.py:141-149`), which the kit draws twice. Icon keys beyond the kit's (`play`, `cast`, `attack`, `block`, `damage`, `death`, `draw`, `discard`, `turn`, `ability`): name each new one (for example `dive`, `surface`, `detect`, `mine`) in your report; the board maps them through `ActionLog`'s `icons` prop (step 3.2).
   Then delete `_log_line` and `_play_line` (`:370-418`) and pass no `log` to `submit_human_action` (`:366-368`): every line comes from events, so a person's move gets its line once, from what the engine did. Keep the deploy line's words "<seat> deployed <card>." so `tests/test_depths_turn_server.py:191` still holds; if it flips anyway, name it (PLAN §4.2).
2. **The end, in `mode_state`.** Once the game is over, `client_fields` sends `mode_state["depths_end"] = {"winner": <seat id or None>, "loser": <seat id or None>, "cause": <one of "flagship_sunk", "fleet_wiped", "empty_deck", "conceded">}`, derived from the final state: the loser's Flagship gone or its damage at its hull (`check_loss`); no Vessel left in play, hand or library (`count_vessels`); a seat that lost with its Flagship afloat and an empty library; a winner set with no seat lost (Concede, `match.py:1379-1380`). Before the end it is absent.
3. **Deploy prices per band** (item 64). Each hand Vessel's entry in `mode_state["depths_cards"]` gains `"band_costs": {band: charge_cost_fields(depths.deploy_cost(obj, band)) for band in the five}`. A Mine's entry gets none: a Mine costs its printed cost at any band (`lay_mine`, `depths.py:839-873`).
4. **X.** The `DEPTHS_CAST_SPELL` action dict (`:316-321`), and so the cast path of `DEPTHS_PLAY_CARD`, carries `"x": request.x_value` (an int, 0 when not sent). DEP-8 passes it to `cast_spell` (its step 1.5).
5. **Regression tests** (`tests/test_depths_log_lines.py`, and the field tests in `tests/test_depths_client_play.py`, with that file's harness):
   - over a whole seeded human-against-bot game played through the session (the walk of step 4, or the recorder's way), every line `fits_log_line`, none holds its `amount` in its text, each has an icon key, and none names a card in either hand; a bot turn's deploys and attacks are logged with the damage as a number (the row's proof); each event type of the list above that occurred has a line; base: the bot's turn writes no line;
   - the person's deploy writes exactly one line, "<person> deployed Coastal Raider." (update `tests/test_depths_client_play.py:151`, `:196`, `:207` to the event lines);
   - `depths_end` for a Flagship sunk, a deck-out, a fleet wiped and a Concede (constructed states are fine); base: absent;
   - a hand Coastal Raider's `band_costs["DEEP"] == {"tc": 2, "sc": 3}` and `["SURFACE"] == {"tc": 2, "sc": 0}`; base: no key;
   - a `DEPTHS_PLAY_CARD` of Contingency Plan with `x_value: 2` reaches the turn manager as a dict with `"x": 2` (spy on what `submit_human_action` hands the handler); base: no `"x"`.

### Step 2. The recording, to scratch

Record the client state to scratch and compare it with step 0's, every differing path grouped (PLAN §4.2). Expected, a guess to check: `game_log` holds both seats' lines, `mode_state.depths_cards[].band_costs` on hand Vessels, `mode_state.depths_end` at the end. Name each difference with its cause. Do not commit it.

### Step 3. The board on the kit

In `depths.tsx`, with the hook and the view following.

1. **Whose turn and what to do** (§3.3 item 1). Mount the kit's `TurnBanner` above the board, always on the first screen. Its line: "Your turn · Maneuver" (the phase in the game's words: `PRECOMBAT_MAIN` Maneuver, `COMBAT` Engagement, `POSTCOMBAT_MAIN` Regroup, `ENDING` Surface, `BEGINNING` Dive), "<Bot>'s turn", or the pending decision ("Detect?", "Intercept?", "Discard 2", "Pick a target", "Pick a host", "Choose X"). The header's Phase box (`:1117-1125`) goes. The end-turn button reads "End turn" (`:1144`). `GameViewLayout`'s `phase` prop gets the phase in those words, not "sonar lock" (`DepthsGameView.tsx:132`).
2. **What just happened** (§3.3 item 2). Mount the kit's `ActionLog` with the state's `game_log`, `viewer` the person, and an `icons` map for the Depths keys of step 1.1, in place of the Detection Log (`:1483-1498`). Its `onStep` highlights the entry's `card_ids` on the board while the line steps (about 400 ms, skippable: the kit's defaults).
3. **The words at rest** (§3.2 rules 1, 5, 6). Cut: "Click one of your vessels…" (`:1241`), "Your turn — deploy / dive / engage." and "Awaiting opponent maneuver." (`:1507`), "No contact events yet." (`:1495`), "No cards in hand" (`:1523`), each band's "ping +nS" (`:561`: the band's detection price moves to the band name's tooltip) and "empty" (`:580`, `:607`), the labels "Hostile Fleet", "Your Fleet", "Bridge Status", "Hand", "Library", "Wreckage", "Mines" (each number becomes an icon with a tooltip that names it). "Click an enemy Vessel or the enemy Flagship to fire." (`:1234`) shows only while the selected Vessel can fire (`canUseVessel`), and preferably as the banner's prompt ("Pick a target"). Add no standing sentence. Every number and icon has a tooltip (rule 6).
4. **Faces to budget** (§3.2 rules 1, 2). A hand face (`DepthsHandCard`, `:1554-1624`) shows its name, cost chips, power and hull, a type icon and keyword icons, and no rules line (`:1618` goes); its rules text shows on hover (`title`, `:1602`) and in the right-click inspector. A board tile keeps its name, numbers and status icons. Every face, hand and board, carries `data-card` (its object id), so the word counter counts it as a face. At most 8 words a face, its cost chips included.
5. **The drop target's price** (item 64). While a hand Vessel is primed or dragged, each band's own half shows that band's price from `band_costs` as cost chips, and a band the person cannot pay is marked with the shortfall (the hook's `chargeShortfall`); a drop there is still sent, and the engine's reason shows (step 3.6).
6. **Refusals and X.** A refused move shows the engine's reason at the control with the kit's `RefusalNote`, in place of the view's top banner (`DepthsGameView.tsx:139-143`); a disabled control keeps its reason on hover (`DisabledReason`). A card whose `depths_cost` has `x` asks X before it is sent (a stepper from 1 to the most the pools pay, Escape cancels), and the hook sends `x_value` (`useDepthsGame.ts:42-81` gains it).
7. **It fits** (§3.3 item 6). The hand and End turn are inside the first screen at 1024×768 and at 1440×900, with no sideways scroll. Happy-dom has no layout, so measure it in Chromium: a scratch Vite harness that mounts the real `DepthsGameView` with a corpus state, run on a free port with its own `cacheDir`, and Playwright's Chromium, as FIN-5 did (its report, lines 263-279). Start the server by PID and stop it by that PID. Report the first hand card's top, End's box and `scrollWidth` against `clientWidth` at both sizes, before and after.
8. **The detection panel and the last `canIntercept`.** Draw no detection checkbox for a row whose `detectable` is `false` (show "can't be detected" or an icon with that tooltip); a missing key is `true`. Delete `canIntercept` at `ReplayView.tsx:326` and `SpectatorGameBody.tsx:390`, then the board's optional prop (`depths.tsx:680`) and the two test renders that pass it (`depths.test.tsx:158`, `:320`).
9. **How it ended** (§3.3 item 5). `DepthsGameView`'s end (`:97-121`) becomes the kit's `EndScreen`: `outcome` from the viewer's seat; `cause` in words from `mode_state.depths_end` ("<Bot> sank your Flagship", "You sank <Bot>'s Flagship", "<Bot> drew from an empty deck", "You conceded", …); `numbers` both hulls and the turn; `onRematch` from the state's `match_config`, as `MCGameView.tsx:206-232` does it; `onBack` to the Draft page. Nothing behind it stays live.
10. **Vitest** (`depths.test.tsx`, `DepthsGameView.test.tsx`, or new files beside them):
    - the banner reads "Your turn · Maneuver" on `PRECOMBAT_MAIN`, the bot's name on its turn, "Detect?" at a detection prompt; no `PRECOMBAT_MAIN` in the DOM;
    - the log shows both seats' lines and, given a state that adds three bot lines, reveals them one at a time (fake timers) and highlights each acting tile;
    - none of the cut sentences and labels renders; the fire hint renders for a Vessel `canUseVessel` accepts and not for one deployed this turn;
    - a hand face has no rules line, carries `data-card`, and holds at most 8 words;
    - with a Vessel primed, the DEEP band shows `2T` `3S` for Coastal Raider and SURFACE `2T`;
    - Contingency Plan's Play asks X and sends `x_value`;
    - a row with `detectable: false` draws no checkbox; one without the key draws it;
    - the end screen names the cause for each of the four causes, offers Rematch when `match_config` is present, and Escape goes back;
    - a refused play's reason renders beside the control;
    - the word check over one mid-game render passes (`checkAtRest`: faces at most 8, at most 100 in all, at most 40 outside faces).
    Update the tests this unit changes on purpose (`depths.test.tsx:175`'s "ping" header test among them), each named in your report.

### Step 4. The walk and the first corpus

1. **`tests/play/test_walk_depths.py`**, one file defining `WALK`, per PLAY-1's "What a board unit writes" and PLAN §4.2's "Walks":
   - `create_body(seed)`: a human-against-bot match, the two fleets chosen by the seed so the test's seeds cover all four for both seats, `ai_difficulty` medium.
   - The deal is the seed's. The server deals at `/create` (`match.py:688-718`), before `prepare` runs, so set `state.rng_seed` before `/create` deals, the recorder's way (`snapshot_recorder.py:210-236` wraps `session_manager.create_session`); say in the report how.
   - `offers(state, seat)`: one offer per move the client could send now, read from the state the person is sent: each hand card by its `depths_cards[id].play` (a Vessel at its default band and at each band, a Mine at its band, a cast with each legal target from `target`, an attach on each of the person's non-Flagship Vessels), each own Vessel's dive and surface, each ability (`abilities`, with a target where `targets` asks one), one attack per Vessel `canUseVessel` would accept and per target, End turn; at a defence prompt, each detection and each interception the context lists, and End (no answer); at the discard, the pending choice's answers on route `"choice"`. Disabled offers: a hand card the pools cannot pay, with the shortfall, and a used ability; set `exact_reasons` true only if every disabled offer's reason repeats the engine's word for word (say which).
   - `settle(session)`: yield (`await asyncio.sleep(0)`) until `tests.play.walk.waits_on_person(session, person)` or `session.is_finished`.
   - `running()`: turns off `run_game_session`'s replay archive (`match.py:977`) and puts it back after, on a fault too.
   - `max_actions`: about three times the longest walk you measure over your seeds.
2. **Tests**: each seed's walk meets no break and ends; the committed corpus equals a fresh walk; the folder test (copy `tests/play/test_walk_scp.py`'s three kinds).
3. **The first corpus.** `python3 -m tests.play.walk depths --seed <n> ... --write` once (only the unit that creates a game's folder commits its first corpus, PLAN §4.2). Pick seeds that end a game by a sunk Flagship and, if one comes within `max_actions`, by a deck-out; keep the folder under 1 MB gzipped; give the size.
4. **`frontend/src/test/corpus/depths.test.tsx`**: render the board for each corpus state at the person's main decision (read each file with `JSON.parse(zlib.gunzipSync(fs.readFileSync(path)))`; derive the board's props from the state with one pure function the hook also uses, exported from `useDepthsGame.ts`), and run `checkAtRest` with the cards' flavor strings (none today). It fails on any face over 8 words, any render over 100 or over 40 outside faces. Read text by walking `childNodes`, as `wordsAtRest.ts` does (PLAY-1: happy-dom 15's `createTreeWalker` returns no text nodes here). If a state cannot fit, report its counts and the words; never raise a budget.
5. **Same seed, same bytes**: two walks of one seed give equal JSON, also under `PYTHONHASHSEED` 1 and 2 in two processes.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** Steps 1 and 3. Reverse only the step's source change in your worktree (`git diff <base>..<step commit> -- <its source files> | git apply -R`), run its tests, then `git checkout -- <those files>`. Paste both runs, with the counts; for step 3 the vitest run with `depths.tsx`, `useDepthsGame.ts` and `DepthsGameView.tsx` reversed.
2. **The Depths tests**: step 0's command passes, apart from the recording id and any flip you name.
3. **The client**: with step 0's config, `npx vitest run --config <scratch config> --minWorkers 1 --maxWorkers 2 src/games/depths.test.tsx src/pages/DepthsGameView.test.tsx src/test/corpus/depths.test.tsx src/pages/ReplayView.test.tsx src/pages/SpectatorView.test.tsx` passes; `npx tsc --noEmit` exits 0 (it also proves `ReplayView.tsx` and `SpectatorGameBody.tsx` build the board); `npm run build -- --outDir <scratch>/dist --emptyOutDir` exits 0; `hd-bots/frontend/node_modules/.vite` keeps its mtimes (diff them).
4. **The walk and the corpus**: `python3 -m pytest -q -p no:cacheprovider tests/play/test_walk_depths.py` passes, twice; the corpus seeds, sizes and how each walk ended.
5. **Words at rest**: the counts on step 0's render and on every corpus render (faces, total, outside), before and after.
6. **The layout**: step 3.7's measurements at both sizes, before and after.
7. **Deletions have no caller**: `git grep -n canIntercept HEAD -- frontend/src` prints nothing; `git grep -n "_log_line\|_play_line" -- src/server/modes/depths_mode.py` prints nothing; the HEAD-tree grep of "Rules" for each other name you delete.
8. **The server imports**: `python3 -c "import src.server.main"` exits 0.
9. **Lint**: `ruff check --select F` on `depths_mode.py` and your new Python files reports no more than step 0's count.
10. **`ci_quick`**: `scripts/ci_quick.sh --base ce560a848 depths`; if it escalates, show the full run green by proof 11, not by its exit code (PLAN §4.2).
11. **suite_diff** (PLAN §2.1), against the wave's base files the run's prompt names (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848`: `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way. Every difference is a new id of yours (passed), the recording id, a test of your own files you changed on purpose (named), or a flip you name. Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change, and the recording rule

- How a game plays: this unit changes what the server sends and the client, not the engine or the bots. The Depths event-log recording is unchanged at your head (record it to scratch and compare).
- Every request shape and answer the server gives (DEP-5's and DEP-7's contracts), but for `"x"` added to the cast dict; `depths_phase`'s values, which the Ultra prompt documents.
- `DepthsGameBoardProps`' props and their meaning for `ReplayView.tsx` and `SpectatorGameBody.tsx`, but for `canIntercept`, which goes.
- DEP-5's and DEP-7's panels (volley, detection, interception, discard, target, host, ability modes) and their vitest, but for the tests this unit changes on purpose.
- **Recordings** (PLAN §4.2). This unit changes what the server sends, so the Depths client-state recording changes (step 2). Never pass `--write` to the recorder and never commit a fixture under `tests/fixtures/client_state/`; list `test_client_state_matches_recording[depths]` as changed on purpose. DEP-8 and SRV-3 change the Depths recording this wave too; the integration re-records once on the merged head. The corpus is a recording too: you commit Depths' first one (step 4.3); from then on it follows §4.2, and DEP-8's changes to the bot's play reach it on the merged head, where the integration re-walks with `--write`.

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit the coordinator names; its code equals `hd-bots` at `ce560a848`. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it; never `npm install` into it.
- **No shims.** Never replace source with a loader shim, and keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no Vite dev server but step 3.7's harness, which you start and stop by PID; start no long-lived process; never stop a process by pattern. Runs over 10 CPU-minutes go to the Linux suite box through a copy of the coordinator's `hd/remote_suite.sh`, one at a time, at its low priority.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion unless this brief names it; report it.
- **New test files** are named so that `tests/conftest.py`'s rules give them their game (`tests/test_depths*`, `tests/play/test_walk_depths.py`), PLAN §4.2.
- **A tool names no generated path** (PLAN §4.2).
- **suite_diff on one machine.** Compare a Linux run only with a Linux run, and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, builds, screenshots and recordings in your scratch folder, outside the repository; the corpus folder is the one recording you commit.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each open item's reproduction at the base; each proof's command and last lines; for each regression test, its base run and its head run.
- The log as built: each template with an example line, its icon key and what goes in `amount`; the new icon keys and the glyphs the board maps them to.
- The client fields as built: `depths_end` and `band_costs`, with an example of each; the X dict.
- The board as built: the kit parts mounted and where; the banner's lines; what was cut and what became an icon with a tooltip; the faces; the drop-target price; the X stepper; the end screen's causes in words.
- The word counts and the layout measurements, before and after.
- The walk: `WALK`'s fields, how the deal is seeded, the offers and their weights, `exact_reasons` and why, `max_actions` and how measured; the corpus seeds, how each ended, the folder's size.
- The recording differences, grouped, with their causes.
- Every test id added, deleted or whose outcome changed, with the reason; every flip in a file you do not own, with the expectation it should now hold.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: `pipeline_log_line` writes a damage and a life line's number in both the text and `amount` (`base.py:141-160`), which the kit's log draws twice in every board that uses it (SRV-3 fixes it this wave, the checker's decision; name it only if your walk still shows it); the kit's `Inspector` for Depths with DEP-12's glossary; anything the integration needs to check where your work meets DEP-8's (`detectable`, `"x"`).
