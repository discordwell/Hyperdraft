# T4 r1 p0, the integrator: Pelagic's mechanic in text, joined

The architect's contract, the core asks and the thirteen units' work are now one change on the gameplay lane, in 22
checkpoint commits. The join fixed twelve faults that the units named or that the join's checks showed. Each fix has a
test that fails without it. The game's tests pass (449 of 449), the stage's gate passes (all ten checks), and the
whole-game loop passes (`pnpm game --game pelagic`, 37 steps).

## Checkpoints

One commit a unit's result, each naming its paths (`pnpm yard stage checkpoint`). No unit's result shrank a tracked
source by more than half, so no commit carries `--shrinks`.

| Commit | What |
|---|---|
| 85c0c21da | core-asks item 1: the offer weight in the reward roll (`T3-weights`, `T3-reward-weight`) |
| 75496e2c0 | core-asks item 2: settings between fights and basic cards (`T3-settings`) |
| 92296dd16 | core-asks item 3: a module's acts and settings at the Fence (`T3-button-screens`) |
| 276ea9570 | core-asks item 4: the event stop with forced ways (`T3-ways`, its smallest form) |
| c083a8046 | core-asks item 5: `aimable` is told the card being aimed |
| 9a8e07aeb | architect: the mechanic contract |
| af4b70dcf | unit-2 fall-play |
| 2bbc96846 | unit-3 fall-round |
| 84dedefd0 | unit-4 fall-hunt |
| d5b7753df | unit-5 rival |
| f44bc7224 | unit-8 ink |
| 518c67f8f | unit-6 fall-words |
| 5cb7ddc2e | unit-7 fall-value |
| 23348a712 | unit-9 fall-run |
| 040329861 | unit-10 pool |
| a84e1d5b2 | unit-11 hunts |
| a66c7351b | unit-12 pack |
| 31f11531b | unit-13 forks |
| 2cdd93860 | unit-14 docs |
| c04a83ecb | integrator join 1 |
| 7efb1dfaa | integrator join 2 |
| 1a939f8c4 | integrator join 3: the as-built doc's count of faults fixed |

The five core changes are one commit each, as LN2066 asks. Each names its gap and carries its own core test. The loop's
fast tests run every game's tests on them. Nothing under `yard/packages/sim/src` or the sim policy changed in this
stage.

## What the join fixed

Each row is a fault a unit named, or one the join's checks showed. Each has a regression test, shown failing on the old
file before the fix stood.

