# T3 r3 p0 critic-buildable: can round 3's revision be built in this engine and proved by its checks

I read the revision (`docs/yard/delve/mechanic/synthesis.md` in the gameplay lane, uncommitted, and
`synthesis/r3/`) against the module as T5 left it, the contract, and the harness's checks. No drafts were drawn, so
there is no ranking: this is the revision through one lens.

**In short.** The revision can be built on the contract as it stands, and it asks the contract for nothing new. Its
measures are on the built module, which is the right place. But the one decision that matters does not pass the
check its own late note names. By the harness's routes measure, Drive Home at 2M a thing standing is still
self-starting, at one copy added where the rule it replaces needed two, and its best partner is still Temper. The
same count at one M a thing reads arranged, with a route of its own. Six smaller findings follow.

I changed nothing in the lane. Everything I ran was in a scratch copy of the lane's `yard/` with `r3/probe.patch`.

## The gate, part by part

No check is registered. This is for the session's judgment by hand against the gate's words in
`yard/harness/graph.ts`.

| Part of the gate | What the revision did | Where | My reading |
|---|---|---|---|
| The module's contract fits | Asks for nothing the contract lacks | 6.1, 6.4, 16.1 | **Holds.** Drive Home's count reads the course's own state (`c.built`), and a thing built earlier in the Work is already in it. The Lampstone's rule is one condition dropped in `work.ts`. The order of a foe's moves is core's rule 48, and core already serves it (`enemyPattern` in `packages/core/src/plan.ts`). `scales` is the contract's member since HJ. The leaf's mend is inside the module's `value`. |
| Three or more growth systems | Five, kept | 7 | **Holds.** Unchanged. |
| The risk module writes none of the defining module's state | Unchanged by structure | 6.3 | **Holds.** Round 3 gives `noise` nothing new to read or write. |

The gate's three parts hold. The findings below are against what the late notes ask of this round and against what
T4 can prove from the document.

## What I ran

Scratch only, under the worker lock where a pool ran. Each takes about two minutes.

| What | Result |
|---|---|
| `r3/row.ts` on seed 1000290: Cairn 1, wall 2, Drive Home 3; then Lampstone 3, Drive Home 4 | 40, as the document says. Then **56**: the Lampstone laid in that Work was counted |
| `pnpm discover:routes` on round 3's decided rule (48 fights an arm, `--runs 0`, the reviser's mended leaf) | Drive Home **self-starting**; arranged routes 0 |
| The same for the rule as built, for one M a thing, and for 2M and M a thing | The table under finding 1 |
| The lane's `games/delve/test/first-minute.test.ts` under the rule, the leaf as built | The Hard first-fight test **fails at 33.66%** |
| All of delve's fast tests under the rule and the mend | 338 of 341 pass. The three that fail test the old rule: promise 25's, `lampFree` on the Fell, one forecast |
| `r3/fm.ts` (700 fights) for one M a thing and for 2M and M a thing, the mended leaf | Under finding 1 |
| A probe of `courseValue` on leaf states the reference player reaches (6 Hard runs) | Under finding 5 |

To run the measure again: a game module that applies the patch's switches with `applySets` (`driveCounts` `builtAll`,
`drivePer` 2, `lampFreeAll` true, `standCap` 0.5, `driveLeaf` 0), and the HJ stand-in
(`yard/notes/harness-HJ-a/delve-scales.ts`) with Drive Home's word changed to the things standing on the course and
Topple added. Then `node packages/discover/bin/routes.ts --game <module>#<export> --scales <stand-in>#scales --runs 0`.

## Findings for a fixer, worst first

### 1. Drive Home as decided is still self-starting by the measure LN44 names (worst 8)

LN44: "A scaler is proved with its partners and fails if it clears the growth line with filler alone. The harness is
being given the measure for this: use it." The measure landed before this round (HJ; LN57 and LN58 speak of it). The
revision did not run it. It judged the rule by whole-run win rates.

The measure's `alone` deck is the starter and one more copy of the scaler. The starter holds the Cairn and the wall,
and the first hand deals two built things every fight. So the things Drive Home counts are standing by turn 1 or 2
with nothing drafted and nothing arranged.

