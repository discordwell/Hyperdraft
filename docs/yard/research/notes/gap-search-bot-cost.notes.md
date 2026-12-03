# gap-search-bot-cost notes

Topic: cost per decision of a turn-level search bot (T2) and encounter search (C3)
in a Spire-like combat with dual-use cards (effect or symbols) and scry-order
choices. Base: published timings of bottled_ai and sts_lightspeed, plus a branch
count over the noir mechanics.

## 2026-12-02 start
- Read BRIEF.md, auto-balance.md (bot ladder R0/G1/T2/C3/P4, sample sizes),
  tech-core.md (10 us/action target, 600 actions/run, toy loop 3.9 us per ~20
  actions, typed clone 0.39 us, 12,500 playouts/s/thread for lightspeed),
  card-craft R4 (stacking scry window, insert action per card) and R5 (adjacency,
  hand keeps draw order), dual-use-systems recs 1-11 (3 steps x 2 symbols, ~1.5
  symbols/card, surplus lost), spire-economy (3 energy, draw 5, hand cap 10;
  2,000-3,000 runs per tier), hyperdraft-lessons (cost untested).
- Not yet in any brief: bottled_ai timings; lightspeed search agent timings; any
  count of turn branches.

## Plan
1. bottled_ai repo: README, docs, combat calculator (path cap, timings).
2. sts_lightspeed: README, search agent source (simulation counts, time).
3. Other timing sources: sts-rl-agent model card, Mazocarta paper, Edinburgh.
4. Branch-count script over noir mechanics (scratchpad).
5. Convert to cost per decision and per run for T2, C3, P4.

## bottled_ai (clone of master 7b47a877, 2025-12-31)
- docs/capabilities.md: "The bot will stop thinking after it has evaluated 11,000
  battle paths (configurable as `max_path_count`) for one play ... often ... just
  playing the card that's all the way on the right. ... intentional trade-off vs
  waiting a long time. Most likely ... a LOT of cards in hand, the potential to
  play a lot of them, and 3+ enemies."
- docs/winrates.md: ±3% needs ~1000 games/character, "nearly 1 month of 24/7
  gameplay for all 4 characters" -> ~4,000 runs / ~720 h ~ 10.8 min per run
  (real game, animations, CommunicationMod). [I arithmetic]
- rs/calculator/play_path.py get_paths_bfs: stack pop (DFS despite name), dedup
  by state hash (hand, discard, draw piles SORTED -> hand order ignored), cap
  counts distinct states. executor.py: evaluates all, plays only first card of
  best path, then the handler re-searches on the next state (one search per card
  played).
- Draws are not simulated: draw_cards adds placeholder CARD_FROM_DRAW cards and
  counts draw_free/draw_pay. No chance nodes. [S code]
- Scry is NOT searched: common_scry_handler.py discards from a fixed list
  (strikes, defends, curses, status). Calculator's scry() only counts amount.
- PR #18 (Custom BattleState Copier, merged 2024-10-24): "test_complex_case_does_not_timeout
  ... 7.7 seconds approx vs 3.7 seconds" (pickle vs custom). Comment: ~20%
  speedup on "biggish fights", "We're often bottlenecked by animation speed in
  the game itself." https://github.com/xaved88/bottled_ai/pull/18
- Test has a 40 s fail threshold, skipped unless EXTENSIVE_TESTS.
- [M] My run (M4 Max, Python 3.12.12): complex_case (hand 8, energy 7, 3
  monsters): full search 14,262 distinct states, 43,541 expansions, 2.06 s; at
  the 11,000 cap 29,897 expansions 1.33 s; ~45 us per expansion. Full handler
  (search+comparator) 1.64 s x3. basic.json (hand 5, energy 3, 1 monster): 11
  states, 22 expansions, ~1 ms. Scripts in scratchpad/scripts/time_bottled*.py.

## sts_lightspeed (clone of master 7476a819, 2024-08-10)
- README: "Speed: 1M random playouts in 5s with 16 threads"; "Tree Search (best
  result, knowing the state of the game's rng)"; planned: search "not given the
  state of rng". Publishes NO search timings and does not define "playout".
