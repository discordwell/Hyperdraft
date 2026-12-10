# T3 r3 p0 referee: the course under its new names, held against the rows

The result held here is the revise's, in the gameplay lane and not committed:
`docs/yard/delve/mechanic/synthesis.md` (sections cited by number), `synthesis/r3/` (`results-r3.json`, `probe.patch`,
`run.sh`, the probe scripts, `example-r3.txt`), the report `results/T3/r3/p0/revise.md`, and two asks in `asks.jsonl`.

**Verdict.** No owner row is contradicted on its words. The round did what LN48 and LN50 allow and no more: the names,
the starter's scaler, and the two options LN52 and LN53 put to it. Its numbers are run, not argued: I replayed its
example byte for byte and reproduced three of its tables exactly. Five findings go to a fixer. The worst is about the
one decision that matters. Drive Home's count now comes from what stands, as LN44 asks. But the starter holds those
things and the first hand deals them, so in the first fight it never fires without its count, and the harness's own
routes measure still reads it as a scaler that starts by itself. Ten readings go another way than a row's plain words.
They are listed so they can be overruled before T4 builds on them.

## What the stage's text asks me to check

### The turn is not the reference game's, nor another game's of this yard

- **By structure: answered, unchanged.** No energy, no card played alone, one row committed at once. Nothing asks for
  a kind of card (LN3). The new count is things standing, of any kind.
- **By play on the meadow: answered, by a hair (finding 2).** A sequenced budget turn could stand in for 2.4% of the
  meadow's turns under the rule (2.6% on my second pool). The order of a row beats a random order in 45.3% of turns
  (45.2% on my second pool), against LN30's line. It was 47.9%.
- **Another game of this yard.** Four Dollars only: the third game has no mechanic yet. Nothing changed toward it.

### The simulation was run and not argued

- **The patch is the lane's.** `probe.patch` applies clean to the lane's module as it stands.
- **The example.** `trace.ts 1000290` under the rule prints `example-r3.txt` byte for byte. `row.ts` gives section
  9.1's rows: Cairn, wall, Drive Home hits 40, then Swing Through, Drive Home hits 40 and 40, won on turn 2 at 70 of
  70. Pick, Pick, Drive Home, wall hits 5, 5, 5, draws three snaps, and ends at 46.
- **The first minute.** Fork `fell-turn`'s runner on 20 dev seeds, Hard, gives the revise's numbers exactly: as built
  47.9% and 2.7%, round 3 45.3% and 2.4%; the first fight with the starter 45.9% then 33.7%; the Tor 85% then 90%.
- **The light.** `light.ts` on 20 dev seeds gives the revise's three rows exactly, deck by deck.
- **The results file.** Every number I compared in 13.12 is in `results-r3.json`: the candidates, the first minute,
  the drafted decks on both pools, the light, the first hand, the unmended rows.
- **Seeds and workers.** Dev seeds for the work, confirm seeds 0 to 499 for what was decided, no frozen seed. My own
  runs used dev and confirm seeds, each under the worker lock (one slot a probe; the routes measure's pool takes its
  own, two threads a run).
- **Not rerun by me:** the strong player's whole runs (200 and 500 seeds an arm). I read their results only.
- **Argued, not run, and the revise says so:** Drive Home's share of the damage under the rule; the owner's own line
  (a wide row, Temper, Struck Lode); whether a person finds the new card arranged; sections 13.1 to 13.11, which are
  round 2's simulation with new names and no new run.
- **Not run by the revise, and it does not say so:** the routes measure LN44 names (finding 1).

### The story's built things have their place

| The story's (section 12) | In the course | Verdict |
|---|---|---|
| Drystone Wall | 2.5, 4.1: stands with health, mends, leaves at no health. Now also a count of the scaler | answered |
| Lampstone | 2.5, 2.11, 4.1: lights every foe; leaves its block after its Work in every place | answered in rule; the screen is ask `T3-lamp-beside` |
| Cairn | 4.1: stands, raises what is to its right. Now also a count of the scaler | answered |
| Hone | 4.1: stands, raises the next card | answered |
| Set a Prop | 4.1: used up, one more block | answered. 4.2 makes it from wood; the story's 6.2 makes props from stone, and its pack holds no wood (finding 5) |
| False Dawn | 3, 4.1: the Pail under its new name, the same rule | answered. No foe of the Old Country is a night thing, so it stops nothing there, as before |
| The four things that stand and grow | 8: unchanged | answered |
| What Keld makes from what was dug | 4.2 | answered at round 2's draft price |
| The house's four things, the opening choice | 4.3: the choice is three keepsakes; A3 writes the list | answered in words; not simulated |
| The keepers' kit | 12, promise 17: four jobs renamed; a horn that takes off fewer and a kit with no floor are named as A4's | answered |

