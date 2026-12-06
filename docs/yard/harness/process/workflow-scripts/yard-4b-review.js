export const meta = {
  name: 'yard-subsystem-review',
  description: 'YARD phase 4a review: five area reviewers and one root-cause investigation over the new engine, content, bots and wiki, each finding checked by an independent refuter',
  phases: [
    { title: 'Review', detail: 'one reviewer per area, plus an investigation of the riskiest claim', model: 'opus' },
    { title: 'Check', detail: 'try to refute each finding by running code', model: 'opus' },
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
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const BIBLE = `${ROOT}/docs/yard/noir/bible`
const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders, proven first on a film noir detective game set in Harrow, 1931. The owner wants a game that works and is fun on the first try, will not have time to playtest it, and has two standing complaints about earlier work: cards were samey, and mechanics did not do what their text promised. The deterministic TypeScript core, the full card and relic set, all of Act 1, search bots and a generated wiki exist in ${ROOT}/yard (read yard/README.md, then the parts of yard/DESIGN.md you need). The design is in ${BIBLE}: 01-mechanics.md (numbered rules, numbers, forks), 02-story.md, 03-build-and-evals.md, 04-cards-and-relics.md. At the start of this run: typecheck clean, 2,150 tests passing, wiki checks green.

Shared tree. Three other runs are editing ${ROOT}/yard at the same time: a balance run (core rules, sim, content numbers), a model-player run (protocol, a players package, the wiki), a client run (packages/client) and a read-only review. So:
- Edit only the paths your task names as yours. If you must change a file outside them, make the smallest change, and say so in your result.
- Commit only your own paths: \`git add -- <paths>\` then \`git commit -m "..." -- <paths>\`. If git reports index.lock, wait a few seconds and retry. Never run git stash, reset, checkout of files, clean, rebase or push.
- A test outside your paths may fail because another run is mid-change, and a module-resolution error may mean another run is installing packages. Rerun after a minute. Report a failure in someone else's path; do not fix it unless it is a one-line cause in your own change.
- Simulations: pass \`--workers 6\`, never more. The machine has 16 cores and is shared. Timing-sensitive tests can flake under load; rerun before believing a timeout.
- Keep progress in the notes file your task names (append as you go; if it exists, continue from it).
- Every real bug you fix gets a regression test. Mark anything the owner specified with a dated comment where the code encodes it (docs/yard/BRIEF.md lists the owner's asks).`

const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }, BOOL = { type: 'boolean' }, NUM = { type: 'number' }
const FIND = S({ findings: { type: 'array', items: S({ title: STR, file: STR, line: NUM, what: STR, failure: STR, severity: STR }) }, looked_at: ARR, fine: ARR })
const BASE = `${HEAD}

You are reviewing, not changing: write no file in the repository except scratch files under ${ROOT}/yard/review-4a/ (new; use a subfolder named for your area). The subsystem under review is everything in ${ROOT}/yard, which landed in commits 88052a4f..b15abc08 (\`git log --oneline 88052a4f^..b15abc08 -- yard\`). Other runs are editing the tree while you read, so review the committed code: read files with \`git show b15abc08:<path>\` when a working file looks mid-edit.

Report only defects that matter: behaviour that differs from the numbered rules or from generated text, state that can go wrong (lost cards, stuck states, nondeterminism, hidden information leaking to a bot or the screen), a test that cannot fail, a measurement that measures something else. Each finding names the file and line, a concrete input that goes wrong, and what happens. No style notes. Prove a finding by running something where you can (a short script against the packages, a seed, a test); say which findings are proven and which are read from the code. Also list what you looked at and found sound, so coverage is known.`
const AREAS = [
  { key: 'engine', scope: `yard/packages/core/src/engine, core/src/ops, state.ts, step and the interpreter: turn order (rules 13, 21, 51, 53), triggers and their order, damage and statuses, pending choices, zones (no card lost or duplicated), keyed rolls, cloning.` },
  { key: 'run-layer', scope: `yard/packages/core/src/run and the mechanics package: days, leads and the cap, souring, rewards and pity, the Fence, Study, Rest, difficulty rules 130-137, the case track (place, spend, steps, Hunch, the Floor, optional steps, Rewrites, rival meters) and drinking.` },
  { key: 'content', scope: `yard/packages/content-noir: do the cards, relics, enemies and cases do what their generated text and part 4's tables say; custom operations and their text; flags that are set but never read or read but never set; cases a legal deck cannot close; lints that pass vacuously.` },
  { key: 'bots', scope: `yard/packages/sim: the T2 search (transposition key, beam, chance nodes, leaf spend scoring), the public model and samples (does anything the player cannot see reach a decision), the run policy, the worker pool and its determinism, the metrics (is each number what its label says), the A/B statistics (pairing, the interval, the early stop).` },
  { key: 'text-wiki-protocol', scope: `yard/packages/core/src/text, observe.ts and forecast.ts, yard/packages/protocol and yard/packages/wiki: can text and behaviour disagree anywhere despite the one-source design; is the shown intent and Incoming the hit as it lands; does the wiki's odds check test what the page says; narration that misstates an event; anything the screen shows that a player should not see.` },
]

const result = await unit(async () => {
  phase('Review')
  const reviewers = AREAS.map((a) => () => unit(() => step(`review:${a.key}`, `${BASE}

Your area: ${a.scope}`, { phase: 'Review', model: 'opus', schema: FIND }).then((r) => ({ area: a.key, ...r }))))
  const investigator = () => unit(() => step('review:root-cause', `${BASE}

You are not doing a checklist pass. Investigate one claim to the bottom: "every balance number from the bots is trustworthy." It rests on three things: bots decide only from what a player can see; the same seed gives the same game whatever else changed (keyed rolls), so paired comparisons are valid; and the harness counts wins, deaths and HP correctly. Try to break each. Build twin states that differ only in hidden parts and look for any decision that differs. Change one card's numbers and check that no unrelated roll in the run moves. Recount a handful of runs by hand from their action logs against the harness's table. Follow whatever you find to the first place it goes wrong.`, { phase: 'Review', model: 'opus', schema: FIND }).then((r) => ({ area: 'root-cause', ...r })))
  const reviews = (await parallel([...reviewers, investigator])).filter(Boolean)
  const all = reviews.flatMap((r) => r.findings.map((f) => ({ ...f, area: r.area })))
  log(`${all.length} findings from ${reviews.length} reviewers`)

  phase('Check')
  const checked = (await parallel(all.map((f, i) => () => unit(() => step(`check:${f.area}:${i}`, `${HEAD}

You change nothing in the repository; scratch files go under ${ROOT}/yard/review-4a/check-${i}/. A reviewer of the committed code at b15abc08 in ${ROOT}/yard reported this defect. Try to refute it by running code: write the smallest script or test that would show the failure, run it against the current tree, and report what happened. If the tree has changed so that it no longer applies, say so. Default to "not confirmed" if you cannot make it fail.

Area: ${f.area}
Title: ${f.title}
Where: ${f.file}:${f.line}
What: ${f.what}
Failure: ${f.failure}
Severity given: ${f.severity}`, { phase: 'Check', model: 'opus', schema: S({ confirmed: BOOL, evidence: STR, repro: STR, severity: STR, still_applies: BOOL }) }).then((v) => ({ ...f, verdict: v })))))).filter(Boolean)

  return { reviews: reviews.map((r) => ({ area: r.area, looked_at: r.looked_at, fine: r.fine, count: r.findings.length })), confirmed: checked.filter((c) => c.verdict.confirmed), rejected: checked.filter((c) => !c.verdict.confirmed).map((c) => ({ title: c.title, area: c.area, why: c.verdict.evidence })) }
})
return finish({ result })
