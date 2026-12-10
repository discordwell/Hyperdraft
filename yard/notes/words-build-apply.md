# Words build: the merge, W1 and W2

The goal: the owner plays Act 1 of Her Mark in the new words, fewer of them, said by the people in the picture. This run put the words table (`docs/yard/noir/words/words.json`) into the game on branch `yard-words-build`. It merged the table and the pictures onto the trunk, re-keyed the table to the trunk's stage 4a screens, applied it (W1), and gave every spoken line the face that says it (W2). Three builders follow (worktrees `yard-wb-1`, `yard-wb-2`, `yard-wb-3`) for W3 to W13. Working notes: `words-build.apply.md`.

## The merge

- `origin/yard-words` (b0e154d41) and `origin/yard-words-art` (c0bf07abe) both merged clean (35746b537, 4def4d7ab). The trunk already held yard-story's core and protocol conflicts as `rekey-report.md` resolves them (`waves.ts` imports both, `ops.ts` has `mend` and `tip`, `text.ts` the three tags). The lockfile did not move, so there was no install. No art was pulled: nothing this run did reads a painting.
- The anchor's `the-boss` example is not red on this tree. The trunk's last commit (0820ff2a4) already lists it in `anchor.test.ts` `NO_LONGER_APPLY` with its cause (192a6eed, the heal between acts), and it passes there.

## The re-key step

On this tree the text-only re-key listed 31 entries and left 68 strings unheld. The report counted 26 and 56 on yard-story alone; the trunk now holds stage 4a.

