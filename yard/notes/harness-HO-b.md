# Harness unit HO-B: the tools

The owner, BRIEF 5.27: "take all of the iterations that I've done on both this and her mark and use that because
ultimately what I want to do is be able to one-shot these roguelikes." HN closed most of what he had said; this unit
closes what HN left open in the tools: a new game's wiki is its own, and the open asks to the harness about the image
tool, the art checks, the stage and the research tools. Every change is for any game; a game's own data stays in its
folders. Nothing was done by hand for a game: where a live game must act, the command it runs is below.

Branch `yard-ho-b`, cut from the trunk at b6362b032, with `origin/yard-trunk` merged at d7838d4b7. The progress log is
`harness-HO-b.notes.md`. Scratch copies of live files were read in `yard-ho-scratch/b/`, outside every checkout.

## What now exists

| # | Ask | What changed | Held by |
|---|---|---|---|
| 1 | HN check, named 4: a new game's wiki is the first game's manual | The wiki builds for any game from what it declares (`packages/wiki/src/pack.ts`): its pack's cards, relics, enemies and fights; its modules' own rules, each module a section; each status of its table as a glossary entry, mapped to the genre's word where its behaviour is that word's; its words table (hero, fight, health, a card that stays in play). The first game's manual and the lines of its pages are its own data (`src/noir/manual.ts`, `src/noir/own.ts`, the type `WikiOwn` in `src/own.ts`), not a condition. A manifest with no wiki builds the pack's wiki; a game's wiki module may export only its data (`wikiData`, `PackWikiData`), built on its pack; the scaffold's template is `harness/scaffold/wiki/index.ts`. `wiki.pages` reads a game with no wiki module on its pack's wiki (fault `wiki.none` beside the rest) and fails an empty front page (`wiki.no-differ`). | `packages/wiki/test/pack.test.ts` (8; red with the first game's lines put back), `harness/test/wiki-pages.test.ts` (6) |
| 2 | beast T6-sidecar-paths | `codex_image.py` writes every path of a provenance file (`out`, `refs`, `session_rollout`, `raw_saved_path`), its errors and its batch lines from the repository's root and the home folder as ~ (`tools/art/paths.py` `shown`). New gate `art.public-paths` (T6 G1 G3 F1, plant `art.provenance-home-path`) fails a JSON file under a game's art holding an absolute path, printing no home folder. `python3 yard/tools/art/paths.py fix <folder>` mends files written before; a second run changes nothing. | `tools/art/test_codex_image.py` (stand-in `tools/art/test-standin/codex`), `harness/test/art-public-paths.test.ts` |
| 3 | beast T6-batch-orphans | Each image session runs in a process group of its own, kept by the run and recorded beside the image lock. Stopped (SIGTERM or SIGINT), `gen` and `batch` stop the groups they started and nothing else, release the lock, print `{"stopped_by", "sessions_stopped", "lock": "released"}` and exit 128 + the signal. A run that finds image sessions it did not start (the record, and the process list read only) leaves them and says so. | `tools/art/test_codex_image.py` (red on the base tool: its three stand-ins left running) |
| 4 | beast T6-art-hint | A game whose manifest names no art run is told so: "<game> names no art run yet: yard/games/<game>/game.json has no art block, which the style stage (T6) writes at its synthesis". Read before the style stage it is a note (undecided, `art.not-yet`); at T6 a fail whose fix is a draft's own check (`pnpm yard art check <its folder> --game <game>`); after T6 a fail for the missing block. No folder override is offered. | `harness/test/art-hint.test.ts` |
| 5 | delve T6-screens-strong | A composed screen's share of strong colour is held to the picked style's own floor, the least of its kept screens (`picked.screens` in the game's references; `node yard/tools/art/check/record.ts --style-screens <screens> --into <references> --what <words>`), no number of the harness's. With no floor recorded the screens part is undecided, which fails as `art.no-anchor` with that command as its fix. Plant `art.dull-screen`: the game's own screens drawn down to a quarter of their colour. The first game's floor is recorded from its three accepted screens (39.1%). | `tools/art/check/screens.test.ts` |
| 6 | beast T6-cage-stays | The shell's stage has a defeat look `stays` (`StageTable.looks`) and a figure kind `down` (`StageFigure.kind`): the figure falls into its defeat pose (with none, crumples in its hit pose) and stays on the stage in colour for the rest of the fight, at reduced, light and lively alike; a save opened mid-fight draws it down from the first frame; a cut waits only until it lies still; it never flinches. It stays a figure of the stage, so `__yard.stage()` and what reads it (the resize sweep) count it on a crowded stage. The template says how a game declares it. | `packages/shell/test/stage/stays-down.test.ts` (8, on the stage's own fixture) |
| 7 | beast T2-titles-list | `python3 yard/tools/research/titles.py fill --dir <research> --list <name> --site <site> --read <day> <saved pages>` makes `titles/<name>.json` from the pages the research stage saved through its own fetch, each list item "<work> - <title>", saying where (the site and each page's title) and when they were read; linted; a second run writes the same bytes. | `tools/research/test_tools.py` `Fill` (red on the base tool) |

Two defects found on the way, each with its test: the wiki's simulated fights dropped a game's own statuses and words
(the second game's wiki did not build: "status rise is not one the game states"; `pack.test.ts`), and the wiki printed
the first game's rule numbers in another game's fight sentences and module rules (`asCited`, `pack.test.ts`).

## What it reads of the live games (read only)

- **The wiki.** The first game's wiki builds to the same 365 files and report as before, byte for byte (`diff -r`
  against a build at the base, after every change). `wiki.pages`, run read only: the first game passes (360 pages);
  the stub fails on `wiki.none` and `wiki.no-differ` alone (22 pages, 12 of 12 of the wiki's own checks pass); the
  second game the same (73 pages, 12 of 12).
- **Absolute paths.** In this checkout, 64 of the second game's 162 JSON files under its art hold one, and 1,319 of
  the first game's 1,770. `paths.py fix` on a scratch copy of the second game's: 64 changed, then 0.
- **Strong colour on composed screens.** The second game's kept voxel screens read 71.0% to 90.0%; its round-4
  draft-1 screens 14.5% to 65.2%, all 20 failing on strong colour alone at the kept screens' floor (they pass the hue
  and band lines); the first game's accepted three 39.1% to 45.4%, passing at their own floor.
- **Titles.** The third game's T2 seat's eleven saved index pages fill 10,425 titles; "The Water Tower" is the title
  "Water Tower" (SCP-2646). Against that seat's own extract (10,361): 80 only here (placeholders, the pages' side-bar
  items, a different split of a work's name), 16 only there (titles with no letter, which no name can equal).

## What each live game's lanes run

- **The Beast** (`yard-trunk-lanes`, the lane that holds `docs/yard/beast/**`):
  - Its titles list, from the T2 r4 draft-1 seat's saved pages (in the beast lanes' scratch,
    `T2/r4/p0/draft-1/series/`, read 2026-12-10), from the checkout's root:
    `python3 yard/tools/research/titles.py fill --dir docs/yard/beast/research --list scp-entries --site "the SCP Wiki" --read 2026-12-10 <scratch>/T2/r4/p0/draft-1/series/scp-series.html <scratch>/T2/r4/p0/draft-1/series/scp-series-{2,3,4,5,6,7,8,9,10}.html <scratch>/T2/r4/p0/draft-1/series/joke-scps.html`,
    then `python3 yard/tools/research/titles.py lint --dir docs/yard/beast/research`. From then on `research.names`
    holds every name of the game to it.
  - Its art run's provenance files written before this merge, by the graphics lane:
    `python3 yard/tools/art/paths.py fix art-runs/yard-beast` (and `yard/games/beast/art` if it holds JSON), so
    `art.public-paths` passes at T6's gate.
  - The cage: its stage table gives each foe `defeat: "stays"`, and its `views.stage` names a caged foe `kind: "down"`
    at its place from its defeat on (T7 builds the client).
