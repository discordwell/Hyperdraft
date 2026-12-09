# Her Mark 4a: the look (notes)

Run: 2026-12-09, worktree `yard-story` at 7b461043. I change no code. Report: `her-mark-4a-look.md`.

## Log
- started: read worker.md, the integrator's report (her-mark-4a.md), stage 1's look for method.
- Setup: wiki:build ok (360 pages); client:build with final/B (572 keys, 512 real, 60 drawn). Driver: scratchpad driver.ts (one Chromium,
  new headless), site on 4951, commands on 4952; the expert (sim makeBot, --skill expert) plays fights through e2e/drive.ts perform;
  saves from headless expert/mid runs (saves.ts) loaded with __yard.loadSave(save,{save:true}).
- Route 1 (expert regular 1063031 from A1 d9, my day choices): d9 chalk passage; Jungle (Learn the marks filled: a second card
  offer, receipt silent); Sorkin; rest d11 (Act 1 rest beat: Augie bust + EMPTY box ~5 s, then the boss); Sorkin's Vault won.
  Seam by hand: close (old: book sold to the Dunne people) -> 4 closing panels (Augie reads and burns the book, Dot by the cage)
  -> heal (black screen, top bar fills) -> ACT TWO · BLACK WATER on the old barrel-hoist art -> home/office/pithead -> office
  day 1 (Rosa's old call "your redhead checks coats here") -> Last Call (get Dot talking; Dot leaves with "a little black
  book"). ~27 s close to office at Normal. Reload on A2 d1: office again with the call. Scenes list replays; Esc returns.
- A2 d2: Study/Rest "No day off until you have followed a lead this act" after FOLLOW on the cold open's pin.
- Rosa's tip filled by mouse: receipt +5/+15 only; close silent; next day a nameless Treasury man phones the elite in; lead card
  and map pin carry the tip glyph cream-on-cream (tone=spot resolves to rgb(243,236,218) on paper). Followed it, won.
- A2 rest line shown about 1 s; A2 study line waits for a press; A2 d7 telephone passage, no joint.
- announce region reads "[panel.a1.book] Ten years of names..." (art keys to a screen reader).
- Route 2 (expert regular 1063031 A2 boss, loaded): boss won, Gin Mill, Master Plan. Esc on the close -> closing cutscene
  autoplays (Hale under / men at dawn / LEDGER: MAYOR LOST IN MINE FLOOD, "Gorski had City Hall by midnight. The Trust still
  had its paper.") -> heal -> card -> Act 3 opening (replayed from Scenes: burned it? / carbon band set / clerk / road) ->
  office: "The lamp outside my window lit itself at dusk..." -> Ball card: "A Treasury man's subpoena for Mayor Hale".
  Act 2 boss close still "Dunne went under ... Dot had walked up the Hill to sell the book back." Gorski is named nowhere
  else in the built game (grep).
- Stop Press (A3 d8 save): night wire filled with a book card; its label flips to "If filled: 15 gold." after the fill
  although run.tip = a3_5_the_athenaeum_choir and gold went 64 -> 79 (the case's own 15). band.ts reads tipLead after the
  tip is noted, so the act's last elite reads as no elite.
- Route 3 (expert regular 1063003, Ledger Cage, 1024x768): The Float taken; Esc on the half-typed close skips to the closing
  cutscene; reload mid closing -> CONTINUE lands on A2 d1 office at 70/70 (heal ran under The Float); the rest of the seam is
  not replayed but 2-opening is in the Scenes list.
- Rest's line shows 1.2 s in every act (durations.ts beatTimings.rest 1200; Act 1's line is the base's, Acts 2-3 new).
- Route 4 (expert regular 1063017, Ledger Cage, Instant + Reduced): the close waits for a press; the cutscenes still run at
  about 3 s a panel. Settings saved (yard.noir.settings speed instant, motion reduced).
- Route 5 (expert regular 1063003 A2 boss, 1024x768): real heal beat wraps the top bar: "ACT 2 BLACK / WATER" and the
  calendar 10 + 2.
- Esc x15 in 1.5 s after the rare: lands on A2 d1 office, call dismissed, nothing broken.
- Night wire with no elite left (the A3 d8 save with a3_5_the_athenaeum_choir added to run.offered, a reachable state):
  label "If filled: 15 gold." before and after; gold 64 -> 79 at the fill -> 94 at the close; the receipt shows +5 and +15
  (the case's) only.
- Lamp on the floor (frame run/expert/regular/1056003/220): "Done: In the casebook: ..." (C4's, listed payless).
- Old save (client fixture old-build.save.json, plain page): "This save is from another build.", 3 RUNS PLAYED.
- Recording (?hooks=1&record=1, new run by mouse, first fight by the expert): POST runlog 204, envelope rec present.
- Wiki: rules 101, 107, 182 ("up to 40 times; cleared after that, the case is passed"), 186, 187 read plainly.
- dist search: no old-hook text (only a source-map comment and the minifier's $4). No console error in any session.
- Closed: browser and server (4951, 4952 free).
