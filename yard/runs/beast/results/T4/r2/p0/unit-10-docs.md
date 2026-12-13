# T4 r2 p0 unit-10-docs: the mechanic document as built

Lane `yard-trunk-lanes/harness` (branch `yard/beast/T4`). One path: `docs/yard/beast/mechanic/synthesis.md`. Nothing
is committed: the integrator commits.

## What I did

I changed the document where T4's build makes a sentence untrue, and where rows LN248 and LN249 ask it to say more. I
built it against the architect's contract (`mechanics/types.ts`, `cage/cards.ts`, both `tuning.ts`, `content/keys.ts`,
`bible/plan.ts`, `bible/forks.json` and the stubs' comments). Each changed section opens with an "As built (T4)" note,
and a line under the page's intro says so. No number of a card, a thing or a rule changed.

| Section | What changed |
|---|---|
| 2.9 | The counts each module declares in `counts` (the cage's seven, the dare's one). Spooked, a prize and Hiding are the cage's marks; Starstruck is a status |
| 4 | LN249's three rules in the note and in their rows: Slam the Door on an empty cage or short bars shuts nothing and judges no dare; A Hundred Days' cell leaves the bars standing; Last One In is the module's pick, the first on the board on a tie. The better faces are a draft in `cards.ts` |
| 5 | The dated LN7 comment is on `CageTuning.hundred` in `cage/tuning.ts`, not on the card. The bars stay standing. A cell records its row and whether A Hundred Days shut it |
| 6 | The dare reads the cage's turn marks, not `shut` and `burst` events. Of two doors after a dare in one turn, the first judges it. A slam that shuts nothing is no door. Crowd Pleaser's count comes from each dare card's own `dared` |
| 8.5 | The status table is Cornered, Starstruck and the count. Spooked, a prize and Hiding are marks (ask `T4-cage-marks`). Never Seen Anything Like It counts the four alike |
| 8.7 | Go Viral, Double Take and Previously On stated, for 21 scalers |
| 12.4 | The cage writes the Counting Man's count at each turn's start, for a move made or lost to a prize (LN249). `open` and `forget` are A4's |
| 13.1 | The table as built: `CageCardEv` (`power` split into four, five words added, two renamed, `stun` gone), a floor as two operations, `loud` last on every card, the cage's `draw`, no `aimable`, `writes` as the module names it, `init` and `run.close` on a loss, the turn start's resets and count, the turn end's marks and no `door` events, the public events, `enemyOp` built and refused, `endTurn.problem`, `progress`, `runWorth`, a `counts` row, `cardText` |
| 13.2 | Rewritten on the marks (LN248): the dare reads `turnMarks`, judges at its turn end (after the cage's) and in its `cleared` say before the fight closes; the first mark at or after a dare's place judges it; it no longer reads `enc.defeated` |
| 13.3 | Crowd Pleaser's count from `dared`; the dare reads the marks and writes none |
| 13.4 | `T4-cage-marks` added. The paths as `test/paths.test.ts` numbers them: six, the door that clears the room among them (LN248's fifth). Round 5's "door heard at the turn's end" is no core path now |
| 13.5 | G1 and G3 together: the marks are the mend, and promise 19 gets the room-clearing fight. The picks' ties |
| 20.1 | Item 1: six path tests, the second the door that clears the room |
| 20.2 | Points to `PROMISES` in `bible/plan.ts`. Rows 18 and 19 take the plan's words. Promise 19 has nine fights and "Slam the Door on an empty cage judges nothing" |
| 20.3 | The break on a missed door includes the door that clears the room |
| 21 | Points to `bible/plan.ts` and `bible/forks.json`. Rows: the forks (18 arms; `gate`'s `sizes`; `left`'s second arm as two), `scalesSaid` (eleven counts, phrases and patterns), the statuses, and the counts (`scalers` 21, `encounters` 25) |
| 24, 25 | Notes only: round 5's G1 decision is overruled by the marks; section 25's gate table is round 5's record, and its open item 9 now has a module |

## What I kept, and why

The rest of the page stands. The cage's rules, every number, the simulation's readings (16), the forks (17), the
judges' record (18, 19) and the round 5 table at the top are true of the build or are records of how the design was
reached. Rewriting a record would hide why the design is as it is. Where a record now names a mechanism T4 replaced
(the G1 row in sections 24 and 25), a note says so and points to 13.2.

## Checks

- `belongs.py check` and `entries.py check` (`yard/tools/research/`, `--dir docs/yard/beast/research`) pass on the page,
  as they pass on the base. I added no name, so `titles.py check` has nothing new to read.
- No test or check parses the page: the beast tests and the harness name it in comments only.
- Every count and claim I wrote was read from the contract files: 25 pieces in `content/fights.ts`, 18 arms in
  `forks.json`, core's `runTurnEnd` running the cage's turn end before the dare's, and `runCleared` running a module's
  `cleared` say before the fight is won.
- The gate is the integrator's. It fails until the join, because the module bodies are still stubs.

## Late notes

As `late-notes.md` stood at my last read: LN6 to LN256, 109 rows, none added while I worked. Rows I took: LN248 and
LN249 (the page says what they ask, sections listed above); LN14 (8.7's three more scalers); LN229 and LN232 (2.9 and
13.1 say each module declares its counts, and `run.close` runs on a loss); LN246 (21's counts are the pack's floor, as
written); LN186 and LN187 (the page describes the cage that replaced the pen). Every other row is another stage's or
another unit's, or a round of v0.5's pen. The result lists each.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| 21's `scalers` 18 → 21 and `encounters` 8 → 25 | Leave the numbers and say the build's in the note | "Change no number" is about the design's draft numbers. These two are counts of what the plan file holds, and the architect asked for 21. `plan.ts` counts 25 (Act 1's 25 pieces in `content/fights.ts`) | Put back the two numbers in 21's counts row |
| Records (the round 5 table, 18, 19, 24, 25) get a note, not a rewrite | Rewrite them to the build | They say how the design was reached. The as-built mechanism is in 13.2 and 13.5, and each note points there | Rewrite the G1 rows in place |
| 2.9, 6, 8.5, 13.3, 20.1, 20.3, 24 and 25 changed, beyond the brief's list | Touch only the brief's sections | Each held a sentence the build makes untrue (`shut` events, `enc.defeated`, Spooked as a status, the door heard at the turn's end) | Revert that section's hunk |
| 13.4 numbers the paths as the paths unit's brief does (the room-clearing door is 2) | Number it 5, as "the fifth path" | One numbering for the page and `test/paths.test.ts`; the note says it is LN248's fifth | Renumber in 13.4 |

## Done

- Read the brief, `worker.md`, the architect's report, the late notes, the whole page, the contract files and the stubs,
  the T3 r5 referee's G3 and T7, core's `runTurnEnd` and `runCleared`, and `forks.json`.
- Changed 18 sections of the page, each under an "As built (T4)" note, and added a line under the intro.
- Ran the research lists' checks on the page.

## Open

- The page describes the architect's contract. The units are building the bodies now, so if a unit or the integrator
  changes the contract (for example, if a path test fails and the module routes around it), 13.1 to 13.5 need the same
  change.
- The asks the integrator closes (`T7-burst-half`, `T7-post-word`, `T7-call-twice`, `T5-nan-take`) are not mine to close.
