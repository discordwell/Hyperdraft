# FE-2: The wiki shell and its checks

Wave 2. Depends on nothing. Later units that need it: every game's wiki unit (CATS-9 first, in wave 6, then SCP-9, FIN-11, DEP-12, PKM-11, MTG-15, HS-15, CLK-11, MC-14, YGO-13) writes `src/wiki/<game>.py` and its behavior tests against this shell. Plan: `docs/draft-door/PLAN.md` §4.6, row FE-2. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

## Goal

The owner asked for a wiki per game, and his standing word is that the mechanics work as the wiki says (memory note "Every game ships a wiki": a manual and a hosted read-only wiki of cards, enemies and exact mechanics, no strategy; the wiki doubles as an end-to-end test). This unit builds the shell every game's wiki uses: the page, the route, the payload, the generator's helpers, and the checks that fail when a page says something the code does not do. No game gets a wiki here; each game's wiki unit writes one builder module and its tests.

What a player or a caller sees when it is done:

- `GET /api/wiki/<game>` returns a game's wiki payload, built at request time from the game's own module, or 404 with a reason when the game has no wiki yet (all ten, after this unit).
- `/draft/<game>/wiki` renders a payload: a manual page, a glossary, every card in a served deck (face, full rules text, flavor, stats) and the deck lists. Every keyword in a card's text links to its glossary entry, with its meaning on hover.
- `?` and the Rules button open the wiki, in the same slide-over, for a game that has no rules sheet left. Until a game's wiki unit deletes that game's sheet, `?` shows the sheet as today. A live match is never left to read the rules.
- A game's wiki unit gets checks that fail on each fault of PLAN §3.5: a number written into a template, a manual or glossary entry whose proving test does not exist, a card whose printed text changed after its test was written, a sentence of a served card's text that no test covers, and a test whose "deal 3 damage" sentence is backed by an effect that deals 2.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`; `docs/design/brand.md` (voice, and the lab tokens the rules sheet uses: paper, ink, sodium, HD-PAL-01).
- PLAN §3.5 whole (where, what, numbers from code, the six-part check, replaces), §3.3 item 7 (help one click away), §3.4 (the introduction is reopened from Rules), §4.2 ("Machine", "A test that fails at the base"), §4.3 (this unit owns `src/server/main.py` and `frontend/src/App.tsx` in wave 2).
- `docs/draft-door/tests.md` §4.4 (the check that every card shown in a wiki does what the wiki says) and the units T17 and T18 in §5.
- Per-game wiki seeds, to see the shapes the payload must hold: `cats.md` §7 unit 12 and 13, `minecraft.md` §7 unit 21 (line 201), `mtg.md` §7 units 23 and 24, `scp.md` §7 unit 13.
- Wave-1 report `FE-0.md`, "Design" (`RulesSheet.tsx` keeps the page's sheet in a module store; `usePageRulesSheet`, `openRulesSheet`; the order: test override, page, route, Magic).
- The code: `src/server/main.py:17-30` and `:291-298` (how routers are mounted) and `:337-345` (the client's catch-all route, which must not mask `/api/wiki`); `src/server/routes/cards.py` (a small router to copy the form of); `frontend/src/App.tsx:55-96`; `frontend/src/routes.ts`; `frontend/src/components/lab/RulesSheet.tsx` whole and its test.

## Files you own

- New: `src/wiki/__init__.py` and the shell's modules under `src/wiki/` (suggested: `schema.py`, `render.py`, `checks.py`, `testing.py`). No game module: `src/wiki/<game>.py` belongs to each game's wiki unit.
- New: `src/server/routes/wiki.py`.
- `src/server/main.py`: the import of the wiki router and its `include_router` line only. Import it from `.routes.wiki` directly; `src/server/routes/__init__.py` stays as it is.
- New: `tests/wiki/test_wiki_checks.py`, and any fixture module beside it under `tests/wiki/`.
- New: `frontend/src/pages/DraftWiki.tsx` and its test.
- `frontend/src/App.tsx`: the one `Route` for `/draft/:game/wiki`.
- `frontend/src/components/lab/RulesSheet.tsx` and `RulesSheet.test.tsx`. The plan's row does not name them, and no wave-2 unit owns them; step 6 explains why this unit needs them.

## Do not touch

- `src/server/session.py`, `models.py`, `routes/match.py` (SRV-2), `routes/bot_game.py` (CATS-3), every other route.
- `frontend/src/data/rulesSheets/*.md`: SCP-2 and DEP-2 rewrite two of them this wave; each game's wiki unit deletes its own later.
- `frontend/src/components/draft/*` and `frontend/src/test/wordsAtRest.ts`: FE-1 builds them beside you this wave, so this unit cannot import them. The glossary slug rule is shared by contract (below).
- `frontend/src/draft/*`, `frontend/src/pages/Home.tsx`, `components/lab/engineMeta.ts`, and every game's board, view and hook.
- `frontend/package.json` and `requirements-server.txt`: add no dependency. FastAPI, pydantic and pytest are there.

## The glossary link (a contract with FE-1)

A term's entry is the element with id `glossary-<slug>` on `/draft/<game>/wiki`. The slug is the term lowercased, every run of characters outside `a-z` and `0-9` replaced by one `-`, and leading and trailing `-` removed. FE-1's `KeywordTip` links with the same rule. Test it on this table, which FE-1 tests too: "Divine Shield" → `divine-shield`; "First strike" → `first-strike`; "Sneaky" → `sneaky`; "+1/+1 counter" → `1-1-counter`; "Pokémon Tool" → `pok-mon-tool`.

## Change

Do the steps in this order and commit each green step on its own.

### Step 1. The payload

In `src/wiki/schema.py`, pydantic models for one game's wiki. At least:

- the game id and title, and a `rules_version` string;
- the manual: sections, each with a heading, its paragraphs as rendered from templates (step 2) and the id of the test that proves it;
- the glossary: entries with the term, an optional icon key, one sentence, and the id of the test that proves it;
- the cards: every card in a served deck, each with its definition key (`module` and `name`: names repeat across sets), its face (name, cost, stats, type, icon keys), its rules text exactly as printed, its flavor, its stats, and `text_sha`, the sha256 of the printed rules text as UTF-8 hex;
- the decks: each served deck's name and its card keys with counts.

A game's module `src/wiki/<game>.py` exposes `build()`, which returns this payload from the game's card registry, its served deck lists and a rules-constants module. Write that contract in the docstring of `src/wiki/__init__.py`, with the six checks of step 3 and how a game's tests call them.

### Step 2. Numbers come only from code

`render.py`: a manual paragraph is a template whose numbers come only through `{NAME}` slots filled from the game's rules-constants module. Rendering fails, naming the template and the text, on a digit written into a template, and on a slot with no constant. A name that holds a digit (a card such as "SCP-0863") also goes through a slot. Test both failures and a good render.

### Step 3. The checks

`checks.py` and `testing.py`, run by each game's own tests later and by `tests/wiki/test_wiki_checks.py` now. Each returns a list of plain messages, one per fault, naming the card key, the sentence or the entry.

1. **A behavior test per served card, keyed by definition and printed text.** A decorator registers a card behavior test (`tests/cards/<game>/`) with the card's definition key and its `text_sha`. The census fails on a served card with no registered test, and on a test whose `text_sha` differs from the payload's (the text changed and the test did not). The census imports the test modules of the game's folder to collect the registrations.
2. **Each sentence covered.** A second decorator, `covers("<sentence>")`, names the sentences of the printed text a test proves. Define how printed text splits into sentences, in one function with its own test (split after `.`, `!` or `?` followed by a space or the end, and at line breaks; keep reminder text in parentheses inside its sentence). The census fails on a sentence of a served card's text that no test covers, and on a `covers` string that is not in the current text.
3. **A verb floor.** The behavior-test fixture records the game's state before and after the play: each player's life and hand size, each object's zone, counters and marked damage, and the set of objects. For each covered sentence that holds a verb from a fixed table, it checks the matching change, with the number when the sentence gives one: deal N damage (a player's life falls by N, or an object's damage rises by N, or an object with toughness at most N is destroyed), draw N (a hand grows by N), gain N life, lose N life, destroy (an object goes from the battlefield to a graveyard), exile, return to its owner's hand, create a token (a new object on the battlefield), add a counter, discard (a card goes from a hand to a graveyard), search (a card leaves a library for a hand or the battlefield). A test whose covered sentence shows no matching change fails. Write the probe for the shared `Game` engine (`src/engine/game.py`), behind a small interface, so a game with its own core (Cats, Clankers) supplies its own probe later.
4. **Rendered text** (Cats, Clankers, FINM, ABYS, Minecraft) is checked in each game's own unit; the shell only states it in the docstring.
5. **The fire census** comes from each game's Hard ladder run; the shell only states it in the docstring.
6. **Every proof exists.** Every manual and glossary entry names a test id, and the check fails when that id is not collected. Collect only the files the payload names (for example `python -m pytest --collect-only -q <files>` in a subprocess), not the whole suite.

### Step 4. The route

`src/server/routes/wiki.py`:

- `GET /api/wiki/{game}` builds and returns the payload.
- Accept only the ten game ids (`mtg`, `hearthstone`, `pokemon`, `yugioh`, `cats`, `clankers`, `depths`, `finance`, `minecraft`, `scp`), checked before any import, so a request can never make the server import a module it names. For an id outside the list, answer 404. For a game with no `src/wiki/<game>.py`, answer 404 with "No wiki for <game> yet."
- Mount it in `main.py` beside the others (`:292-298`), under `/api`, before the client catch-all (`:337`).

### Step 5. The page

`frontend/src/pages/DraftWiki.tsx`, routed at `/draft/:game/wiki` in `App.tsx`:

- Fetches `/api/wiki/<game>` and renders the manual, the glossary (each entry's element id is `glossary-<slug>`), every card (face, full rules text, flavor and stats) and the decks.
- In a card's rules text, each glossary term links to its entry and shows its sentence on hover in a `role="tooltip"` element mounted only while shown.
- A 404 shows one line: this game has no wiki yet, and the Rules sheet still holds its rules.
- Export the body (without the page frame) as `WikiBody({ game })`, so step 6 can show it in the slide-over.
- Use the lab tokens the rules sheet uses. No strategy text and no decoration.

### Step 6. `?` and the Rules button reach the wiki

Today `RulesSheet.tsx` imports each game's sheet statically (`:33-42`) into `SHEETS` (`:43-54`) and renders `SHEETS[engine.id]` (`:363`). When a game's wiki unit deletes its sheet, as PLAN §3.5 says it does ("Replaces the `?` rules sheets"; CATS-9's row deletes the Cats sheet), that import breaks the build, and no unit's file list holds `RulesSheet.tsx` after FE-0. So:

1. Load the sheets with `import.meta.glob('../../data/rulesSheets/*.md', { query: '?raw', import: 'default', eager: true })`, keyed by game id, so a deleted sheet is a missing key, not a broken import.
2. For a game with a sheet, nothing changes. For a game with none, the same slide-over renders `WikiBody` for that game, with a link to the full page that opens in a new tab. The slide-over never navigates, so a live match is not left.
3. Add a way for a test to supply the sheet map (the component already takes an `engineId` override for tests, `:98-105`).

Test: with every sheet present, each game's `?` shows its sheet (the existing tests stay green); with the Cats sheet removed from the map, `?` on a Cats route shows the wiki body from a mocked `/api/wiki/cats`, and the location does not change.

## Proofs

1. **Each planted fault fails.** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/wiki/test_wiki_checks.py`. Each of these is a case that asserts the check reports it, with a fixture card on the shared `Game` engine (an MTG-mode `Game` with a hand-built card definition is enough):
   - a digit literal in a manual template;
   - a glossary entry whose proof names a test id that is not collected;
   - a card whose printed text changed after its test (stale `text_sha`);
   - a sentence of a served card's text that no test covers;
   - a test whose covered sentence "Deal 3 damage to target player." is backed by an effect that deals 2.
   Each also has its passing twin: the same fixture with the fault removed reports nothing.
2. **Schema and route.** A schema test: the fixture payload validates, and one with a required field removed does not. A route test against a FastAPI app that mounts only the wiki router, with the game loader pointed at a fixture builder: 200 and a valid payload; 404 for `nope`; 404 with the reason for a real game id that has no module; no import is attempted for an id outside the ten.
3. **The page and the slide-over.** `cd frontend && npx vitest run --config <your cache config> src/pages/DraftWiki.test.tsx src/components/lab/RulesSheet.test.tsx`: the page renders a fixture payload (manual, glossary anchors by the slug table, a card's flavor, a deck), a keyword link points at its anchor, a 404 shows the no-wiki line; the step-6 cases pass. Run vitest with a cache directory outside the coordinator's `node_modules` (PLAN §4.2 "Machine"); link `frontend/node_modules` to hd-bots' packages and do not commit the link. A guess, not yet tried here: a config in your scratch folder that imports `frontend/vitest.config.ts` and adds `cacheDir: '<scratch>/vite-cache'`.
4. **The server imports, the client builds.** `python3 -c "import src.server.main"` exits 0. `cd frontend && npx tsc --noEmit` and `npm run build` exit 0.
5. **suite_diff** (PLAN §2.1) with the base files the coordinator hands you: the only differences are your new test ids, all passed.

## What must not change

- Every game's `?` and Rules button, while its sheet exists: the same sheet, the same slide-over.
- `usePageRulesSheet(sheet)` and `openRulesSheet()` keep their names and signatures (`RulesSheet.tsx:87-97`): `Home.tsx` calls both, and SCP-2 calls `usePageRulesSheet('scp')` from `SCPGameView.tsx` this wave.
- Every other route and page.
- The client state and every recording: this unit changes nothing a match sends.

## Recordings

No change: the wiki route reads card registries and changes no client state.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no dev server, no tournament and no long-lived process. Vite and vitest write their cache outside the coordinator's `node_modules`.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output.
- The payload schema, field by field, and the contract a game's `src/wiki/<game>.py` and its tests follow (the decorators, the probe interface, how a game's census test calls the checks), as a game's wiki unit will read it.
- The verb table as built, one row per verb with the state change it checks.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- How you set vitest's cache directory.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
