# T4 r1 p0 architect: the train and the ash in text

The lane is `yard-trunk-lanes/last-train/gameplay` at `67cd867a0` (branch `yard/last-train/T4`; `pnpm yard stage where
T4 --game last-train` prints it). Every path below is from that folder's root. Nothing is committed: the integrator
commits.

The specification is `docs/yard/last-train/mechanic/synthesis.md`, as the T3 referee's findings and late notes LN284 to
LN286 amend it. The contract is `docs/yard/harness/X4-contract.md` (HR-A's `cardOp` included) and one member this seat
added to core. The simulation the document cites is in the T3 synthesis seat's scratch (`sim.mjs`): where the document
leaves a foe's number open, the pack unit takes `sim.mjs`'s and says so.

## What I wrote: the contract

| Path | What it is |
|---|---|
| `yard/packages/core/src/mechanic.ts`, `yard/packages/core/src/engine/turn.ts` | `Mechanic.hooks.afterDraw` and `runAfterDraw`: a module's member after rule 13's energy and the turn's draw, defining then risk, the risk module's under the L62 comparison. Ask `T3-run-after-draw`, built here (core is the gameplay lane's). A game whose modules state none plays as before. |
| `yard/packages/sim/test/contract/after-draw.test.ts` | Four tests on the X4 fixture: it runs after the draw (the hand it sees is 5), its energy survives rule 13, a risk module's write is stopped by L62, a game without it is unchanged. They pass, and the first three fail with the call taken out. |
| `yard/games/last-train/bible/plan.ts` | The plan as data: `mechanics: { defining: "train", risk: "ash" }`, four growth systems, four archetypes, the hub (the cab), 24 promises (`PROMISES`; promise N is index N-1), `scalesSaid` for seven counts, and the counts (acts 3, people and bosses from `bible/story.ts`, archetypes 4, routes 4, scalers 9, growth 4, promises 24, forks 12, cards 31, enemies 16, encounters 14, relics 15). |
| `yard/games/last-train/bible/forks.json` | Twelve forks (12.3's seven and LN285's six, F3 and LN285's Berth read together), 27 arms, each with its measure, direction, player and population, and a first `job`. It parses through `harness/jobs/T5.job.ts` `forksJob` and `harness/cmd/job.ts` `parseSpec` (27 chunks). Every arm also reports LN280's four numbers (LN287). |
| `yard/games/last-train/mechanics/types.ts` | Every shape the units share: a card's `mech.train` data and its acts (`Act`, one language for both faces), the tallies a card reads, a foe's and a case's data, the enemy words (`TrainEnemyEv`), the car flags, the payload's `Whistle`, the train's fight and run state, the ash's state, both tunings, `TrainPort` and `TrainCtx`, and `SCALE_COUNTS` (the words `scales` states). Each state type is held to `Json` at compile time. |
| `yard/games/last-train/mechanics/train/tuning.ts`, `mechanics/ash/tuning.ts` | Each module's numbers and switches at draft numbers, and its reader. Every fork's built arm is the default; the owner's 5 Heat a damage carries LN217's dated comment. |
| `yard/games/last-train/mechanics/train/cards.ts` | The 30 kinds and the Cinder: each chassis face is its cost and one operation, `{ op: "mech", id: "train", ev: "play", n: 0, target? }`; its Played and Coupled acts at both tiers; `OWNER_WORDS`, the owner's eight's Coupled words with a dated comment each; `cardDefOf`, `CINDER_DEF`, `CARD_DEFS`. |
| `yard/games/last-train/content/keys.ts` | The ids the pack, the modules, the forks and the tests name each other by: 30 card kinds, the Cinder, 15 fittings (the Berth in three kinds), 16 foes, 14 fights with their act, tier, trouble mark and story scene, and section 9's example. |
| `yard/games/last-train/test/helpers/fake-port.ts` | A `TrainPort` over plain arrays and a `TrainCtx` on it, with a log of every write, so the run, the whistle, the acts and the foes' rules are tested with no engine. |
| `yard/games/last-train/tsconfig.json` | Now includes `players/`. |
| Stubs with fixed signatures | `mechanics/train/{data,port,acts,run,whistle,aim,foes,payload,value,counts,words,scales,runstate,index}.ts` and `mechanics/ash/index.ts`. Each header says what the body does; each body throws "not built (T4 unit ...)". The owning unit replaces the bodies and keeps the exports. |

`tsc -p games/last-train` is clean. `pnpm game --game last-train` passes (36 steps, 99.6 s; 5,521 fast tests). `pnpm yard check --stage T4
--game last-train` fails as it must, on the two gates the build is missing for: `engine.promise-examples` (no test yet)
and `mechanic.contract` (the scaffold's `case` is still in the rules). `content.board-ways`, `content.map-made`,
`mechanic.scales`, `mechanic.scales-said` and `content.card-words` pass on the scaffold; they read the real pack after
the join.

## The shapes, in short

- **The run is after the draw, in core.** `hooks.afterDraw` is the turn point the document stands on (3.3, decision
  1): a car's draw lands in the hand about to be played and a car's energy is not set back by rule 13. In `turnStart`
  it lost both (the referee's 2.1). The train's run there: Berths (first turn), the `thirdDraw` listeners, the run, then
  the foes' settle.
- **One act language for both faces.** Every card hands itself to the train: its chassis face is a cost, a target where
  its Played face aims, and one `play` operation (HR-A's `cardOp`). Its Played acts and its Coupled acts are the same
  type (`Act`), done by one interpreter (`acts.ts`), so Heat, a spend with an else, a burn of Cinders and the train's
  own words work alike on both faces, and words and `scales` read one structure. Every draw is a train act, so the
  train counts the cards drawn this turn itself and ask `T3-drawn-this-turn` is not needed.
- **The train reads and writes the fight only through `TrainPort`.** The run, the whistle, the acts and the foes' rules
  are pure functions of `TrainCtx` (state, port, tuning, the card table). `port.ts` is the real port over core's verbs;
  `fake-port.ts` is the tests'. So the rules and the module are built side by side.
- **A coupled card stands in the exhausted pile**, named by the module's `standing`, and goes back to the deck when the
  fight ends (the chassis's piles are a fight's). Knocked loose or uncoupled, it goes to the discard pile or the hand
  and comes round again (3.2).
- **The payload** is the whistle: `"12@1,17@3"`, `"12@1:hb"`, `":hb"`, `""`. A lay costs the card's cost, never under 1;
  `grow` adds each hand card on every free flatcar (HS-a); `forecast` is the whistle run on the copy with a recording
  port, so what is shown is what happens.
- **Foes speak to the train** by `{ op: "mech", id: "train", ev, n }`: `drag`, `board:rear|front|third`, `hook`, `pull`,
  `town`; a hit on a car is a core attack flagged `car:rear|front|third|mine`, which the train's `beforeBlock` meets
  (knocked loose past Block: Daisy takes none). A foe's place and part are its `mech.train` data; a fight's trouble
  mark is its case's.
- **The ash hears and bills.** At the whistle the train emits one `highball` event a highball this turn (the hand's
  included) with the cars that ran, and one `throw` with the Cinders acts threw. The ash records; at the next start it
  burns the Cinders held, bills 2 each, and puts the owed ones on the draw pile. Its `writes` is `["ash", "piles",
  "health"]` and it is given only its own state (L62, promise 11).
- **Switches live in the content's tuning** under `content.tuning.mech.train` and `.ash`, as beast's do; a card rule a
  fork changes (Dining Car's third card, Ash Hopper's burn) is a content path into the card's data, so its words follow.

## The units

Ten units. No two share a path. Each writes only its own paths.

The contract files are nobody's to edit: `mechanics/types.ts`, `mechanics/train/tuning.ts`, `mechanics/ash/tuning.ts`,
`mechanics/train/cards.ts`, `content/keys.ts`, `bible/plan.ts`, `bible/forks.json` but its `job`, `tsconfig.json`,
`test/helpers/fake-port.ts`, and core's two files and their test. A unit that finds the contract wrong says exactly what
change it needs in its result, and works to the contract as written. The integrator makes contract changes.

Rules for every unit:

- Name each promise's example `promise N: ...` in a test title, and each deliberate break `break: ... caught by ...`.
  `engine.promise-examples` reads the text of every file in `test/`, comments included: name no promise number past 24.
- Write an example as a function of the thing it tests, so the break's test runs the same example on a planted copy and
  expects it to fail.
- Keep the tests `pnpm game` runs fast (`loop.game` in `yard/harness/targets.ts`; the loop ran 100 to 127 s here before any unit's tests).
  Anything that plays more than a handful of fights goes in a `*.soak.test.ts` file.
- Dev seeds only. Check every new player-visible word against `docs/yard/last-train/research/` (`belongs.py check`).
  No key carries a word of the title (`test/story.test.ts`).
- A test that needs a sibling's stub filled: write it now, run it once the sibling lands; if it still throws when you
  finish, leave it in and list it in `left`.
- `pnpm yard check --stage T4 --game last-train`, run in the lane, writes its verdicts outside the lane.

### Unit `fire`: the run, the acts and the whistle

Paths: `yard/games/last-train/mechanics/train/acts.ts`, `mechanics/train/run.ts`, `mechanics/train/whistle.ts`,
`test/acts.test.ts`, `test/run.test.ts`, `test/whistle.test.ts` (all under `yard/games/last-train/`).

Build the bodies to their headers. Tests on the fake port (`fake-port.ts`), with the cards of `cards.ts`:

- promise 3 (section 9's turn 1 on the fake port: Heat 2, then 12), 5 (a recorded order over a four-car train; a car's
  draw lands in the hand), 6 (a boarder planted; Drag 1 and 2), 7 (two Coupling Rods side by side end; two Double
  Shifts each fire the car before them once; under `chain: "loop"` a Double Shift behind a Double Shift adds), 8 (Heat
  across turns; a Steam Hammer with 1 Heat spends none), 9 (a highball through Drag 2 runs every car and leaves Drag
  0), 13 (Dead Man's Switch knocked loose, hooked and uncoupled, each fires every other car), and promise 14's acts:
  each of the owner's eight does on the fake port what `OWNER_WORDS` says.
- Breaks: an activated fire that activates (caught by promise 7), a highball that leaves Drag (9), a boarded car that
  fires (6), Heat reset at a turn's start (8), a hooked Dead Man's Switch that fires nothing (13), coupling fires out of
  flatcar order (3).

### Unit `foes`: the foes on the train

Paths: `mechanics/train/aim.ts`, `mechanics/train/foes.ts`, `test/foes.test.ts`, `test/aim.test.ts`.

Build the bodies to their headers. Tests on the fake port: promise 12 (a hit of 8 on the rear car at Block 8, and at
Block 7; under `carHit: "hold"` the car holds 10), 19 (the Drovers' intent hidden until hit this turn; Headlamp shows
it), 20 (the Town felled while two models stand: `settleFoes` sends them off), promise 18's train half (each planted
state has its answer: Drag and a highball, a boarder and the train's aim, a hooked card dropped when the hook car
falls), and the Town's words (promise 15: they say both ways, and no word counts down). Breaks: Daisy taking a car
hit's overflow (12), the smoke kept after a hit (19), models left when the Town falls (20), the hook's Strength kept
after its car falls (18).

### Unit `payload`: the end of the turn

Paths: `mechanics/train/payload.ts`, `test/payload.test.ts`.

Build the body to its header. Promises 1 (each card of the pack on each free flatcar; a 0-cost card takes 1; Flying
Switch's three arms), 2 (the fight before the whistle unchanged by naming a lay; an end without it couples nothing), 16
(the forecast of every payload `menu` and `grow` give on section 9's turns equals what `whistle` then fires, card and
flatcar). Breaks: a 0-cost lay that costs 0 (1), `grow` that lays only after the cards laid (caught by
`growthOrderFaults` from `packages/sim`, run on the pack in the test, and by `mechanic.contract`), a forecast that
leaves out the highball (16).

### Unit `value`: the train's worth and its counts

Paths: `mechanics/train/value.ts`, `mechanics/train/counts.ts`, `test/value.test.ts`, `test/counts.test.ts`.

Build `trainValue` to its header and `TRAIN_COUNTS` to the table in `counts.ts` (eight counts, LN286's three among
them). The value test shows behaviour, never a win rate: with `value`, the reference player (`makeBot(game, { bot: "t2"
})`) lays Coal Shovel ahead of Steam Hammer on section 9's turn 1 where it plays them without, and highballs through
Drag 2; the share of turns it lays a card over a run sits between none and all. The counts test reads and sets each
count on a fight. Breaks: a `value` that writes the state it reads (caught by `mechanic.contract`'s probe), and a
`value` of 0 (the behaviour test). Run `pnpm sim:counts` (or the counts reading `content.counts-explained` uses) once
the pack lands and correct a claim play does not show; say which.

### Unit `words`: the cards' words and what they grow with

Paths: `mechanics/train/words.ts`, `mechanics/train/scales.ts`, `test/words.test.ts`, `test/scales.test.ts`.

Build the bodies to their headers. Tests: every kind has words at both tiers within `cards.words` (read the number from
`yard/harness/targets.ts`); promise 14's words (the owner's eight's Coupled face at tier 0 contains `OWNER_WORDS`
exactly); every scaler's words say its count in `plan.scalesSaid` at both tiers and no other card's do; `trainScales`
agrees with `scalesSaid` on every kind, read as the gate reads it (`moduleData`, then the words at each tier). Breaks:
a scaler's statement dropped (caught by `scales.test` and `mechanic.scales-said`), an owner word changed (promise 14),
two cards opening with the same sentence (`page.look-alike`), a card past the word budget (`content.card-words`).

### Unit `module`: the defining module over the fight and the run

Paths: `mechanics/train/index.ts`, `mechanics/train/port.ts`, `mechanics/train/data.ts`, `mechanics/train/runstate.ts`,
`test/module.test.ts`, `test/runstate.test.ts`, `test/data.test.ts`, `test/helpers/train-fixture.ts`.

Build the bodies to their headers; `index.ts`'s header lists each member (its getters are placeholders: make `rules`
and `endTurn` plain members). `helpers/train-fixture.ts` is a small game of its own (the scaffold's chassis, the train
and the ash, two foes of its own, `KINDS`' cards), so the module's tests do not wait on the pack. Promises, through
the engine: 4 (a deck of thirteen draws as ten; the next fight starts with thirteen), 5 (a car's draw is in this
turn's hand), 17 (Heat, Cinders, Drag and the cars gone after a won fight), 21 (a Berth's card on top at the start,
coupled after the first draw, fired on turn 1; core's `initEncMech` refuses the other form, shown as a break), 22, 23
and 24 (`pickUp`, `takeBackCar` and the Hangman's close, `offerPrice`). Breaks: an `init` that moves a card out of the
draw pile (caught by core's `initEncMech`), a coupled card shuffled back into the draw (4), Heat carried into the next
fight (17), each of `trainCheck`'s faults as a planted definition.

### Unit `ash`: the risk module

Paths: `mechanics/ash/index.ts`, `test/ash.test.ts`, `test/helpers/ash-fixture.ts`.

Build `ash` to its header, with `rules`, `check`, `counts`, `observe`, `narrate` and `tell`. The fixture is the
scaffold's chassis with a stub defining module `train` whose payload names what it emits (`"hb:3"`, `"throw:1"`), as the
X4 fixture's cairn does. Promises: 10 (three cars run, three Cinders on top of the next draw; one held burns away for 2
at the next start; none after the fight), 11 (a highball every turn for ten turns, the stub's JSON before and after
each `ash` member; a planted `ash` that takes 1 Heat stopped by L62). Breaks: the ash writing the train's Heat (caught
by L62 and `mechanic.contract`'s probe), a Cinder held and never billed (10), Spark Arrestor taking the owed below 0.

### Unit `pack`: the probe pack and the whole game

Paths: `content/index.ts`, `content/foes.ts`, `content/fights.ts`, `content/fittings.ts`, `test/pack.test.ts`,
`test/game.test.ts`, `test/example.test.ts`, `test/plan.test.ts`, `test/promises.test.ts`, `test/game.soak.test.ts`.

Replace the scaffold's pack:

- **Name** `last-train-probe`; no `scaffold` export, no `scaffold_` key. **Cards** `CARD_DEFS`; `starterDeck` from
  `STARTER`; `hardJunk` a junk card of the pack's own (the hard setting's), named and worded in the game's voice.
- **Foes** (`foes.ts`): the 16 of `keys.ts`, at `sim.mjs`'s numbers where it has the foe (its `F` table: `gate`,
  `heeler`, `rustler`, `rail_gang`, `committee`, `repo_man`, `coyote`, `inspector`, `hang_engine`, `hang_hook`,
  `company_town`, `model`, `drover`, `devil`) and the nearest of them for `tie_burner` and `outrider`; each with
  `mech.train` (`at`, `smoke` on the Drovers, `role`, the Town's `town`). **The Rail Gang is section 9's**: 75 health,
  a cycle of *Lay 1 Drag and hit 6* and *Hit 9*, its hits growing by 1 each cycle through a Strength it gives itself
  after the *Hit*, so section 9 plays card for card. A ramp is a hit that grows, never a turn count (L75, promise 15);
  the races (The Yard Gate, The Rail Gang, Burning Ties) are Drag and growing hits (LN277).
- **Fights** (`fights.ts`): the 14 of `keys.ts` as cases on the lead board, each won by clearing the room, with
  `mech.train.trouble`; the Hangman's with `bringsBackCar`. Three acts, each with its cold open, a pool, a midpoint, a
  street lead and its boss; Acts 1 and 3 an elite lead (the Brand Inspector, the Drovers). `oneWay: "on"`, and every
  harder fight offered on a board beside a plain way (`content.board-ways`). No map: the chart is A1's.
- **Fittings** (`fittings.ts`): the 15 of `keys.ts` as relics with empty passives and `says` from `words.ts`
  `fittingWords`; the Berths and Long Siding rare.
- **Economy**: `maxHp` 80, `energy` 3, `draw` 5, `handCap` 10, `topTier` 1, `starterTier` 0. **Tuning**: the chassis's
  fields at their off values, `mech: { train: TRAIN_TUNING, ash: ASH_TUNING }` typed `TrainGameTuning`. **Words**: the
  hero "Daisy", health "health", foes numbered as twins, and the game's words for a fight.
- **Rules**: `{ ...rules, mechanics: { defining: train, risk: ash } }`.

Tests: `pack.test` (whole runs in the text game on both difficulties, as the scaffold's test did); `game.test` (greedy
and t2 finish fights of each of the 14; `mechanic.contract`'s faults and probe clean on the pack); `example.test`
(section 9's fight replayed card for card: promises 3, 4, 8, 9 and 10 by turn); `plan.test` (the plan's counts equal
the pack's); `promises.test` (every promise 1 to 24 named by a test in `test/`); `game.soak.test` (promise 18: each
state a foe drives the train into planted, a searching player wins from it; no fight of 40 dev seeds reaches the turn
cap; and promise 15's scan of the pack for a turn number in an intent or a rule). Breaks: a race built on a turn
count (caught by promise 15's scan), a foe whose state undoes the train every turn with no answer (promise 18 and
`fights.every-fight-ends`).

### Unit `forks`: T5's measuring job

Paths: `players/forks.ts`, `players/measures.ts`, `players/decks.ts`, `players/record.ts`, `bible/forks.json` (its
`job` only), `test/forks.test.ts`, `test/measures.test.ts` (under `yard/games/last-train/`).

`forks.ts` is the chunk command `forks.json` names: read the fork, apply the arm's `sets` (core `applyOverrides`) or
build its population (`decks.ts`: the starter, each route's deck, the Works with partners, a train-only deck, the Ash
deck and its Rivet Gun twin, the plain deck with Armour Plate and its Cowcatcher twin; a Berth after each boss for
fork plays-itself's second arm), play it with the fork's players (the reference player, the harness's drafter for whole
runs), record each turn (`record.ts`), and write `{ fork, arm, seeds, n, measures, four }`. `measures.ts` holds each
fork's measure and LN280's four numbers (`fourNumbers`) as pure functions over the records, and the strict reading of
the train that plays itself (the referee's literal reading printed beside it). Tests: the measures on made-up records;
arms that apply; a path that does not exist refused. Once the pack is whole, run one chunk at one seed for each fork,
time it, and set `job.chunkThreadSeconds` and the interval from it. Change nothing in `forks` itself; a measure or arm
that cannot be built as written goes in `left`.

### Unit `docs`: the mechanic document as built

Paths: `docs/yard/last-train/mechanic/synthesis.md`.

Change only what T4's build makes untrue, each with a short "As built (T4)" note at the head of its section, and no
number or rule: 3.3 and 6.3 (the run after the draw is core's `afterDraw`; the train counts its draws, so
`T3-drawn-this-turn` is not needed); 6.1 and 6.4 (the Berth's card on top, coupled after the first draw, LN284; a
felled Town's models sent off, LN284; every card a `play` operation and train acts); 12.2 (24 promises, promise 2
reworded); 12.3 (twelve forks, LN285); 12.5 (the Devil added: 16 foes, 14 fights); 12.6 (`scalesSaid`'s keys, "your
Heat" covering a double); section 14's decisions 9 and 10 stand; a line for LN286's three rules.

## For the integrator

- Join in this order: words, fire, foes, payload, ash, module, value, pack, forks. Docs at any point.
- The fire and foes units call each other (`acts.ts` calls `aim.ts`; `foes.ts` calls `run.ts` `leave`); payload calls
  whistle; value and the pack need everything. Run every unit's tests at the join.
- Then `pnpm game --game last-train` and `pnpm yard check --stage T4 --game last-train`: the six gates
  (`content.board-ways`, `content.map-made`, `engine.promise-examples`, `mechanic.contract`, `mechanic.scales`,
  `mechanic.scales-said`) must pass, and the band `content.card-words`.
- A unit's request to change a contract file is yours to make.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Core gets `hooks.afterDraw`, built here for ask `T3-run-after-draw`; ask `T4-after-draw` asks the harness to name it on its contract page and in `mechanic.contract` | A stand-in run in `turnStart`, before the draw | Core is the gameplay lane's (`lanes.ts`); L2; the referee: in `turnStart` Dining Car's energy is lost to rule 13 and Salvage Crew's cards land before the hand is drawn | Remove the member and its call; run the train in `hooks.turnStart` |
| Every card is a `play` operation and train acts on both faces | Core's operations for the plain parts of a Played face | Heat, a spend with an else and a burn are the train's; one interpreter keeps both faces, words and `scales` in one structure; the train then counts every draw (no `T3-drawn-this-turn`) | Put core `damage`, `block`, `draw` in `cards.ts` `faceAt` |
| The probe pack runs on the lead board | The chart (a map) at T4 | A Pick-up and the trouble mark on the map wait on `T2-scene-stop`, `T2-herd-count`, `T2-trouble-mark`; 12.7 puts no map in T4; `content.map-made` passes a run with no map | A1 builds the chart, as planned |
| The Devil Himself and his fight are in the probe: 16 foes, 14 fights, three acts | 12.5's 15 and 13 | LN220's three bosses; LN219's every act on the train (Reach); LN286's last-run count gets a reader | Drop `devil` and `a3_devil` from `keys.ts` and the plan's counts |
| The Company Town's move is one enemy word whose words say both ways ("builds a model while fewer than 2 stand, or shells you and your rear car for N") | An intent swap kept by the module | Core has no swap a module keeps live, and the module is not called after a play, so a swapped intent would be stale until the whistle; core's forecast plays the foes' turn on a copy, so the shown hit is right | A core swap read live (an M change) |
| LN284's Berth: on top of the draw pile at the start, coupled free after the first draw, so it runs on turn 1 | Laid free at turn 1's whistle (runs from turn 2) | The form the simulation measured runs on turn 1 (13.2); `initEncMech` refuses the move out of the pile | `index.ts` `afterDraw` |
| A coupling's first fire is the card's, not a run: Drag does not stop it | Drag stops it | The document is silent; section 9 reads the same either way | `whistle.ts` step 2 |
| LN286: The Offer pays the shop's price for the card's rarity; the train is a flatcar short from The Back Car until the Hangman Express falls; a Pick-up at the cap pays 15 scrip | Draft-3's price by rarity alone; no flatcar lost; nothing at the cap | Draft-2's price; the story's harm (Buck in the back car, back over the tender at the boss's close); a plain fight's pay | `runstate.ts` `offerPrice`; `backCar: "none"`; `pickUpAtCap` |
| LN285's six forks are built with both arms; each built arm is the document's | Another default | The document decided each; T5 reads both arms | `train/tuning.ts`, or the card path in `forks.json` |
| Promise 2 reworded: a lay rides the payload, so the fight is unchanged until the whistle | "Lay, lift, compare the state" | The referee's finding 13: lifting is the screen's | `plan.ts` |
| A played Semaphore aims the train for as long as its foe stands | This turn only | The run comes before the hand, so "this turn" reaches only the whistle's fires | `cards.ts`, `acts.ts` |
| Scalded is not in the probe | Scalding Jet applies it | It needs a status behaviour and a reader the probe has no card for; A3 adds it with its cards (L27) | Add it with A3's pool |
| `scalesSaid`'s seven counts, "your Heat" covering Runaway Boiler's double | 12.6's six, the Boiler stating nothing | Doubling grows with the Heat held; a card whose words say a count states it (B5.24-scales-said) | `plan.ts`, `types.ts` `SCALE_COUNTS` |
| Six sample cards (Hot Box, Stoker's Pride, Scalding Jet, Pressure Valve, Spark Shower, Blowdown) at numbers drafted here under section 4's rules | Others of draft-2's sample | Open Platform reads the train's fullness and Patch Up a Hold the document dropped (rule 2); these fill each route | A3 writes the pool |

## Late notes

As `late-notes.md` stood at my last read, it held LN209 to LN225 and LN275 to LN290 (30 rows); none came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN209 | not mine | The session's: who builds the game. |
| LN210 | not mine | T1's and T2's: the hero and the plot are in the story. |
| LN211 | taken | The probe's fights and foes keep the story's pun names (Steer Clear, Right of Whey and the like are the chart's); new names are the units' to check against the research lists; A3's pool carries the rest. |
| LN212 | taken | Twelve forks, each with a measure and direction, and every arm reports LN280's four numbers (`forks.json`, the forks unit's `measures.ts`). |
| LN213 | taken | Heat stays between turns (promise 8); a Pick-up brings a flatcar (promise 22); the highball clears Drag (promise 9). |
| LN214 | taken | Play or lay for the same cost, at least 1 (promise 1; `payload.ts`); a coupled card stays for the fight (promise 4). |
| LN215 | taken | The run after the draw, from flatcar 1 to the last (promise 5; core `afterDraw`; `run.ts`). |
| LN216 | taken | Coal Shovel, Steam Hammer, Salvage Crew with his words (`OWNER_WORDS`, dated); section 9's fight is the pack unit's example. |
| LN217 | taken | The five with his words (`OWNER_WORDS`, dated); promise 14. |
| LN218 | taken | A coupled card is out of the draw for the fight (promise 4). |
| LN219 | taken | Drag, boarding, car hits, the hook, Reach and the Town (`TrainEnemyEv`, `CarFlag`; promises 6, 12, 18). |
| LN220 | taken | The Hangman Express, the Company Town and the Devil Himself are the probe's three bosses (`keys.ts`). |
| LN221 | not mine | T6's look. |
| LN222 | not mine | T6's and T7's: the drawn train. |
| LN223 | taken | Fork plays-itself measures the strict share by act; the Berth is the rare way to it. |
| LN224 | taken | The hand still plays (promises 1, 2), the foes change the train (LN219), and the highball is the overload; fork plays-itself's measure keeps the later turns that differ from doing nothing above three in four. |
| LN225 | not mine | The owner's verdict on the idea. |
| LN275 | not mine | T7's: Act 1's story pieces. |
| LN276 | not mine | T7's: the slice's words. |
| LN277 | taken | The races (The Yard Gate, The Rail Gang, Burning Ties) are Drag and growing hits in the pack (the pack unit); Act 3's second fight of each mark waits on `T3-act3-marks`. |
| LN278 | not mine | A4's: Act 3's pun names. |
| LN279 | not mine | T7's: the style's faults. |
| LN280 | taken | Every fork arm reports the four numbers (the forks unit's `fourNumbers`). |
| LN284 | taken | The Town's fall sends its models off (`foes.ts` `settleFoes`, promise 20); the Berth in 6.4's form, coupled after the first draw (promise 21). |
| LN285 | taken | Six forks built with both arms: car-hit, chain, flying-switch, hopper, armour-plate, town (`tuning.ts`, `forks.json`). |
| LN286 | taken | The Offer's price, the back car, a Pick-up at the cap are rules with examples (promises 22 to 24, `runstate.ts`); the hook's cards, the models built and the hardest car's damage last run are declared counts (`counts.ts`). |
| LN287 | not mine | T5's reading; T4's forks give it the arms and the four numbers. |
| LN288 | not mine | T5's: the harness's players reproduce the numbers. |
| LN289 | not mine | T5's. |
| LN290 | not mine | T7's: the fifth paint and the ten-car train in the style. |

## Done

- Read the brief, `worker.md`, the late notes, the mechanic synthesis whole, the T3 synthesis report and referee, the X4
  contract and its T4 steps, core's mechanic, turn, zones, damage, intents and content types, the plan, job and forks
  readers, the gate's checks, the story bible, the simulation's foes, and beast's T4 as a pattern.
- Added `afterDraw` to core with its test (4 pass); filed ask `T4-after-draw` to the harness.
- Wrote the plan, the forks file, the shared types, both tunings, the 30 card kinds and the Cinder, the shared ids, the
  fake port and the stubs. `tsc -p games/last-train` is clean; the forks file parses through T5's reader; the gate
  fails only on the two gates whose input the units write.
- Split the build into ten units with no shared path.

## Open, worst first

1. **The bodies are not built.** Every module member, the pack and the forks runner wait on their units; the gate
   passes only after the join.
2. **Fork hook's `run` and `with-flatcar` arms** may need ask `T3-lose-for-run` (a card lost for the run from a fight);
   the module unit says whether core's run-layer removal can be called from `run.close`.
3. **The run's stops have no home yet**: a Pick-up, The Back Car and The Offer are pure rules with examples, and the
   trouble mark is case data; the chart that shows and calls them is A1's (asks `T2-scene-stop`, `T2-herd-count`,
   `T2-trouble-mark`).
4. **The harness does not know `afterDraw`** on its contract page or in `mechanic.contract` (ask `T4-after-draw`).
5. **`pnpm game` ran 127 s at the base under load**, over `loop.game`'s 120 s, and 99.6 s with the contract: the units'
   tests must stay small (a problem of the base, one line).

## Not done

- No unit body, test or pack; no fork measured; no confirm seeds.
