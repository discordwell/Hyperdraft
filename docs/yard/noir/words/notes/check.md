# Checker notes (independent check of words.json, join.ts)

Started 2026-12-09. Report goes to ../check.md.

## Progress
- [x] Read WORDS.md, VOICE.md, voice-decision.md, first-run.new.md
- [x] 1. census --check, sections --check, join --check all pass at 56ea85850. Own count (scratch cov.py): 2689 non-rules
      census rows each once, in census order, old == census text for all; 72 new keys (68 shown, 4 cut); 1319/689/681.
      No "carbon", rule number, id or workshop word in any new string's plain text.
      observe.ts:732's `*${f}*` looked like an id reaching the player: it does not. chips.ts slices the text at
      ", which sets " and shows only the meanings ("In the casebook: The Ragman was warned."). Not a fault; no change.
- [x] 2. sample built (scratch sample.json, 120: 51 every-15th of 757 changed by key, 18 still-no, all seams, kinds, fill).
      First pass: nearly all pass. Faults so far: dayoff.tsx:74 clunky; payroll_figure clause-as-name; cufflink
      exhibit a sentence beside F7 nouns; "Old Tuesday" on routes without the Jungle; Sorkin soup-kitchen sentence.
      Next: read every story speech line (not only the sample) for the owner's wince list.
- [x] 4. plants: carbon caught (ban + first-run). Rule numbers: "Rule 7", "ruling 18", "W12", "§7.2", "5.21" PASS
      (missing). 63-word lead card PASS (missing). Fix: widen ban, add per-kind word budget, test.
- [x] 5. recount (scratch dumpwalk.ts + recount.py, independent of join.ts's code): matches every number exactly.
      Honesty: Act 1 within a few words of first-run.new.md. Whole run: after leaves out ~367 words (each once) the
      plan's routes show (seam panel lines 51, Act 2/3 plan lines ~150, painted 165); after over-counts as-shown by 270
      (office plaques now under the pointer only, 30 screens) and shows the frozen frame's line and Strand's won line.
      Top screens: fights (names) and rewards (card text). Speech-heaviest: Sal's close 40, Last Car card 35.
- [x] 3. pieces drafted in head: Jungle is the forced midpoint (core mustFollow), so no run avoids every first-run case.
      Found: Night Court + Fire tell the same fact in the same shape; Steward's Report says "Walt" before Nell's
      midpoint can show him (fix: "My Walt"); day-9 kid's "Old Tuesday" before the Jungle on some routes.
- [x] voice.ts + voice.test.ts + vitest.config.ts; join.ts calls voice.faults. All plants caught; 13 tests pass; tsc clean.
      Committed 5d2b2d911 with June's and Nell's fixes, pushed.
- [x] Pieces: the Roofs and the Loft opened on two lines once the plan's arrival is built (BUILD-WORDS C1 says cut
      the built openings; words.json kept them). Cut both via check.act1.answers.json.
- [x] check.md written; sample verdicts in check.sample.json. Commit and push.
