# T5 r2 p0: looker-rules

Stage T5 (probes) of `delve`, round 2. My lens is the rules and the owner's rows: does the game do what they say? I
read the rules in `docs/yard/delve/mechanic/synthesis.md`, the plan's promises (`bible/plan.ts`), the course and noise
modules, the pack, the fork runner and its measures. I played seed 7 in the text game and ran the reference player
through a run. I measured fork fell-turn on the lane's tree. I changed no code.

The lane is `yard-trunk-lanes/gameplay` at `b53f57e11`, clean. Paths below are from its `yard/` folder.

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** True on the lane. All nine forks in `games/delve/bible/forks.json`
  keep T4's `measure` and `direction`. But fell-turn's runner does not count what its measure says (F1 below): part (b)
  reads 17.5% where its own words give 22.9%.
- **At most two forks stay open.** True. One is open: `spike-bill`, as the variant `ring-and-a-half`
  (`games/delve/variants/ring-and-a-half.ts`). LN27 says a closed fork reopens if this round's change moves it past the
  job's interval. That can only be read after the fixer's change.

## The baseline for this round's work (LN27 (1))

I ran fell-turn's own population, the arm as decided, on dev seeds 0 to 20 under the worker lock: 700 fights, 4,261
turns. I used a scratch copy of `games/delve/players/record.ts` with one added field, so I could count (b) both ways.
Everything else is the runner's own code. The copy reproduces the triage's numbers exactly.

| Count | All Fell fights | Fight 1, Wolves at the Fold | Fight 1, the starter deck |
|---|---|---|---|
| (a) order beats a random order by 5 health | 17.9% | 24.2% | 17.0% |
| (b) as the runner counts it | 17.5% | 5.8% | 4.5% |
| (b) by the measure's words | **22.9%** | **15.3%** | **9.1%** |
| Fights won | 97.9% | 100% | 100% |
| Health lost a fight | 15.7 | | 1.9 |

The plan's lines are (a) at least 44.8% and (b) under 8%. No count meets them. As the runner counts it, fight 1 looks
like it meets (b). By the measure's words, it does not.

## Findings

| # | Worst | Finding | Where | How to see it again |
|---|---|---|---|---|
| F1 | 4 | Fork fell-turn's (b) counts a Lampstone that stands beside the course as "standing on the course". The measure says "nothing standing on the course". Promise 5 says that on the Fell a Lampstone "stands beside the course". The T3 simulation counts only things in blocks (`sim.ts` 963 to 970). In 9.7% of the Fell's turns, the beside Lampstone is the only thing standing. Fixed, (b) rises from 17.5% to 22.9%, and on fight 1 from 5.8% to 15.3%. A test pins the wrong count: `forks.test.ts` line 61, "a thing beside the course are". Fixing this makes (b) harder, so it does not move the line, which LN27 forbids. | `games/delve/players/record.ts` `courseFacts` (`standing: c.built.some((b) => !b.flat)`); `games/delve/test/forks.test.ts` 52 to 61 | `courseFacts` on a course whose only built thing is a Lampstone at `at: -1` should give `standing: false`. Today it gives true. Then re-run fell-turn: the table above. |
| F2 | 4 | The Fell's first minute is still unmet (LN27 (1)). See the baseline above. The rules explain much of it. The foes act only after the whole Work (2.8), so no foe hit lands between two cards of a row. Wren's hits strike the front foe. Only three of the starter's ten cards change a neighbour (Chisel, Swing Through, Read the Grain), and the face is the one block that reads its place. A Brace, a Pick or a wall fires the same in any block. Fight 1 costs the starter 1.9 of 70 health. | `games/delve/mechanics/course/kinds.ts` `STARTER`; `games/delve/content/fights.ts` fight 1 | The table above, with the runner and 20 dev seeds. |
| F3 | 3 | No screen can show what each block fires, or at which tier. Rule 2.3 says each block shows this before Work, and that "what is shown is what happens". Promise 3 says "the forecast says so". Section 6.1 says the text game's lines are "one a block". The Work reports each fire through `port.fired`, but the real port ignores it (`fired: () => {}`). Core's `endTurnPlan` collects only `mech` events, and no `mech` event carries a block or a tier. The text game never names a tier, before or after Work. Ask T3-course-screen tells T7 to draw "a laid card on its block showing what it will fire and at which tier", from a source that does not exist. The promise 3 test passes only on a fake port (`work.test.ts` 72 to 88), so it never exercises the real one. | `games/delve/mechanics/course/port.ts` line 35; `course/words.ts` `courseLines`; core `plan.ts` `endTurnPlan` | Play seed 7 and lay "Work: Read the Grain+ #6 on 1, Swing Through+ #5 on 3, Pick+ #2 on 4" on turn 2. No line says the Pick fired at bluesilver, or that it fired twice. A test on the real engine: after "Read the Grain on 1, Pick on 2", the narration or the row's forecast names block 2's Pick at bluesilver. |
| F4 | 2 | The closed forks are not written back where later stages read the rules. `synthesis.md` still states the arms the forks closed against. It says a wall knocked flat keeps its block (lines 27, 101, 129 to 130, 260, 298, 348; 16.2 row 18). It says hits strike walls before Guard (163, 260, 378; 16.2 row 6). It says a Lampstone keeps its block (21, 127, 348; 16.2 row 5). It prices the forge at one plain seam (16.2 row 23). A1 writes `rules.json` from these rules. Ask T3-course-screen-r2, which LN31 gives to T7, still asks for "a drystone wall at no health lies flat in its block and stands again" (two drawn states). It does not ask for the Lampstone beside the course on the Fell, or for Guard before walls. | `docs/yard/delve/mechanic/synthesis.md`; `run/asks.jsonl` T3-course-screen-r2 | Compare `synthesis.md` 16.2 with `bible/plan.ts` `PROMISES` 5, 6, 18 and 23. A test that holds 16.2's promise rows to `PROMISES` would catch it. |
| F5 | 2 | Words a player reads either contradict the rule or tell only half of it. (1) A drystone wall that leaves is narrated as "A wall lies flat." (`course/words.ts` `tell`, `flat`), but it goes to the discard pile. (2) Under guard-first the chassis says "2 taken before Block, 6 into Block". In fact the wall took the 2 *after* Guard (rule course.guard-first). (3) The Fell's dark line says only "their intents are unread". It never says that their hits pass your Guard (`course/words.ts` `DARK.fell`). Seed 7: with 4 Guard left, "Starving Wolf: you take 8." comes with no reason given. (4) Rule `noise.bill` says an arrival "shows its intent at once". Rule 2.10 says it does unless the place's dark hides it. On the Fell an arrival comes in unread. | `course/words.ts`; core text for `taken`; `noise/index.ts` `RULES` | Play seed 7: turn 1 "Work: Lampstone+ #10 on 1, Drystone Wall+ #9 on 2, Brace+ #8 on 3, Chisel+ #4 on 4", then turn 2 as in F3. Both lines show. |
| F6 | 1 | A test named for promise 18 checks the arm the fork closed against. `work.test.ts` 325 ("a flat wall keeps its block") sets a drystone wall flat by hand, a state the rule no longer makes. The course test checks the real promise. This test should use the Fold, which is a spike and a wall, or be renamed. | `games/delve/test/work.test.ts` 189 to 211, 325 | Read the test: `wall.flat = true` on a `wall` kind. |
| F7 | 1 | A lead's text repeats its title on the board: "The Ice Cave (elite): The Ice Cave" (LN27 (2)). | `games/delve/content/acts.ts` `leadOf` (`text: f.name`) | Run the reference player on seed 7 to day 2. |

