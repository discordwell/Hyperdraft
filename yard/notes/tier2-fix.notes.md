# Tier 2 fix (pilot 1) — progress notes

Task: fix D1 at root, flip its it.fails; fix missing-info/wording items hit by 2+ players
or that cost a run; no strategy advice, no balance changes. Paths: protocol, players, wiki,
core/content-noir only for a defect root cause.

## Log
- 2026-12-03: started. Read triage report notes/tier2-pilot-1.md.
- D1 fixed in core/run/leads.ts: addLead caps lastDay at daysPerAct-1 (lastOpenDay), shiftOpenLeads re-caps,
  leadInfo reads the stored day. Both it.fails in content-noir/test/tier2/lead-last-day.test.ts flipped to it, pass.
  Behaviour change to report: a lead whose lifespan ran past day 11 now goes cold on day 12 with its line; a
  consequence one (Her Employer's Letter as a late follow-up) now sets its flag before the boss, as a day-11 one did.
- Added players `replayKeys` + `play:session replay --dir D --keys` (no hash checks; reports first position drift
  and first illegal key). Baseline copy at scratchpad/base (HEAD leads.ts).
- Baseline (HEAD) key replay: 13 of 15 logs replay fully with no drift. haiku-3 drifts before line 169 and
  sonnet-3 before line 134: the boss case is now the_roofs, not sorkins_vault (an earlier commit, not D1);
  they stop at 169 and 138. After D1: identical.
- Wording/missing-info fixes in place (observation fields in core/observe.ts, rendered in protocol):
  idle action named (rule 155; random picks stay hidden, public-sample test), intent byThen statuses (rule 47),
  status notes (brief form shows once), [cannot play: why] via core encounter.cannotPlay, parseCommand reasons,
  narration: Fill/Floor/Hunch wilds lost, Fill placements, Rags actor+pile, relic drawn at random, flag meanings,
  board: sameCase, pushedOutNext, mustFollow; study ends line; drunkStays + stays-0 line; Stalling "ever" wording;
  Scene swaps named by shown intent (core ops/swapAction.ts); manual: "This build" line + Act 1 Scenes table.
- Tests: protocol/test/tier2-pilot-1.test.ts (18), wiki manual tests (+2), players replayKeys test; updated
  protocol fixtures + 5 wording pins; core calendar + content-noir board-truth updated for D1 (outside paths, minimal).
- Full suite failures seen that are not mine: load timeouts (vocab-tier0, lint 8 samples, players cli) pass alone;
  client typecheck error requestAnimationFrame (client run in progress).
- Final checks (2026-12-03): pnpm typecheck clean; pnpm test 106 files, 2448 tests pass; pnpm wiki:build all ok
  (manual 11546 words, 18 sections). Observe cost +2% (72.0 vs 70.7 us over opus-3's 221 states).
- Key replay after all fixes: same as baseline. 13 logs replay to their last line with no position drift;
  haiku-3 drifts before line 169, sonnet-3 before 134 (boss case the_roofs, not sorkins_vault: the review's
  variant order, already at HEAD), stopping at 169 and 138.
- Lead narration vs the logs: D1 changes only "open until day 12/13" -> 11 on arrivals, and adds a
  "goes cold and is gone" line at day 12's start for those leads (codex-1, codex-2, haiku-1, haiku-2, opus-1,
  opus-2, opus-4, sonnet-1, sonnet-3, sonnet-4). No flag or boss change. Consequence->vanish lines in codex-3,
  haiku-2, opus-1, sonnet-1 are HEAD's (R15), the same in the baseline copy.
