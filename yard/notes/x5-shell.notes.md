# X5 shell study: notes

Read-only study of `yard/packages/client` and the loops that drive it, for unit X5 (BUILD.md wave 4). The plan is
`yard/notes/x5-shell-plan.md`. Trunk head at the start: 8fe59168. Nothing in the trunk was changed but these two files.

## Progress

- Read: poteto-mode's worker.md and SKILL.md; BUILD.md's X5, X4 and HA2 rows; DESIGN 6.1, 6.3, 6.7, 7.1, 7.4, 7.5,
  8.1; `yard/notes/harness-HA2.md`'s look ahead (T7: six screen checks "examined 0"); BRIEF 5.18 and 5.19; the delve
  synthesis (sections 5, 6, 8, 9) and the style packet (sections 1 to 3, 6 to 8, in the graphics lane); the story
  rewrite's build order (`docs/yard/noir/story-v3/BUILD.md` at 921ece83, units N1, N2, S3).
- Census done by a script (below), sorted by hand into three piles.
- Prototype done: a game's client folder outside `packages/` typechecks and builds (below).
- In-flight branches read: what each touches in the client (below).
- Plan written.

## How the census was made

Two scripts, kept here so a reviewer can run them again (they were run from the scratchpad; they write nothing).

1. `census.mjs <yard dir>` lists every tracked file of `packages/client`, the five loops (`gfx`, `gfx-input`,
   `frames`, `resize`, `facts`) and `harness/checks/screen/**`, strips comments, and records the code lines that match
   three families of words:
   - **N, names the first game:** `@yard/content-noir`, noir, Augie, Fence, Drunk, drink, Hunch, Grit, Study, Room 9,
     casebook, Harrow, district, city, office, wine, pulp, scry, symbol/Sym, spend, window, case*, lead*, notebook,
     margin, wave/waiting, way/WayChips, teeth, tell, scene, prologue, painting/plate, habit, pose, cast, ink, rain, lamp.
   - **F, assumes its fight's turn:** energy, end turn, hand, discard, exhaust, draw pile, aim, staged/staging.
   - **R, assumes its run layer:** day/days/dayOff, offDuty, board, hub, follow, walkBeat, calendar, act card, intro.
   A `case "x":` of a switch is read without its keyword. The families over-match on purpose (pose, plate, scene and
   ink are stage words the first game coined); the pile is the reader's call, the lines are the evidence.
2. `classify.mjs census.tsv` sorts each row by path rules and named exceptions into **shell**, **mixed** or **game**.
   Rules: a named list of shell files, a named list of mixed files, and every other file under the client's folders is
   the first game's.

