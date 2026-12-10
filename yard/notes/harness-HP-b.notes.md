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
