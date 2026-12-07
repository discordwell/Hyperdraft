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

Each fault at its cause, with the test that fails on the code before it:

1. Coach notes (run/hub/Margin.tsx). Causes: the note's left was `max(12, middle - 120)` with no right bound, and the
   layer found a note's thing even under a day off's look (the place stays in the page, inert, under the look). Fix:
   the note's width is measured and it is held inside the design box; `find` skips a thing inside `[inert]`, so a
   covered thing's note waits. gfx/input/notes.spec.ts: the spend note and "Days off are earned" inside 1024 by 768;
   no note over Rest's, Study's or the Fence's look, and the office's note back after each.
2. END TURN during a choice (encounter/styles.ts). Cause: the choice-trays fix drew the disabled button with the ready
   cloth at full strength (so it did not read as the turn over). Fix: the ready cloth at half strength. checks.ts
   `choice`: END TURN's button over 0.7 opacity during a choice fails every choice frame of the old code.
3. Reward offers (run/style.ts). Cause: `288px 1fr` columns centre the offers in the column right of the receipt, 156
   design px right of the screen's middle. Fix: `minmax(240px, 1fr) auto minmax(0, 1fr)`, the receipt at most 288:
   centred at 1440 and above (the receipt 266 wide there); at 1280 the receipt keeps 240 and the offers sit as near the
   middle as that allows. tidy.spec.ts at 1920 by 1080 and 1440 by 900, within 4 px.
4. Window chips (encounter/WindowList.tsx). Cause: the list wrapped without bound between the burst and the piles.
   Fix: the list takes that room (flex 1, overflow hidden) and drops a chip at a time, "+N" in its place, until the
   last chip fits; the front card always shows; "+N" opens the window drawer. tidy.spec.ts at 1024 by 768 and 1440 by
   900 on client-scry-twelve after its third scry (a window of ten): every chip above the pile counters, +N opens it.
5. Office plaques (run/hub/style.ts). Cause: `.hot-label` had `pointer-events: none`, and it hangs below its box.
   Fix: the plaque takes presses (it is inside its button). tidy.spec.ts clicks STUDY's, DECK's and CASE FILE's plaque
   below each box.
6. Study (run/Study.tsx, shared/ui/ScrollMore.tsx). Cause: an overflow-y grid with no cue (and hidden scrollbars on a
   Mac). Fix: a strip under the grid with a down chevron while more is below; a press scrolls on; gone at the end. A
   first version faded over the cut row and the contrast check failed its words: the strip covers nothing.
   tidy.spec.ts at 1280 by 900 (five to a row, twelve upgrades, three rows). "Days off are earned" at 1024 is fault 1's.
7. "Deal 5 damage 0 times." (core text/grammar.ts `hitsPhrase`). A counted number of hits that comes to 0 keeps its
   words: "Deal 5 damage once for each card you played this turn."; 1 is "Deal 5 damage.", 3 "3 times". core
   test/text/render.test.ts. No committed trace or wiki page held the old words; `pnpm game` green (wiki:check 403
   pages).
9. Scry shuffle marks (encounter/ScryPanel.tsx). The header's mark, the discard glyph on the numbers and both
   tooltips' words are gone; the text game's ", after your discard pile was shuffled in" too (the same mark in words;
   protocol test). `shuffledAt` stays in the observation: core's example checks and the wiki's rule-90 example read it.
   scry.spec.ts: the four new cards' numbers drawn alike, no tooltip says shuffled.

8. Below 1024 by 768 (shared/layout/screens.ts MIN_SCALE 0.6): not readable at the floor. Measured on the screen at
   615 by 461 (60%), 820 by 615 (80%) and 1024 by 768 (shots/tidy/floor/), the smallest and median text in CSS px:
   fight 6.6 and 9.0, 8.8 and 12, 11 and 15; reward 6.6 and 8.4, 8.8 and 11.2; office 5.1 and 7.2, 6.8 and 9.6, 8.5 and
   12. At 60% a card's rules are about 8 px, its type tag and keywords 6.6, the office's plaques 5: not readable. At 80%
   the fight and the reward read (smallest 8.8, rules 11 to 12). Recommendation: the floor at 0.8, not a rearranged
   small layout (the narrow box is already the compact layout; a phone layout is a different product). Also the ask
   below the floor says "Turn the device to landscape" to a phone already in landscape (844 by 390 is 0.51): it should
   say to widen the window when the viewport is already landscape. Both are resize behaviour, yard-ux's: not changed
   here.

The palette checks failed at this head on the rarity step's inks (the frames re-recorded after the core change show
hands of rares): skin B's gold #DCA935 is 42 degrees, the check's orange (15 to 45), 2.1% of a late hand's interface;
skin A's rare drew amber, a second hue in Acts 2 and 3. Skin B's gold is now #C9A52C (46 degrees, deeper than the
cost disc's lemon, which parts them); skin A's rare is the act's spot (one hue).

Loops: `pnpm game` green (315 s, 3087 tests), `pnpm game:frames` re-recorded, `pnpm gfx` green (374 frames, 725
pictures, 0 failing), `pnpm gfx:input` green (130 tests).

