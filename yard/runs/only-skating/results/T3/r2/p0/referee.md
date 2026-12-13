# T3 r2 p0 referee: the mechanic, refereed

Stage T3 (mechanic) of `only-skating`, round r2, the referee. Written 2026-12-13.

The mechanic is the page `docs/yard/only-skating/mechanic/synthesis.md` in the gameplay lane ("the page"; section
numbers are its own), as the revision left it. I read it whole against the gate's words in `yard/harness/graph.ts`,
the contract (`docs/yard/harness/X4-contract.md`, `yard/packages/core/src/mechanic.ts`), the harness's players
(`packages/sim/src/run-policy.ts`, `lookahead.ts`), the gate's probe (`harness/checks/mechanic/contract.check.ts`),
the story's synthesis, the revision's report and every row this brief names. I read the revise seat's simulation and
its outputs, and ran readings of my own on a copy of it. I changed no code and no page, and filed no ask.

## In brief

- **The gate.** Its three parts hold. Round 1's two findings are mended on the page, and the mends fit the code.
  List 1 is empty.
- **The simulation was run, and one rule in it is not the page's.** My re-run gives the page's decided row back to
  the digit. But the batch never set the switch for *Bell-Metal Bearings*, so every whole-run number on the page was
  played with round 1's part, which the page cut as "the strongest thing in the pack". On the page's own rule the
  weighing player wins 10 and 20 runs of 200, where the page says 26 and 31.
- **Every win lands a 720.** On either rule, no run that never landed one won (0 of 133; 0 of 149). The other routes
  clear their line in stress fights and win nothing in runs.
- **On the page's rules, taking everything ties refusing everything** (6 and 10 against 6 and 9). The page says it
  is the worst arm.
- **The turn is the game's own, and the story's built things have their place.**
- **Readings the owner may want to overrule:** thirteen, in their own section. Seven are new this round. The first
  is that the gods' gifts were cut to the size of a board part.

## The gate, part by part

| Part of the gate's words | Verdict | Where |
|---|---|---|
| The module's contract fits | **Holds.** G1: `debt.hub.menu` lists Walk on as an act and orders the menu by its weighing. The run policy takes the first listed act until none is listed (`run-policy.ts`, `HUB_FIRST`), so it plays the weighing and stops at Walk on. The gate's probe takes each listed act, then the first until none, under a cap of 64 (`contract.check.ts`, `hubFault`), so a menu that Walk on empties passes it. A map run's board lists hub acts, at a stop with a choice too (`run/days.ts`, `boardActions`), and so does a reward screen. The lookahead does not follow the menu's order: it rolls out each of the first twelve acts listed, Walk on among them, one day on and then the boss, and takes the best (`lookahead.ts`, `hub`). So it weighs the offer by itself and can leave it. G2: no `forecast` (the member is optional); `cards` returns none; `landed` and `spun` are two events of one number each; a debt opened at a boss brings its Bailiff as it is opened. New this round, and fitting: Grip's cut hit is `beforeBlock`'s `pass`; breath is `draw`; a Stash's pick of two is core's prize stop | Page 2.5, 11.1 to 11.4 |
| Three or more growth systems | **Holds.** Four, each now with how it is reached (LN325) | Page 6; 13.1 |
| The risk module writes none of the defining module's state | **Holds.** `debt`'s `writes` names `debt`. Breath is its own `draw`. Grip and Air are read by `line`. A Bailiff comes through `addEnemy`. The one place a bill reaches a riding line is named on the page (reading 6 below) | Page 5; 11.2; promise 18 |

## List 1: what fails the gate's own words

Nothing.

Three notes for T4 on the contract. None is a failure: the mechanic fits either way.

- **`energy` is not needed.** Page 11.3, item 1, says no module can add energy today and has T4 add a member to
  core. Core at the lane's head has `hooks.afterDraw`, which the fifth game's T4 added: it runs after the turn's
  energy is set and the hand is drawn, and the fifth game's train adds energy there. Speed's energy fits
  `debt.hooks.afterDraw`, under the L62 comparison as any risk hook. The contract's document does not name the member
  yet; the fifth game's run holds that ask (`T4-after-draw`).
