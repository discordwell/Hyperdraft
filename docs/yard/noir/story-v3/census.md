# The four dollars: a census

Every place the four dollars, the phrase, the title *Four Dollars* or an identifier built from them lives, and what a sweep for a new hook and title would take. It answers BRIEF 5.17 ("the $4 theme is baked into everything").

**What was read.** Paths starting `yard/` are the game as built, on the join branch (`yard-join`, at `c49034db` when read; another run was changing it). Paths starting `docs/`, `art-runs/`, `frontend/`, `src/`, `scripts/` and `tests/` are this branch, which is `origin/main` (`7fbc7813`). Every text file in `yard/`, `docs/yard/` and `art-runs/yard-noir/` was scanned for `four dollars` in any spelling (`four-dollars`, `four_dollars`, `fourDollars`), `$4`, `4 dollars`, `four bills`, `another dollar` and `forty cents`, and every file and folder name for the same. Lines that rest on Ida paying Augie without the words were found by reading Ida's lines. Every candidate picture was looked at.

**What is not counted as work.** Build output is regenerated, never edited: `yard/packages/client/dist` (367 files), `yard/packages/wiki/dist` (362), `yard/loops/.cache` (456), `yard/loops/frames*.jsonl`, `yard/packages/client/public/art` (copied from the finals), screenshots under `shots/`, and the three play builds under `art-runs/yard-noir/review/play-build-*`. None is in git.

**The live site does not serve the game yet.** On 2026-12-07, `https://hyperdraft.discordwell.com/roguelike/four-dollars/` answers with the site's own page (title `HYPERDRAFT`), not the game. The path has not shipped, so no outside link depends on it.

## Summary

| Kind | Count | Where it bites |
|---|---|---|
| 1. Words a player reads | 21 strings in 14 source files of the game, and 4 outside it | The title on every screen and wiki page; the intro; the office; one Act 1 lead; the ending; a boss relic; Room 9; the Over screen; the shelf |
| 2. Pictures | 4 paintings show the bills; 5 show the knotted handkerchief that carries them; 3 show Ida holding it; 3 code-drawn stand-ins show bills | The intro's panel 2, the relic, the office prop and the ending are in use now |
| 3. Identifiers | The game id `four-dollars` in 55 tracked files (81 ledger rows), 2 names on disk and 11 files outside `yard/`; 6 hook identifiers in 23 tracked files and 33 tracked art files (27 named `four_dollars`, 6 named `office.prop.dollars`) | Only the URL path and the harness's owner pages show an identifier, and both turn the game id into words |
| 4. Documents and tests | 29 test files in `yard/` and 2 outside; 12 living documents; 66 record files in `yard/` and 77 in `docs/yard/` | Tests quote the strings and ids; the records stay as written |

None of the 21 strings carries an owner's dated design-detail mark. The dated marks near them protect other details ("HYPERDRAFT" in capitals; death restarts the run), so the sweep may change every string below.

---

## 1. Words a player reads

### In the game (`yard/`)

