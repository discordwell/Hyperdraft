# UX look: resizing and the run log, checked independently

2026-12-06, branch `yard-ux` at cc59b23a. No code changed. The client was built with
`YARD_ART_OUT=<main checkout>/art-runs/yard-noir/final/B` (458 real images), served from a copy of `dist/` by
`tools/play-server/serve.ts`, and driven in Playwright's Chromium (new headless, GPU). The machine was loaded the
whole time (load average 24 to 380 on 16 cores, other runs' sims).

Captures, logs and my scripts are in `packages/client/shots/ux-look/` (git-ignored, so they stay local):
`stills/` (14 screens at 6 sizes), `films/` (4 screens, 5 motions each), `resize/` (every frame's findings, before
and after, and the frame-cost runs), `runlog/` (the server's files, the reports, my notes of the play, the broken
logs), `play/` (screenshots of the play), and the scripts (`play.ts`, `resize-look.ts`, `stills.ts`, `framecost.ts`,
`break.ts`, `turns.ts`).

## The owner's sentences

| Sentence | Verdict | Evidence |
|---|---|---|
| "Also it'd be nice to handle resizing much more gracefully because right now it just kind of awkwardly pops in." | **Met.** One thing is less smooth (defect 3). | 196 motions over all 14 screens, 63,312 frames, 0 frames out of step (below). The builder's before build gives 13,185 findings on the fight alone with the same check. |
| "Can you check?" | **Met.** | This report. |
| "I finally beat a run." | **Not seen.** | That run was played on the 1204 build (17a6f39b), which records nothing. `yard/playtests/owner-runs` was still empty at 19:59. |
| "Can you see what I did?" | **Not for that run. Met for any run from now on.** | A run played on this build reaches the server as it is played, replays, and reads back as a report (below). The won run needs its save from the owner's browser before a new run replaces it. |
| "Are you tracking analytics for the game, tracking to see what players do?" | **Met.** | Every action, undo and look-up is recorded and sent in chunks. Settings has RECORD RUNS. |
| "Because that would be good to do." | **Met.** | As above. |
| "It can just be the game state: what's played, what happens on each turn, and what cards they choose." | **Partly.** | What's played and what cards they choose: met. My notes and the report agree on every pick, upgrade, purchase, play and spend. What happens on each turn: the replay rebuilds it, but nothing prints it. The report has no turn-by-turn account (missing 1). |
| "Basically what are their options, what do they do, and what's the status?" | **Met.** | `decisions.jsonl` has one row per decision: its options with their features (card, cost, target and its HP, the spend), the choice, and the state (HP, energy, hand, enemies and intents, incoming damage, steps). |
| "Think about how to represent it in a smart way." | **Met, with gaps.** | A run is its build, its start and its action keys, about 55 bytes an action. Everything else is rebuilt by replay, and a replay refuses a log another build wrote. The gaps: the reader reads all or nothing (defects 2 and 4), and turning RECORD RUNS off then on breaks the server's copy (defect 1). |

## Resizing, screen by screen

I used three ways to resize the window. Each one reached every size from 900x600 to 2560x1440:
1. **held:** the builder's method. The window changes through device metrics, one frame at a time, at pixel ratio 2, with the client's clock held.
2. **real:** the same steps in real time, with the clock running.
3. **window:** the browser window itself is resized with `Browser.setWindowBounds` and no viewport override, in real time. The page is 87 px shorter than the window.

Each screen got these motions:
- a slow drag: 1440x900 to 900x600, then to 2560x1440, then back.
- a fling: 4 frames each way.
- snaps through 900x600, 2560x1440, 1280x720, 1920x1200, 1024x768, 1366x768 and 1440x900.
- full screen on a 27-inch display: 2560x1328 to 2560x1440 and back.
- zoom at 90, 110, 125, 150 and 175%, then 125% at 2560x1440. Zoom runs in held and real only.

The builder's recorder read every frame after layout and before paint. The builder's analysis flags:
- a blank or stretched stage;
- a design box away from where the window puts it;
- anything that moves more than the size change explains;
- a picture fetched again.

The builder's gate allows each fault for one frame. I ran it at lag 0, which allows none.

| Screen | Frames | Out of step (lag 0) | Graceful? | Stills |
|---|---|---|---|---|
| Title | 4,477 | 0 | yes | `title-*` |
| Opening | 4,853 | 0 | yes | `intro-*` |
| Case card | 4,714 | 0 | yes | `case-card-*` |
| Office | 4,380 | 0 | yes | `office-*` |
| Map | 4,409 | 0 | yes | `map-*` |
| District | 4,384 | 0 | yes | `district-*` |
| Fight | 4,629 | 0 | yes, but a drag on a big Retina window runs at about 20 frames a second (defect 3) | `fight-*` |
| Scry | 4,703 | 0 | yes | `scry-*` |
| Card reward | 4,393 | 0 | yes; on a snap across 1280 the columns become rows in one frame | `reward-*` |
| Fence | 4,446 | 0 | yes; the same at 1280 | `fence-*` |
| Study | 4,389 | 0 | yes | `study-*` |
| Rest | 4,383 | 0 | yes | `rest-*` |
| Card between acts | 4,716 | 0 | yes | `act-card-*` |
| Ending | 4,436 | 0 | yes | `ending-*` |

- **The check sees the old pop.** I served the builder's before build (`dist-before`) and checked it the same way. The fight gave 5,519 findings held, 5,700 real and 1,966 window. Most are figures walking after the size had settled, a few are boxes out of step, and some frames are blank. The reward gave 303, 147 and 106. The after build gave 0 in all three modes.
- **The builder's claims hold at lag 0.** In every frame, the layout and the stage changed in the same frame as the window. No figure walked, and no stage was blank or stretched. No picture was fetched again.
- **What still pops.** On a snap across 1280 wide, the reward and the Fence switch layout in one frame (stills `reward-1024x768` against `reward-1440x900`). A continuous drag across 1280 glides. Both are as the builder says.
- **Smoothness.** At 2560x1440 on a Retina-density window, a drag on the fight paints a frame every 50 ms. The before build painted one every 16.7 ms, but each of those frames showed the wrong layout. This is defect 3.
- **Not covered.** Headless Chromium cannot show three things: macOS stretching the window before the page draws, the browser's own zoom keys (zoom was emulated as pixel ratio), or the full-screen animation. The recorder skips any region inside a running animation, and it tracks only elements that have `data-region`.
- **At 900x600** the design box scales to 0.78, and card text is small but whole. At 2560x1440 the box is 2304x1440 with dark bars at the sides (`m-*.jpg`).

## The run log, played by mouse

The page had no `?hooks`, so it recorded. A driver (`play.ts`) chose each action from the page's own save with the
e2e player (the greedy bot with a scripted Fence) and pressed the real controls through `e2e/drive.ts`. Speed was
Fast. It kept its own notes of every action, undo, look, reload and POST.

- **Run 1** (seed 1192831291) played the whole of Act 1: 8 cases over days 1 to 12, the boss included. It then lost Act 2's first case because I passed every turn. 128 actions in 3.1 minutes. Along the way:
  - 3 undos (fight 1 turns 1 and 2, fight 2 turn 1);
  - a peek at a hand card, an enemy's pattern, the draw pile, the deck drawer and the map;
  - Study looked at on day 3, then BACK;
  - a page reload in fight 2, turn 2.
- **Run 2** started from AGAIN on the summary and played its first case to the board. I then left it from the title, so it was abandoned.
- **Run 3** was started from the title. I left it mid-fight after 3 plays (abandoned).
- **Run 4** started with RECORD RUNS off. I switched it on at the first board.
- **Attempt 2**, an earlier full Act 1 run, reloaded with an undoable action still pending. That log was complete and replays too.

| Check | Result |
|---|---|
| The server received each run | Runs 1 to 3 arrived whole. Run 1 came in 22 chunks, 130 lines, each chunk sent once. Run 4's server file holds actions 14 to 20 and no header (defect 1). |
| Each replays to the same state | Runs 1 to 3 replay through cc59b23a. The hash on every 50th action and the footer hash match (0 refused). |
| The browser history holds all three | Yes: run 1 lost, runs 2 and 3 abandoned. Each log in the browser is byte-identical to the server's file. |
| Recording off sends nothing | Yes. The page made no POST while it was off, and the queue was dropped. |
| The report says what I did | Yes. All 9 picks (a skip and the relic among them), all 6 upgrades, the Fence (removed Jab, bought Cross-Reference and Index Cards), 57 plays, 34 spends, 8 scries, 10 days, 3 undos and every look I made. |
| The biggest turn | Matches in all 9 cases. My own account (`turns.ts`) adds the HP enemies lost in each player turn: 9 (t1), none, none, 18 (t2), 18 (t1), 22 (t1), 16 (t2), 33 (t7), none. The definition is HP enemies lost, so overkill and Block are not counted. |
| Discards | No hand choice came up. At each scry the cards were kept as shown: my driver pressed DONE as shown 9 times, because the bot's arrangement had no single control. The report's "discarded" column counts cards going to the discard pile at turn's end, not the player's discards. |
| The comparison with expert | Partly sensible. The bot agrees on 72 of 128 decisions: pick, relic, day and study 100%, spend 68%, play 40%, Fence 25%, scry 0%. The disagreements fit what played: a scripted Fence, scries kept as shown, and my passing in Act 2, which the report rightly puts first (cost 36 HP). Rows between fights rest on one playout each side (defect 5). |
| Size of a whole run's log | Run 1: 9,542 bytes for 128 actions, 2,582 gzipped (header 483, footer 2,018, 55 bytes an action). A whole won three-act run by the expert bot: 575 actions, 27,939 bytes, 5,188 gzipped. Eight bot runs had 312 to 575 actions and 16 to 28 KB. A whole human run at 55 bytes an action is about 37 KB (inferred). The browser keeps 30 runs or 1.2 M characters. |

### Trying to break it (`break.ts`, `runlog/break/`)

| Case | Server | Reader |
|---|---|---|
| Each chunk sent twice, the second as text/plain like a beacon | appended 0 the second time | reads |
| Chunks out of order (last first) | keeps every line | **skips the file as "not a run log"** (defect 2) |
| One chunk lost | 200 each | refused: "action 40 is missing … a chunk was lost" |
| A torn append (half a line), then the next chunks | the next line is glued to the fragment | **refused: "line 21 is not JSON"**; action 20 is gone (defect 4) |
| The file cut mid-line | | **refused: "line 88 is not JSON"** (defect 4) |
| Another content hash (commit 17a6f39b) | | refused, names commit 17a6f39b |
| Another schema | | refused, names the commit |
| No commit | | refused: "Replay it with the build whose content hash it names" |
| A `-dirty` commit, same content | | reads, with no warning |
| Format 2; another game; an action changed at 40 | | refused (the change is caught at 41) |
| Body cut mid-JSON; another run's header; a bad id; action n 0 | 400 with the reason | |
| A body over 1 MB | connection reset, no 413 (defect 9) | |
| One junk action with no header | 200 | skipped |

## What is recorded, what is missing, and the next game

- **Nothing recorded should not be.** The log holds two random ids (run, browser), times, action keys, undos and looks. Looks are UI names, wiki page names among them. The browser keeps its history even with recording off. That is local only, and Settings promises only that nothing is sent.
- **Missing 1: what happens on each turn.** Options, choices and status are in the decision table. The events of each turn exist only inside a replay. No report shows a turn as a short account (drawn, played, enemy hits, HP after). The protocol's `narrate` could write one.
- **Missing 2: what time per decision means.** The header does not record the speed setting (Normal, Fast or Instant), mouse or touch, or the window size. The `ms` values include animation time, so they cannot be compared across speeds.
- **Missing 3: the owner's won run.** See the sentences above. The browser history has no screen and no export yet (the builder's open item).
- **The next game.** These parts are game-neutral in shape: the JSON lines, the chunks, the outbox, the handler, the hash, and replay by key. These parts are bound to this engine:
  - the setup: `parseLine` accepts only `regular` or `hard`, and the setup carries `coldOpen`;
  - the summary: acts, days, cases, tiers, cracked or passed;
  - the tally's event names;
  - the reader's decision kinds (play, spend, scry, hand, pick, relic, day, fence, study);
  - `noir` imported by name in `sim/bin/runlog.ts` and `client/src/main.tsx`.

  A second game on this engine with new content would need only the reader's import changed. A game with its own engine would rework the setup, the tally and the reader's kinds. DESIGN.md defers that to the second game, so this is by design.

