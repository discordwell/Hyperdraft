# T3 r1 p0, referee: the mechanic, refereed

The mechanic holds. Its turn is its own, the simulation was run, and the gate's three parts are met on the page. Two
rows of its contract table do not fit core as built; each is a line to mend and neither asks for a new draft.

Three things the session should know before T4 builds on it:

- **One table of the simulation measures its player, not the rules** (section 13.1 of the document). The first open
  item of the synthesis comes from that table and does not survive a player that spends its energy.
- **The train that plays itself (LN223) is further off than the document says.** The rule it decided without a
  measure, a car knocked loose by any hit that passes Block, cuts that state to about a fifth.
- **One fitting is free coupling** (Flying Switch), which the document's own measure reads as tripling runs won.

Seventeen readings of the owner's words are listed in section 7 for him to overrule before they are built.

Read in the gameplay lane (`pnpm yard stage where T3 --game last-train`, the mechanic uncommitted): the mechanic
document `docs/yard/last-train/mechanic/synthesis.md` whole, the contract page `docs/yard/harness/X4-contract.md`,
`yard/games/last-train/bible/story.ts`, the story's handover to T3, the style packet, the synthesis report and notes,
the three judges, draft-2's sections the document cites, `run/asks.jsonl`, the ledger rows, and core's
`mechanic.ts`, `engine/turn.ts` and `engine/zones.ts`. No code was changed.

## 1. What was run

