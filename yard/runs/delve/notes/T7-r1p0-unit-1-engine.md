# T7 r1 p0: unit-1-engine notes

Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/graphics. My paths: games/delve/client/{engine,turn,slice}.tsx, games/delve/client/test/engine.test.tsx.

- Started. Late notes read: LN1 to LN35.
- Wrote turn.tsx (turnOf, waits, withCard, takes, cardName), engine.tsx (engine over DelveState), slice.tsx (aim, dug). tsc: my files clean except slice.tsx:40 `dugOf(before, key)`, which is the contract's 2-arg DugOf; grid.tsx is still the template's 3-arg one until the pages unit lands.
- Choices: Work's name uses the plain card names ("Work: Pick on 2"), no "#uid" (WORDS rule 7; shape.tsx's own example). Lay/lift names "Lay X on block N" / "Lift X off block N"; narrate "You lay X on block N." / "You lift X off block N.".
- Late notes re-read: LN1..LN35, no new rows.
- test/engine.test.tsx: 7 tests green (1.4 s). Without the status table in fold, 3 fail (arrival statuses, fight-start statuses, replay differ "the presented encounter differ"): T4-fold-client regression proven.
- Soak (not kept): 16 whole greedy runs (regular/hard x as-decided/ring-and-a-half x seeds 1-4): every step's fold ends on present(after); step+observe at most 7 ms. Kept a 2-run version as a test.
- grid.tsx now has the contract's dugOf (pages unit): slice.tsx typechecks. My four files tsc-clean.
- Late notes re-read: LN1..LN35, no new rows.
- T4-fold-client answered (pnpm yard ask --answer, by unit-1-engine).
- Report written: results/T7/r1/p0/unit-1-engine.md. Final late-notes read: LN1..LN35, no new rows. Done.
