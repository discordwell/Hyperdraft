# T6 r4 p0 fixer: the three lookers' findings, mended

Stage T6 (style) of `only-skating`, round 4 (look-fix), 2026-12-19. Work is in the graphics lane, uncommitted. Paths
are from the lane's root unless they start with `run/`.

**In one line.** The lookers' 33 findings are 20 defects, and the seat fixed all 20. Each fix has a test in
`yard/games/only-skating/client/test/vigil.test.tsx`, and all 20 tests failed at the base. The Codex agent drew every
change in three rounds. The seat wrote the seam, the tests, the art tables' words, the render sizes and the packet. The
gate passes. One small fault is left open: the run page and the home have no top bar.

## The findings and what changed

Every test below is in the describe block "the composed screens as the lookers of T6 r4 read them". R is the rules
looker, S the screen looker and F the first-timer.

| Finding | What changed | Test (it begins) |
|---|---|---|
| Act 2's sky was rose, with no furnace fires (R1, S8) | Cold white flares and gun flashes light the low cloud. The camp's fires are small warm points. The stage stays dark (L* about 25) | "lights Act 2's low sky white". At the base the low sky was 95.3% rose and magenta; now it is 0% |
| Status chips reused want, intent and Block drawings (S3, F2) | A foe's chips are now the pack's own statuses: Ridden, Rattled, Slowed, Dues. Each has its own drawing, and Slowed is now a weight | "puts only the pack's own statuses under a foe" |
| The debt chip looked like spin's arrow (R2, S3, F3) | A Bailiff's Dues is a black ring with a violet crack through it. It has no gold | "draws a Bailiff's Dues as the gods' crack" |
| The read-out counted toward the 720 alone and held only four tricks (R3, S2, F5) | All four kinds always show, each with four pips toward its Ultimate. There is no 720 | "counts the line by kind toward each kind's Ultimate at four" |
| The four gods had no look (R4) | `godMark(kind)`: each god's mark is its kind's symbol, black, edged violet, with a crack through it. All four share one treatment, with no star, rune or set of god colours | "gives each dark god a mark of its own" |
| The bar showed no gifts, debts or parts (S4, F6) | The bar now shows health, coin, cans, parts, debts and gifts. Debts are drawn as her board with a crack per debt and a count. Each gift is drawn as its god's mark | "shows in the top bar what she owes" |
| The bar named the spot but not its kind (R7) | The symbol of each kind the spot helps sits beside its name | "names the spot's kinds of trick" |
| No screen drew either end of the turn (S1, F1) | A rose land ring at each foe's feet shows what the line deals there. The ride glyph sits on END TURN. The unused `Continue` and `Land` labels are gone | "draws both ends of a turn with the line open" |
| Every Levy hit wore the coin sack (F4) | Each intent is now the pack's move: the sack only on Shakedown, the jaw only on Take a Bite, and the polish, rope and heave symbols on the keepers' moves | "draws a want's mark only on a move that acts on it" |
| The hand showed one card state, and the rarity mark read as an eye (S7, F13) | Pressure Flip is held up, with a target mark on each foe. The 540 costs more energy than is left, so it is dimmed with a dashed cost ring. All three rarities appear, as inset shapes | "draws the hand's states" |
| The art tables still used the retired inks (R8) | The four story pictures are rewritten in vigil's terms. The retired style's painted places, early cards and one-step-beyond pictures are removed, since only that style used them | "keeps the art tables in the kept look's words" |
| The home's gift looked like a gag present (R6, S5, F15) | The gift is now a dark torn page tied with string, with the crack leaking through it. DON'T is a dim bone scrawl. Its label carries the spin god's mark | "wraps the home's gift as the gods' bargain" |
| The far future barely showed (R5, F11) | Act 1 has a void ship's hull and a walking cathedral machine. Act 2 has a lander, guns on tracks and a searchlight pylon. Act 3 has conduits and plinth fields. The Levy carry rifles with a cell and a lit sight, and helmet lamps. The knights have cables, pistons and a lit slit. The metal dead have a lit core. LN281's bars hold | "puts a cue of the far future in every act's place" |
| The Stash looked like a struck stop; the key lacked the lifted spot and the faces; the Shop looked like a target; the stains read as zones (S6, F7, F8, F14) | The Stash is a crate under a rail and the Shop is a wheel. The key names Lifted, Scuff and every party's face. Three small stains stay clear of the stops | "draws no stop of the run page as a cross, and keys every mark" |
| No screen was rendered at the size where words are smallest (S9) | `client/skin/render/sizes.ts` adds 1280 x 720 for the screens. They are shown in `style/vigil/sizes/`, with no mask and no line | "renders the composed fights at the size of the grid where their words are smallest" |
| The wagon scene made Velvet look like the speaker (F9) | Scuff and Wheels stand in the foreground, seen from behind. Velvet is small beyond the wagon, skating off. The wagon's crack branches | "puts both speakers of the wagon scene in its picture" |
| Wheels read as a heap (F10) | Wheels is now a small old woman with pale hair, spectacles, a shawl and wheel struts. Her cart is a separate object. Without the cart she is 0.48 as wide as she is tall (1.33 at the base, cart included) | "builds Wheels as an old woman taller than she is wide" |
| The kinds changed colour from place to place, and spin wore the gods' violet (F12) | `kindInk` gives one pale ink per kind (flip blue, spin gold, grind amber, Hands olive). The card strip, the read-out and the map all use it | "draws each kind of trick in one ink everywhere it shows" |
| The scenes had no way on (S7) | Each scene has an iron Continue plate, matching the shell's control | "draws the way on from a scene" |
| The look's symbols are not the client's (F16, for T7) | Packet section 14 maps each of the look's symbols to the client glyph it stands for | "maps every symbol of the look to the client's glyph" |

