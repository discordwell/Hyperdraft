# CATS-7: The Cats Hard bot, its bar, and the refill a player meets

Wave 5. Needs CATS-6 (wave 4: the port, the registry and the Regular bot) and CORE-2 (wave 2: the ladder), both merged at `ce560a848`. Runs beside CATS-8 (wave 5, the board on the kit), whose files are disjoint from this unit's. Later units that build on it: CATS-10 (wave 6, the swap: it seats this unit's Regular and Hard in the server, adds the live-session fork test and retunes the decks with Hard on both seats). Plan: `docs/draft-door/PLAN.md` §4.7 row CATS-7, §1.4, §1.7 (the Cats row), §1.10, §5 (the rows on the Cats ceiling and on pairing), §4.12 items 5 to 9 and 95, §4.9 item 4. Brief written 2026-12-14. Every line number below was read at `ce560a848`.

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well, and for the breaks a player meets to be fixed. Cats is the model game. Its Regular bot (CATS-6) plays honestly and beats random-legal play about as often as anything can. This unit builds Hard, the strongest Cats bot, measures it against the plan's bar, and puts the legacy bot on the ladder so the bar can be judged. It also fixes a rule break a person meets in about a third of games, and three small faults wave 4 found in the files it owns.

What a player or a caller sees when it is done:

