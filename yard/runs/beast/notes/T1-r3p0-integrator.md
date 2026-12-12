# T1 r3 p0 integrator: notes

- 2026-12-12: started. Read worker.md, the brief, the architect's contract, late-notes (LN6..LN189; LN189 is new since
  the brief: the share count is made, with a check). Lane `yard-trunk-lanes/beast/words`, branch `yard/beast/T1`, head
  0f4ef5a6b. Units' files are all uncommitted in the lane: five readers + belongs, titles/, own.txt, tools/ deleted.
  Scratch: `yard-trunk-lanes/beast/scratch/T1/r3/p0/integrator`.
- Checks before the checkpoints: tags.py on each of the five readers exit 0; belongs lint 12 files 324 rows exit 0;
  titles lint 10,425 exit 0.
- Checkpoints: depth b7c29f263, threshold 4bd52e9de, waiting f6b35b665, counts 1c9da4875, growth d48202654, names
  32a77316a (own.txt, titles, tools/ removed; dir-level --shrinks did not match files, so a `reasons` checkpoint
  025dc6949 states each file's reason, as the line it printed asked). Next: research.md join (steps 2 to 6).
- Late notes re-read at this append: last row LN189, unchanged.
- research.md: head line, reader table (5 readers + titles + tools row), tools paths in 4.4, 7, belongs header done.
  Also fixed the copy's path in format.md 373 and entries/entries.py 375 (comment). Share count: committed on trunk
  cf07609d5 with "Checked" (not in lane base). Building section 10 from a template + script in scratch (tables copied
  verbatim from readers). 58 Q ids across readers (12+11+12+13+10). Late notes: LN189 still last.
- Section 10 built (10.1-10.7; tables copied by scratch build_s10.py). Gate section rewritten (part 4 names). Belongs
  table regenerated (324 rows). tags exit 0: 14 files, 2,281 blocks, 2,225 citations; plant in section 10 listed.
  Q ids 58 each way, none unmatched. Gate pass, examined 2,322. Filed ask T1-questions-answered. Join checkpoint
  d90468eb0. Next: the loop `pnpm game --game beast`, then report. Late notes: LN189 still last.
- Report drafted at run/results/T1/r3/p0/integrator.md (loop row pending). Loop `pnpm game --game beast` running in
  background (log in scratch game-loop.log); fast tests wait on the worker lock (8/8 held by other sims). Story check,
  screen check and intake suites FAILed in the loop at load ~51 with a file failing and no test failing; each passed
  alone (53+1 skipped, 257, 137). Late notes: LN189 still last.
- Loop exit 1 on load: 4 fast-test timeouts, a ports race, screen registry hook timeout; loop reran 3 suites alone (ok);
  I reran the 5 failed fast files alone under one lock slot each: all pass (rerun-alone.log). Report filled. Final
  late-notes read: LN6..LN189, 77 rows, LN189 last. Lane clean at d90468eb0.
