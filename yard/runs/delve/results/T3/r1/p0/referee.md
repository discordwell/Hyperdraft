# T3 r1 p0 referee: the course, held against the rows

The result held here is the synthesis's, in the gameplay lane and not committed:
`docs/yard/delve/mechanic/synthesis.md` (sections cited by number), `synthesis/sim.ts`, `synthesis/results.json`,
`synthesis/example.txt`, the report `results/T3/r1/p0/synthesis.md`, and three asks in `asks.jsonl`.

**Verdict.** No owner row is contradicted. Five are answered only in part: P1 (a spike's own cost), LN19 (the
same fights), LN14 (what a making costs; light on the Fell), L123 (enemies sized for the bold build) and the gate's
first part (the contract). Eight readings go another way than a row's plain words; all are defensible, and they are
listed so the owner can overrule them before T4 builds on them. Seven findings go to a fixer. The simulation was
run: its example reproduces byte for byte and every number I checked in the document is in `results.json`.

## What the stage's text asks me to check

### The turn is not the reference game's, nor another game's of this yard

- **By structure: answered.** There is no energy, no card is played alone, and a turn is one row committed at once
  (2.2, 2.3). Four Dollars spends energy and fills a case's steps with symbols; nothing here asks for a kind (LN3).
- **Its nearest neighbour is nearer than the document's probes say.** With nothing standing on the course, laying a
  row left to right is playing cards in order for a budget, and the reference game's player orders cards too. The
  synthesis's two probes compare against weaker players than that one (finding 5).
- **By play, on a fairer comparator: answered.** I counted the turns a sequenced budget turn could stand in for:
  nothing standing, nothing built this turn, no rime, no dig on the face. The leaf player, 12 dev seeds, 20 fights,
  4 decks:

| Place | Turns | Such turns |
|---|---|---|
| The Fell | 1,530 | 16.5% |
| The Salt | 1,698 | 5.9% |
| The Noon Hall | 1,503 | 7.0% |
| The Fell, the bare starter (25 seeds) | 777 | 18.9% |

  So more than four turns in five hold something the reference turn lacks, in the first act too. LN2 holds.

### The simulation was run and not argued

- `sim.ts --trace 7 --deck starter+temper --seed 5` prints `example.txt` exactly. Section 9's table agrees with the
  trace and, by hand, with the rules of section 2 at every number.
- `results.json` holds every figure I checked in 13.2 to 13.6: the five players, the probes by place, the spike arms
  on both pools, the dig with and without noise, the act in order, the kit, the Fell on three blocks and four.
- It used dev seeds, the confirm pool once, never the frozen pool, and one slot of the worker lock.
- **Argued, not run:** the forge and the ladder over a run; keepsakes and the house; the run layer; any course
  longer than four, four, five; a ring carried to the act's count; what a light is worth; the five drafts on the
  same fights (LN19). The synthesis says most of this itself (13.7). Findings 2 and 3 are the two that matter.

### The story's built things have their place

| The story's (section 13) | In the course | Verdict |
|---|---|---|
| a drystone wall | Drystone Wall: stands with health, mends, is hit first (4.1, 2.8) | answered |
| lampstone | Lampstone: stands, lights every foe, with each place's meaning (2.11) | answered in rule; not worth its block on the Fell (finding 3) |
| a pail of daylight | Pail of Daylight: used up, turns night things to stone | answered |
| a whetstone | Hone: stands, the next card gains a tier | answered; the story's document still says whetstone (finding 7) |
| a prop | Set a Prop: used up, the course gains a block | answered |
| what is made from what was dug | Keld works one piece into one of several things (4.2) | answered in rule; what a making costs is passed to A3, and none of it is simulated |
| the house's four raised things | 4.3, in words | answered |

## The gate, part by part

No check is registered, so this is for the session's judgment by hand.

