# Mothlight

Three dark beacons. One little moth. Bring the night ferry home.

From `yard/`, run `pnpm yard play --game mothlight --port 4876`. The shell saves after each action. Return to the same browser, host and port and choose **Continue**. A changed content hash invalidates a save. For text play, use `pnpm play --game mothlight --seed 1`.

## The crossing

Pip's sister is on the last ferry. Reach the Buoy King in Glass Harbour, Mother of Bells in the Drowned Choir and the Last Eclipse in Midnight Sound. Each coast lasts six days. Elite routes pay a relic as well as a card. Use quiet days to heal, upgrade or shop. A loss ends the run.

Drag a card out of your hand onto the stage for Block or onto the intended foe for an attack. Release back in hand to cancel, even after crossing the stage. A click alone never spends a hand card. For multiple targets you can also select the card and then its target plate. Press **Enter** on a focused card to activate it or **E** to end the turn. The numbers in hand already reflect your play order.

- **Bright start:** First Light counts energy *after* its cost. With three energy it hits for 10; at one it hits for 4. Oil Jar carries unused energy into the next turn.
- **Long trail:** Afterglow counts earlier plays this turn. Twin Flint gives you more plays on the opening turn. Use Wing Dust before Afterglow, not after it.
- **Bank the spark:** Finish with exactly one energy and gain 2 Grit for the fight. Each hit gets the bonus, so Spark Shower gets it three times. Oil Jar carries the spark too.
- **Burn down:** Exhaust removes a card for this fight. Hot Coals, Live Ember and Cinder Coat turn that smaller deck into energy, damage and protection.

## First human Hard run

The player liked learning the Wick rule without stopping to read a wiki. Keep the opening line and the End Turn reminder together: “End your turn with exactly 1 energy to gain 2 Grit (+2 damage per hit for this fight).” Leave deeper reference material optional.

Seed `1291093464` replayed all 233 actions to the recorded win. The player banked Grit on 14 of 22 end turns, but none in Act 3. Star Chart, two Marsh Wisps and eventually two Bell Buoys made long opening turns reliable. All four fights before the final boss in Act 3 ended on turn one. The boss faced 15 plays on the opening turn; the player finished at 61/64 HP. For the next tuning pass, compare the searching bot, not just greedy, to the owner's roughly 20% Hard win target. Track first-turn clears and damage taken before healing too.

## Animated coast and cast

The title and combat use real-time Three.js scenes. `client/crossing.tsx` ties the models in `client/skin/` to the shell's replay clock. Hits, lunges and guards follow the same cues as the illustrated stage. Motion Off stops the idle animation. Use `?nowebgl=1` to preview the illustrated fallback.

The client renders original vector sheets from `yard/games/mothlight/client/sprites.ts`. Each row has a shared palette and fixed transparent cells. The stage selects a cell by changing the SVG viewBox, so its normal pose timing, lighting and reduced motion still apply. Pip has idle, play, attack and hit; all fifteen enemies have idle, attack and hit. The opening uses the same Pip. To inspect or reuse them elsewhere, run `node games/mothlight/export-sprites.mjs /tmp/moth-sheets` from `yard/` with the shell's Playwright Chromium installed. It writes 512-pixel cells in transparent PNG strips and a `sprites.json` index. It checks all 49 frames for empty, edge-clipped or misaligned alpha against the full sheet. The game needs no generated files.

## Strategic drafting and pressure trial

The shared search pilot scores rewards, shop choices and upgrades in the context of deck and relic effects for compatible packs. The combat search did not change. Before the difficulty adjustment, the earlier policy won 23 of 32 Hard confirm seeds and the contextual policy won 31. At intensity 2 the contextual policy won 14 of those 32, losing seven times at the second boss and eleven at the third. Reproduce the current result with `pnpm sim:damage runs --game mothlight --skill expert --hard --runs 32 --seeds confirm --workers 3 --out /tmp/current.json`. These seeds have already been inspected; they are not a fresh validation set.

Hard now uses intensity 2. Regular and Act 1 are unchanged. Let `step = (act - 1) × intensity`. Multiply base health by `1 + step × 0.28` for regular foes and `1 + step × 0.09` for elites and bosses, rounding to nearest before the existing Hard multiplier. Add `ceil(1.5 × step / hits)` damage per hit to each attack. No player-dependent scaling. The figures below are the pre-expansion pressure comparison. The reward expansion follows it and keeps intensity 2.

| Intensity | Wins | Offered Fan the Wick or Bell Buoy in first three card rewards | Neither offered | Act 3 non-boss turn-one wins |
| --- | --- | --- | --- | --- |
| Original (0) | 47/48 | 24/24 | 23/24 | 153/192 |
| 1 | 39/48 | 23/24 | 16/24 | 131/180 |
| Live (2) | 18/48 | 13/24 | 5/24 | 100/160 |

