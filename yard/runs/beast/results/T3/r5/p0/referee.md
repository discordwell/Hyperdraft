# T3 r5 p0 referee: the cage, revised

Stage T3 (mechanic) of `beast`, round 5, the referee. 2026-12-12. I read the mechanic document whole
(`docs/yard/beast/mechanic/synthesis.md` in the gameplay lane, uncommitted on `yard/beast/T3`), the reviser's report,
round 4's referee and verdict, the contract's source in core, and I ran the document's simulation again with probes of
my own: 51 runs, each one process under one slot of the worker lock. I changed no code and nothing in the lane.
Numbers are dev seeds with confirm seeds in brackets.

## The verdict in six lines

- **The gate's words.** Parts two and three hold. Part one: G1 and G2 are mended as the document says, and I read
  both against core's source. One path of G1's own kind is left out (G3, list one). It is a sentence and a test.
- **The simulation was run.** The lane's result files equal the reviser's, the tables are made from them, and the
  readings I ran again give his numbers to the digit.
- **Each route does clear more acts than every plain deck of seventeen**, on dev, on confirm, and on 80 dev seeds
  that chose no deck. That part of LN201 is met as measured.
- **But the lead is one free card in each route's deck, not the route** (finding T1). Take the card drawn off Turn It
  Up and the Show reads level with the plain decks. Put a maker of the same noise and no draw in Encore's place and
  the Volume reads under them. A plain deck with four Encores added clears more acts than either route.
- **The prize, the deck with nothing loud and the count off the list are mended.** The owner's example card, A
  Hundred Days, is now worth less than Steel Bars at a boss (T2).
- **The round stands** (LN85). The cage's rules are untouched and still answer the owner's words. What is wrong is one
  contract path and what a drawn card costs.

## The gate, part by part (`yard/harness/graph.ts`, T3; no check is registered, so by hand)

| Part of the gate | Verdict | What I read |
|---|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | Fits but for one path, G3 below. **G1's mend holds on its path**: `runTurnEnd` gives the risk module every event the defining module emits inside its own turn end, so a `door` the cage tells again there is heard, in order (`packages/core/src/mechanic.ts`); `dare` may read `enc.defeated`. **G2's mend holds**: no card of section 4 needs a refusal by target; `canPlay(es, s, card, face)` refuses A Hundred Days and Last One In by the room. `topdeck` is a chosen card of the hand (`ops/topdeck.ts`). A card may carry both modules' operations (the `cardOp` member's own words) | 13.1, 13.2, 13.4, 13.5 |
| Three or more growth systems (L9) | Holds: four. The worked case is recomputed for round 5's cards and its arithmetic is right (78, 42, 23) | 7 |
| The risk module writes none of the defining module's state (L62) | Holds by structure: `dare` reads the chassis's count and writes its own list; the count of dares taken reaches the cage by the dare card's own `cage` operation | 6, 13.2, 13.3 |

## List one: what fails the gate's own words

Only this list can fail the round. One item, in part one. It is small.

**G3. A door shut in the middle of a turn that empties the room is never told to `dare`.** (worst 2)
- Slam the Door and A Hundred Days cage from `cardOp.apply`. When that door takes the last thing, core wins the fight
  at once: `defeatEnemies` settles, `checkCleared` finds the room empty, and the outcome is set
  (`engine/encounter.ts`, `engine/waves.ts`). No turn end runs.
- G1's mend tells the turn's doors again at the cage's turn end. Here there is none, so `dare` hears nothing.
- A `dare` operation after the cage's on the same card would not fire either: the interpreter stops a card's later
  operations once the outcome is set (`engine/interpreter.ts`, `driveDownTo`).
- v0.5's `dare.run.close`, which 13.2 carries, books every dare still open as a forfeit owed. So a player who meets
  "the next door shuts on three" by slamming the door on the room's last three is billed the forfeit at the next
  fight and is never paid.
