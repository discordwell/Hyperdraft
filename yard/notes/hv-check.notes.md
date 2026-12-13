# HV check notes (checker and merger)

2026-12-12 start. Fresh: no earlier notes. Reading HU, HU-check, HV-plan, HV-a, then fetching B and C.

## Merge
- 2026-12-12: merged origin/yard-hv-b (fd90d52c4) and origin/yard-hv-c (691d0a6c7). Only shared file: rows.json; git merged it
  by hunk; scratch tools/rows-diff.mjs shows every side's changed row present as written (A: LN135 LN192; B: B5.19-elite-pay
  LN154 LN172 LN174 LN177 LN180 LN195; C: B5.26-licence LN202), 351 rows, no extra change.
- Trunk origin/yard-trunk at 34dd8a378 = the merge base; nothing to merge yet.
- Merged head d307a7372: pnpm typecheck 38 clean; ledger check ok (351 rows, 106 checks, 186 plants).
- f88fa902b, the lines left for the checker: G4 looker -> yard play --build, NOT_YET dropped (stage-texts holds G4, J1);
  G5 bedBuild + GameAudio + audio.heard (499 words); W1 credits + page.credits-shown (499 words); head.md owner plain;
  intake apply.test W1 list drops B5.26-licence; DESIGN 2.4 yard play. Brief tests 93/93, intake apply 14/14.
  Skipped A's A1.md line: the generated brief already says it ("The game's client"), and A1.md stands at 496 of 500.
  A's item 3 (harder-way harnessUnread): C mended A1-map-module-pay outright (stopPay reads modules), nothing unreadable.
- Suites started in background (tools/suites.sh merge1), logs in logs/merge1.
- Suites at merge (f88fa902b): harness/test 550/550, brief 93, story 53+1 skip, intake 140, stage 81 (running on).
- Live: delve A3 r1 running, G5 done (so audio.heard meets delve at J1, credits at G4/W1/J1); beast T3 r5 running,
  T4 r2, T5 r5, T7 r10 next, T8 stop 1.
- Read so far: G2-narrated-line's core half done (obs line narrated); A1-scene-narration NOT done (text.ts sceneLine
  still names a narrated line with Words.hero and quotes it). T7-narrow-fit's walker (169ff63f9) has no test.
  LN153 and LN175 rows still pending: their asks want a bind; checks need gameRows for a game row's bind.
- Item 3 theory (before run): base growing(heatGame) passes all four; coin (6 cards, nothing reads) fails only
  counts-explained; frost+chain (both make foes hesitate at turn end, cost hero 4) fail only count-twice (risk: the
  claims' gates may contradict -> counts-explained too; and freezing pauses the foe's growth, which the cost of 4 should
  outweigh); heat with 3 cards fails only core-share; ward (beforeBlock absorbs, 10 a card, kept) fails only
  safe-wait (risk: ward as a declared count with guessed claims -> counts-explained contradiction).
- Item 3 read (hvck/item3.test.ts, results item3.*.json): base passes all four. thin (heat, 3 cards): core-share only,
  as said. still (frost+chain both make foes hesitate at turn end): count-twice only, once my plant's claims were honest
  (stops at turn-end; cost through loseHp). WRONG on my first try: a hero loss set straight on hp is no event, so the
  waiter's cost did not show and safe-wait failed too; and the hesitate pauses the growing foe's pattern. ward (24 a
  card, kept): safe-wait only (normal tier); WRONG first at 10 a card: the grown foe beat a waiter, waiting cost 113.
  coin (6 cards, nothing reads): PASSED all four. DEFECT 1: counts-explained's "seldom met" (stood < runs) listed a count
  that showed nothing in all 22 fights it stood in. Fixed fcb2ad507 (red before, green after); coin now fails only
  counts-explained.
