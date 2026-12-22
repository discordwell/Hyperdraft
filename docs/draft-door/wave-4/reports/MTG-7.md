# MTG-7 report: the Magic client carries out what the server offers

Branch `hd-w4/MTG-7`, base `360f486bf` (wave 4). `<scratch>` below is `scratchpad/hd/w4/MTG-7` in the run's scratch folder. Python ran from the worktree root with `PYTHONPATH=.`; the client from `frontend/` with `node_modules` linked to hd-bots' (not committed) and the scratch configs `<scratch>/vite/{vitest,vite}.config.mts`, which import the frontend's own and set `cacheDir` to `<scratch>/vite/cache`; vitest with `--minWorkers 1 --maxWorkers 2`.

## What a player or a caller sees now

- **Attack and block on the board.** While the person's `declare_attackers` (`declare_blockers`) choice is open, the board is in attack (block) mode and no modal opens. A click on a creature an option names toggles it as an attacker at the opposing player; a click on an opposing planeswalker (or the opponent's portrait) aims the attacker picked last. In block mode a click picks a blocker and a click on an attacker assigns it. A combat bar lists each pair in the option's words ("Hired Claw → Bot") with **Confirm** and **No attack** / **No blocks**. A refused declaration shows its reason next to Confirm, and the choice and the picks stay.
- **No mana buttons.** A Magic seat's `legal_actions` hold no `mana:` action whose source auto-pay taps. The panel shows no "Activate Mountain", and "pass when I have no actions" fires with lands untapped. The engine's list is unchanged, and `/action` still takes a `mana:` action.
- **Every choice names its options.** A scry or surveil card id is sent as `{"id", "label": <name>}`, a player id with the seat's name, a `{text}` option with its text, Multiversal Passage's True/False as Yes/No, and an `{index}` option with the index as its `id`. ChoiceModal prints `label`, then `name`, then `text`, then the name of a card the board holds, then the id.
- **A /choice answer is never older than the next ask.** In a Magic game, `handle_choice` waits (5 s at most) until the loop asks a seat again or ends, so the route's `new_state` matches the push.
- **The log.** One line for each cast, land played, attack, block, damage, death, and life gained or lost, for both seats. Each line has at most 8 words and its number in the text, with `amount` None.
- **The header after the game.** "← Lab" leaves a finished game without "Leave the match?".
- **Warp.** A hand card with a normal cast and a warp cast offers both in its inspector, each named by the engine's description. The one picked is sent.
- **"No actions" auto-pass waits while the person's own choice is open.** The server refuses a pass then ("Choose first: …"). With the land buttons gone, a choice with only Pass beside it would otherwise auto-pass into that refusal.
- **Deleted:** `GameSession.ygo_ai_strategy`, `SAMPLE_PIPELINE_EVENTS` and the "Demo events — match log is empty." footer, the store's `/action` combat request, `setBlocker`, `clearCombatSelections`, `getOpponentId`, and useGame's `isInCombat`, `canDeclareAttackers` and `canDeclareBlockers`.

## Commits (in order)

| Commit | Step |
|---|---|
| `ebbc8d9bffd19544c85718962853797ffcd73641` refactor(mtg-client): delete GameSession.ygo_ai_strategy and the made-up pipeline events | 1 |
| `9b8d8c247460858c67e653735b4fb7c773caa47b` fix(mtg-client): the header leaves a finished Magic game without asking | 2 |
| `7b6bc0af1b9cb3b1d2fba20e41f35e4d466c23d4` feat(mtg-server): the Magic game log | 3 |
| `1dbcba88be5454855b61da4d0d85ec78da52adf5` feat(mtg-server): auto-paid mana actions leave the Magic client's list | 4 |
| `96d3369554ed738d1956093fe4c1c75f5e1e3873` feat(mtg-client): every Magic choice names its options | 5 |
| `728476e168dfda8e724fed79f832daff003b3c59` fix(mtg-server): a /choice answer is never older than the next ask | 6 |
| `f20940f054906eacbab3a5e79bb452096160af4f` test(mtg-server): the other-game /choice test is a guard on behaviour only | 6 |
| `3f93828e96d52cc6a288e43df0a8b773fe1085a7` feat(mtg-client): attack and block on the board | 7 |
| `8f7d5d34765b7f11792d49e31d11f6b6238687d7` feat(mtg-client): a hand card with a normal and a warp cast offers both | 8 |
| (this report) docs(draft-door): MTG-7 report | — |