## The gate, part by part

No check is registered, so this is for the session's judgment by hand, against the gate's words in `graph.ts`.

| Part | What I found |
|---|---|
| The module's contract fits | **Fits.** Round 3 needs no member the contract lacks. Drive Home's count reads the course's own state. The Lampstone's rule drops one condition. `light.order` rests on the chassis's pattern (an opener, then a cycle or a pick: `PatternDef` in core), which a client can list; a lost move leaves the order running (the chassis's rule 56). The contract has `scales` since unit HJ; the lane's module does not state it yet, which LN57 places at T4, and 6.1 says what Drive Home's entry becomes. `value` must change (finding 3, open 2), inside its own member. |
| Three or more growth systems | **Met.** Five, as round 2 left them (7). The fourth, what stands, now feeds the starter's scaler. A longer row no longer feeds Drive Home by itself. |
| The risk module writes none of the defining module's state | **Met by structure, unchanged.** Round 3 touches nothing of `noise`. One thing weighs more than it did: an arrival's hit can knock a wall down, and a wall is now a count of the scaler. That is still the chassis's damage step and not a write (round 2's reading 10, which the maintainer let stand). |

## The rows this brief names

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story | **answered** | Built on the new story. Every name in the table under "What round 3 changed" is the story's section 12. The dark's three rules match its 5.3, and `light.order` is the direction its 5.3 hands on. |
| L13-style | **answered, one part open** | Sections 4.1, 5 and 10 cite the voxel packet. The packet's built fights show a Lampstone on the row in the caves and the Old Country, which is now right only for the turn it is laid: ask `T3-lamp-beside`, open. |
| L17 | **answered** | One defining mechanic, `course`. Its rules did not change. |
| L5 | **answered** | No reading repeated. Section 10's copy checks stand. |
| L80 | **answered** | No figure of a reference game is used as a line. |
| L133 | **answered** | No top was added. Drive Home's ceiling is higher: 13M a fire with six things standing, against 9M. |
| L139 | **not this seat's** | Which model each seat ran on is the session's record. |
| P1 | **partly** | The upside is kept. The cost named for the scaler is a block for each thing it counts. The starter's things pay for their blocks by what they do themselves, so the scaler adds no cost to them (finding 1). The spikes' bill is as round 2 left it, with fork `spike-bill` at A2. |
| P7 | **answered as a hand-off** | The revise changed no code. It found one defect of the module (`value` pays less for a row that hits harder) and named the test that must fail without its fix (16.3). T4 owes the fix and the test. I changed no code and found no defect in code. |
| P17 | **answered** | The revise ends with done and open. So does this report. |
| LN4 | **dig, craft, build answered; survive the night partly** | Section 5. Build is stronger: the scaler counts what is built. Survive: in the Old Country a light is laid and is not shown to pay (finding 3). The owner's longer list in LN48 (gather, go deeper) is read into what exists (reading 8). |

## The late notes placed at this stage, and those that reach it

