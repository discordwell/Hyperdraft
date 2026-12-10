# T3 r1 p0 draft-1: the pen and the door

Stage T3 (mechanic) of `beast` (*Everybody Back In*), round 1, draft-1, 2026-12-10, written blind. Work is in the
gameplay lane's checkout (`yard-trunk-lanes/harness`, branch `yard/beast/T3`), uncommitted: one new file,
`docs/yard/beast/mechanic/draft-1.md`. The simulation and its outputs are in the seat's scratch folder (`pnpm yard
stage scratch T3 --game beast --round r1 --part p0 --seat draft-1`): `sim.py`, `results.json`, `results-noclock.json`,
`boss-probe.txt`, `example-chairs.txt`, `example-boss-days.txt`; earlier rounds of the model in `earlier/`.

## The mechanic in four lines

- No card deals damage. Scares put Fright on things; at the turn's end everything whose Fright reaches its nerve bolts
  into the one open pen.
- The pen holds while its bars cover the strain of everything in it, or it bursts and they act. The end-turn payload
  is the door: shut (catch them all; they leave the fight for a cell on his block) or hold (they lose their move,
  frighten the loose ones, and rattle the bars by their class).
- Days on the door: at a hundred the door locks on whatever is in it (LN7, built as given), with L75's variant beside
  it (no lock; every day a bar rattling cannot take).
- The risk module is the dare: a card pays now and bets on two caught by the next turn's end; a loss bills a turn
  later; it never touches the pen.

What is scarce in a turn: room behind the one door, every thing frightened in at the turn's end held by the pen's bars,
and every stick of chalk spent on bars not spent frightening or ducking.

## The gate, part by part

The gate's words in `yard/harness/graph.ts` (T3), and where each is met:

1. **The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`).** Draft section 11 maps both modules, `pen`
   (defining) and `dare` (risk), member by member onto X4, X4b, X4c, HG, HH and HJ: the end-turn payload (`hold`,
   `shut`, with `menu`, `name`, `read`, `forecast`, `search.seeds`), `turnStart` and `turnEnd` in the contract's order,
   `intentHidden` for hiders, `enemyOp` for the Porter's *After you*, `progress` that never falls (a burst takes no catch
   back), `value` priced in health, `run.close`/`run.carried` for the block, `draw` for the dare's pay, `scales` stated
   per card (LN14), no `hub`, no `cleared` say. The fight ends by the chassis's cleared room: a shut thing leaves the
   board, so no `won` member is needed (engine-costs row 4, S). Two small core asks are named for T4 to file: the `mech`
   operation allowed on cards (as the enemy's is), and a third `how`, "caged", on a defeat (section 10). Section 11
   also lists what `bible/plan.ts` holds and nine promises.
2. **Three or more growth systems (L9).** Section 4: four. The deck; Ruth's pages (a card's better face, the chassis
   tier); trophies (including Nan's opening three, one a route, and three that lift a constraint of the pen, L21); the
   block (cells made from shut pens, paying prize money by crowding and a trophy for an act's first hundred-day cell).
   How they multiply is in the same section; the routes they give are section 5.
3. **The risk module writes none of the defining module's state (L62).** Sections 3 and 11: the dare module's state
   is its own list of open dares; its inputs are the turn and the pen's public `shut` events (heard); its outputs are a
   hit a turn after judgement (a chassis path) and extra draws (`draw`). Its `writes` name nothing of the pen's; it
   never opens, empties or weakens a pen and never takes a catch back.

## The task's list, part by part

| Asked | Where |
|---|---|
| Its turn plays unlike the reference's and every earlier game's (B5.16-own-turn) | Sections 1, 9 (each copy check in a line, including house-10, house-20 and capture-21) |
| One sentence of what is scarce | Section 1 |
| Its engine size from the research's account | Section 10, row by row of `engine-costs.md` section 3: core S (two asks), modules M, client M; no payload board for the beam |
| A whole example fight, turn by turn | Section 6: two chairs and a guard, three turns, from the simulation's log; and a boss caught by the hundred-day lock |
| Three or more growth systems that multiply, the routes, each scaler and what is arranged | Sections 4 and 5: the pot (breaks nerve), the hundred days (breaks strain), lockdown (breaks the rattle), with the dares as a fourth way; each route's cost (P1) |
| The research's copy checks, each in a line | Section 9 (named by row and idea, so `belongs.py check` passes on the file) |
| Hidden intent only where answerable, named (B5.23-hidden) | Section 2.9: only hiders, found by any Fright, an order of play the player sees |
| A place for the story's built things and for what is made from what was found | Section 7 |
| A sketch from the late notes worked out beside drafts that owe nothing to it | The late notes give no sketch of a mechanic; LN7's hundred days is the owner's example, built as given (2.6) |
| A small simulation: random, greedy and searching players over the same fights; each route's scaler alone, with partners, among random cards | Section 12 |

## The simulation's numbers

Populations are in each line; every player meets the same fights and the same shuffles; no player reads the draw
pile's order.

- **Three players** (four decks times seven Act 1 fights times 60 seeds, 420 fights a cell). The starter: search
  92.9%, greedy 54.3%, random 38.3%. Search beats greedy with every deck (by 38.6, 17.2, 10.7 and 8.3 points). The
  searching player holds the door on 35% to 49% of the turns something is in the pen: the door is a choice.
- **The routes in the long room** (waves at three times nerve and strain, nine turns, the search player; 60 runs an
  arm, random 8 decks times 7 runs; growth is work over turns 7 to 9 against the starter's over turns 1 to 3, the
  starter's own 0.90): the pot 0.99 alone, **6.46** with partners, 1.06 among random cards; the hundred days 1.06,
  **2.15**, 1.22 (the variant 1.16, 1.87, 1.33); lockdown 1.06, **1.46**, 1.29. Each scaler reads nothing or next to
  nothing without its partners (*Raise the Stakes* and *Rattle the Bars* never played; *Time Flies* reads 2.7 and 5.4
  against 34.4 with partners).
- **Dares** (420 fights a player): search takes one in 274 fights and wins 61%, forfeits 1.0 health a fight; greedy
  takes 39 and wins 2.
- **Act 1's boss** (60 seeds a deck): a half-built route loses it more than the lean starter (43 of 60) for want of
  Block; with two *Take Cover* the hundred days reaches 51 of 60 against the starter's 48. The pot alone loses it (3
  and 1 of 60); with the hundred-day lock beside it, 27 of 60.

## Asks

None filed. The two core asks (a card's `mech` operation; "caged") and the routes measure's need to read the caging
done a turn rather than damage are T4's to file if this draft is taken (`engine-costs.md` section 5: core asks go from
T4). A blind draft filing them would leave asks for designs the synthesis may not keep.

## Late notes, as the file stood at my last read (LN6 to LN28)

- Taken: LN6, LN7, LN8, LN9, LN10, LN11, LN12, LN13, LN19 (how: in the result's `late_notes`).
- Not mine, kept clear of: LN14 (T4's; `scales` stated in section 11), LN15, LN16, LN17, LN18, LN20 to LN28.

## Done and open

Done: one committed design, the pen and the door, written in full with its risk module, growth systems, three
arranged routes, an example fight, the copy checks, its cost and its contract, and a simulation that reads it with
three players and reads each route three ways.

Open, worst first:

1. The harness's growth line reads damage a turn; this game deals none, so the bold bands cannot read it until the
   routes measure reads the caging done a turn. T4's ask to file.
2. Two core asks for T4: the `mech` operation on cards, and the "caged" defeat.
3. The pot is far stronger than the other routes in long fights (6.46) and loses Act 1's boss alone: A3 sets its
   height; T5's fork on its reach.
4. Lockdown is the weakest route (1.46).
5. The Porter's fight, the hiders, the old things' low nerve, the block's prize money and the hundred-day trophy are
   written as directions and not simulated (the simulation plays single fights).
