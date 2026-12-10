# T3 r3 p0 critic-bold: the revision, read for boldness

The lens: a big payoff with a steep cost of its own, nothing averaged down. No drafts were drawn, so there is no
ranking. I read the revision (`results/T3/r3/p0/revise.md`, and `docs/yard/delve/mechanic/synthesis.md` in the gameplay
lane) for three things: where the change was not carried through, where it broke something that stood, and where it
changed something nobody asked for.

**The reading in short.** The names, the Lampstone's rule and the refusals are carried through, and nothing that stood
was flattened: no cap was added, no spike was touched, and two offers of free power were turned down (3M a thing, a
first hand of three). The scaler is where the lens bites. Its new count is of the right kind and meets LN44's letter:
no card laid before it adds anything. But in the bare starter the count is dealt, not arranged. Two things the first
hand hands over carry every Hard win the best player has, and no deck that buys a third thing is shown to win more.
Drive Home pays nothing of its own. So the fault the owner named has moved from "lay it last" to "lay it anywhere",
and the document says it is gone.

**One count measured here is proved with its partners, as LN44 asks.** Count the things standing that do not raise
the card, at 4M each.
On the confirm pool the bare starter falls from 66.4% to 58.2%, one more wall is worth 13 points and a Raise the Fold
19 (1 and 9 under the decided rule), the shipped players' Act 1 reads as built, and both first-minute lines hold
with three points to spare. It costs the strong player 2.6 points of Act 1. It is an option with its numbers, not a
decision of mine (B1).

I changed no file of the lane. My measures ran in a scratch copy of the revise seat's patched tree, on the same player,
seeds and worker lock (how, at the end).

## By the simulations first

| The stage's question | As built | Round 3 | Read |
|---|---|---|---|
| Does a turn hold a real choice: order beats a random order, the meadow, Hard | 47.9% | 45.3% | Holds the line by half a point. The first fight with the bare starter fell from 45.9% to 33.7% |
| Could a budget turn stand in | 2.7% | 2.4% | Holds |
| Does the scaler go off | 24, then 32 and 40 in the example fight | 40 on the first Work, 40 and 40 on the second | It goes off sooner, and for less arranging |
| How long is a fight for the strong player (3,385 fights of its Hard runs) | 2.7 to 3.0 Works by act | 2.7 to 2.9 | 45% to 52% of fights end within two Works, under both rules |
| Does a searching player beat a weaker one | 63.5% of Hard runs against 0 of 500 for each shipped player (the read) | 65.5% | Unchanged |
| Ways to break the game that a measure shows | the starter's scaler | the starter's scaler | One. A Raise the Fold adds 9 points under either rule. Temper and a prop read as traps for this player |

## Findings, worst first

Each has the line I mean in `synthesis.md`, the evidence, and what a fixer takes.

### B1. In the bare starter the count is dealt, and the height sits in the dealt part

*Lines 57 to 58 ("Its height is bought a block at a time"), 395 to 400, 420, 1751 ("from any free block"), 1855.*

- The starter holds three built things and every first hand deals two of them (2.12). In the strong player's 3,385
  fights under the rule, Drive Home is in the first hand of 58.6%, each time beside two built things. So the example
  fight's 40 on the first Work is the usual case. The old rule hit 24 there.
- **With the count switched off the best player wins nothing.** Same player, seeds and rules, Drive Home hitting M
  whatever stands: 0 of 200 Hard runs, Act 1 cleared in 20.5%. With the count: 65.5% and 99.5%. Forging Drive Home
  late changes nothing (0 of 200), and neither does a drafted Raise the Fold (0 of 200). The 4M that two dealt things
  give is the whole of the bare starter's Hard game.
- **A third thing buys nothing that shows.** On confirm seeds 0 to 499, under the decided rules: the bare starter 66.4%;
  one more Drystone Wall 67.2% (67 seeds gained, 63 lost); one more Cairn 63.0% (48 gained, 65 lost). As built on the
  same seeds: 68.6%, then 63.4% (52, 78) and 59.6% (41, 86). So the rule turned a third thing from a loss into a
  wash. It did not make it a gain.
