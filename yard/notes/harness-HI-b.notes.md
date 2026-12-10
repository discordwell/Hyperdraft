# Harness HI-B notes (builder B: the shell's asks, the scaffold's words, the build id)

Branch yard-hi-b, cut from the trunk at 8ebb1e85b. Owns yard/packages/shell (src, gfx, test), yard/harness/scaffold,
yard/packages/core, yard/packages/protocol.

## Progress
- start: read worker.md, HH report, HH check and its notes, HH-B's "For the checker". Open asks to harness in the live
  run: T7-narrate-felled, T7-undo-start, T7-shield-digits, T7-fall-cut, T7-cold-read-seat (A's: readers), T7-unread-name,
  T7-knock-edge.
- item 8 reproduced at the base (8ebb1e85b): the stub built clean has build id a7c13088074d; with one tracked file
  outside the bundle changed (a line added to notes/harness-HH.md) the same source builds to cb1242528432; put back,
  a7c13088074d again. The bundle carries `VITE_YARD_COMMIT:\`8ebb1e85\`` (vite.config.ts define, "-dirty" with any
  tracked change under yard/), so index.html's script hash and buildId move with the commit and the tree's state. The
  HG check's two ids (0b6e873ee930 vs e962c87c5f4c, "after cover.ts alone changed", "after a scratch change to
  loops/play-plan.ts") are that: both changes made the tree dirty. Base builds kept in scratch base-dist/.
- item 1 reproduced on the bench in Chromium (pair fight, first Dummy at 6 health, Strike benched, FIRE): live region 'Scaffold Dummy 1 is defeated. Scaffold Dummy 1: you take 6.'; fixed c0d8cf0cd: '... Scaffold Dummy 2: you take 6.'. Test narrate-felled.test.ts fails on the old narrate ('expected [...] to include Sewer Rat 2: you take 5.').
- item 6 reproduced on the bench in Chromium (fight frame, hover Undo): at the start "Nothing to take back: the last
  step showed something new."; after a place "Takes back your last play."; after FIRE the same first line. Fixed: the
  store keeps the page the last step that left nothing to undo was taken on (`nothingToUndo`), and the button says
  "Nothing to undo yet." before any step on the page stands, "You can't take back your last move, because it showed
  you something you hadn't seen." after one that cannot be taken back. Browser after: the three lines as said. Test
  test/undo-words.test.ts (the tiny fixture: start, a play, each undone, a draw, the foes' turn, the next fight).
- item 5 reproduced on the stub in Chromium (a scratch build with every intent unread: fight.tsx enemyPlate(..., true),
  put back after), fight-2, Names on: the stamps carry no [data-label-of]; the hit chips of the normal stub do ("Hit").
  Fixed: the stamp is a column like ChipFace, its label the game's unread glyph's title, else "Unread". After: both
  stamps print "Unread" (photo pw/unread-after.png). Test in test/words.test.ts fails on the old IntentChips.
