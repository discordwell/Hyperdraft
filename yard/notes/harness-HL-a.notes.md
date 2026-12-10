# Harness unit HL-A notes

Unit: beast's T1 research asks (T1-tools, T1-entries-check, T1-ln12-rows, T1-census-holders, T1-refs, T1-lane-deps, T1-notice).
Branch yard-hl-a, base add76bcef (trunk record commits over 9bd537b63).

## Progress

- 2026-12-09: started; read worker.md, the asks.
- Read: T1 integrator/verifier/fixer/unit-1 reports; beast's tools (readers.py, tags.py, belongs.py, test_tools.py,
  entries.py check); delve's tags.py; graph.ts; registry; cmd/check.ts; advance.ts gate (gate runs in the lane via
  gateInLane, ctx.root = lane's yard/); lanes.ts makeLanes (git worktree add, no install); stage.ts startStage
  (switch -c branch trunk, no install) and installAfterMerge (only after a merge that moved package files);
  intake/rules.ts bind (pending unit = the remark's stage, then = check:...-census: a stage never writes a check);
  cmd/note.ts (a note writes late-notes.md only, no ledger row); stop/read.ts (asks never shown; questions come from
  results and stops/<n>/questions.json); art check game.ts referencesAt (fallback references/<id>.json) and
  record.ts --game/--from.

## Plan

1. yard/tools/research: readers.py (map from research.md's "Short name | File" table; one rule set: captions,
   tails, citations, addresses), tags.py (--dir; no files = research.md + the map's readers), belongs.py (own words
   from belongs/own.txt, optional), entries.py (check only; numbered ids' prefixes from the entries file), tests.
   Harness check research.tags (T1 gate: tags + at least 40 measured references, none failed).
2. Harness checks research.names and research.entries over bible, pack, wiki, client words from T2 on.
3. Ledger: yard note with a mark writes its row; intake never binds a check to a game stage.
4. T1-refs: record step at T1's gate in the lane, committed with the round.
5. Lane deps: install where lanes are made and moved; `yard stage lanes --install` repairs.
6. Stop page: open asks to the owner are questions.
- Done 1 and 2 (commit 19ccb4082 and the next): yard/tools/research (37+1 tests), research.tags/names/entries checks,
  plants, fixture. Shown on the words lane read-only (scratchpad demo-tags.ts, demo-lists.ts): research.tags passes
  beast's research as it stands (9 files, 1378 blocks, 1436 citations, nothing listed; 41 refs, 243 pictures, 0 failed);
  each plant fails with exactly its one fault. A plant's copy outside the repo lost its path citations: tags.py --repo.
  The names and entries checks pass beast's words (113 runs, the scaffold pack) and fail planted MrBeast, Beast Games,
  Feastables, SCP-173 (both lists), SCP-999/096 unsettled, SCP-9999 not in the file; "the Beast" passes.
- Next: item 3, the ledger (yard note writes a row; intake's census holders; Check.gameRows already in).
- Item 3 done: yard note --mark --held writes the row; --bind writes/rebinds a note's (or a part's) row; intake's
  check holders wait on `harness` with an ask (fileCheckAsks), never on a game stage; ledger check lists rows stuck on
  a game stage for a check (LN1-3 delve; LN6, 8, 9, 10, 11 beast) without failing; Check.gameRows lets
  research.names/entries hold LN12-send-up/licence. Commands for the trunk: scratchpad bind-beast.sh, tried on a copy of
  the trunk's runs/beast with this worktree's rows.json (restored after): ledger check ok, beast's stuck list empty,
  run twice changes nothing.
- Item 4 done: harness/run/references.ts (recordReferences at T1's gate in advance.ts, committed with the records
  checkpoint; recordFaults in guard.ts lets T1 change only references/<game>.json and only to record.ts's output from
  the research at head). beast.json recorded from the lane's references.json (41 refs, 243 pictures, method
  6fb7d8d6992a); referencesFor("beast") now reads it (41 refs, red+orange 12.5%), four-dollars still its own (40, 34.2%).
- Item 5 done: lanes.ts packagesStale (node_modules/.pnpm/lock.yaml against pnpm-lock.yaml; the words lane's copy lacks
  packages/shell), installIfStale; makeLanes installs a lane it makes; startStage installs each lane it moves to the
  trunk (a failed install holds the stage back); installAfterMerge installs a stale lane even when the merge moved no
  package file; `pnpm yard stage lanes --install` repairs existing lanes. Tests on scratch lanes in stage.test.ts (51 pass).
- Item 6 done: asks to the owner (asks.ts OWNER, ownerAsks; unownedAsks leaves them out); `yard ask --owner <id>
  [--default]` readdresses one (journaled); the stop page's Questions open with each, its default or "none: nothing is
  taken until you answer"; STATUS lists them. Before: the page read no ask at all. Test in stop/test/page.test.ts.
- Next: merge origin/yard-trunk, full suites, pnpm game four-dollars at 2 workers, report.
- Merged origin/yard-trunk twice (note.ts met the trunk's back hint: both kept). Beast's T1 ended on the trunk
  (r2, passed); its research is in the branch: research.tags passes on it (1378 blocks, 1438 citations, 41 refs),
  beast.json equals record.ts on the trunk's references.json. Suites: harness 292/292, tsc clean, pnpm game 37/38 with
  the art check's two LFS-picture tests passing once the three pictures were pulled. Report written.
