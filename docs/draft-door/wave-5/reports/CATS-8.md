# CATS-8 report: the Cats board on the kit, the numbers it needs, and the first Cats corpus

Branch `hd-w5/CATS-8`, base `876b2401914e0e6478f44cd9dac55ba9a194e253` (wave 5's base; its code is `ce560a848`'s). Written 2026-12-14.

## Commits, in order

| Commit | Step | What |
|---|---|---|
| `f894df15a` | 1 | Server: `mode_state` gains `scores`, `trinkets`, `marks`, `claim`; each visible card gains `effects`; `tests/test_cats_server_board.py` |
| `d7f92d058` | 1 | Server: a Trinket's card dict gains `attaches` (its pile), which a face needs and `effects` does not hold |
| `d8fad3cf0` | 2, 3, 4 | The kit's index exports `LOG_LINES_AT_REST`; `useCatsGame.ts` types the payload; the board on the kit; the read-only board; the view in `GameViewLayout`. One commit, because the hook's new types and the board that reads them only compile together |
| `92ab363a6` | 5 | `tests/play/test_walk_cats.py` and the first corpus, `tests/fixtures/corpus/cats/seed-{0,1}.json.gz` |
| `c83a8f7fe` | 6 | `frontend/src/test/corpus/cats.test.tsx` |
| `58416c089` | 4 | A claim's "+N" names itself on hover ("Claim points"); a disabled claim button fills its pile; a class that did nothing removed |
| (this report) | | `docs/draft-door/wave-5/reports/CATS-8.md` |

## Files changed (base..`58416c089`, lines added and removed)

| File | + | − |
|---|---|---|
| `src/server/modes/cats.py` | 119 | 3 |
| `tests/test_cats_server_board.py` (new) | 340 | 0 |
| `tests/play/test_walk_cats.py` (new) | 178 | 0 |
| `tests/fixtures/corpus/cats/seed-0.json.gz` (new) | 6,755 bytes | |
| `tests/fixtures/corpus/cats/seed-1.json.gz` (new) | 5,653 bytes | |
| `frontend/src/components/draft/index.ts` | 1 | 1 |
| `frontend/src/hooks/useCatsGame.ts` | 195 | 97 |
| `frontend/src/games/cats.tsx` | 1,053 | 1,390 |
| `frontend/src/games/cats.test.tsx` (new) | 373 | 0 |
| `frontend/src/components/game/CatsBoard.tsx` | 11 | 39 |
| `frontend/src/components/game/CatsBoard.test.tsx` | 53 | 58 |
| `frontend/src/pages/CatsGameView.tsx` | 101 | 14 |
| `frontend/src/test/corpus/cats.test.tsx` (new) | 226 | 0 |

## What a player sees now

