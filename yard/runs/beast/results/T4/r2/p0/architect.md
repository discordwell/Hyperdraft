# T4 r2 p0 architect: the cage in text

The lane is `yard-trunk-lanes/harness` (branch `yard/beast/T4`, at `85a381034` when I started; `pnpm yard stage where T4
--game beast` prints it). Every path below is from that folder's root. Nothing is committed: the integrator commits.

The owner sent the run back to T1 and T3 (LN187). T3's rounds 4 and 5 replaced round 3's pen with a new mechanic, the
cage. So this round is a rebuild: the pen goes, and the cage and a changed dare come in its place. Round 1's pen stays
under the tag `beast-v0.5` (LN186).

The specification is `docs/yard/beast/mechanic/synthesis.md` (round 5), read with the T3 r5 referee's G3 and T7 (rows
LN248 and LN249). Its executable reference is `docs/yard/beast/mechanic/synthesis/sim.py`. Where the document leaves a
case open, a unit follows `sim.py` and says so. The contract is `docs/yard/harness/X4-contract.md`, HR-A's members
included; its worked example for a game not won by killing is `yard/packages/sim/test/contract/herd.ts`.

## What I kept from round 1, and why

- **The layout.** The plan, the forks file, one shared types file, a cards table, the tunings, the shared ids, and
  module stubs whose units fill the bodies. It worked in round 1, and the units of this round build the same kinds of
  file.
- **The dare's frame.** Its state, its forfeit with a step, its pay in prize money, its run state of owed forfeits, and
  the word lessons from v0.5's T7 rounds (on the parked branch `yard/beast/T7`): prize money, never gold; a won dare's
  money told once, by the chassis's line; the stakes on the card before it is played; a forfeit names its unit, health.
  The owner did not fault the dare (synthesis 6).
- **The eight things, the eight fights and Act 1's map.** The new things keep round 1's keys and fights, with new
  numbers. `content/fights.ts` and `content/map.ts` still compile against the new contract.
- **The players' machinery** (`players/`): the forks runner, its records and its seat, rewritten for the cage's forks.
- **The pack's economy and words**, where they still hold.

The pen's rules, its press, its tally, its pot, its hand of half the deck, its Shaken and Riled, and its seven forks are
gone. Each was dropped on the owner's words (synthesis 22).

## What I wrote: the contract

| Path | What it is |
|---|---|
| `yard/games/beast/mechanics/types.ts` | Every shape the units share. A thing's, a card's and a case's `mech.cage` data. The cage's card words (`CageCardEv`, each one's meaning in its comment) and its enemy words. The `scales` counts. The cage's fight and run state. The turn's marks (`TurnMark`) and the dare's reader of them (`turnMarks`). The rules' port (`CagePort`), the rules' context, the dare's state, both tunings, `BeastTuning` and the fifteen trophies. Each state type is held to `Json` at compile time. |
| `yard/games/beast/mechanics/cage/tuning.ts`, `mechanics/dare/tuning.ts` | Each module's numbers and switches at draft numbers, and its reader (`cageTuning(game)`, `dareTuning(game)`). The hundred carries LN7's dated comment, as section 5 gives it. |
| `yard/games/beast/mechanics/cage/cards.ts` | The 53 card kinds of section 4 at round 5's numbers, each face as operations, and their better faces. `STARTER`; `cardDefOf(key)`, the card definition each makes (`beast_<key>`, free, `mech.cage` its group, route, role and Loud numbers; `exhaust` where used up; core's `kept` on the three kept cards). |
| `yard/games/beast/content/keys.ts` | The ids the pack, the map and the forks name each other by: the eight things and their numbers in the comment, the eight measured fights and their tiers, the trophies, and the statuses (Cornered, Starstruck, the count). |
| `yard/games/beast/bible/plan.ts` | The plan as data: `mechanics: { defining: "cage", risk: "dare" }`, four growth systems, two archetypes (`show`, `volume`), the hub's three places, the 25 promises (`PROMISES`; promise N is index N-1), `scalesSaid` for eleven counts, and the counts (acts 3, people and bosses from `bible/story.ts`, archetypes 2, scalers 21, growth 4, promises 25, forks 7, cards 53, enemies 8, encounters 25, relics 15). |
| `yard/games/beast/bible/forks.json` | Section 17's seven forks, 18 arms, each with its measure, direction, player and population, and the job that measures them. It parses through `harness/jobs/T5.job.ts` `forksJob` and `harness/cmd/job.ts` `parseSpec` (18 chunks). |
| Stubs with fixed signatures | `mechanics/cage/{rules,data,port,index,value,counts,words,scales}.ts`, `mechanics/dare/{index,judge}.ts`. Each body throws "not built (T4 unit ...)". `cageCounts()` and `DARE_COUNTS` return empty lists until built, because the module reads them as it loads. The owning unit replaces each body and keeps the exports. |
| Deleted | `mechanics/pen/**`, and the tests that only the pen had: `test/press.test.ts`, `hand.test.ts`, `pen.test.ts`, `pen-check.test.ts`, `probes-findings.test.ts`, `probes-r2.test.ts`, `probes-r3.test.ts`, `probes-r4.test.ts`, `helpers/pen-fixture.ts`. |

`npx tsc -p games/beast --noEmit` gives no error in `mechanics/`, `bible/` or `content/keys.ts`. Its errors are all in
files a unit rewrites: `content/index.ts`, `things.ts`, `statuses.ts`, `relics.ts`, `players/*` and the old tests.
The game typechecks, and `pnpm game` can pass, only after the join. Each unit runs its own test files with vitest, which
does not typecheck the rest. The gate fails until the join.

