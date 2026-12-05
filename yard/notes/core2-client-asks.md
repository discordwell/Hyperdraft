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

## game2-drink: drinking's third design (2026-12-04)

The owner's third drinking design (BRIEF 5.3) replaced the bill: as a turn starts its Drunk is read before it drops, and each card of that turn's draw is rolled as it joins the hand, an Attack card for a **miss** and every card for **dead symbols**, on the owner's table (Drunk 3: 20% and 0%, 4: 20/20, 5: 40/20, 6: 40/40 ... 10: 80/80); at 10 he refuses another drink (bible part 1 rules 81, 165-172, §11.17). Blurred and Reeling are gone. The engine, the text game, the wiki and the bots draw it; this is what the redraw (ui-v2 D18, mock `6-five-drinks`) must draw from the observation.

**Removed** (the client compiled against each, and now reads the new fields or nothing):
- `EncounterView.bill` (`BillView`), `EncounterView.drunkStays`, `HandCardView.blurred`, `Economy.drunkCap`, and the tuning's `drunkFree`, `blurPerPoint`, `reelPerPoint`, `blurSpendable`.
- The client's `blurred` and `reeling` marks (`shared/timeline/cue.ts` `Mark`, `session/marks.ts`, `markTimings`, `encounterMarkCues`, `stageMarkCues`, `markSounds`): only `missed` is left. The BLURRED stamp and smear (`Card.tsx` `blurred`, `BlurSmear`, `style.ts`), the REELING badge (`PlayerPlate.tsx`) and `encounter/bill.ts`'s `blurWords`, `blurSentence` and `nextBillShort` went.
- `e2e/bill.spec.ts` is deleted: every line read a deleted field or fixture. `e2e/skins.spec.ts` shoots the same states from the new fixtures (below). `test/encounter/bill.test.ts` is now `test/encounter/drunk.test.ts`.

**What the client draws today, as a stand-in until the redraw** (changed here so it tells the truth): Augie's plate shows `drinking.debuff` ("Drunk 5: 40% miss, 20% dead symbols") as a hot badge while it is not null, and its NEXT TURN lines carry `drinking.next.text`; END TURN's line ends " · DRUNK 5" while the next turn's chances are above 0; the forecast has a DRUNK row; a drink's preview reads "→ 5 · NEXT 40%/20%"; an Attack card marked to miss wears a "DRUNK · THIS MISSES" stamp; a dead card says so only to a screen reader.

