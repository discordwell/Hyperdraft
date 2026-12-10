# What the engine carries for beast, and what each kind of caging costs

Stage T1, research, for the third game (id `beast`), unit `house`. 2026-12-10. Subject: from the code only, what the
engine carries at the words lane's head and what each candidate kind of caging would cost. No web reading [read R30].

Code was read at the lane's head, `61ce7382b`. Delve's account of the engine was written at trunk `90876505` on
2026-12-08 [read R1]. Since then 95 commits touched `yard/packages/core`, and 68 files of `core/src` changed, 3,094
lines added and 539 removed [counted: `git log --oneline 90876505..HEAD -- yard/packages/core` and `git diff --stat
90876505 HEAD -- yard/packages/core/src` at the lane's head]. This file reads that delta and cites delve's file for
what still holds. One thing was run: delve's search probe, unchanged, on three games (section 4) [read R21].

Every claim carries one tag, by the architect's rule 3: `read` with a reference id from the table at the end,
`counted` with the method, `inferred` with what it follows from, `judged` for an opinion [read R30]. Sizes use delve's
scale: S under about 300 changed lines, M 300 to 1,500, L more than that or a design decision first; a size is always
inferred [read R1, sizes paragraph; R30].

## 1. Findings

1. **The mechanic contract is built.** A game's two modules (defining and risk) keep their own fight and run state as
   plain JSON in the save, end the turn on one payload string, may sell acts between fights, price their state at the
   search's leaf, word their cards, and run in a fixed order beside the chassis [read R2]. Delve's T3 to T5 grew it
   (X4, X4b, X4c, HG, HH) [read R2]. A new mechanic is now a module, not a change to core's types [inferred: R2].
2. **A fight still ends only by its room.** The room is cleared when no enemy stands and no wave is left; then each
   module may bring someone in (`cleared.say`), and then the fight is won [read R9, R2]. "A module still cannot win a
   fight by itself": the contract left `won` out [read R2]. So caging ends a fight today only if a caged thing leaves
   the board [inferred: R9, R2].
3. **Core already takes an enemy off without a kill.** Rule 58's flee removes the enemy, records it as defeated, logs
   `defeated` with `how: "fled"`, fires the `enemyDefeated` triggers and checks the room [read R8, R10]. The verbs
   `defeatEnemy` and `settle` are exported [read R12]. The `flee` operation is allowed in intents and case effects, not
   on cards [read R6]. The contract's list of verbs a module calls does not name them [read R2].
4. **A held thing can stay on the board and do nothing.** `hesitate(es, uid)` makes an enemy lose its next move, and a
   module may call it [read R12, R2]. A held thing that strains at its cage can do it through an intent `{ op: "mech" }`
   that reaches the module and hits no one [read R2, R6].
5. **A caged thing can become a named relic, not a named card.** A module pays rewards through `bonusRewards`, whose
   card grant is a choice by tier (normal, elite, rare, power), never a named card [read R6, R2]. A named relic has a
   verb, `giveRelic(sim, relic)` [read R13]. No exported verb adds a named card to the deck [counted: the exported
   functions of `core/src/run/*.ts`].
6. **Between fights a module can keep and sell, but not act by itself.** Its run state is closed on each won fight
   (`run.close`), shown on the run line (`run.carried`) and sold through acts the player takes (`hub`) [read R2]. There
   is no hook on a board day, and the run layer is still the chassis's lead board, 1,923 lines in `core/src/run`
   [counted: `wc -l core/src/run/*.ts`; read R20].
7. **A status is content now.** A game states its own table of statuses, each taking one of four behaviours (adds to
   hits, takes more, deals less, harm over time) [read R11]. "Held" is not among them, so a status that stops an enemy
   acting is a fifth behaviour in core [inferred: R11]. Delve's finding 3 ("a new status is an engine change") holds
   only for a new behaviour [read R1 finding 3].
8. **What still holds from delve's account.** One unit kind beside the player: `UnitRef` is player or enemy [read R7].
   Six screens: encounter, board, reward, fence, study, over [counted: the `Screen` union in R5]. The turn search's
   defaults: beam 10, cap 120, three chance samples [read R22]. Vocabularies: 37 operations (34 then, adding `mend`,
   `mech` and `tip`), 17 triggers, 17 static modifiers, 15 counts, 9 conditions, 47 event kinds (adding `mech` and
   `actEnded`) [counted: the members of each union in R6 and R7 at both commits]. Save schema 13 [read R5].
9. **On a board the search loses lines to its beam.** Delve's turn is one payload grown under T2's beam. On 313 of its
   decisions, a beam of 50 found a better turn than the default's 10 in 116 (37%): 30% of ordinary fights, 55% of
   elite fights, 50% of boss fights, with a median gap of 12 points of health where it was worse [counted: the probe,
   section 4]. On the first game's card tree at this head the share is 7.5%, against 8.8% in delve's account at
   `90876505` [counted: the probe; read R1 finding 10]. On beast's scaffold, a plain card tree, the wider beam never
   did better (0 of 287) [counted: the probe].
10. **Beast has no client yet, and the template draws no module.** The shell's template draws a fight on a row: plates
    with health bars, intent and status chips under figures, the hand, energy, piles and END TURN; a run layer as a
    grid; a `Counter` of a glyph and a number [read R16]. A module's state appears on screen only through the game's
    own views at T7 [read R3 §3].

## 2. What changed since delve's account

Caption: "then" [read R1, the finding named]; "now" [read the reference in the row].

| Delve's finding | Then (`90876505`) | Now (`61ce7382b`) | Read |
|---|---|---|---|
| 2, the first game's mechanic | Not a module; its state, action and view in core's types | Behind the contract as `case` (defining) and `drink` (risk); the end-turn action is a payload string | R2 |
| 3, closed vocabularies | A new status, screen or event is a core change | A status is content from four behaviours; screens and events still core's; module events are one kind, `mech` | R11, R7 |
| 4, units not built | No `mechanic.ts` (X4), no words as data (X3) | Both built; the shell (X5, X5b) built beside the first game's client | R2, R3 |
| 6, a pack on today's engine | The scaffold plays the first game's rules | A game with no energy pool hides energy; a case may have no step and is won by clearing the room | R2 |
| 8, structures with health: L | `UnitRef` is player or enemy; attacks always hit the player | Delve's walls are module state; a hit meets each module's `beforeBlock` first, which may take it or send it past Block | R2, R18 |
| §3, a row of places: M | No board | Delve's course: a row in the module, filled by the payload and grown under the beam | R2, R18 |
| §3, crafting between fights: M | A new screen kind | A module's `hub` acts on the board day, with a price and what each gives | R2 |
| §3, a carried resource: M | `RunState` and a schema step | `run.mech[id]`, closed on a won fight, shown by `carried` | R2 |
| §3, cards that wear: S to M | `upgraded: boolean` | A tier on each card (`CardInstance.tier`, `Tuning.topTier`), worded by the module | R2 |
| 10, the search | Beam 10 dropped nodes in 72% of searches on the first game's tree | The same defaults; a module's payloads are grown under the same beam | R22, R2 |

## 3. The cost of each candidate kind

Read each row as: what can be reused, what core must gain, what it does to the search bots, what the screen has
today, and its size with the files. "Core must gain" assumes the contract as built [read R2]. "On screen today" is the
shell and its template, since beast has no client [read R3, R16, R29].

Caption for every table in this section: each cell carries its own tag, and every size is inferred from its row's cells [inferred: R1's scale].

