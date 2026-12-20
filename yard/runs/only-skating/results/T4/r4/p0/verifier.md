# T4 r4 p0 verifier: the bar, the ride and the gods in text, checked

The lane is the gameplay lane of `only-skating` at `b868ad39d` (the integrator's head), tree clean. Paths below are from
the lane's root; a bare path is under `yard/games/only-skating/`. I changed no code. Every break and probe ran in a copy
in my scratch folder, outside the lane, with the tests held to the machine's worker lock.

I worked from the mechanic's page (`docs/yard/only-skating/mechanic/synthesis.md`, sections 1 to 12 and 17 to 20), the
plan (`bible/plan.ts`), the owner's rows and the late notes, and read the code of both modules, the feats, the pack's
economy and the core changes. The builders' reports I read only as what they say they built.

## Result

- **The gate at the head:** `pnpm yard check --stage T4 --game only-skating` passes all 10 checks (6 gates, the band
  `content.card-words` at 26 words longest, 3 advisories).
- **The game's fast tests:** 40 files, 684 pass, 4 named todos (promises 49 to 51 in part, LN548), 1 skipped (the sweep).
- **The client:** both typechecks and the game's typecheck are clean; its suite passes, 22 files, 253 tests, 10 skipped.
- **The plan:** its 53 promises are the page's 11.2 word for word; its counts match the pack (58 cards, 14 parts, 33
  foes, 45 fights, 4 acts planned with 3 dealt).
- **Deliberate breaks:** 194, every one a change a test or a check should refuse. 183 are caught (182 by the fast tests
  and the named checks, 1 more by the client suite). 7 change nothing in the built pack. 4 pass every test: findings 2,
  6, 7 and 8 below.
- **Promise 24's sweep fails at the head**, as the integrator found: the run policy takes no blessing (finding 1).

## Found, worst first

1. **The run policy never takes a blessing, so promise 24's sweep fails at the head** (`test/hub.test.ts`, tag
   `sweep`; worst 2, tuning). The integrator read 0 of 290 over 20 dev seeds. My probe over dev seeds 1000 to 1003 on
   Regular reads 0 of 60, with every blessing weighed at -20 to -40 health a fight. The weighing is right for the decks
   it is given. Those decks hold 0 to 5 symbols at Act 3, because the run policy skips 27 of 31 card offers (seeds 1000
   and 1001: it took Boardslide, Pivot, Scout and Bail Out, and skipped every 900, Triple Flip and Double Flip), and it
   still wins both runs. On Hard it skips 23 of 27, takes one trick and wins 1 of 2. A deck that takes no trick wins
   runs, so no measuring player plays the defining mechanic or the gods. This is the level T5 sets (LN640, LN373), and
   LN297 and LN602 read against it. Until then the sweep cannot pass; the fixer either routes it to T5 by name or levels
   enough that tricks are taken.
2. **Promise 32's session-arm half has no example** (`test/velvet.test.ts`; worst 2). The plan says *Skate with her* is
   listed while she "would hold eight blessings free and clear after this landing's feats", and the page's section 12
   asks that it is "listed when the 8x4 itself lets the last two debts go". The session test plants eight blessings all
   awake. A break that reads only blessings already awake (`mechanics/line/payload.ts` `freeAndClearAfter`, dropping
   `|| gone.has(b.debt)`) passes every game and client test. The session arm is the one the checks read, and this
   control is the secret ending's.
3. **Lean On It breaks promise 18's words** (`mechanics/line/cards.ts`, `bible/plan.ts` promise 18; worst 2). Promise 18
   says no reader counts a plain card, and page 5.2 says no scaler counts what a deck starts with. Lean On It reads the
   Block she holds, which the starter's Brace and Boneless and the plain Bail Out give, and its read is trick points, so
   spin multiplies it. The example (`test/cardop.test.ts` `promise18`) plants only symbol readers, so it cannot see this.
   Either the promise is worded for symbol readers, or Lean On It reads Block that grinds gave.