## The shapes, in short

- **Nerve is the chassis's health.** A thing's nerve is its max health; what it has left is its health. Every Fright is
  the cage's own event and lowers health through core's `loseHp` with the card as its source (LN36, LN115). What runs
  past the nerve is panic, kept in `CageState.panic`. `atZero: "stays"`. There is no `aimable` member: core's default
  then aims at no thing at 0, and every thing at 0 is in the cage.
- **A card's act is its operations, and every card ends with the cage's `loud`.** Its `n` is the card's Loud number, 0
  for a quiet card. The card's noise lands there, and then the run-in runs: every loose thing at its nerve runs in,
  with Everybody Back In's Fright, until no one else runs (2.4: "after the card that did it"). Every card carries
  `mech.cage`, so the cage words every card and every screen reads its Loud from one place. `aimed` leads every aimed
  card, and the words that need the target carry `target: chosen` too.
- **The rules are pure functions on a port.** `rules.ts` holds every card word's act (`applyCardEv`), the end of the
  turn (`endOfTurn`: shut, hold or burst), the turn's start, and the readers the module and the screen need (`short`,
  `cagePush`, `holdPrice`, `canHold`, `pickRunner`, `pickLock`, `frightOf`). They reach the fight only through
  `CagePort`. The module gives the real port (`port.ts`) and the rules' tests a fake room. So 20.1's item 2 holds:
  every promise of the cage is proved on the pure function first, the owner's soft-lock fight among them.
- **The end-turn payload is `press` or `hold`.** `press` shuts a door whose bars hold and bursts a short cage; `hold`
  is listed only when the cage is short, the door is held under the tuning, and the price leaves him alive. `none` is
  `press`. There is no `grow`: the cards are the chassis's plays, and every seed is scored.
- **The turn's marks are how the dare hears a door.** The cage appends one `TurnMark` for each door (a held door, a
  door in the middle of the turn, the door at the turn's end) and each burst, in order, before it cages anyone. The
  dare reads them through `turnMarks(es)` and writes none of them. A dare notes, as it is taken, how many marks there
  are; the first mark at that place or after it judges it. The dare judges at its turn end and in its `cleared.say`,
  which core runs before the fight closes. So a door in the middle of a turn that takes the room's last thing judges
  every dare it should (G3, LN248). Of two doors after one dare in one turn, the first judges it, and a door shut before
  the dare never does.
- **The Counting Man's count is the cage's to write** (LN249). A counting thing carries `mech.cage.counts`. At each
  turn's start the cage counts on once for each move of the turn before, a move a prize took included. Core's
  `hesitate` skips a hesitating thing's whole move, so a count operation inside the move would be skipped with it.
- **Spooked and a prize are the cage's marks**, beside Hiding, in its state and its view, not core statuses. Core's
  four behaviours hold none that only marks. The statuses table is Cornered (`hitBonus`, never ticks, sized from the
  thing's shown hit for each time it got out), Starstruck (`dealsLess` for one move) and the count (`hitBonus` under
  the Grit key, as round 1). Never Seen Anything Like It counts Cornered, Spooked, Starstruck and a prize. The screen
  draws the two marks from the view (ask `T4-cage-marks`, filed).
- **Draws a card makes are the cage's `draw`**, so the cage counts the cards a card has drawn this turn, which
  Previously On reads (L26). Core has no count of that. The put-back is core's `topdeck`.
- **A reader with a floor is two operations**: the floor, then the reader (The Unboxing: `scare` 6, then `scareByHype`
  3). Each number has one meaning, and the words can still say it as one clause.
- **Switches live in the content's tuning**, under `content.tuning.mech.cage` and `content.tuning.mech.dare`, as round
  1's did. The pack states every key, so a fork's arm reaches each one by path.
- **The words** come from `words.ts`. A scaler's words say its count as `plan.scalesSaid` gives it. No other card's
  words do. A used-up card or a power opens with a sentence of its own, so no two cards read alike (`page.look-alike`).

## The units

Ten units. No two share a path. Each unit writes only its own paths.

The contract files are nobody's to edit: `mechanics/types.ts`, `mechanics/cage/cards.ts`, the two `tuning.ts` files,
`content/keys.ts`, `bible/plan.ts`, and `bible/forks.json` except its `job` (the forks unit's). A unit that finds the
contract wrong says exactly what change it needs in its result, and works to the contract as written. The integrator
makes contract changes.

Rules for every unit:

- Name each promise's example `promise N: ...` in a test title, and each deliberate break `break: ... caught by ...`.
  `engine.promise-examples` reads the text of every file in `test/`, comments included, so name no promise past 25.
- Write an example as a function of the thing it tests, such as `promise5(endOfTurn: typeof endOfTurn)`. Then the
  break's test runs the same example on a planted copy and expects it to fail.
- Keep the tests that `pnpm game` runs fast. Its budget is `loop.game` in `targets.ts`. Anything that plays more than a
  handful of fights goes in a `*.soak.test.ts` file.
- Use dev seeds only. Sims hold the worker lock (`slots.sim-workers`).
- Check every new player-visible word against the research's lists (`docs/yard/beast/research/`: `belongs.py check`,
  `entries.py check`, `titles.py check`). No key carries a word of the title (`test/story.test.ts`; LN12).
- Write no target's number into code, a test or a report. Read it from `targets.ts` where a test needs it.
- Never replace source with a loader or a compiled shim (`exec(marshal.loads(...))`, a `.pyc` loader, a generated
  bundle). Write the code.
- `pnpm yard check --stage T4 --game beast`, run in the lane, writes its verdicts outside the lane.

