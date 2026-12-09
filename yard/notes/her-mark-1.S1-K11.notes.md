# Her Mark, stage 1: the words and the content (S1) and the wiki's tag (K11)

Run: 2026-12-08. Worktree `yard-story`. Units S1 and K11 of `docs/yard/noir/story-v3/BUILD.md` section 3.
Paths: `yard/packages/content-noir/**`, `yard/packages/core` only for the ending slot's type, `yard/packages/wiki/**`,
and their tests. The client builder (S2, K9, K10) holds `yard/packages/client/**` and the play page. No commit, no
`yard/package.json`, no loop step list, no trace re-record, no `yard/harness`, no bible, no `packages/sim`'s players.

## Plan
1. Read BUILD 0 and 3, changes-from-v2, census, STORY 6.5, 7, 10.4, 11. [done]
2. Capture a save from the trunk's head before any edit (relic `four_dollars` in the run, a profile that saw the old
   intro and `another-dollar`).
3. S1 strings: channels (black, intro, INTRO_VERSION), act1 (call, caption, A1-8B what, Big Sal, Night Court's
   closes, walk), act2/act3 walk, act1/spine freeze line, leads A1-8B text, hooks A1-8B, act3/spine doorstep, relic,
   card, office thing, wiki title/Ida/lede, comments in my files.
4. Core: `EndingSlot.says` a list of at most two Lines; `EndingPanel.lines`; rewards.ts.
5. Tests quoting the strings; the ban test in vocab-text; story.test limits.
6. K11: familiarLine "Only in <title>.", findTerms skips the title's words; glossary.test.
7. Checks: content-noir, core, wiki, lint/protocol tests that read the changed type; typecheck of my packages; wiki build.

## Decisions
- Save from the trunk's head captured before any edit (99032af4, content hash 6e7f6337d7459390, relic `four_dollars`
  in the run, profile introSeen true, room9Seen with `another-dollar`): scratchpad `save/trunk-head.save.json`.
- `EndingSlot.says` is `EndingSays`: a list of at most two Lines, or (for the anchor only) a Line or null. The anchor
  writes the old shape and its content hash is pinned (harness/fixtures/index.json d1d0edd40a08017c), so the type
  accepts both; `endingLines` reads either. `EndingPanel.line` became `lines` (core events.ts); its two readers in the
  text game (protocol text.ts, narrate.ts) print each line in turn, so one line reads as before.
- Ida is a content person now (`IDA`, act2/people.ts, "Ida Pruitt"), so the ending names her as it names Dot.
- Act 1's call carries its joint in its words (as Acts 2 and 3's calls carry their lead-ins; tell.ts prints none for a
  call), from one constant `IDA_ON_THE_LANDING` shared with Ida's channel. Speech inside a line in single quotes, the
  content's house style (story v3's table writes double quotes).
- Story lines outside S1's table stay as built (Act 2's caption is C6's, the Jungle C1's, Act 3's call C11's).
- K11: `compileTerms(terms, title)` makes every matcher take the title whole first, and findTerms drops those matches;
  model.ts passes `wiki.title`. The glossary page's own-term tag and its lede say "Only in <title>" too; `possessive`
  had no other caller and went.
- The ban test (vocab-text.test.ts) walks every export of content-noir and reads the client's, wiki's, text game's and
  play page's literals with the story checks' scan (harness/checks/story/scan.ts, imported, not changed). It proves it
  catches the old hook on the anchor's seven strings, and never spells the old hook out itself (S4's search).
- Lint 6 lost dot_willing's content reader with the shut door. The flag stays (no flag moves in stage 1); Under Crown
  Hill's close still reads it in the telling. content.test.ts names that reader (`READ_BY_THE_TELLING`, checked to be
  still needed and still read); C10 retires the step and the entry.
- The bible's part 4 (docs/yard/noir/bible/04-cards-and-relics.md) is read by content-plan.test.ts: its two rows'
  names follow (Size Him Up, The Float), nothing else in it. S4 rewrites the rest (the relic's note, V32's users).
- The relic's id moves the bots: the run policy breaks a tie between relics by a hash of each relic's key, which holds
  the id. Measured on a pristine copy of the trunk's head (scratchpad head/): the id alone moves the text digest's
  "run greedy regular 1063010" from lost act 3 day 8, 418 actions to lost act 3 day 12, 650; the card's name alone
  moves nothing. The name, the lines and the ending move only text.

## Log
- 08:08 S1 strings, relic, card, office thing, doorstep, core type, protocol readers, wiki title; K11. Story,
  vocab-text (ban), acts-2-3, relics, samples, cards, b2-cases and glossary tests pass.
