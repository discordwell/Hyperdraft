# T3 r4 p0 judge-buildable

Lens: can each draft be built in this engine and proved by its checks. I read the five drafts in the gameplay lane
(`docs/yard/beast/mechanic/draft-*.md`, uncommitted on `yard/beast/T3`), their reports, the contract
(`docs/yard/harness/X4-contract.md`) and the core and measure code the contract names. I ran no code and changed none.
Line numbers are the draft file's own. Notes: `run/notes/T3-r4p0-judge-buildable.md`.

## The order

| | By the simulations | Through the lens | Final |
|---|---|---|---|
| 1 | draft-2 | draft-4 | **draft-4** |
| 2 | draft-4 | draft-1 | **draft-1** |
| 3 | draft-1 | draft-3 | **draft-2** |
| 4 | draft-3 | draft-2 | **draft-3** |
| 5 | draft-codex | draft-codex | **draft-codex** |

The final order follows the lens where the two differ. Draft-2 reads best in its own simulation and worst in the
harness's, because it leans on two open harness asks (below). Draft-codex is last on both: its turn is the reference
game's turn (three of a resource a turn, cards priced in it, draw five) with the latch paid from the same pool.

## What the engine holds, read from source

Each row decides something below. Paths are from `yard/`.

| Fact | Where | What it decides |
|---|---|---|
| A module's `beforeBlock` cannot raise a hit: its `pass` is clamped to the hit's amount | `packages/core/src/mechanic.ts`, `runBeforeBlock` | draft-1's doubled hit (line 604) does not fit as written |
| A harder hit is built as a `hitBonus` status sized from the shown attack | `games/beast/mechanics/pen/port.ts`, `rile`; `packages/core/src/statuses.ts` | the path for Cornered in drafts 1, 2 and 4 |
| `defeatEnemies(es, uids, "caged")` has no phase guard; it settles once and the next wave comes after the batch, just in | `packages/core/src/engine/encounter.ts` | a cage in the middle of the turn, from `cardOp.apply`, is the path a card's kill already takes. v0.5 only ever caged at the press (`pen/press.ts`), so it needs its own test |
| `addEnemy` in the enemy phase waits for rule 53; `loseHp` on the player is loss Block does not stop | `encounter.ts`; `engine/damage.ts` | draft-4's three paths to confirm (its 13.4, lines 621 to 625) all hold. No ask is needed |
| `healEnemy`, `hesitate`, `changeStacks` are exported verbs the pen already calls | `pen/port.ts` | a burst to half nerve (drafts 2, 3) and a held thing (codex) are built |
| No exported verb lets a module spend or cut energy | `packages/core/src/index.ts`, `engine/turn.ts` | draft-codex's Chalk latch and its net need a new core member |
| For `atZero: "stays"` the routes measure keeps each foe's health and fills the room again only when it is cleared | `packages/discover/src/shape.ts`, `shaped` | health lost a turn is capped by the nerve standing. Only draft-3 read this shape. Ask `T3-refill-line` (open) |
| The reference player's turn search drops a line whose prefixes read as a burst | ask `T5-search-order` (open, to the harness) | binds any draft whose good line passes through a burst or a break before its bars arrive |
| `progress` never falls; the gate's probe holds it | the contract, "A module" and "The gate's check" | a progress that divides by things met so far falls when something arrives |

## The gate's three parts, draft by draft

| Part | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| The contract fits | one misfit (`beforeBlock`, 604), one fault (`progress`, 610); both small | fits (579 to 601) | fits (651 to 671) | fits, with one fault (`progress`, 595); its three open paths hold | does not fit yet: energy writes, a queue of its own beside the waves, four asks named (102, 216) |
| Three or more growth systems | four (249 to 262) | four (332 to 344) | four (326 on) | four (300 on) | four (114) |
| The risk module writes none of the defining module's state | holds, but Crowd Pleaser frightens from the dare (348) | holds, same Crowd Pleaser (327) | holds, same (325) | holds, and Crowd Pleaser is a trophy the cage reads (605 to 606) | holds (216) |

Crowd Pleaser: Fright is the cage's own event (LN36). A dare that frightens things writes the cage's count. Take
draft-4's form in any synthesis.

## By the simulations

The brief's three questions: does the searching player beat the greedy one clearly, does a turn hold a real choice, does
a spike go off.

