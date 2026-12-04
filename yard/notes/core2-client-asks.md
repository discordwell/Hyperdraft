# Encounter v2: what the core build asks of the client

Written by the core build (`core2-a1.notes.md`) for the screen's redraw (audit 5.3, C1 to C4). Each entry says which browser test changed, why, and what the new screen must draw instead. The core build did not run the browser suite (`pnpm client:e2e`); the client compiles, and its unit tests pass.

## A1, the subtraction (2026-12-04)

The core no longer has a Heat turn, Stalling, Survive steps, the "all" Defeat target or a Scene that fills a rival's meter. `EncounterView.heatTurn` and `EncounterView.stalling` are gone, `incoming` has no Stalling term, and the `heat` event and the `stalling` cause of `hp` are gone. `EncounterView.turn` stays in the observation for relics, the log and the bots; the screen must not draw it as a clock.

Removed from the client because they drew a deleted thing: the turn label, "HEAT ON n" and the fuse in the case band's title block (`CaseBand.tsx`, with `fuseFit`); "HEAT ON TURN n" on the intro card; the Scene plaque's Stalling line and its room in the layout (`EncounterCounts.stalling`); the Stalling threat in the spend receipt; the Survive ticks on a step card; the Heat stamp, the Heat whistle and the Stalling clock (stage, audio and cue tables, with the `heat` and `clock` glyphs and the `heat.whistle` and `clock.toll` patches); the Heat teaching note.

Browser tests changed, each waiting for the new screen:

| Test | Was | Now | The new screen must |
|---|---|---|---|
| `e2e/acceptance.spec.ts` S1 | "The case band's title reads SOMEBODY'S BEEN IN HER ROOM, with TURN 1 and the fuse's H on box 5" (read `[data-turn]`) | Checks the case name only | Draw no turn number and no "HEAT" anywhere (audit 5.6 test 2: no element carries `data-turn`, no visible text matches a turn number or "HEAT"). C2 deletes the title block itself. |
| `e2e/acceptance.spec.ts` S4 | "Four step cards, 1 CALM HER lit. TURN 3" | Drops "TURN 3" | The same: no turn on screen. |
| `e2e/acceptance.spec.ts` S7 encounter-stalling, S8 encounter-long-fight | Shots of the Scene plaque's Stalling line on an empty board and in a long fight | Deleted (audit 5.3: "S7 and S8 are deleted"); the wiki examples they opened (`stalling`, `stalling-in-a-long-fight`) are gone | Nothing in their place. An empty board costs nothing now. |
| `e2e/displayed.ts` | Read `turn` from `[data-turn]` and compared it with the observation on every action | No longer reads or compares a turn | Nothing; the turn is not displayed. |

Unit tests changed: `test/encounter/fit.test.ts` loses the fuse's fit test; `test/shared/layout.test.ts`, `test/stage/shade.test.ts` and `test/stage/stage-harness.ts` lose the `stalling` layout input; `test/assets/catalog.test.ts` skips the runner's image job as it skips the Debtor's.

New things the screen draws today with no change, which the redraw should keep in mind:
- **Sorkin's runner** (`runner`, "The Runner"): an enemy now, not the Scene. Its art is the Pickpocket's (`DERIVED_ENEMY` in `shared/assets/catalog.ts`), and its drawn stand-in is the Pickpocket's figure with the message he carries (`assets/figures.ts`). Its one intent, "Slips for the Door: Advance 1", fills the rival meter of Sorkin Writes Everything Down; killing him stops it (audit 2.1 item 3: the rival meter still has no drawing).
- **The Paddy Wagon** has no rival meter now; the wagon is the Scene's arrival on enemy turn 3 ("1 Yard Bull arrives").
- **Two Drunks Swinging**'s last step is "Break it up: 3 of boot or lips".
- **Steps** no longer have a Survive way, and a Defeat way always names one enemy ("Defeat the Ragpicker, or 3 of lips or book").
