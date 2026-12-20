# T4 r1 p0 unit-7-fall-value: worth, progress, counts and screen

All paths are under `yard/games/pelagic/` in the gameplay lane.

## What I built

| Path | What it does |
|---|---|
| `mechanics/fall/counts.ts` | The five counts of 14.4 in its order: mana, the fall, Grown, put down by you this turn, Bold. Each one is read the way the screen shows it and set the way a card or a rule would set it. The sentences are 14.4's. The claims are corrected from play (see the decisions). The core mechanics are `mana` and `the fall`; Bold names none, and no count names the ink (LN2078). `manaNow` is the pool plus each ready seam, during her turn only. |
| `mechanics/fall/observe.ts` | `FallView`, which is the screen's contract with the graphics lane (ask `T4-fall-view`). It holds each follower with its printed and current numbers, what it ate, its pump, damage, new/rested, its proposed order and its row and place in two rows of three. It also holds the sources, the mana, the fall, what was put down, Grown, Bold and whether it goes Through, the kin's blocks for the proposed orders with names, the Bite's price, the hand's limit, kit waiting and the redeal. Every number comes from the rules' own readers. `narrate` gives one plain thing a line. `tell` gives one sentence for each of the fall's events. `amountNow` gives a card's number from the count it reads. `cause` is "the hunt". |
| `mechanics/fall/value.ts` | `value` is in health and fills in what the chassis's leaf does not count, after the T3 simulation's leaf. It covers the hunter's health at the fall's price, Grown and Bold as the hits to come, and the hunt's strikes over the turns it has left. It covers kin power, and each follower's lasting power over the hunt's turns, its toughness and its body. It counts Tend, Gulp, the Keeper and the Pelican Eel. The fall counts for her when she can eat or vent it, and against her when a foe eats it. Her hand and her laid sources count too. `wonValue` is the deeds done, times `deedPays`, times the chassis's price of catch, times `runWorth`. `progress` is the share of the hunter's health lost. `cardWorth` prices one play by its clauses, and `relicWorth` prices one fight by the keepsake's rule. |
| `test/counts.test.ts` | 6 tests. The shape and core mechanics. Each read equals the view at every greedy state. Each set is read back. Raised and lowered are exactly the claims, over planted steps and greedy steps. Each claimed move shows, read the way the harness reads it (sim `movesOf`). Put-down is never raised by the turn. |
| `test/value.test.ts` | 17 tests. Each part on planted fights; a won leaf is its deeds. Behaviour under the searching player (t2), with the fall's value and with a value of 0: her followers eat a full fall under the hunter's Eat, and eat the food the hunt would eat next; she strikes for the win. The two breaks. Progress. `cardWorth`, `relicWorth`, and Hot Plume on the whale. |
| `test/observe.test.ts` | 13 tests. The view's fields, exactly. Each field against its reader. Proposed orders and named blocks. The leaf view, which shows the orders taken and no proposal. The view at every greedy state, read-only. Narrate's exact lines, and the screen's `mechLines`. `tell` for every event, including those emitted in play. `amountNow` against the play's damage. |

The examples are functions of the game, so each break runs them on a planted copy (`withFallModule`, `failsItsCheck`):

- break: a `value` that writes what it reads, caught by mechanic.contract's probe (`mechanic.value`) and by `valueReadsOnly`.
- break: a `progress` that falls (the share of health left), caught by mechanic.contract's probe (`mechanic.progress`) and by `progressNeverFalls`.
- break: a value of 0, caught by the behaviour examples. The followers no longer eat the full fall and the hunt eats the food first. Striking for the win still holds, because the chassis already sees that.

## The strongest card on the whale (LN2075, LN2060c)

Hot Plume is the strongest card on the whale. Its number is the fall: the whale opens on 20, and Vent pays 4 a food, so one play deals 80. The test plays every card of the pool once over a fall of 20. Hot Plume deals 80, and the next best is Spout with 16. `amountNow` reads 80 before the play. For the run policy, `cardWorth` prices it at the typical fall of 3 (12, the same as Spout), because a card's worth has no fight to read.

## What I ran

