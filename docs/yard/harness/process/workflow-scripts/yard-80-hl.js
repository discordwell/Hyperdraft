export const meta = {
  name: 'yard-harness-hl',
  description: "YARD harness unit HL: what the third game's research asked of the harness (shared research tools and a registered tag check, a names check and an entries check from the story on, measured references recorded for the art check, ledger rows for a late note, lanes made with every package installed) and the four shell asks the second game's slice left, with the cold read's quoted-line plant made to work on any game; two builders, then an independent check that merges them",
  phases: [
    { title: 'Build', detail: 'two builders, disjoint files' },
    { title: 'Check', detail: 'independent: merges both, then each ask by its own break' },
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


// ---- yard-80: HL, in the worktrees yard-hl-a and yard-hl-b (branches of the same names, cut from the trunk at add76bcef)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const BEAST = `${W}/yard-trunk/yard/runs/beast`
const DELVE = `${W}/yard-trunk/yard/runs/delve`
const WT = (x) => `${W}/yard-hl-${x}`

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Three games are in it: the first (four-dollars, the reference, drawn by yard/packages/client), the second (delve, drawn by the shell, yard/packages/shell, at its first stop) and the third (beast, started today, in its research stage T1 and about to reach its story stage T2). Each stage files asks to the harness when the harness lacks something: ${BEAST}/asks.jsonl and ${DELVE}/asks.jsonl (status open, to harness; each says what was seen and what is wanted). This unit answers the open ones. The owner has asked that the games be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18, 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand; 5.9: he will not playtest for defects, so what a check passes must really be right; 5.21 and 5.22 on words: the standard is docs/yard/harness/WORDS.md). The harness names no game: a fix is for any game, with the game's own data in the game's folders.

Where: the git worktree ${WT(x)} (branch yard-hl-${x}, cut from the trunk; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-hl-${x}); fetch and merge origin/yard-trunk before you finish (two other harness units, on branches yard-hj and yard-hk-a, may land on the trunk while you work: read both sides of any conflict). Two builders work side by side; yours owns ${files}. Keep out of the other's files; a line you need in one of theirs goes in your report for the checker, who merges both. Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes (the live runs: read only; beast's research round is working in ${W}/yard-trunk-lanes/words now), and never edit yard/games/delve, yard/games/beast, yard/runs or yard/packages/client. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. The machine is shared and loaded: at most 2 workers, one browser at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure; never stop a process by pattern (pkill): only one whose id you started. Scratch in your session's scratchpad, small; git lfs pictures stay pointer files unless a step reads them. Every real defect gets a regression test, every new check a plant it must catch, and every stage text you change still passes yard/harness/brief/test. The first game must read and play exactly as before: say how you showed it. The repository is public: no keys or tokens in anything written to it, and no address of a private host. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

const SCHEMA = S({ built: ARR, answers: ARR, for_checker: ARR, first_game: STR, not_built: ARR, open: ARR, commit: STR })

