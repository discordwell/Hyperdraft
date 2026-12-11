# T3 r5 p0 synthesis: three roads, each one arranged

Stage T3 (mechanic) of `delve`, round 5, the synthesis. The owner sent the run back here (LN44, LN70; the
maintainer's reading, LN71). This report says what was decided, what it was built from, and what is open.

**The document.** `docs/yard/delve/mechanic/synthesis.md` in the gameplay lane (`yard-trunk-lanes/gameplay`), not
committed. Its evidence is in `docs/yard/delve/mechanic/synthesis/r5/` beside it: the probe's patch, the decided
rule as switches, every whole-run arm, the routes results, the example fights and a README. No file of the game was
changed. Every measure ran on a scratch copy in this seat's scratch folder (`pnpm yard stage scratch T3 --game delve
--round r5 --part p0 --seat synthesis` prints it).

## The mechanic, in six lines

- **The course stands**: the turn, the blocks, width as cost, the Work, the tiers, the seam, the noise, the dark,
  the forge, the first hand, the meadow's foes (LN48, LN50, LN71, the step-back row).
- **Three roads, each a kind the player must lay, each count rising (1, 3, 6, 10).** None grows with the Works that
  pass, and none pays for where its scaler is laid.
- **Drive Home** (the starter's) counts the **Cairns standing**: (1 + rise) times M. Its own Cairn makes it 2M.
- **Raise the Fold** counts the **drystone walls standing**, by its own M, and every wall strikes for its mend. A
  wall built under a Fold strikes at once.
- **Temper** is set beside the course and counts the **worked edges laid this Work** (an edge of bluesilver or
  better): 3, 9, 18 tiers to every edge laid. Its count is bought at the forge with what was dug.
- **The first morning**: Keld's three things are the roads' seeds. Light the Room, Struck Lode and Topple are as
  built.

## The numbers

The strong player (the balance read's), Hard, the wall raised early at the forge, each road from its seed, 200
confirm seeds an arm. Document section 13.14 has every table.

| Deck | Runs won [95%] | Its own cards' share of the damage, in wins | The same deck with its scaler left out | With Drive Home never laid |
|---|---|---|---|---|
| The cairn road | 66.5% [59.7, 72.7] | Drive Home 61% | (the bare starter) | |
| The mason | 56.0% [49.1, 62.7] | walls and the Fold 80%; Drive Home 10% | 9.0% | 51.0% |
| The smith | 58.0% [51.1, 64.6] | edges 95%; Drive Home 5% | 1.5% | 54.0% |
| The bare starter | 14.0% [9.9, 19.5] | | | |
| As built, the bare starter | 60.5% [53.6, 67.0] | Drive Home 63% | | |

- LN71's four clauses are met: both rival roads win whole runs beside the cairn road; a run is won without Drive
  Home; a deck not built round it gets a tenth or less of its damage from it; each road's share is printed.
- Act 1 for one who knows the game: 98.5% to 100% from every seed. The meadow is not resized.
- By the routes measure as the trunk reads it (harness unit HP: filler read hand by hand; seed 1; no draft read
  it): Drive Home 1.81 alone and 15.05 with three Cairns; the Fold 1.77 and 8.34 with three walls; each under the
  line alone and over it with its own kind. **The tool's verdict on the probe pack is pool-fed for both, and it
  counts no arranged road**: one of a road's kind in a hand of three starts it (16 and 22 of 96 hands), and the
  pack's filler is fifteen cards. No hand without a Cairn starts Drive Home (0 of 80). draft-1's rule reads the same
  way on this measure. Temper reads dead: the tool reads every card at stone, where no edge is worked. Light the
  Room and Struck Lode read self-starting, as built.

## Built from the drafts and the judges

All three judges ranked draft-1 first. The base is draft-1. Document sections 14.0 and 15.0 have each item.

| From | Taken | Dropped, and why |
|---|---|---|
| draft-1 | Every road a kind with a rising count; Drive Home on Cairns with a base (draft-4 reached the same blind); the Fold by its own M, striking; Temper set beside the course; the meadow untouched; its keepsakes; its map | Hones as Temper's count: 0.5% of runs with its seed, Act 1 at 58.5%. "The order line is let fall": it is open, not decided |
| draft-2 | A wall that strikes as it first stands under a Fold, raised to a whole mend: the mason goes from 21.0% to 53.0% (dev). Card data that names a road's kind | Temper counting itself; the meadow resized |
| draft-3 | The cause it named: the starter's own stone is each road's first step. Its warning on `bold.one-route` | Drive Home out of the starter; the meadow resized; Temper reading the deck |
| draft-4 | A count laid again every Work; the first morning's seeds; never-laid arms as proof; the forge-order finding, which is this round's footing | Chisels as the kind: 35.0% and self-starting (3.99 alone), 1.0% from the second Chisel. Its Fold cut to pass the measure |
| draft-codex | A scaler counts a kind the starter does not hold; Topple as the mason's blow, as a fork; what LN70's check reads; its L26 example | Spikes that still grow by the Works; Act 1 at 74 of 100 |

**Where the judges disagreed** (15.0):

1. *Temper's count* (bold: Chisels; buildable: Hones beside; rows: two arms). Neither: worked edges, laid each Work,
   Temper beside the course. Measured on one footing against Hones, Chisels three ways and Braces.
2. *The starter holding Drive Home and a Cairn* (rows and buildable: `bold.one-route` fails by construction, take it
   out; bold: keep). Kept: LN44 says it stays strong and stops being free, both ways out broke Act 1 or the first
   minute in their own drafts, and by damage it carries no other deck. Ask `T3-rides-by-damage`.
3. *The mason's blow* (rows and bold: Topple pays it; buildable: draft-2's strike). The first strike, at a whole
   mend. Topple's change is a fork.
4. *The order line* (draft-1: let fall; rows: open, T5's). Open, T5's (LN65).

## The gate, part by part

No check is registered. The gate's words in `yard/harness/graph.ts`, each with what was done and where.

| Part | What was done | Where in the document |
|---|---|---|
| The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`) | No member is added and none is asked of the harness. Each count is a read of state the course already keeps, or of the row it is handed. Section 6.1's round 5 table gives each changed part: card data's `feeds`; the three ops' counts; `SpikeData` and `check` (a spike grows or counts); `scales` words; the forecast; the leaf's terms. Every member named is the contract's | 6.1 ("What round 5 changes in `course`"), 16.0 |
| Three or more growth systems (L9) | Five: the course's length, the ladder, the row, what a road counts, keepsakes and the house. The first four multiply in one Work; one product is worked for each road | 7, 7.1, 8 |
| The risk module writes none of the defining module's state (L62) | `noise` is not touched and no state is added anywhere. It hears `dug` and `rang` as before. The Fold rings at every Work; Temper when set and in each Work it raises an edge | 6.2, 6.3 (unchanged), 6.1 |

