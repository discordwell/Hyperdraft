# T6 r1 p0 draft-2: report

**The draft.** *Gloss Paint and Chalk*, research direction B (institutional green), painted. Its document is
`docs/yard/beast/style/draft-2.md` (291 lines). Its prompts, scripts, pictures, mattes, drawn parts, screens and
measures are in `art-runs/yard-beast/style/draft-2/`. Both are in the graphics lane (`yard-trunk-lanes/graphics`,
branch `yard/beast/T6`) and uncommitted. Nothing outside those two paths and this run's report and notes was written.
Scratch files and the gate's verdict went to a seat folder named `beast-T6-r1-draft-2` outside the lane (LN16).

## What the draft is

- **The look.** A flat cartoon with one bottle-green ink line and flat gloss paint under strip light. The Site is
  institutional green, cream tile, grey concrete, slate and, outdoors, night blue under white floodlight. Every dark
  is deep green or deep blue, never black. One hot magenta pink belongs to the Beast alone: his chalk, his tallies,
  his cages' tags, a rare card's tag.
- **Painted, not built (LN16).** The story puts the Beast in his face; a flat line carries a grin, a wince and a
  polite closed-eyed smile, and a face of cubes does not. The horror is the ordinary official place, and the flat
  code-drawn ground matches the flat painted figures.
- **The pictures.** 25 kept, all from `yard/tools/art/codex_image.py batch`, three at a time, each turn started only
  when no other batch ran:
  - two model sheets (the Beast, the Porter);
  - the Beast in idle, attack (the contact frame) and hit, and the Porter, all drawn from their sheets;
  - a hall moth, an office guard and a kennel dog, each in idle, attack and hit;
  - Nan, the bystander;
  - four cards across the places (a cage, a prize, a carry up the hill, the Counting Man close);
  - three keepsakes;
  - the intro's first picture and Act 1's closing panel.
- **Drawn in code** (`scripts/kit.py`). Every ground (the three fight places, his block, the floor's fire plan), the
  cage, intent tokens (a glyph and a number), status chips, health plates, the top bar, card frames with rarity tags,
  buttons and 19 glyphs.
- **The screens.** A fight in each act's place, the run between fights (the fire plan) and the home, at 2560x1440 and
  1024x768, with masks and placements (`scripts/compose.py`).
- **The pose plan.** In the document's section 7 and `poses.json`.

## Verified

I opened every picture and every screen. Contact sheets: `review/contact.final.png` and `review/contact.screens.png`.

| Line | Reading | Result |
|---|---|---|
| Red plus orange at most the references' (art.hue-spread) | cast 1.4%, screens 0.0%; references 12.5% | pass (art check) |
| Not led by orange | the screens are led by emerald, and the Yard by azure; the cast by emerald over figures alone, by magenta (the Beast's fur) when the art check counts the sheets in it | pass |
| Not led by near-black | cast 8.5%, screens 1.3%; references 40.3% | pass |
| Cast chroma inside the references' 8.7 to 26.5 (art.vibrancy) | 15.0, strong colour 23.0% | inside; undecided (no picked style yet) |
| Busyness | busiest plate 5.7% in the figure band; screens 4.7% to 11.0% | undecided (no accepted screens yet) |
| Figures keep their outline | weakest median 14.1, 25% of that edge under 10 (the caged moth at 1024) | holds; undecided (no outline line yet) |
| One face, one person | the Beast holds by eye in all nine of his pictures; the art check finds no face on fur, and reads the Porter and the guard as two people (0.149) | holds by eye |

- `pnpm yard art check <final|screens> --game beast` is in `measure/check.*.txt`; both batches are UNDECIDED, as any
  draft is before a style is kept.
- `scripts/measure_refs.py` exits 0; its tables, beside direction B's six references and all 41, are in
  `measure/tables.txt`.
- The gate (`pnpm yard check --stage T6 --game beast`, run with its verdicts sent to the seat folder): both checks fail
  with "beast has no art run on disk". The manifest names no art until the synthesis keeps a style, so this is the
  gate's expected state for a draft.

## Found and fixed in the draft

Each fault was my own draft's, caught while making it, so none needs a regression test; `measure_refs.py` exits 1 on
each line.

1. **A saturated interface panel made every screen emerald,** at 1.3 to 1.5 hues. The panel is now neutral grey-green.
2. **The Yard's mesh and rain made it busy:** 12.9% in the figure band, now 4.8%.
3. **Pale on pale.**
   - A pale moth on a pale wall over a cream floor read a median of 10.9. The Deep Cells now have the story's grey
     concrete, and the far strip light is the dead one: 15.6.
   - Nan on Cell One's doorway read 9.8. The cell is now papered in faded lilac: 23.0.
4. **The cage cut a caught figure into slivers in its mask.** The mask now keeps the figure's own whole alpha.
5. **The image tool put the Beast's pink on others.**
   - The Counting Man card was taken again.
   - Mouths, ears and a clasp on figures are held to mauve in code (`sprites.py`).

## Open

- **The dog's inner ear on `card.carry` is still hot pink.** Cards are not held in code.
- **The run and the home hold about 1.3 and 1.5 hues:** green on green, with the pink as the only accent. No line
  exists for beast yet, and a reader may find them flat.
- **The cast's lead hue depends on what is counted:** emerald over figures alone, magenta with the sheets (by 1.7
  points). The hero is plum by design. A judge who wants green to lead the cast as well would have to change his fur.
- **The Beast's likeness has no measure.** He has no skin, so the art check finds no face on him.
- **Intents, chips and card numbers are placeholders** until T3 and T4.

## Process notes

- **A blindness slip.** Early on, a `pgrep -fl` to see whether another batch was running printed draft-1's running
  prompts (their palette and cast words). My prompts were already written in `scripts/jobs.py`, and nothing in them
  changed after. `scripts/turns.py` now reads process ids only.
- **The direction.** No late note names the seats' directions. I took B by seat order (draft-1 A, draft-2 B; the last
  draft takes its own). The document says so.
- **The image tool's moderation blocked one retake** (the Counting Man, flagged on output). It came back once
  reframed. That was a single retry, not a loop; no usage limit was hit.

## Done, and open

Done: one complete treatment, its document, 25 pictures, the drawn parts, ten screens at the grid's largest and
smallest sizes, the measures beside the references, the pose plan and the cost at the full count. Open: the five
items under "Open", and the gate's two checks, which wait for the synthesis to name a kept style in the manifest.
