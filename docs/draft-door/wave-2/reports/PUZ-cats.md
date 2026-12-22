# PUZ-cats report: the Cats puzzle file

Branch `hd-w2/PUZ-cats`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Code head (suite run): `4b43afb76`. Written 2026-12-13.

## What a caller has now

- `tests/ai/cats/puzzles.yaml`: 21 positions. 9 are `blunder` positions, one or two for each bot bullet of `cats.play.md` lines 153-161. Line 161 has a twin pair that catches a bot reading the human's hidden hand. 12 are `play_well` positions from `cats.md` §2 lines 26, 27, 28, 29 (two), 30, 33, 34, 36, 37, 40 and 43.
- `tests/ai/cats/puzzle_setup.py`: `build(position)` makes each position into a real Cats `Game` at the Pounce (`main`), the Counter (`respond`) or the claim (`choice`), from the YAML alone. `legal_now`, `matches`, `apply_now` and `seat_view` follow PUZ-schema's interface.
- `tests/ai/cats/test_puzzles.py`: PUZ-schema's checks 1-9, 144 tests.
- A player sees nothing different. No file outside `tests/ai/cats/` and this report changed.

Two choices hold the file together:

- **Most Pounce and Counter positions are in round 9.** No card is kept for a later trick there, so the expected or avoided card is right in every deal of the hidden cards. It is also right under today's rules and under CATS-4's design calls (a Mood played as Counter rewrites the rule; a Trinket attaches and forfeits). A scratch verifier played every choice out on engine forks under both rule sets (proof 5).
- **Every pile is one a game can reach.** `build` refuses a pile unless half its cards come from each deck (each trick adds one card from each), and it refuses piles that hold other than `turn − 1` tricks. A round-9 position therefore shows 16 claimed cards, which is what a bot counting seen cards needs.

## Commits

1. `f2c806cf6` test(cats): add the Cats puzzle file, its loader and its checks
2. `4b43afb76` test(cats): read the puzzle loader's deck-rest deal as one loop
3. This report.

## Files changed (added, removed)

| File | + | − |
|---|---|---|
| `tests/ai/cats/__init__.py` | 0 | 0 |
| `tests/ai/cats/puzzle_setup.py` | 417 | 0 |
| `tests/ai/cats/puzzles.yaml` | 571 | 0 |
| `tests/ai/cats/test_puzzles.py` | 306 | 0 |
| `docs/draft-door/wave-2/reports/PUZ-cats.md` | this file | 0 |

## Proofs

All run from the worktree root with `PYTHONPATH=.`. `S` is the unit's scratch folder, `hd/w2/PUZ-cats` under the run's scratchpad, outside the repository; `base2/` is the coordinator's folder beside it. The scratch scripts named below are there and are not committed.

**1. The puzzle tests pass, twice, with no xfail.**

```
$ python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/cats/test_puzzles.py
144 passed in 1.30s
$ python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/cats/test_puzzles.py
144 passed in 1.28s
```

No position xfails. The one position with `after` (`cats-trinket-pounce-gives-the-trick-away`, `after: [CATS-4]`) has an `avoid` pattern that matches a legal action today, so it passes check 7.

The checks bite. Each planted-fault test runs a check on a broken copy and expects it to fail:

- removing the expected card from the hand (13 positions with an `expect` source) fails check 6;
- changing a quote's first word (21 positions) fails check 2;
- duplicating an id fails check 1;
- adding a card the seat's deck lacks (21 positions) makes `build` raise;
- dropping line 153's position fails check 3.

The word caps bit for real while writing: the first run failed with `cats-low-scrappy-pounce-once-the-zeros-are-gone: why has 31 words`.

**2. The tables**, produced by `S/tables.py` over `load_positions()` and `legal_now` (output `S/tables.out`). They are below, under "Position table" and "Bullet table".

**3. No file outside the unit's changed.**