| Part | What I found |
|---|---|
| The module's contract fits (6.1) | **Not yet, as the synthesis says.** `packages/core/src/mechanic.ts` does not exist. Section 6.1 maps every member of design-generic A.2 for `course`. Section 6.2 maps `noise` but leaves out `check`, `tuning` and `rules`, and `noise` has numbers and an exact timing that need them (finding 6). Eight gaps are named in 6.4 and filed as `T3-contract`, open. Whether "mapped, with its gaps asked for" passes is the session's call. |
| Three or more growth systems (L9) | **Met by count.** Five are named (7), more than `plan.growth-systems` asks. The product is worked (7) and shown in the trace: on turn 5 a slate Mattock fires four tiers up, twice. The ladder is simulated only as decks set by hand at each place's tier. Keepsakes and the house are not simulated. No `plan.ts` exists, so no tool can read the count. |
| The risk module writes none of the defining module's state (L62) | **Met by structure.** In `sim.ts` the noise's path adds its own counters and foes, nothing else. It bills at a later turn's start: in the trace the mark falls in turn 3's Work, the tell shows on turn 4, the arrival is due on turn 6. No kind it brings may carry rime (6.3). One reading for the session: an arrival's hit breaks walls, which are `course`'s state, through the chassis's damage step (reading 8). The JSON test is a promise for T4; no module exists to run it on. |

## The rows this brief names

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story: the outline exists before the mechanic | **answered** | Built on the story's synthesis: built things (4.1), the forge (4.2), the house and rests (4.3), the run layer and the kit (12). Of the three things the story asked T3 to derive, rests (bread) and the raised things are done; what a making costs is passed to A3. |
| L13-style: the picked style exists before the mechanic | **answered, one part open** | The row the packet left free is the course, drawn as carved blocks. It is not composed or measured for busyness: ask `T3-course-screen`, open. |
| L17: one defining mechanic, before content | **answered** | `course` is the one defining module, `noise` the risk module (6). The pack is still the scaffold's. |
| L5: the reference game and others read; one pool | **answered** | Section 10 reads the reference game, Four Dollars and Backpack Hero. One pool (17). |
| L80: read for reasons; cite the reason, not the number | **answered** | No figure of the reference game is used as a line. Sections 10 and 14 give reasons. |
| L133: snowballing stays | **answered** | No spike has a top (8). Tiers go past the ladder (2.7). Nothing corrects the snowball. |
| L139: parallel workflows; judgment on the strongest model | **not this seat's to judge; not contradicted** | Five drafts and three judges ran side by side. Which model each seat ran on is the session's record. |
| P1: a compounding payoff keeps a large upside and a steep cost of its own | **partly** | The upside is large and not averaged down. The cost of three spikes measures near nothing, and the fourth's cost outweighs its payoff (finding 1). |
| P7: every real defect gets a regression test | **answered; nothing to test** | The synthesis changed no code and found no defect in the game's or the harness's. Neither did I. What I list is in a document and a throwaway simulation, so I name no test. |
| P17: a report ends with done and open, no follow-up automation | **answered** | The synthesis's report ends that way. So does this one. |
| LN4: each of the four verbs has its place in story, mechanic and look | **answered for dig and build; thin for craft and survive** | Section 5. Dig is the face of every row. Build is every standing thing. Craft is the forge between fights and one card (Hone), none of it simulated. Survive the night is light by place and what the noise wakes; on the Fell the dark costs about one health a fight (finding 3). |
| LN1: three acts, through the harness | **answered** | The course, the seam and the dark are set by place (2.1, 2.9, 2.11). |
| LN2: a turn unlike Slay the Spire's | **answered** | Above. Shown by place, and the Fell moved to four blocks on that reading (13.6). |
| LN3: no rule completes a typed list by matching cards | **answered** | No block asks for a kind. The seam pays by the ore. Keld works one piece, with no recipe. Two deliberate breaks hold it (16.3). |
| LN5 | not T3's | Four Dollars' figures. |
| LN6 | not T3's | T1's. The synthesis repeated no reading; nor did I. |
| LN7: an original world; every name checked against "Belongs to one game" | **answered in the mechanic** | I read the list against every card, status, tier and term of sections 2 to 4: none is on it. "Noise" is the list's own generic word. The cap is eight, not nine. The story's "whetstone" stands in three places (finding 7). |
| LN8 | not T3's; **not contradicted** | The run layer is the story's, kept (12). |
| LN9 | not T3's; **not contradicted** | No flame; built things are stacked blocks. |
| LN10: the bench, worked out honestly; what every draft carries; compared by simulation | **answered, with four readings** | Each part it names is present: what is scarce (1), engine size (11), the example (9), growth (7), a spike an archetype (8), the copy checks (10), random, greedy and searching players (13). Readings 1 to 4 list where the sketch was left. |
| LN11 | not T3's | |
| LN12: no identifier carries the title or the hook | **answered** | The modules are `course` and `noise`. The title appears once, in the document's opening paragraph. |
| LN13 | not T3's | |
| LN14 (3), (4), (5): built things; crafting; light spent in each act | **(3) answered; (4) partly; (5) partly** | (3) Section 4.1. (4) Making has a rule, but its cost is passed on and it is not played. (5) Light costs a block in every act by rule; on the Fell no player pays it (finding 3). |
| LN15 | not T3's | |
| LN16 (1), (4): a world of blocks; the row left free | **answered** | The course is a row of blocks; the screen is an ask. |
| LN17: every stage through the harness; a gap is fixed in the harness | **answered** | The contract's gaps and the plan's path are asks to the harness, not worked round. |
| LN18 | not T3's | |
| LN19: five scarce things; compared on the same fights; fits the run layer and the kit | **partly** | Grafts from all five (14). The run layer fits and is measured (13.4). **Missing: the same fights.** Each draft ran its own twenty, as the buildable judge said, and the synthesis simulated only the winner. The kit's four jobs are in the rules, but three decks of four win every fight at every kit (13.5). |

