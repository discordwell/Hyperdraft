# T1 r1 p0, unit-8-house: what binds beast, and what the engine carries

Stage T1 (research) of `beast`, round 1, shape `build`, unit `house` of the architect's plan. Lane: words, at
`yard-trunk-lanes/words`, head `61ce7382b`. No web.

## What was done

All paths are under `docs/yard/beast/research/` in the lane.

| Path | What it holds |
|---|---|
| `engine-costs.md` | The engine at the lane's head against delve's account at `90876505`: the delta (section 2), the eight candidate kinds of caging costed S, M or L with what the screen draws today (section 3), the probe (section 4), forks, not reached, 31 references. |
| `what-binds.md` | Every-game rows (delve's 116 unchanged, three added), beast's own rows LN6 to LN11 with LN12 and BRIEF 5.26, the Four Dollars rows beast presses on, the yard's spent stories and turns as copy checks, the house SCP card game, contradictions and forks, 25 references. |
| `belongs/house.json` | 38 rows to shape B: Her Mark's names and mechanics (1 to 11), The Buried Sun's (12 to 22), the house SCP game's invented names and mechanics (23 to 38), each with "reuse is a choice the owner makes, never a default". |
| `engine/probe-search-delve.json`, `probe-search-beast.json`, `probe-search-four-dollars.json` | Delve's search probe, run unchanged from `yard/` with one worker slot, dev seeds 0 to 9, Hard, `--wide 50`, on delve (as the contract asks), on beast's scaffold pack, and on the first game for a like-for-like with delve's earlier measure. |

Checks run on my paths:

- `python3 tools/tags.py engine-costs.md what-binds.md`: exit 0, nothing listed.
- `python3 tools/belongs.py lint`: exit 0, 38 rows read when mine was the only file; again at the end, exit 0 across
  7 files and 262 rows, so no match string of mine is shared with another reader's owner.
- `pnpm yard ledger check`: ok, 211 rows; `git status` showed nothing written by it.
- `node --test ../docs/yard/delve/research/engine/probe-search.test.ts` from `yard/`: 16 of 16 pass at this head, so
  the probe still runs and was not copied.
- No code was written, so `engine/` holds output only and no test was owed.

## The gate, part by part

The T1 gate in `graph.ts`: every claim tagged read, counted, inferred or judged; 40 references with no stops.

- **Every claim tagged.** Both reader files pass `tags.py` with nothing listed: no untagged block, no unresolved
  citation, no address.
- **40 references.** Not this unit's part (`look`'s).

## Headlines

1. The mechanic contract (X4 through HH) is built, so beast's caging is a module, not a core change. A fight still ends
   only when its room is clear; a module cannot win one (`won` was left out). Rule 58's flee already takes an enemy
   off without a kill, so "a cage off the board" plus the cleared room is all S.
2. Keeping caged things on the board until the room is held costs M: a `won` member, the forecast, the enemy turn and
   the client's ending.
3. A caged thing can become a named relic today (`giveRelic`), not a named card (card grants are by tier).
4. A breach between fights has no day hook: S if it lands at the next fight's first turn, M as a day hook or its own
   lead.
5. The probe: on delve's row payload, beam 50 beat T2's beam 10 in 116 of 313 searches (37%; 55% of elite fights),
   median gap 12 HP. On the first game's card tree at this head, 7.5% (8.8% in delve's account); on the scaffold's,
   never (0 of 287). A board of cage slots filled by the payload is both delve's turn and the search's weak point. The
   first game's run took 68 minutes at a load near 20.
6. LN7's hundred days meets L75's no-clock default; DESIGN 1.5 names this exact conflict and asks for both variants.
   The first game already shows a countdown ("Interest due in 3").
7. The cage is spent twice as a villain's prison (Her Mark's Ledger Cage; delve's The Cage and Cage-Tenders). Beast's
   hero cages.
8. The house SCP game is a Netrunner-shaped duel with public advancement tokens, classes as stat lines and a Total
   Breach clock; beast must not be it renamed.

