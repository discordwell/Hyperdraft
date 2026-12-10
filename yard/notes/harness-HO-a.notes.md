# HO-A notes (the runner)

Progress log. Continue from here if it exists.

- 2026-12-10 start. Base b6362b032 (HN merged into trunk). Read HN report, HN check, asks.
- Plan (2026-12-10):
  1. told-while-pending: pending holder gains optional `told` (the lesson's line, the rule at intake); carry.json says
     where; brief prints it with his words; ledger check still lists it pending; bind/apply/note write it; refuse a
     remark with no stages. Migrate the 48 every-game waiting rows (script under notes/ho-a/). Tests: alpha->beta
     through intake and through yard note; alone reaches neither. Brief line counts before/after
     (yard-ho-scratch/a/briefs-before from briefs.ts, base b6362b032).
  2. stop/story.ts: the story told plainly from the bible (hook, each act's way in, every line with who, endings) as a
     textarea; bind B5.22-story-shown to default harness/stop/story.ts; planted bible test.
  3. T7 + intro-pictured: the check's stages are checks/screen (not mine): line for the checker; T7 text says it;
     stop page names intro stand-ins from facts.
  4. job launch: the runner starts the job itself (detached, pid recorded) on --launched S=job; collection waits for
     the pid to be gone; a job part given a run id is refused; dead job with no result -> ready again.
  5. 5.18 and balance read after the owner plays: say where held; head.md line / stop part.
- item 1 done: told field, intake/note/brief/ledger, migration of 12 rows (notes/ho-a/told.ts), DESIGN 1.5. Commits 8f2387e13 + next.
- item 2 done: stop/story.ts toldOf, page section 'told', B5.22-story-shown bound (default), stop/test/told.test.ts.
- item 3: T7.md (500 words), stop page names intro stand-ins (stop/read.ts introOf), DESIGN 7.4 row. NEEDS checker: intro-pictured.check.ts stages add T7.
- item 4 done: run/job-start.ts, advance launch line = --launched S=job, startJobs in main, collect waits. Tests job-start.test.ts, dryrun/job-launch.test.ts. Skill sentence for report.
- item 5: head.md Asks line + B5.18-harness-gap (default head.md); B5.23-balance-read pending harness, told to A6 F3.
- merged trunk 7884fe9c8: LN25 commit reverted 6 rows (stale ledger). Restored; ledger check fails a row pending on a check that names it.
- Suites after the trunk merge: harness/test 355+1 (ledger toy fixed by keeping ready), brief 84, story 50, intake 93+,
  dryrun 30 (the ledger-copy test needed a carry-map guard in cmd/ledger.ts). Report drafted: notes/harness-HO-a.md.
- Running: pnpm game four-dollars (2 workers), then stub, trace gate, text digest sample.
- Final at d2855eff0: all suites green, pnpm game ok for four-dollars and stub, trace identical, digest sample same.
  Report written: notes/harness-HO-a.md.
