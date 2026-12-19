# G2 r1 p0, unit 7 `look`: Cell Nine's crowd, four glyphs, and a stand-in for everything the fixture names

Lane: the graphics lane of beast. Notes: `run/notes/G2-r1p0-unit-7-look.md`. Nothing is committed. Paths written:
`yard/games/beast/client/art.tsx`, `client/glyphs.tsx`, `client/skin/cast.ts`, `client/skin/theatre.tsx`,
`client/test/look.test.tsx`. No change to `art/**`, `style/**` or `skin.tsx`. No new picture was painted and no art batch
ran (LN193, LN200): every stand-in is an existing final, or a drawing in code in the kept inks.

## Done

- **Ask `A1-nine-crowd`, answered and closed.** Cell Nine's scene (`scene/a1-late`) now draws the rats on its floor
  (their drawing in code, since they are not painted) and the drain's hands, painted, past them. Both stand right of
  Ruth and face her and him (`NINE_CROWD`). The old `not.toContain("data-crowd")` line in `look.test.tsx` is now a
  regression test: the picture holds both, and the scene's words say "rats and grey hands".
- **The four glyphs**, drawn in the packet's line, with no pink on any of them:
  - `raised` "Raised face": a paper card with two rising chevrons.
  - `videos` "Past videos": stacked frames with a plain triangle in the current colour. The end turn's pink play
    button stays the only pink triangle.
  - `book` "The book": Ruth's cream ring binder.
  - `gate` "Front gate": in the guards' grease pencil, two posts and a braced gate.
- **Stand-ins.** Each key the fixture names now stands on the nearest picture the game has. `art.tsx` `standIns()`
  builds the list below from the fixture's own game.
- **3D.** `makeSmudge` builds SCP-3125: three pale shells with no ink, lit by nothing, writing no depth. It breathes;
  struck, it shrinks; its move spreads it wide. `theatre.tsx` sends `SMUDGE` to it and puts the Director on the Hall
  Monitor's rig. Codex's part of `cast.ts` is unchanged.

## Every stand-in key (for G3 and the 3D redo)

| Key | Stands on |
|---|---|
| `map/act2`, `map/act3` | Act 1's plan, drawn in code: *THE OFFICES · SHEET 2 OF 3* and *THE YARD · SHEET 3 OF 3* |
| `scene/a2-open`, `a2-call`, `a2-mid`, `a2-late`, `a2-close` | the plate `bg.offices.filing` |
| `scene/a3-open`, `a3-mid`, `a3-late`, `a3-room`, `a3-end` | the plate `bg.yard.gate` |
| `scene/a2-home`, `scene/a3-home` | the Deep Cells' hall drawn in code, as `a1-home` |
| `scene/a1-close` (how the fixture names Act 1's close) | the painted `panel.act1_close` |
| `panel/end_card` | `bg.block.home`: his 99 marks washed off, one chalk mark, the camera on its bracket, him waving |
| `panel/reading` | `bg.offices.filing`: him holding the book upside down on his open palm |
| `relic/beast_fx_trophy_1`, `_2`, `_3` | drawn in code as what each is named for: a brick with the Counting Man's tally, a door's peephole, a thermos |
| `enemy/beast_fx_director` | `enemy/beast_director`: her own drawing in code (a tall woman, a slate coat, a key on a cord); in 3D, the Hall Monitor's rig |
| `enemy/beast_fx_scp3125` | `enemy/scp_3125`: the packet's smudge, a pale oval with no line and no colour of its own; in 3D, `makeSmudge` |
| the backdrop of every fixture case (19 in Act 2, the Director's room among them; 17 in Act 3, the gate among them) | `bg/offices/filing` or `bg/yard/gate`, by the case's act; the 3D world takes the Offices' or the Yard's palette from that key |

Each later act's scene draws whoever has lines before its fight:

- **People, painted.** The Porter, and the Thing from the Bottom.
- **Guards.** The office security and Gus, both as the night guard.
- **The Director.** Her own drawing. At Act 2's close she is shown under a shut cell.
- **Voices.** A voice that is only heard gets the Site's loudspeaker: the Director on the speakers, the Porter on her
  open microphone in `a2-call`, and SCP-3125 "from every speaker".
- **SCP-3125, where the packet puts it.** On his lens, upper left, from the control room (`a2-late`) on. Standing in
  the yard at `a3-boss`. Small, under a cage, at `a3-end`. In no shot before the control room.

## Tests

- `look.test.tsx`: 44 of 44 (34 at the start). It includes the Cell Nine regression, and a regression that the Director
  is never drawn as one of her guards.
- One new test mocks the fixture (`vi.doMock`) and checks that the Director, SCP-3125, a moth under a new id, and an Act 2
  and an Act 3 case are found by the fixture's own ids or names.
- `tsc` is clean on the client and on its tests.
- The whole client suite passes, 395 of 395, at this head. The art tables' tests pass, 21 of 21.
- `script()`'s time was not measured here; that is unit `frames`' job.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| The Director is drawn in code (in 3D, the Hall Monitor's rig) | The painted night guard | Her room holds her and two guards (fixtures.ts), so as the guard's picture she read as a third guard | `art.tsx` `ROLE_ART["boss-2"]`; `theatre.tsx` `CAST_AS` |
| The boss trophies are drawn in code as what they are named for | The three painted trophies the pool never uses (a cup, keys, a cap) | The fixture names them a brick, a peephole and a thermos, and a cup under "A Brick off Its Wall" says something false | `art.tsx` `trophy` |
| SCP-3125 is the packet's smudge, drawn in code and built in 3D, not an alias of an existing rig | An alias of an eyed rig, as the architect wrote | The packet: no line, no colour of its own, no eyes, no limb. Every existing rig has eyes or limbs | `art.tsx` `smudge`; `cast.ts` `makeSmudge` |
| SCP-3125 is on his lens in every scene from `a2-late` on | Only the scenes that name it | Packet rule (c): "in every shot" from the control room on | `art.tsx` `smudgeIn` |
| A later act's home scene is drawn in the Deep Cells' hall | The act's plate | His block is in the Deep Cells in every act | `art.tsx` `groundOf` |
| The stand-in list is in this report and in `standIns()`, not in `art/tables.ts` | Words for the redo in the tables | The tables feed the catalog and the art checks; any figure added there must also go on `REDO_ONLY` | add rows to `art/tables.ts` with `REDO_ONLY` |

## Open

- Nothing of this unit's own. The contract needed no change to `shape.tsx`.

## Left

- The fight screen does not draw SCP-3125's lens smudge (packet rule (c): "a fight, the plan, home"). It belongs to the
  stage or the dress, so to units `fight` and `run`. This unit draws it in the scenes only.
- `art/tables.ts` has no words for the redo yet for the Director's figure, SCP-3125, the later acts' scenes, the end
  card, his reading, or the boss trophies. The table above holds them.