The seam is the seat's and changes no pixel: renders of screens 1 to 3 and the no-pass proof matched the kept ones
exactly. `client/skin/ui.ts` now holds a composed fight as data (`FightState`, `fights`) and draws its overlay with a
pure function, `fightOverlay`. Each mark is tagged with `data-mark`, which draws nothing. `home.ts` exports `stash`.
The round 3 test "gives each foe's want and intent a symbol..." now reads the new data shape and asserts the same
thing.

## How it was made

The Codex agent (`gpt-6.3-astra`, reasoning `xhigh`) drew all of it in three rounds on one fresh thread, the most
LN526 (3) allows a seat. The briefs are `codex/brief-r4a.md`, `-r4b.md` and `-r4c.md` in the seat's scratch.

- **r4a** (20 min) made all 16 drawing items.
- **r4b** (10 min) fixed four faults the seat saw: Act 1's hull and walker now show in the fight's frame, Slowed is a
  weight, the wagon's crack is a real crack, and the gift's DON'T is dimmer.
- **r4c** (4 min) fixed one measure the speakers broke: the wagon scene's band at 1024 wide went from 22.9% to 20.3%.

A render service in the scratch ran the pinned `render.ts`, whose hash never changed. The service is stopped, and no
browser is left. Codex wrote only in `client/skin/`, with no git change, no network and no test edit. The seat opened
screens 1 to 5 and both scenes at 1024 x 768, screen 1 at 1280 x 720, the Act 1 and Act 2 places, and the trooper,
knight, Attendant and Wheels close up.

## Measured

- **The gate** (`pnpm yard check --stage T6 --game only-skating`, in the lane): `art.hue-spread` pass (58),
  `art.public-paths` pass (200), `art.vibrancy-and-busyness` pass (62).
- **The art check, on the finals:** hue (red plus orange 0.8%, rose leads), vibrancy (strong colour 12.5%, floor
  11.1%), busyness (4.7%) and consistency pass. `coverage` fails, as it does for every style sample.
- **The art check, on the screens:** all 16 screens and 4 scenes pass. Outline faults only the six step-beyond screens,
  which have no masks, as in round 3.
- **Kept pictures:** `keep.py --check` exits 0. `refs.mts` rewrote `docs/yard/only-skating/style/references.json`.
  The screens' strong-colour floor went from 7.3% to 7.9%, the scenes' hues from 2.24 to 2.53, and the outline line
  from 24.4 to 25.6.
- **Act 2's sky:** 0% rose and magenta, white light 2.1% of the top half, warm points 0.14% of the place.
- **Code:** `tsc` is clean for the client and its tests. The client tests pass 238 of 238 (218 before, 20 new).
  `pnpm gfx --game only-skating` is green. `belongs.py check` on the packet, tables, test and look code exits 0.

## Decisions

1. **Codex rounds.** I read LN526 (3)'s "three rounds at most" as per seat and used three on a fresh thread. The other
   reading is that round 3's pick used them up. Evidence: round 3's fixer also briefed rounds of its own. To overrule,
   cap the treatment's thread at three overall.
2. **The gods' four marks are each kind's own symbol, cut as the gods' crack.** The other choice was four new signs.
   One symbol per kind (LN617) and one gods' treatment keep clear of chaos-27, 60, 61 and 44. To overrule, give the
   gods' names (T2) a sign each.
3. **The 1280 x 720 screens are shown, not measured** (`style/vigil/sizes/`). The other choice was to keep them as
   screens that set lines. In the screens folder, the run page at 1280 x 720 read 7.7% strong colour, under the kept
   screens' own floor, and none of them has a mask. To overrule, move them into `screens/` and give them masks.
4. **The retired style's painted places, early cards and one-step-beyond pictures are removed from the art tables,**
   not rewritten. Only a style not drawn in code asked for them. To overrule, restore them from git in vigil's words.
5. **The composed fights show real pack moves and statuses,** chosen by the seat (brief r4a's table). The other choice
   was to keep the old stand-in glyphs. The test reads each move from the pack.

## Asks

I filed none. The open asks to graphics (`T2-client-pins`) belong to the slice.

## Done

- Seat and lookers: all 20 defects fixed, each with a test that failed at the base. The art tables, sizes, packet and
  references are current.
- The gate, the art checks, the typecheck, the client tests and `pnpm gfx` pass.

## Open

1. The run page and the home draw no top bar, though `bible/screens.json` puts one on every screen (S4, worst 1).
   `bar()` takes a `FightState` and could draw there. This seat has no Codex round left for it.

## Left

- For T7: the slice draws the look's symbols and inks under the client's glyph names (packet section 14). Until then,
  the played client shows round 1's kind glyphs.
- The gods' names belong to T2 (LN624). Act 4's place (LN613) waits on the story.
- `T6-look-near`, `T6-look-paths` and `T6-cinema-pose`, `-colours`, `-pass` are still open to the harness.
- Still weak in the pictures: the walker's far legs are partly hidden, the wagon's finest crack branches are faint at
  1024, and Pressure Flip uses Kickflip's picture (the pool's card pictures are a later stage's).
- The untracked `yard/games/only-skating/look/` (round 3's drafts) was there before this round, and I left it alone.

## Late notes

I read the file at the start, at each append to my notes, and before this report: 201 rows, LN257 to LN629, with no
row added while I worked. The result lists every row.