### Unit 1: paths, the core paths proved first (13.4, 20.1 item 1)

Paths:

- `yard/games/beast/test/paths.test.ts`
- `yard/games/beast/test/helpers/paths-fixture.ts`

Prove each path on core with a throwaway pair of modules of your own (the shape of `herd.ts`), before the cage leans
on it. Import neither the cage nor the pack.

1. A cage in the middle of a turn: a card's `mech` operation whose `cardOp.apply` calls
   `defeatEnemies(es, uids, "caged")` removes them at once, and the fight goes on while others stand.
2. G3 (LN248): the same, taking the room's last thing. The fight is won before any turn end. The risk module's
   `cleared.say` runs first, and it reads the defining module's state as `cardOp.apply` left it (the mark appended
   before `defeatEnemies`). The risk module's `turnEnd` does not run. Both modules' `run.close` run.
3. An arrival from `enemyOp.apply` through `addEnemy`: it comes in, shows its intent, and acts a turn later.
4. A held door's price: `loseHp` on the player takes health past Block, and Block is unchanged.
5. A card `[cage draw, core topdeck, cage loud]`: after the hand choice resolves, the trailing `mech` operation runs.
6. A prize: `hesitate` skips the thing's whole move. A defining module's `turnStart` then adds `hitBonus` stacks to it,
   and its next hit carries them.

Each path that fails is an ask to the harness, filed in `run/asks.jsonl` and named in your result, with the failing
test left in. Name the tests `path N: ...`.

### Unit 2: rules, the cage as pure functions (20.1 item 2)

Paths:

