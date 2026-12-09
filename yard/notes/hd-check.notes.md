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
