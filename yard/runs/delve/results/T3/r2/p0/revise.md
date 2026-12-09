# T3 r2 p0 revise: the course, revised

Round 1's mechanic stands as the base (LN20): the course. This round changes what the stage's verdict, the referee's
findings and LN20 name, measures each change in the simulation, and reports each number beside the last round's.

Everything is in the gameplay lane (`yard-trunk-lanes/gameplay`) and is not committed:

- `docs/yard/delve/mechanic/synthesis.md`: the mechanic, revised. Section numbers below are its. It opens with a
  table, "What round 2 changed", one row for each thing LN20 asked.
- `docs/yard/delve/mechanic/synthesis/sim.ts`: the simulation, with round 2's rules behind switches. `--r1` plays
  round 1's rules and prints round 1's example byte for byte.
- `docs/yard/delve/mechanic/synthesis/results-r2.json` and `example.txt`: round 2's outputs. `results-r1.json` and
  `example-r1.txt` are round 1's, kept beside them (`results.json` was renamed to `results-r1.json`).
- `docs/yard/delve/story/synthesis.md`: "a whetstone" is "a hone" in three places.

In the run folder: two lines appended to `asks.jsonl`, my notes, this report.

## The gate, part by part

No check is registered, so this is for the session's judgment by hand, against the gate's words in
`yard/harness/graph.ts`.

| Part of the gate | What was done this round | Where |
|---|---|---|
| The module's contract fits (DESIGN 6.1) | **Not yet: X4 is not built.** What this round owes it is done: each of the eight gaps is written with what the chassis does today, the smallest signature, what another game would use it for, and its example. `noise` now has its `check`, `tuning` and `rules`. Round 2's three new rules fit inside three of the eight; there is no ninth. | 6.1, 6.2, 6.4; ask `T3-contract-r2` |
| The count of growth systems (L9) | Five, as in round 1. The course's length now grows at each seam (four, five, six), measured. The ladder's last step is a jump. The forge is played. | 7; 13.4, 13.6 |
| The risk module writes none of the defining module's state (L62) | Unchanged by structure. Two new rules cross the pair and neither is a write by `noise` to `course`: a light makes an arrival shy (`course` acts on a foe through the chassis), and the noise reads a spike's ring (one more public event). | 6.3 |

## What LN20 asked, what changed, and the numbers beside round 1's

Each is measured in `results-r2.json`. The player is round 1's unless said: the leaf player is the referee's, the
searching player rolls the leaf's best five out.

| LN20 | What changed | Round 1 | Round 2 |
|---|---|---|---|
| (1) The first minute | The starter's third Brace is a Lampstone. A wall knocked flat keeps its block and stands again. A fight's first hand holds two built things. | The referee's count, his player: the starter 18.9%, the Fell's four decks 16.3% (his 12 seeds: 16.5%) | **1.4% and 2.8%.** Searching player: 2.7% and 3.0%. A player who never digs: 0.0% and 5.5%. First turns that build: 52% then 87% |
| (2) The row grows | Four, five, six blocks by place. The Fell holds no prop. | Four, four, five | The searching player wins 97.5% against 97.0%. Order worth 5 health in the Salt: 74.1% of turns against 58.9%. The beam finds a row within 5 health of the best in 83.9% of turns against 88.1% |
| (3) A spike's own bill | The ring goes on to the act's count. Struck Lode's ring is its ore: one noise a Work. No spike's upside changed. | Over an act the ring woke -1.0 to +1.1 health more than a silent spike, and the act's boss was fought at the same noise level. Struck Lode's deck cleared 25% of the Salt's acts, 40% with a Pick in its place | +0.0 to +3.4 health an act, and the act's boss about a noise level higher (2.15 to 3.75 against 1.43 to 2.75). No deck does worse with its spike than without. At two noise a Work two decks lose acts. Struck Lode's deck clears 80% |
| (4) The dig's payoff | The forge is played in the act in order: a plain seam's ore for a tier. A dig takes a plain seam in two fires. The act's count steps every twelve noise. | No forge: a digger cleared 42.5% of Fell acts against 100% never digging | The Fell's digger: 12.5% with no forge, 41.3% with it, 86.3% never digging. A deck that reaches the Salt with nothing forged clears 8.8% of its acts, with every card forged 93.8%. Across the two acts every digging player beats the one that never digs (0.11 to 0.16 against 0.08) |
| (5) Light on the Fell | A hit out of the Fell's dark passes Guard. A night thing in the dark shies from a light set down. | The dark cost 1.0 to 1.5 health a fight; a light laid in 0 of 175 fights | The dark costs the starter 5.5 health a several-foe fight. A light is laid in 15.8% of them (42.5% against three wolves; 21.7% to 31.7% with the Fell's decks) |
| (6) Findings 4 to 7 | Three open rules written and promised. The probes carry their comparator and unit, with a fairer reading beside each. `noise` has `check`, `tuning`, `rules`. Glare is Dazzle, Ring the Vein is Burst the Vein, Hungry is Ravenous; the story says "a hone". | Order against the worst order: 56.7%, 60.2%, 83.8% by place | Against the worst order 47.3%, 74.3%, 89.8%; against an order taken at random 31.6%, 66.1%, 86.8% |
| (7) The ladder | Roots-metal is 24. | The last step 1.67 times, as the first | 2 times; every step before it is 1.5 to 1.67 |
| (8) The three limits | Each kept with its job, its number, the cost looked for in its place, and what the simulation says. | Stated as readings | The cap of eight: 54.6% of the Hall's fights end at it. Struck Lode's one ore a Work: without it 65 ore a fight against 17. One arrival a Work limits the bill, not the player |

