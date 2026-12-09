# T3 r2 p0 referee: the course, revised, held against the rows

The result held here is the revise's, in the gameplay lane and not committed:
`docs/yard/delve/mechanic/synthesis.md` (sections cited by number), `synthesis/sim.ts`, `synthesis/results-r2.json`,
`synthesis/example.txt`, the report `results/T3/r2/p0/revise.md`, and two asks in `asks.jsonl`.

**Verdict.** No owner row is contradicted. The revise did each thing LN20 asked, measured each, and said plainly
where a measure came out badly. Six rows are answered only in part: LN2 on the Fell, P1, LN14 (5) with LN4's fourth
verb, LN19, L123 and the gate's first part. Ten readings go another way than a row's plain words; they are listed so they can be
overruled before T4 builds on them. Five findings go to a fixer. The worst is new: the first-minute count fell under
LN20's line because a wall now keeps its block, and on the same fights every measure of whether order and position
matter fell by about half.

## What the stage's text asks me to check

### The turn is not the reference game's, nor another game's of this yard

- **By structure: answered.** No energy. No card is played alone. A turn is one row committed at once. Nothing asks
  for a kind of card, so it is not Four Dollars' symbols either (LN3).
- **In the Salt and the Noon Hall, by play: answered.** A sequenced budget turn could stand in for 1.1% and 0.6% of
  turns. The chosen order beats an order taken at random by 5 health in 66.1% and 86.8% of turns (13.7).
- **On the Fell, by play: partly (finding 1).** The count LN20 named is under its line: 1.4% for the starter, 2.8%
  for the decks. I ran it again with my own wrapper and got the same numbers. But the count reads a flat wall as
  something built, and on the Fell a wall lies flat at the start of most turns. On the same fights, like for like,
  the Fell's turn moved nearer a budget turn, not further.

### The simulation was run and not argued

- `sim.ts --trace 7 --deck starter+temper --seed 7` prints `example.txt` byte for byte. `--r1 --trace 7 --deck
  starter+temper --seed 5` prints `example-r1.txt` byte for byte. `example-r1.txt` and `results-r1.json` are the
  lane's committed round-1 files, unchanged. Section 9's table agrees with the trace at every number.
- `sim.ts --selfcheck` holds. With `--set leafR2=false` it reports the leaf holding damage back, and with
  `--set cap=99` a course of nine. So both of the revise's defects in round 1's simulation are real and each has its
  check.
- Every figure I checked in the document is in `results-r2.json`: 13.2 whole, 13.3's arms and the decided bill row,
  13.4's Fell rows and the carried forge, 13.5 whole, 13.8, the limits and the props.
- My own probe, on a scratch copy of the simulation, reproduced 13.2's first and last rows exactly (18.9% and 16.3%
  on 777 and 1,661 turns; 1.4% and 2.8%, and the stricter 30.4% and 28.3%, on 1,112 and 1,866 turns).
- It used dev seeds, the confirm pool once for the spike arms, never the frozen pool, and one slot of the worker
  lock a job.
- **Argued, not run:** that laying a light pays (the run says it does not); the two acts of 13.4, which are joined
  by arithmetic; the Fell on three blocks against four under round 2's rules (13.9 is round 1's); the dig column
  apart from the rest; the things tried and not taken (13.10: 10 to 14 seeds, in the notes only); keepsakes, the
  house, rewards and the run layer; the five drafts on the same fights. The revise says all of these itself.

### The story's built things have their place

| The story's (section 13) | In the course | Verdict |
|---|---|---|
| a drystone wall | Stands with health, mends, is hit first; now lies flat at no health and keeps its block (2.5) | answered |
| lampstone | Stands, lights every foe; on the Fell night things shy from it (2.11) | answered in rule; laying it costs health on the Fell (finding 2) |
| a pail of daylight | Used up; night things turn to stone | answered |
| a hone | Stands; the next card gains a tier | answered. The story now says "a hone" in its three places. Not laid at slate on the Fell (13.10) |
| a prop | Used up; the course gains a block | answered; unpriced, and kept out of the Fell's pool (reading 5) |
| what is made from what was dug | Keld's forge: a plain seam's ore for a tier, played inside an act (4.2, 13.4) | answered at a draft price |
| the house's four raised things | 4.3, in words | answered; not simulated |

## The gate, part by part

No check is registered, so this is for the session's judgment by hand.