4. **A count on the fight's screen is not declared** (`mechanics/line/counts.ts`; worst 2). `tricksThisTurn` is in
   `LineView` (put there for the Sisters' penance, ask `T7-penance-sum`) and the text game prints "Tricks this turn: 3."
   `lineCounts` does not declare it, so T5's `content.counts-explained` reads it as unexamined.
5. **Polish leaves symbols a part or a blessing added to the trick it takes** (`mechanics/line/foes.ts` `polish`, which
   takes `printOfCard`, the card's own print; worst 1). With Bell-Metal Bearings a spin trick puts two spins. Polish
   takes the trick and one spin, and the other stays on the bar with no spin card in the line, counting for the
   multiplier and the feats. A scratch test plays it: the Attendants' polish on a ridden flip and spin, the flip saving
   the leftover spin from decay. Wind Up, Again and the Ultimate bonus leave the same remainder.
6. **Skating with her letting the debts go has no test** (`payload.ts` `skateWith`; worst 1). Removing its `landed`
   event, so the 8x4's feats let no debt go, passes every game and client test.
7. **The cost floor under a module's cost-less has no test** (`yard/packages/core/src/engine/drunk.ts` `playCost`;
   worst 1). Removing `Math.max(0, ...)` passes the game's and core's tests (core's three new files run in the
   `game-isolated` project). With Up the Sleeve awake, a 0-cost first card (Frontside 180, Scout, Rail Ride) would then
   give her an energy.
8. **The Land button's held-hit words ignore a wave still to come** (`mechanics/line/landing.ts` `reckon`; worst 1).
   Dropping the waves from `endsFight` passes every test. No fight of the pack has waves, so no player meets it today.
9. **The root "hold" means two things** (LN450; worst 1): "the Block you hold", "you hold a Grip for" and "each blessing
   you hold" own a thing, and Dead Hang's `held` count is a hit put off. The integrator lists it open (item 7).

## The breaks

Each break was one edit in the copy, then the game's fast tests, and for the planted ones the named check. The table
counts them by file. A break that changes nothing is named with why.

| Area | Breaks | Not caught |
|---|---|---|
| `line/bar.ts` (print, Grip, spots, spin curve, signature, decay, flips) | 21 | none |
| `line/landing.ts` (sums, marks, carry, Velvet, codex length) | 18 | L08: Velvet's step already carries nothing, so removing the break after her changes nothing (L08b, which carries the excess, is caught). L11: finding 8 |
| `line/payload.ts` (menu, refusals, skate, held bill, Receiver, events) | 17 | P07: finding 2. P16: finding 6. P13 (no `ultimate` at four) passes the game's tests and is caught by the client's `beats` and `fight` tests |
| `line/ride.ts` (closing-in hit, Dead Hang, wipe-out, Grip, decay, Last Rail, manners) | 24 | R25: an empty line holds an empty bar, so its god trick is null either way |
| `line/cardop.ts` (readers, trick and plain points, parts, energy) | 14 | none |
| `feats.ts` (feats by act, whose feat, seen rule, counter, packing) | 14 | F15: seen entries exist only for Act 1's feats |
| `debt/fight.ts`, `bailiff.ts`, `run.ts` (Bailiffs, wake, manners, cut, chassis blessings) | 28 | A06: the room seats both rails' Bailiffs. U03: every owed debt's Bailiff comes in |
| `debt/hub.ts` (places, limits, Walk on, shown, hand-back, price) | 14 | H08: nothing is held at the stash. H09: an awake blessing's debt is not owed |
| `line/foes.ts`, `line/value.ts` (party moves, hidden intent, progress, value) | 17 | none |
| counts, scales, plan, economy, map, park, gods, weighing, statuses | 21 | none |
| core (most health, coin range, shop-only cards, cost-less, the board's range) | 6 | CO04: finding 7 |

The page's named breaks all hold: a debt writing the line's state, planted in four debt members, fails
`mechanic.contract` and the tests; so does a `value` that writes what it reads; a reader counting its own symbol or a
plain card's fails promise 18's example; a status with a turn count fails promise 38's; a counter that names a kind
another kind would do fails promise 22's; a dropped or invented scaling count fails `mechanic.scales-said`. Two checks
pass a break that a test catches: `content.map-made` passes a map without `opens: "fork"` (`test/map.test.ts` refuses
it), and `engine.promise-examples` reads the promises, not `counts.promises` (`test/plan.test.ts` holds the count).

## The owner's rows this stage's verifier reads, row by row

| Row | Reading |
|---|---|
| LN317 | Holds: after one blessing is taken the other stays listed while a place is left (a break listing one only is caught). |
| LN319 | Holds: the offer is a real choice; the weighing refuses as often as it should for these decks (finding 1 is the level). |
| LN495 | Holds: every face reads "+N to the line. A spin." and its clause, with no explanation of the mechanic. |
| LN510 | Built as the signature line (promise 17). Whether a focused deck with a splash is best is unread here (LN645, T5). |
| LN521, LN522 | Holds: each kind pays at each symbol (spin's step, a grind spot's Block, Grip, a flip's save) and has its god trick at four. Their sizes are A3's (LN655). |
| LN538, LN540 | Holds: seven cards at a hard fight's odds, two shop-only, against three a fight; coin 10 to 20, 25 to 35, 95 to 105. |
| LN559 | In part: the codex arm sits behind `bargain`; its Bailiff's line, Rest service and kind each act wait on asks. |
| LN564 | Holds: the gods, their four Bailiffs and the offer stay; the mechanic under them is the page's. |
| LN568, LN576 | In part: in the session arm only spin multiplies a landing; grind, flip and Hands stack damage only through flat readers and the signature line. The page leaves it as question 6, the owner's. |
| LN598 | Holds for the probe pack: each kind has makers, a reader, a part and a god trick. |
| LN599 | Holds: a ride costs one symbol of each kind, less what flips save. |
| LN600, LN609 | Holds: Hands, one Grip a Hands symbol, Grip its own count beside the bar on the screen. |
| LN601 | In part: 58 cards (A3 grows the pool); the run policy wins Hard runs with no trick (finding 1). |
| LN604, LN607, LN610 | Holds by rule: spin multiplies, every grind card but Dig In carries Block and Dig In pays it by grinds, a flip saves a symbol. |
| LN611, LN615 | Holds: Ultimate or Hat Trick, the 4x4, the Groove, the 8x4; one feat a debt; the counter says how many more. |
| LN616 | Holds: 33 of 44 fights wear two kinds; the Last Park wears all four and the Ultimate bonus. |
| LN619 | Holds: the closing-in hit 2, 4, 8, 16 from her last landing, an empty turn included. |
| LN624 | Holds: the Carver (spin), the Scab (grind), the Kick (flip), the Catch (Hands), under the game's own names. |
| LN628 | In part: the feats grow by act and the shop is deeper; play is not about the tricks at this level (finding 1). |

The send-back's rows that bear on this stage: LN497 (the tricks stand), LN498, LN500 and LN501 (a ride keeps the line;
the bail is gone), LN502 (both buttons priced in words), LN613 and LN614 (Act 4 built as rules and a case, not dealt:
ask `T2-fourth-act`), LN620 to LN622 (Velvet's floor, the Receiver, *Skate with her*). Each holds as built. LN496's click
to the wiki waits on ask `T4-game-terms`.

## The late notes placed at T4

LN344 (Frenzy and the wipe-out's energy go through `afterDraw`), LN345 (`weigh.ts` states the rule; the sweep plays the
run policy and the lookahead), LN495, LN547 (`opens: "fork"`), LN550 (the Bought renamed; the story's header and quote
fixed), LN634 (`content/park.ts` `PARK_SEAM`), LN649 (promise 32 by arm), LN650 (ten fixes changed), LN651 (the
Teeming's eat is an intent move), LN652 (an empty turn counts and is hit), LN653 (section 1's sentence): each is taken.
LN548's optional tricks and LN549's tip are not built and wait on asks `T3-line-goal` and `T2-tip`.

LN659 to LN666 came in while I worked, all placed at T3 or T5. The result predates them, and it departs from LN661 (a
starter with one card of each kind), LN665 and LN666 (a multiplier of 0.25 a trick, plus 0.5, 1 or 2 for two, three or
four kinds, on top of each trick's own) as written. They are T3's to place.

## Decisions

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| Finding 1 is tuning, worst 2, and T5's | worst 3, as a failing test at the head | it is in the soak tier, not the loop or the gate; its cause is the level (LN640) | raise its `worst` |
| The 7 breaks that change nothing are not findings | report each as a gap | each is unreachable in the built pack, for the reason in the table | count them as gaps |
| The Catch's Grip and the Kick's saves, taken through flags the line reads, are read as the page's L62 design | report them under L62's "progress on the defining mechanic" | page 2.8 and 9.3 argue it; `mechanic.contract` passes | an owner's row on whether Grip is progress |
| No finding for the missing `run/changes.tsv` rows for the three moved owner examples | report it | the integrator's decision: T3's moves are in `decisions.tsv` and the page's P8 table, and `balance.proposal-gate` asks a paired confirm T5 makes | write the rows now |

## Done

- Read the page, the plan, the owner's rows, the late notes and the code; compared the plan to the page.
- Ran the gate, the game's tests, the client's typechecks and suite at the head.
- Made 194 breaks and read each against the tests, the named checks and, for the survivors, the client suite.
- Probed the run policy's answers and picks over dev seeds, and polish on a line a part raised.
- Late notes at my last read: 238 rows, last LN666.

## Open

1. Finding 1: the level, and the sweep that waits on it (LN640, LN373).
2. Findings 2 to 9 for a fixer.
3. Carried, waiting on asks: Act 4 dealt by the map (`T2-fourth-act`), the codex arm's Bailiff line, Rest service and
   kind each act (`T3-judge-line`, `T3-rest-service`, `T3-reward-first`), which arm a check reads (`T3-arm-read`), the
   optional tricks and the tip (`T3-line-goal`, `T2-tip`), Act 3's second hard fight and the Lantern Men
   (`T3-page-adds`), the click to the wiki (`T4-game-terms`), the cards' poses (`T4-card-poses`).
4. LN659 to LN666, for T3.
