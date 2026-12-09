export const meta = {
  name: 'yard-harness-ha2',
  description: 'YARD harness: what the second game\'s style stage showed the harness lacks (a game\'s references read from the game, the style stage\'s measuring job, pose coverage, a partly read batch, judgment seats on the strongest model, open asks named at launch), and a dry look at what the next five stages will ask for; built, then independently rechecked with planted faults, committed and pushed',
  phases: [
    { title: 'Build', detail: 'one builder in the worktree yard-ha' },
    { title: 'Check', detail: 'HA and HA2 rechecked with planted faults, the loops green, commit and push' },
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


// ---- yard-52: harness unit HA2 in the worktree yard-ha (HA committed, the trunk merged in), then an independent check of HA and HA2
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-ha`
const D = `${T}/docs/yard/harness`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders. The owner asked for the harness itself: tools, checks and stage scripts with which a session, given a theme in a sentence, builds a complete, good game with no help; and on 2026-12-08 said of the second game being built with it: "now that you have the harness I want to see how you do". That second game (id delve, The Buried Sun, an original block-world deckbuilder) has passed intake, research and story, and its style stage (T6) has finished its work but cannot pass its gate, because of gaps in the harness. Your work closes those gaps so the game moves on today. The design is ${D}/DESIGN.md; the build plan is ${D}/BUILD.md (read section 0: its rules bind you). The owner's words are in ${T}/docs/yard/BRIEF.md (5.10 to 5.17).

Where: the git worktree ${T} (branch yard-ha; run commands from its yard/ folder; pnpm is installed). Its head is the trunk with unit HA on top (commit efde838c: the second game's references recorded with an undecided state, stop pages that open on title, hook and villain, advance --regate, owner-runs on the build that wrote a run, stage texts; notes in yard/notes/harness-HA.notes.md). Read, read only: ${W}/yard-trunk/yard/runs/delve/{asks.jsonl,journal.jsonl,late-notes.md,STATUS.md} and results/T6/ (the style stage's reports and both referees), and the graphics lane where the style stage's work sits uncommitted: ${W}/yard-trunk-lanes/graphics (docs/yard/delve/style/{packet.md,references.json}, art-runs/yard-delve/). Never write under ${W}/yard-trunk, ${W}/yard-trunk-lanes or ${W}/yard-w5 (another unit, the players, is working there), and never under yard/games/delve or yard/runs/delve here. The harness names no game: a game's data lives with the game and is found through its manifest (yard/games/<id>/game.json).

Rules: never git stash, reset, clean or rebase. The machine is shared with three other runs: at most 4 workers for pnpm game and 2 for anything else; a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test. The repository is public: no keys or tokens in anything you write. Write plainly. Close every browser and server you start. Append progress to your notes file as you go and continue from it if it exists.`

phase('Build')
const built = await unit(() => step('ha2:build', `${HEAD}

Your unit: HA2. Notes file: ${T}/yard/notes/harness-HA2.notes.md. Do not commit: the checker does. Paths: yard/harness/** (not harness/scaffold/content), yard/tools/art/** (the check, finals, the record command), docs/yard/harness/{DESIGN,BUILD}.md rows for what you build, and tests beside them. Read ${T}/yard/notes/owner-late-notes.md first: its six numbered items are yours (the section addressed to an integrator is not). In this order, each with a test that fails without it:

1. A game's references are the game's. The style stage picks a style and writes the references its pictures are measured against (for delve: docs/yard/delve/style/references.json in the lane, named by the manifest's art block). The art check, and the gate bands that read it (art.hue-spread, art.vibrancy and busyness), read the file the manifest names, resolved in the checkout the check runs in (so a stage's gate, run in its lane, reads what that stage just wrote, with no copy made by hand onto the trunk). The harness's own tools/art/check/references/<id>.json stays only as the fallback for a game with no picked style, and reads undecided as HA built it. Asks T6-refs and T1-refs close with this. Prove it on the real thing: from a scratch copy or a read-only run against the graphics lane, the three parts read decided for delve's kept style (final/print) and say their numbers.
2. The style stage's measuring job: harness/jobs/T6.job.ts (or the form the other jobs take), reading the kept style and the references from the manifest; a job that measures a fixed set of pictures says so without claiming seeds (the spec parser now refuses seeds 0). The spec the maintainer ran by hand is quoted in the late notes.
3. Pose coverage (asks T1-art-poses and T6-poses): for a game whose art table is its content, the art check's wantedFromContent asks for what the game's pose plan says an enemy needs (delve's style packet has a pose plan: idle, attack, hit, and where given contact, recover, defeat), read from the game, not one picture an enemy. Then both asks are answered, and the way an ask is marked answered is used (find it; if asks can only be closed by hand-editing the file, add the command: yard ask --answer <id> --by <who> --how "<what>").
4. An open ask blocks a lane's next stage end only if it is addressed to that lane AND a stage has been named to close it; and yard advance says, when it launches a stage, which open asks that stage must close, in the brief. An ask addressed to the harness never blocks a game's stage: it is listed in STATUS.md instead.
5. The art check passed a batch it only partly read (T6 round 1's referee, finding F1; ask T6-partial, with a plant folder named in the ask). Fix at the cause; the plant becomes a registered plant.
6. Judgment seats on the strongest model (ledger row L139; ask T6-strongest): the judge, synthesis and referee seats of T2, T6 and T3 in harness/brief/cast.ts.
7. Asks T6-outline (a figure that loses its outline on its ground), T6-screens (the art check reads plates and cast only; the owner judges composed screens: read the style stage's round 2 for how it measured them and make that a part of the check), T6-plant (the art plants read the first game's folders) and T6-finals (pnpm art:finals reads only the first game's catalog; the lane used a copy script keep.py): do each if it is under about two hours, else answer it with what it needs and who builds it.
8. A dry look ahead, so the next stages are not stopped the same way. For each of T3, T4, T5, T7 and T8 as the graph (harness/graph.ts) and the shapes define them for a game like delve: what the brief generator emits, which job it names and whether that job is defined, which gate checks are registered and which files they read, and whether those files have a stage that writes them. Use the scripted dry run the harness tests already have (harness/test, the whole-graph dry run) on a scratch copy of delve's run folder. Fix what is small (a job with no definition, a gate that names a path through the first game). Two things are known and are separate units you do not build: the mechanic contract (X4, built inside the game's own T3) and the client shell for a second game (X5). Write the rest as a table in your notes: stage, what it will ask, there or missing, fixed or left.

Finish by running: the harness tests you touched, the art check suite, yard ledger check, and tsc on harness and tools/art. Do not run the whole of pnpm game: the checker does.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, asks: ARR, look_ahead: ARR, check: STR, lines_for_checker: ARR, not_run: ARR, departures: ARR, open: ARR, summary: STR }) }))

phase('Check')
const checked = built && await unit(() => step('ha2:check', `${HEAD}

You are the independent checker and integrator for two units in ${T}: HA (already committed, efde838c, never rechecked by anyone but its builder) and HA2 (uncommitted in the tree, just built). You did not write either. You may write any path the integration needs, edit yard/package.json and the loops' step lists, and run pnpm install. Notes file: ${T}/yard/notes/harness-HA2-check.notes.md.

HA2's builder reports: ${cut(built.summary, 1500)} Built: ${cut(built.built, 2500)} Asks: ${cut(built.asks, 1200)} Look ahead: ${cut(built.look_ahead, 1500)} Lines for you: ${cut(built.lines_for_checker, 800)} Not run: ${cut(built.not_run, 500)} Departures: ${cut(built.departures, 500)} Open: ${cut(built.open, 600)}
HA's own report is in yard/notes/harness-HA.notes.md and its row in BUILD.md's wave 4 table.

1. Sort every changed path to its unit; a path no unit owns is a finding.
2. For each of HA's seven items and each of HA2's eight, rerun its check yourself, and plant one fault of your own choosing for each of at least eight of them (the regate, the stop page's first lines, the older-build reader, the references read from the manifest, the partly read batch, pose coverage, the ask rule, the strongest seats), then remove the plant: a check that stays green on your plant is a defect. Fix small defects at the cause with a regression test; report large ones.
3. The proof that matters, on the real game, read only: in a scratch copy of ${W}/yard-trunk/yard/runs/delve and with the graphics lane as the checkout, does the style stage's gate now read decided and say pass or fail for a reason that is about the pictures? Say the three parts' numbers. If it fails on the pictures (the late notes say two fight screens sit over the busyness line), that is the stage's to fix, not yours: say exactly what the maintainer will see when he runs yard advance --game delve (or --regate T6) after the merge, and the exact commands, in order.
4. pnpm game green at this head at 4 workers and inside its budget, with a bench reading beside the timing; the harness steps of pnpm game:soak run directly (stage tests, the dry run, lanes-run, machine); yard ledger check exits 0.
5. Write ${T}/yard/notes/harness-HA2.md: what exists, what each check proved, each plant and whether it was caught, each of the second game's asks as answered, declined or left, the look-ahead table, and a section "For the second game" with the commands the maintainer runs next. Commit HA2 (paths by name; fixes to HA as their own commit) and push: git push -u origin yard-ha. Do not push to yard-trunk: the maintainer merges.`, { phase: 'Check', model: 'opus', schema: S({ commits: ARR, checks: ARR, plants: ARR, defects: ARR, gate_on_delve: STR, commands: ARR, loops: STR, open: ARR, summary: STR }) }))

return finish({ built, checked })
