# T4 r1 p0 architect: the pen and the dare in text

The lane is `yard-trunk-lanes/harness` at `a6e4a37e2` (branch `yard/beast/T4`; `pnpm yard stage where T4 --game beast`
prints it). Every path below is from that folder's root. Nothing is committed: the integrator commits.

The specification is `docs/yard/beast/mechanic/synthesis.md` (round 3), as LN36 and LN38 read it. Its executable
reference is `docs/yard/beast/mechanic/synthesis/sim.py`: where the document leaves a case open, a unit follows
`sim.py` and says so. The contract is `docs/yard/harness/X4-contract.md`, HR-A's members included; its worked example
for a game not won by killing is `yard/packages/sim/test/contract/herd.ts`.

## What I wrote: the contract

| Path | What it is |
|---|---|
| `yard/games/beast/bible/plan.ts` | The plan as data: `mechanics: { defining: "pen", risk: "dare" }`, four growth systems, three archetypes (`pot`, `days`, `hype`), the hub's three places, the 25 promises (`PROMISES`, promise N is index N-1), `scalesSaid` for the five counts, and counts (acts 3, people and bosses read from `bible/story.ts`, archetypes 3, scalers 11, growth 4, promises 25, forks 7, cards 32, enemies 8, encounters 8, relics 10). |
| `yard/games/beast/bible/forks.json` | Seven forks (section 15), 19 arms, and the job that measures them. It parses through `harness/jobs/T5.job.ts` `forksJob` and `harness/cmd/job.ts` `parseSpec` (19 chunks). |
| `yard/games/beast/mechanics/types.ts` | Every shape the units share: a thing's and a card's `mech.pen` data, the card words to the pen (`PenCardEv`) and to the dare, the enemy words, the `scales` counts, the pen's fight and run state, the press's port and signature, the trophies' press rules, the dare's state, both tunings, `BeastTuning`. Each state type is held to `Json` at compile time. |
| `yard/games/beast/mechanics/pen/tuning.ts`, `mechanics/dare/tuning.ts` | Each module's numbers and switches at draft numbers, and its reader (`penTuning(game)`, `dareTuning(game)`). The hundred carries LN7's dated comment. |
| `yard/games/beast/mechanics/pen/cards.ts` | The 32 card kinds of section 3 at round 3's numbers, each face as operations; `STARTER`; `cardDefOf(key)`, the card definition each makes (`beast_<key>`, both faces free, `mech.pen` its group, route and Loud numbers). |
| `yard/games/beast/content/keys.ts` | The ids the pack, the map and the forks name each other by: the eight things, the eight measured fights and their tiers, the ten trophies, the two statuses. |
| `yard/games/beast/tsconfig.json` | Now includes `players/`. |
| Stubs with fixed signatures | `mechanics/pen/{press,fright,hand,data,port,value,scales,words,index}.ts`, `mechanics/dare/index.ts`. Each body throws "not built (T4 unit ...)". The owning unit replaces the body and keeps the exports. |

`tsc -p games/beast` is green and `pnpm game --game beast` passes (4,346 fast tests and the rest). The gate fails as it
must: `engine.promise-examples` finds no example yet and `mechanic.contract` finds the scaffold's `case` in the rules.
`content.map-made` passes on nothing examined, since the scaffold has no map.

## The shapes, in short

