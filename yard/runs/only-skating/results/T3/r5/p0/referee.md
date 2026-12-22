# T3 r5 p0 referee: the mechanic, refereed

Stage T3 (mechanic) of `only-skating`, round 5, seat `referee`. What is refereed: the page
`docs/yard/only-skating/mechanic/synthesis.md` in the gameplay lane, and its report
`run/results/T3/r5/p0/synthesis.md`. Notes: `run/notes/T3-r5p0-referee.md`. No code changed. One ask filed.

## In brief

- **No part of the gate's own words fails.** The two modules fit the contract, with six needs of core asked for.
  There are five growth systems. The risk module writes none of the defining module's state. List 1 is empty.
- **The probes were run.** I recomputed batch 3's table from its 12,000 rows and got the page's numbers.
- **The session arm's numbers are weaker than the page says.** At that arm's level the bare starter, with no card
  taken, beats the Act 3 boss in 72% of runs. So every session reading is a reading of one fight, the Receiver.
- **In the session arm a run still turns on the 720.** Runs that land none win 10.6%; runs that land one win 72.4%.
  That is the owner's complaint (LN572), unchanged. The page leaves it to his question 6, which LN636 allows.
- **No deck led by flips wins, in either arm:** 0 of 74 strict flip decks in each.
- **Nobody walks the gods' road.** The judging player holds one blessing, or none, in 296 of 300 session runs, and
  never more than three. It refuses in Acts 3 and 4 by its own hand rule. No run reaches the secret ending.
- **Dead Hang switches the doubling hit off for a Hands lead** (my probe, below). The page argues this and did not
  run it.
- **Eleven readings of the owner's rows** should reach him before T4 builds them. They are listed near the end.

## The gate, part by part

The gate's words are in `yard/harness/graph.ts` (T3). The session judges them by hand; this is what it reads.

| Part | Verdict | Where, and what I checked |
|---|---|---|
| The module's contract fits | **Fits, with asks** | Page section 9. `line` is the defining module, `secondWay: false`; `debt` is the risk module. Every member the page names is in `yard/packages/core/src/mechanic.ts`: `endTurn` with `menu`, `problem` and `search.seeds`; `cardOp`; `enemyOp`; `beforeBlock`; `afterHit` with the hit's `flags`; `afterDraw`; `keepsBlock`; `hub` with `leave.worth`; `run.close`; `counts`; `progress`; `value`. `forecastTurn` and `defeatEnemies(..., "fled")` are core's. The built pack already declares both modules with `writes` that keep apart. What core lacks is asked: `T3-most-health`, `T2-fourth-act`, `T3-judge-line`, `T3-rest-service`, `T3-reward-first`, `T3-arm-read`. Two needs were missing from the page's table and are asked now: `T3-coin-shop` (below) |
| Three or more growth systems (L9) | **Met** | Page 5.1: the deck, fixes, board parts, blessings, the road. The road is planning, not power; four remain without it |
| The risk module writes none of the defining module's state (L62) | **Met** | Page 9.3. `debt` brings a Bailiff through `addEnemy`. His manner is a flag on his hit, which `line` reads in its own `afterHit`. `debt` hears `feat` as a public event. Blessings that change the line are read by `line` from `debt`'s run state. T4's check compares `line`'s state round every `debt` call |

The shared core and the session arm can be built on one small change of core. The codex arm cannot be built until
`T3-judge-line` is answered, so "both play as variants" (LN636) waits on the harness.

## List 1: what fails the gate's own words

Nothing.

## List 2: tuning for later stages

Each is data. None fails the round. Numbers are from the synthesis seat's rows unless marked as my probe.

### For T5 (probes)

**T-1. The session arm's level.** Worst 3.
- At health factor 0.20, the level every session reading was taken at, the starter with no card after it beats Lord
  Alabaster in 71.7% of 300 runs. The starter with one 540 does in 100%. All of them die at the Receiver.
