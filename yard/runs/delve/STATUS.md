# delve: launches printed

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-08T16:15:59.438Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 29.3 of 250 agent-hours planned; 103 model runs (not planned); most: T7 7.7 of 8.9, T5 5.3 of 8.9, T4 4.9 of 8.9, T3 4.7 of 8.9, T6 2.8 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 38 rows; 35 taken, 3 placed, 0 open, 0 red.
Lanes: gameplay free, graphics held by T7, words free, harness free.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 2 | gap-briefs |  |  | - Done: 58 breaks, 29 caught, 29 missed. M19-M25 survive (look.md printers, orange-split saturation  |
| T2 | done, passed | 2 | revise |  |  | - Report written: results/T2/r2/p0/revise.md. Final late-notes read: LN1..LN14. Finishing. |
| T6 | done, passed | 3 | band |  |  | - Report written: results/T6/r3/p0/revise.md. Final late-notes read: LN1..LN18, no new rows. Finishi |
| T3 | done, passed | 2 | revise |  |  | - DONE. |
| T4 | done, passed | 2 | fix |  |  | - Report written: run/results/T4/r2/p0/verifier.md. Late notes at last read: LN1..LN26. Lane untouch |
| T5 | done, passed | 5 | fix |  |  | - Report written: results/T5/r5/p0/fix.md. |
| T7 | ready | 4 | look-fix |  |  | - Done: report at results/T7/r3/p0/looker-screen.md. Late notes at last read: LN1..LN36, unchanged. |
| T8 | pending | 1 | first |  | needs T7 |  |
| A1 | pending | 1 | first |  | needs T8 |  |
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

## Open asks: 11 to the harness, 2 a stage must close, 0 with no stage named

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T5-chassis-text (to harness, about yard/packages/protocol/src/text.ts): The chassis's text on delve's text screen, shared with the first game's pinned text (LN35 (2); T5 r3's open items 1 to 3 and T5 
- T7-card-text-fill (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's Card starts its text at 13 px (12 narrow) whatever the text's length and only steps down, so a face of a few
- T7-keyline-walk (to harness, about yard/packages/shell/src/stage/actors.ts): While a figure walks back from a blow, a dark double of it shows behind it for about 280 ms, taller than the figure and off
- T7-drag-resize (to harness, about yard/packages/shell/src/ui/DragLayer.tsx): A card held mid-drag leaves the pointer when the window is resized: at 1024 its ghost keeps its old place and its 1440 size
- T7-cover-wrapper (to harness, about yard/packages/shell/gfx/cover.ts): screen.hand-veiled reads a card in reach as hidden when an element that holds a neighbouring card lies over it (results/T7/r2/p0/
- T7-tip-nested (to harness, about yard/packages/shell/src/ui/Tip.tsx): A card's tooltip is lost once its rarity corner has been hovered (results/T7/r2/p0/looker-screen.md finding 3; L74, sentences sit 
- T7-intro-keys (to harness, about yard/packages/shell/src/app/App.tsx): Keys reach the game while the run's introduction is drawn over the page (results/T7/r2/p0/looker-rules.md finding 2): App.tsx onK
- T7-shell-words (to harness, about yard/packages/shell/src/ui/card/rarity.tsx): Three shell words a newcomer trips on (results/T7/r2/p0/looker-first-timer.md F5, F7; LN34): the rarity corners' tooltips
- T7-off-pace (to harness, about yard/packages/shell/src/stage/timing.ts): At OFF a Work of three cards holds the page 5.1 s against 6.1 s at LIGHT and LIVELY (results/T7/r2/p0/looker-screen.md finding 
- T7-presence-walk (to harness, about yard/packages/shell/src/ui/presence.ts): The shell counts a figure present once it first stands in its place and keeps it so while it later walks to a new place (ui
- T7-undo-said (to harness, about yard/packages/shell/src/app/store.ts): An Undo (the button or Ctrl+Z) changes the page but the live region says nothing (results/T7/r3/p0/looker-first-timer.md F10): a 

A stage must close (each blocks that stage's end):
- T7-variant-titles (to gameplay, for A1, about yard/games/delve/variants): Delve's variants are titled 'As decided' and 'Ring and a half' (games/delve/variants/), workshop words a player meets on the p
- T7-prop-on-fell (to gameplay, for A1, about yard/games/delve/content/kit.ts): The Ice Cave's way in offered Set a Prop as a reward, and with it the Fell's course became five blocks (results/T7/r2/p0/l
