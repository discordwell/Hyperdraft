# CATS-9 report: the Cats wiki, its two-screen introduction, and the old rules documents deleted

Branch `hd-w6/CATS-9`, base `8ea9e5a8192226df999ba28d4fe82279396f83cb` (the run's prompt; the brief's
`910384974` differs from it only under `docs/draft-door`). Brief: `docs/draft-door/wave-6/CATS-9.md`.
Paths: `<scratch>` is this unit's scratch folder, `<base6>` the folder of the wave's base suite files,
`<worktrees>` the worktrees folder.

## What a player sees now

- `GET /api/wiki/cats` answers 200 (it answered 404 "No wiki for cats yet."), and `/draft/cats/wiki` shows the
  Cats manual (9 sections), a glossary of 49 terms, the 56 served cards (face, rules text, flavor, stats) and the
  six decks. Every number on it comes from the code.
- `?` and the Rules button on a Cats match show that wiki in the slide-over, with "Full wiki ↗"; the match is
  never left. The hand-written `rulesSheets/cats.md` is gone.
- Every glossary link the board draws lands on an entry with the sentence its tooltip shows (a test holds the
  two equal).
- The first Cats match in a browser opens a two-screen introduction over the board, with two cards of the
  person's hand drawn as the board draws them. Escape or Close shuts it; a **Basics** button beside Rules opens
  it again.
- `docs/cats_rulebook.{md,html,pdf}`, `docs/templates/cats_rulebook_build.py`, `docs/games/cats.md` and
  `docs/strategy/cats.md` are deleted; the two package docstrings that cited them name `src/wiki/cats.py` and
  `/draft/cats/wiki`. `/rulebook` makes no rulebook for a game with a wiki.

## Commits, in order

| Commit | Step | What |
|---|---|---|
| `f5cc33a78b5565d7613d89db14c04bd481651bc3` | 1-4 | `src/wiki/cats.py`, `tests/cards/cats/test_cats_cards_wiki.py`, the board's glossary corrected and extended, `CatsCardFace` exported |
| `aafea9b3b6ab1dc2364b6f5bd631484b15d90bf4` | 5 | `rulesSheets/cats.md` deleted, `RulesSheet.test.tsx`'s per-game case, `draft/cats.ts:22`'s comment |
| `99736d42540305440eb89ff75eb6d2d20a7edffa` | 6 | `CATS_INTRO`, the mount and Basics in `CatsGameView.tsx`, `draft/cats.test.tsx`, `CatsGameView.test.tsx` |
| `de0ae26dba0891e9381c295a9a2db7d32033e1a7` | 7 | the six documents deleted, the two docstrings, `/rulebook`'s rule |
| `76cd25f8738210a4fa9a019cda50804fe121bf90` | 4, 6 (fix) | the glossary table moves to `draft/cats.ts` (`CATS_GLOSSARY`), so the introduction does not pull the board into the entry chunk |
| (this report) | | `docs/draft-door/wave-6/reports/CATS-9.md` |

The first push of step 1-4's commit (`68224db14`) also carried the deletions of steps 5 and 7, which a
`git rm` had staged before it. I amended it to its three files and pushed the unit's own branch with
`--force-with-lease`; no other branch was touched.

## Files changed (lines added, removed)

| File | + | − |
|---|---|---|
| `src/wiki/cats.py` (new) | 393 | 0 |
| `tests/cards/cats/test_cats_cards_wiki.py` (new) | 188 | 0 |
| `frontend/src/draft/cats.ts` | 84 | 1 |
| `frontend/src/draft/cats.test.tsx` (new) | 124 | 0 |
| `frontend/src/pages/CatsGameView.tsx` | 61 | 18 |
| `frontend/src/pages/CatsGameView.test.tsx` (new) | 154 | 0 |
| `frontend/src/games/cats.tsx` | 25 | 46 |
| `frontend/src/components/lab/RulesSheet.test.tsx` | 10 | 5 |
| `src/cards/cats/__init__.py` | 3 | 2 |
| `src/cards/cats/CATS/__init__.py` | 3 | 2 |
| `.claude/commands/rulebook.md` | 2 | 0 |
| `frontend/src/data/rulesSheets/cats.md` (deleted) | 0 | 15 |
| `docs/cats_rulebook.md` (deleted) | 0 | 361 |
| `docs/cats_rulebook.html` (deleted) | 0 | 590 |
| `docs/cats_rulebook.pdf` (deleted, binary) | | |
| `docs/templates/cats_rulebook_build.py` (deleted; the folder is gone) | 0 | 529 |
| `docs/games/cats.md` (deleted) | 0 | 221 |
| `docs/strategy/cats.md` (deleted) | 0 | 152 |
| `docs/draft-door/wave-6/reports/CATS-9.md` (new) | this file | 0 |

## The wiki as built (`src/wiki/cats.py`)

### The numbers, and where each comes from