## The bold rows, and others I held it against

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L124: each deck has something that pops off, with no narrow condition | **answered** | Four spikes in DESIGN 5.5's shape. On the starter plus one card, growth goes from about 1 to between 4.0 and 6.3 on both pools, and the searching player lays the spike in every such fight. Whether each clears `bold.spike-proved` waits on controls not run. |
| L122: scaling from several systems that combine | **answered** | Tier times the row's doubling times a spike's count, worked and traced. Each deck's largest damage channel differs (13.2). |
| L125: no cap or condition only for safety | **read another way** | Three limits stand, each with a stated job (reading 6). |
| L123: enemies grow by act, sized for the bold build | **partly** | Arrivals grow with the noise level, with no top. The simulation's foes grow by place (bosses of 130, 300 and 600 health). But they are draft-1's, not set from the reference game's ratios, and the bold build is past them: the searching player wins 94.6% of bosses, and Edge and Mason beat Stowe at every kit. The synthesis says so and passes it to A4. |
| L9: several complementary ways to grow | **answered** | Section 7. |
| L8, L74: telegraphed intents by default; combat read by eye | **read another way, by LN14 (5)** | Intents are hidden behind the front foe on the Fell and for every foe in the Noon Hall until lit (2.11). In the Hall that costs a deck with no light 6 to 9 health a fight by my probe. |
| L49: skill pays | **answered** | Random 57.6%, greedy 81.9%, searching 98.2%; among bosses 13.8%, 46.3%, 94.6%. |
| L66, L129: an easy result is a finding; no number trusted from a blind reading | **answered** | The synthesis names the ceiling, its cause, and decides nothing from a win rate there. The Fell's four blocks rest on probes, not wins (reading 1). |
| L62 (as the gate cites it) | **answered** | The gate's third part, above. |
| L71: the game sometimes punishes greed | **answered, one-sided** | The act in order (13.4) shows the dig's bill. Its payoff is not in the simulation (finding 2). |