| Draft | Search against greedy | A real choice in a turn (the player who plays every card) | A spike |
|---|---|---|---|
| draft-2 | 100% against 62.5% of Act 1's fights; 8 acts of 10 against 0 | wins 51.9% and bursts the box 409 times in 160 fights | three, each well over itself alone, in a long room of its own shape |
| draft-4 | 37 acts of 40 against 7 | clears 33 acts of 40: the order of a turn costs the careless player little (its open 2) | two, clean three ways: the Host 18 with partners, 0 alone; the Volume 27 and 9 |
| draft-1 | Act 1's boss 50 of 50 against 11; fights 100% against 91.3% | wins 99.8% of fights and 49 bosses of 50: the turn's price does not bind at Act 1 | three by boss wins, but each reads nearly as high among random cards (293) |
| draft-3 | 99.4% against 96.9%: no margin at Act 1 | wins 71.9% | one (Loud). In the measure's own shape, none |
| draft-codex | 113 of 120 against 81 | 155 of 481 openings differ from greedy | one of three; six seeds, no confirm pool |

## Routes that ask nothing

Read as the brief asks, before the lens. For each, the count the player should have to arrange instead.

- **draft-1, Megaphone (193).** It gives its own Hype and lifts the starter's five Surprise!. Among random cards it
  beats Act 3's boss 36 times of 40 against 39 with its partners (293, 301 to 304). Instead: no Hype of its own, so the
  makers played before it are the count.
- **draft-1, Peer Pressure (203).** It reads cages on the stage, empty or filled. The rule puts one up every turn (91),
  so the count grows with turns. Instead: things caged this turn, or cages a card put up.
- **draft-1, Everybody's Watching (204).** It reads catches, which every deck makes. Draft-4 says the same of its own
  cards and prices them as plain (draft-4 339 to 345). Take that reading.
- **draft-2, Rattle the Cage (302).** It reads the bars and leaves them standing. The starter's three Put Up Bars feed
  it; alone it reads highest of the three scalers (754), and the build's reading among random cards is its highest too
  (764 to 765). Draft-3 tried the same card and found it self-starting (draft-3 442 to 446). Instead: bars put up this
  turn (draft-4 155), or bars spent.
- **draft-2, Live Stream (294) and Reinforce (305).** Each grows a count every turn alone; the measure reads them as
  "turns". Instead: Hype for a door shut on two or more; bars for each quiet card played this turn.
- **draft-2, Party Popper (215).** It hands the stampede its Spooked things at the fight's start. Its partners are then
  any cards.
- **draft-3, Hype's rule (120).** Every loud card is louder by Hype. The Loud deck with its scalers swapped still clears
  (370, 375 to 378), and hands that drew a pool Hype maker clear in 4 of 8. The pool feeds it. Draft-3 says so (open 4).
  Instead: draft-4's narrower rule (aimed scares only, draft-4 94) read alone at 0 bosses; check it among random cards
  on the confirm pool, where it read 22 of 80.
- **draft-4, the Big Box.** Alone it reads as high as with its partners; the draft says it is no route (331, open 1).
- **draft-codex, Everybody Back In.** Its reading among filler equals its reading with partners (278, 281).
- **Caps used as the answer:** Head Count "at most 2" (draft-1 205) and "at most 3" (draft-2 289).

## Each draft through the lens

### draft-4: first

**Can be built.** No burst, no held state, no Fright past the nerve. Its module keeps bars, Hype, three counts that
start again each turn and the powers. Cornered is v0.5's Riled path. The three paths it asks T4 to confirm (621 to 625)
hold in core as it stands.

**Can be proved.**
- `fights.every-fight-ends` and LN154 by structure: nothing undoes work, and holding the door (113 to 115) is a payload
  that is always legal and always ends a Cornered thing, in a cage or in his loss.
- The good order of a turn (bars, then the scare) reaches each state through prefixes that are never worse, so the
  reference player finds it without `T5-search-order`.
- A cage in the middle of the turn lets the refilled room clear more than once a turn. What then binds is bars, a count
  its routes feed (Crowd Barrier, Bigger Box). It is the one draft whose shape can lift the cap draft-3 found.
- It names what is not a route and prices it as plain (339 to 345).

