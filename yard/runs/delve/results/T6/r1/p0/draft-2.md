# T6 r1 p0 draft-2: report

**The draft.** Its document is `docs/yard/delve/style/draft-2.md`, 386 lines. Its pictures, drawn parts, screens,
scripts and measures are in `art-runs/yard-delve/style/draft-2/`. Both are in the graphics lane
(`yard-trunk-lanes/graphics`) and uncommitted. LN15 names those paths, and it outranks this brief's "write only your
report and your notes". No code outside the draft's own folder was changed.

## What the draft is

**Sea-glass and Stone, a painted tabletop.** This is research.md 4.2's direction A, which LN15 gives to draft-2.

- People and creatures are hand-carved figures, painted all over and standing on round bases.
- Each place's ground is a slab of painted flagstones on a sea-glass table: the Fell frost-white under a blue night
  with green curtains of light, the Salt sea-glass and lilac lit cyan by the brine, the Noon Hall violet under a white
  glare with no shadows.
- The run between fights is direction E's cross-section of Act 1's layer: the well's bore, the Hanging House on its
  chain, and Wren's tunnels as joined, carved hollows. Lit cells show their content on tokens; unlit cells show only
  stone.
- Every place, piece of terrain, icon, frame, intent token, status chip, light, blur and rim is drawn in code
  (`scripts/paint.py`, `scripts/compose.py`).

**The pictures.** 27 pictures, all from `yard/tools/art/codex_image.py batch`, three at a time. Before each turn,
`scripts/turns.py` waited until no other image session was running.

- The 24 that LN15 lists, plus two model sheets.
- One redo: `card.colour` came back as Wren's sheet pose, with no lampstone and no hall.
- Two vibrancy-trial pictures.

No job failed and no usage limit was hit.

**The screens.** Three fights (one for each act), the cross-section and the home, each at 1440x900 and 1024x768, are
in `screens/`.

- An enemy's intent is a glyph and a number on a painted token on a stand. A figure at the light's edge has its token
  turned away.
- Statuses are stacks of discs, as many as the count.
- Health is a plaque with a bar.
- Rarity on a card is the frame's paint (chalk, sea-glass, lilac) plus 1 to 3 pips.
- Amos's bell ends the turn.

## Verified

`scripts/measure_all.py` runs the art check's own `measure.py`. The direction-A reference sets
(`references.json`, six sets, 36 pictures) are printed beside it. It exits 1 if a line fails, and it exits 0 now.

| Line | Reading | Result |
|---|---|---|
| Not led by orange | The dominant hue of every set is blue, azure, cyan or green. The Fell screens are azure, the Salt cyan, the Hall violet. | pass |
| Red plus orange at most the references' | Cast 2.1%; references 17.5%; the discarded B-orange 62.3% and C 24.2% | pass |
| Not led by near-black | The most near-black in any set is 0.2% | pass |
| Cast chroma inside the references' spread | 17.1 against 16.6 to 35.6. Strong colour is 37.5%, above the first game's floor of 33.1% | pass (after the grade; see below) |
| Figures keep their outline | The lowest median CIE76 ΔE across a figure's edge is 16.5 | pass |
| Busyness | The busiest bare plate is 4.1% in the figure band, against the first game's accepted 6.55% | pass |

For one face per person, the art check's likeness measure found a face in all seven of Wren's pictures. Each one's
best match is another Wren picture. Stowe is recognisable by eye in all three of his pictures, but the measure does
not hold him apart (draft section 6). I opened every picture: `review/contact.raw.png`, `review/contact.screens.png`.

## Found and fixed in the draft

Each of these was my own draft's fault, caught while making it, so none needs a regression test. Instead,
`measure_all.py` exits 1 on each line.

1. **The cast came back chalky,** at chroma 10.4. That is under both reference spreads, so it failed the vibrancy
   reading.
   - The fix is a grade in code (`scripts/grade.py`): CIELAB chroma times 1.7, with painted skin's hues held at 1.1.
     That brings the cast to 17.1.
   - The fix at the source is the vivid paint and palette sentences in the document's section 1. A two-picture trial
     showed that the model sheets must be remade in those words too.
2. **A dimmed figure at the light's edge lost its outline**: median ΔE 10.0, with half its edge under 10. A moonlight
   rim drawn in code brought it to 19.9.
3. **The first board was too busy for the owner's anchor.** The Fell plate measured 7.6% and the Hall plate 9.5%.
   Larger stones, no grain and grout near the stones' own value brought every plate to 4.1% or less.

## Open

- **Wren is still the palest of the cast** (chroma 12.3 graded). Remaking her sheet in the vivid words is untested
  beyond one trial picture, which stayed pastel because the old sheet held her colours.
- **The grade's K of 1.7 was set on this batch.** A batch made in the vivid words needs measuring again.
- **The busyness anchor is the first game's** (6.55%). Delve has no accepted screens yet.
- **The likeness measure separates Stowe poorly** on carved figures.
- **Keld came back facing right.** The screens mirror her in code, against the finals tool's "nothing is mirrored".
- **The limbless enemies' attack and hit pictures are weak**: the risen stone's hit reads as a cheer. The pose plan
  hands their motion to code.
- **No blind looker was asked "which existing game does this look like?"** The synthesis's panel is the reader.
- **The open ask `T1-art-poses`** (words to graphics: the art check should count idle, attack and hit for delve's
  enemies) needs a change in `yard/tools/art/check`, which a draft does not make. This draft did make all three poses
  for every enemy.
- **Asked of the harness:** `T6-outline`, an outline reading in the art check, since LN15 makes losing the outline a
  failure and no check reads it.
- **On the base, in one line:** `codex_image.py`'s provenance files (`raw/*.png.json`) record absolute paths that
  carry the machine's home folder, as the first game's committed ones do.
