# T4 r1 p0 unit-3-fall-round: notes

- Unit `fall-round`. Paths: `yard/games/pelagic/mechanics/fall/{payload,round,block,turn}.ts`, `yard/games/pelagic/test/{payload,round,block,turn}.test.ts`.
- Promises 5, 7, 9, 10, 11, 13, 14, 23, 30. Breaks 9, 10, 13, 14, grow-order.
- Late notes: 85 rows at first read (LN2001 to LN2085).
- 20:36 round.ts, block.ts, turn.ts, payload.ts built on fall-play's and fall-hunt's helpers; tsc clean in my files.
  fall-play's fixture landed (content ids by `idOf`); payload.ts `followerName` now reads the card by `idOf`.
  The fixture runs the real ink and fall-run, both unbuilt, so every fight throws there for now: I run my tests on a
  scratch copy of the fixture with no ink, the fall's run members and `tell` stubbed (scratch only).
- test/block.test.ts: promises 9, 10 and their breaks pass on the scratch fixture. Promise 10's guards are new
  followers: with ready guards Bold rises (they could strike and did not), and the strike comes bigger and Through.
- Late notes re-read: 85 rows, none new.
- 20:42 test/{round,turn,payload}.test.ts written: promises 5, 7, 11, 13 (with the never-striking player, 3 seeds x 8
  turns), 14 (and F13's flat and by-rule arms), 23, 30; breaks 13, 14 and the grow-order beam. All 19 tests pass on the
  scratch fixture; on the lane's fixture all 19 throw `not built: fallRunInit` (fall-run), then the ink's and `tell`.
- payload.ts: the proposed plan lets a powerless follower with Tend tend (Sea Lily struck for 0 before).
- Ask T4-grow-orders filed (harness): grow-order reads a payload's parts by `cards`.
- yard check --stage T4: my promises are all named; the gates that fail are promise-examples (15-18, 21, 27: other
  units) and mechanic.contract (the pack is still the scaffold's).
- Late notes re-read: 85 rows, none new.
- 20:46 Lantern Shard read as Shoal's whole number (n 2 = "+2 for each other Shoal striker"), tested. The hunter felled
  by a strike or the Bite ends the fight with the kin fled, tested. fall-play has fixed kinSizeOf's double Grown.
  20 tests pass on the scratch fixture. Report written: run/results/T4/r1/p0/unit-3-fall-round.md.
- Late notes re-read before finishing: 85 rows, none new.
