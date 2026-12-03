# client verify-fix notes (2026-12-03)

Task: fix every defect in yard/VERIFY-client.md, worst first. Paths: yard/packages/client.

## Progress
- started; read worker.md, VERIFY-client.md, SPEC §11.
- dev server: vite on 4437 (packages/client), driver at scratchpad/driver.mjs on 4438 (shots in scratchpad/shots).
- DONE defect 4 (E key): encounter/endturn.ts = one path for END TURN + E; store.endArmed holds the guard per staging+revision (kills: 3 s); arm button carries data-action-key + data-arms (one-element rule); e2e drive clicks arm then key. test/encounter/endturn-keys.test.ts.
- DONE defect 1 (margin notes): run/teach/notes.ts (table in priority order, dueNote, noteTurn), Teach.tsx (NoteCard, useMarginNote, EncounterNote in the stage's left margin with a pencil leader to its element, RunNote on board deck-strip row and reward). store.showNote/closeNote/markNotesSeen; guided load marks "spending" seen. WATCH THE EXAMPLE -> "SEE THE EXAMPLE" link to wiki examples/<id>.html (theatre declined). test/run/notes.test.ts.
- DONE defect 2 (guided): guided.ts guideText (beats, look lines, captions via wiki checkSentence with labels mapped to screen names), encounter/guide.ts marks (data-guide on card/target/spend band/END TURN/AIM, CSS pulse), GuidePanel + arrow. test/run/guided.test.ts.
- HUNCH line now only at 3+ kinds (SPEC §5.8).
