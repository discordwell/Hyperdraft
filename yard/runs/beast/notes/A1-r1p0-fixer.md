# A1 r1 p0 fixer notes

- Lane: gameplay lane of beast (printed by `stage where`), branch yard/beast/A1.
- Started: read worker.md and brief; reading verifier, integrator, architect reports and late notes.
- Read the verifier's eight findings, the integrator's report, late notes (LN6..LN412, S1-Q1, S1-Q2) and asks. The four asks this stage closes are closed; T7-close-true is only partly true (finding 3).
- Plan, by finding:
  1. Go Viral, better face, at Hype 0: refuse in cage canPlay (mechanics/cage/index.ts), REFUSED.hypeNone; edge of cage.picks names it. Regression test.
  2. Read Me the Rules' put-back: the cage words say the card put back waits for the next hand (words.ts cageCardText, topdeck). words.test.ts line 124 moves.
  3. Story closes: The Showers, One Wish, The Drain say the things are shut in; story.test.ts pattern widened to escape claims. Docs story/synthesis.md and words/VOICE.md already named by Amends lines in a3b2865d3 and 644655730 (same finding class).
  4. end-said.test.ts: heldNow case (boss, last fight) and held door with no bars.
  5. cage.short says "rounded down"; new example burst-odd (Rat Swarm 19 -> 9) in examples/door.ts, listed in rules.json.
  6. cage.kept edge says no example plays the shop; pack.test.ts promise 14 holds it.
  7. Dare rules to "you"; dare.lost drops the fixed 7, dare.step states 7 and the step.
  8. Optional steps: header line moves to A4, ask filed (gameplay -> gameplay, stage A4) with LN325's terms.
- Done: 1 (canPlay doublesNothing + REFUSED.hypeNone; edge still to write), 2 (topdeck words; words.test.ts), 3 (story closes, story.test.ts widened, story/synthesis.md and VOICE.md amended), 4 (end-said.test.ts two cases; each fails under the verifier's break, checked).
- Done: 5 (cage.short says rounded down; example burst-odd on the Drains' Rat Swarm, 19 -> 9; caught a ceil break), 6 (cage.kept edge), 7 (dare rules to you; dare.step carries 7 and 3; rules-file.test.ts class test), 1's edge and test (test/refused.test.ts; fails with the refusal taken out), 8 (fights.ts header; ask A1-optional-steps filed, assigned A4).
- T7-close-true: already closed; `--answer` keeps the first answer. The report says it is now true.
- Next: beast's whole fast suite, tsc, client typecheck and suite, the gate.
- Checks so far: fast suite 581/581; tsc clean (beast, client, client/test); mechanic.contract, player-text-words, promise-examples, text-from-data, owner-numbers, board-ways, map-made pass. Client suite running (scratch client-suite.json). Report drafted at run/results/A1/r1/p0/fixer.md with placeholders for client, page checks, fight ends.
- Client suite: 291/292; sweep-sample.test.tsx timed out at 300 s, and again alone (314 s real, 317 s CPU: the verifier's base reading was 317 s CPU). Base problem, T7's test.
- page.every-card-renders pass (25,731), page.says-true pass (59,398). fights.every-fight-ends running (scratch ends.log).
- fights.every-fight-ends pass (1,521; reading remade on this code). All A1 gate checks pass. Report written. Late notes: 129 rows, unchanged since start.
