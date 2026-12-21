# A1 r2 p0 fixer: notes

- Read worker.md, the brief, fix.md and verifier.md. Late notes: 67 rows (LN209 to LN686), read at start.
- Lane: the gameplay lane of last-train, head c82cd2813, the fix seat's four files uncommitted.
- Work: verifier findings 1 (copy runs past the Town's fall), 2 (felled model stands again at once),
  3 (Block share untested), 4 (LN214/LN218 sentences untested), 5 (client red on Bright's bust: graphics ask).
- value.ts mended (findings 1 to 3): the copy's port sends foes off (tallied as felled), brings in a foe (`addFoe`), a
  felled model stays down, and the Town makes its one move between runs (foes.ts `enemyOpApply` "town"). `replacedOf`
  became `replaced(standing, uid)`, read live. Each run's tally is kept as the run left it (a copy), so the hand's fells
  after the run are not the run's.
- Tests (value.test.ts): four, three new. On the fix seat's value.ts three fail; the Block-share one holds against the
  break v-health-models. Eight breaks of my mend each caught (scratch breaks.py). no-town-move also turns the 1000171
  turn-2 test red: the Town's move is what keeps the measuring player playing its Headbutts at the Town.
- Late notes re-read: 67 rows, unchanged.
- Finding 4: two sentence tests in words.test.ts (train.lay, LN214; train.coupled, LN218). The verifier's two drift
  breaks (words.ts and rules.json alike) each turn one red, over the whole game folder.
- Finding 5 (Bright's bust): graphics lane's art/tables.ts still has no yokemate (lane head bb1f09596, trunk too). Ask
  A1-bright-bust stays open; the client suite is 257 of 258 at this head.
- Verified: game tests 31 files, 534 pass; tsc clean (game, client, client/test); 9 in-lane checks pass; first-time
  arm (30 dev runs, the gate's settings) 0 soft lock, 10 lost, 20 none, the same list as the verifier's; 1000171 none.
  Town from its start (fix seat's townab.ts, 120): won 106 (fix seat 108, HEAD 82), mean turns 11.9, hp when won 32.5;
  2 flips (88, 103), both won to lost, both lost at HEAD too.
- Machine load average about 60: no sim:ends 40 run; the stage end makes the reading (value.ts in the engine hash).
- Late notes re-read: 67 rows, unchanged.
- Town in whole runs (fix seat's 78 starts): won HEAD 67, fix seat 68, mine 69; one lost to won (1000794), none won to lost.
- Report written: run/results/A1/r2/p0/fixer.md. Late notes read last: 67 rows, LN209 to LN686, unchanged since start.
