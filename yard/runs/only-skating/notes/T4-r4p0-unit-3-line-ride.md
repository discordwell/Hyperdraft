# T4 r4 p0 unit-3-line-ride: notes

- Lane: yard-trunk-lanes/only-skating/gameplay at 16dda6b27. Unit paths: mechanics/line/{payload,ride}.ts,
  test/{payload,ride,godtricks,velvet,edges}.test.ts.
- Read the brief and the architect's report. Starting.
- Wrote mechanics/line/payload.ts (menu, problem, name, read, none, turnEnd: land, ride, skate; Receiver; Dead Hang's
  bill; Marble Bearings and Patchwork Deck) and mechanics/line/ride.ts (closingHit, rideOn, payHeld, turnStart: Grip or
  wipe-out then decay; Wire Pads, Toe Caps, Foresight, Loophole; beforeBlock: codex passes Block; afterHit: tookOnRide,
  Kick's noSaves, Catch's Grip; keepsBlock: Last Rail, Scab Over). Both typecheck.
- Decisions: `none` is ride unless ride is refused (then the sturdiest landing), carried from T5 r3, so the harness's
  walks never end on a refused payload. Velvet hit at 1: the Receiver comes and Velvet leaves ("fled"), else her floor
  would hold the fight open for ever (LN154). Marble Bearings pays per Ultimate landed. Grip and the wipe-out only for a
  line that holds a card; an empty ride still closes in (LN652).
- Contract issue for the integrator: the debt settles `landed` in its own turnEnd after the line's deal; featsInput
  reads Bailiffs standing on the board then, so a landing that fells a Bailiff and holds his feat lets nothing go (7.1
  says the bar is read while both stand).
- Late notes re-read: 230 rows, LN658 last, unchanged.
- Wrote the five tests: test/payload.test.ts (promises 2, 39; breaks: a payload that commits a card, a landing listed on
  an empty line, a grab that forbids the landing), test/ride.test.ts (6, 7, 8, 10, 29, 48, 53; breaks: a ride that
  loses the line, a closing-in count a wipe-out resets, a Grip for each hit), test/godtricks.test.ts (13 to 16, 7.3;
  breaks: a held hit paid at a winning landing, two riding god tricks at once), test/velvet.test.ts (30 then 31, 32 by
  arm), test/edges.test.ts (carried classes). All typecheck; they wait on line-bar, feats, debt-fight, line-foes and
  line-view bodies to run. Planted lines, so they need from the fixture only `fixture`, `foesOn`, `withLine`,
  `withTuning`, `failsAsExample` and the STARTER cards.
- Late notes re-read: 230 rows, unchanged.
- Siblings landed. First run 37 of 42; fixed: Velvet's reach is read before the deal (the felled leave the carry
  order); the landing no longer pushes landedOn twice (deal does); freshLine clears held, sand and the mark (dropped my
  copies); tests measure foes' health with their Block taken off (the wall raises Block in its turn), the winning
  landing's bill by its heldLanded events (her health after a won fight is not the measure), and line-bar's afterDraw
  clears wipedOut, so the energy is the measure. 42 of 42 pass. 7.3 is now played with the fixture's own cards, and
  promise 53's lock is played (a Kickflip out of the deck while the line rides, back at the landing).
- The debt settles from its own `standing` list (debt-fight), so the contract issue above is answered there.
- engine.promise-examples: 50 of 53 named; 24, 40, 49 are other units'. mechanic.contract passes.
- Late notes re-read: 230 rows, unchanged.
- line-foes' loot step (`foesBeforeBlock`) is called from my lineBeforeBlock now; foes.test's loot example passes.
- Velvet hit at 1 is read from deal's landedOn (a landing spent on the foe before her does not hit her).
- Added edges: a landing on a grabber who stands does not free her. 43 of 43 pass; tsc clean on my files.
- Stage gate in the lane (`pnpm yard check --stage T4`): all ten pass at this moment (siblings still editing).
- Mis-step: `npx biome` fetched an unrelated npm package (an env-var CLI); it made an empty ~/.biome and an npx cache
  entry, both removed. The repo has no biome script; tsc and the tests are the checks.
- Late notes re-read: 230 rows, LN658 last, unchanged.
- Report written: run/results/T4/r4/p0/unit-3-line-ride.md. Late notes at the last read: 230 rows, LN658 last; 27
  taken, the rest not mine (placed at other stages or units).
