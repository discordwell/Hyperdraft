# T6 r2 p0 referee: notes

- Started 2026-12-08. Read worker.md, brief, late-notes (LN1-LN16), revise.md, r1 referee report + notes, verdicts/T6.json.
- Lane: yard-trunk-lanes/graphics. No prior notes for this seat.
- Rows to hold: L13-style; carried L139, P7, P13, P17; late notes placed T6: LN9, LN15, LN16; owner rows LN1-LN5, LN12.
- Verified: keep.py --check ok; refs.mts rebuild identical; art check on final/print PASS (1.2%, 28.3, 72.2%, busiest plate 3.6%); plant test exits 1 as meant; gate (scratch runs) fails both, examined 0 (T6-refs not recorded on trunk).
- By eye: all 5 picked screens at 1440, Fell/Salt further, Noon 1024, tabletop Fell. Further is hard to tell from picked. Wren HP on screen (31/50, 42/50) disagrees with the HUD (38/50). Keld still holds a spanner. Tabletop alt keeps cost seals, piles, Ring button; hue 1.66-3.23.
- Probes (scratchpad/probe): without the card row the Salt drops to 3.73 (picked) / 3.13 (further) hues: under 3.83; the accepted screens hold theirs without cards (3.81-5.90). Further moves the screen mean dE 0.6-2.5, chroma +0.6..+2.5. Screen chroma 12.6-25 vs accepted 41.6-42.5.
- Busy split (picked 1440): ground+furniture 5.4-5.7 of the band on every fight; interiors 2.9/4.2/5.8; rings 1.5/2.0/3.5; figure area 9/12/16% of the band. Kept figures' interior edges: Wren 46%, Stowe 50%, Keld 39%, hungry 26%.
- Probe prompts kept "paper's grain and small gouge marks" + "soft and a little chalky": the cause the revise names was not tested by dropping it.
- Hue-line anchor 3.83 is the office screen, red 44% / red+orange 36.5%. Mean 4.98; no delve screen reaches it.
- Stop page rendered from a scratch copy: 15 figures; first caption says two treatments, both cool.
- Late notes at this append: LN1-LN16, unchanged.
- r1's gate blocked on "asks": T1-art-poses (to graphics) is still status open; harness/run/state.ts:357 blocks a gate on every open ask to the lane. r2 leaves it open, so r2's gate blocks again. Finding.
- Stop look in run/stops/1 matches harness/stop/read.ts ("written by the stages before the page").
- No home paths in new files; __pycache__ ignored; title only in two docstrings (kit.py, screens.py), no identifier.
- Late notes at this append: LN1-LN16, unchanged. Next: write report.
- Report written: results/T6/r2/p0/referee.md. Final late-notes read: LN1-LN16. Finishing.