| Slot | Value | Source |
|---|---|---|
| `ROUNDS` | 9 | `cats_core.ROUNDS` |
| `HAND_SIZE` | 5 | `cats_core.HAND_SIZE` |
| `TERRITORY_CAP`, `NAP_CAP`, `SNACK_CAP` | 8, 6, 5 | `cats_core.CAPS` |
| `TRINKETS_PER_PILE` | 2 | `cats_core.TRINKETS_PER_PILE` |
| `TERRITORY_PER_CARD` | 1 | measured: `score` of 1 filler card in Territory |
| `TERRITORY_BONUS_AT`, `TERRITORY_BONUS` | 6, 5 | measured: the first count from 1 to the cap that scores more than `TERRITORY_PER_CARD` a card, and the extra there |
| `NAP_PER_CARD` | 2 | measured: 1 card in Nap; every count to the cap checked linear |
| `SNACK_PER_CARD` | 3 | measured: 1 card in Snack |
| `SNACK_FULL_AT`, `SNACK_PER_CARD_FULL` | 5, 1 | measured: the first count from 1 to one past the cap (a forced claim takes Snack there) that scores less than 3 a card, and the rate from there |
| `MOOD_VALUE` | 0 | `spec_of(card).value` of every served Mood (one value, or the build refuses) |
| `DECK_SIZE` | 30 | the cards of each deck in `CATS_DECKS`, its Commander apart (one value, or the build refuses) |

