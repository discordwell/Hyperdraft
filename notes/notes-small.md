# Lane small

12:21 begun from 17b1ee1b27.
Tools: ~/play/small (build.sh builds the last commit on w2 and serves 5481; up.sh, d.sh browser on 5482; mk.ts makes the scenes, load.sh NAME, hold.sh, drop.sh, sheet.sh).
12:35 Looked at each on the page:
1. A tired or a new one with Rise already says why ("It has acted this turn"); nothing makes a rise too dear (it costs nothing). Silent only: one without Rise (board/hold.ts refusedAt overHand -> null). Mend: a refusal "stays".
2. The tie rule is the plain one already (first that joined, floor.ts biggest). The one meant shows only by its numbers (4/4 -> 6/6) or its strike, and not at all for a card kept or before it is over anything. Mend: HandView names whom "your biggest" means, ring from lent.tsx REACHED.
6. Over the small bubble nothing shows what stays undone. Mend: a sign of it, barred (crossed.tsx Barred), on the small bubble. Ocean Sunfish's rule holds young too, so it gets none; check the place's line in hand.tsx "does nothing its card says", which would be false for it.
4. Seen: with one kind of mana (the disc) "20 -> 15" does not fit the cup: the arrow lies through the 0. Two kinds fit. Mend: size by the room, as the phone does (client/pool.tsx ManaCup).
6b. A young one does its joining deed ONCE IT HAS EATEN (rules), so no bar: the deed's sign stands lit on the big bubble's numbers and faint after the empty dots of the small one.
12:55 Found beside 1 (same class, a real bug): a TIRED one (acted, or stunned by a tail) led to the attack or a strike goes home silently, and over food it is told "The food is already spoken for" with 3 lying there. And a stunned one led to the hand is told "It has acted this turn". Mend: refusal "tired"; the engine's word becomes "it is tired this turn". Regression tests in client/test/water.test.tsx.
5. The cross's dark colour goes into the wiki's own sheet (skin-wiki.tsx), so it is dark only once the paper is there.
3. On turn 1 of the first hunt since the limit changed: "≤ 8 → 7" (FallView.handWas), as every other number that will be another.
12:35 first cut of all six committed, building

12:50 SEEN ON THE NEW BUILD by mouse at 1728x934: 1 (Rockfish to the hand "No Rise: it cannot go back to your hand", tired Moray at the attack, the seabed and a strike "Tired this turn: it can only wait", key R too), 2 (green ring on the first Rockfish for Stir Up Food and Grab), 4 (20 -> 15 with air, one disc and two), 5 (with skin-wiki held back: white cross on dark; dark on paper after), 6 (9/9 with a lit fin, 1/1 with six empty dots and a faint fin). 3 wrapped on three lines, mended to one line, not yet seen. Regression test found Wreckfish had no sign (drops food): given one. Build 4 (/tmp/small-build4.log) brings 3; then the phone.

13:14 LANDED on pelagic/screen 75f7180584 (read back). By mouse at 1728x934 and by finger at 844x390 (844: refusals, ring, bubbles, limit, cup). Letters A, E, G, R, T that a fish refuses now say why too. Suites: rules 40 files 2376 passed; page: 11 files 127 passed, water and aim run again on the landed commit (/tmp/small-last.log). Browser, tunnel and server on 5481 closed.
Seen, not mine, not touched: on a phone in Act 3 (a3-first-slime, turn 1) the hunter's strike number 9 lies over the last line of his sentence.
13:19 The last run on the landed commit: water, aim, hand, fight, numbers: 214 passed.
