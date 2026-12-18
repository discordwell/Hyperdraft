# A4 r1 p0, author-act-three: Act 3, the Old Country, rough

## What was done

Act 3 is written whole at draft numbers, in its own files, typed against core, for the integrator to join:

- `yard/games/delve/content/act3/foes.ts`: the act's ten foes as `EnemyDef`s (`ACT3_ENEMIES`) and their art list (`ACT3_CAST`).
- `yard/games/delve/content/act3/fights.ts`: the act's twelve fights as `CaseDef`s (`ACT3_CASES`) and the act's parts (`ACT3_PARTS`: cold opens, middle, elites, pool, late fight, boss, the late fight's row).
- `yard/games/delve/content/act3/scenes.ts`: the act's story pieces (`ACT3_SCENES`), a drop-in for the bible's `act3` list.
- `yard/games/delve/content/act3/compose.ts`: `withAct3(game)`, the join as one idempotent function, which my tests and trial runs use until the join.
- `yard/games/delve/content/act3/index.ts`: the exports, and the join's steps in its header.
- `yard/games/delve/test/act3.test.ts`: 11 tests, green. 7 are red on the lane's pack as it stands, the three regressions among them.

Fights 15 to 20 keep their ids. New fights are `delve_fight_301` to `delve_fight_306`, so no act's new fight shares an id.

## The act

Each fight is won by clearing the room. "Together" is one first wave. "In order" is a second wave the cleared room brings in, on no turn of its own.

| Slot | Fight | Foes | Gives |
|---|---|---|---|
| Cold open | 15 The Miners | 3 King's Miners, together | |
| Cold open | 16 A Mender at the Wall | 1 Mender | |
| Cold open | 17 Lamp-eaters | 2 Lamp-eaters, together | |
| Middle | 301 The Keystone | 2 King's Miners, then a Mender, in order | |
| Pool | 18 The Menders' Yard | Mender and 2 King's Miners, together | the bucket |
| Pool | 302 The Horn Hall | a King's Miner in front of a Horn-blower, who calls more | the horn |
| Pool | 303 A Dry Fountain | King's Miner and Lamp-eater, then 2 King's Miners, in order | |
| Pool | 304 Stone Hounds | 3 Stone Hounds, together | |
| Late (row 4 at the earliest) | 305 The King's Gate | 2 King's Miners, then 2 more, in order | |
| Elite | 306 The Lamp-thief | the Lamp-thief | the sack |
| Elite | 19 The Shield-bearer | an elite Mender and the Shield-bearer, together | the shield |
| Boss | 20 The King | 2 Hall Miners in front of the King | |

The ten foes, for the art plan (`ACT3_CAST`). Five are new: Stone Hound, Horn-blower, Lamp-thief, Shield-bearer and Hall Miner. Five keep their pictures: King's Miner, Mender, the elite Mender, Lamp-eater and the King. The six new fights need plates `bg/case/delve_fight_301` to `306`.

**The King** (asks T5-king-idles; LN45, LN54, LN74). He starts at once and ramps, and every turn hits or calls:

- His opener strikes twice, calls a Hall Miner and gains Rise.
- His cycle is: The Great Blow (48, past walls); Stand in the Dark (12 past walls, Guard, Rise); Blow (16 twice, battering walls); Call a Miner (a call, and 14 past walls).
- Each kit piece takes one part off a turn, never a whole turn. The shield takes his first blow. The horn stops his call, but that turn still strikes. The bucket stops his mend of 20. The sack lights his fight.
- His Hall Miners stand in front of him. They give him Guard while they stand and leave the moment he falls, so his fight ends with him.

**The kit is a road.** Only four fights give a piece: two plain fights and two elites, each marked on its map stop (`marks`). The act's spine gives none. Before, the middle fight every road ran through gave the horn.

**Arrivals** (ask A3-arrivals-long, Act 3's part). The Old Country's noise wakes Stone Hounds, a light kind (48 health). The King's fight wakes Hall Miners, who leave with him.

Hits: the King's Miner's and the Mender's hits are up about a fifth (enemies.reference-ratio). The Lamp-eater keeps its hits: raised, its reach took 43 health a fight as a cold open. Every elite move asks something: the elite Mender's Tend strikes too.

## Measured on the trial pack

The trial pack is the lane's pack with act three laid over it (`withAct3`). Scratch tools: trial.ts, runs.ts, boss.ts, ends.ts and roads.ts, in my seat's scratch folder.

- The modules' own checks: 0 faults. The map: 0 faults on 300 seeds.
- Pieces on a map: on every map a road meets at most one piece, and on 80% a road meets two or more. No road meets all four, since a road chooses in three rows; act two's horn can carry the fourth. On the pack, every road held the horn, 120 of 300 maps forced two or more, and 260 had a road with all four.
- The boss reading, with delve's measuring rung (24 confirm runs, 3 shuffles), on the King:
  - first build: 20% of his turns after set-up did nothing; old walls took his Stand and his double Blow whole.
  - reworked: 11%, waits 0, 48 of 51 won.
  - final (as joined: the horn stops his call, the Miner's and Mender's hits raised): 7%, waits 0, 45 of 51 won. The same reading marks the Great Tor (10%) and the Mason (18%) as idle on a route; they are act one's and act two's.
  - The line is `boss.idle-line` in `yard/harness/targets.ts`. The Lamp-thief and the Shield-bearer were read in the lab (no run met them): 0% idle.
- Fight ends (sim:ends with the measuring rung, Hard, dev seeds 0 to 99): 1158 fights. 7 are long, all slow, none cannot end, and none is in Act 3. The lab's reading on the pack had the King at 28 turns, the Miners at 17 and the Shield-bearer at 18 on seeds of this set.
- The reference player (t2, fitted run policy), 100 runs, trial against pack:

  | Difficulty | Runs won | King fights | King deaths | King health lost |
  |---|---|---|---|---|
  | Hard, trial | 23 | 35 | 34% | 46.6 (6% with no loss) |
  | Hard, pack | 34 | 35 | 3% | 14.7 (63% with no loss) |
  | Regular, trial | 27 | 41 | 34% | 53.7 |
  | Regular, pack | 37 | 37 | 0% | 8.6 |

  The fall in runs won is the King now killing. Act 3's other fights stay close to the pack's.
- Random and greedy, Regular and Hard, 100 runs each: all complete and none is capped. They end in act 1, as on the pack.
- Story rules (every rule of `packages/lint/src/story`) on the bible with `ACT3_SCENES` in place of its act 3: 0 findings, the same as the bible now.
- engine.player-text-words on the trial pack: 611 strings, 0 faults.

## What the join needs (the integrator's shared files)

- `content/foes.ts`: take `ACT3_ENEMIES` for the five Act 3 ids, and add the five new ones. Act two uses the King's Miner and the Horn-blower too, as stated here.
- `content/fights.ts`: take `ACT3_CASES` for fights 15 to 20, and add 301 to 306. `MIDPOINT.hall` becomes 301.
- `content/acts.ts`: Act 3's `ActDef` from `ACT3_PARTS`, with three cold opens.
- `content/map.ts`:
  - the `open` kind's cases take the three cold opens;
  - the `middle` kind's cases take 301;
  - `caseRows` takes `ACT3_PARTS.caseRows`.
- `bible/story.ts`: `ACT3_SCENES` for `act3`. Three pieces changed: The Miners' title, the Horn Hall's opening and the Shield-bearer's opening. One line changed: "Nobody answers when he calls."
- `content/words.ts`: `heldParts: "stopped"` (LN157), so the King's intent says what lands, then the part a held piece stops.
- The tests that read the old Act 3 change with it: `test/kit.test.ts`, `test/pack.test.ts` (foe names and sizes), `test/game.test.ts` (a King's Miner in the King's fight).
- The art handoff (`pnpm art:handoff --game delve`) must be written again after the join. It reads the joined pack, so I did not run it. Its change list is `ACT3_CAST`'s five new foes and the plates of fights 301 to 306.

## Asks

- T5-king-idles: answered (above; `content/act3/foes.ts`, held by `test/act3.test.ts`).
- A3-arrivals-long: Act 3's part is done. The ask is not closed: Act 1's and Act 2's foes are their authors', and the noise module's own rate and growth are shared. The integrator closes it.
- A1-bread: not mine. The house's larder is `content/map.ts`, a shared file.

## Open

- The King kills the reference player in 34% of his fights on both difficulties, against 12% of the measuring rung's (the strongest: 6 of 51). The numbers are draft; A6 tunes them on the strongest player.
- content.act-seams fails as on the pack (LN370: no story pages in block world, not put back to pass a check).
- The bible's seam heals 0.9 of the missing health on Hard; the economy's `bossHealMissing.hard` is 7500. Shared: content/index.ts.
- The bible's finds A Laid Table and The Low Sky have no stop on the map, and its optional steps have no form in a fight with no step. Both are shared: map kinds, the core.
- words.cold-read-list was not run: the reader stage writes `games/delve/readers/`, the graphics lane's, and reads the joined pack.

## Decisions

See the result's `decisions`.