- One banner line over the board: "Your turn · play a card" (your Pounce), "Your turn · answer their card" (your Counter), "You won the trick · pick a pile" (your claim), "AI Opponent's turn" (the bot owes the move; read-only boards name the seat to move). Nothing once the game is over.
- The last trick resolved stays on screen until the next one resolves, in two fixed columns, "Them" left and "You" right: each card with its role icon (① Pounce, ② Counter) and the number it was compared by (the hidden value under Sneaky), the winner's card glowing (only it), and under the middle: the rule and what set it, a tie's settling, the winner, and the claim's pile and points, or why the claim was forced. Under each column, the Pounce on the table while it waits for the Counter.
- Each seat's four piles: the pile's icon, the card count over its true cap (Sir Reginald's Nap reads "/8"), the running points, the attached Trinkets as small faces, and the Attention marks on Attention; the seat's total (★) and bonus beside its row. At the person's claim each offered pile is a "+N" button; the others are disabled and show the server's reason on hover.
- An own Snack in hand carries the pile a win with it is forced into and the points ("−6").
- Faces: name, Value, a Category (or type) icon, the Sneaky number, a Trinket's pile, and an icon with a number for each effect. Hover shows the rules text; a right-click or a long press opens the Inspector, the only place the flavor is drawn.
- The log of both seats, its last 6 lines, the bot's lines stepped one at a time with their cards lit.
- At the end: the kit's `EndScreen` with "You win" / "You lose" / "Game over", the cause ("You won, 24 to 15", "AI Opponent won on Attention, 19 to 19", "Draw, 20 to 20"), each pile's points, Bonus when either seat has one, Attention and Total for both seats, Rematch and Back to Draft; the board behind it is `inert` and `aria-hidden`.
- The header strip (`GameViewLayout`): Cats, the match, the round as its turn (never above 9), both names, exits that ask "Leave the match?" while the game is on, and a Rules button over the board. `?` opens the same sheet.
- Gone: the time of day and "A day in the life of a cat", the quips, the empty-pile captions, the rule flavor lines, the six phase chips, the pile captions that stated false rules ("+2 per Trinket", "capped at 12") and their hard-coded caps, "Leading this round", the knocked-over marks, `EndOfDayOverlay` and `ScoreColumn`, the native `title` on faces, and the click-to-inspect dialog (a click on a hand card at your turn plays it).

## Proofs

Proofs 1, 2, 4, 6, 8, 9 and the recording were run at `c83a8f7fe`; `58416c089` changed only `frontend/src/games/cats.tsx` and two client tests, and proofs 3, 7 and 10 were run again at it (the numbers below are its).

1. **The server.** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats_server_board.py tests/test_cats_*.py`
   ```
   140 passed in 21.06s
   ```
   The command names the new file twice, so its 10 tests run twice (the glob alone collects 130). CATS-5's tests are unchanged.
2. **The walk and the corpus.** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/play` (with `ls storage` before and after)
   ```
   ls: storage: No such file or directory
   34 passed in 6.59s
   ls: storage: No such file or directory
   ```
   SCP's 23 and Cats' 11.
   - Two hash seeds: `PYTHONHASHSEED=<1|2> PYTHONPATH=. python3 -m tests.play.walk cats --seed 0 --seed 1 --out <scratch>/hash<1|2>`, then the JSON compared with the committed files:
     ```
     seed 0 PYTHONHASHSEED=1: JSON equal to committed: True, bytes equal: True
     seed 0 PYTHONHASHSEED=2: JSON equal to committed: True, bytes equal: True
     seed 1 PYTHONHASHSEED=1: JSON equal to committed: True, bytes equal: True
     seed 1 PYTHONHASHSEED=2: JSON equal to committed: True, bytes equal: True
     ```
   - Node reads each file (`node -e "…JSON.parse(z.gunzipSync(fs.readFileSync(f)))…"`):
     ```
     tests/fixtures/corpus/cats/seed-0.json.gz cats 0 14 states, person #2 end {"over":true,"winner":"#2","actions":13,"refusals":4,"turn":0}
     tests/fixtures/corpus/cats/seed-1.json.gz cats 1 11 states, person #2 end {"over":true,"winner":"#3","actions":10,"refusals":1,"turn":0}
     ```
3. **The client.** From `frontend/`, with the scratch config (`cacheDir` in scratch):
   - `npx vitest run --config <scratch>/vitest.config.ts --minWorkers=1 --maxWorkers=2 src/test/corpus/cats.test.tsx src/components/game src/games src/components/draft src/test`
     ```
     Cats corpus, largest at-rest counts over 25 states: face 6 (seed 0 state 9, That One Thing Off The Counter), outside faces 33 (seed 1 state 5), screen 55 (seed 0 state 11), log line 8 (seed 0 state 7, …)
     Test Files  23 passed (23)
          Tests  290 passed (290)
     ```
   - The whole client suite, once, as `ci_quick.sh`'s frontend step runs it (`npm test` with its own `cacheDir`, proof 7): `Test Files 72 passed (72)`, `Tests 692 passed (692)`.
   - `npx tsc --noEmit`: exit 0.
   - `npm run build -- --config <scratch>/vite.config.ts --outDir <scratch>/dist --emptyOutDir`: `✓ built in 3.52s`, exit 0.
   - `ls -laR hd-bots/frontend/node_modules/.vite/` before step 0, and after each build and each `ci_quick.sh` run: `diff` finds no difference (46 lines). `ci_quick.sh`'s own build writes `frontend/dist/` (ignored); I removed it.
4. **The word gate bites.** Each fault planted in `frontend/src/games/cats.tsx`, the corpus test run, then `git checkout -- frontend/src/games/cats.tsx` (git status clean after each):
   - Crumpet's flavor drawn on its face (`{card.name === 'Crumpet' && <span>{card.flavor}</span>}`):
     ```
     + "Flavor is in the DOM at rest, in text: \"Crumpet, as is her birthright, sits.\"",
     Tests  8 failed | 25 passed (33)
     ```
   - A ninth word on one face (`{card.name === 'That One Thing Off The Counter' && <span>and two more</span>}`):
     ```
     + "Card face s0c24 has 9 words (budget 8): That One Thing Off The Counter and two more",
     Tests  8 failed | 25 passed (33)
     ```
5. **Words before and after.** See "The words".
6. **The kit is untouched but for one line.** `git diff 876b24019..HEAD -- frontend/src/components/draft`:
   ```
   -export { ActionLog, LOG_ICONS, appendedCount } from './ActionLog';
   +export { ActionLog, LOG_ICONS, LOG_LINES_AT_REST, appendedCount } from './ActionLog';
   ```
7. **`ci_quick.sh cats`.** `scripts/ci_quick.sh --base 876b2401914e0e6478f44cd9dac55ba9a194e253 cats` (its `--plan` names the domain `cats`, the Cats test files and "frontend: vitest and build", no escalation to full: no file of mine is in its shared list):
   ```
   481 passed in 30.68s
   ==> Frontend changed — running vitest and the build...
       Test Files  72 passed (72)
       Tests  692 passed (692)
       OK
   ci_quick: cats passed.
   ci_quick exit 0
   ```
8. **The server imports.** `python3 -c "import src.server.main"`: exit 0.
9. **Lint.** `ruff check --select F --output-format concise src/server/modes/cats.py tests/test_cats_server_board.py tests/play/test_walk_cats.py`: `All checks passed!` (0 at the base too).
10. **suite_diff.** At `58416c089`, on the Linux suite box, exactly as the run's prompt gives it (`SUITE_TOOLS=<run scratch>/hd/base5 <run scratch>/hd/remote_suite.sh <worktree> <scratch> after`, then `python3 <run scratch>/hd/base5/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`; no test file deleted, so no `--deleted`). Pytest's last line there: `250 failed, 16713 passed, 216 skipped, 158 xfailed` (the base: `249 failed, 16693 passed`).
    ```
    CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]: passed -> failure
    NEW      tests.play.test_walk_cats::… (11 ids): passed
    NEW      tests.test_cats_server_board::… (10 ids): passed
    17316 base ids, 17337 after, 22 differences
    ```
    - The 21 new ids, all passed.
    - `test_client_state_matches_recording[cats]`, changed on purpose (the added keys, "The recording").
    - Nothing else. The direct-run files show no difference.

    Rerun here: the recording id twice at the base checkout (`hd-bots`, `876b24019`): `1 passed`, `1 passed`; twice at the head: `1 failed`, `1 failed`. The 21 new ids twice at the head: `21 passed`, `21 passed`. None flaky. An earlier box run at `c83a8f7fe` gave the same 22 differences.

**Regression tests, failing at the base** (run at `c83a8f7fe`). With everything committed, the source change reversed in this worktree (`git diff 876b24019..HEAD -- src/server/modes/cats.py frontend/src/games/cats.tsx frontend/src/hooks/useCatsGame.ts frontend/src/components/game/CatsBoard.tsx frontend/src/pages/CatsGameView.tsx frontend/src/components/draft/index.ts | git apply -R`), the new tests run, then `git checkout -- <those files>` (status clean):
```
FAILED tests/test_cats_server_board.py::test_sir_reginald_loafingtons_seat_has_a_nap_cap_of_8
FAILED tests/test_cats_server_board.py::test_the_forced_snack_preview_names_the_pile_and_the_points_the_claim_scores
… 10 failed in 2.50s
× a card face > draws a Value of 10 whole, in an element that does not shrink or wrap
× a card face > draws every Value at a contrast of 4.5:1 or more against the face
× the last trick stays on screen … > a Sleek trick the bot won: … (the winner's glow on its card only)
× the end > names the winner and the cause, offers Rematch and Back to Draft, and leaves nothing behind it live
… Failed Tests 22; src/test/corpus/cats.test.tsx: TypeError: catsView is not a function
```
At the head all of them pass (proofs 1 to 3). The play note's breaks each have one: the forced Snack claim with no word (break 3), Sir Reginald's Nap read "/6" (break 5), "1(" (break 7), the pale Fluffy values (break 10), the end box with no winner and no button (break 4), the winner glow on both cards (`cats.md` §6), the bot's trick never shown ("What is not clear").

## The payload as built

`mode_state`, relative to the viewer (a spectator sees seat 0 as `me`), beside `last_trick`. Examples from the head recording (`snapshot_recorder cats`, decision point 10):

- **`scores`**: `{me|opponent: {territory|nap|snack: {points, cap}, bonus, attention, total}}`, from `cats_core.score` and `cats_core.cap`.
  `{"me": {"territory": {"points": 0, "cap": 8}, "nap": {"points": 0, "cap": 6}, "snack": {"points": 0, "cap": 5}, "bonus": 0, "attention": 0, "total": 0}, "opponent": {"territory": {"points": 0, "cap": 8}, "nap": {"points": 4, "cap": 8}, "snack": {"points": 5, "cap": 5}, "bonus": 6, "attention": 1, "total": 15}}`
- **`trinkets`**: `{me|opponent: {piles: {territory|nap|snack|attention: [card dict]}, cap}}`, from `SeatState.trinkets(pile)` and `cats_core.trinket_cap` (point 2: `{"me": {"cap": 3, "piles": {"nap": [The Heated Blanket]}}, "opponent": {"cap": 2, "piles": {}}}`; Karen's cap is 3).
- **`marks`**: `{me|opponent: int}`, `SeatState.marks` (`{"me": 0, "opponent": 1}`).
- **`claim`**: None unless the viewer owes a claim, or owes its card holding an own Snack.
  - At a claim: `{"piles": {pile: {"points": int|None, "reason": str|None}}, "forced": None}`. `points` is the viewer's total after `cats_core.apply` of that claim minus its total before; `reason` is `cats_core.check`'s words, which `handle_action` answers that claim with.
    `{"piles": {"territory": {"points": 2, "reason": null}, "nap": {"points": 6, "reason": null}, "snack": {"points": 6, "reason": null}, "attention": {"points": null, "reason": "Attention takes a claim only when no other pile has room."}}, "forced": null}`
  - At its card: `{"piles": None, "forced": {card_id: {"pile", "points"}}}` (point 0, at a Counter: `{"s0c26": {"pile": "snack", "points": 6}, "s0c24": {"pile": "snack", "points": 6}}`).
- **`effects`** on every visible card dict (hand, piles, trick, Commanders, `last_trick`'s cards, attached Trinkets): one dict per `CardSpec.effects` entry, `{"type": <class name>, **dataclasses.asdict(effect)}` with tuples as lists, for example `{"type": "Triggered", "when": "win", "do": "peek", "n": 1, "pile": null, "rounds": [], "if_behind": false, "if_full": null}` (Mister Whiskers) or `{"type": "TrinketCap", "cap": 3}` (Karen). A hidden placeholder has none. A Trinket's dict also gains **`attaches`**, its pile (`CardSpec.pile`).

How `claim.forced` is computed (`_forced_claim`, docstring in `modes/cats.py`): a win with an own Snack is always forced, so the pile is `cats_core.claim_piles` of a claim state built from the core's public types, and the points are `cats_core.score(after).total − score(before).total` with the claim's cards laid into that pile, as `plans._forced_gain` does.
- **At a Pounce** the Counter card is unknown, so the claim is two copies of the Snack: exact for the points a pile gives by its card count, off only where the unknown card's Category or in-pile effects would count.
- **At a Counter whose Snack wins the real trick**, the pile and the cards are the ones `apply` claims, so the number is exact. This goes one step past the brief: after a Trinket Pounce the Snack is claimed alone (rule 11), and the brief's "real Pounce card as the other card" would have counted the Trinket into the pile (Snack 4 → 6 cards, −6, where the claim gives 5 cards, −7). `test_after_a_trinket_pounce_the_forced_preview_claims_the_snack_alone` checks it.
- **At a Counter whose Snack loses**, the claim of a win is the real Pounce card and the Snack.

The previews' `apply` calls go through `_what_if = C.apply`, bound once: `test_cats_server_core`'s `recorded` fixture patches `C.apply` to collect taken moves, and a what-if call through `C.apply` broke its step-to-log alignment (seen, then fixed this way, so CATS-5's tests pass unchanged).

## The board as built

**Kit parts, and where** (`frontend/src/games/cats.tsx`, `CatsBoardInner`):
- `TurnBanner`, the first line of the board (dark brown band), from `catsBanner`.
- `ActionLog`, the right column (below the board under 1024 px), with `icons={CATS_LOG_ICONS}`: `trick` 🐾, `claim` 📥, `attention` 🧶, `score` ⭐, `peek` 👀, `shuffle` 🔀, `end` 🏁; `play`, `set`, `discard`, `draw`, `turn` are the kit's. `onStep` lights the entry's `card_ids` for 600 ms. On a dark panel, since `ActionLog`'s text colors are made for a dark ground.
- `useRefusal` and `RefusalNote` between the person's piles and hand; `DisabledReason` around each disabled claim button.
- `useInspector` bound on every face and Trinket chip; `Inspector` with `game="cats"`.
- `KeywordTip` (through the board's `Tip`, which stops a click on an icon from playing the card) on every icon and number.
- `EndScreen`, a sibling of the board root, once `game_over` (live only).
- `GameViewLayout` in `CatsGameView.tsx` (`CatsScreen`): `mode="cats"`, the match id, `turn` the round (at most 9), both names, `live` until the game is over; a Rules button calling `openRulesSheet()`, top right over the banner; `usePageRulesSheet('cats')`.

**The banner's prompts:** "Your turn · play a card"; "Your turn · answer their card"; "You won the trick · pick a pile"; otherwise the kit's "<name>'s turn".

**The held trick's words** (`ruleWords`, `outcomeWords`, `claimWords`):
- rule: "Sleek: highest wins", "Fluffy: highest wins", "Scrappy: lowest wins", "Sneaky: hidden values", a Countered Mood "<Mood>: lowest wins" (also "highest wins", "fewer in hand wins", "more pile cards win", "fewer pile cards win"), "A Trinket forfeits", "No card to play";
- tie: "Tie: <the core's words>" ("fewer pile cards", "the Counter", or a Mood's second test);
- outcome: "You won", "They won", "No one won";
- claim: "<Pile> +N", or forced: "Your Snack forced the claim: Snack −6", "Their Snack forced it, Snack full: Attention +0", "No other pile had room: Attention +0", "Only one pile had room: Nap +4" (the core's `FORCED_*` sentences, matched word for word; an unknown one is shown as sent).
- The compared numbers sit beside each card, each naming itself: Value, Sneaky value, Cards in hand or Pile cards.

**A face** (`CatFace`), root `data-card`: the name (two lines at most, `min-w-0`, it gives way), the Value (`shrink-0 whitespace-nowrap`, in `VALUE_COLOR`, never on a Commander), the Category glyph (or the type glyph: fish bone Snack, yarn Trinket, crown-paw Commander, the four named Mood glyphs), the Sneaky mask with its number, a Trinket's ⤳ and pile icon, and per effect:
- `Triggered`: a when-glyph (▲ On win, ▼ On lose, ⤵+pile On enter, ⤓ When claimed, ☀ Round start, ☾ Round end, ◉+pile When full, ⟳ Each claim, ⚑ Game end) and a do-glyph with its number (📜 Draw, ● Gain Attention, ★ Gain points, 👀 Peek);
- `PileCap`: pile icon + cap; `TrinketCap`: yarn + cap; `PileScore`: pile icon + "+N"; `SneakyPrinted`: mask "="; `CounterRule`: "②" + the test's arrow.
- The forced-Snack badge on an own Snack in hand: pile icon + points.
Sizes: hand and table 112×150; tiles (held, Commanders, known opponent cards) 132 wide; attached Trinkets as 24 px chips.

**Terms linked to the glossary, for CATS-9** (`GLOSSARY` in `games/cats.tsx`, one sentence each, links `/draft/cats/wiki#glossary-<slug>`): Value, Sneaky value, Sleek, Fluffy, Scrappy, Sneaky, Cat, Mood, Snack card, Trinket, Commander, Pounce, Counter, Territory, Nap, Snack, Attention, Attention mark, Pile cards, Cards in hand, Score, Bonus, Pile points, Pile cap, Trinket cap, Pile bonus, Printed under Sneaky, Counter rule, Forced claim, Claim points, On win, On lose, On enter, When claimed, Round start, Round end, When full, Each claim, Game end, Draw, Gain Attention, Gain points, Peek. The sentences are mine, read from `cats_core.py`'s rules; CATS-9's wiki owns the glossary and should replace or confirm them. "Claim points" names a claim's "+N" button on hover without a link (a button cannot hold one). Until CATS-9's wiki lands, the links open a wiki with no Cats page.

## The words

Over the corpus's 25 states, drawn as the person sees them (`CatsScreen`: the header strip, the Rules button and the board):

| | Head | Budget |
|---|---|---|
| Largest face | 6 (seed 0 state 9, "That One Thing Off The Counter") | 8 |
| Outside the faces | 33 (seed 1 state 5; the header strip's 10 and Rules among them) | 40 |
| Screen | 55 (seed 0 state 11) | 100 |
| Log line | 8 (seed 0 state 7, "AI Opponent won: a Trinket forfeits the trick.", CATS-5's line) | 8 |

The largest outside count, word for word: `HYPERDRAFT CATS MATCH TURN AI Opponent Walker ⌥P pipeline Lab Rules Your turn play a card Them You Sleek: highest wins Tie: the Counter You won Your Snack forced the claim: Snack Log`.

Before: the play note counted 280 words on the old board's page at rest and 166 in its first screen. The base board (`git show 876b24019:frontend/src/games/cats.tsx`, rendered from `cats` alone on the same 25 states, in a scratch test since deleted) reached **286 words** on one screen (seed 0 state 13), against 55 now. It drew no flavor at the base: CATS-4 had already split it out of `text`.

## The walk

- `tests/play/test_walk_cats.py`, `WALK = CatsWalk()`: `game_mode` "cats"; `create_body` a human-against-bot match at "medium", the person's deck `DECKS[seed % 6]` (seeds 0 to 5 play each deck), the bot's `DECKS[(seed + 1 + seed // 6) % 6]`; `prepare` sets `rng_seed`; `offers` as the board lets the person press, only when it owes the move; `exact_reasons` True; `settle` returns at once and raises if a bot seat owes the move on a live game; `running()` sets nothing; `weight` 1 for a card, `max(1, points + 2)` for a claim.
- `max_actions = 48`: the longest walk over seeds 0 to 59 was 16 of the person's actions (seed 24: 9 plays, 7 claims), all 60 ending; three times that. Measured with a scratch script walking each seed (`scan_walks.txt`).
- Corpus seeds 0 and 1, the fewest over 0 to 59 that hold every frame: each holds a claim with two or more piles offered and one disabled, a trick the bot won with its claim, a Sneaky trick, the person's own Snack forced into Snack, and a Trinket attached; the person wins seed 0 (Couch Empire against Naptime Tyrants), the bot seed 1 (Naptime Tyrants against Snack Rush). `test_the_corpus_seeds_hold_every_frame_the_vitest_reads` checks that the committed seeds still hold all seven frames, so the wave's re-walk after CATS-7's refill change shows at once if a frame is lost (then pick new seeds with the same check).
- `storage/`: `ls storage` before and after `pytest tests/play` and after 60 scan walks: "No such file or directory" each time. A Cats match against the bot ends inside a request, after `/start`'s task has returned with the game unfinished, so `run_game_session` never archives it.

## The recording

`python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.<base|head>.json`, compared key by key (28 snapshots each): no key removed, **no value changed**, and only these keys added (count of occurrences):
- `mode_state.scores`, `.trinkets`, `.marks`, `.claim`: 28 each (the four new fields);
- `effects` on every visible card: hand 88, piles 26 + 59 + 38 a seat, Commanders 28 each, the current trick's cards 18 and 8, `last_trick`'s cards 26 and 26;
- `attaches` on Trinket cards: hand 15, `last_trick.counter.card` 2.

`tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[cats]` fails here (the other 14 pass); it is changed on purpose. No recording is committed; the wave's integration re-records Cats.

## Tests added, changed and deleted

Python, added:
- `tests/test_cats_server_board.py`: `test_every_state_sends_the_cores_numbers_and_each_claim_scores_its_preview` (18 seeded games; 62 claims, 66 disabled piles refused with their preview's reason and no state change), `test_sir_reginald_loafingtons_seat_has_a_nap_cap_of_8`, `test_the_forced_snack_preview_names_the_pile_and_the_points_the_claim_scores`, `test_after_a_trinket_pounce_the_forced_preview_claims_the_snack_alone`, `test_at_a_pounce_the_forced_preview_counts_two_copies_of_the_snack`, `test_a_full_snack_pile_forces_the_preview_into_attention`, `test_attached_trinkets_and_marks_are_sent_for_their_seat`, `test_every_visible_card_sends_its_effects_and_a_hidden_card_none[person|bot|spectator]`.
- `tests/play/test_walk_cats.py`: `test_a_seeded_walk_meets_no_break[0-5]`, `test_the_committed_corpus_is_a_fresh_walk[0|1]`, `test_a_corpus_difference_names_the_seed_the_state_and_the_path`, `test_the_corpus_folder_holds_its_seeds_only`, `test_the_corpus_seeds_hold_every_frame_the_vitest_reads`.

Python, outcome changed on purpose: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[cats]` (the added keys above).

Client, added: `frontend/src/games/cats.test.tsx` (20: the banner at a Pounce, a Counter, a claim, the bot's move and the end; the held trick of a Sleek win, a Countered Mood, a Sneaky trick, a forced claim and a tie; the claim's "+N" and a disabled pile's reason, the pile sent and its refusal, Reginald's cap, the forced-Snack badge; the 10 whole, the Value contrast, no rules text or flavor at rest with hover and right-click, a click plays a card only at the person's turn; the end screen and its outcome rule) and `frontend/src/test/corpus/cats.test.tsx` (33: the corpus loads; the word gate on each of the 25 states; flavor after a right-click; the claim, AI-won, Sneaky and forced-Snack frames; the end of each walk).

Client, changed: `frontend/src/components/game/CatsBoard.test.tsx` keeps "renders an empty placeholder when gameState.cats is missing"; its two tests of the deleted header and phase chips ("renders the round header + phase chips when given a valid cats payload", "routes the read-only board against the seat-relative Cats payload (no hook)") are replaced by "draws the board read-only: the seat to move by name, the hand, and nothing that acts" and "shows no end screen once the game is over, but the final totals in place".

## What happy-dom could not check, for BROWSER-cats

- The Value of 10 drawn whole on every face size (checked here only as `shrink-0 whitespace-nowrap` in the name's row).
- No pile spilling: a pile at rest is a 26×22 px stack glyph and its names show only in a hover tooltip, but its box's real width at 1024 px is not measured.
- The hand and the piles inside the first screen at 1024×768 and 1440×900 (the log drops below the board under the `lg` breakpoint, 1024 px).
- Nothing over the end screen: the board is `inert` and `aria-hidden` and `EndScreen` is the kit's z-[70]; the Inspector is z-[65] and the leave dialog z-45.
- The hover tooltips' places (a face's rules below it, an icon's term above it) not leaving the screen.
- Long press opening the Inspector on touch.

## What the brief asked that I did not do, and why

- **`effects` is not the only key added to a card.** A Trinket face shows the pile it attaches to (step 4, item 4), and that pile is `CardSpec.pile`, not an effect; without it a hand Trinket's pile could only be read by parsing its rules text, which the brief rules out. A Trinket's dict gains `attaches` (`d7f92d058`); the recording shows it as an added key only.
- **Steps 2, 3 and 4 are one commit** (`d8fad3cf0`): the hook's types and the board reading them compile only together.
- **The forced preview at a Counter reads `apply`'s claim when the Snack wins** (see "The payload as built"): the brief's two-card claim is wrong after a Trinket Pounce.
- **No browser checks** and **no introduction**, as the brief says (BROWSER-cats, CATS-9).
- **Drag to play is gone**: a click on a hand card at your turn plays it (the old click opened a dialog with Play). The play note found the drag worked; I kept one way to play, the plainer one.

## Breaks for others

- **CATS-9**: mount `IntroScreens` (with `useFirstMatchIntro('cats')`) in `frontend/src/pages/CatsGameView.tsx`, in `CatsScreen`, at the comment inside `GameViewLayout` above the board's wrapper; the Rules button is in the same wrapper. The glossary terms the board links are listed above (`GLOSSARY` in `games/cats.tsx`); the wiki's slugs must match `glossarySlug(term)`.
- **The cats_core owner (CATS-7 this wave, or the next)**: a public `forced_claim(state, seat, card) -> (pile, cards) | None`, the pile and the cards a trick won with `card` would be claimed with when the claim is forced, would let the mode drop its claim-state building (`_forced_claim` builds a `Trick` and calls `claim_piles`, and reads `apply`'s `Claimed` for a winning Counter).
- **CATS-7**: the refill change will change the Cats walks; the integration re-walks `--seed 0 --seed 1 --write` and `test_the_corpus_seeds_hold_every_frame_the_vitest_reads` says whether both seeds still hold every frame.
- **CATS-10**: the board needs nothing to seat the new bot: it reads only the payload, and the walk's `create_body` asks for "medium". A changed bot changes the corpus and the recording (re-walk, re-record).
- **SRV-3 (`frontend/src/types/game.ts`)**: `PlayerActionRequest` has no `pile_name`, the field the server reads for `CATS_CHOOSE_PILE`; `useCatsGame.ts` types it locally (`CatsRequest`).
- **The kit (coordinator to assign; not needed for this unit)**: `ActionLog`'s colors assume a dark ground, so a light board puts it in a dark panel; and a face that is itself a button holds `KeywordTip` links (an `<a>` inside `role="button"`; the board stops their clicks from playing the card). A `KeywordTip` that names a term without being a link, with the glossary link in its tooltip, would let faces stay plain buttons.
- **DEP-9 and FIN-8 (their corpus tests)**: under vitest with happy-dom, `new URL(path, import.meta.url)` is rewritten by Vite into an asset URL and the global `URL` is not Node's (fs refuses it); read the folder by a path string from `import.meta.url` (`frontend/src/test/corpus/cats.test.tsx`, `HERE`/`FOLDER`).
- **The wave's integration**: re-record `cats` (`test_client_state_matches_recording[cats]`).
- **The brief's proof 1 command** names `tests/test_cats_server_board.py` twice, so its tests run twice (140 where the glob alone gives 130).
