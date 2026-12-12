# A1 r1 p0: unit-10-examples-noise

Unit examples-noise of the architect's plan (A1, delve, round 1). Lane: gameplay, `yard-trunk-lanes/gameplay`. My paths:
`yard/games/delve/examples/noise.ts` and `yard/games/delve/examples/run.ts`, both uncommitted.

## What was done

- `examples/noise.ts`: the noise's eight examples, plus the helpers both files build fights with (`fight`, `card`,
  `cards`, `move`, `work`, `expect`, `heard`, `shown`, `noiseSaid`). Each deck is dealt in its listed order and holds a
  hand for every turn played, so one stated shuffle covers the example.
- `examples/run.ts`: the three examples that end a fight and read the run. `forge-raise` wins a fight, then takes the
  course's `hub` act on the reward screen. `act-count` reads `carried` after the fight ends. `kit-bucket` states the
  bucket's flag.
- Every arrival's turn is a stated roll (`noise/{enc}/<turn>`). Every foe move that a check reads is a stated pick or
  part of a repeating pattern.
- All 11 pass through core `runExample` and in `test/examples.test.ts`, the rules unit's file.
- I changed each expect check in turn (scratch `plant.ts`). All 89 changed checks fail, so no check passes without
  being read.
- `tsc -p games/delve` reports no errors in my two files.
- The text game plays them: `pnpm play --game delve --example noise-bill`.

## The examples

| Example | Fight | Rule | Promise | What it plays |
|---|---|---|---|---|
| noise-heard | 4, the bear | noise.heard | 11 | A muffled dig of 2 is not heard. The next dig of 2 is heard as 2. Light the Room fired twice by a Swing Through rings twice, 4 in all: a mark. The course's dug stays 4. |
| noise-mark | 4 | noise.mark | (none) | 2 noise, no mark. 4 noise, one mark: level 1, with 1 noise toward the next. |
| noise-bill | 4 | noise.bill | 8 | A dig of 4 owes a tell at turn 2's start. The wolf comes in at turn 3 (roll stated), behind the front and unlit. It sits out turn 3's foes' turn (Wren stays at 65) and bites past Guard in turn 4's (65 to 57). |
| one-a-work | 11, Stair Watch, act 2 | noise.one-a-work | 9 | Before Work, the rim shows the level-1 eel. A bluesilver Mattock digs 6: two marks, one tell at level 2, one eel (65 health). No second eel follows. |
| noise-level | 11, act 2, count 12 noise | noise.level | 9 | The fight opens at level 1 with a tell on turn 1. The first eel comes in at level 1 (50 health, Bite 15). The mark's eel comes in at level 2 (65 health, Bite 17). |
| noise-won | 3, the Diggers | noise.won | 10 | A tell is shown. The next Work fells both Diggers: victory, `neverCame:1`, and nothing came in. |
| written-wave | 8, Out of the Lake, act 2 | noise.won | 10 | The two eels fall and the third eel still comes in. The told eel stays told. Felling the third wins the fight, and `neverCame:1`. |
| act-count | 10, Crawlers, act 2 | noise.act-count | 15 | 15 noise from act 1 does not carry: level 0, no tell. 2 rings and 3 ore, then a win: the count is `{act: 2, count: 60}`, 5 heard plus 1 for a fight won. |
| harder-pay | 6, the Ice Cave | course.harder-pay | (none) | 4 bluesilver dug and a win: ore `{2: 7}`, the close says `harder:3`. The noise's count is 60 (4 heard and 2 for a harder fight). |
| forge-raise | 3 | course.forge | 23 | 4 bluesilver ore after the win. Keld raises the stone Mattock to bluesilver: tier 2, ore left `{2: 1}`. |
| kit-bucket | 20, the King, act 3 | content.kit | 17 | With the menders' bucket, the King struck for 20 stays at 730 after his move. Without it he mends 12. |

Every example runs in `test/examples.test.ts`, titled with its rules and promises from `bible/rules.json`.

## Findings for others

- **Core's `status` check cannot name a module game's status.** Its `status` field is `StatusId`, the first game's four
  (grit, exposed, shaken, bleeding). A delve example therefore cannot check Rise or Ravenous without a cast.
  - I dropped my two Rise checks. The intents now hold "2 more on each hit" (Bite 15 against Bite 17).
  - `examples/spikes.ts` hits the same gap: delve's `tsc` fails at its line 313 on "ravenous".
  - This is in the gameplay lane's core (`packages/core/src/examples/types.ts`), so it is not an ask to another lane.
    The fix: widen `status` to a string the game's status table holds, checked at run time.
- **`harder-pay` also plays rule noise.act-count's harder cell (+2).** `act-count` plays only the plain cell (+1).
  `rules.json` lists `harder-pay` only under course.harder-pay. The rules unit may add it under noise.act-count.

## Decisions

- **A deck holds a hand for every turn played.** Up to 24 cards, with one shuffle stated. The alternative is a small
  deck with each later shuffle stated as a permutation of the discard pile. Stating one order is shorter, and no shuffle
  is rolled. To overrule: state `shuffles[1..]` and shrink the decks.
- **Tiers above stone where a fight must end in a Work or two.** The examples use roots-metal Picks, Mattocks, a Sledge
  and Braces, and a bluesilver digger in the caves. The alternative is stone cards over many turns, which would make
  each example long and add foe hits a check must count. To overrule: build the same examples at stone with more turns.
- **noise-bill shows the earlier of the two turns** (roll index 0). The later turn would cost two more Works. The
  observed `told.0.latest` of 2 still shows the window. To overrule: state index 1 and play to turn 5.
- **act-count is played in a new act.** This shows "the count starts again" together with ore and rings counted.
  noise-level plays "a level higher for every 12 noise, with a tell on its first turn". To overrule: move the stated
  count of 120 into act-count.

## What is open

- The core `status` check gap above. It belongs to the gameplay lane's core, not to my paths.
- No example shows that the forge takes one raise a visit (T7-forge-one-piece). No module check reads the hub's menu,
  and a refused hub act fails the example.

## Late notes

136 rows, LN1 to LN150, as the file stood at my last read. None is placed on my paths. LN34 is taken: the titles and
comments follow WORDS.md. Every other row is placed at another stage or another A1 unit.
