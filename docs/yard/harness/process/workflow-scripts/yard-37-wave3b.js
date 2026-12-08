export const meta = {
  name: 'yard-harness-wave-3b',
  description: 'YARD harness, four units that need no gameplay code: yard advance runs every stage in its lane (N6), intake with the stop page and the restart job (N5), proof tools for the refactors (X2) and one worker lock for the machine (E1), built side by side on the trunk branch, then integrated, rechecked with planted faults and committed',
  phases: [
    { title: 'Build', detail: 'four units on disjoint paths' },
    { title: 'Integrate', detail: 'script lines, each unit rechecked with a planted fault, commit and push' },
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


// ---- yard-37: harness wave 3b on yard-trunk: N6 (advance in lanes), N5, X2, E1, then the integrator
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-trunk`
const D = `${T}/docs/yard/harness`
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders (first game: Four Dollars, film noir). The owner asked for the harness itself: tools, checks and stage scripts with which a session, given a theme in a sentence, builds a complete, good game with no help. The design is decided: ${D}/DESIGN.md. The build plan is ${D}/BUILD.md: read its section 0 (how a unit reads; its rules bind you) and your own unit in section 3 in full, then the DESIGN.md sections your unit cites. The owner's words are in ${T}/docs/yard/BRIEF.md (5.10 to 5.15 the newest).

Where: the git worktree ${T} (branch yard-trunk; run commands from its yard/ folder; pnpm is installed). It holds the client, three acts, the strategy lab (packages/discover) and the wiki. The gameplay retune (branch yard-core2: new Act 1 cards, enemy changes, named tunings) is NOT in it yet and joins later, so do not build on Act 1 card numbers and keep changes to files that branch also changes (packages/core, packages/content-noir, packages/sim, packages/players) as small as your unit allows. Already on the trunk from earlier units (read yard/notes/harness-wave-1a.md, harness-wave-2a.md and harness-wave-3a.md first): the yard command and the check record (harness/bin/yard.ts, harness/cmd, harness/checks/{types,registry}.ts, harness/run/verdict.ts; yard check, yard ledger check, yard marks, yard status), the ledger as data (harness/ledger/rows.json; harness/targets.ts), the reference game's figures (harness/reference/*.json), the anchor game (packages/content-anchor), frame facts (loops/facts.ts), the strategy lab (packages/discover), the runner on stubs (harness/graph.ts, harness/run/{state,journal,decisions,bill}.ts, harness/cmd/advance.ts: yard advance), the standing screen checks (harness/checks/screen, loops/resize.ts), the art check (tools/art/check), lanes and stage end (harness/run/{lanes,stage,guard,push,pin}.ts, harness/cmd/stage.ts, tests on scratch repositories in harness/test/stage) and the nine stage shapes with generated briefs and late notes (harness/shapes, harness/brief, harness/head.md, yard brief, yard note).

Rules: three other builders are working in this same worktree right now, each on its own paths. Write only the paths your unit lists (plus a notes file yard/notes/harness-<unit>.notes.md, appended as you go and continued from if it exists). Do not edit yard/package.json, pnpm-lock.yaml, pnpm-workspace.yaml, tsconfig.test.json or a loop's step list: list the lines you need in your result and the integrator adds them. Do not commit and run no git command that writes; never git stash, reset, clean or rebase. Run your own tests directly (vitest on your files, node on your bins), not the whole of pnpm game: other builders' half-written files may break it, and that is the integrator's job. A tuning run is measuring on this machine: never use more than 2 workers for a sim or a lab pass, and say what you did not run for that reason. Never touch ${W}/yard-core2. The repository is public: no hostnames, addresses, keys or account names in anything you write. A real bug found on the way gets a regression test. Write plainly. Close every browser and server you start. If ${T}/yard/notes/owner-late-notes.md exists, read it before you start and before you finish; it outranks this brief.`

const R = S({ built: ARR, check: STR, lines_for_integrator: ARR, not_run: ARR, departures: ARR, open: ARR, summary: STR })

const UNITS = [
  { id: 'N6', model: 'opus', task: `Your unit: N6, a new unit the wave 3a record asked for (yard/notes/harness-wave-3a.md, the first open item under N2, and the late-note timing item under N3): yard advance runs every stage in its lane. Paths: harness/cmd/advance.ts, harness/run/{stage,lanes,guard}.ts and harness/cmd/stage.ts where the wiring needs them, harness/brief/{generate,late-notes}.ts and harness/head.md for the lane line and the timing rule, tests under harness/test/ (yours: harness/test/lanes-run/**), and two small doc edits: a row for N6 in BUILD.md's wave 3 table and DESIGN.md 2.3's lane table. The maintainer's decisions, which you may better on evidence and must report if you do: (1) advance calls startStage before a stage's first launch, gateInLane at the gate, and endStage through withStageEnd where N1's merge stub stands, so a refused end is the blocking gate run.stage-end and the stub is deleted, not kept beside it. (2) A brief never holds an absolute path. It names the stage's lane by name and tells the agent to run one command from the folder it starts in (for example pnpm yard stage where) that prints the lane's folder from the machine's lane config, and to work only there. The session's folder is the trunk checkout and is never written by a stage. (3) Every lane a stage can write is in the table: add what the record found missing (a game's research folder under docs/yard/<game>/ for the theme and story stages; yard/loops/, yard/package.json and the lock for harness stages only) or say why a path stays outside. (4) Late-note timing: a result lists the rows its agents saw. A row written after a stage's last read is owed by the next stage or fix round launched after it, and turns red (and refuses that stage's end) only when a round launched after the row was written returns without listing it; the last stage does not close while a row is owed. Prove it on scratch repositories and the stub runtime as N1, N2 and N3 did: the dry run of the whole graph now passes through real lanes of a scratch repository with a bare remote, a planted stage that edits a check file blocks at run.stage-end and the run carries on after the fix round, a killed session carries on from disk mid-lane, advance run twice changes nothing, and a late row written between the last read and the collection is carried and then taken, not red. Create no worktree, branch or push in this repository.` },
  { id: 'N5', model: 'opus', task: `Your unit: N5, intake, the stop page and the restart job (BUILD.md section 4, wave 4, row N5; DESIGN.md section 1 in full: the marks of 1.5, the stop page's parts in 1.3, the default stops and the no-stops mode; the owner's words in BRIEF 5.11 on the harness as the product: "create the theme, stop, create act one, stop, finish the game", plus a mode with no stops). Paths: harness/intake/**, harness/stop/**, harness/cmd/{go,direction,stop,restart}.ts and their tests beside them. Intake turns an owner's message into ledger rows with a mark, a binding and a holder, and never turns an example into a kept rule (the owner's correction, 5.13: "it doesn't have to be a test-enforced rule"; 5.14: "The rules are guidelines, they're not 100%"): the model call sits behind an interface with a stub, and no real model call runs in a test. The wave 3a record leaves you one item: binding a row to the stages whose briefs carry it, so a brief prints only its own rows; another builder owns harness/brief/generate.ts this wave, so write that change as a small patch the integrator applies and name it in your lines. The stop page is one self-contained HTML file built from a run folder, read by eye by someone with little time: few words, pictures and numbers first, spoilers folded shut, the marks page first when asked, both themes. The restart job is proved in a test with a headless stand-in and is NOT installed on this machine: installing it needs the owner's yes.` },
  { id: 'X2', model: 'opus', task: `Your unit: X2, proof tools for the refactors (BUILD.md section 4, wave 2, row X2). Paths: packages/sim/src/behaviour-digest.ts, packages/sim/bin/digest.ts, loops/picture-diff.ts, packages/protocol/src/runlog/convert-frames.ts and their tests beside them. All four are new files; change no existing source file beyond an export line you list for the integrator. The behaviour digest (legal actions offered, action taken, health, result, over the trace gate's seeds) must stay the same when a field of state is moved and change when a rule changes: prove both with plants in a test. The picture diff is clean on two builds of one tree and flags a planted two-pixel shift. Converted frames load in the current save schema; note that the schema moves from 11 to 12 when the retune joins, so read the version from core and hard-code none.` },
  { id: 'E1', model: 'opus', task: `Your unit: E1, one worker lock (BUILD.md section 3, E1). Paths: packages/lock/** (new) and the two pool files the unit names (packages/sim/src/pool.ts and the lab's pool.ts), changed as little as the lock needs because the retune branch also touches packages/sim. A counting lock for the whole machine so that loops, sims and lab passes started by different sessions share the fast cores and never stack: a holder that dies frees its slots, and nothing waits forever. Its check samples running workers, so say what the machine's load was when you measured; another run is using sims now, so your test processes ask for few slots and prove the cap by lowering it in the test, not by filling eight cores.` },
]

phase('Build')
const built = await Promise.all(UNITS.map((u) => unit(() => step(`wave3b:${u.id}`, `${HEAD}

${u.task}

Finish by running your unit's check as BUILD.md words it and reporting each line of it as passed, failed or not run with the reason.`, { phase: 'Build', model: u.model, schema: R }))))

phase('Integrate')
const done = UNITS.map((u, i) => ({ id: u.id, r: built[i] })).filter((x) => x.r)
const integ = await unit(() => step('wave3b:integrate', `${HEAD.replace('three other builders are working in this same worktree right now, each on its own paths. Write only the paths your unit lists', 'you are the integrator for this part of wave 3 (BUILD.md section 0); the builders have finished. You may write any path the integration needs')}

Your task: integrate what the builders left uncommitted in ${T}. The rule above against committing does not apply to you: you commit, one commit per unit, adding paths by name, and push the branch (git push origin yard-trunk). You may edit yard/package.json, the workspace file and the loops' step lists, and run pnpm install. You may run pnpm game at 4 workers.

The builders' reports:
${done.map((x) => `- ${x.id}: ${cut(x.r.summary, 900)} Built: ${cut(x.r.built, 900)} Lines asked for: ${cut(x.r.lines_for_integrator, 900)} Not run: ${cut(x.r.not_run, 500)} Departures: ${cut(x.r.departures, 500)} Open: ${cut(x.r.open, 500)}`).join('\n')}
${done.length < UNITS.length ? 'Units with no result (stopped): ' + UNITS.filter((u, i) => !built[i]).map((u) => u.id).join(', ') + '. Leave their files uncommitted and untouched, and list them.' : ''}

1. Read git status and sort every changed path to its unit; a path no unit owns is a finding. Add the script lines and loop steps asked for; pnpm install.
2. For each unit, rerun its check yourself as BUILD.md words it, and plant one fault of your own choosing per unit that its check must catch (then remove the plant): a check that stays green on your plant is a defect to fix or report. Fix small defects at their cause with a regression test; report large ones.
3. pnpm game green at the merged head (4 workers); Run the two harness steps of pnpm game:soak directly (the stage tests and the dry run) and not the gameplay soak. The graphics loop is not yours to run (gfx:input is red on the trunk on three known client faults another run is fixing). N6 is a new unit: check that its row is in BUILD.md and that DESIGN.md 2.3 says what the code does. yard ledger check exits 0 and prints its pending count. Write the result to ${T}/yard/notes/harness-wave-3b.md: per unit, what exists, what its check proved, what is open; then which ledger rows that were pending on these units are now bound (yard ledger check prints the pending count; a row pending on a unit that has landed is bound or its reason given).
4. Commit per unit and push.`, { phase: 'Integrate', model: 'opus', schema: S({ commits: ARR, checks: ARR, plants: ARR, defects: ARR, loops: STR, open: ARR, summary: STR }) }))

return finish({ built: Object.fromEntries(UNITS.map((u, i) => [u.id, built[i]])), integ })