- Promise 19 says "as the room clears it is judged by the last door". Its eight fights play a slammed door with an
  end of turn after it. None plays a slammed door that ends the fight, so T4's tests as written would pass over it.
- The mend is the module's own and needs no core member. `dare` judges what is still open as the fight closes (its
  `cleared` say or `run.close`) by the chassis's count of things caged since the count it last noted. Say it in 13.2
  and 13.5, make it a fifth path of 13.4, and give promise 19 a ninth fight: a dare met, and one lost, by a door in
  the middle of a turn that clears the room.
- Two doors in the middle of one turn after one bet, the second clearing the room, leave `dare` a sum of two head
  counts. Say which door judges, or how the cage tells them apart.

## List two: tuning for later stages

None of these fails the gate. Each has its cause as a theory and the test that shows it. Acts are of 40 over Act 2
with health carried, decks of seventeen, the document's `sim.py` and its searching player, unless said. "Fresh" is 80
dev seeds (the pool's seeds 41 to 120) that chose no deck. My probes and their outputs are in my scratch folder
(`yard-trunk-lanes/beast/scratch/T3/r5/p0/referee`: `probe.py`, `sweep.py`, `sim2.py`, `batch1.txt` to `batch9.txt`).

**T1. The routes' lead is a card that gives its place back.** (worst 3; rows LN201, LN139, P1, LN88, LN137, L25)
- Round 5 mended "a maker does nothing alone" by having Turn It Up and Encore each draw a card. The document names
  the risk for a draw of two (2.2) and prices it. A draw of one is the same thing, one card smaller.
- Each route's deck holds one such maker. Read with and without its draw:

| Deck | dev | confirm | fresh, of 80 |
|---|---|---|---|
| The Show, as decided | 17 | 24 | 37 |
| The Show, Turn It Up drawing no card | 8 | 10 | 14 |
| The Show, Wait For It in Turn It Up's place | 13 | 6 | 21 |
| The Volume, as decided | 16 | 14 | 28 |
| The Volume, Hype Man in Encore's place (the same noise, no draw) | 3 | 3 | 9 |
| The Volume, Lights Out in Encore's place | 6 | 5 | 12 |
| Plain: scares; aimed; cover | 10; 3; 7 | 8; 11; 0 | 5; 13; 4 |

- And the same card piled, with no reader beside it:

| Deck | dev | confirm | fresh, of 80 |
|---|---|---|---|
| Plain scares | 10 | 8 | 5 |
| Plain scares and one, two, four, eight Encores added | 13, 20, 26, 23 | 8, 19, 25, 21 | four: 49 |
| Plain scares and four cards that do nothing added | 0 | 0 | |
| Plain scares and four Lights Out added (louder, and each holds its place) | 0 | 0 | |
| Plain scares and four Turn It Ups added (nothing reads their Hype) | 19 | 18 | |
| The Show and two Turn It Ups added | 35 | 33 | 65 |
| The Show's two readers and six Turn It Ups | 35 | 34 | |
| The Volume and four Encores added | 33 | 32 | |
| The starter, the three plain finds and four Encores, no scare found | 3 | 0 | 2 |

- **Cause, as a theory.** With no energy a card's whole price is its place in the hand of five (the document's own
  cause 1). "Draw a card" gives the place back. So the card's act is free: Loud 3 on the whole room, or Hype 3 kept
  for the fight. Every copy adds, and a larger deck is a stronger one.
- **The tests, run.** The draw taken off (the route falls to the plain decks). The count changed (one to eight
  copies: it climbs to four). A dead card in its place (none). A louder card that holds its place (none). At Act 3's
  sizes: the Show of twenty-four with four Turn It Ups added clears 16 (18) where the Show clears 4 (11).
- **What it means.** "Each route clears more acts than every plain deck of its size" is true of the decks read and
  is not true of the routes. A plain deck that takes the Volume's maker four times clears more acts than the Volume.
  The Show's strongest line is one card taken again and again (LN137). Round 4's finding stands under it: a route's
  readers and makers, without a free card, do not out-earn plain cards over an act.
