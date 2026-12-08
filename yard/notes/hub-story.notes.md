# hub-story notes (story between cases, Acts 1-3)

Task: write content-noir/src/story/ (types, act1..3 data, tell, tests) per docs/yard/noir/bible/hub/office-and-city.md section 11.
Only touch packages/content-noir/src/story/. Another agent builds screens in the same worktree.

## Progress
- 2026-12-06: started; read the design doc. No story/ dir yet.
- Wrote packages/content-noir/src/story/: types.ts (section 11.3 shape + `about`, `speaker` on days off, `under` on Passage,
  `targets` on Story, `black`), tell.ts (`tell`, `openingFor`, `howOf`, `whatOf`, `canTell`), channels.ts (joints by act,
  intro), act1.ts (section 11.5 verbatim, less dead passed text on elites/bosses), act2.ts, act3.ts, joins.ts
  (`everyJoin`), index.ts (`noirStory`; built from the act modules, not ../index.ts, so src/index.ts can re-export it
  with no import cycle). Tests: test/story.test.ts; reader: `node packages/content-noir/test/story-joins.print.ts [act]`.
- For the screen agent: `import { noirStory, tell, openingFor } from "@yard/content-noir/src/story/index.ts"` works
  today only by path; src/index.ts (not mine) should add `export { noirStory, tell, openingFor } from "./story/index.ts";`
  and `export type * from "./story/types.ts";`. Scene passages put the handed-on what in `under` (the thin rule).
- Read ~600 joins (all three acts' unique hands+what pairs, every channel joint, every how and arrives). Fixes made:
  Union Hall's how swaps on cave_in_unanswered (the reports send nobody home then); Sorkin's runner is a cracked-only
  swap; A2-3B, A2-9, Pour Night hands reworded; Act 3 drifter knows the jungle so A3-1B can be handed on; Study at the
  Athenaeum after the Reading Room has a new porter (the old one fought there); the Ball adds the lapel lamp.
- story/types.ts now takes ArtKey, DistrictId and OfficeThing from city/types.ts (the screen agent's, committed 43520186).
- pnpm game: every step green but the client contract, which fails only on the screen agent's uncommitted client files
  importing noirStory/tell/openingFor/Passage/Told from "@yard/content-noir" before src/index.ts re-exports the story.
  Checked: with a shim re-exporting src/story/index.ts (and `export type *` of its types), tsc -p packages/client is clean.
