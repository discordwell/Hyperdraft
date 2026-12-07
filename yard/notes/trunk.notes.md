# Trunk, first half (BUILD.md 2, U0 steps 2 to 5 without yard-core2)

Branch `yard-trunk` from `yard-hub` at 1ed105aa. Merges in order: yard-meta (edda6a69), yard-screen (a1f1edee), yard-wiki (fee5fb78). All runs at 4 workers or fewer (a tuning run measures in yard-core2).

## Progress

- 2026-12-07: started. No owner-late-notes.md.

## Step 1: the starting point (yard-hub 1ed105aa)

`pnpm game --workers 4` green: 150 test files, 3,118 tests; wiki:check 403 pages, rule coverage 167 of 185;
play-server 5 tests. Trace gate identical (101 items). wiki:build clean; the manual 11,992 words.

## Merge 1: yard-meta (edda6a69)

17 files conflicted. How each was read and resolved:

- Bible and rules.json: rule 101 heals 50% (gameplay) and rule 102 keeps the hub's last-act wording; rule 110 is
  "free to view" (hub) with Study upgrading 1 card (gameplay); rule 145 is the hub's, rule 146 the gameplay's; the
  change log keeps 11.23 (arrivals) and 11.24 (scry), in that order.
- SCHEMA 11: the hub's 10 was the one-panel scry, the gameplay's 10 the just-in mark. Every fixture moved to 11.
- hooks.ts: the hub's first person ("to pay me") with the gameplay's "one of his boys".
- game.ts, package.json: the play-server steps and the discover packages both; the run log and discover scripts both.
- sim imports: the hub's scry API (scryShown, legalAction) with the gameplay's openBeatIndex, CaseTier, build-value.
- harness-books and new-content tests: the hub's legalAction lookup and Act 1-only game, the gameplay's seeds. They
  hold on the merged rules.
- wiki behaviour and simulate (rule 139 checks): one claim shape. `order` (gameplay: the engine's order, flag swaps
  after step swaps) replaces `all` (hub); `swapsBack` is a list of pairs (gameplay: one action can replace several)
  and keeps the hub's root mapping for chains (Hale); case swaps are pairs too. The check walks the hub's chains (two
  orders, case swaps first) and asks the gameplay's "seen deciding and seen not holding". The flag odds are the
  gameplay's idea (each flag at even odds on every other even seed), drawn from a generator.
- hand run: re-recorded. The first seed that meets every check on the merged rules is 16 again; seed 19's file is gone.
- trace digest: re-recorded (101 of 101 differed: the gameplay's numbers and the hub's scry together).

Defects the merge brought, fixed with tests:

- discover looked a pilot's choice up in the observation's listed actions. The one-panel scry lists only a few
  answers, so a noir fight stopped at the first unlisted scry answer. Every lookup now goes through core's
  `legalAction`. Test: `packages/discover/test/scry-answer.test.ts` (fails before the fix).
- The simulated fights set flags at even odds by a hash of the flag's place, which set Ashworth's two flags together on
  every seed, so his second swap was never seen deciding and wiki:check failed. Test: behaviour.test.ts, "two flag
  swaps on one action" (fails on the old hash).
- The day off's Study sign said "Upgrade 1 cards." (the hub's client, the gameplay's Study of 1). Tiny; no test.

Tests that needed the merged world, not a fix in the game:

- truth/properties: a just-in enemy sits the enemy turn out, so its intent is checked by just-in.test.ts, not against
  this turn; one that falls before it acts may go by its own reaction (Act 3's Guest from Below). Both were sampled
  only once the walks covered three acts.
- truth/just-in: 360 random encounters (was 120); three acts' cases bring someone in during your turn about a third
  as often as Act 1's.