- **To weigh, none a cap:** the draw priced as Read Me the Rules is (a card put back); a maker that pays now with a
  plain half and no draw, as Wait For It and Hype Man do; then each route read again. The second is read above and
  leaves the Show at 13 (6).
- **Not a knife edge in the sizes.** With the boss at 1.6, 1.8, 2.2 and 2.4 times (rooms 1.5, counting 2): at 1.6
  every deck clears 24 to 34 and the routes are level with the plain decks; at 1.8 the Show 27 (25), the Volume 27 (27), the best plain 18 (25); at 2.2 the Show 13
  (12), the Volume 6 (6), no plain deck more than 1 (3); at 2.4 the Show 7 (9), the Volume 4 (3), plain none. From
  1.8 up the routes lead, and the lead grows with the gate. That reading is as decided, with the free maker in.

**T2. A Hundred Days is worth less than Steel Bars at a boss.** (worst 2; rows LN7, LN85, LN90)
- Round 5 moved it to "the hardest pusher in the cage" because round 4's form needed no partner. Bosses of 20 at Act
  2's sizes from full health, the card in another card's place:

| In the deck, in place of | A Hundred Days | The card it replaces | A card that does nothing |
|---|---|---|---|
| The Show, Crowd Barrier | 6 (7) | 16 (15) | 0 (0) |
| Plain aimed, Steel Bars | 2 (2) | 9 (6) | 0 (0) |
| The Show, a Take Cover | 15 (13) | 16 (15) | 15 (9) |

- By acts, the Show with it in a Take Cover's place clears 3 (4) where Steel Bars there clears 5 (4), a blank 2 (1)
  and the Show 17 (24).
- **Cause, as a theory.** It works only on a turn it is in hand and a thing has run in, about three turns in ten at
  seventeen cards. Bars are banked on every turn, and a short cage is held for 2 health a bar. So the card spares
  bars a deck mostly has by then. At a gate Fright and health bind, not bars.
- **The tests, run** (two arms in a scratch copy, `sim2.py`). Kept in his hand until played: 10 (12) in a Take
  Cover's place, worse, because it then holds a place every turn. Played only on the biggest thing of the room: 16
  (12), no better. **To run:** a player who sees two turns and holds the boss under his nerve until the card comes.
  The search sees one turn, so this reading is not the last word (LN90).
- It is the owner's example. As built it is a card a strong player would pass for a common one.

**T3. No deck of the bars' cards or the crowd's cards clears an act.** (worst 2; rows LN176, LN177, LN189, LN86)
- 16.3 reads the two families in round 4's deck form, with one Take Cover and no draw, and calls them under every
  deck. I built them round 5's way: the starter, a Read Me the Rules, two Take Covers and every four of each
  family's seven cards. 35 builds a family. **None clears one act of 40 on dev seeds**, and the first five of each
  none on confirm. Plain decks built the same way clear 3 to 10.
- **Cause, as a theory.** The gate asks Fright on one big thing in the turns his count allows. Neither family makes
  aimed Fright at that size; the routes' readers do. Bars are not what binds at a boss (round 4's referee, T6).
- **Tests to run** (T5, as LN201 carries T6): Rattle the Bars at one for one; Peer Pressure at the whole push; each
  family at a gate of 1.6 to 1.8 times, where every deck passes; each by its rooms' cost alone.
- A third of the pool is bars' cards by the document's own count (3.3). They act on the mechanic and a deck built
  on them fails. That is data for A3, and LN177 is not met by the share alone.

**T4. Take Cover is what every act's deck stands on.** (worst 2; rows LN88, LN179)
- The Show with its second Take Cover as Steel Bars clears 5 (4) acts and as a blank 2 (1), where with it it clears
  17 (24). One Block card is worth more acts than any route card.
