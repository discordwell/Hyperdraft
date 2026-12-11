# T7 r1 p0: unit-5-dress

Unit "dress" of the architect's plan, in the graphics lane (`yard-trunk-lanes/graphics`). Paths are from the lane's
`yard/` folder. My changes are uncommitted. I wrote only `games/beast/client/dress.tsx` and
`games/beast/client/test/dress.test.tsx`, and this report and my notes.

## What is built

`DRESS` in `games/beast/client/dress.tsx`: every page is his video as it is watched, on a made-up site with no name.
LN17 and LN18 are built first as given, with dated comments on the file's head.

- **The window.** The picture stands in a rounded window (radius 22) on the site's paper page, 10 in from the sides
  and 6 under the dressed bar. The bar is the run bar and the Route line: `DRESSED_BAR = BAR_H + PROGRESS_H`, with
  `BAR_H` from `table.tsx`.
- **The bar's dress.** The host's face (`ART.face`). An eye and 214. His thumbs-up and 1. A bell and `n subscribed`,
  where `n` is what is in his cells this run. The bell is drawn only when the observation gives that count (see
  "Changes asked").
- **The chapter.** "Act 1 · The Deep Cells" in the bar's middle, from the pack's act name. Under 1200 design px wide,
  the place alone. It is marked `data-dress="item"`.
- **The Route line.** Three parts, one for each act. Each earlier act is full. This act fills by the plan's rows he
  has left behind, out of all of them with the last fight's row. The room he stands in counts once its fight is over,
  so the first fight's Route is empty.
- **The captions.** Each room's lines come from the bible: the lines of its scene up to the first one said "after the
  fight", read the same way `content/map.ts` reads them. They play one line a turn from the fight's first turn, and
  the last line stays to the end of the fight. Examples:
  - The Counting Man: "Ninety-nine." / "One hundred! Found you!" / "No. You're meant to hide."
  - The thousand eyes: "If I can't see him, he isn't there." / "I'm right here!"
  - The cold open's guards: "You first."

  Rooms whose scene plays by row (the lockers, Cell Nine) say nothing over their fight. A line too long for one
  caption is split into its whole sentences, one caption a turn. Every caption is 12 words or fewer, the speaker's
  name included.
- **`endTurn`.** The play disc (`PlayDisc`, 44 px): a pink chalk triangle with its grain, on a riveted slate-blue
  steel disc. It has no words and no style sheet, so the control still says End turn.
- **`byEndTurn`** (new member of `Dress`). "Like & subscribe" in his pink chalk, with a chalk arrow pointing down
  (LN27). It is marked `data-dress="item"`, takes no pointer, and has no fill or frame. It must stand outside the
  control: the walker counts any text inside a control as that control's words, and a `data-dress` part inside a
  control fails `screen.dress-pressable`.
- **Inks** (`INKS`): taken from the packet's kit. Bottle-green line, his pink and its light core, slate steel, a pale
  ring and the rivets. There is no red or orange.

## Tests

`games/beast/client/test/dress.test.tsx` has 16 tests, all passing. Commands, from `yard/`:

- Tests: `node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/dress.test.tsx`
- Types: `tsc -p games/beast/client` and `tsc -p games/beast/client/test` show no errors in either dress file. The
  other errors in the client project are in other units' files, which are still being written.

What the tests hold:
- No dress part is a control: no button, link, role, tabindex, `data-control`, action key or pointer cursor. Each item
  is a glyph from `GLYPHS`, a number, and at most one word.
- The subscribed appears only from the engine's count.
- Every caption is within `CAPTION_WORDS`, its speaker included. No speaker is named by a bible key.
- The boss's exchange plays in order and holds its last line. Nothing is said before the first turn, off a fight, or
  in a room whose row scene says its lines.
- A control with the disc in it reads exactly "End turn". Neither the disc nor the joke carries a style sheet.
- The joke is two words in his chalk.
- The red-and-orange detector flags a red, an orange and the guards' red pencil, and passes his pink. Every dress ink
  and every colour drawn passes it.
- The window sits under the dressed bar and inside the box at every size of `SIZE_GRID`.
- The first fight's Route is `[0, 0, 0]`, and his room's share fills once he is past it.

Words at rest the dress adds to a fight:
- Wide: 7 (Act, The, Deep, Cells, Route, Like, subscribe).
- Under 1200 wide: 6.
- One more ("subscribed") once the bell is drawn.

## Changes asked

