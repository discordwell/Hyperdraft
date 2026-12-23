# pages-codex (moth/pages-codex, ports 47901/47902)
- 2026-12-22T06:06Z round 1 started: pages (pages-codex.log) and relic art (pages-codex-relics.log) in parallel.
- relic art round 1 committed (436732e8a), judged stiff; round 2 sent (pages-codex-relics2.log)
- pages round 1 committed as a first pass; judged a wireframe; round 2 sent (pages-codex-r2.log). my shots: /tmp/all.sh R W H -> ~/moth-notes/pages-codex/R
- relics round 2 committed; round 3 (small solid modeller -> flat-toned SVG) sent (pages-codex-relics3.log)
- relics round 3 judged worse (8 sides, y flipped, hull outline), NOT committed; round 4 sent (pages-codex-relics4.log). fallback = HEAD's round 2
- pages round 2 looked at (uncommitted then); round 3 sent (pages-codex-r3.log): 3D shore still, real mistakes
- relics round 4 rejected (mesh lines, 4.5 MB); round 2 restored from HEAD, round-4 code kept in pages-codex/relics/round4-code. Mend round 2 in pages' last round.
- stopped after round 3: pages-opus is on main and better; merge tried and aborted (17 files in conflict, coast.ts gone on main). Driver 47901 stopped. Not for merging.
