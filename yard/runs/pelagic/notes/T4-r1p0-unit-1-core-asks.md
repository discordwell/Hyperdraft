# T4 r1 p0 unit-1-core-asks: notes

- Lane: the gameplay lane of pelagic (branch yard/pelagic/T4). Paths: `yard/packages/core/**`, `yard/packages/protocol/**`.
- Late notes read at start: 85 rows, LN2001 to LN2085.
- Brief says no commits; the architect asks one commit per item. The brief wins: I keep each item's diff
  separable and list the files per item in the report, so the integrator can commit them one by one.
- Items: 1 offerWeight (reward roll only), 2 settings, 3 HubAt shop + removal, 4 event stop kind with forced
  hub offers, 5 aimable gains the card.
- Baseline: scratch `digest.ts` plays 11 packs (every game but pelagic), 8 seeds x 2 difficulties, recording each step's
  state, observation, text screen, legal keys and events; `base.json` recorded before any core edit.
- Item 4 plan: a new `StopDoes` member breaks `tsc packages/sim` (policy.ts `doesFeatures` switch has no default), and
  sim/src is not mine. Smallest way: a prize stop that pays nothing is the event stop; its ways are the modules'
  forced offers, taken on the stop's own day before the next row.
- Item 3 plan: `HubAt` gains `{ screen: "fence" }` (the shop and its removal are one screen in core); opt-in per module
  (`HubActs.fence`), since delve's forge and others ignore `at` and would show up at the shop.
- Item 1 done: `Mechanic.offerWeight` (defining), `rng.drawWeighted`, read in `rollOffer`; test
  `packages/core/test/run/offer-weight.test.ts`. Snapshot snap/1.
- Item 2 done: `Mechanic.settings` (`Settings`, `SettingOffer`), action `setting`, `hubAtOf`, `settingOffers`,
  `applySetting`, `legalAction`/`step` take `setting:<id>:<payload>`; content `basic` keeps a card out of paid removal
  and the Study; observation `settings` on board and reward; text game lists and parses them. Tests
  `packages/core/test/run/settings.test.ts`, `packages/protocol/test/between-text.test.ts`, fixture
  `packages/core/test/run/between.ts`. Digest after items 1-2: same on 176 runs. Snapshot snap/2.
- Item 3 done: `HubAt` gains `{ screen: "fence" }` (the shop and its removal are one screen); `HubActs.atFence` opts a
  module in (absent: never asked there, so delve's forge keeps off the shop); fence lists module acts after leaveFence,
  `mech` taken at the Fence, its one-way rule waits for them; settings listed and taken at the Fence too (block "fence");
  FenceView `hub`/`settings`; text game prints them. Test `packages/core/test/run/fence-acts.test.ts`, text test
  extended. Digest after item 3: same on 176 runs. Snapshot snap/3.
- Item 4 done: an event stop is a prize stop that pays nothing (`paysNothing`, `eventAt` in run/map.ts). `travel`
  waits on the board while a module lists a forced act; `travelActions` and `mapView.next` are empty while it waits;
  `settleEvent` ends the stop's day (openPrize of the empty prize) once no forced act is listed, after a way (days.ts
  goOnFromBoard) or a setting (step.ts). No new StopDoes member (sim's doesFeatures switch). Test
  `packages/core/test/run/event-stop.test.ts`; fixture gains `EVENT`, `withEvent`, `ways`, walk `prefer`. Digest same on
  176 runs. Snapshot snap/4.
- Item 5 done: `aimable(es, s, enemy, card)`, `mechAimable(es, enemy, card)`, encounter `aimable(es, card)`, called with
  the card in `cannotPlay` and `playActionsOf`. Test `packages/core/test/engine/aim-card.test.ts`. Snapshot snap/5.
- Fixes found by the full core run: the determinism lint refuses float math and a regex literal in core/src. drawWeighted
  is now integer tickets (weight w holds w item rolls; whole weights 1..WEIGHT_MOST=1000; weight 1 = drawFrom); the
  setting key is parsed by indexOf. Carried into every snapshot.
- only-skating's hub.ts reads `at.opening` past the board: the fence's HubAt carries `opening: false` (AT_FENCE).
- T3-settings says "including before forced travel": a map board with one way on now waits while a setting is listed
  (days.ts holdsMore), carried into snapshots 2-4; test in settings.test.ts.
- Each snapshot checked alone on a tree of HEAD (scratch check-item.sh): tsc of core, protocol, sim, shell, tests,
  only-skating, delve, beast, pelagic; core and protocol tests green but the truth tests' time limits under load
  (they fail on HEAD too, and pass alone).
- Asks filed: T4-event-route, T4-basic-study (harness, sim), T4-settings-client (graphics).
- One slip: a backup copy of step.ts went to the OS temp folder for a few seconds, then was removed.
- Done. Report at run/results/T4/r1/p0/unit-1-core-asks.md; patches item-1..5.patch in the seat's scratch. Late notes
  reread before finishing: still 85 rows.
