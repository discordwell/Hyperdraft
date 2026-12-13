export const meta = {
  name: 'draft-door-wave-3',
  description: "Wave 3 of the Draft-door card games plan: wave 3's findings placed in the plan and a brief written a unit; then about 15 units (game RNG and the shared planner, the Cats core, each game's rules API and human-path fixes), each built in its own worktree, checked by an independent verifier and mended, merged onto one branch and proved by the whole suite",
  phases: [
    { title: 'Plan', detail: "wave 3's open items into the plan, a brief a unit, the briefs checked and landed, the base's suite files" },
    { title: 'Build', detail: 'one builder a unit, in its own worktree, five units at a time' },
    { title: 'Verify', detail: 'an independent verifier a unit tries to refute it; a fixer mends what it proves', model: 'opus' },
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
const WT = `${W}/hd-w3`
const DOCS = `${ROOT}/docs/draft-door`
const SCR = '/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd'
const BASEDIR = `${SCR}/base3`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
let BASE = '2851400b8 (the planner moves it: read git -C ' + ROOT + ' rev-parse HEAD)'
let BATCHES = []
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }, BOOL = { type: 'boolean' }

const HEAD = (seat) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT is a card-game playground on an event-driven rules engine (Python: src/engine, src/cards, src/ai, src/server; a React client in frontend/). Behind its Draft door are ten games: mtg, hearthstone, pokemon, yugioh, cats, clankers, depths, finance, minecraft and scp. Its owner asked for them to be updated: a good non-LLM bot per game, the badly written code torn out and the dead code deleted, the breaks a player meets fixed, far less text on screen, what happens in a game made clear, and a wiki and a two-screen introduction per game. He said: "A lot of the code was written badly. This codebase is yours. You can absolutely just tear it to pieces, just tear into it, and delete a bunch of crap." The plan is ${DOCS}/PLAN.md. Wave 2 (23 units: dead code out, the shared files split by game, the worst breaks fixed) is merged on hd-bots. This run is wave 3 (PLAN sections 4.5 to 4.7): the foundations (the bot ladder on SCP, an honest ci_quick, zone gating, one server loop with a result and a log, the client kit, the wiki shell, each game's puzzle file) and each game's rule fixes and dead code, as units with disjoint files.

Your seat: ${seat}.

Rules of this run, which stand beside the brief's own:
- The wave's base commit is ${BASE} (branch hd-bots, pushed). Never work in ${ROOT} itself: it is the coordinator's checkout and two servers run from it. Read it freely.
- Never run git stash, git reset --hard, git clean or git rebase. Never stop a process by pattern (pkill, killall): only a process id you started. Start no long-lived process; a server you start for a check gets a free port and is stopped by its id before you return.
- Never replace source with a loader shim (exec(marshal.loads(...)), a .pyc loader). Edit or delete the real source.
- The repository is public: no key, token or private path of the owner's in anything committed. No deploy, no DNS, nothing outside this machine except git push of the unit's own branch.
- Scratch files go under ${SCR}/w3/<unit>/ (make it), never /tmp and never the repository.
- You may not spawn agents.
- Write plainly: what is true now, with the command and its output that shows it; a guess labelled as a guess.`

const SETUP = (u) => `Your worktree is ${WT}/${u} on branch hd-w3/${u}. If it does not exist yet, make it:
  mkdir -p ${WT} ${SCR}/w3/${u}
  cd ${ROOT} && GIT_LFS_SKIP_SMUDGE=1 git worktree add --no-checkout -b hd-w3/${u} ${WT}/${u} ${BASE}
  cd ${WT}/${u} && git sparse-checkout init --cone && git sparse-checkout set src tests frontend/src frontend/public/sounds scripts docs data prompts codex-pokemon-strategy .claude && GIT_LFS_SKIP_SMUDGE=1 git checkout hd-w3/${u}
Root files (CLAUDE.md, ARCHITECTURE.md, pytest.ini, requirements*.txt) come with the cone. If a file your brief names is outside these folders, add its folder with GIT_LFS_SKIP_SMUDGE=1 git sparse-checkout add <folder>; never add assets/card_art or frontend/public/scp-art (2.7 GB of pictures), and always keep GIT_LFS_SKIP_SMUDGE=1 on any git command that checks files out.
If the worktree already exists, an earlier agent of this unit was cut off: read ${SCR}/w3/${u}/notes.md and git log, and carry on from there without redoing what is committed.
For client work: ln -s ${ROOT}/frontend/node_modules ${WT}/${u}/frontend/node_modules (the base's packages, already installed), then npx vitest run <files>, npx tsc --noEmit and npm run build work from ${WT}/${u}/frontend. Do not run npm install or change package.json or the lock file unless your brief names them; if the link does not serve a tool, say which and why.
Python runs with python3 and PYTHONPATH=. from the worktree's root.`

const SUITE = (u) => `The whole suite, once, at the end (the brief's suite_diff). The coordinator made the base files once at ${BASE}: ${BASEDIR}/base.xml and ${BASEDIR}/base_direct.txt, with ${BASEDIR}/run_suite.py (read its head). At your final commit run exactly:
  python3 ${BASEDIR}/run_suite.py ${WT}/${u} ${SCR}/w3/${u} after && git -C ${WT}/${u} rev-parse HEAD > ${SCR}/w3/${u}/after.head
  python3 ${BASEDIR}/suite_diff.py ${BASEDIR}/base.xml ${SCR}/w3/${u}/after.xml --deleted <test files you deleted> --direct ${BASEDIR}/base_direct.txt ${SCR}/w3/${u}/after_direct.txt
Use these in place of the brief's two hand-written commands and its scratch paths, so base and after are made the same way. The suite takes a while on this shared machine: run it in the foreground with a long limit, or in the background and wait for it; never start it twice at once. A unit whose brief asks for no suite_diff (a client-only unit) still runs it if it changed any file under src/, tests/ or scripts/. Rerun each differing test id twice at ${ROOT} (the base checkout, read-only: cd ${ROOT} && PYTHONPATH=. python3 -m pytest -p no:cacheprovider <id>) and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.`

const BUILT = S({ unit: STR, branch: STR, head: STR, commits: ARR, files_changed: ARR, proofs: { type: 'array', items: S({ what: STR, command: STR, output_tail: STR, passed: BOOL }) }, tests_deleted: ARR, outcomes_changed: ARR, not_done: ARR, breaks_for_others: ARR, report: STR, done: BOOL })
const VERDICT = S({ unit: STR, verdict: { type: 'string', enum: ['pass', 'fail'] }, head: STR, findings: { type: 'array', items: S({ severity: { type: 'string', enum: ['blocks', 'should-fix', 'note'] }, what: STR, evidence: STR, fix: STR }) }, proofs_rerun: ARR, outside_files: ARR, report: STR })

const build = (u) => step(`build:${u}`, `${HEAD(`the builder of unit ${u}`)}

Your brief is ${DOCS}/wave-3/${u}.md. Read it whole, then what it tells you to read. It decides scope: build exactly it. Where it and this prompt differ on where things are (the base commit, the worktree, the suite files), this prompt is the newer.

${SETUP(u)}

How to work:
- Append a line to ${SCR}/w3/${u}/notes.md at each milestone (what is done, the commit, what is next), so that an agent that takes over can continue.
- Write down, before you change code, what a player or a caller will see differently when the unit is done. Then build it, and show it on the real path the brief names (the server mode's handler, the engine function, the rendered component), not only in a unit test.
- Every bug you fix gets a regression test that fails at the base and passes at your head. To show a test failing at the base: with everything committed, reverse only the source change in your own worktree (git diff ${BASE}..HEAD -- <source files> | git apply -R), run the test and see it fail, then git checkout -- <those files> and confirm git status is clean. (Wave 1 found that PYTHONPATH=<base checkout> does not do this: pytest still imports the worktree's code.) Show both runs.
- A deliberate change to a game's play or to what the server sends changes that game's recording (tests/server/test_client_state_snapshots.py): diff the whole old and new recording, confirm every difference is the one you meant, then re-record with python3 -m tests.server.snapshot_recorder <mode> --write and say so in your report.
- A deletion is proved by a search that finds no caller (show the search), in the places the brief lists.
- Commit each green milestone on hd-w3/${u} at once, with a message that says what changed and why. Touch only the files under "Files you own", plus your report (below).
- If the brief cannot be done as written (a file it names is not as it says, another unit's file is needed), do the part that can be done, stop the rest, and say exactly what and why in not_done. Do not widen your files.

${SUITE(u)}

When done: write your report, the brief's "Return" list in full, to ${WT}/${u}/docs/draft-door/wave-3/reports/${u}.md, commit it, and push the branch: git -C ${WT}/${u} push -q -u origin hd-w3/${u}.

Return: unit, branch, head (the full commit id), commits (one line each, in order), files_changed (path with lines added and removed), proofs (each: what it proves, the command, the last lines of its output, passed), tests_deleted, outcomes_changed (each test id whose outcome changed, with the reason), not_done, breaks_for_others (one line each, with the unit that owns it where the plan names one), report (the path), done (true only when every proof of the brief passed at your head and the branch is pushed).`, { phase: 'Build', schema: BUILT })

const verify = (u, built, round) => step(`verify:${u}${round > 1 ? `:r${round}` : ''}`, `${HEAD(`the independent verifier of unit ${u}${round > 1 ? ` (round ${round}, after a fixer)` : ''}`)}

You did not build this unit and you owe its builder nothing. Your job is to refute the claim that unit ${u} is done as its brief ${DOCS}/wave-3/${u}.md asks. A finding counts only with evidence you produced: a command and its output, or a file and line. Default to "fail" when a proof you could run did not pass or could not be run.

The unit: worktree ${WT}/${u}, branch hd-w3/${u}, base ${BASE}. Its builder's return: ${JSON.stringify(built).slice(0, 6000)}

Check, in this order:
1. Scope. git -C ${WT}/${u} diff --stat ${BASE}..HEAD: every changed path is under the brief's "Files you own" or is docs/draft-door/wave-3/reports/${u}.md. List every path outside (outside_files).
2. The proofs. Run each proof the brief names yourself, at the unit's head, and compare with what the builder returned. For a regression test, run it against the base too and see it fail there: in the unit's worktree, with everything committed, reverse only the source change with git diff ${BASE}..HEAD -- <source files> | git apply -R, run the test, then git checkout -- <those files> and confirm git status is clean. A recording the unit re-recorded: diff old against new yourself and check each difference is one the brief's change explains. A regression test that passes at the base proves nothing.
3. The suite. Do not rerun the whole suite. Check that ${SCR}/w3/${u}/after.head equals the unit's head (or that every commit after it touched only the report), then rerun the suite_diff command on the files that exist (${BASEDIR}/base.xml, ${SCR}/w3/${u}/after.xml and the two direct files) and read every difference it prints: each must be one the brief allows and the builder named with a reason. Rerun three of the changed or new test ids yourself.
4. The change itself. Read the whole diff. Look for: a test weakened or deleted to get green (an assert removed, an xfail or skip with no reason the brief allows), a deletion whose caller still exists (search the places the brief's "Deleting a path" rule lists, and ${ROOT}/.claude, scripts, prompts, frontend/src, src), a loader shim, a fix that works in the test but not on the real path a player takes (drive that path once: the server mode's handle_action, the engine call, the rendered component), behavior changed that the brief said must not change, and anything the brief asked that is missing.
5. What the builder reported as not done: is each reason true?

You may add no fix and change no tracked file (the reverse-apply of step 2 is undone before you return). The client links: ${WT}/${u}/frontend/node_modules points at the base's packages.
A proof in the brief whose wording is wrong while the code does what the brief's change asks is a finding of severity note, with the corrected wording, and never one that blocks (wave 2's PKM-2 failed three rounds on a grep that printed a deploy exclude). Write your report to ${SCR}/w3/${u}/verify-r${round}.md.

Return: unit, verdict ("pass" only when no finding of severity "blocks" stands), head (the commit you checked), findings (severity: "blocks" for a failed or missing proof, a file outside scope, a broken real path, a weakened test or a false deletion; "should-fix" for a real defect that does not falsify a proof; "note" otherwise; each with what, the evidence, and the fix you would make), proofs_rerun (each command and whether it passed), outside_files, report (the path).`, { phase: 'Verify', schema: VERDICT, model: 'opus', effort: 'high' })

const fix = (u, built, verdict, round) => step(`fix:${u}:r${round}`, `${HEAD(`the fixer of unit ${u} (round ${round})`)}

Unit ${u} was built from the brief ${DOCS}/wave-3/${u}.md in the worktree ${WT}/${u} (branch hd-w3/${u}, base ${BASE}), and an independent verifier found faults. Mend them, in the same worktree and branch, within the brief's "Files you own".

The builder's return: ${JSON.stringify(built).slice(0, 4000)}

The verifier's findings (its report: ${verdict.report}): ${JSON.stringify(verdict.findings).slice(0, 8000)}
Files it found outside the unit's scope: ${JSON.stringify(verdict.outside_files)}

For each finding of severity "blocks" or "should-fix": reproduce it first (run the verifier's command). If it is real, fix its cause, not its symptom, and prove the fix as the brief proves things (a regression test that fails before and passes after, where it is a bug). If it is not real, say so with the command and output that shows it. A change to a file outside the unit's scope is taken out again (restore the file from ${BASE} with git checkout ${BASE} -- <file>), unless the brief cannot be met without it, in which case leave it and say why.

${SETUP(u)}

${SUITE(u)}
(Run the whole suite again only if you changed a file under src/, tests/ or scripts/ since ${SCR}/w3/${u}/after.head.)

Append to ${SCR}/w3/${u}/notes.md as you go. Commit each fix on hd-w3/${u}, update the unit's report docs/draft-door/wave-3/reports/${u}.md with a "Round ${round}" section (each finding, and what was done), commit it, and push.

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


// ---- Wave 3 begins with its own planning: wave 2's findings into the plan, a brief a unit, the base's suite files.
const PW = `${WT}/_plan`
const OPEN = `${SCR}/w3/wave-2-open-items.md`
const PHEAD = (seat) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT is a card-game playground on an event-driven rules engine (Python: src/engine, src/cards, src/ai, src/server; a React client in frontend/). Behind its Draft door are ten games: mtg, hearthstone, pokemon, yugioh, cats, clankers, depths, finance, minecraft and scp. Its owner asked for them to be updated: a good non-LLM bot per game, the badly written code torn out and the dead code deleted, the breaks a player meets fixed, far less text on screen (flavor only on a right-click), what happens in a game made clear, and a wiki and a two-screen introduction per game. The plan is docs/draft-door/PLAN.md (753 lines: read it whole), with its notes beside it (games/<game>.md and <game>.play.md, ai-core.md, dead-code.md, tests.md). Wave 2 (23 units) is merged on the branch hd-bots at 2ecfae5aa; its briefs are docs/draft-door/wave-2/<unit>.md and its reports docs/draft-door/wave-2/reports/ (INTEGRATION.md first). This run prepares and then builds wave 3 (PLAN 4.5: CORE-2, T2, ENG-ZONE, SRV-2, FE-1, FE-2, a puzzle file for each of the ten games, CATS-3, SCP-2, SCP-3, HS-3, PKM-2, YGO-2, MTG-4, MTG-8, CLK-2, DEP-2, DEP-3, FIN-2, FIN-3, MC-2).

Your seat: ${seat}.

Where: the worktree ${PW} on the branch hd-w3-plan (made by the planner from hd-bots; sparse: src tests frontend/src scripts docs data prompts .claude). Never work in ${ROOT} itself except where your seat says so: it is the coordinator's checkout and two servers run from it. Read it freely. Never run git stash, git reset --hard, git clean or git rebase. Never stop a process by pattern. The repository is public: no key, token or private path of the owner's in anything committed. Scratch files go under ${SCR}/w3/_plan/ (make it), never /tmp. You may not spawn agents. Write plainly: what is true now; a guess labelled as a guess.`

const PLANNED = S({ plan_commit: STR, units: ARR, tracks: { type: 'array', items: S({ track: STR, units: ARR }) }, placed: ARR, new_units: ARR, left_for_later: ARR, shared_files: ARR })
const BRIEFS = S({ track: STR, briefs: ARR, changed_scope: ARR, questions: ARR })
const READY = S({ base: STR, batches: { type: 'array', items: ARR }, briefs: ARR, overlaps_fixed: ARR, suite_base: STR, dropped: ARR, report: STR, ready: BOOL })

phase('Plan')
const planned = await unit(() => step('w3:plan', `${PHEAD('the planner of wave 3. You own docs/draft-door/PLAN.md and nothing else in the repository')}

Make the worktree first (if it exists, carry on from it and from ${SCR}/w3/_plan/notes.md):
  mkdir -p ${WT} ${SCR}/w3/_plan
  cd ${ROOT} && GIT_LFS_SKIP_SMUDGE=1 git worktree add --no-checkout -b hd-w3-plan ${PW} hd-bots
  cd ${PW} && git sparse-checkout init --cone && git sparse-checkout set src tests frontend/src scripts docs data prompts .claude && GIT_LFS_SKIP_SMUDGE=1 git checkout hd-w3-plan

Then:
1. Read PLAN.md whole, wave 2's INTEGRATION.md (with its Closing section) and ${OPEN}: about 140 open items that wave 3's units and its closing found and that no later unit names (INTEGRATION.md's "Breaks for others" section holds the rest, already sorted by the unit that owns each). Each is a break, a dead path, a stale document or a process rule.
2. Place every open item. For each: the unit of wave 3 or later whose files already hold it (add the item to that unit's row, in the row's own style), or a new unit where no unit owns its files (give it a track, a wave, files, a proof and what it needs, and keep "one unit per track per wave" but for a unit marked as running beside another with disjoint files), or, for an owner's call or something not worth a unit, the list it joins (section 5, 6 or 7) with the reason. A break a player meets (the Finance stack error, the refused Finance responses, a Depths bot that never acts in REGROUP, Hearthstone's Nightmare, a land that adds both colours) goes into wave 3 where a wave-3 unit owns the file, since the owner asked for breaks to be fixed. Do not reproduce the items yourself: the unit that takes one reproduces it first.
3. Check wave 3 again as a whole: every unit's files disjoint from every other wave-3 unit's (section 4.3's table of shared files is the law: bring it up to date for what you placed), every "Needs" met by waves 1 and 2 or by nothing, and SRV-1's rule about recordings said once in section 4.2. Units that wave 2 already did in part (read the reports) lose that part.
4. Commit PLAN.md on hd-w3-plan (one commit, the message saying what was placed) and push the branch (git push -q -u origin hd-w3-plan).
Return: the commit, the full list of wave-3 units after your changes (ids as the briefs will be named), the units grouped by track for the brief writers (tracks: one for the shared units, ENG-RNG and CORE-3 and any new shared unit, split in two if their files part cleanly into engine and bot; then one track a game), each open item with where it went (one line each), the new units, what is left for later waves or for the owner, and the shared files wave 3 touches with their one owner each.`, { label: 'w3:plan', phase: 'Plan', schema: PLANNED }))

const tracks = planned ? planned.tracks.filter((t) => t.units && t.units.length) : []
const briefs = await parallel(tracks.map((t) => () => unit(() => step(`w3:brief:${t.track}`, `${PHEAD(`the brief writer of the track "${t.track}". You write one file a unit, docs/draft-door/wave-3/<unit>.md, for these units: ${t.units.join(', ')}. You change nothing else and you commit nothing (another seat commits)`)}

The planner placed wave 2's findings and brought the plan up to date (commit ${planned.plan_commit} on hd-w3-plan; its summary: ${JSON.stringify({ placed: planned.placed, new_units: planned.new_units, shared_files: planned.shared_files }).slice(0, 6000)}).

A brief is handed to a builder as it is: an agent with no other context builds the unit from it in a few hours, and an independent verifier checks the result against it. Read three of wave 2's briefs first as the model for form and depth (docs/draft-door/wave-2/SRV-2.md, CATS-3.md and one of your own track's), and the wave-2 report of every unit your units build on. Then for each of your units write its brief:
- What it is for, in the owner's terms, and what a player or a caller sees differently when it is done.
- What to read first (the PLAN sections, the note sections by number, the wave-2 reports).
- "Files you own": the exact list, from the plan's row. No file of another wave-3 unit. If the unit cannot be done without one, say so under "Questions" in your return and write the brief for the part that can.
- The change, step by step where order matters, with the file and line of each thing named as it is NOW at hd-bots (open the code: wave 2 moved and deleted a great deal; a line number copied from the notes without looking is a defect of the brief).
- Each open item the planner gave the unit, with the instruction to reproduce it first.
- The proofs, each a command with what its output must show: a regression test that fails before and passes after for every bug; a search that finds no caller for every deletion (and the places to search); for a bot unit the plan's bar; suite_diff as the plan's proof rule (the run's prompt tells the builder where the base files are).
- What must not change, and the recording rule: a deliberate change to a game's play or to what the server sends re-records that game's fixture after every difference is checked.
- "Return": the list the builder reports.
For a puzzle unit (PUZ-<game>): the brief says where the positions come from (every blunder in the game's play notes, by note line), the file's schema (one schema for all ten games: if you are the puzzles track, write it once in docs/draft-door/wave-3/PUZ-schema.md and have each brief cite it), how a position is set up from data alone, and the proof that every position loads into a real game state and its expected action is legal there.
Return the briefs you wrote (paths), any scope you had to change against the plan's row and why, and your questions.`, { label: `w3:brief:${t.track}`, phase: 'Plan', schema: BRIEFS }))))

const ready = planned ? await unit(() => step('w3:ready', `${PHEAD('the checker of wave 3\'s briefs, and the one who lands them. You may edit any brief under docs/draft-door/wave-3/ and PLAN.md; you commit them; and, at the end only, you fast-forward hd-bots')}

The planner's return: ${JSON.stringify(planned).slice(0, 7000)}
The brief writers' returns (${briefs.filter(Boolean).length} of ${tracks.length} tracks returned): ${JSON.stringify(briefs.filter(Boolean)).slice(0, 9000)}

1. Every wave-3 unit has a brief at docs/draft-door/wave-3/<unit>.md. A unit with none (its writer stopped): write it yourself, to the same standard, or drop the unit from this wave and say so.
2. Read every brief as its builder would. Mend what would stop or mislead one: a file or line that is not as the brief says at this commit (open the code), a proof that cannot fail, a step that needs another unit's file, an open item placed on a unit that does not own its file. Answer the writers' questions by deciding, and write the decision into the brief.
3. Disjoint files, by machine: gather every brief's "Files you own" into one table and show that no path is in two units (a script; keep it at ${SCR}/w3/_plan/files.py and its output beside it). Where two overlap, move the work or the file to one of them and say which.
4. Commit the briefs and any PLAN.md change on hd-w3-plan and push. Then land it: git -C ${ROOT} merge --ff-only hd-w3-plan (the change is documents only; if it is not a fast-forward, merge with --no-ff), git -C ${ROOT} push -q origin hd-bots. The head of hd-bots after that is the wave's base.
5. The base's suite files, once, for every unit to diff against: mkdir -p ${BASEDIR}; cp ${SCR}/base2/run_suite.py ${SCR}/base2/suite_diff.py ${SCR}/base2/direct_run_files.txt ${BASEDIR}/ (read run_suite.py's head; if direct_run_files.txt names files wave 2 deleted or moved, bring the copy in ${BASEDIR} up to date from scripts/safety/ in the repository); then run the suite at the base from a detached scratch worktree, not from ${ROOT}: cd ${ROOT} && GIT_LFS_SKIP_SMUDGE=1 git worktree add --no-checkout --detach ${WT}/_base <the base commit>, the same sparse set as above plus codex-pokemon-strategy, checkout, then python3 ${BASEDIR}/run_suite.py ${WT}/_base ${BASEDIR} base. It must leave ${BASEDIR}/base.xml and ${BASEDIR}/base_direct.txt. Say the suite's last line. Leave the worktree ${WT}/_base in place.
6. Batches: the wave's units in batches of at most 5 (the machine is shared with four other long runs), the units that others' work is easiest to check against first (SRV-2, CORE-2, T2, ENG-ZONE, FE-1), the ten puzzle units spread through the later batches.
Return the base commit (full id), the batches, the brief paths, the overlaps you fixed, the suite's last line at the base, the units dropped and why, your report's path (${SCR}/w3/_plan/ready.md), and ready (true only when every unit in the batches has a checked brief, the file table shows no overlap, hd-bots is pushed and the base files exist).`, { label: 'w3:ready', phase: 'Plan', schema: READY })) : null

if (!ready || !ready.ready || !ready.batches || !ready.batches.length) {
  log('wave 3 is not ready to build: the planning stopped or said not ready')
  return finish({ planned, briefs, ready, units: [], left_out: [], merged: null })
}
BASE = ready.base
BATCHES = ready.batches

phase('Build')
const results = []
for (const batch of BATCHES) {
  log(`batch: ${batch.join(', ')}`)
  const got = await parallel(batch.map((u) => () => one(u)))   // a barrier a batch: the machine is shared with four game runs
  batch.forEach((u, i) => results.push(got[i] || { unit: u, built: null, verdict: null }))
}
const passed = results.filter((r) => r.verdict && r.verdict.verdict === 'pass')
const left = results.filter((r) => !(r.verdict && r.verdict.verdict === 'pass')).map((r) => r.unit)
if (left.length) log(`left out of the merge: ${left.join(', ')}`)

phase('Integrate')
const MERGED = S({ branch: STR, head: STR, merged: ARR, conflicts: ARR, suite: STR, suite_differences: ARR, client: STR, new_faults: ARR, report: STR, green: BOOL })
const merged = passed.length === 0 ? null : await unit(() => step('integrate', `${HEAD('the integrator of wave 3')}

${passed.length} units passed their independent verification: ${passed.map((r) => r.unit).join(', ')}.${left.length ? ` Left out (not passed, or stopped): ${left.join(', ')}; do not merge them.` : ''} Each is a branch hd-w3/<unit> cut from ${BASE}, with files disjoint from every other's by the plan (PLAN.md section 4.3 and 4.4).

Make the wave's branch and prove it:
1. mkdir -p ${SCR}/w3/_integrate; cd ${ROOT} && GIT_LFS_SKIP_SMUDGE=1 git worktree add --no-checkout -b hd-w3-all ${WT}/_integrate ${BASE}; in it: git sparse-checkout init --cone && git sparse-checkout set src tests frontend/src frontend/public/sounds scripts docs data prompts codex-pokemon-strategy .claude && GIT_LFS_SKIP_SMUDGE=1 git checkout hd-w3-all. (If the worktree exists, carry on from it and from ${SCR}/w3/_integrate/notes.md.)
2. Merge the units in this order, one merge commit each (git merge --no-ff hd-w3/<unit>): ${passed.map((r) => r.unit).join(', ')}. A conflict means two units touched one file, which the plan forbids: resolve it only when both sides' intent is plain from their briefs and reports (say how), otherwise leave that unit out and list it in conflicts. Never use git rebase, reset --hard, stash or clean.
3. The whole suite at the merged head: python3 ${BASEDIR}/run_suite.py ${WT}/_integrate ${SCR}/w3/_integrate after, then python3 ${BASEDIR}/suite_diff.py ${BASEDIR}/base.xml ${SCR}/w3/_integrate/after.xml --deleted <every test file the merged units deleted, from their reports> --direct ${BASEDIR}/base_direct.txt ${SCR}/w3/_integrate/after_direct.txt. Every difference must be one a unit's report names with its reason: list each with the unit that explains it, and list separately any that no report explains (new_faults). A test that fails at the merged head and passes at every unit's own head is a fault of the merge: find which two units cause it and say so.
4. The client: ln -s ${ROOT}/frontend/node_modules ${WT}/_integrate/frontend/node_modules; then npx tsc --noEmit, npx vitest run and npm run build from ${WT}/_integrate/frontend. Compare vitest's failures with the base's (run the same at ${ROOT}/frontend only if a failure appears, to see whether the base has it too).
5. python3 -c "import src.server.main" from the merged root.
6. Write ${WT}/_integrate/docs/draft-door/wave-3/reports/INTEGRATION.md: what merged, each suite difference and its unit, the client's results, every unit's breaks_for_others gathered into one list by owning unit (they are the next wave's intake), and what is left out and why. Commit it and push: git push -q -u origin hd-w3-all.
Change no source file yourself except to resolve a merge conflict. If the merged head is not green, do not fix it: report exactly what fails and which units are involved.

The units' returns: ${JSON.stringify(passed.map((r) => ({ unit: r.unit, head: r.built.head, tests_deleted: r.built.tests_deleted, outcomes_changed: r.built.outcomes_changed, breaks_for_others: r.built.breaks_for_others, not_done: r.built.not_done }))).slice(0, 30000)}

Return: branch, head, merged (the units, in order), conflicts, suite (one line: counts at base and after), suite_differences (each with its unit), client (tsc, vitest and build in one line each), new_faults, report (the path), green (true only when no new_faults, no unexplained difference, and the client builds).`, { phase: 'Integrate', schema: MERGED }))

return finish({
  planned, ready,
  base: BASE,
  units: results.map((r) => ({ unit: r.unit, verdict: r.verdict ? r.verdict.verdict : 'stopped', head: r.built ? r.built.head : null, done: r.built ? r.built.done : false, not_done: r.built ? r.built.not_done : [], breaks_for_others: r.built ? r.built.breaks_for_others : [], open_findings: r.verdict ? r.verdict.findings.filter((f) => f.severity !== 'note') : [], report: r.built ? r.built.report : null })),
  left_out: left,
  merged,
})