## Decisions

- **Ran the probe on two more games than asked.** The contract asked for delve. I also ran it on beast's scaffold and
  on the first game. Alternative: delve only. Evidence: delve's tree reads 0 plays, so its numbers need a plain-tree
  baseline at the same head to mean anything. Overrule: delete the two extra JSON files and section 4's rows.
- **Filed `T1-census-holders`.** LN6, LN9, LN10 wait on T1 for censuses no T1 unit writes. Alternative: leave it to the
  join. Evidence: the ledger's holders and the architect's split. Overrule: mark the ask declined.
- **Left the account-named deck off the belongs list.** One house SCP deck is named with a person's handle. The Public
  rule bars account names in what I write. Alternative: list it. Overrule: the owner adds it.
- **No match strings for common-word names** (Her Mark, Four Dollars, Wren, Hester, Tansy, Maren, the Fell, the Salt,
  the Ragman, the four classic statuses). Alternative: match them and accept false hits. Evidence: the contract's "a
  match string must hit only its row's thing". Overrule: add the strings to `belongs/house.json`.

## Hand-off to the join

### Findings

- **A cage can end a fight today**: taking a caged enemy off the board through rule 58's path and letting the cleared
  room end the fight needs no new core beyond a verb and a third `how` (S) [read: engine R8, R9, R10; inferred: engine
  R2].
- **Caged things that stay on the board cost M**: the contract has no `won` [read: engine R2].
- **The search loses lines on a payload board**: beam 10 worse than beam 50 in 37% of delve's searches, 7.5% on the
  first game's card tree, 0% on the scaffold [counted: engine R31].
- **Hundred days against no clock**: both variants, logged, owner picks at stop 1 [read: binds R6; read: binds R21].
- **The cage motif is spent as a villain's prison twice** [read: binds R11, R14, R16].
- **Three beast rows wait on T1 for checks no T1 unit writes** [read: binds R4, R22].

### Frames

- none

### For later stages

- T2: the run layer is still the lead board; a containment wing, a breach fight or a hundred-day calendar sits on it
  unless the run layer changes (L); `daysPerAct` is content [read: engine R20, R25].
- T3: each draft says how a fight ends (cage off the board, or a `won` member) and differs in its one-sentence turn
  from both earlier games; build LN7 first with L75's variant beside it [read: binds R4, R6].
- T4: core asks (a cage verb, a named card grant, `won`, `cardPlayed`) go to the harness as asks [read: engine R2].
- T6: the house SCP art direction is one input, not a reference picture [read: binds R20].
- W1: none.

### Forks

- How a fight ends: off the board or on it; settled by T3's worked encounter in each and section 3's costs.
- The hundred days: a count to a known break, a count up, or the run's calendar; settled by both variants and the owner
  at stop 1.
- Where a breach happens: the next fight, a board day, or its own fight; settled by T2's world, then T3.
- A board of cages: slots filled by the payload, or a cage per enemy; settled by the copy check against delve's course
  and the probe's wide measure on T4's pack.
- Who the villain is: the Foundation's head, another loose thing, or a rival who cages for the camera; settled by T2's
  judges and the owner.

### Disagreements

- none

### Not reached

- Delve's client: not on this lane, so how it draws its course was not read (the page: the lane's tree; no API or
  browser applies).
- The owner ledger's Markdown was not re-read row by row; `rows.json` and `ledger check` were.
- The house SCP game's AI and frontend were not read.

### Asks filed

- T1-census-holders

## What is open

- The probe records the pack's export name in its `game` field (`game` for delve and beast), not the manifest's id.
  The probe is delve's file, so this is a problem the base already has; this unit names its outputs by id.
- BRIEF 5.26 is on main (`5cb440f44`) and not yet on the lane, so later stages read it there until a merge.
- Ledger ids LN6 to LN10 name beast's rows and also delve's late notes; a citation must name its run.
