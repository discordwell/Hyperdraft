# T3 r1 p0 judge-bold: the mechanic, judged for boldness

Stage T3 (mechanic) of `beast`, round 1, the judge whose lens is bold: a big payoff with a steep cost of its own,
nothing averaged down. Five drafts were read in full, in the gameplay lane (`yard-trunk-lanes/harness`, branch
`yard/beast/T3`, `docs/yard/beast/mechanic/draft-{1,2,3,4,codex}.md`). Line numbers below are those files' lines.
I changed no code and ran no simulation again. I checked draft-3's lock rule and results, and draft-4's player table,
against the files in their scratch folders.

## The ranking

| Place | Draft | In one line |
|---|---|---|
| 1 | **draft-3**, Quiet | Every card has a cost of its own (noise), the payoff is a press that empties a room, and three routes go off. One route grows by itself and is ranked down. |
| 2 | **draft-1**, the pen and the door | The pot is the best single payoff-with-a-cost in the five. The clearest margin of search over greedy. Two of its three routes are timid. |
| 3 | **draft-2**, One Door a Night | Prize is a model cost. Fear's cost is a token, the hundred days pay by themselves, and the two proved routes are one shape. |
| 4 | **draft-4**, One slam a turn | The boldest hundred days of the five. Search does not beat greedy, the payoffs carry a safety clause, and one archetype is the reference's own. |
| 5 | **draft-codex**, One Cage Mouth | Bold prices on paper, and nothing goes off: one route is sparse, the other never fired. The hundred days do nothing. |

## The simulations, first

| Draft | Search over greedy | A real choice in a turn | A spike goes off | Ways to break it, proved |
|---|---|---|---|---|
| draft-1 | Clear. Starter 92.9% against 54.3%, 420 fights a cell (line 486). Smaller with the route decks: 8.3 to 17.2 points (line 491). | Yes. The door is held on 35 to 49% of the turns something is in the pen (line 494). | Yes. The pot reads 6.46 with partners (line 510). The lock went off in 137 of 420 fights (line 498). | One over `routes.line` as `targets.ts` has it, on the draft's own stand-in measure: the pot. The hundred days (2.15) and lockdown (1.46) read under it (lines 511 to 513). |
| draft-2 | Clear. Elite 93.8% against 50.2%, boss 53.2% against 4.4%, 1,750 fights a player (lines 483 to 485). | Yes. A card held back on 79% of ordinary turns; fresh catches three times the random player's (lines 492 to 494). | Yes. The Reveal 3.18, Coming to Find You 2.93 (lines 241 to 242). | Two over the line, and both are "stack a status on one thing, then a reader for each stack". Lineup reads 1.21 (line 243). |
| draft-3 | Thin in single fights: 100% against 97.6% (line 501). Clear with health carried: acts cleared 100, 90, 70% against 70, 0, 0% (line 512), on 10 seeds a pool. Its greedy plays every card and is not a one-ply chooser. | Yes, and the plainest of the five: a card held back in two turns of three, and the strongest card in hand left unplayed (lines 446 to 449, 509). | Yes, on two seed pools with intervals. Loud 3.72 and 2.96, Shut-in 6.36 and 8.24, Pile-in 4.51 in a crowd (lines 538 to 546). | Three named. Loud clears in both shapes. Pile-in clears only in a crowd of two (2.03 in a crowd of one). Shut-in clears, grows by itself, and sits at the line among random cards (line 566). |
| draft-4 | None. Starter: 100% both, and the random player wins 95% (lines 378 to 380). With five random cards 96.4% against 94.6% (lines 382 to 383). | Weak. The careful players both bolt about 5% of what they push (line 437). | In outcomes: the hundred days fire in 29% of that deck's fights, the queue falls in 6 turns for 11 (lines 412 to 413). No growth reading against the line; the scalers are read as peak counts. | Four named; one is the reference's own (below), one is under-priced (below). |
| draft-codex | 23.8 points, 126 games a player, against a greedy that fixes its mouth first (lines 212 to 214). Search wins every game. | Yes: the mouth changes the outcome on 303 of 319 search turns (line 212). | Hardly. A spike in 6 of 126 games for greedy and search alike. Everyone Gets a Room fires in 14 of 126; Keep the Prize never (lines 220 to 221). | None proved. The draft says so (line 223). |