**What the task asks, and where it is.**

| Asked | Where |
|---|---|
| The contract with the engine, the two modules apart | 6 |
| Its growth systems | 7 |
| Its routes: each scaler with what the player arranges; more than one; none at its height with any cards beside it | 3, 8, 13.14 |
| The example fight as decided | 9.0: the first fight, and the Act 2 boss by each road, on the real module |
| What the next stage builds first, and how a test proves each promise | 16.0 (twelve items), 16.2 (promises 12 and 25 rewritten, 28 to 32 added), 16.3 (their breaks), 16.4 (two new forks) |
| The plan, a section of its own | 17: modules, the risk resource, statuses, growth systems and roads, hub, promises, forks, and what a check counts |
| What was taken from each draft and dropped | 14.0 |
| Where the judges disagree, the decision, how to overrule | 15.0 |

## The last result: carried, dropped, why

Round 4's result (`run/results/T3/r4/`; the trunk's `synthesis.md`, which T4 round 3 built) is replaced.

- **Carried whole**: every rule of the course and of the noise; the dark and `light.order`; the meadow's sizes; the
  first hand; the forge's prices; the story's names; Light the Room and Struck Lode; Topple; the leaf's mend
  (`STAND_CAP`) and `DRIVE_TERM`, which now reads Cairns; "the other way", Dusk.
