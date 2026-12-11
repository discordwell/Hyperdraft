# T3 r5 p0 referee: three roads, held against the rows

The result held here is the synthesis's, in the gameplay lane and not committed:
`docs/yard/delve/mechanic/synthesis.md` (sections cited by number), its evidence in `synthesis/r5/` (`probe.patch`,
`X.json`, `arms.jsonl`, `routes/`, `trace/`, `probe/`, `README.md`), the report `results/T3/r5/p0/synthesis.md`,
and two asks in `asks.jsonl`.

**Verdict.** The round did what LN71 sent it to do, and its numbers are run, not argued: the patch applies clean,
and every measure I ran again came back to the digit. Two rival roads win whole runs on Hard, a run is won with
Drive Home never laid, and Drive Home deals a tenth or less of the damage in decks not built round it. No row placed
at this stage is contradicted on its words; one line placed later, the first minute's order line (LN30), is lost
and handed to T5, as LN65 provides. But my own arms show what the round's table does not: **each road is won from its
first-morning seed, and more of a road's own kind adds nothing (Cairns) or costs (walls)**. The count the player
is meant to arrange does not pay in whole runs. The two spikes the round left alone are worse than holding nothing.
Eight findings go to a fixer and thirteen readings to the owner, listed to be overruled before T4 builds on them.

## What the stage's text asks me to check

### The turn is not the reference game's, nor another game's of this yard

- **By structure: answered, unchanged.** No energy, no card played alone, one row committed at once. No rule
  completes a typed list (LN3): each road counts one kind and pays at every number from one.
- **By play on the meadow: the budget line holds, the order line does not.** I ran fork `fell-turn`'s runner on
  Hard on 300 confirm seeds. A budget turn could stand in for 4.4% of turns under the rule (5.2% as built). The
  order of a row beats a random order in **40.5%** (46.2% as built), on 41,326 turns. LN30's line is 44.8%. The
  document says so and leaves it to T5 by LN65 (finding 5).
- **By play below the meadow, for the smith: not read.** Temper reads the whole row, so the order of worked edges
  no longer matters. No measure of order was taken on a smith's Works (finding 5).
- **Another game of this yard.** Four Dollars spends energy and fills steps with symbols. The third game's turn is
  loudness, fright and a pen that shuts. Nothing in round 5 moves toward either.

### The simulation was run and not argued

All on my own scratch copy of the lane's `yard/` at `b466a9722`, with the trunk's packages and harness laid over
it and the published `probe.patch` applied, as `synthesis/r5/README.md` says. Each job held its slots of the worker
lock. Dev and confirm seeds, no frozen seed.

