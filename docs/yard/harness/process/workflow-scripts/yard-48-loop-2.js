export const meta = {
  name: 'yard-harness-loop-2',
  description: 'YARD harness: the gameplay loop back inside its time budget on the joined trunk (it takes 181 s against 90 s and now refuses every stage\'s merge), with no assertion lost; then an independent check with planted faults, and the branch pushed',
  phases: [
    { title: 'Build', detail: 'find where the time goes, bring the loop under budget' },
    { title: 'Check', detail: 'timings repeated, plants, push' },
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


// ---- yard-48: unit L2, pnpm game inside its budget on the joined trunk, in the worktree yard-l2
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-l2`
const D = `${T}/docs/yard/harness`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders. The owner's rule (${T}/docs/yard/BRIEF.md 5.6): "just a gameplay loop and a graphics loop", each fast. The gameplay loop, pnpm game, has a budget of 90 s (loop.game in yard/harness/targets.ts), and a stage's end runs it at the merged head and refuses the merge when it runs past the budget, scaled only for load from outside (yard/harness/run/bench.ts). Unit L1 brought the loop to about 82 s two days ago (yard/notes/harness-wave-3d.md: two vitest projects, one sharing a worker across files and one isolated for the files that mock; sweeps tagged and run in the soak with a fast sample kept; read it first, it is the method). Then the gameplay retune joined the trunk with its own tests (Act 1's new cards and enemies, two named tunings, the boss's clock, the elites' second reward), and the loop now takes 181 s at 4 workers with the bench reading 1.01 (fast tests 180.9 s over 190 files and 3,502 tests; 516 s of CPU). Every stage of the second game that the harness is building (yard/games/delve) is now refused at its end on time alone, whatever it changed: its story stage, whose checks all passed, was. This unit is L2: the loop inside its budget again, on the joined game.

Where: the git worktree ${T} (branch yard-l2, cut from the trunk's head; run commands from its yard/ folder; pnpm is installed). You are alone in it. Another wave is working in ${W}/yard-w4 on packages/core's text and statuses and on tools/art (it will merge with you: prefer config, tags and step lists over edits inside test files, and list every test file you touch); the second game's stages work in ${W}/yard-trunk-lanes; never touch either, nor ${W}/yard-trunk. Never write under yard/games/delve or yard/runs/delve.

Rules: no assertion is deleted and no test is weakened; a test moved from the fast tier to the soak is listed with its old and new place and leaves a fast sample that still fails when what it guards breaks; the trace gate and the typechecks stay in pnpm game; pnpm game --game delve, --game anchor and --game probe stay green and inside the budget too. Measure honestly: every timing with pnpm yard bench read beside it and the machine's load; five other runs load this machine, so take the best of three and the median, and say both. Commit as you go, paths named; do not push (the last stage does). Never git stash, reset, clean or rebase. Keep notes in yard/notes/harness-L2.notes.md, appended as you go and continued from if it exists. A real bug found on the way gets a regression test. The repository is public: no keys or tokens in anything you write. Write plainly.`

phase('Build')
const build = await unit(() => step('L2:build', `${HEAD}

Your task: bring pnpm game to 75 s or less at 4 workers at ordinary load on this branch, for four-dollars and for delve.
1. Find where the time goes: time every fast file (vitest's reporter gives it), sort, and name the twenty slowest with what each does. Say how much is the retune's tests, how much is tests that play whole fights or runs many times, how much is import and setup repeated because a file fell into the isolated project (L1's regex puts every file that calls vi.mock there: check which of the new files do and whether they need to), and how much is the harness's own steps (the harness tests are 39 s of the loop's wall time when they run beside the fast tests: can they share workers, or run only what a stage can break?).
2. Then cut, in this order of preference: needless isolation; setup done per test that can be done per file or per worker (a game built once, a tuned game cached by name); repeated whole-run or many-fight sweeps moved to the soak with a fast sample kept (L1's sweep tag); files that take both tunings where one fast and both in the soak proves the same thing. A property already held by a soak test is not held twice in the fast tier.
3. The second lever, if the first is not enough: a stage's end need not run tests its change cannot reach. If the loop can be told which packages a diff touches and run only what depends on them (a documents-and-data stage such as the story stage changes a game's bible and its test, not the engine), say what that would take in loops/game.ts and yard/harness/run/stage.ts and build it only if it is small and provably safe (a plant: a change to core seen as reaching everything; a change to one game's bible seen as reaching that game's tests and the story checks only). Otherwise report it as a design for the maintainer.
4. Report the loop's time before and after by step, for four-dollars, delve, anchor and probe, the soak's time by step, every test file touched, every test moved, and what you left.`, { phase: 'Build', model: 'opus', schema: S({ where_time_went: ARR, cuts: ARR, moved: ARR, touched: ARR, before_after: ARR, selective: STR, soak: STR, open: ARR, summary: STR, commit: STR }) }))

phase('Check')
const check = build && await unit(() => step('L2:check', `${HEAD.replace('You are alone in it.', 'The builder has finished; you are the independent checker and integrator.')}

Your task: check the unit and push the branch. The builder's report: ${cut(build.summary, 1200)} Cuts: ${cut(build.cuts, 1500)} Moved: ${cut(build.moved, 1200)} Selective running: ${cut(build.selective, 800)} Open: ${cut(build.open, 600)}

1. Time pnpm game yourself, three times each for four-dollars and delve at 4 workers, with pnpm yard bench before and after each; report best and median against the 90 s budget. If it is not inside the budget at ordinary load, say so plainly; do not round.
2. Plants, each removed after: for three of the tests moved to the soak, break what each guards and see pnpm game still fail on its fast sample; break a lint; break one card's number under extra loose only and see whether the fast tier or only the soak catches it (say which, and whether that is acceptable for a stage's end); if selective running was built, a change to core that the selector calls unreachable must be impossible to construct: try three. A plant that stays green is a missing test: add it.
3. Run pnpm game:soak once (say its time by step) and the trace gate on loose.
4. Fetch and merge origin/yard-trunk (take the trunk's side for anything under yard/games/delve and yard/runs/delve), rerun pnpm game for four-dollars and delve, pnpm yard ledger check exits 0. Write yard/notes/harness-L2.md (what changed, the timings, each plant, what is open) and add L2's row to docs/yard/harness/BUILD.md beside L1's. Commit and push: git push -u origin yard-l2. Do not push to yard-trunk.`, { phase: 'Check', model: 'opus', schema: S({ timings: ARR, inside_budget: STR, plants: ARR, soak: STR, merge: STR, open: ARR, commit: STR }) }))

return finish({ build, check })
