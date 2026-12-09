# HG check notes (independent checker of harness unit HG)

Head at start: 1f1a41923 (origin/yard-hg-a).

## Progress
- start: reading HG reports, the asks, the slice's reports.
- open asks to harness in the live run now: 31 = the integrator's 26 + 5 filed by T7 r2's lookers after
  (T7-cover-wrapper, T7-tip-nested, T7-intro-keys, T7-shell-words, T7-off-pace). HG answers none of the 5.
- T7 r1's own gate (runs/delve/results/T7/r1/gate.log, verdicts/T7.json): every screen.* gate "examined 0":
  evidence "the facts were read by walker 518ca3d30f9b, the facts module is now 57cd2312ceba: run pnpm gfx".
  The gate takes the trunk (advance.ts trunkAtGate) AFTER the round's pnpm gfx, the trunk changed loops/facts.ts
  (HF), so the facts went untrusted, the floor (verdict.ts settle, under-least) made it fail, and a look-fix
  round (r2) opened on nothing the slice did. HG changes loops/facts.ts again -> same at r2's gate if HG lands
  on the trunk after r2's pnpm gfx. Candidate finding #1.
- Scratch slice: $S/slice = detached worktree at lane head 8bdc8dd32 (no r2 commit yet; r2 work uncommitted in
  the lane), branch hgcheck/slice-scratch (local only), yard-hg-a merged (2867ceb46), node_modules linked from hg-a.
- pnpm gfx --game delve (port 4977): green 75.7 s; delve client tests run; 14/14 own plants, 10/10 carried by stub.
- T7.md lost "and never from another game's" (HG-C, to fit 500 words). Delve's verifier M08 was the first game's
  "Let the day pass" in delve: that clause was live. Candidate finding for part 4.
- "Yard Bull" as a button: sha256("yard bull")%3 = 1, so sampleOf skips it: never asked, never failed.
- Look-fix rule on the live records (scratchpad tools/lookfix.ts; afterGate at yard-hg-a, delve's real state.json,
  asks.jsonl, T7 r1 p0/p1.json, a passing verdict): r1's own items still open a look-fix round (7 defects); 2 listed
  as waiting ("Waiting on ask T7-glyph-break", "...T7-card-text-fill"); the items that name asks in parentheses
  (T7-keyline-walk, T7-title-pages, T7-plants-no-choice, T7-drag-resize, T7-settings-tip) are read as defects.
  Made up: filed open ask -> done, listed "(waits on ask ...)"; no ask -> look-fix r2 (look 1); unfiled ask ->
  fix round (fix 1); parenthesized id -> look-fix; the stage's OWN defect that mentions a filed ask in backticks
  in passing -> stage done, defect listed as waiting (loophole).
- Slice gate at lane head + HG (scratch, gfx -> gfx:input -> screens -> check): 13 checks; screen.hand-veiled FAILS
  at hall-8@1024 (Pick 0%, Drive Home 0%, Chisel 2%, Mattock 0%); screen.truth passes with 0 figures (delve states
  none) and 480 controls; words.cold-read-list advisory examined 0; art.screens band 7 of 20 out. gfx:input 14/14,
  plan listed seeds 15, 14, 2; seed 15 reached title, newRun, fight, reward, run, ending.
- B0 (cover.ts liftOver also skips an element that holds a card in reach, one clause): hand-veiled passes, 24/24
  plants still shown, every hall-8 card reads 1. So T7-cover-wrapper is the harness's (HG-A called it delve's layout).
- B0 side effect: screen.resize-sweep went "examined 0" because pnpm gfx rebuilt the client to a new build id
  (e962c87c5f4c -> 0b6e873ee930) with only gfx/cover.ts changed. To check: is the client build deterministic?
- Words plants (tools/words-plants.ts, first game's new census route; readers opus, codex, sonnet):
  owner's line mid Act 1 (after #759): fails 2 of 3 on "nobody says it" (sonnet passes; "carbon" shown in 2 told
  pictures). Yard Bull as an enemy name: names are not on the route (0 of 165 enemy names) -> passes, as it should.
  Yard Bull as a button: on the route, NOT in the sample (hash), and if asked 2 of 3 PASS it -> would never fail.
  "The yard bull ran him off the freight, so he walked the rest." (Augie): all 3 say a person would say it; 2 of 3
  fail it on "yard bull" not known -> the panel FAILS period talk in a mouth. Inverted from WORDS rule 9.
- B1 (heroPlate/foePlate statuses []): pnpm gfx red at "delve client tests" (fight.test M27/M28, rendered.test
  M26-M28); screen.truth and screen.glyphs pass (0 figures compared on delve). Held by the loop, not by a gate.
