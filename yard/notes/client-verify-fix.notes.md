# client verify-fix notes (2026-12-03)

Task: fix every defect in yard/VERIFY-client.md, worst first. Paths: yard/packages/client.

## Progress
- started; read worker.md, VERIFY-client.md, SPEC §11.
- dev server: vite on 4437 (packages/client), driver at scratchpad/driver.mjs on 4438 (shots in scratchpad/shots).
- DONE defect 4 (E key): encounter/endturn.ts = one path for END TURN + E; store.endArmed holds the guard per staging+revision (kills: 3 s); arm button carries data-action-key + data-arms (one-element rule); e2e drive clicks arm then key. test/encounter/endturn-keys.test.ts.
- DONE defect 1 (margin notes): run/teach/notes.ts (table in priority order, dueNote, noteTurn), Teach.tsx (NoteCard, useMarginNote, EncounterNote in the stage's left margin with a pencil leader to its element, RunNote on board deck-strip row and reward). store.showNote/closeNote/markNotesSeen; guided load marks "spending" seen. WATCH THE EXAMPLE -> "SEE THE EXAMPLE" link to wiki examples/<id>.html (theatre declined). test/run/notes.test.ts.
- DONE defect 2 (guided): guided.ts guideText (beats, look lines, captions via wiki checkSentence with labels mapped to screen names), encounter/guide.ts marks (data-guide on card/target/spend band/END TURN/AIM, CSS pulse), GuidePanel + arrow. test/run/guided.test.ts.
- HUNCH line now only at 3+ kinds (SPEC §5.8).
- DONE defect 3 (card faces): Card.tsx fits at runtime (useLayoutEffect): name steps 18..11 px then wraps; text 13/12 -> 11 px then the art strip shrinks (100/75/50/25%); "+" sits outside the shrinking name. Refits when fonts load. hooks gallery (shared/hooks/gallery.tsx, __yard.gallery) + e2e/faces.spec.ts measures every card at 152, 120 and 1.6x.
- DONE defect 5 (1280x720): player plate rows pick size on height too; Fence face scale from the box width (fenceFaceScale). test/encounter/fit.test.ts + e2e in faces.spec.ts.
- DONE defect 6 (flag ids): shared/ui/flags.ts (flagParts, plainLine) used by Emphasis, aria-labels, the LOG and the live region. test/shared/flags.test.ts.
- DONE defect 7 (fuse): fuseFit sizes boxes/gap to the title block. fit.test.ts.
- DONE defect 8 (intents): clamp 3 lines incl. "by then"; 13 px when the lane is under 58 px.
- DONE defect 9 (aiming): store.aimAt; Left/Right/Enter while aiming; only the focused target shows its cut; focused plate solid outline + filled number, others dashed; EnemyHits over sprites (click plays, hover aims, right-click inspects); bubbles click/hover; plates and step cards focusable (Tab) with Enter to inspect; inspect panel moved to the stage's left.
- DONE defect 10 (lead flash): snapshot.shown = the presented screen's observation (run screens draw from it, no blank frame); still cleared at encounterStart; intro card covers in ink for a followed lead; TURN 0 not drawn. test/shared/replay-screens.test.ts.
- DONE defect 13 (dying plate) + 14 duplicate names: store.knownEnemies (title, maxHp) survives death; plates numbered by uid while names clash.
- DONE 14 ghost chips: statusGhosts from the play preview, dotted chips on plates.
