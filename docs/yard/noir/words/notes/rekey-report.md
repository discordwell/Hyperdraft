# The re-key step, and check A's open list closed

`check-a.md` left five items open. Four are closed on `yard-words` (the fifth, the picture briefs' "the road kid", is the painters'). This page says what the tools do now, what they gave at this branch's head and on `origin/yard-story` merged with it, and the commands the merge's builder runs, in order. Working notes: `rekey.md`.

## 1. The census at the head

`node tools/words/census.ts --check`, `census.ts sections --check` and `join.ts --check` pass at the head; the words tools' tests pass (62). The trunk's X4c had moved 54 shared lines (`core/src/observe.ts`, `protocol/src/narrate.ts`) and added two words:

- 48 entries followed their strings by the re-key step alone.
- 6 lines X4c reworded (the hit's three lines and the Block gain now read the game's word for Block; "the case is passed" now reads the game's word for passed). Each follows its line by a person's answer (`rekey-answers.json`): the old text as X4c built it, the decision kept in the new template.
- `noirWords.pass` and `noirWords.passed` have entries in chrome: «close», «closed» (one name for one outcome: the game closes a case however it ends, and core's "the {w.fight} is {w.passed}" then shows "the case is closed", as the table decided for that line).
- The census reads X4c's "{by}you gain {e.delta} {blockWord(w)} ({e.after})." again (a game word in a template counts as a word).

## 2. The re-key step

`yard/tools/words/rekey.ts`, its rules in `rekey-plan.ts` (tested in `rekey.test.ts`), writing through `section-file.ts`, the one reader and writer of the section files (`rewrite-section.ts` uses it too).

- **A moved string.** An entry whose key shows neither its old nor its new text is renamed to the one other key of its scope that shows either: a client key's file; a content key's object (its case, lead, act or district; the intro's panels and the wiki's lists as a list). Never to a key a settled entry holds, and never when a settled entry in that scope shows the same text worded otherwise. Same-worded entries whose strings stand at as many keys pair in the keys' order (a symbol's name and its tooltip's title, both "Clue"): any pairing gives the same table.
- **A built plan line, a new string set in code.** A `plan:` entry, or a `new:` one, takes the one built key that shows its text exactly: in the case its plan slot names, else in its section's act. A plan line built in the table's words is taken while the census still lists it as planned.
- **A key another entry holds.** An entry lands only where the holder moves too, or where the holder is a cut whose string is in the game no more (it is retired: the built day-off lines took the keys of the lines the table cut). Otherwise both are listed.
- **The rest** is listed for a person, with what its key shows now and where its text stands elsewhere; and every census row no entry holds is listed with the section it belongs to.
- It writes the section files, then runs `join.ts`, `census.ts` (the census reads the table's plan lines), `census.ts sections` and `join.ts`. `--dry-run` prints the plan and writes nothing. `--with <answers.json>` takes a person's answers (`{ key, to?, old?, new?, why? }`) through the same writer. It refuses to run on a stale census or while two entries hold one key. Run twice, the second run writes nothing (at the head, on the merge, and after an apply).

The census needed four readings fixed to be read the same before and after the merge and the apply: the Ledger's front page in `run/Ledger.tsx` (yard-story moves it out of `Over.tsx`); the cutscenes between acts (rule 186's closings and openings, which yard-story builds, read as the ending is); a string a branch wrote over a table key, read as it stands; and the table read from the section files, which keep the entries `words.json` drops once their string is gone.

## 3. The real case: `origin/yard-story` merged with this branch

`origin/yard-story` at aea90d15b, merged with `yard-words` at e5b7a94ce (the tools as committed here), in a scratch worktree, then removed. Nothing of it is on this branch.

### The three conflicts

Each takes both sides; the measurement used this, and the typecheck is clean with it.

- `core/src/engine/waves.ts`: import both, `import { LAST_WAVE_AGAIN, runCleared } from "../mechanic.ts";`, and keep both clauses of `checkCleared`'s comment: "up to LAST_WAVE_AGAIN times, and is passed after that, or at once when the module has no second way", then "Before the room ends that way, a module may bring in what it told (X4c, mechanic.ts `cleared`), and then the room is not cleared." The body merges cleanly and calls both.
- `core/src/ops.ts`: `intent` takes yard-words' `"mend"` (after `"gainBlock"`), and `caseEffect` takes yard-story's `"tip"` (after `"call"`).
- `protocol/src/text.ts`: the lead's tags are `[l.redPencil ? (w.eliteLead ?? "elite") : "", l.soured ? "soured" : "", l.tip === true ? "hot tip, today only" : ""]`, with one comment for both (the elite's word, and rule 187's hot tip).

### The commands, in order, from `yard/`

| # | Command | On the merge |
|---|---|---|
| 1 | `pnpm install --frozen-lockfile` | |
| 2 | `node tools/words/census.ts` | 3,452 rows |
| 3 | `node tools/words/rekey.ts --dry-run` | the plan below; nothing written |
| 4 | `node tools/words/rekey.ts --report <file>` | 306 renamed, 5 retired; a second run writes nothing |
| 5 | A person settles what step 4 lists (answers through `rekey.ts --with <answers.json>`) and gives each string no entry holds an entry in its section (under `VOICE.md`), then `node tools/words/join.ts` | not done here: the counts below are the tool's alone |
| 6 | `node tools/words/join.ts --check` | 73 problems, every one a listed entry or an unheld string (82 since check A2, `../check-a2.md`: it names every entry the re-key step lists, 26, and the 56 unheld) |
| 7 | `node tools/words/apply.ts --check --report <file>` | 600 to rewrite, 116 to remove, 2 not placed, 4 moved |
| 8 | `node tools/words/apply.ts --report <file>` | 128 files written |
| 9 | By hand, in the same commit: `BUILD-WORDS.md` W1, "By hand beside the tool" | not done here |
| 10 | `node tools/words/census.ts`, then `node tools/words/rekey.ts` | 3,336 rows; 2 followed (the wiki's lines 4 and 5, which the removal of lines 2 and 3 moved down), 2 cuts retired |
| 11 | `node tools/words/census.ts --check`, `census.ts sections --check`, `join.ts --check`, `apply.ts --check` | the first two pass; `join.ts --check` 73 (step 5's); `apply.ts --check` 2 not placed and 4 moved (step 5's and step 9's) |
| 12 | `node tools/words/apply.ts` | writes no file |
| 13 | `pnpm exec vitest run --config tools/words/vitest.config.ts`, `node_modules/.bin/vitest run --project 'game*' --tags-filter '!sweep'`, `node_modules/.bin/vitest run packages/client`, `pnpm typecheck` | below |
| 14 | `pnpm game:frames` (the client's 8 tests that read `loops/frames.jsonl`), then `pnpm game:soak` (W1's check: only the content hash moves) | not run here |

### What the re-key step did

| | |
|---|---:|
| Entries in the table | 2,768 |
| Settled: the key shows its old or new text, or its plan line is still planned | 2,354 |
| Followed: a string at a new key of its file or object (272 client, 12 shared lines) | 284 |
| Matched: a plan line yard-story built (the 15 cutscene lines, 4 day-off lines, Act 3's office line, the 2 optional steps) | 22 |
| Retired: a cut whose key a built plan line took (the 4 day-off lines, Act 3's call) | 5 |
| Done: a cut whose key and string are both gone | 5 |
| Listed for a person | 26 |
| Strings no entry holds | 56 |

Check A counted 296 the step could do on a17a1dd5b; on aea90d15b it did 306 and retired 5.

**Listed for a person (26), and why:**

- `content.acts[1].name`: the table cuts "Dry Work"; yard-story named Act 2 "Black Water". Cut it or keep the new name.
- `content.cases[night_court].opening.says`: yard-story reworded it ("June Lacey's in the dock..."), and its old plan quote is a plan row again. Give the entry the built text as old.
- `content.flags[tenants_out].meaning`: yard-story wrote the plan's day 9 line ("A lamp was lit on my landing.") where the table words the flag "A League lamp was lit on your landing. A Faceless Guest joins every case.". Which the flag says is the table's to settle, and the plan line's entry its other half.
- `run/Over.tsx:43`, `:47`, `:48`, `:50`: the Ledger's front page moved to `run/Ledger.tsx` (`:22`, `:14`, `:14:2`, `:14:3`). Four answers with `to`. A key moves to another file only by a person's answer.
- `encounter/band.ts:242:3`, `shared/theme/symbols.ts:406`: reworded by yard-story (the clue's tooltip is "In the casebook: {meaning}"). New old texts, by answer.
- `run/set-words.ts:59` to `:60:3`, `:75`, `:75:2` (9): the words set on Ida's paper in the intro now stand twice or three times, since yard-story sets them on Act 3's opening panel 2 too. Each is one entry with its words for two or three keys: a person says which key is the entry's and gives the others entries.
- `run/hub/Office.tsx:122`, `:123`, `:127`, `:278`, `:278:2`, `:284`, `:289`, `:289:2` (8): the same in the office, where yard-story draws a shut map and door (`ShutHot`, labelled THE MAP and GO OUT as the open ones are) and more CLOSED cards. `:122` waits on `:127`.

**Strings no entry holds (56):** set-words.ts 18 and Office.tsx 16 (the copies above), Ledger.tsx 6 (the four that moved, and Act 2's closing headline in two literals, «MAYOR LOST IN MINE FLOOD» and «GORSKI ELECTED», where the table has one `new:` string), symbols.ts 4 (the hot tip's symbol, the clue's new line), Seam.tsx 3 («Go on»), CityMap.tsx 2 and LeadCard.tsx 2 (the hot tip's tooltip), and one each in CaseCard.tsx, band.ts, narrate.ts (the act's log line), `content.people[clerk].name`, and the Night Court plan quote above. Each gets an entry in its section under `VOICE.md`.

### What `apply.ts` did

| | |
|---|---:|
| Applied: a text rewritten | 600 |
| Applied: a cut string removed (the 11 cutscene lines among them) | 116 |
| Strings applied | 716 |
| Kept, and the game shows it | 1,329 |
| Waiting on the unit that stops showing it | 492 (W3: 92, W4: 109, W5: 67, W6: 65, W7: 59, W10: 31, W8: 10, a person: 12, story: 47) |
| Shared by every game: not applied | 21 |
| Skipped: `plan:` 100, `new:` 72 | 172 |
| Moved (the 4 listed above that the table holds) | 4 |
| Could not place (`LeadCard.tsx:249`, `:249:2`) | 2 |
| Constants split; lines renumbered | 2; 2 |
| Bible lines rewritten, removed, already right; not matched | 19, 58, 3; 82 |
| Test quotes rewritten: a whole line, a name in a longer quote; of a cut line, left | 107, 123; 23, 3 |

### The tests

| | Before the apply | After |
|---|---|---|
| `pnpm typecheck` | clean | clean |
| Fast gameplay (`game*`, not `sweep`) | 4,028 passed, 2 failed | 3,955 passed, 66 failed |
| Client | 632 passed, 8 failed | 605 passed, 35 failed |

Before the apply: the client's 8 read the missing `loops/frames.jsonl`; gameplay's 2 are the anchor's "the-boss" example (it ends at 25 HP where it expects 58, in the merged engine, whose `checkCleared` both sides changed: yard-story's cap on a last wave's returns, 11d96f26b, and the trunk's X4c; it fails before any word is applied, so it is the merge's to settle) and the carbon test, which finds yard-story's two cutscene lines that say "carbon" (the apply rewrites both without it, and the test passes after).

After the apply, by kind (gameplay, client). No failing test quotes a whole line that changes everywhere to one new text: those 107 the tool rewrote. Every kind left is a unit's or a person's:

| Kind | Gameplay | Client | Whose |
|---|---:|---:|---|
| The merge's own, failing before the apply (the anchor's example; `frames.jsonl`) | 1 | 8 | the merge; `pnpm game:frames` |
| A test that expects a line the table cuts (a case's opening, a fight's line, a close's line, a cutscene's line and its speaker, two lead hooks, a day off's line) | 11 | 2 | W1 with W3, W4, W6: the test goes with the line |
| A rule of writing the table retires (per-line limits, the intro's 46 words, joints ending in a colon, "never says you", names met before use, lint 20's short line, the seams' word totals) | 11 | 0 | W1 and W12 (section 3 retires them) |
| A name the table words two ways (Fire as Smoke and Flames, Cold water, A Round) | 5 | 0 | a person: which one the test means |
| Rules text or a typed command printed from the game's words (day off, the shop, close and closed: the relics' text, "fence" typed, the contract test that pins the first game's words) | 7 | 0 | a person, with the rules |
| Code or a test keyed by a display name (verify-4a's expectations by intent name, the wiki's checks and pages, the art catalog's bust for "the Ragman's man", Head Start's drawing) | 21 | 3 | W7, W13, the wiki's |
| A fault in the table the dry run found (a flag's meaning read inside a sentence; Strand's swap line) | 1 | 1 | the section's writer |
| A quote of a template's evaluated text, or of part of a line (tooltips, notices, the band, the chips, Room 9, the won screen, the told lines, the wine cellar's example "Bridget: It locks behind you, mister.") | 7 | 21 | each screen's unit (W4 to W10) |
| A recorded text (`sim`'s text digest) | 1 | 0 | record it again |
| The carbon test's list of built strings that still say it | 1 | 0 | W1 by hand: it names strings the apply removed |
| **All** | **66** | **35** | |

## 4. Check A's small items

- **The shop sign's title.** The census reads constant tables of names a screen shows whole, one word included (`NAME_TABLES` in `client.ts`): `dayoff.tsx`'s `TITLE` and `account.ts`'s `OFF_DUTY_LABEL`. `dayoff.tsx:48:3` "The Fence" is the table's «Shop», as `noirWords.dayOffName.fence`; Rest and Study, and the calendar's REST and STUDY, are kept.
- **The ten `apply.ts` could not place.** Eight are placed or rightly waiting now, and the report says for each what a person changes:

| Key | Now |
|---|---|
| `content.cases[the_spur].beats[2].line.says` | waits on the story build: a cut in a case whose name the story build takes out leaves with its case |
| `noirStory.channels[chalk].joint[1]` | split: `joint: { 1: "Old Tuesday sent me.", 3: CHALK }` |
| `content.cases[the_roofs].scene.name` | split: `scene: { ...loft, name: "The Roofs" }` |
| `Title.tsx:132` | the table words it with the code's own name, "You have a run saved in {title}." (the same words on screen) |
| `store.ts:203` | the same, "{nameIn(enc, uid)} came out of its spend slot: {where}." (`where` is the table's four reasons, word for word) |
| `account.ts:34` (now `:34:3`) | placed: the census reads SHOP in `OFF_DUTY_LABEL` |
| `wiki.differ.standard[2]`, `[3]` | removed: the two lines after them show texts nothing else in the list shows, so `rekey.ts` follows them to `[2]` and `[3]` after the apply |
| `LeadCard.tsx:247`, `:247:2` | a person's: "the new text reads `other`, which RouteButton() at client/run/LeadCard.tsx:247 does not have; a person gives it that name (or words the table with names it has) and runs the tool again" |

A constant is split only when the census's walk, run on the content with that one edit, shows the keys that asked reading their new text and no other key's text changed; exactly one place that reads the constant must pass. A middle line goes only when each line after it will show a text no other string of its scope shows.

- **What the builder does by hand.** `BUILD-WORDS.md` W1, "By hand beside the tool": `INTRO_VERSION` 3, W2's speakers, the carbon test's list, `LeadCard`'s other route, what `rekey.ts` lists, and `census.ts` with `rekey.ts` once more after the apply.

At the head after the apply (a scratch worktree, removed): `census.ts --check`, `census.ts sections --check` and `join.ts --check` pass, `apply.ts --check` fails only on `LeadCard.tsx:247` and `:247:2`, a second `apply.ts` writes no file, and `pnpm typecheck` is clean.
