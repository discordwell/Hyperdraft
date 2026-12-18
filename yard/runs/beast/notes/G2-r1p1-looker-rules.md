# G2 r1 p1 looker-rules: notes

- Start. Lane: graphics, head a66127700 plus the p0 fixer's uncommitted mends. Scratch: the seat's own.
- Late notes read at start: LN6 .. LN416, S1-Q1, S1-Q2 (rows placed at G2: LN399, LN400, LN401, LN402).
- Lens: the rules and the owner's rows. Fix nothing.
- Browser: queued my driver behind the slot (looker-first-timer holds it). Own copy of the lane's build (a6612770-dirty, dist of 15:55, build 714269dd6054) served from scratch.
- Read the gate (fixer's gate-1.log: 20/23, fails clipping/glyphs/installed-card-seen on harness asks), screens.json, parity.ts, WORDS.md, synthesis 2.x.
- Facts dump of every frame at 1440 (scratch facts-1440.txt, with tip title and line).
- Candidate F-study: the rest choice says "Make a card better" / "Pick one card of your deck", the study page heads "Make one card better", but the pack gives three (content/index.ts studyUpgrades 3; synthesis 497, 965 "Ruth reads three cards their pages"); the control's aria (dayOffAction) says three. To confirm live: heading and BACK after one upgrade.
- Candidate: the rest stop's own tip says "Done." while its choice is still open (run-11a).
- F-study confirmed in code: the map's Rest stop tip says "Ruth makes three of your cards better" (grid.tsx doesSays), the rest's own choice says "Make a card better" / "Pick one card of your deck" (views.tsx offerWords), the study page heads "Make one card better" (views.tsx Study); core openStudy gives economy.studyUpgrades = 3 (content/index.ts). The game says two things.
- Candidate: "rested" page (rest with one way on): a blank page, "+N You slept." and one GO ON button; health not shown (WORDS rule 8, LN379).
- Candidate: the opening (Nan's three things) and the shop draw no Nan, no bars of Cell One, no hatch (screens.json Neow, Merchant). LN200 bars new flat pictures; check for an ask.
- Candidate F-piles: the draw and discard piles are hover-only (fight.tsx Pile: role img, no press), so they never open; screens.json Combat says "The piles open"; delve's piles open a drawer (delve fight.tsx Pile `open`, its T7 r6 F10), LN20. To confirm by click.
- Candidate F-nan-order: the opening ("Nan has kept these for sixty years. Take one:") comes after the first reward and before the row-1 home scene that says "This is Nan ... I've kept these for sixty years. Take one." (content/map.ts rowOf: Cell One plays on the first row he chooses on). Nan named before shown; "Take one" after the take. To confirm live.
- Still waiting on the browser slot (first-timer holds it).
