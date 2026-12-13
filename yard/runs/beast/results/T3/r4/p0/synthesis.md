# T3 r4 p0 synthesis: the cage

Stage T3 (mechanic) of `beast`, round 4, the synthesis. 2026-12-12. One mechanic built from the five drafts, the three
judges and a simulation of the result. The document is `docs/yard/beast/mechanic/synthesis.md` in the gameplay lane
(the checkout `yard-trunk-lanes/harness`, branch `yard/beast/T3`, uncommitted). It replaces round 3's synthesis at that
path. Section numbers below are the document's.

## The mechanic in six lines

- Every card is free and most are loud: a card's Loud number is Fright on everything not yet shut in. Five cards a turn.
- A thing whose Fright reaches its nerve runs into the one cage at once and waits there for the end of the turn. Every
  loud card after that is panic on it, and panic is push on the bars.
- At the end of the turn the door shuts on everything in the cage if the bars cover the push. That is one cell, and the
  cell takes every bar.
- A short cage has two ends on the end-turn control. He holds the door and pays 2 health a bar short, or the cage
  bursts: the bars are gone and what was in it is out at half its nerve, Cornered (half again as hard until caged).
- Nothing waits in the cage and nothing stops a thing's move but a shut door (LN179). No pot, no days on the door, no
  held door, no rule at half the nerve. Hype is kept as the owner understood it, with no rule added (LN175).
- Two core mechanics by their parts (the cage: Fright and bars; the show: Hype), a draft pool of 54 card kinds and 15
  trophies, two routes read three ways (the Show, the Volume), dares judged at the next shut door.

## The gate, part by part (T3's gate in `yard/harness/graph.ts`; no check is registered, so by hand)

| Part of the gate | What was done | Where |
|---|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | Two modules, `cage` (defining) and `dare` (risk), each member mapped to the contract as built: `atZero: "stays"`, nerve as the chassis's health with Fright through `loseHp`, the run-in inside `cardOp.apply`, one `caged` batch at the end of the turn, two end-turn payloads (`press`, `hold`) both seeded and no `grow`, `progress` over every thing the fight writes, `value` with a cage priced over the room that follows, `scales` for 18 cards. No new core member is asked. Three paths (a cage in the middle of the turn from `cardOp.apply`, an arrival from `enemyOp.apply`, health lost at the door past Block) are T4's first tests; the buildable judge read each in core's source as holding | 13.1, 13.2, 13.4, 20.1 |
| Three or more growth systems (L9) | Four: the deck, Ruth's pages, trophies, the block. Each multiplies the others, with a worked case | 7 |
| The risk module writes none of the defining module's state (L62) | `dare` keeps its own list, hears the cage's public `shut` and `burst`, bills a chassis hit and pays prize money. Crowd Pleaser's Hype is the cage's to give. The test: the cage's state byte-equal around every `dare` member, and a planted `dare` that takes a bar is stopped | 6, 13.3 |

## The task's list

| Asked | Where |
|---|---|
| The contract, the two modules apart | 13 |
| The growth systems | 7 |
| The routes, each scaler with what the player arranges; more than one; none at its height beside any cards | 8.1, 8.2, read three ways in 16.3; what is not a route and why, 8.3 |
| The example fight as decided | 11 (the Act 1 boss, dev seed 1,000,024, from `synthesis/example-boss.txt`) |
| What T4 builds first, and a test for each promise | 20.1; twenty-five promises with proofs, 20.2; the deliberate breaks, 20.3 |
| The plan, a section of its own | 21: modules, promises, forks, growth systems, routes, `scalesSaid`, the risk resource, statuses, map, hub, and what a check counts |
| What was taken from each draft and dropped, and why | 18 |
| Where the judges disagree: the decision and how to overrule it | 19, eight decisions |

## What was taken from each draft

- **draft-2**: the cage's rules. A thing runs in at once and waits for the end of the turn; noise after is panic; every
  end of turn empties the cage; a cell takes every bar; Duck's calm; the dare judged at the next shut; the parts tables
  and the pool's size. Dropped: the hand of half the deck, Cornered from half the nerve, its heavier push, Rattle the
  Cage keeping its bars, the powers that tick each turn, the stampede and the build as routes.
