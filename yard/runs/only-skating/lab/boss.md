# What each boss does on its turns: only-skating

hard, the boards 24 runs of strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000)) met each boss and elite on (confirm seeds), each played 3 times, and people's own recorded fights as they played them; content cebf2a28d6cfb1a0, engine 3b7159690b0275e0, players 6ebf9a1aba0d379c. A foe turn threatened when it took something from the player who was there (health, Block he laid, a card of his put out of play) or would have taken health or a card had he answered nothing on his turn before it. A turn that only set something up (a foe's strength raised, someone brought in, a status or a card given, a change on the board, his standing defence worn by a hit it took whole) counts when a turn within 2 after it threatens (boss.due-within); a turn no foe stood in is nobody's and not read. The first 2 turns are set-up (boss.setup); a boss fails when more than 25% of its turns after them do nothing (boss.idle-line), by the player's fights or by people's.

| Boss or elite | Act | Fights | Turns after set-up | Did nothing | People's fights: turns, did nothing | Waits before its first threat | What its turns were | Felled on the first turn |
|---|---|---|---|---|---|---|---|---|
| The Provost (elite), read in the lab | 1 | 12 | 33 | 0% | none | 0 | health taken 21, set-up that came due 12 | the starter in the lab: 0 of 12 |
| The Walking Cathedral (elite), read in the lab | 1 | 12 | 71 | 0% | none | 0 | health taken 60, Block spent 11 | the starter in the lab: 0 of 12 |
| The Unbending (elite), read in the lab | 1 | 12 | 48 | 0% | none | 0 | health taken 35, Block spent 13 | the starter in the lab: 0 of 12 |
| The Pay Wagon (boss) | 1 | 72 | 56 | 0% | none | 0 | Block spent 35, health taken 19, answered (bare it took health, a card or money) 2 | Carve: 0 of 15; Hold Tight: 0 of 3; Late Grab: 0 of 3; Showboat: 0 of 6; no scaler: 1 of 45 |
| The Huntsman (elite), read in the lab | 2 | 12 | 93 | 0% | none | 0 | health taken 82, Block spent 11 | the starter in the lab: 0 of 12 |
| The Teeming, Grown (elite), read in the lab | 2 | 12 | 45 | 0% | none | 0 | health taken 25, Block spent 20 | the starter in the lab: 0 of 12 |
| Suet the Cook (boss) | 2 | 72 | 4 | 0% | none | 0 | Block spent 4 | Carve: 5 of 21 (common); Carve + Showboat: 0 of 3; Hold Tight + Showboat: 0 of 3; Late Grab: 1 of 3 (common); Showboat: 3 of 6 (common); no scaler: 8 of 36 (common) |
| The Oathless (elite), read in the lab | 3 | 12 | 99 | 8% | none | 0 | health taken 59, set-up that came due 25, set-up that never came due 8, Block spent 6, answered (bare it took health, a card or money) 1 | the starter in the lab: 0 of 12 |
| Lord Alabaster (boss) | 3 | 69 | 0 | not read | none | 0 | nothing | Carve: 8 of 30 (common); Carve + Showboat: 0 of 3; Hold Tight + Showboat: 1 of 3 (common); Late Grab: 0 of 3; Showboat: 5 of 12 (common); no scaler: 4 of 18 (common) |
| The Last Park (boss), read in the lab | 3 | 12 | 68 | 0% | none | 0 | health taken 67, Block spent 1 | the starter in the lab: 0 of 12 |

Read in the lab: no run reached The Provost, The Walking Cathedral, The Unbending, The Huntsman, The Teeming, Grown, The Oathless, The Last Park, so each was fought from the starter at 10 times its health, to see what its turns do.
