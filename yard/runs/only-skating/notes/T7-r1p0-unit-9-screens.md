# T7 r1 p0: unit-9-screens notes

- Read late-notes at start: LN257 to LN373, 53 rows.
- Lane: graphics. My paths: yard/games/only-skating/art/screens.ts, art/tsconfig.json, art-runs/yard-only-skating/final/hot-rose/{screens,scenes}/**, docs/yard/only-skating/style/references.json.
- Wrote yard/games/only-skating/art/screens.ts from delve's tool: compose:<name> screens with masks; intro-screen:<n> and row scene:<k> frames as scenes; LN314 home-1024x768 line vs the accepted busy line. art/tsconfig.json gains DOM lib. tsc -p games/only-skating/art clean.
- Late notes re-read at this append: unchanged (LN257..LN373, 53 rows).
- Next: --list and the proof on the lane's current build, into my scratch.
- --list on the lane's build (the template's client, 18:38): __yard.frames() throws "frame run-map-1-9 is in __yard.frames() twice". Cause, by replaying the template's policy in node: the policy travels to 9a and the board stays at day 9 (offDuty:rest), so the template pushes run-map-1-9 twice. Template defect: ask T7-frame-twice to harness. The frames unit replaces facts.tsx, so the stage is not held by it.
- Added --dist <folder> to the tool (a proof's build made elsewhere, with --out or --list only), so I can prove it on a scratch build (vite build --outDir) without writing the lane's dist.
- Scratch build of the current client at 19:1x fails: units mid-edit (fight files import LIFTS from art.tsx, not there yet). Retrying.
- references.json: --carry-scenes run; identical bytes (already carried).
- Late notes re-read: unchanged, 53 rows.
- Proof on a scratch build of the client (19:06): --list 136 frames (5 compose, 3 intro-screen, 24 scene); full set 25 screens + 135 scenes; masks on their figures; only page problems are missing glyphs (look unit in progress); LN314 home-1024x768 4.0% vs 12.1%: under.
- Report written: run/results/T7/r1/p0/unit-9-screens.md. Late notes re-read before finishing: 53 rows, unchanged.
