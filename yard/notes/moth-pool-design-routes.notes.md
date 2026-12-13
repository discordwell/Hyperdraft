# Routes designer: progress notes (2026-12-13)

The deliverable is `moth-pool-design-routes.md` beside this file. These notes say where the work stands, so a
restart continues from here. Scratch: `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/routes/`.

## Done

- Read the map whole, `content/cards.ts`, `content/index.ts`, `mechanics/wick.ts`, the pack test, core `ops.ts`,
  the status table, `applyStatus`, `gainGrit`, `addCard`, the fight leaf's status weights (`sim/src/eval.ts`).
- Engine facts that shape the design:
  - Grit adds 1 a hit to card attack hits only; Exposed multiplies the hit after Grit; Bleeding is not a hit, so neither
    Grit nor Exposed touches it, and Block does not stop it.
  - `applyStatus` and `gainGrit` take an Amount, and the renderer words `statusStacks` of the same status per 1 as
    "double the target's Bleeding" and "double your Grit". So both doublers need no engine change.
  - Negative stacks apply nothing: no card can take Grit away without a `mech` op.
  - The wick adds Grit with `changeStacks`, which fires no `statusApplied`; a `gainGrit` op does. A "whenever you gain
    Grit" relic would fire for cards and not for the wick, so none is proposed.
  - A temporary card from `addCard` lives for the fight and cycles; `addCard` and `heal` are not on the card op list,
    but only the first game's tests lint that list.
  - The fight leaf values enemy Bleeding at 1 a stack and a delayed effect at a flat 3, so t2 underplays Bleeding and
    delays; use c3 (rollouts) for those pairs.

## Plan

1. `routes/designgame.ts`: Mothlight plus the proposed cards and relics, in memory; prints each face's rendered text.
2. `routes/pairs.ts`: plays fixed decks into fixed fights through `fightBuilds` on 2 workers, with a GameRef to the
   design module; prints each build x case and the 2x2 interaction.
3. Measure the key pairs, then write the deliverable.

## Log

- 02:21 batch 1 done (expert t2, Hard, 64 HP, 30 samples a cell, base = starter + Soot + fan, wisp, skim; cases
  moth_1_deep, moth_1_beacon, moth_2_deep). Outputs `routes/out/p*.txt`. Read on damage a turn (it does not saturate
  at a death, HP lost does):
  - p1 Grit makers x multi-hit: HP -5.4/-9.3/-4.2 (se 1.8/2.3/1.4). Positive. Grit makers alone cost HP.
  - p2 Exposed x Grit (multi-hit in every build): no interaction at the Grit the bot reaches (max 4 to 5).
  - p3 Low Tide (cost 1) x Fresnel Lens: none; Low Tide alone far too strong (Act 2 elite deaths 28 -> 0). Recosted to 2.
  - p4 Spare Wick x multi-hit: -7.3 HP at the Act 1 boss (se 2.2), else none.
  - p5 Bleed makers x Salt the Wound + Brine Lash: damage a turn +2.9/+5.0/+4.1 (se 1.1/1.2/0.8). Stated, measured.
  - p6 Brine Barrel x Bleed makers: +2.1/+2.5/+1.6 (se 0.9/1.0/0.6), HP -8.6 at the Act 2 elite. Unstated, measured.
  - p8 Moth Swarm (cost 1, one Wingbeat) x Grit: none; Swarm too weak. Made cost 0, no Exhaust.
  - p9 Corposant x status makers: +4.8/+6.8/+3.8 (se 1.3/1.8/0.7). Stated, measured.
- The expert's drafter scores most route payoffs near the bottom (`routes/out/drafter-view.txt`): Moth Swarm -4.0,
  Salt the Wound -4.0, Red Tide -4.1, Bonfire -1.4, Moth to the Flame -0.9, Brine Lash -0.5, Storm Petrels 0.8.
