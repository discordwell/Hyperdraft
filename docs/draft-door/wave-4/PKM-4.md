# PKM-4: The person makes every Pokémon choice, the bot answers the same choices, Tools play, and Rare Candy reads the evolution line

Wave 4. Needs PKM-3 (merged in wave 3: `apply_pokemon_action`, `refusal_reason`, `rare_candy_pairs`, one bot per seat). No other wave-4 unit's work is needed, and no other wave-4 unit edits a file this one owns. Later units that build on it: PKM-5 (W5, evolution stacks and the SV pool; the puzzle loader's `_deal_seat` and its answer to a Trainer's choice), PKM-6 (W5, the log from engine events, which may add a line per choice), PKM-7 (W6, the board from legal actions), PKM-8 (W6, the port: its `choice` decisions are the choices this unit opens), PKM-9 (W7, deletes the legacy bot and the `make_choice` routing this unit adds). Plan: `docs/draft-door/PLAN.md` §4.7, Pokémon table, row PKM-4 (`PLAN.md:623`); §4.10 items 24 and 27. Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed and for "normal mechanics": you make your own search, discard and promotion choices, as in the card game. Today the engine and the cards choose for the person: the opening Active, the Pokémon promoted after a knockout, which two cards Ultra Ball discards and which Pokémon it finds, the Basic Nest Ball benches, the Rare Candy pair, the three Super Rod cards and the Tool's holder. A Tool cannot be played at all. The cards reach into the bot for its picks (`_choose_ai_*`). This unit makes each of those a choice put to the seat that owns it, answered by a person through the choice modal and by the bot through the same choice, and deletes the cards' reach into the bot.

What a player or a caller sees when it is done (measured at `aeefe21f6` unless marked):

