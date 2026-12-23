const meta = {
  name: 'evening-2',
  description: 'Twelve strangers on their second evening: is the third match still interesting, and are the first strangers\' findings gone',
  phases: [{ title: 'Play' }],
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
    ? agent(prompt, { model: 'opus', effort: 'xhigh', ...opts, label })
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

const T = { type: 'string' }
const S = (p) => ({ type: 'object', properties: p, required: Object.keys(p) })
const L = { type: 'array', items: T }
const SEEN = S({ another_match: { type: 'string', enum: ['yes, at once', 'maybe', 'no'] }, why: T, was_the_third_match_different: T, how_the_deck_changed_your_play: T,
  the_loss_you_understood: T, cards_always_or_never_played: T, best_moment: T, earlier_findings_still_there: L,
  findings: { type: 'array', maxItems: 5, items: S({ weight: { type: 'string', enum: ['stops-play', 'spoils-it', 'small'] }, what: T, how_to_see_it: T, proof: T, cause: T }) },
  one_change: T })
const C = '$LEAD'
const play = (g) => step(`second-evening:${g.id}`, `You are a person who plays card games well and is hard to please. Last night you played one match of "${g.id}" and liked it. Tonight you have forty minutes and want to find out whether there is more to it: does the third match still surprise you, does another deck make you play another way, do you lose for reasons you can name and could do better? Play it in a real page and answer that honestly.

First read ${C}/BUILDERS.md (the tools and what good means here) and the files in ${C}/reference/owner-memory/ (whose taste you stand in for). Do not read the game's code, notes or handbook, nor what the stranger before you wrote, until you have played; afterwards you must, see below.

The build is served for you on a rented machine: address http://127.0.0.1:8141 as seen from machine ${g.w}. Do not build it, change nothing in any worktree, start no server. Work in your own new folder ~/lab/evening-2/${g.id}: write small scripts there that import { open } from '~/tools/browse.mjs' (it opens a real page with a 60 ms delay on the line, sizes 'desk' and 'phone', shot(name), problems()), and run them there with \`$LEAD/bin/far -w ${g.w} node ./x.mjs\` (the folder travels there and ./shots comes back; look at the pictures with Read). One browser at a time: the machine is measuring decks beside you, so slow drawing is the machine's fault and not the game's. A match lives on the server, so each script can open its page /play/<id> again and go on. Play decision by decision with a picture at each new kind of moment; once you know the page, a script may make several moves you have already decided on. ${g.id === 'draft' ? 'The door is /draft/draft: draft the packs yourself, build the deck, and play its matches; draft another way than the first pack suggests.' : `The door is /draft/${g.id}. Take decks the page does NOT offer first.`}

Play three whole matches as somebody who wants to win: the first on Hard at desk size (1728 by 934) with a deck that is not the one offered; the second on Hard with a deck that wants to win another way, on ${g.phone ? 'a phone (390 by 844)' : 'the desk again'}; the third again with the deck you liked better against a third deck, using what you learned. If you run out of time, two matches played well are better than three hurried ones; say so.
While you play, ask at each of your turns: was there a real choice, with two moves a good player could defend? Note the turns that had none. Does the game ever choose for you, show offers one after the other that could stand side by side, or make you take something that hurts without asking? Is a preview ever untrue? Is there a card you were glad to draw every time, or one you never wanted? When you lost, did you see why, and would you do something else tomorrow?

When you have played, read ${C}/reports/evening/${g.id}.md, what the stranger of this afternoon found, and look in the page at each of their findings: is it gone? "earlier_findings_still_there" lists only those you saw again, with proof (an empty list is the hoped-for answer).
New findings need proof too (a picture under ~/lab/evening-2/${g.id}/shots, or the match id and the step). At most five, the one that most kept you from another match first; leave out what a player would not notice; do not repeat what ${C}/reports/${g.seven ?? g.id}.seven.md already says plainly, unless it spoiled your evening. If it is good, say so: an empty list is a fine answer. "one_change" is the single thing that would make this deeper without a new rule. For "cause" look into the code of ~/wt/evening after you have played (read only), and name file and line if you found it.
Append what you find as you go to ${C}/reports/evening-2/${g.id}.md, so that nothing is lost. Name whole paths in rm and never use a wildcard or a variable in it; never stop a process you did not start. What you return is read by the lead: facts, short.`, { schema: SEEN, phase: 'Play', effort: 'high' })

// Three lanes, one stranger on each machine at a time: the machines are measuring decks.
const lane = async (games) => { const out = []; for (const g of games) { const r = await unit(() => play(g)); if (r) out.push({ game: g.id, ...r }) } return out }
const seen = await parallel(args.lanes.map((games) => () => lane(games)))
return finish({ seen: seen.filter(Boolean).flat() })