## Read another way

Each is defensible. Each could be overruled before T4 builds on it.

1. **LN10, "a row of slots that starts at three and grows over the run."** The course is four, four, five. On the
   Fell, three against four was measured (13.6) and LN2 is the owner's row, so four is sound. What was lost is the
   growing: the course no longer widens before Act 3. *To overrule:* fork F5's third option (four, five, six), which
   no run has tried.
2. **LN10, "about five cards are drawn."** Six, and seven in the Hall: two more than the blocks. Blocks bind on 75.7%
   of turns and the hand never runs short. *To overrule:* fork F6.
3. **LN10, "cards change their neighbours by position."** Position words point right only; "beside" is gone. The
   reason is the engine's left-to-right search (11). *To overrule:* allow one leftward word and pay for a wider
   search.
4. **LN10, "the last tier's jump is the spike."** The spikes are four cards. The ladder is 3, 5, 8, 12, 20: its last
   step is the largest in amount, but in ratio it equals the first (3 to 5), and draft-1's last step was steeper.
   Past the top each tier adds more than the last forged step did. So the ladder's top is a step, not a jump.
   *To overrule:* A3 sets the ladder; ask for a last step that is steeper in ratio than the ones before.
5. **P1 and the bill: a won fight cancels what a ring told, and a ring is not carried to the act's count** (2.10;
   18 calls the second "not measured"). This is the softest setting on both axes. The searching player had 0.99
   arrivals a fight told and cancelled against 0.52 that came. *To overrule:* forks F1 and F3, or carry rings on.
6. **L125, three limits that stand.** The course holds at most eight blocks (job: the screen, and the founder's row
   of nine). Struck Lode gives one ore a Work while its number grows (job: a trace put 116 to 148 ore in the pack
   from one fight). One Work wakes one arrival however many marks it passed (job: the stage crowds; this one limits
   the bill, not the player). DESIGN 5.5 removes such limits by default at A3 and reads no reason; these three
   should be on A3's list of caps kept, each with its number.
7. **The base is the course, against two judges of three** (15.1). The reason is the reference player's one-turn
   search. It is an argument about what can be built and measured, not a result of play: no run put the course and
   Dusk on the same fights. *To overrule:* a round on Dusk, as 15.1 says.
8. **The gate's third part: walls and arrivals.** A hit by a thing the noise brought breaks a wall. The synthesis
   reads that as the chassis's damage step, not a write by `noise`. Defensible: a wall is there to be hit, the hit
   comes turns later, and `progress` (ore dug) is untouched.

## Findings for a fixer, worst first

1. **A spike's own cost is its block and little else; Struck Lode's is the other way round (P1).** `worst` 6.
   - On the starter, each spike arm loses *less* health than the starter alone: 13.7, 1.6, 9.2 and 18.4 against 20.3.
   - The three quiet spikes were told 1.3 to 1.6 arrivals a fight that never came, and lost 0 to 0.8 health a fight
     to those that did.
   - Struck Lode, the one loud spike, buys the searching player little (75.0% against 73.8% on the dev pool, 76.9%
     against 70.0% on the confirm pool) and costs the one-turn player 19 to 21 points on both.
   - The synthesis says this and makes it fork F1. But the decided default leaves three spikes with no bill that is
     paid, and the one measured alternative (ring by the number) was a trap.
   - *Missing:* one setting between the two, measured: health lost to arrivals beside the lift, in the arms and in
     the act in order. Rings carried to the act's count is the cheapest to try. Keep the upside as it is.
