# What the engine carries for pelagic: a fight that plays like Magic, and a deck that holds its own mana

Stage T1, research, for the seventh game (id `pelagic`), unit `house`. 2026-12-19. Subject: from the code only, what the
yard's engine carries at the words lane's head for a fight that plays like Magic: The Gathering (LN2003, LN2028), a deck
that holds its own mana (LN2004 to LN2006, LN2030), rewards that lean to the deck's colours (LN2008, LN2031), the foe
both ways (LN2029, L8), keywords as wiki terms (LN2011, LN2032) and a look built in code (LN2033, LN2035); what each
costs; and what the harness will read of it. No web reading [read R2].

Code was read at the lane's head, `afd7a92af`. Only-skating's account of the engine was written at `4f39e6467`
[read R1]. Since then 200 commits touched `yard/packages/core`, `sim`, `mechanics`, `shell`, `players` or `protocol`,
and `core/src` has 33 files changed, 1,002 lines added and 133 removed [counted: `git log --oneline 4f39e6467..HEAD`
over the six folders, and `git diff --shortstat 4f39e6467 HEAD -- yard/packages/core/src`, in the lane at `afd7a92af`].
Only-skating's findings on the contract's shape, the risk module under L62 and the run layer's stops still hold where
section 2 does not say otherwise, and this file cites them [read R1; inferred: from section 2's table]. The turn search
changed after `4f39e6467`, so delve's search probe was run again, unchanged, by the architect's D11; its outputs are
`engine/probe-search-*.json` (section 4) [read R2; read R17; counted: `git diff --stat 4f39e6467 HEAD` over
`yard/packages/sim/src/turn-search.ts` and `eval.ts`, 2 files, 317 lines added, 38 removed].

Every claim carries one tag, by the architect's rule 3: `read` with a reference id from the table at the end, `counted`
with the method, `inferred` with what it follows from, `judged` for an opinion [read R2]. Sizes use the scale the
earlier accounts used: S under about 300 changed lines, M 300 to 1,500, L more than that or a design decision first; a
size is always inferred [read R1, its sizes paragraph].

## 1. Findings

1. **The yard's engine is a Slay the Spire chassis, and a Magic-like fight lands on it in three sizes.** A fight is the
   player's turn of plays against foes who act from patterns and show their next act; energy is one number set each
   turn; the foes' turn runs whole inside the step that ends the player's turn [read R4 `PlayerCombat`, `ShownIntent`;
   read R7; read R8 `runEnemyTurn`]. What a module can carry with no core change: sources and spells in one deck, colours
   and a pool that empties, creatures that stay, the player's attack, blocks declared against shown intents, basic
   sources added and removed between fights, and the button (K1 to K4, K7 to K9). What needs a small core change: a
   foe's hidden hand, offers weighted to the deck's colours, and an energy pool read from sources (K6, K10, K1). What
   needs a large one: blocks chosen after the foe declares its attack, and any answer in the foe's turn (K4's second
   way, K5) [inferred: section 3's table].
2. **Nothing the player does can happen in the foe's turn.** A card can be played only in the player's phase
   (`cannotPlay`: "it is not your turn"), legal actions are listed only then, and `endTurn` runs the foes' whole turn
   and the next turn's start in one step [read R6 `cannotPlay`; read R8 `runEnemyTurn`, `step.ts` line 203]. An effect
   resolves at once: the only pause is a choice the player answers (a scry, a top-deck, an exhaust from hand), never a
   stack of effects waiting for answers [read R4 `Choice`, `Pending`]. So Magic's instant speed, its stack and its
   priority have no place in core, and blocks picked after the foe's attackers are declared need a choice inside the
   foe's turn: core L, and the search L beside it [inferred: R4, R6, R8; R15].
3. **Blocks against shown intents fit the contract as it is.** A foe shows what it will do and for how much before the
   player's turn ends (rules 46 to 48), so the player can name a blocker for each shown hit as part of the end of the
   turn, as delve's Work and Only Skating's landing ride the end-turn payload; the module's `beforeBlock` then sends each
   hit to its blocker [read R3 `EndTurnPayloads`, `beforeBlock`; read R4 `ShownIntent`; read R20; read R21]. That is a Magic block made
   before the attack, against a declared attack: the defender still picks, and a Magic player reads it on sight only if
   the screen shows which foe hits which blocker [inferred: R3; judged].
4. **A foe with a deck of its own fits a module, but its hand would not be hidden from the search.** A module's enemy
   operation runs anything in the module's state when the foe acts, and a module may roll on a key of its own, as
   delve's noise and only-skating's dark gods do [read R3 `enemyOp`; read R20 `tellKey`; read R21 `godsKey`]. The public
   sample the searching player plans on draws again only the chassis's hidden parts (the draw pile's order, the
   seed's rolls, hidden intents); "everything else in GameState is on the screen", a module's state included [read R9].
   A foe's library and hand kept in module state would be read by the search as seen: core S to M, a module member that
   draws its hidden part again [inferred: R9, R15].
5. **Energy is one number with no colour, and a card's cost is one number.** A card's face holds `cost`, paid from
   energy as the card leaves the hand; the turn sets energy to the economy's number plus every `energyPerTurn` static
   of a relic or a Habit in play [read R5 `CardFace`; read R6 `startCardPlay`; read R7 `turn.ts` lines 60 to 66,
   `forEachPassive`]. A card's one closed field of kind, `archetype`, is the first game's list of names [read R5
   `Archetype`]. Colours can live in a module: a card's `mech` data holds its coloured cost, `canPlay` refuses a card the
   pool cannot pay, `cardOp` pays it, and a count declared `empties: "turn-end"` is the pool that empties [read R3
   `canPlay`, `cardOp`, `CountDef.empties`; read R5 `MechData`]. Beast's cage already plays with no energy at all: a
   card's price is its Loud number [read: docs/yard/only-skating/research/what-binds.md R10].
6. **A source put down needs nothing new, but the energy pool reads only the economy's number.** A Habit stays in play
   and its passives' `energyPerTurn` raises every later turn's energy; its play can gain energy now; a module's
   `canPlay` can refuse a second source in a turn [read R5 `HabitCardDef`; read R7; read R3 `canPlay`]. But
   `hasEnergyPool` is `economy.energy > 0`, so a game whose energy comes only from sources reads as having none, and the
   client template then draws no energy counter [read R10 `chassis.ts` `hasEnergyPool`, `unusedParts`; read R23].
7. **Rewards cannot lean to the deck's colours today.** Each offer slot rolls a rarity and then draws a card at even
   odds from the pool's cards of that rarity; nothing reads the deck or a colour [read R10 `rollOffer`, `rewardCards`].
   LN2031's stated weight needs a weight the draw reads, kept to the seed's rolls: core S [inferred: R10].
8. **Basic sources added and removed between fights fit a module's act between fights.** A module's hub lists offers
   on the board and on every reward screen and takes one without ending the day; its `apply` writes the run, and core
   exports `createCard`, which makes a card for the run, while the Fence takes a card out by deleting it from the deck
   [read R3 `HubActs`, `HubAt`; read R10 `createCard`; read R11 `removeCard`]. The board's offers stand on a map game's
   board too [read R12 `observe.ts` line 1306]. Last Train's Berths are such a hub already, a card set to open each
   fight [read R19].
9. **The button is one more hub offer.** An offer carries `name`, `price` and `gives`; `gives` can hold the one line
   LN2030 asks for, and its `apply` sets the deck's sources to the formula's answer through K8's two verbs; the player
   overrules it with K8's own offers after it [read R3 `HubOffer`; read: yard/runs/pelagic/late-notes.md, LN2030;
   inferred: R3, finding 8]. The formula is the mana research's, and it reads each card's colours from its `mech` data
   [inferred: finding 5].
