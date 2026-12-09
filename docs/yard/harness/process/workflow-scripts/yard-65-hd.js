export const meta = {
  name: 'yard-hd-readers-and-wiring',
  description: 'YARD harness unit HD: what the last unit\'s check found four later stages cannot pass without: a model reader that looks at a picture of each recorded frame, a check that the art was wired, the whole-game record held only to the acts a stage judges, checks that read the players\' jobs, and a dry run on sparse lanes; built by two builders, then independently checked with plants',
  phases: [
    { title: 'Build', detail: 'two builders: the model readers; the wiring check, the join\'s record, the jobs\' checks' },
    { title: 'Check', detail: 'independent: planted frames, a sparse dry run to the last stage, push' },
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


// ---- yard-65: HD, in the worktree yard-hd (branch yard-hd, cut from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-hd`
const TRUNK = `${W}/yard-trunk`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Its second game (id delve, on the client shell) is in the theme phase and the owner has asked that both games be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18, 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand). The last harness unit's independent check walked every stage after the first stop on a fixture game and listed what would still stop them: yard/notes/harness-HC-check.md (read it whole, with yard/notes/harness-HC.md). This unit closes that list, generally: the harness names no game.

Where: the git worktree ${T} (branch yard-hd; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-hd). Never run git stash, reset, clean or rebase. Never write under ${TRUNK} or ${W}/yard-trunk-lanes (the live run: read only), and never edit yard/games/delve, yard/runs/delve or yard/packages/client (the first game's client is frozen). Another unit is changing the mechanic contract now (yard/packages/core/src/mechanic.ts, the sim's leaf, observe, the text game): keep out of those, and fetch and merge origin/yard-trunk before you finish. The machine is shared and heavily loaded, and its worker lock is often held by long simulations: at most 2 workers, one browser at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure. The disk has under 20 GB free: keep scratch small and remove it. Every real defect gets a regression test, every new check a plant it must catch, and every stage text you change still passes yard/harness/brief/test (a page at most, no game named, no number restated). The repository is public: no keys or tokens in anything written to it. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

phase('Build')
const [readers, rest] = await Promise.all([
  unit(() => step('hd:readers', `${HEAD}

Your part: the model readers. Notes file: ${T}/yard/notes/harness-HD-readers.notes.md. Another builder is in this worktree on harness/checks (a new wiring check, the jobs' checks), yard/loops/full.ts and the dry run: stay out of those, commit only your own paths by name, and pull before you push.

The gap: the check screen.first-look (harness/checks/screen/first-look.check.ts; DESIGN.md 3.3 and 7.4, risk row 10) is a gate at four stages and reads a cache that only a reader stage writes (harness/readers/stage.ts, types.ts, calibrate.ts, questions.ts, cache.ts, scripted.ts). The pool holds only scripted readers that answer from fact files, a frame is handed to a reader with no picture, and running the stage in a lane prints that no model reader is set. So the gate can never pass, for any game.

Build:
1. Pictures. The reader stage photographs each page a question applies to (the recorded frame at its size, drawn by the game's own client as pnpm gfx draws it), one browser at a time, and hands the reader the picture. A reader is given the picture and the question's words and options only: never the facts, the frame's tags, its file name or anything that says what the right answer is. Pictures live outside the repository or are removed; the cache holds answers by the frame's hash as now.
2. A model reader: a Reader (types.ts) that asks a model about the picture and returns one option for each field, refusing an answer that is not among the options. Call models only through the command line tools this machine already has signed in: the claude CLI headless (claude -p, with a model named; it can read a picture file), and for the one seat of another model family the design asks for, the codex CLI headless (codex exec, read only, with the picture attached) when it answers; when it does not, say so and seat a third Claude model instead. Never run codex login or logout, sr in any form, or anything that restarts or reconfigures the local router; never call the router's port or any HTTP API directly; never generate an image. A pool of at least four readers of different models or prompts, so that one that fails calibration is replaced, each with a version that changes when its model or prompt does.
3. Cost and time. No model call sits inside a loop's budget (already the rule). In the stage: at most 4 calls at once, a time limit a call, one retry on a refusal that says to retry later (wait as long as it says), a page asked once per reader version (the cache), and a bill printed before the first call (pages, readers, calls, and the measured time and tokens a call from calibration). If a page can be asked several at a time in one call without the answers leaning on each other, measure that against one a call on the calibration frames and use it only if it agrees. A stage that cannot reach a model says which tool did not answer and exits non-zero without writing a verdict.
4. Calibration on pictures: the planted frames (the tray over the hand, an unread first look: find the plants the check already names) and known-good frames are photographed too, each run, and a reader that passes a plant or fails a good frame is replaced, as calibrate.ts does for the scripted ones. The scripted readers stay as the machinery's test and are never counted as a judgement of a game; the check stays untrusted on them alone if it is not already.
5. The other reader questions the design names and questions.ts lacks (the intro: who they are and what they are doing, L109; staging, L78, advisory) only if each is small once the first works; else list them.
6. How a stage runs it: the wiring seat's text and the join's and the integration's (harness/stages) say when the reader stage runs and what it costs, in the words a stage's author needs; the lanes it may write.
Prove it on real frames: the first game's recorded frames (a sample of at least 30 pages across sizes: say how they were chosen) and the stub's, with the answers and each reader's calibration in your notes, and the gate passing on the stub in a scratch lane where it could not before. A plant of your own (a frame whose picture hides the hand behind a panel) must be read as not reading by at least two readers.
Finish: tsc clean, the readers' tests and the harness's tests green, pnpm game for the first game at 2 workers green. Write what a stage's author needs in yard/notes/harness-HD.md (your section).`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, pool: ARR, pictures: STR, calibration: ARR, cost: STR, proved: ARR, questions: ARR, not_run: ARR, open: ARR, commit: STR }) })),
  unit(() => step('hd:rest', `${HEAD}

Your part: the checks and the walk. Notes file: ${T}/yard/notes/harness-HD-rest.notes.md. Another builder is in this worktree on harness/readers and the reader stage: stay out of those, commit only your own paths by name, and pull before you push.

1. A check that the wiring was done, a gate at the screens-on-content stage and the finish stage: every encounter of the acts built so far has at least one recorded frame tagged for it (find or set the tag convention in the frames record and the shell's frame recorder, and make the scaffold's client follow it), and every final picture the art manifest lists as accepted for those acts is named in the client's art table and is the file drawn (not a placeholder plate). The last check showed a client with no finals named passing every screen check: that is this check's first plant; a second is an encounter with no frame.
2. The whole-game record at a join. screen.recording-replays fails a run that ends before the last act, and at the join the later acts are still drafts. Maintainer's decision: a stage holds the whole-game test and its record to the end of the acts the game's plan marks as built at that stage (the join: the first act; the integration: every act). Put the bound where the plan and the graph can say it, make pnpm full for a shell game and the check read it, and have the report line say which acts were held and which were only played through. Plants: a run that stops inside a held act fails; one that dies in a later, unheld act passes and says so.
3. The players' stages. The two get-good stages hold only an advisory check, so nothing reads the job's result: add a gate that reads the ladder the job wrote (each rung at or above the one below within its interval, the reference rung present, the seeds the plan names) and fails a result the job refused or that is missing; and one for the pilot stage's job as far as its result allows. Plants for each.
4. The harness's own dry run walks lanes as yard new makes them (sparse, the art run only in the graphics lane), so the class of fault the last check found by hand is found by the dry run's test.
5. From the jobs' refusals, the ones that are harness tools and small: pnpm yard status --for final (the frozen-seed scorecard the integration's job asks for: read the design for what it holds), and a variant flag on pnpm gfx if it is a few lines in the loop and not in the frozen client. Say what you leave and why.
6. One tuning on screen: the maintainer's ruling for every game is that a game shows one tuning, with Regular and Hard the only selector; a game's variants are for the harness's own tests (a blind name or a query parameter). Make the variants stage's text and job say so and add a check that a shell game's new-run page offers no tuning selector unless its manifest says the game is still in tuning.
Finish: tsc clean, the harness's tests green (stage, lanes-run, dry-run, brief, jobs), pnpm full green on the stub and the bench, pnpm game for the first game at 2 workers green. Write what changed for a stage's author in yard/notes/harness-HD.md (your section).`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, wiring: STR, record_bound: STR, players_gates: STR, dry_run: STR, tools: ARR, one_tuning: STR, not_run: ARR, open: ARR, commit: STR }) })),
])

