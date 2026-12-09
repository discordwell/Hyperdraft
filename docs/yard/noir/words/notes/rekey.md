# Notes: the re-key step, and check A's open list

Working notes for the run that closes `check-a.md`'s open list (branch `yard-words`). Appended as the run goes; the
report is `rekey-report.md`.

## 2026-12-09

- Start: `yard-words` at 577865905. `census.ts --check` fails (census.json, census.md stale); regenerated, the census
  has 3418 rows and `join.ts --check` reports 100 problems: 54 shared keys in `core/src/observe.ts` and
  `protocol/src/narrate.ts` (no such row, or neither old nor new), their 44 new keys in no section, and
  `noirWords.pass`, `noirWords.passed` in no section. Same as check A measured.
- `origin/yard-story` is at aea90d15b now (check A measured a17a1dd5b).
- The census needed three readings fixed before anything could follow: `client.ts`'s STORY_IN_CLIENT and `route.ts`'s
  ledger named Over.tsx only, and yard-story moves the Ledger's front page to `run/Ledger.tsx` (the census threw on the
  merge); a template that prints a game word (`{blockWord(w)}`, `{w.passed}`) counts it as a fixed word, so X4c's
  "{by}you gain {e.delta} {blockWord(w)} ({e.after})." is read again (narrate.ts:476; X4c's rewording had dropped the row).
- Built `tools/words/rekey.ts` (CLI) on `rekey-plan.ts` (pure rules, tested in `rekey.test.ts`) and `section-file.ts`
  (one reader/writer of section files, shared with rewrite-section.ts).
- Two bugs caught in the first real runs: renaming one entry at a time broke a chain shift (narrate.ts:39 to :41, :41 to
  :43...; the second find took the entry just renamed); and a person's answer keyed by its old key was applied again on
  the second run to the line that had followed onto that key (:325's "(not an attack)" onto :328). Fixed: every entry
  is found before any key changes (applyRekey), and an answer is first looked for as already applied at its new key.
  Both are in the tests.
- At the head: `rekey.ts --with notes/rekey-answers.json`: 47 followed by the tool, 6 by a person's answer (X4c reworded
  them; each keeps its decision in the new template), 1 more followed once :328 moved (:325 to :328). Two new entries
  in chrome: noirWords.pass «close», noirWords.passed «closed» (one name for one outcome). Then census.ts --check,
  census.ts sections --check and join.ts --check pass; a second run writes nothing.
- Scratch merge (origin/yard-story aea90d15b + this branch): the three conflicts resolved as the union of both sides
  (waves.ts imports both LAST_WAVE_AGAIN and runCleared, and its doc comment keeps both clauses; ops.ts's intent list
  takes "mend" and caseEffect takes "tip"; text.ts's lead tags take the elite word and the hot tip). First dry run:
  224 followed, 2 plan lines, 91 listed. Two fixes from it: same-worded strings that stand at as many keys pair in
  order (symbols.ts's name and title lines, both "Clue", 9 lines down: 54 of the 91); and plan.ts read a key whose
  string yard-story replaced by the table's old text, so the built day-off lines stayed "planned" (now read as they
  stand). Then 284 followed, 7 plan lines matched, 5 cuts retired, 26 listed, 56 strings no entry holds.
- Item 4: the census reads two constant tables whole (NAME_TABLES in client.ts: dayoff.tsx's TITLE, account.ts's
  OFF_DUTY_LABEL), so the shop sign's tooltip title has a row (dayoff.tsx:48:3, The Fence to Shop) and account.ts's
  SHOP is read once written (account.ts:34 followed to :34:3 by the re-key step). Five entries added in chrome.
- A guard found by doing it wrong: I added REST at account.ts:34 before re-keying THE FENCE away from it; rekey found
  entries by key and renamed REST's. rekey.ts now refuses to run while two entries hold one key.
- apply.ts, the ten it could not place: the Spur's beat line waits on the story build (its case leaves with it); the
  chalk joint and the Roofs' scene name are split from their constants (CHALK; loft.name as `{ ...loft, name }`), each
  taken only when the census's walk shows that one place changes those keys alone; Title.tsx:132 and store.ts:203 are
  worded with the names their code has ({title}, {where}: the same words on screen; notes/apply-unplaced.answers.json
  through rewrite-section.ts); account.ts:34 is placed now the census reads SHOP; wiki.differ.standard[2] and [3] go,
  since the lines after them show texts nothing else in the list shows, so the re-key step follows [4] and [5]. Left
  for a person: LeadCard.tsx:247 and :247:2 (RouteButton has no name for the other route; W5).
- Proof of item 4 on the head, in a scratch worktree at 45e36239d: apply.ts wrote 127 files (the two splits read
  `joint: { 1: "Old Tuesday sent me.", 3: CHALK }` and `scene: { ...loft, name: "The Roofs" }`; the wiki's standard
  list lost its lines 2 and 3); census.ts, then rekey.ts followed wiki.differ.standard[4] and [5] down to [2] and [3]
  and retired the two cuts; census.ts --check, census.ts sections --check and join.ts --check pass; apply.ts --check
  fails only on LeadCard.tsx:247 and :247:2 (a person's); a second apply.ts writes no file; pnpm typecheck clean.
- Two more fixes it found. The census forgot a cut's plan line once join.ts dropped the cut from words.json (census,
  join, census listed «Nothing new on the desk...» as planned): table.ts now reads the section files, which keep every
  entry. And `census.ts sections` failed after the apply (BREAKS named names the apply had rewritten): sections.ts reads
  a name as the table was made from it (table.ts asMade). A cut whose key apply.ts removed was listed because the same
  words stand in another case: a cut gone from its scope is done.
- The proof on the real case, at e5b7a94ce: `origin/yard-story` aea90d15b merged in a fresh scratch worktree, the three
  conflicts taken as both sides (script kept in the session's scratchpad, the hunks in rekey-report.md). Two more tool
  fixes came out of it first: the census reads the cutscenes between acts (rule 186; yard-story builds them), and
  apply.ts takes a cutscene's cut line out of its panel. Then: census 3,452 rows; rekey 284 followed, 22 plan lines
  matched, 5 retired, 26 listed, 56 unheld; join --check 73 (all of those); apply 600 rewritten, 116 removed, 2 not
  placed, 4 moved; after it census 3,336 and rekey followed the wiki's two lines; a second apply writes nothing;
  typecheck clean before and after; gameplay 2 failing before (the anchor's the-boss example, the carbon test on
  yard-story's cutscene lines) and 66 after; client 8 before (frames.jsonl) and 35 after, classified in the report.
- At the head: census, sections and join checks pass; the words tools' tests 62; vocab-text 110; gameplay 3,989
  passed, 0 failed. The render check stays at 121 rows unfound, as at the start (1006 of 1127).
