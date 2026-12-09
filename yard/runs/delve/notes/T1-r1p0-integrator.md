# T1 r1 p0 integrator: notes

- 2026-12-08: started. Late notes read: LN1 to LN10. Lane: yard-trunk-lanes/words (branch yard/delve/T1). Units left their work uncommitted in the lane; no checkpoint commits yet.
- Read all 7 unit reports and the architect's contract. Unit tests pass: tools 15, refs 9, engine probe 10.
- Checkpoints committed in the lane, one per unit, paths named: 7d7388a8 tools, 5f76db83 refs, a69b5fe0 founder, 60dc4fe5 board, 02b4bcef dig, e39b3919 folk, 88ab4ce1 engine. Lane clean after.
- tags.py now: reader files 18 non-claim blocks (genre 1, deck 4, siege 3, binds 6, engine 4), check.md 29 (round 0's check, no unit), research.md 3.
- Next: the join on research.md (steps 1 to 6 of the architect's contract).
- Join done in research.md: file table (parity, references, tools, engine/), findings 1 to 18 folded, new finding 19 (the founder's screens), section 2 (copy checks, 2.1, 2.4, 2.5, 2.9, 2.12), section 3 counts (202 rows), 4.2, section 6 rewritten, section 7 (K1, K7, K10, K11, K13, K14, K15, K17, K18, K19, K21, K33, K39 changed; K40 added), section 8 rewritten to what is still open, Belongs rows from all units.
- refs.py new: 140 entries; 6 binds rows (yard-trunk/ paths) merged by hand into engine rows naming the same files -> 134 entries, 460 to 593; 20 rows joined into existing brackets. refs.py check exit 0. 593 refs: 478 outside, 115 repository; 662 reader rows.
- tags.py: research.md 309 blocks, 3 listed (non-claims); readers + parity.md 1,728 blocks, 18 listed (non-claims); check.md 29 (round 0's record). No unresolved citations.
- Commits: ca0a849a (join), 83f3b094 (rewrap).
- pnpm game --game delve --workers 4: ok in 63.4 s (load ~50).
- measure_refs.py measure from an empty cache (scratchpad): 43 refs, 253 pictures, 0 failed, 3 m 18 s; output identical to references/references.json (0 differing fields).
- Late notes re-read: still LN1 to LN10.
- Report written; late notes re-read at finish: LN1 to LN10.
