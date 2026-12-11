# T4 r1 p0 unit-5-pack: the probe pack and the whole game

The lane is `yard-trunk-lanes/harness` (branch `yard/beast/T4`). Every path below is from its root. Nothing is
committed: the integrator commits.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/beast/content/index.ts` | The pack `beast-probe`: the 32 kinds (`cardDefOf`) and the junk card Dead Air (`hardJunk`), `STARTER`, the eight things, the ten trophies, unit 6's cases, flags, people and `PLAN` as `content.map`, one act (*The Deep Cells*: cold opens and boss from `keys.ts`), the economy, the tuning (`BeastTuning`, `mech: { pen, dare }`), the statuses, the words, and `rules.mechanics: { defining: pen, risk: dare }`. No `scaffold` export. |
| `yard/games/beast/content/things.ts` | The eight things at `sim.py`'s `FOES`: nerve as `hp`, `mech.pen` strain and class, the hits in order, cycling. The night guard's second move also cuts 2 bars; the Hall Monitor's third also shuts the door. |
| `yard/games/beast/content/statuses.ts` | Shaken (`dealsLess`, never ticks) and Riled (`hitBonus`, `sideEnd`), then the classic Grit, Exposed and Bleeding, applied by nothing, for the search's leaf (below). |
| `yard/games/beast/content/relics.ts` | The ten trophies of 7.3 and 5: name, words (`TROPHIES[k].says`) and rarity; empty passives. |
| `yard/games/beast/test/pack.test.ts` | What the pack holds, held to `sim.py` (things, fights) and to the brief (economy, tuning, words, statuses, map), and whole runs in the text game on the plan, on both difficulties. |
| `yard/games/beast/test/game.test.ts` | Tier 0 deep on every step of the eight fights (random and greedy policies); Tier 0's event fold as a fight starts on the plan (a regression test, below); greedy and t2 finish the eight and win most; `mechanic.contract` passes on the pack and fails both its plants. |
| `yard/games/beast/test/pair.test.ts` | Promise 18 on the real pair: the pen's JSON is unchanged across every dare member the engine calls, in a fight that takes, wins and loses dares and clears with one open; a dare that takes a bar as it bills is stopped by the engine's L62 guard. |
| `yard/games/beast/test/promises.test.ts` | Each of the plan's promises is named by a running test's title; no file names a place past the list, read as the gate reads it; this file names none. |
| `yard/games/beast/test/game.soak.test.ts` | Whole runs on the plan, t2 and the greedy policy, both difficulties, Tier 0 deep, six dev seeds. |

## Checked

- `tsc -p games/beast`: no errors.
- `vitest --project game games/beast/test/`: 15 files, 235 passed, 1 expected fail (a sibling's). My files take under 1.5 s.
- `game.soak.test.ts`: 4 passed in 33 s. t2 wins all six dev-seed runs on both difficulties.
- `pnpm yard check --stage T4 --game beast` in the lane: all five gates pass (`content.map-made` 500, `engine.promise-examples` 25, `mechanic.contract`, `mechanic.scales` 32, `mechanic.scales-said` 32); both advisory research checks pass.
- New player-visible names (things, moves, Dead Air, the act, the statuses, the trophies) pass `belongs.py check` and `entries.py check`.
- The text game, read by hand: the run line, a fight, the plan, a reward and a Read room.

## Defects found, and their tests

1. **The pen's opening broke Tier 0's event fold** (`mechanics/pen/index.ts` `openingBlock`, unit 2's). It swapped the
   hand's last card with a quiet Block card deep in the pile, so the pile under the hand was in a different order from
   the one the shuffle's event gave. My soak found it ("events do not add up after upgrade:11"). On the first forty dev
   seeds, 5 of 136 fight starts from row 1 broke. Moving the Block card up keeps the order under the hand (5 -> 0,
   checked in my scratch). Unit 2 made that change while I worked. Test: `game.test.ts`, "Tier 0's event fold as a fight
   starts on the Site's plan".
2. **The search's leaf needs the classic four status keys** (`packages/sim/src/eval.ts`). With only Shaken and Riled,
   every leaf value is NaN, and greedy and t2 each win 0 of 40 starter fights. With the classic keys beside them they
   win 39 and 40. So the pack keeps Grit, Exposed and Bleeding, and I filed ask `T4-leaf-statuses`. At first,
   `penCheck` refused Bleeding and blocked `mechanic.contract`. Unit 2 then narrowed it to an overTime status that a
   card or a thing puts on a thing. Test: `game.test.ts`, "wins most of them with the starter", which fails while the
   leaf reads NaN.

## Asks filed (`run/asks.jsonl`, to the harness)

- `T4-fright-say`: core `loseHp` is narrated as an overTime status, so every scare in the text game reads "Night Guard 1 loses 5 to Bleeding.".
- `T4-leaf-statuses`: the leaf reads the classic keys, not the game's table.
- `T4-relic-words`: a trophy with no passives shows no words on any screen.
- `T4-hero-health`: the Beast's own line reads "Nerve 70/70" and "1 off your nerve".
- `T4-money-words`: "gold" where the game says prize money; "+0 gold" after each fight and "0 gold" on the plan's Ahead line; "make 1 cards better".
- `T4-map-act-leads`: `ActDef` needs three leads that a run on a map never reads. The pack has three stand-ins.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The status table keeps the classic Grit, Exposed and Bleeding, applied by nothing | Only Shaken and Riled | Greedy and t2 win 0 of 40 fights without them, and 39 and 40 with them (ask `T4-leaf-statuses`) | Answer the ask, then drop them from `statuses.ts` |
| A fight's tier pays no prize money (`gold` 0) | The chassis's 15, 30 and 100 | Promise 19; 10.2 lists cells, dares and story pockets as the money's only sources | `economy.gold` |
| Prices and the purse are a fifth of the chassis's: cards 10, 15 and 30; relics 30, 50 and 60; removal 15 plus 5; `startGold` 20 | The chassis's 50, 75, 150 and 99 | A room pays about 4.75 prize money (14.10), so a card costs about three fights' pay, as on the chassis | `economy.cardPrice`, `relicPrice`, `removal`, `startGold` (A6) |
| Nan's hatch sells 5 cards and no trophies | The chassis's mix | 10.2: trophies come from Hard rooms, Stores and bosses | `economy.fence` |
| `eliteRelicOffer` 2, `studyUpgrades` 1, `restHeal` 3000, Hard's `eliteBossHp` 11000 | 1; 2; other heals; 10000 | 10.6 (a Hard fight pays a trophy); story 6.4 (Ruth reads one page); 14.1's rest of three tenths; delve's Hard | The economy's fields |
| `handCap` 40 and 60 plays a turn | The chassis's 10 and 30 | Half a deck of every kind is 16, and its cards that draw add 8 at most (2.2) | `economy.handCap`, `playsPerTurn` |
| The junk card is Dead Air | Another name | A host's worst moment; it passes both research checks | `DEAD_AIR` in `index.ts` |
| The things' and their moves' names (Hall Moth, Office Chair, Night Guard, Drain Hands, Rat Swarm, The Thing with a Thousand Eyes, The Hall Monitor, The Counting Man) | A4's | Story 7.1 and 12; `bible/story.ts` | `things.ts` |
| Words: `fightPassed` "Fight won", `hesitates` "loses its next move", `foeNumbers` "twins", `junkRefused`, `dayOffName` Rest, Read and Shop, "close the book", "leave the hatch" | The chassis's ("Fight won by fighting through", "Training", "The Shop") | The text game read by hand; the plan's room words (10.6) | `words` in `index.ts` |
| Indoor Voice's words say only "Your first card each turn is quiet." | 7.3's "his last is one louder" too | The pen builds only the first part | `TROPHIES.indoor.says`, once the pen builds the rest |
| Three stand-in leads, each pointing at the plan's piece of its kind | Dangling ids | No content names a case or lead that is not there (ask `T4-map-act-leads`) | Answer the ask |
| In the text runs, a fight's actions are the greedy bot's, typed as keys | A random typist | A player who plays every card wins about 1 fight in 20 (14.2), and a random one never reaches a reward | `playInText` in `pack.test.ts` |
| `promises.test` counts running test titles only and writes no promise number in its own text | The gate's looser reading (any text, comments included) | A number written in this file would count for a promise that has no example | none needed |
| Every test runs on dev-pool seeds | Small literal seeds, as delve does | The architect's rule | none needed |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN40.

| Row | | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. |
| LN7 | taken | The pack states `tuning.mech.pen` as `PEN_TUNING`, the hundred with its dated comment, unchanged. |
| LN8 | not mine | T2's. |
| LN9 | not mine | T1's. |
| LN10 | taken | The pack's new names (Dead Air, the moves) send up formats or are plain, and they pass `belongs.py` and `entries.py`. |
| LN11 | not mine | T2's. |
| LN12 | taken | No key carries a title word (`story.test.ts` passes). The pack's new words name no real person or brand (research checks pass). A fight ends only when the last thing is shut in (`caged` "is shut in", `beat` "cage"). |
| LN13 | not mine | T3's; the routes are the plan's and unit 3's `scales`. |
| LN14 | not mine | Unit 3's `scales`. |
| LN15 | not mine | T2's. |
| LN16 | not mine | T6's. |
| LN17 | not mine | T6's. |
| LN18 | not mine | T2's. |
| LN19 | not mine | T2's. |
| LN20 | not mine | The harness's. |
| LN21 | taken | The pack carries unit 6's `PLAN` as `content.map`; `pack.test` and the soak play whole runs on it in the text game. |
| LN22 | not mine | T6's drawing. |
| LN23 | not mine | T6's. |
| LN24 | not mine | T6's and T2's; the door's name is unit 3's. |
| LN25 | not mine | T6's. |
| LN26 | not mine | T7's. |
| LN27 | not mine | T7's. |
| LN28 | not mine | T7's. |
| LN29 | not mine | T7's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T3's round 2. |
| LN32 | not mine | T3's round 3. |
| LN33 | not mine | T3's; unit 6 writes `from: { hard: 6 }`. |
| LN34 | not mine | T7's. |
| LN35 | not mine | Withdrawn by LN36. |
| LN36 | not mine | Units 1 and 2 build it; the pack carries the cards that speak it. |
| LN37 | not mine | T5's. |
| LN38 | taken | The pack states `caged` and `beat`, `playedStaysOut: true`, the cards' `mech` operations through `cardDefOf`, and both modules in `rules.mechanics`. `atZero`, `value` and `scales` are units 2, 3 and 4. |
| LN39 | not mine | A1's; unit 6 writes the counts. |
| LN40 | not mine | T7's. |

## Done

- Replaced the scaffold's pack with `beast-probe`: the things, statuses, relics, economy, tuning, words, act, map and
  both modules, per the architect's unit 5.
- Wrote the five test files. They found two real defects, both now fixed in the lane, each with a test.
- Filed six asks to the harness.
- All gates pass, and so do the fast tests and the soak.

## Open, worst first

1. `T4-fright-say`: in the text game, every scare and every Loud number reads "loses N to Bleeding.".
2. `T4-leaf-statuses`: the pack states three classic statuses that it does not have, only so the search's leaf can read them.
3. `T4-relic-words`: the trophies show no words.
4. `T4-hero-health`: the Beast's own health reads "nerve".
5. `T4-money-words`: the money is called "gold", and zero gains are shown.
6. `T4-map-act-leads`: three stand-in leads.

Not done: Indoor Voice's "his last is one louder" (7.3) is not built by the pen, and its words leave it out. Nan's
opening choice of three trophies (story 6.4) is A1's. None of the probe's things hides or is the Porter: the hiders are
unit 6's cases, and the Porter is A4's. Prices, rarities and Hard's numbers are drafts for A3 and A6.
