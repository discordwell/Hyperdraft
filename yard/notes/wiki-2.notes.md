# wiki-2 notes

Second wiki agent (2026-12-03). Continue from here if this file exists.

Task: (1) `pnpm wiki:manual` -> packages/wiki/dist/manual.md, linked from the site as HTML;
(2) case pages and a flags page behind act spoiler folds; (3) run-level example format in
core examples + examples for every behaviour rule, exemptions marked with a reason;
(4) fix the site line in bible part 3 section 3.

Paths: packages/wiki, packages/core/src/examples (+ tests), packages/content-noir/src/examples,
bible 03 section 3, root package.json scripts.

## Progress
- Start: typecheck clean, wiki:check green, 158 rules, 64 covered, 9 examples (wine cellar + 8 wiki).
- Run-level example format: core/src/examples/types.ts (RunExample, RunStart board|morning|case, RunAction, RunCheck),
  run-level.ts (buildRunExampleState, runRunExample with a trace for narration, auto-labels for cards the game adds),
  checks.ts (shared encounter checks, split out of run.ts; run.ts re-exports run-level.ts so core's index is untouched).
  New encounter checks: canSpend, heatTurn, cast, stalling, nextTurn, survived, pile "habits", StepCheck "open", incoming afterBlock.
- Wiki: examples.ts views both kinds; dsl.ts (inCase etc.); examples/turn.ts, case.ts, run.ts (45 new examples).
- Manual: src/manual.ts (doc as data -> Markdown and the site's manual.html), bin/manual.ts, `pnpm wiki:manual`; build also
  writes dist/manual.md and checks it (every rule, < 12,000 words, no Act 2/3 names). ~10.9k words.
- Cases and flags: src/cases.ts (case facts, Scene sentences with the enemy claims, flag facts); pages under cases/ and flags.html,
  folded by act. Simulator records Scene tracks; claim check matches swapped actions (bug: mapping every shown Quiet back to the
  Jungle's arrival failed the Scene's true sentences; regression test in behaviour.test.ts).
- data/no-example.json: rules with no example and why (definition, authoring, content, property); checks page lists them; the
  coverage check fails on a stale entry.
- Bible 03 section 3: site line corrected (custom generator, why Astro was dropped), manual and case pages described.
- 2026-12-03 04:00: balance run added rules 159-164 and regenerated rules.json; all covered. 151 of 164 covered, 13 marked, 0 neither.
  Baseline raised to 151.

## For others (not my paths)
- yard/README.md: add `pnpm wiki:manual` to the commands table.
- core observe.ts: rule 105's lead text appends raw flag ids ("... fire_unanswered") instead of the change in words.
- protocol narrate: an enemy shown under a character's name acts as "Goon: you take 5", not "Fritz Haller"; "Heat: every enemy gains Grit." prints in a case with no enemies.
- 04:05 committed 7738b970. Then read pages as a first-time player (index, manual, a morning, stalling, the boss, Ashworth case,
  the Ragman, Double Cross, cases index, Days and leads, checks, flags) and fixed: the checks page printed "Fails" for links
  (its link check ran before the page existed; regression test in build.test.ts), starter deck listed by label instead of count,
  raw flag ids in example narration, Nightbird's opener commas, glossary repeating the term, rule 161 filed under the case track,
  "No example yet" on rules that cannot have one, boss/cold-open starts worded as "following a lead".
- 04:10 final: rules data regenerated (164, no change since 12b2f190), pnpm typecheck clean, pnpm test 80 files / 2228 tests
  pass, pnpm wiki:build green (330 pages, 53 examples, 151 covered + 13 marked), manual 10,913 words.
