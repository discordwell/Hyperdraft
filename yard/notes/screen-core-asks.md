# What the screen asks of the core

Written by the screen's builders (audit 5.3) for the run that owns `packages/core` and the content. Each entry says what the screen draws, why the observation cannot give it today, and what would. The screen is built against fixtures meanwhile and draws nothing it cannot read.

## 1. The rival's meter: who advances it, and its result as data (2026-12-04, screen C0)

**Draws.** `design-v2/ui-v2-additions.md` section 3: at the band's end, the face of the enemy who advances the meter, its boxes, and a glyph for what a full meter does (`additions/c-rival-meter-1440x900.webp`).

**Today.** `EncounterView.meter` is `{ name, result, filled, size }`. Sorkin Writes Everything Down observes `{ name: "The runner reaches the Ragman", result: "Set *ragman_warned*", filled: 0, size: 3 }`. Nothing says which enemy advances it (the content's `rival.advancedBy`), and `result` is a sentence built from a flag id, which the screen would have to parse to pick a glyph, and which is not words a player reads.

**Asked.**
- `meter.by: EnemyId[]`, the content's `advancedBy`, for the face.
- `meter.resultParts: PartView[]`, the result as parts (`flag`, `rewrite`, ...), for the glyph, as `StepView.onFillParts` does for an on-fill.
- A player's words for a flag-only result in the tooltip ("the Ragman is warned"), from the content, in place of "Set *ragman_warned*".

## 2. Intents after a staged spend (2026-12-04, screen C1)

**Draws.** An intent's chips over each head: the number that lands if you end your turn now (ui-v2 D21, audit 5.6 item 7).

**Today.** `IntentView.parts` reads the end of turn with nothing spent. A staged spend whose on-fill acts before the enemy turn changes what lands: the Ledger Cage's *Read the debts* sends every Debtor out and swaps the Ragman's move, so with it staged the Debtor's fist 3 will not land. The heart tag follows the staged spend already (the client's spend preview, the core's step on a public sample), so the tag and the chips can disagree while such a spend is staged. With nothing staged they agree (client test/encounter/truth.test.ts, at every end of turn of five played runs).

**Asked.** `spendLanding` (or a sibling) to return, for the staged spend, each actor's intent parts as they would land after it (or null for an actor that will be gone), so the chips can follow the plan as the tag does. Until then the client draws the observation's intents.

## 3. The optional step's reward as data (2026-12-04, screen C2)

**Draws.** The optional step is a dashed tile with its symbols and pips, and after it the reward as a glyph and a number (ui-v2 D9, mock `r-rain`: the coin and "+10").

**Today.** `OptionalStepView.reward` is a sentence ("gain 10 gold", "sets *cufflink*"), and its `onFillParts` is empty: the reward is not a part. The screen would have to parse the sentence to pick the coin or the clue and read the 10, so the tile draws no reward and its tooltip carries the sentence (in a player's words, the flag's meaning in place of its id).

**Asked.** `OptionalStepView.rewardParts: PartView[]` (a `reward` part with its `RewardGrant`, a `flag` part), the reward as it would be paid if the step filled now, so the tile can draw the coin and "+10" or the clue.

## 4. Where in the picture a way in and the room's hazard are (2026-12-04, screen C3)

**Draws.** ui-v2 D12: a wave that comes in by a way in (the room's window, the cellar's drain) stands its figures at the way, "darkened to a fifth of their value with a thin yellow rim, clipped to the window or doorway", while its tell shows. ui-v2's element table: room chips (the fire, the cold water, the drain's trickle) "where the hazard is", in the picture. And the drain's rats coming up out of the drain.

**Today.** `Place.ways` gives each way its `at` (a spot), and a tell stands there (`scene.tell.at`), so the screen draws the tell's door chip at the way, over the heads of who would stand there. Nothing says what part of the picture is the window's glass or the doorway, so the figures cannot stand in it without the client guessing a shape; the screen draws no figures at a way in (a wave's waiting figures, `stage.waiting`, are drawn). Nothing says where the Scene's actions happen, so its chips stand in the lane between Augie and the enemies, as before. A Scene's `arrived` events carry no `from` (only `waveIn` does), so the drain's trickle walks in from the right edge.

**Asked.**
- `Way.clip: [x, y][]`, the way's opening as a polygon in shares of the plate, so the figures of a wave due by it stand in it, clipped.
- Where the Scene acts: `SceneDef.at: Mark` (or per action), observed as `scene.at`, so the room's chips stand on the hazard.
- `arrived.from: Mark | null` for an arrival that is no wave's (the Scene's pick), so the trickle comes up the drain.