### The look's defects (fourth launch, 2026-12-06 evening)

The look (notes/tidy-look.md, 2f1c47ca) met the rarity sentence and faults 1 to 6, 8 and 9; 7 partly. This launch
fixes its eight defects and the late note's item 10 (every enemy shows its pattern, owner-late-notes.md). Plan, each at
its cause with a test that fails on the code before it:

1. Counted amounts at 0 (Paper Trail, Dutch Courage, Snap Judgment): core grammar `quantity`, the rule hitsPhrase
   already has. core render test.
2. + late item 10: which enemies show their pattern on hover and on the wiki, and why not; fix at the cause; a wiki
   check and a client check that fail when any content enemy lacks either.
3. Coach notes on the screen's own things (office caption at 1024, case pages' edge, a map pin, HP bars, under the
   scry panel, a speech line). Margin.tsx placement.
4. Greyscale uncommon against rare in an overlapped hand: the frames' greys.
5. Study's squeezed names beside a changed cost.
6. Reward at 1280 by 800, 53.5 px right.
7. Habits in play carry no rarity.
8. Wiki: upgraded faces' frame, "the swingiest cards", the gold.

Done:

1. Counted amounts at 0 (core text/grammar.ts). Cause: `quantity` showed any counted amount as its number in combat,
   0 included, where hitsPhrase already kept the words at 0. Fix: one rule for both (`countedShown`): a counted
   amount that comes to 0 shows its words ("Deal 3 damage for each card in your window.", "Gain Grit equal to your
   Drunk.", "Gain energy equal to the number of cards you played this turn."). core render test (fails on the old
   grammar: "Deal 0 damage.").
