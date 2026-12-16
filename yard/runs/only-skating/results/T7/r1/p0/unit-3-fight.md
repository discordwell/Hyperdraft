# T7 r1 p0: unit-3-fight

Stage T7 (the slice) of `only-skating`, round 1, the architect's unit "fight". Lane: graphics. My changes are
uncommitted. Paths are from the lane's root; `client/` is `yard/games/only-skating/client/`.

## What is done

Six files, the unit's paths and no others: `client/table.tsx`, `client/line.tsx`, `client/fight.tsx`,
`client/gestures.tsx`, `client/test/fight.test.tsx` (new, 20 tests) and `client/test/hand.test.tsx` (moved to the new
layout, 3 tests). All 23 pass on the lane's client as it stands. `tsc -p games/only-skating/client` and
`tsc -p games/only-skating/client/test` are clean.

**table.tsx** (`layoutOf: LayoutOf`, `sceneOf: SceneOf`, the plates and intents, `faceOf: FaceOf`):

- The layout. The stage fills the page between the run bar (40, bar.tsx's height) and the hand's band (200).
  - The feet stand as low as the plates and the line leave room: 0.57 of the screen at 1024 by 768 and 0.63 at 1440
    by 900. The style's composed fight stands them at 0.61.
  - Scuff stands at 0.17 of the width. The foes share 0.44 of the width to the right edge, which puts two at 0.58 and
    0.86 (the art tables say 0.6 and 0.84).
  - Height is by party, in Scuffs (keys.ts `FOES`): the Levy 1.2, and the Unbending, Greedyguts and Attendants 1.5. A
    hard fight's foe is 0.3 more, a boss 1.5 and the Teeming 0.6. The 1.5 fills the room up to the intents' row.
  - So the tallest figure stands 30% (1024 by 768) to 53% (1440 by 900) of the screen, over `screen.figure-size`'s
    20.8%. With only Teeming, Scuff alone stands 30%.
- Under the feet: each plate. Under the plates: the line, one row from x 16 to 0.62 of the width, 44 tall.
- The band: the Energy wheel and the piles, the hand (`slotsOf`, five slots of 120 by 170), UNDO and the sticker.
- `sceneOf`:
  - figures `hero` with art `player`, and `e<uid>` by `look.figureArt`;
  - `look.backdrop` for the case and act;
  - `LIFTS` by art key, weights by role, `bandTop`.
- Intents (`intentOf`) are a glyph and a number:
  - a hit by the party's want: the Levy's sack, the Greedyguts' jaw, the Attendants' broom, the Sisters' bell, the
    Unbending's hammer, else a burst; a `loot` hit is a sack and a `cue` hit a cue;
  - Block is armour;
  - the foes' line and debt words by act: whistle, net, fee, heave, wheel (seize), sign, broom (polish), roped,
    grabbed, sand, floor (eat), bell (penance), strongbox (load), debt (push).
  - Each chip's tooltip is its own part's words. facts.tsx `figures` already reads these chips.
- Plates:
  - Her plate: the game's statuses, her marks (Grabbed, Roped, Whistled, Winded) and the debts' crack with its count.
  - A foe's plate: its statuses with the status table's own sentence, the tricks it seized from her, and the gift a
    Bailiff stands for.
- Card faces: art by `look.cardArt`. The glyph is the trick's kind: flip is stairs, grind is rail, grab is hold, spin
  is spin and plain is line. A card that is not a trick shows the guard.

**line.tsx**:

- `Line`, the line under the plates, is `data-zone="line"` (where a trick flies) and `data-control="line"`. Dragged
  onto a foe's `data-drop`, it lands there. A drop anywhere else springs back.
  - It shows the spot (struck out while closed), a chip per trick with its kind's glyph and `+adds`, the count
    (`VALUE.line`), spin in degrees with its multiplier, ringed twice at 720 (`VALUE.spin`, which facts gives in
    degrees), Ridden, Hold with spent pips, and the sand.
  - When the row has no room, the newest tricks fold into one dashed chip of what they add, so no chip is cut.
- `LandMark` stands at a foe's feet: a rose ring with `line.lands` for that foe (`VALUE.lands(uid)`), the button that
  lands there.
  - It claims `hits` on each foe in `End.took` and `costs` on her health and coin (`End.after`). The engine unit's
    `took` is the health each foe is down by her next turn, so a mend in their turn is counted.
  - A 720 that lets a debt go shows the gods' crack (`--game-uv`).
  - It is drawn only while its key is legal, and only once its foe stands (presence).
- `Sticker` carries the newest turn's `sticker`. It says "Ride on" with a line open and "End turn" with none, and
  claims `costs` on her health and coin. Its badge shows what a ride meets: bail, hold, the save (relic), or unknown
  when an intent is hidden.
  - When she cannot ride with a line open, it is drawn off, dark with a dashed rose edge (not faded, for contrast), and
    `noRide` is behind its hover.
  - It is 150 wide, so UNDO and the sticker fit the band's right column at 1024.

**fight.tsx** (`Fight`, `fightKeys`):

- The page draws bar.tsx's `RunBar`, the stage's drop, her plate, each foe's drop zone, intent row, plate and landing
  mark, the line, and the band: the Energy wheel with the word under it, the piles, the hand as the template laid it
  (peek, aim, drag), UNDO, and the sticker. DONE takes the sticker's place under a pending choice.
- A card with no target is dragged onto the stage, and an aimed card onto its foe or picked up and its plate pressed.
- A number is blank until the fight's first turn folds in. Nothing of a foe is drawn before the presented view holds
  it.
- E presses the newest turn's sticker. views.tsx already wires `fightKeys`, `Fight` and `sceneOf`.

**gestures.tsx**: the architect's gesture table.

| Action | Gesture |
|---|---|
| `play:<uid>` with no target | drag the hand card onto the stage |
| `play:<uid>` aimed | drag the hand card onto `e<target>` |
| `endTurn:land:<uid>` | drag `[data-control="line"]` onto `e<uid>` |
| `endTurn:ride`, `endTurn:` | click `[data-control="end-turn"]` |
| anything else | click `[data-action-key]` |

**Words at rest** on the fight are the card names, "Energy" and the sticker's two words. Every sentence is behind a
hover, said plainly (WORDS.md; no workshop words; the sticker's words are not on VOICE.md's list).

**The tests** (`test/fight.test.tsx`):

- With three troopers, the parts lie apart and inside the box at every grid size. The tallest figure clears half the
  figure band for three troopers, six Teeming, the Pay Wagon and the Unbending Captain. A trooper stands 1.2 of Scuff
  and the big ones 1.5.
- In the plan's example turn 1 (the Pay Wagon and the Bailiff for Speed), every legal action's gesture targets are on
  the page at 1024 by 768 and at 1440 by 900.
- Every landing and sticker claim drawn in three fights holds to the engine's own step (the harness sweep's `heldTo`).
- A landing mark stands on each foe, only on the grabber while she is Grabbed, and on no foe with an empty line.
- The sticker says "Ride on" or "End turn" with the right key, and is off with `noRide` while Grabbed.
- Every glyph the fight draws is in `GLYPHS` or `PARTY_FACES`. A trooper's hits are sacks with their numbers.