By the simulations alone the order is draft-1 and draft-2, then draft-3, then draft-codex and draft-4. The lens moves
draft-3 to the top, for two reasons the brief gives: it has several ways to break the game where draft-1 has one over
the line, and its cost is on every play. Its thin single-fight margin is the first thing open (below).

No draft is wholly another game's turn under new names. Draft-4 is nearest: a thing's bar is the chassis's health
worded "fight" (line 44), cards take it off, Brace stops bites, and the draft names "wear a thing down below a
threshold, then catch it" as its nearest neighbour (line 296). Draft-2 is next: Boo takes 6 Fight and Stand in the
Door guards 6 (lines 121 to 122), on a bar "drawn as the health bar is drawn" (line 38). Draft-1 keeps three energy
and fills a bar where another game empties one (lines 66, 133). Draft-3 and draft-codex have no bar to hit.

## Routes that ask nothing

Each is ranked down, with the count the player should have to arrange. None of the answers is a cap.

| Draft | The route or rule | Why it asks nothing | The count to arrange instead |
|---|---|---|---|
| draft-3 | **Last to Leave** (line 192): the lock rises one at each press while every door is chalked. | Once the doors are chalked nothing more is asked, and only the Porter opens a chalked door (line 76). It then grows each turn by itself. The draft's `sim.py` adds one to the lock at every press with no card played (lines 421 to 426 there). *Doorstop* (line 258) makes the starter's three leans start it: the draft measured that form at 3.31 alone and fixed it (line 593), and the trophy brings it back. It is also the highest reading (8.24) and the one at the line among random cards. | The lock is the chalk on the thinnest door. He raises it by chalking every door again, and each chalk card makes its noise. Turns passing add nothing. The draft's fallback, a smaller step (line 569), averages it down and is not the answer. |
| draft-3 | **Everybody Back In** (line 193): every loose thing takes the things caught this fight. | Any deck catches things, so the count grows beside any cards: it reads 1.27 to 1.66 alone, the highest alone reading of the three (line 545). Draft-2 and draft-4 each met this fault in their own count and fixed it (draft-2 lines 251 to 253, draft-4 line 482). | Things that went in on this press. The press of section 16, turn 4 (line 455) reads the same: 1, then 2, then 3. A catch from an earlier turn adds nothing, so the player lines several things up at their nerve with room for all of them. |
| draft-3 | **A thing that fled is gone** if every door is chalked when the room is held (lines 93 to 95). | A run-out's bill (back braver, acting at once) is waived for a sealed room, and that thing leaves with no cage. | It waits outside and comes back when a door opens; the room is not held while it waits. |
| draft-1 | **A held Safe thing** rattles 0 (lines 29 to 30) and feeds the scarecrow and a day a turn (lines 107 to 108, 113 to 114): "chair 1 costs nothing to keep" (line 262). | A count that rises each turn at no price once one small thing is in. | Every held thing rattles, a Safe one least. The scarecrow stays as it is. |
| draft-1 | **Trophies that hand over a count**: the tally at ten, the pot at five (lines 189 to 191), the tally at fifty (lines 224 to 225). | With the tally at fifty one *Time Flies* locks the door on turn one of every fight. The scaler then reaches its height beside any cards. | A trophy changes what feeds the count and never gives the count: each thing shut in leaves days by its class; the first prize each fight counts twice. |
| draft-1 | **A day for each stick unspent** (line 86). | It pays for not playing. The draft's own fork doubts it (line 585). | Drop it. Days come from day cards and from things held behind the door. |
| draft-2 | **The hundred days at home**: ten days on every door for every fight won (lines 150 to 151). | It moves by itself, and what is caged after the middle of Act 2 never pays (line 157). | Take the hundred days into the fight (draft-4's or draft-1's), where the player raises the count. If it stays at home, a door's chalk moves only for a fresh catch. |
| draft-4 | **The block's reputation**: every five things caught raise every line by one (lines 139 to 140). | Every deck gets it for playing. By Act 3 it lifts every line with nothing arranged. | Cells that went down with their hundred marks done, or drop it. |

## Each draft through the lens

### 1. draft-3, Quiet

**Take.**
- Noise on every card, lines 12 to 23 and rule 6, lines 87 to 97. The cost is the mechanic: a frightened thing with
  a door open knocks him over, comes back a quarter braver and acts at once; with no room it is cornered and hits
  twice as hard. Nothing is averaged: the best card in hand is wrong on the wrong turn (lines 446 to 449).
