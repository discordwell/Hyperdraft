# T6 r1 p0: judge-bold

The lens: is the treatment bold? That means a big payoff with a steep cost of its own, and nothing averaged down.
I judged in LN15's order: by eye first, then the measures, then the cost. I opened every picture's contact sheet,
each 1440x900 screen of both drafts, draft-2's grade and vivid trial, and a side-by-side of the cards and intro
panels.

Line numbers refer to the treatment documents in the graphics lane: `docs/yard/delve/style/draft-1.md` and
`docs/yard/delve/style/draft-2.md`. They are not the reports.

## Ranking

1. **draft-1, the myth told in prints.** This is the boldest look, and it pays its own cost. Its averaging is in
   the drawn ground and the intro, not in the look.
2. **draft-2, sea-glass and stone.** The table conceit is bold. The colour is averaged at the source and then
   graded up to the references' mean.
3. **draft-codex.** It is absent. No picture and no document exist (its report, lines 7-11). There is nothing to
   take.

## The measures, re-run

I ran `yard/tools/art/check/measure.py` on both casts again: 20 figures and sheets for draft-1, and 16 for
draft-2, both as made and as graded. The drafts' own numbers hold.

| Cast | Chroma | Strong colour | Red + orange | Near-black |
|---|---|---|---|---|
| draft-1 | 28.3 | 72.2% | 1.2% | 8.4% |
| draft-2, as made | 10.4 | 10.7% | 1.9% | 0.0% |
| draft-2, graded (what its screens use) | 17.1 | 37.5% | 2.1% | 0.0% |

Draft-2's graded strong colour, 37.5%, is the same number as the mean of all 43 references (draft-1, line 244).
Draft-1's cast sits at the top of the references' chroma spread. Draft-2's sits just above the floor of its own
direction's spread (draft-2, line 202).

## draft-1: what to take, what to drop

**The payoff.** Every figure has a hard indigo keyline and flat, strong inks. There is no black and no glow. Each
creature is one big organic silhouette. By eye, it is the most vivid cast and has the strongest creature designs
of the round. It looks like no block game, and it is not Hokusai.

**The cost, paid knowingly.**

- Nothing is shaded and nothing glows (line 11). The look gives up glow in a game about a buried sun.
- Every place is cool-led.
- The chroma has 0.4 of room under the band's top (line 380).

The look earns these costs back. Light becomes a flat, countable shape: the lampstone's rings on the floor (line
216). That fits a world where light is a thing the player spends (LN14, point 5).

**Take:**

- **Lines 12-13.** One deep indigo keyline on every figure, and no black: the dark is indigo and violet. This one
  rule carries the outline reading (at most 2.2% lost, line 275) and the near-black reading.
- **Line 11, with line 216.** No glow, with light drawn as flat ink rings. Push it further, so the light a card
  makes reads by size: one ring per unit of light, or a bigger ring.
- **Lines 17-19 and the creature blocks (lines 137-145).** The leaning tooth, the S-coiled eel and the
  star-feelered mole.
- **Lines 16-17.** Soft gold for the sun alone.
- **Line 216.** The unread arrival is printed in the dark's ink only, under a dashed `?`. It is bold staging at no
  cost.
- **Lines 315-316.** On defeat, a person's print slips out of register and fades to paper. A stone turns back to
  stone and stays standing. Both motions belong to this medium and to this story.
- **Lines 200-202.** Rarity is cut into the frame's shape (the morning-star corners), not only its colour.

**Drop:**

- **Lines 189-191 and the grounds of section 8.** The code-drawn rooms are flat bands with a stray white line and
  a plain ribbon of sky. Alone, they measure 2.4%, 3.2% and 4.8% in the figure band (line 242), against the
  accepted plates' 6.55%. The print stops at the figure's keyline, so the screens are a placeholder beside the
  pictures.
  - Instead, carve the ground in the same print: keyline, cut-lines, overprint and gouge marks.
  - Use the busyness room that is already measured.
- **Line 381, "give bright creatures paler skins", and "soft and a little chalky" in the style block (line 77).**
  This averages the inks down to fit the band.
  - Instead, hold the band with more paper inside the figure and fewer, fuller inks.
  - The eel shows it works. It is 31% to 33% white paper and measures chroma 21.9 to 22.5, yet by eye it reads as
    vivid as any figure.
