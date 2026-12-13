# T3 r1 p0 draft-codex: report

This seat ran one draft by another model family, headless with `codex exec`. It did not write the draft and does not
judge it.

## The draft

- **Draft:** `docs/yard/last-train/mechanic/draft-codex.md` (448 lines) in the gameplay lane's checkout (the folder
  `pnpm yard stage where T3 --game last-train` prints). Uncommitted: the integrator or the stage's end commits it.
- **Simulation:** `work/sim/train.js` (plain JavaScript, no imports, one process) and what it printed,
  `work/sim/output.txt`, in the seat's scratch folder (`pnpm yard stage scratch T3 --game last-train --round r1 --part
  p0 --seat draft-codex`). Two earlier trial outputs sit beside them, kept by Codex as instrument runs. Run it again
  from the lane's root with `node <scratch>/work/sim/train.js`.
- **What the draft says it is.** The scarce thing is a free carriage on the right side of the hand seam, paid for with
  energy that could answer the danger ahead (line 5). The turn: the two head cars fire into Daisy's open hand, she plays
  or installs cards mid-turn into any free place, then the rear cars fire on what she leaves before the foes act (line
  7, section 2). Installing costs energy and a place; the card leaves the draw until the next fight. A cab Whistle (Ram,
  Clear, Call Up) is always at hand. Carriages: four in Act 1, five in Act 2, six in Act 3. Core counts are carriage
  order and Heat (section 8); the risk resource is the boiler bill, armed by Runaway Boiler and paid at the next turn's
  start. Bearing Wear is its price on waiting behind Block (section 6). Nothing about a foe is hidden (section 12).
- **The owner's examples (LN216, LN217):** all eight built as given, each with a `2026-12-13 LN216` or `LN217` dated
  row (lines 32 to 41). The change list (line 43) says no number moved; it adds interaction rules (one replay per
  source a turn, swaps kept within a section) and a breakaway mount for Dead Man's Switch, with its evidence in section
  18.
- **Engine size, as the draft gives it** (section 9, line 137): defining module M, risk module S, client M; core two M
  surfaces and small S hooks. Asks it names for T4 to file: `T4-install-action`, `T4-after-draw`, `T4-rear-reserve`,
  `T4-draw-completed`, `T4-carriage-aim`, `T4-pickup-reward`, `T4-after-enemy-phase`, `T4-mark-spacing`,
  `T4-offer-sale`.

## The gate, part by part

The gate is the `gate` words of the T3 row in `yard/harness/graph.ts`. Where the draft gives each part; whether it
holds is the session's judgment.

| Part | Where in the draft | What it says |
|---|---|---|
| The module's contract fits (DESIGN 6.1, `X4-contract.md`) | Section 16, lines 260 to 275; section 9, line 137 | Defining module `train` and risk module `boilerBill` side by side: role, `writes`, `secondWay: false`, `init` and state, hooks and ops, `endTurn` (empty payload, install as a mid-turn action), observe, `check`, `value`; a `scales` reading for every scaling card (line 273); what `plan.ts` holds: modules, archetype tags `boiler`, `brands`, `freight`, statuses, growth systems, promises and two forks for T5 (line 275). |
| Three or more growth systems (L9) | Section 11, lines 169 to 184 | Four: drafted jobs and circulation; throughput and position; tiers, fuel and valve; herd and selection. Three routes: Boiler (scaler Boil Pasture), Brands (Crosscut), Freight (Bill of Lading). |
| The risk module writes none of the defining module's state (L62) | Section 16, lines 264 to 266; section 3, line 43 | `boilerBill` writes only `boilerBill` and player HP, hears the defining module's `turnEnd` events, records debt only there, and bills at the next `turnStart`. |

The stage text's other parts: the scarce thing (line 5); the turn (line 7 and section 2, line 9); the foes on the
train (section 4, line 62); the balance (section 5, line 78); no safe place to wait (section 6, line 88); no soft lock
(section 7, line 92); the counts, each with what raises and spends it, its sentence and its decision, the pool size
(100) and the share floors (section 8, line 104); the example fight, Steer Clear (section 10, line 160); the copy
checks (section 13, line 190); hidden intent (section 12, line 186); the built things and what is made, the herd, the
back car and the Offer (section 14, line 236); the run layer and the chart (section 15, line 244); the research's T3
questions by id (section 17, line 277); the simulation (section 18, line 329); names (section 19, line 391).

## Its simulation, as it printed

- **Population:** 21 fights (seven an act: plain fights of each trouble mark, Hard fights, and the Hangman Express,
  the Company Town and the Devil Himself) × 4 seeds (71, 229, 607, 1021) = 84 games per player, 252 in all. Decks are
  seeded snapshots of a route at each act's point; fight HP resets to 80. The draft says the beam reads the sim's
  sampled deck order when an action draws, which can overstate its lead (line 343).
- **Players:** random won 27 of 84, greedy 64, searching 78 (mean HP lost 71.27, 50.87, 42.10). Search won 14 paired
  games greedy lost; greedy won none search lost. Fights with a scaler hit of at least 30: 14, 19, 36.
- **Scalers read three ways** (peak HP dealt by the scaler in one turn on a fixture; alone / with partners mean /
  among filler mean and max):
  - Boiler, Boil Pasture: 0 / 69.00 / 8.50 and 60.
  - Brands, Crosscut: 0 / 82.00 / 1.33 and 8.
  - Freight, Bill of Lading: 0 / 12.00 / 0.25 and 6.
  - The draft's own reading: one Heat filler hand reached a partner trial's height; Freight is the weakest route and
    unproved (lines 355 to 363).
- **LN280's four numbers, on the searching player:**
  1. Payback turn per example card (paid of pairs, median turn): Coal Shovel 68/84, 3; Steam Hammer 79/84, 2; Salvage
     Crew 62/84, 2; Double Shift 67/84, 2; Dead Man's Switch 4/84, 1; Runaway Boiler 67/84, 2; Dining Car 68/84, 2;
     Coupling Rod 56/56 eligible pairs, 1. In ordinary play no install of Shift, Switch, Dining or Rod was chosen.
  2. A train that wins with no more hand actions: Act 1 1/28, Act 2 4/28, Act 3 3/28; 8/84 in all.
  3. After that state, the best play differed from playing nothing on 10 of 11 turns.
  4. Full against half train, planted: 27.06 against 41.08 HP lost, 82 against 74 wins. Ordinary play: 42.10 against
     42.77 HP; only three games filled the train.
- **Overload on purpose:** Heat doubled 21 times over 16 of 395 turns in 13 of 84 games; 13 HP of later bills paid.
  In those 13 pairs, allowing Boiler won 11 against 9, at 45.46 against 56.92 HP.
- **Safest slow line (LN180):** slow 26/84 wins, 77.56 HP lost, 8.80 turns; fast 77/84, 44.32 HP, 4.23 turns.
- **Soft-lock search (LN154):** track re-laid with too little Heat in 22 games, every slot gone in 4, every surviving
  place boarded in 1; all ended and were won. Of 20 planted stress games all ended: full roof, stolen train and broken
  rail won 4/4 each; an active brake with every roof barred, and an empty deck, lost 4/4 each. No normal game reached
  the sim's watchdog.
- This seat ran it again from the lane's root: output byte-identical to `output.txt`, exit 0, 2.4 s.

## How it ran

- `codex exec` (Codex CLI 0.177.1) on `gpt-6.2-sol` at reasoning effort `xhigh`, the `worker` and `default` of the
  `codex` block in pstack's `models.json` on `main`. Sandbox `workspace-write` rooted at the lane, no network; the
  seat's scratch folder the one added root; `YARD_SEAT_SCRATCH` and `TMPDIR` set to its `work/` folder.
- One thread, `01a26f92-abe5-7e62-870e-628f390ca516`, process 69340. Started 13:23:32Z, ended on its own at 13:41:45Z
  with exit 0; the exit marker carries that pid, and the stream holds that one thread, ending in one `turn.completed`.
  37 shell commands; 4.47 M input tokens (4.31 M cached), 49.3 k output. No follow-up turn was sent. Its config printed
  two warnings from the user's Codex config (multi_agent deprecated, hook trust bypass); this seat passed neither.
- The brief as sent is `brief.md` in the seat's scratch folder: the stage text with this round's rows applied (LN212
  to LN224, LN277, and LN280's four numbers, which arrived after this seat's brief was generated), the 45 research
  questions for T3 by id, the blind rules, and the one path to write. No seat direction: no late note gives seats
  different starting points.
- **Audit, from the stream** (`audit.py` and `audit.txt` in the scratch folder):
  - Codex wrote only its one path in the lane (by shell, then appends and edits). Lane status and a search for files
    changed since the launch show only `docs/yard/last-train/mechanic/draft-codex.md`.
  - Blind kept: no command opened or listed another draft; in the mechanic folder it named only its own file. In
    `run/` it read only `late-notes.md` (at the start, mid-way and before finishing), `run.json`, `asks.jsonl` and the
    T2 referee's finding 8. In the story folder only `synthesis.md`; in the style folder only `packet-night-line.md`.
  - Git use was read-only (`git status` on named paths). No login, logout or `sr`. `/tmp` appears only inside its own
    privacy grep. No process left.
  - `belongs.py check` on the draft, run again here: exit 0, no output. No absolute path, hostname or account name in
    the draft, the sim or its output.

## Late notes

Read at the start, at each append to the notes and before finishing: 23 rows, LN209 to LN225 and LN275 to LN280,
unchanged through the run. The draft lists each row's disposition in its "Done" table (line 418).

## Asks filed

None. The asks the draft names are for T4 to file.

## Done

The brief was written and sent. The draft ran headless to its end on its own thread. Its record was audited, its sim
run again with the same output, and its names check run again. Nothing was judged.

## Open, worst first

1. As the draft reports: Freight's route is unproved (12 mean, one partner trial at 0), and the search player's lead
   includes reading the sim's sampled draw order.
2. As the draft reports: Dead Man's Switch pays back in 4 of 84 plants and no ordinary play installs it; a full train
   occurs in only three ordinary games, too few to settle the width.
3. As the draft reports: one Heat filler hand reached a partner trial's height (60).
4. As the draft reports: T4's hooks (mid-turn install, carriage targeting, draw and reserve hooks, enemy-phase
   accounting, map reward and spacing) and the public forecast are unbuilt; the sim's roster and starter are not a pack.
5. The draft and its simulation are uncommitted until the integrator or the stage's end commits them; the simulation
   stays in the seat's scratch folder.
