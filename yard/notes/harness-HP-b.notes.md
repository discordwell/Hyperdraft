# HP-B notes (progress log)

Unit: the shell's frame and the art check's scenes. Branch yard-hp-b. Scratch: yard-hp-scratch/b/.

## 2026-12-10 start
- Read worker.md, poteto SKILL.md, harness-HO.md, HO-check, HO-c; asks T6-video-bar, T6-scene-line, T6-cage-stays;
  late notes LN17 LN18 LN24 LN26 LN28; packet-gloss sections 2, 3, 8, 9, 11, 12; screens 1 and 4 at 2560.

## Plan (2026-12-10)
1. T6-video-bar. Rule: what a screen check reads (a number, a word at rest, a control, a caption over the fight, the
   window a stage or scene stands in) is the shell's part or declared to it; pure dress (a picture, a colour, a line,
   a shape, the end-turn's drawing) is the skin's and the client's. Shell gives: RunBar face/dress items/progress line,
   Caption(s), Frame (window) clipping the stage and holding a scene (intro screens, a game's `over` scene), the
   page's frame inks (ShellTokens.frame, optional). Facts walker reads `[data-dress]` and `[data-caption]`; new check
   screen.dress. Template views take an optional dress (viewsOf). Fixture: games/stub-frame, client
   packages/shell/test/frame/index.tsx; `?dress=over` the example past the line.
2. Two composed examples on the fixture (loud passes; over is stopped: a pressable dress item, a wordless end turn, a
   caption over an intent); gfx input spec reads both at 1024x768 and 1440x900.
3. T6-scene-line: kind `scene` (a folder named scenes; a screens folder reads its scenes sibling); part `scenes`:
   hues >= picked.scenes.hues (the style's own kept scenes' least), figure band <= accepted.scenes.edgeBandAt[w]
   (recordScreens on the accepted scenes: the first game's intro and act panels); no line -> undecided at the rule,
   fail at the gate (art.no-anchor). Plants art.busy-scene, art.scene-no-line. record.ts --scenes, --style-scenes.
4. Cage from above: words only.

## Measured (scratch measure/out.jsonl)
- First game's accepted scenes (final/B panel.intro.*, panel.a[123].* readable in the main checkout; 6 a1/a2 panels
  are LFS pointers there): figure band at 1024 0.052-0.222 (a3.office 0.222), at 2560 0.068-0.278; hues 1.76-5.60.
- Beast gloss kept scene the-Act-1-close: 4.48 hues @1024, 5.06 @2560; band 0.2462 @1024, 0.2303 @2560.
  Draft-2's: 2.65 hues, band 0.256/0.262. Draft-1's: 4.8 hues, band 0.195/0.228.
- Delve kept finals: panel.intro_meadow 2.47 hues band 0.044@1024; panel.the_door 2.73 hues 0.057@1024. No scenes folder.

## 2026-12-10 the frame (item 1, 2)
- Data shape in packages/shell/src/game.ts: DressItem {glyph, n, word, field?}, ProgressLine {word, parts}, BarDress
  {face?, items, progress?}, Caption {by, text}, Frame {window(box), radius}, GameClient.frame?, ShellTokens.frame?
  {page, line, mark, trough, caption}. page.ts: ATTR.dress/caption/frameWindow, DRESS_PARTS, CAPTION_WORDS = 12.
- Shell parts: RunBar dress/middle (a bar with neither is the old markup), DressMark, Progress, Face; Captions;
  FramePage/FrameLine/windowClip/SceneWindow (ui/Frame.tsx); App draws them only with game.frame; IntroPanel draws
  its screens in the window with a frame.
- Walker: ControlFact.said, PageRead.dress (part, words, kinds, pressable reasons), PageRead.captions (tokens, over).
- screen.dress (gate, T7 G2 G4 J1 F1 F6), row L61-dress (written by yard note in a scratch runs folder: pending then
  bound; only rows.json changed), plants dress-pressable, dress-uncounted, caption-over, unsaid-end-turn.
- Template: dress.tsx (Dress, DRESS = null), viewsOf(dress), layoutOf(box, enemies, framed). END TURN's drawing sits
  over its words (beside them it widened the column and UNDO covered the fifth card at 1024: screen.covered).
- Fixture games/stub-frame (client in its folder, typechecked by rule): gfx green, 33 frames; the screen checks pass on
  it (dress 725 parts, 130 captions; covered empty after the END TURN fix, to rerun). Browser spec dress.spec.ts: loud
  passes, ?dress=over fails pressable + unsaid + caption-over at 1024x768 and 1440x900 (shots gfx/out/dress/).
- Pixel proof: scratch digest/ renders every scripted frame's page at 1024x768, 1280x720, 1440x900 and every intro
  screen at off and light, base 75c425f2b (git archive into scratch, node_modules linked) against head: stub 117,
  stub-map 117 (21 map pages), bench 102, delve 162: 0 differ (art URLs normalised).

## 2026-12-10 scenes (item 3)
- batch.ts kind scene (folder scenes; a screens folder brings ../scenes unless `only`); rules.ts `scenes`: hues >=
  picked.scenes.hues, band <= accepted.scenes.edgeBandAt[width]; no reading -> fail (never unread). record.ts
  --scenes, --style-scenes. four-dollars.json: accepted.scenes and picked.scenes from the first game's 14 readable
  intro/act panels (6 are LFS pointers in the main checkout): band 22.21% @1024 .. 27.77% @2560; hues >= 1.76.
- art.screens reads scenes beside its screens (optional part: a game with none is not failed); plants busy-scene,
  scene-no-line; tools/art/check/scenes.test.ts 8 pass.
- Read only, on scratch copies of the live references: beast gloss/scenes the-Act-1-close 4.48 hues @1024 (floor 4.48
  = its own), band 24.6% @1024 over the carried 22.2% (fails), 23.0% @2560 under 27.8%; draft-1 passes; draft-2 fails
  (2.65 hues, 25.6%). Live references: fail, no reading. Delve: no scenes folder; its two kept panels read as scenes
  are bare pictures at 1672 wide, which no line holds (a scene is composed at the widths a game ships).
- Fixed on the way (my own): the no-game lint caught the fixture's id in dress.spec.ts' comment; intro.spec on the
  fixture failed: a caption's speaker and line must be their own runs (data-intro-by, story words).

## 2026-12-10 merge and the loops
- Merged origin/yard-trunk (fa5290f09): only rows.json met; kept the trunk's rows and appended L61-dress (JSON round
  trip, 14 lines added against the trunk's file); ledger check ok.
- Loops before the merge (scratch loops/): stub gfx 0, gfx:input 0; stub-map gfx 0; stub-frame failed on my own two
  (the no-game lint on a comment, intro.spec on the caption's runs), both fixed, to rerun.
- After the merge the second game's client throws rendering a fight of its own new pack (games/delve/client/table.tsx
  faceLine: an op its opLine does not know, T4 r3's pack ahead of its T6/T7 client): the digest fails the same at the
  trunk (base2) and here. Its loops are run on a copy of this branch before the merge (scratch pre/, its art from the
  graphics lane's checkout, read only). Digest after the merge: stub 117, stub-map 117, bench 102: 0 differ.

## 2026-12-10 finishing runs (scratch finish/), on the merged head fa5290f09+
- typecheck: 32 of 34 clean; games/delve/client and its tests fail with 4 errors, the same 4 at the trunk (base2):
  the delve pack's op union lost "follow" at T4 r3, its client still names it. At this branch before the merge (scratch
  pre/, 70eea8de7): 34 projects clean (33 at the base, and the frame fixture's client).
- ledger ok (260 rows, 76 checks, 134 plants); harness/test 363; brief 84; story 50 + 1 skipped; screen 215; intake
  103; shell 309 (then 313 with test/dress.test.tsx, 4).
- A stray `node loops/game.ts --game stub --dry-run | head` (no such flag) ran pnpm game's steps on 8 workers for about
  a minute; its two orphaned vitest runs were stopped by pid. Its story step failed under that load; the story suite
  alone passes.
- Then: art-tools 74; dryrun 31 (467 s); pnpm game four-dollars ok 377 s (fast 4,239, wiki 360), stub ok 387 s,
  stub-map ok 340 s; stub-frame gfx green (all frame-fact screen checks pass, covered empty), gfx:input 41; delve at
  the pre-merge copy: gfx green 52 frames, gfx:input 37 + 4 skipped; text digest the same; trace 101 items, 0 differ.
  tools/art/check without art 68 + 14 skipped; shell 313.
- Trunk merged again (146eefa1c): rows.json (trunk's 261 rows + L61-dress) and carry.json; ledger ok 262 rows; brief
  84, intake 103, screen 215 again.
- Done. Report: harness-HP-b.md.
