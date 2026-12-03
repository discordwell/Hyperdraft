# art-pulp-look-chars-2 notes (2026-12-03)

Task: judge character poses of the second half (no generating, no prompt changes). Verdicts ->
art-runs/yard-noir/qa/B/chars-2.json

Share: char ids sorted, detective left out (15). chars-1 (yard/notes/art-pulp-look-chars-1.notes.md) took the first
half rounded up to 8 whole characters, nightbird included, so this share is the other 7, with no overlap and no gap:
peacoat, pickpocket, professor, ragpicker, sewer_rat, yard_bull (3 poses each) and ragman (5 poses) = 23 images.
Gate record in generated.json: edge_px 1 and components 1 on all 23; fringe_px 3 on most (packet B gates sprites on
edge_px, not fringe_px, so fringe 3 does not fail them).

## Judged keys
How: each matte composited on flat mid grey (full view) and at 400 px tall on the 8 Act 1 band colours
(scratchpad look.py; Read shows a matte's zero-alpha RGB as a glow on black, so the raw Read view misleads).
Bounds: no figure touches its canvas edge (closest: ragman hit 7 px from the top).

- char/peacoat/idle PASS: laughing up, fists, cobalt coat open, cap, bell-bottoms, boots; as the sheet; faces left.
- char/peacoat/attack PASS: right fist swung out to screen-left, left cocked, laughing; reads at 400 px.
- char/peacoat/hit PASS: thrown back to screen-right, eyes shut, mouth open, both arms out; hands 5 fingers.
- char/pickpocket/idle PASS: as the sheet and the probe's kept idle (jade coat, lemon scarf, watch out, hand in pocket).
- char/pickpocket/attack REJECT (2): the idle's upper body again (watch dangled at arm's length, other hand in pocket,
  calm face), legs spread: no shoulder driven forward, no hand darting for a pocket. The character line's fixed
  reach-with-watch pose beat the attack words (the Nightbird-hit failure of packet B).
- char/pickpocket/hit PASS: thrown back toward screen-right, eyes shut, mouth open; reads as struck.
- char/professor/idle PASS, attack PASS (pointer cocked high to rap down, crouched), hit PASS (front foot lifted,
  thrown back, eyes shut, mouth open). Gown is the sheet's purple (stronger than "faded"), same in all three.
- char/ragman/idle, attack1 (hook pole thrust at screen-left: a thrust more than an arc, reads as the pole attack),
  attack2 (ledger flung out on its chain), hit (head back, eyes shut, cuffed hand flung out, front foot up), defeat
  (slumped in his own coats, dazed, pole and ledger kept): all PASS; one person in all five, as the sheet. The coat
  heap is the brief's patchwork, in big patches, not clutter. Lost edge 0-3% on indigo, teal and plum.
- char/ragpicker/idle, attack (pole thrust two-handed to snag), hit: all PASS. Trousers greige, not light grey, as the
  sheet. Lost edge on flat Prussian 11-25% (the coat's shadow side); by eye on the real flats and coal-cellar plates
  the figure keeps its outline (sack, legs, cap, lit coat). Ruling 4: a measure that fails but not by eye does not block.
- char/sewer_rat/idle, attack (low lunge, jaws open), hit (reared up, head back, eyes shut, paws flung): all PASS.
  Fur in many small tufts rather than "a few broad clumps", but as the sheet and a texture at the rat's 1/2-person
  size; reads well on the wine-cellar plate (lost edge 5-10% on flat wine, 0% elsewhere).
- char/yard_bull/idle, attack (club overhand, lantern back), hit (thrown back, eyes shut, mouth open, front foot up):
  all PASS; true black slicker, Prussian cap, brass lantern without glow, club in the far (right) hand; 0% lost edge.
- pickpocket on flat deep teal (the pier, a street case) loses 25-30% of edge tiles (jade coat's shadow side); by eye on
  the real pier plate it holds. Cast-level, not this pose's fault; noted for the coordinator.

## Mix-up check
- char/pickpocket/attack vs char/pickpocket/hit (and idle): all three hold the watch out at arm's length with the
  other hand in the pocket; at 400 px the attack and the hit are both wide-legged figures with the same arm out. The
  attack is the weaker (its action is missing), already rejected. No other pair in the share is confusable.

## Done
23 judged: 22 pass, 1 reject (char/pickpocket/attack). Verdicts: art-runs/yard-noir/qa/B/chars-2.json
