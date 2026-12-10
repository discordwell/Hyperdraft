# T3 r1 p0 judge-buildable: the five mechanic drafts, by what the engine can carry and its checks can prove

Stage T3 (mechanic) of `beast`, round 1, 2026-12-10. Lens: whether a draft can be built in this engine and proved by
its checks. The drafts are `docs/yard/beast/mechanic/draft-{1,2,3,4,codex}.md` in the gameplay lane's checkout; line
numbers below are theirs. Code was read at that checkout's head, under `yard/packages/`.

## The rank

| # | Draft | By its simulation | Through the lens |
|---|---|---|---|
| 1 | **draft-2**, One Door a Night | Search beats greedy in every kind of fight; a card is held back on most turns; two routes clear `routes.line` in the measure's own shape, with partners only | The nearest to the chassis: a thing's bar is its health, wear is the built `damage` operation, the payload is a short list |
| 2 | **draft-1**, the pen and the door | The widest gap between search and greedy; the door is held on 35 to 49% of turns; one route reads high, two read low | Small in core, a payload of two settings, energy kept. Its nerve sits outside the chassis's health, which blinds the measure and the leaf until it is moved |
| 3 | **draft-3**, Quiet | No gap in single fights; a gap in act runs of 10 seeds; the highest route readings, one of them a count of turns | The largest build, and three rules the engine has no path for |
| 4 | **draft-4**, one slam a turn | Greedy equals search. The turn asks little | Cheap and close to the chassis, but its own numbers say the turn is not a decision |
| 5 | **draft-codex**, One Cage Mouth | 126 fights a player; search wins all; one route fires in 14 fights, the other in none | Cards go in through the payload (the search's weak point); the routes measure cannot read fights of two or three turns |

No draft is another game's turn under new names, so none is last on that rule. Two notes on it: draft-codex spends its
cards through the end-turn payload, which is the action both earlier games take (draft-1 says so of that option, line
597); drafts 2 and 4 are the nearest to the reference's turn (wear a bar, guard, then finish).

## What the engine says to all five

Read in `core/src` and `discover/src`; each fact names its file.

1. **A card cannot speak to a module today.** The card slot allows no `mech`, `flee` or `summon` operation (`ops.ts`
   `OPS_ALLOWED_IN.card`), and a turn keeps only a count of cards played (`turnState.played`). Drafts 1 to 4 each need
   one core change here. Draft-1 asks for `mech` in the card slot (line 404); drafts 2, 3 and 4 ask for the `cardPlayed`
   hook the contract left out. Take draft-1's: the operation exists for intents (`ops/mech.ts`), a card's words stay
   written from its operations, and the scaling measure reads operations as data. It is S. Draft-codex needs neither.
2. **A cage needs a third `how`.** `defeatEnemy` takes "killed" or "fled" (`engine/encounter.ts`). All five ask for
   "caged". Draft-codex's wording of the ask is the one to file (line 41): remove a batch before one `settle`, and
   test that a batch cannot take the wave just in.
3. **`settle` removes every thing at 0 health as killed.** A draft that uses health for a thing's bar needs a say at
   zero: draft-2 a floor (line 341), draft-4 "fled, and back" (line 156). Both are S, in one place.
4. **The measure and the leaf read enemy health and nothing else.** `pnpm discover:routes` counts an enemy's health
   lost a turn (`discover/src/lab.ts` `playOut`: `hp` events on an enemy), and its stress shape multiplies enemy
   health. The sim's leaf prices each standing thing by its health (`sim/src/eval.ts`). Drafts 1, 3 and codex give
   things no health to lose, so the measure reads nothing, the stress shape has nothing to scale, and every judgement of
   the pilot rests on a hand-written `value`. Drafts 2 and 4 are read in part: wear is read, a cage is not.
5. **The cheapest cure is one rule for whichever turn is kept: a thing's resistance is the chassis's health, under the
   game's word.** Then the ask to the harness is S: a caged thing counts the health it had left as work. With
   resistance in module state the ask is a new contract member for a module's work and its stress, with a test and a
   plant: M, in the harness lane, before any bold band can read the pool.
6. **Built already, and used well by some drafts:** `statusStacks` on the chosen target and `differentStatusesOn` as
   counts in an amount; `changeIntent` to hesitate on every enemy as a card operation; `mend`; `loseHp` on an enemy
   (draft-4's "scare past block", line 157, needs no ask); `addEnemy` with a set health; `cleared.say` and `coming` for
   a thing due back; a status that never ticks; the forecast, which ends the turn on a copy and so counts a module's
   hits.
7. **Statuses are not per stack where two drafts write them so.** Adds-to-hits is 1 a stack; deals-less and takes-more
   are one factor whatever the stacks (`statuses.ts`). Draft-2's Prize and Scared (lines 84, 85) need their numbers
   rewritten to that, or a fifth behaviour in core.

## By the simulations

| Draft | Fights a player | Search against greedy | A real choice | A spike |
|---|---|---|---|---|
| draft-1 | 420 a deck | 92.9 against 54.3% (starter); ahead with every deck | door held on 35 to 49% of turns | the pot 6.46 with partners; the hundred days 2.15; lockdown 1.46, in its own long room, not the measure's shape |
| draft-2 | 1,750 | 100, 93.8, 53.2 against 84.9, 50.2, 4.4% (ordinary, elite, boss) | a card held back on 79% of ordinary turns; fresh catches twice greedy's share | 3.18 and 2.93 with partners, under 1 alone and among random cards, against `routes.line` read from `targets.ts`; the third route 1.21 |
| draft-3 | 500 a pool, two pools | 100 against 97.6%. In act runs (10 seeds a pool) 100, 90, 70 against 70, 0, 0% | a card held back on 67% of turns | 3.72, 6.36 and 4.51 with partners, dev and confirm; two arms sit at the line among random cards |
| draft-4 | 280 | 100 against 100%; 96.4 against 94.6% | a wider beam finds a better turn in 3.9% of decisions | peak counts only, no growth reading; the hundred days fire in 29% of that deck's fights |
| draft-codex | 126 | 126 against 96 wins | the mouth matters in 303 of 319 turns | one route's height 0.17; the other never fired |

- Draft-3's greedy player is not greedy on a leaf: it plays the whole hand in hand order (`sim.py` `greedy_turn`, the
  draft's lines 492 to 493). It still wins 97.6% of single fights, so in a single fight noise costs too little to be
  the scarce thing. The cost shows only with health carried.
- Draft-codex's greedy fixes the mouth before any cue (its line 214 says so). I ran its simulation again: the output
  is the same bytes. Its fights end in 2.5 turns, so nothing can grow in them.
- Draft-3 is the only one that reads each route's partners without the scaler. Every later reading should carry that arm.

## Routes that ask nothing

| Draft | The route or rule | Why it asks nothing | The count to arrange instead |
|---|---|---|---|
| draft-3 | Last to Leave: the lock (lines 192, 241) | It counts turns in a row behind chalked doors. Once the doors are chalked it grows each turn by itself; among random cards it reads at the line (lines 566 to 570); with the trophy Doorstop the starter's own cards start it | Doors he has chalked this fight, a door opened and chalked again counted again: every step costs a card and its noise |
| draft-3 | Everybody Back In: things caught this fight (line 193) | The room's crowd feeds it, not the player: alone it reads 1.27 to 1.66 (line 545), the highest of any scaler alone | Things caught in this one press: the player must bring several to their nerve at once, with cage room for all |
| draft-1 | The tally's free days (lines 86, 113 to 114) | A day for each stick unspent and for each turn a door is held; a Safe thing held costs no bars, so these days come from waiting | A day for each point of rattle the bars took, and day cards: a day then costs bars |
| draft-1 | The scarecrow (lines 107 to 108) | One Fright a turn on every loose thing for each thing in the pen, free while what is held is Safe | Count only things that rattle the bars |
| draft-1 | Ten Thousand Years (line 224) | The tally starts at fifty, so one doubler reaches the lock beside any cards | The trophy raises what each day card adds, and starts nothing |
| draft-2 | Ten days a fight on every cell (line 150) | The count rises with fights won, whatever the player does | Days pass by doors shut: each catch adds a day to every older cell. Lineup's guests then feed the block |
| draft-4 | Grand Prize (lines 119 to 120, 417) | It stops the whole room for health alone, and is most of the route that wins 90% of bosses | Only things that already hold a prize wait |
| draft-4 | The block's reputation (lines 139 to 140) | Every five catches raise every line; it grows with the run by itself | Count cells whose cage did its hundred marks, or the classes on the block |

Ways to break the game, as each simulation proves them: draft-2 two (both arranged, both against the measure's line),
draft-3 three (one clean, Loud; two in the table above), draft-1 one high and two low, draft-4 none read as growth,
draft-codex none. By the rule that a draft with one way or none ranks below one with several, draft-2 stays first.

## Draft-2: take and drop

Take:
- A thing's bar as the chassis's health, under the game's word, with a floor of 1 (lines 38 to 40, 341). The leaf,
  the health bar, the text game and half the measure read it as built.
- The door as the payload: each ready thing, then nobody (lines 60 to 63, 375). The search meets a short list.
- Coming to Find You (line 129) is a built card: `damage` with `statusStacks` on the chosen target. One of Each (line
  134) is `differentStatusesOn`, less "Pull already", which is the module's.
- The hundred days at home, in `run.close` (lines 148 to 156, 370): run-state arithmetic, proved by a unit test.
- A promise card carrying two modules' data, each firing its own part (lines 186 to 189): L62 by structure.
- The streak counting guests, not every catch (lines 95 to 97, 251 to 253), and the note on the measure (lines 356
  to 359).

Drop or change:
- Prize and Scared per two stacks (lines 84, 85): see fact 7.
- Lineup as a route (line 243): it does not clear the line. Keep its cards as partners, or give it the run-level count
  in the table above.
- The bill in prize money (lines 179, 348): `gainGold` takes a negative number, but nothing holds gold at zero. Say
  what an unpaid part is before T4.
- `cardPlayed` (line 345): file `mech` in the card slot instead. Guests need it too: `summon` is not a card operation.

## Draft-1: take and drop

Take:
- The payload of two settings, shut or hold (lines 83, 428). The beam meets no board, and the forecast is the module's
  own turn end on a copy.
- Energy kept as chalk (line 133): the chassis's economy as built. The other four drop it.
- Held things stay on the row and lose their move by `hesitate` (line 399): no `won` member.
- The dare (lines 158 to 166, 429): it hears `shut` events, bills a hit a turn later and pays through `draw`. Every
  part is a built member.
- The two asks as written (lines 396, 404), and prize money by the square of a cell's head count (line 307).

Drop or change:
- Fright against a nerve kept outside health (lines 64 to 67). Make nerve the health and a scare a `damage`
  operation; at zero the thing bolts into the pen (fact 3's say). The deals-less status can ride beside it. The pot
  then reads as the health under which a thing bolts.
- The rows of the table above (lines 86, 107 to 108, 113 to 114, 224).
- Lockdown as a route (line 216, 1.46). The pot alone loses Act 1's boss (line 533).
- A Second Door (line 223) makes the pen a list. Write the state as a list from the first commit if it is kept.

## Draft-3: take and drop

Take:
- The risk module (lines 159 to 165, 356 to 360): a told arrival through `turnStart`, `cleared.say` and `coming`.
  It is delve's built pattern, and the cleanest L62 of the five.
- Loud (lines 191, 240): the one route here whose count the player alone raises.
- The arm that reads the partners without the scaler (lines 540, 544, 548), and both seed pools.
- Its list of what the simulation changed (lines 580 to 597): seven faults found by measure, each a test T4 can keep.

Drop or change:
- A thing that ran out comes back and acts the same turn (lines 92 to 93). `addEnemy` makes an arrival just in (rule
  54, the owner's own). Keep the thing on the row with a flag instead of taking it off.
- A caged Euclid or Keter that gets out, and a caged Keter that lashes out (lines 98 to 100, 121), while a caught thing
  is off the board (line 340). Off the board it has no intent and no forecast; on the board the room never clears
  without a `won` member (engine-costs row 4, M). Make the class a number the cage must beat, as draft-1 and draft-2 do.
- Netted cancels his next card (lines 108, 209): no member stops a card's effect. Make it cost the next card its noise.
- Eight statuses in module state (lines 327 to 329): the chips, the notes and the wiki read the game's status table,
  not a module. Put each in the table where a behaviour fits.
- Things with no health (line 387): fact 5.
- The Director and the Porter with no nerve (lines 281 to 287): two more rules to promise and prove.
- Its size is M to L, not the M of line 391: a large module, a `value` of eight terms (line 349), doors and cages on
  the stage.

## Draft-4: take and drop

Take:
- The line as module data on a health bar (lines 44 to 45), and a thing at zero that bolts and comes back through
  `cleared.say` and `coming` (lines 76 to 81, 187): built members, and it keeps to rule 54.
- Steel as `mend` (line 109); a wait as `hesitate` (line 120); promises billed as a hit at the risk module's
  `turnStart` and carried by `run.close` (lines 121 to 128, 175 to 176).
- Its measure of what the search pays (lines 192 to 196): the method A2 should run on the kept pack.
- Count Them In counting only signed things (line 482).

Drop or change:
- The turn as it stands (lines 378 to 383): with no energy and one slam, greedy plays it as well as search.
- Last to Leave on kept brace (lines 162, 273): Block goes before a module's `turnStart`, so this is one more core ask.
- Grand Prize and the reputation, as in the table above. Sixteen promises (lines 442 to 461) is the most to prove.

## Draft-codex: take and drop

Take:
- The ask for the caged defeat (line 41), and its list of tier-0 examples (line 188).
- The opening hand's defensive swap in `init` (lines 15, 151): a built path.
- Overtime (lines 19, 153): it hears one event, bills at the next start, and is waived at the win.
- Its statement of what the measure lacks, with controls (line 183).

Drop or change:
- Cues through the payload with `grow` (line 154). On delve's row the default beam lost the best turn in 37% of
  searches (engine-costs finding 9), and the draft says its pilot loses paired plays (line 255).
- Every foe's move through `enemyOp` and a route table (lines 153, 157): the chassis's intents then say nothing.
- `writes` naming the outcome (line 152): a module cannot win a fight.
- The hundred days as a hundred acts between fights that pay nothing, with the variant as the default (lines 31 to
  35). The contract's probe and every bot take the first listed act until none is left.
- The shop's removal rule (line 45): one more core ask, for a deck that cannot lead without one card.
- `progress` as caught over caught plus one (line 157): it never falls, and it never says how far the fight is.

## The gate's words, part by part

For the session's reading by hand. Where each draft stands against T3's gate in `yard/harness/graph.ts`:

| Part | draft-2 | draft-1 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| The contract fits | Yes, with three S asks: "caged", the floor, a card's word to a module (sections 10, 11) | Yes, with two S asks: "caged", `mech` on cards (sections 10, 11) | Not as written: the three rules above have no member (sections 13, 14) | Yes, with four asks: "caged", the say at zero, a card's word, Block kept (section 4) | In part: one ask, but `writes` and the foes' moves do not fit (lines 152 to 157) |
| Three or more growth systems | Four (section 6) | Four (section 4) | Four in a fight and the run's (section 8) | Five (section 6.1) | Three, two of them marks inside a fight (lines 60 to 64) |
| The risk module writes none of the defining module's state | Yes: gold and an arrival (section 5) | Yes: a hit and a draw (section 3) | Yes: an arrival (section 5) | Yes: a hit (section 3.8) | Yes: health (line 153) |

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN28, with no row added while I worked.
Taken: LN7 (each draft's hundred days read for what the engine carries), LN12 (part 3: how each draft ends a fight
without the engine's kill), LN13 (every route read for what it asks). The rest are not this lens's or another
stage's; the result lists each.

## Decisions the owner would have been asked

1. **Draft-3 above draft-4, though draft-4 is cheaper to build.** The brief ranks by the simulations first, and
   draft-4's shows no gap between greedy and search. To overrule: swap them.
2. **A thing's resistance should be the chassis's health, whichever turn is kept.** The other choice keeps it in the
   module and asks the harness for a member that reports a module's work. Evidence: facts 4 and 5. To overrule: keep
   the module's nerve and file the M ask before A3.
3. **`mech` in the card slot, not `cardPlayed`.** Evidence: fact 1. To overrule: file `cardPlayed` with its first
   reader and its test.
4. **No draft ranked last as another game's turn.** The other choice ranks draft-codex last for its payload of
   cards; it is last here on its simulation.

## Done

- Read the five reports and the five drafts, the contract, the research's engine account, and the late notes.
- Read the engine where the drafts lean on it: the card slot, the counts, the statuses, `settle`, `defeatEnemy`,
  `addEnemy`, the forecast, the leaf, the lab's count of work.
- Ran draft-codex's simulation again and read draft-3's greedy player in its source.
- Ranked the drafts, listed the routes that ask nothing with the count to arrange, and what to take and drop by line.

## Open, worst first

1. No draft's routes can be read by `pnpm discover:routes` as built (fact 4). No ask is filed: this seat writes none.
   The synthesis or T4 files it, in the size fact 5 gives.
2. Core has no path from a card to a module (fact 1), and no "caged" (fact 2). Both are T4's asks.
3. Only draft-2's routes were read against the measure's line in its shape with an honest greedy. The kept turn needs
   draft-3's fourth arm and draft-4's beam probe at T5.
4. A caged figure leaves the stage with its thing (`T6-cage-stays`, open).

## Left

- I did not run drafts 1 to 4's simulations again: they sit in other seats' scratch folders. Their numbers are as
  reported.
- I built nothing in the engine. Each size here is read from the code, not measured.
- I filed no ask and changed no code.
