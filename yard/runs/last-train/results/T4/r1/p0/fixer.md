# T4 r1 p0 fixer: the verifier's findings, fixed

The lane is `yard-trunk-lanes/last-train/gameplay` at `08f31748a` (branch `yard/last-train/T4`), with this seat's work
uncommitted for the stage's end. Every path below is from that lane's root unless it names `run/`.

## Result

- `pnpm yard check --stage T4 --game last-train` on the changed tree: all ten pass (six gates, the band
  `content.card-words` at 64 faces, three advisories).
- The game's fast tests: 23 files, 379 tests (365 before). `test/game.soak.test.ts`: 11 pass in 118 s.
- Core, protocol, sim, wiki, players and discover fast tests pass (74 + 117 files), every game's fast tests pass
  (85 files), the isolated project passes (20 files). `tsc` is clean on core, protocol, sim, client, wiki, the game
  and `tsconfig.test.json`.
- Each new regression test was run against the old code (a mutation of the fix) and fails there.

## What was fixed

| Finding | Fix | Regression test |
|---|---|---|
| 1. The text game never offers a lay (LN214) | `payload.ts`: the menu lists the ends that lay nothing (`whistleEnds`), then each kind in the hand alone on each open flatcar where it can be paid. The search's seeds are unchanged in order. | `test/payload.test.ts` "lists each kind in the hand alone on each open flatcar after the ends, where it can be paid"; "offers a lay on the text game's action list, and takes two lays typed in its words" |
| 2. Dining Car's energy from the opening draw untested | Test only: a Berth couples a Dining Car; turn 1 and turn 2 each start with 1 more energy. | `test/module.test.ts` "promise 14: a coupled Dining Car gains 1 energy from the turn's opening draw, through the engine, every turn" (catches M32) |
| 3. Bellows' "the car ahead" untested | Test only: Shovel, Brace, Bellows, Stoker's Pride. Only the car behind Bellows has made Heat when it fires. | `test/acts.test.ts` "Bellows reads the car ahead of it, not the car behind" (catches M98) |
| 4. Flywheel's "this run" untested | Test only: a run, then a highball. Each Flywheel fire counts its own run's repeat fire. | `test/acts.test.ts` "a coupled Flywheel counts the repeat fires of its own run: a highball's starts again" (catches M77) |
| 5. Promise 24 half built | `runstate.ts` `offerable` and `takeOffer(sim, uid)`: the card leaves the deck (`cardRemoved`) and its price is paid (`gold`). Junk and kept cards are refused. A1's stop calls it. | `test/runstate.test.ts` "promise 24: The Offer pays the shop's price for the card left on the siding, and the card is gone for the run" |
| 6. The Town's screen states the wrong win | Core gets `Mechanic.fellToWin` (`mechFellToWin`, `EncounterView.fellToWin`). Protocol's goal line names those foes. The train names the Town: "Beat the Company Town to win the fight." | `test/port.test.ts` "names the Town, not a count of those standing, while its models stand" |
| 7. Two rear-car hits take two cars, one shown | `TurnTally.lineup`: the coupled cars as the whistle ends. `foes.ts` `flatcarNamed` reads a car named by its place from it, while that car is still coupled, else none. A second nip lands on Daisy. | `test/port.test.ts` "two Heelers nipping at the rear car take only the car bracketed; the second nip finds it gone and lands on Daisy" |
| 8. Gauge and Gloves numbers untested | `ash.check` refuses Gloves at or above the burn. Tests for the Gauge at two paints and the Gloves' softer burn. | `test/run.test.ts` "Pressure Gauge pays nothing for two paints"; `test/ash.test.ts` the Gloves example and the check at equal (catch M102, M103) |
| 9. The hook and the Reach name no car | `flatcarNamed` reads `hook` (rear car) and `pull` (hardest car last run, else the front car). The port brackets both, and the Town's shell once its models are at their most. So Armour Plate counts them. Reach's words: "pulls off your car that hit hardest last run, or your front car if none hit". | `test/port.test.ts` "the Hook Car's first move brackets the rear car, and the hook takes it"; "the Devil's Reach brackets the car that hit hardest last run, and the front car when none hit" |
| 11. Few cow puns (LN211) | Brass Bell is now Cowbell, and Ram is now Steer Into It. The keys stay. `belongs.py check` is clean. The document, `forks.json` and `players/forks.ts` follow. | (names, no defect test) |
| 12. Cut Loose is free energy on an empty train | The `uncouple` act takes an optional `then`, done only when a car came off. Cut Loose's energy moves under it: "Uncouple your rearmost car to your hand. If you do, gain 1 energy." | `test/acts.test.ts` "gives Cut Loose's energy only when a car comes off" |
| 13. The coupling's line names no card | The port's `emit` passes core's `say` with the card's name (`trainTell(ev, words, card)`), e.g. "Coal Shovel couples on flatcar 1." and "Brace is knocked loose from flatcar 2." | `test/module.test.ts` "tells a coupling by the card's name, and Drag laid by the gang"; `test/words.test.ts` "names the card a line is about where the port gives its name" |
| Integrator 5. The foes' tell lines never emitted | `foes.ts` emits `drag`, `board`, `pull` (through `leave`'s `told`), `build`, `drop` and `sendOff`. | `test/foes.test.ts` "tells each foe's word to the train as it lands: ..." |

