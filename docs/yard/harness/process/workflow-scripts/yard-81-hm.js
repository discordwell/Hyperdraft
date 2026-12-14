export const meta = {
  name: 'yard-harness-hm',
  description: "YARD harness unit HM: several games at once (a set of lanes for each game, a scratch folder for each seat, a lane's check verdicts kept out of its tree, a step back that keeps what was sent back) and what the second and third games' stories and style asked (an introduction of pictured screens, a game's names held against a list of titles its research keeps, a built-art run that names what it skipped, the text floor read with Names on); two builders, then an independent check that merges them",
  phases: [
    { title: 'Build', detail: 'two builders, disjoint files' },
    { title: 'Check', detail: 'independent: merges both, then each item by its own break' },
  ],
}

// ---- Standard workflow prefix: outage-safe and revivable (2026-11-21) ----
// Paste after `export const meta = {...}`. Call step() wherever the script would call agent().
// Keep the DONE line exactly as it is: `wf_revive.py rerun` replaces that one line.
const DONE = (args && args.done) || {} // wf-revive:done
const STOPPED = []          // { label, why } for every unit that stopped; return it with the results
const PROBE_WAIT_MIN = [2, 5, 10, 20, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30] // about 5.5 h, plus each probe's own retries
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
let gate = null             // while set, the API is thought to be down; resolves true when a probe answers
let apiGone = false         // set when the last probe failed: no new stage starts in this run
let probes = 0             // probe labels end in :tryN so wf_revive.py treats them as one stage, "probe"

function waitForApi(why) {
  if (gate) return gate
  log(`[outage] ${why}. New stages wait until a probe answers.`)
  gate = (async () => {
    for (const minutes of PROBE_WAIT_MIN) {
      const ok = await agent('Reply with the single word: ok', { label: `probe:try${++probes}`, model: 'haiku', effort: 'low' }).catch(() => null)
      if (ok !== null) return true
      await sleep(minutes * 60000)
    }
    return false
  })().then((up) => {
    gate = null
    apiGone = !up
    log(up ? `[outage] the API answers again (probe ${probes}).` : '[outage] still down after the last probe: remaining stages stop.')
    return up
  })
  return gate
}

function stop(label, why) {
  STOPPED.push({ label, why })
  log(`[stopped] ${label}: ${why}. Its unit goes no further; revive it with revive-workflow-agents.`)
  const e = new Error(`unit stopped at ${label}: ${why}`)
  e.unitStopped = true
  throw e
}

// One stage of one unit. Labels must be stable and unique: `build:<unit>`, `verify:<unit>:r2`.
// Returns the agent's result. Never returns null: a stage without a result throws, so no later stage runs.
// In pipeline() that drops the item and skips its remaining stages; in parallel() the thunk resolves to null;
// in plain sequential code wrap each unit in unit().
async function step(label, prompt, opts = {}) {
  const had = DONE[label]
  if (had !== undefined && !(had && had.$wait)) return had
  while (gate) await gate
  if (apiGone) stop(label, 'not started: the API did not come back')
  const call = had === undefined
    ? agent(prompt, { ...opts, label })
    : agent(`An agent outside this run is finishing the stage "${label}". Wait for the file ${had.$wait}: run \`until [ -s ${had.$wait} ]; do sleep 20; done; cat ${had.$wait}\` as one Bash call with a ten-minute limit, and again each time it times out. The file holds one JSON object, which is this stage's result. Return that same object as your result: the same keys with the same values. Do nothing else.`,
      { schema: opts.schema, phase: opts.phase, label: `${label}:wait` })
  let value = null
  let why = 'no result (an API error, an outage, or a skip)'
  try { value = await call } catch (e) {
    why = String((e && e.message) || e)
    if (!/^agent (stalled|lost its reply|abandoned)/.test(why)) throw e   // a script or spawn error: fail loudly
  }
  if (value === null || value === undefined) {
    waitForApi(`${label} returned no result`)
    stop(label, why)
  }
  return value
}

// For sequential code: `const a = await unit(async () => { ...one unit's step() calls... })`.
// A stop becomes null, so the other units go on.
async function unit(run) {
  try { return await run() } catch (e) { if (e && e.unitStopped) return null; throw e }
}
// End the script with `return finish({ ...results })`. If a probe is out, the run ends when the API answers,
// so the run's completion notice tells the main session that it can revive the stopped units now.
async function finish(result) {
  if (gate) await gate
  return { ...result, stopped: STOPPED }
}
// ---- end of prefix
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-core2'
const SCREEN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

