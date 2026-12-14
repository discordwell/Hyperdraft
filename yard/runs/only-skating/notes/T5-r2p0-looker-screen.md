# T5 r2 p0 looker-screen notes

- Started 2026-12-14. Lane: yard-trunk-lanes/only-skating/gameplay at 78c6c7500. Scratch: yard-trunk-lanes/only-skating/scratch/T5/r2/p0/looker-screen.
- Late notes read at start: LN257..LN373 (53 rows, last LN373).
- game.json names no client: the screen at T5 is the text game (pnpm play:session), plus whatever the shell draws.
- No client (facts step: "only-skating has no client"), so the size grid cannot be walked; the screen is the text game.
- Tools in scratch: walk.ts (ladder player whole runs -> transcripts in runs/), lines.py (line forms -> forms-*.txt).
- Walked 11 runs (greedy hard 6, regular 2, first-timer 3, random 1) on dev seeds 1035010..1035087.
- Hand session run1 (seed 1035003, hard), branches run1a (ride) / run1b (land), probe1 (typed commands).
Findings so far:
- S1 forecast = ride (payload none = ride, line/payload.ts noneOf): intents + Incoming show the ride case unlabeled, incl. a bail; land case never shown; Ride on never says it bails. Seen: run1 (Incoming 10 vs land 8), random 1035087 (29 vs 27), greedy 1035010 l.83-84 (Incoming 9/4 after Block, landed 5 into Block).
- S2 bail narrated before the hit that causes it, with "Sister 1: Sister 2's Ridden ends." garble (run1a).
- S3 Walk on (nothing owed) still listed after a gift is taken; taking a gift prints nothing (greedy 1035024 l.27-28).
- S4 gods' line + Velvet's stash line play on the map after the stash (greedy 1035010 l.19).
- S5 told lines with no speaker (Sorry, Sister! etc.), toldBy not set.
- S6 strongbox note "1 more for each stack: the coin it has taken from you" (foes.ts:47); her/you person mix.
- S7 Penance reads as one hit; is two.
- S8 follow-up stop dealt a case already named elsewhere on the map (The Holy Stair 4c and 5b, greedy 1035010).
- S9 row 9 four identical Rests.
- seam panels "[scene/a1-close]" tag; won/lost screen one line (story not wired: not this stage's).
- More tools: fight.ts (one fight by typed script), drive.ts (greedy to a screen, then a script), incoming.py (Incoming vs health taken).
- incoming.py on 11 runs: landings 673, Incoming after Block right in 255, over in 418, under 0; rides 59/59 right; plain ends 32/32.
- Follow-up stops: 15 of 16 entered dealt a fight already named elsewhere on the map.
- Confirmed: offer price never grows on screen (debt/hub.ts debtCost); "he takes its gift with him" for a bare debt; overkill "takes 30" on 20 hp with 10 carried; seize narration names a Wright for the Cathedral (foes.ts:299).
- Late notes reread: 53 rows, LN257..LN373, unchanged. Writing report next.
- Report written: run/results/T5/r2/p0/looker-screen.md (13 findings S1..S13). Lane clean at 78c6c7500. Late notes final read: 53 rows, unchanged.