- The page's 540 table starts at 0.4 and says "a level where the starter alone never does". It leaves 0.20 out.
- Plain fights last 1.0, 1.4 and 2.2 turns by act. Acts 1 and 2 hold no ride decision.
- Theory: one rule set the level (the base wins half of whole runs) against a Receiver of 4,500, so the acts fell
  to a fifth. Each session reading (judging an offer, never riding, the god tricks, the staller) is then mostly the
  last fight's.
- Test: the starter-alone census at each arm's level. It should die in Act 1 or 2 before any reading is trusted.
  Then set each act on the reference player, as the page's 13.4 already asks.

**T-2. A run still turns on the 720 in the session arm (LN572, LN568, LN576, LN558, LN347).** Worst 3.
- Session base: 104 runs landed no 720 and won 10.6%; 196 landed one and won 72.4%. Decks with fewer than four spin
  symbols win 9%.
- Strict one-kind decks: spin 100%, grind 37%, Hands 24%, flip 0% (session); spin 76%, Hands 66%, grind 32%, flip 0%
  (codex). Codex runs with no 720: 31.4% against 61.7%.
- Theory: in the session arm only spin multiplies, so a deck's damage is its spins. This is the owner's question 6.
- Test: both arms on the reference player with the acts levelled; wins by the deck's lead kind, and wins among
  runs that land no 720.

**T-3. The offer has no measure past Act 2.** Worst 3. Rows LN322, LN567, LN573, LN612, LN625.
- The judging player takes blessings by act: 134, 15, 3, 0 (session) and 126, 110, 0, 0 (codex). 169 of 300 session
  runs take none and 127 take one.
