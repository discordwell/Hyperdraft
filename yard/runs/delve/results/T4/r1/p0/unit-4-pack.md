# T4 r1 p0 unit-4-pack: the probe pack and the whole game

The lane is `yard-trunk-lanes/gameplay` (branch `yard/delve/T4`). Paths below are from that folder's root. Nothing is
committed.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/delve/content/index.ts` | The pack `delve-probe`: the twenty kinds (`cardDefOf`) and the junk card Rubble, `starterDeck` = `STARTER`, the economy, the tuning (`DelveTuning`: the chassis's fields off, `topTier` 4, `starterTier` 1, `mech.course` and `mech.noise` with every key), the statuses, the words, and `rules: { ...rules, mechanics: { defining: course, risk: noise } }`. No `scaffold` export. Every key starts with `delve_`. |
| `yard/games/delve/content/foes.ts` | The sim's seventeen foes at its numbers with its place resizes (the Fell: health x1.3, hits x1.25; the Salt and the Hall: x1.25 and x1.2; rounded as the sim rounds). Hit words are flags (`batter`, `reach`, `rime:N`). Guard is `gainBlock`, and Rise is the `rise` status. A call is `summon`. Random foes use `pick` patterns. Each foe has `mech.course.night`. |
| `yard/games/delve/content/fights.ts` | The sim's twenty fights as `delve_fight_<n>`, numbered as in the sim. Each has `mech.course.place` and `mech.noise.sends` (a wolf, an eel or a household, by place). Each has a step that never fills (`WAITS.stepless`). Fight 8 has a written wave: a third eel the cleared room brings in. Fight 20 has `litWhen` set to the colour flag. |
| `yard/games/delve/content/acts.ts` | Three acts on the chassis's board, the run layer's stand-in. Each act has its first fight as the cold open, its boss, its elite, a midpoint (fights 4, 11 and 16), the rest as pool leads, and a street lead to the cold open. |
| `yard/games/delve/content/statuses.ts` | Rise and Ravenous (`hitBonus`, never tick), then the classic four (see the decisions table). |
| `yard/games/delve/content/kit.ts` | The four pieces as run flags, `unless(piece, effect)` for Stowe's moves, and `gives(piece)` for a case's close. |
| `yard/games/delve/test/pack.test.ts` | What the pack holds, and whole runs in the text game on both difficulties. A fight's row is typed as its key (the searching player's row). |
| `yard/games/delve/test/game.test.ts` | Tier 0 deep (random and greedy) on a fight of each place and on Stowe. Greedy and t2 finish a fight of each place. Promise 10 on the pack's fights 8 and 1. `mechanic.contract` passes, and two breaks are caught. Two regressions for the core fold defect (below). |
| `yard/games/delve/test/pair.test.ts` | Promise 11 on the real pair, and a planted write caught by L62. |
| `yard/games/delve/test/kit.test.ts` | Promise 17's four examples. Dew is an `it.todo` with its reason. Each of four Hall fights gives its piece as it closes. |
| `yard/games/delve/test/promises.test.ts` | Each of promises 1 to 23 is named by a test or a todo in `test/`. A second test checks the title matcher. |
| `yard/games/delve/test/game.soak.test.ts` | Whole runs on both difficulties, 8 dev seeds each, by t2 and by greedy, with Tier 0 deep. |

## Results

- `tsc -p games/delve`: green.
- `vitest --project game games/delve/test` with every unit's files in place: 126 passed, 4 todo, 4 failed. The 4
  failures are this unit's regression tests for the core defect below.
- The gate: `mechanic.contract`'s `check.run` on the pack is `pass` with no faults, and the probe runs clean (game.test).
  I did not run `pnpm yard check`, so no verdict file was written in the lane.
- Breaks made and caught:
  - The noise declares a write of the course's state: `mechanic.contract` fails it with `mechanic.risk-writes`, L62.
  - The noise writes the course's state at run time: the gate's probe fails it with `mechanic.risk-wrote`, L62.
  - The noise thaws the course's rime as it bills: the engine stops the step with L62.
- Speed: my fast files take under 1 s. A t2 whole run takes about 50 ms.

## The defect found: core's event fold drops a game's own statuses

`packages/core/src/view.ts` `foldEvents` uses `noStatuses()` (the classic four) at `encounterStarted` (Wren) and at
`arrived` (a foe coming in). The engine uses the game's table (`Game.statuses`). On any game with its own statuses,
Tier 0's deep check fails at every fight's start after the first and at every arrival. A client that folds the events
would also show statuses the state does not hold.

- Measured over 571 steps (20 fights, 2 policies, 3 seeds): 18 mismatches, and every one is only the status keys.
- I checked the fix with a mock and then deleted the mock. With the fold given the game's table, Tier 0 deep passes on
  all 20 fights (random and greedy, 3 seeds) and on 16 whole t2 runs.
- The change, for the integrator (core is not in my paths): `foldEvents(view, events, table = CLASSIC_STATUSES)` and
  `foldEventsUntilLast`, with `noStatuses(table)` at both sites. `packages/sim/src/bot.ts` `tier0Step` passes
  `statusTableOf(game)`. The shell's and protocol's `playerView` fold callers do the same. Or `encounterStarted`
  carries the table's ids.
- The regression tests are listed in `tests`. They fail now and pass with the fix.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The status table is Rise and Ravenous, then the classic four, which delve's content does not use | Rise and Ravenous only | The sim's leaf reads `grit`, `exposed`, `shaken` and `bleeding` by key (`eval.ts` `statusValue`). Without them every leaf value is NaN | Drop the four from `statuses.ts` once the leaf reads the table (Q4a) |
| No day off (`offDutyPerAct` 0, `studyUpgrades` 0) | Keep rest, Study and the shop; or Study with 0 upgrades | The forge is the only raise (4.2). A Study of 0 still opens, and its first upgrade takes `left` below 0, so it raises without limit (`off-duty.ts`). Rest waits on bread | `economy.offDutyPerAct` |
| A quarter of 70 health healed after a fight (17, Hard 12). A boss heals all that is missing (Hard: 75%) | The scaffold's 6/3 and 0 | The sim's acts heal a quarter between fights, and each act opens at full health | `economy.healAfterCase`, `bossHealMissing` |
| `daysPerAct` 6: the cold open, four board days, the boss | 7, to play all five other fights of the Fell and the Salt | The Hall has only four other fights | `economy.daysPerAct` |
| The written wave is on fight 8: a third eel when the room is cleared (`turn: null`) | Another fight, or a twenty-first fight | The Salt's noise also sends an eel, so promise 10's two halves are one kind, reached two ways. The Fell's fights, which the forks read, are unchanged | `fights.ts` `wave` |
| The kit: warmth is Stowe's opener (his first blow, as the sim's cycle starts on it), song wraps his call, colour is fight 20's `litWhen`, and dew waits | A mend written as Block | No chassis op mends an enemy (`heal` heals the player). LN24: do not work round a gap | Add an enemy mend to core, then write Stowe's mend under `unless("dew", ...)` |
| The pieces are given by Hall fights as they close: 16 (midpoint) warmth, 17 song, 18 colour, 19 (elite) dew | The pieces set only by tests | The run layer that finds them is not built. Whole runs then reach Stowe with what they found | `fights.ts` `gives` |
| Rares (the spikes) are offered at 5% after a normal fight and 15% after an elite. A boss always offers rares | The scaffold's 0% | The sim's Salt and Hall decks carry their spike | `economy.offerOdds` |
| On Hard, elites and bosses have 10% more health (as noir does), and the elite must be followed by day 5 | The scaffold's 100% and day 6 | Day 6 is the boss | `economy.hard` |
| The sim's rime part is carried as a `rime:N` flag on the hit it comes with (Risen Stone, Ice-Cave Thing) | A rime op with no hit | X4b's rime op has not landed. The course reads flags | Use X4b's `{ op: "mech", ev: "rime" }` |
| `pack.test`'s typist types the searching player's row on a fight, and picks a listed number at random elsewhere | A random row (the scaffold's typist) | A random row loses the first fight in nearly every seed, so the board and rewards are never reached | `pack.test.ts` `rowTyped` |
| Words: `hero` is "Wren", and `fightPassed` is "Fight won" | The chassis's "Fight won by fighting through" | Every delve fight is passed by clearing the room | `content/index.ts` `words` |

## Late notes

As `late-notes.md` stood at my last read, it held 24 rows.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts on the board: the Fell, the Salt, the Noon Hall. |
| LN2 | taken | The pack plays the course's turn with no energy (`energy` 0). |
| LN3 | taken | No case asks for a kind of card. Cases carry only `place` and `litWhen`. |
| LN4 | taken | The pack holds the dig (seams by place), the built things, and the dark by place (night things, Ravenous). |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | Every name comes from the story or the sim, both already checked against the list. The new names (Rubble, the move names, "The Kept Rooms", "Two Cage-Tenders") are not on it. |
| LN8 | not mine | The story's run layer. The board is its stand-in, listed as open. |
| LN9 | not mine | T6's look. |
| LN10 | taken | A card's width is its face's cost, on both faces. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No key carries a word of the title. `test/story.test.ts` passes on the pack. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | (3) the built things are in the pack. (5) each place's dark is in its foes' `night` and in Ravenous. |
| LN15 | not mine | A style draft. |
| LN16 | not mine | T6. |
| LN17 | taken | Nothing worked round: dew waits by name, and the core fold defect is reported, not hidden. |
| LN18 | not mine | T6. |
| LN19 | taken | The pack fights by the course with the noise billed later. Its run layer is the board. |
| LN20 | taken | The starter is the sim's (`STARTER`), and so are the fights and their resizes. |
| LN21 | taken | Nothing waits on the owner. Each choice says how to overrule it. |
| LN22 | not mine | Painting is G1's and G3's. |
| LN23 | taken | Every switch is stated under `content.tuning.mech`, so each fork's arms reach it by path. |
| LN24 | taken | Built on the contract as it stands. X4b's gaps wait by name (dew's chassis gap is named in its todo). |

## Done

- Replaced the scaffold's pack with the probe pack: the twenty kinds, the seventeen foes, the twenty fights, three acts,
  the statuses, the kit, the economy and the tuning.
- Wrote the tests above. Promises 10, 11 and 17 are tested on the real pack. Every promise is named somewhere in
  `test/`. The gate passes on the pack, and three breaks are caught.
- Found the core fold defect, measured it, and checked its fix under a mock.

## Open, worst first

1. **Core's event fold drops a game's own statuses.** Tier 0 deep fails on delve: 4 fast tests in `game.test` and the
   2 t2 soak tests, until the core change above lands.
2. **No run clears the Fell.** Runs start bare (`starterTier` waits on X4b), and the reference player has no leaf value.
   t2 plays 1 to 6 fights a run (8 seeds on each difficulty).
3. **Dew waits.** No chassis operation mends an enemy.
4. **A Study of 0 upgrades still raises cards** (core `off-duty.ts`). The pack avoids it by having no day off.
5. **A call arrives one turn early.** A `summon` (Maren's watch, Stowe's household) comes in during the foes' turn. The
   sim brings a call in at the next turn's start.
6. **The board stands in for the run layer.** On a board day with no lead to follow, the board replays the cold open
   (rule 111).