| # | String | File | Screen |
|---|---|---|---|
| W1 | `Four Dollars` | `packages/client/index.html:6` | The browser tab while the page loads |
| W2 | `Four Dollars` (the title token `skin.title.name`) | `packages/client/src/shared/theme/skin-a.ts:22` (skin B inherits it) | The title screen's heading (`run/Title.tsx:94`); every screen's tab title, for example "Four Dollars · Extra loose · `commit`" (`shared/app/App.tsx:108`); the Credits screen, as "HYPERDRAFT YARD: Four Dollars" (`run/Credits.tsx:13`) |
| W3 | "The Flats smell like wet coal and other people's laundry. Mrs. Pruitt's hands smelled like lye, and her four dollars smelled like both." | `packages/client/src/run/NewRun.tsx:27` | The new-run screen's epigraph |
| W4 | "Start with the four dollars." | `packages/content-noir/src/story/channels.ts:26` | The prologue's black beat, on a profile's first run (`run/hub/Prologue.tsx`) |
| W5 | "Ida Pruitt paid me four dollars. It was what there was." | `channels.ts:30` | The prologue's panel 2, over `panel/intro/four_dollars` |
| W6 | "Cable Street, over the shoe repair. Four dollars on the blotter." | `packages/content-noir/src/story/act1.ts:269` | The office caption in Act 1 |
| W7 | Tooltip title "Four dollars" | `packages/client/src/run/hub/Office.tsx:324` | The office in Act 1: the hot spot on the blotter |
| W8 | "Ida Pruitt's four dollars." (tooltip line and aria-label) | `Office.tsx:324-325` | The same hot spot, and screen readers |
| W9 | "Ida Pruitt pawned her wedding band at Sorkin's to make up your four dollars. ..." | `packages/content-noir/src/act1/leads.ts:153` (lead A1-8B, "A Wedding Band") | The lead card's full text on the board; the text game's lead list |
| W10 | "Ida had pawned her wedding band at Sorkin's to make my four dollars. Sorkin keeps a copy of every ticket he writes." | `story/act1.ts:228` | The office passage the cobbler brings for A1-8B; the notebook |
| W11 | "It's four dollars, Ma. It's what there is." (Dot) | `packages/content-noir/src/act3/spine.ts:240` | The ending's doorstep panel, on a won run with *dot_willing* |
| W12 | Relic name `Four Dollars` (boss: no heal after a case, Fill 2 at each encounter's start) | `packages/content-noir/src/relics/boss.ts:55` | The boss relic choice, the relic bar's tooltip, the Over screen's relics, the wiki's relic page and lists, the text game ("take Four Dollars") |
| W13 | Room 9 scene "Another Dollar": "Ida leaves another dollar at the desk, since it's taking longer than four." | `packages/client/src/run/Room9.tsx:31` | Room 9, after a run lost in Act 2 |
| W14 | Room 9 scene "From the Top": "... You're drinking my coffee. Again, from the four dollars." | `Room9.tsx:33` | Room 9, after the first lost run |
| W15 | Button "AGAIN, FROM THE FOUR DOLLARS" | `packages/client/src/run/Over.tsx:236` | The Over screen after a loss |
| W16 | Wiki title `Four Dollars` | `packages/content-noir/src/wiki/index.ts:10` | Every wiki page's tab title and header (about 360 pages), the glossary's "Four Dollars' own" on 54 terms, the manual |
| W17 | "Your client. She pays you four dollars to find her daughter Dot." | `wiki/index.ts:18` | The wiki's People page, Ida's entry |
| W18 | "Four Dollars is a roguelike deckbuilder: you play Augie Sloane, ..." | `packages/content-noir/src/wiki/differ.ts:9` | The wiki's "How this game differs" page |

Three more lines rest on Ida paying Augie without saying the words. They change only if the new hook changes why Ida pawned her band or what she owes:

| # | String | File | Screen |
|---|---|---|---|
| W19 | "Ida pawned her wedding band at Sorkin's to pay me." | `packages/content-noir/src/act1/hooks.ts:30` | A1-8B's one line on its lead card. A new line keeps the 12-word limit (the owner, BRIEF 5.4, marked in the file's header) |
| W20 | "I put Ida's pawn ticket on Sorkin's counter. He looked at it like it owed him money." | `story/act1.ts:123` | Sorkin's case, opened from A1-8B |
| W21 | "Sal's ledger had every name on Tar Street. Ida Pruitt's was in it, nine dollars behind. ..." | `story/act1.ts:140` | Big Sal's case close |

The text game (`packages/protocol`) shows the content strings W9 and W12. It shows no story passage, so W3 to W8, W10, W11 and W13 to W15 never reach it.

### Outside the game

