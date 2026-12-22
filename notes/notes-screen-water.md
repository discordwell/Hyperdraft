# Screen, lane 3 "water" (branch pelagic/scr-water, worktree ~/wt/scr-water)
- 11:53 started from pelagic/screen 314e63ac8. Wishes on the board at 12:03.
- Plan: (1) `names` prop for hand + rings on fish; (2) layout as toys/guests/places.ts, six fixed places (berth); (3) Rise band + hang; (4) Act button; (5) boardOf for a held key: pale shapes, now->then, who makes room; (6) lanes: number that reaches; (7) eat notice, stages, arrivals; (8) water.test, rehearse.test.
- 12:40 second pass. Landed d6611a337 (names, Rise, Act, pale, berths, eats, stages, arrivals, putAt). Since: phone pass (waiting fish fill their place: stand.ts `roomy`; MATH, stages, eaters, guards clear), water.test's crowds are made with test/helpers/water.ts. Desk 6 fish + 6 kin: no number over another at any size.
- Runs: `node games/pelagic/client/test/water.browser.ts --url … --shots DIR [--only full] [--phone]`; never edit client files while it runs (the dev server reloads the page and the run dies with "undefined (reading loadSave)").
- Left: full floor with a card held (ghosts, who makes room) once pelagic/scr-hand is on pelagic/screen.