- **The lookahead weighs by itself.** Promise 29's test plays the run policy. It should play the lookahead too: its
  rollouts see a gift work at once and its Bailiff only in the boss probe, so it may take more than the module's
  weighing would. Page 2.5's sentence on it is loose, not wrong.
- **The weighing's table is not on the page.** What each fight is expected to cost, by act and tier, is in the
  simulation's file only. Page 2.5 gives the shares, the Bailiff's cost and breath's. T4 sizes the weighing again
  by the refusing share, so it needs the table or the rule for making one.

## List 2: tuning for later stages

Data, not failures. Each has its cause as a theory and the test that would show it. The round stands.

My readings are on the revise seat's simulation, copied, with its own switches. 200 runs an arm, dev / confirm
seeds, one worker slot a job. "The page's rule" below means `R2=on` with `BEAR=second`.

**T1. The page's whole-run numbers are not on the page's rules (worst 3; LN315, LN90).** The simulation's switch
`BEAR` says whether *Bell-Metal Bearings* turns the first or the second spin trick of a turn. `R2=on` does not set
it, its default is round 1's, and the round's batch never set it. The part is in the pool every run draws from. On
dev seeds 103 of 200 runs find it, and those hold 22 of the page's 26 wins. The page builds the second-trick part
(2.3, section 8) and its own 15.7 says why: on the first trick it was "the strongest thing in the pack".

| Reading (dev / confirm) | On the page | The page's rule |
|---|---|---|
| Judged (the weighing) | 26 / 31 | 10 / 20 |
| Never | 14 / 18 | 6 / 9 |
| Take everything shown | 10 / 12 | 6 / 10 |
| Runs that take a gift, and what they win | 136 and 140; 25 and 30 | 135 and 137; 10 and 20, every win |
| Offers refused, by act | 77%, 77%, 59% / 77%, 72%, 57% | 77%, 80%, 65% / 77%, 74%, 58% |
| Runs that let a debt go in Act 1: won | 12 of 19 / 15 of 26 | 6 of 15 / 13 of 25 |
| The other runs: won | 14 of 181 / 16 of 174 | 4 of 185 / 7 of 175 |
| Their plain fights, Act 1 then Act 2 | 5.4, 5.3 / 5.2, 4.6 | 5.2, 6.8 / 5.3, 4.9 |
| Bailiffs outside a boss / at one | 4 and 0 / 291 and 315 | 5 and 0 / 277 and 318 |
| Winded, of the turns she owed outside a boss | 22% / 20% | 22% / 20% |
| Runs that reach the last boss | 29 / 34 | 14 / 23 |
| The 720 route with its partners (15.4) | 3.43 / 3.47 | 2.71 / 2.69 |

- *What stands.* Judged over never on both pools (30 against 15 of 400). The refusing shares. Where a debt lands.
  Breath's share. The 720 route still clears `routes.line`, by less.
- *What does not.* Every size. "Taking everything is the worst way to play" (T3). And 15.7's reading of the built
  part: its "none" row holds the first-trick part in half its runs. Against the right control (the page's rule,
  nothing forced, the spin rule: 13 judged, 6 never, on dev seeds) the built part held from the first fight reads
  24 and 11. So it pays, and the page's open item 7 is wrong about it.
- *Theory.* The part is the 720's cheapest half turn, and the 720 is the only thing that wins (T2).
- *Test.* Done here. At T5, the part dealt as any part against a dead part in its place, with the switch set.
- *To mend.* Make `BEAR` one of the round's switches and take the whole-run rows again (the page's "Measured"
  block, sections 7, 15.1 to 15.3, 15.7 and 15.8, and the revision's report), or keep the rows and say on the page
  which part they hold. T4 builds the second-trick part either way.

**T2. Every win lands a 720 (worst 3; L25, LN137, the bold row B5.24-routes).** The page's open item 1 reads this
on the spin rule. On the weighing player it is sharper (dev seeds):

