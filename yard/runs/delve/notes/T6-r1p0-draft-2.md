# T6 r1 p0 draft-2 notes

- Started 2026-12-08. Late notes read: LN1..LN15. LN15 defines the style draft; mine is direction A (painted tabletop of sea-glass and stone, creatures as painted carved figures).
- Lane folder: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/graphics. Work under art-runs/yard-delve/style/draft-2/, document docs/yard/delve/style/draft-2.md.
- Read: research.md 4.2 (A, E), look.md A and "What an image model does", synthesis 5.2/5.3/6.2/7/8/13, measure.py, codex_image.py, refs (direction A: townscaper, islanders, lego-builders-journey, tiny-glade, dorfromantik, tilt-shift).
- Wrote scripts/jobs.py (one style block, banned-word assert) and scripts/turns.py (chunks of 3, waits while any other `codex local exec` runs). Stage 1 = 10 jobs (two sheets, three enemy idles, Keld, two cards, two relics); stage 2 = 14 (poses from sheets/idles, two cards and two panels with Wren/Stowe sheets).
- Disclosure: my first `pgrep -fl` printed another draft's running prompt command lines. I use `pgrep -f` without -l from now on; nothing of it enters this draft.
- Late notes re-read at this append: LN1..LN15, no new rows.
- 25 pictures made (24 + one redo: card.colour came back as the sheet pose; card.colour.r2 hits the brief). No failures, no usage limit. Waited for other drafts 0-180 s a turn.
- compose.py: five screens x two sizes + three bare plates. measure_all.py: measure.py on everything, refs A, outline dE, likeness.
- FOUND: cast chroma 10.4, under refs A p10 16.6 and all-43 p10 11.0 -> fails the vibrancy reading. Screens 22-25 are fine. Testing a code chroma grade on the cast, and a prompt trial.
- Late notes re-read: LN1..LN15, no new rows.
- Fixed in the treatment: grade.py (K=1.7, skin kept) -> cast chroma 17.1, strong colour 37.5%; vivid trial (2 pictures) shows prompt alone is not enough when the sheet is pastel. Moonlight rim in code on figures past the light -> dimmed stone edge dE 10.0 -> 22. Calmer board (bigger flagstones, no grain, softer grout) -> plates 4.1% max, under the first game's accepted 6.55%. measure_all.py prints a verdict and exits 1 on any failing line.
- Next: write docs/yard/delve/style/draft-2.md and the report. Late notes re-read: LN1..LN15.
- Wrote docs/yard/delve/style/draft-2.md and results/T6/r1/p0/draft-2.md. Filed ask T6-outline (harness). Measure files rewritten with lane-relative paths (no home folder); job logs stripped of it.
- Final late-notes read: LN1..LN15, no new rows. Finishing.