- **A seat whose hand a round empties starts the next round with a full hand.** Today, if any card draws into that empty hand before the refill (Pillow Princess or Cinnamon Bun at the round's end, or the last card's on-win, on-lose or on-enter draw), the 5-card refill is skipped. The seat then plays one card a round. Measured by the brief writer: in 117 of 360 Regular self-play games (the 36 pairings × 10 seeds), some round started this way, 188 rounds in all.
- **`python3 scripts/ladder.py run --game cats --a hard --b legacy` works.** The registry has the rungs `hard`, `legacy` (the legacy Hard tier, the label `bench.bar` judges against), `legacy-medium` and `legacy-easy`.
- **`Bot(seat, "hard", rng)`** in `src/ai/cats/bot.py`: an honest search bot that reads only what its seat may see, decides in under 50 ms at p95, and is judged by the bar below. No player meets it yet: CATS-10 seats it.
- **Legacy Easy replays.** It draws from the game's own seed, not the global `random`, so a paired run against it gives one result.
- **The core speaks in a player's words.** `check()`'s reason for a move by the seat that does not owe it names no seat number. `_printed`, which the port calls, gets a public name.
- **`ARCHITECTURE.md` line 7 is true.** It says that Cats plays on its own core.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.2 to §1.4 (the package, the port, the search; a world comes only from `fork_for_seat`), §1.7 (the Cats row), §1.10 (the ladder and the bar, its five criteria).
  - §2.1 (the proof rule).
  - §4.2: "Machine", "Proof words", "A test that fails at the base", "Recordings", "Puzzle files move with the change", "New test files".
  - §4.3 rows `src/ai/core/*` (SCP-7 edits only `fork.py`'s `renumber` this wave; ports read the core) and `ARCHITECTURE.md` (yours, line 7 only).
  - §4.7 rows CATS-6 to CATS-10; §4.11's two CATS-6 rows; §4.12 items 5 to 9 and 95, and the sentence after the table on what wave 4 already did for this row.
  - §5, the row "What share against random-legal perfect information reaches in Cats", whole, and the rows on pairing and on search worlds.
- `docs/draft-door/games/cats.md` §2 "How it is played well" (lines 21-73), §4 "A bot for this game" (lines 109-141), §7 unit 11 (lines 293-296). `docs/draft-door/games/cats.play.md` lines 151-161 (the bot's blunders).
- Reports:
  - `wave-4/reports/CATS-6.md`, whole. Above all "The port as built" (lines 116-151), "The Regular policy as built" (lines 153-196), proof 7 (lines 318-393), "Breaks for others" (lines 532-548) and "Round 3" (lines 596-668).
  - `wave-4/reports/CATS-5.md`: "The legacy bot as built" (lines 170-181) and "Breaks for others" (lines 464-475).
  - `wave-4/reports/INTEGRATION.md`: "CATS-6, by the coordinator's decision" (lines 275-279), the first row of "After the verifier" (line 350), "Still open for wave 5" (lines 371-381).
  - `wave-3/reports/CORE-3.md`: "The shapes as built" and the same-view-same-choice test (its test (e)).
  - `wave-2/reports/PUZ-cats.md`: proofs 6 and 7 (the twins, and how the legacy tiers fare on the file).
- The code at `ce560a848`:
  - `src/engine/cats_core.py`: the rules docstring (lines 14-74, rule 7 at `:38-41`), `Trick` and `CatsState` (`:378-401`), `Drew` (`:480-485`), `check` (`:636-662`, the seat wording at `:642-643`, `_TURN_WORDS` at `:633`), `decide_trick` (`:886-937`), `_printed` (`:958-959`), `_resolve` (`:962-987`), `_claim` (`:989-1004`), `_draw` (`:1007-1022`), `_end_round` (`:1025-1040`), `_start_round` (`:1043-1053`), `to_json` (`:1139-1164`).
  - `src/ai/cats/port.py` whole (251 lines; `printed` at `:77-79`, `_dealt` at `:191-219`, `canonical` at `:249`), `src/ai/cats/plans.py` (the docstring, lines 1-83; `_forced_gain` `:204-215`; `claim_values` `:438-462`), `src/ai/cats/bot.py` and `registry.py` whole.
  - `src/ai/cats_adapter.py`: `CatsAIAdapter` (`:36-56`) and Easy (`:112-119`).
  - `src/ai/core/planner.py` (the docstring, lines 1-62), `bench.py` (the docstring, lines 1-61; `bar`, `:402-449`), `fork.py` (`fork_for_seat`), `budget.py`, `seeds.py`, `scripts/ladder.py` (`run` and `bar`).
  - `tests/test_cats_core.py` (`table`, `:42-53`; rule 7's tests, `:244-283`), `tests/ai/cats/test_bot.py` (`test_an_unknown_difficulty_is_refused`, `:49-51`; `test_two_true_states_with_one_view_get_one_choice`, `:69-87`), `tests/ai/cats/test_puzzles.py` (`regular_choice` to `test_regular_on_the_play_well_positions`, `:339-378`).

## Files you own

- `src/ai/cats/*`: `bot.py`, `registry.py`, `port.py`, `plans.py`, `__init__.py`, and any new module (for example a search module for Hard).
- `src/engine/cats_core.py`: the refill (rule 7), `check()`'s not-your-turn reason, `_printed`'s public name. No other rule.
- `src/ai/cats_adapter.py`: Easy's draw only.
- `tests/test_cats_core.py`.
- `tests/ai/cats/*`: existing files and new ones.
- `ARCHITECTURE.md`: line 7 only.
- Your report: `docs/draft-door/wave-5/reports/CATS-7.md`.

## Scope against the plan's row

- **"32 determinized worlds with Regular rollouts" does not fit 50 ms.** The row's design and its time bar cannot both hold. Measured by the brief writer at load average 12 to 16 on this Mac (`rollout_cost.out` in "What is measured already"):
  - a Regular rollout to the game's end costs about 2.1 to 2.3 ms from round 1 (25 steps), 1.3 ms from round 5, 0.2 ms from round 9;
  - the row's cheaper claim policy (immediate points) cuts it only to 1.6 to 1.7 ms from round 1;
  - so 32 worlds × 5 actions × 1.7 ms is about 270 ms for a round-1 decision. An honest one-ply search with only 16 worlds took p50 61 ms and p95 189 ms.

  The bar holds: under 50 ms at p95, and the strength criteria. The world count and the rollout's shape are design, and yours to change on evidence (the owner's standing word: an example in a plan is spitballing). Start from 32 worlds, and report what you chose and the measurement that chose it.
- **The search the row describes does not beat Regular.** §5 records CATS-6's finding against random-legal: an honest one-ply search over Regular's rollouts scored 0.9225 where Regular scored 0.925 on the same games. The brief writer measured it head to head too: 0.500 [0.420, 0.580] against Regular over 50 pairs of tuning seed 101, with Regular on both seats in the rollouts. So Hard needs another source of strength (step 4), and the plan asks you to report it if the game has none.
- **The redeal tests are done.** §1.3's redeal tests on Cats are CATS-6's `tests/ai/cats/test_redeal.py`. This unit keeps them passing and adds the same-view-same-choice test for Hard.
- **The refill's regression test.** The row reads "starts the next round with 5 cards". That count holds for one of the two readings the row allows (below). Under the other, Pillow Princess's draw comes on top of the refill and the seat starts with 6. Assert the count your reading gives, never fewer than 5.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **The time bar wins over the world count.** 50 ms at p95 and the strength criteria are the bar. 32 worlds is a starting point; the world count and the rollout's shape are yours, on evidence.
- **If Hard meets criteria 1, 2, 3a, 4 and 5 but not 3b,** report 3b's measured share and interval, lower nothing, and stop. The swap (CATS-10) may still seat the strongest measured bot as Hard, as the coordinator accepted for CATS-6; 3b stays open for the Cats track.

## Do not touch

- `src/ai/core/*`: SCP-7 edits `fork.py` this wave, and every port reads the core. If Hard needs a wider core type or a planner change, stop that part and report it; the coordinator assigns the edit.
- `src/server/**` (CATS-8 holds `modes/cats.py` this wave; SRV-3 holds the routes), every frontend file, `tests/server/*`, `tests/play/*`.
- `src/cards/cats/**` (CATS-9 and CATS-10 in wave 6) and `tests/cards/cats/*`. CATS-4's card tests must pass unchanged. The brief writer's probe of the refill fix (reading A below) changed none of them.
- `tests/test_cats_*.py` other than `tests/test_cats_core.py`. If your change flips one, name it in your report (§4.2, "Tests a deliberate change flips"); do not edit it.
- `tests/ai/cats/puzzles.yaml`: a position changes only as PUZ-schema allows, with a reason from the notes or the rules, never to make Hard pass.
- The legacy Hard and Medium tiers: they play as they do (frozen; Hard reads the hidden hand, which the twins catch).
- `CLAUDE.md`.

## What is measured already

The brief writer's probes are in the run's scratch folder under `hd/w5/_plan/cats/`, each with its output. They are throwaway scripts: read them, copy what helps into your own scratch folder, commit none of them.

| Probe | What it showed |
|---|---|
| `rollout_cost.py` → `rollout_cost.out` | A Regular rollout to the end: 2.12 ms from round 1 (25 steps), 1.72 ms from round 3, 1.25 ms from round 5, 0.72 ms from round 7, 0.18 ms from round 9. With the claim by immediate points: 1.62, 1.42, 1.04, 0.63, 0.19 ms. `fork_for_seat`: 0.23 ms. Load average 12 to 14. |
| `regular_vs_legacy.py` → `regular_vs_legacy_100x101.out` | Regular against legacy Hard 0.748 [0.688, 0.802], legacy Medium 0.927, legacy Easy 0.950, each over 100 pairs of tuning seed 101. Legacy Hard p50 0.14 ms, p95 0.69 ms a decision. |
| `search_vs_regular.py clair 16 50 101` → `clair_16x50_101.out` | One-ply search, 16 rollouts per action from the true state (it reads the hidden hand and the library order: an upper bound, never a bot), Regular on both seats in the rollouts: 0.730 [0.660, 0.800] against Regular, 50 pairs, p95 183 ms. |
| `search_vs_regular.py honest 16 50 101` → `honest_16x50_101.out` | The same search in 16 worlds redealt from the seat's view (`port._dealt`), the same worlds for every action: 0.500 [0.420, 0.580] against Regular, p50 61 ms, p95 189 ms. |
| `refill_count.py` → `refill_count.base.out`, `refill_count.variant_a.out` | Regular self-play, 360 games: 188 rounds in 117 games start short after an emptied hand at the base; 0 under reading A. |
| `refill_probe/` with `refill_variant_a.diff` | Reading A in a scratch copy: of `tests/test_cats_core.py tests/cards/cats tests/ai/cats tests/test_cats_*.py`, exactly two tests flip, both in `tests/test_cats_core.py` (step 1). |

These are 50 and 100 pairs on one tuning seed, at the base rules. Your own numbers, on your head's rules, replace them.

## Change

Paths: `<run scratch>` is the run's scratch folder, whose full path the run's prompt gives. `<scratch>` is your own folder in it, `hd/w5/CATS-7/`. A path such as `hd/w4/CATS-6/` is inside `<run scratch>`.

Do the steps in this order. Commit each green step on its own. Steps 1 to 3 come first, so the bot is built and measured on the rules the game will have.

### Step 0. Record the base and reproduce

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/cats tests/test_cats_*.py tests/cards/cats tests/ai/core` passes. Keep the output.
2. `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.base.json`.
3. `ruff check --select F --output-format concise` on every file you will edit. Keep the counts.
4. Reproduce each open item (the table under "Open items"), and keep the output.

### Step 1. The core: the refill, the wording, the public name (`src/engine/cats_core.py`)

**The refill.** Rule 7 (`:38-41`) runs the round's end as round-end effects, then the refill of each empty hand (`_end_round`, `:1025-1031`). Draws can reach an emptied hand before that. They come from round-end effects (`_fire_standing(w, seat, ROUND_END)`, `:1028`), from the last card's on-win and on-lose effects in `_resolve` (`:978-980`), and from on-enter and on-claim effects in `_claim` (`:998-1003`). The hand is then not empty at `:1030`, so it gets no refill. Make the refill read the hand as the trick left it, or make it come first, whichever the printed texts read best. Write the choice into rule 7 of the docstring, and say in your report which you chose and why. The two readings:

- **A. The refill comes first.** As the trick is decided (in `_resolve`, after `TrickResolved` is appended at `:971` and before the on-win and on-lose effects), each emptied hand draws 5. Every later draw of the round adds to a full hand. Keep `_end_round`'s loop for a hand that is empty at the round's end anyway.
  - The brief writer's probe (`refill_variant_a.diff`, 3 lines) gave 0 short rounds in 360 games.
  - It flipped exactly two tests, both yours: `test_an_empty_hand_refills_to_5_while_the_other_hand_keeps_its_cards` (`:244`) and `test_a_draw_from_an_empty_library_shuffles_the_discard_in_from_the_states_own_random` (`:264`). The refill's `Drew` and `Shuffled` now come in the Counter's `apply`, not the claim's.
  - What else moves: the claimer sees its new hand at its claim decision; a Mister Whiskers peek on that win sees the refilled hand; and every round with an emptied hand changes its event order, so most games' event digests change.
- **B. The refill reads the hand as the trick left it.** The state records which seats' hands the trick emptied, and `_end_round` refills those seats. The record must live in the frozen state, because the claim can come in a later `apply`: for example, a field on `Trick` with a default, which `to_json` then carries. It refills either up to 5, so a draw that came first is absorbed and its printed "draw a card" adds nothing that round, or by 5, so the drawn card adds.
  - Rounds with no such draw keep their event order.
  - `plans.py` and `port.py` build `C.Trick(...)` and `C.CatsState(...)` positionally (`plans.py:207`, `:212`; `port.py`'s `_dealt` and `canonical`), so a new field goes last, with a default.

A guess, not measured: a printed "draw a card" that adds no card reads worst, so "up to 5" is the weakest reading. The choice is yours.

Then, in the same step:

- Rewrite rule 7 of the docstring, and `_end_round`'s docstring (`:1026`).
- `plans.py`'s docstring says "a draw that stops an empty hand's refill costs" (line 65). Make it say what is now true. Change Regular's policy only where the new rule makes a sentence of it false, and say so. Do not tune Regular: it is the rollout policy and the bar's baseline.
- **Regression tests**, in `tests/test_cats_core.py`, each failing at the base and passing at your head:
  - the row's case: a seat whose hand the round empties, with Pillow Princess in its pile and behind, starts the next round with a full hand. At the base it holds 1 card. Assert the count your reading gives (5, or 6 when Pillow Princess's card comes on top), never fewer than 5;
  - the last card's on-lose draw: Lord Tufts is the seat's last card and loses. Today the seat starts the next round with 1 card;
  - an on-enter draw into an emptied hand: The Whole Roast Chicken or The Magnificent Bartholomew claimed by a seat whose hand the trick emptied;
  - Cinnamon Bun's draw after round 3 into an emptied hand.
- The two tests reading A flips, if you choose A: change them to say where the refill now comes. They are yours.

**The wording.** `check` (`:642-643`) answers a move by the seat that does not owe it with "It is not your turn: seat {seat} is to …". The server refuses such a move first, in its own words (`modes/cats.py:373-374`), so no player sees this today. A caller that surfaces `check` would. Give it a player's words with no seat number, for example "It is the other player's turn to play the Pounce." (`_TURN_WORDS`, `:633`, stays). **Regression test:** the reason for an off-turn play and an off-turn claim holds no digit and not the word "seat". At the base it does.

**The public name.** Rename `_printed` (`:958-959`) to a public name, for example `sneaky_printed(state, seat) -> bool`, with a docstring. Its callers are `_resolve` (`:967`) and `port.printed` (`src/ai/cats/port.py:79`). Point both at the new name. Whether `port.printed`, which pairs the two seats, stays is your call. Proof: `git grep -n "_printed(" HEAD -- src tests scripts` finds no call of the private name.

Proof for this step:

- `tests/cards/cats` passes unchanged: the card texts and every other rule are the same.
- `tests/ai/cats` passes, the 21 puzzle positions among them (the brief writer's probe of reading A kept them all).
- Rerun CATS-6's `core_digests.py` (the run's scratch folder, `hd/w4/CATS-6/`) at the base and at this commit. Report how many of its 504 games end in another state, and how many have another event list. All of them should be games where a hand was emptied.

Commit.

### Step 2. Legacy Easy's draw, and the legacy rungs

1. **Easy** (`cats_adapter.py:114-119`) draws with `random.choice` from the global `random`, so a paired run against it replays only if the caller seeds the global stream. Make its card and its pile draw from a `random.Random` built from the state's own numbers: `state.seed`, `state.rng`, the round, the phase and the seat. Use no `hash()` of a string, which Python salts per process. Keep `CatsAIAdapter(difficulty, seat)`'s signature: the server builds it (`modes/cats.py:327`, CATS-8's file this wave). Fix the module docstring (`:3`). Medium and Hard do not change.
   - **Regression test** (`tests/ai/cats/test_legacy.py`, a name of your choosing): one core game with Easy on both seats, played twice in one process with the global `random` seeded 1 before the first and 2 before the second, ends in the same `to_json`. At the base the two differ. Show both runs.
2. **The rungs** (`registry.py`). Add a small wrapper whose `decide(game, decision, port)` returns the port action for `CatsAIAdapter(tier, seat=<0|1>).choose(game.state)` (`port.play_action`, `port.claim_action`). Then:
   - `BOTS["legacy"]` is the Hard tier. `bench.bar` judges criterion 1 only against a run whose `--b` is exactly `legacy` (`bench.py:417`).
   - `"legacy-medium"` and `"legacy-easy"` are the other two tiers.
   - Rewrite the docstring's "Bots" paragraph.
   - Test (in `tests/ai/cats/test_registry.py`): `bench.run(registry, "regular", "legacy-easy", 5, run_seed=3)` twice, with the global `random` perturbed between the runs, gives the same JSON but for timing. Also one pair of each legacy rung against `regular` runs with no error.

Commit.

### Step 3. `ARCHITECTURE.md` line 7

Line 7 ends: "The games share one event-driven engine core and specialize it with their own turn managers, combat managers and resource systems." At `ce560a848` only Cats runs outside it: `src/server/modes/cats.py` is the only mode that imports a pure core. Say so in one sentence, for example "Nine of the games share one event-driven engine core …; Cats plays on its own pure data core, `src/engine/cats_core.py`, with no events or interceptors." Change nothing else in the file. Proof: every path the line names exists. Commit.

### Step 4. Hard: measure before you build

The bar asks Hard to beat Regular head to head (below). The measured evidence says honest one-ply search does not. So measure first, on tuning seeds only (run seeds 101 to 110; never run seed 1 before the proof runs):

1. **The baselines on your rules.** Regular against random, against `legacy` and against `regular` (the self-play floor; it should read about 0.5). Then the brief writer's two searches against Regular (`search_vs_regular.py`, clairvoyant and honest), on at least 3 tuning seeds × 50 pairs. The clairvoyant number tells you how much the hidden cards are worth against Regular under your rules, which bounds what any honest Hard can reach.
2. **Candidate sources of strength.** These are guesses. Test each cheaply before you build it fully (CLAUDE.md: disprove a bot hypothesis with a throwaway probe first):
   - **Inference over the other hand.** The clairvoyant search's edge is the hidden cards. The other seat's plays say something about its hand. Weigh or keep worlds by how likely the other seat's observed plays are under a model of it, for example Regular's choice in that world. Use a soft weight with a floor, so that a person, or random-legal play that ignores the model, does not empty the set of worlds and costs nothing against random. The plays observed are public: keep them on the bot, or as a public record on `CatsGame` that `view` exposes and `redeal` never changes. Either way the bot reads only its seat's observations.
   - **Exact play late.** In rounds 7 to 9 the unseen pool is small. Exact enumeration of the other hand over it, with the remaining tricks searched, may beat sampling.
   - **Fitting 50 ms.** Truncated rollouts with Regular's own claim value (`plans.claim_values`) or the score margin at the leaf; the same worlds for every action (as the probes do); fewer worlds where a decision's options are close in value; Regular's per-pair caches warm before the first timed decision.
   - **The planner.** Use CORE-3's planner (`PlannerBot`, `choose`) where it serves. A Cats search of your own in `src/ai/cats/` is allowed if every world it reads comes from `fork_for_seat`. It must never read `game.state`'s other hand or a library's order, and never call `fork` on the true game.
3. **Choose on evidence.** Keep the design whose Hard-against-Regular share on the tuning seeds is highest within 50 ms p95. If no honest design you try beats Regular on the tuning seeds (share above 0.5 with the lower bound of its interval above 0.5 over at least 200 tuning pairs), stop building. Report every design's numbers, and run the proof runs on your best design. The bar is not lowered; the coordinator decides.

Commit each design you keep. Write in your report every tuning run: the seeds, the pairs, the share and interval, p50 and p95.

### Step 5. Hard as built

- `bot.py`: `DIFFICULTIES = ("regular", "hard")`. `Bot(seat, "hard", rng)` with `decide(game, decision, port) -> Action`. A decision with one legal action returns at once, as Regular's does. Hard draws its worlds from `rng` only.
- The Cats Hard budget is a named constant in `src/ai/cats/` (not `src/ai/core/budget.py`), with its numbers and how you set them in the docstring. Measured runs spend node or world budgets only, so they are deterministic. No clock decides a measured game; a wall ceiling is the server's, in CATS-10.
- `registry.py`: `BOTS["hard"]`.
- The module docstring of each new module states what Hard reads, as `plans.py`'s does: "Honest by construction". It names where its worlds come from and what it observes.

Tests (`tests/ai/cats/test_bot.py`, or a new `test_hard.py`):

- every Hard choice is legal over 20 seeded games, both seats;
- the same bot seed gives the same choices;
- **same view, same choice** (CORE-3's test (e) on Cats, for Hard). For at least 20 mid-game positions at each of `main`, `respond` and `choice`, a redeal of the hidden cards with another seed gives the same view, and Hard, with the same bot seed and the same observations, gives the same action. This is the test that catches a rollout run from the true state: a check of the bot's view alone missed it. If Hard keeps observations, build both games from one sequence of the seat's observations;
- `test_an_unknown_difficulty_is_refused` (`:49-51`) uses `"hard"` as the unknown name. Give it another.

Puzzles (`tests/ai/cats/test_puzzles.py`): Hard passes **every** one of the 21 positions, with bot seed `seed_for(1, <position id>, 0)` and PUZ-schema's rule (the twin pair gets one choice). Report Hard's choice on each, and its result over bot seeds 0 to 4.

Commit.

### Step 6. The proof runs

Run each with `nice -n 19`, one at a time. Time the first 4 pairs of each. A run that would pass 10 CPU-minutes goes to the Linux suite box, as SCP-6 did: a copy of the coordinator's `hd/remote_suite.sh` in the run's scratch folder, with its remote run line changed to the ladder command, at its low priority. Write no host name into the repository. On run seed 1, 200 pairs each:

1. `python3 scripts/ladder.py run --game cats --a hard --b legacy --pairs 200 --out <scratch>/hard_vs_legacy.json`
2. `... --a hard --b random --out <scratch>/hard_vs_random.json`
3. `... --a hard --b regular --out <scratch>/hard_vs_regular.json`
4. `... --a hard --b hard --out <scratch>/hard_floor.json`: the self-play floor.
5. `... --a regular --b random --out <scratch>/regular_vs_random.json`: Regular on your rules, for the record (CATS-6's 0.943 was on the old refill).
6. **The ceiling on your rules.** The hidden-card search of §5 changes with the refill. Rerun it on run seed 1 from your worktree root: `PYTHONPATH=. python3 <run scratch>/hd/w4/_close/mend/catsceil/ceil_seed1.py 30 200 1 <scratch>/ceiling_seed1.json` (the script is in the run's scratch folder). Its 400 game seeds equal the ladder's. Wave 4 measured 467 CPU-seconds on this Mac.
7. `python3 scripts/ladder.py bar --vs-legacy <1> --vs-random <2> --vs-regular <3>`: give its printed verdicts. Its criterion 3a reads a flat 0.95. Apply the Cats reading of §5 beside it (below).

Run seed 1 is played once per Hard design. If you change Hard after a seed-1 run, say so, and give every seed-1 run in your report, in order (CATS-6's round 1 ran it twice with a change between).

## Open items the planner gave this unit

Reproduce each at the base first, and keep the output.

| # | Item | Found by | Step | Reproduce |
|---|---|---|---|---|
| §4.12 5 | A round-end draw into an emptied hand stops the 5-card refill | CATS-6 | 1 | `refill_count.py` (the brief writer's) at the base, and one constructed state per regression test showing the short hand |
| §4.12 6 | `check()`'s not-your-turn reason names a seat number | CATS-5 | 1 | `C.check` on an off-turn action prints "… seat 1 …" |
| §4.12 7 | `port.printed` calls the private `cats_core._printed` | CATS-6 | 1 | `git grep -n "_printed" HEAD -- src tests` |
| §4.12 8 | The legacy rung wraps `CatsAIAdapter`; legacy Easy draws from the global `random` | CATS-5 | 2 | one Easy game twice under two global seeds: two results |
| §4.12 9 | Fork, `apply` and decision costs for Hard's budget; a cheaper claim policy in rollouts | CATS-6 | 4 | "What is measured already"; measure again at your head |
| §4.12 95 | `ARCHITECTURE.md:7` is false for Cats | CATS-5 | 3 | read the line |
| §4.9 4 | The legacy Cats Hard bot reads the hidden hand | PUZ-cats | 6 (the bar) | `tests/test_cats_legacy_bot.py::test_hard_reads_the_hidden_hand_two_states_that_differ_only_there_get_different_pounces` passes: legacy Hard is frozen as it plays, so the bar is judged against a bot that sees more than Hard |

Gary the One-Eyed Tabby's `SneakyPrinted` (§4.12 item 5's second half) is CATS-10's retune, not this unit's.

## The bar

PLAN §1.10, with §5's reading for Cats. All on run seed 1, 200 pairs a run (400 games), seats swapped and shuffles identical as the ladder pairs them:

1. **Against legacy** (`--b legacy`, the legacy Hard tier): share at least 0.60 and the 95% interval's lower bound at least 0.55. A share between 0.58 and 0.60 may be extended once to 400 pairs, declared before the extension starts.
2. **No deck worse:** no deck flagged by the one-sided sign test with Holm over the six decks, in the run against legacy.
3. **a. Against random-legal, read against the ceiling** (§5, decided by the coordinator for Cats alone): the run's interval reaches 0.95 (its upper bound at least 0.95), and its share is within 0.02 of the hidden-card search's share on the same seeds (step 6.6, at your head). Report `bench.bar`'s flat 0.95 verdict too.
   **b. Against Regular:** share at least 0.55, lower bound above 0.50. Unchanged by §5.
4. **Puzzles:** every PUZ-cats position, the twin pair among them.
5. **Errors and time:** zero errors in every run, and Hard's p95 decision under 50 ms. The bench's `timing.labels.hard.p95_ms` is the gate, read on this Mac with the load average reported. Also measure p50 and p95 per decision kind directly, outside the meter, as CATS-6 did.

Also the **self-play floor** (§1.10, §5): Hard against Hard on run seed 1. Report the share, its interval and its half-width beside the binomial 4.9 points. If the half-width passes 5 points, say how many pairs bring it to 5.

**When a criterion is not met,** report the measurement, never a lowered bar:

- the share, the interval, the per-deck table and the outcomes;
- for criterion 3b, ten games Hard lost to Regular and why each was lost (the deal, or a choice);
- your tuning-seed evidence for the source of strength (step 4).

The coordinator decides.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **The tests, twice.** `python3 -m pytest -q -p no:cacheprovider tests/ai/cats tests/test_cats_*.py tests/cards/cats tests/ai/core` passes twice with the same outcomes. `tests/cards/cats` is unchanged and passes.
2. **Each regression test bites.** The refill tests, the wording test and Easy's test each fail at the base and pass at your head. Use PLAN §4.2's form: `git diff <base>..HEAD -- src/engine/cats_core.py src/ai/cats_adapter.py | git apply -R`, run them, then `git checkout -- src/engine/cats_core.py src/ai/cats_adapter.py`. Paste both runs.
3. **The bar**, as "The bar" says: the six run summaries, `ladder.py bar`'s output, the ceiling's line, and the Cats reading worked out in numbers.
4. **Same view, same choice**, and Hard's 21 puzzle results.
5. **Time:** p50 and p95 per decision kind and overall, with the load average, and the bench's timing lines.
6. **The step-1 digests:** how many of the 504 games changed state and event list, and that every changed one had an emptied hand.
7. **Lint.** `ruff check --select F --output-format concise` on every Python file you changed: no finding step 0's counts lack, and none in a new file.
8. **`ci_quick.sh cats`.** `scripts/ci_quick.sh --base <wave-5 base> cats` exits 0. None of your files is in its shared list, so it should not escalate. If it does, show the full run green by suite_diff.
9. **The server imports.** `python3 -c "import src.server.main"` exits 0.
10. **suite_diff** (PLAN §2.1), at your last code commit. Each difference is one of these:
    - your new test ids, all passed;
    - `tests.test_cats_core` ids whose body you changed on purpose (reading A's two), each named;
    - `tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]` if the recording changed (below);
    - anything else, named with its cause.

    Rerun each differing id twice at the base and twice at your head. One that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- Every rule but rule 7's refill: who wins a trick (`decide_trick`), where a claim may go, scoring, the Commanders, Moods and Trinkets. The card texts (`render_text`). `tests/cards/cats` proves it, unchanged.
- Every public name of `cats_core.py` and its signature, apart from `_printed`'s rename. A new state field (reading B) goes last, with a default. CATS-8 calls `apply`, `check`, `claim_piles`, `score`, `cap`, `to_move`, `legal_actions` and the event types from the server this wave.
- How legacy Medium and Hard choose. Easy keeps its algorithm (a random card; a random pile that is not full); only where its randomness comes from changes.
- The port's protocol and the Regular bot's honesty: `tests/ai/cats/test_port.py`, `test_fork.py` and `test_redeal.py` pass. Regular changes only as step 1 allows.
- The server and the client: no file of theirs changes here.

## Recordings

The refill is a deliberate change to how Cats plays, so it may change `tests/fixtures/client_state/cats.json.gz`. The recorded game seats legacy Medium, and a third of games meet the case. Under reading A, every round with an emptied hand also shows the claimer its new hand at the claim decision.

- Record to scratch at the base (step 0) and at your head: `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.head.json`.
- Name every difference with its cause. If any, list `test_client_state_matches_recording[cats]` as changed on purpose.
- Commit no recording (§4.2).
- The Cats corpus (`tests/fixtures/corpus/cats/`) does not exist at your base. CATS-8 creates it this wave on the old refill, and the wave's integration walks it again on the merged head. Say in your report whether your change moves the Cats walk, so the integration expects it.

## Rules every wave-5 unit follows

- **Base.** `ce560a848` (wave 4 merged with its closing, on `hd-bots`), or the commit the run's prompt names. Work in your own git worktree. In a sparse checkout, include `src tests scripts docs data prompts .claude`. Cone mode keeps root files such as `ARCHITECTURE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run or a planted fault. Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Ladder runs and probes run one at a time under `nice -n 19`. A run over 10 CPU-minutes goes to the Linux suite box (step 6). Start no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **suite_diff on one machine.** The run's prompt names the wave's base files. At the time of writing they are `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848` on the Linux suite box; pytest's last line there is `249 failed, 16693 passed, 216 skipped, 158 xfailed`. Make your head's files the same way, after your last commit: `SUITE_TOOLS=<run scratch>/hd/base5 <run scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Scratch files, JSON runs and recordings go in the scratch folder the run's prompt names, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output; the base run beside the head run for every regression test.
- Step 0's reproductions.
- The refill: the reading you chose and why, rule 7 as now written, and the step-1 digest counts.
- Hard as built: its signature, where its worlds come from, what it observes, its budget and how you set it, and its source of strength with the tuning evidence for it. Also every design you tried and dropped, with its numbers.
- The bar: every criterion, met or not, with its numbers; the Cats reading of 3a worked out; the self-play floor and its half-width; Regular's run on your rules; the ceiling on your rules.
- Time: p50 and p95 per decision kind and overall, with the load average; fork and rollout costs at your head.
- The puzzles: Hard's choice on each of the 21, and its result over bot seeds 0 to 4.
- The recording: whether it changed, and each difference with its cause.
- Every test id added, and every id whose outcome or body changed, with the reason.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each. Include: what CATS-10 needs to seat Hard (bot state kept per session if Hard keeps observations; a wall ceiling in the server); any rule of the core that reads wrong once Hard plays it; a public core function the next owner of `cats_core.py` should add (for example what a hypothetical own-Snack win would force, which `plans._forced_gain` and CATS-8's server both compute).
