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

## Built
- 1 intro keys: `src/app/keys.ts` routeKey + pageTakenBy (intro, drawer, over panel: no game key, no undo); unit
  test/keys.test.ts (3 of 4 fail with the guard out); browser plant gfx/input/layers.spec.ts presses a-z, 0-9, Enter and
  Ctrl+Z under the intro and the settings drawer: on the pre-fix stub build "e under the intro" fails, after: passes.
  Scratch repro after: Ctrl+Z and E under the intro and drawer change nothing. Commit 4a346bc03.
- 2 tip nested: Tips owns the hover (one wait at a time) and a stack of hovered anchors; leaving an inner re-arms the
  outer. test/tip.test.ts; gfx/input/tip.spec.ts fails on the old build ("back on You from Grit": null), passes after.
  Commit d79b80e79.
- 3 cover wrapper: liftOver skips an element that holds any card in reach. gfx/input/cover.spec.ts (a hand-made fan in
  overlapping wrappers + a 90% veil): before card 2 read 0; after every card > 0.9 and under the veil < 0.3. Stub
  fight-choice in wrappers: before null x4, after 1 x5; under the veil 0.097 x5. Commit 6b8949e72.
- 6 drag resize: drag.ts `refit` (card's new size, same grab share, pointer's new design point), read again in the
  frame after a resize. test/drag.test.ts; gfx/input/drag.spec.ts fails on the old build at 1920 (1.39 of the ghost
  off), passes after, and the drop still lays the card. Commit 4416dec60.
- 5 keyline walk: each outline copy is a sprite at the body's anchor and full scale (the return's stretch with it) or,
  while the mesh draws, a Mesh on the body's own mesh geometry; the drain masks `fig` (body and outline), since the
  harness showed the keyline standing whole as a dark silhouette while an inked figure drained. test/stage/keyline.test.ts
  (bounds within the body's +1.6 px over a strike, walk home and breath; the old code fails at the first frame; the
  drain test fails with the body-only mask). Stage harness frames (pw/keyline-before-after.png): before, a dark rim
  offset behind the head on the walk home and above it at rest; after, tight. Stray keyline px over 80 frames 4391 ->
  857 (the rest is the arm and e2 in the crop, by eye legit). Fall: pw/fall-after.png (silhouette left) vs
  fall-after2.png (drains). Commit 2e605dcf6.
- 7 off pace: timing.ts at off: attack, turn, defeat, pose, card, cut 0; hit, guard, heal, status readMs(n) =
  240 + 60 a digit past the first (a blocked hit reads its 0); arrive 240; no walk home (timeline.ts returnMs); a game's
  hold is its own and its cue table gets `at.level`; a still pop stands only for its cue. Stub, three plays and END TURN
  at Normal: off 3634 -> 1445 ms, light 4406 -> 4405, lively 4347 -> 4355. Commit (see log).
- 4 card text fill: Card.tsx TEXT_SIZES 16..11, `fitText` tries each size on the drawn box (glyphs sized 1.15em so they
  scale with it) and the window steps past 11; the words stand in the middle of their box ("safe center"). Measured
  (pw/fill-*-before*.txt, fill-*-after.txt; 1024/1280/1440 all scale 1): stub hand 12 -> 16 px (free 26 -> 24%, half
  above, half below), reward 13 -> 16; delve hand 12 -> 14-16 px, free 4-31% -> 0-15% (centered), reward 13 -> 16 px,
  free 31-37% -> 24-34% split. Smallest other text 14 (fight), 12 (delve reward note): the turn's numbers are no longer
  the smallest. Picture pw/fill-delve-1280.png. gfx/input/fill.spec.ts fails on the old stub build ("drawn at 12 px
  where the next size up fits too"), passes after.
- 8 shell words: rarity "Offered less often than most cards." / "Offered least often of all cards."; settings last
  heading "STOP FOR NOW" over "BACK TO THE TITLE"; Names on writes each card-face glyph's name under it (TextGlyph,
  data-label-of; fit key carries the setting). test/words.test.ts (3 fail on the old code). Delve scratch: corner tip,
  headings and Width/Tier/Wall/Stands/Hit/Seam under the face glyphs (pw/words-names-on.png).
- On the delve slice + this branch (scratch): cover, drag, fill, layers, tip specs all pass; on the pre-fix delve
  build drag (ghost size at 1024), fill (Drystone Wall 12 px), layers (Ctrl+Z under the intro), tip ("Block 4" lost
  after its inner "4 bluesilver ore") fail.
- 9 chassis text (commit 08ede4efb): core Words.health ("HP" absent), foeNumbers ("every" absent; "twins"),
  notesOnIntent (false absent), storyStarts ("when the first case closes" absent); Mechanic.standing and
  EncounterView.standing (absent unless a module states it); protocol text/narrate use them (foeName in names.ts; typed
  action names keep the number). The scaffold states health/twins/notesOnIntent for new games. Tests:
  protocol/test/chassis-words.test.ts, core/test/standing.test.ts. Delve scratch with its words adopted (one line in
  games/delve/content/index.ts) and the course's `standing` (one line): "Health 70/70", "health 20/20", Rise's note on
  turn 1, "arrives (health 20)", "The Great Tor: health 130/130", "Exhausted: 0. Standing: 1." with a Cairn on block 2
  (was "Exhausted: 1"). The story line itself is in packages/players/bin/session.ts (not mine): checker line.
- first game: text digest base (git archive of 767f176e6, own install, scratchpad/base) vs head running.
- Runs at 797a69e5f (before the trunk merge): first game text digest base (767f176e6 archive, own install) vs head:
  101 of 101 lines the same (1063010 skipped); trace 2 shards 100 played, 0 differ (513 s); pnpm game four-dollars
  --workers 2 first run: contract tests red (4) because the scaffold's new words moved the contract fixture's text ->
  scaffold reverted to CHASSIS_WORDS (797a69e5f); art check red on LFS pointers -> pulled the three accepted screens
  (screen_cleared, _office, _rooftop); second run ok 38/38 in 287.5 s. pnpm gfx --game stub green (24/24 plants);
  gfx:input 19/19 (seed 20 every kind); typecheck 27 clean; shell:test 42 files 252; shell:soak 3.
- Trunk moved to 0820ff2a4 (Her Mark 4a); merged (3d50ef90f), no conflict. New base digest (archive of 0820ff2a4).
- Two asks filed while I worked (T7 r3), both in the shell: T7-undo-said (store.undo announces "Taken back: <name>.",
  test/undo-said.test.ts, 4e58f8fe2) and T7-presence-walk (director.present leaves out a figure on its way to a new
  place, beyond a hair's shift; test/stage/presence.test.ts, eec73ee70).
- After the merge: text digest base 0820ff2a4 vs head 4e58f8fe2: 101/101 same (633 s); trace 101 played, 0 differ;
  pnpm game ok 38/38 (232.5 s); typecheck 27 clean; shell:test 43/253; shell:soak 3; gfx stub green (24/24 plants);
  gfx:input stub 19/19. presence measure on the stub (pw/presence.ts): e2's plate >40 px from its figure on the close-up
  23 frames (max 121) before, 1 after the director change, 0 after telling in the layout commit (a65bfc5c8).
- Slice + branch in scratch: delve's client tests 2 red (beats.test.tsx pins the old OFF pace); with delve's 3 lines
  (strike hold 0 at off; two expectations >= at off) client tests 172/172, pnpm gfx --game delve green, gfx:input 19/19.
- Report written: notes/harness-HH-b.md.
