# FE-2 report: the wiki shell and its checks

Branch `hd-w2/FE-2`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Brief: `docs/draft-door/wave-2/FE-2.md`.

## What a player or a caller sees now

- `GET /api/wiki/<game>` answers 200 with the game's payload, built at request time by `src/wiki/<game>.py`'s `build()`. For each of the ten ids with no such module (all ten today) it answers 404 `{"detail": "No wiki for <game> yet."}`. Any other id is 404 `{"detail": "Unknown game."}`, decided before any import.
- `/draft/<game>/wiki` renders a payload: the manual, the glossary (each entry is the element `glossary-<slug>`), every card (face, full rules text, flavor, stats) and the deck lists. Each glossary term in a card's text or a manual paragraph links to its entry and shows its sentence in a `role="tooltip"` element that exists only while the link is hovered or focused. A 404 is one line: "No wiki for Cats yet; the Rules sheet still holds its rules." On this page `?` opens the page's own game, not Magic.
- `?` and the Rules button: unchanged while a game's sheet file exists. When a game's wiki unit deletes `data/rulesSheets/<game>.md`, the same slide-over shows that game's wiki body, labelled "wiki", with a "Full wiki ↗" link that opens the page in a new tab. The slide-over never navigates.
- A game's wiki unit gets `src/wiki/{schema,render,checks,testing}.py`: the payload, templates that take numbers only from code, and checks that fail on each fault of PLAN 3.5.

## Commits

1. `0e77d3941` feat(wiki): the wiki payload schema, one per game
2. `2c09a0ac4` feat(wiki): manual and glossary templates take numbers only from code
3. `433bee512` feat(wiki): the checks that fail when a page says what the code does not
4. `652bc9a97` feat(server): GET /api/wiki/<game> serves a game's wiki payload
5. `e41064904` feat(draft): /draft/<game>/wiki renders a game's wiki payload
6. `f489924d0` feat(rules): ? shows a game's wiki once its rules sheet is gone
7. `ece6af6b0` fix(wiki): a verb floor match stays inside one clause
8. (this report) docs(draft-door): FE-2 report

## Files changed (lines added, removed)

| File | + | − |
|---|---|---|
| `src/wiki/__init__.py` (new) | 81 | 0 |
| `src/wiki/schema.py` (new) | 128 | 0 |
| `src/wiki/render.py` (new) | 136 | 0 |
| `src/wiki/checks.py` (new) | 340 | 0 |
| `src/wiki/testing.py` (new) | 200 | 0 |
| `src/server/routes/wiki.py` (new) | 50 | 0 |
| `src/server/main.py` | 2 | 0 |
| `tests/wiki/test_wiki_checks.py` (new) | 426 | 0 |
| `tests/wiki/wiki_shell_fixture.py` (new) | 140 | 0 |
| `tests/wiki/fixture_wikis/{__init__,scp,nope}.py` (new) | 1, 1, 1 | 0 |
| `frontend/src/pages/DraftWiki.tsx` (new) | 379 | 0 |
| `frontend/src/pages/DraftWiki.test.tsx` (new) | 173 | 0 |
| `frontend/src/App.tsx` | 2 | 0 |
| `frontend/src/components/lab/RulesSheet.tsx` | 54 | 31 |
| `frontend/src/components/lab/RulesSheet.test.tsx` | 72 | 4 |
| `docs/draft-door/wave-2/reports/FE-2.md` (new) | this file | 0 |

## The payload, field by field (`src/wiki/schema.py`)

Every model forbids unknown fields. The client's types (`DraftWiki.tsx`) mirror these.

