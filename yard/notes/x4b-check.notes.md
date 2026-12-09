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
- Committed 3565668f (gate: leafFault at each probed end turn, hubFault on every board taking each listed act then the
  first until none, a greedy walk; opening compares uid:card:tier; 5 engine tests; 3 gate tests; X4-contract.md's gate
  text). revert.py: each fix fails a test without it. Cut's gate plants: all caught but "forge forgets its price"
  (a content bug only the game's promise 23 test can see). Builder's plants.py at the head: "gate: value unread" and
  "gate: hub untaken" now pass alone because the new lines overlap them; both lines planted together fail. Opening
  plant (moved text) re-planted: caught. My 38 plants: 4 missed (underTheWin target, hub before walkBeat, wiki text
  check, hesitate event: the last caught by the first game's Bluff tests in the wide set).
- Schema-12 saves (X4 check's saves12.json from 8e0fca85): trunk and head both play 71/71/55/66 steps the same as the
  build before X4; head trails == trunk trails.
- Scratch game moved out of yard/games (scratchpad x4bc/x4bcut-live) before the first game's runs. Text digest at the
  trunk worktree running (x4bc/text-trunk.txt, 2 workers).
- Trunk text digest (x4bc/text-trunk.txt at 230e96c7, 101 items, 1123.9 s on 2): equals the builder's base f163c010.
- The trunk moved (0fceded5: main's line joined, the site unit, run reader). Its changes since 230e96c7 touch no file
  the text digest or the play reads (core manifest.ts, protocol runlog, shell, client, wiki site pages, harness runs).
  Merged clean at e62cf127, pnpm install --offline, pnpm typecheck green, pushed. Head digest --against the trunk's
  running (x4bc/text-head.log), then the trace gate, then pnpm game at 2 workers.
- Head text digest (e62cf127, merged) --against the trunk's: "the same text", 101 items in 980.6 s on 2. Trace gate at
  the head running (x4bc/trace-head.log, 2 workers, takes the worker lock).
- Trace gate (bin/trace.ts --workers 2) waited ~25 min on the worker lock (8 of 8 held by sims running 3 to 6 hours);
  stopped it (only my process: the other agent's `trace.ts --write --workers 3` untouched) and played the items by
  notes/x4b-check-tools/trace-shard.ts in two shards (the sim's own traceLine against digest.txt). Shard 1: 50 items,
  0 differ.
- Trace at the merged head e62cf127 by two shards: 101 of 101 the same as digest.txt (unchanged since 230e96c7).
- Trunk moved again (4dc09ad0, harness HC): merged clean at 88295b75; typecheck green; contract + gate tests green;
  touches no file the digest or the play reads.
- pnpm game --workers 2 at 88295b75: ok in 1139.7 s, 38 steps (fast tests 3635 in 278.7 s after waiting on the lock;
  harness tests 173; ledger ok).
- greedy vs t2 on the cut: 20 of 20 fights the same row every turn, 129 turns (cut/check/same.ts).
- Report written: yard/notes/harness-X4b-check.md.
