# CATS-8: The Cats board on the kit, the numbers it needs, and the first Cats corpus

Wave 5. Needs CATS-5 (wave 4: the server on the core, `mode_state.last_trick`, the log, `flavor` and `sneaky` on each card), FE-1 (wave 2: the client kit), FE-4 (wave 3: the log's cap) and PLAY-1 (wave 4: the seeded walk and the corpus), all merged at `ce560a848`. Runs beside CATS-7 (wave 5: the Hard bot and the refill rule), whose files are disjoint from this unit's. Later units that build on it: CATS-9 (wave 6, the wiki and the introduction), CATS-10 (wave 6, the swap) and BROWSER-cats (wave 7, the board in a real browser). Every later board unit copies this one, so keep its parts plain. Plan: `docs/draft-door/PLAN.md` §4.7 row CATS-8, §3.2, §3.3, §4.10 items 9 and 112, §4.12 item 10. Brief written 2026-12-14. Every line number below was read at `ce560a848`.

## Goal

The owner asked for far less text on screen, flavor only on a right-click, and what happens in a game made clear. Cats is the first game to ship the whole slice, and this is its board. Today a first-time player met these breaks (`cats.play.md`, `cats.md` §6):

- **Too much text.** 280 words on the page at rest, 106 of them flavor. Card faces carry their rules text and a joke in one clipped italic line.
- **Hidden outcomes.**
  - The result of a trick the bot won never shows: the next round is already on screen.
  - Nothing says whose move it is or that a pile must be picked.
  - There is no running score.
  - A forced Snack claim costs 6 points without a word.
- **A broken end.** Pile cards paint over the end box, which names no winner and has no button.
- **Unreadable cards.** Bartholomew's 10 reads "1(", and Fluffy Values are pale pink.
- **No help and no way out.** There is no log, no Rules button, and no control that leaves the match.

The server already sends most of what the board needs: `mode_state.last_trick`, one log line per core event, and each card's `flavor` and `sneaky`. It does not send the running score, the attached Trinkets, the Attention marks or what each pile's claim would score. This unit adds those four to `src/server/modes/cats.py` and redraws the board on the kit (`frontend/src/components/draft/`). It also adds the Cats walk and commits the first Cats corpus.

What a player sees when it is done:

- **One banner line** says whose move it is and what to do. Examples: "Your turn · play a card"; "You won the trick · pick a pile"; "AI Opponent's turn".
- **The last trick stays on screen** until the next one resolves:
  - both cards, labelled "You" and "Them";
  - the rule and what set it (a Category, or a Countered Mood by name);
  - the values compared, the hidden ones under Sneaky, and what settled a tie;
  - the winner, and the pile and points of the claim;
  - when the claim was forced, why ("Your Snack forced the claim: Snack −6").
- **The running score** for each seat, per pile and in total, with each pile's true cap: Sir Reginald's Nap reads 8, where today it reads 6. Each pile also shows its attached Trinkets and its Attention marks.
- **At a claim,** each pile the person may claim into shows "+N", the points that claim adds. A pile the person may not claim into is disabled and shows the core's reason on hover. An own Snack card in hand shows where a win with it would force the claim, and for how much, before it is played.
- **A card face** holds its name, Value, a Category icon, its Sneaky number and an icon with a number for each trigger: 8 words at most, and no rules text. Hover shows the rules text. A right-click or a long press opens the inspector with the flavor. Flavor is never in the page at rest.
- **The log** of both seats, its last 6 lines at rest, with the bot's moves stepped one at a time.
- **The end screen** names the winner and the cause in words, shows the final numbers, and offers Rematch and Back to Draft. Nothing paints over it, and nothing behind it stays live.
- **The header** gives a way out that asks "Leave the match?", and a Rules button. The `?` key works as before.
- **Gone:** the time of day, the quips, the empty-pile captions, the rule flavor lines, the phase bar's six chips, and the pile captions that state false rules ("+2 per Trinket", "capped at 12").

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`, and `docs/design/brand.md` (each game keeps its own identity).
- PLAN:
  - §3.2 (the rule for text), whole. §3.3 (what makes a game legible), items 1 to 7.
  - §4.2: "Files" (what "Cats frontend files" means), "Machine" (vitest's own `cacheDir`; `--minWorkers` with `--maxWorkers`), "Recordings", "Walks of a game whose loop runs in `/start`'s task" (Cats is not one), "New test files", "A tool names no generated path".
  - §4.3 rows: the kit (yours: `index.ts`'s one export; a board's log icons go through `ActionLog`'s `icons` prop), `frontend/src/types/game.ts` (SRV-3's), `frontend/src/pages/{AdminTraining,ReplayView}.tsx` and `SpectatorGameBody.tsx` (DEP-9's), `tests/fixtures/corpus/<game>/` (you create Cats'), `tests/server/snapshot_recorder.py` (SRV-3's).
  - §4.7 rows CATS-5 to CATS-10. §4.12 item 10 and the bullet "The kit" after the table.
- `docs/draft-door/games/cats.md`: §2 (lines 21-73, the rules a player reasons with), §6 "What a player meets" (lines 199-247), §7 units 5 and 6 (lines 267-274).
- `docs/draft-door/games/cats.play.md`: "The first minute" (lines 33-50), breaks 3, 4, 7 and 10 (lines 65-89), "What is not clear" (lines 93-121) and "Text" (lines 123-149).
- Reports:
  - `wave-2/reports/FE-1.md`: "Components" (lines 43-54), "Exported helpers" (lines 56-65), "Design calls" (lines 83-91), "How vitest's cache directory is set" (lines 93-103), and the notes for board units (lines 138-143).
  - `wave-3/reports/FE-4.md`: its `ActionLog` change (line 58) and its note for board units (line 306).
  - `wave-4/reports/PLAY-1.md`: "As built" (lines 265-370) and "What a board unit writes to add its game" (lines 423-449).
  - `wave-4/reports/CATS-5.md`: "The payload as built" (lines 121-168, the log templates and their icon keys), "Choices made where the brief left room" (lines 449-457), "Breaks for others" (lines 464-475).
- The code at `ce560a848`:
  - `src/server/modes/cats.py`, whole (476 lines): `_card_dto` (`:282-293`), `_hidden` (`:296-298`), `handle_action` (`:362-386`), `client_fields` (`:388-476`; `last_trick` `:447-467`; `mode_state` `:469-471`).
  - `src/engine/cats_core.py`, read only. You call `to_move`, `legal_actions`, `check`, `claim_piles`, `apply`, `score`, `cap` and `trinket_cap`, and use `CardSpec` and the effect types (`:126-178`). For the forced-Snack preview, read `src/ai/cats/plans.py:204-215` (`_forced_gain`), which computes the same thing from the core's public types.
  - The kit, whole: `ActionLog.tsx` (the `icons` prop `:71`, merged at `:158`; `LOG_LINES_AT_REST` `:76`), `TurnBanner.tsx`, `EndScreen.tsx`, `Inspector.tsx`, `RefusalNote.tsx`, `KeywordTip.tsx`, `index.ts`. Also `frontend/src/test/wordsAtRest.ts` (`checkAtRest`, `countWords`, `WORD_BUDGETS`).
  - `frontend/src/games/cats.tsx` (1,854 lines), `hooks/useCatsGame.ts` (169), `components/game/CatsBoard.tsx` and `CatsBoard.test.tsx`, `pages/CatsGameView.tsx`.
  - Models to copy: `pages/HSGameView.tsx:197-227` (Rematch from `match_config`) and `components/brand/GameViewLayout.tsx` (its props, lines 26-53). `components/lab/RulesSheet.tsx` exports `openRulesSheet()` (`:86`).
  - `tests/play/walk.py` (the protocol `GameWalk`, `:123`; `waits_on_person`, `:404`; the command, `:542`) and `tests/play/test_walk_scp.py`, whole: the model for your walk file.

## Files you own

- Cats frontend files: `frontend/src/games/cats.tsx`, `frontend/src/pages/CatsGameView.tsx`, `frontend/src/hooks/useCatsGame.ts`, `frontend/src/components/game/CatsBoard.tsx`, `frontend/src/components/game/CatsBoard.test.tsx`, and new test files beside them (for example `frontend/src/games/cats.test.tsx`).
- `frontend/src/components/draft/index.ts`: one line, the `LOG_LINES_AT_REST` export.
- `src/server/modes/cats.py`: the four `mode_state` fields and the cards' effect data (below). Nothing else in it.
- New: `tests/test_cats_server_board.py`, `tests/play/test_walk_cats.py`, `frontend/src/test/corpus/cats.test.tsx`, and `tests/fixtures/corpus/cats/`, the first Cats corpus, which you commit (§4.2).
- Your report: `docs/draft-door/wave-5/reports/CATS-8.md`.

## Scope against the plan's row

- **The cards' effect data.** The row asks for faces with trigger icons, and its `modes/cats.py` part lists only four fields. A face cannot draw a trigger icon from what is sent today: the card carries its rules text, and a client that parses rules text is a second copy of the rules. So each card's dict in the `cats` payload (`_card_dto`, `:282-293`) gains `effects`: the core's own effect data for the card (`CardSpec.effects`), one JSON dict per effect, for example `{"type": "Triggered", "when": "win", "do": "draw", "n": 1, ...}` from `dataclasses.asdict`. A hidden placeholder (`_hidden`) gets none. This is the only change to the `cats` payload, and it adds a key.
- **The caps go with the running score.** The board's pile badges hard-code the caps 8, 6 and 5 (`cats.tsx:67-98`). That is false for Sir Reginald's Nap (8) and Sunbeam (`cats.play.md` break 5). The running score field therefore carries each pile's cap, read from `cats_core.cap`.
- **The forced-Snack warning goes with the claim preview.** The row's "pile previews with points and the forced Snack" needs the warning before the card is played. Under the core, a forced claim is made at once, with no decision to show it at. The claim-preview field carries it.
- **The header.** The row does not name `GameViewLayout`. The play note found no way out of a match and no Rules button (break 1's last paragraph, "The first minute"), and §3.3 items 5 and 7 ask for both. `CatsGameView.tsx` is yours, so the board goes inside `GameViewLayout`, whose exits ask "Leave the match?" (FE-3), with a Rules button that calls `openRulesSheet()`. The layout itself is not edited.
- **No introduction here.** §3.3 item 7's introduction is CATS-9's content (W6, `frontend/src/draft/cats.ts`). Do not mount `IntroScreens`. Name in your report where CATS-9 should mount it.
- **No browser.** happy-dom has no layout, so the clipped "1(", the pile spill and the hand above the fold at 1024×768 cannot be measured in vitest. They are fixed in the code here, checked by structure where the DOM shows them, and listed in your report for BROWSER-cats (W7), which opens the board in a real browser (the owner's standing word: graphics and gameplay are tested apart, with whole-game browser runs at the end).

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **The introduction's mount is CATS-9's** (W6), which gains `frontend/src/pages/CatsGameView.tsx` for it. Leave a place for it in the layout and name the place in your report.
- **The forced preview stays in the mode**, computed as written. Name in your report the public `cats_core` function a later owner of `cats_core.py` may add for it.

## Do not touch

- The kit's other files (`ActionLog.tsx` and the rest) and `frontend/src/test/wordsAtRest.ts`. A kit change you need goes in your report; the coordinator assigns it.
- `frontend/src/types/game.ts` (SRV-3 this wave). The Cats types live in `useCatsGame.ts`, and `GameState.mode_state` is already `Record<string, unknown>`.
- `frontend/src/pages/ReplayView.tsx` and `frontend/src/components/spectator/SpectatorGameBody.tsx` (DEP-9 this wave). They render `<CatsBoard gameState={…} playerId={…} readOnly />` (`ReplayView.tsx:345`, `SpectatorGameBody.tsx:441`), so `CatsBoardProps` keep their names and types.
- `frontend/src/games/registry.ts` (it imports the `cats` deckbuilder module from `games/cats.tsx`, which keeps its export and shape). Also `frontend/src/draft/cats.ts` and `frontend/src/data/rulesSheets/cats.md` (CATS-9), `components/brand/*`, `components/lab/*`, `hooks/useCardInspector.ts`, `components/cards/*`, `vitest.config.ts`, `src/test/setup.ts`.
- `src/engine/cats_core.py`, `src/ai/**` and `tests/test_cats_core.py` (CATS-7 this wave). A core function you lack is computed in the mode from the core's public functions and types, or reported.
- `src/server/session.py` (MTG-9), `src/server/routes/*` and `src/server/modes/base.py` (SRV-3), `tests/server/*`, `tests/play/walk.py` (a game joins with one file and never edits it).
- `tests/test_cats_*.py` other than your new one. CATS-5's server tests must pass unchanged: `test_cats_server_core.py` checks that no hidden card's id reaches a payload, and now covers your fields too.
- `CLAUDE.md`.

## Change

Paths: `<run scratch>` is the run's scratch folder, whose full path the run's prompt gives. `<scratch>` is your own folder in it, `hd/w5/CATS-8/`. A path such as `hd/w4/CATS-6/` is inside `<run scratch>`.

Do the steps in this order. Commit each green step on its own.

### Step 0. Record the base

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py tests/play tests/server/test_client_state_snapshots.py` passes. Keep the output.
2. `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.base.json`.
3. The client, from `frontend/`, with a scratch `cacheDir` config (FE-1's report, lines 93-103): `npx vitest run --config <scratch>/vitest.config.ts --minWorkers=1 --maxWorkers=2 src/components/game/CatsBoard.test.tsx src/components/draft src/test`. Then `npx tsc --noEmit`. Keep both.
4. `ruff check --select F --output-format concise src/server/modes/cats.py`: keep the count (0 at `ce560a848`).
5. Reproduce §4.12 item 10 and §4.10 item 112 (the table under "Open items").

### Step 1. What the server sends (`src/server/modes/cats.py`)

Lay four fields into the `mode_state` that `client_fields` returns (`:469-471`), beside `last_trick`, relative to the viewer as everything else is (`"me"` and `"opponent"`). The names below are suggestions; name the ones you choose in your report, for CATS-9 and CATS-10.

- **`scores`**, per seat:
  - for each scoring pile, its points and its cap, from `cats_core.score(state, seat)` and `cats_core.cap(state, seat, pile)`;
  - `bonus`, `attention` (its pile cards plus marks, as `score` counts it) and `total`.
- **`trinkets`**, per seat: for each pile, the cards attached to it (`SeatState.attached`, as card dicts), and the seat's Trinket cap (`cats_core.trinket_cap`).
- **`marks`**, per seat: `SeatState.marks`.
- **`claim`**: what a claim would score, for the viewer only. It is None unless one of these holds:
  - **The viewer owes a claim:** `piles` gives each of the four piles either its points or its reason.
    - For a pile in `cats_core.claim_piles(state)[0]`, the points are the viewer's total after `cats_core.apply(state, Action(CLAIM_PILE, seat, pile=p))`, minus its total before.
    - For any other pile, the reason is `cats_core.check(state, <that claim>)`, word for word. The server answers a claim into that pile with the same words (`:378-380`).
  - **The viewer holds an own Snack card at a Pounce or a Counter it owes:** `forced` gives, for each such card, the pile a win with it would force the claim into and the points that claim would add. Compute it as `plans._forced_gain` does (`src/ai/cats/plans.py:204-215`): build the claim state with the core's public types, then call `cats_core.claim_piles` and `cats_core.score`.
    - When the viewer is the Counter, use the real Pounce card as the claim's other card, so the number is exact.
    - When the viewer Pounces, the other card is unknown. Say in the docstring how the number is computed then.
    - An own Snack's win is always forced: into Snack while it has room, else into Attention (rule 6).
- **`effects`** on each visible card's dict (`_card_dto`): see "Scope against the plan's row".

Rules for all of it:

- Each value comes from the core's own functions or data. No rule is written again in the mode.
- No field holds the id of a card the viewer cannot see.
- `apply` on a frozen state changes nothing, and nothing here is stored on the session.
- The fields reach a spectator (viewer None, seat 0 as "me") as they do today.

**The server test**, `tests/test_cats_server_board.py`, through `create_match`, `handle_action` and `get_client_state`, over seeded human-against-bot games (seed the state's `rng_seed`, as CATS-5's tests do):

- at every state, `scores`, `trinkets` and `marks` equal the core's numbers for both seats;
- at each of the person's claim decisions:
  - the person's `scores` total after the claim equals the total before, plus the preview of the pile claimed (the row's proof: "the running score and each pile's preview equal what the next claim scores");
  - a claim into a pile the preview disables is refused with the preview's reason, and every seat's state is unchanged;
- a seat whose Commander is Sir Reginald Loafington has a Nap cap of 8;
- the forced preview: the person is the Counter and holds an own Snack, its Snack pile at 4, against a Pounce it beats. The preview names Snack and the points. Playing it makes that claim: `last_trick.forced` is set, and the points match. A position built with `cats_core.position` behind a session is fine, if the mode's accessors read it;
- every visible card's `effects` equals its spec's effects, as dicts;
- no id of a hidden card appears in any of the new fields.

Record again (`--out <scratch>/cats.step1.json`) and compare with `cats.base.json`. The only differences must be the added keys: the four `mode_state` fields and each card's `effects`. Every other value is equal, because the game is the same. Commit.

### Step 2. The kit's index

`frontend/src/components/draft/index.ts` line 6 also exports `LOG_LINES_AT_REST` from `./ActionLog` (§4.10 item 112). Commit with step 3.

### Step 3. The hook (`frontend/src/hooks/useCatsGame.ts`)

- Type the whole payload the board reads, here and not in `types/game.ts`:
  - `cats` with the new `effects` on a card, and `flavor` and `sneaky` (CATS-5 sends them; the type lacks them);
  - `mode_state` with `last_trick` and the four new fields;
  - the `game_log` entries (the kit's `LogEntry`).
- Delete the types and values the server never sends: the phases `stretch`, `resolve` and `curl_up`, `tapped` ("knocked over"), and the action `CATS_END_ROUND`.
- Return what the board needs: the state, the `mode_state`, the log, the person's player id, both seats' names, `match_config`, and `submit(action)`. `submit` resolves to `{ ok, reason }` for the kit's `useRefusal`, in place of writing the store's error.
- The header comment (lines 1-15) says what is true after your change.

### Step 4. The board on the kit (`games/cats.tsx`, `components/game/CatsBoard.tsx`, `pages/CatsGameView.tsx`)

The board keeps its cozy look (`docs/design/brand.md`), and the faces and piles keep their glyphs. It changes what it says, where, and how much. `CatsBoardInner` takes what step 3 returns, plus `readOnly`.

**Delete** (each holds words a player reads at rest, or a false rule):

- `TIME_OF_DAY` and `timeOfDayFor` (`:109-121`), with the header's "A day in the life of a cat" and the time of day (`RoundHeader`, `:309-362`);
- `EMPTY_PILE_FLAVOR` (`:123-129`), `RULE_FLAVOR` (`:131-139`), `IDLE_QUIPS` (`:141-151`) and `IdleQuipLine` (`:754-786`);
- `PHASE_ORDER` (`:100-107`) and `PhaseIndicator` (`:364-414`): it lists six phases, three of which the server never sends, with a sentence in each chip's title;
- `PILE_META`'s helpers (`:67-98`), which claim "+2 per Trinket" and "capped at 12", and its hard-coded caps;
- "Leading this round: you" (`:349`): "lead" means "plays second" here, the reverse of what a player expects;
- the knocked-over indicator (`:1255-1272`) and every `tapped` style in `CatCard`;
- `EndOfDayOverlay` and `ScoreColumn` (`:1366-1434`);
- the native `title={card.text}` on faces (`:1166`, `:1304`), and the click-to-inspect path through `useCardInspector` (`MyHand`, `:871-904`).

**Build**, each from the kit where the kit has the part:

1. **Banner** (`TurnBanner`): above the board, always in the first screen. Its turn and its prompt come from `phase`, `lead_player` and `current_trick.winner`. The person owes a Pounce when the phase is `pounce` and the opponent leads; a Counter when the phase is `counter_pounce` and the person leads; a claim when the phase is `claim` and the person won. Each prompt is a handful of words.
2. **The trick and the last trick.**
   - Two fixed slots, "You" and "Them", whose sides never swap. The Pounce and Counter roles are a small icon with a tooltip.
   - Until the next trick resolves, the slots hold `mode_state.last_trick`:
     - the rule, and `set_by` when a Mood set it;
     - the two values (`values`, the Pounce's first);
     - `tie` when a tie was settled;
     - the winner's glow on the winner's card only. Today both cards glow when you win and neither when you lose (`cats.md` §6);
     - the pile and its points;
     - `forced` in words.
   - Every word of it counts against the 40 outside the faces.
3. **Piles.** Each seat's four piles show:
   - an icon, the card count over the cap, and the running points, from `scores`;
   - the attached Trinkets as icons;
   - the Attention marks on Attention.

   At rest a pile is a compact stack, not a fan of every card. Its cards' names show on hover or focus, mounted only while shown. A late-game fan of 30 named cards would break the screen's 100 words, and the play note saw fans spill over the hand label.
   - At the person's claim, each pile with points in `claim.piles` is a button marked `data-primary-action`, showing "+N".
   - Every other pile is disabled inside `DisabledReason`, with the reason the server sent.
   - A refused submit shows its reason in `RefusalNote`, at the piles or the hand.
4. **Faces** (`CatCard`, `CommanderCard`, the hand and pile faces). Each face's root carries `data-card` (the word counter's face marker; none does today). It holds:
   - the name and the Value;
   - the Category as an icon (`CategoryGlyph` exists), not a word;
   - the Sneaky number (`sneaky`) as a second number, marked by an icon;
   - for a Trinket, the pile it attaches to as an icon;
   - one icon with a number for each `Triggered` effect, from `effects`. For example a draw icon with "1" on a "When this wins" card.

   A face holds 8 words at most and no rules text. Hover shows the rules text (§3.2 rule 2). Every icon and number has a tooltip that names it (`KeywordTip` with `game="cats"`; the glossary entries arrive with CATS-9's wiki, so say in your report which terms you linked).
   - **The Value never clips.** Today the name and Value share a row, and the card's `overflow: hidden` cuts the 10 to "1(" (`:1166-1192`). The Value must not shrink or wrap; the name gives way.
   - **The Value is readable.** It is drawn in the Category tint (`:1141`, `CATEGORY_TINT` `:60-65`), and Fluffy's `#e3c9b8` on the cream face is hard to read. Every Value color has a contrast of at least 4.5:1 against its face background (WCAG), checked by a test.
5. **Inspector** (`Inspector`, `useInspector`). A right-click or a long press on any face opens it: name, Value and Sneaky value, Category with its one sentence, the rules text, the flavor. Flavor is in the DOM only while it is open. Escape and a click outside close it. It never covers the piles marked `data-primary-action`.
6. **Log** (`ActionLog`): `entries` is `game_log` and `viewer` is the person. `icons` maps CATS-5's seven Cats keys (`trick`, `claim`, `attention`, `score`, `peek`, `shuffle`, `end`) onto glyphs; `play`, `set`, `discard`, `draw` and `turn` are the kit's. `onStep` lights the cards in `card_ids`. `ActionLog.tsx` is not edited.
7. **End** (`EndScreen`), once `game_over`:
   - The outcome comes from `final_scores` (`me` against `opponent`; equal totals go to more Attention, then a draw).
   - The cause in words, for example "Bot won on Attention, 19 to 19" or "You won, 24 to 15".
   - The numbers: each pile's points and the total, for both seats.
   - `onRematch` creates and starts a match from `match_config`, as `HSGameView.tsx:197-227` does, and opens it at `/game/<id>/cats`. `onBack` goes to the Draft page.
   - While it shows, the board behind it is `inert` and `aria-hidden="true"`. So nothing behind stays live, and the word counter reads the end screen alone. The header never reads a round above 9.
8. **Read-only** (`CatsBoard`, for Watch and replays): the same drawing with no action, no refusal note and no `EndScreen` (the replay and spectator pages own their end). Show the final scores in place instead. Keep `CatsBoardProps` as they are.
9. **The view** (`CatsGameView.tsx`): the board inside `GameViewLayout`:
   - `mode="cats"`, the match id, `turn` the round, both names;
   - `live` until the game is over, so its exits ask "Leave the match?";
   - a visible Rules button that calls `openRulesSheet()`.

   The stale comment "Currently mock-data only" and its "Backend integration TODO" (`:8-9`) go.

Tests beside the board (`CatsBoard.test.tsx`, which tests the phase chips today, and a new `games/cats.test.tsx` if you like), on hand-built payloads:

- the banner's prompt at each of the person's three decisions and on the bot's move;
- the held trick's words for a Sleek win, a Countered Mood, a Sneaky trick and a forced claim;
- a disabled pile shows its reason on hover;
- the Value contrast test;
- a Value of 10 is rendered whole, in an element that does not shrink;
- read-only mode renders no button and no `EndScreen`.

Commit.

### Step 5. The Cats walk (`tests/play/test_walk_cats.py`)

One file, as PLAY-1's report says (lines 423-449), defining `WALK = CatsWalk()`:

- `game_mode = "cats"`.
- `create_body(seed)`: a human-against-bot match at `"medium"` (the legacy bot the server seats until CATS-10), the person's deck and the bot's chosen by the seed. Seeds 0 to 5 must play each of the six decks as the person's.
- `prepare(session, seed)`: `session.game.state.rng_seed = seed`. The core's seed is one draw from that RNG at setup (`modes/cats.py:319`).
- `offers(state, seat)`: what the board lets the person press, and only when the person owes the move (step 4, item 1's rule):
  - at a Pounce or a Counter, one `CATS_PLAY_CARD` per hand card;
  - at a claim, one `CATS_CHOOSE_PILE` per pile in `mode_state`'s claim preview (`pile_name` is `pile_<pile>`), each enabled with its points or disabled with its reason.
- `exact_reasons = True`: the server refuses a disabled pile with the preview's words.
- `settle`: returns at once. `handle_action` plays the bot's moves before it answers, and `/start`'s task ends after the first push (PLAY-1, "How the walk waits"), so there is nothing to await. Check that the session then waits on the person or is finished.
- `running()`: a context that sets nothing, unless your check finds something to set. Show, by listing it before and after a walk, that the walk writes nothing under `storage/`.
- `weight`: your seeded bias, for example claims weighted by their points.
- `max_actions`: about three times the longest walk you measure. A Cats game is at most 9 plays and 9 claims.

Tests, as `test_walk_scp.py` has them: the walks of seeds 0 to 5 meet no break; the corpus test; the folder test.

**The corpus.** Choose the fewest seeds whose walks between them hold each frame the vitest needs:

- a person's claim with two or more piles offered and one disabled;
- a trick the bot won, with its claim;
- a Sneaky trick;
- a person's win with its own Snack, forced into Snack;
- a Trinket attached;
- a game the person wins and a game the bot wins.

Write them with `python3 -m tests.play.walk cats --seed <n> ... --write`. Name in your report which seed holds which frame, and each file's size.

Commit.

### Step 6. The corpus renders (`frontend/src/test/corpus/cats.test.tsx`)

This is §3.2's check on Cats, and the rendered test of what a player sees. For every state of every file in `tests/fixtures/corpus/cats/`, render the board as the person sees it: the walk's `person` is the viewer, with the state's `cats`, `mode_state`, `game_log` and names. Then:

1. **The word gate:** `checkAtRest(root, { flavors })` returns no problem. `flavors` is every `flavor` string of every card in that state. It covers faces of 8 words at most, a screen of 100 at most, 40 at most outside the faces, log lines of 8 at most, and no flavor anywhere in the DOM. Report the largest counts met, and the state that met them.
2. **Flavor only after a right-click:** on a state with a hand, fire `contextmenu` on a hand face. The Inspector shows that card's flavor. Escape closes it, and the flavor leaves the DOM.
3. **The frames** the row names, each from its corpus state:
   - **claim:** the banner's prompt, each offered pile's "+N" equal to the preview, a disabled pile's reason;
   - **AI-won:** the held trick names the bot's card as "Them", the rule, the values, the pile and the points;
   - **Sneaky:** the hidden values;
   - **forced Snack:** the forced reason and points;
   - **end:** `EndScreen` names the winner and the cause, with Rematch and Back to Draft, and Escape calls Back.

Reading the files: the test needs Node's `fs` and `zlib`. `frontend/tsconfig.json` loads only `vitest/globals` types, and no `@types/node` is installed, so `import … from 'node:fs'` fails `tsc`. Measured by the brief writer with the client's `tsc`: `error TS2307: Cannot find module 'node:fs'`. A form that type-checks (measured the same way): `process.getBuiltinModule('node:fs')` and `('node:zlib')`, reached through `globalThis` behind a small local type. Node 25.8 runs the client tests here, and has `process.getBuiltinModule`. Keep the reader in this file. DEP-9 and FIN-8 write their own corpus tests this wave, and a shared reader is a later unit's.

Commit.

## Open items the planner gave this unit

Reproduce each at the base first, and keep the output.

| # | Item | Found by | Step | Reproduce |
|---|---|---|---|---|
| §4.12 10 | The server sends no running score, attached Trinkets, Attention marks or pile previews; the log's Cats icon keys | CATS-5 | 1; 4, item 6 (the icons) | `get_client_state(person).mode_state` holds only `last_trick`. `ActionLog`'s `LOG_ICONS` has no `trick`, `claim`, `attention`, `score`, `peek`, `shuffle` or `end` (`ActionLog.tsx:49-62`) |
| §4.10 9 | `card_def.flavor` and `CardSpec.sneaky` for the faces | CATS-4 | 4 | CATS-5 sends both on every visible card (`_card_dto`, `:291-292`). `useCatsGame.ts`'s `CatsCard` (`:39-47`) types neither, and no face draws them |
| §4.10 112 | `LOG_LINES_AT_REST` is not exported from the kit's index | FE-4 | 2 | `grep LOG_LINES_AT_REST frontend/src/components/draft/index.ts` finds nothing |

## Proofs

Run the Python ones from your worktree root with `PYTHONPATH=.`, and the client ones from `frontend/` with your scratch `cacheDir` config and `--minWorkers=1 --maxWorkers=2`. For each, give the command and the last lines of its output.

1. **The server.** `python3 -m pytest -q -p no:cacheprovider tests/test_cats_server_board.py tests/test_cats_*.py` passes, CATS-5's tests unchanged among them.
2. **The walk and the corpus.** `python3 -m pytest -q -p no:cacheprovider tests/play` passes: SCP's 23 tests and yours.
   - The same seeds walked twice, under `PYTHONHASHSEED=1` and `2`, give the committed JSON.
   - `node -e` reads each corpus file (PLAY-1's proof 4).
3. **The client.**
   - `npx vitest run src/test/corpus/cats.test.tsx src/components/game src/games src/components/draft src/test` passes.
   - The whole client suite passes once at the end.
   - `npx tsc --noEmit` exits 0.
   - `npm run build -- --config <scratch>/vite.config.ts --outDir <scratch>/dist --emptyOutDir` exits 0.
   - `hd-bots/frontend/node_modules/.vite` keeps its mtimes.
4. **The word gate bites.** Plant a fault in your own board: render one card's flavor on its face, then give one face a ninth word. Show the corpus test failing on each, then restore with `git checkout -- frontend/src/games/cats.tsx`.
5. **Words before and after.** The largest at-rest counts over the corpus at your head: per face, outside the faces, and in total. Beside them, the play note's 280 words, 166 in the first screen, for the old board. If you can, also give the base board's counts on the same states, rendered from `cats` alone.
6. **The kit is untouched but for one line.** `git diff <base>..HEAD -- frontend/src/components/draft` shows only `index.ts`'s export.
7. **`ci_quick.sh cats`.** `scripts/ci_quick.sh --base <wave-5 base> cats` exits 0, with its frontend step. No file of yours is in its shared list.
8. **The server imports.** `python3 -c "import src.server.main"` exits 0.
9. **Lint.** `ruff check --select F --output-format concise` on `src/server/modes/cats.py` and your new Python files reports 0.
10. **suite_diff** (PLAN §2.1), at your last code commit. Each difference is one of these:
    - your new ids, all passed;
    - `tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]`, changed on purpose (below);
    - anything else, named with its cause.

    Rerun each differing id twice at the base and twice at your head. One that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- How Cats plays: no rule, no bot, no deal. The walk and the recording play the same game as at the base. Only what is sent grows.
- Every key and value type of the `cats` payload that exists today. `effects` is added, and nothing is removed from what the server sends.
- `CatsBoardProps` (`gameState`, `playerId`, `readOnly`) and the `cats` deckbuilder module's export.
- The kit's components, the word counter, and every other board.
- The two requests the client sends (`CATS_PLAY_CARD` with `card_id`, `CATS_CHOOSE_PILE` with `pile_name`).

## Recordings

- **The client-state recording.** Step 1 changes what the server sends, so `tests/fixtures/client_state/cats.json.gz` differs from a fresh recording.
  - Record to scratch at the base and at your head, and name each difference: only the added keys, with every other value equal.
  - List `test_client_state_matches_recording[cats]` as changed on purpose. Commit no recording (§4.2). The wave's integration re-records on the merged head.
- **The corpus.** You create `tests/fixtures/corpus/cats/` and commit its first walks (§4.2: the unit that creates a game's folder commits its first corpus).
- **CATS-7, in the same wave, changes the refill rule.** The walks may play differently on the merged head. The wave's integration walks the corpus again with `--write`, names each difference against both reports, and applies it. Write the seeds and the frames each must keep, so the integration can check the new walks still hold every frame your vitest reads.

## Rules every wave-5 unit follows

- **Base.** `ce560a848` (wave 4 merged with its closing, on `hd-bots`), or the commit the run's prompt names. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run or a planted fault. Never work in the coordinator's checkout: two servers run from it, on the ports 8130 and 5273, and you start no server.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full Python suite and the whole client suite once, at the end. Vite and vitest run with your own `cacheDir`, so `hd-bots/frontend/node_modules/.vite` is left alone. Start no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **suite_diff on one machine.** The run's prompt names the wave's base files. At the time of writing they are `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848` on the Linux suite box; pytest's last line there is `249 failed, 16693 passed, 216 skipped, 158 xfailed`. Make your head's files the same way, after your last commit: `SUITE_TOOLS=<run scratch>/hd/base5 <run scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Scratch files, configs, XML and recordings go in the scratch folder the run's prompt names, never `/tmp` and never the repository. The corpus files are the one exception, and hold no path.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed; the corpus files with their sizes.
- Each proof: the command and the last lines of its output.
- The payload as built: each new `mode_state` field's name and shape with an example from your recording, the cards' `effects` shape, and how `claim.forced` is computed at a Pounce.
- The board as built:
  - the kit parts it mounts, and where;
  - the banner's prompts;
  - the held trick's words;
  - what a face shows, and which icon stands for what;
  - which terms link to the glossary, for CATS-9.
- The words: the largest at-rest counts over the corpus at your head, and the counts before.
- The walk: the seeds, `max_actions` and how you measured it, which corpus seed holds which frame, and the `storage/` check.
- The recording: each difference with its cause.
- Every test id added, and every id whose outcome or body changed, with the reason.
- What happy-dom could not check, one line each, for BROWSER-cats: the 10 drawn whole, no pile spilling, the hand and the piles inside the first screen at 1024×768 and 1440×900, nothing over the end screen.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each. Include:
  - where CATS-9 should mount the introduction;
  - any kit change you needed;
  - anything CATS-10 needs from the board to seat the new bot;
  - the public core function the next owner of `cats_core.py` should add for the forced preview.
