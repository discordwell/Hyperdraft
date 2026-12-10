# chrome reviser's notes (round 2, after cold read r1)

Section: chrome. Revising the four files under sections/ (chrome.words.json, .read.md, .pictures.md, .facts.md) against cold2/chrome.r1.md.

## Progress
- 2026-12-09: started. Read worker.md, WORDS.md, VOICE.md, voice-decision.md, first-run.new.md, notes/chrome.md, chrome.pictures.md, chrome.facts.md, cold2/chrome.r1.md.
- Built yard/tools/words/rewrite-section.ts: applies an answers file (key, new, why, shown?, at?) to <section>.words.json and .read.md together; re-runnable; `render` mode checks its rendering against the read (1127 of 1143 rows found; the rest are names shown with a case or a card type).
- Answers: notes/chrome-r2.answers.json (169: 140 rewrites or cuts, 29 stands with their reason in `why`; 3 read-through re-renders). Built from a scratch builder script; the JSON is the record.
- Applied. Words each once in the read-through (tally.ts): 5158 -> 5153; as shown 5773 -> 5735; distinct strings 1016 -> 1002. 16 more cuts (63 -> 79).
- Hand edits: read.md intro (round 2 pointer), screen 109's Debtor note; pictures.md (red track, window, dots, demonstration, interface list); facts.md (updated rows, the telling, the unknown-terms table, two more lost lines).
- first-run.new.md screens 11 and 74: their chrome lines are replaced in chrome.words.json on the reader's fault; first-run.new.md itself not edited (out of my four files).
- Read-aloud pass over the whole read-through done. It found: «dead symbols» and a glued semicolon in the wiki's Drinking; «it» with no case in the optional-first tooltip; four more log lines rendered with seams («by», «when», the misses line); the Part 2 heading still saying «case file». All fixed (answers 170, 7 lines re-rendered).
- Counts: game words in chrome.words.json (templates as written) 5642 -> 5602; rows shown 1143 -> 1127. tools/words typechecks; census sections --check passes.
- Committing the four files, the answers, these notes and the tool.
