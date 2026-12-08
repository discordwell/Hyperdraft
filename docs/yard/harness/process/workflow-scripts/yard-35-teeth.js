export const meta = {
  name: 'yard-act1-teeth',
  description: 'YARD Act 1, the holes the final check and the five breakers found in the bold retune: a boss whose danger the player can decline, long fights with no teeth, elites that are death and not a chosen risk, spikes that rarely arrive on loose; designed, built with probes first, measured on Hard, then checked independently by play',
  phases: [
    { title: 'Design' },
    { title: 'Build', detail: 'probes first, then measured on Hard' },
    { title: 'Check', detail: 'independent, by measurement and by play' },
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


// ---- yard-35: Act 1 teeth, on yard-core2
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const C = `${W}/yard-core2`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game, Four Dollars, is a film noir roguelike deckbuilder. The owner played it on Hard and asked for it bolder (${MAIN}/docs/yard/BRIEF.md 5.10 and 5.11, binding; read 5.8 to 5.15). A retune built that for Act 1 as two tunings, loose and extra loose, and its final check and five players who tried to break it found what is still wrong. Read first: ${C}/yard/notes/act1-tuned.md (the check: its target table, its open list), break-owner.md, break-unlucky.md, break-spike.md, break-multi.md, break-bleed.md, tune-extra-loose.notes.md (its open list: "a fix needs a mechanic, not a number: a tooth that reads Block, or a fight that grows each turn the room is not cleared"), tune-cards.notes.md, and ${C}/yard/notes/owner-late-notes.md (it outranks this brief; read it again before you finish).

What is wrong, in the owner's terms:
1. The boss's danger can be declined. The Ragman hardens only when the step Read the debts fills, and a player can leave it unfilled at no cost (in Sorkin's Vault at none at all); his Foreclose does nothing once the 8-HP Debtors die. Four of four runs by one breaker held it; bosses cost 2 to 14 HP. And a Block-and-draw deck outlasts him: 11.5 turns for 12.8 HP, the last third a chore. The owner: "games are meant to feel like you're breaking the game a little bit" and "you need to both allow for bolder play and plan for bolder play". Outlasting a boss forever at no risk is the conservative play winning; the answer is never a cap on the player's Block or Habits, it is a fight that asks more the longer it runs and a boss whose worst is not the player's to switch off, both shown to the player before they bite (the owner reads by eye: an intent, a counter, a tell).
2. Elites are death, not a chosen risk. A route through every elite survives 22% on loose and 19% on extra loose against 90% and 97% for the safe route; Big Sal on day 2 kills 55 to 72% of decks that meet him; and the survivors' builds are barely better. The owner: "Strong decks take more risk and gain more power"; snowballing is the genre, and what must not happen is that only the luckiest runs get through. An elite should be a bet a strong player takes when the deck is ready and is paid for.
3. On loose the spike rarely arrives: a deck holds its power before the boss in 5 to 10% of runs (The Long Con: 8 of 19,200 Act 1 offers), against 47% on extra loose. The owner: "there's nothing that feels like it's going to absolutely pop off and make your power level really spike. Like a demon form". Both tunings must let a run find its engine during Act 1; extra loose stays one step beyond loose ("make it loose ... additionally go and make it extra loose").
4. Smaller: growth for the day buys nothing in ordinary cases; Regular sits 10 points over Hard on loose (the owner: Regular is a small step from Hard); the fight tool's expert stalls in the Ledger Cage farming Ragpickers with Lead Pipe (a bot defect: fix with a behaviour test); no numbered rule says a scry that reveals no card fires no "whenever you scry" (two players expected Dead to Rights' Grit: decide the rule in the player's favour or say it in the rule, and note that the client branch owns the scry rules 85 to 90, so keep that change to one sentence and one line of engine).

How to judge: tune on Hard against the strongest play you can find (the committed lines and the breakers' builds, not only the expert preset, which drafts no engine), Regular derived after. The bands in the notes (boss 8 to 10 turns and 15 to 22 HP, elites 5 to 6 turns, and the like) are the maintainer's proposals, not the owner's words: use them as a sketch of the shape, and where they fight the owner's words the words win. Do not make the game safer for the player or flatter: no cap whose only job is safety, no weakening the best option to raise another's pick rate. Hard on the build the owner played was "well-tuned" over three acts and close at the final boss; Acts 2 and 3 are not here, so judge Act 1 by what it asks and by the build that leaves it.

Where: the git worktree ${C} (branch yard-core2; run from its yard/; Act 1 only lives here). Commit as you go by named paths and push (git push). Never git stash, reset --hard, clean or rebase. Another run is merging this branch at d4c8900f into the trunk right now: keep changes to content (packages/content-noir), its tests, rules text and notes where you can; if you must add engine state, say so loudly in your result (the save schema then moves at the join). Sims at 6 workers at most. Gates: pnpm game; pnpm game:soak for loose and with --tuning extra-loose; the trace gate re-recorded with --write when a rule or a number changed, saying why; pnpm sim:coverage. Every real defect gets a regression test; the owner's asks are marked in code with a dated comment (2026-12-06), never in player text. Text is the mechanic: every card, enemy and step does what its words say and says what it does. A cheap probe (an override, a forced build, 100 fights) before any build: disprove the idea in minutes before spending hours on it. The repository is public: no hostnames, addresses, keys or account names. Write plainly: the result, not the story of finding it.`

const run = async () => {
  phase('Design')
  const design = await step('teeth:design', `${HEAD}

Your task: the design. Write ${C}/yard/notes/teeth-design.md and commit it. For each of the four items: two or three candidate mechanics from how other deckbuilders do it (the retune's survey is tune-research-bold.md: Spire's elites paying a relic, bosses with enrage and scaling, Monster Train's and others'), a probe for each that you run now (overrides and forced builds on Hard, the committed lines and the breakers' builds as pilots), what the probe showed, and the one you choose with its numbers for loose and for extra loose. A chosen mechanic is in the game's own fiction (Harrow 1931: debts, the ledger, the Ragman's pickers; Big Sal's office), is shown to the player before it bites, and changes what a strong player does, not only what the fight costs. Say what you rejected and why. Say what a player will see on the screen that is new, so the client can be asked for it.`,
    { phase: 'Design', model: 'opus', schema: S({ file: STR, chosen: ARR, probes: ARR, rejected: ARR, client_asks: ARR, engine_state: STR, commit: STR }) })

  phase('Build')
  const build = await step('teeth:build', `${HEAD}

Your task: build the design and measure it. Notes file: ${C}/yard/notes/teeth.notes.md (append as you go; continue from it if it exists).

The design (${C}/yard/notes/teeth-design.md): ${cut(design.chosen, 4000)}. Probes: ${cut(design.probes, 2000)}. Engine state it needs: ${cut(design.engine_state, 500)}.

Build it for both tunings with tests (each fails on the old content), the rules text and the wiki examples that state the changed numbers, and the client's asks appended to ${C}/yard/notes/gameplay-client-asks.md under a heading "Teeth (2026-12-07)". Fix the fight tool's stall with a behaviour test. Then measure on Hard, confirm pool, both tunings, paired with the content before your change: the expert, the owner's deck, each committed line, the breakers' builds fight-only against each elite and the boss (turns, HP, best turn, how often the boss's worst acts, how often a fight reaches turn 12), the every-elite and timed-elite routes against the safe route (survival and the build that leaves, on the bench), how often a run holds its power before the boss, Regular against Hard. Where the design's number is wrong, change the number and say so; where the mechanic is wrong, say so and build the runner-up. All gates green; commit and push.`,
    { phase: 'Build', model: 'opus', schema: S({ built: ARR, numbers_loose: STR, numbers_extra: STR, changed_from_design: ARR, client_asks: ARR, engine_state: STR, open: ARR, tests: STR, commit: STR }) })

  phase('Check')
  const check = await step('teeth:check', `${HEAD}

Your task: an independent check by measurement and by play. Report: ${C}/yard/notes/teeth-check.md (commit, push). You fix only what says less than its mechanic; you report the rest.

The builder says: built ${cut(build.built, 2500)}; loose ${cut(build.numbers_loose, 1500)}; extra loose ${cut(build.numbers_extra, 1500)}; changed from the design ${cut(build.changed_from_design, 800)}; open ${cut(build.open, 1000)}.

1. Play, in the text game (pnpm play:session; the turn record is play:session turns), on Hard: on each tuning one run built to outlast (Block and draw, two Filing Systems if offered) and one built to break (the strongest engine you are offered), and take an elite early in one of them on purpose. Try to decline the boss's danger the way break-unlucky did. Say for each: did the long fight ask more as it ran, was that shown before it bit, did the elite feel like a bet, did the run find its engine, what was the biggest turn, and whether it felt like breaking the game a little or like solving it.
2. Measure on fresh seeds (not the builder's): the four items' numbers, and try to break the new mechanics on purpose (a deck that ignores the new tooth; a deck that farms it; an infinite). Mutation: break each new mechanic in a scratch copy and count the tests that fail.
3. The owner's words, one row each (5.10 and 5.11's sentences, and the four items above): met, partly or not, with the number or the turn that shows it.
4. All gates.`,
    { phase: 'Check', model: 'opus', schema: S({ report: STR, owner_table: ARR, played: STR, defects: ARR, open: ARR, suite: STR, head: STR }) })
  return { design, build, check }
}

const result = await unit(run)
return finish({ result })
