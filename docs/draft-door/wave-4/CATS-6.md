# CATS-6: The Cats port, its ladder registry and the Regular bot

Wave 4. Needs CATS-4 (the pure core, wave 3), CORE-3 (the planner, `GamePort.facts` and the facts-only digest, wave 3) and PUZ-cats (the puzzle file, wave 2), all merged. Runs beside CATS-5 (the server on the core), whose files are disjoint from this unit's. Later units that build on it: CATS-7 (wave 5, the Hard bot: 32 worlds with Regular rollouts, on this port; it adds the `legacy` and `hard` rungs), CATS-10 (wave 6, the swap, which seats this unit's Regular in the server). Plan: `docs/draft-door/PLAN.md` §4.7 row CATS-6, §1.3, §1.7 (the Cats row), §1.10, §4.10 item 8. Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`).

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well. Today's Cats bot is the legacy adapter. Its Medium Pounces its highest card even when that sets "lowest wins", overpays as Counter, and sends every free claim to Territory. Its Hard reads the person's hidden hand (`cats.md` §3, `cats.play.md` lines 151-161). PLAN §1.7 gives Cats a Regular bot: the priorities of `cats.md` §2 with the exact pile table, computed on the core's rules (not hard-coded), from what the seat can see. This unit builds the port that every Cats bot uses (PLAN §1.3), the ladder registry that measures it (§1.10), and that Regular bot. It also moves the puzzle loader onto the core, so the PUZ-cats positions are judged under the rules the game now has.

What a caller sees when it is done:

- **`src/ai/cats/port.py`**: the `GamePort` for Cats over `src/engine/cats_core.py`.
  - The port gives the decision (Pounce is `main`, Counter is `respond`, claim is `choice`), the legal actions with the disabled ones and their reasons, `apply`, and the seat's view.
  - It gives the outcome, each seat's public list, a `redeal` that deals everything hidden from a seat again, and `facts` (the whole position as JSON values).
  - CATS-7's planner and CATS-10's server use it as it is.
- **`src/ai/cats/bot.py`**: `Bot(seat, "regular", rng)` with `decide(game, decision, port) -> Action`, the call `bench.play_port` makes. It reads only what the seat may see, so two games the seat cannot tell apart get the same choice.
- **`src/ai/cats/registry.py`**: Cats on the ladder. `python3 scripts/ladder.py run --game cats --a regular --b random` works. CATS-7 adds `legacy` and `hard`.
- **The puzzle file runs on the core.** `tests/ai/cats/puzzle_setup.py` builds each of PUZ-cats' 21 positions as a core state, from the YAML alone. Its hidden cards are dealt from the position's seed. The test checks that the Regular bot passes every blunder position.
- **`src/engine/cats_core.py` has one public function that decides a trick** from the two cards and the numbers the rule reads. The core's own `apply` calls it, so the bot and the game share one copy of the rule. No rule changes.
- No player sees anything different this wave. The server keeps its bot until CATS-10.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.2 (the package layout), §1.3 (the interface, `redeal`, `facts`, the per-port fork and redeal tests), §1.4 (the planner CATS-7 will run on this port: a world comes only from `fork_for_seat`), §1.7 (the Cats row), §1.10 (the ladder and the bar; criterion 4 is the puzzle file).
  - §2.1 (the proof rule).
  - §4.2: "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files".
  - §4.3 (the `src/ai/core/*` row: ports read it, and a port that needs a wider core type says so in its report).
  - §4.7 rows CATS-5 to CATS-10.
  - §4.9's decision "A core off the shared engine converts to JSON values".
  - §4.10 items 1 to 3 (the digest, replays by `Action.id`, the Duel fixture) and item 8.
  - §5 (the rows on fork cost, replays and search worlds).
- `docs/draft-door/games/cats.md`: §2 "How it is played well" (lines 21-73; every rule there was written for the old engine; line 73 says why the lines must be recomputed from the effect table), §4 "A bot for this game" (lines 109-141), §7 units 10 and 11 (lines 289-296).
- `docs/draft-door/games/cats.play.md`: "What the bot did that a person would find stupid or unfair" (lines 151-161).
- `docs/draft-door/wave-2/PUZ-schema.md`, whole (226 lines): above all "How a bot passes a position" (lines 125-127), the loader (lines 140-182), the test (lines 184-198), "How a consuming bot unit uses the file" (lines 211-215).
- `docs/draft-door/wave-2/PUZ-cats.md` lines 40-100 (the Cats keys, the building steps and the positions' rules), and `wave-2/reports/PUZ-cats.md`, whole: proof 5 (lines 84-89, how each answer was checked), proof 6 (lines 91-99, the twins' hidden hands), proof 7 (lines 101-109, today's bots against the file), lines 153-164 (why each blunder answer holds).
- `wave-3/reports/CATS-4.md`: "The core's public API as built" (lines 250-289), "The rules as built" (lines 291-324), timing (lines 238-248), "Breaks for others" (lines 527-534).
- `wave-3/reports/CORE-3.md`: "The shapes as built" and "How the copies are counted"; the Duel fixture's port and registry ("The Duel fixture as built"); "Measured".
- `wave-2/reports/CORE-2.md`: "Caps, and the measurement behind them" (lines 34-47) and "The registry contract as built" (lines 48-70).
- The code at `aeefe21f6`:
  - `src/engine/cats_core.py`, whole (1,144 lines). Above all:
    - `to_move` (`:533-541`), `pile_cards` (`:583-586`), `claim_piles` (`:627-630`), `check` (`:636-662`), `legal_actions` (`:665-675`), `score` and `outcome` (`:710-740`), `apply` (`:808-818`);
    - `_decide_mood` (`:886-902`), `_decide` (`:905-930`), `_printed` (`:933-934`), `_resolve` (`:937-967`);
    - `new_game` (`:1044-1053`), `position` (`:1059-1116`), `to_json` (`:1119-1144`).
  - `src/ai/core/port.py` (the protocol and the frozen types, `:24-140`).
  - `src/ai/core/fork.py`: `fork`, `fork_for_seat`, `fork_world` (`:91-111`); `state_digest`, whose facts-only path is `:245-249`; `closure_census` (`:280-312`, which walks interceptors and so does not apply to a pure core).
  - `src/ai/core/bench.py`: the registry contract (the module docstring, `:1-79`), `Caps` (`:96-99`), `RandomLegal` (`:135-146`), `play_port` (`:153-179`).
  - `src/ai/core/seeds.py` (`seed_for`, `bot_rng`).
  - `tests/ai/core/duel.py`: `DuelPort` (`:212-292`) and `DuelRegistry` (`:333-376`), the model for a port-driven registry. `src/ai/scp/registry.py` is the model for a legacy rung.
  - `tests/ai/cats/puzzle_setup.py`, whole (417 lines); `tests/ai/cats/test_puzzles.py`, whole; `tests/ai/cats/puzzles.yaml` lines 1-20 and each position you change.
  - `src/cards/cats/CATS/decks.py:510-517` (`CATS_DECKS`).

## Files you own

- New: `src/ai/cats/__init__.py`, `port.py`, `plans.py` (the Regular policy), `bot.py`, `registry.py`.
- `src/engine/cats_core.py`: only the change of step 1 (one public trick function, which the core calls). Added by this brief (see "Scope against the plan's row").
- `tests/ai/cats/puzzle_setup.py` and `tests/ai/cats/test_puzzles.py`, rewritten on the core.
- `tests/ai/cats/puzzles.yaml`, only as PUZ-schema's consuming-unit rule allows ("How a consuming bot unit uses the file"): a position is changed only with a reason from the notes or the rules, named in your report. Never to make the bot pass.
- New tests in `tests/ai/cats/`: `test_port.py`, `test_fork.py`, `test_redeal.py`, `test_bot.py`, `test_registry.py` (names yours; the folder gives them to Cats).
- Your report: `docs/draft-door/wave-4/reports/CATS-6.md`.

## Scope against the plan's row

- **`src/engine/cats_core.py`** is not in the row. No wave-4 unit owns it (CATS-5 is told not to edit it). The Regular bot must decide hypothetical tricks: each card in hand against each card the opponent may hold. The core has no public function for that: `_decide` takes the core's private working copy (`:905-930`). Calling `apply` on a hypothetical state costs about 19 µs a call (CATS-4's timing, p50), and a Pounce asks about a hundred such questions. That cannot meet the row's 50 µs median. So step 1 exposes the trick decision once, and the core and the bot both call it. It is the only edit to the core. The wave-4 checker confirmed this file is CATS-6's this wave (step 1 only); CATS-5 does not edit it. Every other public name of the core (`CardSpec`, `spec_of`, `with_effects`, `render_text`, `Action`, the events, `new_game`, `position`, `to_json`) keeps its signature, because CATS-5's card files and server use them in the same wave.
- **The fork test against a live server session** (PLAN §1.3: "a fork of a game held by a live server session with a pending human action succeeds and holds no reference to the session") cannot be written here. The server does not hold this port's game until CATS-10. In this wave CATS-5 holds a bare core state on the session. This unit tests instead that the port's game holds nothing but core data (proof 4). CATS-10, which hands the server's game to the bot, adds the session test.
- **The `legacy` rung** is not added here. The legacy bot reads the old engine at this unit's base, and CATS-5 points it at the core in the same wave. CATS-7 adds `legacy` (from CATS-5's `CatsAIAdapter.choose`) and `hard`.
- **§1.3's closure-cell check** walks interceptors (`fork.closure_census`), which a pure core has none of. Its purpose, that a copy shares nothing mutable with the original, is tested directly (proof 4).

## Do not touch

- Every server file, `src/engine/cats.py`, `src/ai/cats_adapter.py`, `src/cards/cats/**`, `scripts/play/cats_tournament.py`, `tests/test_cats_*.py` (CATS-5 this wave).
- `tests/cards/cats/*` and `tests/test_cats_core.py`: CATS-4's tests, which must pass unchanged after step 1.
- `src/ai/core/*` (SCP-6 and T4 this wave). If the port needs a wider core type, stop that part and say so in your report.
- `src/engine/types.py`, `src/engine/__init__.py`.
- The loader and the test must not import `src.engine.cats`, `src.engine.game`, `src.engine.types` or anything under `src.server`. CATS-5 deletes the old engine and changes the server mode in the same wave, so such an import breaks on the merged head.

## The port

`src/ai/cats/port.py`. Names below are yours unless the protocol fixes them.

- **The game object.** `GamePort` mutates a game in place (`apply`, `redeal`), and a `CatsState` is frozen. So the port's game is a small mutable holder (for example `CatsGame`) whose `state` is the current `CatsState`.
  - Keep it small, because every planner copy pickles it. CATS-4's states pickle at about 5.4 KB and fork through `fork.fork` in about 0.23 ms at p50 (measured by the brief writer at load average 64; a guess for CATS-7's budget, not a bar).
  - For the registry, carry per-seat play counts and a running digest string, not a growing event list. A `hashlib` object does not pickle; chain hex strings instead.
  - `state_digest(game, facts)` reads `game.state.zones`, finds none, and hashes the facts alone (`fork.py:245-249`). A holder whose `state` is a `CatsState` therefore digests through `facts`.
- **Seats** are `"p1"` (core seat 0) and `"p2"` (core seat 1), the names the puzzle file uses.
- **`decision(game)`**: `None` once `to_move` is `None`. Otherwise the seat and the kind: `POUNCE` is `main`, `COUNTER` is `respond`, `CLAIM` is `choice`.
- **`legal(game, d)`**:
  - At a Pounce or Counter, one `Action` per hand card, in hand order: `kind` `"play_card"`, `source` the card id, `label` the card's name.
  - At a claim, one per pile in `cats_core.PILES` order: `kind` `"choose_pile"`, `placement` `"pile_<pile>"` (the puzzle file's words). Each pile `claim_piles` does not offer carries the core's `check` reason as `disabled_reason`.
  - `id` is stable for the same action in the same position, for example `play:s0c07` and `claim:nap`.
  - `chance` is true for every Counter play and every claim: each can end a round, and a round's end refills hands from a hidden library. It is false for a Pounce, which only lays the card down. CATS-7's planner executes a line only up to its first chance action.
- **`apply(game, a)`**: maps to `cats_core.Action` and calls `cats_core.apply`. A refusal returns `Result(False, reason)` and leaves the game unchanged. A taken action stores the new state and returns the event type names.
- **`view(game, seat)`**: `View.of(seat, facts)` of what the seat may see:
  - the round, phase and lead; the trick's cards;
  - its own hand; both seats' piles, attached Trinkets, discards, marks, bonus and Commanders;
  - the hand and library sizes; the cards of the other hand this seat knows (`SeatState.known`).
  - Never the other hand beyond those, either library's order, or the core's `seed` and `rng`.
  - No id of a card the seat cannot see appears in the view. A core id names the seat and the deck index, and the decks are public, so an id names its card.
- **`known_lists(game)`**: each seat's public list, by card name, one per copy, from its `deck` specs.
- **`redeal(fork, seat, rng)`**: replaces the holder's state with one where everything hidden from `seat` is dealt again from `rng` alone.
  - Two pools: the other seat's hand cards that `seat` does not know, with that seat's library; and `seat`'s own library.
  - Each pool is sorted by (name, id) and shuffled with `rng`, then dealt back at the zones' sizes, as `fork.redeal_pools` does for the shared engine (`fork.py:114-143`). Known cards stay where they are.
  - The core's `seed` and `rng` are reseeded from `rng`, so the fork's later reshuffles are not the true game's.
  - The result depends only on the seat's view and `rng`.
- **`facts(game)`**: `cats_core.to_json(game.state)`, as PLAN §4.9 decided. Its card ids are deterministic and hold no uuid.
- **`outcome(game)`**: from `cats_core.outcome`: the winner's seat name or `None` for a draw. The cause names how it was settled (higher total, more Attention, or a draw). The turns are the rounds played.

## The Regular bot

`src/ai/cats/plans.py` holds the policy; `bot.py` wraps it as `Bot(seat, difficulty, rng)` with `decide(game, decision, port) -> Action`.

**Honest by construction.** The policy's only input is a value computed from the seat's view alone: either a frozen record of what the seat sees, or a "canonical world", the core state with every hidden card dealt in (name, id) order with no shuffle. Either way it is equal for every true state the seat cannot tell apart. Then nothing in `plans.py` can read the hidden hand or a library's order. Write the choice down in `plans.py`'s docstring. PUZ-cats' twin pair (proof 6 of its report) and proof 6 below test it.

**The decisions**, from `cats.md` §2, computed on the core's rules. Each rule cites the note line it comes from, and every constant is named in `plans.py`'s docstring.

- **"Beats":** whether one card beats another in a trick is the step-1 function's answer, read with the numbers the trick would see: each seat's pile cards and its hand size once both cards are played, and whether each seat plays Sneaky cards at printed Value. Never a rule written again in the bot. Moods as Counter, Sneaky values, Gary and Trinket forfeits all come from the core.
- **Counter** (`respond`; the Pounce is on the table):
  - The cards in hand that win the trick are the candidates. Play the one whose loss costs least (its keep value, below). Under Sleek that is a card that ties, since a tie goes to the Counter (lines 26-29).
  - A win that the core would force into the seat's own Snack holding 4 or more counts as a loss of points (line 43; PUZ position `cats-counter-with-the-non-snack-at-four`).
  - If no card wins, throw the card of least keep value. Among equals, prefer a card that draws when it loses (line 30).
- **Pounce** (`main`):
  - For each card in hand, take the share of the other seat's unseen cards, by copies, that would beat it as the Counter. The unseen cards are the other seat's public list minus every card of that list the seat has seen: in a pile, attached, discarded, played, or known in hand. Play the card beaten by the smallest share (lines 33-37: low Scrappy cards and Sneaky bluffs win this count on their own).
  - A Trinket Pounce forfeits, so it is beaten by every card.
  - A card whose win the core would force into the seat's own Snack holding 4 counts as beaten (line 43; the position `cats-snack-pounce-under-sleek`, from play-note line 160).
  - Ties go to the lower keep value. When every card is beaten by more than half, the round is a throwaway: play the card of least keep value.
- **Keep value:** how much a card is worth holding for a later Counter: the share of the other seat's public list it beats when that seat Pounces. Compute it once per deck pair and cache it by the two lists, never per decision.
- **Claim** (`choice`, offered only when two or more piles are legal):
  - For each legal pile: the points the claim adds now (the core's score after it, minus before), plus a fixed value per card the claim draws (named in the docstring), plus the expected best points of the claims still to come.
  - The number of later claims is spread binomially over the rounds left (p = ½). Later claims take the exact marginal pile values under this seat's caps (`cats_core.cap`) and pile scoring (lines 39-43). So a sure +6 now beats a possible +4 later.
  - The four PUZ claim positions are the check: Bartholomew into Nap; a first free claim into Snack; Nap when Snack is at 4; Territory's +7 on its third claim.

**Speed.** The row's bar is a median decision under 50 µs. For guidance (measured by the brief writer, not a bar): a crude version of this policy that asked the core's `apply` for each hypothetical trick took 93 to 118 µs at p50 and 3.2 to 3.6 ms at p95 at load average about 30. A decision with one legal action returns at once. Keep the per-decision work to the step-1 function and cached tables. Measure p50 and p95 per decision kind and report them: CATS-7's rollouts run this policy thousands of times per decision.

**How strong it must be.** The row's bar is a paired share of at least 95% against random-legal over 200 pairs. The brief writer asked whether this is the bar for Regular or criterion 3's number for Hard; the wave-4 checker decided it stands for Regular, as the row says, with the rules below (tune on run seeds 101-110, prove on run seed 1, report a miss with its numbers, never lower the bar). Measured by the brief writer with a throwaway script (scratch, not committed) over 200 pairs on the core, as `bench` pairs them:

| Policy | Paired share |
|---|---|
| Crude version of the policy above, the claim by immediate points | 0.909 |
| The same, with the binomial pile table | 0.922 |
| The same, but its Pounce read the hidden hand | 0.935 |

The losses were spread over all six decks (65 losses in 800 games, 5 to 17 per deck). So the bar is a stretch. Build the policy fully, then measure. Tune only on run seeds 101 to 110 (50 pairs each), never on run seed 1, which is the proof run. If the proof run lands below 0.95, report the number, its interval, the per-deck table, and ten lost games with why each was lost (the deal, or a choice the policy got wrong). Do not lower the bar; the coordinator decides.

## Change

Do the steps in this order. Commit each green step on its own.

### Step 0. Record the base and reproduce

At your base:

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/cats tests/test_cats_core.py tests/cards/cats tests/ai/core` passes; keep the output (144 puzzle tests, 188 core and card tests).
2. **The core's games, for step 1.** `<scratch>/core_digests.py` plays 504 seeded random-legal games on the core (the 36 ordered pairings of `CATS_DECKS`, 14 seeds each, as CATS-4's property test does). It writes the sha256 of each game's final `to_json` and of its event list to `<scratch>/core.base.json`.
3. `ruff check --select F --output-format concise` on each file you will edit; keep the counts. At `aeefe21f6`, all 0 (`cats_core.py`, `puzzle_setup.py`, `test_puzzles.py`).
4. Reproduce item 8 (below).

### Step 1. One public trick decision in the core

- Add to `cats_core.py` one public function that decides a trick. It takes the two cards' specs and the numbers the rule reads: each seat's pile cards, each seat's hand size when the trick resolves, and whether each seat plays Sneaky cards at printed Value (`_printed`).
- It returns what `TrickResolved` carries: the winner (the Pounce's seat, the Counter's, or no one), the rule, what set it, the values compared and the tie-break. It covers Trinket forfeits (`_resolve`, `:943-952`) as well as the Category and Counter-Mood rules (`_decide`, `_decide_mood`).
- `_resolve` calls it, so the core keeps one copy of the rule. Write its contract in its docstring.
- Proof that nothing changed: `tests/test_cats_core.py` and `tests/cards/cats` pass unchanged (188). Step 0's script at your head writes the same 504 digests (`cmp` prints nothing).
- The function's own test goes in `tests/ai/cats/test_port.py`, since `tests/test_cats_core.py` is CATS-5's this wave. On every trick of 100 seeded games, the function, given the state before the Counter's play and the two cards, names the winner that `apply` named.

Commit.

### Step 2. The port

`port.py` as "The port" says, with `tests/ai/cats/test_port.py`:

- `decision` and `legal` at each kind, the disabled piles with the core's reasons;
- `apply` refuses a disabled action with that reason and leaves `game.state` the same object;
- every `Action` is hashable and `json.dumps(dataclasses.asdict(a))` succeeds, and ids are stable across two builds of one position;
- `chance` as specified;
- `view` holds no id of an unseen card and no library order (two states that differ only in hidden cards give equal views);
- `facts` equals `to_json`;
- `outcome` on a finished game matches `cats_core.outcome`;
- a seeded random-legal game through the port in two subprocesses under `PYTHONHASHSEED` 1 and 2 gives one `state_digest(game, port.facts(game))` after every step (the replay test of PLAN §2.5).

Then `test_fork.py` and `test_redeal.py` (proofs 4 and 5). Commit.

### Step 3. The puzzle loader on the core

Rewrite `tests/ai/cats/puzzle_setup.py` to PUZ-schema's interface (`PUZZLES`, `load_positions`, `build`, `legal_now`, `matches`, `apply_now`, `seat_view`, `Built`), over the port and `cats_core.position`. `Built.game` is the port's game: say so in the docstring, since PUZ-schema says "a `src.engine.game.Game` in all ten".

1. `position(decks, round=turn, seats=..., seed=seed)`. `decks` are the two `CATS_DECKS[key]` pairs, with the Commander only where `players.pX.commander` is true (no position seats one today).
2. **Every card is named** (item 8). The loader works out each seat's deck rest as today: its cards minus those placed for it, by name and count, the other seat's pile cards included (`puzzle_setup.py:118-140`). It shuffles the rest with one `random.Random(seed)`, seat p1 then seat p2, the rest sorted by name first (`:163-167`). It deals the first `hand_random` of them after the listed hand and puts the others below the listed library cards (`:168-177`). It passes all of them by name to `position`, so no card is left unnamed, and `position` never falls back to deck order (`cats_core.py:1068`, `:1113`). The twins' hidden hands then match PUZ-cats' proof 6 exactly (proof 2).
3. The prelude through the port's `apply`, each step checked legal first, as `:196-212` do. A claim position must stand at a `choice` decision once the prelude has resolved its trick. On the core a claim with one legal pile is made at once, so such a position is refused like one whose winner played its own Snack (`_check_decision`, `:257-271`).
4. The invariants: `_check_history`'s one-card-from-each-deck rule (`:231-241`), and every card in exactly one place (hand, library, discard, trick, a pile, attached), as CATS-4's property test checks. Labels are read back by place: the i-th named hand card is `state.seats[s].hand[i]`, and so on.
5. `legal_now` is the port's enabled actions, normalized (PUZ-schema "The normalized action"; `kind` `play_card` and `choose_pile`, `placement` `pile_<pile>`). `apply_now` applies through the port and raises `PuzzleError` on a refusal. `seat_view` is the port's view, id-free.

Rewrite `test_puzzles.py` on it:

- `_hidden` (`:168-177`) reads the other hand and both libraries from the core state;
- `test_deterministic` (`:221-224`) passes `port.facts(game)` to `state_digest`;
- the import of `_ensure_zone` and `ZoneType` (`:17-18`) goes.

Checks 1 to 9 keep their meaning and their planted faults. Commit.

### Step 4. Do the positions still hold on the core?

CATS-4 read the 21 positions under the core's rules and found none whose answer moves, but did not run them (§4.10 item 8). Run them:

- `<scratch>/verify_answers.py` plays every choice of every position out on the core, as PUZ-cats' proof 5 did on the old engine (its report, lines 84-89):
  - for a Pounce, each card of the other seat's unseen list as the Counter, counting the names that beat each choice;
  - for a Counter, the fixed trick, and for the round-8 Counters (lines 26, 27, 30) the round-9 Pounces after it;
  - for a claim, the points each pile adds now and with one and two claims to come.
- For each position, report whether its `expect` and `avoid` still hold, with the counts.
- A position whose answer the core's rules moved is changed only as PUZ-schema allows: a reason from the rules or the notes, in your report, never to fit the bot. A position that no longer stands at its decision is fixed the same way, with the reason.

`cats-trinket-pounce-gives-the-trick-away` carries `after: [CATS-4]`. CATS-4 has landed; leave the key, which is a record. On the core the Hair Tie Pounce attaches and forfeits, so its `avoid` still matches a legal action (check 7). Commit only if a position changed.

### Step 5. The Regular bot and the registry

- `plans.py` and `bot.py` as "The Regular bot" says.
- `registry.py` to the contract of `bench.py:1-79`, modelled on `DuelRegistry` (`tests/ai/core/duel.py:333-376`):
  - `GAME = "cats"`.
  - `pairings()`: the 36 ordered pairings of `CATS_DECKS`, mirrors included, seat-0 deck first.
  - `deck_list(deck)`: the 30 names.
  - `BOTS`: `"random"` (`RandomLegal` with `bot_rng(seed)`) and `"regular"`. Factories return a function of the seat, as Duel's do.
  - `build_match`: the port's game from `cats_core.new_game` with the match seed.
  - `play`: `bench.play_port(game, PORT, bots, CAPS, meter, turn=lambda g: g.state.round)`.
  - `casts`: card names played per seat. `in_play`: card names in each seat's piles and attached at the end. `digest`: the running digest.
  - `CAPS`: `turns` is 14, ceil(1.5 × 9) rounds, so it never binds. `decisions` is 1.5 times the most bot calls in 600 random-legal games. Measure that and write it in the module docstring, as `duel.py`'s registry does.
- `tests/ai/cats/test_bot.py`:
  - Regular's every choice is legal over 50 seeded games, both seats;
  - the same seed gives the same choices;
  - two true states with one view get one choice: CORE-3's test (e) on Cats. For 50 mid-game states of seeded games at each decision kind, a `redeal` of the hidden cards with another seed gives the same `view` and the same Regular action;
  - each decision rule's position from `cats.md` §2, built with `cats_core.position`: cheapest winning Counter; a tie under Sleek; a throwaway that draws on its loss; a low Scrappy Pounce once the 0s are gone; never a Pounce that the own Snack at 4 would force; the claim table's four cases.
- `tests/ai/cats/test_registry.py`: `bench.run(registry, "regular", "random", 10)` has 0 errors, and its JSON is equal across two runs but for timing.
- In `test_puzzles.py` (or a new `test_bot_puzzles.py`): Regular passes every `blunder` position as PUZ-schema's "How a bot passes a position" says, the twin rule included. A test lists the `play_well` positions Regular passes and fails. It asserts nothing about them (90% of them is CATS-7's bar), but prints them for your report.

Commit.

## Open items the planner gave this unit

**Item 8 (§4.10): "No PUZ-cats position is known to move on the core; unnamed cards sit unshuffled" (CATS-4).** Reproduce both halves at the base:

1. The positions were never built on the core: `tests/ai/cats/puzzle_setup.py:26-43` imports only the old engine. Step 4 runs them.
2. `cats_core.position` puts a deck's unnamed cards in the library in deck order. Show it with a short script: `position` of a seat that names only a hand. The library's names equal the deck list minus the hand, in deck order.

A regression test: in `test_puzzles.py`, each position's hidden cards are the ones the seed deals. The twins `cats-hidden-hand-holds-a-zero` and `cats-hidden-hand-holds-only-high-cats` hold exactly the hidden hands of PUZ-cats' proof 6:

- `['Duchess Velvet', 'Mittens McSophisticated', 'Sergeant Snuggles', 'The 3 a.m. Zoomies']`;
- `['Duchess Velvet', 'Mittens McSophisticated', 'Sergeant Snuggles', 'The Brigadier']`.

Also: for every seat whose deck rest holds at least 5 cards, the library below its listed cards is not in deck order. Show the test failing with the loader's shuffle removed (a planted fault in your own file), then passing.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **The tests.** `python3 -m pytest -q -p no:cacheprovider tests/ai/cats tests/ai/core tests/test_cats_core.py tests/cards/cats` passes, twice, with the same outcomes.
2. **The puzzle file on the core.** `python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/cats/test_puzzles.py` passes. Give the count beside the base's 144, and explain any change in count. Also:
   - the twin hidden hands (item 8's test);
   - `cats-bartholomew-claimed-into-nap` built, then `apply_now` of `pile_nap`: the claimer's hand grows by 2. CATS-4's item 1 holds through the loader; at the base, through the old engine, it grew by 1.
   - The position table of PUZ-cats' report (`id`, decision, whether each pattern matches a legal action now), made by a script over `load_positions()` and `legal_now`, not typed.
3. **Step 4's answers**, one line per position with its counts, and every position you changed with its reason.
4. **The fork** (`tests/ai/cats/test_fork.py`, PLAN §1.3 adapted to a pure core):
   - after 8 seeded decisions, a `fork.fork` of the game shares no mutable object with the original (walk both with `gc.get_referents` or compare `id`s of every non-frozen object; the frozen state may be shared);
   - stepping the fork two rounds leaves the original's `state_digest(game, port.facts(game))` unchanged;
   - `pickle` of the game names no module outside `src.engine.cats_core`, `src.ai.cats` and the standard library (read the pickle's global opcodes with `pickletools`);
   - the round-trip time at rounds 2, 4 and 8, recorded, with the load average. The §1.3 limit is 15 ms at turn 8.
5. **The redeal** (`tests/ai/cats/test_redeal.py`, PLAN §1.3):
   - over 50 redeals, the top 5 cards of each library and the next 3 random steps match the true game's no more often than chance. Give the chance you computed and the bound you test against;
   - two true states with the same view and the same `rng` give the same redealt digest;
   - a redeal never moves a card the seat can see (its hand, the piles, the attached Trinkets, the discards, the trick, the known cards) and keeps every zone's size.
6. **Same view, same choice:** `test_bot.py`'s test (e), and the twin pair in the puzzle test.
7. **The bar of the row**, on run seed 1, after any tuning on seeds 101 to 110:
   - `python3 scripts/ladder.py run --game cats --a regular --b random --pairs 200 --out <scratch>/regular_vs_random.json`, then give the printed summary. The share is at least 0.95 and the run has 0 errors. If below, report as "How strong it must be" says;
   - every blunder position passed (proof 1);
   - the median decision under 50 µs: the run's `timing.labels.regular.p50_ms` at most 0.05. Also give p50 and p95 per decision kind from a direct measurement over the run's games, with the load average. The bench's timing includes the meter's own cost; say what you measured.
8. **Lint.** `ruff check --select F --output-format concise` on each file you changed reports 0.
9. **`ci_quick.sh cats`.** `scripts/ci_quick.sh --base <wave-4 base> cats` exits 0. None of your files is in its shared list, so it should not escalate. If it does, show the full run green by suite_diff.
10. **The server imports:** `python3 -c "import src.server.main"` exits 0. You changed no server file; this checks that the core still imports.
11. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. The run's prompt names the base files, made at the wave-4 base. Each difference must be one of these:
    - your new ids, all passed;
    - `tests/ai/cats/test_puzzles.py` ids whose names changed, each listed;
    - anything else, named with its cause.

    Rerun each differing id twice at the base and twice at your head. One that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- The rules: step 1 moves code, it does not change a decision. Step 0's 504 digests are equal at your head, and CATS-4's 188 tests pass unchanged.
- Every public name of `cats_core.py` other than the one you add, with its signature: CATS-5's card files and server use them in the same wave.
- Each position's `expect`, `avoid` and `twin` in `puzzles.yaml`, except as step 4 allows with a reason.
- The server and what it sends: this unit changes no server file, so no recording changes. If `tests/server/test_client_state_snapshots.py` differs at your head, find why before you report.

## Recordings

No recording changes in this unit (PLAN §4.2). The Cats game the server plays is CATS-5's. If a recording test changes at your head, something is wrong.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base or planted-fault run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Ladder runs: the 200-pair proof run and the tuning runs (10 × 50 pairs) are about 3,000 short games, a few CPU-minutes. Run them one at a time at low priority (`nice`), and nothing over 10 CPU-minutes (PLAN §4.2, ask 9).
- **Bugs.** A real bug you fix gets a regression test, shown failing at the base and passing at your head (`CLAUDE.md`).
- **A tool names no generated path** (PLAN §4.2). A comment or doc line you write names only tracked paths.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, JSON and XML in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output.
- Item 8's reproductions, and its regression test failing with the shuffle removed and passing.
- The step-1 function's signature and contract.
- The port as built: the game holder, seat names, action ids and labels, the `chance` rule, the view's keys, and `redeal`'s pools. CATS-7 and CATS-10 are briefed from this list.
- The Regular policy as built: each rule with the note line it comes from, every constant, and the choice for "honest by construction".
- The ladder numbers: the proof run's share, interval, outcomes, per-deck table and timing; the tuning runs' seeds and shares; p50 and p95 per decision kind; the fork and redeal costs.
- The puzzle results: every blunder position passed or not; the `play_well` positions Regular passes and fails, with why for each failure; step 4's table; any position changed, with its reason.
- Every test id added, and every id whose outcome or name changed, with the reason.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each. Include: what CATS-7 needs from the port or the core (fork cost, rollout speed: `apply` p50 and p95 per step); anything the server must do for CATS-10 to seat Regular (the server holds a bare `CatsState` this wave); any rule of the core that reads as wrong once a bot plays it.
