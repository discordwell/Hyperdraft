# DEP-7: A person plays every Depths card type, uses abilities, and reads true costs

Wave 4. Needs DEP-5 (merged in wave 3). Runs beside DEP-6 (∥, the Depths engine, cards and `?` sheet) and DEP-13 (∥, the medium bot); none of the three touches another's files. Later units that build on it: DEP-8 (wave 5: one legal-actions function for the client and the bot), DEP-9 (wave 5: legibility, the next owner of the Depths client and of `depths_mode.py`'s log), DEP-12 (wave 8: wiki and introduction). Plan: `docs/draft-door/PLAN.md` §4.7, row DEP-7; §4.10 items 80, 81, 82 and 91. Brief written 2026-12-13. Every path and line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`); if one has moved at your base, find the code by name.

## Goal

The owner asked for the breaks a player meets to be fixed and for normal mechanics: a card costs what it says, a targeted card asks for a target, and a person can use what their cards give them. In Depths today a person can attack, defend and discard (DEP-5), but:

- **Only Vessels and Mines can be played.** The board's Play sends `DEPTHS_PLAY_CARD`, which the server maps to "deploy a Vessel" for every card, so an Action, a Doctrine, a Crew or a Weapon is refused "Card is not a Vessel" (`depths_mode.py:135-143`; `depths.play.md` break 6; reader's note §6 break 3).
- **Every card reads "Free".** The server looks for `card_def.depths_cost`, which no card has (`session.py:2304-2310`), so every hand card goes out with `depths_cost {}`; the board prints "Free" (`depths.tsx:243`, `:673`) and its affordability check always passes (`useDepthsGame.ts:140-148`) (`depths.play.md` break 5).
- **No ability button.** The board never reads `onActivateAbility` (`depths.tsx:587` declares it; the board does not destructure it, `:591-613`), so a person cannot use Battery Reroute or Salvage Diver, which DEP-4 made work (§4.10 item 80).
- **Doctrines and attachments are not drawn.** The board draws only Vessels and Mines from the battlefield (`useDepthsGame.ts:101-119`), and the Doctrine panel always says "No active Doctrines." (`depths.tsx:956-961`). A deployed card's text cannot be read again: a board tile has no inspect action (reader's note §6 break 6).

After this unit:

- A person plays each card type from the hand: a Vessel deploys (at its default band, or at the band it is dragged to), a Mine is laid at a chosen band, an Action or a Doctrine is cast (asking for its target when the card names one), and a Crew or Weapon is attached to a Vessel the person picks.
- Every hand card and board tile shows its real cost in Torpedo and Sonar. A play the person cannot pay for is marked so before they click, and a play the engine refuses shows the engine's reason.
- The person's Vessels and Doctrines show their abilities as buttons with their cost; an ability that needs a target asks for one.
- Doctrines in play are listed for both seats, attachments show under their host, and a right-click on any board tile opens the inspector with its rules text.
- A hand-made request whose ids are not strings is refused with a reason, and the game goes on (§4.10 item 82).
- The Ultra prompt says what the server does (§4.10 item 91).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §3.1 (the Depths row), §3.2 rules 1 to 5 (text: add no standing sentence; DEP-9 brings the board to budget), §3.3 items 3 and 4 (refusals at the control; current numbers), §3.6 ("a targeted card asks for a target"), §4.2 (all of it: "Recordings", "A test that fails at the base", "Tests a deliberate change flips", "New test files", "A tool names no generated path", and "Machine" for vitest's `cacheDir` and worker flags), §4.3 (rows `models.py`/`game.ts`, `session.py`, `ReplayView.tsx`, the kit), §4.7 rows DEP-6 to DEP-9 and DEP-12, §4.10 items 80 to 82 and 91.
- `docs/draft-door/games/depths.md` §6 "What a player meets" (breaks 2, 3, 6 and 7) and §7 unit 10. Its line numbers are stale; use this brief's.
- `docs/draft-door/games/depths.play.md` breaks 5, 6 and 7, "What is not clear" ("What a Vessel in play does", "Why a move was refused"), and "Left-click and hover" / "Right-click today" (lines 171-176).
- Wave-3 reports: `wave-3/reports/DEP-5.md` ("The answer contract as built", "A gap left open": the list `attacker_id`, "Breaks met": the Ultra prompt and `canIntercept`) and `wave-3/reports/DEP-4.md` ("The ability path as built": what `activate_ability` reads; the ability-bearing cards in the four served decks), and `wave-3/reports/INTEGRATION.md` sections "DEP-7" and "Closing" (the Depths recording row).
- The wave-3 brief `wave-3/DEP-5.md`, whose server and client conventions this brief keeps.
- The code at the base:
  - `src/server/modes/depths_mode.py` (286 lines): `end_turn_actions` `:29`; `setup_game` `:31-76` (`defence_prompt_seats` `:68-73`); `get_human_choice` `:78-116`; `handle_action` `:118-213` (the non-active types `:127-129`, the play mapping `:135-143`, attach `:155-160`, cast `:161-166`, activate `:173-179`, attackers `:180-185`, detection `:186-197`, interceptors `:198-204`, the submit `:211-213`); `_log_line` `:215-246`; `client_fields` `:248-286` (it already replaces `battlefield`).
  - `src/server/session.py` (read only): the hand is serialized with `self._serialize_card` directly (`:571-574`), not through the mode adapter, so an adapter's `serialize_card` alone never reaches the hand; a field `client_fields` returns replaces the shared one (`:684-715`, the dict literal ends with `**mode_fields`); `_serialize_permanent` `:2235-2299` and `_serialize_card` `:2301-2333` (the `depths_cost` read `:2254-2260`, `:2304-2310`); `_DEPTHS_ACTION_TYPES` `:82-88`.
  - `src/server/modes/base.py:379-381` (`serialize_card`, the hook the row names) and `:384-400` (`client_fields`; new per-game fields go in `mode_state`).
  - `src/server/models.py` (read only): `PlayerActionRequest` `:170-209` (`card_id: Optional[str]`, `targets: list[list[str]]`, `x_value`, `source_id`, `ability_index: Optional[int]`, `attackers: list[dict]`, `interceptors: list[dict]` (values untyped), `detect_targets: list[str]`, `depth_band`, `vessel_id`); `CardData.depths_cost: dict` `:321`; `GameStateResponse.mode_state` `:564`.
  - `src/engine/depths_turn.py` (read only): `_run_action_loop` `:841-920`; `_volley` `:922-974` (it reads `entry.get("attacker_id")` as a dictionary key at `:935-936`, which raises on a list); `execute_action` `:1057-1121` (the dispatch builds `cast_spell`'s arguments from `card_id`, `targets` and `modes` only, `:1083-1087`; `attach` takes `card_id` and `target_id`, `:1092-1096`; `activate_ability` takes `source_id`/`vessel_id`, `ability_index` and `targets`, `:1107-1111`).
  - `src/engine/depths.py` (read only; DEP-6 edits it this wave): `parse_charge_cost` `:142` and `ChargeCost` `:110-139`; `deploy_vessel` `:618-661`; `lay_mine` `:756-790` (no band: PERISCOPE); `attach` `:793-828`; `cast_spell` `:831-889`; `activate_ability` `:892-951` (the fields it reads; refusals "No such ability", "Already used this turn", "Already used", "Needs a target", or the shortfall).
  - `src/engine/activated.py:51-140` (read only): `ActivatedAbility` (`cost_text`, `description`, `once_per_turn`, `last_activation_turn`, `targets_required`, `target_kind`, `_granted_by` on a Weapon's granted ability).
  - `frontend/src/games/depths.tsx` (1,400 lines): `Cost` `:240-258`; `VesselTile` `:262-342`; `MineTile` `:344-365`; `DepthRow` `:367-550` (`onDropCard`, `:404-410`); `DepthsGameBoardProps` `:560-589`; the board `:591-1222` (`resolveHandPlay` `:660-667`, `formatDepthsCost` `:670-678`, `handleHandClick` `:680-725` with "Cannot play this card right now" `:717`, the Selected Vessel section `:909-954`, the Doctrine stub `:956-961`, the band drop `:1126-1133`, the hand footer `:1184-1208`, the discard `ChoiceModal` `:1210-1221`); `DepthsHandCard` `:1235-1306`.
  - `frontend/src/hooks/useDepthsGame.ts` (237 lines): `sendDepthsAction` `:41-76` (it sends `ability_id`, a string; the server reads `ability_index`); `canPayCost`/`canPlayCard` `:140-148`; `canIntercept` `:158-162`; `playCard` `:166-168`; `activateAbility` `:198-200`.
  - `frontend/src/pages/DepthsGameView.tsx` (179 lines): the error banner `:139-143`; the board's props `:147-171` (`canIntercept` `:162`, `onActivateAbility` `:170`).
  - Two other files build `DepthsGameBoard` and are not yours: `frontend/src/pages/ReplayView.tsx:272-334` and `frontend/src/components/spectator/SpectatorGameBody.tsx:320-398`. Both pass `canIntercept` and a no-op `onActivateAbility`.
  - `frontend/src/hooks/useCardInspector.ts:7-99` (`inspector.open(card, actions)`, the inspector the hand already opens).
  - `frontend/src/types/game.ts` (read only): `ActionType` `:52-60` (it lists `DEPTHS_PLAY_CARD` and `DEPTHS_ACTIVATE_ABILITY` but not `DEPTHS_CAST_SPELL` or `DEPTHS_ATTACH`); `CardData.depths_cost?: { tc?: number; sc?: number }` `:182`; `GameState.mode_state?: Record<string, unknown>` `:450`; `PlayerActionRequest` `:500-533` (`ability_index?: number`, `targets?: string[][]`).
  - `prompts/ultra_ai/depths.md` (122 lines): the deck plans `:24-30`; the state fields `:44-55`; the action table `:69-81`; the turn loop `:99-110`.
  - Tests to read for the harness: `tests/test_depths_turn_server.py:56-121` (`_match`, `_running`, `_prompt`) and `tests/test_depths_human_combat.py`; `frontend/src/games/depths.test.tsx` (its prop builders `:140-170` and `:300-330`).

## Files you own

- The Depths frontend files: `frontend/src/games/depths.tsx`, `frontend/src/games/depths.test.tsx`, `frontend/src/hooks/useDepthsGame.ts`, `frontend/src/pages/DepthsGameView.tsx`, and a new test file beside any of them if you want one.
- `src/server/modes/depths_mode.py`.
- `prompts/ultra_ai/depths.md`.
- New `tests/test_depths_client_play.py` (the basename is unique in the suite; do not use a `tests/test_depths_card_*` name, which DEP-6's folder uses).
- Your report: `docs/draft-door/wave-4/reports/DEP-7.md` (added by the wave-4 checker: the wave's report folder).

## Scope against the plan's row

- **The routing goes through `DEPTHS_PLAY_CARD`, not new client action types.** The client's `ActionType` (`game.ts:52-60`) lacks `DEPTHS_CAST_SPELL` and `DEPTHS_ATTACH`, and no wave-4 unit owns `game.ts` (§4.3). The server already knows every Depths type. So the board keeps sending `DEPTHS_PLAY_CARD`, and the server plays the card by its type. `DEPTHS_DEPLOY_VESSEL`, `DEPTHS_CAST_SPELL`, `DEPTHS_ATTACH` and `DEPTHS_LAY_MINE` keep their meaning for the Ultra prompt and the recorder.
- **Per-card fields go in `mode_state`, not `CardData`.** `CardData` already has `depths_cost` (a free-form dict); everything else a card needs (how Play plays it, its target, its abilities, its host) goes in `mode_state` (§4.3: "new fields go in `mode_state`").
- **A card's target comes from DEP-6, in parallel.** DEP-6 adds `depths_target` to each targeted card's definition this wave (the contract under step 2). At your base no card has it, so at your head the board never asks an Action for a target in a real game; your tests set it on a fixture. The integration checks the two together on the merged head.
- **Deploying below the default band costs Sonar from DEP-6, in parallel.** The board shows no per-band surcharge in this unit: when the person cannot pay, the engine refuses with its reason and the board shows it. A band's price on the drop target is DEP-9's (wave 5), once DEP-6's rule is merged.
- **`canIntercept`'s board prop stays, optional.** Deleting the hook's `canIntercept` is the row's; deleting the board's prop would break `ReplayView.tsx:326` and `SpectatorGameBody.tsx:390`, which pass it and are not yours. Make the prop optional and unread, and report the two senders.
- **"No active Doctrines." goes here.** The Doctrine panel this unit draws replaces the stub; with no Doctrine in play the panel shows nothing. DEP-9's row named the sentence; report that it is gone.

## Do not touch

- `src/engine/**` (DEP-6 owns `depths.py` and `depths_combat.py`; `depths_turn.py` is DEP-8's in wave 5), `src/cards/depths/**`, `src/ai/**` (DEP-13), `frontend/src/data/rulesSheets/depths.md` (DEP-6 this wave), `frontend/src/draft/depths.ts` (DEP-11, DEP-12).
- `src/server/session.py` (MTG-7), `src/server/models.py`, `src/server/modes/base.py`, `frontend/src/types/game.ts`, `frontend/src/pages/ReplayView.tsx`, `frontend/src/components/spectator/*`, `frontend/src/components/actions/{ActionMenu,ChoiceModal}.tsx` (MTG-7) and the kit `frontend/src/components/draft/*` (the first board on the kit is CATS-8, wave 5; DEP-9 brings Depths onto it). A change you need in one goes in your report.
- The phase label (`PRECOMBAT_MAIN`), the standing sentences "Click an enemy Vessel…" (`:944`), "Click one of your vessels…" (`:951`) and "Your turn — deploy / dive / engage." (`:1189`), the band headers' "ping +nS", the log panel and the end screen: DEP-9.
- `tests/server/snapshot_recorder.py`, `tests/test_depths_event_log_unchanged.py`, every fixture, `tests/ai/depths/**`, `tests/test_depths_turn_server.py`, `tests/test_depths_human_combat.py`: their tests must pass unchanged.

## What is true now

Measured or read at `aeefe21f6`; reproduce each before changing it (open items and step 0).

| What a person does | What happens |
|---|---|
| Plays Saturation Strike (Action) or Wolfpack Doctrine through the board | `DEPTHS_PLAY_CARD` → deploy → `(False, "Card is not a Vessel")` |
| Plays Veteran Squadron Lead (Crew) | the same refusal; no host is asked |
| Reads a hand card's cost | "Free" for every card; `depths_cost` is `{}` in the client state |
| Wants to use Battery Reroute | no button; the server would accept `DEPTHS_ACTIVATE_ABILITY` with `source_id` and `ability_index` (DEP-4), but the hook sends `ability_id` |
| Looks for a Doctrine or a Crew in play | not drawn; "No active Doctrines." |
| Right-clicks a board tile | the browser's own menu; nothing in the page handles it |
| Sends `attackers: [{"attacker_id": ["x"], "target_id": …}]` by hand | it reaches `_volley`, which uses the list as a dictionary key (`depths_turn.py:935-936`) and raises `TypeError` inside the game loop (DEP-5's report, "A gap left open") |

The four served decks hold, besides Vessels: Actions Saturation Strike (Wolfpack), Sonar Jammer (Silent Hunter) and Crush-Depth Charges (Deep Strike, "Deal 4 damage to target Vessel"); Doctrines Wolfpack Doctrine, Iron Discipline, Battery Reroute (with two activated abilities) and Crush-Depth Doctrine; Crew Air-Sea Coordinator, Drone Pen Mate and Veteran Squadron Lead (Carrier); and one more ability-bearing card, Salvage Diver (Deep Strike). No served deck holds a Mine or a Weapon; your tests take them from `DEPTHS_CARDS` (for example Magnetic Mine and Forward Torpedo Tube).

## Open items the planner gave this unit (reproduce each first)

Keep each base output.

1. **A person has no ability button** (§4.10 item 80, DEP-4). Show that `depths.tsx` never destructures `onActivateAbility` (`:591-613`) and that no element calls it; show that the hook sends `ability_id`, which `depths_mode.handle_action` does not read (`:173-179` reads `ability_index`).
2. **`canIntercept` is unread** (§4.10 item 81, DEP-5). `git grep -n canIntercept HEAD -- frontend/src` lists the hook (`useDepthsGame.ts:158`, `:224`), the view (`DepthsGameView.tsx:40`, `:162`), the board's prop type (`depths.tsx:575`), the board tests, `ReplayView.tsx:326` and `SpectatorGameBody.tsx:390`, and no read inside the board.
3. **A list `attacker_id` raises in the game loop** (§4.10 item 82, DEP-5). Through `tests/test_depths_turn_server.py`'s harness, at the person's Maneuver prompt, send `DEPTHS_DECLARE_ATTACKERS` with `attackers=[{"attacker_id": [<a Vessel id>], "target_id": <the bot's Flagship id>}]`. Record what the request returns and the state of the loop task (done with `TypeError`, or hung).
4. **The Ultra prompt names the wrong step** (§4.10 item 91, DEP-5). `prompts/ultra_ai/depths.md:78` says `DEPTHS_DECLARE_ATTACKERS` is an ENGAGEMENT action and `:79` that `DEPTHS_DETECT` is sent during the opponent's ENGAGEMENT; DEP-5 made the attack a Maneuver request that ends Maneuver, and an Ultra seat is never asked to defend (`depths_mode.py:68-73`: `defence_prompt_seats` holds only people). The prompt also lists two deck plans that are not Depths decks (`:29-30`, `box_of_horrors_plan.md` and `night_rush_plan.md`) and phase names the server does not send (`:49`).

## Change

Commit each step on its own, in this order (the board of step 4 reads what steps 1 to 3 send). Write each step's regression test first and show it failing at the base.

### Step 0. Record the base

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths` and keep the output.
2. Record both recordings to scratch: `python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.base.json` and `PYTHONHASHSEED=0 PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <scratch>/events.base.json.gz`. Each must equal its committed fixture.
3. From `frontend/`, with `node_modules` linked to hd-bots' packages (a folder of links, as DEP-5's report did, never `npm install` into hd-bots) and a vitest config in your scratch folder that spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir` there: run `npx vitest run --config <scratch config> --minWorkers 1 --maxWorkers 2 src/games/depths.test.tsx` and `npx tsc --noEmit`; keep both. Note the mtimes of `hd-bots/frontend/node_modules/.vite`.
4. `ruff check --select F --output-format concise src/server/modes/depths_mode.py`; keep the count.

### Step 1. The server refuses ids that are not strings

At the top of `handle_action` (`:118`), before any mapping: every `attacker_id`, `target_id` and `interceptor_id` in `request.attackers` and `request.interceptors` must be a string (a missing optional key is fine), and every `firing_band` a string or absent; an entry that is not a dict is refused. Refuse with `(False, "<field> must be an object id")` naming the field, before `submit_human_action`, so nothing reaches the game loop and no log line is written. The typed fields (`card_id`, `targets`, `detect_targets`, `source_id`) are already checked by the request model.

Regression test (`tests/test_depths_client_play.py`): open item 3's request returns `(False, "attacker_id must be an object id")` (or your wording, which names the field); the loop task is not done; and the person's next request, a valid `DEPTHS_END_TURN`, is accepted and the bot then takes its turn (base: open item 3's outcome).

### Step 2. The server plays a card by its type

1. **Routing.** In `handle_action`, `DEPTHS_PLAY_CARD` (today an alias of deploy, `:135-143`) looks the card up in the requester's hand and plays it by its type:
   - `DEPTHS_VESSEL`: `DEPTHS_DEPLOY_VESSEL` with `card_id` and `depth_band` (none: the card's default band, which the engine applies);
   - `DEPTHS_MINE`: `DEPTHS_LAY_MINE` with `card_id` and `depth_band`; with no band, the card's `depths_default_depth` if it has one, else refuse "Choose a band for <name>";
   - `INSTANT`, `SORCERY` or `ENCHANTMENT` (an Action or a Doctrine): `DEPTHS_CAST_SPELL` with `card_id` and `targets` (the first id of each row, as `:161-166` reads them);
   - `DEPTHS_CREW` or `DEPTHS_WEAPON`: `DEPTHS_ATTACH` with `card_id` and `target_id` the first target; with no target, refuse "Choose a Vessel for <name>".
   A card not in the requester's hand is refused "<name or id>: not in your hand". `DEPTHS_DEPLOY_VESSEL`, `DEPTHS_CAST_SPELL`, `DEPTHS_ATTACH` and `DEPTHS_LAY_MINE` keep mapping as today; the recorder's human sends `DEPTHS_DEPLOY_VESSEL` for every hand card (`snapshot_recorder.py:388-391`), and its game must play as before.
2. **The log line** (`_log_line`, `:215-246`) for `DEPTHS_PLAY_CARD` names what happened from the card's type ("<player> deployed <card>.", "cast <card>", "attached <card> to <host>", "laid a mine"), at most 8 words (§3.2 rule 7). It is still written only when the engine accepts (`submit_human_action`). DEP-9 rewrites the log in wave 5; keep this change to the one branch.
3. **The target contract with DEP-6.** DEP-6 adds, this wave, to each Action whose text names a target, a `depths_target` attribute on its `CardDefinition` (set through `_factories._attach`, as `depths_default_depth` is): a dict `{"side": "own" | "opp" | "any", "flagship": bool, "count": int}` (`flagship`: a Flagship is a legal target; `count`: the most targets), plus engine-checked extras (`subtype`, `bands`) that the client does not read. Read it with `getattr(card_def, "depths_target", None)`, the way the engine reads every `depths_*` attribute (`depths.py:648`). The engine (DEP-6) checks a sent target and refuses with a reason; the board only highlights by `side` and `flagship`.

Regression tests (`tests/test_depths_client_play.py`), each through `session.handle_action` at the person's Maneuver prompt with the server's game loop running (as `tests/test_depths_turn_server.py`'s harness runs it), each card put into the person's hand and the pools set so it can be paid:
- one card of each type with `DEPTHS_PLAY_CARD`: a Vessel lands at its default band and, sent with `depth_band`, at that band; Magnetic Mine is laid at the band sent; Saturation Strike (no target) goes to the graveyard; Crush-Depth Charges sent with `targets=[[<the bot's Vessel>]]` is cast and its `SPELL_CAST` event's payload carries that id (the card's damage reaching that Vessel is DEP-6's change, checked on the merged head); Battery Reroute goes to the battlefield; Veteran Squadron Lead sent with `targets=[[<your Vessel>]]` is attached (`state.attached_to` is that Vessel); Forward Torpedo Tube attached the same way gives its host a granted ability. Each answer is `(True, …)`, each card's cost is paid, and each writes one log line. Base: every non-Vessel answers `(False, "Card is not a Vessel")`.
- a Crew sent with no target is refused "Choose a Vessel for Veteran Squadron Lead" (or your wording), nothing is paid and no log line is written;
- a card the person cannot pay for is refused with the engine's shortfall ("Needs 2T, you have 1T"), and no log line is written (holds at the base for a Vessel; at your head for each type).

### Step 3. The server sends real costs and what each card can do

In `client_fields` (`:248-286`):

1. **Costs.** One Depths card serializer in this module, used for the viewer's `hand` (returned by `client_fields`, so it replaces the shared hand, `session.py:571-574`, `:714`) and for the `battlefield` it already builds, and by a `serialize_card` override (`base.py:379-381`), sets `depths_cost` from `parse_charge_cost(obj.characteristics.mana_cost)`: `{"tc": torpedo, "sc": sonar}`, plus `"either": hybrid` when the cost has a hybrid part and `"x": x_pool` when it has an X. Build the viewer's hand as the session does (`session.game.get_hand(viewer_id)`, `session.py:571-574`; empty for no viewer), so the opponent's hand is never sent.
2. **What each card can do**, in `mode_state["depths_cards"]`, keyed by object id, for the viewer's hand cards and the battlefield permanents:
   - hand cards: `play` (`"deploy"`, `"mine"`, `"cast"` or `"attach"`, the routing of step 2), `default_band` for a Vessel or a Mine, and `target` (the card definition's `depths_target`, or `None`);
   - battlefield attachments: `attached_to` (the host's id, from `state.attached_to`) and, for a Weapon, `charges` (its live count, `state.depths_weapon_charges`, else the printed `card_def.depths_weapon_charges`; DEP-4's `_factories.spend_weapon_charge` keeps it there);
   - battlefield permanents the viewer controls that have activated abilities (`obj.state.activated_abilities`: Vessels, Doctrines, and hosts with a Weapon's granted ability): `abilities`, one entry per ability in index order with `index`, `cost` (as in item 1, from `cost_text`), `text` (`description`), `targets` (`targets_required`) and `used` (true when `once_per_turn` and `last_activation_turn == state.turn_number`, or `once_per_game_used`).
   Keep the existing `depths_phase`, `depths_combat`, `player_fields` and `battlefield` fields as they are.

Regression tests (`tests/test_depths_client_play.py`): in the person's client state at their Maneuver, a hand Coastal Raider has `depths_cost == {"tc": 2, "sc": 0}` (base: `{}`) and `mode_state["depths_cards"][raider]["play"] == "deploy"`; a hand Veteran Squadron Lead has `play == "attach"`; with Battery Reroute in play under the person's control, its entry lists two abilities with costs `{"tc": 2, "sc": 0}` and `{"tc": 0, "sc": 2}`, and after the first is activated through `DEPTHS_ACTIVATE_ABILITY` (`source_id`, `ability_index` 0) its `used` is true; an attached Crew's entry has `attached_to` its host; the bot's state at the same moment holds no entry for the person's hand cards.

### Step 4. The board

In `frontend/src/games/depths.tsx`, with the hook and view following. Read `mode_state.depths_cards` and `depths_cost` through local types in this file (cast from `Record<string, unknown>` and the shared `CardData`), since `game.ts` is not yours.

1. **Costs.** `Cost` (`:240-258`) and the inspector's cost line (`formatDepthsCost`, `:670-678`) show the real cost from `depths_cost`, with "either" and "X" parts when present; "Free" goes. `canPlayCard` (`useDepthsGame.ts:146-148`) checks Torpedo and Sonar against the cost (a hybrid part against the two pools together); a card it cannot pay shows as not playable, and the inspector's disabled reason names the shortfall ("Needs 2T, you have 1T") instead of "Cannot play this card right now" (`:717`).
2. **Play by type.** Play in the inspector (`handleHandClick`, `:680-725`) acts on `play`:
   - `deploy`: send at the default band; a drag onto a band (`:1126-1133`) sends that band;
   - `mine`: the band pick that exists today;
   - `cast` with no `target`: send at once; with a `target`: a target mode in which the legal tiles (by `side` and `flagship`) are highlighted, a click on one sends the play with `targets: [[id]]` (up to `count`, then a Confirm), and Escape or Cancel leaves the mode;
   - `attach`: a host mode over your Vessels other than the Flagship; a click sends the play with `targets: [[host]]`.
   Only Vessels and Mines are valid drop zones on the band rows (`DepthsHandCard`'s `validZones`, `:1247-1249`).
3. **Abilities.** The Selected Vessel panel (`:909-954`) lists the selected Vessel's abilities from `depths_cards[id].abilities` as buttons showing cost and text; a used or unpayable one is disabled with its reason on hover ("Used this turn", the shortfall). A button whose `targets` is above 0 enters the target mode over every Vessel tile. Send through `onActivateAbility` with the source id, the `index` and the targets; the hook sends `source_id`, `ability_index` and `targets` (not `ability_id`).
4. **Doctrines and attachments.** The Doctrine panel (`:956-961`) lists the Doctrines on the battlefield, yours first, each with its ability buttons when it is yours (Battery Reroute's two); with none it renders nothing, so "No active Doctrines." goes. Under each Vessel tile, its attachments (from `attached_to`) show as name chips; a Weapon's chip shows its `charges` as a number.
5. **Inspect.** A right-click (`onContextMenu`, with `preventDefault`) on any board tile, Flagships, Mines, Doctrines and attachment chips included, opens the inspector (`inspector.open`, as the hand does) with the name, cost, type line, current power and hull, and rules text. Left-click keeps today's meaning (select, stage an attack, pick a target).
6. **Props.** Add no required prop to `DepthsGameBoardProps` (`:560-589`): `ReplayView.tsx` and `SpectatorGameBody.tsx` build the board and are not yours. Widen the existing callbacks instead (for example `onPlayCard(cardId, { band?, targets? })` and `onActivateAbility(sourceId, index, targets?)`); their no-op handlers stay valid. Delete `canIntercept` from the hook (`useDepthsGame.ts:158-162`, `:224`) and the view (`DepthsGameView.tsx:40`, `:162`), and make the board's `canIntercept` prop optional and unread (see "Scope against the plan's row").
7. **Words.** Add no standing sentence and no label beyond button text and costs (§3.2 rule 5). Report the first-screen word count at 1440×900 before and after, counted with `frontend/src/test/wordsAtRest.ts` on the board's test render.

Vitest (`frontend/src/games/depths.test.tsx`, or a new test file beside it):
- a hand card with `depths_cost {tc: 2}` shows "2T" and no "Free"; with 1T in the pool it is marked unplayable and the inspector's disabled reason reads "Needs 2T, you have 1T";
- Play on a `cast` card with no `target` calls `onPlayCard` with its id and no targets; on a `cast` card whose `depths_cards` entry has `target {side: "opp", flagship: false, count: 1}`, Play enters the target mode, only the opponent's Vessels (not its Flagship) are highlighted, and a click on one calls `onPlayCard` with `targets: [[id]]`;
- Play on an `attach` card highlights your Vessels other than the Flagship, and a click calls `onPlayCard` with that host;
- with a selected Vessel whose entry lists one ability (`{index: 0, cost: {tc: 2}, text: "{2T}: gain 1 SC", targets: 0, used: false}`), its button calls `onActivateAbility` with the Vessel's id and 0; with `used: true` the button is disabled;
- a Doctrine on the battlefield renders in the Doctrine panel (and "No active Doctrines." does not render); an attached Crew renders under its host;
- a right-click on an opponent's Vessel tile opens the inspector with its rules text;
- a refused play reaches the screen: the hook's `playCard` with `matchAPI.submitAction` mocked to `{success: false, message: "Needs 2T, you have 1T"}` sets the store's error to that message, and `DepthsGameView` renders it (or a board-level note does, your choice).

### Step 5. The Ultra prompt

Rewrite the lines of `prompts/ultra_ai/depths.md` that are false (open item 4), in its own voice and no longer than it is now:
- the action table: `DEPTHS_PLAY_CARD` with `card_id` and, by card type, `depth_band` or `targets` (the server plays the card by its type, step 2); `DEPTHS_DECLARE_ATTACKERS` is sent in Maneuver, once, with `{attacker_id, target_id, firing_band}` rows, and ends Maneuver; an empty list means no attack; `DEPTHS_ACTIVATE_ABILITY` takes `source_id`, `ability_index` and `targets`;
- `DEPTHS_DETECT` and `DEPTHS_DECLARE_INTERCEPTORS`: an Ultra seat is not asked to defend (the server asks only people, and the agent exits when it is not the active seat);
- the state fields: `depths_phase` reads `PRECOMBAT_MAIN` (Maneuver), `COMBAT` (Engagement), `POSTCOMBAT_MAIN` (Regroup); `hand` cards carry `depths_cost`; `mode_state.depths_cards` says how each hand card plays and lists each permanent's abilities;
- the turn loop's steps 4 to 7;
- the deck plans: only the three that are Depths plans (Wolfpack, Silent Hunter, Carrier; Deep Strike has none).
Name no path that git does not track (PLAN §4.2, "A tool names no generated path"). Proof: `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py` passes, and a grep shows no "ENGAGEMENT phase" row, no `box_of_horrors` and no `night_rush` left.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** Steps 1 to 4. Use PLAN §4.2: `git diff <base>..HEAD -- <the step's source files> | git apply -R`, run the tests, then `git checkout -- <those files>`. A run with `PYTHONPATH=<hd-bots>` is not a base run. Paste both runs per step; for step 4, the vitest run with `depths.tsx`, `useDepthsGame.ts` and `DepthsGameView.tsx` reversed.
2. **The new file passes twice**: `python3 -m pytest -q -p no:cacheprovider tests/test_depths_client_play.py`.
3. **The Depths tests**: step 0's command. Everything passes apart from the recording id named under "What must not change"; `tests/test_depths_turn_server.py`, `tests/test_depths_human_combat.py` and the 131 puzzle tests pass unchanged.
4. **The client**: with step 0's config, `npx vitest run --config <scratch config> --minWorkers 1 --maxWorkers 2 src/games/depths.test.tsx` (and any new test file) passes; `npx tsc --noEmit` exits 0, which also proves `ReplayView.tsx` and `SpectatorGameBody.tsx` still build the board; `npm run build -- --outDir <scratch>/dist --emptyOutDir` exits 0. `hd-bots/frontend/node_modules/.vite` keeps its mtimes (diff them).
5. **Deletions have no caller**: `git grep -n "canIntercept" HEAD -- frontend/src` shows only the board's optional prop, the board tests if they still pass it, `ReplayView.tsx` and `SpectatorGameBody.tsx`; `git grep -n "ability_id" -- frontend/src/hooks/useDepthsGame.ts` prints nothing.
6. **Lint**: `ruff check --select F` on `depths_mode.py` reports no more findings than at step 0.
7. **`ci_quick`**: `scripts/ci_quick.sh --base <wave base> depths` passes, apart from the recording id. If it escalates to a full run, show the run green by proof 9, not by its exit code (PLAN §4.2, "Proof words").
8. **The server imports**: `python3 -c "import src.server.main"` exits 0.
9. **suite_diff** (PLAN §2.1), with the `base.xml` and `base_direct.txt` the run's prompt names. Every difference is a new id of yours (passed) or the recording id. Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- How a game plays: this unit changes the server's request mapping and what it sends, not the engine. A bot-against-bot game is unchanged: the event-log recording at your head equals step 0's.
- `DEPTHS_DEPLOY_VESSEL`, `DEPTHS_CAST_SPELL`, `DEPTHS_ATTACH`, `DEPTHS_LAY_MINE` and every combat request map as today; DEP-5's answer contract (attack from Maneuver, the defence prompts, the discard through `/choice`) and DEP-3's (End ends this turn only; a refused move returns the engine's reason and writes no log line).
- `DepthsGameBoardProps`' existing props and their meaning for `ReplayView.tsx` and `SpectatorGameBody.tsx`; the volley, defence and discard panels DEP-5 built; their vitest.
- **Recordings** (PLAN §4.2): a deliberate change to what the server sends re-records that mode's fixture after every difference is checked. This unit changes the Depths client state:
  1. After steps 2 and 3, record the client state to scratch (`python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.<step>.json`) and compare with the previous one, every differing path grouped.
  2. Expected, as a guess to check: step 2 none (the recorder sends `DEPTHS_DEPLOY_VESSEL`, which maps as before, and its refused non-Vessel plays write no line either way); step 3 `hand[].depths_cost` in every snapshot of the person's view, `battlefield[].depths_cost`, and a new `mode_state.depths_cards` (the person's hand cards, attachments, and the abilities of permanents the viewer controls).
  3. Name each difference with its cause and list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]` as changed on purpose. Never pass `--write` and never commit a fixture; DEP-6 and DEP-13 change the Depths recordings this wave, and the integration re-records once on the merged head.

## Not this unit's (report, do not fix)

- X costs: a person cannot choose X. The turn manager's dispatch passes `cast_spell` no X (`depths_turn.py:1083-1087`, DEP-8's file in wave 5), and no served deck holds an X card (Contingency Plan and Final Surge are outside them). DEP-6 gives `cast_spell` its X this wave.
- The per-band deploy surcharge on the drop target, the phase label, the standing sentences, the band headers' "ping +nS", the log lines for both seats and the end screen: DEP-9.
- One legal-actions function, so that the board's highlights and disabled reasons come from the engine and not from the client's cost check: DEP-8.
- `ReplayView.tsx:326` and `SpectatorGameBody.tsx:390` pass the board a `canIntercept` it no longer reads: the wave-4 checker gave both lines and then the optional prop to DEP-9 (wave 5; PLAN §4.3).
- `game.ts` lacks `DEPTHS_CAST_SPELL` and `DEPTHS_ATTACH` in `ActionType`, and `CardData.depths_cost` lacks the `either` and `x` keys: SRV-3 (wave 5), or no change, since the board routes through `DEPTHS_PLAY_CARD`.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names; its code equals `hd-bots` at `aeefe21f6`. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader), and keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no Vite dev server, no tournament, no ladder and no long-lived process, and never stop a process by pattern. A test that could start the Ultra launcher patches `src.server.routes.match._spawn_ultra_subprocess` first.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **New test files** are named so that `tests/conftest.py`'s rules give them their game (`tests/test_depths*`), PLAN §4.2.
- **A tool names no generated path** (PLAN §4.2): a comment, docstring, prompt or script line you write names no build output or installed folder.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML, builds and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each open item's reproduction at the base.
- Each proof: the command and the last lines of its output; for each regression test, its base run and its head run.
- The request contract as built: what `DEPTHS_PLAY_CARD` does for each card type, each refusal it can give, and the id check's refusals.
- The client fields as built: `depths_cost`'s keys, and `mode_state.depths_cards`' shape with one example entry of each kind (hand card, attachment, permanent with abilities).
- The board as built: each mode (target, host, ability), how it is entered and left, and what it highlights; the first-screen word count before and after.
- The recording differences, grouped, with their causes.
- Every test id added, deleted or whose outcome changed, with the reason; every flipped test in a file you do not own, with the expectation it should now hold.
- For DEP-6 and the integration: whether the board asks for a target once `depths_target` exists (show it with one card patched in a test), and anything in the contract you read differently from this brief.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each, the items under "Not this unit's" among them.
