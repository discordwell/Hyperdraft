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
