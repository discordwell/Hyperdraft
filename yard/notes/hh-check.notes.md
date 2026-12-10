# HH check notes (independent checker and merger of harness unit HH)

Head at start: 96f5584c6 (yard-hh-a). origin/yard-hh-b b1581122b, origin/yard-trunk 0820ff2a4.

## Progress
- start: read HG check, HH-A and HH-B reports. Live run is at T7 r4 (results/T7/r4 untracked in yard-trunk).
- open asks to harness in the live run: 11 (T5-chassis-text, T7-card-text-fill, -keyline-walk, -drag-resize,
  -cover-wrapper, -tip-nested, -intro-keys, -shell-words, -off-pace, -presence-walk, -undo-said).
- merged origin/yard-hh-b into yard-hh-a (f30b8f920), no conflict, no file touched by both; origin/yard-trunk
  0820ff2a4 already in through B. pnpm typecheck 27 projects clean. Suites at the merge: unit 251, lanes-run 15,
  machine, briefs 74, screen and readers 173, story 42, intake 69; stage 49 pass but its afterAll failed: it checks
  the repo's worktree list is unchanged, and I added the scratch worktree while it ran (mine, not a defect; rerun).
- live T7 is at r4 (look-fix) opened by r3's gate: every screen gate "examined 0" when the lane took HG (finding 1
  again, before HH). Lane head 8052d0be5 + r4's uncommitted work (13 delve client files).
- scratch copy: $S/hh/lane = worktree at 8052d0be5, sparse (art-runs/yard-delve docs/yard yard), the live lane's
  yard/, docs/yard and art-runs/yard-delve rsynced over at 22:36 UTC (status hash same before and after), committed
  as a checkpoint on local branch hhcheck/lane-scratch (5a7c7ad57), yard-hh-a merged (155f1d3dc), own pnpm install.
  Lane's facts: walker 5ff0a7448fd2, build 28ddce25fe3c. Run folder copied to $S/hh/runs/delve.
- DEFECT (A's finding-3 fix): pageLines read a control whose label is a game name as a name, so "YARD BULL" on a
  button beside an enemy named Yard Bull passed the rule (tools/button-path.ts). The plant and the calibration case
  hand-label the button "own", so neither could see it. Fixed 9a69b38dc (controls are own words), test in
  readers/test/words.test.ts (fails on the old code: "expected undefined to match { text: 'YARD BULL' }").
  Delve's recorded controls carry no name label (control-names.ts), so its route does not move.
- words run started (tools/words-check.ts = words-calibrate with my four cases, seed 11, 24 pairs, A's voice
  section): opus, codex, sonnet seated.
- part 2, the asks rule (tools/asks-rule.ts on asksrule/: 10 items word for word from the fixers' fixer.md "Open"
  lists, mine 11 = an own defect in one sentence naming `T7-off-pace` in passing, 12 = "waiting on ask
  T7-lantern-front", never filed). Every T7 ask open (as at the fixers' gates): 1-4, 7-9 wait (right); 5 "A dark double
  during a walk; Continue after a loss: `T7-keyline-walk`, `T7-title-pages`." and 6 "The drag ghost on a resize; the
  ≡ tooltip: ..." go round (wrong, safe side: the ";" split leaves a part with no id); 10 "Small things: a told wolf
  ... . OFF's pace (`T7-off-pace`). ..." waits (wrong, unsafe: own defects listed); 11 waits (wrong, unsafe); 12
  opens a fix round (right). Bulleted small things and "as the drag ghost did before `T7-drag-resize`" also wait.
  Live statuses: items on asks HG closed go round (right). With HH's asks closed: all go round.
- part 1, gate on the copy (lane as it stood + yard-hh-a at 9a69b38dc, merge e3447c4d0): without --record every screen
  gate and the sweep "nothing examined" (walker 5ff0a7448fd2 -> d1d41d936ffe; sweep build 676118327f52). With
  --record (what gateInLane runs): built 6a116fe23eb8, said facts and sweep not this tree's, made them again (59.5 s,
  79.8 s), 2 min 22 s in all, read 250 pages. Red: art.screens band (delve's), words.cold-read-list advisory (no
  reader run), and screen.text-contrast GATE: "1" at 1:1 on fight-deck @1440 and @2560.
- that red is the harness's: B's card text (16 px, centred) puts the deck drawer's last row's words half under the
  drawer's scrolling edge (photo pw/fight-deck-1440-hh.png: the drawer scrolls, Cairn and Drive Home cut); the
  facts' contrastOf sampled the run's whole rect, most of it the drawer's frame in the run's own ink -> 1:1. In the
  lane's own pre-HH facts the same row stood at y 838 (13 px), clip none, 10.42. Fixed 852a4b03b (contrastOf reads the
  part in view; plant gfx/input/contrast.spec.ts: red 1 on the old code, green after; ink and contract specs green).
- B's checker lines done: the story line (99a71ef44, noStoryYet; tests story.test.ts and cli.test.ts), the contract's
  words (6c0702b58). Stage suite again alone: 49, files 2 of 2.
