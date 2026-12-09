# T3 r2 p0 revise: notes

Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay (clean at start, head ba18543e).
Late notes read at start: LN1..LN20 (20 rows).

## Owed (LN20), each measured
1. First minute: starter has a right-changing card + a standing thing; Fell budget-turn share < 8% (was 16.5%, bare starter 18.9%).
2. Row grows: 4,5,6 vs 4,4,5; props in a fight.
3. Spike's bill: rings carried to act's count first; health lost to woken vs lift, arms + act in order.
4. Dig payoff: forge in act in order; share a strong player digs/refuses.
5. Light on the Fell: dark costs something a light answers; searching player lays light in a real share.
6. Referee findings 4-7 (open rules; probes comparator/unit; noise check/tuning/rules; colliding words; whetstone -> hone).
7. Ladder's last step a jump, steeper in ratio.
8. Three limits: job + number for A3; look for a cost instead.
+ Section 6: the eight contract gaps written for X4's builder, smallest signature.
+ 'the other way' paragraph on Dusk.

## Log
- Read: brief, worker.md, late-notes (LN1..LN20), r1 synthesis report + referee report + referee notes (probe scripts), verdict T3.json, asks.jsonl, the lane's synthesis.md (19 sections), sim.ts whole, design-generic A.2, DESIGN 5.5, story 5.3/6.1/13.
- Lane edits so far (uncommitted): docs/yard/delve/mechanic/synthesis/sim.ts (round-2 switches; `--r1` resets all and reproduces example-r1.txt byte for byte); copies results-r1.json, example-r1.txt (round 1's outputs kept beside).
- Sim switches added (CFG): top (ladder top 24), saltCourse/hallCourse (5/6), starter, fellDark (strike: unread foe's hits pass Guard), fellLight (shy: night thing in the dark loses next move when a set-down light first falls on it), wallKeeps (wall at 0 lies flat, keeps block), ringCarry, lodeNoise (ore), lodeOre, forge/forgeCost, hold/holdAt, actStep (12), leafR2 (convex block price; face-cover price), resize/wideFoeHp/wideFoeHit (Salt/Hall foes x1.25 hp, x1.2 hit on a course a block longer), setFirst (0), wallMend (1).
- New modes: first, light, lengths, props, bill, chain (forge + dig policies), limits, probe. Totals: plain (referee's count), lightLaid, propLaid, lenEnd, rungNoise, lostUnseen, shied.
- Probes (10 dev seeds, Fell), what moved the plain share:
  - r1 rules: starter 19.1% leaf / 20.3% search (referee: 18.9); decks 17.2/18.4 (referee 16.5).
  - lamp for a Brace alone: 13.6/18.1. + strike: 12.5/17. A Hone instead: 12-16. Not enough.
  - two walls + one Brace + lamp: 1.8/2.7 starter, 6.9/6.2 decks, but fights double in length (tor 14 turns): turtle. Rejected.
  - wall mends 2M: stalls (13.8 turns a fight). Rejected.
  - walls keep their block (flat at 0, mend at next Work) + starter A (2 picks, mattock, chisel, swing, grain, 2 braces, wall, lamp): 4.0/8.6 starter, 3.2/5.4 decks; fight length as r1 (5 turns). But Mason (3 walls) built its course shut (lost 6-12 of 42): the leaf priced every held block alike. Fixed in the leaf (k-th held block dearer; a thing on the face covers the seam).
  - plain turns in r1-like starter came mostly from single-foe fights after the wall broke, lamp dead in hand.
- Light: strike alone moved the lamp's share from 3-7% to 9-17% of several-foe fights; shy to 20-30%.
- With Salt 5 and Hall 6 blocks at draft-1's foes every deck won every fight: resized foes as r1 did for the Fell.
- Late notes re-read at this append: LN1..LN20, 20 rows, unchanged.
- DECIDED (sim defaults; `--r1` gives round 1's rules and reproduces example-r1.txt and results-r1.json's starter rows exactly):
  - Starter: 2 Picks, Mattock, Chisel, Swing Through, Read the Grain, 2 Braces, Drystone Wall, Lampstone.
  - A wall at no health lies flat, KEEPS its block, mends at the next Work (wallKeeps). Tried and not taken: a flat wall's block may be laid over (wallOpen): then the referee's count leaned on flat walls (strict count 22-31%).
  - First hand holds up to two of the deck's built things (setFirst 2): without it a never-dig player's plain share is 11-14%; with it 0-4%.
  - The Fell's dark: unread + its hits pass Guard, not walls (strike). The Fell's light: a night thing in the dark loses its next move when a set-down light first falls on it (shy), arrivals too.
  - Ladder top 24 (12 to 24, x2.0, the steepest step); dig table 1,2,3,4,7.
  - Course 4,5,6; Salt/Hall foes x1.25 hp, x1.2 hit on the longer course (as r1 did for the Fell).
  - Rings carried to the act's count; act step 12; Struck Lode: a ring like any spike's + its ore heard as ore.
  - Forge in the act in order: a plain seam's ore = one tier on one card.
  - Mason's Fell deck: one wall fewer, a second Topple (walls hold their block; with 3 walls it cleared 50% of Fell acts, with 2 walls + 2 Topples 67-83%).
- Readings at 12-25 seeds before the final run:
  - First minute (25 seeds, leaf = the referee's player): r1 18.9% starter / 16.3% decks; r2 about 2-3% both; never-dig player 0-4%.
  - Light: laid in ~20% of the starter's several-foe fights (three wolves 40-50%); control (same deck, lamp never laid): laying pays for a never-dig player (2.9 v 3.4 health, 3 wolves) and costs the greedy digger (14.8 v 8.0). Marginal: report as open.
  - Dig with forge (12 seeds): Fell never 85%, ore@1 83% (30% of seam ore), @2 71% (47%), @4 38% (79%). Salt never 79%, @4 85%. Hall never 50%, @2 60%.
  - Carry: Salt act cleared 12.5% with no card forged before, 27/38/56% with 2/4/6, 81% with all. Hall 8% to 54%.
- Final run launched (8 processes, each one slot of the worker lock) to scratch final/*.json; sim.ts frozen at launch (copy in scratch final/sim-at-launch.ts).
- Chassis read for section 6.4: engine/damage.ts dealHit (Block at rule 72), actions.ts endTurn {spend, optionalFirst}, state.ts CardInstance.upgraded, engine/waves.ts checkCleared (rule 180), hideIntents read at observe.ts:824, plan.ts:170, public-sample.ts:61, forecast.ts:161; turn.ts draw = tuning.draw + drawPerTurn statics; Hesitate is the one replacement intent (ops.ts changeIntent).
- Late notes re-read at this append: LN1..LN21, 21 rows. NEW: LN21 (owner, placed T8): continue until both games are finished; no stop waits for him; choices that waited on him (the mechanic among them) are the maintainer's, reported and reversible; every stop page names the alternative and how to overrule. For me: stop for nothing; the document keeps 'the other way' (Dusk) with how to overrule.
- TWO DEFECTS FOUND IN ROUND 1'S SIMULATION (the throwaway's own; both fixed under round-2 switches, `--r1` still reproduces round 1):
  1. The leaf priced what stands over the turns left AFTER the Work, so a row that hit harder shortened the horizon and lowered every standing thing's worth: with a spike up it held damage back (seen in a trace: one Pick laid with a block free). Fixed (leafR2: horizon from before the Work). Round 1's spike growth was inflated by it: r1 rules under the fixed leaf read 3.3-5.2 on the starter where results-r1.json has 4.1-6.3 (8 seeds; the 40-seed run is `spikesr1leaf`).
  2. The cap of eight blocks was in the document and not in the sim: a course reached nine (Swing Through, Swing Through, Set a Prop). Fixed (CFG.cap 8; R1 preset leaves it off).
- Final batch relaunched a third time (after the leaf fix, after the cap). 9 jobs to scratch final/: first+starter, chain, bill (5 ring settings, each arm with a silent-spike control), light+props+limits, lengths, carry+kit+silent, spikes dev+confirm, spikesr1leaf (r1 rules, r2 leaf), table.
- Small-sample readings (6-12 seeds) to check against the final run:
  - Bill: one noise a Work carried: level at the act's boss about a level higher with a spike; spikes still clear more acts. As loud as its number (carried or not): Mason, Lamplight, Lode clear fewer or none: the trap. Added "two a Work, carried" to bracket.
  - Limits: Struck Lode without its limit gives ~60 ore a fight against 17 with it (a seam is 6-8).
  - Props: laid in 85-100% of fights with one; the Hall at 6 blocks sits at the cap of eight in ~57% of fights (a doubled prop). A prop on the Fell: starter 91% -> 100%, health lost 17 -> 6.5.
  - Lengths (no cap yet): 4,5,6 v 4,4,5: order worth health Salt 58 -> 73%, Hall 87 -> 89%; beam within 5 health of best 88 -> 83% of turns.
  - First minute (final, 25 seeds, Fell only so the cap does not touch it): referee's count 18.9 -> 1.4% (starter, leaf), 16.3 -> 2.8% (decks); search 21.7 -> 2.7, 17.1 -> 3.0. Stricter count (a flat wall not counted as standing): 30/28% leaf, 37/31% search: walls on the Fell lie flat most turns. Report both.
- Doc so far rewritten in the lane: sections 2.1, 2.5, 2.7-2.12, 3, 4.1-4.2 (parts), 5, 6 (6.2 with check/tuning/rules; 6.4 as eight signatures), 16, 17, and a new section "The other way: Dusk". Story doc: whetstone -> hone in three places. Sim card names: Dazzle, Burst the Vein.
- Still to write once numbers land: header, On one page, What round 2 changed, 7, 8 (+8.1 limits kept), 9 (example), 10, 11, 12, 13, 15 note, 18, 19; results-r2.json; example.txt; asks; report.
- Late notes re-read at this append: LN1..LN21, 21 rows, unchanged since LN21.
- Run 4 (20 seeds) read, then one more rule changed and the batch relaunched (run 5). What run 4 said:
  - BILL (act in order, 20 seeds an arm; each spike deck v a Pick in its place v the same deck with a silent spike). One noise a Work carried: the ring costs 0-3.4 health an act to arrivals over a silent spike, raises the level at the act's boss by about one, and no deck clears fewer acts than with a silent spike (within 5 points). Two a Work carried: Mason's Hall acts 45% v 95% silent, Lamplight 15% v 45%: past the edge. As loud as its number: Mason and Lamplight lose most acts. So "one a Work, carried" is the loudest of five settings that is not a trap.
  - STRUCK LODE at "a ring + its ore heard" (two a Work) was still a trap: its deck cleared 25% of Salt acts v 40% with a Pick, and 80% when only its ore was heard (the silent-ring control). DECIDED: Struck Lode's ring is its ore falling: one noise a Work, heard as ore (a Muffle quiets it). Run 5 measures it.
  - DIG with the forge (80 acts a cell): Fell never 86%, ore@1 83% (29% of seam ore, 1.6 tiers), @2 79% (44%, 2.7 tiers), @4 41% (76%), @8 31%. Salt never 78%, @1 83%, @2/@4 80%, @8 66%. Hall never 54%, @4 58%, @8 46%. No forge, @4: Fell 12.5%.
  - CARRY: Salt act cleared 9% with no card forged before, 15/22/40% with 2/4/6, 80% with every card. Hall 4/17/20/39/58%. Fell clears x Salt clears at the tiers each policy forged: never 0.08, @1 0.11, @2 0.14, @4 0.11, @8 0.11: the middle wins: about 44% of the Fell's ore, digging in 56% of its fights.
  - LENGTHS 4,5,6 v 4,4,5 (search): order worth 5 health v the worst order: Salt 58 -> 73%, Hall 87 -> 89%; v a random order 48 -> 66%, 82 -> 86%; beam of 10 within 5 health of the best in 88 -> 84% of turns; 97.0% won both. The Hall at six ends at the cap of eight in 55% of fights (a doubled prop); the cap cut no block.
  - LIGHT (40 seeds, search): laid in 16% of the starter's several-foe fights (three wolves 42%, two wolves 5%, two Noonmen 0%); decks 22-32%. The dark costs 5.5 health a several-foe fight (9.8 v 4.3 lit for nothing). Control, the lamp never laid: 7.3. So for the sim's digger laying the light LOSES health (three wolves 16.8 v 9.4): it builds wall and light in one turn and fights on two blocks. For a never-dig player (24 seeds) about even (3.1 v 3.5). Pricing none of the dark ahead in the leaf changes the share (8%), not this. OPEN: laid in a real share, not shown to pay. `lightnodig` in run 5 gives the never-dig control at 40 seeds.
  - PROPS: laid in 88-99% of fights; Fell starter + a prop 100% won v 88% with a Pick, health lost 6 v 19: a prop on the Fell breaks it; no prop in the Fell's pool.
  - TABLE: random 44.8, greedy 77.3, beam 91.3, leaf 94.5, search 96.9 (r1 57.6/81.9/93.9/96.7/98.2). The Fell: search 95.2% (r1 100%), its boss 70%.
- first.json and light.json are kept from run 4 (Fell only; no switch added since touches the Fell's starter or decks); spikesr1leaf.json kept (r1 rules, r2 leaf).
- Late notes re-read at this append: LN1..LN22, 22 rows. NEW: LN22 (maintainer, placed G3): the image tool's plan ends 2026-12-12; G1 and G3 paint ahead. Not mine: this stage paints nothing.
- Run 5 (final) read. Struck Lode's ring as its ore: its deck clears 80% of the Salt's acts (25% by its number, 0% at two a Work, 40% with a Pick). Chain with it: Salt never 92.5%, ore@2 and hold-4 97.5%, @8 77.5%; Hall never 55%, hold-4 61.3%, @8 47.5%. Carry: Salt 8.8/15/26.3/57.5/93.8%. Two-act product: never 0.08; diggers 0.11-0.16; best = ore at 8 less as health falls (89% of the Fell's ore); 44%-94% inside 0.03. So on the Fell nearly every ore is worth taking at this price: reported as such, with F10.
- Table: random 48.1, greedy 79.1, beam 92.4, leaf 95.2, search 97.3% (r1 57.6/81.9/93.9/96.7/98.2). The Fell 95.2% for search, its boss 70%.
- Spike arms (search, dev/confirm): starter alone 58.8/56.3% won, growth 0.85; + spike 100%, growth 2.91-4.25.
- Lengths with the cap held: 97.0% v 97.5%; Salt order 58.9 -> 74.1%; beam 88.1 -> 83.9%; Hall at the cap in 54.6% of fights; the cap cut a block in at most 0.2% of a player's Hall fights.
- Limits: Struck Lode without its limit 65 ore a fight v 17, and wins 91.3% v 87.5%: the noise does not price it; limit kept.
- Wrote: results-r2.json (merged, each run under its key with its command); example.txt (seed 7); results.json renamed results-r1.json; sim.ts `--selfcheck` (holds; fails with leafR2=false; fails with cap=99); sim header. After the header and self-check edit, `--mode kit:12` reproduces results-r2.json's kit exactly and both examples reproduce.
- Document assembled: intro, On one page, What round 2 changed, The other way: Dusk, 2, 3, 4, 5, 6 (6.4 eight signatures), 7, 8 + 8.1 (limits), 9 (example), 10, 11, 12, 13.1-13.11 (tables generated from the result files by scripts in my scratchpad), 14/15 notes, 16 (23 promises, 16 breaks, 10 forks), 17, 18, 19.
- Asks appended: T3-contract-r2 (harness), T3-course-screen-r2 (graphics).
- Report written: results/T3/r2/p0/revise.md.
- Late notes re-read before finishing: LN1..LN22, 22 rows, unchanged since LN22.
- DONE.
