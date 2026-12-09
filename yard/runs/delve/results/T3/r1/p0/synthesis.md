# T3 r1 p0, the synthesis: delve's mechanic, decided

Stage T3 (mechanic) of `delve`, round 1. The mechanic is **the course**: draft-1's working-out of the maintainer's
bench (LN10), mended with parts of the other four drafts and measured by a simulation of the result.

Everything below is in the gameplay lane, uncommitted, under `docs/yard/delve/mechanic/`:

- `synthesis.md`: the mechanic, decided. Section numbers in this report are its.
- `synthesis/sim.ts`: the simulation, from draft-1's. `synthesis/results.json`: its output. `synthesis/example.txt`:
  the example fight's print.

In the run folder: three lines appended to `asks.jsonl`, my notes, this report.

## The mechanic in ten lines

1. **Scarce:** room on the course, a row of blocks along the floor. Four blocks on the Fell and in the Salt, five in
   the Noon Hall, at most eight.
2. **The turn:** draw two more cards than the course has blocks; lay cards into free blocks (a card's width is its
   only cost); press Work; the row fires once, left to right; a card changes the cards to its right; the foes act.
3. **No energy, and no card is played alone.**
4. **What stays:** a built thing (a drystone wall, a lampstone, a hone) keeps its block for the fight and fires at
   every Work.
5. **The spike:** one an archetype (Temper, Raise the Fold, Light the Room, Struck Lode). It stands, fires at every
   Work with no further act, adds one to its own number with no top, and rings.
6. **The dig:** the last block is the seam's face. A pick there digs. Ore is never taken back.
7. **The noise** (the risk module): it counts what was heard, shows the price before Work, tells an arrival at the
   next turn's start and brings it in around a turn later, each heavier than the last. What was dug is billed in the
   act's later fights too.
8. **The ladder:** a tier on each card, raised at the forge with ore and by position inside a fight.
9. **Archetypes:** Edge, Mason, Lamplight, Lode, each with its own largest damage channel.
10. **Modules:** `course` (defining) and `noise` (risk). `secondWay` is false.

## The gate, part by part

No check is registered, so this is for the session's judgment by hand, against the gate's words in
`yard/harness/graph.ts`.

| Part of the gate | What was done | Where |
|---|---|---|
| The module's contract fits (DESIGN 6.1) | Every member of design-generic A.2 is mapped for `course` and for `noise`, with `secondWay` false. The row is the end-turn payload, not a mid-turn action. `progress` is ore dug over the seam's ore, which nothing lowers. `course` hides nothing. **It does not fit as the contract stands:** X4 is not built, and its five hooks lack eight things this mechanic needs. They are named, and filed as ask `T3-contract`. | Sections 6.1, 6.2, 6.4 |
| The count of growth systems (L9; `plan.growth-systems`) | Five named: the course's length, the ladder, the row, what stands, keepsakes and the house. Four multiply inside one Work, with the product worked from the example fight. Measured: each deck's largest damage channel differs, and growth with a spike. | Section 7; 13.2, 13.3 |
| The risk module writes none of the defining module's state (L62) | By structure: `noise` reads two public events and one number of the run, and its one output is an arrival at a later turn's start. By test, for T4: `course`'s JSON and the rows it accepts, before and after a bill; charges keyed so a replay charges once. By rule: the kinds the noise brings carry no rime, the one intent that takes blocks, which are `course`'s limit. | Sections 6.2, 6.3; promises 8 to 11 and two deliberate breaks in 16 |

Also asked by the stage's text: its spikes (section 8, measured in 13.3); the example fight as decided (section 9);
what T4 builds first (16.1); how a test proves each promise (16.2, seventeen promises); the deliberate breaks
(16.3); the forks for T5, each with its measure and direction (16.4, six forks).

## What was taken from each draft, and what was dropped

Section 14 has each with its reason. In short:

| Draft | Taken | Dropped |
|---|---|---|
| draft-1, the course | The base, whole: width as cost, one row worked left to right, built things that keep a block, the seam's face, walls in the way, tiers on cards, its two copy probes, its simulation | Spikes as used-up statics; "beside"; lay and lift as engine actions; `progress` counting built things; its starter; a tell for every mark; three blocks on the Fell; its ladder's low steps |
| draft-2, Dusk | The price shown before it is paid; noise billed in later fights; each arrival stronger than the last; the Fold Wall's shape; arms with and without as a spike's proof; the stall lint | The day and night as the turn; one tier on Wren's edge; the never-worn wall |
| draft-3, the face | The spike's shape and its proof on the starter plus one card, on two pools; the layer's cell sets the seam; a piece's rival uses | The grid; "no card hits, blocks or draws"; the seam that pays only whole; spikes with no cost |
| draft-4, Ground | The four verbs across story, mechanic and screen; the kit measured by build; ablation as a proof; its rule defects as the model for deliberate breaks | Creatures with a pace and blocks as strike targets; the press; one card a pace; free spikes |
| draft-codex, Held Stroke | Every spike carries a lasting bill of its own; a noise arrival is opposition only once it is in; the JSON test of the gate's third part; one piece with rival outputs | One action a turn; structures with no place; noise as a loan of health |

## Where the judges disagreed, and what was decided

The rows judge and the bold judge put Dusk first. The buildable judge put the course first. Section 15 has all seven
decisions with how to overrule each. The two that matter most:

- **The base is the course, against two judges of three.** What each judge held against the course is mended by a
  graft and is mended here. What the buildable judge held against Dusk is not: its main choice pays about ten turns
  later, and the engine's reference player, which every later gate reads, searches one turn. *To overrule:* a round
  on Dusk, which then owes a reference player that prices the night, a gate on rule 180, and a card spike for Edge.
- **A won fight cancels what the noise had told, against the buildable and the bold judges.** A spike rings at every
  Work, so a fight that had to clear every told arrival could not end. The dig is billed in the act's later fights
  instead, and the simulation carries that bill. *To overrule:* fork F3.

## What the simulation shows

`results.json`, dev seeds, and the confirm pool once for the spike arms. One thread under one slot of the worker
lock. Every number is at draft numbers.

- **Three players spread.** Over 1,600 fights a player: random 57.6%, greedy 81.9%, searching 98.2%. Among bosses
  13.8%, 46.3%, 94.6%.
- **The copy check, asked of the play (LN2).** Over the searching player's 7,972 turns, the order of the same cards
  is worth 5 health or more in 66.4%, and a player who treats blocks as energy lays a different set in 78.6%. By
  place: the Fell 56.7% and 79.9%, the Salt 60.2% and 71.9%, the Hall 83.8% and 84.7%.
- **The Fell on three blocks was the weak place, so it is four.** With the same decks and foes, order was worth
  health in 31.1% of the Fell's turns on three blocks and 51.1% on four (875 fights a setting).
- **The engine's shape of search plays it.** A left-to-right beam of 10 wins 93.9%, against 96.7% for a player that
  values every arrangement, and finds a row within 5 health of the best in 87.1% of turns.
- **Every spike goes off.** On the starter plus one spike, growth goes from about 1 to between 4.0 and 6.3 on both
  pools. In their own decks Edge, Mason and Lamplight win 14 to 26 points more of the Salt's and the Hall's elites
  and bosses with their spike than with a Pick in its place.
- **The dig is cheap in one fight and dear over an act.** In a fight it costs 2.3 health for 3.7 ore. Carried through
  an act, a player that digs every seam clears 12 to 58 points fewer of its acts.
- **The kit.** Each piece does its job; only the Lode deck's last fight moves with the kit.

Four things the simulation does **not** show, said plainly:

- The searching player's win rate is above the line `verdict.blind` sets, and it wins every fight on the Fell.
  Nothing is decided from win rates at the ceiling.
- So the starter arms show growth, length and health, not wins: the starter alone already wins all of them.
- At one noise a Work a spike's bill is light: the searching player lost next to no health to what it woke.
- Struck Lode, the one spike that rings by its number, buys no wins for the searching player and loses them for the
  one-turn player (56.3% against 75.0% on the dev pool, 47.5% against 68.8% on the confirm pool).

## The stage's rows and lines

