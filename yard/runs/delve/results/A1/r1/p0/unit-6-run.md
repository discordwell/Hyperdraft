# A1 r1 p0: unit-6-run (the unit "run")

Stage A1 (rules and engine) of `delve`, round 1, the architect's unit 6: the run layer of LN28 and LN46. Lane:
gameplay, at `yard-trunk-lanes/gameplay`, head 28b40f2dc, uncommitted. Paths below are from the lane's `yard/` folder.

## What was done

**The run travels a map** (`games/delve/content/map.ts`, set as `content.map` in `content/index.ts`). It follows
mechanic synthesis 12.1:

- Each act is six rows of two or three stops, then the boss.
- Five kinds the player chooses among: Fight (hollow, weight 5), Hard fight (vein, elite, 2), Rest (bunk, 1), Bench
  (Keld's prize of a Cairn, a Drystone Wall or a Hone, 1) and Trader (Tansy's fence, 1). The Trader gives gold its use
  (LN28).
- Row 1 is the act's cold open alone, so the run's first fight is still Wolves at the Door. Row 4 is the act's middle
  fight alone. Row 6 is the bunk's row. A vein stands from row 3, one or two an act. Vein, bunk, bench and door never
  come twice in a row along a path.
- The harder way says what it pays before it is chosen. The text game prints, for example, "Hard fight, 30 gold, a card
  and 3 bluesilver ore" (map-core's `says` and `modules`).
- The boss's row goes straight into its fight when the forge has nothing to offer (WORDS rule 8, LN46).

**The story on the map** (`content/told.ts` reads `bible/story.ts`, so each line is written in one place):

- Row scenes:
  - Act 2's and Act 3's calls play on the act's first row.
  - Each midpoint's opening plays on the middle row, and what is said after that fight plays on the next row.
  - Each late scene plays on the bunk's row.
- The seams (`content/acts.ts` SEAMS):
  - Rubble closes Act 1. The Caves opens Act 2. The Door closes Act 2. No Roof opens Act 3.
  - The Last Block is the ending, with a line for each keeper's thing the kit holds.
- Each boss opens on its own line (`content/fights.ts`, `bossOpening`): Wren's to the Great Tor, then the Mason's and
  the King's.
- Keld, Marl and Tansy are the pack's `people`.
- Act 1's middle fight is now the Walking Rocks (fight 2), not the bear (fight 4), because the story's midpoint has rocks
  cornering Marl.

**Tuning:**

- `firstChoice: { at: "start" }` holds the three seeds (LN122). The run opens on the first morning, then goes straight
  into its cold open.
- `tuning.runWorth: 3` (LN112).
- `players/runs.ts` `oreAt` now sets `tuning.runWorth`. It no longer wraps the module's `value`, which had made
  `oreAt(pack, 1)` return the pack at price 3.

**The plan's runs on the map** (`players/runs.ts` `fightsFirst`): a plan's whole run goes to a fight wherever one is a
way on, as every day of the lead board was a fight. The plan's grants stand in for the bench.

## Tests

- New `test/map.test.ts`, 14 tests:
  - the plan on 200 seeds;
  - the spine rows;
  - the first fight;
  - the vein's pay;
  - the bench's choice;
  - the trader;
  - the boss's straight-on opening in all three acts;
  - the row scenes;
  - both seams through `endDay`;
  - the ending's kit lines;
  - the text game's map;
  - runWorth;
  - the opening choice.
- `test/pack.test.ts`: promise 31's todo is now a test of the choice itself. The run opens on the three seeds, and the
  card taken is in the deck at the first fight, on both difficulties.
