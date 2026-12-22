# T4 r1 p0 architect: the fall and the ink in text

The work is in the gameplay lane, branch `yard/pelagic/T4` at `00d47e057`. Every path below is from the lane's root,
and a bare path is under `yard/games/pelagic/`. Nothing is committed: the integrator commits.

The specification is `docs/yard/pelagic/mechanic/synthesis.md` (round 2; sections 3 to 6, 8, 11, 13 and 14), with the
late notes placed at T4. The contract is `docs/yard/harness/X4-contract.md`, with `Mechanic.measures` (LN2067).

## What I wrote: the contract

| Path | What it is |
|---|---|
| `bible/plan.ts` | The plan as data. `mechanics: { defining: "fall", risk: "ink" }`. Six growth systems, four archetypes (shoal, gorge, vent, ink), the hub `["the Gang page"]`, `scalesSaid` for the seven counts of 14.6. `PROMISES` holds 14.2's thirty, word for word, and promise 31 from LN2017 with a dated comment. Counts: acts 3, colours 3, cards 64, relics 22, enemies 26, encounters 20, bosses 3, statuses 9, growth 6, archetypes 4, routes 3, scalers 11, promises 31, forks 14, counts 6. |
| `bible/forks.json` | The 14 forks of 14.3, with 34 arms. Each fork has `from`, `measure`, `direction`, `player`, `population` and `arms` (`sets` by `tuning.mech.fall.*` or `tuning.mech.ink.*`). F3 gains the measure "share of quiet turns bitten", and F13 gains a `by-rule` arm (LN2073). The `job` has one chunk per arm on 200 dev seeds and runs `node games/pelagic/players/forks.ts`. It parses through `forksJob`. |
| `mechanics/types.ts` | Every shape the units share. Colours and mana (`Colour`, `ManaCost`, `ManaPool`). A card's `mech.fall` (`FallCard`: `kind`, `faces: ByTier<FallFace>`, `source`, `aim`). The closed `Clause`, `Trigger`, `Static` and `Keyword` unions. `PLAY`, the one card operation. Keepsakes (`KeepsakeRule`, `KeepsakeData`). Foes and cases (`FallFoe`, `FoeEv`, `HitFlag`, `FallCase`, `FightDeed`). The fall's state (`Follower`, `Source`, `FallState` with `orders`), its run state (`FallRun`: the kit), and the ink's state (`InkState`, `Bill`). The payload (`Order`, `KinBlock`, `FallPayload`, with `payloadText` and `parsePayload` written in full). Both modules' events (`FALL_EV`, `INK_EV`). `SCALE_COUNTS`. Both tunings (`FallTuning`, `InkTuning`, `PelagicTuning`). Each state is held to `Json` at compile time. |
| `mechanics/state.ts` | How each module reads the other, read-only: `fallOf`, `inkOf`, `fallRunOf`, `inksOf`, `inkedNow`. |
| `mechanics/fall/tuning.ts`, `mechanics/ink/tuning.ts` | Each module's numbers and switches, and their readers. Every fork's built arm is the default. Floor 6 (LN2083), Vent 4 (LN2075), and catch flat at 15, 30 and 100 (LN2068a). |
| `mechanics/unbuilt.ts` | `unbuilt(unit, what)`: the throw every stub body calls. The integrator deletes the file once no stub calls it. |
| `content/keys.ts` | The ids. `STARTER` (14 cards), the basics, `NAMED` (8.1's 38 by line), `SLICE`, the 12 named keepsakes, the six kinds of kin, `FIGHTS` (20, keyed by the story's chart keys, with act, tier and family), `FOES` (26), `KIT` (7), `STATUS`, `STATUSES_SHOWN` (9) and `STOP`. |
| `content/cards.ts` | The 46 named cards as `FallCard` data: 5 starter kinds, 3 basics, and the 38 of 8.1, at 8.1's names, costs and P/T. 13 cards carry their practised forms from 11.6. `UNPRACTISED` lists the cards whose two faces still match; the pool unit designs those forms. |
| `mechanics/fall/index.ts`, `mechanics/ink/index.ts` | Each module's member map, wired to its units' files. `rules` and `counts` are getters, so loading a module throws nothing before they are built. |
| Stubs with fixed signatures | `mechanics/fall/{data,floor,state,mana,cardop,hand,payload,round,block,turn,foes,rival,words,scales,value,counts,observe,run,gang,button,lean}.ts`, `mechanics/ink/{bill,fight,observe,value}.ts` and `players/{forks,measures,decks,record}.ts`. Each header says what its body does, and each body calls `unbuilt`. The owning unit replaces the bodies and keeps the exports. |
| `test/helpers/fight.ts` | Fights through the engine: `fightOf` (keepsakes, practised cards, kit, act), `nextFight`, `read`, `fallIn`, `inkIn`, `fallRunIn`, `edit`, `act`, `play`, `endTurn` (string or `FallPayload`), `inHand`, `flat`, `mechEvents`. |
| `tsconfig.json` | Now includes `players/`. |

