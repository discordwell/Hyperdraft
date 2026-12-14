# T4 r1 p0 architect: the line and the debt in text

The lane is `yard-trunk-lanes/only-skating/gameplay` at `e6b091188` (`pnpm yard stage where T4 --game only-skating`
prints it). Every path below is from that folder's root, and a bare path is under `yard/games/only-skating/`. Nothing
is committed: the integrator commits.

The specification is `docs/yard/only-skating/mechanic/synthesis.md` (round 2), with the T3 r2 referee's notes for T4
and late notes LN344 and LN345. The contract is `docs/yard/harness/X4-contract.md`, including HW's `hooks.afterDraw`.
Where the page leaves a foe's or a fight's number open, a unit takes the T3 simulation's: `sim7.py` in the folder
`pnpm yard stage scratch T3 --game only-skating --round r2 --part p0 --seat revise` prints (`F` the foes, `CASES` the
fights, `BAILIFF_BY_ACT`, `weigh`).

## What I wrote: the contract

| Path | What it is |
|---|---|
| `bible/plan.ts` | The plan as data. `mechanics: { defining: "line", risk: "debt" }`. Four growth systems, each saying how it is reached (LN325). Four archetypes. The hub: Act 1's stash and a Rest. The 30 promises of 13.2 as `PROMISES` (promise N is index N-1). `scalesSaid` for the seven counts of 13.7. Counts: acts 3; people and bosses from `bible/story.ts`; archetypes 4; routes 4; scalers 7; growth 4; promises 30; forks 11; cards 31, relics 12, enemies 27 and encounters 44, each read from `content/keys.ts`. |
| `bible/forks.json` | Eleven forks with 26 arms: the ten of 13.3, plus `offer` (weighed, always, never, unasked). Each fork has its measure, direction, player, population and arms (`sets` by tuning path). It includes a first `job` with one chunk per arm, 200 dev seeds. It parses through `harness/jobs/T5.job.ts` `forksJob` and `harness/cmd/job.ts` `parseSpec`. |
| `mechanics/types.ts` | Every shape the units share. A card's `mech.line` (`CardLine`: trick, kind, adds by tier, half turns, Hold, reader, card acts). The counts a reader reads (`LineCount`, `READS_IF`, `SCALE_COUNTS`). The spot's kinds. A foe's and a fight's data. The foes' words to each module (`LineFoeEv`, `DebtFoeEv`) and the hit words (`HitFlag`). The line's fight state (`LineState`, `LineTrick`) and its `Landing`. The payload with `parsePayload` and `payloadText`. Both modules' events (`LINE_EV`, `DEBT_EV`). Gifts and debts (`Gift`, `Debt`, `Offer`, `DebtRun`, `DebtState`, `Bailiff`). Both tunings' types (`LineTuning`, `DebtTuning`, `GiftSizes`, `Weigh`) and `SkateGameTuning`. Each state type is held to `Json` at compile time. |
| `mechanics/state.ts` | How each module reads the other, read-only: `lineOf`, `debtOf`, `debtRunOf`, `giftsHeld`, `giftWorks` (held, with its Bailiff not standing: promise 15), `bailiffsStanding`, `giftSizes`. |
| `mechanics/line/tuning.ts`, `mechanics/debt/tuning.ts` | Each module's numbers and switches at draft numbers, and their readers (`lineTuning`, `debtTuning`). Every fork's built arm is the default. The owner's 720 has its dated comment (`seven20: 4`, LN263, LN264). LN318's example is the `unasked` value of `debt.offer`, also with a dated comment. The weighing's table is `debt.weigh.fightCost` (LN345). The Bell-Metal switch is `line.bellMetal` (built `second`, LN346). |
| `mechanics/line/cards.ts` | Section 8's 31 kinds as data, and `cardDefOf` and `CARD_DEFS`. A trick's face is its cost, `{ op: "mech", id: "line", ev: "trick", n }`, and then each card act and core's Block, energy, draw and status, in the order its words read. Tier 1 adds the fix. |
| `content/keys.ts` | The ids. 31 card kinds and `STARTER`. 12 parts. 27 foes, each keyed by role, with party, act, kind and its `sim7.py` key. 44 fights: the story's `page` (41) and three bosses, each with act, tier, party, spot and whether it is a first fight. The map's stop kinds, the statuses, and `ActPack` (what an act's file gives the pack). |
| `test/helpers/fight.ts` | Fights through the engine for any game: `fightOf`, `nextFight`, `read`, `lineIn`, `debtIn`, `debtRunIn`, `edit`, `act`, `play`, `endTurn`, `inHand`, `flat`, `mechEvents`. |
| `mechanics/line/index.ts`, `mechanics/debt/index.ts` | The member map of each module: every member at the place the order of play calls it, wired to its unit's file. |
| Stubs with fixed signatures | `mechanics/line/{data,state,landing,cardop,payload,ride,foes,words,scales,value,counts,observe}.ts`, `mechanics/debt/{fight,observe,run,hub,weigh,value}.ts`, `content/act1.ts`, `act2.ts`, `act3.ts`, and `players/{forks,measures,record,decks}.ts`. Each header says what the body does. Each body throws "not built (T4 unit ...)". `lineCounts` and `debtCounts` return `[]` until built. The owning unit replaces the bodies and keeps the exports. |
| `tsconfig.json` | Now includes `players/`. |

`npx tsc -p games/only-skating` is clean. In the lane, `pnpm yard check --stage T4 --game only-skating` fails as it
must, on the two gates whose inputs the units write: `engine.promise-examples` (no test names a promise yet) and
`mechanic.contract` (the pack's rules are still the scaffold's `case`). Six checks pass on the scaffold's pack and
read the real pack after the join: `content.board-ways`, `content.map-made`, `mechanic.scales`,
`mechanic.scales-said`, the band `content.card-words` and `research.names-list` (2,156 examined). The verdicts are in
the game's scratch (`scratch/checks/only-skating/verdicts/T4.json`). I did not run `pnpm game`: it is the
integrator's.

## The shapes, in short

- **The payload holds no card.** It is `land:<foe uid>`, `ride` or `""`. `cards` is empty, and there is no `forecast`
  and no `grow` (11.1). The search scores every seed, so `search.one-order` has nothing to read.
- **A trick joins the line and deals nothing.** Its one `line` operation carries its number. Its kind, half turns,
  Hold and reader are its `mech.line` data, read by its key. A reader is counted at the landing over the whole line
  (promise 4), so the order of play never matters.
- **`landingOf` is the one reckoning.** `observe` shows its `deals` for each foe, and `land` deals the same number and
  emits it as `landed`, then `spun` (promise 3; G2's one number an event).
- **The debt hears and bills; it never writes the line.** It reads `bails`, `ridden`, `cameThrough` and `landedOn`
  from `LineState`. It brings Bailiffs through `addEnemy` and sends one off through `defeatEnemies` (fled). Breath is
  its `draw`. Speed's energy is its `hooks.afterDraw` (LN344), so core gets no new member. The line reads Air, Grip,
  Owe It's count, Cracked Deck and Hook Bearings through `mechanics/state.ts`.
- **A debt lives in two places.** In a fight, the fight's `DebtState.owed`, `free` and `letOff` are the working copy.
  A card, a foe or a 720 changes them there, and `run.close` writes them back. Between fights, `DebtRun` holds them,
  with the offer under way and each offer answered (the measure of LN322).
- **The offer is a `hub` menu with Walk on** (2.5; G1; LN317 to LN327). It is listed at Act 1's stash after the first
  fight and at a Rest. Its order comes from `debt.offer`: `weighed` (built), `always`, `never` or `unasked`. The run
  policy then plays the weighing and stops at Walk on. The lookahead rolls the acts out by itself. That is why promise
  29's test plays both (LN345).
- **The parties speak to the modules through operations.** A foe's act on the line is `{ op: "mech", id: "line", ev }`
  with `LineFoeEv` (twelve events). Its act on the debt is `id: "debt"` with `push` or `sign`. Hit words are flags on
  core's `attack` (`cue`, `loot`, `example`). A boss's growing act shows its number in its intent (promise 30).
- **The probe holds three acts.** Each fight is keyed by the story's page. Its party and spot are its `marks` (LN361)
  and its `mech.line.spot`. Its foes are the simulation's nearest case. So T5's forks can read whole runs.
- **Switches live in the content's tuning** under `content.tuning.mech.line` and `.debt`, which the pack states in
  full. A fork's arm sets a value by path.

## The units

Eleven units. No two share a path. Each writes only its own paths.

The contract files belong to no unit: `mechanics/types.ts`, `mechanics/state.ts`, `mechanics/line/tuning.ts`,
`mechanics/debt/tuning.ts`, `mechanics/line/cards.ts`, `content/keys.ts`, `bible/plan.ts`, `bible/forks.json` (except
its `job`), `tsconfig.json`, `test/helpers/fight.ts` and `test/story.test.ts`. A unit that finds the contract wrong
works to it as written and says in its result exactly what change it needs. The integrator makes contract changes.

Rules for every unit:

- Name each promise's example `promise N: ...` in a test title, and each deliberate break `break: ... caught by ...`.
  `engine.promise-examples` reads the text of every file in `test/`, comments included, so name no promise number past
  30.
- Write an example as a function of the thing it tests. The break's test then runs the same example on a planted copy
  and expects it to fail.
- Keep the tests `pnpm game` runs fast (`loop.game` in `yard/harness/targets.ts`). Put anything that plays more than a
  handful of fights in a `*.soak.test.ts` file.
- Use dev seeds only. Search every new player-visible name with `yard/tools/research/names.py` (LN358). Take no name,
  figure or text from the theme's setting (LN266, LN270, LN274), and add no copyright notice (LN268). No key carries a
  word of the title or a cast name (`test/story.test.ts`).
- Until the pack lands, test through `test/helpers/fixture.ts`, the line-turn unit's small game. After the join, the
  pack's `game` replaces it.
- If a test needs a sibling's stub filled, write it now and run it once the sibling lands. If it still throws when you
  finish, leave it in and list it in `left`.
- Run `pnpm yard check --stage T4 --game only-skating` in the lane. It writes its verdicts outside the lane.

### Unit `line-turn`: tricks, the landing and the end of the turn

Paths: `mechanics/line/{data,state,landing,cardop,payload,index}.ts`, `test/helpers/fixture.ts`,
`test/{landing,payload,cardop,data}.test.ts`.

Build the bodies to their headers. Make `rules` and `counts` plain members in `index.ts` once their files are built.

`helpers/fixture.ts` is a small game of its own: the scaffold's chassis (`harness/scaffold/content/index.ts`), the real
`line` and `debt`, `CARD_DEFS`, the parts as relics with empty passives, a plain foe, a foe with Block, and a boss. It
exports the game and the helpers' defaults, so the other units' tests do not wait on the pack.

Promises:

- 1 and 2 (three tricks move no foe's health; the menu lists a landing on each foe and `ride`; an empty line lists
  neither).
- 4 (a hand played in every order lands the same; Pop Out before two grinds lands as Pop Out after them).
- 5 and 19 (`lineCheck`: a reader is not of its kind; the starter has no kind, half turn or Hold).
- 6 (what is left after a foe falls goes on to the next, less its Block).
- 11 (×1.25, ×1.5, ×1.75, ×4 and ×4.5 at one to five half turns; `seven20` is 4 and carries its comment; a 540 played
  first with Bell-Metal Bearings is three half turns, and a Kick Turn after it makes five).
- 26's spot bonus, and 27 (a second Scout in a turn takes three).

Breaks: Pop Out made a grind (caught by `lineCheck`, promise 5); a reader counted as it is played (promise 4); a
landing that stops at its foe (6); `seven20` set to 5 (11); a payload whose `cards` lists a card (promise 3's test and
`mechanic.contract`).

### Unit `line-ride`: riding, the bail and Hold

Paths: `mechanics/line/ride.ts`, `test/ride.test.ts`.

Promises:

- 7 (a 540 ridden lands at 360 next turn; with Air, at 540).
- 8 (after two rides each foe's shown hit is 4 more, and the hit taken equals the shown one).
- 9 and 10 (riding with 5 Block into a hit of 9 loses the line and 4 health; with one Hold it keeps the line and
  shows one spent pip; with Grip, 6 of the 9 pass; a landed line loses nothing but health).
- 21 (no status in 13.4 lasts a number of turns, and no line rule reads the turn's number: a scan of the tuning and
  of the statuses' `ticks`).
- 30's Ridden half.
- Marble Bearings saves the first bail of a fight; Wire Pads keeps a third.

Breaks: a bail on a landed line (9); Hold kept past the line's end (10); a ride that does not unwind (7); closing in
missing from the intent (8).

### Unit `line-foes`: the parties on the line

Paths: `mechanics/line/foes.ts`, `test/foes.test.ts`, `test/helpers/foes.ts`.

Build each `LineFoeEv` and `HitFlag` as types.ts words it. `helpers/foes.ts` is one test foe per event over the
fixture game, so the tests do not wait on the acts.

Promises:

- 22, the line's half. Each driven state is planted and then played by the searching player (`makeBot(game, { bot:
  "t2" })`) to a win or a loss inside the turn limit: Grabbed every turn, Roped every turn, Whistled every turn, polish
  every turn, a mending bite, the net, the heave and the sand. Draft-codex's planted-state search is the method.
- 26's closing (an Attendant's rope closes the spot until he falls; the Teeming eat it for the fight).
- 30 (with no line riding, every foe of the pack but a boss deals the same on its sixth act as on its first; a boss's
  growing act shows its number).

Breaks: Grabbed forbidding the landing as well (caught by promise 22 and `fights.every-fight-ends`); polish on a landed
line; a hit that grows with no words (30).

### Unit `line-words`: the cards' and parts' words, and what they grow with

Paths: `mechanics/line/{words,scales}.ts`, `test/{words,scales}.test.ts`.

Word every card that carries `mech.line`, at both tiers. A trick's words begin "+N to the line". A reader says its
count in `plan.scalesSaid`'s words and no other count's. Every card stays inside `cards.words` (read the number from
`yard/harness/targets.ts`). Give two cards whose first sentences match words of their own from the first sentence
(`page.look-alike`). Write the twelve parts' `says` and the line's rules.

Tests: the words at both tiers; `lineScales` agrees with `scalesSaid` on every card, read as the gate reads it; promise
5's scales half (no reader counts what a starter card raises).

Breaks: a reader's statement dropped (caught by `mechanic.scales-said`); two cards opening alike (`page.look-alike`); a
card past the budget (`content.card-words`).

### Unit `line-value`: the line's worth, progress, counts and screen

Paths: `mechanics/line/{value,counts,observe}.ts`, `test/{value,counts,observe}.test.ts`.

Promises:

- 3. On every state a probe walk reaches, for each `land:<foe>` the menu lists, `observe`'s `lands` for that foe
  equals the `landed` event's `n` in `endTurnPlan(...).mech`. The step then takes that much from the foe's Block and
  health and from the foes it carries on to.
- 23 (`progress` read at every state of the probe walks never falls).

The five counts of 13.6 have their sentences and claims; read each in play and correct a claim play does not show.

Value is shown by behaviour, never by a win rate. With `value`, the searching player rides a line under cover where it
lands without it. Over a run it rides on between none and all of its turn ends (the page reads about one in seven).

Breaks: a `value` that writes what it reads (caught by `mechanic.contract`'s probe); a `value` of 0 (the behaviour
test); a `progress` that falls (23 and `mechanic.contract`).

### Unit `debt-fight`: the debt in a fight

Paths: `mechanics/debt/{index,fight,observe}.ts`, `test/{debt,breath}.test.ts`.

Build the bodies to their headers. Speed's energy is `afterDraw` (LN344).

Promises:

- 12 (owing two, a 720 lets the older go and says the line once; with its Bailiff standing he leaves and the gift
  works next turn; a 720 that fells him keeps the gift; a 540 lets nothing go; `debt` hears `spun` and `landed` as two
  events).
- 14, 16 and 17 (a bail while owing brings one Bailiff at the next turn's start; a boss brings one a turn; felling the
  boss with two queued brings both in and the fight goes on; owing three, the first Bailiff is twice the size of owing
  one; Ask Them played at the last boss after the room has been held three times brings a Bailiff in before the play
  ends; the last boss cannot be won while one is owed).
- 15 (with Nerve's Bailiff standing, no Block from it and 4 cards drawn; beaten, Nerve is gone from the run).
- 18 (a write planted in each `debt` member throws the engine's L62 guard; the line's JSON is equal before and after
  Air's Bailiff comes in on a later turn of a boss fight).
- 28 (owing one and hit, 4 cards next turn; the same turn covered, 5; owing nothing, 5; owing two and hit, still 4;
  with a Bailiff standing and a hit through, still 4).

Breaks: the debt writing the line's `hold` (caught by L62 and `mechanic.contract`'s plant); a 720 that lets two debts
go; Winded taking a second card (28).

### Unit `debt-hub`: the offer, the weighing and the debt's worth

Paths: `mechanics/debt/{run,hub,weigh,value}.ts`, `test/{hub,weigh,debt-value}.test.ts`.

Build the bodies to their headers. Draw the gifts shown by the run's seed, the same for every arm.

Promises:

- 13, 25 and 29. The hub lists the offer at the stash (one gift and Walk on) and at a Rest (two gifts and Walk on), and
  nowhere else. At a Rest both gifts can be taken. With `weighed`, a starter deck at the last Rest lists Walk on
  first, and a deck holding a 540, a 360 and a Wind Up that owes nothing lists a gift first. Walk on empties the menu.
  `always` takes every gift and `never` takes none. Taking a gift changes no health, coin or deck, and the gift works
  in the next fight's first turn.
- LN345: promise 29's run over 20 seeds plays **the run policy and the lookahead**. Each takes fewer gifts than it is
  offered and more than none. The test prints each one's refusing share.

`weigh.ts` states the rule that makes `fightCost` and reads the fights left from the run's map.

`value` prices debts and gifts by `runWorth` and nothing else by it. Size it by behaviour: the share of offers the
searching player refuses sits well between none and all in each act.

Breaks: a menu with no Walk on (caught by promise 29: `mechanic.contract`'s hub probe ends it anyway, so the test is
the holder); a menu listed on a plain stop (25); an `apply` that takes health (13).

### Unit `pack`: the probe pack, Act 1, the map and the whole game

Paths: `content/{index,act1,parts,map}.ts`, `test/{pack,game,example,plan,promises,map}.test.ts`,
`test/game.soak.test.ts`.

Replace the scaffold's pack: no `scaffold` export and no `scaffold_` key.

- **The pack.** Name it `only-skating-probe`. Cards are `CARD_DEFS`, and `starterDeck` comes from `STARTER`. `hardJunk`
  is a junk card of the pack's own, in the game's voice. Parts are relics with empty passives and `says` from
  `partWords`.
- **Statuses.** Rattled (`takesMore`), Slowed (`dealsLess`, `sideEnd`) and closing (`hitBonus`, `never`), each as
  `STATUS` names them.
- **Economy.** `energy` 3, `draw` 5 and `topTier` 1. Take the rest from the scaffold and the simulation.
- **Tuning.** State `mech: { line: LINE_TUNING, debt: DEBT_TUNING }` in full, typed `SkateGameTuning`.
- **Words.** The hero is Scuff, `health`, twin numbers, and "land", "landed".
- **Rules.** `{ ...rules, mechanics: { defining: line, risk: debt } }`.
- **`act1.ts`.** Act 1's foes at `sim7.py`'s numbers, with every boss act taking health or bringing someone in (4.1).
  The Bailiff (one enemy, sized by the debt at arrival). The page's 17 fights and the Pay Wagon, each with
  `mech.line.spot` and `marks` (its party, its spot; LN361).
- **`map.ts`.** `MapRules` from the story's rows (6.3; synthesis 10).
  - Story rows 1, 2 to 5, 7 to 9 and 11 are map rows.
  - Home (story row 1.5) and the scenes of rows 6 and 10 are `scenes` played as the run comes to the next row.
  - Row 11 is all Rests (`beforeLast`).
  - Kinds: `first` (a first fight, one of two or three), `fight` and `hard` (named), `stash` (a prize of two parts),
    `rest` (rest or study, `either`), `shop` (a fence).
  - The story's six follow-ups go in `follows`.
  - The opening is `firstChoice` at the first fight: two parts, one taken. The debt's hub adds the wrapped gift.
  - Set `oneWay: "on"`, and stand every hard fight on a row beside a plain one.

Tests:

- `pack.test`: whole runs in the text game on both difficulties.
- `game.test`: greedy and t2 finish a fight of each case, and `mechanic.contract`'s faults and probe are clean on the
  pack.
- `example.test`: section 9's fight, turn by turn, on seed 3038's deck (promises 3, 4, 8, 10 and 12 by turn).
- `plan.test`: the plan's counts equal the pack's.
- `promises.test`: every promise 1 to 30 is named by a test.
- `map.test`: `content.map-made`'s reading on 40 seeds and each act.
- Promise 20: a fight won with a line open pays what the same fight pays when won by a landing.
- Promise 24: a planted line of the Pay Wagon's health lands and wins on turn 1.
- `game.soak.test`: promise 22 on the real foes, and no fight of 40 dev seeds reaches the turn cap.

Breaks: a fight's pay that grows with its length (20); a day with one way on (`content.board-ways`); a map with a fault
(`content.map-made`); counts unequal to the pack (`plan.test`).

### Unit `acts`: Acts 2 and 3

Paths: `content/{act2,act3}.ts`, `test/acts.test.ts`.

Build Act 2's and Act 3's foes, fights, leads and acts to `ActPack`, from `sim7.py` and the page, as act1.ts does. Each
fight has its spot and its `marks`. The Cook and Lord Alabaster grow by an act their intent shows. The Oathless hand
her Sign Here through the debt's `sign`.

Tests: each of the fifteen parties' fights asks its act (4.1's "what it asks" column, planted once each); each boss's
every act takes health or brings someone in.

Break: a party whose act is missing from its fight (`acts.test`).

### Unit `forks`: T5's measuring job

Paths: `players/{forks,measures,decks,record}.ts`, `bible/forks.json` (its `job` only), `test/{forks,measures}.test.ts`.

`forks.ts` is the chunk command that `forks.json` names. It reads the fork, applies the arm's `sets` (core
`applyOverrides`) or builds its population (`decks.ts`), plays it with the fork's players, records each turn and offer
(`record.ts`), and writes `{ fork, arm, seeds, n, measures }`. For fork `offer`, it plays the run policy and the
lookahead.

`measures.ts` holds each fork's measure and LN315's five readings as pure functions. Beside them it holds what T5's
rows will ask for: wins by route (LN347), the three offer arms (LN348), the cruise with a freed gift dealt dead
(LN349), the riding share and bails (LN350), gifts taken by gift (LN351), the parties that change the turn's end
(LN352), and Winded and Held a run (LN353).

Tests: the measures on made-up records; arms that apply; a path that does not exist is refused.

Once the pack is whole, run one chunk at one seed per fork, time it, and set `job.chunkThreadSeconds`, `workers` and
the chunking from that. 900 s is my guess. Change nothing in `forks` itself, and put a measure or arm that cannot be
built as written in `left`.

### Unit `docs`: the mechanic page as built

Paths: `docs/yard/only-skating/mechanic/synthesis.md`.

Change only what T4's build makes untrue, each with a short "As built (T4)" note at the head of its section, and change
no number or rule:

- 11.3 item 1: no `energy` member; Speed is `debt`'s `afterDraw` (LN344).
- 2.5: the weighing's table `debt.weigh.fightCost` by act and tier, and its rule (LN345); LN318's `unasked` arm.
- 13.3: eleven forks, with `offer`.
- 13.5: three acts, 27 foes, 44 fights.
- Section 8: the fix of Wind Up, Ask Them, Scout the Spot and Bail Out.
- 15: a line saying the whole-run numbers were played with the first-trick Bell-Metal Bearings (LN346, the T3 r2
  referee's T1).

## For the integrator

- Join in this order:
  1. line-turn (its fixture first)
  2. line-ride
  3. line-foes
  4. line-words
  5. line-value
  6. debt-fight
  7. debt-hub
  8. pack
  9. acts
  10. forks

  Docs can join at any point.
- Dependencies between units:
  - line-turn's `lineTurnEnd` calls line-ride's `ride`.
  - Both call line-foes' `settleFoes`.
  - The debt units call each other through `mechanics/debt/index.ts`.
  - The pack's `index.ts` calls `act2()` and `act3()`, which throw until the acts unit lands, so join the pack with the
    acts.
- Run every unit's tests at the join. Then run `pnpm game --game only-skating` and `pnpm yard check --stage T4 --game
  only-skating`. The six gates must pass, and so must the band `content.card-words`.
- A unit's request to change a contract file is yours to make.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The probe holds three acts: the story's page (41 fights), three bosses and the simulation's 27 foes | 13.5's Act 1 only (12 fights, 10 foes) | T5's forks and LN346 to LN349 read whole runs, and the T3 numbers they check are three-act runs. The fifteen parties' acts are the line's to build anyway (11.1). | Drop `act2.ts` and `act3.ts` and their fights and foes from `keys.ts`; the plan's counts follow |
| Speed's energy is `debt.hooks.afterDraw`; core gets no `energy` member | 11.3 item 1's new member | LN344; the T3 r2 referee; the fifth game's train adds energy there | Add the member and move Speed to it |
| LN318's unasked gift is built as `debt.offer: "unasked"` with its dated comment; the default stays `weighed` | Built as the default | LN321 and LN322 keep the offer a choice. T3 measured the unasked arm at 13 and 17 runs of 200 against 26 and 31. Fork `offer` lets T5 read it again (LN319's test) | Set `offer: "unasked"` in `debt/tuning.ts`; record the move in `run/changes.tsv` |
| Eleven forks: 13.3's ten plus `offer` (weighed, always, never, unasked) | Ten, with the offer's arms as a switch only | LN323 and LN348 ask that the arms be measured and separated; T5's job reads only `forks.json` | Drop `offer` from `forks.json` and set the plan's `forks` to 10 |
| Fork `gift-size` has three arms; `round1-flat` puts the Bailiff at round 1's size (`bailiff.scale` 150) | 13.3's two arms | LN349; the T3 r2 referee's T4: round 1's gifts with the flat bar read best and were in neither arm | Remove the arm |
| A fixed Wind Up, Ask Them, Scout the Spot or Bail Out draws one card more | No upgrade for them (Study offers a fix that changes nothing) | Section 8 names fixes only for tricks, readers and cover | `cards.ts` `drawOnFix` |
| The Greedyguts stay in Act 2, as the story places them; promise 22's grab and bite are tested on Act 2's `brute` and on line-foes' test foes | 13.5's Greedyguts in an Act 1 probe | `bible/story.ts` `parties.brutes.acts` is [2] | Add a Greedyguts fight to Act 1's page |
| Bell-Metal Bearings is built on the second spin trick, with `line.bellMetal: "first"` as a switch, not a fork | A fork `bell-metal` | The page decided it (2.3, 15.7); LN346 asks that it be named and measured, which T5 can do through the switch | Add a fork with the switch's two values |
| Foes are keyed by role (`marshal`, `shrine_walker`, `knight_captain`, `cook`, `lord`); their names are the units' | Keys from the simulation's ids | `test/story.test.ts`: no key carries a cast name or a word of the title | `content/keys.ts` |
| A trick is an `attack` card, and every other card is a `skill` | Every card a skill | A trick is the deck's damage; the chassis reads `attack` only for a miss and a ctx flag | `cards.ts` `cardDefOf` |

## Late notes

As `late-notes.md` stood at my last read, it held 50 rows, LN257 to LN361. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's: the sixth game exists. |
| LN258 | taken | Skating is the turn: tricks of kinds in a line, a landing, a bail, spin (`types.ts`, `cards.ts`). |
| LN259 | taken | The Levy want her loot: the `loot` hit word, the Pay Wagon's `load`, the Levy's foes in each act (`keys.ts`). |
| LN260 | taken | The brutes want to eat her: `grab` and a mending bite, the Greedyguts and the Cook in Act 2. |
| LN261 | taken | The collector wants her off his ground: the Attendants' `polish` and `rope`, the lord's `heave` and `sand`; the lord is Act 3's boss. |
| LN262 | taken | The power is chosen (the offer, Walk on) and always costs later (breath and the Bailiff; the debt module's units). |
| LN263 | taken | A 720 lets a debt go: `seven20: 4` with its dated comment; promise 12. |
| LN264 | taken | The gods' line, once, at a let-off: `debt/observe.ts` `tell` says `gods/let-off` to the letter (debt-fight). |
| LN265 | not mine | The owner's verdict on Games Workshop. |
| LN266 | taken | No name, figure or text of the theme's setting. Keys are by role, each unit searches new names (rules for every unit), and `research.names-list` ran (2,156 examined). |
| LN267 | not mine | T6's finish. |
| LN268 | taken | No unit writes a copyright notice (rules for every unit). |
| LN269 | taken | Each party keeps the story's trope and want (`FOES` by party); its design is T6's. |
| LN270 | taken | Nothing names the setting's collector; the probe's collector is the lord (key `lord`). |
| LN271 | not mine | T6's style candidate. |
| LN272 | not mine | T6's style candidate. |
| LN273 | taken | All fifteen parties fight in the probe's three acts, each with its act on the line or the debt (`LineFoeEv`, `DebtFoeEv`). |
| LN274 | taken | The parties' roles and wants, with the game's own names (`keys.ts` by role; units' names searched). |
| LN281 | not mine | T6's: the Unbending on a picture. |
| LN282 | not mine | T7's: story mends. No key carries the Cook's name. |
| LN283 | not mine | A4's: Act 2 and 3's story faults. |
| LN314 | not mine | T7's: the style's faults. |
| LN315 | taken | `forks.json`'s players and `measures.ts`'s five readings on every arm (forks unit). |
| LN316 | taken | As built: two gifts at a Rest drawn by seed (`shownAt`), Owe It on gifts held, the spot's switch, no unseen growth (promise 30), the Bailiff at a boss and after a bail, breath, cans held for `T3-cans`. |
| LN317 | taken | Any number of the gifts shown can be taken: the menu stays open until Walk on or every gift is taken (promise 29). |
| LN318 | taken | Built as the owner gave it, as the `unasked` arm of `debt.offer` with a dated comment. The default stays `weighed` (decision above), and fork `offer` measures it. |
| LN319 | taken | Fork `offer`'s direction: the unasked arm is the game's if a searching player takes the gift nearly every time. |
| LN320 | taken | The arms are measured, not argued: fork `offer`. |
| LN321 | taken | The offer stays a choice: `weighed` with Walk on is the default. |
| LN322 | taken | The refusing share by act is a measure of fork `offer`, and promise 29's test prints it. |
| LN323 | taken | Promise 29's test fails a player that takes every gift; fork `offer` reads both players. |
| LN326 | taken | Walk on is an act of the hub, and the run policy plays the weighing's order, so it can leave the offer. |
| LN324 | taken | Fork `offer`'s direction puts take-everything last. |
| LN325 | taken | The plan's growth says how each system is reached: parts behind a hard fight or one of two at a stash, gifts an offer. |
| LN327 | taken | As LN325, in the plan and the map's kinds. |
| LN329 | not mine | T7's 3D stage. |
| LN331 | not mine | T7's beats and scene. |
| LN343 | not mine | T7's 2D stage. |
| LN344 | taken | Speed's energy is `debt.hooks.afterDraw`, and core gets no member. |
| LN345 | taken | Promise 29's test plays the run policy and the lookahead (debt-hub). The table is `debt.weigh.fightCost` with its rule in `weigh.ts`, and the docs unit puts it on the page. |
| LN346 | not mine | T5's measure. T4 builds the second-trick part and names the switch (`line.bellMetal`). |
| LN347 | not mine | T5's. `measures.ts` reports wins by route. |
| LN348 | not mine | T5's. Fork `offer` gives it the three arms. |
| LN349 | not mine | T5's. Fork `gift-size`'s `round1-flat` arm with the Bailiff at round 1's size. |
| LN350 | not mine | T5's. `measures.ts` reports the riding share and bails. |
| LN351 | not mine | T5's. `measures.ts` reports gifts taken by gift. |
| LN352 | not mine | T5's. `measures.ts` reports the parties that change the turn's end. |
| LN353 | not mine | T5's. `measures.ts` reports Winded and Held a run. |
| LN358 | taken | Every unit searches its new names with `yard/tools/research/names.py`. |
| LN361 | taken | Each fight's party and spot are its case's `marks` (pack and acts units). |

## Done

- Read the brief, `worker.md`, the late notes, the mechanic synthesis whole, the T3 r2 referee's lists, the X4 contract
  and the T4 steps, and core's mechanic, content (the map, `CaseDef.marks`, `firstChoice`) and state types. Read the
  plan, job and forks readers, the gate's contract check, the story bible's page and parties, the simulation's foes,
  fights and weighing, and the fifth game's T4 as a pattern.
- Wrote the plan, the forks file, the shared types and state readers, both tunings, the 31 card kinds, the ids, the
  fight helper, both modules' member maps and the stubs. `tsc -p games/only-skating` is clean. The forks file parses
  through T5's reader. The gate fails only on the two gates whose input the units write.
- Split the build into eleven units with no shared path.

## Open, worst first

1. **No body is built.** Every module member, the pack, the acts and the forks runner wait on their units. The gate
   passes only after the join.
2. **The probe's foes are the simulation's numbers.** By the T3 r2 referee's T1 to T3, one route carries every win and
   the offer's arms do not separate. That is T5's to read (LN346 to LN349), and the probe only makes it measurable.
3. **The forks job's timing is a guess** (900 thread-seconds a chunk). The forks unit times one chunk and sets it.
4. **Cans are not built**: the probe holds none until ask `T3-cans` is answered (synthesis 2.7).
5. **The offer's screen** at a stop waits on ask `T3-hub-at-stop`. **The run policy's own weighing** waits on ask
   `T3-hub-refuse`. Both are the harness's.

## Not done

- No unit body, test, pack or act. No fork measured. No confirm seeds.
- `pnpm game --game only-skating` was not run here; it is the integrator's.