// ---- yard-81: HM, in the worktrees yard-hm-a and yard-hm-b (branches of the same names, cut from the trunk at 8fa4e2294)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const BEAST = `${W}/yard-trunk/yard/runs/beast`
const DELVE = `${W}/yard-trunk/yard/runs/delve`
const WT = (x) => `${W}/yard-hm-${x}`

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Three games are in it and all three are being built today: the first (four-dollars, the reference, drawn by yard/packages/client), the second (delve, drawn by the shell, yard/packages/shell; sent back to its story, now in its style stage T6) and the third (beast, in its story stage T2). The owner has asked that the games be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18, 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand; 5.9: he will not playtest for defects, so what a check passes must really be right; 5.21 and 5.22 on words: the standard is docs/yard/harness/WORDS.md). The harness names no game: a fix is for any game, with the game's own data in the game's folders. This unit closes the gaps that running several games side by side has shown, and the open asks to the harness in ${BEAST}/asks.jsonl and ${DELVE}/asks.jsonl (status open, to harness; each says what was seen and what is wanted). Read yard/notes/harness-HL.md and harness-HK.md and their -check files for how the last two units reported.

Where: the git worktree ${WT(x)} (branch yard-hm-${x}, cut from the trunk; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-hm-${x}); fetch and merge origin/yard-trunk before you finish (the first game's words build, branch yard-words-build, will land on the trunk while you work: it changes packages/client, content-noir, protocol and core's words; read both sides of any conflict). Two builders work side by side; yours owns ${files}. Keep out of the other's files; a line you need in one of theirs goes in your report for the checker, who merges both. Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes (the live runs: read only; stages are working in the gameplay and graphics lanes now), and never edit yard/games/delve, yard/games/beast, yard/runs or yard/packages/client. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. No image generation. The machine is shared and loaded, with 46 GB of disk free: at most 2 workers, one browser at a time, ports outside 4832 to 4870; a timeout under load is not a failure of the code (run the file alone before you call it one). Never stop a process you did not start, and never by pattern. Scratch files go under ${W}/yard-hm-scratch/${x}/ (make it; it is outside every checkout), never /tmp and never the session's shared scratch folder. Every real defect gets a regression test, red before and green after. No comment and no string a player reads holds workshop words. The repository is public: no key or token in anything you write. Append progress to your notes file as you go and continue from it if it exists. Silence from a long test is not a hang.`

const SCHEMA = S({ built: ARR, answers: ARR, for_checker: ARR, first_game: STR, not_built: ARR, open: ARR, commit: STR })

phase('Build')
const [A, B] = await parallel([
  () => unit(() => step('hm:build:lanes', `${HEAD('a', 'yard/harness/run, yard/harness/cmd, yard/harness/scaffold/lanes.ts, yard/harness/brief, yard/harness/stages, yard/harness/shapes, yard/harness/bin, and DESIGN.md sections on lanes, briefs and the runner')}

