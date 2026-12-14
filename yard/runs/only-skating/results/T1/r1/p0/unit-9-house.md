# T1 r1 p0, unit-9-house: the engine, what binds, the yard's own names

Unit `house` of the architect's plan, stage T1 (research) of `only-skating`, round 1. Lane: the words lane at
`4f39e6467`. Every path is from the lane's root. No web reading, by the unit's brief.

## What was written

| Path | What it holds |
|---|---|
| `docs/yard/only-skating/research/engine-costs.md` | The engine at this head for K1 to K12 (D8 table), how many parties the game can carry (LN273), the harness's measures that will read a chain turn, forks, Q-house-1 to Q-house-8 |
| `docs/yard/only-skating/research/what-binds.md` | The eighteen only-skating rows, the every-game rows that bear on it, the rows that press, the yard's spent stories and turns (five games, last-train at its latest commit), copy checks, Q-house-9 to Q-house-14 |
| `docs/yard/only-skating/research/engine/census.ts`, `census.test.ts`, `census.json` | A tool that counts each built pack's enemy kinds by act and role, the kinds in one fight, the pool and the pose plan's pictures a kind; its test; its output at `4f39e6467` |
| `docs/yard/only-skating/research/belongs/house.json` | 50 rows: the yard's own games' names and mechanics (Her Mark, The King Below, Everybody Back In, Mothlight, The Last Train Out of Hell) |
| `docs/yard/only-skating/research/belongs/own.txt` | Shape H, exactly |

## Checks run on my paths

| Command (from the lane's root) | Exit |
|---|---|
| `python3 -B yard/tools/research/tags.py --dir docs/yard/only-skating/research docs/yard/only-skating/research/engine-costs.md docs/yard/only-skating/research/what-binds.md` | 0 |
| `python3 -B yard/tools/research/belongs.py lint --dir <scratch copy holding own.txt and house.json>` | 0 |
| `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/only-skating/research` (house.json was the only belongs file then) | 0 |
| `node --test docs/yard/only-skating/research/engine/census.test.ts` | 0 (5 pass); changing the census to count slots instead of distinct kinds fails one test |
| `pnpm yard ledger check` in `yard/` | 0 (394 rows; wrote nothing) |

The gate was not run: it needs research.md, which is the join's. Every single-word match string was tested against
`/usr/share/dict/words`; the one there is `mothlight`, which is not a dictionary word.

## Decisions

- **A census tool, not a count by hand.** `engine/census.ts` counts the packs so the join and the verifier can run it
  again. Alternative: counts written in prose. Evidence: the architect allows code in `engine/` with a test; the counts
  move as packs change. Overrule: delete `engine/census.*`; section 4 of engine-costs.md keeps its numbers as counted.
- **The parties' number is a share of `content.counts`, not a number.** No target's number is copied; the yard's packs
  (8 to 43 kinds) give the scale. Alternative: divide the target's figure. Evidence: rule 10. Overrule: none needed.
- **Last-train's rows carried over and corrected.** `keld` is a dictionary word, so King Below's cast row is read by eye;
  beast's pen row now names the cage; Room for One More is gone from beast's pack at this head, so its row is not
  carried; beast's crowd and stunt names, its dare, its video frame, Her Mark's rival meter and Crowd Control, Mothlight's
  chain and five Last Train rows are added. Alternative: copy last-train's 37 rows as they were. Evidence: the packs at
  this head (what-binds.md R8 to R12). Overrule: edit `belongs/house.json`.
- **Last-train's game read at its latest commit.** `0d41c518e` holds T1 only; its running T2 in the gameplay lane is
  uncommitted and was not read. Alternative: read the lane's working tree. Evidence: the architect's "at its latest
  commit". Overrule: a later round reads T2's result once it lands.
- **L75 read as barring a session clock and not the 720.** A spin built to a threshold is neither a countdown nor an
  announced turn; beast's promise 25 is stricter and binds beast alone. Alternative: read the 720 as a count reaching a
  number, as beast's promise does. Evidence: L75's ruling (rows.json). Overrule: the owner at stop 1, or a ruling on L75.
- **Ask filed for the boss measure and gold.** LN259's party wants loot, and a foe turn that takes gold reads as doing
  nothing under `content.boss-threatens`. Alternative: leave it to T3 or A4. Evidence: `boss.ts` header. Overrule: decline
  `T1-threat-loot`.

## Hand-off to the join

### Findings

- **The engine carries a skating turn with no large core change** (engine-costs.md finding 1, section 3): a chain, a
  bail, a spin count, a debt across fights, a waiver read by a feat, gold taken, a bite, a grab and a pursuit fit the
  contract. Core S changes only for a card or a relic taken for the run and a session goal a module fills [inferred].
- **A chain counted on cards played is Mothlight's chain and is pool-fed** (engine-costs.md findings 2 and 3;
  what-binds.md finding 5): core's `playedThisTurn` feeds five Mothlight cards and a relic, a starter card among them;
  `bold.spike-proved` fails a scaler any hand carries [read; inferred].
