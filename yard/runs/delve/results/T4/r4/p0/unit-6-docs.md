# T4 r4 p0 unit-6-docs: the mechanic document as built

The lane is `yard-trunk-lanes/gameplay` (branch `yard/delve/T4`, base `28e5cf211`). Paths are from its root. I wrote
one file, `docs/yard/delve/mechanic/synthesis.md`, the unit's one path (438 lines added, 113 removed). Nothing is
committed: the integrator commits.

## What I wrote

### LN92's five changes, wherever the document said otherwise

| Change | Where |
|---|---|
| (1) Struck Lode is offered as round 5 built it | "On one page"; 3 (its row; "What round 6 decides"); 6.1 round 6 rarity row marked overturned; 7; 8 (first paragraph, table, bullet); 12.1; 16.0 item 14 marked overturned; 16.2 promise 33 (LN92 row); 17.2; 17.6; 18 (row marked) |
| (2) Light the Room is offered, holds its block one Work, then fires from beside the course | the same places, and 2.4, 2.5 (new "Beside the course" paragraph, with LN87's cause and LN88), 2.10, 2.11, 3 (its row: "set beside"), 5, 6.1's new last table (`beside`, `goesBeside`, fires from beside with `port.fired(-1, ...)`, the `beside` event) |
| (3) Promise 34 is LN84's test; no test fails a road on copies | head; "What round 6 changed" row 2 marked; 4.3; 16.0 item 10; 16.2 promise 34 (LN92 row) and the round 6 row marked; 17.4; 19 (T4 round 4 item 3) |
| (4) Temper's wait is a fork's arm; a step fewer as decided | "On one page"; "What round 6 changed" row 5 marked; 3 (its row and the smith's paragraph, with the referee's 96.0% and 43.0, 31.5, 22.5% without the wait); 6.1; 9.0 (the smith's trace under the step fewer, by the rows' arithmetic); 13.15; 16.0 item 4; 16.2 promise 29; 16.3; 16.4; 18; 19 |
| (5) LN89's example in the leaf | head; "What LN92 changed"; 6.1's `value` row; 16.0 item 8; 16.1 item 8; 16.3; 19 (T4 round 4 item 4) |

A new section, "What LN92 changed (T4 round 4)", sits before "What round 6 changed": one row a change, with what is
built, where it lives, and what tests it, and the list of round 6's lines it overturns.

### The referee's finding 9 (T3 round 6)

- LN84, not LN72, is the round's fence: the head and "What round 6 changed" say so.
- LN74 allows a first-Work kill: 19 round 6 item 1 rewritten.
- LN73 closes "three ways, not four": "What round 6 changed" and 19 item 4 (now "Closed by LN73").
- LN80 and LN78 overturn "neither is offered": section 8's bullet rewritten.
- The fifty-point line: 13.15 "What it cannot say" and 19 item 5 now carry the referee's table (road term 0, 15,
  30: the mason 44.0/42.5, 69.0/95.0, 67.5/96.5), so the term moves the mason by up to fifty points as it is turned
  on, and nothing between 15 and 30.

### As built (T4 round 4)

- **Head.** T4 round 4 built rounds 5 and 6 with LN92; LN84 is the fence; LN92's five changes listed; LN94 named.
- **6.1.** A fourth table, "`course` as T4 round 4 built it": card data, the ops as built (sizes are tuning keys),
  `standing.ts`'s functions (`standingCount` and `risingTimes` deleted), `SpikeData`, the seven tuning keys,
  `WorkRules.starterTier`, the Work's fires from beside the course, the `beside` event, `init`, `RULES`, `SCALES`,
  `cardText`, `value` (`FOLD_TERM`, `TEMPER_TERM`, `WAVE_TERM`, `ROAD_BONUS`, `CAIRN_PLACE`, `Leaf`), the seeds.
- **16.0.** A block of LN92's changes to items 2 to 4, 4, 8, 10, 11, 12 and 14, above round 6's block.
- **16.1.** "Rounds 5 and 6 with LN92, as T4 round 4 built them": items 1 to 14, each with where it lives and what
  tests it, and promise 34's `it.todo`. Round 4's six units added as a third table, with what the architect wrote.