## Files changed (base to `8f7d5d347`, added / removed)

| File | + | − |
|---|---|---|
| `src/server/session.py` | 108 | 4 |
| `src/server/modes/mtg.py` | 123 | 3 |
| `tests/test_mtg_session_w4.py` (new) | 554 | 0 |
| `frontend/src/pages/GameView.tsx` | 50 | 56 |
| `frontend/src/pages/GameView.test.tsx` (new) | 325 | 0 |
| `frontend/src/components/game/GameBoard.tsx` | 165 | 25 |
| `frontend/src/components/game/HandView.tsx` | 19 | 1 |
| `frontend/src/components/actions/ChoiceModal.tsx` | 35 | 29 |
| `frontend/src/components/actions/ChoiceModal.test.tsx` | 42 | 1 |
| `frontend/src/stores/gameStore.ts` | 131 | 66 |
| `frontend/src/stores/gameStore.test.ts` | 51 | 0 |
| `frontend/src/hooks/useGame.ts` | 12 | 34 |
| `docs/draft-door/wave-4/reports/MTG-7.md` (this report) | new | |

`ActionMenu.tsx` and `GameBoard.overlay.test.tsx` needed no change. The panel already lists every non-Pass action by its description, and the overlay tests pass unchanged.

## The step-0 reproductions, base beside head

The probes are `<scratch>/probe0.py`, `probe_warp6.py`, `probe_chain3.py` and `probe_events.py`. Outputs are in `<scratch>/probe_base/` and `<scratch>/probe_head/`.

| Case | Base (`360f486bf`) | Head |
|---|---|---|
| A person's `declare_attackers` request | `pending_choice` options `{"id","attacker_id","defender_id","label": "Hired Claw → Bot"}`, min 0 / max 2. Priority is not the person's and `legal_actions` is `[]`. ChoiceModal (a vitest render of that state) shows "Make a Choice" and the buttons `["1Hired Claw → Bot","2Watcher → Bot","Confirm"]` | Same request. The board's combat bar answers it, and no modal opens (GameView.test.tsx) |
| An untapped Forest and Llanowar Elves | `PASS`, `ACTIVATE_ABILITY Forest mana:4`, `ACTIVATE_ABILITY Llanowar Elves mana:0`; `hasActionsOtherThanPass`: True | `PASS` only; False |
| A served card's string-id choice: Meticulous Archive's surveil 1 (Azorius) | Option sent `'7a318758'` (a library card the client does not hold). The modal printed `17a318758` | Option sent `{'id': …, 'label': 'Shock'}` |
| Two choices in a row: an ability that costs "Sacrifice another creature, Tap another untapped creature you control" | The sacrifice choice is answered. The `/choice` answer already holds the tap choice, and the push says `['tap']` | Same (a guard) |
| The `/choice` answer after the person declares Hired Claw | `{'pending_choice': None, 'priority_is_person': False, 'legal_actions': 0, 'tapped': []}`. The push that follows says `priority_is_person: True, legal_actions: 1, tapped: ['Hired Claw']` | Answer and push are equal: `priority_is_person: True, legal_actions: 1, tapped: ['Hired Claw']` |
| A seeded session played to the end (seed 7, the person passes) | Game over, 289 engine events, **0** `game_log` lines | Game over, **30** lines |
| Nova Hellkite with 3 Mountains | Only `CAST_SPELL hand:warp` is offered. A hand click takes it, and `/action` casts it (Hellkite on the stack) | Same (a guard) |
| Nova Hellkite with 6 Mountains (a fresh process) | `CAST_SPELL` (normal) and `hand:warp`. The panel lists both, and the hand click takes the first (normal) | The inspector offers both, and the one picked is sent (GameView.test.tsx) |
| `git grep -n "ygo_ai_strategy" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md` | `src/server/session.py:212` only | nothing |

