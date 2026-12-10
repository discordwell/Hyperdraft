# beast: launches printed

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-10T17:01:07.844Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 4.8 of 250 agent-hours planned; 0 model runs (not planned); most: T1 3.5 of 8.9, T2 1.4 of 8.9, T0 0 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 9 rows; 7 taken, 2 placed, 0 open, 0 red.
Lanes: gameplay held by T2, graphics held by delve T6, words free, harness free.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 2 | gap-briefs |  |  | - Report written: run/results/T1/r2/p0/verifier.md. Findings: 1 check passes unsettled untested (2); |
| T2 | ready | 2 | revise |  |  | - DONE. Open: T2-intro-pictures, T2-entry-titles, T2-census-holders; leftovers at the gate unproved  |
| T6 | pending | 1 | first |  | needs T2 |  |
| T3 | pending | 1 | first |  | needs T2, T6 |  |
| T4 | pending | 1 | first |  | needs T3 |  |
| T5 | pending | 1 | first |  | needs T4 |  |
| T7 | pending | 1 | first |  | needs T5, T6 |  |
| T8 | pending | 1 | first |  | needs T7 |  |
| A1 | pending | 1 | first |  | needs T8, T5 |  |
| A2 | pending | 1 | first |  | needs A1 |  |
| A3 | pending | 1 | first |  | needs A2 |  |
| A4 | pending | 1 | first |  | needs A3 |  |
| A5 | pending | 1 | first |  | needs A4 |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |
| A7 | pending | 1 | first |  | needs A6 |  |
| G1 | pending | 1 | first |  | needs T8 |  |
| G2 | pending | 1 | first |  | needs G1, A1 |  |
| G3 | pending | 1 | first |  | needs G1, A4 |  |
| G4 | pending | 1 | first |  | needs G2, G3 |  |
| G5 | pending | 1 | first |  | needs A1 |  |
| W1 | pending | 1 | first |  | needs A4 |  |
| J1 | pending | 1 | first |  | needs A7, G4, G5, W1 |  |
| J2 | pending | 1 | first |  | needs J1 |  |
| F1 | pending | 1 | first |  | needs J2 |  |
| F2 | pending | 1 | first |  | needs F1 |  |
| F3 | pending | 1 | first |  | needs F2 |  |
| F4 | pending | 1 | first |  | needs F3 |  |
| F5 | pending | 1 | first |  | needs F3 |  |
| F6 | pending | 1 | first |  | needs F4, F5 |  |
| F7 | pending | 1 | first |  | needs F6 |  |
| F8 | pending | 1 | first |  | needs F7 |  |

## Open asks: 11 to the harness, 1 a stage must close, 0 with no stage named

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T1-tools (to harness, about docs/yard/beast/research/tools/tags.py): The research tools are copied per game (delve's, now beast's in docs/yard/beast/research/tools). Promote tags.py and belongs.py to 
- T1-census-holders (to harness, about yard/harness/ledger/rows.json): Ledger rows LN6, LN9 and LN10 (beast) are pending on T1 for advisory censuses (words.the-beast-cages-census and two more), but no T
- T1-notice (to harness, about docs/yard/beast/research/licence.md): The repository has no licence. beast's SCP-derived text and pictures must be offered under CC BY-SA 3.0 or a later version with the s
- T1-refs (to harness, about docs/yard/beast/research/references/references.json): beast's references, measured for hue, chroma and edge, are in docs/yard/beast/research/references/references.json (meas
- T1-ln12-rows (to harness, about yard/harness/ledger/rows.json): LN12, the maintainer's four lines for beast (a send-up, not a likeness; the SCP licence; cage, not kill; horror the place, comedy the Be
- T1-entries-check (to harness, about docs/yard/beast/research/entries/entries.py): LN12 (2) asks that the game use only SCP entries under the licence. docs/yard/beast/research/entries/entries.py check 
- T1-lane-deps (to harness, about yard/packages/shell/package.json): The words lane's checkout has no yard/packages/shell/node_modules (react, vite, @playwright/test and @yard/protocol do not resolve th
- T1-lane-switch (to harness, about yard/harness/run/stage.ts): The cause of T1-lane-deps, and why T1 r2's gate will meet it again. startStage (yard/harness/run/stage.ts, the switch to a new branch from
- T2-entry-titles (to harness, about docs/yard/beast/research/entries/entries.py): No check holds a name against the titles of the SCP Wiki's entries. belongs.py reads belongs/*.json and entries.py chec
- T2-intro-pictures (to harness, about yard/packages/shell/src/game.ts): beast's introduction is three pictures, each with a line or two under it (docs/yard/beast/story/synthesis.md section 8; the bible
- T2-census-holders (to harness, about yard/harness/ledger/rows.json): Ledger rows LN8 and LN11 (beast) are pending on T2 for advisory censuses (content.contain-everything-census, content.comedy-against

A stage must close (each blocks that stage's end):
- T1-credits (to graphics, for G1, about yard/packages/client/src/run/Credits.tsx): The client's Credits drawer lists only the type faces and the music. Each SCP entry the game takes must be credited wi
