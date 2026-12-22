# T4 r1 p0: unit core-asks (unit-1-core-asks)

Core's part of pelagic's asks (LN2066, narrowed by LN2068a), in `yard/packages/core/**` and `yard/packages/protocol/**`.
Nothing under `yard/packages/sim/src`. All five items are built and tested. No game but pelagic changes how it plays.

## How to land it

The brief says not to commit, and the architect asks for one commit per item. So the five items stay separate as
patches in this seat's scratch folder: `item-1.patch` to `item-5.patch`. To find the folder, run
`pnpm yard stage scratch T4 --game pelagic --round r1 --part p0 --seat unit-1-core-asks`. Each patch applies on top of
the one before it, and item 1 applies on top of HEAD `00d47e057`. The lane holds all five together.

Each patch was laid alone over a copy of HEAD and checked there:
- `tsc` passes for core, protocol, sim, shell, `tsconfig.test.json`, only-skating, delve, beast and pelagic.
- Core's and protocol's tests pass in both vitest projects. The only failures were the protocol truth tests' time
  limits under load. Those tests also fail on HEAD under load, and they pass when run alone.

Suggested commit subjects:
1. `feat(core): a defining module's weight in the reward roll (T3-weights, T3-reward-weight)`
2. `feat(core): a module's settings between fights, and basic cards (T3-settings)`
3. `feat(core): a module's acts and settings at the Fence (T3-button-screens)`
4. `feat(core): an event stop whose ways are the modules' forced acts (T3-ways, smallest form)`
5. `feat(core): aimable is told the card being aimed (core-asks item 5)`

## 1. The reward roll's weight

- New member `Mechanic.offerWeight(game, run, card: CardId) => number`. Only the defining module's is read.
- `rollOffer` in `yard/packages/core/src/run/rewards.ts` reads it: for a fight's card reward, an elite's take, and a
  prize stop's rolled card. The shop does not read it, because the shop's shelves belong to the trunk (LN2068a).
- The rarity is rolled first, as before. Then `rng.drawWeighted` picks one card of that rarity:
  - A card of weight w holds w tickets, and each ticket has its own keyed item roll. The lowest ticket wins.
  - The odds follow the weights, and rule 129 holds.
  - When every weight is 1, the draw is exactly `drawFrom`.
  - It uses integers only, as the determinism lint requires.
- A weight must be a whole number from 1 to `WEIGHT_MOST` (1000). Any other weight throws and names the card. This
  enforces LN2031: no card is weighted to 0.
- Files: `yard/packages/core/src/{mechanic,rng}.ts`, `yard/packages/core/src/run/rewards.ts`.
- Test: `yard/packages/core/test/run/offer-weight.test.ts`. It also checks that a module whose weights are all 1 rolls
  the same offers and the same pity as no module, on scaffold, noir, delve and beast.
- For the integrator: in `yard/games/pelagic/mechanics/fall/index.ts`, set `offerWeight: leanWeight`. The header of
  `lean.ts` says "a basic, 0". A basic is a starter card, so it never enters the reward pool and core never asks for
  its weight. Still, `leanWeight` must return 1 to 3 for every card a reward can roll.

## 2. Settings between fights

- New member `Mechanic.settings`, with `menu(game, run, r, at)` and `apply(sim, r, payload)`. A setting's key is
  `setting:<id>:<payload>`.
- A setting is never listed in `legalActions`, so no bot and no walk loops on it.
- `legalAction(key)` and `step` take a setting on the screens where it is listed: the board, a reward screen, and the
  Fence (from item 3). The screen stays.
- A map's board with one way on now waits while a setting is listed, so the setting comes before the board's own
  travel. T3-settings asks for this: "including before forced travel".
- The observation's board and reward views carry `settings` (`SettingView`).
- The text game lists the settings under "You can set these as often as you like, typed as each reads:". It parses a
  setting by its name or its key, and never gives it a number.
- New content flag `basic: true` on a card. The shop's paid removal (`removableAt`) and the Study (`practisable`)
  never take a basic card.
