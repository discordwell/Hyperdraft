# HS-a: the players (2026-12-11)

For the maintainer and the checker. The owner said on 2026-12-10 (BRIEF 5.29): "Play smart. Try to figure out a
theory for why this stuff does it." The readers found that the harness's players were the cause of half of what it
printed about the second game (yard/notes/delve-why/WHY.md). This unit builds the players for every game: a search that
lays a card in any place, a reading that says when a measure's player is the cause, a reading of whether the measuring
player uses the run's growth as a person does, drafters, stalls apart from losses, the `--card` tier fault, and lost
health that names its card.

Branch `yard-hs-a`, with `origin/yard-trunk` merged. Notes: `yard/notes/harness-HS-a.notes.md`. Every number below
names its player and was measured on this branch unless it says otherwise.

## What was built, item by item

1. **The search lays a card anywhere** (WHY.md ask 1; LN90). 1cafb493d.
   - The fault, in the contract's terms: the turn search keeps the best `beam` payloads of each round and grows only
     those (`growUnderBeam`, factored out of `leafValue` unchanged). A `grow` that adds a card in one place only reaches
     a payload only through that order's prefixes, so when two cards are worth something only together the beam drops
     the one worth nothing alone. That is a set-up laid first (delve's Cairn, rightward growth) or a pay-off laid second
     (leftward growth).
   - The mend: the chassis cannot read a payload's parts, so the contract gives the step to the module. `grow` adds
     each card in every place it can go (core `mechanic.ts`, X4-contract.md "Growth in every order").
   - The check: `growthOrderFaults(game)` (`packages/sim/src/grow-order.ts`, code `search.one-order`). On each case's
     first turn, with the starter and with the whole pool, it takes every ordered pair the module can lay and plants
     both halves on a leaf of its own. It then runs the search's own beam, narrowed to the payloads of the card that
     pays alone.
   - The worked example: the fixture's cairn grows its stack in every order (`fixture.ts growStack`). Upward-only
     fails the set-up, downward-only fails the pay-off, and every order passes. At a beam of 2 the upward cairn stacks
     the guard on top of two strikes, and grown in every order it lays the guard under them (`grow-order.test.ts`).
   - Delve: the course on the trunk already grows by insertion (`grownInto`, T4 r4) and passes. The course as the
     owner played it (`grown`, rightward) fails 444 pairs (scratch, read only).
   - Her Mark's case module has no `grow`, so nothing is pruned: its search did not have the fault, and its trace does
     not move.
2. **A measure says when its player is the cause** (ask 1's check; LN86, LN90). Types first in 93efc19c3, pushed at
   once, then b30e242a3 and bde290160.
   - The shape is `PlayerCause` (`packages/sim/src/player-cause.ts`): `turns` (read, beaten, share, meanGain, worst),
     `headline` (paired, with its 95% interval, gained, lost, stalled), and `verdict` (trusted, player or blind) with
     `reasons`. The lines are `PLAYER_CAUSE_LIMITS` (margin 1 HP, turnShare 2%, width 5).
   - Turn by turn: `BotSpec.watch` makes a `WatchedBot`, which reads each turn the player searched again on the same
     public sample with a search `width` times as wide, scored by the same leaf. The watch changes no play.
     `--every N` reads one turn in N, because the first game's wide search costs minutes a run.
   - The headline: whole runs (`readRunsCause`, `pnpm sim:cause`), or fights for the lab's measures
     (`readFightsCause`, `pnpm discover:strength --cause FILE`).
   - Delve, the shipped expert (t2, beam 10), Hard, dev seeds 0 to 199: 869 of 7021 turns beaten (12.4%), mean gain
     57.7 HP. Fights won a run went from 9.275 to 9.955 with the wider player, +0.680 [+0.447, +0.913] (52 pairs
     gained, 7 lost). Verdict: player. The worst turns are a narrow beam laying no card where the wider beam lays the
     one row that survives (a loss plateau: every short row loses, so the beam keeps ties and drops that row's prefix).
   - Her Mark, the expert, regular, dev seeds 0 to 19, one turn in five read (80 minutes on 2 workers): 44 of 448
     turns beaten (9.8%), mean gain 12.9 HP, and runs won 0.70 both ways, +0.00 [−0.14, +0.14]. I had guessed 1 to
     4%. The worst turns were mostly plans cut at a draw, valued on a few samples, and the best of the wider search's
     many such plans is the luckiest. So a turn whose wider best stops at a draw is now counted apart and not judged
     (195dc59be). The reading was not run again at that size: the wide search on a game with plays costs minutes a
     run. Delve's turns have no chance play, so its reading stands as above.
3. **The measuring player uses the run's growth** (ask 2). 60723f205.
   - The reading: `pnpm sim:growth` (`packages/sim/src/growth.ts`). It puts the measuring player's runs (`RunRow
     .growth`, from the action keys alone) beside a person's recorded runs of the game and difficulty (`peopleRuns`,
     which reads the run log files without replaying them).
   - It fails a player whose rate is below the 95% lower bound of the person's rate, or whose growth acts a run
     (rewards taken, buys, removals, upgrades, a module's acts) are under half the person's.
   - Delve, Hard: the shipped expert won 0 of 200, made 3.0 forge raises and took 0 cards a run. The owner won 2 of 5,
     made 16.4 raises and took 7.6 cards a run. Verdict: player.
   - The mend: delve's lane priced ore at three times the leaf's price in its own player (`games/delve/players/
     runs.ts` `oreAt`, `STRONG_ORE = 3`), so no harness player saw it. Now `Tuning.runWorth` names it,
     `Mechanic.value(es, s, runWorth?)` takes it, and core `mechValue` passes it, so every searching player prices the
     carry the same way. `--tuning runWorth=N` probes it on any game.
   - A scratch delve whose course passes `runWorth` through, at 3: beam 10 won 11 of 200 with 10.4 raises a run, and
     beam 60 won 18 of 200 with 10.7 raises. Still player, because it takes no card.
4. **Drafters** (ask 5's player). b7e5c11ca.
   - `BotSpec.draft` / `--draft none|first|random[:P]|lift:PATH|lift-any:PATH` (`packages/sim/src/drafter.ts`). The
     drafter takes a card at a reward in the run policy's place, over any player.
   - `lift` takes the offered card with the highest lift on the deck it has (the `LiftTable` context nearest its deck)
     when the lift's interval is above 0, and skips otherwise. A table read on other content is refused unless named
     `lift-any`.
   - The table's shape (`LiftTable`) was pushed in the first commit for builder B's census.
   - Three of the four arms on the scratch delve whose course passes `runWorth` (at 3; t2 at beam 10; Hard; dev seeds
     0 to 199). Taking none won 11 of 200, with 10.6 fights won and 10.4 raises a run. Taking every first offer won 2,
     with 7.8 fights, 7.8 cards taken and 7.2 raises. Taking at random half the time won 14, with 9.4 fights and 3.9
     cards. I had guessed the random arm would fall between the other two; it read as taking none. Every first offer
     costs, as WHY.md found; the lift arm waits on the census.
5. **A stall is not a loss** (ask 10). 3fbbf26fd.
   - A fight still going at 100 turns (`RunOptions.fightTurns`, `STALL_TURNS`) ends the run. It is `stalled` when the
     player lost no health in the fight's last ten turns (`endAtCap`), and `capped` otherwise.
   - Stalls are counted apart from wins and losses in `RunRow`, `Stats` and `formatStats`, the A/B summary, the
     player-cause headline, and the content anchor's tally. A bot run cut off at a cap is not counted against the
     players' record.
   - Test: the planted waiting player stalls against a harmless foe, is capped while hurt, and loses when hurt to
     death (`stall.test.ts`; red before: it ran to the 20,000-step cap as `capped`).
6. **The `--card` tier fault** (ask 11). b9363c0ac.
   - The root was core `initialRun`: a card in a deck given whole with no tier started at 0 whatever the game's starter
     tier. It now starts at `foundTier` (the starter's), a tier up from none where named upgraded. Junk is as before.
   - Test: a `--card` run's first hand shows the starter at the game's tier (`card-tier.test.ts`, red before).
   - The same root put the lab's reward cards a tier low: the strength measure's drafts, the routes measure's partners
     and the dead card's place. Its starter was right only because `buildOf` names a tier-1 card "upgraded".
   - The live games' numbers made with `--card`: the dud reader's shipped-expert arms in WHY.md (Light the Room −0.89
     fights a run, Struck Lode +1.78, its parts −0.90, −0.59, −0.65 and +1.72, the 70%-health arm). Delve's reward
     cards in HQ's strength readings and in the routes measure's partners were also read a tier low. Her Mark's and
     the Beast's are unaffected (starter tier 0).
7. **Lost health names its card** (HQ's not-built 3). c55625db1.
   - `loseHp(es, unit, n, by?)`, and the `hp` event keeps `by`. It is absent unless a caller names it, so Her Mark's
     log is unchanged.
   - The strength measure credits a named loss to its card and takes it out of the log the balance read walks
     (`creditNamedLoss`).
   - On the herd fixture, Prod (a module card whose loss names it) is credited with its work, and the planted module
     that names no card reads as Bleeding (`strength-credit.test.ts`).
8. **Each reward card's work in the starter** (HQ's not-built 1). bde290160.
   - `rewardWorkOf` reads each reward card the starter does not hold, in the starter with one copy added
     (`--reward-fights`, 30 by default; `--no-reward-work` skips it).
   - `judgeStrength` judges its row as a starter card's. A reward that does the work goes into `workFails` marked
     `reward`, and every reward's row is in `rewardWork` and the report's table.
   - A planted Drive-Home-like reward fails and an ordinary one passes (`strength-reward.test.ts`).

Built with no item, from the open asks: the greedy player grows the turn's end a card at a time (delve T3-greedy-turn),
and the leaf reads a status the game's table lacks as none (beast T4-leaf-statuses). 94b3187ed.

## The theories, and where they were wrong

Each was written in the notes before its measure ran.

- **Delve, the player-cause reading.** I expected 5 to 15% of turns beaten, and it was 12.4%. I expected the headline
  not to move. Fights won did move, +0.68 a run. The worst turns are a narrow beam laying no card where a wider one
  lays the one row that lives: on a loss plateau every short row ties, and the beam drops that row's prefix.
- **Her Mark, the same reading.** I expected 1 to 4% beaten, and it was 9.8%. I was wrong about the size, and right
  that chance plays inflate it.
- **Delve, the growth reading.** I expected 0 to 3 wins in 100 and about 5 raises a run. It was 0 wins and 3.0 raises,
  so the verdict was player, as expected. With the course passing `runWorth` through at 3, I expected about 15 raises,
  and it was 10.4. The current build (T4 r4) is not the build WHY.md measured.

## Data shapes, and what was set aside

- `PlayerCause`, `LiftTable`: pushed first, alone, for builder B (93efc19c3). `WatchRead` and `TurnsRead` gained
  `chance` later (195dc59be). `HeadlineRead` gained an optional `stalled`.
- `GrowthUse` / `GrowthRead`: counts by the action key's first word, so a person's run log is read without a replay
  and any game's acts count the same.
- Set aside:
  - The chassis widening through orders by itself. It cannot read a payload's parts.
  - A beam that keeps the best payload holding each card. It finds pairs only from the placement the tie kept.
  - Judging growth per fight. A person's log names no fight without a replay.
  - Re-sampling chance plans with a shared salt. It would change T2's own sampling and move Her Mark's trace.

## Each ask, in one sentence

- **WHY ask 1, player change:** the contract gives the growth to the module, `grow` adds each card in every place,
  and `search.one-order` fails a module that grows in one order.
- **WHY ask 1, check:** `readRunsCause` / `readFightsCause` / `pnpm sim:cause` read the arm again with a player five
  times as wide, and fail on more than 2% of turns beaten by more than 1 HP or on a headline whose interval excludes 0.
- **WHY ask 2:** `pnpm sim:growth` fails a measuring player that wins less than a person's recorded runs or uses under
  half their growth, and `Tuning.runWorth` is how a game names the run's resource's price to every player.
- **WHY ask 5 (the player):** `--draft lift:TABLE` takes only what a census's table says lifts the deck it has, and
  `--draft random[:P]` takes at random.
- **WHY ask 10:** a run cut off inside a fight in which the player lost no health in its last ten turns is `stalled`,
  counted apart from wins and losses.
- **WHY ask 11:** a card named with no tier starts at the game's found tier, in core, so every `--card` arm and the
  lab's reward cards play at the tier a player meets them.
- **HQ not-built 1:** each reward card's work is read in the starter with one copy added and judged on the starter's
  line.
- **HQ not-built 3:** `loseHp` names its source on the `hp` event, and the strength measure credits it to the card.
- **delve T3-greedy-turn:** greedy grows the row at a beam of 1, so it is weaker than the search on a one-payload turn.
- **beast T4-leaf-statuses:** the leaf reads a missing status as 0 stacks, so a table without the classic four needs
  no dummy entries.

## What the checker must merge or change in another builder's files

- `harness/checks/mechanic/contract.check.ts`: add `growthOrderFaults(game)` from `packages/sim/src/grow-order.ts` to
  the contract's faults, so T4's gate fails a module that grows in one order. It takes about a second on delve.
- `harness/stop/balance.ts` `walkStep` (builder C's), the `hp` branch: credit a loss whose `by` names a card or relic
  to it before `"Bleeding"`:
  `const by = x["by"] as { readonly src: string; readonly card?: number; readonly relic?: string } | undefined;`
  `const named = by?.card !== undefined ? cardName(by.card) : by?.src === "relic" ? (relics[by.relic ?? ""]?.name ?? null) : null;`
  `if (unit.unit === "enemy" && delta < 0) onDamage(named ?? (x["cause"] === "bleeding" ? "Bleeding" : cur), -delta);`
- `harness/checks/bold/far-stronger.check.ts`: a `workFails` row with `reward: true` is a reward card added to the
  starter. Its message should say so, not "the starter carries it into every deck".
- Builder B's check of the player-cause reading binds LN86 and LN90. This unit holds no check of its own and touched
  no ledger row.
- `packages/discover/src/harvest.ts` (whole runs to 40,000 actions) counts a run cut off there as survived, and the
  lab's `playOut` counts a fight cut off at 4,000 actions as lost. Both should count a stall apart, with core's
  `endAtCap` rule (sim `harness.ts`).
- Stage texts T4.md and T5.md: name `Tuning.runWorth` and `value`'s `runWorth` (X4-contract.md "The run's resource at
  the players' price"), and have T5 read `pnpm sim:growth` and `pnpm sim:cause` on its headline arm.
- `yard/package.json`: two scripts added, `sim:cause` and `sim:growth`.
- `packages/content-anchor/bin/read.ts`: a stalled run counts with the capped (one line, forced by the union).

## What moved for the first game

Nothing in its play. `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` at d0907ad6c: 101 items, 0
differ, identical. Before d0907ad6c the gate read 40 run items changed with the same results and actions: the run
digest held the run's row and the stats, which gained `growth` and `stalled`. Both are read from what the digest already
holds, so they are left out of it, and no re-recording is needed. (The vitest form of the gate timed out at 600 s
under load while it waited 30 minutes for worker slots; the command above is the same gate with no timer.)
`pnpm game --game four-dollars --workers 2` passes, 38 of 38 steps.

Each change that touches Her Mark's path leaves its play the same:

- `leafValue` searches the same seeds the same way (no `grow`).
- The greedy player's beam of 1 reaches no `grow`.
- Its starter tier is 0.
- No fight reaches 100 turns.
- No caller names a loss's source.
- Its statuses table has the classic four.

## What is not built

- The wave leaf (delve T3-wave-leaf). The leaf can still make felling the last foe a loss when a written wave comes,
  which is the cause WHY ask 10 names for the 57-Work stall. Mending it moves Her Mark's leaf, whose elites bring waves.
- The lift census itself (builder B's), so the selective drafter was not run on delve. The first-offer and random
  arms run today with `--draft`.
- The player-cause reading is not wired into the routes measure (`packages/discover/src/routes.ts`, not this unit's).
  `readFightsCause` takes its starts.
- The wide search on the first game is dear: a turn at five times the beam takes minutes a run. A gate on a game with
  plays should read with `--every`.

## What each live game must change, for its next stage

- **delve:** the course's `value` passes `runWorth` to `courseValue` (`value: (es, s, runWorth) => courseValue(es, s,
  runWorth ?? 1)`), and `content/index.ts` sets `tuning.runWorth: 3`. Then every harness player prices ore as the
  lane's strong player does, and the lane's `oreAt` wrap can go. Its `--card` and strength numbers are read again at
  the stone tier.
- **beast:** `mechanics/pen/port.ts` `loseNerve` passes the pressing card as `loseHp`'s fourth argument (`{ src:
  "card", card, attack: false }`), so the strength measure credits the press's work to its card and stops reading
  `untrusted`. The leaf no longer needs the classic Grit, Exposed and Bleeding its status table carries for it; the
  sim's damage census still reads them by name, so keep them until that census is read on the Beast.