Everything is in this seat's scratch folder (`pnpm yard stage scratch T3 --game last-train --round r1 --part p0 --seat
referee`). The simulation is the synthesis seat's `sim.mjs` and `modes.mjs`, copied. Each job held one slot of the
worker lock. Dev seeds only. "Joined" is the document's rule set, `SYN='{"starterRun":2,"mend":true,"coupleFires":true}'`.

| Run | Result |
|---|---|
| The 21 `out-*` files of the synthesis seat, read against section 13 | every number I checked is the file's |
| `shape --n 8`, joined | byte-identical to the synthesis's `out-shape-cf2.jsonl` |
| `runs --n 40`, joined | identical to its `out-runs-cf2.jsonl` |
| `runs --n 160`, joined | won 18.8%; strict share 8.6%, 4.4%, 5.2% by act; hard fights and bosses 26 of 320, 6 of 285, 0 of 149 |
| `trace.mjs`, `trace2.mjs`: one starter fight of the shape table, turn by turn | finding 3 |
| `probe2.mjs`, `probe2b.mjs`: the shape table under three players, and on a dummy of ten times the health | finding 3 |
| `probe3.mjs`: how often the searching player leaves a playable attack, in the real fights | finding 3 |
| `runs --n 160` with a car's Hold at 1 (knocked loose past Block); `ends`; `players` | finding 4 |
| `runs --n 160` with the first lay of each turn free | finding 5 |
| `runs --n 160` and `probe4.mjs` with an activated fire activating nothing | finding 6 |
| `probe5.mjs`: the Ash route with its payoff, and with two common hitters in its place | finding 7 |
| `runs --n 160` with Dead Man's Switch as the document words it, and as a dead card | finding 8 |

My copy of `sim.mjs` carries four switches of mine (`dmsDoc`, `dmsDead`, `firstLayFree`, `maxDepth`), all off by
default; with them off it prints the synthesis's file. `sim-orig.mjs` is the copy as taken.

## 2. The gate's words, part by part

The gate is T3's row of `yard/harness/graph.ts`. No check is registered.

| Part | Verdict | Where, and what is missing |
|---|---|---|
| The module's contract fits | Met, on four open asks of core, with two rows to mend (findings 1 and 2) | Sections 6.1 to 6.4. `train` is mapped member by member; `ash` in 6.2. Core has no member after the draw and none as a card is drawn (I looked in the lane and in the trunk), so `T3-run-after-draw` is what the turn stands on. The document says T4 names its stand-in; it does not say what the stand-in is. A run in `turnStart` works but loses Dining Car's energy to rule 13 |
| Three or more growth systems | Met | Section 7: the deck, tiers, the train's length, fittings. Their product is stated and read at the bosses, every flatcar against half. The train's length waits on `T2-herd-count`; the other three need nothing, so the part holds if that ask is declined |
| The risk module writes none of the defining module's state | Met | Sections 5 and 6.2. `ash` keeps what it owes, hears the public `highball` event at the turn's end and bills at the next start through the chassis (junk on the draw pile, an exhaust, `loseHp`). Runaway Boiler's clause, a Cinder laid as a dead car and Ash Pan are the train's. Promise 11 is T4's test. The bill never takes a car, Heat or a flatcar, which is the owner's own word for L62 |

## 3. List one: what fails the gate's own words

Two small ones, both in the first part. Neither is a reason for new drafts.

### 1. The fight has no way to end when the Company Town falls (worst 2)

Section 3.8 says the fight ends "when the last foe falls, or the Town does". Section 6 names no member for it. In
core a fight is won when no enemy stands, a module cannot win a fight by itself (contract, X4c), and `enemyDefeated`
is a chassis trigger, not a module's hook. The Town and its model are in T4's pack (12.5).

Mend, either: say that the module sends the Town's models off with `defeatEnemies(..., "fled")` at its next call (the
whistle, or the run that felled it), and that a Town felled by a played card ends the fight at that whistle; or file
the ask.

### 2. A Berth as section 6.1 words it stops the fight's start (worst 1)

6.1's `init` moves a Berth's card from the draw pile to its flatcar. Core throws on that: `initEncMech` compares the
draw pile's cards before and after and stops with "init changed the cards in the draw pile" (`mechanic.ts`). The
document's 6.4 already gives the other form (the card on top of the draw pile, coupled free on turn 1), so the mend is
to say that this is the one built. The Berth the simulation played (8.3% in Act 3, section 13.2) is the form core
refuses: its car runs on turn 1, the other form's first runs on turn 2.

## 4. List two: tuning and data for later stages, worst first

A bad card here is data. The round stands.

### 3. The shape table measures the player (LN90, LN86, LN212) (worst 3)

Section 13.1 reads a deck's damage on turns 7 to 9 over the starter's on turns 1 to 3, on a 400-health dummy with six
flatcars. Two faults in the measure, both shown by a run:

- **The searching player stops playing its hand.** With the starter alone it couples four cards in two turns, then
  ends every turn holding three energy and Headbutts it could play (`out-trace-starter.txt`: one play in nine turns;
  1.6 plays a fight over 16 fights). Its own rollout scores every Headbutt above doing nothing, -46.2 against -54.6
  (`out-trace2-starter.txt`), but the play is not among the eight candidates it keeps. Theory: the candidates are kept
  by `leaf`, which on a long fight rates every coupling above every play, so the plain plays are cut before the
  rollouts, the couplings lose there, and the empty turn wins. So the table's base is 5.6 damage a turn, and **a
  starter with three dead Cinders in it reads 2.55**, above the line.
- **A fight that ends early reads as zeros.** The measure pads the late turns of a dead dummy. A strong deck kills
  400 health before turn 9 and reads low.

The same table under a player that spends its energy, on a dummy of ten times the health (`probe2b.mjs`; "spends" is
the searching player, then the greedy player with the energy it left):

| Joined rules | Searching, as the document ran it | Searching, then spends | Greedy |
|---|---|---|---|
| The starter's early damage a turn | 5.6 | 10.9 | 13.8 |
| The starter alone | 1.14 | 1.50 | 1.13 |
| Starter and three dead Cinders | 2.55, clears | 1.40 | 1.18 |
| Hands of three random cards clearing | 10 of 24 | 0 of 24 | 0 of 24 |
| Payoffs alone: Firebox, the Works, Dining, Ash | 3.27, 2.66, 2.46, 1.16 | 1.67, 1.56, 1.89, 1.44: none clears | 1.05, 0.93, 1.16, 0.96: none clears |
| With partners | 4.93, 15.87, 13.40, 3.37 | 3.74, 7.98, 4.02, 2.22: all but Ash clear | 3.51, 1.31, 2.93, 1.14 |

What this changes in the document:

- **Open item 1 is the player's, not the cards'.** "Three of four routes' payoffs clear the growth line with no
  partner, and three random cards clear it in 11 of 24 hands" does not hold once the hand is played. The routes ask
  arrangement and three of them spike, which is what the bold rows ask. The document's theory for it (sample cards at
  half a Play, Played faces reading a count any deck makes) was not tested; this one was.
- **The Works is the strongest route, not a mild one.** Section 8.1 reads it 2.87 with partners; the dummy died. It
  reads 15.87 by the document's own player on the longer dummy.
- **Decision 2's evidence is smaller than stated.** "The starter alone 1.14 against 2.12" is mostly the idle player.
  Under the spending player the first fire at coupling takes the starter from 1.84 to 1.50; under the greedy one it
  changes nothing (1.13 both). The direction stands. Fork F1's measure needs the mended player.
- **The real fights are little touched.** There the searching player leaves a playable attack on 2.6%, 10.3% and
  15.2% of turns by act, and spending what it left moves no result past noise (`out-probe3-joined.jsonl`).

Test that mends it: put the best candidate of each kind (a play, a coupling, nothing) into the rollouts and read the
starter's plays a fight; lengthen the dummy until no fight ends in nine turns. T5 reads the built pack with the
harness's own measure, so this is a fault of the stage's evidence, not of the game.

### 4. The train that plays itself, and the rule that takes it away (LN223, LN154) (worst 3)

The document says the share does not rise by act and never reaches an Act 3 hard fight or boss (its open item 2).
At 160 runs that holds: 8.6%, 4.4%, 5.2%, and 0 of 149 hard fights and bosses in Act 3. 69 of 160 runs first reach
the state in Act 1, mostly with starters on the train. That is the reverse of "getting there is the challenge".

New here: decision 6 (a hit car is knocked loose if any passes Block) was taken with "none of its own" evidence and
the simulation plays Hold 10. Read as Hold 1 on the same rules and seeds:

| 160 runs | Hold 10, as simulated | Knocked loose past Block |
|---|---|---|
| Runs won | 18.8% | 11.9% |
| Strict share by act | 8.6%, 4.4%, 5.2% | 1.5%, 1.4%, 0.7% |
| Runs that never reach it | 61 | 135 |
| Fights at the turn cap (598 fights) | 0 | 0 |

Theory: a train that carries a fight alone plays no Block, so every hit on a car passes and the car is gone. Test:
fork F4 as the document writes it, read on this number and not only on cars lost a fight. No fight stalls under the
rule, so LN154 holds in this simulation. Fork F3 (Berths) and fork F4 pull against each other; T5 should read them
together.

### 5. Flying Switch is free coupling (LN139) (worst 2)

"The first card you lay each turn costs nothing." The joined player lays 4.0 cards in a 4.9-turn fight, under one a
turn, so the fitting frees nearly every lay. Given from the run's start, 160 runs: won 45.0% against 18.8%; health
lost a fight 5.3, 10.7, 15.9 against 9.9, 14.0, 18.9. The document's own rule-the-other-way reads free coupling at
43.3% against 13.3% (30 runs). It keeps no place and lifts every card the deck has, which is LN139's fault as the
owner worded it. Test of a mend: the same run with the fitting priced (it takes a flatcar, or frees a lay only on a
turn nothing was played).

### 6. "Again" never chains (P1, LN223, the bold rows) (worst 2)

Section 3.3: "a fire made by an activation activates nothing". The simulation chains to a depth of four. Under the
written rule a Double Shift behind a Double Shift adds nothing, and Dead Man's Switch never sets off a Double Shift
or a Coupling Rod. Act-again cards add; they do not multiply. On the Works with partners (`out-probe4-chains.txt`,
24 fights) the best turn falls from 301 to 213 and the mean best turn from 134.8 to 87.5. Whole runs do not move
(18.8% against 17.5%): the simulation's drafter seldom builds a chain. The rule is there so a pair of Coupling Rods
ends. A chain of Double Shifts ends by itself, at the front of the train. Test: the chain capped only where it can
loop (a car fired by a Coupling Rod fires no Coupling Rod).

### 7. Ash's payoff adds nothing (LN85, LN88) (worst 2)

On the long dummy, by the spending player (`out-probe5-ash.txt`): the Ash deck reads 2.29; the same deck with two
Rivet Guns in place of its two Ash Hoppers reads 2.35. It highballs 0.3 times a fight; its Cinders come from Open Her
Up. Ash Pan changes nothing (no Cinder is coupled). A highball at 1 energy changes nothing. Theory: a coupled hopper
burns one Cinder a run, and each Cinder cost a card of the hand, so the route pays one small hit for a lost card; and
on a long fight the pilot does not highball. Test: the hopper burning every Cinder in hand, read against the Rivet
Gun deck; and the same reading by a pilot made to highball each turn.

### 8. Dead Man's Switch, and the simulation's drafter (LN86) (worst 2)

The five winning decks the run file prints hold 3 to 5 Dead Man's Switches of 24 to 26 cards. Theory: its simulated
Played face (every car fires, 1 energy, no Cinder) is a cheaper highball and carries the runs. Tested, and weak: 160
runs won 18.8% as simulated, 14.4% with the document's Played face (give up the rearmost car), 13.1% with the card
dead. The copies are the drafter's: it scores a card by rarity, adds 4 beside a Cut Loose, never skips, and marks
every ash card down. So every run-level number (runs won, the shares by act, LN280's second and third) is of decks a
third of whose picks may be one rare, and no run drafts the Ash route. Test at T5: the same readings by the harness's
drafter.

### 9. Armour Plate as written was not simulated, and is a dead car in most fights (LN88) (worst 2)

Section 4 mends it to "3 Block for each car a foe's intent names this turn". The simulation's mended card reads bone
cars on the train (`sim.mjs`, `armour_plate`), which is the fullness section 4's rule 2 forbids. Section 13 says the
three mended cards are in the simulation; this one is not. As written its count is made by the foe: in a fight where
no intent names a car (every Ahead fight, any turn of hits on Daisy) it holds a flatcar and does nothing. Test: its
Block a fight by trouble mark, against a Cowcatcher on the same flatcar.

### 10. The Company Town's question is not the player's (LN154, LN224) (worst 2)

10.2 asks "scrap this model and meet a worse one, or leave two standing and go for the Town". The train's hits land
on the first foe alongside by rule, and the train fires by itself. A train that fells a model a run cannot leave two
standing; only a Semaphore changes its aim. So a stronger train makes the Town build faster, and a deck whose attacks
are all coupled reaches the Town only when it fells both models in one run. No always-held answer is named (promise
18 lists Drag, a boarder and a lost car), and the simulation does not play the Town building on a state (13.4). Test:
T4's Town with a train-only deck and no Semaphore, run to the turn cap.

### 11. What the document measured and found, kept (worst 2)

These are the document's own open items 3 to 6. Each stands as it reports it.

- **Waiting is cheap in Acts 1 and 2** (LN180): the waiter wins Act 1 at 6.7 health against 4.4. One theory tested
  and wrong; the next is named.
- **Stacking is unmeasured** (L26). The only measure there is, draft-1's on its own rules, has the second use saving
  less than the first, which is the direction that loses fork F7.
- **Dining Car as worded is 1 energy every turn** (fork F5).
- Confirm seeds were not run on the joined rules. Section 4's four card rules are not in the simulation.

### 12. Three of the story's things have no place (worst 2)

Section 5 below. *The Offer*'s price, *The Back Car*, and what a Pick-up pays at the cap.

### 13. Smaller (worst 1)

- **A fifth paint.** The picked style has four car paints (lemon, azure, jade, bone white; packet section 4). The
  mechanic adds ash for the Cinder cards and widens bone to guards. No ask to the graphics lane is filed.
- **A train of ten.** The packet fits the train to eight cars, where "the cow does not read as a cow" on the
  smallest screen. Long Siding makes ten.
- **Counts the screen keeps that 12.4 does not list** (LN172, LN280's fourth): the cards the Hangman's hook holds
  (his engine hits harder for each), the models the Town has built (each is bigger by that number), and the damage
  each car did last run (the Devil pulls the car that hurt him most).
- **LN280's second number is printed strictly only.** The literal reading is in the run file: the train would win
  with no card played in 56.7%, 39.6% and 34.4% of fights by act, reached by all 40 runs in Act 1, with the best play
  differing from nothing on 82.0% of 378 turns.
- **Promise 2's test** ("lay, lift, compare the state") names a state core never holds: a lay rides the end-turn
  payload, so lifting a card off is the screen's. `train`'s `writes` is `["train"]`, and it writes energy, Block and
  the piles.
- **10.1 says "what is coupled last is what the hook takes".** The hook takes the rearmost car; the player picks the
  flatcar, so the two differ.
- **The mechanic share is not counted again** (LN177) for the mended sample. Draft-2's count was Heat 11, the train 9,
  Cinders 6 of 30.
- **One debuff.** Of 8.4's seven statuses only Scalded is put on a foe by a card (L27).

## 5. The story's built things

| The story hands T3 (story synthesis, "To T3") | Its place | Verdict |
|---|---|---|
| The herd aboard: what a head does, whether the Devil's fight answers to the count, whether a head can be lost | A Pick-up brings a flatcar; the herd is the flatcars, drawn on them; no count in a fight (7, 12.4, decision 11) | Placed. The Devil's fight does not read it; a head is never lost. Neither is said in so many words |
| The back car, for the fight or for the run | The hook takes the rearmost car's card for the fight; the flatcar is free again (10.1, decision 7, fork F6) | Placed, the mild way. The story's bold judge asked that the loss be real |
| *The Back Car*, row 10 of Act 1: the hook lifts the back car away with Buck in it, before the boss | None | Not placed. Buck's flatcar is the first Pick-up; the document does not say whether the train is one flatcar short from row 10 to the boss's end |
| The trouble marks | Ahead lays Drag, Alongside hits cars, Aboard boards them (3.7, 10.4) | Placed. Waits on `T2-trouble-mark` |
| The Company Town, on no announced turn | Builds whenever fewer than two models stand (10.2) | Placed; finding 10 |
| The Devil, his hand going for the brake | Reach, Hand on the brake (Drag 2), Ride; a highball shakes him off (10.3) | Placed |
| Heat as the boiler's; *The Burning Trestle* as the seat of the overload | Heat (3.5); the highball; the card Open Her Up | Placed |
| Foes named for what they do | `enemyOp`: `drag`, `board`, `hook`, `uncouple`, `shuffle`, `charge`; hits flagged rear, front, third | Placed. The Turntable's shuffle and the Auditor's charge have one line each and no answer named |
| *The Offer*: a card left on a siding; "its price is T3's" | None. Draft-2 priced it at the shop's buying price and draft-3 by rarity; the document carries neither | Not placed |
| Services at a walk | Water, Shop, Find, Pick-up as stops (11) | Placed |
| The Pick-ups: Buck's on every run, then three scenes in Act 1, two in Act 2, three in Act 3 | Three flatcars, one a Pick-up, to eight; the chart holds two Pick-ups an act (11) | Partly. Buck and six Pick-ups make ten against a cap of eight. The document does not say what a Pick-up brings a full train |
| *First One's Free*, the run's opening choice | None | Not placed; it may be A1's |
| "Keep the boiler hot, pick up damned souls, and don't stop for anything" (LN213) | Heat that stays; Pick-ups; Drag and the highball | Placed, each clause a rule |

Draft-2's table of a fight's built things (its 10.1) was not carried into the document. T4 builds from the document.

## 6. The rows, one by one

Answered (where), partly (what is missing), contradicted (how), or read another way (section 7).

| Row | Verdict | Where, or what |
|---|---|---|
| `L13-story` | answered | `bible/story.ts` and the story's handover stood before the drafts |
| `L13-style` | partly | The packet stood first and its four paints are the cars' jobs; the mechanic adds a fifth (finding 13) |
| `L17` | answered | One defining module, `train`; the pack is still the scaffold's |
| `L5` | answered | One pool, four routes; the reference and other deckbuilders are read in the research and answered in draft-2's copy checks, which the document does not carry |
| `L21` | answered | Long Siding, Swing Coupling, Flying Switch, the Berths (8.3); finding 5 on one of them |
| `L25` | answered | Four routes (8.1); with a spending player none pays alone and three spike with partners (finding 3) |
| `L26` | partly | Argued, unmeasured on these rules; read another way (reading 14) |
| `L27` | partly | Seven statuses, one debuff a card applies |
| `L28` | answered | Pressure Gauge |
| `L75` | answered | 3.7, promise 15; the Town builds on a state; the four races are Drag and growing hits |
| `L76` | answered | 3.8, promise 17: Heat, Cinders and cars are gone at the fight's end |
| `L80` | answered | The reference is cited once, for a reason and with no number |
| `L133` | answered | 8.2 |
| `P1` | partly | The Boiler's clause is not softened and the highball keeps its price; act-again cannot multiply (finding 6) |
| `P17` | answered | The synthesis report ends with done, open and not done |
| `B5.14-office` | answered | 11: every service a stop, the same in every act |
| `B5.25-kind` | answered | The theme names no game; the copy checks are draft-2's section 13 |
| `B1.4-risk-relics` | answered | Bigger Whistle, Spark Arrestor, Asbestos Gloves, Ash Pan, Brass Boiler |
| `LN74` | answered | 10: each boss acts from its first turn and ramps; no rule forbids a first-turn kill |
| `LN75`, `LN77` | answered | A starter of five Headbutts and five Braces, no Coal Shovel; coupling thins the deck |
| `LN85` | answered | The round's weak readings are kept with a theory each; one theory was tested and reported wrong |
| `LN86` | partly | The fights' player is smart; the shape table's is not, and the drafter takes by rarity (findings 3, 8) |
| `LN88` | partly | A flatcar is the place, and the example keeps one free; Armour Plate and a Pick-up at the cap (findings 9, 12) |
| `LN90` | contradicted | In 13.1: the measure's player holds three energy and playable Headbutts and plays nothing (finding 3) |
| `LN137` | partly | Each route's late decisions are named (8.1), not measured by route; the Works' break is one act repeated each run |
| `LN139` | contradicted | By one fitting, Flying Switch (finding 5). The rest holds: every car keeps a flatcar, a Berth takes a fitting's place |
| `LN141` | answered | Ram spends the Block it converts |
| `LN154` | partly | 598 fights, none at the cap, with Hold 10 and with Hold 1; the Town, the Turntable and the Auditor are not played (finding 10) |
| `LN172` | partly | Six counts with a sentence each (12.4); three foe-side counts are not listed |
| `LN174` | answered | 12.4: Heat is what the train makes, Drag what the line takes |
| `LN177` | partly | The core mechanics are named by their counts; the share is not counted for the mended sample |
| `LN180` | partly | Measured and reported: the waiter pays more in every act, by little in Acts 1 and 2 |
| `LN212` | partly | Each rule tried the other way, three players, the waiter, the cap; but the mechanic decided is not the mechanic simulated (13.4), one table is wrong (finding 3), and no confirm seeds |
| `LN213` | answered | Each clause a rule (section 5) |
| `LN214` | answered, and read another way | 3.2; readings 1, 2, 5, 6 |
| `LN215` | answered, and read another way | 3.3; readings 3, 4 |
| `LN216` | answered | The three cards' coupled faces are his words; the example fight runs his engine |
| `LN217` | answered, and read another way | The five cards' coupled faces are his words; readings 7 to 10 |
| `LN218` | answered | 3.2, promise 4: thirteen cards draw as ten |
| `LN219` | answered | 3.7: boards, hits on named cars, Drag from ahead, foes alongside |
| `LN220` | answered, and read another way | 10.1 to 10.3; reading 11 |
| `LN223` | partly, and the shape is backwards | Finding 4 |
| `LN224` | answered | After the strict state the best play differs from nothing on 86.3% of 292 turns (160 runs); Drag, hits and boarders change the train; the highball is always offered. It is taken 0.2 times a fight in Act 1 |
| `LN238` | answered | Cut Loose ahead of Dead Man's Switch, the back car that takes the Drag, the bait: none is on a card |
| `LN277` | answered | 3.7 and 10.4; the ask `T3-act3-marks` is filed. Act 3 also has no Aboard hard fight |
| `LN280` | answered | 13.2, all four; the second is printed strictly only (finding 13) |

Its turn against the others (`B5.16-own-turn`): the reference has no row of the player's own cards that fires in an
order and that foes hit. Delve's row is laid and worked whole each turn with no energy; this train stands for the
fight, runs before the hand, and the hand is still played for energy. The lay rides the end-turn payload as delve's
row does. That is the engine's shape and not the player's turn. No judge found otherwise.

## 7. Readings the owner can overrule before they are built

Each is the document's reading of his words. "Defensible" is my view.

| # | His words | Read as | Defensible? |
|---|---|---|---|
| 1 | "Every card ... can either be played normally or permanently installed" | Every card has two faces, and the installed one does about a third of the played one. His eight texts are the installed faces; the played faces and every cost are the stage's | Yes: at full strength an install pays back at once. But it is the largest reading here, and his Coal Shovel plays for 3 and installs for 2 |
| 2 | The same | Installing costs the card's energy, never less than 1 | Yes: free coupling wins three times the runs |
| 3 | "activate automatically each turn" | At the turn's start, after the draw | Yes, measured: at the turn's end the train plays three times the fights by itself |
| 4 | The same | A card also fires once at the end of the turn it is installed | Yes, on thinner evidence than stated (finding 3) |
| 5 | "permanently ... for the duration of combat" | Until a foe's hit passes Block, the hook takes it, or a card uncouples it; then its card comes round again | In kind, yes: his own cards speak of a destroyed carriage. In strength, unmeasured, and it costs LN223 (finding 4) |
| 6 | "played ... or installed" | An install is confirmed at the end of the turn and can be lifted off until then, so a card installed this turn feeds nothing played this turn | Yes: it is what the engine has; a mid-turn install is a larger change in core |
| 7 | "When this carriage is destroyed" | Knocked loose, hooked, or uncoupled by the player's own card | Yes; it is the Works' break |
| 8 | "Swap two carriages. Activate both." | The two beside the Coupling Rod; no card aims at a car | Yes for the engine; the player chooses by where the rod goes |
| 9 | "Whenever you draw your third card this turn" | Counts the opening five, so Dining Car is 1 energy every turn | Built as worded, as the row asks. His to say whether he meant draws past the hand |
| 10 | "Activate the preceding carriage again" | A fire made by an activation activates nothing | Partly: needed for two Coupling Rods, not for Double Shifts (finding 6) |
| 11 | "steals your rearmost carriage" | For the fight; the card comes back after it, and the flatcar stays | Yes on the measure (most of what the hook takes is a starter), but mild. Fork F6 holds the bolder arms |
| 12 | "pick up damned souls" | A soul picked up is a flatcar and nothing else; none is ever lost; no fight reads the count | Yes: a head that kicked by itself held no place |
| 13 | "something so absurdly powerful that the game practically plays itself" | Counted only when the train would win with half the foes' health still standing | Yes: the plain reading counts the end of most fights. Both should be printed |
| 14 | "promoting stacking of deck manipulation" | Coupling is the deck manipulation, since each coupled card thins the draw | Open: no card pays for the second use, and nothing is measured |
| 15 | "opportunities to deliberately overload the machine" | The highball: any deck, 2 energy, the whole train again, paid in the next hand | Yes: an overload on Heat past a line fired by itself in decks with no Heat card |
| 16 | "Keep the boiler hot" | Heat stays between turns, with no cap and no cost to hold | Yes; watch a waiter who banks it for Firebox Blast |
| 17 | The four scenes that speak of a race | Drag and growing hits, never a count of turns | Yes: L75 |

## 8. Late notes

Read at the start, at each append to the notes, and before finishing: 23 rows, LN209 to LN225 and LN275 to LN280.
None was added while this seat worked. Each is in the result.

## 9. Done

- The mechanic read whole against the gate's three parts, each of this brief's rows, the late notes placed here, the
  contract page and core's code, the story's handover and the style packet.
- The simulation's files checked against the document; two of its modes run again and found identical.
- Probe runs of my own, each a theory with its test, on dev seeds under the worker lock.
- Two lists, the rows table, the story's things, and seventeen readings.

## 10. Open, worst first

1. The shape table's player and dummy are not mended; I read around them with a second player. The synthesis's
   simulation is its seat's.
2. LN223: no rule set here both keeps the train's cars at risk and lets a train play a late fight.
3. Flying Switch has no price yet.
4. The Town's fall has no member named, and its fight is unplayed.
5. The run after the draw has no member in core (`T3-run-after-draw`), nor the draw count (`T3-drawn-this-turn`), nor
   a stop that raises the flatcars (`T2-herd-count`).
6. *The Offer*'s price, *The Back Car* and a Pick-up at the cap have no rule.
7. The fifth paint has no ask.

## 11. Not done

- No confirm seeds. No draft's own simulation was run again.
- The modes `payback`, `spreadBig`, `wait`, `rules` and `players` on the joined rules were read from their files, not
  run again.
- Free coupling at 160 runs: the simulation stopped with an error on that switch; the 30-run reading is the
  synthesis's.
- Section 4's four card rules, Semaphore, Ram, Swing Coupling and the Town's build were not put into the simulation.
- I filed no ask: this seat writes its report and its notes only. The asks a fixer would file are named in findings
  1 and 13.
