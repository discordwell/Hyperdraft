# Fixture research: a small folder the research checks' plants and tests start from

A fixture game's research, written for the harness's own tests (yard/harness/test/research.test.ts). It holds what
the research checks read: the table of readers, tagged claims, a reference list, a list of what belongs to one work and
an entries file. No live game's research is read by a test.

| Short name | File | Subject |
|---|---|---|
| genre | `genre.md` | The genre, as a fixture |
| look | `look.md`, `references/` | Forty measured references, as a fixture |
| belongs | `belongs/*.json` | What belongs to one work |

## The gate

Not scanned: the gate's own words.

## 1. Findings

- Orb games end a fight with a throw [read: genre R1].
- The look is dark with one bright colour [counted: look R1, forty references].

## 2. Forks

- Whether a cage is spent [judged].

## 3. Proposed names

Caption: each name the research or the story proposes, searched on 2026-12-13 in five sources through each one's API (English Wikipedia, Wikidata, Open Library, MusicBrainz, Steam), one request at a time; "What exists" lists the works whose title holds the name [counted: `python3 yard/tools/research/names.py search`, 2 names; judged: the column "Taken as"].

| Name | What exists | Taken as |
|---|---|---|
| Orbit Keeper | nothing in the five | the working title, as proposed |
| Snare Hall | Snare Hall (A. Writer, 1931) | renamed Wire Hall: a 1931 novel holds the title |

## Belongs to one work

| Owner | Kind | Name |
|---|---|---|
| a video game (Orb Catchers) | name | Snare Orb |
