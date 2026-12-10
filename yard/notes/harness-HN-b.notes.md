# HN-B notes (the checks), progress log

Goal: every owner lesson a machine can hold reaches a new game as a registered check (list B of the hn-a join), each with a plant that fails and a clean case that passes, gating the stage that decides it.

## Log

- 2026-12-10 start. Base: yard-hn-b at 8505dccdf. Audit read from origin/yard-hn-a (3f0c123c6), copied to yard-hn-scratch/b/audit/.
- 1. screen.map-shows-ahead DONE (abcfd1d3d). Shell contract: page.ts MapFacts + ATTR.stop/stopKind/path; RunLayer.map; hooks facts().map on run pages; walker reads [data-stop]/[data-path] into PageRead.map (no version bump; walker hash changes). Contract page frame contract/map; base-v2 remade from scratch/b/contract (make-base). Tests: screen/test/map-shows-ahead.test.ts (7), screen suite 192 pass. Read-only: four-dollars 1835 pages, delve 260 pages: no map declared, 0 faults (asks nothing). Contract facts run: 22 of 26 walker plants shown, same at base (preexisting).
  For the checker: LN22 holder -> check:screen.map-shows-ahead (its then said band:design.map-shows-ahead). L20 (four-dollars) and LN21 (beast) may bind to it (gameRows).
- 2. screen.intro-pictured DONE. Shell: Intro.pages (IntroPage {picture, lines}), introPages(), store introAt/introOn/openIntro(page), App IntroPanel draws Art + lines, hooks facts().intro gains page/pages/picture/pictured, frames() adds intro-page:n copies (withIntroPages). rows: [] (B5.24-intro-pictured does not exist yet: the checker adds it to the check's rows once list A writes it). Read-only: four-dollars no-intro (as intro-read), delve one page 145 words no picture: fails as the owner found.
