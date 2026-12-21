# T4 r4 p0 architect: the bar, the ride and the gods in text

The lane is `yard-trunk-lanes/only-skating/gameplay` at `16dda6b27` (`pnpm yard stage where T4 --game only-skating`).
Every path below is from that folder's root; a bare path is under `yard/games/only-skating/`. Nothing is committed.

The specification is `docs/yard/only-skating/mechanic/synthesis.md` (T3 round 5), with the T3 r5 referee's notes for
T4 (LN649 to LN653) and the T4 rows from T2's referees (LN547 to LN550, LN634). The contract is
`docs/yard/harness/X4-contract.md`. The session arm's own data (blessings, Bailiff, spots, the run) is in
`docs/yard/only-skating/mechanic/attempts/session/rules.json`; a unit reads it there.

The last result, `run/results/T4/r1/` (the brief names `r3`, which does not exist), built round 2's mechanic. This round
replaces its rules: half turns, the bail, Hold, Breath, Winded, Ridden, the five gifts and the Bailiff who takes the gift
are gone (synthesis 17). Carried: the two modules and L62's reading, the payload shape (`land:<uid>`, `ride`), the
offer as a `hub` act with `leave` and Walk on, the parties' moves that still read the line, the Forewarned's hidden
intent, the button prices from `forecastTurn`, the fight helpers (`test/helpers/fight.ts`), the map and its kinds, the
fork job's shape, and every foe and fight key.

## What I wrote: the contract

| Path | What it is |
|---|---|
| `bible/plan.ts` | The plan as data (11). `mechanics: { defining: "line", risk: "debt" }`. Five growth systems, each with how it is reached. Six archetypes. Hub: the stash, a Rest, the pump room. The 53 promises of 11.2 as `PROMISES`. `scalesSaid` for the nine counts of 11.6. Counts: acts 4, archetypes 6, routes 6, scalers 10, growth 5, promises 53, forks 4; cards (58), relics (14), enemies and encounters read from `content/keys.ts`. |
| `bible/forks.json` | Four forks and 10 arms: `bargain` (session, codex; the owner's, no direction but "shown side by side"), `god-tricks` (lead, oneshot, off), `signature` (three, two, off), `spin-on` (tricks, all). Each has measure, direction, player, population and arms that set tuning paths. A job skeleton with one chunk per arm; unit `forks` times it. |
| `mechanics/types.ts` | Every shared shape, rewritten. Kinds and the bar (`Bar`, `leadOf`, `packBar`). God tricks. `SHAPE_KIND`. A card's `mech.line` (`CardLine`: points and symbols by tier, a reader, acts). Readers (`ReaderCount`, `SCALE_COUNTS`). Foe and case data (`FoeLine`, `FoeDebt`, `CaseLine` with the spot's kinds). The foes' words (`LineFoeEv`, `HitFlag`, `dueFlag`). `LineState`, `Landing` with its items, the payload, `LINE_EV`. Blessings by arm, `Debt`, `Seen`, `Offer`, `Receipt`, `DebtRun`, `DebtState`, `DEBT_EV`. The screens' `LineView`, `DebtView`, `EndPrice`, `LandPrice`. Both tunings and `SkateGameTuning`. Every state and view type is held to `Json` at compile time. |
| `mechanics/feats.ts` | The one function's shape (2.6): `settle(SettleIn) -> Settlement`, `counterWords`, `featsOn`, `seenOf`. |
| `mechanics/state.ts` | How each module reads the other, read-only: `lineOf`, `debtOf`, `debtRunOf`, `armOf`, `blessingsHeld`, `blessingWorks`, `blessingsCounted`, `debtsOwed`, `debtsLetGo`, `seenNow`, `bailiffsStanding`, `featsInput`. `featsInput` is the one list both the counter and the settlement read. |
| `mechanics/line/tuning.ts`, `mechanics/debt/tuning.ts` | Each module's numbers and switches at the synthesis's numbers. Built arms are defaults. Dated comments: the 720 (LN263, LN264, LN605), spin's figures (LN605), the closing-in hit (LN619), the spots (LN618), eight blessings (LN612). |
| `mechanics/line/index.ts`, `mechanics/debt/index.ts` | Each module's member map, wired to the unit files. |
| `content/keys.ts` | 58 card keys and the starter, 14 part keys. Foes: `owing` renamed `bought` (LN550), one Bailiff per god (`bailiff_<kind>`), `rails_bailiff`, `velvet`, `receiver`. Fights: the page, three bosses and `a4-park`. `STATUS` is `dues` alone. |
| Stubs with fixed signatures | Every unit file below. Each header names its unit and the promises it shows; each body throws "not built (T4 unit ...)". `CARD_DEFS`, `RELICS`, `lineCounts` and `debtCounts` return empty until built. |
| `test/helpers/fight.ts` | Its default debt run state, to the new shape. Shared; only the integrator edits it. |

