export const meta = {
  name: 'yard-x5b-shell-gaps',
  description: 'YARD harness unit X5b: what the client shell\'s independent check left open before a game\'s slice stage builds on it: a run recorder for any game, figures that enter instead of popping in, cards that fly from the pile, the play test\'s progress rule, a check for covered controls; built, then independently checked',
  phases: [
    { title: 'Build', detail: 'one builder in the worktree yard-shell' },
    { title: 'Check', detail: 'independent: played by mouse, plants, push' },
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


// ---- yard-58: X5b, the shell's open gaps, in the worktree yard-shell (branch yard-shell, equal to the trunk's head)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-shell`
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders. A client shell any game can use (yard/packages/shell, with a template at yard/harness/scaffold/client and a stub game yard/games/stub; docs/yard/harness/X5-shell.md; yard/notes/harness-X5.md and harness-X5-check.md: read all three) was built beside the first game's client and passed its independent check today. The second game (id delve, an original block-world deckbuilder whose fight is a row of blocks with no energy: cards are laid into slots, lifted again, and the row is fired once) will build its client on it within hours, and the owner wants to play that game next. The check left gaps open that would stop or spoil that: close them. The owner's words bind the shell (${MAIN}/docs/yard/BRIEF.md 5.4: few words, symbols and numbers, statuses under figures, tooltips, no timer; 5.13: every run is recorded, nothing pops in, graceful resizing; 5.16: figures idle lightly, react when hit, move when they attack).

Where: the git worktree ${T} (branch yard-shell; run commands from its yard/ folder; pnpm is installed; a first-game client build, if you need one for comparison, uses YARD_ART_OUT=${ART}). Never run git stash, reset, clean or rebase. Never edit yard/packages/client/** (frozen for this unit: git diff under it stays empty), yard/games/delve, yard/runs/delve, or anything under ${W}/yard-trunk and ${W}/yard-trunk-lanes. Another unit is changing the engine now (packages/core's mechanic contract, the sim's turn search): keep out of packages/core and packages/sim except the one reader named below, and fetch and merge origin/yard-trunk before you finish. The harness names no game. The machine is shared with five other runs: at most 2 workers, one browser at a time; a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test. The repository is public: no keys or tokens. Write plainly. Close every browser and server you start. Append progress to your notes file as you go and continue from it if it exists.`

phase('Build')
const build = await unit(() => step('x5b:build', `${HEAD}

Your unit: X5b. Notes file: ${T}/yard/notes/harness-X5b.notes.md. Commit as you go with paths named and push (git push -u origin yard-shell).

1. A run recorder for any game. Today a game must bring its own, and the only one is the first chassis's, so a game with its own actions records nothing. The shell records generically: the header (game, build commit, content hash, schema, variant, seed and setup, two random ids, device facts as the protocol already has them), then each action as its legal key with its time, undos and looks, sent in chunks exactly as the protocol's run log is today (the hosted run-log service and yard runs read it unchanged: prove it against yard/tools/play-server and the reader). The engine is deterministic, so a run is replayed from the setup and the keys: sim:runlog and yard owner-runs replay a shell game's run through its Engine, taking the game from the run's own header when --game is not given (and the refusal's hint names the right fix). A line is sent only once no undo can take it back, as today. The stub records with it and the template no longer carries a recorder.
2. Nothing pops in at a fight's start: the stage tells the views when each figure has arrived, plates, intents and statuses wait for their figure, the hero has an entry, the backdrop is there on the first frame, and a number that is not known yet is not shown as 0. Measure it by frames at 1440x900 and 1024x768 at each motion level (at off, everything is simply there on the first frame) and add the test that would have caught it.
3. A card drawn flies from the pile to its place in the hand (from the pile's zone element), and a card discarded flies to its pile; the drag ghost is the size of the card it lifts; an intent with several chips has a tooltip a chip; a blow shows a number that pops at every level but off, where the plate's number changes and says so by a brief mark that does not move. Each by test where pure, by frames where not.
4. The play test's policy (gfx:input, play.spec) reaches an ending on a game with reversible actions (place a card and take it back): a progress rule that never repeats a state it has seen in a turn and prefers an action that commits. Prove it on a fixture game with such a pair, written in the tests' folder against the template (a three-slot bench, no pool to spend: the second game's shape), which also becomes a second standing proof of the shell beside the stub (pnpm gfx and the screen checks read it).
5. A screen check that fails a control partly covered by another control, registered with the others, with a plant; say honestly whether it belongs in the slice stage's gate or is advisory until a first game passes it.
6. Small things the check listed that sit outside the frozen client: the play server's index lists the variants of the game it serves; undo history survives a reload if the save can hold it cheaply, else say why not.
7. A slot for the run layer's state: the template kept the dug rows in the slice's local state because the engine has no run-layer interface. Do not build that interface (it is the game's engine work), but make the shell's side of it explicit: where a game's run-layer view reads its state and sends its actions, typed in game.ts, used by the stub's grid, so the second game's stage fills one thing.
Finish: tsc clean; the shell's tests; pnpm gfx and gfx:input green for the stub and the bench fixture; yard check for a slice-stage gate on both; the first game untouched (git diff under packages/client empty) with pnpm game green. Update yard/notes/harness-X5.md's recipe to what a slice stage now does.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, recorder: STR, entries: STR, policy: STR, covered_check: STR, recipe_changes: ARR, not_run: ARR, open: ARR, commit: STR }) }))

phase('Check')
const check = build && await unit(() => step('x5b:check', `${HEAD}

You are the independent checker. You built none of this. Report: ${T}/yard/notes/harness-X5b-check.md (commit and push). Notes: ${T}/yard/notes/x5b-check.notes.md.

The builder says: ${cut(build.built, 2000)} Recorder: ${cut(build.recorder, 600)} Entries: ${cut(build.entries, 500)} Policy: ${cut(build.policy, 400)} Covered check: ${cut(build.covered_check, 400)} Recipe changes: ${cut(build.recipe_changes, 800)} Open: ${cut(build.open, 600)}

1. Play the stub and the bench fixture in a real browser by mouse at 1440x900 and 1024x768, at each motion level, start to ending, recording frames: at a fight's start does anything appear without an entry, does any plate, intent or number show before its figure, does anything read 0 that is not 0; do drawn and discarded cards fly; does a blow show its number. Worst first, with frames.
2. The recorder: play a run of each game against the play server and against the hosted run-log service as the site runs it (yard/tools/play-server/hosted.ts), with an undo, a reload mid-fight and an abandon; read the files; replay them with sim:runlog and yard owner-runs with and without --game; run yard runs over them. Is every action there once, nothing personal, and does the replay reach the same final hash?
3. Plant a fault in each of: the recorder (an undone action is sent), the replay (another game's engine reads the run), the arrival signal (a plate shows before its figure), the play policy (a reversible pair loops), the covered-control check. A check that stays green is a defect: fix small ones with a test, report large ones.
4. The first game untouched (git diff under packages/client empty against the trunk) and its pnpm game green at 4 workers; fetch and merge origin/yard-trunk and rerun what the merge touches; push the branch, not the trunk.
Say plainly for the maintainer: what a slice stage does now, in steps, and what is still open.`, { phase: 'Check', model: 'opus', schema: S({ played: ARR, recorder: STR, plants: ARR, defects: ARR, first_game: STR, verdict: STR, open: ARR, commit: STR }) }))

return finish({ build, check })
