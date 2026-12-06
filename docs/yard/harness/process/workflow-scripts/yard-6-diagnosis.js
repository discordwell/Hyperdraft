export const meta = {
  name: 'yard-act1-diagnosis',
  description: 'YARD Act 1 on the merged game: two independent diagnoses (by simulation and by reading the content against player logs), then an adversary that tries to refute each proposed change with a probe, and one ranked list for the maintainer',
  phases: [
    { title: 'Diagnose', detail: 'by measurement, and by content and player logs', model: 'opus' },
    { title: 'Refute', detail: 'each proposal probed on paired seeds', model: 'opus' },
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
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder set in Harrow, 1931 (${ROOT}/yard; read yard/README.md, then the parts of yard/DESIGN.md you need; the design is ${BIBLE}/01-mechanics.md, 02-story.md, 03-build-and-evals.md, 04-cards-and-relics.md; the owner's asks are ${ROOT}/docs/yard/BRIEF.md). The owner will not playtest it, so the numbers have to be right from measurement. Only Act 1 of three exists. This run says what is wrong with Act 1 and what to change, so the maintainer can rule before the changes are made and before Acts 2 and 3 are built on it.

The owner's targets (BRIEF section 5): a competent first-timer survives Act 1 about 80% of the time and wins a whole three-act run about 1 time in 4; skill must pay, so an expert wins most runs; health persists through the run; no card is an always-pick and none is dead; cards must not be samey; the archetypes should be within reach of one another. The design's own bands (bible part 1 section 3.3 and part 3): elites take 5 to 6 turns and the boss 8 to 10.

What is known (all on Act 1, Regular):
- Fifteen model players who had read only the manual (Haiku, Sonnet, Opus, Codex) played it as newcomers: 13 of 15 won (${ROOT}/yard/notes/tier2-pilot-1.md; their logs replay with \`pnpm play:session\`). Their balance notes: normal cases cost almost no HP, the elites and the boss carry all the risk, Hunch came mostly from three-symbol cards, the midpoint was free.
- Bots (${ROOT}/yard/notes/balance-bots.notes.md): the turn-search bot T2 wins 96%; a greedy bot also wins 96%; T2 made fallible by a dial (epsilon 0, 1, 3, 10, 30) wins 96.2, 96.4, 95.4, 89.6 and 65.8%. So survival barely separates a greedy player from a searching one. Forced to one archetype, T2 earlier won boot 95%, key 83%, lips 76%, book 73%, lens 69% (before the run scorer was refit; measure again).
- Forks (${ROOT}/yard/notes/forks.md): every default was kept. Flags: two cases (the Jungle under the Viaduct, Chalk on the Water Tower) make two thirds of all one-turn closes; under the weaker policy the lens deck fires Hunch on 4.2% of turns, the book deck has 30% zero-progress turns, and elites take 8 turns; Sleeve Card is spent in 3 of 4 of its Paired instances.
- Cards the bot step suspected (lookahead does not want them and forcing them lowers results): Con Artist, Ahead of the Story, Double Dealing, Peephole, Cold Feet, Rumor Mill. Never picked earlier: Inside Job, Paper Trail, Stakeout, Deduce, Follow the Trail, Lucky Break. T2's leaf gives no value to a Habit in play, so every Habit is underplayed by the bot: separate that from a weak card.
- Drinking was rebuilt today as the owner asked (play now, pay later: rules 165 to 174; ${ROOT}/yard/notes/drunk-verify.md): a bill of Blurred cards and a Reeling miss on the turn after drinking past 2. Measured there: Reeling costs about 2.3 damage per Reeling turn, under its fork's bar of 6; Black Coffee, Hair of the Dog, Sacramental Wine and Mean Drunk rarely fire for the bot.

Rules for this run:
- You change no code and no content. A what-if is a tuning or content override passed to the sim (\`pnpm sim:runs\`, \`pnpm sim:ab\`, \`pnpm sim:forks\`, \`node packages/sim/bin/<name>.ts\`; read yard/README.md and yard/notes/sim.notes.md for the flags; \`--bot p4\` is the lookahead bot). Use \`--workers 4\`, never more: the machine is shared, and other runs are editing yard/packages/client and yard/tools/art. Use the dev seed pool, confirm a finding you will rely on on the confirm pool, and never touch the frozen pool.
- Disprove a hypothesis cheaply before you believe it: a probe on paired seeds costs minutes. Before you trust a number, say what limits it (a 96% win rate cannot show a change under about 2 points; HP as the boss starts and deaths per case can).
- Label every claim measured, inferred or guess. Write for a maintainer who will read your file cold and rule on each proposal.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Commit only the files your task names: \`git add -- <paths>\` then \`git commit -m "..." -- <paths>\`. Never run git stash, reset, checkout of files, clean, rebase or push.`

const result = await unit(async () => {
  phase('Diagnose')
  const [bySim, byContent] = await parallel([
    () => step('diagnose:sim', `${HEAD}

Your task: diagnose Act 1 by measurement. You own ${ROOT}/yard/notes/act1-diagnosis-sim.md and the notes file ${ROOT}/yard/notes/act1-diagnosis-sim.notes.md. Another agent is diagnosing from the content and the players' logs at the same time; do not read its file.

Answer with measurements:
1. Who is the first-timer? Match a dial setting (or a mix) to the 15 model players on what can be compared: HP lost per case kind, turns per case, deaths and where, cards taken. Say how good the match is. Everything below is then read at three skills: that newcomer, the mid dial, and T2.
2. What does skill buy in Act 1 today, in HP as the boss starts, HP at the end of the act, and survival? Since health persists into Acts 2 and 3, what end-of-act HP gap between newcomer and expert would make skill pay over a whole run, and how far is Act 1 from it?
3. Attrition: HP lost per case, by case and by skill. Are normal cases too easy to matter, or does only careless play pay in them? Which cases are non-events (under 1 HP for everyone, closed in 1 or 2 turns) and which are spikes?
4. The two elites and the boss, by archetype deck: why does each kill (damage race, symbol demand, a specific intent), and what is the smallest change that brings each into the 5 to 6 and 8 to 10 turn bands at newcomer skill without making it a non-event for T2?
5. Archetypes: measure the five forced decks again with the refit scorer. Why is the weakest weak: its cards, the cases' symbol mix, or Defeat steps favouring damage?
6. Cards and relics: for every card and relic, pick rate when offered, and the paired effect of forcing it in and out (\`--prefer\`, \`--omit\`) on HP as the boss starts, under T2 and under the newcomer. List the always-picks and the dead ones, and for each say whether it is the card or the bot (a Habit the leaf cannot value, a card lookahead does want). Include the drinking cards and relics under the new bill.
7. The economy of the act: do Rest, Study and the Fence offer a real choice at each skill (how often is each taken, and what does forcing the other cost)?
8. Reeling: is a miss on the first Attack too light, and would "the first N Attacks miss, N your bill" or other chances do better by the fork's own measure? Probe with overrides if a knob exists; if none does, say what knob is needed.

Write ${ROOT}/yard/notes/act1-diagnosis-sim.md: the answers, then a ranked list of proposed changes, each with the probe that supports it on paired seeds, its expected effect at each skill, and its risk. Commit it with your notes file.`,
      { phase: 'Diagnose', model: 'opus', schema: S({ report: STR, findings: ARR, proposed_changes: ARR, disproved: ARR, commit: STR }) }),
    () => step('diagnose:content', `${HEAD}

Your task: diagnose Act 1 by reading it the way a designer and a player would. You own ${ROOT}/yard/notes/act1-diagnosis-content.md and the notes file ${ROOT}/yard/notes/act1-diagnosis-content.notes.md. Another agent is diagnosing by simulation at the same time; do not read its file. You may run the sim for a spot check (\`--workers 4\`), but your evidence is the content and the logs.

1. Read every Act 1 case, enemy, elite and the boss in packages/content-noir against the bible's numbers (part 1 section 3.3) and its own text, and play several yourself with \`pnpm play\` or \`pnpm play:session\` (the wine cellar, one street case, both elites, the boss), thinking as a newcomer and then as an expert. For each: what decision does it ask of the player, what does a careless player lose, and is there one obvious line?
2. Read the 15 model players' logs and reports from pilot 1 (${ROOT}/yard/notes/tier2-pilot-1.md says where they are) for what they found easy, automatic, confusing or dead: which cards they always took, which they never took and why they said so, where they lost HP, where they died, what they called free.
3. Read all the cards and relics (bible part 4 and the content) for the owner's two standing complaints: samey cards, and no always-picks. Group cards that play the same; name the ones a player would take every time and the ones nobody would take, with the reason in the card and not in a bot.
4. The act as a run: the leads that go cold, the four off-duty days, Rest, Study and the Fence, the midpoint. Where is there a real choice and where is the answer always the same?
5. The new drinking bill (rules 165 to 174) as a player meets it: when would you drink past 2, and is the Reeling miss felt?

Write ${ROOT}/yard/notes/act1-diagnosis-content.md: what you found, then a ranked list of proposed changes (to a case, an enemy, a card, a relic, a number or a rule), each with the evidence, what it should feel like after, and what could go wrong. Say which of the owner's asks each serves. Commit it with your notes file.`,
      { phase: 'Diagnose', model: 'opus', schema: S({ report: STR, findings: ARR, proposed_changes: ARR, commit: STR }) }),
  ])
  if (!bySim && !byContent) stop('diagnose', 'neither diagnosis finished')

  phase('Refute')
  const verdict = await step('refute', `${HEAD}

Your task: two agents diagnosed Act 1 independently, one by simulation (${ROOT}/yard/notes/act1-diagnosis-sim.md) and one from the content and the players' logs (${ROOT}/yard/notes/act1-diagnosis-content.md)${!bySim ? ' (the simulation diagnosis did not finish: its file may be missing or partial)' : ''}${!byContent ? ' (the content diagnosis did not finish: its file may be missing or partial)' : ''}. Try to refute each of their proposals, then write the one list the maintainer rules on. You own ${ROOT}/yard/notes/act1-diagnosis.md and the notes file ${ROOT}/yard/notes/act1-diagnosis.notes.md.

Their proposals, in brief. By simulation: ${JSON.stringify(bySim ? bySim.proposed_changes : []).slice(0, 7000)}. From the content: ${JSON.stringify(byContent ? byContent.proposed_changes : []).slice(0, 7000)}.

1. Merge the two lists: same change proposed twice, changes that conflict, and changes one diagnosis would not have guessed.
2. For each proposal that can be probed with an override, run the probe yourself on paired confirm seeds at three skills (the newcomer setting the simulation diagnosis chose, the mid dial, T2), and try to make it fail: does it help the newcomer and cost the expert nothing, or does it just make the act harder or easier for everyone; does it move the thing it claims; does it break a band (elite 5 to 6 turns, boss 8 to 10), an archetype, or another card. Default to refuted when the evidence is thin.
3. For proposals that cannot be probed (a new card text, a case's design), judge them against the owner's asks and the bible, and say what measurement would settle each after it is built.
4. Check the set as a whole: applied together (stack the overrides that exist), where do the three skills land on survival, HP at the end of the act, and turns per elite and boss? Is the newcomer near 80% survival with a clear HP gap to the expert?

Write ${ROOT}/yard/notes/act1-diagnosis.md for the maintainer: one table (change, evidence, probe result, verdict: do it, do not, or needs a decision, with the reason), then the detail, then what Acts 2 and 3 need from Act 1 (the HP a newcomer and an expert should carry out of it). Commit it with your notes file.`,
    { phase: 'Refute', model: 'opus', schema: S({ report: STR, do_it: ARR, do_not: ARR, needs_decision: ARR, combined_effect: STR, commit: STR }) })

  return { bySim, byContent, verdict }
})
return finish({ result })