2. Item 10, every enemy's pattern. What showed it before: an enemy on the board, by a click on its plate (the panel:
   pattern and WIKI); its plate's hover said only "Click: what it does now, and its pattern."; its figure answered a
   right-click only; a figure of a wave still to come said "Not in the fight yet." and nothing else (no pattern, no
   wiki, a click did nothing); the Scene showed its move now and no pattern. The wiki: all 40 enemies have a page with
   their pattern, but a case's own swap (a swapAction in a step's or an optional's effect) was never said on the
   enemy's page: Mayor Hale's "Harrow Endures, Alone: gains 1 Grit" (Talk Dot down) was named and never explained;
   the Picket Captain's and the Chorister's case swaps were not said either. No pattern is hidden by a rule: V34f
   (the boss relic Smoked Glasses, "You cannot see enemy intents.") hides what an enemy does now, not its pattern, which the wiki
   prints; under it the pattern shows with no move ringed.
   Fix: core plan.ts reads a pattern for any actor (`waitingPattern` reads a waiting enemy on a copy of the fight with
   it come in now; `scenePattern` the Scene's). The client's tooltip can carry a drawing under its words (Tip.tsx
   `extra`); encounter/Pattern.tsx draws the pattern row the panel drew, and every enemy tooltip carries it: the
   plate's, the figure's (anchored by the plate), the intent chips', a waiting figure's, the Scene's chips'. A click on
   any of them opens its panel with WIKI (a waiting figure's: its enemy page; the Scene's: its case page's
   `#scene`). The wiki prints each case swap on the enemy's page ("In Under Crown Hill, once the optional step “Talk
   Dot down” fills, Harrow Endures, Alone: gains 1 Grit replaces Harrow Endures for the rest of the fight.").
   Checks: wiki `checkPatterns` (every enemy's page prints every move as the screen prints it, every acting Scene's
   case page every move that does something; it failed on Hale before the wiki fix); client
   test/encounter/patterns.test.ts (every content enemy, waiting and on the board, and every acting Scene: the
   tooltip's row holds every move); gfx/input/patterns.spec.ts (hover and press on a waiting figure, an enemy's
   figure, plate and chips, the Scene's chips).
3. Coach notes on the screen's own things (run/hub/Margin.tsx, note-place.ts). Cause: a note always stood above its
   thing, or below it when the thing was near the top, whatever stood there. Fix: placeNote tries places around the
   thing, nearest first (above, below, right, left; centred, then flush with either end; rings 40 px further out),
   held inside the window, and takes the first over none of the screen's own words, faces and numbers (KEEP_CLEAR: the
   run bar, the office's caption and plaques, pins and their tags, the case band, plates, intent chips, tells, the
   Scene's chips, speech lines, the hand, END TURN) or the pages and panels drawn over the screen (COVERS), else the
   one over the least. A thing more than half under a page or panel waits for it. A thing is read with its hanging
   label (THE MAP's plaque). The arrow runs from the note's facing edge to the thing's. Tests: test/run/note-place.test.ts
   (the look's 1024 office caption and 1440 page, in design px); gfx/input/notes.spec.ts walks every note shown in the
   first office, the map and a three-enemy fight at 1024, 1440 and 1920 and holds each clear (on the old placement the
   office's note on the caption at 1024 and the spend note on three plates fail). shots/tidy/notes/.
4. Greyscale uncommon against rare in an overlapped hand (theme/skin-b.ts, card/rarity.tsx). Cause: both frames were
   light (steel 0.44, gold 0.40 luminance), and the steel 1.8:1 on the cream face. Fix: Spire's convention in this
   skin's print: an uncommon's frame is a middle blue (#3F78B0, 0.18), between the slate frame (0.03) and the gold
   (0.40), 3.9:1 on the face; its corner stays light, a pale blue (#A6C8EA) with a slate diamond, so it stands off the
   type bar under it as the gold corner does. The skin's rarity ink has a frame apart from its corner (skin A keeps
   one steel). The tooltip's legend speaks in shapes ("A small corner and a diamond."), true in either skin.
   test/shared/contrast.test.ts: the three frames 1.5:1 or more apart, each marked frame 2:1 on the face (steel failed
   both). rarity.spec.ts's greyscale corner measure used one mid-grey threshold, which measured the frame's colour
   (the old steel frame inside the crop was most of its difference); it now parts three tones (dark ink, light ink,
   paper) and holds the corners apart by shape.
8. The wiki (packages/wiki/src/site): its inks are the game's (blue frame, pale blue corner, #C9A52C gold; a client test
   holds them equal), an upgraded face keeps its rarity's frame (its `:not(.card-up)` gave it the red frame) and shows
   the upgrade by its red shadow, cost and caption, and the legend says only what is true ("Offered seldom."; "the
   swingiest cards" is gone).
5. Study's squeezed names (shared/ui/card/Card.tsx). Cause: a name stepped down on one line to 11 px before it would
   wrap, and an upgrade whose cost changes draws two discs beside the corner. Fix: nameSteps: one line down to 14 px
   (13 narrow), then a name of two words or more on two lines at 15 and 14 (14 and 13), then smaller. The Long Con+ and
   Crime Scene+ wrap at 15; Rumor Mill+ keeps one line at 14. tidy.spec.ts at 1440 and 1024 on a Study save with the
   three dealt (old code: 11 px).
6. The reward at 1280 by 800 (run/style.ts). Cause: the receipt's column held 240 px, more than the side room three
   card offers leave at 1280 (196). Fix: the receipt narrows to 190 before the offers move off the middle; at 1280 its
   words still fit ("DOWN IN THE WINE CELLAR" wraps to two lines). tidy.spec.ts: the card offers' middle within 4 px at
   1280 by 800 too, and the wine cellar's reward with its receipt whole beside them. A relic reward's three 300 px
   offers at 1280 leave 122 px a side, so the receipt still holds them about 68 px right (118 before): not the look's
   finding, left.
7. Habits in play (encounter/InPlayRail.tsx). Cause: the plaque was a name label with no rarity. Fix: a plaque carries
   its card's rarity as a face does: its sides in the rarity's frame ink and the printed corner on its top right,
   scaled to a line's height (RarityCorner `fit`: a rare's 20 px, an uncommon's in proportion). checks.ts `rarity`
   holds every plaque in every frame to its rarity (its corner, inside it; its sides' ink); the old plaques fail it
   ("drawn as no rarity") on every frame with a Habit in play. Seen on encounter/greedy/7400115/11 (Old Partner).
Already there before this change (the look's one-liners):
- The hand choice's banner over the plates (encounter/ChoiceBanner.tsx). Cause: it stood at the table's top, 56 px
  high, inside the plates' row, which runs down to the table. Fix: it stands on the plates' row (its foot 6 px above
  the highest plate), in the clear stretch between Augie and the enemies (layout.midStage), at its words' width, and
  over the stage above the hand's middle where that stretch is narrower than 360. checks.ts `choice`: the banner
  stands over no plate or any part of one (every choice frame of the old code fails it).
- The closed day off's coach note said "Days off are earned: close a case first.", false right after the first case
  (the bar was a lead not yet followed this act). It now says "Closed today. Point at it for why.": the place's own
  tooltip gives the observation's reason. A wording change: no test.
- Below the 0.6 floor the prompt tells a phone already in landscape to turn: resize behaviour, yard-ux's. Left.

Loops at 65bc5b74: `pnpm game:frames` re-recorded (core's text changed), `pnpm game` green (568 s, 3089 tests,
wiki:check 403 pages with the new pattern check), `pnpm gfx` green (374 frames, 725 pictures, 0 failing; drawn 20),
`pnpm gfx:input` green (143 tests). Screenshots (git ignores shots/): shots/tidy/patterns/ (a waiting figure, an
enemy's figure, plate and chips, the Scene: tooltip and panel each), shots/tidy/notes/ (every note in the office, the
map and a three-enemy fight at 1024, 1440, 1920), shots/tidy/study-names-*.png, shots/tidy/reward-*.png,
shots/tidy/rarity-hand/ (an overlapped hand of eight in colour and greyscale), shots/rarity/chosen-*.png. Seen while
drawing one frame alone at every size: run/greedy/regular/1057655/211 in skin A at 1440 has "+1" at 1.47:1; the full
loop never draws that picture, and nothing here touches skin A's chips: left.