| Drive Home hits M, and | Alone (copies added) | That deck's damage a turn, turns 1 to 3 (the base: 24.0) | Among filler | Partners found | Verdict | Arranged routes |
|---|---|---|---|---|---|---|
| M more for each fire before it (as built) | 2.94 [2.73, 3.16] (two) | 66.0 | 2.34 | Temper x3: 39.82 | self-starting | 0 |
| **2M more for each thing on the course (decided)** | **2.60 [2.38, 2.80] (one)** | 58.2 | **2.61 [2.50, 2.72]** | Temper x2: 46.95 | **self-starting** | **0** |
| (it hits 2M) M more for each thing | 2.75 [2.56, 2.94] (two) | | 2.28 | Temper x3: 40.91 | self-starting | 0 |
| M more for each thing on the course | 2.16 [2.02, 2.30] (three) | 50.8 | 1.86 | Cairn x3: 6.81, and 1.00 without it | **arranged** | **1** |

The line is `routes.line` in `yard/harness/targets.ts`. Read at 48 fights an arm, so the decided rule's interval
reaches under the line; the tool's own verdict is self-starting.

- **It clears the line sooner than the rule it replaces**: one copy added, where the old rule needed two.
- **Filler neither adds nor takes** (2.61 against 2.60 alone; filler's share of its lift 4%). That is the owner's
  "it just kind of happens", read by the tool.
- **Its partner is Temper, and Temper's partner is now Drive Home** (x3: 35.91). Temper stands on the course, so it
  feeds the count and the tier at once. The revision refused the "raisers" rule because "the two scalers would be one
  deck" (13.12). The decided rule gives the same one route: Drive Home + Temper.
- **`bold.spike-proved` fails on it** when the pool's stages read the routes bands, as it does on the rule as built.

The lines I mean: "What round 3 changed", the scaler's row ("each thing it counts keeps a block for the fight", taken
as the proof); section 3, "Why two M and not one"; section 8, "With filler it does not grow", which is true of Picks
and not of the measure's alone or filler decks; 13.12, which has no row from the measure; section 18, the first row.

**What count the player should have to arrange.** The count is right: things standing on the course is the owner's
own example. Its size is what makes it free. At 2M a thing the two things the first hand deals carry it over the line.
At one M a thing they do not, and the player must stand a third and a fourth (the measure names Cairns), which is a
separate route from Temper's. That rule is in the revision's own table as "the honest small rule".

Its price is the meadow as sized for the old scaler, and the fixer needs these beside the revision's own numbers
(strong player's wins 24.0%, newcomer's Act 1 29.2%). With the mended leaf, 700 fights:

| | Order beats random: Hard, Regular | Budget turn: Hard, Regular | Fights won, Hard | The Tor with the starter: Hard, Regular | The first fight, order: Hard, Regular |
|---|---|---|---|---|---|
| One M a thing | 44.0%, 47.3% | 3.6%, 3.8% | 88.9% | 25%, 80% | 56.8%, 67.1% |
| 2M and M a thing | 46.0%, 47.8% | 4.5%, 4.1% | 94.1% | 75%, 100% | 54.2%, 60.3% |

So one M a thing sits under the first minute's order line on Hard by under a point, and the reference player wins
the Tor with the bare starter in one fight of four on Hard. The soak's test of the Tor reads the meadow's five decks
together; I read the starter's alone, so that test is at risk and not shown to fail. Both are the meadow's foes'
sizes, which LN32 set for the old card and which A3 owns.

A fixer does one of two things, and shows the measure's row for it in 13.12 either way:

1. Take one M a thing, and hand A3 the Tor and the first minute with the numbers above. LN43 forbids hardening Act 1
   for the expert, so the Tor's size comes down with the card.
2. Keep 2M, and say in the document that the measure reads it self-starting with this starter, what in the starter
   A3 must change for it to read arranged, and the measure's row for that starter. "A3 sets the starter" is not that.

A cap is neither.