| Fault | Fix | Test |
|---|---|---|
| The pool's ten keepsakes are not parsed, so `mechanic.contract` fails on `fall.keepsake` | Applied the pool unit's wiring patch: the ten rule kinds in `yard/games/pelagic/mechanics/types.ts`, `KEEPSAKES_FALL`, the reading sites, the words, terms and worth; `NAMED_CARDS` is the slice | `test/pool.test.ts` (its guard removed); `test/game.test.ts` "fits the contract ..." now expects no fault at all |
| `offerWeight` and `settings` are built and not in the fall's member map | `mechanics/fall/index.ts` lists both | `test/gang.test.ts`, `test/button.test.ts` on the pack |
| The typed `read` does not read back a turn as `name` words it (`mechanic.read`) | `readNamed` in `mechanics/fall/payload.ts` reads "End turn: <orders>; ink; bite (N health); spend <cards>" | `test/payload.test.ts` "every turn the search offers, typed in its name's words with or without the fight, reads back as the same turn" |
| A kin's growth changes its health with no event, so Tier 0 does not fold (`test/game.test.ts` random and greedy) | `mechanics/fall/foes.ts` raises most health, then heals by core's `healEnemy`; the log word is `foeRecovers: "gains"` in `content/index.ts` | `test/foes.test.ts` promise 8's example: the kin's heal events are its toughness, the hunter's health is unchanged |
| The late deserter is never found: `KIT_FINDS` keys `a3-flashes`, not one of the 20 fights | Keyed on `a3-first-frozen` in `mechanics/fall/run.ts` | `test/pack.test.ts` "every fight the kit is found in is a fight of the pack" |
| A full kit stands as seven bodies, not nine | `initFall` joins `KIT_BODIES[piece]` bodies of each piece (`mechanics/fall/state.ts`) | `test/hunts.test.ts` "stands a full kit as nine bodies, ..."; `test/turn.test.ts` promise 30 on the full kit |
| A kit piece's `joins` trigger never fires, so the firefly squid dazzles nothing | `joinKit` in `mechanics/fall/cardop.ts` joins a body and fires its `joins` triggers, at the fight's start and when a waiting body joins (`turn.ts`) | the same hunts test: one ring squid is Dazzled as Carmine's fight opens, none with no squid in the kit |
| Don't get touched is never paid: `FallState` keeps no `touched` | `touched` and `hpAtHit` on `FallState`; `fallBeforeBlock` notes her health, `fallAfterHit` marks a hit that lowered it | `test/run.test.ts` "Don't get touched is paid for a fight won with no hit taking her health, and not for one a hit reached" |
| The deck foe's state rides outside `FallState`, and its hand is in no view | `RivalState` in `mechanics/types.ts`, `FallState.rival`; `FallView.rivalHand` and the narrate line "The hunter's hand: ..." | `test/rival.test.ts` "the fall's view carries the hand under F1's rival arm, and none under the built arm"; `test/observe.test.ts` |
| The Unknowns' `met` and `pending` ride outside `FallRun`, and their amounts outside `FallTuning` | `Met`, `Pending`, `FallRun.met?`/`pending?`, `FallTuning.unknown` (`mechanics/fall/tuning.ts`), read field by field | `test/gang.test.ts` (no cast left) |
| The inks count claims `costs` at turn start and `hurts` at a card; play shows `costs` at the turn's end and `hand` at the next turn's start | Claims corrected in `mechanics/ink/observe.ts` | `test/ink.test.ts` "the count's claims are the moves play shows taking it away, read as the harness reads them" |
| The fall weighs `;ink` before the Bite in the same payload is paid, so the turn's end drops the ink with no word | `inkRefused` takes the Bite's price (`mechanics/ink/bill.ts`); the fall's `problem` checks the Bite first and passes its price; `flagsOpen` reads `inkGiven` | `test/bill.test.ts` "promise 16: an ink beside a Bite is weighed after the Bite's price, ..." |

Tests the join's own changes moved, with the reason: `test/hand.test.ts` promise 3 and `test/floor.test.ts` (the given
first ink costs turn 2's draw), `test/block.test.ts` promise 10 (run on the first-ink-chosen arm, since turn 1 is
inked), `test/scales.test.ts`, `test/words.test.ts`, `test/terms.test.ts` (the 18 pool cards joined into the slice).

`docs/yard/pelagic/mechanic/as-built.md` now lists the rows the join changed and only the faults still open.

## Checks

- `npx tsc -p games/pelagic --noEmit`: clean.
- The game's tests (`vitest --project game games/pelagic/test`): 35 files, 449 tests, all pass.
- `pnpm yard check --stage T4 --game pelagic` at the join's head: ok. `content.board-ways` 847 examined,
  `content.card-words` (band) 144, `content.map-made` 1500, `engine.promise-examples` 31, `mechanic.contract` 8,
  `mechanic.scales` 71, `mechanic.scales-said` 71, `page.look-alike` 72, `research.entries-list` 0,
  `research.names-list` 4133. All pass.
- `pnpm game --game pelagic` at 7efb1dfaa (join 3 changes one line of a doc): ok in 449 s. Fast tests: 559 files,
  8370 tests pass. The story check's test timed out under load and passed when run again alone, as the loop does by
  itself. The first loop, at join 1, failed once, and no unit's work caused it. It ran while I had the old
  `mechanics/fall/state.ts` back in place to prove the kit test fails without its fix. Its other five failures were
  timeouts under load that passed alone. No unit's work breaks the loop.

## Left open

Worst first. None of these breaks the loop or the gate.

