# SCP-7: The Insurgency bot, one deck belief both seats deal from, SCP's budget, and the bar read per faction

Wave 5. Needs SCP-6 (wave 4: SCP's port, the Foundation bot, the registry and its mixed-match driver), CORE-3 (wave 3: the planner) and CORE-2 (wave 2: the ladder), all merged on `hd-bots` at `ce560a848` with wave 4's closing. Runs beside SCP-5 (∥, the client; disjoint files: SCP-5 owns `src/server/modes/scp.py`, the SCP frontend files and the SCP server tests). No wave-5 unit needs this one, and this one needs none. Later units that build on it: SCP-8 (wave 6: the swap, which seats both new bots in the server and deletes the legacy bot, on this unit's bar), SCP-10 (wave 8: the pool rebalanced with the new bots on both seats). Plan: `docs/draft-door/PLAN.md` §4.7 row SCP-7; §4.12 items 3, 4, 15 and 16; §4.8, the row on the legacy medium game that never ends; §4.9 items 16 and 131; §4.11, row "SCP-6 | The Insurgency seat's redeal"; §5, the rows on bars, pairing and redeal cost. Brief written 2026-12-14. Every line number below was read at `ce560a848`.

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well. SCP has half of one. SCP-6 built the Foundation's bot on the shared planner; the Insurgency still plays the legacy rule list, which a first-time player beat 3 games of 3 (`scp.play.md:103-114`): it never ran a walled cell, ran a bare cell into a trap with one card in hand, and never locked the Foundation's hand. This unit builds the Insurgency's bot on the same planner, gives both seats one belief about the other's deck, fixes the two faults SCP-6 left in the Foundation bot, makes a Hard turn fit its time, and measures the bar for each faction.

What a caller sees when it is done:

- **`src/ai/scp/bot.py`: `Bot(seat, difficulty, rng)` plays either faction.** As the Insurgency it plans its turn in worlds dealt from its belief about the Foundation's deck: it strikes anomalies at lockable heat, locks a Recovery deck's hand through HQ before it mills, runs Research for Black Lodge, and reads traps from the identity and the discard. It answers its own break stops with an exact solver over the rest of the run, as the Foundation answers its rez. No player meets it yet: SCP-8 seats it.
- **`src/ai/scp/belief.py`: one deck belief for both seats.** From a seat's view alone (the other identity and every card of the other seat it has seen), the probability of each of the other faction's served lists. Site-19 Command leaves 2 Foundation lists, Overseer Council 4; Black Queen Cell leaves 2 Insurgency lists, Sarkic Cult and Black Lodge Cell 1 each.
- **Both seats' worlds are dealt from that belief.** The Insurgency's `redeal`, which SCP-6's port refuses today (`port.py:144-146`), deals the Foundation's hand, library and face-down installs, each face-down slot a card of its own kind with its public heat kept. The Foundation's `redeal` no longer reads which of the two Black Queen Cell decks it faces: today it pools the Insurgency's true cards, so every world holds the true list (measured, step 0).
- **The Foundation bot reads the events in the Insurgency's hand** (Wetwork, Leak to the Press, Anonymous Tip, Sabotage, Data Heist and the rest) in its threat, so a Sarkic breach rush and a Black Lodge mill are priced. It is also less cautious, by a measured change (step 7).
- **A Hard turn fits PLAN §1.4's time, or the report gives the measured time with SCP's budget.** SCP's budgets live in `src/ai/scp/`, set from SCP's measured costs and written down. `renumber` builds its id pattern once per id set, so `state_digest` costs about half what it does today on SCP.
- **The ladder has the new bots on both factions**, and one-faction rungs to read the bar per faction.

What does not change: how either legacy bot chooses; the engine and the `scp_actions` API; the server and the client (SCP-8 seats the bots); the puzzle file's positions, `expect`s and `avoid`s; what `renumber` returns for any input; every recording and corpus.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md` (the SCP section, lines 97-103).
- PLAN:
  - §1.3 (the port, `redeal`: "canonical: the result depends only on the seat's view and `rng`"; the fork and redeal tests);
  - §1.4 (the search, the budgets and the time targets);
  - §1.5 (the evaluation; fitting weights from positions);
  - §1.7, row SCP;
  - §1.10 (the ladder and the bar, all five criteria, the extension rule);
  - §2.1 (the proof rule);
  - §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files");
  - §4.3 rows `src/ai/core/*` and `src/ai/scp/{__init__,registry}.py`;
  - §4.7 rows SCP-6 to SCP-10; §4.8, the row "One legacy medium SCP game never ends"; §4.11 (the rows on SCP-6, T4 and CATS-6's bar decision); §4.12 items 1, 3, 4, 15, 16;
  - §5 (the rows on the bar, pairing, redeal cost and strategy fusion); §6 ask 9.
- `docs/draft-door/games/scp.md`: §2 (lines 21-80) whole, above all §2.1 (the arithmetic), §2.3 (the Insurgency's lines) and §2.4 (each deck's plan); §3.2 items 6-8 (the legacy Insurgency's mistakes, lines 118-120); §4 (lines 131-152); §7 unit 10 (line 222). Its line numbers into the code are stale; use this brief's.
- `docs/draft-door/games/scp.play.md`: "What the bot did that a person would find stupid or unfair" (lines 103-114).
- `docs/draft-door/wave-2/PUZ-schema.md`: "The normalized action" (lines 121-123), "How a bot passes a position" (lines 125-127, the `twin` rule), "How a consuming bot unit uses the file" (lines 211-215), and the `twin` key (line 64).
- Reports:
  - `wave-4/SCP-6.md` (the brief) and `wave-4/reports/SCP-6.md` (the report), whole. "As built" is the shape you extend; "What this brief asked that I did not do" is where steps 5, 7 and 8 start.
  - `wave-4/reports/INTEGRATION.md`: "Coordinator (no owner named)" (lines 162-176), "SCP" (lines 188-193), and in the Closing "What was fixed" (the SCP fork bound, now CPU time) and "Still open for wave 5".
  - `wave-3/reports/CORE-3.md`: "The shapes as built" and "Choices the brief left open" (replays match by `Action.id`; the Duel cannot separate Hard from Regular).
  - `wave-2/reports/CORE-2.md`: "The registry contract as built" (lines 48-70); `wave-2/reports/PUZ-scp.md`: "How the loader reads SCP" (lines 28-45).
- The code at `ce560a848`:
  - `src/ai/core/fork.py`, whole (327 lines): `fork` `:91-92`, `fork_for_seat` `:95-100`, `fork_world` `:103-111`, `redeal_pools` `:114-143`, `game_ids` `:146-149`, `renumber` `:152-191`, `_literal_pattern` `:194-216`, `state_digest` `:228-267`; and, read only, the pickler's `reducer_override` `:79-82` and `_is_attachment` `:54-68`.
  - `src/ai/core/planner.py`: the docstring `:1-63`, `plan_turn` `:249`, `choose` `:294`, `PlannerBot` `:324-389`. `src/ai/core/budget.py` (23 lines). `src/ai/core/determinize.py` (47 lines). `src/ai/core/bench.py`: the docstring `:1-72`, `POINTS` `:89`, `run` `:194-232`, `_play_one` `:235-258`, `bar` `:402-449`. `scripts/ladder.py` (146 lines).
  - `tests/ai/core/test_planner.py:205-240` (the same view, the same choice) and `tests/server/test_client_state_snapshots.py:88-120` (`renumber`'s rule).
  - `src/ai/scp/port.py`, whole (154 lines): `is_chance` `:55-65`, `view` `:84-123`, `known_lists` `:133-140`, `redeal` `:142-148`.
  - `src/ai/scp/features.py`, whole (488 lines): `Snap` `:97-139`, `snapshot` `:194-257` (it refuses the Insurgency's seat at `:198`), `values` `:274`, `score` `:315`, the run walk `:335-446`, `replies` `:449-467`, `Evaluation` `:470-488`. `src/ai/scp/weights.json`.
  - `src/ai/scp/bot.py`, whole (121 lines): `BUDGETS` `:22`, `prior` `:36-58`, `_run_value` `:65-80`, `run_solver` `:83-101`, `Bot` `:104-121` (the Insurgency's refusal `:119-120`).
  - `src/ai/scp/registry.py`, whole (319 lines): the docstring `:1-33`, `CAPS` `:59`, `_new` `:67-73`, `BOTS` `:76-80`, `build_match` `:104-128`, `_Driver` `:168-265`.
  - `src/engine/scp_actions.py`: `decision` `:109-120`, `legal_actions` `:123-134`, `_main_actions` `:137-191`, `_run_actions` `:206-219`, `apply` `:233-247`.
  - `src/engine/scp.py`: the records `:71-89`, `_card` and the card makers `:145-230`, `mill` `:387`, `recover_anomaly` `:408`, `_install_anomaly` `:588-598`, `_install_layer` `:601-614`, `_install_persistent` `:617-627`, `contain` `:686-718`, `deal_damage` `:751`, `infiltrate` `:985-1013` (a sentry inside a legacy run trashes the oldest breaker, `:1010`), `_access_central` `:1039`, `_free_anomaly` `:1078-1103`, `_foundation_reachable_containment` `:1122`, `check_scp_win` `:1141`, `card_hidden_from` `:1177-1182`, `public_board` `:1185-1250`, `setup_scp_game` `:1293` (each card is one `create_object`, `:1313`).
  - `src/cards/scp/decks.py:279-312` (the 10 decks and their identities) and `src/cards/scp/insurgency.py:23-60`, `:150-195` (the events and identities).
  - `src/ai/scp_adapter.py`, read only: `SCPAIAdapter` `:145-200`.
  - Tests: `tests/ai/scp/` whole; `tests/ai/scp/puzzles.yaml`, the 9 Insurgency (`seat: p2`) positions `:25-172` and `:436-553`.
- Scratch tools of SCP-6 to copy (in the run's scratch folder): `hd/w4/SCP-6/remote_ladder.sh` (a copy of `hd/remote_suite.sh` whose run line plays one ladder run) and `hd/w4/SCP-6/tools/ladder_measure.py` (a `bench.run` wrapper that times `Bot.decide` per tier and per whole turn). The brief writer's probes are in `hd/w5/_plan/scp/`.

## Files you own

- `src/ai/scp/*`: `bot.py`, `features.py`, `port.py`, `registry.py`, `weights.json`, `__init__.py`; new `belief.py`; a new module for the Insurgency's features if `features.py` would pass about 700 lines with them; `plans.py` only for a line the search provably misses (step 6).
- `tests/ai/scp/*`: the files SCP-6 wrote, each test you change named in your report; new test files there. Not `puzzles.yaml`'s positions, `expect`s or `avoid`s, and not `test_puzzles.py`.
- `src/ai/core/fork.py`: `renumber` and `_literal_pattern` only (step 1).
- New `tests/ai/core/test_renumber_cache.py` (step 1).
- Your report: `docs/draft-door/wave-5/reports/SCP-7.md`.

## Scope against the plan's row

- **The Foundation's redeal too.** The row names the Insurgency's redeal. The Foundation's reads hidden information today: it pools the Insurgency's own hand and library, so every world holds the true deck list, and the two Black Queen Cell decks (Black Queen Cell and Discordwell's Gambit) share one identity. The brief writer measured it (step 0): at turn 1 the Foundation's views of the two games are equal and the worlds dealt from one `rng` differ. PLAN decision 2 forbids it ("no bot can see the hidden future"), and the belief this unit builds is the fix, so both redeals deal from it. `src/ai/scp/port.py` is this unit's.
- **A new test file in `tests/ai/core/`.** The row gives this unit `fork.py`'s `renumber` but no test file for it. `tests/ai/core/test_renumber_cache.py` is new, and no wave-5 unit owns `tests/ai/core/` (PLAN §4.3: CORE files; nothing named for W5 but this row).
- **One-faction rungs in the registry** (`hard-foundation`, `hard-insurgency` and the Regular pair). The row says "the bar is read per faction"; with the bench as it is, a run whose bot A is new on one faction and legacy hard on the other is the only paired measure of one faction (step 9).
- **The legacy medium game that never ends** (§4.8: Black-Site Interrogation against Black Lodge Cell, seed 1014, CORE-2) is placed with "SCP-7 (the bot)". Step 10 plays that deal with the new bots.
- **Not yours, report only:** the fork's pickler. The brief writer's profile (step 0) puts about 40% of a fork in `reducer_override` (225,050 calls in one Hard plan, 0.91 s of 2.22 s), `fork.py:79-82`. The row gives this unit `renumber` alone in `src/ai/core`; a faster pickler is a core change for every game. Measure it, and report it to the coordinator (PLAN §4.3).
- **Size.** The row is large: a second bot, a belief, two redeals, two Foundation fixes, a budget, a core change and four 200-pair runs. The steps are ordered so that each commit is a usable milestone and the long runs come last. If the bar runs cannot finish in the unit, report each run's state and the measured cost; do not shorten a run below 200 pairs to finish.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **Shards.** At most two shard processes at once on the suite box, at its low priority, so each unit's suite run keeps the other two cores. On this Mac, one at a time.
- **The fork's pickler** is not in this wave. Measure it and report it; the coordinator assigns a core unit with every wave-5 port's fork costs.
- **Size.** The unit stays whole, its steps in order. If the bar runs cannot finish, report each run's state; SCP-8 (W6) reads the bar and takes the runs left.
- **A Hard within 3 s that does not beat Regular:** criterion 5's time holds, since a person waits on it. Report 3b's share and interval and lower nothing; the swap follows the rule CATS-7's brief states.

## Do not touch

- `src/ai/core/*` beyond `renumber` and `_literal_pattern`; `src/ai/core/budget.py` included (SCP's budgets live in `src/ai/scp/`, step 8); `tests/ai/core/*` beyond your new file; `scripts/ladder.py`. A planner, bench or pickler change goes in your report, and the coordinator assigns it.
- `src/engine/**`: `scp.py`, `scp_actions.py`, `scp_turn.py`. A rule the bot needs changed goes in your report.
- `src/cards/scp/**` (SCP-10), `src/ai/scp_adapter.py` and `scripts/play/scp_tournament.py` (SCP-8).
- `src/server/**` and every frontend file (SCP-5 this wave).
- `tests/ai/scp/puzzles.yaml`'s positions, `expect`s and `avoid`s, and `tests/ai/scp/test_puzzles.py`. A position you believe wrong is changed only with a reason from the notes or the rules, named in your report (PUZ-schema line 215). Your bot may not pass by changing what a position expects.
- `tests/server/snapshot_recorder.py`, `tests/server/test_client_state_snapshots.py`, `tests/fixtures/**`, `tests/play/**`: never commit a recording or a corpus.
- `CLAUDE.md`.

## Change

Do the steps in this order and commit each green step on its own. Steps 1 and 2 measure and speed up first, so every later measured run costs less.

### Step 0. Reproduce at the base

Before any edit:

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/core tests/ai/scp tests/test_scp_actions.py tests/test_scp_server_turns.py tests/server/test_client_state_snapshots.py tests/test_depths_event_log_unchanged.py tests/test_pokemon_rng.py tests/play/test_walk_scp.py` and keep the output. On this Mac every recording passes at `ce560a848` (wave 4's closing: "All ten recordings pass on both machines").
2. Record SCP to scratch: `python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.base.json`.
3. `ladder_legacy.py` as SCP-6 wrote it (`hd/w4/SCP-6/`): `bench.run(bench.load("scp"), "legacy", "legacy-medium", 20)` as JSON without `timing` and `caps`, into `ladder.base.json`.
4. Run `ruff check --select F --output-format concise` on each Python file you will edit, and keep the counts.
5. Reproduce each open item. The brief writer probed `ce560a848` on this Mac at load average 12 to 15 (scripts in `hd/w5/_plan/scp/`). Write your own. Expect:

   | Probe | At `ce560a848` |
   |---|---|
   | a random-legal SCP game (Dr. Light against Discordwell's Gambit) at turns 4 and 8: `state_digest(g, PORT.facts(g))`, median of 30 | 0.71 to 0.74 ms, of which `_literal_pattern` over the game's ids alone is 0.36 to 0.40 ms |
   | the same game: the id set (`game_ids`) after a `fork_for_seat`, and after one enabled action applied to each of 12 children | 124 ids, the same set every time: SCP makes no object or interceptor during play |
   | a spy counting `_literal_pattern` calls over two `state_digest` calls on one game | 2 |
   | one Hard Foundation `decide` under `cProfile`, at the Foundation's main decision of turn 7 (seed 1, Site-19 Containment against Black Lodge Cell, random-legal play to there) | 4.05 s with the profiler on: 306 forks 2.22 s (pickle dump 1.35 s, of it `reducer_override` 0.91 s over 225,050 calls; load 0.87 s); `threat` 0.84 s (186 calls, 25,158 replies); `state_digest` 0.61 s (193 calls, `_literal_pattern` 0.41 s); `apply` 0.11 s; `snapshot` 0.05 s. The plan spent 256 search copies, 42 replay copies and 8 deals |
   | two true games, Site-19 Containment against Black Queen Cell and against Discordwell's Gambit, seed 3, after `scp_actions.start`: the Foundation's `PORT.view`, and `state_digest` of `fork_for_seat(g, <Foundation>, PORT, random.Random(5))` | the views are equal; the world digests differ; the Gambit's world holds no Wetwork, Leak to the Press or Ghost in the Machine (the true list) |
   | `PORT.redeal(<fork>, <Insurgency>, rng)` and `Bot(<Insurgency>, "hard", rng).decide(...)` | both raise `NotImplementedError` naming SCP-7 |
   | the belief a strong player reads in `scp-drlight-hq-lock`: Overseer Council, a Containment Recovery in the discard, a rezzed Blast Door | of the four Overseer lists only Dr. Light's Special holds both cards (Recovery: Dr. Light 3, Black-Site Interrogation 1, the other two 0; Blast Door: Dr. Light 3, Black-File Bait 2, the other two 0) |
   | the threat on a position where the Insurgency (Sarkic Cult) holds Wetwork and Leak to the Press with Total Breach at 18 and 3 Cells | the threat counts no breach from the hand (`replies`, `features.py:449-467`, enumerates Gains and runs only) |

6. Reproduce SCP-6's two Foundation findings on the tuning seeds (run seed 101, never the bar's run seed 1): the base's label `hard` (the new Foundation, legacy hard as the Insurgency) against `legacy`, 24 pairs, on the Linux box (rules below). Count the new Foundation's games (game 0 of each pair) by cause: SCP-6 saw 1, 5 and 9 of 24 at the 66-turn cap and 13 of 20 Hard wins against random-legal by burnout.
7. Reproduce the stall of §4.8: `scripts.play.scp_tournament.play_game` with legacy medium on both seats, Black-Site Interrogation against Black Lodge Cell, seed 1014, cap 200. CORE-2 saw it still running at 200 (`registry.py:7-8`).

### Step 1. `renumber` builds its pattern once per id set (`src/ai/core/fork.py`)

1. `renumber` (`:152-191`) builds `_literal_pattern({i for i in ids if i})` on every call (`:164`). Build it once per id set: a module-level cache keyed by the `frozenset` of the non-empty ids, bounded (`functools.lru_cache` with a small `maxsize`, such as 16), around `_literal_pattern`. A recorder run on Magic meets thousands of ids and new sets as objects appear, so the bound matters more than the hit rate there; SCP's set never changes in a game (step 0), so every digest after the first hits.
2. Nothing else in `renumber` changes: the walk, `#?` inside sets, the longest-id rule, the output.
3. **Tests** in `tests/ai/core/test_renumber_cache.py`:
   - **Regression test** (the finding, PLAN §4.12 item 3): on one game of `tests/ai/core/conftest.py`'s `table` fixture (a Magic and a Hearthstone game), with the cache cleared first and a spy on `fork._literal_pattern`, two `state_digest` calls build the pattern once. It fails at the base (2 calls). For the spy to see the call, the cached function looks `_literal_pattern` up when it runs, as `renumber` does today.
   - The output is unchanged: for each value in `tests/server/test_client_state_snapshots.py:88-120`'s cases, and for the event log of a seeded SCP game, `renumber` with a cold cache, then warm, then after a call with another id set, gives the same value as a copy of the base's uncached `renumber` kept in the test file.
   - A growing id set (an id added between two calls) renumbers the new id: the cache is keyed by the set, not by the game.
4. **Proof for this step.** Every recording test, the Depths event log, the Pokémon RNG test and the SCP corpus pass unchanged (proof 3). `state_digest`'s median on step 0's game, before and after.

### Step 2. Measure SCP's costs (no behaviour change)

Profile before you change the bot, and again after steps 5 and 6, since the Insurgency's evaluation and the threat's events change the cost per node.

1. On this Mac at `nice -n 19` and on the Linux box at load average about 1: the fork round trip and `fork_world`, `PORT.apply`, `PORT.legal`, `state_digest` with facts, the evaluation and the threat per call, at turns 4, 8 and 12 of three seeded games of different pairings. Use `cProfile` on one Hard plan per faction as step 0 did, and plain timers (median of 7) for the per-call costs; a profiler inflates every call.
2. Write the table into `bot.py`'s docstring in step 8 and into your report. PLAN §5's "What redeal and replays cost per game" row is set from it.

### Step 3. The deck belief (`src/ai/scp/belief.py`)

The shape (names are suggestions):

```python
def seen(game, viewer: str) -> Counter[str]            # the other seat's cards the viewer has seen, by name
def posterior(game, viewer: str) -> dict[str, float]    # the other faction's deck key -> probability, summing to 1
def sample_list(game, viewer: str, rng) -> str          # one deck key drawn from the posterior
```

1. **Seen** is what the viewer may read in its own view and only that (`card_hidden_from`, `scp.py:1177-1182`; `public_board`, `:1185-1250`): the other seat's identity; every card of it in a discard; every face-up installed card (the rig, rezzed layers, face-up assets); contained anomalies (face-up, `contain` sets `scp_facedown = False`, `:707`). Never a card in a hand or a library, and never a face-down card. A card seen once and now hidden again (a discarded anomaly that Containment Recovery put back face-down, `recover_anomaly` `:408`) may stay counted only if the view can tell it is that card; if it cannot, leave it out: a weaker belief, never a leak.
2. **Posterior.** The prior is uniform over the other faction's served decks whose identity matches. A deck's weight is the probability that a deal from its 40 cards shows the seen multiset: zero if any seen name appears more often than the deck holds it, else proportional to the product over names of C(copies, seen) (the multivariate hypergeometric, up to a factor common to every deck). Also zero when the deck lacks, by kind, the unseen cards the face-down slots need (more face-down layers than the deck's unseen layers).
3. It reads only the view, so two true states with one view give one posterior. Sort deck keys by name before any draw (`sample_list`), never by id.
4. **Tests** in `tests/ai/scp/test_belief.py`: Overseer Council with a discarded Containment Recovery and a rezzed Blast Door gives Dr. Light's Special probability 1 (step 0's table); Site-19 Command with nothing seen gives 1/2 each; a seen card no list of the identity holds raises or gives an empty belief, and the report says which you chose; two true states with one view give one posterior; no card in a hand or library moves the posterior (a test that changes a hidden card and compares).

### Step 4. Both redeals deal from the belief (`src/ai/scp/port.py`)

PLAN §1.3: `redeal` "re-deals every zone hidden from `seat`", is canonical ("the result depends only on the seat's view and `rng`"), and reseeds `state._rng`.

1. **What a hidden card is, in a fork.** A card's identity on a `GameObject` is its `name`, `card_def` and `characteristics` (`create_object`, `scp.py:1313`); its place is its zone, its slot in a record (`cells`, `centrals`, `assets`) and its `scp_*` object state (`scp_advancement`, `scp_cell`, `scp_guard`, `scp_rezzed`, `scp_facedown`, `scp_role`, `scp_status`). Dealing a world from a list that may not be the true one means rewriting identities in place: each hidden object keeps its id, zone, slot and `scp_*` state and takes the dealt card's `name`, `card_def` and a copy of its `characteristics`. SCP's effects read `obj.card_def.scp_*` at the moment they run (`_rez_cost` `:787`, `contain` `:697-713`, the asset hooks), so a rewritten object plays as the dealt card. Check that no hidden object holds an interceptor (`interceptor_ids`); step 0 found the interceptor count fixed at 30 through play. If one does, report it before you rewrite it.
2. **The Insurgency's seat.** Draw a Foundation list from `belief.sample_list` with `rng`. Its unseen pool is the list minus the seen cards, sorted by name. Deal, in a fixed slot order (cells by id, each cell's anomaly then its layers in install order, then the centrals in `scp.CENTRALS` order, then the assets in order, then the Foundation's hand, then its library):
   - a face-down anomaly slot gets an anomaly-kind card of the pool (a trap is an anomaly; "Traps look the same", `scp.md:13`), its public heat kept;
   - a face-down layer slot gets a layer-kind card, still unrezzed;
   - a face-down asset slot gets an asset-kind card;
   - the hand and the library get the rest, shuffled, at their sizes.
   Then `redeal_pools(fork, seat, rng, [[f"library_{seat}"]])` for the Insurgency's own library order, which also reseeds `state._rng`. A card the view pins (seen face-up where it is) is not dealt.
3. **The Foundation's seat.** Today: `redeal_pools(fork, seat, rng, [[f"library_{seat}"], [f"hand_{ins}", f"library_{ins}"]])` (`port.py:148`). Keep the Foundation's own library pool; deal the Insurgency's hand and library from `belief.sample_list` the same way (the Insurgency has no face-down slots).
4. Fix `port.py`'s docstring (`:12-14`) and `known_lists`' (`:133-140`): SCP's deck lists are not public, the redeal uses the belief, and `known_lists` is not used to deal.
5. **Tests** in `tests/ai/scp/test_redeal.py` (replace `test_the_insurgencys_seat_is_scp_7s`, `:83`; name it in your report):
   - **Regression test** (step 0's leak): the two Black Queen Cell games of step 0 deal one world digest for the Foundation's seat from one `rng`. It fails at the base.
   - For the Insurgency's seat: over 50 redeals of a mid-game position, each face-down slot's dealt name matches the true one no more often than the belief's chance for that slot's kind, and each library's top 5 cards and the next 3 draws of `state._rng` match the true game's no more often than chance (SCP-6's `test_no_world_keeps_the_true_library_order_or_rng`, for the other seat);
   - two true states with one Insurgency view deal one world digest from one `rng`: one where a face-down anomaly is the twin pair's trap (Reliquary of Bad Ideas) and one where it is a Sentient Lockbox, and one where the Foundation plays Dr. Light's Special and one where it plays Black-File Bait with the same seen cards;
   - every face-down slot keeps its kind, its heat and its `scp_*` state; a dealt trap springs on access in that world; a dealt layer's rez cost is the dealt card's;
   - the redeal's cost for each seat is recorded (SCP-6 measured the Foundation's at 0.066 ms).
   - `tests/ai/scp/test_fork.py` passes unchanged.

### Step 5. The Foundation's threat reads the Insurgency's events (`src/ai/scp/features.py`)

PLAN §1.4: `threat` is the opponent's best reply "from its visible board plus the world's hand". In a dealt world that hand is concrete.

1. `snapshot` (`:194-257`) also reads the events in the Insurgency's hand in that world, with their costs. `replies` (`:449-467`) also tries, within the Insurgency's AP and Cells, playing them:
   - Wetwork (cost 2) Total Breach +3; Leak to the Press (1) +2; Anonymous Tip (1) +1 and a card; each +1 under Sarkic Cult (`breach_event_bonus`, `insurgency.py:89-96`);
   - Sabotage (1) mills 3; Data Heist (1) mills 2 and draws; each +1 under Black Lodge Cell (`mill_bonus`, `:99-106`); a mill counts its expected anomaly Value off reachable Containment, as Research does today;
   - Extraction (1) draws 2; Black Market (0) +2 Cells; Coordinated Strike (2) +4 Cells.
   Read each number from the card or the record, not from this list (`insurgency.py:150-176`).
2. Keep the enumeration bounded: SCP-6's threat costs about 1 ms on a mid-game position with 55 replies, and step 0 counted 135 replies a call on average. Prune dominated orders (an event that only adds Cells comes before the runs it pays for). Give the cost before and after.
3. **Tests** in `tests/ai/scp/test_threat.py`:
   - **Regression test** (PLAN §4.12 item 16): a Sarkic Insurgency holding Wetwork and Leak to the Press, with 3 Cells and 2 AP, at Total Breach 18: the threat counts the Total Breach win. `add_breach` adds Sarkic's +1 to each event (`scp.py:346-359`), so the two events cost 3 Cells and take Breach to 18 + 4 + 3 = 25. It fails at the base.
   - A Black Lodge hand of Sabotage and Data Heist lowers the Foundation's reachable Containment in the best reply by the expected mill.
   - SCP-6's five threat tests pass unchanged.
4. The 9 Foundation positions still pass at Hard over bot seeds 0 to 4.

### Step 6. The Insurgency's bot (`bot.py`, `features.py` or a new module, `weights.json`)

The bot is CORE-3's `PlannerBot` with the Insurgency's evaluation, threat, prior and run solver, as SCP-6 built the Foundation's (`bot.py:104-121`).

1. **Evaluation.** `snapshot` refuses the Insurgency's seat (`features.py:198`). Read the same race clocks from the Insurgency's side (`scp.md` §4, line 140): Liberation and its free bonus, Total Breach, the Foundation's collapse margin, the Insurgency's burnout margin (hand size against the Foundation's next Interrogation and exposure), Cells against the break cost of the walls it wants, the rig's coverage of the layer types in play, and the Foundation's hand while HQ is open (the hand-lock: `scp.md` §2.3 item 4). A start that costs little: the Insurgency's score in a world is the negated Foundation evaluation, with its own weight set (`weights.json` plan `insurgency`), since the Foundation's features already price the Foundation's next turn (`lock_now` at the Foundation's turn start, `staged`, `match_point`, `burnout`). Add a feature where a position needs it, and write each weight's reason in `"fit"` as SCP-6 did.
2. **"Milling a Recovery deck stocks its discard"** (`scp.md:52`). Reachable Containment does not count the discard (`scp.py:1122`), so a plain evaluation prices a Research mill like an HQ trash, and `scp-drlight-hq-lock` expects HQ and avoids Research. A guess, not probed: the evaluation needs the discard's anomaly Value counted as reachable while the Foundation holds or can draw a Containment Recovery. Find out on the position, and fix the evaluation, not the position.
3. **Threat.** The Foundation's best reply next turn. Start with none (the evaluation's one-turn-ahead features), and add an exact reply only if a position or the bar needs it; name which.
4. **Prior.** A cheap order with no copy: a run on a staged real-looking anomaly, a breaker the rig lacks against a type in play, an HQ run while HQ is open, a Research run under Black Lodge, events, other plays, Gain, Draw, End turn.
5. **The break solver.** `run_solver` (`bot.py:83-101`) already plays out the rest of a run for whichever seat decides (`_run_value` maximizes at the asking seat's stops and minimizes at the other's, `:79-80`), scored by that seat's evaluation minus threat. Give the Insurgency's bot `solvers={"break": run_solver}` and check that it scores from the Insurgency's side.
6. **Discard:** `planner.choose` with no solver, as the Foundation's.
7. **Scripted lines** (`plans.py`), only for a line the search provably misses, with the position named. PLAN §1.7 lists hand-lock then mill for SCP; it should come out of items 1 and 2 above.
8. `Bot` (`bot.py:104-121`) takes either faction: `decide` no longer raises at the Insurgency's seat. Keep the signature.
9. **Tests** in `tests/ai/scp/test_bot.py` (replace `test_the_insurgencys_seat_raises`, `:92`; name it in your report):
   - the Insurgency bot breaks a rezzed barrier when it can afford the stack and the anomaly is real at lockable heat, and lets a sensor fire against a deck with no Interrogation;
   - **the same view, the same choice** (CORE-3's test, `tests/ai/core/test_planner.py:205-240`, on SCP): the Hard Insurgency gets the same action from one bot seed in each pair of step 4's two-true-states positions; and the Hard Foundation gets the same action in the two Black Queen Cell games. A bot that reads a hidden card through its worlds fails it;
   - a seeded Hard game with the new bots on both seats, through `bench.play_port` with `PORT`, finishes with no error and no `PortError` (cut short if it would pass about 30 s, as SCP-6's is).
10. **The Insurgency's positions** (`tests/ai/scp/test_bot_puzzles.py`, extended): every `seat: p2` position at Hard, bot seed `seed_for(1, <position id>, 0)`, normalized as SCP-6's are, checked by PUZ-schema's rule (line 127), the `twin` rule included: `scp-trap-bare-cell-one-card` and `scp-trap-bare-cell-one-card-real` get the same action. The bar's criterion 4 asks every blunder position (all 5 are the Insurgency's) and 90% of the 13 play-well positions; SCP-6's Foundation passes its 9, so the Insurgency may miss at most one of its 4, and never `scp-drlight-hq-lock`, which the row names. A position the bot fails is reported with its choice, its best line and that line's score beside the expected line's; then the bot is fixed, not the position. Report Regular on the 18 and Hard over bot seeds 0 to 4.

### Step 7. The Foundation's caution (`features.py`, `weights.json`)

SCP-6's report: the Foundation stages only behind a stack the rig cannot break with its Cells and three Gains, pre-builds no such stack, wins against random-legal mostly by burnout, and reaches the 66-turn cap in up to 9 of 24 games against legacy. It tried two features (`safe_cells`, `rezzed_walls`) and reverted them on 6 Regular pairs, a sample far too small to decide.

1. Start from step 0.6's counts. Trace two capped games: where the Foundation could have staged and why the plan scored it lower.
2. Change the evaluation (or the threat's model of the Insurgency's reply) on that evidence. Fitting the weights from positions (PLAN §1.5: a logistic regression of each game's result on every position's features in paired self-play) is allowed here if hand changes do not hold; a fit writes its seed list, the count of positions and the fit next to the weights.
3. Decide on the tuning seeds only (run seeds 101 to 110, at least 48 pairs per candidate, the same pairs for every candidate), never on the bar's run seed 1 (the wave-4 checker's rule for CATS-6, PLAN §4.11). Report each candidate's cap count, causes and paired share.
4. The 9 Foundation positions still pass.

### Step 8. SCP's budget (`src/ai/scp/bot.py`)

PLAN §1.4: each port unit "may change [the budgets] from its measured fork cost, and records the change". The time targets: a whole Hard turn under 3 s at p95, re-plans included, and any other Hard decision under 1 s at p95; Regular is the same bot with a smaller budget.

1. `BUDGETS` (`bot.py:22`) maps tiers to `budget.REGULAR` and `budget.HARD`. Replace them with SCP's own `Budget(...)` values for each faction where the factions differ, set from step 2's costs (re-measured after steps 5 and 6) so that a Hard turn's p95 fits 3 s on the Linux box at load average about 1. A Hard plan may re-plan up to twice its copies in one turn (`planner.py` docstring, `PlannerBot`), so a plan's share of 3 s is about 1.5 s.
2. Write in the docstring how each number was set: the per-call costs, the copies a plan spends, the estimate, the measured p50 and p95.
3. Regular must stay a smaller budget of the same bot. Hard must beat Regular (criterion 3b); CORE-3's Duel could not separate them, and SCP-6's Hard against legacy (0.865) was not above its Regular (0.885) on 24 pairs. If the budget that fits 3 s leaves Hard no stronger than Regular, report both numbers: the time target and criterion 3b are both the bar's, and the report says which one the chosen budget misses.
4. `wall_ceiling_s` stays: it applies only in the server, which SCP-8 wires.

### Step 9. The registry (`src/ai/scp/registry.py`)

1. **Rungs** in `BOTS` (`:76-80`):
   - `regular`, `hard`: the new bot on both factions (`_new`, `:67-73`, no longer seats legacy hard on an Insurgency deck);
   - `regular-foundation`, `hard-foundation`: the new Foundation, legacy hard with an Insurgency deck (today's meaning of `regular` and `hard`);
   - `regular-insurgency`, `hard-insurgency`: legacy hard with a Foundation deck, the new Insurgency.
   - `legacy`, `legacy-medium`, `legacy-easy` and `random` stay as they are: `tests/ai/core/test_bench.py` uses them.
2. The driver (`_Driver`, `:168-265`) already asks each seat its own decisions. With a port bot on both seats it plays through `PORT` alone. Keep its answer table; add a row only if a new case needs one.
3. **Caps.** `CAPS.decisions` (572, `:59`) was set from games with one port bot. Measure the most bot calls in one game over step 7's tuning runs and 20 pairs of `hard` against `random` on the tuning seeds, with the new bots on both factions, and set it to 1.5 times that, as the docstring (`:9-15`) says. Step 11 then checks that no game reached it (a decision-cap draw names its cause). `CAPS.turns` stays 66: raising it would change every legacy game that reaches it (proof 2). Report how many games of each run end at the turn cap.
4. Fix the docstring (`:1-33`): the rungs, and that a sentry inside a legacy run still trashes the oldest breaker (`scp.py:1010`) until SCP-8.
5. **Tests** (`tests/ai/scp/test_registry.py`): one pair of each new rung against `legacy` finishes with no error, a mixed game's record naming its bots by seat; a `hard` pair seats the new bot on both factions; a `random` pair replays under two `PYTHONHASHSEED`s, ids renumbered (SCP-6's test, kept); `tests/ai/core/test_bench.py` passes unchanged.

### Step 10. The deal that never ends (§4.8)

Play step 0.7's deal (`build_match(1014, "SCP_blacksite_interrogation", "SCP_black_lodge_cell", ...)`, the deal `scp_tournament.play_game` builds, `registry.py:105`) with `hard` on both seats to its end or the cap. Report the turns and the cause. If the new bots also reach the cap, report the position at the cap for SCP-10: §4.8 sends it there "if the position holds no reachable win". The ladder counts a capped game as a draw at cap.

### Step 11. The bar, per faction (reported; the swap in SCP-8 reads it)

PLAN §1.10's bar, read per faction because legacy hard favours the Insurgency (the Foundation won 41 of 240 legacy-hard games against itself, CORE-2), so a both-faction share could hide a weak faction. Every run is 200 pairs on the ladder's run seed 1 (`--run-seed 1`), the tuning seeds kept apart.

How a one-faction run reads. In a run of `hard-foundation` (A) against `legacy` (B), game 0 of a pair seats A's new Foundation against legacy hard's Insurgency, and game 1 seats legacy hard's Foundation against A's legacy hard Insurgency (decks keep their seats, `bench.py` docstring). A's pair score is the mean of the two, so the share is 0.5 plus half the difference between the new Foundation's and the legacy Foundation's score against the same legacy Insurgency. A share of 0.60 means the new Foundation scores 20 points more than the legacy one. The same holds for `hard-insurgency`.

| Criterion | Run | Passes when |
|---|---|---|
| 1, Foundation | `python3 scripts/ladder.py run --game scp --a hard-foundation --b legacy --pairs 200 --run-seed 1 --out <scratch>/f_legacy.json` | share ≥ 0.60 and its 95% lower bound ≥ 0.55 (`ladder.py bar --vs-legacy <that file>`) |
| 1, Insurgency | the same with `--a hard-insurgency` → `i_legacy.json` | the same |
| 2 | the deck tables of both runs | no deck flagged by Holm at 5% |
| 3a | `--a hard --b random --pairs 200` → `hard_random.json` | each faction's own games, read from the records (game 0 of each pair is the new Foundation's, game 1 the new Insurgency's): a win share ≥ 0.95 over its 200 games |
| 3b | `--a hard --b regular --pairs 200` → `hard_regular.json` | share ≥ 0.55 with the lower bound above 0.50; report each faction's games apart as well |
| 4 | step 6.10 and SCP-6's test | every blunder position, ≥ 12 of 13 play-well positions, the twin rule, `scp-drlight-hq-lock` |
| 5 | every run | zero errors; a Hard turn's p95 within 3 s and any other Hard decision within 1 s on the box at load about 1, or the measured times with SCP's budget (step 8) |

- **The extension.** A share between 0.58 and 0.60 may be extended once, to 400 pairs, declared in your report before the extension starts (PLAN §1.10).
- **When the bar is not met,** report the measurement: each run's share and interval, the per-deck table, the causes of win and loss by faction, the cap count, the timings. Never a lowered bar, a cut run or a changed position. A flagged deck gets a puzzle position or a plan before the bar is retried (criterion 2's rule), and a position you add goes in your report for the coordinator, since `puzzles.yaml`'s positions are not this unit's to change.
- **Also reported, not gated:** the self-play floor `--a regular --b regular --pairs 200` (cheaper than Hard; PLAN §1.10 asks each Hard-bot unit how much pairing narrows the interval): its interval's width against the binomial 4.9 points.
- **For reading the numbers.** The legacy rungs as CORE-2 measured them: legacy hard against medium 0.674 [0.637, 0.711] and against easy 0.917 [0.891, 0.942] on seeds 1000-1008, 0.660 and 0.865 on the ladder's seeds (§4.7 row SCP-7; the CORE-2 brief's 0.597 and 0.852 do not reproduce, §4.9 item 131). SCP-6's new Foundation scored 0.885 [0.802, 0.958] at Regular and 0.865 [0.781, 0.938] at Hard against legacy over 24 pairs, and 20 of 24 against random-legal.
- **Cost, a guess.** SCP-6's Hard against legacy took 2,878 CPU-seconds for 24 pairs, about 120 s per game with one new Hard seat at 13 s turns. At a 3 s Hard turn, about 30 s per such game: the four bar runs above hold about 1,200 new-Hard seat-games, about 10 CPU-hours, plus the Regular and floor runs. Time the first 4 pairs of the first run before you plan the rest.
- **Shards.** `bench.run` plays its pairs in order, and each game depends only on its key (pairing, index, which game of the pair). A scratch wrapper may play pairs `[lo, hi)` with `bench._play_one` and a scratch merger rebuild `run`'s JSON from every shard's records with bench's own `bootstrap`, `deck_table`, `_fire`, `_balance` and `POINTS`. Prove the merger once: on 4 pairs, the merged JSON without `timing` equals `bench.run`'s. Shards make a run resumable after an interruption. Run at most two shard processes at once on the suite box (the checker's decision), one at a time on this Mac.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| Item | Found by | Step |
|---|---|---|
| §4.12 item 3: `renumber` rebuilds its id pattern on every `state_digest` | SCP-6 | 1 |
| §4.12 item 4: §1.4's Hard time is missed on SCP (13.3 to 13.7 s at p95 against 3 s) | SCP-6 | 2, 8 |
| §4.12 item 15: the Foundation bot is cautious (burnout wins, turn-cap games) | SCP-6 | 7 |
| §4.12 item 16: the Foundation's threat ignores the events in the Insurgency's hand | SCP-6 | 5 |
| §4.11: the Insurgency seat's redeal (the Foundation's hand, library and face-down installs, of the same kind, heat kept) | SCP-6 (decided by the wave-4 checker) | 3, 4 |
| §4.9 item 16: legacy Hard favours the Insurgency, so the bar is read per faction | CORE-2 | 9, 11 |
| §4.9 item 131: the CORE-2 brief's legacy numbers do not reproduce (the measured ones are in the row) | CORE-2 | 11 (context only) |
| §4.8: one legacy medium game never ends (seed 1014) | CORE-2's brief | 10 |
| T4's rule (§4.11): a Linux or flake cause in this unit's files is fixed here | T4 | none known at `ce560a848`: the SCP fork bound now uses CPU time (wave 4's closing). A test of `tests/ai/scp` that flakes on the box is yours, proved in a scratch copy |

Also found by the brief writer: the Foundation's redeal reads which Black Queen Cell deck it faces (step 4.5's regression test).

## Proofs

Run each from your worktree root with `PYTHONPATH=.`.

1. **Each regression test fails at the base and passes at your head.** PLAN §4.2's form: reverse only that step's source commit in your worktree, run the test, restore with `git checkout -- <files>`. Paste both runs for: `test_renumber_cache.py`'s call-count test (reverse `fork.py`); the two Black Queen Cell worlds test (reverse `port.py`'s and `belief.py`'s step-4 commit); the threat's breach-events test (reverse `features.py`'s step-5 commit).
2. **Legacy games are unchanged.** `ladder_legacy.py`'s JSON at your head equals `ladder.base.json`.
3. **`renumber`'s output is unchanged.** At your head on this Mac: `python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py tests/test_depths_event_log_unchanged.py tests/test_pokemon_rng.py tests/play/test_walk_scp.py` shows the same outcomes as step 0.1 (every recording passed at the base). `python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.head.json` equals `scp.base.json` (`cmp`).
4. **The tests.** `python3 -m pytest -q -p no:cacheprovider tests/ai/core tests/ai/scp tests/test_scp*.py tests/server tests/test_phase4_routes.py tests/test_non_mtg_mode_health.py` passes, and so does every `tests/ai/*/test_puzzles.py`. While building, `scripts/ci_quick.sh --base <wave base> scp` is the quick check; your change to `src/ai/core/fork.py` makes it escalate to the full suite, so use pytest on the files above until the end.
5. **The positions.** `python3 -m pytest -q -p no:cacheprovider tests/ai/scp/test_bot_puzzles.py -rA` passes, with each position's action and time printed. The table of step 6.10 in your report.
6. **Fork and redeal.** `tests/ai/scp/test_fork.py` and `test_redeal.py` pass. Give the fork's round trip at turns 4, 8 and 12, and each seat's redeal cost.
7. **The bar.** Step 11's table, filled in: each run's command, its share and interval, the per-deck tables, the causes by faction, the cap counts, the timings (the bot's own, per decision and per whole turn, by faction and tier, with the load average), and `ladder.py bar` for each faction's run.
8. **The server imports.** `python3 -c "import src.server.main"` exits 0.
9. **No new lint.** `ruff check --select F --output-format concise` on each edited and new Python file shows no finding step 0's counts did not.
10. **suite_diff** (PLAN §2.1), against the base files the run's prompt names. The only allowed differences are your new test ids, all passed, and the ids you replaced (`test_the_insurgencys_seat_is_scp_7s`, `test_the_insurgencys_seat_raises`), named. A differing id that changes between runs of one commit is flaky: rerun it twice at the base and twice at your head. Anything else is a defect.

## What must not change

- How either legacy bot chooses; `scp_adapter.py`; `scp_tournament.py`; every legacy game (proof 2).
- What `renumber` and `state_digest` return for any input (proof 3, and `tests/ai/core` unchanged).
- The engine, the `scp_actions` API, the server, the client, the cards and the decks.
- The puzzle file's positions, `expect`s and `avoid`s; the 9 Foundation positions still pass at Hard over bot seeds 0 to 4.
- `state_digest(g) == state_digest(g, {}) == state_digest(g, None)` and the digest's blindness to id values.

## Recordings

This unit changes no recording and no corpus: the server does not seat the new bots until SCP-8, and `renumber`'s output is unchanged. Record SCP to scratch at the base and at your head (step 0.2, proof 3); run the whole recording file, the Depths event log and the SCP corpus at your head. If anything differs, find the cause before you go on: it is a defect. Do not commit a recording (PLAN §4.2).

## Rules every wave-5 unit follows

- **Base.** `ce560a848` (wave 4 merged with its closing, on `hd-bots`), as the run's prompt names it. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`; cone mode keeps root files such as `ARCHITECTURE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff. Ladder runs and profiles under 10 CPU-minutes run here at `nice -n 19`, one at a time. Runs over 10 CPU-minutes go to the Linux box the owner allowed for HYPERDRAFT jobs (PLAN §4.11, §6 ask 9) through a copy of `hd/remote_suite.sh` with its run line changed (SCP-6's `hd/w4/SCP-6/remote_ladder.sh` is one), one run at a time, at its low priority; leave everything else on the box alone and write no host name into the repository. Start no tournament beyond step 0's and no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **suite_diff on one machine.** The run's prompt names the wave's base files (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848`; pytest's last line `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run and a Mac run only with a Mac run.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Scratch files, JSON runs, profiles and recordings go in the scratch folder the run's prompt names, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output; the base run beside the head run for every regression test.
- Step 0's probe table, filled in again at your head.
- As built:
  - `renumber`'s cache (its key and bound) and `state_digest`'s cost before and after;
  - the cost table of step 2 (per call, both machines, both factions), and the profile of one Hard plan per faction;
  - the belief: its seen set, its weighting, and its result on Site-19 with nothing seen, on the Dr. Light position and on the trap twins;
  - each redeal: the slot order, how an identity is rewritten, what is pinned, its cost;
  - the Insurgency's features with their weights and the reason for each; its threat; its prior; the break solver; any `plans.py` line with its position;
  - the threat's events and the count of replies a call before and after;
  - step 7's candidates with their tuning-seed numbers, and what was kept;
  - `BUDGETS` per faction and tier, with how each number was set;
  - the registry's rungs, the driver's answer table if it changed, and `CAPS` with how it was set.
- The positions: per Insurgency position, Hard's action, pass or fail, and its time; Hard over bot seeds 0 to 4; Regular on all 18; the twin pair's two actions.
- Step 10's game: its turns and cause, or the position at the cap.
- The bar: step 11's table filled in, each faction's verdict per criterion, the extension if declared, and the floor run.
- Every test id added, changed in body or replaced, with the reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: the pickler's cost (`reducer_override`'s share of a fork, `fork.py:79-82`) for the coordinator; any planner or bench change the bots needed (PLAN §4.3); a sentry inside a legacy run still trashes the oldest breaker (`scp.py:1010`) until SCP-8.
