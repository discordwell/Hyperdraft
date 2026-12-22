# Pelagic T6 (style), round 1: the fixer

Seat: fixer, 2026-12-19. Lane: graphics. I mended the referee's five gate findings in the kept look `lime-mat`, each
with a test that fails without its mend. The gate passes, and the art check passes on the finals and on the screens.

## The findings, one by one

| # | Finding | What I changed, and where | The test |
|---|---|---|---|
| 1 | The Bottom's plate shows the ribs before the story's turn | `yard/games/pelagic/skin/places.ts`: the Bottom now has two plates. `bg.bottom.plain` (every fight before the turn's row) draws the old bones only as a long, low white ridge far off, in lumps like rock, with rose tufts along its top (`ridge()`), and its lit pool spreads wider so lime still leads. `bg.bottom.ribs` (every fight from the turn on) is the old plate unchanged. Carmine's fight and the ending keep the ribs. `bottomPlate(row)` gives a fight's plate from its row and reads the turn's row from the bible (`spine.turn`, *Like the Reef*, row 6). `plateKind(key)` reads a backdrop's key, and `bonesOf(kind)` says which bones a place shows. `theatre.ts` `makeWorld` and `page.ts` read `plateKind`. `page.ts` renders the new plate. The packet says which plate is which (section 1, "The Bottom's two plates") | `yard/games/pelagic/art/skin.test.ts`: "show the bones as a far ridge in every fight before the turn, and as ribs from it on"; "show the ribs behind Carmine, whatever his backdrop is called" |
| 2 | The packet calls Carmine "her" | `docs/yard/pelagic/style/packet-lime-mat.md`: "behind him" (section 3), "his body; his eyes" (the character colours) | `yard/games/pelagic/art/packet.test.ts`: "call each person by their own pronoun, read against the nearest name before it in the sentence". It reads each person's pronoun from the bible's cast and holds every sentence of the packet to it |
| 3a | "Every colour is set in `palette.ts` and nowhere else" | The sentence now says what is so: the two colour tables are named in `palette.ts` (`p`, `outline`, `water`), and each module writes more than 300 shades of its own, most in `places.ts`. Agnes's wine, the one colour in the role table that was not in the palette, moved there as `p.cloak` (`palette.ts`, `cephalopods.ts`) | `packet.test.ts`: "name, in the table of roles, only the palette's colours" |
| 3b | The table gives the Bottom the card's water; fights paint a lilac set in `places.ts` | `palette.ts` `water` now holds what a fight paints, top to foot, with the lilac for the Bottom, and `cardWater` holds the card's water. The table's grounds were not painted either (`sand` and `stone` were fields nothing read), so `water[act].ground` now holds the ground each place paints, and `places.ts` reads it. The table quotes those colours and names the card's water below it. No picture changes | `packet.test.ts`: "give each depth the water and the ground its fights paint, as the palette names them". It renders each depth's fight on a recording canvas (`yard/games/pelagic/art/pen.ts`) |
| 3c | "The rest are rows to add, not code to write" | Section 7 now says most of the remaining story pictures show an animal or a thing with no model yet, and each needs its model first. Section 2's "Not built" names them | None: the sentence is about work not yet done, and no test can hold it |
| 4 | The whale on the run page cannot be seen | `runpage.ts`: the whale is drawn in the run page's own scene, over the page's violet haze. Before, it was in the place behind the page, and the haze covered it. It lies below Broadbill's outline, half under the page's foot, in a violet (`#3a3150`) darker than the haze and above near-black (L* 22.6). `screens.ts` no longer puts a whale in the run's place. `figures.ts` `place()` names each figure's root by its id | `skin.test.ts`: "draws the whale in its own scene, over the haze, below the boss at the foot" |
| 5 | Bosun has a brow | `fish.ts`: the dark tube over the grouper's eye is gone | `skin.test.ts`: "lay no stroke or lid over an eye". It records every eye a model makes and every part on the same joint, and fails on any stroke or small oval in the band above an eye |

To confirm each test, I undid its mend in place, saw the test fail, and restored the mend. The brow test fails on
"bosun: a #425a56 part over the eye". The plate test fails on `a3-first-slime` showing ribs. The whale test fails
because the run page draws no whale. The role test fails on `#80405b`. The packet tests fail on the unmended packet:
Carmine's three "her", and the Blue's ground `#c9c6ac`.

## Measured after the mends

I rendered the whole set with the one command (`node games/pelagic/skin/render.ts`, from `yard/`). It made 57 finals
with 4 plates, and the 18 screens and 12 scenes. Then I ran the checks:

- `pnpm yard check --stage T6 --game pelagic`: `art.hue-spread` pass, `art.public-paths` pass (95 examined),
  `art.vibrancy-and-busyness` pass.
- `pnpm yard art check` on `art-runs/yard-pelagic/final/lime-mat` and on its `screens`: both pass.
- What moved: the Bottom's fight holds 4.42 hues at 1024 wide and 4.26 at 2560, against the line of 3.83. The run page
  holds 4.62 and 4.73. The cast's yellow is 3.6%. Lime leads all 18 screens at 31 to 48% of the saturated pixels.
  Before the lit pool was widened, the Bottom's fight at 2560 was led by violet, by a hair.
- Distance to the yard's looks, by look.md's measure: 0.55 from Last Train over all screens, and 0.41 on the nearest
  single screen (Glim's fight). Both are unchanged. The Bottom's fight is now 0.48 from Last Train (it was 0.50).
- The packet's numbers are updated to these: 4.26 hues, yellow 3.6%, the plates, about 3,000 lines. The lightness
  line now reads 52 to 69, because the run page reads 52.3.
- `tsc -p games/pelagic/skin --noEmit` and `tsc -p games/pelagic/art` both pass. `vitest run --config
  games/pelagic/art/vitest.config.ts` runs 8 tests, all passing. The game loop's table steps (`pnpm game --game
  pelagic`) run both.

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It had 47 rows, and LN2047 was the
last.

| Row | | How or why |
|---|---|---|
| LN2001 | not mine | The title; untouched |
| LN2002 | taken | The mends keep the deep sea: the Bottom's ridge is the story's own hint, and the whale is under the slope |
| LN2003 | taken | Nothing of Magic's added: a ridge, a whale and a fish's eye |
| LN2004, LN2005, LN2006, LN2008 | not mine | The run's rules, T3 |
| LN2007 | not mine | Research, T1 |
| LN2009 | not mine | The phone, T7; the run page change adds nothing reached by a pointer |
| LN2010, LN2011, LN2012 | not mine | The wiki: T7, T3, W1 |
| LN2013, LN2014 | not mine | The pool, T3 |
| LN2015 | not mine | Events, T2 |
| LN2016 | not mine | Keepsakes on screen, T7; unchanged |
| LN2017 | not mine | An effect's rule, T4 |
| LN2018 | taken | The distance to the yard's looks measured again after the mends: 0.55 over all, 0.41 nearest, unchanged |
| LN2019, LN2020, LN2021 | not mine | The King Below's faults (LN2022) |
| LN2022 | taken | Those three listed as not mine |
| LN2023, LN2024, LN2025, LN2026 | not mine | Research, T1 |
| LN2027 | taken | No frame, mark or colour of Magic's added |
| LN2028, LN2029, LN2030, LN2031 | not mine | The rules, T3 |
| LN2032 | not mine | Player text, T4; the packet is not player text |
| LN2033 | taken | No picture generated or committed. The mends are code in the skin, and the renders are on disk only. I wrote the mends myself, not through Codex (decision 1) |
| LN2034 | taken | Hue spread and distance measured again against the references and the yard's looks |
| LN2035 | not mine | The slice, T7 |
| LN2036 | not mine | This seat ran no Codex |
| LN2037 | taken | Renders by the one command, through software GL. Measures by the art check. Distance given. The whale's shade kept above near-black |
| LN2038 | not mine | The slice, T7; `plateKind` and `bottomPlate` are the slice's way to the Bottom's two plates |
| LN2039, LN2046 | not mine | The wiki's terms, T4 |
| LN2040 | taken | The mends are in `yard/games/pelagic/skin/`, and their tests in `yard/games/pelagic/art/` |
| LN2041, LN2042, LN2043 | not mine | The story's notes for T3 |
| LN2044 | taken | The packet's "rows to add" sentence is mended (finding 3c). Leaving moves are unchanged |
| LN2045 | not mine | Words on screens, T7 |
| LN2047 | taken | Direction A kept. No blue lead: the run page's whale is violet. The cast is the story's |

## Decisions

1. **I wrote the mends myself, not through Codex.** The alternative was to brief Codex (LN2036) for the ridge and the
   whale. The evidence: each mend is a few lines at a known place, written with the skin's own helpers. That is one
   removed tube, one moved figure, one ridge of about 30 lines, one wash, and one palette move. LN2037's second point
   governs how a seat writes a treatment. To overrule: send the ridge and the run page's whale to Codex with the
   packet's blocks, and keep the tests.
2. **The ridge plate's lit pool is wider.** The alternative was to let violet lead the Bottom's fight at 2560 wide.
   The evidence: the core block asks that each depth hold lime first, and violet led by 0.3 points once the ribs were
   gone. To overrule: drop the one wash in `plain()` marked "lime stays first".
3. **A backdrop named for any boss is a boss's place.** The alternative was to read only the word "boss", as
   `makeWorld` did before. The evidence: the slice may name Carmine's backdrop by his name, and his fight must show
   the ribs. Broadbill's and Glim's keys now draw their boss places too, as their screens already do. To overrule: cut
   the names from `plateKind`'s list.
4. **The whale's shade is `#3a3150` at mist 0.88.** The alternative was a lighter whale, which reads at once but is not
   the story's "dark shape", or a darker one, which falls under near-black (L* 20). To overrule: change `whaleShade`
   in `runpage.ts`.

## Done

- All five gate findings are mended in the skin and the packet, each with a test that fails without its mend.
- The packet's tables now quote what the code paints, and its measures are updated to the new renders.
- The whole set is rendered again. The gate and the art checks pass, and the distance is unchanged.

## Open

- `pnpm gfx --game pelagic` cannot run on this base: `game.json` names no client yet (T7 builds it).
- The tuning findings (6 to 12) and the owner's readings are untouched, as the brief says.