| Part | What I found |
|---|---|
| The module's contract fits (6.1) | **Nearer, not yet.** The contract is not on the trunk or in the gameplay lane. It is built on its own branch (the `yard-x4` worktree, `packages/core/src/mechanic.ts`, with `docs/yard/harness/X4-contract.md`), and that record answers each of the eight of `T3-contract`, round 2's `block: false` and opening hand among them. Section 6.4 gives the eight as the revise was asked to: what the chassis does today, a signature, another game's use, an example. Section 6.2 now has `noise`'s `check`, `tuning` and `rules`. Two things stand between the document and the contract as built (finding 4): the names differ, and three things the document leans on are not built. |
| Three or more growth systems (L9) | **Met by count.** Five (7). The course's length now grows at each seam and is measured (13.6). The ladder is played inside an act (13.4) and its last step is a jump. Keepsakes and the house are not simulated. No `plan.ts` exists; X4's record puts it at `bible/plan.ts`, written by T4. |
| The risk module writes none of the defining module's state (L62) | **Met by structure.** In `sim.ts` the noise's path writes its own counters, the told arrivals and the foes it brings, nothing else. It bills at a later turn's start. Round 2 adds two crossings and neither is a write by `noise` to `course`: a light makes an arrival shy (the course acts on a foe), and the noise reads a spike's ring (one more public event). An arrival's hit still knocks walls flat, read as the chassis's damage step (reading 10). X4 as built runs every risk hook under a comparison of the defining module's state, so a write would throw. |

## What LN20 asked, point by point

| LN20 | Verdict | What I found |
|---|---|---|
| (1) The first minute | **answered on its words; read another way** | The starter holds three cards that change the card to their right and two things that stand. The named count is under the line and what moved it is said. The count moved on a rule, and the play moved the other way (finding 1, reading 1). |
| (2) The row grows | **answered** | Four, five, six against four, four, five, measured; a prop inside a fight, measured; the Fell holds no prop because one breaks it (13.6). |
| (3) A spike's own bill | **answered as asked; P1 still partly** | Five ring settings, each against a silent spike, in the act in order. Every spike's upside is kept. The setting found is safe and small (finding 3). |
| (4) The dig's payoff | **answered; the Fell's share is not resolved** | The forge is played and the dig read again. The share is said with its noise: on the Fell anything from 44% to 94% of the ore is inside it. Inside the Fell every step of digging costs acts; the pay is in the Salt, by arithmetic (reading 4). |
| (5) Light on the Fell | **partly** | The dark costs something and the searching player lays a light in 15.8% of several-foe fights. Laying it loses health (finding 2). |
| (6) Findings 4 to 7 | **answered** | The three open rules are written, two with promises (19, 22). The probes carry their comparator and unit. `noise` has its three rows. Dazzle, Burst the Vein, Ravenous; the story says "a hone". |
| (7) The ladder's last step | **answered** | 12 to 24, twice, where each step before is 1.5 to 1.67 times. |
| (8) The three limits | **answered** | Each with its job, its number, the cost looked for in its place and a measure (8.1). A fourth limit appears beside them (reading 5). |
| Dusk, one paragraph | **answered** | "The other way", with six things a round on it would owe. |
| Section 6 for X4's builder | **answered** | Eight signatures. X4 was built beside this round under other names (finding 4). |

