export const meta = {
  name: 'yard-core-build',
  description: 'YARD phase 3: architect the TypeScript core, implement it in parallel by owned files, integrate until the wine cellar example passes, then verify independently',
  phases: [
    { title: 'Architect', detail: 'workspace, types, stubs, test harness' },
    { title: 'Implement', detail: 'one worker per owned set of files', model: 'opus' },
    { title: 'Integrate', detail: 'build, examples, property tests, text game' },
    { title: 'Verify', detail: 'independent replay and text audit, one fix round', model: 'opus' },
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

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders, proven first on a film noir detective game. This run builds the game's deterministic TypeScript core so the whole game is playable in text, with the owner's wine cellar encounter as the first executable example. The owner's bar: mechanics must work exactly as the rules say, because in the earlier HYPERDRAFT many did not.

Work in ${ROOT}, in the directory yard/. The design is fixed in ${BIBLE}/01-mechanics.md (the numbered rules, section 6 samples, section 7 playtest, section 8 operation vocabulary) and ${BIBLE}/03-build-and-evals.md (sections 1, 2 and 4). Read both. Do not write in the style of the Python code elsewhere in this repository, and do not import from it.`

const ARCH_SCHEMA = {
  type: 'object',
  properties: {
    design_doc: { type: 'string' },
    commit: { type: 'string' },
    typecheck_passes: { type: 'boolean' },
    units: { type: 'array', items: { type: 'object', properties: {
      key: { type: 'string' }, title: { type: 'string' },
      owns: { type: 'array', items: { type: 'string' } },
      brief: { type: 'string' } }, required: ['key', 'title', 'owns', 'brief'] } },
    notes_for_integrator: { type: 'string' },
  },
  required: ['design_doc', 'commit', 'typecheck_passes', 'units', 'notes_for_integrator'],
}
const UNIT_SCHEMA = {
  type: 'object',
  properties: {
    key: { type: 'string' },
    done: { type: 'array', items: { type: 'string' } },
    not_done: { type: 'array', items: { type: 'string' } },
    tests: { type: 'string' },
    contract_problems: { type: 'array', items: { type: 'string' } },
    rule_questions: { type: 'array', items: { type: 'string' } },
  },
  required: ['key', 'done', 'not_done', 'tests', 'contract_problems', 'rule_questions'],
}
const INT_SCHEMA = {
  type: 'object',
  properties: {
    commit: { type: 'string' },
    typecheck: { type: 'string' }, tests: { type: 'string' },
    cellar_example_passes: { type: 'boolean' },
    random_runs: { type: 'string' },
    microseconds_per_action: { type: 'number' },
    text_game_command: { type: 'string' },
    rules_not_implemented: { type: 'array', items: { type: 'string' } },
    bible_problems: { type: 'array', items: { type: 'string' } },
  },
  required: ['commit', 'typecheck', 'tests', 'cellar_example_passes', 'random_runs', 'microseconds_per_action', 'text_game_command', 'rules_not_implemented', 'bible_problems'],
}
const VER_SCHEMA = {
  type: 'object',
  properties: {
    cellar_matches_bible: { type: 'boolean' },
    defects: { type: 'array', items: { type: 'object', properties: {
      where: { type: 'string' }, rule: { type: 'string' }, expected: { type: 'string' }, actual: { type: 'string' }, repro: { type: 'string' } },
      required: ['where', 'rule', 'expected', 'actual', 'repro'] } },
    text_mismatches: { type: 'array', items: { type: 'string' } },
    rules_without_test: { type: 'array', items: { type: 'string' } },
    report: { type: 'string' },
    verdict: { type: 'string', enum: ['VERIFIED', 'NOT_VERIFIED', 'INCONCLUSIVE'] },
  },
  required: ['cellar_matches_bible', 'defects', 'text_mismatches', 'rules_without_test', 'report', 'verdict'],
}

const result = await unit(async () => {
  phase('Architect')
  const arch = await step('architect', `${HEAD}

Also read docs/yard/research/tech-core.md ("What this means for YARD") and docs/yard/research/wiki-and-executable-rules.md ("What this means for YARD").

Your job is the shape, not the logic. Other engineers will fill in the logic in parallel, each editing only the files you assign, so the types and function signatures you write are the contract between them. Get the data shapes right first.

1. Create a pnpm workspace at yard/ (Node 25 and pnpm 10 are installed; pin TypeScript, Vitest and fast-check to current stable versions that install cleanly here). Packages: core (no dependencies, no DOM or Node imports), mechanics-case and mechanics-drink or one mechanics package if the split would be artificial at this size (decide and say why), content-noir, protocol, and sim as an empty shell. Strict TypeScript everywhere.
2. In core, define: GameState (plain serializable data, including pending choices as data), RunState, the screens, Action and LegalAction, the event log types, the content schema (cards, relics, enemies with intent patterns, statuses, cases with steps, optional steps, Scene intents, rivals and Rewrites, leads, flags), the closed union of effect operations with typed selectors and value expressions covering section 8 of the mechanics bible, the registry by which each operation supplies one execute function and one text function, keyed random rolls (a hash of the run seed and a name, no stateful stream), and the signatures of step, legalActions and observe. Make illegal states hard to represent. Integer math only.
3. Define the executable example format: a starting state built from content plus a stated draw order, a list of actions, and typed checks. Write the wine cellar example from section 7 of the mechanics bible as data in that format, as a test that currently fails.
4. Write every function as a typed stub that throws "not implemented", so the workspace typechecks. Set up Vitest and fast-check with the property tests named in 03-build-and-evals.md section 4 Tier 0, written against the public functions and currently failing or skipped. Add a lint or test that fails if core uses Math.random, Date, or floating-point division in game math.
5. Write yard/DESIGN.md: the data shapes, why each is that shape, the module map, and how a rule number in the bible maps to code.
6. Split the remaining work into 5 to 7 units that can be implemented at the same time. Each unit owns a disjoint set of files (list exact paths; create the files as stubs now) and depends on the others only through the types and signatures you wrote. Suggested seams: the turn and damage engine with statuses; the operation executors with their text functions and the card text renderer; the case track with spending, Hunch, the Floor, optional steps, Rewrites and rivals; drink, the scry window and pairs; the run layer (days, leads, rewards, the Fence, Study, Rest, flags, difficulty); the noir starter content from bible section 6 with the four sample encounters; the protocol (observe as JSON and text, legal action names, computed consequences) with a command-line text game. Adjust the seams to your design. For each unit write a brief precise enough to implement from: the rule numbers it covers, the functions it must fill in, and the tests it must make pass.
7. Run install and typecheck. Commit yard/ with a message that follows the repository's style. Do not commit node_modules.

Append working notes to yard/notes/architect.notes.md and continue from it if it exists.

Return the design doc path, the commit hash, whether typecheck passes, the units, and notes for the engineer who will integrate.`, { phase: 'Architect', schema: ARCH_SCHEMA, effort: 'high' })

  phase('Implement')
  const built = (await parallel(arch.units.map((u) => () => step(`build:${u.key}`, `${HEAD}

An architect has already created the workspace, the types, the stubs and the tests, and split the work into units that are being implemented at the same time by different engineers. Read yard/DESIGN.md first. It is the contract.

Your unit: ${u.title}
Files you own, and may edit: ${u.owns.join(', ')}
Brief: ${u.brief}

Rules of the road:
- Edit only the files you own. If you need a change in a type or signature you do not own, do not make it: write the smallest workable version on your side and report the problem under contract_problems for the integrator.
- Other units' functions may still be stubs that throw. Test your own code with unit tests in your own files, using small hand-built states, so your tests do not depend on unfinished units.
- Implement each rule exactly as the mechanics bible numbers it, and cite the rule number in the test name that proves it. Every ordering rule (marked "(order)") needs a test that would fail if the order were different. Where a rule is silent or two rules conflict, do not guess silently: pick the reading closest to the text, implement it, and report it under rule_questions.
- Integer math only. No Math.random and no Date; random rolls use the keyed roll function.
- An effect's text and its execution live side by side. Never hand-write a card's rules text.
- Do not commit, do not run install or change dependencies, and do not touch files outside yard/.

Append working notes to yard/notes/${u.key}.notes.md and continue from it if it exists. Run your tests with the workspace's test command limited to your files before you finish.

Return your unit key, what is done, what is not done and why, the test results, the contract problems, and the rule questions.`, { phase: 'Implement', schema: UNIT_SCHEMA, model: 'opus', effort: 'high' })))).filter(Boolean)

  phase('Integrate')
  const integ = await step('integrate', `${HEAD}

An architect wrote the types and stubs, and ${arch.units.length} engineers filled in their units in parallel without seeing each other's code. Nothing has been committed since the architect's commit ${arch.commit}. Your job is to make it one working game core. Read yard/DESIGN.md, then the notes in yard/notes/.

The architect's notes for you: ${arch.notes_for_integrator}

What the engineers reported:
${JSON.stringify(built.map((b) => ({ key: b.key, not_done: b.not_done, contract_problems: b.contract_problems, rule_questions: b.rule_questions })))}
${built.length < arch.units.length ? `These units returned nothing and may be unfinished: ${arch.units.map((u) => u.key).filter((k) => !built.some((b) => b.key === k)).join(', ')}. Finish them.` : ''}

Do, in order, verifying each before the next:
1. Resolve the contract problems at the type level, then make the workspace typecheck.
2. Make every unit test pass. A test that fails because the code is wrong gets the code fixed. A test that is itself wrong gets fixed with a note saying which rule it misread. Never delete or skip a failing test to get green.
3. Make the wine cellar executable example pass exactly as section 7 of the mechanics bible states it: every draw, cost, symbol, hit and status. If the engine and the bible disagree and the engine follows the numbered rules, the bible's replay is wrong: record it under bible_problems and correct the example to what the rules produce, changing nothing else.
4. Make the property tests pass: replays match, state survives a JSON round trip, no card is lost, no state lacks a legal action until the run ends, every legal action steps without error, events add up to the new state.
5. Add a random-policy bot in sim and run at least 2,000 full encounters and at least 200 full runs across the content that exists, on different seeds. Fix every crash and every stuck state. Each mechanic's counter (steps filled, Hunch fired, pairs formed, Drunk reached 3, scry depth, Floor used, optional step filled, Rewrite fired, rival meter filled) must move above zero somewhere in those runs; a counter stuck at zero means dead code or dead content, so find out which and fix it.
6. Answer each rule question: implement the reading that fits the text, and list it under bible_problems so the design gets corrected.
7. Measure microseconds per action on one thread with a simple benchmark script, and add it to the workspace.
8. Make the command-line text game playable from start to finish through the protocol: a person or an agent sees the screen as text, sees the legal actions by name, and types a choice. Play the wine cellar by hand through it once.
9. Update yard/DESIGN.md where reality differs, add yard/README.md with the commands, and commit.

Append working notes to yard/notes/integrate.notes.md and continue from it if it exists.

Return the commit hash, the typecheck and test results as the tools printed them, whether the cellar example passes, the random-run counts and what they found, microseconds per action, the command that starts the text game, every numbered rule not yet implemented, and the bible problems.`, { phase: 'Integrate', schema: INT_SCHEMA, effort: 'high' })

  phase('Verify')
  const ver = await step('verify', `${HEAD}

The core has been built and its authors say it works (commit ${integ.commit}; text game: ${integ.text_game_command}). Your job is to find where it does not do what the rules say. You did not write it. Do not trust its tests: a test can be wrong or can pass without exercising the behaviour.

1. From the mechanics bible alone, work out by hand what the wine cellar encounter in section 7 must do under the numbered rules, turn by turn. Then play it through the command-line text game with the same draw order and compare every number.
2. For every sample card, relic and enemy in bible section 6: compare the text the engine generates with the bible's text, and then check by playing or by a small script that the effect does exactly that, including amounts and targets.
3. For each ordering rule marked "(order)" and each of rules 26 to 29, 33 to 45, 60 to 62, 80 to 94: build the smallest state that tells the right behaviour from the wrong one and run it through step. Write these as new tests in yard/packages/*/test/verify/ (new files only).
4. Try to break it: actions at the wrong time, empty piles, a full hand, a kill in the middle of a multi-hit, the last step filling mid-effect, Drunk at the cap, a Rewrite on a filled step, a save and load in the middle of a scry.
5. List the numbered rules for which you could find no test that would fail if the rule were broken.

Write yard/VERIFY.md with what you checked, each defect with its rule number, expected, actual and a reproduction, and the list from step 5. Create only that report and your new test files. Do not fix defects and do not commit.

Return whether the cellar matches the bible, the defects, the text mismatches, the rules without a test, the report path and a verdict. A verdict of VERIFIED needs zero defects.`, { phase: 'Verify', schema: VER_SCHEMA, model: 'opus', effort: 'high' })

  let fix = null
  if (ver.defects.length || ver.text_mismatches.length) {
    fix = await step('fix', `${HEAD}

An independent verifier checked the core (commit ${integ.commit}) against the rules and found problems. Read yard/VERIFY.md and the verifier's new tests under yard/packages/*/test/verify/.

Defects: ${JSON.stringify(ver.defects)}
Text mismatches: ${JSON.stringify(ver.text_mismatches)}

For each one, reproduce it first. Trace it to the first place the engine went wrong and fix it there; do not add a guard downstream. If the verifier misread a rule, say so and fix the verifier's test with a note. Keep the verifier's tests as regression tests. Then add tests for as many of these untested rules as you can, each one failing if its rule is broken: ${JSON.stringify(ver.rules_without_test.slice(0, 60))}

Run the whole suite, the wine cellar example and 2,000 random encounters again. Commit.

Return the commit hash, the typecheck and test results as printed, whether the cellar example passes, the random-run counts, microseconds per action, the text game command, every numbered rule still not implemented, and any bible problems you found.`, { phase: 'Verify', schema: INT_SCHEMA, effort: 'high' })
  }
  return { arch: { commit: arch.commit, design_doc: arch.design_doc, units: arch.units.map((u) => u.key) }, built, integ, ver, fix }
})

return finish({ result })
