# T2 r2 p0 referee: notes

- Started. No prior notes. Read worker.md, brief, late-notes LN1..LN14, run.json, verdicts/T2.json, revise.md + revise notes.
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay
- Plan: read r1 referee, synthesis.md, bible story.ts, game.json, manifest change, tests, asks; run the gate to a scratch runs dir; check LN14 (1)-(7) one by one; table the owner rows.
- Read r1 referee (5 findings, 4 readings), synthesis.md (r2), bible diff, game.json, manifest.ts change, tests, asks (T2-stop-page filed).
- Ran from the lane: gate to scratch runs: 13/13 pass (gates dates-agree, pieces, spine-must). vitest games/delve/test + packages/core: 361/361. tsc delve + core: clean.
- Lane paths: packages/core/** and games/delve/bible/** are gameplay's (lanes.ts lanePaths); game.json listed in game lanes. All readers of game.json go through parseManifest except brief/generate.ts (lenient JSON.parse) and guard.ts (reads lanes only). hook key safe.
- Probe (dealRun, seeds 1..1000): hints before the statement per run: strictly rising in 474/1000; act3 <= act2 in 437; act3 < act2 in 58. Bible-wide 3,4,5 (the check's count). Pip found (a2.friend) 616; else the ending panel.
- Findings so far: (a) 6.2 says the raise is in the act's house scene, from what was dug; a1.house is day 0.7 before the first dig, and sample run 1 says "first thing". (b) threads test holds Pip via names.people only; dropping the panel line keeps it green. (c) Act 3 dark line: nothing shows what it will do (hidden intents in Act 3 on the spine) vs L8 default telegraphed intents; lampstone overlaps the colour piece.
- Late notes reread: LN1..LN14, no new rows.
- Probe threads: r1 bible -> unaccounted ['friend'], hints 3,4,2; r2 -> [], 3,4,5; r2 with the Pip panel line removed -> [] (test still green: guards names.people only).
- research.md "Belongs to one game": row for Backpack Hero/Battles lists Whetstone; delve's whetstone "sets an edge on the tool beside it" is that game's exact use (adjacent weapon buff). Revise's 10 calls it a plain word and does not cite the row: LN7 partly contradicted. Row "The Lantern, the Vault-City | As We Descend": section 10 does not cite it for "the lampstone lantern" (web search could not confirm the use).
- Row "light meter and its torch as a party resource | Darkest Dungeon": light-spend is LN14's; T3 must make it delve's own rule (open, T3's).
- Late notes reread: LN1..LN14, no new rows. Next: write report.
- Report written: results/T2/r2/p0/referee.md. Final late-notes read: LN1..LN14, no new rows. Finishing.