- The meadow cannot hold a third thing and a row: line 1855 says so ("four blocks cannot hold more with a row"). With
  two things standing, a Swing Through and Drive Home take the last two blocks for 10M. With three, Drive Home alone
  hits 7M.
- Position stopped mattering for it. Promise 25 says "from any free block". The first fight's order share fell 12
  points on Hard and 16 on Regular.
- The document turns down a first hand of three because it "deals the bare starter its whole count" and "makes it
  free again" (lines 1456 to 1458). The hand it keeps deals two of the three, and the third is the Lampstone, which
  leaves its block. The lasting count is two, and the kept hand deals it.

LN44 asks that it "stays strong and stops being free". It stays strong. The letter of "its count comes from something
the player must build" is met. The owner's own words for the fault are not answered: "It just kind of happens."
The report's own line 3 of bad news says as much ("The rule changed what the scaler's height comes from, not how high
the bare starter gets"), but the document's head and section 3 say the height is bought.

**What count the player should have to arrange instead.** Things standing is the right kind of count, and the owner
listed it. What is wrong is where its weight sits: 4M of the starter's 5M comes from the two things the first hand
deals, and each thing after them adds 2M. Half of that dealt count is the Cairn, which also raises the card a tier
(B4). The count to arrange is **the things standing that do not raise it**: a thing raises Drive Home or is counted
by it, never both, and each counted thing is worth more. I measured that and three other ways to move the height.
None is a cap, and each still counts things standing.

The strong player, Hard, the Lampstone's round 3 rule on. Dev seeds 0 to 199 unless a row says confirm (seeds 0 to
499). Pairs are against the same count's bare starter. The first minute is fork `fell-turn`'s runner on Hard.

| Drive Home hits M, and | With 0, 1, 2, 3, 4 counted | Bare: Act 1, wins | One more wall: wins; gained, lost | A Fold: wins; gained, lost | Order beats random; budget turn | The first fight's order share | The Tor |
|---|---|---|---|---|---|---|---|
| 2M a thing standing (decided) | 1, 3, 5, 7, 9 M | 99.5%, 65.5% | 72.0%; 39, 26 | 80.0%; 47, 18 | 45.3%; 2.4% | 33.7% | 90% |
| the same, confirm | | 99.4%, 66.4% | 67.2%; 67, 63 | 75.0%; 89, 46 | | | |
| **4M a thing standing that does not raise it** | 1, 5, 9, 13, 17 M | 96.0%, 55.0% | 74.0%; 46, 8 | 73.0%; 52, 16 | 47.7%; 2.8% | 42.6% | 80% |
| **the same, confirm** | | **96.8%, 58.2%** | **71.0%; 102, 38** | **77.6%; 124, 27** | | | |
| 3M a thing standing that does not raise it | 1, 4, 7, 10, 13 M | 95.0%, 52.0% | | | 46.2%; 2.5% | 42.6% | 55% |
| M a thing, once for each thing ("square") | 1, 2, 5, 10, 17 M | 97.5%, 59.5% | 70.0%; 41, 20 | 73.5%; 48, 20 | 46.4%; 2.3% | 39.3% | 80% |
| M doubled for each thing | 1, 2, 4, 8, 16 M | 96.5%, 54.0% | 67.0%; 49, 23 | 69.5%; 55, 24 | 44.8%; 2.2% | 39.3% | 70% |
| 2M, 3M or 4M a thing standing to its right | | 31.0% to 43.5%, 0.0% | 1.0% at 4M | 1.5% at 4M | 33.4% to 33.6%; 2.1% to 2.2% | 32.2% | 5% |

The shipped players' Act 1 on Hard (dev seeds 0 to 499; the scaler's rule alone, as the revise seat read them):

| | Newcomer | Expert |
|---|---|---|
| As built | 54.6% | 58.2% |
| Decided | 64.6% | 66.0% |
| 4M a thing that does not raise it | 55.2% | 57.0% |
| "Square" | 57.8% | 54.6% |

