# Sections notes

The sections task (2026-12-09): split the census so five writers (act1, act2, act3, seams, chrome) each own a set of
rows, none in two and none in nobody's. Done; these notes say how it was made.

## What was made

- `yard/tools/words/sections.ts`, run by `node tools/words/census.ts sections` from `yard/` (`--check` compares without
  writing). It writes `sections/<id>.keys.json` and `sections/README.md`. It refuses to run when the census files are
  stale, and fails when a row that is not rules or glossary text is in no section or in two, when rules text is in a
  section, or when a BREAKS entry names no row.
- Each section is a test of a row written the way its brief reads; every row is put to all five. A scratch run fed it a
  case close with no act (no section), an overlapping test (two sections) and rules text in a section: each failed.
- Two runs gave byte-identical files (sha256 census.json `3290a0f6…`, census.md `50d9787b…`, first-run.md `ab3dc359…`
  unchanged, sections/README.md `c6d6abed…`, act1 `ee777979…`, act2 `af818661…`, act3 `6ae605e8…`, chrome `8849dbd1…`,
  seams `37f3a35c…`), and both `--check`s pass.

## Decisions

- Act 1 owns its office passages and days off (its brief says so). Acts 2 and 3's office passages, arrivals and days off
  are the seams' (the seams' brief: "the office (captions, passages, arrivals), days off"). Captions and walk lines of
  every act are the seams'.
- Act 1's call goes to the seams: it is the run's opening (first-run.new.md folded it into the intro panels); Acts 2 and
  3's calls go to their acts (act2's brief names "its call").
- The ending and Room 9 are act3's (its brief); the summary screen (won or lost) is the seams'.
- Card and relic names are chrome's (no act owns them). Enemy, intent and person names, tooltips, labels and log lines go
  to their act when they have one, to chrome when they belong to several acts or none. Names that break the standard
  (BREAKS in sections.ts, matched by text, 27 entries) go to chrome wherever they stand.
- Flag meanings go to the act whose content sets the flag (the plan's calendar flags are planned there too).
- The order: the census's own walk (route.ts). A row the walk shows stands where it is first shown; one it does not stands
  at the end of its stretch of the run (its census phase), in census order.

## Census fixes

- client.ts: `observe.ts` was read as the play page (`includes("serve.ts")`); the story words the client holds (the
  epigraph, the title, the Ledger's front page, Strand's won line, the blotter's lines, the Bell's profile line, the
  painted words, the act card's number) get their kinds from a strict table (STORY_IN_CLIENT).
- content.ts: a person's act is the act of the cases they stand or speak in; a flag's act is the act whose content sets
  it; a day off's handed-on line is a day off, not a case close.
- plan.ts: 6.1 to 6.3 and 6.5 rows get their case's act; section 9's trait name and its tooltip are rules text.
- route.ts: each shown string carries its census key where the walk knows it. Only labels the screens compute (the day
  kicker, "ACT 2", "2 OF 12", "Big Sal's take", the seed) have none.
