# T4 r4 p0 unit-11-pack: the pack, the run and the whole game

Unit `pack` of `run/results/T4/r4/p0/architect.md`, in the gameplay lane at `16dda6b27` (uncommitted, beside the
other units' work). Every path is from the lane's root.

## What I built

| Path | What it is now |
|---|---|
| `yard/games/only-skating/content/index.ts` | The pack on round 4's rules: 6.3's 58 cards (four marked sold only at the shop), Sign Here and Pebble; the 14 parts; three acts, `bailiffDefs()` (acts) and `park()` (acts) in the content; 2.11's economy; Dues and the line's four foe statuses; the tuning in full; the words; both modules. |
| `yard/games/only-skating/content/map.ts` | Comments only: Act 4 has no page and no act deals it until ask `T2-fourth-act`; `counts.hard` stays least 1 until ask `T3-page-adds`. `opens: "fork"` kept (LN547). |
| `yard/games/only-skating/bible/screens.json` | The Neow mark: three things drawn at random, one taken, two blessings wrapped beside them (LN545, LN551). |
| `yard/games/only-skating/test/run.test.ts` (new) | Promises 33, 34, 35 and 37, each with its break. |
| `yard/games/only-skating/test/pack.test.ts` | 2.11's numbers, the shop-only marks, a Bailiff per god, the Last Park dealt by no act, promise 38 with its break, the seams onto each page, whole runs in the text game. |
| `yard/games/only-skating/test/game.test.ts` | Tier 0 and both sim players on every fight, `mechanic.contract` and its two L62 breaks, promise 41, the Wrights' seize. |
| `yard/games/only-skating/test/example.test.ts` | 7.1, 7.2 and 7.3 on the real pack (cards and modules the pack's; foes, spots and hands planted as the page gives them). |
| `yard/games/only-skating/test/game.soak.test.ts` | Promise 39 on nine of the pack's foes' moves made every turn; every fight ends; the undoer break. |
| `test/plan.test.ts`, `test/story.test.ts`, `test/map.test.ts`, `test/promises.test.ts` | Carried. The plan counts the Last Park as its fourth act. The story reads the opening choice as three and blessing names from `blessingsOf`. The map leaves the park off the page. |

### The run around the fights (2.11)

- Start: 70 health, 99 coin, 3 energy, 5 cards a turn, a hand of 10.
- Coin: `gold` 15, 30 and 100 with `goldSpread` 5 each: 10 to 20, 25 to 35, 95 to 105 (core `goldRange`).
- Rewards: three cards at 60/37/3, a hard fight's at 50/40/10, and a hard fight's part is one of two.
- Shop: seven cards at a hard fight's odds, the last two from `SHOP_ONLY`, three parts, no half price. Removal 75 and 25 more each time. Prices 50/75/150 and 150/250/300.
- Rest: heals 30% or fixes a card. Between acts: the seams' heal.
- First selection: `{ at: "firstFight", relics: FIRST_PARTS, drawRelics: 3 }`. `FIRST_PARTS` is every part but the pool's three boss parts (11).

## Promises shown, and breaks

| Promise | Test | Break, and what catches it |
|---|---|---|
| 33 | `test/run.test.ts`: 12 dev seeds, three distinct parts drawn from `FIRST_PARTS`, one taken, the debt's offer (`mech:debt:`) on the board after | a first selection that draws none shows every part |
| 34 | `test/run.test.ts`: each tier's coin on 16 seeds inside its range, more than one sum, ranges rising | a pack with no `goldSpread` pays one sum on every seed |
| 35 | `test/run.test.ts`: 7 cards with 2 shop-only, 3 parts, a removal and `leaveFence` listed; no reward offers a shop-only card; removal +25 | a shop with no `shopOnly` slot sells none |
| 37 | `test/run.test.ts`: won on turn 1, after two rides, or with a line twice the size, the same coin and choices | a line that pays a coin each turn |
| 38 | `test/pack.test.ts`: every status ticks `never`; no wave comes on a turn number | a status that wears off at a side's end, and a wave on turn 3 |
| 39 | `test/game.soak.test.ts`: grab, mend, rope, polish, whistle, net, sand, seize and eat each made every turn; the searching player ends each fight | a Sergeant who undoes her every turn leaves the fight at the cap |
| 41 | `test/game.test.ts`: a line of the Pay Wagon's health and Block wins on turn 1; one short leaves it at 1 | none needed |
| 8, 14, 21, 22, 29 | `test/example.test.ts`, 7.1 to 7.3 | |

Other breaks: a pack one card past its plan (`test/plan.test.ts`). The debt declares a write of the line, and a sly
debt gives the line a Grip at its `turnEnd` (`mechanic.contract`, `test/game.test.ts`). A Wright that seizes on every
act (`test/game.test.ts`). The map's two faults and a page with no hard fight (`content.map-made`, `content.board-ways`;
`test/map.test.ts`, carried).

## Runs at the end (dev seeds)

- My eight fast files: 163 of 165 pass. The two that fail are listed under open item 1 and under Left.
- `test/game.soak.test.ts` (soak project): 11 of 11, 78 s.
- `pnpm yard check --stage T4 --game only-skating`: `content.board-ways`, `content.map-made`, `mechanic.contract`,
  `mechanic.scales`, `mechanic.scales-said`, `content.card-words` and `research.names-list` pass. `engine.promise-examples` fails
  on promises 3, 4, 24, 40, 47 and 49, which belong to other units. `page.look-alike` (advisory) is line-words'. The
  verdicts are in the game's scratch, outside the lane.
- Before acts and debt-fight agreed on the Carver's Bailiff's face, `mechanic.contract` stopped at the module check
  and skipped the probe. I ran the sly-write break with his face set to the debt's least size, and the probe caught it
  (`mechanic.risk-wrote`, L62). The gate now passes on the pack as it stands.

## Carried, rewritten, dropped

- `pack.test.ts`: carried its own-content, starter, parts, tuning, modules, seams and whole-runs tests. Dropped the "31 kinds" and the Rattled, Slowed and Ridden statuses, whose rules are gone.
- `game.test.ts`: carried Tier 0, the players, the contract and both L62 breaks (Hold became Grip). Promise 24's first-turn kill is now promise 41. Promise 20 moved to `run.test.ts` as 37. The Wright test now plays a deck of six tricks, so its break can show more seized than Wrights, and its break reads the pack's own seize move, not act1's helpers.
- `example.test.ts`: dropped round 2's section 9 fight (Speed, Hold, half turns: rules gone). Wrote 7.1 to 7.3.
- `game.soak.test.ts`: promise 22 is now 39. The states fit the new words: net, seize and eat added; the lord's heave, which is gone, dropped. `pop_out` is gone from the deck.

## Decisions where the owner might have been asked

| What | Alternative | Evidence | To overrule |
|---|---|---|---|
| The shop-only cards are Owe It, Pay Them Back, Long Way Round and Lean On It | the pool marks others, or two fixed cards | 2.11 asks two sold only there and 6.3 names none; these four pay routes a deck goes out of its way for; four give the two slots variety | change `SHOP_ONLY` in `content/index.ts` |
| The first selection draws from every part but a boss part | all fourteen; a list of its own | a boss part lifts every card and has a price (5.2); 11 parts give three-of-eleven variety | change `FIRST_PARTS` |
| The pack states the line's four foe statuses beside Dues | Dues alone (the architect's `STATUS`) | the line's `check` faults the content without them; all tick `never` | drop them in `STATUSES` with line-foes' hits |
| 7.1 to 7.3 plant the page's foes, spots and hands, on the pack's cards and modules | the pack's own Sisters and fights | the page's examples are its numbers before A3 sets them (synthesis 7); the pack's foes are acts' and A3 moves them | swap `pageFoe` for the pack's foes in `test/example.test.ts` |
| 7.1's counter is held to the page's words, "Land 1 more to clear both debts" | accept "Land 1 more grind" | at that bar a grind or a flip clears both; naming one kind tells her only a grind works | change the assertion, or `mechanics/feats.ts` `counterWords` |
| T7-home-order: the order stays, the choice after the first fight and home at row 1 | play `a1-home` before the cold open | since T2 r5, `a1-home` says nothing of the stash, so it reads on either side of the choice (`bible/story.ts`) | move `a1-home` to row 0 in `content/map.ts` `SCENES` |

