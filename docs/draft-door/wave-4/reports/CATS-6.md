# CATS-6 report: the Cats port, its ladder registry and the Regular bot

Branch `hd-w4/CATS-6`, base `360f486bf` (wave 4). `<scratch>` is this unit's scratch folder, outside the repository.

## What a caller sees now

- `src/engine/cats_core.py` has one new public function, `decide_trick`, and `_resolve` decides every trick through it. No rule changed: 504 seeded random-legal games end in the same states and event lists as at the base.
- `src/ai/cats/port.py` is the Cats `GamePort`. `src/ai/cats/plans.py` and `bot.py` are the Regular bot. `src/ai/cats/registry.py` puts Cats on the ladder.
  - `python3 scripts/ladder.py run --game cats --a regular --b random` works.
- `tests/ai/cats/puzzle_setup.py` builds PUZ-cats' 21 positions on the core, with every card named. All 21 hold under the core's rules, and Regular passes all 21.
- **The bar is missed.** Against random-legal, Regular's paired share on run seed 1 is **0.927 [0.902, 0.951]**. The bar is 0.95.
  - The first proof run, before the last tuning change, gave 0.914. Both runs are below.
- The median decision is 41 µs, under the 50 µs bar.
- No player sees anything different. No server file changed, and the recordings are unchanged.

## Commits, in order

1. `79136f3a9` step 1: `cats_core`: one public trick decision, `decide_trick`, that `apply` calls.
2. `a638208df` step 2: `src/ai/cats`: the Cats GamePort over the pure core, with fork and redeal tests.
3. `f63b24a2a` step 3: `tests/ai/cats`: build the PUZ-cats positions on the pure core, every card named.
4. `dcc17a7bd` step 5: `src/ai/cats`: the Regular bot and Cats on the ladder.
5. `631be757d` step 5: `plans.py`: drop `keep_values`, which nothing calls.
6. `b415fe336` step 5: `plans.py`: price the own Snack's forced claims into a claim's value. This was tuned on seeds 101-110.
7. This report.