10. **The wiki's shared words are the Spire genre's, and none is Magic's.** A game's glossary maps each term onto a
    canonical behaviour (draw, exhaust, energy, Power, Block, intent, relic) or is the game's own [read R13]. A source
    put down, tapping, a creature that stays, attackers and blockers, an answer in the foe's turn and coloured mana map
    onto none, so each is a term of Pelagic's own words (LN2011) [inferred: R13]. The popouts and the phone are the other
    kit's to build, reading this data (LN2032) [read R24].
11. **The search is cheaper per decision than when only-skating read it, and a Magic-like turn multiplies it.** At
    `afd7a92af` the probe's median decision made 110 to 243 engine calls on four of the five built games and 3,918 on
    Her Mark, the game with the most plays at the root, and the wide beam beat the default in 1% to 9% of searches
    (section 4) [counted: R16]. Unbounded, as the probe runs it, Her Mark's search passed the limit
    `search.decision-steps` in 11% of its decisions and the other four in none; the harness's measuring rungs stop a
    decision there [counted: R16 against `yard/harness/targets.ts`; read R25]. Attacking with a chosen set of c creatures
    is 2^c ways, and b blockers each on one of a attackers or none is (a+1)^b; carried in the end-turn payload, each way
    is one more payload the search values at every leaf by running the foes' turn [inferred: arithmetic; read R3
    `EndTurnPayloads.search`; read R15 `leafValue`].
12. **A fight drawn in three dimensions in code is already a route of the shell.** The shell's cinema route builds a
    fight's stage in three.js from a game's `makeWorld` and `makeCast`; delve, beast and Mothlight set it as their
    stage's `renderer`; Last Train and Only Skating leave the slot open, and Only Skating draws its stand-ins in code as
    SVG [read R22]. LN2035's look built in code by Codex has a slot to fill and three examples [inferred: R22].
13. **Magic's rules were built once already in this repository, in Python, at about nine thousand lines.** The rules
    engine under `src/engine` keeps a coloured mana pool with automatic tapping, the turn's steps from untap to
    cleanup, one land a turn, attackers and blockers, the stack and priority, and its AI declares attacks, blocks and
    mulligans and answers on the stack (section 5) [read R28, R29; counted: `git show HEAD:<file> | wc -l` over the five
    rules files, 9,084 lines]. It is not the yard's engine, and none of it can be imported into the TypeScript core
    [read R2]. It is the size of K1 to K5 built whole [inferred: R28].

## 2. What changed since only-skating's account

Caption: the change and where it was read [read the reference in each row; counted where a row says so].