| Row | Verdict | Where, or what is missing |
|---|---|---|
| LN2 | **answered** | Above. The meadow's two lines hold on two pools. |
| LN3 | **answered** | Things standing of any kind. No typed list. |
| LN10 | **answered, nearer the sketch** | "Every structure is one action fewer each turn" is now what the scaler's count is made of. |
| LN17 | **answered** | Measured on the built module with the harness's tools. The module's fault is handed to T4, not patched in the lane. |
| LN19 | **not this round's** | No drafts were drawn. The course still fits the run layer and the kit (12). |
| LN20 | **answered** | The base stands. Nothing it settled was reopened. |
| LN48 | **answered, read narrowly** | Names and the starter's scaler only. Readings 6, 7 and 8. |
| LN50 | **answered on names and rules; the scaler partly** | The rules stand, the names are the story's, and the scaler changed. Whether it changed "as LN44 asks" is finding 1. |
| LN44 (through LN50) | **partly** | Its first sentence is answered: the count is things standing on the course, one of the owner's own examples, and no card laid before it feeds it unless that card stands. Its test is not passed: "a scaler ... fails if it clears the growth line with filler alone". By the harness's routes measure the new Drive Home clears the line alone and among filler (finding 1). The two more routes are A3's. |
| LN51 | **answered** | The stage decided, and the read's change 1 was measured and turned down with cause (Act 1 cleared by the strong player 64.5% against 98.0%). Three drafted decks beat the bare starter on 500 confirm seeds. Each is the starter and one or two cards. One holds only a Brace, which is not something the scaler counts. |
| LN52 | **read another way** | Measured and not taken (reading 4). |
| LN53 | **answered in rule; partly in measure** | Two rules, one of them unbuilt and waiting on an ask. A light is laid far more often. In the Old Country it is not shown to pay, and the share was read with a leaf the round calls wrong (finding 3, reading 5). |
| LN43 | **answered** | Act 1 is not harder for one who knows the game (99.4% cleared on both sides, 500 confirm seeds). It is 8 to 10 points easier for the shipped newcomer and expert, which the revise reports. |
| LN12 | **answered on its letter** | No identifier carries the title or the hook. The keys keep the last story's words (reading 7). |
| LN14 (5) | **partly** | Light is a thing spent in every place now: a block for one Work. In the Old Country spending it buys nothing measured. |
| LN7 | **answered** | Round 3 adds no name of its own. False Dawn and the places are the story's, checked in its section 10. |
| LN1 | **answered** | Three acts by place, under the new places' names. |

## The bold rows, and others I held it against

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L124: something that pops off, no narrow condition | **answered, with a tension** | The four spikes are untouched. The routes measure reads all four, and Drive Home, as self-starting, which BRIEF 5.24 now counts against a pool. A3's by LN44 (reading 9). |
| L122: scaling from several systems that combine | **answered** | The ladder, the row and what stands multiply in Drive Home (7). By the measure Drive Home and Temper are one route, more tightly than before (finding 1). |
| L123: enemies grow by act | **not this round's** | Unchanged. A4. |
| L125: no cap only for safety | **answered** | No new cap. "Beside the course is not counted" and "lying flat is not counted" are stated as costs, not as safety. 3M a thing was turned down for Hard's level, not capped. |
| L9 | **answered** | Five systems. |
| L62 | **answered** | The gate's third part. |
| L49: skill pays | **not this round's** | The shipped players are closer to each other in Act 1 under the rule (64.6% and 66.0%). A2. |
| L66, L129: an easy result is a finding; trust no number until the harness plays well | **answered** | The revise found why the read's player stalls, showed what it hid, and claims only the 500-seed rows. |
| L52: the text says what the game does | **four small conflicts** | Finding 5. |

## Read another way

Each is defensible. Each could be overruled before T4 builds on it. Round 2's ten readings stand as the maintainer
left them (LN23) and are not repeated.

1. **LN44, "it stays strong and stops being free", is read as "each thing it counts holds a block".** The bare
   starter's level was kept on purpose: 66.4% of Hard runs won with no card taken, against 68.6%. The other reading is
   that the bare starter's Drive Home is weak until the player adds to it. The revise measured that rule (one M a
   thing: the bare starter wins 24.0%, and two drafted decks beat it by 10 points) and turned it down because it
   hardens Act 1 (LN43). *To overrule:* the patch's `drivePer` 1, with A3 sizing the meadow for it; or keep 2M and
   stop the first hand dealing both the Cairn and the wall.
2. **LN44, "never from any card laid before it", is read as "never from a card that does not stand".** A Cairn or a
   wall laid to its left in the same Work counts at once. *To overrule:* count only what stood before this Work.
3. **Drive Home keeps its name.** The story keeps the name "until the mechanic stage changes its rule" and offers
   *Crosscut*. The rule changed and the name stayed, because the owner calls the card by it. *To overrule:* rename it
   in T4's round.
4. **LN52, "if the stage takes it", is read as leave to decline.** The first hand stays at two built things. So the
   first Work, where 60% of the owner's lost health came from, is not answered until A4. The revise's reason is that a
   first hand of three makes the new scaler free (89.0% of Hard runs won with no card taken). *To overrule:* the
   patch's `firstWallFrom` 1 (a wall dealt first below the meadow: about 14 points of Hard) or `firstHandBy`.
