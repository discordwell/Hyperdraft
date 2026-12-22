# T7 r1 p0 unit-3-run: notes

Lane: the graphics lane of pelagic. Scratch: the seat's scratch folder (`pnpm yard stage scratch ... --seat unit-3-run`).

Paths (architect's table, unit `run`): `client/views.tsx`, `client/grid.tsx`, `client/bar.tsx`, `client/behind.ts`,
`client/test/pages.test.tsx`, `client/test/ahead.test.tsx`, `client/test/rest-seen.test.tsx`,
`client/test/run.test.tsx`. Answers B5.27, `screen.map-shows-ahead`, `screen.harder-way`,
`screen.money-always-shown`, LN2016.

## Log

- Read worker.md, the brief, the architect's report and shape.tsx; read the template's views.tsx, grid.tsx, behind.ts and
  the three template tests in my paths.
- Probed the pack (seed 7, healed greedy walk; scratch probe/walk.ts): the board at a Rest stop has `next` empty and
  `offDuty:rest|study` legal; at an Unknown `next` empty and `mech:fall:way:*` then `mech:fall:out:*` as hub acts; the
  Treasure opens a reward with `prizeRelic`; `study` after a practise; boss relic choice offers one keepsake. No map
  scenes, no act panels, no content ending (OverView.ending empty).
- Plan: route board -> run, or rest (an `either` stop being chosen), or service `unknown` (a `prize` stop being chosen);
  study -> rest; fence -> service `fence`; reward prizeRelic -> service `treasure`. Run page = RunMap (down, slope
  backdrop, legend off) + a key column + GangStrip band; phone scrolls the map down. Bar = health, catch, keepsakes
  held, depth, The Gang (drawer `gang`, the deck view per screens.json), map. Ending: won = engine's ending pictures
  over the page, then a picture and the summary; lost = one picture, no words, the summary.
- Asks to file: kit pieces as data (LN2016), terms for health/depths/fight/hard fight/boss, RunMap data-thing on
  stops (harness), content ending (gameplay). Shape asks for the integrator: GLYPHS has every name I draw.

## Built (late)

- views.tsx rewritten: `route`, `viewsOf`, the run page (RunMap down the slope, key column on a desk, the Gang strip
  band by gang.tsx `stripOn`/`stripHeight`), the map drawer, the keepsakes drawer, scenes and the ending's pictures
  over a page, the ending either way. grid.tsx: `layerOf`, `stopsOpen`, `MapKey({map})`. bar.tsx: RunBar with health,
  catch, keepsakes (fit to the bar's room, the rest in a drawer), the kit as its word, depth, The Gang, the map.
- The shell's BarItem names a prop `valueOf`: an item with no value passes `valueOf={undefined}` (TypeScript reads
  Object's own otherwise).
- Tests: test/run.test.tsx (new), test/ahead.test.tsx and test/rest-seen.test.tsx rewritten for the slope and the
  Rest. 13 pass in the lane. Five mutations of my code each fail a test (rest routed to run, map never scrolls,
  keepsakes as a count, no catch on the ending, open stops not handed, phone bar unfitted, kit left off).
- tsc: no error in my files on either config. Errors left in beats.tsx, facts.tsx, dress.tsx, index.tsx, table.tsx
  (other units'). pages.test.tsx fails in facts.tsx `truth` (the frames unit's), not in my files.
- Asks filed: T7-kit-held, T7-run-terms, T7-ending (gameplay), T7-stop-thing (harness).
- Late notes re-read: 91 rows, LN2001 to LN2091, none new.