Your unit: HM-A, several games at once. Notes file: yard/notes/harness-HM-a.notes.md. Report: yard/notes/harness-HM-a.md. Read first: harness/run/lanes.ts (readConfig, startStage, the fault lane.held), harness/run/stage.ts, harness/run/state.ts, harness/scaffold/lanes.ts, harness/cmd (advance, stage, back, check), the lanes.json beside the trunk's lanes (${W}/yard-trunk-lanes, read only) and both games' state.json and journal.jsonl. In this order:
1. A set of lanes for each game. Today the repository has one set of four lanes (words, gameplay, graphics, harness) and a lane runs one stage at a time across ALL games: delve's story held the gameplay lane, so beast's story could not start (fault lane.held), and three games queue behind each other at every stage. Wanted: two games never wait on each other for a lane; one game's lane still runs one stage at a time; the trunk stays one. Design it from first principles (name the data shape first: what a lane is keyed by, where its worktree and branch live, what lanes.json and state.json hold), and write the design and what you rejected in DESIGN.md. Measure disk: a lane is 0.3 to 1.7 GB today; make a game's lane when its first stage needs it, not all at once, and say what three games cost. What must hold: (a) the live runs carry on with no hand step in between: the state and lane files on the trunk as they stand today read under the new code, a lane held by a running stage (today: gameplay by beast T2, graphics by delve T6) is adopted as that game's lane in place or left to finish and then moved, by a command the maintainer runs once on the trunk (give it, with --dry, safe to run twice, safe while a lane is held); (b) two games' stage ends that merge into the trunk at the same moment do not lose or interleave commits (say what serialises the trunk and test it with two scratch games ending together); (c) pnpm yard stage lanes shows each game's lanes; (d) every place that takes a lane by name alone (grep the harness, the stage texts and the briefs) takes the game too; (e) lanes are installed when made, as HL built (run/lanes.ts installIfStale). Tests on scratch repositories: two games each hold their gameplay lane at once; one game's second stage on a held lane is still refused; the adoption command on a copy of today's files.
2. A scratch folder for each seat. A workflow's agents share one session scratch folder, and nothing tells a seat where its scratch goes: beast's story draft-codex and delve's style draft-codex wrote the same files at the same time (codex-events.jsonl, codex-last.md, codex-exit.txt, codex-stderr.log, codex-start.txt), so one could read the other's "finished" marker (${DELVE}/late-notes.md LN60; ${BEAST}/results/T2/r1/p0/draft-codex.md "left"). Every brief names a scratch folder of the seat's own, made by the harness, outside every checkout, keyed by game, stage, round, part and seat, and tells the seat that every scratch file goes there and nowhere else; the outside-model seats' texts say their event, exit and last-message files live there and that a "finished" marker is trusted only with the seat's own process id or thread. A test that two seats of two games in the same stage and round get different folders, and one that every brief the harness writes names one (so a new stage text cannot forget).
3. T2-lane-verdict (beast): a seat that runs pnpm yard check in a lane, as its brief tells it to, leaves runs/<game>/verdicts/<stage>.json in the lane; stage end then fails on lane.dirty and the round is spent on nothing (beast T2 r1; delve T7 r2 before it). Fix the cause: where a check run from a lane writes its verdicts (the ask gives three ways; pick by what keeps a lane's tree the stage's work only), with the stage texts agreeing, and a test on a scratch lane: a seat's check run, then stage end passes.
4. The runner's own step back. pnpm yard back writes a "## Sent back" section into the briefs of the stages that go round again or follow (harness-HK.md). yard/notes/harness-HK-check.md says what is not built: when a stage that is following fails its gate and the runner itself steps back, the next round's briefs drop that section. Make the section a property of the run's state for as long as the send-back is not finished, so every round's briefs of those stages carry it, with a test.
5. While you are in the stage texts: yard/notes/harness-HK.md "what is not built" and ${DELVE}/asks.jsonl T6-built-skip's second half are the other builder's. Leave them.
Finish: pnpm typecheck clean, the harness suites (node_modules/.bin/vitest run --config harness/test/vitest.config.ts; 310 pass at your base), the lanes, stage and briefs suites, pnpm game for the first game and the stub at 2 workers.`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hm:build:asks', `${HEAD('b', 'yard/packages/shell (src, gfx, test), yard/harness/checks (screen, research), yard/loops/facts.ts, yard/tools/art/built, yard/tools/research, yard/harness/scaffold (all but lanes.ts), yard/harness/plants')}

