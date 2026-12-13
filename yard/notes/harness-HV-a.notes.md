# Harness HV-a notes (builder A, the runner)

Goal: the owner wants to one-shot these roguelikes (BRIEF 5.27). This seat builds the runner's part of HV: a play
preview never holds a lane, a build another checkout needs, then the plan's asks for A worst first, then the pending
rows in A's files.

## Log

- 2026-12-12 start. Read worker.md, HU.md, HU-check.md, HV-plan.md. No notes file existed.
- Item 1 (S-play-lane) done, 7e23657ee. Reproduced red on old code (preview.test.ts: yard play stayed in the lane
  until killed at 120 s; a hand-run server opened fix rounds to gate-red; park said process.left). `yard play` bundles
  serve.ts (rolldown, 25 KB, node imports only) to <common>/yard/play/play-server.mjs and runs it detached in the copy's
  folder. process.foreign = play server whose --dir is outside the lane: MACHINE_FAULTS, PROCESS_HOLD. Round-age rule
  not used: the dry run's clock is given (--now), and an earlier round's leftover is the stage's own (L83).
- Item 2 (G5-bed-build) done, 3de26368e. Reproduced: trunk 0/6 beds, words lane 6/6. After, in this worktree with
  delve's cache copied (read only) and bedBuild given: offline build 58 s, 6/6 pass; cache and built removed after.
  Which gates read a file a build wrote outside git: audio.report (G5, J1: beds, downloads) now builds or holds;
  screen gates (T7, G2, G4, J1, F1, F6: loops/.cache facts, sweep, whole record; shell gfx/out shots; screens) are
  made by records.ts at the gate or held (RECORDS_HOLD) naming the command; stop.page (T8, J2, F8) reads the play copy
  in the shared git folder and names `pnpm yard stage copy`. Delve must add bedBuild to its table (note).
- A1-client-follows done, f24d392eb: graph clientFollows on T4, T5, A1, A4; declaredPaths adds the client folder;
  clientAtGate adds run.client-suite to the gate's verdict file; brief section "The game's client". A4 runs beside G2
  (both may edit the client): a conflict is named at the later end's merge. B writes A1.md's line (checker).
- HU-NH1 done, 14eb39df2: holdCones adds importedBy (client's outside folders) in every lane. Red shown by reverting
  the line.
- HU-NH8 done, 9aa3e50b3: verdict.harness-unread + harnessUnread(); HARNESS_HOLD; B and C adopt it in their checks
  (A1-map-module-pay is C's screen.harder-way).
- HU-NH3 done, 8cf612bb6: plainQuestion + Ask.plain + `yard ask --owner --plain` (refused with ids).
- HU-NH2 done, e5be4f6d4: SOURCE takes json/yaml/tsv/csv.
- LN192 + LN135 done, 102618dc1: keptBy/keptFaults (kept.changed stated), `yard back --keep` alone (kept row),
  checkpoint --kept; verdictQuestions at each stop after; rows bound (LN192 default guard.ts; LN135 stop Questions);
  carry entries dropped. Beast's send-back of 12-12 kept nothing: the session runs `yard back --game beast --keep
  T2,T6,T7 --note LN192` for the guard to apply (report).
- A1-doc-forge-prop done, c700abfd4 (amendsGameDocs, docs.amend-unsaid stated, --amends).
- T1-browser-hold + HU-NH11 done, 0291cdf57 (lock --browser; ancestor cover).
- json shrink narrowed, c447d5f26: data tables only under yard/games and yard/packages, less the pin and the
  references record (the F7 pin read as a shrink).
- T1-cite-resolve, T1-titles-nav, T1-belongs-owner done, 456dc9925. Theory for titles: ~17 nav rows out; read 15
  (3 hubs, 12 Tales Edition); first rule (every page alike, any slug) dropped a real slug entry (scp-3-j) and missed
  the hubs (on 10 of 11 pages): narrowed to more than half and slugs beginning with a page's slug.
- Left: all asks of the plan done. Next: suites, typecheck, ledger, merge trunk, report.
- Suites green at the final head (typecheck 38 clean; harness 525, brief 93, intake 140, stage 81, lanes-run 31,
  dryrun 43; lock 44, audio 15, play-server 31, research py 50; ledger ok). Trunk had not moved. Report written.
