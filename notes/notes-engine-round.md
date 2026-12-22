# notes: round lane (worktree ~/wt/round, branch pelagic/round)
- 2026-12-22: read worker.md, ENGINE.md, rules.md, types.ts, design 1-4, table.py, old round/block/payload/foes/turn. Next: core's turn flow, then foes.ts first (tell run lane the hunt data on board).
- 06:10 wrote the hunts' data contract and the two agreements with kernel (foeTakes in foes.ts, atZero "stays", strikeNow in round.ts) on the board.
- Decisions: frenzy adds grow*(turn - frenzies); kin wait on turn 1, order starts turn 2; hunter's stage follows the turn, never the cursor; eat+strike action has a dry twin found by structure.
- 06:50 the round stands on the kernel's engine (pelagic/round, all lanes merged up to kernel 0c560b1db, main 61372a215). Tests: block, round, turn, foes, payload, round-shown (random fights, SHOWN_FIGHTS=n plays more). helpers/hunt.ts makes a hunt and a floor.
- Decided: what a hunter eats adds to its strikes from the next round (table.py), kept in the flag turn.ate till huntRests; Beckon pulls the smallest untapped whatever its order; one blow's events are heard before the dead sink; Blot also keeps the kin away that would come as the next turn starts.
- All the later cards' statics the round reads are in (shell_back, guard_each/all, host_gulp_guard, stingstays, shoal_dead, clear_shoal), and survives, wakedraws, weakBy, LAST_BLOW.
- Times: kinBlocks 0.2 ms, menu 0.7 ms on a full floor.
