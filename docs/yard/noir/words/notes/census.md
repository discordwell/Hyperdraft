# Census notes

The census task (2026-12-09): every string a player reads, on one list, in the order met. Done; these notes say how
it was made and what it does not do.

## What was made

- `yard/tools/words/census.ts` writes `census.json`, `census.md` and `first-run.md` here. `node tools/words/census.ts`
  from `yard/`; `--check` fails when the written files differ from what it would write. Typechecks with
  `node_modules/.bin/tsc -p tools/words`. About a second; it plays no fight and opens no browser.
- Two runs gave byte-identical files (sha256 of census.json `ce13e67b…`, census.md `9f13dd5e…`, first-run.md `ab3dc359…`
  at the first commit), and `--check` passes after a run.

## How each part is found

- The game's strings (`content.ts`): walked from `noir.content` and `noirStory`, the hooks, the city, `noirWords`,
  `noirStatuses` and the wiki data. Keys are the tables' own paths (`noirStory.cases[<case>].cracked[0]`,
  `content.cases[<case>].beats[1].steps[<step>].name`, `leadHooks[<lead>]`).
- The client's strings (`client.ts`): the client's source parsed with rolldown's `parseAst` (resolved from the client's
  own vite, so no dependency is added), plus `protocol/src/narrate.ts` (the log), `protocol/src/runlog/words.ts` (the
  recording notice), `core/src/observe.ts` and `core/src/run/leads.ts` (labels the rules write). Keyed by file and line,
  `:2` for a second string on a line. Skipped: tests, the test hooks, previews, generated tables, sound, the page's
  self-checks (`shared/facts.ts`), and the play page (`tools/play-server/serve.ts`), which this game never shows since
  it has one tuning (4b8f87e29).
- The plan's lines (`plan.ts`): STORY.md read by its own shapes (the cutscene tables in 7.x, 6.5's case lines, 10.x's
  days off, calendar, passages and office, blockquotes and quoted lines in 5.x, 8.x, 9 and 7.2/7.3's calls, italic step
  and intent names in 5.2, 5.3, 8 and 9, and quotes in 6.1 to 6.3's tables). A line the game already shows, or a quoted
  piece of a longer planned line, is left out. Keys: `plan:STORY.md §<section> [<slot>]`.
- Pictures (`pictures.ts`): STORY.md's and art-list.md's own clause for a panel; the art tables
  (`games/four-dollars/art`: a plate's `place`, a hub picture's `asks`, a person's `name`).
- The first run (`route.ts`): the owner's run r-a7cea61f (2026-12-09, new profile, Hard, seed 2841260480, content hash
  4212ffca37cc7226 = this content). Its untracked runlog is in the main checkout's `yard/playtests/runlogs`. Days 2 to 4
  are his (Sorkin, the Fire Bell, Study); the rest is this route's. Each case is closed by its steps as it starts (every
  step marked filled, then core's `finishEncounter`), so the rules pay and turn the day; every passage is `tell`.

## Decisions

- Counted at rest only: tooltips and screen-reader labels are listed in the census but not counted in what a run reads.
- Each distinct string counted once in the run totals; card text counted the first time a card is read. "As shown"
  counts every showing.
- The whole won run runs Acts 2 and 3 as built (the story before the plan), with one fixed rule for the days.
- Cracked, not passed, for every close on the route: the expected way a player closes a case.

## Known limits

- A client string's kind is a guess from where it stands (a `title`/`line` pair is read as a tooltip even where it is a
  banner, as in ChoiceBanner.tsx). The text, file and line are exact.
- A step's on-fill effect is not run on the route (no step is worked), so a flag only an on-fill sets is never set.
- The fight's words are its first turn's and what its beats and waves bring; a later turn's hand is not listed.
- The plan reader keeps a few quoted fragments that are planned closes said a second way (6.1's "Hill stakes me. Her
  paper went back up.", 6.2's "men down the shaft, money up the Hill").