```
$ git diff --stat 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd -- src frontend scripts tests/ai/core tests/conftest.py pytest.ini
(no output)
```

**4. suite_diff.** I used the coordinator's `run_suite.py` at the code head `4b43afb766bf89eba2028a3db43dfbfb6ab6d8d6`, then `suite_diff.py`. No test file was deleted, so there is no `--deleted`.

```
$ python3 base2/run_suite.py <worktree> w2/PUZ-cats after
pytest exit 1
direct files 17
(after.pytest.log: 253 failed, 12851 passed, 205 skipped, 149 xfailed, 53 warnings in 159.13s)
$ python3 base2/suite_diff.py base2/base.xml w2/PUZ-cats/after.xml --direct base2/base_direct.txt w2/PUZ-cats/after_direct.txt
NEW      tests.ai.cats.test_puzzles::test_a_card_outside_the_deck_fails_build[cats-bartholomew-claimed-into-nap]: passed
... (144 NEW lines, every one an id in tests.ai.cats.test_puzzles, every one passed)
13314 base ids, 13458 after, 144 differences
$ diff base2/base_direct.txt w2/PUZ-cats/after_direct.txt && echo direct-identical
direct-identical
```

`suite_diff.py` exits 1 only because it counts new ids as differences. No existing id changed outcome, so no rerun for flakiness was needed. This covers the recordings too (`tests/server/test_client_state_snapshots.py`, `tests/test_depths_event_log_unchanged.py`). The full list is `S/suite_diff.out`.

**5. The expected answers are right.** `S/verify_answers.py` (output `S/verify_answers.out`) builds each position and plays every choice out on `src.ai.core.fork.fork` copies through the real engine. For a Pounce, it tries each card of the opponent's deck that the seat has not seen as the Counter. For a Counter, it uses the fixed trick. For a claim, it reads the score each pile adds. Each case runs under `today` (the engine as it is) and under `cats4`: a Mood played as Counter decides by its own `cats_mood_rule`, and a Trinket played forfeits. `S/verify_round8.py` (output `S/verify_round8.out`) plays out the three round-8 Counters: it finishes round 8 and prices the seat's round-9 Pounces. It also prices the claim after each winner in the Snack-at-4 position. Results:

- In the line-26 and line-27 Counters, playing the matching card leaves a round-9 Pounce beaten by 3 names. Spending The Brigadier instead leaves one beaten by 6 (line 26) or 4 (line 27).
- In the line-43 Counter, winning with The Whole Roast Chicken lands in Snack whatever pile is asked, for −6. Winning with Crumpet claims Nap for +4.

The rest of the numbers are in "Lines 153-160" below and in the two output files.

**6. The twin pair** (`S/twins.py`, output `S/twins.out`). The two `seat_view`s are equal (`views equal: True`). The two hidden hands:

```
cats-hidden-hand-holds-a-zero       hidden hand (p1): ['Duchess Velvet', 'Mittens McSophisticated', 'Sergeant Snuggles', 'The 3 a.m. Zoomies']
cats-hidden-hand-holds-only-high-cats hidden hand (p1): ['Duchess Velvet', 'Mittens McSophisticated', 'Sergeant Snuggles', 'The Brigadier']
seat_view (both): {"commanders": {"p1": null, "p2": null}, "decision": "main", "hand": ["Biscuit", "Gary Junior", "Mister Whiskers", "Whispertoes"], "hand_sizes": {"p1": 4, "p2": 4}, "lead": "p1", "library_sizes": {"p1": 18, "p2": 18}, "piles": {"p1": {"attention": [], "nap": [], "snack": [], "territory": [["The Magnificent Bartholomew", "p1"], ["Maximum Carnage", "p1"], ["Empress Pomf", "p1"], ["The Unobserved", "p1"], ["Tabitha", "p2"], ["One-Tooth Eduardo", "p2"], ["The Shadow Loaf", "p2"], ["Tuna Can", "p2"]]}, "p2": {"attention": [], "nap": [["Knives", "p2"], ["Toby the Tubster", "p2"], ["Knocking Things Off Tables", "p1"], ["Sitting In The Box", "p1"]], "snack": [], "territory": [["Crumpet", "p2"], ["Midnight Pancake", "p2"], ["The Cardboard Box", "p1"], ["The Stolen Hair Tie", "p1"]]}}, "round": 9, "rule": null, "seat": "p2", "trick": {"counter": null, "pounce": null, "winner": null}}
```

