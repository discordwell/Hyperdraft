# Harness HI-B notes (builder B: the shell's asks, the scaffold's words, the build id)

Branch yard-hi-b, cut from the trunk at 8ebb1e85b. Owns yard/packages/shell (src, gfx, test), yard/harness/scaffold,
yard/packages/core, yard/packages/protocol.

## Progress
- start: read worker.md, HH report, HH check and its notes, HH-B's "For the checker". Open asks to harness in the live
  run: T7-narrate-felled, T7-undo-start, T7-shield-digits, T7-fall-cut, T7-cold-read-seat (A's: readers), T7-unread-name,
  T7-knock-edge.
- item 8 reproduced at the base (8ebb1e85b): the stub built clean has build id a7c13088074d; with one tracked file
  outside the bundle changed (a line added to notes/harness-HH.md) the same source builds to cb1242528432; put back,
  a7c13088074d again. The bundle carries `VITE_YARD_COMMIT:\`8ebb1e85\`` (vite.config.ts define, "-dirty" with any
  tracked change under yard/), so index.html's script hash and buildId move with the commit and the tree's state. The
  HG check's two ids (0b6e873ee930 vs e962c87c5f4c, "after cover.ts alone changed", "after a scratch change to
  loops/play-plan.ts") are that: both changes made the tree dirty. Base builds kept in scratch base-dist/.
- item 1 reproduced on the bench in Chromium (pair fight, first Dummy at 6 health, Strike benched, FIRE): live region 'Scaffold Dummy 1 is defeated. Scaffold Dummy 1: you take 6.'; fixed c0d8cf0cd: '... Scaffold Dummy 2: you take 6.'. Test narrate-felled.test.ts fails on the old narrate ('expected [...] to include Sewer Rat 2: you take 5.').
- item 6 reproduced on the bench in Chromium (fight frame, hover Undo): at the start "Nothing to take back: the last
  step showed something new."; after a place "Takes back your last play."; after FIRE the same first line. Fixed: the
  store keeps the page the last step that left nothing to undo was taken on (`nothingToUndo`), and the button says
  "Nothing to undo yet." before any step on the page stands, "You can't take back your last move, because it showed
  you something you hadn't seen." after one that cannot be taken back. Browser after: the three lines as said. Test
  test/undo-words.test.ts (the tiny fixture: start, a play, each undone, a draw, the foes' turn, the next fight).
- item 5 reproduced on the stub in Chromium (a scratch build with every intent unread: fight.tsx enemyPlate(..., true),
  put back after), fight-2, Names on: the stamps carry no [data-label-of]; the hit chips of the normal stub do ("Hit").
  Fixed: the stamp is a column like ChipFace, its label the game's unread glyph's title, else "Unread". After: both
  stamps print "Unread" (photo pw/unread-after.png). Test in test/words.test.ts fails on the old IntentChips.
- item 4 reproduced on the stub in Chromium (fight-2, every Block set to 7, 42, 100, 999 in the save; scratch
  pw/shield.ts): 19 px at every count; "100" 27.7 px wide against the shield's 23.3 px body, 2.2 px out each side at
  1024 and 1440, 3.5 at 2560. Delve's face (the live lane's built page, served read only, scratch pw/digits.ts): a
  digit is 0.617 em, "10" 23.5 px in the 28 px shield. Fixed: shieldFontSize, 19 for one digit, else 18u/(digits x
  0.62): 14.5 for two, 9.7 for three. After on the stub: every count inside, 4.6 px to spare each side (7.4 at 2560).
- item 2 reproduced on the stub in Chromium with a scratch art table that gives its figures a defeat pose (art.tsx
  poses + "defeat", put back after; the stub's own figures have none, so their going is the 400 ms the beat holds):
  one Dummy at 6, a Strike that fells it, real time on animation frames (scratch pw/fallcut.ts), fight (normal) and
  fight-3 (the boss fight). Before: the page swaps to the reward at 1190 ms (light) and 1206 (lively) with the foe in
  its defeat pose at alpha 0.88; off 267. Fixed: the director says how long a going runs (goingMs, its schedule shared
  with defeat through fallTimes), the replay asks it (Replayer.setGoing, beside setReach), and a cut waits for every
  going under way; off waits for none (the ruling). After: light 1345 ms (alpha 0.03 the frame before), lively 1328
  (0.15), off 262. Test test/stage/fall-cut.test.ts: 8 of 10 cases red without the wait (cut 736 vs gone 896 ...).
- item 3 reproduced on the stub in Chromium with a scratch layout standing the hero 70 px from the left edge (table.tsx
  place(HERO, 70, ...), put back after; the stub's own hero stands at 0.2 of the width and never reaches the edge):
  fight-3, the three Dummies swinging in one turn (scratch pw/knock.ts, its drawn box from the probe widened by its
  lean about its feet). Before: out of the stage by 30.0 (1024, light), 38.3 (1440 and 2560, light), 48.5, 61.7, 61.6
  px (lively); knocked back 23 to 48 px and leaning 10 to 12 degrees. Fixed: knockFit shrinks the knock and the lean
  (and a small figure's turn) to the room from the drawing's back in its hit pose to the stage's edge, less the pose's
  own lean, the shake and the squash; a pose that alone stands out is stepped in instead. After: 8.4 to 14.0 px inside
  at every size and level. Plant test/stage/knock-edge.test.ts: a figure whose hit pose reaches 0.42 of its height
  behind its feet, 6 px to spare, struck by one blow, three, six, three attackers, and a blocked blow, at 1024, 1280,
  1440, 1920 and 2560 wide, light and lively, both edges: 10 of 10 red without the fit (43.9 px out at 1024 light).
- item 8 fixed 6a8745358: the commit goes to build.json beside the page (vite.config.ts buildFile) and out of the
  environment (Vite puts every VITE_ variable of the environment into import.meta.env, and the client template reads
  that object whole: a first try that only dropped the define still carried VITE_YARD_COMMIT from the environment,
  which the site's build sets); the page reads it as it starts (src/app/build.ts). Ids of the stub after: a05880643821
  at 9aaf9a8a-dirty, at 6a874535 clean, with a tracked note changed (-dirty), and with VITE_YARD_COMMIT=deadbeef as the
  site's build sets it; build.json names each. In Chromium: the title "Stub · 9aaf9a8a-dirty" (base "Stub · 8ebb1e85"),
  and a recorded run's header "build":{"commit":"9aaf9a8a-dirty",...} (base "8ebb1e85"). Test build-id.test.ts (two
  vite builds naming two commits: one page byte for byte; red on the old config).
- item 7a (the scaffold's words): the scaffold states health "health", foeNumbers "twins", notesOnIntent true, so a new
  game starts from them; the contract fixture states CHASSIS_WORDS of its own (packages/sim/test/contract/fixture.ts,
  one line: outside my list, no one else's branch touches it; flagged for the checker). Before the fixture line the
  contract had 4 red (it pinned the chassis's words through the scaffold), after 96 of 96. The stub's text game:
  "Act 1, day 1 (regular). HP 60/60" and "Scaffold Dummy 1: HP 30/30" before; "Health 60/60" and "Scaffold Dummy:
  health 30/30" after. Shell suite 47 files 281; loops/player.test.ts and delve's noise test (the scaffold's other
  users) 42 of 42.
- item 7b (the wrapper fan as a live facts plant): gfx/plants.ts lays the fan on a game's own frame (each card in
  reach but the first in a wrapper reaching 0.6 of a card over the one before, every card held where it was drawn) and
  reads it as the facts step does; a card that reads null (its lift took it away over a plain ground) fails too, or the
  plant passes the old rule on the stub (the cards read null, not 0). gfx/input/fan.spec.ts lays it on the game served
  on every gfx:input (stub and bench green; with cover.ts's old rule red: "4 wrappers laid; 1 of 5 cards read at least
  0.9 shown (1, , , , )"). The facts step's registration (loops/facts.ts, not mine; 12 lines in scratch
  facts-fan.patch, tried and put back): with it the stub's facts step shows 26 of 26 plants in 63 s, and with the old
  rule "plant cards in reach in overlapping wrappers NOT SHOWN" at 1440 and 1024, facts FAILED.
- the first game's text digest (notes/x4c-check-tools/text-shard.ts, two shards, 1063010 skipped on both), base = archive of the trunk 8ebb1e85b with its own install, head f5d0eb304: 101 of 101 lines the same.
- trace gate (trace-shard.ts, two shards) at the head against the game's record: 101 played, 0 differ. pnpm typecheck 27 clean; protocol + contract + scaffold tests 39 files 325.
- pnpm game --game four-dollars --workers 2: first run 1 of 38 FAILED, the art check's screens test reading LFS pointer files (art-runs/yard-noir/review/b-quiet/img/screen_*, not pulled in this worktree); pulled those alone (git lfs pull --include), again: ok, 38 of 38 in 260.5 s (fast tests 4068, 22 skipped; harness 251; screen 174; briefs 74; story 42; wiki 360 pages; art check 47).
- pnpm gfx --game stub green 16.8 s (facts 24 of 24, 31 cached: the id held across commits); pnpm gfx:input --game stub green 210.1 s (21 specs, sweep ok); shell 47/281; trunk 8ebb1e85b already in. Report written.
