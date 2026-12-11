# T3 r5 p0 draft-2: three engines, each counting one kind of built thing

Stage T3 (mechanic) of `delve`, round 5, draft-2, written blind. The draft is
`docs/yard/delve/mechanic/draft-2.md` in the gameplay lane (`yard-trunk-lanes/gameplay`), uncommitted. It replaces
round 1's draft-2 (Dusk) at that path; Dusk is in git at `ba18543e0`.

**The one decision.** The course stands (LN48, LN50, LN71). Three cards grow, and each counts its own kind of thing
standing on the course with round 4's rising count (1, 3, 6, 10):

- **Drive Home** counts **Cairns**: M times the count, never under M.
- **Raise the Fold** counts **drystone walls**: every drystone wall mends 2M (the Fold's tier) more a point and strikes
  the front foe for it, a wall first standing strikes too, and Folds do not add up.
- **Temper** counts **itself and its Hones**: every edge to its right fires 2 tiers higher a point, and Tempers do not
  add up.

The spikes no longer add one at every Work. That one rule made them self-starting in the routes measure's long fights
and weak in real fights of 2 to 5 Works. Light the Room and Struck Lode stand as they are (LN71). The meadow's foes
are sized down (0.85 health and 1.0 hits; the Tor 0.8 and 1.1) so the bare starter still clears Act 1 (LN43).

**What it reaches and what it does not.** LN71 asks for four things:

| LN71 asks | Reached? | Number |
|---|---|---|
| A run is won without Drive Home | Yes | The mason's 13 drafted wins took 4% of their damage from it, 55% from walls and the Fold |
| A deck not built round it does not get most of its damage from it | Yes | Outside the cairn route, Drive Home deals 4% to 9% of every deck's damage, against 33% to 61% as built |
| The mason's route wins whole runs on Hard | Partly | 6.5% of drafted runs, on its own damage. As built the mason list won 28.5%, on Drive Home's damage (45% in its wins, the walls 19%) |
| Temper's route wins whole runs on Hard | **No** | 0 of 800 runs at two settings; as built 3.5% |
| Each route's share of the damage printed | Yes | Draft section 12.2 |

No code of the game changed. Everything was measured on a scratch copy of the lane's `yard/` with switches added to
the course module (`draft2.patch`; every default is the module as built). Scratch folder:
`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T3/r5/p0/draft-2/` (`probe/README.md`,
`probe/run-d3.sh`, `out/`).

## The gate, part by part

No check is registered. The gate's words in `yard/harness/graph.ts`, each with what was done and where:

| Part | What was done | Where |
|---|---|---|
| The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`) | No member added or changed in shape. The counts are the module's card data (`hitStanding` and a spike name the kind they count, in place of `grows`) and its `work`; `scales` states three new words; `value` prices them inside its own member; `cardText` words the three cards. All six changes are S. | Draft 8, 9 |
| Three or more growth systems (L9) | Five: the course's length, the ladder, the row, what stands counted by kind, keepsakes and the house. The first four multiply in one Work. Three routes with different partners. | Draft 4 |
| The risk module writes none of the defining module's state (L62) | `noise` is untouched. It hears `rang` from the two spikes, which still ring. | Draft 9 |

## The numbers

Hard, dev seeds 0 to 199 unless named, every job under the worker lock.

**The routes measure** (`pnpm discover:routes`, `--runs 0`, the tool's seed 1, the line `routes.line`):

| Scaler | Alone | Among filler | With partners | Verdict |
|---|---|---|---|---|
| Drive Home (Cairns) | 1.08 [0.98, 1.19] | 1.18 [1.11, 1.24] | 13.77, three Cairns | arranged |
| Raise the Fold (walls) | 1.21 [1.14, 1.30] | 1.97 [1.79, 2.16] | 14.41, three walls | arranged |
| Temper (itself and Hones) | 2.23 [1.94, 2.52] | 2.51 [2.33, 2.68] | 12.66 | self-starting, on the line |
| Light the Room, Struck Lode (as built) | 5.85, 3.56 | 6.04, 3.71 | | self-starting |

Separate arranged routes: **2** (round 4: 1). At one tier a point Temper reads 1.02 and 1.19, and the tool finds no
partner.

**Whole runs** (the strong player: T2 at beam 60, ore at three times; draft 12.2 has given decks too):

| Deck | This draft: won, Act 2, Drive Home's share | As built: won, Act 2, Drive Home's share |
|---|---|---|
| The bare starter | 0.0%, 0.5%, 9% | 33.5%, 88.0%, 61% |
| The cairn, drafted | 16.0%, 70.0%, 52% | 36.0%, 94.5%, 63% |
| The mason, drafted | 6.5%, 58.5%, 6% (walls and Fold 37%; 55% in wins) | 28.5%, 72.5%, 43% (walls and Fold 22%) |
| The edge, drafted | 0.0%, 13.0%, 7% | 3.5%, 63.0%, 48% |

**The other players and the first minute**: random rows clear no Act 1 either way; the greedy expert's Act 1 is 69.5%
as built and 88.0% here, the newcomer's 68.0% and 74.5%; the strong player's 98.5% and 97.5%. The first minute (fork
fell-turn's runner, 20 dev seeds): order beats a random order in 46.2% as built and **35.4%** here, under LN30's
44.8%; a budget turn could stand in 4.6% and 4.2%.

## Carried, dropped, why

- **Carried**: every rule of the course, the names, round 4's rising count, the first hand, the light and
  `light.order`, the ring, the noise, Light the Room and Struck Lode, the leaf's term for Drive Home (now reading
  Cairns).
- **Dropped**: Drive Home counting every thing standing (every deck fed it: T5 r6's five wins were all its); Temper
  and the Fold adding one at every Work (self-starting in the measure, losing in whole runs).
- **Changed**: the meadow's sizes, for LN43.

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN71. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts by place; unchanged |
| LN2 | taken | No energy, no card played alone; a budget turn could stand in for 4.2% of the meadow's turns |
| LN3 | taken | Each engine counts how many of one kind stand; no list is filled |
| LN4 | taken | Draft 5: build is what all three engines count |
| LN5 | not mine | Four Dollars' figures |
| LN6 | not mine | T1's research |
| LN7 | taken | No name added; Drive Home keeps its name |
| LN8 | not mine | T2's story |
| LN9 | not mine | T6's (withdrawn in part by LN48) |
| LN10 | taken | The bench (the course) stands; a structure's block is each engine's count |
| LN11 | not mine | T1's second round |
| LN12 | taken | No identifier carries the title or the hook |
| LN13 | not mine | A story draft's shape |
| LN14 | taken | Its (3) and (4): the built things and what is made from what was dug, draft 5 |
| LN15 | not mine | A style draft's shape |
| LN16 | not mine | T6's |
| LN17 | taken | Measured with the harness's own routes measure and the lane's module, under the worker lock |
| LN18 | not mine | T6's |
| LN19 | not mine | Round 1's five starting points; this round's drafts have none |
| LN20 | taken | The base stands; its (3) spike bill kept as the ring; its (1) first minute measured and fallen (open 2) |
| LN21 | taken | Nothing waited on the owner; every choice has its alternative below |
| LN22 | not mine | G1's and G3's painting |
| LN23 | not mine | T4's forks |
| LN24 | not mine | T4's |
| LN25 | not mine | T7's |
| LN26 | not mine | T4's |
| LN27 | taken | The first minute's two lines read with the fork's own runner on 20 dev seeds, before and after |
| LN28 | not mine | A1's run layer; draft 7 names its map rules for it |
| LN29 | not mine | A2's; its (1) (the reference player's gaps) is why Temper's runs are read with care |
| LN30 | taken | The first minute measured: 35.4%, under its line (open 2) |
| LN31 | not mine | T7's |
| LN32 | not mine | T5's; the meadow is sized again here, said in draft 2.5 |
| LN33 | not mine | T7's intro |
| LN34 | not mine | I wrote no string a player reads; the three cards' texts in draft 3 are meaning, not screen words |
| LN35 | not mine | T5's |
| LN36 | not mine | A1's |
| LN37 | not mine | T7's |
| LN38 | not mine | A1's |
| LN39 | not mine | T7's |
| LN40 | not mine | A1's |
| LN41 | not mine | A4's voice page |
| LN42 | not mine | A2's; read for where the owner's runs ended |
| LN43 | taken | The meadow sized so the strong player's bare Act 1 is 97.5% (98.5% as built); Act 1 is easier for the shipped players (open 4) |
| LN44 | taken | Drive Home's count is a kind of card the player builds; two more routes raised with different partners; each scaler read with partners, alone and among filler |
| LN45 | taken | Its (3): a harder stop of the map pays an elite's offer, where the engines are (draft 7). Its (1), (2) are A4's |
| LN46 | taken | Draft 7: the harder way marked and its pay named before it is chosen; the boss's cell goes straight to its fight |
| LN47 | not mine | G1's pictures |
| LN48 | taken | The rules stand; names and the starter's scaler only |
| LN49 | taken | Each open item carries `ask` and `band` |
| LN50 | taken | Rules kept, names kept, the starter's scaler changed as LN44 asks |
| LN51 | taken | Drive Home's share now 9% in the bare starter; drafted decks beat the bare starter (cairn 16%, mason 6.5%, against 0%) |
| LN52 | taken | Not taken: the first hand stands (LN66 places its measure at A2); draft 12.3 records that it feeds the cairn and the mason and starves the edge deck |
| LN53 | taken | Kept: `light.order` and the Lampstone; no hidden thing added (draft 6) |
| LN54 | not mine | A4's |
| LN55 | not mine | A1's |
| LN56 | not mine | A2's; the whole runs use the balance read's strong player as it says |
| LN57 | taken | `scales` states the three new counts (draft 8); the probe's `scales.ts` wrote them |
| LN58 | taken | No scaler was cut to read under the line; Drive Home's height is 6M and 10M as before |
| LN59 | not mine | A2's |
| LN60 | not mine | T6's |
| LN61 | not mine | T6's |
| LN62 | taken | "More than one arranged route": two by the harness's measure |
| LN63 | taken | Read at the tool's seed 1 only; the other seeds are not read (left) |
| LN64 | not mine | T4's leaf |
| LN65 | taken | The order line read on dev seeds only; under the line (open 2) |
| LN66 | not mine | A2's first hand |
| LN67 | not mine | T4's content |
| LN68 | not mine | T7's |
| LN69 | not mine | G1's |
| LN70 | not mine | T5's harness check (ask `LN70-holder`); this draft reads the routes measure it would rest on |
| LN71 | taken | The whole round: Drive Home's count changed, the mason and Temper routes raised and measured in whole runs, each route's share printed; Temper not reached (open 1) |

## Decided in my seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Drive Home counts Cairns only | Itself and the Cairns (the starter at 3M) | That keeps forging Drive Home first the one line: the bare starter wins 43% | Switch `driveCounts=cairns1` in the patch |
| Temper and the Fold read their partners standing, with no growth by the Work | Add the partners each Work (`accrue`) | The Fold with the starter's wall then grows by itself; the mason 5%, the edge 0% | `spikeCount=accrue` |
| Temper at 2 tiers a point, counting itself, not adding up | 1 tier a point (arranged, dead); not counting itself (dead in whole runs) | Draft 12.1 | `temperPer`, `temperSelf` |
| The Fold at 2M a point, striking through drystone walls, a first-standing wall strikes, Folds not adding up | 1M, 3M, 4M; no first-stand strike | 2M is the most measured arranged; the strike takes the mason from 2.0% to 6.5% | `foldPer`, `foldFresh` |
| The meadow sized at 0.85 / 1.0, the Tor 0.8 / 1.1 | Round 4's sizes (bare Act 1 66%); 0.9 / 1.1 (77%) | Draft 2.5, 12.4 | `DRAFT2_FELL` |
| Light the Room and Struck Lode left as they are | The same count on Lampstones and ore | LN71 | A later round |
| The ring kept | Quiet spikes: the given mason's Act 1 72% to 100% | LN71 | `spikeQuiet` |
| The leaf prices only the counts as they stand | A look at partners in the deck | At a half weight Act 1 fell to 8% and 22% | `spikeLook` |
| A harder stop pays an elite's offer and a longer seam | Gold only | LN45 (3) | Draft 7, A1 and A4 |
| Measured on the lane's module, not a toy simulation | A small separate sim | The course's rules are what T4 built | |
| The draft written over round 1's Dusk at this path | Another file name | The brief names the path; Dusk is at `ba18543e0` | Restore Dusk from git |

## Asks filed

None. No need in another lane's paths blocked this draft.

## Done

- Read the brief, the late notes, round 4's report and the synthesis's sections 1 to 13.13, T5 round 6's triage, the
  story's synthesis, the balance read's player, the routes measure, and the course module.
- Built the probe in a scratch copy: thirteen switches, two env knobs, damage by card in `drive.ts`, `--start` in the
  trace.
- Ran the routes measure four times (three on Temper's settings), 9,304 whole runs of the strong player over 76
  arms, the sim's random, newcomer and expert players, the first minute, and six traces.
- Wrote the draft and this report.

## Open, worst first

1. Temper's route wins no run (0 of 800) and reads self-starting among filler by 0.01.
2. The first minute's order line falls under LN30's line: 35.4% against 44.8% (as built 46.2%).
3. Hard is harder for the best play: the best drafted deck wins 16% against 33.5% to 36.0% as built; the mason wins
   6.5% against 28.5%, dying at the Lamp-eaters and the Mason.
4. Act 1 is easier for the shipped greedy players at the resized meadow: expert 88.0% against 69.5%, newcomer 74.5%
   against 68.0%.

## Left

- Light the Room and Struck Lode still start by themselves (LN71 leaves them).
- No confirm seeds: the whole runs are on dev seeds 0 to 199, the meadow was sized on them, and the routes measure
  is read at the tool's seed 1 only (LN63 asks seeds 1 to 12).
- The searching player lays Temper only when it pays at once, and overbuilds when the leaf looks at the deck (A2's,
  LN29, LN56).
- The first hand's built-things-first rule and its effect on built-heavy decks (A2's, LN66).
- The cards' screen words for the three new texts, with ask `T7-spike-words` open to gameplay (A1's).
- No code: T4 builds the rules if this draft is taken.
- Nothing committed.
