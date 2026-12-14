export const meta = {
  name: 'yard-hf-stale-answers-and-heads',
  description: 'YARD harness unit HF: what the HE check left open: reader answers that outlive a visual change or come from another game, a one-head gate that never compares its head, contrast and a veil on a play turn, staging frames; built, then independently checked with plants',
  phases: [
    { title: 'Build', detail: 'one builder in the worktree yard-hf' },
    { title: 'Check', detail: 'independent: planted pages and job results on the real paths, push' },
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


// ---- yard-68: HF, the HE check's open list, in the worktree yard-hf (branch yard-hf, cut from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-hf`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Its second game (id delve, on the client shell) is about to build its first browser slice, and the owner has asked that both games be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18, 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand; 5.9 and the quality bar: he will not playtest for defects, so what a check passes must really be right). The last harness unit (HE: yard/notes/harness-HE.md and its independent check yard/notes/harness-HE-check.md with he-check.notes.md and he-check-tools/: read them whole) added a gate on the one-head jobs, two facts checks and signed reader answers; its check proved on the real paths what a gate still passes wrongly. This unit closes that list, generally: the harness names no game.

Where: the git worktree ${T} (branch yard-hf; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-hf). Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes (the live run: read only), and never edit yard/games/delve, yard/runs/delve or yard/packages/client (the first game's client is frozen). Another unit is changing the mechanic contract now (yard/packages/core, packages/protocol, packages/wiki, harness/scaffold/client/engine.tsx): keep out of those, and fetch and merge origin/yard-trunk before you finish. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, and never write under ~/.codex or ~/.claude. The machine is shared and heavily loaded, and its worker lock is often held by long simulations: at most 2 workers, one browser at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure. The disk has under 20 GB free: keep scratch small and remove it; git lfs pictures stay pointer files unless a step reads them. Every real defect gets a regression test, every new check a plant it must catch, and every stage text you change still passes yard/harness/brief/test (a page at most, no game named, no number restated). The repository is public: no keys or tokens in anything written to it. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

phase('Build')
const build = await unit(() => step('hf:build', `${HEAD}

Your unit: HF. Notes file: ${T}/yard/notes/harness-HF.notes.md. Report: ${T}/yard/notes/harness-HF.md.

1. Stale reader answers (the check's largest finding, proved on the real path). A page's key ignores colour, pictures, filters and veils that take no pointer, so a page read once is never read again after its look changes: the check filtered a hand to 12% brightness, rebuilt, and the reader stage asked 0 pages while first-look passed. And a signature binds an answer to the machine, not to the game: one game's signed answers copied into another's folder pass. Fix both at the cause: what a reader was shown is part of what its answer is filed under (a coarse hash of the photograph, taken where the facts step and the camera take it, robust to anti-aliasing noise and not to a veil, a recolour or a swapped picture; say how you chose its coarseness and show both sides), and the signature names the game. Answers on file under the old key are asked again once, and the cost of that is stated. Plants: the check's own (the filtered hand after a first read; the copied folder).
2. The one-head gate's head. jobs.one-head never compares the result's head with the head it gates (the check passed F4's gate on a result measured at another commit), and the result file is unsigned. Make it fail a result whose head is not the gated head, or an ancestor of it with no change since to anything the job's steps read (say how "what the steps read" is decided, and keep it simple enough to be right); sign the result as the reader answers are signed. Plants for each.
3. What no check reads yet, where a fact file can hold it without a model: the contrast of drawn text against what is behind it (the HE builder's own first intro panel drew dark on dark and nothing said so), with a floor measured on the first game's frozen build and the fixture as the text floor was, with a margin and a note that says how to move it; and a veil or layer over the cards in reach on a play turn, not only during a pending choice. Words inside a canvas or a picture stay with the readers: say so in the check's text.
4. Staging has no panel because frames are taken at rest. Give the shell a stage hook that holds a step at its moment of action (the actor stepped in, the target reacting) at the three motion levels, tag those frames, and calibrate the staging question on them over three runs; if readers still cannot be seated, say exactly what they answer and leave the check advisory.
5. Small: for a client with its own build, F4 neither runs a per-variant graphics pass nor names it as refused: name it. The text-size floor now has a half-pixel margin (targets.ts): check the first game's frozen build passes at every size on a fresh build, twice.
Finish: tsc clean for the harness, the harness suites (unit, stage, lanes-run, machine, briefs, screen and readers, shell, dry run), pnpm full on the fixture game, pnpm game for the first game at 2 workers, yard ledger check. In the report: what the gates at G4, J1, F1, F4 and F6 still take on a person's word after this.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, stale: STR, head: STR, contrast: STR, staging: STR, small: ARR, not_run: ARR, open: ARR, commit: STR }) }))

phase('Check')
const check = build && await unit(() => step('hf:check', `${HEAD}

You are the independent checker. You built none of this. Report: ${T}/yard/notes/harness-HF-check.md (commit and push). Notes: ${T}/yard/notes/hf-check.notes.md.

The builder says: ${cut(build.built, 2000)} Stale answers: ${cut(build.stale, 500)} Head: ${cut(build.head, 400)} Contrast: ${cut(build.contrast, 400)} Staging: ${cut(build.staging, 400)} Small: ${cut(build.small, 400)} Open: ${cut(build.open, 500)}

1. On a fixture made by yard new, on the real paths (the real facts step, the real reader stage, the real gate): read it once; then, one at a time, dim the hand, recolour the fight, swap a picture, move a control by two pixels, and change nothing at all: which pages are asked again each time, and does the gate's verdict follow what the page now shows. A change of look that is not asked again is a defect; a build with no change that is asked again in full is a cost: say how much. Copy one game's signed answers into another game's folder.
2. Job results for J1, F4 and F6 made by the real pnpm yard job as the HE check made them: a sound one at the gated head, one at an older head with a code change since, one at an older head with only a run record since, one edited by hand after signing.
3. Your own planted pages for contrast (dark on dark, light on light, a control that is fine) and for a veil on a play turn; the first game's recorded frames through both (what fails is a finding for its own waves, listed by frame, not fixed here).
4. Staging: look at the action frames yourself; are they a moment a person would call action; do seated readers name actor and target.
5. Rerun the builder's plants. pnpm game for the first game at 2 workers. Fix small defects with a test, report large ones. Fetch and merge origin/yard-trunk, rerun what the merge touches, push the branch, not the trunk.
Say plainly for the maintainer: what do the gates at G4, J1, F1, F4 and F6 still take on a person's word.`, { phase: 'Check', model: 'opus', schema: S({ stale: ARR, jobs: ARR, pages: ARR, staging: STR, first_game: STR, defects: ARR, verdict: STR, open: ARR, commit: STR }) }))

return finish({ build, check })
