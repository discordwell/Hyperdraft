# A4 r1 p0, fixer: an ordinary fight that cost more than the elites

The integrator's four findings are each another stage's, the owner's or the graphics lane's, and none of them is
fixed in the gameplay lane. Reading the joined run for its first finding, a Hard run harder than `hard.band`, turned up
one fault of the acts' own: act three's cold open Lamp-eaters cost more health than either of the act's harder fights.
It now brings its two Lamp-eaters in order. One regression test holds it. Every gate read here passes except
`content.act-seams`, which waits on the owner.

This round was taken up on a second machine (LN433). The change was never committed on the first, so it is made again
here from the notes, with its test on decks harvested again. The bench numbers below were read on the first machine and
are not read again (LN433: no bench is repeated).

## What was done

### Lamp-eaters comes in order (L7)

A run meets one of the Old Country's three cold opens first, straight after the act's heal. Lamp-eaters brought two
Lamp-eaters together, and each Lamp-eater hits past every wall, so only Guard answers them. Each fight below was played
from the decks a player brought into act three (a bench on the first machine, Hard dev seeds, coming in at 67 or 68 of
70; its script was lost with that machine's scratch):

| Player | Fight | Lost on a win | 90th percentile | Runs ended |
|---|---|---|---|---|
| Reference (48 runs, 16 decks) | Lamp-eaters, together | 38.5 | 60 | 2 of 16 |
| | Lamp-eaters, in order | 12.4 | 22 | 0 of 16 |
| | The Lamp-thief (harder) | 24.7 | 36 | 2 of 16 |
| | The Shield-bearer (harder) | 24.6 | 48 | 2 of 16 |
| Strongest (p4, 24 runs, 14 decks) | Lamp-eaters, together | 39.9 | 64 | 0 of 14 |
| | Lamp-eaters, in order | 10.6 | 21 | 0 of 14 |
| | The Lamp-thief (harder) | 28.0 | 47 | 1 of 14 |
| | The Shield-bearer (harder) | 16.5 | 36 | 3 of 14 |

Together, an ordinary fight that every road may meet first took more than half of a healthy health bar from the
strongest player. It cost more than either harder fight, so the harder way was not the harder one. In order, the second
Lamp-eater comes in as the room is cleared, as the act's other fights of two waves do (rule 180). The Lamp-eater, its
numbers, the fight's line and its picture are unchanged, and its line ("Things that eat light come for your lamp.")
stays true.

- `yard/games/delve/content/act3/fights.ts`: fight 17 is `foes: ["hungry"], then: ["hungry"]`, with the reading in its
  comment. `content/act3/foes.ts`: the Lamp-eater's comment says so.
- `yard/games/delve/test/act3.test.ts`, "from the same decks, T2 loses less health at Lamp-eaters than at the
  Lamp-thief or at the Shield-bearer": T2 plays the three fights from four decks the reference player brought into act
  three (Hard dev seeds 1000003, 1000005, 1000011 and 1000017, at 70 health), on run seeds 1 and 2. Without the fix,
  Lamp-eaters cost 302 health in all, against 190 at the Lamp-thief and 196 at the Shield-bearer, and the test fails.
  With the fix it costs 90, and the test passes in about 16 s.
- `yard/games/delve/test/pack.test.ts`: the first-wave table holds fight 17 as one Lamp-eater.

On whole runs (the reference, 300 Hard dev runs, on the first machine) Lamp-eaters cost 9.8 health after the fix and
ended no run, where it cost 34.1 and ended 1 of 34. The run was won 62 times, where it was won 59 times, which is within
the spread.

### Asks

- The three this stage must close were closed or declined before this seat: `T5-king-idles` (closed, the act-three
  author), `A3-arrivals-long` (closed, the integrator) and `A1-bread` (declined, the integrator; the owner is asked as
  `A4-bread`).
- Four open asks to the lane that the pack already met were closed on the first machine and stand in the ledger:
  `G2-piece-lines` (all 47 fights open on a line of 12 words or fewer), `G2-piece-narrated` (44 of 47 ways in are
  marked narrated; the other three are said by Wren, the Mason and the King), `G2-opening-colon` (the title is "Choose
  a starting card" at its source, with no colon) and `G2-keepsakes` (the pool's 48 keepsakes; a choice of three boss
  keepsakes after the first two bosses; one keepsake at a harder fight; no cache, per LN325).

### LN319 and LN325, read against the round

- Each kit piece is given as its fight closes. None is a take-or-leave choice.
- An elite's single keepsake has a harder fight in front of it.
- The first choice and Keld's bench each offer three.

Nothing in the round needed a change for them.

## Measures

On this machine, with the fix in the lane's working tree at 748b4a873:

- **The fix's tests**: `act3.test.ts`, `pack.test.ts` and `value.test.ts` (which reads Lamp-eaters) pass.
- **The loop**: `pnpm game --game delve` ran in 1,968 s under a load of up to 47 on 8 cores; 39 of 41 steps are green.
  The fast tests: 7,308 passed and 2 expected failures, with the new test among them. One file timed out under load and
  passed when run again alone (12 tests). The client: 561 passed and 2 expected failures. The two red steps are the art
  check tests and the harness tests' `research.test.ts`. They fail because this machine's python3 has no numpy, scipy
  or Pillow, and because the research tools' argparse refuses names here. Neither step holds a game file (ask
  `A4-machine-python`, to the harness).