5. **LN53, "an answer a player can see and would use", is read as two things: the order of a foe's moves is never
   hidden, and the light is nearly free.** With the order listed, the Old Country's dark hides nothing a careful
   player cannot count, and the light is what saves the counting. The owner said hidden intent "is really annoying.
   Maybe that's kind of the point." This reading makes the point bookkeeping. The read's other half, every foe's
   first move shown, was not taken. *To overrule:* drop `light.order`; or show the first move; or give the Old
   Country's dark a cost a light answers, as the meadow's and the caves' have.
6. **LN48, "names and the starter only", is read as the starter's scaler only.** The starter's ten cards are kept.
   LN50 words it so. *To overrule:* A3 sets the starter.
7. **LN12 is read by its letter.** The keys keep the last story's words: `stowe`, `maren`, `noonman`, `fell`, `salt`,
   `hall`, the kit's `dew`, `song`, `colour`, `warmth`, the rules' `light.fell`, the module's `stone`. The story's
   referee named this stage as the place to overrule (its reading 9). The revise kept them so that nothing tuned is
   reopened. *To overrule:* T4 renames the keys to roles with the cards. The cost is every fork id, tuning key and
   pinned record that names one.
8. **LN48's "more like Minecraft" reaches the mechanic as names and one count.** Gathering is the ore, lampstone and
   bread already carried. Going deeper is the three places and the ladder. Crafting is still Keld's forge. No rule
   was added for a verb. LN48 says the rules stand. *To overrule:* ask for one, by name.
9. **The four spikes keep "one more at every Work, with no further act".** That is L124's shape. The routes measure
   reads each as self-starting, and the routes unit's note asks that they read a count the player arranges
   (`yard/notes/harness-HJ.md`). The revise left them: "nothing asked". LN44 is placed at A3. *To overrule:* send the
   spikes' counts to this stage now.
10. **Round 3 is measured on the built module, with the strong player's leaf mended in a probe.** `sim.ts` was not
    brought up to the module, so 13.1 to 13.11 are a record. Every strong-player row rests on a change to `value`
    that is not in the lane. As built the mend moves nothing (64.0% and 63.5%). *To overrule:* the patch's `standCap`
    0 gives the read's player.

## Findings for a fixer, worst first

1. **The starter is dealt the scaler's count, and the routes measure still reads Drive Home as starting by itself
   (LN44 through LN50, P1).** `worst` 7.
   - LN44 is the owner's row, from play: "It just kind of happens."
   - **In the first fight.** My count, on the scratch copy: the run's first fight, the bare starter, the reference
     player, Hard, dev seeds 0 to 199.

   | Drive Home's fires in the first fight | As built | Round 3 |
   |---|---|---|
   | Fires | 517 | 507 |
   | At its own size (nothing feeds it) | 0 | 0 |
   | At 2, 3, 4, 5 times its size | 23, 190, 177, 127 | 0, 116, 0, 391 |
   | Mean | 3.79 times | 4.54 times |
   | Fights won | 198 of 200 | 198 of 200 |

     Under the rule it fires with two things standing 77% of the time and with one the rest. It never fires as "a
     Pick that cannot dig", and never with three. The first hand deals two of the starter's three built things, and
     the Lampstone now leaves the course, so the lasting count is the Cairn and the wall.
   - **By the measure LN44 names** (`pnpm discover:routes`, the pilot `t2`, 48 fights an arm, no whole runs, the
     routes unit's stand-in for `scales` with Drive Home's line changed; the line is `routes.line` in `targets.ts`):

   | Drive Home, growth | As built | Round 3 |
   |---|---|---|
   | Alone | 2.94 [2.73, 3.16], two copies added | 2.60 [2.38, 2.80] |
   | Among filler | 2.37 [2.28, 2.46], under the line | 2.60 [2.49, 2.69], over the line |
   | With its best partners | 39.23 (Temper) | 47.05 (Temper) |
   | Verdict | self-starting | self-starting |
   | Temper's best partners | Sledge, Set a Prop | Drive Home |
   | Routes | Drive Home + Temper; 0 arranged | Drive Home + Temper; 0 arranged |

     The measure adds a scaler to the starter less its scalers. That base holds the Cairn and the wall. So the new
     Drive Home clears the line among filler, where the old one did not. The intervals touch the line, so this is
     "not shown to fail with filler", not "shown to pass with it".
   - **Its partners are not shown to feed it.** The one deck with a thing it counts, Raise the Fold, lifts the bare
     starter by 9.2 points as built and by 8.6 under the rule. A second Drystone Wall reads inside the noise. A Brace
     is not counted at all. Nothing separates the scaler's gain from the card's own worth.
   - **It is every deck's.** Section 8 says each archetype's spike feeds it. Temper feeds it twice: a tier and a
     count. The revise turned down the "raisers" rule because its partners were Temper's; the measure says the same of
     the rule it chose.
   - **Other signs, all the revise's own:** the first fight's order share fell (finding 2); Act 1 is 8 to 10 points
     easier for the shipped players; the bare starter's wins did not move.
   - The revise reports the level (its open 2) and that the share of damage was not read (its open 8). It did not run
     the routes measure, and 8 says "with filler it does not grow", which holds only while nothing stands.
   - *Missing:* the routes measure under the rule, in the document. A form in which Drive Home reads under the line
     among filler and over it with a partner: the measured candidates are one M a thing with the meadow sized for it,
     or the same rule with the Cairn and the wall not both dealt. Drive Home's share of the damage under the rule.
     LN44 is placed at A3, so the session may send this there with the measure named. What T3 owes either way is
     that section 8 not claim LN44's test as passed.