| Who | Today | After PKM-4 |
|---|---|---|
| A person starts a match | The first Basic in hand order is the Active and every other Basic goes to the Bench (`pokemon_turn.py:814-842`; seed 5, Fire: Growlithe Active, no other Basic in hand) | The person picks the Active from their Basics, then which Basics go to the Bench (none to five). One Basic is placed without asking |
| A person's Active is knocked out | The engine promotes the Benched Pokémon with the most Energy and HP (`pokemon_combat.py:420-432`; probe: Lapras over Pidgey, no choice) | The person picks the new Active, also when the bot's attack or the checkup knocked it out. One Benched Pokémon is promoted without asking |
| Nest Ball | The card benches the highest-HP Basic (probe: Lapras out of Pidgey, Squirtle and Lapras) | The person picks one Basic from the deck, listed once per name, or none |
| Ultra Ball | The card discards and searches by its own scores (probe: Potion and Switch discarded, Blastoise ex found) | The person picks the two discards from their hand, then one Pokémon from the deck, listed once per name, or none |
| Rare Candy | The card evolves the pair it scores best | The person picks the pair ("Squirtle → Blastoise ex"). One pair evolves without asking |
| Rare Candy with no Wartortle left anywhere | Refused: "Rare Candy needs a Basic Pokémon that has been in play a turn and its Stage 2 in your hand." The pair rule looks for a Stage 1 object in the game, and evolving deletes the card it evolves with (`sv_starter.py:357-370`, `pokemon_turn.py:367-369`) | Offered and played: the line comes from the card definitions |
| Super Rod | The card takes the first three Pokémon or Energy in discard order (probe: Water, Water, Squirtle; Blastoise ex left behind) | The person picks up to three |
| A Tool | The server answers "Unknown card type for PKM_PLAY_CARD" (`pkm.py:165-166`; Choice Belt's types are `TRAINER` and `POKEMON_TOOL`, not `ITEM`), and the client never offers it (`usePokemonGame.ts:194-224`) | Played from the hand; the person picks the holder among their Pokémon without a Tool |
| Switch, Boss's Orders, Potion | Already asked of the person, with options described as "HP 60/70 · 1 Energy · Type W" (the play note's "Type W" jargon) | Asked the same way, through the same helper as every other choice; a choice with one possible answer is not asked |
| The bot | The cards and the engine call `choose_promote`, `choose_boss_target`, `choose_potion_target`, `choose_nest_ball_target` and `choose_setup_active` on `pokemon_ai_handler` (`sv_starter.py:23-84`, `pokemon_combat.py:406-418`, `pokemon_turn.py:817-822`) | The bot gets each choice through `make_choice` and routes it by kind to the same chooser. Its games are identical, seed for seed, until the two rule changes below |
| An Ultra seat (the spectator's agents) | Answers a choice with `"selected":[0]` (`prompts/ultra_ai/pokemon.md:74`), which `validate_selection` refuses for these options: `(False, 'Invalid choice: 0')` (probe) | Every option carries its `index`, and an index answer is taken |
| The Codex referee | A Trainer's choice for a seat that is not a bot stays open for the rest of the game (§4.10 item 27; probe: Switch leaves a `target` choice open) | The referee answers every open choice with the card's own pick and records the answer in the transcript |

Two deliberate rule changes, each in its own commit: no Pokémon is promoted once a knockout has ended the game, and Rare Candy's pair comes from the evolution lines. Nothing else about play changes: card effects stay as they are (PKM-5), every move legal today stays legal, the bot's picks stay its own, and live matches stay random.

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`.
- PLAN §1.3 (decision kinds: `choice`, `promote`), §3.1 Pokémon row (`PLAN.md:317`: "the human never chooses opening Active, promotion or searches → PKM-4" and "Rare Candy is refused once no Stage 1 card of the line is left → PKM-4"), §3.6 ("You make your own mulligan, discard and search choices"), §4.2 ("Files", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "Proof words"), §4.3 (wave-4 owners), §4.7 rows PKM-4 to PKM-9 (`:623-628`), §4.10 items 24 to 27 (`:1008-1011`).
- `docs/draft-door/games/pokemon.md`: §3 item 6 (`:171-174`, the cards make the bot's choices), §4 "What the engine gives a bot today" (`:266-276`), §5 item 15 (`:381-383`), §6 breaks 3, 4 and 7 (`:462-480`), §7 U8 (`:573-581`). This brief overrides the note where they differ.
- `docs/draft-door/games/pokemon.play.md` break 10 (`:121-129`) and "Jargon" (`:189-192`).
- Reports: `wave-3/reports/PKM-3.md` (the API, `refusal_reason`'s reasons, the per-seat bot object, "Breaks met that belong to another unit"); `wave-3/reports/INTEGRATION.md` "### PKM-4", "### PKM-5", "### PKM track (no unit named)" and the pokemon row of "The recordings"; `wave-2/PUZ-schema.md` (`after`, `guarded`).
- The code: `src/engine/pokemon_turn.py` whole; `src/engine/pokemon_combat.py:265-432`; `src/cards/pokemon/sv_starter.py:1-810`, `:1155-1250`; `src/server/modes/pkm.py` whole; `src/engine/pending_choice_helpers.py` whole; `src/engine/game.py:1480-1553` (`submit_choice`, `_process_choice`); `src/engine/types.py:1483-1521` (`validate_selection`) and `:1664-1774` (`pending_choice`, its stack); `src/ai/pokemon/adapter.py:167-181`, `:256-475`, `:1770-1818`; `src/ai/pokemon/choices.py`; `src/cards/pokemon/_tool_helpers.py:35-90`, `:205-248`; `scripts/play/pokemon_codex_match.py:93-319`; the models for the person's wait: `src/engine/finance_turn.py:1389-1405` (`_await_human_choices`) and `src/server/modes/depths_mode.py:66-117` (`get_human_choice`, `defence_prompt_seats`); `src/server/modes/base.py:251-365`; `src/server/session.py:1056-1090` (`handle_choice`); `frontend/src/components/game/PKMChoiceModal.tsx`, `PKMGameBoard.tsx:600-612`, `:883-896`, `frontend/src/hooks/usePokemonGame.ts:194-224`; `tests/ai/pokemon/puzzle_setup.py:1-60`, `:402-551`; `tests/server/test_mode_loop.py:33-78`; `tests/server/test_action_result.py:25-52`; `tests/test_match_replay.py:255-345`.

## Open items the planner gave this unit

Reproduce each at your base before you change anything (step 0).

| Item | Found by | Where now | Step |
|---|---|---|---|
| Rare Candy's pair needs a Stage 1 object in the game (§4.10 item 24; §3.1 "Rare Candy is refused once no Stage 1 card of the line is left") | PKM-3 | `rare_candy_pairs`, `sv_starter.py:357-370`, searches `state.objects` by name | 8 |
| The Codex referee leaves a Trainer's target choice open for a seat that is not a bot (§4.10 item 27, the referee half; the puzzle loader half is PKM-5's) | PKM-3 | `apply_action_id`, `pokemon_codex_match.py:304-306` | 6 |
| A Pokémon Tool sent as `PKM_PLAY_CARD` answers "Unknown card type for PKM_PLAY_CARD" (INTEGRATION "### PKM-4"; the row's "Tools playable") | PKM-3 | `pkm.py:157-166` | 3 |

## Files you own

From the plan's row:

- `src/engine/pokemon_turn.py`
- `src/engine/pokemon_combat.py`
- `src/cards/pokemon/sv_starter.py`
- `src/server/modes/pkm.py`
- the PKM choice modal: `frontend/src/components/game/PKMChoiceModal.tsx`, and new `frontend/src/components/game/PKMChoiceModal.test.tsx`
- `scripts/play/pokemon_codex_match.py`

Beyond the row, each needed by the row's own change. All are Pokémon-track files except the last bullet, and no other wave-4 unit owns any of them:

- New `src/engine/pokemon_choices.py`: the one way to open a Pokémon choice (step 2). The cards, the combat manager, the turn manager, the server mode, the referee and the bot all read it.
- `src/ai/pokemon/adapter.py`: `make_choice` (`:169-181`) only. "The bot answers the same choices" needs it to route each choice to its chooser once the cards stop calling the choosers.
- `frontend/src/components/game/PKMGameBoard.tsx`: the `cards` list it hands the modal (`:887-893`) only, so the viewer's discard draws as faces for Super Rod.
- `frontend/src/hooks/usePokemonGame.ts`: `canPlayCard` (`:194-224`) only, so a Tool is playable on the client; and its test `usePokemonGame.test.ts`.
- `prompts/ultra_ai/pokemon.md`: the "Pending choice flow" section (`:68-75`) only (step 9). The prompt stays (ask 2); its answer `[0]` cannot pay a two-card discard. The wave-4 checker accepted the correction: it keeps the kept prompt true, as YGO-3's edit of `yugioh.md:49` did.
- `tests/ai/pokemon/puzzle_setup.py`: the three docstrings that say PKM-4 has not landed (`:22-25`, `:53-55`, `:440-442`), and any line the loader needs to keep its positions passing once the engine opens these choices (PLAN §4.2, "Puzzle files move with the change"). The loader's own answer to a Trainer's choice for a seat that is not a bot stays PKM-5's (§4.10 item 27). `tests/ai/pokemon/puzzles.yaml` only if a position stops passing (step 10).
- Pokémon tests: `tests/test_pokemon_apply.py:254` and `tests/test_pokemon_legality.py:238` (step 8), `tests/test_pokemon_codex_playtest.py` (a new test, step 6), and the setup of any other `tests/test_pokemon*.py` test that asserts the engine chose for a seat that is not a bot (each named in the report). New: `tests/test_pokemon_choices.py`, `tests/test_pokemon_choice_api.py`, `tests/test_pokemon_choices_server.py`.
- Shared, no wave-4 owner in §4.3: `tests/server/test_mode_loop.py` (`wait_for_human_turn`, `:59-78`, only) and `tests/server/test_action_result.py` (`_reporting_session`, `:25-52`, only). Step 5 explains why. Granted by the wave-4 checker: PLAN §4.3 names PKM-4 for each helper this wave, and no other wave-4 unit edits either file.
- Your report: `docs/draft-door/wave-4/reports/PKM-4.md` (added by the wave-4 checker: the wave's report folder).

## Do not touch

- `src/engine/pending_choice_helpers.py` (shared, no wave-4 owner), `src/engine/game.py` (HS-6), `src/engine/types.py` (no unit), `src/server/session.py` (MTG-7), `src/server/models.py` and `frontend/src/types/game.ts` (no wave-4 owner; this unit adds no field), `src/server/routes/*.py` (your tests call `create_match`, `submit_action`, `submit_choice` and `start_bot_game`, never edit them), `src/server/modes/base.py` (no owner).
- `tests/server/snapshot_recorder.py` and `tests/server/test_client_state_snapshots.py` (T4) and every fixture under `tests/fixtures/`: never commit a recording.
- `frontend/src/components/actions/ChoiceModal.tsx` (MTG-7; the Pokémon board does not mount it), the kit `frontend/src/components/draft/*`, every other PKM frontend file (PKM-7).
- `src/engine/pokemon_legal_actions.py`, `pokemon_status.py`, `pokemon_energy.py`: nothing here needs them.
- `src/ai/pokemon/*` beyond `make_choice`; `src/ai/pokemon/choices.py` (BRV choices keep its dispatch); `src/ai/pokemon_adapter.py` (the shim, PKM-9). Keep every `choose_*` method of the adapter: `lethal.py:51` and the bot's own phases call them.
- `PokemonModeAdapter._check_and_log_kos` and `_move_log` (PKM-6).
- Beyond Ravnica: `src/cards/pokemon/beyond/**`, `src/cards/pokemon/_helpers.py`, `src/cards/pokemon/_tool_helpers.py` (read `attach_tool` and `choose_tool_holder`, never edit them), `scripts/beyond/**`, and `tests/test_beyond_ravnica*.py`, `tests/test_brv_*.py` (ask 6). A BRV test your change flips is reported, not edited.
- `tests/test_match_replay.py`: it must pass unchanged (step 5 keeps an Ultra seat's opening as today).
- `CLAUDE.md`.

## The data shape

Name it before code. One module, `src/engine/pokemon_choices.py`:

```python
class PokemonChoice(str, Enum):          # the kind, carried in choice.callback_data["pkm_choice"]
    OPENING_ACTIVE = "opening_active"; OPENING_BENCH = "opening_bench"; PROMOTE = "promote"
    SWITCH = "switch"; BOSS_ORDERS = "boss_orders"; POTION = "potion"; NEST_BALL = "nest_ball"
    ULTRA_BALL_DISCARD = "ultra_ball_discard"; ULTRA_BALL_SEARCH = "ultra_ball_search"
    RARE_CANDY = "rare_candy"; SUPER_ROD = "super_rod"; TOOL_HOLDER = "tool_holder"

def open_choice(state, kind, player_id, prompt, options: list[tuple[str, str]],   # (id, label), in the order a bot's chooser reads them
                *, pick: tuple[int, int],                                       # (fewest, most) to choose
                default: list[str],                                             # the card's own pick
                resolve: Callable[[list[str], GameState], list[Event]]) -> list[Event]
def default_answer(choice) -> list[str]   # heuristic_pick; else the first `min_choices` option ids
def choice_kind(choice) -> PokemonChoice | None
```

`open_choice`:

1. No options: with `pick[0] == 0`, return `resolve([], state)`; otherwise raise `ValueError` (a caller bug: a choice with no option and a minimum of one deadlocks, `pending_choice_helpers.py:247-251`).
2. **One possible answer is not asked** (the owner's standing word: no chooser with one choice). When `pick[0] == pick[1] == len(options)`, return `resolve(all ids, state)`. This covers one Basic, one Benched Pokémon, one Rare Candy pair, one holder, and Ultra Ball with exactly two other cards. It is also what the bot's chooser returns there, so the bot's games do not change.
3. Otherwise build option dicts `{"id", "index", "label"}` (no `description`: it carried the "Type W" jargon, and the modal draws a held card as its face) and call `create_choice_and_resolve(state, choice_type=..., player_id=..., prompt=..., options=..., source_id=..., min_choices=pick[0], max_choices=pick[1], handler=..., heuristic_pick=default, pkm_choice=kind.value)`:
   - `choice_type` is `"target"` for a pick of at most one, the engine's standard type, which the puzzle loader and the bot's `dispatch_choice` already read. It is `"pkm_select"` for a pick of more than one. The loader then leaves a multi-card pick open on its fork and lists the play once, rather than listing single cards it could not submit.
   - `handler` is `lambda choice, selected, st: resolve(chosen_ids(choice, selected), st)`. `chosen_ids` maps each selection to an option id: a dict by its `"id"`, an int by `options[i]["id"]`, a string as it is. An index answer is valid because each option carries its `index` (`validate_selection`, `types.py:1505-1517`).
   - `source_id`: the card's name for a card's choice (as Switch, Boss's Orders and Potion do now), the kind's value for an engine choice.

For a bot seat, `create_choice_and_resolve` answers at once through `make_choice` (`pending_choice_helpers.py:95-128`). For any other seat it leaves the choice open on `state.pending_choice`: a person answers it through `/choice`, a caller with no person (the referee, the puzzle loader, a test) answers it itself. Never open a choice while another is open: `create_choice_and_resolve` overwrites `state.pending_choice`, and a bot's answer ends by clearing it (`:127-128`). The promotion rule below keeps that true. A `resolve` may open the next choice (Ultra Ball's search, an owed promotion): for a person the choice it answers is already closed (`submit_choice` clears it first, `game.py:1507-1508`), and for a bot the nested choice is answered before the outer one is cleared.

### Each choice

The options are the rule; the default is today's own pick (the bot's fallback, and a timeout's answer). Keep every option list in the order today's code builds its candidates, so a chooser reads the same list.

| Kind | Where | Options, in order | Pick | Default (today's pick) | The bot's chooser |
|---|---|---|---|---|---|
| `opening_active` | setup | Basics in hand, hand order | 1 | the first | `choose_setup_active(pid, state, ids)` |
| `opening_bench` | setup | the other Basics in hand, hand order | 0 to min(5, n) | the first min(5, n) | none |
| `promote` | a knocked-out Active | the Bench, bench order | 1 | most Energy × 10 + HP (`pokemon_combat.py:420-432`) | `choose_promote(pid, state)` |
| `switch` | Switch | your Bench | 1 | HP / 10 + 5 per Energy (`sv_starter.py:503-516`) | `choose_promote(pid, state)` |
| `boss_orders` | Boss's Orders | the opponent's Bench | 1 | lowest remaining HP (`:647-657`) | `choose_boss_target(pid, state, ids)` |
| `potion` | Potion | your damaged Pokémon, built as `:753-764` builds them | 1 | most damage counters | `choose_potion_target(pid, state, ids)` |
| `nest_ball` | Nest Ball | Basics in the deck, one per name (the first of each name in deck order) | 0 to 1 | HP, +50 when its evolution is in hand (`:164-176`) | `choose_nest_ball_target(pid, state, ids)` |
| `ultra_ball_discard` | Ultra Ball | the other cards in hand, hand order | 2 | the two lowest scores (`:220-271`) | none |
| `ultra_ball_search` | Ultra Ball, after the discard | Pokémon in the deck, one per name | 0 to 1 | today's best (`:284-303`), or none when that finds none | none |
| `rare_candy` | Rare Candy | each pair of `rare_candy_pairs`, labelled "Squirtle → Blastoise ex" | 1 | the pair `:412-425` scores best | none |
| `super_rod` | Super Rod | Pokémon and basic Energy in the discard, discard order | 0 to min(3, n) | the first min(3, n) (`:711-723`) | none |
| `tool_holder` | a Tool (`_play_trainer`) | your Pokémon without a Tool, the Active first | 1 | `choose_tool_holder(pid, state)` | none |

Design calls this brief makes, each in the card game's own rules: a search of the deck may find nothing (pick 0 to 1), "up to" picks allow none, and the Bench at setup holds none to five. Listing a search once per name changes no bot game: the chooser and the default both take the first object of the best name in deck order today. Keep today's shuffles exactly where they are (Nest Ball, Ultra Ball and Super Rod shuffle only when they moved a card), so the seeded games stay the same. The prompts are short and in a player's words ("Choose your Active Pokémon.", "Discard 2 cards.", "Choose your new Active Pokémon."). The wording is yours; tests check the kind and the options, not the sentence.

## Change

Do the steps in this order and commit each green step on its own, so a recording difference or a changed bot game traces to one commit.

### Step 0. Reproduce at the base (no commit)

1. Two test sets, kept for later comparison. Measured by the brief writer at `aeefe21f6`, with `PYTHONPATH=.`:
   - Set A: `python3 -m pytest -q -p no:cacheprovider tests/test_pokemon*.py tests/test_card_fire_debug.py tests/test_beyond_ravnica_full.py tests/test_trace_markers.py tests/ai/pokemon` → `317 passed, 8 xfailed`.
   - Set B: `python3 -m pytest -q -p no:cacheprovider tests/server/test_action_result.py tests/server/test_mode_loop.py tests/test_match_replay.py tests/test_mode_adapter_dead_llm.py tests/test_brv_gap_v3.py tests/test_brv_spice_v1.py tests/test_brv_spice_v2.py tests/test_beyond_ravnica.py tests/test_beyond_ravnica_depth.py tests/test_non_mtg_mode_health.py tests/test_phase4_routes.py` → `148 passed, 7 xfailed`.
   - `python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/pokemon/test_puzzles.py` → `107 passed, 1 xfailed` (the xfail is `pokemon-promote-one-prize`, "needs PKM-4").
   - `scripts/ci_quick.sh --base <wave-4 base> pokemon`: keep its last lines.
2. `ruff check --isolated --select F --output-format concise` over every Python file you will edit: keep the count.
3. Record the Pokémon client state: `python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon.base.json`. It must equal `load_fixture("pokemon")` (42 snapshots after the wave-3 closing).
4. Reproduce each break. The brief writer's probe is in the run's scratch folder at `hd/w4/_plan/pkm4/probe_base.py`; copy what you need into your tests, never import it. Its output at `aeefe21f6`:
   - Rare Candy, Squirtle in play a turn, Blastoise ex in hand, no Wartortle anywhere: `rare_candy_pairs` → `[]`; refused with "Rare Candy needs a Basic Pokémon that has been in play a turn and its Stage 2 in your hand."; not listed.
   - Nest Ball for a seat that is not a bot, deck holding Pidgey, Squirtle and Lapras: accepted, no choice open, Lapras benched.
   - Ultra Ball, hand Water Energy, Potion and Switch, deck Wartortle and Blastoise ex: no choice open; Potion and Switch discarded; Blastoise ex in hand.
   - A knocked-out Squirtle with Lapras and Pidgey on the Bench: no choice open; Lapras is Active.
   - Super Rod, discard Water, Water, Squirtle, Blastoise ex: no choice open; Blastoise ex left in the discard.
   - Choice Belt's types: `POKEMON_TOOL`, `TRAINER`.
   - `setup_game` on seed 5, Fire against Water, no bot seat: no choice open; Growlithe Active.
   - Switch with two Benched Pokémon for a seat that is not a bot: a `target` choice is left open; `validate_selection([0])` → `(False, 'Invalid choice: 0')`.

### Step 1. Tests first

Write `tests/test_pokemon_choices.py` and `tests/test_pokemon_choices_server.py` (Proofs, items 1 and 2) and run them at the base. Drive entry points that exist at the base: `apply_pokemon_action`, `PokemonTurnManager.setup_game`, `_run_human_turn` with a scripted `human_action_handler`, `combat_manager.check_knockouts`, `game.submit_choice`, and for the server `new_match`, `session.handle_action` and the `submit_choice` route. Read a choice's kind as `choice.callback_data.get("pkm_choice")`. Do not import `pokemon_choices` or any other name the base lacks in these two files: each test must fail at the base on its own assertion. For the turn manager's wait, set a scripted `human_choice_handler` attribute on the turn manager: an async function that answers `state.pending_choice` with the test's pick through `game.submit_choice`. Setting the attribute is harmless at the base, which never reads it. Assert the board first and the choice second. Give both seats Prizes (`prizes_remaining = 6`; a bare `Game(mode="pokemon")` has 0 and reads as game over once a turn is counted). Commit the tests with the step that makes each pass, not before.

### Step 2. One way to open a choice; the bot answers by kind (no game changes)

1. Write `src/engine/pokemon_choices.py` as "The data shape" says, with its unit tests in `tests/test_pokemon_choice_api.py`: an index answer, an id answer, a dict answer; the one-answer case calls `resolve` and opens nothing; no options with a minimum of 0 resolves `[]`; `default_answer`.
2. `PokemonAIAdapter.make_choice` (`adapter.py:169-181`): when `choice.callback_data` has `pkm_choice`, call that kind's chooser from the table with the option ids. If it returns an option id, answer `[it]`; otherwise answer `list(heuristic_pick)`, which may be empty for a pick that allows none. A kind with no chooser answers `list(heuristic_pick)`. A choice without `pkm_choice` (BRV) keeps `dispatch_choice`. Then `resolve_pending_choice_inline` passes an empty answer on as "none" (`pending_choice_helpers.py:100-110`).
3. Switch, Boss's Orders and Potion (`sv_starter.py:482-559`, `:620-696`, `:742-808`) open their choice through `open_choice`, with the default their fallback computes today. Delete `_choose_ai_bench_switch_target`, `_choose_ai_boss_orders_target` and `_choose_ai_potion_target` (`:23-68`). `_choose_ai_nest_ball_target` (`:71-84`) goes in step 4 with Nest Ball's call to it (`:151`).
4. **Parity check** (Proofs, item 3): the bot's seeded games are identical to the base's. Commit.

### Step 3. A person answers: the turn manager waits, the server asks

1. `PokemonTurnManager.__init__` (`pokemon_turn.py:67-75`): `self.human_choice_handler = None` and `self.opening_choice_seats: set[str] = set()`.
2. `async def _await_human_choices(self)`, as Finance's (`finance_turn.py:1389-1405`): while `state.pending_choice` belongs to a seat that is not a bot and a handler is set, and the game is not over, await `human_choice_handler(choice.player, state)`. Stop when the same choice is still open after the handler returns. Cap the rounds.
3. Call it in `_run_human_turn` after each `apply_pokemon_action`, once `human_action_result` is stored (`:248-250`), and before the turn-ending check. Call it in `run_turn` after `_run_ai_turn` (`:173-175`) and after the checkup's `_check_pokemon_knockouts()` (`:186-187`). The order matters: a promotion is answered before the checkup acts on the Active, and the move's answer is stored before the choice is asked.
4. `pkm.py` `setup_game` (`:84-106`): where it wires `human_action_handler` (`:100-103`), also wire `human_choice_handler = lambda pid, gs: self.get_human_choice(session, pid)`. Write `get_human_choice` as Depths' (`depths_mode.py:78-117`):
   - it releases the request that led there (`_action_processed_event`), so a Trainer play's answer returns as the choice opens;
   - it sets the session's choice future, so `session.handle_choice` answers it;
   - it broadcasts the state and waits with `asyncio.wait_for(future, timeout=HUMAN_ACTION_TIMEOUT_S)`, not `asyncio.wait`, so a test that stubs `asyncio.wait_for` times it out at once (`tests/test_match_replay.py:336-343`);
   - on a timeout it submits `default_answer(choice)`; a future that `finish_match` cancelled returns quietly, and a cancellation of the loop's own task propagates.
5. **Tools playable** (open item 3): in `handle_action`'s `PKM_PLAY_CARD` branch (`:157-166`), a card with `CardType.POKEMON_TOOL` maps to `PKM_PLAY_ITEM`, as `refusal_reason` routes Tools (`pokemon_legal_actions.py:200-205`).
6. The holder: in `_play_trainer`'s Tool branch (`pokemon_turn.py:471-496`), the holder is a `tool_holder` choice whose `resolve` calls `attach_tool`. Emit and append the events `open_choice` returns, as `:492-496` does now. While a person chooses, the Tool stays where `_play_trainer` put it (zone `STACK`, in no zone list), as Switch's card does today.
7. Commit.

### Step 4. The cards' other choices

Nest Ball, Ultra Ball (the discard, then from its `resolve` the search), Rare Candy's pair and Super Rod open their choices through `open_choice`, per the table, with each card's current scoring kept as its default. Delete `_choose_ai_nest_ball_target` (`:71-84`) and its call (`:151`). Keep Ultra Ball's and Rare Candy's whiff markers (`PKM_REVEAL` `ultra_ball_no_basic_in_deck`, `rare_candy_no_target`): `tests/test_brv_spice_v2.py:620-643` and `:711-743` call the effects directly on a game with no bot seat and read them. Its Ultra Ball test holds exactly two other cards, so the discard is not asked and the search runs on. Ultra Ball emits its marker when the search finds no Pokémon or the answer is none. **Parity check**. Commit.

### Step 5. The engine's own choices: the opening and the promotion

1. **The opening** (`setup_game`, `:104-106`; `_auto_place_basics`, `:791-843`). Every seat chooses before any Basic moves, then all are placed. In the card game both seats place face down, and this way a person choosing sees nothing of the other seat's board. Per seat, an `opening_active` pick, then an `opening_bench` pick from the rest:
   - a bot seat answers through `make_choice`;
   - a seat in `opening_choice_seats` with a handler is asked and awaited;
   - any other seat takes the default, today's placement. The Codex referee, the BRV tests and `tests/test_pokemon.py::test_setup_places_an_active_pokemon_and_six_prizes` set up games with no bot seat and no handler.

   Each `resolve` records the pick; placement then runs as `:823-842` does. Placement uses no RNG, and prizes and the coin flip stay after it, so a bot game's draws do not move. In `pkm.py` `setup_game`, set `turn_manager.opening_choice_seats = set(session.human_players)` before `setup_game()`. An Ultra seat keeps today's opening. Two reasons, both checked: `tests/test_match_replay.py:325` sets up two Ultra seats with no stub on the wait, so an asked opening would wait 300 s per seat; and Depths makes the same split (`depths_mode.py:68-73`).
2. **The promotion** (`handle_knockout`, `pokemon_combat.py:371-402`; delete `_choose_promotion`, `:406-432`):
   - `check_knockouts` (`:265-282`) finds every knocked-out Pokémon first, then handles those of bot seats before the others. A bot's promotion is then answered at once, before any person's promotion opens.
   - `handle_knockout` opens a `promote` choice when no choice is open. When one is open, the seat waits in a `promotions_owed` list on the combat manager, and the promotion's `resolve` opens the next owed one after it places its Pokémon. Two seats that are not bots (two Ultra agents) losing their Actives to one checkup are then both asked, one after the other, and neither choice is lost.
   - The `resolve` moves the Pokémon to the Active Spot and returns `PKM_PROMOTE_ACTIVE` as `:387-394` builds it. The Active Spot stays empty until the answer. The puzzle loader reads exactly that state as a promotion (`puzzle_setup.py:446-450`).
   - With an empty Bench, keep `:395-402`.
3. **The shared test helpers.** The person's opening now opens a choice inside `session.start_game()`, and two shared helpers start a real Pokémon match without answering one:
   - `tests/server/test_mode_loop.py::wait_for_human_turn` (`:59-78`) answers an open choice of the human with its first `min_choices` options through `session.handle_choice`, as it answers a mulligan (`:66-69`) and as the recorder does (`snapshot_recorder.py:510-518`). Without it, `test_the_action_that_ends_the_game_returns_at_once[pokemon]` fails at its 120 s deadline, and so do the two `tests/test_pokemon_server.py` tests that wait through `_human_turn`.
   - `tests/server/test_action_result.py::_reporting_session` (`:25-52`) runs `session.start_game()` as a task and answers the human's opening the same way until it completes. Today it awaits `start_game()`, so each of its four cases would wait out the 300 s choice timeout.

   Both edits do nothing in any other mode. The wave-4 checker granted both files (each helper only).
4. In `pkm.py`, delete `PokemonSeatBots`' `choose_setup_active`, `choose_promote`, `choose_boss_target`, `choose_potion_target` and `choose_nest_ball_target` (`:58-71`): nothing calls them on `pokemon_ai_handler` any more (proof 6). Keep `take_turn` and `make_choice`, and update the class docstring.
5. **Parity check**: still identical. Commit.

### Step 6. The Codex referee answers open choices (open item 2)

In `scripts/play/pokemon_codex_match.py`, a helper answers every open choice with `default_answer` through `game.submit_choice`, in a loop with a cap. It records each answer in the transcript entry as `entry["choices"]`: the seat, the kind, the prompt and the chosen cards' names. Call it after `apply_pokemon_action` (`:304`) and again after `end_turn` (`:305-306`), whose checkup can knock out an Active. Keep its events in `entry["events"]`. The answer is the card's own pick, today's behavior for every choice but Switch's, Boss's Orders' and Potion's, which today stay open. Showing the referee's players the options as actions is the port's (PKM-8, decision kind `choice`). `tests/test_pokemon_codex_playtest.py` stays green, its determinism test included; add the regression test of Proofs, item 5. Commit.

### Step 7. No promotion once the game is over

In `handle_knockout`, after the prizes are taken, no promotion is made or owed when `turn_manager.check_win_conditions()` names a winner. The game is decided, and an open choice would sit on top of the end screen. This changes the last turn of bot games that end on a knockout with a Bench left (Proofs, item 3, the named difference). Commit.

### Step 8. Rare Candy's pair from the evolution lines (open item 1)

In `rare_candy_pairs` (`sv_starter.py:357-370`), find the Stage 1's `evolves_from` from its definition: first in `SV_STARTER_CARDS` by name, then among the objects in the game. The fallback keeps the BRV lines, whose cards are not in that table, as they are today. A served game then meets no difference between a Wartortle still in the deck and the last one already evolved. Pidgeot ex stays unplayable through Rare Candy, since Pidgeotto is in neither (PKM-5's).

`tests/test_pokemon_apply.py:254` asserts the old rule ("Rare Candy needs ... # no Wartortle"), so its expectation becomes `is None`. Correct the comment at `tests/test_pokemon_legality.py:238`. Name both. **Parity check**: record which seeds change and where (Proofs, item 3). Commit.

### Step 9. The client and the Ultra prompt

1. `PKMChoiceModal.tsx`:
   - An option whose id is a card the board passes draws as that card's face (today's code). Any other option (a deck search, a Rare Candy pair) is a row with its `label`.
   - A choice with `min_choices === 0` has a button that submits `[]`. It must not read "Cancel": the card is already played. Escape does the same. Correct the hint at `:113`.
   - Confirm stays enabled only between `min_choices` and `max_choices` (today's code). Check it on a pick of exactly 2.
2. `PKMGameBoard.tsx:887-893`: add the viewer's discard (`myGraveyard`) to the cards handed to the modal.
3. `usePokemonGame.ts` `canPlayCard`: a card typed `POKEMON_TOOL` is playable on the viewer's turn, as an Item is (`:209`). The server's gate refuses one with no free holder.
4. `prompts/ultra_ai/pokemon.md:68-75`: `selected` is a list of option ids or indexes, at least `min_choices` and at most `max_choices` long. Name no path.
5. Commit.

### Step 10. The puzzle loader and the positions

1. Update the docstrings at `puzzle_setup.py:22-25`, `:53-55` and `:440-442`: the engine now asks for the promotion, and Nest Ball, Ultra Ball, Rare Candy, Super Rod and a Tool's holder leave their choices open for a seat that is not a bot.
2. Run `tests/ai/pokemon/test_puzzles.py -rxX` twice. Expected: `108 passed`, no xfail, because `pokemon-promote-one-prize` now lists its promotions. Leave its `after: [PKM-4]` (`puzzles.yaml:546`) as it is.
3. If any other position stops passing, give it `guarded:` naming your test when its avoided action is no longer offered (PUZ-schema check 7). If an `expect` stops matching, stop and report it.
4. Commit.

## Proofs

Each is a command and what its output must show. Run from your worktree root with `PYTHONPATH=.`. "Base run" is PLAN §4.2's form: `git diff <base>..HEAD -- src/engine/pokemon_turn.py src/engine/pokemon_combat.py src/engine/pokemon_choices.py src/cards/pokemon/sv_starter.py src/ai/pokemon/adapter.py src/server/modes/pkm.py scripts/play/pokemon_codex_match.py | git apply -R`, run the test file, then `git checkout -- <those files>`. The new `pokemon_choices.py` is removed by the reversal and restored by the checkout. Each regression test must fail at the base on its own assertion, never on an import or another exception.

1. **Engine and bot regression tests** (`tests/test_pokemon_choices.py`). At your head all pass; at the base each fails as noted. Each is its own test:
   - the opening, seed 5, P1 not a bot, with a scripted handler on `human_choice_handler` and `opening_choice_seats = {P1}`: P1 is asked `opening_active` with its Basics in hand order. Answered with its second Basic, that one is Active; then `opening_bench`, answered with none, leaves the Bench empty. Before P1 answers, no Basic of either seat has moved. At the base no choice opens.
   - the same with no handler and no bot seat: today's placement (passes at the base too; say so in its docstring).
   - promotion, P1 not a bot, Lapras and Pidgey on the Bench: the Active Spot is empty and a `promote` choice is open; answered with Pidgey, Pidgey is Active and `PKM_PROMOTE_ACTIVE` names it. At the base Lapras is Active and nothing is open.
   - both Actives knocked out in one `check_knockouts`, P2 a bot with a spied `choose_promote`, P1 not a bot: P2's promotion is answered first through `make_choice` and its chooser; then P1's choice is open and nothing was overwritten.
   - both seats not bots, both Actives knocked out: one seat is asked, and after its answer the other is; neither choice is lost.
   - the last Prize taken by a knockout with a Bench left: no choice opens and no Pokémon is promoted (step 7).
   - Nest Ball: the options are one per Basic name in deck order, and the default is today's pick. Answered with Pidgey, Pidgey is benched; answered with none, nothing moves.
   - Ultra Ball with three other cards in hand: a `pkm_select` pick of exactly 2. After the answer, an `ultra_ball_search` pick of 0 to 1 opens, one per Pokémon name. Answered Switch and Water Energy, then Wartortle: those two are in the discard and Wartortle is in hand.
   - Ultra Ball with exactly two other cards: no discard choice opens (one answer), and the search opens.
   - Rare Candy with two pairs (Squirtle with Blastoise ex, Charmander with Charizard ex): a `rare_candy` choice with two options. Answered with Charmander's, Charmander becomes Charizard ex.
   - Super Rod: a pick of 0 to 3 over the discard's Pokémon and Energy. Answered Blastoise ex alone, Blastoise ex is in the deck and both Water stay in the discard.
   - a Tool (Choice Belt) with two Pokémon in play: a `tool_holder` choice. Answered with the Benched one, its `attached_tool` is the Belt. With one Pokémon in play, attached without asking.
   - **Rare Candy with no Wartortle anywhere** (the row's regression test): Squirtle in play a turn, Blastoise ex and Rare Candy in hand, game turn 3, no Wartortle object in play, the discard, the hand or the deck. `legal_pokemon_actions` lists "Play Item Rare Candy", and `apply_pokemon_action` makes Squirtle Blastoise ex. At the base it is not listed and is refused.
   - the bot answers through its chooser: with spies on `make_choice` and on the chooser, a bot seat's Boss's Orders, Potion, Nest Ball, Switch, promotion and opening each reach `make_choice`, which calls the matching chooser of the table (with the option ids where it takes them), take its answer, and leave no choice open. A chooser that returns None gives the default. At the base the cards and the engine call the chooser directly and `make_choice` is never called for Nest Ball, the promotion or the opening, so those three cases fail on the `make_choice` spy; Switch, Boss's Orders and Potion pass at the base too (say so in the docstring).
2. **Server regression tests** (`tests/test_pokemon_choices_server.py`; reuse `new_match` and `wait_for_human_turn`; seed `state.rng_seed` and the global `random`; remove the session from `session_manager` afterwards). Base run as in the header.
   - The opening at start: before the human's first action prompt, a choice future of the human's is open. The human's client state holds `pending_choice` with its Basics, and the bot's holds `waiting_for_choice`. Answered through the `submit_choice` route with a Basic that is not the first, that Basic is Active.
   - One test per card choice: Nest Ball, Ultra Ball (both picks), Rare Candy, Super Rod, Switch, Boss's Orders, Potion, a Tool. Each builds its position, sends `PKM_PLAY_CARD`, and checks the answer is `(True, "")` and returns within 1 s with the choice in the human's state. Until the choice is answered, the engine waits on it and not on a move: the session's choice future is open and its action future is not. It answers an option that is not the default through the route, checks the board, and checks the human is asked again in the same turn. At the base, Switch, Boss's Orders and Potion already leave their choice in the state, and fail only on the wait (the engine asks for the next move with the choice still open); the others fail on the choice.
   - Tools (open item 3): Choice Belt sent as `PKM_PLAY_CARD` is accepted, and the holder choice opens with two Pokémon in play. At the base the answer is `(False, "Unknown card type for PKM_PLAY_CARD")`.
   - The promotion on the bot's turn: spy `PokemonAIAdapter.take_turn` so the bot attacks through `apply_pokemon_action` and knocks out the human's Active. The human's End Turn returns within 1 s with a `promote` choice in the human's state. After the answer, the human's next turn asks for a move with the chosen Pokémon Active.
   - The bot's own promotion: the human knocks out the bot's Active with Lapras and Pidgey on its Bench. No choice reaches the human, and the bot's Active is the one its `choose_promote` names.
   - An index answer: a Switch choice answered `[1]` promotes the option at index 1.
   - After start, `GET /state` for the human holds the opening choice, so a client that loads late still sees it.
3. **Parity: the bot plays the same games** (a scratch script, not committed). In a fresh process with `PYTHONHASHSEED=0`, run `tests/test_pokemon_rng.py::play_transcript(seed, 0)` (the "ultra" profile on both seats) for seeds 1 to 20. Run a scratch copy of it that takes the difficulty, with `"hard"` on both seats, for seeds 1 to 20. Do both at the base and after steps 2, 3, 4 and 5: the transcripts are identical, renumbered as `play_transcript` does. After step 7: the only differences are a missing `PKM_PROMOTE_ACTIVE` and an unpromoted Bench on the last turn of a game ending on a knockout. List those seeds. After step 8: list each seed whose transcript changes and its first differing turn, which must hold a Rare Candy play the base refused. This is a record, not a gate.
4. **The modal and the hook** (vitest). In `PKMChoiceModal.test.tsx`:
   - hand and Bench options draw as card faces, and a deck option and a Rare Candy pair draw as rows with their labels;
   - a pick of exactly 2 keeps Confirm disabled at 0 and 1, enables it at 2, and submits both ids;
   - a pick of 0 to 1 has a button that submits `[]` and does not read "Cancel", and Escape submits `[]`;
   - `PKMGameBoard` renders the modal with a setup state (no Active Pokémon, turn 0) and with the viewer's Active empty during a promotion;
   - Super Rod's discard options draw as faces.

   In `usePokemonGame.test.ts`, `canPlayCard` is true for a Tool on the viewer's turn. Base run for the vitest files: reverse `PKMChoiceModal.tsx`, `PKMGameBoard.tsx` and `usePokemonGame.ts` only; Super Rod's discard faces, the not-"Cancel" button and the Tool case fail (the hand and Bench faces and the pick of 2 pass at the base too). Run vitest with a config that sets its own `cacheDir`, as `scripts/ci_quick.sh:193-200` writes one, with `--minWorkers=1 --maxWorkers=2` (PLAN §4.2, Machine).
5. **The referee** (`tests/test_pokemon_codex_playtest.py`, new test). After `initialize_referee`, give the active seat Switch and two Benched Pokémon, and apply the Switch action id. Afterwards `referee.game.state.pending_choice is None`, the Active is the default's Pokémon, and the entry's `choices` names it. At the base the choice is still open.
6. **Nothing deleted has a caller.** `git grep -n -e _choose_ai_ -e _choose_promotion HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing (at the base: 8 lines in `sv_starter.py`, 2 in `pokemon_combat.py`). `git grep -nE "(choose_setup_active|choose_promote|choose_boss_target|choose_potion_target|choose_nest_ball_target)" HEAD -- src/engine src/cards/pokemon src/server` prints nothing (19 lines at the base). `PokemonSeatBots` defines only `take_turn` and `make_choice`.
7. **One way to open a choice.** `git grep -n create_choice_and_resolve -- src/cards/pokemon/sv_starter.py 'src/engine/pokemon_*.py' src/server/modes/pkm.py` prints only `src/engine/pokemon_choices.py` (at the base: 6 lines in `sv_starter.py`).
8. **Lint.** `ruff check --isolated --select F` over every Python file you edited or added: no finding beyond the base's count in those files.
9. **Pokémon tests, three runs.** Sets A and B of step 0, three times each at your head: green, with the base counts plus your new tests and the promotion puzzle passing; no test varies between runs. `tests/ai/pokemon/test_puzzles.py -rxX`: `108 passed` twice. `scripts/ci_quick.sh --base <wave-4 base> pokemon`: green, or failing only where the base fails. It runs vitest and the build because `frontend/` changed. If it escalates to a full run, its exit code proves nothing while the base fails; suite_diff does (PLAN §4.2, Proof words).
10. **Imports.** `python3 -c "import src.server.main"` and `python3 -m scripts.play.pokemon_codex_match --help` exit 0.
11. **The recording** (below).
12. **suite_diff** (PLAN §2.1), with the base files the run's prompt names. The differences are your new ids (passed), `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]` (passed → failed, on purpose), `tests/ai/pokemon/test_puzzles.py::test_expected_action_is_legal[pokemon-promote-one-prize]` (xfailed → passed), and every test you edited or flipped, each with its cause. No id deleted. Direct-run exit codes unchanged. Rerun every other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky and does not count.

## What must not change

- Every move legal today stays legal and does what it did. The card effects are unchanged except that the seat now chooses. The bot's choices are unchanged (proof 3) except at steps 7 and 8.
- A seat that is not a bot and has no `human_choice_handler` keeps today's opening. Its in-game choices stay open for its caller, as Switch's do today.
- Live matches stay random (no seed on the server path). The answer contract in `base.py` is used as SRV-2 built it.
- The other nine client-state recordings and the Depths event log: this unit touches no other game's code.
- BRV play and BRV tests: a BRV test that flips is reported, not edited.

`tests/fixtures/client_state/pokemon.json.gz` records one seeded human-against-bot game, and this unit changes it on purpose. Record after each of steps 2 to 10 with `python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon.<step>.json`, record your head twice (the two files must be byte-identical), and compare each with the one before it (`load_fixture`, `first_difference`, then a whole-recording diff of your own; read every difference). Name each difference with its cause and its step. Expected, as guesses to check:

- step 2: the options of a human Switch, Boss's Orders or Potion choice gain `index` and lose `description`, if the recorded game holds one;
- step 3: new decision points at the human's choices, since the recorder now sees a choice future (`snapshot_recorder.py:444-446`);
- step 4: the human's Nest Ball, Ultra Ball, Rare Candy and Super Rod open choices. The recorder answers each with its first `min_choices` options, so a search finds nothing, and the game differs from the first such play;
- step 5: the human is asked its opening and its promotions. The recorder picks the first Basic, today's Active, and benches none, so the game differs from snapshot 0;
- steps 7 and 8: the last snapshot, or a Rare Candy play;
- steps 6, 9 and 10: none.

T4 also changes the recorder this wave (the Depths end, the Finance discard); record with the recorder at your base. For each step whose recording differs, run a counterfactual: reverse only that commit's source files (`git apply -R`), record again, and show it equals the previous step's recording; then restore the files. Do not commit a recording. List the recording's id as changed on purpose; the wave's integration re-records it once on the merged head (PLAN §4.2).

## Later units

- **PKM-5** owns `rare_candy_pairs` next. Its evolution stacks keep the lower cards, so the pair can be read from the stack. It also owns the puzzle loader's answer to an open choice (§4.10 item 27, the loader half): since this unit, Nest Ball, Ultra Ball, Rare Candy, Super Rod and a Tool's holder also open choices there.
- **PKM-6** may write a log line per answered choice.
- **PKM-7** draws a deck search's options as faces, if the server sends them in `mode_state`.
- **PKM-8**'s port maps each of these choices to a decision of kind `choice` (or `promote`), its options to actions, and answers them from the seat's own view. The fork still cuts `PokemonSeatBots` (§4.10 item 25), so in a fork a bot's choice falls to `heuristic_pick`, today's fallback.
- **PKM-9** deletes the legacy bot and with it the `make_choice` routing this unit adds.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names; its code is `hd-bots` at `aeefe21f6`. Work in the worktree the run's prompt gives you. This unit needs `src`, `tests`, `scripts`, `docs`, `prompts` and `frontend/src` in its sparse checkout. Never work in the coordinator's `hd-bots` checkout, where two servers run, and never stop a process by pattern.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green step in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run or a counterfactual.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process; the 40 seeded games of proof 3 take seconds. `scripts/ci_quick.sh` always with `--base <wave-4 base>`. Vite and vitest with their own `cacheDir`, never `hd-bots/frontend/node_modules/.vite`.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. A bug this brief does not name: reproduce it, list it in your report, and fix it only if it is in a file you own and the fix is small.
- **Deleting a name.** First `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch scripts, XML and recordings in your scratch folder (`scratchpad/hd/w4/PKM-4/`; the run's prompt gives its full path), outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed or added, with lines added and removed.
- The data shape as built: `PokemonChoice`, the signatures of `open_choice`, `default_answer` and `chosen_ids`, and the table of kinds with each one's options, pick, default and chooser, marking any row you built otherwise than this brief writes, and why.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test (items 1, 2, 4 and 5).
- Each open item's reproduction at the base and its test passing at your head.
- Proof 3's parity record: identical at steps 2 to 5, the seeds step 7 changes, and the seeds and first differing turns step 8 changes.
- Every recording difference, per step, with its cause and its counterfactual result; the snapshot counts at the base and your head.
- Every test id whose outcome changed and every test you edited, with the reason. Any test in a file you do not own that your change flips (a BRV test above all), with the expectation it should hold. The two shared test helpers as edited (the checker granted both).
- What this brief asked that you did not do, and why.
- Breaks for others, one line each. Include at least: the puzzle loader meets the new open choices (PKM-5); a choice answered writes no log line (PKM-6); a deck search's options draw as rows, not faces (PKM-7).
