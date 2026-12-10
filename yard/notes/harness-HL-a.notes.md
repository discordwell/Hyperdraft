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