- Files: `yard/packages/core/src/{actions,content,mechanic,observe}.ts`, `engine/step.ts`,
  `run/{days,fence,off-duty,rewards}.ts`, and `yard/packages/protocol/src/{names,text}.ts`.
- Tests: `yard/packages/core/test/run/settings.test.ts` and `yard/packages/protocol/test/between-text.test.ts`, with
  the shared fixture `yard/packages/core/test/run/between.ts`.

## 3. The Fence in HubAt

- `HubAt` gains `{ screen: "fence", opening: false }` (`AT_FENCE`). In core, the shop and its removal are one screen.
  The fence member carries `opening: false` so that only-skating's `standsOn`, which reads `at.opening`, still
  compiles.
- A module is asked at the Fence only when it sets `HubActs.atFence`. delve's forge and only-skating's debt ignore
  `at`, so without the flag their acts would appear in the shop.
- At the Fence, module acts come after `leaveFence`, and none of them leaves the Fence. The Fence's one-way rule (a buy
  that leaves nothing to pay for also leaves the Fence) waits until the module lists no more acts. After the last act
  is taken, the Fence leaves.
- Settings are listed at the Fence too.
- `FenceView` gains `hub` and `settings`. The text game prints them as "Before you leave you can also:".
- Files: `yard/packages/core/src/{mechanic,observe}.ts`, `engine/step.ts`, `run/fence.ts`, and
  `yard/packages/protocol/src/{names,text}.ts`.
- Tests: `yard/packages/core/test/run/fence-acts.test.ts`, plus new cases in `between-text.test.ts`.

## 4. The event stop (T3-ways in its smallest form)

- An event stop is a prize stop that pays nothing: `{ does: "prize" }` with no gold, relic or card. No pack has such a
  stop today.
- I did not add a new `StopDoes` kind. The sim's `doesFeatures` switch has no default branch, so a new kind would break
  `tsc` for the sim, and the sim is not this unit's path.
- On entering an event stop, the board waits on the stop's own day while any module lists a forced act. These forced
  acts are the stop's ways, and the board offers only them. `travelActions` and `mapView.next` stay empty meanwhile.
- When no forced act is left, the day ends the same way an empty prize ends it (`settleEvent`). This check runs after
  a way is taken, and also after a setting. A setting that removes the ways therefore cannot leave a board with no
  action.
- If no forced act is listed when the stop is entered, the day ends at once, as before.
- A module reads `eventAt(game, run)` to know it stands on an event stop.
- Files: `yard/packages/core/src/{content,mechanic}.ts`, `engine/step.ts`, `run/{days,map}.ts`.
- Test: `yard/packages/core/test/run/event-stop.test.ts`.

## 5. Aim told the card

- `aimable(es, s, enemy, card)` now receives the card being aimed, and `mechAimable` and core's `aimable(es, card)`
  pass it.
- `cannotPlay` and `playActionsOf` both have the card at hand, so it is always given. The member takes it as a required
  argument. Modules that ignore it (beast, the module example) still compile.
- Files: `yard/packages/core/src/mechanic.ts`, `engine/{encounter,step}.ts`.
- Test: `yard/packages/core/test/engine/aim-card.test.ts`.

## Every other game plays as before

- A digest tool in this seat's scratch folder plays 11 packs: anchor, beast, scaffold, delve, noir, last-train,
  mothlight, only-skating, probe, stub-map and stub-plan. It runs each on 8 seeds at regular and hard, up to 1500
  steps. At every step it hashes the state, the observation, the text screen, the legal keys and the events.
- The digest was recorded before any edit. It matched on all 176 runs after each item and again after the last
  change.
- Each item also has an in-repo test of the case where nothing is listed:
  - item 1: weights of 1 roll as none;
  - item 2: stub-map carries no `settings` field and never shows a one-way board;
  - item 3: a module without `atFence` is never asked at the Fence;
  - item 4: an event with no way ends at once;
  - item 5: a module that allows every aim gives the same plays.

## Checks

- `pnpm yard check --stage T4 --game pelagic`:
  - board-ways, card-words, map-made, scales and scales-said pass.
  - engine.promise-examples and mechanic.contract fail on pelagic's own modules and promises. Those are other units'
    work in progress: the rules still give the scaffold's module. Neither failure comes from this unit.