- **Beast's dare is the precedent and the copy risk for LN262 to LN264** (engine-costs.md finding 4, K4, K5;
  what-binds.md finding 4): a risk module keeps debts in the run, bills next turn or next fight, and judges by reading
  the defining module's state, which the engine allows [read].
- **L62 shapes Chaos's cost, and the engine holds it only in the risk module** (engine-costs.md finding 5) [inferred].
- **The King Below's King is near LN261's collector**: "his sky back, with nothing built on it", "You're building on my
  roof" (what-binds.md finding 3) [read].
- **Beast's video frame owns the crowd, its hype and its stunts** (what-binds.md finding 6) [read].
- **A fight has no escape outcome; a module may take every foe off as fled** (engine-costs.md finding 7, K10); a gap
  the foes close cannot be `progress`, and damage measures cannot read escape [read; inferred].
- **The boss measure does not read gold taken** (engine-costs.md finding 8) [read].
- **Parties**: the yard's packs hold 8 to 43 enemy kinds; 4 or 5 pictures a kind, one more a boss; an act shows four or
  five parties met twice; six to twelve a run (engine-costs.md section 4) [counted; inferred].
- **A chain cashed on a landing card is the search's blind spot** unless `value` prices the open chain
  (engine-costs.md finding 11) [inferred].
- **The ledger's every-game rows are unchanged since last-train's account; only-skating has 18 rows, 16 waiting on
  harness checks, LN274 held by the session alone** (what-binds.md findings 1, 2) [counted].

### Copy checks

- Mothlight: its chain of cards played (house-38).
- Everybody Back In: the dare, a bet met voids a forfeit; the video and crowd (house-40, house-39).
- The King Below: the King who wants his roof clear (house-13).
- Her Mark: Drunk, and the runner's rival meter (house-10, house-41).
- The Last Train Out of Hell: the robbed Devil who hunts; carriages that fire by themselves (house-48, house-49).

### Frames

none

### Questions

- Q-house-1 (LN258, B5.24-routes; T3): what the chain counts.
- Q-house-2 (LN258; T3, A2): when the chain is cashed, and how `value` prices an open chain.
- Q-house-3 (LN258; T3): when a bail can happen.
- Q-house-4 (LN262, L62; T3): whose module holds Chaos's debt, and what it is paid in.
- Q-house-5 (LN262, LN263, B5.16-own-turn; T3): how the bargain differs from beast's dare.
- Q-house-6 (LN259, LN260, LN261; T3, A4): what each party takes on its turns, as a threat.
- Q-house-7 (LN273; T2, A3, T6): how many parties a run shows, in how many acts.
- Q-house-8 (LN259, LN260, LN261; T3): whether a fight ends by escape, and how escape is measured.
- Q-house-9 (LN261, LN270, B5.16-own-turn; T2): how the collector differs from the King Below's King.
- Q-house-10 (LN258, B5.16-own-turn; T3): the turn in one sentence against Mothlight's and the King Below's.
- Q-house-11 (LN262, LN263; T3): how the dark power differs from the dare and Drunk.
- Q-house-12 (LN258, L75; T2, T3): a session's clock or goals only.
- Q-house-13 (LN258, B5.16-own-turn; T2): the skater's want, with escape spent.
- Q-house-14 (LN258, B5.26-send-up; T2, A3): which spent crowd and stunt words are taken again.

### Kept words

none

### Saved lists

none

### For later stages

- T2: a collector unlike the King Below's King; dark gods who sell and do not hunt; no video host; the number of parties
  against section 4.
- T3: the chain counts something arranged, not cards played; the dark gods in a risk module with a `hub` offer and a
  waiver read from the defining module; pursuers whose turns threaten.
- T4: core asks only if a card or relic is taken for the run, or a session goal is filled by a module.
- T6: four or five pictures a kind, none reused, times the parties T2 picks.
- A3: the pool to LN233 and LN235 to LN238; the crowd and stunt names in `belongs/house.json`.

### Not reached

- The search probe: not run again, since the search has not changed (D11).
- Mothlight's client and story: read only through its manifest, module and cards on its branch.
- Last-train's T2: running and uncommitted in its lane; only its latest commit was read.

### Asks filed

- T1-threat-loot

## Done and open

**Done:** the unit's five paths, written and checked as above; one ask filed; notes kept at
`run/notes/T1-r1p0-unit-9-house.md`.

**Open:**

- research.md, the folder's test and the gate are the join's.
- `T1-threat-loot` waits on the harness.
