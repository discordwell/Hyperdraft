# W12 progress notes

- Merged origin/yard-trunk (b10507d21) at c53898ab9; pnpm install clean.
- Diagnosis (run.ts patched to a null opening, in scratch only): five failures. Bible: cast-wants lists 27 voice lines
  that play on no screen and Sorkin never speaking. Plant refrain-twice passes (no line says "Bring my Dot home.").
  Content rule 9: Dot now keeps 5 bystander looks (dot_vault, dot_loft, dot_cage are the build's); the sandhog no
  longer carries the shift boss's name (the table renamed the fighter "the gang boss"). Content default 8: no safe
  place before acts 2 and 3 (W3 removed the day-1 office), so both cold opens are fights after a boss.
- Plan:
  1. run.ts reads the telling as built: each close (cracked, by its speaker; its answer), each lead card's speech by
     the pack's own cardWords; no caption (no office on day 1).
  2. lint content.ts: the way in is the lead card's speech, else its title; for a case no card brings, the fight's
     opening line, else its name over the first frame. Only on the telling path (delve, beast unchanged).
  3. The bible's scene lines are generated from the game (tools/words/bible.ts writes bible/told.ts).
  4. Hand data per W12: hook, limits, seams, facts, collectible names (taken from the table by key).
  5. Plants and test pins.
- Done (uncommitted at this point): run.ts reads the telling as built (closes, answers, lead cards by `cardWords`; no
  caption); lint content.ts reads the way in from the screens and groups a split lead's routes; types.ts `drawn` and
  `opening` documented for the new screens, `panelWords` retired; tease.ts reads drawn hints. tools/words/bible.ts
  writes bible/told.ts from the game; the bible's scenes take their lines from it (`tell`), hints moved to `drawn`
  (scratch codemod), voices/strings/optionals/collectible from the table (scratch bible-data.ts), W12's facts, hook,
  seams, limits by hand. apply.ts's bible pass removed (bible.ts does it); its test retired, bible.test.ts in its place.
- Story suite: 50 pass, 1 skipped (likeness, needs YARD_ART_RUNS). typecheck 31 clean; tools/words tsc clean; words
  tests 73 pass; census, sections, join, apply --check, bible --check pass.
- Bible defaults list (pinned in the test, for the owner): Feld no want; Act 2 hints = Act 1's (Rosa's simile cut);
  seams without a safe place and the Ball a fight after the boss (W3); road kid's "Old Tuesday sent me." refrain.
- Content: rule 9 Dot 5 looks (W13 figures); sandhog no longer carries the shift boss's name; seams list the missing
  safe place and both cold opens as fights; refrains: road kid x3.
- Committed 856417c43. Merged origin/yard-trunk 8132a6ab2 (beast's T2 bible) at f1a8db076; install clean; typecheck
  31 clean; story suite 50 pass, 1 skipped.
- Delve and beast verdicts, every rule on bible and content, against a scratch checkout: identical to the branch before
  W12 (c53898ab9); against the trunk (b10507d21, then 8132a6ab2 with beast's bible) identical but rule 10 on content
  reads one more string (the words build's protocol word, already on the branch), same findings.
- The opt-in likeness test (YARD_ART_RUNS) was stale against the words build's art and cast names: re-pinned to the
  dot_clerk pairs; the fallback example ("The Runner") is gone with the cast name. Passes with the art on disk.
- Running: pnpm game --workers 2 for four-dollars, delve, beast (logs in yard-hm-scratch/w12/game-*.log).
- Loops at f1a8db076 plus the likeness test: `pnpm game --workers 2` four-dollars 38 of 38 (256 s), `--game delve` 36 of
  36, `--game beast` 35 of 35 (each: the wiki check not run, the game names no wiki). Story check tests 50 passed, 1
  skipped; fast tests 4,111 passed, 22 skipped. No file of the built game changed (core, protocol, client, content-noir,
  sim, wiki), so the trace gate, the text digest and the owner's copy are as they were.