- Other packs' and the sim's tests on the final lane all pass:
  - only-skating: hub, map, debt and example;
  - delve: map, work, examples and row;
  - stub-map: all of its tests;
  - beast: map;
  - the sim's contract tests, behaviour digest, first-choice, elite-take and runlog-read;
  - the mechanics package.
  The one failure, runlog-read, came in a long run under load. It hit a time limit and passes when run alone.
- `pnpm typecheck` passes everywhere except `games/delve/client`. That project imports an art manifest under
  `art-runs/`, which this lane's sparse checkout leaves out. It failed before this change too.

## Decisions

| What | Alternative | Why | To overrule |
| --- | --- | --- | --- |
| Items left uncommitted, one patch each | A commit per item | The brief forbids commits | Commit `item-1..5.patch` in order |
| The event stop is a prize that pays nothing | A new `StopDoes` member `event` | A new member breaks `tsc` for the sim, and sim/src is not this unit's | Add the member together with a sim change |
| The Fence is opt-in (`HubActs.atFence`) | Ask every hub at the Fence | delve's forge and only-skating's debt ignore `at` and would appear in the shop | Remove the flag and change those modules |
| A forced act takes over only on the board, not at the Fence or a reward | Forced acts take over at the Fence too | This matches the existing reward screen | Filter `fenceActions` as `boardActions` does |
| Weights are whole numbers from 1 to 1000, drawn by tickets | Fractional weights by an exponential race | Core's determinism lint bans float math, and pelagic's weights are 3, 2 and 1 | Change `WEIGHT_MOST` or the draw in `rng.ts` |
| `offerWeight` takes a `CardId` | Take the card's def or tier | This matches the architect's `leanWeight` stub | Change the member's signature |
| `aimable`'s card argument is required | `card?` as the architect wrote it | Every core call has the card, and the optional stub still fits | Make it optional |
| A one-way map board waits while a setting is listed | Keep going straight on | T3-settings says "including before forced travel" | Remove `settingOffers` from `holdsMore` in `run/days.ts` |

## Late notes

All 85 rows (LN2001 to LN2085) were read at the start, after each item, and before finishing. No row was added during
the work. The taken rows:

| Row | Status | How |
| --- | --- | --- |
| LN2005, LN2030 | taken | Item 2: settings and the `basic` flag. Item 3: the button can stand in the shop. |
| LN2006 | taken, core's part | Item 3: the button can stand at the Fence after a buy or a removal. The button itself is fall-run's. |
| LN2008, LN2031 | taken | Item 1: the weight in the reward roll. Weights are never 0. |
| LN2015 | taken, in part | Item 4: an event's ways are the modules' forced acts. The pool and the no-free-card rule belong to the module (fall-run). |
| LN2066 | taken | Items 1 to 4, each in its smallest form. T3-follower-aim is not built (it waits for A3). |
| LN2068 | taken | (a) The weight is read only in `run/rewards.ts`. This unit builds no pay ranges and no second shelf. (b) is the pool's. |

Every other row is not mine. Those rows are about the title, story, research, look, slice, wiki, probes, or pelagic's
own modules and pool. They belong to other stages, other units of this round, or other lanes.

## Open

- The sim prices an event stop as an empty prize. Ask `T4-event-route` (harness).
- The sim's price of a Study still counts a basic card as one the Study can make better. Ask `T4-basic-study`
  (harness).
- The client shows legal actions only, so a pelagic player cannot use the settings in the client. Ask
  `T4-settings-client` (graphics).
- Not built, and still open on T3-ways and T3-page:
  - a way that starts a fight at once;
  - an event's tips and fresh-case rows;
  - counted stop placement.
- The shop's weights and its second shelf belong to the trunk (LN2068a).
- T3-weights, T3-reward-weight, T3-settings and T3-button-screens are answered by items 1 to 3. T3-ways is answered in
  its smallest form by item 4. Their rows in `run/asks.jsonl` are still open. This unit did not edit other rows.
