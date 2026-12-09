export const meta = {
  name: 'yard-x4-mechanic-contract',
  description: 'YARD harness unit X4: the mechanic contract in the engine, with the eight things the second game\'s chosen mechanic needs, the first game\'s mechanic moved behind it with its behaviour unchanged, the contract check registered as the mechanic stage\'s gate; built, then independently checked with planted faults',
  phases: [
    { title: 'Build', detail: 'the contract, the eight extensions, the first game behind it, the gate check' },
    { title: 'Check', detail: 'independent: a second fixture mechanic written against it, plants, digests, push' },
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


// ---- yard-57: X4 (the mechanic contract), in the worktree yard-x4 (branch yard-x4, from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-x4`
const D = `${T}/docs/yard/harness`
const LANE = `${W}/yard-trunk-lanes/gameplay`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders. The owner asked for the harness itself, and on 2026-12-08 said of the second game being built with it (id delve, The Buried Sun, an original block-world deckbuilder): "now that you have the harness I want to see how you do", and that he wants to play it next. That game's mechanic stage (T3) has just chosen its defining mechanic, "the course": no energy; a row of blocks; a card's width is its cost; pressing Work fires the row once, left to right, a card changing the cards to its right; built things keep their block and fire at every Work; spikes stand and grow with no top; the row's last block is a seam's face that a pick digs for ore; and a risk module, "the noise", that counts what was heard, shows its price before Work and brings arrivals later, billed across the act. The stage's gate says "the module's contract fits", and it cannot: unit X4 of ${D}/BUILD.md (the mechanic contract; read its row and section, DESIGN.md 6.1 and the appendix design-generic A.2 it cites) was planned to be built exactly here, at the second game's T3, against two real mechanics: the first game's (symbols, in yard/packages/mechanics) and this one. The second game's stage filed what the contract lacks as ask T3-contract in ${W}/yard-trunk/yard/runs/delve/asks.jsonl (read it; eight numbered things), and the mechanic's document is ${LANE}/docs/yard/delve/mechanic/synthesis.md (read sections 2, 6, 11 and 16; a revise round is rewriting it now under the maintainer's late note LN20 in ${W}/yard-trunk/yard/runs/delve/late-notes.md, which asks it to state each of the eight with the smallest signature that serves this mechanic and would serve another game's: read the document again before you finish and take what changed).

What X4 is: the contract in the engine (yard/packages/core/src/mechanic.ts and the engine's state, observe, actions, damage, draw, turn and reward paths as far as the eight things need), such that a game's defining module and its risk module are data and functions the game supplies, the engine names no game's mechanic, the first game's mechanic sits behind the same contract with its behaviour digest and trace unchanged, and the next stage of the second game (T4, mechanic in text) can write its two modules under yard/games/delve and have the text game, the sim's players and later the browser play them with no change to the engine. The second game's modules themselves are NOT yours: T4 writes them in its lane. You prove the contract with fixture modules in tests, unlike both games', small and odd on purpose.

Where: the git worktree ${T} (branch yard-x4, cut from the trunk's head; run commands from its yard/ folder; pnpm is installed). Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk, ${W}/yard-trunk-lanes, yard/games/delve or yard/runs/delve. Other runs will merge into the trunk while you work: the players (packages/sim's leaf, run policy and turn search; packages/discover), the first game's one tuning (content numbers, variants, the trace re-recorded), its story rewrite (strings, client), and a client shell (packages/shell, loops per game). So: fetch and merge origin/yard-trunk before you touch packages/sim and again before you finish; keep out of the client; change the first game's content only where the contract moves its mechanic's wiring. The two loops (yard/loops/README.md): pnpm game must stay green; the first game's behaviour digest, text digest and trace gate must read identical (if the one-tuning merge re-records them, identical to the new record). The machine is shared with five other runs: at most 3 workers for anything heavy; a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test. The repository is public: no keys or tokens. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

phase('Build')
const build = await unit(() => step('x4:build', `${HEAD}

Your unit: X4. Notes file: ${T}/yard/notes/harness-X4.notes.md. Commit as you go with paths named and push (git push -u origin yard-x4).

1. Name the data shape first, in ${D}/X4-contract.md (two pages): what a mechanic module is (its state in a fight and in a run, its public events, its hooks and their order, its legal actions and its end-turn payload, its tuning, rules text and check, what it may read and what it may never write), what a risk module is and why it may write none of the defining module's state (ledger L62), and each of the eight things of T3-contract as a named extension point with its signature, its place in the engine's order of play, and which existing engine path it generalises: (1) a step in damage on the player, before Block, where a module may take the hit, with flags on a hit, and the forecast and the fold following it; (2) the end-turn payload a module offers to the turn search, built up under a beam and valued by the leaf; (3) the turn's draw set by a module; (4) a module's state in the run and a reward a module adds as a fight closes; (5) an arrival a module adds that the cleared-room rule neither waits for nor brings in; (6) an intent hidden for one enemy; (7) a tier on a card instance in place of a yes-or-no upgrade; (8) a fixed order between two modules' hooks at a turn's end and start. Where the ask's wording is this game's and a smaller general thing serves, build the general thing and say how the game's reading maps onto it. Where one of the eight is not worth an engine path (a game can do it with what exists), say so with the code that shows it.
2. Build it. The first game's mechanic moves behind the contract (migrate its callers and delete the old wiring in the same change: no compatibility layer); card instances carry a tier with the first game's upgraded read as tier one, saves migrated with a test; the text game (the harness's tier 0), the sim's players (the turn search takes a module's payload: merge the trunk first) and observe/fold all go through the contract.
3. Prove it with two fixture modules under a test folder, written only against the contract: a defining one with no pool to spend, an arrangement committed at the turn's end, and something that stands and takes hits; and a risk one that reads public events and bills later. A fixture game on the scaffold's pack plays whole fights in the text game with both, the sim's greedy and searching players play it, and each of the eight has a test that fails without its extension point. A test proves the risk fixture cannot write the defining fixture's state (its JSON before and after a bill), and a planted write is caught.
4. The gate's check: register the mechanic stage's contract check in the harness (harness/checks; the registry; T3's gate in the graph reads it): for a game, its plan names a defining module and a risk module, each loads, each fits the contract's types and declared hooks, the risk module's declared writes are empty of the defining module's state, and three or more growth systems are named (the plan's own count, ledger L9). Settle ask T3-plan-path while you are there (where a game's plan.ts lives and which stage writes it: one place, said in the stage text) and make the check blind with a reason, not failing, for a game that has not reached T4.
5. The first game unchanged: its behaviour digest, text digest and trace gate identical; pnpm game green; pnpm sim:coverage with 0 stalemates. Update BUILD.md's X4 row and DESIGN 6.1 to what was built, and write ${T}/yard/notes/harness-X4.md: what exists, the recipe for a game's T4 (numbered steps: where the two modules go, what each must export, how the text game and the players pick them up, which tests to copy from the fixtures), what each check proved, what is open.`, { phase: 'Build', model: 'opus', schema: S({ contract: STR, eight: ARR, first_game: STR, fixtures: STR, gate_check: STR, recipe: ARR, not_run: ARR, open: ARR, commit: STR }) }))

phase('Check')
const check = build && await unit(() => step('x4:check', `${HEAD}

You are the independent checker. You built none of this. Report: ${T}/yard/notes/harness-X4-check.md (commit and push). Notes: ${T}/yard/notes/x4-check.notes.md.

The builder says: ${cut(build.contract, 1200)} The eight: ${cut(build.eight, 2500)} First game: ${cut(build.first_game, 500)} Fixtures: ${cut(build.fixtures, 600)} Gate check: ${cut(build.gate_check, 500)} Recipe: ${cut(build.recipe, 1200)} Not run: ${cut(build.not_run, 400)} Open: ${cut(build.open, 600)}

1. Follow the recipe as the second game's T4 would, in a temporary copy of the tree: read the mechanic's document as it stands now (${LANE}/docs/yard/delve/mechanic/synthesis.md, and the revise round's result if ${W}/yard-trunk/yard/runs/delve/results/T3/r2 holds one) and write a rough, honest first cut of its two modules (the course: a row of four blocks, width as cost, Work firing left to right, one position word, a wall that stands and takes the hit, a pick on the last block digging ore; the noise: marks, a price shown before Work, an arrival two turns later, the act's count) against the contract, with no change to the engine. Play ten fights in the text game and with the searching player. Every place you had to change the engine, reach around the contract or could not say something the document says is a finding, worst first. Fix the small ones in the contract with a test; report the large ones with the smallest change that would serve.
2. Plant a fault for each of the eight extension points (its test must fail), one in the tier migration of an old save, one that lets the risk module write the defining module's state, one in the gate check (a plan with two growth systems passes; a module that does not load passes). A check that stays green is a defect.
3. The first game: behaviour digest, text digest and trace gate identical to the record; the old mechanic wiring is gone (no second path left behind: grep it); a save made before this change loads and plays on.
4. Fetch and merge origin/yard-trunk (take care in packages/sim: the players' unit has landed or will), pnpm game green at 4 workers with a bench reading, the harness steps of the soak run directly (stage tests, dry run, lanes-run, machine), yard ledger check. Push the branch; do not push the trunk.
Say plainly for the maintainer: can the second game's T4 write its two modules on this today; the commands he runs after merging (answering asks T3-contract and T3-plan-path, the regate or judgment of T3's gate with the new check); and what is left.`, { phase: 'Check', model: 'opus', schema: S({ recipe_findings: ARR, plants: ARR, defects: ARR, first_game: STR, loops: STR, verdict: STR, commands: ARR, open: ARR, commit: STR }) }))

return finish({ build, check })