- `test/runs.test.ts`: `fightsFirst`.
- New `test/helpers/first-fight.ts` (`intoFirstFight`).
- Tests the map and the opening choice broke, moved to the run as it now plays:
  - `probes-r3` (seeds re-found with the same hand and wolves' moves: 1000290 → 1000437, 1000283 → 1001824);
  - `probes-r4` R5 and S33;
  - `probes-findings` F6 (twice);
  - `game.test` fold (from a map travel);
  - `runs.test` LN100 (first choice left; the maintainer's three Cairn seeds still hold; Read the Grain's seeds re-found:
    1000062, 1000098, 1000103, 1000121);
  - `forks.test` dig-price (the tuning price);
  - `value.test` wave (read at runWorth 1).
- Lead-board-only tests:
  - rewritten for the map: `probes-findings` F2 (forge beside a one-way stop) and F8 (the map's words, no lead or
    relic), and `probes-r6` F6 (no later stop deals the act's cold open);
  - removed: `probes-findings` F3 twice (Hard's elite day, a lead pushed off), whose board delve no longer has.
- At the end, delve's fast suite has 678 passed and 6 failed. All 6 are other units' work in progress: course words
  and forge, rules, and the examples. The soak passes (6, and 3 expected fail). `tsc` passes on delve, the test
  config, wiki, harness, sim and protocol.

## Gates (in the lane)

| Check | Result |
|---|---|
| `content.map-made` | pass, 1,500 maps |
| `fights.every-fight-ends` | pass, 1,092 fights |
| `content.owner-numbers` | pass |
| `engine.player-text-words` | pass, 252 |
| `engine.promise-examples` | pass, 34 |
| `engine.text-from-data` | pass, 40 |
| `mechanic.contract` | pass |

## Asks

- **Answered:**
  - T7-map-ahead;
  - T7-act-seam;
  - T7-boss-opening;
  - T7-prop-on-fell. The pack keeps section 3's rule, so a prop can be offered in every place. Synthesis 13.6's
    sentence is the mechanic document's to correct.
- **Filed:**
  - A1-route-carry (harness): the sim's route policy leaves a fight's carry out of a fight stop's worth. The census
    player (p4) met 1,092 fights in 200 Hard runs on the map, against 2,316 on the board. In 91 of 108 long fights
    the Great Tor was the run's third or fourth fight.
  - A1-client-start (graphics): client tests start from `newRun` as the fight. Red in the gameplay lane, read-only:
    beats.test.tsx 8 and engine.test.tsx 10. The ten files that import `table.tsx` do not load in this lane
    (A1-page-art).
  - A1-client-map (graphics): draw the map, the scenes, the seams and the boss's opening line. Their pictures are
    `scene/<key>`.
  - A1-scene-narration (harness): the text game quotes a scene's narration as Wren's speech.

## Decisions

Each could have gone to the owner. Each is reversible.

1. **The middle row's fight.** Row 4 is a kind of its own (`middle`) that deals the act's midpoint fight, and Act 1's
   midpoint moved from fight 4 to fight 2.
   - Alternative: 12.1's plain "one hollow", drawn from the pool, with no scene to match it.
   - Evidence: the story's midpoint is rocks cornering Marl, and a fixed middle fight gives its scene a fight that fits.
   - To overrule: set `MIDPOINT.fell` in `fights.ts`, or set `spacing.through[3]` to `"hollow"`.
2. **The bunk's row before the boss.** The whole row is bunks (`beforeLast: ["bunk"]`), so every route rests before
   the boss.
   - Alternative: the bunk among the house's other stops.
   - To overrule: change `spacing.beforeLast`.
3. **Plain words on the map.** Fight, Hard fight, Rest, Bench, Trader, Boss.
   - Alternative: 12.1's "Eyes in a hollow" and the like. WORDS rule 9 keeps a label plain, and rule 3 rules out a name
     the player has not met yet.
   - To overrule: change the `word` of each kind in `MAP.kinds`.
4. **The story's scenes on the map.** The map shows the calls, midpoints, late scenes and seams. It leaves out the
   house scenes: the first morning, the mule and the house built up.
   - Alternative: none at all, or every scene. The owner asked for little story (LN48).
   - To overrule: change `MAP.scenes`.
5. **Narration is the hero's line.** It is spoken by the hero (core `augie`), which a cutscene shows plain. Core has no
   narrator speaker. The text game's row scenes quote it instead (A1-scene-narration).
6. **The Great Tor's opening is Wren's line.** The Tor does not speak.
7. **One knob prices ore.** `oreAt` sets `tuning.runWorth`, and `STRONG_ORE` (3) equals the content's price.
8. **The plan's runs take fights first** (`fightsFirst`).
   - Alternative: the sim's route choice, which skips fights (A1-route-carry).
   - To overrule: drop `fightsFirst` from `between`.
9. **Lead-board-only tests.** Two were removed and three rewritten for the map. Their subject, delve's lead board, no
   longer exists.

## Open

- The census player skips fights on the map, so every tuning band read on delve is read on that player
  (A1-route-carry).
- The client does not draw the opening choice, the map, the scenes or the seams, and its suite has 18 reds from this
  change (A1-client-start, A1-client-map).
- The text game quotes row-scene narration as Wren's speech (A1-scene-narration).

## Left

- Balance on the map is A2's. On a route that takes the house's stops an act has fewer fights, there is a rest before
  every boss, and one or two veins stand on each map.
- Bread as a count and the house's built things are A4's (the larder, the lantern, the workbench, the shelves).
- The first morning's scene and the house scenes are not on the map.
- The second half of T7-prop-on-fell: synthesis 13.6's sentence.
