# UX look (resizing and the run log), progress notes

Independent look at yard-ux cc59b23a (BRIEF 5.13). No code changes. Report: notes/ux-look.md.
Scratch: /private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad

## Progress

- [x] pnpm install, client build with real art, copy dist to scratch
- [x] resize: own recorder run, real time, setWindowBounds + emulation, 900x600..2560x1440, lag 0 and 1
- [x] run log: driver plays Act 1 by mouse (no hooks), undos, peeks, day off backed out, reload mid-fight; run 2; run 3 abandoned
- [x] server logs, replay, browser history, recording off, reports vs own notes, expert compare
- [x] break the format: cut mid-chunk, duplicate/out-of-order chunks, older build
- [x] size of a whole run's log
- [x] report written (notes/ux-look.md), committed, pushed

## Log

- 19:45 built cc59b23a with real art (458 real). Scratch folder is shared with other agents: everything of mine is
  under scratchpad/uxlook/ (moved there after a first attempt wrote into a foreign play1/).
- 19:47 driver (uxlook/drv/play.ts): no ?hooks page, e2e Player picks from the page's own save, e2e drive.ts presses;
  __yard.idle shimmed from body[data-busy/inert]. Attempt 2: run 1 whole Act 1 (8 cases, 118 actions, 3 min at Fast),
  lost on Act 2 day 1 by passing; server log replays; report matches my notes on picks, upgrades, fence, rest, play
  and spend counts, undos 3; biggest turn matches my own replay account (turns.ts) on all 9 cases.
- 19:52 resize positive control on the builder's before build (dist-before): fight 4174 findings at lag 1 in held
  mode, 4387 real, 1169 window; reward 170/20/21. The method sees the pop. After build: fight 0 at lag 0 in all modes.
- 19:54 attempt 3 (persistent profile) running; full resize sweep running.
- 19:58 attempt 3 done: runs 1 (128 actions, lost Act 2 day 1), 2 (abandoned at the board), 3 (abandoned mid-fight),
  4 (RECORD RUNS off at start, on at the first board: server holds actions 14-20, no header, reader skips it).
  Browser history holds 1-3, byte-identical to the server's files. Reader (expert): 3 read, 0 refused, 110 s.
- 20:05 break.ts: twice ok; backwards skipped by the reader (header past 4000 chars); lost refused; torn and cut
  refused whole; older content/schema refused naming the commit; >1 MB body gets a reset, not 413.
- 20:10 expert sim runs with --runlog: won 3-act run 575 actions, 27,939 bytes (5,188 gz).
- 20:19 resize sweep: 196 motions, 63,312 frames, 0 findings at lag 0. Stills via CDP captureScreenshot (Playwright's
  page.screenshot re-applied the 1440x900 viewport, so the sweep's own stills were discarded).
- 20:25 framecost A/B (fight, dpr 2, 2300..2560): after 49.9 ms a frame (33.4..50.0, 5 runs), before 16.7; dpr 1,
  small window, reward: 16.7 both (3 runs). Load 350+. LoAF: FrameRequestCallback in the main bundle.
- Servers 4893-4895 and every browser closed. Captures copied to packages/client/shots/ux-look/ (ignored).