**Of the integrator (contract, `shape.tsx`), with the engine and frames units:**
- Add `readonly inCells: number` to `BeastObs`: what is in his cells this run.
- Add `inCells: "in-cells"` to `VALUE`. It equals `IN_CELLS_FIELD` in dress.tsx.
- engine.tsx `observe` fills it: `blockOf(state.inner.run.mech?.[PEN] ?? { cells: [] }).cells` summed by `heads`, plus
  this fight's `PenView.caught`. On every other page that second part is 0.
- facts.tsx `truth` gives `"in-cells"`.
- Once that lands, replace `IN_CELLS_FIELD` with `VALUE.inCells`. Until then the bar has no bell. Core's observation
  carries the pen's cells only as words (`run.carried`), so the dress cannot show a true count without this field.

**Of the fight unit (`fight.tsx`, `pen.tsx`):**
- Draw `dress.endTurn` inside the end-turn control, beside its label "End turn", as the template does.
- Draw `dress.byEndTurn` outside the control, above it. Draw it only while the control ends the turn, not beside a
  pending choice's DONE.
- Keep `BAR_H` exported from `table.tsx`. The window's top reads it.

**Of the look unit (`skin.tsx`, `glyphs.tsx`):**
- The skin's frame inks, from packet section 2:
  - `page`: the site's paper `#fafaf2`.
  - `line`: the ink at half weight, `#889e93`.
  - `mark`: his pink `#e23aae`, for the face's ring and the Route's fill.
  - `trough`: steel and paper half and half, `#d9dfd9`.
  - `caption`: the ink's green at 82% with paper text.
- Glyphs `watching`, `liked` and `subscribed`.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The eye shows 214 and the thumbs-up shows 1, with no word; only the bell keeps "subscribed" | The packet's "214 watching" | An eye with a count reads as a view count on any video site. The fight's words-at-rest budget (30) counts the cards, and one word less on every fight helps the bar fit at 1024 | Set the word in `items` |
| 2 | The bell is drawn only when the observation holds what is in his cells | A fixed 12, as on the style mock, or this fight's caught | The packet makes the subscribed what he has caged, "true in the story". A fixed number would claim a count that is false at the run's start | Give the item a constant |
| 3 | Every room's lines said in its fight are captions, his one-liners included | The old things' lines only (architect) | Packet section 2: "What anyone says is the video's captions". The cold open's "You first." makes the first fight read as his video (LN26). The old things' exchanges (LN19) are all in | Filter `FIGHT_LINES` to rooms with a thing's line |
| 4 | One line a turn, the last held | The last line only | `Caption` holds one line, and an exchange reads in its order | Return the last line in `caption` |
| 5 | A line over 12 words is said in its whole sentences, one a turn (Ruth's 25 words in the Room With No Door) | Drop it | WORDS.md rule 6: budget the screen, never the sentence | Drop long lines in `captionsOf` |
| 6 | Two speakers carry short caption names: "A thousand eyes" and "Something" (the thing in the old wing) | The bible's names | `screen.caption-long` counts the speaker's name, and the bible's names put those lines at 14 and 16 words | Edit `CAPTION_NAME` |
| 7 | The joke is a new member, `byEndTurn`, outside the control | Inside `endTurn` (the architect's wording) | Words inside a control are its own; dress inside a control fails `screen.dress`; LN24 and L61 keep End turn plain | None that keeps the joke; drop the member to drop it |
| 8 | The joke says "Like & subscribe" | The cover's "Like & shut the door" | Next to the door's switch, "shut the door" reads as advice about the pen's door; this is two words at rest against four | Change `JOKE` |
| 9 | The chapter drops "Act 1 ·" below 1200 design px by a width query | Always the whole chapter | Packet: the place alone when narrow. From 1024 to 1440 wide the design box is the window's width (`boxFor`). The chapter is no control or region, so the resize sweep's boxes do not move | Change `CHAPTER_NARROW` |

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN44. No rows were added.
- **Taken:** LN12, LN17, LN18, LN19, LN24, LN25, LN26 and LN27, as the result lists.
- **Not mine:** the rest are other units' or other stages'.

## Open

- The bell and its "subscribed" are not drawn until `BeastObs.inCells` exists (Changes asked).

## Left

- Making the bell show once `inCells` lands: the integrator, the engine unit and the frames unit.
- Placing `byEndTurn` beside the play disc: the fight unit or the integrator.
- The skin's frame inks and the three dress glyphs: the look unit.
- Seeing the bar fit at 1024 by 768 with the fight's and the pages' own items, on a drawn frame. My estimate is about
  900 px of 1024. The integrator's `pnpm gfx` and `screen.clipping` read it.
- His camera set down in the room, and the monitors showing him (packet section 2): these are stage pictures, and no
  unit's paths hold them.
