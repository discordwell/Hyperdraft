export const meta = {
  name: 'yard-hc-harness-gaps',
  description: 'YARD harness unit HC: what the stage texts\' referee found the stages after the first stop would stop on: no job files, the client\'s folder in no lane, no seat that wires art before the lookers, a whole-game browser test that refuses a shell game, and the smaller ones; built by two builders, then independently checked with a dry run of every stage\'s launch',
  phases: [
    { title: 'Build', detail: 'two builders: the runner, graph and jobs; the loops' },
    { title: 'Check', detail: 'independent: every stage launched in a dry run on a fixture game, plants, push' },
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


// ---- yard-64: HC, in the worktree yard-hc (branch yard-hc, cut from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-hc`
const TRUNK = `${W}/yard-trunk`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, section "The stage graph"; the runner is pnpm yard advance). Its second game (id delve, on the client shell, with its own mechanic behind the mechanic contract) is in the theme phase now and reaches the stages after the first stop within a day; the owner has asked that both games be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18, 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand). The texts of every later stage were written today and their referee listed what in the harness would stop those stages: yard/notes/stage-texts-referee.md (read it whole: its "asks" are this unit's list) with yard/notes/stage-texts.notes.md. Close them, generally: the harness names no game.

Where: the git worktree ${T} (branch yard-hc; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-hc). Never run git stash, reset, clean or rebase. Never write under ${TRUNK} or ${W}/yard-trunk-lanes (the live run: read only), and never edit yard/games/delve, yard/runs/delve or yard/packages/client (the first game's client is frozen). Another unit is changing the mechanic contract now (yard/packages/core/src/mechanic.ts, the sim's leaf, observe, the text game): keep out of those, and fetch and merge origin/yard-trunk before you finish. The machine is shared and its worker lock is often held by long simulations (a stage's end already forgives a loop's wait for the lock and stretches its budget for workers it was not given: harness/run/stage.ts runRecorded, packages/lock/src/waits.ts): at most 2 workers, one browser at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test, every new check a plant it must catch, and every stage text you change still passes yard/harness/brief/test (a page at most, no game named, no number restated). The repository is public: no keys or tokens. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

phase('Build')
const [runner, loops] = await Promise.all([
  unit(() => step('hc:runner', `${HEAD}

Your part: the runner, the graph and the jobs. Notes file: ${T}/yard/notes/harness-HC-runner.notes.md. Another builder is in this worktree on yard/loops and the browser specs: stay out of those, commit only your own paths by name, and pull before you push.

1. Job files. harness/jobs holds two; pnpm yard job for the pilot stage, the two get-good stages, the join, the variants stage and the integration stage prints "no job is defined" and exits 2. Write each stage's job from the design's words for it and its stage text (what is measured, on which players and seeds, with what budget from targets.ts, what it writes into the run's jobs folder, and the bill printed before it runs), reading the game's own data (the plan, the forks file, the manifest), as the two existing jobs do. A job that cannot be written generally yet (it needs a tool that does not exist) is written as far as it can be and refuses with the name of what it lacks: say which.
2. Lanes. The client's folder of a game (yard/games/<game>/client/**) belongs to the graphics lane, in harness/run/lanes.ts and in the scaffold's lanes, and a game's own lanes are read where the stage ends, not only at its base, so a stage can end with a client it made. yard/packages/shell/** belongs to the harness lane, and a stage that finds the shell short can say so as an ask that names the shell's file.
3. The graph. The screens-on-content stage and the finish stage's last part get a wiring part before their lookers (a seat that wires the art and records the frames, so the first look sees the wired screens and a gate passed in that round has been looked at). The pool stage's fix rounds run as its critics and a revision, as the design says, not as the last shape's fix seat. The words-complete stage's gate does not hold a screen check that reads another lane's frames (the join and the integration hold it). Update DESIGN.md's rows, the cast, the briefs' tests and the stage texts that name the changed seats.
4. A fault that is the machine's, not the stage's (a loop past its budget while the bench reads the machine as loaded from outside at the cap, or past the forgiven wait for the worker lock; a lane whose packages cannot be installed) halts the run with its reason and the one command that reads the gate again; it does not open a fix round that sends agents to revise work that was not at fault. Tests on a scratch repository.
5. The blind paired test: something plants the flattened and the inflated builds of a game under blind names before the players stage's players run, and unblinds them after (find what the design asks; build the smallest tool that does it for a shell game and for the first game), so the stage's gate can be met.
6. Art stages: the run's disk plan is rechecked when an art stage launches, against the art plan's own count of pictures and the free disk now; too little free disk halts with the figure before any picture is generated.
7. The small ones the referee lists (owner-runs' default strategy path inside the gameplay lane; discover taking a game's id; the sim's archetype flag reading a game's own tags; an example's "teaches" reading a game's own rule ids), each only if it is a few lines and tested; else say why not.
Finish: tsc clean, the harness's tests green (stage, lanes-run, brief, harness), pnpm game for the first game at 2 workers green. Write what changed for a stage's author in yard/notes/harness-HC.md.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, jobs: ARR, lanes: STR, graph: STR, halts: STR, blind_pair: STR, not_run: ARR, open: ARR, commit: STR }) })),
  unit(() => step('hc:loops', `${HEAD}

Your part: the loops. Notes file: ${T}/yard/notes/harness-HC-loops.notes.md. Another builder is in this worktree on harness/run, harness/jobs, harness/graph.ts and the stage texts: stay out of those, commit only your own paths by name, and pull before you push.

1. The whole-game browser test for a game on the shell. pnpm full (yard/loops/full.ts) refuses a game the shell draws, and the join's and the integration's gates name it. Build it for a shell game: the whole game played in a real browser from the title to an ending by the game's own gestures (the gesture table the shell's input specs read), driven by a player from the sim that plays to win (so it reaches the last act: say which player and how it is told the page's state), in step with a headless copy of the engine (every action's resulting observation equal on both sides, the first difference reported with the action and both values), on each difficulty, at two window sizes, with the run recorded by the shell's recorder and replayed from its log to the same final state. It runs once at a join and once at the integration, nowhere else: it is not part of pnpm gfx or gfx:input, and the play spec that runs in the graphics loop stays the short one. Prove it on the shell's two fixture games (the stub and the bench) and plant one fault in each of: a view that shows a number the engine does not hold, an action the page refuses that the engine allows, a recorder that drops an action.
2. The wiki in the gameplay loop: pnpm game for a game that names a wiki runs that wiki's check (every keyword linked, every number on a page equal to the game's data: find what the first game's wiki check does and make it take a game). A game with no wiki lists the step as not run.
3. The first game's frames record does not fit a stage end's budget on this machine (the last harness unit's check says why): record the frames before the timed loop with a budget of their own, or keep a partial record and resume it; a stage end never fails for recording frames it could not have had.
4. The client build's audio step rewrites two tracked files in a fresh lane (the last unit put them back after the loop): fix it at the cause if the cause is outside the frozen client folder (the audio tool), else say exactly what one-line change in the frozen folder would fix it and leave it.
Finish: tsc clean; the loops' own tests; pnpm gfx and gfx:input green for the stub and the bench; the new whole-game test green on both; pnpm game for the first game at 2 workers green. Write what a join stage now runs, step by step, in yard/notes/harness-HC-loops.md.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, full: STR, wiki_step: STR, frames: STR, audio: STR, join_steps: ARR, not_run: ARR, open: ARR, commit: STR }) })),
])

phase('Check')
const check = runner && loops && await unit(() => step('hc:check', `${HEAD}

You are the independent checker. You built none of this. Report: ${T}/yard/notes/harness-HC-check.md (commit and push). Notes: ${T}/yard/notes/hc-check.notes.md.

The runner's builder says: ${cut(runner.built, 1500)} Jobs: ${cut(runner.jobs, 700)} Lanes: ${cut(runner.lanes, 300)} Graph: ${cut(runner.graph, 400)} Halts: ${cut(runner.halts, 300)} Blind pair: ${cut(runner.blind_pair, 300)} Open: ${cut(runner.open, 500)}
The loops' builder says: ${cut(loops.built, 1500)} The whole-game test: ${cut(loops.full, 600)} Wiki step: ${cut(loops.wiki_step, 200)} Frames: ${cut(loops.frames, 300)} Open: ${cut(loops.open, 500)}

1. A dry run of every stage after the first stop on a fixture game in a scratch clone (the harness's dry run exists: extend it if it stops short): for each stage, does advance print a launch a session could start (a workflow with briefs that exist and read well, or a job that runs and prints its bill), does the stage's end accept the files the stage's text tells it to write (the client's folder above all), and does its gate run? List every stage that would still stop, with why.
2. Plants: a machine fault (a loaded bench at the cap) must halt and not open a fix round; a conflicting lane merge; a job whose data is missing a field; the wired screens of the screens-on-content stage skipped; the blind pair unblinded early. A check that stays green is a defect: fix small ones with a test, report large ones.
3. The whole-game browser test: run it yourself on the stub and the bench, watch frames of it, plant a mismatch between the page and the engine of your own choosing, and time it. Is it honest about what it did not reach?
4. Fetch and merge origin/yard-trunk, rerun what the merge touches (tsc, the harness's tests, pnpm game for the first game at 2 workers), push the branch, not the trunk.
Say plainly for the maintainer: which stages can now launch and end with no hand work, which cannot and why, and what a join stage runs.`, { phase: 'Check', model: 'opus', schema: S({ dry_run: ARR, still_stop: ARR, plants: ARR, full_test: STR, defects: ARR, verdict: STR, open: ARR, commit: STR }) }))

return finish({ runner, loops, check })