- It is a hand rule (`decide_blessings` in the seat's `osk5.py`). It refuses in Act 3 and 4 unless the deck holds
  four of every kind. In the codex arm it takes only three of the twelve blessings, and only at a stash.
- So "judging beats refusing by 4.0 and 7.3 points" is a reading of one blessing in Act 1. Nine of the codex arm's
  twelve are taken only by players who lose every run.
- Theory: the feat grows to the 4x4 and the Groove while a debt's price stays, so past Act 1 no deck this drafter
  builds can pay. The rule knows that and refuses.
- Test: the built game's weighing (`hub.leave.worth`) and rollouts in place of the hand rule; refusals by act; each
  blessing forced alone (draft-4's measure); a placed player at each act's start with a deck built for that act's
  feat.

**T-4. The secret ending is unreached and unshown (LN621, LN625).** Worst 3.
- `secret` is 0 in all 69,300 rows of the seat's five files, placed players included.
- Codex arm: all 600 placed runs end on turn 1 of the park. She arrives with 22 most health (eight blessings at 6
  each) and a missed line costs 20 a debt. The page says only that no placed player reached it.
- Session arm: the placed all-kinds kit beats the Receiver in 93.5% and never redeems Velvet.
- Theory: the park's player does not plan 32 symbols (the page's own). But nothing shows a deck that can.
- Test: an existence run before any player: a built deck and a fixed order of play that lands the 8x4 from an empty
  bar at the Last Park under each arm's rules. Then T5's placed player with a planner (LN626).

**T-5. Dead Hang lets a Hands lead ride at a flat price (LN180, LN619).** Worst 3. My probe.
- A scripted waiter that never lands, 100 dev seeds a cell, the decided rules, on a copy of the seat's simulation
  (`waiter.py` in my scratch folder).
- Grind waiter, health lost by turn, session Act 2: 0.6, 2.0, 5.0, 9.5, 21.3, 52.6, 122.6, 253.0. This is the
  page's table again.
- Hands waiter under Dead Hang, same fights: 4.3, 5.1, 5.4, 5.9, 5.6, 8.3, 7.1, 8.8. The held hit reaches 473 by
  turn 8 and is never paid.
- By turn 5 her line would fell every foe of a plain fight in 99% of session Act 2 fights and 100% of codex Act 2
  and Act 3 fights. That landing pays none of what is held.
- In the session arm's Act 3 hard fight the line never fells the room in 8 turns, so there the bill does come.
- Theory: points never decay, so a waiting line grows until one landing ends the fight, and a landing that ends the
  fight cancels the bill. In the codex arm each ride also adds damage for every symbol of the longest kind.
- Test: `fights.safe-wait` with a Hands waiter in the built slice, as fork `god-tricks` already names. Arms to read
  beside it: the held hit lands at every landing; the held hit lands once it passes her health.

**T-6. One kind and a splash is not the best deck in the session arm (LN510, LN511).** Worst 2.
- Even mix 79.0%, random draft 80.0%, one kind and a second 51.0%, strict one kind 40.0%.
- The page's theory is the level. Its evidence is one row of six, where the base leads the mix by 9 points at
  about ±7, with every deck under 34%.
- Test: fork `signature` as written, after T-1's levelling.

**T-7. The 540 (`five_forty`; LN512).** Worst 2.
- Codex arm at its level: the starter and one 540 beat Lord Alabaster in 26.0% of runs with spin on trick points
  and 30.7% with spin on every point. The starter alone: 0%. So the rule the page moves for LN512 does not answer
  it in that arm.
- Theory: three symbols for two energy, one energy after its fix, is the most symbols an energy outside the rares.
  Both arms pay symbols faster than linearly (the multiplier; the square of the longest kind). The card's reach is
  in its symbols.
- Test: the census with the 540 at two spins; with Long Rail (three grinds for two) in its place in the codex arm;
  with two 540s; with a dead card in its place, which is the starter census.

**T-8. The feat's damage beside the best other landing (LN574).** Worst 1.
- Unread, as the page says. One thing it does not say: the 4x4 is the signature line's best shape, so in Act 2 the
  landing that clears a debt is also the landing with the largest bonus.
- Test: by act, the mean damage of feat landings against the strongest landing that is no feat.

**T-9. Unmeasured claims.** Worst 1. Lean On It "measured as a scaler" (LN141); the seen rule in play; a fix against
a new card (LN530); the parties on the decided rules (LN352); the Lantern Men.

### For T4 (mechanic in text)

**T-10. Promise 32 cannot hold in the session arm.** Worst 2. `skate` is listed "only while Velvet stands at 1" and
"the line holds the 8x4". Section 3 gives the session arm one landing that puts Velvet to 1 and holds the 8x4. Under
that rule she is not at 1 while the line holds it, and the line is empty after. Word the promise by arm.

**T-11. Promise 36 against the page's own pack (LN529).** Worst 2. "Never a number alone." Ten fixes in 6.3 are a
number alone: Scout, Mixtape, Wind Up, Carve, Rail Ride, Dig In, Grinder's Due, Hold Tight, Late Grab, Showboat.
- Theory: a reader's fix raises its step, which is the bump the owner faulted.
- Test: T5's same-Rest test by kind of fix (cost, symbol, clause, number). If number fixes are picked least, they go.

**T-12. Promise 38 against two rules (L75).** Worst 2. "No rule fires on a turn's number." The Teeming eat the spot's
bonus "after two turns" (2.12). The codex arm's Bailiff line ends at its fifth hand (promise 50). The buildable
judge's item 8 named the second; the page does not answer it.

**T-13. An empty turn's closing-in hit was never played.** Worst 1. Page 2.1 and promise 7: a turn ended with nothing
in the line counts as a ride. The simulation deals no hit and does not advance the count on such a turn.

**T-14. One sentence of section 1 is false in the session arm.** Worst 1. "Here the power comes first and a feat lets
the debt go." In the session arm a blessing sleeps until paid.

### For A3 (the pool)

**T-15. Flip cards and the Kick's route (LN568, LN576, LN598).** Worst 2.
- Flip-led decks win 14% and 3% (base), 5% and 5% (one kind with its two-kind tricks), 0% and 0% (strict).
- Theory: flip cards carry points in place of symbols (Double Flip is two flips for two energy, Triple Flip three
  for three), so they feed neither arm's payoff; a flip saves symbols a flip deck does not hold; Four Under keeps a
  bar that pays nothing.
- Test: a flip deck with a three-flips-for-two card in the 540's shape, against the same deck without, same seeds.
  And the page's own: two more flip payers.

**T-16. The three riding god tricks are small (LN521).** Worst 2. On against off: +2.0 ±2.3 (session base) and
+1.7 ±2.8 (codex base).
- Theory: they act only on a ride, and fights end in one or two turns at this level.
- Test: on against off by fight length, after levelling.

**T-17. The Bailiffs' manners change no run (LN577).** Worst 2. +0.4, 0.0 and +1.0 points with them off, by the
page's own count. "More sinister in what it does to her" is so far a name.
- Theory: each bites only when a hit gets through on a ride, and he is paid or felled within a turn or two.
- Test: on against off among runs that hold two debts or more; health the careless taker loses to them.

**T-18. The two parts the owner named do not read strong (LN603).** Worst 2. In the session arm both count
blessings awake, and the judge holds one at most.
- Test: a placed player with four awake, each part against a dead part.

**T-19. Two loose rows left thin.** Worst 1. No part softens a debt's cost (B1.4-risk-relics). No card applies or
reads a status: all five statuses are foes' moves on her (L27). No rule makes a second deck manipulation better
than the first (L26).

## The three checks the brief asks

**Is the turn its own?** Yes. Page section 1 holds it against the reference and all five other games of the yard:
Her Mark, The King Below, Everybody Back In, Mothlight, Last Train. Nothing acts until the line lands, and the
turn's decision is its end. T-14 is the one wrong sentence.

**Was the simulation run?** Yes. The synthesis seat's scratch holds the patched simulation, three batches and the
park cells. Batch 3 has 12,000 rows, no error row, 150 dev and 150 confirm seeds a cell, no frozen seed. My
recount: base 51.0 and 45.7; judge +4.0 ±2.7 and +7.3 ±4.9; every blessing -51.0 and -45.7; even mix 79.0 and 3.7;
never rides -28.0 and -45.7. These are the page's. What the page argues and did not run:

- Dead Hang "closes the ride that never ends" (15.3). No Hands waiter was played. T-5 is that probe.
- An empty turn's closing-in hit (T-13).
- The seen rule, LN530, LN574 and each blessing alone, all of which the page lists as unread.

**Do the story's built things have their place?** Mostly.

- Placed: spots by the story's shapes (2.9); each party's want as a move (2.12); each boss with its god; the stash
  and its wrapped offer; the pump room; the Last Park's rails and their Bailiffs; Velvet at 1; the Receiver; *Skate
  with her*; board parts as the run's relics.
- Waiting on an ask: cans (`T3-cans`); two more hard fights and the Lantern Men (`T3-page-adds`).
- Not placed: the Attendants' stoppers and their push off the exhibit; the Bought handing her one of their debts,
  which is a mark on her next landing here. Both are small and the page says why for the second.

## The rows, one by one

Verdicts: **answered**, **partly**, **contradicted**, **read another way**.

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story | answered | story round 5 read first: its 3.2, 3.3, 6.5, 6.9, 7.4 and hand-off are all taken up |
| L13-style | answered | look round 5 read: one symbol a kind (2.2), spots drawn from the pack (2.9) |
| L17 | answered | one defining mechanic, the line |
| L5 | answered | sections 1, 2.11, 18; one pool for both arms |
| L21 | answered | 5.2: Folded Deck, Slate Tape, priced on the mechanic |
| L25 | answered | 5.2: six routes |
| L26 | partly | T-19: left to A3 |
| L27 | partly | T-19 |
| L28 | answered | the Hat Trick, the 4x4, the signature line, Patchwork Deck |
| L75 | contradicted | T-12: the Teeming's two turns; the codex arm's five hands |
| L76 | answered | promise 37; 4.2 |
| L80 | answered | 2.11 gives the reasons; the economy's numbers stand by LN541 |
| L133 | answered | 5.1 |
| P1 | partly | the session arm keeps the owner's ×4; the codex arm halves it (question 6) |
| P17 | answered | section 19 |
| B5.14-office | answered | 2.11, section 8 |
| B5.25-kind | answered | sections 1 and 18 |
| B1.4-risk-relics | partly | T-19: two parts raise the upside, none softens the cost |
| LN74 | answered | 2.12; promise 41 |
| LN75 | answered | no route is failed for its copies |
| LN77 | partly | the starter is plain; what lessens a large deck's cost is the shop's removal and draw cards only |
| LN85 | answered | weak things are kept as data with a test (section 19) |
| LN86 | partly | theories are given for the mix and for flip; the level and the judge are said only in part (T-1, T-3) |
| LN88 | answered | 5.2: a part keeps no place, so it is priced on the mechanic |
| LN90 | partly | the searching player plays the plain plays; the judge and the park's player do not (T-3, T-4) |
| LN137 | partly | each route has a late decision on paper; session runs still turn on one thing (T-2) |
| LN139 | answered | 5.2 |
| LN141 | partly | Lean On It is in the pack and unmeasured (T-9) |
| LN154 | answered | 4.3; promise 39 |
| LN172 | answered | 4.1 and 11.5: eleven counts, each with its sentence |
| LN174 | answered | 4.1: Hands and Grip, closing in and held |
| LN177 | answered | 6.1, 11.8 |
| LN180 | partly | T-5 |
| LN238 | answered | 5.2: joins, most unnamed |
| LN258 | answered | the verbs are skating's |
| LN259 | answered | the Levy and the Licensed take coin |
| LN260 | answered | the Greedyguts grab and bite |
| LN261 | answered | the Attendants polish and rope her off; the lord's pool |
| LN262 | read another way | session arm: the cost comes first and the power after the feat. Codex arm: answered. Question 3 |
| LN263 | answered | 2.6 |
| LN264 | answered | as given |
| LN266 | answered | own names; T4 searches the new ones |
| LN273 | answered | sixteen parties, each with a move on her turn |
| LN297 | answered | readers never count their own symbol or a plain card; the starter prints none |
| LN317 | answered | 2.7 |
| LN318 | read another way | not built, on LN321 and LN322. Defensible |
| LN319 | answered | nothing a player always takes is offered |
| LN323 | partly | T-3: the judge is a hand rule |
| LN324 | answered | measured: taking everything loses every run |
| LN325 | answered | 2.11, 5.1 |
| LN332, LN334, LN340 | partly | the pool's shape for A3; the pack is 58 cards and 14 parts |
| LN498 | answered | 2.5, 2.6 |
| LN499 | read another way | settled by argument (no third ladder), not by a measure. Defensible |
| LN500, LN501 | answered | the line is kept in both arms |
| LN502 | answered | the button prices the ride; she rides on 37% and 31% of turn ends |
| LN509 | answered | Ultimate is the screen's word |
| LN510 | partly | met in shape in the codex arm; not in the session arm (T-6) |
| LN511 | partly | measured; the session arm's result is the other way (T-6) |
| LN512 | partly | T-1, T-7 |
| LN513 | partly | every kind pays at each symbol; only spin's pay wins runs in the session arm |
| LN521 | partly | form answered; weight not (T-16) |
| LN522, LN523 | answered | four god tricks; the class is built |
| LN529 | contradicted | T-11 |
| LN530 | partly | unmeasured (T-9) |
| LN538 | answered | seven cards, two sold only there; core needs `T3-coin-shop` |
| LN540 | answered | ranges by tier; core needs `T3-coin-shop` |
| LN541 | answered | 2.11 |
| LN542 | partly | the shape only; the cards are A3's |
| LN545 | answered | three parts at random, one taken |
| LN546 | answered | 5.2, 6.2 |
| LN558 | partly | spin still decides the session arm (T-2) |
| LN559 | answered | both attempts behind one switch |
| LN560 | answered | the ladder, the seen rule, the god's own kind or a price in health |
| LN561 | answered | a debt comes due before the boss in both arms |
| LN562 | answered | the staller loses 17.0 points (session); no ordinary fight pays (codex) |
| LN563 | answered | no reward reads a fight's length |
| LN564 | answered | the gifts stay |
| LN565 | partly | a sleeping blessing cannot pay its own debt; each gift's worth is unread |
| LN566 | answered | promise 25 |
| LN567 | partly | T-3 |
| LN568 | contradicted | as measured: T-2, T-15 |
| LN569 | answered | built as given, in Act 1 |
| LN572 | contradicted | in the session arm, as measured (T-2); nearer in the codex arm |
| LN573 | partly | unread |
| LN574 | partly | T-8 |
| LN576 | contradicted | for flip in both arms, and for every kind but spin in the session arm |
| LN577 | partly | T-17 |
| LN580 | answered | *Skate with her*; Velvet rides and never lands |
| LN594 | answered | withdrawn by LN597: Walk on stays, and moving on refuses too |
| LN598 | answered | four jobs, four gods; cards for each kind |
| LN599 | answered | 2.4. In the session arm a flip is spent and does not decay: the side by side asks him |
| LN600 | answered | Hands; Grip beside the bar |
| LN601 | partly | the pool's shape and the Receiver; the acts are soft (T-1) |
| LN602 | partly | never riding loses; the safe road loses 4.7 points, inside noise, in the session arm |
| LN603 | partly | T-18 |
| LN604 | answered | spin decks win most in both arms |
| LN605 | read another way | his figures stand in the session arm; what spin multiplies is moved; the codex arm halves them |
| LN607, LN608 | answered | grind cards carry Block; Dig In |
| LN609, LN610 | answered | 2.2, 2.4 |
| LN611 | answered | as given |
| LN612 | answered | by rule. No measured player holds more than three (T-3) |
| LN613, LN614 | answered | 2.10 |
| LN615 | answered | the counter under the bar; one function |
| LN616 | answered | 2.9 |
| LN618 | answered | as given |
| LN619 | read another way | 2, 4, 8, 16 as given. Dead Hang holds it and a winning landing cancels it (T-5) |
| LN620 | answered | 2.10 |
| LN621 | partly | the rule is written; promise 32 (T-10); unreached (T-4) |
| LN624 | answered | 2.2 |
| LN625 | partly | careless taking loses; the hard road has no walker (T-3, T-4) |
| LN627 | answered | both attempts are built on |
| LN628 | partly | clears that scale: yes. Play about the tricks: in form. Deeper selection: A3's |

Rows of the send-back that are not this stage's: LN494, LN578 and LN622 (the story's); LN496 and LN503 (the
slice's); LN518 to LN520 (the look's). LN497 is answered: the tricks' names stand.