| | Decks that came to hold five half turns | The other decks | Runs that never landed a 720 |
|---|---|---|---|
| As the page ran it | 86 runs, won 25 | 114 runs, won 1 | won 0 of 133 |
| The page's rule | 85 runs, won 10 | 115 runs, won 0 | won 0 of 149 |
| The page's rule, every foe at 85% health | 99 runs, won 28 | 101 runs, won 6 | won 6 of 132 |

A deck that holds *Pop Out* and fewer than five half turns wins 1 of 68 runs and 0 of 70; one that holds *Roll
Away*, 1 of 48 and 0 of 49; *Hang On*, 0 of 30 twice. The Long Line reads the tallest route in stress fights (15.4)
and wins nothing in a run.

- *Theory.* Two causes. Size: Acts 2 and 3 are sized for a landing at four times, and with the foes at 85% the other
  decks win 6 runs where they won none. That is still a fifth of the 720 decks' rate. Reach: a 720 is one hand of
  two or three cards; a Long Line's height is three turns of riding under hits that grow, lost whole on one bail,
  and the player rides on one turn end in seven. The step at four half turns is from ×1.75 to ×4.
- *Test.* Whole runs started with each route's partner deck of 15.4, wins by route. The same at fork `step-720`'s
  other arm. The same with Acts 2 and 3 at the size where a refusing run wins a fifth of the time. `bold.one-route`
  reads it at T5.

**T3. On the page's rules, taking everything ties refusing everything (worst 2; LN324, LN262).** 6 and 10 against 6
and 9. On dev seeds the three arms read 10, 6 and 6, inside the page's own noise of about eight wins.
*Theory:* every arm is near a floor that Acts 2 and 3 set. 14 and 23 runs of 200 reach the last boss in the judged
arm. Only a seed that hands a 720 deck early wins, in any arm, so the arms cannot part. *Test:* the same three arms
at the foe size where refusing wins a fifth. At 85% the judged arm alone reads 34 on dev seeds.

**T4. Fork `gift-size`'s other arm is the arm already known to fail (worst 2; P1, L124, LN296).** The fork's built
arm is the small gifts with the flat bar. Its other arm is round 1's gifts with the rising bar, which the page read
as no better than refusing. Round 1's gifts with the flat bar are in neither arm, and they read best:

| The page's rule, flat bar (dev / confirm) | Judged, the weighing | Judged, the spin rule | Never | Take everything shown | Act 1 let-off runs, the weighing: won; plain fights, Act 1 then Act 2 |
|---|---|---|---|---|---|
| The decided gifts | 10 / 20 | 13 / 22 | 6 / 9 | 6 / 10 | 6 of 15 / 13 of 25; 5.2, 6.8 / 5.3, 4.9 |
| Round 1's gifts | 21 / 26 | 25 / 29 | 6 / 9 | 8 / 18 | 14 of 19 / 16 of 25; 4.9, 4.1 / 4.7, 3.6 |

- *What it says.* With the big gifts the power is worth more to a player who judges (47 against 30 of 400 by the
  weighing, 54 against 35 by the spin rule). Taking everything still loses 191 and 180 runs in Act 1, but the runs
  that live then win, so it reads over refusing (26 against 15 of 400): it is no longer the worst arm (LN324). And
  the cruise reading is back: an Act 1 let-off run wins 2 in 3 or more, and its Act 2 plain fights cost about one
  health less.
- *Theory.* The cruise reading mixes two things. A deck that turns a 720 in Act 1 is the strongest deck in the
  probe with or without a gift (T2), and the freed gift then lifts it. The reading cannot say which.
- *Test.* The same seeds with a freed gift dealt as a dead gift from its let-off on. If the let-off runs win as
  often, the cruise is the deck and not the gift, and the gifts were cut for nothing. The fork's other arm should
  be round 1's gifts with the flat bar, read with a Bailiff sized so that taking everything stays under refusing;
  as written the fork closes on the built arm by construction.

