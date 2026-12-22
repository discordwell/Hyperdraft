# T7 r1 p0 verifier notes

- 2026-12-20 start. Lane: the graphics lane of pelagic. Late notes read: LN2001..LN2093 (145 rows incl. LN2019-2022 etc).
- Working copy of the lane's yard/ in my scratch (wc/). Baseline client suite green there: 25 files, 206 tests, 219 s.
- Gate verdicts (integrator, at b5e13e762; head f66165d06 adds only readers): blocking screen.clipping, screen.harder-way, screen.phone-fits, screen.phone-no-hover-only, screen.phone-press-size; art.screens band fails.
- Plan: deliberate breaks per rule (wc only), harder-way root cause, play by a browser at two sizes.
- Deliberate breaks (26, wc only, tools in scratch): 16 caught, 10 survive. Real gaps: aim-pick-dead (press on a targeted card picks nothing up; aim.test sends Local aim itself), foe-no-thing (LN2064a test reads only the data-thing present), gang-now-hidden (count's drawn text gone; test reads aria-label), ctx-on-offered (right-click test reads 4 files, not stops/shop where cards are offered). drag-drop-ignored and eat-drag-waits held only by play.spec, red at this head. Equivalent/weak: aim-no-press-target (plate keeps the press), scry-says-flipped (sign), phone-tap-small (gate's phone-press-size holds it).
- Composed screens read: END TURN a plain button and mana "1 drift 1", where the packet (L61) asks a whorled shell and beads in a cup; skin/ui.ts endTurn exists, unused by the client. Three piles (unseen, spent, out) draw one card-back mark each, told apart only by tooltip. Title page no picture: shell's Title has no picture slot (harness).
- harder-way: frames (facts.tsx) record run-1..3 only at an act's first board; ahead.test finds a board with a hard way on seed 7, so the fault is the frames', not the content's.
- Kit shown as the word "Kit" with pieces in its tooltip (LN2016): waits on ask T7-kit-held.
- Played the built slice by mouse in a browser (my scratch build, browser slot held) at 1440x900 and 1024x768: title, start, three intro screens, map, first fight. Press-then-press on Nip works (3 foes ringed, the press on the foe plays it); drag onto a foe works; ring opens; ink toggles; scry answers. A click on an untargeted card does nothing (the architect's table promised click-then-stage). Both runs lost the first fight with the proposed orders; with 6 kin and the hunter, plates overlap (the hunter's health under a kin's plate) and near-row chips sit over far-row plates. The lost ending says nothing of the loss.
- compose:home is the shell's title page (facts.tsx), which draws no picture; other games compose home from a rest page.
- Late notes re-read: 93 rows, none new.
- BALANCE and an add on the first board in the browser: steps taken, line updates, travel goes on (no hang): the replay fault is the record's, rated 2.
- Report written: run/results/T7/r1/p0/verifier.md. Late notes read last: 93 rows, LN2001..LN2093, none new.