- **Git's diff, built into `rekey.ts`** (22916b7a3, check A2's open item 1). A client key whose entry showed its text at the commit the census was last current at follows git's diff of its file before its text. The default base is the last commit that wrote `census.json`; `--since` overrides it. `git-lines.ts` `lineMap` maps a line outside every hunk by the lines added above it. A line inside a hunk maps when its text, indent aside, stands once on each side of the hunk. Tests in `rekey.test.ts` cover the map, the intro's X at three keys, A2's copy on the entry's own line, and the fallback to text. On the merge it placed all 17 copies `check-a2.md` names: `set-words.ts` 9 and `Office.tsx` 8, `:278` among them on a re-indented line. Git aligned old `Office.tsx:127` (a day off's CLOSED) with the new ShutHot's CLOSED (`:165`), whose text is the same. Both are cuts with the same padlock `why`, so the table comes out the same either way.
- **The census missed the day passages** (stage 4a's R8, `ActStory.days`). Act 1 day 9 («Chalk on my door at dawn...») was a string the table could not reach. `content.ts` now walks it, keyed `noirStory.acts[N].days[D].words[i]`. `census.test.ts` holds the class: every line `tell` gives the office on any day of any act is a census row. It fails on the old walk. `route.ts` now passes the day to `tell`, as `telling.ts` does; `tsc -p tools/words` had been red on 5 calls.
- **Run 1:** 398 renamed (360 by git, 14 by text, 24 plan lines built), 5 retired. A second dry run planned nothing.
- **Answers** (`docs/yard/noir/words/notes/words-build-answers.json`, 14, applied through `rekey.ts --with`):
  - Act 2's «Black Water» keeps the cut.
  - Act 2's day-7 plan line goes to its built key.
  - The boss close's three keys take 4a's built close as their old text.
  - Night Court's opening takes «in the dock» as its old text.
  - `tenants_out` takes its built line as its old text.
  - `Over.tsx:43/47/48/50` go to `Ledger.tsx:22/14/14:2/14:3`.
  - `band.ts:242:3` goes to `:248:3`, keeping 4a's line. R7 took «The case never needs it.» off on purpose.
  - `narrate.ts:476` goes to `:488`, with `noirWords.totals` «to», so a total reads «you gain 3 Block, to 8».
  - `symbols.ts:406` goes to `:407`, keeping 4a's «In the casebook: {meaning}», which matches the band's `partLine`.

  A second file (`words-build-answers-2.json`) follows the stove's line after this build's own edit.
- **44 strings 4a added** were each given an entry under VOICE.md and read aloud:
  - Act 3's paper band (9): the hands write in mixed case, the form's printed words stay in capitals, and the X stays as her mark. These entries hold `new:act3-open-panel-2:band`, which is removed.
  - The hot tip (6): «Follow it today, or it is gone for the rest of the act.» and «Tomorrow brings a lead ringed in red, for one day only.»
  - Act 2's closing headline (2). These hold `new:act2-close-panel-3:headline`, which is removed.
  - The shut office on day 1 and its cold-open card (13 cuts, W3).
  - Scenes (2): «Watch the scenes between the acts again.»
  - Go on (3).
  - CaseCard's symbol title (a cut, W3).
  - The three shared narrate lines (kept).
  - The clerk, `actorLead` and `totals`.

  The boss close's plan entry (§5.1) is removed because three keyed entries hold it. Night Court's §6.5 plan row is a cut, held by `opening.says`.

## W1: the apply

- `apply.ts`: 618 strings rewritten and 116 cut strings removed, in 133 files: the content, the client, the bible's `say` lines, and 113 whole quotes plus 124 names in the tests. Day passages that are cut wait on W4 under a new `CUTS` rule.
- After the apply, `census.ts` and `rekey.ts` ran again: 2 wiki lines followed and 2 cuts retired.
- At the head, `census.ts --check`, `census.ts sections --check`, `join.ts --check` and `apply.ts --check` all pass, and a second `apply.ts` writes no file. The table holds 2,682 entries; the census, 3,344 rows.
- **By hand beside the tool:**
  - `INTRO_VERSION` is 3, and `intro-version.test.ts` records the panels' hash `593a4077582c06c9`.
  - The carbon test's `WAITING` list drops W1's three strings.
  - `RouteButton` gets `other`, the other route's name. Its plain literal was made a template so the tool could write the line: «If you follow this one, {other} is gone.»
  - The ending's fold line is `null`, the cut the type allows. `route.ts` drops a cut string a unit has taken out.
  - The `totals` comment in `words.ts` is updated.
- **Changes to decided entries the apply surfaced** (each `why` says so):
  - Sluice Gate Nine's Defeat step keeps «Defeat Harlan Dunne» while the step defeats Dunne. The plan's «Defeat Mayor Hale» waits on the story build that puts Hale in the water. Applied as it was, the step named a man who was not in the fight (lint 20).
  - Glass Plates' step is «Keep them off the plates». «Keep them off Ostrow» named a man the step is not worked on.
  - The how-it-differs page says the discard pile «is shuffled in under it». «Goes in under it» had dropped rule 90's shuffle.
  - The band's printed words stay in capitals, because the census reads no one-word lowercase label.

## W2: who says each line

The source for each speaker is the sections' read-throughs; `story.test.ts` "the speakers" holds it. Its checks:
- Every speaker has a bust in the catalog or in BUILD-WORDS section 4's paint list.
- Every close with words has the face that says it, and Augie closes only the school.
- Every lead line has a bringer, never Augie.
- Augie says no fight line, and of the seams only closing Act 1's panel 3 and the ending's court line.

Each check fails on the tree before W2.

- **Closes.**
  - Act 1: the Ragman (all three forms), Big Sal, the kid with her scarf, the harbor cop, the Peacoat, and Bridget for the study's wordless close. The school is Augie's own line.
  - Act 2: the stevedore, the night man, one of the three at Pour Night, Big Sal at the Numbers Man, and the pit miner.
  - Act 3: the foreman, Graves, Vail, the yard man, and the truck's driver.
- **Lead lines.** `leadBringers` gives each act's hooks the face in the card's corner when the lead comes to the office. A lead a close hands on shows that close's speaker (W5). The Shell Game's Act 1 card names no face, so the cobbler stands in.
- **Fight and seam lines.**
  - Fulton Street: the crew.
  - The school: Stanley.
  - The Ball: Ashworth, both lines. The beat line had been Hale's.
  - Every Death: the Recorder.
  - Section Four: Strand, whose warning the table moved there. The Bell's line goes to the bouncer.
  - Act 2's opening panel 1: Ida.

## Tests rewritten, and the rules that retired

The tests that quoted old lines and names now quote the table's. The text game types `shop`. The recorded hand run, the contract's first-game words, the wiki's examples and checks, and the client's tooltips follow the new words. A test that checks the game against the bible's tables reads them through the table (`content-noir/test/words-table.ts`). Removed rules, and what now holds what each protected:

- `lead-hooks.test.ts`: a hook of at most 12 words and two sentences, and every lead having one. Now WORDS rule 6 budgets the screen, a card whose title says it has no line, and `story.test.ts` checks the line's bringer.
- `story.test.ts` word limits: the per-field limits (opening 30, close 45, joint 10, panel 12, intro 46, black line 5, and the rest) and the intro's 46 words. Now `join.ts --check` holds each line as decided, and the close scene's 85-word screen budget stands.
- `story.test.ts`: the joint ending in a colon, and a day passage's 45 words and its joint. Now an arrival is a picture (W4), and the one kept joint, «Old Tuesday sent me.», is a sentence.
- `story.test.ts`: "never says you". VOICE rule 1 has the people talk to Augie. "Never tells process" stands.
- `seams.test.ts`: each picture's line at 12 words. Now a picture has at most one spoken line, and the cutscene totals are the screen's budget, pinned at the table's 12, 31, 0 and 17.
- `lints.test.ts` lint 20: "a line has at most 12 words". The other staging clauses stand.
- `rest-tile.test.ts`: Rest has a line in every act. W4 makes a day off's close a picture; the hold test still adds a line's reading time if one comes back.

## Defects found and fixed, each with a regression test

- Flag clauses read «if You took a cufflink» in card, relic and swap text. Core `asClause` now lowercases a leading "You " (`text.test.ts`).
- The census did not read the day passages (`census.test.ts`).
- Lint 20 read one man's name as two people: Benny Lusk the person and the plate. `defeatsByName` fixes it, and the lints run green.
- The client's `CAST` map lacked the table's cast names: the Ragman's man and 12 more (`catalog.test.ts`).
- Head Start lost its fallback drawing (`her-mark.test.ts`).
- The stove's signed witness line still had the form's blank after it (`set-words.test.ts`).
- Section Four's warning was the shift boss's, and the Bell's line was Strand's. The table moved them, and W2 gives each to its speaker (`acts-look.test.ts`, the profile's swap).

## Checks at the head

- `pnpm typecheck`: 27 projects clean. `tsc -p tools/words`: clean. The words tools' tests: 71 pass.
- The fast gameplay tests (`vitest run --project 'game*' --tags-filter '!sweep'`) all pass. The first game's text digest was recorded again at the head; its three behaviour lines are byte for byte the trunk's, and only the text hashes moved.
- The client's tests: 645 pass, 1 skipped. The 8 that read `loops/frames.jsonl` pass once `pnpm game:frames` has written it (1,614 s on 2 workers, loaded).
- **The trace gate**, recorded again (`node packages/sim/bin/trace.ts --write --workers 2`, 676 s). 100 of its 101 digests moved. Each line's outcome, act, day and action count is the trunk's, item for item (diff of the lines with the digest set aside: none). The digest hashes the final state, which carries the content hash, and the act events, which carry the seams' lines. Those moved; no item played differently.
- **`pnpm game --workers 2`:** 37 of 38 steps pass.
  - The art check's screen tests read review JPEGs this worktree held as LFS pointers. Pulled with `git lfs pull --include="art-runs/yard-noir/review/b-quiet/**"`, they pass.
  - The one red step is the harness's story check tests, 4 failures, all W12's: the bible's lines that play on no screen (83 bible `say` lines not matched), the `refrain-twice` plant (it plants «Bring my Dot home.», which no line says now), rule 9 pinning the cast «the shift boss» (the table's «the gang boss»), and default 10 pinning «The lamp on the floor» (the table's «The pin under the seats»). `yard/harness` is a harness stage's to change, as W12 says, and this build leaves it alone.

## For the three builders: what still shows that the table cuts

The full list, key by key and grouped by unit: `docs/yard/noir/words/notes/words-build-waiting.md`. The counts are W3 105, W4 114, W5 67, W6 65, W7 59, W8 10, W10 31, W11 7, no unit 12, and story 41. To be seen to first:

- **W3.**
  - Act 1's call is still on the case card: «Ida Pruitt on the landing, smelling of lye: 'They say you stood up to your captain. Read me this carbon. Bring my Dot home.'» That is the owner's hated line. It goes with the case card, and the carbon test lists it as waiting on W3.
  - The black line, intro panel 1's line, the act names on the act card and in the log's act line (`narrate.ts:480` reads `e.name`), the 74 case-card openings, and the shut office on later acts' day 1 with its cold-open card (`Office.tsx:151` to `:406`).
- **W4.** The office passages and joints (97), the captions, and the day passages:
  - Act 1 day 9 now reads the road kid's «Old Tuesday sent me. The Ragman's men grabbed the girl you're after down at the yards this morning.» It shows on Tuesday's glass, because a day passage's speaker is its channel. Its face should be the road kid's (`bust/road_kid`).
  - Act 2 day 7 and Act 3 day 9 are cuts.
- **W5.** The lead cards' backs (62). LeadCard draws no bringer's face yet: `leadBringers` has one for every lead with a line.
- **W6.**
  - The 55 hand-on joints.
  - Stanley's second speech at the school, `new:school-close:stanley`. The type needs a second speech.
  - The close's portraits for speakers in section 4's paint list that the catalog lacks: `bust/ragman`, `big_sal`, `fulton_kid`, `harbor_cop`, `peacoat`, `stevedore`, `night_man`, `pour_man`, `pit_miner`, `foreman`, `graves`, `vail`, `yard_man`, `truck_driver`, and on lead cards `daly`, `road_kid`, `cobbler`, `sal_boy`, `neighbor`, `kowalczyk`, `nell`. Until W13 wires them, `Art` draws nothing and the client counts an unknown key, which `e2e/act1.spec.ts`'s `errors()` check will catch.
- **W7.**
  - The 48 cut cast names.
  - «In the casebook» in `symbols.ts` and `band.ts` `partLine`, which the census does not read. The drawer is the Casebook, and `flags.ts` already capitalises it: one name for one thing.
- **W10.**
  - The new-run quotation and heading.
  - `Over.tsx` `strandLine` keeps its count variables after the table cut the count.
  - `Room9.tsx` `readBack` takes a case name it no longer uses.
- **W11.**
  - Panel 2's desk words.
  - Panel 4's foot: «OCT. 1921» and «Ida Pruitt, her mark» are `new:` entries. The signed witness line is set in print at the old box's size.
  - Act 3's band: inks and case per the table.
- **No unit** (12): tooltip lines in `Fence.tsx`, `Rest.tsx`, `Study.tsx`, `parts.tsx`, `Card.tsx`, `rarity.tsx`, `Credits.tsx`, and the like. W10 is the nearest.
- **The wiki.** Doc, the housekeeper and the shift boss now speak only on lead cards and in closes, so no wiki page shows them (`wiki-art.test.ts` lists them).
- **The bible.** 83 `say` lines are not matched (W12).
