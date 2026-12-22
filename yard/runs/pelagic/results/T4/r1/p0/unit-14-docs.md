# T4 r1 p0, unit-14-docs: the mechanic as built

The unit "docs" of the architect's plan. One path, in the gameplay lane: `docs/yard/pelagic/mechanic/as-built.md`.
Notes: `run/notes/T4-r1p0-unit-14-docs.md`. Nothing is committed: the integrator commits.

## What was written

`docs/yard/pelagic/mechanic/as-built.md` lists, one table row a rule, each rule the units built differently from
`docs/yard/pelagic/mechanic/synthesis.md` and each rule they settled where the synthesis left it open (LN2084). Each row
names the synthesis section, what is built, its kind (differs or settled), the unit and the file. The sections:

- LN2084's eight rules, each with what is built: Maren's 80 health and the seam heal, the refused ink, the hand's
  carrier, Black Water's kill, the term kinds, the Unknowns' cards, Jet's aim, the button's short fact.
- The fight (17 rows), the ink (7), the engine and contract (12), the pool, practice and keepsakes (13), the foe (6),
  between fights (19), words and terms (5), the plan (7).
- A last table of 19 faults the units found and left open for the integrator. Each names the unit that found it and
  the file. Among them: the ten new keepsakes wait on the pool unit's `wiring.patch`; `offerWeight` and `settings` are
  not wired into `yard/games/pelagic/mechanics/fall/index.ts`; the kit stands as seven bodies, not nine; the kit's
  firefly squid Dazzles nothing; the late deserter is never found; Don't get touched is never paid; F7's and F9's
  other arms are read by no module; the fall's typed `read` faults `mechanic.contract`.

Sources: the architect's report, the reports of units 1 to 12 and the notes of all thirteen. Each claim was checked in
the lane's code. Every symbol a row names was found in its file. The shop's lean (`shopWeight`, `shopMissing`) is read
by no file but tests. The tunings `stacking` and `inkLine` are read by no module. `KIT_BODIES` is read by no module.
A kit piece's join fires no `joins` trigger. `KIT_FINDS` keys `a3-flashes`, which is not one of the twenty fights.

## Checks run

- `pnpm yard check --stage T4 --game pelagic` in the lane, at 22:10 UTC: 9 of 10 pass. `mechanic.contract` fails on
  the ten new keepsakes' rules (`relics.<key>.mech.fall`), which wait on the pool unit's `wiring.patch`. This unit
  writes no file a check reads.
- The document's tables: every row has its table's column count. It names no folder of this machine.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A table per synthesis area, with a kind column (differs, settled) | One flat list | A reader looks up a rule by its section; the kind says whether the synthesis is wrong or only silent | Flatten the tables |
| The architect's contract choices are listed as built rules, with "architect" as the unit (promise 31, catch flat, terms' place, core mechanics) | Units 1 to 13 only | The contract files are rules the game plays, and no unit owns them | Drop the architect's rows |
| A faults table at the end | Rules only, as the architect's line asks | A rule the code does not do yet (a kit of seven, a deed never paid) reads as built unless it is said | Delete the faults table |
| Written before the forks unit's report | Wait for it | Its one rule finding (F7 and F9 arms read by no module) is in its notes and was checked in code; its other work is timing | Add its rows when it reports |

## Late notes

`run/late-notes.md` held 85 rows at every read, the last just before this report. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN2084 | taken | `as-built.md` opens with its eight rules and what is built for each, and records every other rule the units settled where the synthesis left one open. |
| LN2022 | taken | LN2019, LN2020 and LN2021 are listed here as not mine. |
| LN2019, LN2020, LN2021 | not mine | The King Below's, per LN2022. |
| LN2001, LN2002 | not mine | T2's title and T1's theme. |
| LN2003 to LN2008 | not mine | The rules, the starter, basics, the button, its research and the lean: the units that built them. `as-built.md` records their readings. |
| LN2009, LN2010, LN2012, LN2016 | not mine | T7's phone build and wiki, W1's tutorial, T7's screen. |
| LN2011, LN2032, LN2039, LN2046 | not mine | Terms: fall-words and the words lane. |
| LN2013, LN2014 | not mine | The pool's makers and bridges. |
| LN2015 | not mine | The Unknowns: core-asks, fall-run and the pack. |
| LN2017 | not mine | Promise 31: fall-play. `as-built.md` lists it. |
| LN2018 | not mine | T6's look. |
| LN2023 to LN2026 | not mine | T1's brief, research, references and list. |
| LN2027 to LN2031 | not mine | Colours, the rules' reading, F1, basics and the lean: other units. |
| LN2033 to LN2038, LN2040 | not mine | T6's and T7's pictures, look and stage; Codex seats. |
| LN2041 | not mine | T3's; T5 measures it. |
| LN2042, LN2043 | not mine | Deeds (hunts, fall-run) and Unknown stops (the pack). `as-built.md` lists where the deeds are read. |
| LN2044, LN2045, LN2047 to LN2052, LN2054 to LN2056 | not mine | T6, T7 and G1 rows. |
| LN2053 | not mine | The stand-in card's name: the pack removed it. |
| LN2057, LN2059 | not mine | T3's readings. |
| LN2058, LN2065, LN2069 to LN2072, LN2074, LN2076, LN2077, LN2085 | not mine | T5's probes and readings. |
| LN2060, LN2061, LN2064 | not mine | Player text and the slice: no line of `as-built.md` is player text. |
| LN2062, LN2063, LN2068 | not mine | The pool, the shop and catch: the pool and pack units. `as-built.md` records the flat catch, the one shelf and the ranges the pack checked. |
| LN2066, LN2067 | not mine | Core's asks and the measures: core-asks and fall-play. |
| LN2073, LN2075, LN2078 to LN2081, LN2083 | not mine | Forks, Vent, counts, the pool, the looks, the rival and the floor: the units that built them. `as-built.md` records each. |
| LN2082 | not mine | A3's keepsake sizes. |

## Done and open

Done: `docs/yard/pelagic/mechanic/as-built.md`, with every rule the units built differently from the synthesis or
settled where it was open, and the faults they left open.

Open:

- The faults table describes the lane before the integrator's join. Each row should go when its fix lands.
- The forks unit had not reported when this unit finished. Its rule finding is in; any other reading it reports is not.