- 02:25 batch 2 done (`routes/out/d1-decks.txt`, `p10`..`p18`):
  - d1, whole decks at the Act 2 boss, Act 3 elite and Act 3 boss (deaths of 30 at the Act 3 boss): today's kinds
    Energy 21, Trail 1, Spread 4, Block wall 0 (8.7 turns, 13 HP lost); first route decks Flame 30, Salt 8, Keep 30,
    Fog 22. Salt deals the most a turn at the Act 3 boss (135, a third of it Bleeding). Flame banks 10 to 12 Grit but
    dies by turn 4: it has no Block and the ramp is slow.
  - p10 Ship's Bell x2 into the Energy deck without relics: HP lost at the Act 2 boss 52 -> 23 (Pocket) / 28 (no
    Pocket; se 2.3 each). Strongest single card measured.
  - p11/p12 Moth Swarm (0 cost) x2: alone Act 2 elite deaths 28 -> 5; no interaction with Arc Lamp or Grit makers.
  - p13 Haunting Bell x Brine Barrel: none; the Bell alone hurts in a deck with few applications.
  - p14 Moth to the Flame x multi-hit: HP -6.8/-11.0 (se 2.1/2.7), but the bot plays it every cycle and bleeds; cut
    its self-Bleeding from 3 to 2.
  - p15 Bonfire x Grit makers: none at Grit 6 to 8.
  - p16 Spare Wick = Marsh Wisp for the bot; cut as a near-copy (kept as a test card).
  - p17 Low Tide at 2 is worse than nothing; at 1 it takes the Act 2 elite from 28 deaths to 0. Back to 1, flagged
    strong. p18 Low Tide (2) x multi-hit: HP -3.7/-10.7 at Act 1, none on damage.
- Loop finder on the design game (`routes/loops.ts`, 20,000 trials): 0 loops.
- Added: Still Water (boss: hand kept), Glass Chimney, Sounding Line, Ash Moth, Driftwood.
- 02:29 batch 3 (`d2-decks`, `w1-wall`): Act 3 boss deaths of 30: Flame-b 30, Flame-b upgraded 27, Salt-b 13,
  Keep-b 7, Keep with Still Water 25, Fog-b 9 (today: Trail 1, Spread 4, wall 0). Wall check: Fog Bank x2 and Long
  Night lengthen the wall's fights (8.7 -> 9.5 -> 11.0 turns) without saving health (13.2 -> 11.8 -> 15.8). Salt-b with
  Fog Bank x2, Ship's Bell and Long Night: 0 deaths, 41 HP lost, 6.2 turns: the best route deck, and no wall.
- 02:31 batch 4 (`p19`..`p23`, `c1`, `c6`): Long Night x Glare +1.8/+4.0/+3.1 damage (se ~1.5); Ash Moth x multi-hit
  +4.1/+3.8 (se 2.2/2.0); Fish Hook x Live Ember +3.6/+7.6/+6.3 (se ~1.2); Barrel x Salt the Wound and Wingbeat x
  Afterglow none. c3 repeats Grit x multi-hit (HP -3.2/-3.3, se 1.7/1.6) and half repeats Barrel x Bleeding (HP -4.6,
  se 1.6, at the Act 2 elite only).
- 02:32 batch 5 running: what Steady Flame needs (Coral Crown, Bonfire, a 1-cost Storm Petrels, Pilot Light, Glare with
  Long Night, Ship's Bell).
- 02:33 batches 5 and 6 (`f1`..`f3`): Flame stands one tier up. Bold deck at the Act 3 boss: 3 deaths of 30 (expert),
  0 (c3), 158 a turn, with Coral Crown and Star Chart; with North Star in place of either, 11 to 13 deaths.
- 02:35 Flame's base faces raised to the bold numbers (Candle End 2, Trim the Wick 3, Wingbeat 3 x2, Storm Petrels cost
  1 for 3 x4). `f4-flame-new`: unupgraded, Coral Crown and Star Chart, 5 deaths of 30, 153 a turn; today's Chart and
  Star 13. Loop finder after the change: 0 loops. Drafter view re-run.
- 02:40 deliverable written: `moth-pool-design-routes.md`. Done.
