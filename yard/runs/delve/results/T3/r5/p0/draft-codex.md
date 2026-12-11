# T3 r5 p0: draft-codex

This is the draft by another model family, run headless with `codex exec`. This seat operated the run and judged
nothing.

## The draft

- **Draft:** `docs/yard/delve/mechanic/draft-codex.md` in the gameplay lane (`yard-trunk-lanes/gameplay`), 362
  lines. It replaces round 1's draft-codex (Held Stroke) whole.
- **Its folder:** `docs/yard/delve/mechanic/draft-codex/`:
  - `sim.mjs`: the throwaway simulation. It is plain JavaScript with no imports and runs in one process.
  - `output.txt`: what the simulation printed.
  - `probe.patch`: the measuring patch for a scratch copy of the lane's `yard/`.
  - `whole-runs.sh`: the whole-run arms.
  - `damage.py`: each route's share of the damage.

  Round 1's `sim.mjs` and `output.txt` are replaced.
- **Run the simulation again:** from the lane's root, `node docs/yard/delve/mechanic/draft-codex/sim.mjs`. This seat
  reran it. The output was byte-identical to `output.txt` and took 1.6 s.
- **The built-module measures:** the draft's section "Reproduce" gives every command. The two patched copies, the
  lab's report and cache, the run files and the logs are in this seat's scratch folder,
  `yard-trunk-lanes/delve/scratch/T3/r5/p0/draft-codex/work/` (298 MB). The lab outputs are in `out/` there.
- **Commits:** none. The integrator or the stage's end commits the draft and its folder.

## Its summary

This is Codex's last message, word for word, with its absolute links cut to lane paths:

> - **Draft and evidence** — `docs/yard/delve/mechanic/draft-codex.md` · simulation, output, and replay scripts in
>   `docs/yard/delve/mechanic/draft-codex/`
> - **Scarcity** — Room on the course is scarce because cards need touching blocks and built things keep their places
>   between Works.
> - **Engine size** — M for the defining course, S for the round-five changes, L for the future tunnel layer.
> - **Growth and routes** — Width, metal, order, persistence, and keepsakes compound. Hones feed Drive Home, the Fold
>   multiplies wall health thrown by Topple, a Sledge enables Temper, light opens targets for Dazzle, and dug ore feeds
>   Burst the Vein.
> - **Drive Home** — `5 + M × (1 + n(n+1))`, where `n` counts Hones standing entirely to its left when it fires.
> - **Simulation** — Across 20 fights and 10 seeds, random won 81/200, greedy 122/200, and searching 180/200.
>   Reversing the one-block cards changed the forecast on 498/766 searching Works. Raw late damage per Work, alone /
>   partners / random, over 80 fights per arm: Drive Home 19.26/81.73/15.51, Fold 0/268.64/28.48, Temper
>   0/136.40/41.11, Dazzle 43.63/52.05/37.18, Burst 1.90/29.00/7.35.
> - **LN71** — Across nine Hard arms on 100 confirm seeds each, prepared Mason won 19/100 without Drive Home and
>   prepared Temper won 11/100. Their routes dealt 47.3% and 70.1% of foe HP removed. The prepared Hone deck won
>   47/100. Drive Home dealt 20.6% in the bare starter, 35.2% when forged first, and 17.3% in the prepared Mason deck
>   that kept it. The built lab found three arranged routes.
> - **Late notes** — Final read covered LN1–LN71.
> - **Open** — The bare starter cleared Act 1 only 74/100 and never cleared Act 2. Reward-only Mason and Temper won
>   5/100 and 1/100. Two inherited pulses still self-start, the full filler-seed check remains due, and LN70's
>   build-stopping check is specified but unwired.

The draft's tables hold these numbers with their populations:

- the simulation: 20 named fights, 10 seeds a fight, 200 games a player;
- the lab: `pnpm discover:routes`, seed 6, 12 fights a stressed arm, one filler seed;
- the whole runs: the balance read's `drive.ts` on Hard, confirm indices 1800 to 1899, 100 runs an arm, nine arms,
  900 runs.

## How it was run

- **Model:** `gpt-6.2-sol` at reasoning effort xhigh. This is the default and worker model in the `codex` block of
  pstack's `models.json`, and the swap the operator's sheet makes for `gpt-6.2-astra` under an Opus parent.
  codex-cli 0.170.0.
- **Brief:** `brief.md` in this seat's scratch folder. It states this seat's task in full:
  - the send-back (LN44, LN70, LN71) and what it keeps (the step-back row);
  - the rows and lines;
  - the ten parts of a draft;
  - the simulation with each scaler read alone, with partners and among random cards;
  - LN71's whole-run proof on the built module;
  - the blind rule, the paths, the lock, the seeds and the targets.
- **Sandbox:** `workspace-write` rooted at the lane. The writable additions were `work/` in this seat's scratch
  folder and the worker lock's folder. There was no network. `YARD_LOCK_SLOTS=8` was set (see the ask below).