What holds, checked in play or code: the row fires left to right. Width is the only cost. A tier gained lasts the Work,
stacks and has no top. The face digs up to the ore left. A Lampstone on the Fell moves beside the course and still
lights. Guard meets a hit before the walls do. An unlit hit from behind the front passes Guard but not walls. A
drystone wall at no health leaves its block. An arrival comes in a turn or two after its tell and sits out that turn.
On the Fell it shies from a standing light and hesitates on its next move. The forge offers only raises that change a
card's words, at 3, 4 or 6 ore. A spike's ring goes on the act's count. On Struck Lode a Muffle quiets the ring.

## What the rules hold the fix to (for this round's work)

- A card may read what lies to its left (Topple does). No card changes a card to its left (2.4; `course.check` refuses
  a word that points left).
- No block asks for a kind of card (LN3; `course.check` refuses `blocks`). A card that reads its own block's place is
  allowed.
- The foes act after the whole Work. An order between "a wall" and "a hit" inside one row cannot come from the foes'
  turn under the current rules. It has to come from cards that read the row or what fell earlier in it.
- Owner row L11, held by the edge to A1: a contested design choice gets competing drafts before the build. A new
  starter and new first foes are such a choice. Measure two or more drafts with the runner, after F1 is fixed, and
  keep the best.
- The owner tunes for a strong player on Hard and wants power that pops. Do not pick the safer draft for safety's sake.

## Done, and open

Done:
- Read the rules, the promises, both modules, the pack and the fork runner.
- Played seed 7 for six turns and ran the reference player through Act 1's first fights and the forge.
- Measured fell-turn on the lane's tree, 20 dev seeds, under the worker lock.
- Wrote seven findings, each with where it shows and how to see it again.

Open, worst first:
1. F1: what "standing on the course" means for (b). My reading is in `decisions`. The fixer takes it before measuring.
2. F2: the first minute is unmet. This round's work belongs to the fixer.
3. F3: there is no source for a block's forecast. T7 will need one.
4. F4 to F7, for the fixer.

Left, routed by LN27 (3) and not this round's: asks T4-won-fight, T4-mend-enemy, T4-tier-word and T5-contract-members
(harness unit X4c); T5-client-forge (T7); T5-wiki-hint (W1); the forks' numbers on the fixed tree and spike-bill's
run-in-order population (A2); O1, O3, O4, O5, O6 (A3, A6); O2 (A2); O7 (W1); the run layer of the game's own (A1). Not
checked by me: the Salt's and the Hall's rules in play, Hard, and whole runs.