- **draft-4**: holding the door at a price in health, on the control; the hand of five; a push of about a third of the
  nerve; Crowd Pleaser read by the cage; the three contract paths; the Volume's cards. Dropped: caging at once with
  bars that stay all fight, the rule that reads Hype, Feedback, the Big Box.
- **draft-3**: converters that spend what they read; A Hundred Days as the owner said it; the prize cards (the pot's
  format with a job of its own); the reading in the measure's own shape and the ask `T3-refill-line`. Dropped: Jitters,
  the Crowd as a route, Shaken, the door held open with things in the cage.
- **draft-1**: the count table's "decision only it asks"; what A4 may not write; a day as chalk on a cell at home.
  Dropped: a cage a turn by the rule, "nothing undoes work" as the whole answer, a pool of 31.
- **draft-codex**: the counts as a player would say them; the table of states and the answer always held. Dropped:
  Chalk, Hold, Rattle, the Guides.

## Where the judges disagreed (section 19 has each with its evidence and how to overrule)

| Question | Rows | Buildable | Bold | Decided |
|---|---|---|---|---|
| The base | draft-2 | draft-4 | draft-2 | draft-2's cage with draft-4's door, hand and weights |
| The burst | not a fault | take it out | keep it as the cost | both ends on the control: the door for health, or the burst |
| A rule that reads Hype | every aimed scare | the pool feeds it | every loud card | no rule; Megaphone is the card |
| A half-frightened thing | Cornered at the nerve | - | a bite that grows | Cornered is what a burst leaves; nothing at half the nerve |
| The hand | five | five | five | five |
| The routes | mend the forgiving ones first | read at five cards first | draft-2's stampede, bolder | the two that read as routes at five cards; two families named as not routes |

## The simulation, with its population

`synthesis/sim.py` beside the document, grown from draft-2's; results in `synthesis/out-dev/` and `out-confirm/`.
20 dev seeds (1,000,000 + 7i + 3), then 20 confirm seeds (2,000,000 + 7i + 3), never the frozen pool: 160 fights a
player a deck, 20 bosses, 20 acts with health carried. One process under a lease of the worker lock. Confirm in
brackets.

- **The players, the starter at Act 1's size.** Acts cleared of 20: random 0 (0), plays every card 0 (0), greedy 4
  (2), search 20 (20). Single fights won from full health: 58.8% (63.1%), 99.4% (93.8%), 100% (100%), 100% (100%).
  Health lost in a won fight: 43.0, 20.7, 13.9, 10.5 (39.6, 20.9, 15.5, 11.6).
- **Decks of seventeen at Act 2's size, bosses of 20.** Plain decks 0 to 9 (1 to 11). The Show 15 (16); its scalers
  alone 0 (0); its partners alone 0 (0); its scalers among random cards 4.2% (7.5%) of 120. The Volume 13 (12);
  alone 4 (4); partners alone 7 (8); among random cards 16.7% (23.3%).
- **Decks of twenty-four at Act 3's size, bosses of 20.** Plain decks 0 to 2 (0 to 2). The Show 8 (10); alone 0 (0);
  partners alone 0 (0); random 1.7% (2.5%). The Volume 10 (12); alone 7 (3); partners alone 2 (6); random 13.3%
  (15.8%).
- **The careless player with a route** (LN137): at Act 3's size he wins 36.2% and 31.2% of fights with the Show and
  the Volume where the search wins 90.0% and 92.5%.
- **The safest slow line** (LN180): the starter 87.5% of fights, 21.8 health lost, 4.50 turns, no boss, against the
  search's 100%, 10.5, 2.99, 20; the plain deck at Act 2's size 70.6%, 38.4, 8.19, no boss against 92.5%, 14.4, 4.18,
  8. What pressed it: the room's hits every turn.
- **A card that draws** (L26): a dead card 13.3 health and 12 acts; one draw 8.8 and 19; two dead cards 15.6 and 3;
  two draws 7.1 and 20.
- **Each rule the other way** (16.5): the door at 1 health a bar lets the careless player clear 5 (5) acts; no panic 13
  (16); bars that stay after a shut 3 (5); the heavier push takes the Show's bosses to 3 (1) of 20; the hand of half
  the deck makes every deck of seventeen lose under 5 health a fight.
- **The long room** (16.7): one thing in for each caged, the Show reads 1.54 with partners against 0.85 alone and 0.90
  with partners alone; the Volume 1.61, 1.07, 1.11. Where the room comes again only as it clears, 0.77 and 1.05. No
  deck is near the growth line in either shape.