- `yard/games/beast/mechanics/cage/rules.ts`
- `yard/games/beast/test/rules.test.ts`
- `yard/games/beast/test/helpers/fake-room.ts` (replace round 1's)

Build the stubs' bodies to their comments and to the meanings in `types.ts` `CageCardEv`, and keep their signatures.
Follow sections 2 and 4 and `sim.py` (`frighten`, `runIn`, `press`, `play`) where the words leave a case open.

- **Fright** lands on the nerve first through `port.loseNerve`; the rest is panic. **The noise** (`loud`): the card's
  number, twice under Louder!, twice for a card of the big noise's size under Make Some Noise!, three more for the
  first loud card each turn under The Bullhorn, none for a card of Loud 1 under Indoor Voice. It lands on everything
  not shut in, twice on a Spooked thing, and not on the cage under Earplugs. A card whose own Loud is `bigLoud` or more
  adds what it landed to the big noise. Party Popper draws a card at the first loud card each turn. Then the run-in.
- **The end of the turn** follows `endOfTurn`'s comment. Fork `left`'s arms come first. A door appends its mark before
  `port.cage`. A cell takes every bar, or what it needs under `cellBars: "needed"`, Scaffolding, or The Old Padlock's
  first door. A held door costs `holdPrice`, past Block. A burst sets each thing to `burstBps` of its nerve, its panic
  gone, Cornered once more (but for The Padded Cage's first burst each fight). Nothing runs in at the turn's end.
- **LN249's rules**, built and named in tests: A Hundred Days' cell leaves the bars standing. Slam the Door on an empty
  cage or short bars shuts nothing, leaves no mark, and only its noise lands. Last One In is the module's pick.
- **The turn's start** follows `turnStartRules`' comment, the count included.

Promises, on the fake room: 3, 4, 5, 6, 7, 8 (the stacks), 17, and 24's fixture as the owner met it (section 9: one
hall moth, 8 bars, 3 past its nerve: held; with 4 bars, "hold (take 6)" and a burst that leaves it at 4 of 8, then caged
by the next turn's Put Up Bars and one Surprise!). Also 16's Hype half: Hype never falls but by a spender.

Breaks to make and show caught:

- noise that does not reach the cage: caught by promises 2 and 4
- a cell that leaves the bars standing: caught by promise 5
- a held door that Block pays for, and a held door offered at a price that ends the run: caught by promise 6
- a burst that leaves things at their nerve: caught by promises 7 and 24
- Rattle the Bars that keeps the bars: caught by promise 17

### Unit 3: cage, the module over the engine

Paths:

- `yard/games/beast/mechanics/cage/index.ts`
- `yard/games/beast/mechanics/cage/port.ts`
- `yard/games/beast/mechanics/cage/data.ts`
- `yard/games/beast/test/cage.test.ts`
- `yard/games/beast/test/cage-check.test.ts`
- `yard/games/beast/test/cards.test.ts` (replace round 1's)
- `yard/games/beast/test/helpers/cage-fixture.ts`

`index.ts` exports `cage: Mechanic` with the members its comment names (13.1). Fill each one, wired to `rules.ts`
through `cagePort(es, card)` and `ruleCtx(es)`:

- `init`: `emptyCage` with `written` from the case's enemies and written waves, and The Biscuit Tin's Hype. The first
  hand holds a quiet Block card when the deck has one: order the draw pile and change no card (promise 13; round 1's
  `openingBlock` is in git as the shape).
- `run`: `close` on a win and on a loss (LN229). The fight's cells go to the block. On a win, prize money by the square
  of each cell's heads (`gainGold`), a cell of two classes or more doubled under Mixed Bag. Nothing is paid for days or
  turns (promise 22).
- `hooks`: `turnStart` is `turnStartRules`; `turnEnd` is `endOfTurn` on the payload.
- `cardOp.apply`: `applyCardEv`, through a port made for the card.
- `enemyOp`: `cut` (bars down by n, each event named) and `call` (core `addEnemy`, just in, noted in `s.arrived`).
  `open` and `forget` are A4's, and `check` refuses them.
- `canPlay`: by the room, never by a target (13.5, G2): A Hundred Days with the cage empty, Last One In with no thing to
  pick.
- `endTurn`: `menu` lists `press`, and `hold` when `canHold`. `problem` refuses anything else in `words.ts` `REFUSED`'s
  words. `search.seeds` is the menu.
- `intentHidden`: a hider no card has been aimed at this fight.
- `progress`: the things caged over those the fight wrote, arrivals counted. It never falls.
- `data.ts`: the parsers, `hidersIn`, `trophiesOf`, and `cageCheck` as its comment lists.

The fixture (`helpers/cage-fixture.ts`) is a chassis game with `KINDS`' cards, `playedStaysOut`, `energy: 0`,
`shakenBps` 7500, the statuses of `keys.ts`, and things of its own: a moth, a guard that cuts, a hider, a counting boss,
and a boss that calls. Its risk module is a stub that writes only itself. It does not import the pack.

`cards.test.ts`: every card kind played through the engine at both faces does what its words say, as round 1's did
(the T4 r1 verifier's findings 3 and 6).

Promises, through the engine: 1, 2, 9 (over walks: no enemy phase begins with a thing in the cage; a prize card is
gone the second time; the counting boss with a prize counts on), 10 (each payload's `endTurnPlan` events equal the
events that follow), 11, 12 (decks of 10, 17 and 24 draw five; Read Me the Rules sees six and puts one back as the next
hand's first card; no card played twice), 13, 15, 16 (Megaphone through the engine), 18 (`canPlay` and the check), 22,
23 (a burst and a call leave `progress` where it was), and 25 (the check).

Breaks:

- a thing at zero removed as killed: caught by promise 1
- a thing in the cage that keeps its place and loses its move over the things' turn (v0.5's held door): caught by
  promise 9
- a prize card that comes round again, and a boss whose count waits while he holds a prize: caught by promise 9
- a plan before the end of the turn that leaves out a runner: caught by promise 10
- a hand of half the deck, and Read Me the Rules that puts no card back: caught by promise 12
- Megaphone firing on a card with no target, and Megaphone lasting past its turn: caught by promise 16
- a pay that grows with the turns a fight took: caught by promise 22
- `progress` that falls at a burst or an arrival: caught by promise 23 and `mechanic.contract`'s probe
- each of `cageCheck`'s faults as a JSON plant: an unknown event, an aimed card with no `aimed`, a power not used up, a
  core `damage` on a card, a card that may be played on one loose thing and not another, a status that lasts two turns,
  a thing that mends its whole nerve each turn, an enemy word A4 has not built

### Unit 4: worth, the cage's value and its counts

Paths:

- `yard/games/beast/mechanics/cage/value.ts`
- `yard/games/beast/mechanics/cage/counts.ts`
- `yard/games/beast/test/value.test.ts` (replace round 1's)
- `yard/games/beast/test/counts.test.ts`

- `cageValue`, as its comment says. Price a cage above the full room that walks in after it (LN38). Only the cells'
  prize money is multiplied by `runWorth`. Show it by behaviour, never by a win rate. A player with `value` shuts the
  last door where one without it leaves the last thing loose. It holds a short door for a few health where the burst
  would cost more. It holds Hype when the deck holds a reader.
- `cageCounts()`: one `CountDef` for each of `CAGE_COUNT_IDS`, in that order, each with `read`, `set`, `says` (2.9's
  sentence, as a player would say it), `claims` (what raises it, lowers it, and each move it makes and when, in core's
  `CountMove` and `CountGate` terms) and its core mechanic (`CORE_MECHANICS`). LN232 asks for the sentence, what raises
  and lowers it, and what it does, for each count a fight shows. Test each `read` and `set` on a fixture fight, and that
  each claimed source raises it there. `content.counts-explained` and `content.count-twice` read them at T5.

### Unit 5: words, the cage's text and its statement of growth

Paths:

- `yard/games/beast/mechanics/cage/words.ts`
- `yard/games/beast/mechanics/cage/scales.ts`
- `yard/games/beast/test/words.test.ts` (replace round 1's)
- `yard/games/beast/test/scales.test.ts` (replace round 1's)

- `cageCardText` words every card at both tiers: its act, "Used up." where it is, and its Loud last, as "Loud N." or
  "Quiet.". `cageOpText` words one operation's clause.
- Every scaler's words match its count in `plan.scalesSaid` at both tiers. No other card's words match any count's.
  Watch the phrases an adder could say by accident: Slam the Door's condition and A Hundred Days' "pushes hardest" must
  not say "the push in the cage".
- Openings: the dare cards open with their dare, Scaffolding with its rule, and each power with its own sentence, so
  `page.look-alike` lists no pair. Every card at every tier fits the budget `content.card-words` reads (`cards.words`).
- `CAGE_RULES`: one entry a rule, as section 2 says it.
- `payloadName`, `REFUSED`, `cageTell`, `cageObserve`, `cageNarrate`, `carriedText`, `enemyOpText`, as their comments
  say. The play control says what it does (LN17, LN24). The view carries what `T3-cage-screen`, `T3-noise-count` and
  `T4-cage-marks` ask the screen to draw.
- `cageScales` as its comment's table says, read from the card's own operations at either face.

Tests: every kind has words at both tiers; every scaler's words match its count and no adder's do; `cageScales`
agrees with `scalesSaid` on every kind, read the way the gate reads it; no two cards open alike and differ in staying
or leaving; every card fits the budget (read from `targets.ts`).

Breaks:

- a scaler's statement dropped: caught by `scales.test` and by `mechanic.scales-said` on the pack
- an adder worded "for each Hype": caught by `scales.test`
- a dare card that opens "Put up 10 bars.": caught by the look-alike test

### Unit 6: dare, the risk module (6, 13.2, 13.3)

Paths:

- `yard/games/beast/mechanics/dare/index.ts`
- `yard/games/beast/mechanics/dare/judge.ts`
- `yard/games/beast/test/dare.test.ts` (replace round 1's)
- `yard/games/beast/test/helpers/dare-fixture.ts` (replace round 1's)

Build `judge.ts` first: `judge` and `judgeAll`, pure, by its comment. Then `index.ts`'s members, by its comment: the
bet opens a dare with `from` the marks so far; the turn end and `cleared.say` judge by `turnMarks`; a won dare pays
prize money (twice under Double or Nothing); a lost one books its forfeit for the next turn's start, or owes it at the
next fight's first turn (The Stunt Mat takes the first each fight). `dared` is the cage's word on the same card, not
the dare's. Carry the word lessons of v0.5 (`git show yard/beast/T7:yard/games/beast/mechanics/dare/index.ts`).

The fixture plays `KINDS`' dare cards with a stub defining module `cage` that keeps `marks` as the cage does and
cages mid-turn (a Slam the Door and a Hundred Days of its own). It does not import the pack.

Promise 19, its nine fights (20.2 and LN248): a dare met by a shut door; met by a held door; lost to a burst; met as
the room clears at the turn's end; missed as it clears, whose forfeit is the first thing the next fight does; met by
Slam the Door on three in the middle of a turn, where the turn's own door then shuts on one; taken after Slam the Door
in the same turn, which that door does not judge; lost to A Hundred Days' cell of one; and a door in the middle of a
turn that clears the room, one dare met by it and one lost to it, judged before the fight closes. Also: Slam the Door
on an empty cage judges nothing, and a dare open over three turns of empty cages is still open. Promise 20: three dares
in one turn raise their forfeits by the step and all stay open; a deck with one Last to Leave played behind a held room
for ten turns takes one bet. Promise 21 at module level: the stub cage's JSON before and after every dare member is
equal.

Breaks:

- a forfeit forgiven at the win: caught by promise 19
- a dare judged by a door that shut before it was taken, and a door in the middle of a turn that the dare misses: caught
  by promise 19
- a dare judged at the end of the next turn (v0.5's rule): caught by promise 19
- a dare card that is not used up: caught by promise 20 and `dare.check`
- a dare that takes a bar off the cage: caught by promise 21 and the engine's L62 comparison
- a dare card with no bet: caught by `dare.check`

### Unit 7: pack, the probe pack and the whole game

Paths:

- `yard/games/beast/content/index.ts`
- `yard/games/beast/content/things.ts`
- `yard/games/beast/content/statuses.ts`
- `yard/games/beast/content/relics.ts`
- `yard/games/beast/variants/index.ts`
- `yard/games/beast/variants/as-decided.ts`
- `yard/games/beast/variants/count-up.ts` (delete)
- `yard/games/beast/test/pack.test.ts`
- `yard/games/beast/test/game.test.ts`
- `yard/games/beast/test/pair.test.ts`
- `yard/games/beast/test/promises.test.ts`
- `yard/games/beast/test/plan.test.ts`
- `yard/games/beast/test/game.soak.test.ts`
- `yard/games/beast/test/variants.test.ts`
- `yard/games/beast/test/story.test.ts` (keep; it must still pass)

Replace the pen's pack with the cage's:

- **Cards.** `cardDefOf` for the 53 kinds and Dead Air (`hardJunk`, its `says`, LN161). `starterDeck` is `STARTER`.
- **Things** (`things.ts`): the eight of `keys.ts` at section 16.1's numbers. Nerve is `hp`; `mech.cage` holds `push`
  and `cls`. Moves are `sim.py`'s `FOES` in order; the guard's second move also cuts 2 bars (12.1, a guard's Cut the
  Bars); the Counting Man carries `counts: 1` and no count operation in his moves.
- **Statuses** (`statuses.ts`): Cornered, Starstruck and the count, as `keys.ts` says.
- **Relics** (`relics.ts`): the fifteen trophies of `TROPHY_KEYS`, with their names and words from 3.1, 3.2, 6 and 8.4.
  Their passives are empty: the modules read them by id.
- **Nan's three things** (8.4; LN125): `firstChoice: { at: "firstFight", relics: [The Biscuit Tin, Party Popper, The
  Old Padlock] }`, under `Words.opening`. This answers ask `T5-nan-take`.
- **Economy.** `energy: 0`, `maxHp` 70, the chassis's five (`tuning.draw`), `handCap` and `playsPerTurn` above any hand
  a draw makes. Health carries; the map's Rest heals.
- **Tuning.** The chassis's fields at their off values, `spendLimit` 0, `topTier` 1, `starterTier` 0, `playedStaysOut`
  true, `shakenBps` 7500, `mech: { cage: CAGE_TUNING, dare: DARE_TUNING }`, typed `BeastTuning`.
- **Words.** Round 1's that still hold, and v0.5's from the parked branch (`git show yard/beast/T7:yard/games/beast/
  content/index.ts`; LN124, with its dated comment): money "prize money", relic "trophy", outFirst "it is shut in
  first", hits "reached", statusEnds "ends". LN161's: goal "one", hardJunk. LN229's: `statusCounts` (Starstruck "none",
  Cornered and the count "adds"), `healthLost` ("nerve"), `toldBy: "hero"`, `unknownHolds`.
- **Variants.** As decided only; delete `count-up.ts`. T5 adds a variant for each fork it keeps open.
- **Rules.** `{ ...rules, mechanics: { defining: cage, risk: dare } }`.

Tests:

- `pack.test`: whole runs in the text game on both difficulties, through the map.
- `game.test`: greedy and t2 finish fights of each of the eight; `mechanic.contract`'s faults and probe are clean on the
  pack.
- `pair.test`: promise 21 on the real pair (a fight that takes, wins and loses dares and clears a room with one open),
  and a planted write caught by L62.
- `promises.test`: every promise 1 to 25 is named by a test in `test/`.
- `plan.test`: `plan.counts`' cards, enemies, encounters and relics equal the pack's.
- Promise 14: a run played to a shop offers none of the three kept cards for take-out; a deck of the kept cards alone
  frightens and cages a room of moths. Break: the shop offering one of them.
- Promise 24, in `game.soak.test`: each probe fight under a player that plays every loud card it holds, and under one
  whose deck is the three kept cards alone, ends by its own rules.

These tests need units 2 to 6 and 8. Write them against the stubs, run them once the siblings land, or leave them in
`left` for the integrator.

### Unit 8: map, Act 1's pieces on the Site's plan (12.6)

Paths:

- `yard/games/beast/content/fights.ts`
- `yard/games/beast/content/map.ts`
- `yard/games/beast/test/map.test.ts`

- `fights.ts`: the hiders' case data is `mech.cage` (`CaseData`), no longer `mech.pen`. The pieces stay as they are.
- `map.ts`: 12.6 as written. The Rest room is one kind, `{ does: "either", of: ["rest", "study"] }` (LN125), in place
  of round 1's `rest` and `page`. The Unknown kind's id and spacing are 12.6's. `post` is worded Fight. The call is
  told once, in the intro (LN119). Port the last two from the parked branch's hunks verbatim, with their dated comments
  (`git diff 1a541e848 yard/beast/T7 -- yard/games/beast/content/map.ts`), so a later merge of that branch meets the
  same lines. LN39's `counts` stays.
- `map.test`: over many dev seeds, every act's map has no fault and every kind stands.

After the join, run `content.map-made` and `content.board-ways` and keep both passing. This unit answers asks
`T7-post-word` and `T7-call-twice`.

### Unit 9: forks, T5's measuring job

Paths:

- `yard/games/beast/players/forks.ts`
- `yard/games/beast/players/measures.ts`
- `yard/games/beast/players/decks.ts`
- `yard/games/beast/players/record.ts`
- `yard/games/beast/players/sizes.ts`
- `yard/games/beast/players/slow.ts`
- `yard/games/beast/bible/forks.json` (its `job` only)
- `yard/games/beast/test/forks.test.ts`

The chunk command is the one `forks.json` names. Keep round 1's steps: read the forks file, apply an arm's `sets`
(core `applyOverrides`, refusing a path that does not exist), build the fork's population, play it with the fork's
players, record each turn, compute the fork's measure, write `{ fork, arm, seeds, n, measures }`.

- `decks.ts`: the starter; the seven plain decks of seventeen (`sim.py` `PLAIN7`: mix, draw, fright, bars, cover,
  scares, aimed); the two routes' decks (8.0: the starter, a Read Me the Rules, two Take Covers, the route's two readers
  and two makers); each route's readers alone and makers alone; `draw3`; the same at twenty-four (16.1).
- `sizes.ts`: 12.5's table: rooms and the boss grown apart, the boss's count, hits. Fork gate's `sizes` (`bossAs`,
  `count`) change the boss.
- The players: the reference player (`makeBot(game, { bot: "t2" })`), the careless player (plays every card in the
  order dealt, each aimed card at the loose thing nearest its nerve, holds the door when it costs 7 or less: 16.1), and
  the slow player (`slow.ts`, section 9's).
- `measures.ts`: each fork's measure as `forks.json` words it, pure functions over the records.

Tests: the measures on made-up records; arms that apply; a path that does not exist refused; fork gate's `sizes` read.
Once the pack is whole, run one chunk at a few seeds for each fork alone under the worker lock, time it, and set
`job.chunkThreadSeconds` from it. Change nothing in `forks` itself. A measure or arm that cannot be built as written goes
in `left`.

### Unit 10: docs, the mechanic document as built

Paths:

- `docs/yard/beast/mechanic/synthesis.md`

Change only what T4's build makes untrue, and what rows LN248 and LN249 ask the document to say. Say each change in a
short "As built (T4)" note at the head of its section. Change no number.

- **13.2, 13.5 and 13.4 (LN248).** The cage keeps the turn's marks and appends each before it cages anyone; the dare
  reads them, and judges at its turn end and in its `cleared` say, which core runs before the fight closes. That is the
  fifth path of 13.4. Of two doors in one turn after a dare, the first judges it. The `door` events the cage told again
  at its turn end are not built: the marks do their work.
- **20.2 (LN248).** Promise 19's ninth fight: a door in the middle of a turn that clears the room. Point to
  `bible/plan.ts` for the promises' words.
- **The rules LN249 asks for**, in sections 4, 5 and 12.4: A Hundred Days' cell leaves the bars standing; Slam the Door
  on an empty cage or short bars shuts nothing, judges no dare, and only its noise lands; the cage writes the Counting
  Man's count at each turn's start, for a move made or lost; Last One In is the module's pick.
- **13.1.** The card words as built (`mechanics/types.ts` `CageCardEv`): `power` split into `scaffold`, `echo`, `wild`
  and `amp`; `scareLoose`, `prizeAll`, `doubleHype` and `drawByDrawn` added; `stun` gone with Too Scared to Swing; a
  reader with a floor is two operations; every card ends with `loud`; a card's draw is the cage's. Spooked and a prize
  are the cage's marks.
- **8.7 and 21.** Three more scalers (Go Viral, Double Take, Previously On), for 21, with their `scalesSaid` words.
- **Section 21.** Point to `bible/plan.ts` and `bible/forks.json`.

This is a later stage amending the game's documents for findings that made sentences false: the checkpoint names
LN248 and LN249 as the findings.

## For the integrator

- Join in this order: paths, rules, words, worth, cage, dare, map, pack, forks. Docs can be joined at any point. Paths
  is first because a failing path changes what the others may lean on.
- Units 3, 6 and 7 hold tests that pass only once their siblings land. Run them all at the join.
- Then run `pnpm game --game beast` and `pnpm yard check --stage T4 --game beast`. Every gate must pass:
  `content.board-ways`, `content.map-made`, `engine.promise-examples`, `mechanic.contract`, `mechanic.scales` and
  `mechanic.scales-said`. Read the band `content.card-words` and the advisories `page.look-alike`, `research.*`.
- Close these asks once their answers are in, with `pnpm yard ask --game beast --answer <id> --by <who> --how <what>`
  from the trunk's `yard/`: `T7-burst-half` (the plan's promises 4 and 7 replace v0.5's), `T7-post-word` and
  `T7-call-twice` (unit 8), `T5-nan-take` (unit 7). Unit 1 files an ask to the harness for any core path that fails.
- A unit's request to change a contract file is yours to make.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The dare reads the cage's turn marks (`turnMarks`) and judges at its turn end and in its `cleared` say | 13.2's heard `door` events plus the chassis's count of things caged; or a core change so a defining module's `cleared` say is heard | Core's `runCleared` gives the risk module no events outside a turn end. The chassis's count cannot tell two doors of one turn apart at a clear. The cage's state is the same object core hands the dare, and L62 polices only writes | Change core's `runCleared` to pass a defining module's say events to the risk module's say, have the cage tell its doors there, and drop `turnMarks` |
| One judging path for every door | Events at the turn end and the marks only at a clear | One source of order for both. Two paths could disagree on which door judges | Same as above |
| The cage writes the Counting Man's count at each turn's start (LN249) | A count operation in his moves, and the prize operation adding the lost one | Core's `hesitate` skips a hesitating thing's whole move (`engine/enemy-turn.ts`). One writer for both cases | `ThingData.counts` out; A4 writes the count in his moves and the prize adds it |
| A Hundred Days' cell leaves the bars standing (LN249) | It takes every bar, as any cell | `sim.py` leaves them. The card spares the bars, which is the T3 r5 referee's reading of why it is weak (finding T2) | `lockOne` in `rules.ts` |
| Slam the Door on an empty cage or short bars shuts nothing, leaves no mark, and only its noise lands (LN249) | A held slam, or a mark with no heads | The card says "if the bars hold". A door that shut on no one judging a dare would lose bets for nothing | `shutNow` in `rules.ts` |
| Last One In is the module's pick (LN249) | Aimed by the player, as `sim.py` plays it | 13.5, G2: no member refuses a card by its target | An ask to the harness for `aimable` given the card |
| Every card ends with the cage's `loud`, and every card carries `mech.cage` | `loud` only on loud cards (round 1) | One place for the run-in and for every screen's Loud. The cage words every card, so "Quiet." is said the same way on all | Drop the trailing `loud 0` in `cards.ts` `faceOf` and run the run-in after each Fright word |
| A card's draw is the cage's `draw` | Core's `draw` (13.1's words) | Previously On reads the cards a card drew this turn, and core keeps no such count | An ask to the harness for that count |
| Spooked and a prize are the cage's marks; the statuses table is Cornered, Starstruck and the count | Core statuses with a borrowed behaviour, or an ask for a status that only marks | Core's four behaviours hold none that only marks. A borrowed one would act if a card ever attacked | Ask the harness for a marking status, and move both to the table. The ask `T4-cage-marks` asks graphics to draw them meanwhile |
| Starstruck is `dealsLess` that ends at its side's end, for one move | A mark of the cage's | Core already softens a hit by it. Promise 25 allows a state that ends at the thing's next move | `star` in the port |
| 21 scalers: Go Viral ("your Hype"), Double Take ("its Fright") and Previously On ("cards drawn this turn") stated, beside 8.7's 18 | 8.7's 18 | B5.24-scales-said: a count a card's words name is stated. Each of the three grows with a count its words name | Drop them from `SCALES_COUNTS`, `scalesSaid` and `cageScales`, and word the three cards with no count |
| A reader with a floor is two operations | One operation with two numbers | `n` is one number; two meanings in one number would be read wrong by the scaling measure | Merge them in `cards.ts` |
| `power` split into `scaffold`, `echo`, `wild` and `amp`; `scareLoose`, `prizeAll`, `doubleHype`, `drawByDrawn` added | 13.1's single `power` | Each power has its own act and number; a code in `n` hides them from `scales` and the check | Merge them in `types.ts` |
| A better face is half again on the first number, at least one more; Encore and Turn It Up keep a draw of one; a power, a doubler and the cards whose only number is their Loud are quieter by one; A Hundred Days and Double Up are unchanged | No better faces, or doubled numbers | Section 4: "about a half". A draw of two for nothing is what 2.2 priced. A power's tier is A3's | A3 writes the pool's faces |
| The pack carries 12.6's map as written (Rest as `either`, the Unknown kind, `post` worded Fight, the call told once) and Nan's three things as `firstChoice` | Leave them to A1 and T7, as LN125, LN119 and `T7-post-word` place them | 12.6 and 8.4 are the decided document; T4 reads the map in the text game (LN21); the pack is rebuilt anyway | Unit 8's and unit 7's lines |
| Fork gate's arms carry `sizes` (`bossAs`, `count`) | Content paths | Act 2's and Act 3's sizes are the population's, built by `players/sizes.ts`; the pack holds Act 1 | Write the boss's size as `sets` over his enemy |
| Fork draw-back's second arm sets Read Me the Rules' faces' operations by content path | A cage switch | The put-back is core's `topdeck` on the card, which no module switch can take off | A cage operation for the put-back, with an ask to the harness for a hand choice a module can start |
| The forks job reads 40 seeds | 20, as round 1 | Acts are read on 40 seeds a pool (16.1): a deck's order alone moved 20 acts by about 4 | `job.seeds` and the chunks' `to` |
| The pen is deleted now, and the game does not typecheck until the join | Keep the pen beside the cage until the pack switches | One shared `types.ts` cannot hold both. The pen is under its tag | Restore `mechanics/pen` from `beast-v0.5` |
| The count `push` is the push in the cage, summed; a thing's own push is a number of the thing, not a count | Declare each thing's push as a count | 2.9: a thing's push "does not move"; `content.counts-explained` fails a count nothing raises | Add a per-thing `push` count |
| Promise 6 names the door's price as the tuning's | 20.2's "2 health" | Fork door-price moves it | Write the number back in `PROMISES` |
| A cell records the plan's row it was shut on and whether A Hundred Days shut it, not a number of days | A days number on the cell | Days are a chalk mark for each row climbed since (section 5), so they come from the row | `Cell` in `types.ts` |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN256 (109 rows). None came while I worked. The result's
`late_notes` lists each row. In short:

| Rows | | How, or why not |
|---|---|---|
| LN14 | taken | `cage/scales.ts` written with the module (unit 5); `plan.scalesSaid` for all eleven counts |
| LN36, LN38, LN115 | taken | Every Fright is the cage's event through `loseHp` with the card as source; panic is the cage's; a cage priced above the room after it (unit 4); `atZero`, one `defeatEnemies` a door, `cardOp`, `scales`, `value`, `playedStaysOut`, `scalesSaid` |
| LN229 | taken | `counts` on both modules (units 4, 6); `run.close` on a loss (units 3, 6); the words `statusCounts`, `healthLost`, `toldBy`, `unknownHolds` (unit 7) |
| LN232 | taken | Each count's sentence, what raises and lowers it, and what it does, in `counts.ts` and the dare's count, with its core mechanic (unit 4) |
| LN246 | taken | The pack's 53 kinds and 15 trophies are the floor; the plan's comment says A3 takes the pool past it |
| LN248 | taken | The turn's marks, judged by the dare in its `cleared` say before the fight closes; which door judges two; promise 19's ninth fight (unit 6); 13.2, 13.4, 13.5 (unit 10) |
| LN249 | taken | Each of the four rules decided above, built (units 2, 3) and written (unit 10) |
| LN7 | taken | The hundred in `CAGE_TUNING` with section 5's dated comment; promise 18 |
| LN10, LN12 | taken | Names kept from section 4; keys carry no title word; every unit's names rule; nothing is killed (promise 1) |
| LN13 | taken | Two routes in `plan.archetypes`, their scalers stated through `scales` |
| LN21, LN33, LN39 | taken | Unit 8 keeps the Site's plan, Hard rooms from row 7 and the hard count; the text game travels it (unit 7) |
| LN119, LN125 | taken | Unit 8 tells the call once and makes the Rest room `either`; unit 7 offers Nan's three things |
| LN124, LN161 | taken | Unit 7 states those words of the game that still hold, with LN124's dated comment |
| LN152, LN153, LN154 | taken | Promise 24 (the owner's fight as a fixture, soak fights end); Duck kept; the held door and the burst on the control |
| LN170 to LN177, LN179 to LN184 | taken | The build is T3 r5's cage, which answers each (synthesis 23); the counts declared (unit 4); fork left's slow player built for T5 (unit 9) |
| LN24 | taken | The end-turn control's name says what the turn's end does (unit 5, `payloadName`) |
| LN186, LN187 | taken | The pen deleted here, kept under its tag; this round runs on the send-back |
| LN192, LN194, LN195, LN199 | taken | Story and look relied on and unchanged; a beaten thing goes into a cage |
| The rest | not mine | Other stages' (T1, T2, T5, T6, T7, A1 to A4, G4, G5, W1, the harness), or rounds of v0.5's pen |

## Done

- Read the brief, `worker.md`, the late notes, the mechanic document whole, the T3 r5 revise and referee, round 1's
  report, the X4 contract with HR-A, the X4 notes, core's `mechanic.ts` and the paths it names, the gate's checks, the
  plan's, the job's and the forks' types, the lanes' paths, and the parked T7 branch's gameplay changes.
- Wrote the plan, the forks file, the shared types, both tunings, the 53 card kinds, the shared ids, and the stubs.
  Deleted the pen and the tests only it had.
- Checked them: no type error in the contract's files; the forks file parses through T5's job.
- Filed one ask, `T4-cage-marks`, to graphics.
- Split the build into ten units with no shared path.

## Open, worst first

1. **The bodies are not built.** Every module member, the pack, the map's changes and the forks runner wait on their
   units. The game typechecks and the gate passes only after the join.
2. **Spooked and a prize are drawn on no screen** until graphics draws the cage's marks (`T4-cage-marks`).
3. **The routes measure's growth line** cannot read these routes until `T3-refill-line` is answered (T3's open 1).
   It binds T5 and A3, not this gate.
