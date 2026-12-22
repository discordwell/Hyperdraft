# MTG-7: The Magic client: combat on the board, no mana buttons, named choices, a log, and an honest header

Wave 4. Runs beside MTG-6b, MTG-18 and MTG-19 (disjoint files). Depends on MTG-5 (the combat and cost requests, the answer contract) and MTG-17 (auto-pay spends every served land's colours), both merged on `hd-bots`. Later units that need it: MTG-9 (W5, the human mulligan and bottom requests, drawn by this client), MTG-14 (W8, the faces, the kit, the end screen and the layout). Plan: `docs/draft-door/PLAN.md` §4.7, row MTG-7, and §4.9 item 122, §4.10 item 110, with the changes under "Scope against the plan's row". Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`).

## Goal

The owner asked for normal mechanics that work as printed, far less text on screen, and what happens in a game made clear. Since MTG-5 the server asks a person for attackers, blockers and costs, but the Magic board shows each request as a plain list of buttons, the action panel still holds one button per untapped land, some choices show raw ids, the game log is empty, and the header still asks "Leave the match?" after the game ends. This unit makes the Magic client carry out what the server already offers.

What a player sees when it is done:

- **You attack and block on the board.** When the game asks for attackers (`declare_attackers`, MTG-5's report, "The combat requests as built"), clicking one of your creatures toggles it as an attacker, aimed at the opponent; clicking an opponent's planeswalker while an attacker is selected aims that attacker at it; Confirm sends the declaration. When the game asks for blockers (`declare_blockers`), you click your creature and then the attacker it blocks; Confirm sends them. A refused declaration ("Storm Bird has flying: only a creature with flying or reach can block it") shows next to Confirm, and the request stays open. Today `ChoiceModal` shows these requests as a list of option buttons (MTG-5's report), and the board's own attacker toggle (`GameView.tsx:252-255`, `gameStore.ts:218-245`) builds an `/action` request (`gameStore.ts:281-297`) the server refuses ("Choose attackers and blockers when the game asks for them").
- **No mana buttons.** The action panel holds no "Activate Mountain: {T}: Add {R}." for a source auto-pay can tap; lands show only whether they are tapped; and "pass when I have no actions" works (`mtg.md` §6 item 3, line 205: today it never fires while you hold an untapped land). Since MTG-17, auto-pay spends every served land's colours.
- **Every choice names its cards.** A choice whose options are card ids shows card names (`ChoiceModal.tsx:76-84` labels an unknown id with the id; `mtg.play.md` "What the scry cards are", line 185). A Spree mode shows its cost and text (MTG-6b sends `label` this wave; the client also reads `text`).
- **A choice that follows another is never lost.** In the play note a second choice reached the screen only after a reload (`mtg.play.md` break 4, lines 81-93). This unit reproduces it on the merged code of wave 3 and fixes what still fails.
- **The log says what happened.** One line per cast, land played, attack, block, damage, death, and life gained or lost, for both seats, at most 8 words each, with its number in its text. Today `MTGModeAdapter` has no `log_line`, so the base hook writes nothing (`src/server/modes/base.py:368-376`), the log reads "No events yet." (`mtg.play.md` break 16, lines 150-153), and the pipeline view fills with made-up events (`GameView.tsx:125-148`, `:599-606`, `:963-967`).
- **The header tells the truth after the game.** Magic's game-over panel sits inside the board (`GameBoard.tsx:554-567`), so after a game ends the header still asks "Leave the match?" (`GameViewLayout`'s `live` defaults to `Boolean(matchId)`, `brand/GameViewLayout.tsx:66`, `:81`). After: `GameView.tsx` passes `live={!gameState.is_game_over}`.
- **A warp cast can be chosen.** The engine offers a separate "Cast Nova Hellkite (warp {2}{R})" action (`priority.py:1302-1330`). This unit checks that a person can send it, with and without the normal cast also offered, and fixes the client if not (moved here from MTG-6b, which owns the engine half).
- **Less code.** `GameSession.ygo_ai_strategy` (`session.py:212`; no reader or writer, its comment false), the made-up pipeline events, and the board's `/action` combat request path are deleted.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §3.2 (rules 1-7; rule 7 is a log line), §3.3 (items 1-3: banner, log, refusals), §4.2 ("Machine": Vite's `cacheDir` and vitest's `--minWorkers`, "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files"), §4.3 (rows `session.py`, `models.py`/`game.ts`, `gameStore.ts`, `GameView.tsx`, `{ActionMenu,ChoiceModal}.tsx`, the kit, `src/server/modes/base.py`), §4.7 (rows MTG-5, MTG-17, MTG-6b, MTG-7, MTG-9, MTG-14), §4.9 item 122, §4.10 item 110.
- `docs/draft-door/games/mtg.md` §6 (lines 183-219) and §7 units 10, 12 and 13 (lines 234, 236, 237). `docs/draft-door/games/mtg.play.md` breaks 1, 4, 6, 7, 15, 16, 17 (lines 61-68, 81-93, 97-109, 143-156) and "What is not clear" (lines 163-203).
- Wave-3 reports: `wave-3/reports/MTG-5.md` ("The answer contract as built", "The combat requests as built", "The cost choices as built"), `MTG-17.md` ("Breaks for others": auto-pay with mana actions off the list), `INTEGRATION.md` ("MTG-7", "SRV-3 (wave 5) and the server files"). `wave-2/reports/SRV-2.md` ("The log") and `FE-1.md` (the kit, rule 7's "Bot drew 1 1").
- The code at `aeefe21f6`:
  - `src/server/session.py`: `ygo_ai_strategy` `:212`; the game log fields `:187-191`; `get_client_state`'s legal actions `:590-594` and pending choice `:614-672`; `_drain_event_log` `:717-726`; `_get_human_action` `:984` on (the choice wait); `handle_choice` `:1056-1090`; `_declare_attackers` `:1909-1959`, `_declare_blockers` `:1961-2000`, `_await_combat_choice` `:2023` on; `_serialize_legal_action` `:2383`.
  - `src/server/modes/mtg.py` whole (66 lines); `src/server/modes/base.py`: `log_entry` `:36-56`, `fits_log_line` `:63-65`, `pipeline_log_line` `:89-160` (its damage line puts the number in the text and in `amount`, which rule 7 forbids), `log_line` `:368-376`; `src/server/modes/hs.py:92-127` (a mode's `log_line`). Read `base.py` and `hs.py` only.
  - `src/server/routes/match.py:1256-1300` (`/choice` answers with the state right after `handle_choice`). Read only.
  - `frontend/src/pages/GameView.tsx` whole (978 lines): the card click `:248-294`, the overlay choice `:454-518`, `handleChoiceSubmit` `:520-542`, the pipeline events `:98-148`, `:593-606`, `:963-967`, `GameViewLayout` `:689-697`, `ChoiceModal` `:748-758`, `ActionMenu` `:796-810`, the error box `:839-843`.
  - `frontend/src/components/game/GameBoard.tsx`: props `:41-60`, `castableCards` `:112-125`, the attack cue `:135-167`, `HandView` `:540-550`, the game-over panel `:554-567`.
  - `frontend/src/components/game/HandView.tsx:187-245` (where "Not playable right now" comes from).
  - `frontend/src/components/actions/ActionMenu.tsx` whole (270 lines); `ChoiceModal.tsx` whole (924 lines; option labels `:60-85`, `:456`, `:590`, `:632`) and `ChoiceModal.test.tsx`.
  - `frontend/src/stores/gameStore.ts`: the combat selection `:29-30`, `:218-255`, `buildActionRequest` `:258-300`, `hasActionsOtherThanPass` `:343-347`, and `gameStore.test.ts`.
  - `frontend/src/hooks/useGame.ts`: `castSpell` `:168-184`, the auto-pass `:140-165`, `canDeclareAttackers`/`canDeclareBlockers` `:239-255`.
  - `frontend/src/components/brand/GameViewLayout.tsx:40-81` (the `live` prop) and `frontend/src/components/draft/{RefusalNote,ActionLog}.tsx` (the kit; read and use only).
  - `tests/server/snapshot_recorder.py:178-207` (how a session is built), `:257-267` (`_mtg_move`: the scripted human sends every offered action), `:443-452`, `:498-529` (how a choice is answered); `tests/test_mtg_seat_choices.py` (MTG-5's session tests: how to build a Magic session and answer a request). Read only.

## Files you own

- `src/server/session.py`
- `src/server/modes/mtg.py` (added by this brief: the log hook)
- `frontend/src/pages/GameView.tsx`
- `frontend/src/components/game/GameBoard.tsx` (and `GameBoard.overlay.test.tsx`)
- `frontend/src/components/game/HandView.tsx` (added: only if the warp offer needs it)
- `frontend/src/components/actions/ActionMenu.tsx`, `frontend/src/components/actions/ChoiceModal.tsx` (and `ChoiceModal.test.tsx`)
- `frontend/src/stores/gameStore.ts` (and `gameStore.test.ts`)
- `frontend/src/hooks/useGame.ts` (added)
- New: `frontend/src/pages/GameView.test.tsx`; `tests/test_mtg_session_w4.py` (the `test_mtg_*` name gives it the mtg marker).
- Your report: `docs/draft-door/wave-4/reports/MTG-7.md`.

## Scope against the plan's row

Each change was made by the writer of the four wave-4 Magic briefs, who checked the code for it. The coordinator is told in the return.

1. **`src/server/modes/mtg.py` is added.** The row names `session.py` for the log, but the session already drains every engine event through the mode's `log_line` (`session.py:717-726`); Magic writes nothing only because `MTGModeAdapter` has no `log_line`. The MTG track owns `modes/mtg.py` (PLAN §4.2), and no wave-4 unit touches it.
2. **`frontend/src/hooks/useGame.ts` and `frontend/src/components/game/HandView.tsx` are added.** The combat predicates and the hand's cast click live there. Only the Magic `GameView`/`GameBoard` use them (`HandView` is mounted by `GameBoard` alone), and no wave-4 unit touches them.
3. **Warp's client offer comes here from MTG-6b**, which owns the engine half.
4. **The mana actions leave the list on the server**, in the Magic client state's `legal_actions` (`session.py:590-594`), not by a client filter, so the "no actions" auto-pass, the action panel and the recorder all see one list.

## Do not touch

- `src/engine/**`: MTG-6b, MTG-18 and MTG-19 this wave (and HS-6 for `game.py`, `mode_adapter.py`). An engine change you need goes to your report.
- `src/server/models.py` and `frontend/src/types/game.ts`: no wave-4 owner, SRV-3 in W5. Add no field: everything this unit needs travels in fields the state already has (`legal_actions`, `pending_choice.options`, `game_log`).
- `src/server/modes/base.py` (SRV-3, W5) and every other mode file; `src/server/routes/**`.
- `frontend/src/components/game/GameLog.tsx` (Minecraft's board mounts it too), the kit `frontend/src/components/draft/*` (use it; a change you need goes to your report), `frontend/src/components/brand/*`, `frontend/src/draft/mtg.ts`.
- `ChoiceModal.tsx`'s props as the Minecraft, Yu-Gi-Oh!, Hearthstone, Finance and Depths boards pass them (`MCGameView.tsx`, `YGOGameView.tsx`, `HSGameView.tsx`, `FinanceGameView.tsx`, `games/depths.tsx`): keep every prop and its meaning; a new prop is optional with today's behaviour as its default.
- `tests/server/snapshot_recorder.py`, `tests/server/test_client_state_snapshots.py`, the fixtures: T4 this wave. Never commit a recording.
- Every other existing test file. A test your change flips is named in the report with its cause and the expectation it should now hold (PLAN §4.2).

## Change

Do the steps in this order. Commit each green step on its own. For the client, run vitest and the build the way PLAN §4.2 "Machine" says: `frontend/node_modules` linked to hd-bots' (not committed), a config in your scratch folder that imports the frontend's own and sets a scratch `cacheDir`, and `--minWorkers 1 --maxWorkers 2` (MTG-6's report, proof 8, shows the commands).

### Step 0. Record the base and reproduce

At your base, before any edit:

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_seat_choices.py tests/test_mtg_cost_choices.py tests/test_server_priority_window.py tests/test_server_pending_choice_flow.py tests/test_server_hearthstone_match_create.py tests/server tests/test_scp_server.py` and keep the output (the server neighbours). From `frontend/`, run `npx vitest run` (all of it: six boards mount `ChoiceModal`), `npx tsc --noEmit` and the build, and keep the outputs.
2. Record Magic: `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json`.
3. Reproduce each item, with a short probe or test of your own, and keep the output:
   - A person's `declare_attackers` request: what `get_client_state` sends (`pending_choice` with option dicts of `id`, `attacker_id`, `defender_id`, `label`) and what `ChoiceModal` renders for it (a vitest render with that state).
   - A Magic client state with an untapped Forest and Llanowar Elves: the `legal_actions` the person gets (expect `mana:` actions), and whether `hasActionsOtherThanPass()` is true with only those.
   - A choice with string-id options from a served card (find one: a scry or surveil of a served card, or MTG-6's choices; name it): what the modal shows for each option.
   - Two choices in a row for a person (a served card whose resolution asks one choice, then another; or Tersa's discard then a target): after the first is answered through `/choice` (`routes/match.py:1256-1300`), is the second in the answer's `new_state`, in the next pushed state (`on_state_change`), or only in a later `/state`? This is the play note's break 4 on wave-3 code; it may already be fixed. Say which.
   - A seeded session played to game over: the `game_log`'s lines (expect none from the engine).
   - Nova Hellkite in hand with three Mountains, and again with six: the legal actions sent, what a hand click selects (`useGame.castSpell`, `:168-184`, takes the first `CAST_SPELL` for the card), and whether the warp cast can be sent from the action panel.
   - `git grep -n "ygo_ai_strategy" HEAD -- .claude .codex scripts prompts src frontend/src tests` prints only `src/server/session.py:212` at `aeefe21f6`.

### Step 1. Dead code (no behaviour change)

1. Delete `GameSession.ygo_ai_strategy` (`session.py:211-212`) after the grep above.
2. Delete the made-up pipeline events: `SAMPLE_PIPELINE_EVENTS` (`GameView.tsx:125-148`) and its fallback (`:599-606`); with an empty log the pipeline view shows no events, and its footer (`:963-967`) drops "Demo events — match log is empty.". Grep `SAMPLE_PIPELINE_EVENTS` in `frontend/src` first; it is local to `GameView.tsx` at the base. The ⌥P pipeline view itself stays (`components/lab/PipelineView.tsx`, `hooks/useAltP.ts`; not yours).

Proof for this step: the server neighbours pass as at the base; the ten recordings pass; `npx tsc --noEmit` exits 0.

### Step 2. The header after the game ends

`GameView.tsx` passes `live={!gameState.is_game_over}` to `GameViewLayout` (`:689-697`). Regression test (`frontend/src/pages/GameView.test.tsx`), failing at the base: with a finished game, clicking the header's "← Lab" leaves without the "Leave the match?" question; with a live game it asks.

### Step 3. The Magic log

Add `MTGModeAdapter.log_line(session, event)` in `src/server/modes/mtg.py`, on the shape of `hs.py:92-127`. For a resolved event only (`event.status == EventStatus.RESOLVED`; a prevented event did not happen), write one line for:

| Event | Example line | Icon (the kit's keys, `ActionLog.tsx:49-62`) |
|---|---|---|
| `CAST` / `SPELL_CAST` | "Bot cast Shock." | `cast` |
| `ZONE_CHANGE` hand → battlefield of a land | "You played Mountain." | `play` |
| `ATTACK_DECLARED` | "Hired Claw attacked Bot." (or "attacked Ugin.") | `attack` |
| `BLOCK_DECLARED` | "Wall blocked Hired Claw." | `block` |
| `DAMAGE` with amount above 0 | "Bot took 2 damage." | `damage` |
| `OBJECT_DESTROYED`, or `ZONE_CHANGE` battlefield → graveyard, of a creature | "Hired Claw died." | `death` |
| `LIFE_CHANGE` above 0 / below 0 | "You gained 3 life." / "Bot lost 2 life." | `heal` / `damage` |

Rules: at most 8 words (`fits_log_line`); the number sits in the text and `amount` stays `None` (PLAN §3.2 rule 7; `pipeline_log_line`'s damage line sets both, so do not call it for damage); a card in a hidden zone is never named (a face-down permanent is "a face-down card"); `card_ids` name the cards a line is about. Seats are named as `session.player_names` holds them. Mana abilities, cost taps and triggers that only move counters write no line. Use `pipeline_log_line` where its line already follows these rules, and say which events do.

Regression tests (`tests/test_mtg_session_w4.py`), each failing at the base: in a Magic session built as `tests/test_mtg_seat_choices.py` builds one, a person casts Shock at the bot, and `get_client_state(person).game_log` holds the cast line and the damage line, in order, each with its number once; a combat with one attacker and one blocker writes the attack, block, damage and death lines; no line is over 8 words; a prevented damage event writes nothing.

### Step 4. Mana actions out of the client's list

In `get_client_state` (`session.py:590-594`), for a Magic game (`game_state.game_mode == "mtg"`), leave out of the person's `legal_actions` each mana ability action (`ability_id` starting `mana:`) whose source auto-pay can tap for a cost (`game.mana_system.taps_when_paying(obj)`, `mana.py:1228-1236`, read only). Keep a mana ability auto-pay never uses (one whose cost sacrifices or exiles its source, such as a Treasure's), so a person can still use it: list in the report each served card whose mana ability stays. The engine's list (`priority_system.get_legal_actions`) does not change; a `mana:` action sent to `/action` is still taken.

On the client, `hasActionsOtherThanPass` (`gameStore.ts:343-347`) then needs no change; check it, and check that the action panel shows no land button and the battlefield shows a land's tapped state only.

Regression tests, each failing at the base: the person's `legal_actions` with an untapped Mountain and Llanowar Elves hold no `mana:` action; a store with only `PASS` and auto-pay-tappable mana in the engine's list auto-passes in "no actions" mode (vitest, `gameStore.test.ts`); casting Shock with the Mountain untapped still works through auto-pay (a session test, a guard).

### Step 5. Every choice names its cards

1. **Server.** In `get_client_state`'s pending choice (`session.py:660-672`), for a Magic game, label each option that has no label: a string that is an object id becomes `{"id": <it>, "label": <its name>}` (the chooser may see the card: it is offered to them); a player id becomes the seat's name; a dict with `text` and no `label` gets `label` from `text` (Spree, until MTG-6b's labels land); a dict with neither gets the name of the object its `id` names. Change only the serialized copy, never the engine's `PendingChoice`: `/choice` still sends back the ids, and every handler reads the same ids as today.
2. **Client.** `ChoiceModal`'s label (`:60-85`) reads `label`, then `name`, then `text`, then the name of a card the board holds with that id (the `battlefield`, `hand` and `graveyard` props it already takes), then the id. Other boards' choices render as today (their tests pass unchanged).

Regression tests, each failing at the base: a Magic scry or surveil choice of a served card is sent with each option's card name, and the modal shows the names; a Spree choice whose options carry `text` and no `label` (their shape at the base, `spree.py:642-645`) is sent with labels; a vitest that `ChoiceModal` shows a dict option's `text` when it has no `label`. And a guard: a Hearthstone or Minecraft choice's serialized options are unchanged (its recording passes).

### Step 6. A choice that follows another is never lost

From step 0.3's reproduction: if a second choice for the person can be missing from both the `/choice` answer and the next pushed state, fix it where it fails. The likely place (a reading, not a run) is the session: after `handle_choice` resolves the person's answer, the priority loop goes on and may open the next choice later, after `/choice` has already answered. Push the state to the seat when a pending choice for a person opens (`_get_human_action`'s wait, `session.py:984` on, is where the session first sees it), or make the client fetch the state after a submit whose answer holds no choice for it while the game waits on it. Say which you chose and why. If step 0 shows the second choice always arrives, add the reproduction as a guard test and say so. Keep the fix to Magic games (added by the wave-4 checker): `_get_human_action` is Magic's alone (every other mode sets its own `human_action_handler`), but `handle_choice` (`session.py:1056`) carries every mode's choices, and PKM-4 opens chained Pokémon choices through it this wave (Ultra Ball's discard, then its search). A change there does nothing outside Magic; say so in the report, with the test that shows it.

Regression test (session, or a vitest with a mocked socket): after the first of two chained choices is answered, the second reaches the client without a `/state` call.

### Step 7. Combat on the board

1. **When.** The board is in attack mode while `gameState.pending_choice` is a `declare_attackers` choice for this person, and in block mode for a `declare_blockers` one (not by phase and step, `useGame.ts:239-255`). In those modes `GameView` does not open `ChoiceModal` for the choice.
2. **Attack.** A click on one of your creatures named in an option toggles it as an attacker aimed at the opponent player (the option whose `defender_id` is the opponent); a click on an opponent's planeswalker while an attacker is selected re-aims that attacker at it (that attacker's option with the planeswalker's `defender_id`). The board marks each attacker and its target. Confirm sends the chosen option ids through `/choice`; "No attack" sends none (`min_choices` is 0).
3. **Block.** A click on one of your untapped creatures selects it; a click on an attacker assigns it (the option `<blocker_id>><attacker_id>`); a second assignment of the same blocker replaces the first. Confirm sends the ids; "No blocks" sends none.
4. **Refused.** A refused `/choice` answer (`(False, reason)`, MTG-5's validators) shows its reason next to Confirm, for example with the kit's `RefusalNote` and `useRefusal` (`frontend/src/components/draft/RefusalNote.tsx`), and keeps the selection and the request open.
5. **The old path.** Delete the store's `/action` combat request (`gameStore.ts:281-297`) and repoint `selectedAttackers`, `selectedBlockers`, `toggleAttacker` and the blocker selection (`:29-30`, `:218-255`) to the choice; delete what nothing uses after (grep each name in `frontend/src`). `GameBoard`'s attack cue (`:135-167`) follows the new selection.

Regression tests (vitest, each failing at the base): with a `declare_attackers` choice of three attackers, clicking two and Confirm submits exactly their two option ids; clicking an opposing planeswalker after an attacker submits that attacker's planeswalker option; with a `declare_blockers` choice, blocker then attacker then Confirm submits `<blocker_id>><attacker_id>`; a refused submit shows its reason and keeps the choice; the modal is not open for these two choice types. And one session test (`tests/test_mtg_session_w4.py`) that sends the ids the board would send through `handle_choice`, and the two creatures attack.

### Step 8. A warp cast can be chosen

From step 0.3: when a hand card has more than one `CAST_SPELL` action (a normal cast and a warp cast), a person can send each: the action panel lists both by their descriptions, and a hand click on a card with several casts opens the choice of them instead of taking the first (`useGame.ts:168-184`, `HandView.tsx:187-245`). When only the warp cast is affordable, a click casts it, and the card is not marked "Not playable right now" (`HandView.tsx:235`). If step 0 shows all of this already works, add the vitest as a guard and say so.

Regression test (vitest): a hand Nova Hellkite with a normal and a warp `CAST_SPELL` action lets the person send the warp one (`ability_id: "hand:warp"`); with only the warp action, a click selects it.

## Open items the planner gave this unit

Reproduce each first (step 0), then fix it.

| # | Item | Step |
|---|---|---|
| §4.9 122 | Magic's header asks "Leave the match?" after the game ends | 2 |
| §4.10 110 | `GameSession.ygo_ai_strategy` is dead | 1 |
| §3.1 | A person cannot choose attacks or blocks (the client half; MTG-5 did the server) | 7 |
| §3.1 | Log always empty; "use /choice" shown to players (the words are MTG-5's, done) | 3 |
| §3.1 | Spree modes shown as blank rows (the client and session half; MTG-6b sends the labels) | 5 |
| §3.1, row restated | Warp not offered (the client half) | 8 |
| `mtg.md` §7.13 | Mana abilities leave the action list | 4 |
| `mtg.play.md` break 4 | A chained choice reached the screen only after a reload | 6 |

## Proofs

Run from your worktree root with `PYTHONPATH=.`, the client from `frontend/` as step 0 says. For each, give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** For each step, PLAN §4.2's form: `git diff <base>..HEAD -- <that step's source files> | git apply -R`, run its tests, then `git checkout -- <those files>`. Paste both runs, with the failing assertion of each base failure. A guard says so in its docstring.
2. **The client**: `npx tsc --noEmit` exits 0; `npx vitest run` passes every file (all six boards that mount `ChoiceModal` included); the build succeeds into a scratch `--outDir`; `hd-bots/frontend/node_modules/.vite` keeps its dates (`stat` before and after).
3. **The text rule**: every line the Magic log writes in a recorded game (step "Recordings") has at most 8 words and its number once (a script over the recording's `game_log`; paste its counts).
4. **A seeded game through the server.** One person-against-bot Magic match per served pairing of the recorder's kind (`tests/server/snapshot_recorder.py`'s session, two seeds): the person's requests are answered with the ids the board would send; each game ends; no refusal comes back for a request the client built. These are the only games you run.
5. **Nothing deleted has a caller**: `git grep -n "ygo_ai_strategy\|SAMPLE_PIPELINE_EVENTS" HEAD -- .claude .codex scripts prompts src frontend/src tests` prints nothing, and each store name step 7 deleted has no hit in `frontend/src`.
6. `python3 -c "import src.server.main"` exits 0.
7. `scripts/ci_quick.sh --base <wave base> mtg` (PLAN §4.2). `session.py` is shared, so it may escalate; show a full run green by suite_diff.
8. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>` with the base files the run's prompt names. Each difference is one of: your new ids, all passed; the `[mtg]` recording, changed on purpose; any other id, named with its cause and the expectation it should now hold. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- MTG-5's requests and answer contract: the choice types, option ids and validators; `_pending_choice_future`, `_pending_choice_player_id`, `_pending_choice_id` and `handle_choice` as other modes use them (FIN-4, DEP-5); `finish_match`'s release of every waiter; the 300 s wait.
- The engine's legal actions (only the Magic client's copy loses mana actions); a `mana:` action sent to `/action` is still taken.
- Every other mode's client state: the other nine recordings pass unchanged. Every Magic-only change checks the game mode.
- `ChoiceModal`'s behaviour on the other five boards.
- The text-budget and log rules of PLAN §3.2.

## Recordings

`tests/server/test_client_state_snapshots.py` compares each mode's client state, at every decision point of one seeded game, with `tests/fixtures/client_state/<mode>.json.gz`. This unit changes what Magic sends (the log, the client's legal actions, the option labels), so:

1. Record Magic after each step that can change it (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.<step>.json`) and compare it with step 0's, every snapshot and every path. Name each difference with its cause and its step. Expected, as a guess to check: step 3 adds `game_log` lines from the first cast; step 4 removes the `mana:` actions and, since the recorder's scripted human sends every offered action (`snapshot_recorder.py:257-267`), the human no longer taps lands by hand, so decision points move; step 5 adds labels to choice options.
2. Run all ten recording tests at your head: every mode but Magic passes.
3. Do not commit a recording. List `test_client_state_matches_recording[mtg]` as changed on purpose; the wave's integration re-records once on the merged head (PLAN §4.2). MTG-6b, MTG-18 and MTG-19 change it too.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names (`hd-bots` at `aeefe21f6` when this brief was written). Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite and the full vitest once, at the end. Start no dev server, no tournament, no ladder and no long-lived process; proof 4's games are the only games you run. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion unless this brief names it as allowed. Report it.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML, configs and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- The step-0.3 reproductions, base beside head.
- The log as built: each event, its template and an example line, and which use `pipeline_log_line`.
- The mana actions as built: the rule that hides one, and each served card whose mana ability stays in the list.
- The labels as built: each option shape met and its label.
- The chained-choice finding and its fix (or that it was already fixed).
- The combat interaction as built: clicks, marks, the controls, and how a refusal shows; for MTG-14, what the board draws and where.
- Every test id added, deleted or changed in outcome, with the reason and the expectation it should now hold.
- Each difference in the Magic recording, with its cause and its step; the other nine recordings' result.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include any `ChoiceModal` need another board has, and, for the wave's integration, the Spree labels end to end with MTG-6b's `label`.
