# screen-m3: the whole act on the screen (step 1)

Notes for this run. Append as I go; continue from here if it exists.

Goal: put all 27 Act 1 cases on the encounter screen, ending in a build the
owner can open and play, where what the screen shows is exactly what the rules
do and every case makes sense to the eye.

## Plan

1. Merge `hyperdraft-yard-design-64a80661` (docs), then `750a40dd` (yard-core2
   at the game check). Resolve both intents. Fixtures and client tests follow the
   cases as really staged; hand-made patches for unstaged cases go.
2. The check's client asks (core2-client-asks.md): empty wave draws nothing;
   an enemy arriving as the case closes named by kind; held symbols placed by a
   kill's open beat fly tray -> step, log says Held; END TURN plan and tell agree
   when a staged spend changes who a wave brings.
3. `faces` on a step (screen-core-asks item 7), observed; lint that a step's pose
   faces its subject; set for every step whose subject is on his left; client
   turns only with a manifest left-facing pose.
4. The check's table: Professor (School on Cable Street) and beat cop (Shell Game)
   ways in; Water Tower fence "0 of 3"; Debtors on the Mugger's art; the rest.
5. Shots of the first turn of all 27 at 1440x900 into shots/v2/m3/; fix what is
   plainly wrong.

## Log

- 2026-12-04: started. No notes file existed. Base of merge 0e907705; ours 77
  commits since, theirs 16.
