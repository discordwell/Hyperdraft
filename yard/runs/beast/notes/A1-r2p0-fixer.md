# A1 r2 p0 fixer: notes

- Lane: gameplay lane of beast, branch yard/beast/A1 (the `stage where` folder). Base 8de16b18b plus the fix seat's
  uncommitted client/test/sweep-sample.test.tsx.
- Late notes read at start: LN6..LN415 (LN415 added after launch; placed A1, taken by the fix seat).
- Work: the verifier's four findings (run/results/A1/r2/p0/verifier.md), all worst 1.
  1. cage.picks edge false in three states (Make Some Noise! power down; Indoor Voice Loud 1 states).
  2. put-back card words overclaim on a thin pile.
  3. cage.short "rounded down" untested.
  4. sweep sample tests the count of places, not the reading.
- F1 done: index.ts `spentForNothing` (dry-run of the face's cage ops on a copy through port.ts `dryPort`) replaces
  `doublesNothing`; REFUSED.hypeNone(loud), powerDown(loud), nothing(). Edge of cage.picks rewritten in rules.json.
  test/refused.test.ts: 3 new tests fail on the old index.ts, all 7 pass now. Late notes re-read: no new rows.