- The cascade, lines 455 to 458: five things in one press, and its price, line 242: a cascade into too little room
  corners the rest.
- Megaphone, lines 191 and 240. Once it is down every card is louder, and he cannot turn it off. The payoff and the
  cost are one fact.
- The prize's bill, lines 156 to 163: a new thing comes for every prize, and it opens a shut door on its way in, so
  a caged Euclid can get out. The bill compounds. The expert takes it in 8% of turns (line 167): a real price.
- Classes as what holds a thing, lines 142 to 146.

**Drop or change.**
- Last to Leave's count, Everybody Back In's count and the fled thing that is gone: the table above.
- The hundred days, lines 116 to 133. "A small, real comfort" that changes no win (lines 132 to 133) is the owner's
  example averaged to nothing. Take draft-4's rule (its lines 94 to 97) or draft-1's lock (its lines 116 to 118).
- *The Bottomless Cage*, line 257, removes Pile-in's only cost outright. Take draft-1's pattern (its lines 221 to
  222): the limit is lifted and a price stays.
- Open: the run-out's cost shows only with health carried. Greedy plays every card and still wins 97.6% of single
  fights. If T5 finds the margin thin, the run-out is made dearer, never the payoff smaller.

### 2. draft-1, the pen and the door

**Take.**
- The pot, lines 124 to 129 and 205. It lures every loose thing, ready or not, and a pen that cannot hold them
  bursts. It reads 6.46 with partners and loses Act 1's boss alone, 3 of 60 (line 533); with the lock beside it, 27
  of 60 (line 534). This is the lens's model: a large upside and a steep cost that is the same fact.
- The hundred-day lock, lines 116 to 118: at a hundred the door catches whatever is behind it, a boss included.
- Hold or shut, lines 26 to 30, and the burst, lines 91 to 93.
- *The One with the High Ceiling*, lines 221 to 222: a constraint lifted, a cost kept.
- Dares with no cap, line 163.

**Drop or change.**
- The fork on the pot's reach, line 584. "The one it is offered to" averages the pot down. Its height stays; if one
  route rides every win, the bars it needs are made dearer.
- Lockdown, lines 207 and 216 to 217. Its payoff reads 1.46 and its cost is only chalk spent early. As written it is
  a route already averaged. Give it a price and a height: kept bars rattle with every thing they ever held.
- The dare's forfeit, line 161. The searching player forfeits 1.0 health a fight (lines 520 to 521). Not steep. Each
  open dare raises the forfeit of the next.
- The held Safe thing, the count trophies and the unspent chalk: the table above.

### 3. draft-2, One Door a Night

**Take.**
- Prize's cost, lines 84 and 225: a thing hits one harder for every two Prize, all fight; "a boss holding 14 Prize
  hits 7 harder". The cost grows with the payoff and is the route's own.
- The fresh catch, lines 76 to 78, and the Boo held back on turn 5 (lines 287, 292 to 293): hold back and the catch
  is worth more.
- The streak counting only guests the Beast invited, lines 251 to 253: a count the fight fed by itself, found and
  fixed.
- *The Bunk Room*, line 261.

**Drop or change.**
- Fear's cost, lines 85 and 226. Scared takes one off the thing's hits for every two stacks and adds one Brace for
  every four, while the reader wears five a stack. The status pays for itself. Give fear a price that grows with
  the stack, as Prize has.
- The hundred days at home: the table above.
- The promise's bill, line 179. Prize money after the fight, which the simulation never charges (lines 193 to 194,
  516); the deck holding it won 350 of 350 (line 192). The cost is unproved and reads soft. *Fine Print* and *The
  Showroom* (line 191) soften it further.
- Lineup's height, lines 133 and 243: a real cost (each guest hits and takes a night's door) for a payoff of 1.21.
  Raise what a guest caged is worth; do not cut the cost.
- Wearing Fight as the turn's main verb, lines 38 to 40.

### 4. draft-4, One slam a turn

**Take.**
- The hundred days, lines 94 to 97: a cage reaches a hundred marks and every loose thing walks into a cage of its
  own. Marks come from play, never from turns (line 100). The deck pays for it: 80% of hard fights against the
  baseline's 99.4% (line 413). The boldest reading of the owner's example in the five.
- The bolt, lines 76 to 81: push too far and it is back next turn, and a bolt never wins a fight.
- Promises carried into the next fight, "Nothing forgives them", lines 122 to 123.

