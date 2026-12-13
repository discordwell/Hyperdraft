# T3 r4 p0 draft-codex: report

This seat ran one draft by another model family. It did not write the draft and does not judge it.

## The draft

- **Draft:** `docs/yard/beast/mechanic/draft-codex.md` (355 lines) in the gameplay lane's checkout
  (`yard-trunk-lanes/harness`, branch `yard/beast/T3`, the folder `pnpm yard stage where T3 --game beast` prints).
  It replaces round 1's draft at that path whole.
- **Simulation:** `work/sim/door.py` (Python, standard library only) and what it printed, `work/sim/output.txt`, in
  the seat's scratch folder (`pnpm yard stage scratch T3 --game beast --round r4 --part p0 --seat draft-codex`). Run
  it from the lane's root with `PYTHONDONTWRITEBYTECODE=1 python3 <scratch>/work/sim/door.py`.
- **What the draft says it is:** *one cage mouth*. The scarce thing is the chalk left in your hand when the cage
  needs shutting (line 5). Three Chalk a turn pays for cards and for the latch alike. Fright fills a bar against a
  fixed Nerve. At the line the press can **Shut** (0, 1 or 2 Chalk for Safe, Euclid, Keter), **Hold** (the thing
  skips a turn and blocks the mouth), **Duck** (free, strips every overflow, from the first fight) or **Leave open**.
  Fright past Nerve is Panic: the thing hits harder and costs more to shut. Forcing the door short of Chalk bursts it.
  Each press that cages nothing adds one to the door's **Rattle** and costs that much HP, which is the draft's price
  on waiting (lines 23 to 29). Fright is the one core count; the pot and the bars are dropped; the days move to the
  cells as a record (lines 43 to 45, 293 to 295).
- **Engine size, as the draft gives it:** M for the module and client, S for core, S for the risk module (line 100).
  Asks it names for T4 to file: `T4-mouth-forecast`, `T4-fright-credit`, `T4-door-arrival-beat`,
  `T4-final-dare-carry`.
- **The hundred days (LN7):** built first as given, with the dated comment at line 92, as a literal fixture outside
  the fight loop. The no-clock form is the default: "Day 1 • shut in" on a cage, days recorded on the cell (line 96).

## The gate, part by part

The gate is the `gate` words of the T3 row in `yard/harness/graph.ts`. Where the draft gives each part:

| Part | Where in the draft | What it says |
|---|---|---|
| The module's contract fits (DESIGN 6.1, `X4-contract.md`) | "The contract", lines 203 to 239 | The defining module `pen`, `secondWay:false`: its JSON state, hooks, payload (`open`, `duck`, `hold:<uid>`, `shut:<uid>`, `group:<uid>`, `force:<uid>`), card ops with `aimable`, `atZero:"stays"`, one `defeatEnemies(es,uids,"caged")` a press, `writes`, `check`, `value`, `progress`. A `scales` table for every card (lines 218 to 237), and what `plan.ts` holds, with promises, planted breaks and one fork for T5 (line 239). |
| Three or more growth systems (L9) | "Growth systems, archetypes and routes", lines 112 to 124 | Four: deck joins, card raises, trophies, prize reinvestment. Three routes: Big Surprise (scaler Spread the Screaming), Group Challenge (Everybody Back In), Big Reveal (The Unboxing). |
| The risk module writes none of the defining module's state (L62) | Line 216 and the promise at line 239 | `dare`, `role:"risk"`, writes `["dare","playerHp","gold"]`, reads the pen's public `shut` event, bills only at a later turn's start, and a promise fixture holds pen state equal before and after each risk call. |

## Its simulation, as it printed

- **Population:** 20 story fights (seven in Act 1, six in Act 2, seven in Act 3, with each act's Hard rooms and its
  boss, the last SCP-3125) × 6 seeds (42, 175, 194, 1000703, 1001515, 3919102971) = 120 fights for each player or arm.
  360 main games, 480 slow and early games over Regular and Hard, 1,080 scaler games: 1,920 fights in all. Every fight
  starts at 60 HP. No trophies held.
- **Players (Regular):** random won 10 of 120, greedy 81, searching 113: a margin of 32 fights (26.7 points). All 481
  opening states had more than one evaluated first action; in 229 the top two were within three value units; search
  chose a different first action from greedy in 155.
- **The safest slow line (LN180):** Regular 89 of 120, 47.15 HP lost a fight, 7.15 turns, against early finish 111,
  23.67 HP, 3.94 turns. Hard 84, 48.17 HP, 6.40 turns, against 100, 30.37 HP, 3.89 turns.
- **The soft-lock search (LN154):** every one of the 1,920 fights ended. 617 presses with a panicked thing in 432
  fights, 161 panicked presses running, 37 bursts. A synthetic Tenant at 3 past its Nerve: Duck and a burst each leave
  it at 11/11 with a legal shut. The draft says it did not replay the v0.5 run logs (Tenant, Cell Nine, Barricade).
