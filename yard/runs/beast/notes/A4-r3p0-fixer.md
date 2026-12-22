# A4 r3 p0 fixer: notes

## 2026-12-21, start

- Lane: the gameplay lane of beast, branch `yard/beast/A4`, head ab2223f42 (the integrator's last checkpoint).
- Late notes read: 214 rows, LN6 to LN747. After launch: LN742 to LN747. Mine among them: LN746 (O-5 and elites
  stand after a big first turn; the Doorman's two forms, SCP-3125's part and every spider say what A Hundred Days does).
- The user's request (ADDENDUM-34, the owner on loudness and upgrades) is already intaken as LN731 to LN740. This
  stage's part is LN731/LN736/LN739: Loud and Quiet one job each, preview equals the fight; no upgrade changes here
  (LN739). The census and replacements are A5's (LN740).
- Integrator open: gate fails on fights.every-fight-ends (Grey Man, seed 1000059), ask A4-trap-race; wiki asks.

## 2026-12-21, plan

- LN746 (placed A4, arrived after the seats were cast; the integrator left it to "the next A4 round", which is this
  seat): (a) O-5 stands after a first turn of about 190 Fright with 60 bars; (b) an elite of Acts 2 and 3 stands after
  a turn of 150 to 250 Fright; (c) the Doorman's two forms, SCP-3125's part and every spider say, in the rules and on
  the screen, what A Hundred Days does to them.
- Read of the rooms (tools/rooms.ts in the seat scratch): O-5 72/22 is about the Grey Man's 68/23; Act 3's Hard rooms
  (78 to 98) are the size of Act 3's plain rooms (median 84). Lever chosen: nerve (no burst loop, no hold price that a
  seam's heal pays back). Push stays below the engine decks' 49 to 63 bars.
- Grey Man trap at the gate: the harness's (A4-trap-race, A3-trap-race); LN716 and LN432 keep his size.

## 2026-12-21, built

- O-5 200/30 (count 2 kept); Act 2 Hard SCPs 155 to 170 (`BIG_TURN`); Act 3 Hard SCPs 255 to 270 (`ELITE_TURN`).
- Traits `HUNDRED_DAYS_ON` on the Doorman's two forms, SCP-3125's part and the spider; `cage.win` says a cell holds
  whatever shut it, and only the Doorman's first cell opens. rules.json synced.
- Tests: act2.test.ts (two), act3.test.ts (six). Four fail on the old numbers and words: O-5's nerve, Act 2's elites,
  the plates and rule, Act 3's elites.
- Game suite: 50 files, 1336 tests pass. Client suite at first: 7 fail. The frames' Act 2 walk lost O-5's room on all
  8 seeds, and the Act 3 walk died in SCP-682's Hard room (a3_reptile). A probe of O-5 at count 1 still lost 7 of 8
  seeds, so the count stays 2 and the walks win the rooms LN746 sized by script (`won`, `sizedPast`), as the gate is
  already won (`gateWon`). facts and screens pass after it (44 of 44).
- Late notes reread at 17:17: no row after LN747.

## 2026-12-21, the hover and the checkpoint

- Found: beast's fight page drew no trait at all (the field, the portal's words, the door's cost, and the new A Hundred
  Days words were on no screen). Fixed: a thing's hover says its traits after its moves (`client/table.tsx`
  `traitsLine`, `client/fight.tsx`). Regression: client/test/fight.test.tsx "a thing's hover > says its traits after its
  moves ...", fails with the traits left out.
- Client suite 507 of 507. Whole runs: random 100/0/0 on both; greedy Regular 29/71/0 (O-5 54 of 54), Hard 66/34/0
  (O-5 13 of 13). None capped.
- Gate checks alone: engine.player-text-words, story.no-text-says-no-effect, content.owner-numbers pass;
  fights.boss-acts and fights.every-fight-ends running.
- Checkpoint aa4b31fac (unit fixer-ln746, 11 files, the mechanic document amended for LN746).
- Late notes reread: no row after LN747.

## 2026-12-21, the rule and the wiki

- The wiki check (packages/wiki/bin/check.ts --game beast) failed a new line on my first cage.win: the manual quotes
  every rule and must name nothing met after Act 1, and the rule named SCP-3125. Reworded to name no thing: "A cell
  holds what is shut in it, whether the door or A Hundred Days shut it. Only a thing that says so on it gets out of a
  cell, and it says what happens then." The wiki check now fails only the spider's Derealizing (A4-wiki-besides), and
  map-game.test.ts the same 6 tests (A4-wiki-tests).
- Game suite 1336 of 1336, client suite 507 of 507 after it; text checks pass again. fights.boss-acts, harder-pays,
  safe-wait pass. Checkpoint 1ace8ba4f (unit fixer-cell-rule).
- content.boss-threatens (no limit) and fights.every-fight-ends still running; the machine's sim slots are shared with
  another game's tuning.

## 2026-12-21, after the session's restart (20:50)

- The lane is clean at 1ace8ba4f. The rerun of fights.every-fight-ends at 1ace8ba4f (started 20:10) is still running;
  by the owner's rule of today (BRIEF 5.89) the gate advises, so this seat does not wait for it. Its log is
  check-every-fight-ends-2.txt in the seat's scratch; the report says so.
- content.boss-threatens passed (band). The report is written: run/results/A4/r3/p0/fixer.md.
- Late notes reread: 216 rows. LN6001 and LN6002 (19:49) are placed A5, not this seat's.
- I know of nothing that crashes or leaves a player with no way on.
