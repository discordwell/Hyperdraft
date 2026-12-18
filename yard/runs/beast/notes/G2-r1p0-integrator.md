# G2 r1 p0 integrator: notes

## 1. Start

- Read worker.md, the brief, the architect's report and the seven units' reports.
- late-notes.md read: 131 rows (LN6 to LN416, S1-Q1, S1-Q2), unchanged since launch list.
- Lane: the graphics lane of beast, at `bbff30ec5`, with all seven units' work uncommitted (31 modified, 11 new).
- Plan: baseline the whole tree (both typechecks, the client suite), checkpoint each unit's paths, then
  `pnpm gfx --game beast`, `pnpm gfx:input --game beast`, then the gate.

## 2. Baseline and checkpoints

- Both client typechecks clean. Client suite 404 of 404 in 28 files, 24 s.
- No file shrank by more than half.
- Checkpoints: architect contract `9e403e285` (shape.tsx), fixtures `fff9e015d`, fight `0d3767963`, run `a7fa034c5`,
  rooms `0a411aa10`, history `f63277c50`, frames `f6af8f9e8`, look `03280986f`. Lane clean after.
- The run unit's note on fight.tsx's pack reads is already mended by unit fight (fight.tsx reads `gameAt`).
- late-notes.md re-read: unchanged (131 rows).
- Next: `pnpm gfx --game beast`.

## 3. First loop (`pnpm gfx`, 330 s)

- Typechecks, shell tests and client tests green; build 6.6 s; 160 frames, 176 pictures; facts 160 frames at 5 sizes,
  26 of 26 plants shown.
- One frame failed: `shop-act2` at 1440x900, 41 words at rest on a service page against 40. Nan's Act 2 line (9 words
  and her name) sits over the shop with the kept line (10 words).
- Mended: `views.tsx` `KEPT_LINE` cut to "Greyed cards stay in: every deck needs them." (8 words). The frames runner's
  word budget is the regression check.
- Mended: `grid.tsx` `doesSays` names him reading Ruth's book while she is held (rooms' note). Test in
  `test/run-pages.test.tsx` ("says he reads Ruth's book himself while she is held"), checked to fail without it.
- Running the gate on the first loop's facts to find the rest before the second loop.

## 4. Gate on the first loop's facts (stale by my mends), and mends

- Gate: fails screen.clipping (66), screen.glyphs (5, LN399), screen.installed-card-seen (85, LN401),
  screen.resize-sweep (no record of this build yet). hand-veiled passes (LN400 mended by unit fight).
  words-at-rest-fight passes (25 of 30, LN402 holds on four-word names in fight-hand-7).
- installed-card-seen: all 85 faults on the 17 frames tagged `moment:` (run-in and encounter-*-scare-*). Stands on
  T7-moment-installed.
- clipping, real faults mended:
  - book @1024 and @1280: nine pages ran past the drawer's foot. `history.tsx` `bookFit` fits pages to the box.
    Test: history.test "stand every page of a full book in the drawer".
  - study-held @1024: 23 cards at 72 wide, Duck's rules 28 px past. `views.tsx` `STUDY_WORDS_LEAST` (96): narrower
    faces draw rules behind the hover. Test: rooms.test "draws a crowded page's faces with their rules behind the hover".
- clipping, the rest (screen.name-cut on seam-1-2*, seam-2-3*, scene-a3-*, study-held, deck-raised, shop-act2): the
  T7-name-slack class (shell Card fit at whole pixels, walker at subpixel). Open on that ask.
- Also mended: past video's sheet read "SHEET 1 OF 1" on a three-act video (`history.tsx` `videoGame`). Test:
  history.test "number a video's sheets by the acts its run had".
- Suite 408 of 408. Checkpoint `integrator mends 1` 34e182632.
- Next: the second `pnpm gfx`, then `pnpm gfx:input`, then the gate, on one build.

## 5. Second loop and the input loop

- `pnpm gfx` green (336 s): 160 frames, 0 failing; facts 26 of 26 plants. The past video now reads SHEET 1 OF 3.
- `pnpm gfx:input` (first run): resize sweep ok (7 screens, 3 of 3 plants); 45 passed, 11 skipped, 2 failed:
  - play.spec: the expert's route now sleeps at a Rest room before a fight (A1's rules); the rested panel's GO ON had
    no `data-move-on`, so the spec pressed the inert END TURN under it. Mended: views.tsx RestedOver marks it
    `data-move-on="rest-seen"`. Test: rest-seen.test, checked to fail without it. Checkpoint `integrator mends 2`
    a66127700.
  - rest.spec @1024 Light: "e1 at 0.96" (plate and intent) on the fixture's Director room. Run alone: fails again.
    Probe (scratch `probe/rest-probe-director.ts`): e1's plate went visible at 986 ms, rest reported at 1119 ms, fade
    done at 1153 ms. The stage times the fade from its tell, the page committed 60 ms later. Shell timing (harness's).
    Filed ask `G2-rest-fade` to harness.
- Running gfx, then gfx:input, then the gate, on the build with mends 2.

## 6. The last loops and the gate, on one build (a66127700, client build b2df3db768cd)

- `pnpm gfx` green (344 s): 160 frames, 0 failing, facts 26 of 26 plants.
- `pnpm gfx:input` green: resize 7 screens, 3 of 3 plants; 47 passed, 11 skipped. play.spec passes (seeds 10, 13, 2).
  rest.spec passed this run: the race of G2-rest-fade is intermittent.
- Gate: 18 of 21 gate checks pass, both advisories pass. Fails:
  - screen.clipping: 46 faults, every one screen.name-cut. Measured in the browser (scratch `probe/name-probe.ts`):
    each cut name has scrollWidth = clientWidth + 1 (the shell's fit stops) and runs 1.05 to 1.28 px past (the walker
    cuts above 1). T7-name-slack's class, open to harness.
  - screen.glyphs: 5, Starstruck on `marks` (LN399, T7-onoff-starstruck).
  - screen.installed-card-seen: 85, all on the 17 frames tagged `moment:` (LN401, T7-moment-installed).
- words-at-rest-fight passes at 25 of 30 (LN402: fight-hand-7 holds four-word names; T7-name-five open).
- late-notes.md re-read: unchanged, 131 rows.
- Next: the report.