- **Cause.** Block costs only its place, and the act's price is health carried to a boss who takes 45 or more to
  beat. **Test, run:** above. **To weigh at A6:** Take Cover's number beside Duck's; what a second copy adds.

**T5. A slow line in an ordinary room pays a steady price.** (worst 2; row LN180; the reviser's open 3)
- The prize is mended: with round 5's card no deck of prizes beats a boss or clears an act, by the search or the
  stall, in the lane's files (`t2-prize-*`). No slow line beats a boss with any deck.
- What is left: in a room nothing rises. The slow lines still lose two to seven times the search's health, so the
  wait is not safe, and it is not dearer the longer it is held. Fork `left` holds the rule and is far too dear as
  drafted.

**T6. Six of the starter's ten cards can never be taken out.** (worst 1; rows LN77, LN154)
- Put Up Bars, Duck and Hello, Everybody! are kept by kind: three, two and one. Nan can thin only the four
  Surprise!. It answers LN154. It also takes most of the means LN77 names for a deck that has grown. **To weigh:** one
  copy of each kept, which needs a word from the harness on `kept` by copy.

**T7. Rules the document does not say, for T4.** (worst 1)
- Whether A Hundred Days' cell takes the bars. The simulation leaves them standing.
- What Slam the Door does on an empty cage, and whether such a door judges a dare.
- Who writes the Counting Man's count on a move he loses. A prize is core's `hesitate`, and the enemy turn skips a
  hesitating thing's whole effect, his count's operation with it (`engine/enemy-turn.ts`; v0.5 wrote the count as an
  operation of his move). Promise 9's test meets this, so T4 will find it; 13.1 should name the writer.
- Last One In is aimed by the player in the simulation and picked by the module in section 4.

## The three checks the brief names

- **The turn is its own.** No energy; five free cards; the price is noise on a room that runs in by its own nerve;
  the turn ends at a door that shuts, is held or bursts. Round 5 moved three cards toward the reference's shapes (a
  draw that puts a card back, two makers that replace themselves) and made the boss the place a deck's growth is
  asked for. The turn is still not the reference's energy against intents, not the first game's symbols, not the
  second game's row, and not the house SCP game.
- **The simulation was run.** `out-dev/` and `out-confirm/` beside the document equal the reviser's scratch copies
  file for file, and `sim.py` too. `tables.py acts 2 17` prints 16.3's first table from them. 96 result files hold
  no fight run to the cap. Run again by me: the acts of the Show, the Volume and two plain decks (17, 16, 10, 3);
  the example fight, which equals `example-boss.txt`; and `R5=0`, which gives round 4's decks file from git.
- **The story's built things have their place.** Story 12's six (a cage, a chalk mark, a door, his camera, a net, a
  shelter door) are each placed in 12.1. Nothing of the story or the style is changed (LN192).
- **Names and counts.** `titles.py check` on the 76 names, `belongs.py check` and `entries.py check` each exit 0.
  Counted from section 4: 53 kinds, Loud on 26, eight of Loud 3 or more, 47 with a format.

## The bold rows

- **Power that spikes.** Over an act the spike that exists is a free maker piled: the Show with two more Turn It Ups
  clears 35 (33) of 40. With the decks as built, the routes pass a gate plain decks do not. In the measure's own
  shape no deck reads near the growth line and the reading fell this round (16.7); `T3-refill-line` is open.
- **Scaling that combines.** At seventeen the Show needs both halves (none alone, at both sizes). Its lead over plain
  decks needs the free draw as well (T1). The Volume's maker alone, piled, beats the Volume.
- **Enemies that grow.** The Counting Man counts by two from Act 2 and counts through a prize; a thing that gets out
  is Cornered with no top; acts grow, the boss more than his rooms. Rooms' things do not grow in a fight.

## LN201, item by item

