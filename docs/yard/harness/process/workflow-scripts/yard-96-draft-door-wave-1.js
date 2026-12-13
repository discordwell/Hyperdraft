export const meta = {
  name: 'draft-door-wave-1',
  description: "Wave 1 of the Draft-door card games plan: 23 independent units (dead code out, shared files split by game, the worst breaks fixed), each built in its own worktree from its brief, each checked by an independent verifier and mended once or twice, then merged onto one branch and proved by the whole suite",
  phases: [
    { title: 'Build', detail: 'one builder a unit, in its own worktree, eight units at a time' },
    { title: 'Verify', detail: 'an independent verifier a unit tries to refute it; a fixer mends what it proves' },
    { title: 'Integrate', detail: 'the passing units merged onto one branch, the whole suite and the client build run' },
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
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const ROOT = `${W}/hd-bots`
const WT = `${W}/hd-w1`
const DOCS = `${ROOT}/docs/draft-door`
const SCR = '/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd'
const BASEDIR = `${SCR}/base`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const BASE = args.base
const BATCHES = args.batches
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }, BOOL = { type: 'boolean' }

const HEAD = (seat) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT is a card-game playground on an event-driven rules engine (Python: src/engine, src/cards, src/ai, src/server; a React client in frontend/). Behind its Draft door are ten games: mtg, hearthstone, pokemon, yugioh, cats, clankers, depths, finance, minecraft and scp. Its owner asked for them to be updated: a good non-LLM bot per game, the badly written code torn out and the dead code deleted, the breaks a player meets fixed, far less text on screen, what happens in a game made clear, and a wiki and a two-screen introduction per game. He said: "A lot of the code was written badly. This codebase is yours. You can absolutely just tear it to pieces, just tear into it, and delete a bunch of crap." The plan is ${DOCS}/PLAN.md. This run is its wave 1 (PLAN section 4.4): 23 independent units with disjoint files that subtract, split the shared files by game and stop the worst breaks.

Your seat: ${seat}.

Rules of this run, which stand beside the brief's own:
- The wave's base commit is ${BASE} (branch hd-bots, pushed). Never work in ${ROOT} itself: it is the coordinator's checkout and two servers run from it. Read it freely.
- Never run git stash, git reset --hard, git clean or git rebase. Never stop a process by pattern (pkill, killall): only a process id you started. Start no long-lived process; a server you start for a check gets a free port and is stopped by its id before you return.
- Never replace source with a loader shim (exec(marshal.loads(...)), a .pyc loader). Edit or delete the real source.
- The repository is public: no key, token or private path of the owner's in anything committed. No deploy, no DNS, nothing outside this machine except git push of the unit's own branch.
- Scratch files go under ${SCR}/w1/<unit>/ (make it), never /tmp and never the repository.
- You may not spawn agents.
- Write plainly: what is true now, with the command and its output that shows it; a guess labelled as a guess.`

const SETUP = (u) => `Your worktree is ${WT}/${u} on branch hd-w1/${u}. If it does not exist yet, make it:
  mkdir -p ${WT} ${SCR}/w1/${u}
  cd ${ROOT} && GIT_LFS_SKIP_SMUDGE=1 git worktree add --no-checkout -b hd-w1/${u} ${WT}/${u} ${BASE}
  cd ${WT}/${u} && git sparse-checkout init --cone && git sparse-checkout set src tests frontend/src frontend/public/sounds scripts docs data prompts codex-pokemon-strategy .claude && GIT_LFS_SKIP_SMUDGE=1 git checkout hd-w1/${u}
Root files (CLAUDE.md, ARCHITECTURE.md, pytest.ini, requirements*.txt) come with the cone. If a file your brief names is outside these folders, add its folder with GIT_LFS_SKIP_SMUDGE=1 git sparse-checkout add <folder>; never add assets/card_art or frontend/public/scp-art (2.7 GB of pictures), and always keep GIT_LFS_SKIP_SMUDGE=1 on any git command that checks files out.
If the worktree already exists, an earlier agent of this unit was cut off: read ${SCR}/w1/${u}/notes.md and git log, and carry on from there without redoing what is committed.
For client work: ln -s ${ROOT}/frontend/node_modules ${WT}/${u}/frontend/node_modules (the base's packages, already installed), then npx vitest run <files>, npx tsc --noEmit and npm run build work from ${WT}/${u}/frontend. Do not run npm install or change package.json or the lock file unless your brief names them; if the link does not serve a tool, say which and why.
Python runs with python3 and PYTHONPATH=. from the worktree's root.`

const SUITE = (u) => `The whole suite, once, at the end (the brief's suite_diff). The coordinator made the base files once at ${BASE}: ${BASEDIR}/base.xml and ${BASEDIR}/base_direct.txt, with ${BASEDIR}/run_suite.py (read its head). At your final commit run exactly:
  python3 ${BASEDIR}/run_suite.py ${WT}/${u} ${SCR}/w1/${u} after && git -C ${WT}/${u} rev-parse HEAD > ${SCR}/w1/${u}/after.head
  python3 ${BASEDIR}/suite_diff.py ${BASEDIR}/base.xml ${SCR}/w1/${u}/after.xml --deleted <test files you deleted> --direct ${BASEDIR}/base_direct.txt ${SCR}/w1/${u}/after_direct.txt
Use these in place of the brief's two hand-written commands and its scratch paths, so base and after are made the same way. The suite takes a while on this shared machine: run it in the foreground with a long limit, or in the background and wait for it; never start it twice at once. A unit whose brief asks for no suite_diff (a client-only unit) still runs it if it changed any file under src/, tests/ or scripts/. Rerun each differing test id twice at ${ROOT} (the base, read-only: PYTHONPATH=. python3 -m pytest -p no:cacheprovider <id>) and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.`

const BUILT = S({ unit: STR, branch: STR, head: STR, commits: ARR, files_changed: ARR, proofs: { type: 'array', items: S({ what: STR, command: STR, output_tail: STR, passed: BOOL }) }, tests_deleted: ARR, outcomes_changed: ARR, not_done: ARR, breaks_for_others: ARR, report: STR, done: BOOL })
const VERDICT = S({ unit: STR, verdict: { type: 'string', enum: ['pass', 'fail'] }, head: STR, findings: { type: 'array', items: S({ severity: { type: 'string', enum: ['blocks', 'should-fix', 'note'] }, what: STR, evidence: STR, fix: STR }) }, proofs_rerun: ARR, outside_files: ARR, report: STR })

const build = (u) => step(`build:${u}`, `${HEAD(`the builder of unit ${u}`)}

Your brief is ${DOCS}/wave-1/${u}.md. Read it whole, then what it tells you to read. It decides scope: build exactly it. Where it and this prompt differ on where things are (the base commit, the worktree, the suite files), this prompt is the newer.

${SETUP(u)}

How to work:
- Append a line to ${SCR}/w1/${u}/notes.md at each milestone (what is done, the commit, what is next), so that an agent that takes over can continue.
- Write down, before you change code, what a player or a caller will see differently when the unit is done. Then build it, and show it on the real path the brief names (the server mode's handler, the engine function, the rendered component), not only in a unit test.
- Every bug you fix gets a regression test that fails at the base and passes at your head. To show a Python test failing at the base without a second checkout: PYTHONPATH=${ROOT} python3 -m pytest -p no:cacheprovider ${WT}/${u}/<test file> (it imports the base's code). Show both runs.
- A deletion is proved by a search that finds no caller (show the search), in the places the brief lists.
- Commit each green milestone on hd-w1/${u} at once, with a message that says what changed and why. Touch only the files under "Files you own", plus your report (below).
- If the brief cannot be done as written (a file it names is not as it says, another unit's file is needed), do the part that can be done, stop the rest, and say exactly what and why in not_done. Do not widen your files.

${SUITE(u)}

When done: write your report, the brief's "Return" list in full, to ${WT}/${u}/docs/draft-door/wave-1/reports/${u}.md, commit it, and push the branch: git -C ${WT}/${u} push -q -u origin hd-w1/${u}.

Return: unit, branch, head (the full commit id), commits (one line each, in order), files_changed (path with lines added and removed), proofs (each: what it proves, the command, the last lines of its output, passed), tests_deleted, outcomes_changed (each test id whose outcome changed, with the reason), not_done, breaks_for_others (one line each, with the unit that owns it where the plan names one), report (the path), done (true only when every proof of the brief passed at your head and the branch is pushed).`, { phase: 'Build', schema: BUILT })

const verify = (u, built, round) => step(`verify:${u}${round > 1 ? `:r${round}` : ''}`, `${HEAD(`the independent verifier of unit ${u}${round > 1 ? ` (round ${round}, after a fixer)` : ''}`)}

You did not build this unit and you owe its builder nothing. Your job is to refute the claim that unit ${u} is done as its brief ${DOCS}/wave-1/${u}.md asks. A finding counts only with evidence you produced: a command and its output, or a file and line. Default to "fail" when a proof you could run did not pass or could not be run.

The unit: worktree ${WT}/${u}, branch hd-w1/${u}, base ${BASE}. Its builder's return: ${JSON.stringify(built).slice(0, 6000)}

Check, in this order:
1. Scope. git -C ${WT}/${u} diff --stat ${BASE}..HEAD: every changed path is under the brief's "Files you own" or is docs/draft-door/wave-1/reports/${u}.md. List every path outside (outside_files).
2. The proofs. Run each proof the brief names yourself, at the unit's head, and compare with what the builder returned. For a regression test, run it against the base too and see it fail there (a Python test: PYTHONPATH=${ROOT} python3 -m pytest -p no:cacheprovider ${WT}/${u}/<test file>; a client test: in the unit's worktree, with everything committed, reverse only the source change with git diff ${BASE}..HEAD -- <source files> | git apply -R, run the test, then git checkout -- <those files> and confirm git status is clean). A regression test that passes at the base proves nothing.
3. The suite. Do not rerun the whole suite. Check that ${SCR}/w1/${u}/after.head equals the unit's head (or that every commit after it touched only the report), then rerun the suite_diff command on the files that exist (${BASEDIR}/base.xml, ${SCR}/w1/${u}/after.xml and the two direct files) and read every difference it prints: each must be one the brief allows and the builder named with a reason. Rerun three of the changed or new test ids yourself.
4. The change itself. Read the whole diff. Look for: a test weakened or deleted to get green (an assert removed, an xfail or skip with no reason the brief allows), a deletion whose caller still exists (search the places the brief's "Deleting a path" rule lists, and ${ROOT}/.claude, scripts, prompts, frontend/src, src), a loader shim, a fix that works in the test but not on the real path a player takes (drive that path once: the server mode's handle_action, the engine call, the rendered component), behavior changed that the brief said must not change, and anything the brief asked that is missing.
5. What the builder reported as not done: is each reason true?

You may add no fix and change no tracked file (the reverse-apply of step 2 is undone before you return). The client links: ${WT}/${u}/frontend/node_modules points at the base's packages.
Write your report to ${SCR}/w1/${u}/verify-r${round}.md.

Return: unit, verdict ("pass" only when no finding of severity "blocks" stands), head (the commit you checked), findings (severity: "blocks" for a failed or missing proof, a file outside scope, a broken real path, a weakened test or a false deletion; "should-fix" for a real defect that does not falsify a proof; "note" otherwise; each with what, the evidence, and the fix you would make), proofs_rerun (each command and whether it passed), outside_files, report (the path).`, { phase: 'Verify', schema: VERDICT, model: 'opus', effort: 'high' })

const fix = (u, built, verdict, round) => step(`fix:${u}:r${round}`, `${HEAD(`the fixer of unit ${u} (round ${round})`)}

Unit ${u} was built from the brief ${DOCS}/wave-1/${u}.md in the worktree ${WT}/${u} (branch hd-w1/${u}, base ${BASE}), and an independent verifier found faults. Mend them, in the same worktree and branch, within the brief's "Files you own".

The builder's return: ${JSON.stringify(built).slice(0, 4000)}

The verifier's findings (its report: ${verdict.report}): ${JSON.stringify(verdict.findings).slice(0, 8000)}
Files it found outside the unit's scope: ${JSON.stringify(verdict.outside_files)}

For each finding of severity "blocks" or "should-fix": reproduce it first (run the verifier's command). If it is real, fix its cause, not its symptom, and prove the fix as the brief proves things (a regression test that fails before and passes after, where it is a bug). If it is not real, say so with the command and output that shows it. A change to a file outside the unit's scope is taken out again (restore the file from ${BASE} with git checkout ${BASE} -- <file>), unless the brief cannot be met without it, in which case leave it and say why.

${SETUP(u)}

${SUITE(u)}
(Run the whole suite again only if you changed a file under src/, tests/ or scripts/ since ${SCR}/w1/${u}/after.head.)

Append to ${SCR}/w1/${u}/notes.md as you go. Commit each fix on hd-w1/${u}, update the unit's report docs/draft-door/wave-1/reports/${u}.md with a "Round ${round}" section (each finding, and what was done), commit it, and push.

Return the unit's state now, in the builder's own shape: unit, branch, head, commits (all of the branch's, in order), files_changed, proofs (every proof of the brief, rerun now), tests_deleted, outcomes_changed, not_done, breaks_for_others, report, done.`, { phase: 'Verify', schema: BUILT })

// One unit: build, verify, and up to two rounds of fix and verify again.
const one = (u) => unit(async () => {
  let built = await build(u)
  let verdict = await verify(u, built, 1)
  for (let round = 2; round <= 3 && verdict.verdict === 'fail'; round++) {
    built = await fix(u, built, verdict, round)
    verdict = await verify(u, built, round)
  }
  log(`${u}: ${verdict.verdict}${verdict.verdict === 'fail' ? ' after two fix rounds: left out of the merge' : ''}`)
  return { unit: u, built, verdict }
})

phase('Build')
const results = []
for (const batch of BATCHES) {
  log(`batch: ${batch.join(', ')}`)
  const got = await parallel(batch.map((u) => () => one(u)))   // a barrier a batch: at most eight units at once, as the plan asks
  batch.forEach((u, i) => results.push(got[i] || { unit: u, built: null, verdict: null }))
}
const passed = results.filter((r) => r.verdict && r.verdict.verdict === 'pass')
const left = results.filter((r) => !(r.verdict && r.verdict.verdict === 'pass')).map((r) => r.unit)
if (left.length) log(`left out of the merge: ${left.join(', ')}`)

phase('Integrate')
const MERGED = S({ branch: STR, head: STR, merged: ARR, conflicts: ARR, suite: STR, suite_differences: ARR, client: STR, new_faults: ARR, report: STR, green: BOOL })
const merged = passed.length === 0 ? null : await unit(() => step('integrate', `${HEAD('the integrator of wave 1')}

${passed.length} units passed their independent verification: ${passed.map((r) => r.unit).join(', ')}.${left.length ? ` Left out (not passed, or stopped): ${left.join(', ')}; do not merge them.` : ''} Each is a branch hd-w1/<unit> cut from ${BASE}, with files disjoint from every other's by the plan (PLAN.md section 4.3 and 4.4).

Make the wave's branch and prove it:
1. mkdir -p ${SCR}/w1/_integrate; cd ${ROOT} && GIT_LFS_SKIP_SMUDGE=1 git worktree add --no-checkout -b hd-w1-all ${WT}/_integrate ${BASE}; in it: git sparse-checkout init --cone && git sparse-checkout set src tests frontend/src frontend/public/sounds scripts docs data prompts codex-pokemon-strategy .claude && GIT_LFS_SKIP_SMUDGE=1 git checkout hd-w1-all. (If the worktree exists, carry on from it and from ${SCR}/w1/_integrate/notes.md.)
2. Merge the units in this order, one merge commit each (git merge --no-ff hd-w1/<unit>): ${passed.map((r) => r.unit).join(', ')}. A conflict means two units touched one file, which the plan forbids: resolve it only when both sides' intent is plain from their briefs and reports (say how), otherwise leave that unit out and list it in conflicts. Never use git rebase, reset --hard, stash or clean.
3. The whole suite at the merged head: python3 ${BASEDIR}/run_suite.py ${WT}/_integrate ${SCR}/w1/_integrate after, then python3 ${BASEDIR}/suite_diff.py ${BASEDIR}/base.xml ${SCR}/w1/_integrate/after.xml --deleted <every test file the merged units deleted, from their reports> --direct ${BASEDIR}/base_direct.txt ${SCR}/w1/_integrate/after_direct.txt. Every difference must be one a unit's report names with its reason: list each with the unit that explains it, and list separately any that no report explains (new_faults). A test that fails at the merged head and passes at every unit's own head is a fault of the merge: find which two units cause it and say so.
4. The client: ln -s ${ROOT}/frontend/node_modules ${WT}/_integrate/frontend/node_modules; then npx tsc --noEmit, npx vitest run and npm run build from ${WT}/_integrate/frontend. Compare vitest's failures with the base's (run the same at ${ROOT}/frontend only if a failure appears, to see whether the base has it too).
5. python3 -c "import src.server.main" from the merged root.
6. Write ${WT}/_integrate/docs/draft-door/wave-1/reports/INTEGRATION.md: what merged, each suite difference and its unit, the client's results, every unit's breaks_for_others gathered into one list by owning unit (they are the next wave's intake), and what is left out and why. Commit it and push: git push -q -u origin hd-w1-all.
Change no source file yourself except to resolve a merge conflict. If the merged head is not green, do not fix it: report exactly what fails and which units are involved.

The units' returns: ${JSON.stringify(passed.map((r) => ({ unit: r.unit, head: r.built.head, tests_deleted: r.built.tests_deleted, outcomes_changed: r.built.outcomes_changed, breaks_for_others: r.built.breaks_for_others, not_done: r.built.not_done }))).slice(0, 30000)}

Return: branch, head, merged (the units, in order), conflicts, suite (one line: counts at base and after), suite_differences (each with its unit), client (tsc, vitest and build in one line each), new_faults, report (the path), green (true only when no new_faults, no unexplained difference, and the client builds).`, { phase: 'Integrate', schema: MERGED }))

return finish({
  base: BASE,
  units: results.map((r) => ({ unit: r.unit, verdict: r.verdict ? r.verdict.verdict : 'stopped', head: r.built ? r.built.head : null, done: r.built ? r.built.done : false, not_done: r.built ? r.built.not_done : [], breaks_for_others: r.built ? r.built.breaks_for_others : [], open_findings: r.verdict ? r.verdict.findings.filter((f) => f.severity !== 'note') : [], report: r.built ? r.built.report : null })),
  left_out: left,
  merged,
})
