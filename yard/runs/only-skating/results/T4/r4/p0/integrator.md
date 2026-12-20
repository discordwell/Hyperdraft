# T4 r4 p0 integrator: the bar, the ride and the gods, joined

The lane is `yard-trunk-lanes/only-skating/gameplay`, from `16dda6b27`. Paths below are from the lane's root; a bare
path is under `yard/games/only-skating/`.

## Result

The architect's contract and the fifteen units' work are one change, committed as checkpoints: one for the contract,
one for each unit, three that state why a file shrank, and five for the integrator's fixes. The head is `b868ad39d`.

- `pnpm yard check --stage T4 --game only-skating`, at the head: all 10 checks pass (6 gates, the band
  `content.card-words`, 3 advisories). Verdicts are in the game's scratch, outside the lane.
- `pnpm game --game only-skating`, at `0b51a92dc` (the last code commit; the head adds a page note): ok in 752 s.
  Every step passed; the fast tests ran 8,069 tests in 529 files, all passing.
- `test/game.soak.test.ts` on one worker: 11 of 11 pass.
- Promise 24's sweep (`test/hub.test.ts`, tag `sweep`) fails: the run policy takes no blessing over 20 dev seeds.
  This is found item 1. It runs in the soak, not in the loop.

## Checkpoints

| Commit | Unit | What it holds |
|---|---|---|
| `44ba55097` | contract | plan, forks, types, state readers, both tunings, both member maps, keys, the fight helper |
| `0e741483e` | reasons | why `bible/forks.json` shrank: round 2's forks are gone with their rules |
| `557918868` | core | most health, the coin range, shop-only cards (`yard/packages/core`) |
| `50ffc5388` | line-bar | data, state, bar, landing, card ops, the fixture, 4 test files |
| `4cb2b52e4` | line-ride | payload, ride, 5 test files |
| `d9f3f9711` | feats | the one function and its test |
| `40bee2439` | line-foes | the parties' words, the test foes, their test |
| `5c1c0dc4d` | line-words | words, scales, the words' bench, 2 test files |
| `4ec909431` | line-view | value, counts, observe, 3 test files |
| `b7e4def1f` | debt-fight | fight, bailiff, run, 3 test files; `breath.test.ts` deleted |
| `0cdc12318` | reasons | why `test/breath.test.ts` went: Winded and Breath are gone |
| `ee650c556` | debt-hub | hub, weigh, value, observe, blessings, 4 test files |
| `e229f3f1a` | pool | the 58 cards, the 14 parts, their test, the names searched |
| `b12fe2de3` | pack | the pack, the map, the screen list, 8 test files and the soak |
| `af37e64cd` | acts | Acts 1 to 3, the gods, the Last Park, 2 test files, the story page |
| `7aa1bd0a1` | forks | `players/`, 6 test files |
| `49b7b5ae3` | client | `client/` on the new views |
| `324e4f6db` | docs | the mechanic page |
| `f8b52bf75` | reasons | why the three T5 probe files shrank: probes of rules that are gone are dropped |
| `200c7ee48` | integrator | the join's fixes (below, 1 to 6) |
| `f0ba36cb4` | integrator | keys, names and the coin range on the board (7 to 9) |
| `774cedbf9` | integrator | the mechanic page's notes of what the join settled |
| `0b51a92dc` | integrator | core's cost member and Up the Sleeve (10) |
| `b868ad39d` | integrator | the page's note on Up the Sleeve |

## What the join needed, and what I changed

1. **The counter named one kind where two would do.** At 7.1's first turn a grind or a flip clears both debts, and the
   counter said "Land 1 more grind". `feats.ts` `Settlement.kind` now names a kind only when every way of that many
   symbols is of that kind. The page's words "Land 1 more to clear both debts" hold. Regression: `test/feats.test.ts`
   "the counter names a kind only when no other kind would do", and promise 22's sweep now checks the kind on every
   bar. The owner's "Land 2 more grinds" example is shown where only grinds would do.
2. **The Land button said "Velvet stands at 0."** for a landing that stops her at 1. `landing.ts` `standsAt` reads
   her floor. Regression: `test/velvet.test.ts` "the Land button says a landing that stops her at her floor...".
3. **An offer she moved on from was never recorded.** `hub.ts` `answerPassed` had no caller. `run.ts`
   `debtRunClose` now calls it on a won and a lost fight. `DebtRun.offers` carries `stop`, and `DEBT_EV.refused` is
   the Walk on event. Regression: `test/hub.test.ts` "the run's own record answers an offer she moved on from".
4. **A won leaf counted the open line's worth.** `line/index.ts` now states `wonValue`. Regression:
   `test/value.test.ts` "the win an open state bends under holds none of the open line's worth".
5. **The counter and the settlement read two lists of who stood.** `state.ts` `featsInput` reads the debt's own list.
   The debt's copy of the list in `debt/fight.ts` is gone. 7.1's tests and every debt test pass.
6. **Promise 52 was named by no running test.** Its title read "promise 52 (codex):". It now reads "promise 52:".
   `test/helpers/fight.ts` `endTurn` defaults to `ride`, the line's `none`.