- **The run's own record:** every file is in this seat's scratch folder, and no other run writes there:
  - `codex-start.txt` and `codex-exit.txt`, each carrying the process id 52456;
  - `codex-events.jsonl`, which holds one thread, `01a2619c-ca59-7963-9b38-5674e3af4e32`;
  - `codex-stderr.log`;
  - `codex-last.md`.
- **The run:** it started at 20:19:54Z and ended on its own at 20:45:08Z. The exit file carries pid 52456 with
  exit 0, and its thread ends in `turn.completed`. It took about 25 minutes, ran 91 commands and used 15.1 M input
  tokens (14.8 M cached) and 67.3 k output tokens. Its error stream has one line: codex's tool router wrote to a
  process that had already ended. No follow-up turn was sent.
- **Audit:**
  - **Lane writes:** in the lane it wrote only the draft and its folder.
  - **Blind:** it read none of this round's drafts 1 to 4, `run/briefs/`, `run/notes/`, `run/results/T3/r5/` or
    `run/judged/`. It made no broad search over the mechanic folder.
  - **Git:** it ran read-only git commands only. It used no network tool.
  - **Seeds:** dev indices 152 to 181 and confirm indices 1600 to 1899. Both pools are disjoint from the frozen pool
    (`packages/sim/src/seeds.ts`).
  - **Leaks:** no absolute path, address or hostname is in the draft or its folder.
  - **Cleanup:** no process was left running, and no codex holder is left in the worker lock.

## The gate, part by part

No check is registered for the stage. These are the places in the draft where the session reads each part of the
gate's words in `yard/harness/graph.ts`. This seat makes no judgment on them.

| Part | Where in the draft |
|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | "The contract": `course` as the defining module, `noise` as the risk module, member by member, including `scales` |
| Three or more growth systems (L9) | "Growth systems, archetypes and routes": five systems, plus a table of five archetypes, each with its scaler and partners |
| The risk module writes none of the defining module's state (L62) | "The contract", the `noise` paragraph, with a guard test named |

## Asks filed

| Id | To | What |
|---|---|---|
| `T3-lock-sandbox` | harness | Inside a codex `workspace-write` sandbox, `sysctl` is refused. The worker lock then counts 12 slots where the machine has 8 (`slots.sim-workers`). A sandboxed draft that starts the lab or the sim would take slots the machine does not have. This run set `YARD_LOCK_SLOTS` to the lock's documented override. |

No open ask to the gameplay lane is this stage's to close. The eight that are open (T7-*) are A1's and T7's by LN38
and LN40.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| `gpt-6.2-sol` at xhigh | `gpt-6.2-astra` (the block's "strongest") | The block's default and worker. The sheet's swap under an Opus parent. Every earlier draft-codex seat. | Run the seat again with `-m gpt-6.2-astra` |
| The draft's folder holds the simulation, the patch and the scripts. The heavy outputs stay in scratch. | Keep everything in scratch and quote the numbers | The judges rank by the simulations, so they must be able to rerun them. Round 1's draft folders set the precedent. | Delete the folder before the stage end commits it |
| Codex was told to measure LN71 on a patched scratch copy of the built module, as well as in the throwaway simulation | The simulation only | LN71 is placed T3 and asks for whole runs on Hard with each route's share. Late notes outrank the brief. | Drop the "built module" section from the brief and run the seat again |
| `YARD_LOCK_SLOTS=8` in codex's environment | Run with the lock's wrong count, or keep the lab out of the sandbox | The smoke test showed 12 slots inside the sandbox and 8 outside. The override is the lock's own documented variable. | Answer `T3-lock-sandbox` and drop the variable |
| Codex was told which LN rows set earlier rounds (LN10 and LN19 for round 1, LN62 for round 4) and was left to say which bind now | Leave the rows unremarked | The brief gives no LN19-style starting points this round, and the five briefs are the same task | Send the drafts back with starting points |
| No network | Network on | The research is done (LN6). The mechanic needs no web read. | Run again with network access |

## Done

- Read the brief, worker.md, the late notes, round 4's revise report, the step-back row, the gate and round 1's
  operator notes.
- Ran a smoke test of the sandbox and found the lock's slot count wrong inside it. Filed the ask.
- Wrote codex's brief and ran it once to its own end.
- Audited its commands and its writes, reran its simulation, and checked the draft for private paths.
- Re-read the late notes before launch, after the run and before this report (LN1 to LN71, no new row).

## Open

- The draft and its folder are not committed in the gameplay lane. The integrator or the stage's end commits them.

The draft's own Open, worst first, belongs to the draft and the judges:

1. the Hard curve and how often the routes can be reached;
2. self-starting pulses and the filler-seed spread;
3. the first Work, the King and the noise spiral;
4. the map and the house.

This seat judges none of them.
