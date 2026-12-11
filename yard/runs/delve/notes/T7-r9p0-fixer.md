# T7 r9 p0 fixer: notes

- 2026-12-11 start. Lane /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/words, branch yard/delve/T7, head 3bf9d80f3, clean.
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T7/r9/p0/fixer
- Late notes read at start: LN1..LN114 (LN82, LN83, LN91 out of order; all present).
- Inputs read: verifier.md, integrator.md. Verifier findings 1-7 are the work list.
- Finding 2 (tooltip on everything): probe of every scripted frame found one control of delve's pages with no tooltip, the ending's "Back to the title". Fixed in views.tsx Ending (useTip). New test client/test/tips.test.tsx (every control on every frame, every size, anchors a tooltip; the shell's title and new-run pages are left to the harness: ask T7-tip-every-control to file).
- Finding 6 (Work's word): rendered.test.tsx "shows Work's plain word on its control, never a picture in its place".
- Finding 3 (two Tempers): engine.test.tsx "with two Tempers beside the course, counts one" (holds [true,false]); it.fails waiting test for beside+set (waits on T7-temper-counts), checked to fail at its own assertion.
- Breaks: scratch mutate.py, 4 of 4 caught for the right reason (mutate.log).
- Late notes re-read: LN1..LN114, no new row.
- Client suite: 11 files, 347 pass, 1 expected fail (the waiting Temper test), 210 s (scratch suite.log). tsc client and test clean. Filed ask T7-tip-every-control (harness). Waiting on the browser slot (another game's gfx) before pnpm gfx.
- pnpm gfx --game delve green in 246 s (59 frames, 71 pictures, 0 failing; scratch gfx.log). Next gfx:input.
- pnpm gfx:input: 36 pass, 1 fail (play.spec 'a figure flashes when hit' at LIGHT, ask T7-flash-turn), 12 skipped after it; same as the integrator. scratch gfx-input.log. Next: gate.
- Gate (--record --runs scratch/runs) at 3bf9d80f3+dirty, client build f29fbf7fc59e: every gate passes but screen.harder-way (run-elite, The Ice Cave, 5 sizes, content: T7-elite-pay). art.screens band pass 40 (screens remade by the gate). Advisories failing: page.look-alike, words.cold-read-list (0). Next: cold read.
- Cold read: FAIL, 1 reader seated (haiku); opus, codex, sonnet replaced on the 72-word speech plant; 215 lines, 0 asked (ask T7-cold-read-seat-2). scratch coldread.log. Late notes re-read: LN1..LN114, no new row. Writing report.
- Report written. Final late-notes read: LN1..LN114.