- **Scalers read three ways** (mean fight peak / highest; wins alone / with partners / among filler):
  - *Spread the Screaming* (raw Fright): 0.60/15, 1.65/33, 0.30/6; wins 84, 95, 91.
  - *Everybody Back In* (extra cages): 0.02/1, 0.03/1, 0.02/1; wins 83, 102, 91. The draft says its filler reading
    equals its partner peak and almost its mean.
  - *The Unboxing* (Fright capacity): 0/0, 0.27/8, 0/0; wins 83, 80, 91. The draft says its partner deck loses more
    than either comparator.
  - The draft's own reading: neither Group Challenge nor Big Reveal earns an arranged route verdict here (line 281).
- This seat ran it again: output byte-identical to `output.txt`, exit 0, 13 s.

## How it ran

- `codex exec` on gpt-6.2-sol at xhigh, the default and worker of the `codex` block in pstack's `models.json`, with
  the operator's mapping of the strongest to sol at xhigh under an Opus parent. Sandbox workspace-write rooted at the
  lane, no network, the seat's scratch folder the one added root; `YARD_SEAT_SCRATCH` and `TMPDIR` set to its `work/`
  folder. A sandbox probe with no model passed first: scratch and lane writable, the trunk's run folder and home
  write-denied, the run folder readable, node runs.
- Thread `01a26c70-d42d-7c93-8030-47800b11e280`, process 76788. Started 22:47:42Z, ended on its own at 23:06:31Z
  with exit 0; the exit marker carries that pid, and the stream holds that one thread ending in one `turn.completed`.
  54 shell commands. Its config printed two warnings from the user config (multi_agent deprecated, hook trust
  bypass); this seat passed neither.
- The brief as sent is `brief.md` in the seat's scratch folder: the stage text with this round's rows applied (the
  send-back rows LN170 to LN180 and LN187, the bounds LN194, LN195, LN199, the soft-lock rows LN152 to LN156, the
  research of LN188 and the reading of LN189, the last boss of LN196 to LN198), plus two readings the rows placed at
  T3 ask of the simulation: the safest slow line (LN180) and a soft-lock search (LN154). No seat direction: the five
  draft briefs differ only in name.
- **Audit, from the stream** (`audit.py` and `audit.txt` in the scratch folder):
  - Codex wrote only its one path in the lane: a copy of its scratch draft over round 1's, then appends and edits.
    Lane status shows only `docs/yard/beast/mechanic/draft-codex.md` changed.
  - It read no sibling draft and never opened round 1's draft before replacing it. In the mechanic folder it read
    only `synthesis.md`.
  - In `run/` it read only `late-notes.md` (eight times, from the start to the last command), `run.json`,
    `asks.jsonl`, `results/T3/r3/` and `verdicts/T3.json`. In the story folder only `synthesis.md`, in the style
    folder only `packet-gloss.md`.
  - Its git use was read-only. No login, logout or `sr`. `/tmp` appears only inside its own privacy grep. No process
    left.
  - `belongs.py check` and `entries.py check` on the draft, and `titles.py check` on its 98 names, run again here:
    exit 0, no output. No absolute path, hostname or account name in the draft, the sim or its output.

## What the draft says it carried and dropped

As its section "Carried and dropped" (lines 293 to 297) gives it: carried the pen's object, Fright with its visible
threshold, panic, the cage as the only win, the held door, Duck always at hand, Hype as a fight bank, the dares with
later bills, the caged record, the Site's map and the block, and the story and the gloss style unchanged. Dropped the
bars and the pot; replaced the free half-deck hand with a scarce Chalk budget; moved the days to the cells. Its
reason: one count that does one job, and a press that spends the excess instead of the run-in that broke the next
press.

## Asks filed

None. The four asks the draft names are for T4 to file.

## Done

The brief was written and sent. The draft ran headless to its end on its own thread. Its record was audited, its sim
was run again with the same output, and its checks were run again. Nothing was judged.

## Open, worst first

1. As the draft reports: Big Reveal's partner deck won 80 of 120 against 91 among filler, and its live peak was 8
   useful Fright. The route is unproved.
2. As the draft reports: Everybody Back In reads as high among filler as with its partners (0.02/1 against 0.03/1).
   Only Big Surprise separates its partners from filler.
3. As the draft reports: the sim replays none of v0.5's recorded soft-lock runs; its Tenant is synthetic.
4. As the draft reports: native targeting, pile inspection, per-card Fright credit, the last-cage dare carry and the
   nine-flag arrival queue wait on T4; no first-time player has read the counts.
5. As the draft reports: its card and enemy numbers are drafts; the sim holds no trophies and plays the draw cards as
   plain draws.
6. Round 1's simulation folder `docs/yard/beast/mechanic/draft-codex/` still stands in the lane beside this draft. It
   is not this draft's, and this seat left it, since the brief gives no one that path.
