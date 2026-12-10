# delve: at a stop

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-08T16:15:59.438Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 35 of 250 agent-hours planned; 103 model runs (not planned); most: T7 13.4 of 8.9, T5 5.3 of 8.9, T4 4.9 of 8.9, T3 4.7 of 8.9, T6 2.8 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 48 rows; 38 taken, 10 placed, 0 open, 0 red.
Lanes: gameplay free, graphics free, words held by beast T1, harness free.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 2 | gap-briefs |  |  | - Done: 58 breaks, 29 caught, 29 missed. M19-M25 survive (look.md printers, orange-split saturation  |
| T2 | done, passed | 2 | revise |  |  | - Report written: results/T2/r2/p0/revise.md. Final late-notes read: LN1..LN14. Finishing. |
| T6 | done, passed | 3 | band |  |  | - Report written: results/T6/r3/p0/revise.md. Final late-notes read: LN1..LN18, no new rows. Finishi |
| T3 | done, passed | 2 | revise |  |  | - DONE. |
| T4 | done, passed | 2 | fix |  |  | - Report written: run/results/T4/r2/p0/verifier.md. Late notes at last read: LN1..LN26. Lane untouch |
| T5 | done, passed | 5 | fix |  |  | - Report written: results/T5/r5/p0/fix.md. |
| T7 | done, listed | 7 | band |  |  | - report written: results/T7/r7/p0/looker-screen.md. Final late-notes read: LN1..LN43. No browser or |
| T8 | done, passed | 1 | first |  |  |  |
| A1 | held | 1 | first |  | stop 1 |  |
| A2 | pending | 1 | first |  | needs A1 |  |
| A3 | pending | 1 | first |  | needs A2 |  |
| A4 | pending | 1 | first |  | needs A3 |  |
| A5 | pending | 1 | first |  | needs A4 |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |
| A7 | pending | 1 | first |  | needs A6 |  |
| G1 | held | 1 | first |  | stop 1 |  |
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

## Open asks: 13 to the harness, 8 a stage must close, 1 with no stage named

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T7-narrate-felled (to harness, about yard/packages/protocol/src/narrate.ts): The live region's line for the foes' turn names a foe the Work felled as the foe that acts: 'Salt-Eel 1 is defeated. ... Sa
- T7-undo-start (to harness, about yard/packages/shell/src/ui/UndoButton.tsx): At every fight's start the Undo button's tooltip reads 'Nothing to take back: the last step showed something new.' Nothing 
- T7-shield-digits (to harness, about yard/packages/shell/src/ui/plate/PlateParts.tsx): The shell's BlockShield sets its number at 19u whatever its digits. Delve's own shield, which LN37 (2) replaced wi
- T7-fall-cut (to harness, about yard/packages/shell/src/stage/timing.ts): The shell holds a fall 400 ms (stage/timing.ts defeat, 800 for a boss), and the director's fall and going run past it (the kill
- T7-cold-read-seat (to harness, about yard/harness/readers/words.ts): The cold read seats one reader on delve, so it asks no line and words.cold-read-list reads examined 0 (node harness/readers/stage.t
- T7-unread-name (to harness, about yard/packages/shell/src/ui/plate/IntentChips.tsx): With Names on, the shell's unread stamp prints no name under it, while every other chip and mark on the fight scree
- T7-knock-edge (to harness, about yard/packages/shell/src/stage/director.ts): The director knocks and leans a hit figure with no regard to the stage's edge: at 1024 by 768 a foe's two blows knocked Wre
- T7-tip-on-open (to harness, about yard/packages/shell/src/ui/Tip.tsx): A tooltip opens by itself when a page changes under a pointer that has not moved: the shell's useTip opens on onPointerEnter (pac
- T7-rest-walk (to harness, about yard/packages/shell/src/stage/director.ts): When a Work ends, the foes that walk to new places show no plate, health or intent for the first 0.15 to 0.22 s after the pa
- T7-wide-card-words (to harness, about yard/packages/shell/src/ui/card/Card.tsx): A laid card two or three blocks wide draws its words smallest on the screen: the shell's Card sets its picture window t
- T7-names-card-size (to harness, about yard/packages/shell/src/ui/card/Card.tsx): With Names on, every glyph name on a card face is 6.82 px at 1024 by 768 and at 1440 by 900 (Width, Tier, Wall, Fires t
- T7-screens-build (to harness, about yard/harness/checks/art/screens.check.ts): art.screens measures the composed screens in the art run's final/<style>/screens/ folder and never compares the build its
- T7-screens-stamp (to harness, about yard/harness/checks/art/screens.check.ts): For ask T7-screens-build: a build's index.html carries the commit (VITE_YARD_COMMIT), so two builds of one tree differ in

A stage must close (each blocks that stage's end):
- T7-variant-titles (to gameplay, for A1, about yard/games/delve/variants): Delve's variants are titled 'As decided' and 'Ring and a half' (games/delve/variants/), workshop words a player meets on the p
- T7-prop-on-fell (to gameplay, for A1, about yard/games/delve/content/kit.ts): The Ice Cave's way in offered Set a Prop as a reward, and with it the Fell's course became five blocks (results/T7/r2/p0/l
- T7-lamp-words (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The Lampstone's and Light the Room's text promise a lost move with no condition: 'On the Fell, a night thing in t
- T7-spike-words (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The spike cards' texts are chains of clauses around 'its number', which no card shows as a thing: Struck Lode 'I
- T7-sleep-words (to gameplay, for A1, about yard/games/delve/mechanics/course/index.ts): The Salt's rule text says a light 'puts it back to sleep' (course index.ts light.salt, words.ts DARK.salt); a li
- T7-dig-words (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The Pick's and the Mattock's text say 'Laid on the seam's face, it digs N ore instead' with no condition; in the S
- T7-lamp-place (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The Lampstone's text names 'the Fell' in the first hand, before any page has shown that name (results/T7/r5/p0/lo
- T7-forge-one-piece (to gameplay, for A1, about yard/games/delve/mechanics/course/forge.ts): The forge raises a second card in the same visit: on Hard after Three Wolves, with 8 bluesilver ore, Dryston

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T7-wall-mend-words (to gameplay, about yard/games/delve/mechanics/course/words.ts): A wall's card words say it mends once a Work, and it mends at every fire after the one that builds it, in the same W