## The rows this brief names

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story | **answered** | Built on the story's synthesis. One disagreement: the Fell's house line is "Keep a light by you", and the starter loses health by laying its light (finding 2). |
| L13-style | **answered, one part open** | The course is the row the packet left free. It is not composed or measured: asks `T3-course-screen` and `T3-course-screen-r2`, open. Round 2 makes the Hall's course up to eight blocks with ten cards drawn. |
| L17 | **answered** | `course` is the one defining module, `noise` the risk module. The pack is still the scaffold's. |
| L5 | **answered** | Section 10 reads the reference game, Four Dollars, Backpack Hero and the founder. One pool. |
| L80 | **answered** | No figure of the reference game is used as a line. |
| L133 | **answered** | No spike gained a top. Nothing corrects the snowball. |
| L139 | **not this seat's; not contradicted** | Which model each seat ran on is the session's record. |
| P1 | **partly** | The upside is large and untouched. The cost lasts now, and it is small (finding 3, reading 3). |
| P7 | **answered** | No defect in the game's or the harness's code, by the revise or by me. Two in the throwaway simulation, each held by `sim.ts --selfcheck`, which I ran three ways. |
| P17 | **answered** | The revise's report ends with done and open. So does this one. |
| LN4 | **dig, craft, build answered; survive the night partly** | Dig is measured with its payoff (13.4). Craft is the forge, played. Build is stronger: a wall stays, and every first hand holds two built things. Survive: the Fell's dark has a cost, and the light against it does not pay (finding 2). |
| LN1 | **answered** | The course's length, the seam, the dark and the forge's metal are set by place. |
| LN2 | **answered by structure; partly on the Fell** | Above, and finding 1. |
| LN3 | **answered** | No block asks for a kind. The forge's price is a count of ore. |
| LN7 | **answered** | I searched round 2's words in the "Belongs to one game" list: Dazzle, Burst the Vein, Ravenous, shy, lies flat, strikes unseen, the first hand, hone. None is on it. |
| LN10 | **answered, with three readings left** | Nearer the sketch than round 1 in three places: the row grows, a wall stays in its slot, the last tier is a jump. Still read another way: four blocks, six to ten cards, right only (reading 6). |
| LN12 | **answered** | The modules are `course` and `noise`. |
| LN14 (3), (4), (5) | **(3) answered; (4) answered at a draft price; (5) partly** | (5): light costs a block in every act by rule; on the Fell paying it loses health. |
| LN16 (1), (4) | **answered** | A row of blocks; the screen is an ask. |
| LN17 | **answered** | The contract's gaps are asks, and the harness built them; nothing was worked round. |
| LN19 | **partly** | The run layer and the kit fit and are measured again (13.4, 13.8). The same fights for five drafts are still missing; LN20 let the base stand without them. |
| LN21 | **answered** | Nothing waits on the owner. "The other way" and section 18 say how to overrule each choice. |
| LN5, LN6, LN8, LN9, LN11, LN13, LN15, LN18, LN22 | not T3's | LN8 and LN9 are not contradicted: the run layer is the story's, and nothing burns. |

## The bold rows, and others I held it against

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L124: something that pops off, no narrow condition | **answered** | Four spikes that stand, fire unasked and have no top. The starter alone wins 58.8% of the Fell's elite and boss; with any one spike, every fight, on both pools. Growth goes from 0.85 to between 2.91 and 4.25. Round 1's higher growth was the leaf's defect. `bold.spike-proved` waits on controls not run. |
| L122: scaling from several systems that combine | **answered** | Tier times the row's doubling times a spike's count times length, worked and traced (7, 9). Each deck's largest damage channel differs. |
| L123: enemies grow by act, sized for the bold build | **partly** | Arrivals grow with the noise level, with no top. Foes grow by place and were made larger with each longer course. The searching player now wins 85.8% of bosses, where round 1's won 94.6%. Mason still beats Stowe at every kit, and the overall win rate is above the line `verdict.blind` sets. A4. |
| L125: no cap only for safety | **read another way** | Reading 5. |
| L9 | **answered** | Five systems. |
| L8, L74, L117: intents shown; combat read by eye; an arrival shows its intent | **read another way, further than round 1** | Reading 2. |
| L49: skill pays | **answered** | Random 48.1%, greedy 79.1%, searching 97.3%; among bosses 7.9%, 30.8%, 85.8%. |
| L66, L129: an easy result is a finding | **answered** | The revise found its own leaf misjudging, mended it, and reported that the mend lowered round 1's growth. It decides nothing from a win rate. |
| L62 | **answered** | The gate's third part. |
| L71: the game sometimes punishes greed | **answered** | Ore held at 8 health clears fewer acts than ore at 2 or 4 in the Salt and the Hall. On the Fell every ore costs acts. |
| L52: the text says what the game does | **three small conflicts** | Finding 5. |

## Read another way

Each is defensible. Each could be overruled before T4 builds on it.

1. **LN2, LN20 (1): the first-minute count reads a flat wall as something built.** I wrote that count in round 1
   as "anything on the course", and a flat wall is on the course and holds its block. So the revise met the line as
   named. Counting a flat wall as not standing gives 30.4% and 28.3%, above round 1's 18.9% and 16.3%.
   *To overrule:* take another measure as the line (finding 1 names three).
2. **L8, L74, L117: on the Fell a foe behind the front shows no intent, and its hits pass Guard.** That holds from
   the first fight (two wolves), and for every arrival, which comes in behind the front. It is what LN14 (5) and
   LN20 (5) asked for: a dark that costs. Round 1's dark only hid. *To overrule:* fork F8,
   `--set fellDark=unread;fellLight=read`.
3. **P1: "a steep cost of its own" is read as a cost that lasts, not one that is large.** A ring goes on to the
   act's count. Against a silent spike it costs 0.0 to 3.4 health an act and about a noise level at the boss.
   *To overrule:* fork F1; ask for a cost of another kind.