- **"Does not raise it", at 4M, is the one the measures favour.** With the Cairn and a wall standing, a stone Drive
  Home hits 40 to the Cairn's right (5M a tier up, as the decided rule does) or 45 to its left (9M at its own tier).
  With the Cairn alone it hits 8 to its right, or 25 to its left if a block is free there, where the decided rule
  hits 24 to its right (40 and 25 were played on the example fight; 45 and 8 are the rule's sums). Each wall after
  the first adds 4M, where it added 2M. So the starter's best turn is about what it was, the card has a side to
  choose, and the height moves from what is dealt to what is kept standing and what is bought.
- **On the confirm pool it is proved with its partners, as LN44 words it.** The bare starter wins 58.2% against the
  decided rule's 66.4% (38 seeds gained, 79 lost). One more wall lifts it 12.8 points (102 gained, 38 lost) and a
  Fold 19.4 (124, 27). Under the decided rule the same two cards lift 0.8 and 8.6.
- **It keeps Act 1's curve for the shipped players** (55.2% and 57.0% against 54.6% and 58.2% as built). The decided
  rule made it 8 to 10 points easier, which the revise seat lists as open.
- **It holds both first-minute lines with room** (47.7% against a line the decided rule holds by half a point), and
  the first fight's order share is 42.6% against 33.7%: Drive Home has a side of the Cairn to choose again.
- **Its price against LN43.** The strong player clears Act 1 in 96.8% of runs against 99.4% (2 seeds gained, 15
  lost of 500), and the reference player beats the Tor with the starter in 80% of fights against 90%. LN43 says no
  stage hardens Act 1 for one who knows the game. A fixer who takes this count reads Act 1 first. The card also
  gains a clause ("that does not raise it"), which T4 and A1 must make sayable.
- **"Square" is the milder form**: the same direction at about half the size, on dev seeds only.
- **Two did not work.** Doubling sits on the order line and costs the Tor. Counting things to its right wins nothing:
  the measuring player places a thing for the Work in hand and never for a later Drive Home, so the reading says
  more about the player than the rule. Neither is offered.

**What a fixer takes for B1.** One of two. Take the count of things that do not raise it, with Act 1 read again for
the strong player. Or keep the decided rule and strike the three claims it does not earn: "bought a block at a
time" (line 58), "Its cost is its own" (line 710), and the proof by partners (lines 712 to 714).

### B2. No row shows the count being bought and paying, and the document says one does

*Lines 712 to 714 ("13.12 has Drive Home with a Fold and with a Brace beside it"), line 82, lines 1418 to 1420.*

- LN44: "A scaler is proved with its partners and fails if it clears the growth line with filler alone." The two
  proof rows are a Raise the Fold and a Brace. A Brace does not stand, so Drive Home never counts it. A Fold lifts as
  much as built, on the document's own numbers: 77.8% against 68.6% as built, 75.0% against 66.4% under the rule.
- The revise seat ran the decks that do buy the count and left them out of 13.12. They are in its scratch `runs/`
  folder (dev seeds 0 to 199, paired against the bare starter under the decided scaler, 69.0%): one more Cairn 65.0%
  (22 gained, 30 lost); two more walls 66.5% (30, 35); two Hones 41.5% (8, 63); a Hone, Temper and a Fold together
  51.0% (26, 62); a second Drive Home 60.5% (24, 41). Three of its arms (`r2-cairn1`,
  `r2-wall1`, `r2-wallcairn`) took no card, because the tool's `cap` counts the starter's own copy.
- Under M a thing, the rule the document calls "the honest small rule", the count does pay: one more Cairn 33.5%
  against 24.0% (35 gained, 16 lost). That row is in 13.12. Its twin under the decided rule is not.
- 13.12's table lists "+ a second Drystone Wall: 72.0%; 39, 26 (inside the noise)" on the dev pool. On the confirm
  pool it is 67.2% against 66.4%.

So LN51 is shown (drafted decks beat the bare starter) and LN44's proof is not. Line 1480 leaves "whether the new card
feels arranged" to the owner's next stop. The measures already say what he will find.

### B3. Drive Home pays nothing of its own, and its count has a top

*Lines 710 to 711 ("Its cost is its own (P1) ... Its upside has no top"), lines 407 to 408 (the ceiling).*

- The block is each counted thing's own price, paid for what that thing does: the wall takes hits, the Cairn raises
  tiers, a spike grows. Drive Home rides them. The card itself is one block wide, rings nothing, is never used up and
  risks nothing. A spike pays a block for the fight and a ring a Work, carried to the act's count (section 8).
  The card that dealt 44% to 63% of the health the owner took off foes (LN51) has no bill.
- Its count stops at the course's length, eight blocks (8.1): seven things alone, six behind a Swing Through. That is
  a top, set by a limit whose job is the screen. Only M has none.
- The ceiling on line 407, 13M with six things on eight blocks, needs two props and six built things laid in a fight
  that lasts under three Works. No measure reads how many things stand when it fires.

A fixer either gives it a price that grows with its count and measures it as fork `spike-bill` measures a spike
(health lost with it, less the same with a Pick in its place), or strikes "Its cost is its own" and "no top" and says
what is true: its partners pay, and its count ends at the course.

### B4. Every archetype's spike feeds the same card, the fault "raisers" was turned down for

*Lines 700 to 708 ("It counts what every archetype builds"), line 706, line 1469.*

- 13.12 turns down counting what raises it because "its partners are Temper's own (a Cairn, Read the Grain, a Hone,
  a Chisel, Temper), so the two scalers would be one deck". The decided rule counts three of those five as well: a
  Cairn, a Hone and Temper stand. Each of them to its left raises Drive Home's tier and adds 2M at the raised tier.
