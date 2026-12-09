export const meta = {
  name: 'yard-first-game-one-tuning',
  description: 'The first game gets one tuning: the stronger one the owner played, dialled slightly down. Measure how the harness\'s players play it and which cards, powers, upgrades and rewards are over-tuned alone; design the dial; build it with the selector removed; an independent check with the players and planted faults',
  phases: [
    { title: 'Measure', detail: 'the players on the strong tuning, the owner\'s run, each card alone' },
    { title: 'Build', detail: 'one tuning, the dial, tests, records' },
    { title: 'Check', detail: 'independent: players before and after, plants, loops, push' },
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


// ---- yard-53: the first game's one tuning, in the worktree yard-tune (branch yard-tune, from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-tune`
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game (id four-dollars; a film noir roguelike deckbuilder; its story is being retitled Her Mark by another run) has two named tunings, loose and extra loose, chosen on the new-run screen as a variant. The owner played extra loose on 2026-12-08 and said (${MAIN}/docs/yard/BRIEF.md 5.19; quoted here, binding):
> All right we shouldn't have two selectors for "sort of more powerful" and "even more powerful." I tried the "even more powerful." I generally liked it. I think you're onto something. The only downside is that sometimes it feels a bit too OP. Feels like scaling grit is very very strong although I don't know. When I did it, and the double grit card, some cards are a little bit over-tuned by themselves and some of the powers feel strong. Also I found that when I was running, when I didn't have enough block, I kind of got my ass kicked so upgrades shouldn't necessarily be so big.
> The starting card upgrades, this just plays in. Two-card upgrades are already very powerful. Making the starting card upgrades double their effects is only adding fuel to that fire. I'm curious to see how your harness can play that mode. I feel like find the cards that are over-tuned by themselves and make them a little bit less so. Also consistent double card rewards for elites. We can have a strong reward or maybe a larger pool of cards but having two makes elites really good. I don't know. I'm just saying you might want to try. I think you should use the extra overtuned as a base and then dial it slightly down because that's easier than dialing up.
> [...] I like the regular and hard selections so just tune it a bit and get stat capture ready.
The maintainer's reading, which binds you: the game gets ONE tuning, extra loose dialled slightly down; the choice between tunings leaves the screen and Regular and Hard stay as the only choice. What to dial is found by measuring; his list (Grit that scales and the card that doubles it; cards too strong alone; some powers; the starting cards' upgrades, which stop doubling their effect; the elites' second card reward, tried as one stronger reward or a wider choice) is where to look first, and each is an example, not a number. What not to dial: he liked it, so the step is slight, and enemies stay as they are (a run short of Block was punished, and that is right). His earlier words still bind: tune on Hard against optimal play with Regular derived, do not nerf the best option for the sake of variety, build bold with steep costs rather than safety caps (BRIEF 5.10, 5.11); a design example is not exact numbers (5.9); "curious to see how your harness can play that mode" is a question you answer with numbers. The first game is to be finished, not grown: no new cards, no new systems.

Where: the git worktree ${T} (branch yard-tune, cut from the trunk's head; run commands from its yard/ folder; pnpm is installed; pictures are LFS pointers here: for any client build use YARD_ART_OUT=${ART}). Never run git stash, reset, clean or rebase. Two other runs will merge into the trunk while you work: the story rewrite (story strings, the intro, office and end screens, the wiki; branch yard-story) and the players (packages/sim's leaf and run policy, packages/discover; branch yard-w5), and both re-record the trace. Keep out of story strings, the client's stage and the players' code; change numbers and rules in the first game's content and tunings (packages/content-noir and wherever the variants are defined), the new-run screen's selector, and tests. The two loops (yard/loops/README.md): pnpm game must stay green. The machine is shared with four other runs: at most 3 workers for any sim, lab or soak; a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test. The owner's asks are marked in code with a dated comment (2026-12-08), never in player text. The repository is public: no keys or tokens in anything you write. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

phase('Measure')
const study = await unit(() => step('tune:measure', `${HEAD}

Your task: measure, then design the dial. You change no game code in this stage (lab scripts and notes only). Notes file: ${T}/yard/notes/one-tuning.notes.md. Deliverable: ${T}/yard/notes/one-tuning-design.md, committed and pushed (git push -u origin yard-tune).

1. The owner's run. ${MAIN}/yard/playtests/runlogs/ holds a new run of 2026-12-08 (r-5dd89281..., the long one, on extra loose) beside two older ones. Read it with the harness (yard owner-runs reads a run on the build that wrote it; point it at that folder): the route, each fight's HP lost, the deck and relics at each act's end, every card and upgrade taken and passed, the Grit he reached and what gave it, where he was hurt and why (the "not enough block" fights), and where a fight ended in two turns. Compare his choices with the expert's on the same states. This is the best evidence of what "too OP" felt like: name the turns.
2. How the harness plays that mode (his question). On extra loose, Hard and Regular, whole runs: each rung of the harness's players (the greedy line, the search tiers, the expert), win rate with an interval, HP at each act's end, the builds they end with (which archetypes, how much Grit, which powers), how often they take elites, the biggest turns. Say plainly whether the players find what he found (scaling Grit, the doubling card) or play something weaker, and what that means for trusting their numbers.
3. Each piece alone. With the strategy lab (packages/discover) and paired runs: for every card, its marginal value when added to the median deck at the point it is offered (and its upgrade's value), so a card over-tuned by itself stands out from its rarity's spread; the same for powers; the starting cards' upgrades as extra loose has them (doubled) against a plain step; the scaling of Grit (what a point is worth on turn 1, 3, 6 against Act 1, 2 and 3 enemies) and the card that doubles it; the elites' two card rewards against one, against one drawn rarer, against one from a wider choice (five shown, take one) and against a card plus an upgrade: route value and the share of runs that take every elite.
4. The design, in one-tuning-design.md: the dial, item by item, each with the measurement that names it, the number before and after, and what it does to the expert's Hard win rate and to the biggest turns. Rules: start from extra loose and move as little as fixes the named faults; trim the piece that is over its rarity's spread, never a whole archetype; a strong thing keeps its strength where it carries a cost; the starting upgrades stop doubling; the elites' reward is one of the forms above, chosen on the numbers (say which and why, and what was tried); enemies untouched unless a measurement of yours says a fight is now wrong. Give the target after the dial as numbers (the expert on Hard, the spread between rungs, Regular's step), and the two or three things you chose NOT to dial and why. List what moves in the wiki and which records (trace, digests) must be re-recorded.`, { phase: 'Measure', model: 'opus', schema: S({ owner_run: ARR, players_on_mode: ARR, overtuned: ARR, elite_reward: STR, design: ARR, targets: STR, not_dialled: ARR, open: ARR, commit: STR }) }))

phase('Build')
const build = study && await unit(() => step('tune:build', `${HEAD}

Your task: build the one tuning as designed. Read ${T}/yard/notes/one-tuning-design.md and one-tuning.notes.md first; append to the notes and continue from them if a build has started. First fetch and merge origin/yard-trunk into this branch if it has moved (take the trunk's side for story strings and for the players' code).

The design's summary: ${cut(study.design, 3500)} Elite reward: ${cut(study.elite_reward, 500)} Targets: ${cut(study.targets, 600)} Not dialled: ${cut(study.not_dialled, 500)} Open: ${cut(study.open, 500)}

1. One tuning: the game's default and only tuning is extra loose with the dial applied. The choice between tunings leaves the new-run screen and the fight bar's lone "+" goes with it; Regular and Hard stay. The variant mechanism stays in the engine for the harness's other games and tests, but the first game ships one; the old loose numbers are deleted, not kept behind a flag (git has them). A save from either old tuning still loads and continues on the one tuning: say how, with a test.
2. The dial, each item with a test that fails on the old number, and the owner's asks marked with a dated comment.
3. The wiki's numbers follow (it reads the content; prove it shows the one tuning's numbers and no second tuning). Card text and tooltips that state a number stay true (the Retainer tooltip that said 3 where the reward was 2 is a known fault: fix it with a test).
4. Re-record what the change moves (the trace, the behaviour and text digests, frames), each by its own command, and say which.
5. pnpm game green; pnpm gfx and gfx:input green for the new-run screen and the fight bar at 1440x900 and 1024x768 (YARD_ART_OUT=${ART}). Commit as you go and push.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, dial: ARR, changed_from_design: ARR, saves: STR, records: ARR, loops: STR, open: ARR, commit: STR }) }))

phase('Check')
const check = build && await unit(() => step('tune:check', `${HEAD}

You are the independent checker. You did not build this. Report: ${T}/yard/notes/one-tuning-check.md (commit and push). Notes file: ${T}/yard/notes/one-tuning-check.notes.md.

What the builder says: ${cut(build.built, 1800)} The dial: ${cut(build.dial, 2500)} Changed from the design: ${cut(build.changed_from_design, 600)} Saves: ${cut(build.saves, 300)} Open: ${cut(build.open, 500)}
The design's targets: ${cut(study.targets, 600)}

1. The players on the one tuning, whole runs, Hard and Regular, each rung, with intervals, beside the same numbers on extra loose before the dial (rerun a sample of the before yourself at the parent commit; do not copy the study's). Does the expert still beat Hard at about the design's target, is the step slight (he liked it), did the biggest turns come down, do elites still pay without every route taking all of them, is Regular's step from Hard sane? Replay the owner's own run's decisions as far as the new numbers allow and say where it would have gone differently.
2. For at least six items of the dial, plant the old number and see its test fail; plant one fault of your own in the save loading and one in the selector's removal. A check that stays green is a defect: fix small ones with a test, report large ones.
3. Play it: build the client with the real art, and in a real browser by mouse play Act 1 on Hard with a Grit build as the owner did. Is there one selector (Regular, Hard) and no trace of a second tuning on any screen, tooltip or wiki page? Does an upgraded starting card read and act as a plain step? Does an elite give what the design says? Frames in the report.
4. Fetch and merge origin/yard-trunk if it has moved, re-record what the merge moves, pnpm game green at 4 workers with a bench reading, the trace gate identical to the record, pnpm sim:coverage with 0 stalemates. Push the branch (not the trunk: the maintainer merges).
5. A build to play: in ${T}/yard run pnpm wiki:build, then YARD_ART_OUT=${ART} pnpm client:build, copy packages/client/dist/ to ${MAIN}/art-runs/yard-noir/review/play-build-one-tuning/ (make the folder; replace its contents if it exists) and write BUILT-FROM.txt there with the branch, commit and date. Do not serve it and touch no other folder under ${MAIN}/art-runs.
Say plainly, for the owner: what changed in five lines, each with its number before and after, and how the harness plays the mode.`, { phase: 'Check', model: 'opus', schema: S({ players: ARR, plants: ARR, defects: ARR, played: STR, loops: STR, for_owner: ARR, build_folder: STR, open: ARR, commit: STR }) }))

return finish({ study, build, check })
