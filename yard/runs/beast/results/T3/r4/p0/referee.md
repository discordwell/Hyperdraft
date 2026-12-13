# T3 r4 p0 referee: the cage

Stage T3 (mechanic) of `beast`, round 4, the referee. 2026-12-12. I read the mechanic document
(`docs/yard/beast/mechanic/synthesis.md` in the gameplay lane, uncommitted on `yard/beast/T3`), the synthesis's report,
the three judges, the contract (`docs/yard/harness/X4-contract.md`) and the core source it names, and I ran the
document's own simulation again with probes of my own. I changed no code and nothing in the lane.

## The verdict in five lines

- **The gate's words.** Parts two and three hold. Part one holds for every member but two paths the document does not
  name (list one). Each is mended by a sentence and a test, or by one ask. Neither changes the design.
- **The simulation was run.** The result files beside the document are the seat's own, byte for byte, and two readings
  I ran again give the document's numbers.
- **The routes are not yet what the document says they are.** Over an act with health carried, both route decks clear
  fewer acts than the plain deck of their size, and the Show's deck fewer than the starter of ten cards (finding T1).
- **A safe place to wait is back, by a card.** A plain deck with two copies of A Prize Nobody Asked For beats the boss
  20 times in 20 at both sizes, by taking his moves while it builds (finding T2). Row LN180 is contradicted by it.
- **The round stands** (LN85). The cage's rules answer the owner's words about the tally, the pot and the held door.
  What is wrong is in cards, numbers and two contract paths, and a fixer can take each from its cause.

## The gate, part by part (`yard/harness/graph.ts`, T3; no check is registered, so by hand)

| Part of the gate | Verdict | Where |
|---|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | Fits but for two paths: G1 and G2 below. Every other member named in 13.1 and 13.2 is in core as built. I read `atZero`, `aimable`, `cardOp`, `enemyOp`, `endTurn` with its `menu`, `name` and `search.seeds`, `defeatEnemies`, `addEnemy`, `healEnemy`, `loseHp`, `drawCards`, `kept`, `playedStaysOut`, `intentHidden`, `run`, `progress`, `value`, `scales`, and the map's terms in `MapRules` | 13.1, 13.2, 13.4, 12.6 |
| Three or more growth systems (L9) | Holds: four (the deck, Ruth's pages, trophies, the block), with a worked case whose arithmetic is right | 7 |
| The risk module writes none of the defining module's state (L62) | Holds: `dare` keeps its own list, bills a chassis hit, pays prize money; a dare card's bars and Hype are the cage's operation; Crowd Pleaser's Hype is the cage's | 6, 13.3 |

## List one: what fails the gate's own words

Only this list can fail the round. Both items are in part one. Both are small.

**G1. A door shut in the middle of a turn is not heard by `dare`.** (worst 2)
- The document judges a dare "at the next door that shuts" from what `dare.turnEnd` hears (13.2, promise 19).
- Core collects `heard` only while the defining module's own `turnEnd` runs (`packages/core/src/mechanic.ts`,
  `runTurnEnd` and `emitMech`). Slam the Door and A Hundred Days shut a door from `cardOp.apply`. That `shut` is logged
  and is not heard. v0.5 never shut a door outside the press, so this path is new.
- As written, a dare taken and then met by Slam the Door on three stays open and is judged by the next end of turn.
- The mend is the module's own and needs no core member: the cage keeps the turn's earlier shuts and tells them again,
  in order, at its turn end. Say it in 13.2, add it to 13.4's paths (four, not three), and give promise 19 a sixth
  fight: a dare met by a door slammed in the middle of the turn.
- Not said anywhere: whether A Hundred Days' cell of one judges an open dare. Say which.

