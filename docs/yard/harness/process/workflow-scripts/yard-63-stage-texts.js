export const meta = {
  name: 'yard-stage-texts',
  description: 'YARD harness: the stage texts of every stage after the theme stop (the first act\'s three lanes, the join, the finish), written from the design, the first game\'s process record and the owner\'s rows, so no stage of a game launches with no text; written by one author, then read by an independent referee against the owner\'s rows and the code each text names',
  phases: [
    { title: 'Write', detail: 'one author: a text a stage or a seat' },
    { title: 'Referee', detail: 'independent: each text against the owner\'s rows, the gate\'s words and the code it names' },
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


// ---- yard-63: the stage texts after the theme stop, in the worktree yard-texts (branch yard-texts, cut from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-texts`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds a roguelike deckbuilder from a theme, stage by stage (docs/yard/harness/DESIGN.md: section 2.2 is the stage graph, each stage with what it writes, its shape and its gate; the runner is pnpm yard advance; yard/harness/graph.ts is the graph as code). Each stage's agents get a brief generated from the stage's text (yard/harness/stages/<stage>.md, or <stage>.<seat>.md where seats differ: yard/harness/brief/generate.ts finds them; roles.ts holds each seat's duty, which the text must not repeat) plus the owner's rows and the run's late notes. The texts exist for the theme stages (T1 to T7: read them all, they are the model for length, voice and what a text holds). No text exists for any stage after the first stop, and the harness's second game reaches those stages within a day; the owner has asked that both games be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.20), so a stage that launches with "No stage text exists" would be built from one row of a table. Write them.

What a stage text is: at most a page (the test in yard/harness/brief/test/stage-texts.test.ts holds the limits: 500 words, no game's id or title, and a generated brief restates no number: a number lives in yard/harness/targets.ts and is named by its key, a section of the design is named by its title, never by its number); written to the agent who does the stage, in the second person; says what the stage makes and from what, the order of work where order matters, the files it writes by the paths the code reads (name each path as the code names it, with <game> for the game's folder, and check the code: a text that names a file nothing reads is a defect), what done looks like as the gate reads it (the checks registered for the stage: pnpm yard check --stage <id> lists them; yard/harness/checks), and the traps the first game's history shows for that stage. It does not restate the seat's duty, the owner's rows (the brief carries them), or the design's reasons.

Sources, all in this repository: docs/yard/harness/DESIGN.md (sections 4 to 7 are the players, tuning, content and story, art and the client: each stage's method is there), docs/yard/harness/BUILD.md, docs/yard/harness/X4-contract.md and yard/notes/harness-X4.md (the mechanic contract and a game's mechanic stage), docs/yard/harness/X5-shell.md and yard/notes/harness-X5.md (the client shell), yard/notes/harness-HB.md and harness-HB-art.md (what a stage's author does since the last harness unit: the plan's path, screens and outlines measured, finals per game, the parity marks), ${MAIN}/docs/yard/harness/process (the first game's process record: what each kind of stage went wrong on), ${MAIN}/docs/yard/BRIEF.md section 5 (the owner's words, which the ledger's rows in yard/harness/ledger/rows.json carry: read the rows scoped every-game), and the memory of what the owner has said about each kind of work: tune on the hard setting against the strongest player and derive the easier one; build bold, with power that spikes and no cap for safety's sake, and when asked for a step build one beyond it; a story that reads as intended from any run's pieces, one villain met early, cutscenes at the seams, every optional objective paying, no enemy painting reused for another person; combat read by eye, few words; every game ships a wiki that states only what is true now; two loops, the whole-game browser test once at the end; art measured for hue spread against references before it is shown.

Where: the git worktree ${T} (branch yard-texts; run commands from its yard/ folder; pnpm is installed). Write only yard/harness/stages/*.md, the list of stages with texts in yard/harness/brief/test/stage-texts.test.ts, and your notes. Commit as you go with paths named and push (git push -u origin yard-texts). Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes. The repository is public: no keys or tokens. Write plainly: short sentences, the verb first where it is an instruction, no flourish.`

const STAGES = 'A1 (rules and engine), A2 (the pilot learns it), A3 (the pool), A4 (the acts, rough), A5 (get good), A6 (tune the first act on the hard setting), A7 (players at the game), G1 (cast and pilot), G2 (screens on fixtures), G3 (art batch), G4 (screens on content), G5 (audio), W1 (wiki, manual), J1 (join), F1 (the later acts to full), F2 (get good again), F3 (tune the run on the hard setting), F4 (variants), F5 (words complete), F6 (integration), F7 (shelf)'

phase('Write')
const write = await unit(() => step('texts:write', `${HEAD}

Your task: write the text of every one of these stages: ${STAGES}. Notes file: ${T}/yard/notes/stage-texts.notes.md.

For each stage: read its row in the stage graph and the design sections its gate names; list its shape's seats (yard/harness/brief/cast.ts castOf and seatsOf; shapes.ts) and decide whether one text serves every seat or a seat needs its own (a stage of the "several" shape gets draft, judge, synthesis, revise and referee texts as the theme stages have; a build or look-fix stage usually needs one; a job-then-solo stage says what the job measures and what the solo seat does with it); run pnpm yard check --stage <id> --game stub (or read harness/checks' registry) to learn the checks its gate runs and name what they read. Then write it. Things the texts must carry, each in the stage it belongs to: the mechanic contract and the plan's path (A1, A2); every card generated from its mechanics with its text never written by hand, the fire census, caps removed by default, the bold critic's list built (A3); every enemy and encounter of all the acts at draft numbers, story joins, objectives that pay (A4); the certificate and the ablation, never tuning by win rate alone (A5, F2); the bands, the hard setting first, a low win rate read as a player finding before a number moves, the proposal gate (A6, F3); defects as tests, the blind paired test, the challenger (A7); the art tool's one batch at a time, references by path, the art checks with screens and outlines, finals through the tool, the whole cast and every boss painted in the first batch when the run's notes ask to paint ahead (G1, G3); screens on the client shell by its recipe, the standing screen checks, motion that is alive and nothing popping in (G2, G4); the audio checks and credits (G5); the wiki that states only what is true, every keyword linked with a tooltip, a glossary, generated from the game's data (W1, F5); every loop green at one head, the whole-game browser test once, no process left (J1, F6); the release pin, the shelf's data from the manifest, the container serving each variant and loading a save, runs recorded (F7).

After writing: add every stage to the test's list, run the harness's brief tests (node_modules/.bin/vitest run --config harness/brief/test/vitest.config.ts) until green, generate one brief for a seat of each stage against the stub game and read it top to bottom as its agent would (say in your notes where a brief read badly and what you changed). Report, for each stage, the paths its text names and the code that reads each.`, { phase: 'Write', model: 'fable', schema: S({ texts: ARR, paths_named: ARR, seats_split: ARR, tests: STR, open: ARR, commit: STR }) }))

phase('Referee')
const referee = write && await unit(() => step('texts:referee', `${HEAD}

You are the independent referee. You wrote none of these texts. Report: ${T}/yard/notes/stage-texts-referee.md (commit and push). You may fix a text: each fix is listed with its reason.

The author says: ${cut(write.texts, 2500)} Seats split: ${cut(write.seats_split, 600)} Tests: ${cut(write.tests, 300)} Open: ${cut(write.open, 600)}

For every text of ${STAGES}:
1. Every path, command, check and target key it names: does the code read or run it, by that name, today? (Grep each. A path nothing reads, a command that does not exist, a check that is not registered for that stage: fix the text, or if the code is what is missing, list it as an ask for the harness with the stage it would stop.)
2. Against the owner's rows scoped every-game in yard/harness/ledger/rows.json and ${MAIN}/docs/yard/BRIEF.md section 5: does any text send its agent against a row (a cap for safety, tuning on the easier setting first, a win rate as the only measure, words where the owner asked for symbols, a browser test inside a loop, a painting reused, a wiki that tells strategy)? A contradiction is fixed and listed.
3. Against the gate's words in the stage graph: would an agent who did exactly what the text says, and no more, pass the gate? What would it miss?
4. Read one generated brief of each stage whole (against the stub game): is anything said twice (the duty, the rows), is anything a number, is anything over a page, is anything vague where the first game's process record shows the stage went wrong on exactly that?
5. The harness's brief tests green; fetch and merge origin/yard-trunk; push the branch, not the trunk.
Say plainly for the maintainer: which stages are ready to launch on their text, which need a harness change first (the asks), and what you fixed.`, { phase: 'Referee', model: 'fable', schema: S({ ready: ARR, fixed: ARR, asks: ARR, contradictions: ARR, verdict: STR, open: ARR, commit: STR }) }))

return finish({ write, referee })
