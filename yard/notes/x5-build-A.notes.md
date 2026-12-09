# X5 builder A: notes

The loops and the screen checks read any game (the study's X5.1), grown beside the first game's client
(docs/yard/harness/X5-shell.md). Paths are A's by `packages/shell/COPY.json`: `loops/**`, `harness/checks/screen/**`,
`harness/plants/screen/**`, `harness/readers/**`, `packages/shell/gfx/**`.

## Progress

- 13:20 Read: worker.md, poteto-mode SKILL.md, X5-shell.md, the study (plan and notes) in full, the architect's notes,
  game.ts, page.ts, COPY.json (A's 13 copies, 30 in place, 1 new folder).
- 13:30 Before any change: the trunk's first-game facts (yard-trunk, 366 frames x 5 sizes, walker 270376a381f7, build
  6ed4b5a2a7fe) and its resize record copied to the scratchpad (`proof/facts-trunk`, `proof/resize-trunk`); the six
  checks run on a root holding them at the old layout (`proof/verdicts.ts`, `proof/before.json`): glyphs pass 1830,
  clipping pass 1830, pending-choice fail 1830 (5 faults), words-at-rest pass 1830, words-at-rest-fight fail 1830 (1),
  resize-sweep fail 14 (6). On delve all six blind "no client draws delve". Screen check tests 42/42, loops tests 20/20.

## Decisions

- The first game's frames stay at `loops/frames.jsonl`: its frozen client reads them there (gfx/frames.ts GAME_FRAMES,
  test/shared/frames.ts), and the client's unit tests run in `pnpm gfx`. Its facts and resize record move to
  `loops/.cache/<id>/` with every other game's. A shell game's frames record is `loops/.cache/<id>/frames.jsonl`,
  written from the page's `__yard.frames()`.
- One adapter (`harness/checks/screen/screen.ts`) reads v1 and v2 fact files into what the checks read; a v1 page goes
  through the client's own verdicts (wordsProblems, handProblems), so its sentences cannot drift.
- Blind, in order: no manifest; no client ("<id> has no client"); no facts ("no frame facts for <id>: run pnpm gfx
  --game <id>").
- B's hooks are mid-copy, so the walker, frames runner and sweep are proven on a page I write on the page contract
  (`packages/shell/gfx/test/page/`), which also makes the v2 plants' base.

## Progress (cont.)

- 14:20 Written: `packages/shell/gfx/facts.ts` (walker v2 + verdicts), `harness/checks/screen/screen.ts` (the adapter),
  per-game `facts.ts` (factsSubdir, clientOfGame, blind reasons) and `sweep.ts` (recordSubpath), the six checks through
  the adapter, plants' base per game and version, readers through the adapter, `loops/client.ts` (paths, gfx and
  gfx:input plans, runner), `steps.ts needClient` (any client; an app client named twice refused), gfx.ts and
  gfx-input.ts on the plans (`--dry-run`), frames.ts and full.ts on the client's kind, facts.ts and resize.ts per game
  and per walker version, shell gfx browser/frames/serve/run/sheets, the contract page. tsc loops and harness clean;
  screen check tests 44/44.
- 14:25 Proof on the first game: `proof/after.json` (the trunk's facts at `loops/.cache/four-dollars/`) equals
  `proof/before.json` for all six checks: state, examined, faults, entries and evidence identical. On delve all six are
  blind "delve has no client: ...". On the old layout the new code says "no frame facts for four-dollars: run pnpm gfx
  --game four-dollars" (and "no resize record ..." for the sweep).
- 14:40 Contract page proven: `node loops/facts.ts --contract --out proof/contract-facts` 4 frames x 5 sizes, 6 of 6
  plants shown (first run: the clipped plant at 1024x768 not shown, because a translate inside the scaled design box
  moves in the control's own pixels; fixed by dividing by the drawn scale). The six checks on those facts: five pass
  20 pages each, the sweep blind until its record. `node loops/resize.ts --contract` 3 screens by page kind (title,
  fight, reward), 3 plants caught, 70 s; the check passes it. `node packages/shell/gfx/run.ts --contract` 4 frames, 12
  pictures, 0 failing. The contract spec (Playwright) passes. v2 bases made from them: base-v2.json.gz (8 KB),
  sweep-base-v2.json.gz (11 KB). Six v2 plants, one a check; screen tests 52/52 (registry catches every plant).
- 14:45 The first game's v1 facts path: the trunk's frames are another content's (refused, "the save is from other
  content"), so recording this worktree's frames (`node loops/frames.ts --game four-dollars --workers 2`, slow under
  load) to run the facts step on two of them against a client built into the scratchpad (packages/client untouched).
- 15:10 `packages/shell/gfx/resize.ts` (the motions and analysis, cut to page kinds; boxFor from B's layout,
  stageResolution from C's stage) and `gfx/input/resize.spec.ts`; `gfx/playwright.config.ts` (serves YARD_GAME's
  build, or the contract page). The resize spec caught a real defect in the contract page (stage buffer drawn at CSS
  pixels at 125% zoom: "drawn 1080x446 where its box asks for 1350x558"); the page now draws at the stage's resolution
  and lays out by boxFor's rule. Both specs pass (58 s, one worker). v2 bases remade from the relaid page (facts ok, 6 of
  6 plants; sweep 3 screens, 3 plants caught); screen tests 52/52.
- Left out of COPY's take, with why: `gfx/words.ts` (the walker counts words; a second counter would be a second
  judge), `gfx/palette.ts` (the palette rule is the first game's skin), `gfx/resize-capture.ts` (a film tool for a
  look), and `loops/picture-diff.ts --game` (the first game's refactor proof; unchanged).
- Note for the runner (harness/run/verdict.ts, not mine): a blind gate under its least still becomes
  "verdict.under-least" (fail); its evidence now says why (no client, or no frame facts with the command to run).
- 15:40 The first game's facts path on the new loops/facts.ts: the client built into the scratchpad (`vite build
  --outDir`, packages/client unchanged), two frames of this worktree's content (yard-anim's frames.jsonl, content hash
  6e7f6337d7459390): `node loops/facts.ts --game four-dollars --dist <scratch> --frames <file> --id ... --id ...` read 2
  frames at 5 sizes into loops/.cache/four-dollars/facts/, 10 pages held to the live checks, 0 mismatches, walker
  270376a381f7 (the trunk's, unchanged); the plants run 6 of 6 shown. The own recording of frames here was stopped
  after 25 min at one worker-lock slot (the machine full); not needed for the proof.
- Final: tsc loops and harness clean, no tsc error in packages/shell/gfx; loops tests 26/26, screen and reader tests
  52/52, shell gfx unit tests 11/11, shell input specs 2/2; `git diff 261e22a7 -- yard/packages/client` empty. No
  browser, server or worker of mine left.
