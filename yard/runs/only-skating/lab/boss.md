# What each boss does on its turns: only-skating

hard, the boards 24 runs of strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)) met each boss and elite on (confirm seeds), each played 3 times, and people's own recorded fights as they played them; content 28fea46ef8bab301, engine 07fefcd221e5f92b, players d54bba1253bc93b6. A foe turn threatened when it took something from the player who was there (health, Block he laid, a card of his put out of play) or would have taken health or a card had he answered nothing on his turn before it. A turn that only set something up (a foe's strength raised, someone brought in, a status or a card given, a change on the board, his standing defence worn by a hit it took whole) counts when a turn within 2 after it threatens (boss.due-within); a turn no foe stood in is nobody's and not read. The first 2 turns are set-up (boss.setup); a boss fails when more than 25% of its turns after them do nothing (boss.idle-line), by the player's fights or by people's.

| Boss or elite | Act | Fights | Turns after set-up | Did nothing | People's fights: turns, did nothing | Waits before its first threat | What its turns were | Felled on the first turn |
|---|---|---|---|---|---|---|---|---|
| The Provost (elite), read in the lab | 1 | 12 | 33 | 0% | none | 0 | health taken 21, set-up that came due 12 | the starter in the lab: 0 of 12 |
| The Walking Cathedral (elite), read in the lab | 1 | 12 | 78 | 0% | none | 0 | Block spent 41, health taken 37 | the starter in the lab: 0 of 12 |
| The Unbending (elite), read in the lab **idles** | 1 | 12 | 41 | 71% | none | 1 | nothing 29, Block spent 6, health taken 6 | the starter in the lab: 0 of 12 |
| The Pay Wagon (boss) | 1 | 72 | 673 | 0% | none | 0 | Block spent 359, health taken 309, answered (bare it took health, a card or money) 5 | no scaler: 0 of 72 |
| The Huntsman (elite), read in the lab | 2 | 12 | 94 | 0% | none | 0 | health taken 75, Block spent 19 | the starter in the lab: 0 of 12 |
| The Teeming, Grown (elite), read in the lab | 2 | 12 | 59 | 9% | none | 0 | health taken 29, set-up that came due 21, set-up that never came due 5, Block spent 4 | the starter in the lab: 0 of 12 |
| Gristle the Cook (boss) | 2 | 60 | 426 | 0% | none | 0 | Block spent 282, health taken 144 | no scaler: 0 of 60 |
| The Oathless (elite), read in the lab | 3 | 12 | 138 | 4% | none | 0 | health taken 91, set-up that came due 41, set-up that never came due 6 | the starter in the lab: 0 of 12 |
| Lord Alabaster (boss) | 3 | 21 | 140 | 0% | none | 0 | health taken 96, Block spent 32, set-up that came due 12 | no scaler: 0 of 21 |

Read in the lab: no run reached The Provost, The Walking Cathedral, The Unbending, The Huntsman, The Teeming, Grown, The Oathless, so each was fought from the starter at 10 times its health, to see what its turns do.