`npx tsc -p games/only-skating` is clean on `mechanics/**` and `bible/**`. `content/`, `players/`, the client and the
old tests fail to compile until their units rebuild them, since they name the old rules. I did not run the gate: its
checks load the pack, which unit `pack` rebuilds.

## The shapes, in short

- **The line holds points in two parts and a bar.** `trickPoints` (cards that print, and what readers add) and
  `plainPoints`. Spin multiplies the first only (promise 11). The bar is `Record<Kind, number>`.
- **A reader reads the bar as it is played,** points and Block alike, never its own print (promise 18).
  `search.reorder` is set, so the turn search tries orders.
- **One reckoning.** `landing.ts` `landingOf` gives the landing item by item. `deal` deals that same landing, and
  `observe` words it (promise 3). Velvet's floor is in `deal`. Decay is the same: `bar.ts` `decayOf` is priced on the
  Ride on button and applied at the turn's start (promise 4).
- **The ride settles across three hooks** (9.1). In `turnEnd`, the closing-in hit is dealt or held and the ride's god
  trick is set. `afterHit` notes health taken and reads the Kick's and the Catch's flags. In `turnStart`, Grip is spent
  or she wipes out, then decay. Energy goes through `afterDraw` (LN344).
- **The feats have one function.** The line emits `landed` with the bar packed (`packBar`). The debt runs `settle` on
  it in its own `turnEnd`, from `featsInput`. The line words the counter from the same `settle` on the same input. The
  line names no debt (L62).
- **The gods.** The session arm brings each owed debt's Bailiff in on a fight's first turn (`addEnemy`). His manner is
  his god's: the Carver's sized into his hit, the Scab's rot in the debt's `beforeBlock`, the Kick's and the Catch's as
  `due-<kind>` flags the line reads. A blessing that changes the line is read by the line through `blessingWorks`. One
  that touches only the chassis is the debt's.
- **Act 4 is built as rules and a case** (`a4-park`): Velvet's floor, the Receiver, `skate:<uid>`, the rails'
  Bailiffs. Tests fight it directly. The map deals it once ask `T2-fourth-act` gives core a fourth act. Core's `ActNo`
  cannot grow from this lane: `content-anchor` holds `Record<ActNo, ...>`, outside the lane.
- **The codex arm sits behind `bargain`.** Its line rules (52, 53), its feat order and its price at taking are built
  now. Its Bailiff's line, Rest service and reward-first wait on `T3-judge-line`, `T3-rest-service` and
  `T3-reward-first`.

### Which file reads each part and blessing

| Part or blessing | File (unit) |
|---|---|
| Bell-Metal Bearings, Again, the Ultimate bonus | `line/bar.ts` `printOf` (line-bar) |
| Organ Trucks, Brass Kicktail, a grind spot's Block | `line/bar.ts` `putOnBar` (line-bar) |
| Folded Deck, Afterglow's save, Edge's no spin decay, a flip spot | `line/bar.ts` `decayOf` (line-bar) |
| Slate Tape | `line/state.ts` `initLine` (line-bar) |
| Cracked Deck, Shrine Nose | `line/cardop.ts` (line-bar) |
| Night Wheels; Afterglow's energy; the wipe-out's energy | `line/cardop.ts` `lineDraw`, `lineAfterDraw` (line-bar) |
| the Dark God's Wheels, Trench Wheels, Edge's spin, Blood In | `line/landing.ts` (line-bar) |
| Wire Pads, Toe Caps, Foresight, Loophole, a Hands spot | `line/ride.ts` (line-ride) |
| Marble Bearings, Patchwork Deck | `line/payload.ts` `lineTurnEnd` (line-ride) |
| Frenzy, Callus, Overgrowth, More, Up the Sleeve, Regrowth | `debt/fight.ts`, `debt/run.ts` (debt-fight) |

