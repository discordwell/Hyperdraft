# T3 r5 p0 judge-buildable: notes

Seat: judge of T3 (mechanic), round r5, part p0. Lens: can it be built in this engine and proved by its checks.

## 1. Start (2026-12-20)

- Lane: the gameplay lane of only-skating (`pnpm yard stage where T3 --game only-skating`).
- Late notes read at the start: 211 rows, LN257 to LN639.
- Read: the brief, the five drafts' reports (`run/results/T3/r5/p0/draft-*.md`), `docs/yard/harness/X4-contract.md`,
  the asks the drafts lean on (`T3-judge-line`, `T2-fourth-act`, `T3-hub-at-stop`, `T3-line-goal`, `T3-cans`, all open
  to harness; `T3-hub-refuse` closed).
- `run/results/T3/r4/` does not exist; the last result is `run/results/T3/r2/`.
- All five drafts take LN636's shape: a shared core, one switch (session or codex), six questions open. So the ranking
  is on what each adds to the shared core, what it asks of core, and what its simulation proves.

## 2. Engine facts read in the lane (late notes re-read: 211 rows, unchanged)

Read in `yard/packages/core/src/` and the built pack `yard/games/only-skating/mechanics/`.

- No verb writes her most health: `run.maxHp` is set at the run's start and never changed in core. Both arms' prices
  take most health. `loseForRun` (`engine/zones.ts`) takes a card out of the deck; it is not a health verb.
- No hook runs at the end of the foes' turn. Hooks: `turnStart` (after Block goes), `afterDraw`, `cardDrawn`,
  `turnEnd` (before the foes act), `beforeBlock`, `afterHit`, `keepsBlock`.
- The end-turn payload is any string the defining module lists, so a third control (`skate`) is a payload, not core.
- `atZero: "stays"` holds a foe at 0, not at 1. The line deals every landing itself, so a floor at 1 is its own rule.
- A module cannot win a fight by itself, but `defeatEnemies(..., "fled" | "caged")` clears a room; `cleared.say`
  brings a foe in at a cleared room (most 3 a fight).
- A tuning or a fork's arm sets values by content path, a number by a number and a word by a word; it never adds a
  card (`tunings.ts`). Rewards offer only common, uncommon and rare cards (`run/rewards.ts`), so an arm can put a
  card out of the pool by its rarity word. No draft says how two pools sit behind one switch.
- The pack's forks are arms of content paths in `yard/games/only-skating/bible/forks.json`; T5's gate lets at most
  two forks stay open (`yard/harness/graph.ts`).
- `ActNo` is 1 | 2 | 3 in core: Act 4 needs core (ask `T2-fourth-act`).
- The built pack already lists the gods' offer at the stash and a Rest (`mechanics/debt/hub.ts`, by `run.map.at`),
  though ask `T3-hub-at-stop` is still open on the record.
- `fights.safe-wait` plays a waiter that ends nothing and raises no module `progress` for `wait.turns` turns; a ride is
  exactly that. `fights.every-fight-ends` reads a status that comes back as a stall (ask `T5-ridden-resets`, open).
- `toDiscard` moves a card from any pile, so tricks kept out until a landing can be built (Exhausted, `standing`).

## 3. First reading of the drafts through the lens

- draft-1: fullest member map; deeds at landing are one-shots; files `T3-judge-line`; flags the health verb. Its
  `progress` (share of foes' health felled) must be the most-so-far over the case's own foes, as the pack's is.
- draft-2: `progress` right; three extra switches; Dead Hang and Four Under hold "while four lead", which switches
  the closing-in hit off for as long as it is held.
- draft-3: best contract reading (`skate` as a payload, hit flags in `beforeBlock`, `hitWords`); found the session
  arm's safe wait and counts from the last landing. Same Dead Hang hole as draft-2.
- draft-4: reads `loseForRun` as the health verb (wrong); puts Grip, wipe-out and decay in `turnEnd` (before the foes
  act); level set on the greedy player, readings taken on it; two extra switches; shared core takes Codex's locked
  tricks.
- draft-codex: precise on data (one packing function, receipts, save and resume, `cleared` for the Receiver, T4's
  examples named); says core has most health (wrong); its simulation is too small to rank anything.

## 4. More engine facts, and the ranking (late notes re-read: 211 rows, LN257 to LN639, unchanged)

- `endTurn.forecast` lists card fires (place, card, tier), and the gate holds it to that. A ride's price is not its
  shape. The pack prices each end in `observe` from core's `forecastTurn` on a copy (`mechanics/line/observe.ts`).
- No member shapes a reward's offer (only `enc.bonusRewards`), so Codex's "a kind picked each act fills the first
  reward slot" needs core. No draft says so.
- `fights.every-fight-ends` says in its own header that a control that ends the fight is never the mend; draft-codex's
  Drop out is that control.
- Ranking: draft-1, draft-3, draft-2, draft-4, draft-codex. By simulations first: draft-1 (300 runs a cell on both
  pools, search over greedy by 26 and 40 points), draft-3 and draft-2 (search far over greedy; each arm's own cards),
  draft-4 (level set on the greedy player, the readings taken on it), draft-codex (six starts, no run won, search
  level with greedy on the session arm).
- No ask filed: the brief gives this seat its report and notes only. The asks the synthesis should file are named in
  the report.

## 5. Finished (late notes at the last read: 211 rows, LN257 to LN639, unchanged)

- Report written: `run/results/T3/r5/p0/judge-buildable.md`.
- Decisions: draft-1 ranked over draft-3 (simulations first, as the brief orders); no ask filed from this seat; T5's
  limit on open forks read as binding on the drafts' own switches.
- Open: two pools behind one switch; the most-health verb; Dead Hang's standing form unread on a Hands deck; the
  session arm's first ride turns against `wait.cost`; the codex arm's needs of core; Act 4's fourth act.
