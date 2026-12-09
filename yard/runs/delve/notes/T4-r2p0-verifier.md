# T4 r2 p0 verifier notes

- 2026-12-09: started. Read worker.md, the brief, late-notes (LN1..LN26), r2 fix report, r1 verifier and fixer reports, verdict T4.json (20 card-words faults at dc99cb5f).
- Lane yard-trunk-lanes/gameplay at dc99cb5f9 + uncommitted fix (30 files). Cloned yard/ and docs/yard to scratchpad t4r2v/lane (cp -c); breaks go there only.
- Baseline in clone: tsc -p games/delve clean; delve fast tests 13 files, 229 pass, 1 todo; gate mechanic.contract pass (examined 7).
- LN26 read: x4b.ts gone; no WAITS left in delve; run/jobs has only T6 (no dig-price chunk files); x4b-check-tools/cut is a single-file port, delve's modules are not a copy.
- Late notes re-read: LN1..LN26, no new rows.
- Next: break list over cardText/value/forge/hub/forks dig-price/shy/stone/arrival hp/stepless/starterTier.
- Breaks: 38 in tools/breaks.json (scratch t4r2v). Run 1 had spurious catches (a killed earlier run's process overlapped; one file left planted, restored from the lane, diff -rq clean). Run 2 is the record (results2.jsonl); suspicious ones re-run: pass.
- Not caught by delve's tests or the gate (run 2): W1 W2 W3 W4 W5 W6 W11 (words that stop matching section 3), W15 (words at default tuning), V6 (light's leaf worth on the Fell), V7 (ore at Fell price everywhere), V8 (draw share), V9 (horizon cap), H1/H1b (forge by act; Hall capped at salt-iron), H6 (junk raised), H9 (apply w/o price check: engine refuses unlisted, equivalent), F1-F6 (dig-price plumbing: policy share, forge flag, raised deck, ore spent, pairing, first offer), S6 (shied said when hesitate refused).
- Scratch examples tools/zz-verifier.test.ts (13): pass on the code as built; catch every one of the above but V9, H9, F4.
- Slate words of all 20 kinds match section 3. Text game shows "Pick+" for slate (fixer open 3). Hall forge offers roots-metal on any ore count: ore carries no metal across acts (4.2 says roots-metal only from the Roots' seams).
- ActRecord holds no forged-tiers count (sim.ts ActOut has tiers): F4 invisible.
- Late notes re-read: LN1..LN26, no new rows.
- Soak in the clone under one lock slot: 4 of 4 pass. tsc clean. Lane untouched (git diff stat unchanged); clone delve == lane delve after every run.
- Findings decided: F1/F2/F3 + H1/H1b worst 3; words (12 kinds unpinned), V6/V7/V8, F4 + no forged count in ActRecord, ore without metal across acts, F5 worst 2; S6, H6, F6, V9, "+" on slate without an ask, missing asks for won-fight/promise 17 (LN23 (4)), ore-none is not "never digs" worst 1. H9 not a finding (engine refuses an unlisted act).
- Late notes re-read: LN1..LN26, no new rows. Next: write the report.
- Report written: run/results/T4/r2/p0/verifier.md. Late notes at last read: LN1..LN26. Lane untouched.
