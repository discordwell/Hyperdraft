# CATS-5: The Cats server on the pure core, the old engine deleted

Wave 4. Needs CATS-4 (the pure core, merged in wave 3) and SRV-2 (one server loop, the engine's answer, the structured log, merged in wave 2). Runs beside CATS-6 (the port and the Regular bot), whose files are disjoint from this unit's. Later units that build on it: CATS-7 (wave 5, the Hard bot, which needs the legacy bot on the core for its bar), CATS-8 (wave 5, the board, which draws `last_trick`, the log lines and the `flavor` and `sneaky` fields this unit sends), CATS-9 (wave 6, the wiki), CATS-10 (wave 6, the swap, which seats the new bot where this unit seats the legacy one). Plan: `docs/draft-door/PLAN.md` §4.7 row CATS-5, §4.9 item 3, §4.10 items 5, 6 and 111. Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed, the badly written code torn out and the dead code deleted, and what happens in a game made clear. CATS-4 wrote Cats again as a pure core (`src/engine/cats_core.py`) where every printed rule works: Moods decide as Counter, Commanders and card text apply, Trinkets attach, Bartholomew draws 2. Nothing a player touches uses it yet. The server still plays the old interceptor engine (`src/engine/cats.py`), where 30 of 44 effects do nothing. This unit moves the server onto the core and deletes the old engine in the same unit, so two Cats engines never serve players at once (PLAN §7, "Two rewrites").

What a player or a caller sees when it is done:

- **The game plays by the rules printed on the cards.** A Countered Mood decides its trick, Sir Reginald's Nap holds 8, Mittens marks Attention, That One Thing adds 2 points, Bartholomew draws 2 into Nap. Today the server's game does none of these as printed (`cats.play.md` breaks 2 and 5).
- **A claim the server does not offer is refused, with a reason.** Today `CATS_CHOOSE_PILE` takes any of the four pile names (`src/server/modes/cats.py:196-214`, `_PILE_NAMES` at `:35`), and `claim_pile` reroutes it (`src/engine/cats.py:766-775`): a claim into a Snack of 4 lands at 6 for −6, and one into a full pile lands in Attention. After: the core's `check` refuses it ("Your Snack has no room for 2 more cards.") and nothing changes. A claim with only one legal pile is made without asking, and the log says why.
- **What happened is on the wire.** `mode_state.last_trick` holds the last resolved trick: both cards and whose each was, the rule and what set it, the values compared (the hidden ones under Sneaky), the winner, and the pile and points of its claim. The log has one line for each card played, each trick, each claim, each draw, mark, bonus and peek, each round's end and the game's end. CATS-8 draws both.
- **Each card carries its flavor and its Sneaky value apart from its rules text.** The `cats` payload's cards gain `flavor` and `sneaky`, which CATS-8's faces and inspector read.
- **No hidden card can be read off the wire.** The core's card ids name the seat and the deck index (`"s1c07"`), and the six deck lists are public, so an id names its card. The opponent's hand is sent with no such id. A card of that hand the viewer has seen (Mister Whiskers' peek) is sent face up.
- **The bot plays on the core.** Until CATS-10 swaps in the new bot, the server seats today's legacy bot (`src/ai/cats_adapter.py`), its three tiers unchanged, reading the core. One change follows on its own and is reported: its pile preference now works. Today it keys piles as `"snack"` and the server passes `"pile_snack"`, so Medium sends every free claim to Territory (`cats.md` §3 item 1, `cats.play.md` line 156). The core uses the short names.
- **Less code.** The old engine's game (about 1,150 of `cats.py`'s 1,207 lines), the card setups (32 functions, and the Mood factory that makes the other 8), the eight trigger builders, the Mood rule functions, `scripts/play/cats_tournament.py` (534 lines) and the old-engine tests go.

What does not change: the rules (the core is CATS-4's and is not edited), the cards' names, rules text, flavor and numbers, the six decks, and the shape of the `cats` payload the client reads (no client file changes this wave).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §2.1 (the proof rule), §2.2 row 9 and §2.6 (callers outside `src`).
  - §3.1, the Cats row; §3.2 rules 4, 6 and 7 (flavor apart, tooltips, a log line); §3.3 items 1 to 3.
  - §4.2: "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "A tool names no generated path".
  - §4.3: the rows for `session.py`, `mode_adapter.py`, `routes/match.py`, `routes/bot_game.py`, `snapshot_recorder.py`, `test_client_state_snapshots.py` and the fixtures.
  - §4.5 (the W4 row and its suggested batches), §4.7 rows CATS-5 to CATS-10, §4.9 item 3, §4.10 items 5, 6, 8 and 111, §7 ("Two rewrites" and the `types.py` list).
- `docs/draft-door/games/cats.md`: §3 "The bot today" (lines 75-107), §4 (lines 109-141), §7 units 5 and 9 (lines 267-270, 285-288).
- `docs/draft-door/games/cats.play.md`: breaks 2, 3 and 5 (lines 64-80) and "What is not clear" (lines 93-121).
- Reports:
  - `wave-3/reports/CATS-4.md`, whole. Above all "The core's public API as built" (lines 250-289), "The rules as built" (lines 291-324) and "Breaks for others" (lines 527-534).
  - `wave-3/reports/INTEGRATION.md`: "CATS-5" (lines 165-169) and "The recordings" (lines 552-568).
  - `wave-2/reports/CATS-3.md`: "Choices made where the brief left room" (lines 268-276), the server as it is now.
  - `wave-2/reports/SRV-2.md`: "The answer contract as built" (lines 147-157) and "The log" (lines 158-178).
  - `wave-2/reports/PUZ-cats.md`: "Breaks met" (lines 179-184).
  - `wave-3/reports/ENG-RNG.md` line 206; `wave-3/reports/YGO-3.md` lines 185-189 (the concede test's Cats case).
- The code at `aeefe21f6`:
  - `src/server/modes/cats.py`, whole (586 lines).
  - `src/engine/cats_core.py`: the docstring's rules (lines 14-74), `to_move` (`:533`), `claim_piles` (`:627-630`), `check` (`:636-662`), `legal_actions` (`:665-675`), `score` and `outcome` (`:710-740`), `apply` (`:808-818`), the events (`:441-530`), `card_id` (`:239`), `spec_of` and `with_effects` (`:213-236`), `new_game` and `position` (`:1044-1116`).
  - `src/engine/cats.py`, whole: what goes and what stays (step 3).
  - `src/ai/cats_adapter.py`, whole (914 lines).
  - Every file in `src/cards/cats/CATS/`.
  - `src/server/routes/match.py:644-686` (the Cats branch of match setup); `src/server/routes/bot_game.py:11`, `:111-120`, `:378-405`, `:595-608`.
  - Read only: `src/server/session.py` (`start_game` `:423-436`, `finish_match` `:447-466`, `get_client_state` `:495-711` with the mode's fields laid over at `:684`, `_drain_event_log` `:717-726`, `_CATS_ACTION_TYPES` `:90-92`); `src/server/modes/base.py` (`log_entry` `:36-56`, `fits_log_line` `:63-65`, `broadcast_state` `:163-169`); `src/engine/mode_adapter.py:873-875` and `:898`; `src/engine/game.py:1058-1068`; `src/engine/turn_state.py:125-138`.
  - Read only, the client: `frontend/src/hooks/useCatsGame.ts:27-86` (the `cats` payload the client reads) and `:138-152` (what it sends); `frontend/src/components/draft/ActionLog.tsx:34-61` (the kit's icon keys).
  - Read only, tests: `tests/server/snapshot_recorder.py:178-207`, `:221-224`, `:405-414`, `:784-845`, `:929-933`; `tests/server/test_concede.py`; `tests/ai/cats/puzzle_setup.py:26-43` and `tests/ai/cats/test_puzzles.py:15-19` (their imports from the old engine and the server mode).

## Files you own

- `src/server/modes/cats.py`.
- `src/engine/cats.py`: it shrinks to the engine-level mode adapter (step 3).
- `src/cards/cats/CATS/*.py` except `decks.py`, and one new module in that folder for the card builder (step 3).
- `src/server/routes/bot_game.py`: the Cats branch (`:111-120`, `:378-405`) and the unused `generate_id` import (`:11`). Nothing else in it.
- `src/server/routes/match.py`: the Cats branch of match setup (`:644-686`). Nothing else in it. Added by this brief (see "Scope against the plan's row").
- `src/ai/cats_adapter.py`: the legacy bot reads the core. Added by this brief.
- `scripts/play/cats_tournament.py`: deleted. Added by this brief.
- `tests/test_cats_*.py`, except `tests/test_cats_core.py`, which stays as CATS-4 left it. New test files are named `tests/test_cats_*.py`, so `tests/conftest.py` gives them to Cats.
- Your report: `docs/draft-door/wave-4/reports/CATS-5.md`.

## Scope against the plan's row

- **`src/server/routes/match.py`'s Cats branch.** The row names only `bot_game.py`, but `match.py:649` imports `setup_cats_player` from the old engine and deals the decks onto the shared state (`:684-686`). Both routes must change for the server to run on the core. No wave-4 unit owns `match.py` (PLAN §4.3 names none for W4). Only `:644-686` is yours. The file is in `ci_quick.sh`'s shared list (`scripts/ci_quick.sh:68-84`), so `ci_quick.sh cats` escalates to the full suite (proof 9).
- **`src/ai/cats_adapter.py`.** The server must seat a bot from now until CATS-10 (wave 6), and CATS-7's bar (wave 5) plays new Hard against the legacy bot. The legacy bot reads the old engine's `GameState` and calls its rule functions (`cats_adapter.py:574-576`). CATS-6 cannot provide a bot to this unit (same wave), so this unit points the legacy bot at the core. No wave-4 unit owns the file; CATS-10 deletes it.
- **`scripts/play/cats_tournament.py`.** It imports the old engine at module load (`:32-45`), so it breaks once the old engine goes. Its only user is `tests/test_cats_decks.py` (`:91`, `:115`). No command or skill names it (`git grep -n cats_tournament HEAD -- .claude .codex scripts prompts`: only a docstring in `scripts/play/clankers_tournament.py:6`, which `tests/test_tool_paths.py` does not scan). CATS-10's row deleted it; this unit deletes it instead. Measuring Cats decks moves to the ladder, which CATS-6's registry gives Cats in the same wave.
- **The snapshot recorder's Cats hooks** are not yours: T4 owns `tests/server/snapshot_recorder.py` this wave (PLAN §4.3). They read the old engine's state (`:221-224`, `:405-414`, `:784-845`), so they break once the server moves. You write their replacement as a patch in your report, and the wave's integration applies it before it re-records Cats ("Recordings" below). Decided by the wave-4 checker (the brief writer asked): the recorder stays T4's alone this wave, so your patch is the only route; edit nothing in the recorder. PLAN §4.3 now names CATS-5 for `routes/match.py`'s Cats branch.
- **The puzzle loader** (`tests/ai/cats/*`) is CATS-6's this wave. It imports the old engine and `CatsModeAdapter._available_piles` (`puzzle_setup.py:26-43`), so its 144 tests fail at your head. CATS-6 moves the loader onto the core in the same wave. You name the failing ids; you do not edit the files (PLAN §4.2, "Tests a deliberate change flips").

## Do not touch

- `src/engine/cats_core.py` (CATS-6 adds one public function to it this wave). If you need a change in the core, stop that part and report it.
- `src/ai/cats/*`, `tests/ai/cats/*` (CATS-6).
- `tests/cards/cats/*` and `tests/test_cats_core.py`: CATS-4's card and core tests must pass unchanged. They are the proof that this unit's card rewrite changed no card.
- `src/cards/cats/CATS/decks.py`, `src/cards/cats/__init__.py` (CATS-9 rewrites its comment lines in wave 6).
- `src/server/session.py` (MTG-7 this wave): call its methods, edit nothing. Per-session Cats values are attributes set on the session from `modes/cats.py`, as `_cats_ai_adapters` is today (`modes/cats.py:67`).
- `src/engine/mode_adapter.py` (HS-6 this wave). Its `_build_cats_adapter` (`:873-875`) imports `CatsModeAdapter` from `src/engine/cats.py` while the module loads (`:898`), so that name must stay there.
- `src/engine/types.py` (no unit edits it). The Cats members that this unit leaves unused go in your report for PLAN §7's list.
- `src/server/models.py`, `frontend/src/types/game.ts` (SRV-3 in wave 5). New per-game fields go in `mode_state`.
- Every frontend file. The `cats` payload keeps the keys and value types `useCatsGame.ts:27-86` reads, so today's board works on the core unchanged. CATS-8 redraws the board in wave 5.
- `tests/server/snapshot_recorder.py`, `tests/server/test_client_state_snapshots.py`, `tests/fixtures/client_state/*.json.gz`. Never commit a recording.

## The server on the core

How the session holds a Cats game:

- At setup, the mode builds `cats_core.new_game(decks, seed)`. `decks` are the two `CATS_DECKS[key]` pairs in seat order. Seat `i` is `session.player_ids[i]`: in a human match the human is seat 0, and seat 0 leads the odd rounds (as `match.py:670-671` says today).
- **The seed** is one draw from the shared game's RNG, `_get_rng(session.game.state)` (`turn_state.py:125-138`). A recorder or test that sets `state.rng_seed`, or seeds the global `random`, then replays the game. No Cats code calls the global `random` or builds a `random.Random` of its own (ENG-RNG's find, item 6). The legacy bot's Easy tier keeps its `random.choice` (`cats_adapter.py:420`, `:424`) until CATS-10 deletes it; Easy is not on the selector.
- The state, the two seats' card definitions (for `text` and `flavor`), the last trick and the seat map are attributes the mode sets on the session. Give tests one way to read them: a module-level function in `modes/cats.py`, such as `cats_state(session) -> CatsState`, and one that maps a player id to its seat.
- The shared `session.game` stays the session's shell (players, `start_game`, `turn_manager`). Nothing Cats reads its zones.

Every move goes through `cats_core.apply`, and nothing else changes the Cats state:

1. **A person's request** (`handle_action`). `CATS_PLAY_CARD` maps to `Action(PLAY, seat, card=card_id)`. `CATS_CHOOSE_PILE` maps to `Action(CLAIM_PILE, seat, pile=...)`: the client sends `pile_territory`, `pile_nap` or `pile_snack` (`useCatsGame.ts:106-110`), so strip the `pile_` prefix. A name that is not a pile is refused with its own reason.
   - A request from the seat that does not owe the move is refused before the core is asked, in words a player says ("Wait for the bot's card."). The core's own wording here names a seat number (`cats_core.py:642-643`), which is not for players.
   - Otherwise the core's `check` reason is the answer, word for word, and nothing changes: no log line, no frame, no broadcast.
   - A taken move writes its log lines, then the bot plays until the person owes the next move or the game is over. The frame is recorded, every seat gets the new state, and the answer is `(True, ...)`.
   - Apply and drive without an `await` between reading the state and storing the new one, so two quick requests cannot interleave.
2. **A bot seat's move.** Ask that seat's legacy bot for an action on the core state (next section) and `apply` it. A bot action the core refuses is a bug: raise, do not skip.
3. **A claim with one legal pile** never reaches anyone: the core makes it inside the `apply` that resolved the trick, and its `Claimed` event names the reason (`cats_core.py:937-967`).
4. **The game's end.** Once `to_move` is `None`, mark the loser on the shared players (`has_lost = True`; nobody in a draw), then call `session.finish_match()`. That releases every wait and sets `winner_id` from `game.get_winner()` (`session.py:447-466`, `game.py:1058-1068`), as `finalize_game` does today (`cats.py:995-1005`). `get_client_state` calls `finish_match` itself when `game.is_game_over()` (`session.py:503-504`), so the loser must be marked before any state is built.
5. **Bot against bot** (`run_game_loop`, `/bot-game`'s Watch). Apply bot actions until the game is over, record one `CATS_ROUND_END` frame per round with `data.round_number` (as `modes/cats.py:112-117` does), broadcast, and sleep `spectator_delay_ms` between rounds. The no-progress guard (`:100-110`) goes: every `apply` moves the game.
6. **Human against bot** `run_game_loop` sends the first state and returns, as today (`:123-130`). `setup_game` plays the bot's round-1 Pounce, as `_maybe_play_ai_pounce` does today.

What the client is sent (`client_fields`, for `viewer_id`):

- **`cats`, the shape `useCatsGame.ts:27-86` reads, every key kept:** `round_number`, `phase`, `lead_player`, `current_trick` (`pounce_card`, `counter_card`, `winner`, `installed_rule`), `player` and `opponent` (`hand`, `hand_size`, `piles` with the four short names, `commander`), `game_over`, and `final_scores` when it is over.
  - `phase`: `POUNCE` is `"pounce"`, `COUNTER` is `"counter_pounce"`, `CLAIM` is `"claim"`. A finished game sends `"pounce"` with `game_over` true, as today.
  - `installed_rule`: the Pounce card's Category, or `"Sleek"` for a Pounce with none. It stays a Category, as the client's type says. The rule that decided goes in `last_trick`.
  - `game_over` is true once the core's phase is `OVER` or the session is finished (a concede).
  - `final_scores` is each seat's `cats_core.score`: territory, nap, snack, attention and total. Send `bonus` beside them; the client ignores the extra key.
  - **A card** is `id`, `name`, `value`, `category`, `card_type` (from the spec's kind: Cat, Mood, Snack, Trinket, Commander), `text` (the definition's rendered rules text), `tapped` (always false), and two new keys: `flavor` (the definition's `flavor`) and `sneaky` (`CardSpec.sneaky`, None for a card that is not Sneaky).
  - **The opponent's hand** is `hand_size` and one placeholder per card, as today (`modes/cats.py:470-478`), but with an id that names nothing, such as `"hidden-0"`. Today the placeholder carries the real id. A card in the viewer's seat's `known` (`cats_core.py:369`) is sent whole.
  - The viewer `None` (a Watch spectator) sees seat 0 as `"me"`, as today (`:426-429`).
- **`mode_state.last_trick`**: None before the first trick. After it, from the last `TrickResolved` (`cats_core.py:458-469`) and the `Claimed` that followed:
  - `round`;
  - `pounce` and `counter`, each `{"seat": "me" | "opponent", "card": <card>}` or None (a seat with no card);
  - `rule` and `set_by`; `values` (Pounce's first; the hidden values under Sneaky, which PLAN §3.6 makes public per printing); `tie`;
  - `winner` (`"me"`, `"opponent"` or None) and `forfeit`;
  - `pile`, `points` and `forced`, None until the claim is made.

  It keeps the last trick until the next one resolves. Seats are relative to the viewer, as everywhere in the payload.
- **`player_fields`** (`base.py:384-398`) may set each seat's `hand_size` and `library_size`, which the shared state would send as 0. The client does not read them; set them so the top-level numbers are true.

The log (PLAN §3.2 rule 7; SRV-2's `GameLogEntry` fields):

- One function in `modes/cats.py`, `log_line(session, event) -> GameLogEntry | None`, holds one template per core event type. The mode calls it for every event each `apply` returns, in order, and appends what it returns to `session._game_log`. The session's own drain (`session.py:717-726`) never sees core events.
- `turn` is the round, not the shared turn manager's 0.
- Each line is an icon key, at most 8 words, with its number in `amount` or in the text, never both. Seats are named by `session.player_names`, since one log serves both seats.
- No line names a card the other seat cannot see: a draw gives its count, never its cards, and a peek says whose hand was seen, not what was in it.
- Icon keys: use the kit's where one fits (`play`, `draw`, `turn`). Name the new ones in your report for CATS-8, which maps them (for example `trick`, `claim`, `score`, `attention`, `peek`, `shuffle`).
- Today's `_log` lines ("played X (pounce)", "won the trick", "claimed trick into pile_nap", `:392-402`) go.

## The legacy bot on the core

`src/ai/cats_adapter.py` keeps its three tiers and its algorithm: Easy random; Medium highest Value unless the Pounce is Scrappy, piles in the order Snack, Nap, Territory, Attention; Hard its one-trick lookahead over the opponent's real hand, with its constants. It is frozen as it plays, the hidden-hand read included: CATS-7's bar measures against it and the twin positions catch it (PUZ-cats report, proof 7). CATS-10 deletes it.

- **One entry:** `CatsAIAdapter(difficulty)` with a `seat` (0 or 1) and `choose(state: CatsState) -> cats_core.Action` for the seat to move. It returns a play at a Pounce or Counter and a claim at a claim decision, choosing among `cats_core.legal_actions(state)`. CATS-7's legacy rung wraps this method; keep its name and signature.
- **Its readers read the core:**
  - `_installed_rule_name` (`:169-208`) reads the Pounce spec's Category;
  - `_card_value`, `_card_category`, `_card_type_label` and `_card_name` (`:241-321`, `:539-549`) read `state.spec(card_id)`;
  - `_pile_size` and `_is_pile_full` (`:338-383`) read the seat's pile and `cats_core.cap`;
  - `_hand_card_ids` and `_opponent_id` (`:385-417`, `:323-336`) read `state.seats`;
  - `_has_wired_setup` (`:732-740`) becomes "the card has effects".
- **Its trick simulation** (`_resolve_simulated_winner`, `:551-628`) plays the hypothetical trick through `cats_core.apply` on the frozen state: its own card, then (when it Pounces) the opponent's card, which Hard takes from the opponent's real hand. It reads the winner off the `TrickResolved` event. The state is frozen, so nothing is patched and put back (today `:616-626` does that).
- **Deleted:** the old public methods `choose_card`, `choose_pile`, `choose_activations`, `mulligan_decision` (`:87-166`) once nothing calls them; the activation code (`:426-429`, `:472-484`, `:862-914`); the "Shape 1/2/3" fallbacks (`:181-207`); and the module docstring's contract for the deleted `CatsTurnManager` (`:8-22`).
- **What follows from reading the core is reported, not undone.** Its pile names now match, so Medium's pile order works where today every free claim goes to Territory (`cats.md` §3 items 1 and 6). Its simulation now uses the core's rules: Moods as Counter and Trinket forfeits.

## Change

Do the steps in this order. Commit each green step on its own.

### Step 0. Record the base and reproduce

At your base:

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py tests/cards/cats tests/ai/cats tests/server/test_client_state_snapshots.py tests/server/test_concede.py tests/server/test_match_config.py` passes; keep the output.
2. Record the Cats client state: `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.base.json`.
3. `ruff check --select F --output-format concise` on every file you will edit, and keep the counts. At `aeefe21f6`, one file at a time:
   - `src/server/modes/cats.py` 8, `src/server/routes/bot_game.py` 1, `src/server/routes/match.py` 3 (none in your branch), `src/engine/cats.py` 3, `src/ai/cats_adapter.py` 2, `scripts/play/cats_tournament.py` 0;
   - `scrappy_cats.py` 5, `snacks.py` 5, `sneaky_cats.py` 5, `fluffy_cats.py` 1, `moods.py` 1, `sleek_cats.py` 1, `trinkets.py` 1, `commanders.py` 0, `CATS/__init__.py` 0;
   - `tests/test_cats_engine_patches.py` 14, `test_cats_smoke.py` 8, `test_cats_p1p2_mechanics.py` 4, `test_cats_p1_punchlist.py` 2, `test_cats_first_set.py` 1, `test_cats_trick_setup.py` 1, `test_cats_server_smoke.py` 1, and 0 in each other `tests/test_cats_*.py`.
4. Reproduce each open item ("Open items" below) and keep the output.

### Step 1. The legacy bot reads the core

Add `choose(state)` and the core readers to `cats_adapter.py`, beside the old methods, which the old server still calls. Add `tests/test_cats_legacy_bot.py`:

- each tier plays 50 seeded games on the core to the end, both seats, every choice legal;
- Hard still reads the opponent's hand: its estimate of the opponent's plays (`_estimate_opponent_likely_plays`, `:770-784`) is that hand's cards. If you can, also keep two core states that differ only in the hidden hand where Hard's choice differs (PUZ-cats' twins did this on the old engine, its report's proof 7). This pins the read for CATS-7's bar;
- Medium claims Snack when all three piles are offered, and Nap when Snack is not.

Commit.

### Step 2. The server on the core

`modes/cats.py` as "The server on the core" says, with `match.py`'s and `bot_game.py`'s Cats branches:

- `match.py:644-686` keeps its deck choice. It records each seat's key in `session.deck_id_by_player`, as the SCP branch does (`:626-642`), and its cards in `session.deck_card_defs_by_player`, as today. It calls no Cats engine.
- `bot_game.py:378-405` does the same for the two bot seats.
- `bot_game.py`'s `_turns_played` (`:111-120`) reads the core's round, capped at `cats_core.ROUNDS`.
- The unused `generate_id` import (`:11`) goes.
- The server reads the old engine nowhere.

Move the server-level tests onto the core in the same commit. Each reads the session through the mode's accessor or through `get_client_state`, never through `state.cats_*` attributes:

- `tests/test_cats_softlock.py`: `_play_game`, `_human_action` and the digest;
- `tests/test_cats_server_smoke.py`;
- `tests/test_cats_bot_game.py`;
- `tests/test_cats_draws.py::test_200_human_vs_bot_games_replay_identically_in_one_process`.

Write the new tests of "Proofs" items 2 and 3. Commit.

### Step 3. Delete the old engine

1. **Grep first**, in the HEAD tree, for each name you delete: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests data`. Expected callers outside your files at `aeefe21f6`:
   - `tests/ai/cats/puzzle_setup.py` and `test_puzzles.py`: CATS-6's; listed under "Tests your change flips";
   - `tests/server/snapshot_recorder.py:820`: T4's; your patch;
   - the `see src/engine/cats.py` comments in `src/engine/types.py` (`:644`, `:861`, `:933`): no unit edits that file;
   - `frontend/src/draft/cats.ts:22` and `src/cards/cats/__init__.py:4`: CATS-9's comment lines.

   Any other hit stops that deletion; report it.
2. **`src/engine/cats.py`** keeps only the engine-level `CatsModeAdapter` (`:1165-1207`), with a module docstring saying what it is for: the shared `Game` a Cats session holds, imported by `mode_adapter.py:873-875`. Everything else goes:
   - the constants and rule callables;
   - `setup_cats_player` with its RNG (`:282-284`), `_draw_one` (`:411-413`) and `_refill_hand_if_empty` (`:833-835`);
   - the interceptor dispatch (`_dispatch_interceptors` `:356`, `_process_cats_effect_events` `:433`, `_run_setup_on_pile_entry` `:508`, `_query_pile_score` `:907`);
   - the round functions, `finalize_game`;
   - the five `make_*_card` builders (`:1029-1162`).
3. **The cards as data.**
   - Each card file declares its cards as `cats_core.CardSpec` values, with flavor and rarity. One builder in a new module of `src/cards/cats/CATS/` turns a spec into the `CardDefinition` that the decks, the deckbuilder pool (`src/server/services/game_registry.py:25-29`, `:240-245`, `:373-375`) and the wiki read.
   - The builder sets what `spec_of` reads (`cats_core.py:213-228`: the types, `cats_value`, `cats_category`, `cats_sneaky_value`, `cats_attaches_to`, `cats_effects`), so `spec_of(definition) == spec`. It keeps today's `characteristics` (subtypes, power and toughness equal to the Value), `rarity` and `domain`. It may call `with_effects` for `text` and `flavor`.
   - Each file keeps its module-level names (`THE_MAGNIFICENT_BARTHOLOMEW` and the rest), which `decks.py:48-120` imports, and its list (`SLEEK_CATS` and the rest).
   - Deleted:
     - every `*_setup` function: `commanders.py` 5, `sleek_cats.py` 5, `fluffy_cats.py` 5, `scrappy_cats.py` 4, `sneaky_cats.py` 3, `snacks.py` 4, `trinkets.py` 6, 32 in all;
     - the trigger builders `_on_win_trigger`, `_on_lose_trigger`, `_on_enter_pile_trigger` (`sleek_cats.py:31-110`), `_on_round_start_trigger`, `_on_round_end_trigger`, `_on_pile_cap_trigger` (`fluffy_cats.py:35-108`), `_pile_score_mod` and `_on_claim_trinket_pile` (`trinkets.py:34-97`);
     - the Mood rule functions and their helpers (`moods.py:35-140`) and `_mood_setup_factory` (`:143`), which gives the other 8 of the 40 setups;
     - each file's `from src.engine import (...)` block and `from src.engine.cats import make_*_card`;
     - `setup_interceptors` (left None) and `cats_mood_rule` on every card.
4. **The legacy bot's old-state code** goes (step 1's list).
5. **`scripts/play/cats_tournament.py`** goes.
6. **The old-engine tests**, by file. For every id you delete, the report names the core test that covers its behavior, or says it tested only deleted code:

   | File | What happens |
   |---|---|
   | `test_cats_engine_patches.py`, `test_cats_p1_punchlist.py`, `test_cats_p1p2_mechanics.py`, `test_cats_trick_setup.py` | deleted: they drive the interceptor path (the core's rule and card tests cover the behaviors: `tests/test_cats_core.py` and `tests/cards/cats/`) |
   | `test_cats_smoke.py` | the old scoring, finalize and rule-callable tests deleted (core tests cover them); `test_cats_mode_adapter_registered` kept; the legacy-bot tests moved to `choose` |
   | `test_cats_first_set.py` | `test_cats_first_set_effect_coverage` deleted (the row); `test_cats_first_set_full_game` moved to the core or deleted for the core's property test; `test_cats_first_set_card_structure` (`:206-249`) now asserts that each Mood holds a `CounterRule` effect and each Commander has effects, where it asserted `cats_mood_rule` and `setup_interceptors` |
   | `test_cats_decks.py` | `test_tournament_runner_produces_results` deleted with the tournament; `test_deck_plays_complete_game` plays each deck on the core; `test_all_decks_legal` kept |
   | `test_cats_draws.py` | `test_every_draw_the_engine_returns_has_drawn` deleted (it tested the old engine's draw key, `cats.py:433-457`); the replay test kept on the core |
   | `test_cats_softlock.py` | the server-level tests kept on the core; the two engine-level ones (`test_end_round_refills_one_empty_hand_while_the_other_holds_cards`, `test_player_with_no_card_at_all_loses_each_remaining_trick`) deleted for the core's `test_an_empty_hand_refills_to_5_while_the_other_hand_keeps_its_cards` and `test_a_seat_with_no_card_at_all_loses_every_trick_left_and_no_card_moves` |

7. `tests/cards/cats` and `tests/test_cats_core.py` pass unchanged (188 tests), the census among them. Commit; one commit per family (engine, cards, bot, tournament, tests) is easiest to review.

### Step 4. The recording patch

Write the replacement of the recorder's Cats hooks as a patch against `tests/server/snapshot_recorder.py` at your base:

- `_hand_ids`' Cats case (`:221-224`) and `_cats_candidates` (`:405-414`) read the human's hand ids and whether it owes a claim from `session.get_client_state(human).cats`;
- the three constructed Cats points (`:784-845`) and their row in `CONSTRUCTED` (`:929-933`) go. They exercised branches of the old serializer that no longer exist, and the seeded game reaches the end, which shows `final_scores`.

Apply it to a scratch copy of the recorder, never to the file in your worktree, and record with that copy ("Recordings"). Put the patch in your report as a fenced `diff` block, and name each function it changes. T4 edits the same file this wave: it adds a Finance point to `CONSTRUCTED`, a cap per mode, and an end guard that asserts the fresh Cats recording holds an `end` snapshot (T4's brief, step 3). So the integration may apply your hunks by hand, and your patched recording must reach game over and hold that `end` snapshot.

## Open items the planner gave this unit

Reproduce each at the base first and keep the output.

1. **A pile the server does not offer can be claimed** (§4.9 item 3, PUZ-cats; §3.1 Cats row).
   - Reproduce through the wire: a seeded human-against-bot match where the human wins a trick, not with its own Snack, while its Snack pile holds 4 cards and another pile has room; send `CATS_CHOOSE_PILE` with `pile_snack`. At `aeefe21f6` the answer is `(True, "Action accepted")` and the human's `cats.player.piles.snack` goes from 4 cards to 6 (`modes/cats.py:196-214`, `cats.py:766-775`).
   - Regression test, `tests/test_cats_server_refusals.py`, written against the wire alone (`create_match`, `handle_action`, `get_client_state`), so it runs at the base and at your head. Its scripted human reads hand ids and pile sizes from `state.cats`, claims Snack on its first two free claims, and searches seeds until such a trick comes. At your head the claim is refused with a reason that names Snack, and the payload is unchanged. Also refused: a pile name that is not a pile, and `pile_attention` while another pile has room.
   - It fails at the base and passes at your head. Show both runs (PLAN §4.2, "A test that fails at the base").
2. **The Cats card setups, trigger builders and Mood functions die with the interceptor path** (§4.10 item 5, CATS-4).
   - Reproduce: at `aeefe21f6`, `git grep -n -E "^def [a-z_]+_setup\(|_mood_setup_factory" -- src/cards/cats/CATS | wc -l` prints 41: 32 setup functions (`commanders.py` 5, `fluffy_cats.py` 5, `scrappy_cats.py` 4, `sleek_cats.py` 5, `snacks.py` 4, `sneaky_cats.py` 3, `trinkets.py` 6) and the Mood factory with its 8 calls. `git grep -n -E "_on_(win|lose|enter_pile|round_start|round_end|pile_cap)_trigger|_pile_score_mod|_on_claim_trinket_pile|cats_mood_rule|rule_fn=" -- src/cards/cats/CATS` lists the builders, their uses and the Mood rules.
   - Proof: at your head both greps find nothing. `test_cats_first_set_effect_coverage` is gone.
3. **`cats.py` builds its own `random.Random`** (§4.10 item 6, ENG-RNG).
   - Reproduce: `cats.py:282-284`, `:411-413` and `:833-835` fall back to the global `random` when `rng_seed` is unset.
   - At your head they are deleted. The core's seed is one draw from `_get_rng(session.game.state)`.
   - Proof: `git grep -n "random" -- src/engine/cats.py src/server/modes/cats.py` finds no call. Two runs of one seeded match in subprocesses under `PYTHONHASHSEED` 1 and 2 give the same id-free digest of every client state. A test that seeds `rng_seed` and nothing else replays its game.
4. **Ruff F401 in `bot_game.py`** (§4.10 item 111, YGO-3). Reproduce: `ruff check --select F src/server/routes/bot_game.py` reports `generate_id` unused at `:11`. At your head, 0.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **The Cats tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py tests/cards/cats` passes, twice, with the same outcomes. `tests/cards/cats` and `tests/test_cats_core.py` keep their 188 ids, all passing.
2. **Each regression test bites.** Item 1's test fails at the base and passes at your head. Show both runs, the base one by reversing only your source files (`git diff <base>..HEAD -- src scripts | git apply -R`, run, `git checkout -- <those files>`).
3. **The server on the core**, as tests in `tests/test_cats_*.py`:
   - **CATS-1's 200 games on the core:** `test_200_human_vs_bot_games_reach_round_9` passes. Every game reaches the end after round 9, and each round claimed a trick or forfeited one.
   - **`last_trick` after an AI-won round:** after a trick the bot won, the human's `mode_state.last_trick` names both cards with `"me"` and `"opponent"`, the rule and what set it, the values, `winner: "opponent"`, and the pile and points of the bot's claim. A second test checks a Sneaky trick's values are the hidden ones, and a third a Countered Mood's `set_by`.
   - **A forced claim:** a human win with its own Snack makes no claim decision. The next state is the next round, and `last_trick.forced` and a log line give the reason.
   - **The log:** over a whole seeded game, every line `fits_log_line` (`base.py:63-65`), none holds its `amount` in its text, and none names a card in the other seat's hand or a card drawn. Every core event type that occurred has a line, or is listed in the test as having none.
   - **Hidden cards:** in every client state of a whole seeded game, no id of a card in the viewer's opponent's hand that the viewer does not know appears anywhere in that viewer's payload, the log included. After a human's Mister Whiskers wins, the cards it saw are sent face up while they stay in that hand.
   - **The payload's shape:** each `cats` key and value type `useCatsGame.ts:27-86` declares is present on every state of a whole game, and each visible card has `flavor` and `sneaky`.
   - **The answer:** a request from the seat that does not owe the move is refused with a reason that names no seat number. A refused request leaves `get_client_state` equal before and after, ids and all.
   - **The game's end:** the session finishes with the core's winner as `winner_id`, or none on a draw, and `cats.final_scores` equals `cats_core.score`.
4. **`/bot-game` Cats reaches round 9:** `tests/test_cats_bot_game.py::test_watch_bot_plays_nine_rounds_and_names_the_result` passes on the core: 9 `CATS_ROUND_END` frames plus the start frame, and a winner or a draw.
5. **The other server tests that meet Cats** pass unchanged: `tests/server/test_concede.py` (its `[cats]` case), `tests/server/test_match_config.py::test_a_cats_ultra_request_starts_no_agent`.
6. **Deletions.**
   - Step 3's greps at your head find nothing outside the expected hits it lists.
   - `wc -l src/engine/cats.py` and the file's names: only the engine-level adapter.
   - `git grep -n -E "^def [a-z_]+_setup\(|_mood_setup_factory" -- src/cards/cats/CATS` finds nothing (the row's proof).
   - `python3 -c "from src.cards.cats.CATS import ALL_CARDS; print(len(ALL_CARDS), sum(c.setup_interceptors is not None for c in ALL_CARDS))"` prints `56 0`.
   - The cards did not change: `<scratch>/specs.py` dumps, for every card of `ALL_CARDS` and every deck of `CATS_DECKS` in order, the card's `spec_of`, `text`, `flavor`, `rarity`, `domain` and `characteristics` (types, subtypes, power, toughness) to JSON. Run it at the base and at your head; `cmp` of the two files prints nothing.
7. **Purity, unchanged:** `tests/test_cats_core.py::test_the_core_runs_without_the_engine_package_and_never_loads_the_interceptor_engine` passes.
8. **Lint.** `ruff check --select F --output-format concise` on each file you changed reports no more than step 0's count, none in a new file, and 0 in `bot_game.py`.
9. **`ci_quick.sh cats`.** `scripts/ci_quick.sh --base <wave-4 base> cats` escalates to the full suite, because `match.py` is shared. It cannot exit 0 while the base's failures stand (PLAN §4.2, "Proof words"). Give its plan line (`--plan`) and show the full run green by suite_diff (proof 12).
10. **The server imports:** `python3 -c "import src.server.main"` exits 0.
11. **The recording**, as "Recordings" says.
12. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`. Then run `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --deleted <each test file you deleted> --direct <base_direct.txt> <after_direct.txt>`. The run's prompt names the base files, made at the wave-4 base. Each difference must be one of these:
    - your new ids, all passed;
    - ids you deleted inside kept files, each listed with its covering test;
    - the ids under "Tests your change flips";
    - anything else, named with its cause.

    Rerun each differing id twice at the base and twice at your head. One that changes between runs of one commit is flaky, is listed, and does not count.

## Tests your change flips

Files you do not own. Name each id in your report with the cause and what it should hold; do not edit them:

- `tests/ai/cats/test_puzzles.py`, every id. The loader imports the deleted engine and `CatsModeAdapter._available_piles` (`puzzle_setup.py:26-43`, `test_puzzles.py:17`), so the file fails to import. CATS-6 moves the loader onto the core in this wave, and the integration reruns it on the merged head.
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[cats]`. It changes on purpose: the game is another game. The recorder's Cats hooks also break, so at your head the test fails in the recorder. The integration applies your step-4 patch, then re-records.

## What must not change

- The rules: `src/engine/cats_core.py` is not edited, and CATS-4's 188 tests pass unchanged.
- Every card's name, rules text, flavor, Value, Category, Sneaky value, Trinket pile, effects, rarity and domain (proof 6's spec dump). The six decks (`decks.py` is not edited).
- The deckbuilder's Cats pool: 56 cards with `cats_value` and `cats_category` (`game_registry.py:240-245`).
- The keys and value types of the `cats` payload that `useCatsGame.ts` reads, and the two requests the client sends. No client file changes.
- How the other nine modes play and what they send. Their recordings do not change.
- The Ultra mapping (`modes/cats.py:37-46`): Ultra plays the Hard logic and starts no agent (`tests/server/test_match_config.py`).

## Recordings

`tests/server/test_client_state_snapshots.py` compares the Cats client state at every decision point of one seeded game with `tests/fixtures/client_state/cats.json.gz`. This unit replaces the game that recording plays: another engine, another deal, other ids. So the comparison is not a diff of paths. Instead:

1. Record at your head with your scratch copy of the recorder (step 4), twice, into `<scratch>/cats.after.json` and `<scratch>/cats.after2.json`. The two are byte-identical.
2. Record once more under `PYTHONHASHSEED=1` and once under `2`. The id-free recordings are equal.
3. Report the recording's snapshot count, the round it ends in, the winner, and the first point at which `last_trick` is filled. Check with a script over every snapshot that: no opponent-hand card's id appears in either viewer's payload; every log line fits; each `cats` key the client reads is present.
4. Do not commit a recording. List `test_client_state_matches_recording[cats]` as changed on purpose. The wave's integration applies your patch to the recorder and re-records Cats once on the merged head (PLAN §4.2).

T4 is looking at why the Cats recording plays differently on the Linux suite box from snapshot 3. Its row says this unit's switch replaces the game that recording plays. If you see a cause in the Cats code (a set's order, a dict's order, a global draw), name it in your report.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base or planted-fault run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source. Keep no compatibility layer for the old engine: nothing reads `state.cats_*` attributes after this unit.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process.
- **Bugs.** A real bug you fix gets a regression test, shown failing at the base and passing at your head (`CLAUDE.md`).
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names it. Report it.
- **A tool names no generated path** (PLAN §4.2). A comment or doc line you write names only tracked paths.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed; files deleted.
- Each proof: the command and the last lines of its output.
- Step 0's reproductions, and item 1's regression test failing at the base and passing at your head.
- How the session holds the game: the attribute names, the accessor functions, the seed's source.
- The payload as built: the `cats` keys (old and new), `mode_state.last_trick` with an example from the recording, and the log templates with an example line each and their icon keys.
- The legacy bot's entry as built (`choose`'s signature), and each behavior that changed by reading the core, with an example.
- Every test id added, deleted (with the covering core test or "tested deleted code only") and changed, with the reason.
- The recorder patch (a fenced `diff` block) and the recording facts of "Recordings".
- The Cats members of `src/engine/types.py` that nothing uses any more (for PLAN §7's list). Expected: the 12 `EventType.CATS_*` members (`types.py:649-660`) and the 4 `ZoneType.CATS_PILE_*` (`:934-937`). Check each with a grep.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each. Include: stale comments naming `src/engine/cats.py` in `frontend/src/draft/cats.ts:22` and `src/cards/cats/__init__.py:4` (CATS-9); `ARCHITECTURE.md:7` ("The games share one event-driven engine core") if it is now false for Cats; the core's player-facing wording that names a seat number (`cats_core.py:642-643`); anything CATS-6's port or CATS-7's legacy rung needs from the server.