- **The gate**, read check by check in the lane (`pnpm yard check --check <id>`): `content.board-ways`,
  `content.map-made`, `content.owner-numbers`, `engine.player-text-words`, `fights.boss-acts`, `fights.harder-pays`,
  `story.dates-agree`, `story.no-text-says-no-effect`, `story.pieces-read-as-intended` and `story.spine-must` pass.
  `content.act-seams` fails, as it did before (the owner's). `fights.every-fight-ends` is a 30-minute lab reading and
  was not read again (LN433). The stage's end reads it on the new content. In the regression test, all 8 Lamp-eaters
  fights end in a win.

Read on the first machine and not read again (LN433):

- **Whole runs** at 748b4a873, 100 each: random and greedy play, Regular and Hard. All 400 runs end and none is capped.
  All are lost in Act 1, so the change to act three cannot move them.

## The integrator's findings

1. **The Hard run sits under the band.** The reference player won 21% of 300 runs after the fix, under `hard.beatable`.
   The fights that end the most runs are the King (40% of the runs that reach him), the Mason (29%), the Ice Cave (20%)
   and the Great Tor (19%). These are draft numbers of bosses and elites. L92 sends them to A6.
2. **No scene between acts.** `content.act-seams` fails, and story.seams reports no scene and no safe place between a
   boss and the next act's cold open. LN370 forbids putting the pages back, so this waits on the owner
   (`A4-seam-scenes`). The heal comes before the cold open, which answers the owner's complaint in BRIEF 5.14 ("you
   heal ... between acts"). The content reader never passes a safe place, so its "no safe place" item would read the
   same on any game.
3. **A safe wait.** A foe the Moonstone has Blinded, behind walls with no top, hurts nobody. Nothing is earned by
   waiting: Crust of Bread is used up, and the seam's ore runs out. Since `roomWaves`, the strongest player fells the
   last foe, and `fights.safe-wait` passes. Blinded and the walls are the pool's. A6 may still tune them.
4. **The King's line at 1024x768.** This is ask `A4-king-line-room`, to graphics. How the page looks is the screen
   stages' work.

## Decisions made in the owner's place

1. **Lamp-eaters comes in order. The Lamp-eater's numbers are unchanged.** The alternatives were to cut the Lamp-eater's
   hits or health, which also changes A Dry Fountain, or to leave the cold open to A6. Evidence: the table above. To
   overrule, set fight 17 back to `foes: ["hungry", "hungry"]` in `content/act3/fights.ts`. `test/act3.test.ts` then fails.
2. **A Dry Fountain and the Menders' Yard are left as written.** They are plain fights of the act's pool, not forced, and
   from the same decks they cost about what an elite costs (T2, fixed decks: 34.5 and 33.8 against 34.6 and 39.6). The
   Menders' Yard puts a crowd in front of the bucket (LN325). They are tuning data for A6.

## Open

1. `content.act-seams` (gate) and `story.seams` (advisory): the owner's (`A4-seam-scenes`, LN370).
2. `content.core-share` and `content.counts-explained` (bands) fail on the harness's readings, as at A3 (asks
   `A3-share-laid` and `A3-counts-later`; LN421, LN422).
3. `content.boss-threatens` (band) is untrusted, because the measuring player is the cause.
4. The King's line at 1024x768 (`A4-king-line-room`, graphics).
5. Food (`A4-bread`, the owner's).
6. The loop's art check tests and research tool tests fail on this machine's Python (`A4-machine-python`, the
   harness's).

## Left

- The Hard run under `hard.beatable` (21% on 300 runs), and the bosses and elites that end most runs: A6's tuning.
- A Dry Fountain and the Menders' Yard: the reference player loses 30.5 and 15.9 at them and the strongest player 21.4
  and 7.8, from the decks they brought into act three. A6's.
- The words' cold read (`words.cold-read-list`, advisory) was not run. It writes `games/delve/readers/`, which is the
  graphics lane's.
- LN136, the Cairn route late in a run: the pool's and A6's.
