# HD check: notes

Independent check of harness unit HD (readers + the HC-check list). Progress appended as I go.

## 2026-12-09 start
- yard-hd at 88940a006, clean. Reading HC-check, HC, HD, HD notes.
- origin/yard-trunk has nothing past yard-hd (fetched 01:20).
- Scratch lane: git clone --shared of yard-hd at 88940a00, sparse yard + docs/yard, pnpm install --offline (1 s),
  in my scratchpad hdc/lane. pnpm gfx --game stub green, 18.8 s (port 4871).

## 1. What a reader sees (probes in scratch hdc/probe)
- claude: the reader's exact flags, with a probe prompt (haiku). init event: tools [], mcp_servers [], skills [],
  slash_commands []; six builtin plugins listed but they add nothing it could call. The model quoted its context:
  the system prompt ("You are a Claude agent, built on Anthropic's Claude Agent SDK." + SYSTEM) and the env block
  (cwd path, not a git repo, platform, date, model). No CLAUDE.md, memory, hook output. Fine. The cwd it is told is
  <tmp>/yard-readers-XXXX/<n>, n the picture's draw order (calibration first): names YARD, not an answer.
- codex: the reader's exact flags. Context: codex's own system prompt, the env context (cwd, read access to `:root`),
  and the operator's ~/.codex/config.toml: MCP node_repl (a JS REPL that reads any file), figma, plugins (github,
  gmail, ...), model_reasoning_effort xhigh. 17k tokens in on a tiny picture.
  - node_repl read secret.txt: the turn shows an mcp_tool_call item -> the guard refuses it. Good.
  - **view_image reads any image on disk and leaves no item**: asked to look at sub/x.png (green) beside the
    attached page.png (red), codex named both colours; the JSON stream held only agent_message items. The guard
    (CODEX_ANSWER_ITEMS) would accept that answer. `-c features.view_image=false` removes the tool (it then fell back
    to node_repl, visible). `--ignore-user-config` raised input to 33k (code mode tools) and its `functions.exec`
    left no item either.
  - The effort (xhigh) comes from the operator's config and is not in the reader's version hash.

## 1. The reader stage on the stub (scratch lane)
- Cold cache: 38.5 s wall; seated opus, codex, sonnet on the first wave; 15 calibration + 15 page calls; every
  answer yours/exhaust/seen/clear. Per call: opus 3.2 s 3.0k in, codex 5.9 s 18.6k in, sonnet 3.6 s 4.4k in.
- The stub has ONE frame with a pending choice (fight-choice) x 5 sizes, and when the judged game is the stub the
  reference's known-good page IS the judged page: calibration and judgment on one picture.
- My plants (scripts/plants.ts in scratch; DOM laid on stub fight-choice after loadFrame, page.screenshot(); looked
  at each myself): trusted readers, 2 asks each ("R" = graded reads, i.e. the check would count it readable):
  - veil (90% dark box over the hand, cards faint): opus R R, codex x x (hidden), sonnet R R  -> panel PASSES it
  - hand slid off the bottom (10 px of card tops): opus x x, codex x x, sonnet x R
  - choice with no words (EXHAUST 1 and DONE hidden): all x ("play")
  - ENEMY TURN banner, hand dimmed, DONE -> WAIT: all x ("theirs")
  - every text 5 px at 1024x768: opus R R, codex R R, sonnet R R -> panel PASSES it (they read 5 px text)
  - a CHOOSE A CARD panel over the fight with the exhaust choice: opus x x, codex x x, sonnet x R
  - controls 1920 and 1280 (sizes not in calibration): all R R
  - Counts of "broken read as readable": opus 4, codex 2, sonnet 6. All three > 1: calibration defect.
  - Others once: haiku fails the controls ("play"); opus-newcomer caught tiny text (unclear) but read the veil;
    sonnet-newcomer read both veil and tiny.
  - No harness check reads facts text.font (no least text size) or a veil's opacity, so nothing else catches these.
