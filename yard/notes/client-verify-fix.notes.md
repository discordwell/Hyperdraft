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
- DONE defect 11 (alike emblems/motifs): shared/assets/draw/objects.ts (an object per name word, ~50 code-drawn things); emblem frame by rarity (medallion/shield/diamond/tag/star) + object + corner mark of what it does; attack motifs from names. test/shared/assets.test.ts compares frame|object per relic and object spread across attacks.
- DONE defect 12 (scry drag): ScryTray drag follows the pointer (design px), gap under pointer takes the caret, drop presses the gap or bin.
- DONE 14: staging/unstaging sounds (engine.playUi via install.ts; card.pin / card.tap / ui.lock on spend-limit return); Rest order (store.shownObs: the step's first observation until encounterStarted/day/settle; RunBar + Calendar + run screens draw from it); walk-the-beat Enter; red pencil no longer overdraws (title padding); lead text fit adds tighter leading; END TURN line "no HP lost" for shown-only zero; zeros not drawn (NOTHING INCOMING, ALL BLOCKED, THE LAST ONE, CASEBOOK); enemy Block badge says BLOCK n.
- e2e: e2e/verify-fixes.spec.ts (E key, aim keys + sprite click, scry drag, walk the beat, notes + guided, staging sound), e2e/faces.spec.ts (cards, 1280x720, leads). Both pass on a fresh build.
- DECLINED: 9 sting sounds at 1 variant (documented motif choice in tools/audio/patches.ts); 1024 side column ellipsis (README departure, pointing opens all); unreproduced first-play no-replay (could not reproduce); WATCH THE EXAMPLE theatre (links to the wiki's example page instead); ending panel art (needs art; summary shows stamp + quote when no panel art).
- acceptance S21 is now a real check (beats 2-3 through the pulsing controls; Shot + Snoop pulse, one arrow, caption) and KNOWN_GAPS is empty: 233 pass, 0 fail.
- intent bubbles: 1.12 leading, 12 px when the lane is under 58 px, so 3 lines fit inside the frame. Guided beat 6 text made exact (Case File draws; the empty draw pile is what shuffles).
- README departures updated (notes placement and SEE THE EXAMPLE, guided panel, arm button key, sting variants, motifs/emblems, Snapshot.shown, ending panel without art).
- FINAL: pnpm typecheck clean; pnpm test 127 files / 2583 tests pass; pnpm client:build ok; full client e2e 57 passed (23.9 min, port 4534), then acceptance + verify-fixes + faces re-run on a fresh build: 32 passed.