4. **LN20 (4), LN4: "sometimes takes and sometimes refuses" is read as "refuses when hurt".** On the Fell the best
   of seven players digs in 93% of fights and takes 89% of the ore. Inside the Fell alone the player who never digs
   clears the most acts (86.3%); the dig pays an act later. *To overrule:* fork F10.
5. **L125: the limits.** The three of 8.1 stand, each with a job. Round 2 adds: the Fell's pool holds no prop,
   because the unpriced prop breaks it; the first hand holds two built things and no more; a night thing shies
   once. And the cap of eight now ends 54.6% of the Hall's fights, where round 1's shorter Hall rarely reached it.
   *To overrule:* price the prop in place of withholding it (A3); lift the cap once the screen is measured.
6. **LN10: three blocks, about five cards, neighbours.** The Fell starts at four. The draw is six, seven and eight,
   and ten at the cap. Position words point right only. *To overrule:* forks F5 and F6; a leftward word costs a
   wider search.
7. **The first hand is not random.** Up to two built things are drawn first, and a spike is a built thing. A deck
   with two or fewer opens every fight with its spike in hand; a third built thing dilutes that. The document does
   not say so. It also deals the starter's Lampstone into every first hand on the Fell, where four fights of seven
   have one foe and it does nothing. *To overrule:* fork F7, `--set setFirst=0`.
8. **LN20 (2), L123: the longer course is met by larger foes.** Where the course is a block longer the foes have
   1.25 of their health and 1.2 of their hits. So the row's growth is felt as more cards a turn, not as more power
   over the same foes. Unresized, every deck won every fight. *To overrule:* `--set resize=false`; A4 sizes foes.
9. **The base is the course, with Dusk as the named alternative.** This is the maintainer's ruling now (LN20), and
   the maintainer's to make by LN21. No run has put the two on the same fights. *To overrule:* a round on Dusk; "The
   other way" lists what it owes.
10. **The gate's third part.** An arrival's hit knocks a wall flat, a light makes an arrival shy, and the noise
    reads a ring. Each is read as the chassis's step or a public event, not a write between the modules.

## Findings for a fixer, worst first

1. **The first-minute number moved on a flat wall, and the Fell's turn moved nearer a budget turn (LN2, LN20 (1)).**
   `worst` 7.
   - The Fell is what the owner plays first, and LN2 is his row.
   - Like for like: the bare starter, the Fell's seven fights, 25 dev seeds, the searching player, the same mended
     leaf. Round 1's rules are `sim.ts --r1 --set leafR2=true --mode starter:25`, run by me; round 2's are
     `results-r2.json`, `starter`.

   | The bare starter on the Fell | Round 1's rules | Round 2's rules |
   |---|---|---|
   | A sequenced budget turn could stand in (the count as written) | 23.7% | 2.7% |
   | The chosen order beats the worst order by 5 health | 66.1% | 42.6% |
   | ...beats an order taken at random by that much | 44.8% | 24.5% |
   | A player who values each card alone lays a set worse by that much | 49.6% | 16.7% |
   | Fights won; health lost a fight | 100%; 9.4 | 89.1%; 18.8 |

   - My probe, the leaf player, the same populations as 13.2 (starter, then the four decks):

   | The Fell | Round 1's rules | Round 2's rules |
   |---|---|---|
   | The count as written | 18.9%, 16.3% | 1.4%, 2.8% |
   | A flat wall not counted as standing | 18.9%, 16.3% | 30.4%, 28.3% |
   | Walls and lampstones not counted (they stand and change no row) | 43.0%, 35.5% | 67.3%, 57.0% |
   | Free blocks at a turn's start, mean | 3.57, 3.30 | 2.81, 2.84 |
   | Turns laid on three free blocks or fewer | 32.8%, 41.8% | 81.7%, 75.6% |

   - The cause: the wall keeps its block and the first hand deals it, so four turns in five are laid on three free
     blocks or fewer. Round 1 moved the Fell from three blocks to four because on three the turn sat nearest the
     reference turn (13.9: order worth health in 31.1% of turns against 51.1%). Round 2 gives that block back.
   - The revise reports the stricter count and that the Fell's order share fell. It did not put the two side by
     side or run round 1's rules under the mended leaf for the probes.
   - *Missing:* a Fell where the count stays under LN20's line and the order measures do not fall below round 1's,
     both read under one leaf. And 13.9 run again under round 2's rules.