| Row | How it is held |
|---|---|
| `L13-story` | Built on the story's synthesis: its built things by this world's names (4.1), its forge and house (4.2, 4.3), its run layer and noise billed later (12), its kit (12, 13.5). |
| `L13-style` | The row the style left free becomes the course, drawn as the packet's carved blocks. Not composed or measured: ask `T3-course-screen`. |
| `L17` | One defining mechanic, `course`, decided before any content. The pack is still the scaffold's. |
| `L5`, `L80` | The reference game is read for its reasons (10). No reference number is quoted as a line. |
| `L133` | The snowball stays: four systems multiply in one Work, and no spike has a top. |
| `L139` | Not mine: the session's choice of models. |
| `P1` | Every spike keeps a block for the fight and rings at every Work (8). Not averaged down: the ladder's top step and the row's doubling are kept, and Struck Lode keeps its loud ring though it costs it wins. How steep the ring should be is open (fork F1). |
| `P7` | No defect in the harness's or the game's code was found, and this seat changed none, so no test is named. Defects in the simulation's own throwaway player are in "Decided in my seat". |
| `P17` | This report ends with what was done and what is open. |
| `LN4` | Each of the four verbs has its place in the story, the mechanic and the screen, in this world's words (5). |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN19, 19 rows, unchanged from my first read.

| Row | | How |
|---|---|---|
| LN1 | taken | The mechanic serves three acts: the course, the seam and the dark are set by place. Made in the harness's seat. |
| LN2 | taken | No energy, no card played alone, one arrangement worked at once. Asked of the play by place (13.2), and the Fell moved from three blocks to four on that reading (13.6). |
| LN3 | taken | No block asks for a kind; the seam pays by the ore; Keld works one piece. A check and a deliberate break hold it (16.3). |
| LN4 | taken | Section 5's table of the four verbs. |
| LN5 | not mine | Four Dollars' figures' motion. |
| LN6 | not mine | T1's research. I read its findings and its "Belongs to one game" list and repeated no reading. |
| LN7 | taken | Every card and term checked against the list: Hone, not whetstone; a cap of eight, not nine; this world's tier names. |
| LN8 | not mine | T2's story. Its run layer is kept as written (12). |
| LN9 | not mine | T6's look. The course is drawn in code as blocks; the composed screen is an ask to graphics. |
| LN10 | taken | The result carries each part LN10 names: what is scarce (1), engine size (11), an example fight (9), growth systems (7), a spike an archetype (8), the copy checks (10), and its own simulation with random, greedy and searching players (13). It is the bench, worked out. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | The modules are `course` and `noise`. No identifier carries the title or the hook. |
| LN13 | not mine | The shape of a story draft. |
| LN14 | taken | Its (3), (4) and (5): built things with a place and no flame (4.1), making from what was dug with rival uses (4.2), light spent in each act (2.11). The rest is T2's. |
| LN15 | not mine | The shape of a style draft. |
| LN16 | taken | Its (4): the row left free is now the course (ask `T3-course-screen`). Its (1): the course is a row of blocks and built things are stacked blocks. The rest is T6's. |
| LN17 | taken | Made in the harness's seat. The contract's gaps are asks to the harness, not worked round. The simulation held one slot of the worker lock and waited its turn. |
| LN18 | not mine | T6's third round. |
| LN19 | taken | Grafts from all five (14). Plays unlike the reference turn and the first game's symbols (10). Fits the run layer and the kit (12), both measured (13.4, 13.5). |

## Asks filed

| Id | To | What |
|---|---|---|
| `T3-contract` | harness | The eight things X4's contract lacks for this mechanic (6.4). |
| `T3-plan-path` | harness | The checks read `games/<id>/plan.ts`; the game's `brief.md` says `bible/plan.ts`; no stage's text says who writes it. |
| `T3-course-screen` | graphics | The course on a composed fight screen, measured for busyness, before T7. |

No ask is addressed to the gameplay lane.

## Decided in my seat

Each can be undone. Sections 15 and 18 have them with their evidence.

