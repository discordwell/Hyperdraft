# Style B pulp top-up 2: the cases' and the screen's asks

Run: 2026-12-04 (from about 22:00 local). Goal: paint what the written cases and the redrawn combat screen asked for,
to the finished set's standard and by its pipeline, so it drops into the game, and write the picture facts the screen
asked for into the manifest. Asks: yard-core2 `yard/notes/art-topup-2.md`, yard-screen
`yard/notes/screen-art-asks.md` items 1 to 4. Paths owned: yard/tools/art/**, docs/yard/noir/style/packet-B.md
(tables only), art-runs/yard-noir/** except final/B-frozen-1205 and review/, this file. Read only: yard/packages, the
yard-core2 and yard-screen worktrees. Image calls: codex_image.py batch -j 3, one batch at a time.

## Plan
1. Read top-up 1's notes, packet B, BRIEF 5.1, both ask lists, the tools; dump yard-core2's staging (every case's
   places, ways, people, waiting figures). Baseline tests.
2. Tool: art-ahead rows for what this worktree's content does not list yet (card/sneaky_pete, the new people, Augie's
   left-facing poses), bust rows for the voices, the plate repaints as reference-passing jobs, stage cuts (occluders
   and ways, each pinned to its plate's raw sha) written by the finals into the manifest, the rat's height and anchor.
3. `pnpm art:catalog B`; jobs.json differs only by the new keys; batch; matte.
4. Look at each alone and in place; redo with a recorded reason.
5. Measure occluders and ways on every staged plate, draw them back; finals; contact sheets; hue; commit.

## Decisions
- This worktree's content (read only) has none of the written cases' additions, so the art paints ahead of it as top-up
  1 did (rows.ts): `card/sneaky_pete` (EXTRA_CARDS, its brief in subjects/cards.json), the seven new people
  (people.ts), Augie's left-facing poses (EXTRA_AUGIE_POSES), and busts for people the client has none for.
- The voices get a bust each (people.ts `bust: "first"`, the figure painted from it): the screen draws a speaker's face
  from `bust.<id>` (yard-screen shared/ui/Face.tsx PersonFace), so the bust is what lets a line show a face; the
  `person.<id>` figure asked for is painted from it, so a later staging can stand them in the picture. The housekeeper
  is a voice (Ashworth Study's opening line), so she is painted too. Two people who also speak a line and have no bust
  get one: the landlady (her figure came first in top-up 1, so her bust is painted from it, `bust: "fromFigure"`) and
  the drifter. The driver says nothing, so no bust.
- Left-facing poses: the screen asked for `boot.left` for Down the stairs, but content (yard-core2 and yard-screen)
  stages Down the stairs as a `force` step, so `force.left` is painted as well; `boot.left` is painted as asked
  (no step uses it today). Every left pose names his near taped left hand, the brass button on the far side and the
  light still at the upper left.
- Sneaky Pete shows the Jungle Buzzard (whose drink it is) chest-up holding out the bottle, with his sheet passed:
  the cases' sentence ("a grimy hand in fingerless gloves holds out a bottle") is nearly Rotgut's brief (a grimy hand
  in a fingerless glove holding up a tin cup, deep teal), and two cards alike at hand size is a fault the touch-up
  fixed twice; the fire's warm light is dropped (packet B: the light is never orange).
- The two plates are painted again from their earlier pictures, passed by path (scenes.ts `repaint`, jobs.ts
  REPAINT_REFERENCE); `redo.py reject` set the old raws aside first, to rejected/B/<stem>.a1.png, with the reason in
  rejected/B/log.md: restoring that file to raw/B undoes the change.

## Progress
- Baseline: art tests 68/68.
- Tool: rows.ts (art-ahead busts, cards, left poses), people.ts (seven people, `bust`), jobs.ts (busts for art
  people, from the figure for the landlady; a person drawn from an art bust; left-pose words with LEFT_LIGHT; art
  cards from their brief; plate repaints), scenes.ts (`repaint` and the two scenes rewritten), packet B Legs and
  shoes (seven rows), amendments.json (Sneaky Pete passes sheet.jungle_buzzard). Tests 70/70 (2 new).
- `pnpm art:catalog B`: jobs.json differs from before (jobs.before-topup2.json) in exactly 18 new keys and the two
  repainted plates' prompt and refs; sheets.json identical.
- Batch topup4 (14 jobs: 3 left poses, 7 busts, the card, the driver, 2 plates) started; the six figures drawn from
  the new busts wait for it (topup5).