2. **Digging is measured on its cost alone, and loses wherever it is measured (LN4, L71).** `worst` 5.
   - The act in order has no forge, so ore buys nothing; the players price an ore at an assumed 4 health.
   - A player that digs every seam clears 42.5% of Fell acts against 100%. With the pin alone Stowe beats the Lode
     deck 12 times of 12 and no other deck once. Struck Lode triples the ore of a fight (18 against 6) for few wins.
   - So the first verb of the theme, and the archetype built on it, cannot be read from this simulation.
   - *Missing:* the forge's upgrade in the act in order (ore to tiers between fights), then 13.4 and the Lode arms
     read again. Or say in 13.7 and 19 that Lode and fork F3 cannot be read until the forge is played.
3. **On the Fell the dark costs about one health a fight, and nobody spends a block on a light (LN14 (5), LN4).**
   `worst` 5.
   - The synthesis has no measure of light. My probe, the leaf player, 12 dev seeds, decks with no light, every foe
     lit for nothing against as decided: the Fell's several-foe fights cost 1.0 to 1.5 health more in the dark
     (36 fights an arm, all won both ways); the Hall's ordinary and elite fights 6.1 to 9.1 more (60 an arm).
   - The starter with a Lampstone added, 25 dev seeds, the Fell: the leaf player laid it in 1 fight of 175, the
     searching player in 0 of 175. Several-foe fights there last about three turns.
   - Act 1 is what the owner plays first, and its house scene says "Keep a light by you." The example fight (9) has
     no light in it at all.
   - *Missing:* a cost of the Fell's dark that a light answers, or a plain statement that light begins to matter in
     the Salt; and an arm for it in the simulation (lit for nothing against as decided, by place).
4. **Rules the document leaves open and the simulation settles silently (L52).** `worst` 3.
   - A thing standing on the last block: is there still a face? The example builds a wall there on turn 3.
   - Struck Lode's ore: the simulation counts it as ore dug (Ring the Vein and `progress` read it) but not toward
     the act's count. The card says only that it "falls to the pack".
   - Drystone Wall "mends at each later Work", yet fired twice it mends in the Work it is built (example, turn 1).
   - *Missing:* one line each in section 2 or 3, and a promise in 16.2 for the first two.
5. **The copy probes are worded past what they measure (LN2).** `worst` 3.
   - "Order is worth 5 health or more" compares the chosen order with the *worst* order of the same cards, in leaf
     units: the bar is 10 points, which is 5 of Wren's health or one slate Pick's hit on a foe.
   - The blocks-as-energy player values each card alone, so it never lays a position card. The reference game's
     player orders cards and plays doublers.
   - LN2 still holds (my table above). *Missing:* the comparator and the unit wherever the shares are quoted (the
     report, 10, 13.2, 13.6), and a fairer reading beside them.
