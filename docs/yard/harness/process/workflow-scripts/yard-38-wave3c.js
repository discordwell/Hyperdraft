export const meta = {
  name: 'yard-harness-wave-3c',
  description: 'YARD harness, two units that need no gameplay code: the bench that scales loop budgets for outside load with the reaper, the disk plan and jobs (N4a), and reading human runs against the search (Q5), built side by side on the trunk branch, then integrated, rechecked with planted faults and committed',
  phases: [
    { title: 'Build', detail: 'two units on disjoint paths' },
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


// ---- yard-38: harness wave 3c on yard-trunk: N4a (bench, reaper, disk plan, jobs), Q5 (human runs), then the integrator
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-trunk`
const D = `${T}/docs/yard/harness`
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders (first game: Four Dollars, film noir). The owner asked for the harness itself: tools, checks and stage scripts with which a session, given a theme in a sentence, builds a complete, good game with no help. The design is decided: ${D}/DESIGN.md. The build plan is ${D}/BUILD.md: read its section 0 (how a unit reads; its rules bind you) and your own unit in section 3 in full, then the DESIGN.md sections your unit cites. The owner's words are in ${T}/docs/yard/BRIEF.md (5.10 to 5.15 the newest).

Where: the git worktree ${T} (branch yard-trunk; run commands from its yard/ folder; pnpm is installed). It holds the client, three acts, the strategy lab (packages/discover) and the wiki. The gameplay retune (branch yard-core2: new Act 1 cards, enemy changes, named tunings) is NOT in it yet and joins later, so do not build on Act 1 card numbers and keep changes to files that branch also changes (packages/core, packages/content-noir, packages/sim, packages/players) as small as your unit allows. Already on the trunk from earlier units (read yard/notes/harness-wave-1a.md, harness-wave-2a.md, harness-wave-3a.md and harness-wave-3b.md first): the yard command and the check record (harness/bin/yard.ts, harness/cmd, harness/checks/{types,registry}.ts, harness/run/verdict.ts; yard check, yard ledger check, yard marks, yard status), the ledger as data (harness/ledger/rows.json; harness/targets.ts), the reference game's figures (harness/reference/*.json), the anchor game (packages/content-anchor), frame facts (loops/facts.ts), the strategy lab (packages/discover), the runner on stubs (harness/graph.ts, harness/run/{state,journal,decisions,bill}.ts, harness/cmd/advance.ts: yard advance), the standing screen checks (harness/checks/screen, loops/resize.ts), the art check (tools/art/check), lanes and stage end (harness/run/{lanes,stage,guard,push,pin}.ts, harness/cmd/stage.ts, tests on scratch repositories in harness/test/stage) and the nine stage shapes with generated briefs and late notes (harness/shapes, harness/brief, harness/head.md, yard brief, yard note), yard advance running every stage in its lane, intake with the stop page and the restart job (harness/intake, harness/stop), the behaviour digest and the picture diff (pnpm sim:digest, pnpm gfx:pictures) and one worker lock for the machine (packages/lock: withSlots, both pools).

Rules: one other builder is working in this same worktree right now, on its own paths. Write only the paths your unit lists (plus a notes file yard/notes/harness-<unit>.notes.md, appended as you go and continued from if it exists). Do not edit yard/package.json, pnpm-lock.yaml, pnpm-workspace.yaml, tsconfig.test.json or a loop's step list: list the lines you need in your result and the integrator adds them. Do not commit and run no git command that writes; never git stash, reset, clean or rebase. Run your own tests directly (vitest on your files, node on your bins), not the whole of pnpm game: other builders' half-written files may break it, and that is the integrator's job. A tuning run is measuring on this machine: never use more than 2 workers for a sim or a lab pass, and say what you did not run for that reason. Never touch ${W}/yard-core2. The repository is public: no hostnames, addresses, keys or account names in anything you write. A real bug found on the way gets a regression test. Write plainly. Close every browser and server you start. If ${T}/yard/notes/owner-late-notes.md exists, read it before you start and before you finish; it outranks this brief.`

const R = S({ built: ARR, check: STR, lines_for_integrator: ARR, not_run: ARR, departures: ARR, open: ARR, summary: STR })

const UNITS = [
  { id: 'N4a', model: 'opus', task: `Your unit: N4a, the half of N4 that needs no play server (BUILD.md section 4, wave 3, row N4; DESIGN.md 2.5 to 2.8 on budgets, jobs, the disk plan and what a stage may leave running). Paths: harness/run/{disk,reap,bench}.ts, harness/cmd/{job,reap,bench}.ts, tools/guard/**, their tests beside them or under harness/test/machine/**. Not yours this wave: tools/play-server/** and harness/cmd/play.ts (the play copy waits for the branch that puts the tuning choice in the browser). What three waves' records ask of you, in order of need: (1) The bench. Every loop has a budget (loop.game is 90 s) and stage end fails a loop past it, but pnpm game measured 109 s at ordinary load and 174 s while another session's sims ran, so today every stage end would fail on time alone. The bench measures the machine's outside load with a fixed small workload, sets budgetScale for a loop run (at most 2, and only for outside load: a loop that got slower by its own tests must still fail), and prints what it measured; stage end's budget read (harness/run/lanes.ts and stage.ts, another unit's files) takes it through a line you list for the integrator. Separately measure where pnpm game's time goes at ordinary load, step by step, and report the three largest costs with a concrete proposal for each: do not rewrite other units' tests. (2) The reaper: yard reap leaves no process of a stage's tree, counts only what the stage started, never touches a process of another session or of the owner's running play copies, and records the process id of everything a stage end starts so a killed advance leaves nothing (N6's open item on the rebuild step). (3) The disk plan: this volume has about 12 GB free and a lane's full checkout carries 2.7 GB of tracked art, so the plan gives lanes sparse checkouts (art only where a stage needs it), prunes sim output and old builds by rule, refuses a new game or a lane on a volume made too small in a test, and has a command that removes this suite's leaked folders from the OS temp folder older than a stated age (thousands leak today; make the tests' own cleanup a finding with the suites named). (4) Jobs: a long measurement prints its bill, writes chunks and continues after a kill, under the worker lock. Prove on scratch folders and a small made-up volume limit; delete nothing outside the OS temp folder in a test, and in this repository delete nothing at all without listing it first in your result.` },
  { id: 'Q5', model: 'opus', task: `Your unit: Q5, human runs (BUILD.md section 4, wave 2, row Q5; DESIGN.md 4.5 on the owner's and other humans' runs as evidence; BRIEF 5.13: "record what players do"; "I finally beat a run. Can you see what I did?"; 5.11: the owner's winning deck was draw, Grit from discarding Spit on Your Hands, multi-hits and big Block, which the bots had not found). Paths: harness/cmd/owner-runs.ts, harness/checks/players/c0.check.ts and its plant under harness/plants/players/, packages/sim/src/runlog-{read,compare,report}.ts and their tests. Reuse pnpm sim:runlog, the play server's logs (tools/play-server writes them; a second folder, playtests/owner-runs, takes runs sent from the older build's send-run page as saves) and the turn record (pnpm play:session turns). The command reads every human run on disk and prints, count first: what the person drafted, upgraded and removed; what they played most and for what; how their line differs from the search's best and the reference player's on the same seeds; and whether their deck beats the search's best in the lab. Under ten human runs it prints "n = k, not a measurement" and moves no flag; a deck that beats the search's best reopens discovery and is saved as a regression case; a card used in a way strategy.json lacks becomes a claim. No human run is on disk today, so prove it on logs made by a scripted player with a known deck and result, and make the empty case print one plain line. The retune branch adds a tuning name to a run log's setup (RunLogSetup.tuning) and the save schema moves from 11 to 12 when it joins: read both shapes, hard-code no schema number, and say which tuning each run was played on. At most 2 workers for any lab call.` },
]

phase('Build')
const built = await Promise.all(UNITS.map((u) => unit(() => step(`wave3c:${u.id}`, `${HEAD}

${u.task}

Finish by running your unit's check as BUILD.md words it and reporting each line of it as passed, failed or not run with the reason.`, { phase: 'Build', model: u.model, schema: R }))))

phase('Integrate')
const done = UNITS.map((u, i) => ({ id: u.id, r: built[i] })).filter((x) => x.r)
const integ = await unit(() => step('wave3c:integrate', `${HEAD.replace('one other builder is working in this same worktree right now, on its own paths. Write only the paths your unit lists', 'you are the integrator for this part of wave 3 (BUILD.md section 0); the builders have finished. You may write any path the integration needs')}

Your task: integrate what the builders left uncommitted in ${T}. The rule above against committing does not apply to you: you commit, one commit per unit, adding paths by name, and push the branch (git push origin yard-trunk). You may edit yard/package.json, the workspace file and the loops' step lists, and run pnpm install. You may run pnpm game at 4 workers.

The builders' reports:
${done.map((x) => `- ${x.id}: ${cut(x.r.summary, 900)} Built: ${cut(x.r.built, 900)} Lines asked for: ${cut(x.r.lines_for_integrator, 900)} Not run: ${cut(x.r.not_run, 500)} Departures: ${cut(x.r.departures, 500)} Open: ${cut(x.r.open, 500)}`).join('\n')}
${done.length < UNITS.length ? 'Units with no result (stopped): ' + UNITS.filter((u, i) => !built[i]).map((u) => u.id).join(', ') + '. Leave their files uncommitted and untouched, and list them.' : ''}

1. Read git status and sort every changed path to its unit; a path no unit owns is a finding. Add the script lines and loop steps asked for; pnpm install.
2. For each unit, rerun its check yourself as BUILD.md words it, and plant one fault of your own choosing per unit that its check must catch (then remove the plant): a check that stays green on your plant is a defect to fix or report. Fix small defects at their cause with a regression test; report large ones.
3. pnpm game green at the merged head (4 workers); Run the two harness steps of pnpm game:soak directly (the stage tests and the dry run) and not the gameplay soak. The graphics loop is not yours to run (gfx:input is red on the trunk on three known client faults another run is fixing). N4a is half of BUILD.md row N4: split the row in BUILD.md into N4a (done here) and N4b (the play copy), and wire the bench into the budget read of stage end with a test that a loop slowed by its own tests still fails. yard ledger check exits 0 and prints its pending count. Write the result to ${T}/yard/notes/harness-wave-3c.md: per unit, what exists, what its check proved, what is open; then which ledger rows that were pending on these units are now bound (yard ledger check prints the pending count; a row pending on a unit that has landed is bound or its reason given).
4. Commit per unit and push.`, { phase: 'Integrate', model: 'opus', schema: S({ commits: ARR, checks: ARR, plants: ARR, defects: ARR, loops: STR, open: ARR, summary: STR }) }))

return finish({ built: Object.fromEntries(UNITS.map((u, i) => [u.id, built[i]])), integ })
