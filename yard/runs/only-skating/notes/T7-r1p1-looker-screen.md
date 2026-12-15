# T7 r1 p1 looker-screen notes

- Started 2026-12-15. Lane: the graphics lane of only-skating. Scratch: the seat's scratch folder (pnpm yard stage scratch ...).
- Late notes read at start: LN257..LN393 (56 rows).
- Read p0 integrator, verifier, fixer reports (as claims only). Lane at df9abd44e plus the fixer's uncommitted work.
- The lane's build (packages/shell/dist/only-skating, df9abd44-dirty, 23:29) is newer than every client source; I serve a copy of it from my scratch with the play server, so no build writes the lane.
- Browser: one slot (slots.browsers); my scripts open through packages/shell/gfx/browser.ts launch(), which waits for the slot.
- 08:55 Waiting on the browser slot (first-timer holds it). Read the gfx loop's own shots (1440x900, three sizes on a few pages) meanwhile.
  - Shop at 1440x900 (gfx shot): the part "PATCHWORK DECK" is cut at its tile's right edge ("PATCHWOR"). To confirm live.
  - Title, new-run and ending pages: small controls in the middle of a bare grey page; to confirm at 1920 and 2560.
- Wrote tools/play.ts (scratch): plays by mouse gestures, sweeps each new screen kind across the five grid sizes with a DOM audit (offscreen, covered, clipped, cut words, small text, untipped controls).
- 08:56 From the gfx shots (to confirm live):
  - Deck drawer: card rules in a serif face, the hand's in the sans; the same card in two type faces.
  - Aim state (gfx fight-aim): a pressed aimed card marks no foe as pickable; the shell's Plate as a target is a borderless button the same colour as at rest.
  - Map drawer draws the run's map top to bottom; the run page draws it left to right.
  - Title and new-run are the shell's bare default pages (no game picture or ink).
