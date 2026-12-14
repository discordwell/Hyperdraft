# T2 r1 p0, draft-3: the story, one draft

The draft is `docs/yard/only-skating/story/draft-3.md` in the gameplay lane
(`yard-trunk-lanes/only-skating/gameplay`), uncommitted, 971 lines. I wrote no other path in the lane.

## The story in brief

- **Title:** *Only Skating* (the owner's words). I checked it in Wikipedia, Open Library and Steam and found no work
  with that title. *Consequences Are for Other People* is second. *The Deep End* is taken many times, so it is used
  only as the pool's name.
- **Hook:** you're a skater in a grim far future at war, crossing it to skate the oldest pool there is. The army wants
  your loot, the brutes want a meal, and the pool's ancient keeper wants you off his ground. The dark gods sell you
  power that always costs you later, unless you land a 720.
- **Frame:** research 4.1, Frame 3, taken by seat number. Two of its images were already used by the last game, so
  this draft replaces them. The ledger becomes cracks of dark light in the skater's board. The bored bureaucrats
  become bored old gods who have seen every trick.
- **Hero:** Tam, a skater. She wants to skate the Deep End. No earlier game's hero wanted a place to skate.
- **Hook object:** the zine, an old skate zine handed from skater to skater. Each act is one of its double pages, so
  the zine is also the run page (B5.27): her pen line shows the way taken, pencil marks the roads still open, and
  scribble or BUST marks the roads shut. Every stop's kind can be seen ahead, and DON'T is written over every dark
  gods stop.
- **Villain:** Velvet, the dark gods' salesman. He was once the best skater of his age. He took the gods' offer never
  to fall again, and the price is that his wheels never touch the ground. He sells to Tam and also to everyone
  hunting her. He is met in Act 1's home, and his double dealing is the story's turn at Act 2's midpoint. Hints come
  before it, and each hint has a plain explanation in the same scene. In the ending, Tam's 720 makes the gods say
  the owner's line, and the consequences land on Velvet.
- **Acts and bosses:**
  - *Holy Ground*: the cathedral city. Colonel Grimshaw has told the unpaid Levy that her loot is their back pay.
  - *No Man's Land*: the front, where the trenches are half-pipes. Gristle the Cook has promised her to the Maw for
    dinner.
  - *The Deep End*: Lord Alabaster's dome of preserved skating grounds under a painted noon sky. He wants her off his
    ground because skating wears the concrete.
  - Velvet backed all three bosses with the gods' power.
- **Cast:** Wheels (mentor and trader; she lost her legs to the gods' price) and Nibs (a young brute who only wants a
  go on a board). Each cast member has a want, a fear and a line, and each line is spoken somewhere in the story.
- **Parties (LN273):** fifteen, plus the dark gods. Each has its own name, a trope a player knows at a glance, and its
  own want of a skater. The research's held-back tropes are left out.
- **Pools:** 16, 12 and 9 pieces. Each act has two follow-up pairs. Every encounter has a way in and a way out, and
  every optional trick pays something small from the owner's list.
- **Also in the draft:**
  - the intro in three pictures, both seams (she heals fully, and no fight comes between a boss and the next call),
    the ending in four pictures, and a loss picture for each act
  - three sample runs told in the player's voice
  - every line of both parity tables marked ours, changed or absent
- **Owner's words built as given:** the dark gods say LN264's line ("Yeah, consequences are for other people.") with
  its date. "Booty" is in the Levy's mouths. Wheels says "never ends well". The owner's opening line is not used,
  because its tagline belongs to another game (grimdark-3, LN274).

## Checked

- **Names:** I checked every proper name with `belongs.py check --items` against 540 rows: no hit. A planted list of
  the theme's own names did hit (grimdark-12, xenos-1, xenos-14), so the check works. `belongs.py check` over the
  whole draft also exits 0.
- **Clashes:** "Sallow" was a town in delve's draft-2, so the Act 1 boss became Grimshaw. A seer's title that belongs
  to the setting was replaced with "the Forewarned". The warrior nuns are tied to a stair, not to silence.
- **Titles:** I ran the title searches one request at a time and saved the answers in this seat's scratch folder
  (`titles/`).
- **The stage's gate:** not run. Its checks read `bible/story.ts` and `bible/screens.json`, which the synthesis
  writes, and this draft writes neither.

## What is open

- **The session clock:** the owner's ask `T1-session-clock` is still open. The draft keeps L75's default of no clock.
- **Synthesis:** the voice page, `bible/story.ts`, `bible/screens.json` and the hook in `game.json`. The draft's
  sections 5.4 and 9 give their material.
- **T3, the mechanic:** what each party does in a fight, how a debt lands, and what the line counts.
- **T6, the look:** each party's design and each act's colours. The draft gives each act's light, the parties'
  at-a-glance cues and the zine as an eighties page.
- **Art load:** fifteen parties is a large art load. If A3 or T6 has to cut, the Forewarned and the Huntsman go first.
