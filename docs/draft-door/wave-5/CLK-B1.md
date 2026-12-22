# CLK-B1: The Clankers port, its ladder registry, and the block solver and attack chooser on the core

Wave 5. Needs CLK-4 (wave 4: the core's `choice` decision and ETHOS), CORE-3 (wave 3: the planner, `GamePort.facts` and the facts-only digest) and PUZ-clk (wave 2: the puzzle file). All three are merged.

It runs beside CLK-5 (wave 5, MIRTH as data). CLK-5 edits the core this unit builds on, adding cards and vocabulary, and its brief binds it to keep the public calls and state shapes this unit reads (CLK-5's "What must not change"). The two units' files do not overlap.

Later units that build on this one:

- CLK-B2 (wave 7): the deploy search over 8 sampled hands, the evaluation's tuning and the bar. It uses this port, these solvers and this registry.
- CLK-7 (wave 7): puts the server on the core. It calls this port's `apply` and adds the live-session fork test.
- CLK-10 (wave 10): the swap.

Plan: `docs/draft-door/PLAN.md` §4.7, Clankers row CLK-B1; §1.3, §1.6, §1.7 (the Clankers row) and §1.10; §4.10 item 73 and §4.12 item 57. Brief written 2026-12-14. Every line number below was read at `ce560a848` (wave 4 merged on `hd-bots`).

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well. Clankers' bot today is the legacy adapter on the old engine, and it plays combat badly (`clankers.md` §3, "Decisions it gets wrong", items 1-4):

- It never keeps a blocker back.
- It blocks nothing while above half its HP, even when a block kills the attacker.
- It ignores the damage already marked on a unit.
- Its lethal check assumes no blocks.

In four probe games it blocked 0 of 42 attackers. A person saw it attack 10 into 11 and leave no unit back, and then lose to the crack-back (`clankers.play.md:136`).

PLAN §1.6 gives Clankers a pure combat model with two parts, each proved against the engine:

- a block solver, which blocks to kill or to stop lethal and never chumps while out of lethal range;
- an attack chooser, which tries each attacker subset, gets the defender's best blocks from the solver, and scores the crack-back.

This unit builds three things:

- the port every Clankers bot uses (PLAN §1.3), over the rules-as-data core (`src/engine/clankers_core.py`);
- the ladder registry that measures the bots (§1.10);
- the two combat solvers, on the core.

The deploy search, the evaluation and the bar are CLK-B2's.

What a caller sees when it is done. No player sees anything different: the server keeps the old engine and its bot until CLK-7 and CLK-10.

- **`src/ai/clankers/port.py`**: the `GamePort` over `clankers_core`. It gives:
  - the decision;
  - the legal actions, the disabled ones with their reasons;
  - `apply`;
  - each seat's view, which names no card the seat cannot see, ids included;
  - the outcome and each seat's public list;
  - a `redeal` that deals everything hidden from a seat again from its view alone;
  - `facts`, the core's `to_json`.
- **`src/ai/clankers/combat.py`**: a snapshot of a combat, a pure model that resolves it, the block solver, the attack chooser, and two `Solver`s that `PlannerBot` takes for its `attack` and `block` decisions.
- **`src/ai/clankers/registry.py`**: Clankers on the ladder. `python3 scripts/ladder.py run --game clankers --a combat --b random` works. Two rungs:
  - `random`: random-legal;
  - `combat`: random-legal at `main` and `choice`, the solvers at `attack` and `block`.
- **The puzzle file's seven combat positions pass on the core**, among them "a free kill is blocked" and "a unit is held back when their clock is faster".

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.2: the package layout.
  - §1.3: the interface; `redeal` and `facts`; the fork and redeal tests every port adds.
  - §1.4: the planner, `chance`, and the time targets.
  - §1.5: the evaluation's terms.
  - §1.6: lethal and combat.
  - §1.7: the Clankers row.
  - §1.10: the ladder, the rungs and the bar. Criterion 4 is the puzzle file.
  - §2.1: the proof rule.
  - §4.2: "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Puzzle files move with the change", "New test files".
  - §4.3: the `src/ai/core/*` row. Ports read it, and a needed change goes to your report.
  - §4.7: the Clankers table, CLK-5 to CLK-12 with CLK-B1 and CLK-B2.
  - §4.9: the decision "A core off the shared engine converts to JSON values".
  - §4.10 item 73 and §4.12 item 57: this unit's open items.
  - §5: the rows on fork cost, pairing, search worlds and redeal cost.
- `docs/draft-door/games/clankers.md`:
  - §2, how it is played well (lines 21-43). Items 2 and 3 are the race and the block rules.
  - §3, the bot today (lines 47-78).
  - §4, a bot for this game (lines 82-113).
  - §7 items 13 to 15 (lines 212-214).
- `docs/draft-door/games/clankers.play.md`, lines 134-143: the bot's blunders.
- `docs/draft-door/wave-2/PUZ-schema.md`:
  - "Action patterns" and "The normalized action" (lines 101-123);
  - "How a bot passes a position" (lines 125-127);
  - "How a consuming bot unit uses the file" (lines 211-215).
- `docs/draft-door/wave-2/reports/PUZ-clk.md`, whole:
  - the loader in brief;
  - the position table;
  - "The hold-one-back clocks";
  - "Positions the brief proposed that I changed".
- `docs/draft-door/wave-3/reports/CLK-3.md`:
  - "The data shapes as built";
  - "Rules and cards built otherwise than written": Big Swing's two targets, the prevention order, who destroys, a game ending at once;
  - "Breaks for others", the CLK-B1 line.
- `docs/draft-door/wave-4/reports/CLK-4.md`:
  - the data shapes as built: the waiting triggers, the waiting choice, the `choose` action;
  - "Rules and cards built otherwise than written", rule 33 (scry's event);
  - "Breaks for others", the CLK-B1 line;
  - proof 6's apply times and proof 7's clone times.
- `docs/draft-door/wave-3/reports/CORE-3.md`:
  - "The shapes as built";
  - "The Duel fixture as built";
  - "Measured";
  - "Choices the brief left open": replays match by `Action.id`.
- `docs/draft-door/wave-4/reports/CATS-6.md`: "The port as built" and "Breaks for others". It is the model of a port over a pure core: the holder, the view, `redeal` and `canonical`.
- `docs/draft-door/wave-4/reports/SCP-6.md`: "The port", for the chance census.
- The code at `ce560a848`:
  - `src/ai/core/port.py`, whole (140 lines): `Action` with `chance`, `attackers` and `blocks` (`:36-64`), and `GamePort` (`:104-140`).
  - `src/ai/core/fork.py`:
    - `fork`, `fork_for_seat` and `fork_world` (`:91-111`);
    - `state_digest` (`:228-261`). A game with no `state.zones` is hashed from its facts alone (`:250-254`).
  - `src/ai/core/planner.py`:
    - the docstring (`:1-66`);
    - `Solver` (`:83`);
    - `choose` (`:294-312`), which with a solver deals one world and calls `solver(world, decision, port)`;
    - `PlannerBot` (`:324-389`).
  - `src/ai/core/bench.py`: the registry contract (`:1-72`), `Caps` (`:96-99`), `RandomLegal` (`:135-146`) and `play_port` (`:153-179`).
  - `src/ai/core/seeds.py` and `budget.py`.
  - The Cats port, whole, as the model: `src/ai/cats/port.py` and `registry.py`, with `tests/ai/cats/seeded.py`, `test_port.py`, `test_fork.py`, `test_redeal.py` and `test_registry.py`.
  - SCP's chance rule and census: `src/ai/scp/port.py` `is_chance` (`:55-66`) and `tests/ai/scp/test_port.py:133-199`.
  - `src/engine/clankers_core.py`, which you read and never edit:
    - the public calls (docstring `:8-18`);
    - the records: `Obj` (`:353-369`), `Seat` (`:372-391`), `State` (`:414-435`), `Pending` (`:438-441`), `Action` (`:444-460`) and `Result` (`:463-470`);
    - `pending` (`:695-708`), `new_game` (`:715-744`), `clone` (`:763-775`) and `to_json` (`:778-805`);
    - `legal_actions` (`:839-863`). An attack and a block are declared one unit at a time, then confirmed;
    - `apply` (`:1024-1037`), which matches an action by id among `legal_actions`;
    - `_confirm_attack` (`:1161-1176`). The attackers exhaust, then their parts' host-attacks triggers queue;
    - `_draw` (`:1182-1192`);
    - `_deal` (`:1262-1314`). Shields prevent first, then each ready armor part in object-id order, which exhausts as it prevents;
    - `_combat_damage` (`:1317-1335`). Every hit is computed before any is dealt;
    - the choice code (`:1467-1556`), with scry's options (`_scry_options`, `:1533-1556`), and `_finish`'s scry (`:1629-1637`);
    - `_settle` and `_state_check` (`:1640-1695`);
    - `_boot` (`:1709-1726`) and `_blockers` (`:1752-1753`).
  - `tests/cards/clankers/core_setup.py`: `seat`, `build`, `find` and `do`. You import it and never edit it: it is CLK-5's this wave.
  - `tests/test_clankers_core.py`: `starter_deck` (`:752`), `play_random` (`:855`), `replays` (`:1040`) and `clone_checks` (`:1075`).
  - `tests/ai/clankers/puzzles.yaml`, its seven combat positions (`:25-245`), and `tests/ai/clankers/puzzle_setup.py` (the old engine's loader; read how it deals the hidden cards, `:1-35` and its deal code).

## Files you own

- New `src/ai/clankers/__init__.py`, `port.py`, `combat.py` and `registry.py`.
- New tests in `tests/ai/clankers/`. Suggested names, which are yours:
  - `test_port.py`, `test_fork.py` and `test_redeal.py`;
  - `test_combat.py`: the model, the differential, the solvers;
  - `test_combat_puzzles.py` and `test_registry.py`.

  The folder gives them the `clankers` marker.
- New helper modules, not test files, in `tests/ai/clankers/`:
  - `seeded.py`: seeded games through the port, as `tests/ai/cats/seeded.py`;
  - `core_puzzles.py`: the combat positions of `puzzles.yaml` built on the core.
- Your report: `docs/draft-door/wave-5/reports/CLK-B1.md`.

## Scope against the plan's row

- **Tests and two helper modules.** The row names `src/ai/clankers/*`. A port needs its fork and redeal tests (PLAN §1.3), and the solvers need their differential and puzzle tests. The wave's checked file list gives this unit `tests/ai/clankers/test_*`. `seeded.py` and `core_puzzles.py` are two new names in the same folder, and no other wave-5 unit touches that folder.
- **The combat positions get a new loader on the core, beside the old one.** `puzzle_setup.py`, `test_puzzles.py` and `puzzles.yaml` stay on the old engine until CLK-7 deletes that engine; CLK-7 owns `puzzles.yaml`. `test_puzzles.py` begins with `test_` but is not this unit's to edit.
- **No bar.** The row's proof is the combat puzzles and the differential against the core. The bar (PLAN §1.10) is CLK-B2's. This unit runs the `combat` rung against `random` and reports the result, with no gate.
- **No `legacy` rung.** The legacy bot plays only the old engine: `src/ai/clankers_adapter.py` reads `src.engine.clankers` state. No game between it and a core bot exists. CLK-7 (W7) puts it on the core (the checker's decision).
- **The live-session fork test** (PLAN §1.3: a fork of a game a server session holds with a pending human action) waits for CLK-7, which puts the server on the core. Until then no session holds a core game. This unit tests instead that the port's game holds nothing but core data, as CATS-6 did.
- **The port lists the core's combat steps, not whole declarations.** This is a decision of this brief; see "The port", item 3.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **The legacy rung is CLK-7's** (W7): it points the adapter's hard tier at the core, as CATS-5 did for Cats. CLK-B2 moves to W8, after CLK-7. Build no legacy rung.
- **Your files** are the named new files in `tests/ai/clankers/` and `src/ai/clankers/`; never `test_puzzles.py`, `puzzle_setup.py` or `puzzles.yaml`.
- **The hold-one-back position:** if your reasoned score holds Salvager-7, report both lines; CLK-7, which owns `puzzles.yaml`, settles it.
- **A core result's notes** stay off the port's `Result`; CLK-7's server reads them from the core's `apply`. No core change.

## Do not touch

- `src/engine/clankers_core.py`, `src/cards/clankers/**`, `tests/test_clankers_core*.py` and `tests/cards/clankers/**`: CLK-5's this wave.
  - You may import `tests.cards.clankers.core_setup`. CLK-5 may add keyword parameters with defaults to `seat` and `build`, and changes nothing else in them.
  - A core change the port or the solvers need goes in your report.
- `tests/ai/clankers/puzzles.yaml`, `puzzle_setup.py` and `test_puzzles.py`.
- `src/ai/core/*`. A change you need there goes in your report; the coordinator assigns it (PLAN §4.3).
- `src/ai/clankers_adapter.py`, `scripts/play/clankers_*.py`, the old engine, the server, the client, every recording and `CLAUDE.md`.
- **Imports.** Import nothing from `src.engine.clankers`, `src.engine.clankers_turn`, `src.engine.clankers_combat` or `src.server`. CLK-7 deletes the old engine.
  - The deck lists come from `CLAN_STARTER_DECKS` by name, as the core's tests read them (`tests/test_clankers_core.py:752`). That import loads the old card modules as a side effect (CLK-3's report). Keep it inside the registry's functions and name it in your report for CLK-7, which moves the lists.

## The port

`src/ai/clankers/port.py`. The names are suggestions; the protocol fixes the rest.

```python
@dataclass
class ClankersGame:                      # the port's game: a small mutable holder, so apply and redeal change it in place
    state: core.State                    # the core's state; apply mutates it
    known: ...                           # what each seat has seen of cards hidden from the other (item 7)
    plays: list[dict[str, int]]          # per seat: card name -> times played (the ladder's casts)
    digest: str                          # a sha256 chain over each taken action's events (the ladder's digest)

class ClankersPort:                      # decision, legal, apply, view, outcome, known_lists, redeal, facts
PORT = ClankersPort()
```

1. **Seats** are the core's seat ids, `"p1"` (moves on odd turns) and `"p2"`: the names the puzzle file uses.
2. **`decision(game)`** is `None` once `core.pending` is `None`. Otherwise it is the pending seat with the kind mapped:

   | Core kind | Port kind |
   |---|---|
   | `main` | `main` |
   | `attack` | `attack` |
   | `block` | `block` |
   | `refill` | `choice`: its two actions are take and decline, and PLAN §1.7 lists the refill as its own decision with a scripted rule (CLK-B2) |
   | `choice` | `choice` |

   A choice can belong to the seat whose turn it is not. For example, a Recursion Hook destroyed while blocking asks its owner (CLK-4).
3. **`legal(game, d)`**:
   - Map `core.legal_actions(state, d.seat)` one to one, field for field: `id`, `label`, `kind`, `source`, `targets`, `modes`, `placement`, `x` and `disabled_reason` (the core's `Action` is field for field the port's, `:444-460`). Then set `chance` (item 4).
   - Return `[]` when `d` is not the pending decision.
   - An attack is the core's steps: `declare_attacker` for each unit, then `confirm_attack`. A block is likewise `declare_blocker` per pair, then `confirm_blocks`. The port's `attackers` and `blocks` fields stay empty.

   Decided by this brief, for three reasons:
   - Every core step is already a complete action.
   - One action per subset would list up to 2^n actions at an attack (a MIRTH floor of 10 units gives 1,024), and one per block assignment up to (a+1)^b (6 blockers against 6 attackers give 117,649). `PlannerBot` calls `legal` at every decision.
   - CLK-7's server and CLK-8's client send the same steps.

   The solvers therefore return the next step of their whole declaration (see "The combat solvers").
4. **`chance`** is true for an action when what follows it can depend on a card the acting seat cannot see: it may move a card out of the seat's own library, or show the seat one. Count what follows until the next decision, and the automatic steps in it. Cases:
   - `take_refill`;
   - a play, attach, activation or `choose` whose resolution, or a trigger it sets off from the seat's Core or floor, draws, scries, scraps the top card or puts it onto the floor. Examples: Plant Foreman, Decoder Spike, Logic Lance, Heuristic Sentry's "if you do, draw", Memory Blade's "scrap your top card", Iron Spire;
   - an `end_phase` that runs a start-of-Reassemble or end-of-turn draw (Loop Engine, Reticulate).

   Write the rule from the card data, not from text, and put it in the module docstring. Over-marking costs the planner some search, because a line is cut at its first chance action. Under-marking is a defect: the planner would then play on a world's draw.

   The census test, after SCP-6's: over 200 seeded random-legal games through the port (the `CLAN_forge` and `CLAN_ethos` pairings), every taken action that moved a card out of the acting seat's library, or showed it one, was marked `chance` in `legal`. Read "moved" from the state before and after, not from the action's kind. Report how many actions were marked chance that moved and showed nothing.
5. **`apply(game, a)`**:
   - Send the core action with `a.id` to `core.apply`. The core matches by id among its legal actions.
   - A refusal returns `Result(False, reason)` and leaves the state as it was: its `state_digest` is unchanged.
   - A taken action updates `known` (item 7), `plays` (from the `play` events) and `digest`, and returns `Result(True, "", <the core events' kinds>)`.
   - The core's `Result.notes` (a part "landed solo") has no field in the port's `Result`. Name this for CLK-7 and CLK-8.
6. **`view(game, seat)`**: `View.of(seat, facts)` of what the seat may see.
   - Every public part of the state:
     - `turn`, `active`, `phase`, `deathclock` and `result`;
     - `attackers`, `blocks`, `temps`, `waiting` and `once`;
     - per seat: its Core (id and name), integrity, compute, scrap, `played`, `add_ons_locked` and `discounts`;
     - per seat, each floor object with every field;
     - per seat, the scrap heap's cards in order (id and name).
   - The seat's own hand (ids and names).
   - The other hand's size, and the cards of it this seat knows.
   - Both library sizes, and the cards on top of its own library this seat knows, in order.
   - The waiting choice, with its `seen` only when the seat is the one choosing.
   - Never any of these:
     - the other hand beyond what the seat knows;
     - either library beyond the seat's own known top;
     - the RNG;
     - the labels of the other seat's choice.
   - No id of a card the seat cannot see appears in the view. Object ids are given in library order after the shuffle (`new_game`, `:729-739`), so an id names a deck position. This is open items 1 and 2.
7. **What a seat knows** (CLK-4's "Later units"). The holder records three things:
   - (a) A card that went from a public zone (a floor, a scrap heap, `resolving`) to a hand is known to the other seat until it leaves that hand. Garbage Collector, Memory Buffer and Recursion Hook return a transient from the scrap heap; CLK-5's Recall to Workshop returns a chassis from the floor.
   - (b) The cards a seat kept on top of its own library after its scry, in order (CLK-4 row 33). They are known to that seat until they leave the top.
   - (c) The cards its own waiting scry looks at, `choice["seen"]`.

   Work these out by comparing where each card is before and after `apply`, or from the events: your choice, tested. They are not in `facts`. So two states that differ only in what a seat has seen give one digest; name this in the docstring.
8. **`outcome(game)`** is `core.outcome` as `Outcome(winner, cause, turns)`.
9. **`known_lists(game)`**: per seat, the names of the 60 cards it owns (every object but its Core), one per copy, sorted.
10. **`redeal(fork, seat, rng)`** deals again, in place, everything hidden from `seat`. Two pools:
    - the other seat's hand cards this seat does not know, with that seat's library;
    - this seat's own library, less its known top cards and its own waiting scry's `seen`, which stay where they are in order.

    Deal each pool canonically, so the world depends only on the view and `rng`. List the pool's slots in a fixed order (hand slots in hand order, then the library from the top). Give them the pool's object ids in ascending number. Then give those objects the pool's names, sorted and then shuffled with `rng`. A hidden object holds nothing but its name, owner and zone, so moving ids among hidden slots changes nothing else.

    Then reseed `state.rng` from `rng`. The core draws from it only at the deal, but PLAN §1.3 asks it. Drop the other seat's knowledge in the world: the world is dealt from this seat's view.
11. **`facts(game)`** is `core.to_json(game.state)`, as the plan's row and §4.9 say. `state_digest(game, facts)` hashes a game with no `state.zones` from its facts alone (`fork.py:250-254`). Core ids are `o<n>`, not uuids. The digest of a world is canonical through item 10.

## The combat solvers

`src/ai/clankers/combat.py`. The contract is below; the code shape is yours.

- **The snapshot.** A frozen record of the combat, read from the core at the decision:
  - each unit's owner and effective power;
  - its combat-damage bonus (the `COMBAT_DAMAGE` temps);
  - its effective integrity and the damage marked on it;
  - its shield counters;
  - each ready armor part on it, with its N and the integrity its exhausting takes away;
  - whether it is ready, and its value;
  - each Core's integrity;
  - the attackers and blocks declared so far.

  The snapshot may read the core (`effective_power`, `effective_integrity`, `state.temps`). From the snapshot on, the model is a pure function.
- **`resolve(snapshot, attackers, blocks)`** is the combat's result: the units destroyed (a chassis's parts go with it), the damage marked on the units that live, the armor and shields used, each Core's integrity, and whether the game ends. It must give what the core gives:
  - Every hit is computed before any is dealt.
  - Shields prevent first, then ready armor in object-id order.
  - Armor that exhausts can drop its host's integrity below its damage. That destroys the host, as CLK-3 pinned in `test_automatic_armor_can_destroy_a_host_the_same_hit_would_leave_alive_without_it`. CLK-6 (wave 6) may make armor optional, and the differential then shows it.
  - A unit is destroyed when its damage reaches its effective integrity.
- **Each pair alone.** Each unit takes at most one combat hit (`state.blocks` maps an attacker to one blocker, and a blocker blocks once). At `ce560a848`, no FORGE or ETHOS card makes one unit's numbers depend on another unit being there: the integrity statics reach a host (Forge-Cannon, Lugnut Cradle), and Compounding Buttress gives only power. So each blocked pair and each unblocked attacker resolve alone. That is a reading of the data, not a proof; the differential checks it.

  CLK-5's Synchronize statics break it. In CLK-5's row 38, a Synchronize chassis that dies can take another's integrity bonus away in the same state check. So the block solver ranks every assignment with the model, then confirms its best K on core clones: apply the blocks and the confirm, and read the damage step's events. It returns the best by the core's result. K is a named constant, 4 by default. PLAN §1.6: "The engine stays the authority; the model only ranks choices."
- **The block solver** (the defender, at a `block` decision). It enumerates the assignments of the open attackers to the seat's ready units, up to PLAN's 6 against 6, with dominated blocks pruned. Its rules, in this order (PLAN §1.6; `clankers.md` §2 item 3):
  1. If some assignment keeps the Core above 0, let no lethal damage through.
  2. Never chump (the blocker dies, the attacker lives) unless rule 1 needs it.
  3. Block to kill where the material trade gains.
  4. Then take the least Core damage.

  The default value of a unit is its printed cost plus its parts' costs, since the cascade scraps the parts with it. Ties go to `legal` order. A different value is yours, with its reason from the notes.
- **The attack chooser** (the attacker, at an `attack` decision). It tries each subset of the seat's ready units that holds the attackers already declared: at most 256 (PLAN §1.6). With more than 8 ready units, group units of one profile; name the rule. For each subset:
  1. Get the numbers the attack's own triggers add: Foundry Bracer's power until end of combat, Anvil Drone's +1 combat damage. Read them from the data, or apply the declarations to a core clone (an apply costs about 0.1 ms, a clone 0.08 ms).
  2. Get the defender's best blocks from the block solver.
  3. Score the crack-back. The defender's surviving units all ready at its Boot and attack your units that did not attack. Your attackers stay exhausted through its turn (`clankers.md` §2, "an attacker is a blocker you will not have"). Use its best counter-attack against your block solver, one level deep, or its all-in as the worst case for your survival. Name which.

  The order of choice:
  1. A subset that ends the game now.
  2. Subsets after which the crack-back does not kill you.
  3. A race score: the damage to their Core; the material swing in this combat and in the crack-back; your Core damage, weighted more steeply near 0 (PLAN §1.5: "life with a steeper weight near zero").

  The score is a parameter of the solvers, so CLK-B2 can pass its evaluation.
- **`attack_solver(world, decision, port)` and `block_solver(world, decision, port)`** are the `Solver`s for `PlannerBot(solvers={"attack": ..., "block": ...})`. `planner.choose` hands each a world dealt by `fork_for_seat`, so no solver reads the true hidden state. Each works out the whole declaration and returns its next core step: the next declare in a fixed order, or the confirm once all are declared. Each is deterministic and draws no random number.
- **Not modeled here; name each limit for CLK-B2:**
  - the cards the defender may play from its hidden hand before its crack-back (CLK-B2's 8 sampled hands);
  - plays in Reassemble;
  - the deathclock tick.

**The hold-one-back position has a second surviving line.** The position (`puzzles.yaml:25-56`) expects Heavy Assembly held back. Holding Salvager-7 (1/4) also survives the crack-back: it chumps Loop Engine and leaves you at 1. The position's `why` does not weigh that line, and it deals 4 more damage now.

Two readings choose Heavy Assembly:

- The reader's rule: "keep back the one unit that blocks and kills their biggest attacker" (`clankers.md:33`). Heavy Assembly blocks Loop Engine, kills it and lives.
- The steep weight near 0: holding Salvager-7 leaves you at 1, not 3, against their best counter-attack.

Your score must have a reason from the notes, not a fit to the position. If your reasoned score holds Salvager-7, report both lines played on through the core, as PUZ-clk's `_crack_back` did. Do not change the position: it is CLK-7's file, and the coordinator decides (PUZ-schema line 215).

## The registry

`src/ai/clankers/registry.py`, to the contract of `bench.py:1-72`. Model it on `src/ai/cats/registry.py`.

- `GAME = "clankers"`.
- `pairings()`: the ordered pairings, mirrors included, of the `CLAN_STARTER_DECKS` decks whose Core and 60 cards are all in `clankers_core.catalog()`. At `ce560a848` these are `CLAN_forge` and `CLAN_ethos`. CLK-5's MIRTH joins on the merged head with no edit. Say so in the docstring.
- `deck_list(deck)`: the 60 names.
- `BOTS`: `"random"` is `RandomLegal(seat, bot_rng(seed))`. `"combat"` is a small bot. At `attack` and `block` it calls `planner.choose(game, decision, PORT, ..., solver=...)` with one world. At `main` and `choice` it picks among the enabled actions with `bot_rng(seed)`. Factories return a function of the seat, as Cats' do.
- `build_match(seed, deck_a, deck_b, bot_a, bot_b)` returns a `Match(game, bots)`. The game is `core.new_game(seed, [SeatSpec("p1", ...), SeatSpec("p2", ...)])` in a `ClankersGame`. The bots stay off the game, so no fork copies them.
- `play`: `bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda g: g.state.turn)`.
- `casts`, `in_play` and `digest` come from the holder and the final floor.
- `CAPS`. `turns` is ceil(1.5 ×) the longest game in 400 random-legal games through this registry. `decisions` is ceil(1.5 ×) the most bot calls in those games. Write both measurements, with their date, in the module docstring, as Cats' registry does. For guidance: CLK-4's fuzz saw at most 29 turns and 302 actions in a game.

## Change

Do the steps in this order and commit each green step on its own.

### Step 0. Reproduce and record at the base (no commit)

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/core tests/ai/clankers tests/test_clankers_core.py tests/cards/clankers` and keep the outcome list. The ids you do not add must give the same outcomes at your head.
2. Reproduce the open items (below).
3. Run the brief writer's probe of the fork and step cost, `hd/w5/_plan/clkb1/probe_fork.py` in the run's scratch folder (output `probe_fork.out`). At load average about 14 it measured:
   - a `fork.fork` of a minimal holder of a `CLAN_ethos` mirror: 0.56 ms at turns 4, 8 and 12, with an 11 KB pickle;
   - `core.apply`: p50 0.09 ms and p95 0.22 ms.

   Your port's bookkeeping adds to both. Measure it.
4. `ruff check --select F` has no file of yours to check yet. Every file you add must report nothing.

### Step 1. The port, its fork and its redeal

Write `port.py` as "The port" says, then the tests below.

**`tests/ai/clankers/test_port.py`:**
- the decision kinds, the refill among them, and a choice of the seat whose turn it is not;
- `legal` maps each core action field for field, and `[]` comes back off the decision;
- `apply` refuses a disabled or unlisted action with the core's reason and changes no digest;
- every `Action` is hashable, `json.dumps(dataclasses.asdict(a))` succeeds, and ids are stable across two builds of one position;
- the chance census (item 4);
- `view` names no hidden card and no hidden id:
  - check every view of 20 seeded games;
  - two states that differ only in hidden cards give one view;
  - at a waiting scry the other seat's view holds no `seen`;
  - after a Garbage Collector returns a transient, the other seat's view names it in that hand;
- `facts` equals `to_json`;
- `outcome` and `known_lists`;
- a seeded random-legal game through the port, in two subprocesses under `PYTHONHASHSEED` 1 and 2, gives one `state_digest(game, PORT.facts(game))` after every step.

**`tests/ai/clankers/test_fork.py`** (PLAN §1.3 for a pure core, as CATS-6's):
- after 8 turns of a seeded game, a `fork.fork` of the game shares no mutable object with the original;
- stepping the fork two turns leaves the original's digest unchanged;
- the pickle names no module outside `src.engine.clankers_core`, `src.ai.clankers` and the standard library (read its global opcodes with `pickletools`);
- the round-trip time at turns 4, 8 and 12, with a seeded policy that never attacks so that turn 12 is reached (as `test_clankers_core.py`'s clone test does). Assert at most 15 ms of CPU time at turn 8, best of 7, as the wave-4 closing's SCP fork tests do;
- `fork_for_seat`'s cost (a fork and a redeal).

**`tests/ai/clankers/test_redeal.py`:**
- over 50 redeals, the top 5 cards of each library and the next 3 draws of `state.rng` match the true game's no more often than chance. Give the chance you computed and the bound. Use a state where no seat knows its top cards;
- two true states with one view and one `rng` give one redealt `state_digest`. Make the two by swapping hidden objects between hidden slots (ids move), and also by swapping the names of two hidden cards (ids stay);
- a redeal moves no card the seat can see, keeps every zone's size, and keeps on top, in order, the cards the seat kept after its scry, and the `seen` of its own waiting scry.

Commit.

### Step 2. The combat model and the differential

Write `combat.py`'s snapshot and `resolve`. The differential goes in `tests/ai/clankers/test_combat.py`:

1. Collect at least 200 positions from seeded random-legal games of the `CLAN_forge` and `CLAN_ethos` pairings, through the port: every `block` decision with an open attacker and a ready unit, and every `attack` decision with a ready unit. Name the decks in the test; do not compute them, so that CLK-5's MIRTH does not join this test on the merged head.
2. At each block position, take the solver's assignment (from step 3; until then, none) and up to 5 random assignments. At each attack position, take up to 5 random subsets, each with the defender's random blocks.
3. For each, compare the model's result with the core's: apply the declarations and the confirms to a `core.clone`, and read the damage step's events (the `damage`, `prevent` and `destroyed` events up to the end of combat). Compare:
   - the units destroyed;
   - the damage marked on each unit that lives;
   - the armor exhausted and the shields used;
   - each Core's integrity.

   They must be equal in every case.
4. Give the positions' count, the cases' count, and how many cases had armor, shields, a cascade, or an attack trigger that changed a number.

Commit.

### Step 3. The solvers and the combat positions

1. `best_blocks`, `best_attack`, `attack_solver` and `block_solver`, as "The combat solvers" says. Unit tests in `test_combat.py`:
   - a free kill is blocked;
   - a loaded chassis does not chump out of lethal range;
   - at lethal, the cheapest chump is chosen;
   - an attack trigger's numbers are counted (Foundry Bracer on an attacker);
   - armor that exhausts is counted (Thick Hide's host);
   - the confirmation on core clones agrees with the model on every FORGE and ETHOS position of the differential. Count how often it changed the pick: it should never have.
2. **Same view, same choice** (CORE-3's test (e)). At 50 attack and 50 block decisions of seeded games, a `redeal` of the hidden cards with another seed gives the same `view` and the same solver action.
3. **`tests/ai/clankers/core_puzzles.py`** builds each `puzzles.yaml` position whose decision is `attack` or `block` as a core state through the port, from the YAML alone:
   - `core_setup.build` with each seat's deck Core, integrity, compute, floor (`tapped` is `exhausted`), hand and scrap heap;
   - the hidden hand and the library dealt from the deck's rest with `random.Random(seed)`, seat p1 then p2, as the old loader deals them (`puzzle_setup.py`);
   - `phase: combat` is the core's attack;
   - the prelude's `declare_attackers` applied through the port as its steps and the confirm, so a block position stands at the defender's `block` decision.

   It normalizes the bot's choice to PUZ-schema's normalized action. It plays the solver's steps on a fork up to the confirm and reports the whole declaration: `{kind: declare_attackers, attackers: frozenset(...)}` or `{kind: declare_blockers, blocks: {...}}`, with labels resolved.
4. **`tests/ai/clankers/test_combat_puzzles.py`.** Every one of the seven combat positions passes PUZ-schema's rule: an `expect` matched, no `avoid` matched, and the twin pair `clankers-block-free-kill` and `clankers-block-free-kill-other-hand` gives one action. The seven:
   - `clankers-hold-one-back` (blunder);
   - `clankers-block-free-kill` and its twin;
   - `clankers-no-chump-with-a-loaded-chassis`;
   - `clankers-chump-with-a-solo-part`;
   - `clankers-race-a-faster-clock`;
   - `clankers-hold-back-against-the-crack-back`.

   The seven `main` positions are CLK-B2's (deploy search); list them as skipped. A position your solver fails is reported with its choice, its score and the expected line's score. Then the solver is fixed, and the position is not.

Commit.

### Step 4. The registry and a measured run

1. `registry.py` as "The registry" says, with the caps measured.
2. **`tests/ai/clankers/test_registry.py`:**
   - `bench.run(registry, "combat", "random", 5)` has 0 errors, and its JSON is equal across two runs but for timing;
   - every pairing `pairings()` gives deals through `build_match`;
   - the `CLAN_forge` and `CLAN_ethos` pairings are among them.
3. **The measured run** (reported, not gated): `nice -n 19 python3 scripts/ladder.py run --game clankers --a combat --b random --pairs 100 --out <scratch>/combat_vs_random.json`. Time its first 4 pairs. If the whole run would pass 10 CPU-minutes, cut the pairs to what fits and say so (PLAN §4.2, "Machine").

Commit.

## Open items

Reproduce each first, at the base, and keep the command and its output. The brief writer's probe is `hd/w5/_plan/clkb1/probe_hidden.py` in the run's scratch folder; its output, `probe_hidden.out`, is quoted below.

1. **§4.10 item 73 (CLK-3): `to_json` is the port's `facts`, and the view hides ids, since ids follow library order after the shuffle.** At the base, a seeded `new_game`:
   - p1's hand is `o1`-`o7` and its library starts `o8, o9, o10`;
   - p2's hand is `o62`-`o68` and its library starts `o69, o70, o71`. Seat 1's Core is `o61`;
   - both libraries' ids are ascending;
   - `to_json` names p2's top library card ("Bulwark Frame") and p2's hand.

   So `facts` cannot be the view. Head: `test_port.py`'s view tests, and `facts` equal to `to_json`.
2. **§4.12 item 57 (CLK-4): the `Pending` mapping, `facts`, `view` and `redeal` details.** At the base, with Diagnostic Sweep played onto a known library:
   - `pending` is `Pending(seat='p1', kind='choice')`;
   - `choice.seen` is `['o124', 'o125', 'o126']`, which are Apex Hulk, Patch and Heuristic Loop;
   - the first `choose` labels name them: "Keep Apex Hulk, then Patch, then Heuristic Loop on top";
   - `to_json` carries the choice with its `seen`.

   Head: the decision-kind test; the view test at a waiting scry; the redeal test that keeps the kept cards on top in order; a choice of the seat whose turn it is not.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each proof, give the command and the last lines of its output.

1. **The tests.** `python3 -m pytest -q -p no:cacheprovider tests/ai/clankers tests/ai/core` passes, run twice with the same outcomes. CORE's own tests pass unchanged.
2. **The open items.** Each reproduction at the base, and its tests passing at your head, by id.
3. **The fork** (the port unit's proof). A fork of a game plays on without touching the original: proof 1's `test_fork.py` ids. Give the round-trip times at turns 4, 8 and 12, the `fork_for_seat` time, and the load average.
4. **The same seed gives the same digest twice:** the two-subprocess replay of `test_port.py`, with the two final digests pasted.
5. **The cost of a step,** which CLK-B2's budget rests on. Give p50 and p95, over the measured run's games or 200 random-legal games, with the load average and what each number includes, for:
   - `PORT.apply`, bookkeeping included;
   - `PORT.legal`;
   - a `state_digest(game, PORT.facts(game))`;
   - a fork;
   - a redeal.
6. **The redeal:** `test_redeal.py`'s ids, with the chance and the bound.
7. **The differential:** the counts of step 2. Then plant three faults in a scratch edit of `combat.py`; each must fail the differential. Restore the file with `git checkout -- src/ai/clankers/combat.py`, and the test passes. Paste both runs. The faults:
   - (a) the model skips armor;
   - (b) it forgets marked damage;
   - (c) it deals hits in order instead of all at once.
8. **The combat positions:** `python3 -m pytest -q -p no:cacheprovider -rA tests/ai/clankers/test_combat_puzzles.py` shows the seven passed. For each, give the solver's declaration and, at an attack, the scores of the subsets it weighed against the expected one. For the hold-one-back position, give the Salvager-7 line beside the Heavy Assembly line.
9. **The solvers' time.** Give ms per `attack` and per `block` decision, p50 and p95, over the measured run, with the load average. PLAN §1.4's target for a Hard decision that is not a turn plan is under 1 s at p95. If yours is over, give the numbers and what you cut; do not change `budget.py`.
10. **The measured run:** the share with its interval, the outcomes, the per-deck table, the timing, and how often the clone confirmation changed the model's pick.
11. **The suite's own checks.**
    - `python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/ai/core/test_seeds.py` passes.
    - `scripts/ci_quick.sh --base ce560a848 clankers` passes. If it escalates to a full run, `suite_diff` is the proof (PLAN §4.2).
    - `python3 -c "import src.server.main"` exits 0.
    - `ruff check --select F --output-format concise` on each file you added reports nothing.
    - A test plays one seeded game through the port with the global `random` patched to raise, as `tests/test_clankers_core.py:1062` does.
12. **Nothing else moved.** Step 0's test list gives the same outcomes at your head for the ids you did not add. `git diff --stat ce560a848 HEAD` lists only the files under "Files you own".
13. **suite_diff** (PLAN §2.1). The run's prompt names the wave's base files, made at `ce560a848`, and the command that makes your head's files the same way. Run it after your last commit, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. Every difference must be a new id of yours, passed. Rerun any other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky and does not count.

## What must not change

- Every file outside "Files you own", and every existing test's outcome.
- The core's rules: this unit reads the core and never edits it. A rule that reads as wrong once a bot plays it goes in your report.
- The server and what it sends, the old engine and its bot, and the puzzle file with its marks.

## Recordings

None changes. This unit edits no code the server or the recorder runs. `test_client_state_matches_recording[clankers]` must have the same outcome as at the base.

## Later units and what they need from you

- **CLK-B2** (the deploy search, the tuning and the bar) needs:
  - the port as built;
  - the fork, step and redeal costs for its budget;
  - the solvers' time;
  - the score parameter;
  - the limits of "Not modeled here".

  `PlannerBot`'s `plan_turn` beam continues from `main` through the seat's own attack steps, because a line ends only when the decision passes to another seat. CLK-B2 decides whether a plan stops at the attack and hands it to the solver.
- **CLK-5** (this wave): MIRTH joins `pairings()` on the merged head. Row 38 of its brief ties units together in combat, which the clone confirmation covers. Extending the differential to `CLAN_mirth` is CLK-B2's.
- **CLK-6** (BULWARK): if armor becomes optional, the model follows it, and the differential shows where.
- **CLK-7** (the server on the core):
  - It calls `PORT.apply`. The port's `Result` has no `notes`.
  - It adds the live-session fork test.
  - It moves the deck lists the registry reads from `CLAN_STARTER_DECKS`.
  - It puts the legacy bot on the core (the checker's decision; CLK-B2 then runs in W8).
- **CLK-8** (the client): the combat steps are the port's actions, as the core lists them.

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit is `ce560a848`. Work in the worktree the run's prompt gives you. This unit needs `src`, `tests`, `docs` and `scripts` in its sparse checkout.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green step in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <file>` only to restore a file after a base run or a planted-fault run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded.
  - While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff.
  - Run step 4's measured run alone, under `nice -n 19`.
  - Start no other ladder, no tournament and no long-lived process.
  - Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). A core bug goes in your report with its reproduction, since the core is CLK-5's this wave.
- **A tool names no generated path** (PLAN §4.2). A comment or docstring you write names only tracked paths.
- **suite_diff on one machine.** Make your head's files with the command the run's prompt gives, on the same machine as the base files. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch scripts, JSON, XML and outputs in your scratch folder (`hd/w5/CLK-B1/`; the run's prompt gives its full path), outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed or added, with lines added and removed.
- Each proof: the command and the last lines of its output.
- Each open item's reproduction at the base, and its test ids at your head.
- The port as built, for CLK-B2 and CLK-7:
  - the holder;
  - the decision-kind map;
  - the action mapping;
  - the `chance` rule, with the census's numbers;
  - the view's keys;
  - what `known` records and how;
  - `redeal`'s pools and canonical deal.
- The solvers as built:
  - the snapshot's fields;
  - the value of a unit;
  - the block solver's rules and pruning;
  - the attack chooser's subsets, its grouping rule and crack-back model;
  - the score and its terms;
  - K;
  - every limit.
- The registry: the rungs, `pairings()`, and `CAPS` with how it was measured.
- The numbers:
  - fork, redeal, step, digest and `legal` costs;
  - the differential's counts;
  - the solvers' times;
  - the measured run;
  - the seven positions with each declaration.
- Every test id added.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each. Include:
  - what CLK-B2 needs (above);
  - the port's missing `notes` for CLK-7 and CLK-8;
  - the deck-list import for CLK-7;
  - any core rule that reads as wrong once the solvers play it, for the core's next owner.
