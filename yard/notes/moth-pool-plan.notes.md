# Planner's progress notes (moth-pool-plan)

Scratch: /private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/plan/

- 2026-12-13: read worker.md, the map, the three designs (pairs, routes, turns) whole. reference-mechanic-share.md is
  not on this branch; it is on origin/main (commit cf07609d5). Copied to scratch/plan/ for the share floors (section 8).
- Next: check vocabulary shapes in packages/core/src/ops.ts, the designers' prototype data, then choose the pool.
- Chose the pool (scratch plan/pool.ts is the source of truth; plan/game.ts adds a scratch wick with relight/ebb
  cardOp, turnEnd firing and cardText for Echo Chamber, Shatter, Tallow). 50 new cards (C21 U21 R8), 15 new relics,
  Cinder Coat gains Exhaust, Echo Chamber gets words. Game holds 73 cards and 27 relics.
- Checks run: every face renders (plan/texts.out); loop finder 20,000 trials on the pool before Slack Water and Sea
  Fire: 0 loops (4 min at load 134); scripted fights (plan/checks*.out): Relight returns Bell Buoy, Ebb Tide returns
  Broken Glass, Ember Pot + Wind Chime fire at turn end (18 to the foe), Ship's Bell is held by Pocket and makes the
  enemy hesitate, Gutter deals 0 at 3 energy, Tallow lands the wick (Grit 2), Kindle 2 Grit, Hatch's Swarm hits 3x5,
  Sounding Line + Salt Fog on two foes = 4 Grit, Cinder Coat exhausts.
- Shares (plan/share.py): energy 23 strict (31.5%), played 11 (15.1%), exhausted 9 (12.3%), wick 9 (12.3%); relics
  12 / 2 / 3 / 6. Played relics below the reference floor of 3 (no trigger reads a card as it is played).
- Exported engine data: yard/notes/moth-pool-plan.pool.json. Next: write moth-pool-plan.md, rerun loops with the
  final pool, commit and push.
- Final loop run on the final pool (with Slack Water and Sea Fire): 0 loops, 0 flagged (plan/loops-final.out).
- Moved Moon Glass to uncommon (its measured 2-Exposed face), Ship's Bell to rare, Corposant to uncommon; added Sea
  Fire (rare Fog payoff, planner's) so each route has a payoff at each rarity. Re-exported the pool JSON.
- Wrote moth-pool-plan.md: the choice, six deck kinds with a rarity matrix, all 50 cards + Cinder Coat + Echo words,
  15 relics, shares vs the reference, cuts, 29 unstated synergies (19 measured), builder work, 11 tuner measures.
