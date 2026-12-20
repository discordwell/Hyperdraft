# T6 r5 p0 fixer: notes

2026-12-20. Seat `fixer`, stage T6 (style), `only-skating`, round 5 (amend-packet).

- Read the worker rules and the brief. Lane: the graphics lane of `only-skating`. Scratch: the seat's own.
- Read `run/results/T6/r5/p0/referee.md` and `revise.md`. Three gate findings to mend: (1) the Last Park's joint
  lines end at figures' heads, (2) the blessings' changes on Scuff do not read at the fight's size, (3) the
  Receiver's outline reads as a film's horned villainess.
- Late notes read at the start: 207 rows, LN257 to LN635.
- The seat's measuring frame: a new proof `panel.changes_fight` (render/sizes.ts `CHANGES_AT_FIGHT`, drawn in
  render/page.ts, kept by keep.py in style/vigil/proof/): Scuff at a fight's size at 1024 x 768 in her riding pose, on
  the fights' slate and on the Last Park's concrete, unblessed, each change, all four, with an unblessed check in the
  middle. At the base a change moves (dE >= 20): spin 45, grind 59 to 62, flip 5, hands 10 to 13; the check 0.
- Three regression tests in `client/test/vigil.test.tsx`, describe block "the look as the referee of T6 r5 read it".
  All three fail at the base: the Last Park's fight has thin lines ending at figures at 0.18, 0.42 and 0.86 of the
  width (and Velvet's at 0.59 at 2560 wide); the flip change moves 5 pixels; her horns rise 37.5 head units against a
  Bailiff's 28.6.
- The joints are the four `seam` cords of `park()` in `client/skin/collection.ts` (u = -.315, -.086, .089, .351).
- Late notes read again before this append: 208 rows; LN636 is new (placed at T3, the mechanic: not this stage's).
- Codex f1 (fresh thread, 13 min): the four seams off; the cut glows, the eyes lit, the crust spread with violet
  cracks, the fingers a joint longer; the Receiver with the Bailiffs' horn curve, a cropped head, a split coat over
  legs and a low blade. The three cases pass on its renders. It kept `panel.no_pass` by a special case in `fight()`,
  because my brief listed that panel as unchanged: my mistake, sent back.
- Seen in f1's renders: the Receiver's coat reads as shorts; the crust reads as white ice; the cut close up as a strip
  light. Brief f2 sends these four back.
- Late notes read again before this append: 208 rows, no row added since LN636.
- Codex f2 (same thread, 16 min): the no-pass special case gone; the Receiver's coat a long coat open over her legs;
  the cut with a black heart; the crust matte. All 49 cases pass on its renders. Seen: the crust now reads as fur
  cuffs, the coat's own fur's colour and grain. Brief f3, the last turn, sends the crust back.
- Late notes read again before this append: 208 rows, none added since LN636.
- Codex f3 (same thread, 13 min): the crust a hard grey shell with violet cracks. All 49 cases pass on its renders.
- Kept: `keep.py` copied the renders, `keep.py --check` exits 0; `refs.mts` wrote the references again (lines barely
  moved). In the lane: all 49 vigil cases, the client's 256 tests, `tsc`, `pnpm gfx` and `belongs.py check` pass. The
  gate passes: hue-spread (64), public-paths (200), vibrancy-and-busyness (70).
- The render service is stopped; no browser, agent or server is left.
- The packet says what changed: the bare banks, the four changes and their proof, the Receiver, a belongs row for the
  film's dark fairy, the fixer's three Codex turns.
- Report written: `run/results/T6/r5/p0/fixer.md`.
- Late notes read again before finishing: 208 rows, LN257 to LN636, none added since LN636.