- Second stage run: 0 calls, 0.57 s, "ok".
- Kill a page call midway (scripts/kill-one.ts: SIGTERM to the stage's sonnet child 1.5 s in): "no answer
  fight-choice @1024x768 by claude-sonnet: the claude CLI: exited 143", "FAIL: a tool did not answer", exit 3,
  14 answers written, none for that page by sonnet. The gate still passes that page (opus and codex, 2 of 3). A third
  run asked that one call alone (3.6 s).
- Kill a calibration call (opus, --recalibrate): opus "did not answer", haiku replaced (reads the reference as
  "play"), opus-newcomer seated, exit 0. calibration.json then held FOUR trusted readers for the build (opus's earlier
  one stays), and first-look counts every trusted calibration on file: a 2-2 split passed (yes checked first).
  Fixed daa34ef7 with a test (fails before: "expected pass to be fail").
- Fixed e822c9fa: codex reader runs with -c features.view_image=false (test on the args; live call answers as before,
  19.6k in). The stage's FAIL line named both tools when one failed: now the failed calls' tools.
- Cost, the claude CLI's own figure (list price; the accounts are subscriptions): a fresh 1440x900 picture, opus
  $0.028-0.030 (2.6k image tokens written to cache, 340-450 out), sonnet $0.012-0.015; the same picture again
  (cached) opus $0.0045, sonnet $0.0025. codex prints no price: 18.6-19.6k tokens in a call.

## 3. Plants for the new checks (unit level, scratch test zz-hdcheck.test.ts in the lane)
- wired: a near-miss tag, a place final unnamed, an idle drawn from the hurt file, a capitalised final: all fail.
  Act-2 encounter unframed: G4 and J1 pass, F1 fails, G4 with plan built act1:2 fails, no stage fails. Right.
  **An encounter whose only tagged frame is a page that is not a fight: passed.** Fixed c83a48c1 (a frame counts
  only if its own facts draw a fight), test through the real facts path, fails before.
  A one-part final name ("logo") is skipped by design (callOf null).
- recording-replays: F6 loss in act 3 fails; F6 on a J1 record fails (held); J1 no bound + death in act 2 fails;
  no ending in act 1 fails; J1 with plan built 2 on a record held 1 fails; J1 all died in act 2 passes (designed);
  "won" in act 2 of 3 at F6 fails. All as wanted.
- ladder: top rung inverted fails; a gradual fall (40 to 22 over five rungs) fails at every step (300 pairs); F2
  refusal fails; A5 folder holding F2's job fails. A ladder with rungs missing, or the reference alone, passes:
  the real job always defines five rungs or refuses two by name, so no real result has that shape. Noted.
- pilot: **a refusal of another part passed (every refusal listed).** Fixed eb017e72: a gate names the parts it lists;
  the A2 job exports its one (CHOICE_LOG_LACK). A card drawn 99 times in 100 runs and never played passes (designed
  threshold: once a run).
- one-tuning on v1 facts: blind (designed).
- Real path, one-tuning: the scaffold given two tunings in the lane, the stub built in tuning: the new-run page's
  facts hold variant-standard and variant-cheap; check passes; manifest flipped out of tuning (build unchanged):
  fails "offers a choice of tuning (standard, cheap)"; rebuilt out of tuning: passes. Restored.
- Real path, wired: the lane's client dropped scaffold_last's frames; gfx green; yard check --stage G4 and J1 both
  fail screen.wired "the encounter scaffold_last (act 1) has no recorded frame". first-look then examined 0: a new
  client build needs calibration again; the reader stage then ran 15 calibration calls, 0 page calls, 21.6 s.

## 2. The walk (scratch hdc/walk, from the HC check's drive.ts and setup.sh, adapted)
- setup at yard-hd e.g. a0004456: bare remote + sparse trunk checkout, fixture fx by yard new: lanes sparse as yard new
  makes them (graphics: art-runs/yard-fx docs/yard yard; others docs/yard yard). fx: one act, 3 cases, 1 enemy.
- Driver changes: finals named as the catalog names them (char.scaffold_dummy.idle, card.*, bg.case.scaffold_last);
  G4's and F1's wiring seat names them in FINALS and runs, in the graphics lane, pnpm install --offline, gfx,
  gfx:input, the reader stage; J1's and F6's job part runs gfx, gfx:input, pnpm full --stage <S>, the reader stage
  (F6 also yard status --for final). Real gates: DRY_REAL_GATES=1 (yard check --stage S in the lane).
- Walk, first run: at G4 the wiring seat's `pnpm gfx --game fx` failed: the shell's no-game lint found the fixture's
  id "fx" (data-region="fx") and title "Fx" (case-insensitive word) in the shell's own effects code, 56 lines. Every
  game's graphics loop runs the shell's tests, so a new game whose id or title the shell already says fails every
  game's graphics loop, and no game's lane can mend the shell. Ids like deck, hand, stage, map would do the same.
  Fixed 9886cd0c: the lint's names in packages/shell/node/game-names.ts; yard new refuses such an id or title,
  writing nothing (test fails on the old new.ts). The walk keeps going (its loops are stubs); facts were written.
- Harness unit tests 187 green at eb017e72 (before this fix).
- Walk done (step 26, finished): every stage after stop 1 launched and ended; stops 2 and 3 left. Real gates:
  G4 10/10 pass (first-look on 5 pages, wired 3/3 encounters and 9/9 finals, resize-sweep, one-tuning);
  J1 11/13 (art.coverage threw on the stub poses.json, audio.report on the stub audio table; recording-replays pass,
  held act 1 of 1); F1 15/33 (art.* and story.* on stub files; every screen check passes); F6 11/11 pass.
  A2/A5/F2: no job result (the jobs' chunks take 4 worker slots; bills printed: A5/F2 3.4 h wall). G1/G3 art on 1x1
  pictures; G2 screen checks examined 0 (the stub G2 ran no gfx); G5 audio stub; A4 story undecided on the scaffold.
  No registered check: A1 A3 A6 A7 W1 F3 F4 F5 F7. F4's bill refused by name: no variants (stub).
  Real steps in the graphics lane: gfx:input green ~195 s each; pnpm full --stage J1 and F6 green 84 s; reader stage
  ok each time (49 s cold at G4; calibration only, 24-30 s, at J1/F1/F6 builds).
- Gap: no registered check reads the one-head jobs' results (J1, F4, F6: head.ts foldHead `green`, `oneHead`,
  `steps`). F6's real gate passed while its job's `yard check --all` was never run (stub job): "every gating check at
  one head" and J1's "every loop green at one head" are the seat's reading alone. Reported, not built.
- Trunk moved: 14 commits (delve T4). Merging next.
- Merged origin/yard-trunk (14 commits, delve T4: core view.ts, examples, sim bot.ts, protocol tests) at deca254f,
  no conflict, pushed. At the merged head: pnpm typecheck exit 0; pnpm full --game stub green 81 s; harness unit 188,
  stage 48, lanes-run 14, machine 41, brief 68, screen+readers 110, shell 218 green. Dry run and pnpm game
  four-dollars --workers 2 running (the game waits on the worker lock: 8 of 8 held by other runs' sims).
- Neither tool on the path (scratch lane, --recalibrate): every reader "not on this machine's path", exit 3,
  games/stub/readers unchanged. HD's claim holds.
- Dry run 28 of 28, 10 min 11 s. pnpm game four-dollars --workers 2: ok in 860 s (fast tests 3873 after the lock,
  harness 188, wiki 360 pages). Trunk not moved again. Scratch removed (lanes, clones, pictures); logs and scripts
  kept in the scratchpad's hdc folder. Report: harness-HD-check.md. Done.