### 2. The rule alone turns the lane's loop red; the first fight's line is held by the leaf's mend (worst 6)

`games/delve/test/first-minute.test.ts` is in the fast tier, which `pnpm game` runs. Its test "on Hard, as the owner
plays it first, the first fight with the bare starter and Hard's Rubble holds the same two lines" reads **0.3366**
under round 3's rule with the leaf as built, against `FIRST_MINUTE.order`. It fails. With `standCap` 0.5 it passes.

The revision has the number (13.12: the first fight 33.7% on Hard) and files it as news for T7 (section 19, item 3:
"the first fight with the bare starter fell from 45.9% to 33.7%"). It does not say a standing test holds that line
on that fight. And 16.1 lists the leaf's mend fifth, after the rule.

It also does not say plainly what its own table shows: under one leaf the rule lowers the first fight's order share
(45.9% to 33.7% as built; 58.9% to 53.5% mended). The line holds on that fight because the leaf changed. LN27 said to
fix the first minute "at the starter deck and the Fell's first foes and never at the measure". The mend has its own
reason (the stall), but the measure reads the leaf, and the document should say the line is held that way.

For the fixer: 16.1 puts the mend first and in the same unit as the rule, names the two first-fight tests and the
soak's two, and gives each its reading under the mended leaf. Section 19's item 3 says which test fails without it.

### 3. A Lampstone laid in the same Work is counted, and the document does not say so (worst 5)

The measured rule (`standing(true)` in the patch: built, `at >= 0`, not flat) counts a Lampstone on its block in the
Work it is laid. I played it: Cairn and wall standing, then Lampstone on block 3 and Drive Home on block 4 hits 56,
which is M and 2M for three things. The Lampstone's block is free the next turn.

The document is of two minds:

- Section 3 lists what counts: "a wall that is not flat, a cairn, a hone, a spike". No Lampstone.
- Section 8's table: "a Lampstone stands beside the course and is not counted".
- 6.1: "built, on a block, not flat, itself left out". By this it counts.
- 2.12 and the report: "the starter's three built things are Drive Home's count". By this it counts.
- Promise 25's example and its break name only the Lampstone beside the course.

T4 cannot write promise 25 from this. And the two round 3 rules meet badly here. With a Lampstone leaving its block in
every place, this is a count that keeps no block past the Work: "each thing it counts keeps a block for the fight"
(section 3) is untrue of it, and it is a card laid before Drive Home that feeds it, which LN44 rules out by name.

For the fixer: decide it, write it in section 3, 6.1, promise 25 and the break's row. If it does not count, every
number in 13.12 was measured with it counted and the first minute is read again.

### 4. `light.order` is written against a pack it misreads (worst 4)

- **Six of the pack's seventeen foes pick at random, not one.** 2.11: "the lamp-eater is the pack's one". In
  `content/foes.ts` the wolf, the risen stone, the Thaw, the lake eel, the crawler and the lamp-eater carry `weights`.
  On the meadow the dark hides the foes behind the front and sends their hits past Guard, and three of the meadow's
  six kinds pick at random, the wolves of its first fights among them. So the rule answers little in the meadow's
  dark. In the Old Country it is true: the lamp-eater is the one there.
- **The King opens on a move he makes once** (`opener` in `foes.ts`, the blow the shield takes off). "A foe that
  repeats its moves opens every fight on the first of them" is not true of him as worded, and promise 27's example
  ("every foe that repeats its moves opens a fight on the first of them, in twenty fights") fails on the last fight
  if T4 writes it as read.
- **Core already serves this.** `enemyPattern` and `waitingPattern` (`packages/core/src/plan.ts`, rule 48) give a
  foe's opener and then its cycle or its picks, and the client's session reads them. 6.1 and ask `T3-moves-order`
  should name them, so nobody writes a second reader. The promise's "module's part" has nothing of the module's in
  it but the rule's text; its test is of the pack's patterns.

For the fixer: correct 2.11, promise 27 and the ask's words; the rule says "an opening move first where it has one".

### 5. The break for `value` in 16.3 cannot be proved as worded (worst 4)