| What | Then (`4f39e6467`) | Now (`afd7a92af`) | Read |
|---|---|---|---|
| Core | As only-skating's account read it | 100 commits; `core/src` 33 files, +1,002 and -133 lines [counted: `git log`, `git diff --shortstat` over the folder] | R1, R3 |
| The module contract | 38 members | 51: `rulesAt`, `amountNow`, `relicWorth`, `cardWorth`, `afterHit`, `keepsBlock`, `fellToWin`, `wonValue`, `relicText`, `carry`, `cause`, `hooks.afterDraw`, `hooks.cardDrawn` added; none removed [counted: the members of `type Mechanic` in `mechanic.ts` then and now] | R3 |
| Between fights | A hub offer on the board | Offers on the board and the reward screens (`HubAt`); offers a player may leave (`HubActs.leave`); a forced offer [read R3] | R3 |
| Counts | `CountDef` read, set, says, claims | Adds `empties: "turn-end"`, `standsIn` and `lands`, and two moves a count may make, `pays` and `charges` [read R3] | R3 |
| Verbs a module calls | `gainGold`, `giveRelic`, `defeatEnemies`, `addEnemy` | Adds a card lost for the run (`loseForRun`) and Block kept through the turn's start (`keepsBlock`) [read R11; read R3] | R3, R11 |
| Sim | As then | 119 commits; 75 files, +3,652 and -442 lines; the turn search may keep one node of each outcome in its beam (`distinct`, off unless asked), may bound a decision's engine steps (`maxSteps`, off unless a spec states it), values a losing leaf by the health it lacked under the probes, and polishes its best line's order for a module that asks (`reorder`) [counted: `git log`, `git diff --shortstat` over `yard/packages/sim`; read R15] | R15 |
| Shell | As then | 47 commits; 53 files, +1,991 and -99 lines; the 3D stage's contract as types and the renderer slot (HX-7) [counted: `git log`, `git diff --shortstat` over `yard/packages/shell`; read R22] | R22 |
| Protocol, players, mechanics | As then | 24, 5 and 2 commits [counted: `git log --oneline 4f39e6467..HEAD` over each folder] | R1 |
| Checks | As then | Eight added: `balance.no-cruise`, `balance.taking-everything-loses`, `balance.pool-seen`, `content.pool-seen-census`, `content.players-weigh-an-offer-census`, `screen.installed-card-seen`, `screen.money-always-shown`, `research.names-searched` [counted: `git diff --name-status 4f39e6467 HEAD -- yard/harness/checks`, added files] | R26 |
| Built games | Last Train's and Only Skating's research and scaffold | Both have a story, a plan, modules (`train` and `ash`; `line` and `debt`) and a client; Mothlight is on the trunk with a 3D stage [read R19, R21, R22] | R19, R21, R22 |

## 3. The cost of each kind

Read each row as: what the kind needs, what the engine has at this head, what a client draws today, and its size. "The
engine has" assumes the contract as built [read R3]. "Draws today" is the client template and the shell, since pelagic
has no client yet, and the games that drew such a part in their own clients [read R23; read R22].

Caption for the table: each cell carries its own tag where it states a fact, and every size is inferred from its row's cells [inferred: R1's scale].

