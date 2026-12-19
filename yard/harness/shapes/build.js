export const meta = {
  name: 'yard-build',
  description: 'YARD shape build: an architect (types and signatures only), units side by side, one integrator, an independent verifier who makes deliberate breaks, a fixer',
  whenToUse: 'Launched by the line `pnpm yard advance` prints; never by hand. Its args come from that line.',
  phases: [
    { title: 'Architect', detail: 'the contract between the units, and the split' },
    { title: 'Units', detail: 'one agent a unit; no two units share a path' },
    { title: 'Integrate', detail: 'one integrator joins the units and runs the whole-game check' },
    { title: 'Verify', detail: 'an independent verifier; deliberate breaks its tests must catch' },
    { title: 'Fix', detail: 'every finding fixed at its cause, each with a regression test' },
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
// ---- YARD shape common: the same in every shape (yard/harness/brief/common.js) ----
// A shape holds no game and no task text. `args` is the launch line's: { game, run, stage, round, part, role,
// briefs, worker, agents, done }. `agents` names who runs, by role: each entry is { role, name, brief, as?, model? }.
// An agent's prompt is two lines: read worker.md, then do its brief. Results pass between agents as paths: each
// brief names the reports it reads. Every agent returns RESULT, and the shape returns one object `advance` reads.
const A = args || {}
if (!A.stage || !A.briefs || !A.worker || !A.agents) throw new Error('a YARD shape needs the launch line\'s args: stage, briefs, worker and agents (pnpm yard advance prints them)')
const STR = { type: 'string' }
const STRS = { type: 'array', items: STR }
// An item left open says what else it waits on by two fields, never by its words: `ask`, the ids of filed asks only
// another lane or the harness can answer; `band`, the id of a band check whose own fault it is. Both empty: the lane's
// own. Both are required in `open`, so a fixer cannot leave them to be read from the words (harness/run/state.ts).
// `fault`: beside a band and asks to the harness, the band's faults the item covers, each by its code or its code and
// path; the stage waits on the harness only when every fault of the band is named (harness unit HX, HW-NH3).
// A referee marks each finding `of`: "gate" when it fails the gate's own words (several.js mends it in the round, a
// fixer then a second reader), "tuning" when it is data for a later stage, named in `stage` (a late note placed there at
// the stage's end), "owner" when it is a reading of an owner row he should see (the next stop page asks it): run/referee.ts.
// `worst`: higher is worse; its top value is a defect a player cannot go on past, which the runner reads as a gate at
// the look rounds' ceiling (harness/run/state.ts BLOCKS_PLAY, the same number).
const WORST = { type: 'number', minimum: 1, maximum: 4, description: '1 to 3, higher is worse; 4 only for a defect a player cannot go on past (a fight with no end, a blank page, a control that does nothing with no other way on)' }
const ITEM = { what: STR, worst: WORST, ask: STRS, band: STR, fault: STRS, of: { type: 'string', enum: ['gate', 'tuning', 'owner'] }, stage: STR }
const ITEMS = { type: 'array', items: { type: 'object', required: ['what', 'worst'], properties: ITEM } }
const OPEN = { type: 'array', items: { type: 'object', required: ['what', 'worst', 'ask', 'band'], properties: ITEM } }
const RESULT = {
  type: 'object',
  required: ['report', 'late_notes', 'found', 'open', 'left'],
  properties: {
    report: STR,
    late_notes: { type: 'array', items: { type: 'object', required: ['id', 'status', 'how'], properties: { id: STR, status: { type: 'string', enum: ['taken', 'not mine'] }, how: STR } } },
    found: ITEMS,
    open: OPEN,
    left: STRS,
    units: { type: 'array', items: { type: 'object', required: ['name', 'paths'], properties: { name: STR, paths: STRS } } },
    tests: STRS,
    claims: STRS,
    asks: STRS,
    probes_that_failed: STRS,
    redo: { type: 'object', properties: { keys: STRS, batch: { type: 'number' }, drawn: STRS, missing: STRS } },
    step_back: { type: 'object', required: ['to', 'why'], properties: { to: STR, why: STR } },
    halt: { type: 'object', required: ['reason', 'message'], properties: { reason: STR, message: STR } },
    decisions: { type: 'array', items: { type: 'object', required: ['kind', 'what', 'alternative', 'evidence', 'overrule'], properties: { kind: STR, what: STR, alternative: STR, evidence: STR, overrule: STR } } },
    model_runs: { type: 'number' },
    // Each tracked source file the seat shrank by more than half (tests moved to another file, a rewrite), with why: the
    // round's checkpoint states it, so the stage's end does not refuse it (ask T7-shrink-early).
    shrinks: { type: 'array', items: { type: 'object', required: ['path', 'why'], properties: { path: STR, why: STR } } },
  },
}
const GOT = [] // { agent, value } for every agent that returned, in the order they returned

const cast = (role) => (A.agents[role] || []).map((a) => ({ ...a, role }))
const label = (a) => `${A.stage}.r${A.round}.p${A.part}:${a.role}:${a.name}`
const prompt = (a) => `Read ${A.worker}/worker.md before anything else.\nThen read and do the brief at ${A.briefs}/${a.brief}.md${a.as ? `, as ${a.as}` : ''}.`
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').replace(/(^|-)(try|attempt|retry)(\d+)$/, '$1$2-$3') || 'x'

// At most `A.atOnce` of this run's agents work at a time, when the launch line names a number (YARD_AT_ONCE, on a
// machine whose model pool other work shares). Without one the runtime's own bound stands. The prefix's probes are
// outside the count: each is one word.
const AT_ONCE = A.atOnce > 0 ? A.atOnce : Infinity
let busy = 0
const waiting = []
async function slot(run) {
  while (busy >= AT_ONCE) await new Promise((go) => waiting.push(go))
  busy++
  try { return await run() } finally {
    busy--
    const go = waiting.shift()
    if (go) go()
  }
}

async function call(a, title) {
  const opts = { schema: RESULT, phase: title }
  if (a.model) opts.model = a.model
  if (a.effort) opts.effort = a.effort
  const value = await slot(() => step(label(a), prompt(a), opts))
  GOT.push({ agent: a, value })
  return value
}

// One role's agents side by side. A stop in any of them ends the shape after this role: the stage is revived from
// its transcripts, and the rerun's DONE map returns every agent that finished, so none of them runs twice.
async function side(agents, title) {
  if (!agents.length) return []
  phase(title)
  return parallel(agents.map((a) => () => call(a, title)))
}

/** Whether a fixer runs: something its finders found, or no finder in this round (a fix round's own fixer). */
const wanted = (finders, got) => !finders.length || got.some((v) => v && v.found && v.found.length > 0)
const foundIn = (got) => got.filter(Boolean).flatMap((v) => v.found || [])
const openOf = (got) => got.filter(Boolean).flatMap((v) => v.open || [])
const byWorst = (items) => [...items].sort((a, b) => b.worst - a.worst)

/** The shape's result: what `advance` reads (open, redo, stepBack, halt, decisions, modelRuns), the late-note rows
 * each agent listed, every agent's own result, and `stopped` (from finish). */
function result(extra) {
  const notes = {}
  for (const { agent, value } of GOT) {
    for (const n of value.late_notes || []) {
      const row = notes[n.id] || { id: n.id, status: 'not mine', by: [] }
      if (n.status === 'taken') row.status = 'taken'
      row.by.push(`${agent.name}: ${n.status}${n.how ? ` (${n.how})` : ''}`)
      notes[n.id] = row
    }
  }
  const all = (key) => GOT.flatMap(({ value }) => value[key] || [])
  const first = (key) => { const hit = GOT.find(({ value }) => value[key]); return hit ? hit.value[key] : undefined }
  const back = first('step_back')
  return finish({
    shape: SHAPE,
    game: A.game,
    stage: A.stage,
    round: A.round,
    part: A.part,
    role: A.role,
    // Each seat's model, as the launch line gave it: "session" when it ran on the session's (L139, T6-strongest).
    agents: GOT.map(({ agent, value }) => ({ role: agent.role, name: agent.name, model: agent.model || 'session', ...value })),
    late_notes: Object.values(notes),
    open: [],
    tests: all('tests'),
    left: all('left'),
    claims: all('claims'),
    asks: all('asks'),
    probes_that_failed: all('probes_that_failed'),
    decisions: all('decisions'),
    shrinks: all('shrinks'),
    modelRuns: GOT.reduce((n, { value }) => n + (value.model_runs || 0), 0),
    stepBack: back ? { to: back.to, why: back.why } : undefined,
    halt: first('halt'),
    ...(extra || {}),
  })
}
// ---- end of YARD shape common
const SHAPE = 'build'

const [plan] = await side(cast('architect'), 'Architect')
if (STOPPED.length) return result()

// The units are the architect's split, one agent a unit on the one unit brief. A round with no architect (a fix
// round) runs the units its cast names.
const template = cast('unit')[0] || { role: 'unit', brief: 'unit' }
const split = plan && plan.units && plan.units.length ? plan.units : null
const units = split
  ? split.map((u, i) => { const name = `unit-${i + 1}-${slug(u.name)}`; return { ...template, name, as: `${name}, the unit "${u.name}" of the architect's plan` } })
  : plan ? [] : cast('unit')
await side(units, 'Units')
if (STOPPED.length) return result()

await side(cast('integrator'), 'Integrate')
if (STOPPED.length) return result()

const checked = await side(cast('verifier'), 'Verify')
if (STOPPED.length) return result()
if (wanted(cast('verifier'), checked)) await side(cast('fixer'), 'Fix')
return result()
