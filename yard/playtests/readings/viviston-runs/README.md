# Runs of HOLD FAST behind its readings

Runs of test players: A to E on build 562f6fb25c5d99e01d7bac345b860336df39912f, F to H on 07dfa6cc86e552d556cc734f922b204f95a1f74a, I to M on 290aae7a84c73ec1733c0d064821d99edd7faeb0. A to K are on Regular, L and M on Hard. No run of anybody else goes in here. 07dfa6cc86 accepts A to H, order by order, and 290aae7a84 accepts I to M.

What each player called the worst moment, and who mattered to them: [worst.md](worst.md).

- `A.jsonl`: act 1 ends at the Muster, day 11. The page after it told no worst moment; it was day 6, 6 blood from the Lurker's missiles.
- `B.jsonl`: act 1 ends at The Forty, day 11. All 3 blood of the act came from a Lurker's missile in the first fight.
- `C.jsonl`: act 1 ends at The Winch, day 12. All 4 blood came from one blow of the Winch. Act 2 ends at the Shieldwall, day 22; its worst turn was day 15, a wound of 39 that bled 17. Lost in act 3, day 24.
- `D.jsonl`: act 1 ends at The Forty, day 15. The page tells days 10 to 15 and 8 blood: 3 from a Lurker's missile on day 12, 5 at The Forty. The three people who came aboard are not on it.
- `E.jsonl`: act 1 ends at The Winch, day 11. Act 2 ends at the Shieldwall, day 23; its worst fight was Old Khan on day 21, 70 blood to 17. Lost in act 3, day 27.
- `F.jsonl`: act 1 ends at The Winch, day 10, and nothing cost blood. The Ram Head did 29 at the Flayer, day 5. Four came aboard; the page leaves out Ulla Brandt, freed in that same fight.
- `G.jsonl`: act 1 ends at the Muster, day 13. The only loss was day 5, a wound of 5 by the Ambush that a hand held down to 2. Norm did 31 at the Muster.
- `H.jsonl`: act 1 ends at The Winch, day 16. The only loss was day 8, 4 blood by the Snatcher. The Slow Fuse did 50 on day 10: the Grinder thrown at the Snatcher, 25 to each. The page draws a Raider there, which came only later in that fight.
- `I.jsonl`: act 1 ends at the Muster, day 10. All 4 blood that fights cost came there, in its first two turns.
- `J.jsonl`: act 1 ends at The Forty, day 12, on a phone. Fights cost 8 blood: 4 by the Mocker on day 4, 4 at The Forty.
- `K.jsonl`: act 1 ends at the Muster, day 11. Fights cost 8 blood: 6 from the Lurker's missiles on day 2, 2 by the Flayer on day 6.
- `L.jsonl`: Hard, lost in act 3 on day 33, against Absolute. Act 1 ended at the Muster, day 11; act 2 at the Shieldwall, day 21. Sentence on day 28 cost 51 blood, the fight on day 31 cost 37.
- `M.jsonl`: Hard, lost in act 3 on day 33, against Talok: 60 blood came out of two wounds, and there were 59. Act 1 ended at the Muster, day 13; act 2 at the Shieldwall, day 24.

C and E lost on purpose: from act 3 on their players had been asked to end every turn at once, so that somebody would read the last pages. Nothing before act 3 was played that way.

One act of the player a line, as the page records it (`packages/protocol/src/runlog/format.ts`). `pnpm sim:runlog FILE --out DIR`, in a tree of that build, tells a run turn by turn.

A and B were played a second time: their pages were closed before their records were kept. The seed was found again from what the players had seen, and every press of theirs was given again to the same page. So their moves are the players' own, and the times in them (`startedAt`, `ms`, `wait`) are those of the second time. C, D and E are the records of the runs themselves.
