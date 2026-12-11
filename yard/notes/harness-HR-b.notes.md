# HR-B notes (progress log)

Unit HR-B: the shell and the client template. Branch yard-hr-b, cut from the trunk at 1ef5f9e4e.
Scratch: yard-hr-scratch/b/ (outside every checkout).

## Progress

- 2026-12-10: started. Read worker.md, HP.md, HP-check.md.

## Decisions

- The map fixture's settled plan (games/stub-map/content/plan.ts: scenes by row, a prize stop, hard fights that leave
  a flag the last fight reads) is not stub-map's manifest pack, so nothing of items 1 to 3 can be seen on stub-map as it
  is. stub-map's folder is HR-A's. A new fixture game, `games/stub-plan` (manifest only, plus its own tests), plays the
  plan's pack with the client template itself as its client, so it tracks the template. Set aside: changing stub-map's
  manifest (HR-A's folder; its sims and route bands read it).
- Reproduced at the base on a sparse scratch worktree (yard-hr-scratch/b/base, detached at 1ef5f9e4e): stub-plan built
  and its facts recorded there; `screen.scene-shown` (written here) fails it: "the game's content declares 5 scenes by
  row of its map and no recorded page plays one".
- Item 1 data shape: page.ts `SceneFacts { id, lines }`, `GamePageFacts.scenes`; game.ts `FactsTable.scenes(obs)`;
  page.ts `SCENE_OVER` ("scene", then `:<n>`). The scene is the template's `Views.over` panel (the shell's
  `ScenePanel` in ui/Frame.tsx, over SceneWindow), one picture at a time; the slice counts pictures gone on from
  (`Local.scene`), reset by every step. The page is inert under any over panel now (App.tsx), as under the intro.
  Scripted frames: `scene-<ids>` with tag `scene:<n>`; every other frame's state is past its scenes (`pastScenes`).
- Item 2 data shape: page.ts `MapStopFacts.left { says }`, `.waits { n, says }`; `ATTR.stopMark`, `markOf`, `markN`.
  RunMap draws marks beside the stop (never faded with it), glyphs the game's (`marks` prop). Template: behind.ts
  (pure: `behindOf(game, obs)`, `mapWithBehind`, `behindCount`), the bar's count `left-behind` (truth). Check:
  map-shows-ahead reads drawn marks against the declared notes, and the game's content against the declared map
  (`leftByContent`): a passed stop whose case leaves a flag a fight reads must be declared. Waits only at the act's
  last fight (the one stop whose case the map shows ahead); set aside: a later fight on another stop that reads a flag.
- Item 3: the shell's `ThingOffer` / `ThingHeld` (ui/Offer.tsx); the template's reward page draws relic choices with
  them, LEAVE beside; held relics in both run bars.

## Progress

- items 1-3 built; shell suite 319 passed; screen tests for scene-shown and map-left-behind green.
- Item 4 data shape: the walker records `PageRead.stage.figures` ({ id, pose, h (window px), alpha }) from
  `__yard.stage()`; `screen.figure-size` (row L57-figure-size) holds the tallest figure on a fight at rest to half the
  art check's figure band (measure.py BAND_ROWS 430..880 of 1080: 20.8% of the screen's height). Plant
  `screen.figures-shrunk`. stub-plan reads 370 pages, pass.
- Item 5 reproduced at the base: a scripted hand of fifteen on the stub at 1024 by 768 showed 37 px strips with cut text
  ("Dea", "Ga"), no name, and 32 words at rest over 30 (the frames runner failed it at three sizes); the new hand.spec
  failed 4 of 6 on the base build. Data shape: shell ui/hand.ts `handRow(n, room, card, gap, least) -> HandSlot[]`
  (`spine`), Card `spine` (cost and glyph down the left edge, no words), the template's peek (the whole face over the
  row while pointed at, focused or picked; pointer-events none), a first touch on a spine picks the card, the second
  plays it. The gesture driver presses a control where it is seen (drive.ts `seenPoint`). The walker counts a card of
  its own row over a card's middle as a fan, not a cover; `screen.covered` reads `data-fan` as one fan.
- RunMap's key named a thing once per kind, not per word ("Fight" four times on the plan): fixed, test in run-map.
- Item 6: a scratch game `games/zz-hr-t7` (never committed; removed at the end) built by the recipe of harness-X5.md
  "A game's T7, step by step": the template copied, the plan's pack re-exported as its own content, DRESS filled in its
  copy of dress.tsx as the recipe says. Found by reading the copy before the browser: the template's index.tsx never
  handed the dress's window to the shell (`GameClient.frame`), so a copy that filled DRESS got dressed pages and no
  frame (stub-frame worked round it by composing its own client). Fixed: index.tsx `clientWith(dress)`; stub-frame
  uses it; test in template-map.test.tsx.
- Item 6, the browser: `pnpm gfx --game zz-hr-t7` green (97 frames), `yard check --stage T7` passes every screen gate
  (scene-shown 25 pages, map-shows-ahead 45, figure-size 375, dress 485...; art.screens, resize-sweep and the cold read
  are the game's own work). `pnpm gfx:input` failed 20 specs, each a part of the input loop a new game would have to
  work round:
  - dress.spec asserted the frame fixture's own dress (face, watching/liked/kept, `?dress=over`) on any framed game, and
    its clear-ink test found END TURN's words only under the fixture's `span > span`. Now generic for any framed game;
    the fixture's own checks run where the game says it plants its dress (`__yard.game.dressPlants`, stub-frame's hooks).
  - intro.spec held that nothing is over the page after the introduction; a scene of the first row follows it.
  - start.spec picked a run page under a scene panel and clicked a stop through it; play.spec opened the settings through
    a scene panel a reload opens on again; fan.spec read cards under a scene panel. Each now goes on from (or skips) a
    page with a panel over it.
- Also found: the bench's adapter to the template's model lacked `scene` (packages/shell/test/bench typecheck); the
  shell test's typed import of the template's index reached React through the shell's project. Both mended.
- The bench fixture's own hand fanned too (handRow, spines, the template's peek); its template moment frames, failing
  at the base too, left out; hand.spec skips keys and touch for a drag-only hand; fan.spec opens the page afresh per
  frame (the plant's moved elements were reused by the next frame on the bench).
- Merged origin/yard-trunk at cc8387312 (Her Mark's Act 2; no file of mine touched). Final runs on the merged head in
  yard-hr-scratch/b/final/m: two chains, browser loops (one game at a time) and the rest. A first loop chain failed on
  a server left on the port by a loop I had stopped (my own process); rerun.
- Final: every run on the merged head green as the report's table says; the scratch game and the base worktree removed;
  merged the trunk again at 8758c8f71 (LN72 and run records; ledger kept both sides), ledger check and harness suite
  rerun.