## Readings to overrule before they are built

The six questions of `attempts/SIDE-BY-SIDE.md` section 5 stay open and are not repeated. These are the page's own
readings beyond them. Each has a switch on the page.

1. **L62.** Read as "no debt takes a symbol or a point". So the Kick's Bailiff stops her flips saving for a turn,
   and the Catch's takes a Grip. The story asked for a spill of the line. Defensible. Overrule:
   `mech.debt.kick: "knock"`.
2. **LN619, with Dead Hang.** A Hands lead holds the doubling hit, and a landing that ends the fight cancels it.
   His words: "It really pushes you to not be on your board forever." Fits Hands' job (LN609); T-5 shows its size.
   Overrule: `mech.line.deadHang: "skip"` or `"one"`, or fork `god-tricks`.
3. **LN619, an empty turn.** A turn ended with nothing in the line counts as a ride, and they close in. A hand of
   Braces is then hit for 2, 4, 8. Unplayed (T-13). No switch is named.
4. **LN605.** Spin multiplies trick points only; a plain card's points add after. The page heads its change list
   with it. Overrule: fork `spin-on`, arm `all`.
5. **LN521.** The other three god tricks cover a ride and add no damage. Only spin's hits. Overrule: fork
   `god-tricks`.
6. **LN510.** The bonus for combining kinds is the signature line: four or more of one kind, no other above two, a
   fifth for each other kind. Overrule: fork `signature`.
