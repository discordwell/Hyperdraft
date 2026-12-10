# T3 r3 p0 revise: the course, under its new names, with a scaler that is built

The owner sent the run back to the story and the look and said the mechanic stands (LN48). So the course stands.
This round renames it for *The King Below*, changes the starter's scaler as LN44 asks, and decides the two options
LN52 and LN53 put to this stage. Nothing else moved.

**The one decision that matters.** Drive Home hit M more for each fire before it in the Work. It now hits **M, and 2M
more for each thing standing on the course**. A card laid before it adds nothing. A wider row adds nothing. Each
thing it counts keeps a block for the fight.

Everything is in the gameplay lane (`yard-trunk-lanes/gameplay`) and is not committed:

- `docs/yard/delve/mechanic/synthesis.md`: the mechanic, revised. It opens with "What round 3 changed": one row for
  each thing asked, and the table of names, old to new. Section 13.12 holds round 3's measures.
- `docs/yard/delve/mechanic/synthesis/r3/`: `results-r3.json` (every number below), `probe.patch` (the switches the
  measures ran on), `run.sh` (every command), the probe scripts, and `example-r3.txt` (the first fight under the rule).

**No file of the game's code is changed.** The module and the pack are as T5 left them. Round 3 was measured in a
scratch copy of the lane's `yard/` with `probe.patch` applied. T4's next round builds the rules from the document:
section 16.1 lists the six things it owes.

In the run folder: two lines appended to `asks.jsonl`, my notes, this report.

## The gate, part by part

No check is registered, so this is for the session's judgment by hand, against the gate's words in
`yard/harness/graph.ts`.

| Part of the gate | What round 3 did | Where |
|---|---|---|
| The module's contract fits (`docs/yard/harness/X4-contract.md`) | Kept. Round 3 asks for nothing the contract lacks. Drive Home's new count is one more count in the course's own card data (it reads the course's own state). A Lampstone leaving its block in every place is the built rule with the place dropped from one condition. The order of a foe's moves is the enemy's own content, which `observe` already does not hide. The `scales` entry (LN57) changes for one card. | 6.1; 16.1 |
| Three or more growth systems | Five, as before. The fourth, what stands, now multiplies with the ladder and the row through the starter's scaler. | 7 |
| The risk module writes none of the defining module's state | Unchanged by structure. `noise` reads nothing new and writes nothing new. | 6.3 |

## What changed, what asked for it, and what was kept

| Part | Kept or changed | Why |
|---|---|---|
| The turn: the course, width as cost, one Work left to right, built things, the seam's face, tiers, noise | **Kept**, every rule and number | LN48: "the mechanic stands". LN50: it keeps its rules |
| Every place's, foe's, card's and term's name in the document | **Changed** to the story's (its section 12) | LN48, LN50. One card is renamed, Pail of Daylight to False Dawn. Keys and ids stay |
| Drive Home's rule | **Changed**: M, and 2M more for each thing standing on the course | LN44, LN50, LN51 |
| Drive Home's name | **Kept** | The owner names the card by it; the story left the name to this stage and offers *Crosscut* |
| The starter's ten cards | **Kept** | It already holds the three built things the scaler counts |
| The Lampstone | **Changed**: it leaves its block after the Work it is laid in every place, not on the meadow alone | LN53 |
| What the dark hides | **Changed**: it never hides the order of a foe's moves (rule `light.order`) | LN53 |
| The first hand: two built things | **Kept**. LN52's option measured and not taken | LN52 says "if the stage takes it"; reason and numbers below |
| The four spikes, the forge, the ladder, the three limits, the forks | **Kept** | Nothing asked |
| Sections 13.1 to 13.11, round 2's simulation | **Kept as measured**, names only | The simulation was not run again: it has no Cairn, Drive Home or snap. Round 3's question is about a card only the built module has |
| The module, the pack, the tests | **Kept**, untouched | The stage's work is the document; T4 builds it |