Each measurement is `cats_core.score` on a position built with `cats_core.position`: Toby the Tubster (the card
tests' filler, no effect) in one pile, no Commander. `scoring()` also refuses a pile whose points no longer have
the shape the sentence states (`ScoringShapeError`), so a change of shape stops the page instead of printing a
false sentence (`test_a_territory_with_no_bonus_stops_the_page_rather_than_print_a_false_sentence`).

### The manual, whole, with each proof

1. **The goal and a round** (`goal`), proof `tests/test_cats_core.py::test_seat_0_leads_the_odd_rounds_and_the_non_lead_pounces_first`
   - Each player brings a deck of 30 cards and a Commander, and starts with 5 cards in hand. A game is 9 rounds. After the last round, the higher total wins.
   - One player leads the odd rounds and the other the even ones; against the bot, you lead the odd rounds. In each round, the player who does not lead plays a card first: the Pounce. The leader answers with a card: the Counter. Together they are the trick, and its winner claims them into one of their piles. Then the next round begins.
2. **The trick** (`trick`), proof `tests/test_cats_core.py::test_fluffy_tie_goes_to_fewer_pile_cards_then_to_the_counter`
   - The Pounce's Category sets the rule. Sleek: the higher Value wins. Fluffy: the higher Value wins, and on equal Values the player with fewer pile cards wins. Scrappy: the lower Value wins, and on equal Values the player with fewer pile cards wins. Sneaky: the higher Sneaky value wins; a card with no Sneaky value uses its Value.
   - A Pounce with no Category, a Mood or a Snack card, sets Sleek. A tie the rule leaves goes to the Counter. A Mood played as the Counter replaces the rule with its own; a Trinket forfeits the trick.
   - Pile cards are the cards in a player's Territory, Nap and Snack. A player is behind while they hold fewer pile cards than the other. The Sneaky value is printed on each card that has one, beside its Value.
3. **Claims and piles** (`claims`), proof `tests/test_cats_core.py::test_the_winners_own_snack_forces_the_claim_into_snack_in_the_same_apply`
   - Each player has the piles Territory, Nap, Snack and Attention. Territory holds 8 cards, Nap 6 and Snack 5; a card's effect can raise a cap. Attention has no cap.
   - The winner claims the trick's cards into one of Territory, Nap and Snack that has room for all of them. Attention takes a claim only when none of them has room.
   - A trick won with the winner's own Snack card is a forced claim. It goes to the winner's Snack while Snack holds fewer than 5 cards, even past its cap, and to Attention once it holds 5 or more. A Snack card that loses forces nothing.
   - When only one pile can take the claim, the claim is made at once, without asking.
4. **Scoring** (`scoring`), proof `tests/test_cats_core.py::test_pile_scores`
   - Territory scores 1 point a card, and 5 more once it holds 6 cards or more.
   - Nap scores 2 points a card.
   - Snack scores 3 points a card while it holds fewer than 5 cards, and 1 a card once it holds 5 or more.
   - A player's total is what those piles score, which card effects can raise, plus the points card effects give. Attention scores nothing: its cards and a player's Attention marks only break a tie of totals.
5. **Hands and the refill** (`hands`), proof `tests/test_cats_core.py::test_an_empty_hand_refills_to_5_as_the_trick_is_decided_while_the_other_hand_keeps_its_cards`
   - A hand refills as soon as a trick empties it. When the trick is decided, before any of its effects, each player with no card in hand draws 5. Every later draw that round adds to the new hand. At the end of the round, after its end-of-round effects, a hand that is still empty draws 5 again.
   - A player with no card at all loses the next trick, no card moves, and that round ends. A draw from an empty library first shuffles the player's discard into it; with both empty, nothing is drawn.
6. **Moods** (`moods`), proof `tests/test_cats_core.py::test_a_counter_mood_rewrites_the_tricks_rule`
   - A Mood's Value is 0, and it has no Category. Played as the Pounce, it sets Sleek, and its own rule does nothing.
   - Played as the Counter, a Mood replaces the trick's rule with the test printed after "As Counter", then with its second test on a tie, if it has one. A tie left over goes to the Counter, the Mood's player.
7. **Trinkets** (`trinkets`), proof `tests/test_cats_core.py::test_a_trinket_pounce_attaches_and_forfeits_and_the_counter_claims_its_card_alone`
   - A Trinket played is its player's card for the round. It attaches to the pile it names, at most 2 Trinkets to a pile; when that pile has no room, it goes to the discard.
   - Either way, its player forfeits the trick: the other player's card wins and is claimed alone. When both players play a Trinket, no one wins and nothing is claimed.
   - A Trinket's effects count only while it is attached. A Trinket card claimed into a pile is a plain card.
8. **Commanders and card effects** (`commanders`), proof `tests/test_cats_core.py::test_draw_at_round_start_if_behind`
   - Each deck has a Commander. It is never played and has no Value; its effect is always on for its player, from the first round to the last.
   - "When this wins" and "when this loses" act for the player who played the card, before the claim, the winning card's first. "When this enters" and "when claimed" act at the claim, for the player who claims the card, whoever played it. "In your piles" effects count for the pile's owner. A card in a hand does nothing.
9. **The end** (`end`), proof `tests/test_cats_core.py::test_after_round_9_equal_totals_go_to_more_attention_then_a_draw`
   - After round 9 the game ends. The higher total wins. On equal totals, the player with more Attention wins; otherwise neither player wins.
   - A player's Attention is the cards in their Attention pile plus their Attention marks.

Section 8 also states rule 16 of the core's docstring (where an effect acts), which the brief's list of sections
did not place; that is my call. "Draw" is a glossary term (the card effect), so the end says "neither player
wins", not "a draw", which the page would link to that term.

### The glossary: term, sentence, proof (`tests/test_cats_core.py::` unless named), icon key

| Term | Sentence | Proof | Icon |
|---|---|---|---|
| Value | The number most rules compare. | `test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter` | — |
| Sneaky value | The hidden number this card plays as under Sneaky. | `test_sneaky_hidden_values_decide_and_a_card_that_is_not_sneaky_uses_its_printed_value` | `sneaky-value` |
| Sleek | As the Pounce: the highest Value wins. | `test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter` | `sleek` |
| Fluffy | As the Pounce: the highest Value wins; a tie goes to fewer pile cards. | `test_fluffy_tie_goes_to_fewer_pile_cards_then_to_the_counter` | `fluffy` |
| Scrappy | As the Pounce: the lowest Value wins; a tie goes to fewer pile cards. | `test_scrappy_lowest_value_wins_with_fluffys_ties` | `scrappy` |
| Sneaky | As the Pounce: the highest Sneaky value wins; a card with none uses its Value. | `test_sneaky_hidden_values_decide_and_a_card_that_is_not_sneaky_uses_its_printed_value` | `sneaky` |
| Cat | A card with a Value and a Category. | `test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter` | — |
| Mood | A card of Value 0; played as the Counter, it sets the rule. (0 is `{MOOD_VALUE}`) | `test_a_counter_mood_rewrites_the_tricks_rule` | `mood` |
| Snack card | A card with a Value and no Category; a trick it wins for you goes to your Snack, or to Attention once Snack is full. | `test_the_winners_own_snack_forces_the_claim_into_snack_in_the_same_apply` | `snack-card` |
| Trinket | Played, it attaches to the pile it names, or goes to the discard when that pile has no room; either way it forfeits the trick. | `test_a_trinket_pounce_attaches_and_forfeits_and_the_counter_claims_its_card_alone` | `trinket` |
| Commander | Its effects are always on for its seat. | `test_draw_at_round_start_if_behind` | `commander` |
| Pounce | The card played first; its Category sets the rule. | `test_seat_0_leads_the_odd_rounds_and_the_non_lead_pounces_first` | — |
| Counter | The card played second, by the round's lead; a tie left goes to it. | `test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter` | — |
| Territory | 1 point a card, and 5 more at 6 cards or more. (slots) | `test_pile_scores` | `territory` |
| Nap | 2 points a card. (slot) | `test_nap_scores_2_a_card_with_no_separate_maximum` | `nap` |
| Snack | 3 points a card while it holds fewer than 5, else 1 a card. (slots) | `test_a_forced_claim_takes_snack_at_4_to_6_and_scores_it_at_1_a_card` | `snack` |
| Attention | Scores nothing; breaks a tie of totals, and takes a claim only when it can go nowhere else. | `test_no_room_anywhere_offers_only_attention_and_claims_it_at_once` | `attention` |
| Attention mark | Counts as one Attention. | `test_attention_mark_on_entering_a_pile` | — |
| Pile cards | The cards in your Territory, Nap and Snack. | `test_fluffy_tie_goes_to_fewer_pile_cards_then_to_the_counter` | — |
| Cards in hand | How many cards a seat holds. | `test_a_counter_mood_rewrites_the_tricks_rule` | — |
| Score | Your total: the three scoring piles and your bonus. | `test_pile_scores` | — |
| Bonus | Points gained from card effects. | `test_score_bonus_on_win_shares_the_sentence_with_a_draw` | — |
| Pile points | What this pile scores now. | `test_pile_scores` | — |
| Pile cap | How many cards this pile holds. | `test_a_pile_cap` | `pile-cap` |
| Trinket cap | How many Trinkets each of your piles holds. | `test_a_trinket_cap` | `trinket-cap` |
| Pile bonus | Points this pile scores beyond its own. | `test_a_pile_score_change_while_attached` | `pile-bonus` |
| Printed under Sneaky | Under Sneaky, your cards use their printed Value. | `test_under_sneaky_a_seat_can_use_printed_values` | `printed-under-sneaky` |
| Counter rule | Played as the Counter, this Mood decides the trick by its own test. | `test_a_counter_mood_rewrites_the_tricks_rule` | `counter-rule` |
| Forced claim | A win with your own Snack goes to your Snack pile, or to Attention once Snack is full. | `test_a_forced_claim_with_snack_full_goes_to_attention` | `forced-claim` |
| Claim points | What claiming the trick into this pile adds to your score. | `test_a_free_claim_with_two_piles_is_the_winners_choice` | — |
| On win | When this card wins its trick. | `test_draw_n_on_win` | `on-win` |
| On lose | When this card loses its trick. | `test_draw_on_lose` | `on-lose` |
| On enter | When this card is claimed into the pile shown. | `test_draw_n_on_entering_a_named_pile` | `on-enter` |
| When claimed | When this card is claimed into any pile. | `test_attention_mark_on_being_claimed_goes_to_the_claimer` | `when-claimed` |
| Round start | Before each round. | `test_draw_at_round_start_if_behind` | `round-start` |
| Round end | After each round, or after the rounds named. | `test_draw_at_the_end_of_named_rounds` | `round-end` |
| When full | When a claim fills the pile shown. | `test_draw_on_a_pile_reaching_its_cap` | `when-full` |
| Each claim | Whenever you claim a trick. | `test_attention_mark_on_each_claim` | `each-claim` |
| Game end | Counted in the final score while it holds. | `test_score_bonus_at_the_end_while_a_pile_is_full` | `game-end` |
| Draw | Draw this many cards. | `test_draw_n_on_win` | `draw` |
| Gain Attention | Gain this many Attention marks. | `test_attention_mark_on_entering_a_pile` | `gain-attention` |
| Gain points | Gain this many points. | `test_score_bonus_on_win_shares_the_sentence_with_a_draw` | `gain-points` |
| Peek | Look at the other seat's hand. | `test_peek_on_win_knows_the_other_hand_while_those_cards_stay_there` | `peek` |
| Category (new) | Sleek, Fluffy, Scrappy or Sneaky; the Pounce's sets the rule, and a Pounce with none sets Sleek. | `test_a_pounce_with_no_category_sets_sleek_and_a_mood_is_worth_0` | — |
| Pile (new) | Territory, Nap, Snack or Attention: where a claimed trick's cards go. | `test_a_free_claim_with_two_piles_is_the_winners_choice` | — |
| Claim (new) | The trick's winner puts its cards into one of their piles. | `test_a_free_claim_with_two_piles_is_the_winners_choice` | — |
| Trick (wiki only) | A round's Pounce and Counter; its winner claims them. | `test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter` | — |
| Behind (wiki only) | Holding fewer pile cards than the other player. | `test_draw_at_round_start_if_behind` | — |
| As Counter (wiki only) | When this Mood is played as the Counter, its own test decides the trick in place of the Pounce's Category. | `test_a_counter_mood_rewrites_the_tricks_rule` | — |

"Pile cards" was already in the board's glossary. A term's icon key is its slug, set where the board's face
draws a glyph for it (`CatFace`), so the wiki's face line links each icon to its entry.

**CATS-8's sentences I corrected, in both places** (the other 39 are kept word for word):
- Sneaky: "the hidden Sneaky values decide, the highest winning" said nothing of a card with no Sneaky value,
  which plays its printed Value (rule 3). Now "the highest Sneaky value wins; a card with none uses its Value."
- Snack card: "is claimed into your Snack pile" is false once Snack holds its cap: the forced claim goes to
  Attention (rule 6). Now it says so, and says what the card is (a Value and no Category).
- Trinket: "Attaches to one of your piles" is false when its pile already holds its Trinket cap: it goes to the
  discard (rule 11). Now it says so.
- Attention: "takes a claim only when no other pile has room" is false for a forced claim with Snack full, which
  goes to Attention while other piles have room (rule 6). Now "takes a claim only when it can go nowhere else",
  and it says Attention scores nothing.

**Added terms** (Category, Pile, Claim): the introduction marks every game term it says, and these three had no
entry. The board draws none of them yet.

### A card's face and stats

- `key`: `CardKey(module, name)`, the module that defines the card (`src.cards.cats.CATS.<file>`), as
  `served_payload` keys it; the keys and `text_sha` equal `served_payload()`'s (a test).
- `face.type_line`: Category and kind, as `served_payload` builds it ("Sleek Cat", "Mood", "Snack", "Trinket",
  "Commander"). `face.cost`: None.
- `face.stats`: Value and Sneaky value for a card that has them; none for a Commander.
- `face.icons`: the glyphs the board's face draws, by term slug, in the face's order, once each: the Category's
  (or the kind's), the Sneaky mask, a Trinket's pile, then each effect's (a trigger's when and do, a pile cap, a
  Trinket cap, a pile bonus, Printed under Sneaky, Counter rule). Duchess Velvet: `sleek`, `on-win`, `draw`.
- `stats`: Value (not on a Commander), Sneaky value (when it has one), Category (when it has one), Kind, and
  Attaches to (a Trinket's pile). Sunbeam: Value 0, Kind Trinket, Attaches to Nap.
- `rules_text`: `card.text`; `flavor`: `card.flavor`.

### Check 4, rendered text

Held by `tests/cards/cats/test_cats_cards_text.py::test_card_text_is_its_rendered_rules_and_its_flavor_is_apart`
(every card prints `render_text` of the effects the core runs) and the core's one test per effect kind in
`tests/test_cats_core.py` (`test_draw_n_on_win` to `test_peek_on_win_knows_the_other_hand_while_those_cards_stay_there`),
named in the module's docstring.

## The introduction as built

`CATS_INTRO` in `frontend/src/draft/cats.ts`, `terms` = `CATS_GLOSSARY` (the board's glossary, the same object):

- Screen 1, heading "A round": "Each round, a player opens with a card, the [[Pounce]]. Its [[Category]] sets
  the rule, such as highest [[Value]] wins. The other player answers with the [[Counter]]. The winner
  [[Claim|claims]] both cards into a [[Pile|pile]]. After the last round, the higher [[Score|score]] wins."
- Screen 2, heading "[[Pile|Piles]] and scoring": "[[Territory]], [[Nap]] and [[Snack]] earn points for the
  cards they hold, each at its own rate, up to its [[Pile cap|cap]]. Win with your own [[Snack card]] and both
  cards must go to your [[Snack]] until it is full. [[Attention]] earns nothing but breaks a tie of totals."

Word counts by the kit's counter, heading, text, faces and buttons included: screen 1 is 50 with the opening
hands of both corpus seeds (seed 0: Tabitha and The Brigadier; seed 3: Whispertoes and Lord Tufts), and at most
55 over every hand of the corpus (28 states; Duchess Velvet and That One Thing Off The Counter); screen 2 is 52.
No number, in digits or words (a test).

**Faces**: screen 1's `cards` are the first two distinct names of the person's hand when it opens (at the first
match, the opening hand), drawn with `CatsCardFace` (`games/cats.tsx`: `CatFace` at the hand size, with no action
and no Inspector) from the match's own payload. Nothing in the client copies a card's numbers. Any two served
names fit: the two longest give 11 words, so screen 1 stays at most 58.

**Mount**: `CatsGameView` calls `useFirstMatchIntro('cats')` and hands `CatsScreen` its `intro` (`open`, `show`,
`close`), an optional prop. `CatsScreen` mounts `IntroScreens` where CATS-8's comment was, above the board,
while `intro.open` and the game is not over; the wrapper of the board and its buttons is `inert` and
`aria-hidden` while it is open. Escape and Close call `close`.

**Reopen**: a **Basics** button beside Rules (one word), drawn whenever Rules is; without an `intro` it does
nothing. The corpus word gate counts it: outside the faces 31 at most (base 30), the screen 56 at most (base 55).

**The glossary's place** (a design call, on evidence): the brief has `CATS_INTRO.terms` be the board's
`GLOSSARY` in `games/cats.tsx`. Importing it there put the whole board into the entry chunk:
`draft/cats.ts` is read by `draft/index.ts`, which `engineMeta.ts` and `RulesSheet` load on every page. Built
(`vite build`, scratch config): base entry `index` chunk 183,915 bytes with the board in its own lazy `cats`
chunk (31,407); with the import, `index` 229,192 and no `cats` chunk. So the table moved to `draft/cats.ts` as
`CATS_GLOSSARY`, and `games/cats.tsx` reads it (`export const GLOSSARY = CATS_GLOSSARY`), drawing nothing
differently. Built again: `index` 186,190 (the glossary and the introduction's words), `cats` 29,207. The wiki
test reads the table there. Every later wiki unit copying this one should keep its glossary in
`draft/<game>.ts` for the same reason.

## Proofs

All at `76cd25f87` unless named; Python from the worktree root with `PYTHONPATH=.`, the client from `frontend/`
with `--config <scratch>/vitest.config.mts --minWorkers=1 --maxWorkers=2` (the config imports
`frontend/vitest.config.ts` and sets `cacheDir` to `<scratch>/vite-cache`).

1. **The wiki checks.** `python3 -m pytest -q -p no:cacheprovider tests/cards/cats tests/wiki` →
   `194 passed in 76.55s` (base, with the brief's step-0 set: `330 passed`). `test_cats_cards_wiki.py`: `11 passed`.
2. **The checks bite on Cats.** Each fault planted, run, then restored with `git checkout -- <file>`; `git status`
   clean after each.
   - A digit in a manual template (`A game is {ROUNDS} rounds.` → `A game is 9 rounds.`), the route test:
     `src.wiki.render.TemplateError: template 'goal.p1': a digit is written into the template; numbers come through slots: 'Each player brings a deck of {DECK_SIZE} cards and a Commander, and starts with {HAND_SIZE} cards in hand. A game is 9 rounds. After the last round, the higher total wins.'` → `1 failed`.
   - Duchess Velvet's card file (`Triggered(WIN, DRAW)` → `Triggered(WIN, DRAW, 2)`), the census:
     `Duchess Velvet (src.cards.cats.CATS.sleek_cats): tests/cards/cats/test_cats_cards_sleek.py::test_duchess_velvet_draws_when_it_wins was written for other text (its text_sha is 4250f549439b4c7c42a6a3dedace9f8ad4cd1482064430df4bd9169108e8a953; the printed text's is f497304fd5390aec2d024c3acae29f9f3b19ce50ebe12b42a710ff3b98e7e9f7)`,
     `… covers 'When this wins, draw a card.', which is not a sentence of its text`, `… no test covers 'When this wins, draw 2 cards.'` → `1 failed`.
   - The scoring section's proof renamed to `tests/test_cats_core.py::test_pile_scores_renamed`:
     `manual 'scoring': its proof tests/test_cats_core.py::test_pile_scores_renamed is not collected` → `1 failed`.
   - The board glossary's Nap sentence (`frontend/src/draft/cats.ts`) → `'2 points per card.'`:
     `'Nap': the board says '2 points per card.', the wiki 'Nap': '2 points a card.'` → `1 failed` (also run on
     `games/cats.tsx` before the table moved, same message).
3. **The page.** `python3 -c "from src.wiki import cats; p = cats.build(); print(len(p.cards), len(p.decks), len(p.glossary), [s.id for s in p.manual])"` →
   `56 6 49 ['goal', 'trick', 'claims', 'scoring', 'hands', 'moods', 'trinkets', 'commanders', 'end']`; the manual
   is above, whole. Route: `tests/cards/cats/test_cats_cards_wiki.py::test_the_server_answers_the_cats_wiki`
   (`TestClient(src.server.main.app)`: 200, validates as `WikiPayload`, 6 decks, equal to `build()`) passes; at the
   base, step 0: `/api/wiki/cats 404 {'detail': 'No wiki for cats yet.'}`.
4. **The introduction.** `npx vitest run src/draft/cats.test.tsx src/pages/CatsGameView.test.tsx` →
   `Test Files 2 passed (2)`, `Tests 9 passed (9)`, printing
   `Cats introduction, seed 0: screen 1 50 words with Tabitha and The Brigadier; screen 2 52`,
   `seed 3: screen 1 50 words with Whispertoes and Lord Tufts; screen 2 52`,
   `largest screen 1 over 28 hands: 55 words (Duchess Velvet and That One Thing Off The Counter)`.
5. **The slide-over and the board.** `npx vitest run src/components/lab src/draft src/pages src/games src/test/corpus/cats.test.tsx` →
   `Test Files 35 passed (35)`, `Tests 407 passed (407)` (base 33 files, 398 tests). The corpus line:
   `face 6 (seed 0 state 9, That One Thing Off The Counter), outside faces 31 (seed 0 state 1), screen 56 (seed 0 state 11), log line 8`;
   base: outside faces 30, screen 55. The largest outside-faces count with Basics is 31.
6. **The client.** Whole suite: `npx vitest run` → `Test Files 78 passed (78)`, `Tests 765 passed (765)`.
   `npx tsc --noEmit` → exit 0, no output. `npm run build -- --config <scratch>/vite.config.mts --outDir <scratch>/dist --emptyOutDir`
   → exit 0, `✓ built in 16.51s`. `<worktrees>/hd-bots/frontend/node_modules/.vite`: `deps` Dec 12 20:23:37,
   `vitest` Dec 12 16:51:32, before and after every run here.
7. **The deletions.** `git grep -n -e cats_rulebook -e "docs/games/cats\.md" -e "docs/strategy/cats\.md" -e "rulesSheets/cats" HEAD -- . ':!docs/draft-door' ':!docs/yard'`
   prints nothing (exit 1). At the base it prints exactly `docs/templates/cats_rulebook_build.py:1`, `:3`, `:17`,
   `:18`, `src/cards/cats/CATS/__init__.py:14`, `src/cards/cats/__init__.py:5`. `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py tests/test_doc_paths.py`
   → `4 passed`. Other callers searched (`.claude/`, `.codex/`, `scripts/`, `prompts/`, `src/server/`,
   `frontend/src/`): only `docs/strategy/<game>.md` patterns, none naming Cats; `src/server/strategy_doc.py` writes
   a stub for a mode with no strategy file, as the brief says.
8. **`ci_quick.sh cats`.** Not run whole (see "Not done"). `scripts/ci_quick.sh --base 8ea9e5a81 --plan cats` →
   `domain: cats` (no escalation), its 32 files, `frontend: vitest and build`. Its steps, run here: no untracked file
   under `src/`, `frontend/src/`, `tests/` or `scripts/`; `python3 -m pytest -q -p no:cacheprovider -m "not slow" <its 32 files>`
   → `531 passed in 377.89s` (at `de0ae26db`; `76cd25f87` changed `test_cats_cards_wiki.py`, rerun in proof 1);
   the frontend step's vitest and build are proof 6.
9. **The server imports.** `python3 -c "import src.server.main"` → exit 0.
10. **Lint.** `ruff check --select F --output-format concise src/wiki/cats.py tests/cards/cats/test_cats_cards_wiki.py src/cards/cats/__init__.py src/cards/cats/CATS/__init__.py`
    → `All checks passed!`.
11. **suite_diff.** At `76cd25f87`, on the suite box, with the label `CATS-9-after` (see "Not done"), its files copied to
    `<scratch>/after.xml` and `<scratch>/after_direct.txt`; then
    `python3 <base6>/suite_diff.py <base6>/base.xml <scratch>/after.xml --deleted --direct <base6>/base_direct.txt <scratch>/after_direct.txt`:
    ```
    CHANGED  tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists: passed -> failure
    NEW      tests.cards.cats.test_cats_cards_wiki::<each of the 11 ids above>: passed
    20522 base ids, 20533 after, 12 differences
    ```
    Exit 1, as the script does for any new id. pytest at the head: `250 failed, 19904 passed, 223 skipped, 156 xfailed`
    (base: `249 failed, 19894 passed, 223 skipped, 156 xfailed`). The 17 direct-run files exit as at the base
    (`diff base_direct.txt after_direct.txt` is empty).
    - The 11 new ids are this unit's, all passed.
    - `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists` is **flaky**, not this unit's: run
      twice at the base (`<worktrees>/hd-bots`, `8ea9e5a81`) → `1 passed`, `1 passed`; twice at the head → `1 passed`,
      `1 passed`. It failed once on the box at the head in 0.02 s (`assert False is True` on its first, always-passing
      repro): `_verify_fix` starts `python3 -m pytest` from `PATH` in a subprocess, and its quick `False` is that
      subprocess failing to run, which nothing this unit changed reaches (a guess at the cause: the box was running
      other units' suites at once).

**What must not change.** `python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py -k cats tests/play/test_walk_cats.py`
→ `12 passed, 14 deselected`: the Cats recording and corpus walks are unchanged. No recording was re-recorded.

**Regression tests fail at the base** (source reversed in this worktree with
`git diff 8ea9e5a81..HEAD -- <files> | git apply -R`, then restored; `git status` clean after each):
- `src/wiki/cats.py` and the client glossary reversed: `test_cats_cards_wiki.py` →
  `ImportError: cannot import name 'cats' from 'src.wiki'` (the route answered 404 at the base, step 0).
- The base board's glossary against the wiki: the four sentences above differ
  (`'Attention' board: 'Breaks a tie of totals; takes a claim only when no other pile has room.' | wiki: …`).
- The client's `games/cats.tsx`, `draft/cats.ts`, `CatsGameView.tsx` and `rulesSheets/cats.md` at the base:
  `RulesSheet.test.tsx` 2 failed (`holds a sheet for every game but Cats…`: `expected [] to deeply equal [ 'cats' ]`;
  `shows the Cats wiki…`: `Unable to find role="heading" and name "A round"`), `CatsGameView.test.tsx` 3 failed
  (no introduction), `draft/cats.test.tsx` 5 failed (`catsIntro is not a function`). At the head all pass.

## The fire census at the base

`nice -n 19 python3 scripts/ladder.py run --game cats --a hard --b hard --pairs 200 --run-seed 1 --out <scratch>/hard_hard.base.json`:
`fire.hard.never_played` is empty for all six decks (Couch Empire, Naptime Tyrants, Snack Rush, Shadow Cats,
Greg's Diary, Naptime Denial): Hard played every served card on run seed 1. The least played: Midnight Pancake 30,
Sir Reginald Loafington II 42, The Disputed Slice of Cheese 45, Gary Junior 48. Paired share 0.511 [0.487, 0.536];
`ms per hard call: p50 107.306, p95 352.656`, wall time on this machine at load 7-9. It took 832.7 s of user CPU
(`/usr/bin/time`), not the brief's estimate of under 4 CPU-minutes.

## Tests added, changed, deleted

Added (Python, `tests/cards/cats/test_cats_cards_wiki.py`, all passing):
`test_every_served_card_does_what_its_page_says`, `test_every_manual_and_glossary_entry_names_a_collected_test`,
`test_the_wikis_cards_and_decks_are_the_census_payloads`,
`test_a_face_shows_what_the_boards_face_shows_and_each_icon_names_a_glossary_entry`,
`test_each_number_is_the_cores_name_or_what_its_score_gives`, `test_a_planted_cap_and_round_count_move_the_page`,
`test_a_planted_nap_score_moves_the_page`, `test_a_territory_with_no_bonus_stops_the_page_rather_than_print_a_false_sentence`,
`test_the_boards_glossary_is_the_wikis`, `test_the_terms_the_card_texts_use_have_entries`,
`test_the_server_answers_the_cats_wiki`.

Added (client): `src/draft/cats.test.tsx` (5: the intro checks with the opening hands, every corpus hand within 60,
the terms are the glossary the board's tooltip reads, no number, a planted third screen and 61st word fail);
`src/pages/CatsGameView.test.tsx` (4: opens on screen 1 with two hand cards and the board inert; Close, the next
mount, Basics and Escape; blocked storage shows it once and the match goes on; never over the end screen);
`RulesSheet.test.tsx` `holds a sheet for every game but Cats, whose wiki replaced it`.

Changed: `RulesSheet.test.tsx`'s per-game case runs for the nine games whose sheet exists (its Cats instance is
gone, as the sheet is), and the Cats wiki case renders `<RulesSheet />` on the real sheet map (renamed
"shows the Cats wiki in the same slide-over, its sheet gone, without leaving the match"). No test deleted.
`frontend/src/draft/draft.test.tsx` and `Home.test.tsx`: no case flips (42 and 4 pass); each Cats `?` case reads
the dialog's name and title, and their `fetch` stub answers 404, so the body shows the no-wiki line.

## What the brief asked that I did not do

- **`scripts/ci_quick.sh --base … cats` was not run whole.** Its frontend step runs vitest with
  `--maxWorkers=4` and builds into `frontend/dist`; the run's machine rule is at most 2 workers, and nothing goes
  into the repository. I ran its plan and each of its steps instead (proof 8 and proof 6).
- **The glossary is not in `games/cats.tsx`** but in `draft/cats.ts`, read by the board (above, with the sizes).
- **The suite box label.** The prompt's command uses the label `after`, which names one worktree and one output
  folder on the box for every unit; two units running at once would overwrite each other. I ran it with the label
  `CATS-9-after` and copied its three files to `<scratch>/after.xml`, `after_direct.txt` and `after.pytest.log`.

## Breaks for others

- **CATS-10:** the wiki names these proof ids; do not rename them: `tests/test_cats_core.py::` +
  `test_a_counter_mood_rewrites_the_tricks_rule`, `test_a_forced_claim_takes_snack_at_4_to_6_and_scores_it_at_1_a_card`,
  `test_a_forced_claim_with_snack_full_goes_to_attention`, `test_a_free_claim_with_two_piles_is_the_winners_choice`,
  `test_a_pile_cap`, `test_a_pile_score_change_while_attached`, `test_a_pounce_with_no_category_sets_sleek_and_a_mood_is_worth_0`,
  `test_a_trinket_cap`, `test_a_trinket_pounce_attaches_and_forfeits_and_the_counter_claims_its_card_alone`,
  `test_after_round_9_equal_totals_go_to_more_attention_then_a_draw`,
  `test_an_empty_hand_refills_to_5_as_the_trick_is_decided_while_the_other_hand_keeps_its_cards`,
  `test_attention_mark_on_being_claimed_goes_to_the_claimer`, `test_attention_mark_on_each_claim`,
  `test_attention_mark_on_entering_a_pile`, `test_draw_at_round_start_if_behind`, `test_draw_at_the_end_of_named_rounds`,
  `test_draw_n_on_entering_a_named_pile`, `test_draw_n_on_win`, `test_draw_on_a_pile_reaching_its_cap`, `test_draw_on_lose`,
  `test_fluffy_tie_goes_to_fewer_pile_cards_then_to_the_counter`, `test_nap_scores_2_a_card_with_no_separate_maximum`,
  `test_no_room_anywhere_offers_only_attention_and_claims_it_at_once`,
  `test_peek_on_win_knows_the_other_hand_while_those_cards_stay_there`, `test_pile_scores`,
  `test_score_bonus_at_the_end_while_a_pile_is_full`, `test_score_bonus_on_win_shares_the_sentence_with_a_draw`,
  `test_scrappy_lowest_value_wins_with_fluffys_ties`, `test_seat_0_leads_the_odd_rounds_and_the_non_lead_pounces_first`,
  `test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter`,
  `test_sneaky_hidden_values_decide_and_a_card_that_is_not_sneaky_uses_its_printed_value`,
  `test_the_winners_own_snack_forces_the_claim_into_snack_in_the_same_apply`, `test_under_sneaky_a_seat_can_use_printed_values`.
- **CATS-10 (the retune):** `test_a_face_shows_what_the_boards_face_shows_and_each_icon_names_a_glossary_entry`
  reads Duchess Velvet, Whispertoes, Karen the Dignified Calico and Sunbeam from the served payload, and
  `test_the_terms_the_card_texts_use_have_entries` expects "if behind", "As Counter:" and "pile cards" in served
  texts; a retune that cuts one of those from every deck swaps it for a served card of the same shape. The wiki
  reads `CATS_DECKS`, every served Mood's Value (one value) and each deck's size (one value) at request time.
- **The next owner of `cats_core.py` (CATS-10 this wave):** `_pile_points` writes the scoring numbers as literals
  (Territory 1 a card and 5 from 6 cards, Nap 2, Snack 3 below 5 and 1 from 5), so the wiki measures them from
  `score`. A guess: naming them (as `CAPS` is named) is a small change that would let the wiki read them directly.
- **FE-5 or the coordinator (the kit):** `useFirstMatchIntro` records the introduction as shown as soon as it is
  open, even when the page does not draw it; a browser whose first Cats page is a finished match (the
  introduction never covers the end screen) never sees it. A flag recorded on Close, or an `eligible` argument,
  would close that gap.
- **T3 (`scripts/ci_quick.sh`):** its frontend step hard-codes `--maxWorkers=4` and builds into `frontend/dist`.
- **The coordinator (`remote_suite.sh`):** one label for every unit means one shared worktree and output folder on
  the suite box.
- **Every later wiki and introduction unit:** keep the game's glossary in `draft/<game>.ts` (here
  `CATS_GLOSSARY`) and have the board import it; a `draft/<game>.ts` that imports the board module puts the board
  in the entry chunk.
- **`frontend/src/draft/draft.test.tsx` (FE-0):** no Cats case flips.
