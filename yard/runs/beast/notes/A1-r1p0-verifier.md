# A1 r1 p0 verifier: notes

- Lane: the gameplay lane of beast, branch yard/beast/A1, head 644655730 (integrator checkpoint).
- Late notes read (1): 129 rows, LN6 to LN412, S1-Q1, S1-Q2. Rows placed at A1: LN39, LN125, LN161.
- Plan: read plan.ts, rules.json, modules, examples, tests; run the loop and the gate; make deliberate breaks; check the three measures.
- Gate at 644655730, run by me in the lane: every gate check passes (verdicts in my scratch). mechanic.contract: see below.
- Working copy for breaks: a copy of the lane's yard/ and docs/yard in my scratch; baseline beast suite 575 pass, core examples+run 270 pass.
- Breaks, batch 1 (48 breaks in my copy): 47 caught by the beast suite or core's example tests. One survived: forgiving a dare still open as the room clears (`settle` without `|| clearing`); run.close owes `d.open` anyway, so only the "owed" line goes. Likely an unreachable branch (a clearing door is always a mark), not a test gap.
- Fizzle census again, by the rules unit's tool on dev seeds from 100 (100 Hard runs, measuring rung): adds Slam the Door's shutNow 8 of 9 (89%, empty cage) and Cool Down 2 of 8 (Hype 0), which the first slice never played. The other shares agree within a few points.
- Story closes: Showers and One Wish say the hands went back down the drain, though the fight is won only by shutting them in (T7-close-true's class; the test's pattern misses it).
- Breaks, batch 2 (24): survivors N01 (heldNow line, the last fight's branch of A1's own landsNow mend, no test), N02 (held line with no bars, A1's own cageNarrate mend's other branch, no test), N14 (burst rounding on an odd nerve: Rat Swarm 19, eyes 29, no test), N10 (equivalent: a lost fight ends the run).
- Probe: Go Viral upgraded at Hype 0 is played, used up and does nothing (Squeeze In on an empty cage is refused). cage.picks' edge in rules.json says such a card is refused: false.
- Text game: Read Me the Rules says "Draw 2 cards"; after a put-back the second one draws from below it, and no card or pile line says so (the draw pile line reads "4 (3 unseen)").
- Content: content/fights.ts says the Unknown rooms' optional steps are A1's; every case has optional: null and no report names it. LN325 bears on how they would be built.
- Client: tsc clean; the suite in my copy, under load 130, failed 4 of 259 (integrator: 292 of 292). Rerunning with JSON to read which.
- Client suite: in my copy, fight.test and look.test fail for want of the art run (not copied); in the lane both pass. sweep-sample.test times out at 300 s alone too (380 s real, 317 s CPU, load 45 to 77 from other jobs); the rules unit's lone run took 235 s. Base's test, unchanged by A1: one line in the report.
- Next: write run/results/A1/r1/p0/verifier.md and return.
- Report written: run/results/A1/r1/p0/verifier.md. Late notes read again at the end: no new rows (129).