- **Fright is the pen's own event** (LN36; the T3 r3 referee's finding 3). Core's damage stops at 0 health, so a
  card's scare and its Loud number are not `damage` operations. They are `{ op: "mech", id: "pen", ev: "scare" | "loud",
  n }`. The pen lowers a thing's nerve itself through core's `loseHp`, so the routes lab still reads each point as health
  lost (X4-contract HR-A), and it keeps what runs past the nerve in `PenState.past`. That count is panic (promise 24).
- **A card's act is its operations.** `aimed` (target chosen) leads every card aimed at a thing, as 11.1 decided. The
  operations that need the target (`scare`, `frightByPot`, `frightByHype`, `frightByStatuses`) carry `target: chosen`
  too, so they share the card's one target. `loud` is always last. Block and draw are core's. A dare card carries the
  pen's operations and the dare's `bet`, and each module fires its own part.
- **Nerve is the chassis's health.** A thing's nerve is its max health, and the nerve it has left is its health.
  `atZero: "stays"` keeps a thing at its nerve on the board until the press. A shut door is one
  `defeatEnemies(es, cell, "caged")`.
- **The press is one pure function** (`PressFn`): `(pen, door, port, t, r)`. It reads and writes the fight only through
  `PressPort`. The pen module gives the real port over core's verbs, and the press unit's tests give a fake room. The
  rattle, the scarecrow and Shaken are pure functions on the same port. So the press and the module are built side by
  side.
- **The door is the end-turn payload**: `"hold"` or `"shut"`. `none` is `"hold"`. `cards` is always empty, because the
  press fires no card. What 2.4 shows before the press is core's `endTurnPlan` for each payload, which now keeps
  `about` (T3-plan-about, closed).
- **Hype and Hiding are pen state**, not statuses (7.5: "counts with no behaviour of their own"; every status in core
  needs one). The probe's status table is Shaken (`dealsLess`, core's `shakenBps` 7500: a quarter softer) and Riled (a
  burst's harder hit, `hitBonus`). Jumpy, Jitters and Netted come with A3's cards that apply them.
- **The trophies** that change the press (The One with the High Ceiling, The Old Padlock, the Tally Stick) reach it as
  `PressRules`. The pen reads the rest at named points: Indoor Voice, the Biscuit Tin and the Bullhorn in its card
  words, and Mixed Bag at `run.close`. The dare's three trophies are the dare's.
- **Switches live in the content's tuning**, under `content.tuning.mech.pen` and `content.tuning.mech.dare`, as delve's
  do. The pack states every key, so a fork's arm reaches each one by path. Core's `Tuning` has no `mech` field, so
  `BeastTuning` adds it by intersection.
- **The words** are rendered from the operations through `cardOp.text` (`pen/words.ts`). A scaler's words say its count
  as `plan.scalesSaid` gives it ("by the pot", "double the days on the door", "for each Hype", "for each thing in the
  pen", "for each different kind in the pen"). An adder's words never say it ("put 5 in the pot", "chalk 7 days on the
  door while someone is behind it").

## The units

Eight units. No two share a path. Each unit writes only its own paths.

The contract files are nobody's to edit: `types.ts`, `pen/cards.ts`, the two `tuning.ts` files, `content/keys.ts`,
`bible/plan.ts`, `tsconfig.json`, and `bible/forks.json` except its `job` (the forks unit's). A unit that finds the
contract wrong says exactly what change it needs in its result, and works to the contract as written. The integrator
makes contract changes.

Rules for every unit:

- Name each promise's example `promise N: ...` in a test title, and each deliberate break `break: ... caught by ...`.
  `engine.promise-examples` reads the text of every file in `test/`, comments included: name no promise number past 25.
- Write an example as a function of the thing it tests, such as `promise6(rattle: typeof rattle)`. Then the break's test
  runs the same example on a planted copy and expects it to fail.
- Keep the tests that `pnpm game` runs fast. Its budget is `loop.game` in `targets.ts`. Anything that plays more than a
  handful of fights goes in a `*.soak.test.ts` file.
- Use dev seeds only.
- Check every new player-visible word against the research's lists (`docs/yard/beast/research/`, `belongs.py check` and
  `entries.py check`). No key may carry a word of the title (`test/story.test.ts`; LN12).
- `pnpm yard check --stage T4 --game beast` run in the lane writes its verdicts outside the lane.

### Unit 1: press, the pen's rules as pure functions

Paths:

- `yard/games/beast/mechanics/pen/press.ts`
- `yard/games/beast/mechanics/pen/fright.ts`
- `yard/games/beast/mechanics/pen/hand.ts`
- `yard/games/beast/test/press.test.ts`
- `yard/games/beast/test/hand.test.ts`
- `yard/games/beast/test/helpers/fake-room.ts`

Build the stubs' bodies to their comments, and keep their signatures. Follow 2.1 to 2.6 and `sim.py` (`press`,
`rattle`, the turn's start) where the words leave a case open.

- `fright.ts`: `frighten` lowers nerve through the port and adds the rest to `past`. `pushOf` is strain at `strainBps`,
  plus panic under `panic: "on"`, less what the thing took under `prize: "not-pushed"`. `shaken` holds at `shakenAt`.
- `press.ts`: the press in 2.4's four steps, then `rattle` (with `still`, the count-up variant's bars, and the High
  Ceiling's leak), `scarecrow`, and `shakeAll`.
  - The pot is offered nearest first. A thing it covers runs in and takes what it was short by, under `pot: "taken"`.
  - A burst follows `t.burst`. Under "half" every thing in the pen falls to half its nerve (`restoreNerve`), loses its
    panic and its share, and is riled.
  - A shut door makes one cell (`pen.cells`) with the days on its door. The Old Padlock leaves the first cell's bars.
    The Tally Stick chalks `tallyStick` days for each thing shut in.
  - A forced shut (`pen.forcedShut`) shuts whatever the payload says.
  - The Porter is never frightened. He runs into an empty pen held open with nothing else loose.
- `hand.ts`: half the deck by count, the bigger half on odd turns, never under `handLeast`. Under `"five"` it returns
  the chassis's number.

Promises, on the fake room: 3, 4, 5, 6, 7, 8, 9 (the rattle's days, and none for a turn passing or an empty pen), 22
(the sizes of 10, 11, 17, 30 and 8; with two cards that draw, more of the deck is seen in a turn than with one, which
shows L26), 24, 25, and 21's press part.

Breaks to make and show caught:

- a pot that stays whole after it brings a thing in: caught by promise 3
- a burst that leaves things at their nerve: caught by promise 4
- a Safe thing that rattles nothing: caught by promise 6
- the lock under `count-up`: caught by promise 8
- a day chalked for a turn passing, or by a rattle on an empty pen: caught by promise 9
- a hand of five from a deck of seventeen: caught by promise 22
- a thing past its nerve that pushes with its strain alone: caught by promise 24
- a thing that took the prize and pushes with its whole strain: caught by promise 25

### Unit 2: pen, the module over the fight

Paths:

- `yard/games/beast/mechanics/pen/index.ts`
- `yard/games/beast/mechanics/pen/port.ts`
- `yard/games/beast/mechanics/pen/data.ts`
- `yard/games/beast/mechanics/pen/value.ts`
- `yard/games/beast/test/pen.test.ts`
- `yard/games/beast/test/pen-check.test.ts`
- `yard/games/beast/test/value.test.ts`
- `yard/games/beast/test/helpers/pen-fixture.ts`

`index.ts` exports `pen: Mechanic` with the members its skeleton names (11.1). Fill each one:

- `rules`: one entry a rule of section 2, with its text.
- `init`: `emptyPen` with `written` from the case's enemies and written waves. The first hand holds a quiet Block card
  when the deck has one (`firstHandBlock`; promise 13). It orders the draw pile and changes no card.
- `run`: the block. `close` adds the fight's cells and pays the square of each head count by `gainGold`, doubled for a
  cell of two kinds or more under Mixed Bag. Nothing is paid for days or turns (promise 19). `carried` reads like
  "cells 9, one at a hundred days".
- `turnStart`: `rattle`, then `scarecrow`, then `shakeAll`; Indoor Voice's count back to 0.
- `turnEnd`: the press on the payload. Clear `riled` from the last turn, then run the press with the run's
  `PressRules`. Set Shaken again before the things act, so a scare played this turn softens the hit that follows it
  (promise 10).
- `cardOp.apply`, one case each of `PEN_CARD_EVS`:
  - `aimed` finds a hider. With Megaphone down it frightens the target by his Hype.
  - Fright goes through `fright.ts` `frighten`, on loose things only.
  - The Biscuit Tin doubles the first prize each fight, and the Bullhorn the first Hype.
  - Indoor Voice makes the first card each turn quiet.
  - `drawByHeld` draws through core's `drawCards`.
  - `chain` fires as things run in, at the press.
- `enemyOp`: `open` (a burst now), `cut` (n bars down), `shut` (`forcedShut`), each with its words.
- `endTurn`: `menu` lists "hold", and "shut" while anyone is in the pen or will run in. `problem` refuses anything
  else. `name` and `read` come from `words.ts` `doorName`. `search.seeds` lists both doors, with no `grow`.
- `draw`: `hand.ts` from the two piles' sizes and `es.enc.turn`.
- `intentHidden`: a hider no card has been aimed at (none under `hidden: "none"`).
- `progress`: caught over `written`. A burst never lowers it.
- `value`: as `value.ts`'s comment says. Price a cage above the full room that walks in after it (LN38).
- `port.ts`: `PressPort` over core. Riled is `hitBonus` stacks of half the thing's shown hit, rounded up, so it hits
  half again as hard. It drops at the side's end.
- `data.ts`: `parseThing`, `parseCard`, and `penCheck` as its comment lists.

The fixture (`helpers/pen-fixture.ts`) is the scaffold's chassis with `KINDS`' cards, `playedStaysOut`, `energy: 0`,
`shakenBps` 7500, and things of its own: a moth, the eyes, a hider, the Porter, and a Hall Monitor that shuts. Its risk
module is a stub that writes only itself. It does not import the pack.

Promises, through the engine: 1, 2, 10, 11 (over walks: each payload's `endTurnPlan` events equal the press's), 12,
13, 14, 15, 19, 20, 21, 23, and 9's carry (a shut door; the next pen's door starts at the same tally).

Breaks:

- a thing at zero removed as killed: caught by promise 1
- a room cleared around a held thing: caught by promise 12
- `progress` that falls at a burst: caught by promise 20 and `mechanic.contract`'s probe
- Megaphone firing on a card with no target: caught by promise 15
- a plan before the press that leaves out a runner: caught by promise 11
- a card played and shuffled back in the same turn: caught by promise 23
- pay that reads the days on a door or the turns a fight took: caught by promise 19
- each of `penCheck`'s faults as a JSON plant: an unknown event, an aimed card with no `aimed`, a power not used up, a
  core `damage` on a card, a status that lowers health

The value test shows behaviour, never a win rate. A player with `value` shuts the last door where one without it
holds (LN38), and holds a door with a moth behind it for a deck of day cards.

The turn-end tests need unit 1's files and unit 3's `doorName`. Run them once those stubs no longer throw. If they still
throw when you finish, leave the tests in, list them in `left`, and the integrator runs them.

### Unit 3: words, the pen's text and its statement of growth

Paths:

- `yard/games/beast/mechanics/pen/words.ts`
- `yard/games/beast/mechanics/pen/scales.ts`
- `yard/games/beast/test/words.test.ts`
- `yard/games/beast/test/scales.test.ts`

- `penCardOpText`: one clause for each of `PEN_CARD_EVS`. A card reads whole, such as "Frighten it 5. Loud 1." or "Put
  up 6 bars. Loud 1.". `aimed` says nothing, and `loud` 0 is never written.
- The scalers' clauses say their count in the plan's words. No adder's clause does. Indoor Voice, the Biscuit Tin and
  the Bullhorn are trophies, so no card's words name them.
- `penTell`: the lines of 11.1 ("The moth runs into the pen.", "The door shuts on two chairs and a guard.", "The pen
  bursts.", "Day forty.").
- `doorName`: "End turn: hold the door", "End turn: shut the door on two". The play control says what it does (LN24).
- `penObserve`, `penNarrate`: the bars over the push inside, the days, the pot, Hype, the powers down, and each thing's
  push and whether it runs at the press. These are what T3-pen-push asks the screen to draw.
- `scales.ts`: `penScales` as its comment says, read from the card's own operations at either face.

Tests:

- Every kind has words at both tiers.
- Every scaler's words match its count in `plan.scalesSaid` at both tiers, and no adder's do.
- `penScales` agrees with `scalesSaid` on every kind. Read it the way the gate does: `moduleData`, then the words at
  each tier.

Breaks:

- a scaler's statement dropped: caught by `scales.test` and by `mechanic.scales-said` on the pack
- an adder worded "by the pot": caught by `scales.test`

### Unit 4: dare, the risk module

Paths:

- `yard/games/beast/mechanics/dare/index.ts`
- `yard/games/beast/test/dare.test.ts`
- `yard/games/beast/test/helpers/dare-fixture.ts`

`index.ts` exports `dare: Mechanic` (5, 11.2). Fill each member its skeleton names:

- `check`: every dare card names a bet and what it pays.
- `init`: no open dares, and the run's owed forfeits due at the first turn.
- `cardOp`: `bet` opens a dare judged at the end of the next turn. Its forfeit is `forfeit` plus `step` for each dare
  already open (promise 17). Nothing refuses one. Its words are "a dare: the door shuts on two by the end of my next
  turn".
- `turnEnd(heard)`: read the heard `shut` events' head counts, judge each dare due, pay a won one (`gainGold`,
  `paysPerHead` a head, twice under Double or Nothing), and book a lost one's forfeit for the next turn's start. It runs
  on the turn end that wins the fight too.
- `turnStart`: the forfeits due land through `dealHit` on the Beast with no attacker. The Stunt Mat makes the first each
  fight free. Crowd Pleaser frightens every loose thing by 1 for each open dare, through a chassis `damage`, never the
  pen's state.
- `run.close`: the forfeits of dares lost as the room cleared are owed. `carried`: "owes a forfeit: 7".
- `value`, `observe` and `tell`: as 11.2 says.
- `rule: "two-for-cards"`: fork `dare`'s other arm, draft-1's dare.

The fixture uses `KINDS`' dare cards and a stub defining module with the id `pen`. Its payload names what it emits
(`"shut:2"`), as the X4 fixture's cairn does.

Promises: 16 (four fights: met; missed; met as the room clears; missed as it clears, whose forfeit is the next fight's
first event), 17, and 18 at module level (the stub pen's JSON before and after every dare member; a planted dare that
takes a bar is stopped by L62).

Breaks:

- a forfeit forgiven at the win: caught by promise 16
- a dare that takes a bar off the pen: caught by L62 and promise 18
- a dare card with no bet: caught by `dare.check`

### Unit 5: pack, the probe pack and the whole game

Paths:

- `yard/games/beast/content/index.ts`
- `yard/games/beast/content/things.ts`
- `yard/games/beast/content/statuses.ts`
- `yard/games/beast/content/relics.ts`
- `yard/games/beast/test/pack.test.ts`
- `yard/games/beast/test/game.test.ts`
- `yard/games/beast/test/pair.test.ts`
- `yard/games/beast/test/promises.test.ts`
- `yard/games/beast/test/game.soak.test.ts`

Replace the scaffold's pack:

- **The name** is `beast-probe`, and every key starts with `beast_`. There is no `scaffold` export.
- **Cards.** `cardDefOf` for the 32 kinds and one junk card, `hardJunk`. `starterDeck` is `STARTER`.
- **Things** (`things.ts`): the eight of `keys.ts` at `sim.py`'s `FOES`. Their nerve is `hp`, and `mech.pen` holds
  their strain and class. Their moves are the sim's hits in order.
  - The Hall Monitor's 18-hit move also shuts the door (`{ op: "mech", id: "pen", ev: "shut", n: 0 }`; story: "shutting
    doors on anyone it finds").
  - The night guard's 11-hit move also cuts 2 bars.
  - Both are this probe's additions to the sim's fights. T5 reads them.
- **Statuses** (`statuses.ts`): `shaken` (`dealsLess`, never ticks, set and cleared by the pen) and `riled` (`hitBonus`,
  `sideEnd`).
- **Relics** (`relics.ts`): the ten trophies of `TROPHY_KEYS` with their names and words from 7.3 and 5. Their
  passives are empty, because the modules read them by id.
- **Economy.** `energy: 0` and `maxHp` 70. `handCap` sits above the largest hand: a deck of 32 draws 16, plus its
  draws. `playsPerTurn` is above that too. No heal after a fight (health carries, story 6.5): the map's Rest row heals.
- **Tuning.**
  - The chassis's fields at their off values, and `spendLimit` 0.
  - `topTier` 1 and `starterTier` 0.
  - `playedStaysOut: true` and `shakenBps` 7500.
  - `mech: { pen: PEN_TUNING, dare: DARE_TUNING }`, typed `BeastTuning`.
- **Words.**
  - `hero`: "the Beast".
  - `caged`: "is shut in". `beat`: "cage".
  - `health`: "nerve" (synthesis 11).
  - `pass` and `passed` as the game says them.
  - If the Beast's own line then reads "nerve 70/70", file an ask to the harness for a hero's health word apart from a
    foe's (`T4-hero-health`).
- **Acts.** One act, travelled on the map. The cases, the flags and the map come from unit 6
  (`content/fights.ts` `CASES`, `FLAGS`; `content/map.ts` `PLAN`). The act's cold opens and its boss come from
  `keys.ts`.
- **Rules.** `{ ...rules, mechanics: { defining: pen, risk: dare } }`.

Tests:

- `pack.test`: whole runs in the text game on both difficulties, as the scaffold's test did, now through the map.
- `game.test`: greedy and t2 finish fights of each of the eight. `mechanic.contract`'s faults and probe are clean on the
  pack.
- `pair.test`: promise 18 on the real pair (a fight that takes, wins and loses dares and clears a room with one open),
  and a planted write caught.
- `promises.test`: every promise 1 to 25 is named by a test in `test/`.

These tests need units 2, 3, 4 and 6. Write them against the stubs, run them once the siblings land, or leave them in
`left` for the integrator.

### Unit 6: map, Act 1's pieces on the Site's plan

Paths:

- `yard/games/beast/content/fights.ts`
- `yard/games/beast/content/map.ts`
- `yard/games/beast/test/map.test.ts`

- `fights.ts`: Act 1's pieces of story 7.1 as cases (`CASES`) and the Hard rooms' flags (`FLAGS`).
  - Every case has no step (`beats: []`) and is won by clearing the room.
  - Each is built from the eight things. The eight measured fights are among them under `keys.ts` `fightId`: Hall
    Moths, Two Guards, The Drain, Two Chairs, The Drains, A Thousand Eyes, The Hall Monitor, the Counting Man.
  - The other pieces take things that fit their story: chairs for the coat rack, moths for the laundry.
  - The coat rack (and any piece the story says hides) carries `mech.pen.hides`.
  - Unknown rooms are plain fights of one or two small things. Their optional steps are A1's.
  - The gate's queue of six (14.1) is not this act's.
- `map.ts`: `PLAN`, 10.6's `MapRules` as written:
  - kinds, words, weights, widths and spacing;
  - `rest` and `page` under two words;
  - `passed` for the three Hard cases;
  - `caseRows` from story 7.1, and `follows` (*The Third Chair* after *Two Chairs*);
  - `scenes` from `bible/story.ts` by row;
  - Stores as a prize of one trophy;
  - and LN39's `counts: { hard: { least: 3, most: 3, ways: 2 } }`.
- `map.test`: over many dev seeds, every act's map has no fault (`mapFaults` empty), and every kind stands. A rule the
  map cannot say yet (a Rest room offering both, `T3-map-rules`) is a test named by that ask, failing on that alone.

`content.map-made` reads this map at the gate. Run the check once unit 5 wires it.

### Unit 7: forks, T5's measuring job

Paths:

- `yard/games/beast/players/forks.ts`
- `yard/games/beast/players/measures.ts`
- `yard/games/beast/players/decks.ts`
- `yard/games/beast/players/record.ts`
- `yard/games/beast/players/sizes.ts`
- `yard/games/beast/bible/forks.json` (its `job` only)
- `yard/games/beast/test/forks.test.ts`

`forks.ts` is the chunk command `forks.json` names:
`node games/beast/players/forks.ts --fork <id> --arm <name> --pool dev --from {from} --to {to} --workers {workers} --out {out}`.

It works in these steps:

1. Read `bible/forks.json`.
2. Apply the arm's `sets`. These are content paths (core `applyOverrides`). Fork `strain`'s size arms carry `size`
   instead, which `sizes.ts` applies.
3. Build the fork's population:
   - The decks come from `decks.ts`, from `docs/yard/beast/mechanic/synthesis/specs/*.json` and 7.2: the plain deck of
     seventeen, each route's, and the same at twenty-four.
   - The fights are the eight of `keys.ts`.
   - The act sizes come from `sizes.ts` (10.5): Act 2 is three times Act 1's nerve and strain with hits a quarter
     harder, and Act 3 is four times with hits half again.
   - Acts are played in order with health carried.
4. Play each with the fork's players: the reference player (`makeBot(game, { bot: "t2" })`), greedy, and the
   plays-everything player written in `decks.ts`. Record each turn (`record.ts`).
5. Compute the fork's measures (`measures.ts`, pure functions over the records).
6. Write JSON with `{ fork, arm, seeds, n, measures }`.

Tests:

- The measures on made-up records.
- Arms that apply, and a path that does not exist refused.

Once the pack is whole, run one chunk at one seed for each fork, time it, and set `job.chunkThreadSeconds` from it.
Change nothing in `forks` itself. A measure or arm that cannot be built as written goes in `left`.

### Unit 8: docs, the mechanic document as built

Paths:

- `docs/yard/beast/mechanic/synthesis.md`

Change only what T4's build makes untrue, and say each change in a short "As built (T4)" note at the head of the
section:

- **Section 11.** A scare and a Loud number are the pen's own events, and the pen keeps panic (LN36). `aimed` leads, and
  the target rides on the operations that need it. Hype and Hiding are pen state. The probe's statuses are Shaken and
  Riled. The trophies reach the press as `PressRules`. Never Seen Anything Like It reads `frightByStatuses`. The Hall
  Monitor shuts and the guard cuts.
- **Section 19.1.** The asks are answered (HR-A), so no port is needed for core's verbs. The pure press stays.
- **Section 20.** Point to `bible/plan.ts`.
- **One sentence in 2.1.** A thing at its nerve cannot be aimed at (core `aimable`), so only noise, the scarecrow, Day
  One Hundred and the chain drive it further past (see the decisions below).

Change no number and no rule.

## For the integrator

- Join in this order: press, words, pen, dare, map, pack, forks. Docs can be joined at any point.
- Units 2, 4 and 5 hold tests that pass only once their siblings land. Run them all at the join.
- Then run `pnpm game --game beast` and `pnpm yard check --stage T4 --game beast`. All five gates must pass:
  `content.map-made`, `engine.promise-examples`, `mechanic.contract`, `mechanic.scales` and `mechanic.scales-said`.
- A unit's request to change a contract file is yours to make.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A scare and a Loud number are the pen's events. The pen lowers nerve by `loseHp` and keeps the rest as panic | `damage` operations (section 11 as written); an ask for damage past 0 to reach the module | LN36 names this path; core's damage stops at 0 (the T3 r3 referee's finding 3) | File the ask and move Fright back to `damage` |
| Every aimed card leads with `aimed`, and its target-reading operations also carry `target: chosen` | `aimed` only, with the pen remembering the target between operations | Core gives each operation the card's one target, so the pen keeps no hand-off state | Drop `target` from the readers in `cards.ts` `opOf` |
| A thing at its nerve cannot be aimed at, because core's `aimable` refuses a foe at 0. Its panic grows only by noise, the scarecrow, Day One Hundred and the chain | Ask core for a way to aim at a held-at-0 foe | `atZero: "stays"` is HR-A's and says "no card can aim at it". The sim let a card aim there | Ask the harness. T5 reads the plays-everything player under it |
| Hype and Hiding are pen state. The probe's statuses are Shaken and Riled | Statuses for all eight of 7.5 | Core's statuses each need one of four behaviours. 7.5 says Hype and Hiding have none. No probe card applies Jumpy, Jitters or Netted | A3 adds them with their cards |
| Riled is `hitBonus` stacks of half the shown hit, for one turn | A core "deals more" factor | Core has `dealsLess` and `hitBonus` only | Ask the harness for a deals-more factor |
| The probe pack carries Act 1's map (10.6, LN39's counts) with the story's Act 1 pieces built from the sim's eight things | Leave the map to A1 (LN21, LN39 place it there) | Synthesis 19.1 item 4 puts it in T4. LN21 says T4 reads it in the text game. `content.map-made` gates T4 and examines nothing without it | Drop unit 6, and give the act the chassis's board |
| A better face raises a card's numbers by about two fifths. A doubler's or a power's better face is quiet | No better face, or doubled numbers | Section 6's example: a raised A Week Goes By chalks 10 | A3 writes the pool |
| A dare pays 5 prize money a head | The sim, which counts prizes and never prices them | Section 14.5. Fork `dare` reads what the money buys | `tuning.mech.dare.paysPerHead` |
| The Tally Stick leaves 3, 5 or 8 days by class | Only the guard's 5 (section 6) | The others are drafts | `tuning.mech.pen.tallyStick` |
| Head Count keeps "at most 3" | Drop the cap (the T3 r3 referee's small finding) | LN37 gives the referee's findings to T5 | `drawByHeld`'s n in `cards.ts` |
| The Hall Monitor's heaviest move shuts the door, and the night guard's second move cuts 2 bars | The sim's hits alone | The story's words. Without them `enemyOp` has no reader in content | Take them out of `things.ts` |
| Fork `strain`'s size arms carry `size`, read by `players/sizes.ts` | Content paths over every thing | Nerve is each enemy's `hp`, and the pen cannot resize a thing at a fight's start | Write the size as `sets` over each enemy |
| L26 is shown in promise 22's example (two cards that draw against one), with no promise added | A 26th promise | The synthesis's 25 promises; `stack.second-use` is not built | Add the promise and its test |
| `Words.health` is "nerve" | "health" | Synthesis 11 | The pack's words |
| The key of Hello, Everybody! is `hello`, and Everybody Back In's is `pile_in` | Keys from the names | `test/story.test.ts` refuses a title word in a key (LN12) | none needed |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN40, and no row came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. The pen cages: he is the Beast who puts things in cages. |
| LN7 | taken | The hundred is `PEN_TUNING.hundred`, with the owner's dated comment. Fork `hundred-days` stays open to stop 1. |
| LN8 | not mine | T2's. |
| LN9 | not mine | T1's. |
| LN10 | taken | The cards keep section 3's names and formats. New words are checked against the research's lists (every unit's rule). |
| LN11 | not mine | T2's. |
| LN12 | taken | (3) a fight ends only by a shut door (`atZero: "stays"`, `defeatEnemies` caged; promise 1). Keys carry no title word. (1), (2) and (4) are every unit's names rule. |
| LN13 | taken | Three routes in `plan.archetypes`. Each route's scalers are stated through `scales`, so `pnpm discover:routes` can read them at A3. |
| LN14 | taken | `pen/scales.ts`, written with the module (unit 3), and the plan's `scalesSaid`. |
| LN15 | not mine | T2's. |
| LN16 | not mine | T6's. My scratch is my seat's own folder. |
| LN17 | not mine | T6's. The door's name is the play control's words (`doorName`). |
| LN18 | not mine | T2's. |
| LN19 | not mine | T2's. |
| LN20 | not mine | The harness's. |
| LN21 | taken | Unit 6 writes the Site's plan as the content's `map`, and the text game travels it (unit 5's `pack.test`). |
| LN22 | not mine | T6's drawing. The map's kinds are shown from the act's start by the core. |
| LN23 | not mine | T6's. |
| LN24 | taken | The play control's name says what it does ("End turn: shut the door on two"). |
| LN25 | not mine | T6's. |
| LN26 | not mine | T7's. |
| LN27 | not mine | T7's. |
| LN28 | not mine | T7's. |
| LN29 | not mine | T7's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T3's round 2. |
| LN32 | not mine | T3's round 3. |
| LN33 | taken | Unit 6 writes `from: { hard: 6 }`, so Hard rooms stand from the story's row 7. |
| LN34 | not mine | T7's. |
| LN35 | not mine | Withdrawn by LN36. |
| LN36 | taken | Every scare and Loud number is the pen's own event. The pen writes a thing's health through `loseHp` and counts Fright past its nerve as panic (`PenState.past`, `fright.ts`). Promise 24's example is unit 1's. |
| LN37 | not mine | T5's. The forks job leaves those findings to T5's rounds. |
| LN38 | taken | `atZero: "stays"`, one `defeatEnemies(es, cell, "caged")` a press, cards with `mech` operations and their targets, `cardOp` on both modules, `scales`, `value` on both, the words `caged` and `beat`, `playedStaysOut`, and `scalesSaid`. A cage is priced above the full room that walks in after it (unit 2's `value`). |
| LN39 | taken | Placed at A1, and taken now because the probe pack carries the map: unit 6 writes `counts: { hard: { least: 3, most: 3, ways: 2 } }`. |
| LN40 | not mine | T7's. |

## Done

- Read the brief, `worker.md`, the late notes, the mechanic synthesis whole, the T3 r3 referee's findings, the X4
  contract with HR-A, the X4 notes, the herd fixture, core's `mechanic.ts`, the gate's checks, the plan's, the job's and
  the forks' types, delve's T4 as a pattern, and the lane's paths.
- Wrote the plan, the forks file, the shared types, both tunings, the 32 card kinds, the shared ids, and the stubs.
- Checked them: the game folder typechecks, `pnpm game --game beast` passes, and the forks file parses through T5's
  job. The gate fails only where the build is missing: no examples yet, and the scaffold's rules.
- Split the build into eight units with no shared path.

## Open, worst first

1. **The bodies are not built.** Every module member, the pack, the map and the forks runner wait on their units. The
   gate passes only after the join.
2. **A thing at its nerve cannot be aimed at** (core `aimable`), where the simulation let a card aim there. Panic's
   reach is narrower than 2.1's. T5 reads it, and it becomes an ask if it binds.
3. **`T3-map-rules` is open.** A Rest room cannot offer both rest and a page, so it is two kinds under two words. The
   least count is now LN39's `counts`.
4. **The Hall Monitor's shut and the guard's cut** change two of the sim's eight fights. T5's readings are on the
   probe pack as built, not on `sim.py`'s.
5. **Nan's opening choice** of three trophies (story 6.4) is not in the probe. It is A1's run layer.
6. **The fight's screen** draws none of the pen. That is graphics' asks `T3-pen-screen`, `T3-pen-cage` and
   `T3-pen-push`, for T7.