**New in the observation** (`core/src/observe.ts`):
- `EncounterView.drinking: DrinkingView`: `free` (2), `cap` (10), `refuses` (Drunk is at the cap), `chances: { miss, dead }` (basis points: what the Drunk now gives a turn's draw, read as the next turn starts if nothing changes it), `debuff` (its words, or null while both chances are 0), `thisTurn: { drunk, miss, dead }` (the Drunk this turn read as it started, and the chances its draw was rolled at), `next` (rule 172: the Drunk the next turn reads if you end the turn now, its `miss` and `dead`, `then: { drunk, miss, dead }` for the turn after if you drink no more, `thenMayRise`, `mayRise`, `text`; null when nothing is worth saying or the encounter ends first), `relief: { missPaid, deadSpendsWild }` (Iron Liver's extra energy, or null; whether Rosa's Tab lets a dead card spend as 1 wild).
- `HandCardView.miss: "misses" | "paid" | null`: "misses" when played now it deals no damage (its `text` already says "Miss." for its damage); "paid" under Iron Liver, whose extra energy is in `cost` and makes it hit; null when not marked.
- `HandCardView.deadSymbols`: the symbols it shows on other turns, while its `symbols` is empty this turn; empty when not dead.
- `HandCardView.refused`: a Drink card you refuse at the cap; its `why` says "you refuse another drink at Drunk 10 (rule 81)".
- The event `marked { card, miss, dead }`: a hand card's marks as they now stand. It follows the card's `cardMoved` into the hand as rule 13's draw rolls it (only when a mark landed), comes inside a `play` block when Hair of the Dog gives dead symbols back (`dead: false`), and at the end of the turn with both false for a kept card whose marks end. `View`'s hand entries carry `miss?` and `dead?` folded from it. Every cue table has a silent `marked` row today.

**What the redraw must draw** (ui-v2 D18, its glyph table rows `drunk`, `miss`, `dead`, `refused`, `pour`):
- **The Drunk chip** in Augie's status row: the tumbler and `drunk`. Slate-rimmed up to `free`; from 3, red-rimmed, with the miss glyph and `chances.miss` and the dead glyph and `chances.dead`, both shown even when one is 0 (the owner: "you'll have a debuff"). The tooltip is ui-v2's row "Drunk {n}. As your next turn starts, each Attack you draw misses on {m}% and each card loses its symbols on {d}%. Then one drink wears off.", and, while `thisTurn.drunk` differs from `drunk`, one line "This turn's cards were read at Drunk {thisTurn.drunk}." so a mark on a card at Drunk 2 is not a surprise. At `refuses` the tumbler becomes the refused glyph.
- **The card marks**, landing with the `marked` event after the card's `cardMoved` (ui-v2 section 9: the stamp thumps on 150 ms after the card lands; dead symbols fade to 28% over 200 ms):
  - `miss === "misses"`: a red round stamp of the miss glyph on the picture. It can still be spent: dragging it to a spend slot is legal.
  - `miss === "paid"` (Iron Liver): no miss stamp; the cost gem shows `cost` (one more) in the hot colour.
  - `deadSymbols` not empty: the symbol band draws `deadSymbols` faded with a red struck-socket mark, and the card cannot be dropped on a spend slot (the legal actions leave it out), unless `drinking.relief.deadSpendsWild`, when it can, and its staged slot shows one wild.
  - `refused`: the refused glyph on every Drink card in hand.
  - A `marked` with `dead: false` inside a `play` (Hair of the Dog): the faded symbols come back.
- **The forecast** over END TURN keeps a DRUNK row from `drinking.next.text`; the heart tag's tooltip needs nothing new.
- **A drink's preview**, picked or dragged: the chip's number after it and its chances, from the sampled observation's `drinking.next` (or `chances`), as the clip's glasses do now.
- **A miss** still stamps MISS on the target as the card reaches the play point (`Mark` `missed`, from `HandCardView.miss` on the observation before the play); with Bootlegger's Truck the 5 to every enemy follows as relic damage.

**Fixtures for the redraw:** the wiki's `drunk-the-night-after` (Drunk 5 after three drinks at 3 actions; turn 2 at 4 actions with Needle Beer marked to miss and Case File's lens and book dead; Needle Beer missing at 5), `drunk-cap` (Drunk 10, a Shot of Rye and a Rotgut refused), `drunk-kept-clear` (a kept Sleeve Card dead on turn 2, clear on turn 3), and the client's `client-drunk-iron-liver` (Needle Beer `paid`, cost 1) and `client-drunk-rosas-tab` (Case File dead and spendable as a wild).

**Browser tests changed or waiting** (not run here): `e2e/bill.spec.ts` deleted (above); `e2e/skins.spec.ts`'s six drinking shots now open the new fixtures under their old names; `e2e/acceptance.spec.ts` S11 still reads `drunk-cap`, whose end is now Drunk 10 with ten glasses full. The redraw's own spec should check, at 1440 by 900 and 1024 by 768: the chip's number and both chances equal `drunk` and `chances`; each hand card's stamp, faded symbols and refused glyph equal `miss`, `deadSymbols` and `refused`; the forecast row equals `drinking.next.text`; and a played card marked to miss lands no hit.

**Later in game2-drink (2026-12-04):**
- **The teaching note** on drinking (`run/teach/notes.ts`) said the spend penalty retired on 2026-12-03 ("Drunk past 2 costs a spend for each point"). It now says "A drink costs nothing this turn. From Drunk 3, next turn's Attacks may miss and cards may lose their symbols. Drunk drops by 1 each turn." (rules 82, 165).
- **The pour.** The Jungle Buzzard's Swig now also adds a temporary Sneaky Pete to your hand (rule 144): its intent's `parts` gain `{ part: "card", card: "sneaky_pete", name: "Sneaky Pete" }` after the Grit. ui-v2's glyph table gives `pour` (a tumbler with a plus) for Drunk an enemy adds; this is a card into your hand instead, so the intent chip draws the card glyph with the bottle's face (or the pour glyph with a card corner) on a red-filled chip (it touches you), and the card lands in the hand during the enemy turn with the temporary mark the client already draws (`fx.seen.temporary`). Its art is `card/sneaky_pete` (catalog row added; the picture is in `notes/art-topup-2.md`).