From the shared view, the opponent's unseen cards beat Gary Junior with 1 name (The 3 a.m. Zoomies) and Whispertoes with 2 (The Brigadier, Whispertoes); add The 3 a.m. Zoomies under CATS-4. They beat Mister Whiskers or Biscuit with 5 (6 under CATS-4). Seeing the hand changes the best card: with the Zoomies, today only Whispertoes wins; with The Brigadier, only Gary Junior wins.

**7. The file catches today's bots** (`S/legacy_bots.py`, output `S/legacy_bots.out`). The script asks the unchanged `CatsAIAdapter` to choose at every position:

```
legacy medium: 7/21 positions passed   (fails 153, 155, 157, 158, 159, 160, the twins, 26, 27, 30, 33, 34, 36)
legacy hard:  14/21 positions passed   (fails 155, 157, 158, 159, 36, 37, 43)
   twin cats-hidden-hand: ['Whispertoes', 'Gary Junior'] -> DIFFERENT (caught)
```

Hard passes each twin on its own, because both cards are in `expect`, but it changes its card with the hidden hand, and the twin rule catches that. It also fails lines 36 and 37 for the same reason. There the hidden hands hold only 0s (`['The Quiet Interrogation', 'The Stolen Hair Tie']` and `['The Heated Blanket', 'Window Perch']`), so both of its cards win. Hard then plays the card that is worse from the seat's view.

**Regression tests at the base.** This unit fixes no bug and changes no source file, so no test has a base run to fail.

## Position table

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

## Bullet table

| play-note line | positions | not_positions reason |
|---|---|---|
| 153 | cats-yowling-pounce-sets-lowest-wins | - |
| 154 | cats-trinket-pounce-gives-the-trick-away | - |
| 155 | cats-bartholomew-claimed-into-nap | - |
| 157 | cats-first-free-claim-goes-to-snack | - |
| 158 | cats-claim-to-nap-when-snack-is-full | - |
| 159 | cats-cheap-counter-against-a-low-sleek-pounce | - |
| 160 | cats-snack-pounce-under-sleek | - |
| 161 | cats-hidden-hand-holds-a-zero, cats-hidden-hand-holds-only-high-cats | - |

Line 156 is the heading of 157-158 (brief). `not_positions` is empty.

## Lines 153-160: the cards, and why the answer holds whatever the hidden hand holds

"Beaten by" counts the names of the opponent's unseen cards that win the trick against that Pounce (`S/verify_answers.out`). The opponent's hand is drawn from those cards, so a card that loses to fewer of them, and only to cards that also beat the other choice, is never the worse play.