phase('Check')
const check = readers && rest && await unit(() => step('hd:check', `${HEAD}

You are the independent checker. You built none of this. Report: ${T}/yard/notes/harness-HD-check.md (commit and push). Notes: ${T}/yard/notes/hd-check.notes.md.

The readers' builder says: ${cut(readers.built, 1500)} Pool: ${cut(readers.pool, 500)} Pictures: ${cut(readers.pictures, 300)} Calibration: ${cut(readers.calibration, 500)} Cost: ${cut(readers.cost, 300)} Proved: ${cut(readers.proved, 600)} Open: ${cut(readers.open, 500)}
The other builder says: ${cut(rest.built, 1500)} Wiring: ${cut(rest.wiring, 400)} Record bound: ${cut(rest.record_bound, 300)} Players' gates: ${cut(rest.players_gates, 300)} Dry run: ${cut(rest.dry_run, 300)} One tuning: ${cut(rest.one_tuning, 300)} Open: ${cut(rest.open, 500)}

1. The readers. Does a reader ever see more than the picture and the question (read the call it makes: its arguments, its working folder, what files it could open)? Plant frames of your own in a scratch lane, at least six, that a person would call unreadable or misleading in different ways (the hand covered; a choice panel with no words; an enemy's turn drawn as the player's; text too small at the smallest size; two panels over each other; a correct frame as the control) and report what each trusted reader said, with the pictures looked at yourself. A reader that calls a broken frame readable, or the control unreadable, more than once is a defect in the calibration. Run the stage twice: the second run asks nothing. Kill a call midway: the stage says so and writes no verdict for that page. Time and cost for the stub's whole record, measured.
2. The same walk the last check made, now on sparse lanes: every stage after the first stop on a fixture game to the run's end, with the real gates. Which stages still cannot pass, and why? The four that waited on the reader above all.
3. Plants for the new checks: no finals named; an encounter with no frame; a run that stops inside a held act; a ladder with a rung below the one under it; a refused job; a tuning selector on a game not in tuning. A check that stays green is a defect: fix small ones with a test, report large ones.
4. Fetch and merge origin/yard-trunk, rerun what the merge touches (tsc, the harness's tests, pnpm full on the stub, pnpm game for the first game at 2 workers), push the branch, not the trunk.
Say plainly for the maintainer: which stages can now launch, end and pass with no hand work, which cannot and why, and what a reader stage costs for a game of three acts.`, { phase: 'Check', model: 'opus', schema: S({ readers: ARR, walk: ARR, still_stop: ARR, plants: ARR, cost: STR, defects: ARR, verdict: STR, open: ARR, commit: STR }) }))

return finish({ readers, rest, check })
