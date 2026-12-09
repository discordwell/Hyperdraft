# W1, the dry run: what `apply.ts` does to the game

`yard/tools/words/apply.ts` (BUILD-WORDS.md W1) writes `words.json` into Her Mark by key. This is its proof on the game as the trunk has it: `origin/yard-trunk` c80f80a88 merged into `yard-words` (b9bf3ae86), the tool at 8f33a33f7, run on a throwaway local branch that was deleted afterwards. On `yard-words` only the tool, its tests, the census tools it needed, the carbon regression test and these notes changed. The lists are the tool's own output (`--report`); the test results are vitest's. How the tool got here (four dry runs and what each found) is `apply.md`.

Run it from `yard/`:

- `node tools/words/apply.ts` writes the game, the bible and the tests, and prints the counts.
- `node tools/words/apply.ts --check` writes nothing. It fails when a key's text is neither its new text nor listed as waiting.
- `--report <file>` writes the lists below as markdown.

## How it finds a string

- **A client key** (`yard/packages/.../file.ts:line[:n]`) is the census's own: `client.ts` now gives each string its source range, so the nth string on a line is the census's nth. A literal keeps its quote and the whitespace at its edges, a template keeps its code, and a run of JSX text keeps the whitespace round it and its number of lines. Before writing, the tool scans the client as edited and takes back any edit whose key the census would not read with its new text.
- **A content key** (`content.*`, `noirStory.*`, `leadHooks[*]`, `noirCity.*`, `noirWords.*`, `wiki.*`) is found by a probe. The tool copies `content-noir/src` to a temporary folder with each candidate literal tagged, runs the census's own content walk there in a child process (`apply-probe.ts`), and reads which tag each key's text carries. This is exact through constants, helpers and the street cases repeated per act: 128 changed entries matched two or more literals by text alone. A literal that two keys share is written only when both keys want the same text.
- **A cut** is removed where its type lets it go: a close's lines (left as `[]`), a beat's `line?`, a case's opening line (`opening: null`), `told?`, an act's `card?`, a district's `owner` (`null`), a hazed teaser and a lead hook (record entries), a day off's line and a walk line. An array element goes only when nothing after it in its list stays, because the table names lines by number. A required field that the screens still show waits on the unit that stops showing it.
- **The bible**: each `say(...)` whose text is an entry's old text (a built line, or the plan's line under a `plan:` key) becomes the new text, or goes when the entry is cut. A line that is part of a longer cut line goes with it.
- **The tests**: a quote of a whole old line becomes the new line when that line changes everywhere in the game to one new text. A name inside a longer quote (an intent's rules text, "Foreclose: 4 damage once for each Debtor") becomes the new name when the game, after the apply, no longer shows the old name anywhere. A quote of a cut line is listed.
- **What it never does**: it does not write code that a string's place lacks. A new text's `{expr}` must read names already near it, and the typecheck is the proof. It does not change a client file's line count, because a client key is its line. It does not apply a key whose text is neither old nor new; it reports where that key's old and new texts stand now. That is how it runs again on the trunk once `yard-story` lands.

## The counts

| | |
|---|---:|
| Entries in the table | 2761 |
| Applied: a text rewritten | 596 |
| Applied: a cut string removed | 106 |
| Kept, and the game shows it | 1297 |
| Already new (or cut and gone) | 0 |
| Waiting on the unit that stops showing it | 504 (W10: 32, W11: 7, W3: 93, W4: 111, W5: 67, W6: 67, W7: 59, W8: 10, a person: 12, story: 46) |
| Shared by every game (core, the protocol's log): not applied | 0 |
| Skipped: `plan:` (built by the team that builds its case) | 122 |
| Skipped: `new:` (placed by the unit that builds its screen) | 72 |
| Moved: the game shows neither old nor new | 11 |
| Gone: the key is not in the game | 43 |
| Could not place | 10 |
| Bible say(...) lines: rewritten, removed, already right | 20, 58, 3 |
| Bible say(...) lines not matched (or matched two ways, or part of a reworded line) | 81 |
| Test quotes rewritten: a whole line, a name inside a longer quote | 100, 123 |
| Test quotes of a cut line, or left as they stand | 11, 4 |

204 cut fields wait on W3 or W4 (93 and 111). The 106 removed cuts are the census's whole drop: 3,418 rows before the apply and 3,312 after.

## What the dry run changed, by file

| Area | Files | Lines |
|---|---:|---:|
| Content (`content-noir/src`: the story, cases, leads, hooks, city, wiki, words) | 36 | +444 −474 |
| Client (`client/src`; each file keeps its line count) | 47 | +199 −199 |
| The recording notice (`protocol/src/runlog/words.ts`) | 1 | +2 −2 |
| The bible (`games/four-dollars/bible/story.ts`) | 1 | +35 −78 |
| Tests (`content-noir/test`, `client/test`, `client/e2e`, `protocol/test`) | 42 | +188 −188 |

The tool's table, file by file (tests counted by the quotes rewritten in them):

| File | Rewritten | Removed |
|---|---:|---:|
| `packages/client/src/encounter/ChoiceBanner.tsx` | 1 | 0 |
| `packages/client/src/encounter/EnemyPlate.tsx` | 1 | 0 |
| `packages/client/src/encounter/HandCard.tsx` | 2 | 0 |
| `packages/client/src/encounter/LineBubble.tsx` | 2 | 0 |
| `packages/client/src/encounter/Pattern.tsx` | 2 | 0 |
| `packages/client/src/encounter/PlayerPlate.tsx` | 5 | 0 |
| `packages/client/src/encounter/ScryPanel.tsx` | 5 | 0 |
| `packages/client/src/encounter/SpendClip.tsx` | 15 | 0 |
| `packages/client/src/encounter/Standers.tsx` | 1 | 0 |
| `packages/client/src/encounter/WayChips.tsx` | 1 | 0 |
| `packages/client/src/encounter/WindowList.tsx` | 2 | 0 |
| `packages/client/src/encounter/band.ts` | 9 | 0 |
| `packages/client/src/encounter/chips.ts` | 9 | 0 |
| `packages/client/src/encounter/cues.ts` | 3 | 0 |
| `packages/client/src/encounter/keys.ts` | 1 | 0 |
| `packages/client/src/encounter/plan.ts` | 1 | 0 |
| `packages/client/src/run/Calendar.tsx` | 1 | 0 |
| `packages/client/src/run/Credits.tsx` | 1 | 0 |
| `packages/client/src/run/Fence.tsx` | 4 | 0 |
| `packages/client/src/run/LeadCard.tsx` | 13 | 0 |
| `packages/client/src/run/NewRun.tsx` | 3 | 0 |
| `packages/client/src/run/Over.tsx` | 11 | 0 |
| `packages/client/src/run/Rest.tsx` | 2 | 0 |
| `packages/client/src/run/Reward.tsx` | 1 | 0 |
| `packages/client/src/run/Room9.tsx` | 5 | 0 |
| `packages/client/src/run/Settings.tsx` | 7 | 0 |
| `packages/client/src/run/Study.tsx` | 1 | 0 |
| `packages/client/src/run/Title.tsx` | 4 | 0 |
| `packages/client/src/run/account.ts` | 2 | 0 |
| `packages/client/src/run/drawers/Drawers.tsx` | 2 | 0 |
| `packages/client/src/run/hub/CityMap.tsx` | 2 | 0 |
| `packages/client/src/run/hub/Close.tsx` | 2 | 0 |
| `packages/client/src/run/hub/District.tsx` | 1 | 0 |
| `packages/client/src/run/hub/Margin.tsx` | 13 | 0 |
| `packages/client/src/run/hub/Office.tsx` | 9 | 0 |
| `packages/client/src/run/hub/dayoff.tsx` | 6 | 0 |
| `packages/client/src/run/set-words.ts` | 1 | 0 |
| `packages/client/src/run/teach/GuidedEnd.tsx` | 2 | 0 |
| `packages/client/src/run/teach/Teach.tsx` | 2 | 0 |
| `packages/client/src/run/teach/guided.ts` | 14 | 0 |
| `packages/client/src/shared/app/store.ts` | 5 | 0 |
| `packages/client/src/shared/theme/symbols.ts` | 38 | 0 |
| `packages/client/src/shared/ui/Peek.tsx` | 1 | 0 |
| `packages/client/src/shared/ui/RunBar.tsx` | 3 | 0 |
| `packages/client/src/shared/ui/card/Card.tsx` | 2 | 0 |
| `packages/client/src/shared/ui/card/rarity.tsx` | 1 | 0 |
| `packages/client/src/shared/ui/flags.ts` | 1 | 0 |
| `packages/content-noir/src/act1/boss.ts` | 4 | 0 |
| `packages/content-noir/src/act1/cases.ts` | 20 | 2 |
| `packages/content-noir/src/act1/enemies.ts` | 6 | 0 |
| `packages/content-noir/src/act1/hooks.ts` | 21 | 4 |
| `packages/content-noir/src/act1/leads.ts` | 5 | 0 |
| `packages/content-noir/src/act1/spine.ts` | 16 | 3 |
| `packages/content-noir/src/act1/street.ts` | 13 | 0 |
| `packages/content-noir/src/act1/wine-cellar.ts` | 2 | 0 |
| `packages/content-noir/src/act2/cases.ts` | 28 | 7 |
| `packages/content-noir/src/act2/enemies.ts` | 8 | 0 |
| `packages/content-noir/src/act2/flags.ts` | 6 | 0 |
| `packages/content-noir/src/act2/hooks.ts` | 11 | 9 |
| `packages/content-noir/src/act2/leads.ts` | 3 | 0 |
| `packages/content-noir/src/act2/people.ts` | 5 | 0 |
| `packages/content-noir/src/act2/spine.ts` | 16 | 4 |
| `packages/content-noir/src/act2/street.ts` | 21 | 2 |
| `packages/content-noir/src/act3/cases.ts` | 21 | 4 |
| `packages/content-noir/src/act3/enemies.ts` | 13 | 0 |
| `packages/content-noir/src/act3/flags.ts` | 3 | 0 |
| `packages/content-noir/src/act3/hooks.ts` | 17 | 0 |
| `packages/content-noir/src/act3/leads.ts` | 4 | 0 |
| `packages/content-noir/src/act3/spine.ts` | 12 | 8 |
| `packages/content-noir/src/act3/street.ts` | 17 | 3 |
| `packages/content-noir/src/acts.ts` | 0 | 2 |
| `packages/content-noir/src/city/harrow.ts` | 2 | 3 |
| `packages/content-noir/src/flags.ts` | 9 | 0 |
| `packages/content-noir/src/relics/archetype.ts` | 1 | 0 |
| `packages/content-noir/src/relics/boss.ts` | 1 | 0 |
| `packages/content-noir/src/relics/drinking.ts` | 1 | 0 |
| `packages/content-noir/src/story/act1.ts` | 35 | 18 |
| `packages/content-noir/src/story/act2.ts` | 17 | 17 |
| `packages/content-noir/src/story/act3.ts` | 8 | 20 |
| `packages/content-noir/src/story/channels.ts` | 3 | 0 |
| `packages/content-noir/src/wiki/differ.ts` | 16 | 0 |
| `packages/content-noir/src/wiki/index.ts` | 2 | 0 |
| `packages/content-noir/src/words.ts` | 7 | 0 |
| `packages/protocol/src/runlog/words.ts` | 2 | 0 |
| `games/four-dollars/bible/story.ts` | 20 | 58 |
| `packages/client/e2e/acceptance.spec.ts` (test) | 1 | 0 |
| `packages/client/test/encounter/band.test.ts` (test) | 2 | 0 |
| `packages/client/test/encounter/rail.test.ts` (test) | 1 | 0 |
| `packages/client/test/encounter/teeth.test.ts` (test) | 2 | 0 |
| `packages/client/test/run/account.test.ts` (test) | 2 | 0 |
| `packages/client/test/run/guided.test.ts` (test) | 3 | 0 |
| `packages/client/test/run/her-mark.test.ts` (test) | 4 | 0 |
| `packages/client/test/run/old-build-save.test.ts` (test) | 1 | 0 |
| `packages/client/test/shared/casting.test.ts` (test) | 1 | 0 |
| `packages/client/test/shared/flags.test.ts` (test) | 2 | 0 |
| `packages/client/test/stage/acts-look.test.ts` (test) | 1 | 0 |
| `packages/client/test/stage/staging.test.ts` (test) | 1 | 0 |
| `packages/content-noir/test/act1-b2-cases.test.ts` (test) | 10 | 0 |
| `packages/content-noir/test/act1-b3-cases.test.ts` (test) | 10 | 0 |
| `packages/content-noir/test/act1-enemies-spine.test.ts` (test) | 6 | 0 |
| `packages/content-noir/test/act1-proof-cases.test.ts` (test) | 8 | 0 |
| `packages/content-noir/test/acts-2-3.test.ts` (test) | 1 | 0 |
| `packages/content-noir/test/board-data.test.ts` (test) | 4 | 0 |
| `packages/content-noir/test/board-truth.test.ts` (test) | 2 | 0 |
| `packages/content-noir/test/content.test.ts` (test) | 8 | 0 |
| `packages/content-noir/test/lints.test.ts` (test) | 1 | 0 |
| `packages/content-noir/test/screen-parts.test.ts` (test) | 2 | 0 |
| `packages/content-noir/test/verify-4a/enemies.test.ts` (test) | 19 | 0 |
| `packages/content-noir/test/verify/vocab-content.ts` (test) | 1 | 0 |
| `packages/content-noir/test/vocab-text.test.ts` (test) | 1 | 0 |
| `packages/protocol/test/protocol.test.ts` (test) | 2 | 0 |
| `packages/protocol/test/truth/onfill.test.ts` (test) | 4 | 0 |

## What it could not place (10)

| Key | Why |
|---|---|
| `content.cases[the_spur].beats[2].line.says` | no line written as an object's property holds it (it is an argument to laterBeats(...)) |
| `noirStory.channels[chalk].joint[1]` | its string is also noirStory.channels[chalk].joint[3], which the table keeps or words otherwise; split the constant |
| `content.cases[the_roofs].scene.name` | its string is also content.cases[sorkins_vault].scene.name, content.cases[the_ledger_cage].scene.name, which the table keeps or words otherwise; split the constant |
| `yard/packages/client/src/run/Title.tsx:132` | the new text asks for code its place does not have (game); a person writes it |
| `yard/packages/client/src/run/LeadCard.tsx:247` | the new text asks for code its place does not have (other); a person writes it |
| `yard/packages/client/src/run/LeadCard.tsx:247:2` | the new text asks for code its place does not have (other); a person writes it |
| `yard/packages/client/src/run/account.ts:34` | the census would not read its new text (it reads no one-word label), so its key would leave the census |
| `yard/packages/client/src/shared/app/store.ts:203` | the new text asks for code its place does not have (discarded); a person writes it |
| `wiki.differ.standard[2]` | removing it renumbers the 3 line(s) after it in its list ("Exhaust, upgrades, temporary cards and  \| "After a fight: gold, a card from 3 or s \| "The Fence is the shop. Rest heals. Elit); a person removes it and renames their keys |
| `wiki.differ.standard[3]` | removing it renumbers the 2 line(s) after it in its list ("After a fight: gold, a card from 3 or s \| "The Fence is the shop. Rest heals. Elit); a person removes it and renames their keys |

What a person does: split the constant that the chalk joints share (`story/channels.ts`), and split the one that the Ragman's three loft forms share (`act1/boss.ts`); write the code that Title, LeadCard and store.ts's new texts ask for (`{game}`, `{other}`, `discarded`/`exhausted`); move the Spur's line, a `laterBeats(...)` argument that leaves with the Spur form anyway; give the one-word label "SHOP" a census reading or a longer text; take out `wiki.differ.standard[2]` and `[3]` and rename the keys of the two lines after them.

## Waiting on the unit that stops showing it (504)

- **W10** (32): a client string (its screen's unit takes it out; even a tooltip's line is required) (32).
- **W11** (7): a client string (its screen's unit takes it out; even a tooltip's line is required) (7).
- **W3** (93): the prologue's black line and an intro panel's line (Prologue.tsx shows one under every panel) (2); an act's name (the act card and the run bar show it) (3); an act's call (no case card, no office on day 1) (3); a case card's opening (no case card) (74); a client string (its screen's unit takes it out; even a tooltip's line is required) (11).
- **W4** (111): the office's caption (3); an office passage (arrivals become pictures) (97); a client string (its screen's unit takes it out; even a tooltip's line is required) (11).
- **W5** (67): a lead card's back and its Casebook text (the card has no back) (62); a client string (its screen's unit takes it out; even a tooltip's line is required) (5).
- **W6** (67): the joint before a handed-on lead (tell.ts hands a lead on only when it is there) (57); a line added to a close by a flag (its flag's only reader; the close's picture shows the thing) (9); a client string (its screen's unit takes it out; even a tooltip's line is required) (1).
- **W7** (59): a cast name (a step or a line finds its enemy by it; the plate shows the kind's name) (48); a client string (its screen's unit takes it out; even a tooltip's line is required) (11).
- **W8** (10): a district page's tag (5); a client string (its screen's unit takes it out; even a tooltip's line is required) (5).
- **a person** (12): a client string in a file no unit names (12).
- **story** (46): the name of a thing the plan takes out of the game or the case (yard-story builds it) (40); a string shared with a thing the story build takes out of the game (run again after it lands) (6).

## Moved or gone (54): what the trunk moved

Every one is a line that every game shares, in `core/src/observe.ts` (8) or `protocol/src/narrate.ts` (46). The tool would not apply them anyway, because the anchor and delve read them too. The trunk's harness unit X4c moved them after the table was made. The tool says where each old text stands now; 6 were also reworded by X4c (no "old text is at"). The table's keys for them need renaming, and whether the shared log takes Her Mark's words is a person's call.

| Key | Shows now | Its old text is at | Its new text is at |
|---|---|---|---|
| `yard/packages/protocol/src/narrate.ts:39` | {title} goes cold and is gone. | `yard/packages/protocol/src/narrate.ts:41` |  |
| `yard/packages/protocol/src/narrate.ts:41` | {title} goes cold: its case sours. | `yard/packages/protocol/src/narrate.ts:43` |  |
| `yard/packages/protocol/src/narrate.ts:43` | {title} goes cold, with a consequence. | `yard/packages/protocol/src/narrate.ts:45` |  |
| `yard/packages/protocol/src/narrate.ts:45` | {title} is gone: its case is already closed. | `yard/packages/protocol/src/narrate.ts:47` |  |
| `yard/packages/protocol/src/narrate.ts:125` | More come in. | `yard/packages/protocol/src/narrate.ts:128` |  |
| `yard/packages/protocol/src/narrate.ts:233` | {names(paid)} {each(paid, "is", "are")} marked to miss: {screen.drink… | `yard/packages/protocol/src/narrate.ts:236` |  |
| `yard/packages/protocol/src/narrate.ts:320` | {n.card(e.card)} gets its symbols back. | `yard/packages/protocol/src/narrate.ts:323` |  |
| `yard/packages/protocol/src/narrate.ts:328` | (not an attack) |  |  |
| `yard/packages/protocol/src/narrate.ts:336` | {by}{you ? "you take" : `${n.unit(e.target)} takes`} {e.amount}{kind}… | `yard/packages/protocol/src/narrate.ts:345` |  |
| `yard/packages/protocol/src/narrate.ts:415` | The rival's meter: {e.after}. | `yard/packages/protocol/src/narrate.ts:424` |  |
| `yard/packages/protocol/src/narrate.ts:424` | Turn {e.turn}. | `yard/packages/protocol/src/narrate.ts:433` |  |
| `yard/packages/core/src/observe.ts:541` | *(no such key)* | `yard/packages/core/src/observe.ts:563` |  |
| `yard/packages/core/src/observe.ts:732` | *(no such key)* | `yard/packages/core/src/observe.ts:754` |  |
| `yard/packages/core/src/observe.ts:737` | *(no such key)* | `yard/packages/core/src/observe.ts:759` |  |
| `yard/packages/core/src/observe.ts:752` | *(no such key)* |  |  |
| `yard/packages/core/src/observe.ts:752:2` | *(no such key)* |  |  |
| `yard/packages/core/src/observe.ts:763` | *(no such key)* | `yard/packages/core/src/observe.ts:785` |  |
| `yard/packages/core/src/observe.ts:805` | *(no such key)* | `yard/packages/core/src/observe.ts:827` |  |
| `yard/packages/core/src/observe.ts:901` | *(no such key)* | `yard/packages/core/src/observe.ts:923` |  |
| `yard/packages/protocol/src/narrate.ts:37` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:39` |  |
| `yard/packages/protocol/src/narrate.ts:122` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:125` |  |
| `yard/packages/protocol/src/narrate.ts:123` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:126` |  |
| `yard/packages/protocol/src/narrate.ts:124` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:127` |  |
| `yard/packages/protocol/src/narrate.ts:157` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:160` |  |
| `yard/packages/protocol/src/narrate.ts:229` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:232` |  |
| `yard/packages/protocol/src/narrate.ts:230` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:233` |  |
| `yard/packages/protocol/src/narrate.ts:264` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:267` |  |
| `yard/packages/protocol/src/narrate.ts:309` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:312` |  |
| `yard/packages/protocol/src/narrate.ts:309:2` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:312:2` |  |
| `yard/packages/protocol/src/narrate.ts:317` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:320` |  |
| `yard/packages/protocol/src/narrate.ts:325` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:328` |  |
| `yard/packages/protocol/src/narrate.ts:330` | *(no such key)* |  |  |
| `yard/packages/protocol/src/narrate.ts:331` | *(no such key)* |  |  |
| `yard/packages/protocol/src/narrate.ts:346` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:355` |  |
| `yard/packages/protocol/src/narrate.ts:349` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:358` |  |
| `yard/packages/protocol/src/narrate.ts:376` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:385` |  |
| `yard/packages/protocol/src/narrate.ts:380` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:389` |  |
| `yard/packages/protocol/src/narrate.ts:384` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:393` |  |
| `yard/packages/protocol/src/narrate.ts:396` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:405` |  |
| `yard/packages/protocol/src/narrate.ts:403` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:412` |  |
| `yard/packages/protocol/src/narrate.ts:406` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:415` |  |
| `yard/packages/protocol/src/narrate.ts:409` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:418` |  |
| `yard/packages/protocol/src/narrate.ts:420` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:429` |  |
| `yard/packages/protocol/src/narrate.ts:435` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:446` |  |
| `yard/packages/protocol/src/narrate.ts:435:2` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:446:2` |  |
| `yard/packages/protocol/src/narrate.ts:438` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:449` |  |
| `yard/packages/protocol/src/narrate.ts:440` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:451` |  |
| `yard/packages/protocol/src/narrate.ts:444` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:455` |  |
| `yard/packages/protocol/src/narrate.ts:450` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:461` |  |
| `yard/packages/protocol/src/narrate.ts:450:2` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:461:2` |  |
| `yard/packages/protocol/src/narrate.ts:465` | *(no such key)* |  |  |
| `yard/packages/protocol/src/narrate.ts:468` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:479` |  |
| `yard/packages/protocol/src/narrate.ts:489` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:500` |  |
| `yard/packages/protocol/src/narrate.ts:492` | *(no such key)* | `yard/packages/protocol/src/narrate.ts:503` |  |

## The bible

20 `say(...)` lines rewritten, 58 removed (their entries are cut; `lines` elements and optional `opening`/`close` properties), and 3 already right. 81 are not matched: the bible's case openings and closes are its own summaries, never the built text, so W12 places them. One line (217) is part of a plan line that the table rewrites, and the list shows that line's new text.

| Line | Text |
|---:|---|
| 182 | Dot's room on Tar Street, and the Ragman's cousins already in it. |
| 183 | The Ragman's cousins were hunting her. Under her floorboard, a train schedule with one line underlined. She m… |
| 189 | Night court, and June Lacey in the dock with the Ragman's lawyer watching her. |
| 197 | Fulton Street at dawn. Dot's crew had the Ragman's book, and every fence wanted it. |
| 198 | Dot picked the lock on the Ragman's wrist chain and lifted his own book. Every fence in Harrow wants it. |
| 215 | The jungle under the Kessler Viaduct, where Dot's trail ran out at Tuesday's fire. |
| 217 | Ragman's kid. Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill. (part of plan:STORY.md §5.1 [Passed] (now «The Ragman taught her that. And she drew a mark on my pillar that ain't one of ours.»)) |
| 221 | He taught me the rest of the marks. |
| 227 | Bridget, the Ashworths' maid, owed Fritz Haller, and Haller wanted a letter from the Alderman's study. |
| 229 | The big house was Alderman Ashworth's, and even his maid was in debt. |
| 235 | The Alderman's study, for Bridget's letter, with the butler burning papers in the grate. |
| 236 | His cufflink was a little brass lamp. |
| 237 | The letter was in Ashworth's hand: silver up the Hill every Friday, "and Mr. Fenn's stake renewed." |
| 244 | The water tower by the yards, where men slept under a chalk mark and stopped coming back. |
| 250 | A gray homburg chalked that door from a Packard with a city plate. |
| 257 | The Packard's plate led to a pier and a warehouse with the lights off. |
| 262 | Crates of silver hand mirrors, consigned C.I.L., by hand. Under the pier a drowned man with chalked palms. |
| 268 | Doc Hennessy's cold room, and the drowned man from under the pier. |
| 270 | Doc named the floater Whistling Joe Mercer. The Ragman's people wanted his coat. |
| 276 | Ninth Street, where the Ragman's collectors were working a cobbler who never borrowed. |
| 277 | The Ragman's collectors took interest on interest, even from a man who never borrowed. |
| 283 | A fire on Tar Street, and Lottie Brandt, who ran with Dot, in a doorway across from it. |
| 284 | Lottie said Dot was scared of a gentleman, not the Ragman. |
| 292 | He gave me a paper. I made my mark. Who reads? |
| 293 | The Ragman's silver went to a charity that melted it down for soup kitchens, and his vault was under his loft. |
| 299 | Big Sal's back office, where the Ragman's ledger was kept square. |
| 300 | Ledger don't lie. Ledger don't forgive either. |
| 307 | A night clerk's notes, twelve dollars and a watch, and the Peacoat who bought them. |
| 308 | A gray homburg paid the Peacoat for notes on men who go missing from the jungle. |
| 309 | A gray homburg paid the Peacoat for a night clerk's notes on men who go missing from the jungle. |
| 315 | The Professor's school on Cable Street, where the Ragman's children learn pockets. |
| 317 | Small coats on the pegs by the door, nobody in them. |
| 426 | Family resemblance. |
| 447 | The Molly B. unloading fish at night, and Leland Coyle's rye under the fish. |
| 448 | Coyle's rye rode Hale Colliery coal cars to the company store, where scrip bought it at double. |
| 454 | Walt filed four reports. They answered the fourth one. |
| 455 | Nell Pacek brought me her husband's reports on Number Nine, and the gang boss wanted them back. |
| 456 | Walt's reports said Number Nine ran under the lake past anything on the survey. They answered the fourth by p… |
| 462 | Emil Ostrow photographs every heading for the mine inspector, and keeps the plates. |
| 464 | Forty drowned in 1889, and the same face dry at the gate. Ostrow called it a family face. |
| 470 | Rosa Quill at the Gilded Bell, with Leland Coyle's bookkeeper drinking at her bar. Coyle runs the rye and the… |
| 472 | Coyle's bookkeeper said City Hall paid Coyle's guns as special police, at twice what strikebreakers cost. |
| 479 | A bank vault on Lantern Row, and the account Friday's money goes to. |
| 480 | Every Friday's money was signed for C. Ashworth, for the C.I.L. Every Monday the same sum went to the Hale-fo… |
| 486 | The dry squad raided the Gilded Bell over a missed envelope to Leland Coyle, who runs the rye and the guns. |
| 488 | The coat check held City Hall's briefcase: Coyle's guns, paid a week ahead as special police. |
| 494 | Matt Gorski telephoned it in: Leland Coyle at his furnace, burning paper. |
| 495 | Coyle burned the special police payroll before the union's lawyers could subpoena it. The pages that wouldn't… |
| 501 | The new headframe's footings, poured at night by Gus Vukovich. |
| 502 | Gus poured the footings at night over three men who talked to the union's lawyers. |
| 508 | Sgt. Benny Lusk, my old partner, at the Bell's door with an envelope. |
| 509 | Three kids, Augie. |
| 510 | The envelope with my name on it carried the Hale-for-Mayor Committee's stamp. |
| 516 | The numbers paid out in scrip, and Big Sal collected there for the Trust. |
| 517 | Ragman's dead. His paper ain't. |
| 518 | A collector outlives his boss. |
| 523 | The pit mouth at night, crates coming up the shaft. |
| 525 | Crates came up the shaft at night under the company's divers. |
| 594 | Under Dot's subpoena, Abe Sorkin's ticket for forty silver mirrors, delivered to the Ashworth house. |
| 595 | He's downstairs. He's expecting you. |
| 596 | Forty mirrors, forty small doors. Graves, the Ashworths' butler, kept the house while his master was behind t… |
| 602 | The League's choir at the Athenaeum, rehearsing at midnight. |
| 604 | Forty voices and a forty-first. The hymn was the working's words. |
| 610 | Recorder Josiah Penhallow's office, where Harrow's dead are entered. |
| 611 | Every October's paupers since 1849, in one hand: C. Ashworth. Penhallow wrote by a black candle. |
| 617 | Whistling Joe Mercer, drowned and given back, standing in rain that falls nowhere else. |
| 618 | That one's square. |
| 619 | I said his name, and Joe walked to Tuesday's fire. Tuesday chalked his palm for me. |
| 625 | The League's lamplighters on their round at the Kessler yards. |
| 626 | A new League lamp at the Kessler yards marked where the rent would be taken. I kept a lamplighter's taper. |
| 631 | The Ledger's composing room after midnight, setting obituaries a day early. |
| 632 | Eleven paupers' obituaries set a day early on copy from the Hill, a hymn verse set under the names. |
| 638 | A coal cellar full of rats, all running the same way. |
| 639 | Rats fleeing something long and white that came up the chute from Number Nine's drowned heading. |
| 645 | Tuesday's fire under the Viaduct, and something faceless sitting at it, humming. |
| 646 | So you come back out. |
| 647 | When it went, Tuesday chalked a door on my palm. |
| 652 | The last trolley up Crown Hill, and two men in black marking a passenger. |
| 653 | The motorman rang twice at the bottom, which he never does, and gave me his bell. |
| 658 | A laundry truck off Pier Nine, bound up the Hill with no linen. |
| 659 | Its chalk-palmed driver had orders to wait at the gate. |

## The tests

100 whole-line quotes and 123 names inside longer quotes were rewritten. These were not:

| File:line | Text | Why |
|---|---|---|
| `packages/content-noir/test/act1-b2-cases.test.ts:204` | Mr. Ashworth dines out Thursdays. You were never here. | the line is cut |
| `packages/content-noir/test/act1-b2-cases.test.ts:302` | Coal door's open. You didn't get it from me. | the line is cut |
| `packages/content-noir/test/act1-b3-cases.test.ts:159` | Sorkin's tickets said under the loft. There's his vault. | the line is cut |
| `packages/content-noir/test/act1-b3-cases.test.ts:206` | Heard you were coming, Mr. Sloane. | the line is cut |
| `packages/content-noir/test/act1-b3-cases.test.ts:330` | Next stop, the car barn. End of the line. | the line is cut |
| `packages/content-noir/test/act1-proof-cases.test.ts:256` | Come about a debt, Mr. Sloane? | the line is cut |
| `packages/content-noir/test/acts-2-3.test.ts:43` | That book ain't worth what they paid. Somebody up the Hill wants it b… | the line is cut |
| `packages/content-noir/test/acts-2-3.test.ts:43` | Dot has walked up the Hill to sell the book back. | the line is cut |
| `packages/content-noir/test/content.test.ts:804` | Mr. Ashworth dines out Thursdays. You were never here. | the line is cut |
| `packages/content-noir/test/verify-4a/run.test.ts:83` | That book ain't worth what they paid. Somebody up the Hill wants it b… | the line is cut |
| `packages/protocol/test/protocol.test.ts:53` | the docks | the line is cut |
| `packages/client/test/encounter/rail.test.ts:17` | The signature | the line becomes different texts in different places |
| `packages/client/test/run/set-words.test.ts:48` | WITNESS | the line still stands elsewhere in the game |
| `packages/client/test/stage/acts-look.test.ts:10` | Raid at midnight, Sloane. Be somewhere else. | the line becomes different texts in different places |
| `packages/protocol/test/protocol.test.ts:196` | The run is won. | the line still stands elsewhere in the game |

After the apply, measured against the same branch unapplied:

| Run | Unapplied | Applied |
|---|---|---|
| `vitest run --project 'game*' --tags-filter '!sweep'` | 3,987 passed, 0 failed | 3,921 passed, 57 failed |
| `vitest run packages/client` | 609 passed, 8 failed | 584 passed, 33 failed |
| `pnpm typecheck` (every project) | green | green |

The client's 8 unapplied failures are `loops/frames.jsonl` missing (made by `pnpm game:frames`). They fail the same way after the apply. The other 25 client failures and the 57 gameplay failures are what landing W1 must change in tests and code, by cause:

- **A test that expects a cut line** (9 gameplay, 1 client): the opening lines W1 removed (the housekeeper's, Doc's, the vault's, the Roofs', the Ledger Cage's), the act cards' lines, and two lead hooks (`content-plan` counts 13 hints).
- **A name the table words two ways** (5 gameplay): "Fire" becomes Smoke for one move and Flames for the other; "Cold water" stays for one move and becomes Rising water for the other; "A Round" stays at Rosa's and becomes A drink for you at the drunks'. The tool cannot tell which one a test means.
- **Rules of writing the table retires** (8 gameplay): story.test.ts's word limits, intro budget, "never says you" and the names rule; lead hooks of at most 12 words; lint 20's short line; the wiki manual's 12,000 words (12,017 after). BUILD-WORDS section 3 retires the per-line limits.
- **Rules text built from the game's words** (7 gameplay): relic and action texts that print noirWords ("off-duty action" becomes "day off", "the fence" becomes "the shop"). The tests quote the old print.
- **Code or tests keyed by a display name, or holding old sentences** (23 gameplay, 2 client): verify-4a's expectations are keyed by intent name ("no expectation for Hang Back"); wiki tests look a step up by its old name ("Read the debts") or check old sentences; the art catalog has no bust for the new cast name "the Ragman's man"; the fallback drawing of Head Start (was The Float) is keyed by the relic's old name.
- **A quote of a template's evaluated text, or of part of a line** (4 gameplay, 22 client, two of them the quotes the tool left above): "2 of 2 spends used." became "Your spend slots are full."; `/^Fenn died laughing/`; the band's and chips' tooltips; Room 9's read-back.
- **A recorded text** (1 gameplay): `sim/test/text-digest.test.ts` records again.

What the dry run found in the table itself (each for the section's writer):

- `content.flags[*].meaning` is read inside a sentence ("if <meaning>"), so "You took a cufflink…" prints as "if You took a cufflink…" (`text.test.ts`).
- `LineBubble.tsx`'s profile line now swaps "This is company business, Mr. Sloane. Go home.", which is the shift boss's line and not Strand's, so the swap after an Act 2 death never fires. Strand's Bell line itself became "Coat room's closed, pal."
- `wiki.differ.different[*]` lost facts that the wiki's tests hold the page to: the dead-symbols number, and "Scry stacks".

## The census and `join.ts` after the apply

`node tools/words/census.ts` reads the applied game (3,312 rows), and `node tools/words/join.ts` rewrites `words.json` and `WORDS.md` from it. After that, `join.ts --check` reports 98 problems, all from the trunk merge and none from W1: the 96 shared lines above (no such census row, in no section, or neither old nor new) and the trunk's two new rows `noirWords.pass` and `noirWords.passed`, which are in no section. The census tools needed three changes to read an applied game, all neutral on the unapplied one (checked row by row):

- `client.ts`'s STORY_IN_CLIENT and `route.ts` find a client string by its old or new text.
- `plan.ts` leaves out a plan line that the game held before the apply, so the plan's rows do not change when the table is applied.
- `table.ts` reads `words.json` for both.

`join.ts` keeps only live census rows in `words.json`, so a removed string's entry leaves `words.json` (2,761 entries down to 2,611) and stays in its section file.

## Run twice

The second run wrote no file. Its counts were 0 rewritten, 0 removed and 702 already new, with no bible line or test quote rewritten. `apply.ts --check` after the first run fails only on the 10 unplaced and the 54 moved or gone.

## The regression test (the owner's report, BRIEF 5.21)

`content-noir/test/vocab-text.test.ts`, `"carbon", in no string a player reads`. The table's new strings never say "carbon". Every built string that says it (the content's exports and the wiki, and the client's strings as the census reads them) is one the table rewrites without it or cuts. The test passes on the unapplied game. It also passes after the apply, where three built strings still say it: Act 1's call (W3), the office's caption (W4) and the new-run epigraph (W10), all cut. Once those units land, no built string says it. On the applied game, a lead hook planted as "He paid for the clerk's carbon." fails the test.
