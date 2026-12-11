# T7 r9 p1 looker-rules: notes

- Started 2026-12-11. Lane: yard-trunk-lanes/words (branch yard/delve/T7). Scratch: yard-trunk-lanes/delve/scratch/T7/r9/p1/looker-rules.
- Late notes read: LN1..LN114 (929 lines). T7-placed: LN25, LN31, LN33, LN34, LN37, LN39, LN49, LN68, LN106, LN107, LN108, LN114.
- Build: lane dist cloned to scratch (3bf9d80f-dirty, fixer's build 10:13). Served :4877, driver :4878 (one headless browser, mouse events only). Logs -> scratch/logs.
- Played Hard by mouse: title, 3-screen intro (1440), Wolves at the Door (1440, won), resized to 1024x768: Ice Cave (elite, won t11), Under the Floor, Walking Rocks, Bear in the Hill, Great Tor (won), into Act 2 (Lake Eels).
- Candidate findings so far:
  F-oneway: run page Act 1 day 5 offers one way (Bear in the Hill) and nothing else (WORDS rule 8, B5.24 last clause, LN46). Gate's one-way clause never reads it: facts.tsx records only 'run' and 'run-elite'. No ask filed.
  F-tunnel: run page ways drawn at fixed centre columns (grid.tsx cellsOf start=floor((width-n)/2)), so the dug path jumps columns (col4->3->5->3), not a tunnel (B5.27-run-page).
  F-refuse: refusal "Mattock is 2 blocks wide, and Drystone Wall is on block 2, so lay Mattock on the free block (1)" advises a lay that does not fit (mechanics/course/data.ts rowWords.holds; gameplay lane). Ice Cave turn 2, 1024.
  F-opening: Great Tor opens with no line; content fights.ts opening:null though bible has "The Great Tor fills the hole." (LN46 'its own opening'; A1/gameplay).
  F-seam: Act 1 boss reward -> straight into Act 2 fight: no close picture, act card, opening, house (story 8, LN47 'each act's end gets a picture'). Integrator says seam pictures are stand-ins; they are absent.
  F-harder: Ice Cave pays card choice + 30 gold (unspendable) = plain fight (heal 12 both). Known T7-elite-pay (A4).
  F-map: rows ahead blank; LN22 unmet (no map declared; check reads 0).
  F-dull: Ice Cave on Hard t2-t6: Thaw rimed 5 Works running (weights 3/4/3), wall + 2 frozen = one card a turn.
  F-justin-words: newcomer wolf's 'Loses its move' chip says "It waits this turn. It loses its move after that too." (chip stands for next move).
  F-tips: intro SKIP/CONTINUE have no tooltip (shell's; T7-tip-every-control names title/new-run only).
- Late notes re-read: LN1..LN114 unchanged.
- Act 1 -> Act 2: boss reward led straight into Act 2's first fight; engine log says "ACT TWO: THE KING'S STAIR." but nothing drawn. Boss reward: rare cards + 100 gold, no relic (content relics: {}).
- Eels (Act 2) with Light the Room beside (beside glyph distinct from Lampstone/Temper, LN108 ok); Fold + LtR rings woke eels 65..155 every 3 Works (LN55, A1). Lost by empty Works: ending "YOU FALL, AND HIS THINGS GO ON TO YOUR DOOR." (one line, LN40 A1). Back to title tooltip ok.
- Thaw probe (probe/thaw.ts, probe/rng.ts): the engine's own weighted roll gave Breath of Rime on turns 1-5; the rng is independent across turns (20k seeds: 5-in-a-row 0.275% vs 0.243% expected). Luck, not a defect: dropped F-dull.
- Regular run: 10 cards, intro again, resize during Work 1440->1280->1920->1024: plates fade during the replay itself (same at 1440 with no resize), no blank. At rest: no jump. Reload -> CONTINUE -> same fight state. sim:runlog: 2 runs, 158 decisions, 0 refused.
- Gate: fixer's verdicts at this build: blocking only screen.harder-way; harder-way examined 10 pages (run, run-elite x5), so no one-way page read. map-shows-ahead and scene-shown examined 0.
- Temper: card 2/6/12 matches module temperPer 2 (T5 r8); mechanic synthesis sections 3 and 8 still say 3x the rise (doc drift, T3's).
- tips.test.tsx renders Page only; intro SKIP/CONTINUE (no data-tip in the live DOM) are not read.
- Dropped: F-justin-words (the two chips are accurate: waits this turn, then loses its next move).
- Browser and server closed. Late notes LN1..LN114 unchanged. Writing the report.
- Report written: results/T7/r9/p1/looker-rules.md. Final late-notes read: LN1..LN114. Lane untouched by me.
