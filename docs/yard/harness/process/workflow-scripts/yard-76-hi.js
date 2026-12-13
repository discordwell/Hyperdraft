export const meta = {
  name: 'yard-harness-hi',
  description: "YARD harness unit HI: what the HH check left open and what the slice's last rounds asked: a band fault that opens look rounds, asks named by a field and not by a reading of words, a build id that changes with every commit, composed screens no record step remakes, a cold read that seats one reader on a short game, the story lints that do not read a tip or a seam, and seven shell and narration asks; two builders, then an independent check that merges them",
  phases: [
    { title: 'Build', detail: 'two builders, disjoint files' },
    { title: 'Check', detail: "independent: merges both, then the second game's slice on the real path" },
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


// ---- yard-76: HI, in the worktrees yard-hi-a and yard-hi-b (branches of the same names, cut from the trunk at HH's merge)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const RUN = `${W}/yard-trunk/yard/runs/delve`
const WT = (x) => `${W}/yard-hi-${x}`

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Its second game (id delve, drawn by the client shell, yard/packages/shell) is at the end of its first browser slice (stage T7). The last two harness units, HG and HH, answered most of what that stage asked of the harness and are on the trunk: read yard/notes/harness-HH.md and, whole, its independent check yard/notes/harness-HH-check.md with yard/notes/hh-check.notes.md (and harness-HG.md for what came before): the check lists what it left open and gives exact lines. This unit closes that list and the asks still open to the harness in ${RUN}/asks.jsonl (status open, to harness; each says what was seen and what is wanted; the slice's reports under ${RUN}/results/T7/ explain them). The owner has asked that both games be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18, 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand; 5.9: he will not playtest for defects, so what a check passes must really be right; 5.21 and 5.22 on words: the standard is docs/yard/harness/WORDS.md, and "Period talk is fine, BTW."). The harness names no game, and a fix that only moves a game's problem into the game is not an answer.

Where: the git worktree ${WT(x)} (branch yard-hi-${x}, cut from the trunk; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-hi-${x}); fetch and merge origin/yard-trunk before you finish. Two builders work side by side; yours owns ${files}. Keep out of the other's files; a line you need in one of theirs goes in your report for the checker, who merges both. Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes (the live run: read only; a look-fix round is working in ${W}/yard-trunk-lanes/graphics now), and never edit yard/games/delve, yard/runs/delve or yard/packages/client (the first game's client, which another team is changing). The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. The machine is shared and loaded: at most 2 workers, one browser at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure; never stop a process by pattern (pkill): only one whose id you started. Scratch in your session's scratchpad, small; git lfs pictures stay pointer files unless a step reads them. Every real defect gets a regression test, every new check a plant it must catch, and every stage text you change still passes yard/harness/brief/test. The first game (four-dollars) must read and play exactly as before unless an item says otherwise: say how you showed it (its text digest leaves out the item 'run expert regular 1063010', which stalls for hours in Act 3). The repository is public: no keys or tokens in anything written to it. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

const SCHEMA = S({ built: ARR, answers: ARR, for_checker: ARR, first_game: STR, not_built: ARR, open: ARR, commit: STR })

phase('Build')
const [A, B] = await parallel([
  () => unit(() => step('hi:build:gate', `${HEAD('a', 'yard/harness (run, cmd, checks, plants, stages, readers, brief, shapes), yard/loops, yard/packages/lint, docs/yard/harness')}

Your unit: HI-A. Notes file: yard/notes/harness-HI-a.notes.md. Report: yard/notes/harness-HI-a.md. In this order:
1. A band's fault opens look rounds. The slice's fixers list "art.screens (band) is out on N of 20 composed screens: the band round's work" as an open item in every round, and afterGate (harness/run/state.ts) counts it as an open defect, so it opened look-fix rounds 3 and 5 of T7 (read ${RUN}/journal.jsonl, the round events' why) although the band loop exists to take it and no look round can. An open item that is a band check's own fault (the check is of class band at this stage and failed in this gate's verdicts) opens no look round: it goes to the band loop, once, with the fixer's words. Decide how an item says so (the same explicit field as an ask, below) and hold it with the journal's real rounds as cases.
2. The HH check's finding 2: afterGate's waitsOf still reads a fixer's words to guess which asks an item waits on, and misreads both ways. Make it a field, not a reading: an open item carries ask (ids) or band (a check's id) or neither; the shapes' schemas require the field to be present (empty when the defect is the lane's own); the words are never parsed for ids; an id that is not filed, or a band check that did not fail, fails the round as now. The fixers' real items from T7 r1 to r5 are the cases (${RUN}/results/T7/*/p*/fixer.md and the journal).
3. T7-cold-read-seat: on a game whose story is short the long-speech plant is built from the game's own opening and every reader passes it, so one reader is seated and the cold read asks no line (words.cold-read-list reads examined 0). The plants seat readers on any game: the long speech is a speech no screen could carry whatever the game's own text (say how it is made, and why a reader who passes it should not judge), and a game too small to calibrate on its own lines borrows the reference lines. Run it on a scratch copy of the second game's lane as it stands and show at least two readers seated and lines asked.
4. Records: a build id that changes with every commit (the shell's vite config writes the commit into the bundle) makes every gate remake its records, about 2.5 minutes each time, though the client's source did not change: the id a record is filed under is of what the page is built from (builder B owns packages/shell: write what you need from them in your report, and take the id from a hash of the built files if that needs no line of theirs). And art.screens reads composed screens that no record step remakes: the gate's record step makes them again when they are not of the build it gates, by the game's own screens tool where the game states one.
5. The story lints the first game's last wave found blind (yard/notes/her-mark-4a.md, its open list): packages/lint's paysOf counts { op: 'tip' } as a pay, so story.optional-step-pays no longer calls a tipped step payless; and the seam reader (packages/lint/src/story/content.ts) reads an act's closing and opening cutscenes and its day-1 office, so story.seams no longer reports cutscenes and a safe place that exist. Plants for each; the first game's findings before and after, by name.
6. The voice page: what WORDS.md's 'A game's voice' says the '## Period and trade' section holds must keep a game's own button and label words off the list (the HH check's last finding): say the rule, and have the reader refuse a list that names a word the game puts on a control.
Finish: tsc clean for the harness and the lint package, the harness suites (unit, stage, lanes-run, machine, briefs, screen and readers, shell, contract, dry run), pnpm full on the fixture game, pnpm game for the first game at 2 workers.`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hi:build:shell', `${HEAD('b', 'yard/packages/shell (src, gfx, test), yard/harness/scaffold, yard/packages/core, yard/packages/protocol')}

Your unit: HI-B. Notes file: yard/notes/harness-HI-b.notes.md. Report: yard/notes/harness-HI-b.md. Each is an open ask to the harness in ${RUN}/asks.jsonl; reproduce each on the fixture game (or the bench) in a real browser or the text game before you change anything, and show it gone after:
1. T7-narrate-felled: the live region's and the text game's line for the foes' turn never names a foe the turn felled as the one that acts (protocol narrate.ts actingNames); a regression test from the ask's own case.
2. T7-fall-cut: a cut that follows the last fall (a fight won) waits for the fall and its going to finish; the page never swaps on a figure still falling; times before and after, at the three motion levels.
3. T7-knock-edge: the director's knock and lean keep a hit figure and its pose inside the stage at every size the shell ships, at every motion level, for any number of blows; a facts check or plant holds it.
4. T7-shield-digits: the plate's shield sets its number to stand inside it at one, two and three digits.
5. T7-unread-name: with Names on, the unread stamp prints its name as every other chip does.
6. T7-undo-start: the Undo button's tooltip says what a player would be told ("Nothing to undo yet." before anything is played; a plain reason after a step that cannot be taken back), under docs/yard/harness/WORDS.md.
7. What HH-B left (yard/notes/harness-HH.md, not built): the scaffold's words, and the fan of overlapping wrappers as a live facts plant.
8. The build's id (builder A needs it): the id the shell's build states for itself is of what the page is built from, not of the commit, so two builds of one source have one id; the commit stays where a person reads it (the run log's header, the title's corner if it is shown) and out of what a record is filed under. The HG check once saw two ids for one source: find why and say.
Finish: tsc clean for every package you touched, their tests, the shell's suites, pnpm gfx and pnpm gfx:input on the fixture game, the first game's text digest and trace gate, pnpm game for the first game at 2 workers.`, { phase: 'Build', schema: SCHEMA })),
])

phase('Check')
const check = (A || B) ? await unit(() => step('hi:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HI-check.md; the unit's report yard/notes/harness-HI.md (each ask by id with one sentence that answers it in the words its answer will carry and the commit, each item built without an ask, what is not built, what delve's lanes must change to use it). Notes: yard/notes/hi-check.notes.md. Builder A${A ? ` says: ${cut(A, 2200)}` : ' stopped: its items are not built; say so'}. Builder B${B ? ` says: ${cut(B, 2200)}` : ' stopped: its items are not built; say so'}.
In this worktree (branch yard-hi-a): git fetch; merge origin/yard-hi-b and origin/yard-trunk by hand, reading both sides; make the changes each left for you; pnpm typecheck and the harness suites at the merged head.
1. The rounds rule, on the real record: replay the second game's T7 from its journal and results (a copy in scratch; never write to the live run) through afterGate as it now stands: which rounds would have opened, and why; the band item must go to the band loop and open no look round; an item with an ask that is filed and open waits; an own defect goes round. Then made-up items: an ask not filed, a band check that did not fail, a field left out.
2. The cold read on a scratch copy of the second game's lane: readers seated, lines asked, ten answers read (a reader's, or boilerplate); the owner's line planted among them ("Read me this carbon. Bring my Dot home.": must fail).
3. Records: two builds of one source have one id and the gate remakes nothing between them; a changed client file makes it remake; the composed screens are remade when stale.
4. The lints on the first game: the findings before and after, by name, and a plant for each.
5. Builder B's items, each by your own break in a real browser on the fixture: the felled foe's line; a fight won on a slow fall at each motion level; three blows at the stage's edge at 1024 by 768; a three-digit shield; the unread stamp with Names on; the Undo tooltip at a fight's start and after a step that cannot be taken back.
6. The first game: text digest without the stalled item if it still stalls (the last wave ended the stall: say whether the item now runs), the trace gate, pnpm game at 2 workers, its wiki byte for byte.
Push yard-hi-a. Say plainly for the maintainer: which asks are answered, which are not, and what T7's next gate will do on the live lane.`, { phase: 'Check', schema: S({ merged: STR, rounds: ARR, cold_read: ARR, records: ARR, lints: ARR, shell: ARR, first_game: STR, answered: ARR, not_answered: ARR, delve_must: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ A, B, check })
