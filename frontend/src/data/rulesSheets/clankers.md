## Goal

Bring the bot's **workshop integrity** to 0. Each workshop starts at its Core's number, 22 to 27. You start with 7 cards from a 60-card deck.

## Your turn

Your units untap, your hand refills to 7, and your **compute** resets: 4 on your first turn, then 5, 7, 9, and 10 from then on. The bot gets 4, 6, 8, then 10. Unspent compute is lost.

You play cards in **Assemble**, fight in **Combat**, and play cards again in **Reassemble**. **Pass** moves to the next step. In Reassemble it ends your turn, and the bot plays its whole turn at once.

## Cards

A **chassis** is a unit with power, integrity, weapon slots and add-on slots. A **weapon** adds power to its chassis and fills weapon slots. An **add-on** adds power and integrity and fills one add-on slot. A chassis shows its numbers with its parts counted.

A weapon or add-on with no chassis is a **solo part**: a 1/1 unit, unless its text says otherwise. A part you play from this board always lands as a solo part.

A **transient** is used once, then goes to your scrap heap. A **structure** stays. You keep at most 3, and a fourth sends your oldest to the scrap heap.

**Scrap** is a second resource that some cards give and others spend. You hold at most 10.

## Combat

Press **ATTACK** on one untapped chassis, or **Pass**. The fight happens at once and play moves to Reassemble. The bot may block your attacker with one untapped unit. You cannot block the bot's attackers.

An unblocked attacker deals its power to the other workshop. An attacker and its blocker deal their power to each other at the same time. Attacking taps a unit until its owner's next turn.

Damage stays on a unit from turn to turn. A unit is destroyed when its damage reaches its integrity, and a destroyed chassis takes every part on it to the scrap heap.

## Deathclock

During the bot's turn, once either library holds 5 cards or fewer, the deathclock starts. On each bot turn after that, both workshops lose 2, then 4, then 8, doubling each time.