- **Changed**: Drive Home's count (every thing standing, to Cairns with a base); the Fold's (the Works, to walls,
  with the first strike); Temper's (the Works, to worked edges laid, from beside the course); the first morning's
  three things (keepsakes, to the roads' seeds); the plan (a fifth archetype, three roads, 32 promises).
- **Dropped**: round 4's reading that one arranged route was enough; its measures of the old count stay in 13.13 as
  the record.
- **Not faulted and kept**: the session's line in the step-back row, and everything his words do not name.

## The stage's rows and lines

| Row | How it is held |
|---|---|
| `L13-story` | The story is the base: two roads count its built things (cairn, drystone wall), the first morning is its own open slot (6.2), the map is its run layer |
| `L13-style` | Nothing of the look moves; every built thing stands on its block, built of blocks |
| `L17` | One defining mechanic, `course`, decided before the content |
| `L5`, `L80` | No reading repeated; no reference number used as a line |
| `L21` | 7.1: a keepsake a road that lifts its constraint |
| `L25` | Five archetypes; three with a road |
| `L26` | Promise 32: every count rises; 7.1 has the deck-manipulation case (two removals), an example that waits on A1's door |
| `L27` | 17.1: each status with what applies it and what reads it; round 5 adds none |
| `L28` | 7.1: one keepsake pays for each different road's kind in play |
| `L42` | Unchanged: a lost fight ends the run |
| `L75` | No count counts down; no rule fires on an announced turn |
| `L76` | 12.1: fighting every foe is a full way through. The three roads no longer grow by the Works. Struck Lode's ore still does (open 3) |
| `L133` | Each road has no top but blocks and ore; Drive Home's height is 11M at four Cairns, above round 4's 10M |
| `P1` | Each road keeps a large upside and its own cost: blocks for the fight, a ring, ore |
| `P17` | This report ends with done and open, and offers no automation |
| `B5.14-office` | 12.1: the house's services are stops, each at a fight's cost, the same in every act |
| `LN4` | 5: build is two roads; dig and craft are the third; the night is the dark |
| `B5.25-kind` | Dig, craft, build and last the night each have a road or a rule; no name is the founder's |
| `B1.4-risk-relics` | 7.1: one keepsake softens the noise's cost, one raises the dig's upside |

## Asks filed

| Id | To | What |
|---|---|---|
| `T3-rides-by-damage` | harness | `bold.one-route` reads a ride by holding the scaler and one partner, so a starter that holds a scaler at its first step rides every deck by construction. Wanted: a ride read by damage, or a partner counted beyond the starter's copies |
| `T3-routes-tier` | harness | The routes measure reads every card at the starter's tier, so it cannot read a road whose count is a forged tier. Wanted: the lab reads a deck at the tiers a run reaches |

Open from this round's drafts and still needed: `T3-filler-partners` (harness unit HP answered it in part by reading
hands), `LN70-holder`.

## Decided in my seat

Document section 18 ("Round 5's") has each with its evidence and its switch; 15.0 has the ones that answer a judge.

