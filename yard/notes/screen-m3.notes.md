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
