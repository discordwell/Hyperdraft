# T7 r9 p1 looker-first-timer: notes

- Started 2026-12-11. Lane: yard-trunk-lanes/words (branch yard/delve/T7). Scratch: yard-trunk-lanes/delve/scratch/T7/r9/p1/looker-first-timer.
- Late notes read at start: LN1..LN114 (last LN114). T7-placed rows: LN25, LN31, LN33, LN37, LN39, LN49, LN68, LN106, LN107, LN108, LN114 (+LN34 shared).
- Build: copied lane dist (3bf9d80f-dirty, contentHash d1c80c2bc3c5dfcc) to scratch build/, served on 4897 with logs to scratch logs/. One headless Chromium via tools/hold.mjs (port 9391).
- Run A, Hard, 1440x900: title (no picture), new run, intro 3 pictured screens (ok), Wolves fight won T7 at 60/70 then +10. Reward: Cairn taken; forge Mattock on run page.
- Seen so far: map shows only the next row (rows 3-5 blank) -> LN22/ledger golden rule unmet, check reads 0. Card glyph 'tier 1' unexplained. Title "his things" vague. Gold only in sr live line.
- Late notes re-read before append: still LN1..LN114.
- Run A continued: Walking Rocks (won), Ice Cave (harder; pays +30 gold vs 15, gold not on screen; heal same 12), Bear in the Hill, Three Wolves, Great Tor (won, banner "ACT ONE'S LAST FIGHT"), Act 2 seam title card into Out of the Lake. 128 acts replay to saved hash 594bd3c4624e3c3b (tools/replay.ts).
- Findings so far: map one row ahead only; ways on not adjacent to Wren (col 5 -> cols 3,4); Lampstone laid after front foe falls shies nothing, card words promise it; Drive Home face "5x/8x cairn" vs 10/20/35/55; batter glyph on Tor intent, wall broke unforecast; Temper/Fold tooltips 90-110 words; no act-end picture (LN47); harder way pays nothing seen.
- Runs B-E at 1024x768, Names on, motion off: Regular loss by empty Works (ending one line), resize sweep with a card held (no pops, no scroll, no stray tooltip), refused lays (Rubble, occupied block) say why, Undo, draw pile drawer, Regular run to the run page (Names give stops no names). 5 recorded runs replay to their end/saved hashes.
- Asks matched: T7-lamp-words (open) covers the Lampstone/front-foe finding; T7-elite-pay (open) the harder way. No ask exists for the map-ahead or the ways-off-centre finding.
- Cause found: grid.tsx cellsOf centres the ways (start = floor((width - ways)/2)), ignoring the column dug last.
- Late notes re-read before report: LN1..LN114, none new. Browser and server closed.
