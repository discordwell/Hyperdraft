# T3 r6 p0 referee: round 6 held against the rows, and against nineteen rows that came after it

The result held here is the revise's, in the gameplay lane and not committed:
`docs/yard/delve/mechanic/synthesis.md` (sections cited by number), its evidence in `synthesis/r6/` (`probe.patch`,
`rules/`, `arms.jsonl`, `routes/`, `probe/`, `README.md`), and the report `results/T3/r6/p0/revise.md`.

**The rows moved under the round.** The revise ended at 01:47 UTC on 2026-12-11 with 72 late notes read. Rows LN73
to LN91 were added between 01:50 and 01:52 UTC: the owner's words on round 5, and LN84, which says "LN72 is changed
by LN73 to LN81 and round 6 works to this in its place". The revise could not have read them. I hold its result
against them all the same, because they outrank the brief and T4 builds from this document next.

**Verdict.** The revise did what LN72 asked, and its numbers are run, not argued: the patch applies clean, the four
arms I ran again came back to the digit, and its table holds on 200 seeds it did not use. The gate's three parts are
met. Against LN84 the round is partly answered, and no fault of the revise's:

- Two things it decided are now contradicted by the owner: Struck Lode was withdrawn (LN80 keeps it), and Light the
  Room was withdrawn where LN78 asks that it be made a card a deck wants.
- Its promise 34 fails a road when copies do not lift it, which LN75 forbids.
- LN84's new test (a deck that takes rewards beats the first-morning card with no reward taken, by cards other than
  copies) was not read. I read it: each road passes it on one kind of card. No other reward read lifts a road, and
  most lower it. A deck that takes every first offer wins 0% to 1%.
- One ability is far ahead again, and it is the Fold: taken alone on the first morning it wins 72.2% of 400 runs,
  where the other two seeds win 24.5% and 0.0%.
- The players miss the Cairn's place in one lay of six (LN89), so by LN90 the cairn road's numbers are a floor.
- Temper's wait is a rule that forbids a first-Work kill (LN74 allows one), and it is half the smith: 96.0% of runs
  without it, 44.5% with it.

Nine findings go to a fixer and twelve readings to the owner.

## What the stage's text asks me to check

### The turn is not the reference game's, nor another game's of this yard

- **By structure: answered, unchanged.** No energy, no card played alone, one row committed at once. No rule
  completes a typed list (LN3). Round 6 moves the order the first hand is dealt in and what Temper does in one
  Work. Neither moves the turn toward another game's.
- **By play: not read again.** The meadow's order line stood under LN30's line in round 5 (40.5% on 300 confirm
  seeds), and the smith's row was never read for order. Both are T5's by LN65 and are in "Not done".

### The simulation was run and not argued

All on my own scratch copy of the lane's `yard/` at `a5716021c`, with the published `probe.patch` applied as
`synthesis/r6/README.md` says. Every job held its slots of the worker lock. Confirm seeds, no frozen seed. The
planning player is the revise's (`T3R6_WAVETERM=1 T3R6_ROADBONUS=15`); Hard; the decided rule (`rules/Y.json`).
My scripts are `probe/ref1.sh` to `ref5.sh` in my scratch folder, and my arms `out/arms.jsonl` there: 55 arms.

| What | The revise's | Mine |
|---|---|---|
| The patch on the lane's module | applies | applies clean |
| The mason with three walls, confirm seeds 0 to 199 | 95.0% [91.0, 97.3]; walls and the Fold 92.3% | the same, to the digit |
| The cairn road with three Cairns, the planning player | 74.0%; bosses on a first Work 14.0, 3.0, 1.5 | the same |
| The same, round 5's player | 65.5% | the same |
| The bare starter, the planning player | 15.0% | the same |
| The 13.15 tables | 41 arms on confirm seeds | each row I compared is in `arms.jsonl` |

**On seeds the revise did not use** (confirm 200 to 399; 200 runs an arm; "gained, lost" against the row above).

| Deck | Its seeds (0 to 199) | Mine (200 to 399) | Gained, lost (mine) | Both, of 400 [95%] |
|---|---|---|---|---|
| The bare starter | 15.0% | 12.0% | | 13.5% [10.5, 17.2] |
| Cairn road: the seed alone | 22.5% | 26.5% | | 24.5% [20.5, 28.9] |
| and a second Cairn | 63.0% | 66.5% | 86, 6 | 64.8% |
| and a third | 74.0% | 72.5% | 21, 9 | 73.2% |
| and a fourth | 75.5% | 73.0% | 14, 13 | 74.2% |
| Mason: the seed alone | 69.0% | 75.5% | | 72.2% [67.7, 76.4] |
| and a second wall | 89.0% | 93.5% | 44, 8 | 91.2% |
| and a third | 95.0% | 92.0% | 10, 13 | 93.5% |
| and a fourth | 98.0% | 96.5% | 11, 2 | 97.2% |
| Smith: no edge worked | 0.0% | 0.0% | | 0.0% |
| one worked edge | 0.0% | 0.0% | 0, 0 | 0.0% |
| two | 25.0% | 28.0% | 56, 0 | 26.5% |
| three | 41.0% | 43.5% | 36, 5 | 42.2% |
| every edge | 44.5% | 45.5% | 10, 6 | 45.0% [40.2, 49.9] |
| Cairn seed, Cairns taken as offered | 61.0% | 69.0% | | 65.0% |
| Mason's seed, walls taken as offered | 84.0% | 92.0% | | 88.0% |