2. **A light on the Fell costs health when it is laid (LN20 (5), LN14 (5), LN4, L13-story).** `worst` 6.
   - The starter in the Fell's several-foe fights, the searching player, 40 dev seeds: 9.8 health lost a fight as
     decided; 7.3 with the Lampstone never laid; 7.0 with a Brace in the Lampstone's place.
   - Against three wolves, where it is laid most (42.5% of fights): 16.8 against 9.4 never laid. Against two
     Noonmen the dark costs most (10.1 of the 11.4 health lost comes out of the dark) and the light is never laid.
   - A player who never digs is about even: 1.9 against 2.0.
   - The share it is laid at rests on a price handed to the leaf: without it, 8% (13.10).
   - The first hand deals the Lampstone into every Fell fight. In the four one-foe fights it does nothing.
   - The story's house line in Act 1 is "Keep a light by you."
   - The revise says this itself (its open 2). LN20 (5) is met on its words: the dark costs and the searching
     player lays a light. Its last clause is not: a player who saw these numbers would not lay it.
   - *Missing:* a setting where laying the light beats never laying it and beats a Brace in its slot, in those two
     controls, for a player that does not build a wall and a light on one turn.
3. **A spike's bill is paid and small, and one control is not a control (P1, LN20 (3)).** `worst` 5.
   - For the three quiet spikes, against a silent spike, the ring wakes 0.0 to 3.4 health an act. The lift beside it
     is 10 to 90 points of acts cleared. On the Fell the starter with a Pick clears 25% of acts and with any spike
     all of them.
   - Fork F1's own measure, health lost to arrivals with the spike less with a Pick in its place, is below zero in
     ten cells of twelve: a deck with its spike loses less to the noise than without it.
   - Struck Lode's "silent" arm keeps its ore heard, so its +0.0 in the decided row compares the rule with itself.
     Its bill is not measured.
   - Two a Work is a trap in the Hall for Mason and Lamplight (20 acts an arm). For the three quiet spikes it is
     not one on the Fell or in the Salt. Nothing between one and two was run, and no cost of another kind was looked
     for. The revise says both.
   - *Missing:* one setting between, measured the same way; a truly silent Struck Lode; or a statement for A3 that
     the spike's cost is its block and P1's steep half is owed there.
