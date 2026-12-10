# beast: waiting

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-10T17:01:07.844Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 10.9 of 250 agent-hours planned; 17 model runs (not planned); most: T1 3.5 of 8.9, T2 3.4 of 8.9, T3 2.6 of 8.9, T6 1.5 of 8.9, T0 0 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 25 rows; 19 taken, 6 placed, 0 open, 0 red.
Lanes: gameplay held by T3, graphics free, words not made yet, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 2 | gap-briefs |  |  | - Report written: run/results/T1/r2/p0/verifier.md. Findings: 1 check passes unsettled untested (2); |
| T2 | done, passed | 4 | again |  |  | - Report: run/results/T2/r4/p0/synthesis.md. |
| T6 | done, passed | 2 | again |  |  | - The report is `run/results/T6/r2/p0/synthesis.md`. |
| T3 | gating | 1 | first | 2.6 h | the session's judgment of its gate (no check is registered) | - Report: `run/results/T3/r1/p0/synthesis.md`. Nothing committed. |
| T4 | pending | 1 | first |  | needs T3 |  |
| T5 | pending | 1 | first |  | needs T4 |  |
| T7 | pending | 1 | first |  | needs T5 |  |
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

## Open asks: 7 to the harness, 1 a stage must close, 1 with no stage named, 1 to the owner

To the owner (they block no stage; the next stop page asks each among its questions):
- T1-notice (to owner, about docs/yard/beast/research/licence.md): The repository has no licence. beast's SCP-derived text and pictures must be offered under CC BY-SA 3.0 or a later version with the sam

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T2-plan-settled (to harness, about yard/packages/core/src/run): T2-site-plan's kinds and rules are settled by beast's T2 synthesis (docs/yard/beast/story/synthesis.md section 6), in place of draft-3's
- T6-scene-line (to harness, about yard/tools/art/check/screen.py): No line of the art check holds a scene: a painted panel shown whole on a screen (an intro picture, an act's close). Beast's two painte
- T6-video-bar (to harness, about yard/packages/shell/src/ui/RunBar.tsx): Beast's screen is framed as a video (LN17, LN18, LN24; the packet docs/yard/beast/style/packet-gloss.md section 2, drawn in art-
- T3-caged (to harness, about yard/packages/core/src/engine/encounter.ts): beast's fights are won by caging and nothing in them is killed (LN12 (3); docs/yard/beast/mechanic/synthesis.md sections 2.4 an
- T3-zero-say (to harness, about yard/packages/core/src/engine/encounter.ts): In beast a thing's nerve left is the chassis's health under the game's word, so the health bar, the leaf and the scaling mea
- T3-card-mech (to harness, about yard/packages/core/src/ops.ts): A card cannot speak to a module: the card slot allows no mech operation (OPS_ALLOWED_IN.card) and a turn keeps only a count of cards pla
- T3-routes-shape (to harness, about yard/packages/discover/src/lab.ts): pnpm discover:routes has not read beast, and LN13's bands (bold.spike-proved, bold.routes, bold.one-route) wait on it. With nerve

A stage must close (each blocks that stage's end):
- T1-credits (to graphics, for G1, about yard/packages/client/src/run/Credits.tsx): The client's Credits drawer lists only the type faces and the music. Each SCP entry the game takes must be credited wi

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T3-pen-screen (to graphics, about docs/yard/beast/style/packet-gloss.md): The fight's screen for beast's mechanic (docs/yard/beast/mechanic/synthesis.md sections 2.4, 2.8 and 11.1), for T7's slice: on