The headline holds. Bosses felled on a first Work on my seeds (the Tor, the Mason, the King): the cairn road with
three Cairns 13.5%, 3.5%, 1.0%; with Cairns as offered 9.0%, 2.5%, 2.0%; the mason and the smith none. The mason's
third wall does not gain on unseen seeds (10 gained, 13 lost). Under LN75 that is no fault.

**The planning player, at other sizes of its term** (confirm seeds 0 to 199; the revise read it at 15 only).

| The road term | Mason: seed alone, three walls | Cairn road, three Cairns | Smith, every edge |
|---|---|---|---|
| 0 (the wave term alone) | 44.0%, 42.5% | 64.0% | 21.5% |
| 15 (the revise's) | 69.0%, 95.0% | 74.0% | 44.5% |
| 30 | 67.5%, 96.5% | 72.5% | 48.5% |

- The wave term alone moves nothing: at 0 the arms read as round 5's player does (43.5%, 41.0%, 65.5%, 21.5%).
- The road term is a switch, not a dial: 15 and 30 read alike (the smith 44.5% and 48.5%, 11 seeds gained and 3
  lost). So "sized by hand at one value" matters less than the document fears.
- A player that wins more with a deck shows the deck can win that much. So the planning player's numbers are the
  better reading of each road, and I read everything below with it.

**Argued, not run, and the document says so:** that a person finds a road arranged; the bench, the vein and the
first morning's choice (none is built, so no run chose when to make a Cairn or a wall).

### The story's built things have their place

- Unchanged from round 5: the cairn and the drystone wall are two roads' counts; the Hone, the Lampstone, False
  Dawn and the prop keep their rules.
- The story's open slot on the first morning is filled with the three scalers (4.3).
- The story's section 12 still calls Raise the Fold, Light the Room, Temper and Struck Lode "the four things that
  stand and grow". With LN80 and LN78 all four are offered again, so the line is less stale than the revise found
  it. It is the story stage's.
- "The kind is built during the run" rests on Keld's bench (12.1), which is not built. In every run a Cairn or a
  wall came from a grant or a reward.

## The gate, part by part

No check is registered, so this is for the session's judgment by hand, against the gate's words in `graph.ts`.

| Part | What I found |
|---|---|
| The module's contract fits | **Fits.** I read 6.1's round 6 table against `docs/yard/harness/X4-contract.md`. No member is added. `init` only orders the draw pile, which the contract allows by name. The Fold's `from: 2` and Temper's number in the Work it is set are the module's own data and Work. The rarity no reward offers is core's `special`. The two leaf examples are by behaviour. Putting the two spikes back in the rewards (LN80, LN78) asks nothing of the contract. |
| Three or more growth systems | **Met.** Five named (7). The sentence on the ladder and Temper is corrected. |
| The risk module writes none of the defining module's state | **Met by structure, unchanged.** Nothing of `noise` moves. |

## LN84, clause by clause: the round's fence as it now stands

| Clause | Verdict | What I found |
|---|---|---|
| The mason's and the smith's routes stand as accepted (LN73) | **answered, with two readings** | Both win whole runs: the mason 93.5% of 400 with three walls, the smith 45.0% of 400. Round 6 changed both after round 5's were the ones accepted: the Fold pays from the second wall, and Temper waits a Work (readings 3 and 5; finding 5). |
| No test asks that more copies of a route's own kind lift it (LN75) | **contradicted** | Promise 34 and its test are that test (finding 6). |
| In whole runs a deck that takes rewards beats the route's first-morning card with no reward taken, by cards other than copies, for each of three routes | **not read by the revise; by my arms answered on its letter, on one kind of card a road** | The cairn road by a Brace, the smith by Braces and walls, the mason by a Cairn. No other reward read lifts the road it joins, and most lower it (finding 1). |
| The starter's cards are weak enough that a card taken is better than the cards it sits among (LN77) | **contradicted in play** | Finding 1. |
| Struck Lode stays as it is and is not withdrawn (LN80) | **contradicted** | Round 6 withdrew it (finding 2). |
| Light the Room is made a card a deck wants and is proved in whole runs (LN78) | **not done** | It was withdrawn instead, with no count built (finding 2). |
| A boss felled on a first Work is allowed and stays rare, read and printed for each route, with no cap that forbids it (LN74) | **partly** | Read and printed for each route (13.15). The smith's is forbidden by rule (finding 5). The Tor falls to the cairn road in 9% to 14% of runs: whether that is rare is reading 2. |
| What a boss does on its own turns is the content stages' | **answered** | Nothing here touches it. |
| The sentences of the referee's finding 7 are corrected | **answered but one** | I checked each where it stands. The story's line is the story stage's. |

## LN72, as the revise worked to it

For the record, since the revise's report is written to it. Its own table is fair: four clauses met and one in
part. Where LN84 has since changed a clause, I say so.

| Clause | The revise's verdict | Mine |
|---|---|---|
| Keeps round 5's three counts and their proofs | met | **met.** The proofs hold under the new rule. Two of its controls say more than they show (finding 7). |
| The seed alone wins markedly less than the road built on it | met | **met for two; thin for the mason.** 24.5% against 74.2%; 0.0% against 45.0%; 72.2% against 97.2%. The mason's seed alone wins seven runs of ten (finding 3). |
| Each further card of the kind, up to the third, gains more seeds than it loses | met, two steps thin | **withdrawn by LN75.** On unseen seeds the mason's third wall gains 10 and loses 13. |
| Read with a player that plans the road | met | **met.** The term is a switch (above). |
| Light the Room and Struck Lode win with partners or stop being offered | met by the second way | **overtaken by LN78 and LN80.** |
| No road fells a boss on a first Work in more than a few runs of a hundred | partly | **overtaken by LN74**, which allows it and asks that it stay rare. |
| Finding 7's sentences corrected | met but one | **met but one.** |

## The rows this brief names

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L13-story` | **answered** | The story is the base. Its slot is filled. |
| `L13-style` | **answered** | Nothing of the look moves. Temper beside the course still needs its place on the screen (ask `T3-lamp-beside`, open). |
| `L17` | **answered** | One defining mechanic, `course`. |
| `L5` | **answered** | No reading repeated. LN76 now asks the research to read how the reference games make a growing deck worth building: T1's, and finding 1 needs it. |
| `L21` | **answered as a list for A3** | 7.1. None is built or measured. |
| `L25` | **partly** | Three archetypes hold a road. Lamplight and Lode hold cards and, in round 6, no offered scaler: LN80 and LN78 give both back (finding 2). |
| `L26` | **read another way** | Reading 9. The owner's LN75 now says a second copy adding less is no fault; L26's own case, deck manipulation used twice, still waits on Tansy's removals (A1). |
| `L27` | **answered, unchanged** | Round 6 adds no status. |
| `L28` | **answered as a seed for A3** | 7.1. Not measured. My arm gives it a first reading: the Fold with a Cairn taken wins 85.0% to 91.0%, as much as with a wall. Mixing two roads' kinds already pays. |
| `L75` | **answered** | No count counts down; no rule fires on an announced turn. Temper's wait is the Work it is set, not a turn's number. |
| `L76` | **read another way** | Reading 7. Struck Lode pays an ore for every Work a fight goes on. Round 6 answered L76 by withdrawing it; LN80 keeps it as a source of ore. |
| `L80` | **answered** | No figure of a reference game is used as a line. |
| `L133` | **answered** | No count is flattened. |
| `P1` | **partly** | The cairn road pays a block a Cairn with no defence in it, and loses 11.6 health a fight in the Old Country. The smith now pays a Work. The mason's cost is thin: a wall is its count, its blow and its guard at once, and it loses 0.4 health a fight on the meadow (finding 3). The Fold's count was cut a step (reading 5), which P1 says not to do. |
| `P17` | **answered** | The revise ends with done and open and offers no automation. So does this report. |
| `B5.14-office` | **answered, one part read another way** | 12.1 stands. The raise is still offered after every fight won (reading 12). |
| `LN4` | **answered** | Dig and craft are the smith's road, build is two roads, the night is the dark. |
| `B5.25-kind` | **answered in its verbs; contradicted in one, as a deckbuilder** | No name is the founder's. But a deck is not built here: the strongest line takes one or two kinds of card and refuses the rest, and a deck that takes each first offer wins nothing (finding 1). |
| `B1.4-risk-relics` | **answered as a list for A3** | 7.1. Not built. |

## The late notes placed at this stage, and those that reach it

| Row | Verdict | Where, or what is missing |
|---|---|---|
| LN2, LN3 | **answered** | By structure. The smith's row is not read for order. |
| LN10 | **partly** | The bench stands. Its three-player comparison was not run under the final rule, which the document says. |
| LN17 | **answered** | Measured with the harness's driver, routes measure and lock. One gap filed as an ask (`T3-wave-leaf`), not worked round. |
| LN20 | **answered** | The base stands. No limit added. |
| LN43 | **partly** | The strong player clears Act 1 in 97.5% to 100% with the bare starter and with each built road, on my seeds and the revise's. The blind first run with a seed is still unread (T5's). |
| LN44 | **partly** | More than one way stands, which LN73 accepts. "Each way has to be arranged": the Fold's seed alone wins 72.2% (finding 3). |
| LN45 | **not this stage's** | Its (2): a spike first in the opening hand is taken. Its (1) is A4's, and LN74 restates it. |
| LN48, LN50 | **answered** | The rules stand but for the four round 6 names; no name moved. |
| LN51 | **answered** | Three built decks beat the bare starter, shares printed. |
| LN52 | **answered in part; A2's** | A spike first is taken. The whole first hand below the meadow was read and left to A2 (LN66). |
| LN53 | **answered, unchanged** | The light is as built. |
| LN57 | **answered** | The `scales` words are round 5's. |
| LN58 | **answered** | No scaler's height is cut to pass a line. The Fold's count moved a step (reading 5). |
| LN63 | **partly; A3's** | The routes measure at the tool's seed 1. |
| LN70 | **partly** | No check exists (ask `LN70-holder`). By hand the whole runs now name the Fold (finding 3). |
| LN71 | **answered** | Its four proofs hold under the decided rule. |
| LN72 | **answered as far as LN84 leaves it** | The table above. |
| LN73 | **answered** | The clause table. It closes the revise's open item 4 (reading 10). |
| LN74 | **partly** | Finding 5; reading 2. |
| LN75 | **contradicted by promise 34** | Finding 6. |
| LN77 | **contradicted in play; not in the document** | Finding 1. |
| LN78, LN82 | **not done** | Finding 2. |
| LN80 | **contradicted** | Finding 2. |
| LN84 | **partly** | The clause table. |
| LN85 | **partly** | The round is kept. The two weak cards were withdrawn, not retuned; the cause of their weakness is in section 8 in a line. |
| LN86 | **answered by the revise for its own findings; mine follow it** | 13.15's "How the rule was reached" gives a cause and tests it. Each finding below has a theory and what I ran to test it. |
| LN87, LN91 | **not done; a theory is found** | Finding 2. |
| LN88 | **not done** | Finding 2. No card is weighed against what its block would have held. |
| LN89, LN90 | **contradicted by the players as they stand** | Finding 4. |
| LN12, LN7, LN1 | **answered** | No identifier carries the title. No new name. Three acts by place. |

## The bold rows, and others I held it against

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L124: something that pops off | **answered for three** | The three roads go off. Light the Room does not, and is to be made to (LN78). |
| L122: scaling from several systems that combine | **answered** | Length, the row, the ladder and a road's count multiply for two roads; the ladder adds for the smith, and the document now says so. |
| L123: enemies grow by act | **not this round's** | No foe moved. |
| L125: no cap only for safety | **partly** | Temper's wait was added to hold a line the owner has since lifted (finding 5). |
| L9, L62 | **answered** | The gate's second and third parts. |
| L52: the text says what the game does | **stale in five places** | Finding 9. |
| L66, L129: trust no number until the harness plays well | **the heart of findings 4 and 7** | The pilot misses the Cairn's place, and its term pays for walls that do nothing. |

## Read another way

Each is defensible. Each could be overruled before T4 builds on it. The first five matter most.

1. **LN84's "cards other than copies" is read, by me, as cards that are not the road's own kind**: no Cairn and no
   Drive Home for the cairn road, no wall and no Fold for the mason, and for the smith any card, since its kind is
   forged and not drafted. On that reading the mason passes only by taking the cairn road's stone. *To overrule:*
   say which cards count.
2. **LN74's "stays rare" is left unjudged for the Great Tor.** The cairn road fells it on a first Work in 13.5% to
   14.0% of runs that hold a second Cairn by its fight, and 9.0% with Cairns as offered. The Mason falls in 2.5% to
   3.5% and the King in 0.5% to 3.5%. The revise called the Tor "not met" under LN72. LN74 allows it. *To overrule:*
   say that one run in seven is not rare; the ways open are in the document's 19, item 1.
3. **"A boss felled on the first Work is allowed" met a rule made to forbid it.** Temper lifts nothing in the Work
   it is set, so the smith never fells a boss on a first Work, and the rule costs the road half its runs (finding
   5). It was decided under LN72, three minutes before LN74. *To overrule:* fork `temper-step`, with a size between.
4. **The first morning hands over the scaler alone.** It was decided so that copies would have something to add,
   a test LN75 has withdrawn. It stands on another ground for two roads (their seed alone no longer wins a run) and
   not for the mason. For the cairn road the card is a second copy of a starter's card and adds three points
   (finding 8). *To overrule:* 4.3 back to round 5's seeds (a Cairn; the Fold and a wall; Temper and a worked
   Chisel).
5. **The Fold's count pays from the second wall (0, 1, 3, 6).** That is a step taken off a compounding payoff, which
   P1 says not to do, and it was taken to stop the seed winning alone. The seed alone still wins 72.2%. *To
   overrule:* the Fold's `from`; fork `mason-blow`.
6. **The first hand deals a spike first.** With it Temper is set on the first Work in 95% of fights below the
   meadow and the Fold stands on it in 99%. It is what makes Temper's wait cost so much, and part of what makes the
   Fold's seed so strong. It also answers part of LN45 (2). *To overrule:* 2.12.
7. **LN80 is read over L76.** Struck Lode shakes an ore loose at every Work, so a fight that goes on earns ore, and
   L76 says lingering earns nothing. The owner's newer word keeps the card "as it is". The noise is its price. *To
   overrule:* its ore falls only in a Work that dug (section 8 names that count).
8. **LN77 and LN27 pull against each other, and the document keeps LN27's starter.** The starter has held the
   row's movers since round 2 (LN20 (1)), and T5 put a Cairn and Drive Home where its two Braces were (LN27), so
   that the first fight shows the row. LN77 asks for weak basic attacks and blocks. Round 6 could not weigh them.
   *To overrule:* either way, and Act 1 is read again.
9. **L26 is read as rising counts and two Swing Throughs**; its deck-manipulation case waits on A1 (round 5's
   reading 9, unchanged).
10. **LN73's "no further count of them is asked" is read as closing "three ways, not four"** (the revise's open
    item 4 and the band `bold.routes` it names). *To overrule:* ask for a fourth.
11. **"The strongest player's hands" is the planning player**, a leaf with a term that pays for a road's things
    standing. It is the better reading (above), and it misreads decks whose walls or Cairns do nothing (finding 7).
12. **`B5.14-office`'s upgrade is offered after every fight won**, its scarcity the ore (round 5's reading 13,
    unchanged).

## Findings for a fixer, worst first

Each has a theory of why and what I ran to test it (LN86). Numbers are the planning player's on Hard under the
decided rule, confirm seeds 0 to 199, 200 runs, unless marked.

1. **Almost no card is worth taking: each road passes LN84's test on one kind of card and loses to the rest (LN84,
   LN77, B5.25-kind).** `worst` 8.

   | Road, and its seed alone | The reward taken, not of its kind | Runs won | Gained, lost against the seed alone |
   |---|---|---|---|
   | Cairn road, 22.5% | one Brace, given after the third fight | 43.0% | 54, 13 |
   | | Braces and Swing Throughs, as offered (1.5 and 1.4 a run) | 41.5% | 49, 11 |
   | | one Swing Through, given | 20.0% | 15, 20 |
   | | Chisels, Read the Grains, a Hone, as offered | 4.5% | 2, 38 |
   | | every first offer | 0.0% | 0, 45 |
   | Mason, 69.0% | one Cairn, given; Cairns as offered | 91.0%; 85.0% | 54, 10; 42, 10 |
   | | one Brace, given | 63.0% | 21, 33 |
   | | Braces and a Topple, as offered | 59.0% | 19, 39 |
   | | Swing Throughs and Chisels, as offered | 41.0% | 9, 65 |
   | | every first offer | 1.0% | 1, 137 |
   | Smith, 44.5% (every edge worked) | Braces and walls, as offered | 57.5% | 49, 23 |
   | | Chisels, a Mattock, a Sledge, as offered | 33.0% | 7, 30 |
   | | Swing Throughs and Read the Grains, as offered | 29.0% | 6, 37 |
   | | every first offer | 0.0% | 0, 89 |
   | The bare starter, 15.0% | every first offer | 1.0% | 2, 30 |

   - What it says: on its letter the test passes for all three. But what passes is a guard for the two roads that
     have none, and the cairn road's stone for the mason. The cards that work the row (Chisel, Swing Through, Read
     the Grain, Hone, Mattock, Sledge, Topple) lift no road they join, and lower it on every list but one (a single
     Swing Through beside the cairn seed: 15 gained, 20 lost). A first-timer who takes a card at each reward wins
     nothing.
   - Theory A, tested and mostly wrong: a found card loses because it comes at stone among forged cards. With found
     cards arriving at the act's metal the mason's Braces and Topple read 64.0% (59.0%), still under the seed alone;
     Swing Throughs and Chisels 40.5% (41.0%); the cairn road's raisers 6.5% (4.5%); its Braces and Swing Throughs
     48.0% (41.5%). The tier is a small part.
   - Theory B, fits every row and is not yet tested apart: the starter already holds the row's movers (a Chisel, a
     Swing Through, a Read the Grain), a scaler and its Cairn, and no Brace. So a mover taken is a second copy that
     thins the draw of the road's own cards in fights of three to five Works, and the one card that adds is the one
     the starter lacks. That is LN77 read backwards: the starter is not weak basics, and nothing lessens what a
     larger deck costs but the draw of two more than the blocks. Tansy's removals are not built.
   - *Missing:* LN84's test in 13.15, read for each road with a drafter that knows it, on more lists than my three
     a road. LN77's two parts in the document: what the starter holds and why (reading 8), and the means that
     lessens a larger deck's cost. A test of theory B: the same take lists on a starter whose movers are plain hits.
     T5's check for LN79 will have seven of the pool's kinds to answer for as the rule stands.
2. **Two cards were withdrawn that the owner has since ruled on (LN80, LN78, LN82, LN87, LN91, LN88, LN85).**
   `worst` 7.
   - Struck Lode goes back to the rewards as it is. Light the Room goes back as a card a deck wants, proved in
     whole runs with its partners, and weighed against what its block would have held.
   - The document says otherwise in: "On one page"; section 3's two rows and its last paragraph; 6.1's round 6
     table (the rarity); section 8's table, its bullet and its first paragraph; 16.0 item 14; promise 33; 17.2 and
     17.6.
   - Why Light the Room is weak (the document has this in a line): it adds one a Work from nothing, and fights last
     2.7 to 4 Works, for a block held the whole fight and a ring a Work. The routes measure reads it at ten times
     the health to turn 9, where it reads far over the line; in real fights the fight is over first.
   - Why it "did not go away sometimes" (LN87), a theory with its evidence: all five of the owner's recorded runs
     are on build `2e351b61` or `3842eef2` (one content hash). In that build `work.ts` moved a set-down light off
     its block on the meadow only (`r.place === "fell" && t.lampFree`), so his Lampstone left its block in Act 1
     and kept it in Acts 2 and 3. He took Light the Room in two of the five runs, and that card is a spike, which
     keeps its block for the fight by rule. The lane's module has asked no place since T4 round 3, and
     `test/work.test.ts` holds a Lampstone leaving its block in every place. No test says what Light the Room does
     with its block, because the rule is that it stays.
   - *Missing:* Light the Room's new rule and its whole runs; whether it leaves its block as a Lampstone does
     (LN88); a test that holds it; Struck Lode's row restored, with its ore counted as what it buys (LN81, T5's
     measure).
3. **The Fold is far ahead of every other ability (LN70, LN44, P1).** `worst` 7.
   - Taken alone on the first morning, no other card ever taken: 72.2% of 400 runs. The other seeds: 24.5% and
     0.0%. The bare starter: 13.5%. Built: 97.2% against 74.2% and 45.0%.
   - It is strong beside anything: with one Cairn 91.0%, with one wall 89.0%, with a Brace 63.0%. The Fold with
     Cairns as offered wins 85.0%, and Drive Home deals 52% of the damage there.
   - On a Hard tuned until the mason wins half its runs, the other two roads would win few. The owner's word for
     this was "solved"; LN73 accepts rival roads that win and does not accept one pick that wins alone.
   - Theory, tested: a wall is the mason's count, its blow and its guard at once, so the road pays its cost in
     nothing it misses. Health lost a won fight, by act (my seeds): the mason with three walls 0.4, 6.2, 7.0; the
     Fold alone 1.0, 7.1, 17.0; the cairn road with three Cairns 5.5, 9.0, 11.6; the bare starter 8.3, 10.0, 18.1.
     The routes measure, which reads damage, reads the Fold with three walls at a quarter of Drive Home with three
     Cairns (3.70 against 15.05). Whole runs read it as the largest, because they read what it saves.
   - No check would catch it (ask `LN70-holder`). The revise says so (its open 2).
   - *Missing:* LN70's reading by hand in 13.15: each first-morning card alone, side by side, as a line the
     document holds itself to. A cost of the Fold's own, measured (P1): fork `mason-blow` moves only the strike.
     The arms to try are a Fold that is no wall itself, or walls that strike only in a Work they took no hit.
4. **The players miss the Cairn's place, so the cairn road is read low (LN89, LN90).** `worst` 6.
   - My copy of the driver records where each Cairn is laid (`drive-ref2.ts` in my scratch). The cairn road with
     three Cairns, 7,196 lays: the planning player lays a Cairn as far left as it could go in 84.2%. In 15.8% a card
     laid in the same Work lies left of it, and in 5.3% that card is a Drive Home, so the Cairn neither counts for
     that hit nor lifts it. In the Old Country: 21.6% and 9.3%. Round 5's player: 8.7% and 3.0%. The starter's one
     Cairn: 8.7%.
   - Two rows a person would not lay (`out/trace-f10.txt`): seed 2000010, fight 10, Work 1 lays Cairn, wall, Drive
     Home, Cairn with a block still free; seed 2000017, Work 2 lays Drive Home on the fourth block and a Cairn on
     the fifth ("nothing is to its right for it to change").
   - Theory, tested: the beam cuts the row. Partly. At a beam of 240 the miss falls to 12.7% (a Drive Home 3.5%),
     and the road wins 79 of the same 100 seeds where it won 71 (8 gained, 0 lost). So most of the miss is the
     leaf's: its terms price how many Cairns stand and not where, and the planning term makes it worse (15.8%
     against 8.7%).
   - By LN90 no cairn number in 13.15 is to be trusted until this is mended; each is a floor, by 8 points or more.
   - *Missing:* a third example for 16.0 item 8, by behaviour: with two Cairns and a Drive Home in hand and three
     blocks free, the row is Cairn, Cairn, Drive Home. The cairn road's arms read again after it. The harness's
     check is asked for already (`LN89-holder`, `LN90-holder`).
5. **Temper's wait forbids a first-Work kill, and it is half the smith (LN74, LN73, L125).** `worst` 6.
   - The decided rule without the wait, every other switch the same: the smith wins **96.0%** [92.3, 98.0] of runs,
     106 seeds gained and 3 lost. Bosses fall on a first Work in 43.0%, 31.5% and 22.5% of runs, 41.9% of its
     fights below the meadow end there, and a fight is 1.7 Works. With the wait: 44.5%, and never.
   - So the two settings read are "often" and "never". LN74 asks for rare and welcome, with no rule that forbids
     it.
   - Theory: round 6's first hand deals Temper first, so without the wait it is set, and lifts, on the first Work in
     99% of fights. Round 5 read 21% to 32% with the first hand in the shuffle's order and its own player. The
     spike-first hand and the planning player doubled what the wait has to hold back.
   - *Missing:* a size between, read with the planning player: Temper lifting a step fewer in the Work it is set,
     or the count's first step smaller. Fork `temper-step` has no such arm. The document's line "the smith still
     wins 44.5%" beside what the wait costs.
6. **Promise 34 and its test fail a road when copies do not lift it (LN75, LN84).** `worst` 5.
   - Promise 34: "each further card of the kind, up to the third, gains more seeds than it loses". LN75: "a route
     is never failed because more copies of its own cards do not lift it". On my unseen seeds the mason's third
     wall and the cairn road's fourth Cairn would fail it.
   - *Missing:* promise 34 rewritten to LN84's test; 16.0 item 10 and 17.4 with it; the head, "On one page" and
     "What round 6 changed", which cite LN72 as the fence.
7. **Two controls say more than they show, because the planning term pays for things that do nothing (L129,
   LN90).** `worst` 4.
   - "The same deck and walls, no Fold: 0.0%" (13.15, section 8). The bare starter wins 15.0%, and round 5 read 9.0%
     for its mason's deck with no Fold. The term pays the pilot to lay walls that no Fold reads, and the deck clears
     Act 2 in no run.
   - "The cairn road, Drive Home never laid" clears Act 1 in 38.0%: the pilot builds Cairns nothing counts.
   - So "each scaler still carries its road" is true, and the size of it is the pilot's.
   - *Missing:* both rows marked as the pilot's in 13.15; an example for item 8 that the pilot lays no wall where
     no Fold is in the deck.
8. **The cairn road's first-morning card is nearly a blank (LN44, LN75).** `worst` 4.
   - No seed and one Cairn given after the third fight: 60.0%. The seed and the same Cairn: 63.0% (23 gained, 17
     lost). The seed alone: 24.5% of 400, against the bare starter's 13.5%.
   - Theory: it is a second copy of a card the starter holds, and the road is the second Cairn, which any deck can
     take. So the first morning offers the Fold, Temper, and a card worth three points.
   - *Missing:* a cairn seed a player would pick, measured beside the other two (the document names a Cairn and a
     Set a Prop as the alternatives).
9. **Words (L52).** `worst` 3.
   - The head and "What round 6 changed" give LN72 as what the round answers. LN84 is.
   - 19 item 1: "LN72 asks for no more than a few in a hundred". LN74 allows it.
   - 19 item 4 and the report's open 4: "three ways stand, not four". LN73 closes it.
   - Section 8: "A rare reward that lowers a run is a trap, so neither is offered". LN80 and LN78.
   - 13.15, "What it cannot say": "Every number above moves with it: the mason by fifty points". True between 0 and
     15; from 15 to 30 nothing moves.

One line for the base: no run of mine stalled. A fight that never ends is A1's (LN55).

## What was carried and what was dropped, checked

I checked the lane: one document changed, one folder added, no code, nothing committed.

- **Carried rightly:** the turn, the seam, the tiers, the noise, the dark, the forge, the meadow's sizes, the
  forks' arms, the three counts and LN71's four proofs.
- **Changed, as LN72 asked:** the seeds, the Fold's first paying wall, the first hand's order, Temper's Work of
  setting, the two spikes' rarity, nine sentences.
- **Now against a later row:** the two spikes' rarity (LN80, LN78), promise 34 (LN75), Temper's wait (LN74).

## Late notes

As `late-notes.md` stood at my last read: LN1 to LN91, 91 rows. It held 72 when I started. LN73 to LN91 were added
while I worked, and I read them before any of my own arms were chosen but the first batch.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Held: three acts by place. |
| LN2 | taken | Held by structure; the smith's row is unread for order. |
| LN3 | taken | Held: one kind a road, no typed list. |
| LN4 | taken | Held verb by verb in the rows' table. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | Held: round 6 adds no name. |
| LN8 | not mine | T2's story. |
| LN9 | not mine | T6's; withdrawn in part by LN48. |
| LN10 | taken | Held: the bench stands; rules compared by whole runs. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Held on its letter. |
| LN13 | not mine | The shape of a story draft. |
| LN14 | taken | Its (3) and (4) held under "the story's built things". |
| LN15 | not mine | The shape of a style draft. |
| LN16 | not mine | T6's. |
| LN17 | taken | Held. My runs used the harness's driver and lock in a scratch copy. |
| LN18 | not mine | T6's. |
| LN19 | not mine | The drafts' starting points; this is a revise round. |
| LN20 | taken | Held: the base stands. |
| LN21 | taken | I stopped for nothing. Each reading says how to overrule it. |
| LN22 | not mine | G1's and G3's. |
| LN23 | not mine | T4's forks. |
| LN24 | not mine | T4's. |
| LN25 | not mine | T7's. |
| LN26 | not mine | T4's. |
| LN27 | taken | Its starter is weighed against LN77 in reading 8; its two lines were not read again. |
| LN28 | not mine | A1's. The bench it owes is leaned on (finding 1). |
| LN29 | not mine | A2's. Findings 4 and 7 are evidence for it. |
| LN30 | taken | The order line is T5's by LN65; not read again. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. |
| LN33 | not mine | T7's. |
| LN34 | not mine | Neither the revise nor I wrote a string a player reads. |
| LN35 | not mine | T5's. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. |
| LN41 | not mine | A4's. |
| LN42 | taken | I read the heads of the owner's five runs for finding 2 (the build he played, the cards he took). |
| LN43 | taken | Held for the strong player; the blind first run with a seed is T5's. |
| LN44 | taken | Held: findings 1, 3 and 8. |
| LN45 | not mine | A4's. LN74 restates its (1). |
| LN46 | not mine | A1's. |
| LN47 | not mine | G1's. |
| LN48 | taken | Held: the rules stand but for round 6's four. |
| LN49 | taken | Each open item carries its asks and its band. |
| LN50 | taken | Held. |
| LN51 | taken | Held: three built decks beat the bare starter. |
| LN52 | taken | Held: a spike first; the rest is A2's. Reading 6. |
| LN53 | taken | Held: the light is unchanged. Finding 2 reads the played build's light. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. None of my runs stalled. |
| LN56 | taken | Held: every number is the planning player's, the stronger pilot. |
| LN57 | taken | Held: the `scales` words did not change. |
| LN58 | taken | Held; reading 5 on the Fold's step. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | not mine | Round 4's fence. |
| LN63 | taken | Held: partly, A3's. |
| LN64 | not mine | T4's leaf. Findings 4 and 7 give it two examples. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |
| LN67 | not mine | T4's. |
| LN68 | not mine | T7's. |
| LN69 | not mine | G1's. |
| LN70 | taken | Held: finding 3. |
| LN71 | taken | Held: its proofs stand; finding 7 on two controls. |
| LN72 | taken | Held clause by clause, and marked where LN84 changes it. |
| LN73 | taken | Held: the clause table; reading 10. |
| LN74 | taken | Held: finding 5, reading 2. First-Work kills read on my seeds for each road. |
| LN75 | taken | Held: finding 6. |
| LN76 | not mine | T1's research. Finding 1 needs it. |
| LN77 | taken | Held: finding 1, reading 8. Read in whole runs: 21 arms. |
| LN78 | taken | Held: finding 2. |
| LN79 | not mine | T5's measure. Finding 1's table is its first reading by hand. |
| LN80 | taken | Held: finding 2, reading 7. |
| LN81 | not mine | T5's measure. |
| LN82 | taken | Held with LN78: finding 2. |
| LN83 | not mine | T5's. |
| LN84 | taken | Held clause by clause: the round's fence. |
| LN85 | taken | Held: the round is kept; nothing here asks that it be thrown out. |
| LN86 | taken | Each finding has a theory and its test. |
| LN87 | taken | Held: a theory with its evidence in finding 2. |
| LN88 | taken | Held: finding 2. |
| LN89 | taken | Measured: finding 4. |
| LN90 | taken | Held: finding 4 says which numbers are a floor. |
| LN91 | taken | Held with LN87: finding 2. |

## Decided in my seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| I held the revise's result against LN73 to LN91, which came after it | Hold it against LN72 alone and leave the new rows to the next round | Late notes outrank the brief; LN84 says round 6 works to it; T4 builds from this document | Read "LN72, as the revise worked to it" as the verdict |
| I ran 55 whole-run arms of my own | Read the revise's outputs only | LN84's new test, LN89's play and LN74's cost had no reading at all | Ignore my tables; the scripts are `probe/ref1.sh` to `ref5.sh` in my scratch |
| "Cards other than copies" are cards not of the road's kind | Only exact copies of the seed card are copies | LN75 speaks of "drafting more of [a road's] own cards" | Reading 1 |
| The take lists are mine, three a road and "every first offer" | A drafter that searches lists | None exists; LN86 asks for a theory tested, and three lists a road tested two | Read finding 1 as a first reading only |
| Finding 1 has `worst` 8 and stands first | The withdrawn cards first, as the plainest contradiction | It is LN84's one new measure, and it reaches the starter | Take finding 2 first |
| The Tor's first-Work share is a reading, not a finding | A finding, as the revise had it open | LN74 allows it and gives no number for rare | Reading 2 |
| I filed no ask and changed no document | Asks for the Cairn's play and the leaf | The brief gives me my report and my notes; `LN89-holder` and `LN90-holder` are open already | The fixer files what it needs |
| I added a record to a copy of the driver, in my scratch | Read placement from traces by hand | 7,196 lays an arm | `drive-ref2.ts` beside the driver in my scratch copy |
| `worst` runs from 1 to 10, as earlier rounds used it | Another scale | The brief gives none | |

## Done

- Read the brief, `worker.md`, the late notes (four times; they grew from 72 rows to 91), the revise's report, the
  document's round 6 parts (the head, "On one page", "What round 6 changed", 2.12, 3, 4.3, 5, 6.1, 7, 8, 13.15,
  16.0, 16.4, 17, 18, 19), every arm of `synthesis/r6/arms.jsonl`, the patch's switches, the published routes
  table, round 5's referee report, the gate's verdict and words, the story's sections 6.2 and 12, the open asks,
  and the heads of the owner's recorded runs.
- Built my own copy, applied the patch, and reproduced four of the revise's arms to the digit.
- Ran 16 arms on unseen confirm seeds; 21 arms for LN84's test (five of them one card given, four with found cards
  at the act's metal); 8 arms for where a Cairn is laid, one at a wider beam; 8 arms for the planning term's size;
  one for Temper without its wait.
- Held the result against every row the brief names, the late notes, and the bold rows. Listed twelve readings and
  nine findings.

## Open, worst first

1. **Almost no card is worth taking** (finding 1). Asks: `LN77-holder`, `LN79-holder`. Band: none. `worst` 8.
2. **Struck Lode and Light the Room withdrawn against LN80 and LN78; LN87's test** (finding 2). Asks:
   `LN78-holder`, `LN87-holder`. Band: none. `worst` 7.
3. **The Fold is far ahead** (finding 3). Asks: `LN70-holder`. Band: none. `worst` 7.
4. **The players miss the Cairn's place** (finding 4). Asks: `LN89-holder`, `LN90-holder`. Band: none. `worst` 6.
5. **Temper's wait** (finding 5). Asks: `LN74-holder`. Band: none. `worst` 6.
6. **Promise 34 against LN75** (finding 6). Asks: `LN75-holder`. Band: none. `worst` 5.
7. **`bold.one-route` fails by construction; the routes measure cannot read the smith; Drive Home reads pool-fed
   on the pack** (round 5's, unchanged). Asks: `T3-rides-by-damage`, `T3-routes-tier`, `T3-filler-partners`. Bands:
   `bold.one-route`, `bold.routes`, `bold.spike-proved`. `worst` 5.
8. **Two controls and the planning term** (finding 7). Asks: `T3-wave-leaf`. Band: none. `worst` 4.
9. **The cairn road's first-morning card** (finding 8). Asks: none. Band: none. `worst` 4.
10. **Words** (finding 9). Asks: none. Band: none. `worst` 3.
11. **Temper beside the course has no place on a screen yet.** Asks: `T3-lamp-beside`. Band: none. `worst` 2.

## Not done

- No code, document or ask was changed: I wrote this report and my notes only.
- The first minute's two lines and the smith's row for order were not read again (T5's by LN65).
- Act 1 with a seed for the two shipped players was not read (T5's).
- The routes measure was not run again; I read its published table.
- LN84's test was read on three take lists a road, mine, and one deck that takes every first offer. No drafter
  searched for the best list.
- Theory B of finding 1 (the starter's movers) was not tested apart.
- No rule was looked for: not Light the Room's, not a cost for the Fold, not a size between for Temper.
- The dev-seed arms that reached the rule were not rerun; I checked their rows in `arms.jsonl`.
- No person has played the rule.
