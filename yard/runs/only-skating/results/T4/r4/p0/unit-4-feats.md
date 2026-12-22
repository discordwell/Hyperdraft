# T4 r4 p0 unit-4-feats: the one function

Unit `feats` of the architect's plan (`run/results/T4/r4/p0/architect.md`). Lane: `yard-trunk-lanes/only-skating/gameplay`.
Paths written: `yard/games/only-skating/mechanics/feats.ts` (bodies; the exports and their types are the architect's) and
`yard/games/only-skating/test/feats.test.ts` (new). Nothing else.

## What it does

`settle` is the one function for synthesis 2.6. The debt runs it at a landing and the line words the counter from it.

- **The feats by act**, built as LN611 gives them with a dated comment: Act 1 an Ultimate (four of one kind) or a Hat
  Trick (one each of three kinds), Act 2 the 4x4, Acts 3 and 4 the Emperor's Own Groove. Two Grooves in one line is the
  8x4.
- **One feat, one debt.** Each debt is one place that takes one feat. The packer fills as many places as it can with
  feats that use no symbol twice. On a tie the earlier debts win (the order `state.ts` `featsInput` gives: oldest first
  in the session arm, newest first in the codex arm), then the earlier feats: Ultimates and 4x4s in `KINDS` order, then
  Hat Tricks.
- **Whose feat** is the arm's. In the session arm a god takes an Ultimate of his kind, a Hat Trick that holds his kind,
  or a 4x4 led by his kind; the Groove is every god's. In the codex arm any feat pays any god.
- **The seen rule** (LN569). In Act 1, an Ultimate of a kind or the Hat Trick that has let a debt go lets no other go.
  `seen` lists what this landing adds. Feats of one landing are judged together, so two 720s in one line pay two debts.
  `refused` lists seen feats on the leftover bar that would have paid a debt still owed. The debt says "we've seen
  that" from it. It is empty when nothing owed is left.
- **The counter.** `missing` is the fewest symbols, by kind, that let one more debt go. It comes from the same packer:
  the packing for one more debt with the fewest symbols short. Nothing is stored. `counterWords` words it only when 1 to
  3 symbols are short (`COUNTER_REACH`): "Land 2 more grinds to clear the debt", "Land 3 more to clear both debts" (a
  dated comment names LN615). It names the kind when every missing symbol is one kind.
- `featsOn` is the same packer with any-god places: the most disjoint feats a bar holds. `seenOf` maps an Ultimate to
  `ultimate-<kind>` and the Hat Trick to `hatTrick`.

Cost: a few debts and a bar of tens of symbols. Debts that take the same feats count as one shape, so the packer does not
try the same packing twice. The 24 tests run in under a second.

## Tests (`yard/games/only-skating/test/feats.test.ts`)

- Promise 19: the table by act. The owner's `[4,1,1,1]` in Act 1 is an Ultimate and a Hat Trick, and lets two debts go.
  `[5,5,2,2]` in Act 2 is two 4x4s. Four of each in Act 3 is one Groove. Eight of each at Act 4 is two and pays two. A
  triple pays three. `[4,1,1,0]` holds one feat, not two (symbols counted apart). The session arm's god rule. LN263: a
  landed 720 lets a debt go.
- Promise 19 against a hand search. For every bar of up to four of each kind, under ten scenes (every act, both arms,
  the seen rule, nothing owed), `settle` lets go the same debts as a separate search that tries every way.
- Promise 20: the same debt asks each act's feat. Through `featsInput` on a planted fight, a debt taken in Act 1 is read
  at the run's act now.
- Promise 21: a second 720 in Act 1 lets nothing go and is refused. Two 720s in one line pay two. An unseen feat still
  pays, and the counter points at it, not at the seen 720. The rule sees Act 1's feats only. The `seen` switch turns it
  off.
- Promise 22: the owner's two counter lines, and when the counter says nothing. The example `promise22(settle, words)`:
  on every bar of up to four of each kind under the ten scenes, the counter's shortage is the fewest symbols that make
  the settlement let one more debt go, found by trying every addition. Those symbols do it, and the words say that
  number, or nothing when it is out of reach.
- `break: a counter written apart from the settlement, pricing the next debt's feat against the whole bar, caught by promise 22`.
  The planted counter keeps the settlement's `letGo` and works out its shortage for the next debt alone. On a bar like
  `[3,1,1,0]` with two codex debts, it says nothing where the settlement needs two more. The example throws.
- Promise 50, the half built now: any kind pays any god in the codex arm and not in the session arm. Through
  `featsInput`, the codex arm lets the newest debt go first and the session arm the oldest whose Bailiff stands. The
  Bailiff's line is `it.todo` and waits on ask `T3-judge-line`.

Run: `npx vitest run games/only-skating/test/feats.test.ts` in the lane's `yard/`: 23 pass, 1 todo. `tsc -p
games/only-skating` shows no error in `feats.ts`, `state.ts` or the test. The other errors are other units' unfinished
files.

## Decisions

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| No cap on feats a landing settles | at most three, as both attempts wrote it (`attempts/session/rules.json` `feats.several`; draft-codex 8) | synthesis 2.6 and the architect's stub say "the most disjoint feats allow"; LN615 names one, two and three with no cap; a fourth needs four debts owed and payable at once | stop `packMost` at three in `mechanics/feats.ts` |
| A tie goes to the earlier debt, then to Ultimates before Hat Tricks, kinds in `KINDS` order | prefer the Hat Trick, or the feat that leaves more unseen | draft-codex 8 ("break equal deficits by the same debt and kind orders"); LN509 makes the Ultimate the feat that pays | reorder `FORMS` |
| `refused` holds seen feats only when a debt is left unpaid | every seen feat on the bar | "we've seen that" means a feat they turned down; with every debt paid, nothing was turned down | change the `refused` line in `settle` |
| `FeatFound.kinds` is the kinds a feat's symbols are of (an Ultimate its own, a 4x4 or a Groove all four) | only a Hat Trick's kinds | one reading for every feat; the type is unchanged | edit `FORMS` |
| `counterWords`' `owed` is `SettleIn.debts.length` | every debt owed | the counter speaks of debts the landing could clear now | the caller passes another count |

## For the integrator (the contract, not changed)

- `state.ts` `featsInput` reads the codex order as plain newest-first. Draft-codex 8 says "new then old, within each
  group in purchase order". `settle` pays in whatever order it is given, so the codex arm's order is the contract's
  call. It waits on ask `T3-judge-line` anyway.
- The architect asked for no change in `types.ts` or `state.ts`. Both are read as written.

## Carried and dropped

`feats.ts` and `test/feats.test.ts` are new this round; the last result (`run/results/T4/r1/`) had no feat function and no
such test. Nothing was carried or dropped.

## Done

- The bodies of `featsOf`, `featsOn`, `settle`, `counterWords` and `seenOf`, keeping the architect's exports.
- Examples for promises 19, 20, 21 and 22, and the built half of 50. The break of promise 22, caught.

## Open

- Promise 50's Bailiff line waits on ask `T3-judge-line` (`it.todo`).

## Left

- The gate is not run. Its checks load the pack, and the pack does not compile until the units pack, acts and pool land.
- Units debt-fight (`debt/fight.ts`) and line-view (`line/observe.ts`) still have to call `settle` and `counterWords`.
  Promise 22 through the engine (the screen's counter equals the landing) is unit line-view's.