**T5. Riding is seldom the choice, and a bail almost never happens (worst 2; L17, P1).** The turn's one choice is
land or ride. On the page's rules she rides on 13% and 14% of turn ends, and 6% with the starter (15.6). A line
bails 26 and 44 times in 200 runs, and 5 and 0 Bailiffs come in after one. So promise 14's first half, *Everybody
Falls*, *Wire Pads*, *Marble Bearings*, the Provosts' price and *Hang On* rest on a thing the measuring player
does not do. The page's theory (a ride earns nothing by itself) and its fork `ride-pays` are the right ones. A
person may gamble more than this player, and T5's people should be read beside it.

**T6. Nerve is over half the gifts taken (worst 2; LN88).** 139 of 226 and 140 of 264 on the page's rules. *Theory:*
the page's (Block every turn is cover, the scarce thing, and it keeps her breath, so it softens its own debt), and
one more: the weighing's own table gives Nerve a share half again the others', so the menu lists it first whenever
it is shown. Part of the pick is the table. *Test:* equal shares in `debt.weigh`, and gifts taken by gift; Nerve
dealt as a dead gift, alone and owed, against the 22 of 200 the page reads for it (15.2).

**T7. Four parties of fifteen ask almost nothing (worst 2; LN273).** The page's open item 3, with its theory and
test. I checked its table against the outputs: it is as run.

**T8. Breath is a nudge, and its bill is the fifth game's (worst 1; LN262, LN316).** She is Winded on 622 and 505
turns in 200 runs, about three cards a run. The page's own arms read the same wins with it off (15.1). It does
change how she covers: hit on a fifth of owed turns with it, near a third without. Fork `breath` is right to stay
open. The Last Train's risk bills the same way: Cinders on the next draw, a card of the five not drawn. Page 5
compares debts with three earlier risks and not with that one. The cause differs (her own overload there; a hit
let through while she owes here) and breath is one of a debt's two bills. The page should say so.

**T9. `held` is a count with one reader (worst 1; LN174).** Round 1's referee asked for it to be declared, and it
is. It asks its decision only of a deck that holds *Hang On*, which is a fork and under its line. Section 16 dropped
draft-3's Stoked for being "a count with one card". If fork `hold-reader` closes on the other arm, `held` goes too.

**T10. Small things (worst 1).**

- Page 15.8 says the L76 exploit was not read again because "no rule it rests on changed but the gifts' size". One
  did: the foes' growth, which was what made waiting cost. I ran it on the page's rules (below). It does not pay.
- LN318's owner asks that the gods may give a gift unasked. The page read it as a gift at every offer and dropped
  it at 13 and 17 wins. A smaller form was not tried: one party or one stop that gives a gift with its debt. The
  Owing push a debt with no gift behind it, which is the cost without the chaos (reading 2).
- The Forewarned "show what is coming" in the story; on the page they hide while her line rides. They change the
  end of 1% and 2% of turns.
- Fork arms other than the offer's are judged by the spin rule, which the page replaced. The page says so.

## The three checks the brief asks

**The turn is not the reference's or another yard game's.** It holds, as round 1 read it. Nothing this round
changed the turn: tricks into one line, land or ride at the turn's end, a bail on a hit past Block. The reference
lands each attack as played. Her Mark spends cards for symbols. The King Below fires a row in order. Everybody Back
In shuts a door. The Last Train's cars fire by themselves and a highball runs them again. What this round added is
on the risk side, and its nearest neighbour is named in T8.

**The simulation was run and not argued.**

- *Run.* The revise seat's scratch folder holds the simulation and 277 output files. The page's decided row, its
  three offer arms, the gifts alone, the routes, the party table, the waiters, riding by deck and the example fight
  (seed 3038, play for play) are in those files as the page gives them. My re-run of the decided arm on dev seeds
  gave 26, 14 and 10 and the same refusals by act: the probe repeats exactly now.
- *The player plays its plain plays.* Every killing landing taken (3,072 of 3,072 and 3,176 of 3,176 on the page's
  rule); Wind Up before its spin 14 times of 14 and 50 of 52.