| # | String | File | Where |
|---|---|---|---|
| W22 | Title `Four Dollars` | `frontend/src/roguelike/shelf.ts:29` | HYPERDRAFT's front door (the Roguelike plate's "1 game on the shelf · Four Dollars", the cover's alt text, "Four Dollars: run in progress") and the `/roguelike` shelf page |
| W23 | "Harrow, 1931. A laundress pays an ex-cop four dollars to find her missing daughter. A noir detective deckbuilder." | `shelf.ts:30` | The shelf page |
| W24 | The path `/roguelike/four-dollars/` | `shelf.ts:32`, and the server folder (section 3) | The address bar, and any link to the game |
| W25 | `Four Dollars` (the play page's default name) | `yard/tools/play-server/serve.ts:120` | The local play copy's page: tab title and heading |

`deploy.sh` (lines 159, 175, 238) and the `Makefile` (12, 27) say "Four Dollars" to the operator only.

### Copies of the same words in tracked files

`yard/packages/content-anchor/src` repeats W4, W5, W6, W9, W10, W11 and W12 as they stood at the tag `yard-anchor`. No player sees that package (section 3, "Do not rename").

---

## 2. Pictures

Each picture below was looked at in `art-runs/yard-noir/final/B`. Production mounts `final/B-frozen-acts` by default (`docker-compose.prod.yml:71`, `Makefile:18`); the last column says which of these that folder holds.

### They show the bills

| Picture | What it shows | Used now | In `B-frozen-acts` |
|---|---|---|---|
| `panel.intro.four_dollars` | Ida's chapped hands untying a knotted white handkerchief on the green blotter; four bills inside | The prologue's panel 2 (W5) | No: a build served from it draws the stand-in |
| `relic.four_dollars` | Four bills fanned out of a knotted blue-striped handkerchief | The relic's emblem (W12) | Yes |
| `office.prop.dollars` | Three creased one-dollar bills, Washington and the "1" painted | The Act 1 blotter (W6 to W8) | No |
| `panel.a3.clerk` | Four bills in the handkerchief, pushed under a clerk's brass bars | Not yet: painted in top-up 4 for story v2 | No |

All four go with the hook. Renaming the relic but keeping its picture, as story v2 planned for *The Float*, leaves four bills in a knotted handkerchief on screen: the old hook's own image.

### They show the knotted handkerchief that carries the bills

The bills are hidden. The handkerchief means the four dollars only because the story says so.

| Picture | What it shows | Used now | In `B-frozen-acts` |
|---|---|---|---|
| `panel.doorstep_home` | Dot presses the handkerchief into Ida's hands at the door; Augie a step below | The ending with *dot_willing* (W11) | Yes, the older version (Dot in the lilac livery coat); `final/B` holds top-up 4's grey-tweed repaint |
| `panel.doorstep_shut` | Augie alone on the step, the handkerchief in his palm, as Dot goes in | The ending without *dot_willing* | Yes |
| `panel.a2.home` | Augie looks down at the handkerchief in his palm; Dot and Ida in the doorway | Not yet (story v2, Act 2's opening) | No |
| `panel.a2.office` | The handkerchief small on the blotter; Dot in the doorway is the focus | Not yet (story v2) | No |
| `panel.end.court` | A clerk passes the handkerchief back across the rail to Dot and Ida | Not yet (story v2's ending) | No |

These five survive if the new hook's object fits in Ida's knotted handkerchief. If it does not, the two in use need repainting, and the three unused ones follow story v3.

### Ida holds the handkerchief, and it reads on its own

`bust.ida`, `person.ida` and `office.glass.ida` (blurred behind the door glass) show Ida with a small knotted white handkerchief at her waist. A widow's handkerchief reads without the story. They stay unless the new hook drops Ida.

### Drawn in code (`yard/packages/client/src/shared/assets/draw/`)

- `hub.ts` `introPanelSvg("four_dollars")`: a bill-green rectangle with a ring, the stand-in for the prologue's panel 2. A build served from `B-frozen-acts` shows it.
- `hub.ts`, prop `dollars`: two overlapping bills, the stand-in for the office prop. A build served from `B-frozen-acts` shows it.
- `hub.ts`, the office stand-in: the `four_dollars` spot drawn in bill green.
- `objects.ts:107`: a relic whose name matches `/dollar|cash/` gets the bills glyph. It follows the relic's name.

### Looked at and clear

`office.base` (the blotter is bare), `panel.a1.book`, `panel.a3.carbon`, `panel.ending`, `panel.last_image`, `panel.last_image_alone`, `panel.intro.city`, `panel.intro.dot`, `panel.intro.stairs`, `panel.room9`, and the shelf cover `frontend/public/covers/four-dollars.webp` (the Flats plate with Augie on it; only its file name carries the title). `relic.retainer` shows an envelope of bills; it is the Retainer, a detective's fee, not the four dollars.

### Copies on disk

The four bill pictures exist again in `raw/B`, `matte/B`, `raw/C`, `matte/C`, `style/B3`, `rejected/B` (`panel.intro.four_dollars.a1`), `rejected/C` (`relic.four_dollars_v1`), `catalog/C/review/pilot5` and every old frozen folder (`B-frozen-1205`, `-1205c`, `-hub`, `-topup4`). Those are records (section 3, "Do not rename").

---

## 3. Identifiers

### The game id, `four-dollars` (the title)

| Where | Files | What breaks if it changes |
|---|---|---|
| `yard/games/four-dollars/` and its `game.json` `id`; the bible's `game` (`games/four-dollars/bible/story.ts:644`) | 1 folder, 2 files | The manifest reader rejects an id that differs from its folder, so both move together |
| `packages/core/src/manifest.ts:12` `DEFAULT_GAME` | 1 | Every command's default game |
| The harness's code: `checks/screen/facts.ts:54` `CLIENT_GAME`; `checks/story/run.ts:28`'s map key; `plants/story/base.ts:10-11`; the `--game` defaults in `cmd/owner-runs.ts`, `cmd/brief.ts`, `cmd/check.ts` and `cmd/art.ts`; `intake/cli.ts:58`; `ledger/check.ts:103` | 9 | Each falls back to a game that no longer exists |
| `harness/ledger/rows.json`: 81 of 197 rows have `scope: "game:four-dollars"` | 1 | Every row scoped to this game. A one-time rewrite of the data is the migration |
| Names made from the id: `ledger/render.ts` `scopeWords` ("game:four-dollars" reads "Four Dollars"), `intake/apply.ts` `readWord` (the owner types "L53 Four Dollars"), `scaffold/scaffold.ts` `titleOf`, `docsFolder` and `artFolder` | 3 | Nothing breaks. With the id kept and the title changed, the owner's stop pages keep saying "Four Dollars", and he must type the old title to scope a row |
| `yard/tools/art/check/references/four-dollars.json` (its file name and `game` field), written by `check/record.ts`; named in both manifests (`games/four-dollars/game.json:7`, `games/anchor/game.json:6`) | 2, and both manifests | The art check finds no references until the file and both manifests agree |
| The harness's run folders, `yard/runs/<id>/` (stop pages, notes, certificates, players) | 0 on disk here | A folder elsewhere would be orphaned; moving it is the migration |
| Comments and usage text that name the default (`loops/*.ts`, `packages/sim/bin/*`, `packages/players/bin/*`, `packages/protocol/bin/play.ts`, `packages/wiki/bin/*`, `harness/readers/stage.ts`, two READMEs) | 22 | Nothing |
| Tests | 15 | They assert the id |
| Outside `yard/`: `frontend/src/roguelike/shelf.ts` (id, href, cover), `frontend/public/covers/four-dollars.webp` and `scripts/roguelike/make_cover.py:22`, `scripts/roguelike/build-yard.sh:39-42`, `Dockerfile:72`, `docker-compose.prod.yml:71` (`/app/roguelike/four-dollars/art/B`), `src/server/roguelike.py` (docstring), `deploy.sh` (reads the hrefs from `shelf.ts`), `Makefile` (comments), `tests/test_server_roguelike.py`, `frontend/src/pages/FrontDoor.test.tsx` (test ids `shelf-four-dollars`, `shelf-four-dollars-play`) | 11 | The URL path (W24). The path has not shipped, so renaming it before the first deploy needs no redirect. After a deploy, the old path needs one redirect route in `src/server/roguelike.py` |

**What does not break.** Saves: they live in the origin's localStorage under `yard.noir.save`, so a new path keeps them, and the front door finds a run through the new href's `save-format.json`. Run logs: their header names the game `noir` (`content.name`), not the id. The client's assets: the build uses `base: "./"`, so it runs under any path.

### The hook's identifiers

| Identifier | Where | What breaks if it changes | Migration |
|---|---|---|---|
| Relic `four_dollars` | `packages/content-noir/src/relics/boss.ts:55`; art key `relic/four_dollars` and file `relic.four_dollars.webp` (`final/B` and every frozen folder); `client/src/shared/assets/catalog.gen.ts` (generated); `tools/art/subjects/relics.json:18`; the wiki page `relics/four-dollars.html` and tooltip key `r:four-dollars` (the slug comes from the id); 2 test files | Saves: no more than any content change, since a save from another build is already refused by its content hash and the profile is kept. Run logs: replay already needs the run's own build. The trace gate (`packages/sim/test/trace/digest*.txt`) hashes every action and the final state, so a traced run offered the relic changes its digest. Recorded frames hold `"relics": [..., "four_dollars"]` and are rerun by `pnpm game:frames`. The picture's file must be renamed in the folder production mounts, or the client draws the glyph | None for players. Re-record the trace gate in the same commit, said to be a content change |
| Office thing `four_dollars` | `content-noir/src/city/types.ts:21` (the `OfficeThing` union), `city/harrow.ts:210`; `client/src/run/hub/Office.tsx:278, 323-325` (`data-thing`), `hub/city.ts:71`; `draw/hub.ts:130, 174, 181`; `tools/art/hubspots.ts:154`, `hub.design.json:745`, `hub.ts:179`; the finals' `manifest.json` (`hub.office.base.hotspots.four_dollars`) | When the office is painted, the client reads hot spots and prop places only from the finals' `manifest.json`, so the manifest must be rebuilt by `tools/art` and re-frozen | None |
| Prop `dollars` and art key `office/prop/dollars` | `Office.tsx:60, 251`; `hub/city.ts:71`; `draw/hub.ts:162, 242`; `catalog.gen.ts:552`; `tools/art/hub.ts:218, 349`, `hubspots.ts:167`; `tools/art/catalog.test.ts:1101`; the finals' `manifest.json` (`props.dollars`, `arrivals.dollars`); file `office.prop.dollars.webp` | As above | None |
| Art key `panel/intro/four_dollars` | `channels.ts:30`; `catalog.gen.ts:558`; `draw/hub.ts:248`; `tools/art/hub.ts:179`; `tools/art/catalog.test.ts:1097`; file `panel.intro.four_dollars.webp` | It names a picture that is replaced, so the new picture brings a new key | None |
| Room 9 scene `another-dollar` | `client/src/run/Room9.tsx:31` | A profile keeps the scene ids it has seen (`room9Seen`), across builds. A player who saw it sees the new scene once | None |
| Story object `four-dollars`, with hook words `["four dollars", "$4"]` | `games/four-dollars/bible/story.ts:668` and the scenes that name it; the plant `harness/plants/story/hook-coincidence.plant.ts`; `harness/checks/story/test/story.test.ts:96` | The story checks (`packages/lint/src/story/hook.ts`) read it. It is rewritten from story v3 | None |

### Already neutral: keep

The package `@yard/content-noir` and its exports `noir`, `noirStory` and `noirCity`; the content's name `noir` (written in every run log's header); the save keys `yard.noir.save`, `.settings`, `.player`, `.runs`, `.run.*`, `.outbox` and `.probe`; the art run `art-runs/yard-noir`; the docs folder `docs/yard/noir`. They name the genre, not the title or the hook.

### Not the hook: keep

The Retainer relic, the Pawn Ticket relic, the card Marked Bill, the case *Twelve Dollars and a Watch* (`twelve_dollars_and_a_watch`), the other sums (two dollars, eleven dollars, fifty dollars, a dollar a body), the Ragman's interest mechanic, and Ida's office channel `ida`.

---

## 4. Documents and tests

### Tests that quote it

In `yard/` (29 files, 107 lines):

- **The strings.** `packages/content-noir/test/story.test.ts:223` (W10), `acts-2-3.test.ts:114` (W11), `vocab-text.test.ts:212` (W12), `packages/client/e2e/screens.spec.ts:26` (W14), `e2e/acceptance.spec.ts:580, 592` (W15, W2), `client/gfx/input/variants.spec.ts:39, 57` (the tab title), `tools/play-server/test/server.test.ts` (W25).
- **The relic id and name.** `content-noir/test/relics-b.test.ts:99, 323-325` and `test/verify-4a/relics.test.ts:224-242`.
- **The art keys.** `tools/art/catalog.test.ts:1097-1101`.
- **The game id.** `packages/core/test/manifest.test.ts`, `packages/sim/test/game-arg.test.ts`, `loops/game-arg.test.ts`, `tools/art/check/check.test.ts`, and 13 harness test files (`brief`, `checks/screen`, `checks/story`, `intake` ×2, `readers`, `stop` ×2, `test/fixtures/other-readings.json`, `test/ledger`, `test/marks`, `test/new`, `test/owner-runs`).
- **The title used only as sample input.** `packages/client/test/run/variants.test.ts:89-91` (to `pageTitle`) and `packages/wiki/test/glossary.test.ts:38-56` (to `familiarLine`). They test behaviour that does not depend on the title and pass with any string.

Outside `yard/`: `frontend/src/pages/FrontDoor.test.tsx` (7 lines) and `tests/test_server_roguelike.py` (14 lines).

### Living documents: a sweep updates them

| Document | Lines | What it says |
|---|---|---|
| `docs/yard/noir/bible/02-story.md` | 10 | The pitch, the epigraph, Augie's want, the premise, the ending, Ida's prop, Room 9's two scenes. Story v3 supersedes it, and the art tool reads its looks |
| `docs/yard/noir/bible/04-cards-and-relics.md` | 3 | The relic's row (line 268) |
| `docs/yard/noir/ui/SPEC.md` | 6 | The title token, Room 9's scene, the AGAIN button and its acceptance lines |
| `docs/yard/harness/README.md`, `DESIGN.md`, `BUILD.md`, `DESIGN-check-build.md`, `DESIGN-check-ledger.md`, `owner-ledger.md` | 55 | "Four Dollars" as the first game's name, and `--game four-dollars` in commands |
| `yard/loops/README.md`, `yard/packages/client/README.md` | 3 | The default game and the served path |
| `docs/design/front-door.notes.md` | 25 | The shelf's runbook: the path in `curl` checks |

### Records: they stay as written

- `yard/`: `notes/` (45 files), `playtests/` (15; `pilot-1` is marked FROZEN), `VERIFY-4a.md`, `VERIFY-client.md`, `harness/ledger/H2.notes.md`, `harness/ledger/H2-blind.md`, `harness/fixtures/index.json` and `harness/fixtures/anchor.md`.
- `docs/yard/`: `BRIEF.md` (the owner's words), `noir/story-v2/` (11 files, 279 lines), `noir/drafts/`, `noir/bible/notes/`, `noir/ui/codex/`, `noir/ui/design-*.md`, `harness/audit-*`, `harness/critique-*`, `harness/design-evals.md`, `harness/design-generic.md`, `harness/design-pipeline.md`, `harness/process/` (34 files), `delve/research/` (9 files, which cite the first game by its name), `research/`.
- `docs/design/front-door-look.md`.
- `art-runs/yard-noir/`: the catalogs and their jobs (`catalog/A` to `D`), `raw`, `matte`, `rejected`, `qa`, `looks`, `review`, `sheets`, `style/B3`, `subjects-pulp` and the old frozen folders (93 tracked text files, 219 lines; 27 tracked files named for the four dollars).
- The ledger's quotes and the row `B5.14-hook`. Rows L16 and L18 state rules in the maintainer's words ("Four Dollars is a film noir detective story ..."): they take the new title as text when the id moves.

---

## 5. The sweep

### What each change needs

| Change | Text only | Needs a picture | Needs a migration |
|---|---|---|---|
| The title (W1, W2, W16, W18, W22, W25) | Yes | No | No |
| The shelf line (W23) | Yes | No | No |
| The epigraph and the black beat (W3, W4) | Yes | No | No |
| The prologue's panel 2 (W5) | The line | Yes: `panel.intro.four_dollars`, a new picture under a new key | No |
| The office in Act 1 (W6 to W8) | The caption and tooltip | Yes: `office.prop.dollars`, and the stand-in in `draw/hub.ts` | No. The finals manifest is rebuilt |
| A1-8B and its neighbours (W9, W10, W19, W20) | Yes | No | No |
| Big Sal's close (W21) | Yes, if Ida's debt changes | No | No |
| The ending (W11) | The line | Only if the new object does not fit in Ida's handkerchief: `panel.doorstep_home` and `panel.doorstep_shut` | No |
| The relic (W12) | The name | Yes: `relic.four_dollars` shows the hook | No. Re-record the trace gate |
| Room 9 and the Over button (W13 to W15) | Yes | No | No |
| Ida's wiki line (W17) | Yes | No | No |
| Story v2's unused panels (`panel.a3.clerk`; `panel.a2.home`, `panel.a2.office` and `panel.end.court` if the handkerchief goes) | Not used yet | Drop or repaint | No |
| The game id and the URL path (W24) | No | No | Yes: the ledger's 81 scopes, the `games/` folder, the references file, and a redirect only if the path has shipped by then |

### A safe order

1. **Decide story v3 first.** The hook, the object, the title and the new game id are settled before anything else changes (BRIEF 5.17).
2. **Make the harness read names from the manifest.** `scopeWords`, `readWord` and `titleOf` read the manifest's `title` instead of building it from the id, and `yard new` takes an id that is not the title. This is three functions and their tests. It does not depend on the new title, and it keeps the next game from baking its title into its id.
3. **Change the text, with the tests that quote it.** Change W1 to W21 and W25, the relic's name, and their tests, in one content commit. The content hash changes once, which already refuses saves from the previous build.
4. **Change the pictures, with the identifiers that name them.** Paint the new intro panel, office prop and relic emblem, and the doorsteps if the handkerchief goes. Give them new keys, and drop `panel/intro/four_dollars`, `office/prop/dollars`, the `four_dollars` office thing, the relic id and `another-dollar` in the same commit. Rebuild the finals' `manifest.json` and `catalog.gen.ts`, run `pnpm yard art check`, rerun `pnpm game:frames`, re-record the trace gate, and freeze a new finals folder for production.
   Steps 3 and 4 reach the play copy and the site together. A build with the new words over the old pictures shows the owner a half-changed hook.
5. **Rename the game id**, while no other run is editing `yard/harness`. Make one scripted commit: `git mv` the `games/` folder and the references file, replace `four-dollars` in the 55 files, and rewrite the ledger's scopes. Then run the yard suite, the harness tests and `scripts/ci_quick.sh`.
6. **Change things outside `yard/`.** Change the shelf entry, the cover's file name, `build-yard.sh`, the Dockerfile check, the compose mount, the server and front-door tests, and the runbook. Add a redirect only if `/roguelike/four-dollars/` has shipped by then. The deploy is the owner's stop.
7. **Update the living documents** in section 4.
8. **Check that the old hook is gone.** From the repository's root, this must list only records, `yard/packages/content-anchor` and `games/anchor`:

   ```sh
   rg -l -i -e 'four[ _.-]?dollars?' -e '\$4\b' -e 'another[ -]dollar' \
     yard frontend src scripts tests Dockerfile docker-compose.prod.yml deploy.sh Makefile \
     docs/yard/noir/bible docs/yard/noir/ui/SPEC.md docs/yard/harness/*.md docs/design/front-door.notes.md \
     -g '!**/dist/**' -g '!**/node_modules/**' -g '!yard/notes/**' -g '!yard/playtests/**' -g '!yard/loops/.cache/**'
   ```

   Then look at every picture a run shows, in the finals folder production mounts.

The `main` branch, which production deploys, carries an older subset: 10 files in `yard/packages` with these strings, no Act 2, no story or city folders and no game manifests. The sweep lands on the join branch and reaches the site when that branch merges.

### Do not rename

- **`yard/packages/content-anchor` and `games/anchor`.** The anchor is the owner's well-tuned build frozen at the tag `yard-anchor`. Its content hash `d1d0edd40a08017c` is pinned in `harness/fixtures/index.json`, and an edit voids the backtest's proof. It keeps its `four_dollars` relic, its office thing and its old lines. No player sees it. It is the one place where the owner's rule cannot hold, because it records a past build. Only its manifest's `references` file name follows step 5.
- **The records in section 4.** They describe what was true when they were written. This includes every art-run file named for the four dollars outside `final/B`, and the old frozen folders.
- **The neutral names** in section 3.
- **The neighbours** in section 3 that are not the hook.

### The owner's rule here, and its cost

The owner's rule for later games is that no identifier carries the title or the hook. Here is what it costs to make that true in this game:

- **The hook's identifiers** are the relic, the office thing, the prop, the intro panel's key, the Room 9 scene and the story object. They live in 23 tracked files (4 of them in the anchor, which stay) and 3 file names in `final/B`. Each names a thing the sweep replaces, so renaming costs nothing beyond the replacement, apart from one trace re-record. Worth it.
- **The game id** is in 55 tracked files: 16 that key on it, 22 comments, 15 tests and 2 READMEs. Add 81 ledger rows, 2 names on disk and 11 files outside `yard/`. It is one scripted commit and one data rewrite, a few hours of agent time with the test runs, and it adds no deploy beyond the one step 6 already needs. Worth it, for four reasons:
  - The id is the one identifier anyone reads. It is the URL path, and the harness turns it into the name on the owner's stop pages and into the word the owner types.
  - The path has not shipped, so no redirect is needed today.
  - Step 2 fixes the stop pages but not the URL or the commands.
  - An id of `noir` would match the six names that already say noir: the package, its exports, the content name in run logs, the save keys, the art run and the docs folder. The harness's own conventions, `docsFolder("noir")` and `artFolder("noir")`, already give `docs/yard/noir` and `art-runs/yard-noir`. The game would then have one name inside it, with the title in the title token alone, and a later title change would touch strings and pictures only.