- `npx vitest run --project game games/pelagic/test/{counts,value,observe}.test.ts`: 36 pass in about 3 s.
- `npx vitest run --project game games/pelagic/test`: 330 pass and 4 fail. None of the failures is mine (see below).
- `npx tsc -p games/pelagic --noEmit`: clean (the only errors are packages/shell's DOM types).
- `pnpm yard check --stage T4 --game pelagic`: 9 pass and `mechanic.contract` fails. Its four faults are all `mechanic.load`: `content/index.ts` still loads the scaffold's `case` and `drink`, which is the pack's to change. Run on the tests' fixture, the probe gives one fault, which is below.
- I read the counts over 12 whole greedy fixture runs (sim `readCounts` with the makers in the deck), with counts-explained's `contradictions` applied. The fall's main move is `objective` at the turn's end (47 steps in 29 fights), and it is claimed. Put-down's main move is `out` at the turn's end, which is now claimed. Grown's `keeps` and Bold's `costs` did not show (see open items).
- Names: I added no new player-visible name. Bold, Grown, the fall, put down, the Bite and Away are 14.4's and the rules'.

## For the integrator

1. `mechanic.contract` on the fixture faults `mechanic.read`. Payload.ts's `read` does not read back the turn as `name` says it ("End turn: all wait; ink; bite"). It reads only "end", "end turn" or the payload form. This is fall-play's file. Once the pack loads the modules, the gate fails on it.
2. Four tests fail since the ink landed, and none of them is mine: hand.test.ts promise 3 (twice), block.test.ts promise 10 and floor.test.ts promise 12. The first ink is given, and its bill takes a draw (`[14, 1, 8, 13, 2, 3, 9]` has 7 cards, not 8).
3. The ink's counts contradict play in the same reading (unit 8's): `inks` claims `costs` at turn-start and `hurts` at card. Play shows `costs` at turn-end and `hand` at turn-start.
4. Ask `T4-fall-view` to graphics: draw the fight's fall from `FallView`.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Put-down is raised by a card only | 14.4's card and turn | The turn never raised it (0 of 8 fights): the round puts down her dead and her Tend after any step could read it, and empties it | `counts.ts` put-down `claims.raisedBy` |
| The fall claims `play` and `objective` at the turn's end, beside 14.4's `hurts` and `count` | 14.4's claims alone | Taken away, an Eat order is refused, and the turn played instead strikes. Objective is the main move: 47 steps in 29 fights | `counts.ts` fall `claims.does` |
| Put-down claims `out` at the turn's end, beside `hurts` | `hurts` alone | The Keeper's vent fells the hunter and the kin flee: 9 steps against hurts' 3 | `counts.ts` put-down `claims.does` |
| Mana is the pool plus each ready seam, during her turn only | The pool alone | A seam is mana she may spend now. Once her turn ends, the next start readies every source | `counts.ts` `manaNow` |
| `value` adds the hunt's printed strikes over the turns it has left | The T3 leaf unchanged | With the T3 leaf, eating and striking scored alike on promise 25's full fall (44.80 against 44.84), because the leaf saw no worth in a sooner kill. With the term, eating scores 43.30 against 42.44, and promise 25 passes | `value.ts`, the `DISC × turns × strikeShare × power` line |
| `wonValue` is the deeds done now, at their catch, times `runWorth` | 0 | The fall's state is gone when the fight ends (promise 18), and only the deeds' catch is carried | `fallWonValue` |
| `progress` is the share of the hunter's health lost | A count of the fall's own | The fight is won when the hunter falls, and nothing heals the hunter (promise 8) | `fallProgress` |
| `cardWorth` prices a card at the typical fall of 3 | Pricing Vent at the whale's 20 | A card's worth reads no fight | `FALL_TYPICAL` |
| Mussel Shell and the ink's two keepsakes are worth 0 to the fall | A price for most health | The ink prices its own keepsakes. Most health is core's, and no relic passive in the lane applies it | `ruleWorth` |
| `cause` stays "the hunt" | A line naming the foe | The architect's stub said so, and a loss is the hunt's | `FALL_CAUSE` |

## Open