1. **F7's `lasting` arm and F9's `whisk` arm are read by no module** (`tuning.mech.fall.inkLine`,
   `tuning.mech.fall.stacking`; the forks unit). In whole runs both arms play the built arm, so T5 measures nothing on
   them. F7 needs a lasting Black Water with its words and worth. F9 needs Feather Star and Pick Through kept out of
   offers under the arm. Both are design work beyond the join.
2. **Mussel Shell does nothing.** Its "+6 most health" is worded and priced, but core has no relic rule that raises the
   run's most health (`yard/packages/core/src/ops.ts` `StaticMod`). The fix is a core change in its own commit.
3. **The text game's card head shows no cost, kind or body.** Core gives no cost without energy, and a card's words
   carry none (`mechanics/fall/words.ts`, `yard/packages/protocol/src/text.ts`).
4. **A boss's keepsake is rolled from both bosses' keepsakes,** so Broadbill can give the Scrap of Glim's Light (the
   pack unit). Draft-2 gives each boss its own.
5. **A source beyond the basic can be practised at a Rest, and nothing changes** (the pool unit). Core's practice
   skips only `basic` cards.
6. **Not built: an Unknown's way that starts a fight at once, and one that gives a tip** (asks `T3-ways` beyond its
   smallest form, and `T3-page`). The two tipped hard fights stand as plain hard stops.
7. **The contract's keys hold hyphens,** which core's ids refuse; `idOf` turns them into underscores wherever an id is
   made. It works; it is a trap for the next writer.

Catch stays flat until the trunk's ranges by tier land (LN2068a): 15, 30 and 100 a fight, the middles of 11.5's 10 to
20, 25 to 35 and 95 to 105.

## Asks

I filed none. The T3 asks the core-asks unit built in core (`T3-weights`, `T3-reward-weight`, `T3-settings`,
`T3-button-screens`, and `T3-ways` in its smallest form) are addressed to `harness`, so I left their status to that
lane. The commits above name each. The units' T4 asks stand as they filed them: `T4-terms` and `T4-terms-reading` to
words, `T4-snow-word`, `T4-settings-client` and `T4-fall-view` to graphics, and `T4-event-route`, `T4-basic-study` and
`T4-grow-orders` to harness. No ask is open to `gameplay`.

## Decisions

| What | Alternative | Evidence | To overrule |
|---|---|---|---|
| The core-asks unit's five items committed one at a time, from its snapshots of the tree after each item | One commit of the unit's final tree | LN2066 asks one commit a core change, naming its gap. The unit's first snapshot equalled the trunk's head, and its last snapshot equalled the lane | Squash commits 85c0c21da to c083a8046 |
| A kin's growth emits a heal of its toughness gain through `healEnemy`, worded "gains" | A new health cause, "grow", in core | Tier 0 needs an event. A new cause needs edits in `yard/packages/sim/src/fight-log.ts` and the client's director, and LN2066 keeps sim's source unchanged in this stage | `huntEats` in `mechanics/fall/foes.ts` |
| The late deserter is found in `a3-first-frozen` | Add `a3-flashes` as a 21st fight | `content/keys.ts` holds 20 fights; Frozen Squid is the act's frozen pack, as the story's "The Pack, Freezing" | `KIT_FINDS` in `mechanics/fall/run.ts` |
| Promise 10's example runs on the first-ink-chosen arm | Halve its expected numbers | The given first ink inks turn 1; `test/ink.test.ts` holds the halving on the same case | `uninked` in `test/block.test.ts` |
| The pool's keys stay in `content/pool.ts` and `content/keepsakes.ts`, not moved into `content/keys.ts` | Move them into `NAMED` and `KEEPSAKES` | `NAMED_CARDS` and `KEEPSAKES_FALL` already read them; moving would rewrite each unit's imports for no change in play | Move `POOL` and `POOL_KEEPSAKES` into `content/keys.ts` |
| Don't get touched fails on a hit that lowered her health; an inked hit halved to 0 does not count | Any hit that reaches her | Section 12's deed reads as health taken; the ink's halving happens in the ink, which the fall must not copy (L62) | `fallAfterHit` in `mechanics/fall/block.ts` |
| Every kit body fires its `joins` triggers, at the fight's start too | Only bodies that join later | The firefly squid's words: "When it joins, the biggest kin is Dazzled this round: the firefly squid's flash as the fight opens" | `initFall` in `mechanics/fall/state.ts` |
| The inks count's claims are what play shows | Keep the sentence's claims and change the ink | The harness's reading of greedy fixture runs: `hand` at turn start in every fight, `costs` at the turn's end when a second ink comes | `claims` in `mechanics/ink/observe.ts` |
| An ink beside a Bite is refused in the payload when the Bite leaves too little | Let the turn's end take the Bite and drop the ink | The fall's turn end pays the Bite before the ink is weighed (`mechanics/fall/round.ts`), so the ink was dropped silently | `problem` in `mechanics/fall/payload.ts` |
| F7, F9 and Mussel Shell are left open | Build them in the join | Each is new design (words, worth, offers) or a cross-game core rule, not a joining fault | Take them in the next round |

