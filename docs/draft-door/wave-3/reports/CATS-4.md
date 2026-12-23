# CATS-4 report: the Cats pure core, card text rendered from it, and the four unserved cards cut

Wave 3. Branch `hd-w3/CATS-4`, base `7851c1f6f986837a3fc74d52d7ca87354c597205`. The suite ran at `2eab6b065a1c93669602aadf31dbae5a6615c861`; the commit after it adds only this report. `<scratch>` below is the unit's scratch folder `scratchpad/hd/w3/CATS-4/`, outside the repository. The scripts named there are not committed.

## What a player or a caller sees now

- **A caller has `src/engine/cats_core.py`.** Cats as plain frozen data: `new_game`, `position`, `to_move`, `legal_actions`, `check`, `apply`, `score`, `outcome`, `to_json` and frozen events. It imports only `random` and `dataclasses`. The same seed and the same actions give the same game in any process.
- **Every printed rule works on the core.** A Mood played as Counter decides its trick by its own rule: The Brigadier 9 against a Countered The 3 a.m. Zoomies is won by the Zoomies' seat, and so is Biscuit 7 against a Countered Knocking Things Off Tables. Each Commander does what it prints: under Sir Reginald Loafington a Nap of 6 takes a claim, and an 8-card Nap scores 16. The Magnificent Bartholomew, The Whole Roast Chicken and Window Perch draw 2. Score bonuses and Attention marks count. Trinkets attach, and a Trinket card in a pile scores as a plain card.
- **A forced claim is made in the same `apply`, with its reason.** The core offers exactly the piles a claim may go to (`claim_piles`). When only one is legal, the claim is made without asking, and its `Claimed` event says why: "the winner's own Snack forces the claim into Snack", "the winner's own Snack forces the claim, and Snack is full", "no pile but Attention has room" or "only one pile has room".
- **Card text is rules only.** Each card's `text` is rendered from its effects: at most 12 words, whole sentences, no jokes. The jokes moved word for word to `card_def.flavor`. The board shows `text`, so hand and trick faces are shorter now. Card-text words: 710 on the 56 kept cards at the base, 300 now (764 on the 60-card set at the base). The flavor fields hold 373 words.
- **56 cards, not 60.** Lord Fluffinbottom, Wet Food O'Clock, The Dramatic Recovery and Empty Yogurt Cup are deleted. The deckbuilder's Cats pool (`game_registry.CATS_CARDS`, built from `ALL_CARDS`) loses them.
- **The old engine plays as before.** The server still runs `src/engine/cats.py`. CATS-1's 200 seeded server games give the same 200 digests as the base, and the 144 puzzle tests pass. Only the `text` a card shows changes.

## Commits, in order

| Commit | Step | Subject |
|---|---|---|
| `1fbe467a193d88aa9284b9bff036f87e88504b81` | 1 | refactor(cats): cut the four cards no deck serves |
| `1c27f28941db80749084971f540996111af54a47` | 2 | feat(cats): a pure Cats core, rules 1-11, 13 and 15-17, cards without effects |
| `c4524c8503cdc92d34119f18ede8c93c61d81940` | 3 | feat(cats): card effects as data, run by the core and rendered as rules text |
| `1461f627206f7a94810ba9bc0bfca93432188dbb` | 4 | fix(cats): a game-end bonus reads "if your Nap ends the game full" |
| `4566668b645cb3ceb2b47c90534fb955ea3ae570` | 4 | feat(cats): commanders.py cards carry their effects; text is rendered, jokes move to flavor |
| `de8ff377516beb764b96cc257378b41612613c07` | 4 | the same for sleek_cats.py |
| `28c921eca813a2aa21c7771dde483820429d4897` | 4 | the same for fluffy_cats.py |
| `71e3475775a1ce060dad7da33b0add25781980d4` | 4 | the same for scrappy_cats.py |
| `bd697b5416929a285660d3f6dd6cf168ac4344f3` | 4 | the same for sneaky_cats.py |
| `b8253a520bd4cf1ee77dd98c4f0568fc225298de` | 4 | the same for moods.py |
| `26b011027727d89905421bc51aba3c227846ee3a` | 4 | the same for snacks.py |
| `2c705716c605f4c91e6ff7fee9a1161c88de07c9` | 4 | the same for trinkets.py |
| `c9d59e9ade6c2a5f9a4e51a650d6958ee7f9531d` | 4 | test(cats): every card's text is its rendered rules, at most 12 words |
| `d5497c8edbaa4e61f77cf64dbd7df1cd01ecb3b9` | 5 | test(cats): a behavior test per card through the core, and the census |
| `8f1fc0b44dca3b43595f5ec8892c7de8cc567d66` | 6 | test(cats): random legal play on the core, determinism and purity |
| `d0607b97df5e78e39ab5f2cdcbbcaf734334bf8e` | tidy | refactor(cats): name the core's random step next_random; plain forfeit branch |
| `2eab6b065a1c93669602aadf31dbae5a6615c861` | tidy | test(cats): the core tests import os, subprocess and sys at the top |
| (the commit that adds this report) | report | docs(draft-door): CATS-4 report |

One codemod made the step-4 card edits (`<scratch>/codemod_cards.py`, which holds the effect table in one place), and each card file was committed on its own.

## Files changed (lines added, removed)

| File | + | − |
|---|---:|---:|
| `src/engine/cats_core.py` (new) | 1144 | 0 |
| `src/cards/cats/CATS/__init__.py` | 5 | 5 |
| `src/cards/cats/CATS/commanders.py` | 7 | 61 |
| `src/cards/cats/CATS/fluffy_cats.py` | 9 | 8 |
| `src/cards/cats/CATS/moods.py` | 11 | 30 |
| `src/cards/cats/CATS/scrappy_cats.py` | 8 | 7 |
| `src/cards/cats/CATS/sleek_cats.py` | 9 | 8 |
| `src/cards/cats/CATS/snacks.py` | 9 | 40 |
| `src/cards/cats/CATS/sneaky_cats.py` | 8 | 7 |
| `src/cards/cats/CATS/trinkets.py` | 7 | 6 |
| `src/cards/cats/__init__.py` | 1 | 1 |
| `tests/test_cats_core.py` (new) | 792 | 0 |
| `tests/cards/cats/cats_card_kit.py` (new) | 108 | 0 |
| `tests/cards/cats/test_cats_cards_census.py` (new) | 36 | 0 |
| `tests/cards/cats/test_cats_cards_commanders.py` (new) | 80 | 0 |
| `tests/cards/cats/test_cats_cards_fluffy.py` (new) | 104 | 0 |
| `tests/cards/cats/test_cats_cards_moods.py` (new) | 99 | 0 |
| `tests/cards/cats/test_cats_cards_scrappy.py` (new) | 71 | 0 |
| `tests/cards/cats/test_cats_cards_sleek.py` (new) | 99 | 0 |
| `tests/cards/cats/test_cats_cards_snacks.py` (new) | 79 | 0 |
| `tests/cards/cats/test_cats_cards_sneaky.py` (new) | 74 | 0 |
| `tests/cards/cats/test_cats_cards_text.py` (new) | 38 | 0 |
| `tests/cards/cats/test_cats_cards_trinkets.py` (new) | 117 | 0 |
| `tests/test_cats_first_set.py` | 4 | 4 |
| `docs/draft-door/wave-3/reports/CATS-4.md` (new, this report) | this file | 0 |

Before this report: 24 files, 2919 lines added, 177 removed.

## Step 0, the base record

