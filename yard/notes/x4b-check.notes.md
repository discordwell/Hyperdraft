# X4b independent check: notes

Progress log, appended as work goes. Continue from the last entry.

- 2026-12-08 start. Branch yard-x4b at 545a3b58 (builder's last). No prior check notes. Read worker.md, harness-X4.md,
  harness-X4-check.md, X4-contract.md, harness-X4b.notes.md, mechanic.ts. Plan: (1) port the X4 check's delve cut to a
  scratch game of my own on the contract as it stands, 20 fights greedy + 20 t2; (2) plants per new member and gate
  line; (3) first game: text digest vs trunk, trace proof, schema-12 save, pnpm game at 2 workers; (4) merge trunk.
- Cut ported to yard/games/x4bcut (scratch, uncommitted; tests under check/, own vitest config, so pnpm game never
  runs them). Every REACH gone: mech data on cards/cases/enemies, hesitate, starterTier 1 / topTier 4, cardText, rime as
  enemyOp (Rime Crow's Hoarfrost has no hit), forge hub (raise:<uid>, 4 ore, up to the act's metal), value (ore 5.4 HP,
  told arrival = mean hit x 2), tell, beats [], spendLimit 0. T4 gate passes (yard check wrote runs/x4bcut/verdicts:
  deleted it; run the check by script from now on).
- Results: 20 fights t2 with value: digs 29 of 60 turns a dig fit, 80/96 seam ore, 20 fights dug (12 whole, 8 part),
  20 won. Without value: 0 ore. Greedy == t2 exactly (no card is played alone: the turn is one payload, both pick it by
  leafValue). Built turns: digs plain; refuses 1 ore at a mark, takes it away from a mark; kills rather than digs;
  braces at 5 HP rather than dig, digs at 60. Share vs ore worth 0/0.5/1/2: 0/.44/.83/1.0.
- Forge: 3 t2 runs, 7 forged acts, tier +1 and 4 ore each, board text "Between fights", named "forge Pick #1 to
  bluesilver (4 ore)", typed by number and key, run logs replay equal. 513+ faces with words (encounter, board, fence,
  study); peek slate->bluesilver.
- Text game, 10 typed fights: no energy/Drunk/spend/step lines. Left: every starter card reads "Pick+" (the first game's
  upgrade mark counts tier>0; slate is tier 1); "(rule 181)"/"passed" on the cleared-room lines; "(rule 54)"; "Window:
  empty". Wiki card page: tier 0 and "upgraded" tier 1 only, and a cost column (the width).
- Gate plants on the cut (games/x4bcut/check/gate.ts, by script; yard check writes under runs/): caught value writes at
  every leaf, risk value writes, value writes HP, risk hub always listed (L62), card words blank at a tier and blank
  face, opening drops a card / moves one to discard, enemy op naming a module without enemyOp (also inside an if), the
  document's breaks 1 and 2. GREEN: value writes only at a won leaf; value NaN only at a won leaf; risk hub listed only
  once something was heard (L62 unread); forge listed forever once it can pay; opening that turns a Pick into a Mattock
  (rewrites run.deck, uid kept). Cause: the probe values only step states (never a won leaf) and takes hub acts only on
  the fresh run's board; random play reaches at most one later board, with 0-2 ore (probe-reach.ts).
- Gate fix written (contract.check.ts): leafFault values the leaf of each probed end turn (won included), hubFault on
  every board, a fourth walk by the sim's greedy player (300 steps) that earns what a module sells. Tests appended to
  harness/test/mechanic-contract.test.ts (won-leaf write/NaN, risk hub once the mason can be paid, a mason that does
  nothing). Not yet run (plants were editing packages/).
- Engine plants (notes/x4b-check-tools/plants.py, 38 finer than the builder's): 9 missed by the builder's tests:
  underTheWin target w/o mech, hub before walkBeat, hub menu unguarded, peek off the hand ignores words, discard/window
  faces ignore words, wiki text check ignores words, cleared room in "case", risk enemyOp unguarded, hesitate no event.
  A full fast-suite run per plant stalled on the machine's worker lock (8/8 held by other runs): killed it; the kill
  left eval.ts planted, restored from its copy (never kill plants.py mid-plant). Re-running the 9 on a lock-free set
  (core, mechanics, protocol, wiki, sim contract/save/keys: 77 files, 868 tests, 45 s).
- Engine tests + the opening's fix (pileCards: uid:card:tier) staged as scratchpad x4bc/apply-tests.py, applied after.
- First game: no trunk move since the builder's merge (origin/yard-trunk 230e96c71 in HEAD). Own trunk worktree at
  scratchpad x4bc/trunk (pnpm install --offline). Schema-12 saves: the X4 check's saves12.json (base 8e0fca85) copied
  to x4bc/; notes/x4b-check-tools/saves-play.ts plays them at a root and writes the trail (trunk vs head).
