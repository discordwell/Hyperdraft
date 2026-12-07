
// ---- yard-26: graceful resizing; every run recorded (the run log) and a tool that reads it
const UX = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-ux'
const ART = `${MAIN}/art-runs/yard-noir/final/B`
const OWNER_RUNS = `${MAIN}/yard/playtests/owner-runs`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders; its first game is Four Dollars (film noir, Harrow 1931) with a browser client (yard/packages/client: React with a PixiJS stage, skin B). The owner is playing it, has just won a run, and said on 2026-12-06 (${MAIN}/docs/yard/BRIEF.md 5.13, binding):
> Also it'd be nice to handle resizing much more gracefully because right now it just kind of awkwardly pops in. Can you check? I finally beat a run. Can you see what I did? Are you tracking analytics for the game, tracking to see what players do? Because that would be good to do.
> It can just be the game state: what's played, what happens on each turn, and what cards they choose. Basically what are their options, what do they do, and what's the status? Think about how to represent it in a smart way.

Where: the git worktree ${UX} (branch \`yard-ux\`, cut today from yard-hub, the newest client; run \`pnpm install\` in its \`yard/\` first; run commands from there). Work only there and commit as you go; push when your step is green (\`git push -u origin yard-ux\`). Never run git stash, reset --hard, clean or rebase. Other runs are working on other branches at the same time: yard-hub (scry and its panel, the move-on button's layout: stay out of src/encounter/ScryTray.tsx and the scry rule) and yard-core2 (cards, statuses, enemies; its save schema is already 10). Keep changes additive so they merge. The machine is busy: at most 2 heavy processes at a time.

The two loops (BRIEF 5.6, binding; yard/loops/README.md): rules and observation changes are proven in the gameplay loop (\`pnpm game\`; \`node packages/sim/bin/trace.ts\` stays byte-identical unless a rule changed), screens in the graphics loop (\`pnpm gfx\`, \`pnpm gfx:input\`), with YARD_ART_OUT=${ART} for any client build. Every real defect gets a regression test; the owner's asks are marked in code with a dated comment (2026-12-06, BRIEF 5.13). The owner reads by eye (BRIEF 5.4): few words, symbols and numbers. Close every browser and server you start. Do not touch ${MAIN}/art-runs/yard-noir/review/play-build-1204 (the owner's live build).`

const RUNLOG = `The maintainer's design for the record, to build (improve it where you find a flaw, and say so):
- The engine is deterministic, so a run is its start and its actions. A **run log** is: a header (format version; game id; the build: git commit, content hash, save schema; tuning if the build has one; difficulty; seed; every other input newRun takes, such as the profile's cold-open variant; a random run id; a random anonymous player id kept in the browser; when it started; who played: human, a preset's name, a model), then one small entry per committed action (the action's key exactly as core's actionKey gives it; milliseconds since the previous one), then a footer when the run ends. Options, status and what happened are NOT stored: at step i they are core's legal actions, the observation and the step's events, rebuilt by replaying the log through the same build.
- What a replay cannot know rides along as optional fields on the next entry: undos (the keys of the actions taken back, so what the player tried and withdrew is kept), and what the player looked at since the last action (cards peeked, tooltips and piles opened, a day off looked at and backed out of, the wiki opened).
- Proof of fidelity: a hash of the state every 50 actions and at the end; the tool refuses a log whose hashes do not match and names the build that would replay it.
- A footer summary stored redundantly, so a record is readable without a replay and stays meaningful after the content changes: the result, act and day reached, HP, gold, the final deck (card ids with upgrades) and relics, one line per case (HP lost, turns, cracked or fought through, the biggest turn), where and to what it ended.
- The client keeps a history of finished and abandoned runs in the browser (today one save slot is overwritten by the next run, so a finished run is lost when a new one starts) and sends logs in append-only chunks: at each case's end, each new day, the run's end and when the page is hidden (sendBeacon), idempotent by run id and chunk number, queued when offline. Where it sends is a build setting: the local play server and the hosted site each accept POST /runlog and append to one JSONL file per run id. The player is told in Settings what is recorded (gameplay only, an anonymous id, no personal data) and can switch it off; the wiki says the same.
- The format, the recorder and the replay live in the generic packages (core or protocol), not in the noir content, so the next game has them for nothing. The sim's bots and the text game write the same format, so human, bot and model runs are one corpus.
- The reading tool, \`pnpm sim:runlog <files or folder>\`: replays and verifies; then writes (a) the decision table, one row per decision as JSONL (kind: a reward pick, a play, a spend, a discard, a target, a scry, a lead, a day off, a purchase; the options with their features; the choice; a summary of the state); (b) a run report a person can read: the deck as it grew, what was offered and taken, per card how often it was drawn, played, spent and discarded and what it dealt or blocked, per fight the turns, the HP lost and the biggest turn, the days off; (c) the comparison with a named bot: at each decision what the bot would have chosen, the agreement rate by kind of decision, and the largest disagreements ranked by a rollout's estimate of what they cost or gained, which is the list of what the bots do not know; (d) over many logs: pick rates, win rate by pick and by build, where players stop or die, time per decision.`

const ux = async () => {
  phase('Resize')
  const resize = await step('resize:build', `${HEAD}

Your task: resizing. Notes file: ${UX}/yard/notes/resize.notes.md.

"Right now it just kind of awkwardly pops in." Reproduce first, in a real browser with the real art, on every kind of screen (title, intro, office, map, a district, a fight, the scry and reward panels, the Fence, Study, Rest, the between-acts card, the ending): drag the window's edge slowly and quickly, snap it between sizes, go in and out of fullscreen, change browser zoom, and record what the owner sees (use Playwright's video or frame captures during a scripted resize: a blank or black stage for a frame, the picture stretched then snapping, figures and plates jumping to new places, the DOM layout and the Pixi stage arriving at different moments, late art, a layout that reflows in steps). Say which of these happen and where.
Then fix at the cause: the stage and the DOM layout resize together in the same frame; the canvas never clears to blank (keep the last picture scaled until the new size has drawn); positions that must move do so smoothly or not at all, never by a jump after a delay; resize work is coalesced per animation frame; nothing reloads art on a resize; the layout is continuous across sizes (no breakpoint at which pieces swap places abruptly unless it is a deliberate, animated change). Add a check to the graphics loop that would have caught it: a scripted resize sweep that fails on any blank frame, on the stage and the DOM disagreeing about the size for more than one frame, and on a figure's position changing by more than the size change explains. \`pnpm gfx\` and \`pnpm gfx:input\` green; before and after captures in ${UX}/yard/packages/client/shots/resize/. Commit and push.`,
    { phase: 'Resize', model: 'opus', schema: S({ seen: ARR, causes: ARR, fixed: ARR, check: STR, tests: STR, open: ARR, commit: STR }) })

  phase('Record')
  const record = await step('runlog:build', `${HEAD}

Your task: the run log, the recorder and the reading tool. Notes file: ${UX}/yard/notes/runlog.notes.md.

${RUNLOG}

Build it in this order, each with its tests: the format and replay in the generic package (a property test: any random run's log replays to the same final state hash; a log from another build is refused with the reason); the recorder in the client's session (every committed action, undos, the look-ups; the history of runs in the browser; the chunks and the queue; the Settings line and its switch; nothing changes for a player who is offline) and in the sim's bots and the text game; a small server for the local play copy (yard/tools: serves a built client folder and accepts POST /runlog, appending JSONL under a folder it is given; the hosted site's endpoint is the same handler: write how to mount it in notes for the maintainer, do not deploy anything); the reading tool with its four outputs. Today's journal in the save (packages/client/src/shared/session/journal.ts) already keeps each committed action's key: write a converter from a save envelope (the localStorage slot \`yard.noir.save\`: state, journal, profile) to a run log, as far as the save allows, so runs played before today can be read.
If ${OWNER_RUNS} holds any run-*.json files, they are the owner's own saved runs sent from their browser (a save envelope each; the build that wrote them is yard-hub at 17a6f39b or the commit named in the file beside them): convert, replay with that build (a worktree or a checkout of that commit in a scratch folder, never in another run's worktree) and run the reading tool on them; put the reports in ${OWNER_RUNS}. They are the best test data there is.
\`pnpm game\`, \`pnpm gfx\`, \`pnpm gfx:input\` green and the trace gate unchanged. Commit and push.`,
    { phase: 'Record', model: 'opus', schema: S({ format: STR, built: ARR, departures: ARR, server: STR, tool: STR, owner_runs: STR, tests: STR, open: ARR, commit: STR }) })

  phase('Look')
  const look = await step('ux:look', `${HEAD}

Your task: an independent look at both. You change no code. Report: ${UX}/yard/notes/ux-look.md (commit it and push).

What the builders say. Resizing: seen ${cut(resize.seen, 1000)}; fixed ${cut(resize.fixed, 1500)}; check ${cut(resize.check, 400)}; open ${cut(resize.open, 400)}. The run log: ${cut(record.format, 1200)}; built ${cut(record.built, 1800)}; departures ${cut(record.departures, 600)}; tool ${cut(record.tool, 600)}; the owner's runs ${cut(record.owner_runs, 600)}; open ${cut(record.open, 400)}.

1. Resizing: build the client with the real art, serve it with the new local server, and in a browser resize every kind of screen slowly, quickly, by snapping and by zoom, at sizes from 900x600 to 2560x1440, recording frames. Say for each screen whether it is now graceful as the owner means it, with captures, and what still pops.
2. The run log: play one whole Act 1 by mouse, with undos, peeks, a day off looked at and backed out of, a page reload in the middle of a fight, and a second run started after the first ends; then abandon a third run mid-fight. Check that the server received each as a log; that each replays to the same state; that the history in the browser holds all three; that switching recording off sends nothing; that the reports say what you actually did (compare the report with your own notes of the run: picks, plays, spends, discards, the biggest turn) and that the comparison with the expert preset is sensible. Try to break the format: a log cut off mid-chunk, chunks delivered twice or out of order, a log from an older build. Measure the size of a whole run's log.
3. Is anything recorded that should not be, or missing that the owner asked for ("what are their options, what do they do, and what's the status")? Could the next game on this harness use it without touching it?
One row per sentence of the owner's, met, partly or not. Defects worst first.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, owner_table: ARR, defects: ARR, log_size: STR, commit: STR }) })

  const fix = await step('ux:fix', `${HEAD}

Your task: fix what the independent look found. Notes files: ${UX}/yard/notes/resize.notes.md and runlog.notes.md.

The look: ${cut(look.report, 2500)}; table ${cut(look.owner_table, 1500)}; defects ${cut(look.defects, 4000)}.

Fix each defect at its cause with a regression test, rerun \`pnpm game\`, \`pnpm gfx\` and \`pnpm gfx:input\` green, take fresh captures of what changed, commit and push. Say what you left and why.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, tests: STR, commit: STR }) })

  return { resize, record, look, fix }
}

const result = await unit(ux)
return finish({ result })