**Drop or change.**
- "Never past its line", lines 119, 124, 272 and 273. Every large payoff is excused from the bolt, the mechanic's own
  price. Drop the clause: a big push can go too far.
- The promise's price, line 121. Grand Prize stops a whole room's move for 6 health, and the route wins 90% of bosses
  against 42.5% (line 414). The bill is too small for the payoff. Raise the bill with each promise owed. Drop the
  fork arm "bosses do not wait" (line 467) and *Novelty Cheque* at half price (line 125): both average.
- Last to Leave, Stay Put and Folding Chair, line 273: block kept between turns, a hit for the block held, a relic
  that keeps part of it. That is the reference's own set under new names.
- The block's reputation: the table above.

### 5. draft-codex, One Cage Mouth

**Take.**
- The shape of two prices, line 66 and line 68: the sweep forfeits all Block and brace from that turn's cues, with no
  cap on latches; Keep the Prize must be the only cue and wipes every pledge.
- Class as a procedure, line 21.

**Drop or change.**
- The hundred days, lines 31 to 35: the no-clock variant by default, and as given "there is no combat or run reward
  for clicking through days". The owner's example is built to do nothing.
- "There is no overkill", line 13: the turn has no way to push too far.
- Overtime owed nothing if the room is won, line 19: the bill is waived on the turn it is most used.
- A payoff in Block, line 68: a square of pledges that cages nothing. A payoff should put things in cages.
- Both routes as measured, lines 220 to 223: neither is shown to go off.

## What the lens asks the synthesis to carry

- Draft-3's turn, with noise as the cost on every card and the run's order.
- A hundred days that end something in a fight: draft-4's or draft-1's, raised by play.
- Draft-1's pot and draft-2's Prize as the pattern for every payoff: the cost is the payoff's own and grows with it.
- Counts the player arranges, from the table above; no count that turns passing or ordinary play feeds.
- Trophies that lift a constraint and keep a price.

## The gate, part by part

The words are T3's `gate` in `yard/harness/graph.ts`. This lens does not judge them; where each draft answers:

| Part | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| The module's contract fits | section 11 | section 11 | section 13 | section 4.2 | "The contract", lines 144 to 190 |
| Three or more growth systems | section 4: four | section 6: four | section 8: four in a fight, more over the run | section 6.1: five | lines 58 to 64: three |
| The risk module writes none of the defining module's state | sections 3, 11 | sections 5, 11.2 | sections 5, 13 | sections 3.8, 4.2 | lines 150 to 158 |

## Late notes, as the file stood at my last read (LN6 to LN28)

Taken: LN7 (each draft's hundred days judged as given, with what to take), LN12 (part 3: every draft read for a fight
won only by a cage; draft-3's fled thing named), LN13 (every route read for what it asks the player to arrange).
Not mine: LN6, LN8 to LN11, LN14 to LN28 (other stages', the harness's, or outside this lens).

## Decided in my seat

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| draft-3 first, though its margin over greedy in single fights is the thinnest of the top three | draft-1 first | Several routes against one over the line; a cost on every play; the margin shows with health carried | Put draft-1's pen first and take noise as a cost on its cards |
| Last to Leave counted as growing by itself, though the doors must be chalked first | Count it as arranged, as the draft does | draft-3's `sim.py` lines 421 to 426; *Doorstop*; its reading among random cards at the line | Keep the turn count and drop *Doorstop* |
| draft-4 above draft-codex, though draft-4's turn is nearest another game's | draft-4 last | The one slam, the bolt and the scare are its own, and its routes go off; codex proves none | Rank draft-4 last, as another game's turn under new names |
| The replacement counts in the table are mine | Leave the count to the synthesis | The brief asks the judge to say the count | The synthesis picks its own |

## Done and open

Done: five drafts read in full and ranked by their simulations and then by the lens; every route read for one that
asks nothing, each with a count to arrange; what to take and drop from each, by line.

Open:

1. Draft-3's margin of search over greedy rests on act runs of 10 seeds a pool; single fights show 2.4 points. T5
   reads it with health carried on a larger population.
2. No draft's routes can be read by `pnpm discover:routes`, which reads damage and none of these games deals any. The
   drafts leave the ask to T4. Every growth reading above is a draft's own stand-in.
3. I ran no simulation again; the numbers are the drafts', checked against draft-3's and draft-4's result files only.