## game2-b2: ten cases staged by hand (2026-12-04)

Batch B2 staged Night Court, Fulton Street at Dawn, the Jungle under the Viaduct, Closing Time at the Anchor, the Ashworth Study, Chalk on the Water Tower, the Gray Homburg, A Clean Pair of Hands, Ninth Street Shakedown and Sorkin Writes Everything Down (`content-noir/src/act1/spine.ts`, `cases.ts`; tests in `content-noir/test/act1-b2-cases.test.ts`). Nothing in the client was redesigned; it compiles and its unit tests pass. What the screen must draw from the observation:

- **A speaker under a cast name.** `Speaker` gains an optional `cast`: `{ by: "enemy", enemy: "goon", cast: "Fritz Haller" }` opens the Anchor. `stage.line.name` is already the cast ("Fritz Haller"); the bubble goes over the enemy on the board whose `cast` equals `line.who.cast` (there may be other enemies of the same type), not over the first of its type. `beatOpened.line` is null when that one has left the fight (rule 175).
- **Pictures that change as a beat opens** (`beatOpened.place`, `stage.place`):
  - The Gray Homburg starts on `bg/district/narrows` **mirrored** (the warehouse door in the pier wall on Augie's side) and cuts to `bg/case/the_gray_homburg` **mirrored** when *The new padlock* fills; the rats on the fight line stay where they are (they are inside with him now).
  - The Ashworth Study and Chalk on the Water Tower take the reverse shot (same plate, `mirror: true`) for their second beat: the bookcase's cabinet, and the fence.
  - A Clean Pair of Hands and Sorkin Writes Everything Down are mirrored from the start (`place.mirror: true`), so the dead man's coat and the ticket drawers are on Augie's side. Check the morgue and pawnshop plates for painted lettering before flipping (none seen at 900 px).
- **Bystanders** (rule 184, `stage.people`): June Lacey at 0.34 behind the rail in Night Court's first beat (gone in the second: she slipped out); Old Tuesday at 0.06 at his oil drum throughout the Jungle; Abe Sorkin at 0.54 behind his desk throughout (on the mirrored plate his desk stands at 0.49-0.80, behind the fight line). All three figures are painted (`person.june`, `person.tuesday`, `person.sorkin`).
- **Voices with no figure** say opening lines: the desk sergeant, the housekeeper and the brakeman have no bust; Doc Hennessy has `bust.doc`. Fulton Street's line is Augie's own (`by: "augie"`).
- **A waiting figure pair**: Ninth Street's last wave, a Mack shown as "their collector" and a Mugger, waits at 0.93 by the telephone pole (`stage.waiting`, both at one mark: stand them side by side there), lit (`due`) the turn before they come over.
- **Ways in** (the tell's place, `scene.tell.at`, and where a wave walks in from): the Jungle's far arch `{ x: 0.8, lift: 0.35 }` for both yard bulls; the Water Tower's yard office `{ x: 0.8, lift: 0.4 }` while beat 1's unmirrored plate shows it (after the reverse shot the tell is at the right edge, `at: null`); the warehouse door 0.87 inside the Gray Homburg (outside, the right edge); the morgue's coal hatch `{ x: 0.93, lift: 0.05 }`.
- **An enemy's Rewrite intent.** The Butler's second action, "Turns Down the Lamps: Advance 1 and Rewrite step 1 to 4 of lens", is an enemy intent with two parts: the meter's advance and a Rewrite of a step (`IntentView.parts` has the rewrite part an enemy chip has not carried before; the Scene's chip drew one). It is shown a turn ahead; when the search is already filled the Rewrite part does nothing (rule 45) and the advance still lands.
- **Cast names with no portrait** (`client/src/assets/cast.ts`, added): the lawyer's man, the road kid, the footman, the Alderman's driver, the gate bull, the yard boss, the Packard's driver, their collector. Each wears its enemy's own art.
- **A wave its flag can leave empty.** The Jungle's middle wave is a Goon only with *fire_unanswered*. Without the flag it brings no one: `ifCleared` already skips it, and `fightThrough` now does too (core `observe.ts`), so the fist lights once the second bull is in.
- **The client fixture `client-viaduct-filled`** now fills *Not a bull* against the Buzzard and the road kid; both flee and the first yard bull walks in at once, so the DONE stamp's line reads "When it fills, every Jungle Buzzard flees and every Pickpocket flees."

## game2-b3: the last twelve cases staged by hand (2026-12-04)

Batches B3 and B4 staged Twelve Dollars and a Watch, the School on Cable Street, Sorkin's Vault, the Roofs and the eight street cases (`content-noir/src/act1/cases.ts`, `spine.ts`, `street.ts`; tests in `content-noir/test/act1-b3-cases.test.ts`). Every Act 1 case is now staged by hand. Nothing in the client was redesigned; it compiles and its unit tests pass. What the screen must draw from the observation:

- **One enemy sent off by its cast name.** A step's on-fill may now name one enemy by its fixed cast (`{ op: "flee", target: { sel: "named", enemy: "pickpocket", cast: "Stanley Kowalczyk" } }`): *Talk Stanley out* sends off Stanley and leaves the other Pickpockets; *Watch the shells* sends off the shell man. The `flees` part of `onFillParts` still says `who: "pickpocket"` and `count: 1`; draw the figure walking off over the one whose `cast` the step's text names ("When it fills, Stanley Kowalczyk flees."), not every Pickpocket.
- **An elite who waits in the picture and speaks from there.** The Peacoat waits on the viaduct steps at `{ x: 0.76, lift: 0.2 }` (`stage.waiting`), says the opening line from there (`stage.line.who` is the enemy `peacoat`, not on the board), and walks down to the fight line on turn 2 (lit, `due`, on turn 1), or at once when the crowd is cleared.
- **A case that changes plate and district.** The School on Cable Street opens on `bg/district/flats` (Cable Street, the area steps at the left) and cuts to `bg/case/the_school_on_cable_street` when *Past the lookouts* fills; the lookouts on the fight line stay where they are. The Professor comes in by the cellar door, a way at 0.08 (`scene.tell.at` on turn 1), while the street plate shows; after the cut, by the right edge. His beat line ("Class, we have a visitor. Pockets, please.") is said only if he is on the board.
- **A boss who is not in the room at first.** Sorkin's Vault opens with three Debtors and a Sewer Rat and no Ragman; *The tickets* calls him (`onFillParts` has the `call` part, the door with his face), or a cleared room brings him. He waits out of sight (no `waits`), so he comes in from the right edge (down the loft ladder). The first beats' Read the debts text leaves out his swap until he is in the room ("When it fills, every Debtor flees."); once he is, it says it.
- **The reverse shot mid-case:** the Roofs' second beat (`mirror: true`, the chimneys to the left), and Coffee in the Jungle's second beat (the lean-tos and their bindles on Augie's side), where Old Tuesday leaves the picture (`stage.people` empty).
- **Mirrored from the start:** Rats in the Coal Cellar (the furnace and the chute's coal bin on Augie's side; check the plate for painted lettering before flipping: none seen at 900 px).
- **New people** (`content.people`): the drifter (a bystander in the Paddy Wagon, at 0.12 then 0.06; draw him with the Jungle Buzzard's idle at bystander scale until `person.drifter` is painted, as encounter v2 7 says), the driver (a bystander in the truck's cab at `{ x: 0.56, lift: 0.16 }`, then at the ladder at 0.14; `person.driver` is in `notes/art-topup-2.md`), the super and the motorman (voices with no figure).
- **Waiting figures:** the beat cop at the Shell Game's lamp post (0.07, left of Augie: he walks the whole stage to the right end of the row when he comes in) and the yard bull on the Ragman's Cart's warehouse wall (0.9).
- **Ways in:** the Paddy Wagon's back door `{ x: 0.76, lift: 0.1 }` (the wagon is painted at the right; its men climb down from it), the trolley's front door `{ x: 0.86, lift: 0.12 }`, the coal heap 0.62 and the chute `{ x: 0.08, lift: 0.1 }` in the coal cellar (the Scene's rats come up the chute; the last wave out of the heap).
- **A Scene that gives you a card.** Two Drunks' crowd: "A Round: adds a temporary Sneaky Pete to your hand" on odd turns (parts: the `card` part, as the Buzzard's Swig), and no Scene intent on even turns (`scene.intent` null). Draw it as the Buzzard's pour, on the Scene's chip.
- **A Scene swap to nothing.** When the coal chute is blocked, the Scene's shown rats turn into an action that does nothing (rule 139): `scene.intent` becomes null at once, mid-turn. The chute chip should go out, not show a dashed 0.
- **The Ragman's intents changed:** Call in a Debt also gains him 1 Grit, so with both Debtors standing it reads "Call in a Debt: no Debtors arrive and gains 1 Grit": the arrival part is 0 (dashed) and the Grit part lands. Open the Ledger says "up to 3 Debtors" and in Sorkin's Vault, with three standing, brings none.
- **Cast names with no portrait** (`client/src/assets/cast.ts`, added): the shell man, the muscle, the beat cop, the big one, the little one, the crowd's champion, the stoolie, the wagon cop, the wagon driver, the yard bull, the new man, the new man's partner, the jostler, the lifter, the motorman's friend. Each wears its enemy's own art. A line said by "the shell man" or "the big one" goes over that enemy (as Haller's does).
- **Fixtures:** the client's `client-peacoat` still opens with the two dips and brings the Peacoat down on its end of turn; it now walks from the steps. The preview test's positions moved: Cable Street's and the Roofs' together beats are their second beats.
- **A step's swaps are told for an enemy not yet in the room.** `StepView.onFill` and `onFillParts` now include rule 139's swaps for the enemies of a wave still to come, not only those on the board: Sorkin's Vault's *Read the debts* shows the Ragman's two swaps while he is still in the loft. Draw the swap glyph with his face even though no plate of his stands on the fight line.

## game2-check (2026-12-04)

The check of the game run changed two words the client's log replays (`protocol/src/narrate.ts`) and one rule's sentence; no client type changed. What the screen must know:
- **A wave can come in with nobody in it** (rule 55's cap reached, as the wine cellar's or the coal cellar's last wave when six rats stand; or a slot whose flag is unset, as the Jungle's Goon without *fire_unanswered*). The engine still sends `waveIn` and counts the wave as come, and no `arrived` follows. Draw nothing for it: no door, no tell glyph after the fact, no "more come in". The log now says nothing for it (it said "More come in." over an empty doorway, and the Jungle said "The room is cleared: more come in." twice).
- **A wave can come in and the case close in the same spend** (held symbols pre-loaded the next beat; the Jungle's bull, a boss's pickers). No observation ever shows that enemy: the arrival is only in the events (`arrived` with `def` and `cast`). If the screen animates it, it walks in and the case-closed card follows at once; the log names it by its kind ("Yard Bull 3 arrives"), never "enemy 3".
- **Held symbols placed during your turn.** A kill that fills a beat's Defeat step opens the next beat mid-turn, and the held tray empties onto it (`held` with `added < 0`, then `placed`), outside any spend block. The log says "Held: 3 on Out the rag chute (3)." (it said "Fill:"). Draw the tray's glyphs flying to the step as at a spend, not a Fill's wild.
- **Rule 29 now says what the engine did all along:** held symbols placed this turn as a beat opens do not stop the Floor; only this turn's symbols and wilds do. `spendLanding(...).floor` already follows the engine.
- **The tell is read before your end-of-turn spend.** A spend whose fill changes the board changes who comes, with no screen between: blocking the coal chute at the end of the turn of the tell stops the Scene's rat, so the wave brings 3 where the tell said 2; *Talk Stanley out* sends Stanley off, and a class wave that was capped (no tell) brings one Pickpocket. Until the design question is settled (`game2-check.md`), the END TURN preview should recompute the tell from the staged spend's landing where it can, or the tell's chip should show the wave's own count with its cap ("3, up to 6 standing") as summon intents already do.

## tune-rules: rulings 16 to 29 (2026-12-04)

The retuning's first step built the maintainer's rulings 16 to 29. The client compiles and its unit tests were not changed; what the screen must draw from the observation:
- **Held symbols only behind a Defeat (rule 28, ruling 16).** A spend made while the open beat still has a step that takes symbols holds nothing: what no open step takes is lost (`symbolsLost`), and the Floor can then fill in (rule 29). The held tray fills only while the open beat has only a Defeat left. `spendLanding` already follows the engine; the text game's "No open step takes symbols" line is unchanged.
- **A trigger that changes nothing sends no `triggered` event (ruling 20).** Hair of the Dog on a drink with no dead card, Breath Mints at Drunk 0, Swizzle Stick on an empty board: no flash, no log line. A trigger that only stores an effect for next turn (Marked Deck, Fountain Pen, Telephone Slug, Train of Thought) still flashes.
- **The tell names exactly who comes (rule 179, ruling 24).** `scene.tell.arrivals` is the wave's roster, fixed as the tell first shows; a fill after it changes only the waves that follow. New `scene.tell.upTo`: rule 55's cap when it can still cut who comes, else null; the text then reads "3 Sewer Rats come in, up to 6 Sewer Rats on the board". Draw the count and the cap on the tell's chip, as summon intents do. The game2-check ask above (recompute the tell from the staged spend) is no longer needed.
- **A wave can change the case as it comes in (ruling 27).** The trolley's car barn is now the motorman's friend's wave's own (`CaseDef.waves[i].onIn`): his tell and `ifCleared` say "1 Goon comes in; then Rewrite step 2 to 5 of key or book", and the `rewritten` event follows his `arrived`. The Scene shows no intent any more (`scene.intent` null). Draw the rewrite glyph on the tell's chip.
- **An elite's relic is a choice of two (ruling 23).** After an elite case the reward screen opens on `choice: "eliteRelic"` with two relic options before the card; `takeRelic` takes one. `Reward.tsx` heads every non-card choice "BOSS RELIC. TAKE ONE."; it should say "ELITE RELIC. TAKE ONE." for this one. The log says "Relic: X." as it is taken (no more "Relic, drawn at random (rule 100)").
- **Days off are earned (rule 109, ruling 22).** `board.offDutyNot` is the board's sentence for a day when no off-duty action may be taken though some are left (for example "No day off until you have followed a lead this act", "No day off two days running"), and `board.offDutyUsable` how many of those left the act still leaves room for. `Board.tsx`'s disabled reason should read `offDutyNot` where it now only knows "No off-duty days left in this act." and "A lead must be followed today."
- **The Drunk debuff's tooltip (ruling 26).** `drinking.tip` is its words, null with the debuff: "Each Attack card you draw as your turn starts has a 40% chance to miss, and each card a 20% chance that its symbols are dead. Cards you draw later in the turn come clean." Hover on the Drunk chip shows it.
- **The Ragman warned (ruling 18).** Sorkin's case passed by fighting now sets *ragman_warned*, so the Roofs will be met far more often (the boss's third form).

## tune-attrition: ordinary cases that can cost health (2026-12-05)

The retuning's second step changed Act 1's regulars and every ordinary case's people. No client type changed; the client's
unit tests were repaired where they pinned a number this changed (the S2 preview's -6 HP, a controls walk seed, a save walk
seed). What the screen must know:
- **Rule 185, word gets around.** As day 5 starts the run sets *word_out*, and as day 9 starts *ragman_paying* (a `flag`
  event in the day's block, before any lead goes cold). Every ordinary lead with people now reads both, so `LeadView.text`
  ends with the flag's sentence once it is set ("Word is out that a precinct man is asking after the Pruitt girl, and harder
  men are turning up."). Nothing new to draw on the board beyond the longer text; a morning that sets a flag could show it
  as the day starts (the log says "Flag set: *word_out*: ...").
- **Rooms hold more people later in the act.** From day 5 a case's first and last waves each hold one more enemy, and from
  day 9 a wave on turn 2 brings one more. Read with nothing killed, the largest rows are 7 in most cases and 8 or 9 where
  rats swarm (the coal cellar, Coffee in the Jungle, the wine cellar), against 4 to 6 before day 5. The fight line's three
  slots (0.62, 0.77, 0.92) need a layout for a row of up to 9 that keeps Augie's spot clear (lint 20 reads only the case
  before day 5).
- **Most cases now have a wave on turn 2 that is empty before day 9** (`CaseDef.waves[0]` with only a `ragman_paying`
  slot). Before day 9 it sends a `waveIn` with no `arrived` (game2-check's empty wave: draw nothing), shows no tell, and
  is passed over when the room is cleared. Wave indices in the cases that gained it moved up by one (coins in fixtures).
- **The Mugger's intent** is one action now, "Swing: 3 damage and gains 2 Grit" (the attack part, then a Grit part on
  himself); the number grows 2 a swing. Size Up is gone, so the client's pose map needs no entry for it.
- **No new art.** The calendar's people are existing enemies with no cast (they wear their own art and show as "Goon",
  "Pickpocket", ...); no cast name was added, so `client/src/assets/cast.ts` needs nothing.