2. **The first minute's order line holds by less than its noise, and the opening fight lost order (LN30, LN31 (3),
   LN2).** `worst` 5.
   - My run of the fork's runner on confirm seeds 0 to 99, Hard: 3,500 fights and about 13,000 turns an arm.

   | The meadow, Hard | Dev 20 seeds: as built, round 3 | Confirm 100 seeds: as built, round 3 |
   |---|---|---|
   | Order beats a random order | 47.9%, 45.3% | 47.1%, 45.2% |
   | A budget turn could stand in | 2.7%, 2.4% | 2.8%, 2.6% |
   | The first fight with the bare starter, order beats random | 45.9%, 33.7% | 49.9%, 41.3% |
   | The Tor with the starter | 85%, 90% | 78%, 93% |

   - The line holds on both pools, by 0.4 to 0.5 of a point. One standard error on the larger pool is at least 0.4
     (turns of one fight are not independent). The fall of about 2 points is real.
   - The first fight is the one T7's slice opens on, and LN31 (3) asks that the row's order decide it. It fell by 9
     to 12 points.
   - The revise says all of this (its open 3). It claims the line as held; it is held on the estimate and not beyond
     the noise.
   - *Missing:* margin. The revise names the ways up it measured. If T4's build reads under the line, the stage's end
     will refuse on a measure this round knowingly left at the edge.
3. **The light's share was read with the leaf the round calls wrong, and in the Old Country a light is not shown to
   pay (LN53, LN14 (5), LN4).** `worst` 4.
   - The revise's report says "every round 3 measure uses a mended leaf". The document is right and the report is
     not: the first minute's decided numbers and the whole light table are the lane's reference player, unmended.
   - That leaf overpays for what stands, which is the revise's own finding. My run of `light.ts` with the mend
     (`standCap` 0.5), 20 dev seeds, Hard:

   | The Old Country | A light is laid | Health a fight | Fights won |
   |---|---|---|---|
   | Never laid: unmended, mended | | 59.0, 54.8 | 61.9%, 71.5% |
   | As built: unmended, mended | 25.4%, 25.4% | 59.0, 54.9 | 61.5%, 71.0% |
   | Round 3: unmended, mended | 96.0%, 70.8% | 59.8, 55.1 | 61.7%, 72.1% |

   - With the mend the three Lampstone decks lay a light in 54.2%, 45.8% and 83.3% of the Old Country's fights, where
     the document prints 88 to 98%. In the caves: 68.9% against the document's 80.2%.
   - Under both leaves the light buys nothing measured in the Old Country. In the caves it pays under both (mended:
     33.7 health a fight never laid, 30.1 under round 3).
   - The mended player wins 10 points more of the Old Country's fights than the lane's. That is more weight on open 2.
   - *Missing:* the mended rows beside the unmended in 13.12, and the report's sentence corrected. Whether the Old
     Country's dark should cost something a light answers is reading 5.