## The numbers, beside the ones they replace

All on the built module. The strong player is the balance read's (`yard/notes/delve-balance/drive.ts`: the engine's
searching player at a beam of 60, ore priced three times, Drive Home forged first), whole runs on Hard. Dev seeds 0 to
199 for the work, confirm seeds 0 to 499 for what was decided. Each arm held its slots of the worker lock.

**The scaler's candidates** (the bare starter; dev seeds 0 to 199; the first minute is fork `fell-turn`'s own runner on
Hard, 700 fights, whose two lines are in the fork's `direction`):

| Drive Home hits M, and | Strong player: Act 1, wins | Order beats a random order | A budget turn could stand in | The Tor, with the starter | Newcomer's Act 1 |
|---|---|---|---|---|---|
| M more for each fire before it (as built) | 98.0%, 63.5% | 47.9% | 2.7% | 85% | 54.6% |
| M more for each edge fired before it (the read's change 1) | 64.5%, 12.0% | 40.1% | 2.5% | 5% | |
| M more for each thing standing | 91.0%, 24.0% | 41.8% | 2.0% | 20% | 29.2% |
| **2M more for each thing standing on the course (decided)** | **99.5%, 69.0%** | **45.3%** | **2.4%** | **90%** | **64.6%** |
| 2M more for each card or thing to its left that raises it | 98.5%, 68.5% | 45.6% | 2.5% | 100% | |

**The decided rules on confirm seeds 0 to 499** (the scaler and the Lampstone's rule together; paired by seed):

| Deck | Wins, with its 95% interval | Seeds gained, lost against the bare starter |
|---|---|---|
| The bare starter, as built | 68.6% [64.4, 72.5] | |
| The bare starter, round 3 | 66.4% [62.1, 70.4] | 48 gained, 59 lost against as built: the same level |
| + Raise the Fold | 75.0% [71.0, 78.6] | 89, 46 |
| + Brace | 72.8% [68.7, 76.5] | 71, 39 |
| + Raise the Fold and a Brace | 77.2% [73.3, 80.7] | 103, 49 |

So LN51's ask is shown: three drafted decks beat the bare starter for the best player, each beyond the noise of its
pairs.

**The first minute, as built then round 3:** on Hard 47.9% and 2.7%, then 45.3% and 2.4%. On Regular 50.2% and 2.2%,
then 47.4% and 2.4%. Both lines hold on both.

**The light below the meadow** (LN53; the reference player, Hard, 20 dev seeds): a light is laid in 25.4% of the Old
Country's fights as built and 96.0% under round 3 (0.8% then 88 to 98% for the three decks whose light is a
Lampstone), and in 58.4% then 80.2% of the caves'. Health a fight: the Old Country 59.0 then 59.8, the caves 32.7 then
31.9.

**The first hand below the meadow** (LN52; the bare starter, dev seeds 0 to 199): two built things, as built, 63.5%;
a wall dealt first, 77.5%; three built things, 83.0%. Under round 3's rules: 65.5%, 79.0%, 89.0%.

## Why these choices

- **Things standing, not edges.** The read's change 1 counts the edges fired before it. Measured, it breaks Act 1 for
  the best player: 64.5% cleared against 98.0%, and the Tor won in 1 fight of 20. It is also still a card laid last,
  fed by Picks, which the owner named as the fault.
- **Two M a thing, not one.** One M a thing is the honest small rule. It clears Act 1 in 91% of the strong player's
  runs against 98%, takes the newcomer's Act 1 from 54.6% to 29.2%, and loses the first minute's order line (41.8%).
  LN43 says no stage hardens Act 1.
- **On the course, not beside it.** A Lampstone beside the course holds no block. Counting it is a count with no cost
  (P1).
- **Not the raisers.** Counting what raises it holds every line. But its partners are Temper's own cards, so the two
  scalers would be one deck, where LN44 asks for decks that do not look alike.
- **The first hand, not taken.** With the new scaler the starter's three built things are Drive Home's whole count.
  A first hand of three deals them at the start of every fight below the meadow: 89.0% of Hard runs won with no card
  taken. That makes the scaler free again. LN45 (2) gives A4 the choice between the opening hand and the fights' first
  moves, so both measured forms go to A2 and A4.

## What the measures show that is not good news

1. **The read's "no drafted card lifts the bare starter" was partly its player.** The module's `value` pays less for a
   row that hits harder while something strong stands (the read's own finding 9). With a Raise the Fold drafted, the
   read's player wins 43.5%. With the leaf mended it wins 76.5%, as built. So a drafted deck already beat the bare
   starter as built. The new rule keeps that and did not cause it.
2. **Every round 3 measure uses a mended leaf**, a change to the player and not to the rules: what stands is worth at
   most half the foes' health at the leaf's price. As built it moves nothing: 64.0% then 63.5%, 15 seeds gained and
   16 lost. Without it the Lampstone's new rule stalls the read's player in 40 runs of 200. T4 must mend `value`
   before any gate reads the reference player under round 3's rules.
3. **Hard's level did not move.** The bare starter still wins about two runs in three with no card taken. The rule
   changed what the scaler's height comes from, not how high the bare starter gets.
4. **The order line holds by half a point on Hard** (45.3% against the line), and the first fight with the bare
   starter fell from 45.9% to 33.7%. T7's slice opens on that fight.
5. **Act 1 is 8 to 10 points easier for the two shipped players** (the newcomer 64.6% against 54.6%, the expert 66.0%
   against 58.2%). It is not harder for one who knows the game.
6. **A light in the Old Country is laid and is not shown to pay a player who counts.** The read's seat that does not
   count is the evidence that it pays a person.
7. **A pool of 200 seeds was not enough.** One card's lift read 14.5 points on the dev pool and 1.5 on the first 200
   confirm seeds. Only the 500-seed rows are claimed.
8. **The strong player plays Temper and a prop badly** (49.0% and 48.5%), so the owner's own winning line is not
   measured here.

## The stage's rows and lines

| Row | How it is held |
|---|---|
| `L13-story` | Read `results/T2/r3/` and the story's sections 5, 6, 7.4, 11 and 12 before anything. Every name is the story's. Section 12 of the mechanic takes the story's kit, the opening choice and the two rule changes it asks of A4 |
| `L13-style` | Read `results/T6/r5/` and the voxel packet. Sections 4.1, 5 and 10 cite its sections 6, 7 and 8. Its dark rule already takes a Lampstone on the row or beside it |
| `L17` | One defining mechanic, `course`. It did not change |
| `L5`, `L80` | No reading repeated and no reference number used as a line |
| `L133` | The snowball stays. No top was added. The scaler's ceiling is higher than before: 13M a fire with six things standing |
| `L139` | Not mine: the session's choice of models |
| `P1` | The scaler keeps a large upside and gains a cost of its own: a block for each thing it counts, for the fight |
| `P7` | No defect in a file I changed. One defect of the module is named for T4 with the example that must fail without its fix (the leaf, 16.3). It is not fixed here: this stage changes no code |
| `P17` | This report ends with what was done and what is open |
| `LN4` | Section 5: each verb in the story, the mechanic and the look, in this world's words. Build is now what the starter's scaler counts |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN61.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts: the course's length, the seam, the dark and the forge's metal are still set by place, under the new places' names |
| LN2 | taken | The turn is unchanged. A budget turn could stand in for 2.4% of the meadow's turns under the rule |
| LN3 | taken | The new count is things standing, of any kind. No rule completes a typed list |
| LN4 | taken | Section 5, rewritten for the new story and look |
| LN5 | not mine | Four Dollars' figures |
| LN6 | not mine | T1's research. No reading repeated |
| LN7 | taken | I added no name. False Dawn, the places and the keepers' things are the story's, checked there. Drive Home is kept |
| LN8 | not mine | T2's story |
| LN9 | not mine | T6's. LN48 withdrew its box rule; the copy check in section 10 says so |
| LN10 | taken | The bench stands. Its "every structure is one action fewer each turn" is now the scaler's price |
| LN11 | not mine | T1's second round |
| LN12 | taken | No identifier carries the title or the hook. Keys and ids were not renamed |
| LN13 | not mine | The shape of a story draft |
| LN14 | taken | Where it reaches the mechanic: the built things by the story's names (4.1), and light as a thing spent, now a block for one Work in every place |
| LN15 | not mine | The shape of a style draft |
| LN16 | not mine | T6's. The course is still a row of blocks |
| LN17 | taken | Through the harness's stage and tools. The module's fault is handed to T4, not patched by hand. Every job held its slots of the worker lock |
| LN18 | not mine | T6's third round |
| LN19 | not mine | No drafts were drawn this round. The course still fits the run layer and the kit (section 12) |
| LN20 | taken | The base stands, and nothing it settled was reopened |
| LN21 | taken | I stopped for nothing. Each choice has its alternative and how to overrule it (section 18, "Round 3's") |
| LN22 | not mine | Painting ahead is G1's and G3's |
| LN23 | not mine | T4's forks. Section 16.4 says fork `fell-light`'s arm is every place's rule now |
| LN24 | not mine | T4's |
| LN25 | not mine | T7's |
| LN26 | not mine | T4's |
| LN27 | taken | As a measure to hold: the first minute's two lines were read with the fork's own runner before and after |
| LN28 | not mine | A1's run layer |
| LN29 | not mine | A2's. The leaf's stall is reported for it |
| LN30 | taken | As a measure the rule must not lose: 45.3% and 2.4% on Hard |
| LN31 | not mine | T7's. The first fight's order share under the rule is reported for it |
| LN32 | not mine | T5's third round |
| LN33 | not mine | T7's intro |
| LN34 | not mine | I wrote no string a player reads. The cards' words are T4's and A1's |
| LN35 | not mine | T5's last round |
| LN36 | not mine | A1's |
| LN37 | not mine | T7's |
| LN38 | not mine | A1's. Its ask `T7-prop-on-fell` is named in section 19 and not touched |
| LN39 | not mine | T7's |
| LN40 | not mine | A1's. Ask `T7-lamp-place` is half answered by the Lampstone's one rule (16.1) |
| LN41 | not mine | A4's voice page |
| LN42 | not mine | A2's. I read the balance read made from those runs, not the runs |
| LN43 | taken | Act 1 is not harder for the best player (99.5% cleared against 98.0%). It is easier for the two shipped players, which is reported |
| LN44 | taken | Through LN50: the scaler's count is things standing on the course, never a card laid before it. The two more routes are A3's |
| LN45 | not mine | A4's. Its (2) gets the two measured forms of the first hand |
| LN46 | not mine | A1's run page |
| LN47 | not mine | G1's pictures |
| LN48 | taken | Names and the starter's scaler only. The rules stand |
| LN49 | taken | Each open item carries `ask` and `band` |
| LN50 | taken | The whole round |
| LN51 | taken | The stage decided, and shows three drafted decks that beat the bare starter on 500 confirm seeds. The read's change 1 was measured and not taken |
| LN52 | taken | Measured, and not taken at this stage. Two forms and their numbers go to A2 and A4 |
| LN53 | taken | Two rules: the order of a foe's moves is never hidden, and a Lampstone leaves its block in every place. Measured |
| LN54 | not mine | A4's. Section 12 carries the story's kit with no floor and the horn's change |
| LN55 | not mine | A1's |
| LN56 | not mine | A2's. The mended leaf is evidence for it |
| LN57 | not mine | T4's. Section 6.1 states Drive Home's new `scales` entry |
| LN58 | not mine | A3's. Reported: no player here can show the owner's own line |
| LN59 | not mine | A2's |
| LN60 | not mine | T6's |
| LN61 | not mine | T6's |

## Asks filed

| Id | To | What |
|---|---|---|
| `T3-moves-order` | graphics | A foe's plate lists its moves in order, lit or not, and a foe that picks at random says so (rule `light.order`) |
| `T3-lamp-beside` | graphics | Below the meadow a laid Lampstone is drawn beside the row from the next turn; Drive Home's words and forecast show its new count |

No open ask to the gameplay lane is this stage's to close. The nine open ones came from T7; LN38 and LN40 place seven
of them at A1.

## Decided in my seat

Each can be undone. Section 18 of the document ("Round 3's") has them with their evidence and the switch for each.

| Choice | The alternative | How to overrule |
|---|---|---|
| Drive Home counts things standing on the course, 2M each | The read's change 1; one M a thing; things to its left; what raises it | The patch's `driveCounts`, `drivePer`, `driveBase` |
| A Lampstone beside the course is not counted | Count it | The patch's `driveBeside` |
| Drive Home keeps its name | *Crosscut* | Rename it in T4's round |
| The starter keeps its ten cards | Swap one for a fourth built thing | A3 sets the starter |
| A Lampstone leaves its block in every place | The meadow only | `lampFree` asking the place again |
| The dark never hides the order of a foe's moves | Show each foe's first move too (the read's change 3) | Drop rule `light.order`, or A1 adds the first move |
| The first hand stays at two built things | Three below the meadow; a wall dealt first | The patch's `firstHandBy`, `firstWallFrom`; A2 and A4 hold the numbers |
| Measured on the built module, not in `sim.ts` | Port three stages of rules into the simulation | `synthesis/r3/run.sh` |
| The strong player's leaf is mended for every measure | The read's player as it stands | The patch's `standCap` 0; both are in the first table of 13.12 |
| No file of the game's code is changed | Build the rule in this stage | T4's next round |

## Done

- Read the brief, the late notes, round 2's report and verdict, the story's and the style's new results, the
  mechanic's document whole, the balance read, and the module.
- Renamed the document for the new world: every place, foe, fight, card, tier and kit word, with the table old to new.
- Measured seven rules for the starter's scaler on the built module, decided one, and read it again on 500 confirm
  seeds with three drafted decks.
- Measured the first minute's two lines, the newcomer's and expert's Act 1, the light below the meadow, and two
  forms of the first hand.
- Found that the read's player stalls and what that hid, and wrote the mend and its proof for T4.
- Wrote sections 2.4, 2.5, 2.11, 2.12, 3, 4, 5, 6.1, 7, 8, 9.1, 10, 11, 12, 13.12, 16, 18 and 19 for round 3.
- Filed two asks.

## Open, worst first

1. **The module's `value` stalls the reference player under round 3's rules.** T4 mends it first (document 6.1, 16.3).
2. **The bare starter still wins Hard about two runs in three with no card taken.** A2 and A3.
3. **The first minute's order line holds by half a point on Hard**, and the first fight's share fell 12 points.
4. **Act 1 is 8 to 10 points easier for the shipped newcomer and expert.** A3 sizes the meadow.
5. **The first Work is not answered.** A2 and A4 hold two measured forms.
6. **A light in the Old Country is not shown to pay a player who counts.**
7. **The owner's own line (a wide row, Temper, Struck Lode) is not measured**: no player here can play it.
8. **Drive Home's share of the damage dealt was not read** under the rule.

## Not done

- No code: the module, the pack, the plan, the forks file and the tests still say the old rule and the old names.
- `sim.ts` was not brought up to the module and was not run.
- LN44's two more routes are not written: A3's.
- No person has played the rule.
- The lane's whole loop (`pnpm game --game delve`) was not run: I changed a document and added files beside it.
- Two places where the document disagrees with the pack are not touched (`T7-prop-on-fell`, `T7-forge-one-piece`).
- Nothing was committed.