| Choice | The alternative | How to overrule |
|---|---|---|
| The base is the course | Dusk, which two judges put first | A round on Dusk (15.1) |
| The Fell's course is four blocks | Three, as LN10's sketch had it | Fork F5; `--mode fell` reads both |
| A spike stands, grows with no top and rings one noise a Work | Used-up statics (draft-1); a ring as loud as its number | Fork F1; `--ring count` |
| Struck Lode gives one ore a Work and rings by its number | As much ore as its number: a trace put 116 to 148 ore in the pack from one boss fight | Change the card; rerun the arms |
| One arrival a Work, heavier by the noise level | A tell for every mark: a trace had five eels in the room by turn 9 | A tell a mark, in `noise` |
| A won fight cancels told noise arrivals; only digging goes to the act's count | Rule 180 brings them in; every noise goes on | Fork F3 |
| The seam pays by the ore | Only when dug whole (draft-3) | Fork F4 |
| A tier on each card | One tier on Wren's edge (cheaper) | 15.3 |
| The ladder is 3, 5, 8, 12, 20 | draft-1's 3, 5, 7, 10, 18, where a tier was worth 2 on the Fell | A3 sets the ladder |
| The starter of section 3 | draft-1's four hits and four guards | A3 sets the starter |
| The simulation's leaf was rewritten, and the Fell's foes resized for four blocks | draft-1's leaf, which braced for twenty turns and lost; draft-1's Fell foes | The leaf is A2's; `fellFoeHp`, `fellFoeHit` |
| No `plan.ts` was written | Write it now | Ask `T3-plan-path`; section 17 holds its content |

## Done

- Read the five drafts whole, the three judges' reports, the story's synthesis, the style packet's sections on the
  drawn parts, the research's copy checks and engine costs, and DESIGN 5.5, 6.1 and 6.3.
- Built one mechanic and wrote it: `docs/yard/delve/mechanic/synthesis.md`, nineteen sections.
- Wrote and ran its simulation under the worker lock: five players, twenty fights, spike arms on two seed pools, a
  grid of the ring, the dig with and without its noise, an act in order, the kit, and the Fell on three blocks and
  four. Changed six things on what it showed: the spike's ring, Struck Lode, one arrival a Work, the ladder's low
  steps, the starter and the Fell's course.
- Said what was taken from each draft and dropped, decided each point the judges split on, and said how to overrule.
- Listed what T4 builds first, seventeen promises each with its test, eleven deliberate breaks and six forks.
- Filed three asks.

## Open, worst first

1. **The contract is not built**, and it lacks eight things this mechanic needs (`T3-contract`). T4 cannot build the
   module until X4 lands. By the gate's first words, the contract does not fit yet: it is mapped, and its gaps are
   named.
2. **The decks are past the foes.** The reference player wins every fight on the Fell and 98.2% overall, a blind
   reading. So the starter arms cannot show a spike winning a fight, and no win rate here measures balance. A4 sizes
   foes against the bold build.
3. **How loud a spike should be (F1).** At one noise a Work its bill is light. By its number, two decks won less
   with their spike in half the grid's rows. The setting between is not found.
4. **The act's count is too steep on the Fell at these numbers.** A player that digs every seam clears 42.5% of its
   Fell acts; one that never digs for ore clears them all. No player that can hold back has read it.
5. **The course's lengths.** Four on the Fell is measured against three. Four in the Salt and five in the Hall are
   draft-1's; no wider course was tried, and the course no longer widens at the Salt.
6. **Temper is the steepest spike**: a slate Mattock hits for 62, twice, on turn 5 of the example. A3 and A6.
7. **The screen is not drawn** with the course on it (`T3-course-screen`).
8. **The story's document says "a whetstone"**; the card is Hone.

## Not done

- No `plan.ts`: section 17 holds its content for T4, and its path is an ask.
- No composed screen, and no picture.
- `engine/probe-search.ts` was not run: there is no pack until T4.
- The five drafts' simulations were not rerun, and no run puts all five on the same fights.
- The forge, rewards, keepsakes, the house and the run layer are not simulated.
- The confirm pool was used for the spike arms only.
- Nothing was committed: the lane's `docs/yard/delve/mechanic/` is untracked, for the stage's end.
