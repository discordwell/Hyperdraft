# her mark 4c, the split: notes

- 2026-12-10: fetched; yard-her-acts fast-forwarded to origin/yard-trunk 57c14f64a (one test file moved, no lockfile change); pushed.
- Read: worker.md, poteto SKILL.md; story v3 BUILD (whole), v2 BUILD (R4-R8, C8-C13, K1-K8, section 6), BUILD-WORDS (whole), v3 STORY 5.3, 6.3-6.5, 8, 10.3; her-mark-4a.md, 4b.md, 4b-look.md, 4b.split.md (the template), words-build.md, words-art-report.md.
- Code read: act3/*.ts, story/act3.ts, act2/people.ts, core content/state/events/observe/days/rewards/leads/staging/encounter, mechanics progress.ts, client Office/LeadCard/Reward/receipt/cast/set-words, the guarded story reader (lint content.ts) and story.test.ts pins.
- Words tools at the base (57c14f64a): join --check and bible --check pass; census --check, sections --check, apply --check (17 gone) and rekey --dry-run fail on 17 keys moved by line (8 in core/src/observe.ts, 9 in protocol/src/narrate.ts) by the HP merge (b22711783) after 4b's last census. Probed by writing the census into docs and restoring the three files byte for byte (scratch census-probe/); git status clean after.
- Next: write her-mark-4c.split.md, commit it alone, push.
- Wrote her-mark-4c.split.md (three parts: engine, act3, screen; contract in its section 2; 30 rulings in section 3). Line spans of core types checked against the file.