4. **Section 6 against the contract as built (the gate's first part).** `worst` 4.
   - X4's record names its members otherwise: `beforeBlock` for `playerHit`; `endTurn.search` seeds and `grow`,
     and `problem`, for `plans` and `accepts`; `tier` for `level`; `intentHidden` for `hidesIntent`; no
     `tellArrival`, `opening`, `actStarted` or `hub`.
   - Not built there, by its own notes: a module's act between fights (the forge spending ore: promise 23); a
     count of a card's tier for core's operations (6.4, the seventh); `won`, `progress`, `features`, `frameTags`
     (6.1's rows; promise 16 and one deliberate break have `mechanic:check` read `progress`).
   - *Missing:* once X4 is on the trunk, 6.1, 6.4, 16.1 and 16.2 read against `X4-contract.md`, and an ask for
     each of the three that T4 needs.
5. **Words (L52).** `worst` 2.
   - 2.10 says an arrival "shows its intent at once (L117)". On the Fell it comes in unlit and unread: the
     example's wolf comes in as "? (unread)". It does wait a turn to act.
   - 2.7 says "the dig's price is its noise, not the hits it gave up". 13.4's own rows: digging costs 3.8 health a
     fight, 1.3 of it noise.
   - 13.3's decided row prints "+0.0" for Struck Lode with no note that its control is not silent.
   - Section 8 does not say that the first hand's rule counts a spike.
   - Two comments in `sim.ts` are round 1's (the ladder's last step "12 to 20"; the lode ringing "as loud as its
     number").

## Late notes

As `late-notes.md` stood at my last read: LN1 to LN22, 22 rows. LN21 and LN22 came after this brief was made.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Held: three acts served by place. |
| LN2 | taken | Held by structure, by the revise's count, and by my like-for-like run: finding 1. |
| LN3 | taken | Held: answered. |
| LN4 | taken | Held verb by verb; survive the night is finding 2. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. I searched its list and repeated no reading. |
| LN7 | taken | Round 2's words searched in the list: none on it. |
| LN8 | not mine | T2's story; its run layer is checked under LN19. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Held clause by clause: reading 6. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Identifiers read in the document and in `sim.ts`: none carries the title or the hook. |
| LN13 | not mine | The shape of a story draft. |
| LN14 | taken | Its (3), (4), (5) held: answered, answered at a draft price, partly. |
| LN15 | not mine | The shape of a style draft. |
| LN16 | taken | Its (1) and (4) held. |
| LN17 | taken | Held. My probe and my one run each took one slot of the worker lock and wrote nothing in the lane. |
| LN18 | not mine | T6's third round. |
| LN19 | taken | Held: the same fights are still missing. |
| LN20 | taken | Held point by point, in its own table. |
| LN21 | taken | I stopped for nothing. Every reading and choice here says how to overrule it. |
| LN22 | not mine | Painting ahead is G1's and G3's. |

## Decided in my seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| I ran one probe and one run of my own on the revise's simulation | Read its outputs only | LN2 on the Fell could not be judged from `results-r2.json`: it holds no round-1 rules under the mended leaf, and no free-block count | Ignore finding 1's two tables; the script is in my notes |
| LN20 (1) is "answered on its words, read another way" | Not met | The count LN20 names is the one I wrote, and it reads as the revise read it | Take the stricter count as the line and send the stage back on it |
| LN20 (5) is "partly" | Answered: the dark costs and a light is laid | Laying it loses health against both controls | Read the row on its first two clauses only |
| P1 is "partly", not "contradicted" | Contradicted | The upside is kept, and a block for the fight and a ring that lasts are costs of the spike's own | Read finding 3 as a contradiction |
| The Fell's dig share is left open, not sent to a fixer | A finding | It needs a deck carried across a seam, which is a run the simulation does not have | Order that run |
| I read X4's record in its own worktree | Judge the gate's first part from the lane only | The lane has no contract; the branch has one that answers the eight | Judge the first part as not met until X4 is on the trunk |
| I stopped my own rerun of the kit table | Wait for a slot | It had waited five minutes with every slot held by other runs, and my probe was queued behind it | Run `sim.ts --mode kit:12` and compare with `results-r2.json` |
| `worst` runs from 1 to 10 | Another scale | The brief gives none | — |

## Done

- Read the brief, the late notes, the revise's report and notes, round 1's referee report, the stage's verdict, the
  document whole, `sim.ts` where round 2's rules are, `results-r2.json`, the gate's words, the ledger's rows, the
  story's sections 5.3 and 13, the research's list, and X4's record.
- Replayed both examples, ran the self-check three ways, and checked the document's figures against the results.
- Ran one probe (free blocks and three counts on the Fell under both rounds' rules) and one run (round 1's rules
  under the mended leaf on the starter).
- Held the result against every row the brief names, LN20 point by point, and the bold rows. Listed ten readings
  and five findings.

## Open, worst first

1. **The contract is not on the trunk** (`T3-contract`, open). It is built on its branch. The gate's first part is
   not met as worded until it lands and section 6 is read against it. `worst` 7.
2. **The first minute on the Fell** (finding 1). `worst` 7.
3. **A light on the Fell** (finding 2). `worst` 6.
4. **A spike's bill** (finding 3). `worst` 5.
5. **The Fell is hard for a player who digs, at these draft numbers.** The starter wins 89.1% of its Fell fights
   where round 1's won all, and with a Pick for a spike it clears a quarter of the Fell's acts. A3 and A4.
   `worst` 4.
6. **The Fell's dig share is not resolved**, and no deck is carried across a seam (reading 4). `worst` 4.
7. **The decks are past the foes in the Salt and the Hall.** `worst` 4.
8. **A prop has no cost, and the cap of eight ends over half the Hall's fights** (reading 5). `worst` 3.
9. **No run puts the five drafts, or the course and Dusk, on the same fights** (LN19). `worst` 3.
10. **The course on a composed screen** (`T3-course-screen`, `T3-course-screen-r2`, open). `worst` 3.
11. **`plan.ts`** (`T3-plan-path`, open). X4's record settles it as `bible/plan.ts`, written by T4. `worst` 2.
12. **"The lampstone lantern"** still sits beside the list's row for another game's Lantern. `worst` 1.

## Not done

- No code, document or ask was changed: I wrote this report and my notes only.
- The revise's full run was not repeated. I replayed the examples, reproduced 13.2's end rows through my probe, and
  ran one of its modes once.
- The kit table was not rerun.
- The like-for-like order reading is the starter's only, not the four decks'.
- My probe and run used dev seeds only, at 175 to 364 fights an arm.
- The five drafts' simulations were not rerun.
- The JSON test of the gate's third part was not run: there is no module in the lane to run it on.