- *Run, on a rule the page does not build.* T1.
- *Argued, and I ran it.* The L76 exploit: a player who holds a won fight open to wait for a 720 hand while she
  owes. On the page's rules the weighing player wins 10 of 200 on dev seeds. Waiting up to 4 turns wins 9; up to 10
  wins 10; up to 10 or 25 with no line opened wins 9 and 9. She waits in about 40 fights and lands the 720 she
  waited for in 4 to 7. Lingering earns nothing.
- *Not run, and the page says so.* Cans, the Stash's pick of two, *Hook Bearings*, *Everybody Falls*, the second
  Scout, how often a run drafts *Owe It*.
- *No fight ran out of turns.* In the saved runs the longest fight is 20 turns of a cap of 30, and none was lost
  with health left.

**The story's built things have their place.**

| The story's thing | On the page | Verdict |
|---|---|---|
| The five gifts; the offer at the stash and every Rest; given first; cracks in her board | 2.5, 5 | In place |
| The stash: two things, one taken, and a third wrapped in DON'T | 2.5 | In place. Round 1's third telling is gone |
| The Bailiffs; nothing owed takes the line's progress; every debt landed or let off by the last boss | 2.5, 5, promises 14 and 17 | In place |
| "A debt lands on her own body: one draft's price is breath" | Breath, 2.5 | In place, and new |
| The 720, the owner's line once, the fact the ending reads | 2.3; ask `T2-ending-by-fact` | In place |
| Each spot's shape and its optional trick | 2.2, 10; ask `T3-line-goal` | In place, on the ask |
| Fifteen parties, each want as a threat | 4.1, played | In place. The Forewarned are read another way (T10) |
| The three bosses; the cleaver with the gods' gift in it | 4.1 | In place: the cleaver is 4 more each swing |
| Cans | 2.7; ask `T3-cans` | In place as a rule, not built until the ask is answered |
| Rows 6 and 10, crossed by every road; row 11 all Rests | 10 | In place |
| Her board, which Act 2's home breaks (LN283) | 10 | In place: what A4's mend must keep is said |
| A Stash stop: "a board part, taken or left" | 6, 10: two shown, one taken | **Differs on purpose** (LN325). Core's prize stop is a choice of parts that may be left, so it builds. The story's line is the bible's to change (reading 3) |

