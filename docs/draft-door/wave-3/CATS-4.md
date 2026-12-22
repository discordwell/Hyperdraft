# CATS-4: The Cats pure core, card text rendered from it, and the four unserved cards cut

Wave 3. Depends on CATS-3 (merged in wave 2). Later units that need it: CATS-5 (wave 4, puts the server on this core, fills `last_trick` from its events and refuses an unoffered pile with its reason), CATS-6 (wave 4, the port and the Regular bot over it), CATS-7 (wave 5, the Hard bot, which plays thousands of rollouts on it per decision) and CATS-9 (wave 6, the wiki, which renders these cards and reuses this unit's card tests). Plan: `docs/draft-door/PLAN.md` §4.7, row CATS-4. Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed, for far less text on screen with flavor only on a right-click, and named Cats as the model game. Today 30 of the 44 Cats card effects do nothing, every Mood and every Commander is blank, a "draw 2" card draws 1, and rules and jokes share one text field (`cats.md` §1 items 7-9, §5, §6). The plan does not patch that engine: it rewrites Cats as a pure data core (PLAN §2.4). This unit builds that core with every printed rule working, writes each card's effects as data, renders each card's rules text from that data, moves its flavor to a field of its own, and cuts the four cards no deck serves.

What a player or a caller sees when it is done:

- **A caller has `src/engine/cats_core.py`.** Plain frozen state, one legality rule, one `apply`, one score. Same seed and same actions give the same game in any process. Nothing in it touches `GameState`, interceptors, the global `random` or `uuid`. CATS-5 puts the server on it, CATS-6 and CATS-7 search it.
- **Every printed rule works on the core.** A Mood played as Counter decides the trick by its own rule (today Brigadier 9 beats a Countered 3 a.m. Zoomies, `cats.md` §1 item 8, and Biscuit 7 beats a Countered Knocking Things Off Tables, `cats.play.md` break 2). Each Commander does what it says (today Sir Reginald's Nap still holds 6, `cats.play.md` break 5). The Magnificent Bartholomew, The Whole Roast Chicken and Window Perch draw 2. Score gains and Attention marks count. Trinkets attach to a pile, and a Trinket card that sits in a pile scores as a plain card.
- **A forced Snack claim is no longer silent in the rules.** The core offers exactly the piles a claim may go to. When only one is legal, the claim is made without asking and its event says it was forced. Today a click on Territory lands in Snack at a cost of 6 with no word (`cats.play.md` break 3). The board shows it once CATS-8 draws the event.
- **Card text is rules only.** Each card's `text` is rendered from its effects: at most 12 words, no jokes. Its flavor is moved, word for word, to `card_def.flavor`. The board shows `text` (`src/server/modes/cats.py:469`, `:486`), so the hand and trick faces get shorter at once. Flavor reaches the screen in CATS-5 (sent) and CATS-8 (right-click).
- **56 cards, not 60.** Lord Fluffinbottom, Wet Food O'Clock, The Dramatic Recovery and Empty Yogurt Cup are in no deck and are deleted. The deckbuilder's Cats pool loses them.
- **Nothing about how a game plays changes in this wave.** The server keeps the interceptor engine (`src/engine/cats.py`) until CATS-5. Same deal, same bot choices, same scores. Only the text a card shows changes. For one wave the text describes the core's rules while the old engine still plays (PLAN §7, "Two rewrites"). `hd-bots` is not deployed.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §1.3 (the `GamePort` CATS-6 will put over this core: `redeal`, `view`, `facts`), §1.4 (the rollout leaf: Cats Hard at 50 ms per decision on this core), §1.7 (Cats row), §2.4 (Cats engine), §3.1 (Cats row), §3.2 rules 1-4 (text and flavor), §3.5 items 1-4 (the card behavior tests and the rendered-text check), §3.6 (the Cats design calls), §4.2 ("Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files"), §4.7 rows CATS-4 to CATS-9, §4.9 items 1 and 2, §7 "Two rewrites".
- `docs/draft-door/games/cats.md`: §1 (lines 5-19), §2 (lines 21-73, how the game is played well and the claim table), §4 (lines 111-141, what a bot needs from a core), §5 "Effects that do nothing" (lines 165-180), §6 "A card face" (lines 211-215), §7 units 6, 7 and 8 (lines 271-284).
- `docs/draft-door/games/cats.play.md`: breaks 2, 3 and 5 (lines 64-80), "Text" (lines 123-149), the bot section (lines 151-161).
- Wave-2 reports: `wave-2/reports/CATS-3.md` (the engine as it is now: no `cats_turn.py`, no knock-over, no skipped draw); `PUZ-cats.md` ("Breaks met", lines 179-184; proof 5 and lines 153-164, which show the puzzle answers hold under this unit's rules); `FE-2.md` (the probe interface, line 83; the `card_test` example, line 72); `INTEGRATION.md` (line 72 and line 606: the `[cats]` recording was re-recorded on the merged head).
- `tests/ai/cats/puzzles.yaml` lines 1-11 (the rules its answers assume) and `wave-2/PUZ-cats.md` line 70.
- The wiki side: `src/wiki/__init__.py` (docstring), `src/wiki/testing.py` (`card_test`, `covers`, `play`, `census`), `src/wiki/checks.py` (`split_sentences`, `VERBS`, `Snapshot`, `census_faults`), `src/wiki/render.py:97-127` (`card`, `deck`).
- The code: `src/engine/cats.py` whole (1,207 lines: the rules this core keeps); every file in `src/cards/cats/CATS/`; `src/server/modes/cats.py:371-384` (`_available_piles`) and `:414-586` (what the server sends); `tests/ai/cats/puzzle_setup.py:63-100` and `:372-387` (`build`, `apply_now`); `tests/test_cats_softlock.py:89-160` (`_play_game` and its digest).

## Files you own

- New: `src/engine/cats_core.py`.
- `src/cards/cats/CATS/*.py`: `commanders.py`, `sleek_cats.py`, `fluffy_cats.py`, `scrappy_cats.py`, `sneaky_cats.py`, `moods.py`, `snacks.py`, `trinkets.py`, `__init__.py`, and one new data module in this folder if you keep the effect data apart from the definitions. `decks.py` needs no change.
- New: `tests/test_cats_core.py`.
- New: `tests/cards/cats/`. Name every file `test_cats_cards_*.py` (no tracked test file's name starts so; a plain `test_cats_*.py` could take one of the eleven `tests/test_cats_*.py` names; prefix set by the wave-3 checker, 2026-12-13), and give any helper module a name no other test file has (for example `cats_card_kit.py`). Add no `__init__.py` here and none in `tests/cards/`: CLK-3, MTG-6 and DEP-4 also create folders under `tests/cards/` this wave, and with no package file each basename must be unique across the suite (`tests/test_cats_core.py` and `tests/cards/cats/test_cats_core.py` would collide).
- Added by this brief, beyond the plan's row (no other wave-3 unit touches either file, and this unit's cut makes them false): `tests/test_cats_first_set.py`, only the two counts of 60 in `test_cats_first_set_card_structure` (`:209`, `:213`) and the "60" in two docstrings (`:3`, `:253`); `src/cards/cats/__init__.py`, only the "60-card set" line of its docstring (`:7`).
- Your report: `docs/draft-door/wave-3/reports/CATS-4.md`.

## Do not touch

- `src/engine/cats.py` and `src/server/modes/cats.py`: CATS-5 (wave 4) moves the server onto the core and deletes the interceptor path. The card builders `make_cat_card`, `make_mood_card`, `make_snack_card`, `make_trinket_card` and `make_commander_card` (`cats.py:1029-1162`) stay there, and the card files keep calling them.
- `src/ai/cats_adapter.py`, `scripts/play/cats_tournament.py` (CATS-10), `src/ai/cats/` (CATS-6).
- `tests/ai/cats/*`, the puzzle file and its loader: they build old-engine games, and this unit does not change that engine. CATS-6 builds the core's port and moves the loader.
- Every other `tests/test_cats_*.py`.
- `src/engine/types.py` (no unit edits it; `CardDefinition` has no `flavor` field, so set `flavor` as an attribute, as the builders set `cats_value`), `src/server/services/game_registry.py` (YGO-3's this wave), `src/engine/__init__.py`.
- Every frontend file (CATS-8 and CATS-9), `frontend/src/draft/cats.ts` (CATS-9), `docs/**` other than your report (CATS-9 deletes the Cats docs).
- `tests/server/snapshot_recorder.py`, `tests/server/test_client_state_snapshots.py`, `tests/fixtures/client_state/*.json.gz`: never commit a recording ("Recordings" below).
- On every card definition, keep every attribute the old engine, the legacy bot, the server and the puzzle loader read: `setup_interceptors`, `cats_value`, `cats_category`, `cats_sneaky_value`, `cats_mood_rule`, `cats_attaches_to`, the `characteristics` (types, subtypes, power, toughness), `rarity` and `domain`, and every name. Only `text` changes, and `flavor` and the effect data are added.

## The rules the core runs

The core keeps the game as `src/engine/cats.py` codes it (rules 1-8), draws its randomness from its own state (rule 9), and adds the plan's design calls and this brief's (rules 10-17). Write the rules as the core runs them in the module docstring of `cats_core.py`, a few lines each. CATS-9's wiki and CATS-8's board are built from them. Where you change one of these on evidence, say so in the report with the reason; the design is the builder's (PLAN §3.6).

Kept as coded:

1. Two seats, 0 and 1. Seat 0 is the engine's first player, the human's seat against the bot. Each seat has a 30-card deck and a Commander, as `CATS_DECKS` pairs them (`decks.py:510-517`). Hands start at 5. A game is 9 rounds.
2. Seat 0 leads rounds 1, 3, 5, 7 and 9. The seat that does not lead plays first (the Pounce); the lead answers (the Counter).
3. The Pounce card's Category sets the rule (`cats.py:126-197`). Sleek: highest Value wins, a tie goes to the Counter. Fluffy: highest wins, a tie goes to the seat with fewer cards in its three scoring piles, then to the Counter. Scrappy: lowest wins, ties as Fluffy. Sneaky: the hidden Sneaky values decide, a non-Sneaky card uses its printed Value, a tie goes to the Counter. A Pounce card with no Category (a Mood, a Snack) sets Sleek (`cats.py:549-552`). A Mood's Value is 0.
4. Only the winner's own Snack forces the claim into Snack (`cats.py:766-771`).
5. Scores (`cats.py:922-959`): Territory 1 a card, plus 5 at 6 or more cards, cap 8; Nap 2 a card, cap 6; Snack 3 a card while it holds fewer than 5, else 1 a card, cap 5; Attention breaks ties only.
6. Where a claim may go. A free claim may go to each of Territory, Nap and Snack that has room for every claimed card (count plus claimed at most the cap), as `_available_piles` offers (`modes/cats.py:371-384`); to Attention only when none has room. A forced claim goes to Snack while Snack holds fewer cards than its cap (so Snack at 4 takes both cards and stands at 6, as `claim_pile` does at `cats.py:745-748` and `:774-775`), else to Attention. These are today's two rules; the core holds them in one function, which both `legal_actions` and the refusal reason read.
7. End of round: first the round-end effects (their draws), then every empty hand refills to 5 from its library (CATS-1). A seat with no card at all loses the next trick, no card moves, and that round ends too (`cats.py:855-896`). A draw from an empty library first shuffles the seat's discard into it; with both empty it draws nothing.
8. After round 9: the higher total wins; on equal totals, more Attention wins; else a draw (`cats.py:977-986`).
9. Every random step (the deal, a reshuffle) draws from state the core holds (a seed and a counter, for example). Never from the global `random`, never from a set's iteration order: iterate tuples, so two processes with different `PYTHONHASHSEED` play the same game.

The design calls (PLAN §3.6, `cats.md` §7.7):

10. **A Mood played as Counter rewrites the trick's rule** with its own rule and that rule's tie-breaks, as `moods.py:60-133` codes them. A Mood played as Pounce is a Value-0 card with no Category, so it sets Sleek, as today. Reason: the plan names the Counter case only, and PUZ-cats checked every answer under exactly these rules (`puzzles.yaml:8-9`, PUZ-cats report proof 5). One reading to settle: The Inscrutable Stare prints "Equal Values win (ties become wins)", while `equal_wins_pounce` gives a tie to the Pounce (`moods.py:84-94`); give the tie to the seat that played the Mood. One finding to report: three Moods (The Quiet Interrogation, Sudden Suspicion, The Inscrutable Stare) compare their own 0 under highest-wins, so they cannot win a trick against a Pounce above 0. Implement them as printed and list them in the report as tuning data for CATS-10, which retunes the decks.
11. **Trinkets attach.** Playing a Trinket is its seat's card for the round. It attaches to the pile it names (`cats_attaches_to`; Yarn Ball, Window Perch: Territory; Sunbeam, The Heated Blanket: Nap; The Cardboard Box: Snack; The Stolen Hair Tie: Attention), at most 2 to a pile (3 with Karen). With no room it goes to its seat's discard. Either way its seat forfeits the trick: the other seat still plays its card, wins, and claims that card alone. If both seats play a Trinket, no one wins and nothing is claimed. A Trinket's effect applies only while attached. A Trinket card in a pile, which a state built from today's games can hold (three puzzle positions hold nine), scores as a plain card. A seat whose hand holds only Trinkets therefore always has a legal play.
12. **Every Commander gets an effect the core runs** (table below). Lord Fluffinbottom is cut with the other unserved cards.
13. **Attention marks are a per-seat count.** A seat's Attention is its Attention pile cards plus its marks, read only for the tie-break.
14. **The Sneaky value is public per printing.** CATS-8 prints it on the face as a second number; the core reads it from the card's data. It is a stat, not rules text.
15. **Nap scores 2 a card with no separate maximum.** The cap limits the pile, so a default Nap still tops out at 12, and an 8-card Nap (Sir Reginald, Sunbeam) scores 16. Today's `min(2 * len(nap_cards), 12)` (`cats.py:941`) would make a raised cap worth nothing.
16. **Where an effect fires.** "When this wins" and "when this loses" fire from the trick, for the seat that played the card. "When this enters your <pile>" and "when claimed" fire at the claim, for the claimer, whoever played the card (as today, `claim_pile` makes the winner the controller, `cats.py:787`). "In your piles" effects count for the pile's owner. A card in a hand does nothing. The on-win and on-lose draws come before the claim.
17. **A claim with one legal pile is made without asking**, in the same `apply`, and its event says why (the winner's own Snack forced it, or no pile but Attention had room). The owner's standing word is no chooser with one choice. The claim decision exists only when two or more piles are legal.

## The cards as data

The effects each card needs, from its printed text today. Start from this table; a change from it goes in the report with the reason. Every number below is data the renderer prints and the interpreter runs.

| File | Card | Effect on the core |
|---|---|---|
| `commanders.py` | Sir Reginald Loafington | Your Nap pile holds 8 (rule 15: scores up to 16) |
| | Princess Mayhem the Third | Your Snack scores 4 a card while it holds fewer than 5 |
| | Greg | At the start of each round, if you have fewer scoring-pile cards than your opponent, draw a card |
| | Gary the One-Eyed Tabby | Under Sneaky, your card uses its printed Value |
| | Karen the Dignified Calico | Each of your piles holds up to 3 Trinkets |
| | Lord Fluffinbottom | Cut (in no deck) |
| `sleek_cats.py` | Mister Whiskers 7 | When this wins: you see your opponent's hand; the core records those card ids as known to you while they stay in that hand (CATS-6's `redeal` pins them, PLAN §1.3) |
| | Duchess Velvet 6 | When this wins: draw a card |
| | Mittens McSophisticated 5 | When this enters your Territory: +1 Attention mark |
| | Lord Tufts 3 | When this loses: draw a card |
| | The Brigadier 9, Tabitha 2, Crumpet 4 | No effect |
| | The Magnificent Bartholomew 10 | When this enters your Nap: draw 2 cards (open item 1) |
| `fluffy_cats.py` | Sir Reginald Loafington II 5 | In your piles: +3 score if your Nap pile is full at the end (piles only grow, so this equals "when your Nap fills") |
| | Cinnamon Bun 4 | In your piles: at the end of rounds 3 and 6, draw a card |
| | Marshmallow 3 | When this enters your Territory: draw a card |
| | Sergeant Snuggles 8, Biscuit 7, Toby the Tubster 1 | No effect |
| | Pillow Princess 6 | In your piles: at the end of each round, if you have fewer scoring-pile cards than your opponent, draw a card |
| | Empress Pomf 9 | When this wins: draw a card and +2 score |
| `scrappy_cats.py` | Gary Junior 1, One-Tooth Eduardo 4, The Yowling Stranger 8 | No effect |
| | The Alley Phantom 2, Maximum Carnage 10 | When this loses: draw a card |
| | Princess Mayhem the Fourth 3 | When this wins: draw a card |
| | The Bedraggled Earl 5 | When this enters your Snack: draw a card |
| `sneaky_cats.py` (printed / hidden) | Whispertoes 2/9 | When this wins: draw a card |
| | The Shadow Loaf 1/8, Midnight Pancake 4/5, Knives 5/6, The Unobserved 9/10 | No effect |
| | Madam Inkblot 7/2 | When this loses: draw a card |
| | The Penumbra Twin 6/7 | When this enters your Nap: draw a card |
| `moods.py` (each as Counter only, rule 10) | The 3 a.m. Zoomies | Lowest Value wins; when claimed, +1 Attention mark for the claimer (its text: "Also demands attention") |
| | Knocking Things Off Tables | Lowest Value wins |
| | Sitting In The Box | The seat with fewer cards in hand wins (hands as they stand when the trick resolves) |
| | Aggressive Loafing | The seat with more scoring-pile cards wins |
| | The Dignified Sulk | The seat with fewer scoring-pile cards wins |
| | The Quiet Interrogation, Sudden Suspicion | Highest Value wins |
| | The Inscrutable Stare | A tie goes to you; otherwise highest Value wins |
| | Wet Food O'Clock, The Dramatic Recovery | Cut (in no deck) |
| `snacks.py` | Catnip Mouse 2 | When this enters your Snack: draw a card |
| | Tuna Can 1, A Single Crumb 1, The Disputed Slice of Cheese 2 | No effect (the Snack force is the type's rule, rule 4) |
| | The Forbidden Houseplant 2 | When this enters your Snack: +1 Attention mark |
| | The Whole Roast Chicken 3 | When this enters your Snack: draw 2 cards |
| | That One Thing Off The Counter 3 | When claimed: +2 score for the claimer |
| | Empty Yogurt Cup | Cut (in no deck) |
| `trinkets.py` (rule 11, while attached) | Yarn Ball | Territory: +1 score for each Sleek card in your Territory |
| | Sunbeam | Nap: your Nap holds 8; +1 score |
| | Window Perch | Territory: when your Territory reaches its cap, draw 2 cards; +1 score while it holds 4 or more |
| | The Cardboard Box | Snack: +1 score while your Snack holds fewer than 5 |
| | The Stolen Hair Tie | Attention: each time you claim a trick, +1 Attention mark |
| | The Heated Blanket | Nap: +1 score for each card in your Nap, at most +3 |

The effect kinds this needs, each one interpreter branch and one renderer template: draw N on win, on lose, on entering a named pile, at round start or round end under a condition or on named rounds, on a pile reaching its cap; an Attention mark on entering a pile, on being claimed, on each claim; a score bonus on win, on being claimed, or at the end under a condition; a Counter rule; a pile cap; a pile-score change (per card, per card of a Category, flat while a count holds, capped); a Trinket cap; the Sneaky printed-Value rule; the peek.

**Rendered text.** At most 12 words, counted as the play notes count (a token that holds a letter, PLAN §3.2). Whole sentences, each ending in a full stop, so `src/wiki/checks.split_sentences` reads them. A draw is written "draw a card" or "draw N cards", so the wiki's verb floor (`checks.VERBS`, the `draw N` row) checks it; "draw 1" alone matches no verb. Plain words a person would say ("pile", "trick", "Value", "Counter"); no engine names (`pile_nap`, `CATS_`). A card with no effect renders `""`. A Mood's text says it works as Counter.

**Flavor.** Move the joke sentences of today's `text` to `card_def.flavor`, word for word. A sentence that restates a type rule ("Tuna Can demands snack-pile placement") or a design note is deleted, not moved (PLAN §3.2 rule 4). Every card has a `flavor` string, empty where it had none.

## The core's public shape

Names are fixed so CATS-5, CATS-6 and CATS-9 can be briefed against them. Fields and internals are yours.

- `CardSpec` (frozen): name, kind (cat, mood, snack, trinket, commander), value, category, sneaky value, the Trinket's pile, effects. `spec_of(card_def) -> CardSpec` reads a card definition. `render_text(spec) -> str`.
- `CatsState` (frozen, plain data only: ints, strings, tuples, frozen dataclasses). Round, lead seat, phase (pounce, counter, claim, over); per seat: Commander spec, hand, library, discard, the four piles, attached Trinkets per pile, Attention marks, bonus score, cards known to it (Whiskers); the trick and the rule that will decide it; the random state. Card ids are deterministic (seat and deck index, for example `"s0c07"`). A frozen state is its own fork: CATS-6 and CATS-7 copy nothing.
- `new_game(decks, seed) -> CatsState`, where `decks` is the two `(commander_def, card_defs)` pairs of `CATS_DECKS`.
- `to_move(state)` (the seat and its phase, or `None` when the game is over), `legal_actions(state) -> tuple[Action, ...]` for that seat, `check(state, action) -> str | None` (a reason a player can read, or `None` when legal; `legal_actions` and `apply` both use it), `apply(state, action) -> Step` with `ok`, `reason`, the new `state` and `events`. A refused action returns the same state.
- `Action` (frozen, hashable, JSON-able): play a card (a Trinket's play is its attach), claim a pile.
- `score(state, seat)` (Territory, Nap, Snack, bonus, Attention, total) and `outcome(state)` (winner or draw, totals; `None` while playing).
- Events (frozen data), enough for CATS-5 to fill `last_trick` and write log lines from events alone: the resolved trick names both cards with their seats, the rule that decided and what set it (Category or Mood), the values compared (hidden values under Sneaky), the winner and whether it was a forfeit; a claim names the pile, the cards, the points it added and why it was forced; a draw names the seat, the count and the card that caused it; an attach, a mark, a score bonus, a round end and the game end.
- A position builder from data (for example `position(...)`: each seat's hand, piles and attached Trinkets by card name, the round, the trick so far, the Commanders). The behavior tests set states with it; CATS-6 will build the puzzle positions with it.
- **The state converts to JSON values** (added by the wave-3 checker, 2026-12-13). CORE-3 makes `state_digest(game, facts)` hash a game that is not on the shared engine from its `facts` alone, and the planner merges positions by that digest, so CATS-6's port will put the whole position in `facts`. Give `cats_core.py` one function that returns the state as JSON values (dicts with string keys, lists, strings, numbers, booleans, None; no sets, no callables, the deterministic card ids above, the random state as plain numbers), and a test that two equal states give equal values and that `json.dumps` of it succeeds.

## Change

Do the steps in this order and commit each green step on its own.

### Step 0. Record the base and reproduce

At your base:

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py tests/ai/cats/test_puzzles.py tests/server/test_client_state_snapshots.py` passes; keep the output.
2. Record the Cats client state: `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.base.json`.
3. Record CATS-1's 200 seeded games: a scratch script runs `asyncio.run(_play_game(seed))` (`tests/test_cats_softlock.py:106`, a coroutine) for seeds 0-199 under `PYTHONHASHSEED=0` and writes each result's `digest` to `<scratch>/digest.base.json`.
4. `ruff check --select F --output-format concise` counts at `2851400b8`: `commanders.py` 0, `sleek_cats.py` 1, `fluffy_cats.py` 1, `scrappy_cats.py` 5, `sneaky_cats.py` 5, `moods.py` 1, `snacks.py` 5, `trinkets.py` 1, `CATS/__init__.py` 0, `src/cards/cats/__init__.py` 0, `tests/test_cats_first_set.py` 1.
5. Reproduce every open item on the old engine (next section) and keep the output.

### Step 1. Cut the four unserved cards

1. Grep first, in the HEAD tree: `git grep -n -i "LORD_FLUFFINBOTTOM\|Lord Fluffinbottom\|lord_fluffinbottom\|WET_FOOD_O_CLOCK\|Wet Food O\|DRAMATIC_RECOVERY\|Dramatic Recovery\|EMPTY_YOGURT_CUP\|Empty Yogurt\|yogurt_cup" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests data`. At `2851400b8` every hit is in `commanders.py` (`:303-354`, `:367`), `moods.py` (`:251-257`, `:278-284`, `:306`, `:309`) or `snacks.py` (`:135-161`, `:212`), and no card art exists for them.
2. Delete the four definitions, their setup functions (`lord_fluffinbottom_setup`, `yogurt_cup_setup`) and their entries in `COMMANDERS`, `MOODS` and `SNACKS`. Fix the counts in the module docstrings (`commanders.py:1`, `moods.py:1`, `snacks.py:1`, `CATS/__init__.py:1-9`) and in the two lines this brief adds to your files.
3. In `tests/test_cats_first_set.py`, 60 becomes 56 at `:209` and `:213` and in the docstrings at `:3` and `:253`. `test_cats_first_set_effect_coverage` (`:252`) then counts exactly 40 cards with a setup, its floor; it still passes, and the report says so.
4. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py tests/ai/cats/test_puzzles.py` passes. Commit.

### Step 2. The core with no card effects

`cats_core.py` with the state, `new_game`, `to_move`, `legal_actions`, `check`, `apply`, `score`, `outcome`, the events and the position builder, running rules 1-11, 13 and 15-17 for cards whose effect list is empty. `tests/test_cats_core.py` with one test per rule: each Category with its ties; the Snack force; each claim-pile case of rule 6 (Snack at 4 is not offered to a free claim and is the forced claim's pile; Snack at 6 sends a forced claim to Attention; no room anywhere offers only Attention); the auto-claim with its reason; the refill and the no-card forfeit; the reshuffle; the end and its tie-break; each Trinket case of rule 11 (attach, no room to the discard, forfeit as Pounce, forfeit as Counter, both seats); the round and lead schedule; a refused action leaves the state as it was and names a reason. Commit.

### Step 3. Effects: interpreter and renderer

Add the effect kinds above, the interpreter in `apply` and `score`, and `render_text`. In `tests/test_cats_core.py`, one test per effect kind: it renders a sample effect, checks the words, applies it in a built state and checks the state change (PLAN §3.5 item 4). Commit.

### Step 4. The cards as data

Give each card in the card files its effects from the table, set `text` to `render_text(spec_of(card))` and `flavor` to its moved words. One commit per card file is easiest to review. A test in `tests/cards/cats/` checks, for each of the 56 cards: `card.text == render_text(spec_of(card))`, at most 12 words, every sentence ends in a full stop, `flavor` is a string, and `spec_of` reads its Value, Category and hidden value equal to `cats_value`, `cats_category` and `cats_sneaky_value`. Commit.

### Step 5. One behavior test per card

In `tests/cards/cats/`, one test or more per card, each through `apply` in a state set by the position builder:

- Register it with `src.wiki.testing.card_test("<module that defines the card>", "<card name>", text_sha="<the 64 hex digits of src.wiki.schema.text_sha(text)>")`, for example `card_test("src.cards.cats.CATS.sleek_cats", "The Magnificent Bartholomew", text_sha="…")`. Write the sha as a literal: a text change must then fail the registration, as PLAN §3.5 item 1 asks. CATS-9 builds its wiki keys the same way.
- Name the sentences it proves with `covers(...)`, every sentence of the card's text.
- Wrap only the effect in `with play(probe):`, where `probe.snapshot()` returns a `src.wiki.checks.Snapshot` of the core state: each seat's hand size, and each card's zone named `library`, `hand`, `graveyard` (the discard), `trick` or its pile, with its owner. Life is empty. The verb floor then checks every "draw" sentence on its own. Keep the window clear of an end-of-round refill (no hand may be empty when the round ends), or the hand grows by 5 more than the card says.
- Assert what the floor cannot see directly: the winner, the pile, the score, the Attention count, the known cards.
- A card with no effect gets a test that it plays at its Value (its hidden value for a Sneaky card) under its Category, registered with the sha of its empty text; there is no sentence to cover.

Then the census: a test builds a payload from every served card with `src.wiki.render.card` (key, rendered text, flavor) and every deck with `src.wiki.render.deck` (empty manual and glossary), and asserts `src.wiki.testing.census(payload, <this folder>) == []`. Every served card then has a test keyed by its printed text, and every sentence is covered. Commit.

### Step 6. Property and determinism

In `tests/test_cats_core.py`:

1. **Random legal play ends at round 9.** At least 500 seeded games over all 36 ordered pairings of the six `CATS_DECKS` with their Commanders, each seat choosing uniformly from `legal_actions` with an RNG seeded from the game. After every step: every card is in exactly one place (hand, library, discard, trick, a pile, attached); no pile holds more than its cap allows under rule 6 (Attention is unbounded); the seat to move has at least one legal action; `apply` of a legal action is ok. At the end: the game is over after round 9, `outcome` agrees with `score`, and every round resolved a trick or a forfeit. Also, for each step, one action that is not legal (a card not in the hand, a pile not offered, the wrong seat) is refused with a non-empty reason and the state unchanged.
2. **Same seed, same game.** Two runs of one seeded random game in one process give equal states at every step. Two subprocesses with `PYTHONHASHSEED=1` and `2` give the same sha256 of the final state's `repr`.
3. **Purity.** In a subprocess, `import src.engine.cats_core` leaves `src.engine.cats`, `src.engine.pipeline` and `src.engine.game` out of `sys.modules`; `apply` never changes the state it is given.

Measure while the property test runs and put the numbers in the report: microseconds per `apply` and per `legal_actions` at p50 and p95, milliseconds per whole game, with the machine's load average. CATS-6's Regular bot must decide in a median under 50 µs and CATS-7's Hard bot runs rollouts on this core within 50 ms at p95 (PLAN §1.4, §4.7). If a median `apply` is over 50 µs, say so first in the report. Commit.

## Open items the planner gave this unit

Reproduce each on the old engine first and report the output (step 0). Each regression test runs on the core. The core does not exist at the base, so a test cannot fail there for a real reason. Show each one failing with the old engine's fault planted in the core instead: a scratch edit that gives the core today's behavior (Bartholomew's draw data set to 1; a Trinket in a pile scored as attached; the Counter Mood ignored; the force ignored; the Commander ignored), run the test, then `git checkout --` the file.

1. **Bartholomew draws 1 on entering Nap; his text says 2** (PLAN §4.9 item 1, PUZ-cats). Cause: the card writes `count` (`sleek_cats.py:269`) and the engine reads `amount` (`cats.py:444`); The Whole Roast Chicken (`snacks.py:118`) and Window Perch (`trinkets.py:171`) share it. Reproduce with the puzzle loader: `build` the position `cats-bartholomew-claimed-into-nap`, then `apply_now(built, {"kind": "choose_pile", "placement": "pile_nap"})`. At `2851400b8` the claimer's hand goes from 3 to 4. Regression tests: on the core the hand grows by 2, and the same for The Whole Roast Chicken entering Snack and Window Perch when Territory reaches its cap.
2. **A Trinket played as a 0 and claimed into a pile scores as if attached** (§4.9 item 2, PUZ-cats). Cause: `play_card_to_trick` and `claim_pile` register every card's setup (`cats.py:508-536`, called at `:603` and `:790`), so a claimed Trinket's pile-score interceptor answers `_query_pile_score` (`cats.py:907-919`) for its new controller, whatever pile it sits in. Reproduce: `build` the position `cats-low-scrappy-pounce-once-the-zeros-are-gone` and call `score_cats_player` for each seat. At `2851400b8`: p1's empty Snack scores 1 (The Cardboard Box and The Stolen Hair Tie sit in p1's Territory); p2's 8-card Territory, holding Yarn Ball, Window Perch and The Heated Blanket, scores 15. Regression test: those exact piles, built on the core, score 0 for p1's Snack and 13 for p2's Territory; with the same Trinkets attached instead, their bonuses apply.

The breaks PLAN §3.1 gives this unit get regression tests the same way:

3. **Moods do nothing.** Reproduce: Brigadier 9 Pounced against a Countered 3 a.m. Zoomies is won by the Pounce, and so is Biscuit 7 against a Countered Knocking Things Off Tables (both `True` at `2851400b8`). Cause: Moods write `payload["current_rule"]` (`moods.py:152`) and `resolve_trick` reads `payload["rule"]` (`cats.py:677`). On the core the Mood's seat wins both.
4. **A forced Snack claim lands silently, at a cost.** Reproduce: One-Tooth Eduardo (Scrappy 4) is Pounced, Tuna Can 1 Counters and wins under lowest-wins, and Tuna Can's seat holds 4 cards in Snack; `claim_pile(state, winner, "pile_territory")` leaves Territory at 0 and Snack at 6, scoring 6 (checked at `2851400b8`; `cats.play.md` break 3). On the core, the Counter's `apply` claims into Snack at once, its event says the force did it, and Snack stands at 6. With Snack at 6 the same claim goes to Attention. `check` refuses a free claim into Snack at 4 with a reason.
5. **Commander and card text not applied.** Reproduce: under Sir Reginald, a claim into a Nap holding 6 goes to Attention; Mittens claimed into Territory leaves Attention at 0; That One Thing Off The Counter adds no score. On the core: an 8-card Nap under Sir Reginald scores 16; Mittens adds one Attention mark; That One Thing adds 2. Each Commander's behavior test covers the rest.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **The new tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_cats_core.py tests/cards/cats` passes. Run it twice; the outcomes are the same.
2. **Each regression test bites.** For open items 1-5, the planted-fault run fails and the restored run passes; paste both. Paste step 0's old-engine reproductions beside them.
3. **The census.** Step 5's census test passes, and it fails when you change one card's data in a scratch edit (its text, and so its sha, changes).
4. **The old engine plays as before.** `python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py tests/ai/cats/test_puzzles.py` passes, with the same 144 puzzle tests. Step 0's digest script, run at your head under `PYTHONHASHSEED=0` into `<scratch>/digest.head.json`, gives the same 200 digests as the base.
5. **The cut.** Step 1's grep at your head finds nothing. `python3 -c "from src.cards.cats.CATS import ALL_CARDS; print(len(ALL_CARDS), len({c.name for c in ALL_CARDS}))"` prints `56 56`.
6. **Purity.** `git grep -n -E "^ *(import|from) " -- src/engine/cats_core.py` lists the core's imports: none of `uuid`, `src.engine.cats`, `src.engine.game`, `src.engine.pipeline`, `GameState` or an interceptor type. `git grep -n "random\." -- src/engine/cats_core.py` shows only a `random.Random` built from the state's own fields, never a module-level `random.shuffle`, `random.choice` or `random.random`. Step 6's purity test is the runtime half.
7. **Lint.** `ruff check --select F --output-format concise` on each Python file you changed reports no more than step 0's count, and none in a new file.
8. **The server imports.** `python3 -c "import src.server.main"` exits 0.
9. **`ci_quick.sh cats`.** `scripts/ci_quick.sh --base <wave-3 base> cats` passes (PLAN §4.2, "Proof words").
10. **The recording**, as "Recordings" says.
11. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. The run's prompt names the base files, made at the wave-3 base. Each difference must be one of these: your new ids, all passed; `tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]`, passed to failed, changed on purpose; any other id, named with its cause. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- How a Cats game plays through the server: the old engine's deal, rules, bot choices and scores (proof 4).
- `CATS_DECKS`: the six decks, their cards and their Commanders.
- Every card attribute listed under "Do not touch", and every card name.
- What the server sends, apart from each card's `text`.
- The puzzle tests, which build old-engine games: 144 passed. A position whose answer this unit's rules move (none is expected: PUZ-cats verified every answer under rules 10 and 11) is listed for CATS-6 with the rule that moved it, and the file is left as it is.

## Recordings

`tests/server/test_client_state_snapshots.py` compares the Cats client state at every decision point of one seeded game with `tests/fixtures/client_state/cats.json.gz`, re-recorded on wave 2's merged head. This unit changes what the server sends: every visible card's `text` (`modes/cats.py:469`, `:486`), in hands, piles, the trick, the Commanders, and the constructed snapshot whose Trinket is Yarn Ball (`snapshot_recorder.py:779-804`). So:

1. Record at your head with `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.after.json` and compare it with step 0's recording, every snapshot and every path.
2. Every difference must be a path ending in `.text` whose new value is that card's `render_text(spec_of(card))`. Name the count of differing paths and the cards they belong to. Any other difference means the old engine's play changed; find out why before going on.
3. Do not commit a recording. List `test_client_state_matches_recording[cats]` as changed on purpose. The wave's integration re-records Cats once on the merged head (PLAN §4.2).

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-3 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base or planted-fault run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process.
- **Bugs.** A real bug you fix gets a regression test, shown failing and passing as "Open items" says (`CLAUDE.md`).
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names it. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output.
- Step 0's old-engine reproductions, and for each regression test its planted-fault run (failing) and its restored run (passing).
- The core's public API as built: every name under "The core's public shape" with its signature, and the event types with their fields. CATS-5 and CATS-6 are briefed from this list.
- The rules as built: each of rules 1-17 with the place in `cats_core.py` that runs it, and every change from this brief's rules or card table, with the reason.
- A table of the 56 cards: today's `text`, the new rules text, the flavor, and the rules text's word count. Totals of card-text words before and after.
- The timing numbers of step 6, with the load average.
- Every test id added, and every id whose outcome changed, with the reason. Say that `test_cats_first_set_effect_coverage` now sits at its floor of 40.
- Each recording difference, as "Recordings" asks.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each. Include: the three Moods that cannot win against a Pounce above 0 (CATS-10); the card setups and `make_*_card` imports in `src/cards/cats/CATS/*.py` that become dead once CATS-5 deletes the interceptor path (a later Cats unit needs these files to delete them); any puzzle position whose answer the core's rules move (CATS-6).
