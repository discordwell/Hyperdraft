const meta = {
  name: 'even-by-design',
  description: 'Kindling, Cats, Pokemon: the served decks even under today\'s Hard, by matches that each test many changes at once',
  phases: [{ title: 'Measure and mend' }],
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
const T = { type: 'string' }, N = { type: 'number' }
const S = (p) => ({ type: 'object', properties: p, required: Object.keys(p) })
const PAIR = S({ pairing: T, share_of_first: N, matches: N })
const DONE_IT = S({ hard_measured_with: T, before: { type: 'array', items: PAIR }, after: { type: 'array', items: PAIR }, changed: T, why_it_was_uneven: T, first_match_for_a_newcomer: T, landed_sha: T, tests: T, left: T })
const C = '$LEAD'
const one = (g) => step(`even:${g.id}`, `You are a builder in HYPERDRAFT, ten card games on one engine. See whether the served decks of ${g.name} are even under today's Hard, and mend the pairings that are worse than 60 to 40, by the method in ${C}/briefs/even-by-design.md: read it first and follow it. Its step 0 for you: play the plain table of the served lists (100 a pairing or more, seats changed). If no pairing is worse than 60 to 40, say so and land nothing: that is a good result.

Your worktree is ~/wt/${g.tree} (merge origin/cards/main into it first; if it holds unfinished work of somebody else, say so in the diary and take a fresh one with ${C}/bin/worktree even-${g.id}). Your machine is ${g.w}: ${C}/bin/far -w ${g.w} …; another builder measures there too, four processes are yours. Diary: ${C}/reports/${g.diary}. The shared scripts are in ${C}/reports/even/: cloud.py plays the cloud, fit.py fits it, finance.py and perhaps yugioh.py are the patterns for one game; write yours beside them. Do not change the shared ones while another builder uses them: copy what you need into your lab and say in your answer what the shared one should learn. What the method can know and what not stands in ${C}/reports/finance-balance.notes.md from 23:22 on. ${g.note}

"share_of_first" is what the first deck of "pairing" wins of 100, Hard on both sides. "after" is the same list when you changed nothing. "landed_sha" is the full sha on cards/main, or "none".`, { schema: DONE_IT, phase: 'Measure and mend', effort: 'xhigh' })
// Each lane is one machine: its games one after another, so that the machines are not crowded. A stopped game does not stop the next.
const lane = async (games) => { const out = []; for (const g of games) { const r = await unit(() => one(g)); if (r) out.push({ game: g.id, ...r }) } return out }
const got = await parallel(args.lanes.map((games) => () => lane(games)))
return finish({ got: got.filter(Boolean).flat() })
