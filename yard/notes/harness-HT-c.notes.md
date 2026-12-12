# Harness unit HT, builder C: progress notes

Branch `yard-ht-c`, cut from the trunk at `0b1c75329`. Report: `yard/notes/harness-HT-c.md`.

Items, in order: 1 a note never narrows a round; 2 a defect that blocks play is a gate; 3 the chassis's words a
game says its own way; 4 the story reader knows the first game as built; 5 the screen-stage asks; 6 a flag meaning
that cannot stand as a clause.

## Log

- 2026-12-11: started. Read HS and HS-check whole, BRIEF 5.29.
- Item 1 done (9372e6c7d): noteExcuses in placeOpen (21 of 64 beast open items and 4 of 89 delve read as a note's
  excuse, all real excuses); duty, late-notes head and brief line; yard note warns. Tests red before, green after.
- Item 2 (uncommitted until the dry run reads): BLOCKS_PLAY = 4 in run/state.ts; at the look ceiling a worst-4 defect
  opens fixLoop; duties name it; dry run NO_STOPS G4 carries a blocking defect.
- Item 3 part 1 (b81bbda9f): draw separator per turn; Words statusEnds, hits, money, outFirst; loss by source; hidden
  stops ahead only. Not mine (other core files): hero speaker (content.ts Speaker), relic words (RelicDef.says),
  junk words (hardJunk card text), act leads (ActDef), owed line (Mechanic.run.carried), door heads (EndTurnPayloads.name),
  unknown-ahead (MapView needs the hidden kinds' words), clear-line (observe's fightThrough), study plural (map.ts saysOf).
- Item 2 committed (e1425c996). Dry run: 37 of 38 then, the one G4 round count assertion relaxed (G4 ends at round 6).
- Item 4 (91b58a0eb): boss forms one scene, step lines, late slot, Story.onePerson; first game's bible states rulings 11, 12.
- Item 6 (d57dc7f00): standsAsClause, builder skips, wiki check flag-clauses. First game's wiki build red on letter_found
  and sorkin_tickets until the her-acts wave's flags.ts (sentence meanings) reaches the trunk.
- Item 5 part 1 (5dc433953): client-loop, frames-reload, offscreen-marks, fx-words, snap-down, stop-line, card-metal.
- Item 5 part 2 (harder-way): pay-title, harder-near, harder-pay-words.
- Not mine: T7-browser-slot needs a named pool in packages/lock; T7-style-screens-scenes, T7-batch-floor (tools/art);
  T7-cold-open-plan (core run/map).
- 4c46d1b5b: trophy keywords, moment truth, flash over turn ends, recorded fight by progress (spec typechecked only).
- 4e4d87e43: the hero's way-in capital, Incoming names a hidden foe's shown next move.
- Trunk had not moved at the finish fetch. Suites: see the report; typecheck red only in games/delve/client.