- By section 7's own worked product: Temper at 4 and a Cairn to its left fire a stone Drive Home at 44. With those
  two and a wall standing it hits 7 times 44, where a Pick in its block hits 44.
- LN44 asks for routes "each needing different partners, so two strong decks do not look alike". The table at line
  703 gives Drive Home every archetype's spike as its feed. It is then no route of its own but a multiplier in every
  deck: one way to break the game in four coats. The stage's text ranks that below several ways.
- No run shows it either way: the strong player cannot play Temper (49.0%).

The count B1 favours answers this: a thing that raises the card is not counted, so Temper and Drive Home ask for
different things to stand. Under the decided rule a fixer at least strikes line 1469's reason or applies it to both.

### B5. In the Old Country the dark now costs nothing and its answer costs nothing

*Lines 314 and 321 to 327 (2.11), lines 1433 to 1443.*

- Two rules were stacked for LN53. The order of a foe's moves is never hidden, so a player who reads the plate loses
  nothing to the Old Country's dark. And a Lampstone is free of its block after one Work, so nobody needs to read.
- The document's measure: a light is laid in 96.0% of the Old Country's fights, and health lost a fight is 59.0 with
  it never laid, 59.0 as built and 59.8 under the rule. A thing laid in 96 fights of 100 for no health is a toll of
  one block for one Work, not "an answer the player chooses" (LN43).
- Section 2.11 still opens "Each place's dark does one thing". After `light.order` the Old Country's does nothing to
  a careful player, for every foe but the lamp-eater. The meadow's dark strikes past Guard and the caves' makes foes
  Ravenous: those two kept their teeth, and in the caves the light pays (35.5 health a fight, then 31.9).

LN53 asked for an answer a player can see and would use, and it has one. What is lost is the threat. The bold repair
is on the dark's side and is A3's and A4's: the Old Country's dark does one thing a light answers, as the other two
do. The fixer's part here is to say so in 2.11 and in section 19, where item 6 calls it only "not shown to pay".

### B6. Four sentences say more than the tables under them

- Line 1852: "it alone keeps the strong player's Act 1 and wins", holds the two lines, costs a block a count and is
  fed by no card. By the table at line 1367, things standing to its left does all four as well (99.5%, 69.5%; 45.4%,
  2.3%). Two more keep Act 1 and the wins: 2M and M a thing (99.0%, 66.5%) and what raises it (98.5%, 68.5%).
- Lines 420 and 1855: "the three things it counts". It counts two for the fight. The Lampstone leaves its block.
- Line 58: "Its height is bought a block at a time". In the bare starter it is dealt (B1).
- Lines 712 to 714: the proof by partners (B2).