| Item | Verdict |
|---|---|
| G1, G2 mended | Yes, each on the path it names. One path of the same kind is left out (G3) |
| T2, the prize, at its cause | Mended. Read in the lane's files: none beats a boss or clears an act |
| T8, a deck with nothing loud | Mended: the kept cards alone win every Act 1 room and lose to the boss; none to the cap |
| T7, the count off the list | Mended: on 2.9's list and in the ask `T3-noise-count` |
| T1, each route above the plain deck, cause found and mended | Met by the number on three seed sets. Not met at its cause: the lead is a free card (T1 above) |
| T3, A Hundred Days priced | Priced, and past the mark: under Steel Bars at a boss (T2 above) |
| T4, the Volume's readers | Priced with a reading: the readers alone clear 1 (0) |
| T5, dares | By structure (a dare card is used up). Not run: the dares are not simulated |
| T9, Megaphone | Changed on LN139's ground; the reading does not tell the forms apart, as the document says |
| T6, T10 carried to T5 | Carried with their tests (17). T3 above adds a reading to T6 |
| The cage's rules stand | They stand |

## The owner's rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story, L13-style | answered | 22, 12.1; relied on and not changed |
| L17 | answered | one defining module, `cage` |
| L5, L80 | answered | the reference read for its reasons; LN178's count carried |
| L9 (the gate) | answered | 7 |
| L62 (the gate) | answered | 6, 13.3 |
| L21 | answered | 8.4. Not simulated |
| L25 | partly | two routes named and read above plain decks; the lead is a free card (T1); two families clear no act (T3) |
| L26 | answered | 16.6: two draws over one over none. A second Read Me the Rules in one hand draws the card the first put back |
| L27, L28 | answered | 8.5; Mixed Bag, Mixed Company, Never Seen Anything Like It. Netted has no reader |
| L75 | answered | nothing counts turns; a boss's count is a ramp; promise 25 |
| L76 | answered | promise 22; a dare card is used up (not run); no slow line beats a boss |
| L133 | answered | 8.6 |
| P1 | partly | each route keeps its cost; Hype's maker that replaces itself has none (T1) |
| P17 | answered | 25 |
| B5.14-office | answered | 12.3 |
| B5.25-kind | answered | the verbs are containment's and the challenge video's |
| B1.4-risk-relics | answered | three trophies. Not simulated |
| LN7 | read another way | below, 1; and T2 |
| LN10 | answered | 47 of 53 cards carry a format; the name checks pass |
| LN12-cage | answered | promise 1 |
| LN21 | answered | 12.6, unchanged from round 4 |
| LN74 | answered | the Counting Man threatens from his first turn, counts, and counts through a prize. Who writes that count is unsaid (T7) |
| LN75 | answered | five cards; a deck that grows thins its five. With a card that draws, a larger deck is the stronger (T1) |
| LN77 | partly | finds beat the starter's cards; draws lessen a larger deck; Nan's take-out reaches four starter cards (T6) |
| LN85 | answered | the weak families and cards are kept with theories, and the round stands |
| LN86 | partly | T1's four causes each had a test; the routes' lead was not read with the maker's draw off; 8.3's two theories are untested |
| LN88 | partly | every find is weighed beside a blank at Act 1; a card that gives its place back is weighed as if it held one (T1) |
| LN90 | partly | a draw goes first now; the search sees one turn (the card put back, A Hundred Days' timing) |
| LN137 | partly | each route's careless player is far under its search; the strongest line found is one card piled (T1) |
| LN139 | contradicted | Megaphone now keeps its place. Turn It Up gives Hype 3 for the fight and keeps no place: two more double the Show's acts (T1) |
| LN141 | answered | converters spend; the Volume's readers read only big noise, and alone clear 1 (0) |
| LN154 | partly | section 9's states; every deck holds a loud card; no fight to the cap in any file. The owner's run is not replayed, and the things that undo work are not simulated |
| LN172 | answered on paper | 2.9 says twelve counts as a player would; the big noise has a line of "3 or more" to learn. T7's cold read is the test |
| LN174 | answered | the pot is out; each count asks its own decision |
| LN177 | partly | the share is far over the reference's; two of the three reader families clear no act (T3) |
| LN180 | partly | the prize is mended and no slow line beats a boss; a room's price is steady, not rising (T5) |
| LN195 | answered | the plain floor is not what was built |
| LN170 | answered on paper | seven rules and eight counts in a starter fight. The careless player still bursts the cage 104 times in 160 starter fights; T7's cold read is the test |
| LN171, LN173, LN175 | answered | the tally and the pot are out of the fight; Hype goes one way up and no rule is added |
| LN176 | partly | 53 kinds where v0.5 had 32, each count by its parts; the bars' and the crowd's parts fail a deck (T3) |
| LN178 | answered | T1's count, carried (3.3) |
| LN179 | answered | nothing waits in the cage; every end of turn empties it |
| LN12, LN194, LN199 (placed here) | answered | a beaten thing goes into a cage; names and credits unchanged |
| LN13, LN189 (placed here) | partly | routes named with what each asks, counts by their parts; the bands wait on `T3-refill-line`; T1 and T3 |

## Read another way: for the owner to overrule before it is built

1. **LN7, the hundred days.** A card, changed twice: it now locks the hardest pusher already in the cage. Defensible
   on round 4's evidence. As built it is under a common card at a boss (T2), and the chalk at home still pays
   nothing.
2. **LN201 and L25, "each route reads above the plain deck".** Read as the decks of seventeen as built. Met by a
   maker that draws a card. Not defensible as the cause: the route without the free card is level with plain decks
   (T1).
3. **LN74 and L133, an act has a gate.** The boss is sized so plain decks fail. Defensible, and the order holds from
   1.8 to 2.4 times. With these numbers the strongest player with a route's deck passes Act 2 about half the time
   and Act 3 about one time in six. A4 and A6 size it; fork `gate`.
4. **LN179 and LN180, no safe place to wait.** Read as: nothing waits in the cage, a prize is used up, a boss counts
   through one. A steady price in a room is accepted. Defensible in part; the document says so itself.
5. **LN153 and LN154, the answer always held.** Three kept kinds, six cards of ten (T6). Defensible.
6. **LN141, the Volume's count.** Narrowed to "cards of Loud 3 or more" where the converters spend. Defensible. It is
   one more count and a line in it to learn (LN172).
7. **LN173 and LN176, the pot.** Out; its format is two prize cards, now used up. Defensible.
8. **LN189, a rule that reads Hype.** Still none. The arm with one lifts the Show to 19 (18) acts of 20. Defensible.
9. **LN177, many things acting on the mechanic.** Counted as share and as parts by name. The bars' and the crowd's
   parts do not yet earn a place (T3). Defensible as a count, not yet as depth.
10. **L75 beside LN74.** A boss counts two a move from Act 2, a lost move too. Read as a ramp. Defensible.
11. **L76 and the dares.** A dare card used up, so no pay grows with turns waited. By structure, not run. Defensible.
12. **LN21, the late spine room.** `post` is worded Fight, as the open ask `T7-post-word` wants.

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN208, 94 rows. None was added while I
worked.

| Rows | Status | How, or why not |
|---|---|---|
| LN201 | taken | the round's brief, judged item by item above |
| LN7 | taken | read another way; T2's reading of its card |
| LN10, LN12 | taken | formats counted; the three name checks run again |
| LN13 | taken | each route read on three seed sets; T1 |
| LN14, LN36, LN38, LN115 | taken | `scales` words, Fright through `loseHp`, a cage priced over the room, read against 13.1 |
| LN21, LN33, LN39, LN125 | taken | 12.6 read; unchanged from round 4 |
| LN74, LN75, LN77, LN85, LN86, LN88, LN90 | taken | the rows table; T1, T2, T6, T7 |
| LN137, LN139, LN141 | taken | the rows table; T1 |
| LN152, LN153, LN154 | taken | section 9's states and fixture checked; the kept cards' files read; T6 |
| LN170 to LN177, LN181, LN182, LN183, LN189 | taken | the rows table; T3; 2.9's twelve counts read |
| LN179, LN180, LN184 | taken | the prize's files read; T5 |
| LN187, LN199 | taken | the round's reason and its bounds |
| LN192, LN194, LN195 | taken | story and style unchanged; a beaten thing goes into a cage |
| LN196, LN197, LN198 | taken | 12.4's direction for SCP-3125 read against section 9's bound; the story is T2's |
| LN200 | taken | the ask `T3-noise-count` asks no new picture |
| LN178 | not mine | T1's count; carried in 3.3 |
| LN6, LN8, LN9, LN11 | not mine | T1's and T2's |
| LN15 to LN20, LN22 to LN30, LN34 | not mine | T2's, T6's, T7's, A3's and the harness's |
| LN31, LN32, LN35, LN37 | not mine | rounds 2 to 4 of v0.5's mechanic |
| LN40 to LN44 | not mine | T7's, T5's and A2's, on v0.5's pen |
| LN116, LN119, LN124, LN126, LN127, LN151, LN155, LN156, LN160, LN161, LN163, LN165, LN169, LN185, LN186, LN188, LN193 | not mine | T7's, A1's, G4's, T1's and the maintainer's |
| LN202 to LN208 | not mine | the owner's sound and fallen staff: G5's and T7's |

## Decided in this seat

| Decision | The alternative | Evidence | To overrule |
|---|---|---|---|
| G3 is on list one | pass part one and send it to T4 as a fifth path | promise 19 cannot be proved on the member it names for this path, and its fights do not play it; the carried `close` bills a met bet | read it as T4's first test and pass part one |
| T1 is on list two though it undoes LN201's main claim | fail the round on it | the brief: only the gate's words fail the round; a strong card is data (LN85) | send the round back on LN201's T1 by a late note |
| Acts read on 80 dev seeds that chose no deck | dev's first 40 and confirm alone | the decks were chosen on dev's first 20; confirm's 40 could not tell the Volume from a plain deck | drop them: dev and confirm give the same order |
| Two arms for A Hundred Days in a scratch copy of the simulation | report the weak reading alone | LN90: a weak reading is not trusted until the plain play is tried | ignore both arms; the reading as decided is in the first column |
| The two families swept in round 5's deck form, though LN201 carries T6 to T5 | leave it to T5 | 16.3 reads them in round 4's form beside decks in round 5's | T5 reads them again with the reference player |
| LN31, LN32, LN35 and LN37 are not mine | take their proofs as this round's bar | they are rounds of v0.5's mechanic | hold T1 against LN32 by name |

## Done and open

**Done.** The gate's three parts judged by hand against core's source. G1's and G2's mends read on their paths. One
path found that fails part one, with its mend. Seven findings of tuning, each with its cause and its test, four of
them with tests of my own run. The mechanic held against every owner row of the brief and against LN201 item by item. Twelve
readings the owner may overrule. The simulation checked as run, with the readings named run again.

**Open, worst first.**

1. No route can be read against the growth line until the ask `T3-refill-line` is answered; `bold.routes` and
   `bold.spike-proved` wait on it. The reading fell this round.
2. The dares, the fifteen trophies, seven card kinds, hiders, guards, the Porter, the Director and SCP-3125 are not
   simulated. T5's and T10's tests are carried to T5.
3. The owner's recorded soft-lock run is not replayed: no module holds these rules yet. T4's promise 24 plays its
   shape.
4. The gate has no check; this judgment is by hand.

**Not done.** I did not run the whole battery again, only the readings named. I did not read the five drafts. I did
not test a mend for T1, only its cause. I did not try a player who sees two turns for A Hundred Days. I filed no ask:
none of my findings needs another lane.
