export const meta = {
  name: 'yard-bots-blind-spots',
  description: 'YARD: fix the simulated players blind spots the Act 1 diagnosis found (Habits never played, stalling on steps whose fill brings enemies, a card scorer that skips a fifth of the pool), commit the fight-by-fight measuring tool, add the Reeling knob, recalibrate the newcomer on the fixed simulator, then an independent check and a new baseline',
  phases: [
    { title: 'Tools', detail: 'the fight-by-fight tool, the Reeling knob, the incoming lint', model: 'opus' },
    { title: 'Bots', detail: 'the fight evaluation, then the run scorer and its refit command', model: 'opus' },
    { title: 'Calibrate', detail: 'the newcomer and the skill presets against the model players', model: 'opus' },
    { title: 'Check', detail: 'an independent check, the merge and the baseline', model: 'opus' },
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
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-bots'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder (${ROOT}/yard; read yard/README.md and the parts of yard/DESIGN.md you need; the rules are numbered in ${ROOT}/docs/yard/noir/bible/01-mechanics.md). The owner will not playtest it, so its balance is set from simulated players, and Act 1 is about to be retuned from their numbers. A diagnosis of Act 1 found that several of those numbers are the simulated players' blind spots, not the game. This run removes the blind spots and leaves a baseline the retuning can trust.

Read first, in ${ROOT}/yard/notes: act1-diagnosis-sim.md (sections 1, 6, 7 and "What limits this report"), act1-diagnosis-content.md (its findings on dead spends and card picks), balance-bots.notes.md (how the bots and the first scorer refit were made), fixes-check.md (what the last fix run changed: the plan cache made the mid dial stronger, so every skill-dial number before it is stale). Then, read only, ${MAIN}/yard/notes/act1-diagnosis.notes.md: a third agent is still refuting the two diagnoses there, and its "Batch 2" section shows the stalling artifact with exact overrides.

The blind spots (each measured in those files):
1. T2's fight evaluation gives a Habit in play no value: T2 plays 0% of ten Habits and 4-11% of five more, while the same evaluation with a fallible dial plays them 25-60% of the time.
2. The one-turn evaluation will not fill a case step whose fill brings enemies, and will not empty the board while steps remain, so the board sits empty until Stalling (the rule that punishes an empty board past Heat) kills a full-HP player: every T2 death in the Jungle under the "ja" override, and T2's boss deaths with the Ragman left at 1-3 HP for ten turns.
3. The evaluation rates enemy statuses and card draw above what they are worth in a damage race (Get Under His Skin, Make the Connection, Clear Your Head, Dig Up Dirt cost T2 HP when taken), and may under-price the drinking bill when Rosa's Tab is held.
4. The run scorer takes 20 of the 100 reward cards at 5% or less at every skill and 12 more under 12%, among them cards the model players took often (Deduce, Jimmy, Night Owl, Bluff) and cards that measure well when forced in (Applejack, Needle Beer, Fire Escape, Spit on Your Hands, Cheap Shot, Jimmy). It scores every relic the same, never visits the Fence as T2, Studies four times a run where the players Studied once, and refuses an elite under 91% HP by a fixed rule.
5. The newcomer the targets are written for was calibrated before the last fix run as "N4" (T2, fallible 4, run policy study=7.5 rest=20) against 14 model-player runs (${ROOT}/yard/playtests/pilot-1/*/log.jsonl). That calibration is stale, it used a scratch tool, and it missed the players' Big Sal turns (7 against 9-12), their lead count and their card picks.

Where: the git worktree ${ROOT} (branch \`yard-bots\`, a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run commands from its \`yard/\`). Work only there. ${MAIN} is the main line and ${ROOT}/../yard-fixes belongs to another agent: read them if you must, never write or run anything in them. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-bots\`.

Rules:
- The game does not change in this run: no card, enemy, case or economy number moves. The simulator, its bots and tools change; the core changes only where a task says so, and then the default behaviour stays the same.
- Every blind spot gets a test that fails before the fix and passes after, written on behaviour a reader can see (T2 plays this Habit in this fixture; T2 fills this step under this override), not on a weight's value. A fix goes to the first place the bot went wrong, not to a special case for one card or one case: the retuning will add cards, enemies and cases, and the bots must read those from the content's data as they read today's.
- The bots see only the observation and public samples: the hidden-state tests (packages/sim/test/hidden-twins.test.ts, the protocol truth tests) must still pass.
- Simulations: \`--workers 4\`, never more; the machine is shared and often loaded, and a timeout under load is rerun alone before it is believed. Dev seeds for work, the confirm pool to confirm, never the frozen pool. Every comparison pairs runs by seed and gives a 95% interval. A T2 run stays under 2.5 seconds.
- A number you report says what limits it and is labelled measured, inferred or guess.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.`

const result = await unit(async () => {
  phase('Tools')
  const tools = await step('tools', `${HEAD}

Your task: the measuring tools the retuning will lean on, before any bot changes. Notes file: ${ROOT}/yard/notes/bots-tools.notes.md.

1. The fight-by-fight tool. The sim diagnosis measured with a scratch driver (its notes file act1-diagnosis-sim.notes.md says where: \`a1/drive.ts\` and \`a1/work.ts\` under a session scratchpad, one JSON row per run with per-encounter HP, turns, damage by enemy and intent, the turn each step filled, deaths and where; plus its calibration and card-arm scripts). Find them if they still exist and read them; then build the same thing properly in packages/sim as a committed command (\`pnpm sim:fights\`), with tests: per case and case kind at any bot and override, HP lost (mean, median, P90), median turns, share closed in one turn, deaths, damage by source (each enemy intent, Heat, Stalling, the bill), the turn each step filled, the share of turns that made no progress, the share of an elite's turns with a Defeat step current, off-duty actions per run, act damage, HP as the boss starts and after the boss fight, and a paired mode (\`--a\`, \`--b\`, same seeds, differences with 95% intervals per fight). It reads everything from the events \`step\` returns, as the fixed harness does. Check it against the diagnosis's tables on today's content (the dev base rows in act1-diagnosis-sim.md section 3 were made before the last fix run, so T2 rows should agree within noise and the fallible rows may not; say what you see).
2. The Reeling knob (a core change with the default unchanged). Today \`enc.turnState.reeling\` is a boolean the first miss clears (packages/core/src/engine/encounter.ts). Add a tuning field (for example \`reelMisses: "first" | "bill" | "all"\`: the first Attack misses; the first N Attacks miss, N the bill; every Attack misses while Reeling) with "first" the default, tests for each reading, and the observation and forecast telling the truth under each (what the screen says will miss must be what misses). The rule's sentence in the bible and the wiki stays as it is while the default stands.
3. The incoming lint. content-noir/test/lints.test.ts lint 8 reads the incoming damage shown at the start of turns 1-3 with the player spending nothing, so it cannot see enemies that arrive when a step fills. Add the reading the retuning needs beside it, without failing today's content: the worst incoming over the first turns when each step fills at the earliest turn a player could fill it, reported per case, and say which of today's cases would fail the bible's bands under it.
4. Skill presets. Running a named skill today takes a flag string. Add \`--skill <name>\` to the sim commands reading one table in the sim package (expert = T2; mid = T2 fallible 10; newcomer = today's N4 flags for now, marked provisional; greedy), so later steps change one table.

Run \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\`. Commit. Return what you built, how the tool's numbers compare with the diagnosis's, and anything the diagnosis's scratch tools did that you left out.`,
    { phase: 'Tools', model: 'opus', schema: S({ built: ARR, compare: STR, left_out: ARR, tests: STR, commit: STR }) })

  phase('Bots')
  const leaf = await step('leaf', `${HEAD}

Your task: blind spots 1, 2 and 3, in the fight search and its evaluation (packages/sim: bots, encounter search, eval, model). Notes file: ${ROOT}/yard/notes/bots-leaf.notes.md. The tools step built: ${JSON.stringify(tools.built).slice(0, 2500)}.

For each blind spot, first reproduce it as a failing behaviour test, then find why the search prefers what it prefers (print the values of the competing plans at the decision), then fix the cause:
1. Habits: a Habit in play is worth what it will do over the turns the fight has left, read from the Habit's own triggers and effects in the content's data and an estimate of the turns left, not from a per-card table. After the fix T2 should play a Habit when a strong player would (early in a long fight) and not when one would not (the turn the case closes). Report the play rate of every Habit before and after at T2 and at the fallible dial, and what each Habit now does to act damage when forced in (\`--prefer\`), on at least 100 seeds each for the six most played.
2. Stalling and arrivals: the search must see what an empty board and an unfilled step cost over the turns ahead, and that filling a step is progress even when its fill brings enemies. Reproduce with the refuter's arms (the "ja", "jb" and "wav" overrides in ${MAIN}/yard/notes/act1-diagnosis.notes.md Batch 2; and T2's boss fights that end with the Ragman at 1-3 HP for ten turns). After the fix no skill should lose more than a trace of HP to Stalling in those arms, and the arms should then show what the arrivals themselves cost: report it per skill. Decide whether this needs a deeper search at such decisions or a better evaluation, by trying the cheaper one first and measuring.
3. Statuses, draw and the bill: measure whether the evaluation over-values enemy statuses and draws (the four cards above, forced in and out) and whether the bill term with Rosa's Tab makes the bot over-drink (Reeling share and deaths with and without it, clustered by seed). Refit only what the measurement shows is off, with \`pnpm sim:ab\` as balance-bots.notes.md did, and show the refit on the confirm pool.

Then the whole picture, on 500 dev seeds and 200 confirm seeds, paired with this branch's start (954bee49) at expert, mid and the provisional newcomer: Act 1 wins, act damage, HP as the boss starts, per-fight HP and deaths at the elites and the boss, time per run. T2 should be no weaker anywhere; if it is, the fix is wrong or a weight was fitted around the old behaviour: find which.

Run \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`. Commit.`,
    { phase: 'Bots', model: 'opus', schema: S({ fixed: ARR, not_fixed: ARR, habits: STR, stalling: STR, statuses_and_bill: STR, before_after: STR, tests: STR, commit: STR }) })

  const scorer = await step('scorer', `${HEAD}

Your task: blind spot 4, the run policy (card rewards, relics, the Fence, off-duty days, which leads to follow), and a refit that can be run again. Notes file: ${ROOT}/yard/notes/bots-scorer.notes.md. The fight step reports: ${JSON.stringify(leaf.fixed).slice(0, 2500)}; ${String(leaf.before_after).slice(0, 1500)}.

1. A refit command. The retuning will change cards, cases and the economy many times, and after each change the run policy must be refit or its numbers describe the old game. Build one command (for example \`pnpm sim:fit\`) that makes the labels by lookahead (for a decision, play each option forward with the fight bot over paired seeds and score what follows: survival first, then act damage), fits the policy's terms to them, writes the fitted table as a file the bots load, and prints how well the fit predicts held-out decisions. It must be resumable, say how long it takes at 4 workers, and work on overridden content (\`--content\`, \`--tuning\`). The terms read features from the content's data (what a card does, its cost, its symbols, the deck it joins, HP, gold, day, what the board offers), not card names, so a card written tomorrow gets a sensible score before any refit.
2. With it, fix what the diagnosis found: the 32 cards the scorer almost never takes (for each, say after the refit whether lookahead agrees it is weak in Act 1, which is the card's fault, or disagrees, which was the scorer's); relics scored by what they do; the Fence visited when gold buys something worth a day; Study, Rest and the Fence chosen from the state (HP, deck, gold, days left) with no fixed rule such as "no elite under 91% HP" unless lookahead supports it.
3. Report, at expert and mid on 500 dev seeds paired with the start of your step: wins, act damage, off-duty actions per run, pick rates that moved by more than 20 points, and forced decks (boot, key, lens, book, lips) against the natural deck: the natural drafter should no longer lose to every forced deck.

Run \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`. Commit.`,
    { phase: 'Bots', model: 'opus', schema: S({ built: ARR, fixed: ARR, not_fixed: ARR, card_verdicts: ARR, before_after: STR, fit_cost: STR, tests: STR, commit: STR }) })

  phase('Calibrate')
  const calib = await step('calibrate', `${HEAD}

Your task: blind spot 5. Say who the newcomer is on the fixed simulator with the fixed bots, as a named preset the retuning will tune to. Notes file: ${ROOT}/yard/notes/bots-calibrate.notes.md. The fight step: ${String(leaf.before_after).slice(0, 1200)}. The scorer step: ${String(scorer.before_after).slice(0, 1200)}; the fit costs ${String(scorer.fit_cost).slice(0, 300)}.

The players are the 14 counted runs in ${ROOT}/yard/playtests/pilot-1 (read FROZEN and the sim diagnosis's section 1 for which count and what was parsed; note the pilot build was 41e8f213, before the drinking bill). From their logs take, per run: HP lost and turns per encounter by case kind, deaths and where, off-duty choices, leads followed, cards taken and skipped, and in fights what you can read of how they play (Habits played, drinks taken, spends against plays, turns to kill Big Sal).

Fit a newcomer that matches them on what decides Act 1, and say how good the match is on each line with the players' own standard errors: survival; HP lost at normal cases, each elite and the boss; turns at each; off-duty mix; leads followed; and card picks (the run policy has terms now: a newcomer's draft can differ from the expert's in a way fitted to the players' takes, for example weighting what a card says it does over what lookahead says it is worth). The fight side is the fallible dial unless something else fits better; the last fix run halved the fallible picks per turn, so the old epsilon values are not comparable. Play the players' own seeds (101 to 104) with many salts, and the dev pool for volume.

Then write the presets table (\`--skill newcomer\`, \`mid\`, \`expert\`, and a \`careless\` one clearly below the newcomer) with one paragraph each on what it is and what it is fitted to, replace the stale dial table in balance-bots.notes.md with a pointer, and give the Act 1 baseline for each preset on 500 dev seeds and 200 confirm seeds with the fight-by-fight tool: wins, act damage, per-case table, off-duty mix. Say plainly what the calibration cannot know (14 runs on 4 seeds by model players is about plus or minus 15 points of survival; no human is in it).

Run \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`. Commit.`,
    { phase: 'Calibrate', model: 'opus', schema: S({ newcomer: STR, match: ARR, presets: ARR, baseline: STR, limits: ARR, tests: STR, commit: STR }) })

  phase('Check')
  const check = await step('check', `${HEAD}

Your task: check the four steps without trusting them, bring the branch up to date, and write the baseline. Notes file and report: ${ROOT}/yard/notes/bots-check.md (commit it).

What they say they did. Tools: ${JSON.stringify(tools.built).slice(0, 1500)}. Fight evaluation: ${JSON.stringify(leaf.fixed).slice(0, 2000)}; ${String(leaf.stalling).slice(0, 800)}. Run policy: ${JSON.stringify(scorer.fixed).slice(0, 2000)}. Calibration: ${String(calib.newcomer).slice(0, 1200)}.

1. The riskiest claim is that the bots now read new content from its data and not from what today's cards and cases happen to be. Test it yourself: with \`--content\` overrides or a scratch content file, add a Habit, an Attack and a scry card no bot has seen, an enemy that arrives when a step fills, and a relic; then show from decisions (not weights) that the fight bot plays the Habit when it should, fills the step, and that the run policy gives each new thing a score a strong player would not laugh at, before any refit. Report each that fails.
2. For each fixed blind spot, read its behaviour test and break the fix on purpose: the test must fail. Report any that still passes.
3. Overfitting: the evaluation and the policy were refit on dev seeds. Compare dev and confirm for every headline number; a gap beyond the pool-to-pool noise the diagnosis measured (about 5 points of newcomer survival) is a finding.
4. Hidden information: the hidden-state and screen-truth tests, and the twins probe (packages/sim/test/hidden-twins.test.ts) over the new evaluation and policy: 0 differences.
5. Merge: \`git merge yard-fixes\` (another agent is fixing two rule-129 keys there, F1 card identity and F2 enemy identity; merge whatever its head is, and say whether packages/sim/test/rule129-probe.test.ts still has \`it.fails\` cases), then \`git merge hyperdraft-yard-design-64a80661\` (the main line: client, art and notes). Resolve conflicts. Run the whole suite: \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\`, \`pnpm sim:coverage --workers 4\`, \`pnpm client:build\`. Fix what the merges broke. Do not merge into the main line yourself.
6. The baseline after everything, with the fight-by-fight tool, at each preset on 500 dev and 200 confirm seeds: wins, act damage, HP as the boss starts and after the boss fight, the per-case table, off-duty mix, Habit play rates, time per run. Then rerun the refuter's arms (the content boss "bcon140", "elint", the "ja" and "wav" arrivals; overrides in ${MAIN}/yard/notes/act1-diagnosis.notes.md) at each preset on 100 paired seeds, and say for each whether the diagnosis's reading still holds under the fixed bots.

Return the report, every defect you found, and the head commit.`,
    { phase: 'Check', model: 'opus', schema: S({ report: STR, defects: ARR, new_content_probe: STR, baseline: STR, arms_rerun: STR, suite: STR, head: STR }) })

  return { tools, leaf, scorer, calib, check }
})
return finish({ result })