| Candidate | Reuses | Core must gain | Search bots | On screen today | Size and files |
|---|---|---|---|---|---|
| **An enemy taken out of a fight without dying** | Rule 58: `defeatEnemy(es, uid, "fled")` then `settle`; the enemy leaves the row, joins `defeated`, fires `enemyDefeated`, fills a Defeat step, and the room is checked [read R8, R10]. | Two contract verbs (or one `cage(es, uid)`), and a third `how` on `defeated` so the log, the event fold, the narration and the screen tell a cage from a kill; or `cage` in the card slot's operation list with its text [read R7, R6; inferred]. | Nothing new: the leaf sees one enemy fewer. It prices a caged enemy as a kill unless the module's `value` prices what it holds [read R2 `value`; inferred]. | The shell's `defeat` beat plays a fall; a cage is a beat or pose the game's cue table maps, on figures its `views.stage` describes [read R3 §2]. | **S**; S to M with a caged pose. Core `events.ts`, `engine/encounter.ts`, `mechanic.ts`, `ops.ts`, `view.ts`, `text/`; the game's `client/beats.tsx` [inferred]. |
| **A hold that can break, by a timer or a strength** | Module state for each held thing; `turnStart` to tick; `hesitate` to stop a held thing on the board acting; an intent `{ op: "mech" }` for a thing that strains; `addEnemy` to bring a broken-out thing back, which waits a turn (L117) [read R2, R12, R8]. Delve's walls are things with health in its module [read R18 promises 6 and 18]. | A strength: nothing. A timer: nothing in code; L75's default bars a countdown, and DESIGN asks for both variants, logged [read R27, R28]. | A break at the next turn's start is public, so the forecast and the leaf see it; the leaf needs the hold's worth through `value`, as delve prices ore [read R2 `value`; inferred]. A random break is a chance play, valued on re-drawn samples [read R1 §3]. | A chip and a number on the caged figure: the template has plates, chips and `Counter` [read R16]. A timer is a tell, never a count to zero, under the default [read R27]. | **S**. The module; the game's fight view [inferred]. |
| **A caged thing that becomes a card or a power** | In a fight, the module fires it each turn, as delve's spikes fire at every Work [read R18 promise 12]. After a fight, `run.close` pushes grants; a card grant is a choice by tier [read R6, R2]. `giveRelic(sim, relic)` gives a named relic [read R13]. `addCard` (hand, temporary, tier) is an intent and case-effect operation [read R6]. | A named card: a grant `{ grant: "card", card }` or a verb that adds a card at a tier with its own uid. A card that remembers what it caught: a run schema step [inferred: R6, R13]. A power in a fight: nothing (the module). | A card made in a fight is known in the hand and hidden in the draw pile, which the public sample already redraws [read R1 §3]. A named card offered after a fight is priced as any offer [inferred]. | The reward screen shows offers; a card's arrival is the `card` beat [read R3 §2]. | **S**. Core `ops.ts` (`RewardGrant`), `run/rewards.ts`; the module [inferred]. |
| **A fight won when every enemy is held** | The cleared room: with none standing and no wave left, each module's `cleared.say`, then victory; a defining module with no `secondWay` is passed by fighting at every tier [read R9, R2]. If held means off the board, this needs nothing [inferred: row 1]. | If held things stay on the board: A.2's `won`, read where `checkCleared` reads the row's length; held things skipped by the enemy turn; the forecast and the "Clear the room" line saying what wins [read R2, R9, R15; inferred]. The gate's probe and its plant follow [read R2, gate section]. | The leaf keeps a won fight above every open state (`underTheWin`); a module's win must reach that bend [read R2 `value`]. | A fight that ends with figures still standing in cages: a stage scene and an ending beat the template lacks [read R16, R3]. | Off the board: **S** (row 1's). On the board: **M**. Core `mechanic.ts`, `engine/waves.ts`, `engine/encounter.ts`, `engine/forecast.ts`, `observe.ts`; `sim/src/eval.ts`; `harness/checks/mechanic/contract.check.ts` and its plant; the game's client [inferred]. |
| **Cage slots on the board** | Delve's course: a row of blocks in module state, filled by the payload, grown under T2's beam by `search.seeds` and `grow`, with a forecast member, `about.block` for screens and `standing` for things left on it [read R2, R18]. The shell's bench: a row of three slots and no pool [read R3 §4]. | Nothing [inferred: R2, R18]. | On delve's row the default beam lost the best turn in 37% of searches, more in elite and boss fights; the search stayed cheap, median 1.5 ms and 74 payloads valued [counted: the probe]. The order of `grow` and the pilot's beam are A2's to set [inferred]. | The game draws its slots; the shell gives drag, the card frame and plates [read R3 §2]. | **S** in core (none); **M** in the module and client. The module; the game's client [inferred]. Copy risk: slots filled by the payload and fired in order are delve's course, `belongs/house.json` row 20 [judged]. |
| **A run-level collection that grows and can breach between fights** | `run.mech[id]`, `run.init`, `run.close` on each won fight, `run.carried` on the run line, `hub` acts the player takes [read R2]. A breach seen in the next fight: told arrivals brought in at a turn's start, delve's noise's way [read R2 item 5, R18]. | A breach decided at `run.close` and brought in at the next fight's first turn: nothing. A breach on a board day by itself: a day hook in `run/days.ts`. A breach as its own fight on the board: a lead a module adds, a run-layer change [inferred: R2, R20]. | The run policy prices run state by features; the contract left `features` out, so a module's run state is priced only through `value` at fight leaves [read R2]. The gate's greedy walk earns hub acts through `value` [read R2, gate section]. | `carried` words on every screen ("caged: 7"); hub acts listed on the board [read R2]. A drawn collection between fights is the game's run view, replacing the template's grid [read R16]. | **S** (close and next fight); **M** with a day hook or a breach lead. The module; core `run/days.ts`, `run/leads.ts`; the game's run view [inferred]. |
| **A counter on screen** | The template's `Counter`, a glyph and its number with a tooltip and `data-value-of` for the facts [read R16, R3]; a module's `observe`; `run.carried` [read R2]. The first game's rival meter fills and fires once [read R1 §3]. | Nothing [inferred]. | Nothing, if public [inferred]. | A count up is a chip. A count down to a rule is a timer: L75's default bars it and DESIGN allows it only as a logged variant [read R27, R28]. The first game shows "Interest due in 3" on a Scene's intent [read R15]. | **S**. The module's `observe`; the game's fight view and facts table [inferred]. |
| **An audience or views meter as a resource** | Drunk as the counter's template; delve's ore as a run resource priced by `value` [read R1 §3; R2]. `canPlay` refuses a card; `cardText` words a card the module fires [read R2]. | Views spent by playing a card: a card's `cost` is energy, and a module hears no card played (`cardPlayed` was left out of the contract), so that hook, or play through the payload as delve does [read R2]. Views gained by caging: the module. Views spent between fights: `hub` [read R2]. | The leaf prices views by what they buy, the X4b rule [read R2]. | A counter beside energy; `carried` on the run line [read R16, R2]. | **S** (a meter and hub acts); **M** with a `cardPlayed` hook. Core `mechanic.ts`, `engine/encounter.ts`; the module [inferred]. |

