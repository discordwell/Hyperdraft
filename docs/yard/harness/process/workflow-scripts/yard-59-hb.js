export const meta = {
  name: 'yard-hb-harness-gaps',
  description: 'YARD harness unit HB: what the second game\'s first stages showed the harness lacks: a lane takes the trunk at every launch, composed screens and outlines measured by the art check at each width, finals and parity read from a game\'s own tables, fixture games in the harness\'s tests; built by two builders, then independently checked with plants',
  phases: [
    { title: 'Build', detail: 'two builders: the runner and tests; the art tools' },
    { title: 'Check', detail: 'independent: plants, a dry run on a fixture game, push' },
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


// ---- yard-59: HB, harness gaps the second game's first stages showed, in the worktree yard-hb (branch yard-hb, cut from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-hb`
const TRUNK = `${W}/yard-trunk`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; design in docs/yard/harness/DESIGN.md; the runner is \`pnpm yard advance\`). Its second game (id delve) is going through it now and the owner has asked that both games be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18, 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand). The first stages left asks addressed to the harness and faults the maintainer worked around by hand. This unit closes them, so the stages still to come (the slice, three acts of art, the finish) do not stop on them. The asks are in ${TRUNK}/yard/runs/delve/asks.jsonl (read each one named below in full: it names files and numbers) and the maintainer's notes are in ${TRUNK}/yard/notes/harness-HA2.md.

Where: the git worktree ${T} (branch yard-hb; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-hb). Never run git stash, reset, clean or rebase. Never write under ${TRUNK} or ${W}/yard-trunk-lanes (the live run: read only), and never edit yard/games/delve, yard/runs/delve, yard/packages/client, yard/packages/shell. The harness names no game: a game's facts come from its manifest and its own folders. Other units are changing packages/core, packages/sim and packages/shell now: keep out of them, and fetch and merge origin/yard-trunk before you finish. The machine is shared with several other runs: at most 2 workers; a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test, and every new check a plant (harness/plants) that it must catch. The repository is public: no keys or tokens. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

phase('Build')
const [runner, art] = await Promise.all([
  unit(() => step('hb:runner', `${HEAD}

Your part: the runner and the tests. Notes file: ${T}/yard/notes/harness-HB-runner.notes.md. Another builder is in this worktree on yard/tools/art and harness/checks/art: stay out of those, commit only your own paths by name, and pull before you push.

1. A lane takes the trunk at every launch. Today a lane held from an earlier stage runs the harness it branched with, so a fix on the trunk does not reach a stage's own checks until someone merges by hand (it happened three times). At every launch of a stage, and at a regate, the runner merges the trunk into the stage's lane before the brief is written; a merge that conflicts halts with the files named and never leaves a half merge; a lane with uncommitted work of a stage in flight is not touched (say what happens instead). Tests for each case on a scratch repository.
2. A stage's end never needs a file a person must make first: the graphics loop's frames record is recorded when absent (another unit moved loops per game: read harness/run/stage.ts loopFor and yard/loops and build on what is there, do not redo it), and a loop run at a stage's end leaves no process behind and no file changed that it did not mean to commit (the client build rewrites public/audio/CREDITS.md and src/audio/manifest.gen.ts: find why and stop it at the cause, or restore them inside the loop).
3. The harness's tests read fixture games, never the live game. Three tests were pinned to the second game's state and broke when its stage ended (tools/art/check/references.test.ts, harness/stop/test/story.test.ts, tools/art/catalog.test.ts; the maintainer loosened them). Find every test under yard/harness and yard/tools that reads yard/games/<a live game> or yard/runs/<id> or art-runs/<a live run>, move each to a fixture (yard/games/stub exists; add fixture folders under the tests where a state is needed: before a style pick, after it, with and without a client), restore the strict assertions the loosening dropped, and add a lint that fails a harness test naming a live game's id.
4. One path for a game's plan: ask T3-plan-path. harness/cmd/check.ts loadPlan, the scaffold's brief and harness/run/lanes.ts agree; the stage text that owns writing it says so. And the packet's file name: the catalog expects docs/yard/<id>/style/packet-<style>.md while the style stage writes packet.md: make them one, from the manifest.
5. Ask T1-parity: a parity check reads a game's own table from its docs folder beside the reference's.
6. Whoever commits a run's folder: yard/runs/<id>/ (journal, late notes, asks, results, verdicts) is written in the trunk's checkout by advance and by stages and nobody commits it, so it sits dirty and is lost with the checkout. Decide it (the runner commits the run's folder by name at the end of each advance pass is the obvious answer; say if you find a better one), build it, and make sure a lane's merge never conflicts on it.
Finish: tsc clean, the harness's tests green, pnpm game green for the first game at 2 workers. Write what changed for a stage's author in yard/notes/harness-HB.md.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, lane_merge: STR, stage_end: STR, fixtures: STR, run_folder: STR, not_run: ARR, open: ARR, commit: STR }) })),
  unit(() => step('hb:art', `${HEAD}

Your part: the art tools. Notes file: ${T}/yard/notes/harness-HB-art.notes.md. Another builder is in this worktree on harness/run, harness/cmd and the tests' fixtures: stay out of those, commit only your own paths by name, and pull before you push. The second game's art run is in ${W}/yard-trunk-lanes/graphics/art-runs/yard-delve (read only; the scripts and measures the asks name are there) and the first game's accepted screens are under ${MAIN}/art-runs/yard-noir/review/b-quiet/img/.

1. Asks T6-screens and T6-widths: the art check reads a kind 'screen' (a composed screen, measured whole): hues held and the figure band's edge share, against anchors recorded in a game's references' accepted block, at each width the game ships or at the picture's own size, so a narrower screen is not read as busier than the same screen at full width. The readings the stage's scripts made become the tool's (bring the measure over, do not call a stage's script). A stage's gate holds batch pictures and a slice's screens to them.
2. Ask T6-outline: a reading for a figure that loses its outline on its ground, as the ask describes it (the difference just inside and just outside the alpha edge, its median and the share under the line), registered as a rule with its threshold taken from a game's references, with a plant.
3. Ask T6-finals: pnpm art:finals reads a game's own art table from its manifest (crop, scale, baseline, manifest) so a game's kept pictures go through one tool. Prove it on the first game (its finals come out byte for byte as they are now, or you say exactly what differs and why) and on a fixture game with a table of the second game's kind.
4. The art jobs and catalog (tools/art/catalog.ts, harness/jobs) for a game of 100 to 500 pictures: read how a batch is planned, generated (codex_image.py -j 3, one batch at a time: generate nothing in this unit), checked and kept, per game; list what would stop the second game's first act batch (the cast, enemies with three poses each, backdrops, card art, relics) and fix what is the harness's. The disk plan of a run was sized at 100 pictures: make the plan's size a figure the art plan sets and the runner rechecks at each art stage, not a constant.
Finish: tsc clean, the art tools' tests green (python and node), the first game's art check unchanged in its verdict. Write what changed for the graphics lane in yard/notes/harness-HB-art.md.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, screens: STR, outline: STR, finals: STR, batch_readiness: ARR, not_run: ARR, open: ARR, commit: STR }) })),
])

phase('Check')
const check = runner && art && await unit(() => step('hb:check', `${HEAD}

You are the independent checker. You built none of this. Report: ${T}/yard/notes/harness-HB-check.md (commit and push). Notes: ${T}/yard/notes/hb-check.notes.md.

The runner's builder says: ${cut(runner.built, 1500)} Lane merge: ${cut(runner.lane_merge, 500)} Stage end: ${cut(runner.stage_end, 400)} Fixtures: ${cut(runner.fixtures, 400)} Run folder: ${cut(runner.run_folder, 400)} Open: ${cut(runner.open, 500)}
The art tools' builder says: ${cut(art.built, 1500)} Screens: ${cut(art.screens, 500)} Outline: ${cut(art.outline, 400)} Finals: ${cut(art.finals, 400)} Batch readiness: ${cut(art.batch_readiness, 800)} Open: ${cut(art.open, 500)}

1. Dry-run a game through the runner in a scratch repository (a clone, with a fixture game): start a run, launch a stage, commit a fix on the trunk while the lane is held, launch the next round and regate: does the lane now run the fixed harness? Force a conflicting merge: does it halt cleanly? End a stage with no frames record: does it record one and leave no process and no stray change?
2. Plant a fault for each new check and rule (a screen over the busy line at 1024 wide only; a figure whose outline is lost; a final with the wrong baseline; a harness test that names a live game; a parity line missing from a game's own table): a check that stays green is a defect. Fix small ones with a test, report large ones.
3. Run the second game's real pictures through the new readings without writing to its run: copy what you need to a scratch folder. Do the accepted screens pass at each width, and do the two fights the style stage found over the line fail? Say the numbers.
4. Fetch and merge origin/yard-trunk, rerun what the merge touches (tsc, the harness's tests, pnpm game for the first game at 2 workers), and push the branch, not the trunk.
Say plainly for the maintainer: which asks are answered (by id, with the one-line answer to record), what a stage's author now does differently, and what is still open.`, { phase: 'Check', model: 'opus', schema: S({ dry_run: ARR, plants: ARR, real_pictures: STR, asks_answered: ARR, defects: ARR, verdict: STR, open: ARR, commit: STR }) }))

return finish({ runner, art, check })