## Defects, worst first

1. **Switching RECORD RUNS off and then on corrupts the server's copy of that run, silently.** While recording is off, `Session.sendChunk` still takes the settled lines (`takeChunk`), and `RunLogBox.send` drops them (`session.ts:374`, `runlog.ts:239`). Once recording is back on, the rest of the run is sent without its start. Run 4's file holds actions 14 to 20 and no header. `pnpm sim:runlog` skips it as "not a run log" and prints only "1 other files skipped". The browser history still holds the whole run. The client test covers off, not off then on.
2. **The reader skips a complete log when chunks arrived out of order.** `loadLogs` takes a .jsonl file as a run log only if `"t":"head"` appears in its first 4,000 characters (`runlog-read.ts:66`). The server appends lines in arrival order. I sent the same 6 chunks last first. The file was complete and `parseRunLog` would read it, but the reader skipped it with no reason printed. This can happen when chunk 0 is still queued as the page hides: the beacons go out together and may arrive in any order. Merging files by hand causes it too.
3. **A drag on the fight runs at about 20 frames a second on a big Retina window.** The fix resizes and draws the stage before paint in the frame's animation callback. I compared the fight at pixel ratio 2, dragged between 2300x1300 and 2560x1440, 5 runs a side, interleaved. A frame took 49.9 ms after the fix (range 33.4 to 50.0) and 16.7 ms before, when every frame was wrong. With 3 runs a side at pixel ratio 1, at 1100 to 1300 wide, or on the reward screen, both builds took 16.7 ms. The long-frame records place the time in the animation callback, which redraws a buffer of about 4,600 by 2,900 pixels. I measured this at load 300 and above. Whether the owner sees it depends on their screen: a 5K display is 2560x1440 at ratio 2. Inconclusive for the owner's machine.
4. **The reader reads a run all or nothing.** One line that is not JSON, from a file cut mid-write or a torn append, makes `parseRunLog` refuse the whole run (`format.ts:240`). One lost chunk does the same. The handler's comment says the reader skips a torn line (`handler.ts:54`), but it does not. After a torn append, the next line is glued to the fragment, so that action is lost for good.
5. **The comparison prints single playouts as costs.** Between fights, each side's "cost" is one playout of the rest of the run by the bot. For example, "remove Jab for 75" against "buy Umbrella", cost 30, is 15 cases won against 18. The report gives no caveat, but `runlog.notes.md` warns about it. The fight rows are sensible.
6. **Time per decision is not comparable across players.** The header does not record the speed setting, input or window size (missing 2).
7. **Abandoned runs count as losses in the summary's pick rates.** In "won when taken" and "won when passed", an abandoned run counts as a loss. For example, Flurry shows "0% of 1" from abandoned run 2.
8. **A save read by the reader loses its record.** `runLogFromSave` rebuilds the log from the journal and ignores the save's own `rec`. So times, undos and looks are lost ("from a save (no times, undos or looks)"), and a run still in play reads as ABANDONED.
9. **No 413 reaches the client.** For a body over 1 MB, `readBody` destroys the request before the handler answers 413 (`handler.ts:29`), and curl gets an empty reply. The client counts that as offline and would retry the chunk at the head of its queue for ever. A chunk that large is unlikely.
10. **Look names drift from the format's doc.**
    - `dayoff:<x>` is recorded on every look at a day off, including one that is then taken (`store.ts:577`). The doc says "looked at and backed out of".
    - The deck drawer is recorded as `pile:deck`, but the doc's example is `drawer:deck`.
    - A tooltip is named by its shown title, live numbers included (`tip:Draw pile, 5 unseen`), so one tooltip splits into many names.

Seen in passing: right after a reload, the fight shows blank card faces and an empty stage until the art loads
(`play/reload-after.png`). This happened at Fast speed and has nothing to do with resizing.