- **The block world** (graphics lane): before its next art gate (T7), record its kept style's floor of strong colour:
  `node yard/tools/art/check/record.ts --style-screens art-runs/yard-delve/style/voxel/screens --into docs/yard/delve/style/references.json --what "the kept style voxel's own composed screens"`
  (71.0% on the screens as they are), and `python3 yard/tools/art/paths.py fix art-runs/yard-delve`. Its wiki at W1:
  copy `yard/harness/scaffold/wiki/index.ts` to `yard/games/delve/wiki/index.ts`, write its front page and keywords,
  and name it in `game.json`'s `wiki`.
- **Her Mark**: nothing. Its wiki is the same bytes; its references gain only its screens' floor.

## For the checker

Lines in files this unit does not own:

- `harness/stages/W1.md` (500 words; the replacement is no longer). The paragraph "**The generator takes a game** ...
  compare the built folders." becomes: "**The generator builds a game's wiki from what it declares**
  (`yard/packages/wiki/src/pack.ts`): its pack's cards, relics, enemies and fights, its modules' rules (each module a
  section), its statuses and its words table. Copy `yard/harness/scaffold/wiki/index.ts` to
  `yard/games/<game>/wiki/index.ts` and name it in `game.json`'s `wiki`; it exports `wikiData`. The first game's wiki
  must build to the same pages as before: compare the built folders." In the "Everything else is generated" line,
  "the rules pages, from `yard/games/<game>/bible/rules.json`" becomes "the rules pages, from its modules' rules".
