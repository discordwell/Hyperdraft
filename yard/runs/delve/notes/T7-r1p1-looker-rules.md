# T7 r1 p1 looker-rules: notes

- 2026-12-09: started. Late notes read: LN1 to LN36. Lane: yard-trunk-lanes/graphics (uncommitted changes there: screens png and client/bar.tsx, another agent's).
- Plan: read the rule text (brief's task, owner rows L74 L100 L140 B5.13-resize, LN25 LN31 LN33 LN34), the recipe in yard/notes/harness-X5.md, then build and play by mouse at two sizes, then run the gate.
- Played at 1440x900, Hard, by mouse (driver: scratchpad lr/driver.mjs; server on the lane's dist, built 10:21 after the last client edit). Fight 1 won in 6 Works at 70/70.
- F-A (worst 3): after the first Work of a page session the forecast is gone: no after tag on foes or Wren, no dig forecast, no rim "this row wakes something", and click-a-card-then-a-block lays nothing. Cause: `view.fired` is never reset (engine.tsx fold adds, `differ` ignores it, timeline settle keeps the folded view); fight.tsx `after = fired === 0 ? ...`, course.tsx `dig`, `aim`. Seen: turn 2 Pick+Drive Home kill not shown (obs after says down); fight 2 turn 1 112->88 not shown; after reload 88 shows.
- F-B (worst 2): a shied foe's chip says "TURNED TO STONE / Hesitate: it loses this move." (table.tsx intentOf: every hesitate is stone, tip = core's intent name). Wrong cause and the first game's word (LN31 (3)).
- F-C: built thing's hover on the course says only "It stands here for the fight and fires at every Work." not what it does.
- F-D: Cairn and Read the Grain faces identical at rest; no card face says it stands.
- F-E: L74 statuses (lit, in the dark, night thing, front, snaps) sit above the figure in the intent's row, not under the owner.
- Late notes re-read: LN1 to LN36, unchanged.
- 1024x768: Regular run lost by empty Works: "The night goes on." with Back to the title. Worked example 9.1 (hooks seed 1000290, Regular) plays as written: turn 1 shows the front wolf to 0; turn 2 (Swing Through 3, Drive Home 4) wins at 70/70 but shows no forecast (F-A).
- F-F: the dig chip ("Digs 4 ore") and the seam chip sit under the card laid on the face (elementFromPoint is the Pick): the dig's take is never seen.
- F-G: a Next word with an empty next block (Swing Through before a frozen block) shows nothing before Work; the module says it only after (words.ts "nothing").
- F-H: one-line titles shrunk to 12px (Lampstone) are cut too; ask T7-card-name-ink names only two-line titles.
- Recorded run (no hooks): 1 run, 11 decisions, 0 refused by sim:runlog. Gate at the lane (dirty 7737df31): all gates pass, art.screens band fails 10 of 20.
- Browser and server closed. Late notes re-read: LN1 to LN36, unchanged.
- Report written: results/T7/r1/p1/looker-rules.md. Late notes at finish: LN1 to LN36.