6. **`noise` is mapped without `check`, `tuning` and `rules` (the gate's first part).** `worst` 3. Its numbers (the
   step of a mark, the act's step, what a level adds) need `tuning`; "a tell at the next start, an arrival one or two
   turns later, acting a turn after" is an exact statement and needs a `rules` entry; the no-rime lint is its
   `check`. *Missing:* three rows in 6.2.
7. **Words that collide (LN7, L52).** `worst` 2.
   - The story's synthesis still says "whetstone" in three places (its sections 9, 10 and 13); section 10 calls it a
     plain word. The T2 referee found it. It is in this lane: change it to the hone.
   - Glare is a card, and "the glare" is the Noon Hall's dark. Ring the Vein makes no ring. The Heat-Hungry never go
     Hungry. *Missing:* a rename of the card or the term in each pair.

## Late notes

As `late-notes.md` stood at my last read: LN1 to LN19, 19 rows, unchanged since I started.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Held: three acts served by place. |
| LN2 | taken | Held: answered, on the synthesis's probes and on mine. |
| LN3 | taken | Held: answered. |
| LN4 | taken | Held verb by verb: finding 2 (dig), finding 3 (survive). |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. I read its copy checks and its list and repeated no reading. |
| LN7 | taken | Every name of the mechanic read against the list; finding 7. |
| LN8 | not mine | T2's story. Its run layer is checked under LN19. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Held clause by clause; readings 1 to 4. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Identifiers read in the document and in `sim.ts`: none carries the title or the hook. |
| LN13 | not mine | The shape of a story draft. |
| LN14 | taken | Its (3), (4), (5) held: answered, partly, partly. The rest is T2's. |
| LN15 | not mine | The shape of a style draft. |
| LN16 | taken | Its (1) and (4) held. The rest is T6's. |
| LN17 | taken | Held. My two probes took one slot of the worker lock each and wrote nothing in the lane. |
| LN18 | not mine | T6's third round. |
| LN19 | taken | Held clause by clause: the same fights are missing. |

## Decided in my seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| I ran two probes of my own on the synthesis's simulation | Read its outputs only | Two rows could not be judged from `results.json`: LN2 against a player who orders cards, and what a light is worth | Ignore the two tables; the scripts are in my notes to run again |
| P1 is "partly", not "contradicted" | Contradicted | The upside is kept and has no top, and a block for the fight is a cost of the spike's own; what is thin is the ring | Read finding 1 as a contradiction and send the stage back on it |
| LN2 is "answered" | Partly, on the Fell | 16.5% of the Fell's turns, and 18.9% with the bare starter, are turns a sequenced budget turn could stand in for | Ask for the Fell's share to fall further before T4 |
| The three limits of reading 6 are readings, not faults | Faults against L125 | DESIGN 5.5 finds and removes caps at A3; each here states a job | Have the revise remove them now |
| The same fights for five drafts (LN19) is left open, not sent to a fixer | A finding | Five rule sets would each need the same twenty fights written again; the drafts were blind | Order the run; it is a round of its own |
| `worst` runs from 1 to 10 | Another scale | The brief gives none | — |

## Done

- Read the synthesis whole, its report and notes, `sim.ts` where the rules and the probes are, `results.json`, the
  gate's words, the ledger's rows, BRIEF 5.10, DESIGN 5.5 and 6.1, design-generic A.2, the research's copy checks and
  its "Belongs to one game" list, the story's sections 5.3, 6, 7.4 and 13, and the judges on the course.
- Replayed the example, checked it by hand against the rules, and checked the document's figures against
  `results.json`.
- Ran two throwaway probes under the worker lock (turn kinds; the dark's cost and a Lampstone on the Fell).
- Held the result against every row the brief names and the bold rows, listed eight readings and seven findings.

## Open, worst first

1. **The contract is not built** (`T3-contract`, open). The gate's first part is not met as worded. `worst` 8.
2. **A spike's own cost** (finding 1). `worst` 6.
3. **The decks are past the foes.** Wins are at the ceiling on the Fell and near it elsewhere, so the starter arms
   cannot show a spike winning a fight, the kit moves one deck of four, and L123 waits on A4. `worst` 5.
4. **The dig's payoff and the Fell's dark** (findings 2 and 3). `worst` 5.
5. **No run puts the five drafts, or the course and Dusk, on the same fights** (LN19; reading 7). `worst` 4.
6. **The course does not widen before Act 3** (reading 1). `worst` 4.
7. **No `plan.ts`.** DESIGN 6.1 and the game's `brief.md` both name `bible/plan.ts` as T3's; the checks read another
   path (`T3-plan-path`, open). `worst` 3.
8. **The course on a composed screen** (`T3-course-screen`, open). `worst` 3.
9. **"The lampstone lantern"** (4.3) still sits beside the list's row for As We Descend's Lantern, as the T2 referee
   noted. The name is the story's. `worst` 1.

## Not done

- No code, document or ask was changed: I wrote this report and my notes only.
- The five drafts' simulations were not rerun.
- The synthesis's full run was not repeated; I replayed the example and ran two small probes.
- My probes ran on dev seeds only, with the leaf player (and the searching player for the Lampstone), at 36 to 175
  fights an arm: enough for a direction, not for a number.
- The JSON test of the gate's third part was not run: there is no module to run it on.
