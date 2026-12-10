# T4 r3 p0 unit-4-pack: notes

Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay (b357c55c0).
Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T4/r3/p0/unit-4-pack
Late notes read at start: LN1 to LN66.

## Plan
- Names (16.1 item 1) in content/: foes, fights, acts, kit, statuses; noise rule text.
- FELL_SIZE per round 4 (dated comment).
- pack.test sizing table; kit.test promise 17 keeper's things; promises.test promise 27 (named by course unit).
- players/, variants/ only to follow sibling changes.

## Log
- Before: my 10 fast files: 2 fail (pack.test Temper's edges still list Drive Home; promises.test 27 unnamed, course unit's).
- Names decided (for siblings: course unit's probes-r3 S11/S21 read them):
  foes: noonman Digger, eel Lake Eel, crawler Crawler, serpent Lake Serpent, maren The Mason, household King's Folk,
  tender/tender2 Mender, hungry Lamp-eater, stowe The King; the rest kept. Moves: stowe "Call the Household" ->
  "Call Up His Folk", "Stand in the Glare" -> "Stand in the Dark". Fights by story 12. PLACE_NAMES (fights.ts):
  The Long Meadow, The King's Stair, The Old Country.
  Kit flags: name "The menders' bucket"/"The horn"/"The lamp-thief's sack"/"The shield-bearer's shield"; meaning
  "You have the menders' bucket." etc. (reads as a clause in the King's moves: "mends 12, unless you have the menders' bucket").
- FELL_SIZE: round 4's (fell.py 1.0 1.15 0.95 1.25) confirmed from synthesis/r4/fell.py.
- Done: foes.ts names + FELL_SIZE (round 4, dated), kit.ts names/meanings, fights.ts names + PLACE_NAMES + gives remap
  (16 song, 17 colour, 18 dew, 19 warmth; dated comment), acts/statuses/index/noise words. Tests: pack (names table,
  dropped-words + planted break, meadow hits table, act names, Temper's four edges, Tor 123 rounding), kit (keepers'
  names, move clauses), game.test titles. tsc clean. 10 fast files: only promises.test fails (27, course unit's).
- first-minute.soak "sizing" (turn-1 wins, careless Tor) passes under the lock on the tree at 2026-12-10 ~11:30.
- Kit meanings changed to say what the thing is to the King ("You have the shield that takes the King's first blow."), so
  the given line is not "X: You have X.". Course unit's probes-r3 S11 then reads:
  "The shield-bearer's shield: You have the shield that takes the King's first blow."; S21 reads "Digger".
- noise: oneOf ("one of the King's Folk") and the bill rule quotes the live tell; tests in noise.test.
- Ask T4-pack-names filed to graphics (client names, grid.tsx "Household" plural).
- Final: tsc clean; 10 fast files 128 pass; gate pass (contract, scales); sizing + whole-run soaks pass under the lock.
- Late notes at last read: LN1 to LN66, none added.