**Break 4 (a chained choice lost).** On wave-3 code every person wait pushes the state when it opens (`_get_human_action` for an action or a choice, `_await_combat_choice`). A choice that opens inside the answer itself is in the `/choice` answer too. What still failed is the order of the two answers. The route computes `new_state` before the released loop runs, so the REST answer is older than the push that follows. The client applies whichever arrives last (`handleChoiceSubmit` → `setGameState`). After an attack choice, a stale answer that lands last shows "Waiting for opponent…" and no actions while the server waits on the person. That is the play note's "nothing to click" until a reload. **The fix chosen** is the server one: a Magic `handle_choice` waits until the loop asks a seat again (an action, a choice or a combat choice, after its push) or ends. Then answer and push agree, and a client without the socket still gets the next ask. A client-side refetch was not chosen: the answer carries no sequence number to tell old from new, and the brief adds no field. **Outside Magic** nothing changes: `_expect_seat_asked` returns None unless `game_mode == "mtg"`. `test_a_choice_in_another_game_is_answered_at_once` shows a Pokémon session's choice answered at once with no loop running.

## The log as built (`MTGModeAdapter.log_line`, `src/server/modes/mtg.py`)

Only a `RESOLVED` event writes a line. Seats are `session.player_names`. A face-down permanent is "a face-down card". `amount` is always None.

