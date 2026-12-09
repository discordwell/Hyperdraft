# T7 r1 p0: unit-9-packet notes

- Started. Lane: yard-trunk-lanes/graphics on 1158de378. Late notes LN1..LN35 read. My paths: docs/yard/delve/style/packet-print.md, art-runs/yard-delve/batches/**, art-runs/yard-delve/jobs/**, art-runs/yard-delve/final/print/char.delve_wolf.*
- Read: packets.ts (one format), catalog.ts (packetPaths: games/delve/style/packet-print.md, then docs/.../packet-print.md, then packet.md), people.ts, jobs.ts, codex_image.py, draft-1 and round-3 creature prompts.
- Choices: core block = style block alone (figures carry no act block, packet.md s4); act blocks, figure line, reference sentences, sun and empty lines kept as labelled quotes the builder reads with quoteAfter; Character colours = packet.md appearance blocks + new Starving Wolf line.
- pull.py BANNED regex bans "block" too (and blocky, voxel, cube, pixel, lego, founder, torch, flame, candle): the wolf builder lints with it.
- Blast radius: keep.py converges final/print to its table (removes extras) and test_screens.py runs keep.py --check: wolf finals will read as "extra" until keep.py lists them (not my path).
- Measures of finals: salt-eel sat 0.58-0.60 (mostly paper), stone 0.78-0.86 chroma 25-30; floor 0.657, chroma band 11.7-33.7. Wolf coat lilac + narrow violet saddle, little paper.
- LN rows re-read at this append: LN1..LN35, none new.
- packet-print.md written; jobs/packet-proof.mts proves catalog finds it by art.style and reads every block word for word (exit 0; a changed word exits 1). art:catalog --plan now says "style print" (packet.md alone: "no heading ### Core block").
- Pull 1 (3 calls, all ok): look right (gaunt lilac wolf, violet saddle, frost ruff, facing left). Art check FAIL vibrancy: chroma 34.8 > 33.7 (strong 73.9% ok). Saddle C*~54 on 12-17% of the figure. Hit pose reads calm (mouth shut, head up like a howl).
- Pull 2 plan: saddle in Stowe's "dusky grey-violet"; hit words: yelp, eyes shut, twisting away. Pull 1 kept in batches/t7-wolf/rejected/pull-1/.
- Pull 2 idle (grey-violet saddle): chroma 34.1 again, strong 73.1%. Cause: a thin wolf is 20-23% keyline (indigo C* 35-41; the stone is 4%), so the keyline alone adds 7-9 chroma points. Set aside in rejected/pull-2.
- Pull 3 plan (packet.md s9's own fix: more paper, fewer fuller inks, before softening): one lilac ink all over, form in a few indigo cut-lines, a large frost-white ruff, a pale muzzle.
- Pull 3 (one lilac ink, large frost-white ruff, pale muzzle; hit with yelp): batch art check PASS (chroma 30.1, strong 83.2%, red+orange 0.1%). Kept to final/print/char.delve_wolf.*; kept cast check PASS (chroma 29.3, strong 72.5%).
- keep.py --check exits 1 (extra x3); test_screens.py 1 failed. Integrator's (lines in report).
- Sidecars/logs sanitised (no home paths). Report written: results/T7/r1/p0/unit-9-packet.md. Late notes re-read: LN1..LN35, none new.
