export const meta = {
  name: 'yard-harness-wave-3d',
  description: 'YARD harness, two units on the trunk: the story checks as code with the first game\'s story as data (D2), and the gameplay loop brought back inside its time budget without weakening it (L1), built side by side, then integrated, rechecked with planted faults and committed',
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


// ---- yard-39: harness wave 3d on yard-trunk: D2 (story checks as code), L1 (the fast tier inside its budget), then the integrator
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-trunk`
const D = `${T}/docs/yard/harness`
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders (first game: Four Dollars, film noir). The owner asked for the harness itself: tools, checks and stage scripts with which a session, given a theme in a sentence, builds a complete, good game with no help. The design is decided: ${D}/DESIGN.md. The build plan is ${D}/BUILD.md: read its section 0 (how a unit reads; its rules bind you) and your own unit in section 3 in full, then the DESIGN.md sections your unit cites. The owner's words are in ${T}/docs/yard/BRIEF.md (5.10 to 5.15 the newest).

Where: the git worktree ${T} (branch yard-trunk; run commands from its yard/ folder; pnpm is installed). It holds the client, three acts, the strategy lab (packages/discover) and the wiki. The gameplay retune (branch yard-core2: new Act 1 cards, enemy changes, named tunings) is NOT in it yet and joins later, so do not build on Act 1 card numbers and keep changes to files that branch also changes (packages/core, packages/content-noir, packages/sim, packages/players) as small as your unit allows. Already on the trunk from earlier units (read yard/notes/harness-wave-1a.md, harness-wave-2a.md, harness-wave-3a.md, harness-wave-3b.md and harness-wave-3c.md first): the yard command and the check record (harness/bin/yard.ts, harness/cmd, harness/checks/{types,registry}.ts, harness/run/verdict.ts; yard check, yard ledger check, yard marks, yard status), the ledger as data (harness/ledger/rows.json; harness/targets.ts), the reference game's figures (harness/reference/*.json), the anchor game (packages/content-anchor), frame facts (loops/facts.ts), the strategy lab (packages/discover), the runner on stubs (harness/graph.ts, harness/run/{state,journal,decisions,bill}.ts, harness/cmd/advance.ts: yard advance), the standing screen checks (harness/checks/screen, loops/resize.ts), the art check (tools/art/check), lanes and stage end (harness/run/{lanes,stage,guard,push,pin}.ts, harness/cmd/stage.ts, tests on scratch repositories in harness/test/stage) and the nine stage shapes with generated briefs and late notes (harness/shapes, harness/brief, harness/head.md, yard brief, yard note), yard advance running every stage in its lane, intake with the stop page and the restart job (harness/intake, harness/stop), the behaviour digest and the picture diff (pnpm sim:digest, pnpm gfx:pictures) one worker lock for the machine (packages/lock: withSlots, both pools), jobs, the reaper, the disk plan and the bench that stage end reads (yard job, yard reap, yard bench) and human runs read back (yard owner-runs).

Rules: one other builder is working in this same worktree right now, on its own paths. Write only the paths your unit lists (plus a notes file yard/notes/harness-<unit>.notes.md, appended as you go and continued from if it exists). Do not edit yard/package.json, pnpm-lock.yaml, pnpm-workspace.yaml, tsconfig.test.json or a loop's step list: list the lines you need in your result and the integrator adds them. Do not commit and run no git command that writes; never git stash, reset, clean or rebase. Run your own tests directly (vitest on your files, node on your bins), not the whole of pnpm game: other builders' half-written files may break it, and that is the integrator's job. A tuning run is measuring on this machine: never use more than 2 workers for a sim or a lab pass, and say what you did not run for that reason. Never touch ${W}/yard-core2. The repository is public: no hostnames, addresses, keys or account names in anything you write. A real bug found on the way gets a regression test. Write plainly. Close every browser and server you start. If ${T}/yard/notes/owner-late-notes.md exists, read it before you start and before you finish; it outranks this brief.`

const R = S({ built: ARR, check: STR, lines_for_integrator: ARR, not_run: ARR, departures: ARR, open: ARR, summary: STR })

const UNITS = [
  { id: 'D2', model: 'opus', task: `Your unit: D2, story checks as code, and story.ts for Four Dollars (BUILD.md section 4, wave 2, row D2; DESIGN.md's story sections: the five gates for any story and the ten checks of method; ${T}/docs/yard/noir/story-v2/STORY.md, for-the-harness.md and BUILD.md; the owner's words in BRIEF 5.14: a written story with one villain and a recurring cast, any run's pieces must read as intended, cutscenes between acts, every monster its own skin, and "The rules are guidelines, they're not 100%", which he said of rarity and which must not be stretched over his flat instructions). Paths: packages/lint/src/story/**, harness/checks/story/**, harness/plants/story/**, games/four-dollars/bible/story.ts and tests beside them. E3, the unit that makes the rest of packages/lint, has not run: create the package with what the story checks need (package.json, tsconfig, src/index.ts exporting only story) and list the workspace and typecheck lines for the integrator; E3 will add its own folders beside yours. Write the story as data once (story.ts: the spine, the villain, the cast with who introduces whom, each case's people and what it may say, each picture with the one person it shows) from STORY.md, not from the game's current strings, and run the checks against both the data and the current content manifest. Each gate has a plant that fails it: a case that names a person the spine has not introduced, a painting with two names, a string that says "no effect". On the current manifest the likeness rule must name the woman the owner saw as three people (the art check's likeness list is in tools/art/check; reuse it, do not copy it). Which of the fifteen checks gate every game (the five) and which are this game's method (the ten, advisory unless a kept ledger row holds them) is decided in DESIGN.md: follow it and say where the code enforces the difference.` },
  { id: 'L1', model: 'opus', task: `Your unit: L1, a new unit the wave 3c record asked for (yard/notes/harness-wave-3c.md, its first open item, and yard/notes/harness-N4a.notes.md for the measurements): the gameplay loop inside its budget. The owner's rule (BRIEF 5.6): "just a gameplay loop and a graphics loop", each fast. loop.game's budget is 90 s; pnpm game measured 112 to 127 s at ordinary load with the bench reading no outside slowdown, so the cost is the loop's own tests, and now that stage end reads the bench every gameplay, words and harness stage would fail on time. Bring pnpm game to 75 s or less at ordinary load on 4 workers (measure with pnpm yard bench beside each timing and report both; if another session loads the machine, say so and report the bench's scale) without weakening what the loop proves. Paths: the vitest configs and projects, loops/game.ts and loops/soak.ts with loops/README.md (you own the step lists this wave; the other builder lists its lines for the integrator), and test files only to move a slow sweep from the fast tier to the soak tier or to stop needless isolation. The three proposals on record: run the fast tier without per-file isolation except for the files that need it (prove which do: a test that passes isolated and fails shared is a finding, fix the leak if it is small); move the 25 s lint sweep and any other sweep to the soak tier, keeping a fast sample of each in pnpm game so a broken lint still fails fast; cut repeated fight counts in unit tests where a property is already held by a soak. Rules: no assertion is deleted, every test moved to the soak is listed with its old and new place, the trace gate and the typechecks stay in pnpm game, and game:soak's own budget (6 minutes; the harness dry run alone is about 4) gets the same treatment with a split into steps if needed: report the soak's time by step. A retune branch will merge into these packages soon and changes many test files' contents but not their names: prefer config and step-list changes over edits inside test files, and list every test file you touched. The other builder's half-written files may break a typecheck while you measure: time the steps, and get the loop green at the end.` },
]

phase('Build')
const built = await Promise.all(UNITS.map((u) => unit(() => step(`wave3d:${u.id}`, `${HEAD}

${u.task}

Finish by running your unit's check as BUILD.md words it and reporting each line of it as passed, failed or not run with the reason.`, { phase: 'Build', model: u.model, schema: R }))))

phase('Integrate')
const done = UNITS.map((u, i) => ({ id: u.id, r: built[i] })).filter((x) => x.r)
const integ = await unit(() => step('wave3d:integrate', `${HEAD.replace('one other builder is working in this same worktree right now, on its own paths. Write only the paths your unit lists', 'you are the integrator for this part of wave 3 (BUILD.md section 0); the builders have finished. You may write any path the integration needs')}

Your task: integrate what the builders left uncommitted in ${T}. The rule above against committing does not apply to you: you commit, one commit per unit, adding paths by name, and push the branch (git push origin yard-trunk). You may edit yard/package.json, the workspace file and the loops' step lists, and run pnpm install. You may run pnpm game at 4 workers.

The builders' reports:
${done.map((x) => `- ${x.id}: ${cut(x.r.summary, 900)} Built: ${cut(x.r.built, 900)} Lines asked for: ${cut(x.r.lines_for_integrator, 900)} Not run: ${cut(x.r.not_run, 500)} Departures: ${cut(x.r.departures, 500)} Open: ${cut(x.r.open, 500)}`).join('\n')}
${done.length < UNITS.length ? 'Units with no result (stopped): ' + UNITS.filter((u, i) => !built[i]).map((u) => u.id).join(', ') + '. Leave their files uncommitted and untouched, and list them.' : ''}

1. Read git status and sort every changed path to its unit; a path no unit owns is a finding. Add the script lines and loop steps asked for; pnpm install.
2. For each unit, rerun its check yourself as BUILD.md words it, and plant one fault of your own choosing per unit that its check must catch (then remove the plant): a check that stays green on your plant is a defect to fix or report. Fix small defects at their cause with a regression test; report large ones.
3. pnpm game green at the merged head (4 workers); Run the two harness steps of pnpm game:soak directly (the stage tests and the dry run) and not the gameplay soak. The graphics loop is not yours to run (gfx:input is red on the trunk on three known client faults another run is fixing). L1 is a new unit: add its row to BUILD.md, check with your own timing (and a bench reading beside it) that pnpm game is inside 90 s at ordinary load, and check that nothing L1 moved to the soak left pnpm game unable to catch a planted broken lint. yard ledger check exits 0 and prints its pending count. Write the result to ${T}/yard/notes/harness-wave-3d.md: per unit, what exists, what its check proved, what is open; then which ledger rows that were pending on these units are now bound (yard ledger check prints the pending count; a row pending on a unit that has landed is bound or its reason given).
4. Commit per unit and push.`, { phase: 'Integrate', model: 'opus', schema: S({ commits: ARR, checks: ARR, plants: ARR, defects: ARR, loops: STR, open: ARR, summary: STR }) }))

return finish({ built: Object.fromEntries(UNITS.map((u, i) => [u.id, built[i]])), integ })