16.3: "the leaf's value of a row never falls when one hit is added to it". That is false in this game by rule. On
the first fight (Hard, seed 1000290) the leaf with nothing laid is 4.50, and with one Pick laid in the open it is
1.50: the wolf snaps for 6. T4 would write the test and watch it fail for a reason that is no fault.

What the cap does give, measured under round 3's rules on leaf states the reference player reaches (hits of 1, 3, 8
and 15 on a foe they do not fell): the course's `value` falls by more than the leaf's price of the health taken
(`FOE_HP` a point) in **66 of 537** cases with the leaf as built, the worst by 1.43, and in **0 of 456** with the
cap. So the provable property is: for a
hit that fells no foe and draws no snap, the course's value falls by no more than the hit's price. A hit that fells
a foe changes the count of targets and the threat at once; I did not probe it, and the cap does not promise it.

Two more things for the row:

- The fault is not only "behind a strong wall" (6.1, 11). As built it shows on the first fight with the starter's
  three things standing: a hit of 15 on a wolf takes the course's value from 54.5 to 44.1 against a price of 9.0.
- The simulation's own mend (13.1: price what stands over the turns left before the Work) holds the property by
  construction. The module can do it from its own state. It was not measured beside the cap.

### 6. The probe patch does not match its own types (worst 2)

`probe.patch` sets `driveBase`, `driveLeaf` and `firstWallFrom` in `COURSE_TUNING` and compares `driveCounts` with
`"raisers"` and `"tiers"`; `CourseTuning` in the patch has none of them. It runs because node strips types. It is
marked "never the module", so this is a note. Section 18's row of switches omits `builtAll`, the value the decided
rule runs on (`run.sh` has it).

### 7. Two things the base already had (worst 1)

Section 17 says "twenty-three promises" where `PROMISES` holds 26. 6.1's list of rules lacks `course.full` and
`course.snaps`, which the module has.

## Kept, checked, and sound

- **Nothing that stood was broken.** 13.1 to 13.11 against the lane's head: every number is the same, and the words
  that changed are names. The names match the story's section 12. The words left in the old world are ids and the
  drafts' own stories, as the document says.
- **The search's left-to-right property holds.** Drive Home reads what stands anywhere, but a thing built to its
  right in the same Work does not count yet, so what a prefix of the row fires is still final (section 11).
- **The Lampstone's rule is one condition** in `work.ts`, and promise 5's example proves it.
- **The mend is sound as far as tested.** Under the rule and the cap every fast test of the game passes but the
  three that state the old rule, the value's examples among them.
- **Nothing was changed that no note asked for.** `light.order` answers LN53; the mend is a defect handed to T4 with
  its break; the kit's two changes are the story's and are handed to A4.
- **The first hand left alone (LN52)** is consistent with the rest: three built things would deal the count.

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN61.