4. **`light.order` is a rule no screen shows yet (LN53).** `worst` 3.
   - Its plate is ask `T3-moves-order`, open, to graphics. Until it is drawn the rule changes nothing a player sees:
     the dark hid the next move before, and the order was never hidden by the engine.
   - The text game lists no foe's moves either (`packages/protocol/src/text.ts`), and no ask to the harness says so.
     T4's examples and the lookers read the text game.
   - 2.11 does not say that a lost move is skipped and the order runs on (the chassis's rule 56), which a counting
     player needs on the meadow.
   - *Missing:* an ask to `harness` for the text game's foe line, or a line in 16.2 saying promise 27 is proved in
     the module only. One sentence in 2.11 on a lost move.
5. **Words (L52).** `worst` 2.
   - The revise's report and sections 3, 2.12 and 13.12 say the starter holds "three" things the scaler counts. Under
     the Lampstone's new rule it holds two that stay: the Lampstone counts only in the Work it is laid.
   - The report's "every round 3 measure uses a mended leaf" (finding 3).
   - 4.2 makes a Set a Prop from wood. The story's 6.2 makes props from stone, its section 12 from wood, and its pack
     (6.3) carries no wood. One of them owes a line.
   - 2.11's list of night things leaves out the Great Tor, which the pack and the story mark as one.

## What was kept, and whether rightly

The revise's table of kept and changed parts is accurate. I checked the lane: one document changed, one folder added,
no code, nothing committed. Kept rightly, by LN48 and LN50: the turn, the seam, the tiers, the noise, the spikes, the
forge, the limits, the forks, the starter's ten cards. Sections 13.1 to 13.11 are kept as a record of round 2 and say
so. Nothing was changed that no row asked for.

## Late notes

As `late-notes.md` stood at my last read: LN1 to LN61, 61 rows. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Held: three acts by place, under the new names. |
| LN2 | taken | Held by structure and by my own run of the first minute on a second pool: finding 2. |
| LN3 | taken | Held: the new count is of any kind. |
| LN4 | taken | Held verb by verb; reading 8. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. No reading repeated. |
| LN7 | taken | Held: round 3 adds no name; the story checked its own. |
| LN8 | not mine | T2's story. |
| LN9 | not mine | T6's. LN48 withdrew its box rule, and section 10 says so. |
| LN10 | taken | Held: the bench stands, and a structure's block is now the scaler's count. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Held on its letter: reading 7. |
| LN13 | not mine | The shape of a story draft. |
| LN14 | taken | Its (5) held: partly, finding 3. |
| LN15 | not mine | The shape of a style draft. |
| LN16 | not mine | T6's. The course is still a row of blocks. |
| LN17 | taken | Held. My runs used the harness's own runner and measure in scratch copies, under the worker lock. |
| LN18 | not mine | T6's third round. |
| LN19 | not mine | No drafts this round. |
| LN20 | taken | Held: the base stands and nothing it settled was reopened. |
| LN21 | taken | I stopped for nothing. Each reading says how to overrule it. |
| LN22 | not mine | Painting ahead is G1's and G3's. |
| LN23 | not mine | T4's forks. Its readings from round 2 are left standing here. |
| LN24 | not mine | T4's. |
| LN25 | not mine | T7's. |
| LN26 | not mine | T4's. |
| LN27 | taken | Its two lines held as a measure: read again by me on two pools. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. Finding 3's mended rows are evidence for it. |
| LN30 | taken | The first minute's lines as a measure not to lose: finding 2. |
| LN31 | not mine | T7's. Its (3) is why the first fight's fall is in finding 2. |
| LN32 | not mine | T5's third round. |
| LN33 | not mine | T7's intro. |
| LN34 | not mine | The revise wrote no string a player reads, and neither did I. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. I read the balance read made from those runs. |
| LN43 | taken | Held: Act 1 is not harder for one who knows the game; it is easier for the shipped players. |
| LN44 | taken | Held through LN50: finding 1, readings 1, 2 and 9. Its two more routes are A3's. |
| LN45 | not mine | A4's. Its (2) gets the two measured forms of the first hand. |
| LN46 | not mine | A1's run page. |
| LN47 | not mine | G1's pictures. |
| LN48 | taken | Held: names and the starter's scaler only; readings 6 and 8. |
| LN49 | taken | Each open item below carries its asks and its band. |
| LN50 | taken | Held clause by clause: rules kept, names changed, the scaler changed; finding 1. |
| LN51 | taken | Held: decided, the read's option measured, three decks on 500 confirm seeds. |
| LN52 | taken | Held: measured and not taken; reading 4. |
| LN53 | taken | Held: two rules, measured again by me with the mended leaf; findings 3 and 4, reading 5. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | not mine | T4's. I used the routes unit's stand-in for `scales`, with Drive Home's line changed, in a scratch copy only. |
| LN58 | not mine | A3's. The routes measure reads cards at the starter's tier, as it says. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |

## Decided in my seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| I ran my own probes in two scratch copies of the lane's `yard/` with the revise's patch | Read its outputs only | Its report could not settle LN44's test, the order line's margin, or the light under the mended leaf | Ignore the tables in findings 1 to 3; the commands are in my notes |
| I ran the routes measure with the routes unit's stand-in for `scales`, one line changed for Drive Home | Wait for T4 to state `scales` | LN44 names the measure, and the module states nothing yet. As built my run agrees with the unit's own reading of delve | Run it again when T4 states `scales` |
| LN44 is "partly", not "contradicted" | Contradicted: the measure reads Drive Home as self-starting | Its first sentence is met. On its test the intervals touch the line. The row is placed at A3 | Read finding 1 as a contradiction and send the stage back on it |
| LN53 is "answered in rule; partly in measure" | Answered: a light is laid | In the Old Country it buys nothing under either leaf | Read the row on "would use" alone |
| The light was measured again with the probe's mended leaf | Take the unmended table | The revise calls that leaf wrong for what stands | Read the unmended rows in 13.12 |
| I did not use the rows critic's report, which landed while I worked | Read it first | The brief lists only the revise's report before mine | Read the two side by side |
| `worst` runs from 1 to 10, as round 2's referee used it | Another scale | The brief gives none | |

## Done

- Read the brief, the late notes, the revise's report and notes, round 2's referee report and verdict, the gate's
  words, the ledger's rows, the document's round 3 parts whole (the head, sections 1 to 12, 13.12, 16 to 19), the
  patch, the scripts and the results file, the story's sections 5, 6, 7.4, 10, 11, 12 and 15 with its referee's
  readings, the style round's report and the packet's dark rule, the balance read, the routes unit's note, the asks.
- Replayed the example and four rows. Reproduced the first minute and the light table.
- Ran four things of my own: the first minute on confirm seeds; Drive Home's count in the first fight; the light
  with the mended leaf; the routes measure as built and under the rule.
- Held the result against every row the brief names, the late notes placed here, and the bold rows. Listed ten
  readings and five findings.

## Open, worst first

1. **The starter's scaler still starts by itself by the routes measure** (finding 1). Asks: none. Band:
   `bold.spike-proved`. `worst` 7.
2. **The reference player cannot be read under round 3's rules until `value` is mended.** The revise's open 1; T4's
   first work (16.1, 16.3). Asks: none. `worst` 6.
3. **The first minute's order line has no margin** (finding 2). Asks: none. `worst` 5.
4. **The bare starter wins Hard about two runs in three with no card taken**, and the first Work is not answered
   (reading 4). A2, A3 and A4. Asks: none. `worst` 5.
5. **A light in the Old Country is not shown to pay** (finding 3). Asks: none. `worst` 4.
6. **`light.order` and the Lampstone beside the row are not on any screen.** Asks: `T3-moves-order`,
   `T3-lamp-beside`. `worst` 3.
7. **LN44's two more routes are not written.** A3's. Asks: none. Band: `bold.routes`. `worst` 3.
8. **The document and the pack disagree in two places** the revise names and did not touch: a prop offered on the
   meadow, and the forge working a second piece in a visit. Asks: `T7-prop-on-fell`, `T7-forge-one-piece`. `worst` 2.
9. **The keys keep the last story's words** (reading 7). Asks: none. `worst` 2.

## Not done

- No code, document or ask was changed: I wrote this report and my notes only.
- The strong player's whole runs were not rerun; I checked their results file against the document.
- The routes measure was run without whole runs, at 48 fights an arm, with a stand-in for `scales`.
- My count of Drive Home's fires is the first fight only.
- The light under the mended leaf is on dev seeds only.
- `sim.ts` was not run: round 3 does not use it.
- The style packet was not read whole, and the three critics' reports were not read.
- No person has played the rule.
