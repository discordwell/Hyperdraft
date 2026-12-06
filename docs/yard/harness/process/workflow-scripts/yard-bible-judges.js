export const meta = {
  name: 'yard-bible-judges',
  description: 'YARD phase 2c: two panels of three judges score the mechanics and story drafts, pick a base and list grafts',
  phases: [
    { title: 'Judge', detail: 'three lenses per panel, independent' },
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
const DR = `${ROOT}/docs/yard/noir/drafts`

const SCHEMA = {
  type: 'object',
  properties: {
    scores: { type: 'array', items: { type: 'object', properties: {
      draft: { type: 'string' }, score: { type: 'number' }, best: { type: 'string' }, worst: { type: 'string' } },
      required: ['draft', 'score', 'best', 'worst'] } },
    base: { type: 'string' },
    why_base: { type: 'string' },
    grafts: { type: 'array', items: { type: 'object', properties: {
      from: { type: 'string' }, what: { type: 'string' }, why: { type: 'string' } }, required: ['from', 'what', 'why'] } },
    rejects: { type: 'array', items: { type: 'object', properties: {
      from: { type: 'string' }, what: { type: 'string' }, why: { type: 'string' } }, required: ['from', 'what', 'why'] } },
    defects: { type: 'array', items: { type: 'object', properties: {
      draft: { type: 'string' }, where: { type: 'string' }, defect: { type: 'string' } }, required: ['draft', 'where', 'defect'] } },
    forks_to_prototype: { type: 'array', items: { type: 'string' } },
    report: { type: 'string' },
  },
  required: ['scores', 'base', 'why_base', 'grafts', 'rejects', 'defects', 'forks_to_prototype', 'report'],
}

const PANELS = [
  { panel: 'mechanics', brief: '_brief-mechanics.md', judges: [
    { key: 'play', model: undefined, lens: 'the player. For each draft, imagine the tenth encounter of a run and the fourth run of the game. Is "fight or investigate" a real decision most turns, or does it collapse into a formula? Do the archetypes play differently? Are there game-changing cards and relics, or small numbers? Does it deliver each hook the owner asked for (BRIEF.md 1.4), and would the owner call it overcomplex?' },
    { key: 'proof', model: 'opus', lens: 'the referee. Replay each draft\'s paper playtest against its own numbered rules, line by line, doing the arithmetic yourself. Record every place a play breaks a rule, a rule is silent or ambiguous, two rules conflict, or a number in a table disagrees with the text. Then check each sample card, relic and enemy: can it be executed from its text alone, and does the text say exactly what it does? Finally run the numbers: with the starter deck, how many turns does a typical Act 1 case take, how much damage arrives, and does that fit the draft\'s own targets?' },
    { key: 'build', model: 'opus', lens: 'the engineer and the wiki editor. Which draft can be built as a deterministic core with a small closed vocabulary of typed operations (count the operations each needs and the cards that fall outside)? Which can a turn-search bot play at reasonable cost (use docs/yard/research/gap-search-bot-cost.md)? Which can be explained on a wiki in plain sentences with exact ordering rules (BRIEF.md 1.7)? Which gives the simulation the clearest things to measure, and which has hidden complexity that will surface as bugs?' },
  ] },
  { panel: 'story', brief: '_brief-story.md', judges: [
    { key: 'voice', model: undefined, lens: 'the reader. Which draft has a voice, a city and a cast you would want to spend ten hours with? Quote the best and worst lines of each. Judge the three acts, the twists, the bosses and the between-runs scenes as fiction, and judge the copy against docs/design/brand.md.' },
    { key: 'game', model: 'opus', lens: 'the game designer. Check every lead in every draft: do its steps read naturally as ordered symbols, does its text hint without stating, and can a combat deck and an investigation deck each find leads that suit them? Which draft survives a fourth trip through Act 1? Which story beats depend on mechanics, and are those mechanics cheap or expensive? Read the three mechanics drafts\' one-page summaries (section 1 of mechanics-a.md, mechanics-b.md, mechanics-c.md) so you know what an encounter is.' },
    { key: 'art', model: 'opus', lens: 'the art director and producer. Which draft gives the most drawable world: distinct districts as backgrounds, enemies recognizable in silhouette, a detective with a clear look, a third act that turns occult without needing a second art style? Count what each draft would cost in images (characters, poses, backgrounds, cards). Flag any content the owner would not want shipped, and say how to keep the pulp edge without it. Read docs/yard/research/art-pipeline.md for what the art pipeline can and cannot do.' },
  ] },
]

phase('Judge')
const out = await parallel(PANELS.flatMap((p) => p.judges.map((j) => () => step(`judge:${p.panel}:${j.key}`, `Read ${WORKER}/worker.md before anything else.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder. Three designers wrote competing ${p.panel} drafts from one brief. You are one of three judges. The maintainer will pick one draft as the base and graft the best parts of the others into it, then write the design bible. Your verdict decides what ships, so judge the drafts as they are written, not as their summaries promise.

Work in ${ROOT}. Read docs/yard/BRIEF.md (items marked "(owner)" are binding), then ${DR}/${p.brief}, then all three drafts in full: ${DR}/${p.panel}-a.md, ${DR}/${p.panel}-b.md, ${DR}/${p.panel}-c.md. Do not read the notes folder or any other judge's report.

Your lens, which the other judges do not share: ${j.lens}

Write your report to ${DR}/judge-${p.panel}-${j.key}.md (1,200 to 2,000 words): what each draft does best and worst through your lens, with section or rule numbers; the defects you found; which draft should be the base and why; what to graft from the others, each graft stated precisely enough to act on; what to reject even from the base; and which open questions only a prototype or simulation can settle. Prefer a clear verdict to a balanced one. Create no other files, edit nothing else, and do not commit.

Return your scores out of 10 with each draft's best and worst point, the base, why, the grafts, the rejects, the defects, the forks to prototype, and the report path. Name drafts as a, b or c.`, { phase: 'Judge', schema: SCHEMA, model: j.model, effort: 'high' }).then((v) => ({ panel: p.panel, judge: j.key, ...v })))))

return finish({ verdicts: out.filter(Boolean) })