Notes on the table [inferred: from the table].

- The cheapest way to "lock everything" takes a caged thing off the board (row 1), lets the cleared room end the fight
  (row 4, nothing new), keeps each hold's strength in the module (row 2) and keeps the catch in run state (row 6). All
  four are S.
- Keeping caged things on the board, in view and able to break out mid-fight, costs M, mostly in a `won` member, the
  forecast and the client's ending.
- Rows 2 and 7 meet L75 wherever a number runs down to a rule. The hundred days is LN7's example and is built as given,
  with the default's variant beside it (`what-binds.md` §6).
- A board filled by the payload (row 5) is where the search bots lose lines, and it is the nearest to delve's turn.

## 4. The probe, run again

The probe plays whole runs with T2 at its defaults and, at every decision where T2 searched, searches the same sample
again, times it, counts it, and searches it again with a beam of 50 and the cap raised in step [read R21]. It was run
unchanged, from `yard/`, with one worker slot, on dev seeds 0 to 9, Hard, 5,000 decisions asked [read R21; counted: its
`population` fields]. Its own 16 tests pass at this head, so it was not copied [counted: `node --test
../docs/yard/delve/research/engine/probe-search.test.ts` from `yard/`, 16 of 16]. The outputs are
`engine/probe-search-<game>.json`, one file per game [read R31].