## What the revision got right, through this lens

- **No cap, and nothing averaged.** Every spike's upside, the ladder's jump and the three limits are as they were.
- **Free power was refused twice, with numbers**: 3M a thing (82.5% with no card taken) and a first hand of three
  (89.0%).
- **The read's change 1 was measured and turned down**: it breaks Act 1 (the Tor won in 1 fight of 20) and is still
  a card laid last.
- **A Lampstone beside the course is not counted.** A count that holds no block would be free.
- **The count's code does what the words say.** I read `probe.patch`: the count is the built things on a block, not
  flat, itself left out; fires before it add nothing.
- **Bad news is reported.** Eight items, most of them the ones above in a softer voice.

## The gate's three parts

Not this seat's to judge. What I read of each: the new count is one more count in the course's own card data (6.1,
lines 555 to 559), and every option I measured is the same operation with another count or another size, so none asks
the contract for more. Five growth systems stand (section 7). `noise` reads and writes nothing new.

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN61.

| Row | | How, or why not |
|---|---|---|
| LN1 | not mine | The run's shape |
| LN2 | taken | Read the turn's two lines under the rule: 45.3% and 2.4%. The turn is still not a budget turn |
| LN3 | taken | The decided count and each option I measured count things of any kind. None completes a typed list |
| LN4 | taken | Read section 5: Build is now what the starter's scaler counts. B1 says the building is dealt |
| LN5 | not mine | Four Dollars' figures |
| LN6 | not mine | T1's research |
| LN7 | not mine | I named nothing |
| LN8 | not mine | T2's story |
| LN9 | not mine | T6's, and withdrawn by LN48 |
| LN10 | taken | Read against its last lines: every structure is one action fewer each turn, and the last tier's jump is the spike. Both stand |
| LN11 | not mine | T1's second round |
| LN12 | not mine | No identifier is mine |
| LN13 | not mine | A story draft's shape |
| LN14 | not mine | T2's. Its (5), light as a thing the player spends, is where B5 lands |
| LN15 | not mine | A style draft's shape |
| LN16 | not mine | T6's |
| LN17 | taken | My measures went through the harness's own tools and worker lock, in a scratch copy. Nothing was done by hand in the lane |
| LN18 | not mine | T6's |
| LN19 | not mine | No drafts this round |
| LN20 | taken | The base stands. Read (3) and (8) against the revision: every spike's upside and bill are untouched, and no limit was added |
| LN21 | taken | I stopped for nothing. My choices are under "Decided in my seat" |
| LN22 | not mine | G1's and G3's painting |
| LN23 | not mine | T4's forks. B3 names fork `spike-bill`'s measure as the one to use |
| LN24 | not mine | T4's |
| LN25 | not mine | T7's |
| LN26 | not mine | T4's |
| LN27 | taken | As the line the options must hold: read with the fork's own runner |
| LN28 | not mine | A1's |
| LN29 | not mine | A2's |
| LN30 | taken | As the same two lines, for every option I measured |
| LN31 | not mine | T7's. The first fight's order share is in B1 for it |
| LN32 | not mine | T5's |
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
| LN43 | taken | Every option is read for Act 1: an option that clears Act 1 less often for the strong player is marked so |
| LN44 | taken | The lens's main reading: B1, B2, B4 |
| LN45 | not mine | A4's |
| LN46 | not mine | A1's |
| LN47 | not mine | G1's |
| LN48 | taken | I held the revision to names, the starter's scaler and the late notes' options, and found nothing changed beyond them |
| LN49 | taken | Each open item carries `ask` and `band` |
| LN50 | taken | Read the revision against it: rules kept, names given, the scaler changed |
| LN51 | taken | Checked the drafted decks' rows on the confirm pool. They show LN51 and not LN44's proof (B2) |
| LN52 | taken | Read the first hand's decision. Its reason applies to the hand it keeps (B1) |
| LN53 | taken | Read the two rules (B5) |
| LN54 | not mine | A4's |
| LN55 | not mine | A1's |
| LN56 | not mine | A2's. I used the read's strong player, mended as the revise seat mended it |
| LN57 | not mine | T4's |
| LN58 | not mine | A3's. No option I measured cuts the scaler's size at its height |
| LN59 | not mine | A2's |
| LN60 | not mine | T6's |
| LN61 | not mine | T6's. I kept its last line: every process I started has ended |

