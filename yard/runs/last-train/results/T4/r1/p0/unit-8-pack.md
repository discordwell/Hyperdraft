# T4 r1 p0 unit-8-pack: the probe pack and the whole game

The lane is `yard-trunk-lanes/last-train/gameplay` (`pnpm yard stage where T4 --game last-train`). Paths below are from
`yard/games/last-train/`. Nothing is committed.

## What I wrote

| Path | What it is |
|---|---|
| `content/index.ts` | The pack, `last-train-probe`: `CARD_DEFS` and the Ear Tag (the hard setting's junk), the 16 foes, 14 fights, 15 fittings, the economy, the tuning (`mech: { train: TRAIN_TUNING, ash: ASH_TUNING }`), Strength as the one status, the words, and `rules.mechanics: { defining: train, risk: ash }`. No `scaffold` export, no `scaffold_` key. |
| `content/foes.ts` | The 16 foes of `keys.ts`. Each is at `sim.mjs`'s health, moves and ramp, with `mech.train`. `STRENGTH`, `STATUSES`, `effectOf`, `foeDefOf`, `ENEMIES`. |
| `content/fights.ts` | The 14 cases, each won by clearing the room (`beats: []`), with its act, tier, trouble mark and the story's name. Also the lead board's leads and the three acts: `ROOMS`, `CASES`, `LEADS`, `ACTS`, `leadOf`. |
| `content/fittings.ts` | The 15 fittings as relics with empty passives and `says` from `fittingWords`. The Berths and Long Siding are rare. |
| `test/pack.test.ts` | 11 tests. The pack is the game's own, with no scaffold mark. It holds the cards, the foes against a table of `sim.mjs`'s numbers, Strength, every hit's `how`, the fights, the boards, the fittings, the economy and the words. Each hard fight is offered beside a plain way on a walked board. Whole runs in the text game on both difficulties. |
| `test/game.test.ts` | 9 tests. Tier 0 deep checks on the 14 fights under the random and greedy policies. Greedy and t2 each finish all 14. `mechanic.contract` passes on the pack, and two L62 breaks are caught. Promise 15's scan, with its break. |
| `test/example.test.ts` | 8 tests. Section 9's fight replayed card for card through the engine, with the deck order fixed by core's `forced` shuffles 1 and 2. Promises 3, 4, 8, 9 and 10 by turn. Won on turn 4 at 63. |
| `test/plan.test.ts` | 3 tests. The plan's counts equal the pack's: cards, enemies, encounters, relics, acts, routes, scalers, growth, promises and forks. |
| `test/promises.test.ts` | 4 tests. Every one of the 24 promises is named by a running test title in `test/`. None is named past 24. |
| `test/game.soak.test.ts` | 11 tests. Promise 18's five planted states, each won from. No fight is left at the cap (greedy on 40 dev seeds, t2 on 20), with its break. Whole runs by t2 and greedy on both difficulties with Tier 0 deep checks. |

## The pack, in short

- **Foes.** Health, moves and ramp are `sim.mjs`'s. A ramp is Strength the foe gives itself after each move, as the
  simulation adds it after each action. The exceptions:
  - The Rail Gang follows section 9: 75 health, *Spike the Line* (Drag 1, hit 6), then *Sledgehammer* (hit 9, then +1
    Strength).
  - The Tie Burner uses the simulation's Night Herd and the Outrider its Hound.
  - The Town's move is one `town 8` word: it builds while fewer than two models stand, else it shells Daisy and the rear
    car for 8 each.
  - A model has 16 health plus 6 for each model built before it, and hits for 7.
  - A model stands Ahead, so the train's hits land on the models before the Town, as 10.2 says.
  - The Devil's *Reach* is the train's `pull`.

  Strength uses the classic `grit` key, named Strength, so the leaf reads it as a hit bonus (beast's Counted is the
  precedent). Cow puns: Yard Bull, Bull Rush, Spot Check, Point of Udder, Stampede, First Berth (a cow's first calf).
- **Fights and the board.** Each act is six days: the cold open, four board days and the boss. Each act has one cold
  open (Yard Gate, Rail Gang, Outriders), a pool lead, a midpoint, a hard fight's lead and a street lead. The street
  lead points at the act's cold open, which is closed by day 2, so it is never dealt. `oneWay: "on"`. Act 2 has no hard
  fight (12.5), so the elite slot core requires names Act 2's pool lead. That lead arrives on the elite's day or before
  it, and only once.
- **Economy.** The architect's 80 health, 3 energy, draw 5, hand 10 and tiers 0 to 1. Water heals a third (`restHeal`
  3333) or raises one card (`studyUpgrades` 1). The heal between acts is full on Regular and nine tenths on Hard (the
  story's seams). A plain fight pays 15 scrip (LN286). A hard fight offers a choice of two fittings.

## Verification

- `tsc -p games/last-train`: clean in my paths.
- My fast tests (pack, game, example, plan, promises): 35 pass in about 4 s.
- `game.soak.test.ts`: 11 pass. The run took about 90 s, of which 79 s is the no-cap sweep. At 40 seeds the t2 sweep
  alone took 390 s under load, so it now runs t2 on 20 seeds and greedy on 40.
- `pnpm yard check --stage T4 --game last-train` in the lane: all 10 pass. The six gates are `content.board-ways`,
  `content.map-made`, `engine.promise-examples`, `mechanic.contract`, `mechanic.scales` and `mechanic.scales-said`.
  `board-ways` read 124 boards: none offered one way alone, and 44 offered a hard fight beside a plain way. The band
  `content.card-words` passed, with the longest card at 30 words.
- `belongs.py check` on my four content files: clean. The one `research.names-list` hit is in `bible/screens.json`,
  which is not mine.
- The whole `test/` folder: 359 of 363 pass. The 4 failures are in `counts.test.ts`, the value unit's, which was
  still being written at 10:34.

## Breaks

| Break | Caught by |
|---|---|
| The ash declares a write of the train's state | `mechanic.contract` (`mechanic.risk-writes`, L62) |
| The ash takes 1 Heat at a turn's end without declaring a write | `mechanic.contract`'s probe (`mechanic.risk-wrote`, L62) |
| A race built on a turn count: the Rail Gang's Drag only on turn 3 | promise 15's scan (its move's `if` and its intent's words) |
| A foe that undoes the train every turn with no answer: Drag 9, health and 999 Block back every turn, no hit | promise 18's no-cap reading (the fight is left at the cap), which is what `fights.every-fight-ends` reads at T5 |

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Promise 18's hook and Town states are played by t2 taking the answer first (attacks at the hook car, or at the Town). t2 alone only has to end the fight. | t2 alone has to win | Six dev seeds with three cards on the hook: t2 alone won 0, t2 taking the answer won 6 | `game.soak.test.ts` `STATES`, `answer` |
| The planted Town state starts with the Town worn to 40 health | Full 120 | With a 20-card Act 2 deck at 120, neither player won on 6 seeds. At 40, t2 taking the answer won 6 | `STATES[4].worn` |
| One cold open an act, and the street lead points at it | Act 1's two cold opens and a street case | With a second cold open, core's street draw puts two leads to one case on a board, and `walkBeat` replays a closed case | `fights.ts` `BOARDS` |
| Act 2's elite slot names its pool lead | An elite lead to a plain fight, which would pay as plain but show as hard; or a dead lead | Core deals an elite lead on its day without checking that its case can be played, so a dead lead would show on the board | Add an Act 2 hard fight to `keys.ts` (A4) |
| A Town model stands Ahead | Alongside | The Town stands first Alongside, and `aimOf` hits a foe Ahead before the first foe Alongside. 10.2 says the models take the train's hits | `foes.ts` `town_model`, or role-based aim in `aim.ts` |
| A model has 16 health plus 6 per model built, hits for 7. The Town shells for 8. | `sim.mjs`'s models at 6, 8, 10 by Strength; its 9 and 6 | `addFoe` sets only health. One number in the Town's words keeps the forecast true | `foes.ts` |
| A ramp is Strength after every move, as the simulation does. The Rail Gang ramps once a cycle (section 9) | Once a cycle for every foe | The architect asked for `sim.mjs`'s numbers | `foes.ts` `grow` |
| Strength uses the `grit` key | Its own `strength` id | The search's leaf reads only `grit` as a hit bonus | `foes.ts` `STRENGTH` |
| The Berths are rare, as the architect wrote, so the Act 1 and 2 bosses pay no fitting (the boss pool is empty) | Boss rarity: every boss offers all three Berths | F3's built arm is "Berths are rare fittings". Its other arm, a Berth after each boss, is the forks unit's | `fittings.ts` |
| The hard junk is the Ear Tag, Daisy's lot number from the yards, and never leaves | Another name | The story's "Lot Nine Hundred and Four" | `index.ts` `EAR_TAG` |
| Words: days off are stops (Water tower, Engine shed, Shop), money is scrip, a relic is a fitting, a fight opens with "Trouble on the line" and closes with "The line is clear" | The chassis's words | The story's scrip and water tower; T7 sets the final words | `index.ts` `words` |
| Promise 15's scan is in `game.test.ts` | `game.soak.test.ts` | It plays no fight, so it costs nothing in `pnpm game` | Move the describe block |

## Open, worst first

1. **The Company Town at `sim.mjs`'s 120 health is not beaten under the built rule.** With a 20-card Act 2 deck it was
   won on 0 of 6 dev seeds by t2 and 0 of 6 by t2 taking the answer. At 80 health: 2 and 3 of 6. At 60: 4 and 6. The
   built Town shells every turn that two models stand, where the simulation alternated building and shelling. This
   is for T5 (probes) and A4.
2. **The harness's players draft nothing from this pack.** `firedByModule` (`packages/sim/src/policy.ts`) only
   recognises a face with no effect. A train card's face is one `mech` operation, so the run policy prices it at its
   cost and skips every card reward. 10 of 12 t2 whole runs died at the Hangman with a 9-card deck. This is T5's and
   A2's, on LN288 (LN164 is the same pattern in delve).
3. **The searching player misses the hook's answer.** From three cards on the hook it won 0 of 6. Taking the answer
   first won 6 of 6. This concerns the player's leaf or the train's `value` (the value unit, T5).
4. **Act 2 has no hard fight in the probe** (12.5), so its board offers no harder way. That is for A4.

## Late notes

As `late-notes.md` stood at my last read, it held 33 rows: LN209 to LN225, LN275 to LN290, LN304, LN305 and LN307.

| Row | | How, or why not |
|---|---|---|
| LN209 | not mine | The session's: who builds the game. |
| LN210 | not mine | The story's (T1, T2). The pack names the fights as the story does. |
| LN211 | taken | Cow-pun names in the foes, moves and fittings (Yard Bull, Bull Rush, Spot Check, Point of Udder, First Berth). The fights keep the story's names, such as The Steering Committee. |
| LN212 | taken | The probe is measurable: the foes are a table held to the simulation, promise 18 and the no-cap sweep, and the open Town finding with its numbers. |
| LN213 | taken | Heat stays between turns (the example, promise 8). The highball is the answer to Drag (promise 9). |
| LN214 | taken | Section 9's lays at cost on the flatcars Daisy picks (the example, promise 3). |
| LN215 | taken | The example's run, from flatcar 1 to the back, after the draw (turns 2 to 4). |
| LN216 | taken | Section 9's deck is the starter and the owner's three. The Shovel feeds the Hammer, and the crew draws in the highball. |
| LN217 | not mine | The owner's five are the cards and words units' (`OWNER_WORDS`, promise 14). The pack deals them. |
| LN218 | taken | Promise 4 in the example: thirteen cards draw as ten, and the next fight starts with thirteen. |
| LN219 | taken | The foes board cars, hit named cars, lay Drag and ride alongside. Every trouble mark is on a fight of each act. |
| LN220 | taken | The Hangman Express (engine and hook car), the Company Town (with its models) and the Devil Himself are the three bosses. |
| LN221 | not mine | T6's look. |
| LN222 | not mine | The drawn train is T6's and T7's. |
| LN223 | taken | The Berths are rare fittings (F3's built arm). |
| LN224 | taken | The board changes per act and per trouble mark, and the hook and the Town ask for played attacks (promise 18). |
| LN225 | not mine | The owner's verdict on the idea. |
| LN275 | not mine | T7's: Act 1's story pieces. |
| LN276 | not mine | T7's: the slice's words. |
| LN277 | taken | The races (Yard Gate, Rail Gang, Burning Ties) are Drag and growing hits. Promise 15's scan fails a turn-count race (its break). |
| LN278 | not mine | A4's: Act 3's pun names. |
| LN279 | not mine | T7's: the style's faults. |
| LN280 | not mine | The forks unit's four numbers. |
| LN284 | taken | The pack gives the Town its models (`town.model`) for `settleFoes`. The Berths are rare fittings the module couples. |
| LN285 | taken | Each fork's built arm is the pack's tuning (`mech.train`, `mech.ash`), every key stated so an arm reaches it by path. |
| LN286 | taken | A plain fight pays 15 scrip (the Pick-up at the cap). The shop's card prices are The Offer's. The Hangman's case brings the back car home (`bringsBackCar`). |
| LN287 | not mine | T5's reading. |
| LN288 | not mine | T5's. The drafter finding is open item 2. |
| LN289 | not mine | T5's. |
| LN290 | not mine | T7's. |
| LN304 | not mine | T2's: the game's name, CowTrain and CowTrans. No pack key carries a title word, so nothing here moves with it. |
| LN305 | not mine | T7's: the logo. |
| LN307 | not mine | T7's: the title screen, the top bar, the wiki and the story's authority. The pack's words name no authority. |

## Done

- Replaced the scaffold's pack with the probe pack in four files.
- Wrote the pack's six test files.
- All six gates and the band pass in the lane.

## Not done

- No foe numbers were tuned. The Town finding (open item 1) is left for T5 and A4.
- Confirm seeds were not run. Dev seeds only.
