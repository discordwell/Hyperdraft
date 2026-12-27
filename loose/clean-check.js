const meta = {
  name: 'clean-tests',
  description: 'Thinning out the tests of the card games: one cleaner an area, then another who plants faults and reads what was deleted',
  phases: [{ title: 'Clean' }, { title: 'Read' }],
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
    ? agent(prompt, { model: 'opus', effort: 'xhigh', ...opts, label })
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

const T = { type: 'string' }
const S = (p) => ({ type: 'object', properties: p, required: Object.keys(p) })
const CLEANED = S({ landed_shas: { type: 'array', items: T }, before_sha: T, table: T, list_is_in: T, kept_for: T, doubts: T })
const READ = S({ landed_shas: { type: 'array', items: T }, faults: T, came_back: T, table: T, later: T, doubts: T })
const C = '$LEAD'
const got = await pipeline(args.areas,
  (a) => step(`clean:${a.id}`, `You thin out the tests of HYPERDRAFT, twelve card games on one engine, played by one person. Your area is "${a.id}". The whole task is in ${C}/briefs/clean-tests.md, the rule in ${C}/reference/TESTS.md: read both first and follow them; do steps 1 to 7.
${a.note ?? ''}
"landed_shas": full shas on cards/main. "before_sha": the commit of cards/main you began from. "table": files, tests, lines and seconds of one core, before and after, Python and page. "kept_for": how many bugs, rulings and promises the list holds. No answer before your work is landed.`, { schema: CLEANED, phase: 'Clean', effort: a.effort ?? 'xhigh' }),
  (r, a) => step(`read:${a.id}`, `Somebody else has thinned out the tests of the area "${a.id}" of HYPERDRAFT (twelve card games on one engine, played by one person). You did not do it, and you are the proof: the section "For the second one, who did not clean" in ${C}/briefs/clean-tests.md is your task, the rule is ${C}/reference/TESTS.md; read both whole first.
What they say of their work: ${JSON.stringify(r)}
${a.note ?? ''}
"faults": the twenty you planted, one short line each: the fault, and red or green at first. "came_back": what you brought back and why. "table": before and after, as you measured it yourself. "later": what nobody asked for, one line each.`, { schema: READ, phase: 'Read', effort: 'high' }).then((read) => ({ id: a.id, cleaned: r, read })))
return finish({ got: got.filter(Boolean) })