## What I measured, and how

- **Where.** A scratch copy of the revise seat's patched tree, in the session's scratchpad under `t3r3-bold/`
  (`arm.sh`, `chain2.sh`, `chain3.sh`, `out/`). The copy's `work.ts` and `tuning.ts` gained switches for the options
  (`driveShape`; `driveCounts` "builtPlain" and "builtRight"). No file of the lane or the trunk changed, and the copy
  can be thrown away.
- **The player.** The balance read's strong player as 13.12 uses it: a beam of 60, ore priced three times, Drive Home
  forged first, the mended leaf, whole runs on Hard, two threads under the worker lock.
- **Seeds.** Dev seeds 0 to 199 for the work. Confirm seeds 0 to 499 for the rows B1 rests on: a third thing under
  the decided rule and as built, and the favoured count with its two partners. No frozen seed.
- **Checked against the revise seat.** Its package's bare starter reads 131 of 200 on dev and 332 of 500 on confirm
  in my copy, its own numbers.
- **The first minute** is fork `fell-turn`'s runner (`probe/fm.ts`), Hard, 700 fights.
- **What a 200-seed row can say.** The revise seat found one card's lift read 14.5 points on dev and 1.5 on confirm.
  So a dev row is a direction. Only the confirm rows are claimed.

## Decided in my seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Measured, in a scratch copy, what the lens asks | Read the revision and its files only | The arms that answer "is the count bought" existed unreported, and three switches settle "is it free" | Drop "What the count should be" and the confirm rows. B1 and B2 still stand on the revise seat's own run files |
| Read the revise seat's scratch run files as evidence | Keep to the files the brief lists | `run.sh` names them as the source of `results-r3.json`, and they hold the decks 13.12 leaves out | Remake them with `synthesis/r3/run.sh` |
| Named a count to arrange, with its numbers, as an option and not as the rule | Leave the count to the fixer unmeasured; or call it decided | The brief asks what count the player should arrange. The confirm pool favours one, and it costs the strong player 2.6 points of Act 1, which LN43 guards | The fixer or the referee takes it, or keeps the decided rule and corrects the words |
| Ranked the dealt count worst | Rank the missing proof first | Switching the count off takes the best player from 65.5% to 0 | The order of B1 and B2 |
| Did not read the other critics' or the referee's reports | Read them, since they were written while my arms ran | The brief lists only `revise.md` before mine | The session reads all four |

## Done

- Read the brief, the worker rules, LN1 to LN61, the revise seat's report and notes, and the mechanic's document:
  its head, sections 2, 3, 5, 7, 8, 9.1, 11, 13.12, 16, 18 and 19, and `synthesis/r3/`.
- Read every arm in the revise seat's scratch runs and paired the ones 13.12 leaves out.
- Ran 34 whole-run arms of my own (25 on dev seeds, 9 on confirm), 6 first-minute reads and 4 reads of the shipped
  players' Act 1, and read them.
- Wrote this report and my notes.

## Open, worst first

1. **The starter's count is dealt, not arranged** (B1).
2. **LN44's proof by partners is not shown, and the document says it is** (B2).
3. **Drive Home has no price of its own, and its count ends at the course** (B3).
4. **Every archetype's spike feeds the one card** (B4).
5. **The Old Country's dark has no cost and its light no price** (B5).
6. **Four sentences overstate their tables** (B6).

## Not done

- No file of the lane was changed: every finding is a fixer's.
- Only the favoured count was read on the confirm pool. The other options are dev rows.
- The favoured count was not read at 5M a thing, which might give Act 1 back to the strong player.
- How many things stand when Drive Home fires was not read Work by Work: no record holds it.
- The owner's own line (a wide row, Temper, Struck Lode behind Drive Home) is not measured: no player here plays it.
- No person has played the rule.
- The names, the contract's fit and what it costs to build are the other seats' lenses.