| Row | | How, or why not |
|---|---|---|
| LN1 | not mine | The three acts' structure; the revision did not touch it |
| LN2 | taken | Checked the budget-turn share with the lane's own test under the rule: it holds |
| LN3 | taken | Checked: the new count is of things of any kind; no rule completes a typed list |
| LN4 | not mine | The verbs' places are the rows critic's reading; nothing in my lens |
| LN5 | not mine | Four Dollars' figures |
| LN6 | not mine | T1's |
| LN7 | taken | I added no name; the names table was read against the story's section 12 |
| LN8 | not mine | T2's |
| LN9 | not mine | T6's, and LN48 withdrew its box rule |
| LN10 | taken | The bench stands; read that the rules are round 2's but for the three round 3 names |
| LN11 | not mine | T1's |
| LN12 | taken | Checked: keys and ids were not renamed, and none carries the title |
| LN13 | not mine | T2's |
| LN14 | not mine | T2's |
| LN15 | not mine | T6's |
| LN16 | not mine | T6's |
| LN17 | taken | Judged with the harness's own tools: the routes measure, the lane's tests, the fork's runner |
| LN18 | not mine | T6's |
| LN19 | not mine | No drafts this round |
| LN20 | taken | Read that nothing round 2 settled was reopened |
| LN21 | taken | I stopped for nothing; my choices are listed below |
| LN22 | not mine | G1's and G3's |
| LN23 | not mine | T4's forks; the first minute's lines it set are checked in finding 2 |
| LN24 | not mine | T4's |
| LN25 | not mine | T7's |
| LN26 | not mine | T4's |
| LN27 | taken | Its two lines and "never at the measure" are finding 2 |
| LN28 | not mine | A1's |
| LN29 | not mine | A2's |
| LN30 | taken | The first minute as a measure not to lose: read for each rule in finding 1 |
| LN31 | not mine | T7's; finding 2 names the fight its slice opens on |
| LN32 | taken | The Tor's and the first fight's tests it set were run under each rule |
| LN33 | not mine | T7's |
| LN34 | not mine | I wrote no string a player reads |
| LN35 | not mine | T5's |
| LN36 | not mine | A1's |
| LN37 | not mine | T7's |
| LN38 | not mine | A1's |
| LN39 | not mine | T7's |
| LN40 | not mine | A1's |
| LN41 | not mine | A4's |
| LN42 | not mine | A2's |
| LN43 | taken | Finding 1 says what each size costs Act 1, and that the Tor comes down with the card if one M is taken |
| LN44 | taken | Its measure was run on the decided rule and three others: finding 1 |
| LN45 | not mine | A4's |
| LN46 | not mine | A1's |
| LN47 | not mine | G1's |
| LN48 | taken | Read that only names, the scaler and the two decided options moved |
| LN49 | taken | My open list carries `ask` and `band` |
| LN50 | taken | The round's brief for this stage; findings 1 and 3 are against how the scaler was changed |
| LN51 | taken | Read the drafted decks' rows; nothing against them in my lens |
| LN52 | taken | Read the option not taken; it is consistent |
| LN53 | taken | Findings 4 (the order of moves) and 3 (the Lampstone's rule meeting the scaler's) |
| LN54 | not mine | A4's |
| LN55 | not mine | A1's |
| LN56 | not mine | A2's |
| LN57 | taken | Read 6.1's `scales` entry; the measure was run with that entry stated |
| LN58 | taken | The measure reads at the starter's tier; the forged copy is not read here, and I say so |
| LN59 | not mine | A2's |
| LN60 | not mine | T6's |
| LN61 | not mine | T6's; I left no process running and wrote no verdict file |

## Decided in my seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| I ran the harness's routes measure on the decided rule and three others, in a scratch copy | Only report that it was not run | LN44 names the measure; it takes two minutes a rule | Read finding 1 as "not run" and have the fixer run it |
| 48 fights an arm, no whole runs, the reviser's mended leaf, a stand-in for `scales` | 96 fights as HJ-a read; the leaf as built; shares of wins | The leaf as built stalls under the Lampstone's rule (the revision's own finding); the module states no `scales` yet | Run it again at 96 with `--runs 40` |
| Finding 1 is scored worst though LN44 is placed at A3 | Leave it for A3 | LN50 puts the scaler's change at this stage, and this stage's task says to rank down a scaler that reaches its height alone | The session's judgment |
| I name one M a thing as the size the measure passes | Leave the size unsaid | The task asks what the player should have to arrange instead; it is the revision's own candidate | The fixer's second way in finding 1 |

## Done

- Read the brief, the late notes, the revise report and notes, the revised document, the patch, the module's Work
  and value, the contract's HJ part, the routes measure, the pack's foes and the lane's tests.
- Ran the measure on four rules, the lane's tests under the rule with and without the mend, the first minute for two
  rules, one played row, and a probe of the value's property.
- Wrote seven findings, each with the line it is against and what a fixer does.

## Open

Nothing of my own.

## Not done

- No whole runs were read by the measure, so no route's share of wins.
- The forged copy of Drive Home (the owner's own case, LN58) was not read: the measure reads the starter's tier.
- A hit that fells a foe was not probed for the value's property.
- The lane's whole loop and its soak were not run under the rule: only the game's fast tests.
- The measure was not run with the Lampstone left out of the count.
