# discover: the strategy-discovery player (notes)

Branch `yard-meta` (cut from `yard-core2` 2562539f on 2026-12-06). Append-only
working notes. The result is in section "Report" at the end once it exists.

## 2026-12-06 start

Task: a tool, generic to any content package on this engine, that plays a game
nobody explained to it and reports what a strong player would learn. Proven on
a planted synthetic package, then run on Four Dollars Act 1 on Hard.

Read first: `docs/yard/harness/audit-players.md` (methods A to M, tests 1 to 7),
`owner-ledger.md`, `audit-tools.md`, `audit-process.md`.

Baseline measured here before any change (`sim:runs --skill expert --hard
--runs 80 --workers 4`, dev[0..80), content 2562539f): 63 of 80 won Act 1
(79%); 1.10 s a run a thread. Deaths: sorkins_vault 6 of 17, the_ledger_cage 7
of 53, the_roofs 2 of 8 (the three boss variants), one each at
ninth_street_shakedown and wine_cellar. Elite big_sals_back_office is entered
79 times of 80 and never lost. Most fights are won on the case track ("by
symbols"), boss fights last 9 to 10 turns.

Plan:

- `packages/discover` (`@yard/discover`): lab, masks, values, pairs, search,
  between-fight actions, gap, regret, report; `bin/discover.ts`.
- `packages/content-plant`: a generated package with hidden answers.
- No content id or name in `packages/discover`; a test scans for them.