**G2. A card that may be played only on a thing at half its nerve has no member.** (worst 2)
- Three cards ask it: A Hundred Days (the owner's example), Last One In, Too Scared to Swing. Promise 18's proof is
  "at one under half: `cannotPlay`".
- `aimable(es, s, enemy)` is not given the card, and `canPlay(es, s, card, face)` is not given the target. A module can
  refuse the card when nothing in the room is at half its nerve. It cannot refuse one target and allow another.
- As written, with a moth at half its nerve and the boss under it, the screen offers A Hundred Days on the boss. The
  card is then used up for nothing, or promise 18 is false.
- Two mends. An ask to the harness: `aimable` given the card. Or the document says the card does nothing on a thing
  under half its nerve, the screen says so on the target, and promise 18's proof is written for a room of two. The
  document's "no new core member is asked" is true only with the second.

## List two: tuning for later stages

None of these fails the gate. Each has its cause as a theory and the test that shows it. Numbers are dev seeds with
confirm seeds in brackets, 20 seeds a pool, the document's own `sim.py` and its searching player unless said. My
probes are in my scratch folder (`T3/r4/p0/referee`: `probe.py`, `probe2.py`, `probe3.py`, and one text file a
reading).

**T1. Over an act, a route deck is worse than a plain deck.** (worst 3; rows L25, LN13, LN88, P1, L133)
- The document reads decks of seventeen on single fights from full health, and names a route by bosses won. It reads
  acts with health carried only for the starter at Act 1's size.
- Acts cleared of 20 with health carried, decks of seventeen, at three sizes of Act 2's things:

| Things at | Starter (10) | Plain mix | The Show | The Volume |
|---|---|---|---|---|
| 1.4 times Act 1's | 20 (20) | 20 (20) | 6 (3) | 17 (19) |
| 1.7 times | 13 (15) | 16 (11) | 0 (0) | 7 (8) |
| 2.2 times, as decided | not read | 1 (0) | 0 (0) | 0 (0) |

- **Cause, as a theory.** A route's five cards hold five places in a hand of five and do little in a room that ends in
  about four turns. The document's own table has it: the Show loses 23.1 health a won fight and the Volume 18.0 where
  the plain mix loses 14.4. An act's six rooms at 4 to 9 health more each is more than the boss gives back.
- **The tests.** Acts with health carried for every deck 16.3 names, at a size where the plain deck clears about half
  (done above). The same with each maker given a plain half, as Wait For It has Block. The same at fourteen cards. A
  route's health lost by the turns its room took.
- **What it means.** "Each beats the plain decks only with its partners" is true of the boss from full health and
  false of the run. At the decided size no deck clears an act at all, so sizes are part of it (the document's open 4).

**T2. A Prize Nobody Asked For is a safe place to wait.** (worst 3; rows LN180, LN179, LN74, LN86, L76)
- 16.6 found it the strongest single find at Act 1's size. No plain deck of 16.3 holds it.
- In plain decks, bosses of 20:

| Deck | Act 2's size, 17 cards | Act 3's size, 24 cards |
|---|---|---|
| Plain mix (the document's) | 8 (11) | 0 (2) |
| The Show; the Volume (the document's) | 15 (16); 13 (12) | 8 (10); 10 (12) |
| Plain, 1 prize | 16 (18) | not read |
| Plain, 2 prizes | 20 (20) | 18 (19) |
| Starter, 4 prizes, 3 Take Cover | 20 (20), 6.8 (7.4) health lost a won fight | 20 (20), 9.8 (10.6) |

- The last deck clears 20 (20) acts of 20 with health carried at the decided Act 2 size, where no other deck clears
  more than one. Its boss fights take 18 turns.
- **The slow line with it.** A player who puts quiet cards down first, gives a prize to the worst loose thing, and
  plays a loud card only while the bars hold the whole room: 96.2% (93.8%) of Act 2's fights and 14 (10) bosses of 20,
  at 37 turns a boss, with no burst and no held door. The document's slow line wins no boss. At Act 3's size the same
  line wins 88.1% (87.5%) of fights and 1 (0) boss.
- **Cause, as a theory.** A lost move is the one effect in the pool that takes a thing's whole turn. The card is not
  used up. Fright never falls and bars stand in an empty cage, so every turn the boss loses is kept progress. In the
  simulation the Counting Man's count does not rise on a move he loses (`thingsTurn`). So the state "he holds a prize"
  stops the threat, does not end the fight, and costs nothing more the longer it is held: LN180's own words.
- **The tests, run.** Its count changed: 1, 2 and 4 copies, above. A dead card in its place: 0 bosses at both sizes on
  both pools. Used up when played: 3 to 4 (3 to 6) bosses at Act 2's size, 7 to 9 (11 to 12) at Act 3's.
- **Not read:** Too Scared to Swing (quiet, not used up) and You Won a House! are the same effect and are not in the
  simulation. Section 9's "nothing stops a thing's move but a shut door" is not true of the pool as drafted, and
  promise 9 says so itself.
- **Mends to weigh, none a cap:** the prize used up; a boss's count rising on a move he loses; a thing never losing two
  moves running. The first is read above.

**T3. A Hundred Days needs no partner.** (worst 2; rows LN7, LN13)
- In the plain mix: 1 copy beats Act 2's boss 11 (14) times in 20; 2 copies 15 (18), and Act 3's boss 11 (15). That is
  level with or over both routes.
- **Cause.** It skips half a boss's nerve and all of his push for one card.
- **Test, run:** its count, 1 and 2. To run: one a deck; the condition at three quarters of the nerve.
- The condition is the owner's example's draft number, so a move has its change entry (P8).

**T4. The Volume's scalers pay twice.** (worst 2; row LN141; the document's open 3)
- Air Horn and Wall of Sound read the noise that has already frightened the room, and do not spend it. Alone they
  beat Act 3's boss 7 (3) times where plain decks beat him 2 at most.
- **Cause.** Air Horn reads the starter's own five loud cards. The document names it and names the count to arrange
  instead (noise from cards of Loud 3 or more). **Test:** that arm, three ways. Not run by the seat or by me.
- The document dropped draft-4's Feedback for this row and kept Wall of Sound, which is the same shape.

**T5. Dares can be piled over turns.** (worst 2; rows L76, B1.4; the risk module is not simulated at all)
- A dare is judged at the next door, whenever that is. Dare cards are not used up. One door judges every open dare.
  So a player who holds the room plays Last to Leave each time it comes round and wins every bet with one cell of two.
  The pay then grows with the turns waited. Promise 22 forbids that for cells and does not read dares.
- **Cause.** v0.5 bounded a dare by the end of the next turn. That bound went, for L75, and nothing took its place.
- **Test.** A player who takes every dare each time round and shuts one door, beside one who shuts as soon as he can:
  prize money a fight by turns. **Mends to weigh:** a dare card used up; one open dare a bet.

**T6. The bank of bars: the document's cause is not the cause.** (worst 2; rows LN85, LN86, LN177)
- 8.3 says banked bars are wasted because a cell takes every bar. I ran the bank's deck under the arm where a cell
  takes only what it needs. It beats 0 (0) bosses and loses 23.8 (24.4) health a won fight, where as decided it beats 0 (0) and loses 23.8 (24.8).
- **Another theory.** Bars do not bind at a boss; Fright does. Rattle the Bars turns bars into Fright at a half, so 20
  bars are less than one Jump Scare. **Test:** Rattle at one for one; the bank's deck with two plain scares.
- **The crowd's cards.** The theory (the route's fuel is its own bill) has no test yet. **Test:** the crowd's deck
  with the push lighter, and with no panic.
- Bars have their readers by name (LN189), and in play those readers sit under a dead card. That is data for A3.

**T7. One count is not on the screen's list.** (worst 1; row LN172)
- Air Horn and Wall of Sound read "Loud played this turn". The fight keeps it (13.1 `writes`). 2.9 does not list it
  and the ask `T3-cage-screen` does not draw it.

**T8. A deck with nothing loud.** (worst 1; row LN154)
- Only Put Up Bars and Duck are kept. Nan can take out all five loud cards. That deck cannot frighten, so it cannot
  cage; with Block over the room's hits it cannot lose either. Promise 24's second player holds only the two kept
  cards, so its own test meets this. **Mend:** Nan never takes the last loud card, or one Surprise! is kept.

**T9. Megaphone with The Biscuit Tin.** (worst 1; row LN139)
- The Biscuit Tin is one of Nan's three opening trophies: Hype 3 from the fight's start. With it Megaphone, played
  once and holding no place after, lifts each of the starter's four Surprise! from 5 to 8 all fight.
- **Test:** the starter with Megaphone and Hype 3 at the start, beside a dead card. Trophies are not simulated.

**T10. Things argued and not run.** (worst 1)
- The dares. The fifteen trophies. Eight cards, Slam the Door among them, which open 1 names as what moves the
  routes' reading. Hiders, guards, the Porter, the Director, SCP-3125. The owner's recorded soft-lock run (no module).

## The three checks the brief names

- **The turn is its own.** No energy; five free cards; the price is noise on a room that runs in by its own nerve; the
  turn ends at a door that shuts, is held or bursts. That is not the reference game's energy against intents, not the
  first game's symbols on a case's steps, not the second game's row fired left to right, and not the house SCP game.
- **The simulation was run.** `out-dev/` and `out-confirm/` beside the document equal the seat's scratch copies byte
  for byte. No result file has a fight run to the cap. Run again by me: the slow line with the plain mix at Act 2's
  size (70.6%, 38.4, 8.19, 0: the document's numbers), and the Hype-rule arm three ways, which the document cites from
  an earlier pass it did not keep. With the rule, the Show's partners alone beat 12 (14) bosses of 20 at Act 2's size
  where the whole deck beats 14 (17), and 10 (6) against 6 (9) at Act 3's. Decision 3 of section 19 stands on that.
- **The story's built things have their place.** Story 12 hands over six: a cage, a chalk mark, a door, his camera, a
  net, a shelter door. 12.1 places each. Nothing of the story or the style is changed (LN192).
- **Names.** `belongs.py check` and `entries.py check` on the document, and `titles.py check` on the 54 card names,
  the 15 trophy names and the status names, each exit 0 when I ran them.

## The bold rows

- **Power that spikes.** Shown in worked numbers (8.1, 8.2) and at the boss from full health. Not shown over an act
  (T1). Not shown by the growth measure: no deck is near the line (`routes.line`) in either shape of the long room,
  and in the measure's own shape the Show with its partners reads under its partners alone and under itself among
  random cards on dev seeds (0.77, 0.82, 0.87). The ask `T3-refill-line` is open, and its own text gives a reading with
  the cage switched off that is still just under the line.
- **Scaling that combines.** The Show needs both halves at the boss (0 and 0 alone). The Volume does not at Act 3's
  size (T4).
- **Enemies that grow.** The Counting Man counts, a thing that gets out is Cornered with no top, and acts grow by
  size. A prize stops the first (T2).

## The owner's rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story, L13-style | answered | 22, 12.1; relied on and not changed |
| L17 | answered | one defining module, `cage`; Hype is a count inside it |
| L5, L80 | answered | the reference read for what is scarce and for a count's parts; the numbers cited are the owner's own count (LN178) |
| L9 (the gate) | answered | 7 |
| L62 (the gate) | answered | 6, 13.3 |
| L21 | answered | 8.4: four trophies each lift a limit and keep a price. Not simulated |
| L25 | partly | two routes and two families named; over an act the routes are worse than plain decks (T1) |
| L26 | answered | 16.6: acts 12, 19, 3, 20 for a dead card, a draw, two dead cards, two draws |
| L27 | answered | 8.5; Netted has no reader |
| L28 | answered | Mixed Bag, Mixed Company, Never Seen Anything Like It |
| L75 | answered | nothing counts turns; a dare is judged at a door; promise 25 |
| L76 | partly | no pay reads turns (promise 22), but dares pile over turns (T5), and waiting behind a prize is free (T2) |
| L133, P1 | partly | each route keeps its cost and nothing is capped; the large upside is not shown over a run (T1) |
| P17 | answered | 25 |
| B5.14-office | answered | 12.3 |
| B5.25-kind | answered | the verbs are containment's and the challenge video's |
| B1.4-risk-relics | answered | three trophies. Not simulated |
| LN7 | read another way | below, 1 |
| LN10 | answered | 47 of 54 cards carry a format; the name checks pass |
| LN12-cage | answered | promise 1; Slam the Door and A Hundred Days are cages too |
| LN21 | answered | 12.6; every term is in core's `MapRules` |
| LN74 | partly | the Counting Man threatens from his first turn and counts; a prize takes his move and his count waits (T2). The other bosses are directions |
| LN75, LN77 | answered | five cards; every plain find beats a dead card; draws and Nan's take-out |
| LN85 | answered | the weak families are kept with a theory, and the round stands |
| LN86 | partly | one theory fails its own test (T6); the strongest plain find is in no plain deck (T2) |
| LN88 | partly | each find is weighed beside a dead card at Act 1's size; a route's five places are not weighed over an act (T1) |
| LN90 | partly | the leaf was mended three times; the search sees one turn; its play of a route in a short room is not examined |
| LN137 | answered | each route's careless player is far under its search |
| LN139 | partly | no rule lifts the starter; Megaphone keeps no place and a trophy feeds it (T9) |
| LN141 | partly | the named converters spend; Air Horn and Wall of Sound do not (T4) |
| LN154 | partly | the table of states and promise 24; the owner's run is not replayed; a deck with nothing loud (T8) |
| LN170 | answered on paper | seven rules. The careless player bursts the cage 104 times in 160 starter fights, so a first-timer meets a burst often; T7's cold read is the test |
| LN171, LN172 | partly | 2.9 says every count as a player would; one count is missing (T7) |
| LN173, LN174 | answered | the pot is out; each count asks its own decision |
| LN175 | answered | Hype goes one way up and no rule is added |
| LN176, LN177, LN189 | answered | each count by its parts, by name; 54 kinds; the share note's floors are met for all three counts |
| LN178 | answered | T1's count, carried (3.3) |
| LN179 | answered | nothing waits in the cage; every end of turn empties it |
| LN180 | contradicted | by the lost-move cards (T2). The slow line the document measured does not use them |
| LN194, LN195, LN199 | answered | a beaten thing goes into a cage; the plain floor is not what was built |
| LN12, LN13 (placed here) | LN12 answered; LN13 partly | routes named with what each asks; the measure's bands cannot read them yet (open 1), and T1 |

## Read another way: for the owner to overrule before it is built

1. **LN7, the hundred days.** Built as a card, A Hundred Days, and as chalk on a cell at home that pays nothing. Not
   a tally on the door. Defensible: LN171 faults the tally, the hundred is unmoved, the change entry is written. The
   chalk at home is still a count that does nothing, which is what he asked about.
2. **LN173 and LN176, "what the pot and the tally become".** The pot is taken out and its format becomes two prize
   cards whose job is a lost move. Defensible under LN174 ("or taken out"). That job is T2's hole.
3. **LN189 and the rows judge, a rule that reads Hype.** None is added; Megaphone is the rule as a card. Defensible: I
   ran the arm again and the makers alone carry the deck with the rule.
4. **LN179 and LN180, no safe place to wait.** Read as "nothing waits in the cage". The row is wider: any state that
   stops the threat. Not defensible as it stands (T2).
5. **L76, lingering earns nothing.** Read as "no reward reads turns". Bars standing in an empty cage and Hype that
   never falls are kept, priced by the room's hits. Defensible, as the reference's Strength is, but for dares (T5).
6. **LN153, the answer always held.** Holding the door for 2 health a bar, on the end-turn control, with Duck kept
   and a burst to half nerve. Defensible; the careless player wins 99.4% of single fights with it and clears no act.
7. **LN177, many things acting on the mechanic.** The cage is counted as one mechanic with two halves, and its share
   is far over the reference's. Defensible. The bars' readers do not yet earn a place (T6).
8. **L75 beside LN74.** The Counting Man hits 1 harder each move. Read as a boss's ramp, not a timer. Defensible.
9. **LN21, the late spine room.** `post` is worded Fight on the plan, as the open ask `T7-post-word` wants.

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN200, 86 rows. None was added while I
worked.

| Rows | Status | How, or why not |
|---|---|---|
| LN7 | taken | read as built another way; T3's reading of its card |
| LN10, LN12 | taken | names and formats checked; the three name checks run again |
| LN13 | taken | each route read; T1 and the bold rows |
| LN14, LN36, LN38, LN115 | taken | `scales`, Fright through `loseHp` with its card, and a cage priced over the room, each read against the contract |
| LN21, LN33, LN39, LN125 | taken | 12.6 read against core's `MapRules` |
| LN74, LN75, LN77, LN85, LN86, LN88, LN90 | taken | the rows table; T1, T2, T6 |
| LN137, LN139, LN141 | taken | the rows table; T4, T9 |
| LN152, LN153, LN154 | taken | section 9's states and its fixture's arithmetic checked; T8 |
| LN170 to LN177, LN181 to LN183, LN189 | taken | the rows table; T7; the share note's floors read at 54 kinds |
| LN178 | not mine | T1's count; I read that it is carried |
| LN179, LN180, LN184 | taken | T2: the slow line read again with the lost-move cards |
| LN187, LN199 | taken | the round's reason and its bounds |
| LN192, LN194, LN195 | taken | story and style unchanged; a beaten thing goes into a cage |
| LN196, LN197, LN198 | taken | 12.4's direction for SCP-3125 read against section 9's bound; the story is T2's |
| LN200 | taken | the ask `T3-cage-screen` asks no new picture; T7 names what it leaves out |
| LN6, LN8, LN9, LN11 | not mine | T1's and T2's |
| LN15 to LN20, LN22 to LN30, LN34 | not mine | T2's, T6's, T7's, A3's and the harness's |
| LN31, LN32, LN35, LN37 | not mine | rounds 2 to 4 of v0.5's pen. LN32's second proof (each route deck beats the plain deck of its size) is the reading T1 makes |
| LN40 to LN44 | not mine | T7's, T5's and A2's, on v0.5's pen |
| LN116, LN119, LN124, LN126, LN127, LN151, LN155, LN156, LN160, LN161, LN163, LN165, LN169, LN185, LN186, LN188, LN193 | not mine | T7's, A1's, G4's, T1's and the maintainer's |

## Decided in this seat

| Decision | The alternative | Evidence | To overrule |
|---|---|---|---|
| G1 and G2 are on list one | pass part one and send both to T4 as a note | each is a place where the document's own promise cannot be proved on the member it names; T4's tests as written would not meet either | read them as T4's first tests: four paths, and promise 18 for a room of two |
| T1 and T2 are on list two though they contradict owner rows | fail the round on them | the brief: only the gate's words fail the round; a strong card and a weak route are data (LN85) | send the round back on LN180 by a late note |
| Routes read by acts with health carried, at sizes where a plain deck clears | the document's unit: bosses from full health | the run is played with health carried; 16.2 reads the players that way | read the routes only at the boss |
| A stall player of my own for LN180 | the document's slow line alone | the row asks for the safest slow line; the pool holds lost-move cards the slow line did not use | drop the reading; the search's 20 of 20 stands without it |
| LN31, LN32, LN35 and LN37 are not mine | take their proofs as this round's bar | they are rounds of v0.5's mechanic | hold T1 against LN32 by name |

## Done and open

**Done.** The gate's three parts judged by hand against the contract and core's source. The mechanic held against
every owner row of the brief, in a table. Two lists, kept apart: two contract paths that fail the gate's own words,
and ten findings of tuning, each with its cause and its test. Nine readings the owner may overrule. The document's
simulation checked as run, two of its readings run again, and probes of my own on dev and confirm seeds.

**Open, worst first.**

1. No route can be read against the growth line until the ask `T3-refill-line` is answered; `bold.routes` and
   `bold.spike-proved` wait on it. The readings there are far under the line in both shapes.
2. The owner's recorded soft-lock run is not replayed: no module holds these rules yet. T4's promise 24 plays its
   shape.
3. The risk module, the trophies and eight cards are not simulated (T10).
4. The gate has no check; this judgment is by hand.

**Not done.** I did not read the five drafts' documents whole, only their reports, the judges and the synthesis. I did
not run the whole battery again, only the readings named above. I did not test the crowd's theory or T4's and T5's
arms. I filed no ask: G2's ask to the harness, if that mend is taken, is the fixer's to file.