| Choice | The alternative | How to overrule |
|---|---|---|
| The base is draft-1 | draft-3's starter with no scaler; draft-codex's gates | 15.0 |
| Drive Home stays in the starter and counts Cairns, with a base of M | It counts Hones to its left with a base of 2M; it leaves the starter | 15.0 item 2 |
| A wall built under a Fold strikes at once for a whole mend | No first strike; the base mend; Topple times the walls thrown; squares | Fork `mason-blow` |
| Temper counts the worked edges laid this Work, three tiers a step, from beside the course, ringing in each Work it raises an edge | Hones; Chisels; Braces; on the course; two a step; quiet | Fork `temper-step` |
| Temper reads the whole row, so a worked edge raises an edge to its left too | Each edge counts only the worked edges to its left (a prefix of a row stays final) | Count to the left; promise 29 says which |
| A worked edge is any edge above stone, for the whole run | The place's own metal or better (0% of runs: it dies in the Old Country) | Fork `temper-step`, arm `bar-by-place` |
| The first morning's three things are the roads' seeds | Three keepsakes, as before | 4.3 |
| Whole runs read with the wall raised early at the forge; the smith takes no card | The balance read's forge order | `probe/arm.py --forge`, `--take` |
| The pool keeps each road's kind scarce | Each count starts at its second, to pass on the fifteen-card pack | The probe's `driveSteps`, `foldSteps` |
| Light the Room, Struck Lode and Topple keep their rules | Counts for the two spikes; a larger Topple | Send the two to this stage by name; fork `mason-blow` |
| Two harness gaps are asks, not worked round | Change the starter, or give Temper a card partner, to pass by holding | Decline the asks; 15.0 items 1 and 2 give the ways back |
| Measured on the lane's game under the trunk's packages | The lane's own routes tool, which is the one before harness unit HP | `synthesis/r5/README.md` |
| I stopped two batches of my own before they finished (the edges-beyond-two arm and two routes runs), when an earlier arm had already answered them | Run them out | `probe/batchF.sh` |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN71. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts by place; unchanged |
| LN2 | taken | The turn is the course's: no energy, one row worked at once. A budget turn could stand in for 4.2% of the meadow's turns (draft-1's reading under the same Drive Home) |
| LN3 | taken | Each road counts one kind and pays from one; no typed list (section 10) |
| LN4 | taken | Section 5: build is two roads, dig and craft the third, the night the dark |
| LN5 | not mine | Four Dollars' figures |
| LN6 | not mine | T1's research; none repeated |
| LN7 | taken | No name added; "worked edge" is a plain word for an edge of bluesilver or better |
| LN8 | not mine | T2's story |
| LN9 | not mine | T6's; withdrawn in part by LN48 |
| LN10 | taken | The bench stands; candidates compared by measures on one footing, not by argument |
| LN11 | not mine | T1's second round |
| LN12 | taken | No identifier carries the title or the hook |
| LN13 | not mine | The shape of a story draft |
| LN14 | taken | Its (3) and (4): built things and what is made from what was dug (4.1, 12.1's bench) |
| LN15 | not mine | The shape of a style draft |
| LN16 | not mine | T6's |
| LN17 | taken | Measured with the harness's own tools under the worker lock; two gaps filed as asks and not worked round |
| LN18 | not mine | T6's |
| LN19 | taken | Its method: the synthesis grafts, and every graft is measured on the same fights and footing. Its starting points were round 1's |
| LN20 | taken | The base stands; its (8): the one new limit has its job and number (8.1); its (3): every spike still rings |
| LN21 | taken | Stopped for nothing; each choice has its alternative and how to overrule |
| LN22 | not mine | The art plan |
| LN23 | not mine | T4's forks; two new forks are written for T5 in 16.4 |
| LN24 | not mine | T4's |
| LN25 | not mine | T7's |
| LN26 | not mine | T4's |
| LN27 | taken | The first minute's two lines are in 13.14, as built and under the rule, in draft-1's reading |
| LN28 | not mine | A1's run layer; 12.1 gives it the map |
| LN29 | not mine | A2's; the forge-order finding and the leaf's terms are handed to it |
| LN30 | taken | The order line reads 40.5%, under its line: open, T5's by LN65 |
| LN31 | not mine | T7's |
| LN32 | not mine | T5's; the meadow's sizes are carried |
| LN33 | not mine | T7's |
| LN34 | taken, the mechanic's part | The changed cards' meanings are plain sentences (section 3); screen words are T4's and A1's |
| LN35 | not mine | T5's |
| LN36 | not mine | A1's |
| LN37 | not mine | T7's |
| LN38 | not mine | A1's |
| LN39 | not mine | T7's |
| LN40 | not mine | A1's |
| LN41 | not mine | A4's voice page |
| LN42 | taken, the mechanic's part | Every whole run is the strong player's, on the footing that wins most |
| LN43 | taken | Act 1 for the strong player is 98.5% to 100% under the rule; the meadow is not resized |
| LN44 | taken | The whole round: Drive Home's count is a kind built; two more roads stand beside it with different partners; each is read with its partners and with its scaler left out |
| LN45 | taken, the map's part | Its (3): a vein pays more and shows it (12.1). Its (1) and (2) are A4's |
| LN46 | taken, the map's part | 12.1: three ways on, the rock shut, the harder way marked with its pay, the boss with no page of one choice |
| LN47 | not mine | G1's pictures |
| LN48 | taken | The rules stand; three cards' counts change |
| LN49 | taken | Each open item carries `ask` and `band` |
| LN50 | taken | Rules kept, the story's names used, the starter's scaler changed: its count |
| LN51 | taken | Three decks beat the bare starter by 42 to 52 points; Drive Home's share is printed |
| LN52 | not mine | A2's by LN66; the first hand is as built |
| LN53 | taken | The light's answer is unchanged (2.11); nothing hidden is added |
| LN54 | not mine | A4's |
| LN55 | not mine | A1's; 2 stalled runs of 200 on the cairn road are reported for it |
| LN56 | taken | Read against the player that finds the line, with the forge order that wins most |
| LN57 | taken | 6.1 states each changed card's `scales` words |
| LN58 | taken | Drive Home's height is not cut (11M at four Cairns). The forge's case is in every whole run; the routes measure cannot read it (ask `T3-routes-tier`) |
| LN59 | not mine | A2's |
| LN60 | not mine | T6's |
| LN61 | not mine | T6's |
| LN62 | not mine | Round 4's fence, which this round replaces |
| LN63 | taken, in part | Drive Home read on the trunk's measure at the tool's seed 1 over 96 hands; seeds 1 to 12 on the written pool are A3's, and 17.6 says what the pool owes |
| LN64 | not mine | T4's leaf; the terms this round's probe used are listed for it (6.1, 16.0) |
| LN65 | not mine | T5's; the order line goes to it open, with draft-1's way back |
| LN66 | not mine | A2's |
| LN67 | not mine | T4's |
| LN68 | not mine | T7's |
| LN69 | not mine | G1's |
| LN70 | taken, this stage's part | 15.0 item 7 says what the check reads; the never-laid arms and the controls are that reading by hand. The check is the harness's (ask `LN70-holder`) |
| LN71 | taken | The whole round: both rival roads win whole runs on Hard, Drive Home's count is changed, a run is won without it, each road's share is printed, and every other rule stands |

## Done

- Read the brief, worker.md, the late notes LN1 to LN71, the five drafts and their reports, the three judges,
  round 4's result, the standing document, the gate's words, the step-back row, the trunk's routes measure and bands.
- Built a scratch copy: the lane's game under the trunk's packages, with draft-1's switches and my own (counts by
  list, a row count for Temper by kind, the first strike, Topple under a Fold, Temper's ring).
- Ran 43 whole-run arms of 200 runs (33 on dev seeds, 10 on confirm seeds), the trunk's routes measure under four
  rules, and five example fights.
- Rewrote the document for round 5 and wrote its evidence folder.
- Filed two asks.

## Open, worst first

Each waits on an ask to the harness that is filed and open. None names a band: the bands that will read these are
read at A3 and A6, not at this stage, and are named here in words only.

1. **`bold.one-route` (read at A6 and F3) fails by construction while a ride is read by holding**: the starter holds
   Drive Home and a Cairn. By damage the card carries no deck not built round it. Waits on: `T3-rides-by-damage`.
2. **The routes measure cannot read the smith's road** (it reads no forged tier), so `bold.routes` (A3, A6) will
   count two roads where whole runs show three. Waits on: `T3-routes-tier`.
3. **On the probe pack Drive Home and the Fold read pool-fed, and the tool counts no arranged road**: one of their
   kind in a hand of three starts them, and the pack's filler is fifteen cards. That a wider pool reads them
   arranged rests on the hands broken down by kind, not on a run with a wider pool; the Fold has less room than
   Drive Home (5 of 79 hands with no wall start it, by a little). `bold.spike-proved` reads it at A3. Waits on:
   `T3-filler-partners`.
4. **The cairn road is about ten points ahead and its card is in every starter**, and no check yet finds one ability
   far stronger than the rest before a person plays (LN70). Waits on: `LN70-holder`.

## Left

Later stages' by the late notes, or evidence this round did not gather:

- **Light the Room and Struck Lode still start by themselves**, and Struck Lode's ore pays for lingering. LN71
  leaves them to this round; LN44 places them at A3. The count each should read is in document section 8.
- **The first minute's order line is under LN30's line** (40.5% against 46.9% as built; draft-1's reading). T5's by
  LN65.
- **The smith's step is not sized**: one trace of three wins the Act 2 boss on its first Work. Fork `temper-step`
  reads how often (T5); A3 sizes it.
- **Hard is to be tuned again** after this rule (A2).
- **The smith takes no card on the probe pack**; A3's pool owes it rewards worth taking.
- **The leaf's terms for the Fold and Temper are the probe's**; T4 builds them and A2 fits the leaf.
- No code: the module, the pack, `plan.ts` and the tests still say round 4. T4 builds from 16.0.
- 200 confirm runs an arm, not 500; the trunk's routes measure at the tool's seed 1 only (LN63's seeds are A3's).
- The first minute and the three-player simulation are draft-1's readings, not run again.
- The share of the mason's Works that lay no card was not read (fork `mason-blow`).
- 2 stalled runs of 200 on the cairn road on confirm seeds (A1's, LN55).
- No person has played the rule.
- The lane's whole loop (`pnpm game --game delve`) was not run: no file of the game changed.
- Nothing is committed: the stage's end does that.
