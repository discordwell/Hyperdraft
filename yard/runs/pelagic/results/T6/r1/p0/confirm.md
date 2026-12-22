# Pelagic T6 (style), round 1: the confirm

Seat: confirm, 2026-12-19. Lane: graphics. I fixed nothing and added no finding. This report and my notes are all I
wrote in the run; my mutation copies are in my scratch folder.

## Verdict

All five of the referee's gate findings are mended in the look as it now stands. Each mend has a test that fails
without it, except one sentence of the packet that says what is not yet built. Nothing is left open.

## What I read and ran

- The referee's report (`run/results/T6/r1/p0/referee.md`): findings 1 to 5 are its gate findings. Findings 6 to 12
  are marked for later stages, and the six readings are the owner's; neither is this seat's.
- The fixer's report and notes, then the lane's files: `yard/games/pelagic/skin/` (`places.ts`, `theatre.ts`,
  `page.ts`, `runpage.ts`, `screens.ts`, `fish.ts`, `palette.ts`), `yard/games/pelagic/art/skin.test.ts` and
  `packet.test.ts`, and `docs/yard/pelagic/style/packet-lime-mat.md`.
- In the lane: `vitest run --config games/pelagic/art/vitest.config.ts` (8 pass); `tsc -p games/pelagic/skin` and
  `tsc -p games/pelagic/art` (both pass); `pnpm yard check --stage T6 --game pelagic` (`art.hue-spread`,
  `art.public-paths` and `art.vibrancy-and-busyness` pass).
- In a copy of the skin, the tests and the packet in my scratch folder, each mend undone in turn and the tests run
  again. Each undoing failed its own test and no other.
- The renders under `art-runs/yard-pelagic/final/lime-mat/`, made at 14:44, after the last code change at 14:40:
  Bosun idle, `bg.bottom.ribs`, and the screens of the Bottom's fight, Carmine's fight and the run page at 1024 wide.

## The gate findings

