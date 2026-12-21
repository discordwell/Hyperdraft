# T6 r3 p0 fixer: the referee's five findings, mended

Stage T6 (style) of `only-skating`, round 3, 2026-12-19. Work is in the graphics lane, uncommitted. Paths are from
the lane's root unless they start with `run/`.

**In one line.** All five of the referee's gate findings are mended, each held by a test in
`yard/games/only-skating/client/test/vigil.test.tsx` that failed at the base. Scuff is a grown woman, Velvet reads as a
woman, the Attendants' want has a symbol of its own, the dome is whole under a blue painted noon, the brutes' plates
are plain, and the packet quotes every belongs row it cites. The gate passes.

## The findings, one by one

| # | Finding | What changed, and where | Test (in the describe block "the cast, the places and the packet as the story and the research have them") |
|---|---|---|---|
| 1 | Scuff drawn as a child | Words: the packet's cast row and prompt line, and every line of the art tables that drew her (`yard/games/only-skating/art/tables.ts`: `WORLD`, `GAME`, `SCUFF`, her `kind` and `noun`, the scenes and card prompts), now say a small, slight young woman in her twenties. Figure (Codex): head scale 0.85 to 0.76, a grown woman's eyes, a longer jaw and cheekbones, a longer torso and leg; the `teen`/`young` flags renamed `scuff` in `cast.ts`, `costume.ts`, `heads.ts` | "writes Scuff as a grown woman wherever the look describes her, never a child"; "builds Scuff with a grown head for her height: no larger than the grown cast's" (head over height to the crown above her board: 0.01122 before, 0.00944 now; the grown cast's largest is Velvet's 0.01065) |
| 2 | The Attendants' want was the Hands symbol | Codex drew a keep-off plate on a post (`keepOff` in `client/skin/ui.ts`) for both `attendant` rows; the packet's intent key says so | "gives each foe's want and intent a symbol that is no kind of trick's (LN617)"; it also holds that no two symbols share a drawing |
| 3 | Act 3's dome was not the story's | Codex made every panel whole in both settings: no aperture, no war sky, no rose glow, no flaking, soot or painted sun. Between the ribs a dim, even, cold blue painted noon (`client/skin/sky.ts`, `world.ts`, `materials.ts`). The packet's Act 3 row says so | "keeps the war sky out of the dome": the top quarter of `final/vigil/bg.dome.pool`, of its pixels with C* 12 or more, is 43.5% rose and magenta at the base; now 0% rose and magenta, 14% azure and 86% blue |
| 4 | Velvet did not read as a woman | Codex gave her a finer face with a fuller mouth and the old tired eyes, a short side-parted crop, narrower shoulders, the black velvet coat fitted at the waist, feet closer and a hand on her hip; head size kept. Words: the packet's rows and paragraph, the art tables' `VELVET`, `noun` and poses (she, her, short dark hair) | "writes Velvet as a woman wherever the look describes her". No test can hold "reads as a woman at a glance": I checked `char.villain.idle`, `char.villain.sit`, screen 5 and the wagon scene by eye, and she does |
| 5 | The packet misquoted xenos-13; a maroon strip on the brute | The belongs table is rebuilt: each row's look quoted in its own words, then what the figure takes (each cue the row's `instead`, or an owner's row, gives to the trope) and what it leaves off. Codex made the scrap shoulder plates matte, so no face fills with the rim (`costume.ts`, `materials.ts`, `batches.ts`) | "quotes every belongs row it cites in that row's own words" (it failed on grimdark-11, the first row it read). The strip is checked by eye on all six Greedygut and Cook figures and screens 2 and 7: gone |

Two seams were added for the tests, with no drawing: `board()` names its group `board` (`client/skin/props.ts`), and
`client/skin/ui.ts` exports `icons`, `Fighter` and `battles`.

## How it was made

The drawing mends went to the Codex agent (`gpt-6.3-astra`, reasoning `xhigh`) as the third and last round LN526 (3)
allows, on round 2's thread. Its brief is in the seat's scratch (`codex/brief-p3.md`): 15 minutes, exit 0, 92 shots
and 16 masks in 189 s. A render service in the seat's scratch ran the pinned `render.ts` (hash unchanged) for it. The
service is stopped, and no browser is left. Its event stream shows writes only in `client/skin/` and the seat's
scratch, no git change, no network, no sign-in, no test edited. I wrote the words, the tests and the seams.

I opened Scuff and Velvet in every pose and up close, screens 2, 3, 5 and 8, the wagon scene, `bg.dome.pool`, and the
Greedygut and Cook figures.

## Measured

- **The gate** (`pnpm yard check --stage T6 --game only-skating`, in the lane): `art.hue-spread` pass (58),
  `art.public-paths` pass (200), `art.vibrancy-and-busyness` pass (62).
- **The kept pictures:** `keep.py` copied the round's renders (70 finals, 10 kept screens, 6 one step beyond, 4
  scenes), and `keep.py --check` passes. `refs.mts` wrote `docs/yard/only-skating/style/references.json` again with
  the art check's own record method. Three lines moved: the outline line went from 25.7 to 24.4 (the weakest figure is
  now an Attendant against the painted noon, with 4.1% of its edge under 10), the kept screens' strong-colour floor
  went from 7.1% to 7.3%, and the scenes' least hues went from 2.25 to 2.24. The cast is unchanged at the packet's
  precision: red plus orange 0.8%, rose leads at 2.9%, near-black 38.3%, strong colour 12.4%. Packet section 10 holds
  the new readings.
- **The art check:** on the finals, hue, vibrancy, busyness and consistency pass, and `coverage` fails as it does for
  every style sample. On the screens, all 16 screens and 4 scenes pass. The outline part passes on the 32 kept
  figures and faults only the six beyond screens, which have no mask (as before).
- **Types and tests:** `tsc -p games/only-skating/client` and `client/test` clean; the client's tests 218 of 218
  (212 at the base, 6 new); `pnpm gfx --game only-skating` green.
- **Names:** `belongs.py check` on the packet, the look's code, the tables and the test: exit 0.

## Carried, dropped

I carried everything of the synthesis's result that the findings do not name. I dropped the child Scuff, the bulky
Velvet, the palm want, the torn dome with its fresco, and the brute's lit plate face, as the findings ask.

## Asks

None filed. The open asks to graphics (`T2-client-pins`) are the slice's, not this stage's to close.

## Done

- Findings 1 to 5 mended, each with its test, in the code, the packet and the art tables.
- The finals, screens, scenes and references made current. The gate, the typecheck, the client's tests and `pnpm gfx`
  pass.

## Open

1. The story still writes Scuff as a kid and Velvet as "he" (referee finding 7, T2's).
2. A dim blue patch behind each figure reads as a lamp, and Act 3 now reads bluer still (referee finding 6, T7's).
3. The outline line is now 24.4, down from 25.7, on the Attendants against the dome's noon.
4. The referee's readings A to H stay the owner's. Reading A (whether the dome should be pale) now applies to a dim
   blue noon.
5. As before: `T6-look-near`, `T6-look-paths`, `T6-cinema-pose`, `T6-cinema-colours`, `T6-cinema-pass` (all to the
   harness).

## Late notes

Read at the start, at each append to my notes, and before this report: 200 rows, LN257 to LN628, with no row added
while I worked. The result lists each one.
