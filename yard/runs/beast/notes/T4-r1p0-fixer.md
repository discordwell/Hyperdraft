# T4 r1 p0 fixer: notes

- Lane: yard-trunk-lanes/harness, branch yard/beast/T4, base head bb63807ae. Scratch: yard-trunk-lanes/beast/scratch/T4/r1/p0/fixer.
- Late notes at start: LN6..LN40. Work list: verifier's findings 1-13 (results/T4/r1/p0/verifier.md).
- Code done (untested by new tests yet): F1 penView forcedShut/caughtAtPress + narrate line + menu offers shut alone under a forced shut; F4 Indoor Voice price = PressRules.louder (PenTuning.indoorLast 1) applied at press start, view line, relic words; F12 dare.scales = []; F13 plan.counts.encounters 25.
- Late notes re-read: LN6..LN40, no new row.
- Next: tests for F1-F7, F10, F11 (+ Biscuit/Bullhorn/Indoor), then break each and confirm caught.
- Tests added: cards.test.ts (16), pen.test.ts (promise 9 doubler, 4 panic, 3 lure, 7 order, 11 forced shut + indoor walk), press.test.ts (lure fright, Indoor step), value.test.ts (burst price by hits), words.test.ts (forced view, louder line), scales.test.ts (dare scales). Fixture: fight "crowd".
- 29 breaks planted in a scratch clone (scratch/.../fixer/muts.json, mutate.py, muts.tsv): all 29 caught.
- Late notes re-read: LN6..LN40, no new row. Next: gate, soak, tsc, docs note, report.
- Gate: 5 gates pass. Soak 4 passed. tsc clean. Fast tests 271 passed, 2 expected fail. Research checks on new lines: clean.
- Synthesis notes added (7.3 Indoor Voice; 11 forced shut, dare scales). Report written: results/T4/r1/p0/fixer.md.
- Late notes at last read: LN6..LN40, no new row. Done.