- The five asks filed by T7 r2 (cover-wrapper, tip-nested, intro-keys, shell-words, off-pace): code unchanged at HG
  head (App.tsx onKey has no intro guard; rarity.tsx and Settings "ELSEWHERE" as they were; cover.ts liftOver).
- Stage texts: F6 lost "not made" (a band-moving fix is now only "listed"); F6 lost "Nothing new is built."; J1 lost
  "It builds nothing new."; T7 lost "and never from another game's". All texts sit at 496-500 of 500 words.
- Breaks done (tools/breaks.py; logs in scratchpad breaks/B*): B2 intent +1 -> client tests red (fight.test), truth
  blind to it on delve; B3 lift key wrong -> frames runner "lift:N is legal and its control is not on the page" +
  client test; B4a delve face override gone + shell box back to 1/0 -> screen.clipping 1431 faults on 215 pages;
  B4b face override gone alone -> clipping passes (shell box holds the ink); B5a delve on the shell's stamp ->
  screen.glyphs passes (delve's own test pins its chip: red, expected); B5b stamp without glyph -> screen.glyphs
  155 faults "intent of e2 has no chip" + shell unit test; B7a test times out once -> rerun alone, loop green;
  B7b always -> rerun alone fails, loop red; B8 type error in client/test -> gfx red at "delve client typecheck
  (test)"; in games/delve/art -> pnpm typecheck "FAILED in games/delve/art".
- gfx:input second time, plan with seed 15 left out (scratch patch, restored): seed 14 reached every kind.
- yard play --game delve (port 4979): / -> 302 ?variant=as-decided; ring-and-a-half 200; --variant base refused
  with the names. Server stopped by its pid.
- Build ids: clean builds stable (e962c87c5f4c x5). Twice a build of the same source gave 0b6e873ee930 (B0's
  pnpm gfx, and input-2's); not reproduced. Open observation.
- LIVE: lane committed bee566043 (T7 r2 checkpoint); r2 gate at 19:21 passed every gate (trunk current, no HG);
  old look-fix rule opened r3 for 6 items. Under HG's rule (tools/lookfix-r2.ts) r3 still opens: 1 of 6 items
  waits (the one that says "ask T7-tip-nested"); the rest name asks in parentheses or lists.
- New ask since: T7-play-flash-seed (harness): play.spec's motion step on a crypto-random seed. HG's plan seeds
  make the motion step deterministic; seeds 15 and 14 passed it here.
- Calibration (cal-mine, seed 7, 30 pairs, opus/codex/sonnet seated): opening old 8/30 fail, new 1/20 (Ida's
  "That's my Dot... the Ragman" on "the Ragman" unknown); pairs old 9/30, new 5/30 (HG-C: 14/60 -> 5/60).
  Ten answers read: a reader's (specific to the screen and route), not boilerplate.
- Text digest, method slip and its mend: my first base tree (git archive of 7be0fcdf0, node_modules symlinked from
  yard-hg-a) resolved @yard/protocol, @yard/core and the rest to yard-hg-a's packages (require.resolve showed it),
  so its run mixed the trunk's sim and content with the head's narration: 98 of 101 lines differed. Not a finding;
  a wrong base. Mended: removed the links, `pnpm install --offline --frozen-lockfile` in base/yard (899 ms), and
  @yard/protocol now resolves inside base. Its first line equals the head's. The integrator's note says its base
  was "a git archive with node_modules linked": the same trap, if it linked from the head.
- slice2: bee566043 (r2) + yard-hg-a merged (a80ab5840), no conflict.
- First game at 1f1a41923 vs 7be0fcdf0: text digest 100/100 same (1063010 skipped), base with its own install;
  trace 2 shards: 100 played, 0 differ, 1063010 not recorded; pnpm game --workers 2: ok 38/38, 410 s; wiki built at
  base and head into scratch: 365 files each, diff -r empty (site and report).
- slice2 (r2 + HG): pnpm gfx green 75.1 s (24/24 plants); gfx:input 14/14 (seed 15 every kind); T7 gate: every gate
  passes (truth: 480 controls, 0 figures), art.screens 7/20 out, words list advisory examined 0.
- The same merged code gated on the lane's own r2 records (facts walker 57cd2312ceba, resize record; copied read-only
  into slice2, mine put back after): every screen gate and screen.truth examined 0 -> fail; resize-sweep passes on
  the pre-merge build. Finding 1 on real records.
- Briefs suite at head: 73 passed. Screen truth + words tests: 24 passed; open-asks: 5 passed.
- Fetched again at the end: origin/yard-hf 5454f8c97 and origin/yard-trunk 7be0fcdf0, nothing new to merge.
- Report written: notes/harness-HG-check.md.