**The share LN20 (4) asks for.** The best of seven players takes 89% of the Fell's seam ore and digs in 93% of its
fights, and leaves ore when her health is low. Players that take from 44% to 94% are inside the noise of it (80 acts a
cell). In the Salt the best takes 66% and in the Hall 61%. In no act is the best player the one that takes none; on
the Fell the one that takes nearly all is not clearly worse.

**Dusk** has its paragraph under "The other way", with the six things a round on it would owe.

## Two defects found in round 1's simulation

Both were in the throwaway simulation, not in the game or the harness. Both moved numbers.

1. **The leaf held damage back while a spike stood.** It priced what stands over the turns left after the Work, so a
   row that hit harder lowered the worth of everything standing. A trace showed one Pick laid with a block free.
   Round 1's spike growth read high because of it: on the starter it reported 4.1 to 6.3, and round 1's own rules
   under the mended leaf read 2.85 to 5.19. Round 2 reads 2.91 to 4.25.
2. **The cap of eight blocks was in the document and not in the simulation.** A course reached nine.

`sim.ts --selfcheck` holds both and fails with either fix switched off.

## What the simulation shows that is not good news

- **A light on the Fell is laid, and is not shown to pay.** Against the same deck with the Lampstone never laid,
  laying it is about even for a player who does not dig (3.0 against 3.4 health against three wolves) and worse for
  the simulation's digger (16.8 against 9.4). That player builds a wall and a light in one turn and fights on two
  blocks. So LN20 (5) is met on its words (the dark costs, a light is laid in a real share) and the light's worth is
  open.
- **By a stricter count the first minute is not fixed.** The referee's count reads what is built on the course. On
  the Fell a slate wall lies flat at the start of most turns and stands again at that Work. Counting a flat wall as
  not standing, the share is 30.4% for the starter and 28.3% for the decks. Both counts are in the results.
- **A spike's bill is still small.** Carried, it is a noise level at the act's boss and a few health. Twice as loud
  is a trap for Mason and Lamplight. The noise has little room between the two.
- **The Fell got harder for a player who digs.** The starter wins 89.1% of its Fell fights and loses 18.8 health a
  fight, where round 1's won all and lost 8.3. A player who never digs still wins all.
- **A prop has no cost.** It is laid in nine fights of ten, and a prop on the Fell takes the starter from 88.1% of
  fights won to 100%.
- **The Lode deck is weak in the Hall**: 5% of acts with its spike or without.

## The stage's rows and lines

| Row | How it is held |
|---|---|
| `L13-story` | Unchanged: built on the story's synthesis. The story's "whetstone" is now "hone". |
| `L13-style` | Unchanged. The course is now up to eight blocks and ten cards in the Hall: ask `T3-course-screen-r2`. |
| `L17` | One defining mechanic, `course`. The pack is still the scaffold's. |
| `L5`, `L80` | No reference number is used as a line. Section 10 gives reasons. |
| `L133` | The snowball stays. No spike gained a top. Walls that keep their block and a forge that pays add to it. |
| `L139` | Not mine: the session's choice of models. |
| `P1` | Every spike keeps its upside. Its cost is a block and a ring carried to the act's count, measured against a silent spike (13.3). It is still the smaller half, said in section 19. |
| `P7` | No defect in the game's or the harness's code. Two in the simulation, each with a check that fails without its fix: `sim.ts --selfcheck`. |
| `P17` | This report ends with what was done and what is open. |
| `LN4` | Each verb is in the story, the mechanic and the screen (section 5). Dig and craft are now simulated together: the forge. |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN22, 22 rows. LN21 and LN22 came while I worked.

