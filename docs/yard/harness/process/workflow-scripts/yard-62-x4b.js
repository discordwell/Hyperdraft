export const meta = {
  name: 'yard-x4b-contract-gaps',
  description: 'YARD harness unit X4b: what the mechanic contract\'s independent check found a second game cannot say yet: a module\'s value at the search\'s leaf, a module\'s action between fights, the text of a card a module fires, a fight screen free of the first game\'s parts, and the small verbs; built, then independently checked by writing the second game\'s shape against it',
  phases: [
    { title: 'Build', detail: 'one builder in the worktree yard-x4b' },
    { title: 'Check', detail: 'independent: the first cut of a row-and-noise mechanic played by the searching player, plants, push' },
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


// ---- yard-62: X4b, the mechanic contract's gaps, in the worktree yard-x4b (branch yard-x4b, cut from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-x4b`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders. Its engine reaches a game's own mechanic through a contract (yard/packages/core/src/mechanic.ts; docs/yard/harness/X4-contract.md; yard/notes/harness-X4.md is a game's mechanic stage step by step; yard/notes/harness-X4-check.md is the independent check: read all three whole, and the check's "recipe findings" 1 to 13 are this unit's list). The second game (id delve: no energy; a row of blocks a turn; cards laid into the row; one Work fires the row left to right; built things stand on their block; digging the seam's face for ore, which a forge between fights turns into card tiers; a risk module, noise, that bills later with arrivals) is building its modules on the contract now, and the owner has asked for both games to be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18 and 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by working round it). The check wrote a rough first cut of that mechanic (in its notes' tools folder) and found what the contract cannot say. Close those gaps, generally: the contract names no game.

Where: the git worktree ${T} (branch yard-x4b; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-x4b). Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes (the live run: read only; the second game's mechanic document is ${W}/yard-trunk-lanes/gameplay/docs/yard/delve/mechanic/synthesis.md, sections 6, 16 and 17 name its promises), and never edit yard/games/delve or yard/runs. The first game (Her Mark, id four-dollars) must play exactly as it does: the trace gate and the text digest prove it (the X4 notes say how the proof in the old shapes is run; another unit is retuning the first game's numbers and another is changing the sim's players (packages/sim turn-search, lookahead, eval, run-policy): keep your change to the leaf small and in one place, expect to merge theirs, and whichever lands second re-records the trace). Fetch and merge origin/yard-trunk before you finish. The machine is shared and its worker lock is often held by long simulations: at most 2 workers; a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test, and every new member of the contract a test that fails with it taken out. The repository is public: no keys or tokens. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

phase('Build')
const build = await unit(() => step('x4b:build', `${HEAD}

Your unit: X4b. Notes file: ${T}/yard/notes/harness-X4b.notes.md.

1. A module's value at the search's leaf (finding 1, the worst: the searching player cannot see a module's state, so on the first cut it never dug, and every fork about digging would measure nothing). Add the smallest member that lets a module say what its state is worth to the player at a leaf, the won leaf included, read by the sim's evaluation in one place beside the first game's own term, and by every player that searches (t2, the expert's turn search, lookahead). The first game's modules give it nothing new: its play is unchanged, proved. Prove the member on the contract's fixture mechanic (a player with it does the thing a player without it never does) and say how a game's author sets its size without tuning by win rate.
2. A module's action between fights (finding 2: the forge): listed on the board with a name and a price, applied, named in the observation and the text game, recorded and replayed like any action, and run under the same guard that keeps the risk module out of the defining module's state. The run layer of the first game is unchanged.
3. The text of a card a module fires (finding 3): one place a module gives a card's words at a tier, read by the observation, the text game's hand, the reward and deck views, the wiki's card page and the client shell's card, so no game writes its hand list by hand.
4. A fight screen free of another game's parts (finding 4, and 10): energy, the first game's Drunk and spend limit, and a case's steps print only for a game that uses them; a game with no pool to spend never shows a cost in energy or its refusal; a case may have no step. In the text game and in the observation the shell reads.
5. The small ones (findings 5 to 9): an enemy's operation that speaks to a module without a damaging hit; the verbs the first cut wrote by hand (an enemy made to hesitate, an arrival's weight); module data on content definitions (a card's kind, a case's seam, an enemy's nature); a starting tier on a deck's cards; a module's own words for its events in the text game.
6. The nits (11 to 13): an opening that reorders the draw pile is checked to keep the same cards; one key for one spend in the first game if it can be had without moving a recorded run, else say why not; a migration step that does not raise the schema fails instead of hanging.
7. The gate: the check registered for a game's mechanic stage (mechanic.contract) holds what is new where a break would be silent (a module whose leaf value writes state; a between-fight action that the risk module uses to write the defining module's state; a card with no words). Update docs/yard/harness/X4-contract.md and yard/notes/harness-X4.md (the stage's steps) to the contract as it now stands.
Finish: tsc clean (pnpm typecheck), the contract's tests, pnpm game for the first game at 2 workers green, the first game's play proved unchanged, yard ledger check. Say exactly what a game's mechanic stage now writes.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, leaf_value: STR, hub_action: STR, card_text: STR, screen_parts: STR, small: ARR, first_game: STR, stage_writes: ARR, not_run: ARR, open: ARR, commit: STR }) }))

phase('Check')
const check = build && await unit(() => step('x4b:check', `${HEAD}

You are the independent checker. You built none of this. Report: ${T}/yard/notes/harness-X4b-check.md (commit and push). Notes: ${T}/yard/notes/x4b-check.notes.md.

The builder says: ${cut(build.built, 2000)} Leaf value: ${cut(build.leaf_value, 500)} Between fights: ${cut(build.hub_action, 400)} Card text: ${cut(build.card_text, 300)} Screen parts: ${cut(build.screen_parts, 300)} Small: ${cut(build.small, 600)} First game: ${cut(build.first_game, 400)} Open: ${cut(build.open, 500)}

1. Take the first cut of the row-and-noise mechanic from the earlier check's tools (yard/notes/x4-check-tools/) into a scratch game folder of your own (never yard/games/delve), bring it onto the contract as it now stands using only the documents, and play it: 20 fights each by the greedy player and the searching player. Does the searching player now dig when digging is worth it and refuse when it is not? Does the forge between fights raise a card's tier, replay from a recorded run, and show in the text game? Does every card print its words? Does the screen say nothing of energy, Drunk, spend or steps? Each no is a finding, with the smallest change that would fix it.
2. Plant a fault for each new member and each new line of the gate (a leaf value that writes state; a between-fight action through which the risk module writes the defining module's state; a card with no words; an opening that drops a card; a migration that does not raise the schema): a check that stays green is a defect. Fix small ones with a test, report large ones.
3. The first game: the text digest against the trunk's, the trace proof, a schema-12 save loaded and played, pnpm game at 2 workers.
4. Fetch and merge origin/yard-trunk, rerun what the merge touches, push the branch, not the trunk.
Say plainly for the maintainer: can the second game's forks about digging and the forge be measured on this, and what is still open.`, { phase: 'Check', model: 'opus', schema: S({ played: ARR, plants: ARR, first_game: STR, defects: ARR, verdict: STR, open: ARR, commit: STR }) }))

return finish({ build, check })