- **16.2.** Rows for 5, 29 and 33 (LN92), 32 (T4 round 4's words) and 34 (LN92); the round 6 rows of 29, 33 and 34
  marked; the header counts 1 to 34. Promise 27's text-game cell names LN94.
- **16.3.** Five rows: the Fold paying from the first wall; Temper whole or nothing under "fewer"; Light the Room
  keeping its block (LN87); the new `check` faults; the leaf blind to the wave or a Cairn's place, or pricing walls
  no Fold reads.
- **16.4.** "T4 round 4's forks": `mason-blow` (5 arms), `temper-step` (6), `light-room` (2), 13 arms in 130
  chunks, with each measure and direction as `bible/forks.json` words them; `spike-bill`'s note.
- **17.** 17.2's two spike rows and a paragraph on `scalesSaid` (LN94); 17.4 names LN92's rewrites; 17.5 the new
  fork; 17.6's spike and archetype rows, and that `plan.counts` holds no `cards`, `enemies` or `encounters`.
- **18.** Round 6's two overturned rows marked, with the referee's numbers for the wait. Round 3's `light.order` row
  notes LN94.
- **19.** A new "From T4 round 4 (LN92)" list of six items, each with its ask and band.

## Carried, and dropped

- **Carried:** every rule, number and reading of rounds 1 to 6 that LN92 and LN94 do not touch; each round's tables
  as its record. Rows that LN92 overturns are marked in place, not deleted, as the document keeps each round's
  record.
- **Dropped:** nothing deleted but sentences that LN92 or the referee's finding 9 make false: "Two spikes wait",
  "neither is offered until it has a count", "In the Work it is set Temper lifts nothing" as the rule, "three ways
  stand where ... four", "a few in a hundred", "by fifty points" as written, and Promise 12's note that no reward
  offers the two spikes.

## Checks

- Tables: every row has its header's cell count and no row stands without a header (`tables.py` in my scratch
  folder): 0 faults now, 0 on the base.
- No added prose line is over 121 characters.
- No code reads the document's text: the harness's stop page reads only the story's "On one page", and delve's tests
  name the file in comments only. One heading added ("What LN92 changed (T4 round 4)"); none renamed.
- The gate in the lane, `pnpm yard check --stage T4 --game delve`, at my last run (log `gate.txt` in my scratch
  folder): `mechanic.contract`, `mechanic.scales` and `content.map-made` pass; `engine.promise-examples` fails on
  promise 30 and one more not yet named by a test. Those are units `course` and `work`'s, still landing.
- I read each as-built claim against the tree as it stood at my last read: the contract files (`types.ts`,
  `kinds.ts`, `tuning.ts`, `standing.ts`, `scales.ts`, `seeds.ts`, `plan.ts`, `forks.json`: 130 chunks, 50, 60 and
  20); `RULES` in `index.ts` (`course.count`, `course.fold-strike`, `course.temper-row`, `course.stands`,
  `course.first-hand`); `data.ts`'s faults (`feeds`, `beside`, `temperSet`); `value.ts`'s `Leaf` and terms;
  `work.ts`'s fires from beside and the `beside` emit; `words.ts`'s `beside` line; `pack.test.ts`'s promise 31, 33
  and 34 titles; `course.test.ts`'s promise 20. The rest (work.test's new examples, first-minute's, course.test's
  30 and 33, runs.test) is written from the architect's plan: see Left.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A new section "What LN92 changed" before "What round 6 changed", as well as edits in place | Edits in place only | The document is layered by round; one table gives LN92's five changes with where each lives and its test | Delete the section; the in-place edits stand alone |
