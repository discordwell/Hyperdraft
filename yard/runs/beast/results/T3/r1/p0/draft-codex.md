# T3 r1 p0 draft-codex: report

The seat ran one draft by another model family. It did not write the draft and does not judge it.

## The draft

- **Draft:** `docs/yard/beast/mechanic/draft-codex.md` (256 lines) in the gameplay lane's checkout
  (`yard-trunk-lanes/harness`, branch `yard/beast/T3`, the folder `pnpm yard stage where T3 --game beast` prints).
- **Simulation:** `docs/yard/beast/mechanic/draft-codex/sim.mjs` (416 lines) and the output it printed,
  `sim-output.txt`. Run it from the lane's root with `node docs/yard/beast/mechanic/draft-codex/sim.mjs`.
- **As the draft names it:** *One Cage Mouth*. The scarce thing is two cues a turn, shared between leading a
  contestant, bracing the cage and protecting the Beast. The turn is to pick one approach (Left, Middle or Right) for
  the cage's mouth, assign up to two cues as a set, and press End turn to cage whoever crosses into the mouth before
  the rest act. The Beast deals no damage. A fight is won when every contestant is caged. A class (Safe, Euclid, Keter)
  sets what a crossing needs to hold.
- **Engine size, as the draft gives it:** S for core combat, M for the combat rules and views together, and L for the
  Site-plan dependency that ask `T2-site-plan` already holds.
- **The hundred days (LN7):** built first as given, with the dated comment at line 29, as a cell replay where each
  completed day adds one to the count. The no-clock variant (L75) is beside it and is the draft's default (line 33).

## The gate, part by part

The gate is the `gate` words of the T3 row in `yard/harness/graph.ts`. Where the draft gives each part:

| Part | Where in the draft | What it says |
|---|---|---|
| The module's contract fits (DESIGN 6.1, `X4-contract.md`) | "The contract", lines 144-190 | A table of the X4 members for the defining module `crossing` and the risk module `overtime`. It gives state, `writes`, hooks, the end-turn payload (`middle;b;17@3;24`), `observe`/`forecast`, `run`, `value` and `secondWay: false`. It has a `scales` census for every card and what `plan.ts` would hold. |
| Three or more growth systems (L9) | "Growth systems, archetypes and routes", lines 58-78 | Deck and better faces; prepared contestants (the Waiting, Tempted and Distracted marks); trophies and borrowed cues. There are two routes, `queue` (scaler *Everyone Gets a Room*) and `prize` (scaler *Keep the Prize*). |
| The risk module writes none of the defining module's state (L62) | The contract table, lines 150-158 | `overtime` writes `["overtime", "hp"]`. It hears the defining module's `borrowed` event and bills HP at the next turn start. A tier-0 promise holds the defining JSON byte-equal across the risk hook. |

## Its simulation, as it printed

- **Population:** 21 fights (seven in Act 1, eight in Act 2, six in Act 3; each act has ordinary fights, two Hard
  fights and its boss) × 6 seeds = 126 games for each player, 378 in all. The base seeds 12, 29, 47, 68, 93 and 117 are printed. The three scaler readings add 756 games
  under the searching player.
- **Players:** random won 35 of 126; greedy 96; searching 126. Search won 30 pairings that greedy lost and lost none,
  a margin of 23.81 points. A mouth choice changed the outcome in 161 of 385 random turns, 243 of 518 greedy turns and
  303 of 319 search turns. Games with a spike: 1, 6 and 6.
- **Scalers read three ways** (mean peak / max, alone, with partners, among filler):
  - *Everyone Gets a Room:* 0.00/0, 0.17/3, 0.04/2.
  - *Keep the Prize:* 0.00/0, 0.00/0, 0.02/2. Its partner arm never fired. A scripted hand outside the population gave
    50 bonus Block.
- This seat ran it again. The output is byte-identical to `sim-output.txt`, and the run took 0.43 s.

## How it ran

- `codex exec` on gpt-6.2-sol at xhigh, the default and worker of the `codex` block in pstack's `models.json`. The
  sandbox was workspace-write rooted at the lane, with no network. The seat's scratch folder was the one added
  writable root. `YARD_SEAT_SCRATCH` and `TMPDIR` were set to its `work/` folder. A sandbox probe (`codex sandbox`, no
  model) passed before launch: scratch writable, the trunk's run folder and the home folder denied, and node runs.
- Thread `01a260d0-f99d-71c2-afdd-1d7bd1be8d71`, process 77815. It started at 16:37:17Z and ended on its own at
  16:52:56Z with exit 0. The exit marker carries that pid. The stream holds that one thread, and it ends in one
  `turn.completed`. The run used one turn and 37 shell commands.
- The brief as sent is in `run/notes/T3-r1p0-draft-codex.md`. It is the stage text with this stage's rows applied:
  LN7, LN12 and LN13 bind, LN14's `scales` is asked for, LN15 to LN28 are rows not to contradict, and the gate is read
  from `graph.ts`. It gave codex no seat direction, since none of the five draft briefs gives one.
- **Audit, from the stream:**
  - Codex wrote only its two paths. With `docs/yard/beast/mechanic` excluded, the lane's status shows no other change.
  - It read no sibling draft. Every command that named `docs/yard/beast/mechanic` named its own paths or an exclusion
    pathspec.
  - In `run/` it read only `late-notes.md`, five times: at the start, mid-run, and before it finished.
  - Its git use was read-only. It ran no login, logout or `sr`, wrote nothing to `/tmp`, and left no process running.
  - The draft, the sim and its output hold no absolute path, hostname or account name.
  - `belongs.py check` and `entries.py check` on all three files, run again here: exit 0, no output.
- This seat's scratch files are in the seat's folder from `pnpm yard stage scratch T3 --game beast --round r1 --part
  p0 --seat draft-codex`: the brief, the launcher, the probe, the audit script and its output, the event stream,
  stderr, the start and exit markers, the last message, the rerun's output, and codex's own `work/` folder.

## Asks filed

None. The draft names asks for T4 to file: `T4-caged-defeat` (a `caged` defeat in core), `T4-gate-queue` (a gate wave
that loses no flagged Hard room), `T4-removal-eligibility` (the shop refuses the last direction cue), and a nonlethal
reading for the route measure. It also leans on the open `T2-site-plan` and `T6-cage-stays`.

## Done

The brief was written and sent. The draft ran headless to its end. Its record was audited, its sim was run again with
the same output, and its files were kept where it wrote them. Nothing was judged.

## Open, worst first

1. As the draft reports: the `prize` route's partner arm never fired (0 of 126), so only one route shows a spike, and
   that one is sparse (14 of 126 with partners, 4 of 126 among filler).
2. As the draft reports: the route measure (`pnpm discover:routes`) reads enemy damage, and this mechanic deals none.
   Its routes cannot be read by the bold bands until a nonlethal reading lands. The draft leaves that ask to T4.
3. As the draft reports: the searching player won every fight, so the probe's fights are too light to separate it from
   a ceiling.
4. As the draft reports: the caged defeat, the Site plan and the shop's removal rule wait on core work (T4's asks
   above, `T2-site-plan`).
5. As the draft reports: the day variant is the owner's at the theme stop, and the credits and the share-alike notice
   wait on `T1-credits` and `T1-notice`.
