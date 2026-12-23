# CATS-9: The Cats wiki, its two-screen introduction, and the old rules documents deleted

Wave 6, cut from `hd-bots` at the wave's base `910384974` (waves 1 to 5 merged with wave 5's landing). Needs CATS-5 (wave 4: the server on the core), CATS-8 (wave 5: the board on the kit, the board's `GLOSSARY` and the introduction's place) and FE-2 (wave 2: the wiki shell and its checks), all merged at the base. CATS-10 (the swap) is a late unit: it is cut from the wave's branch after every early unit, this one included, has merged there (the checker, 2026-12-15), and its files are disjoint from this unit's. It retunes the decks and Moods this wiki reads, so every number and card on the page is read from the code (steps 1 and 2), and CATS-10 keeps this unit's wiki test passing on its retune. Later units that build on it: BROWSER-cats (wave 7, the game in a real browser), and every game's wiki and introduction unit, which copies this one. Plan: `docs/draft-door/PLAN.md` §4.7 row CATS-9, §3.4, §3.5, §2.6 (the `/rulebook` row), §4.10 item 10, §4.12 item 11, §4.13 row "CATS-8 | Who mounts the Cats introduction", §6 asks 8 and 10. Brief written 2026-12-15. Every line number below was read at `910384974`.

## Goal

The owner asked for a wiki and a two-screen introduction for every game: a manual with exact numbers, a glossary, every served card, no strategy, and "here's the very basics of how to play" in a couple of screens. Cats is the first game to ship both, and every later game copies this unit. Today:

- `/api/wiki/cats` answers 404 "No wiki for cats yet.", and every glossary link the Cats board draws (`KeywordTip`, `/draft/cats/wiki#glossary-<term>`) opens a page that says so.
- `?` and the Rules button open `frontend/src/data/rulesSheets/cats.md`, a hand-written sheet.
- `docs/cats_rulebook.{md,html,pdf}` (and the script that builds them, `docs/templates/cats_rulebook_build.py`), `docs/games/cats.md` and `docs/strategy/cats.md` state rules the core no longer runs (the old Snack rule, dead Commander effects, `CATS_KNOCK_OVER`, `cats_adapter`), and nothing in the client links to them.
- A first match opens straight onto the board, with no introduction.

What a player sees when it is done:

- **`/draft/cats/wiki`** shows the Cats manual (a round, the trick and its rules, claims and piles, scoring, hands and the refill, Moods, Trinkets, Commanders, the end), the glossary, every card of the six served decks (face, full rules text, flavor, stats) and the six deck lists. Every number on it is read from the code.
- **`?` and the Rules button** on a Cats match show that wiki in the slide-over (FE-2 built the switch: once `rulesSheets/cats.md` is gone, the slide-over shows the game's wiki), and never leave the match.
- **Every glossary link the board draws lands on an entry** whose sentence is the one its tooltip shows.
- **The first Cats match in a browser opens the introduction**: two screens, at most 60 words each, every game term linked to the glossary, with real card faces. It closes with Escape or Close, and a control beside Rules opens it again.
- **The stale documents are gone**, and the comments that cited them point at the wiki.

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`, `docs/design/brand.md`.
- PLAN:
  - §3.4 (the introduction) and §3.5 (the wiki and its six checks), whole. §3.2 rules 5 and 6 (words at rest; every keyword links to its glossary entry).
  - §2.1 (the proof rule) and §2.6 (the `/rulebook` row: a command stops covering a game when its wiki ships).
  - §4.2: "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files", "A tool names no generated path", "Proof greps".
  - §4.3 rows: the kit (`frontend/src/components/draft/*`, FE-5's this wave: you use it and edit none of it), `frontend/src/components/lab/*` (no wave-6 owner but FE-5's `GameViewLayout.tsx`), `.claude/commands/*.md` (CATS-10 holds five commands this wave, SCP-8 `new-set.md`).
  - §4.7 rows CATS-8, CATS-9, CATS-10. §4.10 item 10, §4.12 item 11, §4.13's CATS-8 rows, §6 asks 8 and 10.
- `docs/draft-door/games/cats.md`: §2 (lines 21-73), §6's paragraph "Rules, wiki and introduction today" (lines 244-247), §7 units 12 and 13 (lines 297-304). `docs/draft-door/games/cats.play.md` "The first minute" (lines 33-50).
- Reports:
  - `wave-2/reports/FE-2.md`, whole: "The contract a game's wiki unit follows", the verb table, and the slide-over's switch.
  - `wave-2/reports/FE-1.md`: `IntroScreens` and `KeywordTip`.
  - `wave-3/reports/CATS-4.md`, its "Breaks for others" (the glossary terms "pile cards", "behind", "As Counter"; `served_payload`).
  - `wave-5/reports/CATS-8.md`: "The board as built" (lines 162-188, the `GLOSSARY` terms) and "Breaks for others" (line 252, where the introduction mounts).
  - `wave-5/LANDING.md`, "CATS-7": the corpus seeds are now (0, 3).
- The code at `910384974`:
  - `src/wiki/__init__.py` (the six checks, lines 37-62), `render.py`, `schema.py`, `testing.py`, `checks.py` (read; FE-2's, not edited); `src/server/routes/wiki.py` (`WIKI_GAMES`, `:14`, already holds `cats`); `tests/wiki/wiki_shell_fixture.py` (a whole `build()`, the model).
  - `tests/cards/cats/test_cats_cards_census.py` (`served_payload`, `:16-31`), `tests/cards/cats/cats_card_kit.py` (`CARDS`, `MODULE`, `:20-28`), `tests/cards/cats/test_cats_cards_text.py` (check 4 today).
  - `src/engine/cats_core.py`: the rules docstring (`:14-74`), the constants (`:85-104`: `ROUNDS`, `HAND_SIZE`, `CAPS`, `TRINKETS_PER_PILE`, the four `FORCED_*` sentences), `spec_of` (`:217`), `cap` (`:577`), `trinket_cap` (`:582`), `_pile_points` (`:697-711`, whose scoring numbers are literals) and `score` (`:714`), `position` (`:1094`).
  - `src/cards/cats/CATS/decks.py` (`CATS_DECKS`) and the card lists in `src/cards/cats/CATS/*.py`.
  - The kit: `frontend/src/components/draft/IntroScreens.tsx` (`IntroContent`, `useFirstMatchIntro`), `checkIntro.tsx`, `KeywordTip.tsx` (`glossaryHref`).
  - `frontend/src/games/cats.tsx`: `GLOSSARY` (`:107-153`), `inspectorCard` (`:447-461`), `Tip` (`:470-479`), `CatFace` (`:941`, not exported).
  - `frontend/src/pages/CatsGameView.tsx` (109 lines): `CatsScreen` (`:33-57`), the comment where the introduction mounts (`:42`), the Rules button (`:44-50`).
  - `frontend/src/draft/cats.ts` (37 lines; the stale comment at `:22`), `frontend/src/draft/index.ts` (`DraftGame`, which has no introduction field).
  - `frontend/src/components/lab/RulesSheet.tsx` (`:1-21`, the sheet-or-wiki rule) and `RulesSheet.test.tsx` (`:115-125`, which asserts every game's sheet exists; `:143-162`, the Cats wiki case).
  - `frontend/src/pages/DraftWiki.tsx` and its test.
  - `tests/conftest.py` (`:45` `wiki/**` is the shared domain; `:72` the Cats rules).

## Files you own

- New `src/wiki/cats.py`.
- New `tests/cards/cats/test_cats_cards_wiki.py` (the census, the proofs and the page's numbers; see "Scope against the plan's row").
- `frontend/src/draft/cats.ts` (the introduction's content; the comment at `:22`), new `frontend/src/draft/cats.test.tsx`.
- `frontend/src/pages/CatsGameView.tsx` (the introduction's mount and the control that reopens it), new `frontend/src/pages/CatsGameView.test.tsx`.
- `frontend/src/games/cats.tsx`: the `GLOSSARY` table, and an export of the face the introduction draws. Nothing else in it.
- `frontend/src/components/lab/RulesSheet.test.tsx`: the per-game sheet case only (`:115-125`).
- Deleted: `frontend/src/data/rulesSheets/cats.md`, `docs/cats_rulebook.md`, `docs/cats_rulebook.html`, `docs/cats_rulebook.pdf`, `docs/templates/cats_rulebook_build.py`, `docs/games/cats.md`, `docs/strategy/cats.md`.
- Comment lines only: `src/cards/cats/__init__.py` (`:4-5`), `src/cards/cats/CATS/__init__.py` (`:14`). `src/engine/cats.py` only if a line of it cites a deleted document (none does at the base: its 41 lines were read).
- `.claude/commands/rulebook.md`: one rule (step 7).
- Your report: `docs/draft-door/wave-6/reports/CATS-9.md`.

## Scope against the plan's row

- **The wiki test lives in `tests/cards/cats/`, not `tests/wiki/`.** The planner's file list names `tests/wiki/test_cats_wiki*.py`. `tests/conftest.py:45` puts `tests/wiki/**` in the shared domain, so `ci_quick.sh cats` would not run it, and FE-2's contract places a game's census at `tests/cards/<game>/`. `tests/cards/` has no `__init__.py`, so each basename must be unique in the suite (PLAN §4.9's rule): the file is `tests/cards/cats/test_cats_cards_wiki.py`.
- **`src/wiki/cats.py` does not import the census test.** The row says the module "takes its card keys from `served_payload`", but `src` imports nothing from `tests` (PLAN §4.6, CORE-4's row). The module builds its cards from the same sources `served_payload` reads (`CATS_DECKS`, the card lists, `spec_of`, each card's `text` and `flavor`), and the new test asserts that the wiki's card keys and `text_sha` values equal `served_payload()`'s. `test_cats_cards_census.py` is not edited: CATS-10, beside you, edits it if its retune takes a card out of every deck.
- **The board's glossary.** The wiki owns the glossary (§3.5). The board's `GLOSSARY` (`games/cats.tsx:107-153`, 43 terms, CATS-8's sentences) is what every tooltip and link on the board reads. The two must say one thing: the wiki's glossary holds every term of `GLOSSARY` with the same sentence, and the new test fails when they differ. So `games/cats.tsx`'s `GLOSSARY` is yours this wave (no other wave-6 unit holds a Cats frontend file; FE-5 fixes the kit without a board edit).
- **The introduction's content lives in `draft/cats.ts` as its own export,** not as a `DraftGame` field: `frontend/src/draft/index.ts` is no unit's file this wave, and `IntroScreens.tsx`'s docstring says the per-game draft files hold the content as data. A field on `DraftGame` is a later unit's choice.
- **`RulesSheet.test.tsx`.** Its per-game case (`:115-125`) asserts that every game's sheet file exists, so deleting `cats.md` flips it. No wave-6 unit holds the lab's tests, and the flip is this unit's intended change, so the case is yours: it checks the sheet of each game that still has one, and Cats' wiki case (`:143-162`) runs on the real sheet map. Step 5.
- **`/rulebook`.** §2.6: "the command stops covering a game when its wiki ships". Cats is the first wiki, so this unit writes the rule once for every game (step 7), and later wiki units edit no command.
- **The fire census (check 5)** needs the Hard ladder run on the served decks, which CATS-10 retunes this wave. This unit reads it at its base and reports it; CATS-10's proof gates it on the retuned decks.

## Do not touch

- The kit (`frontend/src/components/draft/*`), `frontend/src/test/wordsAtRest.ts`, `frontend/src/draft/index.ts`, `frontend/src/components/lab/RulesSheet.tsx`, `frontend/src/pages/DraftWiki.tsx`, `src/wiki/{__init__,render,schema,checks,testing}.py`, `src/server/routes/wiki.py`. A change you need there goes in your report.
- `frontend/src/test/corpus/cats.test.tsx` and `tests/play/test_walk_cats.py`: `CatsScreen`'s new props are optional, so the corpus renders as before.
- `frontend/src/draft/draft.test.tsx` (FE-0's). If a Cats case in it flips once the sheet is gone, name it in your report with its new expectation (§4.2, "Tests a deliberate change flips").
- CATS-10's files: `src/engine/cats_core.py`, `src/engine/__init__.py`, `src/ai/cats/*`, `src/ai/cats_adapter.py`, `src/server/modes/cats.py`, `src/cards/cats/CATS/{decks,moods,commanders}.py`, `tests/ai/cats/*`, `tests/test_cats_*.py`, `tests/cards/cats/test_cats_cards_{census,moods,commanders}.py`, `.claude/commands/{new-game,build-decks,ng-plus,ultra-loop,brainstorm-variants}.md`.
- Every other card behavior test in `tests/cards/cats/`; card texts and the core's rules.
- `src/server/strategy_doc.py`: it seeds `storage/strategy/<mode>.md` from `docs/strategy/<mode>.md` and writes a stub when a game has none (`:58-66`), so deleting `docs/strategy/cats.md` needs no change there.
- `docs/yard/research/*` (dated records that cite deleted Cats documents stay, PLAN §7) and `docs/draft-door/**` but your report.
- `CLAUDE.md`.

## Change

Paths: `<run scratch>` is the run's scratch folder, whose full path the run's prompt gives. `<scratch>` is your own folder in it, `hd/w6/CATS-9/`; make it, and keep `notes.md` there as you go.

Do the steps in this order. Commit each green step on its own.

### Step 0. Record the base

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/cards/cats tests/wiki tests/test_cats_*.py tests/play/test_walk_cats.py` passes. Keep the output.
2. The client, from `frontend/`, with a scratch `cacheDir` config (FE-2's report, "How vitest's cache directory was set"): `npx vitest run --config <scratch>/vitest.config.mts --minWorkers=1 --maxWorkers=2 src/components/lab src/pages src/draft src/games src/test/corpus/cats.test.tsx`. Then `npx tsc --noEmit`. Keep both.
3. Reproduce each open item (the table under "Open items"), and keep the output.
4. The fire census at the base: `nice -n 19 python3 scripts/ladder.py run --game cats --a hard --b hard --pairs 200 --run-seed 1 --out <scratch>/hard_hard.base.json` (under 4 CPU-minutes, CATS-7 measured). From its JSON, `fire` gives `never_played` per deck for the label `hard`. Keep the list for the report.

### Step 1. The wiki's numbers (`src/wiki/cats.py`)

Every number on the page comes through a `{NAME}` slot (`render.py`), filled from one mapping of UPPER_CASE names that this module builds from the core:

- Read from the core's names: `ROUNDS`, `HAND_SIZE`, each pile's cap from `CAPS` (`TERRITORY_CAP`, `NAP_CAP`, `SNACK_CAP`), `TRINKETS_PER_PILE`.
- **Read from `score`.** `_pile_points` (`cats_core.py:697-711`) writes its scoring numbers as literals: Territory 1 a card and 5 more at 6 or more cards, Nap 2 a card, Snack 3 a card below 5 and 1 a card from 5. `cats_core.py` is CATS-10's this wave, so do not name them there. Measure each from `cats_core.score` on positions built with `cats_core.position` (one Territory card; Territory at its bonus size and one under it; one Nap card; Snack below and at its threshold), with the filler card the card tests use (`Toby the Tubster`, no effect) and no Commander. Name each result (for example `TERRITORY_PER_CARD`, `TERRITORY_BONUS`, `TERRITORY_BONUS_AT`, `NAP_PER_CARD`, `SNACK_PER_CARD`, `SNACK_FULL_AT`, `SNACK_PER_CARD_FULL`). Find the two thresholds by scanning counts up to the cap, not by assuming them.
- A Mood's Value of 0 and any other number a sentence needs: read from the cards' specs or the core, never written.

The module's docstring names where each number comes from. Say in your report, for the next owner of `cats_core.py`, that the scoring numbers have no names (a guess: naming them is a small change that would let the wiki read them directly).

### Step 2. The payload (`src/wiki/cats.py`, `build()`)

`build() -> WikiPayload`, at request time, with `render.py`'s helpers:

- **`cards`**: every card of the six served decks, Commanders included, keyed `CardKey(module, name)` with the module that defines it, exactly as `served_payload` keys them. `rules_text` is `card.text`, `flavor` is `card.flavor`, `type_line` is the Category and kind as `served_payload` builds it. The face (`face_stats`) shows what the board's face shows: Value and Sneaky value for a card that has them; none for a Commander. `stats` holds the full table: Value, Sneaky value, Category, kind, and for a Trinket the pile it attaches to (`CardSpec.pile`).
- **`decks`**: `CATS_DECKS`, each deck's Commander and 30 cards with counts.
- **`glossary`**: every term of the board's `GLOSSARY`, with its sentence, plus "Behind" and "As Counter", which card texts use (CATS-4). "Pile cards" is already in `GLOSSARY`. A sentence is one sentence of what the term means in the core's rules, with no strategy (the owner's standing word). Its numbers come through slots. Each entry's `proof` is a collected test id that shows the term at work (`tests/test_cats_core.py`, `tests/cards/cats/`, or your new file). Read each of CATS-8's 43 sentences against the core's rules (`cats_core.py:14-74`) and keep it, or correct it in both places (step 4). `icon`: the face icon key, where the board's face draws one for the term; else None.
- **`manual`**: sections, in a player's order: the goal and a round (rules 1, 2); the trick (rules 3, 10, 14); claims and piles (rules 4, 6, 17); scoring (rules 5, 13, 15, 8); hands and the refill (rule 7); Moods (rule 10); Trinkets (rule 11); Commanders (rule 12); the end (rule 8). Exact numbers, no strategy, the words a person would say (PLAN §3.2; the owner's standing word: write the result, not the process). Each section's `proof` is one collected test id that proves it, for example `tests/test_cats_core.py::test_seat_0_leads_the_odd_rounds_and_the_non_lead_pounces_first` for a round, `::test_pile_scores` for scoring, `::test_an_empty_hand_refills_to_5_as_the_trick_is_decided_while_the_other_hand_keeps_its_cards` for the refill, `::test_after_round_9_equal_totals_go_to_more_attention_then_a_draw` for the end. Name every proof you use in your report: CATS-10, beside you, owns `tests/test_cats_*.py` and is told not to rename them.
- **`rules_version`**: `render.rules_version(constants, cards)`.

`GET /api/wiki/cats` then answers 200 (the route already lists `cats`).

### Step 3. The wiki's checks (`tests/cards/cats/test_cats_cards_wiki.py`)

PLAN §3.5's six checks on Cats:

1. and 2. `census(cats.build(), <this folder>) == []`: every served card has a behavior test registered by its key and its printed text's `text_sha`, and every sentence is covered. CATS-4's card tests already pass the census on `served_payload`; they pass on the wiki's payload too.
3. The verb floor runs inside each card test as it passes (`src.wiki.testing.card_test`); nothing new.
4. Rendered text: name the test that holds it (`tests/cards/cats/test_cats_cards_text.py::test_card_text_is_its_rendered_rules_and_its_flavor_is_apart`, and the core's one test per effect kind in `tests/test_cats_core.py`, `:487-707`) in your report and in the module's docstring.
5. The fire census: your step-0 reading, reported; CATS-10 gates it (above).
6. `proof_faults(cats.build()) == []`.

And this file's own tests:

- the wiki's card keys and their `text_sha` equal `served_payload()`'s (import it from `test_cats_cards_census`, as the folder's files import `cats_card_kit`);
- every number the step-1 mapping holds is what the core gives: a planted change moves the page. With `monkeypatch`, set `cats_core.CAPS[NAP]` to 7 and `cats_core.ROUNDS` to 8: the built manual's text holds the new numbers. Patch `_pile_points` to score Nap 3 a card: the scoring section says 3. (Each patched value is undone by `monkeypatch`.)
- the board and the wiki say one thing: read `frontend/src/games/cats.tsx`, take the `GLOSSARY` object literal's entries (a regular expression over the lines between `export const GLOSSARY` and its closing `};`, failing with a clear message if the shape changes), and assert each term has a wiki glossary entry with the same slug (`schema.glossary_slug`) and the same sentence. Assert the same for the introduction's `terms` (step 6) if you keep them in a form a test can read; otherwise the vitest of step 6 checks them against `GLOSSARY`.
- `GET /api/wiki/cats` through the real app (`TestClient(src.server.main.app)`) answers 200, and the body validates as `WikiPayload` with 6 decks.

Commit steps 1 to 3 together if you like.

### Step 4. The board's glossary (`frontend/src/games/cats.tsx`)

Change only `GLOSSARY`'s sentences that step 2 corrected, and add the terms the board needs a link for. Every sentence equals the wiki's (step 3's test). Export the face the introduction draws (`CatFace`, or a small wrapper that takes a `CatsCard`), with no change to how the board draws it. Nothing else in this file changes: the corpus vitest (`frontend/src/test/corpus/cats.test.tsx`) must pass unchanged, its word gate among it.

### Step 5. The rules sheet goes; the slide-over shows the wiki

1. Delete `frontend/src/data/rulesSheets/cats.md`. `RulesSheet.tsx` globs the sheets, so the Cats entry is a missing key, and `?` on a Cats page shows `WikiBody` from `/api/wiki/cats` (FE-2).
2. `RulesSheet.test.tsx:115-125`: the case runs for each game whose sheet file exists, and a new case asserts that Cats has no sheet and that `?` on `/game/m1/cats`, with `fetch` stubbed to answer a Cats payload, shows "· wiki" and the "Full wiki" link (the case at `:143-162` already builds this with its own map; make it read the real `SHEETS`).
3. Run `frontend/src/draft/draft.test.tsx` and `frontend/src/pages/Home.test.tsx`. Each game's `?` and Rules button case reads the panel's dialog name and title, not its body; if a Cats case fails because the body now fetches, name it in your report (do not edit it).
4. `frontend/src/draft/cats.ts:22`: the comment names deleted engine lines (`src/engine/cats.py:1002-1039`). It names the core's `SCORING_PILES` instead, or goes.

### Step 6. The introduction

**Content** (`frontend/src/draft/cats.ts`): `export const CATS_INTRO: IntroContent` (the kit's type), with `game: 'cats'`, `terms` the board's `GLOSSARY`, and exactly two screens (`cats.md` §7 unit 13's seed):

- Screen 1, the goal and a turn: the higher score after the last round wins; each round one seat plays a card (the Pounce), whose Category sets the rule, and the other answers (the Counter); the winner claims both cards into a pile.
- Screen 2, the game's own mechanic and how scoring reads: the piles and what each scores, the forced Snack claim, Attention breaking a tie.

At most 60 words a screen by the kit's counter, card faces and buttons included, every game term marked `[[Term]]` so it links (`checkIntro` fails on a term said without its mark). The words a person would say aloud; no internal labels. The introduction states no number, in digits or in words: the client has no number it can read from the core, and the wiki, one link away, holds them all. So screen 1 says "a set number of rounds" or names the game's end without its count.

**Faces.** §3.4 asks for the game's real card faces. The client holds a card's numbers only in the match's payload, so the introduction draws cards the person holds: the view fills screen 1's `cards` with two cards of the person's hand at the start of the match (by name), and `renderFace` draws them with the board's own face (step 4's export) from that payload. Nothing in the client copies a card's numbers. This is a design call you may change on evidence (for example if two faces push screen 1 over 60 words); say what you chose.

**Mount** (`frontend/src/pages/CatsGameView.tsx`):

- `CatsGameView` calls `useFirstMatchIntro('cats')` and hands `CatsScreen` the state: `open`, `show`, `close`. `CatsScreen`'s new props are optional, so a render without them (the corpus vitest) shows no introduction.
- `CatsScreen` mounts `IntroScreens` at the comment at `:42` while `open`, above the board, with Escape and Close calling `close`.
- A control beside the Rules button opens it again (`show`). It is drawn whenever the Rules button is (so the corpus word gate counts it), and does nothing when no handler was given. One word at most; the outside-faces count stays at most 40 (CATS-8 measured 33).
- While the introduction is open, the board behind it is not live (`inert`, as the end screen does), and it never covers the end screen.

**Tests:**

- `frontend/src/draft/cats.test.tsx`: `checkIntro(CATS_INTRO, renderFace)` returns `[]`, with `renderFace` drawing two faces from a corpus state's hand (read as the corpus vitest reads its files); every key of `CATS_INTRO.terms` is a key of `GLOSSARY` with the same sentence; a planted third screen and a planted 61st word each make `checkIntro` fail.
- `frontend/src/pages/CatsGameView.test.tsx`: with storage cleared, the first render of the page part that mounts the introduction shows screen 1; after Close, a second mount does not show it; the control beside Rules shows it again; with `localStorage` throwing, it shows once in the page session and the match goes on (the kit holds the flag logic; this checks the mount uses it).

Commit.

### Step 7. The old documents go, and `/rulebook` stops at a wiki

1. Delete `docs/cats_rulebook.md`, `.html`, `.pdf`, `docs/templates/cats_rulebook_build.py` (the folder holds nothing else), `docs/games/cats.md` and `docs/strategy/cats.md` (§6 ask 8's default: each rulebook goes when its game's wiki ships; the wiki holds no strategy).
2. The comments that cite them: `src/cards/cats/__init__.py:4-5` ("Engine code lives in `src/engine/cats.py`. See `docs/games/cats.md` for the design.": the engine is `src/engine/cats_core.py`, and the rules are the wiki's) and `src/cards/cats/CATS/__init__.py:14`. Each points at `src/wiki/cats.py` and `/draft/cats/wiki`.
3. `.claude/commands/rulebook.md`: one rule near its start (§2.6, ask 10's default): a game that has `src/wiki/<game>.py` is covered by its wiki at `/draft/<game>/wiki`, and the command makes no rulebook for it; it says so and stops. Do not edit any other line (the file names a home-folder path at `:288`; PLAN §7 leaves such paths outside `docs/draft-door` to the coordinator).
4. `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py tests/test_doc_paths.py` passes: no tool names a deleted path.

Commit.

## Open items the planner gave this unit

Reproduce each at the base first, and keep the output.

| # | Item | Found by | Step | Reproduce |
|---|---|---|---|---|
| §4.10 10 | The glossary needs "pile cards", "behind" and "As Counter"; `served_payload` builds the census payload | CATS-4 | 2, 3 | the rendered texts that use them, printed from `src.cards.cats.CATS.ALL_CARDS` (`card.text`): Greg and Pillow Princess say "if behind", eight Moods say "As Counter", Aggressive Loafing and The Dignified Sulk say "pile cards"; `GET /api/wiki/cats` answers 404 |
| §4.12 11 | Stale comments at `draft/cats.ts:22` and `src/cards/cats/__init__.py:4` | CATS-5 | 5, 7 | read the lines |
| §4.13, CATS-8 | The introduction mounts with `useFirstMatchIntro('cats')` at the comment above the board's wrapper; the board's glossary links open a wiki with no Cats page | CATS-8 | 6, 2 | `CatsGameView.tsx:42`; `/api/wiki/cats` 404 |
| INTEGRATION (SRV-3) | `docs/games/cats.md:162` and `docs/strategy/cats.md:118` name the deleted `CATS_KNOCK_OVER` | SRV-3 | 7 | `git grep -n CATS_KNOCK_OVER -- docs/games docs/strategy` |

## Proofs

Run the Python ones from your worktree root with `PYTHONPATH=.`, and the client ones from `frontend/` with your scratch `cacheDir` config and `--minWorkers=1 --maxWorkers=2`. For each, give the command and the last lines of its output.

1. **The wiki checks.** `python3 -m pytest -q -p no:cacheprovider tests/cards/cats tests/wiki` passes, `test_cats_cards_wiki.py` among them: the census and `proof_faults` give `[]`, the keys equal `served_payload`'s, the planted constants move the page, the board's `GLOSSARY` equals the wiki's glossary.
2. **The checks bite on Cats.** Each fault planted in a scratch run, shown failing, then restored with `git checkout -- <file>`: a digit written into one manual template (`render` refuses it, naming the template); one card's rules text changed in its card file (the census names the card's stale `text_sha`); one manual proof renamed to a test that does not exist (`proof_faults` names it); one sentence of `GLOSSARY` changed in `games/cats.tsx` (step 3's test names the term).
3. **The page.** `python3 -c "from src.wiki import cats; p = cats.build(); print(len(p.cards), len(p.decks), len(p.glossary), [s.id for s in p.manual])"`, and the route test. Give the manual's text whole in your report, so the reader sees every number and every sentence the page states.
4. **The introduction.** `npx vitest run src/draft/cats.test.tsx src/pages/CatsGameView.test.tsx` passes: both screens within 60 words with their faces, every term linked, no third screen, shown before the first match, reopened by the control. Give each screen's word count.
5. **The slide-over and the board.** `npx vitest run src/components/lab src/draft src/pages src/games src/test/corpus/cats.test.tsx` passes: `?` on a Cats match shows the wiki; the corpus word gate passes unchanged. Give the largest outside-faces count over the corpus with the new control.
6. **The client.** The whole client suite once at the end; `npx tsc --noEmit` exits 0; `npm run build -- --config <scratch>/vite.config.mts --outDir <scratch>/dist --emptyOutDir` exits 0; `hd-bots/frontend/node_modules/.vite` keeps its mtimes.
7. **The deletions.** `git grep -n -e cats_rulebook -e "docs/games/cats\.md" -e "docs/strategy/cats\.md" -e "rulesSheets/cats" HEAD -- . ':!docs/draft-door' ':!docs/yard'` prints nothing. At the base it prints exactly the lines this unit removes: `docs/templates/cats_rulebook_build.py:1`, `:3`, `:17`, `:18`, `src/cards/cats/CATS/__init__.py:14` and `src/cards/cats/__init__.py:5`. `tests/test_tool_paths.py` and `tests/test_doc_paths.py` pass.
8. **`ci_quick.sh cats`.** `scripts/ci_quick.sh --base 910384974 cats` exits 0, with its frontend step.
9. **The server imports.** `python3 -c "import src.server.main"` exits 0.
10. **Lint.** `ruff check --select F --output-format concise` on `src/wiki/cats.py`, the new test and the two edited `__init__.py` files reports 0.
11. **suite_diff** (PLAN §2.1), at your last code commit, against the wave's base files. Each difference is one of: your new ids, all passed; anything else, named with its cause. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- How Cats plays and what the server sends: no rule, no bot, no card text, no payload. The client-state recording and the Cats corpus are unchanged (run `tests/server/test_client_state_snapshots.py -k cats` and `tests/play/test_walk_cats.py` at your head).
- The board's drawing at rest: the corpus word gate and its frames pass unchanged; only `GLOSSARY`'s words (seen on hover) and the face's export change in `games/cats.tsx`.
- `CatsScreen`'s existing props; the corpus vitest renders it as before.
- Every other game's rules sheet and `?`.
- The wiki shell (FE-2's files) and the kit (FE-5's this wave).

## Recordings

This unit changes no recording and no corpus: the server sends the same, and the corpus vitest renders `CatsScreen` without the introduction. If the corpus vitest's word gate moves because of the new control beside Rules, that is a change to what a person sees at rest: name the new largest counts in your report. Commit no recording (§4.2).

## Rules every wave-6 unit follows

- **Base.** `910384974` (`hd-bots`, waves 1 to 5 merged with wave 5's landing), or the commit the run's prompt names. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`; cone mode keeps root files such as `ARCHITECTURE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run or a planted fault. Never work in the coordinator's checkout (`hd-bots`): two servers run from it, and you start no server.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full Python suite and the whole client suite once, at the end. Vite and vitest run with your own `cacheDir`. Step 0's ladder run is the only game run besides the tests, under `nice -n 19`. Start no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **suite_diff on one machine.** The wave's base files are `<run scratch>/hd/base6/base.xml` and `base_direct.txt`, made at `910384974` on the Linux suite box; pytest's last line there is `249 failed, 19894 passed, 223 skipped, 156 xfailed`. Make your head's files the same way, after your last commit: `SUITE_TOOLS=<run scratch>/hd/base6 <run scratch>/hd/remote_suite.sh <your worktree> <scratch> after`. Then run `python3 <run scratch>/hd/base6/suite_diff.py` on the two, with `--direct` on the direct-run files (you delete no test file, so no `--deleted`). Compare a Linux run only with a Linux run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`; write `<scratch>/...`). Scratch files, configs and JSON runs go in your scratch folder, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed; the files deleted.
- Each proof: the command and the last lines of its output; the planted faults' failures.
- The wiki as built: the constants and where each comes from (name or measurement); the manual's sections, whole, with each proof id; the glossary's terms with each sentence and proof, and each sentence of CATS-8's you corrected and why; the card face and stats fields.
- The introduction as built: both screens' text, their word counts with faces, the faces' source, where it mounts, and the reopen control.
- The fire census at the base: every served card Hard never played on run seed 1, by deck.
- Every test id added, and every id whose outcome or body changed, with the reason.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each. Include: every proof id the wiki names (CATS-10 must not rename them); the unnamed scoring numbers in `_pile_points` for the next owner of `cats_core.py`; a `draft.test.tsx` case the deleted sheet flips, with its new expectation; anything the kit or the wiki shell lacked.