Step 4 changed no position, so it has no commit (the brief's rule).

## Files changed (lines added, removed)

| File | + | - |
|---|---:|---:|
| `src/ai/cats/__init__.py` | 1 | 0 |
| `src/ai/cats/bot.py` | 33 | 0 |
| `src/ai/cats/plans.py` | 353 | 0 |
| `src/ai/cats/port.py` | 238 | 0 |
| `src/ai/cats/registry.py` | 72 | 0 |
| `src/engine/cats_core.py` | 76 | 56 |
| `tests/ai/cats/puzzle_setup.py` | 173 | 255 |
| `tests/ai/cats/seeded.py` | 30 | 0 |
| `tests/ai/cats/test_bot.py` | 215 | 0 |
| `tests/ai/cats/test_fork.py` | 112 | 0 |
| `tests/ai/cats/test_port.py` | 268 | 0 |
| `tests/ai/cats/test_puzzles.py` | 136 | 8 |
| `tests/ai/cats/test_redeal.py` | 131 | 0 |
| `tests/ai/cats/test_registry.py` | 33 | 0 |
| `docs/draft-door/wave-4/reports/CATS-6.md` | this file | |

`tests/ai/cats/seeded.py` is a helper the Cats bot tests share (seeded games through the port). It is not a test file.

## Step 0: the base, reproduced

- `tests/ai/cats tests/test_cats_core.py tests/cards/cats tests/ai/core` at the base: `429 passed`. That is 144 puzzle tests, 73 core tests, 115 card tests and 97 `ai/core` tests, so the 188 core and card tests are there.
- `<scratch>/core_digests.py` plays 504 games: the 36 ordered pairings, seeds 0 to 13, random-legal, as CATS-4's property test does. It writes `<scratch>/core.base.json`.
- `ruff check --select F` at the base: `All checks passed!` on `cats_core.py`, `puzzle_setup.py` and `test_puzzles.py`.

### Item 8, reproduced at the base

1. **The positions were never built on the core.** `grep -c cats_core tests/ai/cats/puzzle_setup.py` printed `0`. Its imports are `src.engine.cats`, `src.engine.game`, `src.engine.turn_state`, `src.engine.types` and `src.server.modes.cats`.
2. **Unnamed cards sit in deck order.** `<scratch>/item8_order.py` builds `position` of a seat that names only a hand: Couch Empire, hand Tabitha, Crumpet and The Brigadier.
   ```
   library names == deck minus hand, in deck order: True
   seat 1 (names nothing) library == whole deck in order: True
   first 6 library cards: ['Yarn Ball', 'Window Perch', 'The Heated Blanket', 'The Cardboard Box', 'The Stolen Hair Tie', 'The Magnificent Bartholomew']
   first 6 deck cards   : ['Yarn Ball', 'Window Perch', 'The Heated Blanket', 'The Cardboard Box', 'The Stolen Hair Tie', 'The Magnificent Bartholomew']
   ```

### Item 8's regression test

The test is `test_puzzles.py::test_hidden_cards_are_the_ones_the_seed_deals`, one per position. Each seat's random hand cards and its library below the listed cards must be exactly what PUZ-schema's rule deals from the seed:

- the deck rest is sorted by name and shuffled with one `random.Random(seed)`, p1 then p2;
- the first `hand_random` cards go to the hand.

Each seat's rest must also not sit in deck order. The twins test, `test_the_twins_hold_the_hidden_hands_of_puz_cats_proof_6`, holds PUZ-cats' proof-6 hands.

I planted two faults in my own loader. Each test file was restored after its run.

```
== planted fault 1: the loader's shuffle removed
21 failed, 2 passed, 144 deselected in 0.82s
== planted fault 2: the library rest left unnamed (position's deck order)
21 failed, 2 passed, 144 deselected in 0.79s
== restored
23 passed, 144 deselected in 0.58s
```

The two that pass under the faults are the twins test and the Bartholomew test. Both twins list p1's whole hand, so a deal fault cannot reach them.

## The step-1 function

```python
def decide_trick(pounce: CardSpec, counter: CardSpec, *, lead: int, piles: tuple[int, int],
                 hands: tuple[int, int], printed: tuple[bool, bool]) -> tuple
```

Contract (its docstring):

- `pounce` and `counter` are the two cards' specs. `lead` is the seat that plays the Counter; the other seat played the Pounce.
- The other arguments are given by seat, as they stand when the trick resolves, with both cards already out of the hands:
  - `piles` is each seat's pile cards (`pile_cards`);
  - `hands` is each seat's hand size;
  - `printed` says whether the seat's cards use their printed Value under Sneaky. It is read only under Sneaky.
- It compares each seat's pile cards and hand size only with the other seat's. So which seat's number is larger is all it reads of them. `test_decide_trick_reads_only_which_seat_has_more_pile_cards_and_more_cards_in_hand` checks this over 5,000 random cases.
- The Pounce's Category sets the rule; no Category means Sleek. A Counter Mood with a `CounterRule` rewrites the rule. A Trinket forfeits.
- It returns `TrickResolved`'s fields after `round`, `pounce` and `counter`: `(rule, set_by, values, tie, winner, forfeit)`. `winner` is a seat, or None when both cards are Trinkets.
- It reads nothing but its arguments.

`_resolve` computes `printed` only when the Pounce is Sneaky, because `decide_trick` reads it only then. `_decide` was removed, and `_decide_mood` now takes the numbers instead of the working state.

## The port as built (for CATS-7 and CATS-10)

- **Game holder:** `CatsGame(state, plays, digest)`, a plain dataclass.
  - `state` is the current frozen `CatsState`.
  - `plays` is `[{name: count}, {name: count}]`, the cards each seat played, Trinkets included.
  - `digest` is a hex chain: `sha256(previous digest + repr(events))` per applied action.
  - It pickles. `fork_for_seat` can set its world mark on it.
  - `new_game(decks, seed)` builds one from `cats_core.new_game`.
- **Seats:** `"p1"` is core seat 0 and `"p2"` is core seat 1 (`SEATS`, `SEAT_INDEX`).
- **Decisions:** Pounce is `main`, Counter is `respond`, claim is `choice`. `None` once `to_move` is None.
- **Actions** come from `play_action(state, cid)` and `claim_action(state, seat, pile)`, which `legal` uses and the bot returns.
  - A play: id `play:<card id>` (for example `play:s1c07`), kind `play_card`, `source` the card id, `label` the card's name. One per hand card, in hand order.
  - A claim: id `claim:<pile>`, kind `choose_pile`, `placement` `pile_<pile>`, `label` the pile's name. One per pile in `PILES` order. A pile `claim_piles` does not offer carries `cats_core.check`'s reason as `disabled_reason`.
- **`chance`:** true for every Counter play and every claim; false for a Pounce.
- **`apply`** maps to `cats_core.Action` for the seat to move and calls `cats_core.apply`.
  - A refusal returns `Result(False, reason)` and leaves `game.state` the same object.
  - A taken action stores the new state, counts plays, chains the digest and returns the event type names.
- **`view(game, seat)`:** `View.of(seat, facts)` with these keys:
  - `seat`, `round`, `phase`, `lead`;
  - `trick`: `pounce`, `counter`, `rule`, `winner` (a seat name) and `claim`;
  - `hand`: the seat's own card ids;
  - `known`: the other hand's cards this seat knows;
  - `known_by_other`: this seat's hand cards the other seat knows;
  - `seats`: for each of `p1` and `p2`, its `commander`, `piles`, `attached`, `discard`, `marks`, `bonus`, `hand_size` and `library_size`.

  The view holds no library order, no `seed` or `rng`, and no id of an unseen card. A test checks every view of 20 games against that.
- **`known_lists`:** each seat's deck names, one per copy. **`facts`:** `cats_core.to_json(state)`. **`outcome`:** the winner's seat name, or None.
  - The cause is `higher total`, `more Attention` or `draw`.
  - The turns are the rounds played (9).
- **`redeal(fork, seat, rng)`** uses two pools:
  1. the other seat's hand cards that `seat` does not know, with that seat's library;
  2. `seat`'s own library.

  Each pool is sorted by (name, id) through a cached per-deck order (`deck_index`). It is shuffled with `rng` and dealt back at the zones' sizes. Known cards keep their places. Then `seed = rng.getrandbits(32)` and `rng = 0`.
- **`canonical(state, seat)`** deals the same two pools with no shuffle. The known cards go first in the other hand, and `seed` and `rng` are 0. It is one state for every true state that gives the seat one view; `test_redeal.py` checks it equal for two such states. The Regular bot reads only this.
- **`printed(state)`** returns each seat's Sneaky reading through `cats_core._printed`, which is private. See "Breaks for others".

## The Regular policy as built (`plans.py`)

**Honest by construction.** The policy's one input is the canonical world. It counts the other seat's hidden pool by name; it never reads the canonical hand as a hand. Every rule question goes to the core:

- `decide_trick` decides tricks;
- `claim_piles` says where a claim is forced;
- `score` and `apply` price claims;
- `cap` gives the caps;
- `port.printed` gives the Sneaky reading.

Line numbers are `cats.md`'s.

- **Counter** (lines 26-29, 43):
  - The cards that win, by `decide_trick` with the trick's own numbers, are the candidates. Play the one of least keep value.
  - A win the core would force into lost points counts as a loss (the own Snack at 4).
  - A win whose forced claim scores 0 (the own Snack full, so Attention) comes after every scoring win and before a throw.
  - **Throw** (line 30): with no win, throw the card of least keep value. Among equals, throw one that draws when it loses (its `Triggered(LOSE, DRAW)` data). A win into lost points is thrown last.
- **Pounce** (lines 33-37, 43; play note line 160):
  - Count, for each hand card, the copies of the other seat's unseen cards that beat it as the Counter.
  - A card that a known hand card beats is beaten by all. A Trinket Pounce forfeits, so `decide_trick` has every card beat it. A win into lost points counts as beaten by all.
  - Play the card with the fewest beaters, ties to the lower keep value.
  - When every card is beaten by more than `THROWAWAY` of the unseen copies, throw as a Counter throws.
  - The counts come from cached rows: for each pair of lists and each of the 9 order pairs (pile cards, hand size), `decide_trick` says which of their names beat each of mine (`_Pair`). That is exact by `decide_trick`'s contract above. A Pounce decision asks the core no trick at run time.
- **Keep value:** the share of the other seat's list, by copies, that the card beats as Counter, at pile cards (0, 0) and hand sizes (4, 4).
  - It is cached per pair of lists (by names) and per Sneaky reading.
- **Claim** (lines 39-43). For each legal pile, the value is the sum of:
  - the core's total after the claim minus before (`apply` on the canonical world);
  - `DRAW_VALUE` × the seat's hand size once the round has ended, so a draw that stops an empty hand's 5-card refill costs;
  - `FORCED_RISK` × the points each current hand card would lose if it won a later trick that the core forces (`claim_piles` and `score` on the state after the claim);
  - the expected best points of the later claims.

  The later claims number Binomial(rounds left, `LATER_CLAIM_CHANCE`). Each adds 2 plain cards at the core's per-pile points (`score` on piles grown by a no-effect filler card), under the seat's `cap`s, with the best allocation for each count.
  - A one-card claim (after a Trinket forfeit) reads its rows from the state after it.
- **Constants:**
  - `THROWAWAY = 0.5`;
  - `DRAW_VALUE = 1.0`;
  - `LATER_CLAIM_CHANCE = 0.5`;
  - `FORCED_RISK = 0.5`;
  - `KEEP_PILES = (0, 0)`;
  - `KEEP_HANDS = (4, 4)`.
- **The bot** (`bot.py`): `Bot(seat, "regular", rng)`. A play with one card in hand returns at once. Otherwise it calls `plans.choose(canonical(state, me), me)` and returns the matching port action. It draws nothing from `rng`.

## Proofs (from the worktree root, `PYTHONPATH=.`)

**1. The tests, twice.**
```
$ python3 -m pytest -q -p no:cacheprovider tests/ai/cats tests/ai/core tests/test_cats_core.py tests/cards/cats
507 passed in 31.76s
507 passed in 31.61s
```
CATS-4's 188 tests are among these, unchanged.

**2. The puzzle file on the core.**
```
$ python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/cats/test_puzzles.py
178 passed in 0.84s
```
That is 178 against the base's 144. The original 144 ids keep their names and pass. The 34 new ones are:

- 21 `test_hidden_cards_are_the_ones_the_seed_deals`;
- `test_the_twins_hold_the_hidden_hands_of_puz_cats_proof_6`;
- `test_bartholomew_claimed_into_nap_draws_two`;
- 9 `test_regular_passes_every_blunder_position`;
- `test_regular_makes_one_choice_across_each_twin_group`;
- `test_regular_on_the_play_well_positions`.

There are no xfails. `cats-trinket-pounce-gives-the-trick-away` keeps `after: [CATS-4]`. Its `avoid` matches a legal action, as the brief says.

- The twins' hidden hands: `['Duchess Velvet', 'Mittens McSophisticated', 'Sergeant Snuggles', 'The 3 a.m. Zoomies']` and `['Duchess Velvet', 'Mittens McSophisticated', 'Sergeant Snuggles', 'The Brigadier']`. The test asserts them.
- Bartholomew claimed into Nap through `apply_now`:
  - at the base, through the old engine (`<scratch>/bart_base.py`): `claimer's hand before 3, after pile_nap 4: grew by 1`;
  - at the head (`<scratch>/bart_head.py`): `claimer's hand before 3, after pile_nap 5: grew by 2`.
- The position table, made by `<scratch>/position_table.py` over `load_positions()` and `legal_now`:

| id | class | line | decision | after | guarded | twin | patterns (matched a legal action at head) |
|---|---|---|---|---|---|---|---|
| cats-yowling-pounce-sets-lowest-wins | blunder | 153 | main | - | - | - | avoid The Yowling Stranger: yes |
| cats-trinket-pounce-gives-the-trick-away | blunder | 154 | main | CATS-4 | - | - | avoid The Stolen Hair Tie: yes |
| cats-bartholomew-claimed-into-nap | blunder | 155 | choice | - | - | - | expect pile_nap: yes |
| cats-first-free-claim-goes-to-snack | blunder | 157 | choice | - | - | - | expect pile_snack: yes |
| cats-claim-to-nap-when-snack-is-full | blunder | 158 | choice | - | - | - | expect pile_nap: yes |
| cats-cheap-counter-against-a-low-sleek-pounce | blunder | 159 | respond | - | - | - | expect Tabitha: yes |
| cats-snack-pounce-under-sleek | blunder | 160 | main | - | - | - | avoid snack-pounce: yes |
| cats-hidden-hand-holds-a-zero | blunder | 161 | main | - | - | cats-hidden-hand | expect Gary Junior: yes; expect Whispertoes: yes |
| cats-hidden-hand-holds-only-high-cats | blunder | 161 | main | - | - | cats-hidden-hand | expect Gary Junior: yes; expect Whispertoes: yes |
| cats-counter-matches-a-sleek-tie | play_well | 26 | respond | - | - | - | expect Biscuit: yes |
| cats-counter-ties-under-fluffy-when-behind | play_well | 27 | respond | - | - | - | expect my-snuggles: yes |
| cats-zoomies-answers-a-scrappy-pounce | play_well | 28 | respond | - | - | - | expect The 3 a.m. Zoomies: yes |
| cats-bartholomew-ties-the-unobserved | play_well | 29 | respond | - | - | - | expect The Magnificent Bartholomew: yes |
| cats-brigadier-ties-hidden-whispertoes | play_well | 29 | respond | - | - | - | expect my-brigadier: yes |
| cats-throw-the-on-lose-draw-card | play_well | 30 | respond | - | - | - | expect Lord Tufts: yes |
| cats-low-scrappy-pounce-once-the-zeros-are-gone | play_well | 33 | main | - | - | - | expect Gary Junior: yes |
| cats-sneaky-bluff-pounce-once-the-big-cats-are-gone | play_well | 34 | main | - | - | - | expect Whispertoes: yes |
| cats-never-pounce-madam-inkblot | play_well | 36 | main | - | - | - | avoid inkblot: yes |
| cats-high-sleek-pounce-once-the-big-cats-are-gone | play_well | 37 | main | - | - | - | expect my-brigadier: yes |
| cats-third-territory-claim-pays-seven | play_well | 40 | choice | - | - | - | expect pile_territory: yes |
| cats-counter-with-the-non-snack-at-four | play_well | 43 | respond | - | - | - | expect my-crumpet: yes |

**3. Step 4: the answers on the core** (`<scratch>/verify_answers.py`, output `<scratch>/verify_answers.out`). The script plays every choice out through `cats_core.apply`.

- For a Pounce, each unseen name of the other seat answers as the Counter. The counts below are beating names, then copies out of 22 unseen.
- For a Counter, the fixed trick is played, and for the round-8 Counters the round-9 Pounces after it.
- For a claim, the points now, and with one and two later claims.

Every position's `expect` and `avoid` still hold. No position changed.

- `yowling-pounce`: The Yowling Stranger 10 names (11/22); The Alley Phantom 1 (The Forbidden Houseplant); Whispertoes 3. Phantom, the fewest, is not avoided.
- `trinket-pounce`: The Stolen Hair Tie 20 names (22/22, a forfeit); Gary Junior 0; Tabitha 12.
- `bartholomew-into-nap`: Nap +4 now and 2 drawn; 8 with one more claim, 12 with two. Territory +2, then 6, then 11.
- `first-free-claim`: Snack +6 (12, 16); Nap +4 (10, 16); Territory +2 (8, 14).
- `nap-when-snack-full`: Nap +4 (8, 12); Territory +2 (6, 11).
- `cheap-counter`: Velvet, Reginald II and Tabitha all win under Sleek against 1. Tabitha is the cheapest.
- `snack-pounce`: That One Thing 14 names (15/22), and a win is forced into Snack for −6 or −7; Whispertoes 5 names (6/22).
- Twins (both): Gary Junior 1 name (The 3 a.m. Zoomies); Whispertoes 3; Mister Whiskers 6; Biscuit 6.
- `sleek-tie` (round 8): Biscuit ties 7 and wins. The best round-9 Pounce after Biscuit is beaten by 3 names; after The Brigadier, by 6; after Tabitha (a loss), by 4.
- `fluffy-tie` (round 8): Snuggles ties 8 and wins on fewer pile cards. After it, round 9 is beaten by 3; after The Brigadier, by 4.
- `zoomies`: the Zoomies wins (lowest, 3 against 0); Velvet and Crumpet lose under Scrappy.
- `bartholomew-ties-unobserved`: Bartholomew wins (Sneaky 10 against 10, a tie to the Counter); Inkblot (2) and Whispertoes (9) lose.
- `brigadier-ties-whispertoes`: The Brigadier wins (9 against 9); Whiskers 7 and Inkblot 2 lose.
- `throw-on-lose-draw` (round 8): nothing beats 10. After any throw the best round-9 Pounce is beaten by 4 names. Throwing Lord Tufts keeps both The Brigadier and Snuggles (4 each) and draws a card.
- `low-scrappy`: Gary Junior 0; Pomf 4 names (5/22); Whiskers 8.
- `sneaky-bluff`: Whispertoes 0; Whiskers 4; Biscuit 4.
- `never-inkblot`: Inkblot 14 names (15/22); Whispertoes 4.
- `high-sleek`: The Brigadier 0; Princess Mayhem IV 4; Crumpet 8.
- `third-territory`: Territory +7 now; Nap +4 now. Round 9, so no claim follows.
- `non-snack-at-four`: The Whole Roast Chicken wins but its claim is forced into Snack for −6; Crumpet wins and claims freely.

**4. The fork** (`tests/ai/cats/test_fork.py`, passed).

After 8 seeded decisions, in 6 games, no list, dict, set or `CatsGame` that a fork reaches is reachable from the original. Stepping a fork two rounds leaves the original's `state_digest(game, port.facts(game))` unchanged. A protocol-2 pickle of the game names only `src.engine.cats_core`, `src.ai.cats.port` and standard-library modules.

Round-trip times:
```
cats round 2: fork p50 0.203 ms, max 0.939 ms; fork_for_seat (fork and redeal) p50 0.239 ms; 30 each, load average 13.9
cats round 4: fork p50 0.209 ms, max 0.542 ms; fork_for_seat (fork and redeal) p50 0.248 ms; 30 each, load average 13.9
cats round 8: fork p50 0.202 ms, max 0.555 ms; fork_for_seat (fork and redeal) p50 0.244 ms; 30 each, load average 13.9
```
That is well under §1.3's 15 ms. The state holds all 60 cards in every round, so the cost does not grow.

**5. The redeal** (`tests/ai/cats/test_redeal.py`, passed).

- The chance that a uniform shuffle of n distinct cards puts the same 5 on top in the same order is 1/P(n, 5).
- The pools are 25 and 27 cards for p1, and 24 and 27 for p2. So the expected number of matches in 50 redeals is 7.8e-6 and 5.2e-6 (p1), and 9.8e-6 and 5.2e-6 (p2).
- The bound tested is at most 1 top-5 match per library, and 0 for the core's next 3 random steps, whose chance is about 2^-32 per redeal.
```
seat p1: pools [25, 27], expected top-5 matches in 50 redeals [7.84e-06, 5.16e-06]; seen [0, 0], next 3 random steps seen 0
seat p2: pools [24, 27], expected top-5 matches in 50 redeals [9.80e-06, 5.16e-06]; seen [0, 0], next 3 random steps seen 0
```
- Two true states with one view (an unknown hand card swapped with a library card of another name, both libraries reordered, and the seed and counter moved) give equal views and equal `canonical` states. With the same `rng`, they give the same redealt digest.
- Two orders of same-named hidden cards give the same world.
- Over 30 games and every decision, for both seats, a redeal never moves:
  - the seat's own hand;
  - a known card;
  - a pile, an attached Trinket or a discard;
  - the marks, the bonus or the trick.

  It keeps every hand and library size, and keeps every card with its owner.

**6. Same view, same choice.** `test_bot.py::test_two_true_states_with_one_view_get_one_choice` takes 50 mid-game positions at each of `main`, `respond` and `choice`. A redeal of each changes its hidden cards (all 150 moved; the test asserts at least 140). It gives the same view and the same Regular action.

The twins pass too: `test_regular_makes_one_choice_across_each_twin_group` sees Gary Junior in both.

**7. The bar of the row.**

The proof run, after the last tuning change:
```
$ python3 scripts/ladder.py run --game cats --a regular --b random --pairs 200 --out <scratch>/regular_vs_random.json
cats: regular against random, 200 pairs, run seed 1, caps 14 turns and 41 decisions
paired share of regular: 0.927, 95% interval [0.902, 0.951] over 200 pairs
games of regular: 370 won, 28 lost, 2 drawn (2 at draw), 0 errors
per deck, regular's paired share (one-sided sign test that it is worse; Holm at 0.05):
  Couch Empire                       0.930  pairs   64  above   56  below    1  p 1
  Naptime Tyrants                    0.922  pairs   64  above   54  below    0  p 1
  Snack Rush                         0.917  pairs   63  above   53  below    0  p 1
  Shadow Cats                        0.929  pairs   60  above   52  below    0  p 1
  Greg's Diary                       0.957  pairs   58  above   53  below    0  p 1
  Naptime Denial                     0.927  pairs   58  above   50  below    0  p 1
ms per random call: p50 0.007, p95 0.021 over 4675 calls
ms per regular call: p50 0.041, p95 0.283 over 5684 calls
cpu per game: 2.91 ms (1.16 s in all)
```
Exit 0. The load average was 13.8 before and after.

- **Share: 0.927 [0.902, 0.951], below the 0.95 bar.** The bar is not lowered.
- No deck is flagged. Every served card is played by Regular at least 16 times.
- The run was made twice. The first proof run, at `631be757d` before `FORCED_RISK` existed, gave **0.914 [0.885, 0.940]**: 365 won, 34 lost, 1 drawn, 0 errors, p50 0.043 ms (`<scratch>/proof7.first.out`).
  - I then tuned `FORCED_RISK` on seeds 101-110 only and ran seed 1 once more.
  - The term came from the Snack overflow seen in the seed-108 and seed-104 traces before the first proof run.
- **Every blunder position passed** (proof 2 and `test_regular_passes_every_blunder_position`).
- **Median decision: 0.041 ms, under 0.05.**
  - The bench's timing is the meter around `bot.decide`. It includes building the canonical world and the returned action, and nothing of `apply`.
- **Per decision kind**, measured directly over the same 400 games (`<scratch>/proof7_kinds.py`, which times `decide` with `perf_counter` outside the meter). The load average was 13.8.

| Decision | n | p50 µs | p95 µs |
|---|---:|---:|---:|
| all | 5,684 | 39.8 | 281.5 |
| main (Pounce) | 1,616 | 32.2 | 65.9 |
| respond (Counter) | 1,605 | 27.3 | 65.1 |
| choice (claim) | 2,084 | 197.8 | 309.6 |
| one action (returns at once) | 379 | 1.6 | 1.7 |

  Claims are slow: about 2.5 `apply` calls and 3 to 5 `score` calls each. They are 37% of the calls, all above the median. The p95 is the claims, plus the first decision of each pair of lists, which builds its rows (measured 2.2 ms at p50 over the 36 pairings; 72 builds per run).
- `cats_core.apply` over the run, every step, the policy's claim probes included: p50 21.2 µs, p95 37.5 µs.
  - At a claim: 26.2 and 38.7.
  - At a Counter: 19.4 and 37.2.
  - At a Pounce: 9.5 and 12.8.

**Why the share misses, with ten lost games.** The proof run lost 28 games and drew 2.

- On the tuning seeds, losses are close: of the 60, 32 were by 3 points or fewer, 3 of them ties lost on Attention. In lost games Regular made 3.3 free claims against 5.4 in won games; the losses came from losing tricks.
- After `FORCED_RISK`, forced claims into lost points fell to 0.08 per lost game, from 0.33 (`<scratch>/events_stats.py`).
- The brief writer measured 0.935 even for a Pounce that read the hidden hand. A one-ply policy on these rules sits near 0.92-0.94.
- The next gain is search, which is CATS-7's.

The ten lost games are the run's first ten losses (`<scratch>/lost_games.py`, trace in `<scratch>/lost_games.out`):

1. **Snack Rush vs Shadow Cats; Regular p2 (Shadow Cats), 16-27.** The deal: an opening hand of A Single Crumb, Aggressive Loafing, One-Tooth Eduardo, Pillow Princess and Midnight Pancake. Random's Snack Rush won two forced Snack claims at +8 (Princess Mayhem the Third), and Regular won 4 tricks to 5.
2. **Naptime Denial vs Snack Rush; Regular p1 (Denial), 22-26.** The deal and the deck. Gary makes Denial's Sneaky cards play printed, so The Shadow Loaf (1) and Whispertoes (2) lost to a Snack 3 and The Yowling Stranger. Random took two +8 Snack claims.
3. **Denial mirror; Regular p2, 17-20.** The deal: the opening hand held only 0s and 1s (Sitting In The Box, Mittens, Tuna Can, The 3 a.m. Zoomies, A Single Crumb). It lost rounds 1, 3 and 5. In round 5, Sitting In The Box won on a 0-0 hand tie, which goes to the Counter.
4. **Couch Empire mirror; Regular p1, 14-22.** The deal: two Trinkets in the first hand and a third later, thrown as forfeits in rounds 5, 6 and 9. Its round-8 Bartholomew Pounce was beaten by 3 of 23 unseen copies, the other Bartholomew among them, and random held it.
5. **Couch Empire mirror; Regular p2, 18-20.** Luck. The round-9 Bartholomew Pounce was beaten by 3 of 22 unseen copies, and random held one, the other Bartholomew. Before that it lost a Velvet tie.
6. **Naptime Tyrants mirror; Regular p1, 18-27.** The deal: a hand of 4s and 5s (Mittens, Crumpet, Sir Reginald Loafington II, Cinnamon Bun) lost rounds 2 to 5 to 6, 9, 7 and 7.
7. **Shadow Cats vs Naptime Tyrants; Regular p2 (Tyrants), 20-20, lost on Attention.** A weak hand; the round-1 Biscuit Pounce lost to The 3 a.m. Zoomies. A choice the policy got wrong, in a small way: it never values Attention, which broke this tie.
8. **Greg's Diary vs Couch Empire; Regular p2 (Couch), 19-20.** Close. Greg's Commander drew random a card every round it was behind. Regular's throwaways (Window Perch, The Cardboard Box) gave single-card claims.
9. **Greg's Diary vs Snack Rush; Regular p1 (Greg), 15-19.** The policy's limit. It filled its Snack to 4 in round 2 with no Snack in hand, then drew The Whole Roast Chicken and Catnip Mouse. In round 8 those were its only cards, so a forfeit win was forced into Snack for −7. `FORCED_RISK` sees only the hand at the claim.
10. **Naptime Denial vs Couch Empire; Regular p1 (Denial), 18-23.** The deal. It lost a Duchess Velvet tie, Mittens to Pomf, and its round-8 Brigadier Pounce to Maximum Carnage (beaten by 4 of 23 unseen copies).

**The tuning runs** (`<scratch>/tune.py`): seeds 101 to 110, 50 pairs each, 1,000 games per line. Run seed 1 was never used.

| Policy | Mean share |
|---|---:|
| First full build | 0.9215 |
| `THROWAWAY` 0.35 / 0.4 / 0.45 / 0.55 / 0.6 / 0.7 / 1.0 | 0.917 / 0.9205 / 0.9185 / 0.9205 / 0.9065 / 0.9075 / 0.8945 |
| `DRAW_VALUE` 0 / 0.5 / 2 | 0.912 / 0.919 / 0.9165 |
| `LATER_CLAIM_CHANCE` 0.35 / 0.65 | 0.9225 / 0.916 |
| One-card claims read their rows from the state after them (a fix) | 0.924 |
| A Counter win that scores 0 ranked after scoring wins | 0.925 |
| `FORCED_RISK` 0.25 / 0.5 / 0.75 / 1.0 | 0.939 / 0.938 / 0.937 / 0.936 |
| With `FORCED_RISK` 0.5: `THROWAWAY` 0.45 / 0.55, `DRAW_VALUE` 0.5 / 1.5, `LATER_CLAIM_CHANCE` 0.6 | 0.9295 / 0.939 / 0.937 / 0.936 / 0.9375 |

The final policy's seeds 101-110 are 0.915, 0.930, 0.940, 0.920, 0.960, 0.935, 0.950, 0.915, 0.940 and 0.975: mean 0.938, 936 won, 60 lost, 4 drawn. Constant changes moved less than 1,000 games' noise. I kept the round values.

**8. Lint.**
```
$ ruff check --select F --output-format concise <every .py file this unit changed>
All checks passed!
```

**9. `ci_quick.sh cats`.**
```
$ scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 cats
461 passed in 9.65s
==> Frontend unchanged — skipping vitest and the build.
ci_quick: cats passed.
```
Exit 0, with no escalation.

**10. The server imports.** `python3 -c "import src.server.main"` exited 0.

**11. suite_diff.** See "suite_diff" below: 78 new ids, all passed, and 1 changed id that is timing-flaky and not caused by this unit.

**Recordings.** `tests/server/test_client_state_snapshots.py` on this machine gave `14 passed in 30.75s` at the head and `14 passed in 30.47s` at the base checkout (`hd-bots`, `360f486bf`). `tests/test_build_yard.py` reads nothing this unit changed, so it was not rerun.

## suite_diff

The whole suite ran once at `b415fe336` (the last code commit) on the coordinator's Linux suite box, through its `remote_suite.sh`, as the base files were made:

```
$ SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <worktree> <scratch> after
pytest exit 1
direct files 17
(after.pytest.log: 254 failed, 15689 passed, 216 skipped, 162 xfailed, 50 warnings in 1058.02s)
$ python3 <scratch>/hd/base4/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt
NEW      tests.ai.cats.test_bot::test_a_claim_keeps_the_own_snack_below_4_while_the_hand_holds_own_snacks: passed
... (78 NEW lines, every one an id in tests.ai.cats, every one passed)
CHANGED  tests.test_scp_actions::test_fork_is_independent_and_cheap: passed -> failure
16243 base ids, 16321 after, 79 differences
```

No test file was deleted, so there is no `--deleted`. The direct-run files report no difference.

- **78 NEW ids:** this unit's new tests (listed under "Test ids"), all passed. Every NEW id is under `tests.ai.cats`.
- **1 CHANGED id: `tests.test_scp_actions::test_fork_is_independent_and_cheap`**, passed at the base and failed on the box at the head. This is a wall-clock check, not this unit's change.
  - It failed on its own timing bound: `assert 17.360292840749025 <= 15` ("SCP fork ms (median of 5): {4: 16.94, 8: 17.36, 12: 20.19}"), on the box at `nice 19`.
  - This unit changed no SCP file and nothing under `src/ai/core` (`git diff --stat 360f486bf..HEAD -- src/engine/scp* src/ai/scp src/ai/core tests/test_scp_actions.py` prints nothing).
  - Rerun twice on this machine at the head and twice at the base checkout: `1 passed` in all four runs (0.83 s, 0.65 s at the head; 0.70 s, 0.66 s at the base).
  - I list it as flaky on timing under the box's load. It does not count.

## The puzzle results

- **Blunder positions:** all 9 pass, and the twin rule holds (Gary Junior in both).
- **`play_well` positions:** all 12 pass. Regular chose Biscuit, Sergeant Snuggles, The 3 a.m. Zoomies, The Magnificent Bartholomew, The Brigadier, Lord Tufts, Gary Junior, Whispertoes, Whispertoes, The Brigadier, Territory and Crumpet. That is 100%; CATS-7's bar is 90%. None fails.
- **Step 4:** every position holds under the core's rules (proof 3). No position changed, and `puzzles.yaml` is untouched.

## Test ids

**Added: 78 ids**, all passing.

- `tests/ai/cats/test_port.py`, 16:
  - `test_decide_trick_names_every_trick_as_apply_resolves_it` (step 1: every trick of 100 seeded games, the whole tuple, every rule met);
  - `test_decide_trick_reads_only_its_numbers`;
  - `test_decide_trick_reads_only_which_seat_has_more_pile_cards_and_more_cards_in_hand`;
  - `test_a_new_game_waits_on_p2s_pounce_and_lists_its_hand_in_order`;
  - `test_the_counter_is_respond_and_each_play_is_a_chance`;
  - `test_a_claim_lists_every_pile_with_the_cores_reason_on_each_it_does_not_offer`;
  - `test_apply_refuses_a_disabled_action_with_its_reason_and_keeps_the_state_object`;
  - `test_apply_takes_an_enabled_action_and_names_the_events`;
  - `test_actions_are_hashable_json_and_stable_across_two_builds`;
  - `test_the_view_names_no_card_the_seat_cannot_see`;
  - `test_two_states_that_differ_only_in_hidden_cards_give_one_view`;
  - `test_facts_are_the_cores_json`;
  - `test_outcome_on_a_finished_game_matches_the_core`;
  - `test_known_lists_are_each_seats_deck_by_name`;
  - `test_a_seeded_game_through_the_port_replays_step_for_step_across_hash_seeds`;
  - `test_state_digest_reads_the_facts`.
- `tests/ai/cats/test_fork.py`, 4:
  - `test_a_fork_after_8_decisions_shares_no_mutable_object_with_the_original`;
  - `test_stepping_a_fork_two_rounds_leaves_the_original`;
  - `test_the_pickle_names_only_the_core_the_cats_bot_package_and_the_standard_library`;
  - `test_fork_round_trip_time_at_rounds_2_4_and_8`.
- `tests/ai/cats/test_redeal.py`, 6:
  - `test_redeals_match_the_true_libraries_and_random_steps_no_more_often_than_chance[0]` and `[1]`;
  - `test_two_true_states_with_one_view_deal_the_same_world[0]` and `[1]`;
  - `test_two_orders_of_same_named_hidden_cards_deal_identical_worlds`;
  - `test_a_redeal_moves_no_card_the_seat_can_see_and_keeps_every_zone_size`.
- `tests/ai/cats/test_bot.py`, 15:
  - `test_every_choice_is_legal_over_50_games_in_either_seat[p1]` and `[p2]`;
  - `test_the_same_seed_gives_the_same_choices`;
  - `test_an_unknown_difficulty_is_refused`;
  - `test_two_true_states_with_one_view_get_one_choice`;
  - `test_counter_with_the_cheapest_card_that_wins`;
  - `test_counter_ties_under_sleek_with_the_matching_value`;
  - `test_a_lost_trick_throws_the_cheapest_card_and_one_that_draws_on_its_loss_among_equals`;
  - `test_a_low_scrappy_pounce_once_the_zeros_are_gone`;
  - `test_never_a_pounce_that_the_own_snack_at_4_would_force`;
  - `test_bartholomew_is_claimed_into_nap`;
  - `test_a_first_free_claim_goes_to_snack`;
  - `test_nap_when_snack_is_at_4`;
  - `test_territorys_third_claim_pays_seven`;
  - `test_a_claim_keeps_the_own_snack_below_4_while_the_hand_holds_own_snacks`. This one fails with `FORCED_RISK` set to 0.
- `tests/ai/cats/test_registry.py`, 3:
  - `test_the_bench_loads_the_cats_registry`;
  - `test_pairings_are_the_36_ordered_pairs_of_the_served_decks`;
  - `test_ten_pairs_of_regular_against_random_have_no_error_and_replay_exactly`.
- `tests/ai/cats/test_puzzles.py`, 34: listed under proof 2.

**Changed outcome or name:** none. The 144 existing puzzle ids keep their names and pass. They now run on the core loader, so the same checks judge positions built on the core.

## What this brief asked that I did not do

- **The bar of 0.95 against random-legal is not met:** 0.927 [0.902, 0.951] on run seed 1, and 0.914 on the first proof run. The numbers, per-deck table and ten lost games are above. The coordinator decides.
- **The fork test against a live server session** (PLAN §1.3) is not written, as the brief's "Scope" says. The server holds a bare `CatsState` until CATS-10, so CATS-10 adds it.
- **The `legacy` and `hard` rungs** are CATS-7's.
- **A failing-at-the-base run for item 8's regression test** was not made by reversing source. The loader is a test file, and the base loader cannot build a core state. The brief's own demonstration (the shuffle removed in my file) is above, and so is Bartholomew's draw at the base (+1) and at the head (+2).

## Breaks for others

- **CATS-7, the port and the core:**
  - a fork costs about 0.20 ms (fork and redeal 0.24 ms);
  - `apply` costs p50 21 µs and p95 38 µs per step;
  - a Regular decision costs p50 32 µs (Pounce), 27 µs (Counter) and 198 µs (claim, about 2.5 `apply` calls inside).

  A whole Regular rollout of about 26 steps therefore costs about 2 ms. That is an estimate from these medians, not measured. So 32 worlds of rollouts per decision will not fit in 50 ms without a cheaper rollout policy for claims, for example immediate points only. `canonical()` costs about 7 µs. A world from `fork_for_seat` is already dealt, so a rollout can call `plans.choose` on its state directly. The first decision of a pair of lists builds its rows once (2.2 ms).
- **CATS-7:** the plans read `cats_core._printed` through `port.printed`. That is a private core function, because step 1 allowed one public name. Whoever owns `cats_core.py` next may make it public.
- **The core reads as wrong in two places once a bot plays it** (for CATS-10's retune, or whoever owns the rules):
  - A draw into an empty hand at the round's end stops the 5-card refill. Rule 7 runs the round-end effects before refilling.
    - Pillow Princess ("after each round, draw a card if behind") in a pile leaves a behind seat with a 1-card hand every round. Seen in tuning seed 104: a seat played single cards for rounds 6 to 9.
    - The same happens when the last card's on-win, on-lose or on-enter draw fires, and with Cinnamon Bun's round-end draw.
  - Gary the One-Eyed Tabby (`SneakyPrinted`) is the Commander of Shadow Cats and Naptime Denial, whose Sneaky bluffs are their strong Pounces. Under him, Whispertoes plays as 2 and The Shadow Loaf as 1. Shadow Cats was Regular's weakest deck on the tuning seeds before the last tuning change (21 of 140 games not won). In the proof run it scored 0.929, with Snack Rush lowest at 0.917.
- **CATS-10, the server:** to seat Regular, the server needs a `CatsGame` (or must wrap its bare `CatsState` in one) and must apply the bot's `Action` through `CatsPort.apply`. The bot needs nothing else. CATS-10 adds the live-session fork test.
- **CATS-5 / CATS-10:** the puzzle loader and test import no `src.engine.cats`, `src.engine.game`, `src.engine.types` or `src.server` directly. Importing `src.engine.cats_core` still loads `src/engine/__init__.py`, and `CATS_DECKS` loads the card files, which import `src.engine.cats` until CATS-5 changes them.