## For the integrator

- **Two client tests fail, both on one fault, and the fix is in facts.tsx** (the frames unit's path):
  `test/pages.test.tsx` and `test/frame-claims.test.tsx`.
  - Ask Them costs 0 and gives 2 energy. The hand's cost mark claims `costs 0 of energy`, which is the template's
    claim and true of what the play pays. The sweep reads the claim as energy before against after, and reads 3 to 5.
  - The mothlight client answers this with the facts' `paid` hook. Add it to `facts`:
    `paid: (field, log) => { if (field !== VALUE.energy) return undefined; for (const cue of cuesOf(log)) if (cue.t === "event" && cue.event.e === "energy") return Math.max(0, -cue.event.delta); return 0; }`
    (`cuesOf` from yard/packages/shell/src/game.ts).
  - These two tests are the regression tests for it.
- **The bar's height is in two places**: table.tsx `BAR_H` and bar.tsx `BAR_H`, both 40. A shape change would hold it
  in `shape.tsx` once.
- **offer.tsx `GODS_INK`** is `var(--game-gods, var(--focus))`. The skin defines no `--game-gods`, so the gods' edge
  draws in rose. The skin's violet is `--game-uv` (skin.tsx `PALETTE.uv`). That is the pages unit's file.
- **Trick kinds borrow glyphs.** `GLYPHS` has no glyph for a flip, grind or grab, so they wear the spot shape that
  favours them (stairs, rail) and Hold. A shape change could add `flip`, `grind` and `grab` for the look unit to draw.

## Asks

- Filed **`T7-onoff-count`** to harness. `screen.glyphs` faults every status chip the shell draws by its glyph alone
  (`Words.statusCounts` "none", drawn so since harness HV-c) as "shows no count". The facts walker reads a chip's count
  as the first number in its text, and such a chip has none. Rattled, Slowed, her marks and a Bailiff's gift are drawn
  this way, so any frame that shows one fails the gate until the ask is answered.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The feet stand from the band up: 0.57 of the screen at 1024 by 768 and 0.63 at 1440 by 900 | Exactly 0.62 of the stage (0.47 of the screen) | The style's composed fight stands them at 0.61 of the screen with figures about half its height; 0.62 of a stage above the band stood Scuff at 23% | table.tsx `UNDER`, `LINE_H` |
| 2 | The line is one row under the plates, from under Scuff to 0.62 of the width | Two rows under her plate only | One row leaves the figures 50 px taller, and the line reads left to right: tricks, count, spin | table.tsx `layoutOf` `line`; line.tsx `Line` |
| 3 | A landing mark is a rose ring at the foe's feet | On the plate, or beside the intent over the head | The line is dragged down there onto the foe; the ring reads as where it lands and stays clear of the intent and the plate's numbers | table.tsx `land` |
| 4 | Intent glyphs: the four wants the packet names (sack, jaw, broom, bell), the Unbending's hammer, a burst for the rest, and each act its own glyph | One hit glyph for all | Packet section 4: "the symbols are the parties' wants" | table.tsx `WANT`, `MECH_GLYPH` |
| 5 | Trick kinds wear stairs, rail, hold and spin | New glyphs | `GLYPHS` is closed; a grind's rail matches the spot's rail, so the player sees which chips the spot pays | table.tsx `KIND_GLYPH` |
| 6 | Party heights in Scuffs (table.tsx `PARTY_SCALE`) | One height for every foe | Packet sections 3 and 4 | `PARTY_SCALE`, `scaleOf` |
| 7 | Her marks are chips by glyph alone, like the pack's Rattled and Slowed | A count of 1 | Ask T7-shaken-count: "Shaken 1" read wrong | table.tsx `markChips` |
| 8 | The sticker off is dark with a dashed rose edge | Faded | A faded rose under paper words reads under the 2.5:1 contrast floor | line.tsx `Sticker` |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN373, 53 rows, none added while I
worked. Taken: LN258 to LN261, LN266, LN269 and LN273 (the intents by the parties' wants); LN262 to LN264 (the debts'
crack and the 720's crack on a landing); LN281 and LN314 (silver for the metal dead is the look unit's; the stage's
dark ground is the look's, and my layout stands figures on it); LN329, LN331, LN343 and LN369 (stable figure ids,
Scuff's art `player`, the stage moved by beats, the renderer slot untouched, `sceneOf` as the stage sample's scene);
LN372 (the screen, controls and plain stage, with no picture painted). The rest are other units' or stages' rows; the
result lists each.

## Open

- `screen.glyphs` fails any frame with an on/off status chip until ask `T7-onoff-count` is answered.
- The two claim tests fail until facts.tsx has `paid`.

## Left

- Recipe steps 5 to 9 (the drawing and input loops, the composed screens, the stage sample, the gate): the
  integrator's.
- The landing mark sits over the foe's feet. Whether that hides a painted figure's board is for the lookers and Codex's
  stage to judge.
