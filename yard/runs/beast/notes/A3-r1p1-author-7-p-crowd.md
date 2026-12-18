# A3 r1 p1: author-7-p-crowd (P-crowd)

Lane: the gameplay lane of beast (worktree printed by `pnpm yard stage where A3 --game beast`), branch `yard/beast/A3`.
My paths: `yard/games/beast/mechanics/cage/pool/crowd.ts`, `yard/games/beast/mechanics/cage/ops/crowd.ts`,
`yard/games/beast/test/pool/crowd.test.ts`. Builds: 5.7; Special Guest and its number, the heads readers, the chain;
Velvet Rope, Name Tags, Collector's Shelf, Clown Car.

## Log
- Start: read worker.md, the brief, the contract report. No notes file before this one.
- Late notes read at start: 131 rows (LN6 to LN416, S1-Q1, S1-Q2). A3-placed: LN30, LN176, LN183, LN247, LN256, LN364.
- NEED (contract / P-rules), found 17:17: an import cycle now crashes every test file whose first runtime import is
  `mechanics/cage/rules.ts` (test/rules.test.ts, test/pool/crowd.test.ts as the contract left it, every test through
  test/helpers/fake-room.ts first): rules.ts -> ops/index.ts -> a family or dare/cage-side.ts that imports value.ts ->
  port.ts -> words.ts, whose top level (`CAGE_RULES`, `burstRounding`) calls rules.ts's `burstFright` before rules.ts has
  run: "TypeError: burstFright is not a function". Entering through ops/index.ts or content/index.ts first is fine. The
  fix is in a shared file (words.ts: make `CAGE_RULES`' burst words lazy, or move `burstFright` out of rules.ts into a
  leaf such as tuning.ts). My test imports content/index.ts first meanwhile.
- 17:40 Built: pool/crowd.ts (14 cards at the skeleton's shapes), ops/crowd.ts (9 words, Special Guest's count, value,
  shown, marks, 4 trophies), test/pool/crowd.test.ts (47 pass). Late notes re-read: 131 rows, none new.
- NEED (contract seat, skeleton): squeeze_in's faces as `barsByPush, bars` and help_me_out's as `barsOnRun, bars` (the
  reader or the power's rule first, its floor after, as speaker_stack and giveaway now are). Why: each opens "Put up #
  bars." as Put Up Bars, Steel Bars, Double Up and Lean In Hard do, and is used up where they stay: test/words.test.ts's
  look-alike test fails on Squeeze In now (4 pairs), and page.look-alike would list Help Me Out too. I write both cards
  in that order as soon as the skeleton says so (my test reads the skeleton).
- NEED (integrator, bible/plan.ts scalesSaid): "its Fright" gains Domino Effect's words: `/\bdouble its Fright\b|\bits
  Fright lands on\b/i`. Its card: "Frighten a thing 5. Its Fright lands on the loose thing to its right too. Loud 1."
  mechanic.scales-said fails it until then (scales-stray).
- NEED (P-rules, examples/door.ts push-by-class): it plays Bump in the Night, now `scareLoose 4, calm` (synthesis 5.7):
  the eyes end at Fright 9 and the moth runs in at 9 with 1 panic, pushing 5 (the calm comes before the run-in). The
  example's numbers or its card change.
- NEED (P-rules, value.ts): export `A_FIGHT` (and `LATER`) so families size their worth on one fight; ops/crowd.ts
  copies the numbers it reads in `FIGHT` meanwhile.
- 18:05 The contract seat swapped squeeze_in and help_me_out in the skeleton (rule or reader first, floor after); both
  cards now written so. test/words.test.ts's look-alike pairs on Squeeze In are gone (the four left are The Crowd Goes
  Wild's, P-show's).
- Defect found and fixed (regression test in test/pool/crowd.test.ts): Special Guest's count read only the things it
  stood on, so the sim's `withCount` set it on nothing and `riseOf` saw no rise: content.counts-explained said "no card of
  the pool makes it". Read on every thing now: it stands in 70 fights, raised by cards, shows in 49 with Plus One, its
  main move "pays the run money at the turn's end", as claimed. FOR P-show: On Camera's count (ops/show.ts `read`) has
  the same fault ("On Camera: nothing raised it ... and no card of the pool makes it").
- Fire: `sim:coverage 0 4000 0 --workers 1` in scratch: every card played in whole runs; of my trophies only Clown Car
  never fires (rarity boss, offered after a boss once A4 writes the acts: plan.unfired, the integrator's).
- Asks filed to graphics: A3-card-{plus-one,group-photo,bring-friend,domino,conga-line,packed-house,help-me-out},
  A3-guest-count, A3-trophy-{velvet-rope,name-tags,collector-shelf,clown-car}. Art handoff written to the run folder.
- Late notes re-read 18:05: 131 rows, none new.
- 18:20 Report written (run/results/A3/r1/p1/author-7-p-crowd.md). Late notes re-read: 131 rows, none new.