| What | The synthesis's | Mine |
|---|---|---|
| The patch on the lane's module | applies | applies clean |
| The smith from its seed, confirm seeds 0 to 199 | 58.0% [51.1, 64.6]; edges 95.3%, Drive Home 4.7% | the same, to the digit |
| The report's and 13.14's whole-run tables | 43 arms | each row I compared is in `arms.jsonl`, and each arm's raw rows are in its scratch |
| The routes measure, decided rule, the tool's seed 1 | `routes/decided-rule.md` | the same table, line for line |
| The first minute, confirm seeds 0 to 99 | 40.5% and 4.2% (draft-1's reading; not run by the synthesis) | 40.5% and 4.2% |
| The traces of 9.0 | four files | their numbers follow from the tier table; not replayed |

**On seeds the synthesis did not use** (confirm 200 to 399; the strong player, Hard, the decided rule, 200 runs).

| Deck, as the synthesis drafted it | Confirm 0 to 199 (its) | Confirm 200 to 399 (mine) | Both, of 400 |
|---|---|---|---|
| The cairn road | 66.5% | 60.0% [53.1, 66.5], 5 stalled | 63.3% [58.4, 67.8] |
| The mason | 56.0% | 57.0% [50.1, 63.7] | 56.5% [51.6, 61.3] |
| The smith | 58.0% | 54.5% [47.6, 61.3] | 56.3% [51.4, 61.0] |

The headline holds on unseen seeds. The cairn road's lead is 7 points, not 10.

**What each road is won by** (my arms; confirm seeds 0 to 199 unless marked; "paired" is seeds gained and lost
against the same road's seed alone, or against the row it names).

| Deck | Runs won | Paired |
|---|---|---|
| The bare starter (the synthesis's) | 14.0% | |
| **Cairn: the seed alone, no reward taken** | **53.0%**; 53.8% of 400 | |
| Cairn: the seed, and Cairns up to four | 51.5%, 4 stalled | 21 gained, 24 lost |
| Cairn: the seed, two Braces, two Swing Throughs, no further Cairn | 66.0% | 49 gained, 23 lost |
| Cairn: the synthesis's list (Cairns, Braces, Swing Throughs) | 66.5%; 63.3% of 400 | |
| **Mason: the seed alone, no reward taken** | **68.0%**; 67.5% of 400 [62.8, 71.9] | |
| Mason: the seed, and one more wall | 55.0% | 16 gained, 42 lost |
| Mason: the seed, and walls up to five | 57.0% | 21 gained, 43 lost |
| Mason: the synthesis's list (walls, Braces, a Topple) | 56.0%; 56.5% of 400 | 53 gained, 97 lost, of 400 |
| Smith: the seed, no card, edges forged after the wall (the synthesis's) | 58.0%; 56.3% of 400 | |
| Smith: the same, Drive Home forged after the wall, then the edges | 65.5%; 63.8% of 400 [58.9, 68.3] | 58 gained, 28 lost, of 400, against the row above |
| Smith: paying from its second worked edge (0, 3, 9, 18) | 36.5% | 6 gained, 49 lost, against the synthesis's arm |
| Light the Room added to the starter | 0.0% of 200; Act 1 cleared 92.0% | |
| Light the Room, two Lampstones, two Dazzles, two Braces | 1.5%; Act 1 85.0% | |
| Struck Lode added to the starter | 0.0% of 200; Act 1 81.0% | |
| Struck Lode, Burst the Vein, a Muffle, Picks, Braces | 5.5%; Act 1 76.5% | |

**Fights that end on the first Work** (from the synthesis's own run files, which it did not read for this, and
mine).

| Deck | The Act 1 boss | The Act 2 boss | The last boss | Every fight below the meadow | Works a fight there |
|---|---|---|---|---|---|
| The smith (its arm) | 32% | 28% | 21% (68% by Work 2) | 40% | 2.2 |
| The smith, Drive Home forged early (mine) | 20% | 21% | 15% | 36% | 2.2 |
| The cairn road (its arm) | 13% | 3% | 0% | 6% | 3.9 |
| The mason (its arm) | 0% | 0% | 0% | 2% | 3.6 |
| As built, the bare starter | 0% | 0% | 0% | 3% | 3.5 |

- **Argued, not run, and the document says so:** that a wider pool reads Drive Home and the Fold as arranged; that
  a person finds a road arranged; the share of the mason's Works that lay no card; the three-player simulation
  under the final rule.
- **Run, and said more strongly than the run gives:** "on the footing that wins most" (finding 1); "the cairn road
  is about ten points ahead" (finding 1); "one trace of three wins the Act 2 boss on its first Work" (finding 4);
  "each count multiplies with the ladder" (finding 4).
- **Made in the synthesis seat and seen by no judge:** Temper's count (worked edges) and the wall's first strike at
  a whole mend. No draft held either. Both are measured. This report is their first independent reading.

### The story's built things have their place

- Two roads count the story's own built things: the cairn and the drystone wall. The Hone, the Lampstone, False
  Dawn and the prop keep their rules and are no road's count (4.1).
- The story's open slot on the first morning ("What the three are is the mechanic's", story 6.2) is filled with
  the roads' seeds (4.3).
- One line of the story is now stale and is the story's to fix: its section 12 calls Raise the Fold, Light the
  Room, Temper and Struck Lode "the four things that stand and grow". Two of them now count, and Temper stands
  beside the course.
- "All three roads are fed from what was dug" (4.1) rests on Keld's bench making a Cairn or a wall from stone
  (12.1). The bench is not built, and no run used it: in every run a Cairn or a wall came from a seed or a reward.

## The gate, part by part

No check is registered, so this is for the session's judgment by hand, against the gate's words in `graph.ts`.

| Part | What I found |
|---|---|
| The module's contract fits | **Fits.** I read 6.1's round 5 table against `docs/yard/harness/X4-contract.md`. No member is added. Each count reads state the course keeps or the row it is handed. `feeds` is the module's own card data. Temper beside the course is the Lampstone's step. `scales` states three new words. One thing for T4: `search.grow` grows a row left to right, and a prefix is no longer final for its edges while a Temper stands. The contract does not ask that it be, and the search scores whole rows. |
| Three or more growth systems | **Met.** Five named (7); length, the row and a road's count multiply in one Work. One claim is too strong: for the smith the ladder adds and does not multiply once an edge is worked (finding 4). |
| The risk module writes none of the defining module's state | **Met by structure, unchanged.** Nothing of `noise` moves. Temper's ring is the course's `rang`, which `noise` hears as before. |

## The words that sent the run back

| Clause | Verdict | What I found |
|---|---|---|
| LN44: Drive Home stays strong | **answered** | 11M at four Cairns; 15.05 with three by the routes measure. |
| LN44: it stops being free: its count is something the player builds or chooses | **answered on its letter; read another way in play** | The count is Cairns standing, one of his own examples. The bare starter wins 14.0%. But one Cairn taken on the first morning, and no other card, wins 53.8%, with Drive Home 64% of the damage (reading 1). |
| LN44: at least two more routes stand beside it and Temper | **partly** | One more, the mason. The other two named archetypes lose (finding 2; reading 2). |
| LN44: each needing different partners, so two strong decks do not look alike | **partly** | The three strong decks are the starter and one or two seed cards. More of a road's own kind does not lift it (finding 1). |
| LN44: a scaler is proved with its partners and fails if it clears the line with filler alone | **partly** | Alone, each reads under the line. No hand without a Cairn starts Drive Home. The tool's verdict is still pool-fed for both, and it counts 0 arranged routes where round 4 counted 1 (finding 3). |
| LN71: the mason's and Temper's routes win whole runs on Hard in the strongest player's hands | **answered** | 56.5% and 56.3% of 400 as drafted; 67.5% and 63.8% on the better footing I found. |
| LN71: a run is won without Drive Home | **answered** | Never laid: the mason 51.0%, the smith 54.0% (its arms). |
| LN71: a deck not built round it does not get most of its damage from it | **answered** | 10% and 5% in its arms; 21% and 14% in my stronger mason and smith. The bare starter gets 49%. |
| LN71: each route's share printed | **answered** | 13.14. |
| LN71: every other rule left as it stands | **read another way** | Reading 4. |
| LN70: a check finds one ability far stronger than the rest and fails the build | **partly** | No check exists (ask `LN70-holder`). 15.0 item 7 says what it should read, and the never-laid arms are that reading by hand. It is T5's by its placing. |

## The rows this brief names

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L13-story` | **answered** | The story is the base. Its slot is filled; one of its lines is stale (above). |
| `L13-style` | **answered** | Nothing of the look moves. Temper beside the course needs a place on the screen, as the Lampstone does (ask `T3-lamp-beside`, still open). |
| `L17` | **answered** | One defining mechanic, `course`, decided before the content. |
| `L5` | **answered** | No reading repeated. |
| `L21` | **answered as a list for A3** | 7.1: one keepsake lifts each road's constraint. None is built or measured. |
| `L25` | **partly** | Five archetypes are named. Three win (finding 2). |
| `L26` | **read another way** | Reading 9. And in whole runs a second and third of a road's kind is not better than the first (finding 1). |
| `L27` | **answered, unchanged** | 17.1. Round 5 adds no status. |
| `L28` | **answered as a seed for A3** | 7.1: a tier for each different road's kind in play. Not measured. It pays for holding one of each of three kinds; A3 should hold it against LN3. |
| `L42` | **answered, unchanged** | A lost fight ends the run. |
| `L75` | **answered** | No count counts down, and no changed card fires on an announced turn. |
| `L76` | **partly** | The three roads no longer grow by the Works. Struck Lode still shakes an ore loose at every Work, and both spikes left still grow by the Works. The base has this; the document reports it. |
| `L80` | **answered** | No figure of a reference game is used as a line. |
| `L133` | **answered** | The snowball is steeper. The smith's goes off on the first Work (finding 4). |
| `P1` | **partly** | The cairn road and the mason pay in blocks, and the cost is real: past the seed it outweighs the upside (finding 1). The smith's stated costs are thin: the ore is not scarce (about 12 raises a run, and raising Drive Home before the edges wins more), and the ring costs a point and a half. Its real cost is no defence. The two spikes left pay a block and a ring for no upside (finding 2). |
| `P17` | **answered** | The synthesis ends with done and open and offers no automation. So does this report. |
| `B5.14-office` | **answered, one part read another way** | The bunk, the bench and the door are stops at a fight's cost, the same in every act (12.1). The raise stays after every fight won (reading 13). |
| `LN4` | **answered** | Dig and craft are the smith's road. Build is two roads. The night is the dark, unchanged. The bench that turns dug stone into a road's kind is not built (above). |
| `B5.25-kind` | **answered in its verbs; thin in one** | No name is the founder's. As a deckbuilder the deck is the thin part: past the seed, reward cards add about ten points to one road, cost another eleven, and the third takes none (finding 1). |
| `B1.4-risk-relics` | **answered as a list for A3** | 7.1: one keepsake softens the noise's cost, one raises the dig's upside. Not built. |

## The late notes placed at this stage, and those that reach it

| Row | Verdict | Where, or what is missing |
|---|---|---|
| LN2 | **answered on the meadow; not read for the smith** | Finding 5. |
| LN3 | **answered** | A count of one kind, paid from one. |
| LN10 | **partly** | The bench stands. Its "random, greedy and searching player" comparison is draft-1's, not run under the final rule, which the document says. |
| LN17 | **answered** | Measured with the harness's own tools. Two gaps filed as asks, not worked round. |
| LN19 | **answered, with one note** | Five drafts, three judges, one footing. Two of the three decided rules were made after the judges read (above). |
| LN20 | **answered** | The base stands. The new limit has its job and number (8.1). |
| LN30, LN65 | **partly; T5's** | The order line reads 40.5% on 300 seeds. Finding 5. |
| LN43 | **partly** | The strong player clears Act 1 in 98.5% to 100% from every seed. The blind first run with a seed was not read (finding 8). |
| LN45 | **not this stage's; made harder** | The smith fells the last boss on its first Work in 15% to 21% of the runs that reach him (finding 4). A4 cannot make him act every turn against that. |
| LN48, LN50 | **answered** | The rules stand, the names are the story's, the starter's scaler changed in its count. Reading 4 lists what was added. |
| LN51 | **read another way** | Reading 7. |
| LN52, LN53 | **answered, unchanged** | The first hand and the light are as built. |
| LN57 | **answered** | 6.1 states each changed card's `scales` words. |
| LN58 | **answered** | The scaler's height is not cut. The routes measure cannot read a forged card (ask `T3-routes-tier`). |
| LN63 | **partly; A3's** | Read at the tool's seed 1 over 96 hands, on the probe pack. Reading 11. |
| LN12, LN7, LN1 | **answered** | No identifier carries the title. No new name. Three acts by place. |

## The bold rows, and others I held it against

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L124: something that pops off, no narrow condition | **answered for three; not for two** | The three roads go off. Light the Room and Struck Lode do not in real fights (finding 2). |
| L122: scaling from several systems that combine | **partly** | Length, the row and the count multiply. The ladder stops multiplying for the smith (finding 4). In whole runs the count is not climbed (finding 1). |
| L123: enemies grow by act | **not this round's** | No foe moved. The Old Country is where every road loses its runs. |
| L125: no cap only for safety | **answered** | No cap on a count. "Two Folds do not add up" limits copies of the scaler and has its job in 8.1. |
| L9, L62 | **answered** | The gate's second and third parts. |
| L52: the text says what the game does | **nine sentences** | Finding 7. |
| L66, L129: trust no number until the harness plays well | **the heart of finding 1** | The pilot plans one Work and walks each road through probe terms at a quarter weight. Whether a third Cairn is worthless or only unplayed by this pilot is not known. |

## Read another way

Each is defensible. Each could be overruled before T4 builds on it. The first four matter most.

1. **LN44, "each way has to be arranged", is read as "each road counts a kind", with the road's scaler and its first
   partner handed over on the first morning.** In play the pick is the road. The seed alone, with no reward taken,
   wins 53.8% (cairn), 67.5% (mason) and 56.3% to 63.8% (smith); the bare starter wins 14.0%. The other reading: a
   road is found and built during the run. *To overrule:* the seed is the scaler without its partner, or the three
   go back to keepsakes (4.3); or each count pays from its second (`driveSteps`, `foldSteps`, `temperSteps`: the
   smith then wins 36.5%).
2. **LN44, "at least two more routes beside it and Temper", is read through LN71 as the mason and Temper.** That is
   three ways. His rule's words give four. The two archetypes left, Lamplight and Lode, win 0% to 5.5%. *To
   overrule:* send Light the Room and Struck Lode to this stage by name, with the counts section 8 names.
3. **LN44, "stops being free", is read as "the starter's own Cairn pays 2M and no more".** The starter still holds
   the scaler and its first step, so every run starts one step up the cairn road. `bold.one-route` fails by
   construction, and the stage asks the harness to read a ride by damage. The band's own note in
   `yard/harness/targets.ts` names this case: "a route the starter itself carries rides every deck". *To overrule:*
   15.0 item 2: Drive Home counts a kind the starter lacks, or leaves the starter. Both owe Act 1 read again.
4. **LN71, "every other rule left as it stands", is read strictly for the two spikes and loosely for what the roads
   needed.** Added beyond the three counts: a wall's first strike under a Fold; Temper standing beside the course
   and reading the whole row; the first morning's seeds in place of three keepsakes; a fifth archetype; card data
   that names a kind; two leaf terms. Each is in section 18 with its switch. *To overrule:* any one by its switch.
5. **Temper reads the whole row, so a worked edge raises an edge to its left.** It is the one rule of the course
   that reaches left, and 2.4 still says no card does. The reason given: counting to the left would pay the edge
   laid last, his named fault. It was not measured either way. *To overrule:* count to the left in `work.ts`;
   promise 29 says which.
6. **A worked edge is any edge above stone, for the whole run.** The bar does not rise with depth. The one arm that
   raised it by place won 0.0% on a drafted deck. With the bar fixed, the count is bought by the end of Act 1 (4.2
   worked edges at the Act 1 boss) and deeper ore buys the smith little (finding 4). *To overrule:* fork
   `temper-step`, arm `bar-by-place`.
7. **LN51, "two drafted decks that beat the bare starter", is read as the seed decks.** Past the seed, what was
   drafted adds 10 points to the cairn road (the Braces and Swing Throughs, not the Cairns), costs the mason 11,
   and the smith takes nothing. *To overrule:* ask for the lift over the seed alone.
8. **LN70's part here is read as "say what the check reads and pass it by hand".** Nothing fails a build yet.
   *To overrule:* T5 builds a stand-in check before the slice.
9. **L26 is read as rising counts and two Swing Throughs; its deck-manipulation case is two removals at Tansy's,
   which waits on A1.** No card of the pool draws, orders or searches the deck. *To overrule:* ask for a card that
   does, in the pool's seeds.
10. **"The strongest player's hands" is read as the balance read's strong player with the wall forged early and a
    fixed take list.** My arms move a road by 8 to 11 points with another list or forge order, as much as the gap
    between roads. *To overrule:* read each road on the best of several footings.
11. **LN63's twelve seeds are read as A3's; this round read seed 1 over 96 hands.** The trunk's measure reads hands
    one by one, so the seed matters less than it did. *To overrule:* run seeds 2 to 12 on the probe pack now.
12. **LN30's order line is neither held nor let fall: it goes to T5 open.** LN65 places it there. The rule costs it
    6 points. *To overrule:* a first foe that asks for an order is added here, with the line read again.
13. **`B5.14-office`'s upgrade is read through LN28:** the raise is offered after every fight won and its scarcity
    is ore. Ore is not scarce for a strong player: 12 to 17 raises a run. *To overrule:* the raise becomes a stop.

## Findings for a fixer, worst first

1. **A road is won from its seed, and more of its own kind does not lift it (LN44, LN51, L26, P1, L129).**
   `worst` 8.
   - The tables above. The cairn seed alone wins 53.8% of 400. Cairns up to four on top: 51.5% against 53.0% on the
     same seeds, 21 gained and 24 lost. Two Braces and two Swing Throughs with no further Cairn: 66.0%, 49 gained
     and 23 lost. So the cairn road's drafted lift is cards Drive Home does not count.
   - The mason's seed alone wins 67.5% of 400. One more wall: 55.0%. Walls up to five: 57.0%. The synthesis's list:
     56.5%. Each is beyond the noise when paired by seed. The kind the Fold counts costs the mason about 11 points.
   - The smith takes no card (the synthesis says so). Raising Drive Home before its edges lifts it from 56.3% to
     63.8% of 400, so the edges-first order is not the footing that wins most.
   - On the better footing the three roads read 63% to 68%: level. "The cairn road is about ten points ahead"
     (19 item 7; the report's open 4) does not hold.
   - What it means: the rise (1, 3, 6, 10) is the round's one idea, and "the road is the second, third and fourth
     Cairn" (section 3). In whole runs nobody climbs it. The heights of sections 7 and 8 are true as arithmetic
     and unshown in play.
   - Why, as far as I read it: a third Cairn or wall holds a block with no defence on a course of four to six, and
     every such run is lost in the Old Country. The pilot may also be at fault: it plans one Work and prices a
     partner at a quarter weight (L129).
   - *Missing:* each road's seed alone and each road with only its own kind drafted, in 13.14. The report's
     headline table restated on them. Then one of two: a rule or a leaf under which the second drafted Cairn and
     wall lift their road (the probe's `routeTerm` and the first hand are the switches at hand; neither was read),
     or the plain statement that a road is its seed, for the owner to accept or send back.
2. **The two spikes left are not ways to win; they are worse than nothing (LN44, L124, L25, P1).** `worst` 6.
   - Light the Room added to the starter: 0 wins of 200, Act 1 cleared in 92.0%. Struck Lode: 0 of 200, Act 1 in
     81.0%. With their own cards: 1.5% and 5.5%. The bare starter wins 14.0% and clears Act 1 in 100%.
   - The document calls them self-starting, from the routes measure's fights at ten times the health. In real
     fights of three to four Works one more a Work never arrives. draft-2 said this; the synthesis quotes it (14.0)
     and still lists five archetypes (17.2, 17.6).
   - A spike held from the first fight lowers the strong player's Act 1 by 8 to 19 points. It is a rare reward in
     the pool the owner will play, and it is a trap.
   - *Missing:* their whole-run rows in 13.14; "three roads win; two archetypes do not" in sections 8 and 17; and
     the maintainer's word on whether their counts wait for A3 (reading 2).
3. **By the harness's measure as it stands the rule counts no arranged route, and the pool that would mend it has
   a number the document does not give (LN44, LN63).** `worst` 6.
   - My run of the tool is the published table: 0 arranged routes, Drive Home and the Fold pool-fed, Temper dead.
     `routes.count` wants more than one. Round 4 read one.
   - From 13.14's own hands: a hand with one Cairn always starts Drive Home, and no hand without one does. So a
     pool shows it under a fifth at 96 hands only if one card in about thirty that are no scaler feeds Cairns. For
     the Fold, 5 of 79 hands with no wall start it too, so it needs about one in sixty. A second card that says
     `feeds` undoes either. 17.6 says "few enough" and 6.1 invites a second card to a kind.
   - Three things must land for the bands to read what whole runs show: a ride read by damage, the lab at forged
     tiers, and that pool. Two are asks to the harness that may be declined.
   - *Missing:* the two numbers in 17.6. The Fold's first step read in whole runs (the lever 19 item 4 names). The
     maintainer's answer on `T3-rides-by-damage` and `T3-routes-tier` before T4 builds, since 15.0 gives the way
     back for each.
4. **The smith's step ends fights on the first Work, and the ladder stops mattering to it (LN45, L122, LN10).**
   `worst` 5.
   - The table above: bosses fall on its first Work in 21% to 32% of runs, 40% of all its fights below the meadow
     end there, and the Act 1 boss, which no deck felled on Work 1 as built, falls in 32%. The document says "one
     trace of three" (19 item 6); the count was in its own run files.
   - Temper's lift is tiers past the top, ten a tier. Three worked edges take a bluesilver Pick to 184. The same
     Pick at roots-metal hits 204. So the ladder's jump, "the run's own spike" which 8 says "is the smith's road
     most of all", adds a tenth. Section 7's "each count multiplies with the ladder" is true of Drive Home and the
     Fold and not of Temper.
   - *Missing:* the first-Work shares in 13.14 and as fork `temper-step`'s `as-decided` reading of its measure
     (b); the two sentences corrected; a word to A4 that the last boss does not get a turn against this road.
5. **The order line is lost, and the smith's row was never read for order (LN30, LN2).** `worst` 5.
   - The meadow on 300 confirm seeds: 40.5% under the rule, 46.2% as built. By deck: the starter 43.2% (51.3% as
     built), the meadow's mason 34.9% (44.6%), edge 45.6% (49.4%).
   - Below the meadow, a smith's Work is which worked edges fit the free blocks. Their order changes nothing but a
     Chisel's one tier and a Swing Through. That is the nearest this game comes to a budget turn, and no measure
     was taken there.
   - *Missing:* the meadow's line is T5's by LN65. For the smith: the two lines of fork `course-length` read on a
     smith's deck in the caves and the Old Country, beside the arm that counts to the left (reading 5).
6. **The whole-run table is one take list and one forge order a road (L129).** `worst` 4.
   - Finding 1's numbers: a road moves 8 to 11 points with another list or order. The report says "on the footing
     that wins most".
   - *Missing:* each road on at least two lists and two forge orders, the best printed; the sentence corrected.
7. **Words (L52).** `worst` 3.
   - 6.1, round 5's table, `endTurn`: "a Brace added to the right raises them". That is the Brace arm's rule. Under
     the decided rule it is a worked edge.
   - 2.4: "No card changes a card to its left" stands beside Temper's whole-row read. Section 11: "what a prefix of
     the row fires is final".
   - "None pays for where its scaler is laid" (On one page, 8, 14.0). A Cairn left of Drive Home raises it a tier,
     as section 3 says, so Drive Home still wants the block right of its Cairns.
   - Section 7: "Each count multiplies with the ladder". Section 8: "It is the smith's road most of all".
   - 13.14 and the report: "the footing that wins most"; 19 item 7: "about ten points ahead"; 19 item 6: "one
     trace of three".
   - Section 8's table says of the two spikes "(it starts by itself)" with no word that they lose.
   - The story's section 12, "the four things that stand and grow": the story's line.
8. **Act 1 with a seed was read for the strong player only (LN43).** `worst` 3.
   - The seeds are new, and they change Act 1 from its second fight. For the strong player the mason loses 2.3
     health a fight on the meadow where the as-built starter lost 7.5, and the Great Tor falls on the first Work
     in 12% to 32% of runs with a cairn or smith seed. The owner approved a curve where a blind first run loses.
   - *Missing:* the two shipped players' Act 1 with each seed, beside as built. T5 can read it.

One line for the base: 5 of 200 cairn runs stalled on my seeds and 2 on the synthesis's; a fight that never ends is
A1's (LN55).

## What was carried and what was dropped, checked

I checked the lane: one document changed, the drafts' files, one folder added, no code, nothing committed.

- **Carried rightly:** the turn, the seam, the tiers, the noise, the dark and `light.order`, the forge and its
  prices, the first hand, the meadow's sizes, the forks' arms, the limits of 8.1, "the other way".
- **Changed, as LN71 asks:** the three counts.
- **Changed beyond LN71's words:** reading 4's list.
- **Dropped rightly:** round 4's count of every thing standing, and its reading that one arranged route was enough.

## Late notes

As `late-notes.md` stood at my last read: LN1 to LN71, 71 rows. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Held: three acts by place. |
| LN2 | taken | Held by structure and by my run of the first minute on 300 seeds: finding 5. |
| LN3 | taken | Held: one kind a road, no typed list. |
| LN4 | taken | Held verb by verb in the rows' table. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | Held: round 5 adds no name. |
| LN8 | not mine | T2's story. |
| LN9 | not mine | T6's; withdrawn in part by LN48. |
| LN10 | taken | Held: the bench stands; its three-player comparison is draft-1's. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Held on its letter. |
| LN13 | not mine | The shape of a story draft. |
| LN14 | taken | Its (3) and (4) held under "the story's built things". |
| LN15 | not mine | The shape of a style draft. |
| LN16 | not mine | T6's. |
| LN17 | taken | Held. My runs used the harness's runner and measure in a scratch copy, under the worker lock. |
| LN18 | not mine | T6's. |
| LN19 | taken | Held: five drafts, three judges, one footing; two decided rules were seen by no judge. |
| LN20 | taken | Held: the base stands. |
| LN21 | taken | I stopped for nothing. Each reading says how to overrule it. |
| LN22 | not mine | G1's and G3's. |
| LN23 | not mine | T4's forks. |
| LN24 | not mine | T4's. |
| LN25 | not mine | T7's. |
| LN26 | not mine | T4's. |
| LN27 | taken | Its two lines read by me on 300 confirm seeds: finding 5. |
| LN28 | not mine | A1's. Its forge after every fight is reading 13. |
| LN29 | not mine | A2's. Findings 1 and 6 are evidence for it. |
| LN30 | taken | The order line as a measure not to lose: finding 5. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. The Great Tor on a first Work is in finding 8. |
| LN33 | not mine | T7's. |
| LN34 | not mine | The synthesis wrote no string a player reads, and neither did I. |
| LN35 | not mine | T5's. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. |
| LN41 | not mine | A4's. |
| LN42 | not mine | A2's. Every run I read is the strong player's. |
| LN43 | taken | Held for the strong player; the blind first run with a seed is finding 8. |
| LN44 | taken | Held clause by clause: findings 1, 2 and 3; readings 1, 2 and 3. |
| LN45 | not mine | A4's. Finding 4 is evidence for its (1). |
| LN46 | not mine | A1's. |
| LN47 | not mine | G1's. |
| LN48 | taken | Held: the rules stand; reading 4 lists what was added. |
| LN49 | taken | Each open item carries its asks and its band. |
| LN50 | taken | Held clause by clause. |
| LN51 | taken | Held: reading 7, finding 1. |
| LN52 | taken | Held: the first hand is as built; A2's by LN66. |
| LN53 | taken | Held: the light is unchanged. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. Stalled cairn runs are reported for it. |
| LN56 | not mine | A2's. |
| LN57 | taken | Held: 6.1 states the changed `scales` words. |
| LN58 | taken | Held: the height is not cut; the forged case waits on `T3-routes-tier`. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | not mine | Round 4's fence, which this round replaces. |
| LN63 | taken | Held: reading 11, finding 3. |
| LN64 | not mine | T4's leaf. |
| LN65 | not mine | T5's. Finding 5 gives it the line on 300 seeds. |
| LN66 | not mine | A2's. |
| LN67 | not mine | T4's. |
| LN68 | not mine | T7's. |
| LN69 | not mine | G1's. |
| LN70 | taken | Held: partly, in the clause table; reading 8. |
| LN71 | taken | Held clause by clause in the clause table. |

## Decided in my seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| I ran 19 whole-run arms, the routes measure and the first minute myself, in my own scratch copy | Read the synthesis's outputs only | Its table could not say what a road is won by, and two of its rules were read by no judge | Ignore my tables; the scripts are `probe/batchR.sh`, `batchR2.sh`, `batchR3.sh` in my scratch folder |
| LN44 is "partly", not "contradicted" | Contradicted: a road is one pick and the tool counts no arranged route | On its letter the count is a kind the player builds, one of his own examples | Read finding 1 as a contradiction and send the seeds or the counts back |
| Finding 1 has `worst` 8 | A lower mark, as a matter for A3's pool | It is the round's own claim that the count is arranged, and the owner's words are about exactly this | Send it to A3 by name |
| The take lists for Lamplight and Lode are mine | The meadow's deck lists from `players/decks.ts` | The synthesis ran neither archetype | Run them on other lists; the seed-alone arms need no list |
| I filed no ask and changed no document | An ask for the story's stale line; corrections in the document | The brief gives me my report and my notes | The fixer files and corrects |
| `worst` runs from 1 to 10, as earlier rounds used it | Another scale | The brief gives none | |

## Done

- Read the brief, `worker.md`, the late notes (three times), the synthesis's report, the document's round 5 parts
  (the head, 2.4, 3, 4, 5, 6.1, 7, 8, 9.0, 10, 11, 12.1, 13.14, 14.0, 15.0, 16.0, 16.2 to 16.4, 17, 18, 19), the
  evidence folder and the patch's switches, the rows judge's tables, round 4's referee report, the gate's words,
  the step-back row, the routes targets, the asks, and the ledger rows the brief names.
- Built my own copy, applied the patch, and reproduced the smith's arm, the routes table and the first minute.
- Ran 18 more arms of 200 runs, and the first minute on 300 confirm seeds as built and under the rule.
- Read the synthesis's raw run files for fights won on the first Work.
- Held the result against every row the brief names, the late notes, and the bold rows. Listed thirteen readings
  and eight findings.

## Open, worst first

1. **A road is won from its seed; its own kind does not lift it** (finding 1). Asks: none. Band: none. `worst` 8.
2. **Two of five archetypes lose with their spike** (finding 2). Asks: none. Band: none. `worst` 6.
3. **`bold.one-route` fails by construction while a ride is read by holding.** Asks: `T3-rides-by-damage`. Band:
   `bold.one-route`. `worst` 6.
4. **The routes measure reads no arranged route on the pack, and the Fold needs a very wide pool** (finding 3).
   Asks: `T3-filler-partners`. Band: `bold.spike-proved`. `worst` 6.
5. **The routes measure cannot read the smith's road.** Asks: `T3-routes-tier`. Band: `bold.routes`. `worst` 5.
6. **The smith's step and the ladder** (finding 4). Asks: none. Band: none. `worst` 5.
7. **The order line, and the smith's row unread** (finding 5). Asks: none. Band: none. `worst` 5.
8. **No check finds one ability far stronger than the rest.** Asks: `LN70-holder`. Band: none. `worst` 4.
9. **The table's footing** (finding 6). Asks: none. Band: none. `worst` 4.
10. **Words** (finding 7). Asks: none. Band: none. `worst` 3.
11. **Act 1 with a seed for a blind first run** (finding 8). Asks: none. Band: none. `worst` 3.
12. **Temper beside the course has no place on a screen yet.** Asks: `T3-lamp-beside`. Band: none. `worst` 2.

## Not done

- No code, document or ask was changed: I wrote this report and my notes only.
- The dev-seed arms that reached the rule (33 of the 43) were not rerun; I checked their rows in `arms.jsonl`.
- The traces of 9.0 were not replayed.
- The routes measure was read at the tool's seed 1 only.
- The smith's row was not read for order, and the arm that counts to the left was not built.
- The shipped players were not run.
- No better rule was looked for: I measured what each road is won by and did not look for the count that mends it.
- No person has played the rule.