At the base, `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py tests/ai/cats/test_puzzles.py tests/server/test_client_state_snapshots.py` gave `209 passed in 48.01s`. The Cats client state was recorded to `<scratch>/cats.base.json`. `<scratch>/digest.py` ran `_play_game(seed)` for seeds 0-199 under `PYTHONHASHSEED=0` into `<scratch>/digest.base.json` (sha256 `3249b977da89f050d3ae2ddbb3faab8ba22b8e0b6a35bd50badb32632b993ad4`; a second base run gave the same sha). `ruff check --select F` counts matched the brief: `commanders.py` 0, `sleek_cats.py` 1, `fluffy_cats.py` 1, `scrappy_cats.py` 5, `sneaky_cats.py` 5, `moods.py` 1, `snacks.py` 5, `trinkets.py` 1, `CATS/__init__.py` 0, `src/cards/cats/__init__.py` 0, `tests/test_cats_first_set.py` 1.

The old engine's open items, reproduced at the base (`PYTHONPATH=. python3 <scratch>/repro_old.py`, output `<scratch>/repro_old.out`):

```
== 1. Bartholomew enters Nap: hand size before and after (text says draw 2)
claimer hand 3 -> 4
== 2. Trinket cards claimed into piles score as attached
p1 {'pile_territory': ['The Cardboard Box', 'The Stolen Hair Tie', 'The Alley Phantom', 'Princess Mayhem the Fourth']}
p1 {'territory': 4, 'nap': 0, 'snack': 1, 'total': 5, 'attention': 0}
p2 {'pile_territory': ['Biscuit', 'Sergeant Snuggles', 'Crumpet', 'Duchess Velvet', 'Aggressive Loafing', 'Yarn Ball', 'Window Perch', 'The Heated Blanket'], 'pile_nap': [...]}
p2 {'territory': 15, 'nap': 8, 'snack': 0, 'total': 23, 'attention': 0}
== 3. Moods as Counter do nothing
Brigadier 9 (p2 Pounce) vs countered 3 a.m. Zoomies (p1): winner p2 -> Pounce wins: True
Biscuit 7 (p2 Pounce) vs countered Knocking Things Off Tables (p1): winner p2 -> Pounce wins: True
== 4. A forced Snack claim lands silently, at a cost
p1 Snack before: 4 score {'territory': 0, 'nap': 0, 'snack': 12, 'total': 12, 'attention': 0}
winner p1
after claim_pile(..., 'pile_territory'): territory 0 snack 6 score {'territory': 0, 'nap': 0, 'snack': 6, 'total': 6, 'attention': 0}
== 5. Commander and card text not applied
Sir Reginald, Nap at 6, claim into Nap: nap 6 attention 2
Mittens claimed into Territory: territory 2 attention 0 score {'territory': 2, 'nap': 0, 'snack': 0, 'total': 2, 'attention': 0}
That One Thing (winner p1's own Snack) claimed: snack 2 score {'territory': 0, 'nap': 0, 'snack': 6, 'total': 6, 'attention': 0}
```

Items 1 and 2 used the puzzle loader (`build` and `apply_now` on `cats-bartholomew-claimed-into-nap`, `build` and `score_cats_player` on `cats-low-scrappy-pounce-once-the-zeros-are-gone`). Items 3 to 5 built the trick on a bare `GameState` with the old engine's own calls.

## Proofs

All run from the worktree root with `PYTHONPATH=.`.

**1. The new tests, twice.** `python3 -m pytest -q -p no:cacheprovider tests/test_cats_core.py tests/cards/cats`

```
188 passed in 2.75s
188 passed in 2.74s
```

**2. Each regression test bites.** The core does not exist at the base, so each fault was planted in the core or the card data, run, then restored with `git checkout --` (`python3 <scratch>/planted.py`, output `<scratch>/planted.out`; `git status` empty at the end). Beside each, the old engine's reproduction above.

```
== item 1 Bartholomew, Roast Chicken and Window Perch draw 1 (the draw data set to 1): planted fault, exit 1
FAILED tests/cards/cats/test_cats_cards_sleek.py::test_the_magnificent_bartholomew_draws_2_on_entering_nap
FAILED tests/cards/cats/test_cats_cards_snacks.py::test_the_whole_roast_chicken_draws_2_on_entering_snack
FAILED tests/cards/cats/test_cats_cards_trinkets.py::test_window_perch_draws_2_when_its_territory_fills_and_scores_1_at_4_cards
3 failed in 0.90s
== item 1 ...: restored, exit 0
3 passed in 0.56s
== item 2 a Trinket card in a pile scored as attached: planted fault, exit 1
FAILED tests/cards/cats/test_cats_cards_trinkets.py::test_trinket_cards_claimed_into_piles_score_as_plain_cards
1 failed in 0.77s
== item 2 ...: restored, exit 0
1 passed in 0.62s
== item 3 the Counter Mood ignored: planted fault, exit 1
FAILED tests/cards/cats/test_cats_cards_moods.py::test_the_3am_zoomies_wins_as_counter_by_lowest_value_and_marks_its_claimer
FAILED tests/cards/cats/test_cats_cards_moods.py::test_knocking_things_off_tables_wins_as_counter_by_lowest_value
2 failed in 0.77s
== item 3 ...: restored, exit 0
2 passed in 0.55s
== item 4 the Snack force ignored: planted fault, exit 1
FAILED tests/test_cats_core.py::test_the_winners_own_snack_forces_the_claim_into_snack_in_the_same_apply
FAILED tests/test_cats_core.py::test_a_forced_claim_takes_snack_at_4_to_6_and_scores_it_at_1_a_card
FAILED tests/test_cats_core.py::test_a_forced_claim_with_snack_full_goes_to_attention
3 failed, 1 passed in 0.69s
== item 4 ...: restored, exit 0
4 passed in 0.43s
== item 5 the Commander ignored; Mittens and That One Thing without their data: planted fault, exit 1
FAILED tests/cards/cats/test_cats_cards_commanders.py::test_sir_reginald_loafington_lets_a_nap_of_6_take_a_claim_and_an_8_card_nap_scores_16
FAILED tests/cards/cats/test_cats_cards_sleek.py::test_mittens_claimed_into_territory_adds_an_attention_mark
FAILED tests/cards/cats/test_cats_cards_snacks.py::test_that_one_thing_off_the_counter_adds_2_points_to_its_claimer
3 failed in 0.74s
== item 5 ...: restored, exit 0
3 passed in 0.54s
git status: ''
```

The planted faults: item 1, the draw count in the three cards' data set from 2 to 1; item 2, `_active` counting a Trinket card's effects while it sits in a pile; item 3, `_decide` skipping the Counter Mood; item 4, `_claim_piles` skipping the winner's-own-Snack branch; item 5, `_active` skipping the Commander, and Mittens' and That One Thing's effect data removed. In item 4 the fourth test (`test_snack_at_4_is_not_offered_to_a_free_claim_and_check_says_why`) passes with the force removed, as it should: it tests the free claim, not the force.

**3. The census.** `python3 -m pytest -q -p no:cacheprovider tests/cards/cats/test_cats_cards_census.py` passes. With Duchess Velvet's data changed in a scratch edit to draw 2 (its text, and so its sha, changes), it fails, then passes once restored (`<scratch>/census_bite.out`):

```
== census, planted: Duchess Velvet draws 2
E       Left contains 3 more items, first extra item: "Duchess Velvet (src.cards.cats.CATS.sleek_cats): tests/cards/cats/test_cats_cards_sleek.py::test_duchess_velvet_draws... the printed text's is f497304fd5390aec2d024c3acae29f...
1 failed in 1.02s
== census, restored
1 passed in 0.76s
git status: ''
```

**4. The old engine plays as before.** `python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py tests/ai/cats/test_puzzles.py` gives `268 passed in 9.44s` (195 old-engine and puzzle tests plus the 73 of `tests/test_cats_core.py`, which the glob now matches); `tests/ai/cats/test_puzzles.py` alone gives `144 passed in 1.60s`. The digest script at the head:

```
$ PYTHONHASHSEED=0 PYTHONPATH=. python3 <scratch>/digest.py <scratch>/digest.head.json
200 digests written
3249b977da89f050d3ae2ddbb3faab8ba22b8e0b6a35bd50badb32632b993ad4  <scratch>/digest.base.json
3249b977da89f050d3ae2ddbb3faab8ba22b8e0b6a35bd50badb32632b993ad4  <scratch>/digest.head.json
200 digests identical
```

**5. The cut.** Step 1's grep at the head finds nothing, and the set holds 56 uniquely named cards:

```
$ git grep -n -i "LORD_FLUFFINBOTTOM\|Lord Fluffinbottom\|lord_fluffinbottom\|WET_FOOD_O_CLOCK\|Wet Food O\|DRAMATIC_RECOVERY\|Dramatic Recovery\|EMPTY_YOGURT_CUP\|Empty Yogurt\|yogurt_cup" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests data
exit 1
$ python3 -c "from src.cards.cats.CATS import ALL_CARDS; print(len(ALL_CARDS), len({c.name for c in ALL_CARDS}))"
56 56
```

**6. Purity.**

```
$ git grep -n -E "^ *(import|from) " -- src/engine/cats_core.py
src/engine/cats_core.py:45:   from the state's own `seed` and `rng` counter, never from the global
src/engine/cats_core.py:76:from __future__ import annotations
src/engine/cats_core.py:78:import random
src/engine/cats_core.py:79:from dataclasses import dataclass, field, replace
$ git grep -n "random\." -- src/engine/cats_core.py
src/engine/cats_core.py:44:9. Every random step (the deal, a reshuffle) draws from `random.Random` seeded
src/engine/cats_core.py:790:    def next_random(self) -> random.Random:
src/engine/cats_core.py:792:        rng = random.Random((self.seed << 32) | self.rng)
```

Line 45 is docstring prose that starts with "from". The only generator is `random.Random` built from the state's `seed` and `rng` fields. The runtime half is `test_the_core_runs_without_the_engine_package_and_never_loads_the_interceptor_engine` and `test_apply_never_changes_the_state_it_is_given` (proof 1), with one change from the brief under "Not done".

**7. Lint.** `ruff check --select F --output-format concise` on every changed Python file: `commanders.py` 0, `sleek_cats.py` 1, `fluffy_cats.py` 1, `scrappy_cats.py` 5, `sneaky_cats.py` 5, `moods.py` 1, `snacks.py` 5, `trinkets.py` 1, `CATS/__init__.py` 0, `src/cards/cats/__init__.py` 0, `tests/test_cats_first_set.py` 1 (all equal to step 0), and 0 in each new file (`cats_core.py`, `tests/test_cats_core.py` and the eleven files of `tests/cards/cats/`).

**8. The server imports.** `python3 -c "import src.server.main"` exits 0.

**9. `ci_quick.sh cats`.** `scripts/ci_quick.sh --base 7851c1f6f986837a3fc74d52d7ca87354c597205 cats` exits 0 (`<scratch>/ci_quick.out`):

```
383 passed in 10.44s
==> Frontend unchanged — skipping vitest and the build.

ci_quick: cats passed.
```

**10. The recording.** `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.after.json`, compared with step 0's recording over every snapshot and path by `<scratch>/recording_diff.py` (output `<scratch>/recording_diff.out`):

```
snapshots 32 -> 32; differing paths 496
each a card's .text, now its rendered rules text: 496 paths over 21 cards
any other difference: 0
```

Every one of the 496 differing paths ends in `.text`, and each new value is that card's `render_text(spec_of(card))`. The cards: Aggressive Loafing 24, Biscuit 12, Crumpet 35, Duchess Velvet 15, Empress Pomf 39, Karen the Dignified Calico 32, Marshmallow 26, Maximum Carnage 31, Mister Whiskers 6, Pillow Princess 13, Sir Reginald Loafington 32, Tabitha 17, That One Thing Off The Counter 34, The Brigadier 21, The Heated Blanket 9, The Magnificent Bartholomew 20, The Penumbra Twin 32, The Quiet Interrogation 29, The Whole Roast Chicken 53, Window Perch 14, Yarn Ball 2. Yarn Ball's two paths are in the recorder's constructed `pile_edges` point, which gives a card object named The Whole Roast Chicken Yarn Ball's definition (`snapshot_recorder.py:779-804`); the diff script reads that object as Yarn Ball. No recording is committed. `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[cats]` now fails on purpose; its first difference at the head is `.state.cats.current_trick.pounce_card.text: 'When this enters your Nap pile, draw a card. She sleeps in both worlds.' != 'When this enters your Nap, draw a card.'`. The wave's integration re-records Cats on the merged head.

**11. suite_diff.** The coordinator's `run_suite.py` ran at `2eab6b065a1c93669602aadf31dbae5a6615c861` into `<scratch>/after.xml` and `<scratch>/after_direct.txt`, then `suite_diff.py` against the wave-3 base files. No test file was deleted, so there is no `--deleted`.

```
$ python3 base3/run_suite.py <worktree> w3/CATS-4 after
pytest exit 1
direct files 17
(after.pytest.log: 250 failed, 14644 passed, 205 skipped, 163 xfailed, 51 warnings in 359.44s; the base: 249 failed, 14457 passed)
$ python3 base3/suite_diff.py base3/base.xml w3/CATS-4/after.xml --direct base3/base_direct.txt w3/CATS-4/after_direct.txt
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]: passed -> failure
NEW      tests.cards.cats.test_cats_cards_census::test_every_served_cats_card_has_a_behavior_test_for_its_printed_text: passed
... (188 NEW lines, every one an id of tests/test_cats_core.py or tests/cards/cats/, every one passed)
15074 base ids, 15262 after, 189 differences
$ diff base3/base_direct.txt w3/CATS-4/after_direct.txt && echo direct-identical
direct-identical
```

`suite_diff.py` exits 1 because it counts new ids as differences. The one changed id is the Cats recording, changed on purpose (proof 10). Rerun twice at the base checkout (`hd-bots`): `1 passed in 1.44s`, `1 passed in 1.19s`. Twice at the head: `1 failed in 1.13s`, `1 failed in 1.12s`. It is not flaky. The full list is `<scratch>/suite_diff.out`.

## Timing (step 6)

`<scratch>/timing.py` runs the property test's 504 games (36 ordered pairings, 14 seeds each, 13,134 steps) and times each `legal_actions` and `apply` with `perf_counter_ns`. Two runs, the same to within 0.2 µs (`<scratch>/timing.out`):

| Measure | p50 | p95 |
|---|---:|---:|
| `apply`, µs | 18.8 | 38.0 |
| `legal_actions`, µs | 4.0 | 19.1 |
| one whole game (`new_game` and every `legal_actions` and `apply`), ms | 0.89 | 1.01 |

Load average during the runs: 14.8 (1 min), 32.6 (5 min), 40.2 (15 min) on 16 CPUs. The median `apply` is under 50 µs. The p95 `apply` is the claim steps, which run `_active` twice and the round end. A game is about 26 steps (13,134 / 504); 26 × 23 µs is about 0.6 ms, and `new_game` (62 `spec_of` reads and two shuffles) is most of the rest. A Hard rollout is a whole game from a mid-game state, so about 1 ms each: about 50 rollouts fit in CATS-7's 50 ms, before any speed work (an estimate, not measured on rollouts).

## The core's public API as built

`src/engine/cats_core.py`. Pile names are `"territory"`, `"nap"`, `"snack"`, `"attention"` (`TERRITORY`, `NAP`, `SNACK`, `ATTENTION`; `PILES`, `SCORING_PILES`). Seats are the ints 0 and 1. Card ids are `"s<seat>c<deck index, 2 digits>"`, built by `card_id(seat, index)`.

Cards:

- `CardSpec(name, kind, value=0, category=None, sneaky=None, pile=None, effects=())`, frozen. `kind` is `"cat"`, `"mood"`, `"snack"`, `"trinket"` or `"commander"` (`CAT`, `MOOD`, `SNACK_CARD`, `TRINKET`, `COMMANDER`); `sneaky` is the hidden Sneaky value; `pile` is a Trinket's pile. A derived field `standing` holds the effects that count from a pile.
- `spec_of(card_def) -> CardSpec` reads `characteristics.types`, `cats_value`, `cats_category`, `cats_sneaky_value`, `cats_attaches_to` and `cats_effects`; a `CardSpec` reads as itself.
- `render_text(spec) -> str`.
- `with_effects(card_def, *effects, flavor="") -> card_def` sets `cats_effects`, `flavor` and `text = render_text(spec_of(card_def))`. The card files call it.
- Effects, frozen: `Triggered(when, do, n=1, pile=None, rounds=(), if_behind=False, if_full=None)` with `when` in `WIN`, `LOSE`, `ENTER`, `CLAIMED`, `ROUND_START`, `ROUND_END`, `FILLS`, `EACH_CLAIM`, `GAME_END` and `do` in `DRAW`, `MARK`, `POINTS`, `PEEK`; `PileCap(pile, cap)`; `TrinketCap(cap)`; `PileScore(pile, points, per_card=False, category=None, at_least=None, below=None, most=None)`; `SneakyPrinted()`; `CounterRule(test, then=None)` with tests `LOWEST`, `HIGHEST`, `FEWER_HAND`, `MORE_PILES`, `FEWER_PILES`.

State:

- `CatsState(round, phase, seats, trick, seed, rng)`, frozen. `phase` is `"pounce"`, `"counter"`, `"claim"` or `"over"` (`POUNCE`, `COUNTER`, `CLAIM`, `OVER`). `lead` is a property (0 in odd rounds). `spec(card_id) -> CardSpec`. `rng` counts the random steps taken.
- `SeatState(commander, deck, hand, library, discard, piles, attached, marks, bonus, known)`, frozen. `deck` is the seat's `CardSpec`s by deck index; `library` is top first; `piles` and `attached` are 4-tuples in `PILES` order; `known` is the other seat's hand cards this seat has seen (Mister Whiskers), kept only while they stay in that hand. `pile(name)` and `trinkets(name)` read one pile.
- `Trick(pounce=None, counter=None, rule=None, winner=None, claim=())`, frozen. `rule` is the Pounce's Category until the trick resolves, then the rule that decided it; `winner` and `claim` are set while a claim is pending.
- `Action(kind, seat, card=None, pile=None)`, frozen and hashable, with `to_json()`. `kind` is `"play"` (`PLAY`; a Trinket's play is its attach) or `"claim"` (`CLAIM_PILE`).
- `Step(ok, reason, state, events)`; `Score(territory, nap, snack, bonus, attention, total)`; `Outcome(winner, totals, attention)`, `winner` None for a draw.

Functions:

- `new_game(decks, seed) -> CatsState`, `decks` the two `(commander_def, card_defs)` pairs of `CATS_DECKS`.
- `position(decks, *, round=1, seats=({}, {}), pounce=None, seed=0) -> CatsState`: each seat's `hand`, `library` (top first), `discard`, a list per pile and `attached` ({pile: names}), by card name or `(name, owner_seat)`, plus `marks` and `bonus`; the deck's unnamed cards go below the named library cards, in deck order; `pounce` names the Pounce card, which puts the state at the Counter.
- `to_move(state) -> (seat, phase) | None`; `legal_actions(state) -> tuple[Action, ...]`; `check(state, action) -> str | None`; `apply(state, action) -> Step`.
- `claim_piles(state) -> (piles, forced_reason | None)`, the one rule-6 function `check`, `legal_actions` and `apply` read.
- `score(state, seat) -> Score`; `outcome(state) -> Outcome | None`.
- `cap(state, seat, pile)`, `trinket_cap(state, seat)`, `pile_cards(state, seat)`, `behind(state, seat)`.
- `to_json(state) -> dict`: JSON values only (decks as card names, the ids above, `seed` and `rng` as ints).

Events, frozen, in the order `apply` makes them:

- `CardPlayed(seat, card, role)`, role `"pounce"` or `"counter"`.
- `TrinketPlayed(seat, card, pile, attached)`; `attached` False means no room, so the card went to the discard.
- `TrickResolved(round, pounce, counter, rule, set_by, values, tie, winner, forfeit)`. `pounce` and `counter` are `(seat, card)` or None (a seat with no card). `rule` is a Category or a Counter Mood's test; `set_by` the Category or the Mood's name; `values` the two numbers compared, Pounce first (hidden values under Sneaky; hand sizes or pile cards under those Moods); `tie` what settled equal values (`"fewer pile cards"`, `"highest Value"`, `"the Counter"`) or None; `winner` None when no one wins; `forfeit` True for a Trinket play or a seat with no card.
- `Claimed(seat, pile, cards, points, forced)`; `points` is what that pile's score gained; `forced` is the reason no choice was offered, else None.
- `Drew(seat, count, cause, card)`; `cause` the card's name or `"refill"`, `card` its id (None for a Commander or a refill). Only a draw of 1 or more cards makes one.
- `Shuffled(seat, count)`: the discard shuffled into an empty library.
- `Marked(seat, count, cause, card)`, `Scored(seat, points, cause, card)`, `Peeked(seat, cards, cause, card)`.
- `RoundEnded(round)`; `GameEnded(winner, totals, attention)`.

## The rules as built, and where `cats_core.py` runs each

| Rule | Where |
|---|---|
| 1. Two seats, 30-card decks and Commanders, hands of 5, 9 rounds | `new_game`, `ROUNDS`, `HAND_SIZE` |
| 2. Seat 0 leads odd rounds; the non-lead Pounces | `CatsState.lead`, `to_move` |
| 3. The Pounce's Category sets the rule, with its ties; no Category sets Sleek; a Mood is 0 | `_play` (the rule), `_decide` |
| 4. Only the winner's own Snack forces | `_claim_piles` |
| 5. Scores | `_pile_points`, `score` |
| 6. Where a claim may go, one function | `_claim_piles`, `claim_piles`, read by `check`, `legal_actions` and `_resolve` |
| 7. Round-end effects, refill, the no-card forfeit, the reshuffle | `_end_round`, `_start_round`, `_draw` |
| 8. The end and its tie-break | `_outcome`, `outcome` |
| 9. Randomness from the state's own seed and counter | `_Work.next_random`, `new_game` |
| 10. A Counter Mood rewrites the rule | `_decide`, `_decide_mood` |
| 11. Trinkets attach and forfeit; a Trinket card in a pile is plain | `_play`, `_attach`, `_resolve`, `_active` |
| 12. Every Commander's effect runs | `_active` (Commander first), the data in `commanders.py` |
| 13. Attention is pile cards plus marks, for ties only | `score`, `_outcome` |
| 14. The Sneaky value is the card's data | `CardSpec.sneaky`, `spec_of`, `_decide` |
| 15. Nap 2 a card, no separate maximum | `_pile_points`, `_cap` |
| 16. Where an effect fires | `_resolve` (`_fire` on WIN and LOSE, before the claim), `_claim` (`_fire` on ENTER and CLAIMED, then `_fire_standing` on EACH_CLAIM and FILLS), `_end_round` and `_start_round` (`_fire_standing`), `score` (GAME_END) |
| 17. A one-pile claim is made at once, with its reason | `_resolve`, `Claimed.forced` |

The module docstring states each rule as the core runs it, for CATS-8 and CATS-9.

Changes from the brief's rules and card table, each my call:

- **Mood tie-breaks as data.** `moods.py` breaks a Sitting In The Box or Dignified Sulk tie by `lowest_wins`. With the Mood's own 0 as the Counter that always gives the Mood's seat the trick, which every rule's last tie-break already does, so their data is `CounterRule(FEWER_HAND)` and `CounterRule(FEWER_PILES)` with no second test. Aggressive Loafing's tie goes to the higher Value (`loudest_wins`), which can be the Pounce, so its data keeps it: `CounterRule(MORE_PILES, HIGHEST)`, printed "then highest Value". The Inscrutable Stare, read as the brief says (a tie goes to its seat, otherwise highest Value wins), is the same data as The Quiet Interrogation and Sudden Suspicion, so the three print the same text.
- **A forfeit win is a win.** The card that wins a forfeited trick fires its "when this wins" effects. The brief does not say; a person reading "When this wins" would expect it.
- **A round lost for want of a card is still a round.** Its round-end effects fire, and the next round's start effects fire.
- **Order on a trick.** The winning card's on-win effects run before the losing card's on-lose effects.
- **Wording.** Piles are named without "pile" ("your Nap"), to fit 12 words. "Behind" stands for "fewer pile cards than your opponent" in Greg's and Pillow Princess's text; spelled out, Pillow Princess runs to 14 words. Window Perch's fill draw reads "When full", and Sir Reginald Loafington II reads "gain 3 points if your Nap ends the game full" (the first wording ran to 13 words). Princess Mayhem the Third's data is an added point per card (`PileScore(SNACK, 1, per_card=True, below=5)`), so it prints "+1 per card" and adds up with The Cardboard Box.
- **Flavor.** A parenthetical joke inside a rules sentence moved as a sentence of the same words: Gary the One-Eyed Tabby ("The eye that remains sees enough."), Maximum Carnage, Aggressive Loafing ("Smug supremacy."), Knocking Things Off Tables, The Quiet Interrogation and The Dignified Sulk. Deleted, not moved: Tuna Can's "Tuna Can demands snack-pile placement." (the Snack rule) and The Inscrutable Stare's "(ties become wins)" (its rule). Cinnamon Bun's rules sentence ("Every 3 rounds, gain a card from somewhere warm.") was replaced whole by its rendered rule.
- **Score at the base that is not kept.** The old `score_cats_player` added 2 for each Trinket attached to Territory. No rule of the brief has it, and nothing attached a Trinket in the old engine, so it never counted.
- **Puzzle positions.** No position in `tests/ai/cats/puzzles.yaml` seats a Commander, and I read each position's effect cards: none changes its answer under the core's rules (an inference; the positions were not run on the core, since the loader is CATS-6's). The puzzle tests still build old-engine games and pass, 144 of 144.

## The 56 cards

Today's `text` is the base's; the rules text is `render_text(spec_of(card))`; words are visible tokens that hold a letter (PLAN 3.2). Cards with no effect print no rules text.

| Card | Text at the base | Rules text now | Words | Flavor |
|---|---|---|---:|---|
| Sir Reginald Loafington | Your Nap pile cap is 8 (instead of 6). The loaf shall be loafed at length. | Your Nap holds 8 cards. | 4 | The loaf shall be loafed at length. |
| Princess Mayhem the Third | Your small Snack pile scores 4pt/card (instead of 3) while under 5 cards. Tiny tyrant. | Your Snack scores +1 per card while under 5 cards. | 8 | Tiny tyrant. |
| Greg | At the start of each round, if you have fewer total pile cards than your opponent, draw 1. Greg is just Greg. | Before each round, draw a card if behind. | 8 | Greg is just Greg. |
| Gary the One-Eyed Tabby | Sneaky rules use printed Value for your cards (the eye that remains sees enough). | Under Sneaky, your cards use their printed Value. | 8 | The eye that remains sees enough. |
| Karen the Dignified Calico | Each of your piles holds up to 3 Trinkets (instead of 2). She would like to speak to the manager. | Each of your piles holds 3 Trinkets. | 6 | She would like to speak to the manager. |
| Mister Whiskers | When Mister Whiskers wins a trick, peek at the opponent's hand. He has Opinions. | When this wins, look at your opponent's hand. | 8 | He has Opinions. |
| Duchess Velvet | When Duchess Velvet wins a trick, draw a card. Velveteen is a lifestyle. | When this wins, draw a card. | 6 | Velveteen is a lifestyle. |
| Mittens McSophisticated | When Mittens enters your Territory pile, also drop a marker in your Attention pile. The couch is HERS. | When this enters your Territory, gain 1 Attention. | 7 | The couch is HERS. |
| Lord Tufts | When Lord Tufts loses a trick, draw a card. The dignity remains. | When this loses, draw a card. | 6 | The dignity remains. |
| The Brigadier | A cat of considerable bearing. No further commentary required. | (none) | 0 | A cat of considerable bearing. No further commentary required. |
| Tabitha | Just Tabitha. | (none) | 0 | Just Tabitha. |
| Crumpet | Crumpet, as is her birthright, sits. | (none) | 0 | Crumpet, as is her birthright, sits. |
| The Magnificent Bartholomew | When Bartholomew enters your Nap pile, draw 2 cards. He sleeps for ALL of us. | When this enters your Nap, draw 2 cards. | 7 | He sleeps for ALL of us. |
| Sir Reginald Loafington II | When your Nap pile fills, gain +3 score. The loaf legacy continues. | In your piles: gain 3 points if your Nap ends the game full. | 12 | The loaf legacy continues. |
| Cinnamon Bun | Every 3 rounds, gain a card from somewhere warm. A bun, you understand. | In your piles: after rounds 3 and 6, draw a card. | 9 | A bun, you understand. |
| Marshmallow | When Marshmallow enters your Territory pile, draw a card. He squishes most pleasingly. | When this enters your Territory, draw a card. | 8 | He squishes most pleasingly. |
| Sergeant Snuggles | Reporting for duty. Duty is being snuggled. | (none) | 0 | Reporting for duty. Duty is being snuggled. |
| Pillow Princess | At round end, if you're behind on pile cards, draw a card. She has been wronged. | In your piles: after each round, draw a card if behind. | 11 | She has been wronged. |
| Biscuit | Biscuit kneads the air. Biscuit IS the bakery. | (none) | 0 | Biscuit kneads the air. Biscuit IS the bakery. |
| Toby the Tubster | Toby is large. Toby has feelings about this. Toby continues. | (none) | 0 | Toby is large. Toby has feelings about this. Toby continues. |
| Empress Pomf | When Empress Pomf wins a trick, draw a card and gain 2 score. The fluff has spoken. | When this wins, draw a card and gain 2 points. | 9 | The fluff has spoken. |
| Gary Junior | Gary's son. Gary's eye. (Different eye.) | (none) | 0 | Gary's son. Gary's eye. (Different eye.) |
| The Alley Phantom | When the Phantom loses a trick, draw a card. She prefers the shadows anyway. | When this loses, draw a card. | 6 | She prefers the shadows anyway. |
| One-Tooth Eduardo | Eduardo has one tooth. It's enough. It's plenty. | (none) | 0 | Eduardo has one tooth. It's enough. It's plenty. |
| Princess Mayhem the Fourth | When Princess Mayhem the Fourth wins a trick, draw a card. The Mayhem dynasty endures. | When this wins, draw a card. | 6 | The Mayhem dynasty endures. |
| The Yowling Stranger | No one knows this cat. Everyone knows this cat. The neighborhood weeps at 4 a.m. | (none) | 0 | No one knows this cat. Everyone knows this cat. The neighborhood weeps at 4 a.m. |
| The Bedraggled Earl | When the Earl enters your Snack pile, draw a card. Title intact. Dignity, less so. | When this enters your Snack, draw a card. | 8 | Title intact. Dignity, less so. |
| Maximum Carnage | Lose: draw a card. (Win is its own reward; the curtains are ruined.) | When this loses, draw a card. | 6 | Win is its own reward; the curtains are ruined. |
| Whispertoes | Looks like nothing. Bites like everything. Draw when wins a trick. | When this wins, draw a card. | 6 | Looks like nothing. Bites like everything. |
| The Shadow Loaf | A loaf in the dark. Best not stepped on. | (none) | 0 | A loaf in the dark. Best not stepped on. |
| Midnight Pancake | The hours between 1am and 4am belong to Pancake. Bring offerings. | (none) | 0 | The hours between 1am and 4am belong to Pancake. Bring offerings. |
| Madam Inkblot | Looks fearsome. Is not. When she loses a trick, draw a card. Sacrifices were made. | When this loses, draw a card. | 6 | Looks fearsome. Is not. Sacrifices were made. |
| Knives | Yes, the name fits. No, do not pet her. | (none) | 0 | Yes, the name fits. No, do not pet her. |
| The Penumbra Twin | When this enters your Nap pile, draw a card. She sleeps in both worlds. | When this enters your Nap, draw a card. | 8 | She sleeps in both worlds. |
| The Unobserved | By the time you see this cat, this cat has already won. | (none) | 0 | By the time you see this cat, this cat has already won. |
| The 3 a.m. Zoomies | Tonight, everyone is unhinged. Lowest Value wins this trick. Also demands attention. | As Counter: lowest Value wins. When claimed, gain 1 Attention. | 9 | Tonight, everyone is unhinged. |
| Sitting In The Box | The box is small. The cat is also small, now. Whoever has fewer cards in hand wins this trick. | As Counter: fewer cards in hand wins. | 7 | The box is small. The cat is also small, now. |
| Aggressive Loafing | The loaf is HOSTILE. Whoever has more pile cards wins this trick (smug supremacy). | As Counter: more pile cards wins, then highest Value. | 9 | The loaf is HOSTILE. Smug supremacy. |
| Knocking Things Off Tables | Items will fall. Lowest Value wins (the small ones are doing the most damage). | As Counter: lowest Value wins. | 5 | Items will fall. The small ones are doing the most damage. |
| The Quiet Interrogation | The stare. Highest Value wins this trick (presence matters in court). | As Counter: highest Value wins. | 5 | The stare. Presence matters in court. |
| The Dignified Sulk | No one is happy. Fewer-pile-cards wins (the wronged shall be vindicated). | As Counter: fewer pile cards wins. | 6 | No one is happy. The wronged shall be vindicated. |
| Sudden Suspicion | Something is wrong. (Nothing is wrong.) Highest Value wins. | As Counter: highest Value wins. | 5 | Something is wrong. (Nothing is wrong.) |
| The Inscrutable Stare | What does it want. Equal Values win (ties become wins). | As Counter: highest Value wins. | 5 | What does it want. |
| Catnip Mouse | When Catnip Mouse enters your Snack pile, draw a card. The high is real. | When this enters your Snack, draw a card. | 8 | The high is real. |
| Tuna Can | The can opener is the call to worship. Tuna Can demands snack-pile placement. | (none) | 0 | The can opener is the call to worship. |
| The Forbidden Houseplant | When this enters your Snack pile, drop a marker on Attention. NO. NOT THAT ONE. | When this enters your Snack, gain 1 Attention. | 7 | NO. NOT THAT ONE. |
| A Single Crumb | It fell. It is now hers. (His. Theirs. The cat's.) | (none) | 0 | It fell. It is now hers. (His. Theirs. The cat's.) |
| The Whole Roast Chicken | When this enters your Snack pile, draw 2 cards. This was meant for the family. | When this enters your Snack, draw 2 cards. | 7 | This was meant for the family. |
| The Disputed Slice of Cheese | Was on the floor for 0.4 seconds. It is now contested international territory. | (none) | 0 | Was on the floor for 0.4 seconds. It is now contested international territory. |
| That One Thing Off The Counter | The cat planned this. The cat has been planning this for HOURS. Gain +2 score when claimed. | When claimed, gain 2 points. | 4 | The cat planned this. The cat has been planning this for HOURS. |
| Yarn Ball | Territory pile: +1 score per Sleek cat in this pile. The yarn is now territory. | Attaches to your Territory. It scores +1 per Sleek card. | 9 | The yarn is now territory. |
| Sunbeam | Nap pile: cap is 8 (instead of 6); +1 score. The sunbeam moves; the cat follows. This is law. | Attaches to your Nap. It holds 8 cards. It scores +1. | 9 | The sunbeam moves; the cat follows. This is law. |
| Window Perch | Territory pile: when capped, draw 2 cards. +1 score at 4+ cards. The view is mine. | Attaches to your Territory. When full, draw 2 cards. It scores +1 at 4+ cards. | 12 | The view is mine. |
| The Cardboard Box | Snack pile: +1 score while under 5 cards. The box came with the snacks. THE BOX IS THE POINT. | Attaches to your Snack. It scores +1 while under 5 cards. | 9 | The box came with the snacks. THE BOX IS THE POINT. |
| The Stolen Hair Tie | Attention pile: whenever you claim a trick, mark Attention. Where did the tie go. (You know where.) | Attaches to your Attention. Whenever you claim a trick, gain 1 Attention. | 11 | Where did the tie go. (You know where.) |
| The Heated Blanket | Nap pile: +1 score per card (up to +3). It got warm. He REMAINS. | Attaches to your Nap. It scores +1 per card, at most +3. | 10 | It got warm. He REMAINS. |

Card-text words: the 56 kept cards 710 at the base, 300 now; the 4 cut cards held 54, so the 60-card set held 764. The flavor fields hold 373 words. Largest rules text now: 12 words; cards with no rules text: 16.

## Tests added

188 test ids in 118 test functions, all passing at the head (proof 1):

- `tests/cards/cats/test_cats_cards_census.py::test_every_served_cats_card_has_a_behavior_test_for_its_printed_text`
- `tests/cards/cats/test_cats_cards_commanders.py::test_gary_the_one_eyed_tabby_plays_his_seats_sneaky_cards_at_their_printed_value`
- `tests/cards/cats/test_cats_cards_commanders.py::test_greg_draws_before_a_round_when_behind_on_pile_cards`
- `tests/cards/cats/test_cats_cards_commanders.py::test_karen_the_dignified_calico_holds_a_third_trinket_on_a_pile`
- `tests/cards/cats/test_cats_cards_commanders.py::test_princess_mayhem_the_third_makes_a_small_snack_score_4_a_card`
- `tests/cards/cats/test_cats_cards_commanders.py::test_sir_reginald_loafington_lets_a_nap_of_6_take_a_claim_and_an_8_card_nap_scores_16`
- `tests/cards/cats/test_cats_cards_fluffy.py::test_biscuit_plays_fluffy_at_7`
- `tests/cards/cats/test_cats_cards_fluffy.py::test_cinnamon_bun_draws_after_round_3`
- `tests/cards/cats/test_cats_cards_fluffy.py::test_empress_pomf_draws_and_scores_2_when_it_wins`
- `tests/cards/cats/test_cats_cards_fluffy.py::test_marshmallow_draws_on_entering_territory`
- `tests/cards/cats/test_cats_cards_fluffy.py::test_pillow_princess_draws_after_a_round_its_seat_ends_behind`
- `tests/cards/cats/test_cats_cards_fluffy.py::test_sergeant_snuggles_plays_fluffy_at_8`
- `tests/cards/cats/test_cats_cards_fluffy.py::test_sir_reginald_loafington_ii_adds_3_when_the_game_ends_with_a_full_nap`
- `tests/cards/cats/test_cats_cards_fluffy.py::test_toby_the_tubster_plays_fluffy_at_1`
- `tests/cards/cats/test_cats_cards_moods.py::test_aggressive_loafing_wins_as_counter_with_more_pile_cards`
- `tests/cards/cats/test_cats_cards_moods.py::test_knocking_things_off_tables_wins_as_counter_by_lowest_value`
- `tests/cards/cats/test_cats_cards_moods.py::test_sitting_in_the_box_wins_as_counter_with_the_smaller_hand`
- `tests/cards/cats/test_cats_cards_moods.py::test_sudden_suspicion_wins_as_counter_only_a_tie_at_0`
- `tests/cards/cats/test_cats_cards_moods.py::test_the_3am_zoomies_wins_as_counter_by_lowest_value_and_marks_its_claimer`
- `tests/cards/cats/test_cats_cards_moods.py::test_the_dignified_sulk_wins_as_counter_with_fewer_pile_cards`
- `tests/cards/cats/test_cats_cards_moods.py::test_the_inscrutable_stare_gives_its_seat_the_tie`
- `tests/cards/cats/test_cats_cards_moods.py::test_the_quiet_interrogation_wins_as_counter_only_a_tie_at_0`
- `tests/cards/cats/test_cats_cards_scrappy.py::test_gary_junior_plays_scrappy_at_1`
- `tests/cards/cats/test_cats_cards_scrappy.py::test_maximum_carnage_draws_when_it_loses`
- `tests/cards/cats/test_cats_cards_scrappy.py::test_one_tooth_eduardo_plays_scrappy_at_4`
- `tests/cards/cats/test_cats_cards_scrappy.py::test_princess_mayhem_the_fourth_draws_when_it_wins`
- `tests/cards/cats/test_cats_cards_scrappy.py::test_the_alley_phantom_draws_when_it_loses`
- `tests/cards/cats/test_cats_cards_scrappy.py::test_the_bedraggled_earl_draws_on_entering_snack`
- `tests/cards/cats/test_cats_cards_scrappy.py::test_the_yowling_stranger_plays_scrappy_at_8`
- `tests/cards/cats/test_cats_cards_sleek.py::test_crumpet_plays_sleek_at_4`
- `tests/cards/cats/test_cats_cards_sleek.py::test_duchess_velvet_draws_when_it_wins`
- `tests/cards/cats/test_cats_cards_sleek.py::test_lord_tufts_draws_when_it_loses`
- `tests/cards/cats/test_cats_cards_sleek.py::test_mister_whiskers_sees_the_hand_of_the_seat_it_beats`
- `tests/cards/cats/test_cats_cards_sleek.py::test_mittens_claimed_into_territory_adds_an_attention_mark`
- `tests/cards/cats/test_cats_cards_sleek.py::test_tabitha_plays_sleek_at_2`
- `tests/cards/cats/test_cats_cards_sleek.py::test_the_brigadier_plays_sleek_at_9`
- `tests/cards/cats/test_cats_cards_sleek.py::test_the_magnificent_bartholomew_draws_2_on_entering_nap`
- `tests/cards/cats/test_cats_cards_snacks.py::test_a_single_crumb_plays_at_1_with_no_category`
- `tests/cards/cats/test_cats_cards_snacks.py::test_catnip_mouse_draws_on_entering_snack`
- `tests/cards/cats/test_cats_cards_snacks.py::test_that_one_thing_off_the_counter_adds_2_points_to_its_claimer`
- `tests/cards/cats/test_cats_cards_snacks.py::test_the_disputed_slice_of_cheese_plays_at_2_with_no_category`
- `tests/cards/cats/test_cats_cards_snacks.py::test_the_forbidden_houseplant_marks_attention_on_entering_snack`
- `tests/cards/cats/test_cats_cards_snacks.py::test_the_whole_roast_chicken_draws_2_on_entering_snack`
- `tests/cards/cats/test_cats_cards_snacks.py::test_tuna_can_plays_at_1_and_its_win_goes_to_snack`
- `tests/cards/cats/test_cats_cards_sneaky.py::test_knives_plays_sneaky_at_hidden_6`
- `tests/cards/cats/test_cats_cards_sneaky.py::test_madam_inkblot_loses_at_its_hidden_2_and_draws`
- `tests/cards/cats/test_cats_cards_sneaky.py::test_midnight_pancake_plays_sneaky_at_hidden_5`
- `tests/cards/cats/test_cats_cards_sneaky.py::test_the_penumbra_twin_draws_on_entering_nap`
- `tests/cards/cats/test_cats_cards_sneaky.py::test_the_shadow_loaf_plays_sneaky_at_hidden_8`
- `tests/cards/cats/test_cats_cards_sneaky.py::test_the_unobserved_plays_sneaky_at_hidden_10`
- `tests/cards/cats/test_cats_cards_sneaky.py::test_whispertoes_wins_at_its_hidden_9_and_draws`
- `tests/cards/cats/test_cats_cards_text.py::test_card_text_is_its_rendered_rules_and_its_flavor_is_apart` [56 cases]
- `tests/cards/cats/test_cats_cards_text.py::test_the_set_holds_56_cards_with_unique_names`
- `tests/cards/cats/test_cats_cards_trinkets.py::test_sunbeam_lets_the_nap_hold_8_and_scores_1`
- `tests/cards/cats/test_cats_cards_trinkets.py::test_the_cardboard_box_scores_1_while_its_snack_is_small`
- `tests/cards/cats/test_cats_cards_trinkets.py::test_the_heated_blanket_scores_1_per_nap_card_up_to_3`
- `tests/cards/cats/test_cats_cards_trinkets.py::test_the_stolen_hair_tie_marks_attention_on_each_claim`
- `tests/cards/cats/test_cats_cards_trinkets.py::test_trinket_cards_claimed_into_piles_score_as_plain_cards`
- `tests/cards/cats/test_cats_cards_trinkets.py::test_window_perch_draws_2_when_its_territory_fills_and_scores_1_at_4_cards`
- `tests/cards/cats/test_cats_cards_trinkets.py::test_yarn_ball_scores_1_per_sleek_card_in_its_territory`
- `tests/test_cats_core.py::test_a_counter_mood_rewrites_the_tricks_rule` [10 cases]
- `tests/test_cats_core.py::test_a_draw_from_an_empty_library_shuffles_the_discard_in_from_the_states_own_random`
- `tests/test_cats_core.py::test_a_forced_claim_takes_snack_at_4_to_6_and_scores_it_at_1_a_card`
- `tests/test_cats_core.py::test_a_forced_claim_with_snack_full_goes_to_attention`
- `tests/test_cats_core.py::test_a_free_claim_with_two_piles_is_the_winners_choice`
- `tests/test_cats_core.py::test_a_hand_of_only_trinkets_always_has_a_legal_play`
- `tests/test_cats_core.py::test_a_mood_pounce_is_a_sleek_0_and_its_rule_does_nothing`
- `tests/test_cats_core.py::test_a_new_game_deals_five_cards_to_each_seat_and_waits_on_seat_1s_pounce`
- `tests/test_cats_core.py::test_a_pile_cap`
- `tests/test_cats_core.py::test_a_pile_score_change_while_attached` [6 cases]
- `tests/test_cats_core.py::test_a_pile_score_per_card_of_a_category_and_per_card_while_under_a_count`
- `tests/test_cats_core.py::test_a_pounce_with_no_category_sets_sleek_and_a_mood_is_worth_0`
- `tests/test_cats_core.py::test_a_refused_action_leaves_the_state_as_it_was_and_names_a_reason`
- `tests/test_cats_core.py::test_a_seat_with_no_card_at_all_loses_every_trick_left_and_no_card_moves`
- `tests/test_cats_core.py::test_a_trinket_cap`
- `tests/test_cats_core.py::test_a_trinket_card_in_a_pile_is_a_plain_card`
- `tests/test_cats_core.py::test_a_trinket_counter_forfeits_to_the_pounce`
- `tests/test_cats_core.py::test_a_trinket_pounce_attaches_and_forfeits_and_the_counter_claims_its_card_alone`
- `tests/test_cats_core.py::test_a_trinket_with_no_room_goes_to_the_discard`
- `tests/test_cats_core.py::test_after_round_9_equal_totals_go_to_more_attention_then_a_draw`
- `tests/test_cats_core.py::test_an_empty_hand_refills_to_5_while_the_other_hand_keeps_its_cards`
- `tests/test_cats_core.py::test_apply_never_changes_the_state_it_is_given`
- `tests/test_cats_core.py::test_attention_mark_on_being_claimed_goes_to_the_claimer`
- `tests/test_cats_core.py::test_attention_mark_on_each_claim`
- `tests/test_cats_core.py::test_attention_mark_on_entering_a_pile`
- `tests/test_cats_core.py::test_draw_at_round_end_if_behind_counts_only_from_a_pile`
- `tests/test_cats_core.py::test_draw_at_round_start_if_behind`
- `tests/test_cats_core.py::test_draw_at_the_end_of_named_rounds`
- `tests/test_cats_core.py::test_draw_n_on_entering_a_named_pile`
- `tests/test_cats_core.py::test_draw_n_on_win`
- `tests/test_cats_core.py::test_draw_on_a_pile_reaching_its_cap`
- `tests/test_cats_core.py::test_draw_on_lose`
- `tests/test_cats_core.py::test_fluffy_tie_goes_to_fewer_pile_cards_then_to_the_counter`
- `tests/test_cats_core.py::test_nap_scores_2_a_card_with_no_separate_maximum`
- `tests/test_cats_core.py::test_no_room_anywhere_offers_only_attention_and_claims_it_at_once`
- `tests/test_cats_core.py::test_one_pile_with_room_is_claimed_without_asking`
- `tests/test_cats_core.py::test_outcome_is_none_while_the_game_is_played`
- `tests/test_cats_core.py::test_peek_on_win_knows_the_other_hand_while_those_cards_stay_there`
- `tests/test_cats_core.py::test_pile_scores`
- `tests/test_cats_core.py::test_position_refuses_what_it_cannot_build` [2 cases]
- `tests/test_cats_core.py::test_random_legal_play_always_ends_after_round_9_with_every_card_in_one_place`
- `tests/test_cats_core.py::test_same_seed_same_game_across_processes_with_different_hash_seeds`
- `tests/test_cats_core.py::test_same_seed_same_game_in_one_process`
- `tests/test_cats_core.py::test_score_bonus_at_the_end_while_a_pile_is_full`
- `tests/test_cats_core.py::test_score_bonus_on_being_claimed`
- `tests/test_cats_core.py::test_score_bonus_on_win_shares_the_sentence_with_a_draw`
- `tests/test_cats_core.py::test_scrappy_lowest_value_wins_with_fluffys_ties`
- `tests/test_cats_core.py::test_seat_0_leads_the_odd_rounds_and_the_non_lead_pounces_first`
- `tests/test_cats_core.py::test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter`
- `tests/test_cats_core.py::test_snack_at_4_is_not_offered_to_a_free_claim_and_check_says_why`
- `tests/test_cats_core.py::test_sneaky_hidden_values_decide_and_a_card_that_is_not_sneaky_uses_its_printed_value`
- `tests/test_cats_core.py::test_the_core_runs_without_the_engine_package_and_never_loads_the_interceptor_engine`
- `tests/test_cats_core.py::test_the_higher_total_wins`
- `tests/test_cats_core.py::test_the_losers_snack_forces_nothing`
- `tests/test_cats_core.py::test_the_state_converts_to_json_values_and_equal_states_give_equal_values`
- `tests/test_cats_core.py::test_the_winners_own_snack_forces_the_claim_into_snack_in_the_same_apply`
- `tests/test_cats_core.py::test_two_trinkets_win_no_one_and_claim_nothing`
- `tests/test_cats_core.py::test_under_sneaky_a_seat_can_use_printed_values`

## Test ids whose outcome changed

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[cats]`: passed at the base, fails at the head, on purpose. Every difference is a card's `text`, now its rendered rules text (proof 10). The wave's integration re-records Cats on the merged head.
- The 188 new ids above, all passing. No other id changed outcome (proof 11).

`tests/test_cats_first_set.py::test_cats_first_set_effect_coverage` still passes and now sits at its floor: exactly 40 of the 56 cards have a `setup_interceptors` (the cut removed `lord_fluffinbottom_setup` and `yogurt_cup_setup`). `test_cats_first_set_card_structure` counts 56.

## Not done

- **The purity check, in the brief's exact form, cannot pass.** `import src.engine.cats_core` first runs `src/engine/__init__.py`, which imports `src.engine.pipeline` and `src.engine.game` (`__init__.py:61`, `:68`). That file is not this unit's ("Do not touch"). The test instead loads `cats_core.py` from its file in a subprocess, plays a whole game with it, and checks that nothing from `src` was imported; it then imports `src.engine.cats_core` through the package and checks that `src.engine.cats` stays out. A later unit that wants the literal check needs a light `src/engine/__init__.py` or the core outside `src/engine/`.
- **The puzzle positions were not run on the core.** The loader builds old-engine games and is CATS-6's. My reading of the 21 positions under the core's rules is above.
- No recording is committed, by the brief's rule.

## Breaks for others

- **CATS-10 (retune the decks):** The Quiet Interrogation, Sudden Suspicion and The Inscrutable Stare compare their own 0 under highest-wins, so as Counter they win only against a Pounce worth 0 (another Mood). As data they are one rule and print one text, "As Counter: highest Value wins." Five of the six decks hold at least one: Couch Empire and Naptime Tyrants hold The Quiet Interrogation and Sudden Suspicion, Naptime Denial holds The Quiet Interrogation, and Shadow Cats and Greg's Diary hold The Inscrutable Stare.
- **CATS-5, or the later Cats unit that deletes the interceptor path:** once `src/engine/cats.py`'s interceptor path goes, these become dead in `src/cards/cats/CATS/`: every `*_setup` function (`commanders.py` 5, `sleek_cats.py` 5, `fluffy_cats.py` 5, `scrappy_cats.py` 4, `sneaky_cats.py` 3, `snacks.py` 5, `trinkets.py` 6), the trigger builders `_on_win_trigger`, `_on_lose_trigger`, `_on_enter_pile_trigger` (`sleek_cats.py`), `_on_round_start_trigger`, `_on_round_end_trigger`, `_on_pile_cap_trigger` (`fluffy_cats.py`), `_pile_score_mod`, `_on_claim_trinket_pile` (`trinkets.py`), the Mood rule functions and `_mood_setup_factory` (`moods.py`), each file's `from src.engine import Event, ..., new_id` block, and the `cats_mood_rule` attribute. The `make_*_card` builders and their imports from `src.engine.cats` can then give way to building `CardSpec` data directly, which also lets `test_cats_first_set_effect_coverage` (a count of setup functions) go.
- **CATS-9 (the wiki):** the glossary needs "pile cards" (the cards in Territory, Nap and Snack), "behind" (fewer pile cards than the other seat) and "As Counter", which card texts now use. `tests/cards/cats/test_cats_cards_census.py::served_payload` builds the census payload; CATS-9's `src/wiki/cats.py` can take its card keys from it.
- **CATS-8 (the board):** `card_def.flavor` exists on every card; the Sneaky value is `CardSpec.sneaky` for the face's second number.
- **CATS-6:** no puzzle position is known to move under the core's rules (inferred, not run). The `position` builder puts a deck's unnamed cards in the library in deck order, unshuffled; the loader shuffles them itself if it needs to.
- **Integration:** `test_client_state_matches_recording[cats]` fails until the merged head is re-recorded; every one of its differences is a card's `text` (proof 10).
