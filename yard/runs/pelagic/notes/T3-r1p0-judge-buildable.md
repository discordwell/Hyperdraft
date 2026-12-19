# T3 r1 p0 judge-buildable: notes

Lens: whether each draft can be built in this engine and proved by its checks.

## Start (2026-12-19)

- Read worker.md, the brief, `run/late-notes.md` (LN2001 to LN2061), and the five reports in `run/results/T3/r1/p0/`.
- Lane is the gameplay lane; drafts are `docs/yard/pelagic/mechanic/draft-{1,2,3,4,codex}.md` (untracked there).
- Next: `docs/yard/pelagic/research/engine-costs.md`, `docs/yard/harness/X4-contract.md`, `yard/packages/core/src/mechanic.ts`,
  then each draft's engine and contract sections against them.

## Engine facts checked in the lane's code (for the lens)

- `runBeforeBlock` (`yard/packages/core/src/mechanic.ts`) clamps: `pass = max(0, min(pass, a.pass))`. A module's
  `beforeBlock` can lower a hit, never raise it. A risk bill that "adds to the hit" must land another way (`afterHit`
  then `loseHp`/`dealHit`, or a hit of its own at `turnStart`).
- The hand kept between turns needs no core change: the static `endOfTurnKeep` (`which: "all"`, `to: "hand"`,
  `yard/packages/core/src/ops.ts`) keeps it; `economy.handCap` is the cap. The `pocket` keyword is the other way.
- A card's aim is a chassis enemy only: `cardOp.apply(..., { card, target: EnemyUid | null })`; `Sel` has no kind for a
  thing on a module's board; `Choice` is scry, top-deck, exhaust-from-hand only. So a card that picks one of the
  player's own followers, or a foe creature kept on the module's board, has no route today. Foe creatures brought in
  with `addEnemy` are aimable.