| Event | Template | Example (recordings and tests) | Icon | `card_ids` | Uses `pipeline_log_line` |
|---|---|---|---|---|---|
| `CAST` / `SPELL_CAST` | `{seat} cast {card}.` (past 8 words: `{Card} was cast.`) | "AI Opponent cast Winternight Stories." | `cast` | spell | yes, for a face-up spell (its line follows the rules); a face-down spell: "{seat} cast a face-down card." |
| `ZONE_CHANGE` hand → battlefield of a **land** | `{seat} played {land}.` | "Human played Gloomlake Verge." | `play` | land | no (pipeline's "played" covers every card) |
| `ATTACK_DECLARED` | `{Attacker} attacked {seat or planeswalker}.` (past 8: `{Attacker} attacked.`) | "Brute attacked Human." | `attack` | attacker, planeswalker | no (pipeline reads `target_id`; Magic's payload has `defending_player`) |
| `BLOCK_DECLARED` | `{Blocker} blocked {attacker}.` | "Guard blocked Brute." | `block` | blocker, attacker | no (pipeline has none) |
| `DAMAGE`, amount > 0 | `{Target} took {n} damage.` (past 8: `Damage dealt: {n}.`) | "Bot took 2 damage." | `damage` | source, target card | no (pipeline sets `amount` too: "2 damage 2") |
| `OBJECT_DESTROYED`, or `ZONE_CHANGE` battlefield → graveyard, of a creature | `{Card} died.` | "Guard died.", "Quantum Riddler died." | `death` | card | yes, for a face-up card; face down: "A face-down card died." |
| `LIFE_CHANGE` > 0 / < 0 | `{seat} gained {n} life.` / `{seat} lost {n} life.` | "Human gained 3 life.", "Human lost 2 life." (Multiversal Passage) | `heal` / `damage` | source | no (pipeline writes gains only, with `amount` set) |

Damage to a player comes as `DAMAGE` with no `LIFE_CHANGE`, so a hit is one line. Mana (`ACTIVATE mana:`, `TAP`, `MANA_PRODUCED`), triggers, counters, draws and searches write none. Events seen in the recorded game: `PHASE_START 81, UNTAP 22, ZONE_CHANGE 19, DRAW 14, TAP 14, DAMAGE 14, …` (`<scratch>/probe_base/events.txt`).

## The mana actions as built

Rule (`GameSession._auto_paid_mana_action`): in a Magic game, an action whose `ability_id` starts with `mana:` is left out of the seat's `legal_actions` when its source exists and `ManaSystem.taps_when_paying(source)` is true: untapped, not summoning-sick, and holding a mana ability auto-pay reads. `<scratch>/mana_census.py` put each of the 34 served cards with an engine mana action on the person's battlefield. All 34 left the client's list, among them Llanowar Elves, Spider Manifestation, every basic and dual land, the Verges and the Restless lands (`<scratch>/mana_census.head.txt`). Gene Pollinator beside a Plains also left it. **No served card's mana ability stays on the list.** A Treasure token, which Monument to Endurance (Izzet) makes, would stay by the rule, but the engine offers it no action at all (see Breaks).

## The labels as built

Option shapes met in the recording and the proof-4 games (`<scratch>/proof4/*.json`, "shapes"):

| Choice / shape (engine) | Sent as | Label |
|---|---|---|
| `surveil`, `scry`, `discard`, `library_search`, `target_with_callback`: a bare card id | `{"id", "label"}` | the card's name ("Shock", "Requiting Hex", "Swamp", "Harvester of Misery"); a face-down card of another seat: "a face-down card" |
| a bare player id | `{"id", "label"}` | the seat's name |
| `modal` (Multiversal Passage) `{index, text}` | `+ "id": index, "label": text` | "Plains" … "Forest" |
| `spree` `{index, text, mode_cost}` | `+ "id": index, "label": text` | "+ {2} - Search your library for a card, shuffle, then put that card on top." |
| `shockland` `True` / `False` | `{"id": true, "label": "Yes"}`, `{"id": false, "label": "No"}` | Yes / No |
| `target` `{id, name, …}`; `discard` `{id, name}` | `+ "label": name` | the name |
| `declare_attackers`, `declare_blockers`, `additional_cost_or`, cost choices `{id, label, …}` | unchanged | their own |

Only the serialized copy changes, and only for the chooser in a Magic game. `/choice` sends back the same ids: `test_multiversal_passage_…` answers with the ids it was sent (an int and a bool), and the land becomes an Island untapped at 18 life. Two rules beyond the brief's four were needed by shapes it did not name. An `{index}` dict with no `id` gets its index as `id`; ChoiceModal keys and selects by `id`, so at the base every row of such a choice was selected together and the answer was `null`. True/False gets Yes/No; at the base a boolean option was a blank row.

## The combat interaction as built (for MTG-14)

- **When:** the person's pending choice of type `declare_attackers` / `declare_blockers` (`combatChoiceOf` in `gameStore.ts`, and `useGame().combatChoice`), whatever the phase and step.
- **Clicks** (`gameStore.combatClick`): in attack mode, own creature → `toggleAttacker` (on at the opponent player, or off); opposing planeswalker or the opponent's portrait → `aimAttacker`, which aims the attacker picked last. In block mode, own creature → `selectBlocker` (a second click unpicks and unassigns); attacker → `assignBlock`. A second assignment of the same blocker replaces the first. The store keeps `selectedAttackers: Map<attacker, defender>`, `selectedBlockers: Map<blocker, attacker>` and `pendingBlocker`, cleared when the pending choice id changes.
- **What the board draws, and where** (`GameBoard.tsx`): pickable creatures and the possible aims glow through `validTargets` (the existing targetable ring). Attackers carry the `ATK` badge and assigned blockers `BLK` (Battlefield's existing props). The picked blocker shows as selected. A planeswalker an attacker is aimed at gets the highlight ring on the opponent's side. While attackers are picked, the opponent portrait glows through the existing `cardZoneStore` attack cue and takes clicks. The **combat bar** sits in the centre column under the stack and the trigger queue: the prompt, a chip per pair (the option's label), Confirm (disabled with nothing picked) and No attack / No blocks, and the kit's `RefusalNote` under them.
- **Refusal:** Confirm goes through the kit's `useRefusal().submit`. A `(False, reason)` answer shows the reason in the bar (`role="alert"`). The pending choice and the picks stay.

## Proofs

1. **Each regression test fails at the base and passes at the head.** The form: with everything committed, `git diff 360f486bf..HEAD -- <source files> | git apply -R`, run, `git checkout -- <those files>`, `git status --short` empty.
   - Python, all server source reversed (`src/server/session.py src/server/modes/mtg.py`), `python3 -m pytest -q -p no:cacheprovider --tb=line -rfp tests/test_mtg_session_w4.py`:
     - base: `11 failed, 7 passed`. Each step's failing assertion:
       - step 3: `assert [] == ['Human cast ...ok 2 damage.']`, and the same for the block, life, land and face-down tests;
       - step 4: `assert ['mana:0', 'mana:0'] == []`;
       - step 5: `assert ['2ca948db'] == [{'id': '2ca9...el': 'Shock'}]`, `KeyError: 'id'` (Passage, Spree) and `assert ['7acabca3', ...] == [{'id': ..., 'label': 'Grizzly Bears'}]`;
       - step 6: `assert None == '850000a9'` (the answer's `priority_player`).
     - The 7 that pass at the base are guards, each saying so in its docstring: prevented damage writes nothing, a `mana:` action sent to `/action` is taken, Shock is cast by auto-pay, a labelled option is sent as it is, two cost choices in a row, another game's `/choice` at once, and the board's attack ids.
     - head: `18 passed in 1.85s`.
   - Client, all client source reversed (`GameBoard.tsx HandView.tsx useGame.ts GameView.tsx gameStore.ts ChoiceModal.tsx`), `npx vitest run src/pages/GameView.test.tsx src/stores/gameStore.test.ts src/components/actions/ChoiceModal.test.tsx --reporter=verbose`:
     - base: `Tests 13 failed | 11 passed (24)`. Failing assertions:
       - labels: `expected [ '1', '2' ] to deeply equal [ …(2) ]` (Spree rows blank), `expected [ '1card-9' ] to deeply equal [ '1Grizzly Bears' ]`, `expected [ '1Label', '2' ] to deeply equal [ '1Label', '2Name' ]`;
       - header: `expect(element).not.toBeInTheDocument()` ("Leave the match?");
       - the seven combat tests: `Unable to find an element by: [data-testid="combat-bar"]` and `… name "No attack"`;
       - warp: `Unable to find … role "button" and name "Cast Nova Hellkite"`;
       - auto-pass with a choice open: `expected true to be false`.
     - The new ones that pass at the base are guards: the live header asks; a lone warp cast is cast by a click; the two auto-pass-with-lands store tests (the server filter is what changed, and its regression is the Python test above).
     - head: `Tests 24 passed (24)`.
   - Per step, each just after its commit: `<scratch>/regress/step{3,4,5,6}.base.txt` and `step{5,7,8}.base.vitest.txt`. Whole files: `all.base.txt`, `all.base.vitest.txt`, `head.py.txt`, `head.vitest.txt`.
2. **The client.**
   - `npx tsc --noEmit` exits 0.
   - `npx vitest run --config <scratch>/vite/vitest.config.mts --minWorkers 1 --maxWorkers 2` → `Test Files 66 passed (66)`, `Tests 582 passed (582)` (base: 65 files, 565 tests). The six boards that mount ChoiceModal pass: GameView, MCGameView, HSGameView, HSGameBoard, `games/depths.test.tsx`, MCGameBoard. YGO and Finance have no view test.
   - `npx vite build --config <scratch>/vite/vite.config.mts --outDir <scratch>/head/dist --emptyOutDir` → `✓ built in 1.60s`, exit 0.
   - `stat` of `hd-bots/frontend/node_modules/.vite{,/deps,/vitest}` before and after: no difference.
   - **Passed.**
3. **The text rule.** `python3 <scratch>/textrule.py <scratch>/mtg.head.json` (the Magic recording at the head) → `distinct log lines: 13 | max words: 6 | over 8 words: 0 | amount set or number twice: 0`, by icon `{'play': 7, 'cast': 3, 'damage': 2, 'death': 1}`. Over the proof-4 games: 59, 70 and 57 lines, 0 over 8 words, 0 with `amount` set or a number twice. **Passed.**
4. **Seeded games through the server.** `PYTHONPATH=. python3 <scratch>/proof4.py <seed> <out>` builds the recorder's session (`create_match`, human_vs_bot, medium, served decks drawn from the seed). The person answers from what `get_client_state` sends, with the ids the board sends:
   - attacks: every creature at the player, as `toggleAttacker` sends it, when the bot has no untapped creature; a planeswalker aim when one is offered;
   - blocks: blocker → first blockable attacker, skipping fliers and menace;
   - other choices: the serialized ids, as ChoiceModal sends them;
   - actions: each offered non-Pass action once per step.

   Results:
   - seed 20261212: game over at turn 22, 229 decision points, bot wins (Human −2), **0 refusals**, 1 attack id sent.
   - seed 20261214: game over at turn 18, 200 points, bot wins (Human −3), **0 refusals**, 3 attack ids.
   - seed 20261213: **did not end**. At turn 20 the engine raised `AttributeError: 'TriggeredStackItem' object has no attribute 'card_id'` in `game.py:764` (`_counter_spell_handler`), which killed the game loop. The bot's It'll Quench Ya! emitted `COUNTER` while a triggered ability was on the stack (`PROOF4_TRACE=1`). `<scratch>/counter_repro.py` reproduces it with one triggered item and one `COUNTER_SPELL` event. `game.py` is unchanged by this unit (see Breaks). Its 3 refusals were `Insatiable Avarice: nothing happened` for a cast the engine offered (MTG-6b; MTG-5 reported it), not for a request the client built.
   - No game reached a person's `declare_blockers` or an opposing planeswalker. Those paths are proved by the session tests and the vitests.
   - **Two of three seeded games passed; the third stopped on an engine bug outside this unit's files.**
5. **Nothing deleted has a caller.** `git grep -n "ygo_ai_strategy\|SAMPLE_PIPELINE_EVENTS" HEAD -- .claude .codex scripts prompts src frontend/src tests` exits 1 with no output. So do `git grep -n` in `frontend/src` for `setBlocker`, `canDeclareAttackers`, `canDeclareBlockers`, `isInCombat`, `getOpponentId`, `clearCombatSelections`, `request.attackers` and `request.blockers` (`<scratch>/head/greps.txt`). **Passed.**
6. `python3 -c "import src.server.main"` → exit 0. **Passed.**
7. `scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 --plan mtg` → `Shared code changed since 360f486bf… (src/server/session.py) — escalating from 'mtg' to 'full'.`, `pytest: -q`, `frontend: vitest and build`. The full run is proof 8, on the suite box; the frontend step is proof 2.
8. **suite_diff.** `SUITE_TOOLS=<run-scratch>/hd/base4 <run-scratch>/hd/remote_suite.sh <worktree> <scratch> after` at `8f7d5d34765b7f11792d49e31d11f6b6238687d7` (the suite box, Linux). pytest's last line: `254 failed, 15629 passed, 216 skipped, 162 xfailed` (the base: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Then `python3 <run-scratch>/hd/base4/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt` → `16243 base ids, 16261 after, 19 differences`, no direct-run file different:
   - `NEW` × 18, all `passed`: every test of `tests/test_mtg_session_w4.py`.
   - `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[mtg]: passed -> failure`: the Magic recording, changed on purpose (steps 3 to 5; see "The Magic recording").
   - Reruns on this Mac, twice each: at the base checkout (`hd-bots`, `360f486bf`), `…[mtg]` → `1 passed` both times; at the head, `…[mtg]` with the 18 new tests → `1 failed, 18 passed` both times. None is flaky.
   - **Passed** by the rule of PLAN §2.1: every difference is a new passing id or the recording changed on purpose.

Recordings, here on this Mac: `python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py` (in the neighbour run). At the base all 10 pass, in `108 passed` with the server neighbours. At the head 9 pass and `[mtg]` fails on purpose: `snapshot 3 … differs at .state.legal_actions: length 2 != 1`, in `1 failed, 125 passed` with the neighbours and this unit's 18. `tests/test_build_yard.py` reads none of this unit's files and was not run.

## Tests added, deleted, or changed in outcome

- **Added** in `tests/test_mtg_session_w4.py`: 18. Eleven are regressions; the guards are named in proof 1. In the client: 9 in `frontend/src/pages/GameView.test.tsx`, 3 in `ChoiceModal.test.tsx` and 3 in `gameStore.test.ts`.
- **Deleted:** none.
- **Outcome changed, on purpose:** `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]` passes at the base and fails at the head. Its expectation is the head recording, which the wave's integration re-records with `--write`.
- **Slower, same outcome:** `tests/test_server_pending_choice_flow.py::test_session_human_pending_choice_unblocks_human_action_handler` takes 5.0 s (was well under 1 s). It calls `_get_human_action` directly, with no loop to ask again, so the Magic `handle_choice` waits its full 5 s. It still passes.

## The Magic recording, base to head (`<scratch>/mtg.{base,step3,step4,step5,step6,head}.json`, `<scratch>/recdiff.py`)

- **Step 3:** only `game_log` differs, in 154 of 160 snapshots. The base log was empty everywhere; every other key is equal (checked by script). The lines run from "Human played Gloomlake Verge." to "AI Opponent cast Stock Up.".
- **Step 4:** the human's list no longer holds `mana:` actions; at the step-3 recording 14 human snapshots offered one, now 0. The recorder's human sends every offered action, so it no longer taps lands by hand, and the decision points move. Every key differs from snapshot 6 or 8 on (`battlefield` 148, `players` 116, `game_log` 104, `step` 102, …), and the 80 points now end at turn 7 instead of 9. On the new path the game reaches Winternight Stories' "discard two cards, or one creature card" (min 1, max 2). The recorder answers it with one noncreature card, and the validator refuses it 18 times (`[recorder] refused`; see Breaks, T4).
- **Step 5:** only `pending_choice` differs, in 4 snapshots: Multiversal Passage's `modal` options gain `id` and `label`, and its `shockland` `[True, False]` becomes Yes/No dicts.
- **Steps 6 to 8:** no difference. The head recording equals step 5's.
- **The other nine recordings pass** unchanged at the head on this Mac.

## Not done

- **Proof 4's third seed did not end** on the engine bug named above, in `game.py`, which this unit may not touch. Two other seeded games ended with no refusal.
- **The play-note Iceberg chain itself** (scry, then the enters target) was not replayed. Aang's Iceberg no longer scries as it resolves (MTG-6), and its target is asked when the trigger resolves. Step 0 found no served chain whose second choice opens inside the loop with no ask between. The class that still failed (a stale `/choice` answer) is fixed and tested on the attack choice.
- **The kit's `ActionLog`** is not mounted. The Magic sidebar still shows `GameLog`, which now has lines. The brief names no change there; MTG-14 owns the layout.

## Breaks for others

- **MTG-6b (`src/engine/warp.py`):** `mark_warp_used` sets its flag on the shared `CardDefinition`, so after one warp cast of Nova Hellkite in a server process, no later game (either seat) is offered its warp cast. `probe_warp6.py` runs two fresh sessions in one process; the second offers only the normal cast. "Each card may be warp-cast at most once" is not a rule of warp either.
- **HS-6 (owner of `src/engine/game.py` this wave), and MTG-18 for the counter glue:** `_counter_spell_handler` (`game.py:764`) reads `stack_item.card_id`, which a `TriggeredStackItem` lacks. Any `COUNTER` / `COUNTER_SPELL` event while a triggered ability is on the stack raises `AttributeError`, ends the Magic game loop, and the match hangs. It'll Quench Ya! (Izzet) did it in proof-4 seed 20261213; `<scratch>/counter_repro.py` reproduces it.
- **MTG-6b:** Insatiable Avarice is still offered and refused "nothing happened" (3 times in seed 20261213).
- **T4 (the recorder):** the recorder answers a choice with its first `min_choices` options. Winternight Stories' "discard two cards, or one creature card" (min 1, max 2) is refused when the first option is not a creature: 18 refusals in the Magic recording at this head.
- **No unit named (engine, served cards), by reading:** Nova Hellkite's enters trigger (`edge_of_eternities.py:596-600`, Mono-Red) and Mightform Harmonizer's landfall (`:3143-3145`, Mono-Green) return `[]`, and `tests/test_mtg_deck_census.py` lists neither in `KNOWN_GAPS`. A Treasure token as Monument to Endurance makes it (Izzet) is offered no action, so its mana cannot be used (`<scratch>/head/treasure_probe.txt`: engine `[]`).
- **SRV-3 (W5, `frontend/src/types/game.ts`, `src/server/models.py`):** no client path sends `PlayerActionRequest.attackers` / `.blockers` or the `DECLARE_ATTACKERS` / `DECLARE_BLOCKERS` action types now; they can go.
- **SRV-3 / MTG-9 (`session.py`):** while a person's own choice is open, `get_client_state` still sends that person the priority list (Pass and casts). The server refuses each ("Choose first: …"), so the panel shows actions that cannot be taken. This unit only stopped the auto-pass from sending them.
- **The integration, Spree end to end with MTG-6b's labels:** MTG-6b's Spree options carry `id` (the index as a string) and `label`. This unit's rules fill only a missing `id` or `label`, so those pass unchanged, and ChoiceModal prints the label. The integration should check one Spree cast through the modal on the merged head.
- **ChoiceModal needs of the other boards:** none met. The label order applies to every board; their tests pass unchanged.
- **Coordinator, scope:** as the brief says, `src/server/modes/mtg.py`, `useGame.ts` and `HandView.tsx` were added. Beyond the brief's label rules, an `{index}` option gets its index as `id`, and True/False get Yes/No (both met in the Magic recording on Multiversal Passage, a served land; Monument to Endurance's modal, also served, has the same `{index, text}` shape by reading). "No actions" auto-pass now waits while the person's own choice is open.
