# Client encounter UI notes

Run: encounter UI builder (packages/client/src/encounter), 2026-12-03. Spec: docs/yard/noir/ui/SPEC.md §4.2, §5, §6, §8.5.

## Scope decision
- The task names `src/ui/encounter`; no such folder exists. The skeleton's encounter area is
  `src/encounter/` (README "Layout and owners", SPEC §12). I build there and in `test/encounter/`.

## Plan (units, each ends in a browser check)
1. Symbol icons + the card face (keywords with wiki definitions, upgraded, Paired, temporary).
2. The hand: stable order, slot numbers, pair ties, ghost slots for staged cards, select, drag.
3. The clip: slots always shown, Both row, glasses, Hunch kinds, Floor, end-of-turn forecast.
4. Case band, side column, left column, plates, bubbles.
5. Pending choices: scry tray, topdeck and Exhaust banners.
6. Effects overlay on the timeline: play flight, spend flight to the lit step, pips to rings, stamps, hit pops.
7. Tests, typecheck, Playwright shots at 1440x900 and 1024x768.

## Progress
- Unit 1 done: symbol glyphs as cut silhouettes (shared/theme/glyphs.ts `solid`, Glyph.tsx draws it;
  `d` kept so draw/motif.ts is untouched). Card face in encounter/card/Card.tsx; keywords from the
  wiki's own rules.json + terms.ts matcher (encounter/card/keywords.ts). Seen: tooltip quotes rule 80.
- Units 2-6 built and seen at 1440x900 (S1, S2, S3, drag, spend replay frames, scry, cellar, inspect)
  and 1024x768 (S1, cellar, scry). No console errors.
- Bugs found on screen and fixed: fx looked for clip cards inside the clip region (they are siblings);
  the lit step came from the newest observation, so step 3 lit while 1 and 2 were still filling; the
  hand's hover flag stuck when a staged card unmounted under the pointer (now read from pointermove);
  the pointed card's tooltip sat under the player plate (pointed card now z inspect).
- Driver: scratchpad drive.mjs (dev server on 4363 with --bypass-lock; the stage run holds 4351).
- More seen on screen: Pairs with ties, Heat ("HEAT 2", byThen line), Junk (crossed cost, torn edge,
  TEMPORARY), Both row + Hunch +1 WILD + CLOSE THE CASE, topdeck and Exhaust banners with CHOOSE on
  the band (whole card presses it), a 9-card hand at 1024 with the pointed card whole, a targeted drag
  onto rat 3 of 6, the Drink warning (slot cracks, "DRINK: 1 FEWER SPEND"), play flight + hit pops.
- More fixes from screens: CHOOSE covered card text; UNDO wrapped at 1024; long names clipped; side
  column truncated (now 11 px, and pointing opens the whole of both texts); flag names printed with
  Markdown asterisks (now italics); END TURN's line wrapped off screen (extras moved to a THEN badge
  row); a Drink that also draws lost its warning (preview now folds events before the reveal).
- Owner-dated comments: Card.tsx, HandCard.tsx (BRIEF §5 dual use), glyphs.ts (BRIEF §1.4 symbols).
- Shared files changed (smallest): shared/theme/glyphs.ts (symbol `solid` paths + optional field),
  shared/ui/Glyph.tsx (draws `solid` when set), README.md (3 departures). Nothing else shared.
- Tests: test/encounter/{card,clip,fx,hand,drag}.test.ts (15). Typecheck clean; client suite 22 files.