## 5. Not core: the plates' occluders (2026-12-04, screen C3, for the art run)

The client draws a background's occluders when the finals' manifest gives them: `backgrounds[key].occluders`, a list of polygons, each a list of `[x, y]` shares of the unmirrored plate (`shared/assets/catalog.ts` `ArtManifest.occluders`; drawn over every figure upstage of the fight line and under every fighter, flipped with a reverse shot). The manifest has none yet, so Big Sal, waiting, stands in front of his desk, and the landlady and Bridget stand in front of the bed and the barrels. Wanted: the desk of `bg/case/big_sals_back_office`, the bed of `bg/case/somebodys_been_in_her_room`, the barrels of `bg/case/wine_cellar` (audit 5.5's cuts).

## 6. Not asks, noted

- The reference fixtures (`packages/client/src/shared/hooks/reference.ts`) laid encounter v2 section 6's staging over four Act 1 cases still in A4's mechanical conversion. Every case is staged by hand now (batches B1 to B4), so the last patch (Twelve Dollars) went in screen M3 (2026-12-04) and every fixture reads the case as content stages it; only the two crowded pictures (`v2-crowd`, `v2-crowd5`) lay a geometry test over a real case.
- Drinking's third design (`drunk {count, next: {miss, dead}, refuses}`, ui-v2 7.6) is not in the observation yet; the symbol table carries its words (`drunk`, `miss`, `dead`, `refused`) for when it is.

## Answered (screen T0, 2026-12-04)

The maintainer's rulings on items 1 to 4, and what was built (core, content and client, notes/screen-t0.notes.md):

- **Item 1, yes.** `EncounterView.meter` is a `MeterView`: `by` (the rival's `advancedBy`), `resultParts` (the result as parts), and a flag part carries what the flag means in a player's words (`PartView` `flag.meaning`, the content's `FlagDef.meaning`), so no reader parses "Set *ragman_warned*". The band draws the face and the end glyph.
- **Item 2, yes.** One call, `endTurnPlan` (`core/src/plan.ts`): each actor's move as it lands after the staged spend (an arrival among them), none for one gone or a case that closes first, the total past Block, and named unknowns. `spendLanding` is folded into it. The observation's intents and `incoming` are the same plan with no spend.
- **Item 3, yes.** `OptionalStepView.rewardParts`. The band draws the coin and "+10", the clue, the heart.
- **Item 4, partly yes.** `SceneDef.at` (where the room itself acts), observed as `scene.at`, filled for every room that hurts you or brings someone in (the cellar's drain, Pier Nine's water, Tar Street's fire, the coal heap, the Gray Homburg's crates, the Jungle's shacks); `arrived.from` on every arrival (its wave's spot or way, the room's spot for one the Scene brings, null for the right edge). The way's opening as a polygon is a fact of the picture, not of the rules: it is asked of the art's manifest (`notes/screen-art-asks.md` item 1), and the client draws no figure at a way until it has the shape.

## 7. A step's facing, and two steps staged where the picture has nothing (2026-12-04, screen fix 2, for screen look 2's defect 5)

**Draws.** ui-v2 D14: "He stands at the spot of the step he last put symbols on, in that step's authored pose, facing its subject." The owner (BRIEF 5.4): the characters "change their positions relative to what they're doing ... it should still make sense".

**Today.** `StepStaging` is `{ at, pose }`: a spot and a pose, no facing. Every Augie pose is painted facing right and nothing is mirrored (the maintainer's ruling, 2026-12-03: style B's light comes from the upper left), so Augie always faces right. Two steps show the gap (screen look 2, defect 5; shots `packages/client/shots/v2/look2/k-t1-00.png`, `h-t2-00.png`):
- The wine cellar's *Calm her* (`act1/wine-cellar.ts`: `at: 0.15, pose: "lips"`) stands Augie at 0.15 talking to the rats, with Bridget (`people: [bridget(0.07)]`, her figure painted facing right) behind his back. Mock 2 (`art-runs/yard-noir/review/ui-v2/final/2-cellar-turn-1-1440x900.png`) turned him to her by mirroring him, which the ruling forbids.
- Somebody's Been in Her Room's *Down the stairs* (`act1/spine.ts`: `at: 0.12, pose: "force"`) stands Augie at the left edge shouldering the bed frame: the plate paints no stairs and no door (`bg/case/somebodys_been_in_her_room`, measured: the room's left edge is wallpaper over the wainscot, the bed from 0.17), and the force pose pushes into the room, away from where he is going.

**Asked.**
- `StepStaging.faces?: "left" | "right"` (right when left out), observed on `StepView` and `stage.augie` (`{ at, pose, faces }`), so the screen draws a pose painted facing left (`screen-art-asks.md` item 4) where the step's subject stands at his left. Nothing is mirrored. The client draws `faces: "left"` with the left-facing pose when the art has it, and facing right as now when it does not.
- *Calm her*: `faces: "left"`, at 0.15 as now (Bridget at 0.07, facing right, so the two face each other).
- *Down the stairs*: at the doorway at the left edge once the plate has one (`screen-art-asks.md` item 4: x 0 to about 0.1), `at: 0.06`, `pose: "boot"` (stepping out onto the stair head), `faces: "left"`. Until the doorway is painted, a pose at 0.12 that pushes into nothing (`force`) is the one thing to change: `pose: "boot"` facing right there still reads as standing at the room's edge rather than charging the bed.
- A lint for the content (beside lint 20): a step whose subject is a person stands its spot on the side the pose faces (the person to its right for a right-facing pose), and a `force` step's spot has an object at its pushing side in the plate (the content names it, as `Place.ways` names a way).

The screen draws nothing of this until the field and the art land: a facing it does not have would be a guess.

## Answered (screen M3, 2026-12-04)

- **Item 7, built.** `CaseStepDef.faces` (right when left out) and `CaseStepDef.subject` (a person of the picture, or
  a thing the plate paints, named, at its spot), observed as `StepView.faces` and `stage.augie.faces`. Lint 20's facing
  clause (`content-noir/test/encounter-lints.ts facingFaults`): a step worked on a person (by name or otherwise) or a
  force step names its subject and faces it; a step worked with an enemy faces right. Every Act 1 step whose subject is
  on his left faces left: *Calm her* and *Get her out* (Bridget), *Ask Tuesday about him*, *The drifter's story* and
  *Get him clear*, *Down the stairs* (the door off the left edge), *Down the fire escape*, *Over the fence* (the
  reverse shot), *Block the chute*, *Up the ladder*, *The bill of lading* (the crate of mirrors). *Down the stairs* is
  boot at 0.12, as item 7 proposed, until the doorway is painted. The client turns him only where the manifest lists
  the pose painted facing left; the frozen finals (B-frozen-1205) list none, so he is drawn as before.

## 8. Built in the screen branch, for the merge (2026-12-05, screen fix 3)

Not asks: what screen fix 3 changed in `packages/core` and the content, so the retuning run's merge knows. No number changed anywhere.
- `core/src/engine/staging.ts openNextBeat`: after a step fills, if the beat goes on with only Defeat steps left and Augie is not at one, he works the first of them (`stepWorked`), so a boss's or an elite's Defeat spot and pose are drawn (screen look 3, defect 4). Test: `protocol/test/truth/stage.test.ts`.
- Content staging only (spots, poses, subjects, a person's spot): Night Court's *Out before the lawyer*, Pier Nine's *Up the ladder* and its driver, Tar Street's *Out the window*, the Paddy Wagon's drifter and both its steps (screen look 3, defect 7); `act1-b2` and `act1-b3` tests follow them.
- Left for the retuning run, as its rulings say: ruling 27 (the car barn tied to the motorman's friend boarding, not the Scene's third turn). The screen now draws the car barn's Rewrite as "+1" on its chip and on the step's tile, whichever turn it comes on.

## 9. The run's numbers after relics, on the board (2026-12-05, screen fix 5, for screen look 5's defect 2)

**Draws.** The board says what its choices give with the relics owned. Study's count is now the engine's own Study step on a copy (`Session.previewStudy`), exact. Two numbers have no such step: the card reward's size (`economyValue(..., "offerSize")`: the Pawnbroker's Loupe +1, the Retainer -1) and the act's days off (`economyValue(..., "offDutyPerAct")`: Late Hours -1).

**Today.** The client stopped guessing them: the lead's gift tooltip says "Pick a card" (it said "Pick one of three", the base economy's), and the days-off pips draw only those left (they drew the base 4, the used ones hollow).

**Asked (optional).** `BoardView.offerSize` and `BoardView.offDutyPerAct`, each `economyValue` for the run, so the gift can say "one of N" and the pips can show the act's used days off again. Nothing is wrong without them.
