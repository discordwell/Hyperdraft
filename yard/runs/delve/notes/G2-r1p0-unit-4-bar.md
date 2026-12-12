# G2 r1 p0, unit-4-bar: notes

Paths (lane yard/games/delve/): client/bar.tsx, client/stats.tsx, client/peek.tsx, client/test/bar.test.tsx,
client/test/stats.test.tsx, client/test/peek.test.tsx.
Lane: yard-trunk-lanes/words. Scratch: yard-trunk-lanes/delve/scratch/G2/r1/p0/unit-4-bar.

- 11:5x started. Late notes read: LN1..LN162 as listed at launch, plus LN164 (A2, not mine). Mine: LN158 (tooltips on every control), L143 (peek moves nothing).
06:06 wrote stats.tsx (runCounts, depthWords, keepersWords, statLines, Stats), bar.tsx (gold, keepsakes, kit, depth, stats button), peek.tsx (nextFace, peekAt, Peekable, RaisedFace portal). tsc clean on my files; facts.tsx errors are the frames unit's in-progress work.
06:09 bar.test.tsx: 9 pass; mutation (row+1, a word, no +N chip) fails 3. Next stats.test, peek.test.
06:12 stats.test 5 pass, peek.test 10 pass (faceOf now carries PEEK_LINE when upgrade != null; nextFace sets upgrade null so the raised face has none; test compares to faceOf of tier+1 with upgrade null).
06:14 peek: RaisedFace stops presses (portal events bubble to a card's ActionButton), right-click on it closes. Removed faded inks (contrast). Full client suite running in background for the integrator's list.
06:20 suite: 457 pass, 3 fail (between keepsake take, rendered ending to-title, run-page Wren mark): pages unit's in flight. Report written: run/results/G2/r1/p0/unit-4-bar.md. Done.