- **Line 362 (the intro, line 181).** The splinter stays a tiny sliver in the bucket. The story's first image is the
  one place the sun should lead the frame, and here it is underpaid.
  - Take line 363's own fix, flat rings drawn in code, and make it big.
- **Line 239 against line 77.** The cards measure 42% to 46% edge share, and by eye the intro is dense with
  hatching. The style block itself asks for "little interior detail". Busy is not bold, and the owner dislikes
  busy.
  - Hold the cards to the lampstone card's flatness (line 175).

## draft-2: what to take, what to drop

**The payoff.** The game is pieces on a slab on a sea-glass table (lines 24-27). It is a conceit whole enough to
carry the interface: figures stand in depth, and arrivals wait at the light's edge (lines 154-157). Its steep
cost is real and its own: every figure has a base, the motions are a toy's, and the grade, the rim and the blur
must all be kept up in code.

**Averaged down:**

- The finish is pastel at the source.
- The hero is the palest figure on the board.
- The look lands on its references (line 374).

**Take:**

- **Lines 134-135.** A status is a stack of discs, and its height is the count. It reads at a glance, and a print
  can draw it.
- **Lines 137-138, the bell as the story's sound.** Amos speaks in bells (story synthesis, lines 163 and 294).
  Take the ring, the one bell and the three bells, as the cue for ending the turn and for going down.
- **Lines 72-76, the vivid words.** If draft-2 is picked, these are its minimum, not an option. They are untested at
  batch scale (lines 370-373).

**Drop:**

- **Lines 41-48, the style block's averaging words:** "matte chalky", "soft tonal shading", "soft, even overcast
  light", "no outlines", and "lilac grey, slate blue and sage". Together they make a cast at chroma 10.4 (line
  169).
- **Lines 213-214, a uniform 1.7x chroma grade as the look's source of colour.** It was set on this batch, and it
  lands strong colour at the references' mean.
  - It also pushes Keld's skin to coral orange (`review/grade.test.png`, bottom row; red plus orange 11.9%).
- **Lines 217 and 370.** The player's own figure is the least vivid thing on screen (chroma 12.3 graded).
- **Lines 119-120 and 50-52, the tilt-shift blur.** It is the photograph-of-a-miniature trope. The draft itself
  places its look nearest Tiny Glade and Townscaper (lines 374-376). Research lists Townscaper's toy town as one
  game's (research.md line 2259).
- **Line 137, the bell drawn on a post beside the board.** A bell on a post beside a snowy fight is Wildfrost's
  Redraw Bell (research.md line 2216). Keep the sound and drop the post.
- **Line 151 and the home screen's side walls.** The run is a grid of rounded square cells, and the home's walls
  are stacked rounded squares. By eye, both read as blocks.
  - Take draft-1's rounded pockets and carved passage instead (draft-1, lines 30 and 219).
  - The guard glyph's three stacked squares (lines 130-131) read as blocks for the same reason.
- **Line 362.** Stowe's face is modelled and Wren's is carved: two finishes in one cast.
- **The lemon spent on costume and buttons:** Stowe's sash and cuffs (line 313), the rare pips (line 127) and the
  yellow *Ring* label. An accent used everywhere is no longer an accent. Take draft-1's sun-only rule.

## draft-codex

Nothing to take or drop. Its brief alone (report, lines 17-18) asked for the round's one treatment that differs
in dominant hue and in light. Without it, the round compares two cool-led treatments that both give up cast
light.

## Done, and open

**Done:** I ranked the three drafts under the bold lens. Each take and drop above names its line. I re-ran the
casts' colour measures, and both drafts' numbers hold.

**Open, worst first:**

1. The round has no third treatment. Draft-codex was never made, so the synthesis picks between two cool
   neighbours.
2. Draft-1's carved ground is untested: no screen shows the print carried into the room within the busyness band.
3. Neither look has been shown to a blind looker who is asked which existing game it looks like.
4. Draft-1's "more paper, fuller inks" route to holding the chroma band is a reading of one figure, the eel, and
   is untested on the cast.
5. Draft-2's vivid words are untested at batch scale.
6. The stage's gate cannot read a treatment until `game.json` names an art run and a references file exists for
   delve. That is the synthesis's job and the harness's.
7. The open ask `T1-art-poses` changes `yard/tools/art/check`. A judge changes no code.