- `WikiPayload`: `game: str`, `title: str`, `rules_version: str`, `manual: list[ManualSection]`, `glossary: list[GlossaryEntry]`, `cards: list[WikiCard]`, `decks: list[WikiDeck]`. It refuses a card listed twice, a deck card with no card entry, a card in no deck (the cards are exactly the served decks' cards), two glossary terms with one slug, a term with no letter or digit, and a manual section id used twice.
- `ManualSection`: `id: str` (non-empty), `heading: str`, `paragraphs: list[str]`, `proof: str` (a pytest id, `path::test`).
- `GlossaryEntry`: `term: str` (non-empty), `icon: str | None` (an icon key; a face icon with this key links to the entry), `sentence: str`, `proof: str`.
- `WikiCard`: `key: CardKey`, `face: CardFace`, `rules_text: str` (exactly as printed), `flavor: str` (`""` when none), `stats: list[Stat]` (the full table under the card), `text_sha: str`. It refuses a `text_sha` that is not `sha256(rules_text.encode("utf-8")).hexdigest()`.
- `CardKey`: `module: str`, `name: str` (frozen, hashable; names repeat across sets).
- `CardFace`: `name: str`, `cost: str | None`, `type_line: str`, `stats: list[Stat]` (the numbers the face prints), `icons: list[str]`.
- `Stat`: `label: str`, `value: int | str`.
- `WikiDeck`: `name: str`, `cards: list[DeckEntry]` (at least one). `DeckEntry`: `key: CardKey`, `count: int >= 1`.
- Helpers: `text_sha(text)`, `glossary_slug(term)` (lowercase, each run outside `a-z0-9` becomes one `-`, no `-` at either end; tested on the FE-1 table in Python and TypeScript).

## The contract a game's wiki unit follows

**`src/wiki/<game>.py`** exposes `build() -> WikiPayload`, built from the game's card registry, its served deck lists and a rules-constants module (or class, or mapping). Use `src/wiki/render.py`:

- `render.section(constants, id, heading, paragraphs, proof)` and `render.glossary_entry(constants, term, sentence, proof, icon=None)`. Heading, paragraphs, term and sentence are templates: numbers only through `{NAME}` slots (UPPER_CASE names of the constants), `{{`/`}}` for literal braces. `TemplateError` names the template and its text on a digit written into it, a slot with no constant, a brace that is not a slot, or a stray brace. A name that holds a digit ("SCP-0863") goes through a slot too.
- `render.card(module, name, *, rules_text, cost, type_line, face_stats=None, icons=(), flavor="", stats=None)` computes `text_sha`; rules text is not a template.
- `render.deck(name, {CardKey: count})`, `render.rules_version(constants, cards)` (12 hex digits that move with any constant or printed text).
- `tests/wiki/wiki_shell_fixture.py` is a worked example of a whole `build()`.

**Card behavior tests** in `tests/cards/<game>/test_*.py`:

```python
from src.wiki.testing import card_test, covers, play

@card_test("src.cards.cats", "Tabby", text_sha="<the 64 hex digits the census prints>")
@covers("Win the trick: draw a card.")
def test_tabby_draws():
    game = ...                 # put the card where it acts, on the real play path; pay its cost
    with play(game):           # snapshot before, the effect only, snapshot after
        ...                    # resolve the spell / fire the trigger
    assert ...                 # the test's own assertions
```

- `card_test(module, name, *, text_sha)` registers the test by definition key and the sha of the text it was written for (64 lowercase hex, checked at import). `covers(*sentences)` names the sentences it proves; stack it or pass several, in either order with `card_test`. Async tests work.
- When the body returns, the verb floor runs on the covered sentences over every `play()` window the body opened, and raises `AssertionError("the verb floor failed:\n…")` on a sentence whose verb shows no change. Open the window after the cast, so the card leaving the hand is not read as a change.
- **The probe interface.** `play(subject)` takes a shared `Game` (read by `GameProbe`) or any object with `snapshot() -> src.wiki.checks.Snapshot`. `Snapshot(life: {player: int}, hand: {player: int}, objects: {id: ObjectSnap})`; `ObjectSnap(zone, owner, damage=0, counters={}, toughness=None)` (toughness only for a creature on the battlefield). The table reads the zones `library`, `hand`, `battlefield`, `graveyard`, `exile` (`GameProbe` names a zone by its `ZoneType` in lowercase, so Yu-Gi-Oh! or Pokémon zones need their own probe or a mapping). Cats and Clankers supply their own probe.
- `play()` yields a window with `.before` and `.after` for the test's own assertions.

**The census test** in `tests/cards/<game>/test_wiki.py`:

```python
from pathlib import Path
from src.wiki import <game>
from src.wiki.checks import proof_faults
from src.wiki.testing import census

def test_every_served_card_does_what_its_page_says():
    assert census(<game>.build(), Path(__file__).parent) == []

def test_every_manual_and_glossary_entry_names_a_collected_test():
    assert proof_faults(<game>.build()) == []
```

`census` imports every `test_*.py` under the folder that is not loaded yet and runs checks 1 and 2. Its messages: `<name> (<module>): no behavior test is registered for it (its text_sha is <sha>)`; `…: <test id> was written for other text (its text_sha is <old>; the printed text's is <new>)`; `…: no test covers '<sentence>'`; `…: <test id> covers '<s>', which is not a sentence of its text`. `proof_faults` runs `python -m pytest --collect-only -q` on only the files the payload's proofs name: `glossary '<term>': its proof <id> is not collected`, `manual '<id>': …`, or `… is not a pytest id (path::test)`. Checks 4 (rendered text) and 5 (the fire census) belong to each game's unit; `src/wiki/__init__.py` states them.

**Sentences** (`checks.split_sentences`): a sentence ends after `.`, `!` or `?` (and closing quotes) followed by a space or the end, and at a line break. Nothing inside parentheses ends a sentence, a line break inside them reads as a space, and parentheses that follow a sentence's end belong to it ("Gain 3 life. (Reminder.)" is one sentence).

## The verb table as built (`checks.VERBS`)

A number is digits, or a, an, one to ten; `X` or no number means any amount (at least one). A verb is skipped when its clause has, before it, can't, cannot, don't, doesn't, didn't, won't, isn't, aren't, never, would or prevent…; a verb and its object must sit in one clause (no `.`, `;` or `,` between).

| Verb | Matches | The change some play window must show |
|---|---|---|
| deal N damage | deal(s) [N] … damage | a player's life falls by N; or an object's marked damage rises by N; or a creature on the battlefield with N or less toughness left (toughness − marked damage) goes to a graveyard or ceases to exist |
| draw N | draw(s) [N] … card(s) | N objects of one owner go from library to hand; or a hand grows by N |
| gain N life | gain(s) [N] life | a player's life rises by N |
| lose N life | lose(s) [N] life | a player's life falls by N |
| destroy | destroy, destroys, destroyed | an object goes from the battlefield to a graveyard (or ceases to exist) |
| exile | exile(s) | an object goes to exile |
| return to hand | return(s) … to … hand(s) | an object goes to a hand from anywhere but a library |
| create a token | create(s) [N] … token(s) | N new objects on the battlefield |
| add a counter | put(s) / place(s) [N] … counter(s); add(s) N … counter(s) | one object's counters of one kind rise by N |
| discard | discard(s) [N] | N cards of one owner go from hand to graveyard |
| search | search(es) … librar(y/ies) | a card goes from a library to a hand or the battlefield |

What the floor does not see, by design of a floor: who changed ("Each opponent loses 1 life" passes when any player loses 1); a creature with 2 toughness destroyed passes "deal 3 damage"; a search that takes the top card looks like a draw. Each row has a passing and a failing case in `test_each_verb_checks_its_change`.

## Proofs

The Python test runs, the 72-test vitest run and the suite are at `ece6af6b0`. `tsc`, `npm run build`, the real-app script and the deleted-sheet builds ran at `f489924d0`; `ece6af6b0` changed only `src/wiki/checks.py` and its test, so nothing they read.

1. **Each planted fault fails, and its twin passes.** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/wiki/test_wiki_checks.py` → `68 passed in 7.16s`. The planted cases, by name (`-v`, all PASSED):
   - digit in a manual template: `test_a_digit_written_into_a_template_fails_naming_the_template_and_text` (`template 'start.p1': a digit is written into the template; numbers come through slots: 'Each player starts at 20 life.'`), twin `test_a_template_renders_its_numbers_from_constants`; also `test_a_slot_with_no_constant_fails_naming_the_template_and_text`.
   - uncollected glossary proof: `test_proof_faults_name_an_uncollected_proof` (`glossary 'Damage': its proof tests/wiki/test_wiki_checks.py::test_no_such_test is not collected`, and the fixture payload's own proofs give `[]`).
   - stale `text_sha`: `test_census_reports_a_card_whose_printed_text_changed_after_its_test`; twin `test_census_passes_when_every_served_card_has_a_current_test` (a written folder, and this file's own card tests).
   - uncovered sentence: `test_census_reports_a_sentence_no_test_covers` (`Quick Study (tests.wiki.wiki_shell_fixture): no test covers 'Each opponent loses 1 life.'`); also no test at all and a covered string not in the text.
   - "Deal 3 damage to target player." backed by an effect that deals 2: `test_the_floor_fails_a_test_whose_effect_deals_2_for_3` runs `planted_jab_deals_two` (Ember Jab cast and resolved on an MTG-mode `Game` through `priority_system._handle_cast_spell_sync` and the stack, with `SHORT_JAB`'s effect) and gets `…'Deal 3 damage to target player.' says 'deal N damage', but no play shows a player losing 3 life, an object taking 3 damage, or a creature with 3 or less toughness left destroyed`; the twin, `test_ember_jab_deals_its_damage`, passes.
2. **Schema and route.** Same file: `test_the_fixture_payload_validates`, `test_a_payload_missing_a_required_field_does_not_validate[path0..5]`, `test_the_route_serves_a_game_wiki_module_built_at_request_time` (a FastAPI app with only the wiki router, the loader pointed at `tests/wiki/fixture_wikis`: 200, the payload validates and equals the fixture's), `…404_with_the_reason_for_a_game_with_no_wiki_module` (`cats` → `No wiki for cats yet.`), `test_the_route_imports_nothing_for_an_id_outside_the_ten[nope|schema|testing|scp.nope|SCP]` (404, the loader never called, `fixture_wikis.nope`, which raises on import, not in `sys.modules`). On the real app: `test_the_server_answers_every_game_from_src_wiki`, and with `frontend/dist` built (the catch-all mounted), a scratch script with `TestClient(src.server.main.app)`:
   ```
   catch-all mounted: True
   /api/wiki/cats 404 {'detail': 'No wiki for cats yet.'}
   /api/wiki/scp 404 {'detail': 'No wiki for scp yet.'}
   /api/wiki/nope 404 {'detail': 'Unknown game.'}
   /api/wiki/schema 404 {'detail': 'Unknown game.'}
   /draft/cats/wiki 200 text/html; charset=utf-8 True
   ```
3. **The page and the slide-over.** `cd frontend && npx vitest run --config <scratch>/vitest.fe2.config.mts src/pages/DraftWiki.test.tsx src/components/lab/RulesSheet.test.tsx src/draft/draft.test.tsx src/pages/Home.test.tsx` → `Test Files 4 passed (4)`, `Tests 72 passed (72)`. DraftWiki (10): the slug table; the page fetches `/api/wiki/cats` and renders the manual, glossary anchors for every slug-table term, a card's cost, type, both sentences, flavor and stats, the deck with counts linked to its cards; `first strike` links to `#glossary-first-strike` and `+1/+1 counter` to `#glossary-1-1-counter`; no tooltip at rest, the sentence on hover, gone on leave; a face icon links to its entry; the 404 line; `?` on the wiki page opens Cats; `<App />` at `/draft/cats/wiki` renders the wiki. RulesSheet (16): the 5 existing cases; each of the ten games' `?` shows its own file's first heading, labelled "rules sheet", with no fetch; with the Cats sheet removed from the map, `?` on `/game/m1/cats` shows the wiki from a mocked `/api/wiki/cats`, a "Full wiki" link to `/draft/cats/wiki` with `target="_blank"`, and the location stays `/game/m1/cats`. FE-0's `draft.test.tsx` (42, each game's `?` and Rules button) and `Home.test.tsx` (4) pass unchanged.
   - Base run: with only `RulesSheet.tsx` reverted to the base (`git diff 8ced7db79..HEAD -- frontend/src/components/lab/RulesSheet.tsx | git apply -R`, then `git checkout --` it), `RulesSheet.test.tsx` → `Tests 1 failed | 15 passed (16)`: `shows the Cats wiki in the same slide-over once the Cats sheet is gone… → Unable to find role="heading" and name "A round"`. The ten per-game cases pass at the base and at the head: what a game with a sheet shows did not change.
   - Why step 6 was needed, on the real build, in scratch copies of `frontend` with `data/rulesSheets/cats.md` deleted: base `vite build` exit 1, `Could not resolve "../../data/rulesSheets/cats.md?raw" from "src/components/lab/RulesSheet.tsx"`; head `vite build` exit 0. In the head copy, a scratch-only vitest with the real glob (no `sheets` prop): `?` on `/game/m1/cats` shows the Cats wiki from `/api/wiki/cats` and stays on the match, and `?` on `/` still shows Magic's sheet → `Tests 2 passed (2)`.
4. **The server imports, the client builds.** `PYTHONPATH=. python3 -c "import src.server.main"` → exit 0 (at `ece6af6b0`). `cd frontend && npx tsc --noEmit` → exit 0, no output. `npm run build` → exit 0, `✓ built in 1.52s`; the page is its own chunk, `dist/assets/DraftWiki-B-d29VJn.js 7.27 kB`. (The build output was deleted before the suite, so the suite ran as the base did, with no `frontend/dist`.)
5. **suite_diff.** Run at `ece6af6b0` (the report commit adds only this file), with the coordinator's base files: `python3 <scratch>/base2/run_suite.py <worktree> <scratch>/w2/FE-2 after`, then `python3 <scratch>/base2/suite_diff.py <scratch>/base2/base.xml <scratch>/w2/FE-2/after.xml --deleted --direct <scratch>/base2/base_direct.txt <scratch>/w2/FE-2/after_direct.txt`:
   ```
   13314 base ids, 13382 after, 68 differences
   ```
   Exit 1, as the script does for any new id. All 68 differences are `NEW tests.wiki.test_wiki_checks::…: passed`, the ids this unit adds; no base id changed outcome, and the 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` is empty). pytest summary at the head: `253 failed, 12775 passed, 205 skipped, 149 xfailed` (base: `253 failed, 12707 passed, 205 skipped, 149 xfailed`). The new file run twice more at the head: `68 passed in 7.12s`, `68 passed in 6.85s`; its ids do not exist at the base, so there is no base rerun.

## Tests deleted, outcomes changed

- Deleted: none.
- Changed outcome: none. The only new ids are the 68 in `tests/wiki/test_wiki_checks.py`, all passed. No recording changed: this unit changes nothing a match sends.

## How vitest's cache directory was set

A config in the scratch folder, `vitest.fe2.config.mts`, imports the worktree's `frontend/vitest.config.ts`, spreads it and sets `root` to the worktree's `frontend` and `cacheDir` to `<scratch>/vite-cache`; `npx vitest run --config <scratch>/vitest.fe2.config.mts <files>`. A `.ts` name failed: Vite bundled it as CommonJS from the scratch folder and could not resolve `vitest/config`; as `.mts` (ESM, no import of its own) it works. The scratch copies used for the deleted-sheet runs had their own config with `cacheDir` in the scratch folder. `hd-bots/frontend/node_modules/.vite` kept its mtimes (`deps` Dec 12 20:23, `vitest` Dec 12 16:51) before and after every run here, `npm run build` included. The `frontend/node_modules` link is not committed (it is in the repository's `info/exclude`).

## Not done

- Checks 4 (rendered text) and 5 (the fire census) are stated in `src/wiki/__init__.py` only, as the brief asks; each game's unit builds them.
- No game wiki module: `src/wiki/<game>.py` belongs to each game's wiki unit.
- No browser check of the page: the brief forbids a dev server; the page is shown through vitest and the served SPA route (`/draft/cats/wiki` 200 from the real app with the client built).

## Breaks met that belong to another unit

- `?` on `/deckbuilder/<game>` opens Magic's sheet (seen at the head; this unit did not change `resolveEngine`, so the base does the same): `RulesSheet` is mounted outside `<Routes>` in `App.tsx`, so `useParams()` in it is always empty and `resolveEngine`'s route-params step is dead (a scratch vitest on `/deckbuilder/pokemon` gets "Magic rules sheet"). Out of this brief's scope; no unit owns `RulesSheet.tsx` after this wave. A fix: read `:game` with `matchPath('/deckbuilder/:game', pathname)`.