| # | The referee's words, in short | Mended? | Where | The test that holds it, and how I checked it |
|---|---|---|---|---|
| 1 | The Bottom's place gives away the turn: ribs in every fight on the Bottom, before the midpoint | Mended | `yard/games/pelagic/skin/places.ts`: `bottomPlate(row)` gives `bg.bottom.plain` before the turn's row (read from the bible's `spine.turn`) and `bg.bottom.ribs` from it on; `bonesOf` and `plateKind` route a fight to `ridge()` or the ribs; Carmine's place keeps the ribs. `theatre.ts` and `page.ts` read `plateKind`. The packet's section 1 says which plate is which | `yard/games/pelagic/art/skin.test.ts`, "show the bones as a far ridge in every fight before the turn, and as ribs from it on" and "show the ribs behind Carmine, whatever his backdrop is called". With `bottomPlate` set to ribs for every row, the first fails. By eye: the Bottom's fight shows a far white ridge with rose tufts and no ribs; Carmine's fight and `bg.bottom.ribs` show the ribs |
| 2 | The packet calls Carmine "her" | Mended | `docs/yard/pelagic/style/packet-lime-mat.md`: "behind him" (section 3), "his body; his eyes" (the character colours) | `yard/games/pelagic/art/packet.test.ts`, "call each person by their own pronoun, read against the nearest name before it in the sentence". With "behind him" set back to "behind her", it fails |
| 3 | Three sentences of the packet are not so | Mended | (a) The colour sentence now says the tables' colours are named in `palette.ts` and that each module writes shades of its own, more than 300, most in `places.ts`. That is so: 336 six-digit colour literals sit outside `palette.ts`, 196 of them in `places.ts`. Agnes's wine moved into the palette as `p.cloak`. (b) `palette.ts` `water` now holds what a fight paints, the Bottom's lilac among them; the card's water is `cardWater`; the packet's place table quotes `water`. (c) "Rows to add, not code to write" is gone. Section 7 now says most of the remaining pictures need a model first, and section 2's "Not built" names them | (a) `packet.test.ts`, "name, in the table of roles, only the palette's colours": with `p.cloak` changed by one digit, it fails. (b) `packet.test.ts`, "give each depth the water and the ground its fights paint, as the palette names them": with the card's water set back in the Bottom's row, it fails. (c) No test: the sentence says what is not built yet. I read it against section 2 and the cast table; it is so |
| 4 | The whale on the run page cannot be seen | Mended | `yard/games/pelagic/skin/runpage.ts`: the whale is placed in the run page's own scene, in front of the violet haze, below Broadbill's outline at the foot, in `#3a3150`. `screens.ts` no longer puts a whale in the place behind the page | `skin.test.ts`, "draws the whale in its own scene, over the haze, below the boss at the foot". With the whale removed, and again with it moved to mid-page, it fails. The test holds where the whale is, not how dark; by eye, the run page at 1024 wide shows it as a dark violet shape under Broadbill |
| 5 | Bosun has a brow | Mended | `yard/games/pelagic/skin/fish.ts`: the dark tube over the grouper's eye is gone | `skin.test.ts`, "lay no stroke or lid over an eye". With a dark tube put back over Bosun's eye, it fails. By eye: Bosun idle has no brow |

## Late notes

Read at the start, at my notes' append and before finishing: 47 rows, LN2047 the last.

| Row | | How or why |
|---|---|---|
| LN2001 | not mine | The title; this seat confirms the gate findings only |
| LN2002 | taken | The mends read against it: the Bottom's ridge is the story's own hint, the whale lies under the slope; nothing but the sea is added |
| LN2003 | not mine | The rules a Magic player knows; no mend touches them |
| LN2004, LN2005, LN2006, LN2008 | not mine | The run's rules, T3 |
| LN2007 | not mine | Research, T1 |
| LN2009 | not mine | The phone, T7 |
| LN2010, LN2011, LN2012 | not mine | The wiki: T7, T3, W1 |
| LN2013, LN2014 | not mine | The pool, T3 |
| LN2015 | not mine | Events, T2 |
| LN2016 | not mine | Keepsakes on screen, T7 |
| LN2017 | not mine | An effect's rule, T4 |
| LN2018 | not mine | The look's distance is the referee's and the fixer's to measure; this seat judges the gate findings' mends only |
| LN2019, LN2020, LN2021 | not mine | The King Below's faults (LN2022) |
| LN2022 | taken | Those three listed as not mine |
| LN2023, LN2024, LN2025, LN2026 | not mine | Research, T1 |
| LN2027 | not mine | Magic's frame, marks and colours; no mend touches them |
| LN2028, LN2029, LN2030, LN2031 | not mine | The rules, T3 |
| LN2032 | not mine | Player text, T4 |
| LN2033 | taken | Checked: the renders are held out of git (`.gitignore`, `art-runs/yard-pelagic/**/*.png`), and no picture file is untracked for commit |
| LN2034 | not mine | The look's measures are the fixer's; the gate's hue and vibrancy bands pass at this head |
| LN2035 | not mine | The slice, T7 |
| LN2036 | not mine | This seat ran no Codex |
| LN2037 | not mine | How a treatment is built and rendered; this seat built and rendered nothing |
| LN2038 | not mine | The slice, T7 |
| LN2039, LN2046 | not mine | The wiki's terms, T4 |
| LN2040 | taken | Checked: every mend is in `yard/games/pelagic/skin/`, and its tests in `yard/games/pelagic/art/` |
| LN2041, LN2042, LN2043 | not mine | The story's notes for T3 |
| LN2044 | taken | Its part in finding 3 is held: the packet's section 7 now says a model comes before each remaining picture |
| LN2045 | not mine | Words on screens, T7 |
| LN2047 | taken | Checked the mends keep it: the run page's whale is violet, not blue; no craft or diver added |

## Done

- Each of the referee's five gate findings is read against the look as it stands, and each is mended.
- Each mend's test is seen failing with the mend undone, in a scratch copy, and passing in the lane.
- The gate and the art tests pass at this head.

## Open

- Nothing from the gate findings.

## Left

- Finding 3c is held by no test; the sentence is about work not yet built.
- The finding 1 test holds the choice of plate, not the drawing. `plain()` draws the ridge only through `bonesOf`, so the
  two cannot part while that branch stands.
- The finding 4 test holds the whale's place, not its contrast with the haze. The contrast was checked by eye at
  1024 wide only.
- `pnpm yard art check` and the whole render were not run again; the fixer's renders postdate every code change.