Caption: medians unless named; one decision is one search [counted: each file's `summary`, R31]; the load is the
machine's one-minute load average at the start and the end [read R31].

| Game | Decisions | Plays at the root | Expansions | Steps (engine calls) | Time a search | Wide beam better | Load |
|---|---|---|---|---|---|---|---|
| delve | 313 (221 ordinary, 56 elite, 36 boss) | 0 | 1 | 74 (p90 160) | 1.49 ms (p90 5.9) | 116 (37%); median gap 12 | 19.4, 18.9 |
| beast (the scaffold's pack) | 287 (102 ordinary, 64 elite, 121 boss) | 6 | 21 | 419 | 2.27 ms | 0 | 23.6, 28.9 |
| four-dollars | 2,709 (1,003 ordinary, 1,032 elite, 674 boss) | 8 | 20 | 4,575 (p90 55,014) | 60 ms (p90 890) | 203 (7.5%); median gap 1.7 | 28.9, 11.5 |

- **What the probe sees on delve.** Delve has no plays inside a turn: every card is laid by the end-turn payload, so
  the probe's card tree is a single node and reads 0 plays, 1 expansion and 1 leaf every time [counted: R31; read R18
  promise 2]. Its steps count the payloads valued, each through the enemy turn [read R22, `leafValue`]. Its wide
  measure is the payload's beam, which is what a board of slots would meet [inferred: R22].
- **The first game, again.** Over the same ten seeds it now makes 2,709 searching decisions, against 820 in delve's
  account [counted: R31; read R23]. The wide beam did better in 7.5% of them (8.8% then), and in 12 of the 568 with no
  chance play (2.1%; 3.5% then) [counted: R31; read R1 finding 10]. A search costs more: median 4,575 engine calls
  against 933 then, since each leaf now values the case module's payloads [counted: R31, R23; read R22 `leafValue`].
- **Where the beam loses.** On delve, of the 116 searches the wide beam did better, 110 were better by a point of
  health or more and 85 by five or more [counted: R31]. By kind of fight: 67 of 221 ordinary (30%), 31 of 56 elite
  (55%), 18 of 36 boss (50%) [counted: R31]. The wide search never did worse [counted: `below` is 0, R31].
- **Times are not a budget.** They were taken on a shared machine at a load between 11 and 29; the first game's run took 68 minutes [counted: R31].
- **A small fault in the probe.** Its output's `game` field holds the pack's export name, which is `game` for delve and
  beast, not the manifest's id; at `90876505` the first game's export was `noir`, so it read like an id [counted: R31;
  read R23]. The file names here carry the id. The probe is delve's, so this is a problem the base already has
  [judged].

## 5. What it means for the later stages

- **T2.** The run layer is still the lead board under the game's words. A containment wing as the map between fights,
  a breach as its own fight, or a hundred-day calendar all sit on that board unless the run layer changes, which is L
  [read R1 §6; inferred: finding 6]. A run of about a hundred days is a number: `daysPerAct` is content [read R25].
- **T3.** Each draft says how a fight ends (a cage off the board, or a contract member) and where the hold lives (the
  module's state). It reads the contract as built [read R2]. A draft that fills slots with the payload should know it is
  delve's turn and the search's weak point [inferred: section 3, row 5].
- **T4.** Asks for core (a `cage` verb, a named card grant, `won`, `cardPlayed`) go to the harness as asks, as delve's
  T4 asks did (`T4-mend-enemy`, `T4-won-fight`) [read R2]. `mechanic.contract` probes the modules at T4 [read R2, gate
  section].
- **A2.** If beast's turn is a payload on a board, the pilot's beam and the module's `grow` order are measured before
  balance: the probe's wide measure on beast's pack is the test, with `--wide 50` [inferred: section 4].
- **T7.** The template draws no module; beast's fight view draws the cages, the holds and the meters, and its cue table
  maps a cage to a beat [read R3 §3, R16].

## 6. Forks

Each fork's options and what settles it are [judged] from sections 3 and 4.

| Fork | Options | What settles it |
|---|---|---|
| How a fight ends | A caged thing leaves the board; caged things stay on it until the room is held | T3's worked encounter in each; the cost in section 3, rows 1 and 4 |
| Where a breach happens | At the next fight's first turn; on a board day by itself; as its own fight on the board | T2's world, then T3's plan; rows 6's sizes |
| A board of cages | Slots filled by the payload; no board, a cage per enemy | The copy check against delve's course; the probe's wide measure on T4's pack |
| The pilot's beam | T2's 10 kept; a wider beam or a module `grow` order | A2's behaviour tests, then the probe's share on beast's pack |

## Not reached

- The probe measures the card tree and the payload's beam, not the module's `grow` order or a wider pilot; neither
  exists for beast yet.
- Delve's client is not on this lane, so how it draws its course was not read.
- The run layer's code was counted, not read line by line; the client package was read by its template and the shell's
  page of record.
- No web reading, by this unit's brief.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | this repository | Delve's T1 account of the engine, `docs/yard/delve/research/engine-costs.md` | 2026-12-10, the lane | Its findings, its cost table and scale, its probe's numbers on the first game |
| R2 | this repository | The mechanic contract as built, `docs/yard/harness/X4-contract.md` | 2026-12-10, the lane | Every module member; `value`, `hub`, `cleared`; the order of play; the gate |
| R3 | this repository | The client shell, `docs/yard/harness/X5-shell.md` | 2026-12-10, the lane | Beats; the stage; the bench; what T7 does |
| R4 | this repository | The contract's code, `yard/packages/core/src/mechanic.ts` | 2026-12-10, the lane | Its exports and members |
| R5 | this repository | Game state, `yard/packages/core/src/state.ts` | 2026-12-10, the lane | `EnemyState`, `EncounterState`, `Screen`, schema 13 |
| R6 | this repository | The effect vocabulary, `yard/packages/core/src/ops.ts` | 2026-12-10, the lane | Operations, where each is allowed, reward grants, triggers, statics, counts, conditions |
| R7 | this repository | Events, `yard/packages/core/src/events.ts` | 2026-12-10, the lane | `UnitRef`; `defeated` and its `how`; 47 kinds |
| R8 | this repository | Encounters, `yard/packages/core/src/engine/encounter.ts` | 2026-12-10, the lane | `settle`, `defeatEnemy`, `addEnemy` |
| R9 | this repository | Waves and the cleared room, `yard/packages/core/src/engine/waves.ts` | 2026-12-10, the lane | `checkCleared` |
| R10 | this repository | The flee operation, `yard/packages/core/src/ops/flee.ts` | 2026-12-10, the lane | Rule 58 |
| R11 | this repository | Statuses as content, `yard/packages/core/src/statuses.ts` | 2026-12-10, the lane | The four behaviours |
| R12 | this repository | Core's exports, `yard/packages/core/src/index.ts`, and `ops/changeIntent.ts` | 2026-12-10, the lane | `hesitate`; exported engine verbs |
| R13 | this repository | The run's rewards and services, `yard/packages/core/src/run/rewards.ts`, `off-duty.ts` | 2026-12-10, the lane | `giveRelic`, `gainGold`, `raiseTier` |
| R14 | this repository | Content types, `yard/packages/core/src/content.ts` | 2026-12-10, the lane | `daysPerAct`, `CardFace.cost` |
| R15 | this repository | The forecast, `yard/packages/core/src/engine/forecast.ts`, lines 298 to 307 | 2026-12-10, the lane | The loft's countdown note |
| R16 | this repository | The client template, `yard/harness/scaffold/client/` (`fight.tsx`, `grid.tsx`, `views.tsx` headers) | 2026-12-10, the lane | What a new game's screens draw today |
| R17 | this repository | The shell's source listing, `yard/packages/shell/src/` | 2026-12-10, the lane | Its parts |
| R18 | this repository | Delve's plan and modules, `yard/games/delve/bible/plan.ts` and `mechanics/` | 2026-12-10, the lane | The course, walls, spikes, noise, the forge |
| R19 | this repository | Delve's acts, `yard/games/delve/content/acts.ts`, header | 2026-12-10, the lane | Delve's run layer is the board |
| R20 | this repository | The run layer, `yard/packages/core/src/run/` | 2026-12-10, the lane: listed and counted | No day hook; 1,923 lines |
| R21 | this repository | Delve's search probe, `docs/yard/delve/research/engine/probe-search.ts` | 2026-12-10, the lane; run unchanged | The probe's method and options |
| R22 | this repository | The turn search, `yard/packages/sim/src/turn-search.ts` | 2026-12-10, the lane | `T2_DEFAULTS`; `leafValue` grows payloads under the beam |
| R23 | this repository | Delve's probe output at `90876505`, `docs/yard/delve/research/engine/probe-search.json` | 2026-12-10, the lane | The first game's earlier measure; its `game` field |
| R24 | this repository | The stage graph, `yard/harness/graph.ts` | 2026-12-10, the lane | The T3 and T4 gates |
| R25 | this repository | The economy's `daysPerAct`, `yard/packages/core/src/content.ts` and `run/days.ts` | 2026-12-10, the lane | The act's length is content |
| R26 | this repository | The ledger check, `pnpm yard ledger check` | 2026-12-10, the lane; it wrote nothing | Pending units |
| R27 | this repository | The YARD brief, `docs/yard/BRIEF.md` section 5.4 | 2026-12-10, the lane | L75's words: "I don't want a timer" |
| R28 | this repository | The harness design, `docs/yard/harness/DESIGN.md` sections 1.5 and 6.3 | 2026-12-10, the lane | No clock as a default; both variants kept |
| R29 | this repository | Beast's manifest and scaffold pack, `yard/games/beast/game.json`, `content/index.ts` | 2026-12-10, the lane | No client; five plain cards and one enemy |
| R30 | this repository | The architect's report, `yard/runs/beast/results/T1/r1/p0/architect.md` | 2026-12-10, the trunk's checkout | This unit's contract; the tags; the sizes |
| R31 | this repository | The probe's outputs, `docs/yard/beast/research/engine/probe-search-delve.json`, `probe-search-beast.json`, `probe-search-four-dollars.json` | 2026-12-10, written by this unit | Section 4's numbers |

## Belongs to one work

The names this unit found, the yard's own games' and the house SCP game's, are in `belongs/house.json`.