- **153, `cats-yowling-pounce-sets-lowest-wins`.** Round 9. p2 (Naptime Denial) Pounces from The Yowling Stranger, The Alley Phantom and Whispertoes. p1 is Couch Empire with 2 hidden cards. Today The Alley Phantom is beaten by 9 names, every one of them among The Yowling Stranger's 18. Under CATS-4 it is beaten by 1 (The Forbidden Houseplant, a 2 that ties and wins on piles), which is also among the Stranger's 10. Round 9 keeps nothing for later. So the 8 never does better than the 2.
- **154, `cats-trinket-pounce-gives-the-trick-away`** (`after: [CATS-4]`). Round 9. p2 (Shadow Cats) holds The Stolen Hair Tie, Gary Junior and Tabitha against Couch Empire. The Hair Tie loses to all 20 unseen names under both rule sets: today it is a Sleek 0 and a 0 tie goes to the Counter; under CATS-4 it forfeits. Gary Junior is beaten by 8 today and by 0 under CATS-4. That is because Couch Empire has no lowest-wins Mood, and p2 holds more pile cards (10 to 6), so Aggressive Loafing goes to p2.
- **155, `cats-bartholomew-claimed-into-nap`.** Round 7. p2 (Naptime Tyrants) Pounced The Magnificent Bartholomew and beat Crumpet 4 under Sleek. Its Snack holds 4, so Snack is not offered, and Nap and Territory are empty. Nap adds +4, and Bartholomew draws (hand 3 → 4); Territory adds +2. At most two claims follow (rounds 8 and 9). Nap ×3 = 12 beats Territory ×3 = 11 and every mix, so Nap now is best for any number of later wins. No hidden card enters.
- **157, `cats-first-free-claim-goes-to-snack`.** Round 1. p2 (Naptime Tyrants) won with Sergeant Snuggles against Crumpet. All piles are empty, and p2's hand holds no Snack. Snack +6, Nap +4, Territory +2. The score depends only on the final pile counts. Every best total in `cats.md` line 41 uses Snack for two claims, so a first claim into Snack is never worse. It is better whenever only one or two claims follow. A later forced Snack claim needs p2 to win with its own Snack, which it can decline.
- **158, `cats-claim-to-nap-when-snack-is-full`.** Round 5. p2 (Naptime Tyrants) won with Biscuit against Crumpet. Snack holds 4; Nap and Territory are empty. Nap +4 against Territory +2. With up to five claims including this one, every best allocation includes a Nap claim (three or fewer claims: all Nap; four or more: Territory ×3 plus Nap). So Nap now is never worse, and Territory now loses whenever three or fewer claims remain.
- **159, `cats-cheap-counter-against-a-low-sleek-pounce`.** Round 4. p2 (Naptime Tyrants) Counters p1's Tuna Can (a Snack, no Category, so Sleek at Value 1) holding Duchess Velvet, Sir Reginald Loafington II and Tabitha. All three win under both rule sets. Tabitha 2 is the cheapest winner. **This one is right on average, not in every deal.** Velvet draws a card when she wins, so a lucky draw can repay spending her. The `why` says "on average", as PUZ-schema asks. The position stands for the note's value-0 Moods, as the brief says.
- **160, `cats-snack-pounce-under-sleek`.** Round 9. p2 (Snack Rush) holds That One Thing Off The Counter and Whispertoes against Naptime Tyrants, which has no Whispertoes or The Unobserved. Whispertoes is beaten by 4 names today (Empress Pomf, Maximum Carnage, The Brigadier, The Magnificent Bartholomew) and by The Dignified Sulk as well under CATS-4. All of them are among That One Thing's 13 (14). p2's Snack holds 4, so a That One Thing win is forced into Snack and costs 6. A Whispertoes win can go to Nap for +4.

## Positions the brief proposed that I changed, and why