Your unit: HM-B, what the stories and the style stage asked. Notes file: yard/notes/harness-HM-b.notes.md. Report: yard/notes/harness-HM-b.md. Read first: both asks files, yard/notes/harness-HL.md ("Not built"), harness-HL-check.md, harness-HK.md. Reproduce each on the fixture game, the bench or a scratch copy before you change anything, and show it gone after, with a plant or a test that holds it:
1. T2-intro-pictures (delve and beast, the same ask; the owner, BRIEF 5.24: "Give me an actual intro... a couple of screens for cutscenes"; delve's LN47: two or three pictured screens with few words). The shell's Intro holds lines only and draws one page of text over a new run. Wanted: an Intro that holds screens in order, each a picture's key and its lines (who says each, as now), drawn one at a time with one control to go on and one to skip, the picture carrying the screen and the words under it; a game that gives only lines is drawn as now; keyboard and touch as the shell's other pages; nothing of the game reachable under it (HH's intro-keys). screen.intro-read reads every screen's lines, the screen checks photograph each screen at both sizes, and the cold read's route (harness/readers) meets the introduction's lines in order. A stand-in picture is drawn where a game's picture is not painted yet, and the facts say so, so a gate can tell. Show it on the fixture with three screens in a real browser, at 1024 by 768 and 1440 by 900, at the three motion levels. Say exactly what a game declares (the type in packages/shell/src/game.ts) and what delve's and beast's client must write: you cannot edit them.
2. T2-entry-titles (beast): no check holds a game's names against the titles of the works its research says it must not take. Today the names check reads belongs/*.json match strings and the entries check reads entry numbers; a villain named "the Doorman" (the title of entry 303 of the wiki beast draws on) passed both. Wanted, in the game's own data and with no wiki named in the harness: a research folder may keep a list of titles (each with where it is from and the date read); the names check lists every name of the bible, pack and client (cast, enemy kinds, cards, relics, places, scene titles) that equals a title on it, ignoring case, a leading article and punctuation, from T2's synthesis on, advisory until F6 as the other names lists are. Say how a game's research stage fills the list and what beast's lane must add (you cannot edit it; the titles were fetched by hand at T2: ${BEAST}/results/T2/r1/p0/synthesis.md "Names"). Plants: a cast name that is a title; a name that only contains a title's word (passes).
3. T6-built-skip (delve): pnpm art:build (yard/tools/art/built/build.ts) drops a scene it cannot place without saying so. The build names every model and scene it did not render and why, and exits non-zero when the style's own table planned it; with a plant. Its second half: pnpm yard art check run while a build replaces a renamed model threw ENOENT from a stale finals stamp: reproduce it, and make it a reported fault. Also from harness-HK.md "what is not built": the built check's footing reads only parts marked loose, and the finals step took 192 s for a cast of 30: say which you fixed and which you measured and left, with the reason.
4. The text floor with Names on (the rest of delve's T7-names-card-size; harness-HL.md "Not built"): the facts step (loops/facts.ts) records one Names-on frame for each page kind at each size, screen.text-size reads them, and the words-at-rest budgets leave them out. A plant: a name under the floor with Names on fails; the same page with Names off passes.
Finish: tsc clean for every package you touched, their tests, the shell's suites, pnpm gfx and pnpm gfx:input on the fixture game, the first game's text digest and trace gate unchanged, pnpm game for the first game and the stub at 2 workers.`, { phase: 'Build', schema: SCHEMA })),
])

phase('Check')
const check = (A || B) ? await unit(() => step('hm:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HM-check.md; the unit's report yard/notes/harness-HM.md (each ask by id with one sentence that answers it in the words its answer will carry and the commit, each item built without an ask, what is not built, what each game's lanes or client must change to use it, and the exact commands the maintainer runs on the trunk after the merge, in order, each safe to run twice). Notes: yard/notes/hm-check.notes.md. Builder A${A ? ` says: ${cut(A, 2600)}` : ' stopped: its items are not built; say so'}. Builder B${B ? ` says: ${cut(B, 2600)}` : ' stopped: its items are not built; say so'}.
In this worktree (branch yard-hm-a): git fetch; merge origin/yard-hm-b and origin/yard-trunk by hand, reading both sides; make the changes each left for you; pnpm typecheck and the harness suites at the merged head.
1. Lanes for each game, on a scratch clone of the repository with copies of today's lanes.json and the three games' run folders: run the adoption command with --dry, then for real, then again (nothing changes); two games each start a stage on their own gameplay lane at once and both end, with every commit of both on the trunk; one game's second stage on its held lane is refused; a game with no lanes yet has them made at its first stage, installed (pnpm game on the stub passes in one); pnpm yard stage lanes reads right. Then your own breaks: a state file that names a lane with no game (the old form) mid-stage; two stage ends started in the same second; a lane folder removed by hand. Say what the live trunk will do at the moment of the merge with a stage running in the old gameplay lane and another in the old graphics lane, and prove it on the scratch clone by merging mid-stage.
2. Scratch folders: start the same stage and round for two scratch games and read every brief: each names a folder of its seat's own, and no two are the same; a brief with no folder fails the test.
3. Verdicts: in a scratch lane run pnpm yard check as a seat would, then end the stage: it passes and the lane's tree holds the stage's work only.
4. The step back: send a scratch game back, fail the following stage's gate, and read the next round's briefs for the "Sent back" section.
5. The introduction: three pictured screens on the fixture in a real browser at both sizes and the three motion levels: one at a time, go on, skip, keyboard, touch, nothing reachable under it; a game with lines only is drawn as before (the bench or the stub); screen.intro-read fails when one screen's line is dropped; a missing picture shows the stand-in and the facts say so.
6. Titles: a scratch bible with a cast name equal to a title (listed), the same with "The" dropped and other case (listed), a name that contains one word of a title (not listed); a game with no titles list is asked nothing.
7. The built-art run: a scene the catalog does not plan is named in the output; a planned one that cannot render exits non-zero; the art check during a rename reports a fault and does not throw.
8. Names on: the plant fails with Names on under the floor and passes with Names off; the words-at-rest budgets unchanged on the fixture.
9. The first game: text digest, the trace gate, pnpm game at 2 workers, its wiki byte for byte against the trunk.
Push yard-hm-a. Say plainly for the maintainer: which asks are answered, which are not, and what delve's and beast's running and next stages will do with this on the live lanes.`, { phase: 'Check', schema: S({ merged: STR, lanes: ARR, scratch: ARR, verdicts: ARR, back: ARR, intro: ARR, titles: ARR, built: ARR, names_on: ARR, first_game: STR, answered: ARR, not_answered: ARR, maintainer_runs: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ A, B, check })
