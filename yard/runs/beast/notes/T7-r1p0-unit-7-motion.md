# T7 r1 p0, unit-7-motion: notes

Unit "motion" of the architect's plan: `games/beast/client/beats.tsx`, `games/beast/client/test/beats.test.tsx` (lane
`yard-trunk-lanes/graphics`). Delivers `cues: CueTable<Shape>`.

## 06:27 start
- Read worker.md, the brief, the architect's report, late notes LN6 to LN44 (none added since launch past LN44).
- Probed the pack's logs (scratch `probe-log.ts`, `probe-fight.ts`): a scare is an `hp` event of cause "bleeding" on
  its target (core `loseHp` through the pen's port), never a `hit`; a Loud number is the same on every loose thing after
  it; a played card goes hand -> resolving -> discard (no `played` zone in core: `turnState.out`, not observed).
- Burst: `riled` status events come before the `burst` mech event; `ran` events before both.
- Gap: no observation names the cards played this turn, so "played -> discard as the turn ends" needs a field. Ask for
  `PenTurn.played` (core `turnState.out`) in the report.

## 06:50 built
- `beats.tsx` written: Fright landings (hp bleeding + panicked) as hits; a play's own Fright as his attack (blow at the
  front thing, sweep otherwise), its Loud number (read from the card's face, from the end) as one volley; door stamps
  (glyph `held`) on ran/lured/held; shut = his slam, the cell's defeats together on the first caged event; lock = a
  hold; burst = each thing out in its attack pose with its Riled stamp moved onto the burst; pen numbers and dares as
  holds (readMs at off); hand -> played on a play, played -> discard at the endTurn block's end (needs `PenTurn.played`).
- 16 tests in `test/beats.test.tsx`; all 16 fail on the template's table, pass on mine; tsc clean for both files.
- Soak (scratch `soak.test.ts`): the sim's expert, seeds 1-6, Regular and Hard, 1462 steps, every step laid out at
  off and light: every attack's hits land, every caged thing one defeat, every play one flight to played; 0 problems.
  A play replays in 0.59 s median (0.9 max) at light, a press 2.5 s median (4.7 max).
- Late notes re-read: LN6 to LN44, nothing new.

## 06:58 done
- Report written: run/results/T7/r1/p0/unit-7-motion.md. Late notes re-read at the end: LN6 to LN44, nothing new.
