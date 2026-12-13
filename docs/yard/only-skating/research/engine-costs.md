# What the engine carries for only-skating, and what each piece of a skating turn costs

Stage T1, research, for the sixth game (id `only-skating`), unit `house`. 2026-12-13. Subject: from the code only, what
the engine carries at the words lane's head for the pieces a skating turn, the dark gods' bargain and many pursuing
parties would need (LN258 to LN264, LN273), what each costs, and what the harness will read of them. No web reading
[read R2].

Code was read at the lane's head, `4f39e6467`. Last-train's account of the engine was written at `97191afda` on the same
day [read R1]. Since then no commit touched `yard/packages/core`, `yard/packages/sim`, `yard/packages/mechanics` or
`yard/packages/shell`; two files of `yard/packages/players` changed, 14 lines added and 9 removed [counted: `git log
--oneline 97191afda..HEAD` and `git diff --stat 97191afda HEAD -- yard/packages` in the lane]. So every finding of
last-train's account still holds, and this file cites it for the engine as a whole. It reads only what a skating kind
needs: the contract's members, the core vocabulary, two games' modules (beast's cage and dare, which landed after that
account, and Mothlight's wick), the search and the harness's measures. The search probe was not run again, since the
search has not changed (D11) [read R2; counted: the same `git log`].

One tool was written: `engine/census.ts`, which counts each built game's enemy kinds, fights and pose plan, with its
test; its output is `engine/census.json` (section 4) [read R19].

Every claim carries one tag, by the architect's rule 3: `read` with a reference id from the table at the end, `counted`
with the method, `inferred` with what it follows from, `judged` for an opinion [read R2]. Sizes use the scale beast's
and last-train's accounts used: S under about 300 changed lines, M 300 to 1,500, L more than that or a design decision
first; a size is always inferred [read R1, its sizes paragraph].

## 1. Findings

1. **No piece of a skating turn needs a large core change.** A chain, a bail, a spin count, a debt carried across
   fights, a debt skipped by a feat, a foe that takes gold, a foe that eats and a pursuit all fit the contract as it is.
   Core needs at most three S changes: a verb that takes a card from the deck in a fight, a verb that takes a relic,
   and a goal a module fills [inferred: section 3's table].
2. **A chain counted on every card played is Mothlight's chain.** Core already keeps the count, cards whose play has
   finished this turn (`playedThisTurn`, V2) [read R4]. Mothlight's hook says "Chain your cards in the right order", and
   five of its cards and one relic grow with that count, a starter card among them [read R15; counted: the cards and
   relics of R15's `cards.ts` whose amount reads `PLAYED`]. A skating chain built on that count alone repeats it
   (`what-binds.md` §4) [inferred: R4, R15].
3. **A chain that every card feeds reads as pool-fed.** `bold.spike-proved` fails a scaler that hands of cards drawn at
   random from the pool carry over the growth line: its partners are any cards [read R17, the `spike` and
   `bold.spike-proved` entries]. If every trick adds to the chain, the chain's pay-off is carried by any hand. B5.24-routes
   names the fix: a count the player arranges, never a cap [read R22]. So what the chain counts must be arranged (a kind
   of trick, a spin step, a landing), not cards played [inferred: R17, R22].
4. **The dark gods' debt has a precedent that is also a copy risk.** Beast's dare is a risk module that keeps its debts
   in the run's state, bills a lost bet's forfeit at the next turn's start or at the first turn of the next fight, and
   judges the bet by reading the cage's state without writing it [read R12, its header; R13, promises 19 to 21]. That is
   LN262's cost carried across fights and LN263's feat that voids it, built once already as a bet [inferred: R12 and
   the late notes R23]. Chaos's power differs in what is given first: power now, where a dare gives nothing until it is
   won [inferred: R12, R23].
5. **L62 shapes Chaos's cost.** A drawback is paid on a later turn and never takes progress already made on the defining
   mechanic [read R22]. The engine holds the second half: every hook of a risk module runs under a comparison of the
   defining module's state before and after, and throws on a write [read R3 `guardedAt`, `riskWrote`]. So a Chaos cost
   kept in the risk module cannot take the chain or the spin; a cost that does must live in the defining module, where
   L62 binds it only by the rule [inferred: R3, R22].
6. **The feat that skips the cost is readable from the risk module.** At a turn's end the defining module runs first,
   and the risk module then hears every public event it emitted (`runTurnEnd`, `heard`) [read R3]. A risk module may
   read the defining module's state, as the dare reads the cage's marks; only a write is refused [read R3, R12]. So "a
   720 lands, the debt is waived" needs nothing in core [inferred: R3, R12].
7. **A fight has no escape outcome.** An encounter ends in "victory" or "loss" only [read R5, `settle`; R8 `outcome`]. A
   module can take every foe off at once as "fled" (`defeatEnemies`), and a room cleared that way is won; an elite or
   boss room is won by clearing it while the defining module has no second way (`secondWay: false`) [read R5, R6
   `checkCleared`]. A pursuit can end a fight that way. Two limits bind it: a module's `progress` may never fall inside
   a fight (`mechanic.contract`'s probe), so a gap the pursuers close is not `progress`; and the route and strength
   measures read damage, so cards that only open a gap read as dealing nothing [read R3, `progress`; R18, `routes.ts`
   header].
8. **A foe can take gold with nothing new; the boss measure does not see it.** Core exports `gainGold(sim, delta)`,
   which takes a negative delta and logs a `gold` event; beast's dare already pays through it [read R7, R12, R27]. No
   enemy operation takes gold, a card or a relic, but a module's enemy operation (`mech`) can [read R4 `INTENT`, R3
   `enemyOp`]. `content.boss-threatens` counts health, Block and a card put out of play as a foe turn's threat, and not
   gold [read R18, `boss.ts` header]. A boss whose turns only take loot reads as idle; ask `T1-threat-loot` asks the
   harness to read gold taken as a threat [inferred: R18].
9. **A card taken for the run, and a relic taken, have no verb.** In a fight the deck loses a card only at the fight's
   end for a card whose lifetime is the fight; the shop's removal and an act's start are the other ways [read R1,
   finding 9 and K10]. The run's relics only grow (`giveRelic`) [read R7]. Each is S in core [inferred: R1, R7].
10. **The yard's packs carry 8 to 43 enemy kinds, and each kind costs 4 or 5 painted pictures.** The first game's pack
    holds 43 kinds, the second's probe pack 17 and the third's probe pack 8 [counted: R19]. The two pose plans paint
    each enemy kind 4 or 5 times and a boss once more [counted: R20, by R19]. Every enemy has a picture of its own
    (B5.14-skin) [read R22]. Section 4 turns these into a number of parties [inferred: section 4].
11. **A chain cashed by a landing card is the search's blind spot.** The turn search values every node as a leaf that
    ends the turn there, and keeps a depth's best leaves under its beam, so a set-up play whose own leaf looks poor can
    fall out; only a kill gets a deeper look (`closingLine`) [read R10]. A chain banked at the turn's end shows its worth
    at every prefix. A chain banked only on a landing card shows none until the landing, unless the module's `value`
    prices the open chain [inferred: R10; R1 finding 5].
12. **The run layer has no stop that sells power.** A map's stops fight, rest, study, shop, give a prize, or offer one
    of rest, study and shop [read R8 `StopDoes`]. A module's act between fights (`hub`) is offered on the board and the
    reward screen, from the risk module as well as the defining one, as delve's forge is [read R3 `hubOffers`; R26]. The
    dark gods' offer fits there with nothing new [inferred: R3, R26].

## 2. What changed since last-train's account

Caption: the change and where it was read [read the reference in each row; counted where a row says so].

| What | Then (`97191afda`) | Now (`4f39e6467`) | Read |
|---|---|---|---|
| Core, sim, mechanics, shell | As last-train's account read them | Unchanged: no commit touched them [counted: `git log --oneline 97191afda..HEAD` over the four folders] | R1 |
| Players | As then | Two files changed (`bin/session.ts`, `test/arm.test.ts`) [counted: `git diff --stat`] | R1 |
| Beast's defining module | The pen: Fright to a thing's nerve, the press at the turn's end | The cage: a thing runs in as its Fright reaches its nerve; bars cover its push and the turn's end shuts the door [read R13, promises 1 to 5] | R13 |
| Beast's risk module | The dare, judged at the end of the turn after | The dare, judged at the next door that shuts; a lost forfeit lands next turn or at the next fight's first turn [read R12, R13 promise 19] | R12, R13 |
| Mothlight | `yard-moth-pool` at `44c001118` | `yard-moth-pool` at `b3959ae8b`: more cards and a pool test; the wick and its hook unchanged in kind [counted: `git diff --stat 44c001118 yard-moth-pool -- yard/games/mothlight`] | R15 |
| The ledger | 376 rows | 394 rows: LN257 to LN274 added for only-skating; no row changed [counted: R22 against `git show 97191afda:yard/harness/ledger/rows.json`] | R22 |

## 3. The cost of each kind

Read each row as: what the kind needs, what the engine has at this head, what a client draws today, and its size. "The
engine has" assumes the contract as built [read R3]. "Draws today" is the client template and the shell, since
only-skating has no client, and neither changed since last-train's account read them [read: docs/yard/last-train/research/engine-costs.md R22; counted: `git log` over `yard/packages/shell` and `yard/harness/scaffold`, 0 commits].

Caption for the table: each cell carries its own tag where it states a fact, and every size is inferred from its row's cells [inferred: R1's scale].

| Kind | Row | What it needs | What the engine has at this head (file, symbol) | What the client draws today | Size S, M or L | Cite |
|---|---|---|---|---|---|---|
| **K1** a trick chain within a turn | LN258 | A count that grows with each card played and is cashed at the turn's end or on a landing card. | Core keeps cards played this turn (`Count` `playedThisTurn`; `turnState.played`, raised in `finishCardPlay`), and any amount may grow with it (`Amount` `per`) [read R4, R5]. A module's own count grows by a card's `mech` operation, whose `n` may be such an amount, and is cashed in `hooks.turnEnd` or by a landing card's `mech` [read R3 `cardOp`, `hooks`]. No module member hears every card played; only a card that carries the module's operation reaches it [read R3]. | The template's `Counter`, a glyph and a number with a tooltip [read: docs/yard/last-train/research/engine-costs.md R22]. | Core none; module S; client S [inferred: from this row's cells, R1's scale]. | [read R3, R4, R5; inferred: the size, from this row's cells] |
| **K2** a bail | LN258 | The chain lost when a condition breaks: a hit taken, a wrong card, an over-reach. | `beforeBlock` sees every hit on the player before Block, with its amount and flags, and the player's Block is readable then [read R3]. `canPlay` refuses a card with a reason [read R3]. A card's `mech` can reset the count; core's `if` with `compare` reads only core counts [read R4]. Foes hit on their own turn, after the player's turn has ended, so a hit can break only a chain that is still open after the turn [read R1, finding 4]. | Nothing marks a chain lost; a module's events can be told in words (`tell`) [read R3]. | Core none; module S [inferred: from this row's cells, R1's scale]. | [read R1, R3, R4; inferred: the size, from this row's cells] |
| **K3** spin | LN263, LN264 | A count added in steps by tricks and read by a threshold such as 720. | A module count (`counts`, `CountDef`: read, set, says, claims) that the harness reads in play [read R3]. A card that reads it is the module's: core's `compare` cannot read a module's count, so its words come from `cardText` [read R3, R4]. The owner's 720 is a number in the module's `tuning`, built first as given with a dated comment (LN264's holder) [read R22]. | The `Counter` chip [read: docs/yard/last-train/research/engine-costs.md R22]. | Core none; module S [inferred: from this row's cells, R1's scale]. | [read R3, R4, R22; inferred: the size, from this row's cells] |
| **K4** power taken now, its cost due later, across fights | LN262 | A debt taken by choice, kept between fights, billed on a later turn. | A risk module's run state (`run.init`, `run.close`, `carried` beside the gold on every screen) and fight state; `hooks.turnStart`, where the risk module bills before the defining module starts (`runTurnStart`) [read R3]. Beast's dare bills a forfeit at the next turn or the next fight's first turn through `dealHit` [read R12]. A `hub` offer between fights from either module [read R3 `hubOffers`]. | `carried` words beside the gold; the board's hub offers, as delve's forge [read R3, R26]. | Core none; module M [inferred: from this row's cells, R1's scale]. | [read R3, R12, R26; inferred: the size, from this row's cells] |
| **K5** a cost skipped when a threshold feat lands | LN263 | The debt waived when the spin, or another feat, reaches its mark. | The risk module hears the defining module's events at the turn's end and may read its state; only a write is refused (L62) [read R3 `runTurnEnd`, `guardedAt`]. Beast's dare judges a bet from the cage's marks that way [read R12]. | Nothing. | Core none; module S [inferred: from this row's cells, R1's scale]. | [read R3, R12; inferred: the size, from this row's cells] |
| **K6** many parties | LN269, LN273 | Enemy kinds by party, per act and per run; what the pack and the art carry. | An enemy states its acts and a role string; no field names a party, so a party is content's naming and the encounters' make-up [read R8 `EnemyDef`]. An enemy calls in one at a time (B5.13-summons) [read R22]. | The stage draws each figure by its art key; every enemy has its own picture (B5.14-skin) [read: docs/yard/last-train/research/engine-costs.md R23; read R22]. | Core none; content and art grow with the count (section 4): L at many parties [inferred: from this row's cells, R1's scale]. | [read R8, R22; inferred: the size, from this row's cells] |
| **K7** a foe that takes the player's loot | LN259 | Gold, a card or a relic taken by a foe. | Gold: a module's enemy operation calls `gainGold(es, -n)`, which logs `gold` [read R3 `enemyOp`, R7, R27]. A card for the fight: the module holds it out of the draw, as last-train's K10 read [read R1, K10]. A card for the run: no verb in a fight [read R1, finding 9]. A relic: none; `giveRelic` only adds [read R7]. | Gold beside the run on every screen; nothing shows a card or relic held by a foe [read: docs/yard/last-train/research/engine-costs.md R22]. | Gold: core none, module S. A card for the run or a relic: core S each [inferred: from this row's cells, R1's scale]. | [read R1, R3, R7; inferred: the size, from this row's cells] |
| **K8** a foe that eats | LN260 | A bite that feeds the foe; a card eaten; the skater grabbed or swallowed. | A foe mends itself (`mend`) [read R4]. A card eaten is K7's card. A grab is a module's mark, not a status: core's four status behaviours hold none that only marks (beast's note on Spooked and Hiding) [read R9; R14, `statuses.ts`]. A swallow is module state with `canPlay` refusing cards and `aimable` naming only the swallower [read R3]. | A figure stands, is hit, attacks or falls; none is drawn inside another [read: docs/yard/last-train/research/engine-costs.md R23]. | Bite: none. Grab: module S. Swallow: module M, client M [inferred: from this row's cells, R1's scale]. | [read R3, R4, R9; inferred: the size, from this row's cells] |
| **K9** ground | LN261 | A state of the fight's place that a foe owns, and pushing or trespass. | The row of foes is one row; a module keeps places in its own state, says which foes a card may aim at (`aimable`), and words a hit by its flags (`hitWords`) [read R3; read: docs/yard/last-train/research/engine-costs.md R8]. The King Below keeps a row of places for a fight [read: docs/yard/last-train/research/engine-costs.md R19]. A Scene acts at a spot of the picture (`SceneDef.at`) [read R8]. | Foes stand on the stage as figures; no zone of the floor is drawn [read: docs/yard/last-train/research/engine-costs.md R23]. | Core none; module M; client M [inferred: from this row's cells, R1's scale]. | [read R3, R8; inferred: the size, from this row's cells] |
| **K10** pursuit | LN259, LN260, LN261 | The distance between the skater and the pursuers, and escape as a way to end a fight. | The rival meter: named foes' Advance intents fill it, a card's `meter` operation drains it, and it does its `result` once when full (rules 60 to 62); Her Mark's runner fills one to warn his boss [read R4, R8 `RivalDef`, R16]. Or a module's gap, with escape as `defeatEnemies(es, uids, "fled")`, which clears the room and wins it [read R5, R6]. `progress` never falls (`mechanic.contract`) [read R3]. | The client template draws no rival meter and no gap [counted: `grep` of `yard/harness/scaffold/client` for "rival", none; read: docs/yard/last-train/research/engine-costs.md R22]. | Meter: core none. A gap and escape: module M, client M [inferred: from this row's cells, R1's scale]. | [read R3, R4, R5, R6, R16; inferred: the size, from this row's cells] |
| **K11** the run as sessions | LN258 | A skating session's shape (a timer, goals) inside the map. | A timer is barred by L75; its gate `content.no-clock` is pending [read R22]. A case's optional step takes only a symbols goal, the first game's [read R8 `OptionalStepDef`]. A map's act is rows of stops, each stop's kind shown ahead [read R8; read: docs/yard/last-train/research/engine-costs.md R15]. | The map; a fight's step line [read: docs/yard/last-train/research/engine-costs.md R22]. | Timer: barred. A goal a module fills: core S. Sessions as acts or stops: content only [inferred: from this row's cells, R1's scale]. | [read R8, R22; inferred: the size, from this row's cells] |
| **K12** the pilot | LN258 | What a chain turn does to the search's action space and cost. | Section 3's notes and section 5 [counted: R11]. | Not drawn. | See below [inferred: from this row's cells, R1's scale]. | [counted: R11; inferred: the size, from this row's cells] |

Notes on the table [inferred: from the table, R1, R3 and R12].

- The skating turn fits the contract: a defining module that keeps the chain and the spin in its fight state, hears
  tricks through each card's `mech`, cashes at `turnEnd`, and prices an open chain in `value`.
- The dark gods fit a risk module: debts in the run state, offers through `hub`, bills at `turnStart`, a waiver read
  from the defining module's events. This is beast's dare's shape.
- Core's S changes are needed only if a draft takes a card or a relic for the run, or wants a session goal on the step
  line that a module fills.

**K12, the pilot, in numbers.** A chain turn is a card tree: each card played is a node, and order matters when a card
reads the cards before it [read R10]. Playing j of h cards in order gives h!/(h−j)! lines; a hand of five played whole
gives 120. To see every line of a five-card hand the search would expand 206 prefixes, past its cap of 120 expansions,
and its default beam keeps 10 prefixes a depth [inferred: arithmetic; read R10 `T2_DEFAULTS`]. The nearest measured shape is the first game, whose turn is a card
tree with a payload at each leaf: at `61ce7382b` its median search met 8 plays at the root (p90 13) and made 4,575
engine calls (p90 55,014), and the wide beam beat the default in 7.5% of searches [counted: R11, the first game's
`summary`]. Beast's pen at `97191afda`: 6 plays at the root (p90 9), 381 engine calls (p90 14,424), the wide beam better
in 10.8% [counted: R11, beast's `summary`]. A chain whose cards each read the cards before them asks more of the order
than either game did, so the wide beam's share is the number A2 must read on the pack [inferred: R10, R11].

## 4. How many parties the game can carry (LN273)

Caption: what the yard's built packs hold, from the census at `4f39e6467` [counted: R19, `engine/census.json`, each pack as its manifest names it; the pose plans R20].

| Game, pack | Enemy kinds | By act | Kinds in one fight, median and most | Pictures a kind (boss extra) |
|---|---|---|---|---|
| Her Mark, `noir` | 43 | act 1: 16, act 2: 16, act 3: 13, by role and counted in each act a kind is in | 4, 6 | no pose plan |
| The King Below, `delve-probe` | 17 | act 1: 6, act 2: 6, act 3: 5 | 1, 2 | 5 (1) |
| Everybody Back In, `beast-probe` | 8 | act 1: 8 | 2, 3 | 4 (1) |
| Only Skating, `scaffold` | 1 | act 1: 1 | 1, 1 | no pose plan |

What bounds the number [read the reference in each line].

- `content.counts` names the enemy types and bosses of a game's content; it is advisory, its source "invented" from
  the first game's bible [read R17]. No limit caps the number of enemy kinds; the other enemy limits read their health,
  growth and encounter shapes [read R17].
- Every enemy and person has a picture of their own (B5.14-skin, held by `story.one-face-one-person`) [read R22].
- An act's path in the reference meets about 7 hallway fights, 1.1 elites (1.7 at Ascension 1 and up) and the boss;
  a run about 22 hallway fights, 3 to 5 elites and 3 bosses [read R21, §5].
- No enemy calls in two at once (B5.13-summons) [read R22].

What follows [inferred: from the lines above and the census].

- At two to four kinds a party, the enemy types `content.counts` names hold between a quarter and a half as many
  parties, before the bosses. The first game's pack, the largest the yard has built, would hold 10 to 21 parties.
- A party is learned by meeting it. An act's path meets about nine fights, so an act that shows each party twice or
  more shows four or five parties. Three acts that share some and add some show six to twelve in a run.
- The art grows with the kinds, not the parties: four or five painted pictures a kind and one more a boss. A party of
  three kinds costs 12 to 15 pictures, and no picture is reused.
- LN269 names five tropes (armoured knights, conscripts, metal undead, green brutes, dark gods). Five parties fit in
  one act; LN273's "as many as possible" is then a matter of acts and the pack's size, not of the engine.

## 5. The harness's measures that will read a chain turn

Each row names a check, the limits it reads by id, what it measures, and how a chain that multiplies would read on it.
No limit's number is copied here; each lives in `yard/harness/targets.ts` [read R17].

Caption: the check, its limits and what it measures [read R17, R18; read: docs/yard/last-train/research/engine-costs.md R30]; how a chain reads [inferred: from what it measures and sections 1 and 3].

| Check | Limits | What it measures | How a chain turn would read on it |
|---|---|---|---|
| `bold.routes` | `routes.line`, `routes.count`, `routes.windows`, `routes.stress` | Separate arranged routes whose damage a turn in the late window clears the growth line against the base's early window | A chain that starts again each turn multiplies from the first turn; the measure reads it against the base's early turns, so it is seen, where the deck's own ratio would cancel it |
| `bold.spike-proved` | `bold.spike-proved` (`spike`) | Every scaler that clears the line does so only with the partners it names; alone it is self-starting, carried by random hands it is pool-fed | A pay-off fed by every card played is pool-fed; one fed by a trick kind, a spin step or a landing names its partners |
| `bold.far-stronger` | `strength.far-stronger`, `strength.times`, `strength.bound`, `strength.share`, `strength.work`, `strength.group`, `strength.unnamed` | One card's excess with nothing arranged; a starter card's share of the starter's damage against its share of effort | A starter card that grows with the chain (a Mothlight starter card does) takes a share of the damage far over its share of effort |
| `bold.one-route` | `routes.one-route`, `routes.share-reference`, `routes.least-decks` | The share of the strongest player's winning decks the most-ridden route holds | One chain pay-off in every winning deck fails it; the chain itself is not a route |
| none registered | `bold.goes-off`, `bold.big-turn`, `bold.growth-ratio`, `bold.systems-multiply` | Runs that went off; one big turn; damage over a fight's last third against its first | A landed 720 is a big turn; read by the stop page and the scorecard, not by a check [read: docs/yard/last-train/research/engine-costs.md R31] |
| none registered | `pace.median-turns`, `pace.one-turn-closes` | Turns in an ordinary fight; fights closed in one turn | A chain that multiplies closes ordinary fights in one turn once it is built |
| `fights.safe-wait` | `wait.cost`, `wait.turns`, `wait.runs` | The health a waiter loses against the plain player | A spin or chain kept across turns while the skater blocks is the waiter's line; one that resets each turn has none |
| `balance.growth-pays` | `growth.pays`, `growth.act` | Whether taking cards beats taking none at the second act's boss | A chain of any cards favours a thin deck that finds its chain each turn; growth must still pay (LN76, LN77) |
| `content.core-share` | `share.*` | Each core mechanic's share of the card kinds and relics that make or pay its counts | If every card adds to the chain, every card makes it; the share then reads the pay-offs |
| `content.counts-explained`, `content.count-twice` | `counts.explained`, `counts.one-job`, `counts.runs` | Each count read for what raises it and what it does; two counts that do one job | A score, a multiplier, a spin and a special meter on one screen are four counts of one mechanic; any two that move one thing fail |
| `content.boss-threatens`, `fights.boss-acts` | `boss.setup`, `boss.idle-line`, `boss.due-within` | Whether a boss's or elite's turns take health, Block or a card | A pursuer that takes only gold, or only closes a gap, reads idle unless a threat comes due |
| `fights.every-fight-ends` | `fights.first-runs` | Fights the strongest and a wide player cannot finish | Pursuers that close every turn the gap the skater opens undo his work each turn (LN154) |
| `mechanic.contract` | none | The modules' members, the L62 comparison, `progress` never falling | A gap that the foes close cannot be the module's `progress` |
| `mechanic.scales`, `mechanic.scales-said` | none | What each module card grows with, and that its words say so | A trick that grows with the chain says so on the card |

## 6. What it means for the later stages

- **T3.** Each draft says what the chain counts (finding 3), when it is cashed (finding 11), what a bail loses and
  when a bail can happen (K2), and where the dark gods live: a risk module with a `hub` offer and a waiver read from the
  defining module (findings 4 to 6) [inferred: sections 1 and 3].
- **T3 and T4.** If a draft takes a card or a relic for the run, or wants a session goal a module fills, the core asks
  go to the harness as asks, as the third game's did [inferred: K7, K11; read R1, section 6].
- **T3 and A4.** A pursuer's turn takes health, Block or a card, or sets up one that comes due, or it reads idle
  (finding 8) [inferred: section 5].
- **T2, A3 and T6.** The number of parties is a matter of acts, the pack and the art (section 4) [inferred: section 4].
- **A2.** The probe's wide measure on T4's pack tests the beam on a chain turn, with `--wide 50` [inferred: K12; read:
  docs/yard/last-train/research/engine-costs.md R26].

## 7. Forks

Each fork's options and what settles it are [judged] from sections 1, 3 and 4.

| Fork | Options | What settles it |
|---|---|---|
| What the chain counts | Cards played (core's count); trick kinds in an order; spin steps; a landing | Finding 3; the copy check with Mothlight (`what-binds.md` §4) |
| When the chain is cashed | At the turn's end; on a landing card; carried to the next turn | Finding 11; `fights.safe-wait` for a carried chain |
| Where Chaos's cost lands | The risk module's own debt (L62 held by the engine); the defining module's state (L62 held by the rule only) | Finding 5 |
| How a pursuit is kept | The rival meter; a module's gap with escape | K10; the copy check with Her Mark's runner |
| What a pursuer takes | Gold; a card for the fight; a card for the run; a relic | K7's sizes; finding 8 |

## 8. Questions for later stages

- **Q-house-1** (LN258, B5.24-routes; T3): What does the chain count, so that its pay-off is arranged and not fed by
  every card? A count of cards played is pool-fed and is Mothlight's chain. [inferred: from findings 2 and 3]
- **Q-house-2** (LN258; T3, A2): Is the chain cashed at the turn's end, or on a landing card, and if on a landing card,
  how does the module's `value` price a chain still open? [inferred: from finding 11 and K12]
- **Q-house-3** (LN258; T3): When can a bail happen, given that foes hit after the player's turn has ended? [inferred:
  from K2]
- **Q-house-4** (LN262, L62; T3): Is Chaos's debt the risk module's, so the engine holds L62, and what is it paid in?
  [inferred: from finding 5 and K4]
- **Q-house-5** (LN262, LN263, B5.16-own-turn; T3): How does the dark gods' bargain differ from beast's dare, a bet
  whose met condition voids a forfeit due next turn or next fight? [inferred: from finding 4]
- **Q-house-6** (LN259, LN260, LN261; T3, A4): What does each pursuing party take on its turns, so that its turns
  threaten as `content.boss-threatens` reads a threat? [inferred: from finding 8 and section 5]
- **Q-house-7** (LN273; T2, A3, T6): How many parties does a run show, and in how many acts, given the pack's size and
  four or five pictures a kind? [inferred: from section 4]
- **Q-house-8** (LN259, LN260, LN261; T3): Does a fight end by escape, and if so, how is escape read by the measures
  that read damage? [inferred: from finding 7 and K10]

## Not reached

- The search probe was not run again: the search has not changed since last-train ran it (D11).
- No chain turn exists to measure; K12's numbers are other games' turns.
- The shell and the client template were read through last-train's account, which read them at `97191afda`; neither
  changed since.
- Mothlight was read on its branch with `git show`, never checked out; its client was not read.
- The harness's checks were read by their headers and their limits' `what`, not run.
- No web reading, by this unit's brief.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | this repository | Last-train's T1 account of the engine, `docs/yard/last-train/research/engine-costs.md` | 2026-12-13, the lane at `4f39e6467` | What still holds; its scale; finding 9; K10; its client rows |
| R2 | this repository | The architect's report, `yard/runs/only-skating/results/T1/r1/p0/architect.md` | 2026-12-13, the trunk's checkout | This unit's contract; D11; the tags; the sizes |
| R3 | this repository | The contract's code, `yard/packages/core/src/mechanic.ts` | 2026-12-13, the lane | Members, `guardedAt`, `riskWrote`, `runTurnStart`, `runTurnEnd`, `hubOffers`, `progress`, `cardOp`, `enemyOp` |
| R4 | this repository | The effect vocabulary, `yard/packages/core/src/ops.ts` | 2026-12-13, the lane | `Count`, `playedThisTurn`, `compare`, `mend`, `meter`, `INTENT`, `MechOp` |
| R5 | this repository | Encounters, `yard/packages/core/src/engine/encounter.ts` | 2026-12-13, the lane | `finishCardPlay`, `settle`, `defeatEnemies`, `addEnemy` |
| R6 | this repository | Waves, `yard/packages/core/src/engine/waves.ts` | 2026-12-13, the lane | `checkCleared`, rule 182 and the second way |
| R7 | this repository | Rewards, `yard/packages/core/src/run/rewards.ts` | 2026-12-13, the lane | `gainGold`, `giveRelic` |
| R8 | this repository | Content and state types, `yard/packages/core/src/content.ts` and `state.ts` | 2026-12-13, the lane | `EnemyDef`, `StopDoes`, `OptionalStepDef`, `RivalDef`, `SceneDef`, `outcome` |
| R9 | this repository | Statuses, `yard/packages/core/src/statuses.ts` | 2026-12-13, the lane | The four behaviours |
| R10 | this repository | The turn search, `yard/packages/sim/src/turn-search.ts` | 2026-12-13, the lane | `T2_DEFAULTS`, `searchTurn`, `closingLine` |
| R11 | this repository | The search probe's outputs, `docs/yard/last-train/research/engine/probe-search-beast.json`, `probe-search-delve.json` and `docs/yard/beast/research/engine/probe-search-four-dollars.json` | 2026-12-13, the lane | K12's numbers |
| R12 | this repository | Beast's risk module, `yard/games/beast/mechanics/dare/index.ts` | 2026-12-13, the lane: its header | Debts in the run, bills, reading the cage, `gainGold` |
| R13 | this repository | Beast's plan, `yard/games/beast/bible/plan.ts` `PROMISES` | 2026-12-13, the lane | The cage and the dare as promised |
| R14 | this repository | Beast's trophies and statuses, `yard/games/beast/content/relics.ts`, `content/statuses.ts` | 2026-12-13, the lane | Marks that are not statuses |
| R15 | this repository | Mothlight's manifest, module and cards, `yard/games/mothlight/game.json`, `mechanics/wick.ts`, `content/cards.ts` | 2026-12-13, `git show yard-moth-pool:` at `b3959ae8b` | Its hook; its chain on cards played |
| R16 | this repository | Her Mark's cases, `yard/packages/content-noir/src/act1/cases.ts` | 2026-12-13, the lane | The runner's rival meter |
| R17 | this repository | The targets, `yard/harness/targets.ts` | 2026-12-13, the lane | Each limit's `what`, by id |
| R18 | this repository | The route and boss measures, `yard/packages/discover/src/routes.ts` and `boss.ts` headers | 2026-12-13, the lane | What they read |
| R19 | this repository | The census, `docs/yard/only-skating/research/engine/census.ts` and `census.json` | 2026-12-13, written and run by this unit | Section 4 |
| R20 | this repository | The pose plans, `yard/games/beast/style/poses.json`, `yard/games/delve/style/poses.json` | 2026-12-13, the lane | Pictures a kind |
| R21 | this repository | The reference's economy, `docs/yard/research/spire-economy.md` section 5 | 2026-12-13, the lane | Fights a path meets |
| R22 | this repository | The ledger as data, `yard/harness/ledger/rows.json` | 2026-12-13, the lane | L62, L75, B5.13-summons, B5.14-skin, B5.24-routes, LN264's holder |
| R23 | this repository | The run's late notes, `yard/runs/only-skating/late-notes.md` | 2026-12-13, the trunk's checkout | LN257 to LN274 |
| R24 | this repository | The YARD brief, `docs/yard/BRIEF.md` section 5.39 | 2026-12-13, the lane | The owner's words |
| R25 | this repository | The run's record, `yard/runs/only-skating/run.json` | 2026-12-13, the trunk's checkout | The theme |
| R26 | this repository | The King Below's course module, `yard/games/delve/mechanics/course/index.ts` (`hub: forge`), and `yard/packages/core/src/run/days.ts` | 2026-12-13, the lane | A module's act between fights |
| R27 | this repository | Core's exports, `yard/packages/core/src/index.ts` | 2026-12-13, the lane | `gainGold` and the engine verbs a module may call |