- part 1 again with 852a4b03b merged (copy at 9cc7db31cca4): built c5bea8265487 (a new id: the commit is in the
  bundle), facts 68.0 s, sweep made again; every gate passes on 250 pages; art.screens band 13 of 20 out (delve's
  composed screens, which no record step remakes); words.cold-read-list advisory examined 0 (delve ran no reader).
  afterGate on the copied live state (tools/after-gate.ts): no-record verdict -> T7 held "the records" + run halted
  with the --regate line, no round; gate1 (contrast red) -> fix round r5; gate2 -> band round r5 ("art.screens 13
  out").
- part 3 (wordscheck/summary.json; seed 11, 24 pairs; opus, codex gpt-6.2-sol, sonnet seated): owner's line mid Act 1
  in Ida's mouth fails 2 of 3 (codex passed it); yard-bull line in Old Tuesday's mouth reads 3/3; "Yard Bull" enemy
  name reads 3/3; "YARD BULL" button fails by rule (and each reader alone said "wording"). Opening before 10/33 fail,
  after 1/23; pairs before 7/24, after 2/24 (old-fails-new-reads 6, both read 16, both fail 1, new fails 1). Ten
  answers read (seed 20261209): each names the screen and what came before; none boilerplate.
- delve's own client tests on the merged copy: 2 of 222 red, both games/delve/client/test/beats.test.tsx pinning the
  old OFF pace (as HH-B said). T7's stage end runs them (after a passing gate, before the merge), so the stage's end
  will refuse until delve's lane takes B's three lines.
- part 5 keyline (stage's own page built to scratch, tools/keyline-rt.ts: photographs every ~33 ms for 2 s after the
  hero strikes, keyline ink > 3 px from any body ink, hero's columns): base (trunk) 1931 px, head 44, my break (the
  copies' scale held to the body's x on both axes) 4623 and test/stage/keyline.test.ts red; photo
  pw/kl-break-head-base.png shows the double above the head on the break, none at the head. Restored.
- part 5 breaks on the stub (tools/breaks.py, each put back; port 4979): K1 Ctrl+Z handled before the page guard ->
  layers.spec red "Control+z under the intro"; K2 the intro not a layer -> "e under the intro"; T1 the outer anchor
  not armed again -> tip.spec "back on You from Grit: expected You, got null"; C1 a wrapper lifted again ->
  cover.spec "card 2 in its wrapper: 0"; C2 nothing over a card lifted -> "card 1 under the veil: 1"; D1 no refit on
  resize -> drag.spec "pointer at 1920x1080: 1.39 of the ghost". All green at the head (6 specs, with fill and my
  contrast plant).
- OFF pace (tools/pace.ts, real time on animation frames, three plays of a 6 and END TURN on the stub, Normal):
  trunk OFF 3508 ms, LIGHT 4286, LIVELY 4219; head OFF 1301 (each play 240-249 = readMs(6)), LIGHT 4259, LIVELY 4216
  (twice, same). Break (hit at OFF 220 + readMs): timeline.test 2 red, OFF 2171 ms. Put back.
- B's default for Words.storyStarts was the first game's "when the first case closes", so a game that does not state
  it got another game's word ("case"). Fixed ece528c25: absent -> "No story yet."; content-noir states its own (its
  line unchanged; cli.test holds it). HP/foe numbers/notes timing keep the first game's behaviour as default: generic
  enough, and the contract fixture pins them (B's line 2); reported, not changed.
- B's line 4 (the wrapper fan as a live facts plant) not done: the ask's plant is held by gfx/input/cover.spec.ts on
  every gfx:input, on a page of its own. pnpm gfx --game stub at 852a4b03b: green 53.3 s, 24 of 24 plants.
- part 6 started: text digest (notes/x4c-check-tools/text-shard.ts, two shards, 1063010 skipped) on base = archive of
  the trunk 0820ff2a4 with its own install: 100 items + 1 skipped. Head 6c2fd020a running (load 20 to 40 from others).
- text digest head 6c2fd020a vs base 0820ff2a4: 101 of 101 lines the same (1063010 skipped on both).
- trace gate (trace-shard.ts, two shards) at 6c2fd020a against the game's record: 101 played, 0 differ.
- wiki: packages/wiki/bin/build.ts --game four-dollars at base and head, each into scratch: 365 files each, diff -r
  empty for the site and for the build's report.
- pnpm game --game four-dollars --workers 2 at 6c2fd020a: ok, 38 of 38, 252 s (fast tests 4066, 22 skipped; harness
  251; screen 174; briefs 74; story 42; wiki 360 pages; art check 47).
- unbuilt case on the copy (a syntax error in games/delve/client/turn.tsx, put back): "records: delve's client did not
  build at the gate"; every screen gate "nothing examined"; run.records fails as a gate; afterGate: fix round on
  run.records alone.
- final suites at 6c2fd020a: typecheck 27 clean; stage 49; lanes-run 15; machine 42; dry run 28; shell 253.
- scratch worktree $S/hh/lane and branch hhcheck/lane-scratch removed. Reports written: notes/harness-HH.md,
  notes/harness-HH-check.md.