The regex missed four mixed files' lines, added by hand: `harness/checks/screen/facts.ts:54` (`CLIENT_GAME =
"four-dollars"`) and `:73` (the blind verdict); `harness/checks/screen/resize-sweep.check.ts:11,19`; and
`harness/checks/screen/words.ts:28` (`isFight` reads `engine.view === "encounter"`). `encounter/LabelLayer.tsx` shows
no hit: it is shell code living in the fight's folder, and moves to the shell.

## Totals

| Area | Shell files/lines | Mixed files/lines | First game's files/lines |
|---|---|---|---|
| `src` | 43 / 2,479 | 56 / 16,249 | 104 / 17,771 |
| `test` | 10 / 755 | 38 / 4,629 | 45 / 6,216 |
| `gfx` | 13 / 1,141 | 7 / 898 | 26 / 5,303 |
| `e2e` | 4 / 155 | 0 | 9 / 1,553 |
| `scripts`, `tools/audio` | 5 / 533 | 4 / 678 | 2 / 437 |
| root files | 4 / 134 | 3 / 389 | 0 |
| loops (5 files) | 2 / 117 | 3 / 1,119 | 0 |
| `harness/checks/screen` | 10 / 690 | 5 / 589 | 0 |
| **All** | **91 / 6,004** | **116 / 24,551** | **186 / 31,280** |

393 files, 61,835 lines. Inside the 116 mixed files, about 2,370 code lines name the first game, assume its turn or
assume its run layer (a line counted once, whatever its families). The largest: `stage/director.ts` (2,135 lines,
about 182 naming it), `shared/app/store.ts` (1,144, about 156), `shared/hooks/checks.ts` (932, about 150),
`test/stage/motion.test.ts` (1,148, about 188), `stage/app.ts` (630, about 82).

BUILD.md's row says 184 client files, 105 naming a noir word. That count was `grep -l` of fourteen words over `src`
at an older head; `src` now holds 203 files.

## Who imports the first game, by import

- `@yard/content-noir` is imported by 32 files under `src` (main.tsx, store.ts, session.ts, journal.ts, test-hooks.ts,
  fixtures.ts, reference.ts, keywords.ts, draw/hub.ts, the hub's eight files, CaseCard, Fence, LeadCard, Rest, Title,
  Drawers, the stage's dev harness), by 13 gfx files, 2 e2e files, 3 scripts and 55 test files.
- Shell-area files that import a game area today: `shared/app/App.tsx` (20 imports of run/ and encounter/),
  `shared/ui/RunBar.tsx` (run/variant.ts, which is shell), `shared/hooks/{fixtures,reference}.ts` (run/teach/guided.ts),
  `shared/hooks/gallery.tsx` (run/LeadCard.tsx), `stage/StageCanvas.tsx` (encounter/intent.ts, which is shell),
  `stage/harness/harness.tsx` (encounter/model.ts).
- Counted over the piles (`imports.mjs`, scratchpad): shell and mixed files under `src` import the first game 134
  times, in 38 files: an import of `@yard/content-noir`, or a relative import of a file in the first game's pile. This
  is the allowlist X5.0's lint starts from.
- `packages/wiki/src/game.ts` imports four client files: `assets/cast.ts`, `shared/assets/catalog.ts`,
  `shared/theme/symbols.ts`, `stage/figure-shade.ts`.

## The prototype: a game's client folder outside `packages/`

pnpm here does not hoist: `yard/node_modules` holds only `@types`, `fast-check`, `typescript` and `vitest`, so `react`,
`react-dom` and `pixi.js` live only under `packages/client/node_modules`. A game's client folder at
`yard/games/<id>/client/` cannot find them by walking up. Settled by running it, in the scratchpad, against the
trunk's own `node_modules`:

- **tsc.** A folder with a `.tsx` view importing `react`, `pixi.js` and a shell file (`shared/ui/Button.tsx`), and a
  `tsconfig.json` that extends `yard/tsconfig.base.json` with `"module": "preserve"`, `"moduleResolution": "bundler"`,
  `"jsx": "react-jsx"` and `"paths": { "*": ["<client>/node_modules/@types/*", "<client>/node_modules/*"] }`
  (the `@types` entry first, or the shell's own files resolve `react` to its untyped JavaScript), typechecks clean.
  With the base's `nodenext` resolution it does not: `paths` to a package folder is not followed there.
- **vite.** A build whose root holds the shell (`node_modules` present) and whose entry imports `@yard/game`, aliased
  to the outside folder, with `resolve.dedupe: ["react", "react-dom", "pixi.js"]` and `server.fs.allow` naming both
  folders, builds (761 modules, 336 kB). One copy of React by construction.
- **Not run:** vitest over a test in the game's folder. It resolves through vite's resolver, so the same `dedupe`
  should carry it; step 2 of the plan proves it first.

## What the three in-flight runs touch in the client

| Run | Branch | Client files (from its diff against the trunk, or its brief) |
|---|---|---|
| The story rewrite (Her Mark) | `yard-story`, 6 commits ahead | `src/main.tsx`, `index.html`, `src/assets/cast.ts`, `src/run/{CaseCard,Credits,NewRun,Over,Reward,Room9,Title}.tsx`, new `src/run/{SetWords.tsx,set-words.ts}`, `src/run/hub/{Office,Prologue}.tsx`, `src/run/hub/city.ts`, `src/shared/app/store.ts`, `src/shared/assets/{catalog.gen.ts,draw/hub.ts,draw/objects.ts}`, `src/shared/hooks/test-hooks.ts`, `src/shared/session/{profile,session}.ts`, new `src/shared/theme/hand.ts` and `hand/`, `src/shared/theme/{skin-a,standin-inks}.ts`; tests; `gfx/input/{her-mark,set-words}.spec.ts` (new), `variants.spec.ts`; `e2e/{acceptance.spec,helpers,screens.spec}.ts`; the wiki's `bin/which-game.ts`, `src/{game,glossary,model}.ts`, `src/examples/index.ts`, `src/site/pages.ts`. Later, its unit N2 moves `yard/games/four-dollars` to `yard/games/noir` and edits `harness/checks/screen/facts.ts:54`. |
| One tuning | `yard-tune`, at the trunk, nothing yet | the new-run screen's selector: `src/run/NewRun.tsx`; likely `src/main.tsx` (the variant read), `src/run/variant.ts`, `gfx/input/variants.spec.ts`, `test/run/variants.test.ts` |
| The site | `yard-site`, mid-merge of the trunk | one settings switch: `src/run/Settings.tsx`, `src/shared/session/save.ts` (`Settings`); a build-time endpoint: `src/main.tsx` (`VITE_YARD_RUNLOG`) or `vite.config.ts`; outside `yard/`, `scripts/roguelike/build-yard.sh` |

Files none of them touch, where X5 can start now: `loops/**`, `harness/checks/screen/**`, `gfx/{frames,run,serve,
browser,sheets}.ts`, `src/stage/**`, `src/shared/timeline/**`, `src/shared/ui/**` (but nothing of the theme),
`src/shared/facts.ts`, `src/shared/hooks/{checks,words,cue-rows}.ts`, `src/audio/**`, new files.

## Facts the plan leans on

- The first game's save keys are already `yard.noir.*` (`save.ts:21-22`, `runlog.ts:23-26`), and N2 keeps them.
  localStorage is per origin, not per path, so two games on one site must not share a key.
- The run record's header names the game by `content.name` ("noir"; the scaffold's pack says "scaffold"), and
  `protocol/src/runlog/replay.ts:85` refuses a record of another content name.
- The site's build is already one folder per game: `scripts/roguelike/build-yard.sh` copies `packages/client/dist`
  to `<out>/four-dollars`, served at `/roguelike/<folder>/` by `src/server/roguelike.py`.
- The picture proof exists: `pnpm gfx:pictures take <dir> --build` then `diff <a> <b>` (`loops/picture-diff.ts`,
  BUILD.md X2), software-rendered, about 1 s a frame; 328 recorded frames plus 38 of the client's own.
- T7's gate reads six checks: `screen.glyphs`, `screen.clipping`, `screen.pending-choice`, `screen.words-at-rest`,
  `screen.words-at-rest-fight` (each `least` = the 5 sizes of the grid) and `screen.resize-sweep` (`least` 1).
  `screen.first-look` starts at G4.
- `games/delve/content/index.ts` is the scaffold's pack: five cards, a junk card, one enemy, on the first game's
  engine (cases, leads, days). Delve's own fight and dig grid are engine work (X4 and a run layer behind an
  interface, engine-costs §6), not X5's.
- The stage's figures stand in a row of spots today; engine-costs §6 says a grid needs a new stage. The style
  packet keeps the row for now (section 7: "Staging is not part of the style"; fork K29 is T3's).

## Appendix: every file, by pile

### The shell pile (91 files, 6,004 lines)

Paths under `packages/client/` unless they start with `loops/` or `harness/`.

- `e2e/` helpers.ts 69, palette.ts 66, serve.ts 7, words.ts 13
- `gfx/` browser.ts 16, frames.ts 73, idle.ts 106, playwright.config.ts 38, resize-capture.ts 122, run.ts 276, serve.ts 78, sheets.ts 84
- `gfx/drawn/` faces.spec.ts 71, rarity.spec.ts 91
- `gfx/input/` audio.spec.ts 90, resize.spec.ts 62, skins.spec.ts 34
- root: index.html 13, playwright.config.ts 37, tsconfig.json 11, vite.config.ts 73
- `src/audio/` files.ts 51, mixer.ts 103
- `src/encounter/` emphasis.tsx 13, intent.ts 12, place.ts 14 (and LabelLayer.tsx 85, listed mixed by the script, no hit)
- `src/run/` variant.ts 25
- `src/shared/app/` context.tsx 19, input.ts 41, legal.ts 19, looks.ts 49, viewport.ts 77
- `src/shared/assets/` heads.ts 74, draw/seed.ts 25
- `src/shared/layout/` screens.ts 113, stand.ts 142
- `src/shared/session/` save-format.ts 27, undo.ts 42
- `src/shared/theme/` weight.ts 84
- `src/shared/timeline/` actor.ts 30, clock.ts 98, cue.ts 88
- `src/shared/ui/` Art.tsx 21, Button.tsx 91, Drawer.tsx 36, Inspect.tsx 26, LiveRegion.tsx 15, RelicTile.tsx 25, ScrollMore.tsx 75, Stamp.tsx 14, Tip.tsx 262, click.ts 23, fonts.ts 41, glide.ts 85
- `src/shared/ui/card/` diff.ts 38, style.ts 67
- `src/stage/` driver.ts 162, figure-shade.ts 8, fit.ts 37, level.ts 30, motion.ts 205, reach.ts 22, resolution.ts 16, shade.ts 34
- `test/audio/` files.test.ts 126, mixer.test.ts 81
- `test/shared/` contrast.test.ts 98, fonts.test.ts 31, hooks-order.test.ts 53, opening.test.ts 68, theme.test.ts 171
- `test/stage/` marks.test.ts 53, plate.test.ts 31, shade.test.ts 43
- `tools/audio/` loudness.ts 117, measure.ts 122, paths.ts 42, render-sfx.ts 67, synth.ts 185
- `loops/` gfx.ts 74, gfx-input.ts 43
- `harness/checks/screen/` clipping.check.ts 139, first-look.check.ts 63, glyphs.check.ts 59, sweep.ts 148, words-at-rest-fight.check.ts 39, words-at-rest.check.ts 36; test/ ctx.ts 36, registry.test.ts 43, sweep.test.ts 113, vitest.config.ts 14

### The first game's pile (186 files, 31,280 lines)

- `e2e/` acceptance.spec.ts 661, act1.spec.ts 194, audio.spec.ts 170, displayed.ts 140, drive.ts 119, mirror.ts 107, policy.ts 75, run-screens.spec.ts 53, screens.spec.ts 34
- `gfx/` client-frames.ts 112, known.ts 354, specific.ts 40
- `gfx/drawn/` acts.spec.ts 75, symbols.spec.ts 181
- `gfx/input/` band.spec.ts 160, chips.spec.ts 95, choices.spec.ts 97, hub.spec.ts 278, motion.spec.ts 313, move-on.spec.ts 90, notes.spec.ts 156, paintings.spec.ts 278, patterns.spec.ts 93, peek.spec.ts 595, plan.spec.ts 151, reach.spec.ts 160, room.spec.ts 63, run-screens.spec.ts 198, scry.spec.ts 445, stage-v2.spec.ts 359, stage.spec.ts 96, table.spec.ts 327, tidy.spec.ts 172, verify-b.spec.ts 263, verify-fixes.spec.ts 152
- `scripts/` wiki-shots.ts 105
- `src/assets/` busts.ts 194, cast.ts 116, figures.ts 834, ink.ts 117, plates.ts 361, settings.ts 121
- `src/audio/` beds.ts 76, cues.ts 183, manifest.gen.ts 196
- `src/encounter/` AimLayer.tsx 79, CaseBand.tsx 300, ChoiceBanner.tsx 71, DragLayer.tsx 111, EncounterScreen.tsx 127, Hand.tsx 96, HandCard.tsx 225, InPlayRail.tsx 112, LeftColumn.tsx 92, LineBubble.tsx 285, Piles.tsx 61, SceneChips.tsx 43, ScryPanel.tsx 284, SpendClip.tsx 454, Standers.tsx 69, WayChips.tsx 155, WindowList.tsx 104, band.ts 287, beats.ts 27, chips.ts 326, cues.ts 101, endturn.ts 58, guide.ts 32, keys.ts 157, model.ts 211, plan.ts 162, pulp.tsx 219, scry.ts 260, styles.ts 148, targeting.ts 118, ways.ts 167
- `src/run/` ActCard.tsx 46, Calendar.tsx 90, CaseCard.tsx 133, Fence.tsx 293, LeadCard.tsx 320, NewRun.tsx 111, Over.tsx 275, Rest.tsx 62, Reward.tsx 139, Room9.tsx 135, Study.tsx 138, Title.tsx 208, account.ts 176, cues.ts 58, keys.ts 97, parts.tsx 204, style.ts 291
- `src/run/drawers/` Drawers.tsx 260
- `src/run/hub/` CityMap.tsx 336, Close.tsx 212, District.tsx 210, Hub.tsx 42, Margin.tsx 148, Office.tsx 327, Prologue.tsx 52, city.ts 92, dayoff.tsx 236, note-place.ts 113, parts.tsx 179, places.ts 139, style.ts 180
- `src/run/teach/` GuidedEnd.tsx 20, Teach.tsx 104, guided.ts 115, style.ts 9
- `src/shared/app/` stage.ts 75
- `src/shared/assets/` catalog.gen.ts 565; draw/ emblem.ts 100, hub.ts 255, motif.ts 94, objects.ts 148, plate.ts 34
- `src/shared/hooks/` fixtures.ts 180, gallery.tsx 67, reference.ts 296, scenarios.ts 349, symbol-sheet.tsx 185
- `src/shared/layout/` encounter.ts 626, figures.ts 63
- `src/shared/session/` journal.ts 57, marks.ts 18, receipt.ts 58
- `src/shared/theme/` glyphs.ts 58, later.ts 5, poses.ts 30, skin-a.ts 154, skin-b.ts 152, standin-inks.ts 58, symbols.ts 684
- `src/shared/timeline/` display.ts 113
- `src/stage/` look-layer.ts 131, look.ts 143, scene.ts 330, tie.ts 54
- `test/assets/` catalog.test.ts 174
- `test/encounter/` aim-truth 202, band 337, card 43, chips 234, clip 123, drink-truth 116, drunk 177, endturn-keys 72, floor-truth 78, hand 52, helpers.ts 70, line-tail 71, play-point 37, rail 30, sal-game.ts 32, scry-panel 129, skin-b 112, teeth 35, truth 565, verify-b 84, waves-held 185
- `test/run/` account.soak 70, account 76, face-scale 30, guided.soak 38, guided 85, hub-city 127, no-turns 75, note-place 51, read-by-eye 338, rest-tile 47, room9 48, telling 70
- `test/shared/` casting 104, enemy-memory 51, layout 437, reference 110, staging-choices 143, symbols 105
- `test/stage/` acts-look 41, facing 68, inside-picture 77, paintings 667, staging 400
- `tools/audio/` patches.ts 332

### The mixed pile (116 files, 24,551 lines)

Code lines (comments stripped) that name the first game (N), assume its fight's turn (F) or its run layer (R).
`+n` is n more lines past the first forty.

| File | Lines | N | F | R |
|---|---|---|---|---|
| `README.md` | 331 | 5,17,19,35,39,42,43,96,98,99,117,139-142,146,151,152,154-156,158,160,164,168,169,178,183-185,196,198,199,202,203,209,214,216,217,221,+53 | 17,18,78,181,182,194,197,203,226,234,236,267,271-273,286,288,303,307,311,312,315-318,322,323,325,327,329 | 96,109,195,269,293,295,296 |
| `gfx/drawn/screens.spec.ts` | 47 | (screens by name: title, new run, settings, credits) | - | - |
| `gfx/input/frames.ts` | 51 | 8,33,41 | - | - |
| `gfx/input/screens.spec.ts` | 60 | 11,17,18,20,25-27,39 | - | 31,41,46 |
| `gfx/input/seams.spec.ts` | 75 | 50 | 30,56,62,63,65,70 | - |
| `gfx/input/variants.spec.ts` | 90 | - | - | 53,75,85 |
| `gfx/input/words.spec.ts` | 147 | 70-72,80,81,98,119,143 | 79,98,144,145 | - |
| `gfx/resize.ts` | 428 | 18,116,119,120,238,301,311,360-362,364,366,368,369,373,383,391 | - | 21,120,121,349,360,373,376,384 |
| `package.json` | 38 | 19 | - | - |
| `public/audio/CREDITS.md` | 20 | 9,10,12-15,17 | - | - |
| `scripts/save-format.ts` | 16 | 8,13 | - | - |
| `scripts/sync-art.ts` | 108 | 27,36,49,50,55 | - | - |
| `scripts/wiki-art.ts` | 79 | 10,39 | - | - |
| `src/audio/engine.ts` | 579 | 58,224,346-349,404,452 | - | - |
| `src/audio/install.ts` | 89 | 27,29,49,56-58,62,63,71 | 49,56-58,63 | 51,77,78 |
| `src/encounter/EnemyPlate.tsx` | 251 | 13,23,50,55,57,61,62,101,102,105,121,148,182,188 | 30,35,57,78,96,97,99,106,121,145,146,150,153,155,156,158,163,164,176,177,181,182,199,205,216,219 | - |
| `src/encounter/Inspect.tsx` | 178 | 52,56,58,59,77,78,107,110,113,114,130,132,134,158-160,162,167 | 52,59,167 | - |
| `src/encounter/IntentChips.tsx` | 232 | 25,28 | 33,58,61,73 | 187 |
| `src/encounter/LabelLayer.tsx` | 85 | - | - | - |
| `src/encounter/Pattern.tsx` | 64 | 10,11,23,27,43,51 | - | - |
| `src/encounter/PlateParts.tsx` | 123 | 12-14,20,34,50,64,88,94 | - | 94 |
| `src/encounter/PlayerPlate.tsx` | 113 | 14,16,33,34,36,39,40,43,44,53,65-67,72,73,76,78,80,85,87-89,93,94,102 | - | 73,89 |
| `src/encounter/drag.ts` | 217 | 17,68,83-85,151,154 | 21,67,85,90,149,154,168,170,177 | - |
| `src/encounter/fx/FxLayer.tsx` | 94 | 33,42,51,52,76,85 | - | - |
| `src/encounter/fx/fx.ts` | 491 | 17,33,40,43,44,54,109,112-115,139,146,154,155,184,225,256,261,292,294,326,336,348,351,356,357,369,393,419,470 | 303,320,326,352,371 | - |
| `src/main.tsx` | 101 | 10,60,62,89 | - | - |
| `src/run/Credits.tsx` | 36 | 12,17,21 | - | - |
| `src/run/Settings.tsx` | 183 | 36,37,55,129,153,159,160 | - | - |
| `src/shared/app/App.tsx` | 214 | 13,22,23,26,27,32,33,56,77-82,112,122,141,201,202,205 | 56 | 21-24,28,64,70,73,74,101,102,127,201,203 |
| `src/shared/app/store.ts` | 1144 | 11,24,32,34,36,47,54,55,59,72,74,78,150,164,179,181,185,189,204,230,276,299,301,370,416,450,475,510,523,525,529,540,551,556,562,572,580,591,592,598,+33 | 34,36,121,126,181,185,189,194,197,198,204,206,208,277,279,285,388,391,392,793,929,933,934,939,945,948,951,961,962,968,976,977,982,988,989,995,1011,1016,1020,1024,+11 | 32,59,62,69,114,115,156,175,179,269,270,299,302,382,383,412,523,540,541,543,572,597-600,611,612,622,623,630,632,765,814,818-820,827,837,841,842,+6 |
| `src/shared/assets/catalog.ts` | 465 | 10-12,20,30,61,65,78,100,103,112,132,133,147,149,176,177,183,184,189,192,193,197,206-209,213-215,218,221,222,225,301,316,322,329,352,390,+11 | - | 14,20,234,308,409 |
| `src/shared/assets/resolve.ts` | 311 | 7,13,17,19,20,83,96-98,113-115,119,120,124,125,144,148,149,157,158,163,193,209,214,220,221 | - | 14,81,235 |
| `src/shared/facts.ts` | 820 | 43,170,179,182,245,274,281-283,351,583,584,597,617,618,703,722,724,725,731,737,747,754,807 | 169,194,273,327,419-421,423,428,433,438,440,606,619,691,768,769,771,775,785,813 | 177,274,280-282,703,722,724 |
| `src/shared/hooks/checks.ts` | 932 | 8,123,138,146,169,170,173,174,178,204,205,215,217,320-326,329,332,335,336,338-340,345,354,355,357,358,360-366,376,+87 | 40,369-371,373,719,720,722,727,761,764,765,806,818,830,832,838,915 | 138,883,884,918-920 |
| `src/shared/hooks/cue-rows.ts` | 147 | 14,36,37,47,79,83-85,87,107,108,117 | 11,12,35,79-82,84,85,87,106 | 63,133,137 |
| `src/shared/hooks/rarity-sheet.tsx` | 97 | 30 | 16,38 | 64 |
| `src/shared/hooks/test-hooks.ts` | 257 | 6,18,49,54,71,135,136,143,144,157,181,183,184,207,248 | 54,133,134,219 | 8,49,73,138-140,250 |
| `src/shared/hooks/words.ts` | 140 | 42,51,55,56 | 93,95,96,100 | 51,56 |
| `src/shared/preview/preview.ts` | 88 | 14,37 | - | - |
| `src/shared/session/profile.ts` | 40 | 12,19,35 | - | - |
| `src/shared/session/runlog.ts` | 334 | 23-26 | - | 44,172 |
| `src/shared/session/save.ts` | 210 | 17,21,22,37,75,134 | - | - |
| `src/shared/session/session.ts` | 525 | 22,29,30,33,61,63,80,116,153,286,293,299,316,364-366,443,444,454-456,464,466,475,481,482,486 | 10,12,443,444,454-456 | 12,95,147,150,153,156,172,178,179,286,292,475,476,481,486,487 |
| `src/shared/theme/css.ts` | 237 | 10,22,32-37,55,56,95,97-101,104-111,163,176,182,190,198,199,201,202 | 107-110 | 97 |
| `src/shared/theme/skin.ts` | 329 | 51,72,95,105,139,144,172,197,204,299 | 37,39,155 | 143 |
| `src/shared/timeline/durations.ts` | 199 | 44,48,51,53,77,78,90,140,142,159,172,173,179 | 44-47,49,51,53,76,158 | 106,170,188,189 |
| `src/shared/timeline/timeline.ts` | 378 | 146,157,162 | 110,114 | - |
| `src/shared/ui/CardFace.tsx` | 90 | 74,83,84 | - | - |
| `src/shared/ui/Face.tsx` | 55 | 11,22,31,51 | - | - |
| `src/shared/ui/Glyph.tsx` | 38 | 3,8,11,29,31-33 | - | - |
| `src/shared/ui/Peek.tsx` | 348 | 18,289,302,305 | - | - |
| `src/shared/ui/RunBar.tsx` | 124 | 11,15,27,31,59,96,105,115 | - | 65,66,68,70,103,116 |
| `src/shared/ui/Sym.tsx` | 244 | 9,10,24,37,44,51,52,101,107,123,143,163,181,182,232,233,236,240 | - | 44,50,159 |
| `src/shared/ui/card/Card.tsx` | 510 | 17,23-25,107,125,137,146,155,157,170,172,230,273,274,408,446,452,453,460,462,478,481,483,484,488,490 | 425 | - |
| `src/shared/ui/card/keywords.ts` | 112 | 16,72 | - | - |
| `src/shared/ui/card/rarity.tsx` | 146 | 29,37,102,104,139 | - | - |
| `src/shared/ui/flags.ts` | 40 | 23,35 | - | - |
| `src/stage/StageCanvas.tsx` | 157 | 14,23,32,39,97,105,106,129,148,149,153 | 32,43,44 | - |
| `src/stage/actors.ts` | 720 | 151,152,155,156,161,163,185,189,244,292,324,325,327,328,334,335,368,369,377,378,389,390,399,402,403,431-433,436,480,490,503,504,545,546,599,618,639,655,672,+1 | - | - |
| `src/stage/app.ts` | 630 | 29,32,35,57,63,71,118,124,133,143,159,184,186,201,202,205,207,210,212,215,218,219,222,234,235,265,273,318-321,323,326,327,334,347,349,350,352,355,+42 | - | - |
| `src/stage/cues.ts` | 110 | 13,20,39,40,44,56,88,102,103 | 26,38,87 | 76,100 |
| `src/stage/director.ts` | 2135 | 19,23,26,29,269,301,303,387,398,403,405,407,412,417,429,447,448,496,516,524,583-591,595,603,604,607,626,629,632-635,658,+142 | - | - |
| `src/stage/effects.ts` | 332 | 17,53,56,83,86,87,156,188,202,203,213,220,234,241,249,266,329 | - | - |
| `src/stage/fallback.tsx` | 121 | 16,17,19,25,74-76,79,80,86,88,90,91,97,100,104,112 | - | - |
| `src/stage/harness/harness.tsx` | 63 | 8,20,25,26,34,38-40,42,43 | 39 | - |
| `src/stage/harness/index.html` | 15 | 10 | - | - |
| `src/stage/plate.ts` | 99 | 15,20,22,24,26,30 | - | - |
| `src/stage/rain.ts` | 172 | 51,68,114 | - | - |
| `src/stage/rig.ts` | 285 | 146,153,154,170,221,224,231,234,237,239,253,256,259,261-263,269,274,276 | - | - |
| `test/audio/cues.soak.test.ts` | 64 | 7,13,59 | 59 | - |
| `test/audio/cues.test.ts` | 105 | 7,12,28,48,72,76,82-84,87,88,90,101 | 58,59,65,66,89,93-95 | - |
| `test/encounter/drag.test.ts` | 73 | 17,18,22,23,28,32,33,37,57 | 13,24,32,33,37,46,47,50,57,61,69 | - |
| `test/encounter/fit.test.ts` | 33 | 5,22 | - | - |
| `test/encounter/fx.test.ts` | 113 | 7,20,26,35,39,54,88,103,106 | 32-34,64,69,78,82 | - |
| `test/encounter/patterns.test.ts` | 59 | 10,12,17,19,21,39,41,42,46,49,54-56 | - | 45 |
| `test/run/variants.test.ts` | 216 | 12,29,33,90,91,93,117,127,129,132,136,146,149,151,157,175,177,178,187,189,191,197,208,209 | - | - |
| `test/shared/assets.test.ts` | 60 | 7,16,19-21,25,26,31,32,36,44,52 | - | - |
| `test/shared/controls.test.ts` | 133 | 11,47,55,63,86,88,93,102,128 | 98,100,102 | 50,106,109,110,112,118,128 |
| `test/shared/facts.test.ts` | 174 | 18,19,67,68,70,73,74,89,90,97,129,131-133 | 19,21,68,71,74,78,79,83,96,97,99,101,103,106,109-112,116,124,125,131 | 15,16,18,131 |
| `test/shared/flags.test.ts` | 38 | 7,13,17-19,22,25,33,35 | - | - |
| `test/shared/frames.ts` | 29 | 7,24 | - | - |
| `test/shared/preview-beats.test.ts` | 104 | 11,12,30,37,44,53,62,69,72-76,83 | 13,44,46,48,54,72-74 | - |
| `test/shared/preview.test.ts` | 45 | 10,32,36 | 35 | - |
| `test/shared/replay-screens.test.ts` | 79 | 10,17,20,30,44,61 | 32 | 20,23,24,30-32,38,41,58,64,66,72,75,76 |
| `test/shared/replay.soak.test.ts` | 107 | 10,98 | - | - |
| `test/shared/runlog.test.ts` | 395 | 9,57,62,65,81,85,94,111,114,116,122,127,137,138,159,172,189,204,212,230,254,259,261,263,269,271,292,315,317,328,353,357,367,371,375,377,380,388,391 | 233,240,243,250,299,301,307 | 81,226,249,260,267,271,272,274,276,277,282 |
| `test/shared/runs.ts` | 38 | 7,20,21,23,28,31 | - | - |
| `test/shared/save-format.test.ts` | 33 | 6,19,21,25,30 | - | - |
| `test/shared/save.soak.test.ts` | 40 | 6,14,16,24 | - | - |
| `test/shared/save.test.ts` | 53 | 7,14,16,24,27,40,48 | - | - |
| `test/shared/store-runs.ts` | 14 | 4,10 | - | - |
| `test/shared/store.test.ts` | 95 | 9,39,53,59,62,63,68,71,73,80,82,86,87 | 39,53,60-62,64,68,82 | 17,21,22,25,82 |
| `test/shared/undo.soak.test.ts` | 49 | 8,19 | - | - |
| `test/shared/wiki-art.test.ts` | 43 | 6,11,12,14,22,27 | - | - |
| `test/stage/actor-masks.test.ts` | 52 | 26,27,38 | - | - |
| `test/stage/art-geometry.json` | 2 | 1 | - | - |
| `test/stage/art-geometry.ts` | 45 | 35,36,39,40 | - | - |
| `test/stage/crossing.test.ts` | 149 | 33,35-37,54,56,108 | 14,25,74,97,131 | - |
| `test/stage/dash.test.ts` | 135 | 12,19,38,47,76,80,81,88,91,102,110,112,115,120,127,131,132 | 34,35,42 | - |
| `test/stage/director.test.ts` | 113 | 9,14,20,21,28,31,37,40,42,45-48,76,83,85-87,89-91,96,103,105,106,108-110 | - | - |
| `test/stage/motion.test.ts` | 1148 | 22,36,42,48,49,56,57,59,65,68,74,119,148,150,153,161,190,195,207,242,270,271,274,277,287,293-297,300,301,308,312,333,342,343,346,348,364,+143 | 32,938,964,993,1126 | - |
| `test/stage/reach.test.ts` | 172 | 10,12,13,18,23,30,43,45,47,50,51,59,63-66,70,71,78,81,85,92-95,103-106,110,112,114,118,119,122-125,127,130,+5 | 65,137 | - |
| `test/stage/relayout.test.ts` | 81 | 9,15,21,22,29,32,38,39,46,47,49,57,59,61,62,65,67,68,73-76,78 | - | - |
| `test/stage/returns.test.ts` | 120 | 8,14,22,26,28,44,48,49,56,59,63,67,82-84,86-89,92,93,95,99,102,106,112 | - | - |
| `test/stage/stage-harness.ts` | 141 | 7,19,20,36,38,39,63,71,72,85,95,116,136 | 38,135,136,139 | - |
| `test/stage/stage.test.ts` | 170 | 8,22,39,44,45,47-49,56,58,59,68,76,87,96,98,119,124,125,127-130,133,139,151,156,159,161 | 13,23,65,83,105,120,142 | - |
| `test/stage/turn-length.test.ts` | 109 | 23,63,71,83,84,88,90,92 | 18,51 | - |
| `tools/audio/music.ts` | 475 | 70,152,163,302 | - | - |
| `loops/frames.ts` | 313 | 30,112,113,122,127-129,132,133,136,143,148-150,154,155,158,186,223,229,231,262,264,265,267-270,272-275,279,302,306 | 128,130 | 114,115,117,277 |
| `loops/resize.ts` | 412 | 136,139,140 | 207,220 | 140,141 |
| `loops/facts.ts` | 394 | 161,224 | 110,169,179,186,189,190,224,352 | - |
| `harness/checks/screen/facts.ts` | 142 | 54,73 (by hand) | - | - |
| `harness/checks/screen/pending-choice.check.ts` | 107 | - | 51-53,57,76,87 | - |
| `harness/checks/screen/resize-sweep.check.ts` | 85 | 11,19 (by hand),56 | 59-61,65 | - |
| `harness/checks/screen/test/facts-checks.test.ts` | 209 | 32,36,39,52,54,55,58,61,67-69,77,78,80,84,86,89-92,101,162,169,173,186,206 | 17,36,127,130,161,162,206 | 21,169,173 |
| `harness/checks/screen/words.ts` | 46 | 28 (by hand) | - | - |