**Take.** 2.4 whole (102 to 115). The contract table (576 to 599). Crowd Pleaser as the cage's (605 to 606). The
three-way route table (the report's rows for the Host and the Volume).

**Drop or mend.**
- `progress` (595) divides by "the things the fight has held": a boss's call (591) lowers it. Divide by everything the
  fight writes, as draft-2 does (draft-2 597).
- It ran no long room (its "Not done"). The synthesis reads its routes in the refilled shape before it names them.
- Louder! (176, 330) does nothing at its own leaf, and a count that starts again each turn has no worth at a leaf.
  The beam will drop it (LN90). Give it an act of its own, or make it a power `value` can price.
- The careless player clears 33 acts of 40. The bars do not bind at Act 1. Its fork `hold` needs a measure that reads
  the careless player's share, as draft-2's fork 1 does (draft-2 860).

### draft-1: second

**Can be built.** The smallest module of the five: cages, Hype, noise, four powers (601 to 614). The dare module stands
as built.

**Take.** "What A4 may not write", held by the module's `check` (401 to 403, 612). The counts table's last column, the
decision only that count asks (136 to 150). The second-use reading (743 to 752).

**Drop or mend.**
- `beforeBlock` cannot double a hit (604). Use the status path.
- `progress` (610) is "things caged of things met": the gate's queue (517) lowers it.
- Caging only at the press, one cage a turn (91), caps the refilled room at one a turn. It read no long room. As
  drafted its routes cannot be read against `routes.line`.
- All three routes read nearly as high among random cards as with partners on Act 3's boss (293). `bold.spike-proved`
  would read them as fed by the pool.
- The dare is judged at the end of the next turn (578): a rule on an announced turn (L75). Take draft-2's.
- A quiet turn banks a cage (91 to 92). Waiting earns something; only the room's hits price it (LN180).

### draft-2: third

**Can be built.** It is nearest the built pen: bars, push, panic, a burst to half nerve, Duck's calm, the half-deck
hand, one payload (579 to 601).

**Take.** The dare judged at the next shut or burst (320 to 322, 605). "Each rule tried the other way" with its
finding that Shaken makes frightening a guard (793 to 819), which speaks against draft-3's Shaken (draft-3 63). The
forks with a measure and a direction each (856 to 864). `progress` over the things the fight writes (597).

**Drop or mend.**
- The hand is half the deck (82), nine to twelve free cards. The reference player's search cannot cover it, and the
  stampede's line (loud cards, then Wall of Sound, 284, 358 to 359) passes through prefixes that read as a burst. This
  is `T5-search-order`, open since v0.5. Its own pilot needed mending for the same route (845 to 848).
- Its long room brings one thing in for each caged (743 to 745). The measure fills the room only when it is cleared.
  Its route readings are not `routes.line`'s. "A cell takes every bar" (117) is the binding draft-3 measured.
- A deck with no bar card can shut nothing. Put Up Bars must be marked `kept`, as Duck is; the draft does not say so.
- The Porter's `burst` (593) opens the door whatever the bars, each turn. That is a state that undoes work every turn
  (LN154); `fights.every-fight-ends` will find it.
- 14 of 44 kinds and the dares are not simulated (852 to 854).

### draft-3: fourth

**Can be built.** Five cards, two payloads (665), the built press with its two door settings, things in the open cage
acting.

**Take.** The reading in the measure's own shape and its cause (381 to 398): every synthesis must run it. Ask
`T3-refill-line`. "Tried and dropped: a bank of bars" (442 to 446). The hundred days as a card that locks one thing
(report, "Changes to the owner's example").

**Drop or mend.**
- By its own readings one route of three works. Quiet's scalers add nothing in fights (424 to 430). The Crowd is under
  the plain decks and its scalers cost it (431 to 435). `bold.routes` cannot pass on one route.
- Loud's scaler is the rule itself and the pool feeds it (375 to 378).
- A break at the press (101 to 102) gives the same burst prefixes as draft-2.
- The door held open is kept (105). The slow line still wins 86.9% of Act 1's fights.
- No deck of seventeen clears an act at Act 2's or Act 3's size (open 5).
- Bars must be `kept`, as for draft-2.

### draft-codex: last

**Does not fit as drafted.**
- Chalk is the chassis's energy pool. The latch spends it at the press and a net cuts it at the next start (13, 15,
  213). No verb lets a module write energy. This is a new core member.
