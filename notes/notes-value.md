# value lane: notes
- 06:38 plain value.ts committed (f4947aab0), told on the board.
- The search in packages/sim is the players' lead's (origin/players/moves). Until his change lands I run with an UNCOMMITTED overlay in my worktree
  (packages/sim/src/model.ts, turn-search.ts: `how` passed on, acts searched, enc.mech in the keys), kept as ~/coordinator/value-search-overlay.patch. Never commit it.
- players/: nothing outside players/ imports decks/record/measures; package tools read only games/<id>/players/{run-policy,search,strategy}.json and census.ts, which Pelagic has not.

## 07:30, second entry (after the merge of pelagic/engine)
- Design of the value: leaf = health she is likely to end the fight with, from a rough playout of the rest (value.ts `playedOut`, 10 turns, three prices of damage, best taken, mean of two "lots" so that small gains do not tip it), plus a small plain sum of what lies on the floor. What a card does is learned by playing it once on the real engine in a middling fight (mechanics/fall/middling.ts, new, mine): no card names, no table of verbs.
- Tools: ~/coordinator/value-on-worker.sh "<cmd>" runs on the worker with my uncommitted diff; players/cal.ts (scratch) = 9 pairs, N fights each, 6 processes, sum of 720; /tmp/mono.ts = does +1 power, +1 source, -1 health of the hunter raise the value, over 46 real positions.
- Plain value, old search, Hard, starter, n=30, all won: stragglers 79.0, threads 78.0, fangs 79.5, long 69.1, shark 60.4, biggest 70.0, boss-1 42.9 (+-1.3). Act 2 n=12: bones fangtooth 62.1 red 70.5 giant 38.4 boss-2 11/12 48.5; rise fangtooth 55.7 red 64.4 giant 11/12 23.8 boss-2 38.4.
- cal 5 with the first good value 601 of 720 (starter boss-1 61.6, shark 73.2).
- Smoothing: the playout was not monotone (+1 source lowered it by up to 8.5 in 18% of positions); two lots and 0.3 of the plain sum bring it to 10% and 3.

## 07:35
- Value committed (f4207fd6e). Constants: HAD .75, PER_TURN 1, PATIENCE .4, COUNTED .3, two LOTS. cal 6: 609 of 720, all 54 won (without the smoothing 601, with a hungrier rough fight 588: all within noise; the smooth one kept).
- One decision may cost 15,000 steps (was 50,000): a wide floor in Act 2 took minutes a fight.
- Measures queued on the worker, results in ~/results/v-*.json there: hard-1, hard-3, reg-1, reg-3, builds, act2.
- Watched: r1 starter/a1-shark 21 (73 left), r2 rise/a2-fangtooth 22 (76 left), r3 starter/boss-3 31 (won, 41 left).

## 07:58
- Carmine's second body is in the value (30c0892ec): the rough fight goes on into it, the kin flee, none comes after; `fallProgress` is halved over the two bodies so that it never falls. Rise won seeds 31 and 32 against him with it (80 to 2, 80 to 11); without it it lost both.
- 6,000 steps a decision (5ddc2b429): rise/bones against boss-2 end where they did with 15,000.
- All 876 tests of games/pelagic pass. Running: w-hard-3, w-reg-1, w-reg-3, w-act2, w-builds, w-hard-2.
- Starter, Hard, Act 1, n=16 each (07:39, before the second body): all won; stragglers 79.8, threads 79.8, fangs 79.7, long 77.9, shark 64.6 +-2.8, biggest 77.3, boss-1 51.7 +-1.7.

## 08:00 to 09:15, the hunts' numbers (I own content/foes.ts now)
- The search in packages/sim is the players' lead's; mine is gone. The value stays mine.
- Frenzy: every strike of a frenzied hunter goes Through (`frenzied` in content/foes.ts). Table value-tables/1-through.txt.
- Numbers: value-tables/2-fit2..fit4.txt are the steps, 2-hunts.txt the last. The pattern: two light strikes on most turns from turn 2, the second small; a heavy one with a small one beside it; so there is one strike more than she has guards.
- The rules' tests now play against a hunter of their own (test/helpers/water.ts HUNTS: lone, twice, eater), so tuning breaks none. pack.test.ts: hunters of at most 40 health in the walk, else a random player with a million health never ends a frenzied fight.
- players/decks.ts: a drafted deck of each build for Acts 2 and 3. measure.ts: `--deck first|drafted|late`, `+keepsake`, `:card>card`, `--keepsakes all`, `--shown` (her turns end on the orders the screen proposes).
- Swap runs: value-tables/4-swap.txt. Keepsakes: value-tables/3-keepsakes*.txt.
- Tools: /tmp/setf.py (rewrites a hunter's line), /tmp/p34.sh (one measured run on the worker, output in /tmp/<name>.txt, JSON in ~/results there).