- Merged `hyperdraft-yard-design-64a80661` (839637bf): docs only, BRIEF 5.5 and rulings 16 to 29, no conflict.
- Merging 750a40dd: three content conflicts, all where this branch had added `SceneDef.at` (screen T0) and theirs
  restaged the case. Kept theirs and put the room's spot back where the room still acts:
  - the Gray Homburg: now starts on the Narrows pier wall (mirrored) and cuts to the warehouse; `at` {0.6, lift 0.04}
    holds on both pictures (the pier wall's foot right of the door; under the crates on the back wall);
  - the Jungle: its Scene does nothing now (pattern null), so no spot; room-spots.test's list loses it;
  - the coal cellar: theirs has the Scene's rats come up the chute (a way {0.08, lift 0.1}) but no `at`, so its rats
    would have walked in from the right edge; `at` is the chute's mouth (one constant for the way and the room);
  - Pier Nine: their swap (4, then 5 once the cab door is open) with our `at` on the water.
  Core, protocol and the client auto-merged; typecheck clean at once (their narration reads `ifCleared.comes`, still
  there with our `cracked`).
- First `pnpm test` on the merge: 4 failures of 3108: room-spots (the Jungle), catalog (the drifter has no figure),
  band (the Ragman's Cart's two-way coat moved), plan.test (seed 10 turn 26: the new Twelve Dollars runs 26 turns,
  the Peacoat's 46x2 kills the player mid enemy turn, the Goons' chips never land; the forecast plays at UNHURT by
  design and the guard says THIS KILLS YOU; the test's premise "hp 999" is clamped by initialRun).
- Fixed and committed the merge (5af1eed3): full `pnpm test` 184 files, 3109 passed. Twelve Dollars' patch and
  `stagedGame` gone from reference.ts (every reference test passed on the real case: the elite example's script
  still runs); the drifter/driver stand as the Buzzard's/the Goon's idle (`FIGURE_STANDS_AS`, `personEntry`);
  a cast speaker's bubble over that one enemy; client-two-way refound (two Case Files, then a Snoop).

## Step 2: the check's asks of the client
- (a) An empty wave: the client already drew nothing for it (no tell: the engine's tell is null when the forecast
  brings no one; `encounterCues.waveIn` null). Held now by staging.test "draws nothing for a wave that comes in with
  nobody in it" (the cellar's six rats: no arrived, no new figure, no tell, no "come in"). The director no longer
  sets an entry spot from `waveIn.from` (each arrival's own `arrived.from` carries the way), so an empty wave leaves
  nothing for a later arrival.
- (b) An arrival in a closing spend: the store named an enemy no observation shows "Enemy 3" (plate tooltip, inspect,
  heart tag); `learnArrivals` names it from its event ("Yard Bull 3"). Test fails on the old store.
- (c) Held symbols: `held` was silent and the tray read the newest observation, so a kill's open beat filled the rings
  with nothing flying and the tray emptied at the press. The tray now reads the presented View (`m.pv.held`); fx tracks
  the tray (from the replay's first cue, before any `held` folds) and flies held symbols pool -> tray (added > 0) and
  tray -> pool -> step (added < 0, the `placed` after it carries them). Two tests, both fail on the old client.
- (d) The tell vs END TURN: core `TellView.upTo` (rule 55's cap when it can cut; the retuning's field name and meaning)
  and `EndTurnPlan.tell` (the told wave as the spend leaves it; the observation's tell is the plan's with no spend);
  TellChip draws the plan's tell with a spend staged, the count a bound ("≤3") only where something hidden acts first.
  protocol plan.test "says, at every legal spend, who the told wave brings" (random, coal cellar, wine cellar: told,
  changed by a spend and capped all met, no mismatch); client test: the chute blocked in the staged spend draws 3,
  nothing staged draws 2 with "up to 6" in its words. No engine rule changed.
- Full suite 185 files, 3115 passed.

## Step 3: a step's facing
- Core: `Facing`, `StepSubject` (a person, or a named thing at a spot), `CaseStepDef.faces`/`subject`; observed as
  `StepView.faces` and `stage.augie.faces`. Lint 20's facing clause (`facingFaults`): a step on a person (named, or
  declared) or a force step names its subject and faces it; a step worked with an enemy (`names`, Defeat-only) faces
  right. Its test catches a turned Calm her, a person named but not the subject, a force step pushing nothing, and a
  Defeat step facing left.
- Faces left (11): Calm her, Get her out, Ask Tuesday about him, The drifter's story, Get him clear, Down the stairs
  (boot at 0.12, the door off the left edge, as screen-fix2 proposed), Down the fire escape, Over the fence (reverse
  shot; its Defeat way is the gate bull's), Block the chute, Up the ladder, The bill of lading. Subjects, facing right:
  June's story, the driver's belt, the rail gate, the pigeon loft, the rag chute's hatch, Lottie's door, the window,
  the furnace, the cab door.
- Client: `leftFacing(pose)` reads the manifest's `characters.augie.poses` ("lips.left") and status.real; `drawnPose`
  turns him only then; sync-art copies the listed left files (no catalog row, so the art catalog test is untouched);
  the frozen finals list none, so nothing changes on screen today. facing.test proves both ways.

## Step 4: the check's table, the stage's lines
- The Professor: Cable Street's Flats plate mirrored (the brick front and its area steps at the right), the cellar door
  way at 0.9, behind the lookouts: he comes up behind his class, never across Augie. The step comment follows.
- The beat cop: the Shell Game's plate mirrored (no lettering: the shop sign is blank), his lamp post at the right end,
  `waits` 0.93; the crate with the shells then stands by the shell man.
- The Water Tower's "0 of 3": the engine is right (the fence's Defeat way is done; symbols spent for it are lost, not
  held: probed). The screen drew a way the step no longer needs; band.ts drops a settled two-way step's symbol way, so
  the tile is the ticked burst alone. band.test fails on the old band.
- Debtors on the Mugger's art as "a yard man": by design (story §10: the Debtor wears the Mugger's art; a yard man is
  one); with a face (June, Leon, Haller, Stanley) the plate wears the bust disc. Who a Debtor's faces are drawn from is
  content (`DEBTOR_FACES`); the first-turn fixture closes Night Court, as a run that reaches the Ragman has.
- Full suite 186 files, 3119 passed.

## Step 5: the 27 first turns (shots/v2/m3/)
- `{ firstTurn: id }` fixture (`firstTurnSession`: the engine's own run and encounter start, starter deck, full HP, a
  street case on day 2, Night Court closed so Debtors wear met faces) and `e2e/m3-cases.spec.ts` (each case: the
  observation's turn 1, Augie's probe pose and spot against the observation, the reverse shot, no console error;
  writes `stage.json` beside the 27 pictures). First run: 27 shots in 1.5 min, all checks pass.
- Looked at every picture. Plainly wrong, fixed:
  - Sorkin's Vault: two Debtors both "June Lacey" (core `castName` rolled each name alone): a name an enemy standing
    shows is not chosen again (rule 146's sentence, rules.json; test fails on the old engine). Augie's key pose at
    0.36 reached the first of three Debtors from 0.48: the vault door at 0.3.
  - Twelve Dollars: the Peacoat waited at {0.76, 0.2}, behind the second dip, his tell stacked on the dip's chip:
    now {0.9, 0.15}, the top of the lower flight by the tower, right of the row.
  - Sorkin Writes: Sorkin at 0.54 stood behind the Ragpicker: now 0.47, his desk's end beside the drawers.
  - Ninth Street: the waiting pair at 0.93 ran off the right edge: {0.9, lift 0.08}.
  - Tar Street: the fire's spot at lift 0.58 was behind the case band, its chip hung from the band by its tail:
    {0.3, lift 0.5}, on the burnt wall.
  - The Gray Homburg: the room's spot at 0.6 put its ring on the first rat: 0.52.
  - The coal cellar: Augie at 0.1 in the force pose ran off the left edge, the chute's tail ran through him: Block
    the chute at 0.15, the chute's mouth {0.04, lift 0.12}.
  - Pier Nine: the driver (the Goon stand-in) at {0.56, 0.16} stood tiny on Augie's hat, the water's chip on top:
    the driver is out of sight in the cab until its door is open, then at the open door {0.62, 0.04}; the water's
    spot {0.75, 0.38}, by the ship's hull.
- Second look at the reshoot: one more defect, Twelve Dollars' Peacoat line: the bubble over his head ran its tail
  straight down through his tell's door chip. Fixed in LineBubble: a chip row over a waiting speaker's head counts as
  his own chips (the bubble stands over them with its tail beside), feet further out are tried so a row wider than the
  head is not cut at its corner, and a tail through any chip row is costed. line-tail.test fails on the old code.
- The m3 spec also counts each first turn's words at rest (<= 30, the line apart) and photographs the eight
  restaged cases at 1280x720 and 1024x768.
- Browser runs (alone on 4831, the build with the frozen finals, 283 real): m3-cases (27 first turns at 1440, eight
  restaged at 1280 and 1024, word counts 25 to 30 at rest) 3/3; stage-v2, words, band and plan 72 of 73: plan.spec's
  "a Goon the staged spend brings in picks his move" had lost its moment (batch B2's Jungle brings a Yard Bull, fixed
  move, first; searched every Act 1 case over random play: no spend now brings a picking enemy). The scenario
  `client-jungle-goon` is gone; `v2-pick-arrival` (the Jungle with the Goon as the first cleared-room wave, a plan
  test over a real case like the crowd states) holds the floor tag, and reference.test holds it to its moment. Rerun:
  4/4.
- tools/art's own suite (not in `pnpm test`) has 7 failures that predate this run: the runner (an enemy since core2
  A1, before this branch's base) has no art job, height or brief.

## Finish
- `pnpm typecheck` 0; `pnpm test` 187 files, 3122 passed; `pnpm lint` 20/20; `pnpm wiki:check` all ok (184 rules,
  58 examples, 15,593 links); `pnpm client:build` with YARD_ART_OUT (283 real, 36 drawn). Under load (average 30 to 70)
  three tests timed out in one full run (players cli 5 s, upgrades R19 5 s, sim hidden 60 s) and passed alone.

## Left, and why
- Augie faces left nowhere on screen yet: eleven steps say `faces: "left"`, the frozen finals paint no left-facing
  pose; the client turns him the moment the manifest lists one (the art run is painting them).
- Big Sal waits with his legs over the desk's front, the landlady and Bridget stand in front of the bed and the
  barrels: the manifest has no occluders; the polygons are measured in screen-art-asks item 2.
- Her Room has no doorway at its left edge (Down the stairs boots out at 0.12 facing right until it and the
  left-facing boot are painted). Pier Nine's plate shows the truck on the quay, not in the water (art note).
- The Debtor wears the Mugger's art (story section 10); with a met face the plate shows the bust disc, without one he
  is "a yard man". Who a Debtor can be is content's `DEBTOR_FACES` (four names from three cases).
- Lint 20's spot clause measures Augie's idle reach (0.097 of the width); a wide pose (key, boot, force) reaches
  further, as the vault door showed. A per-pose reach needs the art's widths in the lint; spots were moved by eye.
- Sorkin at 0.47 and the Peacoat at 0.9 clear the first-turn rows; a row of four or more (from 0.48) can still stand
  over Sorkin late in his case.