- Item 3, v0.5 (tag beast-v0.5 = B's scratch copy + counts declared; diffed: only counts.ts, two `counts:` lines and the id
  differ). Theory: the four fail as B's table says; my fix moves none (no count there is seldom met and idle). Read at
  fcb2ad507 (yard check --check X --game beast-v05, runs in scratch): counts-explained fails days on the door (0 of 32
  fights) and Everybody Back In (12 of 45), Hype passes (79 of 93); count-twice fails pot = bars + Fright (38 of 61);
  core-share fails days 4 and pot 3 cards, pot/Hype/Fright trophies; safe-wait fails normal (middle fight 3.0 over 4
  turns; line: hold, Lean on It, Surprise!, Duck, Put Up Bars), boss undecided. As said; matches B. Against the owner:
  tally unexplained (LN171), pot = bars (LN173), thin (LN176), wait safe (LN179), Hype understood (LN175). Also: B's
  declared dare.forfeit reads "nothing raised it" (no dare card in the pool's play): B's declaration, not a check fault.
- Item 1 (sound). Theory: before a press no context and no source; after it my bed's loop and a beat's take start and
  reach the output; sound off zeroes the output at once; my three planted shells each fail audio.heard by their code.
  Read: browser (scratch game hvsound: frame fixture + my own table, no event sound, tick on a card beat, thud on a
  hit beat, beds calm 3 s / tense 5 s drawn loops; my spec instruments the real AudioContext, every buffer source
  started and an analyser before the output): before the press 0 contexts, 0 sources (the log: thud locked); after it
  the calm 3 s loop at peak 0.076; a fight step started the 0.25 s thud (from its beat, played) and the tense 5 s bed;
  sound off: the first 100 ms window after the click read 0.075, every later one 0 (title and fight), the step's thud
  logged "off", no source started. My first run read 0.075 over 1.5 s after Escape: wrong theory of "at once"; the mute
  lands within one 100 ms window. Planted shells (hvck/item1-node.test.ts) on the frame fixture: beat-deaf ->
  audio.cue-unheard (card); early (context at load) -> audio.before-press; one-bed (the title's bed everywhere) ->
  audio.bed-unlaid. As said.
- Item 1, delve. As built on the trunk its client gives the first shape: audio.heard fails audio.first-shape, nothing
  heard. Wired as C's note says (scratch hvdelve: PATCHES drawn by Synth(ctx, hashString(id)+v*7919), the six built beds
  copied read only from the words lane, soundOf/beatSound/bedFor, at = bedAt(game)(o.inner)): soundOf THROWS on delve's
  own row event (not in CUES), so the check threw and the shell would drop every lay and lift sound; guarded to null:
  audio.heard passes (15 steps voiced, 40 pages bedded). First fight in a browser (new run, regular, first fight to its
  end, 74 presses): 189 sounds played, none late, deduped, missing or snapped; meadow bed under it. Not heard, each by
  its rules: attack (12) and turn (11) beats; the row event (74, heard by its card beat as row.lay 44 / row.lift 25);
  hp damage (21, heard as the hit); Block taken off (5); intent (8), turnStarted (4), waveIn (1) silent by choice;
  course snapped (7), unfired (1), noise neverCame (1) null by its tables; two card moves no rule names.
- Item 4 (credits; hvck/item4.test.ts, clients/): the frame fixture with a planted bible line under CC BY-SA 3.0 and an
  audio table naming one bed (Low Drone by A Maker); client and wiki credit both: pass, 2 sources read on both pages.
  Taken out: client no source -> credits.page-missing (the bible's line); client no bed -> credits.page-missing ("no
  line names Low Drone by A Maker"); wiki no source / no bed -> credits.wiki-missing each. As said. Not held: the
  check holds the bible line's words and a bed's title, author and link; it does not hold that a share-alike source's
  credit says what is made from it is shared alike (creditOf says it; a game that copies its bible line verbatim does
  not), which B5.26's old told named.
- DEFECT 2 (found in item 1's delve reading): audio.heard threw on a table rule that throws (delve's soundOf on its own
  row event), examined nothing, named nothing. Fixed d7a72b32d: audio.rule-threw names rule and event, the rest is
  read. Red before (the check threw), green after. (My scratch tests under harness/test/hvck broke the harness
  typecheck while present: moved out to scratch; the committed code typechecks, 38 clean.)
- Item 5 looks so far: A1-client-follows (delve A4's brief carries "The game's client", run.client-suite), T7-narrow-fit
  (walker in a browser on centred labels: narrow cut, wide not; Chrome's scrollWidth also caught my cases, the exact
  "scroll width equals width" case needs beast's removed client), T7-tips-parser (svg leaf close pops nothing),
  T7-hard-healing (hardLine reads healAfterCase and bossHealMissing; restHeal has no hard value), G2-narrated-line
  (obs line narrated; delve's client must read it), A1-scene-narration NOT built (sceneLine). Tests run: shell 391,
  template 17, art check 72+15 skipped, protocol/wiki/core/sim asks' tests 34, harness/test 550.
- Item 2 (preview; hvck/item2.test.ts on the dry run's scratch repositories). Theory: yard play run from the graphics
  lane, where T7's end built stop 1's copy, returns at once; the run passes the stop and G1 starts and ends in that lane
  with the server up and no process fault; my own server in the lane holds G1's end as process.foreign with its kill
  line, opens no round, and the regate passes once it is stopped. Read: yard play printed the address, "works in
  play/probe/stop-1 of the repository's shared git folder, outside every checkout", and `kill <pid>`; G1 ran ready,
  started, result, gate (three cells pass), merge; journal has no process fault; server alive and serving after. My
  plant (the bundled play-server.mjs, by hand, cwd the lane's yard/, a RELATIVE --dir to the copy, started while G1
  ran): halted reason machine at G1 r1, process.foreign, "`kill <pid>` stops it", "No fix round is opened", G1 gating
  round 1, no round row; killed, the regate: "G1 is done (passed), with no round spent". As said. Wrong on my first
  plant: I wrote `--dir=<path>`, which the server refuses (it exited), so it held nothing; previewOutside reads `--dir=`
  but no play server takes it. Not a defect.
- DEFECT 3 (found looking at T7-narrow-fit, item 5): C's both-sides reading (sidesPast, 169ff63f9) read the line boxes
  of words kept unseen in a pixel-square box (the T7-unseen-cut class) against a clipping ancestor, so such a control
  read cut. Fixed 711b3b26b (text inside a box drawn a pixel square or smaller is skipped; by its drawn rect, since an
  inline span's clientWidth is 0 and my first rule by clientWidth skipped every word in a span: caught by adding a
  spanned case before committing). New spec packages/shell/gfx/input/cut-labels.spec.ts (narrow both sides, spanned,
  wide, unseen): red on the merged walker (unseen read cut), green after; contract.spec green; gfx unit tests 26.
  Also answers T7-unseen-spec (the unseen rule had no test). The narrow case alone is not red on the old rule in my
  pages (Chrome's scrollWidth counted the right overrun); beast's exact case needs its removed client.
- LN175-holder: B said answered, but the row stayed pending and `yard note --bind LN175 --held check:content.counts-
  explained` was refused (the check held no game's rows). 4d8c383c9 sets gameRows (test red without, green with). The
  bind, tried on this worktree's ledger with a scratch run copy: "LN175 rebound ... held by check
  content.counts-explained", ledger check ok, run twice the same; reverted (the maintainer runs it on the trunk).
- LN153-holder: set aside. It names the old mechanic (a thing past its nerve, too scared); its general fault, a fight
  no one can finish, is LN154, held by fights.every-fight-ends. B listed it answered with no bind.
- A1-scene-narration: not answered (C's half of B's row; sceneLine still names a narrated line with the hero's name).
- Item 7: old and new briefs generated (old from a sparse worktree of 34dd8a378 in scratch, removed after; new from this
  head; the runs a scratch copy of the trunk's). Changed: every brief (head.md's owner-ask line; the Paths line names
  docs/yard/<game> amendments). delve A3: gate adds counts-explained, count-twice, core-share with their needs lines,
  bold.spike-proved's plan.kept line; rows LN154/172/174/177 held; LN135 no longer told. delve A4: "The game's client"
  section, run.client-suite, counts/core-share/safe-wait. delve G3: head and paths only. delve G4: page.credits-shown,
  the looker's yard play --build. delve W1: credits line, page.credits-shown. delve A6: counts, share, safe-wait.
  delve J1 and beast T5, T8: measuring jobs (no brief); their gates gain the checks. beast T3: rows held. beast T4: the
  CountDef paragraph; LN154 held. beast T7: page.credits-shown, yard play. beast G5: GameAudio, bedBuild, audio.heard.
- Maintainer commands (commands.txt) run twice against scratch copies (run folders and ledger): 0 problems; answers
  rewrite in place, notes refuse a second copy, the bind is the same twice.
- Trace gate (node packages/sim/bin/trace.ts --workers 2) at fcb2ad507: 101 items, 0 differ, identical (1,736 s; load
  rose to 40 from outside while it ran). Theory: identical (B's engine changes were traced identical at its head; C
  touched no engine file; my mends touch none). Nothing under core, sim, mechanics, content-noir, protocol, players
  or games/four-dollars changed after it.
- Looked-at list corrected to 15 (LN202 and the narration asks were test and code only); LN154 and A1-map-module-pay
  looked at on their fixtures (soft lock from turn 2 named with run and seed; a stop's 3 ore read as its own pay).
- Final suites and pnpm game --game four-dollars --workers 2 running (logs/final).
- Final head 4d8c383c9 (+ reports): harness/test 553, brief 93, story 53+1, intake 140, stage 81, lanes-run 31, screen
  258, dryrun 43/43 (726 s). pnpm game --game four-dollars --workers 2: ok in 995 s (owner-runs.test.ts timed out at load
  43, passed alone 12/12); text digest 2/2 alone. Trunk still 34dd8a378 at the end: nothing to merge.