`docs/yard/last-train/mechanic/synthesis.md` has an "As built (T4 fixer)" note on 3.7 and the two new names.

## Asks filed

- `T4-fell-to-win` (harness): name `fellToWin` on the contract page and in `mechanic.contract`. The shell names
  `EncounterView.fellToWin` where it draws a fight's goal.
- `T4-l62-probe-heat` (harness): `mechanic.contract`'s L62 probe plays only states where the defining module's counts
  stay at their start. It missed the verifier's conditional Heat write.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The menu lists each kind alone on every open flatcar, plain. Two lays, or a lay with a highball, are typed. | Only the first free flatcar; or every lay with a highball too | delve's menu lists its single lays the same way; with highballs the list doubles | `payload.ts` `whistleMenu` |
| A car named by its place is read as the foes' turn begins. A hit on a car that is gone lands on Daisy. | Read the live train, and bracket the cascade | 3.7: "An intent that names a car brackets that car". A bracket cannot know the Block the player will make. One hit plays as before. | `foes.ts` `flatcarNamed` (`placed`) |
| Boarding and `car:mine` stay read on the live train | The lineup for them too | A boarder's fallback (the nearest free car) is its own rule. The integrator built the boarder's bracket on it. | `flatcarNamed` |
| A core member `fellToWin` names the goal | A narration line under core's wrong count | L2. Core's count line stayed false with any extra line. | Remove the member and the protocol branch |
| Cut Loose's energy needs a car taken off | Cost 1, or keep the free energy for T5 | The card's words tie the energy to the uncoupling | `cards.ts` `cut_loose` |
| Coupling Rod is kept as built (finding 10). Each car fires once a run (3.3). "Activate both" is read as both swapped cars fire now. | Two extra fires | 3.3 holds, the unit's test states it, and LN217 is a loose example | `run.ts` `hadTurn` |
| Cowbell and Steer Into It | Leave the probe's names to A3 | LN211 is a line this stage carries. `belongs.py` is clean for both. | `fittings.ts`, `cards.ts` names |
| The Offer refuses junk and kept cards | Any card of the deck | Junk has no shop price, and a kept card is never removed elsewhere (the Fence) | `runstate.ts` `offerable` |
| `firedByModule` (`packages/sim/src/policy.ts`) is not changed | Count a face of only `mech` operations as fired by its module | beast and delve are mid-run, and the drafter is theirs too (the integrator's reason) | Change `policy.ts` line 349 and run beast's and delve's loops |

## Late notes

As `run/late-notes.md` stood at my last read: 39 rows, LN209 to LN225, LN275 to LN280, LN284 to LN290, LN304, LN305 and
LN307 to LN313. Each row's handling is in the result's `late_notes`.

## Open, worst first

1. The harness's drafter takes no train card (`policy.ts` `firedByModule`; the integrator's finding 1), so whole-run
   measures read near-starter decks. T5's (LN288), with beast's and delve's loops.
2. `content.counts-explained` fails on five counts (ask `T4-counts-reading`; T5's band).
3. The Company Town at 120 health is not beaten under the built rule (tuning for T5 and A4).
4. The searching player misses the hook's answer (T5's player).
5. The harness's contract page and `mechanic.contract` know neither `afterDraw` nor `fellToWin` (asks `T4-after-draw`,
   `T4-fell-to-win`). The L62 probe misses a conditional write (ask `T4-l62-probe-heat`).
6. The run's stops have no home until A1's chart (asks `T2-scene-stop`, `T2-herd-count`, `T2-trouble-mark`). Act 3
   has one plain fight of each mark (ask `T3-act3-marks`).
7. Five of the probe's 46 card and fitting names are puns. A3's pool names the game's cards.
8. A problem of the base: `pnpm game` runs close to `loop.game`'s 120 s.

## Not done

- No confirm seeds. Dev seeds only.
- The whole-game loop was not run here (the integrator's).
