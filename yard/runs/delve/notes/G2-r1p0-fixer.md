# G2 r1 p0 fixer: notes

- start: lane yard-trunk-lanes/words, branch yard/delve/G2, head b63498bef, clean. Scratch yard-trunk-lanes/delve/scratch/G2/r1/p0/fixer.
- work: verifier findings 1 to 8 (run/results/G2/r1/p0/verifier.md), plus the gate's red check screen.clipping.
- late notes at first read: LN1..LN166 (144 rows; new since launch LN164, LN166, both A2/A3).
- 08:45 base suite green (498 + 1 expected fail, 247 s). Late notes re-read: LN1..LN166, nothing new.
- finding 1 done: DelveObs.narrated (fixtures.ts `narrated`), StageLine draws no tab for narration; test fight.test.tsx "captions a pool piece's narrated line...". Break caught.
- finding 2 done: rewardHeading has none for a find at a stop; test between.test.tsx "found at a stop, names none...". Break caught.
- finding 7 done: course Block data-block-shows (face, built, frost, rings), IN_THE_WAY adds it and [data-seam-row]; test peek.test.tsx "stands clear of the seam's face...". Breaks caught.
- finding 3 done: peek.tsx closesOn (listeners, testable on a stand-in window), InDrawer context via inDrawer() on every drawer view (replaces the render-time DOM read); tests peek.test.tsx "what closes an open peek". M03/M05/M06 analogs caught.
- finding 4 done: peek.test.tsx "a peek opens on every page that draws a card" (reward, bench, trader, forge list, deck/draw/discard drawers, fight). M19 caught.
- finding 5 done: hints.test.tsx "a hint done stays done over a reload" (memoryStore, continue). M24 caught.
- finding 6 done: run-page.test.tsx asserts data-tip-line "Wren is here.". M31 caught.
- finding 8 done: `pnpm yard ask --decline G2-relic-none` as a copy of G2-keepsake-leave; comments renamed.
- asks filed: G2-narrated-line (harness, core Line narration), G2-piece-narrated (gameplay, told.ts).
- tsc client + tests clean. 08:47 pnpm gfx --game delve started (scratch gfx-1.log).
