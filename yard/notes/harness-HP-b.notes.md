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
