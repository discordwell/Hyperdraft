# What each boss does on its turns: only-skating

hard, the boards 24 runs of strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000)) met each boss and elite on (confirm seeds), each played 3 times, and people's own recorded fights as they played them; content 0bb2c71f3d8862f9, engine 04e613127cf01a91, players 457b5aedd2291faf. A foe turn threatened when it took something from the player who was there (health, Block he laid, a card of his put out of play) or would have taken health or a card had he answered nothing on his turn before it. A turn that only set something up (a foe's strength raised, someone brought in, a status or a card given, a change on the board, his standing defence worn by a hit it took whole) counts when a turn within 2 after it threatens (boss.due-within); a turn no foe stood in is nobody's and not read. The first 2 turns are set-up (boss.setup); a boss fails when more than 25% of its turns after them do nothing (boss.idle-line), by the player's fights or by people's.

| Boss or elite | Act | Fights | Turns after set-up | Did nothing | People's fights: turns, did nothing | Waits before its first threat | What its turns were | Felled on the first turn |
|---|---|---|---|---|---|---|---|---|
| The Provost (elite), read in the lab | 1 | 12 | 47 | 4% | none | 0 | health taken 19, set-up that came due 16, Block spent 10, set-up that never came due 2 | the starter in the lab: 0 of 12 |
| The Walking Cathedral (elite), read in the lab | 1 | 12 | 97 | 0% | none | 0 | health taken 74, Block spent 23 | the starter in the lab: 0 of 12 |
| The Unbending (elite), read in the lab | 1 | 12 | 50 | 0% | none | 0 | health taken 44, Block spent 6 | the starter in the lab: 0 of 12 |
| The Pay Wagon (boss) | 1 | 72 | 9 | 0% | none | 0 | Block spent 6, health taken 3 | Carve: 0 of 6; Carve + Showboat: 0 of 3; Darkslide: 0 of 3; Hold Tight: 0 of 6; Late Grab: 0 of 3; Showboat: 0 of 3; no scaler: 0 of 48 |
| The Huntsman (elite), read in the lab | 2 | 12 | 278 | 0% | none | 0 | health taken 255, Block spent 23 | the starter in the lab: 0 of 12 |
| The Teeming, Grown (elite), read in the lab | 2 | 12 | 673 | 0% | none | 0 | health taken 568, Block spent 105 | the starter in the lab: 0 of 12 |
| Suet the Cook (boss) | 2 | 54 | 14 | 0% | none | 0 | health taken 11, Block spent 3 | Carve: 0 of 6; Carve + Showboat: 0 of 3; Darkslide: 0 of 3; Hold Tight: 0 of 3; Late Grab: 0 of 3; Showboat: 0 of 3; no scaler: 0 of 33 |
| The Oathless (elite), read in the lab | 3 | 12 | 252 | 0% | none | 0 | health taken 168, set-up that came due 84 | the starter in the lab: 0 of 12 |
| Lord Alabaster (boss) | 3 | 15 | 13 | 0% | none | 0 | Block spent 9, health taken 4 | Carve: 0 of 3; Darkslide: 0 of 3; Late Grab + Pay Them Back: 0 of 3; no scaler: 0 of 6 |
| The Last Park (boss), read in the lab | 3 | 12 | 180 | 0% | none | 0 | health taken 112, Block spent 68 | the starter in the lab: 0 of 12 |

Read in the lab: no run reached The Provost, The Walking Cathedral, The Unbending, The Huntsman, The Teeming, Grown, The Oathless, The Last Park, so each was fought from the starter at 10 times its health, to see what its turns do.
