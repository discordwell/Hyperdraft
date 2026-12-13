export const meta = {
  name: 'draft-door-wave-2-close',
  description: "Close wave 2 of the Draft-door card games plan: fix the one merge fault, rule on the unit left out, re-record the recordings after proving each difference intended, run the whole suite, have an independent verifier try to refute the result, mend, then merge into hd-bots and push",
  phases: [
    { title: 'Close', detail: 'fix the merge fault, PKM-2, the recordings, the named test expectations, the suite' },
    { title: 'Verify', detail: 'an independent verifier tries to refute the closing', model: 'opus' },
    { title: 'Land', detail: 'mend what the verifier proved, merge into hd-bots, push' },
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
const S = '/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const HEAD = (who) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: the owner's ten "Draft-door" card games (the original HYPERDRAFT: MTG, Hearthstone, Pokemon, Yu-Gi-Oh, Cats, SCP, Clankers, Depths, Finance, Minecraft) are being rebuilt wave by wave under ${W}/hd-bots/docs/draft-door/PLAN.md. Wave 2's 31 verified units are merged on branch hd-w2-all in the worktree ${W}/hd-w2/_integrate (head 2db1c6f66), and that merged head is NOT green. You are ${who}.

Read first, in this order:
- ${W}/hd-w2/_integrate/docs/draft-door/wave-2/reports/INTEGRATION.md (all of it: the verdict, "Left out", "The Python suite", "The merge fault", "What PLAN 4.2 gives the integration that this run did not do", "Addressed to this integration").
- ${W}/hd-w2/_integrate/docs/draft-door/PLAN.md sections 4.2 and 4.3 (the process rules: recordings, "A test that fails at the base").
- ${W}/hd-bots/docs/draft-door/wave-1/reports/INTEGRATION.md, its Closing section: wave 1 was closed the same way, and this closing follows its form.

Rules that bind you:
- Work only in ${W}/hd-w2/_integrate (branch hd-w2-all) unless a step below names another place. Never cd to /Users/discordwell/Projects/HYPERDRAFT. Never write in ${W}/big-fluffy-claude-going-64a80661, ${W}/hd-front, ${W}/yard-trunk or any yard-* worktree.
- Never run git stash, git reset --hard, git clean or git rebase. Never stop a process you did not start, and never by pattern (no pkill). Servers already run on ports 8130 and 5273 from ${W}/hd-bots: leave them alone and use other ports.
- Scratch files go under ${S}/hd/w2/_close/, never /tmp. Keep a notes file there (notes.md), append to it as you go, and continue from it if it exists.
- The suite tools are ${S}/hd/base2/run_suite.py and suite_diff.py, with the base's files base.xml and base_direct.txt beside them; INTEGRATION.md "How this was checked" gives the exact commands. Run the suite with at most 4 workers: the machine is carrying other long runs, so a test that times out under load is run again alone before it is called a failure.
- Every real bug gets a regression test. A recording is re-recorded only after each difference in it is shown to be one a unit's report names (PLAN 4.2); a difference no report names is a finding, not something to record over.
- To see a test fail without a change, reverse only that source change in this worktree (git diff <base>..HEAD -- <files> | git apply -R), run the test, then git checkout -- <those files>. PYTHONPATH tricks import the worktree's code.
- No deploy, no push to main, no GitHub Actions. The repository is public: no keys or tokens in anything you write.
- Commit your work on hd-w2-all in small commits, each naming what it does.
`

const RESULT = {
  type: 'object',
  properties: {
    head: { type: 'string', description: 'the commit hd-w2-all is at when you finish' },
    green: { type: 'boolean', description: 'true only if the whole suite has no failure the base does not have and no changed outcome left unexplained' },
    suite: { type: 'string', description: 'the suite line: failed, passed, skipped, xfailed, against the base' },
    done: { type: 'array', items: { type: 'string' } },
    open: { type: 'array', items: { type: 'string' }, description: 'what is not done, worst first' },
    report: { type: 'string', description: 'the path of the Closing section you wrote' },
  },
  required: ['head', 'green', 'suite', 'done', 'open', 'report'],
}

phase('Close')
const closed = await unit(() => step('w2close:close', `${HEAD('the closer of wave 2')}
Do these, in order, each proved before the next:

1. The merge fault. Eirdu, Carrier of Dawn (FBM) and Enduring Innocence (Duskmourn) each gain life twice at the merged head, because each carries a hand-rolled lifelink trigger and the engine now applies keyword lifelink read from rules text. Reproduce both first. Fix at the cause, as MTG-16's report names: delete the two hand-rolled triggers so the engine's lifelink does the work. Then search every card file for the same class (a hand-rolled lifelink or deathtouch damage trigger on a card whose text prints the keyword) and fix each one you can reproduce doubling. Add a regression test for the class, shown to fail before the fix.
2. The test expectations the units name ("What PLAN 4.2 gives..."): the five shockland tests (MTG-8), the five FBM cost tests (MTG-16), test_cursed_object_collection_menace_on_attach (ENG-ZONE). For each, read the unit's report or return, confirm the new behaviour is the intended one by its rule text, and change the expectation; if the behaviour is wrong, fix the source and say so.
3. PKM-2 (branch hd-w2/PKM-2 at 0e591a1c0, left out). Three verifiers found no defect in its code; it failed on its brief's proof 3b, a grep that prints deploy.sh:142's rsync exclude of codex-pokemon-strategy/scratch/. Ruling from the coordinator: that line is a deploy exclude, not a reference the unit was meant to remove, so the proof's wording was wrong and the unit stands. Check that its files are still disjoint from what is merged, merge it with --no-ff, run its own tests, and amend docs/draft-door/wave-2/PKM-2.md's proof 3b to say what the grep may print.
4. MTG-8 has no report file. Write docs/draft-door/wave-2/reports/MTG-8.md from its six commits and from what INTEGRATION.md records of its return, marked as written by the closer.
5. The recordings. For each of the ten client-state modes and the Depths event log: record to scratch, diff against the committed fixture, and sort every difference under the unit report that names it. Only when every difference in a mode is named, re-record that mode (python3 -m tests.server.snapshot_recorder <mode> --write). A difference no report names: find its cause, and either fix it or list it as a finding with its first differing path. Also settle the recorder's _cats_pile_edges handler that CATS-3 says changes nothing.
6. The whole suite and the client (tsc, vitest, build) on the result. The target is: every failure is one the base has, and every changed outcome is explained by a unit's report or by this closing. State the numbers.
7. Append a "Closing" section to docs/draft-door/wave-2/reports/INTEGRATION.md: what was fixed, the ruling on PKM-2, each recording and why it changed, the suite's numbers against the base, and what is still open for wave 3. Results first, plain words.

Do not merge into hd-bots and do not push hd-bots: that is the last step's, after the verifier.`, { schema: RESULT, phase: 'Close' }))
if (!closed) return finish({ closed: null })

phase('Verify')
const VERDICT = {
  type: 'object',
  properties: {
    holds: { type: 'boolean', description: 'true only if nothing below is a real defect of the closing' },
    findings: { type: 'array', items: { type: 'object', properties: { what: { type: 'string' }, proof: { type: 'string' }, worst: { type: 'integer', description: '1 small, 2 a real defect, 3 the suite or a game is broken' } }, required: ['what', 'proof', 'worst'] } },
    checked: { type: 'array', items: { type: 'string' } },
  },
  required: ['holds', 'findings', 'checked'],
}
const verdict = await unit(() => step('w2close:verify', `${HEAD('the independent verifier of the closing. You did not write it, and your job is to refute it')}
The closer reports: ${JSON.stringify(closed)}

Change no tracked file. Try to refute the closing, by running things, not by reading alone:
- Run the whole suite yourself at the closer's head and diff it against the base with suite_diff.py. Any failure the base lacks, or any changed outcome the Closing section does not explain, is a finding.
- For the lifelink fix: revert it in place (git apply -R, then git checkout --) and show the new regression test fails without it. Probe three other cards that print lifelink or deathtouch for a double or a missing effect.
- For each re-recorded mode: pick the three largest classes of difference and check each against the unit report said to name it. A difference recorded over that no report names is a finding.
- For each changed test expectation: is the new behaviour what the card's or the rule's text says? An expectation changed to match a bug is a finding.
- PKM-2: its tests pass at the merged head, and nothing it touches was changed by another unit.
- Play one game of two modes end to end against the bot through the server (start your own uvicorn from this worktree on a free port above 8200, and stop it by its pid when done): Finance (the stack and response fixes) and Depths (the bot acts in REGROUP). A game that cannot be finished is a finding.
Give each finding its proof (the command and what it printed) and how bad it is.`, { schema: VERDICT, model: 'opus', effort: 'high', phase: 'Verify' }))

phase('Land')
const landed = await unit(() => step('w2close:land', `${HEAD('the last agent of wave 2: you mend what the verifier proved, then land the wave')}
The closer reports: ${JSON.stringify(closed)}
The verifier reports: ${JSON.stringify(verdict)}

1. For each finding of the verifier's with worst 2 or 3: reproduce it, fix it at its cause with a regression test, or show with a run that it is not a defect. Worst 1 findings: fix the cheap ones, list the rest. If the verifier returned nothing (null), run the whole suite yourself and treat any failure the base lacks as a finding.
2. Run the whole suite and the client (tsc, vitest, build) again. Update the Closing section of docs/draft-door/wave-2/reports/INTEGRATION.md with the verifier's findings and what became of each.
3. Only if the suite has no failure the base lacks and no unexplained changed outcome: in ${W}/hd-bots (branch hd-bots; it has two dev servers running from it on 8130 and 5273, which you leave running), check the tree is clean, then git merge --no-ff hd-w2-all, run the suite there once more with the same tools, and git push -q origin hd-bots. If the suite is not green, do not merge: say exactly what stands in the way.
4. Write ${S}/hd/w2/wave-2-open-items.md: every open item for wave 3 that PLAN.md's waves 3 and later do not already name, one line each ending with the unit that found it, in the form of ${S}/hd/w2/wave-1-open-items.md.
Do not deploy anything.`, { phase: 'Land', schema: { type: 'object', properties: { merged: { type: 'boolean' }, hd_bots_head: { type: 'string' }, suite: { type: 'string' }, fixed: { type: 'array', items: { type: 'string' } }, open: { type: 'array', items: { type: 'string' } }, blocked: { type: 'string' } }, required: ['merged', 'hd_bots_head', 'suite', 'fixed', 'open'] } }))

return finish({ closed, verdict, landed })
