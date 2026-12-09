# HE: running notes

Branch `yard-he`, worktree `yard-he`. The unit closes the list the HD check left (`harness-HD-check.md`): a gate on the
one-head jobs, two facts checks (smallest text, what lies over the hand) and their plants in the readers' calibration,
the codex reader pinned by flags, the intro and staging questions, the small ones, and the jobs' refusals.

## 2026-12-09

- Read worker.md, the HD check, HD's report and the readers' notes. No notes file before: starting fresh at `ec376b7d`.
- Item 1 done, `e63706dd`: `jobs.one-head` (checks/jobs/one-head.check.ts) at J1, F4, F6. It builds the job the stage
  defines for the game now (the job file's builder, the given game's variants) and reads the latest result: unknown
  refusals, red steps, steps with no exit or absent from the result, two heads, variants short or stalled all fail. The
  known refusals are exported by the job files (JOIN_LACKS, VARIANTS_LACKS, INTEGRATION_LACKS) and listed. With no
  stage (`yard check --all`, which F6's own job runs) it reads J1's and F4's results, never F6's own. Five plants;
  `test/one-head.test.ts` 11 green. J1.md, F4.md, F6.md point at it (brief tests 68 green).
- Item 5, three small ones done: `db17c358` (`screen.wired` fails a final whose name gives no call; `players.ladder`
  fails a ladder missing any rung of `LADDER_RUNGS`, tied to `rungsOf` by a test); and the push renewal: lanes.json
  with no `renew` now uses the repository's own helper (`infra/giftless/scripts/issue-token.sh --install
  <owner/repo>`, which wires a self-minting git credential helper), `yard stage lanes --renew "<cmd>"` names one, and
  `yard stage lanes` prints which is in use. The live run's lanes.json names none, and this machine's repo already
  has the helper installed and its `.env`: once the trunk takes this, its pending pushes go through. Regression test
  in `test/stage/stage.test.ts` (fails on the old stage.ts: no-renew, nothing pushed).
- `312c0343`: signed answers. The reader stage signs each answer and calibration (HMAC, key in
  `<git common dir>/yard/reader-key`, made by the stage, 0600, never in a worktree); the cache counts only what
  verifies; `screen.first-look` says how many lines it did not count. Plant `screen.first-look-forged` (lines appended
  in the seated readers' names, unsigned and signed-then-edited): without the check every one of its 15 slots read
  "seen", so the tray page passed. Limit: anything run on this machine as the operator can read the key.
- The facts step's short photograph, cause found: `photograph` used a DevTools session of its own, and Chromium keeps
  the size Playwright's `setViewportSize` sets on Playwright's session; the own session photographed the window as
  the browser sizes it (87 px of the new headless frame short) with the page laid out at that height. With a clip
  the size came back right and the page was still drawn for the shorter window (the STUB title 33 px higher), so a
  clip is not a fix. Fixed by setting the page's size on that session before a photograph at a new size: pixel for
  pixel equal to `page.screenshot()` at all five sizes. The facts step now holds the fast photograph to Playwright's
  once a size each pass; with the fix removed it fails five sizes ("1024x681, the page 1024x768").
- Item 2, `ab7593c5`: `screen.text-size` (the smallest drawn text a page shows at each size, against
  `LIMITS["screen.text-floor"]` = 8.5, 8, 8.5, 10, 13.5 px) and `screen.hand-veiled` (what lies over the cards in
  reach). The cover reading is new: `packages/shell/gfx/cover.ts` lifts every layer painted over each card in reach
  (found with `elementsFromPoint` while every element takes pointers, so a layer with `pointer-events: none` is
  found), the facts step photographs again and puts them back; `shown` is the card's brightness spread as drawn over
  its spread lifted, times its own opacity. Both walkers (v1 through loops/facts.ts, no edit to the frozen client),
  and both walker ids hash cover.ts. Live plant in the facts step: a 90% black veil, no pointer: 0.098 on the fixture,
  0.097 on the first game. Floors measured: first game (facts of its frozen build 11418302ec3f, its 314 recorded frames
  from yard-story read only, 1570 pages, 0 mismatches, 247 s): smallest 8.51/8.0/8.51/10.21/13.62 px; its scry veil
  leaves 0.4 on all 100 such cards. Fixture: 11/10.31/11/13.2/17.6 px, cards whole. Cover floor 0.3. Both games pass
  both checks; both plants fail.
- The readers' calibration got the two plants (veil, every word at 5 px), and the question can now say it: `glance`
  has `small`, and `hidden` reads "covers or darkens the hand". Seats, codex at medium first: fixture 3/3/3 (with
  `--panel 6` five of six pass; haiku fails a known-good page); first game 3/2/3 (opus and the opus newcomer passed
  the veil in most runs; once codex passed it and sonnet passed the tray). A direct probe on the first game's veil
  picture: codex at medium said hidden 2 of 3, at xhigh 3 of 3. Pinned xhigh (`df9efd3e`). Again at xhigh: fixture
  3/3/3; first game 3/3/3 (run 1 without codex: it passed the veil; sonnet-newcomer took its seat).
- Item 3, `df9efd3e`: codex reader flags `--ignore-user-config --ignore-rules -c model_reasoning_effort="xhigh"` and
  `--disable` view_image, shell_tool, plugins, apps, hooks, goals, multi_agent, image_generation, shell_snapshot; all
  in the version hash. Probe: with the user config ignored the model said no AGENTS.md text reached it; tokens in fell
  from 18.6k (HD) to 14.3k. The `codex` on PATH is the Paradev wrapper, which adds `--enable hooks
  --dangerously-bypass-hook-trust`; our later `--disable hooks` wins (checked with `codex features list`). Not
  pinnable: the CLI's version, its system prompt and built-in tools, the model behind the name, the signed-in account.
- Item 4, intro (`0c2630a2`): the shell draws a game's declared intro (`words.intro`: lines, who, doing) over a new
  run, a press closes it, the frame tag `intro` opens it for the graphics loop, and `__yard.facts()` carries who and
  doing while it is open. The template declares one in `client/intro.ts`; the fixture shows it. The intro question's
  options are the declared answers beside the game's enemies', people's and leads' words; its calibration asks the
  reference's intro with the reference's own question and plants the judged game's intro with every line naming the
  hero taken out (`who` must be "unclear"). `screen.intro-read` (gate, L109; G4, J1, F1, F6) fails a game with no intro
  page, a client that kept the template's intro, and an intro two trusted readers misread. First try drew dark words on
  the dark panel (my panel used an `--ink` token, which is dark): opus, codex and haiku still read it. Fixed to the
  page's own tokens; then 3/3/3 seated on the fixture (opus, codex, sonnet).
- Item 4, staging (`<this commit>`): FactsTable.staging, tag `staging`, the question, `screen.staging` advisory, plant
  `screen.staging-misread`. On the fixture no panel can be seated: at rest codex answers "nobody is acted on" (fair:
  nothing has happened yet), and the "scene drawn over" plant leaves the HUD, plates and cards, from which every Claude
  reader still names the hero acting on the dummy. Needs frames of a moment of action and a plant that moves a figure.
- Item 6 (`24904a15`, `fb580e8e`): bills on the fixture listed (A2: the choice log; A5, F2: the reference's rungs,
  for want of the game's fitted run policy, not a tool; J1: art top-up, model pilot; F4: no variants on the fixture;
  F6: the breakers). Built: `yard art-topup` (a J1 step), `pnpm pilot` (a J1 step for a shell game; 2 minutes on the
  fixture: intro read, 4 fights, 2 services, 34 actions), `gfx:facts --variant` (F4's job runs it per variant).
  Found while building the pilot: the drivers pressed the first `[data-move-on]`, the page's END TURN under a panel;
  now the panel's own, the last (whole.ts, play.spec.ts).
- The finish: tsc clean (harness, loops, shell, template, bench, tests); unit 203, stage 49, lanes-run 14, machine 41,
  briefs 68, screen and readers 130, shell 221 green; `pnpm full --game stub` green in 116 s; ledger ok. The first
  game's loop failed its art check tests on two LFS pointer pictures (`review/b-quiet/img/screen_*.jpg`): pulled
  those seven screens (`git lfs pull --include`), the step passes alone (47), the loop runs again.
