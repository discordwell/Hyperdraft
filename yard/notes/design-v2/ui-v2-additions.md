# The combat screen, version 2: the four drawings it lacked

Drawn 2026-12-04 at the start of the screen work, as the maintainer's ruling 6 asks (`rulings.md`; audit 2.1 items 1 to 4 and 6.6). Each is designed in `ui-v2.md`'s own language: the chip families of D1, the arrive glyph of D12, the band's slanted "or" rule of D11, the nameless plates of D8. Each was mocked the way the others were, from a state shaped like the observation, over the finished art, and looked at in both sizes before this was written.

Mocks: `additions/` (rebuild with `node notes/design-v2/additions/tools/glyphs.ts && node notes/design-v2/additions/tools/build.mjs`, from `yard/`, with `YARD_ART_OUT` set to the finals). The tools are copies of `art-runs/yard-noir/review/ui-v2/final/tools/`, extended for these four, and they draw the client's own symbols (`glyphs.js` is generated from `packages/client/src/shared/theme/symbols.ts`). The committed pictures are the 1440 by 900 shots as WebP; the PNGs at both sizes and the grey colour-measure copies are written beside them on a build.

## 1. The aim preview: what a killing blow brings (rules 180 to 182, D13)

**Decision.** While a card is aimed and the engine's play preview says it takes the target to 0 HP, and the target is the last enemy standing, a paper tag hangs at the end of the target's HP bar: the arrive glyph, the faces of who comes in, and their count. It reads `observation.ifCleared`:

| `ifCleared.then` | The tag | Its tooltip |
|---|---|---|
| `next` | Paper: the arrive glyph, a face per arrival, the count (`a1-aim-next`). | **Kills him · 1 Ragpicker comes in.** The room is clear, so the next wave comes in at once. |
| `again` | Paper: the again glyph (the door with a ring arrowing back in), the faces, the count (`a3-aim-again`). | **Kills him · 2 Goons come in again.** They come back each time the room is cleared. |
| `passed` | Yellow, the case family: the folder with its tick, no count (`a2-aim-passed`). | **Kills him · the case is passed.** Beating everyone here closes the case. Nothing extra for it. |

**Why there.** Augie's bar ends in the heart tag, what ending the turn costs him (D7). The target's bar ends in this tag, what this blow brings. The eye reads the two the same way: the cost sits at the end of a bar. Over the head, where the mock first put it, it fought the intent chip for the same place and covered the target's face.

**Why this language.** The tag is the tell's chip (D12) on paper, because it brings someone in: the paper family. It is the same chip the window shows when the wave's tell is up, so a player who has seen one reads the other. `passed` is yellow because it changes the case, as D1 says yellow does.

**What it never shows.** Nothing while no blow is lethal, and nothing on a target that is not the last one standing, because then a kill brings no one (rule 180 pulls only on a cleared room). The rings: every enemy the card can reach wears a dashed red ring at its feet, the target a solid one, and the card is lifted with a dashed line to the target's chest.

**Data.** `ifCleared` (core2-observation) and the client's play preview on `publicSample` for lethality. No new field.

## 2. The two-way step: either way fills it (rule 37, narrowed)

**Decision.** A step with two ways is one tile with its name over it, split by the band's slanted "or" rule in red: the Defeat burst with the enemy's face on one side, the symbol way's glyphs and pips on the other (`b-two-way`, the Ragman's Cart's *The good coat*: "Defeat the Ragpicker, or 3 of lips or book"). Its tooltip: **The good coat · either way.** Defeat the Ragpicker, or 3 of lips or book: whichever comes first.

**Why not two tiles.** D9's "+" between tiles in one tray means all of them; two tiles here would read as both. One tile says one step. The red slant is the band's own "or" rule (D11's, before the fist), drawn heavy and red so it is not taken for the thin slash that already sits between two accepted symbols ("lips / book" means either symbol). The burst keeps D9's look for a Defeat, so a player who knows Big Sal's burst knows this one.

**Data.** `StepView.goals` (a `defeat` goal and a `symbols` goal) and `placed`. No new field. Two Act 1 cases use it: the Ragman's Cart and the Water Tower.

## 3. The rival's meter (rule 60)

**Decision.** At the band's end, after a thin rule, a case-yellow tile: the face of the enemy who advances it, a row of boxes (filled slate, still open as outlines), a chevron, and the glyph of what a full meter does (`c-rival-meter`, Sorkin's runner: 1 of 3, the clue glyph because a full meter sets a story flag). The box his shown Advance would fill is dashed, from the `advance` part of his intent, the same way a ghost pip shows a staged spend. Its tooltip: **The runner reaches the Ragman · 1 of 3.** Full: {the result}. Beat the runner and it stops.

