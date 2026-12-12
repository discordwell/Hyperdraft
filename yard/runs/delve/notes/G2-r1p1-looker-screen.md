# G2 r1 p1 looker-screen: notes

- 15:41Z start. Lane `yard-trunk-lanes/words`, branch yard/delve/G2, head b63498bef plus the p0 fixer's uncommitted changes.
  Scratch: `yard-trunk-lanes/delve/scratch/G2/r1/p1/looker-screen`.
- Late notes read at start: 144 rows, LN1 to LN168. G2-placed: LN121, LN158, LN168 (new since launch: LN168).
- 16:20Z Tools in scratch: plan.ts (expert keys per seed), frames.ts (97 frames x 6 sizes, walker + own checks, photos),
  play.ts (a run by gestures from the title, hover tour, L143 drawers/peek with cards laid, resize sweep in a fight),
  montage.py, grid.py. Build copied to scratch/build (b63498be-dirty, 15:21Z). Plans: Hard 1000003..12 all lost by
  fight 5; Regular 1000004 reaches 7 fights.
- Frames 582 pages: 0 load failures, 0 page errors, 0 scroll, every control tipped, no control clipped. Words past
  box only sub-pixel (<=1.33 px, the trunk's fit, LN168). Gate verdicts at b63498be: 20/21, clipping only.
- By eye so far: (a) reward-peek: the raised face stands in the reward row at card size, reads as a 4th card, all
  sizes. (b) The Mason's and the King's lines stand over their own feet at 1024/1280/1440. (c) Trader: the removal
  rows look exactly like the stock (same card, same coin price). (d) ending-won fixture says 0 rows down, 0 keepers
  on a won run. (e) stats drawer one line (known asks). (f) scene pictures stand-ins (art's).
- L143 at 1024: deck drawer, settings, a peek opened and closed with cards laid: state and cards unchanged (x2).
- Resize 1024..2560 in a fight with cards laid: figures, hand, state unchanged, no scroll.
- Late notes at this append: 144 rows, LN168 last; none new.
- 17:05Z Played by gestures: Regular 1000004 at 1024x768 (323 actions to the ending, Act 2) and Hard 1000011 at
  1280x720 (178 actions to the ending). 0 refused, 0 errors, 0 scroll. 293 controls hovered off drawers: each opened a
  tooltip inside the window. L143 (drawers, settings, a peek with cards laid): unchanged, 4 times. Resize in a fight with
  cards laid, 7 sizes, twice: unchanged.
- Names on, 60 fight frames x 6 sizes: no face past its box by more than 1.33 px (2560; 0.67 at 1024/1280). LN168's
  55/37 px faces are mended on this build. 'beside' with Names on: 31 words at rest.
- Harder way's pay chip ("+3") touches the stop below at 1024x768 and 1280x720: -3.8 and -3.6 px into it (fixture run
  and live run pages, both runs). 12+ px clear from 1440 up.
- Rest: +21 drawn twice (bar's rest mark and the bunk chip), same words in both tips.
- Act seam: the opening panels looked see-through in the play photos; the seam probe shows a 220 ms fade-in (opacity
  0.55 at 80 ms, 1 at 400 ms) and idle() true during it. Not a defect: withdrawn.
- Resize sweep (18 sizes) over 16 states (peek open, drawers, scenes, intro, settings): no blank, no error, no scroll,
  nothing vanished. Crashed on the 17th (names-faces) in my tool, not the page.
- Late notes at this append: 144 rows, none new.
- 17:40Z Peek hops sides on resize (fight-peek 1280x720 -> 1312x738; forge-peek 1120x810 -> 1152x824). Fight stays
  live under the deck drawer: a drag lays and WORK plays the turn under it; the drawer blanked the Mattock mid-replay.
- Report written: run/results/G2/r1/p1/looker-screen.md (9 findings, two worst 2). Late notes at the last read: 144
  rows, LN1..LN168; none new since the start but LN168, which was there at start.
