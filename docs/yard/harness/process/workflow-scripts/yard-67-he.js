export const meta = {
  name: 'yard-he-gates-and-calibration',
  description: 'YARD harness unit HE: what the reader unit\'s check left open: a gate on the one-head jobs\' results, facts checks for tiny words and a veiled hand with the same plants in the readers\' calibration, the codex reader pinned, the intro and staging questions, and the job tools still refused; built, then independently checked with plants',
  phases: [
    { title: 'Build', detail: 'one builder in the worktree yard-he' },
    { title: 'Check', detail: 'independent: planted frames and job results, the fixture walk, push' },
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


// ---- yard-67: HE, the HD check's open list, in the worktree yard-he (branch yard-he, cut from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-he`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Its second game (id delve, on the client shell) is finishing its theme phase and the owner has asked that both games be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18, 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand; 5.9 and the quality bar: he will not playtest for defects, so what a check passes must really be right). The last harness unit built model readers that look at a picture of each frame, a wiring check and gates on the players' jobs; its independent check (yard/notes/harness-HD-check.md with yard/notes/harness-HD.md and harness-HD-readers.notes.md: read them whole) lists what is still not checked automatically. This unit closes that list, generally: the harness names no game.

Where: the git worktree ${T} (branch yard-he; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-he). Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes (the live run: read only), and never edit yard/games/delve, yard/runs/delve or yard/packages/client (the first game's client is frozen). Another unit is changing the mechanic contract now (yard/packages/core, packages/protocol, packages/wiki, harness/scaffold/client/engine.tsx): keep out of those, and fetch and merge origin/yard-trunk before you finish. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, and never write under ~/.codex or ~/.claude. The machine is shared and heavily loaded, and its worker lock is often held by long simulations: at most 2 workers, one browser at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure. The disk has under 20 GB free: keep scratch small and remove it; git lfs pictures stay pointer files unless a step reads them. Every real defect gets a regression test, every new check a plant it must catch, and every stage text you change still passes yard/harness/brief/test (a page at most, no game named, no number restated). The repository is public: no keys or tokens in anything written to it. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

phase('Build')
const build = await unit(() => step('he:build', `${HEAD}

Your unit: HE. Notes file: ${T}/yard/notes/harness-HE.notes.md. Report: ${T}/yard/notes/harness-HE.md.

1. A gate on the one-head jobs (J1, F4, F6). Their gates say "every loop green at one head" and "every gating check at one head", and no registered check reads the jobs' results: in the check's walk F6's gate passed although its job's yard check --all never ran. Build the check (as players.ladder reads its job): it lists the refusals it knows by name, fails any red step, any step that did not run, and any job whose steps ran at two heads; registered at each of the three stages; a plant for each way it fails.
2. Tiny words and a veiled hand. The readers' calibration trusts readers that call a frame readable with every word at 5 px, or with a dark veil over the hand. Two facts checks first (cheap, exact, in the screen checks that read fact files): the smallest text a page shows at each size the game ships, against a floor you set from the first game's and the fixture's own pages and say how to move; and what lies over the cards in reach (opacity and cover), so a veil or a layer over the hand fails without a model. Then the same two plants in the readers' calibration, so a reader that passes either is not seated; say how many readers are seated on the fixture and on the first game after it, over three runs each, and if the panel can no longer be filled say what you recommend instead of lowering the bar silently.
3. The codex reader takes the operator's own configuration (reasoning effort, servers, plugins). Pin by flags what can be pinned for one call (effort; no servers or plugins if a flag allows it) without writing any configuration file, put what is pinned in the reader's version hash, and say what cannot be pinned.
4. The two questions not built: the intro (after the intro, does a newcomer know who they are and what they are doing; options built from the game's own content) and staging (advisory: who acts, on whom, who stands by, from each step's declared cast). Each with its frame tag, its plant and its place in the stage texts. If a question needs something a game does not yet declare, add the smallest declaration to the client template and the fixture, and say what a game's stage must write.
5. Small ones the check named: screen.wired skips a final whose name has one part; a ladder with fewer than five rungs passes; a push that stays pending for good has no renew command; a seat could write reader answers by hand (make the gate tell an answer the reader stage wrote from one typed into the folder, by the cheapest honest means, and say its limit); the facts step's fast photograph comes back short after a resize (loops/facts.ts: find the cause; fix it or remove the fast path if the pictures it feeds are wrong).
6. The jobs that still refuse for a missing tool. Run each job's bill on the fixture (A2, A5, F2, J1, F4, F6) and list every refusal by name. Build the ones that are the harness's alone (an art top-up command, a variant flag on the graphics loop, a pilot that plays the browser build through a model) where each is a day's work or less; leave the turn search's choice log (a players unit's) and say exactly what each one left needs.
Finish: tsc clean for the harness, the harness suites (unit, stage, lanes-run, machine, briefs, screen and readers, shell, dry run), pnpm full on the fixture game, pnpm game for the first game at 2 workers, yard ledger check. In the report: what each of the later stages' gates now reads that it did not, and what is still judged by a person.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, one_head: STR, facts_checks: STR, calibration: STR, codex: STR, questions: STR, small: ARR, jobs: ARR, not_run: ARR, open: ARR, commit: STR }) }))

phase('Check')
const check = build && await unit(() => step('he:check', `${HEAD}

You are the independent checker. You built none of this. Report: ${T}/yard/notes/harness-HE-check.md (commit and push). Notes: ${T}/yard/notes/he-check.notes.md.

The builder says: ${cut(build.built, 2000)} One head: ${cut(build.one_head, 400)} Facts checks: ${cut(build.facts_checks, 500)} Calibration: ${cut(build.calibration, 500)} Codex: ${cut(build.codex, 300)} Questions: ${cut(build.questions, 500)} Small: ${cut(build.small, 600)} Jobs: ${cut(build.jobs, 600)} Open: ${cut(build.open, 500)}

1. Your own planted frames on the fixture game, each looked at yourself first: words at 5, 8 and 11 px; a veil over the hand at three strengths; a layer over half the hand; an intro that never says who you are; a step whose actor is not on the stage; and two controls that must read. For each: do the facts checks catch it, does each seated reader catch it (twice), and does the gate's verdict follow. A broken frame that reaches a pass is a defect.
2. Planted job results for J1, F4 and F6: a red step, a step that never ran, two heads, a refusal the gate does not name, a result from the wrong stage's folder. And a reader answer typed by hand into the folder.
3. Walk a fixture made by yard new through every stage after the first stop on sparse lanes, as the HD check did (its driver is in its notes' tools): which gates read more than before, and does anything now stop that did not.
4. The first game: pnpm game at 2 workers; its recorded frames through the two new facts checks (what fails is a finding for its own waves, listed by frame, not fixed here).
5. Rerun the builder's plants. Fix small defects with a test, report large ones. Fetch and merge origin/yard-trunk, rerun what the merge touches, push the branch, not the trunk.
Say plainly for the maintainer: what do the gates at G4, J1, F1, F4 and F6 still take on a person's word, and is the panel of readers still fillable.`, { phase: 'Check', model: 'opus', schema: S({ frames: ARR, jobs: ARR, walk: ARR, first_game: STR, defects: ARR, verdict: STR, open: ARR, commit: STR }) }))

return finish({ build, check })