**Why yellow, not red.** The runner's Advance chip is yellow in ui-v2 (section 5: "The runner (new) | yellow advance +1"), because a full meter changes the case (D1). A red meter beside a yellow chip, which the first mock drew, said two things about one threat. The meter's danger is told by its end glyph and its tooltip.

**Why a face.** The meter belongs to someone on the board, and killing him stops it. The face ties the boxes to the figure who fills them, with no name (D8).

**Data.** Today's `meter {name, result, filled, size}` gives the boxes and the title. It lacks who advances it (for the face) and the result as data (for the glyph); its `result` is "Set *ragman_warned*", a flag id, not words a player reads. Asked in `../screen-core-asks.md` item 1. Until it lands, the tile draws the boxes and the chevron and leaves the face and the end glyph out.

## 4. A cast enemy's face on its plate (rule 146)

**Decision.** An enemy with a cast name wears a 34-pixel disc of that person's bust at the left of its plate, cream-ringed, the plate's HP after it (`d-cast-faces`: the Ledger Cage's two Debtors, June Lacey and Leon Hatch, on the Mugger's sprite). Its tooltip: **June Lacey · Debtor 1.** 8 of 8. Click for its pattern. A cast with no bust ("a yard man") shows no disc.

**Why a disc on the plate.** D8 took names off plates; the picture says who it is. A cast enemy is the one case where the sprite cannot say it, because the Debtor wears the Mugger's art (story section 10). The bust is a picture, not a name, so D8 stands, and the person the run met is on the screen where the boss's first beat (talking them out of the fight) needs them. Over the head, the disc would fight the intent chip.

**Data.** `EnemyView.cast` and the client's `CAST` table (`assets/cast.ts`, name to bust). No new field. A waiting figure's cast is shown only once fixed (core2-observation), so a Debtor rolled from the cases closed gets his disc as he comes in.

## Looked at, and fixed before this was written

- The aim tag first hung over the target's knees and then over his head; it now ends his bar.
- The aimed card's lift took it under the stage's edge and hid its name; it lifts 14 pixels, as the other mocks lift a card.
- The again glyph's first loop read as a letter C beside the door; it is a ring arrowing back in at the door (the symbol sheet, `packages/client/shots/v2/symbols-1440x900.png`).
- The two-way step's first divider was the thin slash between accepted symbols, so the tile read "burst or lips or book" with the pips belonging to nobody; it is the band's heavy red "or" rule.
- The meter was red beside the runner's yellow chip; it is yellow.
- A Defeat step filled inside a still-open beat drew as an unfilled burst; it is stamped done (core2-client-asks, A3).

## Colour

Measured on the grey copies (every painting, sprite, card picture and face flat grey), by ui-v2 section 10's buckets, interface pixels only:

| Mock | Near-black | Saturated | Saturated by hue: blue-slate / red / yellow / orange |
|---|---|---|---|
| a1-aim-next | 3.5% | 64% | 86.5 / 9.1 / 3.2 / 1.2 |
| a2-aim-passed | 3.6% | 62% | 83.0 / 9.5 / 6.3 / 1.0 |
| a3-aim-again | 3.5% | 66% | 84.4 / 9.1 / 5.6 / 0.9 |
| b-two-way | 4.1% | 61% | 84.3 / 10.0 / 4.6 / 1.2 |
| c-rival-meter | 3.8% | 61% | 82.5 / 8.2 / 8.3 / 1.1 |
| d-cast-faces | 3.7% | 61% | 86.1 / 10.2 / 2.7 / 1.0 |

Inside ui-v2's ranges. Orange is the anti-aliased edge where red meets yellow (the burst, the pennant), at about 1%.
