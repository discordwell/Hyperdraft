# delve: launches printed

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-08T16:15:59.438Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 27.4 of 250 agent-hours planned; 103 model runs (not planned); most: T7 5.8 of 8.9, T5 5.3 of 8.9, T4 4.9 of 8.9, T3 4.7 of 8.9, T6 2.8 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 36 rows; 35 taken, 1 placed, 0 open, 0 red.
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
| T7 | ready | 3 | look-fix |  |  | - Done: report at results/T7/r2/p0/looker-screen.md; play server on 4977 stopped; late notes LN1..LN |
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

## Open asks: 32 to the harness, 0 a stage must close, 3 with no stage named

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T5-contract-members (to harness, about docs/yard/harness/X4-contract.md): T5 r1's fixer added to core's contract (packages/core/src/mechanic.ts), in the gameplay lane: HubOffer.gives; Mechanic.run.car
- T5-forecast-member (to harness, about yard/packages/core/src/mechanic.ts): Rule 2.3 and promise 3 ('each block shows what will fire there and at which tier before Work; what is shown is what happens')
- T5-chassis-text (to harness, about yard/packages/protocol/src/text.ts): The chassis's text on delve's text screen, shared with the first game's pinned text (LN35 (2); T5 r3's open items 1 to 3 and T5 
- T5-found-tier (to harness, about docs/yard/harness/X4-contract.md): docs/yard/harness/X4-contract.md ('A starting tier') names Tuning.starterTier for the starter deck. Since T5 r4 (looker-rules R2: de
- T5-test-timeout (to harness, about yard/harness/run/stage.ts): The stage end scales a loop's whole budget by the bench and calls a loaded overrun the machine's (harness/run/stage.ts runLoops: machine.
- T7-client-tests (to harness, about yard/loops/client.ts): A game the shell draws has no loop that runs its client's own tests: loops/client.ts gfxPlan runs the shell's typecheck, the game client's typ
- T7-play-first-fight (to harness, about yard/packages/shell/gfx/input/play.spec.ts): packages/shell/gfx/input/play.spec.ts plays one run from a random seed (store.newRun with deps.randomSeed) and requi
- T7-stop-play (to harness, about yard/harness/stop/read.ts): Stop 1's page names the slice by `pnpm yard play --game delve --variant base` (harness/stop/read.ts playOf, with no run/stops/1/play.json), 
- T7-template-beats (to harness, about yard/harness/scaffold/client/beats.tsx): The client template's cue table (harness/scaffold/client/beats.tsx), which every shell game copies and the bench fixture i
- T7-mech-about (to harness, about yard/packages/core/src/events.ts): Core's `mech` event ({ e: 'mech', by, ev, n, told? }, packages/core/src/events.ts; emitMech in mechanic.ts) names nothing it is abou
- T7-plate-guard (to harness, about yard/packages/shell/src/ui/plate/Plate.tsx): The shell's Plate (packages/shell/src/ui/plate/Plate.tsx) draws Block's shield with a fixed tooltip, BLOCK_TIP: 'Block N.
- T7-plants-no-choice (to harness, about yard/loops/facts.ts): pnpm gfx --game delve fails only on the facts loop's plants: 10 of 16 plants (overlay over the cards in reach, and the four veils, at 1440x
- T7-play-off-still (to harness, about yard/packages/shell/gfx/input/play.spec.ts): gfx:input's play.spec fails on delve at 'motion: ... still at OFF': after the second turn's sample at OFF (sample(page
- T7-unread-chip (to harness, about yard/packages/shell/src/ui/plate/IntentChips.tsx): The shell's IntentRow draws a hidden intent as UnreadStamp, which carries data-intent-unread and no data-chip-glyph
- T7-delve-typecheck (to harness, about yard/package.json): Delve's client tests now have their own TypeScript project (yard/games/delve/client/test/tsconfig.json: the client's, with Node's types, since
- T7-card-name-ink (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's Card cuts the tops of a two-line title's capitals. Its name span has lineHeight 1 under overflow hidden with 
- T7-play-chooser (to harness, about yard/tools/play-server/serve.ts): The play server's / for delve is a chooser of two variants, 'As decided' and 'Ring and a half', in orange on near-black (tools/play
- T7-screen-truth (to harness, about yard/loops/facts.ts): The screen checks read what a page draws, not what it should draw (results/T7/r1/p0/verifier.md, open 1): screen.glyphs passes a page whose sta
- T7-play-loses-first (to harness, about yard/packages/shell/gfx/input/play.spec.ts): Beside T7-play-first-fight: with T7-play-off-still's one line added in scratch, play.spec part one still fails on "c
- T7-glyph-break (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's RulesText (Card.tsx) draws each {glyph:} as an inline svg, and a line breaks after it, before its number: on de
- T7-card-text-fill (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's Card starts its text at 13 px (12 narrow) whatever the text's length and only steps down, so a face of a few
- T7-card-name-ink-2 (to harness, about yard/packages/shell/src/ui/card/Card.tsx): Wider than T7-card-name-ink: a one-line title is cut too, not only a two-line one (reward cards MUFFLE, MATTOCK, HONE, 
- T7-keyline-walk (to harness, about yard/packages/shell/src/stage/actors.ts): While a figure walks back from a blow, a dark double of it shows behind it for about 280 ms, taller than the figure and off
- T7-drag-resize (to harness, about yard/packages/shell/src/ui/DragLayer.tsx): A card held mid-drag leaves the pointer when the window is resized: at 1024 its ghost keeps its old place and its 1440 size
- T7-settings-tip (to harness): The settings button (≡) on the run bar has no tooltip: the only control without one, on every page but the title and the new-run page (results/T7/r1/p1/looker-screen.md f
- T7-title-pages (to harness): The shell's title and new-run pages (results/T7/r1/p1/looker-first-timer.md F9, F11): after a lost run, Back to the title shows Continue, which reopens the loss page whose
- T7-cover-wrapper (to harness, about yard/packages/shell/gfx/cover.ts): screen.hand-veiled reads a card in reach as hidden when an element that holds a neighbouring card lies over it (results/T7/r2/p0/
- T7-tip-nested (to harness, about yard/packages/shell/src/ui/Tip.tsx): A card's tooltip is lost once its rarity corner has been hovered (results/T7/r2/p0/looker-screen.md finding 3; L74, sentences sit 
- T7-intro-keys (to harness, about yard/packages/shell/src/app/App.tsx): Keys reach the game while the run's introduction is drawn over the page (results/T7/r2/p0/looker-rules.md finding 2): App.tsx onK
- T7-shell-words (to harness, about yard/packages/shell/src/ui/card/rarity.tsx): Three shell words a newcomer trips on (results/T7/r2/p0/looker-first-timer.md F5, F7; LN34): the rarity corners' tooltips
- T7-off-pace (to harness, about yard/packages/shell/src/stage/timing.ts): At OFF a Work of three cards holds the page 5.1 s against 6.1 s at LIGHT and LIVELY (results/T7/r2/p0/looker-screen.md finding 
- T7-play-flash-seed (to harness, about yard/packages/shell/gfx/input/play.spec.ts): play.spec's motion step fails on some seeds of delve with 'a figure flashes when hit' (gfx:input runs at 14:3x on 202

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T5-wiki-hint (to words, about yard/packages/wiki/src/cases.ts): The wiki's case facts read core's hintSymbol (packages/wiki/src/cases.ts line 289), which falls back to boot for a case whose steps name
- T7-variant-titles (to gameplay, about yard/games/delve/variants): Delve's variants are titled 'As decided' and 'Ring and a half' (games/delve/variants/), workshop words a player meets on the play serv
- T7-prop-on-fell (to gameplay, about yard/games/delve/content/kit.ts): The Ice Cave's way in offered Set a Prop as a reward, and with it the Fell's course became five blocks (results/T7/r2/p0/looker-ru
