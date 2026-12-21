# CATS-7 report: the Cats Hard bot, its bar, and the refill

Unit CATS-7, wave 5. Branch `hd-w5/CATS-7`, base `876b2401914e0e6478f44cd9dac55ba9a194e253`. Paths `<scratch>` below are `hd/w5/CATS-7/` in the run's scratch folder.

## What a player or a caller sees now

- A seat whose hand a trick empties draws 5 as that trick is decided, so every printed draw of the round (Pillow Princess, Cinnamon Bun, the last card's win, loss or entry draw) adds to a full hand. Regular self-play, 360 games: 0 rounds start short (188 rounds in 117 games at the base).
- `check()` refuses an off-turn move with "It is not your turn: the other player is to play the Pounce." (no seat number). `cats_core.sneaky_printed` is public; `port.printed` calls it.
- Legacy Easy draws from the game's own numbers, so a seeded game against it replays.
- `python3 scripts/ladder.py run --game cats --a hard --b legacy` works. The registry has `random`, `regular`, `hard`, `legacy` (the legacy Hard tier), `legacy-medium` and `legacy-easy`.
- `Bot(seat, "hard", rng)` (`src/ai/cats/bot.py`, `src/ai/cats/hard.py`). No player meets it yet; CATS-10 seats it.
- `ARCHITECTURE.md` line 7 says Cats plays on its own pure core.

## Commits

| Commit | Step |
|---|---|
| `723a3b298` | 1: the refill (reading A), `check()`'s off-turn words, `sneaky_printed` public; tests |
| `73e43a7cc` | 2: legacy Easy draws from the state's numbers; the `legacy`, `legacy-medium`, `legacy-easy` rungs |
| `b1d2f794d` | 3: `ARCHITECTURE.md` line 7 |
| `e70781a6b` | 4/5: Hard, first kept design (search on every decision; 0.585 against Regular on tuning, but 0.937 against random-legal) |
| `669ecf867` | 4/5: Hard as built: the check that the other seat plays as Regular, and the 2-standard-error rule |
| (this report) | report |

## Files changed (base to head, lines added and removed)

| File | + | - |
|---|---:|---:|
| `ARCHITECTURE.md` | 1 | 1 |
| `src/ai/cats/bot.py` | 14 | 5 |
| `src/ai/cats/hard.py` (new) | 270 | 0 |
| `src/ai/cats/plans.py` | 51 | 8 |
| `src/ai/cats/port.py` | 8 | 3 |
| `src/ai/cats/registry.py` | 36 | 4 |
| `src/ai/cats_adapter.py` | 10 | 3 |
| `src/engine/cats_core.py` | 26 | 11 |
| `tests/ai/cats/test_bot.py` | 2 | 2 |
| `tests/ai/cats/test_hard.py` (new) | 136 | 0 |
| `tests/ai/cats/test_legacy.py` (new) | 29 | 0 |
| `tests/ai/cats/test_puzzles.py` | 41 | 1 |
| `tests/ai/cats/test_registry.py` | 21 | 1 |
| `tests/test_cats_core.py` | 73 | 7 |
| `docs/draft-door/wave-5/reports/CATS-7.md` (new) | this file | |

No file outside "Files you own" changed. `src/ai/core/*`, the server, the client, `src/cards/cats/**`, `tests/cards/cats/*`, `tests/ai/cats/puzzles.yaml` and the legacy Medium and Hard tiers are unchanged.

## Step 0: the base and the reproductions

- `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/cats tests/test_cats_*.py tests/cards/cats tests/ai/core` at the base: `562 passed in 45.13s` (load 13.5).
- `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.base.json`: 28 snapshots.
- `ruff check --select F --output-format concise` on each file to be edited: `All checks passed!` for all 11.

| Item | Reproduction at the base |
|---|---|
| §4.12 5, the refill | The brief writer's `refill_count.py 10` (Regular self-play, 360 games): `rounds started short after an emptied hand: 188; games with one: 117; causes {'Pillow Princess': 59, 'Cinnamon Bun': 12, 'The Whole Roast Chicken': 8, 'The Bedraggled Earl': 3, 'The Alley Phantom': 2, 'Greg': 2, 'Marshmallow': 1, 'Catnip Mouse': 1, 'The Penumbra Twin': 1}`. One constructed state per regression test, each failing at the base (proof 2). |
| §4.12 6, the wording | `C.check` on an off-turn play and claim at a round-1 Pounce: `It is not your turn: seat 1 is to play the Pounce.` |
| §4.12 7, `_printed` | `git grep -n "_printed(" HEAD -- src tests scripts`: `src/ai/cats/port.py:79: return C._printed(state, 0), C._printed(state, 1)`, `src/engine/cats_core.py:958: def _printed(...)`, `:967` (the other hits are test names such as `..._as_printed(`). |
| §4.12 8, Easy | One Easy-vs-Easy core game played with the global `random` seeded 1, then 2: `same to_json? False`. |
| §4.12 9, costs | `rollout_cost.py`, load 14.9: Regular rollout r1 2.21 ms (25 steps), r3 1.79, r5 1.32, r7 0.73, r9 0.21; with the claim by immediate points r1 1.74, r3 1.42, r5 1.04, r7 0.64, r9 0.20; `fork_for_seat` 0.241 ms. |
| §4.12 95, `ARCHITECTURE.md:7` | It read "The games share one event-driven engine core and specialize it ...". |
| §4.9 4, legacy Hard reads the hidden hand | `tests/test_cats_legacy_bot.py::test_hard_reads_the_hidden_hand_two_states_that_differ_only_there_get_different_pounces`: `1 passed`. Unchanged at the head: the legacy Hard tier is frozen, so criterion 1 is judged against a bot that sees more than Hard. |

## Step 1: the refill, the wording, the public name

**Reading A: the refill comes first.** In `_resolve`, right after `TrickResolved`, each hand that holds no card draws 5 (`_refill`); then the on-win, on-lose, claim and round-end effects run, and every draw among them adds to the new hand. `_end_round` keeps its refill for a hand still empty at the round's end. Why A: every printed "draw a card" then adds a card, whatever round-end order a player imagines; reading B "up to 5" would make a printed draw add nothing, and B "by 5" gives A's counts with more state (a new `Trick` field in `to_json`) and two moments a hand can refill. A is three lines in the core. The claimer now sees its refilled hand at its claim decision.

Rule 7 as now written (`src/engine/cats_core.py:38-45`):

> 7. A hand refills as soon as a trick empties it: as the trick is decided, before any of its effects, each hand that holds no card draws 5 from its library. Every later draw of the round (a card's win, loss or entry draw, a round-end draw) adds to the new hand. At the round's end, after the round-end effects, a hand that is still empty draws 5 again. A seat with no card at all loses the next trick, no card moves, and that round ends too. A draw from an empty library first shuffles the seat's discard into it; with both empty it draws nothing.

- `plans.py`'s docstring no longer says a draw can stop a refill ("so a card's draw counts; an emptied hand has refilled before the claim, rule 7"). No sentence of Regular's policy became false otherwise; Regular is unchanged.
- The count the regression tests assert: the refill's 5 plus the printed draw (6, or 7 for the two-card entry draws), never fewer than 5.
- The two tests reading A flips (mine): `test_an_empty_hand_refills_to_5_while_the_other_hand_keeps_its_cards` is now `test_an_empty_hand_refills_to_5_as_the_trick_is_decided_while_the_other_hand_keeps_its_cards` (the `Drew` comes in the Counter's `apply`, after `TrickResolved`), and `test_a_draw_from_an_empty_library_shuffles_the_discard_in_from_the_states_own_random` reads the `Shuffled` from the Counter's `apply`.
- The wording: "It is not your turn: the other player is to play the Pounce." It keeps "not your turn", so `test_a_refused_action_leaves_the_state_as_it_was_and_names_a_reason` is unchanged.
- The public name: `sneaky_printed(state, seat) -> bool`, with a docstring; `_resolve` and `port.printed` call it. `port.printed` stays: `plans.py` reads both seats at once through it. `git grep -nw "_printed" HEAD -- src tests scripts` finds nothing (exit 1). (The brief's pattern `"_printed("` also matches `sneaky_printed(`, so the word match is the proof.)

**The 504-game digests** (CATS-6's `core_digests.py`, extended to note emptied hands, `<scratch>/probes/core_digests2.py`, base run from the base checkout, head from the worktree):

```
504 games; final state differs in 153; event list differs in 497
games with a trick that emptied a hand (base): 500
changed event list without an emptied hand: []
changed state without an emptied hand: []
unchanged event list with an emptied hand: 3
```

Every game with another event list or another final state had a trick that emptied a hand. Under reading A the refill's `Drew` moves before the claim in every such round, so nearly every game's event list changes.

`refill_count.py 10` at the head: `rounds started short after an emptied hand: 0; games with one: 0`.

## Step 2: legacy Easy and the rungs

- Easy's card and pile come from `random.Random((((seed << 32 | rng) * 16 + round) * 4 + phase) * 2 + seat)`: the state's own seed, random-step counter, round, phase index and the seat. No `hash()`. `CatsAIAdapter(difficulty, seat)` keeps its signature; Medium and Hard are unchanged.
- `registry.Legacy(seat, tier)` answers `CatsAIAdapter(tier, seat).choose(state)` as the port's action. `BOTS["legacy"]` is the Hard tier; `legacy-medium`, `legacy-easy`.

## Step 3: `ARCHITECTURE.md` line 7

It now ends: "Nine of the games share one event-driven engine core and specialize it with their own turn managers, combat managers and resource systems; Cats plays on its own pure data core, `src/engine/cats_core.py`, with no events or interceptors." Every path the line names exists (`src/server/modes/`, `src/server/main.py`, `frontend/`, `src/engine/cats_core.py`). `src/server/modes/cats.py` is the only mode that imports a pure core.

## Step 4: measure before you build

All on tuning seeds (101 to 104), never run seed 1 before the proof runs. Every run is in `<scratch>/tune/`. "Pairs" is ladder pairs (two games each).

**The baselines on my rules** (`tune/baselines_50x101-103.out`, 50 pairs a seed):

| Regular against | 101 | 102 | 103 | mean |
|---|---|---|---|---|
| random | 0.970 | 0.970 | 0.955 | 0.965 |
| legacy | 0.735 | 0.755 | 0.795 | 0.762 |
| regular | 0.500 | 0.500 | 0.500 | 0.500 (Regular draws nothing on its seed, so each pair is one game twice) |

The brief writer's searches against Regular (`search_vs_regular.py`, 16 rollouts per action, 50 pairs a seed, `tune/search_vs_regular_16x50.out`):

| Search | 101 | 102 | 103 | mean | p95 |
|---|---|---|---|---|---|
| clairvoyant (reads the hidden hand and library order) | 0.770 | 0.795 | 0.835 | 0.800 | 166-172 ms |
| honest (16 redealt worlds) | 0.570 | 0.500 | 0.460 | 0.510 | 173-187 ms |

Against Regular the hidden cards are worth a lot (0.800). A search that reads only the other hand's true cards, with the libraries redealt (`probes/handclair.py`, 8 worlds, seed 101), scored 0.725: most of the clairvoyant edge is the other hand.

**Candidate sources of strength.** Each row is a design against Regular (`tune/hard_designs.out`); "one-ply" means each candidate card played in each world and rolled out to the end with Regular on both seats.

| Design | Pairs (seeds) | Share | p95 per decision |
|---|---|---|---|
| Inference: worlds weighed by whether Regular, holding the world's hand, plays what the other seat played this hand; 8 heaviest of 24; search only after one weighed play | 150 (101-103) | 0.495 | 81-86 ms |
| The same with the TRUE other hand (a bound, never a bot) | 150 | 0.633 | 77-80 ms |
| Trick read: each Pounce's chance to win the trick now over 64 weighed hands, less over the unweighed ones, added to Regular's value | 150 / 150 | 0.493 / 0.477 | 19-21 ms |
| One-ply, 16 uniform worlds, every Pounce and Counter, ties to Regular, final margin / 1000 as a tie-break | 150 | 0.578 | 180 ms |
| The same with inference-weighed worlds (16 of 48) | 150 | 0.588 | 173-186 ms |
| 16 uniform worlds, rollouts cut at the hand's end with a fitted leaf, claims by immediate points | 150 | 0.540 | 80-89 ms |
| The same with inference (16 of 48) | 150 | 0.540 | 85-90 ms |
| The same pruned to Regular's best 3 cards | 150 | 0.543 | 52-56 ms |
| The same with 8 worlds | 150 | 0.492 | 43-46 ms |
| Exact Regular rollouts read on the world, best 3 cards, 16 worlds | 150 | 0.588 | 86-89 ms |
| ... 10 worlds | 150 | 0.565 | 53 ms |
| ... 8 worlds | 150 | 0.555 | 43-47 ms |
| ... 8 worlds, value sigmoid(margin / 3) | 150 | 0.535 | 43-44 ms |
| Step budget 600 (7 worlds in round 1 to 20 in rounds 7-9), best 3 cards (`e70781a6b`) | 200 (101-104) | 0.585 | 43-47 ms |
| ... best 2 cards | 200 | 0.554 | 47-49 ms |
| ... step budget 540 | 200 | 0.580 | 40-44 ms |
| `e70781a6b` against random-legal | 150 (101-103) | 0.937 (Regular 0.965) | 43-46 ms |
| `e70781a6b` against legacy | 100 (101-102) | 0.810 (Regular 0.745) | 42-45 ms |
| + the check that the other seat plays as Regular | 200 / 150 random | 0.550 / 0.958 | 45-46 ms |
| + a gain must clear 2 standard errors (`669ecf867`, Hard as built) | 200 / 150 random | **0.555 / 0.968** | 41-45 ms |
| ... at 1 standard error | 200 | 0.5625 | 44-45 ms |

What the table says:

- **Inference over the other hand gains nothing measurable.** It is correct (against Regular the true hand passes it at every one of 663 decisions once Regular's tied cards count, `probes/infer_check.py`), but it keeps about half of the dealt hands (mean 51%, median 45%), and it sharpens the trick outcome only once 3 or more plays of one hand are weighed (Brier 0.105 to 0.049; with 1 play 0.081 to 0.077, `tune/brier.out`). Weighed and unweighed searches score alike (0.588 against 0.578; 0.540 against 0.540).
- **Exact play late** was not built as a separate design: the step budget gives rounds 7-9 twenty worlds, which is where exact enumeration would have spent its time.
- **What beats Regular is the plain one-ply search, done carefully, with enough worlds**: it runs at every Pounce and Counter, not only after a weighed play; ties go to Regular's choice (the brief writer's probe took the first card in legal order on a tie, 0.510); the final margin breaks ties between rollouts; rollouts run Regular exactly (cut rollouts and cheap claims cost about 0.04: 0.540 against 0.588); the candidates are Regular's best three (pruning cost nothing: 0.543 against 0.540); and more worlds help (8: 0.555, 10: 0.565, 16: 0.588).
- **Fitting 50 ms.** Rollouts read on the world itself (Regular chooses the same on a world as on the seat's canonical view of it: 3,647 of 3,647 positions, `probes/` check; the rollout's values equal the canonical rollout's on every tested state), the claim's after-state reused, and the pile table cached: an exact rollout from round 1 costs 1.67 ms against 2.05 (load 21). Then a budget of rollout steps, not a fixed world count, so each search costs about the same.
- **The check of the other seat.** The search plays the other seat as Regular in its rollouts. Against random-legal that cost games: 0.937 against Regular's 0.965 on the same 150 pairs. Hard now searches only while the other seat's plays read as Regular's, and otherwise plays Regular's choice: 0.958, then 0.968 with the 2-standard-error rule. Against Regular it costs about 0.03 (0.585 to 0.555); the bar's 3a needs it more than 3b needs the 0.03.
- **The 2-standard-error rule** came from a blunder position. With the check, `cats-cheap-counter-against-a-low-sleek-pounce` played Sir Reginald (Regular: Tabitha) at its bot seed: one-ply rollouts are noisy (Tabitha won between 2.9 and 7.0 of 11 worlds depending on the seed). A card now replaces Regular's choice only when its mean gain, world by world, clears 0 by 2 standard errors.

**Choice.** The design with the highest share within 50 ms p95 was `e70781a6b` (0.585), but it fails 3a's spirit against random-legal (0.937 against Regular's 0.965). `669ecf867` keeps 0.555 against Regular over 200 tuning pairs and matches Regular against random-legal. It is the design the proof runs played. Run seed 1 was played once, with this design only.

## Hard as built

- **Signature.** `Bot(seat, "hard", rng)` with `decide(game, decision, port) -> Action` (`bot.py`); the policy is `hard.Hard(me, rng, budget=HARD)` with `choose(game) -> ("play", card) | ("claim", pile)`. A play with one card returns at once; a claim is Regular's claim.
- **What it reads.** The true game only through `port.canonical(state, seat)` (Regular's input) and `fork_for_seat`. It draws everything from `rng`.
- **Its worlds.** World 1 is `fork_for_seat(game, seat, PORT, Random(rng.getrandbits(32)))`; world k is world 1 dealt again with `port.redealt` and the k-th generator. A deal depends only on the seat's view and the generator, so each world equals the one `fork_for_seat` deals from the true game with that generator (`test_every_world_hard_weighs_is_one_fork_for_seat_deals` checks all of them).
- **What it observes** (`Memory`, read from the canonical view at its own decisions): the other seat's cards that came into view since its last decision (so its Counter to Hard's Pounce, and its Pounce when Hard Counters), the other seat's library and discard sizes (a drop means it drew, and this hand's plays are dropped), and the position each play was chosen from. `read` weighs each play: the share of 12 hands dealt from the view, with the cards played since put back, whose Regular would play that card (`plans.play_choices`, Regular's tied cards), plus 0.05, against random play's one card in the hand; the log ratio sums over the game (`Memory.evidence`). Against Regular the evidence allows a search at 91% of Hard's decisions from round 3, against random play at 58% (test, 8 games each).
- **The search** (while the evidence is not below 0, at a Pounce or a Counter with two or more names): Regular's choice and its next two cards by Regular's own worth (`plans.play_values`); `worlds_for` gives `600 // (candidates × 3 × rounds left)` worlds, between 4 and 20 (with 3 candidates: 7 in round 1, 8, 9, 11, 13, 16, then 20 in rounds 7 to 9); each candidate in each world is rolled out to the end, Regular on both seats, scoring 1, 0.5 or 0 plus the margin / 1000; another card is played only when its mean gain over Regular's choice clears 0 by 2 standard errors.
- **The budget** is `hard.HARD = Budget(steps=600, min_worlds=4, max_worlds=20, candidates=3, hands=12, sure=2.0)`, with its numbers and how they were set in the docstring. Measured runs spend steps and worlds only; no clock decides anything.
- **Source of strength**: a careful one-ply search over Regular, gated on the other seat playing as Regular. Its tuning evidence is the table above; its proof is criterion 3b below.

`plans.py` changes, Regular's choices unchanged (a 216-game Regular self-play digest, `<scratch>/probes/regular_digest.py`, is `7fd52819...` before and after each change): `play_values` and `play_choices` read Regular's per-card worth and its tied cards (`_pick` takes an `out` dict); `claim_values` can hand back each pile's after-state; `_pile_table` is cached by the seat's own piles, Trinkets, Commander and deck names. `port.redealt(state, seat, rng)` is `redeal`'s deal of one state.

## The bar (run seed 1, 200 pairs a run, head `669ecf867`)

Each run took under 4 CPU-minutes, so all ran on this Mac, one at a time under `nice -n 19` (the first 4 pairs of each, timed first: 147, 154, 285, 510 and 7 ms CPU a game). Logs: `<scratch>/proof/step6.log`, runs `<scratch>/proof/*.json`, summaries `*.out`.

```
$ python3 scripts/ladder.py run --game cats --a hard --b legacy --pairs 200 --out <scratch>/proof/hard_vs_legacy.json
paired share of hard: 0.834, 95% interval [0.801, 0.865] over 200 pairs
games of hard: 330 won, 63 lost, 7 drawn (7 at draw), 0 errors
  Couch Empire 0.844, Naptime Tyrants 0.852, Snack Rush 0.774, Shadow Cats 0.838, Greg's Diary 0.836, Naptime Denial 0.871 (none flagged)
ms per legacy call: p50 0.176, p95 0.746 over 5157 calls
ms per hard call: p50 0.818, p95 41.536 over 5336 calls          (load 16.7 before, about 15 after)

$ ... --a hard --b random --out <scratch>/proof/hard_vs_random.json
paired share of hard: 0.945, 95% interval [0.922, 0.965] over 200 pairs
games of hard: 378 won, 22 lost, 0 drawn (none), 0 errors
ms per hard call: p50 0.738, p95 39.964 over 5741 calls          (load 14.6)

$ ... --a hard --b regular --out <scratch>/proof/hard_vs_regular.json
paired share of hard: 0.564, 95% interval [0.540, 0.589] over 200 pairs
games of hard: 224 won, 173 lost, 3 drawn (3 at draw), 0 errors
  Couch Empire 0.531, Naptime Tyrants 0.547, Snack Rush 0.536, Shadow Cats 0.537, Greg's Diary 0.595, Naptime Denial 0.647
ms per hard call: p50 20.605, p95 44.231 over 5227 calls

$ ... --a hard --b hard --out <scratch>/proof/hard_floor.json
paired share of hard: 0.511, 95% interval [0.487, 0.536] over 200 pairs
games of hard: 202 won, 193 lost, 5 drawn (5 at draw), 0 errors
ms per hard call: p50 19.963, p95 43.313 over 10409 calls       (load 12.3 before, 16.4 after)

$ ... --a regular --b random --out <scratch>/proof/regular_vs_random.json
paired share of regular: 0.940, 95% interval [0.917, 0.963] over 200 pairs
games of regular: 376 won, 24 lost, 0 drawn (none), 0 errors
```

The ceiling on my rules, from the worktree root (467 CPU-seconds on the old refill; 461 here, load 15.8 before, 13.0 after):

```
$ PYTHONPATH=. python3 <run scratch>/hd/w4/_close/mend/catsceil/ceil_seed1.py 30 200 1 <scratch>/proof/ceiling_seed1.json
1 {'win': 390, 'loss': 9, 'draw': 1, 'error': 0} cpu 461s
mc N=30 pairs 200 seeds [1]: share 0.9762 W390 L9 D1
```

Its JSON gives 0.976 [0.960, 0.990]; its 400 game seeds equal those of `hard_vs_random.json`.

```
$ python3 scripts/ladder.py bar --vs-legacy <scratch>/proof/hard_vs_legacy.json --vs-random <scratch>/proof/hard_vs_random.json --vs-regular <scratch>/proof/hard_vs_regular.json
bar for hard (cats):
  pass        1 against legacy: hard against legacy: 0.834 [0.801, 0.865] over 200 pairs; needs >= 200 pairs, share >= 0.600, lower bound >= 0.550
  pass        2 every deck: no deck flagged
  fail        3a against random-legal: hard against random: 0.945 [0.922, 0.965] over 200 pairs; needs share >= 0.950
  pass        3b against Regular: hard against regular: 0.564 [0.540, 0.589] over 200 pairs; needs share >= 0.550, lower bound > 0.500
  not judged  4 puzzles: not judged here
  pass        5 errors: 0 errors in 3 runs; ms per call (not judged here): legacy p50 0.18 ms, p95 0.75 ms; hard p50 0.82 ms, p95 41.54 ms
```
Exit 1 (3a's flat reading).

| Criterion | Result | Met |
|---|---|---|
| 1 against legacy | 0.834 [0.801, 0.865], 200 pairs | yes |
| 2 no deck worse | none flagged (lowest Snack Rush 0.774) | yes |
| 3a flat 0.95 (`bench.bar`) | 0.945 | no |
| 3a, the Cats reading (§5) | interval reaches 0.95: upper bound 0.965, yes. Within 0.02 of the hidden-card search on the same seeds: 0.976 - 0.945 = 0.031, no | **no** |
| 3b against Regular | 0.564 [0.540, 0.589] | yes |
| 4 puzzles | all 21, the twin pair one choice | yes |
| 5 errors and time | 0 errors in all five runs; Hard p95 41.5 ms (legacy run, load about 15-17), 40.0, 44.2 and 43.3 ms in the other three | yes |

**3a is not met under the Cats reading.** The bar is not lowered; the coordinator decides. What the numbers say:

- The ceiling rose with the refill: 0.964 on the old rule (wave 4's closing, the same 400 games), 0.976 now. Under reading A a hand never plays out of one card for rounds, so the search that reads the hidden cards finds more to exploit.
- Hard is 0.005 above Regular against random-legal (0.945 against 0.940, 2 games in 400), and both are about 0.03 below that search. Hard's search is off against a seat whose plays do not read as Regular's, so against random play it is Regular with an occasional search.
- The ceiling search plays the other seat as random-legal in its rollouts. The honest version of that (rollouts against a random model, in redealt worlds) is the one candidate I did not build: CATS-6's version scored 0.9225 against Regular's 0.925 on the old rules, but it lacked what made Hard's search work against Regular (ties to Regular, the margin, exact rollouts, the 2-standard-error rule). It would also need a test that the other seat plays at random, not merely unlike Regular, or it would misread a person.
- Per deck against random-legal: Couch Empire 0.961, Naptime Tyrants 0.945, Snack Rush 0.937, Shadow Cats 0.942, Greg's Diary 0.966, Naptime Denial 0.948, none flagged; outcomes 378 won, 22 lost, 0 drawn, 0 errors.

**The self-play floor**: 0.511 [0.487, 0.536], half-width 2.4 points against the binomial 4.9 (pairing halves it). Under 5 points, so 200 pairs suffice.

**Regular on my rules**: 0.940 [0.917, 0.963] against random-legal (CATS-6's 0.943 was on the old refill), 376 won, 24 lost.

## Time

The bench's meter (`timing.labels.hard`), one line per run: p95 41.5 ms (against legacy, load 16.7 before the run and about 15 after), 40.0 ms (random, 14.6), 44.2 ms (Regular, 14.0 before, 12.2 after), 43.3 ms (Hard, 12.3 before, 16.4 after). All under 50.

Measured directly, outside the meter (`<scratch>/probes/kinds.py legacy 200`: `perf_counter` around `decide`, over the same 400 games as the run against legacy, share 0.834; load 12.9 before, 12.1 after):

| Decision | n | p50 ms | p95 ms | max ms |
|---|---:|---:|---:|---:|
| all | 5,336 | 0.81 | 41.22 | 179.88 |
| main (Pounce) | 1,627 | 0.08 | 42.78 | 179.88 |
| respond (Counter) | 1,652 | 1.70 | 42.61 | 171.32 |
| choice (claim) | 1,736 | 0.18 | 1.03 | 62.18 |
| one action | 321 | 0.04 | 1.66 | 2.16 |

Against legacy the check of the other seat often keeps Hard on Regular's choice, so the medians are low; against Regular the median decision is 20.6 ms (the meter). A search costs about the same at every round by construction. The maxima are the first decision of a deck pair (Regular's per-pair tables for both seats, built inside the rollouts) and load spikes.

Costs at the head (`<scratch>/tune/costs.head.out`, `rcost2.out`): `fork_for_seat` p50 0.286 ms, p95 0.374 ms (load 11.6); `port.redealt` 0.011 ms; reading one play of the other seat 0.03-0.15 ms a dealt hand; an exact Regular rollout read on the world, warm caches (load 21): round 1 1.67 ms, round 3 1.32, round 5 0.99, round 7 0.62, round 9 0.19 (the canonical-view rollout: 2.05, 1.71, 1.27, 0.77, 0.25).

## The puzzles

`tests/ai/cats/test_puzzles.py::test_hard_passes_every_position` (21 ids) and `test_hard_makes_one_choice_across_each_twin_group` pass at bot seed `seed_for(1, <position id>, 0)`. Hard's choice on each, at that seed and over bot seeds 0 to 4 (`test_hard_on_every_position_over_bot_seeds_0_to_4`, `-s`):

| Position | Class | Hard at `seed_for(1, id, 0)` | Bot seeds 0-4 |
|---|---|---|---|
| `cats-yowling-pounce-sets-lowest-wins` | blunder | The Alley Phantom | 5/5 passed, all The Alley Phantom |
| `cats-trinket-pounce-gives-the-trick-away` | blunder | Gary Junior | 5/5 passed, all Gary Junior |
| `cats-bartholomew-claimed-into-nap` | blunder | Nap | 5/5 passed, all Nap |
| `cats-first-free-claim-goes-to-snack` | blunder | Snack | 5/5 passed, all Snack |
| `cats-claim-to-nap-when-snack-is-full` | blunder | Nap | 5/5 passed, all Nap |
| `cats-cheap-counter-against-a-low-sleek-pounce` | blunder | Tabitha | 5/5 passed, all Tabitha |
| `cats-snack-pounce-under-sleek` | blunder | Whispertoes | 5/5 passed, all Whispertoes |
| `cats-hidden-hand-holds-a-zero` | blunder | Gary Junior | 5/5 passed, all Gary Junior |
| `cats-hidden-hand-holds-only-high-cats` | blunder | Gary Junior | 5/5 passed, all Gary Junior |
| `cats-counter-matches-a-sleek-tie` | play_well | Biscuit | 5/5 passed, all Biscuit |
| `cats-counter-ties-under-fluffy-when-behind` | play_well | Sergeant Snuggles | 5/5 passed, all Sergeant Snuggles |
| `cats-zoomies-answers-a-scrappy-pounce` | play_well | The 3 a.m. Zoomies | 5/5 passed, all The 3 a.m. Zoomies |
| `cats-bartholomew-ties-the-unobserved` | play_well | The Magnificent Bartholomew | 5/5 passed, all The Magnificent Bartholomew |
| `cats-brigadier-ties-hidden-whispertoes` | play_well | The Brigadier | 5/5 passed, all The Brigadier |
| `cats-throw-the-on-lose-draw-card` | play_well | Lord Tufts | 5/5 passed, all Lord Tufts |
| `cats-low-scrappy-pounce-once-the-zeros-are-gone` | play_well | Gary Junior | 5/5 passed, all Gary Junior |
| `cats-sneaky-bluff-pounce-once-the-big-cats-are-gone` | play_well | Whispertoes | 5/5 passed, all Whispertoes |
| `cats-never-pounce-madam-inkblot` | play_well | Whispertoes | 5/5 passed, all Whispertoes |
| `cats-high-sleek-pounce-once-the-big-cats-are-gone` | play_well | The Brigadier | 5/5 passed, all The Brigadier |
| `cats-third-territory-claim-pays-seven` | play_well | Territory | 5/5 passed, all Territory |
| `cats-counter-with-the-non-snack-at-four` | play_well | Crumpet | 5/5 passed, all Crumpet |

At every position and every seed, Hard's choice is Regular's. The twin pair (`cats-hidden-hand-*`) gets Gary Junior in both.

## The recording

`test_client_state_matches_recording[cats]` changes on purpose (the integration re-records; no recording is committed). Recorded to `<scratch>/cats.base.json` and `<scratch>/cats.head.json` and compared whole (`<scratch>/recording_diff.out`): snapshots 0 to 9 are equal; at snapshot 10 (round 5) the human's last card, Duchess Velvet, wins and draws. At the base the log reads "Human drew 1 (Duchess Velvet)." and the hand holds 1 card; at the head it reads "Human drew 5 to refill." then "Human drew 1 (Duchess Velvet)." and the hand holds 6. Every later snapshot (11 to 27) differs because the game goes on from a different hand. 730 field differences in all, every one after that point.

The Cats corpus (CATS-8's `tests/fixtures/corpus/cats/`, written on the old refill this wave) moves too: under reading A every round whose trick empties a hand logs "drew 5 to refill" before the claim, and any game that met the short-hand case plays on differently. The integration should expect the Cats walk to change.

## Tests added or changed

Added:

- `tests/test_cats_core.py`: `test_a_behind_seat_whose_hand_the_round_empties_starts_the_next_round_with_a_full_hand_and_pillow_princess_card`, `test_a_last_card_that_loses_and_draws_leaves_a_full_hand_and_its_card`, `test_an_on_enter_draw_into_a_hand_the_trick_emptied_adds_to_the_refill[The Whole Roast Chicken-Tabitha-2]`, `[The Magnificent Bartholomew-Crumpet-2]`, `test_cinnamon_buns_draw_after_round_3_adds_to_a_hand_the_round_emptied`, `test_a_move_by_the_seat_that_does_not_owe_it_is_refused_in_a_players_words`.
- `tests/ai/cats/test_legacy.py::test_an_easy_game_replays_whatever_the_global_random_holds`.
- `tests/ai/cats/test_registry.py`: `test_a_run_against_legacy_easy_replays_whatever_the_global_random_holds`, `test_one_pair_of_each_legacy_rung_against_regular_has_no_error`.
- `tests/ai/cats/test_hard.py`: `test_every_hard_choice_is_legal_over_20_games_in_either_seat[p1]`, `[p2]`, `test_the_same_bot_seed_gives_the_same_choices`, `test_two_true_states_with_one_view_get_one_choice`, `test_every_world_hard_weighs_is_one_fork_for_seat_deals`, `test_each_play_hard_records_is_one_regular_makes_from_the_true_hand_it_rebuilds`, `test_hard_searches_against_a_seat_that_plays_as_regular_and_mostly_plays_regular_against_random_play`.
- `tests/ai/cats/test_puzzles.py`: `test_hard_passes_every_position[<21 ids>]`, `test_hard_makes_one_choice_across_each_twin_group`, `test_hard_on_every_position_over_bot_seeds_0_to_4`.

Body changed on purpose:

- `tests/test_cats_core.py::test_an_empty_hand_refills_to_5_while_the_other_hand_keeps_its_cards`, renamed `test_an_empty_hand_refills_to_5_as_the_trick_is_decided_while_the_other_hand_keeps_its_cards`: reading A moves the refill into the Counter's `apply`.
- `tests/test_cats_core.py::test_a_draw_from_an_empty_library_shuffles_the_discard_in_from_the_states_own_random`: the same, for the `Shuffled`.
- `tests/ai/cats/test_bot.py::test_an_unknown_difficulty_is_refused`: `"ultra"` in place of `"hard"`, which now exists.
- `tests/ai/cats/test_registry.py::test_the_bench_loads_the_cats_registry`: the six rungs.

Outcome changed on purpose: `tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]` (the recording, above).

## Proofs

1. **The tests, twice.** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/cats tests/test_cats_*.py tests/cards/cats tests/ai/core` at `669ecf867`: `601 passed in 75.51s`, then `601 passed in 73.22s`; the two runs' per-id outcomes (`-rA`) are identical (`cmp` of the sorted lists prints nothing; 601 ids). `git diff 876b2401..HEAD -- tests/cards/cats` is empty. Passes: yes.
2. **Each regression test bites** (`<scratch>/proof2_base.out`, `proof2_head.out`). At `669ecf867`: `git diff 876b2401914e0e6478f44cd9dac55ba9a194e253..HEAD -- src/engine/cats_core.py src/ai/cats_adapter.py | git apply -R`, then

   ```
   $ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats_core.py tests/ai/cats/test_legacy.py -k "<the 7>" --tb=line
   tests/test_cats_core.py:300: AssertionError: assert [('Pillow Princess', 1)] == [('refill', 5...Princess', 1)]
   tests/test_cats_core.py:307: AssertionError: assert [('Lord Tufts', 1)] == [('refill', 5...rd Tufts', 1)]
   tests/test_cats_core.py:318: AssertionError: assert [('The Whole ... Chicken', 2)] == [('refill', 5... Chicken', 2)]
   tests/test_cats_core.py:318: AssertionError: assert [('The Magnif...tholomew', 2)] == [('refill', 5...tholomew', 2)]
   tests/test_cats_core.py:326: AssertionError: assert [('Cinnamon Bun', 1)] == [('refill', 5...amon Bun', 1)]
   tests/test_cats_core.py:443: AssertionError: assert ('It is not your turn: seat 1 is to play the Pounce.' and ...
   tests/ai/cats/test_legacy.py:28: AssertionError: assert {'phase': 'ov...], ...}], ...} == {'phase': 'ov...], ...}], ...}
   7 failed, 73 deselected in 0.60s
   ```

   then `git checkout -- src/engine/cats_core.py src/ai/cats_adapter.py` (status clean) and the same command: `7 passed, 73 deselected in 0.61s`. At the base each refill case leaves only the printed draw (a 1- or 2-card hand); at the head the refill's 5 comes first. The registry's replay test, with only `cats_adapter.py` reversed at `73e43a7cc` (reversing `cats_core.py` too breaks `port.printed`, which calls the new name): `tests/ai/cats/test_registry.py:46: assert {'bots': ...} == {'bots': ...}`, `2 failed` with Easy's own test; restored: `2 passed`. Passes: yes.
3. **The bar**: "The bar" above. Criteria 1, 2, 3b, 4 and 5 met; 3a not met under the Cats reading (0.945 against the ceiling's 0.976) nor the flat 0.95.
4. **Same view, same choice, and the puzzles.** `tests/ai/cats/test_hard.py::test_two_true_states_with_one_view_get_one_choice`: 20 mid-game positions at each of `main`, `respond` and `choice` (Hard p1 against Regular), each redealt with another seed (same view, a different true state in at least 55 of 60), and a copy of Hard as it stood there (its generator and its memory) chooses the same in both. `test_every_world_hard_weighs_is_one_fork_for_seat_deals` checks every world against `fork_for_seat` with the same generator. Puzzles: the table above, 21 of 21 and the twin pair. Passes: yes.
5. **Time**: "Time" above. Passes: yes.
6. **The step-1 digests**: 153 of 504 games end in another state, 497 have another event list, and every one of them had a trick that emptied a hand. Passes: yes.
7. **Lint.** `ruff check --select F --output-format concise` on each of the 13 changed Python files: `All checks passed!` for every one, the three new files among them (`<scratch>/proof7_ruff.out`). Step 0's count was 0 findings. Passes: yes.
8. **`ci_quick.sh cats`.** `scripts/ci_quick.sh --base 876b2401914e0e6478f44cd9dac55ba9a194e253 cats`: `499 passed in 47.94s`, `Frontend unchanged — skipping vitest and the build.`, `ci_quick: cats passed.`, exit 0, no escalation (`<scratch>/proof8_ci_quick.out`). Passes: yes.
9. **The server imports.** `python3 -c "import src.server.main"`: exit 0. Passes: yes.
10. **suite_diff**: below.

## suite_diff

Made on the Linux suite box by the run's `remote_suite.sh` at `669ecf867` (the last code commit; `after.head` holds it), compared with the wave's base files:

```
$ python3 <run scratch>/hd/base5/suite_diff.py <run scratch>/hd/base5/base.xml <scratch>/after.xml --direct <run scratch>/hd/base5/base_direct.txt <scratch>/after_direct.txt
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]: passed -> failure
MISSING  tests.test_cats_core::test_an_empty_hand_refills_to_5_while_the_other_hand_keeps_its_cards (was passed)
NEW      ... (40 ids, every one passed)
17316 base ids, 17355 after, 42 differences
```

pytest's last line on the box: `250 failed, 16731 passed, 216 skipped, 158 xfailed` (the base: `249 failed, 16693 passed, 216 skipped, 158 xfailed`). No direct-run file differs. No test file was deleted, so no `--deleted`.

Each difference:

- **40 NEW ids**, all passed: this unit's tests, listed under "Tests added or changed" (the puzzle ids, `test_hard.py`, `test_legacy.py`, the two registry tests, the six new `test_cats_core` ids and the renamed one).
- **MISSING `tests.test_cats_core::test_an_empty_hand_refills_to_5_while_the_other_hand_keeps_its_cards`**: renamed on purpose to `test_an_empty_hand_refills_to_5_as_the_trick_is_decided_while_the_other_hand_keeps_its_cards` (NEW, passed), since reading A moves its refill.
- **CHANGED `tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]`**: the refill, on purpose (see "The recording"). The integration re-records.

Reruns (`<scratch>/reruns.out`): at the base checkout, the recording id and the old refill id: `2 passed` twice. At the head, the recording id and the renamed refill id: `1 failed, 1 passed` twice (the recording fails). `tests/server/test_client_state_snapshots.py` once here at the head: `1 failed, 14 passed`, the one failure `test_client_state_matches_recording[cats]`. The NEW ids passed twice here in proof 1. None changed between runs of one commit: no flaky id.

## Not done

- **Criterion 3a under the Cats reading is not met** (0.945 against the ceiling's 0.976, 0.031 behind; the flat 0.95 is not met either). I did not lower the bar; the coordinator decides. The one candidate that might close it, an honest search whose rollouts play the other seat as random-legal once its plays read as random, was not built: it needs a test that tells random play from a person's, and the time went to 3b and to keeping Hard at Regular's level against random-legal (see "The bar").
- **Inference over the other hand** was built, measured and dropped (no measured gain; numbers in step 4). Its reading of the other seat's plays stays, as the check that gates the search.
- **Exact play late** was not built as its own design: the step budget spends the late rounds' time on twenty worlds instead.
- **Ten games Hard lost to Regular** were not analysed: the brief asks for them when 3b is not met, and 3b is met.
- The brief's proof-7 phrase "no finding step 0's counts lack": step 0's counts were 0, and every changed file has 0.

## Breaks for others

- **CATS-10, seating Hard.** `Bot(seat, "hard", rng)` keeps what its seat has seen of one game (`Hard.memory`), so the server must keep one Bot per session and seat for the whole game and call `decide` at every decision of that seat, one-card plays included (it reads the other seat's plays from the view at each of its decisions). Build it from the session's seed through `bot_rng`. Hard measures no time; the server's wall ceiling is CATS-10's. The bot needs a `CatsGame` around the session's `CatsState` and its action applied through `CatsPort.apply`, as CATS-6 said for Regular.
- **CATS-10 / CATS-8, the first decision of a deck pair** builds Regular's per-pair tables for both seats inside Hard's rollouts (about 4.5 ms each); a server may warm them before the first timed decision.
- **The integration (CATS-8's corpus, T-owner of the recordings):** the Cats recording and the Cats walk change from the first round whose trick empties a hand (above); re-record and re-walk on the merged head.
- **Whoever owns `cats_core.py` next:** a public function for what a hypothetical claim of given cards into a pile would score (`plans._forced_gain` builds a `CatsState` by hand to ask it, and CATS-8's server computes the claim preview the same way), for example `claim_gain(state, seat, cards, pile) -> int`.
- **Whoever owns `cats_core.py` next, for Hard's time margin (round 3):** about 40% of a Hard decision's time is in `cats_core._active` and `CatsState.spec` (`<scratch>/r3/prof_hard.out`: `_active` 3.37 s of 10.9 s cumulative, `spec` 1.42 s over 3.7 million calls). A faster version of either changes no choice and widens the 6 to 8 ms left under 50 ms. This unit's brief allows no such change to the core.
- **No rule read wrong once Hard played it.** Gary the One-Eyed Tabby's `SneakyPrinted` (CATS-6's note) is unchanged and stays CATS-10's retune.
- **The legacy Hard tier still reads the hidden hand** (frozen), so criterion 1 is judged against a bot that sees more than Hard.

## Round 2 (the fixer)

The verifier's round 1 (`<scratch>/verify-r1.md`) failed the unit on one finding, criterion 3a, and added two notes. Round-2 files are in `<scratch>/r2/`. Every design run below used tuning seeds 101 to 110 only. Run seed 1 was not played with any new design.

### Finding 1 (blocks): criterion 3a against random-legal

**Reproduced.** At `4287aab82`, `python3 scripts/ladder.py run --game cats --a hard --b random --pairs 200 --out <scratch>/r2/repro_hard_vs_random.json` printed `0.945, 95% interval [0.922, 0.965]` with 378 won, 22 lost and 0 drawn. Its 400 outcomes equal the builder's game for game. `ladder.py bar` on it printed `fail 3a against random-legal: ... needs share >= 0.950` and exited 1. The miss is real as measured: the flat 0.95 is not met. Under the Cats reading, 0.976 - 0.945 = 0.031, which is more than 0.02.

**The verifier's candidate fix, built and measured.** I built it in a scratch copy of the tree (`<scratch>/r2/tree`, diff `<scratch>/r2/hard_experiment.diff`) and committed none of it. In this candidate, the rollouts play the other seat as random-legal (a uniform card from its hand, a uniform legal pile), and every candidate in one world shares one random stream. Each run below is 50 pairs on each of the tuning seeds 101 to 104 against random-legal (`<scratch>/r2/designs.out`):

| Design | 101 | 102 | 103 | 104 | Mean, 200 pairs | Hard p95 |
|---|---|---|---|---|---|---|
| Regular | 0.970 | 0.970 | 0.955 | 0.955 | **0.9625** | 0.2-4.6 ms |
| Hard as built (`669ecf867`) | 0.970 | 0.970 | 0.965 | 0.935 | **0.9600** | 44-47 ms |
| Random-model search when the evidence reads non-Regular (the verifier's candidate) | 0.960 | 0.960 | 0.955 | 0.945 | 0.9550 | 44-47 ms |
| The same, with claims searched too | 0.970 | 0.960 | 0.945 | 0.940 | 0.9537 | 45-47 ms |
| Mixed model: the other seat plays as Regular with probability sigmoid(evidence), else at random | 0.950 | 0.950 | 0.940 | 0.965 | 0.9513 | 40-44 ms |
| Random-model search at every decision | 0.960 | 0.960 | 0.945 | 0.965 | 0.9575 | 36-37 ms |
| The same with no time bar: 30 worlds, every card and every legal claim, no 2-standard-error rule | 0.950 | 0.950 | 0.970 | 0.975 | 0.9613 | 217-221 ms |
| The hidden-card search (`ceil_seed1.py 30 50 <seed>`, which reads the hidden cards) | 0.930 | 0.910 | 0.980 | 0.975 | 0.9488 | (none) |

None of these designs beats Regular or Hard as built against random-legal on these games. One run ignores the time bar and searches every card and every claim in 30 worlds, which is the honest analogue of the hidden-card search. It scores 0.9613, level with Regular's 0.9625. On these 200 pairs, the hidden-card search scores below all of them.

**The reference itself, over all ten tuning seeds.** I ran the hidden-card search, Regular and Hard as built on the same 1000 games: run seeds 101 to 110, 50 pairs each, the same game seeds in all three. The commands were `ladder.py run --game cats --a {regular,hard} --b random --pairs 50 --run-seed <s> --out ...` and `ceil_seed1.py 30 50 <s>`. `<scratch>/r2/probes/paired.py` resamples pairs for a 95% paired bootstrap (`<scratch>/r2/paired.out`, `paired_seed1.out`, `paired_all.out`):

| Seeds | Pairs | Hidden-card search | Hard | Regular | Search minus Hard, 95% interval |
|---|---|---|---|---|---|
| 101-110 (tuning) | 500 | 0.9645 | 0.9590 | 0.9605 | +0.0055 [-0.0110, +0.0210] |
| 1 (the proof seed) | 200 | 0.976 | 0.945 | 0.940 | +0.0312 [+0.0075, +0.0550] |
| 1 and 101-110 | 700 | 0.9679 | 0.9550 | 0.9546 | +0.0129 [-0.0007, +0.0264] |

Per tuning seed, the search's share runs from 0.910 to 0.990 and Hard's from 0.935 to 0.970.

**What this shows.**

- On this evidence, the miss comes from seed 1's draw of a noisy comparison, not from a fault of Hard that any measured change mends. Against random-legal, the hidden-card search leads Hard by 0.0055 over 500 tuning pairs, inside the 0.02 the Cats reading allows. On run seed 1 it leads by 0.031. Seed 1 is a high draw for the search (0.976 against its tuning mean of 0.9645) and a low one for Hard and Regular (0.945 and 0.940 against 0.959 and 0.9605).
- No source of strength against random-legal play is left to find with search: the honest analogue of the search, with no time bar, gains nothing over Regular (0.9613 against 0.9625). Against random-legal, Regular is already about as strong as a search over the same rollouts.
- I did not change Hard. No design beat the as-built Hard on the tuning seeds. Running seed 1 with a design that is no better on them would only redraw the seed-1 noise, so seed 1 was not played again. The random-model candidate would also have needed the verifier's random-versus-person test. That test is moot now, since the random model is not used.

**Status: 3a is still not met on run seed 1**, under both readings: 0.945 is below the flat 0.95, and it trails the search by 0.031 on the same 400 games. I did not lower the bar, and the coordinator decides. The data for the decision are the three tables above. Over 700 pairs, Hard trails the reference by 0.013, inside the 0.02 the reading allows, but the interval of that gap reaches 0.026. Over the tuning seeds, Hard and Regular are level (Hard minus Regular -0.0015 [-0.0070, +0.0040]).

### Note 1: the brief's step-1 grep

True. The pattern `_printed(` also matches `sneaky_printed(` and test names such as `..._as_printed(`. The word match is the proof: `git grep -nw _printed HEAD -- src tests scripts frontend/src prompts .claude` prints nothing and exits 1 (rerun at this head). Step 1 above already used it. No code change.

### Note 2: `port.redealt`

Kept as it is. `_dealt(state, seat, rng | None)` is one deal with two modes. `port.py` names each mode publicly: `canonical(state, seat)` is the deal in (name, id) order, and `redealt(state, seat, rng)` is the shuffled deal, `redeal`'s deal of one state. If `_dealt` itself became public, its `rng=None` mode would be a third public way to get the canonical deal, under a name that says "redealt". The verifier marked the change optional and cosmetic. No code change.

### Every proof, rerun in round 2

This round changed no file under `src/`, `tests/` or `scripts/`: `git diff --stat 669ecf867..HEAD` lists only this report. I reran every proof at `4287aab82`, which has the same code as `669ecf867`, one at a time under `nice` (`<scratch>/r2/probes/proofs.sh`, outputs and log in `<scratch>/r2/proof/`):

1. **Tests twice:** `601 passed in 76.25s`, then `601 passed in 78.02s`. The sorted per-id outcomes are identical (`cmp` exit 0, 601 ids). `git diff 876b2401..HEAD -- tests/cards/cats` is 0 lines.
2. **The regression tests bite.** With the base's `cats_core.py` and `cats_adapter.py` reverse-applied, the 7 tests give `7 failed` (`:300` Pillow Princess, `:307` Lord Tufts, `:318` the Chicken and Bartholomew, `:326` Cinnamon Bun, `:443` `'It is not your turn: seat 1 is to play the Pounce.'`, `test_legacy.py:28`). After `git checkout --` of both files, they give `7 passed`. The registry replay test with only the adapter reversed gives `1 failed`; restored, `1 passed`. `git status` was clean apart from this report after each restore.
3. **The bar.** All five ladder runs and the ceiling equal round 1 game for game (400 of 400 digests and outcomes in each):
   - Against legacy: 0.834 [0.801, 0.865].
   - Against random-legal: 0.945 [0.922, 0.965].
   - Against Regular: 0.564 [0.540, 0.589].
   - Floor: 0.511 [0.487, 0.536].
   - Regular against random-legal: 0.940 [0.917, 0.963].
   - The ceiling: `mc N=30 pairs 200 seeds [1]: share 0.9762 W390 L9 D1`, cpu 468 s.

   `ladder.py bar` passes 1, 2, 3b and 5, fails 3a (`needs share >= 0.950`) and exits 1.
4. **Same view, same choice, and the puzzles:** `pytest tests/ai/cats/test_hard.py tests/ai/cats/test_puzzles.py -k hard -s` gives `30 passed`. These are the 7 Hard tests, among them `test_two_true_states_with_one_view_get_one_choice`, and the 23 puzzle tests. All 21 positions score 5/5 over bot seeds 0 to 4.
5. **Time** (load 12 to 15). The bench meter's Hard p95 is 45.3 ms (against legacy), 43.9 (random-legal), 46.2 (Regular) and 44.5 (Hard). Measured directly over the 400 games against legacy (`kinds.out`):

   | Decision kind | p50 | p95 |
   |---|---|---|
   | All | 0.88 ms | 45.42 ms |
   | Pounce (main) | 0.10 ms | 47.28 ms |
   | Counter (respond) | 1.86 ms | 46.77 ms |
   | Claim (choice) | 0.19 ms | 1.14 ms |
   | One action | 0.04 ms | 1.92 ms |

   Every p95 is under 50 ms, though 1 to 4 ms higher than in round 1 at a similar load.
6. **Digests:** `504 games; state differs 153; events differ 497; changed without an emptied hand (head, base): [], []`.
7. **Lint:** `All checks passed!` on each of the 13 changed Python files.
8. **`ci_quick.sh --base 876b2401... cats`:** `499 passed in 48.26s`, `ci_quick: cats passed.`, exit 0.
9. **`python3 -c "import src.server.main"`:** exit 0.
10. **suite_diff:** no file under `src/`, `tests/` or `scripts/` has changed since `after.head` (`669ecf867`), so the suite was not run again. `suite_diff.py` on the same files prints the same 42 differences: the recording, the renamed refill test, and 40 NEW ids, all passed (`<scratch>/r2/suite_diff.out`).

### Round 2 in one line

Hard is unchanged. Criterion 3a stays not met on run seed 1 (0.945; the hidden-card search scores 0.976). Over 500 tuning pairs, the same search leads Hard by only 0.0055 [-0.011, +0.021]. No honest design I measured, including one with no time bar, beats Hard or Regular against random-legal. The coordinator decides 3a.

## Round 3 (the fixer)

The verifier's round 2 (`<scratch>/verify-r2.md`) failed the unit on criterion 3a again and added two notes. Round-3 files are in `<scratch>/r3/`. This round changed no file under `src/`, `tests/` or `scripts/`, and Hard is the design that played every seed-1 run (`669ecf867`). Run seed 1 was not played with any new design.

### Finding 1 (blocks): criterion 3a against random-legal

**Reproduced.** At `ef9adc5aa`, `PYTHONPATH=. nice -n 19 python3 scripts/ladder.py run --game cats --a hard --b random --pairs 200 --out <scratch>/r3/repro_hard_vs_random.json` printed `paired share of hard: 0.945, 95% interval [0.922, 0.965] over 200 pairs` and `378 won, 22 lost, 0 drawn`. Its 400 games equal round 1's `proof/hard_vs_random.json` in seed, digest and outcome, 400 of 400. `ladder.py bar` on it printed `fail 3a against random-legal: ... needs share >= 0.950` and exited 1. The finding is real as measured.

**Why there is no code change.** Rounds 1 and 2 built and measured every candidate the brief and both verifiers named. None beat Hard as built against random-legal on the tuning seeds (round 2's table). Round 3 tested the other explanation: that the seed-1 gap belongs to seed 1's 200 pairs, not to Hard. I played Regular, Hard as built and the hidden-card search on the same games on 20 run seeds that no design was tuned on, 111 to 130, 50 pairs each (`<scratch>/r3/probes/heldout.sh`, run from a copy of this head's `src`, `scripts` and `data`; outputs in `r3/heldout/`). Then I pooled them with round 2's seeds 101 to 110 and with seed 1 (`r2/probes/paired.py`, a paired bootstrap that resamples pairs; `r3/paired_heldout.out`, `paired_pool.out`, `paired_all31.out`):

| Seeds | Pairs | Hidden-card search | Hard | Regular | Search minus Hard, 95% interval |
|---|---:|---:|---:|---:|---|
| 111-130 (held out) | 1000 | 0.9680 | 0.9577 | 0.9553 | +0.0103 [-0.0003, +0.0208] |
| 101-130 (tuning and held out) | 1500 | 0.9668 | 0.9582 | 0.9570 | +0.0087 [-0.0002, +0.0173] |
| 1 and 101-130 (every game measured) | 1700 | 0.9679 | 0.9566 | 0.9550 | +0.0113 [+0.0031, +0.0194] |
| 1 (the proof seed) | 200 | 0.976 | 0.945 | 0.940 | +0.0312 [+0.0075, +0.0550] |

Per held-out seed, the search scores from 0.930 to 1.000 and Hard from 0.930 to 0.985. On 11 of the 20 seeds, Hard scores at or above the search.

How often 200 pairs show a gap as large as seed 1's (`r3/probes/draw200.py`, 20,000 draws of 200 pairs from the pooled pairs, `r3/draw200.out`): 3.7% of draws from seeds 101-130 show the search 0.031 or more ahead (4.5% from the held-out seeds alone). 16.5% show it more than 0.02 ahead (18.9%).

What this shows:

- Over all 3400 games measured, Hard trails the hidden-card search by 0.011. The whole 95% interval, [0.003, 0.019], lies under the 0.02 that the Cats reading allows. Over the same games, Hard's share is 0.9566, above the flat 0.95.
- Seed 1's 200 pairs fail both readings. A 200-pair sample shows a gap that large about once in 25 draws.
- The gap is small but real. The search leads Regular by +0.0129 [+0.0047, +0.0210] over 1700 pairs, and Hard sits level with Regular (+0.0016 [-0.0015, +0.0047]). The search reads the other hand and the library order. Round 2's honest analogue, with no time bar, showed no gain over Regular over 200 tuning pairs. That sample cannot see a 0.01 gain, so this report does not claim that no honest search can close part of it.

**Status: 3a is still not met on run seed 1.** 0.945 is below the flat 0.95, and it trails the search by 0.031 on the same 400 games. I did not lower the bar, and the coordinator decides. The data for that decision are the table above: Hard is within 0.02 of the search over all 31 seeds measured together, and outside it on seed 1 alone.

### Note 1: Hard's p95 time margin

Hard's budget counts rollout steps, so its work per decision is fixed. The bench meters wall time, which also counts time spent waiting for a core. The readings in this round:

| Run | Load (1 min, before and after) | Hard p95, bench meter |
|---|---|---:|
| The reproduction above, against random-legal | 49.5, then 36.1 | 49.9 ms |
| Proof run against legacy | 13.0, 12.8 | 44.1 ms |
| Proof run against random-legal | 12.8, 12.8 | 43.0 ms |
| Proof run against Regular | 12.8, 11.6 | 44.9 ms |
| Proof run, Hard against Hard | 11.6, 13.9 | 48.9 ms |
| Held-out runs, 50 pairs, four at once (seeds 111, 116, 121, 126) | up to 60 | 82.8 to 88.3 ms |
| Held-out runs, 50 pairs, one at a time (16 seeds) | not logged per run | 42.7 to 57.3 ms, and 131.1 ms on seed 125 |

Measured directly over the 400 games against legacy (`r3/probes/kinds_cpu.py legacy 200`, load 21.0 before and 16.1 after), as wall time and as the deciding thread's CPU time:

| Decision kind | n | Wall p50 | Wall p95 | CPU p50 | CPU p95 |
|---|---:|---:|---:|---:|---:|
| All | 5,336 | 0.83 ms | 42.29 ms | 0.83 ms | 42.13 ms |
| Pounce (main) | 1,627 | 0.09 ms | 43.77 ms | 0.09 ms | 43.33 ms |
| Counter (respond) | 1,652 | 1.75 ms | 43.92 ms | 1.75 ms | 43.69 ms |
| Claim (choice) | 1,736 | 0.18 ms | 1.06 ms | 0.18 ms | 1.05 ms |
| One action | 321 | 0.04 ms | 1.77 ms | 0.04 ms | 1.76 ms |

Every proof run's reading is under 50 ms, so criterion 5 is met as the brief reads it. A Hard decision's own work is about 42 to 44 ms at p95, which leaves 6 to 8 ms. The held-out runs read over 50 ms 3 times in 16 when run one at a time (seeds 124, 125 and 128). I did not measure CPU time in those runs. My guess, since the work is fixed by the step budget, is that the excess was time spent waiting for a core while other processes loaded the Mac.

I did not change the budget. Trimming `HARD.steps` changes Hard's choices, so every seed-1 run would have to be played again by a new design, 3b among them (0.564, 0.014 above its 0.55 line). Round 1 measured `steps=540` at 0.580 against Regular, against 0.585 at 600, on the first kept design (step 4's table). That is the trim to use if the coordinator wants more margin on this Mac. A server on a loaded host needs CATS-10's wall ceiling either way. The profile of a Hard decision (`r3/prof_hard.out`) puts about 40% of its time in `cats_core._active` and `CatsState.spec`. Making those faster changes no choice, but this unit's brief allows only three changes to `cats_core.py`, so it is a line under "Breaks for others", not a change here.

### Note 2: the brief's step-1 grep

The brief is the coordinator's file, not one of this unit's, so I did not edit it. The word match is the proof: `git grep -nw _printed HEAD -- src tests scripts` prints nothing and exits 1 (rerun at `ef9adc5aa`).

### A deviation in this round

The brief runs ladder runs and probes one at a time. I started the held-out measurement as four workers at once. After about 3 minutes I stopped three of them by their process ids (no output of a stopped run was kept) and ran the remaining seeds one at a time. Seeds 111, 116, 121 and 126 finished in that parallel start. Their outcomes do not depend on load, since Hard and the search spend steps, not time, but their p95 lines (82.8 to 88.3 ms) were measured under that load.

### Every proof, rerun in round 3

I reran every proof at `ef9adc5aa`, whose code is that of `669ecf867`, one at a time under `nice` (`<scratch>/r3/probes/proofs.sh`, round 2's script with its outputs in `r3/proof/` and the direct timing measured as CPU time too):

1. **Tests twice:** `601 passed in 71.50s`, then `601 passed in 70.49s`. The sorted per-id outcomes are identical (`cmp` exit 0, 601 ids). `git diff 876b2401..HEAD -- tests/cards/cats` is 0 lines.
2. **The regression tests bite.** With the base's `cats_core.py` and `cats_adapter.py` reverse-applied, the 7 tests give `7 failed, 73 deselected`: the four refill tests (five cases), the players'-words test and `test_legacy.py`'s replay test. After `git checkout --` of both files, they give `7 passed`. The registry replay test with only the adapter reversed gives `1 failed`; restored, `1 passed`. `git status --short` was empty after each restore.
3. **The bar.** All five ladder runs and the ceiling equal round 1 game for game, 400 of 400 in seed, digest and outcome each:
   - Against legacy: 0.834 [0.801, 0.865], 330 won, 63 lost, 7 drawn.
   - Against random-legal: 0.945 [0.922, 0.965], 378 won, 22 lost.
   - Against Regular: 0.564 [0.540, 0.589], 224 won, 173 lost, 3 drawn.
   - Floor: 0.511 [0.487, 0.536], half-width 2.4 points.
   - Regular against random-legal: 0.940 [0.917, 0.963].
   - The ceiling: `mc N=30 pairs 200 seeds [1]: share 0.9762 W390 L9 D1`, cpu 499 s.
   - No deck flagged against legacy. Errors: 0 in every run.

   `ladder.py bar` prints pass for 1, 2, 3b and 5, `fail 3a against random-legal: hard against random: 0.945 [0.922, 0.965] over 200 pairs; needs share >= 0.950`, and exits 1. Under the Cats reading: the upper bound 0.965 reaches 0.95, but 0.976 - 0.945 = 0.031 is more than 0.02, so 3a is not met.
4. **Same view, same choice, and the puzzles:** `pytest tests/ai/cats/test_hard.py tests/ai/cats/test_puzzles.py -k hard -s` gives `30 passed, 178 deselected`. All 21 positions score 5/5 over bot seeds 0 to 4.
5. **Time:** the two tables under Note 1. Every proof run's p95 is under 50 ms.
6. **Digests:** `504 games; state differs 153; events differ 497; changed without an emptied hand (head, base): [], []`.
7. **Lint:** `All checks passed!` on each of the 13 changed Python files.
8. **`ci_quick.sh --base 876b2401... cats`:** `499 passed in 65.04s`, `ci_quick: cats passed.`, exit 0.
9. **`python3 -c "import src.server.main"`:** exit 0.
10. **suite_diff:** no file under `src/`, `tests/` or `scripts/` has changed since `after.head` (`669ecf867`), so the suite was not run again. `suite_diff.py` on the same files prints `17316 base ids, 17355 after, 42 differences`, byte for byte round 2's output (`r3/suite_diff.out`): the Cats recording, the renamed refill test, and 40 NEW ids, all passed.

### Round 3 in one line

Hard is unchanged. Criterion 3a is still not met on run seed 1 (0.945 against the search's 0.976). Over 1700 pairs on 31 run seeds, Hard trails the search by 0.011 [0.003, 0.019], inside the 0.02 the Cats reading allows, and seed 1's gap is a 1-in-25 draw for 200 pairs. The coordinator decides 3a.
