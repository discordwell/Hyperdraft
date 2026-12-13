# T3 r4 p0 draft-codex notes

- 2026-12-12: started. Lane folder: yard-trunk-lanes/harness (branch yard/beast/T3). Scratch: yard-trunk-lanes/beast/scratch/T3/r4/p0/draft-codex.
- Late notes read at start: 86 rows (LN6-LN44, LN115, LN116, LN119, LN124-LN127, LN151-LN156, LN160, LN161, LN163, LN165, LN169-LN189, LN192-LN200).
- No open ask to gameplay that this stage must close (16 open to gameplay, all for A1/A4/later or unassigned).
- Seat direction: none (draft-1..4 briefs differ from mine only in name and the operating paragraph). Codex gets the same task.
- Lane holds the trunk's research round 3 (section 10, five readers), the share count, story round 5. Lane clean at e5ba11871 at start; mechanic folder holds round 1's drafts (old).
- Model: codex block of pstack models.json on main: default/worker gpt-6.2-sol, strongest gpt-6.2-astra; under an Opus parent astra maps to sol @xhigh. Using gpt-6.2-sol at xhigh, as r1. codex-cli 0.177.1, node v25.8.1.
- Paths (decision): draft at lane docs/yard/beast/mechanic/draft-codex.md (replaces r1's). Sim and all codex scratch in seat scratch work/ (sim in work/sim/), per this round's scratch rule; r1's lane folder draft-codex/ left as is (not codex's to touch).
- Sandbox probe (codex sandbox -P :workspace, writable root = seat scratch, cwd lane): scratch writable, lane writable, trunk run folder and home write-denied, run folder readable, node runs.
- Brief written: seat scratch brief.md (round 1's brief updated with rows LN170-LN200, research section 10, share count, LN154/LN180 sim readings, carried/dropped).
- 2026-12-12T22:47:42Z Codex run started: thread 01a26c70-d42d-7c93-8030-47800b11e280, pid 76788 (gpt-6.2-sol, xhigh, workspace-write rooted at the lane, seat scratch added, no network). Config warnings (multi_agent deprecated, hook trust bypass) come from the user config, not passed here. Late notes re-read before launch: 86 rows, none new.
- 2026-12-12T23:06:31Z Codex ended on its own: exit 0 in codex-exit.txt with pid 76788; one thread in the stream, one turn.completed (4.56 M input, 4.39 M cached, 53.2 k output). 54 shell commands, about 19 min.
- Draft: lane docs/yard/beast/mechanic/draft-codex.md, 355 lines, "one cage mouth" (Chalk shared by cards and the latch; Fright the one core count; Rattle on an empty press; Hold/Duck/Burst/Shut; pot and bars dropped; days moved to cells). Sim: seat scratch work/sim/door.py + output.txt.
- Audit (audit.py -> audit.txt): wrote only its one path (cp of its scratch draft over round 1's, then appends and edits); read no sibling draft; never read round 1's draft-codex.md; in run/ read only late-notes (8 times, start to end), run.json, asks.jsonl, results/T3/r3, verdicts/T3.json; story only synthesis, style only packet-gloss; git read-only; no login/logout/sr; /tmp only inside a privacy grep; no process left.
- Seat checks: sim rerun byte-identical (13 s, exit 0); belongs, entries, titles (98 names) exit 0, no output; no absolute path, hostname or account name in draft, sim or output. Lane status: only draft-codex.md modified.
- Late notes re-read before the report: 86 rows, none new.
- 23:09Z Report written: run/results/T3/r4/p0/draft-codex.md. Late notes re-read: 86 rows, none new since LN200. No ask filed. Done.
