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

## A2, waves and the way through by fighting (2026-12-04)

The core now brings a case's enemies in waves (rules 176-182). `EncounterView.scene.tell` is the Scene's tell (rule 179): during the turn before a wave comes in on its turn, `{ arrivals: [{ enemy, name, count }], text: "2 Yard Bulls come in" }`, else null. A new event `waveIn { wave, why: "turn" | "called" | "cleared" | "again" }` comes before the wave's `arrived` events, and `encounterEnded.way` is "cracked" or "passed" (null on a loss). An enemy can now arrive during your turn: killing the last enemy brings the next wave at once (rule 180), with its intent shown at once (rule 54).

Changed in the client: the Scene plaque draws the tell's words on a line under the Scene's intent (`ScenePlaque.tsx`, `data-tell`), so the screen tells the truth until the redraw. `waveIn` is silent and has no stage or fx cue (`audio/cues.ts`, `stage/cues.ts`, `encounter/cues.ts`, `run/cues.ts`, `timeline/durations.ts`); `cue-rows.ts` has a `waveIn` row for the census.

Browser tests changed or waiting for the new screen (not run here):

| Test | Was | Now | The new screen must |
|---|---|---|---|
| `e2e/acceptance.spec.ts` S1 | The Scene plaque reads "1 Ragpicker arrives" (the second picker was the Scene's) | Reads the tell "1 Ragpicker comes in" in the plaque | Draw the tell as the door with the picker's face and "1" (ui-v2 D12), not words; S1 then checks the door. |
| `e2e/verify-b.spec.ts` "the Scene plaque says all it says" (`client-sorkin-runner`) | The plaque held "The runner: 1 Pickpocket arrives and Advance 1" | Waiting: since A1 the runner is an enemy, and since A2 the Pickpocket is wave 2, so the plaque holds "The Back Room" and the tell "1 Pickpocket comes in"; "Advance 1" is the runner's bubble | Draw the rival meter (audit 2.1 item 3) and the tell; the test should check the runner's bubble and the tell instead. |
| `e2e/verify-b.spec.ts` on the `client-viaduct-filled` scenario | Not a bull filled on turn 1 left an empty board | Filling it clears the room, so two Yard Bulls come in at once and stand on the fight line | Nothing new for the on-fill line it measures; the redraw should show the bulls walking in. |
| `e2e/act1.spec.ts` (the won run) and `e2e/run-screens.spec.ts` | Played against Scene arrivals | Waves arrive on their turns and on a cleared room, also during your turn; a case can end "passed" | Show an arrival during your turn (the stage director gets `arrived` inside a `play` block), and the passed stamp (`encounterEnded.way`). |

## A3, beats (2026-12-04)

A case's steps now come in beats (rule 183): every step of the open beat takes progress in any order, and the next beat opens when they have all filled. `EncounterView.steps` is gone; `EncounterView.beats` is `{ state: "done" | "open" | "locked", steps: StepView[] }[]`, and `StepView.current` is gone (the optional step's too): a step takes progress now when its beat is `open` and it is not filled. The fold's `View` and the `encounterStarted` event carry `beats: { steps: TrackStep[] }[]` in place of `steps`. A4 adds each step's spot, pose, goal and on-fill as data.

Changed in the client, which still draws one row of step cards: the row is the beats flattened in the case's order (`encounter/beats.ts` `stepsOf`), and every step of the open beat is lit (`openKeys`), so a beat of two steps lights two cards (`data-current` on both, aria "Current."). `endturn.ts` asks the first-encounter prompt when one card would place a symbol on any open step; `forecast.ts`, `fx.ts`, `Inspect.tsx`, `model.ts`, the teaching note's anchor (the first open step) and the timeline's `Shown` read the flattened steps.

Browser tests: none changed. No acceptance shot is of a case with steps open together (S1, S2, S4 are the cold open and the wine cellar, one step a beat), so each should pass as it did; not run here.

