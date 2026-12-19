# T2 r2 p0 draft-codex notes

- 2026-12-19: started. No notes file existed. Late notes read: LN257-LN274, LN281-LN283, LN314-LN327, LN329, LN331, LN343-LN353, LN358, LN361, LN369, LN372, LN373, LN391-LN393, LN396-LN398, LN404, LN406, LN407, LN410, LN492-LN515 (LN509-LN515 arrived after the brief was written). Lane: yard-trunk-lanes/only-skating/gameplay (branch yard/only-skating/T2), git status clean. Scratch: yard-trunk-lanes/only-skating/scratch/T2/r2/p0/draft-codex.
- Task: brief codex with the same task as this seat's brief, run it headless on the codex block's model, keep what it writes at docs/yard/only-skating/story/draft-codex.md. Judge nothing.
- Template: this seat's r1 brief (run/notes/T2-r1p0-draft-codex.md), redone for a send-back round: the owner's send-back rows (LN494, LN496-LN498, LN500-LN503) lead, r1's result is read as what is replaced, the draft is fresh.
- The story folder holds r1's five drafts and synthesis.md (committed). This round's other seats overwrite draft-1..4.md, and codex overwrites draft-codex.md (r1's stays in git).
- Model: the codex block names default and worker gpt-6.2-sol, strongest gpt-6.3-astra; the operator's pstack swap under an Opus parent maps astra to sol @xhigh. Taking gpt-6.2-sol at xhigh, as round 1 did. codex-cli 0.177.4. Smoke test (low effort, same flags) read run.json, answered OK, wrote nothing; its stderr carries a login-refresh warning that did not stop it.
- Frame: no late note gives seats frames; the send-back keeps the outline, cast, parties, world and scene order standing (journal step-back row of 2026-12-19, `stands`), so the brief has codex name its frame against that and say what it changes and why.
- Blind for round 2: codex may open only synthesis.md and its own file in the story folder (draft-1..4 are this round's other seats); round 1's results are inputs now, and it reads no run/briefs, run/notes, run/judged or run/results/T2/r2.
- Names: belongs.py check on the draft, and names.py check (read-only) on its proper names; no `search` or `taken`, since those write the research's searched.json.
- Open asks to gameplay bearing on the story are pointed to (T7-cold-words item 5, T7-home-order, T7-act-seams, T7-act3-ending, T7-story-ids). None is this stage's to close. T1-session-clock (owner) still open: no clock.
- Late notes re-read before launch: LN257-LN515 as listed above, no new row.
- Brief written to the scratch folder (codex-brief.md); run script run-codex.sh there. Launching.
- Codex started: pid 97977 at 2026-12-19T15:57:00Z, thread 01a28f05-5923-7362-9764-ff5e819f7836. The stream opens with the machine config's notices (deprecated multi_agent flag, hook-trust bypass), not from this command.
