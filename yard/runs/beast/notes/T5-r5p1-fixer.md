# T5 r5 p1 fixer: notes

- 2026-12-13: started. Lane = yard-trunk-lanes/harness (branch yard/beast/T5). Scratch = yard-trunk-lanes/beast/scratch/T5/r5/p1/fixer.
- Late notes read at start: LN6..LN256 (109 rows). T5-placed: LN37, LN41, LN42, LN250-LN255.
- Triage gives F1-F11 (each with a failing test in games/beast/test/probes-r5.test.ts), tuning T1-T4, open O1-O4.
- Plan: F1 typed shut/burst payloads (index.ts read/problem); F2 last-fight forfeit lands in dare run.close (floor 1 hp); F3 Bullhorn loud counts for big noise; F4 better faces for Double Up (+3 bars floor) and A Hundred Days (+draw 1); F5 Rest row a through stop (story 6.1 table: where every route meets); F6 picks only from hand; F7 converter reads what it spends (Confetti; promise 17); F8 Hype hidden until a card names it; F9 Cornered >=1 stack; F10 prized line drops "loses its next move", count line, foe heal word; F11 core kept = last copy kept + shop words.
- Also: sim soft-lock false locks (trapOf healthy vs max hp; work-undone skips turns where progress rose) -- packages/sim is gameplay lane.
- Done in lane (uncommitted): F1-F11 fixed; probes-r5 13/13 pass. Decisions: F7 rule follows words (converter reads what it spends; Confetti keeps half for non-spending readers); F5 Rest row = through stop; F11 every copy offered while another stays (triage test reworded); F2 last-fight forfeit lands at close, floor 1 hp; F10 cage drops prized "loses move" and counted line, core Words.foeRecovers "gets back"; F11 core keptNames + FenceView.kept + Words.keptWhy, text game shop line.
- Late notes re-read 2026-12-13 (no new rows past LN256).
- Sim (packages/sim, gameplay lane): stallWhy work-undone skips a turn whose module progress rose; soft-lock stillHealthy = half start hp and half max hp. Tests in packages/sim/test/{fight-ends,soft-lock}.test.ts. Beast/core/protocol/sim fast tests green; tsc clean (beast, core, protocol, sim, client).
- Next: run the T5 gate in the lane.
- Filed ask T5-kept-page (shell draws FenceView.kept). Amended synthesis.md 4 sentences. Report drafted; gate running (started ~05:35).
- Gate (first run, started 05:35): growth untrusted, strength pass, seams/board-ways pass, boss untrusted, card-words pass, count-twice pass, counts-explained fail (Fright/panic turn-raised in 1 fight via Chalk; Hype 40 fights shows 0; big noise 14/59; dares 13/53). Dare count claim moved to turn-end (contradiction gone). Next: test Hype shown only with a reader, after the gate ends.
- Hype view: readers only (Hype 59 fights, shows in 46: passes). Filed ask T5-count-money. Starting final gate run with no edits during it.
- Report drafted with decisions and open O1-O8; waiting on final gate (gate2.log).
- Final gate (gate2.log): every gate passes; bands: counts-explained fail (Fright/panic chalk, big noise, dares), dud-census/growth/boss untrusted (player cause 8.7%). Report finished.
- Late notes re-read at finish: 109 rows, none new. Done.