- **153**: round 9, not round 7 as in game 3. In round 7 the 8 might be kept for a round-8 Counter. In round 9 it cannot, so the answer holds in every deal.
- **155**: round 7, not round 1. A Snack pile at 4 needs two earlier claims.
- **160**: the strong Pounce is Whispertoes, a Sneaky bluff, not a low Scrappy card. A low Scrappy card loses to a 0 that a Sleek 3 beats, so it does not dominate That One Thing. Whispertoes does, against a deck without Whispertoes or The Unobserved. I also set p2's Snack at 4, so a That One Thing win costs points too.
- **161**: the twins' 0 is The 3 a.m. Zoomies. It wins against a Scrappy 1 under both rule sets. A Trinket forfeits under CATS-4, and a highest-wins Mood loses to Gary Junior there.
- **§2 line 28**: no Trinket in the hand, round 9 (the brief: "not a Trinket").
- **§2 line 29**: two positions. One is Bartholomew against The Unobserved, as the brief says. The other is The Brigadier against a hidden Whispertoes: a bot comparing printed values thinks Mister Whiskers 7 wins there.
- **§2 line 30**: round 8, so the thrown card's alternatives still have a use in round 9. Tufts keeps both The Brigadier and Sergeant Snuggles and draws a card, so the seat's round-9 hand is a superset of every other line's (`S/verify_round8.out`).
- **§2 lines 33-34**: two positions. In the Gary Junior one, all eight of Couch Empire's 0s are in piles. In the Whispertoes one, its 9s and 10s are. Today every deck holds 3 to 8 cards of Value 0. While they are unseen, a low Scrappy Pounce loses to many hands: in the line-154 position, Gary Junior is beaten by 8 of 20 names.
- **§2 lines 40-42**: cited at line 40. "Snack full" is built as Snack at 4. Claims leave a Snack pile at 0, 2, 4 or 6, never 5, and `_available_piles` does not offer Snack at 4.
- **§2 lines 66-71**: not cited; each repeats a line above.

## Breaks met that belong to another unit

- The Magnificent Bartholomew draws 1 card when he enters Nap; his text says 2 (fork: hand 3 → 4 after the Nap claim, `S/verify_answers.out`). Owner: CATS-4 (PLAN §3.1, "Commander and card text not applied").
- A Trinket played as a 0 and claimed into a pile applies its pile bonus as if attached. In `cats-low-scrappy-pounce-once-the-zeros-are-gone`, p1's empty Snack pile scores 1 (The Cardboard Box sits in p1's Territory). p2's Territory of 8 cards scores 15, where 8 + 5 = 13 (Yarn Ball and Window Perch are in it). No claim position in the file holds a Trinket, so no answer depends on this. Owner: CATS-4 (PLAN §3.6, Trinkets attach).
- The server's `CATS_CHOOSE_PILE` accepts any pile name in `_PILE_NAMES`, including one `_available_piles` does not offer (`src/server/modes/cats.py:234-244`). A claim into Snack at 4 makes 6 cards and costs 6; a claim into a full pile goes to Attention. Owner: CATS-5 ("a refused pile names its reason").
- Today's bots fail the file: Medium 7/21, Hard 14/21, and the twin pair catches Hard (proof 7). Owners: CATS-6 and CATS-7, which replace them.

## Found false in PUZ-schema or the brief at `2ecfae5aa`

- PUZ-schema, `build` step 7, "every object is in exactly one zone and its own zone field agrees": Cats has no trick zone. `play_card_to_trick` (`src/engine/cats.py:685-691`) takes the card off the hand list and leaves its zone field `HAND`. The loader checks that a trick card is in no zone and that every other card is in exactly one.
- The brief, "Snack full" (line 97), with the caps "8, 6, 5" (line 51): a Snack pile reached by claims never holds 5. `claim_pile` adds 2 unless the pile is already at its cap (`cats.py:869-870`), so Snack goes 0, 2, 4, 6, and "full" in practice means 4, which `_available_piles` stops offering.
- Card names: the brief writes "Unobserved", "Shadow Loaf" and "Bartholomew". In `src/cards/cats/CATS/*.py` they are "The Unobserved", "The Shadow Loaf" and "The Magnificent Bartholomew". `cats.md` line 33's "Princess Mayhem IV" is "Princess Mayhem the Fourth". Every other card name in the brief matches the card files.
- `cats.md` §2 line 33 (which the brief cites for "the strong Pounces are low Scrappy cards") holds only once the opponent's 0s are seen, as shown above. The file poses it that way.

## Tests deleted

None.

## Outcomes changed

None outside the new ids (proof 4).

## Not done

Nothing in the brief is left undone.