7. **LN499.** No upgrade is asked before four of a kind counts.
8. **LN569.** The seen rule holds in Act 1 only, and a Hat Trick once seen is seen by every god. Overrule:
   `mech.debt.seen`.
9. **LN633.** Two Bailiffs sit on the Last Park's rails on every run, on Velvet's account, beside her own. Overrule:
   `mech.debt.parkBailiffs: "own"`. Ask `T3-park-bailiffs` can be declined if this stands.
10. **LN545, LN551.** The gods' first offer lies wrapped beside the three parts, so a blessing can be taken before
    the first fight.
11. **L75.** The codex arm's line ends at its fifth hand, and the Teeming's move comes after two turns (T-12).

A debt asks the feat of the act she is in when she pays. Both attempts read it so and the side by side lists it.

## Late notes

`run/late-notes.md` held 211 rows, LN257 to LN639, at every read, the last before this report was finished.

- **Taken:** the 93 rows placed at T3, and the rows of other stages this brief gives the referee to judge (LN258 to
  LN262, LN264, LN266, LN273, LN523, LN541, LN564, LN567, LN577, LN580, LN611 to LN614, LN620, LN621, LN624). Each is in
  the table above or in List 2.
- Rows placed at T3 that the brief's list does not name, and where they stand: LN315 (five readings on one frame:
  13.5; the parties were not read again); LN316 (round 1's findings: overtaken by this round's rules); LN320 to
  LN322 (the offer stays an offer; refusals by act are unread past Act 2, T-3); LN326 and LN327 (the weighing
  player; each growth system says how it is reached); LN533 (one rule of the four rows: 2.5, 2.6); LN551 (decided:
  three parts, the offer beside them); LN552 (ask `T3-page-adds`); LN597 (Walk on stays); LN632 (any god's
  blessing in any act; free and clear read after the landing's feats; the stacked sentence goes with `counts.ts`);
  LN633 (reading 9); LN636 (kept: one switch, six questions open); LN637 (2.2). The "fix the instance" rows (LN507,
  LN514, LN515, LN531, LN532, LN544, LN581 to LN590, LN623) stand with the rows they come from.
- **Not mine:** every other row, each placed at another stage (T0, T1, T2, T4 to T7, A1, A3, A4, A6, F3, G1, G2, J2)
  or with no stage (LN492, LN516, LN517, LN570, LN595).

## Decisions made where the owner might have been asked

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| List 1 is empty: rows the page contradicts (L75, LN529, LN568, LN572, LN576) are tuning or the owner's, not a failed gate | fail the round on a contradicted owner's row | the gate's words name the contract, growth systems and L62 only; the brief lets only those fail a round | send any of T-2, T-11, T-12 back as a fix of this round |
| L62 is met, with the Kick's and the Catch's manners as read | hold that switching off a flip's saving, or taking a Grip, takes progress on the line | no symbol or point is removed by a debt; the write is `line`'s own | reading 1 |
| The session arm's spin-only damage is left to question 6 | call LN572 and LN576 a fault of this page | LN636 keeps each attempt's own rules behind the switch until measured | answer question 6 at the stop |
| Filed ask `T3-coin-shop` | leave it for T4 to find | `Economy.gold` is one number a tier; the shop draws from the reward's pool | decline the ask |
| Ran one probe of my own (the waiter) on a copy of the seat's simulation | report the claim as argued and stop | the page's 15.3 rests on it and no Hands waiter existed | none needed: it is a reading, not a rule |

## Done

- Read the page whole, its report and notes, the three judges, the side by side, the story's hand-off, the
  contract page and core's members, and all 211 late notes.
- Recomputed batch 3 from its rows. Read the 540, level and park cells from batches 1 and 2.
- Ran the waiter probe.
- Held the page against every row the brief names.
- Filed `T3-coin-shop`.

## Open

1. Core pays one coin figure a tier and has no shop-only card: `T3-coin-shop`.
2. The codex arm cannot be built until `T3-judge-line`, `T3-rest-service`, `T3-reward-first` and `T3-arm-read` are
   answered.
3. Act 4 and both arms' prices wait on `T2-fourth-act` and `T3-most-health`.
4. Cans, two hard fights and the Lantern Men wait on `T3-cans` and `T3-page-adds`.

## Left

- I did not read drafts 1 to 4 and draft-codex whole; I read them through the judges and the synthesis.
- I did not re-run any of the seat's cells. The recount is from its rows.
- The waiter is scripted and plays one deck a kind. It shows a flat price; it does not show the wait is the best
  line.
- Three owner's examples move (LN605, LN619, the codex arm's spin figure). Their lines in `run/changes.tsv` are the
  integrator's, as the synthesis says.