- 08:12 The trunk head's save read by this build: `stale` (its run is from another build: content 6e7f6337d7459390 vs
  51c5ad8d01ee625e), profile kept whole (runs 3, deaths, room9Seen, introSeen read as 1 by K9). No migration: no
  profile field names the relic or the office thing, and a run from another build is never resumed (SPEC 3.5).
- 08:13 Wiki built to scratch: every check ok, 360 pages, relics/float.html, 54 tooltips "Only in Her Mark.", none of
  "Her Mark's own", no term linked inside the title, no old-hook string in any page.
- 08:15 Fast tests of core, mechanics, content-noir, protocol, wiki, lint: 2962 pass. Of sim, players, discover, the
  other contents, lock, games, loops: 1 fail, sim's text digest (recorded text; the integrator re-records). Story
  check, art tool, game art and screen check tests pass. Lint 6's sweeps pass.

## For the integrator and the client builder (renamed identifiers and changed fields)
- Relic `four_dollars` is `float`, named "The Float" (relics/boss.ts); art key `relic/float`, wiki page
  `relics/float.html`, tooltip key `r:float`. Effect unchanged.
- Office thing `four_dollars` is `blotter` (city/types.ts `OfficeThing`, city/harrow.ts, same box).
- Intro keys: `panel/intro/desk` for `panel/intro/four_dollars`, `panel/intro/stove` for `panel/intro/stairs`.
- `INTRO_VERSION` (2) and `IDA_ON_THE_LANDING` exported from `@yard/content-noir`.
- `act1Story.call` is set: channel `ida`, one line that already opens on Ida's joint. Print it as is, no joint before it.
- Core: `EndingSlot.says` is `EndingSays` (a list of at most two Lines; a Line or null only in the anchor);
  `EndingPanel.line` is `EndingPanel.lines` (a list); `endingLines` exported. The doorstep is `panel.doorstep_home` on
  every won run with Ida's and Dot's lines; `panel.doorstep_shut` is never chosen.
- New content person `ida` ("Ida Pruitt").
- Card `mark` is named "Size Him Up" (id, effect, picture kept).
- Wiki: `compileTerms(terms, title?)`; `possessive` removed from wiki/src/glossary.ts.

## Proofs
- The ban test on a pristine copy of the trunk's head (scratchpad head/, git archive of 99032af4, this file copied in):
  4 fail, as it should: 10 content strings (the relic, A1-8B's lead and what, the doorstep, the wiki's title, Ida's
  line and lede, Act 1's caption, the black line, intro panel 2), 9 client strings (W3, W7, W8, W13, W14, W15, W2), the
  play page (W25) and index.html (W1). On this tree all 7 of its cases pass.
- The trace gate, default tuning, checked on this tree (bin/trace.ts, 2 workers, 820 s): 101 of 101 items differ, as
  every final state holds the content hash. 96 keep their result, act, day and action count. 5 change their play:
  run expert regular 1063003 (won act 3 day 12, 856 actions, to lost act 2 day 11, 278); run expert regular 1063010
  (lost act 3 day 12, 630, to won act 3 day 12, 827); run newcomer regular 1063003 (lost act 2 day 12, 388, to lost
  act 3 day 1, 398); run greedy regular 1063010 (lost act 3 day 8, 418, to lost act 3 day 12, 650); bench
  expert-build 1063003 (fights 10 lost 32 to lost 106: the build the first expert run leaves). On the pristine trunk
  copy those five play as recorded; with only the relic's id changed to `float` (its name, every line and the card
  kept) they play exactly as on this tree. So the id moves them: the bots break a tie between relics on offer by a
  hash of each relic's action key (`takeRelic:<id>`, sim run-policy.ts `runChoice`, inferred from the code).
- The extra-loose trace was not checked: the machine's shared worker lock held all 8 slots (other sessions' sims) for
  the time I waited, and I stopped it. Its record moves the same way: every hash, and play wherever a run is offered
  the relic in a tie.
- The text digest (sim/test/text/digest.txt): run greedy regular 1063010 changes play (the relic's id, as above); run
  greedy hard 1063052 changes text only (play as recorded); encounter greedy 7300005 is unchanged.

## Checks (BUILD.md S1, K11), at the end
- Tests quoting the strings, card titles, the wiki example's label: passed.
- The ban test: passed here; fails on the trunk's head (proved above).
- story.test.ts limits (panel 12, intro 46, call 25, black 5): passed.
- pnpm game:soak (trace re-record) and pnpm game:frames: not run, the integrator's (one re-record).
- pnpm game: not run whole (the client builder works here); its steps that cover these units pass, except sim's text
  digest, which waits for the re-record.
- K11 glossary.test.ts: passed. The wiki builds: passed (every check ok).
