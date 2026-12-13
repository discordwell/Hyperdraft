# What the engine carries for last-train, and what each piece of the train costs

Stage T1, research, for the fourth game (id `last-train`), unit `house`. 2026-12-13. Subject: from the code only, what
the engine carries at the words lane's head and what each piece of the owner's train would cost (LN214 to LN220,
LN222). No web reading [read R32, R34, R36].

Code was read at the lane's head, `97191afda`. Beast's account of the engine was written at `61ce7382b` on 2026-12-10
[read R1]. Since then 89 commits touched `yard/packages/core`, and 44 files of `core/src` changed, 3,007 lines added and
270 removed [counted: `git log --oneline 61ce7382b..HEAD -- yard/packages/core` and `git diff --stat 61ce7382b HEAD --
yard/packages/core/src` in the lane]. This file reads that delta and cites beast's file for what still holds. One thing
was run: delve's search probe, unchanged, on two games, because the search changed after `61ce7382b` (section 4) [read
R26, R27].

Every claim carries one tag, by the architect's rule 3: `read` with a reference id from the table at the end, `counted`
with the method, `inferred` with what it follows from, `judged` for an opinion [read R32]. Sizes use delve's scale, as
beast's did: S under about 300 changed lines, M 300 to 1,500, L more than that or a design decision first; a size is
always inferred [read R1, its sizes paragraph; R32].

## 1. Findings

1. **No piece of the train needs a large core change.** Every kind in section 3 is S in core or needs nothing there;
   the cost sits in the game's defining module (M) and its client (M) [inferred: section 3's table].
2. **The nearest piece already built is the second game's course.** The King Below lays cards on a row of blocks, and
   one Work fires the row left to right, laid cards and built things alike; a built thing keeps its block for the fight
   and fires at every Work; Swing Through fires the next card twice; walls take the foes' hits first [read R20, promises
   1, 5, 6; R19 `kinds.ts`]. That is an ordered row of standing pieces that act by themselves, acts on a neighbour, and
   pieces a foe can hit. Its code is the template for the train's module, and the copy risk for its turn
   (`what-binds.md` §4; B5.16-own-turn) [inferred: from R19 and R20].
3. **A second use of every card in hand has a precedent: the first game's spend.** Her Mark plays a card for energy or
   leaves it in hand to be spent at the turn's end for its symbols; the end-turn payload carries the spend [read R5, R2
   "The first game behind it"]. An install named in the end-turn payload needs nothing in core. An install as its own
   action, in the middle of a turn, is a new action kind (section 3, K1) [inferred: R5, R14].
4. **Where the train fires in the turn decides three things.** At the turn's end (the defining module's `turnEnd`), the
   search's leaf and the screen's forecast see every fire, but a card a carriage draws lands in a hand that is then
   discarded [read R9 `endTurnThroughEnemyTurn`, R24 `leafValue`]. At the turn's start (`turnStart`), it runs before
   rule 13 sets the energy and before the draw, so energy a carriage gives is overwritten (unless a static carries
   energy over, `energyCarry`), and the leaf never sees it, since a leaf stops before the next turn starts [read R9
   `startPlayerTurn`]. A point after the draw does not exist: that is a small core change (K4) [inferred: R9, R4].
5. **The search sees a standing carriage only through the module's `value`.** A leaf runs this turn's end and the foes'
   turn, then evaluates [read R24 `leafValue`]. The search prices a Habit in hand over the fight's turns left
   (`habitWorth`, `rootContext`), a Habit being core's card that stays in play for the fight, but nothing prices a
   module's standing piece over later turns unless the module's `value` does [read R24, R18; R2 `value`]. A pilot whose
   `value` leaves that out would install too little [inferred: R24, R2].
6. **The search loses fewer lines on a row than it did.** Growth in every order (`endTurn.search.grow`), the kill probe
   and the loss plateau landed after `61ce7382b` [read R2, "What HS-a added"; R24]. On delve's row the wide beam now
   beats the default in 20 of 309 searches (6.5%), against 116 of 313 (37%) in beast's account [counted: R27; read R1
   section 4]. On beast's pen it beats it in 41 of 381 (10.8%) [counted: R27].
7. **A card can be aimed only at a foe.** `play` takes an enemy or nothing as its target [read R5]. A card that swaps
   two carriages, or acts on one the player picks, needs the payload to name the carriage, a rule that picks it, or a
   new kind of target [inferred: R5, R14].
