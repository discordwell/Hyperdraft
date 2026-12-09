# T2 r1 p0 judge-rows: notes

- 2026-12-08 start. Read worker.md, brief, late-notes (LN1-LN13), asks.jsonl, the five draft reports. Lane: yard-trunk-lanes/gameplay. Lens: owner rows L13-story, L32, B5.14-pieces; lines L14, L15; the T2 checks (gates: dates-agree, pieces-read-as-intended, spine-must). LN12/LN13: rank on the hook first.
- Plan: read the lint rules in packages/lint/src/story, read each draft whole, encode nothing (draft-3 left a scratch story.ts; may run the lint on it as evidence), rank.
- Read lint rules: pieces (ways in/out for every case slot + names introduced before use over 1000 sampled runs), spine-must, dates-agree, collectible (range only), turn-teased, hook-object. BRIEF 5.14 owner words: "sometimes more components, sometimes fewer, but 3 or 4".
- draft-1 read: hook warm, villain Reuben met intro. Pool chambers carry no way in / way out lines (gate gap). "Hart's Lads Again" title assumes Act 1 piece. Hook presumes the folk are real, which undercuts its own turn ("the Neighbours are real"). Dates add up.
- draft-2 read: strongest hook-to-run fit (dig down vs dig up; "every tunnel you dig is a road they climb"). Ways in/out on every pool case; Act 2/3 cold opens and several spine cases lack an out line. Kit 296/704 measured with the real deal(). Dates add up (Fell 24/64, Caddock 31/71, Verity 22/62).
- draft-3 read: hook strongest to repeat ("Somebody buried the sun..."). Ran its scratch encoding through the lint myself: 0 findings on all 15 rules (pieces 51 cases / 64 scenes / 1000 runs; spine-must 18 facts; dates 4). Kit 25/975: "fewer" almost never, against BRIEF 5.14's words. Turn late (Act 3 midpoint), hints 2/3/4.
- LN re-read at this append: still LN1-LN13.
- draft-4 read: ways in/out written for every pool piece, cold open and spine case (best prose coverage). Turn at A2 midpoint, hints 5/8/9. Hook sentence 34 words, three clauses; boss close is a gag ("take the afternoon off"), against its own rule 2. No three-sentence premise (L14). Kit unmeasured.
- draft-codex read: hook spends its own turn (A1 closing reveals "daylight pressed into stone", which the hook says). Kit 2 or 3 pieces, outside the owner's "3 or 4". Pools 8/5/4. Ways in/out written.
- Next: measure the kits of draft-1 and draft-4 with the real deal() on skeletons (scratchpad/judge-rows/), since only draft-2 and draft-3 measured theirs.
- Kits dealt with the real collectible check (scratchpad/judge-rows/kits.ts): draft-1 3:151 4:849; draft-4 3:47 4:953; draft-codex 3:1000 (never 4, never fewer); draft-2 (its skeleton, rerun) 3:296 4:704; draft-3 (lint) 3:25 4:975.
- dates-agree throws on a bible with chronology null (scratchpad/judge-rows/nullchron.ts). Filed ask T2-chronology to harness.
- LN12 ids: draft-2 section 15 lists fact id `holing` (its title word) against its own line 48; draft-3 encoding fact ids carry sun/morning/splinter; draft-4 facts `press`, `again` echo its hook sentence; draft-1 cleanest.
- Ranking decided: 3, 2, 4, 1, codex. Writing the report. LN re-read: still LN1-LN13.
- Report written to run/results/T2/r1/p0/judge-rows.md; line refs checked. Final late-notes read: LN1-LN13, no new rows.
