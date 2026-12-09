# Harness HH-B notes

Branch `yard-hh-b`, cut from the trunk at `767f176e6`. Owns yard/packages/shell, yard/harness/scaffold,
yard/packages/core, yard/packages/protocol.

## Progress
- start: read HG report, HG check and its notes, my nine asks in the live run's asks.jsonl.
- tools: scratch Playwright scripts in the session scratchpad `pw/` (h.ts serves a build on 4911 and opens Chromium);
  stub built by `node packages/shell/bin/build.ts --game stub`. Scratch delve: worktree `scratchpad/delve`, local
  branch hhb/delve-scratch = yard/delve/T7 (bee566043) + origin/yard-trunk (767f176e6), own pnpm install, art LFS
  pointers; stage harness built to scratch with a scratch vite config (stage-harness.vite.mjs).

## Reproduced before any change (browser)
1. intro keys (stub, frame fight, a card played, frame tag intro): Ctrl+Z under the intro undid (rev 1->2), E under the
   intro ended the turn (2->3); under the deck drawer Ctrl+Z undid (4->5); E under the drawer did nothing.
2. tip nested (stub, fight-statuses, motion off): plate "You" open; status chip "Grit" open; back on the plate: none.
3. cover wrapper (stub, fight-choice): cards wrapped in wrappers reaching 60% of a card over the card before: cards 2-5
   read `shown` null (their own wrapper lifted for the card before, so they vanish from the bare photograph); with a 90%
   veil over the fan, only card 1 reads hidden (0.097), the other four null.
4. card text fill: stub hand 12 px, 26% of the face blank under its words, every size (1024/1280/1440, scale 1); stub
   reward 13 px, 23-36%; smallest other text 14 px. Delve (scratch build, trunk merged): hand 12 px, blank 4-25% at
   1024, reward 13 px, 30-36%; smallest other text 14 (fight) / 12 (reward note). Files pw/fill-*-before.txt.
5. keyline walk: the stub's figures are stand-ins (one drawing), no double. Stage harness (a duelist with a drawing per
   pose, the skin's keyline): the keyline's ink stands more than 3 px from any of the body's ink on up to 450 px a
   frame during the strike and walk home, and 100-150 px a frame in the idle breath after (the copies are plain
   sprites: they do not follow the mesh's breath or the return's stretch). Frames pw/swalk/before-*.png.
6. drag resize (stub fight, motion off): held at 0.31,0.40 of the ghost at 1440x900; after a resize to 1920x1080 the
   pointer is at -0.83,-0.21 of the ghost (about 130 px off it). The stub's cards keep their size at 1024, so the
   size half shows on delve only.
7. off pace (stub fight, three plays and END TURN, Normal): off 3634 ms, light 4406, lively 4347.
8. shell words (stub and delve): rarity tip "A small corner and a diamond. Rarer than a common."; settings headings
   end "ELSEWHERE"; Names on: delve's card-face glyphs (width, tier, wall, stands) have no name, chips do.
9. chassis text (delve text game, seed 15): "HP 70/70" and "HP 20/20" beside "(20 health)" and "10 health";
   "intends Howl: gains 2 Rise" on turn 1, Rise's note only from turn 2; "Exhausted: 0". The story line is in
   packages/players/bin/session.ts (not mine).
