# What each boss does on its turns: last-train

hard, the boards 24 runs of strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)) met each boss and elite on (confirm seeds), each played 3 times, and people's own recorded fights as they played them; content 54995f7faad73ddd, engine 7f69becc6646372e, players 084a08389a675746. A foe turn threatened when it took something from the player who was there (health, Block he laid, a card of his put out of play) or would have taken health or a card had he answered nothing on his turn before it. A turn that only set something up (a foe's strength raised, someone brought in, a status or a card given, a change on the board, his standing defence worn by a hit it took whole) counts when a turn within 2 after it threatens (boss.due-within); a turn no foe stood in is nobody's and not read. The first 2 turns are set-up (boss.setup); a boss fails when more than 25% of its turns after them do nothing (boss.idle-line), by the player's fights or by people's.

| Boss or elite | Act | Fights | Turns after set-up | Did nothing | People's fights: turns, did nothing | Waits before its first threat | What its turns were | Felled on the first turn |
|---|---|---|---|---|---|---|---|---|
| The Brand Inspector (elite) | 1 | 48 | 316 | 0% | none | 0 | health taken 257, a card lost 40, Block spent 19 | no scaler: 0 of 48 |
| The Hangman Express (boss) | 1 | 72 | 472 | 0% | none | 0 | health taken 379, Block spent 93 | no scaler: 0 of 72 |
| The Company Town (boss) | 2 | 9 | 29 | 0% | none | 0 | health taken 26, Block spent 3 | no scaler: 0 of 9 |
| The Drovers (elite), read in the lab | 3 | 12 | 130 | 0% | none | 0 | health taken 81, a card lost 37, Block spent 12 | the starter in the lab: 0 of 12 |
| The Devil Himself (boss), read in the lab | 3 | 12 | 287 | 0% | none | 0 | health taken 276, Block spent 11 | the starter in the lab: 0 of 12 |

Read in the lab: no run reached The Drovers, The Devil Himself, so each was fought from the starter at 10 times its health, to see what its turns do.
