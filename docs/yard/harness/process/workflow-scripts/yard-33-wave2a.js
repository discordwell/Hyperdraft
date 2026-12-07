export const meta = {
  name: 'yard-harness-wave-2a',
  description: 'YARD harness, the second-wave units that do not wait for the gameplay retune: the runner on stubs with every failure path (N1), the standing screen checks on frame facts (S2) and the art check (M1), built side by side on the trunk branch, then integrated, rechecked with planted faults and committed',
  phases: [
    { title: 'Build', detail: 'three units on disjoint paths' },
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


// ---- yard-33: harness wave 2a on yard-trunk: N1, S2, M1, then the integrator
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-trunk`
const D = `${T}/docs/yard/harness`
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders (first game: Four Dollars, film noir). The owner asked for the harness itself: tools, checks and stage scripts with which a session, given a theme in a sentence, builds a complete, good game with no help. The design is decided: ${D}/DESIGN.md. The build plan is ${D}/BUILD.md: read its section 0 (how a unit reads; its rules bind you) and your own unit in section 3 in full, then the DESIGN.md sections your unit cites. The owner's words are in ${T}/docs/yard/BRIEF.md (5.10 to 5.15 the newest).

Where: the git worktree ${T} (branch yard-trunk; run commands from its yard/ folder; pnpm is installed). It holds the client, three acts, the strategy lab (packages/discover) and the wiki. The gameplay retune (branch yard-core2: new Act 1 cards, enemy changes, named tunings) is NOT in it yet and joins later, so do not build on Act 1 card numbers and keep changes to files that branch also changes (packages/core, packages/content-noir, packages/sim, packages/players) as small as your unit allows. Already on the trunk from earlier units (read yard/notes/harness-wave-1a.md first): the yard command and the check record (harness/bin/yard.ts, harness/cmd, harness/checks/{types,registry}.ts, harness/run/verdict.ts; yard check, yard ledger check, yard marks, yard status), the ledger as data (harness/ledger/rows.json, 197 rows; harness/targets.ts), the reference game's figures (harness/reference/*.json), the anchor game (packages/content-anchor: the build the owner called well-tuned, playable on the trunk's engine), frame facts (loops/facts.ts: every recorded frame's facts at five sizes), and the strategy lab (packages/discover).

Rules: two other builders are working in this same worktree right now, each on its own paths. Write only the paths your unit lists (plus a notes file yard/notes/harness-<unit>.notes.md, appended as you go and continued from if it exists). Do not edit yard/package.json, pnpm-lock.yaml, pnpm-workspace.yaml, tsconfig.test.json or a loop's step list: list the lines you need in your result and the integrator adds them. Do not commit and run no git command that writes; never git stash, reset, clean or rebase. Run your own tests directly (vitest on your files, node on your bins), not the whole of pnpm game: other builders' half-written files may break it, and that is the integrator's job. A tuning run is measuring on this machine: never use more than 2 workers for a sim or a lab pass, and say what you did not run for that reason. Never touch ${W}/yard-core2. The repository is public: no hostnames, addresses, keys or account names in anything you write. A real bug found on the way gets a regression test. Write plainly. Close every browser and server you start. If ${T}/yard/notes/owner-late-notes.md exists, read it before you start and before you finish; it outranks this brief.`

const R = S({ built: ARR, check: STR, lines_for_integrator: ARR, not_run: ARR, departures: ARR, open: ARR, summary: STR })

const UNITS = [
  { id: 'N1', model: 'opus', task: `Your unit: N1, the runner on stubs (BUILD.md section 4, wave 2, row N1; DESIGN.md section 2 in full: the stage graph, state on disk, 2.5 ceilings and the progress rule, 2.6 the verdict table, 2.7 steps back, 2.8 the degraded mode, the grade and what halts a run). This is the command the owner's "fully autonomous building" rests on: pnpm yard advance reads the run folder, says what runs next or runs it, and can be killed and restarted at any point. harness/cmd/ledger.ts already has a tolerant reader for harness/graph.ts: export stages and edges in a form it reads (yard/notes/harness-H1.notes.md says which), so yard ledger check reads L13's two edges. Prove every failure path on stubs as the unit's check lists them; no real agent and no model call runs in your tests.` },
  { id: 'S2', model: 'opus', task: `Your unit: S2, the standing screen checks (BUILD.md section 4, wave 2, row S2; DESIGN.md section 7). They read S1's frame facts (loops/facts.ts, packages/client/src/shared/facts.ts, yard/notes/harness-S1.notes.md; its open list names two things the live checks miss: a waiting figure's tooltip box partly off the left edge at small sizes on 99 pages, and Study's upgrade buttons below the window inside a scroller on 17 pages: decide each as a fault or as allowed, with the reason, and make the check say so). The owner's own finds are the fixtures: a clipped move-on button, a card tray that covered the hand, resizing that "just kind of awkwardly pops in", a disabled control with no visible cause. Register the checks through the registry H1 built (harness/checks/registry.ts: a check with no plant is refused). Use YARD_GFX_PORT=4873 and YARD_ART_OUT=${ART} for anything that serves the client. No model call inside a loop's budget: a reader's verdicts are cached by frame hash; build the cache and the reader interface, and prove them with a scripted reader.` },
  { id: 'M1', model: 'opus', task: `Your unit: M1, art check (BUILD.md section 4, wave 2, row M1; DESIGN.md's art section). The owner's corrections it must hold: "all of your designs are primarily orange/black" (two palettes were discarded for it; the kept style is skin B in ${MAIN}/art-runs/yard-noir, read only, with the discarded runs beside it), "Every new monster needs a new skin" (no enemy shows another's picture; a drawn stand-in fails coverage), and one woman's face used for three people. Generate no image and call no image model: the check reads pictures that exist. Register through the registry H1 built (a check with no plant is refused).` },
]

phase('Build')
const built = await Promise.all(UNITS.map((u) => unit(() => step(`wave2:${u.id}`, `${HEAD}

${u.task}

Finish by running your unit's check as BUILD.md words it and reporting each line of it as passed, failed or not run with the reason.`, { phase: 'Build', model: u.model, schema: R }))))

phase('Integrate')
const done = UNITS.map((u, i) => ({ id: u.id, r: built[i] })).filter((x) => x.r)
const integ = await unit(() => step('wave2:integrate-a', `${HEAD.replace('two other builders are working in this same worktree right now, each on its own paths. Write only the paths your unit lists', 'you are the integrator for this part of wave 2 (BUILD.md section 0); the builders have finished. You may write any path the integration needs')}

Your task: integrate what the builders left uncommitted in ${T}. The rule above against committing does not apply to you: you commit, one commit per unit, adding paths by name, and push the branch (git push origin yard-trunk). You may edit yard/package.json, the workspace file and the loops' step lists, and run pnpm install. You may run pnpm game at 4 workers.

The builders' reports:
${done.map((x) => `- ${x.id}: ${cut(x.r.summary, 900)} Built: ${cut(x.r.built, 900)} Lines asked for: ${cut(x.r.lines_for_integrator, 900)} Not run: ${cut(x.r.not_run, 500)} Departures: ${cut(x.r.departures, 500)} Open: ${cut(x.r.open, 500)}`).join('\n')}
${done.length < UNITS.length ? 'Units with no result (stopped): ' + UNITS.filter((u, i) => !built[i]).map((u) => u.id).join(', ') + '. Leave their files uncommitted and untouched, and list them.' : ''}

1. Read git status and sort every changed path to its unit; a path no unit owns is a finding. Add the script lines and loop steps asked for; pnpm install.
2. For each unit, rerun its check yourself as BUILD.md words it, and plant one fault of your own choosing per unit that its check must catch (then remove the plant): a check that stays green on your plant is a defect to fix or report. Fix small defects at their cause with a regression test; report large ones.
3. pnpm game green at the merged head (4 workers); pnpm gfx with YARD_GFX_PORT=4874 and YARD_ART_OUT=${ART} if S2 touched the graphics loop. yard ledger check exits 0 and prints its pending count. Write the result to ${T}/yard/notes/harness-wave-2a.md: per unit, what exists, what its check proved, what is open; then which ledger rows that were pending on these units are now bound (yard ledger check prints the pending count; a row pending on a unit that has landed is bound or its reason given).
4. Commit per unit and push.`, { phase: 'Integrate', model: 'opus', schema: S({ commits: ARR, checks: ARR, plants: ARR, defects: ARR, loops: STR, open: ARR, summary: STR }) }))

return finish({ built: Object.fromEntries(UNITS.map((u, i) => [u.id, built[i]])), integ })
