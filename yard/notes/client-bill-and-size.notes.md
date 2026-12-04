# Client: the energy's "3/3", the big enemies' size, the picture's top, the drinking bill

Run: 2026-12-03. Paths: yard/packages/client/**, plus one additive observation field in core (observe.ts), its
protocol print and tests. Notes: this file. Another agent runs balance sims from packages/sim, content-noir and core in
this worktree: no game behaviour changes, nothing in sim or content.

## Expected behaviour (written before building)
- Turn 1 of a fresh encounter: the burst reads 3/3; after a 1-cost play 2/3. Both skins.
- Drunk 4 at the end of a turn: the screen says the next turn's bill is 2, with 40% and 50%, the observation's words.
- A Blurred card looks different from its neighbours at hand size without reading its text.
- Big Sal visibly looms over the detective (at least 1.15 of his height at 1440 and 1280), the Peacoat at least 1.3.

## Plan
1. core: `turnEnergy` on EncounterView (rule 13: economy.energy plus energyPerTurn statics), protocol prints
   "Energy 2/3", tests (core observe, protocol line). Wiki has no observation field list (checked: checks only).
2. Burst "3/3" in B (first number large, "/3" small at its foot) and in A's disc; dated owner comment.
3. Layout: per-enemy story heights and the case's tallest (core `enemiesOfCase`); a big head may rise into the lane,
   up to the lane's top; every figure shrinks as one (at most 12%) so the case's tallest nears its story size; the
   lane's bubbles are packed around the heads in it (a big enemy's bubble beside its head on its facing side, else the
   other side). The stage draws each figure at the layout's height (no ceiling in actors). Probe reports each figure's
   head box. Unit tests, stage probe e2e, verify-b e2e (three-line intent, Big Sal between Goons, the Peacoat's fight).
4. Picture top: check the cut is at most 12% of the picture and never the sides or floor; README bullet reworded.
5. Bill UI: Blurred mark + reason on hand cards; REELING notice over the hand; MISS on the stage when it happens;
   next bill line (bill.next.text) by the glasses and on END TURN's line; glasses row free vs billed by bill.free;
   drop "DRINK: N FEWER SPENDS" and drunkStays. Client marks for blur / reeling / miss derived from core's events and
   the observations. Fixtures in hooks/scenarios.ts; unit tests; e2e at three sizes.
6. Shots: skins.spec rerun; new screens for the bill states and the two big fights.

## Log
- 53ca05e5 core `energyPerTurn` (rule 13: economy 3 + energyPerTurn statics, max 0) on EncounterView; protocol prints
  "Energy 2/3"; truth test protocol/test/truth/turn-energy.test.ts compares it with the energy the engine sets at the
  next turn start over 150 random encounters with random relics (Gin Mill kind and Thermos hit), plus Gin Mill by hand.
  Wiki: no observation field list (checks only), nothing to add. Core change is observe.ts only.
- 18d207d6 burst "3/3": `energyFigures` (energy large at -0.1/-0.05 of the box, "/3" at +0.18/+0.15, smaller for two
  digits); B's starburst and A's disc; legible 0/3 .. 15/3 and 10/10 at 92/74/66 px (sheet checked in the dev page).
- Big enemies (52b11f72). Room under the case band (lane top to feet) is 402 px at 1440, 350 at 1280, 319 at 1024:
  1.19 / 1.2 / 1.32 of the ruling's Augie. So: a big head may rise to the lane's top; in a case that can bring a
  taller enemy (core enemiesOfCase) every figure shrinks as one, at most an eighth (BIG_SHRINK 0.875). Reached
  (probe): Big Sal 1.2 at all three sizes; the Peacoat 1.349 (1440), 1.326 (1280), 1.498 (1024). Picture cut 9.2% /
  12.00% (MAX_TOP_CUT caps it; 1280 asked for 12.04%, plates give up 0.3 px).
  Bubbles: `laneBubbles` packs the lane from the Scene plaque's right (plaque moves to Augie's side of its gap when a
  head is in the lane) to W-8 round head blocks (HEAD box ahead 0.09h, behind 0.14h, measured on B's finals);
  normal bubbles slide keeping 10% over their feet; tails point at each enemy (down, or sideways at a big face).
  Idle bubbles now fit their words like intents. Big Sal can never stand between Goons in content (arrivals append),
  so FixtureSpec `order` reorders the row for the e2e. Scenario `client-peacoat`. Probe figures carry `head`.
  e2e stage + verify-b on port 4791: 30 passed.
- Bill (517e172c). Core emits no Blur/Reeling/miss events, so `Mark` cues (timeline/cue.ts): session/marks.ts reads
  them from (before obs, action, after obs); the timeline lays a Blur after its card's draw into the hand in
  turnStart, Reeling at turnStart's end, a miss after the card's move to resolving. Tables: encounterMarkCues (stamps
  BLURRED / REELING / MISS), stageMarkCues (null), markSounds (pen.scratch, status.shaken, card.flick); run has no cue
  consumer so no table. Screen: glasses split at bill.free (billed in --hot); the next bill sentence on Augie's plate
  under NEXT TURN (layout counts wrapped lines: NEXT_TURN_FONT 12, 0.52 em per glyph); END TURN line "· BILL n";
  receipt BILL row; drink preview "DRUNK 2 → 4 · NEXT TURN: BILL 2" from the sampled result; Blurred card: picture
  blurred + ink smear + ink stamp with rule 167's words under the relics in force; Attack cards while Reeling: hot
  "REELING · THIS MISSES" stamp; REELING badge on Augie's plate. Removed "DRINK: N FEWER SPENDS", drunkStays line,
  "CLOSED BY THIS DRINK" (now "...THIS CARD": Under the Table still closes a slot). Scenarios client-bill-iron-liver
  and client-bill-rosas-tab (bill-paid's night with the relic). e2e/bill.spec.ts 9 passed on 4791.
- 5e4351ef: the drink preview ("→ 4 · NEXT BILL 2") moved onto the glasses' row: as its own row it cut the clip's
  THEN row (seen in the 1440 skins shot).
- Gates: pnpm typecheck clean; pnpm lint 20/20; pnpm wiki:check all ok (55 examples, 160 of 174 rules). pnpm test
  under load 165: 2653 passed, 5 timed out at 5000 ms (act1-leads, upgrades, players cli, fork-meter, client replay);
  each file rerun alone passed (176, 110, 3, 7, 2). Full e2e on 4791: see below.
- Final. Full `YARD_E2E_PORT=4791 pnpm client:e2e` (build included) at fc356e15's tree less the export trim: 103 of
  103 passed in 30.1 min; acceptance 233 pass, 0 fail, 70 to look at; act1's cue census whole. `pnpm test` at head
  (load 11): 137 files, 2658 tests, all passed. typecheck, lint (20), wiki:check clean at head. Shots in
  packages/client/shots/skin-b/ (B and A at 1440 and 1024; B at 1280 for the bill and the big fights).
- Left for others: core's `drunkStays` is now read by nobody (core may drop it; additive-only here); SPEC §4.2's field
  table has no rows for `energyPerTurn` or `bill`; engine/turn.ts and observe.ts each say rule 13's sum (a truth test
  holds them together; one helper once the sim runs allow a core edit).