7. **Four card keys named other things.** `mctwist`, `caballerial` (skaters' names, research.names-list),
   `grinders_due` and `death_grip` are now `inverted_540`, `fakie_360`, `darkslide` and `handplant`, as the cards are
   named. Stale comments were fixed.
8. **Five new foe names were unsearched.** The four god's Bailiffs and the Bailiff on the Rails are searched with
   `yard/tools/research/names.py`: none found, taken as proposed.
9. **The board said one sum for a range.** Core `run/leads.ts` `rewardText` says "10 to 20 coin" where a tier has a
   spread. Regression: `yard/packages/core/test/coin-range.test.ts` "the board says a tier's range".
10. **Up the Sleeve did nothing.** Core had no cost member. `Mechanic.costLess` is read by `playCost`, each module's
    under the L62 comparison and never below 0. The debt's `debtCostLess` takes 1 off the first card she plays each
    turn. Regression: `test/debt.test.ts` "promise 43: Up the Sleeve awake...". Every other game states none and plays
    as before.

The page (`docs/yard/only-skating/mechanic/synthesis.md` 2.6 and 20) says 1, 3, 9 and 10.

## Asks

Answered: `T3-most-health`, `T3-coin-shop`, `T4-cost-less` (built in this lane's core), `T7-penance-sum`,
`T7-ridden-forecast`, `T7-foe-words` (the Wrights' mend words are core's, held by `T5-intent-words`), `T7-part-words`,
`T7-home-order`, `T7-act-seams`.

Left open: `T7-act3-ending` (waits on `T2-fourth-act`), `T7-cold-words` (parts 2, 4 and 5 are not built),
`T7-story-ids` (the renames are not done).

Filed: `T4-wiki-gold` (to words): the wiki's fight page says one sum of gold where the board now says the range.

## Carried and dropped from round 1

Round 1 built round 2's mechanic. This round replaces its rules. Each unit lists what it carried and dropped. In short:

- Carried: the two modules and L62's reading, the payload shape, the offer as a `hub` act with Walk on, the parties'
  moves refit to a line that is never lost, the Forewarned's hidden intent, the buttons priced on a copy of the turn,
  the fight helpers, the map and its kinds, the fork job's shape, every foe and fight key, and each T5 probe whose class
  still holds. Round 1's Tier 0 fix in `yard/packages/sim` stands.
- Dropped with their rules (synthesis 17): half turns, the bail, Hold, Breath, Winded, Ridden, the five gifts, the
  Bailiff who takes the gift, round 2's forks, Speed, and the tests of each.

## Decisions

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| The counter names a kind only when no other kind would do | name the kind of the one shortage the packer found | 7.1's page words; "Land 1 more grind" tells her only a grind works where a flip does too | `feats.ts` `counterWords`: read `kindsOn(s.missing)` again |
| Core gained `Mechanic.costLess` from this lane | wait for the harness | core is the gameplay lane's path; a blessing that does nothing is a bug a player meets; `T4-incoming-payload` set the precedent | answer `T4-cost-less` otherwise and drop the member |
| The four keys renamed to the cards' names | keep the old keys | research.names-list hits; a key that names a person or another word confuses (LN450) | rename back in `content/keys.ts` |
| No `run/changes.tsv` rows for the three moved examples (LN605's spin on trick points, LN619's count from the last landing, the codex arm's halved spin) | write rows now | `balance.proposal-gate` holds every row to a paired-seed confirm with its interval; these are T3's design readings, dated in `mechanics/line/tuning.ts`; none is measured yet | T5 writes the rows once it measures them |

## Done

- Committed the contract and every unit's result, each naming its paths, with a reason for every file that shrank.
- Ran the whole-game loop three times and the gate twice. Fixed what the join broke and ten defects, each with a test.
- Answered nine asks. Read the late notes at the start, at each note and before this report: 230 rows, unchanged.

## Open

1. Promise 24's sweep: the run policy takes 0 of 290 blessings shown over 20 dev seeds. Its decks hold 0 or 1 symbols
   of a kind at every offer, so the weighing refuses. The lookahead takes some. T5 reads it with the run policy's
   draft (Fifty-Fifty's fix scores below Brace's draw).
2. Act 4 is not dealt by the map (ask `T2-fourth-act`).
3. The codex arm reads without its Bailiff line, toll, Rest service and kind each act (asks `T3-judge-line`,
   `T3-rest-service`, `T3-reward-first`); which arm a check reads is `T3-arm-read`.
4. Each fight's optional trick and the tip (LN548, LN549) wait on a contract change and asks `T3-line-goal`, `T2-tip`.
5. The Lantern Men and two more hard fights wait on `T3-page-adds`.
6. `decayed` carries a count, so a flip that saves a spin reads like the spin decaying. T5's
   `content.counts-explained` may read flip's claim at the wrong time.
7. The root "hold" means two things (LN450): "the Block you hold" and Dead Hang's `held` count.
8. Smaller ones: `LineView` has no `seized`, so the client reads the Wrights' seize off the line's state; Foresight's
   Grip at a turn's start is a source 11.5 does not claim; a Carver's Bailiff a room places would lose his half again,
   so Act 3's *The Bailiffs* leave him out; the codex Wheels' energy is worded but not played; after an empty stay-on
   the Forewarned's intent hides once she plays a card; 9 of 45 ways in run past core's 12-word caption line.
9. The client: 33 cards have no planned pose (`T4-card-poses`); a click on a rule word opens no wiki page
   (`T4-game-terms`).
10. Every number is the throwaway's. T5 levels each act on the reference player (LN640).