phase('Build')
const [A, B] = await parallel([
  () => unit(() => step('hl:build:research', `${HEAD('a', 'yard/tools/research (new), yard/tools/art/check, yard/harness (checks, ledger, cmd, run, stages, graph, brief, lanes), docs/yard/harness')}

Your unit: HL-A, the third game's research asks. Notes file: yard/notes/harness-HL-a.notes.md. Report: yard/notes/harness-HL-a.md. Read first: ${BEAST}/asks.jsonl, ${BEAST}/results/T1/r1/p0/ (architect.md, integrator.md, verifier.md, fixer.md), and the research itself on the trunk's words lane, read only: ${W}/yard-trunk-lanes/words/docs/yard/beast/research/ (research.md's "The gate", tools/, entries/, references/, belongs/, what-binds.md) and delve's copy of the same tools under docs/yard/delve/research/. In this order (the story stage is next for beast, so 1 to 3 matter first):
1. T1-tools: the research tools are copied per game. One copy in yard/tools/research (tags, the names list, the entries rule where a game has one), taking a game's research folder and its reader map from the game's own files, with their tests moved and passing; the per-game copies then call it or go (say which, and what the lane must change: you cannot edit the lane). Register "every claim tagged read, counted, inferred or judged" and the reference count as T1's check, so the gate is no longer judged by hand: on beast's research as it stands it passes, on a planted untagged claim, an unresolved citation and a 39-reference list it fails. From T2 on, a names check reads docs/yard/<game>/research/belongs/*.json and holds the game's bible, pack, wiki and client words to it: a name on the list fails with the row's "use instead"; the hero's own word a game's rows allow passes. Decide at which stages it gates and at which it lists, by what WORDS.md and DESIGN.md say about gating a judgment, and say why.
2. T1-entries-check: a game that takes text or pictures under a share-alike licence states its entries file; from T2 on a check lists every entry a file names that the entries file lacks or marks other than usable, over the bible, pack, wiki and client words. It is the game's rule run by the harness: the harness names no licence and no wiki. A game with no entries file is not asked. Plants: an unsettled entry named in a bible, an entry not in the file.
3. T1-ln12-rows and T1-census-holders: a late note that binds every later stage has no ledger row, so nothing holds it after the stage it was placed at; and rows bound to a stage that writes no check stay pending for ever (beast's LN6, LN9, LN10; delve's LN4 before them). Fix the cause in how a late note becomes a row and where a row is held, not three rows by hand: say what yard note does now, what it will do, and bring beast's LN12 (four parts: a send-up and no likeness or brand; the licence; cage, never kill; horror the place and comedy the hero's eye) and the three pending rows through it, each held by a check that exists (the names check, the entries check, a stage's brief line, the cold read) or said plainly to be held by a judge. The trunk's ledger is live: your change is in your branch; say the exact commands the maintainer runs on the trunk after the merge.
4. T1-refs: a game's measured references are recorded for the art check by the harness when research ends, so the style stage's gate reads them: yard/tools/art/check/references/<game>.json made by record.ts from the research's references.json, as a step of the stage's end (or of advance), never a hand step. Show it on beast's 41 references (read from the lane, written in your worktree) and that the art check then reads beast's list and not the first game's.
5. T1-lane-deps: a lane is made with every workspace package's dependencies resolved, so pnpm game runs in it (the words lane has no packages/shell/node_modules: 11 of 35 steps fail there on an unchanged tree). Fix where lanes are made, give a command that repairs lanes that exist (the maintainer runs it; you do not touch the live lanes), and a test on a scratch lane.
6. T1-notice: not yours to decide (the owner chooses the notice at the first stop). Make sure the first stop's page for a game with such an ask shows it as a choice for the owner: say what the page does with an open ask addressed to the owner now, and fix it if it shows nothing.
Finish: tsc clean for what you touched, the harness suites (node_modules/.bin/vitest run --config harness/test/vitest.config.ts; 263 pass at your base), the tools' own tests, pnpm game for the first game at 2 workers.`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hl:build:shell', `${HEAD('b', 'yard/packages/shell (src, gfx, test), yard/harness/readers, yard/tools/play-server, yard/harness/scaffold')}

Your unit: HL-B, the second game's last shell asks and the cold read's plant. Notes file: yard/notes/harness-HL-b.notes.md. Report: yard/notes/harness-HL-b.md. Read first: ${DELVE}/asks.jsonl (the four open asks to the harness), yard/notes/harness-HI.md and harness-HI-check.md (finding 6 and what it left open), ${DELVE}/results/T7/ (the lookers' reports the asks cite). Reproduce each on the fixture game or the bench in a real browser before you change anything, and show it gone after, with a facts plant or a test that holds it:
1. T7-tip-on-open: a tooltip never opens by itself when a page changes under a pointer that has not moved; it opens when the pointer moves onto the thing, on keyboard focus, and on touch as now.
2. T7-rest-walk: when a turn ends and figures walk to new places, the page does not report rest while a figure on it has no plate, health or intent: either the parts travel with the figure or rest waits for them. Times before and after at the three motion levels; the screen checks read rest, so say what they now see.
3. T7-wide-card-words: a card two or three blocks wide draws its words at least as large as a one-block card's, at 1024 by 768 and 1440 by 900; say how the face is laid out now and what you changed.
4. T7-names-card-size: with Names on, a glyph's name on a card face is never under the screen checks' text floor; if the name cannot fit at that size the face shows it another way (say which), never smaller.
5. The cold read's quoted-line plant (harness/readers/words.ts plantsOn; WORDS.md "Seating"): the owner's line, "Read me this carbon. Bring my Dot home.", is laid where a game's first story line stands, and on any game but the first a reader fails it because "carbon" and "Dot" are unknown there, not because nobody would say it, so the plant does not test a reader's ear. Make a plant that tests the ear on any game: a line nobody would say, built so that every word in it is one the game's own route has already shown (say how it is made from a game's own lines, and why a reader that passes it should not judge), with the owner's line kept as it is for the first game. Show it on a scratch copy of the second game's lane and on the fixture: which readers are seated, and their reasons for failing the plant, read by you. Update WORDS.md's Seating to what is true, and DESIGN.md where it says the same. Model calls go through the signed-in tools; print the bill before the first call and keep it under 150 calls.
6. The play server's banner says "opens Her Mark" whatever game it serves (yard/tools/play-server): it names the game it serves, from the build's own manifest.
Finish: tsc clean for every package you touched, their tests, the shell's suites, pnpm gfx and pnpm gfx:input on the fixture game, the readers' tests, the first game's text digest and trace gate, pnpm game for the first game at 2 workers.`, { phase: 'Build', schema: SCHEMA })),
])

phase('Check')
const check = (A || B) ? await unit(() => step('hl:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HL-check.md; the unit's report yard/notes/harness-HL.md (each ask by id with one sentence that answers it in the words its answer will carry and the commit, each item built without an ask, what is not built, what each game's lanes must change to use it, and the exact commands the maintainer runs on the trunk after the merge). Notes: yard/notes/hl-check.notes.md. Builder A${A ? ` says: ${cut(A, 2200)}` : ' stopped: its items are not built; say so'}. Builder B${B ? ` says: ${cut(B, 2200)}` : ' stopped: its items are not built; say so'}.
In this worktree (branch yard-hl-a): git fetch; merge origin/yard-hl-b and origin/yard-trunk by hand, reading both sides; make the changes each left for you; pnpm typecheck and the harness suites at the merged head.
1. The T1 check on the real research (read from ${W}/yard-trunk-lanes/words, copied to scratch): passes as it stands; your own breaks, one at a time: a claim with no tag in the middle of a tagged block, a citation to a reader row that does not exist, a reference removed so 39 are left, an address in a References table. Then on delve's research: does it pass, and if not, is the fault the research's or the tool's.
2. The names check and the entries check on a scratch bible you write for beast: a real person's name from the belongs list, a brand compound, the hero's own word (must pass), an entry marked unsettled, an entry not in the file, an entry marked usable (must pass). On the first game and delve: asked nothing they cannot answer.
3. The ledger: file a late note that binds later stages on a scratch run and follow it to a row and to the check or brief line that holds it; the three pending rows; nothing left pending on a stage that writes no check.
4. References: the art check reads beast's recorded list; remove the record and the gate says so plainly instead of reading another game's.
5. Lanes: make a scratch set of lanes and run pnpm game in the words lane on the fixture; the repair command on a scratch lane with a package's node_modules removed.
6. Builder B's items, each by your own break in a real browser on the fixture: a page change under a still pointer; rest reported with a figure mid-walk at each motion level; a three-block card's words measured against a one-block card's; Names on at both sizes against the text floor; the play server's banner on two games.
7. The plant: seat readers on a scratch copy of delve's lane and on the fixture; read ten answers to the plant; a reader that passes it is not seated; the first game's seating unchanged.
8. The first game: text digest, the trace gate, pnpm game at 2 workers, its wiki byte for byte.
Push yard-hl-a. Say plainly for the maintainer: which asks are answered, which are not, and what beast's T2 and delve's next gates will do with this on the live lanes.`, { phase: 'Check', schema: S({ merged: STR, t1_check: ARR, names_entries: ARR, ledger: ARR, refs: ARR, lanes: ARR, shell: ARR, plant: ARR, first_game: STR, answered: ARR, not_answered: ARR, maintainer_runs: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ A, B, check })