- Core verbs a module may call: `dealHit`, `loseHp`, `addBlock`, `loseBlock`, `moveEnemy`, `healEnemy`, `addEnemy`,
  `defeatEnemies`, `hesitate`, `loseForRun`, `createCard`, `gainGold`, `giveRelic`. No removal verb for a module
  (`removeCard` is the Fence's action). Rewards hold no weight (`run/rewards.ts`).
- `MechAbout.shares` credits a module event's damage to cards; routes read only `hp` events through the chassis.
- Late notes re-read at this append: LN2001 to LN2061, no new row.

## Drafts read so far

- draft-1 (Eat): search loses to greedy on two of three decks (its own R1); only Heat goes off. Foe followers kept in
  module state (17.1 `init`), so Beak, the Arm, Hold, Beckon have no aim today; Warm Up, Gorge, Hot Jet, Let Go pick an
  own follower. Hand kept correctly named as a static. Murk hides intents of module-board followers: defining module must
  read Murk's state in `observe`.
- draft-2 (the fall): kin are chassis foes (`addEnemy`), hunter in `fellToWin`: checks read them. Stretch's bill through
  `beforeBlock` adding to `pass` cannot work (clamp). Asks a hand-kept core S it does not need. Ink Puff (starter),
  Let Sink, Gobble pick an own follower. Search wins runs where greedy wins none; feeding off drops wins to nothing.
  Two harness asks on measures (`T3-routes-board-growth`, `T3-wait-first-strike`).

## More engine facts (second pass)

- `mechanic.contract`'s hub probe (`yard/harness/checks/mechanic/contract.check.ts`, `hubFault`): from a board it takes
  each listed act, then the first listed each time; a module that still lists one after its bound of takes in a row
  fails `mechanic.hub`. Free add and remove of basic sources (LN2005, LN2030) as plain hub offers is listed for ever,
  so it fails at T4. Only draft-codex saw it (its ask `T3-settings`).
- `aimable(es, s, enemy)` is a defining-module member in code (`mechanic.ts`), not on the X4 page: a dark foe that
  cannot be aimed at (draft-4) needs no core change.
- The routes stress (`yard/packages/discover/src/routes.ts`, `stressBy`) multiplies every chassis foe's health, or
  refills the room under `atZero: "stays"`. Foe creatures kept as chassis foes (draft-2 kin, draft-3 "its own") get
  the multiple too: they stop dying, block for ever and stop feeding the floor. Escorts kept in module state
  (draft-codex, draft-1) or no foe creatures at all (draft-4) are not touched by it.
- The zone verbs draft-codex names exist (`toDrawTop`, `toDiscard`, `shuffleDiscardIntoDraw`), as do `hooks.afterDraw`,
  `rulesAt`, `search.reorder`, the status behaviour `hitBonus` (draft-3's Gorged) and `healEnemy` (damage that wears
  off a chassis foe).
- No ask in `run/asks.jsonl` is addressed to `gameplay`.
- Late notes re-read at this append: LN2001 to LN2061, no new row.

## Drafts read (rest)

- draft-3 (What Falls): search 97.7/98.6 against greedy 78.6/80.1 on fights; eats on 37.9% of follower-turns. Names
  `endOfTurnKeep` right. One scrap falls each turn by itself: Warm silt and Tube worms grow with it and ask nothing;
  Eaters and Hot water read near their height alone and among random cards (20.3). `fellToWin` not named though the
  fight ends on the hunters. Its own stress pack, not the harness's shape. Only Settle picks an own follower.
- draft-4 (the Light): all foes are chassis foes, no foe creatures, damage on foes stays: the nearest to the chassis.
  Routes read in the harness's own shape with two controls; none clears alone or among filler. Fights: search 80
  against greedy 78 (no margin); runs 23 to 30 against 5 to 6. Asks a hand-kept core S it does not need. Many tricks
  pick an own follower (Pull In Tight, Thick Shell, Heavy Fall, Down It Goes, Vent Jet, Warm Up, Dangle). `hub.leave`
  with worth 0 for the button means the run policy never presses it. Vent Mussel and Brittle Star grow each turn.
- draft-codex (the Fall, a falling top card): deepest contract fit; no card aims at an own follower or an escort; the
  only draft that names the hub loop, the share credit, the weighted pick tied to the roll. Search 69.97 against
  63.72 (+6.25, interval clear of 0). Scalers: exactly zero bonus alone, 24 to 31 with makers. Go lower paid in about
  3% of chances. Starter alone wins 66.9 against 69.97 with a route's cards: growth may not pay. `pocket` on every
  face prints a word on every card; the static does it with none.

## Reruns (in this seat's scratch, from copies; nothing written in another seat's folder)

- draft-3 `sim.ts` (digest matches its report), `players 100`: 30.1 / 78.6 / 97.7 / 81.0 on dev and
  29.1 / 80.1 / 98.6 / 80.2 on confirm: the same as its 20.1, in 7 s.
- draft-codex `fall.mjs` (digest matches), `dev confirm` from the lane's `yard/`: every line the same as its saved
  `paid.txt`, in 2 min 20 s, one lock slot.
- drafts 1, 2 and 4 not rerun (their runs write beside their sims or take longer); read from their saved tables.

## Late notes at this append

- Four new rows since the start: LN2062 (T3), LN2063 (T4), LN2064 (T7), LN2065 (T5). LN2062 is mine to read the
  drafts against: pool size by colour, a wider shop that still leans, catch as ranges, upgrades that change the card,
  and the button and the lean as classes (every place the deck changes; every offer of cards).
- Through the lens: `HubAt` is the board or a reward screen only, so a button in the shop or at a removal has no
  screen today; the lean must reach the Fence's stock, not `rollOffer` alone.

## Rank settled

1 draft-codex, 2 draft-4, 3 draft-2, 4 draft-3, 5 draft-1. None is another game's turn under new names.

## Report written

- The report is at `run/results/T3/r1/p0/judge-buildable.md`. Rank: draft-codex, draft-4, draft-2, draft-3, draft-1.
- Thirteen cited draft lines read again against the lane after writing: all say what the report says.
- Late notes read last before the result: LN2001 to LN2065, 65 rows, none new since LN2065.
- Nothing left running. No ask filed, no code changed, nothing committed.