## The units

Fifteen units. No two share a path. The contract files belong to none of them: `mechanics/types.ts`,
`mechanics/state.ts`, both `tuning.ts`, both `index.ts`, `content/keys.ts`, `bible/plan.ts`, `test/helpers/fight.ts`,
`tsconfig.json`. A unit that finds the contract wrong works to it as written and names the change it needs in its
result. The integrator makes the change.

Rules for every unit:

- Name each promise's example `promise N: ...` in a test title, and each deliberate break `break: ... caught by ...`.
  `engine.promise-examples` reads every file in `test/`, comments included, so name no promise past 53.
- Until the pool and the pack land, test on `test/helpers/fixture.ts` (unit line-bar's small game with cards of its own).
  After the join, test on the pack's `game`.
- A test that needs a sibling's stub filled is written now and run when the sibling lands. If it still throws when you
  finish, keep it and list it in `left`.
- A part of a promise that waits on an ask is a named `it.todo("promise N: ... waits on ask <id>")` beside the test of
  the part that is built. Name it in `open`.
- Use dev seeds only. Keep `pnpm game`'s tests fast; anything that plays more than a few fights goes in
  `*.soak.test.ts`. Take no name, figure or text of the theme's setting (LN266). No key carries a word of the title or
  a cast name. Copy no number of a target from `yard/harness/targets.ts`.
- Each obsolete test file in your paths is rewritten or deleted. A test from an earlier round guarding a class that
  still applies is carried; one whose rule is gone is dropped. Your result lists each.
- Run `pnpm yard check --stage T4 --game only-skating` in the lane once the pack loads. It writes its verdicts outside
  the lane.

### `core`: the run verbs core lacks (asks T3-most-health, T3-coin-shop)

Paths: `yard/packages/core/src/content.ts`, `yard/packages/core/src/run/rewards.ts`, `yard/packages/core/src/run/fence.ts`,
`yard/packages/core/src/run/most-health.ts` (new), `yard/packages/core/src/rng-keys.ts`, `yard/packages/core/src/index.ts`,
`yard/packages/core/test/{most-health,coin-range,shop-only}.test.ts`.

- A verb that lowers most health for the run, with health held under it and a floor, and one that raises it (Regrowth).
  It must be callable from `run.close` and from `hub.apply`.
- A fight's coin drawn from a range per tier by the run's seed. Make it an optional spread beside `Economy.gold`, so the
  other games and the wiki still read one number.
- Cards marked as sold only at the shop, which rewards never offer, and the shop's count of them. A removal price that
  rises each time, if core's does not.
- All of it is additive. Every other game plays as before: run core's and sim's tests and typecheck each game. Add no log
  event the client or the wiki must word. The module says the cut through its own `emitMech`.
- First read `run/asks.jsonl`. If the harness has answered either ask, use its answer and drop your own. Your result
  gives each ask's answer line for the integrator.

### `line-bar`: tricks, the bar and the landing

Paths: `mechanics/line/{data,state,bar,landing,cardop}.ts`, `test/{bar,landing,cardop,data}.test.ts`,
`test/helpers/fixture.ts`.

- Promises 1, 5, 9, 11, 12, 17, 18, 29 (spin step, grind Block, the Ultimate bonus), 30, 52.
- The fixture's own cards cover one trick of each kind, a two-kind trick, a plain card, a reader of each count, and the
  park's foes. It exports the game and defaults, so no unit waits on the pool.
- 7.2's ride is a fixture example: 13 points with four spins at a bowl lands 60 (session). The owner's numbers: 24
  points with four spins lands 96; with 6 plain points beside, 102 and not 120.
- Breaks: a reader that counts its own symbol (promise 18); a reader that counts a plain card; a landing that carries
  past Velvet (30); spin on plain points (11).

### `line-ride`: the end of the turn and the ride

Paths: `mechanics/line/{payload,ride}.ts`, `test/{payload,ride,godtricks,velvet,edges}.test.ts`.

- Promises 2, 6, 7 (an empty turn counts and is hit: LN652), 8, 10, 13, 14, 15, 16, 29 (flip saves, Grip off the hit),
  31, 32 (by arm: LN649), 39 (the menu always lists a landing while the line holds a card), 48, 53.
- 7.3's Dead Hang is an example, held and paid.
- Carry `test/edges.test.ts`'s classes that still hold. The Kick's and the Catch's flags are read in `lineAfterHit`
  (promise 26's test is debt-fight's).
- Breaks: a ride that loses the line (6); a closing-in count that a wipe-out resets (7); a held hit paid at a winning
  landing (14); two riding god tricks at once (16).

### `feats`: the one function

Paths: `mechanics/feats.ts`, `test/feats.test.ts`.

- Promises 19, 20, 21, 22 (the function half), and 50's built half: the codex order, any kind for any god, new debts
  first. The Bailiff's line itself is a todo on `T3-judge-line`.
- Show the owner's fixtures: `[4,1,1,1]` in Act 1 is an Ultimate and a Hat Trick. `[5,5,2,2]` in Act 2 is two 4x4s.
  Four of each in Act 3 is one Groove. Eight of each at the park is the 8x4. A second 720 in Act 1, after one let a debt
  go, lets none go. The counter's words agree with the settlement.
- Break: a counter that says one thing while the settlement does another (22).

### `line-foes`: the parties on the line

Paths: `mechanics/line/foes.ts`, `test/foes.test.ts`, `test/helpers/foes.ts`.

- Promises 39 and 42.
- Plant 4.3's soft-lock states (draft-codex): her last scoring card seized, polish every turn, no Grip and a full brood.
  The searching player plays each to a win or a loss inside the turn limit.
- The Teeming's `eat` is a move its intent shows, never "after two turns" (LN651). Each party's move from 2.12 is refit
  to a line that is never lost.
- Asks `T7-foe-words`, `T7-penance-sum` (the view carries `tricksThisTurn`) and `T7-ridden-forecast` (Ridden is gone).
- Break: a grab that forbids the landing too (39 and `fights.every-fight-ends`).

### `line-words`: the cards', parts' and rules' words

Paths: `mechanics/line/{words,scales}.ts`, `test/{words,scales}.test.ts`, `test/fixtures/**`.

- Promise 18, the scales half.
- Word every card at both tiers and every part. A reader names its count in `plan.scalesSaid`'s words and no other.
- A card says what it does in the rule's words and does not explain the mechanic (LN495). One word means one thing
  (LN450). No blessing is named Grip, none says Hold, and the energy blessing is not Speed (LN637).
- Rewrite any of the pack's words that stack clauses with "and" or end on a made-up saying (LN494).
- Asks `T7-part-words` and `T7-cold-words` (the pack's words).
- Breaks: a reader's statement dropped (`mechanic.scales-said`); two cards opening alike (`page.look-alike`); a card past
  the budget (`content.card-words`).

### `line-view`: worth, counts and what the screen shows

Paths: `mechanics/line/{value,counts,observe}.ts`, `test/{value,counts,observe}.test.ts`.

- Promises 3, 4, 22 (the counter on the screen equals the settlement, through the engine) and 40.
- The nine counts of 11.5 with sentences and claims, read in play. `line` states `empties: "turn-end"`; `held` states
  `lands`.
- `value` is shown by behaviour, never by a win rate. With it, the searching player rides a line under cover where it
  lands without it.
- Breaks: a `value` that writes what it reads (`mechanic.contract`); a `progress` that falls (40); a Ride on price that
  leaves out decay (4).

### `debt-fight`: the gods in a fight

Paths: `mechanics/debt/{fight,bailiff,run}.ts`, `test/{debt,bailiff,cut,breath}.test.ts` (`breath` is deleted).

- Promises 23, 25, 26, 27, 28, 43, 44, 45, 46, and 51's built half: the codex arm takes no cut and a debt stays.
- 7.1's two debts at The Stair in the session arm is an example on the fixture.
- The chassis blessings: Frenzy, Callus, Overgrowth, More, Up the Sleeve and Regrowth. If Up the Sleeve needs a cost
  hook core lacks, name it in your result.
- Breaks: a write of the line's state planted in each debt member, and in a `cleared` say (L62 and `mechanic.contract`'s
  plant); a Bailiff who takes a blessing (25); a cut under the floor (46).

### `debt-hub`: the offer, the weighing and the gods' view

Paths: `mechanics/debt/{hub,weigh,value,observe,blessings}.ts`, `test/{hub,weigh,debt-value,blessings}.test.ts`.

- Promises 24 (each blessing taken is a debt her next fight pays: LN262), 33 (the offer beside the first selection), 47,
  and 49's built half: the price at taking. The Rest's service is a todo on `T3-rest-service`.
- Blessings data, both arms (`blessingsOf`).
- LN345: `weigh.ts` states the rule that makes `fightCost`. Promise 24's run plays the run policy and the lookahead over
  20 seeds. Each takes fewer blessings than it is offered and more than none.
- Ask `T7-story-ids` (the gods' line ids).
- Breaks: a write of the line's state in an offer's `apply` (`mechanic.contract`); an offer listed on a plain stop (24);
  a third blessing in an act (24).

### `pool`: the cards and parts

Paths: `mechanics/line/cards.ts`, `content/parts.ts`, `test/pool.test.ts`.

- 6.3's 54 cards and the four readers, and its 14 parts.
- Replace the ten fixes that raise a number alone (Scout, Mixtape, Wind Up, Carve, Rail Ride, Dig In, Grinder's Due,
  Hold Tight, Late Grab, Showboat) with a cost, a symbol or a clause each (LN650, LN529). Promise 36 is the data test.
- Grind cards carry Block (LN607).
- Search every new player-visible name with `yard/tools/research/names.py`: cards, parts, the god tricks, the blessings,
  "signature line" (synthesis 18).
- Break: a fix that raises a number alone (36).

### `pack`: the pack, the run and the whole game

Paths: `content/{index,map,intro}.ts`, `bible/screens.json`, `test/{pack,game,plan,promises,map,story,example,run}.test.ts`,
`test/game.soak.test.ts`.

- Promises 33 (three random parts, pick one), 34, 35, 37, 38 (the content scan), 41.
- The pack: the economy of 2.11 (70 health, 99 coin, coin ranges, the shop's seven cards with two shop-only, three
  parts, removal at 75 and 25 more each time, the prices, the Rest's 30%), the statuses, the tuning in full, the words,
  and `rules` with both modules.
- The map keeps `opens: "fork"` (LN547). The tip points by reach (LN549). The first selection's screen mark changes
  (`bible/screens.json`, `test/story.test.ts`). Ask `T7-home-order`.
- 7.1 to 7.3 on the real pack in `test/example.test.ts`.
- Breaks: a fight whose pay grows with its length (37); a status with a turn count (38); counts unequal to the pack
  (`plan.test`); a map with a fault (`content.map-made`); a day with one way on (`content.board-ways`).

### `acts`: the parties' fights and the Last Park

Paths: `content/{act1,act2,act3,gods,park}.ts`, `test/{acts,park}.test.ts`, `bible/story.ts`,
`docs/yard/only-skating/story/synthesis.md`.

- Each fight's spot kinds (`kinds[0]` its shape's; more spots than not wear two; LN616).
- The four Bailiffs with `mech.debt.god` and their flags (`content/gods.ts`).
- The Last Park's case and foes (`content/park.ts`): Velvet, two rails' Bailiffs, the Receiver. It is not dealt by the
  map until `T2-fourth-act`. Record LN634's seam heal there for when it is.
- Each fight's way in and optional trick from the bible (LN548). LN550: rename `fightOwing` and `BAIL_OWING`, the story
  header's count, and the story synthesis's quote.
- Asks `T7-act-seams` and `T7-act3-ending`.
- Break: a party whose move is missing from its fight (`acts.test`).

### `forks`: T5's measuring job

Paths: `players/{forks,measures,decks,record,census}.ts`, `bible/forks.json` (its `job` only),
`test/{forks,measures,probes-t5,probes-t5-r2,probes-t5-r3,probes-t5-r4}.test.ts`.

- `forks.ts` plays each arm on its population. `decks.ts` holds the plans: a strict one-kind deck of each kind, one kind
  and a splash, an even mix, and the 540 census decks. It also holds the waiters: a grind waiter and a Hands waiter
  (LN644).
- Time one chunk and set the job.
- Carry each T5 probe test whose class still holds on the new rules; drop each whose rule is gone, and list it.

### `client`: the client on the new views

Paths: `yard/games/only-skating/client/**`.

- Bring every page to `LineView` and `DebtView` with the shell's own parts, so every page works and says true things.
  That means the bar of four kinds with Grip beside it (LN600), both buttons' prices in words (LN502), and the counter
  under the bar with outlined symbols. Also the held count, the god trick named on a ride, the Ultimate's word on a
  landing (LN509), and eight blessing places with cracks.
- Landing on a foe is the gesture a person tries, and the screen shows where the line can go (LN503).
- A rule word shows its tooltip and opens its wiki page (LN496), through the shell. What the shell lacks is an ask to
  `harness`. How pages look is T7's.

### `docs`: the mechanic's page

Paths: `docs/yard/only-skating/mechanic/synthesis.md`.

- Section 1's sentence holds in both arms (LN653).
- Promise 32 is worded by arm (LN649). Promise 36's fixes, the Teeming's move and the codex line's end follow the plan
  (LN650, LN651).
- A short note records what T4 built and what waits on asks.

## Decisions made where the owner might have been asked

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| A reader reads the bar as it is played, points and Block alike | count points readers at the landing | 2.1 and 4.1: "Block and Grip come as the card is played", "readers pay Block for it as a card is played"; one reading for every reader | count at the landing in `line/cardop.ts`; promise 18 stands |
| The ten number-alone fixes become cost, symbol or clause fixes | reword promise 36 | LN650; LN529 "these upgrades kinda suck" | restore 6.3's fixes in `line/cards.ts` and drop "never a number alone" |
| The Teeming eat the spot's bonus by a move their intent shows | "after two turns" | LN651; L75 | `line/foes.ts` `eat` |
| Act 4 is built as rules and a case fought in tests, and the map does not deal it | wait for Act 4 entirely | `ActNo` 4 breaks `content-anchor`'s `Record<ActNo, ...>`, outside the lane; `T2-fourth-act` is open | answer `T2-fourth-act`; the pack then deals `a4-park` |
| Most health, the coin range and shop-only cards are built in core from this lane | wait for the harness | core is the gameplay lane's path (`lanes.ts`); `T3-most-health` offers it; `T4-incoming-payload` set the precedent | the harness answers the asks first; unit core uses its answer |
| Promises 19 and 24 name LN263 and LN262 | leave them unnamed | both rows are bound to `engine.promise-examples` (`engine.rule-unpromised`) | bind the rows elsewhere |
| Promises 49 to 53 stay in the plan; parts waiting on asks are named todos | drop them until the asks land | the synthesis's numbering is read by T5 and later stages; appending later keeps it, but the owner keeps both arms (LN559, LN636) | remove 49 to 53 from `PROMISES` |
| The line emits `landed` with the bar; the debt runs `settle` itself | the line emits `feat` events too | one source for the settlement; the line then names no debt (L62) | add a `feat` event in `line/payload.ts` |
| `none` is `ride` | an empty payload for an empty line | 2.1: "With nothing in the line she can only stay on, and it counts the same" | `lineEndTurn.none` |
| One Bailiff enemy per god | one Bailiff with his god as data | a figure per god's sign (LN617), and each manner a flag on his own attack | merge in `content/keys.ts` and `content/gods.ts` |
| No Lantern Man key yet | add it now | he has no figure or page line (ask `T3-page-adds`) | add `lantern_man` to `FOES` |

## Done

- Read the synthesis whole, its report, the referee's report, the T4 r1 architect's report, the late notes (230 rows),
  core's `Mechanic`, `CountDef` and `ActDef`, the `Plan` type, `promise-examples.check.ts`, the lanes' paths and the
  open asks.
- Wrote the plan, the forks, the shared types, the read helpers, both tunings, the keys, both member maps and every
  unit's stub with its signatures.

## Open

1. Act 4 is not dealt by the map until ask `T2-fourth-act`. The plan counts four acts; the content has three.
2. The codex arm's Bailiff line, Rest service and reward-first wait on `T3-judge-line`, `T3-rest-service` and
   `T3-reward-first`. Promises 49 to 51 are shown in part.
3. Which arm a check reads is ask `T3-arm-read`. Until it is answered, the checks read the session arm.
4. Unit core builds what `T3-most-health` and `T3-coin-shop` ask. If the harness builds it too, the integrator keeps
   one.
5. The Lantern Men and two more hard fights wait on `T3-page-adds`.
6. Every number is the throwaway's. T5 levels each act on the reference player (LN640).

## Left

- Every body: the fifteen units build them.
- The gate is not run. It loads the pack, which unit pack rebuilds.
- `run/changes.tsv` lines for the three moved examples (LN605's spin on trick points, LN619's count from the last
  landing, the codex arm's halved spin) are the integrator's.