8. **A module hears no draw.** No member is called as a card is drawn (`draw` only sizes the turn's draw), and no core
   count holds the cards drawn this turn [read R4; counted: the 15 members of `Count` in R6]. LN217's Dining Car
   ("whenever you draw your third card this turn") needs one of the two, S in core [inferred: R4, R6].
9. **A fight's piles are rebuilt from the deck each fight.** The draw pile is formed from every deck card at a fight's
   start, and the exhausted pile lasts until the fight ends [read R11 `formDrawPile`, `toExhausted`]. An installed card
   kept in the exhausted pile, and named by the module's `standing`, is out of the draw for the fight and back for the
   next with nothing new (LN218) [read R4 `standing`; inferred: R11]. Rule 97 says the same at a fight's end: every
   card goes back to the deck [read R10 `finishEncounter`]. A card taken from the deck for the run has no verb in a
   fight: the deck loses a card only at the shop (`removeCard`), at a fight's end for a card whose lifetime is the
   fight, and as an act starts for one whose lifetime is the act [read R10, R16; R40].
10. **What still holds from beast's account.** Vocabularies: 37 operations (the card slot gained `mech`), 17 triggers, 17
    static modifiers, 15 counts, unchanged; 9 condition kinds by name, `piece` new (8 by the same count at
    `61ce7382b`, where beast's account read 9 by its own count); 49 event kinds, `piece` and `pieceRefused` new
    [counted: the members of each union in R6, R7 at both commits]. Six screens and save schema 13, unchanged [read R8].
    The turn search's defaults: beam 10, cap 120 expansions, three chance samples [read R24]. A fight still ends only
    by its room, and a module still has no `won` [read R2; read: docs/yard/beast/research/engine-costs.md R9].
11. **A run can be travelled on a map now.** A game that declares `map` runs on rows of stops joined by paths, made from
    the seed as an act starts, with every stop's kind shown ahead and a `travel` action [read R15]. The King Below and
    Everybody Back In run on one; Her Mark keeps the lead board [read R15; R19's `content/map.ts`; R38].
12. **No train is drawn anywhere yet.** Last-train has no client [read R33]. The client template draws a fight on a row
    of figures over plates, the hand, energy, piles and END TURN [read R22]. The shell's stage draws figures, one
    drawing a pose, on a backdrop that is a picture or a drawing made in code; it has no figure built from parts [read
    R23]. The King Below's client draws its course as a row of blocks, each a drop target with its card lying on it
    [read R21]. Animated 3D stages exist on a branch outside the trunk (`39a04c2cd`), not at this head [read R35].

## 2. What changed since beast's account

Caption: "then" [read: docs/yard/beast/research/engine-costs.md R2]; "now" [read the reference in the row].

| Beast's finding | Then (`61ce7382b`) | Now (`97191afda`) | Read |
|---|---|---|---|
| 2, a fight ends by its room | A module cannot win a fight; a caged thing must leave the board | A foe may stay at 0 (`atZero: "stays"`); `defeatEnemies(es, uids, "caged")` takes a batch off; still no `won` | R2 HR-A, R10 |
| 3, a third way off the board | `defeatEnemy` and `settle` exported; no cage | `"caged"` beside `"killed"` and `"fled"`; the `defeated` event marks it | R2, R7, R10 |
| 5, a named card as a reward | No verb adds a named card | Unchanged; a map's prize stop offers stated cards | R15, R16 |
| A card's word to a module | No card reached a module | `{ op: "mech", id, ev, n, target? }` on a card; `cardOp.apply` hears the card and its target | R2, R4, R6 |
| A played card and a shuffle | Shuffled back in the same turn | `Tuning.playedStaysOut` keeps it out until the turn ends | R2, R10 |
| 9, the search on a row | Beam 10 lost 37% of delve's turns | Growth in every order, the kill probe and the loss plateau; 6.5% on delve's row | R2, R24, R27 |
| The leaf and the run | A module's carry priced by its `value` | `value(es, s, runWorth)`; `Tuning.runWorth` sets the players' price of a carry | R2, R4 |
| What a card grows with | Not stated | `scales`: the counts a module's card grows with, "turns" for one that grows each turn by itself; gates `mechanic.scales` and `mechanic.scales-said` | R2, R4 |
| Counts on screen | A `Counter` chip only | `counts`: each count's id, words, read, set, claims and core mechanic, read in play by the harness | R4, R30 |
| 6, the run layer | The lead board only | A map of branching paths, as content; `travel`; prize stops; scenes on reaching a row | R15 |
| A module's fight pay | Counted in `run.close` only | `pays`: what a fight pays in the module's run resource, as data | R4 |

## 3. The cost of each kind

Read each row as: what the kind needs, what the engine has at this head, what a client draws today, and its size. "The
engine has" assumes the contract as built [read R2]. "Draws today" is the client template and the shell, since
last-train has no client, with the King Below's client named where it draws the nearest thing [read R21, R22, R23, R33].

Caption for every table in this section: each cell carries its own tag where it states a fact, and every size is inferred from its row's cells [inferred: R1's scale].

| Kind | Row | What it needs | What the engine has at this head (file, symbol) | What the client draws today | Size S, M or L | Cite |
|---|---|---|---|---|---|---|
| **K1** play or install | LN214 | A second verb on every card in hand: play it, or install it in a free carriage. | In a fight the actions are `play` (a card and an enemy or nothing), `endTurn` with the defining module's payload, and a scry's or a choice's answer; no module acts mid-turn [read R5, R14]. The first game spends hand cards through the payload [read R2]. | A card is dragged onto a foe or pressed; the King Below's cards are dropped on its blocks [read R21, R22]. | Through the payload: core none, module M. As an `install` action mid-turn: core M (`actions.ts`, `engine/step.ts`, `observe.ts`, the text game, the search's tree, the event fold) [inferred]. | [read R5, R14; inferred] |
| **K2** carriages | LN214, LN215 | Ordered places for one fight, a cap that can grow. | Module fight state (`enc.mech[id]`), the King Below's row of blocks as its model; the run's state (`run.mech[id]`) and `hub` acts between fights for a cap that grows [read R4, R19]. | Nothing; the course's blocks are the nearest [read R21]. | Core none; module S; client M [inferred]. | [read R4, R19, R21; inferred] |
| **K3** out of the draw, back after | LN218 | An installed card does not come round for the fight and is in the deck for the next. | `toExhausted`; the exhausted pile lasts the fight; `standing` names the exhausted cards that stand on a board, so the screen counts them apart; the next fight forms its draw pile from the whole deck [read R4, R11]. | The piles' counts; `standing` keeps a carriage out of "Exhausted" [read R4, R22]. | None [inferred]. | [read R4, R11] |
| **K4** each carriage fires by itself, locomotive to caboose | LN215 | Every carriage fires each turn in order at a set point of the turn. | `turnStart` (before rule 13's energy and draw) and `turnEnd` (with the payload, before the hand is discarded) [read R4, R9]. The module fires through core's verbs (`dealHit`, `addBlock`, `drawCards`, `changeStacks`) as the King Below's Work does, or runs a card's own effect with `runEffect`, as the first game's case does with `runAtOnce` [read R12, R13, R19]. A hook after the draw does not exist [read R9]. | Nothing; the course shows each block's fire before the turn ends (`endTurn.forecast`) [read R2, R21]. | Core none, or S for a hook after the draw (`engine/turn.ts`, `mechanic.ts`, the contract's check); module M: the King Below's Work is 516 lines [counted: R19's `work.ts`, by `wc -l`; inferred]. | [read R4, R9, R12; counted; inferred] |
| **K5** a count the carriages make and spend | LN216 (example) | Heat: made and spent across turns of a fight. | Module fight state; `counts` (`CountDef`: read, set, says, claims, `mechanic`) for the harness; `observe` for the screen; `value` for the leaf [read R4]. | The template's `Counter`, a glyph and a number with a tooltip [read R22]. | S [inferred]. | [read R4, R22; inferred] |
| **K6** a carriage that acts on another's act | LN216 (example) | "Whenever a carriage deals damage, draw a card." | The module knows its own fires: each fire's `MechEvent` carries `about.block` and `about.card` [read R4]. A draw is `drawCards`; a card drawn in `turnEnd` lands in the hand rule 21 then discards; core's `delay` operation stores an effect for the next turn [read R9, R11, R6]. | Nothing [read R22]. | S in the module; none in core [inferred]. | [read R4, R9, R11; inferred] |
| **K7** acts on the train | LN217 (example) | The carriage before fires again; swap two and fire both; all fire on a loss; Heat doubled at a price. | The King Below's Swing Through fires the next card twice (`{ op: "twice", at: "next" }`), and nothing on its row points left [read R19 `kinds.ts`, `work.ts`]. `loseHp` for a price [read R10, R12]. A card's target is a foe or nothing [read R5]. No member hears a draw, and no count holds the cards drawn this turn [read R4, R6]. | Nothing [read R22]. | Module M; core S for a draw hook or count (Dining Car), M for a target that is a carriage [inferred]. | [read R4, R5, R6, R19; inferred] |
| **K8** a carriage a foe can hit and destroy | LN219, LN217 (example) | A foe's hit on a chosen carriage; a carriage that goes; Dead Man's Switch on its loss. | `beforeBlock` takes a hit before Block, as the King Below's walls do; an enemy's `mech` operation (`enemyOp.apply`, `enemyOp.text`) acts on a module's state with words on the intent; `flags` on an attack and `hitWords` word a hit [read R4, R6, R19]. | An intent is a glyph and a number over the foe; nothing marks a carriage [read R22]. | Core none; module S to M; client M [inferred]. | [read R4, R6; inferred] |
| **K9** a foe that boards, runs alongside, or harms the track ahead | LN219 | A foe's place relative to the train; damage to the way ahead that lands on a later turn. | The row of foes is one row (`enc.enemies`) [read R8]. A module keeps each foe's place in its own state and may say which foes a card can aim at (`aimable`) and hide an intent (`intentHidden`) [read R4]. A rule that lands on an announced turn meets L75, whose gate `content.no-clock` is pending [read R39]. | Foes stand on the stage as figures; none stands on a carriage [read R23]. | Core none; module M; client M [inferred]. | [read R4, R8, R23; inferred] |
| **K10** a foe that takes the rearmost carriage | LN220 | The rival train's theft. | For the fight: the module moves the card from its carriage to the foe's hold in its own state; the card stays out of the draw [inferred: R4, R11]. For the run: no verb deletes a deck card in a fight; the shop's `removeCard`, a fight's end (a card whose lifetime is the fight) and an act's start (one whose lifetime is the act) delete one and log `cardRemoved` [read R7, R10, R16, R40]. | Nothing [read R22]. | For the fight: S. For the run: core S (a verb beside the shop's) [inferred]. | [read R7, R16; inferred] |
| **K11** a foe that makes new foes, each stronger | LN220 | The factory city's growing arrivals. | `summon` with `upTo`, from a foe or a Scene; `addEnemy` with an `Arrival` whose `hp` a module sets; `changeStacks` for a status; an arrival in your turn shows its intent and acts a turn later (rule 54, L117) [read R10, R17, R6]. | A figure still to come is drawn as `waiting` [read R23]. | S [inferred]. | [read R10, R17, R23; inferred] |
| **K12** the damned picked up | LN213 (example) | A count kept across the run. | `run.mech[id]`, `run.close` on a won fight, `carried` on the run line, `pays` as data, `hub` to spend it; a map's prize stop [read R4, R15]. | `carried` words beside the gold on every screen [read R4]. | S [inferred]. | [read R4, R15; inferred] |
| **K13** the drawn train | LN222 | Each installed card seen in its carriage. | Not the engine's: the module's `observe` says what stands where [read R4]. | The stage draws figures by art key, each with its feet, height and facing, as fighters, bystanders, arrivals or the downed; a backdrop is a picture or a drawing made in code [read R23]. The course draws cards lying on blocks [read R21]. | Client M (a carriage a figure or a zone, drawn from a card's own carriage picture); art for every card that can be installed (A3, T6); L if the train is one rendered model whose carriages change [inferred]. | [read R21, R23; inferred] |
| **K14** the pilot | LN214, LN212 | The actions a decision offers, and the search's cost, once each card may be played or installed in one of k free carriages. | Section 4 [counted: R27]. | Not drawn. | See below [inferred]. | [counted: R27; inferred] |

Notes on the table [inferred: from the table and R2, R9, R24].

- The train fits the contract: a defining module that keeps carriages in its fight state, fires them at `turnStart` or
  `turnEnd`, takes installs through its payload, and prices standing carriages in `value`. Core needs at most three S
  changes: a hook after the draw, a draw hook or count, and a verb that takes a card from the deck in a fight.
- K7's carriage picked by the player is the one M in core. A rule that picks it (the carriages either side of the
  card, the rearmost) avoids it.
- The two firing points each break one of LN216's examples as the turn runs now: at the turn's end a carriage's draw
  is discarded with the hand; at the turn's start a carriage's energy is reset by rule 13 and the leaf does not see the
  fire.

**K14, the pilot, in numbers.** The decision's actions are the plays (each card with each foe it may aim at) and the
payload menu [read R14]. With installs in the payload, the plays stay as they are, and the payloads a turn can end on
grow fast: installing j of h cards in hand into j of k free carriages, each card to a chosen carriage, is h!/(h−j)! ×
C(k, j) payloads, summed over j; with installs always at the rearmost free carriage it is h!/(h−j)! [inferred:
arithmetic over h and k]. As an illustration only, a hand of five and three free carriages give 136 payloads by the
first rule and 86 by the second [inferred: the same arithmetic]. The search does not list them: it grows payloads under
its beam, and on delve's row a search valued 114 payloads at the median [counted: R27]. A turn with plays and an
install payload is the first game's shape (a card tree, with a payload search at every leaf), whose median search made
4,575 engine calls at `61ce7382b` [read R28]. With installs as actions instead, each card brings one play per target
and one install per free carriage to every node of the card tree, so the tree's branching grows by up to k+1 times
under the same cap of 120 expansions [inferred: R24's `maxNodes`; R14].

## 4. The probe, run again

The probe plays whole runs with T2 at its defaults and, at every decision where T2 searched, searches the same sample
again, times it, counts it, and searches it again with a beam of 50 and the cap raised in step [read R26]. It was run
unchanged, from `yard/` in the lane, with one worker slot, on dev seeds 0 to 9, Hard, 5,000 decisions asked, with
`--wide 50` [read R26; counted: its `population` fields]. Its own 16 tests pass at this head [counted: `node --test
../docs/yard/delve/research/engine/probe-search.test.ts` from `yard/`, 16 of 16]. It was run because the search changed
after `61ce7382b` (D10) [read R32]. The outputs are `engine/probe-search-delve.json` and `engine/probe-search-beast.json`
[read R27]. The first game was not run again: its run took 68 minutes in beast's account, and its shape (plays, then a
payload at each leaf) is read from that measure [read R1 section 4; judged].

Caption: medians unless named; one decision is one search [counted: each file's `summary`, R27, R28]; the load is the machine's one-minute load average at the start and the end [read R27, R28].

| Game, commit | Decisions | Plays at the root | Engine calls | Time a search | Wide beam better | Load |
|---|---|---|---|---|---|---|
| delve, `97191afda` | 309 (216 ordinary, 93 boss) | 0 | 114 (p90 223) | 2.1 ms (p90 4.3) | 20 (6.5%); median gap 6.1 | 11.6, 11.6 |
| delve, `61ce7382b` | 313 (221 ordinary, 56 elite, 36 boss) | 0 | 74 (p90 160) | 1.49 ms (p90 5.9) | 116 (37%); median gap 12 | 19.4, 18.9 |
| beast (the pen's pack), `97191afda` | 381 (253 ordinary, 128 boss) | 6 (p90 9) | 381 (p90 14,424) | 5.9 ms (p90 238) | 41 (10.8%); median gap 2.1 | 11.6, 10.4 |
| beast (the scaffold's pack), `61ce7382b` | 287 | 6 | 419 | 2.27 ms | 0 | 23.6, 28.9 |

- **On delve's row.** All 20 searches the wide beam did better were in ordinary fights; none of 93 boss searches [counted:
  R27]. Of the 20, 19 were better by a point of health or more and 15 by five or more [counted: R27]. The wide search
  never did worse [counted: `below` is 0, R27]. Delve's runs at this head met no elite fight on these seeds [counted:
  R27, the `tier` field].
- **On beast's pen.** The pack is the pen's, whose cards cost no energy and whose turn ends on the press [read R37].
  The wide beam did better in 21 of 253 ordinary searches and 20 of 128 boss searches; 29 by a point or more, 10 by
  five or more; it did worse in 5, which a chance play's re-drawn samples allow [counted: R27; read R26, its `Wide`
  type]. 150 of the 381 searches met a chance play [counted: R27].
- **What it means for a train.** An install payload grown in every order is what delve's row is now, and its beam loses
  about one line in fifteen; a turn that adds plays before the payload is beast's or the first game's shape, whose
  searches cost tens to hundreds of times more at the 90th percentile [inferred: the table, R28].
- **Times are not a budget.** They were taken on a shared machine at a load near 11 [counted: R27].
- **The probe's small fault stays.** Its `game` field holds the pack's export name, `game` for both; the file names
  carry the id [counted: R27; read R1 section 4].

## 5. The harness's measures that will read a train (LN212)

Each row names a check, the limits it reads by id, what it measures, and how carriages that fire every turn would read
on it. No limit's number is copied here; each lives in `yard/harness/targets.ts` [read R29].

Caption: the check, its limits and what it measures [read R29, R30, R31]; how a train reads [inferred: from what it measures and sections 1 and 3].

| Check | Limits | What it measures | How a train would read on it |
|---|---|---|---|
| `bold.routes` | `routes.line`, `routes.count`, `routes.windows`, `routes.stress` | Separate arranged routes whose damage a turn in the late window clears the growth line against the early window | A train fills as a fight goes on, so damage a turn rises for nearly any deck; the line is cleared by installing, not by an arranged route |
| `bold.spike-proved` | `bold.spike-proved` (GOES_OFF.spike) | Every scaler that clears the line does so only with the partners it names; one that clears it alone is self-starting, one that random hands carry is pool-fed | An installed card that fires each turn grows with "turns" by itself (core's word in `scales`), so a carriage that is strong alone reads self-starting; LN223's "hard to reach" is this check's "arranged" |
| `bold.far-stronger` | `strength.far-stronger`, `strength.times`, `strength.bound`, `strength.share`, `strength.work`, `strength.group` | Each card's excess over the median card with nothing arranged, in the starter as dealt, against the next strongest; a starter card's share of damage against its share of effort | A carriage's worth is its fire times the turns left, so one strong installed card can carry a deck with nothing arranged, and a starter carriage can take far more of the damage than one install's share of effort |
| `bold.one-route` | `routes.one-route`, `routes.share-reference`, `routes.least-decks` | Of the strongest player's winning decks, the share the most-ridden route holds | A single Heat chain in every winning train fails it; the install verb itself is not a route |
| none registered | `bold.goes-off`, `bold.big-turn`, `bold.growth-ratio`, `bold.systems-multiply` | The share of the reference's Hard wins that went off; one big turn; damage over the last third of a boss or elite fight against the first | LN223's train that "practically plays itself" is a run that went off; these are read by the stop page's balance and the scorecard, not by a check [counted: `grep` of `harness/`] |
| none registered | `pace.median-turns`, `pace.one-turn-closes` | Turns in an ordinary fight; fights closed in one turn | Set-up turns lengthen a fight; a running train closes the next ones fast |
| `fights.safe-wait` | `wait.cost`, `wait.turns`, `wait.runs` | The health a waiter loses, which for its first turns ends nothing, against the plain player | Installing ends nothing, so a player who blocks and installs is the waiter; if the train pays more the longer it is built in safety, the check fails (LN180) |
| `balance.growth-pays` | `growth.pays`, `growth.act` | Whether taking cards beats taking none at the second act's boss | Installing thins the deck each fight (LN218), so a thin deck installs its best cards sooner; growth must still pay (LN76, LN77) |
| `content.core-share` | `share.*` | Each core mechanic's share of the cards and relics that make or pay its counts | The install verb is on every card and is no count; the share reads the cards whose installed act makes or pays a count such as Heat |
| `content.counts-explained`, `content.count-twice` | `counts.explained`, `counts.one-job`, `counts.runs` | Each count read in play for what raises it and what it does; two counts that do one job | Heat and any second count of the train (the damned, a boiler's pressure) are each read; two that move the same thing fail |
| `content.boss-threatens`, `fights.boss-acts` | `boss.setup`, `boss.idle-line`, `boss.due-within`, `fights.quiet-line` | Whether a boss's or elite's turns ask something of the player | A boss that takes a carriage or builds foes must threaten on its own turns, not only build |
| `fights.every-fight-ends` | `fights.first-runs` | Fights the strongest and a wide player cannot finish | Foes that undo the train every turn, or a train that cannot reach a foe beside it, are such states (LN154) |
| `mechanic.scales`, `mechanic.scales-said` | none | What each module card grows with, and that its words say so | Every installed act states what it grows with; one that fires each turn says "turns" |
| `search.one-order` (`growthOrderFaults`) | none | Whether the module's growth reaches a set-up laid before its pay-off | An install payload must grow each card in every place, as delve's row does |

## 6. What it means for the later stages

- **T3.** Each draft says where in the turn the train fires and why, against finding 4's three effects; whether an
  install is named in the payload or is an action; how a carriage is picked when a card acts on one; and how the
  module's `value` prices a standing carriage over the turns left [inferred: sections 1 and 3].
- **T3 and A2.** The checks of section 5 read growth over a fight, so a train that grows by itself reads as
  self-starting and far stronger unless what grows is arranged; LN212's extra care starts from these readings
  [inferred: section 5].
- **T4.** Core asks go to the harness as asks, as the third game's did (`T3-card-mech`, `T3-caged`): a hook after the
  draw, a draw hook or count, a verb that takes a deck card in a fight, and a target that is a carriage if a draft needs
  one [read R2, HR-A; inferred: section 3].
- **A2.** The probe's wide measure on T4's pack is the test of the pilot's beam, with `--wide 50` [inferred: section 4].
- **T6 and T7.** The drawn train has no shell part: T7 copies the client template and fills the game's own views, so a
  carriage is a figure or a zone the game's client draws, from a picture of each card's carriage [read R3; inferred:
  K13].

## 7. Forks

Each fork's options and what settles it are [judged] from sections 1, 3 and 4.

| Fork | Options | What settles it |
|---|---|---|
| When the train fires | At the turn's end, seen by the leaf, draws discarded; at the turn's start, energy reset, unseen by the leaf; after the draw, a core hook | T3's worked turn with LN216's three cards; finding 4 |
| How a card is installed | Named in the end-turn payload; an action in the middle of the turn | T3's draft; K1's size; the copy check against the first game's spend |
| Where an install goes | The rearmost free carriage; any free carriage the player picks | LN217's Double Shift and Coupling Rod, which read a carriage's neighbours; K14's counts |
| What the rival train takes | The card for the fight; the card for the run | T2's story and T3's rule; K10's sizes |
| How a standing carriage is priced | The module's `value` over the turns left; installs made core Habits, priced by `habitWorth` | A2's behaviour tests; finding 5 |

## 8. Questions for later stages

- **Q-house-1** (LN215, LN216; T3): At which point of the turn does the train fire, and how does each of LN216's three
  cards work at that point? The turn's end discards a carriage's draw, and the turn's start resets its energy and hides
  its fire from the leaf (finding 4). [inferred: from section 1, finding 4, and K4]
- **Q-house-2** (LN214, LN218; T3): Is an install named in the end-turn payload, or is it an action taken mid-turn? The
  payload costs core nothing and is the first game's spend shape; an action costs core M (K1). [inferred: from K1 and
  finding 3]
- **Q-house-3** (LN217; T3, T4): When a card acts on a carriage, does the player pick it, or does a rule? A carriage
  picked by the player is the one M change in core (K7). [inferred: from K7 and finding 7]
- **Q-house-4** (LN212, LN223; T3, A2): How does the module's `value` price a carriage that will fire on every turn
  left, so the pilot installs as a person would? The leaf sees one turn (finding 5). [inferred: from finding 5]
- **Q-house-5** (LN212, LN223, LN224; T3, A3): What makes a train that clears the growth line arranged rather than
  self-starting, since a train that fills grows its damage a turn by itself (section 5)? [inferred: from section 5's
  `bold.routes` and `bold.spike-proved` rows]
- **Q-house-6** (LN220; T2, T3): Does the rival train take the rearmost carriage for the fight or for the run, and does
  the card come back? The run's deck has no verb for it in a fight (K10). [inferred: from K10]
- **Q-house-7** (LN222; T6, T7): Is a carriage a stage figure drawn from its card's own picture, a zone of the fight's
  table, or both? The stage has no figure built from parts (finding 12). [inferred: from K13 and finding 12]

## Not reached

- The probe measures the card tree and the payload's beam on games that exist; no install payload exists to measure.
- The first game's probe was not run again (section 4).
- Delve's client was read by its course's header, not drawn; the 3D stage branch was not read beyond its commit.
- The harness's checks were read by their headers and their limits' `what`, not run.
- No web reading, by this unit's brief.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | this repository | Beast's T1 account of the engine, `docs/yard/beast/research/engine-costs.md` | 2026-12-13, the lane at `97191afda` | Its findings, its scale, its probe's numbers at `61ce7382b` |
| R2 | this repository | The mechanic contract as built, `docs/yard/harness/X4-contract.md` (HJ, HR-A, HS-a, the order of play, the first game behind it) | 2026-12-13, the lane | Every module member; `value`, `scales`, `cardOp`, `atZero`, growth in every order, `runWorth` |
| R3 | this repository | The client shell, `docs/yard/harness/X5-shell.md` sections 3 and 4 | 2026-12-13, the lane | What T7 does; the bench |
| R4 | this repository | The contract's code, `yard/packages/core/src/mechanic.ts` | 2026-12-13, the lane | Members, runners, `CountDef`, `MechEvent.about`, `standing`, `aimable` |
| R5 | this repository | Actions, `yard/packages/core/src/actions.ts` | 2026-12-13, the lane | `play`'s target; `endTurn`'s payload; `travel` |
| R6 | this repository | The effect vocabulary, `yard/packages/core/src/ops.ts` | 2026-12-13, the lane | Operations, triggers, counts, conditions; `MechOp`; `OPS_ALLOWED_IN` |
| R7 | this repository | Events, `yard/packages/core/src/events.ts` | 2026-12-13, the lane | 49 kinds; `cardRemoved`; `defeated` |
| R8 | this repository | Game state, `yard/packages/core/src/state.ts` | 2026-12-13, the lane | `Piles`, `TurnState`, `EffectSource`, the row of foes, `Screen`, schema 13 |
| R9 | this repository | The turn, `yard/packages/core/src/engine/turn.ts` | 2026-12-13, the lane | `startPlayerTurn`'s order; `endTurnThroughEnemyTurn` |
| R10 | this repository | Encounters, `yard/packages/core/src/engine/encounter.ts` | 2026-12-13, the lane | `startCardPlay`, `finishCardPlay`, `defeatEnemies`, `addEnemy` and `Arrival` |
| R11 | this repository | Zones, `yard/packages/core/src/engine/zones.ts` | 2026-12-13, the lane | `formDrawPile`, `drawCards`, `toExhausted`, the hand's discard |
| R12 | this repository | The interpreter and core's exports, `yard/packages/core/src/engine/interpreter.ts`, `yard/packages/core/src/index.ts`, `engine/damage.ts` | 2026-12-13, the lane | `runEffect`; `dealHit`, `addBlock`, `loseHp` |
| R13 | this repository | The first game's case steps, `yard/packages/mechanics/src/case/steps.ts` | 2026-12-13, the lane | `runAtOnce` |
| R14 | this repository | Legal actions, `yard/packages/core/src/engine/step.ts` | 2026-12-13, the lane | A fight's actions: plays and the payload menu |
| R15 | this repository | The map, `yard/packages/core/src/run/map.ts` header | 2026-12-13, the lane | A run on a map of branching paths |
| R16 | this repository | The shop and the rewards, `yard/packages/core/src/run/fence.ts`, `run/rewards.ts` | 2026-12-13, the lane | `removeCard`; `giveRelic`; `openPrize` |
| R17 | this repository | The summon operation, `yard/packages/core/src/ops/summon.ts` | 2026-12-13, the lane | `upTo`; arrivals from a Scene |
| R18 | this repository | Content types, `yard/packages/core/src/content.ts` | 2026-12-13, the lane | Card types, Habits, `MechData`, `kept` |
| R19 | this repository | The King Below's course, `yard/games/delve/mechanics/course/` (`index.ts`, `work.ts`, `port.ts`, `standing.ts`, `row.ts`, `kinds.ts`) and `content/map.ts` | 2026-12-13, the lane | The Work, its port, what stands, Swing Through, the map |
| R20 | this repository | The King Below's plan, `yard/games/delve/bible/plan.ts`, `PROMISES` | 2026-12-13, the lane | Promises 1, 2, 5, 6, 12, 13 |
| R21 | this repository | The King Below's client course, `yard/games/delve/client/course.tsx` header | 2026-12-13, the lane | A row of blocks drawn as drop targets |
| R22 | this repository | The client template, `yard/harness/scaffold/client/fight.tsx` header, and `yard/packages/shell/src/ui/RunMap.tsx` header | 2026-12-13, the lane | What a new game's screens draw |
| R23 | this repository | The shell's stage, `yard/packages/shell/src/game.ts` (`StageFigure`, `StageScene`, `StageTable`), `stage/actors.ts`, `stage/rig.ts` | 2026-12-13, the lane | Figures, backdrops, kinds |
| R24 | this repository | The turn search, `yard/packages/sim/src/turn-search.ts` | 2026-12-13, the lane | `T2_DEFAULTS`, `leafValue`, `habitWorth`, `rootContext`, probes |
| R25 | this repository | The growth-order check, `yard/packages/sim/src/grow-order.ts` | 2026-12-13, the lane, by R2's account | `search.one-order` |
| R26 | this repository | Delve's search probe, `docs/yard/delve/research/engine/probe-search.ts` | 2026-12-13, the lane; run unchanged | Its method and options |
| R27 | this repository | The probe's outputs, `docs/yard/last-train/research/engine/probe-search-delve.json`, `probe-search-beast.json` | 2026-12-13, written by this unit | Section 4 |
| R28 | this repository | Beast's probe outputs, `docs/yard/beast/research/engine/probe-search-delve.json`, `probe-search-beast.json`, `probe-search-four-dollars.json` | 2026-12-13, the lane | The measures at `61ce7382b` |
| R29 | this repository | The targets, `yard/harness/targets.ts` (`GOES_OFF` and each limit's `what`) | 2026-12-13, the lane | Section 5's limits, by id |
| R30 | this repository | The checks, `yard/harness/checks/bold/*.check.ts`, `content/core-share.check.ts`, `fights/safe-wait.check.ts`, `balance/growth-pays.check.ts`, `content/counts-explained.check.ts`, `content/count-twice.check.ts` | 2026-12-13, the lane: headers | What each measures |
| R31 | this repository | The stop page's balance and the scorecard, `yard/harness/stop/balance.ts`, `yard/harness/run/scorecard.ts` | 2026-12-13, the lane: found by `grep` | Who reads the goes-off limits |
| R32 | this repository | The architect's report, `yard/runs/last-train/results/T1/r1/p0/architect.md` | 2026-12-13, the trunk's checkout | This unit's contract; D10; the tags; the sizes |
| R33 | this repository | Last-train's manifest, brief and scaffold pack, `yard/games/last-train/` | 2026-12-13, the lane | No client; the scaffold's stand-in |
| R34 | this repository | The YARD brief, `docs/yard/BRIEF.md` section 5.37 | 2026-12-13, the lane | The owner's pitch |
| R35 | this repository | Commit `39a04c2cd` (2026-12-12), "animated 3D stages" | 2026-12-13, `git branch --contains`: not on the trunk or the lane | Where the 3D stages are |
| R36 | this repository | The run's late notes, `yard/runs/last-train/late-notes.md` | 2026-12-13, the trunk's checkout | LN209 to LN225 |
| R37 | this repository | Beast's pen, `yard/games/beast/bible/plan.ts` `PROMISES` | 2026-12-13, the lane | The pack the probe played |
| R38 | this repository | Everybody Back In's map, `yard/games/beast/content/map.ts`, `content/index.ts` | 2026-12-13, the lane | Its run on a map |
| R39 | this repository | The ledger as data, `yard/harness/ledger/rows.json` | 2026-12-13, the lane | L75's scope and holder |
| R40 | this repository | The act's start, `yard/packages/core/src/run/days.ts` | 2026-12-13, the lane | A card whose lifetime is the act leaves |
