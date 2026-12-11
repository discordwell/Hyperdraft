# T4 r1 p0 unit-4-dare: the dare, beast's risk module

The lane is `yard-trunk-lanes/harness` (branch `yard/beast/T4`). Nothing is committed: the integrator commits.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/beast/mechanics/dare/index.ts` | `dare: Mechanic`, every member 11.2 names, and the exports `dareOf` and `owedOf` as the architect left them. |
| `yard/games/beast/test/helpers/dare-fixture.ts` | The scaffold's pack with `KINDS`' dare cards and Duck, the dare's three trophies, and a stand-in pen (id `pen`). Its payload names the door it shuts (`"hold"`, `"shut:2"`), and it emits one `shut` event for each cell, with the head count as n, as `press.ts` does. It does not import the pack. |
| `yard/games/beast/test/dare.test.ts` | Promises 16, 17 and 18 as functions of the risk module, and the three breaks run on planted copies. Also the trophies, fork `dare`'s other arm, `check`, `value`, the view and the words. 20 tests, about 0.3 s. |

### The module

- **`cardOp`**: `bet` opens a dare that is judged at the end of the next turn. Its forfeit is `forfeit` plus `step` for each dare already open. It pays `paysPerHead` for each head of the bet. Nothing refuses a dare, and the module has no `canPlay`. The card's words are "a dare: the door shuts on two by the end of my next turn".
- **`turnEnd(heard)`**: n of the biggest heard `shut` event is this press's best. A dare due now is judged on the larger of the last press and this one (`bestShut`, then now). A won dare pays through `gainGold`, twice under Double or Nothing. A lost dare books its forfeit for the next turn's start. On the turn end that clears the room, every open dare is judged, and a lost one is told as `owed`.
- **`turnStart`**: the forfeits due land through `dealHit` on the Beast, with no attacker and the source `{ src: "case" }`. The Stunt Mat takes the first forfeit of each fight. Crowd Pleaser then deals `dealHit` to every loose thing: 1 for each open dare. It skips things behind the door (the pen's public `inside`) and the Porter.
- **`init`** books the run's owed forfeits for turn 1. **`run.close`** owes every booked forfeit that has not landed, plus the forfeit of any dare still open. Nothing forgives one. **`carried`** says "owes a forfeit: 7".
- **`value`** is in health. A dare that is as good as met is worth its pay, at the leaf's price of a dollar (`EVAL_WEIGHTS.optionalGold`, held by a test). An unmet dare costs its forfeit, and half of that comes off when the pen already holds the catch it asks for. A booked forfeit counts whole, except the one the Stunt Mat will take. A won leaf carries what is owed.
- **`check`** faults:
  - a dare card with no bet at a face;
  - a bet that is not a whole number of 1 or more;
  - a word the dare does not hear;
  - a tuning value that pays nothing or is not a whole number.
- **`observe` / `narrate` / `tell` / `rules`** give the open dares with their bets, pay, forfeits and when each is judged, plus the trophies' lines. The new words pass `belongs.py check` and `entries.py check` (both exit 0).
- **`rule: "two-for-cards"`** (fork `dare`'s other arm): every dare bets on two, and a won dare draws two more cards next turn. The draw goes through the chassis's stored effects (`enc.delayed`, as core's `delay` operation), and the dare pays no gold.
- **`writes`**: `dare`, `player`, `gold`, `enemies` (Crowd Pleaser) and `delayed` (the other arm). It names nothing of the pen's.

### Examples and breaks

- **Promise 16**, four fights:
  - met (paid at the end of the next turn, nothing after);
  - missed (two doors of one; the forfeit is turn 3's first event);
  - met as the room clears (paid at once);
  - missed as it clears (owed; the next fight's first event is the forfeit, and once that fight is won nothing is owed).
- **Promise 17**: forfeits of 7, 10 and 13 in one turn, then 16 the next turn. Every dare card stays playable.
- **Promise 18**: a watcher wraps every dare member that is given the fight: `init`, `run.close`, both hooks, `cardOp`, `value` and `observe`. Over a fight that takes, wins and loses dares (Stunt Mat, two that land, Crowd Pleaser) and clears the room with one open, then the next fight, the stand-in pen's state as JSON (fight and run) is unchanged by each call.
- **Breaks**, each probed for the reason it fails:
  - a forfeit forgiven at the win, caught by promise 16 (`owed []` against `[7]`);
  - a dare that takes a bar off the pen, caught by promise 18 (the pen's bars `-1`) and by the engine's L62 comparison (`riskWrote` on `turnStart`);
  - a dare card with no bet, caught by `dare.check` and by `mechanic.contract` (`mechanic.dare.bet`).

### On the real pack (scratch runs, not in the lane)

- Random play, 120 fights with dare-heavy decks and all three trophies: no L62 throw and no error.
- The fire gate (a count, not a win rate), on dev seeds 1 to 4 and the first five fights:
  - greedy took 17 dares, won 14 and lost 3;
  - t2 took 34 and won 33.
- `pnpm yard check --stage T4 --game beast`, run in the lane with its verdicts in my scratch folder:
  - `mechanic.contract` has no dare fault.
  - Its one fault is `mechanic.pen.status`: the pack's status table carries Bleeding. That is the pack's and the pen's, not this unit's.
  - The other four gates pass.

## For the integrator: contract changes asked

1. Add `mat: boolean` to `types.ts` `DareState`. It records that the Stunt Mat has taken a forfeit this fight. The dare keeps the field now as `DareFight` in `dare/index.ts`, because a once-a-fight trophy needs memory the contract's state lacks. Once the field is in `DareState`, `DareFight` goes.
2. Reword the comment on `DareState.bestShut` to "the biggest head count one shut door caught at the last press heard". That press came after every dare that is due at the next one, so a single number covers them all. The dare reads it this way.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| "The door shuts on two" means one door catching two: the biggest `shut` since the dare was taken | `sim.py`'s sum of heads caught since (`s.total - since`) | The card's words (3, 5), and `types.ts`'s "the biggest head count a shut door caught". It differs only for a bet of two, met by two doors of one | The `summing` copy in `dare.test.ts` is the change (add the press's best to `bestShut` before judging). Flip that test |
| A met dare is paid at its judgement, at the end of the turn after it is taken | Pay at the first press that meets it | Promise 16's words | In `turnEnd`, judge a dare whose seen ≥ bet whatever its `by` |
| The forfeit is `dealHit` with no attack and the source `{ src: "case" }`, so Block can meet it | `loseHp`, past Block | The architect's "dealHit on the Beast with no attacker". Block is gone at a turn's start except on turn 1 | One line in `turnStart` |
| The Stunt Mat takes the first forfeit to land in a fight, an owed one included | The first one booked | Its words, "the first forfeit each fight costs nothing" | `turnStart` |
| Crowd Pleaser frightens loose things only, never the Porter, and reads the pen's public `inside` | Every thing on the board | 5: "every loose thing". 2.1 and 10.4: the Porter is never frightened. Fright on a held thing would push the bars | Drop the filter in `turnStart` |
| The dare's lines say "gold", as the chassis's own gold lines do | "prize money" (synthesis) | "+10 gold, 109 in all." follows each win | Ask `T4-money-words` (a sibling's) gives the word. `tell` and `narrate` already receive `words` |
| `value`: half the forfeit comes off for a dare the pen can already meet (`NEAR_OFF`). Under the other arm a card is worth 1 health (`CARD_WORTH`, from `sim.py`'s `DARE_WIN`) | `sim.py`'s 0.7 and 1.3 of the forfeit | An unmet dare should cost no more than its forfeit (11.2: "its forfeit, less as the catch ... comes near") | The two constants. T5 reads the share of dares played and won (fork `dare`) |
| Under "two-for-cards" the card's words stay the base arm's | Words that change with the arm | `cardOp.text` receives no game | none needed for a fork arm |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN40, and no row came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. |
| LN7 | not mine | The hundred is the pen's tuning (units 1 and 2). |
| LN8 | not mine | T2's. |
| LN9 | not mine | T1's. |
| LN10 | taken | The dare cards and trophies keep section 3's and 5's names. Every new line of the dare passed `belongs.py check` and `entries.py check`. |
| LN11 | not mine | T2's. |
| LN12 | taken | (3): a dare bets on a shut door and costs health or pays gold, never a kill. (1): no real name, checked as LN10. The dare adds no content key. |
| LN13 | not mine | Routes are the pen's. The dare is not a route. |
| LN14 | not mine | `scales` is unit 3's (`penScales`). The dare's bet grows with nothing, so it states none (11.2). `mechanic.scales` passed in the lane (32 examined). |
| LN15 | not mine | T2's. |
| LN16 | not mine | T6's. My scratch files are in my seat's own folder. |
| LN17 | not mine | T6's. |
| LN18 | not mine | T2's. |
| LN19 | not mine | T2's. |
| LN20 | not mine | The harness's. |
| LN21 | not mine | The map is unit 6's. |
| LN22 | not mine | T6's. |
| LN23 | not mine | T6's. |
| LN24 | not mine | The play control is the pen's (`doorName`). |
| LN25 | not mine | T6's. |
| LN26 | not mine | T7's. |
| LN27 | not mine | T7's. |
| LN28 | not mine | T7's. |
| LN29 | not mine | T7's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T3's. |
| LN32 | not mine | T3's. |
| LN33 | not mine | The map's. |
| LN34 | not mine | T7's. |
| LN35 | not mine | Withdrawn by LN36. |
| LN36 | not mine | Scares and Loud numbers are the pen's events. Crowd Pleaser is neither: it is the dare's chassis `dealHit`, as the architect placed it. |
| LN37 | not mine | T5's. |
| LN38 | taken | The dare has `cardOp` (the bet, with the card as its source) and `value`. Its cards' growth is stated by the pen's `scales`. |
| LN39 | not mine | The map's. |
| LN40 | not mine | T7's. |

## Done

- Read the brief, `worker.md`, the late notes, the architect's report, synthesis sections 5, 11.2, 14.5 and 15, the dare paths of `sim.py`, core `mechanic.ts`, the damage and turn order, delve's `noise` and its fixture, the herd fixture and `contract.check.ts`.
- Built the dare's every member, the fixture and the tests. `tsc -p games/beast` shows no error in these files. `dare.test.ts` passes 20 of 20.
- Probed each break for the reason it fails. Played the real pack with dares (random play, greedy and t2). Ran the T4 gate in the lane.
- Filed ask `T4-owed-line` to the harness.

## Open, worst first

1. **The run line shows a forfeit that has already been paid.** The run line still reads "owes a forfeit: 7" for the whole next fight after the forfeit lands at its first turn. `carried` sees only run state, and run state changes only as a fight closes. This is ask `T4-owed-line`.
2. **The contract changes above** (`DareState.mat`, the comment on `bestShut`) are the integrator's.
3. **Pay and money words.** The dare's lines say "gold" until `T4-money-words` gives the game's word. `value`'s `NEAR_OFF` and `CARD_WORTH` are draft weights for T5.
4. **Promise 18 on the real pair** is unit 5's `pair.test.ts`. Mine is at module level, on the stand-in pen.