| Round 6's overturned rows are marked "overturned by LN92" in their tables (6.1, "What round 6 changed", 16.2, 18) | Delete them | The head keeps each round's text as its record, and the marks say which row holds | Delete the marked rows |
| The smith's trace in 9.0 under the step fewer is given by the rows' arithmetic (seed 1: 44 and 54 on turn 1, the Mason falls on turn 2; seed 3: 190 and 94, no turn-1 fall), marked "not a run" | Say nothing until T5 runs it | 9.0 is the worked example, and the tier table (2.7) fixes each number; promise 29's example plays it through the engine | Delete the paragraph |
| LN94's document part is taken (2.11, promise 27's cell, 17.2, 18, the head), though it came in while I worked | Leave it to the next round | Its rows outrank the brief, it is placed at T4, and each line states what LN94 decides, which holds before its code lands | Drop those five hunks |
| The "As built (T4 round 4)" list and 6.1's last table name the units' paths and tests as the architect assigned them, checked against the tree where landed | Wait for every unit | Units run in parallel and the integrator joins docs last | The integrator corrects any line that differs from the joined tree |
| A "From T4 round 4 (LN92)" open list in 19 with six items, one of them the referee's finding 8 (the cairn seed nearly blank), which no stage has been given | Leave 19 at round 6 | The architect's "Not done" names finding 8 unrouted; the document's open list is where a later stage reads it | Delete the section |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN94. LN94 was added while I worked, and I read it.

