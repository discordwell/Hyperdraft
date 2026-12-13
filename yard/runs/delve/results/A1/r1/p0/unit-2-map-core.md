# A1 r1 p0: unit-2-map-core

Stage A1 (rules and engine) of `delve`, round 1, unit map-core of the architect's plan. Lane: gameplay
(`yard-trunk-lanes/gameplay`, head 28b40f2dc), all changes uncommitted. Paths are from the lane's `yard/` folder.

**In one line.** A map stop now says what it pays before it is chosen. A prize stop can offer a stated choice of
cards (Keld's bench: "a Cairn, a Drystone Wall or a Hone"), and a fight stop carries what the game's modules pay there
(the vein's ore), as data and in its words.

## What was built

- **The prize's stated cards** (`packages/core/src/content.ts`, `state.ts`, `run/rewards.ts`).
  - `PrizeCard` is `card` (an offer rolled at a fight tier's odds) or `cards` (a stated choice), never both. The type
    enforces this; before, only a comment said it.
  - The new roll `prizeCards` is opened after the prize's relics. It is a plain card choice, so the player may take
    one card or skip.
  - Every offer is at the starter's tier (`foundTier`). A card the content lacks throws, as the first choice's does.
- **What a map stop says** (`packages/core/src/run/map.ts`).
  - `prizePay(game, prize)` names the stated cards: "a Cairn, a Drystone Wall or a Hone". Its `pays.card` is true.
  - `modulePays(game, case)` reads each module's `Mechanic.pays`, dropping pays of 0, as the sim's `payOf` does.
  - A fight stop and the last fight carry `MapStopView.modules` when a module pays there. Their `says` gives the
    module's words after the card: "30 gold, a card and 3 bluesilver ore".
  - A fight that is dealt when the player enters it has no case yet. It shows a module's pay only if every case it
    could deal on its row pays the same. Otherwise it shows none, so the map never promises a pay that might not come.
  - `mapFaults` reports a prize card the content lacks, so `content.map-made` catches it on any seed:
    "2b is a bench that offers X, which is not a card of the game".
- **`rewardText`** (`packages/core/src/run/leads.ts`) takes the module words as a parameter `more`, which defaults
  to none. They go after the card and before an elite's take. When `more` is empty, the lead board's words do not
  change.

The architect named `content.ts` and `run/map.ts` for this unit. The prize opens its choice in `run/rewards.ts`, and
the choice to come is typed in `state.ts` (`RewardRoll`), so both changed too. No other unit writes them.

## Tests

`packages/core/test/run/map-pays.test.ts`, 10 tests:

- The bench is met on the fixture's maps.
- It offers exactly its three cards at the starter's tier (tier 1 in the fixture), with `skipCard` listed.
- A card taken joins the deck at tier 1. A skip leaves the deck as it was. Either way the run goes on.
- The map says "a Cairn, a Drystone Wall or a Hone" before the stop is reached.
- A prize card the content lacks is a named map fault.
- A module that pays at elite stops: each elite stop carries `[{ what: "ore", n: 3, words: "3 bluesilver ore" }]`, and
  its words are the chassis's with the ore added. Plain stops are unchanged, field for field.
- The last fight carries a module's pay for its boss.
- A fight dealt when the player enters it shows the pay its pool pays alike, and none where the pool's pays differ.

## Verification

- `tsc --noEmit` is clean on core, sim, wiki, shell, discover, players, protocol, mechanics, content-noir,
  content-anchor, client, harness, loops, `tsconfig.test.json`, and the beast, stub-map and delve games.
- vitest:
  - `packages/core/test/run`, `games/stub-map`, the harness's `map-checks`, `harder-way` and `fight-pay-own`: 22 files,
    227 passed.
  - The rest of `packages/core/test` (without `examples/`, which the examples-core unit is writing): 34 files, 365
    passed.
  - `games/beast/test/map.test.ts` and `games/delve/test/harder-pay.test.ts`: 33 passed, 1 expected fail.
  - The fixture maps of stub-map and beast are unchanged.
- I checked delve end to end against the run unit's in-progress `content/map.ts` (scratch `probe.ts`, `probe2.ts`):
  - On Hard seeds 1 to 3, every bench says "a Cairn, a Drystone Wall or a Hone".
  - Each vein says "30 gold, a card and 3 bluesilver ore" and carries the ore in `modules`.
  - Entering the bench opens `delve_cairn`, `delve_wall` and `delve_hone` at tier 1 (slate, the starter's), with a
    skip. The Cairn taken joined the deck at tier 1, and the run went on to the next fight.
- The delve client's typecheck and suite were run read-only. None of their errors is in this unit's paths. They come
  from the art manifest the lane lacks (ask A1-page-art, at the base) and from the examples units' files in progress.

## Asks

- Filed **A1-map-module-pay** (to harness). On a map, `screen.harder-way` builds a stop's pay from
  `MapStopFacts.pays` and gives it no `own` part, so the ore a vein pays never counts as paid beyond a plain way. The
  core now gives `MapStopView.modules`. Wanted: the shell's `MapStopFacts` declares `modules`, and the check reads it as
  `own`.

## Open

- `screen.harder-way` cannot count a module's pay on a map until A1-map-module-pay is answered. The stop's words
  already say it ("3 bluesilver ore").
- In the lane now, `mechanic.contract` fails on one fault: the course's `endTurn.forecast` holds a fire at place -1.
  The course unit is editing that code (LN38). Nothing in it is this unit's.

## What is not done

- The sim's map planner (`packages/sim/src/policy.ts`, the `prize` case) scores a prize by its relics alone, so a
  bench of stated cards reads as worth nothing to the harness's players. This is the run unit's "players' run policy
  on the map", and outside this unit's paths.
