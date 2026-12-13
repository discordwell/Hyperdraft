export const meta = {
  name: 'yard-x4c-contract-asks',
  description: 'YARD harness unit X4c: what the second game\'s mechanic stage asked of the harness: a card\'s tier in the game\'s own word, an operation that mends an enemy, a module\'s say when a room is cleared, the game\'s status table in the client template\'s fold, the wiki\'s tiers, and a rest day that never ends; built, then independently checked on the second game as it stands',
  phases: [
    { title: 'Build', detail: 'one builder in the worktree yard-x4c' },
    { title: 'Check', detail: 'independent: the second game read through each new member, plants, the first game unchanged, push' },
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


// ---- yard-66: X4c, the asks delve's T4 left with the harness, in the worktree yard-x4c (branch yard-x4c, cut from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-x4c`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders. Its engine reaches a game's own mechanic through a contract (yard/packages/core/src/mechanic.ts; docs/yard/harness/X4-contract.md; yard/notes/harness-X4.md, harness-X4b.md and harness-X4b-check.md: read them whole). The second game (id delve, in yard/games/delve: no energy; a row of blocks; one Work fires the row; ore dug from a seam; a forge between fights that raises a card's tier, whose tiers have names: slate, bluesilver, salt-iron, roots-metal; a risk module, noise, that brings arrivals) has just built its modules on that contract, and its mechanic stage left asks with the harness. The owner has asked for both games to be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18 and 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by working round it in the game). Close the asks, generally: the contract names no game, and each new member is optional so the first game states none of them.

The asks, word for word, are in ${W}/yard-trunk/yard/runs/delve/asks.jsonl (ids T4-tier-word, T4-mend-enemy, T4-won-fight, T4-fold-scaffold, T4-fold-client; read each whole). The reports that raised them are ${W}/yard-trunk/yard/runs/delve/results/T4/r2/p0/verifier.md and fixer.md; the earlier check's open list is the last section of yard/notes/harness-X4b-check.md.

Where: the git worktree ${T} (branch yard-x4c, cut from the trunk after the second game's mechanic stage ended; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-x4c). Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes (the live run: read only), and never edit yard/runs. In yard/games/delve you may change only what an ask names as waiting on the harness (a todo that becomes a real example, a stand-in that becomes the contract's member), each such change small and listed in your report; the game's rules and numbers are not yours. The first game (Her Mark, id four-dollars) must play and read exactly as it does: the trace gate and the text digest prove it (the X4b notes say how each is run, and how to run the trace in lock-free shards when the worker lock is full). Another unit is retuning the first game's numbers and another is building screenshot readers under yard/harness/readers: stay out of both. Fetch and merge origin/yard-trunk before you finish. The machine is shared and its worker lock is often held by long simulations: at most 2 workers; a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test, and every new member of the contract a test that fails with it taken out. The repository is public: no keys or tokens. Player-facing words are plain and name no rule numbers. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

phase('Build')
const build = await unit(() => step('x4c:build', `${HEAD}

Your unit: X4c. Notes file: ${T}/yard/notes/harness-X4c.notes.md. Report: ${T}/yard/notes/harness-X4c.md.

1. A card's tier, read right (T4-tier-word; also the X4b check's open item on the "+" mark). Today every tier above 0 is "upgraded" and prints "+", so a game whose cards start above tier 0 shows its whole starting deck as upgraded, and a card raised twice reads the same as one raised once. Wanted, in one place that every reader uses (the observation's card face, the text game's names in packages/protocol/src/names.ts and narrate.ts, the row names in core's observe, the wiki, the client template's card): the mark counts tiers above the game's starting tier, and a module may give a tier its own word (a card then reads by that word, with no "+"). The first game reads exactly as now. Decide the smallest shape, say what you rejected, and show the second game's hand, forge offer and narration reading by tier.
2. An operation that mends an enemy (T4-mend-enemy): the smallest one beside the player's heal: an enemy mends itself or another enemy of its fight (the boss from a tender), with its forecast on the intent, its narration, its event, and the searching players reading it through the state as they do any enemy operation. Then the second game's waiting example for it (games/delve/test/kit.test.ts, an it.todo) becomes real, if the game's document says exactly what it is; if the document leaves a number open, leave the todo and say what is missing.
3. A module's say when a room is cleared (T4-won-fight): today the chassis ends a cleared room before any module can act, so a module cannot bring in what it had told. The smallest change to the contract that lets the risk module (or the defining one) answer at that check, under the same guard that keeps the risk module out of the defining module's state, with a bound so a room cannot be held open for ever (the gate checks the bound). The first game's rooms end exactly as now. Then the second game's fork won-fight can state its second arm: wire the arm's switch only if it is a tuning switch already named in the game's forks file; otherwise write exactly what the game's next stage does to wire it.
4. The game's status table in every fold (T4-fold-scaffold, T4-fold-client): core's foldEvents takes the game's status table; the client template (harness/scaffold/client/engine.tsx), the shell's bench engine and the first game's client timeline fold without it. Pass it in all three, with a test on a fixture game that has a status of its own (a fight's start and an arrival show that status, not the classic four). The first game's client is otherwise not to be changed, and its tests stay green.
5. The wiki (the X4b check's open item): a card's page lists the module's words for every tier up to the game's top tier, named as item 1 names tiers, and shows no cost column for a game with no energy pool; its text check reads module-worded cards by the module's words.
6. A rest day that never ends: the second game's fixer reports that an off-duty Study with studyUpgrades 0 never ends the day (packages/core/src/run/off-duty.ts). Reproduce it, fix it at its cause, regression test.
7. The nits the X4b check listed: the cleared-room lines cite rule numbers and say "passed" (player words name no rule numbers; the room's word is the game's); every fight prints "Window: empty" for a game that has no window; no test holds the module value inside the won leaf's target; no test holds between-fight acts being listed after the day's own actions.
8. The gate: mechanic.contract holds what is new where a break would be silent (a tier word that is empty for some tier up to the top; a cleared-room say that never lets the room end; a mend that names no target). Update docs/yard/harness/X4-contract.md and the stage's steps in yard/notes/harness-X4.md to the contract as it stands.
Not yours: how the sim's players choose between acts offered between fights (a later unit).
Finish: tsc clean (pnpm typecheck), the contract's tests, the second game's own tests (games/delve/test) and the gate (pnpm yard check --stage T4 --game delve, run so its verdict file lands in a scratch runs folder with --runs), pnpm game for the first game at 2 workers green, the first game's play and text proved unchanged, yard ledger check. In the report: each ask's id and exactly how it is answered, in one line an ask's answer can quote.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, tier: STR, mend: STR, cleared: STR, fold: STR, wiki: STR, study: STR, delve_changed: ARR, answers: ARR, first_game: STR, not_run: ARR, open: ARR, commit: STR }) }))

phase('Check')
const check = build && await unit(() => step('x4c:check', `${HEAD}

You are the independent checker. You built none of this. Report: ${T}/yard/notes/harness-X4c-check.md (commit and push). Notes: ${T}/yard/notes/x4c-check.notes.md.

The builder says: ${cut(build.built, 2000)} Tier: ${cut(build.tier, 500)} Mend: ${cut(build.mend, 400)} Cleared room: ${cut(build.cleared, 500)} Fold: ${cut(build.fold, 300)} Wiki: ${cut(build.wiki, 300)} Study: ${cut(build.study, 300)} Changed in the second game: ${cut(build.delve_changed, 500)} First game: ${cut(build.first_game, 400)} Open: ${cut(build.open, 500)}

1. Read each ask whole and judge its answer on the second game as it stands, by playing it, not by reading the diff: ten fights and two whole runs typed through the text game (a slate starter reads without "+"; a card the forge raised reads by its tier's word in the hand, the piles, the forge's offer and the narration; no line cites a rule number); a fight where a tender mends the boss, with the forecast shown before it happens; a room cleared on a turn the noise had told an arrival, in a scratch copy of the game with the fork's second arm on (never edit yard/games/delve for this), played by the searching player: does it now refuse a dig on the winning turn that it took before, and does the room always end; a fixture game's own status shown at a fight's start and on an arrival in the client template; the wiki built for the second game (every tier named, no cost column). Each no is a finding with the smallest change that fixes it.
2. Plant a fault for each new member and each new line of the gate (a tier word empty at the top tier; a mark that counts from tier 0 again; a mend that heals the player; a cleared-room say that holds the room for ever; a fold without the table; a Study that never ends the day): a check that stays green is a defect. Fix small ones with a test, report large ones. Rerun the builder's own plants.
3. The first game: the text digest against the trunk's, the trace proof, a save from the build before this unit loaded and played, its client's tests, pnpm game at 2 workers.
4. Whatever the builder changed under yard/games/delve: is each change only an ask's waiting part made real, and do the game's tests and its gate pass?
5. Fetch and merge origin/yard-trunk, rerun what the merge touches, push the branch, not the trunk.
Say plainly for the maintainer: is each of the five asks answered (id by id, with the line to quote), can the second game's won-fight fork now be measured, and what is still open.`, { phase: 'Check', model: 'opus', schema: S({ played: ARR, asks: ARR, plants: ARR, first_game: STR, defects: ARR, verdict: STR, open: ARR, commit: STR }) }))

return finish({ build, check })