- Search = BattleScumSearcher2: UCT (exploration 3*sqrt(2)) over a whole battle;
  each simulation = tree descent + expand one leaf + uniform random playout to
  battle end; eval of end state. Copies BattleContext (incl. RNG) per sim, so
  the search is seed-aware. Enumeration collapses identical adjacent hand cards
  and sorts by Expert play ordering. Agent: ScumSearchAgent2,
  simulationCountBase = 50000, bossSimulationMultiplier = 3; after a search it
  steps up to 15 actions of the best line if it found a surviving line, else 5
  actions along most-visited edges, then searches again.
- apps/test.cpp agent_mt prints totalSimulations from an UNINITIALIZED
  int64 (simulationCountTotal) -> garbage (61e9). My driver zeroes it.
- Engine hang: random playouts can spin forever in BattleContext::drinkPotion ->
  returnRandomPotion (macOS `sample` stack, seed 2 at 1000 sims). Workaround in
  my driver: drop potions at battle start ("nopotions").
- [M] Built with clang++ -O3 (Apple clang, M4 Max, 1 thread). Driver
  scratchpad/scripts/sts_agent_probe.cpp. Results (Ironclad A0, seeds 1..N,
  no potions):
  - 100 sims/search, 10 runs: 4.0-4.4 us/sim, 0.011 s/run, floor 15.6.
  - 1,000 sims, 10 runs: 4.5 us/sim, 0.155 s/run, floor 20.3, 0 wins.
  - 10,000 sims, 5 runs: 4.5 us/sim, 2.0 s/run, 0.13 s/battle, floor 26.2, 0 wins.
  - 50,000 sims (default), 5 runs: 5.7 us/sim, 0.89 s/battle, 16.6 s/run,
    floor 33.2 (50,33,16,42,25), 0 wins. ~156k sims per battle -> ~3 searches
    per battle; one search = 0.28 s (0.85 s boss).
  - random-playout actions per sim (excl. tree part) ~6.4-7.8.
  - Random battle playouts from battle start (100-sim run's 97 battles x 1000):
    16.3 actions, 5.4 turns, 60% random wins, 5.1 us per playout, 312 ns per
    action -> ~197k battle playouts/s/thread vs README 12.5k "playouts"/s/thread
    -> README's playout is probably bigger than one battle (undefined) [I].

## Other timing sources
- sts-rl-agent model card (https://huggingface.co/Jialeiv/sts-rl-agent): MCTS@50000
  and @2000 on sts_lightspeed ("the fast C++ Slay the Spire simulator"); NO
  timings, hardware, or throughput reported.
- Mazocarta (https://arxiv.org/html/2605.08319): no throughput, no time per
  decision; heuristic actor "scores legal card actions"; no lookahead stated.
- AlphaDefect, StS2 (Chen, Yu, Komiyama, https://arxiv.org/html/2611.31076):
  test-time search only where top candidate prob < 0.9; rollout search <=4
  candidates, <=32 rollouts, sequential halving, 12-decision greedy rollouts;
  "A search takes 0.7-0.9 s on average on a GPU" (App. A.2); IS tree search 32
  sims, "Under full load a search takes about 0.15 s"; a Fool run "about 40 s
  instead of 8 s" with search in boss/elite fights; caps 4 s / 30 s per search;
  snapshot/restore 1 ms/0.1 ms idle, 16 ms/1.4 ms full load; sts2-sim copies a
  combat state in ~0.1 ms; resamples draw order + RNG (honest); full-foresight
  diagnostic gained 2.8 pts (0.0-5.5) on 618 Act-3 positions. Training
  collected 5,000-10,000 decisions/s with batched inference.
- Edinburgh (already in auto-balance): real game, 10 min/run heuristic, up to
  3 h/run for future-fight simulation drafter.

## Branch count (scratchpad/scripts/branch_count.py, bottled_case_model.py) [M/I]
Model: each card play (cost; attack picks 1 of E enemies) / spend (0 energy) /
hold; end turn always legal. seq = sequences (no merging); ends = order-free
end states; exp = DFS step calls with a transposition table (bottled_ai scheme).
| scenario | Spire seq/ends/exp | noir seq/ends/exp | x exp |
| starter SSDD+Bash, 3E, 1 enemy | 50/11/23 | 4,447/91/298 | 13.0 |
| starter, 3E, 3 identical rats | 248/14/51 | 17,125/107/478 | 9.4 |
| 5 distinct, 3E, 1 enemy | 92/24/50 | 5,113/222/721 | 14.4 |
| 5 distinct, 3E, 3 enemies | 590/112/274 | 22,075/774/2,697 | 9.8 |
| 5 distinct, 3E, 5 identical rats | 1,520/32/168 | 50,845/264/1,562 | 9.3 |
| 7 distinct, 5E (2 drinks), 3 enemies | 80,740/1,400/5,490 | 10.9M/15,174/77,139 | 14.1 |
| 8 distinct, 7E, 3 enemies | 1.24M/3,448/16,106 | 210M/48,924/284,688 | 17.7 |
- bottled_ai complex_case hand modelled: ideal Spire 1,627 states / 7,836 exp;
  measured real 14,262 states / 43,541 exp -> real merging 8.8x states, 5.6x
  exp over ideal (order-dependent numbers: Vulnerable, block, draws). Raw seq
  808,771 -> transposition gave ~18x fewer step calls. Noir full dual ideal for
  that hand: 20,958 states / 124,533 exp.
- Stacked scry choices after a reveal: full (W+N)!/W! * 2^N: W0N3 48, W3N1 8,
  W3N3 960, W5N3 2,688, W0N5 3,840, W4N4 26,880. Greedy one-card insert:
  9, 5, 18, 24, 20, 30.
- Adjacency: hand order is state; 5..8 cards = 120..40,320 orders.
- KEY [I]: if spent cards go to discard like held ones (dual-use rec 7) and
  spending has no side effect, "hold" is dominated by "spend" -> T2 enumerates
  play-sets only (Spire ends) and spends the rest; noir cost = Spire cost.
  Breakers: spend-order across steps with surplus lost; spend-triggered
  effects; pocket card (x(k+1) at end only).

## Cost arithmetic [I/J]
- per-step cost: bottled_ai Python ~45 us (M); lightspeed C++ 0.3-0.65 us per
  action (M); YARD target <=10 us (tech-core), toy loop ~0.2 us/action.
- T2 at 10 us/step: starter 0.2 ms (Spire) vs 3 ms (full dual); 5 distinct 3
  enemies 2.7 ms vs 27 ms; 7-card 5E 55 ms vs 0.77 s; 8-card 7E 0.16 s vs
  2.8 s ideal, x5.6 real -> 0.9 s vs 16 s.
- Per run (assume 120 turns, 80% small/20% big, 1.5x for replans): spend-rest
  ~2.4 s @10us, ~0.5 s @2us; full dual ~32 s @10us (uncapped), ~6 s @2us.
- 14 workers: 250k runs (100 cards x Omit/Prefer x 1,251) -> 12 h @10us
  spend-rest, 2.5 h @2us; full dual ~6.6 days @10us.
- C3 ISMCTS 1,000 iters with G1 rollouts ~0.4-2 s per decision; per encounter
  2.4-12 s. P4 ~30 run decisions x (4 options x 8 seeds x 2 encounters) T2
  encounter sims -> ~1-5 min per run.

## Status 2026-12-02
- Brief written: docs/yard/research/gap-search-bot-cost.md (~2,440 words
  excluding URLs). Spire end-of-turn discard confirmed on wiki Mechanics page.
- Disk hit 100% (ENOSPC) mid-edit; freed only my own scratch build objects and
  the downloaded json.hpp. Scratch scripts remain in scratchpad/scripts/.
- Done; nothing left except the return.
