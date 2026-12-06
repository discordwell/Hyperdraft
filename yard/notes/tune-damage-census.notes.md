# tune-damage-census: damage as it stands, on Hard first (the baseline and the target for the card work)

Task (2026-12-06): put the economy back where the owner played it (BRIEF 5.11), then measure damage on Hard first
without changing game content: (1) the ceiling (the expert's leaving builds, forced damage builds per deck, the owner's
deck, the starter; per encounter damage a turn, the largest turn, Grit and Bleeding by turns 3 and 6, turns to kill
each elite and boss form when fighting, the share of fights passed by fighting; luck quartiles); (2) the reference
(Slay the Spire); (3) the gap (routes per deck, dead ends, every cap, Exposed and Shaken overrides, Bleeding) and
targets for the build step. Labels: measured, inferred, guess. Scratch: `yard/packages/sim/out/tdc/` (git-ignored).

## Progress

- 16:05 start. `hyperdraft-yard-design-64a80661` already merged (500cd4a3). rulings.md identical to the main line's.
  No earlier census notes or half-written files (git status clean).
- 16:10 the economy back where the owner played it: reverse of 588deb7c, d50c1906 and 9b190b87 on everything but the
  notes and the trace (one conflict in the wiki's onFillAndSwap example: HP 62 at heal 3 -> 64 at heal 5). Study 2
  upgrades; heal after a case Regular 5, Hard 3; after the boss 75%, Hard 50%. economy.ts carries the dated comment
  (2026-12-06, BRIEF 5.11); the bible's 3.1 table cites the owner and its note for the owner says he ruled. The hand run
  re-recorded on seed 19 (meets every check); the recorder reads "Study: 2 upgrades left" (its Two Swings 5x2 fix kept).
  `pnpm game` ok, `pnpm game:soak` ok, trace re-recorded (101 of 101 items moved: the content hash and the heals).
