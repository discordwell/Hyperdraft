# Harness unit HW, builder C: the art check's method, the research tools, and the words, shell and screen asks

You want to one-shot these games, and you do not playtest for defects. Against the gaps and asks given to this seat:

1. **A recorded measure is held to the measure that made it.** A test that needs no picture fails every recorded block
   whose method is not the art check's current one, naming the file, the block and the command. A tool measures a
   game's blocks again on their own pictures and writes the new method only where every other number is the same. The
   method now covers only the code the measure runs, so a function added beside it, a comment or a docstring moves
   nothing. The first game's four blocks are restamped; the second, third, fourth and sixth games' stale blocks each
   measured again on scratch copies to the same numbers, with the command each runs.
2. **One reference script** for every game, its record sealed and verified at the research gate; the gate also reads
   every data file for addresses, bare tags, the list's owners and common words, research.md's questions against the
   readers', and a catalogue kept as a table. A name the research or the story proposes is searched in five sources
   and judged, at T1 and, by a new gate, at T2.
3. **The run's money is on screen at every point of a run** (your complaint on the second game): a new gate fails a
   page of a run that does not draw it. An installed card is drawn in its carriage (the fourth game's row). A stop that
   pays no money says none; a share-alike source's credit says it is shared alike; and nine more asks of the text game,
   the shell, the art check and the look-alike reading.

Still not done: the train's stage (a figure riding a car, cars coupled and sliding off), a backdrop moving in layers,
the forecast for each end-turn payload, the scene sampler's away spans, and most of the asks scored 2 and 1.

---

## For the maintainer

Branch `yard-hw-c`, cut from the trunk at `de94abfe5`, `origin/yard-trunk` merged at `e84eb7c2c` (`2f59ce61c`, clean)
and again before the end (below). Notes, each reading with its theory: `yard/notes/harness-HW-c.notes.md`. Scratch:
`yard-hw-scratch/c/` (the restamped scratch copies in `refs/`, their outputs in `refs/*.out`).

### What was built, item by item, with its commits

| Item | What | Commit |
|---|---|---|
| 1 (HW-6) | `tools/art/check/method.py`: a measure's method is `reads:` and a hash of the top-level code its entry reaches (by name, and through an alias module's attributes, as screen.py reads measure.py as `M`), comments, docstrings and blank lines left out; a file whose reached code looks a name up at run time (getattr, globals, eval, ...) is hashed whole. `pixels.ts` `method()`, `screenMethod()`, `isCurrent()` (a method of the old 12-hex form stays current while its whole files are unchanged, so nothing current today went stale). `restamp.ts`: each screen.py block measured again on its own pictures, from one checkout or several (`--pictures`, repeatable), under the worker lock; the method written only where every other field is the same; each moved field named otherwise; the folders to materialize named where pictures are absent. `methods.test.ts` (no picture): every recorded method current; a function added beside the measure, a comment, a docstring move nothing; a line the measure runs moves it; restamp on seeded pictures. `references/four-dollars.json` restamped. | `30072bd85` |
| 2 (gap 7) | `tools/research/refs.py`, the one reference script (`--dir`; families, directions, hue groups and game from the game's `sources.json`; `--cache` or `YARD_REF_CACHE`, no temp default; Commons asked 50 titles a request; a colourless reference grey; `pictures`; a seal; `verify`), `test_refs.py` (38 tests, the sixth game's kept, on a fixture). `tags.py`: every `.json` and `.txt` under the folder searched for addresses; a bare `[counted]`, `[read]`, `[inferred]` listed unless the file's head defines it. `belongs.py lint`: owners in shape B's forms, no common word alone (dictionary, stems, a row's `common` says why), listed apart so a later stage's check still runs. research.tags runs `refs.py verify` and `belongs.py lint`. Six plants. | `03e719fa6` |
| 2 | `titles.py fill --of WORK --take table [--column N] \| --take items`; a citation's source stops at a segment that opens a new tag; a unit's own run reads its folder's files as readers; `parity.ts` refuses an empty or blank affordance and `parity.screen-list` fails such a table; plants `research.carried-citation`, `parity.empty-affordances`. | `9ba11b33e` |
| 2 (HW-7) | `tools/research/names.py` (search in English Wikipedia, Wikidata, Open Library, MusicBrainz, Steam, one request at a time; `taken`; `table`; `lint`; `check`), `test_names.py` (a loopback server answering as each API does); research.tags runs `names.py lint --research`; new gate `research.names-searched` (T2, `gameRows`): the title and every name of the bible searched and judged. T1's unit, integrator, verifier and architect texts say refs.py and names.py. Probed once live: "Hellbound Train" found Savoy Brown's album, the 2011 comic and 21 MusicBrainz works. | `d114328e7` |
| 2 | research.md's questions held to the readers' own (T1-questions-answered, its T1 half): on the third, fourth and sixth games' folders 58, 91 and 93 ids, none apart; plant `research.unheld-question`. | `e41d72eef` |
| 3 | `screen.money-always-shown` (gate: T7 G2 G4 J1 F1 F6), holds LN294; plant `screen.money-hidden`; the screen registry test reads its checks from the group's files. On the frame fixture's facts (the template): pass, 190 pages of a run hold money and draw it. | `f33c7e94d` |
| 3 | `screen.installed-card-seen` (gate, `gameRows`), holds LN222; the shell's fight facts state `where`; plant `screen.installed-card-unseen`. | `e65ce28c0` |
| 3 | A stop that pays no money says none in any money word (core text `payWithoutZero`, the text game, the shell map's tooltip); a screen list's marks give the names lists their `why` only. | `8173f0443` |
| 3 | `page.look-alike`: a turn ended as a module that names its payloads ends it (`turnEnd`), and the game's word for a card used up (core text `Words.exhaust`, which the card text says). | `39585e384` |
| 3 | The art check: an enemy's facing from the game's art tables (`cast.<id>.facing`) and its pose plan (`facing`); each card asked for the pieces its plan names (`pieces`, a missing one a fault); T6.synthesis.md says them. | `85bccf6b4` |
| 3 | The art check prints each composed screen's readings (chroma, strong colour, lead hue, hues, the band in two parts, weakest outline), deciding nothing, before a game records its line. | `4fdde9608` |
| 3 | The hero's loss in the hero's health word; a status on the text game's rows as the game counts it; a narrated scene line printed plain. | `ab1ec7f9c` |
| 3 | `page.credits-shown`: a share-alike source's credit says what the game makes from it is shared alike; plant `page.share-alike-unsaid`. | `4d307b81f` |
| 3 | LN274 and LN270 held by `research.names`, LN266 by `research.names-list`. | `82a2af552` |
| 4 | The scaffold: its client template already draws the money marked `valueOf="gold"` on every page of a run and states `where`; read on the frame fixture's facts by the two new gates (pass). Its research is the harness's tools: nothing to copy. | (read, no change) |

### Each ask, answered (each answer's words are in its command below)

The fourth game (`--game last-train`), 13: T6-stale-anchors, T1-refs-tool, T1-sources-address, T1-lint-common-word,
T1-refs-seal, T1-refs-batch, T1-tags-no-map, T2-names-parity-row, LN222-holder, T6-foe-ahead-facing, T6-car-coverage,
T6-screen-readings. The sixth (`--game only-skating`), 10: T6-stale-anchors, T1-data-address, T1-tags-bare,
T1-lint-owner, T1-titles-table, T1-parity-empty, T1-titles-name-left, T1-cite-carry, T2-names-parity-row,
T1-ln274-holder. The third (`--game beast`), 5: T4-zero-pay, T4-look-alike-fate, T4-hero-lost, T4-row-counts,
T1-questions-answered (its T1 half; the T3 half is a T3 check, builder B's stage). The second (`--game delve`), 2:
LN294-holder, A1-scene-narration. Items with no ask, answered by commit above: HW-6, HW-7, HV-NH2.

### What the checker must merge or change in another builder's files

- `yard/harness/intake/test/apply.test.ts` line 227 pins G4's told lines with `LN294`; LN294 is held by the gate
  `screen.money-always-shown` now, so it leaves G4's list (builder A's HW-5 derives the list; if not, drop `"LN294"`
  there). It is the one failing test of `harness/intake/test` at this head.
- `yard/harness/stages/T2.*.md` (builder A's or B's): one line, "Search every name the story proposes (the title, the
  cast, the places, the scenes' titles) with `python3 yard/tools/research/names.py search --dir
  docs/yard/<game>/research --proposed \"<where>\" \"<name>\"` and judge it with `names.py taken`; the gate
  `research.names-searched` fails a name with no row."
- No other builder's file is touched. `harness/reference/parity.ts` and `harness/checks/parity` (no builder's) carry
  the T1-parity-empty mend; `games/stub-frame/client/planted/` (a fixture) gains the share-alike client.

### Whether anything of the first game moved

Nothing recorded. Its text digest (`packages/sim/test/text-digest.test.ts`): 2 of 2, equal, at `ab1ec7f9c` and after
(every words change reads a field the first game does not state: `healthLost`, `heroHealth`, `statusCounts`, `exhaust`,
`money`; its narrated scene lines are on no map). `references/four-dollars.json`: its four screen blocks' method only
(`f4b8a687cfa3` to `reads:17dd7cdd3f4e`), every number the same, measured on its pictures (the main checkout's
`art-runs/yard-noir`); its `screens.test.ts` re-measure of the anchors passes there (25 of 25). The trace gate was not
run: nothing under core's engine, sim, players, mechanics or content-noir changed, only core's text.

### What is not built

T4-incoming-hold (waits on core's forecast for each named payload), T2-away-span (the story sampler and a check no
builder holds), T6-train-figure and T6-train-stage, T6-moving-ground, HV-NH7d, T5-kept-page (core's `FenceView.kept`
is not on the trunk yet), T5-card-now (waits on builder B's module member), T5-offer-gloss, T5-target-slot,
T7-step-clump, G2-names-art, T2-ending-by-fact, B5.17-hook-swept, HV-NH7c, T4-cage-words, G2-seed, G2-run-history,
HV-NH3, HU-NH5, and T1-questions-answered's T3 half. `restamp.ts` restamps the screen.py blocks; a research's own
measures (the top-level `method`) are recorded again by `refs.py measure` (none is stale today). The art plants for the
facing and the car pieces are tests on the rules: an art plant needs a game's art run on disk.

### What each live game's next stage meets

- **The second game** (delve): its style references' five blocks are stale; run `node tools/art/check/restamp.ts
  --game delve --pictures <a checkout holding art-runs/yard-noir> --pictures <its graphics lane>` (below) before its
  next art check, and at G4 its client draws the money marked `valueOf="gold"` on every page of a run (LN294).
- **The third game** (beast): its references' two blocks are stale (the same command, `--game beast`), its client's
  SCP-3125 credit adds "What the game makes from it is shared under the same licence." at T7, and its words may state
  `exhaust: "Used up"` so the look-alike reading reads it.
- **The fourth game** (last-train): its references' two stale blocks (and three of the old form) restamp with the same
  command; its pose plan gives `pieces: { "*": ["char.car_{id}.idle"], <each firing card>: ["char.car_{id}.attack"] }`
  at its next art stage; its research's `measure_refs.py` and its test retire for `yard/tools/research/refs.py`.
- **The sixth game** (only-skating): its references' five blocks restamp with the same command (`--game
  only-skating`); its research's copy retires the same way; LN274 and LN270 are held by `research.names` at F6.

### Suites at the final head

At most two workers, on the machine shared with the live runs:

- `pnpm typecheck`: clean but `games/delve/client` (its import of `art-runs/yard-delve/final/voxel/manifest.json`, not
  checked out in this sparse worktree: the base fails the same).
- The core, protocol, wiki and lint suites (`vitest run packages/core/test packages/protocol/test packages/wiki/test
  packages/lint`): 957 of 957 (the determinism lint's one finding, a pattern it read as a division, mended).
- The shell's 391; the client template's 17; the screen checks' 264; the art check's 82, 15 skipped, and
  `methods.test.ts` failing on the 11 stale blocks it names (below), as it must until the restamps run.
- `harness/test` 565 of 565 (the research, page, words, audio and credits checks' tests among them); `harness/brief/test`
  93; `harness/test/stage` 81; `harness/test/lanes-run` 31; `harness/intake/test` 139 of 140, the one the LN294 pin
  above; the research tools' Python tests 60, `test_refs.py` 38, `test_names.py` 5.
- `pnpm gfx --game stub-frame` (port 6400): green, 43 frames, 26 of 26 plants shown; `pnpm gfx:input --game
  stub-frame`: green, 54 of 54. The new gates on its facts: `screen.money-always-shown` pass (190 pages hold money,
  each draws it), `screen.installed-card-seen` pass (no card stands on a board in the scaffold's pack).
- `pnpm yard ledger check`: ok.
- The first game's text digest: 2 of 2, equal.

### The restamp commands, from `yard/` of a checkout that holds the game's docs, with the expected output

Each was run on a scratch copy of the game's `docs/yard/<game>/style/references.json` with the pictures of the main
checkout (`art-runs/yard-noir`, `yard-delve`, `yard-beast`) and the lanes' graphics checkouts (`yard-trunk-lanes/graphics`,
`.../last-train/graphics`, `.../only-skating/graphics`); every block restamped, every other field the same:

- `node tools/art/check/restamp.ts --game delve --pictures <noir and delve art> --pictures <...>`: picked.screens,
  picked.scenes, accepted.screens, accepted.scenes and accepted.outline `07185bdac267 -> reads:17dd7cdd3f4e, every other
  field the same: restamped`; `wrote docs/yard/delve/style/references.json: 5 blocks restamped`.
- `--game beast`: accepted.screens and accepted.outline, the same; `2 blocks restamped`.
- `--game last-train`: picked.screens, picked.scenes, accepted.outline (`f4b8a687cfa3`) and accepted.screens,
  accepted.scenes (`07185bdac267`), each `-> reads:17dd7cdd3f4e`; `5 blocks restamped`.
- `--game only-skating`: the same five (two from `07185bdac267`, three from `f4b8a687cfa3`); `5 blocks restamped`.

Until these four run, `tools/art/check/methods.test.ts` fails, naming each block and this command: 11 stale blocks
(delve 5, beast 2, last-train 2, only-skating 2); the six blocks of the old form that are current pass as they stand.

### The commands, from `yard/` on the trunk after the merge

- `pnpm yard ledger check`
- `node_modules/.bin/vitest run --config tools/art/check/vitest.config.ts` (fails `methods.test.ts` until the four restamps above run)
- `pnpm yard ask --game last-train --answer T6-stale-anchors --by "harness HW" --how "harness HW-c (30072bd85): the first game's four screen blocks are restamped by tools/art/check/restamp.ts, every other field the same; a method is now taken over the code the measure runs (method.py), so a function added beside it moves nothing; tools/art/check/methods.test.ts fails any recorded method that is not current, naming the file, the block and the restamp command, which measured this game's stale blocks again to the same numbers"`
- `pnpm yard ask --game only-skating --answer T6-stale-anchors --by "harness HW" --how "harness HW-c (30072bd85): the first game's blocks are restamped, and this game's own five measured again by tools/art/check/restamp.ts --game only-skating to the same numbers on a scratch copy; its next stage runs that command, never a game-side script; methods.test.ts fails a stale block until it does"`
- `pnpm yard ask --game last-train --answer T1-refs-tool --by "harness HW" --how "harness HW-c (03e719fa6): yard/tools/research/refs.py is the one reference script (--dir, its families, directions, hue groups and game from the game's sources.json, --cache or YARD_REF_CACHE with no temp default), its output the shape record.ts reads, its tests yard/tools/research/test_refs.py run by harness/test/research.test.ts; the games' copies retire"`
- `pnpm yard ask --game last-train --answer T1-sources-address --by "harness HW" --how "harness HW-c (03e719fa6): tags.py searches every .json and .txt under a research folder for addresses, references/sources.json included, and research.tags fails one (plant research.address-in-sources)"`
- `pnpm yard ask --game only-skating --answer T1-data-address --by "harness HW" --how "harness HW-c (03e719fa6): tags.py searches every .json and .txt under the folder, nested folders included, for addresses (a titles list's titles and a name search's found works left out, as works' names); plant research.address-in-data (a belongs row's why and engine/deep/census.json)"`
- `pnpm yard ask --game only-skating --answer T1-tags-bare --by "harness HW" --how "harness HW-c (03e719fa6): tags.py lists a bare read, counted or inferred, alone or as a segment after ';', unless the file's head defines it as its convention ('`[counted]`: ...'); plant research.bare-tag"`
- `pnpm yard ask --game last-train --answer T1-lint-common-word --by "harness HW" --how "harness HW-c (03e719fa6): belongs.py lint lists a one-word match string the dictionary holds (YARD_DICT or /usr/share/dict/words; its plural, past and -ing forms too) unless the row's common says why it is the work's, and research.tags runs lint; plant research.common-word-match ('train')"`
- `pnpm yard ask --game only-skating --answer T1-lint-owner --by "harness HW" --how "harness HW-c (03e719fa6): belongs.py lint lists an owner in none of shape B's forms (a video game, a board game, a television series, a film with its year, a song, a book, a short story, a comic, a company, a person, an organisation, a site, this yard's game), and research.tags runs lint; plant research.owner-off-form ('Games Workshop')"`
- `pnpm yard ask --game last-train --answer T1-refs-seal --by "harness HW" --how "harness HW-c (03e719fa6): refs.py measure writes a seal over all it wrote but the date, and refs.py verify, which research.tags runs, fails a missing or broken seal, a reference not as listed and a picture neither measured nor failed; plant research.references-edited"`
- `pnpm yard ask --game last-train --answer T1-refs-batch --by "harness HW" --how "harness HW-c (03e719fa6): refs.py keeps this game's three changes, each tested in test_refs.py: Commons asked 50 titles a request (CommonsBatches), a colourless reference grey (Printers), the pictures printer"`
- `pnpm yard ask --game only-skating --answer T1-titles-table --by "harness HW" --how "harness HW-c (9ba11b33e): titles.py fill --of WORK --take table [--column N] reads each table's column as titles of the one work given, navigation, infoboxes, footnotes and the Sources, References, Notes and like sections left out; tested on a saved table page"`
- `pnpm yard ask --game only-skating --answer T1-titles-name-left --by "harness HW" --how "harness HW-c (9ba11b33e): titles.py fill --of WORK --take items takes each list item's left side as the title where it reads 'name - description', and leaves out an item led by a date or a number and the sources' sections"`
- `pnpm yard ask --game only-skating --answer T1-parity-empty --by "harness HW" --how "harness HW-c (9ba11b33e): parity.ts tableOf refuses an empty affordance list and a blank affordance, and parity.screen-list fails such a table as parity.table-unread; plant parity.empty-affordances"`
- `pnpm yard ask --game only-skating --answer T1-cite-carry --by "harness HW" --how "harness HW-c (9ba11b33e): a segment after ';' that opens a new tag cites the citing file's own table; plant research.carried-citation"`
- `pnpm yard ask --game last-train --answer T1-tags-no-map --by "harness HW" --how "harness HW-c (9ba11b33e): with no research.md yet, tags.py reads the folder's Markdown files as readers by stem, so '[read: nosuch R1]' is listed in a unit's own run; 'of' and like words before an id are connectors"`
- `pnpm yard ask --game last-train --answer T2-names-parity-row --by "harness HW" --how "harness HW-c (8173f0443): the names checks read bible/screens.json's marks for their why only, never a mark's screen, table or mark"`
- `pnpm yard ask --game only-skating --answer T2-names-parity-row --by "harness HW" --how "harness HW-c (8173f0443): the names checks read bible/screens.json's marks for their why only, never a mark's screen, table or mark"`
- `pnpm yard ask --game only-skating --answer T1-ln274-holder --by "harness HW" --how "harness HW-c (82a2af552): LN274 and LN270 are held by research.names (F6) and LN266 by research.names-list; their look halves stay the judges'"`
- `pnpm yard ask --game last-train --answer LN222-holder --by "harness HW" --how "harness HW-c (e65ce28c0): LN222 is held by screen.installed-card-seen (gate: T7, G2, G4, J1, F1, F6): each card the state places outside the chassis's piles is drawn in the zone its slot names (data-card-zone 'car:3'), from the shell's fight facts' where; plant screen.installed-card-unseen"`
- `pnpm yard ask --game last-train --answer T6-foe-ahead-facing --by "harness HW" --how "harness HW-c (85bccf6b4): the art check reads an enemy's facing from the game's art tables (art.cast.<id>.facing) and its pose plan (facing by id or role); tested on the rules"`
- `pnpm yard ask --game last-train --answer T6-car-coverage --by "harness HW" --how "harness HW-c (85bccf6b4): the pose plan's pieces ('*': ['char.car_{id}.idle'], a firing card's ['char.car_{id}.attack']) ask each card of content for its car, and coverage fails one missing as it fails a missing enemy"`
- `pnpm yard ask --game last-train --answer T6-screen-readings --by "harness HW" --how "harness HW-c (4fdde9608): the screens reading prints each composed screen's chroma, strong colour, lead hue, hues, figure band in its two parts and weakest outline, deciding nothing, while no line is recorded"`
- `pnpm yard ask --game beast --answer T4-zero-pay --by "harness HW" --how "harness HW-c (8173f0443): a stop whose tier pays no money says none in any money word, on the text game's map line and the shell map's tooltip (core text payWithoutZero); the first game's lines as before"`
- `pnpm yard ask --game beast --answer T4-look-alike-fate --by "harness HW" --how "harness HW-c (39585e384): page.look-alike ends the turn with the empty payload or the first a module lists (turnEnd), and reads the game's word for a card used up (Words.exhaust, e.g. 'Used up') beside the chassis's words of what stays or leaves"`
- `pnpm yard ask --game beast --answer T4-hero-lost --by "harness HW" --how "harness HW-c (ab1ec7f9c): core text lostWord says a foe's loss in Words.healthLost and the hero's in Words.heroHealth (then healthLost, as before); tested on a game stating both"`
- `pnpm yard ask --game beast --answer T4-row-counts --by "harness HW" --how "harness HW-c (ab1ec7f9c): the text game's rows say a status Words.statusCounts names as statusSaid says it ('Counted +1', a state by its name), every other as before"`
- `pnpm yard ask --game beast --answer T1-questions-answered --by "harness HW" --how "harness HW-c (e41d72eef): at T1, research.tags lists a question id research.md's questions section holds that no reader defines, and one a reader defines that it does not list (plant research.unheld-question); the T3 half, a check of the synthesis's answers, is T3's, builder B's"`
- `pnpm yard ask --game delve --answer LN294-holder --by "harness HW" --how "harness HW-c (f33c7e94d): LN294 is held by screen.money-always-shown (gate: T7, G2, G4, J1, F1, F6): every page of a run whose state holds money draws it marked data-value-of='gold' inside the window, and a game whose economy holds money and states it on no page fails; plant screen.money-hidden"`
- `pnpm yard ask --game delve --answer A1-scene-narration --by "harness HW" --how "harness HW-c (ab1ec7f9c): the text game prints a narrated scene line plain, as endingLine does"`
- `pnpm yard note --game delve --by maintainer --placed G4 "The client draws the run's money with the shell's BarItem marked valueOf gold on every page of a run, which screen.money-always-shown gates (LN294), and the style references' stale blocks are restamped first: node tools/art/check/restamp.ts --game delve --pictures <checkouts holding art-runs/yard-noir and yard-delve> (harness HW-c f33c7e94d, 30072bd85)."`
- `pnpm yard note --game beast --by maintainer --placed T7 "The client's credit of the bible's SCP-3125 line adds 'What the game makes from it is shared under the same licence.', which page.credits-shown now gates, the words state exhaust 'Used up', and the references' two stale blocks are restamped with tools/art/check/restamp.ts --game beast (harness HW-c 4d307b81f, 39585e384, 30072bd85)."`
- `pnpm yard note --game last-train --by maintainer --placed T7 "The research's references/measure_refs.py and its test retire for yard/tools/research/refs.py (sources.json gains its families list), the pose plan gives pieces for each card's car, and the references' stale blocks are restamped with tools/art/check/restamp.ts --game last-train (harness HW-c 03e719fa6, 85bccf6b4, 30072bd85)."`
- `pnpm yard note --game only-skating --by maintainer --placed T7 "The style references' five blocks are restamped with tools/art/check/restamp.ts --game only-skating, the research's measure_refs.py retires for yard/tools/research/refs.py, and every name a later stage adds to the bible is searched with yard/tools/research/names.py (harness HW-c 30072bd85, 03e719fa6, d114328e7)."`
