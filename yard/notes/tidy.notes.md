# tidy: rarity on every face, and the client's eight leftover faults

Goal: the owner (2026-12-06, BRIEF 5.14): "card rarity should have a visual indication". Every card face shows its
rarity at a glance, without a word, small, dimmed or upgraded, colour-blind safe, in skin B's pulp print; a rare
offered feels like a find. Then the eight client faults from earlier looks, each fixed at its cause with a test that
fails on today's code.

Worktree yard-hub, branch yard-hub. Leave public/audio/CREDITS.md and src/audio/manifest.gen.ts uncommitted.

## Plan

1. Rarity: three candidates as real cards in the browser, photographed sheets in packages/client/shots/rarity/,
   choose by looking (smallest size, greyscale, beside the type colours); build into the one mark both faces use;
   reward and Fence flourish for a rare; wiki card pages, tooltips, glossary legend; gfx checks.
2. Faults 1 to 8.
3. pnpm game, pnpm gfx, pnpm gfx:input green; commit; push.

## Log

### Rarity (2026-12-06)

Sheets: `packages/client/shots/rarity/` (shots/ is ignored by git: the sheets stay in the worktree, and `pnpm gfx` redraws the `chosen-*` ones). `candidate-<X>-<size>[-grey].png` are the exploration, `chosen-*` the build;
the sheet is the hook `__yard.raritySheet(size, grey)` (src/shared/hooks/rarity-sheet.tsx): a starter, common,
uncommon, rare and special (Junk, Sneaky Pete) card of each type, plain, dimmed (the hand's 0.6 ink veil over a card
that cannot be played) and upgraded, at reward (k 1.6), hand (152 by 212), hand at 1024 (120 by 180) and pile drawer
(CardFace) size.

- A, a stamp by the cost (a roundel on the cost disc's lower right: dot, diamond, star). At 120 px it is 14 px and
  three small roundels read as three blobs; at pile size it sits on the type line and the name. Out.
- B, the name bar's trim (none, one steel rule, a gold rule doubled in cream). The rare's gold rule reads in colour;
  the uncommon's rule is lost on every bar colour, and in greyscale the rules are hairlines. Out.
- C, a printed corner on the frame's top right (steel with a diamond, gold with a star). Reads at a glance at every
  size, survives the veil and the upgrade's inner rule; in greyscale both corners are a light triangle and only the
  glyph tells them apart. Hidden in a 10-card hand, whose overlap shows each card's left 55 to 74 px.
- D (a fourth, to answer C's two faults), the frame in the rarity's ink plus a stud on the corner: the gold frame is
  the strongest single read of all four, and it shows on the left edge of an overlapped hand; but in greyscale steel
  and gold frames are the same light grey and the 15 px studs are too small to part them.
- Chosen: C and D's frame together. Common and starter keep the slate frame and no corner; uncommon a steel frame and
  a small steel corner (17% of the width, at least 22 px) with a diamond; rare a gold frame and a large gold corner
  (23%, at least 28 px) with a star. Greyscale: dark frame and no corner, light frame and a small corner with a
  diamond, light frame and a large corner with a star: shape, not hue. Beside the type bars: the corner sits above the
  bar's right end, the bar's name stops short of it, the cost disc is untouched on the left. The rare's gold is a shade
  deeper and warmer than the cost disc's lemon so the two never read as one. The owner's "less orange" note held: the
  gold is #DCA935, nearer the masthead yellow than the old amber.
- A rare offered (reward, Fence) is a find: printed gold rays behind it fading out, and one glint across it as the
  screen opens (run/style.ts `.find`, off under reduced motion and at Instant). No timer.
- Wiki: the face prints the corner and the frame, the cards table and a card's facts give the glyph and name, and the
  glossary ends with a Rarity legend (glossary.html#rarity). The client's corner has a tooltip: the legend where a
  player points.
- Checks: checks.ts `rarity` on every frame at every size (data-rarity is content's; a marked face carries its corner,
  drawn and inside it, and its frame in the rarity's ink; an unmarked one neither); gfx/drawn/rarity.spec.ts holds
  every sheet face to its row and the three rarities' corners apart in greyscale (ink masks differ in more than 12%).
- The compact face's name now steps down to fit beside the corner (COMBINATION+ ran out of its bar).

### Faults (third launch, 2026-12-06 19:30)

Rarity is committed (4ad9244d), not yet pushed. The brief now has nine faults (9: the scry panel's shuffle marks go,
the owner: "Cards that came in after the shuffle don't need to be specifically marked"). Picking up at fault 1 with
gfx/input/notes.spec.ts written by the launch before. yard-ux's gfx holds port 4831: this run's loops use
YARD_GFX_PORT=4851.
