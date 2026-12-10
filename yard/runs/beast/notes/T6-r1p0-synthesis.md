# T6 r1 p0 synthesis: notes

Seat: synthesis. Lane: `yard-trunk-lanes/graphics` (branch `yard/beast/T6`). Scratch folder: `beast-T6-r1-synthesis` in the session scratchpad (LN16).

## 1. Read (2026-12-10)

- Late notes LN6 to LN16 read. LN16 is this stage's: own scratch folder, gate with `--runs` to it, no lasting process, say painted or built and why.
- Three drafts and three judges read. Ranks: rows 2,1,codex; bold 2,1,codex; buildable codex,2,1 (its lens alone; "if painted, keep draft-2 and graft from draft-1").
- Lean: draft-2 as base (plum Beast, his pink alone), with the bold judge's whole bet: draft-1's bright washable tiled Site, the Porter's violet, the cage as a keylined thing.
- The gate needs: `game.json` art block, `final/<style>` named as the catalog names, `references.json` with a picked style (else `art.no-pick` fails).

## 2. Decided and started (late notes read again: LN6 to LN16, no new row)

- Pick: draft-2's line, paint and bet (a plum Beast, a hot pink that is his alone), kept as style `gloss`.
- Grafts. draft-1: the Beast's outline (a mop of fur, no neck, no horns, no nose), a bright cold tiled Site with no dark panel, the Porter in violet, the fence walker (its three pictures carried), the cage with a keylined base, `poses.json`'s shape. draft-codex: the cage as the `defeat` pose (no ask needed), the names of the sample cards, the heading the names check reads.
- Changed from every draft: the Beast's suit is the Site's teal (was grey, aqua, cobalt); the hall moth is cream and lemon (was mint on a mint wall); the pink is out of the core block, so no other figure's prompt names it (draft-2 recoloured figures in code after the tool leaked it).
- Route: the art tool's own. `docs/yard/beast/style/packet-gloss.md` in the one format; `yard/games/beast/art/tables.ts` (data, plus the sample cards and keepsakes painted ahead of the content); `pnpm art:catalog --game beast gloss` wrote 29 jobs; `codex_image.py batch`; then `pnpm art:finals`.
- Carried pictures, seeded into `raw/gloss` under the catalog's names: the fence walker's three (draft-1), three keepsakes (draft-2). Everything else is painted again from the kept packet: 23 sessions.
- `game.json` has its `art` block (run, style `gloss`, references, table `content`).
- Stage A of the batch (2 sheets, 4 idles, 1 card) is running. Stage B (16) follows. Stage files and logs are in the scratch folder.
- The tool writes absolute paths into each picture's `.png.json`; delve's committed ones are relative. Scrub before the end (all of `art-runs/yard-beast`).

## 3. Made and measured (late notes read again: LN6 to LN16, no new row)

- Painted: 24 sessions (7, then 17), all ok. One set aside: `card.do_not_hide` came back with pink tallies because the card closing named his pink. The closing no longer names it; the retake has none. It is in `rejected/gloss/`.
- The Beast's sheet: no horns, a mop with no neck, plum fur, teal suit, pink chalk, pink fingertips. No other figure wears pink (the test holds it at 0.2%).
- `pnpm art:finals --game beast gloss`: 27 finals and `manifest.json`. The moth's height share went from 0.5 to 0.62.
- Grounds are drawn in code as plates in `final/gloss` (`compose/grounds.py`). A ground has no ink line where figures stand, and its wall meets its floor by hue and a soft step, not a line. That took the fights' figure band from 11.0 to 16.2% down to 8.0 to 10.8%.
- A narrow screen keeps the plate's width, so the stage scales with the screen. Figures stand in the band at both sizes.
- Hues: a plate holds inks of its own. The Yard needed a blue-violet sky edge and the Site's green gatehouse to pass (2.5 to 5.1).
- Art check, final/gloss: PASS. Red plus orange 0.0%, chroma 18.2, strong colour 39.8% (floor 27.2%), busiest plate 3.9%, consistency 0 faults.
- Art check, the 10 screens: PASS. Hues 4.26 to 5.28 (line 3.83). Fights 8.0 to 10.3% at 2560 (10.7%), 8.8 to 10.8% at 1024 (12.1%). Outline: weakest 17.7, 6.0% under.
- Gate with `--runs` to scratch: `art.hue-spread` pass (19), `art.vibrancy-and-busyness` pass (23).
- `refs.mts` writes `docs/yard/beast/style/references.json` and `--check` says it is what the script writes.
- Names check and entries check on the packet, tables, compose scripts and jobs: exit 0.
- Scrubbed 93 text files of absolute paths. Asks filed: `T6-cage-stays`, `T6-sidecar-paths` (both to harness).
- `compose/test_style.py`: ok.
- Running: `pnpm game --game beast`, then `pnpm gfx --game beast`.
- Left to do: the report.

## 4. Finished (late notes read last: LN6 to LN16, no new row)

- `pnpm game --game beast`: ok in 75.7 s. `pnpm gfx --game beast` cannot run before T7 (no client); the stage's end skips it.
- The packet's prose is written; the names check spares its "Belongs to one work" section and exits 0.
- The gate run again after the last edit: both pass (19, 23). `refs.mts --check`: the file is what the script writes. `test_style.py`: ok.
- No image process is left. The lane holds: `game.json` changed; `art-runs/yard-beast/`, `docs/yard/beast/style/`, `yard/games/beast/art/`, `yard/games/beast/style/` new. Nothing is committed.
- The report is `run/results/T6/r1/p0/synthesis.md`.