- It keeps its own ordered arrivals and stages one before the batch settles (211). Core brings the next wave after the
  batch. The two would have to agree.
- The payload menu is open, duck, and hold, shut, group and force for each thing (212): a wide leaf for every node.
- Four asks are named for T4 (102, 216).
- Hold makes a thing skip its turn (16). That is the state the owner waited behind (LN179), now priced by Rattle.
- Six seeds, three of them the owner's recorded run seeds, no dev and confirm pools. Two of three routes are unproved
  by its own reading (281).

**Take.** The list of promise fixtures, each with its opposite planted (239): it is the shape T4's gate asks for. The
owner's three recorded fights kept as fixtures in the ends checks (41). Rattle's idea, should a synthesis keep any held
state: the price rises on the wait itself (25), which is LN180's own wording, and one counter and `loseHp` build it.

## For the synthesis, from this lens

1. Start from draft-4's rules and contract.
2. Before naming routes, read them in the refilled room (draft-3's `run-stays.sh` shape), not a long room of the
   seat's own.
3. Fix `progress` and Louder!; judge dares at the next cage; keep Crowd Pleaser in the cage.
4. Write T4's first three tests on the paths draft-4 lists: a cage from `cardOp.apply`, an arrival from `enemyOp.apply`,
   the door's health past Block. They hold by reading; a test makes it so.
5. Name the bars card `kept` if any rule can leave a deck unable to cage. Draft-4 needs none: the door can be held.

## Late notes

Read at the start, at my notes' append and before finishing: LN6 to LN200, 86 rows, none added.

| Rows | Status | How, or why not |
|---|---|---|
| LN12 | taken | (3): every draft wins only by a cage; checked in each rules section |
| LN13 | taken | each draft's routes read for one that asks nothing ("Routes that ask nothing") |
| LN14, LN36, LN38, LN115 | taken | each draft's `scales`, Fright through `cardOp` and `loseHp` with its card, and a cage priced above the room, checked against the contract |
| LN42 | taken | its open ask `T5-search-order` is the ground for ranking drafts 2 and 3 down |
| LN152, LN153, LN154 | taken | each draft read against `fights.every-fight-ends`: what undoes work, and the answer always held |
| LN179, LN180 | taken | each draft's held state and slow line read; draft-codex's Hold and draft-3's open door named |
| LN187, LN199 | taken | the round's reason; every draft keeps the cage and none changes story or style |
| LN6 to LN11, LN15 to LN35, LN37, LN39 to LN41, LN43, LN44 | not mine | other stages' rows, or rounds 1 to 3 of this stage |
| LN116, LN119, LN124 to LN127, LN151, LN155, LN156, LN160, LN161, LN163, LN165, LN169 | not mine | T7's, A1's and G4's |
| LN170 to LN178, LN181 to LN186, LN188, LN189 | not mine | the counts, the depth and the shares are the other judges' lenses; T1's, T7's and A3's rows |
| LN192 to LN198, LN200 | not mine | T2's and T7's; LN194 and LN195 bound the drafts, which the rows judge reads |

## Decided in my seat

- **The final order follows the lens over the simulations.** Alternative: the simulations' order, draft-2 first.
  Evidence: `T5-search-order` and `T3-refill-line` are open, and v0.5's pot route was left waiting on the first
  (LN42). Overrule: take the first column of "The order".
- **Draft-codex last as another game's turn.** Alternative: fourth or third by its margin. Evidence: its lines 13 to
  15. Overrule: read it as fifth by the lens alone, which it also is.
- **Draft-4's three paths judged by reading core, with no ask filed.** Alternative: three asks to the harness.
  Evidence: the table above. Overrule: T4 writes the three tests first and files what fails.
- **No ask filed.** `T3-refill-line` and `T5-search-order` already stand open.

## Done

The five drafts ranked by their simulations and through the lens, with what to take and drop by line; the gate's three
parts read for each; the engine facts each judgment rests on; every route read for one that asks nothing.

## Open, worst first

1. No draft is read against `routes.line` in the measure's own shape with a line set for it (ask `T3-refill-line`).
2. `progress` falls on an arrival in drafts 1 and 4 as worded.
3. Draft-1's `beforeBlock` doubling does not fit core.
4. Drafts 2 and 3 cannot be read by the reference player until `T5-search-order` is answered.
5. I ran no code: the three paths for a cage in the middle of a turn are read from source, not run.