- **No soft lock** (LN154): no fight in any result file ran to the 60-turn cap.

## Carried from round 3, and dropped

Carried: the premise, nerve and Fright and panic, class as what a thing takes to hold, every card Loud and no energy,
Duck's calm and the burst to half nerve (T7 r4's mend), Hype with named readers, the dares, the block's prize money by
the square, Ruth, Nan, the trophies' kinds, hiders, the Site's plan. The story, the style and the look are relied on
and not changed (LN192).

Dropped, each on the owner's words: the held door (LN179), the pot (LN173; its format is now two prize cards with a
job of their own, a lost move), the days on the door, Tally and the lock at a hundred (LN171; the owner's example is
now the card A Hundred Days), the rattle and the scarecrow, Shaken, the hand of half the deck, bars standing after a
shut.

## For `run/changes.tsv` (P8)

One change to an owner's example, for the stage's end to write: `LN7 | 2026-12-12 | T3 r4 | the hundred days on the
pen's door (a tally and a lock at a hundred) becomes the card A Hundred Days: one thing at half its nerve or more is
shut in a cell of its own, whatever the bars, with a hundred days chalked on its door | cause: LN171, LN172, LN174:
the owner could not say what the tally did; it paid nothing until one far number; it fired a rule at a count (L75) |
the hundred is unmoved`.

## Asks

- **Filed:** `T3-cage-screen`, to graphics: the fight's screen for the cage with the pictures the game has (LN200).
- **Standing, to the harness, and waited on:** `T3-refill-line` (open 1 below). `T5-search-order` binds less with the
  door; T5 says whether it still binds.