| Kind | Row | What it needs | What the engine has at this head (file, symbol) | What the client draws today | Size S, M or L | Cite |
|---|---|---|---|---|---|---|
| **K1** a deck that holds mana sources and spells, one source put down a turn | LN2003, LN2028 | Sources and spells in one deck; a source put down gives mana that turn and each turn after; one a turn. | A Habit stays in play, and its `energyPerTurn` static raises each later turn's energy; its play may gain energy now [read R5 `HabitCardDef`; read R7]. `economy.playsPerTurn` limits all plays, not one kind; a module's `canPlay` refuses a second source in a turn [read R6 `cannotPlay`; read R3]. `hasEnergyPool` reads only `economy.energy > 0` [read R10 `chassis.ts`]. Or the module keeps its sources and pool itself, as beast's cage keeps a price with no energy [read: docs/yard/only-skating/research/what-binds.md R10]. | One energy number (`Counter`), hidden when the game has no energy pool; no Habit in play is drawn [read R23; counted: `grep -rl habits` over `yard/harness/scaffold/client` and `yard/packages/shell/src`, 0 files]. | Core none, or S to read the pool from sources; module S; client S to M [inferred: from this row's cells, R1's scale]. | [read R3, R5, R6, R7, R10, R23; inferred: the size, from this row's cells] |
| **K2** coloured costs and sources; mana that empties | LN2003, LN2027 | Each source gives a colour; a cost has a part of any colour and a part of named colours; what is not spent empties. | One energy number; a face's `cost` is one number; the energy left empties at the turn's end but for `energyCarry` [read R5 `CardFace`; read R7 `turn.ts` rule 17]. A card's `mech` data may hold its colours; `canPlay` refuses, `cardOp` pays, a count with `empties: "turn-end"` is a pool the counts reading understands, `cardText` words a two-part cost [read R3; read R5 `MechData`]. | Nothing draws a colour or a pool by colour [read R23]. | Core none; module M; client M [inferred: from this row's cells, R1's scale]. | [read R3, R5, R7, R23; inferred: the size, from this row's cells] |
| **K3** creatures that stay across turns, tapped and untapped, the turn they cannot attack | LN2028 | Each creature with its attack and health, damage marked, tapped or not, new this turn or not. | No chassis card has attack, health or a tapped state; a Habit stays but only holds passives [read R5]. Modules stand played cards on boards of their own: Last Train's coupled cars stand in the exhausted pile and `standing` names them; delve's course does the same [read R3 `standing`; read R19]. A creature's damage on later turns is credited to its card for the strength measures by `MechAbout.shares` [read R3 `MechAbout`]. | The template draws no board; Last Train's and delve's own clients draw theirs, and `screen.installed-card-seen` checks a standing card is drawn [read R23; read R26]. | Core none; module M; client M [inferred: from this row's cells, R1's scale]. | [read R3, R5, R19, R23, R26; inferred: the size, from this row's cells] |
| **K4** combat: attackers declared, blockers chosen by the defender, several on one attacker, damage both ways, damage that wears off | LN2028 | The player's attack with a chosen set; the foe's attack met by the player's blocks; the foe's blocks of the player's attack; damage cleared at the turn's end. | The player's attack: a chosen set in the end-turn payload, whose `search` seeds and grows the sets [read R3 `EndTurnPayloads`]. The foe's attack: (a) blocks named on the player's turn against shown intents, each hit sent to its blocker by `beforeBlock` [read R3; read R4 `ShownIntent`]; (b) blocks picked after the foe declares, a choice inside the foe's turn, which core has no place for [read R8; read R4 `Choice`]. The foe's blocks: the module's own choice when the attack lands. Damage cleared by `hooks.turnEnd` [read R3]. | Intents over each foe's head; no arrow, lane or pairing of blocker and hit [read R23]. | (a) core none, module M, client M. (b) core L, sim L, client M [inferred: from this row's cells, R1's scale]. | [read R3, R4, R8, R23; inferred: the size, from this row's cells] |
| **K5** answers at instant speed: a window in the foe's turn and in combat, and an order of answers | LN2028 | The player acts while the foe's act waits; answers resolve last in, first out. | None: no action outside the player's phase; the foe's turn runs whole in one step; effects resolve at once, and a choice pauses only for a scry, a top-deck or an exhaust from hand [read R6 `cannotPlay`; read R8; read R4 `Choice`]. A narrow form needs nothing new: an answer armed on the player's turn (a card set aside, or named in the payload) that a module fires on the foe's act through `beforeBlock`, `afterHit` or its enemy operation [read R3]. | Nothing [read R23]. | As Magic has it: core L, sim L, client L. Armed answers: module M, client M [inferred: from this row's cells, R1's scale]. | [read R3, R4, R6, R8; inferred: the size, from this row's cells] |
| **K6** a foe with a deck of its own that draws, pays and plays, and its computer player | LN2029 | The foe's library, hand and sources; its draw, its mana trouble, its plays and its blocks; a player that picks them. | Foes act from patterns (L8's default) [read R31, L8]. A module's enemy operation runs anything in the module's state as the foe acts, and a module rolls on a key of its own [read R3 `enemyOp`; read R20; read R21]. The foe's creatures can be foes brought in one at a time (`addEnemy`; B5.13-summons; rule 55's cap) or the module's own board [read R11 `addEnemy`; read R31, B5.13-summons]. The search reads module state as shown, so the foe's hand is seen [read R9]. An intent's words are fixed by the operation (`enemyOp.text`); `hitWords` and `intentHidden` read the fight [read R3]. | A foe's intent; nothing draws a foe's hand count, library or sources [read R23]. | Core S to M (a hidden part drawn again; an intent worded from the fight); module L; sim M; client M [inferred: from this row's cells, R1's scale]. | [read R3, R9, R11, R20, R21, R31; inferred: the size, from this row's cells] |
| **K7** a foe with shown intents beside creatures that stay | LN2029, L8 | A foe's shown act met by the player's creatures; its hits sent to blockers; what the foe does to a creature. | The chassis's own: each foe shows its next act, its numbers computed when shown; `hitWords` can say what a hit does to the board now; `beforeBlock` and `afterHit` meet each hit [read R4 `ShownIntent`; read R3]. A foe aimed at the player's board is a module's flag on its attack, as Last Train's foes stand on cars [read R19]. | Intents over foes [read R23]. | Core none; module M; client M [inferred: from this row's cells, R1's scale]. | [read R3, R4, R19, R23; inferred: the size, from this row's cells] |
| **K8** between fights, basic sources added and removed freely | LN2005, LN2030 | Add a basic source of a colour; take one out; no price. | A hub's offers on the board and every reward screen, taken without ending the day; `apply` writes the run [read R3 `HubActs`, `HubAt`]. `createCard` makes a card for the run; the Fence's removal deletes one from the deck and logs `cardRemoved`; no module verb removes one between fights [read R10; read R11]. | The template draws no hub; delve's and Only Skating's own clients list their offers [read R23; counted: `grep -rl` for `.hub` over the games' clients and the template]. | Core none, or S for a removal verb; module S; client M [inferred: from this row's cells, R1's scale]. | [read R3, R10, R11, R23; inferred: the size, from this row's cells] |
| **K9** the mana button: sources set by a formula, a one-line answer, the player's overrule | LN2006, LN2030 | The formula's answer, its line on screen, the deck set to it, and the player's own changes after. | A hub offer's `gives` holds the line; `apply` sets the deck's sources by K8's verbs; the overrule is K8's offers [read R3 `HubOffer`]. The formula reads each card's colours from its `mech` data [read R5 `MechData`]. | As K8 [read R23]. | Core none; module S; client S [inferred: from this row's cells, R1's scale]. | [read R3, R5, R23; inferred: the size, from this row's cells] |
| **K10** rewards weighted toward the deck's colours by a stated weight, never to nothing | LN2008, LN2031 | A weight on each card the offer draws, read from the deck's colours, with every card still possible. | `rollOffer` rolls each slot's rarity, then draws at even odds among that rarity's cards (`drawFrom`); a power slot takes a deck's power [read R10]. Nothing reads the deck or a colour [read R10]. | The reward screen [read R23]. | Core S; module S [inferred: from this row's cells, R1's scale]. | [read R10, R23; inferred: the size, from this row's cells] |
| **K11** every rule word a term of the wiki's data; keywords that open a popout and a page | LN2011, LN2032 | Each rule word a term with its line and page. | A game's glossary maps a term onto the Spire genre's canonical behaviours or leaves it its own [read R13]. The wiki marks the words a card face sets as keywords (`terms.ts`) [read R24]. The other kit builds the popouts and the phone; Pelagic tells it the shape of its data (`docs/yard/coordinators.md`) [read R24]. | The wiki pages; no popout [read R24]. | Content S; core none [inferred: from this row's cells, R1's scale]. | [read R13, R24; inferred: the size, from this row's cells] |
| **K12** the pilot | LN2028, LN2029 | The actions a Magic-like turn offers and what they do to the search's cost; a foe with a deck doubling the play. | Section 4 [counted: R16]. | Not drawn. | See section 4 [inferred: from this row's cells, R1's scale]. | [counted: R16; inferred: the size, from this row's cells] |
| **K13** a look built in code | LN2033, LN2035 | A fight's stage and its pictures made in code, in three dimensions. | The shell's 2D stage on WebGL (Pixi), never text; its cinema route builds a fight in three.js from a game's world and cast; a game names its stage in `renderer` [read R22]. | Delve, beast and Mothlight draw their fights in 3D; Last Train and Only Skating leave the slot open; Only Skating's stand-ins are SVG drawn in code [read R22]. | Core none; client M [inferred: from this row's cells, R1's scale]. | [read R22; inferred: the size, from this row's cells] |

Notes on the table [inferred: from the table, R1, R3 and R19].

- A Magic-like fight against foes with shown intents fits the contract: a defining module keeps the sources, the pool by
  colour and both boards in its fight state, takes the attack and the blocks in the end-turn payload, and meets each
  hit with `beforeBlock`.
- The deck's mana between fights fits a hub: add, remove and the button, all offers the player may leave.
- Core's changes come only from three asks: blocks or answers inside the foe's turn (L), a foe whose hand is hidden
  from the search (S to M), and offers weighted by the deck (S).

## 4. The search: K12 in numbers

The search probe is delve's, run unchanged from the lane's `yard/` folder on dev seeds 0 to 9, Hard, the default beam
and cap, and a wide beam of 50, holding one worker slot, on 2026-12-19 at `afd7a92af`; its outputs are
`engine/probe-search-<game>.json` [read R17; counted: R16, each file's `population`]. Each file's `game` field holds
the pack's export name, `noir` for Her Mark and `game` for the other four, so the file's name is what names the game
[read R17, `main`; counted: R16].

Caption: each game's searches at this head, beside the same game's last reading [counted: R16 and R18, each file's `summary`; medians, with the 90th percentile in brackets].

| Game, at | Decisions | Plays at the root | Engine calls | Wall time, ms | Wide beam better |
|---|---|---|---|---|---|
| Her Mark, `afd7a92af` | 2,008 | 7 (13) | 3,918 (56,229) | 54.9 (1,010.0) | 8.5% |
| Her Mark, `61ce7382b` | 2,709 | 8 (13) | 4,575 (55,014) | 60 (890) | 7.5% |
| Everybody Back In, `afd7a92af` | 249 | 5 (9) | 243 (465) | 6.9 (16.8) | 1.2% |
| Everybody Back In, `97191afda` | 381 | 6 (9) | 381 (14,424) | 5.9 (237.7) | 10.8% |
| The King Below, `afd7a92af` | 298 | 0 (0) | 110 (217) | 3.2 (7.0) | 7.7% |
| The King Below, `97191afda` | 309 | 0 (0) | 114 (223) | 2.1 (4.3) | 6.5% |
| Last Train, `afd7a92af` | 435 | 4 (7) | 162 (784) | 12.8 (77.8) | 3.2% |
| Only Skating, `afd7a92af` | 946 | 4 (5) | 165 (3,011) | 1.9 (45.3) | 1.2% |

What the numbers say [inferred: from the table, R3 and R15].

- The search hit its cap in no decision of any game read [counted: R16, `capHits` 0 in every file].
- The cap counts nodes, not engine calls: a chance play's samples each run a small search of their own. Her Mark's
  costliest decision made 6,921,634 engine calls in 148 s with no cap hit, on a turn with 28 plays at the root, and 220
  of its 2,008 decisions passed the limit `search.decision-steps`; no decision of the other four games did [counted:
  R16, each decision's `steps`, `ms`, `plays` and `capHit`, against the limit in `yard/harness/targets.ts`; read R15
  `chanceValue`, `T2Params.maxSteps`]. A Magic-like hand holds more plays at the root than any of the four, so a
  pelagic pack's search will lean on that bound, and A2 reads how often it stops a decision [inferred: from the plays at
  the root in R16 and K1 to K4].
- The King Below's turn is all payload: no play at the root, and every decision about 110 engine calls, one for each
  end of the turn valued. A turn whose choice rides the payload costs what its payloads number.
- A Magic-like turn with c creatures able to attack and b able to block holds 2^c attacks, and with a attackers shown,
  (a+1)^b block assignments. At four creatures each, 16 attacks and 625 block assignments: carried whole in one payload
  set, that is past every turn the table holds, so the payload's `seeds` and `grow` must prune, as delve's do, and the
  wide-beam share on T4's pack is the number A2 reads.
- A foe with a deck of its own does not double the search's tree, since its turn is run, not searched: the module's
  own play-picker runs inside the foes' turn at every leaf. It does make every leaf dearer, by the foe's own choices,
  and its hidden hand must be drawn again or the search reads it (K6).

## 5. Prior art in the repository

The Python rules engine and its AI play Magic. They are cited for what K1 to K5 cost when built whole once, not as the
yard's engine [read R2; read R28, R29].

Caption: the file, what it holds by symbol, and its size [read R28, R29, R30; counted: `git show HEAD:<file> | wc -l`, at `afd7a92af`].

| Kind | File, symbols | Lines |
|---|---|---|
| K1, K2 | `src/engine/mana.py`: `ManaType`, `ManaCost` (parsed, with its colours and mana value), `ManaPool` (`add`, `can_pay`, `pay`, `empty`), `ManaSystem` (`get_untapped_lands`, `can_cast`, `find_auto_tap_solution`, `auto_tap_and_pay`) | 1,342 |
| K1, K4 | `src/engine/turn.py`: `Phase` and `Step` (untap, upkeep, draw, main, beginning of combat, declare attackers, declare blockers, first-strike and combat damage, end of combat, end, cleanup), `can_play_land`, `play_land` | 901 |
| K4 | `src/engine/combat.py`: `AttackDeclaration`, `BlockDeclaration`, `DamageAssignment`, `CombatManager` (`_get_legal_attackers`, `_get_legal_blockers`, `_can_block`, first strike) | 779 |
| K5 | `src/engine/stack.py`: `StackItem`, `StackManager` (`push`, `resolve_top`, `counter`); `src/engine/priority.py`: `PrioritySystem` (`get_legal_actions`, `_can_cast`, `_can_play_land`) | 1,546 and 4,516 |
| K6 | `src/ai/engine.py`: `get_action`, `get_attack_declarations`, `get_block_declarations`, `get_mulligan_decision`; `src/ai/reactive.py`: answers on the stack (counters, instant removal, combat tricks) | 2,624 and 501 |
| K9 | `src/decks/heuristics/manabase.py` `pick_lands`: takes a land count as given and splits basics by the colours' pip weights; two colours take about a third duals | 283 |

What it means [inferred: from the table and R2].

- K1 to K5 built whole took about nine thousand lines of Python, the stack and priority more than half of it. The
  yard's core is about nineteen thousand lines in all [counted: `wc -l` over `yard/packages/core/src/**/*.ts`, 19,110].
- The repository's own mana base picker answers only which basics, never how many: the count is its caller's. The
  button's count is the mana research's formula.

## 6. The harness's measures that will read this fight

Each row names a check, the limits it reads by id, what it measures, and how creatures that stay, blocks and a foe with
a deck would read on it. No limit's number is copied here; each lives in `yard/harness/targets.ts` [read R25].

Caption: the check, its limits and what it measures [read R25, R26, R27]; how this fight reads [inferred: from what it measures and sections 1 and 3].

| Check | Limits | What it measures | How a Magic-like fight would read on it |
|---|---|---|---|
| `bold.routes` | `routes.line`, `routes.count`, `routes.windows`, `routes.stress` | Damage a turn in the late window against the base's early window, with every foe's health raised so no fight ends first | Creatures that stay deal more each turn by themselves, so a deck of creatures reads as growing; their damage must be credited to their cards (`MechAbout.shares`) or it reads as no card's |
| `bold.spike-proved` | `spike` | Whether a scaler's peak needs the partners it names, or any hand carries it | A creature that grows with every source in play is fed by any deck, since every deck holds sources |
| `bold.far-stronger` | `strength.far-stronger`, `strength.times`, `strength.bound`, `strength.share`, `strength.work`, `strength.group`, `strength.unnamed` | One card's excess with nothing arranged; a starter card's share of damage against its share of effort | A creature played early keeps attacking, so its share of a fight's damage outruns the effort of one play |
| `balance.no-cruise` | `cruise.wins-line`, `cruise.cost-share`, `cruise.early-fights`, `cruise.least-late-fights` | A card added to the starter whose runs win far over the band with a flat cost curve | A large creature no foe can block or answer carries every fight after it lands |
| `balance.growth-pays` | `growth.pays`, `growth.act` | Whether taking cards beats taking none by an act's boss | Sources in the deck dilute it as cards do; growth must pay with sources counted (LN76) |
| `balance.taking-everything-loses` | none of its own | Taking every offer a player may leave against judging each | The button and K8's offers are taken freely; they must not be the offers this reads, or the reading is of a choice that costs nothing |
| `content.boss-threatens`, `fights.boss-acts` | `boss.setup`, `boss.idle-line`, `boss.due-within`, `fights.quiet-line` | A boss's foe turns that take nothing; standing defence that takes a hit whole is worn, not paid; a card put out of play is a threat | A boss whose every attack is blocked reads idle unless a blocker dies; a foe with a deck that draws no sources does nothing for turns and reads idle |
| `fights.first-turn` | `fights.first-turn-hands`, `fights.first-turn-health` | Opening hands with no answer to the first foe turn's hits | A foe with a deck rarely hits on its first turn; a foe with intents does, and the opening hand holds sources more than answers |
| `fights.every-fight-ends` | `fights.first-runs` | Fights the strongest and a wide player cannot finish | Two boards of blockers that trade nothing stall; Magic's own end, an empty library, is far past a single fight's length |
| `fights.safe-wait` | `wait.cost`, `wait.turns`, `wait.runs` | The health a waiter loses against the plain player | A player who keeps every creature back to block waits safely unless the foe's side grows |
| `content.core-share` | `share.*` | Each core mechanic's share of the cards and relics that make or pay its counts | Sources are a large share of every deck and act on no mechanic; the share is read over the spells |
| `content.counts-explained`, `content.count-twice` | `counts.explained`, `counts.one-job`, `counts.runs` | Each count read for what raises it and what it does | A pool by colour is several counts; two that do one job fail |
| `screen.installed-card-seen` | none | A card a module stands on its board is drawn there | Every creature in play and every source put down is a standing card the page must draw |
| none registered | `pace.median-turns`, `pace.one-turn-closes`, `bold.goes-off`, `bold.big-turn` | Turns in an ordinary fight; fights closed in one turn; one big turn | A fight that waits on sources is longer than the reference's; no check reads it [counted: `grep -rl` for the ids over `yard/harness/checks`, 0 files] |

## 7. What it means for the later stages

- **T3.** Each draft says which foe it builds first and why (LN2029), how blocks are made (against shown intents in
  the payload, or inside the foe's turn by a core change), which answers it keeps and how they are armed, and whether
  energy is core's or the module's (findings 2 to 6) [inferred: sections 1 and 3].
- **T3 and T4.** A foe with a deck asks the harness for its hidden hand; offers weighted by colour ask for a weight in
  the draw; blocks or answers inside the foe's turn ask for a choice there. Each is an ask, as the earlier games' core
  needs were [inferred: K4, K5, K6, K10; read R1, section 6].
- **T3 and A4.** A boss whose attacks are blocked must still take something (a creature, a source, health) or set up
  what comes due (section 6) [inferred: section 6].
- **A2.** The probe's wide measure on T4's pack tests the beam on a turn of attacks and blocks (section 4) [inferred:
  section 4].
- **T6 and T7.** The look is a Cinema of the shell's 3D route, with the renderer slot named (K13) [inferred: R22].

## 8. Forks

Each fork's options and what settles it follow from sections 1, 3 and 4 [judged].

| Fork | Options | What settles it |
|---|---|---|
| The foe | A deck of its own (K6); shown intents (K7); a mixed foe | LN2029: both drafted far enough for T5's probe |
| Blocks | Named on the player's turn against shown intents; picked inside the foe's turn | K4's sizes; whether a Magic player reads the first on sight (T5) |
| Answers in the foe's turn | None; armed on the player's turn; a window and an order of answers | K5's sizes; LN2028's "kept only if the screen can make them plain" |
| Energy | Core's energy from sources (and `hasEnergyPool`); the module's own pool | Finding 6; K2 |
| The foe's creatures | Foes on the board, one at a time; the module's own board | K6; B5.13-summons |

## 9. Questions for later stages

- **Q-house-1** (LN2028, LN2029; T3): Are blocks named on the player's turn against shown intents, or picked inside the
  foe's turn, which core cannot do today? [inferred: from findings 2 and 3, and K4]
- **Q-house-2** (LN2028; T3): Which answers at instant speed does the fight keep, and how is each armed, given that no
  action can happen in the foe's turn? [inferred: from finding 2 and K5]
- **Q-house-3** (LN2029, L8; T3, T5): If the foe has a deck of its own, how is its hand hidden from the search, and what
  of its next act does the screen show? [inferred: from finding 4 and K6]
- **Q-house-4** (LN2003, LN2027; T3, T4): Is mana core's energy, read from the sources in play, or the module's own pool
  by colour, and how does a card's face show a cost of two parts? [inferred: from findings 5 and 6, K1 and K2]
- **Q-house-5** (LN2008, LN2031; T3, A3): What weight does each offered card get from the deck's colours, and how is
  it read by a draw that stays tied to the seed? [inferred: from finding 7 and K10]
- **Q-house-6** (LN2005, LN2006, LN2030; T3, T7): Are adding a source, removing one and the button three offers on
  the board and reward screens, and which screen draws them? [inferred: from findings 8 and 9, K8 and K9]
- **Q-house-7** (LN2029, L8; T3, A4): What does a boss take on a turn when the player blocks all its attacks, so its
  turns still threaten as the boss checks read a threat? [inferred: from section 6]
- **Q-house-8** (LN2028; T3, A2): How do the payload's seeds and growth keep a turn of attacks and blocks within the
  search's cost, and what does the wide-beam share read on T4's pack? [inferred: from section 4]
- **Q-house-9** (LN2033, LN2035; T6, T7): Does Pelagic's look fill the shell's 3D renderer slot, as three games do,
  and what does each figure's cast look like in code? [inferred: from finding 12 and K13]

## Not reached

- No Magic-like turn exists in the yard to measure; section 4's numbers are the built games' turns.
- The Python engine and AI were read by their symbols and docstrings, not run.
- The harness's checks were read by their headers and their limits' `what`, not run.
- The shell's cinema route was read by its code, not drawn.
- No web reading, by this unit's brief.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | this repository | Only-skating's T1 account of the engine, `docs/yard/only-skating/research/engine-costs.md` | 2026-12-19, the lane at `afd7a92af` | What still holds; its scale; its measures table |
| R2 | this repository | The architect's report, `yard/runs/pelagic/results/T1/r1/p0/architect.md` | 2026-12-19, the trunk's checkout | This unit's contract; D11; the tags; the sizes |
| R3 | this repository | The contract's code, `yard/packages/core/src/mechanic.ts` | 2026-12-19, the lane | Members, `EndTurnPayloads`, `HubActs`, `HubAt`, `HubOffer`, `CountDef`, `MechAbout`, `enemyOp`, `cardOp`, `canPlay`, `beforeBlock`, `standing` |
| R4 | this repository | The state's types, `yard/packages/core/src/state.ts` | 2026-12-19, the lane | `PlayerCombat`, `ShownIntent`, `Choice`, `Pending`, `TurnState` |
| R5 | this repository | Content types, `yard/packages/core/src/content.ts` | 2026-12-19, the lane | `CardFace`, `HabitCardDef`, `Archetype`, `MechData` |
| R6 | this repository | Encounters, `yard/packages/core/src/engine/encounter.ts` | 2026-12-19, the lane | `cannotPlay`, `startCardPlay`, `playCard` |
| R7 | this repository | The turn and statics, `yard/packages/core/src/engine/turn.ts` and `engine/triggers.ts` | 2026-12-19, the lane | Energy at the turn's start, rule 17, `energyCarry`, `forEachPassive` |
| R8 | this repository | The foes' turn and the step, `yard/packages/core/src/engine/enemy-turn.ts` and `engine/step.ts` | 2026-12-19, the lane | `runEnemyTurn`; actions only in the player's phase |
| R9 | this repository | The public sample, `yard/packages/core/src/engine/public-sample.ts` | 2026-12-19, the lane: its header | What is hidden from a player who plans |
| R10 | this repository | Rewards, card making and the chassis's parts, `yard/packages/core/src/run/rewards.ts`, `engine/lookup.ts` and `chassis.ts` | 2026-12-19, the lane | `rollOffer`, `rewardCards`, `createCard`, `hasEnergyPool`, `unusedParts` |
| R11 | this repository | The Fence and the zones, `yard/packages/core/src/run/fence.ts` and `engine/zones.ts`; `engine/encounter.ts` `addEnemy` | 2026-12-19, the lane | `removeCard`, `loseForRun`, `addEnemy` |
| R12 | this repository | The observation, `yard/packages/core/src/observe.ts` | 2026-12-19, the lane | The hub on a map's board; Habits in the observation |
| R13 | this repository | The wiki's data, `yard/packages/core/src/wiki.ts` | 2026-12-19, the lane | `CANONICAL` |
| R14 | this repository | Operations and actions, `yard/packages/core/src/ops.ts` and `actions.ts` | 2026-12-19, the lane | Statics; the actions a player takes |
| R15 | this repository | The turn search, `yard/packages/sim/src/turn-search.ts` and `eval.ts` | 2026-12-19, the lane | `T2_DEFAULTS`, `leafValue`, `maxSteps`, the beam's outcomes |
| R16 | this repository | This unit's probe outputs, `docs/yard/pelagic/research/engine/probe-search-four-dollars.json`, `probe-search-beast.json`, `probe-search-delve.json`, `probe-search-last-train.json`, `probe-search-only-skating.json` | 2026-12-19, run by this unit at `afd7a92af` | Section 4 |
| R17 | this repository | Delve's search probe, `docs/yard/delve/research/engine/probe-search.ts` | 2026-12-19, the lane | Its method; run unchanged |
| R18 | this repository | Earlier probe outputs, `docs/yard/beast/research/engine/probe-search-four-dollars.json`, `docs/yard/last-train/research/engine/probe-search-beast.json` and `probe-search-delve.json` | 2026-12-19, the lane | Section 4's earlier rows |
| R19 | this repository | Last Train's defining module, `yard/games/last-train/mechanics/train/index.ts` | 2026-12-19, the lane: its header | Cards that stand on a board; the Berths' hub; foes on cars |
| R20 | this repository | The King Below's modules, `yard/games/delve/mechanics/noise/index.ts`, `course/index.ts` and `course/keepsakes.ts` | 2026-12-19, the lane | A module's roll (`tellKey`); the Work as the end of the turn; `createCard` in a module |
| R21 | this repository | Only Skating's modules, `yard/games/only-skating/mechanics/line/payload.ts`, `debt/index.ts` and `debt/hub.ts` | 2026-12-19, the lane | The landing as the end of the turn; a module's roll (`godsKey`); offers a player may leave |
| R22 | this repository | The shell's stages and the games' renderers: `yard/packages/shell/src/stage/app.ts`, `cinema/stage.tsx`, `cinema/scene.tsx`, `package.json`; `yard/games/delve/client/art.tsx`, `yard/games/beast/client/art.tsx`, `yard/games/mothlight/client/crossing.tsx`, `yard/games/last-train/client/art.tsx`, `yard/games/only-skating/client/art.tsx` and `standins.tsx` | 2026-12-19, the lane | The 2D stage; the 3D route; who fills the slot |
| R23 | this repository | The client template's fight, `yard/harness/scaffold/client/fight.tsx` | 2026-12-19, the lane | What a client draws today |
| R24 | this repository | The wiki package, `yard/packages/wiki/src/terms.ts` and `glossary.ts`; `docs/yard/coordinators.md` | 2026-12-19, the lane | Keywords; the other kit's part |
| R25 | this repository | The targets, `yard/harness/targets.ts` | 2026-12-19, the lane | Each limit by id |
| R26 | this repository | The checks, `yard/harness/checks/` (`bold/`, `balance/`, `content/boss-threatens`, `fights/`, `screen/installed-card-seen`) | 2026-12-19, the lane: their headers | What each reads |
| R27 | this repository | The route, boss and fight measures, `yard/packages/discover/src/routes.ts`, `boss.ts` and `yard/packages/sim/src/fight-asks.ts` | 2026-12-19, the lane: their headers | What they read |
| R28 | this repository | The Python rules engine, `src/engine/mana.py`, `turn.py`, `combat.py`, `stack.py`, `priority.py` | 2026-12-19, `git show HEAD:<path>` (the lane is sparse) | K1 to K5 built once |
| R29 | this repository | The Python AI, `src/ai/engine.py` and `reactive.py` | 2026-12-19, `git show HEAD:<path>` | K6's computer built once |
| R30 | this repository | The Python mana base picker, `src/decks/heuristics/manabase.py` | 2026-12-19, `git show HEAD:<path>` | What the repository already does for K9 |
| R31 | this repository | The ledger as data, `yard/harness/ledger/rows.json` | 2026-12-19, the lane | L8, B5.13-summons |