## The rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story | answered | The table above. One line differs on purpose (reading 3) |
| L13-style | answered | Built on the kept style's packet; no rule depends on the finish |
| L17 | answered | One defining mechanic. Its choice is asked on one turn end in seven (T5) |
| L9 (the gate's) | answered | Four systems that multiply |
| L62 (the gate's) | read another way | Readings 6 and 7 |
| L5, L80 | answered | Reasons, no number of the reference |
| L21 | partly | *Marble Bearings*, *Wire Pads*, Air. None lets the measuring player go all in yet (15.7; T5) |
| L25 | partly | Four routes in stress fights; one in runs (T2) |
| L26 | partly | One card; not measured (fork `scout-twice`) |
| L27 | answered | Eight states, each made and read |
| L28 | answered | *Mixtape*, *Patchwork Deck* |
| L75 | read another way | Reading 11. Fewer counts go up now: the foes' unseen growth is gone |
| L76 | answered | Promise 20; the exploit run again (above) |
| L133 | answered | Nothing caps spin, Hold, cracks or a reader |
| P1 | read another way | Reading 1: the gifts are cut. The bail's cost is still seldom paid (T5) |
| P17 | answered | Section 19 |
| B5.14-office | answered | Rest, Shop and Stash are stops in place of a fight, the same every act |
| B5.25-kind | answered | Skating's verbs and a deckbuilder's run |
| B1.4-risk-relics | answered | *Cracked Deck*, *Bailiff's Receipt*, *Hook Bearings*; the last not simulated |
| LN74 | answered | Every boss act takes health or brings someone in; each boss grows by a shown act; promise 24 |
| LN75, LN77 | answered | A plain starter; *Scout*; fork `draw-grows` |
| LN85, LN86 | answered | Weak things kept as data, each with a theory and a test. One theory is wrong (the built bearings, T1) |
| LN88 | partly | A gift is weighed as a part now. No card is weighed against its place yet; `held` (T9) |
| LN90 | partly | The fight player makes its plain plays. The whole-run rows were read on a part the page does not build (T1), and part of Nerve's lead is the weighing's own table (T6) |
| LN137 | partly | Each route names a late decision; one route gets late in a run (T2) |
| LN139 | answered | A gift is sized as a part and priced on top by breath and its Bailiff. Reading 1 is the other side of it |
| LN141 | partly | Named; the measure is left to T5 and A3 |
| LN154 | partly | Answers on paper; no saved fight ran out of turns; the planted-state search is T4's |
| LN172 | answered | Six counts, each with its sentence; the unseen growth is gone |
| LN174 | partly | `held` (T9) |
| LN177 | partly | Debts are under the floor in the pack; the page says so |
| LN180 | partly | Both waiters pay in plain and hard fights and at the Pay Wagon. Not at the Cook or the lord (open item 8) |
| LN238 | answered | The unstated pairs of section 7 |
| LN258 to LN261 | answered | Skating; coin, eating and ground, each as a threat, each wagon act now hitting |
| LN262 | answered | Chosen, refusable, given first, collected unless a 720. Judged beats never on both pools on either rule |
| LN263 | read another way | Reading 8 |
| LN264 | read another way | Built as given, dated, not moved. Reading 9 |
| LN266 | answered | I searched the page: no name of the theme's setting |
| LN273 | partly | Fifteen parties played; five ask a different end of the turn (T7) |
| LN297 | answered | No scaler counts a starter card |
| LN315 | partly | The five readings are on the page, same fights and seeds every arm. They are on round 1's bearings (T1) |
| LN316 | answered | Each of round 1's tuning findings has its row on the page |
| LN317 | answered | Either, both or neither at a Rest; played: both taken 18 and 23 times |
| LN318 | read another way | Reading 2 |
| LN319 | answered | Its test applied: the player refuses most offers in every act |
| LN320 | answered | Three arms on the same seeds; on round 1's bearings (T1) |
| LN321, LN322 | answered | The offer can be left; refusing is 58% to 80% by act on the page's rules |
| LN323, LN326, LN327 | answered | The weighing in the menu; the lookahead weighs by itself; ask `T3-hub-refuse` open (reading 5) |
| LN324 | partly | On the page's rules taking everything ties refusing (T3) |
| LN325 | answered | Section 6 says for each growth system how it is reached |
| L114, L122, L123 (bold) | answered | A 720 on a carried line is the big turn; four systems multiply; foes grow by act in health |
| L124 (bold) | partly | One thing pops off in runs, the 720. The gifts no longer spike (reading 1) |
| B5.24-routes (bold) | partly | The game is broken one way in runs (T2) |

No row is contradicted outright. LN324 is the nearest: the page says the arm is worst, and on its own rules it
ties.

## Readings to overrule before they are built

Each is a place the page read a row another way. All are defensible. Seven are new this round: the first six and
the twelfth.

1. **P1, L124: the gods' gifts are cut to about a strong board part** (Speed from an energy every turn to one on a
   turn the line came through; Nerve from 5 Block to 2). The reason given is LN296 and LN139: one big gift, free,
   was the run. The judge of boldness asked for the five never to be shrunk. On the page's rules the big gifts with
   the flat bar read 21 and 26 judged against 10 and 20; taking everything then reads over refusing, and an Act 1
   let-off run wins 2 in 3 (T4). *To overrule:* build round 1's gifts with the flat bar and breath, size the
   Bailiff for them, and read the cruise with a freed gift dealt dead.
2. **LN318: "the gods will simply give you their gifts".** Read as a gift at every offer, measured, and dropped. No
   gift is ever given unasked; two parties and two cards give a debt with no gift. *To overrule:* one giver of an
   unasked gift with its debt (the Owing's push, or one stop), read beside the built arm.
3. **LN325 at a Stash stop.** The story says "a board part, taken or left". The page shows two and she takes one.
   *To overrule:* keep the story's line and put the Stash behind a hard fight.
4. **LN316, the cost between bosses.** Read as breath, a card. A Bailiff at every hard fight was measured and
   dropped: he collects the gift one stop after the Rest that gave it. *To overrule:* fork `breath`'s other arm.
5. **LN323, the measuring player.** Its judgement lives in the module's own menu order, so the module decides for
   the run policy and a person's screen does not show the order. LN327 allows it until ask `T3-hub-refuse` is
   answered. *To overrule:* answer the ask; the policy then weighs.
6. **L62, a gift is off while its Bailiff stands.** So when Air's Bailiff comes in on a later turn of a boss fight,
   a spinning line already riding loses a half turn. Read as the gift switched off, not progress taken. *To
   overrule:* Air keeps a line that was riding when he came.
7. **L62, the bail.** The whole line is lost, by the line's own rule, and only a line she chose to ride. *To
   overrule:* *Wire Pads*' rule made the game's.
8. **LN263.** A 720 lets the oldest debt go whenever she owes, before its Bailiff ever comes. *To overrule:* fork
   `letoff-when`'s other arm.
9. **LN264.** A 720 is four half turns in the line as it lands, summed over cards and turns, never one trick. *To
   overrule:* four half turns wound in one turn, or by one card.
10. **LN262, "always costs later".** A gift not let off is a loan the Bailiff takes back, never a lasting loss.
    *To overrule:* a beaten Bailiff leaves a mark that stays.
11. **L75.** Ridden, a boss's growing act and the Bailiffs who come one a turn all count up; nothing counts down.
12. **LN172, the foes' growth.** Taken out, where it could have been shown as a count. *To overrule:* name it, show
    it, and read the waiters again.
13. **LN177.** Debts are a third core mechanic with three cards and three parts in the pack.

## Late notes

38 rows, as the file stood at my last read, after this report was written.

| Row | Status | How, or why not |
|---|---|---|
| LN257 | not mine | T0's |
| LN258 | taken | Held the turn's verbs to it |
| LN259 | taken | Held the coin-takers to it; each of the wagon's acts now hits |
| LN260 | taken | Held the grab, the bite, the pot and the cleaver to it |
| LN261 | taken | Held the rope, the heave, the sand and the lord's line to it |
| LN262 | taken | Held the debt to it on both bearings rules: judged over never on both pools |
| LN263 | taken | Held the let-off to it; reading 8 |
| LN264 | taken | Checked the dated comment and the line on the page; the number did not move; reading 9 |
| LN265 | not mine | A verdict; no rule of the mechanic |
| LN266 | taken | Searched the page for the setting's names: none |
| LN267 | not mine | The style's finish |
| LN268 | not mine | No screen's words are written at this stage |
| LN269 | taken | Fifteen parties, each its trope under the story's own name |
| LN270 | taken | The collector is Lord Alabaster on the page |
| LN271 | not mine | A style candidate |
| LN272 | not mine | A style candidate |
| LN273 | taken | Checked the party table against its outputs (T7) |
| LN274 | taken | Parties read as roles and wants |
| LN281 | not mine | A picture |
| LN282 | taken | The stash on the page is the story's 6.4; the boss is "the Cook" only |
| LN283 | not mine | A4's; the page says what the mend keeps |
| LN314 | not mine | The style's open findings |
| LN315 | taken | Checked the five readings against the outputs and re-ran them on the page's rule (T1); the player's plain plays shown |
| LN316 | taken | Checked each of round 1's tuning findings against its row on the page |
| LN317 | taken | Checked the offer of two and that both can be taken |
| LN318 | taken | Reading 2 |
| LN319 | taken | Checked its test on the refusing shares, on both bearings rules |
| LN320 | taken | Checked the three arms in the outputs; they hold round 1's bearings (T1) |
| LN321 | taken | Checked Walk on against the run policy, the lookahead and the gate's probe |
| LN322 | taken | Read the refusing share by act on the page's rule |
| LN323 | taken | Checked how each harness player answers the offer; reading 5 |
| LN326 | taken | The instance is mended on the page; the harness's side is ask `T3-hub-refuse` |
| LN324 | taken | T3: on the page's rules the arm ties refusing |
| LN325 | taken | Checked section 6 and the Stash against core's prize stop |
| LN327 | taken | The same, and the page's rule for a measuring player |
| LN329 | not mine | T7's: the 3D stage |
| LN331 | not mine | T7's: the 3D stage's beats |
| LN343 | not mine | T7's: the 3D stage's checkout |

## Decisions made where the owner might have been asked

| Choice | The alternative | Evidence | To overrule |
|---|---|---|---|
| T1 is tuning, not the gate | Fail the round on evidence taken with a rule the page does not build | The gate's words name the contract, growth and L62; the order of the arms that matters (judged over never) stands on both pools | Send the round back to take section 15 again |
| The `energy` member is a note, not a gate finding | Fail part 1 for a false line about the contract | The mechanic fits with the member or with `afterDraw`; the page states a fallback | Move it to list 1 |
| Ran readings of my own on a copy of the simulation | Read its outputs only | The brief asks whether it was run; the bearings switch and the L76 exploit could be sized only by running | The files are in my scratch folder |
| Filed no ask | An ask for `afterDraw` in the contract's document | The fifth game's run already holds it (`T4-after-draw`) | File it again from this run |
| No row marked contradicted | Mark LN324 contradicted | On the page's rules the arm ties refusing and does not beat it; one switch moved it | Read T3 as a contradiction |
| Reading 1 is listed first | Leave the gifts' size as tuning only | The owner's rows on bold power, and the arm reads better on wins | Drop it to list 2 |

## Done

- Read the page, the contract, core's module file, the run policy, the lookahead, the gate's probe, the story's
  synthesis, the revision's report and notes, and the run's asks.
- Checked the revise seat's outputs against the page, and the example fight play for play.
- Ran on a copy of its simulation, each job under one slot of the worker lock: the decided arm again (dev); the
  decided arm on the page's bearings rule (both pools); runs read by what the deck came to hold (three arms, dev);
  the routes on the page's bearings rule (both pools); the L76 exploit (four arms, dev); round 1's gifts with the
  flat bar, four arms (both pools); the decided gifts under the spin rule (both pools).
- Files: my scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r2 --part p0 --seat referee`):
  `sim7.py` (the copy), `r2.py`, `oneroute.py`, `fisher2.py`, `lease.ts`, `out/`.
- Held the result to every row the brief names, the gate's two, the bold rows and 38 late notes.

## Open, worst first

1. The page's whole-run numbers hold a part the page does not build (T1).
2. One route wins runs (T2).
3. Taking everything ties refusing on the page's rules, and every arm is near the floor (T3).
4. The gifts' size, and a fork whose other arm is known to fail (T4; reading 1).
5. Riding is one turn end in seven, and a bail almost never happens (T5).
6. A hub offer the run policy weighs (`T3-hub-refuse`), and the lookahead's own answer not yet played.
7. Asks the mechanic rests on: `T3-hub-at-stop`, `T3-line-goal`, `T1-threat-loot`, `T2-ending-by-fact`,
   `T3-cans`, `T3-fixture`.

## Left

- The five drafts' pages and the judges: not read again.
- The party table, the waiters, the gifts by deck and riding by deck: checked against their outputs, not run again
  on the page's bearings rule.
- The fork arms of 15.1 other than the gifts': not run again on the page's bearings rule.
- The share document's floors for the line and spin (LN177): not counted again.
- A waiter that keeps the weakest foe alive from the fight's start: not tried. The fisher waits only at the turn
  that would win.
- Whether a planted state can leave a fight with no end (LN154): not run; it is T4's promise 22.
