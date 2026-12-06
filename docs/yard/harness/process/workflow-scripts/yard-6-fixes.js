export const meta = {
  name: 'yard-review-fixes',
  description: 'YARD: the open findings of the 4a code review on the simulator, the bots and rule 129, each reproduced with a failing test before it is fixed, in its own worktree, then an independent check and a re-measure of what the fixes move',
  phases: [
    { title: 'Triage', detail: 'which findings still reproduce at head', model: 'opus' },
    { title: 'Fix', detail: 'measurement, then bots, then rule 129', model: 'opus' },
    { title: 'Check', detail: 'an independent reviewer and a re-measure', model: 'opus' },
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
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-fixes'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder (${ROOT}/yard; read yard/README.md and the parts of yard/DESIGN.md you need; the rules are numbered in ${ROOT}/docs/yard/noir/bible/01-mechanics.md). Its balance is set from simulation, and the owner's standing complaint about earlier games is that mechanics did not do what their text said. A code review (${ROOT}/yard/notes/review-4a.md, findings R1 to R43) found defects in the simulator's bookkeeping, in the bots and in rule 129 (each random roll comes from its own stream, so a choice never changes how an unrelated roll falls). Some were fixed since; the rest make the balance numbers less true than they look. This run closes them.

The open list: R3 and R42 (rule 129: the order of plays changes how a reshuffle falls; rolls drawn from a pool that earlier choices shrink, such as leads, Fence relics, elite and bonus relics), R10 (the lead table; partly fixed in 1ca345ca), R17 (the fire census counts unreachable content as started and fired), R23 and R39 (a day-11 case that pays no reward starts the boss in the same step and the harness books the boss fight under that case), R24 (the SPRT's two-sided alpha), R25 and R43 (T2's and C3's cached plan almost never matches because the key includes the redrawn unseen order), R26 and R40 (A/B "final HP" is read after the act-end heal), R27 (the relic table), R29 (C3 values a candidate that stops at a chance play over one fewer turn). Also two readings of the END TURN forecast that were never confirmed against the rules' wording: what "current Block" means in rule 154, and that a fleeing enemy is left out of Incoming (rule 47).

Where: the git worktree ${ROOT} (branch \`yard-fixes\`, a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run commands from its \`yard/\`). Work only there. The other worktree, ${MAIN}, is the main line: other runs are measuring on it and committing to it, and you never touch it. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-fixes\`.

Rules:
- Every defect gets a regression test that fails before the fix and passes after; show both. A fix goes to the first place the system went wrong, not to a guard downstream.
- The client and the bots see only the observation and public samples: the hidden-state tests must still pass.
- Simulations: \`--workers 4\`, never more; the machine is shared, and a timeout under load is rerun before it is believed. Dev seeds for work, the confirm pool to confirm, never the frozen pool.
- Where a rule's sentence and the engine disagree, the rule's number stays, its sentence is made exact, and the wiki's rules data is regenerated (\`pnpm --filter @yard/wiki rules\`, then \`pnpm wiki:check\`). The manual must stay under 12,000 words.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Label every claim measured, inferred or guess.`

const result = await unit(async () => {
  phase('Triage')
  const triage = await step('triage', `${HEAD}

Your task: find out which of the open findings still reproduce at this branch's head, and write the failing tests. You fix nothing. Notes file: ${ROOT}/yard/notes/fixes-triage.notes.md.

For each finding in the open list, read it in review-4a.md, then try to reproduce it at head. The bots, the forks matrix and the drinking rebuild all landed after the review, so some may be gone or changed in shape. For each: still present (write a test that fails now, marked \`it.fails\` with the finding's number so the suite stays green, in the package the fix belongs to), already fixed (name the commit and the test that covers it, or write the missing test, passing), or not a defect (say why). For the two forecast readings, state the rule's sentence, what the screen does, and whether a player would be misled.

Then say how much each open defect bends a number the balance work reads: measure where it is cheap (how many of 500 T2 runs book a boss fight under a day-11 case; how often T2's cached plan is used; how far "final HP" and HP at the last enemy's fall differ; how often a reshuffle's order differs between two orders of the same plays).

Commit the tests and the notes. Return the list with a verdict and a size for each.`,
    { phase: 'Triage', model: 'opus', schema: S({ still_present: ARR, already_fixed: ARR, not_a_defect: ARR, sizes: ARR, forecast_readings: ARR, commit: STR }) })

  phase('Fix')
  const measure = await step('fix:measurement', `${HEAD}

Your task: fix the simulator's bookkeeping. Your paths: ${ROOT}/yard/packages/sim (harness, metrics, tables, census, A/B statistics) and its tests and notes. Notes file: ${ROOT}/yard/notes/fixes-measurement.notes.md.

The triage found: still present ${JSON.stringify(triage.still_present).slice(0, 5000)}; sizes ${JSON.stringify(triage.sizes).slice(0, 3000)}.

Fix, of those still present: R23 and R39 (a boss fight is booked under its own name whatever step started it), R26 and R40 (report HP when the last encounter ends and before any heal, beside final HP, and make the A/B's headline the former), R24 (a true two-sided test at the stated alpha, or state the real alpha; show the false-positive rate by simulation under no difference), R27 (the relic table says what it can know: offered, taken given a choice, won when held against won when offered and not taken), R17 (the census counts content as started and fired only when a run could reach it). Turn each triage test from \`it.fails\` into a passing test. Then rerun \`pnpm sim 2000 200\`, \`pnpm sim:coverage\` and the forks script's default arms for Forks 1 and 7 on the same dev seeds, and report every headline number that moved and by how much.

Run \`pnpm typecheck\`, \`pnpm test\` and \`pnpm lint\`. Commit.`,
    { phase: 'Fix', model: 'opus', schema: S({ fixed: ARR, not_fixed: ARR, numbers_moved: ARR, tests: STR, commit: STR }) })

  const bots = await step('fix:bots', `${HEAD}

Your task: fix the bots' search. Your paths: ${ROOT}/yard/packages/sim (bot, search, eval, model) and its tests and notes. Notes file: ${ROOT}/yard/notes/fixes-bots.notes.md. The bookkeeping step before you reports: ${JSON.stringify(measure.numbers_moved).slice(0, 2500)}.

The triage found: still present ${JSON.stringify(triage.still_present).slice(0, 5000)}.

Fix, of those still present: R25 and R43 (the plan cache's key holds only what the player can see, so a plan made at the start of a turn is followed until something it did not expect is revealed; measure how often the plan is used before and after, the time per run, and whether T2's play changes) and R29 (a candidate that stops at a chance play is valued over the same horizon as one that ends the turn). These change how the bots play, so the balance numbers will move: measure, on 500 dev seeds paired, T2's and the mid dial's Act 1 win rate, HP when the boss starts and time per run before and after, and confirm on the confirm pool. If T2 gets weaker, the fix is wrong or the evaluation weights were fitted around the bug: say which, and refit only if the measurement shows the second (\`pnpm sim:ab\`, as ${ROOT}/yard/notes/balance-bots.notes.md did). A run must stay under 2.5 seconds for T2.

Turn each triage test into a passing test. Run \`pnpm typecheck\`, \`pnpm test\` and \`pnpm lint\`. Commit.`,
    { phase: 'Fix', model: 'opus', schema: S({ fixed: ARR, not_fixed: ARR, before_after: STR, tests: STR, commit: STR }) })

  const rules = await step('fix:rule129', `${HEAD}

Your task: make rule 129 true, and settle the lead table and the two forecast readings. Your paths: ${ROOT}/yard/packages/core, mechanics, content-noir, protocol and wiki, ${ROOT}/docs/yard/noir/bible/01-mechanics.md, ${ROOT}/yard/DESIGN.md. Notes file: ${ROOT}/yard/notes/fixes-rule129.notes.md.

The triage found: still present ${JSON.stringify(triage.still_present).slice(0, 5000)}; forecast readings ${JSON.stringify(triage.forecast_readings).slice(0, 2500)}.

1. R3: a reshuffle's result must not depend on the order in which the discard pile was filled. Shuffle from a canonical order of the pile (by card uid) with the keyed stream, so the same set of cards in the same encounter and shuffle count always falls the same way. Prove it with a property test: two orders of the same plays, same reshuffle.
2. R42: a roll that picks from a pool that earlier choices shrink (leads, Fence relics, elite and bonus relics, card offers) must not change other picks when the pool changes. Use stable sampling: give every candidate its own keyed number for that roll and take the best that are still eligible, so removing one candidate changes only the picks that would have been it. Prove it with a property test for each pool: remove one candidate that was not picked, and the picks are the same; remove one that was, and only its place changes.
3. R10: finish what 1ca345ca left, if the triage shows anything.
4. The forecast readings: where the rule's sentence and the screen differ and no player is misled, make the sentence exact; where a player would be misled, fix the screen and say so.
5. These change which cards and leads every seed sees, so every recorded example and seed-pinned test may move. Regenerate what is generated (wiki rules and examples, coverage baseline), and repair tests that pinned a seed's outcome by finding the seed again with the test's own finder where one exists; do not weaken an assertion to make it pass. Then run \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\`, \`pnpm sim 2000 200\` and \`pnpm sim:coverage\`, and report T2's win rate on 500 dev seeds before and after (it should not move beyond noise; if it does, find out why).

Commit.`,
    { phase: 'Fix', model: 'opus', schema: S({ fixed: ARR, not_fixed: ARR, rules_reworded: ARR, tests_repaired: ARR, before_after: STR, tests: STR, commit: STR }) })

  phase('Check')
  const check = await step('check', `${HEAD}

Your task: check the three fix steps without trusting them, then bring the branch up to date. Notes file: ${ROOT}/yard/notes/fixes-check.md (the report; commit it).

What they say they did. Bookkeeping: ${JSON.stringify(measure.fixed).slice(0, 2500)}. Bots: ${JSON.stringify(bots.fixed).slice(0, 2000)}; ${String(bots.before_after).slice(0, 1200)}. Rule 129: ${JSON.stringify(rules.fixed).slice(0, 2500)}; ${String(rules.before_after).slice(0, 800)}.

1. Rule 129 is the riskiest claim: derive for yourself, from the code and not from their notes, every place the engine takes a random number, and for each say what it is keyed by and whether any player choice that the rule calls unrelated can change it. Write your own probe (two runs that differ in one unrelated choice; compare every later roll) and run it over 300 seeds. Report any roll that moved.
2. For each fixed finding, read the regression test and break the fix on purpose (revert the one line): the test must fail. Report any test that still passes.
3. Hidden information: run the hidden-state and screen-truth tests, and check by your own probe that a public sample cannot tell two states that differ only in what the player cannot see.
4. Merge the main line into this branch: \`git merge hyperdraft-yard-design-64a80661\`. Resolve conflicts (the main line has been changing packages/client, tools/art and notes; a balance diagnosis there changes no code). Run the whole suite: \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\`, \`pnpm sim:coverage\`, \`pnpm client:build\`. Fix what the merge broke; report what fails on the main line alone. Do not merge into the main line yourself.
5. The numbers after everything: T2, the mid dial (epsilon 10) and greedy on 500 dev seeds: Act 1 win rate, HP when the boss starts, HP when the act's last encounter ends, time per run; against the same numbers at this branch's starting commit 16582ba1 (check it out into a scratch directory with \`git worktree add\` under your scratchpad, install, measure, and remove it; never run anything in the main line's worktree).

Return the report, every defect you found, and the head commit.`,
    { phase: 'Check', model: 'opus', schema: S({ report: STR, defects: ARR, rule129_probe: STR, numbers: STR, suite: STR, head: STR }) })

  return { triage, measure, bots, rules, check }
})
return finish({ result })
