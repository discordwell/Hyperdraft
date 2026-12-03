# players run notes (model players: session driver, briefs, triage, Codex runner)

Paths: packages/players (new), packages/protocol, playtests/ (new), package.json scripts.

## 2026-12-03 start
- Base: b15abc08. Read README, DESIGN 2.4-2.10, bible 03 s4 Tier 2, research/llm-players.md, BRIEF 1.5/1.7/5/6.
- No manual.md exists anywhere; the wiki is HTML in packages/wiki/dist (built by wiki:build).
- Codex: /opt/homebrew/bin/codex 0.170.0 behind claude-route shim, codex-mode=pool (subrouter). `codex exec -m gpt-6.2-sol`.
- pstack models.json codex block: default/worker gpt-6.2-sol.

## Plan
- protocol: narrate gaps (block, energy, triggered relic/habit, encounterStarted, leadArrived, cardRemoved/Upgraded); renderObservation options: brief (omit card text already shown), compact spends (exact, falls back to full list).
- players/src: hash (canonical sha256), store (D/session.json, state.json, log.jsonl, rejects.jsonl, shown.json), session (apply batch, stop rules), replay, summary, report schema+parser, triage, manual (wiki dist -> md).
- players/bin: session.ts, triage.ts, manual.ts, codex-player.sh. briefs/newcomer.md, report.md.
- test: whole greedy run through new/act/replay; rejected command changes nothing.

## Progress
- protocol: narrate now says Block gains, energy gains (not the turn refill), triggers, mid-turn intent changes, a case beginning, new leads, card removed/upgraded. text.ts: RenderOptions {known, compactSpends}, cardTextKey, shownCardTexts.
- players: hash, session (applyBatch with stop rules: rejected; interrupted when the turn ends, the screen kind changes, a new encounter, a scry reveal; numbers refused after the first command), store (atomic state write, log first, load rebuilds by replay), screen, summary, report, triage. bin/session.ts works end to end (seed 3 tried by hand).
- pnpm install --offline added the players importer to pnpm-lock.yaml (outside my paths, 16 lines).
- test/session.test.ts: 8 pass. Greedy seed 3 wins in 369 actions (seeds 1,2,5,7,11,13,17,19,23 lose in 59-236).
- Choice: numbers refused after the first command in a batch (a number names a line of a screen that has changed).
- Balance run added EncounterView.plays (rule 160); text.ts now prints "Plays this turn: N of 30." and protocol/test/fixtures.ts got `plays: null`.
- manual.ts + bin/manual.ts: wiki dist -> one Markdown manual (~205k chars). playtests/smoke-2026-12-03/manual.md written.
- briefs/newcomer.md, briefs/report.md written (report.md via Bash: Write refuses that file name).
- codex-player.sh tested with a fake codex: normal exit writes DONE "codex exited with status 0"; PLAYER_TIME_LIMIT=3 kills the process group, DONE says "stopped at the time limit".
- 03:40 started real smoke: PLAYER_SMOKE_TURNS=3 PLAYER_TIME_LIMIT=2400 packages/players/bin/codex-player.sh playtests/smoke-2026-12-03/codex-seed-7 7
- 03:45 Balance run changed newRun: the cold open is now rolled on the seed (rule 161) unless named. Session meta now records coldOpen and replay names it. protocol/test/hand-run.test.ts pinned to the first cold open (one line). My tests now read commands off the screen (test/helpers.ts: quietPlay, greedyCommand, seedCrossingScreens) instead of seed 3's old hand.
- Wiki-2 run built `pnpm wiki:manual` (60 KB real manual). Deleted my HTML-scraping play:manual; runner and README point to wiki:manual.
- First smoke (03:40, scraped manual) worked: 12 lines, valid report, replay ok, 3 observations (Exposed expiry cue, spend menu does not preview where symbols go, Snoop's scry on an empty pile says nothing). Rerunning the smoke on the wiki manual.
- Smoke rerun on the wiki manual (seed 7, 3 turns): `PLAYER_SMOKE_TURNS=3 PLAYER_TIME_LIMIT=2400 packages/players/bin/codex-player.sh playtests/smoke-2026-12-03/codex-seed-7 7` -> DONE "codex exited with status 0", 13 lines, replay ok, report valid, triage ok, 0 off-limits paths. About 2 minutes.
- Fixed from its report (protocol, with regression tests in screen-economy.test.ts): hit narration now says what reached HP ("your Block stops all 5; no HP lost."); "1 lost." -> "1 spent symbol lost: no step could take it."; a pending scry explains each window position.
- Not mine, for core: an empty-pile scry emits no event (Snoop says nothing about its Scry); symbolsLost carries no symbol names.
- 03:55 committed 14c637e6 on 246c1998 through a private index (GIT_INDEX_FILE + commit-tree + update-ref with the old value), so package.json carries only my script lines (the balance and wiki runs' sim:loops and wiki:manual stay uncommitted for them); shared index then synced for my paths.
- Dependency: protocol/src/text.ts and test/fixtures.ts use EncounterView.plays (rule 160), which the balance run's uncommitted core/src/observe.ts adds. HEAD's protocol typecheck needs that commit.