| Row | | How |
|---|---|---|
| LN1 | taken | Three acts: the course's length, the seam, the dark and the forge's metal are set by place. |
| LN2 | taken | The first minute measured by the referee's count: 18.9% to 1.4% (13.2). |
| LN3 | taken | No block asks for a kind; the forge's price is a count of ore, not a list. |
| LN4 | taken | Section 5, with dig and craft measured together. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. I read its "Belongs to one game" list for round 2's new words and repeated no reading. |
| LN7 | taken | Dazzle, Burst the Vein, Ravenous, shy, the first hand: searched in the list, none on it. The story says "hone". |
| LN8 | not mine | T2's story. Its run layer is kept. |
| LN9 | not mine | T6's look. |
| LN10 | taken | The bench's row now grows over the run, and a built thing stays in its slot for the fight, a wall too. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No identifier carries the title or the hook. |
| LN13 | not mine | The shape of a story draft. |
| LN14 | taken | Its (5): light is spent on the Fell now, measured (13.5). Its (4): what a making costs has a draft price, played. |
| LN15 | not mine | The shape of a style draft. |
| LN16 | taken | Its (1) and (4): the course is a row of blocks; the screen is an ask. |
| LN17 | taken | The contract's gaps are written for X4 and asked of the harness, not worked round. Every job held one slot of the worker lock. |
| LN18 | not mine | T6's third round. |
| LN19 | taken | Fits the run layer and the kit, both measured again (13.4, 13.8). The same fights for five drafts are still missing. |
| LN20 | taken | Its eight points and the contract's eight, each in the table above. |
| LN21 | taken | I stopped for nothing. "The other way" names the alternative and how to overrule; section 18 says how to undo each choice. |
| LN22 | not mine | Painting ahead is G1's and G3's. |

## Asks filed

| Id | To | What |
|---|---|---|
| `T3-contract-r2` | harness | Where the eight gaps are now written with signatures, and which three grew. `T3-contract` stays the ask to close. |
| `T3-course-screen-r2` | graphics | What round 2 adds to the screen: up to eight blocks and ten cards in the Hall, a flat wall, the dark's stamp, a night thing that shies, the first hand. |

No ask is addressed to the gameplay lane.

## Decided in my seat

Each can be undone. Section 18 of the document has them with their evidence and the switch that reverses each.

| Choice | The alternative | How to overrule |
|---|---|---|
| A wall at no health lies flat and keeps its block | It leaves the course (round 1); its block may be laid over | Fork F9; `--set wallKeeps=false` |
| A fight's first hand holds up to two built things | None; one; all | Fork F7; `--set setFirst=0` |
| On the Fell an unlit foe's hits pass Guard, and a night thing shies from a light | Unread intents only (round 1) | Fork F8 |
| Struck Lode's ring is its ore, one noise a Work | Its number (round 1); a ring and its ore both heard, which was still a trap | `--set lodeNoise=count` |
| One noise a Work, carried, and no louder | Two a Work; a shorter step for rings | Fork F1 |
| The forge's draft price is a plain seam's ore for a tier; the act's step is twelve noise | Any other; A3 and A4 set both | Fork F10 |
| The dig column is 1, 2, 3, 4, 7 | Round 1's 1, 1, 2, 3, 5. Not measured apart from the rest | A3 sets it |
| The Salt's and the Hall's foes are resized for the longer course | Leave them: every deck then won every fight | `--set resize=false` |
| The Fell's mason holds one wall fewer and a second Topple | Round 1's deck, which cleared half its acts under the new wall | A3 writes the decks |
| The referee's count is the measure; the stricter count is reported beside it | Take the stricter one | Read 13.2's bullet on it as the result |
| The simulation's leaf was mended and its cap held | Leave round 1's | `--set leafR2=false;cap=99` |

## Done

- Read the brief, the late notes, round 1's report, its referee's report and notes, the verdict, the document whole
  and the simulation whole.
- Changed the rules LN20 names and wrote them into sections 2, 3, 4, 5, 7 and 8.
- Wrote section 6.4 as eight signatures against the chassis's code, and 6.2's three missing rows.
- Extended the simulation: the forge in an act in order, seven dig policies, a spike's bill against a silent spike
  under five ring settings, the first-minute count step by step, light with a never-laid control, two course
  lengths, props, the limits, the carried forge.
- Ran it under the worker lock and wrote every table of section 13 from its output.
- Found and mended two defects in round 1's simulation, with a self-check.
- Rewrote the promises (twenty-three), the deliberate breaks (sixteen) and the forks (ten).
- Kept one paragraph on Dusk with what a round on it would owe.
- Filed two asks.

## Open, worst first

1. **The contract is not built** (X4; `T3-contract`). The gate's first part is not met as worded.
2. **A light on the Fell is not shown to pay** (13.5; fork F8).
3. **By the stricter count the Fell's walls lie flat** (13.2).
4. **A spike's bill is still the smaller half** (13.3; P1).
5. **The Salt asks for more than the Fell's forge gives, and the Lode deck is weak in the Hall** (13.4).
6. **The decks are past the foes in the Salt and the Hall**: the searching player wins 97.3% overall.
7. **A prop has no cost** (13.6).
8. **No run puts the five drafts, or the course and Dusk, on the same fights** (LN19).
9. **The screen is not drawn** with the course on it.
10. **`plan.ts` has no agreed path** (`T3-plan-path`).

## Not done

- No `plan.ts`: section 17 holds its content for T4.
- No composed screen, and no picture.
- The five drafts' simulations were not rerun.
- No deck is carried across a seam: 13.4 joins two acts by arithmetic.
- Rewards, keepsakes, the house and the run layer are not simulated.
- The confirm pool was used for the spike arms only.
- The Fell on three blocks against four was not run again; round 1's reading stands.
- The lane's whole loop (`pnpm game --game delve`) was not run: I changed documents and a throwaway simulation, no
  code of the game or the harness.
- Nothing was committed.