`npx tsc -p games/pelagic` is clean, and `vitest games/pelagic` passes 104 of 104 (the T3 document tests are
unchanged). `pnpm yard check --stage T4 --game pelagic` fails as it should at this point, on the two gates whose
inputs the units write. `engine.promise-examples` fails because no test names promises 1 to 31 yet, and
`mechanic.contract` fails because the pack's rules are still the scaffold's `case`. Eight checks pass on the scaffold's
pack: `content.board-ways`, `content.map-made`, the band `content.card-words`, `mechanic.scales`,
`mechanic.scales-said`, `page.look-alike`, `research.entries-list` and `research.names-list` (2,681 examined). They
read the real pack after the join. I did not run `pnpm game`: that is the integrator's.

## The shapes, in short

- **A card is data, and its face is one operation.** Each face carries core's `pocket` and `{ op: "mech", id: "fall",
  ev: PLAY, n: 0 }`, with `target: { sel: "chosen" }` when the card is aimed. Its cost is 0: core spends no energy, and
  the fall pays the mana. `fall.cardOp` plays the whole card from `mech.fall` at the tier played. It pays first, then
  lays a source, joins a follower or does the clauses in order. `cardDefOf` (`fall/data.ts`) builds every core card,
  so no unit builds a card by hand.
- **`doClauses` is the one place a clause is done.** Tricks, `joins`, `dies`, `strikes` and turn-end triggers all go
  through it.
- **A lasting rule is read where it is used (LN2017, promise 31).** Lantern Shark, the Pelican Eel, keepsakes and
  Glowing are read in `powerOf` and `toughnessOf` from the floor as it stands. Nothing is stamped on a body as it
  joins.
- **Followers are the module's, and foes are the chassis's.** A hunter and its kin are core foes. Their strikes are
  `attack` with `HitFlag`s, a Call is `summon`, and Eat, Grow and Guard are the fall's `enemyOp`. Grown and Bold are
  also core `hitBonus` statuses, so the strike an intent shows is the strike that comes. Dazzled and Grabbed are core
  statuses, and Grabbed uses `hesitate`.
- **`sinkTheDead` runs first in every fall call (6.4 item 3).** A foe that died since the last call sinks. When the
  hunter falls, the kin flee in the same call.
- **The payload is the turn.** `<id>:<s|g|e|t|w>[>strike],…;ink;bite;spend:a.b` is parsed only by `parsePayload`. The
  orders are kept in `orders` for the hunt's turn, where `fallBeforeBlock` sends each strike to its guards.
  `kinBlocks` is the one rule for blocks, so the blocks drawn before End turn are the blocks that happen (promise 9).
  The search's `grow` changes one order at a time in every place (growth in every order).
- **The ink reads and never writes (L62, promise 17).** It reads `;ink` from the payload it hears. It bills through
  the draw, `loseHp` (never below 1) and Inked on Maren. The fall calls the pure `inkRefused` (`ink/bill.ts`) to refuse
  an ink she could not pay. It runs nothing of the ink's.
- **Run state is the kit alone.** The fall's floor, food, Grown, Bold and the inks end with the fight (promise 18).
- **Measures (LN2067).** `fallFellToWin` names the hunter, and `measures: { stress: "named", baseWindow: "late",
  strikesFrom: 2 }`. A follower joins new on turn 1 and can strike on turn 2 (promise 4), so `strikesFrom` is 2.
- **Counts (14.4, LN2078).** The fall has mana, fall, grown, put-down and bold. The ink has inks. Only mana (`"mana"`)
  and fall, grown and put-down (`"the fall"`) name a core mechanic. Bold and inks name none, so the plan's core
  mechanics are the ones the pool acts on.

## The units

Fourteen units. No two share a path, and each writes only its own paths.

The contract files belong to no unit: `mechanics/{types,state,unbuilt}.ts`, `mechanics/fall/tuning.ts`,
`mechanics/ink/tuning.ts`, `content/{cards,keys}.ts`, `bible/plan.ts`, `tsconfig.json`, `test/helpers/fight.ts` and
`test/story.test.ts`. A unit that finds the contract wrong works to it as written and says in its result exactly what
change it needs. The integrator makes contract changes.

Rules for every unit:

- Name each promise's example `promise N: ...` in a test title, and each deliberate break `break: ... caught by ...`.
  `engine.promise-examples` reads every file in `test/`, comments included, so name no promise number past 31.
- Write an example as a function of the thing it tests. The break's test then runs the same example on a planted copy
  and expects it to fail.
- Keep the tests that `pnpm game` runs fast (`loop.game` in `yard/harness/targets.ts`). Put anything that plays more
  than a handful of fights in a `*.soak.test.ts` file.
- Use dev seeds only. Search every new player-visible name with `yard/tools/research/names.py`. No key carries a cast
  name or a word of the title (`test/story.test.ts`).
- Build each rule as round 2 settled it (LN2084). Maren has 80 health and heals to nine tenths at each act's seam, and
  a run starts with 60 catch (16 #34). An ink is refused against her health after the halved shown strikes (promise
  16). Black Water's kill of the hunter sends the kin off at once (`sinkTheDead`). Jet aims at any foe.
- Until the pack lands, test through `test/helpers/fixture.ts`, the fall-play unit's small game. After the join, the
  pack's `game` replaces it.
- If a test needs a sibling's stub filled, write it now and run it once the sibling lands. If it still throws when
  you finish, leave it in and list it in `left`.
- Run `pnpm yard check --stage T4 --game pelagic` in the lane.

### Unit `core-asks`: core's part (LN2066, LN2068)

Paths: `yard/packages/core/**`, `yard/packages/protocol/**`. Write nothing under `yard/packages/sim/src`.

Each item goes in a commit of its own that names the gap. Each has a test that every other game's pack plays exactly
as before, with the same keyed rolls, offers and map.

1. The reward roll's weight (T3-weights, T3-reward-weight, narrowed by LN2068a). Add an optional defining-module
   member, `offerWeight(game, run, card) => number`, where absent means 1. Read it in `yard/packages/core/src/run/rewards.ts` for the reward
   roll only. The shop's shelves are the trunk's.
2. T3-settings. Add a repeatable setting between fights, listed in the observation and the text game but not in
   `legalActions`, and taken through `legalAction(key)`, so no bot and no contract walk loops on it. Basics stay out
   of paid removal and practice, for example through a card flag.
3. T3-button-screens. `HubAt` gains the shop and the removal screen.
4. T3-ways in its smallest form. Add an event stop kind that does nothing of the chassis's own and whose ways are the
   module's forced hub offers. T3-page's tips and fresh-case rows wait, and are named open.
5. Kin-only aim (my addition). `aimable` gains the card being aimed (`card?: CardUid`, ignored by every other game), so
   Grab and Long Jet cannot aim at the hunter.

The integrator wires 1 into `fall/index.ts` (`offerWeight: leanWeight`) after this unit joins.

### Unit `fall-play`: the floor, mana, a card's play and the hand

Paths: `mechanics/fall/{index,data,floor,state,mana,cardop,hand}.ts`, `test/helpers/fixture.ts`,
`test/{data,floor,mana,cardop,hand}.test.ts`.

`helpers/fixture.ts` is a small game of its own. It has the scaffold's chassis (`yard/harness/scaffold/content/index.ts`),
the real `fall` and `ink`, `NAMED_CARDS` through `cardDefOf`, the 12 keepsakes as relics with empty passives, and a
hunter with kin whose moves are fixed: a plain strike, an Eat, a Call and a dark strike. It exports the game, so the
other units' tests do not wait on the pack. Make `rules` and `counts` plain members of `index.ts` once they are built.

Promises: 1, 2, 3, 4, 6, 12, 19, 22, 26, 28, 29, 31.

Breaks: a second source laid in a turn (1); a pip paid by another colour (2); a source's card dealt again from an empty
deck (12, 29); Lantern Shark stamped at join, so a follower joining later misses it (31); a card without `pocket`
(caught by `fallCheck`, 28).

### Unit `fall-round`: the turn's end, the blocks, the hunt's strikes, the turn's start

Paths: `mechanics/fall/{payload,round,block,turn}.ts`, `test/{payload,round,block,turn}.test.ts`.

Promises: 5, 7, 9, 10, 11, 13, 14, 23, 30. Promise 13 is tested with the never-striking player. Bold fires on no turn
number and never on a turn when no follower could strike.

Breaks: blocks that differ from the drawn ones (9); a guard that deals back to the hunter (10); Bold on a turn with no
possible striker (13); a Bite at its price (14); a `grow` that adds in one order only (caught by sim `grow-order`).

### Unit `fall-hunt`: the hunt

Paths: `mechanics/fall/foes.ts`, `test/foes.test.ts`, `test/helpers/foes.ts`.

Build each `FoeEv` and `HitFlag` as types.ts words it. `helpers/foes.ts` holds one test foe for each event over the
fixture game. Under F1's `rival` arm, call `rivalIntents`.

Promises: 8, 24, and 25. For promise 25, plant each driven state and play it with the searching player (`makeBot(game,
{ bot: "t2" })`) to a win or a loss inside the turn limit: a wall of kin, a full fall under an Eat, an empty floor, and
Bold.

Breaks: a hunter that heals (8); a hidden number on a lit floor (24).

### Unit `rival`: F1's deck foe

Paths: `mechanics/fall/rival.ts`, `test/rival.test.ts`.

Under `foe: "rival"`, the hunter plays a public hand from a small deck the case names. Its ramp rides Bold and never a
turn count (LN2081).

Break: a ramp on a turn count.

### Unit `fall-words`: words, scales and terms

Paths: `mechanics/fall/{words,scales}.ts`, `content/terms.ts`, `test/{words,scales,terms}.test.ts`.

Word every card at both tiers and every keepsake. A practised card's words say what its plain form does not (promise
27). A card says only the counts `fallScales` names, in `scalesSaid`'s words. Look-alike cards open with distinct
first sentences. Every card stays inside `cards.words`. `content/terms.ts` exports `terms` in the GameTerms shape: 13's
terms, one rule a sentence with the subject named again (LN2039, LN2046, LN2060a). Ask `T4-terms` moves it to
`wiki/terms.ts`.

Breaks: a reader's statement dropped (caught by `mechanic.scales-said`); two cards opening alike (`page.look-alike`); a
card over budget (`content.card-words`).

### Unit `fall-value`: worth, progress, counts and screen

Paths: `mechanics/fall/{value,counts,observe}.ts`, `test/{value,counts,observe}.test.ts`.

Write the five counts of 14.4 to its table, and correct any claim that play does not show. `FallView` is the screen's
contract with the graphics lane. Value is shown by behaviour, never by a win rate. Name Hot Plume as the strongest card
on the whale (LN2075).

Breaks: a `value` that writes what it reads (caught by `mechanic.contract`); a `progress` that falls.

### Unit `ink`: the risk module

Paths: `mechanics/ink/{index,bill,fight,observe,value}.ts`, `test/{ink,bill}.test.ts`.

Promises: 15, 16, 17. Under promise 17, every member runs while `mechanic.contract`'s L62 guard compares the fall.

Breaks: an ink that writes the fall (L62); a bill below 1 health (16).

### Unit `fall-run`: the kit, the Gang page, the button and the lean

Paths: `mechanics/fall/{run,gang,button,lean}.ts`, `test/{run,gang,button,lean}.test.ts`.

Promises: 18, 20, 21. The button is a finite offer that the players may leave (`leave.worth`). Adding and removing
basics becomes core's setting once core-asks lands it. The Unknown ways are forced offers on core's event stop, and no
way hands a card over except for a card given up or at the cleaners' price.

Breaks: food carried between fights (18); a lean weight of 0 (21).

### Unit `pool`: the slice's other cards and keepsakes

Paths: `content/{pool,keepsakes}.ts`, `test/pool.test.ts`.

The pool unit writes 18 new cards (11.4, LN2063a, LN2079). Six are sources beyond the basic: Reef Edge, Drop-off,
Hot Seep and three seams. The other twelve are Glow 3 followers and 2 tricks, Drift 2 followers, and Heat 4 followers
and 1 trick. With them, each colour holds 14 cards (8 followers, 4 tricks and 2 sources). It also writes the practised
forms of `UNPRACTISED`, the ten new keepsakes (8.3) and the two boss keepsakes. All of it is data in the contract's
shapes, from the closed clause list (LN2068b), and every card that reads a count has makers among the commons
(LN2013). The integrator joins the keys into `content/keys.ts`.

### Unit `hunts`: foes, fights and the kit

Paths: `content/{foes,fights,kit}.ts`, `test/hunts.test.ts`.

The 26 foes and 20 fights of `keys.ts`, each fight with its `mech.fall` (the whale's 20 food, the kit, the deeds), and
the seven kit pieces. Use the T3 simulation's numbers where the page leaves one open.

### Unit `pack`: the game

Paths: `content/{index,map,statuses}.ts`, `test/{pack,game,example,plan,promises,map}.test.ts`, and the T3 document
tests `test/{mechanic-contract,mechanic,mechanic-words}.test.ts`. Repoint those tests' `scaffoldGame` import to
`yard/harness/scaffold/content/index.ts`.

The pack writes the tuning in full, with every fork path present. It writes the map with an elite beside a plain way
(`content.board-ways`), Unknown stops by the story's counts (LN2043), and the 9 statuses. The example is section 9's
`a1-shark` fight. Catch stays flat, with one shop shelf.

### Unit `forks`: the probes' players

Paths: `players/**`, `bible/forks.json`, `test/forks.test.ts`.

`players/forks.ts` runs each chunk's command as `job` writes it. Time one run of each kind, then set
`chunkThreadSeconds`, `wallBudget` and the job's `what` from those times. Change nothing else in forks.json.

### Unit `docs`: as built

Paths: `docs/yard/pelagic/mechanic/as-built.md`.

Write one line per rule the units built differently from the synthesis, or settled where the synthesis left it open
(LN2084). Each line names the rule, the unit and the file.

## For the integrator

- Join in this order: core-asks, fall-play (its fixture first), fall-round, fall-hunt, rival, ink, fall-words,
  fall-value, fall-run, pool, hunts, pack, forks. Docs can join at any point.
- Dependencies:
  - `fallTurnEnd` calls `spendExtra`, `doClauses` and `sinkTheDead` (fall-play), and `kinBlocks` and `strikePower`.
  - `fallEndTurn.problem` calls `inkRefused` (ink).
  - fall-run's Gang page and lean need core-asks' items 1 to 4.
  - The pack needs the pool and hunts.
- Run every unit's tests at the join. Then run `pnpm game --game pelagic` and `pnpm yard check --stage T4 --game
  pelagic`.

### Content to set when the trunk's ranges and second shelf land (LN2068a, 11.5)

- **Fights pay** 10 to 20, hard fights 25 to 35, and a boss 95 to 105.
- **The clean-out** costs 75, and 25 more each time.
- **Cards cost** 45 to 55 (common), 68 to 82 (uncommon) and 135 to 165 (rare).
- **Keepsakes cost** 143 to 157, 238 to 262 or 285 to 315.
- **The shop's first shelf** holds five coloured cards by the shop's lean.
- **The second shelf** holds one card of a colour the deck lacks and one of Maren's own (`NAMED.own`), with three
  keepsakes and one clean-out she may back out of.

Every figure must be checked on the reference game's wiki before it is written (LN2063e).

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A card is `mech.fall` data with one PLAY operation; clauses are a closed union | Core ops for each clause on the face | Mana is paid by the fall before anything (6.1 `cardOp`); LN2063c (both tiers as data); LN2068b (few new mechanics) | Write clause ops in `cardDefOf` |
| A lasting rule is read at use, never stamped (promise 31 added from LN2017) | Stamp at join | LN2017 is placed at T4 | Remove promise 31 and the header rule |
| Grown and Bold are also core `hitBonus` statuses | Module numbers with intent text | Promises 9 and 13: what is shown is what comes | Drop the statuses; the fall's `hitWords` says the rise |
| Counts name core mechanics "mana" and "the fall" only | "ink" as a core mechanic | LN2078: ink and Bold have no makers in the pool | Set `mechanic` on bold and inks |
| 18 new cards: 6 sources and 12 others | 11.4's words, "three sources" | 11.4's arithmetic (14 a colour, 2 sources a colour) gives 6 | Change `SLICE` |
| Catch flat at 15, 30 and 100 until the trunk's ranges | Ranges now | LN2068a | Set the ranges when core has them |
| F3 gains a measure; F13 gains `by-rule` | 14.3 as written | LN2073 | Edit `forks.json` |
| Kin-only aim through core `aimable(…, card)` | Refuse at play, or retarget to the biggest kin | Core's `aimable` has no card; LN2066 holds T3-follower-aim only | Drop item 5; Grab and Long Jet aim at any foe |
| Terms in `content/terms.ts`, with ask `T4-terms` | Write `wiki/terms.ts` | `wiki/**` is the words lane's | Words declines; terms move with the lane |
| Unknown ways are forced hub offers on a bare core event stop | A full event system | LN2066 item 4: the smaller way | Build T3-ways whole |
| The settings member is never in `legalActions` | A hub offer | A repeatable offer loops the bots and the contract walk | Drop it to a finite offer |
| `forks.json` belongs to the forks unit for its timing | A contract file | It holds the only timing the unit can measure | Move it to the contract list |
| Docs write a new `as-built.md` | Edit the synthesis | The synthesis is T3's record | Fold it into the synthesis |

## Late notes

`late-notes.md` held 85 rows at every read, the last before this report included. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN2001 | not mine | T2's: the title. |
| LN2002 | not mine | T1's: the theme. |
| LN2003 | taken | Sources, colours, followers and tricks in one deck, in Magic's rules a player knows, with nothing of Magic's own (`types.ts`, `cards.ts`). |
| LN2004 | taken | `STARTER` in `keys.ts`. |
| LN2005 | taken | Basics added and removed between fights: core-asks item 2, `gang.ts`. |
| LN2006 | taken | The button: `button.ts`, promise 20. |
| LN2007 | not mine | T1's research; `button.ts` follows its rule. |
| LN2008 | taken | The lean: `lean.ts`, core-asks item 1, F8 and F12. |
| LN2009 | not mine | T7's phone build. |
| LN2010 | not mine | T7's wiki in the game; T4 writes its terms. |
| LN2011 | taken | Every rule word is a term: `content/terms.ts` and ask `T4-terms`. |
| LN2012 | not mine | W1's tutorial. |
| LN2013 | taken | The pool unit gives every reader makers among the commons. |
| LN2019 | not mine | The King Below's, per LN2022. |
| LN2014 | taken | Six bridges, Glow and Heat joined by Pyrosome and Hot Light (`NAMED.bridges`). |
| LN2015 | taken | Unknown ways are two or three forced offers, and none hands over a card (promise 21). |
| LN2016 | not mine | T7's screen. |
| LN2017 | taken | Promise 31, statics read at use (`floor.ts`). |
| LN2020 | not mine | The King Below's, per LN2022. |
| LN2018 | not mine | T6's look. |
| LN2021 | not mine | The King Below's, per LN2022. |
| LN2022 | taken | LN2019, LN2020 and LN2021 are listed as not mine. |
| LN2023 | not mine | T1's brief. |
| LN2024 | not mine | T1's research; F1 carries both foes. |
| LN2025 | not mine | T1's references. |
| LN2026 | not mine | T1's list. |
| LN2027 | taken | Own colours (Glow, Drift, Heat), names and cards (`cards.ts`). |
| LN2028 | taken | Sources and spells in one deck, colours, and a button (`types.ts`). |
| LN2029 | taken | F1 with the `rival` unit. |
| LN2030 | taken | Basics free and the button: core-asks item 2, `gang.ts`. |
| LN2031 | taken | Stated weights in `lean`, never 0 (promise 21). |
| LN2032 | taken | Every rule word is a term: `content/terms.ts`, ask `T4-terms`. |
| LN2033 | not mine | T6's pictures. |
| LN2034 | not mine | T6's comparison. |
| LN2035 | not mine | T7's look in code. |
| LN2036 | not mine | Codex seats'. |
| LN2037 | not mine | T6's way of running. |
| LN2038 | not mine | T7's stage. |
| LN2039 | taken | GameTerms in `content/terms.ts`, re-exported through `wiki/terms.ts` by ask. |
| LN2040 | not mine | T6's folders. |
| LN2041 | not mine | T3's; the lean and F12 measure it at T5. |
| LN2042 | taken | `FightDeed` and `deedPays` (`run.ts`). |
| LN2043 | taken | The pack places Unknowns by the story's counts. |
| LN2044 | not mine | T6's pictures. |
| LN2045 | not mine | T7's screens. |
| LN2046 | taken | Terms found by path; asked of words. |
| LN2047 | not mine | T6's seats. |
| LN2048 | not mine | T7's frame time. |
| LN2049 | not mine | T7's flat stage. |
| LN2050 | not mine | G1's hues. |
| LN2051 | not mine | G1's models. |
| LN2052 | not mine | T7's cost marks; `ManaCost` gives the data. |
| LN2053 | taken | Ask `T4-snow-word` to graphics (`skin/ui.ts`). |
| LN2054 | not mine | T7's mark. |
| LN2055 | not mine | T7's browser. |
| LN2056 | not mine | T7's readings. |
| LN2057 | not mine | T3's reading. |
| LN2058 | not mine | T5's probes. |
| LN2059 | not mine | T3's; the synthesis took it. |
| LN2060 | taken | Words in the rule's terms, plain, and Hot Plume named (fall-words, fall-value). |
| LN2061 | not mine | T7's screen text. |
| LN2062 | taken | Practised forms (F10) and the shop lean (F12) as built arms. |
| LN2063 | taken | The slice whole (pool unit), both tiers as data, the shop and clean-out content set down above, and ranges to verify on the wiki. |
| LN2064 | not mine | T7's slice. |
| LN2065 | not mine | T5's probe. |
| LN2066 | taken | The core-asks unit, items 1 to 4. |
| LN2067 | taken | `measures` and `fellToWin`; `strikesFrom` 2. |
| LN2068 | taken | Catch flat and one shelf, the ranges written down, the reward weight in `yard/packages/core/src/run/rewards.ts`. |
| LN2069 | not mine | T5's reading; the first ink is given (`ink.first`). |
| LN2070 | not mine | T5's reading. |
| LN2071 | not mine | T5's. |
| LN2072 | not mine | T5's. |
| LN2073 | taken | F13 `by-rule` arm and F3's quiet-turns measure. |
| LN2074 | not mine | T5's. |
| LN2075 | taken | Vent 4; Hot Plume named (fall-value). |
| LN2076 | not mine | T5's. |
| LN2077 | not mine | T5's; F5 carries the Eel. |
| LN2078 | taken | Counts name only mana and the fall. |
| LN2079 | taken | 56 cards whole, six sources (pool unit). |
| LN2080 | taken | Feather Star and Pick Through beside Whisk; F9. |
| LN2081 | taken | The deck foe's ramp rides Bold (`rival.ts`). |
| LN2082 | not mine | A3's keepsake sizes. |
| LN2083 | taken | Floor 6 (`floor` tuning). |
| LN2084 | taken | Rules as round 2 settled them, in the rules for every unit; the docs unit records them. |
| LN2085 | not mine | T5's. |

## Done and open

Done: the contract compiles, the existing tests pass, and the units are split with no shared path. I filed two asks:
`T4-terms` to words and `T4-snow-word` to graphics.

Open:

- `engine.promise-examples` and `mechanic.contract` fail until the units land.
- core-asks item 5 is my addition beyond LN2066.
- The catch ranges have not been checked against the reference game's wiki (LN2063e).
- T3-page's tips and fresh-case rows wait for a later stage.
- The pelagic rows of T3-settings, T3-ways, T3-weights, T3-reward-weight and T3-button-screens stand open to harness.
  The core-asks unit closes them by its commits.