Answer line for the integrator, ask `T7-home-order`: closed, no change. `a1-home` (T2 round 5) no longer speaks of the
stash, so it reads on either side of the run's first selection. The choice stays after the first fight.

## Open

1. `test/example.test.ts` 7.1 turn 1: the counter reads "Land 1 more grind to clear both debts" where the page reads
   "Land 1 more to clear both debts". `mechanics/feats.ts` `counterWords` names one kind when `missing` holds one, and
   `settle` picks the grind of two kinds that would do (a grind or a flip). That is feats', and the test stays red until it is settled.
2. Act 4 is not dealt by the map until ask `T2-fourth-act`. The pack holds its case, and the plan counts it.
3. LN549's tip by reach is not built. It is a fight's optional trick's pay; acts places no optional trick this round, and
   ask `T2-tip` is open.
4. `counts.hard` least stays 1 until ask `T3-page-adds` gives Act 3 more hard fights (synthesis 8 asks two or three).

## Left

- `test/promises.test.ts` fails until other units name promises 24, 40, 47, 49 and 52 (the gate lists 3, 4, 24, 40,
  47 and 49 at its run). It is a whole-folder reading, carried unchanged.
- `test/example.test.ts` 7.1's counter (open item 1).
- `pnpm game --game only-skating`, the whole-game loop, is the integrator's.