1. Don't get touched is never paid in `wonValue` until `FallState` keeps `touched`. This is fall-run's contract change 1. `wonValue` reads `deedDone`, so it follows that change with no edit here.
2. Grown's `keeps` at the turn's end and Bold's `costs` in the foes' turn did not show in the 12-run fixture reading. The fixture's kin never eat, and Bold stood in 4 fights. Both show on planted positions in counts.test.ts. `content.counts-explained` reads them on the pack at T5.
3. Mussel Shell's +6 most health is applied nowhere in the lane, because the fixture's relic passives are empty. The pack has to give it a passive. Its worth here is 0.
4. 6.1's `runWorth`, a card's worth by its colours against the deck's sources, reaches `value` as a number. `cardWorth` cannot price colours, because it is given no deck.
5. If a fork arm heals the hunter (F4), `progress` can fall. mechanic.contract's probe catches that.

## Late notes

85 rows, LN2001 to LN2085. I read them at the start, at each append to my notes, and before finishing.

| Row | | How, or why not |
|---|---|---|
| LN2001 | not mine | T2's: the title. |
| LN2002 | not mine | T1's: the theme. |
| LN2003 | not mine | Another unit's, as the architect placed it: Sources, colours, followers and tricks in one deck, in Magic's rules a player knows, with nothing of Magic's own (`types.ts`, `cards.ts`). |
| LN2004 | not mine | Another unit's, as the architect placed it: `STARTER` in `keys.ts`. |
| LN2005 | not mine | Another unit's, as the architect placed it: Basics added and removed between fights: core-asks item 2, `gang.ts`. |
| LN2006 | not mine | Another unit's, as the architect placed it: The button: `button.ts`, promise 20. |
| LN2007 | not mine | T1's research; `button.ts` follows its rule. |
| LN2008 | not mine | Another unit's, as the architect placed it: The lean: `lean.ts`, core-asks item 1, F8 and F12. |
| LN2009 | not mine | T7's phone build. |
| LN2010 | not mine | T7's wiki in the game; T4 writes its terms. |
| LN2011 | not mine | Another unit's, as the architect placed it: Every rule word is a term: `content/terms.ts` and ask `T4-terms`. |
| LN2012 | not mine | W1's tutorial. |
| LN2013 | not mine | Another unit's, as the architect placed it: The pool unit gives every reader makers among the commons. |
| LN2014 | not mine | Another unit's, as the architect placed it: Six bridges, Glow and Heat joined by Pyrosome and Hot Light (`NAMED.bridges`). |
| LN2015 | not mine | Another unit's, as the architect placed it: Unknown ways are two or three forced offers, and none hands over a card (promise 21). |
| LN2016 | not mine | T7's screen. |
| LN2017 | taken | The view and the value read the floor's readers (powerOf, toughnessOf, strikePower) at use, so a follower that arrives after a static is shown and priced with it. |
| LN2018 | not mine | T6's look. |
| LN2019 | not mine | The King Below's, per LN2022. |
| LN2020 | not mine | The King Below's, per LN2022. |
| LN2021 | not mine | The King Below's, per LN2022. |
| LN2022 | not mine | Another unit's, as the architect placed it: LN2019, LN2020 and LN2021 are listed as not mine. |
| LN2023 | not mine | T1's brief. |
| LN2024 | not mine | T1's research; F1 carries both foes. |
| LN2025 | not mine | T1's references. |
| LN2026 | not mine | T1's list. |
| LN2027 | not mine | Another unit's, as the architect placed it: Own colours (Glow, Drift, Heat), names and cards (`cards.ts`). |
| LN2028 | not mine | Another unit's, as the architect placed it: Sources and spells in one deck, colours, and a button (`types.ts`). |
| LN2029 | not mine | Another unit's, as the architect placed it: F1 with the `rival` unit. |
| LN2030 | not mine | Another unit's, as the architect placed it: Basics free and the button: core-asks item 2, `gang.ts`. |
| LN2031 | not mine | Another unit's, as the architect placed it: Stated weights in `lean`, never 0 (promise 21). |
| LN2032 | not mine | Another unit's, as the architect placed it: Every rule word is a term: `content/terms.ts`, ask `T4-terms`. |
| LN2033 | not mine | T6's pictures. |
| LN2034 | not mine | T6's comparison. |
| LN2035 | not mine | T7's look in code. |
| LN2036 | not mine | Codex seats'. |
| LN2037 | not mine | T6's way of running. |
| LN2038 | not mine | T7's stage. |
| LN2039 | not mine | Another unit's, as the architect placed it: GameTerms in `content/terms.ts`, re-exported through `wiki/terms.ts` by ask. |
| LN2040 | not mine | T6's folders. |
| LN2041 | not mine | T3's; the lean and F12 measure it at T5. |
| LN2042 | taken | wonValue pays the deeds done (deedDone) at deedPays. |
| LN2043 | not mine | Another unit's, as the architect placed it: The pack places Unknowns by the story's counts. |
| LN2044 | not mine | T6's pictures. |
| LN2045 | not mine | T7's screens. |
| LN2046 | not mine | Another unit's, as the architect placed it: Terms found by path; asked of words. |
| LN2047 | not mine | T6's seats. |
| LN2048 | not mine | T7's frame time. |
| LN2049 | not mine | T7's flat stage. |
| LN2050 | not mine | G1's hues. |
| LN2051 | not mine | G1's models. |
| LN2052 | not mine | T7's cost marks; `ManaCost` gives the data. |
| LN2053 | not mine | Another unit's, as the architect placed it: Ask `T4-snow-word` to graphics (`skin/ui.ts`). |
| LN2054 | not mine | T7's mark. |
| LN2055 | not mine | T7's browser. |
| LN2056 | not mine | T7's readings. |
| LN2057 | not mine | T3's reading. |
| LN2058 | not mine | T5's probes. |
| LN2059 | not mine | T3's; the synthesis took it. |
| LN2060 | taken | (b) Narrate's lines are plain, one thing a line, and exact in the test. (c) Hot Plume is named as the card far stronger than the rest, on the whale. |
| LN2061 | not mine | T7's screen text. |
| LN2062 | not mine | Another unit's, as the architect placed it: Practised forms (F10) and the shop lean (F12) as built arms. |
| LN2063 | not mine | Another unit's, as the architect placed it: The slice whole (pool unit), both tiers as data, the shop and clean-out content set down above, and ranges to verify on the wiki. |
| LN2064 | not mine | T7's slice. |
| LN2065 | not mine | T5's probe. |
| LN2066 | not mine | Another unit's, as the architect placed it: The core-asks unit, items 1 to 4. |
| LN2067 | not mine | Another unit's, as the architect placed it: `measures` and `fellToWin`; `strikesFrom` 2. |
| LN2068 | not mine | Another unit's, as the architect placed it: Catch flat and one shelf, the ranges written down, the reward weight in `yard/packages/core/src/run/rewards.ts`. |
| LN2069 | not mine | T5's reading; the first ink is given (`ink.first`). |
| LN2070 | not mine | T5's reading. |
| LN2071 | not mine | T5's. |
| LN2072 | not mine | T5's. |
| LN2073 | not mine | Another unit's, as the architect placed it: F13 `by-rule` arm and F3's quiet-turns measure. |
| LN2074 | not mine | T5's. |
| LN2075 | taken | Hot Plume is named and tested: 80 over the whale's fall of 20, and the next best is 16. Value and amountNow read Vent from the tuning (4). |
| LN2076 | not mine | T5's. |
| LN2077 | not mine | T5's; F5 carries the Eel. |
| LN2078 | taken | The counts' core mechanics are mana and the fall. Bold names none, and no count names the ink. |
| LN2079 | not mine | Another unit's, as the architect placed it: 56 cards whole, six sources (pool unit). |
| LN2080 | not mine | Another unit's, as the architect placed it: Feather Star and Pick Through beside Whisk; F9. |
| LN2081 | not mine | Another unit's, as the architect placed it: The deck foe's ramp rides Bold (`rival.ts`). |
| LN2082 | not mine | A3's keepsake sizes. |
| LN2083 | taken | The view's floor comes from the tuning (6), in two rows of three. |
| LN2084 | taken | Value reads the rules as the tuning holds them (vent, floor, deedPays) and restates none. |
| LN2085 | not mine | T5's. |