## Reward expansion and evaluator pass

The reward pool now has 82 playable cards across 39 common, 29 uncommon and 14 rare rewards. The four starter cards remain separate. The new cards cover several distinct plans. These include exact-energy Wick timing, Block that becomes damage, hand exhaustion, bleeding, delayed draws, topdecking, enemy hesitation, multi-hit Grit payoffs and seven Habits. Shadow and Soot are special encounter cards and never appear as rewards.

The hosted sample contained two anonymous Hard run logs. One stopped early and one completed a win. In the completed log, 42 reward slots held 17 distinct cards and the two boss rewards repeated the same trio. The expanded pool is intended to address that pattern while keeping the artifacts strong.

On the same 48 development Hard seeds, the first expanded pool raised the average to 29.88 distinct offers across 36.38 slots. Only 2 of 120 Act 3 reward screens had no new card. The current contextual draft evaluator reached 30.50 distinct offers across 37.19 slots and 3 of 132 Act 3 screens without a new card. It selected 72 distinct nonstarter cards and played 71 across the batch. The evaluator won 16 of those 48 runs and 13 of a separate 32-seed confirmation batch. These are bot measurements, so they describe coverage and evaluator behavior rather than a human win rate.

The evaluator now estimates Block already built during a turn, reads player Grit separately from enemy marks and values a hit that follows Block on the same card. Exact Wick setups use a bell-shaped estimate instead of being treated as nearly impossible. Multi-hit damage includes the Grit stacks that the deck can reasonably bank. The changes are covered by strategic policy tests and apply only to compatible deck-engine packs.

The broad harness census ran 150 encounters and 120 runs for each random and greedy policy. Every card, relic, Habit and enemy action fired at least once in the sampled encounters. It found no stalls or problems. The three Shoal leads were intentionally absent from those whole runs and were exercised in encounter samples.

With `--runs 48 --seeds dev`, the live fight records matched the intensity 2 experiment on all 48 seeds, excluding elapsed time. Route scoring must read Hard base HP too; otherwise two routes change. Eight losses came at the second boss and 22 at the third. This concentration is intentional. The offer split is descriptive, not proof of causation. The win rate remains above the roughly 20% expert target; preserve one-turn wins and never require Wick when lethal is available.

## Original harness trial (before strategic drafting)

The original local trial used the YARD scaffold, mechanic contract, engine, protocol, shell, saves, simulation and browser tests. The branch-creating, auto-committing `yard new` workflow and its external workflow stages were not run. These results predate the 3D stage and deliberate-drop controls.

| What ran from `yard/` | What it found |
| --- | --- |
| `pnpm sim:runs --game mothlight --bot t2 --hard --runs 12 --workers 2` | The first draft stalled 12/12 times. Inheriting the case mechanic meant an elite still expected another victory condition after its last enemy fell. The wick declares `secondWay: false`; a regression test clears all six elite/boss rooms. |
| `pnpm sim:runs --game mothlight --bot t2 --hard --runs 24 --workers 3` | Development runs won 24/24 at 110% elite/boss health, 23/24 at 155%. Hard now uses 190%. Regular keeps base health. |
| `pnpm sim:runs --game mothlight --bot t2 --hard --seeds confirm --runs 32 --workers 3` | 23 wins, 9 losses, no cutoff. This is a turn-search bot, not a human difficulty estimate. |
| `pnpm sim:runs --game mothlight --bot greedy --runs 50 --workers 2` | 47 wins on Regular; repeat with `--hard` for 9 wins on the same 50 development seeds. Neither batch stalled. |
| `pnpm gfx --game mothlight --workers 2` | The page sweep compared printed cost to net energy, falsely rejecting refund cards. The optional `facts.paid` reads payment from the step log, retaining net-delta checks for clients without a payment reader. The graphics pass also flagged excess words. After edits, 130 frames produced 146 passing pictures. |
| `pnpm full --game mothlight` | All four browser runs matched headless play and replayed exactly at 1440×900 and 1024×768. Seed 1 took 145 actions on Regular and 193 on Hard. The harness caught a wrong HP number, a refused end turn and a dropped recording entry. The runner selects winning seeds; these are not balance data. |

The broader `pnpm game --game mothlight` run started before the refund fix. The client suite passed after the fix. Two shared `harness/test/runs.test.ts` assertions still failed on rerun because they expect a fixed set of playtest logs, but this checkout has additional recordings. No recordings were removed.

Run `pnpm exec vitest run games/mothlight/test` for the pack and `pnpm exec vitest run --config games/mothlight/client/vitest.config.ts` for the page sweep and save/resume tests. The client draws each coast as a single distinct plate; the sweep samples every card per plate, while the frame pass visits individual fights.