- `harness/stages/T1.architect.md` (482 words): its titles bullet becomes "- When the theme draws on a body of named
  works (an entry list, a catalogue, a series), their titles, so no name of the game is one of them: save the pages
  that list them, then `yard/tools/research/titles.py fill --list <list> --site <site> --read <day> <pages>` writes
  `docs/yard/<game>/research/titles/<list>.json` with where and when they were read, and `titles.py lint` reads it.
  From the story on, `research.names` lists every name of the game that is one of them."
- `harness/stages/T6.synthesis.md`, its references bullet, after "the picked style's floor of strong colour": ", its
  kept screens' own (`node yard/tools/art/check/record.ts --style-screens <its kept screens> --into <references>
  --what <words>`)".
- `packages/shell/src/game.ts` is shared: this unit added the defeat look `stays` and the figure kind `down` only.
- The asks, answered on the trunk after the merge:
  - `pnpm yard ask --game beast --answer T6-sidecar-paths --by harness --how "codex_image.py writes its provenance paths from the repository's root and the home folder as ~ (tools/art/paths.py); art.public-paths fails an absolute path under a game's art (T6 G1 G3 F1); paths.py fix mends files written before (HO-B)"`
  - `pnpm yard ask --game beast --answer T6-batch-orphans --by harness --how "each image session in a process group of its own; a stopped gen or batch stops what it started and nothing else, releases the lock and says what it stopped; a run leaves the sessions it did not start and says so (tools/art/codex_image.py; HO-B)"`
  - `pnpm yard ask --game beast --answer T6-art-hint --by harness --how "a game whose manifest names no art run is told so, with what the style stage does about it: a note before T6, a fail at T6 with a draft's own check as its fix, a fail after T6 (harness/checks/art/run.ts noArtBlock; HO-B)"`
  - `pnpm yard ask --game beast --answer T6-cage-stays --by harness --how "the stage's defeat look stays and figure kind down: the figure falls into its defeat pose and stays on the stage for the rest of the fight at every motion level (packages/shell/src/game.ts, stage/director.ts; HO-B)"`
  - `pnpm yard ask --game beast --answer T2-titles-list --by harness --how "titles.py fill makes titles/<list>.json from the pages the research saved, with where and when read; the lane runs it (yard/notes/harness-HO-b.md); HO-B"`
  - `pnpm yard ask --game delve --answer T6-screens-strong --by harness --how "a composed screen's strong colour is held to the picked style's own floor, its kept screens' least (record.ts --style-screens; rules.ts screens; plant art.dull-screen; HO-B)"`

## Runs at the end (from `yard/`, at the pushed head)

| Command | Result |
|---|---|
| `pnpm typecheck` | 31 projects clean |
| `vitest --config harness/test/vitest.config.ts` | 358 passed (351 at the base, 7 new) |
| `vitest --config harness/brief/test/vitest.config.ts` | 83 passed |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 29 passed (399 s) |
| `vitest --config packages/shell/vitest.config.ts` | 308 passed |
| `vitest run packages/wiki/test` | 128 passed |
| `vitest --config tools/art/check/vitest.config.ts` | 59 passed, 14 skipped (the first game's own screens are LFS pointers in this checkout; with `YARD_ART_RUNS` at a checkout holding them, screens.test.ts 15 of 15) |
| `vitest --config tools/art/vitest.config.ts` | 74 passed |
| `python3 -m unittest discover -s tools/art -p 'test_*.py'` | 7 passed |
| `python3 tools/research/test_tools.py` | 47 passed |
| `pnpm yard ledger check` | ok |
| the first game's wiki | 365 files and the report, the same bytes as at the base |
| `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (600 s) |
| `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt` | 3 items, the same text |
| `pnpm game --workers 2 --game four-dollars` | ok in 301.8 s (its wiki check 360 pages) |
| `pnpm game --workers 2 --game stub` | ok in 625.7 s (wiki check not run: its manifest names no wiki) |
