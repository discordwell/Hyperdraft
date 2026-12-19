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
- F2 done, by the rule: port.ts `drawBelowPutBack` never takes the cards put back (draws fewer with nothing below), so
  Read Me the Rules' "it waits for your next hand" is always true. cage.put-back sentence + edge rewritten, synced;
  IDLE noCard now "There is no card left to draw this turn." put-back.test.ts thin-pile case inverted: fails on the
  old draw, passes now.
- F3 done: rules.ts `burstFright` shared by the burst and words.ts `burstRounding`; words.test.ts "cage.short says how
  a burst rounds an odd nerve" fails under M11 (rounding dropped + rules.json synced), passes now.
- Gate in the lane after F1-F4: every check passes (says-true 58,998; renders 25,731; ends 1,611). Late notes re-read: LN416 (G3) new, not mine.
- Filed ask A1-sweep-reads (harness): template sample S7 + harness test of sweep.tsx for S9/S10. Fizzle probes in scratch probe/ (T2 whole runs play no draw/amp/double; forced decks 2,200 fights: no draw short with cards put back waiting).
- Report written: run/results/A1/r2/p0/fixer.md. Final late-notes read: 131 rows, LN416 last (G3, not mine).
