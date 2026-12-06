export const meta = {
  name: 'yard-balance-forks',
  description: 'YARD phase 4b balance: maintainer rulings into the engine, bot calibration, then every design fork measured on paired seeds with a diagnosis of Act 1',
  phases: [
    { title: 'Rulings', detail: 'endless fights, loops, cold open rotation, bible sync', model: 'opus' },
    { title: 'Bots', detail: 'calibrate the search and run policy, fix the turn classes', model: 'opus' },
    { title: 'Forks', detail: 'one matrix script, dev then confirm seeds', model: 'opus' },
    { title: 'Diagnosis', detail: 'what is wrong with Act 1 and what to change', model: 'opus' },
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

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders, proven first on a film noir detective game set in Harrow, 1931. The owner wants a game that works and is fun on the first try, will not have time to playtest it, and has two standing complaints about earlier work: cards were samey, and mechanics did not do what their text promised. The deterministic TypeScript core, the full card and relic set, all of Act 1, search bots and a generated wiki exist in ${ROOT}/yard (read yard/README.md, then the parts of yard/DESIGN.md you need). The design is in ${BIBLE}: 01-mechanics.md (numbered rules, numbers, forks), 02-story.md, 03-build-and-evals.md, 04-cards-and-relics.md. At the start of this run: typecheck clean, 2,150 tests passing, wiki checks green.

Shared tree. Three other runs are editing ${ROOT}/yard at the same time: a balance run (core rules, sim, content numbers), a model-player run (protocol, a players package, the wiki), a client run (packages/client) and a read-only review. So:
- Edit only the paths your task names as yours. If you must change a file outside them, make the smallest change, and say so in your result.
- Commit only your own paths: \`git add -- <paths>\` then \`git commit -m "..." -- <paths>\`. If git reports index.lock, wait a few seconds and retry. Never run git stash, reset, checkout of files, clean, rebase or push.
- A test outside your paths may fail because another run is mid-change, and a module-resolution error may mean another run is installing packages. Rerun after a minute. Report a failure in someone else's path; do not fix it unless it is a one-line cause in your own change.
- Simulations: pass \`--workers 6\`, never more. The machine has 16 cores and is shared. Timing-sensitive tests can flake under load; rerun before believing a timeout.
- Keep progress in the notes file your task names (append as you go; if it exists, continue from it).
- Every real bug you fix gets a regression test. Mark anything the owner specified with a dated comment where the code encodes it (docs/yard/BRIEF.md lists the owner's asks).`

const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }, BOOL = { type: 'boolean' }, NUM = { type: 'number' }
const MINE = `Your paths: yard/packages/core, yard/packages/mechanics, yard/packages/sim, yard/packages/content-noir, ${BIBLE}/01-mechanics.md and 04-cards-and-relics.md, yard/DESIGN.md. The client run reads core's public API, so do not rename or remove an export; adding is fine.`

const result = await unit(async () => {
  phase('Rulings')
  const rulings = await step('rulings', `${HEAD}

${MINE} Notes file: yard/notes/balance-rulings.notes.md.

Integration left four holes that need a rule. The maintainer has ruled; build each, write its numbered rule in ${BIBLE}/01-mechanics.md as one plain sentence (new numbers at the end of the section, existing numbers stay), cover it with tests, and regenerate the wiki's rules data (\`pnpm --filter @yard/wiki rules\`, then \`pnpm wiki:check\`).

1. Fights that cannot end. Seeds 7000400, 7000651 and 7000858 (random decks, see yard/notes/integrate-4a.notes.md) reach a state where the deck can neither close the case nor lose. Ruling: from the 6th Heat turn on, Stalling (rule 153) is paid at the end of every enemy turn, whether or not an enemy is on the board. First measure, over 1,000 T2 runs and 1,000 greedy runs on the dev pool, how many encounters reach a 6th Heat turn at all. If more than 1 encounter in 200 does under T2, report that and use the smallest turn number that stays under it. The three seeds become regression tests that end. The screen shows it like any Stalling.
2. Loops. A thin deck with free draw cards can cycle forever, and with Combination that is unbounded damage (integrate-4a notes: Pick the Lock with Night Owl). Find every such loop: let a bot play with no cap on plays, flag any turn above 30 plays, and reduce each to the smallest set of cards and relics. Then (a) change the fewest cards so that no loop of 3 or fewer distinct cards and relics nets energy and cards at once, keeping each card's identity, and update part 4's table and text to match; (b) add an authoring lint that would have caught it; (c) add the engine rule "You can play at most 30 cards in one turn", shown on screen only from the 20th play. Report each loop found and what you changed.
3. The cold open. Rule 150 has no profile to read, so every run opens on the same case. Make the profile plain data passed to newRun ({ coldOpensSeen, runsPlayed, ... } as rule 150 needs). With a profile, rule 150 applies as written. With none, the cold open is chosen by a keyed roll on the run seed. The sim passes none.
4. Bible sync. Fold in what part 4 section 0 says part 1 still owes (rules 6, 10, 13, 21, 38, 156 and its three new rules; rule 146 gains ", unless its arrival names one"), section 6.5's Big Sal (a Goon comes in from the door; restate Incoming from the engine), story A1-2 the Anchor in 02-story.md if it states arrivals (friends arrive at closing time), and the hidden-intent sample in sim that forgets the previous pick (yard/notes/sim.notes.md), so "never twice in a row" holds in samples.

Then run \`pnpm typecheck\`, \`pnpm test\`, \`pnpm wiki:check\`, \`pnpm sim 2000 200\` and \`pnpm sim:coverage\`, and commit.`,
    { phase: 'Rulings', model: 'opus', schema: S({ built: ARR, loops_found: ARR, measurements: STR, tests: STR, unsettled: ARR, commit: STR }) })

  phase('Bots')
  const bots = await step('bots', `${HEAD}

${MINE} Notes file: yard/notes/balance-bots.notes.md. Read yard/notes/sim.notes.md and yard/notes/integrate-4a.notes.md first.

The balance numbers are only as good as the bots. Today: T2 turn search wins Act 1 86% of the time on Regular; greedy 6%; the run policy is an uncalibrated scorer (RUN_WEIGHTS); ten cards are never picked in 58 to 186 offers each (Inside Job, Paper Trail, Stakeout, Deduce, Ahead of the Story, Follow the Trail, Peephole, Con Artist, Double Dealing, Lucky Break) and ten are picked almost always, which may be the scorer and not the cards; 84% of turns are classed "close", which the bot's author says is an artifact of plans that differ only by hitting an equivalent enemy.

Do these, measuring before and after each on paired dev seeds with \`pnpm sim:ab --workers 6\`, and keep a change only if it holds on the confirm pool:
1. Run policy by lookahead. For a card reward, a relic choice, a lead and a Fence purchase, value each option by playing the next encounters with T2 on a few resampled futures (the P4 policy in the notes), at a cost that keeps a run under 6 seconds. Use it to learn what the cheap scorer gets wrong, then fix RUN_WEIGHTS so the cheap scorer agrees with lookahead on at least 80% of sampled choices. The cheap scorer stays the volume policy.
2. EVAL_WEIGHTS. Tune the leaf evaluation by self-play on dev seeds (coordinate search is enough), confirm on the confirm pool.
3. Turn classes. Merge plans that are equivalent up to symmetric targets before classing a turn, then set TURN_BANDS from the measured distribution of the value gap between the best and second-best distinct plans. Report the new forced, clear, close, trap shares.
4. Fork 9 and Fork 10 from the bible's section 9 (leaf spend scoring against full enumeration; greedy scry insertion against exact search). Report against their thresholds.
5. A skill dial. The fallible variant picks among plans within epsilon of the best. Report Act 1 win rate, HP at the boss and deaths per case at five epsilon values from greedy-like to full T2 on 500 dev seeds each, so a later step can match a dial setting to measured model players.
6. For each never-picked and always-picked card above, say whether lookahead picks it, and its forced-in and forced-out win change on paired seeds (--prefer, --omit). A card lookahead never wants and that lowers the win rate when forced is a card problem; list those for the designer.

Bots must still see only the observation and public samples; the hidden-state tests must pass. Run \`pnpm typecheck\` and \`pnpm test\`, and commit.`,
    { phase: 'Bots', model: 'opus', schema: S({ done: ARR, not_done: ARR, agreement: STR, turn_classes: STR, forks_9_10: STR, skill_dial: STR, card_problems: ARR, speed: STR, commit: STR }) })

  phase('Forks')
  const forks = await step('forks', `${HEAD}

${MINE} You also own yard/packages/sim/bin/forks.ts, yard/packages/sim/out/forks/ and yard/notes/forks.md. Notes file: yard/notes/balance-forks.notes.md.

Section 9 of ${BIBLE}/01-mechanics.md lists 13 forks, each with a default, alternatives, a measurement and a threshold. Measure forks 1, 2, 3, 4, 6, 7 and 8 on Act 1 as it stands. (9 and 10 were measured by the bot step: ${JSON.stringify(bots.forks_9_10).slice(0, 600)}. 5 and 11 need model players. 12 needs Hard and a frozen expert. 13 is the owner's.)

Build the lever: one script, \`pnpm sim:forks\`, that runs the whole matrix and writes a table per fork, so anyone can rerun it after a content change. Each arm is a tuning or content override (core has a \`tuning\` object for the spend limit, draw count, Hunch thresholds, the Floor, the Drunk threshold and the Heat offset; add a knob where an alternative needs one, behind the default). Each arm runs under two policies (T2 and a mid setting of the skill dial; the bot step reports: ${JSON.stringify(bots.skill_dial).slice(0, 500)}) and under each of the five archetype-forced decks where the measurement is per archetype, on paired dev seeds, with a 95% interval on every difference. Any arm that looks better than the default on dev is rerun on the confirm pool. Never touch the frozen pool.

For an alternative that needs new rules code (the other drafts' Drunk penalties in fork 3, the other Floors in fork 4; the drafts are in docs/yard/noir/drafts/mechanics-a.md and mechanics-c.md), build it only if it is under about 60 lines behind a knob; otherwise say so and measure the default alone against its threshold.

Write yard/notes/forks.md: per fork, the table, whether the default clears its threshold, and what you recommend with the evidence labelled measured or inferred. Do not change any default. The maintainer decides. Commit the script, the outputs and the report.`,
    { phase: 'Forks', model: 'opus', schema: S({ report: STR, per_fork: ARR, recommended_changes: ARR, not_measured: ARR, commit: STR }) })

  phase('Diagnosis')
  const diagnosis = await step('diagnosis', `${HEAD}

You change no code and no content. You own yard/notes/act1-diagnosis.md only. Use \`pnpm sim:runs\`, \`pnpm sim:ab\` and \`pnpm sim:forks\` with \`--workers 6\`, and overrides for what-if probes.

Act 1 is untuned. Targets (docs/yard/BRIEF.md section 5 and ${BIBLE}/03-build-and-evals.md): a competent first-timer survives Act 1 about 80% of the time and wins a whole run about 1 time in 4; skill must pay, so an expert should win most runs; no card is an always-pick and none is dead; the five archetypes should be within reach of one another; elites take 5 to 6 turns and the boss 8 to 10.

What the first numbers say: T2 wins 86% unforced; forced to one archetype it is boot 95%, key 83%, lips 76%, book 73%, lens 69%; two encounters do nearly all the killing (Twelve Dollars and a Watch, 28 HP lost on average; Big Sal's office, 25), while every normal and street case costs under 2 HP on average; the Peacoat kills 69 of 300 lens runs. The bot step's card findings: ${JSON.stringify(bots.card_problems).slice(0, 1500)}. The fork report is yard/notes/forks.md.

Diagnose before prescribing, and disprove each hypothesis cheaply with an override probe before you believe it. Answer with measurements:
1. Are normal cases too easy to matter (no attrition), or is the bot simply good? What does HP loss per case look like at the mid skill-dial setting?
2. Why do the two elites kill, by archetype: damage race, symbol demand, a specific intent? What is the smallest change to each that brings its death rate into line without making it a non-event?
3. Why is lens weakest and boot strongest: the cards, the cases' symbol mix, or Defeat steps favouring damage?
4. Which cards are dead or automatic for reasons of the card and not the scorer, and what one-line change would fix each while keeping it unlike its neighbours?
5. Does the act's HP curve leave real choices at Rest, Study and the Fence?

Write yard/notes/act1-diagnosis.md with a ranked list of proposed changes, each with its probe result on paired seeds, expected effect and risk. Label every claim measured, inferred or guess.`,
    { phase: 'Diagnosis', model: 'opus', schema: S({ report: STR, findings: ARR, proposed_changes: ARR, disproved: ARR }) })

  return { rulings, bots, forks, diagnosis }
})
return finish({ result })
