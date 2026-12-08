export const meta = {
  name: 'yard-harness-new-game',
  description: 'YARD harness, the two units a second game needs first, in their own worktree: a game argument everywhere with the manifest (X1), then the scaffold and yard new (Y1), then an independent check with planted faults and a merge of the trunk',
  phases: [
    { title: 'Build', detail: 'X1, then Y1' },
    { title: 'Check', detail: 'each unit rechecked with a planted fault, the trunk merged in, pushed' },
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


// ---- yard-42: harness units X1 and Y1 in the worktree yard-new, so a second game can be started by the harness
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const N = `${W}/yard-new`
const T = `${W}/yard-trunk`
const D = `${N}/docs/yard/harness`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders (first game: Four Dollars, film noir). The owner asked for the harness itself: tools, checks and stage scripts with which a session, given a theme in a sentence, builds a complete, good game. On 2026-12-07 he asked for the second game, "using the harness tools that you have" (${MAIN}/docs/yard/BRIEF.md 5.16): an original block-world deckbuilder, working id delve. The harness cannot start a game yet: the command that does it (yard new) and the game argument it rests on are units X1 and Y1 of the build plan, not yet built. You build them now, so that the second game's first stage is started by the harness and not by hand. The design is decided: ${D}/DESIGN.md. The build plan is ${D}/BUILD.md: read its section 0 (how a unit reads; its rules bind you) and your unit's row in section 4 in full, then the DESIGN.md sections your unit cites (1.1 what the owner types, 2.1 to 2.3, 7.1, 8.1 the game folder's tree).

Where: the git worktree ${N} (branch yard-new, cut from the trunk's pushed head; pnpm installed; run commands from its yard/ folder). You are alone in it. Read yard/notes/harness-wave-1a.md, 2a, 3a, 3b and 3c first for what is on the trunk: the yard command and the check record, the ledger and targets as data, the anchor game (packages/content-anchor), the probe pack (packages/content-probe), the strategy lab, the runner (harness/graph.ts, harness/cmd/advance.ts), lanes and stage end, the nine shapes with generated briefs and late notes, intake with the stop page, the worker lock, jobs, the reaper, the disk plan and the bench, human runs. Two other branches change code you touch and will be merged with yours later, so keep your edits to shared files small and mechanical: on the trunk's own checkout (${T}, do not touch it) a builder is rewriting the step lists of loops/game.ts and loops/soak.ts to bring the gameplay loop inside its time budget, and another adds packages/lint with games/four-dollars/bible/story.ts; on the join branch the first game's retune changes packages/core, packages/content-noir, packages/sim (its commands gain a --tuning argument) and packages/players.

Rules: commit as you go, paths named, one unit's work under that unit's name; do not push (the last stage does). Never git stash, reset, clean or rebase. You may edit yard/package.json and the workspace file. The machine is shared with four other runs: at most 2 workers for a sim, pnpm game at 4 workers, and a timeout under load is run again alone before it is called a failure. Keep a notes file yard/notes/harness-<unit>.notes.md, appended as you go and continued from if it exists. A real bug found on the way gets a regression test. The repository is public: no hostnames, addresses, keys or account names in anything you write, and no absolute home path in a tracked file. Write plainly. Close every browser and server you start. Never start the game delve itself and never write under yard/runs/delve or yard/games/delve: the maintainer starts it with your command once the branch is merged; prove your work on a scratch game with another id, in a scratch folder or a scratch repository, removed afterwards.`

const R = S({ built: ARR, check: STR, not_run: ARR, departures: ARR, open: ARR, summary: STR, commit: STR })

phase('Build')
const x1 = await unit(() => step('new:X1', `${HEAD}

Your unit: X1, a game argument everywhere, and the manifest (BUILD.md section 4, wave 2, row X1). Paths: games/{four-dollars,anchor,probe}/game.json, packages/core/src/manifest.ts, the existing files of packages/sim/bin, packages/sim/src/cli.ts, loops/{game,soak,frames,gfx,gfx-input,full}.ts, packages/{wiki,players}/bin/*.ts. The first game stays where it is; its game.json points at packages/content-noir, docs/yard/noir and its art run. In the two loop files the other builder is rewriting, change only how the game is chosen (one argument read once and passed down), not the step lists. The check, as BUILD.md words it: the trace digest is unchanged for Four Dollars; every sim command and pnpm game run with --game anchor and --game probe. Add what a third game will need and the row does not say: a manifest read is one function with one error for an unknown id that lists the known ids; a game whose pack is missing a part (no wiki data, no art run yet) says which part and the commands that do not need it still run; no command silently falls back to the first game when --game names another. Finish by running the check and reporting each line of it as passed, failed or not run with the reason.`, { phase: 'Build', model: 'opus', schema: R }))

const y1 = x1 && await unit(() => step('new:Y1', `${HEAD}

Your unit: Y1, the scaffold, yard new and the skill (BUILD.md section 4, wave 5, row Y1). X1 has just landed in this worktree: ${cut(x1.summary, 900)} Open from it: ${cut(x1.open, 500)}

Paths: harness/scaffold/**, harness/cmd/new.ts (registered in harness/bin/yard.ts), .claude/skills/yard/SKILL.md at the repository root, and tests beside them. What yard new does (DESIGN.md 1.1, 2.1, 7.1, 8.1): from a sentence and an id it makes the game's folder (games/<id>/ with a pack that compiles, plays in the text game and passes pnpm game --game <id>: the smallest honest pack, a handful of plain cards and one enemy, marked as scaffold so no later check mistakes it for content), the run folder the runner reads (yard/runs/<id>/: the config with the stops mode, the journal, the late notes file, the ledger rows that intake makes of the sentence and of anything said with it, each with its mark), the art folder's ignore and LFS lines with a test picture proven to be a pointer, the disk plan printed (and a refusal when the volume is too small, which harness/run/disk.ts already decides), the lanes if the machine has none (pnpm yard stage lanes), and a first line that says where the player stands (the certificate's go line, DESIGN 4.4: today no game has one, so the line says the run will end "complete, untuned" unless the players' units land first). --stops default, none or done. Run twice it changes nothing and says so. It writes no absolute path into a tracked file. After it, pnpm yard advance --game <id> must print stage T0's or T1's launch line with a generated brief that reads sensibly for a game that is not the first: read the generated T1, T2, T6 and T3 briefs for your scratch game as a stage agent would, and fix in harness/brief what makes them wrong or empty for a new game (a brief that names noir, a missing sentence, a gate with no check registered is said to be judged by the session); list what you could not fix. The skill file teaches a fresh session the two sentences of DESIGN 1.1 and the loop of advance, launch, record, advance; keep it under 80 lines. The check, as BUILD.md words it: yard new makes a folder whose pack compiles, plays in the text game and passes pnpm game; the art folder's ignore and LFS lines are added and a test picture is a pointer; the disk plan is printed; the first line says where the player stands; a fresh session with only the skill reaches the first launch line (prove this last one with a subagent given only the skill file and a scratch repository). Also say, for the real second game: the exact commands the maintainer runs on the trunk to start it with the id delve and the owner's sentence, what they will create, and how much disk the lanes take on this machine (sparse lanes are not wired: measure one).`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, check: STR, briefs_read: ARR, start_commands: ARR, disk: STR, not_run: ARR, departures: ARR, open: ARR, summary: STR, commit: STR }) }))

phase('Check')
const done = [['X1', x1], ['Y1', y1]].filter((p) => p[1])
const integ = done.length > 0 && await unit(() => step('new:check', `${HEAD.replace('You are alone in it.', 'The builders have finished; you are the independent checker and integrator.')}

Your task: recheck each unit, merge the trunk, and push the branch. The builders' reports:
${done.map((p) => `- ${p[0]}: ${cut(p[1].summary, 900)} Built: ${cut(p[1].built, 900)} Check: ${cut(p[1].check, 600)} Not run: ${cut(p[1].not_run, 400)} Departures: ${cut(p[1].departures, 400)} Open: ${cut(p[1].open, 500)}`).join('\n')}

1. Rerun each unit's check yourself, as BUILD.md words it. Then plant one fault for each unit that its check should catch and see that it does (for X1: a command that falls back to the first game when --game names another, or a manifest that points at a missing pack; for Y1: a scaffold whose pack does not compile, an art folder with no LFS line, a second run of yard new that changes a file, an absolute home path written into a tracked file). A plant that stays green is a missing test: add the test, then remove the plant. Earlier waves found most first plants stayed green, so do not skip this.
2. Start a scratch game from nothing in a scratch repository as a new session would, with only the skill file, and go as far as the first launch line. Read the generated brief. Remove the scratch.
3. Fetch and merge the trunk: git fetch origin yard-trunk, then merge origin/yard-trunk into this branch. If yard/notes/harness-wave-3d.md is in it, the loop builder's step lists have landed: resolve loops/game.ts and loops/soak.ts by keeping its step lists and this branch's game argument, and rerun both loops. If it is not there yet, merge what is there and say that the loop files will conflict later, with the lines.
4. pnpm game green for Four Dollars, the anchor and the probe; pnpm yard ledger check exits 0 (say the pending count); the trace digest unchanged for Four Dollars. Write yard/notes/harness-wave-new.md (what landed, each check line, each plant and what it found, what is open, the exact commands to start the game delve on the trunk) and add or update the rows for X1 and Y1 in docs/yard/harness/BUILD.md's record of what is built if earlier waves kept one there. Commit, and push the branch: git push -u origin yard-new. Do not push to yard-trunk and do not touch ${T}.`, { phase: 'Check', model: 'opus', schema: S({ rechecked: ARR, plants: ARR, scratch_start: STR, merge: STR, loops: STR, pending: STR, start_commands: ARR, open: ARR, commit: STR }) }))

return finish({ x1, y1, integ })
