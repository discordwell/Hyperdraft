# T1 r1 p0 fixer notes

- Started 2026-12-13. Lane: yard-trunk-lanes/only-skating/words at cb193128c. Scratch: yard-trunk-lanes/only-skating/scratch/T1/r1/p0/fixer.
- Late notes read at start: LN257-LN274 (18 rows).
- Read verifier.md (10 findings) and integrator.md.
- Late notes re-read: LN257-LN274, unchanged. No open ask is addressed to words.
- Plan, one fix a finding, each with a test in test_research.py:
  F1 xenos-31 += "star gods"; rename the C'tan trope (3.2, 4.4, xenos.md D5/43/R5); hold back the five rootless rows in 4.4.
  F2 widen the GW test to GW's other games, Astartes, and barred Steam app ids (new references/barred.json, fetched).
  F3 address test over every JSON/txt of the folder. F4 parity affordances non-empty + ask T1-parity-empty.
  F5 owner formats test + ask T1-lint-owner. F6 engine-costs' 24 bare [inferred] fixed; test; ask T1-tags-bare.
  F7 research.md:199 + look.md:21 "the five average"; test recomputes. F8 Dead Cells range 1.5-19.9 over twelve (refetched API).
  F9 founder-24 match "stay off my lawn". F10 grimdark.md 118/121 reworded; test over every reader's D5 trope names.
- Rechecked: finish five 55%/L*24, four orange-led 63%/L*20. Dead Cells API: 12 *_NODAMAGE, 1.5 (DOOKU) to 19.9 (BEHEMOTH); FEAT_SURVIVE_CURSE 68.3.
- Late notes re-read: unchanged (18 rows).
- Done: F1 (xenos-31 "star gods"; trope renamed "the god who eats stars" in research.md 3.2/4.4 and xenos.md; 4.4 holds back 5 rows; 3.2 bullet), F7, F8 (chaos.md 12/75/R28, research.md 131), F9 (founder-24), F10 (grimdark.md 118/121/R61; research.md 167/894), F6 data (engine-costs 24 bare inferred), F2 data (references/barred.json, 68 apps, Steam search API 2026-12-13). research.md belongs table regenerated (2 rows changed).
- test_research.py: 23 tests pass. New tests fail on old data (7 fail + 1 error; the parity load fails in scratch for want of the harness, unrelated); check-gap tests fail with the join's helpers put back (tools/old_checks.py: F2-F6 old fails, new passes).
- Lint 0, 4.4 check 0, tags.py 0 (1586 blocks, 2261 citations), measure_refs tests OK (1 skip), gate pass examined 1638.
- Next: research.md head count line, asks (T1-parity-empty, T1-tags-bare, T1-lint-owner; widen T1-sources-address), test_tools, census test, loop, report.
- Held-back rows' belongs `instead` set to "held back (research.md 4.4)..." (grimdark-31, grimdark-32, xenos-31, xenos-52, xenos-57); test extended; table regenerated.
- research.md head: post-fix gate count added. Asks filed: T1-parity-empty, T1-tags-bare, T1-lint-owner, T1-data-address.
- Next: final checks (gate), late notes re-read, report.
- Final: gate pass examined 1638; 23 tests OK; old-data run 7 fail + 1 error; old_checks F2-F6 fail old. Report written: run/results/T1/r1/p0/fixer.md. Late notes re-read before finishing: 18 rows, unchanged.
