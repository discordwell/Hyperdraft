# Runs of HOLD FAST behind its readings

Runs of test players on Regular, on build 562f6fb25c5d99e01d7bac345b860336df39912f. No run of anybody else goes in here.

- `A.jsonl`: act 1 ends at the Muster, day 11. The page after it told no worst moment; it was day 6, 6 blood from the Lurker's missiles.
- `B.jsonl`: act 1 ends at The Forty, day 11. All 3 blood of the act came from a Lurker's missile in the first fight.
- `C.jsonl`: act 1 ends at The Winch, day 12. All 4 blood came from one blow of the Winch. The run goes on into act 2 and grows here until it ends.
- `D.jsonl`: act 1 ends at The Forty, day 15. The page tells days 10 to 15 and 8 blood: 3 from a Lurker's missile on day 12, 5 at The Forty. The three people who came aboard are not on it.

One act of the player a line, as the page records it (`packages/protocol/src/runlog/format.ts`). `pnpm sim:runlog FILE --out DIR`, in a tree of that build, tells a run turn by turn.

A and B were played a second time: their pages were closed before their records were kept. The seed was found again from what the players had seen, and every press of theirs was given again to the same page. So their moves are the players' own, and the times in them (`startedAt`, `ms`, `wait`) are those of the second time. C and D are the records of the runs themselves.