## Late notes

Read at the start, at each notes append and before finishing: 85 rows, LN2001 to LN2085. No row was added while I
worked.

| Id | Status | How |
|---|---|---|
| LN2001 | not mine | The title, placed T2. |
| LN2002 | not mine | The theme, placed T1. |
| LN2003 | taken | Sources and spells in one deck, coloured mana, a floor of followers (the architect, fall-play); joined. |
| LN2004 | taken | The pack's starter deck (`content/keys.ts` `STARTER`). |
| LN2005 | taken | Basics added and taken out between fights: `settings` wired into the fall in the join. |
| LN2006 | taken | The button on the board, the reward and the Fence (fall-run, core-asks item 3). |
| LN2007 | not mine | T1's research. |
| LN2008 | taken | Rewards lean to the deck's colours: `offerWeight` wired in the join. |
| LN2009 | not mine | Phones, placed T7. |
| LN2010 | not mine | The wiki in the game, placed T7. |
| LN2011 | taken | Every rule word is a term (`content/terms.ts`); the popouts are the words lane's (asks `T4-terms`, `T4-terms-reading`). |
| LN2012 | not mine | The wiki's tutorial, placed W1. |
| LN2013 | taken | Commons that start food in every colour (the pool unit). |
| LN2019 | not mine | The King Below's, per LN2022. |
| LN2014 | taken | Bridge cards joining the colours' lines (`line: "bridge"`). |
| LN2015 | taken | The Unknowns: ways drawn from a pool, two or three each, no card handed over (`mechanics/fall/gang.ts`). |
| LN2016 | not mine | Placed T7; the kit already shows its pieces by name. |
| LN2017 | taken | Promise 31: a lasting rule is read where it is used, never stamped as a body joins. |
| LN2020 | not mine | The King Below's, per LN2022. |
| LN2018 | not mine | The look, placed T6. |
| LN2021 | not mine | The King Below's, per LN2022. |
| LN2022 | taken | LN2019, LN2020 and LN2021 listed as not mine. |
| LN2023 | not mine | T1's mana brief. |
| LN2024 | not mine | T1's foe research. |
| LN2025 | not mine | T1's visual references. |
| LN2026 | not mine | T1's belongs list. |
| LN2027 | taken | Glow, Drift and Heat, Pelagic's own names and words; nothing of Magic's text. |
| LN2028 | taken | The maintainer's reading of LN2003, as the contract builds it. |
| LN2029 | taken | Both foes: the hunt and F1's deck foe (unit rival), behind `tuning.mech.fall.foe`. |
| LN2030 | taken | Basics added and removed freely, and the button, as core settings (core-asks item 2). |
| LN2031 | taken | The lean's weight is the tuning's (3, 2, 1), never 0 (`leanWeight`). |
| LN2032 | taken | Every rule word is a term in `content/terms.ts`; no fact only on rest. |
| LN2033 | not mine | Pictures, placed T6. |
| LN2034 | not mine | The look's comparison, placed T6. |
| LN2035 | not mine | The slice's look, placed T7. |
| LN2036 | not mine | Codex seats, placed T2. |
| LN2037 | not mine | T6's running. |
| LN2038 | not mine | The slice's stage, placed T7. |
| LN2039 | taken | The terms are GameTerms data in `content/terms.ts`; their wiki path is ask `T4-terms`. |
| LN2040 | not mine | T6's folders. |
| LN2041 | not mine | Placed T3 (colours by depth); T5's to measure. |
| LN2042 | taken | The deeds as handed on: Don't get touched now paid (join 2); the late deserter found (join 1). |
| LN2043 | taken | The Unknowns' pools by act (`unknownPool`). |
| LN2044 | not mine | Pictures with no words, placed T6. |
| LN2045 | not mine | Screen words, placed T7. |
| LN2046 | taken | Rule terms as the kit reads them, not a "terms" key in game.json (`content/terms.ts`). |
| LN2047 | not mine | T6's seats. |
| LN2048 | not mine | Frame time, placed T7. |
| LN2049 | not mine | The flat stage, placed T7. |
| LN2050 | not mine | Hues, placed G1. |
| LN2051 | not mine | Models, placed G1. |
| LN2052 | not mine | Cost marks on the card face, placed T7. |
| LN2053 | taken | The 'snow' word is the graphics lane's file: ask `T4-snow-word`. |
| LN2054 | not mine | Drift's mark, placed T7. |
| LN2055 | not mine | Browser rendering, placed T7. |
| LN2056 | not mine | T6's readings for the slice. |
| LN2057 | not mine | Placed T3. |
| LN2058 | not mine | The probes, placed T5. |
| LN2059 | not mine | Placed T3. |
| LN2060 | taken | A card says what it does in the rule's own words (fall-words); the slice's words regenerated in the join. |
| LN2061 | not mine | The slice, placed T7. |
| LN2062 | taken | The trunk's every-game rows as the synthesis took them (practice forms, the button). |
| LN2063 | taken | A pool broad in every colour: the slice of 56 with practised forms (the pool unit), joined. |
| LN2064 | not mine | The slice, placed T7. |
| LN2065 | not mine | The probes, placed T5. |
| LN2066 | taken | Five core commits, one a gap, each with its test; nothing under sim's source. |
| LN2067 | taken | `measures` on the fall (`strikesFrom: 2`). |
| LN2068 | taken | The reward weight from 1 to 1000 in core; catch flat until the trunk's ranges land. |
| LN2069 | not mine | Placed T5 (F2). |
| LN2070 | not mine | Placed T5 (F13). |
| LN2071 | not mine | Placed T5 (Carmine). |
| LN2072 | not mine | Placed T5. |
| LN2073 | taken | F13's `byRule` arm (fall-round). |
| LN2074 | not mine | Placed T5. |
| LN2075 | taken | Vent pays 4 a food (`FALL_TUNING.vent`). |
| LN2076 | not mine | Placed T5. |
| LN2077 | not mine | Placed T5. |
| LN2078 | taken | The core mechanics are mana and the fall; no count names the ink (`counts.ts`). |
| LN2079 | taken | The slice's 56 cards, not the simulation's 32 (the pool unit). |
| LN2080 | taken | Two looks beside Whisk (Feather Star, Pick Through); F9's other arm is read by no module, left open. |
| LN2081 | taken | The deck foe's ramp rides Bold (`rivalMana`). |
| LN2082 | not mine | Keepsake sizes, placed A3. |
| LN2083 | taken | The floor holds six a side (`FALL_TUNING.floor`). |
| LN2084 | taken | `docs/yard/pelagic/mechanic/as-built.md`, updated by the join. |
| LN2085 | not mine | Placed T5. |

## Done and open

Done: the units' work and the core asks are joined in 22 commits, and twelve faults are fixed with regression tests.
The game's tests, the gate and the loop pass. Open: the seven items under "Left open", for the next round. Nothing
runs on its own after this report.
