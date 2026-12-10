# Her Mark 4b: the fix after the look (log)

Started 2026-12-10 at 4a67c182d. Task: fix the look's findings at their causes with regression tests, merge
origin/yard-trunk, rerun the loops, commit and push, then build the play build and swap it in.

## Progress

- [ ] read the look, the integrator's report, the docs needed
- [x] read the look, the integrator's report, WORDS.md, VOICE.md, ruling 15, the code each finding names
- [x] merged origin/yard-trunk first (da84da28b): two conflicts kept whole (observe.ts traits + moves; sim index
      deferrer + route-gain); trunk's side under the listed paths verified equal. Typecheck after the merge: red only in
      games/delve/client (table.tsx:931-937, op "follow" the trunk's own T4 r3 removed: the trunk's delve lane, standing)
- [x] F1 day 5: table act2 entry + content (act2/flags.ts) "...special police. One more man joins every case.";
      test acts-2-3 "day 5's mark says one more man..." (plant of the old line caught)
- [x] F9 Rosa's close: "That bookkeeper does the payroll for the city's new special police. They get double what
      strikebreakers get." (cracked and passed); table + story/act2.ts by hand (apply sees neither old nor new: the
      entries' old is the pre-words text; the census follows once rewritten)
- [x] F2 rule numbers: client encounter/why.ts plainWhy, used by HandCard cannotPlay, drag.ts, keys.ts; test
      encounter/why.test.ts (Section Four, card line, P, drop); plant caught
- [x] F3 the flash: store.onCue holds `closing` from the close beat's start to encounterStarted; test
      run/close-beat.test.ts (Act 2 day 10 Glass Plates -> Last Rally at normal speed, 50 ms frames); plant caught
- [x] F4 plaques: set-words "close/last_rally" gains «1889 · 1909 · 1929» on the close's three painted plaques
      (measured); table entry new:fight:the_last_rally:painted -> "1889 · 1909 · 1929" (rekey to move its key);
      test set-words "sets a year on each of the three plaques"
- [x] F8 floor papers: Office.tsx floorLaid (today's floor papers side by side, centred on their spots; Prop and
      PropOpens take the laid layout); test her-mark.test.ts "lays the papers under the door side by side"; plant caught
- [x] F5 strikers: spine.ts lift 0.2 -> 0.12 (on the floor a step back); look.ts Wading (WADE 0.5) for an upstage
      person above the drawn water; scene.ts wadeIn clips them at their waterline; look-layer draws the surface
      behind the figures. Looks (gfx --frames, 26 Sluice Gate turn-starts, port 4871): 0 failing; shots read
      waist-deep. Test stage/wading.test.ts (plant lift 0.2 caught). flood.test.ts's spot follows.
- NOTE a plant's sed changed strike_broken's line too; the census caught it (rekey listed it); restored. Verify plants
  with git diff.
- words: census, rekey --since HEAD --with fix/rekey-answers.json (HandCard.tsx:40, keys.ts:138:2), join --check ok.
  The plaques' string needs tools/words/client.ts's act-2 close regex to read it (census missed it).
- [x] committed ac968d501 (the seven findings, the table), bfa343980 (the wave note, the look's maintainer note),
      8120a2568 (Nell frosted at the glass, finding 7)
- The plaques' string has no letter, so the census does not read it (as the Numbers Man's 417); its entry keeps its
  new: key with the why saying where it is set.
- text digest sample re-recorded (behaviour digests equal; text moved by Rosa's close and day 5's line)
- 16:16 game:frames --workers 2 and trace --write --workers 2 running (content hash moved)
- Left, for the maintainer: F6 (walt_home's close has no crates: W13 does not say replace or add; one way is the art
  run keeping the crates in the Walt picture); Dunne's hat at the open wheel (W13 picture never built; a floating prop
  the stage has no kind for); the forced day's case file with one FOLLOW (base's, WORDS rule 8).
- 16:30 trace --write: 788 s, 101 items, every play the same, 100 digests moved with the content hash (1eb9ec5f4)
- game:frames: 1590 s, ok (0 needed items missing; 50 place frames)
- pnpm game (pre-HP head): 2 of 38 red: the guarded story check tests (:165 Dot's looks, :192 default 8, as at the
  integrator) and the harness marks.test.ts (the trunk's LN70; fixed on the trunk by 160771120, came with HP)
- pnpm gfx (pre-HP head): red on frames only, 21 pictures, the same 21 frame ids as the integrator's; facts 367 x 5,
  0 mismatches, 22 of 22 plants; drawn ok; unit tests ok (3 timed out under load, passed alone)
- plaques at 26 (set-words.spec asks 13.5 px at 1024; 21 gave about 11) 7dcc4cefc
- the trunk moved (HP, 87 commits): merged again b22711783, no conflict; content hash unchanged (20e4ff9a), frames
  still current; typecheck red only on games/delve/client (the trunk's)
- pnpm game (merged head): 2 of 38 red: the guarded story check tests (standing) and the screen check tests' registry
  hook timeout at load 50-60 (passes alone: 21 files, 215 tests)
- pushed b22711783. Running gfx:input and the trace check.
- pnpm gfx:input (merged head, port 4871): green in 649 s (249 passed, 1 skipped: verify-b's Room 9 seat, the base's);
  set-words.spec holds the plaques' years at 1024 and 1440
- pnpm gfx (merged head): red on frames only, the same 21 frame ids as before the HP merge and as the integrator's;
  facts 367 frames x 5 sizes, 0 mismatches, 22 of 22 plants; drawn ok; unit tests ok (stage.test.ts timed out under
  load, passed alone)
- trace check on the merged head: 101 items, 0 differ, identical (1472 s, most of it waiting on the worker lock)
- build: wiki:build 364 pages; client:build with B-frozen-words3 (739 keys: 666 real, 0 stand-ins, 73 drawn); copied
  to review/play-build-her-mark-acts.next, BUILT-FROM.txt written, swapped in with two renames (the folder did not
  exist: made empty, moved to fix/replaced-play-build-her-mark-acts). Content 20e4ff9a4bcb43f6. No server started.
