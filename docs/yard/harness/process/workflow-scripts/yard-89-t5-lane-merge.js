export const meta = {
  name: 'yard-delve-t5-lane-merge',
  description: "YARD, the second game: the slice stage's lane holds an earlier round's unmerged fixes and the trunk now holds the rebuilt mechanic; the trunk is merged into the lane by hand, keeping each earlier fix that still applies, then checked independently",
  phases: [
    { title: 'Merge', detail: 'the trunk into the lane, conflict by conflict, with the reason for each side kept' },
    { title: 'Check', detail: 'independent: each earlier fix still held or rightly dropped, the game loop green' },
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


// ---- yard-89: delve's T5 lane takes the trunk (the lane: yard-trunk-lanes/gameplay, branch yard/delve/T5)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const TRUNK = `${W}/yard-trunk`
const LANE = `${W}/yard-trunk-lanes/gameplay`
const SCR = `${W}/yard-trunk-lanes/delve/scratch/t5-lane-merge`
const HEAD = (seat) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD builds roguelike deckbuilders stage by stage (yard/harness). Its second game, delve (a block world: yard/games/delve), is about to run its slice stage T5 for an eighth round. The harness refused to launch it: "T5 does not launch: merging the trunk into its lane conflicts in yard/games/delve/mechanics/course/index.ts, yard/games/delve/mechanics/course/words.ts, yard/games/delve/mechanics/course/work.ts; the merge was undone and the lane is as it was. Merge it by hand in the lane with the subject \\"merge(delve T5): the trunk into the lane\\", then run advance again."

How it came to this. The lane ${LANE} (a git worktree on branch yard/delve/T5) holds one commit the trunk never took, 4124fcf00 "checkpoint(delve T5): T5 r6": the fixes a play round's fixer made to the game on the mechanic's FOURTH round (its report: ${TRUNK}/yard/runs/delve/results/T5/r6/p1/fixer.md and triage.md; findings F1 to F9, and the Ice Cave's Thaw). That play round then found the starter's scaler won every run, the run was sent back to the mechanic, and rounds 5 and 6 of the mechanic and a fourth build round (T4 r4: ${TRUNK}/yard/runs/delve/results/T4/r4/p0/, integrator.md, verifier.md, fixer.md, architect.md) rewrote the same files on the trunk (branch yard-trunk in ${TRUNK}). The trunk's side is the game's rules now. The lane's side is fixes to faults that players found; each either still applies to the new rules, is already mended another way on the trunk, or is moot because the thing it mended is gone.

Your seat: ${seat}. Scratch: ${SCR}/ (make it; nothing in /tmp). Notes: ${SCR}/notes.md, appended as you go; continue from it if it exists.
Rules: never git stash, reset --hard, clean or rebase; never stop a process you did not start; heavy runs with at most two workers (the machine is loaded: another game's job is running); no server on ports 4832 to 4870. Late notes for this game are ${TRUNK}/yard/runs/delve/late-notes.md (LN73 to LN108 are the newest and bind the result: read them).`

phase('Merge')
const merged = await unit(() => step('t5m:merge', `${HEAD('the merger')}

Do the merge in the lane, by hand:
1. Read the lane's commit (git -C ${LANE} show 4124fcf00 --stat, then each hunk), the fixer's report for what each hunk mends and which test holds it, and the trunk's current files and T4 r4's reports for what the rules are now.
2. In ${LANE}: GIT_LFS_SKIP_SMUDGE=1 git merge --no-ff --no-commit yard-trunk. Resolve every conflict, and read every file both sides touched even where git merged it cleanly (a clean textual merge can still be a wrong rule). The trunk's rules win wherever a lane hunk changes what a card or the course does; a lane hunk that mends a fault (a wrong word, a missing line, a crash, a number the play round sized such as the Ice Cave's Thaw) is carried onto the new code where the fault can still happen, and dropped where it cannot, with the reason written down. Keep every regression test the lane added that still names a true behaviour; rewrite one whose behaviour the new rules changed; delete one only when its subject is gone, saying so.
3. Before you commit: in ${LANE}/yard run pnpm install --frozen-lockfile if the lockfile moved, then pnpm typecheck (the game's client, games/delve/client, is known red on the trunk and is not yours: say what is red and that nothing else is), the game's own tests (node_modules/.bin/vitest run --project game games/delve/test, or as the lane's package.json names them), and pnpm game --game delve --workers 2. Green, or each red explained as the trunk's own with the proof (the same test red on a clean copy of the trunk).
4. Commit the merge with exactly this subject: merge(delve T5): the trunk into the lane. Body: one line for each lane fix (F1 to F9, the Thaw and any other hunk): carried, already mended on the trunk, or dropped, and why. Do not push (the harness's stage end does), and do not touch ${TRUNK}.
5. Write ${SCR}/merge.md: the table of lane fixes and what became of each, the files resolved, what you ran and its result, and anything the slice's play rounds should know (a fix you dropped that a player might meet again).
Return the table, what you ran, the commit, and what is left.`, { phase: 'Merge', schema: S({ commit: STR, fixes: ARR, ran: ARR, red: ARR, left: ARR, report: STR }) }))

phase('Check')
const checked = merged ? await unit(() => step('t5m:check', `${HEAD('the independent check')}

Another seat merged the trunk into the lane and committed it (its report: ${SCR}/merge.md; it returned: ${cut(merged, 3000)}). You did not do the merge. Check it:
1. The lane's head is a merge commit with the subject "merge(delve T5): the trunk into the lane", its second parent the trunk's head (git -C ${TRUNK} rev-parse yard-trunk), the tree clean, nothing pushed that should not be.
2. Against the trunk: git -C ${LANE} diff yard-trunk..HEAD -- yard/ should be only the earlier fixes carried. Read every hunk of it. Any hunk that changes what a card, the course, the noise or a foe does (and is not a fix the fixer's report names) is a fault: the trunk's rules are the game's. Any carried fix: confirm by its test, and by breaking it (revert the hunk in a scratch copy, see its test go red).
3. Each fix the merger dropped: confirm from the trunk's code that the fault cannot happen now, by trying to make it happen (a small test in your scratch copy). One that can still happen is a fault of the merge: carry it yourself, with its test, as a commit after the merge ("fix(delve T5 lane): ..."), and say so.
4. Run again, yourself: pnpm typecheck, the game's tests, pnpm game --game delve --workers 2. Say what is red and prove each red is the trunk's own.
5. Confirm the newest late notes are not contradicted by the lane as merged: Light the Room and Struck Lode are offered (LN78, LN80, LN92), no rule forbids a kill on the first Work (LN74), no test fails a road because copies do not lift it (LN75).
Write ${SCR}/check.md. Return: holds or not, each fault found and what you did about it, what you ran.`, { phase: 'Check', schema: S({ holds: STR, faults: ARR, ran: ARR, head: STR, report: STR }) })) : null

return finish({ merged, checked })
