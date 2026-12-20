# T4 r1 p0 unit-3-fall-round: the turn's end, the blocks, the hunt's strikes, the turn's start

The work is in the gameplay lane. Every path below is from the lane's root, and a bare path is under
`yard/games/pelagic/`. Nothing is committed: the integrator commits.

## What I built

| Path | What it does |
|---|---|
| `mechanics/fall/round.ts` | `fallTurnEnd`, the module's `hooks.turnEnd`: the spend step, then 6a eating (in the order they joined, up to 2, rests; Hollow Stone's guards eat too), 6b Maren's Bite and a `ventFirst` Vent Keeper, 6c strikes and the kin's blocks (Gulp and `strikes` triggers before damage, every pair's damage read before any lands, Shoal, Lantern Shark, Through, Shark Tooth, Bill Chip, a kin's power back on its striker), 6d tending and end-of-turn triggers, 6e Bold (or the game's Bite under F13's `byRule`). It exports the readers the screen and the payload share: `kinBlocks` (the block rule of 3.3), `strikePower`, `strikerThrough`, `blockHits`, `bitePrice`, `ordersTaken`, and `firesOf` for the forecast. |
| `mechanics/fall/block.ts` | `fallBeforeBlock`: a foe's strike goes to the guards set against it, smallest first; Beckon pulls the smallest free follower; Shell, Gape, Through and a Bold hunter's Through under F3's `rising` arm; a guard deals its power back to a kin, never to the hunter; Away stops one hit and draws. `fallAfterHit` sinks the dead. `shownStrikes` and `guardsOn` for the payload. |
| `mechanics/fall/turn.ts` | `fallTurnStart`: the dead sink; Curl Up practised eats; `survives` triggers from turn 2; Away and Glowing end (Scrap of Glim's light keeps the glow); followers ready and no longer new, pumps and damage gone, kin healed to their most health, the hunter's wounds kept; sources refilled; a waiting kit piece joins, new, where a place is open; last, `drawHunt` (fall-hunt's). |
| `mechanics/fall/payload.ts` | `fallEndTurn`: `none` is `""`; `menu` (the proposed orders, then the other plans, then `none`, each naming the newest spend while the hand is over its limit); `problem`, in words; `name`; `cards` (the spent uids only); `read`; `forecast`; `search.seeds` (six order plans by four guard plans, with the ink and the Bite where open) and `search.grow` (one more order to any follower left waiting, in every place, or one more flag). Every payload the menu, the seeds and the growth offer is one `problem` takes. |

Tests, each example a function of what it tests, each break the same example on a planted copy:

- `test/payload.test.ts`: promise 5; every payload the menu lists, the search seeds and grows is one the turn takes;
  the growth reaches every place; break: a grow that adds in one order only, caught by a planted beam.
- `test/round.test.ts`: promises 7, 23 (Lantern Shard included), 13 (planted turns, and a player who never strikes
  over 3 seeds of 8 turns: Bold rises on every turn a follower could have struck, and on no other, turn 1 among
  them), 14, F13's flat and by-rule arms, the hunter felled by a strike or by the Bite (its kin flee at once,
  LN2084); breaks: Bold on a turn no follower could strike (13), a Bite at its price (14).
- `test/block.test.ts`: promises 9 and 10; breaks: blocks read after the strikers grow (9), a guard that deals back
  to the hunter (10).
- `test/turn.test.ts`: promises 11 and 30.

## What I ran

- All 20 tests pass, in under a second, on a copy of fall-play's fixture with what is still unbuilt held out: no risk
  module, and the fall's `run` and `tell` stubbed. The copy is a scratch file and is not committed.
- On the lane's fixture (`test/helpers/fixture.ts`) all 20 throw before my code runs: `not built: fallRunInit`
  (fall-run). After it, the ink's `inkInit` and fall-value's `fallTell` throw. They pass once those land.
- `tsc -p yard/games/pelagic`: no error in my files. The two errors left are in `test/data.test.ts` (fall-play's).
- `pnpm yard check --stage T4 --game pelagic`: `engine.promise-examples` names all nine of my promises; it fails on
  promises 15 to 18, 21 and 27 (the ink, fall-run and fall-words units). `mechanic.contract` fails because the pack
  is still the scaffold's (`content/index.ts`, the pack unit's).
- fall-hunt's `test/foes.test.ts` on the same copy: its promise 25 tests run my search through the t2 bot and lose
  with a flat `value`; they can be judged only when fall-value's `value` lands.

## Readings settled here (for `docs/yard/pelagic/mechanic/as-built.md`, LN2084)

- A kin blocks one striker and a striker meets one kin. A kin that can kill several picks the biggest by size (a tie,
  the first to join). The blocks are read before End turn and before any Gulp grows a striker.
- Under Lantern Shard (`shoalMore n`) Shoal gives n, not 1, for each other Shoal striker: the fixture's n 2 is the
  words' "+2 for each other Shoal striker". (Warm Stone's `ventMore` adds to Vent's 4.)
- A striker under Hollow Stone eats the larger of its Gulp and the Stone's eat as it strikes, never both.
- A Vent Keeper with `ventFirst` vents before the strikes every turn. 11.6's "may" is no choice the payload holds,
  so its words should say it vents before your strikes.
- Under F13's `byRule` arm the payload holds no Bite. On a turn Bold would rise, the game bites at the first price
  while her health is above it, and Bold does not rise.
- A tender is a wait for Bold (3.4): it did not eat. A follower joined this turn never counts.
- `survives` triggers fire as her next turn starts (from turn 2), so the turn's-end forecast does not list them.
- A forecast fire's `at` is the follower's place on the floor.
- The block event: `n` is the striker's id, `about.block` the striker, `about.foe` the kin.
- The proposed plan lets a follower with no power and Tend tend, and never strikes for 0.

## For the integrator

- `fallTurnStart` calls `drawHunt` last, after `sinkNow`, as fall-hunt asked.
- `problem` calls the ink's `inkRefused` only for a payload with `;ink`. With the ink in the game, the seeds hold
  `;ink` payloads from turn 2, so the test of every offered payload calls it.
- Promise 10's examples set the guards on followers that joined this turn. Ready guards that all guard raise Bold, and
  the strike then comes bigger and Through. That is correct, but it is promise 13's rule, not 10's.
- Ask `T4-grow-orders` (to harness): the sim's growth check reads a payload's parts by `cards`, which names only the
  spent cards, so it cannot see orders grown in one order. `test/payload.test.ts` plants the beam itself.

## Late notes

85 rows (LN2001 to LN2085), read at the start, at each append to my notes and before finishing; none was added.
Taken: LN2003, LN2017, LN2067, LN2073, LN2083, LN2084. Every other row is another stage's or unit's.

## Done and open

Done: the round, the blocks, the guards, the turn's start and the payload, with the tests above for promises 5, 7, 9,
10, 11, 13, 14, 23 and 30 and the five breaks.

Open: the tests wait on fall-run, the ink and fall-value to run on the lane's fixture. Ask `T4-grow-orders` waits on
the harness. Promise 25's searching player waits on fall-value's `value`. The Vent Keeper's words are fall-words'.
