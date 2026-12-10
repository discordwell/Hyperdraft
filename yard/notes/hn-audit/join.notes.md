# HN audit join notes

- 2026-12-10 start: read worker.md; six tables present; reading them whole.
- Read all six tables whole (first-game-rows 79, pending-rows 89, brief-late 82, second-game 37+9, saved-lessons 88, what-a-new-game-is-told 126 + per-stage). Next: verify each kept gap against checks/ and stages/ myself.
- Verified by grep/read (scratch helper yard-hn-scratch/a/jg.sh over stages/, head.md, checks/, scaffold/, roles/cast, targets, graph): summons (targets note only), tease (advisory check only), map ahead (nothing; harder-way header read), rare pity (scaffold {0,0}), hidden intent (none), undo (none), Act 1 walkover (first-turn comment only), send-up (nothing; T1 one existing game), credits (G5 audio only), services home (T2 only), styled controls (nothing), staged cards (nothing), intro pictures (T6 one picture; intro-read checks text), owner numbers (head.md dated comment only), in-world run page (nothing), wiki (loops/game.ts runs wiki:check only if manifest names one; manual.ts:155 names the first game's hero), changes.tsv read by no check, sim:coverage run by no check, no seat scratch rule, cast.ts codex draft only. Ledger check ok, 113 pending.
- Rule chosen: judgment lesson held by a line in the deciding stage's brief = none; machine-readable lesson told only in prose = pending (every-game row) or scoped (game row), tier 2.
- Conflicts found: 5.19 trim vs A6 gate; 5.23 Act 1 vs L65 spread on reference + A6 power-meets-power; 5.27 map vs T2.draft line; 5.23 intro fine vs 5.24 pictured; 5.10 vs 5.13 summons.
- Next: write lessons data + generator script in scratch, render LESSONS.md and lessons.json.
- Play copy: run/stage.ts step 4 rebuilds it at stage end (L85/L99 held by default; pending-rows right, saved-lessons and told wrong).
- Writing yard/notes/hn-audit/join.mjs: the lessons as data, row scope/holder read from rows.json, renders lessons.json and LESSONS.md.
- join.mjs written and run: 143 lessons (none 90, pending 21, scoped 18, by-hand 3, missing 11; 53 gaps: 37 tier 1, 16 tier 2); every ledger row in a lesson or the alone list (asserted). Bindings of B's gate rows checked kept. processWords exists (packages/wiki/src/player.ts:61).
- Next: review LESSONS.md whole once, then commit hn-audit/ and push.
- Gaps ordered by cost (explicit ORDER in join.mjs; tier a factor). List B sorted by the gaps it closes. Tables validated (column counts), lessons.json parses. Committing yard/notes/hn-audit/ and pushing.
