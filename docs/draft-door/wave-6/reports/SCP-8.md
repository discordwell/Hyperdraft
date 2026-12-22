# SCP-8 report: a person plays either faction; the bar read per faction; the swap not made

Branch `hd-w6/SCP-8`, cut from `hd-w6-all` at `b536b3938bb97a92b379ffd7048b9f14e968a22c` (CORE-4 and CORE-5 merged, with every early unit of wave 6). Brief: `docs/draft-door/wave-6/SCP-8.md`. Scratch: `<scratch>/hd/w6/SCP-8/` (notes, tools, every run's JSON, the walks and recordings). The Mac was force-restarted twice during the unit (2026-12-17 about 06:59Z and 09:02Z); nothing committed was lost: the one step uncommitted at the first (step 6) was finished and proved after it, and the bar runs and the first whole-suite run carried on by themselves on the suite box through the second.

**Verdict.** Part A (what a person meets) is built and proved. Part B was run: the bot was tuned (steps 8 to 10), frozen (step 11) and measured (step 12). The bar is **not met**: criterion 3a fails for the Foundation: against random-legal over 1,000 held-out pairs it won 0.853 [0.831, 0.875] of its games, against 0.95 needed ("The bar"). So, as the brief orders, Part C (steps 13 and 14, the swap and the deletions) is not done; the legacy bot stays seated. Step 14.6 (`new-set.md` and the tool-path baseline) did not depend on the swap and is done.

## What a player and a caller see now

- **Either faction.** The Draft page lists the ten SCP decks for each seat, in Foundation and Insurgency groups. The person sits in the faction of the deck they pick; the bot gets their pick of the other faction, or that faction's first deck. Two picks of one faction are refused at `/create` with a reason the Draft page shows ("Pick the bot an Insurgency deck: you play the Foundation", or the Foundation one), and no session is left.
- **The Insurgency's run.** At each rezzed layer the person's own run can break, the banner asks "Break <layer>?" with the server's two offers ("Break <layer>: N Cells", "Let <layer> fire"), and the layer is lit. The server no longer breaks for a person.
- **Refusals in the board's words.** "Not enough Funding" (Foundation) or "Not enough Cells" (Insurgency), in the offers, the refused requests and the engine's verbs. No reason in `src/engine/scp*.py` says "credits".
- **Flavor off the hover.** Honeypot Cell's text is "TRAP. On access, deal 3 damage." and the Black Lodge Cell's "Identity. Begin with 1 extra Cell; your mill effects trash +1 card each."; each removed clause is the card's `flavor`, shown only in the Inspector (right-click).
- **Watch shows SCP.** "Watch Bot vs Bot" is offered for SCP; `/bot-game` plays SCP through the SCP mode, each seat's own bot answering that seat's decisions, a pause of `spectator_delay_ms` before each bot action, a replay frame per turn; the Watch lobby draws its row.
- **No peeking.** A state with no viewer (a spectator, `GET /api/match/<id>/state` without `player_id`, a replay frame) is the public view: no hand, every face-down card `[FACE-DOWN]`, face-down assets redacted, no `foundation_reachable`.
- **A legacy run asks a person's Foundation for its sentry's breaker** (beyond the brief's step 7; see "As built").
- **The new bot** (ladder only, not served): the Foundation contains the moment it can and weighs the Insurgency's best reply at half. `scp.infiltrate` takes `neutralize_policy`. `/new-set`'s SCP row names `scripts/ladder.py`.

## Commits (in order)

| Commit | Step | What |
|---|---|---|
| `bc1eda539` | 8 | the ladder's SCP driver passes each decision's kind and turn to CORE-4's meter (a whole turn is read) |
| `b14985c57` | 1 | a person plays the faction of the deck they pick; the refusal; the Draft lists; the rules sheet's lines 3 and 17 |
| `ae164ebe5` | 2 | a person's run asks the person at each rezzed layer it can break |
| `6da360f8b` | 3 | a refusal for money names the board's money |
| `653288973` | 4 | a state with no viewer is the public view |
| `283835f96` | 5 | Honeypot Cell's and Black Lodge Cell's flavor leaves their rules text |
| `5557ea7cf` | 6 | `/bot-game` plays SCP through the SCP mode, paced; Draft offers Watch |
| `2f3c4e1b9` | 7 | `infiltrate` asks a neutralize policy |
| `3bff99902` | 16 | the walk plays an Insurgency person; `CORPUS_SEEDS` adds 100 |
| `fb33d7723` | 9, 10 | the Foundation contains the moment it can (`plans.contain_first`); `TrapGuard` kept; CORE-5's docstring words |
| `b939f27c1` | 15 | `ARCHITECTURE.md:101`, `:103` |
| `99d8a6ae9` | 7 (wider) | a legacy run asks a person's Foundation which breaker its sentry trashes |
| `2026c9d6d` | 8, 10, 11 | the Foundation's threat at half weight; `BUDGETS` read on the meter and kept. **The frozen commit** of `src/ai/scp/*` |
| `a04b0ef6b` | 14.6 | `new-set.md`'s SCP lines name the ladder; the baseline's SCP line goes |
| `07698c719` | 4 | the spectator test of `tests/test_scp_client_fields.py` reads the public view (the first whole-suite run found it) |
| `e16c2b254` | 3, proof 7 | the refusal tests name no retired wording, so proof 7's grep prints nothing |
| this report's commit | 17 | this report |

## Files changed (cut to head, lines added, removed)

| File | + | − |
|---|---|---|
| `.claude/commands/new-set.md` | 2 | 2 |
| `ARCHITECTURE.md` | 2 | 2 |
| `frontend/src/components/game/SCPParts.tsx` | 6 | 3 |
| `frontend/src/data/rulesSheets/scp.md` | 2 | 2 |
| `frontend/src/draft/scp.test.tsx` | 99 | 0 |
| `frontend/src/draft/scp.ts` | 19 | 18 |
| `frontend/src/hooks/useSCPGame.ts` | 7 | 0 |
| `frontend/src/pages/SCPGameView.test.tsx` | 95 | 4 |
| `frontend/src/pages/SCPGameView.tsx` | 15 | 6 |
| `frontend/src/test/corpus/scp.test.tsx` | 5 | 2 |
| `src/ai/scp/bot.py` | 37 | 24 |
| `src/ai/scp/plans.py` | 34 | 8 |
| `src/ai/scp/registry.py` | 5 | 4 |
| `src/ai/scp_adapter.py` | 8 | 5 |
| `src/cards/scp/foundation.py` | 2 | 1 |
| `src/cards/scp/insurgency.py` | 2 | 2 |
| `src/engine/scp.py` | 11 | 6 |
| `src/engine/scp_actions.py` | 3 | 3 |
| `src/server/modes/scp.py` | 67 | 45 |
| `src/server/routes/bot_game.py` | 22 | 14 |
| `src/server/routes/match.py` | 29 | 14 |
| `tests/ai/scp/test_bot.py` | 24 | 0 |
| `tests/fixtures/tool_paths_baseline.txt` | 0 | 1 |
| `tests/play/test_walk_scp.py` | 18 | 11 |
| `tests/test_scp.py` | 34 | 0 |
| `tests/test_scp_bot_game.py` | 131 | 0 |
| `tests/test_scp_client_fields.py` | 7 | 4 |
| `tests/test_scp_refusals.py` | 34 | 0 |
| `tests/test_scp_server_client.py` | 149 | 1 |
| `tests/test_scp_server_seats.py` | 111 | 0 |
| `tests/test_scp_server_turns.py` | 41 | 1 |
| `docs/draft-door/wave-6/reports/SCP-8.md` (new) | 437 | 0 |

## Proofs

Python from the worktree root with `PYTHONPATH=.` under `nice -n 10` on this Mac (load 13 to 55), client from `frontend/` with a scratch `cacheDir` config and `--minWorkers=1 --maxWorkers=2`, the ladder on the suite box at its low priority, two shard processes at a time.

### 1. Each regression test fails at the cut and passes at the head

Each cut run reverses only that step's source change in the worktree (`git diff b536b3938..HEAD -- <files> | git apply -R`), runs the test, then `git checkout -- <files>`; `git status --short` was clean after each.

| Step | Test | Source reversed | At the cut | At the head |
|---|---|---|---|---|
| 1 | `tests/test_scp_server_seats.py` (5 ids) | `routes/match.py`, `modes/scp.py` | `5 failed in 31.10s` | `5 passed` |
| 2 | `test_a_person_insurgency_is_asked_to_break_a_rezzed_layer_and_letting_it_fire_ends_the_run[break, decline]` | `modes/scp.py` | `AssertionError: the person decides the break` / `assert SCPDecision(..., kind='main') == SCPDecision(... kind='break')`, `2 failed` | `2 passed` |
| 3 | `test_a_refusal_for_money_names_the_seats_money`, `test_no_reason_in_the_scp_engine_says_credits`, `test_a_persons_refusal_for_money_names_the_board_s_money` | `engine/scp.py`, `engine/scp_actions.py` | `assert 'Insufficient credits' == 'Not enough Funding'`, `3 failed` | `3 passed` |
| 4 | `test_a_state_with_no_viewer_is_the_public_view` | `modes/scp.py` | `AssertionError: SCP-2451 Sentient Lockbox` (named in the no-viewer JSON), `1 failed` | `1 passed` |
| 5 | `test_honeypot_cell_and_black_lodge_cell_carry_flavor_apart_from_their_rules` | the two card files, `modes/scp.py` | `assert 'TRAP. Dresse...eal 3 damage.' == 'TRAP. On acc...eal 3 damage.'`, `1 failed` | `1 passed` |
| 6 | `tests/test_scp_bot_game.py` (4 ids) | `routes/bot_game.py`, `modes/scp.py` | `assert 0 == 14` (no frame per turn: the generic loop ran), the picks not seated by faction, `{0} == {1.5}` (no pause), `4 failed` | `4 passed` |
| 7, wider | `test_a_bot_run_that_meets_the_persons_rezzed_sentry_asks_the_person_which_breaker_it_trashes` | `modes/scp.py`, `scp_adapter.py`, `engine/scp.py` | `AssertionError: the bot's turn stops at the person's choice`, `1 failed` | `1 passed` (with the rest of `test_scp_server_turns.py` and `test_scp_server_client.py`: `28 passed`) |
| 10 | `test_the_foundation_contains_the_anomaly_it_advanced_to_its_threshold_before_its_turn_ends` | the `contain_first` call in `Bot.decide` | `AssertionError: (7, 'gain')`, `1 failed` | `1 passed` |
| 13 | the event loop while a bot thinks | not built (Part C) | | |

### 2. The tests

- The box's whole suite (it holds every file of the brief's proof-2 command): see proof 10.
- On this Mac, at `e16c2b254`: `python3 -m pytest -q -p no:cacheprovider tests/test_scp*.py tests/ai/scp tests/ai/core/test_bench.py tests/test_tool_paths.py tests/test_doc_paths.py` → `469 passed`. `python3 -m pytest -q -p no:cacheprovider tests/play/test_walk_scp.py tests/server/test_client_state_snapshots.py -k scp` → `5 failed, 24 passed`: exactly the five changed on purpose (`test_the_committed_corpus_is_a_fresh_walk[61]`, `[5]`, `[100]`, `test_the_corpus_folder_holds_its_seeds_only`, `test_client_state_matches_recording[scp]`).
- The brief's whole proof-2 command on this Mac was started at `a04b0ef6b` and cut off by the restart at 09:02Z (26% done); see "What this brief asked that I did not do".

### 3. The client

- The brief's file list (`src/pages/SCPGameView.test.tsx src/test/corpus/scp.test.tsx src/draft src/pages/WatchLive.test.tsx src/components/draft`), read in the whole client run below and in runs of single files while building: every test passes but `draft.test.tsx`'s "SCP decks" test (named under "Changed on purpose"). `SCPGameView.test.tsx`: `33 passed`; `src/draft/scp.test.tsx`: `4 passed`; the corpus on the head's walk (`SCP_CORPUS=<scratch>/hd/w6/SCP-8/corpus.head`): `1 passed` (148 states).
- The whole client suite once: `Test Files 2 failed | 84 passed (86)`, `Tests 2 failed | 929 passed (931)`; the two are `draft.test.tsx` > "SCP decks" and `rulesSheets/scp.test.tsx` > "SCP rules sheet" > "teaches the turn, …", both flipped on purpose by step 1 (their new expectations below).
- `npx tsc --noEmit` → exit 0. `npm run build -- --config <scratch>/vite.scp8.config.ts --outDir <scratch>/dist --emptyOutDir` → exit 0 (`✓ built in 50.42s`). `ls -laT hd-bots/frontend/node_modules/.vite` before and after: identical.

### 4. The bar

Below ("The bar").

### 5. Positions

At the frozen commit `2026c9d6d` (`src/ai/scp` has not changed since; `git diff 2026c9d6d..HEAD -- src/ai/scp` is empty): `tools/positions.py` on the box, every position of `tests/ai/scp/puzzles.yaml` at Hard over bot seeds 0 to 4 and at Regular seed 0 with the twin rule: `FAILED 0 []`, 114 of 114 (run `t7`, and again in the bar's job list: `FAILED 0 []`). `python3 -m pytest -q -p no:cacheprovider tests/ai/scp/test_bot_puzzles.py` is inside proof 2's `469 passed` (Hard, seed 0).

### 6. End to end through the server, each tier

`<scratch>/hd/w6/SCP-8/tools/e2e.py` (a scratch script on `tests/play/walk.py`): a seeded person's match per faction at Regular (`medium`) and Hard, through `create_match`, `/start`, every offered request and the bot's turn task, to its end; the walk fails on a refused enabled offer, a swallowed exception, a stuck decision or no end:

```
medium seed 2: person foundation, {'over': True, 'winner': '#3', 'actions': 49, 'refusals': 43, 'turn': 22}
medium seed 101: person insurgency, {'over': True, 'winner': '#3', 'actions': 44, 'refusals': 22, 'turn': 18}
hard seed 2: person foundation, {'over': True, 'winner': '#3', 'actions': 29, 'refusals': 24, 'turn': 14}
hard seed 101: person insurgency, {'over': True, 'winner': '#3', 'actions': 44, 'refusals': 22, 'turn': 18}
threads left besides the main one: []
sessions left: 0
```

The bot seated is the legacy bot (Part C not done). ("refusals" counts the disabled offers the walk sends on purpose, each refused with its own reason; no enabled offer was refused.)

### 7. No caller is left

Not met, since Part C is not done. At `e16c2b254`: the first grep prints 91 lines in 17 files (the cut's 90, and `tests/test_scp_bot_game.py`'s spy); the second 16; the third 18; `git grep -n "Insufficient credits" -- src tests frontend/src` and `git grep -n "supports Pokemon and SCP" -- .claude` print nothing. `TrapGuard` stays (step 9), so its grep was not run.

### 8. The server imports

`python3 -c "import src.server.main"` → exit 0.

### 9. Lint

`ruff check --select F --output-format concise` on each edited and new Python file: 0 findings in each but `tests/test_scp.py`, 2 at the cut and 2 at the head (the same two).

### 10. suite_diff

At `e16c2b254` (the last code commit; this report's commit adds only this file), made on the suite box by `<scratch>/hd/remote_suite.sh` with `SUITE_TOOLS=<scratch>/hd/base6b`, against the coordinator's base files of the cut (`base6b`, `b536b3938`, pytest's last line `350 failed, 20118 passed, 223 skipped, 155 xfailed`). The head's run: `355 failed, 20138 passed, 223 skipped, 155 xfailed, 50 warnings in 2637.05s`. `python3 <scratch>/hd/base6b/suite_diff.py <scratch>/hd/base6b/base.xml <scratch>/hd/w6/SCP-8/after.xml --direct <scratch>/hd/base6b/base_direct.txt <scratch>/hd/w6/SCP-8/after_direct.txt` (no test file deleted, so no `--deleted`):

```
CHANGED  tests.play.test_walk_scp::test_the_committed_corpus_is_a_fresh_walk[5]: passed -> failure
CHANGED  tests.play.test_walk_scp::test_the_committed_corpus_is_a_fresh_walk[61]: passed -> failure
CHANGED  tests.play.test_walk_scp::test_the_corpus_folder_holds_its_seeds_only: passed -> failure
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[scp]: passed -> failure
MISSING  tests.test_scp_client_fields::test_a_spectator_sees_the_foundation_view_with_the_threshold (was passed)
NEW      tests.play.test_walk_scp::test_the_committed_corpus_is_a_fresh_walk[100]: failure
NEW      ... 25 more ids, every one passed (the ids added, listed below)
20846 base ids, 20871 after, 31 differences
```

Every difference is allowed: the four CHANGED and the failing NEW id are the recording and corpus changed on purpose; the MISSING id is the replaced spectator test (its replacement is among the 25 NEW passed); the direct-run files show no difference. No other mode's recording moved. Flakiness: the four CHANGED ids and `[100]` run twice at the head on this Mac fail both times (`5 failed, 2 passed` twice), and twice at the cut (the source, `tests/play/test_walk_scp.py` reversed in the worktree) pass both times (`6 passed` twice): none is flaky. The first whole-suite run, at `a04b0ef6b`, also flipped `tests.test_scp_client_fields::test_a_spectator_sees_the_foundation_view_with_the_threshold` (passed → failure); `07698c719` replaced it, and a second run at `07698c719` gave the head's result.

## The bar

Read per faction, every run at the frozen commit `2026c9d6d` on the suite box (two shard processes at its low priority; load 2 to 3), sharded by a scratch wrapper around `bench._play_one` and merged by a scratch merger with bench's own `bootstrap`, `deck_table`, `_fire`, `_balance` and `POINTS` (`tools/shard.py`, `tools/merge.py`). The merger was not proved against a 4-pair `bench.run` JSON (the brief's check was not made); it calls bench's own functions on the shards' game records, in pair order.

**Seeds, declared in `notes.md` before the first bar run** (step 11): criterion 1's Foundation run, run seed 1; the Insurgency's, run seeds 1, 111, 112, … in order until 100 discordant deals (1 and 111 to 115 queued); 3a, run seeds 1, 111, 112, 113, 114 (1,000 pairs); 3b and the floor, run seed 1; positions, Hard bot seeds 0 to 4 and Regular 0; §4.8's deal, 1014. Tuning used run seed 101 only.

| Criterion | Run | Result | Verdict |
|---|---|---|---|
| 1, Foundation | `hard-foundation` against `legacy`, 200 pairs, run seed 1 | 0.695 [0.659, 0.733]; 274 won, 118 lost, 8 drawn at the turn cap, 0 errors. `ladder.py bar --vs-legacy`: "pass 1 against legacy … needs >= 200 pairs, share >= 0.600, lower bound >= 0.550" | **pass** |
| 1, Insurgency, discordant deals | `hard-insurgency` against `legacy`, 200 pairs each, run seeds 1, 111, 112, 113 (114, 115 queued beforehand) | at 100 discordant deals (after run seed 113): 115 discordant, the new Insurgency won 109 = **0.948**; paired difference (new − legacy, over 800 deals) 0.129 [0.105, 0.154]. All six seeds: 172 discordant, 159 won = 0.924; 0.122 [0.102, 0.143] over 1,200 deals. Plain pair shares 0.540 to 0.568 (the 0.57 ceiling SCP-7 named) | **pass** |
| 2 | the deck tables of both criterion-1 runs (every Insurgency run seed) | no deck flagged by Holm at 5% in any of the 7 runs | **pass** |
| 3a, pooled | `hard` against `random`, 200 pairs on each of run seeds 1, 111, 112, 113, 114 | the Foundation won **853 of 1,000 = 0.853 [0.831, 0.875]** (lost 67 by liberation, 57 by collapse, 1 by Total Breach; drew 22 at the turn cap); the Insurgency won **989 of 1,000 = 0.989 [0.982, 0.995]** (lost 11 by burnout). Per run the paired share was 0.930, 0.928, 0.935, 0.925, 0.915; pooled 0.927 [0.916, 0.938] | **fail** for the Foundation, pass for the Insurgency |
| 3b | `hard` against `regular`, 200 pairs, run seed 1 | 0.535 [0.503, 0.569]. Hard's Foundation won 49 of 200 (2 drawn) against Regular's Insurgency, where Regular's Foundation won 36 against Hard's Insurgency; Hard's Insurgency won 164, Regular's 149 | **fail** (needs 0.55 and a lower bound above 0.50); may stay open (§4.13) |
| 4 | the positions at the frozen commit | every blunder position, 13 of 13 play-well positions, the twin rule, `scp-drlight-hq-lock`, at Hard over bot seeds 0 to 4 and at Regular: 114 of 114 checks | **pass** |
| 5 | every bar run, the meter | 0 errors in 5,600 games; no game at the decision cap (most bot calls in a game 375, under 572); 34 at the turn cap. On the reference machine (the meter's conversion, read on the box): the Hard Foundation's whole turn p95 284 to 316 ms (max 461), the Hard Insurgency's 215 to 453 ms (max 3,757 ms, one turn of 6,226 in 3a); any other Hard decision p95 86 to 100 ms | **pass** |

**Verdict: the bar is not met** (criterion 3a, the Foundation). Part C is not done.

The Foundation's run by faction (criterion 1): in game 0 of each pair the new Foundation met legacy hard's Insurgency and won 102 of 200 (burnout 67, containment 35; lost 78 by liberation, 9 by collapse, 3 by Total Breach; 8 drawn at the cap); in game 1 legacy hard's Foundation won 28 of 200 on the same deals. Per deck (A's paired share, pairs, pairs above and below 0.5): Site-19 Containment 0.590 (36, +7 −0), Black Queen Cell 0.705 (50, +24 −3), Containment Breach 0.680 (50, +19 −1), Black Lodge Cell 0.670 (50, +20 −2), Discordwell's Gambit 0.725 (50, +24 −1), Black-File Bait 0.653 (36, +14 −3), Recontainment 0.688 (32, +13 −1), Sentry Aggro 0.758 (32, +17 −0), Dr. Light's Special 0.727 (32, +18 −2), Black-Site Interrogation 0.773 (32, +18 −1). In the Insurgency's runs the lowest deck share was 0.484 (Sentry Aggro, run seed 114, 32 pairs, +0 −1, p 0.5).

**The discordant reader** (`tools/discordant.py`): in a pair both games play one deal against legacy hard's Foundation in seat 0; the game whose record has `bots[1] == "hard-insurgency"` seats the new Insurgency (game 1), the other legacy hard's (game 0, `bots[1] == "legacy"`); the reader asserts one of each per pair and one `seed` and `pairing` per pair. Its planted check (`--planted`): ten planted deals, six discordant, every one won by the new seat → `share 1.0`; swapped → `share 0.0`; "planted check passed".

**The floor** (`regular` against `regular`, 200 pairs, run seed 1): 0.502 [0.480, 0.525], an interval of half-width 2.2 points against the binomial 4.9: pairing narrows it. The Foundation won 69 of 400 games.

**§4.8's deal** at the frozen commit, `build_match(1014, "SCP_blacksite_interrogation", "SCP_black_lodge_cell", hard, hard)` with bot seeds 1 and 2 (`tools/deal1014.py`): the Insurgency won by foundation_collapse at turn 16 (44 and 36 bot calls). It ends.

**Costs on the box** (CPU-s a game): criterion 1's Foundation run 3.7; 3a 5.4 to 5.7; the Insurgency's runs 1.1 to 1.2; 3b 6.4; the floor 4.1; 5.45 CPU-hours for the bar's 5,600 games, 2 processes at a time.

## Step 0's probe table, at the cut and at the head

`tools/probes.py` (and probe 6 over `/bot-game` seeds 11, 12, 13), at the cut and at `07698c719`:

| Probe | At the cut | At the head |
|---|---|---|
| `create_match` with `player_deck_id="SCP_black_lodge_cell"`, `ai_deck_id="SCP_site19_containment"` | the person is `player_ids[0]`, the Foundation, with Site-19 Containment; the bot the Insurgency with Black Queen Cell | the person (still `player_ids[0]`) is the Insurgency with Black Lodge Cell; the bot the Foundation with Site-19 Containment, first in the turn order |
| two Foundation decks | the person's kept, the bot's replaced by Black Queen Cell, no word | 400 "Pick the bot an Insurgency deck: you play the Foundation" |
| a Foundation at 0 Funding: Advance's offer, its request, `scp.advance` | "Insufficient credits" ×3 | "Not enough Funding" ×3 |
| an Insurgency at 0 Cells: a cost-1 play, `scp.play_card` | "Insufficient credits" ×2 | "Not enough Cells" ×2 |
| `get_client_state(None)` of a seeded match | `me` the Foundation with its six hand cards named; the face-down Lockbox and Blast Door named; `foundation_reachable` 23; `GET /state` without `player_id` names the Lockbox | `me` the Foundation, `me.hand` None, no hand card, Lockbox or Blast Door named; `foundation_reachable` None; `GET /state` names no hidden card |
| `HONEYPOT_CELL.text`, `BLACK_LODGE_CELL.text` | the flavor clauses in the text; no `flavor` | rules only; `flavor` "Dressed as a fat Euclid." and "Deny the Foundation its containment supply." |
| a person Insurgency's run at a rezzed Blast Door it can break | the stand-in broke it, the Lockbox was freed, the decision back at `main` | the decision is the person's `break`; `scp.legal` holds `break:<door>` and `decline:<door>`; the Lockbox still in its cell |
| `/bot-game` SCP (seeds 11, 12, 13) | `run_turn` called 23, 14, 23 times; `run_game_loop` 0; seed 12's one rez asked of the module's `foundation_rez_policy` by the Insurgency's run | `run_turn` 0; `run_game_loop` once each; every rez asked through the Foundation seat's adapter (seed 12: one rez stop met, through it); 24, 15, 24 frames |
| `frontend/src/draft/scp.ts` | `watchBot: false`; four decks | `watchBot: true`; ten decks |
| `scp.infiltrate` at a sentry against a 2-breaker rig (Sniper Nest) | no policy parameter; the oldest trashed | `neutralize_policy` asked with both ids; the newest it named trashed |

## As built

### The faction pick (step 1)

- **The server's rule** (`src/server/routes/match.py`, the SCP branch). Person against bot: the person's deck is `player_deck_id` when it names any SCP deck, else the first Foundation deck; the person plays that deck's faction. The bot's deck is `ai_deck_id` when it names a deck of the other faction, else that faction's first deck. When `ai_deck_id` names a deck of the person's own faction, `/create` removes the session it made and answers 400. Bot against bot through `/match/create` keeps its draw (seat 0 the Foundation).
- **The refusal's words**: "Pick the bot an Insurgency deck: you play the Foundation" and "Pick the bot a Foundation deck: you play the Insurgency" (10 words each). `api.ts` throws the `detail`, and the Draft page shows it (`frontend/src/draft/scp.test.tsx`).
- **The seats** (`modes/scp.py`, `setup_game`). The Foundation is the seat whose recorded deck is a Foundation deck (else the first seat whose deck is not an Insurgency deck); `setup_scp_game` puts it first in the turn order, so a bot Foundation plays its turn 1 inside `setup_game`, before the person's first state.
- **The Draft lists** (`frontend/src/draft/scp.ts`): "Your deck" and "Bot's deck", each the ten decks with `group: 'Foundation'` (Site-19 Containment, Black-File Bait, Recontainment, Sentry Aggro, Dr. Light's Special, Black-Site Interrogation) or `'Insurgency'` (Black Queen Cell, Containment Breach, Black Lodge Cell, Discordwell's Gambit); the initial picks stay Site-19 Containment and Black Queen Cell; the blurb lost "You play the Foundation."; `difficulties` stays Regular and Hard.
- **The rules sheet**, line 3: "You play the faction of the deck you pick; the bot plays the other. The **Foundation** moves first and wins at …; The **Chaos Insurgency** wins at …"; line 17: "A layer goes face-down where you play it, on a cell or a central, and works only once **rezzed**. When a run reaches it, you choose whether to rez it and pay from your Funding."

### The person's break (step 2)

- **Offers**: at a person's break stop `scp.legal` holds `break:<layer>` ("Break Blast Door: 2 Cells") and `decline:<layer>` ("Let Blast Door fire"), each sent as `SCP_ACTIVATE` with its id (SCP-5's rule for answers). `_person_decides` counts every decision of a person's seat; `_answer` answers only a bot's; the docstring's "one exception" sentence is gone.
- **The prompt**: `promptOf` gives "Break <layer>?" (the layer looked up in the opponent's cells and centrals by `run.layer`; "Break this layer?" when it is hidden); the two offers show as banner buttons (amber for break, slate for decline); the run's cell and layer are lit as at a rez.
- **Frames checked** (`SCPGameView.test.tsx`, "SCPGameView for an Insurgency person, on states the server sent"): two `scp` payloads taken from a served match (`/create` with Black Queen Cell against Site-19 Containment, seed 4; `tools/frames.py`): at the main decision every Foundation cell shows an enabled Run, the offers list a run per cell and per central, Run sends `SCP_INFILTRATE`, a breaker plays from hand, the banner reads "Your turn"; at the break stop the banner reads "Break Blast Door?", the layer and its cell are lit, End turn is gone, and each button sends its offer.

### The no-viewer payload (step 4), per field

| Field | With no viewer |
|---|---|
| `me`, `opponent` | the Foundation and the Insurgency, as before (the read-only board keeps its shape) |
| cells, centrals (`public_board(state, None)`) | every face-down anomaly and layer `[FACE-DOWN]`, `hidden`; heat and `rezzed` public; a rezzed layer shows its face |
| `hand` (both seats) | `None`; `hand_count`, `deck_count`, `discard_count` kept |
| `assets` | redacted by `card_hidden_from(..., None)`: a face-down asset is `[REDACTED]` |
| `rig`, `contained`, `identity`, `hand_limit` | as before (all public) |
| `foundation_reachable` | `None` |
| `viewer_faction` | `None` (it read the Foundation before) |
| `legal`, `your_turn` | empty, false (unchanged) |

A seat's own viewer is sent as before. `GET /api/match/<id>/state` without `player_id` and every replay frame (`session._record_frame` asks with no viewer) are this payload.

### The two cards (step 5)

| Card | Rules text | `flavor` |
|---|---|---|
| SCP-4011 Honeypot Cell | TRAP. On access, deal 3 damage. | Dressed as a fat Euclid. |
| Black Lodge Cell | Identity. Begin with 1 extra Cell; your mill effects trash +1 card each. | Deny the Foundation its containment supply. |

`flavor` is set on the definition in the card file (as Cats' `with_effects` sets it); `make_anomaly` and `make_identity` are unchanged. The payload sends `flavor` on a card in a hand, rig or asset list and on a cell anomaly the viewer may see, and the identity's as `identity_flavor` beside `identity`; the client carries it to `Face.flavor` and the Inspector only (never the face or its tooltip). The corpus word gate looks for both strings.

### `/bot-game`, the pacing, the lobby (step 6)

- `run_bot_game` hands `"scp"` to `session.mode_adapter.run_game_loop` with Clankers and Cats; `"scp"` left the generic `run_turn` tuple. The loop plays each turn through `_play_bot_turn` (each seat's own bot: the Foundation's adapter answers every rez, the discarding seat's every discard), records a `SCP_TURN_COMPLETE` frame per turn, and calls `finish_match` past `MAX_TURNS`.
- The SCP branch of `/bot-game/start` gives seat 0 the Foundation pick and seat 1 the Insurgency pick, whichever bot each was sent as (the Draft page sends the person's pick as bot 1); a missing pick is drawn from `deck_rng` for that faction; two picks of one faction are refused 400 ("Pick one Foundation deck and one Insurgency deck") and leave no session.
- **Pacing**: `_pause` waits `spectator_delay_ms` before each bot action bot against bot (the Draft page sends 1,500 ms); a person's match keeps `BOT_ACTION_PAUSE_S`.
- **The lobby**: a scratch vitest of `WatchLive` given an SCP `BotGameStatus` row (not committed) drew engine code SCP, both seat labels, the turn, and a `/spectate/<id>` link that navigates. The deck blurb shows what the server sends, `_format_deck_blurb`'s de-slug "Scp Site19 Containment" (a break for the owner of that shared helper, below). `WatchLive.tsx` is unchanged.

### `infiltrate`'s new policy (step 7), and the legacy run

- `scp.infiltrate(..., neutralize_policy=None)`: `neutralize_policy(foundation_record, breaker_ids) -> id`, asked when a firing sentry must pick one of two or more breakers; with none, the oldest. The docstring says served play never calls it.
- Wider than the brief: while the legacy bot stays seated it plays each run whole through `infiltrate`, so a rezzed sentry inside its run trashed the oldest breaker without asking a person's Foundation. `SCPAIAdapter.act` now passes a `neutralize_policy`; the server hands it the SCP-5 stopgap's `_PersonDecides` raise for a person's Foundation (the run waits at the sentry's stop and the person picks from `scp.legal`), and the bot Foundation's own `neutralize` otherwise. The ladder's driver passes none (its runs stay as measured).

### Step 8: costs, turn times, `BUDGETS`

Per call on this Mac at `nice -n 19`, median of 7, turns 4, 8 and 12 of three seeded random-legal games (Site-19 Containment against Black Queen Cell, Dr. Light against the Gambit, Black-File Bait against Black Lodge Cell; `tools/costs.py`), load 17 to 18, CPU ms:

| fork | `fork_world` | `PORT.legal` | `state_digest` with facts | F evaluation | F threat | I evaluation | redeal, F seat / I seat |
|---|---|---|---|---|---|---|---|
| 11.3-14.0 | 3.3-16.1 | 0.04-0.28 | 0.9-5.8 | 0.05-0.38 | 2.1-12.5 | 3.1-11.1 | 0.4-7.9 / 0.7-5.8 |

These are not comparable with SCP-7's table: the low-priority process moved between fast and slow cores within the run (the last position read `fork_world` 3.3 ms against 13-16 ms for the others, the same work), and `PORT.apply` read by subtraction came out at noise (−2.6 to 2.6 ms). One Hard plan per faction under cProfile at turn 8 to 9 (`mac.profile.txt`): Insurgency 0.29 s CPU (40 forks 0.18 s, of them `_dumps` 0.06 s; 18 evaluations 0.10 s; 27 threats 0.05 s), Foundation 0.33 s.

The bound is read through CORE-4's meter (`bench.Meter`, CPU ms converted to the reference machine): a whole Hard turn and every other Hard decision, from the decisions of each run (`tools/faction_times.py`), all on the suite box at load 1.3 to 3.1:

| Run (run seed) | Hard Foundation's whole turn p50 / p95 / max (turns) | other Hard Foundation decision p95 | Hard Insurgency's whole turn p50 / p95 / max (turns) | other Hard Insurgency decision p95 |
|---|---|---|---|---|
| hard against random, SCP-7's budgets (101) | 254 / 313 / 380 ms (507) | 95 ms | 201 / 519 / 1,867 ms (328) | 264 ms |
| hard-foundation against legacy (101) | 244 / 291 / 352 (441) | 94 | | |
| hard-insurgency against legacy (101) | | | 174 / 201 / 265 (236) | 72 |
| F 48/4/4/4, I 32/4/4/3 against random (101) | 482 / 604 / 683 (476) | 129 | 369 / 879 / 2,943 (291) | 103 |
| F 80/6/6/4, I 64/5/5/4 against random (101) | 795 / 978 / 1,135 (507) | 206 | 727 / 1,832 / 4,920 (299) | 190 |
| the frozen commit: hard-foundation against legacy (1) | 255 / 316 / 401 (2,035) | 99 | | |
| the frozen commit: hard against random (run seeds 1, 111 to 114) | 248 / 314 / 461 (9,933) | 92 | 199 / 453 / 3,757 (6,226) | 100 |
| the frozen commit: hard-insurgency against legacy (run seeds 1, 111 to 115) | | | 175 / 215 / 360 (6,108) | 73 |
| the frozen commit: hard against regular (1); Regular beside it | 234 / 284 / 326 (1,504); Regular 116 / 150 / 175 | 86; Regular 51 | 201 / 376 / 648 (1,236); Regular 94 / 152 / 351 | 80; Regular 77 |

`BUDGETS` were kept as SCP-7 set them (Foundation Hard 24/3/3/3, Regular 12/2/2/2; Insurgency Hard 16/3/3/3, Regular 8/2/2/2). The larger budgets bought nothing on the same pairs: with contain-first, 48/4/4/4 and 32/4/4/3 won 38 and 45 of 48 against random-legal where SCP-7's won 43 and 47; without it, 80/6/6/4 and 64/5/5/4 won 40 and 47 where SCP-7's won 38 and 47. Every Hard turn is far under §1.4's 3 s and the brief's 2.5 s aim, at p95 and at its max, on the reference machine. `bot.py`'s docstring records this.

### `TrapGuard` (step 9): kept

| Run | With `TrapGuard` | Without |
|---|---|---|
| the 18 positions at Hard over bot seeds 0 to 4, and at Regular seed 0 (`tools/positions.py`, the box, 114 checks with the twin rule) | 114 of 114 | 108 of 114: `scp-trap-bare-cell-one-card` and `-real` fail at Hard seeds 3 and 4 and at Regular seed 0 (both run cell 1) |
| hard-insurgency against legacy, run seed 101, the same 48 pairs | 0.542 [0.510, 0.583] | 0.542 [0.510, 0.583] (the same 96 outcomes) |

The positions do not pass without it, so it stays (the brief's rule). `plans.py`'s docstring takes CORE-5's wording and these numbers.

### Step 10: the Foundation's caution

Traces (`tools/trace.py`, the box; `hard` against `random`, run seed 101) of five games the Foundation did not win:

- pairs 0 and 30: the Foundation advanced an anomaly to its threshold with three actions and took **Gain** with the fourth (three times in each game); the next run freed it. CORE-5's per-turn cap is spent by then, and the rest of a turn is the last plan's line, then the first enabled action in `legal` order: Gain.
- pair 0: it declined every rez with 13 Funding (its run solver assumes the runner breaks every layer it can pay for).
- pair 13 (Sentry Aggro) and pair 25 (Site-19 Containment, a turn-cap draw): it never installed an anomaly (Site-19 held four, with 167 Funding at turn 61): the threat frees any stage a rig with breakers of every type can reach.

Candidates, each on the same 48 pairs of run seed 101 (`tools/c1.py` to `c3.py`, patched in at the shard's start):

| Candidate | Against random-legal: the new Foundation's games won (causes of the rest) | the new Insurgency's | hard-foundation against legacy: share [95%] (the new Foundation's games won) |
|---|---|---|---|
| C0, as at the cut | 38 of 48 (5 liberation, 3 collapse, 2 turn caps) | 47 | 0.661 [0.594, 0.729] (18) |
| C1, contain the moment it can | 43 (2 collapse, 1 liberation, 2 turn caps) | 47 | 0.786 [0.703, 0.865] (30) |
| C2, C1 and the threat at half weight | **45** (2 liberation, 1 turn cap) | 47 | 0.750 [0.677, 0.823] (27) |
| C3, C1 and no threat while Funding is at its cap (12) or above | 42 (3 collapse, 3 liberation) | 47 | 0.667 [0.594, 0.740] (20) |

Kept: C1 (`plans.contain_first`, with a regression test) and C2 (`bot.THREAT_WEIGHT = 0.5`). C2 against C1 is +2 games against random and −3 against legacy on 48 pairs, within the noise either way; it was kept because 3a is the criterion the Foundation was furthest from. The 9 Foundation positions pass at Hard over bot seeds 0 to 4 at the frozen commit (114 of 114 checks, box run `t7`). No candidate reads the turn cap.

### The server's seats (step 13)

Not built: Part C. The server still seats `SCPAIAdapter` through `DispatchSCPAIAdapter` and plays each bot action on the event loop.

### The registry's rungs and `CAPS`

Unchanged but for the meter: `random`, `legacy`, `legacy-medium`, `legacy-easy`, `regular`, `hard`, and the four one-faction rungs. Its driver now passes each decision's kind and turn to the meter (`bc1eda539`), so a run's `timing` has each label's whole turn. `CAPS` stay `turns` 66, `decisions` 572: the most bot calls in a game over every run here was 375 (3b and the floor 356), under 572; no game reached the decision cap.

## The walk, the corpus, the recordings

### The walk and the corpus (step 16.1, 16.2)

- `tests/play/test_walk_scp.py`: seeds 0 to 5 keep a Foundation person (every Foundation deck); seeds 100 to 103 walk an Insurgency person through `/create` with Black Queen Cell, Containment Breach, Black Lodge Cell and Discordwell's Gambit in turn, against Foundation decks in turn (`create_body`, `INSURGENCY_PERSON = 100`). `settle` is unchanged (it awaits the bot turn task or `waits_on_person`). The legacy bot stays seated, so the planted bot fault still plants in `SCPAIAdapter.act`.
- What each walk holds (`tools/walk_scan.py`, at the head): 61 a Foundation person's burnout win; 4 the bot Insurgency's liberation, with the person's discards; 45 Total Breach, with a Foundation person's rez prompt; 5 the Foundation's collapse; 100 an Insurgency person's liberation win, with its break prompt and its discards (38 discard offers); 101 likewise; 102 an Insurgency person's win with discards; 103 the bot Foundation's win, with 6 break prompts.
- `CORPUS_SEEDS = (61, 4, 45, 5, 100)`: each faction's win (61 the Foundation's; 4, 45, 5 and 100 the Insurgency's), a Foundation person's rez prompt (45), an Insurgency person's break prompt (100), discards (4, 100). The walk to scratch: `python3 -m tests.play.walk scp --seed 61 --seed 4 --seed 45 --seed 5 --seed 100 --out <scratch>/hd/w6/SCP-8/corpus.head` → 7,433, 12,291, 16,090, 16,391 and 21,013 bytes gzipped. No `--write`: the integration writes the corpus.
- `frontend/src/test/corpus/scp.test.tsx` on that walk (`SCP_CORPUS=<scratch>/hd/w6/SCP-8/corpus.head`), word gate with both flavors: `scp corpus: 148 states; largest board 61 words (seed 100 state 80 (step 40)); most outside faces 28 (seed 100 state 78 (step 38)); budgets 100/40`, `1 passed`.
- The corpus at the cut against the head (`tools/jdiff.py`): seeds 4 and 45, no difference. Seed 61, 18 differences and seed 5, 84, every one of three kinds: Honeypot Cell's `text` lost "Dressed as a fat Euclid; " (in `state.hand[]`, `scp.me.hand[]` and `scp.me.cells[].anomaly`), its `flavor` appeared in the same places, and `scp.legal[].disabled_reason` "Insufficient credits" became "Not enough Funding". Seed 100 is new.

### The recorder patch (step 16.3)

Against `tests/server/snapshot_recorder.py` at the cut (HS-8's file this wave; it applies with `git apply --check` at the base and the head):

```diff
--- a/tests/server/snapshot_recorder.py
+++ b/tests/server/snapshot_recorder.py
@@ -226,6 +226,8 @@
         return made
 
     session_manager.create_session = seeded_create_session  # type: ignore[method-assign]
+    # SCP's person plays the Insurgency, the bot the Foundation (SCP-8): the corpus covers a Foundation person.
+    decks = {"player_deck_id": "SCP_black_queen_cell", "ai_deck_id": "SCP_site19_containment"} if mode == "scp" else {}
     try:
         response = await create_match(
             request=CreateMatchRequest(
@@ -233,6 +235,7 @@
                 game_mode=mode,
                 player_name="Human",
                 ai_difficulty=DIFFICULTY,
+                **decks,
             ),
             background_tasks=BackgroundTasks(),
         )
@@ -494,8 +497,9 @@
 
 
 def _scp_candidates(session, human):
-    """At the person's main decision, each hand card's first offered play (with its place), then End
-    Turn; at any other decision of theirs (a rez, a sentry's choice, a discard), the first enabled offer."""
+    """At the person's main decision, each hand card's first offered play (with its place), the first
+    offered run, then End Turn; at any other decision of theirs (a break, a rez, a sentry's choice, a
+    discard), the first enabled offer."""
     from src.engine import scp_actions
     from src.server.modes.scp import _legal
 
@@ -512,6 +516,8 @@
         if entry["kind"] == "play":
             plays.setdefault(entry["request"]["card_id"], entry["request"])
     requests = [_request(player_id=human, **plays[cid]) for cid in _hand_ids(session, human) if cid in plays]
+    runs = [entry["request"] for entry in legal if entry["kind"] == "infiltrate"][:1]
+    requests += [_request(player_id=human, **request) for request in runs]
     return getattr(game.state, "turn_number", None), requests + [
         _request(action_type="SCP_END_TURN", player_id=human)]
 
```

The scratch run: a copy of the recorder with the patch, `PYTHONHASHSEED=0 PYTHONPATH=. python3 <scratch>/hd/w6/SCP-8/recorder/snapshot_recorder.py scp --out <scratch>/hd/w6/SCP-8/scp.patched.json` → 28 decision points and the end point, then the six constructed points (70 snapshots); the person plays Black Queen Cell, runs from its first offered run each turn, and the bot Site-19 Command wins by containment at turn 17. The seeded game meets no break stop (no rezzed layer the person's rig could break stood in its runs); the break prompt is in the corpus (seed 100). Every snapshot differs from `scp.cut.json` (4,118 differences): the person is now the Insurgency, so the seat, the deck, the moves and the log all differ. That is the only cause.

### The recordings

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[scp]`, with the recorder unpatched: `scp.head.json` against `scp.cut.json`, 3 differences, all `.snapshots[].state.scp.legal[].disabled_reason` "Insufficient credits" → "Not enough Funding" (step 3). This game holds neither Honeypot Cell nor Black Lodge Cell, and the recorder records only the two seats' viewers. With the patch, as above. Changed on purpose; the integration re-records with `--write`.
- No other mode's recording moved (suite_diff below).

## Test ids added, changed in body, deleted

**Added** (Python; each passed at the head in the box's suite run):

- `tests/test_scp_server_seats.py` (new): `test_a_person_who_picks_an_insurgency_deck_plays_the_insurgency_after_the_bot_foundations_first_turn` (regression, step 1), `test_a_person_with_no_bot_pick_gets_the_other_factions_first_deck`, `test_two_decks_of_one_faction_are_refused_with_the_reason_and_leave_no_session[...Foundation]`, `[...Insurgency]`, `test_rematch_replays_the_persons_faction_and_both_decks`.
- `tests/test_scp_server_client.py`: `test_a_person_insurgency_is_asked_to_break_a_rezzed_layer_and_letting_it_fire_ends_the_run[break]`, `[decline]` (regression, step 2); `test_a_persons_refusal_for_money_names_the_board_s_money` (regression, step 3); `test_a_state_with_no_viewer_is_the_public_view` (regression, step 4); `test_honeypot_cell_and_black_lodge_cell_carry_flavor_apart_from_their_rules` (regression, step 5).
- `tests/test_scp_refusals.py`: `test_a_refusal_for_money_names_the_seats_money` (regression, step 3), `test_no_reason_in_the_scp_engine_says_credits`.
- `tests/test_scp_bot_game.py` (new): `test_a_bot_game_plays_through_the_scp_mode_and_asks_each_seat_its_own_decisions` (regression, step 6), `test_two_picks_of_one_faction_are_refused_and_leave_no_session`, `test_each_seat_takes_the_pick_of_its_faction_whichever_bot_it_was_asked_for`, `test_a_watched_bot_game_waits_the_spectator_delay_before_each_bot_action`.
- `tests/test_scp.py`: `test_infiltrate_asks_the_neutralize_policy_for_the_breaker_a_sentry_trashes`, `test_infiltrate_with_no_neutralize_policy_trashes_the_oldest_breaker` (step 7).
- `tests/test_scp_server_turns.py`: `test_a_bot_run_that_meets_the_persons_rezzed_sentry_asks_the_person_which_breaker_it_trashes` (regression, the legacy run's sentry).
- `tests/ai/scp/test_bot.py`: `test_the_foundation_contains_the_anomaly_it_advanced_to_its_threshold_before_its_turn_ends` (regression, step 10).
- `tests/play/test_walk_scp.py`: `test_a_seeded_walk_meets_no_break[100]`, `[101]`, `[102]`, `[103]`; `test_the_committed_corpus_is_a_fresh_walk[100]` (fails until the integration writes the corpus).

**Added** (client): `frontend/src/draft/scp.test.tsx` (new, 4 tests: the ten decks in two groups; an Insurgency pick and a Foundation pick sent; the server's refusal shown; Watch Bot vs Bot starts `mode: 'scp'`); `SCPGameView.test.tsx`: "SCPGameView for an Insurgency person, on states the server sent" (2 tests) and "keeps a card's flavor off the board and its hover, and shows it in the Inspector on right-click".

**Replaced**: `tests/test_scp_client_fields.py::test_a_spectator_sees_the_foundation_view_with_the_threshold` by `test_a_spectator_sees_the_face_down_anomaly_with_its_heat_and_no_threshold`: its claim was the no-viewer state's old Foundation view, which step 4 removes on purpose (found by the first suite run at `a04b0ef6b`).

**Changed in body, same id and outcome**:

- `tests/test_scp_server_turns.py::test_a_person_in_seat_one_plays_after_the_bot_foundations_first_turn_and_its_run_asks_the_foundation`: the person now answers its own break (`break:<door>`) before the free; the docstring says so.
- `tests/test_scp_server_client.py::test_the_person_activates_site_director_from_its_offer`: the disabled reason reads "Not enough Funding".
- `SCPGameView.test.tsx`: "says why on hover when a card is offered only disabled" and "shows the server reason on hover when the offer is disabled": "Not enough Funding".
- `frontend/src/test/corpus/scp.test.tsx`: the word gate looks for both flavors.
- `tests/play/test_walk_scp.py`: `create_body`, `WALK_SEEDS`, `CORPUS_SEEDS` and the docstring (the ids of seeds 0 to 5 and their claims are unchanged).

**Deleted**: none (Part C not done). `suite_diff --deleted` names none.

**Changed on purpose** (outcome flips the integration settles):

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[scp]`: passed → failure (the refusal words; with the recorder patch, the Insurgency person). The integration applies the patch and re-records.
- `tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[61]`, `[5]`: passed → failure (Honeypot Cell's text and flavor, the refusal words); `[100]`: new, failure (no committed file); `test_the_corpus_folder_holds_its_seeds_only`: passed → failure (`seed-100.json.gz` is not committed). The integration walks with `--write`.
- Client, outside suite_diff, files I do not own:
  - `frontend/src/draft/draft.test.tsx` > "SCP decks" > "lists only Foundation decks for the player, labelled Foundation, and Insurgency decks for the bot" (commit `b14985c57`): the person's list is now "Your deck" and the bot's "Bot's deck", each with all ten values in order `SCP_site19_containment, SCP_blackfile_bait, SCP_recontainment, SCP_sentry_aggro, SCP_dr_light, SCP_blacksite_interrogation, SCP_black_queen_cell, SCP_containment_breach, SCP_black_lodge_cell, SCP_discordwell_gambit`, under `<optgroup>`s Foundation and Insurgency; choosing Black-File Bait for the person still sends `player_deck_id: 'SCP_blackfile_bait'`, `ai_deck_id: 'SCP_black_queen_cell'`. `frontend/src/draft/scp.test.tsx` holds these checks already, so the test may be deleted instead.
  - `frontend/src/data/rulesSheets/scp.test.tsx` > "SCP rules sheet" > "teaches the turn, anomalies, layers, runs and every way a game ends, with the engine numbers" (commit `b14985c57`): its first three sentences become "You play the faction of the deck you pick; the bot plays the other.", "The Foundation moves first and wins at Containment 6, or when the Insurgency burns out." and "The Chaos Insurgency wins at Liberation 7, Total Breach 24, or collapse: the Foundation's Containment plus the Value of every anomaly left in its hand, deck and cells is below 6 while the Insurgency holds 2 or more cards."

## What this brief asked that I did not do

- **Part C (steps 13 and 14.1 to 14.5): not done, because the bar is not met** (criterion 3a for the Foundation, 0.853 [0.831, 0.875] over its 1,000 games against random-legal; the brief: "If B does not meet it, A merges on its own, C is not done"). So the server still seats `SCPAIAdapter` and plays each bot action on the event loop (no `Bot` per seat on the session, no `clock` on `Bot`, no worker thread, no off-loop regression test); the SCP-5 stopgap (`_PersonDecides`, `_persons_rez`), `seat_bots`, `_bot_breaks` and `MAX_BOT_ACTIONS` stay; `src/ai/scp_adapter.py`, `scripts/play/scp_tournament.py`, the registry's legacy rungs, `scp_turn.py`'s AI handler path, the legacy bot's own tests and `tests/ai/core/test_bench.py`'s SCP-legacy lines stay. Proof 6 was run with the legacy bot seated, not the new one. Proof 7's first three greps print what they printed at the cut plus this unit's new lines (91, 16 and 18 lines; the cut's first grep printed 90); its "Insufficient credits" and "supports Pokemon and SCP" greps print nothing; `TrapGuard` was not deleted.
- **Step 14.6 was done although it sits in Part C**: `new-set.md`'s two SCP lines and the baseline's line do not depend on the swap.
- **Step 8.1 on this Mac** was run but its readings are not usable as a cost table: at `nice -n 19` and load 17 to 18 the process moved between cores of 4 to 5 times different speed within the run (`PORT.apply` by subtraction came out negative). Step 8.2 (the whole turn and the other decisions on the reference machine) was read through CORE-4's meter on the suite box, from every tuning and bar run, not by a separate 20-CPU-minute reader on this Mac: SCP's turns read under a third of the 3 s bound there, so the box's 21 to 34% offset cannot move the verdict.
- **Step 10 did not reach criterion 3a for the Foundation.** C1 and C2 lifted the Foundation from 38 to 45 of 48 on the tuning pairs, but on the bar's 1,000 held-out pairs it won 0.853. The causes there (liberation 67, collapse 57, turn cap 22 of 1,000) are the ones the traces show: it declines rezzes on the assumption that the runner breaks every layer it can pay for, and with a pool like Sentry Aggro's or Site-19 Containment's it still stages nothing against a rig of every breaker type. A Foundation threat that does not see the face-down cards (SCP-7's candidate (a)) was not built.
- **Proof 2 on this Mac**: the run of the brief's whole command was cut off by the Mac's restart at 09:02Z (it had reached 26% in 75 minutes at load 38 to 53). In its place: the box's whole-suite run (it holds every file of proof 2; suite_diff below) and, on this Mac, the SCP files of proof 2 (`469 passed` for `tests/test_scp*.py tests/ai/scp tests/ai/core/test_bench.py tests/test_tool_paths.py tests/test_doc_paths.py`; the SCP walk and recording tests, 5 failed (the five changed on purpose), 24 passed).
- **`WatchLive.tsx`**: not edited; the lobby draws an SCP row as it draws the others.

## Breaks met that belong to another unit

- `src/engine/pending_choice_helpers.py:39` keeps the name `scp_ai_handler` in its probe list; the attribute still exists (the swap is not done). For whoever deletes it with SCP's AI handler path.
- `docs/design/scp_rules.md:293`, `:392` name `scripts/play/scp_tournament.py`, which stays for now (SCP-9, with the wiki).
- `src/server/routes/bot_game.py`, `_format_deck_blurb` / `_pretty_deck_name` (shared, not the SCP branch): an SCP bot game's lobby blurb is the de-slug "Scp Site19 Containment"; SCP's deck names are in `frontend/src/draft/scp.ts` (or `src/cards/scp/decks.py` could carry them). For the owner of that shared helper.
- CORE (the planner, PLAN §4.3): once a turn's cap of copies is spent, `PlannerBot` plays the rest of the last plan's line and then the first enabled action in `legal` order, which on SCP is Gain; that is what skipped SCP's contains. SCP now asks `plans.contain_first` before the planner. A fallback that took the best action by the port's prior on a dealt world would serve every game.
- SCP-10 (the pool): the Foundation's part of criterion 3a. Against random-legal over 1,000 held-out pairs it lost 67 games by liberation and 57 by collapse and drew 22 at the turn cap; the traced turn caps and collapses are Site-19 Containment and Sentry Aggro decks that stage nothing against a rig with a breaker of every type.
- HS-8 (the recorder, `tests/server/snapshot_recorder.py`): apply this report's patch, so the recorded SCP person plays the Insurgency; then re-record SCP.
- The wave's integration: `draft.test.tsx`'s "SCP decks" test and `rulesSheets/scp.test.tsx`'s first test flip on purpose (their new expectations under "Changed on purpose"); the SCP corpus is written with `CORPUS_SEEDS` (61, 4, 45, 5, 100).
- SCP-9 (the wiki): the rules sheet's lines 3 and 17 were rewritten for the person's two factions and their rezzes; the rest of the sheet still speaks to a Foundation person ("You start with 5 Funding", "your anomaly"), which an Insurgency person reads as the other seat's.
