# T1 r1 p0, unit-8-house: what the engine carries, what binds, what the yard has spent

Unit `house` of the architect's plan, words lane of `last-train` at `97191afda`. Repository reading only; one probe run.

## Paths written (lane: `yard-trunk-lanes/last-train/words`)

- `docs/yard/last-train/research/engine-costs.md`: the delta since beast's account, D8 rows K1 to K14, the probe run
  again, the harness's measures that will read a train (LN212), forks, Q-house-1 to Q-house-7.
- `docs/yard/last-train/research/what-binds.md`: last-train's 17 rows, the every-game rows added or made every game's
  since beast's account, the yard's four games as spent stories and turns, shape G rows for them, forks, Q-house-8 to
  Q-house-13.
- `docs/yard/last-train/research/engine/probe-search-delve.json`, `probe-search-beast.json`: probe output only, no code.
- `docs/yard/last-train/research/belongs/house.json`: 37 rows for Her Mark, The King Below, Everybody Back In and
  Mothlight; each `instead` says a reuse is a choice.
- `docs/yard/last-train/research/belongs/own.txt`: exactly shape H.

## Checks run

| Command | Result |
|---|---|
| `python3 -B yard/tools/research/tags.py --dir docs/yard/last-train/research <engine-costs.md> <what-binds.md>` | exit 0 (93 and 111 blocks; nothing listed) |
| `belongs.py lint` on a scratch copy holding only `own.txt` and `house.json` | exit 0, 37 rows |
| `belongs.py lint --dir docs/yard/last-train/research` | exit 0, 2 files, 63 rows (look's file was there too) |
| `node --test ../docs/yard/delve/research/engine/probe-search.test.ts` (from `yard/`) | 16 of 16 pass |
| The probe, `--game delve` and `--game beast`, `--seeds dev:0..10 --decisions 5000 --wide 50`, one worker slot | both exit 0; 3 s and 154 s |
| `pnpm yard ledger check` | ok; wrote nothing |

The gate (`pnpm yard check --stage T1`) and the loop were not run: research.md is the join's, and the loop is the
integrator's.

## Hand-off to the join

### Findings
- **The train is cheap in core and costly in its module and client:** every kind is S or none in core; the module and
  the client are M (engine-costs §1 finding 1, §3).
- **Where the train fires decides LN216's examples:** at the turn's end the leaf sees it but a carriage's draw is
  discarded; at the turn's start rule 13 resets a carriage's energy and the leaf misses it; a point after the draw is
  an S core change (engine-costs finding 4, K4) [read: docs/yard/last-train/research/engine-costs.md R9].
- **The search sees a standing carriage only through `value`** (engine-costs finding 5).
- **Search loss on a payload row fell from 37% to 6.5%** on delve after growth in every order; 10.8% on beast's pen
  (engine-costs §4) [counted: docs/yard/last-train/research/engine-costs.md R27].
- **A card can be aimed only at a foe**, and a module hears no draw: Coupling Rod and Dining Car each need a choice or
  a small core change (engine-costs findings 7, 8, K7).
- **The checks of LN212** read a train that fills as self-starting and far stronger unless what grows is arranged
  (engine-costs §5).
- **The nearest turn is the King Below's course;** Double Shift is its Swing Through pointed back; play-or-install is
  Her Mark's play-or-spend fork (what-binds findings 3, 4; B5.16-own-turn, held by no check).
- **The ledger:** 376 rows; every-game 253 (64 made every game's, 70 new); last-train's 17, fourteen pending on the
  harness (what-binds findings 1, 2).
- **L75 is every game's now,** and LN219's track damaged for a later turn meets it (what-binds finding 9, §5 item 2).

### Copy checks
- The King Below: the course (house-18).
- Her Mark: play for energy or spend at the turn's end (house-9).
- Everybody Back In: the pen (house-29).
- Mothlight: the wick and the night ferry home (house-37).

### Frames
- none

### Questions
- Q-house-1 (LN215, LN216; T3): where in the turn the train fires.
- Q-house-2 (LN214, LN218; T3): install in the payload or as an action.
- Q-house-3 (LN217; T3, T4): who picks a carriage a card acts on.
- Q-house-4 (LN212, LN223; T3, A2): how `value` prices a standing carriage.
- Q-house-5 (LN212, LN223, LN224; T3, A3): what makes a train arranged, not self-starting.
- Q-house-6 (LN220; T2, T3): the rival train's theft, for the fight or the run.
- Q-house-7 (LN222; T6, T7): a carriage as a stage figure, a table zone, or both.
- Q-house-8 (LN210, B5.16-own-turn; T2): what the cow wants that no earlier hero wanted.
- Q-house-9 (LN220, B5.14-villain; T2): the Devil against the King Below's ruler.
- Q-house-10 (LN214, LN215, B5.16-own-turn; T3): the train's turn in one sentence, unlike the course and the spend.
- Q-house-11 (LN219, L75; T3): the track ahead as given and as a standing state.
- Q-house-12 (LN211; T2, A3): the yard's spent cattle words.
- Q-house-13 (LN213; T2): a train that does not stop, on a map with stops.

### Owner's names
- Double Shift: Her Mark's rare skill card (spend limit +2 for the turn, exhaust). Reported, not renamed (D9).
- Dead Man's Switch: Her Mark has an Act 3 foe named "Dead Man"; no card of the name.
- Coal Shovel, Steam Hammer, Salvage Crew, Runaway Boiler, Dining Car, Coupling Rod, The Hangman Express, The Company
  Town, The Devil Himself, The Last Train Out of Hell, Cow Hell: in none of the four yard games' content.

### For later stages
- T2: a want, a Devil and a run unlike the yard's four; the yard's cattle words in `belongs/house.json`.
- T3: the firing point, the install's form, the carriage pick, `value` over turns left; LN216 and LN217 built first as
  given; L75's variant beside the track example.
- T4: core asks if a draft needs them: a hook after the draw, a draw hook or count, a deck card taken in a fight, a
  carriage as a target.
- T6: no shell part draws a train; a carriage picture for every card that can be installed.
- A3: the first pool is built to LN233 and LN235 to LN238.

### Not reached
- An install payload cannot be probed: none exists. The first game's probe was not rerun (68 minutes in beast's
  account; its shape is read from that).
- Mothlight's story and look: its branch has no bible. The yard's looks were left to the look reader.
- No web: this unit reads the repository only.

### Asks filed
- none

## Problems the base already has
- The probe's `game` field holds the pack's export name (`game`), not the id; the file names carry the id.

## Done and open

**Done:** the five paths above, each checked; the probe run again on two games because the search changed after
`61ce7382b`; the owner's names checked against the yard's four games.

**Open:** research.md, the gate and the loop are the join's. The fourteen `LN*-holder` asks and `T1-refs-tool` stay
with the harness.