- **To gameplay, open, not this stage's to close:** the acts' content asks (`T5-nan-take`, `T5-walked-hard`,
  `T5-gus-early`, `T5-barricade-close`, `T5-room-story`, `T7-loss-report`, `T7-call-twice`, `T7-tenant-moth`,
  `T7-close-true`, `T7-room-lines`, `T7-won-speaker`, `T7-act1-wall`, `T7-cell-nine-line`, `T7-ruth-cold`,
  `T6-smudge-shape`). Two are answered in the document and left open for the stage that writes the file:
  `T7-post-word` (12.6 words `post` as Fight; A1 writes the map) and `T7-burst-half` (v0.5's promises 4 and 24 are
  replaced by 20.2's 4 and 7; T4 writes the plan).

## The lane, and the checks besides

- Changed in the lane: `docs/yard/beast/mechanic/synthesis.md`, and the folder `docs/yard/beast/mechanic/synthesis/`,
  where round 3's simulation files (the pen's, in git and under v0.5's tag) are replaced by this round's `sim.py`,
  `runall.sh`, `short.py`, `example-boss.txt`, `out-dev/` and `out-confirm/`. Nothing committed. No process of mine
  is left running.
- `titles.py check` on every card, trophy and status name, and `belongs.py check` and `entries.py check` on the
  document, exit 0.
- No target's number is written in the document, the simulation or this report.
- Scratch: `yard-trunk-lanes/beast/scratch/T3/r4/p0/synthesis/` (the working copy of the simulation, probe prints,
  the generated tables).

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN200, 86 rows; none was added while I
worked.

| Rows | Status | How, or why not |
|---|---|---|
| LN7 | taken | The owner's example is the card A Hundred Days, built as he said it, with its dated comment; the change heads its list (5) |
| LN10 | taken | Every card and trophy is named for a format or is his own words; `titles.py check` passes (4, 15) |
| LN12 | taken | (3): no fight is won but by a cage (promise 1). (1), (2): the name, belongs and entries checks pass. (4) is not T3's |
| LN13 | taken | Two routes, each with what it asks, how it breaks and its cost, read three ways; two families named as not routes (8, 16.3) |
| LN14 | taken | `scales` for each card, for T4 to write with the module (8.7) |
| LN21, LN33, LN39, LN125 | taken | The plan's kinds, rows, widths, spacing and counts; Hard rooms from the story's row 7; the Rest room as an either stop (12.6) |
| LN36, LN38, LN115 | taken | Fright is the cage's own event through `loseHp` with its card; a cage priced over the room that walks in (13.1) |
| LN74, LN75, LN77, LN85, LN86, LN88, LN90 | taken | The boss threatens and counts (12.4); five cards and what lessens a larger deck (2.2); every weak card with a theory and every find beside a dead card (8.3, 16.6); the pilot's mends (16.8) |
| LN137, LN139, LN141 | taken | Each route's careless player beside its search (16.3); no rule lifts the starter's scares (19); converters spend what they read (3.1) |
| LN152, LN153, LN154 | taken | The door and Duck on the screen from the first fight; a burst to half nerve; the table of states and answers; the owner's fight as T4's fixture (9) |
| LN170 | taken | Seven rules and eight counts in a starter fight (2) |
| LN171, LN172, LN173, LN174, LN181, LN182 | taken | The tally and the pot are gone; every count as a player would say it, with the decision only it asks (2.9, 5, 22) |
| LN175 | taken | Hype one way up, no rule added (3.2) |
| LN176, LN177, LN183, LN189 | taken | Each core count by its makers, multiplier, converters, protector, cash-in and trophies; 54 kinds; the share (3) |
| LN178 | not mine | T1's count; read and carried (3.3) |
| LN179, LN180, LN184 | taken | No state stops a thing's move; the slow line measured (9, 16.4) |
| LN187, LN199 | taken | The round runs on them; boxes stay, and the plain floor is not what was built |
| LN192, LN194, LN195 | taken | The story, style and look relied on and not changed (22); a beaten thing goes into a cage |
| LN196, LN197, LN198 | taken | A direction for SCP-3125's fight inside section 9's bounds; the video is the ending's (12.4). The story is T2's |
| LN200 | taken | No new picture is asked; `T3-cage-screen` names what the screen must say with the pictures there are |
| LN6, LN8, LN9, LN11 | not mine | T1's and T2's |
| LN15 to LN20, LN22 to LN30, LN34 | not mine | T2's, T6's, T7's, A3's and the harness's |
| LN31, LN32, LN35, LN37 | not mine | Rounds 2 to 4 of v0.5's mechanic, which this round replaces |
| LN40 to LN44 | not mine | T7's, T5's and A2's, on v0.5's pen |
| LN116, LN119, LN124, LN126, LN127, LN151, LN155, LN156, LN160, LN161, LN163, LN165, LN169, LN185, LN186, LN188, LN193 | not mine | T7's, A1's, G4's, T1's and the maintainer's. LN119's call told once and LN156's reading of the soft lock are carried (12.6, 9) |

## Decided in this seat

Section 19 holds the eight that answer a judge and section 24 the rest, each with its alternative, its evidence and
how to overrule it. The result's `decisions` lists them.

## Done and open

**Done.** The mechanic, whole, in `docs/yard/beast/mechanic/synthesis.md`: its rules and every count, the core
mechanics by their parts, the cards, the owner's example, the dares, the growth systems, two routes read three ways,
the example fight, the map, the contract, what T4 builds first with twenty-five promises and their proofs, the plan as
data, what came from each draft, the judges' disagreements decided, and a simulation of the result on dev and confirm
seeds. One ask filed. This report.

**Open, worst first** (the document's section 25).

1. In the routes measure's own shape no deck reads near the growth line: bars a turn bind there. `T3-refill-line`
   stands open to the harness, and `bold.spike-proved` and `bold.routes` cannot say whether these routes clear until
   it is answered.
2. The simulation's search sees one turn and reads a held door through a gate of its own. The door's price and the
   push's size rest on it; forks `door-price` and `push` are read at T5.
3. The Volume's scalers alone beat Act 3's plain decks (7 bosses of 20 against 2; 3 against 2 on confirm), and at Act
   2's size its deck is level with the best plain deck on confirm seeds. The count to arrange in its place is named
   and not read.
4. A route deck loses far more health in ordinary rooms than a plain deck, and Act 3's rooms as drafted cost every
   deck a great deal. A4 and A6 size them.
5. The crowd's cards and the bank of bars read under the plain decks: each has a theory and no test beyond the
   reading.
6. Not simulated: dares, hiders, guards, the Porter, the Director, SCP-3125, trophies, pages, the shop, 8 card kinds.
7. The owner's recorded soft-lock run is not replayed: no module holds these rules yet. T4's promise 24 plays its
   shape.
8. The gate has no check; its judgment is by hand.