| Row | | How, or why not |
|---|---|---|
| LN1 | not mine | The run's shape; the document's three acts are unchanged. |
| LN2 | not mine | The turn is unchanged; no rule of mine. |
| LN3 | not mine | No rule completes a typed list; unchanged. |
| LN4 | not mine | The theme's verbs (section 5) are unchanged but for Light the Room's place. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | No name added; every card named exists. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's; LN48 withdrew part. |
| LN10 | not mine | T3's drafts. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No identifier or key added. |
| LN13 | not mine | A story draft's shape. |
| LN14 | not mine | The story's round 2. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Gaps are named as asks (`T4-beside`, `LN70-holder`, `LN89-holder`, `LN90-holder`); nothing worked round by hand. |
| LN18 | not mine | T6's third round. |
| LN19 | not mine | T3's drafts. |
| LN20 | not mine | T3 round 2's work; its record is unchanged. |
| LN21 | taken | I stopped for nothing; each choice says how to overrule it. |
| LN22 | not mine | The art plan. |
| LN23 | taken | 16.4 gives the three new forks with measure and direction before anything is measured. |
| LN24 | taken | The document uses the contract's names; no member is added. |
| LN25 | not mine | T7's client hooks. |
| LN26 | not mine | No X4b stand-in; unchanged. |
| LN27 | not mine | T5's round 2. |
| LN28 | not mine | A1's run layer. |
| LN29 | taken in part | 16.4 says the settled forks keep their chunks to be read again (its (2)); spike-bill's run in order stays A2's (its (3)). Its (1) is A2's. |
| LN30 | not mine | A3's; the first minute's lines are T5's. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's round 3. |
| LN33 | not mine | T7's intro. |
| LN34 | not mine | It holds a player's strings; the document is no screen. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's; the asks `T7-spike-words` and `T7-wall-mend-words` are the integrator's to answer. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | not mine | The meadow's sizes are unchanged in the document. |
| LN44 | taken | The three roads, each a count the player builds, as built (6.1, 16.1). |
| LN45 | not mine | A4's; the first hand's spike-first is round 6's, unchanged. |
| LN46 | not mine | A1's run page. |
| LN47 | not mine | G1's pictures. |
| LN48 | not mine | No name moves. |
| LN49 | taken | Each item of 19's new list carries its ask and band. |
| LN50 | not mine | The starter is unchanged. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | The first hand below the meadow stays A2's (LN66); unchanged. |
| LN53 | taken | 2.11's `light.order` stands; LN94's first move is added beside it. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | taken | 6.1's last table gives each card's `scales` words as built. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | not mine | T3 round 4's fence; its record is unchanged. |
| LN63 | taken in part | 16.1 item 12: the integrator reads the tool's own seed; seeds 1 to 12 are A3's. |
| LN64 | taken | The leaf's mend and term stand in 6.1; no other reading of rounds 5 and 6 is reopened. |
| LN65 | not mine | T5's; 19 routes the first minute to it. |
| LN66 | not mine | A2's. |
| LN67 | taken | `movesShown` stands in 16.1 and promise 27. |
| LN68 | not mine | T7's. |
| LN69 | not mine | G1's. |
| LN70 | taken in part | The document names fork `mason-blow`'s (c), the mason's lead, and the harness's check as ask `LN70-holder`. |
| LN71 | taken | The three roads as rounds 5 and 6 decided, built (6.1, 16.1). |
| LN72 | taken | As LN84 changes it: the head and "What round 6 changed" say LN84 is the fence. |
| LN73 | taken | 19 round 6 item 4 is closed by it; "What round 6 leaves" says no fourth road is owed. |
| LN74 | taken | Temper's step fewer and its fork (3, 16.4); 19 item 1: a first-Work kill is allowed and printed, no cap. |
| LN75 | taken | Promise 34 is LN84's test; 4.3 and "What round 6 changed" say the copies reading is no test. |
| LN76 | not mine | T1's research. |
| LN77 | taken | The head and 19 (T4 round 4 item 3): LN84's test reads with a weak starter, T5's. |
| LN78 | taken | Light the Room offered and moved beside the course (2.5, 3, 8); its retune is T5's (LN93). |
| LN79 | not mine | T5's check; 19 names it. |
| LN80 | taken | Struck Lode offered as it is (3, 8, 17.2). |
| LN81 | taken | Section 8 and "What LN92 changed": its ore is counted by T5's measure. |
| LN82 | taken | As LN78. |
| LN83 | not mine | T5's. |
| LN84 | taken | The round's fence, in the head; promise 34; a first-Work kill printed with no cap. |
| LN85 | taken | Section 8: Light the Room is retuned from its cause, not thrown out. |
| LN86 | taken in part | The document gives the theory of Light the Room's weakness and LN87's cause with their evidence; testing them is T5's. |
| LN87 | taken | 2.5: the cause (the owner's build freed a Lampstone's block on the meadow only, and Light the Room kept its block by rule) and the test that holds it (promise 33, 16.3). |
| LN88 | taken | 2.5 and fork `light-room` (16.4). |
| LN89 | taken | The head, 16.0 item 8, 16.1 item 8. |
| LN90 | taken | 19 (T4 round 4 item 4): no cairn-road number is trusted before LN89's example passes. |
| LN91 | taken | As LN87. |
| LN92 | taken | Its five changes, wherever the document said otherwise. |
| LN93 | not mine | T5's play rounds; 19 routes the step fewer, Light the Room and promise 34 to it. |
| LN94 | taken in part | The document's part: 2.11 (the first move marked on the opening turn), promise 27's cell, 17.2 (`scalesSaid`), 18 and the head. Its code is the pack unit's (`content/index.ts`), the course unit's (`course.test.ts`) and the contract's (`plan.ts`, the integrator's). |

## Done

- Read the brief, `worker.md`, the architect's report, late notes LN1 to LN94, the T3 round 6 referee's findings, T4
  round 3's docs report, and the contract files.
- Wrote LN92's five changes, the referee's finding 9, LN94's document part, and the document as built.
- Checked the tables, the line lengths, the gate, and each as-built claim against the tree as it stood.

## Open

None of my own.

## Left

- The as-built lines for parts still landing (work.test's promise 5, 12, 25, 28, 29, 32 and 33 examples and breaks;
  first-minute.test's promise 25; course.test's promise 28, 29, 30 and 33 through the engine; value.test's examples;
  runs.test) are written from the architect's plan. The integrator reads them against the joined tree.
- `engine.promise-examples` fails at my last run (promise 30 and one more): the units `course` and `work` name them.
- LN94's code parts are the pack unit's, the course unit's and the integrator's.
- T5 measures what the document leaves open (19, from T4 round 4): Temper's step fewer, Light the Room's worth, and
  promise 34. The referee's finding 8, the nearly blank cairn seed, is given to no stage.