What the new screen must draw (C2, ui-v2 D9): the beats as trays, the open one lit with every step in it, a chevron between beats and "+" between the steps of one beat; a filled step inside a still-open beat stays stamped while its partner waits (Big Sal's ledger read with Sal standing); and, when no open step takes symbols (an open beat of Defeat steps alone, such as Defeat Big Sal after the ledger), the spend slots should say spends are lost, as the text screen's "No open step takes symbols" does. The preview's ghost pips can land on two steps of one beat in one spend (`client/test/shared/preview-beats.test.ts` holds the preview to the real step there).

## A4, staging and the screen's data (2026-12-04)

The observation now carries what ui-v2 section 7 asks for; `core2-observation.md` lists every new and removed field with an example. Rule 155 is the maintainer's decision 1: an action that would do nothing now is shown, `intent.nothing` set and every number in `intent.parts` 0, where before the intent was null and `EnemyView.idle` / `scene.idle` named it. `idle`, `IntentView.attack` and the by-then strings are gone.

Changed in the client, which keeps drawing the old screen: `encounter/intent.ts` reads the first hit and the by-then words from `parts` for `IntentLane`, `Inspect`, `StageCanvas` and the teaching note; the dashed bubble and the Scene plaque's small line now draw an intent with `nothing` set (the same text the idle line showed); the Inspect panel adds "It does nothing now (rule 155)". `session.previewSpend` takes `placed` and `filled` from core's `spendLanding`, so the ghost rings no longer stop at a wave that comes in mid-spend. `beatOpened` and `stepWorked` are silent in every cue table.

Browser tests changed or waiting for the new screen (not run here):

| Test | Was | Now | The new screen must |
|---|---|---|---|
| `e2e/acceptance.spec.ts` S4 encounter-crowded | "The Scene plaque reads THE CELLAR with no intent line" (`scene.intent === null` with six rats standing) | Checks the plaque names the drain's Rats and `scene.intent.nothing === "noEffect"`: the pick is shown now | Draw the drain's arrival glyph dashed with 0 (ui-v2 r-crowded), not a line of words. |
| Any shot of an enemy that will not live to act, or of Call the Boys / Class Is in Session / Call in a Debt at their cap | A dashed bubble from `EnemyView.idle` | The same dashed bubble from `intent.nothing`, the same words | Draw the intent's glyph dashed with 0 (D1), and its tooltip from `nothing` ("A Goon would come, but two are here"). |

What the new screen must draw from the new fields (C1 to C4):
- **The stage** (`stage`): the plate, mirrored when `place.mirror`, cut on `beatOpened.place`; Augie at `stage.augie.at` in its pose, walking on `stepWorked` and `beatOpened`; bystanders at `stage.people` (no plate, no ring, a dropped card springs back, hover "Not in the fight"); waiting figures at `stage.waiting`, darkened, the rim lit while `due`; the line bubble from `stage.line` until the next input. In Act 1 every case is still in the mechanical conversion (own plate, no people, no line, every spot 0.17), so the staged test case in `protocol/test/truth/stage.test.ts` is the fixture to build against.
- **Intent chips** from `parts`: the weapon glyph from `hit.how`, "2×7" from `hits` and `perHit`, a rider chip per `status` part, the by-then mark from `byThen`, the door with faces for `arrives`, dashed with 0 when `nothing` is set.
- **The tell** at `scene.tell.at` (null: the right edge), with the waiting figures' rims.
- **The aim preview** (D13) from `ifCleared`: `next` with the faces in `comes`, `passed`, or `again`.
- **The fist** (D11, decision 5) from `fightThrough`, only when it is not null.
- **The heart tag** from `incoming` with `bySource` in its tooltip and a "?" when `unknown`.
- **Step tiles** from `goals` (symbols and pips, or the burst with the face of `defeat.enemy`), `at` for the hovered tile's spot, and the tab of glyphs from `onFillParts`.
- **Ghost pips** from `spendLanding` (already wired through `previewSpend`).

## B1, the five proof cases staged by hand (2026-12-04)

Down in the Wine Cellar, Somebody's Been in Her Room, Smoke Over Tar Street, Big Sal's Back Office and the Ledger Cage are staged (`core2-b1.notes.md` lists each one's picture, spots, poses, people, lines and waves). Real staged content now exists for C3 to build against: an opening line from a person (Bridget, the landlady), from an enemy waiting where he stands (Big Sal) and from an enemy on the board (the Ragman); a beat's line from an enemy (Sal's "That's enough talk."); bystanders who move with a beat (Bridget at the stair foot, then on the stairs) or leave (the landlady) or appear (Lottie); a waiting figure behind a desk (Sal, `waits` {0.5, 0.1}) and one at a window (the second picker); ways in (the cellar's drain at 0.9, Dot's window); the reverse shot (Big Sal's beat 2, the cage from beat 2); the pose `force`. Big Sal no longer stands on the board from turn 1: the office opens on two Goons, and he comes in when Talk terms' on-fill calls him or the room is cleared. The fire's intent is 4, then 6 by a swap (no turn count).

Browser tests changed or waiting for the new screen (not run here):

| Test | Was | Now | The new screen must |
|---|---|---|---|
| `e2e/acceptance.spec.ts` S1 | First step card "THE LANDLADY" | Waiting: the first card is "WHO SENT YOU", lit together with "THE LOOSE FLOORBOARD" (rings still [1,2,3]); the landlady's line is on screen | Draw the opening bubble over the landlady in the doorway (0.04), the two open steps as one tray joined by "+", and the second picker dark at the window. |
| `e2e/acceptance.spec.ts` S2 | "The Landlady and The Loose Floorboard show every ring dotted" | The ghost rings are the same ([1,2,0]) on Who sent you and the floorboard; only the check's words name the old step | Nothing new beyond S1. |
| `e2e/acceptance.spec.ts` S4 encounter-crowded | The Scene plaque reads "THE CELLAR" | Waiting: the Scene is "The Drain" | Draw the drain's arrival at the press (0.9) and Bridget among the barrels (0.07). |
| `e2e/skins.spec.ts` encounter-big-sal, encounter-big-sal-between; `e2e/verify-b.spec.ts` "Big Sal and his Goons", "Big Sal between two Goons" | `client-marked-goon` had Sal on the board from turn 1, uids Sal 1, Goon 2, the door Goon 3; "between" ordered [2, 1, 3] | The fixture (`src/shared/hooks/scenarios.ts`) now spends two Ducks to fill Talk terms so Sal stands beside the two Goons: uids Goon 1, Goon 2, Sal 3; "between" orders [1, 3, 2] | The same shots, on the reverse shot of the office (the talk's beat is done, so the picture is mirrored). |
| `e2e/skins.spec.ts` boss-relic | The wiki's `the-boss` at 8 actions was the boss relic choice | `the-boss` is now three turns through the four beats; the relic choice is after 11 actions | Nothing new. |
| `e2e/acceptance.spec.ts` (the-boss at its boss relic) | Reached by `exampleAt` | Unchanged (it finds the screen by what it shows) | Nothing new. |

## A5, the words (2026-12-04)

No browser test changed or waits on A5: the client draws no spot yet (Augie stands at 0.17), the rules text it shows is unchanged except rule 49's examples and rule 179's wording, and no client code read either.

What the new screen must settle (lint 20's clause on spots, audit item 20; `content-noir/test/lints.test.ts` `WAITING_FOR_THE_REDRAW`):
- **Where four to six enemies stand.** The lint reads today's layout (`client/src/shared/layout/encounter.ts`: one to three at 0.62, 0.77 and 0.92, four or more from 0.48; Augie's idle 0.041 left and 0.056 right of his feet) against each case's largest row (the most enemies on the board over 8 turns, killing nothing, with and without every step filled early). Today: the wine cellar 6, Big Sal's office 5, Her Room 4, Cable Street 7, most others 3 or 4.
- **The wine cellar's door.** *The locked door* and *Get her out* are worked at the door, painted at 0.53 and a third of the way up the stairs, while the drain fills the floor with up to six rats from 0.48. The redraw must either stand six clear of a spot up the stairs or rule that a lifted spot stands off the fight line; either way the lint's `leftmostOfRow` (or its reading of lifted spots) changes with it and the two lines leave `WAITING_FOR_THE_REDRAW`.
- **Two spots moved** so they clear the row by Augie's width: *Who sent you* (Her Room) and *Defeat Big Sal*, 0.40 to 0.38.

## The check (2026-12-04)

No browser test changed or waits on the check (`core2-check.md`). What the new screen must know from it:
- **A beat can open with no line though its case has one.** Rule 175 now leaves a beat's line unsaid when its speaker is an enemy neither on the board nor waiting (Big Sal put down before anyone talked terms). Draw the bubble from `beatOpened.line` and `stage.line`, never from the case data.
- **`turn` is still in `EncounterView`, and `shared/app/store.ts` reads it** to stage a turn change. Audit 5.6 test 2 asks that the client's view type omit it, so that drawing a turn number does not compile; the store can follow `turnStarted` instead.
- **Two waves can be told for one turn** on Hard with a soured lead: `scene.tell.wave` and `at` name the first, `arrivals` count both.
- **The fist's `standing` counts the Scene's arrivals** (the wine cellar's drain), so it can grow between turns.

## game2-rules: rulings 14 and 10 (2026-12-04)

- **One wave a turn (ruling 14, rule 177).** The check's "two waves can be told for one turn" is gone: a wave due on an earlier wave's turn comes the turn after, so `scene.tell` names one wave and its `arrivals` count only that wave. A waiting figure's `due` is true for that one wave only.
- **Held symbols (ruling 10, rule 28).** Symbols no open step takes are held for later steps, up to what those still need, and placed when the next beat opens; only the rest are lost. What the screen must draw:
  - `EncounterView.held` (`symbols` in rule 1's order, `wilds`): a tray of held glyphs beside the case, between the open beat and the locked ones; they count toward no step's pips until their beat opens.
  - The `held` event (`added`, and the held `symbols` and `wilds` after it): `added > 0` is glyphs flying from the spend into the tray (today's cue tables give it no fx and no sound, and 300 ms); `added < 0` is the tray emptying as a beat opens, followed by ordinary `placed` events for where they land. `symbolsLost` now means only what no step of the case can take.
  - `spendLanding(...).held`: the tray's size once the staged spend is placed, for the ghost glyphs; `lost` excludes what is held.
  - `floorOff` is now true when anything was held this turn as well as placed: held symbols went onto the case, so they stop the Floor (rule 29).
  - The text game's line "No open step takes symbols: symbols spent now are held for a later step that needs them, the rest lost (rule 28)." is the screen's cue too: with a later step to come, a spend on a Defeat-only beat is not wasted, and the screen should say so by glyph (the tray lit), not by words.
- **The client's preview stops at a reveal mid-spend.** A fill that clears the room, calls a wave or swaps an intent brings a reveal in the middle of the spend block; `previewSpend`'s events stop there, while `spendLanding` runs through. `test/shared/preview.test.ts` now checks the preview's case events are the real step's up to where it stopped. Draw the ghost pips and the tray from `spendLanding`, never from the cut events.
- **Every fight can end (ruling 11).** `spendLimit` is never below 1 now (rule 23), and at a limit of 1 a single spent card earns the Floor (rule 29); the END TURN preview reads both from `spendLanding` (`floor`). The Fence's removal list never offers your last Attack card (rule 126): `FenceView`'s removable cards come from the legal actions, so nothing to draw beyond a card that cannot be picked.
- **Steps worked with an enemy (ruling 12, lint 21).** Big Sal's *Talk terms* is now a two-way step, "Defeat Big Sal, or 2 of lips or key" (`goals` has a `defeat` part before the `symbols` part), and Cable Street's *Talk Stanley out* "Defeat Stanley Kowalczyk, or 2 of lips", Stanley being one of the first wave's Pickpockets by a fixed cast. The step tile draws both ways: the face of the enemy (`defeat.enemy`, or the cast's) with the burst, beside the pips. When Sal falls before the talk, the step fills as he falls, its call brings his collectors (`waveIn` `called`), and his beat opens with no line.
